{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,120):ms));

/* ---- what the game remembers, on this device ---- */
const KEY='little-room-1',MOODS=['calm','smile','care','listen'],TERMS=['boyfriend','girlfriend','husband','wife','partner'],fresh=()=>({in:false,them:'',lamps:{},env:'hall',walks:0,quiet:0,mused:{lines:[],acts:[]},starts:null,nudged:false,mem:{},pages:[],live:null,sent:[],skip:null,typed:0,allowed:false,people:{},gone:{},torn:{},wiped:0,met:false,themAt:0});
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],words=l=>arr(l).filter(t=>typeof t==='string');
/* a door's sign is one short word or name, and never on Partner or Sex life or anything under them */
const NAMED=/^(?=.{2,12}$)\p{L}[\p{L}\p{M}'’-]*( [\p{L}\p{M}'’-]+)?$/u,tagged=id=>has(PLACES,id)&&!!PLACES[id].person&&!shy(id),shy=id=>['partner','sex','health','money'].some(k=>within(id,k)),
 /* is this room behind that door? */within=(id,k)=>{for(let p=id;p;p=PLACES[p].up)if(p===k)return true;return false},
 /* the mark on a line said in the sex life, health or money rooms, so the front hall can leave it out */
 wing=id=>['sex','health','money'].find(k=>within(id,k));
/* what the player might say next, as Claude wrote it: {say, reply, mood, next}. Two replies deep, then plain words. who and keep: whose book it belongs in, and the line for it */
const nodes=(l,deep=3)=>arr(l).map(x=>typeof x==='string'?{say:x}:obj(x)).filter(x=>typeof x.say==='string'&&x.say.trim()).slice(0,3).map(x=>({say:x.say.trim().slice(0,60),...typeof x.reply==='string'&&x.reply.trim()?{reply:x.reply,mood:MOODS.includes(x.mood)?x.mood:'',next:deep>1?nodes(x.next,deep-1):[]}:{},...typeof x.who==='string'&&x.who.trim()?{who:x.who.trim().slice(0,24)}:{},...typeof x.keep==='string'&&x.keep.trim()?{keep:x.keep.trim().slice(0,110)}:{}}));
const only=(o,f)=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>f(k,v)));
const load=t=>{const r=obj(JSON.parse(t||'{}')),s=Object.fromEntries(Object.entries(fresh()).map(([k,v])=>[k,r[k]??v]));
 s.in=s.in===true;s.them=TERMS.includes(s.them)?s.them:'';s.walks=+s.walks||0;s.nudged=s.nudged===true;s.env=has(HUBS,s.env)?s.env:'hall';s.typed=+s.typed||0;s.quiet=+s.quiet||0;s.allowed=s.allowed===true||s.typed>0;
 s.people=Books.load(s.people);s.gone=Books.loadGone(s.gone);Books.pair(s.people,s.gone);s.torn=only(s.torn,(k,v)=>/^\d+$/.test(k)&&Number.isFinite(v));s.wiped=+s.wiped||0;s.met=s.met===true;s.themAt=+s.themAt||0;
 s.lamps=only(s.lamps,(k,v)=>typeof v==='boolean');s.mem=only(s.mem,(k,v)=>has(PLACES,k)&&v&&typeof v==='object');
 s.pages=arr(s.pages).filter(p=>p&&has(PLACES,p.at)&&has(PEOPLE,p.who)&&Number.isFinite(p.t)&&Array.isArray(p.said)).map(p=>({...p,said:words(p.said),asides:words(p.asides),hello:typeof p.hello==='string'?p.hello.slice(0,160):undefined,sign:tagged(p.at)&&NAMED.test(p.sign)?p.sign:undefined,m:Number.isFinite(p.m)?p.m:p.t}));
 s.mused={lines:words(obj(s.mused).lines).slice(-60),acts:words(obj(s.mused).acts).slice(-14)};const o=obj(s.starts);s.starts=typeof o.code==='string'&&Date.now()-o.t<432e5?{code:o.code,t:o.t,hello:typeof o.hello==='string'?o.hello:'',openings:arr(o.openings).filter(x=>x&&has(PLACES,x.room)&&typeof x.text==='string').map(x=>({room:x.room,text:x.text,choices:nodes(x.choices)}))}:null;
 s.sent=arr(s.sent).filter(x=>x&&has(PLACES,x.at)&&Date.now()-x.t<36e5);const l=obj(s.live),k=obj(l.talk);s.live=has(PLACES,l.at)&&typeof k.phase==='string'?{...l,talk:{...k,said:words(k.said),unsent:words(k.unsent),choices:nodes(arr(k.choices).map(c=>typeof c==='string'?{say:c,reply:obj(k.replies)[c]}:c)),could:nodes(k.could),asides:words(k.asides),light:Math.min(1,Math.max(0,+k.light||0)),again:typeof k.again==='string'?k.again:'',hello:typeof k.hello==='string'?k.hello:'',sign:NAMED.test(k.sign)?k.sign:'',log:arr(k.log).filter(x=>Array.isArray(x)&&typeof x[1]==='string')}}:null;return s};
