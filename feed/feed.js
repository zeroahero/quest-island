// The feed: one game fills the screen, and up and down moves to the next. build.mjs puts the list of games in, from the game.json files.
// The little room is the page itself (body). Every other game gets a slide of its own, loads only when somebody goes to it, and runs only while it can be seen.
// p is how far the bar is out, from 0 to 1. With the bar out the game is a little smaller above it, so the bar never covers anything. y is how far the finger has moved the slides.
const Feed=(()=>{
const GAMES=__GAMES__,KEY='little-room-feed',BAR=58,STRIP=46,LINGER=4200,KEEP=75e3;
const html=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)'),finger=matchMedia('(pointer: coarse)'),home=GAMES.findIndex(g=>g.home),px=k=>parseFloat(html.style.getPropertyValue(k))||0;
const make=(tag,cls,inner='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=inner;return e},esc=t=>String(t).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let room=null,at=home,near=null,y=0,p=0,glide=null,dragging=false,hideT=0,loud=false,box={fav:[]},started=false,sosUp=false,typed=0,since=0,restT=0;
try{const s=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(s?.fav))box=s}catch{}const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(box))}catch{}};
const HEART='<svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true"><path d="M13 21.500C-3 11 4 -1 13 5.500C22 -1 29 11 13 21.500Z"/></svg>';

/* ---- What is on the page ---- */
const slides=GAMES.map(g=>{if(g.home)return document.body;const e=make('section','fd-slide',`<div class="fd-peek"></div><div class="fd-live"></div><button class="fd-cover"><b>${esc(g.name).replace(/ (?=\S+$)/,'<br>')}</b><i><svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true"><path d="M6 5L25 17L6 29Z"/></svg></i><span role="status"></span></button>`);
 e.dataset.game=g.id;e.setAttribute('aria-label',g.name);e.hidden=true;e.style.setProperty('--col',g.color);e.firstChild.style.backgroundImage=`url(${g.peek})`;e.querySelector('.fd-cover').setAttribute('aria-label','Play '+g.name);e.querySelector('.fd-cover').addEventListener('click',()=>play());return e});
const tabs=make('nav','fd-tabs',`<button data-t="home" aria-label="${esc(GAMES[home].name)}"><svg width="26" height="25" viewBox="0 0 20 19" aria-hidden="true"><path d="M2 9L10 2L18 9M4.500 8V17H15.500V8"/></svg></button><button data-t="like" aria-pressed="false">${HEART}<span></span></button><button data-t="faves" aria-label="Favorites" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M6 3H20M3.500 8H22.500V23H3.500Z"/><path class="h" d="M13 19.500C5.500 14.500 9 9.500 13 12.500C17 9.500 20.500 14.500 13 19.500Z"/></svg></button>`);tabs.setAttribute('aria-label','Games');
const steps=make('div','fd-steps','<button data-s="-1" aria-label="Previous game">▲</button><button data-s="1" aria-label="Next game">▼</button>');
const grip=make('button','fd-grip','<i></i>');grip.setAttribute('aria-label','More games');
const faves=make('section','fd-faves');faves.hidden=true;faves.setAttribute('role','dialog');faves.setAttribute('aria-label','Favorites');
const sos=make('section','fd-sos');sos.hidden=true;sos.setAttribute('role','alertdialog');sos.setAttribute('aria-label','Phone numbers');
const nameOf=i=>GAMES[i].name,other=(i,d)=>(i+d+GAMES.length)%GAMES.length;

/* ---- Where everything is ---- */
const spots=(Y,q)=>{const H=innerHeight,sb=px('--sb'),free=H-sb,s=1-q*BAR/free,D=H+(free-BAR-H)*q,l=[[slides[at],`translate3d(0,${Y}px,0) scale(${s})`]];
 if(near)l.push([slides[near.i],`translate3d(0,${Y+near.d*D}px,0) scale(${s})`]);l.push([tabs,`translate3d(0,${(1-q)*(BAR+sb)}px,0)`]);return l};
