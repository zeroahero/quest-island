{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,120):ms));

/* ---- what the game remembers, on this device ---- */
const KEY='little-room-1',fresh=()=>({in:false,them:'',time:'auto',wall:'#cdbbec',lamps:{},swap:{},env:'hall',walks:0,nudged:false,mem:{},keeps:[],story:{},pages:[],talks:0,roof:false,letterSeen:0,live:null,sent:[],skip:null});
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],words=l=>arr(l).filter(t=>typeof t==='string');
const only=(o,f)=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>f(k,v)));
const load=t=>{const r=obj(JSON.parse(t||'{}')),s={...fresh(),...r};
 s.in=s.in===true;s.roof=s.roof===true;s.them=['boyfriend','girlfriend','husband','wife','partner'].includes(s.them)?s.them:'';s.time=['morning','day','evening','night'].includes(s.time)?s.time:'auto';s.wall=/^#[0-9a-f]{6}$/i.test(s.wall)?s.wall:fresh().wall;
 s.talks=+s.talks||0;s.walks=+s.walks||0;s.nudged=s.nudged===true;s.env=has(HUBS,s.env)?s.env:'hall';s.letterSeen=+s.letterSeen||0;s.lamps=only(s.lamps,(k,v)=>typeof v==='boolean');s.swap=only(s.swap,(k,v)=>k!=='hall'&&has(PLACES,k)&&has(PEOPLE,v));s.story=only(s.story,(k,v)=>has(PEOPLE,k)&&[0,1,2].includes(v));s.mem=only(s.mem,(k,v)=>has(PLACES,k)&&v&&typeof v==='object');
 s.keeps=arr(s.keeps).filter(k=>Object.values(PLACES).some(p=>p.keep===k));s.pages=arr(s.pages).filter(p=>p&&has(PLACES,p.at)&&has(PEOPLE,p.who)&&Number.isFinite(p.t)&&Array.isArray(p.said)).map(p=>({...p,said:words(p.said)}));
 s.sent=arr(s.sent).filter(x=>x&&has(PLACES,x.at)&&Date.now()-x.t<36e5);const l=obj(s.live),k=obj(l.talk);s.live=has(PLACES,l.at)&&typeof k.phase==='string'?{...l,talk:{...k,said:words(k.said),unsent:words(k.unsent),choices:words(k.choices),steps:words(k.steps),used:arr(k.used),log:arr(k.log).filter(x=>Array.isArray(x)&&typeof x[1]==='string')}}:null;return s};
