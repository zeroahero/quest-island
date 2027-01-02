/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, seeded chance, steps of 1/60 s. B is what is saved, S is one tide. */
const DT=1/60,SL=1350,EDGE=250,PLUG=6*SL+1250,TR=[5*SL+470,5*SL+910];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* id, name, weight, price, stretch, use, line. use: what it does out there. 'house' fits the beach house. */
const FIND=[
['scallop','A shell',.1,3,1],['spoon','A soup spoon',.2,5,1],['boot','One boot',.5,6,1],['teapot','A teapot',.6,10,1],['letter','Letter in a bottle',.4,9,1],['umbrella','An umbrella',.7,14,1,'sail'],['plank','A good plank',.8,6,1,'plank'],['bucket','A bucket',.5,7,1],['tophat','A top hat',.3,13,1],
['pillow','A dry pillow',.4,15,2],['lantern','A lantern',.8,18,2,'light'],['bear','A brave bear',.5,23,2],['chair','A deck chair',1.2,27,2,'house'],['hatstand','A hat stand',1.3,30,2],['gnome','A garden gnome',1,34,2,'house'],['tuba','A tuba',2,54,2],['books','Damp novels',1.4,33,2],
['bell','A ship\'s bell',1.5,46,3,'bell'],['porthole','A porthole',1.4,50,3,'house'],['flag','A flag of nowhere',.4,40,3,'house'],['cage','A parrot cage',.8,56,3],['helm','A ship\'s wheel',2,76,3,'house'],['scope','A telescope',.9,68,3],['hammock','A hammock',.5,48,3,'house'],['bottle','A ship in a bottle',.5,64,3],
['horn','A foghorn',1.2,82,4],['tub','A bathtub',3.2,112,4,'tub'],['bike','A bicycle',1.8,96,4,'bike'],['mirror','A tall mirror',1.6,106,4,'house'],['glass','A barometer',.9,98,4],['cello','A cello',2.2,142,4],['globe','A snow globe',.4,90,4],
['sign','A street sign',1,112,5],['postbox','A letterbox',2.6,176,5],['gramo','A gramophone',1.7,166,5,'house'],['cake','A birthday cake',.8,124,5],['dummy','A shop dummy',1.5,152,5],['door','A front door',2.4,190,5,'house'],['typer','A typewriter',1.3,160,5],['vane','A weathercock',1,150,5,'house'],['lustre','A chandelier',2,236,5],
['tooth','Somebody\'s tooth',2,226,6],['chest','A treasure chest',3,344,6],['pearl','A pearl, too big',1,300,6],['crown','A spare crown',.6,284,6],['helmet','A diving helmet',1.8,262,6,'helmet'],['cannon','A cannon',5,500,6],['star','A star that fell in',1.2,364,6],
['socks','All the odd socks',1.2,340,7],['tap','The cold tap',2,456,7],['map','A map of the floor',.3,404,7],['duck','A serious duck',2.5,530,7],['statue','A marble foot',4,660,7],['book','The sea\'s diary',.7,480,7],
['jar','A jar of glow',.5,60,-1],['moon','The moon\'s reflection',.5,140,-1],['music','A music box',.6,95,-1],['owl','A night owl',.7,120,-1],
['egg','An egg, warm',1.4,150,-2],['tram','A tram ticket',.1,110,-2],
['button','The clam\'s best button',.2,70,-3],['scale','A golden scale',.1,130,-4],['skate','One ice skate',.6,130,-5],['penguin','A lost penguin',1.1,190,-5]
].map(a=>({id:a[0],name:a[1],w:a[2],p:a[3],s:a[4],use:a[5]||''}));
/* the great heavy ones: one at the edge of each stretch. Bring it home and the sea goes out further next time. */
const MARK=[['clock','The grandfather clock',5,'It chimes before the sea turns.'],['bed','The brass bed',5.9,'You sleep well. You run faster.'],['lady','The figurehead',6.8,'Gulls don\'t dare.'],['lamp','The lighthouse lamp',7.8,'It shines a long way into the fog.'],['piano','The piano',9,'Nan pays more when there is music.'],['anchor','The anchor',9.8,'If the sea gets you, you keep two things.']].map((a,i)=>({id:a[0],name:a[1],w:a[2],p:0,s:i+1,use:'mark',say:a[3]}));
const FISH={id:'fish',name:'A fish',w:0,p:0,s:0,use:'fish'};
const SHELL={id:'hum',name:'A shell that hums',w:0,p:0,s:1,use:'hum'};
const IT=Object.create(null);for(const t of[...FIND,...MARK,SHELL,FISH])IT[t.id]=t;
const HOW={plank:'It bridges soft ground',light:'Put down, it stays lit',sail:'It will catch the wind home',bell:'Put down, it calls the boatman',tub:'It floats, with you in it',bike:'Quick, if you carry little else',helmet:'You could walk home under water',house:'It would suit the beach house'};
const STRETCH=['The Ripples','The Sleeping Sand','The Wood of Masts','The Fog','Low Street','The Trench','The Plughole'];
const KIND={__proto__:null,day:{name:'Day tide',T:1,V:1,pay:1},night:{name:'Night tide',T:1,V:1,pay:1.15},spring:{name:'Spring tide',T:1.12,V:1.35,pay:1.4},short:{name:'Hasty tide',T:.76,V:1,pay:1.45},mist:{name:'Misty tide',T:1.05,V:.9,pay:1.35},gale:{name:'Windy tide',T:1,V:1,pay:1.2},fish:{name:'Fish tide',T:.94,V:1,pay:1.1},ice:{name:'Frozen tide',T:.96,V:1.05,pay:1.35}};
/* sets: bring home all of one, and somebody comes to help. id, name, finds, what they do */
const SETS=[['tea','Tea for two',['spoon','teapot','cake'],'Tea before you go. You set off faster.'],['nap','An early night',['pillow','bear','hammock','lantern'],'Everybody sleeps in, the sea too. Five seconds more.'],['band','The beach band',['tuba','horn','gramo','cello'],'Nan hums along, and pays 10% more.'],['crew','All a ship needs',['helm','bell','scope','bottle'],'The boatman takes only one thing now.'],['garden','Nan\'s garden',['bucket','gnome','umbrella','vane'],'What Nan wishes for pays double.'],['dress','Dressed for dinner',['tophat','boot','mirror','dummy'],'Every hat is half price.'],['post','Letters, please',['letter','typer','postbox','sign'],'A letterbox on Low Street takes one thing home.'],['deep','Old divers',['helmet','tooth','chest','pearl'],'The diver carries three things for you.'],['odd','Odds and ends',['socks','tap','duck','map'],'The map points at the best thing out there.']];
const has=(B,k)=>B.sets.includes(k);
const HAT=[['boater','Straw hat',0],['cap','Bathing cap',60],['rain','Rain hat',200],['bow','A big bow',450],['top','Top hat',900],['towel','A towel',1600],['crown','Spare crown',3000],['octo','Small octopus',6000],['star','A star',12000]];
const hatPrice=(B,i)=>Math.round(HAT[i][2]*(has(B,'dress')?.5:1));
const buyHat=(B,i)=>{const h=HAT[i];if(!h)return false;if(!B.hats.includes(h[0])){const c=hatPrice(B,i);if(B.p<c)return false;B.p-=c;B.hats.push(h[0])}B.hat=h[0];return true};
const LETTER=['"Has anybody seen a voice? It is blue, and about so big."','"Dear beach, gone to look for it. Back in a minute. Love, the sea."','"I used to sing, you know. Ships would stop to listen."','"Somebody put it in a shell, so it would not get wet. Silly."','"I have looked under the piano. I have looked under the street."','"If it hums, it is mine. Please keep it somewhere warm."','"I am nearly sure I left it by the plug."','"You have it, don\'t you? I don\'t mind. Bring it when you can."'];
const BOOTS=[16,90,380,1200,2900,5600],STRAPS=[22,120,460,1400,3300,6400],HELP=[['crab','The crab who counts',60,'He counts down to the turn.'],['dog','Digby the dog',240,'Finds where to dig, and digs.'],['donkey','Margaret the donkey',2400,'Carries the first three stone.']];
const PORCH=4,PILE=8;
const freshBook=()=>({v:1,p:0,n:1,tide:0,boots:0,straps:0,help:[],house:[],pieces:[],porch:[],take:[],left:[],fix:[],seen:{},doors:[],sale:null,saleKind:'',shell:0,end:0,best:0,total:0,washed:0,mute:0,hints:{},seed:0,kind:'day',news:'',home:{},sets:[],wish:'',wishes:0,tips:[],hats:['boater'],hat:'boater',letters:0,fish:0,surf:0,stay:0,fresh:[]});
const mend=o=>{const f=freshBook();if(!o||typeof o!=='object'||o.v!==1)return f;const num=(k,a,b)=>{f[k]=Number.isFinite(o[k])?clamp(Math.floor(o[k]),a,b):f[k]},list=(k,ok,m)=>{if(Array.isArray(o[k]))f[k]=o[k].filter(ok).slice(0,m)};
 num('p',0,1e9);num('n',1,7);num('tide',0,1e6);num('boots',0,6);num('straps',0,6);num('shell',0,1);num('end',0,1);num('best',0,1e9);num('total',0,1e9);num('washed',0,1e6);num('letters',0,LETTER.length);num('wishes',0,1e6);num('fish',0,1e9);num('surf',0,1e6);num('stay',0,1e6);num('mute',0,1);num('seed',0,2147483646);
 f.house=MARK.slice(0,f.n-1).map(m=>m.id);if(!f.shell&&f.tide>0)f.shell=1;
 list('help',h=>HELP.some(q=>q[0]===h),3);f.help=[...new Set(f.help)];list('pieces',i=>IT[i]&&IT[i].use==='house',20);f.pieces=[...new Set(f.pieces)];list('porch',i=>IT[i]&&useful(i),PORCH);list('take',i=>Number.isInteger(i)&&i>=-1&&i<f.porch.length,5);f.take=[...new Set(f.take)];
 const at=q=>q&&IT[q.id]&&Number.isFinite(q.x)&&q.x>-200&&q.x<PLUG+400;list('left',at,8);list('fix',at,24);f.left=f.left.filter(q=>q.id!=='hum'&&!(IT[q.id].use==='mark'&&q.id!==(MARK[f.n-1]||{}).id));list('doors',d=>d&&IT[d.want]&&IT[d.give],3);if(f.doors.length<3)f.doors=[];
 if(Array.isArray(o.sale)){f.sale=o.sale.filter(i=>IT[i]&&IT[i].p>0).slice(0,60)}if(o.kind in KIND)f.kind=o.kind;if(o.saleKind in KIND)f.saleKind=o.saleKind;if(typeof o.news==='string')f.news=o.news.slice(0,120);
 f.hats=[...new Set(['boater',...(Array.isArray(o.hats)?o.hats.filter(h=>HAT.some(q=>q[0]===h)):[])])];if(f.hats.includes(o.hat))f.hat=o.hat;if(IT[o.wish]&&IT[o.wish].p&&IT[o.wish].s>0&&IT[o.wish].s<=f.n)f.wish=o.wish;if(Array.isArray(o.tips))f.tips=o.tips.filter(t=>Array.isArray(t)&&t[0]in TIP&&Number.isFinite(t[1])&&t[1]>0).slice(0,8).map(t=>[t[0],Math.floor(t[1])]);
 for(const k of['seen','hints'])if(o[k]&&typeof o[k]==='object')for(const i in o[k])if((k==='hints'||IT[i])&&Number.isFinite(o[k][i]))f[k][i]=o[k][i];/* a book from before the sets: what was found counts as brought home */const h=o.home&&typeof o.home==='object'?o.home:f.seen;for(const i in h)if(IT[i]&&h[i])f.home[i]=1;f.sets=SETS.filter(s=>s[2].every(i=>f.home[i])).map(s=>s[0]);if(f.sale&&Array.isArray(o.fresh))f.fresh=f.sets.filter(s=>o.fresh.includes(s));return f};
const TIP={__proto__:null,wish:'Nan\'s wish',arm:'A big armful',late:'By a whisker',surf:'Rode the wave',fish:'Fish saved',set:'A whole set'};
const useful=i=>['sail','plank','light','bell','tub','bike','helmet'].includes(IT[i].use)||(IT[i].s>0&&IT[i].s<4&&!['mark','hum','house'].includes(IT[i].use));
const payRate=(B,kind)=>(1+.04*B.pieces.length)*(B.house.includes('piano')?1.2:1)*(has(B,'band')?1.1:1)*KIND[kind||B.kind].pay;
const worth=(B,id,kind)=>Math.round(IT[id].p*payRate(B,kind));
const speedOf=B=>(195+B.boots*21)*(B.house.includes('bed')?1.08:1);
const strong=B=>2.6+B.straps*1.08;
const load=S=>{let w=0;for(const i of S.me.stack)w+=IT[i].w;return Math.max(0,w-(S.B.help.includes('donkey')?3:0))};
const pace=S=>{const M=S.me,W=load(S);let v=speedOf(S.B)/(1+W/strong(S.B));if(M.stack.some(i=>IT[i].use==='bike')&&W<3.5)v*=1.18;if(has(S.B,'tea')&&S.t<9)v*=1.22;if(S.kind==='ice')v*=1.16;return v};
const wind=S=>S.kind==='gale'||S.t>S.T-14;
/* which tide comes next. The moon over the house shows it, and it is true. */
const nextKind=B=>{if(B.end){const r=rng(B.seed+B.tide*77)();return['day','night','spring','short','mist','gale','fish','ice'][Math.floor(r*8)]}if(B.tide<4)return'day';return['day','night','fish','spring','day','ice'][B.tide%6]};
/* what Nan would like next. It is always out there somewhere. */
const nextWish=B=>{const r=rng(B.seed+B.tide*131+7),c=FIND.filter(t=>t.s>0&&t.s<=B.n&&t.s>=B.n-2&&t.id!==B.wish&&!(t.s===B.n&&B.n>2&&t.w>3)),f=c.filter(t=>!B.home[t.id]);const l=f.length>2?f:c;return l[Math.floor(r()*l.length)].id};
const start=(B,o={})=>{const kind=o.kind||B.kind,K=KIND[kind],r=rng((B.seed||1)+B.tide*7919),n=B.n,L=n*SL+EDGE+(n===7?300:0);
 const S={B,kind,n,L,r,t:0,T:Math.round((n===1?B.tide?35:44:24+n*9.7)*K.T*10)/10+(has(B,'nap')?5:0),V:(330+n*22)*K.V,front:L,phase:'wait',run:0,goal:null,things:[],bank:[],marks:[],ev:[],fix:B.fix.map(q=>({...q})),doors:B.doors.map(d=>({...d})),sand:[],masts:[],refuge:[],gull:null,gullT:9,rival:null,diver:null,idle:0,deep:0,rang:0,lost:[],took:[],seen:{},ended:0,uid:1,tip:{},saved:0,surf:null,vents:[],clams:[],octo:null,post:null,
  me:{x:26,v:0,dir:1,stack:[],up:null,act:null,sink:0,still:0,fall:0}};
 const add=(id,x,o)=>{const q={u:S.uid++,id,x,h:0,...o};S.things.push(q);return q};
 for(const i of[...B.take].sort((a,b)=>a-b)){if(i===-1){if(B.shell)S.me.stack.push('hum')}else if(B.porch[i]&&S.me.stack.length<PILE){S.me.stack.push(B.porch[i]);S.took.push(i)}}
 const pick=(s,cheap)=>{const c=FIND.filter(t=>t.s===s);let sum=0;const w=c.map(t=>{const v=1/Math.pow(t.p,.5)*(B.seen[t.id]?1:2.4)*(S.things.filter(q=>q.id===t.id).length?(t.id==='plank'?.5:.12):1)*(t.id==='plank'&&n>=2?1.7:1);sum+=v;return v});let k=r()*sum;for(let i=0;i<c.length;i++)if((k-=w[i])<=0)return c[i].id;return c[c.length-1].id};
 if(!B.tide){[['hum',118],['spoon',330],['teapot',520],['scallop',690],['boot',860],['tophat',1040],['umbrella',1230],['letter',1390]].forEach(a=>add(a[0],a[1]))}
 else for(let s=1;s<=n;s++){const a=(s-1)*SL,m=s===7?6:s===1&&n>2?5:6;for(let i=0;i<m;i++){let x=a+200+i*(SL-260)/m+r()*90;if(s===6&&x>TR[0]-40&&x<TR[1]+40)x=x<(TR[0]+TR[1])/2?TR[0]-70-r()*80:TR[1]+70+r()*80;add(pick(s),x)}
  const dig=(B.help.includes('dog')?2:1)-(s===1&&n===1&&B.tide<2?1:0);for(let i=0;i<dig;i++){let x=a+330+r()*(SL-520);if(s===6&&x>TR[0]-60&&x<TR[1]+60)x=TR[0]-160;add(pick(Math.min(7,s+(r()<.7?1:0))),x,{dug:1})}
  if(kind==='night'&&s<=n){const c=FIND.filter(t=>t.s===-1),f=c.filter(t=>!B.seen[t.id]);const q=f.length?f:c;if(s%2===n%2)add(q[Math.floor(r()*q.length)].id,a+500+r()*700)}
  if(kind==='spring'&&s===n){const c=FIND.filter(t=>t.s===-2);for(const t of c)add(t.id,a+300+r()*900)}}
 if(B.wish&&IT[B.wish]&&B.tide&&!S.things.some(q=>q.id===B.wish)){const s=IT[B.wish].s,x=(s-1)*SL+260+r()*(SL-420);add(B.wish,s===6&&x>TR[0]-40&&x<TR[1]+40?TR[0]-110:x)}
 if(B.tide&&B.tide%2===0&&B.letters<LETTER.length&&!S.things.some(q=>q.id==='letter'))add('letter',300+r()*Math.min(3,n)*SL*.8);
 if(kind==='fish'){const m=4+n*4;for(let i=0;i<m;i++){const x=240+(i+r()*.7)*(n*SL-300)/m;add('fish',x>TR[0]-20&&x<TR[1]+20?TR[1]+60:x)}add('scale',(n-1)*SL+300+r()*800)}
 if(kind==='ice'){const c=FIND.filter(t=>t.s===-5);add(c[B.tide%2].id,(n-1)*SL+300+r()*800);if(n>2)add(c[1-B.tide%2].id,(n-3)*SL+300+r()*800)}
 for(const q of B.left)add(q.id,q.x,{mine:1});
 if(n<7&&!S.things.some(q=>q.id===MARK[n-1].id))add(MARK[n-1].id,n*SL-60-(n>1?clamp(B.stay-4,0,9)*(n===6?24:70):0)-(n===6&&B.stay>8?n*SL-TR[0]+110:0)); /* after a few tides without it, the sea brings it a little nearer each time */
 S.refuge.push({x:1130,k:'wreck',max:99});if(n>=2)S.refuge.push({x:SL+880,k:'wreck',max:99});
 if(n>=2)for(let i=0;i<3;i++){const x=SL+260+i*330;S.sand.push({x,w:200,ok:S.fix.some(q=>q.id==='plank'&&q.x===x)})}
 if(n>=3)for(let i=0;i<5;i++){const x=2*SL+190+i*245;S.masts.push(x);S.refuge.push({x,k:'mast',max:3})}
 if(n>=4)for(const x of[3*SL+430,3*SL+1060])S.refuge.push({x,k:'buoy',max:4.5});
 if(n>=5)for(const x of[4*SL+240,4*SL+980])S.refuge.push({x,k:'roof',max:99});
 if(n>=6)S.refuge.push({x:5*SL+1130,k:'rib',max:6});
 if(n>=7)S.refuge.push({x:6*SL+700,k:'wreck',max:99});
 if(n>=3)for(const q of S.things)if(!q.mine&&!q.dug&&q.id!=='fish'&&IT[q.id].use!=='mark'&&q.x>2*SL&&q.x<3*SL&&IT[q.id].w<2.1&&r()<.6){const m=S.masts.reduce((a,b)=>Math.abs(b-q.x)<Math.abs(a-q.x)?b:a);if(!S.things.some(p=>p.h&&p.mast===m)){q.x=m;q.mast=m;q.h=1}}
 if(n>=5){const low=FIND.filter(t=>t.s>0&&t.s<4&&t.w<1.5),hi=FIND.filter(t=>t.s===5||t.s===6);while(S.doors.length<3)S.doors.push({want:low.filter(t=>!S.doors.some(d=>d.want===t.id)).sort(()=>r()-.5)[0].id,give:hi[Math.floor(r()*hi.length)].id});S.doors.forEach((d,i)=>d.x=4*SL+430+i*230)}
 /* blowholes throw you the way you face. The clam opens and shuts. The octopus swaps. */
 for(const[m,x]of[[2,SL+525],[2,SL+1215],[4,3*SL+745],[6,5*SL+250],[7,6*SL+420]])if(n>=m)S.vents.push({x,o:r()*VENT});
 for(const[m,x]of[[3,2*SL+1052],[5,4*SL+120],[6,5*SL+1010]])if(n>=m)S.clams.push({x,o:r()*CLAM,got:0});
 if(n>=4){const c=[3*SL+900,2*SL+62,...(n>=6?[5*SL+360]:[])];S.octo={x:c[Math.floor(r()*c.length)],n:2}}
 if(n>=5&&has(B,'post'))S.post={x:4*SL+1150,n:1};
 /* nothing lies where somebody sits */for(const s of[...S.vents,...S.clams,...(S.octo?[S.octo]:[]),...(S.post?[S.post]:[])])for(const q of S.things)if(Math.abs(q.x-s.x)<64&&IT[q.id].use!=='mark')q.x=s.x+(q.x<s.x?-70:70);
 if(n>=2&&B.tide>=4&&kind!=='mist')S.rival={x:-60,dir:1,v:0,got:null,st:'out',t:2.5,target:null};
 if(n>=3)S.diver={x:2*SL+120+r()*(n-2)*SL*.8,dir:r()<.5?1:-1,got:null};
 return S};
const VENT=5.4,CLAM=4.8;
/* 0 to 1 while it is gathering, and it blows at 1 */
const ventAt=(S,v)=>((S.t+v.o)%VENT)/VENT,clamOpen=(S,c)=>{const t=(S.t+c.o)%CLAM;return t<2.7?2.7-t:0};
const go=S=>{if(S.phase==='wait')S.phase='out'};
const bridge=S=>4.2+S.fix.filter(q=>q.id==='plank'&&q.x>=TR[0]-1&&q.x<=TR[1]+1).length*1.9;
const say=(S,k,o)=>S.ev.push({k,x:S.me.x,...o});
/* a fish goes back in a pool, and the sea is so pleased that it waits a little */
const saveFish=(S,q)=>{S.things.splice(S.things.indexOf(q),1);S.saved++;if(S.t<S.T)S.T+=.4;else S.front=Math.min(S.L,S.front+S.V*.3);say(S,'fish',{x:q.x,n:S.saved})};
const lift=(S,q)=>{const M=S.me;if(q.id==='fish'){saveFish(S,q);return}if(M.stack.length>=PILE){say(S,'full');return}S.things.splice(S.things.indexOf(q),1);M.stack.push(q.id);const fresh=!S.B.seen[q.id]&&!S.seen[q.id];S.seen[q.id]=1;say(S,'got',{id:q.id,fresh})};
const drop=(S,i,o)=>{const id=S.me.stack.splice(i,1)[0];if(id==='hum'){return null}const q={u:S.uid++,id,x:S.me.x,h:0,mine:1,...o};S.things.push(q);return q};
/* putting something down is also how it is used */
const putDown=S=>{const M=S.me;let i=M.stack.length-1;while(i>=0&&M.stack[i]==='hum')i--;if(i<0||M.act||M.up)return false;const id=M.stack[i],U=IT[id].use;
 if(U==='plank'){const p=S.sand.find(s=>!s.ok&&M.x>s.x-60&&M.x<s.x+s.w+60);if(p){M.stack.splice(i,1);p.ok=1;S.fix.push({id,x:p.x});M.sink=0;say(S,'laid',{x:p.x+p.w/2});return true}
  if(S.n>=6&&M.x>TR[0]-90&&M.x<TR[1]+90&&bridge(S)<9){M.stack.splice(i,1);const c=Math.round((bridge(S)-4.2)/1.9);S.fix.push({id,x:TR[0]+50+c*95});say(S,'laid',{x:M.x});return true}}
 if(U==='light'&&S.fix.filter(q=>q.id==='lantern').length<14){M.stack.splice(i,1);S.fix.push({id,x:Math.round(M.x)});say(S,'lit',{x:M.x});return true}
 if(U==='bell'){M.stack.splice(i,1);const c=M.stack.filter(x=>x!=='hum');M.stack=M.stack.filter(x=>x==='hum');S.cart={t:0,x:M.x,got:c};M.act={k:'wait',t:0,d:1.1};say(S,'bell',{n:c.length});for(const x of c)bank(S,x);return true}
 const q=drop(S,i,{x:M.x-M.dir*4});M.act={k:'put',t:0,d:.16};say(S,'put',{id,x:q.x});return true};
const bank=(S,id)=>{if(id==='hum')return;if(IT[id].use==='mark'){S.marks.push(id);say(S,'mark',{id})}else S.bank.push(id)};
const tipIt=(S,k,n)=>{n=Math.round(n);if(n>0)S.tip[k]=(S.tip[k]||0)+n;return n};
const top=S=>{let i=S.me.stack.length-1;while(i>=0&&S.me.stack[i]==='hum')i--;return i};
const near=(S,x,d)=>S.things.filter(q=>Math.abs(q.x-x)<d).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
/* where the goal is, and what happens there */
const reach=S=>{const M=S.me,G=S.goal;if(G.k==='thing'){const q=S.things.find(q=>q.u===G.u);if(!q){S.goal=null;return}
  if(M.stack.length>=PILE){S.goal=null;say(S,'full');return}
  M.act=q.dug?{k:'dig',t:0,d:S.B.help.includes('dog')?.45:1.15,u:q.u}:q.h?{k:'climb',t:0,d:.95,u:q.u}:{k:'lift',t:0,d:.13+IT[q.id].w*.07,u:q.u};if(q.dug)say(S,'dig',{x:q.x})}
 else if(G.k==='up'){const R=S.refuge.find(r=>r.x===G.x);if(R){while(load(S)>R.max){let i=M.stack.length-1;while(i>=0&&M.stack[i]==='hum')i--;if(i<0)break;const id=M.stack[i];drop(S,i);say(S,'put',{id,x:M.x})}M.up=R;M.x=R.x;M.v=0;say(S,'up',{r:R.k})}}
 else if(G.k==='door'){const D=S.doors[G.i],i=D?M.stack.lastIndexOf(D.want):-1;if(D&&i>=0){M.stack[i]=D.give;S.seen[D.give]=1;say(S,'swap',{id:D.give,want:D.want,fresh:!S.B.seen[D.give]});D.want=D.give=null;D.shut=1}else if(D&&!D.shut)say(S,'knock',{i:G.i})}
 else if(G.k==='diver'){const V=S.diver;let i=M.stack.length-1;while(i>=0&&M.stack[i]==='hum')i--;if(V&&!V.got&&i>=0){const m=has(S.B,'deep')?3:1;let k=0;while(k<m&&(i=top(S))>=0){V.got=M.stack.splice(i,1)[0];bank(S,V.got);k++}V.dir=-1;say(S,'diver',{id:V.got,n:k})}}
 else if(G.k==='clam'){const C=S.clams[G.i];if(C&&!C.got){const o=clamOpen(S,C);if(o>.55&&M.stack.length>=PILE)say(S,'full');else if(o>.55){M.act={k:'clam',t:0,d:.42,i:G.i}}else if(o>0){M.act={k:'wait',t:0,d:1.5,ouch:1};say(S,'pinch')}else say(S,'shut')}}
 else if(G.k==='octo'){const O=S.octo,i=top(S);if(O&&O.n>0){if(i<0||IT[M.stack[i]].use==='mark')say(S,'octono');else M.act={k:'swap',t:0,d:.42}}}
 else if(G.k==='post'){const i=top(S);if(S.post&&S.post.n>0&&i>=0&&IT[M.stack[i]].use!=='mark')M.act={k:'post',t:0,d:.42}}
 else if(G.k==='plug'){if(M.stack.includes('hum')){M.stack=M.stack.filter(i=>i!=='hum');S.phase='sing';S.ph=0;S.ended=1;for(const i of M.stack)bank(S,i);M.stack=[];say(S,'sing')}else say(S,S.B.end?'hums':'hollow')}
 S.goal=null};