const far=q=>{const H=innerHeight;return H+(H-px('--sb')-BAR-H)*q};
/* on a very small phone the room needs its full size to be read, so the bar doesn't wait for a tap */
const small=()=>innerHeight-px('--sb')<560;
const still=()=>!glide&&!dragging&&!y&&!p;
const draw=()=>{const busy=!still();html.classList.toggle('fd-move',busy);html.classList.toggle('fd-go',dragging||!!glide);html.classList.toggle('fd-bar',p>0);for(const [e,t] of spots(y,p))e.style.transform=e===document.body&&!busy?'':t;tabs.classList.toggle('on',p>0);tabs.inert=p<.5;steps.hidden=p<.5||finger.matches};
/* the neighbour comes in from where the finger is going. The lower one always lies on top, like the next card in a pile */
const beside=d=>{if(near?.d===d)return;if(near&&near.i!==at)away(near.i);near=null;if(!d)return;const i=other(at,d);if(i===at)return;near={i,d};const e=slides[i];if(GAMES[i].home)html.classList.remove('fd-away');else e.hidden=false;slides[at].style.zIndex=d>0?10:11;e.style.zIndex=d>0?11:10;fetchPack(i).catch(()=>{})};
const away=i=>{if(GAMES[i].home)html.classList.add('fd-away');else slides[i].hidden=true;if(!GAMES[i].home)slides[i].style.transform='';};
const stopGlide=()=>{if(!glide)return false;const g=glide,k=g.l[0]?.effect.getComputedTiming().progress??1;glide=null;clearTimeout(g.t);y=g.y0+(g.y1-g.y0)*k;p=g.p0+(g.p1-g.p0)*k;draw();g.l.forEach(a=>a.cancel());return true};
/* slides to where they should end up, starting at the speed the finger had. It can be caught at any time */
const glideTo=(y1,p1,v,done)=>{stopGlide();dragging=false;const y0=y,p0=p,gap=Math.max(Math.abs(y1-y0),Math.abs(p1-p0)*BAR);if(gap<1||calm.matches){y=y1;p=p1;draw();return done?.()}
 const ms=v?Math.max(190,Math.min(430,4.1*gap/Math.abs(v))):Math.min(400,230+gap*.3),a=spots(y0,p0),b=spots(y1,p1),l=a.map(([e,t],i)=>e.animate([{transform:t},{transform:b[i][1]}],{duration:ms,easing:'cubic-bezier(.22,.9,.3,1)',fill:'both'}));
 const g=glide={l,y0,y1,p0,p1};html.classList.add('fd-move','fd-go');html.classList.toggle('fd-bar',p1>0||p0>0);tabs.classList.add('on');
 const end=()=>{if(glide!==g)return;glide=null;y=y1;p=p1;if(done)done();draw();l.forEach(a=>a.cancel())};l[0].onfinish=end;g.t=setTimeout(end,ms+400)};

/* ---- Moving between games ---- */
const commit=i=>{/* i is the one on screen now, even if it is still sliding in */const was=at;if(i===was)return;at=i;clearTimeout(restT);
 if(GAMES[was].home){html.inert=false;document.body.inert=true;room.pause()}else quiet(was);if(GAMES[i].home)document.body.inert=false;typed=0;since=Date.now();label()};
/* it has come to rest: now it may start */
const settle=()=>{beside(0);slides.forEach((_,i)=>{if(i!==at)away(i)});const talk=GAMES[at].home&&room.talking();const g=GAMES[at];y=0;html.classList.toggle('fd-away',!g.home);if(document.activeElement&&document.activeElement!==document.body&&!tabs.contains(document.activeElement))document.activeElement.blur?.();
 if(g.home){room.resume(loud);/* in a front room the bar stays until they do something. In a talk it only looks in */clearTimeout(hideT);if(talk)linger(room.grave()?1:1700);else if(small())linger(LINGER)}else{cover(at,true);clearTimeout(restT);restT=setTimeout(()=>wake(at),120)}
 dot();room.share();gripSoon()};