let drawn=0;
let S=fresh();try{S=load(localStorage.getItem(KEY))}catch{}
const save=()=>{Safe.touch();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const born=Date.now(),DAY=864e5;let guest=null;             // guest: whoever is waiting in the front hall with the player's notebook
let at='hall',view='room',talk=null,busy=false,line='',mail=[],asked=0,poke1=0,F={};

const P=id=>PLACES[id],inHall=(env=S.env)=>env==='hall'&&guest?guest.who:HUBS[env].who,who=id=>id==='hall'?inHall():P(id).who||(P(id).up?who(P(id).up):'robot'),nm=w=>PEOPLE[w].name;
const say=t=>t.replace(/\{p\}/g,S.them||'partner'),time=timeNow;
const root=id=>P(id).q?P(id).up:id;                       // the room a last room belongs to
const lit=()=>{const o={};for(const k in S.mem){let p=k;while(p){o[p]=true;p=P(p).up}}return o};
const day=t=>new Date(t).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
const lamp=()=>S.lamps[root(at)]??true;
/* the places you can swipe between: your own room, then every view of the four doors */
const SPOTS=['mine',...Object.keys(HUBS)],spot=()=>view==='mine'?0:SPOTS.indexOf(S.env),hub=()=>view==='mine'||view==='room'&&at==='hall';
const placeName=()=>at==='hall'?HUBS[S.env].name:P(at).name,hello1=()=>at!=='hall'?P(at).say:S.starts?.hello?S.starts.hello:S.env!=='hall'||!guest?HUBS[S.env].say:P(guest.at).q&&!shy(guest.at)?`Hello, you. More about ${lower(guest.at)}, or a new door?`:'Hello, you. Carry on, or a new door?';
const lower=id=>P(id).name.toLowerCase();
/* The last person they talked to waits in the front hall, but not for ever */
const expect=()=>{const g=S.pages.at(-1);guest=g&&Date.now()-g.t<60*DAY&&g.said.length?{at:g.at,who:g.who,t:g.t}:null;return !!guest};
/* what each door's sign has learned: the newest page that still has a name wins */
const left=t=>Object.values(S.gone).some(g=>g.n&&Books.plain(g.n)===Books.plain(t))&&!Books.find(S,t),signsNow=()=>{const o={};for(const p of S.pages)if(p.sign&&tagged(p.at)&&!left(p.sign))o[p.at]={t:p.sign,fresh:!!p.fresh&&!calm};return o};

/* ---- drawing the screen ---- */
const face=(w,mood)=>`<svg viewBox="20 0 260 290" aria-hidden="true">${Portrait(w,mood||'calm')}</svg>`;
/* the doors wait for the hello, then fly open one after another */
let opened='';const spotKey=()=>view==='room'?at+'/'+S.env:'';
const welcome=(ms=620)=>{const k=spotKey();if(opened!==k)opened='';if(!k||opened||busy||!S.in||Link.poster)return;clearTimeout(welcome.t);
 welcome.t=setTimeout(()=>{if(busy||opened||k!==spotKey()||Link.poster)return;opened=k;$('art').querySelectorAll('[data-door]').forEach(g=>{if(!P(g.dataset.door).soon)setTimeout(()=>{if(!busy&&g.isConnected&&opened===k){Sound.fx('creak');Doors.swing(g,Doors.OPEN,calm?0:420)}},calm?0:g.dataset.i*90)});setTimeout(learnt,calm?0:750)},calm?0:ms)};
/* the first time a sign has a new name, the printed one turns over */
const learnt=()=>{if(busy||view!=='room')return;const l=[...$('art').querySelectorAll('[data-sign]')].filter(g=>g.querySelector('.new'));if(!l.length&&!calm)return;l.forEach(g=>g.classList.add('learn'));if(l.length)Sound.fx('scratch');const here=P(at).doors||[];S.pages.forEach(p=>{if(here.includes(p.at))delete p.fresh});save()};
const roomO=(v=view,env=S.env)=>({open:!!opened&&opened===spotKey()&&v==='room'&&env===S.env,who:at==='hall'?inHall(env):who(at),book:v==='room'&&at==='hall'&&env==='hall'&&guest?P(guest.at).color||'#a58fd0':'',signs:signsNow(),px:roomK(),wide:$('scene').clientWidth/roomK(),scene:v!=='mine'&&at==='hall'?env:'',time:time(),season:seasonNow(),lit:lit(),lamp:lamp(),books:v==='mine'?books():[],last:v==='mine'?lately():''});
const roomK=()=>Math.min(($('scene').clientWidth||390)/414,(view==='talk'?496:$('art').clientHeight||496)/496)||1;
const pane=i=>i?Room('hall',roomO('room',SPOTS[i])):Room('mine',roomO('mine'));
/* the neighbours wait on either side, ready to be swiped in */
let stepW=0;const sides=()=>{const on=hub(),i=spot(),w=$('scene').clientWidth,h=$('art').clientHeight;stepW=Math.min(w,Math.max(380,h*.835*1.24));$('scene').style.setProperty('--step',stepW+'px');document.body.classList.toggle('roomy',w>stepW+90);peekSoon();
 $('sides').innerHTML=on?[-1,1].filter(d=>SPOTS[i+d]).map(d=>`<div class="pane" data-d="${d}" style="--d:${d}">${pane(i+d)}</div>`).join(''):'';for(const [k,d] of [['prev',-1],['next',1]]){const n=on&&SPOTS[i+d];$(k).hidden=!n;if(n)$(k).setAttribute('aria-label','Go to '+(n==='mine'?'my room':HUBS[n].name))}};
/* On a phone the neighbours are out of sight, so a slice of each peeks in at the edge: a small flat picture, painted once, a step at a time, when nothing has
   moved for a while, and kept. No names on it: half a word reads badly. It is never wider than the space beside the room and its signs */
const peeks=new Map();let peekT=0,peekN=0;const unpeek=()=>{clearTimeout(peekT);peekN++;$('peeks').classList.remove('on')},peekSoon=(ms=700)=>{unpeek();if(hub()&&!document.body.classList.contains('roomy'))peekT=setTimeout(()=>peek(peekN).catch(()=>{}),ms)};
const peek=async me=>{const soon=()=>new Promise(r=>setTimeout(r,30)),ok=()=>me===peekN&&hub()&&!busy&&!document.hidden;if(!ok()||Link.keys||Link.poster||Feed.away)return me===peekN?peekSoon(1500):0;
 const e=$('scene'),a=$('art'),w=e.clientWidth,h=a.offsetHeight,y0=a.offsetTop,k=Math.min(w/414,h/496),K=k*.8,L=e.getBoundingClientRect().left,i=spot(),out=[];
 const signs=[...a.querySelectorAll('[data-sign]')].map(g=>g.getBoundingClientRect()),room=d=>Math.min(w/2-196*k,...signs.map(r=>d<0?r.left-L:w-(r.right-L)))-7;
 for(const d of [-1,1]){const n=SPOTS[i+d],s=Math.floor(Math.min(30,w*.072,room(d)));if(!n||s<11)continue;const o={...roomO(n==='mine'?'mine':'room',n==='mine'?S.env:n),bare:1},key=JSON.stringify([n,d,o,s,w,h]);let c=peeks.get(key);
  if(!c){await soon();if(!ok())return;const text=Room(n==='mine'?'mine':'hall',o);await soon();if(!ok())return;const doc=new DOMParser().parseFromString(text,'text/html');await soon();if(!ok())return;
   const g=doc.querySelector('svg');g.setAttribute('width',414*K);g.setAttribute('height',496*K);/* written out as data: Claude refuses pictures from a blob */const u=new XMLSerializer().serializeToString(g);await soon();if(!ok())return;const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(u);await im.decode();await soon();if(!ok())return;
   const q=Math.min(3,devicePixelRatio||1),tall=496*K;c=document.createElement('canvas');c.dataset.d=d;c.width=Math.ceil(s*q);c.height=Math.ceil(tall*q);c.style.cssText=`${d<0?'left':'right'}:0;width:${s}px;height:${tall}px;top:${y0+h*.6+((h-496*k)/2-h*.6)*.8}px`;
   const x=c.getContext('2d');x.scale(q,q);x.globalAlpha=.5;/* the room is 392 wide in its picture of 414: only its nearest corner shows */x.drawImage(im,d<0?s-(207+196)*K:-(207-196)*K,0,414*K,tall);
   peeks.set(key,c);if(peeks.size>12)peeks.delete(peeks.keys().next().value)}
  out.push(c)}
 if(!ok())return;$('peeks').replaceChildren(...out);$('peeks').classList.add('on')};
/* the talk picture keeps its size whatever is said: the words sit above the head, the thoughts over the table */
/* On a wide screen the words can use the space between the corner door and the sound button. On a very small one the person is a little smaller and the thoughts are closer together, so two fit on the table */
const GAP=18,frame=()=>{const e=$('scene'),w=e.clientWidth||390,v=k=>parseFloat(document.documentElement.style.getPropertyValue(k))||0,sb=v('--sb'),st=v('--st'),full=e.clientHeight||600,hd=document.querySelector('header').offsetHeight||st,al=$('allow').hidden?0:$('allow').offsetHeight,wide=w>=680,top=Link.keys?st:wide?st+(al?al+12:8):hd,H=full-sb-top,tight=!wide&&!Link.keys&&H<430;
 /* the books end 385 below the top of the head, in picture pixels. Under them a strip of table stays free (GAP), so the thoughts never lie on what can be tapped there.
    A long answer borrows the place of one thought, so it needs fewer parts */
 const pitch=wide?54:tight?48:58,base=tight?44:wide?41:44,lend=talk?.long&&!Link.keys?pitch:0,least=tight?.325:.42,B0=lend+(Link.keys?talk?.long?Math.min(178,H*.6):Math.min(150,H*.46):tight?Math.min(140,Math.max(118,H*.29)):Math.min(190,Math.max(wide?140:146,H*.27))),fit=n=>(H-B0-base-n*pitch-GAP)/385;
 /* on a very small phone a second row would lie over the books and the hands: then they take turns in one */
 const rows=wide?[3,2].find(n=>fit(n)>=.46)||1:Math.max(1,(tight?fit(2)>=.36?2:1:H>=730?3:H>=535?2:1)-(lend?1:0)),T=Link.keys?8:base+rows*pitch+GAP,/* the words give way before the books do */B=Link.keys?B0:Math.max(B0-lend,Math.min(B0,H-T-385*least)),k=Link.keys?Math.max(talk?.long?.35:Math.min(w,500)/850,(H-B-T)/405):Math.max(.32,Math.min(tight?9:w/520,(H-B-T)/385)),by=top+B+Math.max(0,H-T-B-(Link.keys?405:385)*k)*.6,/* how far the picture goes on below the screen: as far as it moves up while a book is open (read.js), so the sky never shows under the table */under=Math.max(140,Math.ceil(by-top)+8),W=wide?Math.min(w-28,840*k):w,over=wide?top:0,x=215-W/k/2,y=228-(by-over)/k;
 return {k,by,W,x,y,rows,H,top,over,pitch,tight,wide,under,box:`${x.toFixed(1)} ${y.toFixed(1)} ${(W/k).toFixed(1)} ${((full-over+under)/k).toFixed(1)}`}};
/* one notebook for each topic, in the order they were started */
const shelf=id=>P(id).q?id:'hall',topics=()=>[...new Set(S.pages.map(p=>shelf(p.at)))],
/* there is space for sixteen. After that, topics from one room share a notebook, starting with the room that has the most */
 books=()=>{let l=topics();while(l.filter(id=>id!=='hall').length>16){const n={};let k='';for(const id of l)if(P(id).q){const u=P(id).up;n[u]=(n[u]||0)+1;if(!k||n[u]>n[k])k=u}const i=l.findIndex(id=>id===k||P(id).up===k&&P(id).q);l=l.map((id,j)=>j===i?k:id).filter((id,j)=>j===i||!(id===k||P(id).up===k&&P(id).q))}return l};
/* the notebook of the last talk. Topics that share one have the room's name on it */
const lately=()=>{const g=S.pages.at(-1);if(!g||!P(g.at).q)return '';const l=books();return [g.at,P(g.at).up].find(id=>l.includes(id))||''};
const idle=()=>!['busy','wait'].includes(talk.phase);
const dress=()=>{const v=view;document.body.className=[v,time(),time()==='night'?'dark':'',talk?'m-'+talk.mood:'',hub()?'hub':'',...['going','paused','reading','spreading'].filter(c=>document.body.classList.contains(c))].join(' ');const s=SKY[time()];document.body.style.setProperty('--top',s.top);document.body.style.setProperty('--low',s.low);document.documentElement.style.setProperty('--sky',s.low);
 $('allow').hidden=!Link.below||!S.in||S.allowed;document.documentElement.classList.toggle('asks',!$('allow').hidden)};
/* the sizes the talk picture gives the words: set before anything is measured */
const stage=()=>{dress();F=frame();const c=document.body.classList;c.toggle('tight',F.tight);c.toggle('wide',F.wide);for(const [k,n] of [['--by',F.by],['--hd',F.top],['--at',F.over],['--under',F.under]])$('scene').parentElement.style.setProperty(k,n+'px')};
const art=()=>{const v=view;if(v==='talk')stage();else{dress();drawn=roomK()}
 const h=v==='mine'?Room('mine',roomO()):v==='room'?Room(at,roomO()):TalkScene(at,{set:at==='hall'?HUBS[S.env].set:'',who:who(at),mood:talk.mood,time:time(),season:seasonNow(),lamp:lamp(),box:F.box});/* set before the picture goes in, or all of it would be looked at twice */document.body.style.setProperty('--aw',v==='talk'?F.W+'px':'100vw');$('art').innerHTML=h;$('art').style.width=v==='talk'?F.W+'px':'';if(v==='talk')Table.mount(who(at),talk.visit);else Table.off();sky();
 Travel.later(sides,corner);
 if(talk&&['busy','wait'].includes(talk.phase))mull();else if(Think.on&&Think.kind!=='quiet')Think.stop();
 if(Think.on)strike(Think.pose);
 ending()};
/* how light the talk feels, from 0 to 1. The rain on the window follows it slowly */
let under=null;const shown01=()=>parseFloat(getComputedStyle($('scene')).getPropertyValue('--light'))||0;
const sky=()=>{const e=$('scene');if(talk!==under){under=talk;e.classList.remove('cheer');const l=''+(talk?.light||0);if(e.style.getPropertyValue('--light')!==l){e.classList.add('now');e.style.setProperty('--light',l);void shown01();e.classList.remove('now')}}else if(talk)e.style.setProperty('--light',talk.light)};
const lighten=m=>{if(talk)talk.light=Math.min(1,Math.max(0,talk.light+({smile:.3,calm:.15,care:-.1}[m]||0)))};
let cheers=0;const cheer=()=>{if(calm)return;const c=$('scene').classList;clearTimeout(cheers);c.remove('cheer');void $('scene').offsetWidth;c.add('cheer');setTimeout(()=>{if(c.contains('cheer'))Sound.fx('clink')},1050);cheers=setTimeout(()=>c.remove('cheer'),5600)};
/* words arrive a letter at a time, with a breath after each sentence. The room for them is there from the start, so nothing jumps */
const ending=()=>refold();
const ink=(els,ms,tick,done)=>{els=els.filter(Boolean);const l=els.map(e=>{const c=[...e.textContent];e.innerHTML='<em class="ink"></em><em class="ink off"></em>';e.lastChild.textContent=c.join('');return [e,c]}),end=()=>{if(!on)return;on=false;clearInterval(t);l.forEach(([e,c])=>e.textContent=c.join(''));done?.()};
 let on=true,i=0,n=0,due=performance.now();
 const t=setInterval(()=>{if(!l[i]?.[0].isConnected)return end();const now=performance.now();let c='',moved=false;while(due<=now&&l[i]){const [e,cs]=l[i];if(n>=cs.length){i++;n=0;if(!e.closest('.says'))due+=ms*6;continue}c=cs[n++];moved=true;due+=ms*(/[.?!]/.test(c)&&n<cs.length?8:c===','?4:1);if(n>=cs.length||due>now){e.firstChild.textContent=cs.slice(0,n).join('');e.lastChild.textContent=cs.slice(n).join('')}}
  if(!l[i])return end();if(moved){const x=l[i][0].firstChild,e=x.closest('.says')||l[i][0];if(e.scrollHeight>e.clientHeight+2)e.scrollTop=Math.max(e.scrollTop,x.offsetTop-e.offsetTop+x.offsetHeight-e.clientHeight+4);tick?.(c)}},28);
 if(calm)end();return {end,get on(){return on}}};
const pace=(n,most=38)=>Math.max(8,Math.min(most,5600/n));
let pen=null,lastBlip=0;
const lips=()=>$('scene').classList.toggle('talking',!!pen?.on||Voice.on);
const settle=()=>{lips();$('scene').classList.remove('typing');ending()};
const aloud=()=>Sound.live&&Voice.can();
/* one stretch of words: written a letter at a time, and read out or murmured if the sound is on */
const utter=(els,words,w,silent)=>{let blip=Sound.on;pen?.end();pen=null;Voice.stop();$('scene').classList.remove('typing');if(silent)return lips();
 if(aloud()){blip=false;Voice.say(words,w,{fail:()=>{blip=true;lips()},end:lips})}
 if(calm)return lips();$('scene').classList.add('typing');
 pen=ink(els,pace(words.length,Voice.on?52:38),c=>{const n=performance.now();if(blip&&/[a-z0-9]/i.test(c)&&n-lastBlip>85){lastBlip=n;Sound.mutter(Voice.note(w),c)}},settle);lips()};
/* A long answer comes in parts, each filling the bubble, cut between thoughts. It moves on by itself at reading pace. A tap moves on sooner,
   a tap on the left (or a swipe) goes back, the dots by the name show where you are, and the bubble looks like a small stack while there is more */
let turn=null;
const more=()=>!!turn&&!turn.seen;
const fold=()=>{const T=turn,b=$('bubble'),{L}=T,n=L.s.length,e=b.querySelector('.says');T.parts=[[0,n]];b.classList.remove('parts');e.style.minHeight='';
 const max=view==='talk'?parseFloat(getComputedStyle(e).maxHeight)||1e4:1e4;b.classList.remove('few','high');T.key=[$('scene').clientWidth,max,getComputedStyle(e).fontSize].join();if(view!=='talk')return;
 const size=(a,z)=>{e.innerHTML=paint(L,...trim(a,z));return e.scrollHeight},trim=(a,z)=>{while(a<z&&/\s/.test(L.s[a]))a++;while(z>a&&/\s/.test(L.s[z-1]))z--;return [a,z]},fits=(a,z)=>size(a,z)<=max+1;
 e.style.maxHeight='none';if(!fits(0,n)){b.classList.add('parts');const at=[...cuts(L),[n,2]];
  const go=most=>{const l=[];let a=0;while(a<n){const ok=at.filter(([i])=>i>a&&i-a<=most&&fits(a,i));let z=ok.at(-1)?.[0];if(z&&z<n){const p=ok.findLast(([i,k])=>k===2&&i-a>(z-a)*.5);if(p)z=p[0]}
    /* one sentence that is too long by itself: cut after a comma, or between words */
    if(!z){const far=at.find(([i])=>i>a)[0],w=stops(L.s,a,far);let lo=0,hi=w.length;while(lo<hi){const m=lo+hi+1>>1;fits(a,w[m-1])?lo=m:hi=m-1}const k=w.slice(0,lo),c=k.findLast(i=>/[,;:—–]\s+$|[，、；：]$/.test(L.s.slice(a,i))&&i-a>(k.at(-1)-a)*.45);z=c||k.at(-1)||far}
    l.push(trim(a,z));a=z}return l};
  /* even parts read better than full ones with a crumb at the end */
  const l=go(1e9),even=[1,1.12,1.25,1.4,1.6].map(k=>go(n/l.length*k)).find(x=>x.length<=l.length);T.parts=even||l}
 e.style.maxHeight=''};
/* if it doesn't fit, the picture makes a little more room for words before it is cut up */
const lay=()=>{if(view!=='talk')return fold();const was=!!talk.long;talk.long=false;stage();fold();if(turn.parts.length>1){talk.long=true;stage();fold()}if(was!==talk.long)queueMicrotask(()=>{if(view==='talk'&&!busy)art()})};
const page=(i,quick)=>{const T=turn,b=$('bubble'),e=b.querySelector('.says'),n=T.parts.length,[a,z]=T.parts[T.i=Math.max(0,Math.min(n-1,i))],w=T.L.s.slice(a,z),now=performance.now();e.innerHTML=paint(T.L,a,z);e.scrollTop=0;
 /* each part gets a bubble its own size, off the hair whenever the words leave room for that */b.classList.toggle('few',n>1&&w.length<90);b.classList.remove('high');b.classList.toggle('high',view==='talk'&&F.by-2-b.offsetHeight>=F.top);
 b.classList.toggle('on1',n-T.i===2);b.classList.toggle('on2',n-T.i>2);const pips=b.querySelector('.pips');if(pips)pips.innerHTML=n>1?T.parts.map((_,k)=>`<u${k===T.i?' class="at"':''}></u>`).join(''):'';
 T.due=now+Math.max(2200,900+w.length*58);T.cap=now+8e3+w.length*130;if(T.i===n-1&&!T.idle)T.seen=true;
 if(!quick)utter([...e.children],w,T.who,T.mute)};
const refold=()=>{const T=turn,b=$('bubble'),e=b.querySelector('.says');if(!T||!e||b.classList.contains('mull')||b.classList.contains('muse'))return;const max=view==='talk'?parseFloat(getComputedStyle(e).maxHeight)||1e4:1e4;if(T.key===[$('scene').clientWidth,max,getComputedStyle(e).fontSize].join())return;
 const [a]=T.parts[T.i],last=T.i===T.parts.length-1,young=performance.now()-T.born<700,typing=pen?.on,was=pen;if(pen?.on&&!young){pen=null;was.end()}lay();/* it had all been said: stay at the end, where the question is. If not, carry on from the same place */const end=last&&T.seen&&(a||!typing&&!young);T.seen=false;page(end?1e3:Math.max(0,T.parts.findIndex(p=>p[1]>a)),!young)};
setInterval(()=>{const T=turn,n=performance.now();if(!T||T.seen||T.idle)return;if(document.hidden||Feed.away||$('card').open||Table.on||Table.spread){T.due+=120;return}if(pen?.on){T.due=Math.max(T.due,n+700);return}if(Voice.on&&n<T.cap){T.due=n+600;return}if(n>=T.due)page(T.i+1)},120);
const leaf=d=>{const T=turn;if(!T||T.parts.length<2)return;const to=T.i+d;if(to<0||to>=T.parts.length)return;page(to);if(d<0)T.due+=1500};
const shell=(L,w)=>{const b=$('bubble');b.className=(L.s.length>170?'long':'')+(w?'':' notice');b.innerHTML=(w?`<b>${esc(nm(w))}<i class="pips" aria-hidden="true"></i></b>`:'')+'<span class="says"></span>'};
/* w is who is speaking. Without one it is the game itself, in small plain print: never a stand-in for a character */
const speak=(t,w,raw)=>{line=raw?t:say(t);const L=look(line),b=$('bubble');Think.stop();clearTimeout(priorT);pen?.end();pen=null;Voice.stop();mulled='';if(view==='talk')stage();
 b.hidden=!t;shell(L,w);
 turn={talk,L,who:w||'robot',i:0,seen:false,born:performance.now(),mute:busy||!S.in||Link.poster||!w,idle:busy||!S.in||Link.poster};lay();void b.offsetWidth;b.classList.add('say');if(!busy)$('live').textContent=L.s;page(0);ending();if(w)prior=turn};
/* what they said before a notice comes back with a tap on it, and by itself after a short one */
let prior=null,priorT=0;
const notice=(t,short)=>{const T=prior?.talk===talk&&talk?prior:null;speak(t,'',true);prior=T;if(short&&T)priorT=setTimeout(recall,5500)};
const recall=()=>{const T=prior,b=$('bubble');if(!T||T.talk!==talk||!b.classList.contains('notice')||!idle())return;turn=T;shell(T.L,T.who);b.classList.add('say');fold();page(T.i,true)};
/* while they think, you can see it over their head */
let mulled='',mullPen=null;
const mull=()=>{const w=who(at),t=`${nm(w)} is thinking`;if(t===mulled)return;const b=$('bubble');mulled=t;turn=null;pen?.end();pen=null;Voice.stop();$('scene').classList.remove('typing','talking');$('live').textContent=t;b.hidden=false;b.className='mull say';b.innerHTML=`<span class="mt">${esc(t)}</span><i class="dot3"><u></u><u></u><u></u></i>`;mullPen=ink([b.firstChild],24)};
/* or they say so. Not kept anywhere: it is only the sound of somebody thinking */
const muse=t=>{if(talk?.phase!=='wait')return;const b=$('bubble'),w=who(at);mull();b.className='muse say';b.innerHTML=`<b>${esc(nm(w))}</b><span class="says"><em>${esc(t)}</em></span><i class="dot3"><u></u><u></u><u></u></i>`;$('live').textContent=`${nm(w)} is thinking. ${t}`;utter([b.querySelector('em')],t,w)};
/* what they do while they think. The names of the poses are in think.js */
let nib=0;
const strike=p=>{const e=$('scene');clearInterval(nib);if(view==='talk')Table.pose(p,Think.kind==='grave');if(!p||view!=='talk')return Portrait.pose(e,0,'');e.classList.toggle('grave',Think.kind==='grave');Portrait.pose(e,who(at),p);
 if(p==='write'||p==='cross-out'){Sound.fx(p==='write'?'pencil':'strike');if(p==='write')nib=setInterval(()=>{if(Math.random()<.8)Sound.fx('pencil')},330)}};
const HOOKS={pose:strike,say:muse};
/* how much thought does this need? Known the moment a tap goes to Claude: from the words, the topic and how the talk has been */
const HEAVY=/\b(di(e|ed|es|vorc\w*)|death|dying|grie\w+|lonely|alone|afraid|scared|asham\w+|guilt\w*|sick|ill|illness|cancer|hate|lost|lose|leav(e|ing)|left|over|cr(y|ied|ying)|worr\w+|hurt\w*|wrong|broke|never|can.t|cannot|anymore|baby|depress\w*|anxi\w+)\b/i;
const depth=t=>{if(SERIOUS.test(t)||t===P(at).help||talk.said.slice(-4).some(x=>SERIOUS.test(x)))return 'grave';
 const n=(TENDER.includes(at)?2:0)+(HEAVY.test(t)?1:0)+(t.length>44?1:0)+(t===THINK?1:0)+(talk.mood==='care'?1:0)-(talk.mood==='smile'?2:0)-(talk.light>.6?1:0)-(/^(Nothing new|Not yet)$/.test(t)?2:0);return n>=2?'deep':'light'};
const btn=(a,t,c='b')=>`<button class="${c}" data-a="${a}">${esc(say(t))}</button>`;
const foot=t=>t?`<p class="foot">${t}</p>`:Link.on||Link.wait?'':'<p class="foot">Not connected to Claude here.</p>';
const dots=()=>`<nav class="dots" aria-label="Places">${SPOTS.map((k,i)=>`<button data-a="spot:${i}" aria-label="${esc(i?HUBS[k].name:'My room')}" ${i===spot()?'aria-current="true"':''}>${i?'<i></i>':'<svg width="20" height="19" viewBox="0 0 20 19" aria-hidden="true"><path d="M2 9L10 2L18 9M4.500 8V17H15.500V8" fill="currentColor" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>'}</button>`).join('')}</nav>`;
const bell=()=>{$('sound').classList.toggle('off',!Sound.on);$('sound').setAttribute('aria-pressed',Sound.on)};
/* a new device has the books now. Only worth a word if it wasn't the player */
const NEWS=()=>Safe.news?`<p class="foot">Your books were opened on another device on ${new Date(Safe.news.t).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}. Was that you?</p><div class="row">${btn('wasme','Yes, that was me')}${btn('lockup','No, lock them')}</div>`:'';
const has1=()=>Object.values(S.people).some(p=>p.id!=='me'||p.name||p.own.length);
/* every place has its own quiet sound, and the rooms and talks behind its door keep it (ambient.js) */
const front=id=>{while(P(id).up&&P(id).up!=='hall')id=P(id).up;return id==='hall'?S.env:id},air=()=>Ambient.go(view==='mine'?'mine':front(at),view==='talk');
const panel=()=>{let h='';air();if(view==='talk')talkPanel();else $('panel').dataset.k='';
 if(view==='room'){
  h=(at==='hall'?dots():'')+`<div class="row">${btn('talk','Sit and talk','b go big')}</div>`+(hint&&at==='hall'?'<p class="foot hint">Tap a door, or swipe to look around.</p>':foot(''))}
 if(view==='mine')h=dots()+(S.pages.length?'':`<p class="foot">When you talk about something, it gets its own notebook here.${has1()||!Link.on||S.wiped?'':' Had some before? Open the game in an earlier chat and they come back.'}</p>`)+NEWS()+(S.pages.length||S.them||has1()?'<button class="foot plain" data-a="empty"><u>Empty everything</u></button>':'');
 if(view!=='talk'){clearInterval(beat);$('panel').innerHTML=h;$('panel').scrollTop=0}
 $('title').textContent=view==='mine'?'My room':view==='talk'&&P(at).q?P(at).name:placeName();
 $('back').hidden=view==='room'&&at==='hall';bell()};
/* the buttons are drawn first in a room, so the room knows how much space is left */
const draw=()=>{if(view==='talk'){art();panel()}else{dress();panel();art()}welcome();if(view==='room'){Stroll.ready(who(at));Table.warm()}if(talk){if(idle())keepIt();keepLive()}else if(Link.on&&S.live?.code===Link.code)S.live=null;save();share()};
/* what the player might say next. They rise out of Claude's own text box, because that is where talking happens */
const THINK='What do you think?';
/* First come things the player might say, in their own words: a tap on one goes to Claude. After that they are Claude's own suggestions. If there are none, there is always a question to ask it */
const thoughts=()=>{const l=ideas();/* "Try again" stays in sight, nearest the text box */return talk.again&&idle()?[...l.slice(0,Math.max(1,F.rows-1)),['again','Try again']]:l};
const ideas=()=>{const p=P(at),k=talk.phase;
 if(k==='ask'||k==='open'){if(talk.choices.length)return talk.choices.map((c,i)=>['pick:'+i,c.say]);const m=p.q&&S.mem[at],step=m?.step&&!m.tried?m.step:'';
  return [...talk.back?step&&talk.about?[['tried','I tried it'],['go:n0','Not yet']]:[['go:n1','There’s news'],['go:n2','Nothing new']]:step?[['tried',step.length>38?'I tried the small thing':`I tried it: “${step}”`]]:[],...(p.a||[]).map((t,i)=>['go:s'+i,t]),...p.help?[['go:h',p.help]]:[],...k==='open'?[['go:n3','I don’t know where to start']]:[]].filter(x=>!talk.log.some(l=>l[0]==='me'&&l[1]===x[1]))}
 return k==='claude'?talk.choices.length?talk.choices.map((c,i)=>['pick:'+i,c.say]):talk.again?[]:[['think',THINK]]:[]};
/* One beat. After the last word the game waits one, then the thoughts rise one at a time: the longer a thought is, the longer until the next */
const BEAT=900,REST=BEAT*7,read=t=>BEAT*Math.max(1,Math.min(3,say(t).length/20));
let beat=0,zig=0,handled=0;
const low=b=>b.scrollHeight-b.clientHeight-b.scrollTop<8;
const edges=()=>{const b=$('th');if(!b)return;b.classList.toggle('more',b.scrollHeight>b.clientHeight+2);b.classList.toggle('hid',b.scrollTop>3);b.classList.toggle('up',!low(b))};
/* a thought rises at the bottom and the older ones slide up. When all have been shown, the oldest comes round again, so scrolling back shows each one once */
const float=([a,t],left=-1)=>{const box=$('th');if(!box)return;const all=[...box.querySelectorAll('.t:not(.gone)')],y=e=>e.offsetTop-box.scrollTop,/* where they are now, before the room kept for this one goes: without it the others would seem to have moved */was=new Map(all.map(e=>[e,y(e)])),old=all.find(e=>e.dataset.a===a);let ghost;box.querySelector('.spare')?.remove();
 if(old){if(!calm&&was.get(old)+old.offsetHeight>0){ghost=old.cloneNode(true);ghost.classList.add('gone');ghost.tabIndex=-1;ghost.setAttribute('aria-hidden','true');ghost.style.left=old.offsetLeft+'px';ghost.style.width=old.offsetWidth+'px'}old.remove()}
 const b=document.createElement('button');b.className='t';b.dataset.a=a;b.dataset.r=zig++%4;b.innerHTML=`<span>${esc(say(t))}</span><i></i>`;box.append(b);
  /* the first ones go straight to their own place, with room kept for those still to come, so none of them moves again */if(left>0){const s=document.createElement('i'),g=parseFloat(getComputedStyle(box).rowGap)||0;s.className='spare';s.style.height=left*(b.offsetHeight+g)-g+'px';box.append(s);b.style.setProperty('--up',56+left*(b.offsetHeight+g)+'px')}if(left<0)b.classList.add('late');/* only a finger needs the snapping. Left on, it would pull the list back to the last one */box.style.scrollSnapType='none';/* down to its own place, not to the very end: on its way up a thought hangs lower than that, and everything would jump */const z=box.lastElementChild;box.scrollTop=z.offsetTop+z.offsetHeight+parseFloat(getComputedStyle(box).paddingBottom)-box.clientHeight;
 if(ghost){ghost.style.top=was.get(old)+box.scrollTop+'px';box.append(ghost);setTimeout(()=>ghost.remove(),450)}
 if(!calm)all.forEach(e=>{const d=e.isConnected?was.get(e)-y(e):0;if(d)e.animate({translate:[`0 ${d}px`,'0 0']},{duration:950,/* hardly any way at first: a finger already on its way still gets the one it was going for */easing:'cubic-bezier(.65,0,.3,1)'})});edges()};
/* a finger on the screen holds everything still, and a tap means the thought that was under it when it came down */
let press=null,aim=null,froze=[];const touching=()=>!!press?.isConnected,letGo=()=>{press=null;froze.splice(0).forEach(a=>{if(a.playState==='paused')a.play()})};
document.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;letGo();press=e.target;const box=$('th');aim={t:e.target.closest?.('.t'),had:new Set(box?.children),mouse:e.pointerType==='mouse'};if(!box||view!=='talk')return;handled=performance.now();froze=box.getAnimations({subtree:true}).filter(a=>a.playState==='running');froze.forEach(a=>a.pause())},true);
for(const k of ['pointerup','pointercancel','touchend','touchcancel'])document.addEventListener(k,e=>{if(e.isPrimary===false||e.touches?.length)return;letGo();if(/cancel/.test(k))aim=null;else{const now=aim;setTimeout(()=>{if(aim===now)aim=null},1500)}},true);
const aimed=e=>{const b=e.target.closest('[data-a]');if(!e.isTrusted||!e.detail||!aim)return b;if(aim.t)return aim.mouse&&b!==aim.t?null:aim.t.isConnected?aim.t:/* put up afresh while the finger was down: it still counts if it is still something to say */view==='talk'&&thoughts().some(([a,t])=>a===aim.t.dataset.a&&say(t)===aim.t.textContent)?aim.t:null;return b?.classList.contains('t')&&!aim.had.has(b)?null:b};
const talkPanel=()=>{const el=$('panel'),k=talk.phase,w=who(at),n=nm(w),l=thoughts(),key=[k,at,F.rows,talk.log.length,S.typed<3,Link.on,!!Link.keys,l.map(x=>x[1]).join('|')].join('~');if(el.dataset.k===key)return;el.dataset.k=key;clearInterval(beat);
 if(k==='busy'||k==='wait'){el.innerHTML=`<div id="tail" class="in">${trail}</div>`;return}
 el.innerHTML=`<div id="th" style="--rows:${F.rows};--pitch:${F.pitch}px"></div><div id="tail">${trail}${Link.on?S.typed<3?'<button data-a="below" aria-label="Type or talk in Claude’s text box, just below">or say it your own way<svg width="13" height="15" viewBox="0 0 13 15" aria-hidden="true"><path d="M6.500 1.500V13M1.500 8.500L6.500 13.500L11.500 8.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'':Link.wait?'':'<span>Not connected to Claude here</span>'}<span class="heard">${esc(cap(n))} is listening<i class="dot3"><u></u><u></u><u></u></i></span></div>`;
 const box=$('th'),tail=$('tail'),end=performance.now()+3e4+(turn?.L.s.length||0)*90,fits=Math.min(F.rows,l.length);let i=0,own=!tail.querySelector('button'),next=performance.now()+BEAT;zig=0;
 box.addEventListener('scroll',edges,{passive:true});let fy=0;for(const n of ['pointerdown','touchmove','wheel'])box.addEventListener(n,e=>{handled=performance.now();const y=e.touches?e.touches[0].clientY:e.clientY;if(n==='pointerdown')fy=y;/* only for a real scroll: a mere tap would pull the list up a row, and then they never take turns again */else if(n==='wheel'||Math.abs(y-fy)>8)box.style.scrollSnapType=''},{passive:true});
 /* leave them be while the player is reading, scrolling or typing */
 const free=t=>low(box)&&t-handled>4000&&!document.body.classList.contains('hearing')&&!box.matches(':focus-within')&&!(matchMedia('(hover:hover)').matches&&box.matches(':hover'));
 beat=setInterval(()=>{const t=performance.now();if(el.dataset.k!==key)return clearInterval(beat);
  /* never while words are being written or read out, or while the keyboard is up. A voice that forgets to say it has finished can't hold them back for ever */
  if(busy||pen?.on||more()||Link.keys||Table.held||Voice.on&&t<end){next=t+BEAT;return}
  if(touching()){next=Math.max(next,t+BEAT);return}
  if(t<next||document.hidden||Feed.away)return;
  if(i<fits){float(l[i],fits-i-1);next=t+read(l[i++][1])}
  else if(!own){own=true;tail.classList.add('own');next=t+REST}
  else if(l.length<=fits||calm&&i>=l.length)clearInterval(beat);
  else if(free(t)){const x=l[i++%l.length];float(x);next=t+REST+read(x[1])}},100)};
