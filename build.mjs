// Puts everything into worker.js, the one file that goes online. Run: node build.mjs
// src/ is the little room, feed/ is the swiping between games, shared/ is what every game plugs into, and each folder in games/ with a game.json is a game.
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';import vm from 'node:vm';import {gzipSync} from 'node:zlib';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const put=(s,k,v)=>s.replaceAll(k,()=>v),safe=(s,n)=>{if(/<\/script/i.test(s))throw Error(n+' would end the page early');if(/\(\?<[=!]/.test(s))throw Error(n+' has a pattern that looks behind. iPhones before iOS 16.4 can’t read it, and the whole game would not start');return s};
/* anything bigger might be put away in a file by Claude's app instead of reaching the game, so a game travels in pieces */
const PIECE=9e4;

/* every folder in games/ that has a game.json. Where each comes up is in feed/order.json and nowhere in the game itself. One that isn't in that list comes after the others, by name */
const ORDER=JSON.parse(readFileSync(new URL('feed/order.json',import.meta.url),'utf8')),place=g=>(ORDER.indexOf(g.id)+1)||Infinity,inOrder=(a,b)=>{const x=place(a),y=place(b);return x===y?(a.id<b.id?-1:a.id>b.id?1:0):x-y};
export const findGames=dirs=>dirs.flatMap(d=>readdirSync(d,{withFileTypes:true}).filter(x=>x.isDirectory()&&existsSync(new URL(x.name+'/game.json',d))).map(x=>{const at=new URL(x.name+'/',d),g=JSON.parse(readFileSync(new URL('game.json',at),'utf8'));
 for(const k of ['id','name','peek'])if(!g[k])throw Error(`games/${x.name}/game.json needs "${k}"`);if(!/^[a-z][a-z0-9-]*$/.test(g.id))throw Error(`games/${x.name}: the id can only have small letters, numbers and dashes`);
 if(!g.home&&!(g.page&&g.style&&g.scripts?.length&&g.card))throw Error(`games/${x.name}/game.json needs "page", "style", "scripts" and "card"`);return {...g,at}})).sort(inOrder);
/* one game as one function that is handed its own window, document, clock and so on (shared/plug.js) */
const GIVEN='window,globalThis,self,document,performance,requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout,setInterval,clearInterval,addEventListener,removeEventListener,localStorage,AudioContext,webkitAudioContext,requestIdleCallback,matchMedia,ResizeObserver';
const wrap=g=>{/* shared/… is the same for every game, anything else is in the game's folder */const r=n=>readFileSync(n.startsWith('shared/')?new URL(n,import.meta.url):new URL(n,g.at),'utf8'),files=g.scripts.map(n=>[n,safe(r(n),g.id+'/'+n)]),names=new Set();
 const body=files.map(([n,s])=>{const mine=[...s.matchAll(/^var ([A-Z]\w*)\s*=/gm)].map(m=>m[1]),said=[...s.matchAll(/window\.([A-Z]\w*)\s*=(?!=)/g)].map(m=>m[1]);said.forEach(x=>names.add(x));
  return `/* ${n} */\n${s}\n;${mine.map(x=>`window.${x}=${x};`).join('')}${said.map(x=>`${x}=window.${x};`).join('')}`}).join('\n');
 const own=GIVEN.split(','),code=`Plug.codes[${JSON.stringify(g.id)}]=function(window){return (function(${GIVEN}){var ${[...names].join(',')};\n${body}\nreturn window.Game}).call(window,${own.map(k=>k==='window'?k:'window.'+k).join()})};`;
 new vm.Script(code,{filename:g.id});return {css:r(g.style),html:r(g.page),code}};
const packed=g=>{const b=gzipSync(JSON.stringify(wrap(g)),{level:9}).toString('base64'),parts=[];for(let i=0;i<b.length;i+=PIECE)parts.push(b.slice(i,i+PIECE));return {v:createHash('sha256').update(b).digest('hex').slice(0,10),parts}};

