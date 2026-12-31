// The line between the game and Claude. The game works without it, but nobody answers.
const Link=(()=>{
const SEEN='little-room-seen',touch=matchMedia('(pointer:coarse)'),nap=ms=>new Promise(r=>setTimeout(r,ms));
const L={on:false,code:'',big:false,below:false,tell:async()=>{},send:async()=>false};
let tallest=0,wide=0,app,h,known=0,mode='inline',stay=false,timer=0,polling=false,touched=Date.now(),eager=0,told='',lost=0,unsure=false;/* unsure: nobody has said yet that this chat is the player's own (safe.js). Remembered as q */
const seen=()=>{try{const l=JSON.parse(localStorage.getItem(SEEN));return Array.isArray(l)?l.filter(x=>x&&typeof x.code==='string'):[]}catch{return []}},keep=()=>{try{localStorage.setItem(SEEN,JSON.stringify([{code:L.code,known,...unsure?{q:1}:{}},...seen().filter(x=>x.code!==L.code)].slice(0,60)))}catch{}};
const caps=()=>app.getHostCapabilities()||{};

/* answers wait on the server until the game picks them up */
const every=()=>{const n=Date.now();return h.waiting()?1500:n<eager?2500:n-touched<18e4?5000:n-touched<18e5?12000:5e4};
const poll=async()=>{if(polling||!L.code)return;polling=true;clearTimeout(timer);const c=L.code;
 try{if(!document.hidden){const r=await app.callServerTool({name:'game_sync',arguments:{room_code:c,island_code:c,known,ready:h.here(),...h.spot()}});
  if(c===L.code&&!r.isError){lost=0;const m=(r.structuredContent?.mail||[]).filter(x=>x&&x.id>known&&typeof x.text==='string');if(m.length){known=Math.max(...m.map(x=>x.id));keep();touched=Date.now();h.mail(m)}}}}catch{if(++lost===4)h.lost()}
 polling=false;timer=setTimeout(poll,every())};
/* a piece of another game, over the same quiet line the answers come on (feed/feed.js) */
L.part=async(want,part)=>{const r=await app.callServerTool({name:'game_sync',arguments:{room_code:L.code,want,part}}),d=r.structuredContent;if(r.isError||typeof d?.piece!=='string')throw Error('no piece');return d};
/* the safe copy goes the same way, but only between the game and its server. Claude isn't part of it */
L.save=async(save,c)=>{try{const r=await app.callServerTool({name:'game_sync',arguments:{room_code:c,save}});return r?.isError?null:r?.structuredContent?.save||null}catch{return null}};L.codes=()=>seen().filter(x=>!x.q).slice(0,12).map(x=>x.code);L.own=c=>{if(unsure&&c===L.code){unsure=false;keep()}};
L.poll=()=>{eager=Date.now()+18e4;clearTimeout(timer);timer=setTimeout(poll,1200)};
const begin=(code,since,first)=>{const s=seen().find(x=>x.code===code);L.code=code;unsure=s?!!s.q:true;known=s?+s.known||0:since;L.on=true;told='';eager=Date.now()+18e4;keep();h.ready(code,s?null:first,{mine:!unsure,since});poll()};

/* what Claude is told quietly, and what the player says out loud */
L.tell=async t=>{t=`The little room. room_code: ${L.code}.\n${t}`;if(!L.on||t===told||!caps().updateModelContext)return;told=t;try{await app.updateModelContext({content:[{type:'text',text:t}]})}catch{told=''}};
L.send=async(text,where,who,extra)=>{touched=Date.now();try{const quiet=caps().updateModelContext,t=text.replace(/\n{4,}/g,'\n\n\n').replace(/[ \t]{65,}/g,' ');
 const r=await app.sendMessage({role:'user',content:[{type:'text',text:`${t}\n(The player tapped this in The little room, to say it to ${who}, the character you play across the table: ${where}. The game is open, and they are waiting for ${who} to answer there. ${quiet?`The game’s own note, its widget state, has the room_code and says who ${who} is.`:`room_code ${L.code}. ${extra}`})`}]});clearTimeout(timer);poll();return !r?.isError}catch{return false}};

/* the size of the game inside Claude, and the parts Claude's own buttons cover */
const fit=m=>{const c=app.getHostContext()||{},i=c.safeAreaInsets||{},d=document.documentElement,v=c.styles?.variables||{};d.classList.toggle('cdark',c.theme==='dark');
 for(const [k,n] of [['--c-bg','--color-background-primary'],['--c-ink','--color-text-primary'],['--c-line','--color-border-primary']])typeof v[n]==='string'?d.style.setProperty(k,v[n]):d.style.removeProperty(k);
mode=m||c.displayMode||mode;L.big=mode==='fullscreen';
 const phone=L.big&&touch.matches&&(i.top>0||L.below)/* a phone on its side has nothing at the top */,can=(c.availableDisplayModes||[]).includes('fullscreen');L.below=phone;
 /* the keyboard is up: the picture shrinks, so only the face and what they say stay */
 if(innerWidth!==wide){wide=innerWidth;tallest=0}tallest=Math.max(tallest,innerHeight);L.keys=phone&&innerHeight<tallest-140;d.classList.toggle('keys',L.keys);
 d.style.setProperty('--st',(i.top||0)+'px');d.style.setProperty('--sb',(phone?Math.max(innerWidth>=600&&innerHeight>=600?206:142,(i.bottom||0)+22):i.bottom||0)+'px');
 L.poster=!L.big&&touch.matches&&can&&!stay;d.classList.toggle('poster',L.poster);document.getElementById('full').hidden=L.big||!can;
 if(!L.big)app.sendSizeChanged({height:Math.min(L.poster?440:700,c.containerDimensions?.maxHeight||700)}).catch?.(()=>{});h.fit()};L.refit=()=>fit(mode);
L.full=async()=>{let m;try{m=await app.requestDisplayMode({mode:'fullscreen'})}catch{}if(m?.mode!=='fullscreen')stay=true;fit(m?.mode)};

L.start=async on=>{h=on;if(window.parent===window||!window.McpApp)return h.alone();
 for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{touched=Date.now()},true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});addEventListener('blur',()=>{if(L.on)L.poll()});
 let opened=false;app=new McpApp({name:'The little room',version:'1.0.0'},{availableDisplayModes:['inline','fullscreen']},{autoResize:false});
 app.addEventListener('toolresult',r=>{const d=r.structuredContent;if(opened)return;if(!d?.code)return h.lost();opened=true;begin(d.code,d.since||0,d)});
 app.addEventListener('hostcontextchanged',()=>fit());
 try{await Promise.race([app.connect(),nap(12000).then(()=>{throw 0})])}catch{return h.alone()}fit();
 setTimeout(()=>{const s=seen()[0];if(!opened&&s)begin(s.code,0)},8000)};
return L})();