const trail='<i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i>';
/* the little door in the corner always shows where it leads */
const DOOR=()=>view==='talk'?P(at).q?P(at).up:at:view==='mine'?'hall':view!=='room'?'hall':P(at).up||'hall';
let shown='';const corner=()=>{const d=DOOR(),key=[d,S.env,time(),who(d)].join();if(shown===key)return;shown=key;const n=d==='hall'?HUBS[S.env].name:P(d).name;
 $('back').setAttribute('aria-label','Back to '+n);$('back').innerHTML=`<svg width="42" height="52" viewBox="0 0 42 52" aria-hidden="true"><rect x="2" y="2" width="38" height="49" rx="4" fill="#7c4a33" ${ST}/><svg x="7" y="7" width="28" height="44" inert>${Room(d,{who:who(d),scene:d==='hall'?S.env:'',time:time(),season:seasonNow(),open:1,px:1}).replace(/viewBox="[^"]*"/,'viewBox="120 300 180 283" preserveAspectRatio="xMidYMid slice"').replace(/ (data-[a-z]+|tabindex|role|aria-label)="[^"]*"/g,'')}</svg><g class="leaf0"><path d="M7 7H35V51H7Z" fill="${P(d).color||'#f0b93a'}" ${ST}/><path d="M13 14H29V26H13ZM13 32H29V44H13Z" fill="none" stroke="${INK}" stroke-width="1.800"/><circle cx="31" cy="29.500" r="2" fill="${INK}"/></g><path d="M7 51V7H35V51" fill="none" stroke="${INK}" stroke-width="2.600"/></svg>`};
