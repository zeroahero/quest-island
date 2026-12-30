// Puts everything in src/ into worker.js, the one file that goes online. Run: node build.mjs
import {readFileSync,writeFileSync} from 'node:fs';import vm from 'node:vm';
const f=n=>readFileSync(new URL('src/'+n,import.meta.url),'utf8'),put=(s,k,v)=>s.replaceAll(k,()=>v);
let page=f('index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,n)=>`<style>\n${f(n)}</style>`).replace(/<script src="([^"]+)"><\/script>/g,(_,n)=>{const s=f(n);if(/<\/script/i.test(s))throw Error(n+' would end the page early');return `<script>\n${s}</script>`});
if(/ (src|href)="(?!data:)/.test(page.replace(/<script>[\s\S]*?<\/script>/g,'')))throw Error('something is still loaded from outside the page');
const {P,L,C}=vm.runInNewContext(f('words.js')+';({P:PEOPLE,L:PLACES,C:cards})'),open=Object.values(L).filter(p=>!p.soon);
let s=f('homes.js')+f('server.js');
/* the cards for each room and who can be sitting in it. Anyone may be waiting in the front hall */
const host=p=>p.who||host(L[p.up]),pairs=open.flatMap(p=>(p.id==='hall'?[...new Set(['robot','bea','wren',...open.map(host)])]:[host(p)]).map(w=>[p.id+'/'+w,C(w,p.id)]));
s=put(s,'__CARDS__',JSON.stringify(Object.fromEntries(pairs)));
s=put(s,'__DOORS__',JSON.stringify(open.map(p=>p.id)));
s=put(s,'__TALKS__',JSON.stringify(open.filter(p=>p.q).map(p=>p.id)));
s=put(s,'__SIGNS__',JSON.stringify(open.filter(p=>p.person&&!['partner','sex'].includes(p.up)).map(p=>p.id)));
/* each room once, with its topics in brackets, so the list stays short with 64 of them */
const named=p=>`${p.id}=${p.name}`;s=put(s,'__MAP__',JSON.stringify(open.filter(p=>!p.q).map(p=>{const t=p.doors.map(d=>L[d]).filter(d=>d.q&&!d.soon);return named(p)+(t.length?` (${t.map(named).join(', ')})`:'')}).join('; ')));
s=put(s,'__ICON__',JSON.stringify(readFileSync(new URL('src/icon.png',import.meta.url)).toString('base64')));
s=put(s,'__GAME__',JSON.stringify(page));
writeFileSync(new URL('worker.js',import.meta.url),'// Made by build.mjs from src/. Change the files there, not this one.\n'+s);console.log('worker.js',Math.round(s.length/1024)+' KB');