const step=d=>{if(!ok())return;if(glide&&near)land();stopGlide();shutFaves();freeze();clearTimeout(hideT);beside(d);if(!near)return;const i=near.i;numbers();glideTo(-d*far(1),1,0,()=>{commit(i);settle()})};
/* a glide that is nearly there counts as there, so the next flick starts from the new game */
const land=()=>{stopGlide();if(!near||Math.abs(y)<far(p)*.5)return;const {i,d}=near,D=far(p);y+=d*D;const was=at;commit(i);near={i:was,d:-d};slides[at].style.zIndex=d>0?11:10;slides[was].style.zIndex=d>0?10:11;draw()};
const goTo=i=>{shutFaves();if(i===at)return bar(false);const d=i>at?1:-1;stopGlide();freeze();beside(0);clearTimeout(hideT);near={i,d};if(GAMES[i].home)html.classList.remove('fd-away');else slides[i].hidden=false;slides[at].style.zIndex=d>0?10:11;slides[i].style.zIndex=d>0?11:10;numbers();glideTo(-d*far(1),1,0,()=>{commit(i);settle()})};
/* the bar. It goes away by itself, or as soon as they play */
const linger=ms=>{clearTimeout(hideT);hideT=setTimeout(()=>{if(!faves.hidden||tabs.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'))return linger(1500);bar(false)},ms)};
let greeted=false;const bar=(on,v=0,stay)=>{clearTimeout(hideT);if(on){freeze();label();glideTo(0,1,v,()=>{beside(0);if(!stay||small())linger(LINGER);gripSoon()})}else{shutFaves();glideTo(0,0,v,()=>{beside(0);if(!GAMES[at].home&&!covered(at))unfreeze();gripSoon()})}};
/* the bar jumps out of the way at once, for a tap that is about to move the room */
const barNow=()=>{if(!p&&!glide)return;stopGlide();clearTimeout(hideT);y=0;p=0;beside(0);draw();gripSoon()};

/* ---- Games that are not the room ---- */
const code={},live={},fetching={};
const unpack=async parts=>{const b=Uint8Array.from(atob(parts.join('')),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text())};
/* the game comes in pieces over the line the room already uses, so Claude has nothing new to ask about */
const fetchPack=i=>{const g=GAMES[i];if(g.home||code[g.id])return Promise.resolve(code[g.id]);return fetching[g.id]??=(async()=>{let parts=window.PACKS?.[g.id]?.parts;
 if(!parts){let n=0,v;parts=[];const one=async()=>{while(n<g.parts){const k=n++;let r;for(let t=0;t<3&&!r;t++){try{r=await Link.part(g.id,k)}catch{}if(!r)await new Promise(z=>setTimeout(z,400*(t+1)))}if(!r)throw Error('piece '+k+' of '+g.id+' did not come');/* the game was updated since this page was opened */if(r.v!==g.v){g.v=r.v;g.parts=r.of;throw Error('newer '+g.id)}parts[k]=r.piece}};
  try{await Promise.all([one(),one(),one()])}catch(e){if(!/newer/.test(e.message))throw e;n=0;parts=[];await Promise.all([one(),one(),one()])}}
 return code[g.id]=await unpack(parts)})().finally(()=>{delete fetching[g.id]})};
const covered=i=>slides[i].classList.contains('covered');
const cover=(i,on)=>{slides[i].classList.toggle('covered',on);live[i]?.shell.classList.toggle('covered',on)};
const note=(i,t)=>{slides[i].querySelector('span').innerHTML=t};
const put=i=>{const l=live[i];if(!l)return;clearTimeout(l.bye);delete live[i];slides[i].classList.remove('drawn');l.stop()};
/* out of sight: frozen at once, and taken out completely after a while. Two heavy games are never kept together */
const quiet=i=>{const l=live[i];if(!l)return;l.pause();clearTimeout(l.bye);l.bye=setTimeout(()=>{if(at!==i)put(i)},KEEP)};
const freeze=()=>{if(live[at]&&!GAMES[at].home)live[at].pause();for(const [i,l] of Object.entries(live))if(+i!==at)l.pause()},unfreeze=()=>{if(sosUp||document.hidden||Link.keys||Link.poster)return;live[at]?.resume()};
const wake=async i=>{const g=GAMES[i];if(at!==i||g.home)return;if(sosUp)return;if(live[i]){clearTimeout(live[i].bye);/* they left before it had drawn anything: it goes on from there */if(!slides[i].classList.contains('drawn'))live[i].resume();flush(i);return}
 if(g.heavy)for(const k of Object.keys(live))if(GAMES[k].heavy)put(+k);
 note(i,'<i class="fd-dots"><u></u><u></u><u></u></i>');let pack;try{pack=await fetchPack(i)}catch{if(at===i)note(i,'It couldn’t load just now. Tap to try again.');slides[i].dataset.state='failed';return}
 if(at!==i||live[i])return;if(dragging||glide)return void(restT=setTimeout(()=>wake(i),150));
 let first=true;const shown=()=>{if(!first)return;first=false;slides[i].classList.add('drawn');slides[i].dataset.state='ready';note(i,'');/* a few frames, so it stands there alive behind its name. Then it waits to be played */setTimeout(()=>{if(at===i&&covered(i))live[i]?.pause()},900)};
 try{const l=Plug.open(g.id,pack,slides[i].querySelector('.fd-live'),{ready:shown,share:()=>room.share(),sound:v=>{loud=!!v;live[i]?.game?.sound(loud)},broke:()=>{},touch:finger.matches});live[i]=l;l.shell.classList.toggle('covered',covered(i));if(slides[i].dataset.want){delete slides[i].dataset.want;play()}flush(i)}
 catch(e){console.error(e);note(i,'This one can’t run here. Swipe up or down for another.');slides[i].dataset.state='failed'}};
/* they tapped the cover: this is where play starts, and the bar goes */
const play=()=>{const i=at,l=live[i];if(GAMES[i].home||glide&&near)return;if(Link.poster)return Link.full();if(!l){if(slides[i].dataset.state==='failed'){delete slides[i].dataset.state;wake(i)}slides[i].dataset.want=1;return}
 cover(i,false);l.resume();l.game.play?.();l.game.sound(loud);clearTimeout(hideT);bar(false)};

/* ---- Bar buttons and favorites ---- */
const label=()=>{const g=GAMES[at],b=tabs.querySelector('[data-t="like"]'),on=box.fav.includes(g.id);b.lastChild.textContent=g.name;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Take out of favorites: ':'Add to favorites: ')+g.name);tabs.querySelector('[data-t="home"]').toggleAttribute('aria-current',at===home&&faves.hidden)};
const dot=()=>{html.classList.toggle('fd-dot',at!==home&&!!room?.waiting())};
const tile=(g,i)=>`<button data-go="${i}" style="--col:${g.color}"><img src="${g.peek}" alt=""><b>${esc(g.name)}</b></button>`;
const fill=()=>{const l=GAMES.map((g,i)=>[g,i]),mine=l.filter(([g])=>box.fav.includes(g.id)),rest=l.filter(([g])=>!box.fav.includes(g.id));
 faves.innerHTML=`<h2>Favorites</h2>${mine.length?`<div>${mine.map(x=>tile(...x)).join('')}</div>`:`<p>${HEART} Tap the heart to keep a game here.</p>`}${rest.length?`<h3>${mine.length?'More games':'All games'}</h3><div>${rest.map(x=>tile(...x)).join('')}</div>`:''}`};
const shutFaves=()=>{if(faves.hidden)return;faves.hidden=true;tabs.querySelector('[data-t="faves"]').setAttribute('aria-expanded',false);label()};
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||p<.5)return;linger(LINGER);const k=b.dataset.t;
 if(k==='home'){if(!faves.hidden&&at===home)return shutFaves();goTo(home)}
 else if(k==='like'){const id=GAMES[at].id;box.fav=box.fav.includes(id)?box.fav.filter(x=>x!==id):[...box.fav,id];save();label();b.classList.remove('pop');void b.offsetWidth;if(box.fav.includes(id))b.classList.add('pop');if(!faves.hidden)fill()}
 else if(!faves.hidden)shutFaves();else{fill();faves.hidden=false;b.setAttribute('aria-expanded',true);tabs.querySelector('[data-t="home"]').removeAttribute('aria-current');faves.scrollTop=0}});
faves.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)goTo(+b.dataset.go)});
steps.addEventListener('click',e=>{const b=e.target.closest('button');if(b)step(+b.dataset.s)});
grip.addEventListener('click',()=>ok()&&bar(!p));
addEventListener('keydown',e=>{if(e.key==='Escape'&&p&&!sosUp){e.preventDefault();e.stopPropagation();faves.hidden?bar(false):shutFaves()}},true);
/* a small soft line, only while nobody is busy playing */
let gripT=0;const gripSoon=()=>{clearTimeout(gripT);grip.classList.remove('on');gripT=setTimeout(()=>{const ready=ok()&&!p&&!glide&&!dragging&&!(at===home&&(room.grave()||room.busy()));grip.classList.toggle('on',ready);grip.tabIndex=ready?0:-1;if(!ready)gripSoon()},at===home?900:1900)};
addEventListener('pointerdown',e=>{if(!e.composedPath().includes(grip))gripSoon()},true);