const sheet=g=>`<article class="sheet"><h2>${esc(P(g.at).q?P(g.at).name:'Just talking')}</h2>${g.said.map(t=>`<p>${esc(t)}</p>`).join('')}${(g.asides||[]).map(t=>`<p class="aside">${esc(t)}</p>`).join('')}${g.step?`<p>To try: ${esc(g.step)}${g.tried?' (I did it)':''}</p>`:''}<small>With ${esc(nm(g.who))}, ${day(g.t)}</small><button class="b" data-tear="${g.t}">Tear out</button></article>`;

/* ---- moving around ---- */
const show=async(fromDoor,soft)=>{draw();if(calm){if(fromDoor||soft)await $('art').animate([{opacity:.2},{opacity:1}],180).finished}else await $('art').animate([{transform:`scale(${fromDoor?.86:1.1})`,opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'}).finished};
/* The last door is walked through together (stroll.js). via is the door to use when it isn't the topic's own: the one who waited in the hall takes you straight there */
const go=async(id,via)=>{const p=P(id),host=who(at),two=!!(p.q||via);if(busy)return;
 if(p.soon){const d=$('art').querySelector(`[data-door="${id}"]`);notice(`${p.name} isn’t open yet.`);if(d){Sound.fx('knock');if(!calm)Doors.rattle(d)}return}
 busy=true;told();unpeek();clearTimeout(welcome.t);if(Table.on||Table.spread)Table.snap();const from=at,enter=()=>{opened='';at=id;two?sit():(view='room',talk=null,speak(p.say,who(id)))};
 if(calm||two&&(host!==who(id)||!Stroll.ok())){enter();busy=false;speak(line,who(at),true);return show(true)}
 Ambient.go(front(id),!!two);const n=S.walks++,quick=walked.has(id);walked.add(id);
 const size=sizeNow(),ready=()=>Travel.softly(draw);
 try{await(two?Stroll.go({id:via||id,who:host,long:!quick,fx:Sound.fx,enter,draw:ready}):Travel.go({room:from,id,trick:n,quick,fx:Sound.fx,enter,ready:prepare,draw}))}catch(e){console.error(e);if(at!==id)enter();draw()}
 busy=false;landed=performance.now();if(size!==sizeNow()){art();panel()}speak(line,who(at),true);welcome();if(talk)share()};
/* the next room is made one frame before it is drawn */
const prepare=()=>{dress();panel();Travel.keep(at,roomO())};
const sizeNow=()=>innerWidth+'x'+innerHeight;
const walked=new Set();
/* a tap that hurried the walk along must not also press whatever is waiting in the next room, and nor must the second half of a
   double tap. Any other tap counts from the moment you arrive */
let pressed=0,before=0,landed=0;document.addEventListener('pointerdown',e=>{before=pressed;pressed=e.timeStamp},true);
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail&&(pressed<landed||before&&before<landed&&pressed-before<300)){e.preventDefault();e.stopPropagation()}},true);
const room=async(id,t)=>{if(talk&&mine())guest=null;const from=at,sat=view==='talk',two=sat&&P(from).q&&who(from)===who(id)&&Stroll.ok(),pic=two&&Stroll.picture(),size=sizeNow(),was=sat||P(at).up?$('art').firstElementChild:null,walk=!calm&&P(id).doors?.includes(from);if(walk)busy=true;opened='';at=id;view='room';talk=null;speak(t||hello1(),who(id));if(!walk)return show(false,sat);const a=was?.getBoundingClientRect();if(!two&&!was)Travel.softly(draw);document.body.classList.add('going');try{await(two?Stroll.back({id:from,who:who(id),from:pic,fx:Sound.fx,ready:prepare,draw:()=>Travel.softly(draw)}):was&&Travel.back({room:id,id:from,was,at:a,ready:prepare,draw}))}catch(e){console.error(e)}finally{busy=false;landed=performance.now();document.body.classList.remove('going');if(size!==sizeNow()){art();panel()}speak(line,who(id),true);welcome(260)}};
/* swiping sideways */
const land=i=>{opened='';if(i)S.env=SPOTS[i];view=i?'room':'mine';at='hall';if(i)speak(hello1(),who(at));else notice(S.pages.length?'This one’s all yours. Tap a notebook to look back.':'This one’s all yours. Your notebooks will live here.');draw()};
const setX=x=>{if(x)unpeek();$('scene').style.setProperty('--x',x+'px');$('scene').classList.toggle('pulled',!!x)};
const slide=async(to,x=0)=>{const i=spot(),d=Math.sign(to-i);if(busy||!hub())return;S.nudged=true;
 const small=document.body.classList.contains('roomy'),side=$('sides').querySelector(`[data-d="${d}"]`),t={duration:calm?1:260,easing:'cubic-bezier(.2,.75,.3,1)',fill:'forwards'},look=(px,k)=>({transform:`translateX(${px}px) scale(${small?1-.2*k:1})`,opacity:small?1-.5*k:1});
 if(!d||!side){const a=[$('art'),...$('sides').children].map(e=>{const n=+e.dataset.d||0;return e.animate([look(n*stepW+x,n?1:0),look(n*stepW,n?1:0)],t)});setX(0);await Promise.all(a.map(z=>z.finished));a.forEach(z=>z.cancel());if(!busy)peekSoon(300);return}
 busy=true;told();unpeek();Sound.fx('whoosh');Ambient.go(SPOTS[to],false);$('bubble').style.opacity=0;
 if(Math.abs(to-i)>1)side.innerHTML=pane(to);
 const a=[$('art').animate([look(x,0),look(-d*stepW,1)],t),side.animate([look(d*stepW+x,1),look(0,0)],t)],o=$('sides').querySelector(`[data-d="${-d}"]`);if(o)a.push(o.animate([look(-d*stepW+x,1),{...look(-2*d*stepW,1),opacity:0}],t));
 await Promise.all(a.map(z=>z.finished));setX(0);busy=false;Travel.softly(()=>land(to));a[0].cancel();$('bubble').style.opacity=''};
const back=()=>{if(busy)return;if(Table.on||Table.spread)return Table.close();const b=$('back');b.classList.add('op');setTimeout(()=>b.classList.remove('op'),700);
 if(view==='talk'){keepIt();return leave()}if(view==='mine')return slide(SPOTS.indexOf(S.env));if(view!=='room')return room('hall');room(P(at).up||'hall')};

/* ---- talking ---- */
const blank=()=>{const t=Date.now();return {phase:'ask',mood:'calm',said:[],log:[],unsent:[],choices:[],asides:[],again:'',light:0,hello:'',sign:'',page:t,visit:t}};
/* one line from an earlier talk somewhere else, for Claude to bring up if it fits. Anyone may know anything, but the front hall is on show, so nothing private there */
const earlier=()=>{const g=S.pages.findLast(g=>g.at!==at&&!g.told&&Date.now()-g.t>108e5&&Date.now()-g.t<60*864e5&&!(at==='hall'&&shy(g.at))&&g.said.some(t=>!CHECK.includes(t)));if(!g)return '';g.told=true;const t=g.said.find(t=>!CHECK.includes(t));return `${P(g.at).name}, with ${nm(g.who)}: "${t.length>90?t.slice(0,88).trimEnd()+'…':t}"`};
/* coming back to a topic. Claude may have left a hello for this visit, used once */
const hello2=()=>{const l=S.pages.filter(p=>p.at===at&&p.hello&&p.who===who(at)),g=l.at(-1);if(!g||g.t>=born&&Date.now()-g.t<36e5)return '';const h=Date.now()-g.t<60*DAY?g.hello:'';l.forEach(p=>delete p.hello);return h};
/* does the hello ask about the small step? Then the answers are about the step too */
const akin=(a,b)=>{const w=t=>t.toLowerCase().match(/\p{L}{4,}/gu)||[],l=w(a);return w(b).some(x=>l.includes(x))};
/* The first words: Claude's hello from last time, or what it wrote as the game opened, or else the question on the door */
const sit=()=>{view='talk';told();const p=P(at),m=p.q&&S.mem[at],h=hello2(),o=S.starts?.openings.find(x=>x.room===at);talk=blank();talk.phase=p.q?'ask':'open';talk.before=earlier();talk.bring=Math.random()<.6?Books.bring(S,at):'';
 if(h){talk.back=true;talk.about=!!m?.step&&!m.tried&&akin(h,m.step);return tell(h)}
 if(o){S.starts.openings=S.starts.openings.filter(x=>x!==o);talk.choices=o.choices;return tell(o.text,true)}
 tell(p.q||OPEN)};
const OPEN='You don’t need a door to talk. What’s going on?';
const tell=(t,raw)=>{speak(raw?tidy(t):t,who(at),raw);talk.log.push(['them',raw?clean(t):plain(say(t))])};
/* Claude wrote the answer to this one ahead of time: a breath, and then it is said. Nothing is sent, and Claude is told quietly */
const hear=async c=>{const ids=about1(c.say,c.who);busy=true;talk.log.push(['me',c.say]);talk.said.push(c.say);talk.unsent.push(c.say);learn(c.say);talk.again='';talk.phase='busy';talk.mood='write';draw();Table.reach(ids);await wait(1500);
 talk.mood=c.mood||'care';lighten(talk.mood);talk.phase='claude';talk.choices=c.next||[];busy=false;tell(c.reply,true);if(c.keep&&ids.length===1)keepLine({who:ids[0],story:c.keep});draw()};
/* whose books does this belong in? A tap says so at once, because Claude marked it or a name is in it. Typed words are only known when the answer comes */
const about1=(t,w)=>{const p=w&&(Books.real(S,w)||Books.same(S,w));return [...new Set([...w==='me'?['me']:p?[p.id]:[],...Books.spot(S,t)])].slice(0,2)};
/* lines for the books, as Claude wrote them */
const keepLine=e=>Table.take(Books.apply(S,[e],{wing:wing(at)||''}));
/* the host's own line about it goes straight into the notebook */
const jot=t=>{talk.asides=[...talk.asides,say(t)].slice(-5)};
const CHECK={includes:t=>/^(I tried (it|the small thing)|A bit better$|About the same$)/.test(t)},topic=()=>talk.said.find(t=>!CHECK.includes(t));
const mine=()=>S.pages.find(p=>p.t===talk.page);
/* the player's word for their partner, only ever from their own words and only when it is plain: not an ex, not somebody else's */
const learn=t=>{if(at==='exes'||SERIOUS.test(t)||/\b(ex|exes|former|late|first|divorc\w*|separated|widow\w*|died|dead|passed away|left me|broke up|used to be)\b/i.test(t))return;
 const l=[...new Set([...t.matchAll(/(?:(\S+\s+)|^|[^“"‘'\p{L}])my\s+(boyfriend|girlfriend|husband|wife|partner)\b(?!\s*[-–]?\s*(?:at work|in crime|to be|in law))/giu)].filter(m=>!/^(not|never|isn.t|wasn.t|aren.t|no|longer|like|call(s|ed)?)\s/i.test(m[1]||'')).map(m=>m[2].toLowerCase()))];
 if(l.length===1&&(l[0]!=='partner'||!S.them)&&S.them!==l[0]){S.them=l[0];S.themAt=Date.now()}};
/* every talk saves itself, one page a visit, a line at a time. A page has space for this many: after that the first one and the newest stay */
const LINES=30;
const keepIt=()=>{const p=P(at);let g=mine();if(!talk.said.length&&!g)return;if(!g){g={at,who:who(at),t:talk.page};S.pages.push(g)}
 g.said=talk.said.length>LINES?[talk.said[0],...talk.said.slice(1-LINES)]:[...talk.said];g.asides=talk.asides;if(talk.hello)g.hello=talk.hello;if(talk.sign&&tagged(at)&&g.sign!==talk.sign){if(signsNow()[at]?.t!==talk.sign)g.fresh=true;g.sign=talk.sign}if(talk.stepped&&g.step!==talk.stepped){g.step=talk.stepped;g.tried=false}if(p.q){const said=topic()||S.mem[at]?.said||g.said[0];S.mem[at]={said,step:g.step,tried:g.tried,t:g.t}}};
const leave=()=>{const p=P(at);room(p.q?p.up:at)};
const spotAt=(x,y)=>{const a=$('art').getBoundingClientRect();return [a.left+(x-F.x)*F.k,a.top+(y-F.y)*F.k]};

/* ---- cards ---- */
const card=(h,hold)=>{const d=$('card');d.dataset.hold=hold?1:'';d.innerHTML=h+`<div class="row" style="margin-top:14px"><button class="b go" data-close>Close</button></div>`;if(!d.open)d.showModal();d.scrollTop=0};
const book=id=>{const l=S.pages.filter(p=>shelf(p.at)===id||id!=='hall'&&P(p.at).q&&P(p.at).up===id).reverse();if(!l.length)return $('card').close();card(l.map(sheet).join(''))};

const tear=g=>{S.torn[g.t]=Date.now();S.pages=S.pages.filter(p=>p!==g);/* the name leaves the door, even if an older page has it too */if(g.sign)S.pages.forEach(p=>{if(p.at===g.at&&p.sign===g.sign){delete p.sign;delete p.fresh}});if(guest?.t===g.t)guest=null;remem(g.at);S.sent.forEach(x=>{if(g.said.includes(x.text))x.text=''});Sound.fx('page')};
const empty=()=>card(`<h2>Empty everything?</h2><p>This clears every book and notebook, here and in the locked copy on the server. Your other devices empty too, the next time they open. Other games keep their own progress. Your Claude chats stay in Claude.</p><button class="b" data-wipe>Yes, empty it all</button>`);

/* ---- taps ---- */
const SERIOUS=/suicid|kill|hurt(ing)? (me|myself)|self.?harm|end (it all|my life)|(hits?|hitting|beats?|chok\w+|threat\w+|rap\w+|forc\w+) (me|us)|want to die|not safe|scared of|afraid of (him|her|them)|better off (dead|without me)|(don.?t|do not) want to (be here|be alive|live|wake up)|no (point|reason)( in| to)? (living|live|going on|go on)/i;
const ACT={wasme:()=>{Safe.calm();draw()},lockup:async()=>{notice('One moment.');let ok=false;try{ok=await Safe.shut()}catch{}notice(ok?'Locked. Only this device can open your books now, and this chat.':'That didn’t work. Check your connection and try again.');draw()},talk:()=>{const g=at==='hall'&&S.env==='hall'&&guest;if(g){if(g.at!=='hall'){let d=g.at;while(P(d).up!=='hall')d=P(d).up;return go(g.at,d)} S.env=Object.keys(HUBS).find(k=>HUBS[k].who===g.who)||'hall'}sit();show(true)},back,empty,think:()=>sendTo(THINK,true),leave,
 again:()=>retry(),tried:t=>{const m=S.mem[at],g=S.pages.findLast(p=>p.at===at&&p.step===m?.step),k=talk,set=v=>{if(m)m.tried=v;if(g)g.tried=v};if(!Link.on)return sendTo(t);set(true);k.cheer=true;sendTo(t).then(()=>{if(k.again){k.cheer=false;set(false);save()}})},
 below:()=>{const t=$('tail');t.classList.remove('down');void t.offsetWidth;t.classList.add('down');notice('Tap Claude’s text box, just below, and type or talk there.',true)}};
const run=(a,t)=>{if(busy)return;const [k,v]=[a.split(':')[0],a.split(':').slice(1).join(':')];
 if(k==='spot')slide(+v)
/* Claude wrote the answer to each suggestion ahead of time, so a tap plays it at once and sends nothing. Without one, Claude is asked */
 else if(k==='pick'){const c=talk.choices[v];if(!c)return;return c.reply?hear(c):sendTo(c.say,false,c.who)}
 else if(k==='go')sendTo(t,v[0]==='n')
 else ACT[k]?.(t)};
const heart=(x,y)=>{for(let i=0;i<3;i++){const h=document.createElement('div');h.className='heart';h.style.cssText=`left:${x}px;top:${y-14}px;--x:${(i-1)*26}px;animation-delay:${i*.16}s`;h.innerHTML=`<svg viewBox="0 0 24 22"><path d="M12 20C-4 9 4 -2 12 5C20 -2 28 9 12 20Z" fill="#e8674f" stroke="${INK}" stroke-width="2"/></svg>`;document.body.append(h);setTimeout(()=>h.remove(),1900)}};
const touch=(k,el)=>{const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
 if(k==='lamp'){S.lamps[root(view==='mine'?'hall':at)]=!lamp();Sound.fx('lamp');art();save()}
 if(k==='cat'){heart(x,y);Sound.fx('cat')}};
const poke=t=>{if(busy)return;const f=s=>t.closest(s);let e;
 if(e=f('[data-touch]'))touch(e.dataset.touch,e);else if(e=f('[data-door]'))go(e.dataset.door);else if(e=f('[data-sign]'))go(e.dataset.sign);else if(e=f('[data-host]')){if(view==='room')ACT.talk()}
 else if(e=f('[data-book]')){Sound.fx('page');book(e.dataset.book)}};
$('art').addEventListener('click',e=>poke(e.target));
/* a finger or mouse dragging sideways moves the whole row; up and down is left for the page around the game */
{let p=null,moved=false;const sc=$('scene'),over=e=>e.target.closest('#bubble,button');
 sc.addEventListener('pointerdown',e=>{moved=false;if(hub()&&!busy&&e.isPrimary&&!e.button&&!over(e))p={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId}});
 sc.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!moved){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx))return p=null;if(Math.abs(dx)<9)return;moved=true;try{sc.setPointerCapture(p.id)}catch{}}
  p.d=SPOTS[spot()-Math.sign(dx)]?dx:dx*.25;setX(p.d)});
 const end=e=>{if(!p||e.pointerId!==p.id)return;const {x,t,d=0}=p,dx=e.clientX-x,fast=Math.abs(dx)/Math.max(1,e.timeStamp-t)>.45;p=null;if(!moved)return;const to=spot()-Math.sign(dx);slide(e.type==='pointerup'&&SPOTS[to]&&(fast&&Math.abs(dx)>24||Math.abs(dx)>stepW*.2)?to:spot(),d)};
 sc.addEventListener('pointerup',end);sc.addEventListener('pointercancel',end);
 sc.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 let rest=0,sum=0,last=0;sc.addEventListener('wheel',e=>{if(!hub()||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();const n=e.timeStamp;if(n-last>160)sum=0;last=n;if(busy||n<rest)return;sum+=e.deltaX;if(Math.abs(sum)>50){const to=spot()+Math.sign(sum);sum=0;rest=n+650;if(SPOTS[to])slide(to)}},{passive:false});
 $('sides').addEventListener('click',e=>{const d=e.target.closest('.pane');if(d)slide(spot()+ +d.dataset.d)});
 $('peeks').addEventListener('click',e=>{const d=+e.target.dataset.d;if(d)slide(spot()+d)});
 $('prev').addEventListener('click',()=>slide(spot()-1));$('next').addEventListener('click',()=>slide(spot()+1));
 addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&hub()&&!document.querySelector('dialog[open]')&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&SPOTS[spot()+d]){e.preventDefault();slide(spot()+d)}});
 /* open doors lean a little further when a mouse is over them */
 $('art').addEventListener('pointerover',e=>{const g=e.target.closest('[data-door]');if(e.pointerType==='mouse'&&g&&!busy&&!g.contains(e.relatedTarget)&&!P(g.dataset.door).soon)opened&&Doors.swing(g,Doors.WIDE,180)});
 $('art').addEventListener('pointerout',e=>{const g=e.target.closest('[data-door]');if(e.pointerType==='mouse'&&g&&!busy&&!g.contains(e.relatedTarget)&&!P(g.dataset.door).soon)opened&&Doors.swing(g,Doors.OPEN,200)})}
