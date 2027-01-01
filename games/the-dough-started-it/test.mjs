// The Dough Started It: its own tests. tests/feed.mjs finds this file and hands it the helpers. Run one with: node tests/feed.mjs the-dough-started-it-old
import {build} from '../../build.mjs';import {mkdtempSync,writeFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
const ID='the-dough-started-it',KEY=`game-${ID}:dough-started-it-1`;
const GIFTS=['quilt','tea','pins','slippers','long','salt','toast','whisks','elbow','hum','hot','glasses','pans','radio','butter','towels','yeast','grudge','broom'];
/* a save as the first version of the game wrote it, with n breads baked */
const before=(n,x={})=>({v:1,at:n,st:Array.from({length:n},(_,i)=>i%3?7:3),lose:[],own:['plain',...GIFTS.slice(0,n)],mitt:n>7?'pins':'plain',on:n>1?['tea']:[],know:{light:1,lean:1,heavy:1,jab:1,swing:1,slam:1,hug:1,rattle:1,puff:1},end:n>=24?1:0,...x});
const now=(n,x={})=>before(n,{recn:9,got:99,rec:'big',know:{...before(1).know,knead:1,bun:1,bigbun:1,night:1},...x});
export default ({open,assert,shot,real,rnd,phone,W,H})=>{let x,worker;
 const begin=async(save,o={})=>{if(!worker){const f=join(mkdtempSync(join(tmpdir(),'dough-')),'worker.mjs');writeFileSync(f,build({only:[ID]}).worker);worker=await import(pathToFileURL(f).href)}
  x=await open({...phone,...o,worker,more:{[KEY]:JSON.stringify(save)}});await x.g.evaluate(()=>Feed.step(1));await there();await into()};
 const there=()=>x.until(()=>x.g.evaluate(id=>Feed.game===id&&!Feed.moving&&document.querySelector(`[data-game="${id}"]`).classList.contains('drawn'),ID),'the dough is there',30000);
 const into=async()=>{for(let i=0;i<8;i++){const s=await x.g.evaluate(id=>{const s=document.querySelector(`[data-game="${id}"]`);return {c:s.classList.contains('covered'),m:s.classList.contains('mid'),p:Feed.p}},ID);if(!s.c&&!s.p)return;if(s.c)await x.press(s.m?`[data-of="${ID}"] [data-t=on]`:`[data-game="${ID}"] .fd-cover`);else await x.g.evaluate(()=>Feed.bar(false));await x.wait(500)}throw Error('did not start')};
 const save=()=>x.g.evaluate(k=>JSON.parse(localStorage[k]),KEY),page=()=>x.g.evaluate(id=>{const e=Feed.live(id).root.getElementById('page');return e.hidden?'':e.innerText},ID);
 const press=async t=>{const b=await x.until(()=>x.g.evaluate(([id,t])=>{const r=Feed.live(id).root;for(const e of r.querySelectorAll('#page:not([hidden]) button,#wait:not([hidden]) button')){const b=e.getBoundingClientRect();if(b.width&&!e.disabled&&(e.getAttribute('aria-label')||e.textContent).trim().startsWith(t))return [b.x+b.width/2,b.y+b.height/2]}},[ID,t]),'a button: '+t,8000).then(()=>x.g.evaluate(([id,t])=>{for(const e of Feed.live(id).root.querySelectorAll('#page:not([hidden]) button,#wait:not([hidden]) button')){const b=e.getBoundingClientRect();if(b.width&&!e.disabled&&(e.getAttribute('aria-label')||e.textContent).trim().startsWith(t))return [b.x+b.width/2,b.y+b.height/2]}},[ID,t]));await x.tap(...b);await x.wait(350)};
 /* nothing to read or tap is under Claude's box, off the side or cut off */
 const fits=async k=>{const bad=await x.g.evaluate(id=>{const F=innerHeight-parseFloat(document.documentElement.style.getPropertyValue('--sb')),o=[];for(const e of Feed.live(id).root.querySelectorAll('#page:not([hidden]) *,#wait:not([hidden]) *')){if(e.localName!=='button'&&!/^(H2|P)$/.test(e.tagName))continue;const b=e.getBoundingClientRect();if(!b.width)continue;if(b.bottom>F+1||b.top<0||b.left<-1||b.right>innerWidth+1)o.push(e.textContent.slice(0,30)+' '+[b.left,b.top,b.right,b.bottom].map(Math.round))}return o},ID);assert.deepEqual(bad,[],k)};
 const clean=()=>assert.deepEqual(real(),[]);
 /* swipes up, sees that it left, and comes back to the same thing */
 const away=async k=>{await x.swipe(W/2,H*.5,0,-220,120);await x.until(()=>x.g.evaluate(id=>Feed.game!==id&&!Feed.moving,ID),'it left: '+k);await x.g.evaluate(()=>Feed.step(-1));await there();await into();await x.wait(300)};
 const through=async()=>{const seen=[];for(let i=0;i<14;i++){const t=await page();if(!t)break;seen.push(t);await fits('card '+t.slice(0,30));const b=await x.g.evaluate(id=>{const l=[...Feed.live(id).root.querySelectorAll('#page button')],e=l.find(e=>e.textContent==='Later')||l.find(e=>e.classList.contains('main')&&e.getBoundingClientRect().width)||Feed.live(id).root.querySelector('#page button'),b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},ID);await x.tap(...b);await x.wait(450)}return seen};
 return {
 // a save from the first version opens with everything in it, and what its loaves have earned is handed over, once
 async old(){for(const n of [3,10,24]){await x?.end();const a=before(n);await begin(a);await shot('old'+n);const seen=(await through()).join('\n');if(n===3)assert.equal(await page(),'');else assert.match(seen,/Later/,'the night shift is offered at '+n);
   const b=await save();assert.equal(b.at,a.at);assert.deepEqual(b.st.slice(0,a.st.length),a.st);assert.equal(b.mitt,a.mitt);assert.deepEqual(b.on,a.on);for(const k of a.own)assert(b.own.includes(k),k+' is still theirs');assert.equal(b.end,a.end);clean();
   if(n>3){assert(b.got>0);await away('after its gifts');assert.equal(await page(),'','not handed over twice')}}},
 // the night shift: in by its button, kept when the feed goes elsewhere and when the page opens again
 async night(){await begin(now(6));await press('Night shift');await fits('night shift');await shot('night');await through();let b=await save();assert(b.run,'a shift is going');const seed=b.run.seed;await away('night');b=await save();assert.equal(b.run.seed,seed,'the same shift');assert.equal(b.at,6);
   await x.end();await begin({...b,run:{...b.run,n:7,top:['ice','ice'],hp:33}});await press('Night shift');await fits('going on');assert.match(await page(),/bread 8/,'it says how far they are');b=await save();assert.equal(b.run.n,7);assert.equal(b.run.hp,33);clean()},
 // every card opens, fits, and lets a swipe up out from the middle of it
 async cards(){await begin(now(13));await press('Drawer');for(const t of ['Mitts','Habits','Specials','Cloth']){await press(t).catch(async e=>{throw Error(e.message+' in: '+await page())});await fits('drawer '+t);await shot('d-'+t)}await away('drawer');
   await x.end();await begin(now(13));await press('Shelf');await fits('shelf');await shot('shelf');await away('shelf');clean()},
 // a flick up leaves at any moment: a bout, a heavy blow being gathered, a shift, buns
 async leave(){for(const s of [now(9),now(9,{brk:1}),now(9,{run:{n:3,hp:60,top:['ice'],pick:0,seed:5,rev:0,buns:0}}),now(14,{run:{n:10,hp:60,top:['ice'],pick:0,seed:5,rev:0,buns:1}})]){await x?.end();await begin(s);if(s.run){await press('Night shift');await through()}else if(s.brk)await through();for(let i=0;i<4;i++){await x.tap(W*(i%2?.7:.3),H*.55);await x.wait(200)}
   for(let i=0;i<3;i++){await away('in play '+i);await x.tap(W*.3,H*.5);await x.wait(rnd(200,900))}clean()}},
 // sunrise after twenty breads, its cloth, and a tray of buns whose taps never run dry
 async sunrise(){await begin(now(13,{run:{n:20,hp:80,top:['garlic','jam'],pick:['chili','honey','seeds'],seed:5,rev:0,buns:0},dawn:1,far:20}));await press('Night shift');await press('Go on');await x.until(async()=>/Aioli/.test(await page()),'garlic and chili belong together');await fits('pairs');await shot('pairs');await press('Chili');const b=await save();assert.deepEqual(b.run.top,['garlic','jam','chili']);assert.equal(b.dawn,1);
   await x.end();await begin(now(13));await press('Shelf');await press('The breaks');await fits('breaks');await press('');await x.wait(400);for(let i=0;i<70&&!await page();i++){await x.tap(W*(i%2?.75:.25),H*.5,30);await x.wait(300)}await x.until(async()=>/ of \d+/.test(await page()),'the tray is counted',40000);await fits('tray');clean()},
 };
};