/* a moment after you reach them, so that a finger that only passed by can take it back */
const swapIt=S=>{const M=S.me,O=S.octo,i=top(S);if(!O||O.n<1||i<0||IT[M.stack[i]].use==='mark')return;S.goal=null;/* a second tap meanwhile is not a second swap */const was=IT[M.stack[i]],k=S.r(),s=clamp((was.s>0?was.s:S.n-1)+(k<.22?-1:k<.72?1:2),1,7),c=FIND.filter(t=>t.s===s&&t.id!==was.id&&t.w<3.1),t=c[Math.floor(S.r()*c.length)];M.stack[i]=t.id;O.n--;S.seen[t.id]=1;say(S,'octo',{id:t.id,was:was.id,good:t.p>was.p,fresh:!S.B.seen[t.id]})},postIt=S=>{const M=S.me,i=top(S);if(!S.post||S.post.n<1||i<0||IT[M.stack[i]].use==='mark')return;S.post.n--;const id=M.stack.splice(i,1)[0];bank(S,id);say(S,'post',{id})};
const settle=S=>{S.phase='done';S.ph=0;finish(S);say(S,'done')};
const caught=S=>{const M=S.me;S.goal=null;M.act=null;S.ph=0;S.hitAt=M.x;
 if(M.up){S.phase='boat';let i=0;const keep=[];S.fare=[];for(const id of M.stack){if(id==='hum')continue;((has(S.B,'crew')?i++>0:i++%2)?keep:S.fare).push(id)}if(S.fare.length===1&&!keep.length){keep.push(S.fare.pop())}
  /* he never takes the great heavy ones: they don't fit */S.fare=S.fare.filter(id=>{if(IT[id].use==='mark'){keep.push(id);return false}return true});S.kept=keep;for(const id of keep)bank(S,id);M.stack=[];say(S,'boat',{n:S.fare.length});return}
 const tubIn=M.stack.indexOf('tub'),tubBy=S.things.find(q=>q.id==='tub'&&!q.dug&&Math.abs(q.x-M.x)<70);
 if(tubIn>=0||tubBy){if(tubIn>=0)M.stack.splice(tubIn,1);else S.things.splice(S.things.indexOf(tubBy),1);S.phase='float';say(S,'float');return}
 if(M.stack.includes('helmet')){S.phase='float';S.dive=1;const rest=M.stack.filter(i=>i!=='helmet'&&i!=='hum');while(rest.length>4)S.lost.push({id:rest.pop(),x:M.x});M.stack=['helmet',...rest];say(S,'float',{dive:1});return}
 /* something flat to stand on: ride it */const flat=M.stack.find(i=>i==='plank'||i==='door');if(flat&&M.x>260&&!S.surf){S.phase='surf';S.surf={p:0,v:0,t:0,good:0,on:flat,a:S.r()*6,from:M.x};S.run=0;/* a board can't hold the great heavy ones. They float off, and lie nearer next time */const big=M.stack.find(i=>IT[i].use==='mark');if(big){M.stack=M.stack.filter(i=>i!==big);S.lost.push({id:big,x:M.x})}say(S,'surf',{big});return}
 wash(S)};
/* the sea wins: what you carried drifts */
const wash=S=>{const M=S.me;S.phase='wash';S.ph=0;const c=M.stack.filter(i=>i!=='hum');if(S.B.house.includes('anchor'))c.sort((a,b)=>IT[b].p-IT[a].p).splice(0,2).forEach(i=>IT[i].use==='mark'?c.push(i):bank(S,i));for(const id of c)S.lost.push({id,x:M.x});M.stack=[];say(S,'wash',{n:c.length})};
const step=S=>{const M=S.me,dt=DT;if(S.phase==='wait')return;
 if(S.phase==='done'){S.ph+=dt;return}
 if(S.phase==='sing'){S.ph+=dt;S.front=Math.max(-40,S.L-Math.max(0,S.ph-5)*2600);if(S.ph>6.5){const e=clamp((S.ph-6.5)/8,0,1);M.x=mix(PLUG,-14,e*e*(3-2*e));M.dir=-1}if(S.ph>15.5)settle(S);return}
 S.t+=dt;if(S.cart&&(S.cart.t+=dt)>5)S.cart=null;
 const pre=S.t-dt;for(const[k,a]of[['birds',14],['tremble',7],['turn',0]])if(pre<S.T-a&&S.t>=S.T-a){const was=S.told||(S.told={});if(k==='turn')S.turnX=M.x;if(!was[k]){was[k]=1;say(S,k)}}
 if(S.B.house.includes('clock')&&pre<S.T-22&&S.t>=S.T-22)say(S,'chime');
 if(S.t>S.T)S.front-=S.V*dt;
 if(S.phase==='surf'){const F=S.surf;F.t+=dt;S.ph+=dt;S.front-=S.V*.5*dt;/* it tips over more easily the longer you stand on it */const wob=Math.sin(F.t*1.9+F.a)*1.1+Math.sin(F.t*3.3+F.a*2)*.7,g=Math.min(1,F.t/2.5);F.v+=(F.p*(.7+g*.35+Math.min(.5,F.t/20))+wob*(.4+g*.38)+S.run*4.2)*dt;F.v*=1-dt*1.5;F.p+=F.v*dt;if(Math.abs(F.p)<.5)F.good+=dt;M.dir=-1;M.v=-S.V;M.x=Math.max(-20,Math.min(M.x,S.front+34));
  if(Math.abs(F.p)>=1&&M.x>40){say(S,'tipped');wash(S)}else if(M.x<=0){const n=tipIt(S,'surf',Math.min(6,F.good)*(9+S.n*9));S.surfed=1;const c=M.stack.filter(i=>i!=='hum');M.stack=M.stack.filter(i=>i==='hum');for(const id of c)bank(S,id);M.v=0;S.phase='float';S.rode=1;say(S,'surfed',{n,ids:c})}crowd(S,dt);return}
 if(S.phase==='wash'||S.phase==='float'||S.phase==='boat'){S.ph+=dt;if(S.phase==='boat'){if(S.ph>1.6)M.x=Math.max(-10,M.x-Math.max(900,S.hitAt/2.2)*dt);if(M.x<=0&&S.ph>3)settle(S)}
  else{M.x=Math.max(-20,Math.min(M.x,S.front+(S.phase==='float'?46:20)));if(M.x<=-20||S.front<-30){if(S.phase==='float'){for(const i of M.stack)bank(S,i);M.stack=[]}if((S.ph2=(S.ph2||0)+dt)>.9)settle(S)}}
  crowd(S,dt);return}
 /* you */
 let want=0,W=load(S);const v0=pace(S);
 if(M.fall>0){M.fall-=dt;M.v=0;if(M.fall<=0){M.x=M.fallDir>0?TR[0]-24:TR[0]-24;say(S,'out')}}
 else if(M.act){M.v*=.7;const A=M.act;A.t+=dt;if(S.run&&A.k!=='wait'&&A.t>.1&&A.k!=='lift')M.act=null;else if(A.t>=A.d){M.act=null;if(A.k==='swap')swapIt(S);if(A.k==='post')postIt(S);if(A.k==='clam'){const C=S.clams[A.i];if(C&&!C.got){C.got=1;if(M.stack.length<PILE){M.stack.push('button');S.seen.button=1;say(S,'got',{id:'button',fresh:!S.B.seen.button})}}}const q=A.u&&S.things.find(q=>q.u===A.u);if(q){if(A.k==='dig'){q.dug=0;q.pop=1;say(S,'dug',{id:q.id})}q.h=0;lift(S,q)}}}
 else if(M.fly){const Y=M.fly;Y.t+=dt;const e=Math.min(1,Y.t/Y.d);M.x=mix(Y.a,Y.b,e);M.v=(Y.b-Y.a)/Y.d;if(e>=1){M.fly=null;M.v*=.4;say(S,'land')}}
 else if(M.up){M.v=0;if(S.run||S.goal){M.up=null;say(S,'down')}}
 else{if(S.run){want=S.run;S.goal=null}else if(S.goal){let x=S.goal.x;if(S.goal.k==='thing'){const q=S.things.find(q=>q.u===S.goal.u);if(q)x=q.x;else S.goal=null}if(S.goal&&S.goal.k==='diver'&&S.diver)x=S.diver.x;if(S.goal){if(Math.abs(x-M.x)<9+v0*dt*2)reach(S);else want=Math.sign(x-M.x)}}
  let v=want*v0;if(want<0&&wind(S)&&M.stack.includes('umbrella'))v*=1.4;if(want>0&&S.kind==='gale'&&!M.stack.includes('umbrella'))v*=.92;
  const P=S.sand.find(s=>M.x>s.x&&M.x<s.x+s.w);
  if(P&&!P.ok){const lazy=Math.abs(M.v)<50;M.sink=clamp(M.sink+dt*(lazy?.42:-.25+W*.075),0,1);v*=1-M.sink*.72;if(lazy&&!S.zz){S.zz=1}if(M.sink>=1){M.sink=0;const i=M.stack.length-1;let id=null;if(i>=0&&M.stack[i]!=='hum'){id=M.stack[i];drop(S,i,{x:P.x-30})}M.x=P.x-46;M.v=0;S.goal=null;M.act={k:'wait',t:0,d:.5};say(S,'burp',{id})}}
  else M.sink=Math.max(0,M.sink-dt*3);
  if(v&&Math.sign(v)!==M.dir)M.dir=Math.sign(v);M.v+=(v-M.v)*Math.min(1,dt*(S.kind==='ice'?want?3.2:1.9:want?11:16));M.x+=M.v*dt;
  for(const V of S.vents)if(Math.floor((S.t+V.o)/VENT)!==Math.floor((S.t-dt+V.o)/VENT)&&Math.abs(M.x-V.x)<52){const d=(want||M.dir)*(560/(1+W/(strong(S.B)*1.8))+120);let b=clamp(M.x+d,-20,S.n===7?PLUG-40:S.L-60);if(b>TR[0]-30&&b<TR[1]+30&&S.n>=6)b=d<0?(M.x>TR[1]?TR[1]+34:b):TR[0]-34;M.fly={t:0,d:.55+Math.abs(b-M.x)/900,a:M.x,b};M.sink=0;if(S.goal&&S.goal.k==='x')S.goal=null;say(S,'fly',{x:V.x})}
  if(S.n>=6&&M.x>TR[0]&&M.x<TR[1]){const lim=bridge(S);S.creak=W/lim;if(W>lim&&Math.abs(M.x-(TR[0]+TR[1])/2)<130){M.fall=3.2;M.v=0;S.goal=null;while(load(S)>lim){let i=M.stack.length-1;while(i>=0&&M.stack[i]==='hum')i--;if(i<0)break;drop(S,i,{x:M.dir<0?TR[1]+40+M.stack.length*24:TR[0]-60-M.stack.length*24})}say(S,'fell')}}else S.creak=0}
 M.x=clamp(M.x,-90,S.n===7?PLUG+90:S.L-30);S.deep=Math.max(S.deep,M.x);
 if(S.kind==='fish'&&Math.abs(M.v)>20)for(const q of S.things)if(q.id==='fish'&&Math.abs(q.x-M.x)<16){saveFish(S,q);break}
 M.still=Math.abs(M.v)<30?M.still+dt:0;S.idle=S.run||S.goal||M.act?0:S.idle+dt;
 if(M.x<=0&&M.stack.some(i=>i!=='hum')){const c=M.stack.filter(i=>i!=='hum');M.stack=M.stack.filter(i=>i==='hum');for(const id of c)bank(S,id);/* a big armful, and the sea right behind you, are both worth something */const v=c.reduce((a,i)=>a+worth(S.B,i,S.kind),0),arm=S.B.tide?tipIt(S,'arm',v*clamp((c.length-3)*.06,0,.25)):0,late=S.t>S.T&&S.front-M.x<300&&S.turnX>450?tipIt(S,'late',v*.25+5):0;say(S,'home',{n:c.length,ids:c,arm,late})}
 if(M.x<=0&&M.stack.includes('hum')&&!S.B.shell&&!S.shell){S.shell=1;M.stack=[];say(S,'hum')}
 if(M.x<=0&&S.idle>1.3&&S.t<S.T-.5&&(S.bank.length||S.marks.length||S.shell))S.t=Math.min(S.T-.5,S.t+dt*7);
 crowd(S,dt);
 if(S.front<=M.x+16&&M.x>0)caught(S);else if(S.front<=0)settle(S);
};
/* everybody else out there */
const crowd=(S,dt)=>{const M=S.me,R=S.rival,wet=x=>S.front<x;
 if(R){R.t-=dt;const sp=225+S.n*14;if(R.st==='out'&&R.t<=0){if(!R.target||!S.things.includes(R.target)){const c=S.things.filter(q=>!q.mine&&!q.dug&&!q.h&&q.id!==S.B.wish&&IT[q.id].p&&q.x>R.x-60&&q.x<Math.min(S.L-200,S.n*SL)&&IT[q.id].w<3);R.target=c.sort((a,b)=>IT[b.id].p/(1+Math.abs(b.x-R.x)/900)-IT[a.id].p/(1+Math.abs(a.x-R.x)/900))[0]||null;if(R.lastT&&R.target!==R.lastT)say(S,'tut',{x:R.x});R.lastT=R.target}
   const T=R.target,late=S.T-S.t<R.x/(sp*.86)+5;if(late||!T||R.got&&!T){R.st='home';if(late)say(S,'rival',{x:R.x})}else{const d=T.x-R.x;R.dir=Math.sign(d)||1;if(Math.abs(d)<8){S.things.splice(S.things.indexOf(T),1);R.got=T.id;R.st='home';R.t=.6;R.lastT=null;say(S,'theirs',{x:R.x,id:T.id})}else R.x+=R.dir*sp*dt}}
  else if(R.st==='home'&&R.t<=0){R.dir=-1;R.x-=sp*.86*dt;if(R.x<-110)R.st='gone'}}
 const V=S.diver;if(V&&!wet(V.x)){V.x+=V.dir*26*dt;if(V.x<2*SL+60)V.dir=V.got?-1:1;if(V.x>Math.min(S.L-300,(S.n)*SL-200)&&!V.got)V.dir=-1}
 const i=M.stack.length-1,top=M.stack[i];
 if(S.gull){const G=S.gull;G.t+=dt;if(G.st==='aim'&&G.t>1.7){if(Math.abs(M.v)<70&&top&&IT[top].w<=.6&&top!=='hum'&&!M.up&&S.phase==='out'){M.stack.pop();const x=Math.min(M.x+230,S.L-60);G.st='off';G.id=top;G.to=x;G.t=0;say(S,'gull',{id:top})}else{G.st='miss';G.t=0;say(S,'missed')}}else if(G.st!=='aim'&&G.t>1.6){if(G.id)S.things.push({u:S.uid++,id:G.id,x:G.to,h:0,mine:1});S.gull=null;S.gullT=16+S.r()*12}}
 else if(S.n>=3&&!S.B.house.includes('lady')&&M.x>1200&&S.phase==='out'){S.gullT-=dt;if(S.gullT<0&&M.still>1&&top&&IT[top].w<=.6&&top!=='hum'){S.gull={st:'aim',t:0};say(S,'cry')}}};
/* when the water is back. Only here does the book change. */
const finish=S=>{const B=S.B;if(S.closed)return;S.closed=1;B.tide++;B.seed=(B.seed*16807+S.uid)%2147483646+1;S.late=!B.shell&&!S.shell;B.shell=1;/* the shell always finds its way to the windowsill: the ending needs it */
 B.porch=B.porch.filter((_,i)=>!S.took.includes(i));B.take=[];B.fix=S.fix;B.doors=S.doors.length?S.doors.map(d=>d.want?{want:d.want,give:d.give}:null).filter(Boolean):B.doors;while(B.doors.length&&B.doors.length<3){const r=S.r,low=FIND.filter(t=>t.s>0&&t.s<4&&t.w<1.5),hi=FIND.filter(t=>t.s===5||t.s===6);B.doors.push({want:low[Math.floor(r()*low.length)].id,give:hi[Math.floor(r()*hi.length)].id})}
 for(const id in S.seen)B.seen[id]=(B.seen[id]||0)+1;
 /* what you leave out there, the sea carries some of the way home */
 let left=[...S.things.filter(q=>q.mine),...S.lost];const big=MARK[S.n-1];left=left.filter(q=>q.id!=='hum'&&!S.marks.includes(q.id));left.sort((a,b)=>(IT[b.id].use==='mark')-(IT[a.id].use==='mark')||IT[b.id].p-IT[a.id].p);B.left=left.slice(0,6).map((q,i)=>({id:q.id,x:Math.round(Math.max(150+i*70,q.x-(IT[q.id].use==='mark'?330:480)))}));
 S.news='';B.news='';B.stay++;for(const id of S.marks)if(!B.house.includes(id)){B.house.push(id);S.opened=B.n;B.stay=0;if(B.n<7)B.n++;S.news=id}
 for(const id of S.bank)B.home[id]=1;for(const id of S.marks)B.home[id]=1;
 if(S.bank.includes('letter')&&B.letters<LETTER.length&&!S.marks.length){B.news=S.letter=LETTER[B.letters];B.letters++}
 if(B.wish&&S.bank.includes(B.wish)){S.granted=B.wish;B.wishes++;tipIt(S,'wish',Math.max(15,worth(B,B.wish,S.kind)*2)*(has(B,'garden')?2:1));B.wish=''}
 S.sets=SETS.filter(s=>!B.sets.includes(s[0])&&s[2].every(i=>B.home[i]));B.fresh=S.sets.map(s=>s[0]);for(const s of S.sets){B.sets.push(s[0]);tipIt(S,'set',s[2].reduce((a,i)=>a+IT[i].p,0)*.5)}
 if(S.saved){B.fish+=S.saved;tipIt(S,'fish',S.saved*(2+B.n*2))}if(S.rode)B.surf++;
 B.tips=Object.entries(S.tip);
 const v=S.bank.reduce((a,i)=>a+worth(B,i,S.kind),0);S.value=v;S.record=v>B.best&&B.tide>2;B.best=Math.max(B.best,v);B.sale=S.bank.slice();B.saleKind=S.kind;if(S.phase==='done'&&S.lost.length&&!S.bank.length)B.washed++;if(S.ended){B.end=1}};
const canKeep=(B,id,porch)=>IT[id].use==='house'?!B.pieces.includes(id):useful(id)&&porch<PORCH;
/* keep: the places in the sale of what is not for selling */
const sell=(B,keep)=>{const k=B.saleKind in KIND?B.saleKind:'day';let sum=0;const rate=B.sale.map(id=>worth(B,id,k));B.sale.forEach((id,i)=>{if(keep.includes(i)&&canKeep(B,id,B.porch.length))IT[id].use==='house'?B.pieces.push(id):B.porch.push(id);else sum+=rate[i]});for(const t of B.tips)sum+=t[1];B.tips=[];B.fresh=[];B.p+=sum;B.total+=sum;B.sale=null;B.saleKind='';B.kind=nextKind(B);if(!B.wish&&B.tide>1)B.wish=nextWish(B);return sum};
const price=(B,k)=>k==='boots'?BOOTS[B.boots]:k==='straps'?STRAPS[B.straps]:(HELP.find(h=>h[0]===k)||[])[2];
const buy=(B,k)=>{const c=price(B,k);if(c===undefined||B.p<c||B.help.includes(k))return false;B.p-=c;if(k==='boots'||k==='straps')B[k]++;else B.help.push(k);return true};
/* END SIM */

/* ---------- drawing. Every picture is first drawn plainly, then painted again in dots of nearly pure colour that mix in the eye. */
let q,Z=1,D=1;const TAU=Math.PI*2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const R=(x,y,w,h,r,c)=>{q.fillStyle=c;q.beginPath();q.roundRect(x,y,w,h,r);q.fill()},E=(x,y,a,b,c,t)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,t||0,0,TAU);q.fill()};
const F=(c,p)=>{q.fillStyle=c;q.fill(new Path2D(p))},K=(w,c,p)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.stroke(new Path2D(p))};
const hash=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return((n^n>>>16)>>>0)/4294967296},h2=(a,b)=>hash(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0);
const PURE=[[96,92,214],[255,178,92],[255,255,255],[238,104,142],[64,170,188]];
const dye=(r,g,b,u,v,s=1)=>{let m=null,k=0;if(u<.44)k=0;else if(u<.63){m=PURE[0];k=.3}else if(u<.79){m=PURE[1];k=.28}else if(u<.9){m=PURE[2];k=.4}else if(u<.96){m=PURE[3];k=.3}else{m=PURE[4];k=.34}k*=s;
 const l=(v-.5)*26*s;if(m){r+=(m[0]-r)*k;g+=(m[1]-g)*k;b+=(m[2]-b)*k}return'rgb('+(clamp(r+l,0,255)|0)+','+(clamp(g+l,0,255)|0)+','+(clamp(b+l,0,255)|0)+')'};
/* a drawing in, a sprite in dots out. size in world units, ax ay where its foot is */
const paint=(f,w,h,ax,ay,o={})=>{const k=(o.k||Z)*D,rim=o.rim===undefined?1.5:o.rim,gap=(o.gap||2.7)/(o.k||Z)*(o.k?1:1),src=mk(w*2,h*2),old=q;q=src.getContext('2d',{willReadFrequently:true});q.scale(2,2);q.translate(ax,ay);f();const im=q.getImageData(0,0,src.width,src.height).data,out=mk(w*k,h*k),g=out.getContext('2d');if(rim){/* a dark edge, so that it stands out from the dotted sand */const e=mk(src.width,src.height),eg=e.getContext('2d');eg.drawImage(src,0,0);eg.globalCompositeOperation='source-in';eg.fillStyle='#3a2a6a';eg.fillRect(0,0,e.width,e.height);g.globalAlpha=.8;for(let a=0;a<8;a++)g.drawImage(e,Math.cos(a*TAU/8)*rim*k,Math.sin(a*TAU/8)*rim*k,out.width,out.height)}g.globalAlpha=o.under??.9;g.drawImage(src,0,0,out.width,out.height);g.globalAlpha=1;g.scale(k,k);
 const sd=o.seed||1,rr=gap*.56;for(let j=0;j<h/gap;j++)for(let i=0;i<w/gap;i++){const u=h2(i+sd*911,j),v=h2(j+77,i+sd),x=(i+.5+(u-.5)*.7)*gap,y=(j+.5+(v-.5)*.7)*gap,n=((y*2|0)*src.width+(x*2|0))*4;if(!(im[n+3]>=110))continue;g.fillStyle=dye(im[n],im[n+1],im[n+2],h2(i*3+5,j*7+sd),h2(j*5,i+3));g.beginPath();g.arc(x,y,rr*(.75+u*.5),0,TAU);g.fill()}
 if(o.over){q=g;g.translate(ax,ay);o.over()}q=old;return{c:out,w,h,ax,ay}};