/* ---- Phone numbers. They stay until they are closed, whichever game is on screen, and nothing plays under them ---- */
const showSos=(nums,text='',leaving)=>{sosUp=true;freeze();if(!GAMES[at].home)cover(at,true);sos.innerHTML=`<div>${text?`<p class="say">${esc(text)}</p>`:''}${nums}<button class="b go">Close</button></div>`;sos.hidden=false;sos.querySelector('button').onclick=()=>{sosUp=false;sos.hidden=true;gripSoon();if(at!==home)wake(at)};if(p&&!leaving)bar(false);sos.querySelector('button').focus({preventScroll:true});gripSoon()};
/* the numbers were up in the room when they swiped away: they come along */
const numbers=()=>{if(at===home&&room.help()&&!sosUp)showSos(room.help(),'',true)};

/* ---- Claude's answers: which game are they for? ---- */
const late={},hear=(i,m)=>{const l=live[i];if(!l||at!==i)return void(late[GAMES[i].id]=m);cover(i,false);l.game.play?.();l.game.hear?.({text:String(m.text)});if(p)bar(false)};
const flush=i=>{const m=late[GAMES[i].id];if(m&&live[i]){delete late[GAMES[i].id];hear(i,m)}};
const take=list=>list.filter(m=>{const g=GAMES.findIndex(x=>x.id===m.from&&!x.home),help=['crisis','partner'].includes(m.support);
 /* the room asked, or its name is on it and nothing was typed over here: it waits in the room */
 const forRoom=g<0&&(at===home||(m.from?room.asking()||!typed:room.asking()));
 if(forRoom){if(at!==home){if(help)showSos(room.numbers(m.support),plainText(m.text));else html.classList.add('fd-dot')}return true}
 if(help){showSos(room.numbers(m.support),plainText(m.text));return false}
 hear(g<0?at:g,m);return false});
