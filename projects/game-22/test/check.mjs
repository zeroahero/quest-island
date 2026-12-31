// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import {readFileSync} from 'node:fs';import {load,play} from './sim.mjs';
const s=readFileSync(new URL('../game/index.html',import.meta.url),'utf8'),bad=[],code=[...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(code.length!==1)bad.push('not exactly one script');for(const c of code)try{new Function(c)}catch(e){bad.push('syntax: '+e.message)}
if(/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s))bad.push('reaches outside the page');
if(/\b(alert|confirm|prompt)\(/.test(s))bad.push('a browser dialog');if(/\(\?<[=!]/.test(s))bad.push('a pattern that looks behind');
for(const t of ['prefers-reduced-motion','safe-area-inset-bottom','const save=','const pause=','const resume=','<title>'])if(!s.includes(t))bad.push('gone: '+t);
const S=load();for(const p of S.PEOPLE){if(p.g===p.m||p.l===p.m)bad.push(p.id+' minds what it likes or gives');if(p.st.length!==3||p.ch.length!==2)bad.push(p.id+' has no whole story')}
for(const kind of ['careless','average','skilled'])for(let i=1;i<=8;i++){const r=play(S,i*977,kind);if(r.m.locks<5)bad.push(kind+' '+i+' never reached the ending');if(r.maxdry>90)bad.push(kind+' '+i+' waited '+r.maxdry.toFixed(0)+' s for anything')}
for(const junk of [null,1,'x',{},{v:1},{v:1,rooms:[1,2,3,4]},{v:1,rooms:{}},{...S.fresh(3),L:7,bench:'a',night:[],res:null}])try{const m=S.repair(junk);if(m){S.newDay(m);S.evening(m)}}catch(e){bad.push('a damaged save: '+e.message)}
console.log(bad.length?bad.join('\n'):'all well');process.exit(bad.length?1:0);
