{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,120):ms));

/* ---- what the game remembers, on this device ---- */
const KEY='little-room-1',TERMS=['boyfriend','girlfriend','husband','wife','partner'],fresh=()=>({in:false,them:'',lamps:{},env:'hall',walks:0,nudged:false,mem:{},pages:[],live:null,sent:[],skip:null,typed:0,allowed:false});
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],words=l=>arr(l).filter(t=>typeof t==='string');
const only=(o,f)=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>f(k,v)));
const load=t=>{const r=obj(JSON.parse(t||'{}')),s=Object.fromEntries(Object.entries(fresh()).map(([k,v])=>[k,r[k]??v]));
 s.in=s.in===true;s.them=TERMS.includes(s.them)?s.them:'';s.walks=+s.walks||0;s.nudged=s.nudged===true;s.env=has(HUBS,s.env)?s.env:'hall';s.typed=+s.typed||0;s.allowed=s.allowed===true||s.typed>0;
 s.lamps=only(s.lamps,(k,v)=>typeof v==='boolean');s.mem=only(s.mem,(k,v)=>has(PLACES,k)&&v&&typeof v==='object');
 s.pages=arr(s.pages).filter(p=>p&&has(PLACES,p.at)&&has(PEOPLE,p.who)&&Number.isFinite(p.t)&&Array.isArray(p.said)).map(p=>({...p,said:words(p.said),asides:words(p.asides)}));
 s.sent=arr(s.sent).filter(x=>x&&has(PLACES,x.at)&&Date.now()-x.t<36e5);const l=obj(s.live),k=obj(l.talk);s.live=has(PLACES,l.at)&&typeof k.phase==='string'?{...l,talk:{...k,said:words(k.said),unsent:words(k.unsent),choices:words(k.choices),could:words(k.could),replies:only(k.replies,(_,v)=>typeof v==='string'),asides:words(k.asides),used:arr(k.used),log:arr(k.log).filter(x=>Array.isArray(x)&&typeof x[1]==='string')}}:null;return s};