const stamp=(g,s,x,y,k,rot,fx)=>{const kk=k||1;if(!rot&&!fx){g.drawImage(s.c,x-s.ax*Z*kk,y-s.ay*Z*kk,s.w*Z*kk,s.h*Z*kk);return}g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(kk*(fx?-1:1),kk);g.drawImage(s.c,-s.ax*Z,-s.ay*Z,s.w*Z,s.h*Z);g.restore()};
const eyes=(x,y,d,r)=>{for(const s of[-1,1]){E(x+s*d,y,r,r*1.15,'#fff');E(x+s*d,y+r*.15,r*.5,r*.6,'#231d38')}};
/* the finds. Foot at 0,0, up is minus. */
const wood='#a8663a',dark='#5a3550',brass='#e8b440',iron='#53608c',cream='#fdf0d2',red='#e2503f',sea='#2f8fa8',blue='#3d62c4',pink='#f29ab2';
const DRAWN={
scallop(){F('#f59a86','M-15,-2C-20,-16 -10,-26 0,-26C10,-26 20,-16 15,-2L5,0L-5,0Z');K(1.8,'#c4506a','M0,-2L0,-24M-2,-2L-9,-21M2,-2L9,-21M-4,-2L-15,-13M4,-2L15,-13')},
hum(){F('#7a5ad0','M-20,1C-24,-23 -5,-36 10,-29C24,-22 21,-2 7,2Z');F('#ffb347','M-17,-2C-20,-20 -4,-32 9,-26C20,-20 18,-4 6,0Z');F('#fff4d6','M-9,-3C-10,-14 0,-20 7,-15C11,-9 6,-2 0,-1Z');K(2.6,'#7a6be0','M4,-24C14,-20 14,-8 6,-4M-2,-25C-13,-20 -14,-10 -12,-4');F('#7a5ad0','M8,-27L20,-39L16,-21Z')},
spoon(){K(4,'#8fa3c8','M-18,-3L6,-9');E(13,-11,9,6,'#c9d8ef',-.25);E(13,-12,5,3,'#fff',-.25)},
boot(){F('#7c4a2e','M-10,-30L4,-30L5,-13L17,-9C20,-6 19,-2 17,0L-10,0Z');R(-11,-32,16,6,2,'#c08a4e');K(1.6,cream,'M5,-20L0,-19M5,-16L0,-15');R(-10,-3,28,4,1,'#3b2440')},
teapot(){E(0,-14,16,14,'#4f9fd0');K(4.5,'#4f9fd0','M13,-17C22,-18 20,-28 27,-28');K(3.5,'#2d5fa8','M-14,-20C-27,-22 -26,-6 -13,-7');E(0,-27,8,3,'#2d5fa8');E(0,-31,3,3,brass);for(const x of[-7,1,9])E(x,-13,2.6,2.6,cream)},
letter(){R(-20,-14,30,14,6,'#7cc59a');R(8,-10,12,6,2,'#5aa27c');R(19,-10,5,6,1,'#b57a4a');R(-14,-11,16,8,1,cream);K(1.2,red,'M-12,-8L-2,-8')},
umbrella(){F(red,'M-30,-26C-26,-50 26,-50 30,-26C22,-31 16,-31 10,-26C4,-31 -4,-31 -10,-26C-16,-31 -22,-31 -30,-26Z');F(cream,'M-10,-26C-8,-40 -3,-44 0,-44C3,-44 8,-40 10,-26C4,-31 -4,-31 -10,-26Z');K(3,wood,'M0,-26L0,-4C0,3 9,3 9,-4');K(3,wood,'M0,-44L0,-49')},
plank(){q.save();q.rotate(-.07);R(-38,-10,76,9,1,'#c98a4c');K(1.3,'#8a5230','M-33,-7L4,-7M-12,-4L32,-4');E(-32,-5.5,1.5,1.5,dark);E(32,-6,1.5,1.5,dark);q.restore()},
bucket(){F('#e85a4a','M-14,-22L14,-22L10,0L-10,0Z');E(0,-22,14,4,'#8c2c4c');K(2,brass,'M-14,-22C-12,-38 12,-38 14,-22');R(-12.5,-14,25,4,0,'#ffd36a')},
tophat(){E(0,-3,22,5,'#3a3166');R(-13,-30,26,27,3,'#4a4088');R(-13,-12,26,6,0,'#d84a6a');E(0,-30,13,3,'#6a60b0')},
pillow(){F('#e4e8fa','M-24,-3C-20,-12 -24,-20 -22,-22C-10,-19 10,-19 22,-22C24,-18 20,-12 24,-3C10,2 -10,2 -24,-3Z');K(1.6,'#8d92d8','M-15,-15C-5,-12 5,-12 15,-15M-15,-8C-5,-5 5,-5 15,-8')},
lantern(){R(-9,-7,18,7,2,iron);R(-8,-28,16,21,3,'#ffd75c');E(0,-16,4,7,'#ff8a3a');R(-9,-32,18,5,2,iron);K(2.2,iron,'M-8,-31C-8,-44 8,-44 8,-31M-8,-28L-8,-7M8,-28L8,-7')},
bear(){const c='#c98546';E(0,-13,12,13,c);E(0,-31,11,10,c);E(-9,-39,4,4,c);E(9,-39,4,4,c);E(-12,-14,4,8,c,.5);E(12,-14,4,8,c,-.5);E(-7,-2,6,4,'#a5652e');E(7,-2,6,4,'#a5652e');E(0,-28,5,4,cream);E(0,-30,2,1.5,dark);E(-4,-34,1.6,1.8,dark);E(4,-34,1.6,1.8,dark);F(red,'M-7,-22L0,-20L7,-22L7,-17L0,-20L-7,-17Z')},
chair(){K(4,wood,'M-20,0L14,-40M18,0L-12,-26M-22,-14L20,-14');F('#4fa0d8','M-18,-14C-6,-12 4,-22 12,-40L20,-36C12,-16 4,-4 -14,-7Z');K(2.6,cream,'M-10,-9C2,-10 10,-22 16,-38')},
hatstand(){K(4,wood,'M0,0L0,-58M-12,0L0,-10L12,0M0,-50C-12,-50 -14,-58 -14,-60M0,-50C12,-50 14,-58 14,-60');E(0,-60,4,4,brass);E(-14,-58,10,3,blue);R(-20,-66,12,8,3,blue)},
gnome(){F('#3f7fd0','M-12,0L-10,-20L10,-20L12,0Z');F('#fff','M-10,-26C-8,-8 8,-8 10,-26Z');E(0,-27,9,7,'#ffc2a0');F(red,'M-12,-29C-6,-34 6,-34 12,-29L2,-54Z');E(0,-25,3,2.4,'#f0806a');E(-4,-29,1.3,1.5,dark);E(4,-29,1.3,1.5,dark);R(-12,-4,10,4,2,dark);R(2,-4,10,4,2,dark)},
tuba(){K(8,brass,'M6,-8C-18,-4 -20,-32 -4,-36C14,-38 16,-12 4,-14');F('#ffd873','M-6,-36C-4,-48 -16,-54 -22,-60L20,-60C14,-54 6,-46 8,-34Z');E(-1,-60,21,5,'#b87a28');K(3,'#b87a28','M-14,-24L-22,-28M-2,-22L-2,-28M4,-20L4,-28')},
books(){R(-20,-9,40,9,1,'#4d6fc0');R(-17,-17,36,8,1,'#d8563c');R(-19,-26,34,9,1,'#4fae88');for(const y of[-7,-15,-24])R(12,y,8,5,0,cream);q.save();q.rotate(-.12);R(-13,-35,30,8,1,'#8a5cc0');q.restore()},
bell(){F(brass,'M-19,-6C-12,-12 -14,-36 0,-38C14,-36 12,-12 19,-6Z');R(-21,-8,42,5,2,'#c98a24');E(0,-2,5,4,'#8a5520');K(3.4,'#8a5520','M-6,-38C-6,-46 6,-46 6,-38');F('#fff2b8','M-9,-12C-6,-20 -7,-30 -1,-34C-4,-26 -3,-18 -5,-12Z')},
porthole(){E(0,-23,23,23,brass);E(0,-23,15,15,'#7cc8e8');F('#d8f2ff','M-9,-28C-6,-34 2,-36 6,-34L-6,-18Z');for(let i=0;i<8;i++)E(Math.cos(i*.785)*19,-23+Math.sin(i*.785)*19,2,2,'#8a5520')},
flag(){K(3,wood,'M-18,0L-18,-56');F('#7a5ad0','M-17,-54C-4,-60 6,-46 24,-54L22,-28C6,-22 -4,-34 -17,-28Z');E(2,-40,8,8,'#ffd75c');E(5,-42,6,6,'#7a5ad0')},
cage(){E(0,-3,17,4,brass);K(1.8,'#b8862c','M-16,-4L-16,-28C-16,-46 16,-46 16,-28L16,-4M-8,-4L-8,-39M0,-4L0,-42M8,-4L8,-39M-16,-24L16,-24M0,-42L0,-50');E(0,-16,6,8,'#4fc27a');E(1,-26,5,5,'#4fc27a');F('#ff9a3a','M5,-27L11,-25L5,-23Z');E(2,-27,1.2,1.2,dark)},
helm(){K(5,wood,'M0,0L0,-58M-29,-29L29,-29M-20,-9L20,-49M-20,-49L20,-9');q.strokeStyle='#8a4a2a';q.lineWidth=6;q.beginPath();q.arc(0,-29,19,0,TAU);q.stroke();E(0,-29,7,7,brass)},
scope(){q.save();q.translate(0,-12);q.rotate(-.35);R(-26,-6,20,12,2,'#8a4a2a');R(-7,-5,16,10,1,brass);R(8,-4,15,8,1,'#c98a24');R(-28,-7,4,14,1,brass);q.restore()},
hammock(){F('#f0a04a','M-30,-22C-20,2 20,2 30,-22C18,-10 -18,-10 -30,-22Z');K(2,red,'M-22,-13C-10,-3 10,-3 22,-13');K(2,cream,'M-30,-22L-38,-30M30,-22L38,-30')},
bottle(){R(-26,-24,42,24,11,'#a8dcd8');R(14,-16,12,8,2,'#7cc0bc');R(25,-16,5,8,1,wood);F(wood,'M-16,-8L6,-8L2,-3L-12,-3Z');F('#fff','M-6,-9L-6,-21L4,-10Z');K(1.4,dark,'M-6,-8L-6,-21')},
horn(){F(red,'M-14,-20L16,-34L16,0L-14,-12Z');E(16,-17,6,17,'#8c2440');R(-24,-20,12,9,2,iron);R(-18,-10,18,10,2,iron)},
tub(){F('#f4f6ff','M-44,-34L44,-34C42,-12 34,-6 26,-5L-26,-5C-34,-6 -42,-12 -44,-34Z');R(-48,-38,96,7,3,'#c8d2f4');for(const x of[-26,26])F(brass,`M${x-6},-6L${x+6},-6L${x+4},0L${x-4},0Z`);K(3.4,brass,'M38,-38L38,-48L30,-48L30,-44');F('#b4c0ea','M-38,-24C-34,-12 -28,-9 -20,-9L-26,-20Z')},
bike(){q.lineWidth=3.4;q.strokeStyle='#3a3166';for(const x of[-22,22]){q.beginPath();q.arc(x,-15,14,0,TAU);q.stroke();K(.9,'#9a96c8',`M${x-12},-15L${x+12},-15M${x},-27L${x},-3`)}K(3.4,'#3fb0a0','M-22,-15L-9,-36L12,-36L0,-15L-22,-15M0,-15L-11,-40M22,-15L12,-42');K(3.4,dark,'M-17,-41L-6,-41M12,-42L5,-46')},
mirror(){R(-17,-60,34,58,16,brass);R(-13,-56,26,50,12,'#bfe2f6');F('#fff','M-9,-42L5,-54L9,-52L-9,-34Z');K(3,wood,'M-20,0L-12,-10M20,0L12,-10')},
glass(){E(0,-17,17,17,wood);E(0,-17,12,12,cream);K(2,red,'M0,-17L7,-25');K(1.2,dark,'M-9,-17L-7,-17M9,-17L7,-17M0,-26L0,-24');E(0,-17,2,2,dark);R(-4,-42,8,10,3,wood)},
cello(){F('#c4602c','M-15,-10C-18,-26 -8,-24 -10,-32C-12,-46 12,-46 10,-32C8,-24 18,-26 15,-10C12,0 -12,0 -15,-10Z');K(4.4,dark,'M0,-30L0,-70');E(0,-72,3.4,4,wood);K(1,cream,'M-2,-8L-2,-66M2,-8L2,-66');K(1.6,dark,'M-7,-24L-7,-14M7,-24L7,-14')},
globe(){R(-13,-7,26,7,2,'#b0483c');E(0,-21,16,16,'#d2ecfa');F('#fff','M-13,-13C-6,-18 6,-18 13,-13C8,-5 -8,-5 -13,-13Z');F('#3fae78','M0,-31L7,-15L-7,-15Z');for(const[x,y]of[[-9,-24],[8,-27],[-4,-33],[10,-18]])E(x,y,1.5,1.5,'#fff')},
sign(){K(4,iron,'M0,0L0,-60');R(-28,-60,56,17,2,'#2d6fb0');R(-25,-57,50,11,1,cream);for(const x of[-19,-10,-1,8,17])R(x-2.5,-54.5,5,6,1,'#2d6fb0')},
postbox(){R(-17,-56,34,56,9,red);R(-19,-58,38,9,4,'#ff7a5a');R(-19,-6,38,6,1,'#40284a');R(-10,-43,20,4,1,'#3a1830');R(-9,-34,18,13,1,cream)},
gramo(){R(-19,-13,34,13,2,wood);E(-3,-14,15,3,dark);K(4,brass,'M-12,-15C-16,-26 -8,-30 -2,-32');F('#ffcf5a','M-4,-36C6,-44 6,-56 8,-64C22,-56 30,-44 28,-32C18,-30 8,-28 -2,-29Z');E(19,-49,9,18,'#e0803c',-.52);E(19,-49,4,9,'#8a3a4a',-.52)},
cake(){R(-22,-15,44,15,3,'#f7c4d6');R(-15,-27,30,12,3,'#fff3e0');F('#e8608a','M-22,-14C-16,-6 -12,-14 -8,-7C-4,-14 2,-5 6,-13C12,-5 16,-13 22,-10L22,-16L-22,-16Z');for(const x of[-9,0,9]){R(x-1.3,-37,2.6,10,1,blue);E(x,-40,2.2,3.4,'#ffb52e')}},
dummy(){F('#e8c8a4','M-14,-58C-10,-64 10,-64 14,-58C18,-46 10,-40 12,-26L-12,-26C-10,-40 -18,-46 -14,-58Z');R(-4,-70,8,8,3,wood);K(3.4,wood,'M0,-26L0,-4M-12,0L0,-6L12,0');K(1.2,'#b88660','M0,-62L0,-27')},
door(){R(-19,-68,38,68,2,'#2f9f7c');R(-14,-63,12,22,1,'#58c8a0');R(2,-63,12,22,1,'#58c8a0');R(-14,-35,12,28,1,'#227a62');R(2,-35,12,28,1,'#227a62');E(14,-35,2.6,2.6,brass);R(-6,-38,12,3,1,brass)},
typer(){R(-20,-13,40,13,3,'#3e4a80');R(-15,-25,30,13,2,'#5a68a8');R(-22,-27,44,5,2,dark);R(-11,-43,22,17,1,cream);for(let j=0;j<2;j++)for(let i=0;i<6;i++)E(-13+i*5.2,-9+j*5,1.8,1.8,cream);K(1.1,'#7a7aa0','M-7,-38L7,-38M-7,-34L3,-34')},
vane(){K(3,iron,'M0,0L0,-34M-18,-20L18,-20');F(brass,'M-14,-36C-20,-46 -22,-54 -16,-56C-14,-48 -6,-46 2,-48C2,-56 8,-62 12,-58C16,-56 12,-54 13,-50C14,-40 4,-32 -14,-36Z');F(red,'M8,-60C8,-66 14,-66 14,-60Z');F(red,'M18,-20L12,-24L12,-16Z')},
lustre(){K(2.6,brass,'M0,-62L0,-30M-26,-34C-22,-22 -6,-24 0,-30C6,-24 22,-22 26,-34M-14,-40C-12,-28 12,-28 14,-40');for(const x of[-26,-14,14,26]){R(x-1.6,-46+(Math.abs(x)<20?-5:0),3.2,10,1,cream);E(x,-49+(Math.abs(x)<20?-5:0),2.6,4,'#ffc83a')}for(const[x,y]of[[0,-12],[-10,-16],[10,-16],[-20,-20],[20,-20],[-5,-5],[5,-5]])F('#a8dcf4',`M${x},${y-7}L${x+3.4},${y}L${x},${y+5}L${x-3.4},${y}Z`)},
tooth(){F('#fff6e0','M-17,-46C-10,-54 -4,-46 0,-46C4,-46 10,-54 17,-46C22,-32 14,-20 12,0C8,2 5,-16 0,-17C-5,-16 -8,2 -12,0C-14,-20 -22,-32 -17,-46Z');F('#d8cdea','M10,-44C16,-34 10,-22 9,-4C12,-16 20,-32 16,-44Z')},
chest(){R(-27,-24,54,24,2,wood);F('#c07a40','M-27,-24C-27,-42 27,-42 27,-24Z');R(-29,-26,58,4,1,brass);R(-19,-37,5,37,1,brass);R(14,-37,5,37,1,brass);R(-5,-28,10,10,2,'#ffe08a');E(0,-23,1.8,2.4,dark);F('#ffe58a','M-10,-27L-6,-31L-1,-27Z')},
pearl(){E(0,-19,19,19,'#efe4f6');E(4,-14,13,12,'#d6c2ea');E(-6,-26,6,5,'#fff');E(6,-10,6,4,'#f6c8d2')},
crown(){F(brass,'M-19,-4L-23,-28L-11,-16L0,-34L11,-16L23,-28L19,-4Z');R(-19,-7,38,7,2,'#c98a24');for(const[x,c]of[[-10,red],[0,blue],[10,'#3fae78']])E(x,-3.5,2.6,2.6,c);for(const[x,y]of[[-23,-29],[0,-35],[23,-29]])E(x,y,3,3,'#fff3b8')},
helmet(){E(0,-26,21,22,'#d08a3c');R(-22,-9,44,9,3,'#a8622c');E(0,-27,12,12,'#a8622c');E(0,-27,9,9,'#8fd4ea');E(-3,-30,3,3,'#fff');E(-19,-27,4,6,'#8a4a24');E(19,-27,4,6,'#8a4a24');for(const x of[-15,-5,5,15])E(x,-4.5,1.6,1.6,'#ffd88a')},
cannon(){q.save();q.translate(-4,-19);q.rotate(-.18);R(-26,-10,60,20,8,'#454e80');R(26,-12,9,24,3,'#5c68a0');E(-28,0,5,5,'#454e80');q.restore();E(-6,-11,12,12,wood);E(-6,-11,6,6,'#d8a060')},
star(){F('#ffe45e','M0,-46L7,-29L25,-28L11,-17L16,0L0,-10L-16,0L-11,-17L-25,-28L-7,-29Z');E(-5,-22,1.8,2.4,dark);E(5,-22,1.8,2.4,dark);K(1.6,dark,'M-4,-16C-2,-13 2,-13 4,-16')},
socks(){R(-22,-20,44,20,3,'#8a5a3a');R(-20,-15,40,9,1,'#b88050');E(0,-10,2.4,2.4,brass);const c=[red,'#3fb0a0','#ffd04a',pink,blue];c.forEach((k,i)=>{const x=-17+i*8;F(k,`M${x},-18L${x-1},${-34-i%2*7}L${x+7},${-34-i%2*7}L${x+7},-18Z`);R(x-1,-30-i%2*7,8,2.6,0,cream)})},
tap(){R(-7,-22,14,14,3,brass);K(9,brass,'M4,-17C18,-18 20,-12 20,-4');R(-20,-22,14,9,2,'#c98a24');R(-3,-34,6,13,1,'#c98a24');K(6,'#ffd873','M-13,-36L13,-36');E(0,-36,5,5,blue);F('#7cc8f0','M20,2C24,8 16,8 20,2Z')},
map(){F('#f3dca8','M-25,-32L-9,-28L8,-33L25,-28L25,-2L8,-7L-9,-2L-25,-6Z');F('#dcbc80','M-9,-28L8,-33L8,-7L-9,-2Z');K(1.8,blue,'M-19,-12C-12,-22 -2,-8 6,-18');K(2.4,red,'M13,-22L20,-14M20,-23L13,-13')},
duck(){E(-3,-17,27,17,'#ffd23e');F('#ffd23e','M-28,-18L-37,-32L-20,-30Z');E(14,-40,15,14,'#ffd23e');F('#f28a2e','M26,-42L40,-37L26,-33Z');E(17,-43,2.6,3.2,dark);K(2.2,dark,'M12,-49L20,-48');F('#f0b41e','M-20,-20C-12,-10 2,-10 8,-22C-2,-26 -12,-26 -20,-20Z')},
statue(){F('#e6e2f2','M-18,-58L6,-58C6,-40 6,-28 12,-20C24,-15 34,-12 34,-4L34,0L-20,0C-22,-14 -16,-34 -18,-58Z');E(-6,-58,12,4,'#c2b8e0');for(let i=0;i<4;i++)E(20+i*4.4,-5+i*.4,4,4.4,'#f6f3fc');F('#bfb4de','M-18,-56C-14,-34 -20,-16 -18,-2L-10,-2C-14,-20 -10,-36 -12,-56Z')},
book(){R(-19,-28,38,28,2,'#1f7f9a');R(-15,-25,34,23,1,cream);R(-19,-29,36,26,2,'#35a8bc');F('#fff','M-9,-17C-5,-24 0,-10 4,-17C6,-20 8,-18 10,-16L10,-13C6,-15 5,-13 4,-12C0,-7 -5,-19 -9,-13Z');E(16,-14,2.6,2.6,brass)},
jar(){R(-11,-26,22,26,5,'#bfe9e6');E(0,-12,7,9,'#e6ff7a');R(-10,-31,20,6,2,'#8a92c4');for(const[x,y]of[[-5,-18],[4,-16],[0,-8]])E(x,y,2.4,2.4,'#fffcc0')},
moon(){E(0,-4,26,6,'#5a78c8');E(0,-5,17,4,'#f6f3ff');K(2,'#fff','M-10,-11L10,-11M-6,-15L6,-15M-3,-19L3,-19')},
music(){R(-16,-15,32,15,2,'#c05a7a');F('#e88aa4','M-16,-15L-12,-29L20,-29L16,-15Z');R(-12,-19,24,4,0,dark);E(0,-26,2.6,2.6,'#ffd9c0');F('#fff','M0,-24L5,-16L-5,-16Z');K(2,brass,'M16,-8L22,-8L22,-3')},
owl(){E(0,-17,15,17,'#8a6a9c');E(0,-12,9,10,'#e6d2c0');F('#8a6a9c','M-14,-26L-13,-39L-4,-32L4,-32L13,-39L14,-26Z');E(-6,-25,5.5,5.5,'#ffe06a');E(6,-25,5.5,5.5,'#ffe06a');E(-6,-25,2.4,2.8,dark);E(6,-25,2.4,2.8,dark);F('#f2902e','M-2.5,-21L2.5,-21L0,-16Z')},
egg(){E(0,-20,17,21,'#9fdcc0');for(const[x,y,r]of[[-6,-28,4],[7,-22,5],[-4,-12,4],[5,-34,2.6]])E(x,y,r,r,'#4fae98');K(1.6,dark,'M-13,-18L-8,-21L-5,-17L-1,-20')},
button(){E(0,-12,12,12,'#f0a8c8');E(0,-12,8.5,8.5,'#ffd6e6');for(const[x,y]of[[-3,-15],[3,-15],[-3,-9],[3,-9]])E(x,y,1.7,1.7,'#8a3a6a');K(1.6,'#fff','M-7,-17C-5,-21 -1,-22 2,-21')},
scale(){F(brass,'M0,-34C18,-28 20,-8 0,0C-20,-8 -18,-28 0,-34Z');F('#ffe9a0','M-2,-29C-14,-24 -14,-12 -4,-6C-8,-14 -8,-22 -2,-29Z');K(1.8,'#c07a20','M-9,-9C-4,-16 4,-16 9,-9M-12,-18C-5,-25 5,-25 12,-18')},
skate(){F('#f4f0ff','M-12,-34L2,-34L3,-18L16,-13C20,-10 19,-7 17,-5L-13,-5Z');R(-14,-36,18,6,2,red);K(3.4,'#9fb4dc','M-18,0L20,0C24,0 24,-4 22,-5M-8,-5L-8,0M12,-5L12,0');K(1.6,red,'M2,-27L-3,-26M2,-22L-3,-21')},
penguin(){E(0,-20,13,20,'#33406e');E(2,-17,9,15,'#fff');E(0,-38,10,9.5,'#33406e');E(3,-36,6,6,'#fff');F('#ff9a3a','M7,-37L16,-34L7,-32Z');E(4,-39,1.6,2,dark);F('#33406e','M-11,-28C-22,-20 -20,-8 -16,-8C-14,-14 -12,-18 -10,-20Z');E(-4,-1,6,2.6,'#ff9a3a');E(7,-1,6,2.6,'#ff9a3a');K(4.4,red,'M-8,-30C-2,-27 4,-27 9,-30M-7,-29L-13,-18')},
fish(){F('#ff8a5c','M-16,-9C-8,-20 10,-20 18,-10C10,0 -8,0 -16,-9Z');F('#ffb04a','M-13,-9L-26,-18L-22,-9L-26,0ZM-2,-17L6,-25L9,-16Z');E(-1,-9,3.4,7,'#ffd9a0');E(11,-12,2.6,2.8,'#fff');E(11.6,-12,1.3,1.5,dark);K(1.4,'#a8405a','M17,-8L13,-7')},
tram(){q.save();q.translate(0,-8);q.rotate(-.16);R(-17,-7,34,14,1,'#f6b0a0');R(-14,-4,20,3,0,'#b04a5a');R(9,-7,1.6,14,0,cream);q.restore()},
clock(){R(-17,-96,34,96,2,'#8a4628');F('#a85a34','M-21,-94C-14,-112 14,-112 21,-94Z');R(-20,-10,40,10,1,'#6a3020');E(0,-78,13,13,cream);K(2,dark,'M0,-78L0,-87M0,-78L6,-75');R(-10,-60,20,44,2,'#4a2030');K(2,brass,'M0,-60L0,-34');E(0,-31,6,6,brass)},
bed(){K(5,brass,'M-52,0L-52,-58M52,0L52,-40M-52,-54C-44,-70 -36,-70 -28,-54L-28,-20M-40,-64L-40,-20M52,-38L36,-38L36,-18');R(-52,-28,104,18,4,'#e8ecfc');F('#d8506a','M-22,-32C0,-38 30,-34 52,-30L52,-12L-22,-12Z');E(-37,-32,14,7,'#fff');E(-52,-60,5,5,'#ffe08a');E(52,-42,5,5,'#ffe08a');K(2,cream,'M-10,-32L-10,-12M10,-34L10,-12M30,-33L30,-12')},
lady(){F('#3f9fc8','M-14,0C-24,-24 -14,-40 -16,-58L16,-58C12,-44 28,-28 22,0Z');F('#f0c4a0','M-13,-56C-20,-66 -10,-74 0,-74C10,-74 20,-66 13,-56Z');K(7,'#f0c4a0','M12,-64C26,-60 24,-46 10,-46');E(0,-86,12,13,'#f0c4a0');F('#d8782c','M-13,-84C-18,-104 16,-108 14,-84C10,-94 0,-96 -6,-94C-12,-90 -10,-70 -20,-64C-22,-74 -15,-76 -13,-84Z');E(4,-87,1.8,2.2,dark);E(-4,-87,1.8,2.2,dark);K(1.6,'#c8405a','M-3,-80C0,-78 3,-78 5,-80');F(brass,'M-10,-98L-10,-108L-3,-102L2,-110L6,-102L13,-106L11,-97Z');K(2.4,brass,'M-12,-38C-2,-34 8,-34 14,-38M-15,-20C-2,-14 10,-14 20,-20')},
lamp(){R(-26,-12,52,12,2,'#c8402e');R(-20,-74,40,62,4,'#bfe8f4');for(let i=0;i<5;i++)E(0,-44,18-i*3.4,29-i*5.6,i%2?'#fff':'#ffe27a');R(-24,-82,48,9,2,'#c8402e');F('#e05a40','M-22,-82C-16,-100 16,-100 22,-82Z');E(0,-99,5,5,brass);K(2,iron,'M-20,-74L-20,-12M20,-74L20,-12')},
piano(){F('#3b2c5c','M-54,-74C-20,-98 30,-84 54,-52L54,-44L-54,-44Z');F('#57438a','M-50,-72C-20,-92 26,-80 48,-52L-50,-52Z');R(-56,-48,112,16,2,'#2c2048');R(-56,-36,60,7,0,'#fff');for(let i=0;i<8;i++)R(-52+i*7,-36,3,4,0,dark);for(const x of[-46,6,46])F('#2c2048',`M${x-5},-33L${x+5},-33L${x+2.4},0L${x-2.4},0Z`)},
anchor(){K(12,iron,'M0,-88L0,-8M-22,-74L22,-74');K(13,iron,'M-40,-34C-34,-4 34,-4 40,-34');F(iron,'M-52,-28L-38,-50L-28,-28Z');F(iron,'M52,-28L38,-50L28,-28Z');q.strokeStyle=iron;q.lineWidth=8;q.beginPath();q.arc(0,-97,10,0,TAU);q.stroke();K(3,'#8c9ad0','M-3,-84L-3,-14');K(4,'#d8b070','M10,-94C26,-88 20,-70 30,-60')}
};
const BIG={clock:1,bed:1,lady:1,lamp:1,piano:1,anchor:1};
const cache={};const item=id=>cache['i'+id]||(cache['i'+id]=BIG[id]?paint(DRAWN[id],130,122,65,116,{gap:2.9}):paint(DRAWN[id],id==='tub'?106:84,82,id==='tub'?53:42,77,{gap:2.3}));
const DIG=()=>{F('#c49a92','M-34,0C-24,-6 -18,-20 0,-21C18,-20 24,-6 34,0Z');F('#e6c4a8','M-26,-2C-18,-8 -12,-18 0,-18C6,-17 8,-14 10,-10C0,-12 -10,-6 -12,-1Z');K(3,'#7a5ad0','M-5,-34L5,-25M5,-34L-5,-25')};

/* ---------- people. Pose is a few numbers; frames are painted once and kept. */
const limb=(x,y,a,l1,b,l2,w,c,foot)=>{const kx=x+Math.sin(a)*l1,ky=y+Math.cos(a)*l1,ex=kx+Math.sin(b)*l2,ey=ky+Math.cos(b)*l2;q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(x,y);q.lineTo(kx,ky);q.lineTo(ex,ey);q.stroke();if(foot)E(ex+3,ey-1,5.4,3.2,foot);return[ex,ey]};
const SKIN='#f7c49e',skirtC='#7a5ad0';
const HATS={boater(){E(1,-7,17,3.6,'#f2ce6a');R(-9,-17,19,10,2,'#ffdf86');R(-9,-11.5,19,4,0,blue)},cap(){F('#4fb8c8','M-13,-1C-14,-18 14,-19 13,-4C4,-7 -4,-6 -13,-1Z');for(const[x,y]of[[-6,-11],[2,-13],[8,-9]])E(x,y,2.6,2.6,'#fff')},rain(){F('#ffd23e','M-22,-1C-12,-8 8,-10 19,-6C12,-20 -8,-22 -12,-10Z');K(2,'#c98a24','M-12,-7C-4,-11 8,-12 15,-8')},bow(){F(pink,'M0,-13L-17,-24L-17,-6ZM0,-13L17,-24L17,-6Z');E(0,-14,4.6,5,'#d8507a')},top(){E(1,-8,17,3.4,'#3a3166');R(-9,-31,20,23,2,'#4a4088');R(-9,-15,20,5,0,red)},towel(){F('#fdf6e6','M-14,-2C-18,-16 -6,-26 6,-24C18,-22 16,-8 13,-5C4,-9 -4,-8 -14,-2Z');K(2.4,'#7cc8e0','M-11,-8C-2,-16 6,-16 13,-11M-8,-16C0,-21 6,-21 10,-18');E(9,-22,4,4,'#fdf6e6')},crown(){F(brass,'M-12,-7L-14,-25L-6,-16L0,-28L6,-16L14,-25L12,-7Z');for(const[x,c]of[[-7,red],[0,blue],[7,red]])E(x,-11,2.2,2.2,c)},octo(){for(const x of[-12,-6,0,6,12])K(4,'#b04ac0',`M${x*.6},-10C${x},-6 ${x*1.2},-2 ${x*1.1+2},-3`);E(0,-18,12,11,'#c860d4');E(-4,-17,3.4,3.8,'#fff');E(5,-17,3.4,3.8,'#fff');E(-3.4,-16.4,1.5,1.9,dark);E(5.6,-16.4,1.5,1.9,dark)},star(){const s=[];for(let i=0;i<10;i++){const a=i*TAU/10-TAU/4,r=i%2?7:16;s.push(`${Math.cos(a)*r},${-20+Math.sin(a)*r}`)}F('#ffe27a','M'+s.join('L')+'Z');E(-3,-20,1.4,1.8,dark);E(3,-20,1.4,1.8,dark)}};
const bather=(p)=>{/* you: a striped bathing suit and a straw boater. p: a phase 0-1, m mood, lean, carry */
 const s=Math.sin(p.a*TAU),c=Math.cos(p.a*TAU),run=p.run,b=run?-Math.abs(c)*4*run:0,hip=-34+b+(p.duck||0)*12;q.save();if(p.rot)q.rotate(p.rot);
 const leg=(k,sh)=>limb(0,hip,run?k*s*.95*run:k*.13+(p.duck||0)*.9*k,16,run?k*s*.95*run-Math.max(0,-k*c)*1.25*run:k*.1-(p.duck||0)*.8,17,7,sh,sh);
 leg(-1,'#d89a80');const arm=(k,c2)=>p.carry?limb(0,hip-24,-2.2-k*.12,11,-2.9,10,5.6,c2):p.arms?limb(0,hip-24,k*2.5,12,k*2.8,11,5.6,c2):limb(0,hip-24,run?-k*s*.9*run:k*.2,12,run?-k*s*.9*run+1*run:k*.3+.2,11,5.6,c2);arm(-1,'#d89a80');
 q.save();q.translate(0,hip);q.rotate(p.lean||0);F('#fdf6e6','M-9,4L-10,-20C-10,-29 10,-29 10,-20L9,4Z');for(let i=0;i<4;i++)R(-10,-24+i*7.4,20,3.7,1,'#d8403e');q.restore();leg(1,SKIN);R(-9.5,hip-1,19,8,3,'#d8403e');
 const lx=Math.sin(p.lean||0)*30,hy=hip-41+(p.nod||0);q.save();q.translate(lx*.9,hy);q.rotate((p.lean||0)*.6+(p.tilt||0));E(0,0,12.5,12.5,SKIN);E(-9,1,5,8,'#8a4428');F('#8a4428','M-12,-1C-12,-12 8,-14 11,-4C2,-7 -4,-6 -6,2Z');E(4,5,3,2,'#f59a86');
 HATS[B.hat]();q.restore();arm(1,SKIN);q.restore();p.hx=lx*.9;p.hy=hy};
