// The safe copy of the player's books and notebooks. It is locked on their device first: what is kept here is unreadable without their key.
// A home holds the locked copy. A room (one chat) can hold a pointer to a home, so that chat opened on a new device finds the books again.
//   pointer: {home, wrap, at}   wrap is the key, locked with that chat's room code. A room code alone never says which other chats belong to it
//   home:    {door, v, id, n, wiped, moved, closed, devs, plus, at}   door is a scrambled token: only someone with the key knows the real one
const YEARS=730*864e5,PART=48e3,PARTS=16,GROW_DAY=4000,GROW_HOUR=1000,DAY1=864e5,NEW_DAY=5,FRESH=18e5,NEW_MONTH=12;
const B64=/^[\w-]+$/,isB64=(v,a,b)=>typeof v==='string'&&v.length>=a&&v.length<=b&&B64.test(v);
const scramble=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('door|'+t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* so many a minute, counted in memory. Guessing a code is hopeless anyway (110 random bits): this keeps one caller from wearing the place out */
const meter=most=>{let t=0,n=0;return()=>{const now=Date.now();if(now-t>6e4){t=now;n=0}return ++n<=most}};

/* how much all homes together may grow in a day, in pieces. Every player reaches this server through Claude, so counting callers or networks would shut out the
   wrong people. An ordinary home grows by one piece in weeks. When it is too much, a game keeps everything on the device and tries again later */
const grow=async(s,k)=>{const now=Date.now(),g=await s.get('grown')||{};if(!(now-g.day<DAY1))Object.assign(g,{day:now,d:0});if(!(now-g.hour<36e5))Object.assign(g,{hour:now,h:0});if(g.d+k>GROW_DAY||g.h+k>GROW_HOUR)return {slow:true};g.d+=k;g.h+=k;await s.put('grown',g);return {ok:true}};

/* what a room does with its pointer */
const roomOps={
 /* fresh: made just now, and no other device has been here. Then it is the player's own chat, and needs no question */
 async find(s,a){const p=await s.get('home');if(p&&Date.now()-p.at>30*DAY1)await s.put('home',{...p,at:Date.now()});if(p||!a.dev||!(a.since>0))return {to:p||null};const now=Date.now(),me=await scramble(a.dev+'|'+a.since),first=await s.get('first');if(Math.abs(now-a.since)>FRESH||first&&first!==me)return {to:null};if(!first){await s.put('first',me);if(!(await s.get('mail'))?.length)await s.setAlarm(now+36e5)}return {to:null,fresh:true}},
 async link(s,a){const was=await s.get('home');if(was&&was.home!==a.home&&!a.proof)return {taken:true};await s.put('home',{home:a.home,wrap:a.wrap,at:Date.now()});await s.delete('first');if(!(await s.get('mail'))?.length)await s.setAlarm(Date.now()+YEARS);return {ok:true}},
 /* emptied: the answers from before that go too */
 async forget(s,a){const l=await s.get('mail');if(l?.length)await s.put('mail',l.filter(m=>m.id>a.at));return {ok:true}},
 async unlink(s,a){const was=await s.get('home');if(was?.home===a.home)await s.delete('home');return {ok:true}}};
/* an hour after the last answer the mail goes. A pointer stays, for two years after the last time that chat was opened */
const sweep=async s=>{const p=await s.get('home'),h=await s.get('meta');if(h)return h.at+YEARS<=Date.now()?s.deleteAll():s.setAlarm(h.at+YEARS);if(!p||p.at+YEARS<=Date.now())return s.deleteAll();if(await s.get('mail'))await s.put('home',{...p,at:Date.now()});await s.delete('mail');await s.setAlarm(Date.now()+YEARS)};

/* a clock that is wrong by more than a minute is put right with ours. top is the newest thing the device had seen, which goes too */
const when=(a,now)=>{const n=v=>Number.isFinite(v)&&v>0?v:0,at=n(a.at)||now,c=n(a.now);return Math.min(Math.max(c&&Math.abs(now-c)>6e4?at-c+now:at,n(a.top)),now+YEARS)};
/* what a home does. Everything but "about" needs the right door token */
const shape=m=>({v:m.v,n:m.n,wiped:m.wiped,...m.moved?{moved:m.moved}:{},...m.closed?{closed:true}:{},plus:m.plus});
/* the token is worked out before anything is read: from then on, nothing else can slip in between */
async function homeOp(s,op,a){const door=op==='about'?'':await scramble(a.door);let m=await s.get('meta');const now=Date.now();
 if(op==='about')return m?{full:m.n>0||!!m.moved,closed:!!m.closed,wiped:m.wiped}:{full:false};
 if(m&&m.door!==door)return {no:true};if(op==='check')return {ok:!!m,n:m?.n||0};
 if(!m){if(op!=='put'&&op!=='wipe')return {none:true};if(!a.may&&!a.i)return {slow:true};/* plus is kept free for a supporter's mark later */m={door,v:0,id:'',n:0,wiped:0,moved:'',closed:false,devs:[],plus:null,at:now}}
 if((m.closed||m.moved)&&op!=='get')return shape(m);
 /* a device this home hasn't seen before is let in and written down, a few a day at most */
 if(!m.devs.some(d=>d.i===a.dev)){const n=t=>m.devs.filter(d=>now-d.t<t).length;if(m.devs.length&&(n(DAY1)>=NEW_DAY||n(30*DAY1)>=NEW_MONTH))return {slow:true};m.devs=[...m.devs,{i:a.dev,t:now}].slice(-24);if(op==='get')await s.put('meta',m)}
 const devs=m.devs.map(d=>({i:d.i,t:d.t}));
 if(op==='get'){if(now-m.at>30*DAY1){m.at=now;await s.put('meta',m);await s.setAlarm(now+YEARS)}const i=Math.max(0,a.i|0);if(a.have===m.v&&!i)return {...shape(m),same:true,devs};return {...shape(m),devs,data:i<m.n?await s.get(`c:${m.id}:${i}`)||'':''}}
 if(op==='put'){if(a.base!==m.v)return {clash:true,v:m.v};if(!a.i&&!a.may)return {slow:true};
  /* a copy in pieces says at the first one how many there will be, and keeps to it */
  if(a.n>1){if(!a.i)await s.put('going',{id:a.id,n:a.n});else{const g=await s.get('going');if(g?.id!==a.id||g.n!==a.n)return {clash:true,v:m.v}}}
  /* pieces of a save that was broken off go when the next one starts, or after a day if this home never got a whole one */
  if(!a.i&&a.n>1){const l=[...(await s.list({prefix:'c:'})).keys()].filter(k=>!k.startsWith(`c:${m.id}:`));if(l.length)await s.delete(l.slice(0,100))}
  await s.put(`c:${a.id}:${a.i}`,a.data);if(a.i<a.n-1){if(!m.v)await s.setAlarm(now+DAY1);return {part:true,v:m.v}}
  const all=await s.list({prefix:'c:'}),mine=[...all.keys()].filter(k=>k.startsWith(`c:${a.id}:`));if(mine.length!==a.n)return {clash:true,v:m.v};
  Object.assign(m,{v:m.v+1,id:a.id,n:a.n,at:now});await s.put('meta',m);await s.delete('going');const old=[...all.keys()].filter(k=>!mine.includes(k));for(let i=0;i<old.length;i+=100)await s.delete(old.slice(i,i+100));await s.setAlarm(now+YEARS);return {ok:true,v:m.v,devs}}
 /* emptied, moved or closed: the locked copy goes, and only a date (or the new address, locked) is left so other devices know */
 const clear=async x=>{const all=[...(await s.list({prefix:'c:'})).keys()];for(let i=0;i<all.length;i+=100)await s.delete(all.slice(i,i+100));Object.assign(m,{v:m.v+1,n:0,id:'',at:now},x);await s.put('meta',m);await s.setAlarm(now+YEARS);return {ok:true,v:m.v}};
 if(op==='wipe'){const at=when(a,now);return {...await clear({wiped:Math.max(m.wiped,at)}),at}}
 if(op==='move')return clear({moved:a.to});
 if(op==='close')return clear({closed:true,devs:[]});
 return {no:true}}

/* the game's own calls, checked before anything is touched */
async function keepSafe(env,c,v){const a=v&&typeof v==='object'?v:{},op=a.op,home=isB64(a.home,20,30)?a.home:'',door=isB64(a.door,40,50)?a.door:'',at=h=>env.ISLAND.get(env.ISLAND.idFromName('home:'+h)),to=async(stub,op,a)=>(await stub.fetch('https://room/',{method:'POST',body:JSON.stringify({op,a})})).json(),room=env.ISLAND.get(env.ISLAND.idFromName(c));
 if(op==='find'){const r=await to(room,'home-find',{dev:isB64(a.dev,8,24)?a.dev:'',since:Number.isFinite(a.since)?a.since:0});if(!r.to)return r.slow?r:{none:true,...r.fresh?{fresh:true}:{}};const h=await to(at(r.to.home),'home:about',{});return {home:r.to.home,wrap:r.to.wrap,...h}}
 if(!home||!door)return {bad:true};
 if(op==='link'){if(!isB64(a.wrap,60,120))return {bad:true};if(!(await to(at(home),'home:check',{door})).ok)return {no:true};
  const o=a.old&&isB64(a.old.home,20,30)&&isB64(a.old.door,40,50)?a.old:null,now=o&&await to(room,'home-find',{}),proof=!!(o&&now.to?.home===o.home&&(await to(at(o.home),'home:check',{door:o.door})).ok);return to(room,'home-link',{home,wrap:a.wrap,proof})}
 if(op==='unlink')return (await to(at(home),'home:check',{door})).ok?to(room,'home-unlink',{home}):{no:true};
 const dev=isB64(a.dev,8,24)?a.dev:'';if(!dev)return {bad:true};
 /* more space than this home has now is asked for first */
 const may=async n=>{const h=await to(at(home),'home:check',{door}),k=h.no||h.slow?0:h.ok?Math.max(0,n-h.n):n;return !k||!!(await to(env.ISLAND.get(env.ISLAND.idFromName('gate')),'grow',{k})).ok};
 if(op==='get')return to(at(home),'home:get',{door,dev,have:Number.isInteger(a.have)?a.have:-1,i:Number.isInteger(a.i)?a.i:0});
 if(op==='put'){const {i,n,id,base}=a;if(![i,n,base].every(Number.isInteger)||n<1||n>PARTS||i<0||i>=n||base<0||!isB64(id,6,20)||!isB64(a.data,1,PART))return {bad:true};return to(at(home),'home:put',{door,dev,i,n,id,base,data:a.data,may:i?false:await may(n)})}
 if(op==='wipe'){const r=await to(at(home),'home:wipe',{door,dev,at:a.at,now:a.now,top:a.top,may:await may(1)});if(r.ok)await to(room,'home-forget',{at:Math.min(r.at,Date.now())});return r}
 if(op==='move')return isB64(a.to,60,120)?to(at(home),'home:move',{door,dev,to:a.to}):{bad:true};
 if(op==='close')return to(at(home),'home:close',{door,dev});
 return {bad:true}}
