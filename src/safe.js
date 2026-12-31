// The safe copy. The game always writes to this device first. A little later a locked copy goes to the game's own server.
// The key is 32 random bytes made here. The server only gets things worked out from it: where the home is, a token for its door, and a locked box.
// Each chat's room code opens a small box with the key in it, so any earlier chat brings the books back on a new device.
// Claude never sees the key: it is not in the chat, not in the quiet note, and the tool used here belongs to the game screen alone.
const Safe=(()=>{
const KEY='little-room-key',SHELF='little-room-shelf',enc=new TextEncoder(),dec=new TextDecoder(),PART=48e3,PARTS=16,nap=ms=>new Promise(r=>setTimeout(r,ms));
let h,box=null,code='',busy=false,again=false,timer=0,last=0,stamps=null,off=0,asked=false,hold='',pulled=0,gen=0,top=0,sure='',finding=false,coming=0;
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
/* where the browser keeps nothing, or is full, the key stays in memory: otherwise every save would start a new home */
const mem={},read=k=>{let t=mem[k];try{t??=localStorage.getItem(k)}catch{}try{const v=JSON.parse(t);return v&&typeof v==='object'?v:null}catch{return null}},write=(k,v)=>{const t=JSON.stringify(v);try{localStorage.setItem(k,t);delete mem[k];return true}catch{mem[k]=t;return false}};
/* sure: this chat is the player's own, because it was opened new here, was here before, or they said so. Only then do the books go with it */
const tied=c=>!!c&&(sure===c||!!box?.codes.includes(c)&&!box.shut.includes(c)),own=c=>{sure=c;h.own(c)};
/* an answer that is already waiting is played when the books are in: before that it could start a second book for somebody who has one. Never for long */
const arrive=()=>{coming=performance.now()+8e3},arrived=()=>{if(!finding)coming=0};
const words=l=>(Array.isArray(l)?l:[]).filter(x=>typeof x==='string'),rnd=n=>b64(crypto.getRandomValues(new Uint8Array(n)));

/* ---- keys ---- */
const sum=async(label,raw)=>{const l=enc.encode('little-room|'+label+'|'),u=new Uint8Array(l.length+raw.length);u.set(l);u.set(raw,l.length);return new Uint8Array(await crypto.subtle.digest('SHA-256',u))};
const aes=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
const lock=async(key,u,about)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(about)},key,u)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return b64(o)};
const unlock=async(key,t,about)=>{const u=un64(t);return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc.encode(about)},key,u.subarray(12)))};
/* everything that comes from one key */
const open=async k=>{const raw=un64(k);if(raw.length!==32)throw Error('key');return {k,home:b64((await sum('home',raw)).subarray(0,16)),door:b64(await sum('door',raw)),key:await aes(await sum('lock',raw))}};
const slip=async(c,k)=>lock(await aes(await sum('code',enc.encode(c))),un64(k),'slip'),unslip=async(c,t)=>b64(await unlock(await aes(await sum('code',enc.encode(c))),t,'slip'));

/* ---- packing ---- */
const pipe=async(u,s)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
const pack=async(H,doc)=>{const u=enc.encode(JSON.stringify(doc));let z=u,f=0;try{z=await pipe(u,new CompressionStream('deflate-raw'));f=1}catch{}const o=new Uint8Array(z.length+1);o[0]=f;o.set(z,1);return lock(H.key,o,H.home)};
/* an old browser that can't open a packed copy must leave it alone, not write its own over it */
const unpack=async(H,t)=>{const u=await unlock(H.key,t,H.home),z=u.subarray(1);if(u[0]&&typeof DecompressionStream==='undefined')throw Error('slow: this browser is too old to open the copy');return JSON.parse(dec.decode(u[0]?await pipe(z,new DecompressionStream('deflate-raw')):z))};

