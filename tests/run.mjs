// Runs every case, a few at a time, and says which ones fail. Run: npm test
import {execFile} from 'node:child_process';import {fileURLToPath} from 'node:url';
const game=fileURLToPath(new URL('game.mjs',import.meta.url)),run=n=>new Promise(r=>execFile(process.execPath,[game,...n?[n]:[]],{timeout:9e4},(e,out,err)=>r([!e,out.trim()||err.trim().slice(0,400)||`FAIL ${n}: took too long`])));
const [ok,names]=await run('');if(!ok){console.log(names);process.exit(1)}
const left=names.split(' '),all=left.length;let bad=0;
await Promise.all([1,2,3,4].map(async()=>{while(left.length){const [ok,out]=await run(left.shift());if(!ok)bad++;console.log(out)}}));
console.log(bad?`${bad} of ${all} failed`:`All ${all} passed`);process.exit(bad?1:0);