let S=fresh();try{S=load(localStorage.getItem(KEY))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let at='hall',view='room',talk=null,busy=false,line='',mail=[],asked=0,poke1=0,F={};

const P=id=>PLACES[id],who=id=>id==='hall'?HUBS[S.env].who:P(id).who||(P(id).up?who(P(id).up):'robot'),nm=w=>PEOPLE[w].name;
const say=t=>t.replace(/\{p\}/g,S.them||'partner'),time=timeNow;
const root=id=>P(id).q?P(id).up:id;                       // the room a last room belongs to
const lit=()=>{const o={};for(const k in S.mem){let p=k;while(p){o[p]=true;p=P(p).up}}return o};
const day=t=>new Date(t).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
const lamp=()=>S.lamps[root(at)]??true;
/* the places you can swipe between: your own room, then every view of the four doors */
const SPOTS=['mine',...Object.keys(HUBS)],spot=()=>view==='mine'?0:SPOTS.indexOf(S.env),hub=()=>view==='mine'||view==='room'&&at==='hall';
const placeName=()=>at==='hall'?HUBS[S.env].name:P(at).name,hello1=()=>at==='hall'?HUBS[S.env].say:P(at).say;

/* ---- drawing the screen ---- */
const face=(w,mood)=>`<svg viewBox="20 0 260 290" aria-hidden="true">${Portrait(w,mood||'calm')}</svg>`;
/* the doors wait for the hello, then fly open one after another */
let opened='';const spotKey=()=>view==='room'?at+'/'+S.env:'';
const welcome=(ms=620)=>{const k=spotKey();if(opened!==k)opened='';if(!k||opened||busy||!S.in||Link.poster)return;clearTimeout(welcome.t);
 welcome.t=setTimeout(()=>{if(busy||opened||k!==spotKey()||Link.poster)return;opened=k;$('art').querySelectorAll('[data-door]').forEach(g=>setTimeout(()=>{if(!busy&&g.isConnected&&opened===k){Sound.fx('creak');Doors.swing(g,Doors.OPEN,calm?0:420)}},calm?0:g.dataset.i*90))},calm?0:ms)};
const roomO=(v=view,env=S.env)=>({open:!!opened&&opened===spotKey()&&v==='room'&&env===S.env,who:at==='hall'?HUBS[env].who:who(at),scene:v!=='mine'&&at==='hall'?env:'',time:time(),season:seasonNow(),lit:lit(),lamp:lamp(),books:v==='mine'?topics():[]});
const pane=i=>i?Room('hall',roomO('room',SPOTS[i])):Room('mine',roomO('mine'));
/* the neighbours wait on either side, ready to be swiped in */
let stepW=0;const sides=()=>{const on=hub(),i=spot(),w=$('scene').clientWidth,h=$('art').clientHeight;stepW=Math.min(w,Math.max(380,h*.835*1.24));$('scene').style.setProperty('--step',stepW+'px');document.body.classList.toggle('roomy',w>stepW+90);
 $('sides').innerHTML=on?[-1,1].filter(d=>SPOTS[i+d]).map(d=>`<div class="pane" data-d="${d}" style="--d:${d}">${pane(i+d)}</div>`).join(''):'';for(const [k,d] of [['prev',-1],['next',1]]){const n=on&&SPOTS[i+d];$(k).hidden=!n;if(n)$(k).setAttribute('aria-label','Go to '+(n==='mine'?'my room':HUBS[n].name))}};
/* the talk picture keeps its size whatever is said: the words sit above the head, the thoughts over the table */
const frame=()=>{const e=$('scene'),w=e.clientWidth||390,sb=parseFloat(document.documentElement.style.getPropertyValue('--sb'))||0,full=e.clientHeight||600,H=full-sb,rows=H>=730?3:H>=535?2:1,T=Link.keys?8:44+rows*58,B=Link.keys?Math.min(150,H*.46):Math.min(190,Math.max(146,H*.27)),k=Math.max(Link.keys?Math.min(w,500)/850:.42,Math.min(w/520,(H-B-T)/405)),by=B+Math.max(0,H-T-B-405*k)*.6,W=w<680?w:Math.min(w-28,840*k),x=215-W/k/2,y=228-by/k;
 return {k,by,W,x,y,rows,H,box:`${x.toFixed(1)} ${y.toFixed(1)} ${(W/k).toFixed(1)} ${(full/k).toFixed(1)}`}};
/* one notebook for each topic, in the order they were started */
const shelf=id=>P(id).q?id:'hall',topics=()=>[...new Set(S.pages.map(p=>shelf(p.at)))];
const idle=()=>!['busy','wait','help'].includes(talk.phase);
const art=()=>{const v=view;document.body.className=[v,time(),time()==='night'?'dark':'',talk?'m-'+talk.mood:'',hub()?'hub':'',talk?.phase==='help'?'sos':'',document.body.classList.contains('going')?'going':''].join(' ');
 $('art').innerHTML=v==='mine'?Room('mine',roomO()):v==='room'?Room(at,roomO()):TalkScene(at,{set:at==='hall'?HUBS[S.env].set:'',who:who(at),mood:talk.mood,time:time(),season:seasonNow(),lamp:lamp(),box:(F=frame()).box});$('art').style.width=v==='talk'?F.W+'px':'';document.body.style.setProperty('--aw',v==='talk'?F.W+'px':'100vw');$('scene').style.setProperty('--by',(F.by||0)+'px');
 const s=SKY[time()];document.body.style.setProperty('--top',s.top);document.body.style.setProperty('--low',s.low);
 sides();corner();$('allow').hidden=!Link.below||!S.in||S.allowed||talk?.phase==='help';document.documentElement.classList.toggle('asks',!$('allow').hidden);
 if(talk&&['busy','wait'].includes(talk.phase))mull();
 Sound.place(v==='mine'?'mine':root(at),v==='talk'&&P(at).wet)};
/* words arrive a letter at a time, with a breath after each sentence. The room for them is there from the start, so nothing jumps */
/* with the keyboard up a long answer keeps its last lines, the question, in view. Lines out of sight fade at the edge */
const brim=()=>{const e=document.querySelector('.says');if(!e)return;e.classList.toggle('hid',e.scrollTop>3);e.classList.toggle('up',e.scrollHeight-e.clientHeight-e.scrollTop>3)};
const ending=()=>{const e=document.querySelector('.says');if(e&&Link.keys&&!pen?.on)e.scrollTop=e.scrollHeight;brim()};
$('bubble').addEventListener('scroll',brim,{capture:true,passive:true});
const ink=(els,ms,tick,done)=>{els=els.filter(Boolean);const l=els.map(e=>{const c=[...e.textContent];e.innerHTML='<em class="ink"></em><em class="ink off"></em>';e.lastChild.textContent=c.join('');return [e,c]}),end=()=>{if(!on)return;on=false;clearInterval(t);l.forEach(([e,c])=>e.textContent=c.join(''));done?.()};
 let on=true,i=0,n=0,due=performance.now();
 const t=setInterval(()=>{if(!l[i]?.[0].isConnected)return end();const now=performance.now();let c='',moved=false;while(due<=now&&l[i]){const [e,cs]=l[i];if(n>=cs.length){i++;n=0;if(!e.closest('.says'))due+=ms*6;continue}c=cs[n++];moved=true;due+=ms*(/[.?!]/.test(c)&&n<cs.length?8:c===','?4:1);if(n>=cs.length||due>now){e.firstChild.textContent=cs.slice(0,n).join('');e.lastChild.textContent=cs.slice(n).join('')}}
  if(!l[i])return end();if(moved){const x=l[i][0].firstChild,e=x.closest('.says')||l[i][0];if(e.scrollHeight>e.clientHeight+2)e.scrollTop=Math.max(e.scrollTop,x.offsetTop-e.offsetTop+x.offsetHeight-e.clientHeight+4);tick?.(c)}},28);
 if(calm)end();return {end,get on(){return on}}};
const pace=(n,most=38)=>Math.max(8,Math.min(most,5600/n));
let pen=null,lastBlip=0;
const lips=()=>$('scene').classList.toggle('talking',!!pen?.on||Voice.on);
const settle=()=>{lips();$('scene').classList.remove('typing');ending()};
const aloud=()=>Sound.on&&Voice.can();
const speak=(t,w,raw)=>{line=raw?t:say(t);const words=plain(line),b=$('bubble'),who1=w||'robot',still=calm||busy||!S.in||Link.poster||talk?.phase==='help';pen?.end();pen=null;Voice.stop();mulled='';b.hidden=!t;b.className=words.length>170?'long':'';b.innerHTML=(w&&w!=='robot'?`<b>${esc(nm(w))}</b>`:'')+`<span class="says">${rich(line)}</span>`;ending();void b.offsetWidth;b.classList.add('say');lips();$('scene').classList.remove('typing');if(!busy)$('live').textContent=words;
 if(!t||busy||!S.in||Link.poster||talk?.phase==='help')return;let blip=Sound.on;
 if(aloud()){blip=false;Voice.say(words,who1,{fail:()=>{blip=true;lips()},end:lips})}
 if(still)return lips();$('scene').classList.add('typing');
 pen=ink([...b.querySelector('.says').children],pace(words.length,Voice.on?52:38),c=>{const n=performance.now();if(blip&&/[a-z0-9]/i.test(c)&&n-lastBlip>85){lastBlip=n;Sound.mutter(Voice.note(who1),c)}},settle);lips()};
/* while they think, you can see it over their head */
let mulled='',mullPen=null;
const mull=()=>{const w=who(at),t=`${cap(w==='robot'?'the robot':nm(w))} is thinking`;if(t===mulled)return;const b=$('bubble');mulled=t;pen?.end();pen=null;Voice.stop();$('scene').classList.remove('typing','talking');$('live').textContent=t;b.hidden=false;b.className='mull say';b.innerHTML=`<span class="mt">${esc(t)}</span><i class="dot3"><u></u><u></u><u></u></i>`;mullPen=ink([b.firstChild],24)};
const btn=(a,t,c='b')=>`<button class="${c}" data-a="${a}">${esc(say(t))}</button>`;
const foot=t=>t?`<p class="foot">${t}</p>`:Link.on||Link.wait?'':'<p class="foot">Not connected to Claude here.</p>';
const dots=()=>`<nav class="dots" aria-label="Places">${SPOTS.map((k,i)=>`<button data-a="spot:${i}" aria-label="${esc(i?HUBS[k].name:'My room')}" ${i===spot()?'aria-current="true"':''}>${i?'<i></i>':'<svg width="20" height="19" viewBox="0 0 20 19" aria-hidden="true"><path d="M2 9L10 2L18 9M4.500 8V17H15.500V8" fill="currentColor" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>'}</button>`).join('')}</nav>`;
const bell=()=>{$('sound').classList.toggle('off',!Sound.on);$('sound').setAttribute('aria-pressed',Sound.on)};
const panel=()=>{let h='';if(view==='talk')talkPanel();else $('panel').dataset.k='';
 if(view==='room'){
  if(at==='partner'&&!S.them)h=`<p class="lead">First, what do you call them?</p><div class="row">${TERMS.map(t=>btn('them:'+t,t[0].toUpperCase()+t.slice(1))).join('')}</div>`;
  else h=(at==='hall'?dots():'')+`<div class="row">${btn('talk','Sit and talk','b go big')}</div>`+foot(at==='hall'&&!S.pages.length?'Tap a door, or swipe to look around.':'')+(at==='partner'?`<button class="foot plain" data-a="them:">You call them your ${S.them}. <u>Change</u></button>`:'')}
 if(view==='mine')h=dots()+(S.pages.length?'':'<p class="foot">When you talk about something, it gets its own notebook here.</p>')+`<div class="row">${btn('help','Talk to a real person')}</div>`+(S.pages.length||S.them?'<button class="foot plain" data-a="empty"><u>Empty everything</u></button>':'');
 if(view!=='talk'){clearInterval(beat);$('panel').innerHTML=h;$('panel').scrollTop=0}
 $('title').textContent=view==='mine'?'My room':view==='talk'&&P(at).q?P(at).name:placeName();
 $('back').hidden=view==='room'&&at==='hall';bell()};
const draw=()=>{art();panel();welcome();if(talk){if(idle())keepIt();keepLive()}else if(Link.on&&S.live?.code===Link.code)S.live=null;save();share()};
/* what the player might say next. They rise out of Claude's own text box, because that is where talking happens */
const thoughts=()=>{const p=P(at),k=talk.phase,think=Link.on&&talk.said.length?[['think','What do you think?']]:[],unsure=['unsure','I’m not sure'];
 if(k==='recall')return [...talk.step?[['r:tried','I tried it'],['r:notyet','Not yet']]:[['r:better','A bit better'],['r:same','About the same']],['r:else','Something else today']];
 if(k==='claude')return talk.choices.length?talk.choices.map((c,i)=>['pick:'+i,c]):[['think','What do you think?'],unsure];
 if(k==='ask')return [...think,...(p.a||[]).map((a,i)=>['say:'+i,a[0]]).filter((_,i)=>!talk.used.includes(i)),...talk.said.length?[unsure]:[]];
 return k==='open'?[...think,...talk.lost?[]:[['lost','I don’t know where to start']],...talk.said.length?[unsure]:[]]:[]};
/* One beat. After the last word the game waits three, then the thoughts rise one at a time: the longer a thought is, the longer until the next */
const BEAT=900,read=t=>BEAT*Math.max(1,Math.min(3,say(t).length/20));
let beat=0,zig=0,handled=0;
const low=b=>b.scrollHeight-b.clientHeight-b.scrollTop<8;
const edges=()=>{const b=$('th');if(!b)return;b.classList.toggle('more',b.scrollHeight>b.clientHeight+2);b.classList.toggle('hid',b.scrollTop>3);b.classList.toggle('up',!low(b))};
/* a thought rises at the bottom and the older ones slide up. When all have been shown, the oldest comes round again, so scrolling back shows each one once */
const float=([a,t])=>{const box=$('th');if(!box)return;const all=[...box.querySelectorAll('.t:not(.gone)')],y=e=>e.offsetTop-box.scrollTop,was=new Map(all.map(e=>[e,y(e)])),old=all.find(e=>e.dataset.a===a);let ghost;
 if(old){if(!calm&&was.get(old)+old.offsetHeight>0){ghost=old.cloneNode(true);ghost.classList.add('gone');ghost.tabIndex=-1;ghost.setAttribute('aria-hidden','true');ghost.style.left=old.offsetLeft+'px';ghost.style.width=old.offsetWidth+'px'}old.remove()}
 const b=document.createElement('button');b.className='t';b.dataset.a=a;b.dataset.r=zig++%4;b.innerHTML=`<span>${esc(say(t))}</span><i></i>`;box.append(b);box.scrollTop=box.scrollHeight;
 if(ghost){ghost.style.top=was.get(old)+box.scrollTop+'px';box.append(ghost);setTimeout(()=>ghost.remove(),450)}
 if(!calm)all.forEach(e=>{const d=e.isConnected?was.get(e)-y(e):0;if(d)e.animate({translate:[`0 ${d}px`,'0 0']},{duration:650,easing:'cubic-bezier(.22,.9,.3,1)'})});edges()};
const talkPanel=()=>{const el=$('panel'),k=talk.phase,w=who(at),n=w==='robot'?'the robot':nm(w),l=thoughts(),key=[k,at,F.rows,talk.log.length,S.typed<3,Link.on,!!Link.keys,l.map(x=>x[1]).join('|')].join('~');if(el.dataset.k===key)return;el.dataset.k=key;clearInterval(beat);
 if(k==='help'){el.innerHTML=`<div class="card">${talk.help==='crisis'?'<p class="big">Call or text 988</p><p>US, free, day or night. Elsewhere, findahelpline.com lists numbers for your country. In danger now? Call 911, or 999 or 112.</p>':'<p class="big">Call 1-800-799-7233</p><p class="big">or text START to 88788</p><p>US, free, day or night. Elsewhere, findahelpline.com lists numbers. In danger now? Call 911, or 999 or 112.</p>'}${talk.help==='crisis'?'':'<p>I haven’t written this one down, in case someone else looks at your phone.'+(talk.told?' Your message is still in the Claude chat, so you may want to delete that chat.':'')+'</p>'}</div><div class="row">${btn('more','I’m OK to keep talking')}${btn('leave','Leave','b go')}</div>`;return}
 if(k==='busy'||k==='wait'){el.innerHTML=`<div id="tail" class="in">${trail}</div>`;return}
 el.innerHTML=`<div id="th" style="--rows:${F.rows}"></div><div id="tail">${trail}${Link.on?S.typed<3?'<button data-a="below" aria-label="Type or talk in Claude’s text box, just below">or say it your own way<svg width="13" height="15" viewBox="0 0 13 15" aria-hidden="true"><path d="M6.500 1.500V13M1.500 8.500L6.500 13.500L11.500 8.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'':Link.wait?'':'<span>Not connected to Claude here</span>'}<span class="heard">${esc(cap(n))} is listening<i class="dot3"><u></u><u></u><u></u></i></span></div>`;
 const box=$('th'),tail=$('tail'),end=performance.now()+3e4,fits=Math.min(F.rows,l.length);let i=0,own=!tail.querySelector('button'),next=performance.now()+BEAT*3;zig=0;
 box.addEventListener('scroll',edges,{passive:true});for(const e of ['pointerdown','touchmove','wheel'])box.addEventListener(e,()=>{handled=performance.now()},{passive:true});
 /* leave them be while the player is reading, scrolling or typing */
 const free=t=>low(box)&&t-handled>4000&&!document.body.classList.contains('hearing')&&!box.matches(':focus-within')&&!(matchMedia('(hover:hover)').matches&&box.matches(':hover'));
 beat=setInterval(()=>{const t=performance.now();if(el.dataset.k!==key)return clearInterval(beat);
  /* never while words are being written or read out, or while the keyboard is up. A voice that forgets to say it has finished can't hold them back for ever */
  if(busy||pen?.on||Link.keys||Voice.on&&t<end){next=t+BEAT*3;return}
  if(t<next||document.hidden)return;
  if(i<fits){float(l[i]);next=t+read(l[i++][1])}
  else if(!own){own=true;tail.classList.add('own');next=t+BEAT*3}
  else if(l.length<=fits||calm&&i>=l.length)clearInterval(beat);
  else if(free(t)){const x=l[i++%l.length];float(x);next=t+BEAT*3+read(x[1])}},100)};
const trail='<i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i>';
/* the little door in the corner always shows where it leads */
const DOOR=()=>view==='talk'?P(at).q?P(at).up:at:view==='mine'?'hall':view!=='room'?'hall':P(at).up||'hall';
let shown='';const corner=()=>{const d=DOOR(),key=[d,S.env,time()].join();if(shown===key)return;shown=key;const n=d==='hall'?HUBS[S.env].name:P(d).name;
 $('back').setAttribute('aria-label','Back to '+n);$('back').innerHTML=`<svg width="42" height="52" viewBox="0 0 42 52" aria-hidden="true"><rect x="2" y="2" width="38" height="49" rx="4" fill="#7c4a33" ${ST}/><svg x="7" y="7" width="28" height="44" inert>${Room(d,{who:d==='hall'?HUBS[S.env].who:who(d),scene:d==='hall'?S.env:'',time:time(),season:seasonNow(),open:1}).replace(/viewBox="[^"]*"/,'viewBox="120 300 180 283" preserveAspectRatio="xMidYMid slice"').replace(/ (data-[a-z]+|tabindex|role|aria-label)="[^"]*"/g,'')}</svg><g class="leaf0"><path d="M7 7H35V51H7Z" fill="${P(d).color||'#f0b93a'}" ${ST}/><path d="M13 14H29V26H13ZM13 32H29V44H13Z" fill="none" stroke="${INK}" stroke-width="1.800"/><circle cx="31" cy="29.500" r="2" fill="${INK}"/></g><path d="M7 51V7H35V51" fill="none" stroke="${INK}" stroke-width="2.600"/></svg>`};
const sheet=g=>`<article class="sheet"><h2>${esc(P(g.at).q?P(g.at).name:'Just talking')}</h2>${g.said.map(t=>`<p>${esc(t)}</p>`).join('')}${(g.asides||[]).map(t=>`<p class="aside">${esc(t)}</p>`).join('')}${g.step?`<p>To try: ${esc(g.step)}${g.tried?' (I did it)':''}</p>`:''}<small>With ${g.who==='robot'?'the robot':esc(nm(g.who))}, ${day(g.t)}</small><button class="b" data-tear="${g.t}">Tear out</button></article>`;

/* ---- moving around ---- */
const show=async(fromDoor)=>{draw();if(!calm)await $('art').animate([{transform:`scale(${fromDoor?.86:1.1})`,opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'}).finished};
const go=async id=>{const p=P(id);if(busy)return;
 if(p.soon){const d=$('art').querySelector(`[data-door="${id}"]`);speak(`${p.name} isn’t open yet. We’re starting with Relationships.`,who('hall'));if(!calm&&d&&opened){Sound.fx('slam');Doors.slam(d);setTimeout(()=>{if(!busy&&d.isConnected&&opened)Doors.swing(d,Doors.OPEN,420)},1100)}return}
 busy=true;clearTimeout(welcome.t);const from=at,enter=()=>{opened='';at=id;p.q?sit():(view='room',talk=null,speak(p.say,who(id)))};
 if(calm){enter();busy=false;return show(true)}
 const n=S.walks++,quick=walked.has(id);walked.add(id);
 try{await Travel.go({room:from,id,trick:n,quick,fx:Sound.fx,swap:()=>{enter();draw()}})}catch(e){console.error(e);if(at!==id)enter();draw()}
 busy=false;landed=performance.now();speak(line,who(at),true);welcome();if(talk)share()};
const walked=new Set();
/* a tap that hurried the walk along must not also press whatever is waiting in the next room */
let pressed=0,landed=0;document.addEventListener('pointerdown',e=>{pressed=e.timeStamp},true);
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail&&pressed<landed+250){e.preventDefault();e.stopPropagation()}},true);
const room=async(id,t)=>{const from=at,was=view==='talk'||P(at).up?$('art').firstElementChild:null,walk=!calm&&P(id).doors?.includes(from);if(walk)busy=true;opened='';at=id;view='room';talk=null;speak(t||hello1(),who(id));if(!walk)return show();const a=was?.getBoundingClientRect();draw();busy=true;document.body.classList.add('going');try{await Travel.back(id,from,was,a)}finally{busy=false;document.body.classList.remove('going');speak(line,who(id),true);welcome(260)}};
/* swiping sideways */
const land=i=>{opened='';if(i)S.env=SPOTS[i];view=i?'room':'mine';at='hall';if(i)speak(hello1(),who(at));else speak(S.pages.length?'This one’s all yours. Tap a notebook to look back.':'This one’s all yours. Your notebooks will live here.','robot');draw()};
const setX=x=>$('scene').style.setProperty('--x',x+'px');
const slide=async(to,x=0)=>{const i=spot(),d=Math.sign(to-i);if(busy||!hub())return;S.nudged=true;
 const small=document.body.classList.contains('roomy'),side=$('sides').querySelector(`[data-d="${d}"]`),t={duration:calm?1:260,easing:'cubic-bezier(.2,.75,.3,1)',fill:'forwards'},look=(px,k)=>({transform:`translateX(${px}px) scale(${small?1-.2*k:1})`,opacity:small?1-.5*k:1});
 if(!d||!side){const a=[$('art'),...$('sides').children].map(e=>{const n=+e.dataset.d||0;return e.animate([look(n*stepW+x,n?1:0),look(n*stepW,n?1:0)],t)});setX(0);await Promise.all(a.map(z=>z.finished));a.forEach(z=>z.cancel());return}
 busy=true;Sound.fx('whoosh');$('bubble').style.opacity=0;
 if(Math.abs(to-i)>1)side.innerHTML=pane(to);
 const a=[$('art').animate([look(x,0),look(-d*stepW,1)],t),side.animate([look(d*stepW+x,1),look(0,0)],t)],o=$('sides').querySelector(`[data-d="${-d}"]`);if(o)a.push(o.animate([look(-d*stepW+x,1),{...look(-2*d*stepW,1),opacity:0}],t));
 await Promise.all(a.map(z=>z.finished));setX(0);busy=false;land(to);a[0].cancel();$('bubble').style.opacity=''};
const back=()=>{if(busy)return;const b=$('back');b.classList.add('op');setTimeout(()=>b.classList.remove('op'),700);
 if(view==='talk'){if(talk.phase!=='help')keepIt();return leave()}if(view==='mine')return slide(SPOTS.indexOf(S.env));if(view!=='room')return room('hall');room(P(at).up||'hall')};

/* ---- talking ---- */
const blank=()=>{const t=Date.now();return {phase:'ask',mood:'calm',said:[],used:[],log:[],unsent:[],choices:[],replies:{},asides:[],page:t,visit:t}};
/* one line from an earlier talk somewhere else, brought up once. Talks that showed phone numbers never are, and the sex life rooms keep theirs to themselves */
const earlier=()=>{const g=S.pages.findLast(g=>g.at!==at&&!g.hush&&!g.told&&Date.now()-g.t>108e5&&Date.now()-g.t<60*864e5&&(root(g.at)!=='sex'||root(at)==='sex')&&g.said.some(t=>!CHECK.includes(t)));if(!g)return '';g.told=true;const t=g.said.find(t=>!CHECK.includes(t));return `You told ${g.who===who(at)?'me':g.who==='robot'?'the robot':nm(g.who)} “${t.length>90?t.slice(0,88).trimEnd()+'…':t}”.`};
const sit=()=>{view='talk';const p=P(at),m=S.mem[at];talk=blank();
 if(!p.q){const e=earlier();talk.phase=e?'recall':'open';tell(e?`Good to see you. ${e} How is that now?`:'You don’t need a door to talk. What’s going on?');return}
 if(m&&(m.said||m.step&&!m.tried)){talk.phase='recall';talk.step=!m.tried&&m.step;tell(talk.step?`Good to see you. You were going to try this: “${m.step}”. How did it go?`:`Good to see you. Last time you said “${m.said}”. How is it now?`)}else{const e=earlier();tell(e?`${e} I hope that’s a bit lighter now. So, ${p.name.toLowerCase()}. ${p.q}`:p.q)}};
const tell=t=>{speak(t,who(at));talk.log.push(['them',plain(say(t))])};
const hear=async(mine,re,mood,next,keep=true,aside='')=>{busy=true;next??=P(at).q?'ask':'open';if(next!=='help')talk.log.push(['me',mine]);if(keep){talk.said.push(mine);talk.unsent.push(mine)}
 talk.phase='busy';talk.mood=keep?'write':'listen';draw();await wait(keep?1500:900);
 talk.mood=mood||'care';talk.phase=next;busy=false;if(aside)jot(aside);if(next==='help'){hushed();talk.help='partner';talk.told=false;speak(re,who(at))}else tell(re);draw()};
/* the host's own line about it goes straight into the notebook */
const jot=t=>{talk.asides=[...talk.asides,say(t)].slice(-5)};
const CHECK=['I tried it','A bit better','About the same'],topic=()=>talk.said.find(t=>!CHECK.includes(t));
const mine=()=>S.pages.find(p=>p.t===talk.page);
const hushed=()=>{talk.hush=true;const g=mine();if(g)g.hush=true;if(P(at).q)remem(at)};
/* every talk saves itself, one page a visit, a line at a time */
const keepIt=()=>{const p=P(at);let g=mine();if(!talk.said.length&&!g)return;if(!g){g={at,who:who(at),t:talk.page};S.pages.push(g)}
 g.said=talk.said.slice(-8);g.asides=talk.asides;if(talk.hush)g.hush=true;if(talk.stepped&&g.step!==talk.stepped){g.step=talk.stepped;g.tried=false}if(p.q){if(talk.hush)remem(at);else{const said=topic()||S.mem[at]?.said||g.said[0];S.mem[at]={said,step:g.step,tried:g.tried,t:g.t}}}};
const leave=()=>{const p=P(at);room(p.q?p.up:at,talk.phase!=='help'&&mine()?'It’s in your notebook. Come back any time.':'Come back any time.')};
const spotAt=(x,y)=>{const a=$('art').getBoundingClientRect();return [a.left+(x-F.x)*F.k,a.top+(y-F.y)*F.k]};

/* ---- cards ---- */
const card=(h,hold)=>{const d=$('card');d.dataset.hold=hold?1:'';d.innerHTML=h+`<div class="row" style="margin-top:14px"><button class="b go" data-close>Close</button></div>`;if(!d.open)d.showModal();d.scrollTop=0};
const book=id=>{const l=S.pages.filter(p=>shelf(p.at)===id).reverse();if(!l.length)return $('card').close();card(l.map(sheet).join(''))};
const help=()=>card(`<h2>Talk to a real person</h2><p>Everyone in here is made up. They listen, but they aren’t therapists and can’t treat anything.</p><p class="big">US: call or text 988, any time.</p><p>In danger now? Call 911, or 999 or 112 elsewhere.</p><p>Not safe with a partner? In the US, call 1-800-799-7233 or text START to 88788.</p><p>Outside the US, findahelpline.com lists numbers for your country.</p>`,1);

const tear=g=>{S.pages=S.pages.filter(p=>p!==g);remem(g.at);S.sent.forEach(x=>{if(g.said.includes(x.text))x.text=''});Sound.fx('page')};
const empty=()=>card(`<h2>Empty everything?</h2><p>This clears every notebook and everything the game remembers on this device. Your Claude chats stay in Claude.</p><button class="b" data-wipe>Yes, empty it all</button>`);

/* ---- taps ---- */
const SERIOUS=/suicid|kill|hurt(ing)? (me|myself)|self.?harm|end (it all|my life)|(hits?|hitting|beats?|chok\w+|threat\w+|rap\w+|forc\w+) (me|us)|want to die|not safe|scared of|afraid of (him|her|them)/i;
const ACT={talk:()=>{sit();show(true)},back,help,empty,think:()=>sendTo('What do you think?',true),
 unsure:()=>hear('I’m not sure','That’s all right. What’s the first thing that comes to mind?','smile',undefined,false),
 more:()=>{talk.phase=P(at).q?'ask':'open';talk.mood='listen';tell('I’m listening. What else?');draw()},leave,
 below:()=>{const t=$('tail');t.classList.remove('down');void t.offsetWidth;t.classList.add('down');speak('Tap Claude’s text box, just below, and tell me in your own words.',who(at))},
 lost:()=>{talk.lost=true;hear('I don’t know where to start',at==='hall'?'That’s fine, most people don’t. Which door makes you sigh? Start there.':'That’s fine, most people don’t. Look at the doors. Which one makes you sigh?','smile','open',false)}};
const run=a=>{if(busy)return;const [k,v]=[a.split(':')[0],a.split(':').slice(1).join(':')];
 if(k==='them'){S.them=v;speak(v?P('partner').say:'Of course. What do you call them?',who(at));draw()}
 else if(k==='spot')slide(+v)
 else if(k==='say'){const x=P(at).a[v],n=P(at).n?.[v];if(x[3]!=='help')talk.used.push(+v);if(x[3]==='help')hear(x[0],x[1],'care','help',false);else hear(x[0],x[1],x[2],undefined,true,n)}
 /* Claude wrote the answer to each suggestion ahead of time, so a tap plays it at once and sends nothing. Without one, or for anything serious, Claude is asked */
 else if(k==='pick'){const t=talk.choices[v],r=has(talk.replies,t)&&!SERIOUS.test(t)?talk.replies[t]:'';if(!r)return sendTo(t);talk.choices=[];hear(t,r,'care')}
 else if(k==='r'&&!P(at).q){if(v==='else'){talk.phase='open';tell('Of course. What’s going on?');draw()}else hear(v==='better'?'A bit better':'About the same',v==='better'?'I’m glad. What changed?':'Thanks for telling me. What’s the hardest part today?',v==='better'?'smile':'care','open',false)}
 else if(k==='r'){const m=S.mem[at];if(v==='else'||!m){if(!P(at).q)return;talk.phase='ask';tell(P(at).q);draw()}else if(v==='tried'){m.tried=true;const g=S.pages.findLast(p=>p.at===at&&p.step===m.step);if(g)g.tried=true;hear('I tried it','Good for you. What happened?','smile')}else{if(v==='notyet')talk.stepped=m.step;hear({notyet:'Not yet',better:'A bit better',same:'About the same'}[v],{notyet:'That’s fine, it’ll keep. What’s on your mind today?',better:'I’m glad. What changed?',same:'Thanks for coming back to it. What’s the hardest part today?'}[v],v==='same'?'care':'smile','ask',v!=='notyet')}}
 else ACT[k]?.()};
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
 $('prev').addEventListener('click',()=>slide(spot()-1));$('next').addEventListener('click',()=>slide(spot()+1));
 addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&hub()&&!document.querySelector('dialog[open]')&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&SPOTS[spot()+d]){e.preventDefault();slide(spot()+d)}});
 /* open doors lean a little further when a mouse is over them */
 $('art').addEventListener('pointerover',e=>{const g=e.target.closest('[data-door]');if(e.pointerType==='mouse'&&g&&!busy&&!g.contains(e.relatedTarget)&&!P(g.dataset.door).soon)opened&&Doors.swing(g,Doors.WIDE,180)});
 $('art').addEventListener('pointerout',e=>{const g=e.target.closest('[data-door]');if(e.pointerType==='mouse'&&g&&!busy&&!g.contains(e.relatedTarget)&&!P(g.dataset.door).soon)opened&&Doors.swing(g,Doors.OPEN,200)})}