let S=fresh();try{S=load(localStorage.getItem(KEY))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let at='hall',view='room',talk=null,busy=false,tea=false,joined=[],quietT=0,gift='',line='',mail=[],asked=0,hint='',letterDue=false,poke1=0;

const P=id=>PLACES[id],who=id=>id==='hall'?HUBS[S.env].who:S.swap[id]||P(id).who||(P(id).up?who(P(id).up):'robot'),nm=w=>PEOPLE[w].name;
const say=t=>t.replace(/\{p\}/g,S.them||'partner'),time=()=>S.time==='auto'?timeNow():S.time;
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
const roomO=(v=view,env=S.env)=>({open:!!opened&&opened===spotKey()&&v==='room'&&env===S.env,who:at==='hall'?HUBS[env].who:who(at),scene:v!=='mine'&&at==='hall'?env:'',time:time(),season:seasonNow(),lit:lit(),lamp:lamp(),wall:S.wall,letter:S.pages.length>S.letterSeen,roof:S.roof,keeps:v==='mine'?S.keeps:(P(at).doors||[]).map(d=>P(d).keep).filter(k=>k&&S.keeps.includes(k))});
const pane=i=>i?Room('hall',roomO('room',SPOTS[i])):Room('mine',roomO('mine'));
/* the neighbours wait on either side, ready to be swiped in */
let stepW=0;const sides=()=>{const on=hub(),i=spot(),w=$('scene').clientWidth,h=$('art').clientHeight;stepW=Math.min(w,Math.max(380,h*.835*1.24));$('scene').style.setProperty('--step',stepW+'px');document.body.classList.toggle('roomy',w>stepW+90);
 $('sides').innerHTML=on?[-1,1].filter(d=>SPOTS[i+d]).map(d=>`<div class="pane" data-d="${d}" style="--d:${d}">${pane(i+d)}</div>`).join(''):'';for(const [k,d] of [['prev',-1],['next',1]]){const n=on&&SPOTS[i+d];$(k).hidden=!n;if(n)$(k).setAttribute('aria-label','Go to '+(n==='mine'?'my room':HUBS[n].name))}};
let wasWide;const wideNow=()=>$('art').clientWidth>$('art').clientHeight*1.1;
const art=()=>{const v=view;$('art').innerHTML=v==='mine'?Room('mine',roomO()):v==='roof'?Roof({season:seasonNow()}):v==='room'?Room(at,roomO()):TalkScene(at,{set:at==='hall'?HUBS[S.env].set:'',who:who(at),mood:talk.mood,time:time(),season:seasonNow(),lamp:lamp(),tea,wide:wasWide=wideNow()});
 if(gift){$('art').querySelector(`[data-keep="${gift}"]>*`)?.classList.add('gift');gift=''}
 const s=SKY[time()];document.body.style.setProperty('--top',s.top);document.body.style.setProperty('--low',s.low);
 document.body.className=[v,time(),time()==='night'||v==='roof'?'dark':'',talk?'m-'+talk.mood:'',quietT?'quiet':'',hub()?'hub':'',document.body.classList.contains('going')?'going':''].join(' ');sides();
 if(v==='roof'){document.body.style.setProperty('--top','#141a40');document.body.style.setProperty('--low','#3b3a72')}
 Sound.place(v==='mine'?'mine':v==='roof'?'roof':root(at),v==='talk'&&P(at).wet)};
const speak=(t,w,raw)=>{line=raw?t:say(t);const b=$('bubble');b.hidden=!t;b.classList.toggle('long',line.length>170);b.innerHTML=(w&&w!=='robot'?`<b>${esc(nm(w))}</b>`:'')+`<span>${esc(line)}</span>`;b.classList.remove('say');void b.offsetWidth;b.classList.add('say')};
const btn=(a,t,c='b')=>`<button class="${c}" data-a="${a}">${esc(say(t))}</button>`;
const foot=t=>t?`<p class="foot">${t}</p>`:Link.on||Link.wait?'':'<p class="foot">Not connected to Claude here.</p>';
const dots=()=>`<nav class="dots" aria-label="Places">${SPOTS.map((k,i)=>`<button data-a="spot:${i}" aria-label="${esc(i?HUBS[k].name:'My room')}" ${i===spot()?'aria-current="true"':''}>${i?'<i></i>':'<svg width="20" height="19" viewBox="0 0 20 19" aria-hidden="true"><path d="M2 9L10 2L18 9M4.500 8V17H15.500V8" fill="currentColor" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>'}</button>`).join('')}</nav>`;
const bell=()=>{$('sound').classList.toggle('off',!Sound.on);$('sound').setAttribute('aria-pressed',Sound.on)};
let drawn='';const panel=()=>{let h='';const typed=$('mine')&&drawn===talk?.phase?$('mine').value:'';drawn=talk?.phase||'';
 if(view==='room'){
  if(at==='partner'&&!S.them)h=`<p class="lead">First, what do you call them?</p><div class="row">${['boyfriend','girlfriend','husband','wife','partner'].map(t=>btn('them:'+t,t[0].toUpperCase()+t.slice(1))).join('')}</div>`;
  else h=(at==='hall'?dots():'')+`<div class="row">${btn('talk','Sit and talk','b go big')}</div>`+foot(at==='hall'&&!S.pages.length?'Tap a door, or swipe to look around.':'')}
 if(view==='mine')h=dots()+`<div class="row">${['#cdbbec','#f0a58c','#f2cf7e','#9fcfae','#9cc3ea','#4f5688'].map((c,i)=>`<button class="sw" style="background:${c}" data-a="wall:${c}" aria-pressed="${S.wall===c}" aria-label="Wall colour ${['lilac','coral','yellow','green','blue','night blue'][i]}"></button>`).join('')}</div><div class="row">${btn('books','My notebooks')}${S.pages.length?btn('letter',S.pages.length>S.letterSeen?'New letter':'Letter'):''}${S.roof?btn('roof','The roof'):''}</div>`;
 if(view==='roof')h=`<p class="lead">You found the roof. Tap the stars to join them up.</p><div class="row">${btn('stars','Clear the sky')}${btn('back','Climb back down','b go')}</div>`;
 if(view==='talk')h=talkPanel();
 $('panel').innerHTML=h;if(typed&&$('mine'))$('mine').value=typed;$('panel').scrollTop=0;const l=$('panel').querySelector('.log');if(l)l.scrollTop=9e9;
 $('title').textContent=view==='mine'?'My room':view==='roof'?'The roof':view==='talk'&&P(at).q?P(at).name:placeName();
 $('back').hidden=view==='room'&&at==='hall';bell()};
const draw=()=>{art();panel();welcome();if(talk)keepLive();else if(Link.on&&S.live?.code===Link.code)S.live=null;save();share()};
const talkPanel=()=>{const p=P(at),k=talk.phase,w=who(at),n=w==='robot'?'the robot':nm(w),log=`<div class="log">${talk.log.map(l=>`<p class="${l[0]}">${esc(l[1])}</p>`).join('')}</div>`;
 if(k==='busy')return log+`<p class="lead">${talk.mood==='write'?'Writing it down':'Listening'}</p>`;
 if(k==='wait')return log+`<p class="lead">${esc(cap(n))} is ${talk.mood==='write'?'writing':'listening'}</p>${hint?`<p class="foot">${hint}</p><div class="row">${btn('unwait','Stop waiting')}</div>`:''}`;
 if(k==='claude')return log+(talk.choices||[]).map((c,i)=>btn('pick:'+i,c,'b pick')).join('')+`<div class="row">${btn('type',talk.choices?.length?'Say it my own way':'Tell '+n+' more')}${btn('finish','Finish up','b go')}</div>`+(talk.sorry?foot(talk.sorry):'');
 if(k==='below')return log+`<p class="lead">Type or talk in the box below.<br>${esc(cap(n))} will answer up here.</p><div class="row">${btn('cancel','Never mind')}</div>`;
 if(k==='ask')return log+(p.a||[]).map((a,i)=>talk.used.includes(i)?'':btn('say:'+i,a[0],'b pick')).join('')+`<div class="row">${btn('type','Say it my own way')}${talk.said.length?btn('finish','Finish up','b go'):''}</div>`;
 if(k==='recall')return log+(talk.step?[['r:tried','I tried it'],['r:notyet','Not yet']]:[['r:better','A bit better'],['r:same','About the same']]).map(r=>btn(r[0],r[1],'b pick')).join('')+btn('r:else','Something else today','b pick');
 if(k==='open')return log+btn('lost','I don’t know where to start','b pick')+btn('quiet','I just want to sit for a bit','b pick')+btn('type','Say it my own way','b pick');
 if(k==='reply')return log+`<div class="row">${Link.on?btn('think','Ask '+n,'b go'):''}${btn('type','Tell '+n+' more')}${p.q&&talk.used.length<3?btn('more','Something else'):''}${btn('finish','Finish up')}</div>`+foot(Link.on?`That was ready-made. Ask ${esc(n)}, and Claude answers.`:'');
 if(k==='type')return log+`<textarea id="mine" aria-label="What you want to say" placeholder="Type here"></textarea><div class="row">${btn('send','Say it','b go')}${btn('cancel','Never mind')}</div>`;
 if(k==='help')return `<div class="card">${talk.help==='crisis'?'<p class="big">Call or text 988</p><p>US, free, day or night. Elsewhere, findahelpline.com lists numbers for your country. In danger now? Call 911, or 999 or 112.</p>':'<p class="big">Call 1-800-799-7233</p><p class="big">or text START to 88788</p><p>US, free, day or night. Elsewhere, findahelpline.com lists numbers. In danger now? Call 911, or 999 or 112.</p>'}${talk.help==='crisis'?'':'<p>I haven’t written this one down, in case someone else looks at your phone.'+(talk.told?' Your message is still in the Claude chat, so you may want to delete that chat.':'')+'</p>'}</div><div class="row">${btn('more','I’m OK to keep talking')}${btn('leave','Leave','b go')}</div>`;
 if(k==='end')return `<p class="lead">How would you like to finish?</p><div class="ends">${btn('step','One small step')}${btn('page','Keep a page')}${btn('quiet','A quiet minute')}${btn('letgo','Let something go')}</div><div class="row">${btn('leave','That’s all for today','b go')}</div>`;
 if(k==='step')return `<p class="lead">Pick one, and make it easy.</p>`+steps().map((t,i)=>btn('step:'+i,t,'b pick')).join('')+`<div class="row">${btn('ownstep','Write my own')}${btn('ends','Back')}</div>`;
 if(k==='ownstep')return `<input type="text" id="mine" maxlength="90" aria-label="Your small step" placeholder="One small thing I’ll try"><div class="row">${btn('savestep','Write it down','b go')}${btn('step','Back')}</div>`;
 if(k==='page')return (mine()?sheet(mine()):'<p class="lead">Nothing to keep yet. That’s fine.</p>')+`<div class="row">${btn('ends',mine()?'Keep it':'Back','b go')}</div>`;
 if(k==='quiet')return `<div class="breath"></div><p class="lead" id="breathe">Breathe in</p><div class="row">${btn('enough','That’s enough','b go')}</div>`+foot('One minute. Nobody needs anything from you.');
 if(k==='letgo')return `<textarea id="mine" aria-label="What you want to let go of" placeholder="Write what you want to be rid of"></textarea><div class="row">${btn('burn','Burn it','b go')}${btn('boat','Send it off on a boat','b go')}${btn('ends','Back')}</div>`+foot('This is never saved.');
 return ''};
const sheet=(g,tear)=>`<article class="sheet"><h2>${esc(P(g.at).q?P(g.at).name:'Just talking')}</h2>${g.said.map(t=>`<p>${esc(t)}</p>`).join('')}${g.step?`<p>To try: ${esc(g.step)}${g.tried?' (I did it)':''}</p>`:''}<small>With ${g.who==='robot'?'the robot':esc(nm(g.who))}, ${day(g.t)}</small>${tear?`<button class="b" data-tear="${g.t}">Tear out</button>`:''}</article>`;

/* ---- moving around ---- */
const show=async(fromDoor)=>{draw();if(!calm)await $('art').animate([{transform:`scale(${fromDoor?.86:1.1})`,opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'}).finished};
const go=async id=>{const p=P(id);if(busy)return;
 if(p.soon){const d=$('art').querySelector(`[data-door="${id}"]`);speak(`${p.name} isn’t open yet. We’re starting with Relationships.`,who('hall'));if(!calm&&d&&opened){Sound.fx('slam');Doors.slam(d);setTimeout(()=>{if(!busy&&d.isConnected&&opened)Doors.swing(d,Doors.OPEN,420)},1100)}return}
 busy=true;clearTimeout(welcome.t);const from=at,enter=()=>{opened='';at=id;tea=false;p.q?sit():(view='room',talk=null,speak(p.say,who(id)))};
 if(calm){enter();busy=false;return show(true)}
 const n=S.walks++,quick=walked.has(id);walked.add(id);
 try{await Travel.go({room:from,id,trick:n,quick,fx:Sound.fx,swap:()=>{enter();draw()}})}catch(e){console.error(e);if(at!==id)enter();draw()}
 busy=false;landed=performance.now();speak(line,who(at),true);welcome();if(talk)share()};
const walked=new Set();
/* a tap that hurried the walk along must not also press whatever is waiting in the next room */
let pressed=0,landed=0;document.addEventListener('pointerdown',e=>{pressed=e.timeStamp},true);
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail&&pressed<landed+250){e.preventDefault();e.stopPropagation()}},true);
const room=async(id,t)=>{const from=at;opened='';at=id;view='room';talk=null;tea=false;clearInterval(quietT);quietT=0;$('over').innerHTML='';speak(t||hello1(),who(id));if(calm||!P(id).doors?.includes(from))return show();draw();busy=true;try{await Travel.back(id,from)}finally{busy=false;welcome(260)}};
/* swiping sideways */
const land=i=>{opened='';if(i)S.env=SPOTS[i];view=i?'room':'mine';at='hall';if(i)speak(hello1(),who(at));else speak(S.keeps.length?`This one’s all yours. ${S.keeps.length} of 16 keepsakes so far.`:'This one’s all yours. It fills up as you go.','robot');draw()};
const setX=x=>$('scene').style.setProperty('--x',x+'px');
const slide=async(to,x=0)=>{const i=spot(),d=Math.sign(to-i);if(busy||!hub())return;S.nudged=true;
 const small=document.body.classList.contains('roomy'),side=$('sides').querySelector(`[data-d="${d}"]`),t={duration:calm?1:260,easing:'cubic-bezier(.2,.75,.3,1)',fill:'forwards'},look=(px,k)=>({transform:`translateX(${px}px) scale(${small?1-.2*k:1})`,opacity:small?1-.5*k:1});
 if(!d||!side){const a=[$('art'),...$('sides').children].map(e=>{const n=+e.dataset.d||0;return e.animate([look(n*stepW+x,n?1:0),look(n*stepW,n?1:0)],t)});setX(0);await Promise.all(a.map(z=>z.finished));a.forEach(z=>z.cancel());return}
 busy=true;Sound.fx('whoosh');$('bubble').style.opacity=0;
 if(Math.abs(to-i)>1)side.innerHTML=pane(to);
 const a=[$('art').animate([look(x,0),look(-d*stepW,1)],t),side.animate([look(d*stepW+x,1),look(0,0)],t)],o=$('sides').querySelector(`[data-d="${-d}"]`);if(o)a.push(o.animate([look(-d*stepW+x,1),{...look(-2*d*stepW,1),opacity:0}],t));
 await Promise.all(a.map(z=>z.finished));setX(0);busy=false;land(to);a[0].cancel();$('bubble').style.opacity=''};
const back=()=>{if(busy)return;if(view==='talk'){if(talk.phase==='below')return ACT.cancel();if(talk.phase==='quiet')return enough();keepIt();return leave()}if(view==='mine')return slide(SPOTS.indexOf(S.env));if(view!=='room')return room('hall');room(P(at).up||'hall')};

/* ---- talking ---- */
const blank=()=>({phase:'ask',mood:'calm',said:[],used:[],log:[],unsent:[],saved:false,kept:0,page:Date.now()});
const sit=()=>{view='talk';const p=P(at),m=S.mem[at];talk=blank();
 if(!p.q){talk.phase='open';tell('You don’t need a door to talk. What’s going on?');return}
 if(m&&(m.said||m.step&&!m.tried)){talk.phase='recall';talk.step=!m.tried&&m.step;tell(talk.step?`Good to see you. You were going to try this: “${m.step}”. How did it go?`:`Good to see you. Last time you said “${m.said}”. How is it now?`)}else tell(p.q)};
const tell=t=>{speak(t,who(at));talk.log.push(['them',say(t)])};
const hear=async(mine,re,mood,next='reply',keep=true)=>{busy=true;if(next!=='help')talk.log.push(['me',mine]);if(keep){talk.said.push(mine);talk.unsent.push(mine)}$('bubble').hidden=true;
 talk.phase='busy';talk.mood='listen';draw();await wait(850);if(keep){talk.mood='write';Sound.fx('page');draw();await wait(1250)}
 talk.mood=mood||'care';talk.phase=next;if(next==='help'){talk.help='partner';talk.told=false;speak(re,who(at))}else tell(re);busy=false;draw()};
const CHECK=['I tried it','A bit better','About the same'],topic=()=>talk.said.find(t=>!CHECK.includes(t));
const mine=()=>S.pages.find(p=>p.t===talk.page);
const keepIt=()=>{const p=P(at);if(talk.said.length<=talk.kept)return;talk.kept=talk.said.length;const old=mine();if(old){old.said=talk.said.slice(-4);if(p.q&&S.mem[at]&&topic())S.mem[at].said=topic();return}{talk.saved=true;S.pages.push({at,who:who(at),said:talk.said.slice(-4),t:talk.page});S.talks++;
  if(p.q){const said=topic();if(said||!S.mem[at])S.mem[at]={said:said||talk.said[0],t:Date.now()};if(!S.keeps.includes(p.keep)){S.keeps.push(p.keep);talk.gift=p.keep}}}};
const finish=()=>{const p=P(at);keepIt();
 talk.phase='end';talk.mood='smile';if(talk.gift)Sound.fx('gift');tell(talk.gift?`Thank you for telling me. I’ve left ${p.thing} in the room, so you’ll know you were here.`:'Thank you for telling me. No rush to go.');draw()};
const step=t=>{let g=mine();t=say(t);if(!g){g={at,who:who(at),said:[],t:talk.page};S.pages.push(g);S.talks++;talk.saved=true}g.step=t;g.tried=false;if(P(at).q)S.mem[at]={...S.mem[at],step:t,tried:false,t:Date.now()};talk.phase='end';talk.mood='smile';Sound.fx('page');tell(P(at).q?'Small is good. I’ve written it down, and I’ll ask you about it next time.':'Small is good. I’ve written it down.');draw()};
const leave=()=>{const p=P(at),to=p.q?p.up:at;gift=talk.gift||'';let t='Come back any time.';if(S.talks>=2&&!S.roof){S.roof=true;t='Did you hear that? Something just dropped down in the front hall.'}room(to,t)};
const quiet=()=>{talk.phase='quiet';talk.mood='calm';let n=0;clearInterval(quietT);const tick=()=>{n++;const e=$('breathe');if(e)e.textContent=n%10<4?'Breathe in':'Breathe out';if(n>=60)enough()};quietT=setInterval(tick,1000);draw()};
const enough=()=>{if(!quietT)return;clearInterval(quietT);quietT=0;$('over').innerHTML='';talk.mood='smile';talk.phase=P(at).q||talk.saved?'end':'open';tell('That was nice. We don’t always have to talk.');draw()};
const letGo=async how=>{const v=$('mine').value.trim();if(!v)return $('mine').focus();busy=true;talk.mood='calm';art();$('panel').innerHTML='<p class="lead">Watch it go.</p>';$('bubble').hidden=true;const o=$('over');
 if(how==='burn'){Sound.fx('fire');o.innerHTML=`<div class="dim"></div><div class="note burn"></div>`+(calm?'':[...Array(16)].map((_,i)=>`<i class="spark" style="left:${38+Math.random()*24}%;top:52%;--x:${(Math.random()*120-60)|0}px;animation-delay:${i*.13}s"></i>`).join(''));o.querySelector('.note').textContent=v;await wait(2800)}
 else{Sound.fx('water');o.innerHTML=`<div class="river"></div><div class="water"></div><svg class="boat" viewBox="0 0 120 80"><path d="M60 6L88 46H32Z" fill="#fff" ${ST}/><path d="M60 6V46" ${ST}/><path d="M6 44H114L92 74H28Z" fill="#fffaf0" ${ST}/><path d="M6 44L60 58L114 44" fill="none" ${ST}/></svg>`;await wait(4100)}
 o.innerHTML='';busy=false;talk.phase='end';talk.mood='smile';tell('Gone. It isn’t saved anywhere, not even here.');draw()};

/* ---- cards ---- */
const card=(h,hold)=>{const d=$('card');d.dataset.hold=hold?1:'';d.innerHTML=h+`<div class="row" style="margin-top:14px"><button class="b go" data-close>Close</button></div>`;if(!d.open)d.showModal();d.scrollTop=0};
const books=()=>{const g={};S.pages.forEach(p=>(g[p.at]??=[]).push(p));const k=Object.keys(g);card(`<h2>My notebooks</h2>${k.length?`<p>Kept on this device.</p><div class="books">${k.map(id=>`<button class="cover" data-book="${id}" style="background:${P(id).color||'#cdbbec'}"><b>${esc(P(id).q?P(id).name:'Just talking')}</b>${g[id].length} ${g[id].length===1?'page':'pages'}</button>`).join('')}</div>`:'<p>Nothing here yet. Each topic you talk about gets its own notebook.</p>'}`)};
const book=id=>{const l=S.pages.filter(p=>p.at===id).reverse();if(!l.length)return books();card(l.map(p=>sheet(p,1)).join('')+`<div class="row" style="margin-top:12px"><button class="b" data-books>All notebooks</button></div>`)};
const letter=()=>{const l=S.pages.filter(p=>Date.now()-p.t<7*864e5),steps=l.filter(p=>p.step);S.letterSeen=S.pages.length;Sound.fx('page');
 card(`<article class="sheet"><h2>Dear you,</h2>${l.length?`<p>This week you sat down ${l.length===1?'once':l.length+' times'}.</p>${l.slice(-3).map(p=>`<p>With ${p.who==='robot'?'me':esc(nm(p.who))}: ${p.said[0]?`“${esc(p.said[0])}”`:'a small step'}</p>`).join('')}${steps.length?`<p>You’re trying: ${esc(steps.at(-1).step)}.</p>`:''}<p>That took some doing.</p>`:'<p>A quiet week. That’s allowed.</p>'}<p>The robot</p></article>${Link.on&&l.length?'<div class="row" style="margin-top:14px"><button class="b" data-longletter>Ask Claude for a longer one</button></div><p class="foot">This shows Claude all your notes from this week.</p>':''}`);draw()};
const swap=()=>card(`<h2>Who would you like in here?</h2><div class="faces">${Object.keys(PEOPLE).map(w=>`<button data-swap="${w}" aria-pressed="${who(at)===w}">${face(w,'smile')}${esc(nm(w))}<small>${esc(PEOPLE[w].like)}</small></button>`).join('')}</div>`);
const menu=()=>card(`<h2>Menu</h2><div class="row" style="justify-content:start"><button class="b" data-books>My notebooks</button><button class="b" data-help>Talk to a real person</button>${view==='room'&&at!=='hall'?'<button class="b" data-who>Change who’s in here</button>':''}</div><h3>Time of day</h3><div class="row" style="justify-content:start">${[['auto','Follow my clock'],['morning','Morning'],['day','Day'],['evening','Evening'],['night','Night']].map(([k,t])=>`<button class="b ${S.time===k?'go':''}" data-time="${k}" aria-pressed="${S.time===k}">${t}</button>`).join('')}</div>${S.them?`<h3>What you call them</h3><div class="row" style="justify-content:start">${['boyfriend','girlfriend','husband','wife','partner'].map(t=>`<button class="b ${S.them===t?'go':''}" data-them="${t}" aria-pressed="${S.them===t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>`:''}<h3>Start fresh</h3><p>Empties every notebook, shelf and memory on this device. Your Claude chats stay in Claude.</p><button class="b" data-wipe>Empty everything</button>`);
const help=()=>card(`<h2>Talk to a real person</h2><p>Everyone in here is made up. They listen, but they aren’t therapists and can’t treat anything.</p><p class="big">US: call or text 988, any time.</p><p>In danger now? Call 911, or 999 or 112 elsewhere.</p><p>Not safe with a partner? In the US, call 1-800-799-7233 or text START to 88788.</p><p>Outside the US, findahelpline.com lists numbers for your country.</p>`,1);

/* ---- taps ---- */
const ACT={talk:()=>{sit();show(true)},story:()=>{const w=who(at),i=S.story[w]||0;S.story[w]=Math.min(i+1,2);speak(PEOPLE[w].story[i],w);save()},letter,roof:()=>{view='roof';joined=[];speak('');show(true)},books,back,
 stars:()=>{joined=[];art()},type:()=>{talk.back=talk.phase;talk.phase=Link.on&&Link.below?'below':'type';panel();share();if(talk.phase==='below'){box={at,t:Date.now()};return Link.poll()}$('mine').value=talk.draft||'';$('mine').focus()},cancel:()=>{talk.draft=$('mine')?.value||'';talk.phase=talk.back;panel()},send:()=>{const v=$('mine').value.trim();if(!v)return $('mine').focus();talk.draft='';Link.on?sendTo(v):hear(v,'I’ve written that down, in your words. Claude isn’t connected here, so I can’t answer it.','listen')},think:()=>sendTo('What do you think?',true),unwait:()=>giveUp('Stopped. If the answer landed in the chat instead, you can read it there.'),
 more:()=>{talk.phase=P(at).q?'ask':'open';talk.mood='listen';tell('I’m listening. What else?');draw()},finish:()=>finish(),leave,step:()=>{talk.phase='step';panel()},ownstep:()=>{talk.phase='ownstep';panel();$('mine').focus()},savestep:()=>{const v=$('mine').value.trim();v?step(v):$('mine').focus()},page:()=>{talk.phase='page';Sound.fx('page');panel()},ends:()=>{talk.phase='end';panel()},quiet,enough,letgo:()=>{talk.phase='letgo';panel();$('mine').focus()},burn:()=>letGo('burn'),boat:()=>letGo('boat'),
 lost:()=>hear('I don’t know where to start',at==='hall'?'That’s fine, most people don’t. Which door makes you sigh? Start there.':'That’s fine, most people don’t. Look at the doors. Which one makes you sigh?','smile','open',false)};
const run=a=>{if(busy)return;const [k,v]=[a.split(':')[0],a.split(':').slice(1).join(':')];
 if(k==='them'){S.them=v;speak(P('partner').say,who(at));draw()}
 else if(k==='spot')slide(+v)
 else if(k==='wall'){S.wall=v;draw()}
 else if(k==='say'){const x=P(at).a[v];if(x[3]!=='help')talk.used.push(+v);if(x[3]==='help')hear(x[0],x[1],'care','help',false);else hear(x[0],x[1],x[2])}
 else if(k==='step'&&v!=='')step(steps()[v])
 else if(k==='pick')sendTo(talk.choices[v])
 else if(k==='r'){const m=S.mem[at];if(v==='else'||!m){talk.phase='ask';tell(P(at).q);draw()}else if(v==='tried'){m.tried=true;const g=S.pages.findLast(p=>p.at===at&&p.step===m.step);if(g)g.tried=true;hear('I tried it','Good for you. What happened?','smile')}else hear({notyet:'Not yet',better:'A bit better',same:'About the same'}[v],{notyet:'That’s fine, it’ll keep. What’s on your mind today?',better:'I’m glad. What changed?',same:'Thanks for coming back to it. What’s the hardest part today?'}[v],v==='same'?'care':'smile',v==='notyet'?'ask':'reply',v!=='notyet')}
 else ACT[k]?.()};
const heart=(x,y)=>{for(let i=0;i<3;i++){const h=document.createElement('div');h.className='heart';h.style.cssText=`left:${x}px;top:${y-14}px;--x:${(i-1)*26}px;animation-delay:${i*.16}s`;h.innerHTML=`<svg viewBox="0 0 24 22"><path d="M12 20C-4 9 4 -2 12 5C20 -2 28 9 12 20Z" fill="#e8674f" stroke="${INK}" stroke-width="2"/></svg>`;document.body.append(h);setTimeout(()=>h.remove(),1900)}};
const touch=(k,el)=>{const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
 if(k==='lamp'){S.lamps[root(view==='mine'?'hall':at)]=!lamp();Sound.fx('lamp');art();save()}
 if(k==='tea'){tea=!tea;if(tea)Sound.fx('pour');art()}
 if(k==='cat'){heart(x,y);Sound.fx('cat')}
 if(k==='letter')letter();if(k==='ladder')ACT.roof()};
const poke=t=>{if(busy)return;const f=s=>t.closest(s);let e;
 if(e=f('[data-touch]'))touch(e.dataset.touch,e);else if(e=f('[data-door]'))go(e.dataset.door);else if(e=f('[data-sign]'))go(e.dataset.sign);else if(e=f('[data-host]'))ACT.story();
 else if(e=f('[data-keep]')){const p=Object.values(PLACES).find(p=>p.keep===e.dataset.keep);speak(`That’s ${p.thing}, from when you talked about ${p.name.toLowerCase()}.`,view==='mine'?'robot':who(at))}
 else if(e=f('[data-star]')){const i=+e.dataset.star;e.classList.add('on');Sound.fx('star');const a=joined.at(-1);if(a!=null&&a!==i){const q=$('art').querySelector(`[data-star="${a}"]`).dataset,p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${q.x} ${q.y}L${e.dataset.x} ${e.dataset.y}`);document.getElementById('starlines').append(p)}joined.push(i)}};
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
/* the first time, the row leans over to show there is more */
const nudge=()=>{if(S.nudged||calm)return;setTimeout(()=>{if(S.nudged||busy||!S.in||!hub()||$('card').open||Link.poster)return;S.nudged=true;save();const k=[0,-58,-58,0];[$('art'),...$('sides').children].forEach(e=>{const n=+e.dataset.d||0,r=getComputedStyle(e).transform,b=r==='none'?'':r;e.animate(k.map(x=>({transform:`translateX(${x}px) ${b}`})),{duration:1000,easing:'ease-in-out'})})},1500)};
$('art').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();poke(e.target)}});
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)run(b.dataset.a)});
$('panel').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')run('savestep')});
$('back').addEventListener('click',back);$('menu').addEventListener('click',()=>{if(!busy)menu()});
$('sound').addEventListener('click',()=>{Sound.toggle(!Sound.on,view==='mine'?'mine':view==='roof'?'roof':root(at),view==='talk'&&P(at).wet);bell()});
$('card').addEventListener('click',e=>{const t=e.target,c=s=>t.closest(s);let b;if(c('[data-longletter]')){$('card').close();return askLetter()}
 if(t===$('card')||c('[data-close]'))return $('card').close();
 if(b=c('[data-swap]')){S.swap[at]=b.dataset.swap;if(P(at).who===b.dataset.swap)delete S.swap[at];$('card').close();speak('Hello. I’ll be in here from now on.',who(at));draw()}
 else if(b=c('[data-book]'))book(b.dataset.book);else if(c('[data-books]'))books();else if(c('[data-who]'))swap();else if(c('[data-help]'))help();
 else if(b=c('[data-tear]')){const g=S.pages.find(p=>p.t==b.dataset.tear);S.pages=S.pages.filter(p=>p!==g);S.letterSeen=Math.min(S.letterSeen,S.pages.length);remem(g.at);S.sent.forEach(x=>{if(g.said.includes(x.text))x.text=''});if(talk?.page===g.t){const no=t=>!g.said.includes(t);Object.assign(talk,{said:talk.said.filter(no),log:talk.log.filter(x=>no(x[1])),kept:0,saved:false,page:Date.now()});talk.said=[]}if(talk?.phase==='recall'&&g.at===at)sit();Sound.fx('page');draw();book(g.at)}
 else if(b=c('[data-time]')){S.time=b.dataset.time;draw();menu()}else if(b=c('[data-them]')){S.them=b.dataset.them;draw();menu()}
 else if(b=c('[data-wipe]')){if(b.dataset.wipe){const n=S.sent.filter(x=>!x.done&&Date.now()-x.t<3e5).length;S={...fresh(),in:true,skip:n?{n,till:Date.now()+3e5}:null};mail=[];asked=0;letterDue=false;hint='';talk=null;$('card').close();room('hall')}else{b.dataset.wipe=1;b.textContent='Tap again to empty it'}}});
