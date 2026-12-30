// Measures the moves between rooms. node measure.mjs <repo folder> <case> [slow=4] [w=412] [h=915] [out=folder] [gpu=0] [mb=0]
import {createRequire} from 'node:module';import {writeFileSync,mkdirSync} from 'node:fs';import {pathToFileURL} from 'node:url';import {resolve,join} from 'node:path';
const [repo,name,...r]=process.argv.slice(2),o={slow:4,books:0,w:412,h:915,gpu:0,mb:0,out:'',...Object.fromEntries(r.map(x=>x.split('=')))};for(const k of ['books','slow','w','h','gpu','mb'])o[k]=+o[k];
const {chromium}=createRequire(import.meta.url)('playwright'),real=chromium.launch.bind(chromium);let br;
chromium.launch=async()=>br=await real({args:[...o.gpu?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-gpu-rasterization']:[],...o.mb?['--force-gpu-mem-available-mb='+o.mb]:[]]});
const {open}=await import(pathToFileURL(resolve(repo,'tests/phone.mjs')));const W=ms=>new Promise(r=>setTimeout(r,ms));
const x=await open({w:o.w,h:o.h,ctx:{deviceScaleFactor:o.w<400?2:2.625},hour:14,...o.books?{state:{people:(await import('./bookset.mjs')).people(),met:true}}:{}});const c=await x.p.context().newCDPSession(x.p);const bc=await br.newBrowserCDPSession();
const click=q=>x.g.evaluate(q=>{const e=document.querySelector(q);if(!e)throw Error('no '+q);window.T0=performance.now();e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},q);
const door=id=>click(`#art [data-door="${id}"]`),idle=async()=>{await W(120);await x.g.waitForFunction(()=>!document.body.classList.contains('going'),null,{timeout:20000});await W(700)};
const finger=async(x0,y0,dx,dy,n=8)=>{const s=(type,X,Y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:X,y:Y}]});await s('touchStart',x0,y0);for(let i=1;i<=n;i++){await s('touchMove',x0+dx*i/n,y0+dy*i/n);await W(16)}await s('touchEnd')};
const wake=async on=>{await x.p.touchscreen.tap(o.w/2,o.h*.03);await W(300);if(!on)await x.g.evaluate(()=>Sound.toggle(false));await W(1800);if(on)console.error('playing',await x.g.evaluate(()=>[Ambient.playing,Sound.live]))};
const cases={
 workon:{pre:()=>wake(1),run:()=>door('work'),ms:2500},workoff:{pre:()=>wake(0),run:()=>door('work'),ms:2500},
 in:{pre:async()=>{await door('rel');await idle()},run:()=>door('partner')},
 in0:{pre:async()=>{},run:()=>door('rel')},
 back:{pre:async()=>{await door('rel');await idle();await door('partner');await idle()},run:()=>click('#back')},
 drag:{pre:async()=>{await door('rel');await idle();await door('partner');await idle()},run:()=>finger(o.w*.3,o.h*.55,o.w*.5,4)},
 side:{pre:async()=>{},run:()=>finger(o.w*.8,o.h*.55,-o.w*.55,4)},
 talkin:{pre:async()=>{await door('rel');await idle();await door('partner');await idle()},run:async()=>door(await x.g.evaluate(()=>document.querySelector('#art [data-door]').dataset.door)),ms:9000},
 talkout:{pre:async()=>{await door('rel');await idle();await door('partner');await idle();await door(await x.g.evaluate(()=>document.querySelector('#art [data-door]').dataset.door));await idle();await W(2500)},run:()=>click('#back'),ms:8000},
 snipe:{pre:async()=>{},run:async()=>{await finger(o.w*.5,o.h*.6,4,-o.h*.35);await W(1800);await finger(o.w*.5,o.h*.4,4,o.h*.35)},ms:4500}};
