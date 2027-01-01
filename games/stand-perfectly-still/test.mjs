// Stand Perfectly Still: its own tests. tests/feed.mjs finds this file and hands it the helpers. Run one with: node tests/feed.mjs stand-perfectly-still-dress
import {build} from '../../build.mjs';import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
const ID='stand-perfectly-still',KEY=`game-${ID}:stand-perfectly-still-1`;let pair;const one=async()=>{const f=join(mkdtempSync(join(tmpdir(),'still-')),'worker.mjs');writeFileSync(f,build({only:[ID]}).worker);return import(pathToFileURL(f).href)};
/* the game's own rules, run alone */
const js=readFileSync(new URL('./game.js',import.meta.url),'utf8'),X=new Function(js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM */'))+';return{blank,mend,begin,step,press,release,show,finish,total,dress,heads,giver,unaware,grab,danger,warned,feast,takeCard,capFor,capBegin,capStep,capTap,crowns,worth,SCENES,FEASTS,CROWNS,CREW,WHO,TH,VAL,MEDAL}')();
const plain=o=>JSON.parse(JSON.stringify(o));
const book=(open,o={})=>X.mend({...plain(X.blank()),open,hearts:Array(21).fill(0).map((_,i)=>i<open?2:0),taught:255,seed:open*97+5,...o});
/* a scene under way, with so many pips on the four of them */
const on=(m,sc,p=[3,3,0,3,3])=>{const s=X.begin(m,sc);s.started=true;s.calm=false;s.slots.forEach((q,a)=>{if(p[a]){q.st=p[a];q.p=X.TH[p[a]-1]}});s.seen_=[];return s};
const run=(s,secs,each)=>{for(let i=0;i<secs*60&&!s.done;i++){each?.(s,i);X.step(s,1/60);s.seen_.push(...s.ev.splice(0));if(!Number.isFinite(s.mirth+s.t))throw Error('a number went wrong')}return s};
/* until the watcher can be dressed */
const wait=(s,i,secs=60)=>{for(let n=0;n<secs*60;n++){const h=X.heads(s)[i],a=X.giver(s,h);if(a>=0&&X.unaware(s,h,a))return true;X.step(s,1/60);s.ev.length=0;s.t=Math.max(s.t,50);s.slots.forEach((q,a)=>{if(a!==2&&!q.st){q.st=3;q.p=X.TH[2]}})}return false};
export default ({open,assert,shot,real,step,phone})=>{let x;
 const at=()=>x.g.evaluate(id=>{const s=document.querySelector(`[data-game="${id}"]`),l=Feed.live(id);return{drawn:s.classList.contains('drawn'),covered:s.classList.contains('covered'),mid:s.classList.contains('mid'),live:!!l,paused:!!l?.paused}},ID);
 const there=async()=>{await step(1);await x.until(async()=>(await at()).drawn,'the palace is there',30000);for(let i=0;i<8;i++){const s=await at();if(!s.covered&&!s.paused)break;if(s.covered)await x.press(s.mid?`[data-of="${ID}"] [data-t=on]`:`[data-game="${ID}"] .fd-cover`);else await x.g.evaluate(()=>Feed.bar(false));await x.wait(500)}};
 const away=async()=>{await step(-1);await x.until(async()=>!(await at()).live,'taken out')};
 const kept=()=>x.g.evaluate(a=>JSON.parse(localStorage[a]),KEY),tell=()=>x.g.evaluate(id=>Feed.live(id).game.tell(),ID);
 const go=async save=>{x=await open({...phone,worker:await(pair??=one())});await x.g.evaluate(([a,s])=>{localStorage[a]=JSON.stringify(s);const t=window.setTimeout;window.setTimeout=(f,ms,...a)=>t(f,ms===75e3?100:ms,...a)},[KEY,save]);await there();await x.wait(900)};
 const btn=async t=>{const n=await x.g.evaluate(([id,t])=>{const r=document.querySelector(`[data-game="${id}"]`),L=[];const walk=n=>{for(const e of n.querySelectorAll('*')){if(e.tagName==='BUTTON'&&e.closest('#card'))L.push(e);if(e.shadowRoot)walk(e.shadowRoot)}};walk(r.parentNode);const b=L.find(b=>b.textContent===t&&!b.disabled);b?.click();return!!b},[ID,t]);assert(n,'a button '+t);await x.wait(450)};
 return {
 // everybody who watches can be dressed while looking away, it hangs on the wall once the King has seen it, and never for nothing
 async dress(){for(const[k,i]of[['cap',1],['dog',4],['lens',7],['art',10],['twin',13],['gran',16]]){const m=book(i),s=on(m,X.SCENES[i]);assert.equal(s.w[0].k,k);assert(wait(s,0),k+' looks away some time');const n=s.slots.filter(q=>q.st).length,h=X.heads(s)[0],a=X.giver(s,h),id=s.slots[a].id;assert(X.dress(s,0));assert.equal(h.o.wear.id,id);assert.equal(s.slots.filter(q=>q.st).length,n-1,'it moved, it was not copied');assert.equal(m.gal[k],0,'not before the King has seen it');
    assert(X.total(s).n===n,'and it still counts');s.cool=0;s.king.doze=0;assert(X.show(s));assert.equal(m.gal[k],1<<X.CREW.indexOf(id));assert.equal(X.heads(s)[0].o.wear,null);assert.deepEqual(plain(s.news.gal[0].slice(0,2)),[k,id])}
  /* not while he looks, not without a trick near, not in the first scene, not twice the same */
  const s=on(book(1),X.SCENES[1]);s.w[0].x=1;s.w[0].st='look';s.w[0].t=1;assert(!X.dress(s,0));assert.equal(s.ev.at(-1).k,'notnow');assert.equal(s.slots[1].st,3,'nothing lost');s.w[0].st='walk';s.slots.forEach(q=>{q.st=q.p=0});assert(!X.dress(s,0));
  const f=on(book(0),X.SCENES[0]);f.w[0].x=1;assert(!X.dress(f,0));
  const t=on(book(1),X.SCENES[1]);t.w[0].x=1;assert(X.dress(t,0));t.slots[0].st=t.slots[1].st=3;t.slots[0].p=t.slots[1].p=X.TH[2];assert(!X.dress(t,0),'he has one');
  /* glaring with a goose on is funny three times, no more */const g=on(book(1),{...X.SCENES[1],time:400},[0,0,0,0,0]);g.w[0].wear={id:'dot',st:4,bold:0,stale:0,inked:0,laughs:3};g.flyT=1e9;run(g,120);assert.equal(g.seen_.filter(e=>e.k==='glare').length,3);assert(g.mirth<g.sc.goal*.1,'and no way to win by waiting')},
 // caught: he finds it. And a full wall makes him fond of you
 async found(){const s=on(book(1),X.SCENES[1]);s.w[0].x=1;assert(X.dress(s,0));s.ev.length=0;s.w[0].st='look';s.w[0].t=5;X.press(s,0);run(s,1.2);assert.equal(s.c.caught,1);assert.equal(s.w[0].wear,null);assert.equal(s.seen_.filter(e=>e.k==='found').length,1);
  const warn=gal=>{const s=on(book(1,{gal:{cap:gal}}),{...X.SCENES[1],time:300},[0,0,0,0,0]);s.flyT=1e9;let n=0,d=0;run(s,60,s=>{if(s.w[0].st==='tell'){n++;d=s.w[0].dur}});return d};assert(warn(255)>warn(127)*1.15)},
 // what flies by: each does what it is for, comes one at a time, never in the first scene, and missing one costs nothing
 async fly(){const mk=(k,i=10,p)=>{const s=on(book(i),X.SCENES[i],p);s.fly={k,dir:1,x:1.1,v:1,t:1};return s};
  let s=mk('gift');s.slots[1].st=2;s.slots[1].p=X.TH[1];assert(X.grab(s));assert.equal(s.slots[1].st,3);assert(!X.grab(s),'only once');
  s=mk('gift',1,[3,3,0,3,3]);X.grab(s);assert(s.slots.every(q=>q.st<=s.cap),'never past what the day allows');
  s=mk('candle');s.t=30;X.grab(s);assert.equal(s.t,40);s=mk('candle');s.t=s.time-2;X.grab(s);assert.equal(s.t,s.time);
  for(const i of[1,4,7,10,13,16]){s=mk('pie',i);X.grab(s);const h=X.heads(s).find(h=>h.o.pie>0);assert(h,'somebody got it');const a=Math.round(Math.min(4,h.x));if(h.k!=='twin'){assert(!X.danger(s,a));run(s,3.5,s=>assert(!X.danger(s,a)))}run(s,h.k==='twin'?6:3);assert(!(X.heads(s).some(h=>h.o.pie>0)),'and wiped it off')}
  s=mk('goose');X.grab(s);assert.deepEqual([s.w[0].wear.id,s.w[0].wear.st],['dot',4]);
  const a=on(book(0),X.SCENES[0],[0,0,0,0,0]);run(a,60);assert(!a.seen_.some(e=>e.k==='fly'));
  for(const i of[1,4,8,14,20]){const q=on(book(i),{...X.SCENES[i],time:200},[0,0,0,0,0]);let most=0;run(q,150,s=>{if(s.fly)most=Math.max(most,Math.abs(s.fly.x))});const n=q.seen_.filter(e=>e.k==='fly').length;assert(n>4&&n<12,`${i}: ${n}`);assert(most<5.2);assert(q.mirth<1,'nothing for doing nothing')}},
 // the sixth trick is for whoever has shown all five, and only once the day allows five
 async sixth(){const m=book(8);m.tr.pim=15;const s=on(m,X.SCENES[8],[5,0,0,0,0]);assert.equal(X.capFor(s,s.slots[0]),5);X.show(s);assert.equal(m.tr.pim,31);assert.deepEqual([...s.news.grand],['pim']);assert.equal(X.capFor(s,s.slots[0]),6);s.w.forEach(w=>w.pie=1e9);s.slots[0].p=7.4;s.slots[0].st=5;X.press(s,0);run(s,5);assert.equal(s.slots[0].st,6);X.release(s);s.cool=0;X.show(s);assert.equal(m.tr.pim,63);
  const e=on(book(8,{tr:{pim:31}}),X.SCENES[1]);assert.equal(X.capFor(e,e.slots[0]),3,'an early day stays small')},
 // eight feasts, each odd in its own way, each with a plate; they come round, and one can be had again
 async feasts(){const m=book(21,{fin:1}),seen=new Set();for(let i=0;i<8;i++){const sc=X.feast(m);seen.add(sc.tw);const s=X.begin(m,sc);s.started=true;s.hearts=i%3+1;const o=X.finish(s);assert.equal(o.plate,i%3+1);assert.equal(m.fs[i],i%3+1);assert.equal(m.feast,i+1)}assert.equal(seen.size,8);
  const again=X.begin(m,X.feast(m,undefined,3));again.hearts=3;X.finish(again);assert.equal(m.feast,8,'an old one again does not move the list on');assert.equal(m.fs[3],3);
  for(let fi=0;fi<8;fi++)for(let L=0;L<14;L++){const b=book(21,{fin:1,feast:L,seed:L*31+fi}),s=on(b,X.feast(b,undefined,fi),[0,0,0,0,0]);run(s,200,(s,i)=>{if(i%90===0&&s.hold<0&&!s.drill)X.press(s,i/90%5|0);if(i%90===40)X.release(s);if(s.fly&&i%50===0)X.grab(s);if(i%70===0)X.heads(s).forEach((h,k)=>X.dress(s,k));if(i%400===399)X.show(s)});assert(s.done,X.FEASTS[fi][0]+' ends')}},
 // the King's hats come for hearts, and an old or a damaged save opens with everything it had
 async old(){const o=plain(book(12));for(const k of['gal','gold','fs','crown','tip'])delete o[k];o.tr={...o.tr,pim:31,dot:7};const m=X.mend(o);assert.equal(m.open,12);assert.equal(m.tr.pim,31);assert.equal(m.tr.dot,7);assert.deepEqual(plain(m.fs),Array(8).fill(0));assert.equal(m.crown,0);assert.equal(X.crowns(m),3);
  const bad=X.mend({...o,tr:{pim:63,dot:39},gal:{cap:'x',dog:999,nobody:3},gold:{cap:255,dog:4},fs:['a',9,-3],crown:7,tip:1e9});assert.equal(bad.tr.pim,63);assert.equal(bad.tr.dot,7,'no sixth without the five');assert.equal(bad.gal.cap,0);assert.equal(bad.gal.dog,255);assert.equal(bad.gold.cap,0);assert.deepEqual(plain(bad.fs),[0,3,0,0,0,0,0,0]);assert.equal(bad.crown,0,'not won yet');assert.equal(bad.gal.nobody,undefined);assert.deepEqual(plain(X.mend(plain(bad))),plain(bad),'mending twice changes nothing');
  const w=book(8);w.hearts[7]=2;const c=X.begin(w,X.SCENES[7]);c.hearts=3;assert.equal(X.finish(c).crown,-1);w.hearts=w.hearts.map((h,i)=>i<8?(i<7?2:3):0);const d=X.begin(w,X.SCENES[0]);d.hearts=3;assert.equal(X.finish(d).crown,X.crowns(w)>2?2:-1);
  await go(o);assert.match(await tell(),/12 of 21 scenes done, 24 of 63 hearts, 0 of 48 pictures/);await away();assert.equal((await kept()).tr.pim,31);assert.deepEqual(real(),[])},
 // on duty: a golden one is worth three, what slips past ends up on him, and a medal only for a better watch
 async duty(){let gold=0,wore=0;for(let i=0;i<20;i++){const c=X.capBegin(book(21,{fin:1}),i*77+1);X.capTap(c,0);for(let n=0;n<60*70&&!c.done;n++){const a=c.g.findIndex(g=>g.gold&&g.st>0&&!g.wink);if(a>=0){const v=X.VAL[c.g[a].st-1];c.run=0;c.ev.length=0;X.capTap(c,a);assert.equal(c.ev[0].v,v*3);gold++}c.mirth=Math.min(c.mirth,50);X.capStep(c,1/60);if(c.wear)wore++}assert(c.done)}assert(gold>10&&wore>10);
  const m=book(21,{fin:1}),c=X.capBegin(m);c.started=true;c.score=1400;c.t=.01;X.capStep(c,1/60);assert.equal(c.ev.at(-1).medal,2);const d=X.capBegin(m);d.started=true;d.score=1350;d.t=.01;X.capStep(d,1/60);assert.equal(d.ev.at(-1).medal,0)},
 // the cards in the feed: the wall, the feasts, the King's hats, and a hat stays on
 async cards(){await go(plain(book(21,{fin:1,feast:3,fs:[3,2,1,0,0,0,0,0],hearts:Array(21).fill(3),gal:{cap:255,dog:13},gold:{cap:3},tr:{pim:63,dot:31},tip:3})));assert.match(await tell(),/11 of 48.*The long night/);await x.press('#home',ID);await x.wait(600);await shot('feasts');await btn('Wall');await shot('wall');await btn('Good');await btn('Book');await btn('\u203a');await shot('book');for(let i=0;i<12;i++)await btn('\u203a');await shot('hats');await btn('The sun itself');assert.equal((await kept()).crown,7);await away();await there();assert.equal((await kept()).crown,7);await shot('sun');assert.deepEqual(real(),[])}
}};