const enter=loud=>{S.in=true;$('hi').close();if(loud)Sound.toggle(true,'hall');save();panel();welcome();nudge()};
$('loud').addEventListener('click',()=>enter(true));$('hush').addEventListener('click',()=>enter(false));$('hi').addEventListener('cancel',e=>e.preventDefault());
new ResizeObserver(()=>{if(view==='talk'&&wideNow()!==wasWide)art()}).observe($('art'));
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(!busy)art();else Travel.skip()},200);Link.on?Link.refit():short()});
addEventListener('focusin',()=>setTimeout(()=>Link.on&&Link.refit(),60));addEventListener('focusout',()=>setTimeout(()=>Link.on&&Link.refit(),60));
const short=()=>{const s=getComputedStyle(document.body);document.documentElement.classList.toggle('short',innerHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)<700)};
setInterval(()=>{if(S.time==='auto'&&!busy&&view==='room')art()},6e5);

/* ---- the part where Claude answers ---- */
const cap=t=>t[0].toUpperCase()+t.slice(1),steps=()=>talk?.steps?.length?talk.steps:P(at).steps||['Get some fresh air today','Tell one person how I really am'];
const title=()=>P(at).q?P(P(at).up).name+', '+P(at).name:placeName(),name=()=>who(at)==='robot'?'the robot':nm(who(at));
const past=l=>l.map(p=>`${day(p.t)}, ${P(p.at).name}, with ${nm(p.who)}: ${p.said.map(t=>`"${t}"`).join(' ')}${p.step?` Small step they chose: "${p.step}"${p.tried?' (done)':''}.`:''}`).join('\n');
const about=()=>{const w=who(at),l=S.pages.filter(p=>p.at===at&&p.t!==talk?.page).slice(-3),show=talk&&!['help','letgo'].includes(talk.phase);
 return `On screen: ${view==='mine'?'their own room':view==='roof'?'the roof':`${title()} (room id ${at})`}. You speak as ${nm(w)} (${PEOPLE[w].like.toLowerCase()}).${S.them?` They call their partner their ${S.them}.`:''}`
 +(show&&talk.log.length?`\nThe talk so far, some of it ready-made:\n${talk.log.slice(-10).map(x=>(x[0]==='me'?'Player: ':'You: ')+x[1]).join('\n')}`:'')
 +(talk&&l.length?`\nTheir notebook for this topic, from earlier visits:\n${past(l)}`:'')
 +(letterDue&&!talk?`\nThey asked for a letter about their week. Set letter to true. Their notes from this week:\n${past(week())}`:'')};