/* anywhere else, dragging to the right goes back through the corner door */
{let p=null;const m=document.querySelector('main'),set=x=>{$('art').style.translate=x?x+'px':'';$('back').style.setProperty('--open',Math.min(1,x/110))},home=()=>{const x=parseFloat($('art').style.translate)||0;set(0);$('back').style.removeProperty('--open');if(x&&!calm)$('art').animate([{translate:x+'px'},{translate:'0px'}],{duration:200,easing:'ease-out'})};
 m.addEventListener('pointerdown',e=>{p=e.pointerType!=='mouse'&&e.isPrimary&&!busy&&!hub()&&!e.target.closest('.t,.b')?{x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,on:false}:null});
 m.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const x=e.clientX-p.x,y=e.clientY-p.y;if(!p.on){if(Math.abs(y)>12&&Math.abs(y)>Math.abs(x)||x<-12)return p=null;if(x<12)return;p.on=true;try{m.setPointerCapture(p.id)}catch{}}set(Math.max(0,x)*.6)});
 const end=e=>{if(!p||e.pointerId!==p.id)return;const q=p,x=e.clientX-q.x;p=null;if(!q.on)return;stop=e.timeStamp;home();if(e.type==='pointerup'&&(x>90||x>36&&x/(e.timeStamp-q.t)>.5))back()};let stop=0;
 m.addEventListener('pointerup',end);m.addEventListener('pointercancel',end);m.addEventListener('click',e=>{if(e.isTrusted&&e.timeStamp-stop<60){e.stopPropagation();e.preventDefault()}},true)}