/* anywhere else, dragging to the right goes back through the corner door */
{let p=null;const m=document.querySelector('main'),set=x=>{$('art').style.translate=x?x+'px':'';$('scene').classList.toggle('pulled',!!x);$('back').style.setProperty('--open',Math.min(1,x/110))},home=()=>{const x=parseFloat($('art').style.translate)||0;set(0);$('back').style.removeProperty('--open');if(x&&!calm)$('art').animate([{translate:x+'px'},{translate:'0px'}],{duration:200,easing:'ease-out'})};
 m.addEventListener('pointerdown',e=>{p=e.pointerType!=='mouse'&&e.isPrimary&&!busy&&!hub()&&!Table.on&&!Table.spread&&!e.target.closest('.t,.b,#bubble.parts')?{x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,on:false}:null});
 m.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const x=e.clientX-p.x,y=e.clientY-p.y;if(!p.on){if(Math.abs(y)>12&&Math.abs(y)>Math.abs(x)||x<-12)return p=null;if(x<12)return;p.on=true;try{m.setPointerCapture(p.id)}catch{}}set(Math.max(0,x)*.6)});
 const end=e=>{if(!p||e.pointerId!==p.id)return;const q=p,x=e.clientX-q.x;p=null;if(!q.on)return;stop=e.timeStamp;home();if(e.type==='pointerup'&&(x>90||x>36&&x/(e.timeStamp-q.t)>.5))back()};let stop=0;
 m.addEventListener('pointerup',end);m.addEventListener('pointercancel',end);m.addEventListener('click',e=>{if(e.isTrusted&&e.timeStamp-stop<60){e.stopPropagation();e.preventDefault()}},true)}