let sh;const share=()=>{clearTimeout(sh);if(Link.on)sh=setTimeout(()=>Link.tell(about()),350)};
const week=()=>S.pages.filter(p=>Date.now()-p.t<7*864e5);
const keepLive=()=>{const k=talk.phase;S.live=!Link.on||['help','letgo'].includes(k)?null:{code:Link.code,at,t:Date.now(),talk:{...talk,log:talk.log.slice(-20),phase:['busy','quiet'].includes(k)?(talk.said.length?'reply':P(at).q?'ask':'open'):['type','below'].includes(k)?talk.back:k}}};

const giveUp=t=>{asked=0;clearTimeout(poke1);hint='';if(letterDue){letterDue=false;if(view!=='talk')speak('The letter didn’t arrive. You can ask for it again.',who(at))}if(!talk||talk.phase!=='wait')return;talk.phase='claude';talk.mood='care';talk.sorry=t;tell('No answer yet. We can try that again, or just sit.');draw()};
let box=null;
const unsend=id=>{S.sent=S.sent.filter(x=>x.id!==id)};
const waitFor=async(text,extra)=>{const id=asked=Date.now()+Math.random();S.sent=S.sent.filter(x=>Date.now()-x.t<36e5);S.sent.push({id,at,t:Date.now(),text:talk?.mine?talk.said.at(-1):'',letter:!talk});save();hint='';clearTimeout(poke1);
 const late=(ms,f)=>setTimeout(()=>{if(asked===id)f()},ms);
 late(1500,()=>{if(talk?.phase==='wait'){talk.mood='write';Sound.fx('page');art();panel()}});
 late(4500,()=>{hint='If Claude asks, allow it. Then give it a moment.';if(talk?.phase==='wait')panel()});
 poke1=late(18e4,()=>{giveUp('Nothing came back. Check the chat below, then try again.')});
 await Link.tell(about());const ok=await Link.send(text,title()+', with '+name(),extra||about());if(!ok){unsend(id);save()}return [ok,()=>asked===id]};