/* the first time, the row leans over to show there is more */
const nudge=()=>{if(S.nudged||calm)return;setTimeout(()=>{if(S.nudged||busy||!S.in||!hub()||$('card').open||Link.poster)return;S.nudged=true;save();const k=[0,-58,-58,0];[$('art'),...$('sides').children].forEach(e=>{const n=+e.dataset.d||0,r=getComputedStyle(e).transform,b=r==='none'?'':r;e.animate(k.map(x=>({transform:`translateX(${x}px) ${b}`})),{duration:1000,easing:'ease-in-out'})})},1500)};
$('art').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();poke(e.target)}});
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.classList.contains('t')&&!busy){if(b.classList.contains('gone'))return;said(b)}run(b.dataset.a)});
/* a tapped thought flies over to whoever is listening */
const said=b=>{if(calm)return;const a=b.getBoundingClientRect(),[x,y]=spotAt(215,430),c=b.cloneNode(true);c.style.cssText=`position:fixed;z-index:9;left:${a.left}px;top:${a.top}px;width:${a.width}px;bottom:auto;right:auto;margin:0;animation:none;pointer-events:none`;document.body.append(c);c.animate([{transform:'none',opacity:1},{opacity:1,offset:.6},{transform:`translate(${x-a.left-a.width/2}px,${y-a.top-a.height/2}px) scale(.3)`,opacity:0}],{duration:520,easing:'cubic-bezier(.5,0,.7,.6)'}).finished.finally(()=>c.remove())};
/* Claude's text box is outside the game, but we can tell when they go to it: the thoughts leave and the host listens.
   They come back when the keyboard goes down, when the player comes back to the picture, or on a phone if no keyboard ever came up */