const batherOver=p=>()=>{q.save();if(p.rot)q.rotate(p.rot);q.translate(p.hx,p.hy);q.rotate((p.lean||0)*.6+(p.tilt||0));q.lineCap='round';if(p.m==='laugh'){K(1.7,'#231d38','M1,-1C2,-3 4,-3 5,-1M7,-1C8,-3 10,-3 11,-1');F('#8a2440','M2,3C5,4 8,4 10,2C10,9 3,10 2,3Z')}else{E(5,-1,1.7,p.m==='wide'?2.8:2.2,'#231d38');E(10,-1,1.5,p.m==='wide'?2.7:2.1,'#231d38');if(p.m==='wide')E(8,5.4,2.2,2.6,'#8a2440');else if(p.m==='push')K(1.7,'#8a2440','M5,6L10,5.4');else K(1.7,'#8a2440','M4,4.4C6,6.6 9,6.4 10.6,4')}q.restore()};
const you=(key,p)=>cache['y'+B.hat+key]||(cache['y'+B.hat+key]=paint(()=>bather(p),110,124,50,116,{gap:2.35,under:.96,over:batherOver(p)}));
const face=(x,y,c)=>{E(x,y,10.5,11,c||SKIN);E(x+5,y+4,2.6,1.8,'#f08a78')},look=(x,y,sad)=>{E(x+3,y-1,1.5,2,'#231d38');E(x+8,y-1,1.4,1.9,'#231d38');K(1.5,'#8a2440',sad?`M${x+3},${y+6}C${x+5},${y+4} ${x+7},${y+4} ${x+9},${y+6}`:`M${x+3},${y+4}C${x+5},${y+6} ${x+7},${y+6} ${x+9},${y+3.4}`)};
const FOLK={
 nan:[()=>{F('#5a4aa8','M-26,0C-24,-22 -30,-34 -14,-40L10,-40C14,-26 20,-12 22,0Z');F('#7a68cc','M-9,0L-6,-40L6,-40L10,0Z');F('#c84a78','M-14,-38C-15,-60 13,-62 12,-38Z');limb(4,-54,1.1,12,1.9,12,6,'#c84a78');face(2,-70);F('#e8e4f4','M-10,-68C-14,-86 14,-86 13,-74C4,-78 -4,-76 -10,-68Z');F('#5a4aa8','M-16,-80C-6,-94 14,-92 18,-80Z');E(-6,-88,5,4,pink);E(0,-91,4,4,'#ffd75c')},()=>look(2,-70),84,100,42,96],
 rival:[p=>{const s=Math.sin(p*TAU);limb(0,-34,s*.8,17,s*.8-Math.max(0,-Math.cos(p*TAU)),17,6,'#4a6a4a',dark);limb(0,-34,-s*.8,17,-s*.8-Math.max(0,Math.cos(p*TAU)),17,6,'#5f8a5a',dark);F('#e8b43a','M-9,-30L-10,-58C-8,-64 8,-64 10,-58L9,-30Z');limb(0,-54,-s*.7+.5,12,1.2,12,5,'#e8b43a');face(3,-74);F('#4a6a4a','M-9,-76C-10,-90 14,-92 15,-78Z');R(2,-80,16,3,1,'#4a6a4a');F('#6a4426','M4,-68C8,-72 14,-70 16,-66C12,-66 8,-65 4,-68Z')},()=>look(3,-75,1),72,98,36,94],
 diver:[p=>{const s=Math.sin(p*TAU);limb(-4,-26,s*.4,14,s*.3,12,11,'#c8884a','#6a3a2a');limb(4,-26,-s*.4,14,-s*.3,12,11,'#d89a58','#6a3a2a');R(-15,-58,30,34,10,'#d89a58');R(-15,-34,30,5,1,'#6a3a2a');limb(8,-50,.6,12,1.3,10,9,'#d89a58');E(0,-68,16,16,'#d08a3c');E(5,-68,9,9,'#8a4a24');E(5,-68,7,7,'#bfe8f4');F('#fff','M1,-66C3,-60 8,-60 10,-65C8,-63 3,-63 1,-66Z')},()=>{E(4,-70,1.2,1.6,'#231d38');E(8,-70,1.2,1.6,'#231d38')},76,92,38,88],
 boat:[()=>{F('#b0482e','M-66,-20L66,-20C58,0 40,4 0,4C-40,4 -58,0 -66,-20Z');R(-68,-24,136,6,2,'#ffd36a');K(4,wood,'M10,-34L46,8');E(-6,-30,12,10,'#4a5fb0');R(-18,-52,24,26,8,'#f4f0ff');K(3,blue,'M-17,-46L5,-46M-17,-39L5,-39M-17,-32L5,-32');limb(0,-46,.9,12,1.6,10,6,SKIN);face(-6,-64);F('#fff','M-14,-62C-14,-48 6,-48 6,-60C0,-56 -8,-56 -14,-62Z');R(-17,-78,22,8,3,'#2f4a90');R(-2,-72,12,3,1,dark)},()=>{E(-3,-66,1.5,2,'#231d38');E(2,-66,1.5,2,'#231d38')},150,96,75,86],
 dog:[p=>{const s=Math.sin(p*TAU)*.7;for(const[x,k]of[[-13,1],[9,-1],[-9,-1],[13,1]])limb(x,-13,s*k,6,s*k*.5,6,4.4,'#d8c8b0');F('#fdf4e4','M-18,-12C-20,-26 -8,-26 12,-24L16,-12Z');E(-9,-20,8,5.4,'#a8683c');E(19,-28,10,8.6,'#fdf4e4');E(27,-26,5,4,'#fdf4e4');E(31,-28,2.4,2,dark);F('#a8683c','M12,-34C8,-24 10,-18 14,-18C17,-24 17,-30 18,-35Z');K(4,'#fdf4e4','M-17,-22L-26,-32')},()=>E(21,-30,1.6,2,'#231d38'),74,48,34,44],
 donkey:[p=>{const s=Math.sin(p*TAU)*.55;for(const[x,k]of[[-24,1],[14,-1],[-18,-1],[20,1]])limb(x,-28,s*k,14,s*k*.4,13,6,k>0?'#8f88ac':'#a8a0c4',dark);E(-2,-38,29,15,'#a8a0c4');F('#a8a0c4','M16,-44L32,-72L44,-66L30,-32Z');E(43,-66,13,9,'#a8a0c4',.35);E(51,-62,7,6,'#efe6f2');F('#8f88ac','M32,-72L25,-94L36,-78ZM38,-74L38,-96L44,-76Z');K(5,'#5a4a78','M14,-50L30,-74');K(3,'#5a4a78','M-30,-40L-36,-22');R(-18,-56,32,9,3,red)},()=>{E(41,-70,1.8,2.4,'#231d38');K(1.4,'#231d38','M50,-58L56,-59')},124,104,56,99],
 octo:[p=>{const s=Math.sin(p*TAU);for(let i=0;i<6;i++){const a=(i-2.5)*13,w=Math.sin(p*TAU+i*1.3)*5;K(7,i%2?'#a840b8':'#b84cc8',`M${a*.5},-22C${a*.9},-12 ${a+w},-10 ${a*1.25+w},0`)}K(7,'#c860d4',`M-14,-30C-34,-30 -36,-${46+s*5} -28,-${54+s*5}M14,-30C34,-30 36,-${46-s*5} 28,-${54-s*5}`);E(0,-42,22,22,'#c860d4');E(-7,-54,6,4,'#e49aea',-.5);R(-13,-68,27,6,3,'#3a3166');R(-8,-82,17,15,2,'#4a4088')},()=>{for(const x of[-7,8]){E(x,-41,5.5,6.4,'#fff');E(x+1,-40,2.6,3.2,'#231d38')}K(2,'#6a1a7a','M-5,-29C-2,-26 4,-26 7,-29')},92,96,46,88],
 crab:[()=>{for(const s of[-1,1]){K(2.4,'#c8402e',`M${s*8},-5L${s*15},0M${s*7},-3L${s*11},1`);K(3,'#e85a3e',`M${s*9},-9L${s*15},-15`);E(s*16,-18,4.6,4,'#e85a3e');K(1.6,'#c8402e',`M${s*4},-13L${s*4},-18`)}E(0,-8,11,7,'#f0704e')},()=>{E(-4,-19,2.4,2.6,'#fff');E(4,-19,2.4,2.6,'#fff');E(-3.6,-19,1.1,1.3,'#231d38');E(4.4,-19,1.1,1.3,'#231d38')},46,30,23,27],
 gull:[p=>{const u=p<.5?-1:1;F('#fff','M-18,-6C-6,-14 8,-14 18,-9C10,-1 -8,0 -18,-6Z');F('#c4cce8',u<0?'M-6,-10C-10,-26 -22,-32 -32,-32C-24,-22 -14,-10 4,-8Z':'M-6,-8C-14,2 -24,8 -32,8C-24,-2 -12,-8 4,-10Z');E(18,-12,6,5.4,'#fff');F('#f2902e','M23,-13L32,-10L23,-9Z')},()=>E(19,-13,1.3,1.5,'#231d38'),74,48,38,36],
 piper:[p=>{const s=Math.sin(p*TAU)*.7;limb(-1,-7,s,4,s,4,1.4,dark);limb(1,-7,-s,4,-s,4,1.4,dark);E(0,-10,7,4.6,'#c4a488');E(6,-14,3.4,3.2,'#c4a488');K(1.4,dark,'M9,-14L15,-13');E(-1,-8.4,5,2.6,'#fff')},()=>E(7,-15,.9,.9,'#231d38'),34,24,15,21]
};
const folk=(id,p=0,N=8)=>{const i=Math.floor(((p%1)+1)%1*N),k='f'+id+i;if(cache[k])return cache[k];const f=FOLK[id];return cache[k]=paint(()=>f[0](i/N),f[2],f[3],f[4],f[5],{gap:2.3,under:.95,over:f[1]})};
/* ---------- what stands out there */
const STAND={
 wreck:[()=>{F('#7a4a34','M-96,0C-104,-34 -96,-58 -84,-72L-60,-62L70,-46C92,-44 104,-52 112,-60C108,-30 92,-8 76,0Z');K(3,'#54304a','M-94,-40C-40,-34 40,-22 98,-34M-96,-20C-40,-14 40,-6 88,-14');E(-52,-34,11,11,'#2c1c3c');E(-14,-28,10,10,'#2c1c3c');F('#2c1c3c','M20,-34L52,-30L46,-4L24,-4Z');K(7,'#8a5a3c','M-30,-60L-42,-150');K(3,'#8a5a3c','M-62,-128L-14,-118');F('#e8dcc8','M-60,-126L-17,-117C-20,-100 -28,-86 -36,-80C-42,-92 -58,-100 -60,-126Z');F('#c4b4cc','M-60,-126L-44,-122C-42,-104 -42,-92 -40,-84C-46,-92 -58,-102 -60,-126Z')},230,166,110,160],
 mast:[()=>{K(9,'#8a5a3c','M0,2L4,-210');K(5,'#8a5a3c','M-52,-150L58,-162M-34,-94L44,-100');F('#efe2cc','M-50,-150L56,-161C50,-140 44,-124 36,-116C10,-108 -20,-108 -38,-116C-46,-126 -48,-138 -50,-150Z');F('#cdbcd4','M-50,-150L-10,-154C-8,-134 -10,-118 -14,-110C-24,-110 -32,-112 -38,-116C-46,-126 -48,-138 -50,-150Z');K(1.6,'#6a4a5c','M4,-206L-54,0M4,-206L58,0M-42,-44L46,-44M-32,-80L36,-80');R(-13,-196,30,14,3,'#6a3f34')},130,224,65,218],
 buoy:[()=>{F('#d8402e','M-34,-8L34,-8L22,-30L-22,-30Z');E(0,-6,38,9,'#a82a3c');K(4,'#d8402e','M-20,-30L-8,-92M20,-30L8,-92M-14,-60L14,-60');R(-12,-98,24,7,2,'#d8402e');F(brass,'M-9,-66C-6,-70 -7,-82 0,-83C7,-82 6,-70 9,-66Z');E(0,-106,7,7,'#ffd75c')},84,122,42,114],
 house:[()=>{F('#6a5aa0','M-62,0L-62,-104L62,-104L62,0Z');F('#8a78c0','M-62,-104L-62,0L-20,0L-20,-104Z');F('#c84a58','M-74,-100L-44,-150L44,-150L74,-100Z');K(2,'#8a2a4a','M-66,-112L66,-112M-58,-124L58,-124M-52,-136L52,-136');R(24,-172,16,30,1,'#8a5a5c');for(const x of[-46,22]){R(x,-88,24,28,2,'#ffd96a');K(2.4,'#4a3a74',`M${x+12},-88L${x+12},-60M${x},-74L${x+24},-74`)}R(-18,-52,34,52,3,'#3a2c5c');for(const x of[-54,26])R(x,-44,22,24,2,'#4a3f7a')},158,180,79,174],
 street:[()=>{K(5,'#3f4a78','M0,0L0,-104');R(-9,-124,18,22,3,'#ffe07a');F('#3f4a78','M-13,-122L0,-136L13,-122Z');K(3,'#3f4a78','M-10,-94L10,-94');E(0,-113,4,6,'#fff')},50,142,25,138],
 rib:[()=>{K(15,'#f4ead2','M-44,2C-66,-70 -30,-150 40,-170');K(12,'#d8c8dc','M6,2C-16,-60 10,-120 62,-140');K(3,'#fff','M-46,-10C-62,-70 -28,-142 36,-164');F('#f4ead2','M-60,2C-54,-14 -34,-14 -28,2Z')},150,186,72,180],
 plug:[()=>{F('#a86a2c','M-120,4C-120,-26 -90,-44 0,-44C90,-44 120,-26 120,4Z');E(0,-40,92,17,'#f0c050');E(0,-42,74,12,'#c98a2c');K(9,'#c0c8e4','M0,-44C-4,-70 14,-80 8,-104C2,-124 22,-134 18,-158');for(let i=0;i<5;i++)E([1,8,7,8,18][i],-60-i*23,8,11,'#dfe6fa');R(-22,-34,44,38,18,'#6a3a24')},250,180,125,170],
 clam0:[()=>{F('#8a6ac0','M-38,0C-46,-22 -24,-34 0,-34C24,-34 46,-22 38,0Z');K(3,'#5a3f94','M0,-3L0,-32M-6,-3L-20,-29M6,-3L20,-29M-14,-3L-34,-20M14,-3L34,-20');F('#6a4fa8','M-38,0C-30,-9 30,-9 38,0C20,7 -20,7 -38,0Z')},100,50,50,42],
 clam1:[()=>{F('#8a6ac0','M-38,-6C-52,-44 -26,-66 0,-66C26,-66 52,-44 38,-6Z');F('#f6b8cc','M-32,-8C-42,-38 -22,-57 0,-57C22,-57 42,-38 32,-8Z');K(2,'#e08aac','M0,-10L0,-54M-8,-10L-20,-48M8,-10L20,-48');F('#6a4fa8','M-40,-8C-20,-2 20,-2 40,-8C40,8 20,10 0,10C-20,10 -40,8 -40,-8Z');E(0,-9,30,6,'#e890ac')},108,86,54,72],
 clam2:[()=>{F('#8a6ac0','M-38,-6C-52,-44 -26,-66 0,-66C26,-66 52,-44 38,-6Z');F('#f6b8cc','M-32,-8C-42,-38 -22,-57 0,-57C22,-57 42,-38 32,-8Z');F('#6a4fa8','M-40,-8C-20,-2 20,-2 40,-8C40,8 20,10 0,10C-20,10 -40,8 -40,-8Z');E(0,-9,30,6,'#e890ac');q.save();q.translate(0,-8);DRAWN.button();q.restore()},108,86,54,72],
 vent:[()=>{F('#b08ac0','M-50,6C-34,0 -26,-20 -14,-22L14,-22C26,-20 34,0 50,6Z');F('#d8b4d0','M-40,4C-28,-2 -22,-16 -12,-19L2,-19C-10,-12 -16,0 -20,5Z');E(0,-22,14,4.6,'#3a2a5c');E(-26,-2,5,3,'#8a66a8');E(28,0,6,3,'#8a66a8')},110,42,55,32],
 rock:[()=>{F('#7a68a8','M-90,2C-96,-50 -70,-120 -40,-126C-10,-130 10,-110 20,-96C44,-112 76,-88 84,-50C90,-26 92,-8 92,2L44,2C48,-34 10,-52 -8,-20C-14,-10 -14,-4 -14,2Z');F('#a894cc','M-84,-20C-82,-70 -64,-112 -42,-118C-30,-112 -50,-90 -54,-60C-58,-40 -70,-30 -84,-20Z');F('#4f9a7c','M-62,-112C-44,-134 -8,-132 6,-112C-10,-118 -20,-106 -30,-114C-40,-104 -50,-116 -62,-112Z')},196,140,98,134],
 pier:[()=>{for(const x of[-84,-44,-4,36,76])K(7,'#7a5040',`M${x},4L${x+3},-84`);K(3,'#7a5040','M-84,-10L-41,-70M-4,-10L39,-70');R(-96,-94,188,12,2,'#b07a50');for(const x of[-80,-30,20,70])K(4,'#8a5a44',`M${x},-94L${x},-116`);K(3,'#8a5a44','M-94,-114L90,-114');F('#e2503f','M28,-94L28,-128L20,-128L44,-150L68,-128L60,-128L60,-94Z')},200,164,100,154],
 church:[()=>{F('#7a6cae','M-50,2L-50,-72L-20,-98L10,-72L10,2Z');F('#9a8cc8','M8,2L8,-112L44,-112L44,2Z');F('#4a3a7c','M2,-110L26,-178L50,-110Z');K(3,brass,'M26,-178L26,-194M20,-188L32,-188');E(26,-92,9,9,'#ffe9a0');R(-28,-40,18,42,9,'#3a2c5c');F('#ffd96a','M-42,-60h10v22h-10z');E(-20,-76,5,5,'#ffd96a')},120,204,58,196],
 coral:[()=>{K(13,'#e8708a','M0,2L0,-60M0,-34C-26,-36 -36,-56 -34,-84M0,-54C22,-58 34,-76 32,-108M0,-58C-6,-80 -4,-100 -8,-122');K(8,'#f296a8','M-34,-62C-50,-64 -56,-76 -54,-92M30,-80C48,-82 52,-94 52,-108M-6,-96C8,-100 12,-112 12,-126')},136,140,66,132],
 faucet:[()=>{K(30,'#aab8dc','M-40,2L-40,-100C-40,-150 40,-150 44,-96');K(8,'#e4ecff','M-48,-6L-48,-100C-46,-140 0,-150 26,-132');R(26,-98,36,16,4,'#8a9ac8');K(12,'#8a9ac8','M-66,-126L-14,-126');E(-40,-126,11,11,red);E(44,-58,7,11,'#8fd8f0')},150,168,78,158],
 lamp0:[()=>{K(3.4,iron,'M0,0L0,-34');R(-7,-54,14,18,3,'#ffe07a');F(iron,'M-10,-53L0,-62L10,-53Z');E(0,-44,3.4,5,'#ff9a3a')},30,66,15,63],
 bone:[()=>{K(10,'#f4ead2','M-26,-2L26,-2');E(-28,-5,6,5,'#fff6e2');E(-28,2,6,5,'#e6d8e2');E(28,-5,6,5,'#fff6e2');E(28,2,6,5,'#e6d8e2')},74,22,37,12],
 ship:[()=>{K(3,'#a894c0','M0,0L0,-60M-16,-44L16,-46')},50,64,25,62]
};
const thing=id=>cache['s'+id]||(cache['s'+id]=paint(STAND[id][0],...STAND[id].slice(1),{gap:3.2,under:.86,rim:1}));
/* what grows and lies about in front, a few kinds for each stretch: drawing, size, foot */
const BED={
 kelp:[()=>{for(const[x,h,s]of[[-16,66,1],[-4,92,-1],[10,74,1],[20,48,-1]])K(7,x%4?'#3f9a78':'#5cb884',`M${x},2C${x+14*s},-${h*.3} ${x-14*s},-${h*.6} ${x+6*s},-${h}`)},76,104,36,98],
 star:[()=>{const s=[];for(let i=0;i<10;i++){const a=i*TAU/10-TAU/4+.2,r=i%2?8:22;s.push(`${Math.cos(a)*r},${-12+Math.sin(a)*r*.62}`)}F('#f0763e','M'+s.join('L')+'Z');for(let i=0;i<5;i++){const a=i*TAU/5-TAU/4+.2;E(Math.cos(a)*10,-12+Math.sin(a)*6,2,1.6,'#ffd0a0')}},56,40,28,32],
 urchin:[()=>{for(let i=0;i<13;i++){const a=Math.PI+i*Math.PI/12;K(2,'#6a4fc0',`M0,-7L${Math.cos(a)*22},${-7+Math.sin(a)*20}`)}E(0,-7,13,10,'#4a3a90');E(26,-3,7,5,'#f4b8a8');E(-24,-2,6,4,'#fdf0d2')},70,40,36,32],
 castle:[()=>{const c='#e6b878',d='#c8945c';F(c,'M-36,0L-32,-22L32,-22L36,0Z');for(const x of[-30,0,30]){R(x-10,-40,20,40,1,x?c:d);F(d,`M${x-13},-38L${x},-58L${x+13},-38Z`)}K(2,wood,'M0,-58L0,-74');F(red,'M0,-74L15,-69L0,-64Z');R(-6,-16,12,16,6,'#7a5a6a')},90,84,45,78],
 anem:[()=>{for(let i=0;i<9;i++){const x=(i-4)*4.4;K(4.4,i%2?'#f07aa0':'#f8a8b8',`M${x*.5},-10C${x},-20 ${x*1.4},-24 ${x*1.5},-${30+(i%3)*5}`)}F('#a84a80','M-14,2L-11,-14L11,-14L14,2Z')},58,50,29,46],
 grass:[()=>{for(let i=0;i<9;i++)K(2.6,i%2?'#a8a050':'#c8bc68',`M${(i-4)*3},2C${(i-4)*3},-18 ${(i-4)*6},-30 ${(i-4)*8+8},-${34+(i*7)%14}`)},84,54,38,50],
 snail:[()=>{F('#e8b4c8','M-20,0C-8,-8 10,-8 24,-4L27,-18L31,-18L30,-2C26,4 -14,3 -20,0Z');E(0,-15,15,14,'#8a6ad0');K(2.6,'#e6dcff','M0,-15C4,-20 9,-14 4,-9C-4,-4 -12,-14 -4,-22C4,-28 14,-20 12,-10')},66,40,30,34],
 pinkc:[()=>{K(9,'#f08a70','M0,2L0,-30M0,-14C-16,-16 -20,-26 -19,-40M0,-24C14,-26 18,-34 17,-50');K(5,'#ffb89a','M-19,-30L-28,-42M17,-38L27,-48M0,-30L-3,-52')},70,66,34,60],
 rope:[()=>{for(let i=0;i<3;i++){q.strokeStyle=i%2?'#d8b070':'#b88a4c';q.lineWidth=7;q.beginPath();q.ellipse(0,-5-i*7,24-i*2,8,0,0,TAU);q.stroke()}K(6,'#d8b070','M20,-6C36,-2 42,4 54,0')},100,42,38,34],
 barrel:[()=>{F('#a8663a','M-26,0C-32,-14 -32,-30 -26,-44L26,-44C32,-30 32,-14 26,0Z');K(4,'#53608c','M-29,-11L29,-11M-29,-33L29,-33');K(1.6,'#7a4428','M-10,-44L-11,0M10,-44L11,0');E(0,-44,26,5,'#6a3a28')},74,62,37,56],
 balls:[()=>{for(const[x,y]of[[-18,-9],[0,-9],[18,-9],[-9,-24],[9,-24],[0,-39]]){E(x,y,10,10,'#4a4478');E(x-3,y-4,3,2.4,'#a8a4e0')}},66,58,33,54],
 jelly:[()=>{for(const x of[-12,-4,4,12])K(3,'#b8d8f8',`M${x},-28C${x+7},-18 ${x-7},-10 ${x+3},2`);F('#d8c0ff','M-22,-26C-24,-58 24,-58 22,-26C12,-20 -12,-20 -22,-26Z');E(-6,-40,5,6,'#fff')},60,62,30,56],
 shroom:[()=>{for(const[x,h,c]of[[-16,26,'#8fe0d0'],[4,42,'#c8f0a8'],[20,20,'#8fd0f0']]){K(5,'#e8e0f8',`M${x},2L${x},-${h}`);F(c,`M${x-14},-${h-2}C${x-12},-${h+16} ${x+12},-${h+16} ${x+14},-${h-2}Z`)}},80,66,36,60],
 pebbles:[()=>{for(const[x,y,a,b,c]of[[0,-6,22,8,'#8a84b8'],[2,-19,16,7,'#b4aed8'],[-1,-31,11,6,'#9a94c8'],[1,-41,7,5,'#d8d4f0']])E(x,y,a,b,c)},60,54,30,48],
 hydrant:[()=>{R(-11,-38,22,38,4,red);E(0,-38,12,9,red);R(-16,-6,32,7,2,'#a82a3c');R(-19,-28,38,8,3,'#c83a40');E(0,-22,5,5,'#ffd75c')},50,56,25,50],
 bench:[()=>{K(5,'#3f4a78','M-36,0L-32,-18M36,0L32,-18M-34,-16L-38,-44M34,-16L38,-44');for(const y of[-20,-32,-42])R(-44,y,88,7,2,y<-24?'#4fae88':'#3f9a78')},100,54,50,48],
 pot:[()=>{F('#d8703c','M-16,-22L16,-22L11,0L-11,0Z');R(-18,-26,36,6,2,'#e8905c');for(const[x,y,c]of[[-12,-44,pink],[0,-56,'#ffd04a'],[13,-42,'#fff']]){K(2.4,'#3f9a78',`M0,-24L${x},${y}`);for(let i=0;i<5;i++)E(x+Math.cos(i*1.257)*5,y+Math.sin(i*1.257)*5,3.6,3.6,c);E(x,y,3,3,'#e88a2e')}},56,76,28,70],
 glowc:[()=>{for(const[x,h]of[[-18,40],[-4,66],[12,50],[24,30]]){K(7,'#4a3fa0',`M${x*.5},2C${x*.5},-${h*.5} ${x},-${h*.5} ${x},-${h}`);E(x,-h,7,7,'#8ff0e0');E(x-2,-h-2,2.6,2.6,'#fff')}},76,84,34,78],
 angler:[()=>{F('#5a4a9c','M-34,-18C-26,-46 20,-48 32,-20C26,2 -24,6 -34,-18Z');F('#5a4a9c','M-30,-18L-50,-34L-46,-4Z');K(3,'#8a7ad0','M10,-42C18,-66 38,-66 42,-50');E(42,-48,7,7,'#ffe98a');E(14,-28,6,6.6,'#fff');E(16,-27,2.8,3.4,dark);F('#fff','M6,-10L32,-16L28,-10L24,-13L21,-8L17,-11L14,-6L10,-9Z')},108,74,54,64],
 soap:[()=>{R(-28,-20,56,20,9,'#f8a8c8');R(-22,-18,40,7,4,'#ffd8e6');for(const[x,y,r]of[[-14,-30,7],[4,-38,10],[20,-28,6]]){E(x,y,r,r,'#d8f4fc');E(x-r*.3,y-r*.3,r*.3,r*.3,'#fff')}},68,58,34,52],
 duckie:[()=>{E(-2,-10,16,10,'#ffd23e');E(10,-24,9,8.6,'#ffd23e');F('#f28a2e','M17,-25L26,-22L17,-20Z');E(12,-26,1.6,2,dark);F('#f0b41e','M-12,-12C-6,-4 4,-6 6,-13Z')},54,42,24,36],
 mat:[()=>{F('#f4fbff','M-46,0L-34,-22L34,-22L46,0Z');F('#4fa8d0','M-38,-3L-29,-18L29,-18L38,-3Z');for(const x of[-18,-6,6,18])E(x,-10,4,3,'#f4fbff')},100,34,50,28],
 sponge:[()=>{R(-26,-32,52,32,8,'#ffd968');for(const[x,y,r]of[[-14,-22,4],[2,-26,3],[14,-16,5],[-4,-10,4],[-18,-8,3]])E(x,y,r,r*.8,'#d8a034')},66,44,33,38],
 flowers:[()=>{for(let i=0;i<7;i++){const x=(i-3)*13,y=-16-(i*11)%15,c=['#e2503f','#ffd04a','#fff',pink,'#7a5ad0'][i%5];K(2.4,'#3f9a78',`M${x},2L${x},${y}`);for(let k=0;k<5;k++)E(x+Math.cos(k*1.257)*4.4,y+Math.sin(k*1.257)*4.4,3.2,3.2,c);E(x,y,2.4,2.4,'#f2902e')}},100,46,50,40],
 tea:[()=>{K(4,wood,'M-20,0L0,-24L20,0');E(0,-26,30,6,'#fff');q.save();q.translate(-8,-28);q.scale(.72,.72);DRAWN.teapot();q.restore();R(9,-37,11,9,2,'#f296a8');K(2,'#f296a8','M20,-35C26,-35 25,-29 20,-30')},70,62,35,56],
 band:[()=>{const c=(x,k)=>{q.save();q.translate(x,0);q.scale(k,k);FOLK.crab[0]();FOLK.crab[1]();q.restore()};q.save();q.translate(-30,2);q.scale(.9,.9);DRAWN.tuba();q.restore();c(-36,1.3);q.save();q.translate(34,2);q.scale(.8,.8);DRAWN.cello();q.restore();c(20,1.3);E(-2,-9,14,10,'#f4f0ff');R(-16,-15,28,5,2,red);c(-2,1)},130,90,62,80],
 parasol:[()=>{K(4,cream,'M0,2L10,-76');F(red,'M-34,-58C-20,-94 32,-98 50,-70C40,-74 32,-72 26,-65C16,-72 6,-70 0,-62C-10,-68 -22,-66 -34,-58Z');F('#fff','M0,-62C2,-78 6,-84 9,-86C18,-82 24,-74 26,-65C16,-72 6,-70 0,-62Z');F('#7cc8e0','M-40,8L-24,-4L34,-2L26,10Z')},102,110,46,98]
};
const bed=id=>cache['b'+id]||(cache['b'+id]=paint(BED[id][0],...BED[id].slice(1),{gap:2.7}));
const BEDS=[['star','kelp','castle','urchin','anem','pebbles'],['snail','grass','pinkc','star','grass','urchin'],['rope','barrel','kelp','balls','anem','kelp'],['shroom','jelly','pebbles','anem','shroom','kelp'],['hydrant','bench','pot','pot','kelp','snail'],['glowc','angler','urchin','glowc','kelp','pinkc'],['soap','anem','mat','sponge','soap','pebbles']];
const MIDS=[['rock','pier'],['rock','coral'],['mast','wreck','mast'],['buoy','rock'],['church','house','house'],['rib','coral'],['faucet','coral']];
/* the beach house, made of what was found */
const homeDraw=B=>{const H=i=>B.house.includes(i),P=i=>B.pieces.includes(i),n=B.house.length;K(6,'#7a5a4c','M-70,2L-70,-26M70,2L70,-26M0,2L0,-26');R(-92,-30,184,8,2,'#b88050');
 if(n<1){F('#c8563c','M-74,-30C-70,-86 70,-86 74,-30Z');K(3,'#8a2c40','M-72,-42C-30,-38 30,-38 72,-42M-62,-60C-30,-56 30,-56 62,-60');R(-16,-62,32,32,14,'#3a2450')}
 else{const h=n>=4?118:n>=2?86:66;R(-72,-30-h,144,h,2,n>=3?'#f6e2b8':'#e8c89a');for(let y=-40;y>-30-h;y-=14)K(1.4,'#c08a5c',`M-72,${y}L72,${y}`);F('#c8563c',`M-86,${-26-h}C-60,${-74-h} 60,${-74-h} 86,${-26-h}Z`);K(3,'#8a2c40',`M-76,${-36-h}C-30,${-32-h} 30,${-32-h} 76,${-36-h}`);
  if(P('door'))R(-18,-80,34,50,2,'#2f9f7c'),E(11,-54,2.5,2.5,brass);else R(-16,-76,30,46,2,'#5a3a50');const w=(x,y)=>{if(P('porthole')){E(x,y,14,14,brass);E(x,y,9.5,9.5,'#ffe08a')}else{R(x-11,y-11,22,22,2,'#6a4a5c');R(x-8,y-8,16,16,1,'#ffe08a')}};w(-46,-62);w(46,-62);if(h>80&&n<4)w(0,-98);if(h>100){w(-40,-116);w(40,-116)}
  const top=-68-h;R(-58,top-12,14,34,1,'#a86a5c');
  q.save();q.translate(-92,-30);q.scale(.72,.72);DRAWN.clock();q.restore();if(H('bed')){q.save();q.translate(98,-30);q.scale(.5,.5);DRAWN.bed();q.restore()}if(H('lady')){q.save();q.translate(74,-40);q.scale(.6,.6);q.rotate(.3);DRAWN.lady();q.restore()}if(H('lamp')){q.save();q.translate(0,top+6);q.scale(.62,.62);DRAWN.lamp();q.restore()}if(H('piano')){q.save();q.translate(-118,-30);q.scale(.52,.52);DRAWN.piano();q.restore()}if(H('anchor')){q.save();q.translate(40,-28);q.scale(.42,.42);DRAWN.anchor();q.restore()}
  if(P('vane')){q.save();q.translate(38,top+16);q.scale(.8,.8);DRAWN.vane();q.restore()}}
 const put=(i,x,y,k)=>{if(P(i)){q.save();q.translate(x,y);q.scale(k,k);DRAWN[i]();q.restore()}};put('flag',90,-30,.95);put('gnome',118,2,.85);put('chair',-122,2,.85);put('mirror',-26,-30,.6);put('helm',0,n?-84:-60,.42);put('hammock',30,-2,.8);put('gramo',62,-30,.6);if(n<1)put('vane',30,-72,.7),put('porthole',-40,-38,.5),put('door',52,-30,.62)};

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,WET=null,ROAR=null,HUMV=null,beat=0,nextBeat=0;
const PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28];
const hz=n=>220*Math.pow(2,n/12);
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.6;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const loop=(type,f)=>{const n=AC.createBufferSource();n.buffer=NOISE;n.loop=true;const b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=.6;const g=AC.createGain();g.gain.value=0;n.connect(b);b.connect(g);g.connect(OUT);n.start();return{b,g}};WET=loop('bandpass',900);ROAR=loop('lowpass',300);
  const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=440;g.gain.value=0;o.connect(g);g.connect(OUT);o.start();HUMV={o,g}}
  if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type,at,to)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(f,d,v,to,Q,at)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;b.type='bandpass';b.Q.value=Q||1;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.15);g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(b);b.connect(g);g.connect(OUT);n.start(t,Math.random());n.stop(t+d+.03)};