/* more: extra folders of games, for the tests. all: every game inside the page, for looking at it without Claude. only: these games and the room */
export const build=({more=[],all=false,only}={})=>{
 const games=findGames([new URL('games/',import.meta.url),...more]).filter(g=>!only||g.home||only.includes(g.id)),home=games.find(g=>g.home);if(!home||new Set(games.map(g=>g.id)).size!==games.length)throw Error('one game has to be the home, and every id has to be different');
 const src=new URL(home.home,home.at),f=n=>readFileSync(new URL(n,src),'utf8'),packs=Object.fromEntries(games.filter(g=>!g.home).map(g=>[g.id,packed(g)]));
 const peek=g=>`data:image/${g.peek.endsWith('.webp')?'webp':'jpeg'};base64,`+readFileSync(new URL(g.peek,g.at)).toString('base64');
 /* only the picture of the first game after the room comes with the page. The others come over the line when they are near, so opening stays quick however many games there are */
 const next=games[(games.indexOf(home)+1)%games.length];for(const g of games)if(packs[g.id])packs[g.id].peek=peek(g);
 const list=games.map(g=>({id:g.id,name:g.name,about:g.about||'',color:g.color||'#2b2238',home:!!g.home,heavy:!!g.heavy,card:g.card||'',peek:g.home||g===next?peek(g):'',v:packs[g.id]?.v,parts:packs[g.id]?.parts.length}));
 let page=f('index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,n)=>`<style>\n${f(n)}</style>`).replace(/<script src="([^"]+)"><\/script>/g,(_,n)=>`<script>\n${safe(put(f(n),'__GAMES__',JSON.stringify(list)),n)}</script>`);
 if(all)page=page.replace('<script>',()=>`<script>window.PACKS=${JSON.stringify(packs)}</script><script>`);
 if(/ (src|href)="(?!data:)/.test(page.replace(/<script>[\s\S]*?<\/script>/g,'')))throw Error('something is still loaded from outside the page');
 const {P,L,C}=vm.runInNewContext(f('words.js')+';({P:PEOPLE,L:PLACES,C:cards})'),open=Object.values(L).filter(p=>!p.soon);
 let s=f('homes.js')+f('server.js');
 /* the cards for each room and who can be sitting in it. Anyone may be waiting in the front hall. Every other game has one card too */
 const host=p=>p.who||host(L[p.up]),pairs=open.flatMap(p=>(p.id==='hall'?[...new Set(['robot','bea','wren',...open.map(host)])]:[host(p)]).map(w=>[p.id+'/'+w,C(w,p.id)]));
 const others=games.filter(g=>!g.home);
 s=put(s,'__CARDS__',JSON.stringify(Object.fromEntries([...pairs,...others.map(g=>[g.id+'/you',`On screen: ${g.name}. ${g.card}`])])));
 s=put(s,'__DOORS__',JSON.stringify(open.map(p=>p.id)));
 s=put(s,'__GAMES__',JSON.stringify(others.map(g=>g.id)));
 s=put(s,'__PACKS__',JSON.stringify(packs));
 s=put(s,'__TALKS__',JSON.stringify(open.filter(p=>p.q).map(p=>p.id)));
 s=put(s,'__SIGNS__',JSON.stringify(open.filter(p=>p.person&&!['partner','sex'].includes(p.up)).map(p=>p.id)));
 s=put(s,'__ICON__',JSON.stringify(readFileSync(new URL('icon.png',src)).toString('base64')));
 s=put(s,'__GAME__',JSON.stringify(page));
 return {worker:'// Made by build.mjs from src/, feed/, shared/ and games/. Change the files there, not this one.\n'+s,page,packs,list}};
if(process.argv[1]===fileURLToPath(import.meta.url)){const b=build(),kb=n=>Math.round(n/1024)+' KB';writeFileSync(new URL('worker.js',import.meta.url),b.worker);
 console.log('worker.js',kb(b.worker.length));console.log('the page',kb(b.page.length));for(const [k,p] of Object.entries(b.packs))console.log(k,kb(p.parts.join('').length),`in ${p.parts.length} pieces, only when wanted`)}