let ear=0,up=false;const unhear=()=>{clearTimeout(ear);document.body.classList.remove('hearing')};
addEventListener('blur',()=>{if(view==='talk'&&Link.on&&idle()){box={at,t:Date.now()};document.body.classList.add('hearing');clearTimeout(ear);if(matchMedia('(pointer:coarse)').matches)ear=setTimeout(()=>{if(!Link.keys)unhear()},8e3)}});
for(const k of ['focus','pointerdown'])addEventListener(k,unhear,true);addEventListener('pointermove',e=>{if(e.pointerType==='mouse')unhear()});
const keyed=()=>{if(up&&!Link.keys)unhear();up=!!Link.keys};
$('back').addEventListener('click',back);
$('sound').addEventListener('click',()=>{Sound.toggle(!Sound.on,view==='mine'?'mine':root(at),view==='talk'&&P(at).wet);if(!Sound.on)Voice.stop();bell()});
$('bubble').addEventListener('click',()=>pen?.end());
$('card').addEventListener('click',e=>{const t=e.target,c=s=>t.closest(s);let b;
 if(t===$('card')||c('[data-close]'))return $('card').close();
 if(b=c('[data-tear]')){const g=S.pages.find(p=>p.t==b.dataset.tear);if(!g)return;tear(g);draw();book(shelf(g.at))}
 else if(c('[data-wipe]')){const n=S.sent.filter(x=>!x.done&&Date.now()-x.t<3e5).length;S={...fresh(),in:true,allowed:S.allowed,skip:n?{n,till:Date.now()+3e5}:null};mail=[];asked=0;talk=null;$('card').close();speak('All clear. A fresh start.','robot');draw()}});