/* the first time, the row leans over to show there is more */
const nudge=()=>{if(S.nudged||calm)return;setTimeout(()=>{if(S.nudged||busy||!S.in||!hub()||$('card').open||Link.poster)return;S.nudged=true;save();unpeek();const k=[0,-58,-58,0];[$('art'),...$('sides').children].forEach(e=>{const n=+e.dataset.d||0,r=getComputedStyle(e).transform,b=r==='none'?'':r;e.animate(k.map(x=>({transform:`translateX(${x}px) ${b}`})),{duration:1000,easing:'ease-in-out'})});peekSoon(1500)},1500)};
$('art').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();poke(e.target)}});
/* a list long enough to scroll also lies over the desk. A finger between the thoughts is for the book or the lamp behind them, and
   must not say the nearest thought, which is where a phone moves a tap that lands on nothing. So: what was really under the finger? */
let behind=null;$('panel').addEventListener('pointerdown',e=>{const l=document.elementsFromPoint(e.clientX,e.clientY);behind=l[0]?.id==='th'?l.find(b=>!$('panel').contains(b))?.closest('.hit,[data-touch]'):null},true);
/* a thought that is still growing can slip out from under the finger before it lifts, and then the browser gives the tap to the picture behind it. It is still a tap on that thought */
document.addEventListener('click',e=>{const now=aim;/* one touch, one tap: it can't count again later */setTimeout(()=>{if(aim===now)aim=null});if(e.defaultPrevented||!e.isTrusted||!e.detail||!aim?.t||aim.mouse||$('panel').contains(e.target)||view!=='talk')return;const b=aimed(e);e.stopPropagation();e.preventDefault();if(b)choose(b)},true);
const choose=b=>{if(b.classList.contains('t')&&!busy){if(b.classList.contains('gone'))return;if(b.isConnected)said(b)}run(b.dataset.a,b.textContent)};
$('panel').addEventListener('click',e=>{const u=e.isTrusted&&e.detail?behind:null;behind=null;if(u)return u.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:e.clientX,clientY:e.clientY}));const b=aimed(e);if(b)choose(b)});
/* a tapped thought flies over to whoever is listening */
const said=b=>{if(calm)return;const a=b.getBoundingClientRect(),[x,y]=spotAt(215,430),c=b.cloneNode(true);c.style.cssText=`position:fixed;z-index:9;left:${a.left}px;top:${a.top}px;width:${a.width}px;bottom:auto;right:auto;margin:0;animation:none;pointer-events:none`;document.body.append(c);c.animate([{transform:'none',opacity:1},{opacity:1,offset:.6},{transform:`translate(${x-a.left-a.width/2}px,${y-a.top-a.height/2}px) scale(.3)`,opacity:0}],{duration:520,easing:'cubic-bezier(.5,0,.7,.6)'}).finished.finally(()=>c.remove())};
/* Claude's text box is outside the game, but we can tell when they go to it: the thoughts leave and the host listens.
   They come back when the keyboard goes down, when the player comes back to the picture, or on a phone if no keyboard ever came up */
let ear=0,up=false;const unhear=()=>{clearTimeout(ear);document.body.classList.remove('hearing')};
addEventListener('blur',()=>{if(view==='talk'&&Link.on&&idle()&&!Feed.away){box={at,t:Date.now()};document.body.classList.add('hearing');clearTimeout(ear);if(matchMedia('(pointer:coarse)').matches)ear=setTimeout(()=>{if(!Link.keys)unhear()},8e3)}});
for(const k of ['focus','pointerdown'])addEventListener(k,unhear,true);addEventListener('pointermove',e=>{if(e.pointerType==='mouse')unhear()});
/* The game never sees typed words, only that the keyboard went away. So they may jot something down, quietly, while it finds out if there was anything to answer */
let rose=0;const keyed=()=>{if(up&&!Link.keys){unhear();if(box&&!Feed.away&&view==='talk'&&idle()&&performance.now()-rose>1500){Think.remember(S.mused);setTimeout(()=>{if(view==='talk'&&idle()&&!Link.keys&&!Think.on){Think.start('quiet',HOOKS);clearTimeout(poke2);poke2=setTimeout(()=>{if(Think.kind==='quiet')Think.stop()},16e3)}},700)}}if(!up&&Link.keys)rose=performance.now();up=!!Link.keys};
$('back').addEventListener('click',back);
$('sound').addEventListener('click',()=>{Sound.toggle(!Sound.on);if(!Sound.on)Voice.stop();Feed.loud(Sound.on);bell()});
{let d=null,slid=0;const b=$('bubble');
 b.addEventListener('pointerdown',e=>{d=e.isPrimary?[e.clientX,e.clientY]:null});
 b.addEventListener('pointerup',e=>{if(!d||!turn||turn.parts.length<2)return;const x=e.clientX-d[0],y=e.clientY-d[1];d=null;if(Math.abs(x)>28&&Math.abs(x)>Math.abs(y)){slid=e.timeStamp;leaf(x<0?1:-1)}});
 b.addEventListener('click',e=>{if(e.timeStamp-slid<80)return;if(pen?.on)return pen.end();if(b.classList.contains('notice'))return recall();const r=b.getBoundingClientRect();leaf(turn?.i&&e.clientX<r.left+r.width*.3?-1:1)});
 addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k&&view==='talk'&&turn?.parts.length>1&&!document.querySelector('dialog[open]')){e.preventDefault();leaf(k)}})}
$('card').addEventListener('click',e=>{const t=e.target,c=s=>t.closest(s);let b;
 if(t===$('card')||c('[data-close]'))return $('card').close();
 if(b=c('[data-tear]')){const g=S.pages.find(p=>p.t==b.dataset.tear);if(!g)return;tear(g);draw();book(shelf(g.at))}
 else if(c('[data-wipe]')){const n=S.sent.filter(x=>!x.done&&Date.now()-x.t<3e5).length;S={...fresh(),in:true,met:true,wiped:Date.now(),allowed:S.allowed,skip:n?{n,till:Date.now()+3e5}:null};mail=[];asked=0;talk=null;Safe.wipe(S.wiped);$('card').close();guest=null;notice('All clear. A fresh start.');draw()}});
/* on the very first visit one line says what to do, where the game's name will be. It stays for a few seconds, or until they do it, and then the name comes */
let hint=0;{const names=Feed.hello;Feed.hello=()=>{if(!hint)names()}}const told=()=>{if(!hint)return;clearTimeout(hint);hint=0;const l=document.querySelector('#panel .hint'),end=()=>{l?.remove();Feed.hello()};if(!l||calm||busy||view!=='room')return end();l.animate([{opacity:1},{opacity:0}],300).finished.finally(end)};
const enter=()=>{S.in=true;$('hi').close();save();if(!S.pages.length&&view==='room'&&at==='hall')hint=setTimeout(told,6500);art();panel();speak(line,who(at),true);welcome();nudge();Feed.hello()};
$('loud').addEventListener('click',enter);$('hi').addEventListener('cancel',e=>e.preventDefault());
let sized='';new ResizeObserver(()=>{if(view==='room'&&!busy&&Math.abs(roomK()-drawn)>.02)art();const e=$('scene'),k=e.clientWidth+'x'+e.clientHeight;if(k===sized)return;sized=k;if(view==='talk'&&!busy){art();panel()}ending()}).observe($('scene'));
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(busy)Travel.skip();else{art();panel()}ending()},200);Link.on?Link.refit():short()});
addEventListener('focusin',()=>setTimeout(()=>Link.on&&Link.refit(),60));addEventListener('focusout',()=>setTimeout(()=>Link.on&&Link.refit(),60));
const short=()=>{const d=document.documentElement,v=k=>parseFloat(d.style.getPropertyValue(k))||0,h=innerHeight-v('--st')-v('--sb');d.classList.toggle('short',h<700);d.classList.toggle('tiny',h<520&&!Link.keys)};
setInterval(()=>{if(!busy&&view==='room')art()},6e5);