const pluck=(n,v,d,at)=>{tone(hz(n)*2,d||.5,v,'triangle',at);tone(hz(n)*4,(d||.5)*.4,v*.35,'sine',at)};
const SND={
 step(w){puff(700-w*60,.07+w*.012,.055+w*.008,300,1.2);if(w>2)tone(110,.09,.06+w*.006,'sine',0,70)},
 got(w,n,fresh){puff(1200,.12,.12,500);tone(180+260/(1+w),.12,.16,'sine',0,120);for(let i=0;i<(fresh?4:2);i++)pluck(PENTA[(n+i*2)%13],.13,.4,.05+i*.06)},
 put(w){puff(400,.16,.18,160);tone(150/(1+w*.1),.16,.18,'sine',0,60)},
 home(n){for(let i=0;i<Math.min(n,8);i++){pluck(PENTA[i+2],.13,.4,i*.075);tone(320,.05,.08,'square',i*.075,200)}},
 mark(){[0,4,7,12,16,19,24].forEach((n,i)=>pluck(n,.18,1.2,i*.09));[0,4,7].forEach(n=>pluck(n+12,.12,2,.75))},
 coin(){pluck(12,.12,.25);pluck(19,.12,.4,.07)},buy(){[0,7,12].forEach((n,i)=>pluck(n,.16,.4,i*.07))},tap(){pluck(7,.08,.14)},no(){tone(180,.14,.11,'square',0,140)},
 dig(){for(let i=0;i<3;i++)puff(900,.1,.14,400,1,i*.17)},climb(){for(let i=0;i<5;i++)tone(240+i*50,.06,.08,'triangle',i*.16)},
 bell(){for(const[k,v,d]of[[1,.2,2.2],[2.02,.12,1.5],[2.76,.1,1.1],[5.4,.04,.5]])tone(660*k,d,v,'sine')},chime(){for(let j=0;j<3;j++)for(const[k,v]of[[1,.16],[2.4,.06],[3.1,.04]])tone(294*k,1.3,v,'sine',j*.55)},
 birds(){for(let i=0;i<9;i++)tone(2100+Math.random()*900,.09,.045,'sine',i*.09+Math.random()*.05,2800)},tremble(){tone(62,1.8,.2,'triangle',0,48)},turn(){puff(160,2.6,.4,520,.6);tone(70,2.4,.22,'triangle',0,42)},
 cry(){for(let i=0;i<3;i++)tone(1100,.18,.07,'sawtooth',i*.2,760)},burp(){tone(130,.4,.25,'sawtooth',0,60);puff(260,.4,.2,120)},fell(){tone(600,.6,.14,'triangle',0,90);for(let i=0;i<4;i++)tone(900-i*100,.05,.1,'square',.1+i*.08)},
 wash(){puff(500,1.6,.5,150,.5);for(let i=0;i<6;i++)tone(300+i*70,.1,.07,'sine',.9+i*.1,500+i*90)},float(){[0,4,7,9,12,9,12,16].forEach((n,i)=>pluck(n,.15,.35,i*.13));puff(500,1.4,.25,200,.5)},
 boat(){[7,4,0].forEach((n,i)=>pluck(n,.14,.6,i*.2));puff(300,.5,.15,150)},laugh(){for(let i=0;i<5;i++)tone(520-i*26,.09,.08,'triangle',i*.12,430-i*20)},swap(){[4,9,16,21].forEach((n,i)=>pluck(n,.14,.5,i*.08))},knock(){for(let i=0;i<3;i++)tone(200,.06,.2,'sine',i*.13,120)},
 fish(n){tone(520+(n%8)*60,.12,.12,'sine',0,900+(n%8)*90);puff(1500,.1,.1,700,1,.05)},fly(){puff(300,.7,.35,1800,.7);tone(220,.7,.14,'triangle',0,880)},land(){puff(500,.14,.16,180);tone(140,.12,.14,'sine',0,70)},pinch(){tone(260,.07,.2,'square',0,150);tone(700,.25,.1,'sawtooth',.08,420)},surf(){[0,4,7,12,7,12,16].forEach((n,i)=>pluck(n,.15,.3,i*.1));puff(400,1.2,.3,900,.5)},octo(up){[0,1,2,3,4,5].forEach(i=>pluck(PENTA[i*2%9],.1,.12,i*.06));if(up)[12,16,19].forEach((n,i)=>pluck(n,.14,.5,.42+i*.07));else pluck(3,.14,.5,.42)},set(){[0,4,7,9,12,16,12,16,19].forEach((n,i)=>pluck(n,.16,.5,i*.1))},
 up(){[0,4,9].forEach((n,i)=>pluck(n,.11,.25,i*.06))},creak(){tone(170+Math.random()*60,.16,.05,'sawtooth',0,120)},drain(){puff(700,1.5,.35,160,.5)},sing(){[0,7,12,16,19,24,28].forEach((n,i)=>{tone(hz(n),5,.07,'sine',i*.7);tone(hz(n)*2,4,.03,'triangle',i*.7)})}
};
/* wind, the far roar, the hum of the shell and a small tune that thins out as the water turns */
const CH=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]];
const air=()=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime,out=S.phase==='out'&&!still,left=S.T-S.t,near=out||S.phase==='wash'||S.phase==='float'?clamp(1-(S.front-S.me.x)/2600,0,1):0;
 WET.g.gain.setTargetAtTime(panel?.03:out?.02+Math.min(.04,Math.abs(S.me.v)/8000)+(wind(S)?.03:0):.03,t,.2);WET.b.frequency.setTargetAtTime(700+Math.sin(clock*.5)*200,t,.3);
 ROAR.g.gain.setTargetAtTime(out?clamp((7-left)/12,0,.25)+(S.t>S.T?.12+near*.5:0):S.phase==='wash'||S.phase==='float'?.35:0,t,.15);ROAR.b.frequency.setTargetAtTime(160+near*700,t,.1);
 const hums=S.me.stack.includes('hum')?1:S.phase==='sing'?1.6:0;HUMV.g.gain.setTargetAtTime(still?0:hums*(.018+.03*clamp(S.me.x/PLUG,0,1)),t,.3);HUMV.o.frequency.setTargetAtTime(440*(1+.006*Math.sin(clock*5)),t,.05);
 if(nextBeat<t-.5)nextBeat=t+.05;const tense=out&&left<14,len=tense?.17:.3;while(nextBeat<t+.12){const b=beat%32,C=CH[b>>3],at=nextBeat-t,s=b%8;if(!still){if(s===0)tone(hz(C[0]-12),.7,.075,'triangle',at);if(s===4&&!tense)tone(hz(C[2]-12),.4,.04,'triangle',at);if(tense?s%2===0:[2,3,5,6].includes(s))pluck(C[(s+(b>>3))%3]+(s>4?12:0)-(tense?12:0),panel?.018:.03,.35,at);if(!tense&&(b*7)%11===3)pluck(PENTA[(b*5)%10]+12,.02,.6,at)}nextBeat+=len;beat++}};

/* ---------- the picture */
const cv=document.getElementById('sea'),g=cv.getContext('2d');let W=390,H=844,T0=0,B0=844,UK=1,GY=590,HOR=340,cap=2,cam=0,camV=0,clock=0,shake=0,liftY=0,parts=[],pops=[],SKY={},CH0=new Map(),tintNow=null,FOGC=null,fogG=null;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},sx=x=>(x-cam)*Z;
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)};
const m3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],rgb=(c,a)=>a===undefined?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const SKIES={day:[[122,170,226],[206,204,236],[255,226,190],[255,246,214]],night:[[34,36,104],[70,70,158],[150,128,190],[250,244,255]],spring:[[96,176,196],[186,222,206],[255,232,170],[255,250,214]],short:[[240,150,130],[250,196,170],[255,232,190],[255,240,190]],mist:[[168,176,206],[204,206,226],[232,226,232],[255,250,240]],gale:[[92,116,186],[164,170,214],[240,206,196],[255,240,210]],fish:[[70,176,206],[160,222,220],[255,206,196],[255,248,226]],ice:[[112,150,216],[186,208,240],[244,222,240],[255,255,255]]};
const SAND=[[234,192,160],[240,202,146],[164,196,180],[192,186,210],[146,136,190],[112,106,172],[128,196,202]];
const size=()=>{const e=document.getElementById('probe'),s=getComputedStyle(e);W=Page.innerWidth;H=Page.innerHeight;T0=parseFloat(s.paddingTop)||0;B0=H-(parseFloat(s.paddingBottom)||0);D=Math.min(cap,window.devicePixelRatio||1);const U=B0-T0,z=clamp(U/735,.74,1.3);if(z!==Z||D!==size.d){for(const k in cache)delete cache[k]}if(z!==Z||D!==size.d||W!==size.w)JOB=null;size.d=D;size.w=W;Z=z;UK=W<700?1:clamp(Math.min(W/1280,U/800),1,1.45);cv.width=Math.round(W*D);cv.height=Math.round(H*D);GY=Math.round(T0+U*.7);HOR=Math.round(T0+U*.4);SKY={};CH0.clear();FOGC=mk(W/5,H/5);fogG=FOGC.getContext('2d');document.getElementById('snd').style.top=T0+6+'px'};
/* one big sheet of dots from a colour rule */
const sheet=(w,h,gap,f,base,slow)=>{const c=mk(w*D,h*D),k=c.getContext('2d');k.scale(D,D);if(base)base(k);const r=gap*.6;let j=0;const more=ms=>{const t0=performance.now();for(;j<h/gap+1;j++){if(ms&&performance.now()-t0>ms)return false;for(let i=0;i<w/gap+1;i++){const u=h2(i+31,j+7),v=h2(j+3,i+91),x=(i+(u-.5)*.8)*gap,y=(j+(v-.5)*.8)*gap,C=f(x,y,u,v);if(!C)continue;k.fillStyle=dye(C[0],C[1],C[2],h2(i*3,j*5+1),h2(j*7,i*2),.68);k.beginPath();k.arc(x,y,r*(.7+v*.55),0,TAU);k.fill()}}return true};if(slow)return{c,more};more(0);return c};
const sky=kind=>SKY[kind]||(SKY[kind]=(()=>{const P=SKIES[kind],sX=W*(W<700?.74:.66),sY=mix(T0,HOR,.42),sr=W<700?30:38,sand=[226,196,190],col=(x,y,u=.5)=>{if(y<HOR){const t=clamp((y-T0*.5)/(HOR-T0*.5),0,1);let c=t<.6?m3(P[0],P[1],t/.6):m3(P[1],P[2],(t-.6)/.4);const wx=x+vn(y/26,x/90)*110+y*.35,wy=y+vn(x/70+9,y/40)*34,n=vn(wx/92,wy/21+4)*.6+vn(wx/33+3,wy/10)*.4;if(n>.55)c=m3(c,P[3],clamp((n-.55)*3.4,0,.75));if(kind==='spring'){const a=(Math.hypot(x-W*.3,(y-HOR-20)*1.05)-Math.min(W,620)*.5)/9|0;if(a>=0&&a<6&&Math.hypot(x-W*.3,(y-HOR-20)*1.05)>Math.min(W,620)*.5)c=m3(c,[[236,96,110],[250,160,80],[255,224,110],[120,206,130],[90,160,236],[150,110,220]][5-a],.5)}else if(kind==='ice'){const a=vn(x/60,2)*70+Math.sin(x/70)*16,b=(y-T0-60-a)/90;if(b>0&&b<1)c=m3(c,m3([120,236,196],[190,140,250],b),.95*Math.sin(b*Math.PI)*(.35+vn(x/9,7)*.8))}else if(kind==='night'&&u>.985)c=[255,250,226];else if(n<.36)c=m3(c,P[0],(.36-n)*1.4);const d=Math.hypot(x-sX,y-sY);if(kind!=='mist'){if(d<sr){if(kind==='night'&&Math.hypot(x-sX+sr*.62,y-sY+sr*.3)<sr*.86)return m3(c,P[3],.16);c=P[3]}else if(d<sr*4)c=m3(c,P[3],Math.pow(1-(d-sr)/(sr*3),2)*(kind==='night'?.26:.7))}return c}
   const t=(y-HOR)/(GY-HOR),yy=Math.log(1+t*14)*2.4;let c=m3(m3(P[2],P[1],.35),kind==='night'?[92,84,160]:sand,ease(t*1.1));const n=vn(x/(30+t*160)+yy*3,yy*2.6);if(n>.56)c=m3(c,m3(P[1],P[3],.5),.6);else if(n<.33)c=m3(c,[150,130,196],.42);const dx=Math.abs(x-sX);if(kind!=='mist'){const e=1-dx/(sr*(1.3+t*1.7));if(e>0&&n>.36&&u<e*1.5)c=m3(c,P[3],(kind==='night'?.34:.5)*Math.min(1,.35+e))};return c};
  return sheet(W,GY+24,W<700?4.4:5.2,col,k=>{const q2=k.createLinearGradient(0,T0,0,GY);q2.addColorStop(0,rgb(P[0]));q2.addColorStop(.35,rgb(P[1]));q2.addColorStop(.57,rgb(P[2]));q2.addColorStop(1,rgb(kind==='night'?[92,84,160]:sand));k.fillStyle=q2;k.fillRect(0,0,W,GY+24)})})());
const sandAt=x=>{const p=clamp(x/SL-.5,-.5,6),i=Math.floor(p),t=ease((p-i-.3)/.4);return m3(SAND[clamp(i,0,6)],SAND[clamp(i+1,0,6)],p<0?0:t)};
const TINT=[[255,255,255],[255,240,214],[206,238,226],[232,232,240],[186,164,226],[150,146,214],[206,242,240]];
const PUD=i=>({x:i*260+h2(i,5)*120,y:26+h2(i,9)*70,rx:46+h2(i,2)*56,ry:7+h2(i,3)*9});
const suf=()=>S.kind==='night'?'n':S.kind==='ice'?'i':'',CW=240,chunk=(n,night,slow)=>{const ice=S.kind==='ice',key=n+suf();let c=CH0.get(key);if(c){CH0.delete(key);CH0.set(key,c);return c}if(JOB&&JOB.key===key&&!slow){JOB.more(0);c=JOB.c;JOB=null;return keepChunk(key,c)}const gh=H-GY+40,x0=n*CW,w=CW*Z+2,P=SKIES[night?'night':'day'],pud=[];for(let i=Math.floor(x0/260)-1;i<=Math.floor((x0+CW)/260)+1;i++)pud.push(PUD(i));
 const col=(x,y,u)=>{const wx=x0+(x-5)/Z,dy=(y-16)/Z;if(dy<0&&u<-dy/14)return null;const tr=wx>TR[0]&&wx<TR[1]&&dy>4+h2(wx/14|0,3)*7;if(tr){const e=Math.min(wx-TR[0],TR[1]-wx);if(e>dy*.16+h2(dy/16|0,wx>7440?2:1)*13)return h2(x|0,y|0)>.992?[190,240,255]:m3([70,58,130],[22,18,62],clamp(dy/120,0,1));return m3(sandAt(wx),[90,70,140],.5)}
  let c=sandAt(wx);if(wx<-10)c=m3(c,[255,226,176],clamp(-(wx+10)/70,0,1));const L=Math.log(1+Math.max(0,dy)/26)*4.4;if(dy>2){const st=wx/SL,w0=vn(wx/40,dy/30)*.05;if(st+w0>4.05&&st+w0<4.97){const a=L*1.25,rw=Math.floor(a),f=a-rw,cw=30+rw*5,cx=(wx+(rw%2)*cw*.5)/cw,fx=cx-Math.floor(cx);c=f<.17||fx<.1?m3(c,[78,62,140],.5):m3(c,[[214,204,236],[160,150,206],[190,176,214]][Math.floor(h2(Math.floor(cx),rw)*3)],.42)}else if(st+w0>6.05){const a=L*1.05,rw=Math.floor(a),f=a-rw,cw=36+rw*7,cx=(wx-PLUG)/cw,ci=Math.floor(cx),fx=cx-ci;c=f<.09||fx<.07?[236,250,252]:m3(c,(ci+rw)%2?[70,150,186]:[226,248,246],.5)}}if(night)c=m3(c,[70,66,150],.62);if(ice)c=m3(c,[232,242,255],.56);const s=dy>2&&(wx>4.05*SL&&wx<4.97*SL||wx>6.05*SL)?0:Math.sin(L*3.4+vn(wx/120,L)*7+wx*.006);if(s>.45)c=m3(c,night?[120,120,214]:[164,140,206],.42*(s-.45)/.55+.12);else if(s<-.5)c=m3(c,P[3],.45);
  for(const p of pud){const d=((wx-p.x)/p.rx)**2+((dy-p.y)/p.ry)**2;if(d<1&&wx>40)return d>.78?m3(c,[126,104,186],.5):m3(m3(P[1],P[0],clamp((dy-p.y)/p.ry*.5+.4,0,1)),P[3],h2(y/5|0,(wx/22|0))>.66?.65:.05)}
  if(dy>90)c=m3(c,night?[40,36,104]:[190,158,196],clamp((dy-90)/260,0,.5));return c};
 c=sheet(w+8,gh,W<700?4:4.8,col,k=>{for(let i=0;i<w-2;i+=12){const wx=x0+i/Z;let b=sandAt(wx);if(night)b=m3(b,[70,66,150],.62);if(ice)b=m3(b,[232,242,255],.56);if(wx<-10)b=m3(b,[255,226,176],clamp(-(wx+10)/70,0,1));k.fillStyle=wx>TR[0]+8&&wx<TR[1]-8?'#241c50':rgb(b);k.fillRect(i+5,20,Math.min(13,w-1-i),gh)}},slow);if(slow){c.key=key;return c}return keepChunk(key,c)};
let JOB=null,TODO=[];const keepChunk=(key,c)=>{CH0.set(key,c);if(CH0.size>(W<700?9:14))CH0.delete(CH0.keys().next().value);return c};
/* what will be needed soon is painted a little at a time, so that running never stutters */
const warm=()=>{const night=S.kind==='night';if(JOB){if(JOB.more(3)){keepChunk(JOB.key,JOB.c);JOB=null}return}const a=Math.floor(cam/CW),b=Math.floor((cam+W/Z)/CW),l=S.me.dir>0||panel?[b+1,b+2,a-1]:[a-1,a-2,b+1];for(const n of l){if(n<-3)continue;if(!CH0.has(n+suf())){JOB=chunk(n,night,1);return}}const f=TODO.shift();if(f)f()};
const planWarm=()=>{TODO=[];for(const t of[...S.things].sort((a,b)=>a.x-b.x))if(!cache['i'+t.id])TODO.push(()=>item(t.id));for(const r of S.refuge){const k=r.k==='roof'?'house':r.k;if(!cache['s'+k])TODO.push(()=>thing(k))}for(const k of S.n>=6?['bone','street','plug']:S.n>=5?['street']:[])TODO.push(()=>thing(k));for(let s=0;s<S.n;s++){for(const i of new Set(BEDS[s]))if(!cache['b'+i])TODO.push(()=>bed(i));for(const i of new Set(MIDS[s]))if(!cache['s'+i])TODO.push(()=>thing(i))}for(const i of[S.vents.length&&'vent',S.clams.length&&'clam0',S.clams.length&&'clam1',S.clams.length&&'clam2'])if(i&&!cache['s'+i])TODO.push(()=>thing(i));if(S.octo)for(let i=0;i<8;i++)TODO.push(()=>folk('octo',i/8+.01));TODO.push(()=>CURL(),()=>WATER());if(S.rival)for(let i=0;i<8;i++)TODO.push(()=>folk('rival',i/8+.01));if(S.n>1)for(let b=-3;b<4;b++)TODO.push(()=>you('su'+b,surfPose(b)))};
const WATER=()=>cache.water||(cache.water=(()=>{const w=320,h=460;return{c:sheet(w,h,4.6,(x,y)=>{const e=Math.min(1,y/170),n=vn((x%w)/40+20*0,y/9)*.5+Math.sin(x/w*TAU*3+y*.12)*.25+.25;let c=m3([128,206,220],[48,86,176],e);if(n>.62)c=m3(c,[236,250,255],.7);else if(n<.3)c=m3(c,[70,60,160],.45);if(y<9)c=[250,253,255];return c},k=>{const l=k.createLinearGradient(0,0,0,h);l.addColorStop(0,'#9cd8e6');l.addColorStop(.35,'#4f88c4');l.addColorStop(1,'#3a4f9e');k.fillStyle=l;k.fillRect(0,2,w,h)}),w,h}})());
const CURL=()=>cache.curl||(cache.curl=paint(()=>{F('#3f7fc0','M200,0L200,-150C150,-262 40,-262 6,-170C30,-196 70,-190 72,-150C74,-96 20,-60 -8,0Z');F('#7cc8e0','M200,-120C150,-240 60,-240 20,-190C70,-206 100,-160 88,-110C76,-60 40,-30 26,0L70,0C100,-60 140,-110 200,-100Z');F('#fff','M6,-170C20,-250 110,-266 160,-206C110,-236 50,-226 30,-184C22,-176 10,-168 6,-170Z');F('#fff','M-14,0C-6,-26 14,-34 22,-22C34,-38 50,-26 48,-10L52,0Z')},240,280,34,272,{gap:4.4,under:.8,rim:0}));
const SLEEP=()=>cache.sleep||(cache.sleep=paint(()=>{F('#e2b070','M-104,6C-90,-20 -50,-30 0,-30C50,-30 90,-20 104,6Z');F('#f6d49a','M-84,-4C-60,-22 -20,-26 10,-25C-10,-18 -50,-14 -84,-4Z');for(const x of[-24,24])K(3.6,'#7a4a6a',`M${x-11},-13C${x-6},-6 ${x+6},-6 ${x+11},-13`);K(3,'#7a4a6a','M-7,-1C-3,3 3,3 7,-1');E(-44,-6,8,4,'#f0907a');E(44,-6,8,4,'#f0907a')},216,46,108,36,{gap:3}));
const HANDP='M-5,30C-14,22 -22,10 -17,6C-13,3 -9,8 -6,12L-6,-14C-6,-21 4,-21 4,-14L4,0C6,-4 12,-3 12,1C14,-2 20,0 20,4C23,2 27,5 26,10C26,20 22,26 20,31Z';
const hand=(x,y,down,a)=>{g.save();g.globalAlpha=a;g.translate(x,y+(down?0:-12));g.rotate(-.22);if(down){g.save();g.rotate(.22);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(-1,-14,17+Math.sin(clock*9)*2,0,TAU);g.stroke();g.restore()}g.fillStyle='#fff';g.strokeStyle='#33285a';g.lineWidth=2.6;g.lineJoin='round';const p=new Path2D(HANDP);g.fill(p);g.stroke(p);g.restore()};
const FONT='ui-rounded,"Hiragino Maru Gothic ProN",Quicksand,"Trebuchet MS",system-ui,sans-serif';
const word=(t,x,y,s,c='#33285a',al='center',halo='rgba(255,250,240,.94)')=>{g.font=`800 ${s}px ${FONT}`;g.textAlign=al;g.lineJoin='round';g.strokeStyle=halo;g.lineWidth=s*.36;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
const fitted=(t,s,w)=>{g.font=`800 ${s}px ${FONT}`;const m=g.measureText(t).width;return m>w?s*w/m:s};
const coin=(x,y,r)=>{g.fillStyle='#d87a34';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#ffd7a0';g.beginPath();g.arc(x-r*.25,y-r*.25,r*.42,0,TAU);g.fill()};
const tag=(t,x,y,s=14)=>{g.font=`800 ${s}px ${FONT}`;const w=g.measureText(t).width+s*1.5;x=clamp(x,w/2+4,W-w/2-4);word(t,x+s*.4,y,s);coin(x-w/2+s*.62,y-s*.34,s*.36);return w};
const pop=(t,o={})=>{pops=pops.filter(p=>p.row!==(o.row||0));pops.push({t:0,d:1.7,s:19,c:'#33285a',row:0,...o,a:t})};
const bit=(x,y,o)=>{if(parts.length<240)parts.push({x,y,vx:0,vy:0,t:0,d:.7,r:3,c:'#fff',gr:0,...o})};
const burst=(n,x,y,C,p=160)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=p*(.3+Math.random());bit(x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v-p*.5,gr:420,r:1.8+Math.random()*2.6,c:C[i%C.length],d:.5+Math.random()*.6})}};
const CONF=['#ffd04a','#e2503f','#7a5ad0','#4fb8c8','#fff','#f29ab2'];
let sway=0,swayV=0,stepA=0,drain=9,lampA=0;
const follow=(dt,hard)=>{const M=S.me,vw=W/Z;let want;if(panel)want=W<700?-vw*.5-96+0*vw:-vw*.5-20;else{const lead=S.phase==='wash'||S.phase==='surf'||S.phase==='float'||S.phase==='boat'?.62:M.dir>0?.34:.6;want=M.x-vw*mix(lead,.5,W<700?0:.5);want=Math.max(want,-vw*.5-96)}
 if(hard)cam=want;else cam+=(want-cam)*(1-Math.exp(-dt*(panel?4:S.phase==='boat'||S.phase==='sing'?9:3.6)));const px=(M.x-cam)*Z;if(!panel&&!hard){if(px<W*.16)cam=M.x-W*.16/Z;if(px>W*.84)cam=M.x-W*.84/Z}};