/* ---- what is kept in the copy ---- */
/* every page carries the time it last changed, and a page that has gone leaves its date, so another device doesn't bring it back */
const face=p=>{const{m,told,fresh,...x}=p;return JSON.stringify(x)};
/* a change is always later than what it changes, and than the last "Empty everything", even on a device whose clock is slow */
const stamp=S=>{const now=Math.max(Date.now(),(S.wiped||0)+1),n=new Map();for(const p of S.pages){const f=face(p),w=stamps?.get(p.t);if(stamps&&w!==f||!p.m)p.m=stamps?Math.max(now,(p.m||0)+1):p.m||p.t;n.set(p.t,f)}if(stamps)for(const t of stamps.keys())if(!n.has(t))S.torn[t]??=now;const l=Object.keys(S.torn);if(l.length>400)l.sort((a,b)=>S.torn[a]-S.torn[b]).slice(0,l.length-400).forEach(k=>delete S.torn[k]);stamps=n;top=Books.newest(S)};
const doc=S=>({v:1,wiped:S.wiped,people:S.people,gone:S.gone,torn:S.torn,pages:S.pages.map(({told,fresh,...p})=>p),them:S.them,themAt:S.themAt,quiet:S.quiet});
const empty=d=>!d.pages.length&&!Object.values(d.people).some(p=>p.id!=='me'||p.name||p.own.length);
/* the same order every time, so the same books always look the same */
const flat=v=>Array.isArray(v)?v.map(flat):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,flat(v[k])])):v,mark=async d=>b64((await sum('doc',enc.encode(JSON.stringify(flat(d))))).subarray(0,9));

/* ---- talking to the server ---- */
const call=async(op,a={},c=code)=>{const r=await h.call({op,...a},c);if(!r)throw Error('offline');if(r.slow)throw Error('slow');return r};
const mine=(H=box)=>({home:H.home,door:H.door,dev:box?.dev||a0().dev});
const a0=()=>{let d=read(KEY)||{};if(typeof d.dev!=='string'||d.dev.length<8){d={...d,dev:rnd(9)};write(KEY,d)}return d};
const keep=()=>{if(box)write(KEY,{k:box.k,dev:box.dev,v:box.v,mark:box.mark,codes:box.codes.slice(-60),shut:box.shut.slice(-60),wipe:box.wipe,top:box.top,seen:box.seen,news:box.news})};
/* the key on this device, or a new one the first time there is something worth keeping */
const mineNow=async make=>{const d=a0();if(box&&box.k===d.k)return box;if(!d.k){if(!make)return null;d.k=b64(crypto.getRandomValues(new Uint8Array(32)));write(KEY,d)}
 try{const H=await open(d.k);return box={...H,dev:d.dev,v:Number.isInteger(d.v)?d.v:0,mark:typeof d.mark==='string'?d.mark:'',codes:words(d.codes),shut:words(d.shut),wipe:+d.wipe||0,top:+d.top||0,seen:words(d.seen),news:d.news&&+d.news.t?d.news:null}}catch(e){/* only a key that is broken for good is replaced */let ok=false;try{ok=un64(d.k).length===32}catch{}if(ok)throw e;if(!make)return null;write(KEY,{dev:d.dev});return mineNow(true)}};
/* the whole locked copy, in as many pieces as it comes in. A copy that can't be read is treated as not there */
const fetchAll=async(H,have=-1)=>{let r=await call('get',{...mine(H),have});if(r.none||r.no||r.closed||r.moved||r.same||!r.n)return {...r,doc:null};let t=r.data;for(let i=1;i<r.n;i++){const x=await call('get',{...mine(H),have:-1,i});if(x.v!==r.v)return fetchAll(H);t+=x.data}
 try{return {...r,doc:await unpack(H,t)}}catch(e){if(/^slow/.test(e?.message))throw e;return {...r,doc:null}}};