const enter=loud=>{S.in=true;$('hi').close();if(loud)Sound.toggle(true,'hall');save();art();panel();speak(line,who(at),true);welcome();nudge()};
$('loud').addEventListener('click',()=>enter(true));$('hush').addEventListener('click',()=>enter(false));$('hi').addEventListener('cancel',e=>e.preventDefault());
let sized='';new ResizeObserver(()=>{const e=$('scene'),k=e.clientWidth+'x'+e.clientHeight;if(k===sized)return;sized=k;if(view==='talk'&&!busy){art();panel()}ending()}).observe($('scene'));
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(busy)Travel.skip();else{art();panel()}ending()},200);Link.on?Link.refit():short()});
addEventListener('focusin',()=>setTimeout(()=>Link.on&&Link.refit(),60));addEventListener('focusout',()=>setTimeout(()=>Link.on&&Link.refit(),60));
const short=()=>{const s=getComputedStyle(document.body);document.documentElement.classList.toggle('short',innerHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)<700)};
setInterval(()=>{if(!busy&&view==='room')art()},6e5);

/* ---- the part where Claude answers ---- */
const cap=t=>t[0].toUpperCase()+t.slice(1);
const title=()=>P(at).q?P(P(at).up).name+', '+P(at).name:placeName(),name=()=>who(at)==='robot'?'the robot':nm(who(at));
const past=l=>l.map(p=>`${day(p.t)}, ${P(p.at).name}, with ${nm(p.who)}: ${p.said.slice(-4).map(t=>`"${t}"`).join(' ')}${p.step?` Small step they chose: "${p.step}"${p.tried?' (done)':''}.`:''}`).join('\n');
const clock=()=>{const h=new Date().getHours();return h<5?'the middle of the night':h<8?'early morning':h<12?'morning':h<17?'afternoon':h<21?'evening':'late evening'};
const about=()=>{const w=who(at),l=S.pages.filter(p=>p.at===at&&!p.hush&&p.t<(talk?.visit??1/0)).slice(-3),show=talk&&talk.phase!=='help';
 return `${cards(w,at)}${view==='mine'?' They are looking at their notebooks.':''}\nIt is ${clock()}. ${S.pages.some(p=>Date.now()-p.t>108e5)?'They have been here before.':'This looks like their first visit.'}${S.them?` They call their partner their ${S.them}.`:''}`
 +(show&&talk.log.length?`\nThe talk so far, some of it ready-made:\n${talk.log.slice(-10).map(x=>(x[0]==='me'?'Player: ':'You: ')+x[1]).join('\n')}`:'')
 +(talk&&l.length?`\nTheir notebook for this topic, from earlier visits:\n${past(l)}`:'')};
