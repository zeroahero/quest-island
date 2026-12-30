// Runs every case, a few at a time, and says which ones fail. Run: npm test
import {execFile} from 'node:child_process';import {fileURLToPath} from 'node:url';
const file=f=>fileURLToPath(new URL(f,import.meta.url)),run=(n,f='game.mjs')=>new Promise(r=>execFile(process.execPath,[file(f),...n?[n]:[]],{timeout:18e4},(e,out,err)=>r([!e,out.trim()||err.trim().slice(0,400)||`FAIL ${n}: took too long`])));
const left=[];for(const f of ['game.mjs','books.mjs']){const [ok,names]=await run('',f);if(!ok){console.log(names);process.exit(1)}left.push(...names.split(' ').map(n=>[n,f]))}
const all=left.length;let bad=0;
await Promise.all([1,2,3].map(async()=>{while(left.length){const [ok,out]=await run(...left.shift());if(!ok)bad++;console.log(out)}}));
console.log(bad?`${bad} of ${all} failed`:`All ${all} passed`);process.exit(bad?1:0);