/* a device that hasn't been here before: worth a quiet word in My room, in case it wasn't them */
const faces=l=>{if(!Array.isArray(l))return;const ids=l.map(d=>d.i),first=!box.seen.length,neu=l.filter(d=>d.i!==box.dev&&!box.seen.includes(d.i));if(neu.length&&!first){box.news={t:Math.max(...neu.map(d=>d.t))};h.changed()}box.seen=[...new Set([...box.seen,...ids,box.dev])].slice(-30)};

/* ---- both ways ---- */
const local=()=>{try{localStorage.setItem('little-room-1',h.dump())}catch{}};
const take=async r=>{if(!r.wiped&&!r.doc)return;/* n is 0 when it was emptied: then nothing is owed either */const d=r.doc&&typeof r.doc==='object'?r.doc:{};stamp(h.S());stamps=null;/* pages from elsewhere keep their own dates */try{h.merge({...d,wiped:Math.max(+d.wiped||0,+r.wiped||0)})}catch(e){/* the books are joined before anything is drawn: a slip in the drawing must not lose them */console.error(e);local()}stamps=null;stamp(h.S());if(r.doc)box.mark=await mark(r.doc);else if(!r.n)box.mark=''};
const send=async()=>{const S=h.S();stamp(S);let d=doc(S);const m=await mark(d);if(m===box.mark)return true;let t=await pack(box,d);
 /* far too much for one copy: the oldest notebook pages stay on this device only */
 while(t.length>PART*PARTS&&d.pages.length){d={...d,pages:d.pages.slice(Math.ceil(d.pages.length/5))};t=await pack(box,d)}
 const n=Math.ceil(t.length/PART),id=rnd(8);let r;for(let i=0;i<n;i++){r=await call('put',{...mine(),base:box.v,id,i,n,data:t.slice(i*PART,(i+1)*PART)});if(!r.ok&&!r.part)break}
 if(r.ok){box.v=r.v;box.mark=m;faces(r.devs);keep();return true}return r};
const pull=async()=>{const r=await fetchAll(box,box.v);if(r.closed||r.no)return lost();if(r.moved)return follow(r.moved);pulled=Date.now();if(r.same){faces(r.devs);keep();return}if(r.none){box.v=0;box.mark='';return}if(r.devs)faces(r.devs);await take(r);box.v=r.v;keep()};
/* this device was locked out on another one: what is here stays here, under a new key of its own */
const lost=async()=>{write(KEY,{dev:box.dev,shut:[...box.shut,...box.codes].slice(-60)});box=null;await mineNow(true);keep()};
/* two homes became one: the old one says where the new one is */
const follow=async to=>{const k=b64(await unlock(box.key,to,'move'));if(box.wipe)again=true;write(KEY,{k,dev:box.dev,shut:box.shut,wipe:box.wipe,top:box.top});box=null;await mineNow();const r=await fetchAll(box);if(r.closed||r.no)return lost();if(r.devs)faces(r.devs);await take(r);box.v=r.v||0;keep()};
const tried=new Set(),links=async()=>{/* on a shared phone the earlier chats may be somebody else's */const more=Object.keys(shelved()).length?[]:h.codes();for(const c of [tied(code)?code:'',...more]){if(!c||c===hold||tried.has(box.home+c)||box.codes.includes(c)||c!==code&&box.shut.includes(c))continue;const old=box.old,r=await call('link',{home:box.home,door:box.door,wrap:await slip(c,box.k),...old?{old:{home:old.home,door:old.door}}:{}},c);if(r.no)return;tried.add(box.home+c);if(r.ok){box.codes.push(c);box.shut=box.shut.filter(x=>x!==c);keep()}}};
/* the server's clock decides when it was emptied. If this device's clock is wrong, what was written here since then moves along with it */
const settle=at=>{const S=h.S(),d=at-S.wiped;if(!at||!d||S.wiped!==Math.max(box.wipe,box.top))return;Books.slide(S,d);S.wiped=at;stamps=null;stamp(S);local()};
/* nothing else may change the key while the copy is on its way, or it would be locked with one key and put in the other's home */
const alone=async f=>{while(busy)await nap(60);busy=true;clearTimeout(timer);try{return await f()}finally{busy=false}};
/* one go: wipe if that is still owed, send what is new, and if someone else was first, put both together and try again */
const go=async()=>{if(!code||asked)return;if(busy){again=true;return}busy=true;clearTimeout(timer);
 try{const S=h.S();if(!await mineNow(!empty(doc(S))))return;
  if(box.wipe){const w=box.wipe,r=await call('wipe',{...mine(),at:w,now:Date.now(),top:box.top});if(r.ok){box.v=r.v;box.mark='';if(box.wipe===w){settle(r.at);box.wipe=box.top=0}keep()}else if(r.closed||r.no)await lost();else if(r.moved)await follow(r.moved)}
  /* what is here isn't what was last sent: a save that was lost or came out older must not go over the good copy, so both are put together first */
  if(!pulled&&box.v>0&&box.mark&&await mark(doc(h.S()))!==box.mark)box.v=-1;
  if(pulled<Date.now()-6e4&&box.v)await pull();arrived();
  if(!empty(doc(h.S()))||box.v&&box.mark)for(let i=0;i<5;i++){const r=await send();if(r===true)break;if(r.clash){box.v=-1;await pull()}else if(r.closed||r.no)await lost();else if(r.moved)await follow(r.moved);else break}
  if(box.v>0)await links();last=Date.now();off=0}
 catch(e){if(!/offline|slow/.test(e.message))console.error(e);off=Math.min(off+1,6);timer=setTimeout(go,4e3*2**off)}
 finally{busy=false;arrived();if(again){again=false;soon()}}};