let sh;const share=()=>{clearTimeout(sh);if(Link.on)sh=setTimeout(()=>Link.tell(about()),350)};
const keepLive=()=>{const k=talk.phase;S.live=!Link.on||k==='help'?null:{code:Link.code,at,t:Date.now(),talk:{...talk,log:talk.log.slice(-20),phase:k==='busy'?(P(at).q?'ask':'open'):k}}};

/* no answer: the talk quietly opens up again, with the same thoughts to tap. A late answer still lands */
const giveUp=t=>{asked=0;clearTimeout(poke1);if(talk?.phase!=='wait')return;talk.choices=talk.could||[];talk.phase='claude';talk.mood='care';speak(t,who(at));draw()};
const LOST='Sorry, I lost my thread. Say that again?';
let box=null;
const unsend=id=>{S.sent=S.sent.filter(x=>x.id!==id)};
const waitFor=async text=>{const id=asked=Date.now()+Math.random();S.sent=S.sent.filter(x=>Date.now()-x.t<36e5);S.sent.push({id,at,t:Date.now(),text:talk.mine?talk.said.at(-1):''});save();clearTimeout(poke1);
 poke1=setTimeout(()=>{if(asked===id)giveUp(LOST)},75e3);
 await Link.tell(about());const ok=await Link.send(text,title()+', with '+name(),about());if(!ok){unsend(id);save()}return [ok,()=>asked===id]};
const sendTo=async(text,filler)=>{if(!idle())return;if(!Link.on)return hear(text,'Claude isn’t connected here, so I can’t answer that.','listen');
 const body=[...talk.unsent,text].join('\n'),had=talk.unsent;talk.unsent=[];talk.could=talk.choices;talk.choices=[];talk.log.push(['me',text]);if(!filler)talk.said.push(text);
 talk.phase='wait';talk.mood='write';talk.told=true;talk.mine=!filler;draw();const t=talk,[ok,same]=await waitFor(body);
 if(ok||!same()||talk!==t)return;t.unsent=had;t.log.pop();if(!filler)t.said.pop();giveUp('I didn’t catch that. Say it again, or type it just below.')};