const fogAt=x=>S.kind==='mist'?clamp((x-260)/300,0,.86):S.n<4?0:Math.min(clamp((x-3*SL+60)/260,0,1),clamp((4*SL+60-x)/260,0,1))*.94;
const surfPose=b=>{const a=Math.abs(b);return{a:.1,run:a>1?.45:.22,duck:.34,arms:1,lean:b*.13,m:a>1?'wide':'laugh'}},heroPose=()=>{const M=S.me,W1=load(S),sp=Math.abs(M.v),car=M.stack.some(i=>i!=='hum');let p,k;if(S.phase==='wash'){const i=S.ph2?9:(clock*9|0)%8;p=i===9?{a:0,run:0,m:'laugh',arms:1,duck:.5}:{a:i/8,run:.7,rot:i/8*TAU,m:'wide',arms:1};k='w'+i;return[p,k]}
 if(S.phase==='surf'){const b=clamp(Math.round(S.surf.p*3),-3,3);return[surfPose(b),'su'+b]}
 if(M.fly){const d=M.fly.t/M.fly.d<.6;return[{a:d?.2:.6,run:.8,arms:1,m:d?'laugh':'wide',lean:d?-.1:.15},'fy'+d]}
 if(S.phase==='float'||S.phase==='boat'||S.phase==='sing'&&S.ph>6)return[{a:0,run:0,duck:.75,m:'laugh',arms:(clock*3|0)%2,lean:-.1},'fl'+(clock*3|0)%2];
 if(M.fall>0){const i=clock*8&3;return[{a:i/4,run:.8,m:'wide',arms:1},'fa'+i]}if(M.act&&M.act.k==='climb')return[{a:(M.act.t*3)%1>.5?.25:.75,run:.6,m:'push',arms:1},'cl'+((M.act.t*3)%1>.5)];if(M.act&&M.act.k!=='wait')return[{a:0,run:0,duck:.7,lean:.6,m:'push'},'pk'];
 if(M.up)return[{a:0,run:0,duck:.5,m:S.front-M.x<900?'wide':'calm',arms:S.front-M.x<900},'up'+(S.front-M.x<900)];
 if(sp>16){const i=Math.floor(stepA*12)%12,l=Math.min(3,Math.round(W1/strong(S.B)*2.2)),f=S.t>S.T-3?1:0;return[{a:i/12,run:clamp(1.02-l*.17,.4,1),lean:.12+l*.13,carry:car,m:f?'wide':l>1?'push':'calm'},'r'+i+l+(car?1:0)+f]}
 const b=(clock*1.6|0)%2;return[{a:0,run:0,nod:b*.8,carry:car,lean:car?.08:0,m:S.t>S.T?'wide':'calm'},'s'+b+(car?1:0)+(S.t>S.T?1:0)]};
const wet=()=>{/* how high the sea stands where you look */const F0=Math.max(S.front,S.me.x);return 128*Z*clamp(F0/520,.05,1)};
const draw=()=>{const M=S.me,night=S.kind==='night',day=S.kind;g.setTransform(D,0,0,D,0,0);const sh=shake>0&&!reduced?Math.sin(clock*60)*shake*7:0;g.clearRect(0,0,W,H);if(liftY>.5){g.fillStyle='#4f88c4';g.fillRect(0,0,W,H)}g.translate(sh,-liftY);
 g.drawImage(sky(day),0,0,W,GY+24);{const p=clamp(M.x/SL-.5,0,6),i=Math.floor(p),t=ease(p-i),a=TINT[i],b=TINT[Math.min(6,i+1)];if(!panel){g.globalCompositeOperation='multiply';g.fillStyle=rgb(m3(a,b,t));g.fillRect(-9,0,W+18,GY+24);g.globalCompositeOperation='source-over'}}
 const vw=W/Z,x0=cam,x1=cam+vw,left=S.T-S.t,run=S.phase!=='wait'&&S.phase!=='done';
 /* the horizon tells the truth */
 const fogH=fogAt(M.x),near=clamp(1-(S.front-M.x)/Math.max(1500,S.L-M.x*.5),0,1),line=run&&S.phase!=='sing'?ease((25-left)/25):.0,hh=S.phase==='sing'?3:1.6+line*4.4+(S.t>S.T&&S.front>M.x?Math.pow(near,1.6)*(HOR-T0)*.34+5:0);
 {const big=S.t>S.T&&S.phase!=='sing'&&S.front>M.x,n=Math.ceil(W/5),C=['#ffffff','#d6f2fa','#8fd2ea','#5f9fd8','#4a78c4','#5a62b4'],hx=i=>big?hh*(.8+.12*Math.sin(i*.075+clock*1.1)+.09*Math.sin(i*.21-clock*1.7)+.05*Math.sin(i*.6+clock*3)):hh;if(big&&hh>12){g.fillStyle='#6fb0dc';g.beginPath();g.moveTo(0,HOR+3);for(let i=0;i<=n;i++)g.lineTo(i*5,HOR-hx(i)+4);g.lineTo(W,HOR+3);g.fill()}
  for(let c=0;c<6;c++){if(c&&!line)break;g.fillStyle=C[c];g.globalAlpha=c?line:.75+line*.25;g.beginPath();for(let i=0;i<=n;i++){const top=hx(i),rows=Math.max(1,Math.round(top/4.3));for(let r=0;r<rows;r++){const u=h2(i,r+3),e=r/rows,k=rows<3?(c===0?0:c===2&&i%2?2:-1):Math.min(5,Math.floor((r<1?0:.8+e*4.4)+(h2(r,i)-.5)*1.7));if(k!==c)continue;const x=i*5+u*4+(run&&!reduced?Math.sin(clock*(2+u*3)+i)*line*1.6:0),y=HOR-top+r*4.3+(u-.5)*2+(rows<3&&c===2?3:0),rr=(1+line*1.2)*(.8+u*.6);g.moveTo(x+rr,y);g.arc(x,y,rr,0,TAU)}}g.fill()}g.globalAlpha=1}
 /* far things, moving slowly past */
 {const pf=.3,a=cam*pf;for(let i=Math.floor(a/150)-1;i*150<a+vw+150;i++){const wx=i*150/pf,s=Math.floor(wx/SL);if(wx<300||s>=S.n||s<0)continue;const id=[i%2?'wreck':0,0,'mast',i%2?'buoy':0,'house','rib','ship'][s];if(!id)continue;const u=h2(i,77),x=(i*150+u*70-a)*Z,y=HOR+10+u*(GY-HOR)*.3;g.globalAlpha=.42;stamp(g,thing(id),x,y,.2+u*.16);g.globalAlpha=1}}
 /* nearer things, between the horizon and you */
 {const pf=.62,a=cam*pf;for(let i=Math.floor(a/215)-1;i*215<a+vw+215;i++){const u=h2(i,177),wx=(i*215+u*80)/pf,s=Math.floor(wx/SL);if(wx<500||s>=S.n||s<0)continue;const L=MIDS[s],id=L[((i%L.length)+L.length)%L.length],y=mix(HOR,GY,.52+u*.26);g.globalAlpha=.62;stamp(g,thing(id),(i*215+u*80-a)*Z,y,.5+u*.22,0,u>.5);g.globalAlpha=1}}
 weather(day);
 /* birds: feeding while it is safe */
 if(S.n&&S.kind!=='night'){const up=clamp((14-left)/3.2,0,1),fl=run?up:0;for(let i=0;i<13;i++){const u=h2(i,41),v=h2(i,43),bx=((u*1.3*W+i*31-cam*.45*Z)%(W+120)+W+120)%(W+120)-60,by=mix(HOR,GY,.42+v*.3),t=clamp(fl*1.6-u*.5,0,1),x=bx-t*(160+u*160)-(fl>=1?(14-left-3.2)*70:0),y=by-ease(t)*(130+v*150);if(x<-30||y<T0-20)continue;if(t>0){const f=Math.sin(clock*16+i*2)*5;g.strokeStyle='#4a3f7a';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(x-8,y-f);g.quadraticCurveTo(x-3,y-2,x,y);g.quadraticCurveTo(x+3,y-2,x+8,y-f);g.stroke()}else{const pk=Math.sin(clock*4+i*3)>.5;stamp(g,folk('piper',clock*1.5+u),x,y+(pk?1:0),.75)}}}
 /* the ground */
 for(let n=Math.floor(x0/CW);n*CW<x1;n++)g.drawImage(chunk(n,night),Math.round(sx(n*CW)*D)/D-5,GY-16,CW*Z+10,H-GY+40);
 if(liftY>1){const o=Math.min(90*Z,(H-GY)*.4),hh2=H-GY+24-o;for(let n=Math.floor(x0/CW);n*CW<x1;n++){const c=chunk(n,night);let flip=1;for(let y=H+20;y<H+liftY;y+=hh2){g.save();g.translate(0,flip?y+hh2:y);if(flip)g.scale(1,-1);g.drawImage(c,0,(16+o)*D,c.width,hh2*D,sx(n*CW)-5,flip?-1:0,CW*Z+10,hh2+1);g.restore();flip=!flip}}}
 if(run&&left<7&&S.front>x0){g.lineWidth=1.8;g.strokeStyle='rgba(255,255,255,.95)';for(let i=Math.floor(x0/260)-1;i<=Math.floor(x1/260)+1;i++){const p=PUD(i);if(p.x<50)continue;for(let k=0;k<3;k++){const t=(clock*1.8+k/3)%1;g.globalAlpha=(1-t)*clamp((7-left)/2,0,1);g.beginPath();g.ellipse(sx(p.x),GY+p.y*Z,p.rx*Z*t,p.ry*Z*t,0,0,TAU);g.stroke()}}g.globalAlpha=1}
 ground2(x0,x1);
 /* beach */
 if(x0<260){const hs=home();stamp(g,hs,sx(-190),GY+6);helpersAt();stamp(g,folk('nan'),sx(-62),GY+10,1,Math.sin(clock*1.5)*.02,0);if(S.B.wish&&!S.granted&&!panel&&S.phase!=='sing')bubble(sx(-62),GY-116*Z,S.B.wish,M.stack.includes(S.B.wish));const bx=sx(-24);cart(bx,GY+14);if(S.B.shell&&!M.stack.includes('hum')&&S.phase!=='sing'&&!(S.B.end))stamp(g,item('hum'),sx(-190+2),GY-40*Z,.62,Math.sin(clock*2)*.05),glow(sx(-188),GY-52*Z,26*Z,.35+.2*Math.sin(clock*2.4))}
 const vis=(x,m=160)=>x>x0-m&&x<x1+m;
 for(const r of S.refuge)if(vis(r.x,200)&&r.k!=='mast')stamp(g,thing(r.k==='roof'?'house':r.k),sx(r.x),GY+4);for(const x of S.masts)if(vis(x))stamp(g,thing('mast'),sx(x),GY+4);
 if(S.n>=5)for(let i=0;i<4;i++){const x=4*SL+345+i*230;if(vis(x)){stamp(g,thing('street'),sx(x),GY+2);if(!(run&&left<12-i*2))glow(sx(x),GY-112*Z,40*Z,.5)}}
 for(const d of S.doors)if(vis(d.x)){stamp(g,thing('house'),sx(d.x),GY+3,.86);if(d.give&&!d.shut){glow(sx(d.x),GY-30*Z,44*Z,.45);stamp(g,item(d.give),sx(d.x),GY-2,.6);bubble(sx(d.x),GY-164*Z,d.want,M.stack.includes(d.want))}}
 if(S.n===7&&vis(PLUG,200)){stamp(g,thing('plug'),sx(PLUG),GY+10);const pu=.5+.5*Math.sin(clock*2.2);g.save();g.translate(sx(PLUG),GY-6*Z);g.scale(Z*.8,Z*.8);if(S.phase==='sing'||S.B.end){g.restore();stamp(g,item('hum'),sx(PLUG),GY-4*Z,.86);for(let i=0;i<(S.phase==='sing'?4:1);i++){const t=((S.phase==='sing'?S.ph:clock)*.5+i/4)%1;glow(sx(PLUG),GY-18*Z,(30+t*260)*Z,(1-t)*.5)}}else{g.globalAlpha=.6+pu*.4;g.strokeStyle='#ffe9a0';g.lineWidth=3.4;g.setLineDash([1,6]);g.lineCap='round';g.stroke(new Path2D('M-17,-2C-20,-20 -4,-32 9,-26C20,-20 18,-4 6,0Z'));g.setLineDash([]);g.restore();g.globalAlpha=1}}
 for(const s of S.sand)if(vis(s.x+100,140)){const on=M.x>s.x&&M.x<s.x+s.w&&!s.ok,br=1+Math.sin(clock*1.7+s.x)*.09+(on?M.sink*.5:0);g.save();g.translate(sx(s.x+s.w/2),GY+22*Z);g.scale(1,br);stamp(g,SLEEP(),0,0);if(has(S.B,'nap')&&!s.ok){g.fillStyle='#4d6fc0';g.beginPath();g.moveTo(-26*Z,-24*Z);g.quadraticCurveTo(0,-52*Z,44*Z,-34*Z);g.quadraticCurveTo(24*Z,-34*Z,22*Z,-23*Z);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(45*Z,-32*Z,5*Z,0,TAU);g.fill();g.fillRect(-28*Z,-27*Z,52*Z,5*Z)}g.restore();if(s.ok)for(const k of[-1,0,1])stamp(g,item('plank'),sx(s.x+s.w/2+k*70),GY+13*Z,1.06,.07);else if(!on)for(let k=0;k<2;k++){const t=(clock*.4+k*.5+s.x*.01)%1;g.globalAlpha=1-t;word('z',sx(s.x+s.w/2+34+t*22),GY-(18+t*46)*Z,11+t*9,'#7a5ad0')}g.globalAlpha=1}
 if(S.n>=6&&x1>TR[0]-60&&x0<TR[1]+60){const n=9,w=(TR[1]-TR[0]+20)/n,lim=S.fix.filter(q=>q.id==='plank'&&q.x>=TR[0]&&q.x<=TR[1]);for(let i=0;i<n;i++){const x=TR[0]-10+(i+.5)*w,c=Math.min(i,n-1-i)/4,dd=M.x>TR[0]&&M.x<TR[1]?Math.max(0,1-Math.abs(M.x-x)/150)*(S.creak||0)*17:0;if(M.fall>0&&Math.abs(i-4)<2)continue;const y=GY+(8+c*9+dd)*Z,rot=((M.x-x)/300)*dd*.03;stamp(g,thing('bone'),sx(x),y,1.02,rot)}for(const q of lim)stamp(g,item('plank'),sx(q.x+12),GY+16*Z,1.3,.07)}
 creatures(vis,M);
 for(const f of S.fix)if(f.id==='lantern'&&vis(f.x,60))stamp(g,thing('lamp0'),sx(f.x),GY+4);
 /* finds */
 let close=null,cd=125;for(const t of S.things){if(!vis(t.x,90))continue;const y=GY+(4+(t.u*5)%13)*Z,d=Math.abs(t.x-M.x);if(t.dug){const dg=M.act&&M.act.u===t.u?Math.sin(clock*40)*2:0;stamp(g,cache.dig||(cache.dig=paint(DIG,76,46,38,42,{gap:2.6})),sx(t.x)+dg,y);continue}if(t.id==='fish'){const j=Math.abs(Math.sin(clock*5+t.u*1.7));stamp(g,item('fish'),sx(t.x),y-j*13*Z,.9,Math.sin(clock*10+t.u)*.45,t.u%2);continue}const hang=t.h?118*Z:0,bob=t.id==='hum'?Math.sin(clock*3)*3:0,mark=IT[t.id].use==='mark';if(mark||t.id==='hum')glow(sx(t.x),y-(mark?50:18)*Z,(mark?96:40)*Z,.4+.18*Math.sin(clock*2.6));if(!hang){g.fillStyle='rgba(92,66,146,.3)';g.beginPath();g.ellipse(sx(t.x),y+1,(mark?44:22)*Z,5*Z,0,0,TAU);g.fill()}else{g.strokeStyle='#6a4a5c';g.lineWidth=1.6;g.beginPath();g.moveTo(sx(t.x)+22*Z,y-hang-64*Z);g.lineTo(sx(t.x)+22*Z,y-hang-30*Z);g.stroke()}stamp(g,item(t.id),sx(t.x)+(hang?22*Z:0),y-hang-bob,1,(t.id==='hum'?Math.sin(clock*3)*.06:0)+(t.mine?.12:0)+(hang?Math.sin(clock*2)*.06:0));if(t.id===S.B.wish)heart(sx(t.x)+(hang?22*Z:0),y-hang-(60+Math.sin(clock*3)*4)*Z,1.15);if(d<cd&&t.id!=='hum'){cd=d;close=t}}
 const folkAt=(id,x,p,y,k,fx,rot)=>{if(vis(x)&&S.front>x)stamp(g,folk(id,p),sx(x),y,k||1,rot||0,fx)};
 if(S.diver){const V=S.diver;folkAt('diver',V.x,clock*.8,GY+9,1,V.dir<0);if(vis(V.x)&&S.front>V.x&&!V.got&&M.stack.length)bubble(sx(V.x),GY-98*Z,null,1)}
 if(S.rival&&S.rival.st!=='gone'&&!panel){const R0=S.rival,mv=R0.t<=0;folkAt('rival',R0.x,mv?clock*1.9:.1,GY+2,1,R0.dir<0);if(R0.got&&vis(R0.x)&&S.front>R0.x)stamp(g,item(R0.got),sx(R0.x)-R0.dir*12*Z,GY-44*Z,.7,-.3*R0.dir);if(S.t>S.T-14&&vis(R0.x)&&S.front>R0.x)word('!',sx(R0.x),GY-108*Z,20,'#d8403e')}
 const helpers=S.phase==='out'||S.phase==='wait';if(helpers&&S.B.help.includes('donkey'))stamp(g,folk('donkey',Math.abs(M.v)>16?clock*1.7:0),sx(M.x)-M.dir*92*Z,GY-1,.9,0,M.dir<0);if(helpers&&S.B.help.includes('dog'))stamp(g,folk('dog',Math.abs(M.v)>16?clock*2.6:0),sx(M.x)+M.dir*58*Z,GY+15*Z,.9,0,M.dir<0);
 /* the sea itself, when it is behind you, you are in front of it */
 const wave=S.phase!=='wait'&&S.t>S.T||S.phase==='sing'&&S.ph>5,high=S.phase==='done'||S.phase==='wait'&&S.B.tide>0&&!!panel,inSea=S.phase==='wash'||S.phase==='surf'||S.phase==='float'||S.phase==='boat'||S.phase==='sing'&&S.ph>6;
 if(inSea||high||wave)water(high,wave);if(drain<1.4&&!high){const e=14+Math.pow(drain/1.4,2)*2600;body(sx(e),GY+2,.9)}
 /* you */
 if(S.phase!=='boat'||S.ph<1.2)hero(inSea);else{const y=GY-wet()+20+Math.sin(clock*3)*4;stamp(g,folk('boat'),sx(M.x),y,1.05,Math.sin(clock*2.4)*.05,0);const[p,k]=heroPose();stamp(g,you(k,p),sx(M.x+38),y-12*Z,.86,0,1)}
 if(S.cart&&S.phase==='out'){const t=S.cart.t,x=S.cart.x+(t<1?(1-t)*-260:(t-1)*-420);if(vis(x,200))stamp(g,folk('boat'),sx(x),GY+8-Math.abs(Math.sin(t*9))*4,.9)}
 if(S.gull){const G=S.gull,hy=GY-150*Z;let x=sx(M.x),y=T0+60;if(G.st==='aim'){const t=G.t/1.7;x+=Math.cos(clock*3)*70*(1-t);y=mix(T0+90,hy,t*t);g.fillStyle='rgba(60,40,110,.35)';g.beginPath();g.ellipse(sx(M.x),GY+12,30*t*Z,6*t*Z,0,0,TAU);g.fill()}else{x+=G.t*230;y=hy-G.t*120}stamp(g,folk('gull',clock*4,2),x,y,1.1);if(G.id&&G.st==='off')stamp(g,item(G.id),x,y+30*Z,.7)}
 for(const p of parts){g.globalAlpha=clamp((1-p.t/p.d)*2,0,1);g.fillStyle=p.c;g.beginPath();g.arc(sx(p.x),GY+p.y*Z,p.r*Z,0,TAU);g.fill()}g.globalAlpha=1;
 /* night, fog, and the light you have */
 veil(night,x0,x1);if(METER){meter(METER);METER=null}
 if(close&&S.phase!=='wash'&&!panel&&S.phase!=='sing'&&!inSea){const t=close,I=IT[t.id],y=GY-((I.use==='mark'?118:68)+(t.h?118:0))*Z;if(I.use==='mark')word(I.name,clamp(sx(t.x),86,W-86),y,15);else if(S.B.seen[t.id]||t.mine)tag(String(worth(S.B,t.id,S.kind)),sx(t.x)+(t.h?22*Z:0),t.h?y:GY+36*Z)}
 if(S.t>S.T-7&&S.phase==='out'&&!M.up)for(const r of S.refuge)if(vis(r.x,0)&&S.front>r.x+20&&(r.k!=='mast'||load(S)<=3.4)){const y=GY-({wreck:88,mast:206,buoy:106,roof:160,rib:182}[r.k]+Math.sin(clock*5)*5)*Z;g.fillStyle='#fff';g.strokeStyle='#33285a';g.lineWidth=2.4;g.lineJoin='round';g.beginPath();g.moveTo(sx(r.x),y-15);g.lineTo(sx(r.x)+13,y);g.lineTo(sx(r.x)+5,y);g.lineTo(sx(r.x)+5,y+12);g.lineTo(sx(r.x)-5,y+12);g.lineTo(sx(r.x)-5,y);g.lineTo(sx(r.x)-13,y);g.closePath();g.fill();g.stroke()}
 g.setTransform(D,0,0,D,0,0);hud()};
/* the weather of each kind of tide, all of it far away */
const weather=k=>{const dot=(x,y,r,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1},wrap=(v,m)=>((v%m)+m)%m;
 if(k==='ice')for(let i=0;i<54;i++){const u=h2(i,301),v=h2(i,302),z=.5+u;dot(wrap(v*W+Math.sin(clock*.7+i)*14-cam*Z*.4*z-clock*9,W),T0+wrap(u*900+clock*(22+v*30),H-T0),1.3+z*1.5,'#fff',.85)}
 else if(k==='gale')for(let i=0;i<9;i++){const u=h2(i,311),v=h2(i,312),x=wrap(u*1900-clock*(190+v*170)-cam*Z*.5,W+120)-60,y=mix(T0+80,GY-20,v)+Math.sin(clock*2.4+i)*18;g.save();g.translate(x,y);g.rotate(clock*(2+u*3)+i);g.fillStyle=['#fff','#e8a03c','#c8603a','#8fb04a'][i%4];g.beginPath();if(i%4)g.ellipse(0,0,7,3.2,0,0,TAU);else g.rect(-7,-5,14,10);g.fill();g.restore()}
 else if(k==='fish')for(let i=0;i<4;i++){const c=clock*.42+i*.37,n=Math.floor(c),t=c-n,u=h2(n,i+321);if(t>.5)continue;const e=t*2,x=u*W+(e-.5)*70,y=HOR+2-Math.sin(e*Math.PI)*(34+u*26);stamp(g,item('fish'),x,y+4,.42,(e-.5)*1.9)}
 else if(k==='night'){const c=clock/7,n=Math.floor(c),t=(c-n)*9;if(t<1){const x=h2(n,331)*W,y=T0+40+h2(n,332)*(HOR-T0)*.4;g.strokeStyle='rgba(255,246,214,'+(1-t)+')';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(x+t*120,y+t*50);g.lineTo(x+t*120-44*(1-t),y+t*50-18*(1-t));g.stroke()}}};
/* what lies in front of you on the sea bed. Tall things lie lower, so that nothing hides you */
const ground2=(x0,x1)=>{const room=(H-GY)/Z;for(let pass=0;pass<2;pass++)for(let i=Math.floor((x0-120)/104);i*104<x1+60;i++){const u=h2(i,201),v=h2(i,202),wx=i*104+u*70;if(wx<60||wx>S.L+500||u>.9||wx>TR[0]-50&&wx<TR[1]+50)continue;const L=BEDS[clamp(Math.floor(wx/SL),0,6)],id=L[Math.floor(h2(i,203)*L.length)],b=BED[id],hh=b[4],lo=34+hh*.95;if(lo>room)continue;const y=mix(lo,Math.max(lo,room-8),v*v*.9+v*.1),k=.86+y/room*.42;if((v>.5?1:0)!==pass)continue;const sw=id==='kelp'||id==='anem'||id==='grass'?Math.sin(clock*1.3+i)*.05:0,lit=S.kind!=='day'&&S.kind!=='short'&&(id==='glowc'||id==='shroom'||id==='jelly');g.globalAlpha=.8;stamp(g,bed(id),sx(wx),GY+y*Z,k,sw,u>.45);g.globalAlpha=1;if(lit||id==='glowc')glow(sx(wx),GY+(y-hh*.6*k)*Z,38*Z,.3+.12*Math.sin(clock*2+i))}
 if(x0<60&&room>110)stamp(g,bed('parasol'),sx(-250),GY+Math.min(150,room-14)*Z,1.15)};
/* those who came because of a set */
const helpersAt=()=>{const B=S.B,y=GY+20*Z;if(has(B,'garden'))stamp(g,bed('flowers'),sx(-232),GY+15*Z,1);if(has(B,'tea'))stamp(g,bed('tea'),sx(-116),y+4*Z,.9);if(has(B,'band'))stamp(g,bed('band'),sx(-268),GY+32*Z,.9,Math.sin(clock*5)*.025,0);if(has(B,'dress'))stamp(g,item('hatstand'),sx(-150),GY+12*Z,.95)};
const plume=(x,y,h,w,a)=>{for(const[c,o]of[['#fff',0],['#a6def0',7],['#7cc8e0',13]]){g.fillStyle=c;g.globalAlpha=a;g.beginPath();for(let i=0;i<34;i++){const t=(h2(i+o,3)+clock*1.9)%1,px=x+(h2(i+o,5)-.5)*w*(.5+t*1.5),py=y-t*h*(1-.3*h2(i+o,9)),s=(2+h2(i,o)*3.4)*Z;g.moveTo(px+s,py);g.arc(px,py,s,0,TAU)}g.fill()}g.globalAlpha=1};
const creatures=(vis,M)=>{const out=S.phase==='out'||S.phase==='wait';
 for(const v of S.vents)if(vis(v.x)){const k=ventAt(S,v),t=k*VENT,x=sx(v.x),y=GY+12*Z,up=k>.68&&!reduced?Math.sin(clock*46)*(k-.68)*7:0;if(t<.75&&S.t>1)plume(x,y-20*Z,190*Z*Math.sin(Math.min(1,t/.75)*Math.PI),44*Z,1);stamp(g,thing('vent'),x+up,y,1.25,0);if(k>.5)plume(x,y-20*Z,(20+(k-.5)*90)*Z,16*Z,(k-.5)*1.6)}
 S.clams.forEach(c=>{if(vis(c.x)){const o=clamOpen(S,c),x=sx(c.x),y=GY+12*Z;stamp(g,thing(o<=0?'clam0':c.got?'clam1':'clam2'),x,y,.9,o>0&&o<.55&&!reduced?Math.sin(clock*50)*.03:0);if(o>0&&!c.got)glow(x,y-20*Z,40*Z,.35)}});
 if(S.octo&&vis(S.octo.x)){const O=S.octo,x=sx(O.x),i=top(S);stamp(g,folk('octo',clock*.5),x,GY+10*Z,.95);if(O.n>0&&out){for(let k=0;k<2;k++)word('?',x+(k?30:-31)*Z,GY-(56+Math.sin(clock*3+k*2)*5)*Z,17*Z,'#7a2a90');if(i>=0&&IT[M.stack[i]].use!=='mark'&&Math.abs(M.x-O.x)<260)bubble(x,GY-112*Z,null,1)}}
 if(S.post&&vis(S.post.x)){stamp(g,item('postbox'),sx(S.post.x),GY+8*Z,1.15);if(S.post.n>0&&top(S)>=0)bubble(sx(S.post.x),GY-92*Z,null,1)}};