const soon=()=>{if(!code||asked||off)return;clearTimeout(timer);timer=setTimeout(go,document.hidden?0:Math.max(3500,15e3-(Date.now()-last)))};

/* ---- opening a chat ---- */
/* two people can share one phone. Each has their own books, and a chat brings out the ones it belongs to */
const shelved=()=>read(SHELF)||{},swap=async(id,k,c)=>{const s=shelved(),here=await mineNow(!empty(doc(h.S())));const cur=read(KEY)||{};if(here)s[here.home]={key:cur,save:h.dump()};const to=s[id];delete s[id];/* no space to put the other books away: then nothing changes */const had=shelved();if(!write(SHELF,s)&&here&&!here.v){write(SHELF,had);throw Error('no space')}box=null;stamps=null;pulled=0;write(KEY,to?.key||{k,dev:cur.dev});await mineNow();if(c&&!box.codes.includes(c))box.codes.push(c);keep();h.restore(to?.save||null)};
/* free: nothing was found, so what Claude already knows may start the first books */
const enter=async(c,free,{mine:was=false,since=0}={})=>{code=c;asked=false;hold='';sure=was?c:'';finding=true;arrive();const g=++gen,on=()=>{finding=false;return go()};stamp(h.S());await mineNow();
 if(box?.codes.includes(c)){if(tied(c))own(c);/* what was here before may only be missing, so nothing new is started over it */if(!(box.v>0))free();pulled=0;return on()}
 const s=shelved();for(const id in s)if(words(s[id]?.key?.codes).includes(c)){try{await alone(()=>swap(id,'',c))}catch(e){console.error(e);hold=c;finding=false;arrived();return}if(g!==gen)return;own(c);free();return on()}
 /* the player says if it is theirs. f is what a yes does */
 const ask=(o,f)=>{finding=false;asked=true;const go2=f=>async()=>{asked=false;arrive();try{await f();own(c)}finally{arrived()}await go()};h.ask({...o,yes:go2(f),...o.apart?{apart:go2(o.apart)}:{},no(){asked=false;hold=c;arrived();free();go()}})};
 for(let n=0;;n++){try{const r=await call('find',{dev:a0().dev,since});if(g!==gen)return;if(r.fresh)own(c);const bare=empty(doc(h.S()));
   /* a chat that is new to this device, and books that are here already: they only go together if the player says so */
   if(r.none){if(!tied(c)&&!bare)return ask({mine:true,here:true},async()=>{});free();return on()}
   if(r.closed||!r.wrap){if(r.closed&&box){box.shut.push(c);box.codes.push(c);keep()}free();return on()}
   let k;try{k=await unslip(c,r.wrap)}catch{free();return on()}
   if(box&&k===box.k){own(c);box.codes.push(c);keep();free();return on()}
   const H=await open(k);if(!r.full){if(!tied(c)){if(!bare)return ask({mine:true,here:true},()=>alone(()=>together(k,H,c)));free();return on()}
    /* emptied on another device: its key is still good */if(bare&&!box?.v){await alone(async()=>{write(KEY,{k,dev:a0().dev});box=null;await mineNow()});free();return on()}await mineNow(true);box.old=H;free();return on()}
   return ask({mine:!bare,apart:async()=>{await alone(()=>swap(H.home,k,c));pulled=0;box.v=-1}},()=>alone(()=>together(k,H,c)))}
  catch(e){if(!/offline|slow/.test(e.message))console.error(e);if(g!==gen)return;coming=0;await nap(Math.min(6e4,3e3*2**n))}}};