/* ---- the part where Claude answers ---- */
const cap=t=>t[0].toUpperCase()+t.slice(1);
const title=()=>P(at).q?P(P(at).up).name+', '+P(at).name:placeName(),name=()=>nm(who(at));
const past=l=>l.map(p=>`${day(p.t)}, ${P(p.at).name}, with ${nm(p.who)}: ${p.said.slice(-4).map(t=>`"${t}"`).join(' ')}${p.step?` Small step they chose: "${p.step}"${p.tried?' (done)':''}.`:''}`).join('\n');
const clock=()=>{const h=new Date().getHours();return h<5?'the middle of the night':h<8?'early morning':h<12?'morning':h<17?'afternoon':h<21?'evening':'late evening'};
/* Claude has its own long answers in the chat already */
const brief=t=>t.length>460?t.slice(0,220).trimEnd()+' … '+t.slice(-200).trimStart():t;
/* Claude's own answers and anything sent to it are in the chat already. What it can't have seen: the first line at the table, and taps the game answered from Claude's prepared replies.
   heard marks the log at Claude's last answer. The tap being sent right now is in the message itself */
const unheard=()=>{const l=talk.log.filter(x=>!x[2]);return talk.phase==='wait'&&l.at(-1)?.[0]==='me'?l.slice(0,-1):l},heard=()=>{talk.met=true;talk.log=talk.log.map(x=>[x[0],x[1],1])};
const about=()=>{const w=who(at),l=S.pages.filter(p=>p.at===at&&p.t<(talk?.visit??1/0)).slice(-3),show=!!talk;
 return `${cards(w,at)}${view==='mine'?' They are looking at their notebooks.':''}\nIt is ${clock()}. ${S.pages.some(p=>Date.now()-p.t>108e5)||Object.values(S.people).some(p=>p.since&&Date.now()-p.since>108e5)?'They have been here before.':'This looks like their first visit.'}${S.them?` They call their partner their ${S.them}.`:''}${view==='room'&&at==='hall'&&S.env==='hall'&&guest&&guest.at!=='hall'?` You are waiting for them with their notebook: last time they talked about ${P(guest.at).name}. If they carry on with that, set go to ${guest.at}.${shy(guest.at)?' Others may see the screen, so don’t name it before they do.':''}`:''}`
 +(show&&unheard().length?`\nSaid since your last answer${talk.met?', with your prepared replies':''}:\n${unheard().map(x=>(x[0]==='me'?'Player: ':'You: ')+brief(x[1])).join('\n')}`:'')
 +(show&&Table.reading?`\nThey have ${Table.reading==='me'?'their own book':S.people[Table.reading]?.name+'’s book'} open and are reading it.`:'')
 +'\n'+Books.note(S,{front:view==='talk'?Table.front():[],at,bring:show?talk.bring:'',torn:Table.torn})
 +(show&&talk.before?`\nFrom an earlier visit, in ${talk.before}. Bring it up only if it fits.`:'')
 +(talk&&l.length?`\nTheir notebook for this topic, from earlier visits:\n${past(l)}`:'')};
let sh;const share=()=>{clearTimeout(sh);if(Link.on)sh=setTimeout(()=>Link.tell(Feed.told()||about()),350)};
const keepLive=()=>{const k=talk.phase;S.live=!Link.on?null:{code:Link.code,at,t:Date.now(),talk:{...talk,log:talk.log.slice(-20),phase:k==='busy'?'claude':k}}};

/* No answer. The game says so plainly, in its own small print, and the same things are there to tap, with "Try again" first. A late answer still lands */
const giveUp=(t,again)=>{asked=0;clearTimeout(poke1);clearTimeout(poke2);if(talk?.phase!=='wait')return;Think.stop();talk.choices=talk.could||[];talk.again=again||'';talk.filler=!talk.mine;talk.phase=talk.was||'claude';talk.mood='care';notice(t);draw()};
const LATE='Nothing has come back from Claude yet. If it’s asking for permission, choose allow. Or try again.',REFUSED='That didn’t reach Claude. If it asked for permission, choose allow. Then try again, or type it below.',ASKING='Claude may be asking if this is OK. Look for its question, and choose allow.',QUIET='Claude hasn’t had your message yet. If it’s asking for permission, choose allow, or try again.',OFF='Claude isn’t connected here, so nobody can answer. Open The little room inside Claude to talk.';
let box=null,poke2=0,held1=null;           // held1: a message Claude hasn't taken yet. It is never sent twice
const unsend=id=>{S.sent=S.sent.filter(x=>x.id!==id)};
const over=(id,ms)=>{clearTimeout(poke1);poke1=setTimeout(()=>{if(asked===id)giveUp(held1?.id===id?QUIET:LATE,talk?.last)},ms)};
const ponder=kind=>{clearTimeout(poke2);S.mused??={lines:[],acts:[]};Think.remember(S.mused);
 if(kind!=='light')return Think.start(kind,HOOKS);
 /* a light moment stays quick. If it is taking a while, there was more to it than it looked */
 poke2=setTimeout(()=>{if(talk?.phase==='wait')Think.start('deep',HOOKS)},8e3)};
const waitFor=async text=>{const id=asked=Date.now()+Math.random();S.sent=S.sent.filter(x=>Date.now()-x.t<36e5);S.sent.push({id,at,t:Date.now(),text:talk.mine?talk.said.at(-1):''});save();const mineNow=held1={id};over(id,75e3);
 /* Claude may stop to ask the player first. The game can't see that, only that nothing has been taken yet */
 const ask=setTimeout(()=>{if(asked===id&&held1===mineNow&&talk?.phase==='wait'){Think.stop();clearTimeout(poke2);notice(ASKING);mulled=`${nm(who(at))} is thinking`}},7e3);
 await Link.tell(about());const ok=await Link.send(text,title(),name(),about());clearTimeout(ask);if(held1===mineNow)held1=null;if(!ok){unsend(id);save()}return [ok,id]};
const sendTo=async(text,filler,w)=>{if(!idle())return;if(!Link.on)return notice(Link.wait?'One moment. Still connecting to Claude.':OFF,true);
 const ids=about1(text,w),body=[...talk.unsent,text].join('\n'),had=talk.unsent,kind=depth(text);talk.unsent=[];talk.could=talk.choices;talk.was=talk.phase;talk.choices=[];talk.again='';talk.last=text;talk.log.push(['me',text]);if(!filler){talk.said.push(text);learn(text)}
 talk.phase='wait';talk.mood='write';talk.told=true;talk.mine=!filler;draw();Table.reach(ids);ponder(kind);return deliver(body,had,kind)};
const deliver=async(body,had,kind)=>{const t=talk,filler=!t.mine,[ok,id]=await waitFor(body);if(talk!==t)return;
 if(ok){/* taken at last. If the game had stopped waiting, it waits again */
  if(asked===id){if(mulled&&$('bubble').classList.contains('notice')){mulled='';mull();ponder(kind)}over(id,75e3)}
  else if(!asked&&t.again===t.last&&idle()){asked=id;t.again='';t.phase='wait';t.mood='write';draw();ponder(kind);over(id,75e3)}return}
 if(asked!==id&&t.again!==t.last)return;t.unsent=had;t.log.pop();if(!filler)t.said.pop();if(t.phase!=='wait'){t.lone=true;return}giveUp(REFUSED,t.last);t.lone=true};
/* try again: if Claude is still holding the last one, only wait for it. Otherwise send it once more */
const retry=()=>{const t=talk,text=t.again;if(!text||!Link.on||!idle())return;if(held1){asked=held1.id;t.again='';t.was=t.phase;t.phase='wait';t.mood='write';draw();notice(ASKING);mulled=`${nm(who(at))} is thinking`;return over(held1.id,75e3)}
 if(!t.lone){/* it is already in the talk, so it isn't written down twice */t.log.pop();if(!t.filler&&t.said.at(-1)===text)t.said.pop()}t.lone=false;t.choices=t.could||t.choices;sendTo(text,t.filler)};