const plainText=t=>String(t).replace(/[*_`#]{1,3}/g,'').trim().slice(0,900);
/* they are about to type: Claude hears how the game stands right now */
addEventListener('blur',()=>{if(at!==home&&started){typed=Date.now();room.share()}});

/* ---- May we? ---- */
const ok=()=>started&&room.open()&&!sosUp&&!Link.keys&&!Link.poster&&!document.querySelector('dialog[open]')&&!document.hidden;
const inside=(e,n)=>e.composedPath().includes(n);
const mode=e=>{if(!ok()||inside(e,faves)||inside(e,sos))return 'off';if(!(Link.big||parent===window))return 'off';
 if(inside(e,tabs)||inside(e,grip)||glide||y)return 'still';
 const H=innerHeight,sb=px('--sb'),low=e.clientY>H-sb-STRIP;if(at===home){if(inside(e,document.querySelector('#th.more')||0))return p?'still':'keep';return low&&!p?'pull':'still'}
 if(covered(at)||live[at]?.game?.still?.()&&!p)return 'still';if(!live[at])return 'still';if(p)return 'bar';return low?'edge':'play'};
let from=0,fromP=0;
const swipes={mode,wheel:()=>Link.big||parent===window,moving:()=>!!(glide||dragging),step,call:()=>p?0:bar(true),
 tap(){bar(false)},keys:ok,
 /* they went sideways in the room: they are playing, so the bar goes */
 side(){if(at===home&&p)bar(false)},
 /* caught in the middle of a slide: it stops under the finger and goes on from there */
 hold(){if(!glide)return false;const was=!!near;land();if(!was&&!near)return false;dragging=true;from=y;fromP=p;clearTimeout(hideT);draw();return true},
 move(d,start){if(start){if(at===home&&room.busy())room.hurry();stopGlide();dragging=true;from=0;fromP=p;clearTimeout(hideT);freeze();shutFaves();label()}
  y=from+d;const s=Math.sign(y);beside(s?-s:near?.d||0);p=Math.max(fromP,Math.min(1,Math.abs(y)/90));if(!near)y*=.25;draw()},
 drop(d,v,tapped){dragging=false;const D=far(1),n=near;
  if(tapped)v=0;/* a clear push, or a quick flick, goes on. Pulling back at the end changes your mind */
  const dir=-Math.sign(y),back=v&&Math.sign(v)===dir&&Math.abs(v)>.15,go=n&&!back&&(Math.abs(y)>54||Math.abs(v)>.2&&Math.abs(y)>8);
  if(go){const i=n.i;numbers();glideTo(-n.d*D,1,v,()=>{commit(i);settle()})}else{const h=at===home;glideTo(0,fromP&&h?1:covered(at)&&!h?1:0,0,()=>{beside(0);if(!h&&!covered(at)&&!p)unfreeze();if(h&&!p)room.share();if(p&&h)linger(LINGER);if(!h&&covered(at))clearTimeout(restT),restT=setTimeout(()=>wake(at),120);gripSoon()})}},
 pull(d,k,v=0){if(k==='start'){if(at!==home)room.share();stopGlide();dragging=true;freeze();label();clearTimeout(hideT)}if(k==='end'){dragging=false;return bar(d>18||v>.25,0)}p=Math.max(0,Math.min(1,d/BAR));draw()}};

return {get away(){return at!==home},get game(){return GAMES[at].id},get p(){return p},get y(){return y},get moving(){return !!(glide||dragging)},live:i=>live[GAMES.findIndex(g=>g.id===i)],GAMES,
 take,step,bar,fetch:id=>fetchPack(GAMES.findIndex(g=>g.id===id)),
 /* what Claude is told while another game is on screen, and who should get the answer */
 told(){if(at===home)return '';const g=GAMES[at];let t='';try{t=live[at]?.game.tell?.()||''}catch{}return `On screen now: ${g.name}, not the little room.\n${g.card}\nThey may type to you here. Answer as yourself, their own Claude, not as a character, in a sentence or two: it shows in a small bubble in the game. Use reply_in_room with from set to ${g.id}, and leave out mood, choices, note, aside, step, hello and sign. Bring up what was said in the little room only if they do.${t?'\n'+t:''}`},
 spot:()=>at===home?null:{at:GAMES[at].id,who:'you'},
 asking:()=>at!==home&&typed&&Date.now()-typed<12e4,
 /* the size changed, or the keyboard came or went */
 fit(){if(!started)return;const stuck=Link.keys||Link.poster;if(!stuck)Feed.hello();if(stuck){if(p||glide||y)barNow();if(at!==home){freeze();if(Link.poster)cover(at,true)}}else if(at!==home&&!covered(at)&&!p&&!glide&&!dragging)unfreeze();if(!glide&&!dragging)draw();live[at]?.game?.size?.();gripSoon()},
 start(r){room=r;for(const e of [...slides.filter(s=>s!==document.body),steps,grip,tabs,faves,sos])html.append(e);html.classList.add('fd');started=true;Swipe(swipes);label();draw();
  /* a tap in the room while the bar is out: the room is full size again before it hears about it */
  document.body.addEventListener('click',()=>{if(at===home&&(p||glide))barNow()},true);
  document.addEventListener('visibilitychange',()=>{if(at===home)return;if(document.hidden){freeze();clearTimeout(live[at]?.bye);const i=at;if(live[i])live[i].bye=setTimeout(()=>{if(document.hidden){cover(i,true);put(i)}},KEEP)}else{clearTimeout(live[at]?.bye);if(!live[at])wake(at);else if(!covered(at)&&!p)unfreeze()}});
  addEventListener('resize',()=>{if(glide){stopGlide();if(near)land();beside(0);y=0;settle()}draw();setTimeout(()=>live[at]?.game?.size?.(),60)});gripSoon()},
 /* they have just come in: the bar is there for a moment, like in any feed */
 hello(){if(!greeted&&ok()&&at===home&&!p&&!glide&&!dragging){greeted=true;if(!room.talking()&&!room.busy())bar(true,0,true)}},
 loud(v){loud=!!v}}})();
