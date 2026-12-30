import {pathToFileURL} from 'node:url';const {open}=await import(pathToFileURL(process.argv[2]+'/tests/phone.mjs'));const dir=process.argv[3],ms=+process.argv[4]||900;
const x=await open({w:412,h:915,hour:14,ctx:{deviceScaleFactor:2.625}});const c=await x.p.context().newCDPSession(x.p);await x.p.waitForTimeout(800);await x.door('rel');await x.p.waitForTimeout(300);if(dir!=='room'){}
const sub=await x.g.evaluate(()=>[...document.querySelectorAll('#art [data-door]')].map(e=>e.dataset.door));console.log(sub);
await x.door('partner');await x.p.waitForTimeout(900);const top=await x.g.evaluate(()=>[...document.querySelectorAll('#art [data-door]')].map(e=>e.dataset.door));console.log(top);
if(dir==='out'){await x.door(top[0]);await x.p.waitForTimeout(3500)}
await c.send('Emulation.setCPUThrottlingRate',{rate:4});await x.p.waitForTimeout(500);
await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:200});await c.send('Profiler.start');await x.g.evaluate(([d,t])=>{if(d==='out')document.getElementById('back').click();else document.querySelector(`#art [data-door="${t}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}))},[dir,top[0]]);await x.p.waitForTimeout(ms);const {profile:p}=await c.send('Profiler.stop');
const m=new Map(p.nodes.map(n=>[n.id,n])),t=new Map();p.samples.forEach((s,i)=>t.set(s,(t.get(s)||0)+p.timeDeltas[i]/1000));
const sum=n=>n.sum??=(t.get(n.id)||0)+(n.children||[]).reduce((a,k)=>a+sum(m.get(k)),0);
const show=(n,d)=>{if(sum(n)<(+process.argv[5]||6))return;console.log(' '.repeat(d)+(n.callFrame.functionName||'anon')+':'+n.callFrame.lineNumber+':'+n.callFrame.columnNumber+' '+sum(n).toFixed(0)+' self '+(t.get(n.id)||0).toFixed(0));(n.children||[]).map(k=>m.get(k)).sort((a,b)=>sum(b)-sum(a)).forEach(k=>show(k,d+1))};show(p.nodes[0],0);await x.end();process.exit()
