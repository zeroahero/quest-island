// The books about people: what is in them, how Claude's lines get in, and how two devices' books become one.
// Only plain data here. No drawing (book.js, desk.js, read.js) and no saving (safe.js).
//   person: {id, name, is, also, look, feel, how, open, openAt, facts, story, loose, own, cut, cover, n, since, at, up}
//   line:   {i, t, at}  and sometimes was (a crossed-out fact), draw and feel (its sketch), hard (from before: a line kept without a sketch. Still read, never made), k (own book)
// Every line has its own id, so two devices can add lines at once and a torn line can be told apart from a new one.
const Books=(()=>{
const ME='me',DAY=864e5,MAX={people:60,facts:40,story:120,loose:6,own:80,cut:240,gone:80},LISTS=['facts','story','loose','own'],KINDS=['matters','laugh','brave'],HOW=['close','apart','behind'],WINGS=['sex','health','money'];/* r on a line: it was said in one of these rooms, so it is no hint or loose end anywhere else. An open book still shows it all */
const CLOTH=['#c4574a','#3f9490','#5f8fc0','#d6a23a','#8d66a5','#6f9f63','#b8623c','#803347','#3e5480','#e08b48','#7c4668','#58b0ac','#8c9157','#c97b93'],PATTERN=['plain','leaf','stripe','dots','grid','plain'];
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],num=v=>Number.isFinite(v)&&v>0?v:0,own=(o,k)=>Object.hasOwn(o,k);
/* cut at a word when it has to be cut, and never in the middle of a letter */
const txt=(v,n)=>{const t=typeof v==='string'?v.replace(/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\*\*/g,'').replace(/\s+/g,' ').trim():'';if(t.length<=n)return t;const c=[...t].slice(0,n-1).join(''),i=c.lastIndexOf(' ');return (i>n*.6?c.slice(0,i):c).trimEnd()+'…'};
const line=(v,n=110)=>{const t=typeof v==='string'?v.replace(/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim():'';return t.length<=n?t:txt(t,n)};
const hash=s=>{let h=5381;for(const c of s)h=Math.imul(h,33)^c.codePointAt(0);return (h>>>0).toString(36)},plain=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),print=s=>hash(plain(s));
const rand=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>(b%36).toString(36)).join(''),newId=()=>'p'+rand(5),ID=/^(me|p[0-9a-z]{3,8})$/,LINE=/^[0-9a-z]{4,10}$/;

/* ---- reading what was saved ---- */
const cleanLine=(l,k)=>{l=obj(l);const t=line(l.t);if(!t||typeof l.i!=='string'||!LINE.test(l.i))return null;const o={i:l.i,t,at:num(l.at)};
 if(l.hard===true)o.hard=true;else{const d=txt(l.draw,48),f=txt(l.feel,30);if(d)o.draw=d;if(f)o.feel=f}const w=k==='facts'?line(l.was):'';if(w)o.was=w;if(k==='own')o.k=KINDS.includes(l.k)?l.k:'matters';if(WINGS.includes(l.r))o.r=l.r;return o};