/* an answer from Claude has arrived: take the player to it */
const tidy=t=>String(t).replace(/__/g,'**').replace(/`/g,'').replace(/^#{1,6}\s+/gm,'').replace(/\n{3,}/g,'\n\n').trim(),clean=t=>plain(tidy(t)).trim();
const list=(l,n,m)=>(Array.isArray(l)?l:[]).filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim().slice(0,n)).slice(0,m);
/* an answer never waits behind the thinking for more than a moment: they look up from the page first */
/* an answer comes while a book is open: it waits, and says so */
const answered=()=>{const b=$('ans');if(!b.hidden)return;b.textContent=`${nm(who(at))} has an answer`;b.hidden=false;Sound.fx('ding')};
let looked=0;const lookUp=()=>{if(!Think.on)return false;const n=performance.now();if(!looked){looked=n+Think.finish();setTimeout(pump,looked-n+20)}return n<looked};
const held=()=>{if(Table.on){answered();return true}return Safe.arriving||Feed.away||!busy&&lookUp()||busy||$('hi').open||Link.poster||!S.in||$('card').open&&$('card').dataset.hold};
/* what a visit leaves behind always comes from the newest page that is still there */
const remem=id=>{const g=P(id).q&&S.pages.findLast(p=>p.at===id);if(g)S.mem[id]={said:g.said.find(t=>!CHECK.includes(t))||g.said[0]||'',step:g.step,tried:g.tried,t:g.t};else delete S.mem[id]};
/* which message is this an answer to? Claude names the room; otherwise the one we are waiting for, or the latest */
const source=m=>{const l=S.sent.filter(x=>!x.done);return m.from&&l.findLast(x=>x.at===m.from)||l.find(x=>x.id===asked)||l.findLast(x=>Date.now()-x.t<3e5)};
/* an answer never waits for a walk */
const pump=()=>{if(mail.length&&(Stroll.busy||Travel.busy)){Stroll.skip();Travel.skip();return setTimeout(pump)}if(!mail.length||held())return;looked=0;$('ans').hidden=true;if(Table.spread)Table.snap();clearTimeout(poke2);Think.stop();const m=mail.shift(),text=clean(m.text);if(!text)return pump();
 if(S.skip){const s=S.skip;if(--s.n<1||Date.now()>s.till)S.skip=null;save();if(Date.now()<s.till)return}
 const e=source(m),waited=!!e;if(e)e.done=true;clearTimeout(poke1);asked=0;S.allowed=true;if(!Link.keys)unhear();
 if($('card').open)$('card').close();
 const want=has(PLACES,m.go)&&!P(m.go).soon?m.go:e?e.at:view!=='talk'&&box&&Date.now()-box.t<3e5?box.at:'',to=want&&want!==at?want:'';box=null;
 if(to||view!=='talk'){if(talk)keepIt();if(to)at=to;else if(view==='mine')at='hall';view='talk';talk=blank();Feed.clear();$('art').getAnimations().forEach(a=>a.cancel());$('art').animate([{opacity:0},{opacity:1}],calm?0:350);if(to)Sound.fx('door')}
 talk.choices=nodes(arr(m.choices).map((c,i)=>({say:c,reply:arr(m.replies)[i],...obj(arr(m.more)[i])})));talk.unsent=[];talk.told=true;talk.again='';const step=list([m.step],90,1)[0];if(step)talk.stepped=step;
 let note=list([m.note],90,1)[0];if(!waited)S.typed++;/* read on another phone first, and already in the notebook that came from there */if(!waited&&note&&S.pages.some(p=>p.t!==talk.page&&p.at===at&&p.said.includes(note)&&Date.now()-(p.m||p.t)<36e5))note='';const aside=list([m.aside],110,1)[0];if(!waited&&note){talk.said.push(note);S.sent.push({at,t:Date.now(),text:note,done:true})}else if(waited&&talk.mine&&note&&talk.said.at(-1)?.length>90){talk.said[talk.said.length-1]=note;e.text=note}
  if(note)learn(note);const hi=list([m.hello],140,1)[0],sign=list([m.sign||Books.sign(S,at,arr(m.people).filter(obj))],12,1)[0];if(hi)talk.hello=clean(hi);if(sign&&NAMED.test(sign)&&!SERIOUS.test(sign)&&tagged(at)&&(!m.from||m.from===at))talk.sign=sign;
  const last=S.sent.findLast(x=>x.done);S.sent=S.sent.filter(x=>!x.done||x===last);
  if(aside)jot(aside);
  talk.phase='claude';talk.mood=MOODS.includes(m.mood)?m.mood:'care';lighten(talk.mood);Sound.fx('ding');talk.log.push(['them',text]);heard();speak(tidy(m.text),who(at),true);
 const yay=talk.cheer;talk.mine=talk.cheer=false;draw();m.people=arr(m.people).filter(e=>Object.keys(obj(e)).length).map(e=>Object.fromEntries(Object.entries(e).filter(([k,v])=>typeof v==='string'||v===true||Array.isArray(v))));if(m.people.length){const out=Books.apply(S,m.people,{seed:m.id,wing:wing(at)||'',gentle:!Safe.tied});/* a book went away: nothing about them waits for the next visit */for(const p of out.away){if(talk.sign&&Books.about(p,talk.sign))talk.sign='';if(talk.hello&&Books.about(p,talk.hello))talk.hello='';if(S.starts?.hello&&Books.about(p,S.starts.hello))S.starts.hello=''}Table.take(out);save();share()}if(yay)cheer()};
setInterval(pump,400);
/* the small print, one tap from the welcome */
$('about').addEventListener('click',()=>card($('small').innerHTML,1));
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{S=load(e.newValue);Safe.reset();if(view!=='talk'){if(!busy)art()}else Table.refresh()}catch{}});

/* a hello in the front hall is on show for anyone nearby, so nothing private gets through */
const GRIM=t=>SERIOUS.test(t)||/\b(hits?|hitting|hurts?|hurting|beats?|beating|threat\w*|unsafe|safe|die|dying)\b/i.test(t);
const HUSH=/\b(sex\w*|affair|cheat\w*|divorc\w*|break.?up|died|death|depress\w*|therap\w*|medic\w*|diagnos\w*|debt|pregnan\w*|drink\w*|fight\w*|ex|gambl\w*|cancer|chemo|ill|illness|sick|period|periods|menopause|hospital|grie\w+|funeral|anxi\w*|panic\w*|salary|loan\w*|owe\w*|owing|bankrupt\w*|fired|laid off|redundan\w*)\b/i,PAIN=/\b(cancer|ill|sick\w*|hospital|surgery|dement\w*|alzheimer\w*|passed away|funeral|grie\w*|abus\w*|addict\w*|alcohol\w*|rehab|jail|prison|arrest\w*|estranged|miscarr\w*|autis\w*|bipolar|anxi\w*|stroke|disease|fired|laid off|lawsuit|custody|not speaking|cut off|late (mother|father|mom|dad|husband|wife|brother|sister)|abortion\w*|clinic|overdos\w*|hiv|stds?|biops\w*|tumou?r|scan|results?|positive|bed|naked|court)\b/i;
/* these lists only know English. A hello that isn't plainly English stays out of the hall, and the ordinary one is said */
const ENGLISH=t=>/\b(the|your?|yours|you['’]\w+|how|what|that|this|with|and|it|good|again|there|did|have|been|where|who)\b/i.test(t)&&!/(^|[^\p{L}])(wie|und|ist|der|das|nicht|le|les|des|est|une|que|los|las|el|del|het|een|hoe|wat|che|il|della|não|como|está)(?!\p{L})/iu.test(t)&&!/[^\p{Script=Latin}\P{L}]/u.test(t),PLAIN=t=>ENGLISH(t)&&!GRIM(t)&&!HUSH.test(t)&&!PAIN.test(t);
/* pick a talk back up if the screen was reloaded, or file it if it is an old one */
const ready=(code,first,how)=>{Link.wait=false;Safe.enter(code,()=>meet(first),how);if(first&&(first.hello||arr(first.openings).length)){const h=clean(first.hello||'');S.starts={code,t:Date.now(),hello:h&&h.length<=140&&PLAIN(h)?h:'',openings:arr(first.openings).filter(x=>has(PLACES,x.room)&&PLACES[x.room].q&&!GRIM(x.text)).map(x=>({...x,choices:nodes(x.choices)}))}}else if(S.starts?.code!==code)S.starts=null;
 try{resume(code)}catch{S.live=null;at='hall';view='room';talk=null;speak(hello1(),who(at))}
 if((expect()||S.starts?.hello)&&view==='room'&&at==='hall'){if(guest)S.env='hall';speak(hello1(),who(at))}draw();Feed.hello()};
/* The very first time, Claude may bring the people it already knows about, a light line for each. Only then: books the player emptied or tore up never come back this way */
const meet=first=>{if(!arr(first?.people).length||S.met||S.wiped||has1()||Object.keys(S.gone).length||S.pages.length)return;S.met=true;const dark=t=>typeof t==='string'&&(GRIM(t)||HUSH.test(t)||PAIN.test(t));Books.apply(S,first.people.map(obj).filter(e=>!dark(e.name)).map(e=>({...e,is:dark(e.is)&&!/^your ex\b/i.test(e.is)?'':e.is,story:e.who==='me'&&!dark(e.story)?e.story:'',loose:'',open:'',gone:false,fact:dark(e.fact)?'':e.fact})),{first:true});Table.refresh();save()};
const resume=code=>{const l=S.live;S.live=null;
 if(l&&PLACES[l.at]&&l.talk){if(l.code===code&&Date.now()-l.t<36e5&&view==='room'){at=l.at;view='talk';Feed.clear();talk={...blank(),...l.talk};talk.visit=l.talk.visit||talk.page;if(!['ask','open','claude','wait'].includes(talk.phase))talk.phase=P(at).q?'ask':'open';const last=talk.log.findLast(x=>x[0]==='them');speak(last?last[1]:'',who(at),true);
   if(talk.phase==='wait'){const id=asked=S.sent.findLast(x=>!x.done)?.id||Date.now();over(id,45e3);setTimeout(()=>{if(talk?.phase==='wait')ponder('light')},0)}}
  else if(view!=='talk'){const was=[at,talk];at=l.at;talk={...blank(),...l.talk};keepIt();[at,talk]=was}}};
/* the books from another device, put together with the ones here. A tear or an empty on either side counts on both */
const merge=d=>{const r=load(JSON.stringify({people:d.people,gone:d.gone,torn:d.torn,pages:d.pages,them:d.them,themAt:d.themAt,quiet:d.quiet,wiped:d.wiped})),was=JSON.stringify(Safe.doc(S)),j=Books.join(Safe.doc(S),Safe.doc(r));if(JSON.stringify(j)===was)return;
 const old=new Map(S.pages.map(p=>[p.t,p])),wiped=j.wiped>S.wiped;for(const k of ['wiped','people','gone','torn','them','themAt','quiet'])S[k]=j[k];S.pages=j.pages.map(p=>{const o=old.get(p.t);return {...p,...o?.told?{told:true}:{},...o?.fresh&&o.sign===p.sign?{fresh:true}:{}}});
 if(talk&&(wiped||Object.hasOwn(S.torn,talk.page))){talk.page=Date.now();talk.said=[];talk.asides=[];if(wiped){talk.log=talk.log.slice(-1);talk.before=talk.bring=''}}
 if(wiped)Object.assign(S,{mem:{},live:null,starts:null,sent:[],met:true});for(const k in PLACES)if(P(k).q)remem(k);guest=guest&&expect()?guest:null;Table.refresh();save();if(view!=='talk'&&!busy){if(view==='room'&&at==='hall'&&expect())speak(hello1(),who(at));draw()}};
const restore=t=>{const {allowed}=S;S=t?load(t):{...fresh(),met:true};S.in=true;S.allowed||=allowed;at='hall';view='room';talk=null;expect();save();speak(hello1(),who(at));draw()};
/* this chat has books that aren't on this device. The player says whose they are, once the welcome is out of the way */
let claim=null;setInterval(()=>{const c=claim;if(!c||!S.in||Link.poster||busy||$('hi').open||$('card').open)return;claim=null;let done=false;const d=$('card'),pick=f=>{done=true;d.close();Promise.resolve(f()).catch(e=>{console.error(e);notice('Your books didn’t come through just now. Open this chat again to try once more.')})};
 card(c.here?'<h2>Are these your books?</h2><p>There are books on this device, and this chat hasn’t been here before. If both are yours, they can go together. Anyone who has this chat could then open and change your books.</p><div class="row"><button class="b go" data-own>Yes, they’re mine</button></div>':c.mine?'<h2>Two sets of books</h2><p>This chat has books from another device, and there are some here already. Are they all yours?</p><div class="row"><button class="b go" data-own>Yes, put them together</button><button class="b" data-two>No, we share this phone</button></div>':'<h2>Are these your books?</h2><p>This chat has books and notebooks from another device. If they’re yours, they can come here too.</p><div class="row"><button class="b go" data-own>Yes, bring them here</button></div>',1);
 const no=d.querySelector('[data-close]');no.textContent='Not now';no.classList.remove('go');d.querySelector('[data-own]').onclick=()=>pick(c.yes);const two=d.querySelector('[data-two]');if(two)two.onclick=()=>pick(c.apart);d.addEventListener('close',()=>{if(!done)c.no()},{once:true})},300);
/* what the feed (feed/feed.js) can ask of this room. While another game is on screen it is quiet and still, and an answer waits here for them */
const HOST={open:()=>S.in&&!$('hi').open,busy:()=>busy,/* a swipe to another game begins: a walk is over and an open book is back on the desk, so nothing runs on behind it */leave:()=>{Travel.skip();Stroll.skip();Table.snap()},talking:()=>view==='talk',waiting:()=>!!asked||mail.length>0,asking:()=>!!asked,
 grave:()=>view==='talk'&&(Think.kind==='grave'||talk.said.some(t=>SERIOUS.test(t))),share,
 pause:()=>{Sound.on&&Sound.toggle(false);Voice.stop();pen?.end();unhear()},
 resume:loud=>{if(loud!==Sound.on)Sound.toggle(loud);bell();pump()}};
const boot=d=>{Sound.toggle(Feed.sound);Safe.init({S:()=>S,call:Link.save,codes:Link.codes,own:Link.own,merge,restore,dump:()=>JSON.stringify(S),ask:c=>{claim=c},changed:()=>{if(view==='mine'&&!busy)panel()}});if(d?.at&&PLACES[d.at]&&!P(d.at).q)at=d.at;if(expect()&&!(S.live&&Date.now()-S.live.t<36e5))S.env='hall';Link.wait=true;short();speak(hello1(),who(at));draw();hello();
 Feed.start(HOST);Link.start({ready,mail:m=>{mail.push(...Feed.take(m));$('play').textContent='See the answer';pump()},waiting:()=>!!asked||Feed.asking(),here:()=>S.in&&!Link.poster,spot:()=>Feed.spot()||{at,who:who(at)},alone:()=>{Link.wait=false;panel();Feed.hello()},lost:()=>{if(view==='room')notice('The game can’t reach its server right now. The doors still work.')},fit:()=>{keyed();short();bell();if(!busy)art();ending();hello();Feed.fit()}})};
const hello=()=>{if(!S.in&&!Link.poster&&!$('hi').open)$('hi').showModal();if(Link.poster&&$('hi').open)$('hi').close()};
$('full').addEventListener('click',()=>Link.full());$('play').addEventListener('click',()=>Link.full());
/* a book is open: the host says the line Claude left for it, once. When it shuts, what they were saying comes back */
let aside=null;const bookOpen=b=>{const p=S.people[b.id],T=turn;aside=T&&T.talk===talk?T:prior?.talk===talk?prior:null;pen?.end();Voice.stop();if(p?.open&&idle()){const t=p.open;p.open='';p.openAt=Date.now();speak(t,who(at),true);talk.log.push(['them',clean(t)]);save()}else $('bubble').hidden=true;share()};
const bookShut=()=>{$("ans").hidden=true;if(view!=='talk')return;$('bubble').hidden=false;const T=aside;aside=null;if(T&&idle()&&T.talk===talk){turn=prior=T;shell(T.L,T.who);lay();page(T.seen?1e3:T.i,true)}else if(!idle()){mulled='';mull()}share();pump()};
$('ans').addEventListener('click',()=>Table.close());
Table.init({S:()=>S,save,at:()=>at,frame:()=>F,busy:()=>busy,fx:Sound.fx,opened:bookOpen,closed:bookShut});
boot();
}
