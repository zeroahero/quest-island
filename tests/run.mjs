// Runs every case, a few at a time, and says which ones fail. Run: npm test
import {execFile} from 'node:child_process';import {fileURLToPath} from 'node:url';
// feed.mjs holds the cases for swiping between games, and finds each game's own test.mjs
const file=f=>fileURLToPath(new URL(f+'.mjs',import.meta.url)),run=(n,f='game')=>new Promise(r=>execFile(process.execPath,[file(f),...n?[n]:[]],{timeout:18e4},(e,out,err)=>r([!e,out.trim()||err.trim().slice(0,400)||`FAIL ${n}: took too long`])));
const left=[];for(const f of ['game','feed']){const [ok,names]=await run('',f);if(!ok){console.log(names);process.exit(1)}left.push(...names.split(' ').map(n=>[n,f]))}
const all=left.length;let bad=0;
await Promise.all(Array.from({length:+process.env.AT_ONCE||3}).map(async()=>{while(left.length){const [ok,out]=await run(...left.shift());if(!ok)bad++;console.log(out)}}));
console.log(bad?`${bad} of ${all} failed`:`All ${all} passed`);process.exit(bad?1:0);