const cleanLines=(l,k)=>{const seen=new Set();return arr(l).map(x=>cleanLine(x,k)).filter(x=>x&&!seen.has(x.i)&&seen.add(x.i)).slice(-MAX[k])};
const bare=id=>({id,name:'',is:'',also:[],look:'',feel:'',how:'',open:'',openAt:0,facts:[],story:[],loose:[],own:[],cut:{},cover:id===ME?['#27365f','stars']:coverFor(id),n:0,since:0,at:0,up:0});
const coverFor=(id,used=[])=>{const h=parseInt(hash(id+'c'),36),free=CLOTH.filter(c=>!used.includes(c)),l=free.length?free:CLOTH;return [l[h%l.length],PATTERN[(h>>>8)%PATTERN.length]]};
const clean=(p,id)=>{p=obj(p);const o=bare(id);if(!ID.test(id))return null;Object.assign(o,{name:txt(p.name,24),is:txt(p.is,40),also:[...new Set(arr(p.also).map(x=>txt(x,24)).filter(Boolean))].slice(0,6),look:txt(p.look,150),feel:txt(p.feel,40),how:HOW.includes(p.how)?p.how:'',open:line(p.open,150),openAt:num(p.openAt),n:Math.min(999,num(p.n)|0),since:num(p.since),at:num(p.at),up:num(p.up)});
 for(const k of LISTS)o[k]=cleanLines(p[k],k);
 o.cut=Object.fromEntries(Object.entries(obj(p.cut)).filter(([k,v])=>LINE.test(k)&&Array.isArray(v)&&num(v[0])).map(([k,v])=>[k,[v[0],typeof v[1]==='string'?v[1].slice(0,8):'']]).slice(-MAX.cut));
 for(const k of LISTS)o[k]=o[k].filter(x=>!own(o.cut,x.i));
 const c=arr(p.cover);if(/^#[0-9a-f]{6}$/i.test(c[0])&&[...PATTERN,'stars'].includes(c[1]))o.cover=[c[0],c[1]];return id===ME||o.name?o:null};
const load=v=>{const o={};for(const[id,p]of Object.entries(obj(v)).slice(0,MAX.people*4)){/* two full desks can meet: nobody is dropped for it. New books stop at MAX.people */const c=clean(p,id);if(c)o[id]=c}return o};
const loadGone=v=>Object.fromEntries(Object.entries(obj(v)).filter(([k,g])=>ID.test(k)&&k!==ME&&num(obj(g).t)).map(([k,g])=>[k,{n:txt(g.n,24),is:txt(g.is,40),t:g.t,...ID.test(g.to)?{to:g.to}:{}}]).slice(-MAX.gone));
const me=S=>S.people[ME]??=bare(ME);

/* ---- who is meant? ---- */
const KIN={mom:'mum mam mom mommy mummy mama mother ma',dad:'dad daddy papa father pa',brother:'brother bro',sister:'sister sis',son:'son',daughter:'daughter',child:'child kid baby',husband:'husband hubby',wife:'wife',partner:'partner fiance fiancé fiancee fiancée',boyfriend:'boyfriend',girlfriend:'girlfriend',boss:'boss manager supervisor',colleague:'colleague coworker co-worker workmate teammate',friend:'friend bestie mate buddy',neighbor:'neighbor neighbour',grandma:'grandma gran nan nana granny grandmother',grandpa:'grandpa grandad granddad grandfather',uncle:'uncle',aunt:'aunt auntie aunty',cousin:'cousin',niece:'niece',nephew:'nephew',ex:'ex ex-husband ex-wife ex-boyfriend ex-girlfriend',roommate:'roommate flatmate housemate',teacher:'teacher',therapist:'therapist counselor',doctor:'doctor',landlord:'landlord'},KEY=Object.create(null);
for(const[k,l]of Object.entries(KIN))for(const w of l.split(' '))KEY[w]=k;
/* the kind of person: "your little brother" and "my brother" are the same kind. What is left ("from work") tells two apart */
const kin=is=>{const w=String(is).toLowerCase().split(/[^\p{L}-]+/u);if(w.includes('law')||/in-law/.test(is))return 'in-law '+(w.map(x=>KEY[x]).find(Boolean)||'');return w.map(x=>KEY[x]).find(Boolean)||plain(is).replace(/\b(my|your|the|a|an|old|little|big|older|younger|best)\b/g,'').trim()};
const names=p=>[p.name,...p.also].filter(Boolean),unmy=t=>t.replace(/^(my|your|our|the) (?=\S)/i,''),called=(p,t)=>{const x=plain(unmy(String(t)));return !!x&&names(p).some(n=>plain(n)===x||KEY[plain(n)]&&KEY[plain(n)]===KEY[x])};
/* one person or none: when two could be meant it is never guessed */
const find=(S,name,is='')=>{const l=Object.values(S.people).filter(p=>p.id!==ME&&called(p,name)),k=is&&kin(is);if(!l.length)return null;const same=k?l.filter(p=>!p.is||kin(p.is)===k):l;return same.length===1?same[0]:same.length?false:null};
/* "my mom" and "Linda, your mom" are one book, as long as there is only one it could be. A new name for someone called just Mom is remembered */
const ONLY='mom dad husband wife partner boyfriend girlfriend boss'.split(' '),NEAR=[...ONLY,'brother','sister','son','daughter'],word=n=>KEY[plain(unmy(n))];
const same=(S,name,is='')=>{const p=find(S,name,is);if(p!==null)return p;const k=word(name)||is&&kin(is);if(!NEAR.includes(k)||is&&kin(is)!==k)return null;const l=Object.values(S.people).filter(p=>p.id!==ME&&(kin(p.is)===k||!p.is&&word(p.name)===k));
 if(l.length>1&&word(name))return false;return l.length===1&&(word(name)||ONLY.includes(k)&&names(l[0]).every(word))?l[0]:null};
const real=(S,id)=>{for(let i=0;i<6&&!own(S.people,id);i++){const g=own(S.gone,id)&&S.gone[id].to;if(!g)return null;id=g}return own(S.people,id)?S.people[id]:null};
/* names in the player's own words, seen by the game itself: at most two. "my brother" counts when there is only one brother */
const spot=(S,text)=>{const low=' '+String(text).toLowerCase().replace(/[’']s\b/g,'').replace(/[^\p{L}\p{N}’' -]+/gu,' ').replace(/\s+/g,' ')+' ',hit=[];
 for(const p of Object.values(S.people))if(p.id!==ME)for(const n of names(p)){const i=low.indexOf(' '+n.toLowerCase()+' ');if(i>=0&&(n.length>2||/\p{Lu}/u.test(n)&&String(text).includes(n)))hit.push([i,p])}
 for(const m of low.matchAll(/ my (?:(?:little|big|older|younger|best|old|new|twin|baby) )?([\p{L}-]+)/gu)){const k=KEY[m[1]];if(!k)continue;const l=Object.values(S.people).filter(p=>p.id!==ME&&(kin(p.is)===k||names(p).some(n=>KEY[plain(n)]===k)));if(l.length===1)hit.push([m.index,l[0]])}
 /* two people with the same name in one sentence, and nothing to tell them apart: nobody is reached for */
 const l=[...new Map(hit.sort((a,b)=>a[0]-b[0]).map(([i,p])=>[p.id,[i,p]])).values()],unsure=new Set(l.filter(([i,p])=>l.some(([j,q])=>q!==p&&i===j)).map(([,p])=>p.id));return l.filter(([,p])=>!unsure.has(p.id)).slice(0,2).map(([,p])=>p.id)};

/* ---- Claude's lines go in ---- */
const share=(a,b)=>{const w=t=>new Set(plain(t).split(' ').filter(x=>x.length>2)),A=w(a),B=w(b);if(!A.size||!B.size)return 0;let n=0;A.forEach(x=>B.has(x)&&n++);return n/Math.min(A.size,B.size)};
const like=(l,t)=>{if(!t)return -1;let best=-1,s=.5;l.forEach((x,i)=>{const k=plain(x.t)===plain(t)?2:share(x.t,t);if(k>s||k===s&&best<0){s=k;best=i}});return best};
const cutLine=(p,k,i,now)=>{const n=p[k].findIndex(x=>x.i===i);if(n<0)return null;const[x]=p[k].splice(n,1);p.cut[i]=[now,print(x.t)];const c=Object.keys(p.cut);if(c.length>MAX.cut)delete p.cut[c[0]];p.up=Math.max(now,p.up+1);return x};
/* taped back in: the same words under a new id, so a device that already knows about the tear still gets them */
const mend=(p,k,x,now)=>{const o={...x,i:rand(6)};delete p.cut[x.i];p.cut[x.i]=[now,''];p[k].push(o);p[k].sort((a,b)=>a.at-b.at);p.up=Math.max(now,p.up+1);return o};
/* seed: the same answer read on two phones gives the same ids, so it is one line when they meet */
const seeded=(seed,...l)=>seed?hash([seed,...l].join('|')).padStart(5,'0'):'';
const write=(p,k,t,now,x={},seed='')=>{const h=print(t);if(!t||LISTS.some(q=>p[q].some(y=>print(y.t)===h))||Object.values(p.cut).some(c=>c[1]===h))return null;
 const o=cleanLine({i:seeded(seed,k,t)||rand(6),t,at:now,...x},k);if(!o)return null;p[k].push(o);
 /* full: the oldest goes, but a story keeps its very first line */
 while(p[k].length>MAX[k])p[k].splice(k==='story'?1:0,1);return o};
/* entries as the server cleaned them. out tells the desk what to do: whose books, what is new, what was crossed out */
const apply=(S,list,{now=Date.now(),first=false,seed='',wing='',gentle=false}={})=>{/* a slow clock never makes a change older than what it changes */now=Math.max(now,(S.wiped||0)+1);const put=(p,k,t,now,x)=>gentle&&p[k].length>=MAX[k]?null:write(p,k,t,now,{...x,r:wing},seed);const out={ids:[],born:[],fixed:[],lines:{},gone:[],away:[],full:false,at:now};
 /* gentle: from a chat the player hasn't said is theirs. Lines can be added, and nothing is changed or taken away */
 for(const e of arr(list).map(obj).filter(e=>!gentle||!e.gone).map(e=>{if(!gentle)return e;const {fix,same,back,tied,look,feel,how,open,...x}=e;return x})){let p=null,x=0;const name=unmy(txt(e.name,24)),is=txt(e.is,40);
  if(e.who===ME||e.who==='you')p=me(S);
  else{if(e.who)p=ID.test(e.who)?real(S,e.who):find(S,txt(e.who,24),is)||null;
   if(!p&&e.who&&ID.test(e.who)&&own(S.gone,e.who)&&!e.back)continue;
   if(!p&&name){p=same(S,name,is);if(p===false)continue;if(p&&!called(p,name)&&!word(name))p.also=[name,...p.also].slice(0,6)}}
  if(e.gone){if(p&&p.id!==ME){out.gone.push(p.id);out.away.push(p);remove(S,p.id,now)}else if(p)wipeMine(S,now);continue}
  if(!p){if(!name)continue;const g=Object.entries(S.gone).filter(([,g])=>!g.to&&g.n&&plain(g.n)===plain(name)&&(!is||!g.is||kin(g.is)===kin(is)));
   if(g.length){if(!e.back)continue;g.forEach(([,g])=>{g.n='';g.t=Math.max(now,g.t+1)})}
   const all=Object.values(S.people).filter(q=>q.id!==ME);if(all.length>=MAX.people){out.full=true;continue}
   const mark='p'+seeded(seed,name,is),id=seed&&!own(S.people,mark)&&!own(S.gone,mark)?mark:newId();p=S.people[id]=bare(id);p.cover=coverFor(id,all.sort((a,b)=>b.at-a.at).slice(0,8).map(q=>q.cover[0]));p.name=name;p.since=now;out.born.push(id)}
  else if(name&&e.who&&name!==p.name&&p.id!==ME&&!gentle){if(p.name&&!called({name,also:[]},p.name)&&!p.also.includes(p.name))p.also=[p.name,...p.also].slice(0,6);p.name=name;p.also=p.also.filter(a=>a!==name)}
  if(p.id===ME&&name&&(!gentle||!p.name))p.name=name;
  if(is&&p.id!==ME&&(!gentle||!p.is))p.is=is;for(const a of [e.also].flat()){const n=txt(a,24);if(n&&n!==p.name&&!p.also.includes(n))p.also=[...p.also,n].slice(-6)}
  if(e.same&&p.id!==ME){const q=real(S,String(e.same));if(q&&q!==p&&q.id!==ME)p=blend(S,p,q,now)}
  if(!p.since&&!p.name&&!p.look&&!lines(p).length)p.since=now;
  const look=txt(e.look,150);if(look&&(look.length>=p.look.length*.6||e.fix))p.look=look;const f=txt(e.feel,40);if(f)p.feel=f;if(HOW.includes(e.how))p.how=e.how;
  const mine=p.id===ME,pic={draw:e.draw,feel:e.feel},fact=line(e.fact),story=line(e.story);
  if(mine){const k=KINDS.includes(e.kept)?e.kept:'matters';if(story&&put(p,'own',story,now,{...pic,k}))x++;if(fact&&put(p,'own',fact,now,{k:story?'matters':k,...story?{}:pic}))x++}
  else{const t=fact||'',i=e.fix?like(p.facts,line(e.fix)):-1;
   if(t&&i>=0&&plain(p.facts[i].t)!==plain(t)){const f=p.facts[i];f.was=f.t;f.t=t;f.at=Math.max(now,f.at+1);if(wing)f.r=wing;out.fixed.push({id:p.id,was:f.was,now:t});x++}
   else if(t&&put(p,'facts',t,now))x++;
   if(story&&put(p,'story',story,now,pic))x++;
   if(e.tied){const j=like(p.loose,line(e.tied));if(j>=0)cutLine(p,'loose',p.loose[j].i,now)}
   if(put(p,'loose',line(e.loose),now))x++}
  /* the line for when the book is opened. */
  const open=line(e.open,150);if(open){p.open=open;p.openAt=Math.max(now,p.openAt+1)}
  p.at=now;p.up=Math.max(now,p.up+1);p.n=Math.min(999,p.n+1);if(!first)out.lines[p.id]=(out.lines[p.id]||0)+x;if(!out.ids.includes(p.id))out.ids.push(p.id)}
 out.ids=out.ids.filter(i=>own(S.people,i)).slice(0,2);return out};
/* is this sign or hello about them? */
const about=(p,t)=>{const x=` ${plain(t||'')} `,k=kin(p.is);return names(p).some(n=>x.includes(` ${plain(n)} `)||!!KEY[plain(n)]&&x.split(' ').some(w=>KEY[w]===KEY[plain(n)]))||NEAR.includes(k)&&[...x.matchAll(/ your (\S+)/g)].some(m=>KEY[m[1]]===k)};
/* a book that goes takes its name off the door and its waiting hello along. The notebook pages stay */
const remove=(S,id,now=Date.now())=>{const p=S.people[id];if(!p||id===ME)return;for(const g of S.pages||[]){if(g.sign&&called(p,g.sign)){delete g.sign;delete g.fresh}if(g.hello&&about(p,g.hello))delete g.hello}S.gone[id]={n:p.name,is:p.is,t:Math.max(now,(S.wiped||0)+1)};delete S.people[id];const l=Object.keys(S.gone);if(l.length>MAX.gone)delete S.gone[l[0]]};
const wipeMine=(S,now=Date.now())=>{const p=me(S);p.own.slice().forEach(x=>cutLine(p,'own',x.i,now));Object.assign(p,{name:'',look:'',open:'',openAt:Math.max(now,p.openAt+1),up:Math.max(now,p.up+1),n:0})};
/* two books that turn out to be one person: the older book stays */
const pour=(a,b)=>{for(const k of LISTS)for(const x of b[k])if(!own(a.cut,x.i)&&!a[k].some(y=>y.i===x.i||plain(y.t)===plain(x.t)))a[k].push(x);tidy(a);for(const n of names(b))if(!names(a).some(m=>plain(m)===plain(n)))a.also=[...a.also,n];a.cut={...b.cut,...a.cut};a.look=a.look.length>=b.look.length?a.look:b.look;a.feel||=b.feel;a.how||=b.how;a.is||=b.is;a.n=Math.max(a.n,b.n);a.at=Math.max(a.at,b.at);a.up=Math.max(a.up,b.up);if(b.openAt>a.openAt){a.open=b.open;a.openAt=b.openAt}};
const tidy=p=>{p.also=[...new Set(p.also)].sort().slice(0,6);for(const k of LISTS){p[k]=p[k].filter(x=>!own(p.cut,x.i)).sort((a,b)=>a.at-b.at||(a.i<b.i?-1:1));if(p[k].length>MAX[k])p[k]=k==='story'?[p[k][0],...p[k].slice(1-MAX[k])]:p[k].slice(-MAX[k])}};
const older=(p,q)=>p.since<q.since||p.since===q.since&&p.id<q.id;
const blend=(S,p,q,now)=>{const[a,b]=older(p,q)?[p,q]:[q,p],name=p.name;pour(a,b);if(name&&a.name!==name){a.also=[a.name,...a.also.filter(x=>x!==name&&x!==a.name)].slice(0,6);a.name=name}a.up=now;S.gone[b.id]={n:'',is:'',t:now,to:a.id};delete S.people[b.id];return a};

/* ---- two devices become one. It doesn't matter which way round, or how often ---- */
const later=(a,b)=>JSON.stringify(a)>=JSON.stringify(b)?a:b;
/* one line, changed on one side: the newer words. The room it was said in is never lost */
const pick=(x,y)=>{const[z,o]=(x.at!==y.at?x.at>y.at:later(x,y)===x)?[x,y]:[y,x];return z.r||!o.r?z:{...z,r:o.r}};
const both=(a,b)=>{const n=a.up!==b.up?a.up>b.up?a:b:later(a,b),o={...n,also:[...new Set([...a.also,...b.also])].filter(x=>plain(x)!==plain(n.name))},old=a.since&&b.since?older(a,b)?a:older(b,a)?b:later(a,b):a.since?a:b;o.since=old.since;o.cover=old.cover;o.n=Math.max(a.n,b.n);o.at=Math.max(a.at,b.at);const h=a.openAt!==b.openAt?a.openAt>b.openAt?a:b:a.open>=b.open?a:b;o.open=h.open;o.openAt=h.openAt;
 o.cut={...a.cut};for(const[k,v]of Object.entries(b.cut))if(!own(o.cut,k)||v[0]>o.cut[k][0]||v[0]===o.cut[k][0]&&v[1]>o.cut[k][1])o.cut[k]=v;o.cut=Object.fromEntries(Object.entries(o.cut).sort((x,y)=>x[1][0]-y[1][0]||(x[0]<y[0]?-1:1)).slice(-MAX.cut));
 for(const k of LISTS){const m=new Map(a[k].map(x=>[x.i,x]));for(const x of b[k]){const y=m.get(x.i);m.set(x.i,y?pick(x,y):x)}o[k]=[...m.values()]}tidy(o);return o};
const after=(p,w)=>{if(!w)return p;const o={...p};for(const k of LISTS)o[k]=p[k].filter(x=>x.at>w);if(p.up<=w)return p.id===ME?bare(ME):null;if(p.since>w)return o;const l=lines(o);if(!l.length)return p.id===ME?{...bare(ME),name:p.name,up:p.up}:null;
 /* emptied on one device while the other wrote on: only what is newer stays, and the book starts there */
 o.facts=o.facts.map(({was,...x})=>x);const open=p.openAt>w;return {...o,look:'',feel:'',how:'',also:[],n:Math.min(p.n,l.length),open:open?p.open:'',openAt:open?p.openAt:0,since:Math.min(...l.map(x=>x.at))}};
/* the newest date anywhere, and moving every date along: for clocks that are wrong (safe.js) */
const newest=S=>{let t=S.themAt||0;const f=x=>{if(x>t)t=x};for(const p of Object.values(S.people)){f(p.up);f(p.at);lines(p).forEach(x=>f(x.at))}for(const g of Object.values(S.gone))f(g.t);for(const p of S.pages)f(p.m||p.t);return t};
const slide=(S,d)=>{const f=(o,k)=>{if(o[k])o[k]=Math.max(1,o[k]+d)};for(const p of Object.values(S.people)){for(const k of ['since','at','up','openAt'])f(p,k);lines(p).forEach(x=>f(x,'at'));Object.values(p.cut).forEach(c=>f(c,0))}for(const g of Object.values(S.gone))f(g,'t');for(const k in S.torn)f(S.torn,k);for(const p of S.pages)f(p,'m');f(S,'themAt')};
/* a book that only says "Mom" and one for "Mom, your mom" are one person, when there is nobody else it could be and no such book was ever taken away. The older book stays, with every line from both */
const pair=(P,G)=>{for(const i of Object.keys(P).sort()){const p=P[i];if(!p||i===ME||p.is||!p.name)continue;const k=word(p.name),l=Object.values(P).filter(q=>q!==p&&q.id!==ME&&(called(q,p.name)||ONLY.includes(k)&&kin(q.is)===k));if(l.length!==1||Object.values(G).some(g=>g.n&&called(p,g.n)))continue;
 const[x,y]=older(p,l[0])?[p,l[0]]:[l[0],p];pour(x,y);G[y.id]={n:'',is:'',t:Math.max(1,x.up,y.up),to:x.id};delete P[y.id]}};
const join=(a,b)=>{const wiped=Math.max(a.wiped,b.wiped),P={},G={},A=a.people,B=b.people;
 for(const k of new Set([...Object.keys(a.gone),...Object.keys(b.gone)])){const x=a.gone[k],y=b.gone[k],g=!x?y:!y?x:x.t!==y.t?x.t>y.t?x:y:later(x,y);if(g.t>wiped)G[k]=g}
 for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const x=A[k]&&after(A[k],wiped),y=B[k]&&after(B[k],wiped);if(x||y)P[k]=x&&y?both(x,y):structuredClone(x||y)}
 for(const k of Object.keys(P).sort())if(own(G,k)){const to=G[k].to,p=P[k];delete P[k];if(to){let t=to;for(let i=0;i<6&&!own(P,t)&&G[t]?.to;i++)t=G[t].to;if(own(P,t))pour(P[t],p);else if(!own(G,t))P[t]={...p,id:t}}}
 /* the same new person started on both devices before they met */
 const only=(X,Y)=>Object.keys(P).filter(k=>k!==ME&&own(X,k)&&!own(Y,k));for(const i of only(A,B))for(const j of only(B,A)){const p=P[i],q=P[j];if(!p||!q||plain(p.name)!==plain(q.name)||kin(p.is)!==kin(q.is))continue;const[x,y]=older(p,q)?[p,q]:[q,p];pour(x,y);G[y.id]={n:'',is:'',t:Math.max(1,x.up,y.up),to:x.id};delete P[y.id]}
 pair(P,G);Object.values(P).forEach(tidy);
 const torn={...a.torn};for(const[k,t]of Object.entries(b.torn))torn[k]=Math.max(t,torn[k]||0);for(const k in torn)if(torn[k]<=wiped)delete torn[k];
 const m=new Map();for(const g of [...a.pages,...b.pages]){if(own(torn,g.t)||(g.m||g.t)<=wiped)continue;const o=m.get(g.t);m.set(g.t,!o?g:(g.m||0)!==(o.m||0)?(g.m||0)>(o.m||0)?g:o:later(g,o))}
 const T=a.themAt!==b.themAt?a.themAt>b.themAt?a:b:a.them>=b.them?a:b;
 return {v:1,wiped,people:P,gone:G,torn,pages:[...m.values()].sort((x,y)=>x.t-y.t),them:!wiped||T.themAt>wiped?T.them:'',themAt:T.themAt,quiet:Math.max(a.quiet,b.quiet)}};

/* ---- the order on the desk, and what Claude is told ---- */
const FIT={parents:'mom dad in-law',kids:'son daughter child',siblings:'brother sister',friends:'friend neighbor roommate',family:'mom dad brother sister son daughter child in-law grandma grandpa uncle aunt cousin niece nephew',exes:'ex',dating:'boyfriend girlfriend partner ex',fresh:'boyfriend girlfriend partner',partner:'husband wife partner boyfriend girlfriend',sex:'husband wife partner boyfriend girlfriend',work:'boss colleague',boss:'boss',workmates:'colleague'};
const fits=(at,p)=>{for(let k=at;k;k=typeof PLACES==='object'&&PLACES[k]?.up)if(own(FIT,k)){const K=kin(p.is),n=KEY[plain(p.name)];if(FIT[k].split(' ').some(w=>w===K||w===n||w==='in-law'&&K.startsWith('in-law')))return true}return false};
/* last talked about on top, and people who belong in this room above them */
const order=(S,at)=>Object.values(S.people).filter(p=>p.id!==ME).sort((a,b)=>fits(at,a)-fits(at,b)||a.at-b.at||(a.id<b.id?-1:1)).map(p=>p.id);
const ago=(t,now)=>{const d=Math.floor((now-t)/DAY);return d<1?'today':d<2?'yesterday':d<21?d+' days ago':d<60?Math.round(d/7)+' weeks ago':Math.round(d/30)+' months ago'};
const clip=(t,n)=>t.length>n?t.slice(0,n-1).trimEnd()+'…':t,date=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const file=(p,now,okay)=>{const mine=p.id===ME,l=(t,a)=>a.length?`${t}: ${a.join(' | ')}`:'';return [mine?p.name||'the player':p.name,p.look&&'looks: '+p.look,l('knows',p.facts.filter(okay).slice(-24).map(x=>x.t)),l('so far',p.story.filter(okay).slice(-8).map(x=>`${date(x.at)}: ${x.t}`)),l('kept',p.own.filter(okay).slice(-8).map(x=>`${x.k}: ${x.t}`)),l('loose ends',p.loose.filter(okay).map(x=>x.t))].filter(Boolean).join('\n  ')};
/* r marks a line from the sex life, health or money rooms. Everyone may know it. Only in the front hall, where others may see the screen, is it left out */
const note=(S,{front=[],at='',bring='',torn=[],now=Date.now()}={})=>{const okay=x=>at!=='hall'||!x.r,all=order(S,at).reverse().map(i=>S.people[i]),open=front.map(i=>S.people[i]).filter(p=>p&&(p.id!==ME||p.own.length)),recent=[...all].sort((a,b)=>b.at-a.at).slice(0,40),hint=new Set(all.filter(p=>!front.includes(p.id)).slice(0,6)),gone=Object.values(S.gone).filter(g=>g.n).slice(-20),L=[],mine=S.people[ME];
 L.push(all.length?'Their books:':'There are no books on the desk yet.');
 for(const p of all)if(recent.includes(p)){const last=hint.has(p)&&(p.story.findLast(okay)||p.facts.findLast(okay));L.push(`${p.name}${p.also.length?` (also ${p.also.join(', ')})`:''}${p.is?', '+p.is:''}, ${ago(p.at,now)}${last?`. ${clip(last.t,70)}`:''}`)}
 if(all.length>40)L.push(`and ${all.length-40} more, not listed`);if(all.length>=MAX.people)L.push('The desk is full. No new books unless they take one away.');
 if(mine?.name)L.push(`The player’s name is ${mine.name}.`);
 if(open.length)L.push('Open in front of you:',...open.map(p=>file(p,now,okay)));
 if(bring)L.push(`If it fits, you could bring this up yourself: ${bring}`);
 if(gone.length)L.push(`Books they took away, so leave them be: ${gone.map(g=>g.n+(g.is?` (${g.is})`:'')).join(', ')}.`);
 if(torn.length)L.push(`They just tore this out. Don’t bring it up or write it again: ${torn.map(t=>`“${clip(t,90)}”`).join(' ')}`);
 return L.join('\n')};
/* the name for a door: the one person this answer is about, if they belong in this room */
const sign=(S,at,list)=>{const l=arr(list).map(obj).filter(e=>e.who!==ME&&!e.gone&&(e.name||e.who)).map(e=>e.who&&real(S,e.who)||same(S,txt(e.name,24),txt(e.is,40))||{name:unmy(txt(e.name,24)),also:[],is:txt(e.is,40)}),p=l[0];
 return p&&l.every(q=>q.name===p.name)&&(fits(at,p)||['friends','fresh','workmates'].includes(at)&&!own(KIN,kin(p.is).replace(/^in-law.*/,'mom')))?p.name:''};
/* one loose end from somebody who belongs in this room, for the character to bring up */
const bring=(S,at)=>{const okay=x=>at!=='hall'||!x.r,l=order(S,at).reverse().map(i=>S.people[i]).filter(p=>p.loose.some(okay)&&(fits(at,p)||at==='hall'));return l[0]?`${l[0].name}: ${l[0].loose.findLast(okay).t}`:''};
/* how somebody looks: what was written about it first, then every lasting fact that says something about it, the newest first where two
   disagree about hair. Facts about somebody else ("has a son with red hair") don't count. The relation may already say it is a woman */
const HERS='mom sister daughter wife girlfriend grandma aunt niece'.split(' '),LOOK=/\b(hair(ed)?|curls?|curly|beard(ed)?|stubble|goatee|mou?stache|glasses|spectacles|bald(ing)?|freckle[sd]?|tall|skinny|hijab|headscarf|turban|ponytail|braids|dreadlocks|locs|afro|elderly|lipstick|earrings?|hearing aids?|(is|a|an) (blonde?|redhead|brunette)|(brown|dark|black|pale|fair|light|olive|white|tan(ned)?)[- ]skin(ned)?|(wears?|wearing|dressed|always|usually) (in )?(a |an |the |his |her |their )?([\w-]+ ){0,3}(tie|suit|cardigan|hoodie|shirt|t-shirt|sweater|jumper|coat|jacket|blazer|dress(es)?|scrubs|uniform|cap|beanie|scarf|black|white|red|blue|green|yellow|pink|purple|orange|gr[ea]y|brown)|\d{1,2}[- ]years?[- ]old|in (his|her|their) (early |mid |late )?([2-9]0s|twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties)|(is|turned|aged) \d\d(?!:| ?(min|hour|day|week|month|feet|foot|mile|percent|%)))\b/i,
 OTHER=new RegExp(`\\b(an?|his|her|their|the|two|three|four|[a-z]+[’']s)( [a-z-]+){0,2} (${Object.keys(KEY).filter(k=>k!=='ma'&&k!=='pa').join('|')}|dogs?|cats?|horses?|puppy|friends|kids|children|sons|daughters|brothers|sisters)(?![a-z]|[’']s)`,'i');
const seen=p=>[p.look,...p.facts.map(x=>x.t).filter(t=>LOOK.test(t)&&!OTHER.test(t)).reverse()].filter(Boolean).join('; '),looks=p=>[seen(p),(HERS.includes(kin(p.is).replace('in-law ',''))||HERS.includes(KEY[plain(p.name)])||/ex-(wife|girlfriend)/i.test(p.is))&&'woman'].filter(Boolean).join(', ');
const lines=p=>LISTS.flatMap(k=>p[k]);
return {ME,MAX,KINDS,lines,looks,load,loadGone,clean,bare,me,find,real,spot,kin,apply,remove,about,cutLine,mend,blend,join,pair,newest,slide,order,note,file,bring,sign,same,fits,names,plain,print,rand,coverFor,put:write}})();