const heart=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#e2456a';g.strokeStyle='#fff';g.lineWidth=2.4;const p=new Path2D('M0,7C-15,-3 -8,-14 0,-6C8,-14 15,-3 0,7Z');g.stroke(p);g.fill(p);g.restore()};
const glow=(x,y,r,a)=>{if(r<1||a<=0)return;const s=cache.glow||(cache.glow=(()=>{const c=mk(128,128),k=c.getContext('2d'),l=k.createRadialGradient(64,64,4,64,64,64);l.addColorStop(0,'rgba(255,240,176,1)');l.addColorStop(.4,'rgba(255,226,140,.45)');l.addColorStop(1,'rgba(255,220,140,0)');k.fillStyle=l;k.fillRect(0,0,128,128);return c})());g.globalAlpha=clamp(a,0,1);g.drawImage(s,x-r,y-r,r*2,r*2);g.globalAlpha=1};
const bubble=(x,y,id,yes)=>{g.fillStyle=yes?'#fff3c4':'#fff';g.strokeStyle=yes?'#e07a2e':'#7a5ad0';g.lineWidth=yes?3.4:2.2;g.beginPath();g.ellipse(x,y-14,27*Z,25*Z,0,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x+4,y+17*Z,4*Z,0,TAU);g.fill();g.stroke();if(id)stamp(g,item(id),x,y+4*Z,.56);else{g.save();g.translate(x,y-13);g.scale(Z*.62,Z*.62);g.fillStyle='#fff';g.strokeStyle='#33285a';g.lineWidth=3;const p=new Path2D(HANDP);g.fill(p);g.stroke(p);g.restore()}};
const home=()=>{const k='home'+S.B.house.join()+S.B.pieces.join();if(cache[k])return cache[k];for(const i in cache)if(i.startsWith('home'))delete cache[i];return cache[k]=paint(()=>homeDraw(S.B),310,290,155,280,{gap:2.9})};
const cart=(x,y)=>{const s=cache.cart||(cache.cart=paint(()=>{F('#c98a4c','M-36,-34L36,-34L26,-12L-26,-12Z');K(2,'#8a5230','M-32,-26L32,-26M-29,-18L29,-18');K(5,wood,'M34,-32L56,-42');E(-10,-9,10,10,'#8a4a2a');E(-10,-9,5,5,brass)},108,54,44,48));stamp(g,s,x,y);const b=[...S.marks,...S.bank].slice(-7);b.forEach((id,i)=>stamp(g,item(id),x+(i%4-1.5)*15*Z,y-(28+(i>3?16:0))*Z,BIG[id]?.5:.62,(i%3-1)*.2))};
const body=(x,top,a,x2,top2)=>{const w=WATER(),off=(clock*46)%w.w;g.save();g.beginPath();if(x2!==undefined){g.moveTo(x,H+liftY+80);g.lineTo(x,top);g.lineTo(x2,top);g.lineTo(x2,top2-4);g.lineTo(W+40,top2-4);g.lineTo(W+40,H+liftY+80);top=top2}else g.rect(x,top-4,W-x+40,H+liftY+80-top);g.clip();g.globalAlpha=a;g.fillStyle='#3a4f9e';g.fillRect(x,top+w.h-6,W+40,H+liftY-top);for(let i=x-((x+off)%w.w+w.w)%w.w;i<W+20;i+=w.w){g.drawImage(w.c,i,top+Math.sin(clock*2)*1.6,w.w+1,w.h);for(let y=top+w.h-8;y<H+liftY;y+=280)g.drawImage(w.c,0,170*D,w.w*D,290*D,i,y,w.w+1,290)}g.restore();g.globalAlpha=1};
const water=(high,wave)=>{if(high){const l=Math.sin(clock*1.1)*7;body(sx(22)+l,GY+4,.92);foam(sx(22)+l,GY+6,6,26);return}const soft=S.phase==='sing',f=Math.max(S.front,12),x=sx(f),k=soft?.1:clamp(f/520,.16,1),lv=soft?12*Z:wet();if(x>W+60)return;const c=CURL();if(!soft&&f>20){body(x+4,GY+2,.95,x+150*Z*k,GY-lv);g.save();g.translate(x,GY+10);g.scale(k,k);stamp(g,c,0,0,1.02,Math.sin(clock*7)*.02);g.restore();for(let y=GY+6,i=0;y<H+liftY;y+=26,i++)foam(x+8+Math.sin(i*1.7+clock*5)*9,y+12,7,34);foam(x,GY+4,60,170*Z*k);foam(x+120*Z*k,GY-lv,22,200)}else{body(x,GY-(soft?lv:4),.9);foam(x,GY,24,40)}};
const foam=(x,y,n,r)=>{for(const[c,o]of[['#fff',0],['#a6def0',7],['#7f8fe0',13]]){g.fillStyle=c;g.beginPath();for(let i=0;i<n;i++){const u=h2(i+o,Math.floor(clock*7+i*.37)),v=h2(i+o+50,Math.floor(clock*7+i*.37)+9),px=x-14+(u-.35)*r*.8,py=y-v*v*r*.85,s=1.6+u*3.4;g.moveTo(px+s,py);g.arc(px,py,s,0,TAU)}g.fill()}};
const hero=inSea=>{const M=S.me,[p,k]=heroPose(),W1=load(S);let y=GY+(9+Math.min(9,W1*.8)+M.sink*34)*Z,x=sx(M.x),rot=0;if(M.up){const up={wreck:62,mast:176,buoy:60,roof:140,rib:148}[M.up.k];y=GY-up*Z}if(M.act&&M.act.k==='climb')y-=Math.sin(Math.min(1,M.act.t/.8)*Math.PI*.5)*104*Z;if(M.fly)y-=Math.sin(Math.min(1,M.fly.t/M.fly.d)*Math.PI)*200*Z;if(M.fall>0)y+=(M.fall>2.6?(3.2-M.fall)*260:clamp(M.fall/2.6,0,1)*150)*Z;
 if(inSea){const l=S.phase==='sing'?14*Z:wet();y=GY-l+(S.phase==='float'?26:S.phase==='wash'?30:34)*Z+Math.sin(clock*4)*5;if(S.phase==='wash'&&S.ph2)y=GY+8;rot=Math.sin(clock*3)*.08;if(S.phase==='surf'){const F=S.surf,k=clamp(S.front/520,.16,1);y=GY-Math.max(6*Z,l*.62)+Math.sin(clock*5)*3;x=sx(S.front)+(24+30*k)*Z-F.p*12*Z;rot=F.p*.5;foam(x-10*Z,y+10*Z,16,44*Z);stamp(g,item(S.surf.on),x,y+(S.surf.on==='door'?6:11)*Z,S.surf.on==='door'?.8:1.1,rot-(S.surf.on==='door'?1.5:-.07));METER={x,y,F}}}
 const s=you(k,p);if(!inSea&&!M.up&&!M.fly&&M.fall<=0&&!(M.act&&M.act.k==='climb')){g.save();g.beginPath();g.rect(0,GY+8*Z,W,90*Z);g.clip();g.globalAlpha=.2;g.translate(x,GY+17*Z);g.scale(M.dir<0?-1:1,-.62);g.drawImage(s.c,-s.ax*Z,-s.ay*Z,s.w*Z,s.h*Z);g.restore();g.globalAlpha=1;g.fillStyle='rgba(82,56,140,.34)';g.beginPath();g.ellipse(x,GY+12*Z,(20+W1*1.2)*Z,5*Z,0,0,TAU);g.fill()}
 if(S.phase==='float'&&!S.dive){stamp(g,item('tub'),x,y+18*Z,1.15,rot)}
 if(M.sink>.02||W1>3&&!inSea&&!M.up){g.save();g.beginPath();g.rect(0,0,W,GY+(13+M.sink*8)*Z);g.clip()}else g.save();stamp(g,s,x,y,1,rot,M.dir<0);g.restore();
 /* the pack: you can see everything you carry, and it leans when you run */
 let py=y-58*Z,n=0;const st=M.stack;let lx=0;for(const id of st){if(id==='hum'){stamp(g,item('hum'),x+M.dir*15*Z,y-32*Z,.55);glow(x+M.dir*15*Z,y-40*Z,(24+M.x/PLUG*30)*Z,.3+.3*Math.sin(clock*4));continue}const big=BIG[id],k2=big?.92:.82,h=({plank:9,umbrella:36,letter:13,spoon:11,pillow:17,scope:16,tub:32,bed:46,piano:62,clock:78,anchor:76,lamp:80,lady:92,book:24,socks:26,bucket:20,map:26,moon:14,tram:14,cello:26,sign:20,flag:26,hatstand:26,vane:26,lustre:26,cage:34,dummy:34,gramo:26,cake:32,bike:38,crown:24,star:32,cannon:28,duck:44,statue:44}[id]||30)*k2;n++;lx=-M.dir*(13+(big?6:0))-sway*n*1.9;const by=Math.sin(stepA*TAU*2+n*.5)*clamp(Math.abs(M.v)/200,0,1)*1.6,tall=['cello','sign','flag','hatstand','vane','clock','lady','dummy'].includes(id);stamp(g,item(id),x+lx*Z+(tall?-M.dir*22*Z:0),py+by*Z+(tall?-8*Z:0),k2,(tall?-1.25*M.dir:0)-sway*.035*n+(n%2?.05:-.05),0);py-=h*Z*.8}
 M.top=py;if(S.B.help.includes('crab')&&S.phase==='out'){const cx=x-M.dir*6*Z,cy=Math.min(py+10*Z,y-88*Z);stamp(g,folk('crab'),cx,cy,.8,Math.sin(clock*4)*.08);const l=S.T-S.t;let n=null,c='#33285a';if(l>0&&l<20)n=Math.ceil(l);else if(l<=0&&S.front>M.x){n=Math.ceil((S.front-M.x)/S.V);c='#d8403e'}if(n!==null)word(String(n),cx+22*Z,cy-6*Z,22,c)}};
/* how the board lies: keep the ball in the light part */
let METER=null;const meter=({x,y,F})=>{const w=54,yy=Math.max(T0+70,Math.min(y-136*Z,(S.me.top||y)-22*Z));x=clamp(x,w+14,W-w-14);g.fillStyle='rgba(255,250,238,.94)';g.strokeStyle='#33285a';g.lineWidth=2.4;g.beginPath();g.roundRect(x-w-9,yy-10,w*2+18,20,10);g.fill();g.stroke();g.fillStyle='#8fe0b0';g.beginPath();g.roundRect(x-w*.5,yy-5,w,10,5);g.fill();const a=Math.abs(F.p);g.fillStyle=a<.5?'#1f8f74':a<.78?'#e88a2e':'#d8403e';g.beginPath();g.arc(x+clamp(F.p,-1,1)*w,yy,8,0,TAU);g.fill();g.stroke()};
const veil=(night,x0,x1)=>{const f0=Math.max(fogAt(x0),fogAt(x1),fogAt((x0+x1)/2)),dark=night&&!panel?.5:0;if(f0<=0&&!dark)return;const w=FOGC.width,h=FOGC.height,k=1/5,helped=S.B.house.includes('lamp')?.72:1;const hole=(x,y,r,a)=>{const l=fogG.createRadialGradient(x*k,y*k,0,x*k,y*k,r*k);l.addColorStop(0,`rgba(0,0,0,${a})`);l.addColorStop(.6,`rgba(0,0,0,${a*.8})`);l.addColorStop(1,'rgba(0,0,0,0)');fogG.fillStyle=l;fogG.fillRect((x-r)*k,(y-r)*k,r*2*k,r*2*k)};
 const lay=(fill,R1,R2)=>{fogG.globalCompositeOperation='source-over';fogG.clearRect(0,0,w,h);fogG.fillStyle=fill;fogG.fillRect(0,0,w,h);fogG.globalCompositeOperation='destination-out';hole(sx(S.me.x),GY-40*Z,R1*Z,1);for(const f of S.fix)if(f.id==='lantern')hole(sx(f.x),GY-40*Z,R2*Z,1);if(S.me.stack.includes('lantern'))hole(sx(S.me.x),GY-40*Z,R1*1.7*Z,1);if(S.me.stack.includes('jar')||S.me.stack.includes('lamp'))hole(sx(S.me.x),GY-40*Z,R1*1.7*Z,1);if(S.octo)hole(sx(S.octo.x),GY-50*Z,110*Z,.8);for(const v of S.clams)hole(sx(v.x),GY-20*Z,70*Z,.6);for(const t of S.things)if(['jar','lamp','moon','hum','lantern'].includes(t.id)&&!t.dug)hole(sx(t.x),GY-20,90*Z,.9);if(x0<100)hole(sx(-100),GY-60*Z,300*Z,1);g.drawImage(FOGC,0,0,W,H+liftY)};
 if(dark)lay(`rgba(26,22,84,${dark})`,230,300);if(f0>0){const l=fogG.createLinearGradient(0,0,w,0);for(let i=0;i<=6;i++)l.addColorStop(i/6,`rgba(222,220,236,${fogAt(mix(x0,x1,i/6))*helped})`);lay(l,150,290);const c=cache.fog||(cache.fog=sheet(400,300,9,(x,y,u)=>u>.55?null:m3([255,255,255],[196,190,226],h2(x|0,y|0))));g.globalAlpha=.3*f0;for(let j=0;j*300<H;j++)for(let i=-1;i<W/400+1;i++)g.drawImage(c,i*400+(clock*(14+j*5)-cam*Z*.8)%400,j*300,400,300);g.globalAlpha=1}};