/* one set from two: the chat's key stays, and the home this device had says where everything went */
const together=async(k,H,c)=>{/* another device may have put more in the old home: that comes along, because moving empties it */if(box?.v)await pull();if(box?.k===k)return void(c&&!box.codes.includes(c)&&box.codes.push(c),keep());const was=box,r=await fetchAll({...H});if(r.moved){const k2=b64(await unlock(H.key,r.moved,'move'));return together(k2,await open(k2),c)}if(r.closed||r.no||r.none)throw Error('gone');
 if(was?.v)await call('move',{...mine(was),to:await lock(was.key,un64(k),'move')});
 write(KEY,{k,dev:a0().dev,shut:was?.shut||[]});box=null;await mineNow();if(was)box.old=was;if(c)box.codes.push(c);if(r.devs)faces(r.devs);await take(r);box.v=r.v||0;pulled=Date.now();keep()};

return {
 init(o){h=o;stamp(h.S());document.addEventListener('visibilitychange',()=>{if(document.hidden){if(timer&&!busy)go()}else if(code&&!asked&&pulled<Date.now()-3e4){off=0;go()}});addEventListener('online',()=>{off=0;go()})},
 enter,
 /* called after every save on this device */
 touch(){if(h){stamp(h.S());soon()}},
 /* everything here is new: what was read from storage, or from another window */
 reset(){stamps=null;stamp(h.S())},
 async wipe(at){/* later than anything seen here, whatever clock it was written by */const S=h.S(),t=top>=at?top+1:0;S.wiped=Math.max(at,t);stamps=null;stamp(S);await mineNow();if(box){box.wipe=at;box.top=t;box.news=null;keep();off=0;go()}},
 get news(){return box?.news||null},calm(){if(box){box.news=null;keep()}},
 /* a new key and a new home. Earlier chats and other devices no longer open the books. This device and this chat still do */
 async shut(){if(!await alone(async()=>{let was=await mineNow();if(!was)return false;for(let i=0;i<4;i++){const r=await call('close',mine(was));if(!r.moved)break;await follow(r.moved);was=box}write(KEY,{dev:was.dev,shut:[...new Set([...was.shut,...was.codes,...h.codes()])].slice(-60)});box=null;await mineNow(true);box.old=was;box.v=0;keep();pulled=Date.now();return true}))return false;await go();return true},
 doc,/* fetch and send right away */now(){pulled=0;off=0;return go()},get asking(){return asked},/* answers wait while the books are on their way */get arriving(){return asked||performance.now()<coming},/* is this chat the player's own? If not, nothing it says may take anything away */get tied(){return tied(code)},get idle(){return !busy},get at(){return box?.v||0}}})();
