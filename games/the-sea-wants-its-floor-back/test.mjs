// The Sea Wants Its Floor Back: its own tests. tests/feed.mjs finds this file and hands it the helpers. Run one with: node tests/feed.mjs the-sea-wants-its-floor-back-sets
import {build} from '../../build.mjs';import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';import vm from 'node:vm';
const ID='the-sea-wants-its-floor-back',KEY=`game-${ID}:sea-floor-back-1`;let pair;const one=async()=>{const f=join(mkdtempSync(join(tmpdir(),'sea-')),'worker.mjs');writeFileSync(f,build({only:[ID]}).worker);return import(pathToFileURL(f).href)};
/* the game's own rules, run alone */
const js=readFileSync(new URL('./game.js',import.meta.url),'utf8'),c=vm.createContext({});vm.runInContext(js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM */'))+';globalThis.X={FIND,IT,SETS,HAT,KIND,LETTER,VENT,CLAM,SL,TR,PLUG,start,go,step,sell,worth,has,buyHat,hatPrice,nextWish,nextKind,ventAt,clamOpen,freshBook,mend,BOOTS,STRAPS}',c);const X=c.X,plain=o=>JSON.parse(JSON.stringify(o));
const book=(n,o={})=>Object.assign(X.freshBook(),{n,tide:n*4,shell:1,p:500,boots:Math.min(6,n),straps:Math.min(6,n),seed:n*977+5,kind:'day'},o);
/* out on the sand at x, with things in hand and so many seconds left */
const out=(B,x,stack=[],left=30,front=600)=>{const S=X.start(B);X.go(S);S.t=S.T-left;S.me.x=x;S.me.stack=[...stack];if(left<0)S.front=x+front;S.ev.length=0;S.seenEv=[];return S};
const run=(S,secs,each)=>{for(let i=0;i<secs*60&&S.phase!=='done';i++){each?.(S,i);X.step(S);S.seenEv.push(...S.ev.map(e=>({...e})));S.ev.length=0;if(!Number.isFinite(S.me.x+S.me.v))throw Error('nowhere')}return S},saw=(S,k)=>S.seenEv.filter(e=>e.k===k);
/* keeps the board level */
const ride=S=>{if(S.phase==='surf')S.run=Math.abs(S.surf.p)>.15?-Math.sign(S.surf.p):0};
export default ({open,assert,shot,real,step,phone})=>{let x;
 const SAVE=(n,o={})=>({...plain(book(n)),hints:{slide:1,back:1,tap:1,put:1,birds:1,wash:1,refuge:1,hats:0},...o});
 const kept=()=>x.g.evaluate(a=>JSON.parse(localStorage[a]),KEY),tell=()=>x.g.evaluate(id=>Feed.live(id).game.tell(),ID),at=()=>x.g.evaluate(id=>{const s=document.querySelector(`[data-game="${id}"]`),l=Feed.live(id);return{drawn:s.classList.contains('drawn'),covered:s.classList.contains('covered'),mid:s.classList.contains('mid'),live:!!l,paused:!!l?.paused}},ID);
 const there=async()=>{await step(1);await x.until(async()=>(await at()).drawn,'the sea is there',30000);for(let i=0;i<8;i++){const s=await at();if(!s.covered&&!s.paused)break;if(s.covered)await x.press(s.mid?`[data-of="${ID}"] [data-t=on]`:`[data-game="${ID}"] .fd-cover`);else await x.g.evaluate(()=>Feed.bar(false));await x.wait(500)}};
 const away=async()=>{await step(-1);await x.until(async()=>!(await at()).live,'taken out')};
 const go=async save=>{x=await open({...phone,worker:await(pair??=one())});await x.g.evaluate(([a,s])=>{localStorage[a]=JSON.stringify(s);const t=window.setTimeout;window.setTimeout=(f,ms,...a)=>t(f,ms===75e3?100:ms,...a)},[KEY,save]);await there();await x.wait(900)};
 const tap=async n=>{await x.press(`#card button[aria-label="${n}"]`,ID);await x.wait(500)};
 return {
 // a set brought home, over as many tides as it takes, gives its present once and for good
 async sets(){const ids=new Set(X.FIND.map(t=>t.id));assert.equal(X.SETS.length,9);for(const s of X.SETS){for(const i of s[2])assert(ids.has(i),i);const B=book(7);for(const i of s[2].slice(1))B.home[i]=1;let S=run(out(B,20,[s[2][0]]),90,S=>{S.run=-1});assert.deepEqual([...B.sets],[s[0]]);const t=B.tips.find(t=>t[0]==='set')[1];assert(t>0);const p=B.p,v=B.sale.reduce((a,i)=>a+X.worth(B,i,B.saleKind),0)+B.tips.reduce((a,t)=>a+t[1],0);assert.equal(X.sell(B,[]),v,'the present is in the money');assert.equal(B.p,p+v);assert.equal(B.tips.length,0);S=run(out(B,20,[s[2][0]]),90,S=>{S.run=-1});assert(!B.tips.some(t=>t[0]==='set'),'only once')}
  /* and each does what it says */const B=book(6),all=book(6,{sets:X.SETS.map(s=>s[0])});assert(X.worth(all,'bear','day')>=X.worth(B,'bear','day'));assert.equal(X.hatPrice(all,4)*2,X.hatPrice(B,4));assert(X.start(all).post&&!X.start(B).post);const far=B=>{const S=out(B,900);S.t=1;S.run=1;return run(S,4).me.x};assert(far(all)>far(B)+20,'tea puts a spring in your step')},
 // what Nan wishes for can always be found, pays double, and then she thinks of something else
 async wish(){for(let n=1;n<8;n++)for(let i=0;i<30;i++){const B=book(n,{seed:i*37+1,tide:i+2}),w=X.nextWish(B),t=X.IT[w];assert(t.s>0&&t.s<=n,w);B.wish=w;const S=X.start(B);assert(S.things.some(q=>q.id===w),`${w} is out there in ${n}`)}
  const B=book(3,{wish:'bear'}),S=run(out(B,20,['bear']),90,S=>{S.run=-1});assert.equal(S.granted,'bear');assert.equal(B.wishes,1);assert(B.tips.find(t=>t[0]==='wish')[1]>=15);X.sell(B,[]);assert(B.wish&&B.wish!=='bear')},
 // a board or a door turns the wave into a way home: kept level it lands you, left alone it tips, and by the shore it always works
 async surf(){for(const on of['plank','door']){const B=book(4),S=run(out(B,2200,[on,'teapot'],-3,20),60,ride);assert.equal(saw(S,'surf').length,1);assert.equal(saw(S,'surfed').length,1,on);assert.equal(saw(S,'tipped').length,0);assert(B.sale.includes('teapot'),'what you held is home');assert.equal(B.surf,1);assert(B.tips.some(t=>t[0]==='surf'))}
  {const B=book(6),S=run(out(B,6000,['plank','teapot'],-3,20),60);assert.equal(saw(S,'tipped').length,1);assert(!B.sale.includes('teapot'));assert(B.left.some(t=>t.id==='teapot'))}
  {const B=book(2),S=run(out(B,420,['plank'],-3,20),60);assert.equal(saw(S,'surfed').length,1)}
  {const S=run(out(book(4),2200,['teapot'],-3,20),60);assert.equal(saw(S,'surf').length,0,'not without a board')}},
 // blowholes throw you on and never into the trench. A clam nips. The octopus always gives something
 async things(){let fly=0,clam=0,octo=0;for(let n=2;n<8;n++)for(let i=0;i<24;i++){const B=book(n,{seed:i*53+9,tide:9+i}),S0=X.start(B);
   for(const v of S0.vents)for(const d of[1,-1]){const S=out(plain(B),v.x,['bear'],40);const V=S.vents.find(q=>Math.abs(q.x-v.x)<1);if(!V)continue;S.vents=[V];V.o=X.VENT-.02-S.t%X.VENT;S.me.dir=d;run(S,2.5);assert.equal(saw(S,'fly').length,1);assert(Math.abs(S.me.x-v.x)>60);assert(!(S.n>5&&S.me.x>X.TR[0]&&S.me.x<X.TR[1]),'not in the trench');assert.deepEqual([...S.me.stack],['bear']);fly++}
   S0.clams.forEach((C,k)=>{for(const open of[1,0]){const S=out(plain(B),C.x,[],30);S.clams[k].o=(open?0:4)-S.t;S.goal={k:'clam',i:k,x:C.x};run(S,2);assert.equal(S.me.stack.includes('button'),!!open,`clam ${open}`);clam++}});
   if(S0.octo){const S=out(plain(B),S0.octo.x,['spoon'],30);S.goal={k:'octo',x:S0.octo.x};run(S,1);assert.equal(S.me.stack.length,1);assert.notEqual(S.me.stack[0],'spoon');assert(X.IT[S.me.stack[0]].p>0);octo++}}
  assert(fly>20&&clam>10&&octo>10,[fly,clam,octo].join())},
 // the two new kinds of tide come round, and each has something of its own
 async tides(){const seen=new Set();for(let t=4;t<16;t++)seen.add(X.nextKind(book(4,{tide:t})));for(const k of['fish','ice','night'])assert(seen.has(k),k);
  const B=book(3,{kind:'fish'}),S=out(B,800,[],40);const n=S.things.filter(q=>q.id==='fish').length;assert(n>5,'fish '+n);const T=S.T;run(S,5,S=>{S.run=1});assert(S.saved>1);assert(S.T>T,'the sea waits');assert(!S.me.stack.includes('fish'));
  for(const[k,id]of[['fish','scale'],['ice','skate']]){let got=0;for(let i=0;i<20;i++)if(X.start(book(6,{kind:k,seed:i*41+3})).things.some(q=>q.id===id))got++;assert(got>4,`${id} ${got}`)}
  const slide=k=>{const S=out(book(3,{kind:k}),900);S.run=1;run(S,1);S.run=0;const a=S.me.x;run(S,1);return S.me.x-a};assert(slide('ice')>slide('day')*2,'slippery')},
 // every kind of hat, and a save from before all this
 async old(){const B=book(3,{p:300});assert(X.buyHat(B,1));assert.equal(B.hat,X.HAT[1][0]);assert.equal(B.p,300-X.hatPrice(B,1));assert(!X.buyHat(B,8));assert(X.buyHat(B,0));assert.equal(B.hat,'boater');assert.equal(B.hats.length,2);
  const o=plain(book(4,{seen:{spoon:2,teapot:1,cake:1,bear:3}}));for(const k of['home','sets','wish','wishes','tips','hats','hat','letters','fish','surf','stay'])delete o[k];const M=X.mend(o);assert.deepEqual(Object.keys(M.home).sort(),['bear','cake','spoon','teapot']);assert.deepEqual([...M.sets],['tea']);assert.deepEqual([...M.hats],['boater']);
  const bad=X.mend({...o,hats:['x',4,'crown'],hat:'pan',sets:['tea','tea','no'],wish:'zebra',tips:[['arm','a'],['moon',4],['arm',7]],letters:-4,fish:'a',surf:1e99,home:{spoon:1,zebra:2}});assert.deepEqual([...bad.hats].sort(),['boater','crown']);assert.equal(bad.hat,'boater');assert.deepEqual([...bad.sets],[]);assert(!bad.wish);assert.deepEqual(plain(bad.tips),[['arm',7]]);assert(bad.letters>=0&&bad.fish>=0&&Number.isFinite(bad.surf));assert(!bad.home.zebra);assert.deepEqual(plain(X.mend(plain(bad))),plain(bad),'mending twice changes nothing');
  await go({...o,p:777});assert.match(await tell(),/777 pennies, 3 of 6 great things home, 1 of 9 sets/);assert.deepEqual(real(),[])},
 // the cards: the wish, the sets and the hats, and a hat stays on
 async cards(){await go(SAVE(4,{wish:'bear',p:900,sets:['tea'],home:{spoon:1,teapot:1,cake:1}}));await x.until(()=>x.g.evaluate(()=>!!Feed.live('the-sea-wants-its-floor-back')),'live');await shot('shore');assert.match(await tell(),/Nan would like/);await x.press('#card .nav2',ID);await x.wait(600);await tap('Sets');await shot('sets');await tap('Next page');await tap('Hats');await shot('hats');const h=X.HAT[3];await tap(`${h[1]}, ${h[2]}`);let k=await kept();assert.equal(k.hat,h[0]);assert.equal(k.p,900-h[2]);await away();await there();await x.wait(500);assert.equal((await kept()).hat,h[0]);assert.deepEqual(real(),[])}
}};