const sendTo=async(text,filler)=>{if(!Link.on)return hear(text,'Claude isn’t connected here, so I can’t answer that.','listen');
 letterDue=false;const body=[...talk.unsent,text].join('\n'),had=talk.unsent;talk.unsent=[];talk.sorry='';talk.choices=[];talk.log.push(['me',text]);if(!filler)talk.said.push(text);
 talk.phase='wait';talk.mood='listen';talk.told=true;talk.mine=!filler;$('bubble').hidden=true;draw();const t=talk,[ok,same]=await waitFor(body);
 if(ok||!same()||talk!==t)return;asked=0;clearTimeout(poke1);t.unsent=had;t.log.pop();if(!filler){t.said.pop();t.draft=text}t.phase='claude';t.mood='care';
 t.sorry=Link.below?'That didn’t go through. Type it in Claude’s own box below instead.':'That didn’t go through. Try again, or type it in Claude’s own box.';tell('I didn’t catch that.');draw()};
const askLetter=async()=>{letterDue=true;speak('I’ll write it now. If Claude asks, allow it.',who(at));const [ok,same]=await waitFor('Please write my letter for this week.');if(!ok&&same()){asked=0;letterDue=false;speak('That didn’t go through. Try again in a moment.',who(at))}};

/* an answer from Claude has arrived: take the player to it */
const clean=t=>String(t).replace(/\*\*|__|`/g,'').replace(/^#{1,6}\s+/gm,'').replace(/\n{3,}/g,'\n\n').trim();
const list=(l,n,m)=>(Array.isArray(l)?l:[]).filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim().slice(0,n)).slice(0,m);
const held=()=>{const now=mail.some(m=>m.support);return busy||$('hi').open||Link.poster||!S.in||(!now&&($('card').open&&$('card').dataset.hold||talk&&['letgo','ownstep'].includes(talk.phase)&&$('mine')?.value.trim()))};
/* what a visit leaves behind always comes from the newest page that is still there */
const remem=id=>{const g=P(id).q&&S.pages.findLast(p=>p.at===id);if(g)S.mem[id]={said:g.said.find(t=>!CHECK.includes(t))||g.said[0]||'',step:g.step,tried:g.tried,t:g.t};else delete S.mem[id]};
/* someone may be in danger: forget everything they sent since the last ordinary answer, and the line before it */
const forget=e=>{const done=S.sent.findLast(x=>x.done),gone=S.sent.filter(x=>x.text&&(!x.done||x===done||x===e)).map(x=>x.text),no=t=>!gone.includes(t);
 if(talk){talk.said=talk.said.filter(no);talk.unsent=talk.unsent.filter(no);talk.log=talk.log.filter(x=>no(x[1]));if(!no(talk.draft))talk.draft='';}
 S.pages.forEach(p=>p.said=p.said.filter(no));S.pages=S.pages.filter(p=>p.said.length||p.step);for(const k in S.mem)if(!no(S.mem[k].said))remem(k);S.letterSeen=Math.min(S.letterSeen,S.pages.length);if(talk)talk.kept=talk.said.length;S.sent=[]};
/* which message is this an answer to? Claude names the room; otherwise the one we are waiting for, or the latest */
const source=m=>{const l=S.sent.filter(x=>!x.done&&!!x.letter===!!m.letter);return m.from&&l.findLast(x=>x.at===m.from)||l.find(x=>x.id===asked)||l.findLast(x=>Date.now()-x.t<3e5)};
const pump=()=>{if(!mail.length||held())return;const m=mail.shift(),text=clean(m.text),help=['crisis','partner'].includes(m.support)?m.support:'';if(!text)return pump();
 if(S.skip){const s=S.skip;if(--s.n<1||Date.now()>s.till)S.skip=null;save();if(!help&&Date.now()<s.till)return}
 if(!m.letter&&letterDue&&!talk&&!help)m.letter=true;
 const e=source(m),waited=!!e;if(e)e.done=true;clearTimeout(poke1);asked=0;hint='';letterDue=false;if(talk?.phase==='type')talk.draft=$('mine')?.value||'';
 if(talk?.phase==='help'&&!help){speak(text,who(at),true);S.sent=[];return save()}
 if($('card').open)$('card').close();if(quietT){clearInterval(quietT);quietT=0;$('over').innerHTML='';if(talk)talk.phase='claude'}
 if(m.letter&&!help){if(talk?.phase==='wait')talk.phase='claude';draw();Sound.fx('page');return card(`<article class="sheet">${text.split(/\n+/).map(t=>`<p>${esc(t)}</p>`).join('')}</article>`,1)}
 const want=has(PLACES,m.go)&&!P(m.go).soon?m.go:e&&!e.letter?e.at:view!=='talk'&&box&&Date.now()-box.t<3e5?box.at:'',to=want&&want!==at?want:'';box=null;
 if(help)forget(e);
 if(to||view!=='talk'){if(talk)keepIt();if(to)at=to;else if(view==='roof'||view==='mine')at='hall';view='talk';tea=false;talk=blank();$('art').getAnimations().forEach(a=>a.cancel());$('art').animate([{opacity:0},{opacity:1}],calm?0:350);if(to)Sound.fx('door')}
 talk.sorry='';talk.choices=list(m.choices,60,3);talk.unsent=[];talk.told=true;const s=list(m.steps,90,2);if(s.length)talk.steps=s;
 if(help){talk.help=help;talk.phase='help';talk.mood='care';speak(text,who(at),true)}
 else{const note=list([m.note],90,1)[0];if(!waited&&note){talk.said.push(note);S.sent.push({at,t:Date.now(),text:note,done:true})}else if(waited&&talk.mine&&note&&talk.said.at(-1)?.length>90){talk.said[talk.said.length-1]=note;e.text=note}
  const last=S.sent.findLast(x=>x.done);S.sent=S.sent.filter(x=>!x.done||x===last);
  talk.phase='claude';talk.mood=['calm','smile','care','listen'].includes(m.mood)?m.mood:'care';speak(text,who(at),true);talk.log.push(['them',text])}
 talk.mine=false;draw()};
setInterval(pump,400);
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{S=load(e.newValue);if(view!=='talk'&&!busy)art()}catch{}});

/* pick a talk back up if the screen was reloaded, or file it if it is an old one */
const ready=code=>{Link.wait=false;try{resume(code)}catch{S.live=null;at='hall';view='room';talk=null;speak(hello1(),who(at))}draw()};
const resume=code=>{const l=S.live;S.live=null;
 if(l&&PLACES[l.at]&&l.talk){if(l.code===code&&Date.now()-l.t<36e5&&view==='room'){at=l.at;view='talk';talk={...blank(),...l.talk};const last=talk.log.findLast(x=>x[0]==='them');speak(last?last[1]:'',who(at),true);
   if(talk.phase==='wait'){const id=asked=S.sent.findLast(x=>!x.done&&!x.letter)?.id||Date.now();poke1=setTimeout(()=>{if(asked===id)giveUp('Nothing came back. Check the chat below, then try again.')},9e4)}}
  else if(view!=='talk'){const was=[at,talk];at=l.at;talk={...blank(),...l.talk};keepIt();[at,talk]=was}}};
const boot=d=>{if(d?.at&&PLACES[d.at]&&!P(d.at).q)at=d.at;Link.wait=true;short();speak(hello1(),who(at));draw();hello();
 Link.start({ready,mail:m=>{mail.push(...m);$('play').textContent='See the answer';pump()},waiting:()=>!!asked,here:()=>S.in&&!Link.poster,alone:()=>{Link.wait=false;panel()},lost:()=>{if(view==='room')speak('I can’t reach the server right now. The doors still work.',who(at))},fit:()=>{short();bell();if(!busy)art();hello()}})};
const hello=()=>{if(!S.in&&!Link.poster&&!$('hi').open)$('hi').showModal();if(Link.poster&&$('hi').open)$('hi').close()};
$('full').addEventListener('click',()=>Link.full());$('play').addEventListener('click',()=>Link.full());
boot();
}