const pageOf=async()=>{await c.send('HeapProfiler.collectGarbage');await W(100);await c.send('HeapProfiler.collectGarbage');const m=Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));return {heapMB:+(m.JSHeapUsedSize/1048576).toFixed(2),nodes:m.Nodes,listeners:m.JSEventListeners}};
await c.send('Performance.enable');await W(1200);
if(name==='trips'){const out={},was=await pageOf();out[0]=was;const calm=0;for(let i=1;i<=30;i++){await door('rel');await W(60);if(!calm)await x.g.evaluate(()=>window.dispatchEvent(new Event('x')));await idle();await click('#back');await idle();if([1,10,30].includes(i))out[i]=await pageOf()}console.log(JSON.stringify({name,out}));await x.end();process.exit()}
await cases[name].pre();await W(600);
/* layers, looked at all the way through */
await c.send('LayerTree.enable');let top={n:0,mp:0},least=[];c.on('LayerTree.layerTreeDidChange',e=>{if(!e.layers)return;const l=e.layers.filter(l=>l.drawsContent),mp=l.reduce((n,l)=>n+l.width*l.height,0)/1e6;if(l.length>top.n)top.n=l.length;if(mp>top.mp){top.mp=mp;top.big=l.map(l=>[Math.round(l.width),Math.round(l.height)]).sort((a,b)=>b[0]*b[1]-a[0]*a[1]).slice(0,6)}});
await c.send('Emulation.setCPUThrottlingRate',{rate:o.slow});
const ev=[];bc.on('Tracing.dataCollected',e=>ev.push(...e.value));
const shots=!!o.out;
const cast=[];if(shots){c.on('Page.screencastFrame',e=>{cast.push([e.metadata.timestamp,e.data]);c.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})});await c.send('Page.startScreencast',{format:'jpeg',quality:80,maxWidth:412,maxHeight:915,everyNthFrame:1})}
await bc.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{recordMode:'recordAsMuchAsPossible',includedCategories:['disabled-by-default-devtools.timeline.stack','toplevel','blink.user_timing','devtools.timeline','cc','benchmark','disabled-by-default-devtools.timeline.frame','disabled-by-default-cc.debug.scheduler','disabled-by-default-memory-infra',...shots?['disabled-by-default-devtools.screenshot']:[]],memoryDumpConfig:{triggers:[]}}});
await x.g.evaluate(()=>{window.G=[];let l=performance.now(),end=l+15000;const f=t=>{G.push([performance.now()-l,document.body.classList.contains('going')||document.documentElement.classList.contains('strolling')||!!document.querySelector('body>.left')]);l=performance.now();if(G.at(-1)[1])performance.mark('on');if(l<end)requestAnimationFrame(f)};requestAnimationFrame(f);performance.mark('begin')});
let peak={};const dump=async()=>{try{await bc.send('Tracing.requestMemoryDump',{levelOfDetail:'light'})}catch(e){}};
const p=cases[name].run();let on=true;const loop=(async()=>{while(on){if(!shots)await dump();await W(90)}})();
await p;await W(300);const ms=cases[name].ms||0;if(ms)await W(ms);else{await x.g.waitForFunction(()=>!document.body.classList.contains('going'),null,{timeout:20000});await W(700)}on=false;await loop;
await x.g.evaluate(()=>performance.mark('finish'));await W(100);
const done=new Promise(r=>bc.once('Tracing.tracingComplete',r));await bc.send('Tracing.end');await done;await c.send('Emulation.setCPUThrottlingRate',{rate:1});
const G=await x.g.evaluate(()=>G);const mark=n=>ev.find(e=>e.name===n&&/user_timing/.test(e.cat))?.ts,a=mark('begin'),ons=ev.filter(e=>e.name==='on'&&/user_timing/.test(e.cat)).map(e=>e.ts),b=ons.length?Math.max(...ons)+4e5:mark('finish'),within=ev.filter(e=>e.ts>=a&&e.ts<=b);
const draws=within.filter(e=>e.name==='DrawFrame').map(e=>e.ts).sort((p,q)=>p-q),gaps=draws.slice(1).map((t,i)=>(t-draws[i])/1000);
const main=x=>x.pid;const pid=ev.find(e=>e.name==='begin').pid,tid=ev.find(e=>e.name==='begin').tid,tasks=within.filter(e=>e.pid===pid&&e.tid===tid&&e.name==='ThreadControllerImpl::RunTask'||e.name==='RunTask'&&e.pid===pid&&e.tid===tid).map(e=>[(e.dur||0)/1000,(e.ts-a)/1000]).sort((p,q)=>q[0]-p[0]).slice(0,6).map(l=>l.map(Math.round));
const by={};for(const e of within)if(e.ph==='v'){const al=e.args.dumps?.allocators||{};for(const [k,v] of Object.entries(al)){const s=parseInt(v.attrs?.size?.value||'0',16)/1048576;const key=/^cc\/tile_memory\/provider_\d+$/.test(k)?'tiles':/^cc\/tile_memory$/.test(k)?'tiles':/^gpu\/shared_images$/.test(k)?'shared':/^partition_alloc\/partitions$/.test(k)&&e.pid===pid?'partition':0;if(key)peak[key]=Math.max(peak[key]||0,s)}if(e.pid===pid&&e.args.dumps?.process_totals)peak.rss=Math.max(peak.rss||0,0)}
const states={},miss=[];for(const e of within)if(e.name==='PipelineReporter'&&e.args?.frame_reporter){const f=e.args.frame_reporter,s=f.state.replace('STATE_','').toLowerCase();states[s]=(states[s]||0)+1;for(const k of ['checkerboarded_needs_raster','checkerboarded_needs_record','has_missing_content'])if(f[k]){states[k]=(states[k]||0)+1;if(k==='has_missing_content')miss.push(Math.round((e.ts-a)/1000)+'/'+f.layer_tree_host_id)}}
const going=G.filter(g=>g[1]);
const res={name,slow:o.slow,size:o.w+'x'+o.h,gpu:o.gpu,mb:o.mb,seconds:+(going.reduce((n,g)=>n+g[0],0)/1000).toFixed(2),longestMain:Math.round(Math.max(0,...G.filter((g,i)=>g[1]||G[i+1]?.[1]||G[i-1]?.[1]).map(g=>g[0]))),drawnPerSecond:+(draws.length/((b-a)/1e6)).toFixed(1),longestGap:Math.round(Math.max(0,...gaps)),fps:going.length?+(going.length/(going.reduce((n,g)=>n+g[0],0)/1000)).toFixed(1):0,tasks,layers:top.n,layerMP:+top.mp.toFixed(2),big:top.big,layerMB:+(top.mp*4*(o.w<400?4:2.625**2)).toFixed(0),peak:Object.fromEntries(Object.entries(peak).map(([k,v])=>[k,+v.toFixed(1)])),states,miss,ons:ons.length?[Math.round((ons[0]-a)/1000),Math.round((ons.at(-1)-a)/1000)]:0};
console.log(JSON.stringify(res));
if(process.env.TRACE)writeFileSync(process.env.TRACE,JSON.stringify(ev));
if(shots){mkdirSync(o.out,{recursive:true});let i=0;const t0=cast[0]?.[0]||0;for(const [t,d] of cast)writeFileSync(join(o.out,String(i++).padStart(3,'0')+'-'+Math.round((t-t0)*1000)+'.jpg'),Buffer.from(d,'base64'))}
await x.end();process.exit();
