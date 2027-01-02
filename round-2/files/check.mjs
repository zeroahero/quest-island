// The rules of the game, checked without a page: node projects/game-69/test/check.mjs     (about half a minute)
import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const html=readFileSync(new URL('../game/index.html',import.meta.url),'utf8'),a=html.indexOf('/* SIM'),b=html.indexOf('/* END SIM');
const R=new Function(html.slice(a,b)+';return {STREETS,LAST,LEX,SAY,begin,take,put,undo,tryTake,tryPut,fits,placeFor,wayHome,right,solved,wordOf,todays,DAILY}')();
const say=(n,f)=>{f();console.log('ok  ',n)};let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const plain=w=>w.replace(/\./g,''),all=R.STREETS,sig=g=>JSON.stringify([g.s.map(x=>x.map(p=>p.u)),g.b.map(p=>p.u).sort()]);
const walk=(g,to=99)=>{let n=0;while(!R.solved(g)&&n++<to){const m=R.wayHome(g);assert(m,'no way home from '+sig(g));if(m.take)assert.equal(R.take(g,...m.take).why,'');else assert.equal(R.put(g,...m.put).why,'')}return R.solved(g)};
say('at least 150 streets, every one different',()=>{assert(all.length>=150);assert.equal(new Set(all.map(s=>s.id)).size,all.length)});
say('every sign and every answer is an accepted word, and the letters add up',()=>{for(const s of all){for(const w of [...s.w,...s.t])assert(R.LEX.has(plain(w)),w);assert.equal([...plain(s.w.join(''))].sort().join(''),[...plain(s.t.join(''))+plain(s.left)].sort().join(''),s.id);assert(s.w.some((w,i)=>plain(w)!==s.t[i]),s.id)}});
say('every street can be put right, one move after another',()=>{for(const s of all)assert(walk(R.begin(s)),s.id)});
say('careless play never gets a street stuck',()=>{for(const s of all){const g=R.begin(s);for(let i=0;i<12&&!R.solved(g);i++){const c=[];g.s.forEach((x,n)=>x.forEach((_,k)=>{if(!R.tryTake(g,n,k).why)c.push(()=>R.take(g,n,k))}));g.b.forEach((_,m)=>g.s.forEach((x,n)=>{for(let k=0;k<=x.length;k++)if(!R.tryPut(g,m,n,k).why)c.push(()=>R.put(g,m,n,k))}));assert(c.length,'nothing to do on '+s.id);c[rnd()*c.length|0]()}assert(walk(g),s.id)}});
say('every move can be taken back, one by one',()=>{for(const s of all.slice(0,60)){const g=R.begin(s),o=sig(g);walk(g,5);while(R.undo(g));assert.equal(sig(g),o)}});
say('a refused move changes nothing',()=>{for(const s of all){const g=R.begin(s),o=sig(g);g.s.forEach((x,n)=>x.forEach((_,k)=>{if(R.tryTake(g,n,k).why){R.take(g,n,k);assert.equal(sig(g),o)}}))}});
say('the letters left over give the last shop its name, with a real word at every step',()=>{const L=all.filter(s=>s.kind==='l').map(s=>s.left);assert.equal(L.length,9);assert.equal(L.slice().sort().join(''),[...R.LAST.t[0]].sort().join(''));assert(walk(R.begin(R.LAST,L)))});
say('today is the same street for everybody and differs from day to day',()=>{const d=i=>R.todays(2027,0,1+i).id;assert.equal(d(5),d(5));assert.equal(new Set(R.DAILY.map((_,i)=>d(i))).size>R.DAILY.length*.6,true);for(let i=0;i<400;i++)assert.notEqual(d(i),d(i+1))});
say('every line in the book belongs to an accepted word',()=>{for(const w in R.SAY)assert(R.LEX.has(w)&&R.SAY[w].length<90,w)});
say('the page keeps to the rules of the feed',()=>{for(const bad of [/https?:\/\/(?!www\.w3\.org)/,/\beval\(/,/new Worker/,/<iframe/,/\bfetch\(/,/sessionStorage/,/\(\?<[=!]/,/stopPropagation/,/\son\w+="/,/document\.(cookie|title|write)/,/little-room/])assert(!bad.test(html),String(bad));assert.equal(html.match(/<script/g).length,1)});
