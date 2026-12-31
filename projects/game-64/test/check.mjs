// node projects/game-64/test/check.mjs   quick checks of the file, then a whole game played by the rules alone
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../game/index.html',import.meta.url),'utf8');let bad=0;const ok=(n,b,x='')=>{if(!b)bad++;console.log(b?'ok  ':'BAD ',n,x)};
const js=s.slice(s.indexOf('<script>')+8,s.lastIndexOf('</script>'));
ok('one script, one style',s.split('<script').length===2&&s.split('<style').length===2);
ok('nothing from the internet',!/https?:\/\//.test(s.replace(/http:\/\/www\.w3\.org/g,'')));
ok('no forbidden calls',!/\beval\(|new Worker|sessionStorage|\(\?<[=!]|stopPropagation|visualViewport|location\.|history\./.test(js));
ok('the words the app needs',['save','setMute','told','pause','resume'].every(n=>js.includes('const '+n+'=')||js.includes(','+n+'=')));
try{new Function(js);ok('the script can be read',true)}catch(e){ok('the script can be read',false,e.message)}
const sim=js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM'));
const R=new Function(sim+';return {ORES,ORDERS,LAST,strange,recipe,work,step,hit,letBlow,whereIs,live,quality,serve,waiting,rock,take,partFor,freshBook,mend,rng,ALLOY,FINDS,mouldAt,hams}')();
const all=[...R.ORDERS,R.LAST];ok('37 orders, 12 lumps, 66 alloys, 24 finds',all.length===37&&R.ORES.length===12&&Object.keys(R.ALLOY).length===66&&R.FINDS.length===24,[all.length,R.ORES.length,Object.keys(R.ALLOY).length,R.FINDS.length].join());
ok('every order has a mixture',all.every(o=>R.recipe(o)));
{let n=0;for(let i=0;i<1500;i++)if(!R.recipe(R.strange(i)))n++;ok('so has every strange order',!n,n||'')}
/* a steady hand: hits each bump near its fullest */
const forge=(o,pot,seed,part,ham)=>{const G=R.work(o,pot,seed,part,ham);let k=0,last=-1;while(G.st!=='out'&&k++<60*200){if(G.st==='melt'){if(G.heat<.83)G.blow=1;else R.letBlow(G)}else if(G.st==='pour'){G.pour=1;G.tx=R.mouldAt(G,G.pt-.1)}else if(G.st==='ham'){if(!G.hold)for(const e of G.L)if(R.live(G,e)&&G.t-last>.1&&G.t>=e.r-(e.ice===1?e.up*.6:0)){last=G.t;R.hit(G,R.whereIs(e,G.t));break}}else if(G.st==='water'&&G.t>.7)R.hit(G,50);R.step(G);G.ev.length=0}return G};
{const B=R.freshBook();let n=0,low=0,stuck=0;while(!B.end&&n++<200){let k;while(k=R.rock(B))R.take(B,k);const o=R.waiting(B)[0];if(!o){stuck=1;break}const G=forge(o,R.recipe(o),n*13,R.partFor(B,o),B.ham);if(G.st!=='out')stuck=1;if(R.quality(G)<.75)low++;R.serve(B,G);B.ham=R.hams(B).slice(-1)[0]}ok('a whole game reaches the ending',B.end&&!stuck,n+' pieces');ok('a steady hand does well',low<4,low+' poor pieces')}
{let a=0;for(let i=0;i<30;i++){const o=R.ORDERS[3+i%30],G=R.work(o,R.recipe(o),i+1,2);G.st='ham';const Q=R.rng(i);let T=0;while(G.st==='ham'&&T++<9000){if(T%9===0)R.hit(G,Q()*100);R.step(G);G.ev.length=0}a+=R.quality(G)}ok('drumming on the bar earns no star',a/30<.45,(a/30).toFixed(2))}
{const j=o=>JSON.stringify(R.mend(o)),bads=[null,{},[],{v:2},{v:1,done:'x',alloys:7,finds:['a',99],ores:'many',ham:'toString'},{v:1,ores:-4,done:{999:3,0:'x'}}];ok('a damaged save is repaired',bads.every(b=>{try{const m=R.mend(b);return R.waiting(m).length>0&&!/NaN/.test(j(b))}catch(e){console.log(e.message);return false}}))}
/* faults found in review */
{let late=0,n=0;for(let i=0;i<60;i++){const o=R.ORDERS[12+i%24],G=R.work(o,R.recipe(o),i+1,4);G.st='ham';for(const e of G.L){if(e.kid!==undefined)continue;const H=structuredClone(G);H.t=e.r-e.up+.02;H.ev=[];n++;const j=H.L.findIndex(m=>m.r===e.r&&m.x===e.x);H.L.forEach((m,k)=>{if(k!==j)m.st=1});H.i=0;R.hit(H,R.whereIs(H.L[j],H.t));if(H.ev.some(v=>v.k==='clunk'))late++;
 const K=structuredClone(G);K.t=H.t;K.ev=[];R.hit(K,R.whereIs(K.L[j],K.t));if(K.ev.some(v=>v.k==='clunk'))late++}}ok('a slow bump can be felt from the moment it rises',!late,late+' of '+n)}
{const o=R.ORDERS[0],a=R.work(o,R.recipe(o),1,0,'old',false),b=R.work(o,R.recipe(o),1,0,'old',true);ok('the first spoon starts at the hammer, a second one at the bellows',a.st==='melt'&&!a.patient&&b.st==='ham')}
process.exit(bad?1:0);
