// node projects/game-61/test/check.mjs : the page's shape, and the rules played alone in Node
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const h=readFileSync(new URL('../game/index.html',import.meta.url),'utf8'),bad=[];const ok=(n,b)=>{console.log(b?'ok  ':'BAD ',n);if(!b)bad.push(n)};
ok('one title, one script',(h.match(/<title>/g)||[]).length===1&&(h.match(/<script/g)||[]).length===1);
ok('nothing from outside',!/https?:\/\/|\bfetch\s*\(|\beval\s*\(/.test(h));
ok('keeps clear of the edges',/safe-area-inset-top/.test(h)&&/safe-area-inset-bottom/.test(h));
const sim=h.slice(h.indexOf('/* SIM'),h.indexOf('/* END SIM */'));
const r=vm.runInNewContext(`(()=>{${sim}
const S=begin(EDS[0],poolAt(0),null,5);let n=0;while(!S.over&&S.t<300){for(let i=0;i<S.mill.length;i++)if(S.open[i]&&!S.mill[i])put(S,i,offers(S,i)[0]);step(S,1/60);S.ev.length=0;n++}
return{over:!!S.over,t:S.t,m:IDS.length,e:EDS.length,w:WHO.length,known:EDS.every((e,i)=>!e.nw||poolAt(i).includes(e.nw)),all:new Set(known(31)).size}})()`);
ok('30 machines, 32 papers, 24 things',r.m===30&&r.e===32&&r.w===24);ok('every machine turns up, and at once when it is new',r.known&&r.all===30);ok(`the first paper can be finished (${r.t.toFixed(0)} seconds)`,r.over);
process.exit(bad.length?1:0);