const hud=()=>{g.save();g.translate(0,T0);g.scale(UK,UK);g.translate(0,-T0);const y=T0+34;{if(panel){g.font=`800 20px ${FONT}`;const w=g.measureText(String(Math.round(shownP))).width;g.fillStyle='rgba(255,250,238,.92)';g.beginPath();g.roundRect(8,y-23,w+44,32,16);g.fill()}coin(24,y-7,10);word(String(Math.round(shownP)),40,y,20,'#33285a','left');const v=S.bank.reduce((a,i)=>a+worth(S.B,i,S.kind),0);if(v&&S.phase!=='done')word('+'+v,40,y+22,15,'#a8481c','left');g.restore()}
 g.save();g.translate(W/2,T0);g.scale(UK,UK);g.translate(-W/2,-T0);for(const p of pops){const t=p.t/p.d,a=clamp((1-t)*4,0,1),k=p.t<.16?.7+p.t/.16*.38:1.08-Math.min(.08,(p.t-.16)*.6),yy=T0+96+[0,74,130][p.row]-(1-Math.min(1,p.t*6))*-8;g.globalAlpha=a;const s=fitted(p.a,p.s,W-90)*k;{const sb=p.b?fitted(p.b,15,W-56):0;g.font=`800 ${s}px ${FONT}`;let w=g.measureText(p.a).width;if(p.b){g.font=`800 ${sb}px ${FONT}`;w=Math.max(w,g.measureText(p.b).width)}g.fillStyle='rgba(255,250,238,.9)';g.beginPath();g.roundRect(W/2-w/2-15,yy-s-3,w+30,s+15+(p.b?22:0),17);g.fill();word(p.a,W/2,yy,s,p.c,'center','rgba(0,0,0,0)');if(p.b)word(p.b,W/2,yy+22,sb,'#4a3f7a','center','rgba(0,0,0,0)')}g.globalAlpha=1}g.restore();
 g.save();g.translate(W/2,T0);g.scale(UK,UK);g.translate(-W/2,-T0);if(S.phase==='sing'){const L=[[1.2,4.4,'It hums. The sea holds its breath.'],[4.8,8.4,'It had only lost its own voice.'],[9,14.5,'So that was what it kept looking for.']];for(const[a,b,t]of L)if(S.ph>a&&S.ph<b){g.globalAlpha=clamp(Math.min(S.ph-a,b-S.ph)*2,0,1);word(t,W/2,T0+110,fitted(t,20,W-36));g.globalAlpha=1}}g.restore();
 if(has(S.B,'odd')&&S.phase==='out'&&!panel&&S.me.x>160){let b=null,bv=0;for(const t of S.things){const v=t.mine||!IT[t.id].p?0:worth(S.B,t.id,S.kind);if(v>bv){bv=v;b=t}}if(b){const x=sx(b.x),o=x<-20?-1:x>W+20?1:0;if(o){const X=o<0?34:W-34,Y=GY-176*Z;g.fillStyle='rgba(255,250,238,.9)';g.strokeStyle='#7a5ad0';g.lineWidth=2;g.beginPath();g.arc(X,Y,24,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(X+o*33,Y);g.lineTo(X+o*25,Y-7);g.lineTo(X+o*25,Y+7);g.fillStyle='#7a5ad0';g.fill();stamp(g,item(b.id),X,Y+14,.42/Z)}}}
 if(still&&!panel){g.fillStyle='rgba(64,48,120,.28)';g.fillRect(0,0,W,H)}drawHint()};

/* ---------- state */
const KEY='sea-floor-back-1';let B,S,panel=null,page=0,keep=[],still=false,on=true,raf=0,prev=0,acc=0,speed=1,only=0,shownP=0,lastSave=0,slowF=0,cardIn=0,gotN=0,P=null,hint=null,hintA=0,handT=0,idleT=0,news=null,record=0,stepN=0;
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;let reduced=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',e=>reduced=e.matches);
const loadBook=()=>{try{return mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){return freshBook()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const card=document.getElementById('card'),live=t=>{document.getElementById('live').textContent=t};
B=loadBook();if(!B.seed)B.seed=1+Math.floor(Math.random()*1e9);

const events=()=>{for(const e of S.ev){const M=S.me,x=M.x;switch(e.k){
 case'got':{const I=IT[e.id];gotN++;SND.got(I.w,gotN%7,e.fresh);swayV+=3;burst(e.fresh?14:7,x,-54,CONF,e.fresh?170:110);if(I.use==='mark'){pop(I.name,{s:24,b:'Now carry it home',d:2.4});SND.swap();burst(26,x,-80,CONF,240)}else if(e.id==='hum'){pop('It hums',{s:20,d:2})}else pop(I.name,{s:e.fresh?20:16,d:e.fresh?1.7:1});if(e.fresh&&HOW[I.use]&&S.n+B.tide>0)pops[pops.length-1].b=HOW[I.use],pops[pops.length-1].d=2.3;B.hints.tap=1;live(I.name);break}
 case'put':SND.put(IT[e.id].w);burst(6,e.x,-4,['#e8c8b0','#a88cc8']);B.hints.put=1;break;
 case'laid':SND.buy();pop('It will still be there next time',{s:16,d:2});burst(14,e.x,-6,CONF);break;
 case'lit':SND.buy();pop('That stays lit',{s:17,d:1.8});burst(12,e.x,-40,['#ffe07a','#fff']);break;
 case'bell':SND.bell();pop(e.n?'The boatman takes it home':'The boatman waves',{s:18,d:2});break;
 case'fish':SND.fish(e.n);burst(7,e.x,-14,['#fff','#a6def0','#7cc8e0'],150);if(e.n===1||e.n%5===0)pop(e.n===1?'Back in the pool':e.n+' fish',{s:17,row:1,d:1.3,c:'#1f6f8a',b:e.n===1?'The sea waits a little longer':''});break;
 case'fly':SND.fly();pop('Wheee!',{s:20,d:1,row:1});if(!reduced)shake=.25;burst(24,e.x,-20,['#fff','#a6def0','#7cc8e0'],300);break;case'land':SND.land();burst(10,x,-2,['#e8c8b0','#a88cc8','#fff'],130);break;
 case'surf':SND.surf();B.hints.wash=1;pop('Stand up!',{s:22,d:e.big?2.6:1.5,b:e.big?IT[e.big].name+' slid off. It will drift nearer.':''});if(!reduced)shake=.4;break;case'tipped':pop('Over you go',{s:19,d:1.6});break;case'surfed':SND.mark();pop('Home on the wave!',{s:22,d:2.4,c:'#a8481c',b:e.n?'+'+e.n+' for style':''});burst(50,-20,-60,CONF,300);break;
 case'pinch':SND.pinch();pop('Ow',{s:19,d:1.1});if(!reduced)shake=.25;break;case'shut':SND.knock();break;
 case'octo':SND.octo(e.good);pop(IT[e.id].name,{s:21,d:2,b:e.good?'A better one!':'Hm. It seems pleased.'});burst(18,x,-60,['#c860d4','#e49aea','#fff'],200);break;case'octono':SND.no();pop('Nothing to swap',{s:15,d:1.3});break;case'post':SND.buy();SND.knock();pop('Posted home',{s:18,d:1.6});burst(10,x,-50,CONF,140);break;
 case'home':{const v=e.ids.reduce((a,i)=>a+worth(B,i,S.kind),0);if(v)pop('+'+v,{s:20+Math.min(16,Math.sqrt(v)*.55),c:'#a8481c',row:1,d:2.2,b:e.late?'By a whisker! +'+e.late:e.arm?'What an armful! +'+e.arm:v>B.best&&B.tide>1?'Your best armful yet':''});if(B.wish&&e.ids.includes(B.wish)&&!S.granted){S.granted=B.wish;SND.swap();pop('Just what Nan wished for',{s:18,d:2.4,row:2})}SND.home(e.n);burst(Math.min(90,8+e.n*4+v/14),-20,-50,CONF,190+Math.min(200,v/5));}swayV+=2;break;
 case'mark':SND.mark();shake=reduced?0:.5;pop(IT[e.id].name+' is home',{s:22,d:3,b:IT[e.id].say});burst(60,-40,-90,CONF,320);break;
 case'hum':SND.swap();pop('Nan won\'t buy this one',{s:18,d:3,row:2,b:'"It\'s still listening for something."'});break;
 case'dig':SND.dig();burst(10,e.x,-8,['#e8c8b0','#b090c8'],140);break;case'dug':burst(16,x,-10,['#e8c8b0','#b090c8','#fff'],200);break;
 case'full':SND.no();pop('No more hands',{s:17});break;
 case'up':SND.up();break;case'down':break;
 case'knock':SND.knock();{const D0=S.doors[e.i];pop('They would swap it for '+IT[D0.want].name.replace(/^(An?|One|The) /,m=>m.toLowerCase()),{s:15,d:2.2})}break;
 case'swap':SND.swap();pop(IT[e.id].name,{s:22,d:2.2,b:'A fair swap, they say'});burst(28,x,-60,CONF,230);break;
 case'diver':SND.boat();pop(e.n>1?'He walks them home for you':'He walks it home for you',{s:17,d:2});break;
 case'birds':SND.birds();if(S.n>1||B.tide)B.hints.birds=1;break;case'tremble':SND.tremble();if(!reduced)shake=.3;break;case'turn':SND.turn();if(!reduced)shake=.7;break;case'chime':SND.chime();pop('Bong. Time to think about turning.',{s:15,d:2});break;
 case'burp':SND.burp();pop('It rolled over',{s:19,b:e.id?'and kept nothing. Look behind you.':''});burst(22,x+60,-8,['#f0c48a','#fff','#c098c8'],220);break;
 case'fell':SND.fell();pop('Too heavy for old bones',{s:18,d:2.4});if(!reduced)shake=.5;break;case'out':break;
 case'cry':SND.cry();break;case'gull':SND.laugh();pop('Thief!',{s:20});break;case'missed':pop('Ha!',{s:18});break;
 case'theirs':if(Math.abs(e.x-x)<W/Z)pop('He got there first',{s:15,row:1});break;case'tut':break;case'rival':break;
 case'wash':SND.wash();B.hints.wash=1;if(!reduced)shake=.8;setNews(e.n?'The sea has your things. It will drop them nearer home.':'Wet hair. No harm done.');for(let i=0;i<40;i++)bit(x+Math.random()*60,-Math.random()*110,{vx:-120-Math.random()*200,vy:-Math.random()*220,gr:400,c:['#fff','#a6def0','#7f8fe0'][i%3],r:3+Math.random()*3,d:1});break;
 case'float':SND.float();pop(e.dive?'You walk home along the bottom':'All aboard the bathtub!',{s:20,d:2.6});break;
 case'boat':SND.boat();pop(e.n?'"Half," says the boatman':'"Hop in," says the boatman',{s:19,d:2.6});break;
 case'hollow':SND.knock();pop('A hole the shape of a shell',{s:18,d:2.6});B.hints.hole=1;break;
 case'hums':SND.swap();pop('It hums back',{s:18,d:2});break;
 case'sing':SND.sing();burst(60,x,-40,CONF,300);break;
 case'done':if(S.late)setNews('Something hums on the windowsill. The sea must have put it there.');save();cardIn=S.phase==='done'?.75:.1;record=S.record?1:0;if(S.opened&&S.opened<7)setNews(B.n===7?'It went out as far as it goes.':'The sea went out further. As if looking for something.');if(S.letter)setNews(S.letter);if(B.fresh.length)SND.set();break;
}}S.ev.length=0};
const setNews=t=>{news=t};

/* ---------- cards: nothing on them scrolls */
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const inkBox=c=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,e=0,f=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>60){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}return e?[a,b,Math.min(w-a,e-a+2),Math.min(h-b,f-b+2)]:[0,0,w,h]};
const pic=(id,s,dim)=>{const c=mk(s*2,s*2),k=c.getContext('2d'),sp=id in FOLK?folk(id):id in DRAWN?item(id):thing(id),b=sp.box||(sp.box=inkBox(sp.c)),f=Math.min(s*2/b[2],s*2/b[3]);c.style.width=c.style.height=s+'px';k.drawImage(sp.c,...b,(s*2-b[2]*f)/2,s*2-b[3]*f,b[2]*f,b[3]*f);if(dim){k.globalCompositeOperation='source-in';k.fillStyle='#b5a9d6';k.fillRect(0,0,s*2,s*2)}return c};
const btn=(cls,label,act)=>{const b=el('button',cls);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',()=>{if(performance.now()-slidAt<350)return;wake();act()});return b};
let slidAt=-1e9,pagesN=1;
const nav=(row,n)=>{pagesN=n;for(const d of[-1,1]){const b=btn('nav',d<0?'Page before':'Next page',()=>turn(d));b.textContent=d<0?'‹':'›';b.style.fontSize='24px';if(page+d<0||page+d>=n)b.style.opacity=.3;d<0?row.prepend(b):row.append(b)}};
const turn=d=>{const p=clamp(page+d,0,pagesN-1);if(p!==page){page=p;SND.tap();open(panel)}};
const plate=(kids)=>{const p=el('div','plate');for(const k of kids)p.append(k);return p};
const purse=()=>{const d=el('div','purse');d.append(el('span','dot'),String(B.p));return d},hatPic=(h,s)=>{const w=B.hat;B.hat=h;const sp=paint(()=>{const o={a:0,run:0};bather(o);hatPic.o=o},60,66,30,112,{k:s/52,gap:2,under:.96,over:()=>batherOver({...hatPic.o,m:'calm'})()});B.hat=w;const c=sp.c;c.style.width=s*60/66+'px';c.style.height=s+'px';return c};
const wishBox=()=>{const d=el('div','wish');d.append(pic(B.wish,34),el('span','','Nan\'s wish'));d.setAttribute('aria-label','Nan would like '+IT[B.wish].name);return d};
/* the three parts of the book */
const hatNew=()=>HAT.some((h,i)=>!B.hats.includes(h[0])&&B.p>=hatPrice(B,i)&&(B.hints.hats||0)<i),bookHead=(t,cur,nf,n,more)=>{const d=el('div','ttl'),tb=el('div','tabs');d.append(el('h2','',t));if(more)d.append(more);[['Finds',0,()=>pic('teapot',28)],['Sets',nf,()=>pic('tuba',28)],['Hats',n-1,()=>hatPic('top',38)]].forEach(([nm,p,f],i)=>{const b=btn(i===cur?'on':i===2&&hatNew()?'can':'',nm,()=>{page=p;SND.tap();open('book')});b.append(f());tb.append(b)});return plate([d,tb])};
const CARD={
 sale(room0){const fs=SETS.filter(s=>B.fresh.includes(s[0])).slice(0,2),two=fs.length>1,room=room0-(B.tips.length?Math.ceil(B.tips.length/2)*19+18:0)-(two?92:fs.length*62),k=B.saleKind in KIND?B.saleKind:'day',L=B.sale,per=W<340||room<215?3:room<380?6:9,cols=3,n=Math.ceil(L.length/per);page=clamp(page,0,Math.max(0,n-1));let sum=B.tips.reduce((a,t)=>a+t[1],0);L.forEach((id,i)=>{if(!keep.includes(i))sum+=worth(B,id,k)});
  const t=el('div');t.append(el('h2','',record?'Your best haul yet':'Home and dry'));const pt=plate([pic('nan',40),t]);card.append(pt);t.append(el('p','',KIND[k].pay>1?KIND[k].name+': Nan pays '+Math.round(KIND[k].pay*100-100)+'% more':L.some((id,i)=>canKeep(B,id,B.porch.length))?'Tap what you would rather keep.':L.length?'Nan will take the lot.':'Nothing to sell, and still:'));
  for(const s of fs){const d=el('div'),p=plate([pic(s[2][0],two?24:30),pic(s[2][1],two?24:30),d]);d.append(el('b','',s[1]));if(!two){d.append(el('p','',s[3]));d.lastChild.style.fontSize='13px'}p.style.background='#dff6ea';card.append(p)}
  if(B.tips.length){const p=el('div','plate tips');for(const[a,n]of B.tips){const s=el('span','',TIP[a]+' ');s.append(el('b','','+'+n));p.append(s)}card.append(p)}
  const gr=el('div','grid');gr.style.gridTemplateColumns=`repeat(${cols},1fr)`;const ps=B.porch.length+keep.filter(i=>useful(L[i])).length;
  L.slice(page*per,page*per+per).forEach((id,j)=>{const i=page*per+j,kept=keep.includes(i),can=canKeep(B,id,ps-(kept&&useful(id)?1:0))&&!(IT[id].use==='house'&&keep.some(q=>q!==i&&L[q]===id)),b=btn('tile'+(kept?' kept':can?' can':''),IT[id].name+(kept?', keeping':', '+worth(B,id,k)),()=>{if(kept)keep=keep.filter(q=>q!==i);else if(can)keep.push(i);else{SND.no();return}SND.tap();open('sale')});b.append(pic(id,room<300?34:40));if(kept)b.append(el('i','',IT[id].use==='house'?'For the house':'On the porch'));else{const w=el('b');w.append(el('span','dot'),String(worth(B,id,k)));b.append(w)}gr.append(b)});card.append(gr);
  if(keep.some(i=>IT[L[i]].use==='house'))card.append(plate([el('div','','The house looks finer. Nan pays 4% more for each, for good.')]));
  const r=el('div','row'),go1=btn('go','Sell for '+sum,()=>{const v=sell(B,keep);keep=[];page=0;SND.coin();burst(20,-62,-80,['#ffd7a0','#d87a34','#fff'],240);save();kindIn();open('shore')});go1.append(sum?'Sell for ':'Keep it all');if(sum){go1.append(el('span','dot'),String(sum))}r.append(go1);if(n>1)nav(r,n);else pagesN=1;card.append(r)},
 shore(room){const m=MARK[B.n-1],K=KIND[B.kind],t=el('div'),big=room>=330;t.append(el('h2','',K.name));t.append(el('p','',news||(B.end?'It comes and goes as it likes now.':B.n===7?(B.hints.hole?'A hole the shape of a shell. Hm.':'There is something at the very end. It looks like a plug.'):'Out there: '+m.name[0].toLowerCase()+m.name.slice(1))));card.append(plate([B.n<7?pic(m.id,40):B.end?pic('nan',44):pic('plug',44),t,...(B.wish?[wishBox()]:[])]));
  const r=el('div','row'),shop=(k,name,sub,ic,lv)=>{const c=price(B,k),own=c===undefined||B.help.includes(k),can=!own&&B.p>=c,b=btn('tile '+(own?'kept':can?'can':'no'),name+(own?'':', '+c),()=>{if(own){SND.tap();return}if(buy(B,k)){SND.buy();burst(26,-30,-60,CONF,240);news=k==='boots'?'Lighter boots. You run faster.':k==='straps'?'Better straps. Heavy things weigh less.':HELP.find(h=>h[0]===k)[3];save();open('shore')}else SND.no()});b.append(pic(ic,big?40:30));b.append(el('span','',name+(lv?' '+lv:'')));const w=el('b');if(own)w.append(lv?'the best':'yours');else w.append(el('span','dot'),String(c));b.append(w);r.append(b)};
  shop('boots','Boots','',"boot",B.boots||'');shop('straps','Straps','','hatstrap',B.straps||'');const h=HELP.find(h=>!B.help.includes(h[0]));if(h&&B.tide>1)shop(h[0],h[1].split(' ')[0]==='The'?'Crab':h[1].split(' ')[0],'',h[0]);card.append(r);
  const things=[...(B.shell&&(B.n===7||B.house.length>2)&&!B.end?[-1]:[]),...B.porch.map((_,i)=>i)];if(things.length){const p=el('div','row');const cap=el('div','plate','Take along?');cap.style.cssText='flex:1 1 60px;font-size:13px;line-height:1.15;padding:4px 6px';p.append(cap);for(const i of things){const id=i<0?'hum':B.porch[i],tk=B.take.includes(i),b=btn('tile'+(tk?' kept':''),IT[id].name+(tk?', coming with you':', on the porch'),()=>{B.take=tk?B.take.filter(q=>q!==i):[...B.take,i];SND.tap();save();open('shore')});b.style.flex='0 1 62px';b.append(pic(id,big?34:28));b.append(el('i','',tk?'yes':'no'));p.append(b)}card.append(p)}
  const f=el('div','row'),bk=btn('nav','Everything found',()=>{page=0;SND.tap();open('book')});bk.style.flexBasis='72px';bk.className='tile nav2'+(hatNew()?' can':'');bk.style.flex='0 0 74px';bk.append(el('b','',Object.keys(B.seen).filter(i=>IT[i].p).length+'/'+FIND.length),'finds');const o=btn('go','Out to sea',out);o.append('Out to sea ›');f.append(bk,o);card.append(f)},
 book(room){const cols=4,rows=clamp(Math.floor((room-120)/72),2,4),per=cols*rows,nf=Math.ceil(FIND.length/per),ps=room<330?2:room<430?3:4,ns=Math.ceil(SETS.length/ps),n=nf+ns+1;page=clamp(page,0,n-1);const foot=()=>{const r=el('div','row'),b=btn('','Back',()=>{page=0;SND.tap();open('shore')});b.append('Back');r.append(b);nav(r,n);card.append(r)};
  if(page===n-1){B.hints.hats=HAT.reduce((a,h,i)=>B.p>=hatPrice(B,i)?i:a,0);card.append(bookHead('Hats',2,nf,n,purse()));const gr=el('div','grid');gr.style.gridTemplateColumns='repeat(3,1fr)';const ps2=room<330?34:room<400?44:56;HAT.forEach((h,i)=>{const own=B.hats.includes(h[0]),c=hatPrice(B,i),b=btn('tile'+(B.hat===h[0]?' kept':!own&&B.p>=c?' can':own?'':' no'),h[1]+(B.hat===h[0]?', on your head':own?', yours':', '+c),()=>{if(buyHat(B,i)){own?SND.tap():SND.buy();save();open('book')}else SND.no()});b.append(hatPic(h[0],ps2));if(own)b.append(el('span','',h[1]));else{const w=el('b');w.append(el('span','dot'),String(c));b.append(w)}gr.append(b)});card.append(gr);foot();return}
  if(page>=nf){card.append(bookHead('Bring home a whole set',1,nf,n));for(const s of SETS.slice((page-nf)*ps,(page-nf)*ps+ps)){const on=has(B,s[0]),d=el('div','set'+(on?' on':'')),r=el('div','row');for(const i of s[2])r.append(pic(i,34,!B.home[i]));const t=el('div');t.append(el('b','',on||s[2].some(i=>B.home[i])?s[1]:'?'),el('p','',on?s[3]:s[2].filter(i=>B.home[i]).length+' of '+s[2].length));d.append(r,t);card.append(d)}foot();return}
  const gr=el('div','grid');gr.style.gridTemplateColumns='repeat(4,1fr)';card.append(bookHead('What the sea left',0,nf,n));FIND.slice(page*per,page*per+per).forEach(t=>{const s=B.seen[t.id],d=el('div','tile');d.style.minHeight='66px';d.append(pic(t.id,36,!s));d.append(el('span','',s?t.name.replace(/^(An?|The|One) /,''):'?'));gr.append(d)});card.append(gr);foot()},
 end(room){const t=el('div');t.append(el('h2','','The sea found its voice'));card.append(plate([t]));const hs=clamp(room-230,60,110),c=paint(DRAWN.hum,48,42,24,39,{k:hs/42,gap:4}).c;c.style.width='auto';c.style.height=hs+'px';c.style.margin='0 auto';card.append(c);card.append(plate([el('div','','It had been listening for itself all this time. You had it on the windowsill. Now it only goes out to see what else it dropped, and no two tides are the same.')]));card.append(plate([el('p','',B.tide+' tides. '+Object.keys(B.seen).filter(i=>IT[i].p).length+' finds. '+B.washed+' times ashore on your back.')]));const b=btn('go','Good',()=>{B.hints.fin=1;B.kind=nextKind(B);if(B.sale&&!B.sale.length&&!B.tips.length)B.sale=null;save();kindIn();SND.coin();open(B.sale?'sale':'shore')});b.append('Good');card.append(b)}
};
/* the straps for sale */
DRAWN.hatstrap=()=>{R(-17,-40,34,34,9,'#4f8f7a');R(-12,-20,24,15,4,'#7cbc9c');K(5,'#a8663a','M-10,-40C-24,-34 -24,-10 -12,-4M10,-40C24,-34 24,-10 12,-4');R(-5,-46,10,7,3,'#a8663a');R(-3,-15,6,6,1,brass)};DRAWN.plug=()=>{q.save();q.scale(.3,.3);STAND.plug[0]();q.restore()};
const kindIn=()=>{S=start(B);planWarm();follow(0,1)};
const open=k=>{const had=document.activeElement&&card.contains(document.activeElement)?document.activeElement.getAttribute('aria-label'):null;panel=k;card.textContent='';const w=Math.min(W-20,400),room=(B0-46-T0-Math.min(150,(B0-T0)*.24))/UK;card.style.cssText=`display:flex;width:${w}px;left:${W<700?(W-w)/2:W-w-40*UK}px;transform-origin:100% 50%;transform:${UK>1?`scale(${UK})`:'none'};visibility:hidden`;CARD[k](room);const h=card.offsetHeight;const y=W<700?B0-46-h:Math.max(T0+56,(B0-h)/2);card.style.top=Math.round(Math.max(T0+54,y))+'px';card.style.visibility='';card.dataset.h=h;card.dataset.room=Math.round(room);liftTo=W<700?Math.max(0,GY+34*Z-Math.max(T0+54,y)):0;if(had){const b=[...card.querySelectorAll('button')].find(b=>b.getAttribute('aria-label').split(',')[0]===had.split(',')[0]);if(b)b.focus()}};
let liftTo=0;
const close=()=>{panel=null;card.style.display='none';card.textContent='';liftTo=0;cv.focus({preventScroll:true})};
const out=()=>{news=null;B.news='';close();S=start(B);planWarm();cam=-W/Z*.4;drain=0;SND.drain();go(S);gotN=0;still=false;save()};
const next=()=>{if(B.end&&!B.hints.fin)open('end');else if(B.sale&&(B.sale.length||B.tips.length)){keep=[];page=0;open('sale')}else{if(B.sale){sell(B,[]);save();kindIn()}open('shore')}};

/* ---------- the hand that shows what to do, without a word */
const teach=dt=>{let h=null;const M=S.me,N=B.hints;if(!panel){idleT=S.run||S.goal||M.act||P?0:idleT+dt;
  if(still)h={k:'tap',x:W*.5,y:GY-70*Z};
  else if(S.phase==='wait'||S.phase==='out'&&M.x<60&&!B.tide&&S.t<9&&!S.shell&&!M.stack.length&&idleT>1.6){const t=S.things.find(t=>t.id==='hum');if((S.phase!=='wait'||(waitT+=dt)>1.6)&&t)h={k:'tap',x:sx(t.x)+8,y:GY+30}}
  else if(S.phase==='surf'){const F=S.surf;if(B.surf<2&&Math.abs(F.p)>.24)h={k:'tap',x:F.p>0?W*.16:W*.84,y:GY+70*Z}}
  else if(S.phase==='out'){
   if(!N.slide&&M.stack.length&&M.dir>0&&S.t<30&&idleT>.8)h={k:'slide',d:1,x:W*.5,y:GY+66*Z};
   else if(!N.back&&(S.t>S.T-13||M.stack.length>=5)&&M.x>120&&idleT>.4&&!M.up)h={k:'slide',d:-1,x:W*.5,y:GY+66*Z};
   else if((N.put||0)<1&&S.t>S.T-6&&S.n>1&&load(S)>strong(B)*1.1&&M.x>200&&!M.up)h={k:'tap',x:sx(M.x),y:GY-40*Z};
   else if(!N.plank&&M.stack[M.stack.length-1]==='plank'&&(S.sand.some(s=>!s.ok&&M.x>s.x-60&&M.x<s.x+s.w+60)||S.n>=6&&M.x>TR[0]-90&&M.x<TR[1]+90&&bridge(S)<9))h={k:'tap',x:sx(M.x),y:GY-40*Z};
   else if(!N.lamp&&M.stack[M.stack.length-1]==='lantern'&&fogAt(M.x)>.4)h={k:'tap',x:sx(M.x),y:GY-40*Z};
   else if(!N.refuge&&S.t>S.T&&!M.up){const r=S.refuge.find(r=>Math.abs(r.x-M.x)<130&&r.k!=='mast');if(r&&M.x/pace(S)>S.front/S.V)h={k:'tap',x:sx(r.x),y:GY-40*Z}}}}
 if(h&&(!hint||hint.k!==h.k||hint.d!==h.d))handT=0;if(h)hint=h;hintA=clamp(hintA+(h?dt*6:-dt*7),0,1);handT+=dt};
let waitT=0;
const drawHint=()=>{if(hintA<=0||!hint)return;const h=hint;if(h.k==='tap')hand(h.x+4,h.y,handT%1.1>.5,hintA);else{const t=handT%1.3,e=ease(t/.55),x=h.x+h.d*(-56+e*112);g.save();g.globalAlpha=hintA*.7;g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(h.x-h.d*56,h.y-14);g.lineTo(x-h.d*20,h.y-14);g.stroke();g.restore();hand(x,h.y,1,hintA*(1-ease((t-1)/.3)))}};

/* ---------- touch. Sideways, hold and tap. Up and down is never ours. */
const now=()=>performance.now();
const aim=(x,y)=>{const M=S.me,hx=sx(M.x);let best=null,bd=1;const see=(d,G)=>{if(d<bd){bd=d;best=G}};
 for(const t of S.things){const c=IT[t.id].use==='mark'&&!t.dug,ty=GY-(t.dug?14:c?52:22)*Z-(t.h?118*Z:0),tx=sx(t.x)+(t.h?22*Z:0),dx=Math.abs(x-tx)/((c?66:44)*Math.max(.9,Z)),dy=Math.abs(y-ty)/((c?100:72)*Math.max(.9,Z));see(Math.hypot(dx,dy*.8)*(t.h?.9:1),{k:'thing',u:t.u,x:t.x})}
 S.doors.forEach((d,i)=>{if(!d.shut)see(Math.hypot((x-sx(d.x))/(60*Z),(y-(GY-90*Z))/(110*Z)),{k:'door',i,x:d.x})});
 if(S.diver&&!S.diver.got)see(Math.hypot((x-sx(S.diver.x))/(38*Z),(y-(GY-44*Z))/(70*Z)),{k:'diver',x:S.diver.x});
 if(S.n===7)see(Math.hypot((x-sx(PLUG))/(100*Z),(y-(GY-40*Z))/(130*Z))*.9,{k:'plug',x:PLUG});
 S.clams.forEach((c,i)=>{if(!c.got)see(Math.hypot((x-sx(c.x))/(50*Z),(y-(GY-24*Z))/(66*Z)),{k:'clam',i,x:c.x})});
 if(S.octo&&S.octo.n>0)see(Math.hypot((x-sx(S.octo.x))/(50*Z),(y-(GY-50*Z))/(86*Z)),{k:'octo',x:S.octo.x});
 if(S.post&&S.post.n>0)see(Math.hypot((x-sx(S.post.x))/(40*Z),(y-(GY-44*Z))/(70*Z)),{k:'post',x:S.post.x});
 const late=S.t>S.T-4;for(const r of S.refuge){const hh={wreck:60,mast:120,buoy:60,roof:90,rib:90}[r.k];const d=Math.hypot((x-sx(r.x))/((r.k==='wreck'?90:48)*Z),(y-(GY-hh*Z))/((hh+40)*Z));see(late?d*.6:Math.max(d,.62),{k:'up',x:r.x})}
 if(M.stack.some(i=>i!=='hum')&&!M.up){const top=(M.top||GY-100)-20*Z,cy=(top+GY)/2;const d=Math.hypot((x-hx)/(40*Z),(y-cy)/((GY-top)/2+14));if(d<1&&d<bd+.15&&!(best&&best.k==='thing'&&bd<.45&&y>GY-34*Z)){bd=d;best={k:'self'}}}
 return best};
const undo=()=>{if(!P)return;S.run=0;S.goal=null;if(now()-P.t<400){/* all this touch began is taken back */const M=S.me;S.goal=P.was;if(P.up&&!M.up){M.up=P.up;M.x=P.up.x;M.v=0}if(M.act&&M.act!==P.act)M.act=null;if(P.still)still=true}if(P.began&&S.t<.5){const s=start(B);S=s;waitT=2}P=null};
const down=e=>{if(P||e.button>0)return;const t=e.target;if(t.closest&&(t.closest('#snd')))return;wake();P={id:e.pointerId,x:e.clientX,y:e.clientY,ax:e.clientX,cx:e.clientX,t:now(),dir:0,held:0,was:S.goal,up:S.me.up,act:S.me.act,still,card:panel};if(panel)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}
 if(still){still=false}
 if(S.phase==='wait'){go(S);P.began=1;const h=S.things.find(t=>t.id==='hum');if(h){S.goal={k:'thing',u:h.u,x:h.x};P.first=1;return}}
 if(S.phase==='surf'){S.run=e.clientX<W/2?-1:1;P.ax=e.clientX;return}
 if(S.phase!=='out')return;const G=aim(e.clientX,e.clientY);P.G=G;if(G&&G.k==='self')return;S.goal=G||{k:'x',x:cam+e.clientX/Z}};
const move0=e=>{if(!P||e.pointerId!==P.id)return;const x=e.clientX,dx=x-P.x,dy=e.clientY-P.y;P.cx=x;if(now()-P.t<250&&!P.dir&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){if(P.card){P=null;return}undo();return}
 if(P.card){if(!P.dir&&Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)){P.dir=1;slidAt=now();if(panel==='sale'||panel==='book')turn(dx<0?1:-1)}return}
 if(S.phase==='surf'){const d=x-P.ax;if(Math.abs(d)>14){S.run=Math.sign(d);P.ax=x}return}
 if(S.phase!=='out')return;const d=x-P.ax;if(!P.dir?Math.abs(d)>12:Math.sign(d)!==P.dir&&Math.abs(d)>16){P.dir=Math.sign(d);P.ax=x;S.run=P.dir;S.goal=null;B.hints[P.dir>0?'slide':'back']=1}else if(P.dir&&Math.sign(d)===P.dir)P.ax=x};
const up=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(S.phase==='surf')S.run=0;if(p.card||S.phase!=='out')return;S.run=0;if(!p.dir&&!p.held&&p.G&&p.G.k==='self'){const id=S.me.stack[S.me.stack.length-1];if(putDown(S)){if(id==='plank')B.hints.plank=1;if(id==='lantern')B.hints.lamp=1}}};
const cancel=e=>{if(!P||e.pointerId!==P.id)return;if(P.card){P=null;return}undo();S.run=0;if(S.phase==='out'||S.phase==='surf')still=true};
addEventListener('pointerdown',down);addEventListener('pointermove',move0);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const ICON=m=>`<svg viewBox="0 0 26 26" aria-hidden="true"><path fill="#33285a" d="M3 10v6h4l6 5V5L7 10z"/>${m?'<path d="M17 10l6 6M23 10l-6 6"/>':'<path d="M17 9.500c2 2 2 5 0 7M20.500 6.500c4 4 4 9 0 13"/>'}</svg>`;
const drawMute=()=>{const b=document.getElementById('snd');b.innerHTML=ICON(B.mute);b.setAttribute('aria-label',B.mute?'Sound is off':'Sound is on')};
const setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();drawMute();save()};document.getElementById('snd').addEventListener('click',()=>setMute(!B.mute));
const held={};const keyRun=()=>{const l=held.ArrowLeft||held.a,r=held.ArrowRight||held.d;if(!P)S.run=l&&!r?-1:r&&!l?1:0;if(l)B.hints.back=1;if(r)B.hints.slide=1};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;if(k==='m'||k==='M'){if(!e.repeat)setMute(!B.mute);return}
 if(panel){if(k==='Escape'&&panel==='book')open('shore');else if((k==='ArrowLeft'||k==='ArrowRight')&&(panel==='sale'||panel==='book')){turn(k==='ArrowLeft'?-1:1);e.preventDefault()}else if((k===' '||k==='Enter')&&!e.repeat&&!(document.activeElement&&card.contains(document.activeElement))&&document.activeElement.id!=='snd'){const b=card.querySelector('.go');if(b){b.click();e.preventDefault()}}return}
 if(![' ','Enter','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','a','d','s','w','x'].includes(k)||document.activeElement&&document.activeElement.id==='snd'&&(k===' '||k==='Enter'))return;e.preventDefault();if(e.repeat)return;wake();still=false;held[k]=1;if(S.phase==='wait')go(S);if(S.phase==='surf'){keyRun();return}if(S.phase!=='out')return;
 if(/^(ArrowDown|s|x)$/.test(k)){putDown(S);return}if(/^( |Enter|ArrowUp|w)$/.test(k)){let c=[...S.things.map(t=>({k:'thing',u:t.u,x:t.x,p:0})),...S.doors.map((d,i)=>({k:'door',i,x:d.x,p:20,no:d.shut})),...S.refuge.map(r=>({k:'up',x:r.x,p:S.t>S.T-4||k==='w'||k==='ArrowUp'?-90:40})),...(S.diver&&!S.diver.got?[{k:'diver',x:S.diver.x,p:20}]:[]),...(S.n===7?[{k:'plug',x:PLUG,p:-20}]:[]),...S.clams.map((c,i)=>({k:'clam',i,x:c.x,p:10,no:c.got})),...(S.octo&&S.octo.n>0?[{k:'octo',x:S.octo.x,p:20}]:[]),...(S.post&&S.post.n>0?[{k:'post',x:S.post.x,p:20}]:[])].filter(c=>!c.no&&Math.abs(c.x-S.me.x)<110);c.sort((a,b)=>Math.abs(a.x-S.me.x)+a.p-Math.abs(b.x-S.me.x)-b.p);if(c[0]){S.run=0;S.goal=c[0]}return}keyRun()});
addEventListener('keyup',e=>{if(held[e.key]){delete held[e.key];if(!panel)keyRun()}});addEventListener('blur',()=>{for(const k in held)delete held[k];if(!P)S.run=0});

/* ---------- time */
const tick=dt=>{clock+=dt;teach(dt);if(cardIn>0&&(cardIn-=dt)<=0&&!panel)next();
 if(P&&!P.card&&!P.dir&&!P.first&&S.phase==='out'&&now()-P.t>190){const d=P.cx-sx(S.me.x);if(!P.held&&Math.abs(d)>30){P.held=1}if(P.held){const r=Math.abs(d)>16*Z?Math.sign(d):0;if(!(S.me.act||S.goal&&S.goal.k!=='x'&&Math.abs(S.goal.x-S.me.x)<90)){S.run=r;if(r)S.goal=null}}}
 if(!still&&!(panel&&S.phase!=='done')){acc+=dt*speed;let n=0;while(acc>=DT&&n++<10*Math.max(1,speed)){acc-=DT;const M=S.me,x=M.x;step(S);const d=Math.abs(M.x-x);if(S.phase==='out'){stepA+=d/92;if(Math.floor(stepA*2)!==stepN){stepN=Math.floor(stepA*2);const w=load(S);SND.step(Math.min(w,8));if(d>1)for(let i=0;i<(w>3?4:2);i++)bit(M.x-M.dir*6,4,{vx:-M.dir*(20+Math.random()*50),vy:-40-Math.random()*60-w*4,gr:300,r:1.4+Math.random()*1.6,c:i%2?'#fff':'#c9a6cc',d:.35});if(S.creak>.6)SND.creak()}}if(S.ev.length)events()}if(acc>DT*10)acc=0}
 if(S.phase==='out'&&S.run<0&&!B.hints.sail&&wind(S)&&S.me.stack.includes('umbrella')){B.hints.sail=1;pop('The wind has the umbrella!',{s:18,d:2})}
 swayV+=(-sway*90-swayV*7+(S.me.v-(tick.v||0))*.05)*dt;tick.v=S.me.v;sway=clamp(sway+swayV*dt,-3,3);if(drain<9)drain+=dt;
 for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t>p.d){parts.splice(i,1);continue}p.x+=p.vx*dt;p.vy+=p.gr*dt;p.y+=p.vy*dt}for(let i=pops.length;i--;)if((pops[i].t+=dt)>pops[i].d)pops.splice(i,1);
 shownP+=(B.p-shownP)*Math.min(1,dt*8);if(Math.abs(B.p-shownP)<.6)shownP=B.p;shake=Math.max(0,shake-dt*1.6);liftY+=(liftTo-liftY)*Math.min(1,dt*9);if(Math.abs(liftTo-liftY)<.4)liftY=liftTo;follow(dt);air()};
const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;tick(dt);draw();warm();slowF=mix(slowF,dt>.034?1:0,.015);if(slowF>.75&&cap>1){cap=Math.max(1,cap-.5);slowF=0;size()}};
const pause=()=>{save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;P=null;S.run=0;if(S.phase==='out'||S.phase==='surf')still=true;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
const told=()=>S.phase==='wait'&&!panel?'The first tide, not begun.':panel?(panel==='end'?'The ending.':`On the beach after ${B.tide} tides. ${B.p} pennies, ${B.house.length} of 6 great things home, ${B.sets.length} of ${SETS.length} sets.${B.wish?' Nan would like '+IT[B.wish].name+'.':''}`):`${KIND[S.kind].name}, out on ${STRETCH[clamp(Math.floor(S.me.x/SL),0,6)]}, carrying ${S.me.stack.length} things${S.phase==='surf'?', riding the wave home':''}.`;
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
addEventListener('resize',()=>{size();follow(0,1);if(panel)open(panel)});
shownP=B.p;news=B.news||null;S=start(B);size();drawMute();if(B.tide){if(!B.kind)B.kind='day';next()}follow(0,1);liftY=liftTo;planWarm();
draw();raf=requestAnimationFrame(frame);


/* own.js */
// The Sea Wants Its Floor Back: what the feed needs to know (see shared/page.js).
let kept=null,turn0=0,homeward=false,ride=false,most=5;
// short tides that begin in the middle of things. n: how far the sea is out, x: where you are, T: when it turns, has: in your arms
// ride: stay until the wave comes, and go home on it
const TIDES=[
 {n:2,x:150,T:8.5,hat:'boater'},
 {n:5,x:4*SL+560,T:3.2,hat:'rain',has:['plank'],ride:1},
 {n:2,x:120,T:9,kind:'fish',hat:'cap'},
 {n:1,x:560,T:12.5,hat:'top',big:1},
 {n:3,x:2*SL+160,T:3.6,kind:'night',hat:'star',has:['tub'],ride:1},
 {n:2,x:SL-200,T:6.5,kind:'ice',hat:'bow'}];
const clear=()=>{panel=null;card.style.display='none';card.textContent='';liftTo=liftY=0;parts=[];pops=[];P=null;still=false;cardIn=0;news=null;record=0;hint=null;hintA=0;shake=0;sway=swayV=0;drain=9;gotN=0;acc=0;waitT=0;for(const k in held)delete held[k]};
const tide=()=>{const t=TIDES[turn0++%TIDES.length];clear();
 B=mend({...freshBook(),n:t.n,tide:7,p:120+turn0*85,boots:t.big?5:4,straps:t.big?6:4,help:['crab','dog'],shell:1,surf:2,letters:3,stay:0,kind:t.kind||'day',seed:1+Math.floor(Math.random()*1e9),hats:['boater',t.hat],hat:t.hat,fix:t.n>1?[0,1,2].map(i=>({id:'plank',x:SL+260+i*330})):[],
  hints:{slide:1,back:1,put:1,plank:1,lamp:1,refuge:1,tap:1,sail:1},mute:kept.mute});
 shownP=B.p;S=start(B);S.T=t.T;S.me.x=t.x;S.me.stack=(t.has||[]).slice();S.rival=null;homeward=false;ride=!!t.ride;most=t.big?2:5;
 // something lies close by, so that it begins with a find
 const q=S.things.filter(fits).sort((a,b)=>Math.abs(a.x-t.x-200)-Math.abs(b.x-t.x-200))[0];if(q&&!S.masts.includes(q.x))q.x=t.x+130;
 planWarm();go(S);follow(0,1)};
const big=q=>IT[q.id].use==='mark',fits=q=>!q.mine&&!q.h&&q.id!=='hum'&&q.id!=='fish'&&!big(q)&&IT[q.id].w<2.4;
// is there time to fetch it and still be home a little before the wave?
const time=q=>{if(ride)return true;const M=S.me,d=Math.abs(q.x-M.x)/pace(S);M.stack.push(q.id);const v=pace(S);M.stack.pop();return S.t+d+.5+(q.dug?.5:0)+q.x/v<S.T+(S.L-190)/S.V};
const runner=()=>{const M=S.me;if(M.x<=0){S.run=0;return}
 if(!homeward&&!M.act){const g=S.goal&&S.things.find(q=>q.u===S.goal.u);if(g?time(g):false)return;
  const c=S.things.filter(q=>q.x>M.x-30&&(fits(q)&&M.stack.length<most||big(q)&&most===2)&&time(q)).sort((a,b)=>a.x-b.x)[0];
  if(c){S.run=0;S.goal={k:'thing',u:c.u,x:c.x};return}homeward=true}
 if(homeward&&!M.act){S.goal=null;S.run=-1}};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, tap and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // it fetches what it can carry and is home just before the wave, or rides home on it. Then the next tide, somewhere else
 show:{
  start(){kept=B;document.getElementById('snd').style.opacity=0;/* no button until somebody plays */turn0=0;tide()},
  step(){if(panel||S.phase==='wait'||S.phase==='done'&&S.ph>.4){tide();return}still=false;
   if(S.phase==='out')runner();else if(S.phase==='surf'){const F=S.surf,a=F.p+F.v*.45;S.run=Math.abs(a)<.12?0:-Math.sign(a)}else S.run=0},
  // somebody new sets out on the first tide, toward the shell. Anybody else is back on their beach
  end(){B=kept;kept=null;document.getElementById('snd').style.opacity='';clear();shownP=B.p;news=B.news||null;S=start(B);planWarm();
   if(B.tide)next();else{go(S);const h=S.things.find(t=>t.id==='hum');if(h)S.goal={k:'thing',u:h.u,x:h.x}}follow(0,1);liftY=liftTo}
 }
});

})();