/* an answer from Claude has arrived: take the player to it */
const tidy=t=>String(t).replace(/__/g,'**').replace(/`/g,'').replace(/^#{1,6}\s+/gm,'').replace(/\n{3,}/g,'\n\n').trim(),clean=t=>plain(tidy(t)).trim();
const list=(l,n,m)=>(Array.isArray(l)?l:[]).filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim().slice(0,n)).slice(0,m);
const held=()=>{const now=mail.some(m=>m.support);return busy||$('hi').open||Link.poster||!S.in||!now&&$('card').open&&$('card').dataset.hold};
/* what a visit leaves behind always comes from the newest page that is still there */
const remem=id=>{const g=P(id).q&&S.pages.findLast(p=>p.at===id&&!p.hush);if(g)S.mem[id]={said:g.said.find(t=>!CHECK.includes(t))||g.said[0]||'',step:g.step,tried:g.tried,t:g.t};else delete S.mem[id]};
/* someone may be in danger: forget everything they sent since the last ordinary answer, and the line before it */
const forget=e=>{const done=S.sent.findLast(x=>x.done),gone=S.sent.filter(x=>x.text&&(!x.done||x===done||x===e)).map(x=>x.text),no=t=>!gone.includes(t);
 if(talk){talk.said=talk.said.filter(no);talk.unsent=talk.unsent.filter(no);talk.log=talk.log.filter(x=>no(x[1]));talk.asides=[]}
 S.pages.forEach(p=>{const n=p.said.length;p.said=p.said.filter(no);if(p.said.length<n)p.asides=[]});S.pages=S.pages.filter(p=>p.said.length||p.step);for(const k in S.mem)if(!no(S.mem[k].said))remem(k);S.sent=[]};
/* which message is this an answer to? Claude names the room; otherwise the one we are waiting for, or the latest */
const source=m=>{const l=S.sent.filter(x=>!x.done);return m.from&&l.findLast(x=>x.at===m.from)||l.find(x=>x.id===asked)||l.findLast(x=>Date.now()-x.t<3e5)};
const pump=()=>{if(!mail.length||held())return;const m=mail.shift(),text=clean(m.text),help=['crisis','partner'].includes(m.support)?m.support:'';if(!text)return pump();
 if(S.skip){const s=S.skip;if(--s.n<1||Date.now()>s.till)S.skip=null;save();if(!help&&Date.now()<s.till)return}
 const e=source(m),waited=!!e;if(e)e.done=true;clearTimeout(poke1);asked=0;S.allowed=true;if(!Link.keys)unhear();
 if(talk?.phase==='help'&&!help){speak(text,who(at),true);S.sent=[];return save()}
 if($('card').open)$('card').close();
 const want=has(PLACES,m.go)&&!P(m.go).soon?m.go:e?e.at:view!=='talk'&&box&&Date.now()-box.t<3e5?box.at:'',to=want&&want!==at?want:'';box=null;
 if(help)forget(e);
 if(to||view!=='talk'){if(talk)keepIt();if(to)at=to;else if(view==='mine')at='hall';view='talk';talk=blank();$('art').getAnimations().forEach(a=>a.cancel());$('art').animate([{opacity:0},{opacity:1}],calm?0:350);if(to)Sound.fx('door')}
 talk.choices=list(m.choices,60,3);talk.replies=Object.fromEntries(talk.choices.map((c,i)=>[c,help?'':tidy(arr(m.replies)[i]||'')]).filter(x=>plain(x[1]).trim()));talk.unsent=[];talk.told=true;const step=list([m.step],90,1)[0];if(step)talk.stepped=step;
 if(help){hushed();talk.help=help;talk.phase='help';talk.mood='care';speak(text,who(at),true)}
 else{const note=list([m.note],90,1)[0];if(!waited)S.typed++;const aside=list([m.aside],110,1)[0];if(!waited&&note){talk.said.push(note);S.sent.push({at,t:Date.now(),text:note,done:true})}else if(waited&&talk.mine&&note&&talk.said.at(-1)?.length>90){talk.said[talk.said.length-1]=note;e.text=note}
  const last=S.sent.findLast(x=>x.done);S.sent=S.sent.filter(x=>!x.done||x===last);
  if(aside)jot(aside);
  talk.phase='claude';talk.mood=['calm','smile','care','listen'].includes(m.mood)?m.mood:'care';Sound.fx('ding');speak(tidy(m.text),who(at),true);talk.log.push(['them',text])}
 talk.mine=false;draw()};
setInterval(pump,400);
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{S=load(e.newValue);if(view!=='talk'&&!busy)art()}catch{}});

/* pick a talk back up if the screen was reloaded, or file it if it is an old one */
const ready=code=>{Link.wait=false;try{resume(code)}catch{S.live=null;at='hall';view='room';talk=null;speak(hello1(),who(at))}draw()};
const resume=code=>{const l=S.live;S.live=null;
 if(l&&PLACES[l.at]&&l.talk){if(l.code===code&&Date.now()-l.t<36e5&&view==='room'){at=l.at;view='talk';talk={...blank(),...l.talk};talk.visit=l.talk.visit||talk.page;if(!['ask','recall','open','claude','wait'].includes(talk.phase))talk.phase=P(at).q?'ask':'open';const last=talk.log.findLast(x=>x[0]==='them');speak(last?last[1]:'',who(at),true);
   if(talk.phase==='wait'){const id=asked=S.sent.findLast(x=>!x.done)?.id||Date.now();poke1=setTimeout(()=>{if(asked===id)giveUp(LOST)},45e3)}}
  else if(view!=='talk'){const was=[at,talk];at=l.at;talk={...blank(),...l.talk};keepIt();[at,talk]=was}}};
const boot=d=>{if(d?.at&&PLACES[d.at]&&!P(d.at).q)at=d.at;Link.wait=true;short();speak(hello1(),who(at));draw();hello();
 Link.start({ready,mail:m=>{mail.push(...m);$('play').textContent='See the answer';pump()},waiting:()=>!!asked,here:()=>S.in&&!Link.poster,spot:()=>({at,who:who(at)}),alone:()=>{Link.wait=false;panel()},lost:()=>{if(view==='room')speak('I can’t reach the server right now. The doors still work.',who(at))},fit:()=>{keyed();short();bell();if(!busy)art();ending();hello()}})};
const hello=()=>{if(!S.in&&!Link.poster&&!$('hi').open)$('hi').showModal();if(Link.poster&&$('hi').open)$('hi').close()};
$('full').addEventListener('click',()=>Link.full());$('play').addEventListener('click',()=>Link.full());
boot();
}
