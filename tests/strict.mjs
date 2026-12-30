// A stricter pretend Claude app than phone.mjs, for the feed and the games in it. It follows the published rules for apps inside Claude:
//   three pages on three addresses: Claude, its sandbox, and inside that the game, written in with document.write
//   the sandbox's content rules are sent as a real header: no network, no eval, no blobs, no workers, no frames, no files from anywhere
//   only allow-scripts and allow-same-origin. No pointer lock, pop-ups or downloads
//   pill: true is the phone where Claude shows only a small "Ask Claude" there, and its own buttons lie over the top of the game
//   the chat box lies over the bottom, with the safe area sent as Claude sends it. The keyboard really makes the frame smaller
// Calls go to the real worker.js with a real mailbox. claude(text, more) is Claude answering through its tool, as itself.
// Touches are real touches from the browser's own input line, not made-up events. open({page}) can test a page other than the built one.
import http from 'node:http';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');const wait=ms=>new Promise(r=>setTimeout(r,ms));
export const RULES="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'; base-uri 'self'; form-action 'none'";
const PILL='<style>#c{left:50%!important;right:auto!important;width:134px;margin-left:-67px;height:47px!important;bottom:calc(18px + var(--kb,0px))!important;background:#1f1f1e!important;color:#eee!important;display:grid;place-items:center;font-size:15px;padding:0!important}.q{position:fixed;top:44px;height:44px;border-radius:32px;background:#1f1f1e;color:#eee;display:grid;place-items:center}</style><div class=q style="left:16px;width:44px">✕</div><div class=q style="left:102px;right:102px;height:60px">Open The little room</div><div class=q style="right:16px;width:44px">⋮</div><div id=c>Ask Claude</div><div id=k></div>';
const outer=(box,o)=>`<!DOCTYPE html><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0;background:#262624;overflow:hidden;font:16px system-ui}#f{position:absolute;left:0;top:0;width:100%;height:${o.inline?440:o.h}px;border:0}#c{position:fixed;left:10px;right:10px;bottom:calc(12px + var(--kb,0px));height:${o.desk?52:116}px;border-radius:26px;background:${o.dark?'#30302e':'#fff'};color:#999;padding:16px 18px;box-sizing:border-box;box-shadow:0 2px 14px #0003}#k{position:fixed;left:0;right:0;bottom:0;height:0;background:#cfd2d8}</style>
<iframe id=f sandbox="allow-scripts allow-same-origin allow-forms" src="${box}/sandbox"></iframe>${o.pill?PILL:o.desk?'':'<div id=c>Reply to Claude</div><div id=k></div>'}<script>
window.log=[];window.ctx=${JSON.stringify({theme:o.dark?'dark':'light',displayMode:o.desk||o.inline?'inline':'fullscreen',availableDisplayModes:['inline','fullscreen'],...o.desk||o.inline?{}:{safeAreaInsets:{top:o.top??54,bottom:o.bottom??20,left:0,right:0}},containerDimensions:{maxHeight:o.desk?700:o.h}})};
const to=m=>f.contentWindow.postMessage(m,'*');window.allow=1;
onmessage=async e=>{const m=e.data;if(!m||m.jsonrpc!=='2.0'||e.source!==f.contentWindow)return;log.push(m);const r=x=>to({jsonrpc:'2.0',id:m.id,result:x});
 if(m.method==='ui/initialize')r({protocolVersion:m.params.protocolVersion,hostInfo:{name:'strict',version:'1'},hostCapabilities:{updateModelContext:{text:{}},message:{text:{}},serverTools:{}},hostContext:ctx});
 else if(m.method==='ui/notifications/initialized')to({jsonrpc:'2.0',method:'ui/notifications/tool-result',params:{content:[],structuredContent:OPENED}});
 else if(m.method==='tools/call'){window.calls=(window.calls||0)+1;if(window.down)return to({jsonrpc:'2.0',id:m.id,error:{code:-1,message:'offline'}});r(await(await fetch('/rpc',{method:'POST',body:JSON.stringify(m.params)})).json())}
 else if(m.method==='ui/request-display-mode'){ctx.displayMode=m.params.mode;ctx.safeAreaInsets={top:54,bottom:20,left:0,right:0};f.style.height=innerHeight+'px';r({mode:m.params.mode});to({jsonrpc:'2.0',method:'ui/notifications/host-context-changed',params:{displayMode:ctx.displayMode,safeAreaInsets:ctx.safeAreaInsets}})}
 else if(m.id!==undefined)r({})};
window.keyboard=n=>{document.body.style.setProperty('--kb',n+'px');k.style.height=n+'px';f.style.height=innerHeight-n+'px'};window.fit=()=>{f.style.height=innerHeight+'px'};
</script>`;
const sandbox=`<!DOCTYPE html><style>html,body{margin:0;height:100%;overflow:hidden}iframe{width:100%;height:100%;border:0;display:block}</style><body><script>
const i=document.createElement('iframe');i.setAttribute('sandbox','allow-scripts allow-same-origin');document.body.append(i);
addEventListener('message',e=>{if(e.source===parent)i.contentWindow.postMessage(e.data,'*');else if(e.source===i.contentWindow)parent.postMessage(e.data,'*')});
i.contentDocument.open();i.contentDocument.write(decodeURIComponent(escape(atob(PAGE))));i.contentDocument.close();</script>`;
export const open=async({w=390,h=844,pill=false,desk=false,dark=false,inline=false,state={},more={},page,worker,top,bottom,ctx={},args=[],slow=0,hour=19}={})=>{
 const W=worker||(await import('../worker.js')),rooms=new Map(),room=c=>{if(!rooms.has(c)){const st=new Map();rooms.set(c,new W.Island({storage:{get:async k=>st.get(k),put:async(k,v)=>st.set(k,v),delete:async k=>{for(const x of [k].flat())st.delete(x)},list:async({prefix=''}={})=>new Map([...st].filter(([k])=>k.startsWith(prefix))),setAlarm:async()=>{},deleteAlarm:async()=>{},deleteAll:async()=>st.clear()}}))}return rooms.get(c)},env={ISLAND:{idFromName:c=>c,get:c=>({fetch:(u,o)=>room(c).fetch(new Request(u,o))})}};
 const rpc=async(method,params)=>(await(await W.default.fetch(new Request('https://x.example/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}),env)).json()).result;
 const html=page||(await rpc('resources/read',{uri:(await rpc('resources/list',{})).resources[0].uri})).contents[0].text,opened=(await rpc('tools/call',{name:'open_little_room',arguments:{}})).structuredContent,strange=[];
 /* it goes over as plain letters, so nothing in the page can end the sandbox's own script */
 const inner=sandbox.replace('PAGE',()=>JSON.stringify(Buffer.from(html).toString('base64')));
 const B=http.createServer((q,r)=>{if(q.url!=='/sandbox'){strange.push(q.url);r.statusCode=404;return r.end()}r.setHeader('content-type','text/html; charset=utf-8');r.setHeader('content-security-policy',RULES);r.setHeader('permissions-policy','camera=(), microphone=(), geolocation=()');r.end(inner)}).listen(0);
 const A=http.createServer(async(q,r)=>{if(q.url==='/rpc'){let b='';for await(const c of q)b+=c;if(slow)await wait(slow);r.setHeader('content-type','application/json');return r.end(JSON.stringify(await rpc('tools/call',JSON.parse(b))))}
  r.setHeader('content-type','text/html; charset=utf-8');r.end(outer('http://localhost:'+B.address().port,{w,h,desk,dark,inline,pill,top:top??(pill?104:undefined),bottom}).replace('OPENED',()=>JSON.stringify(opened)))}).listen(0);
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',...args]}),c=await b.newContext({viewport:{width:w,height:h},...desk?{}:{hasTouch:true,isMobile:true},...ctx}),p=await c.newPage();p.setDefaultTimeout(5000);
 const errs=[],refused=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{const t=m.text();if(/Content Security Policy|Refused|violates/i.test(t))refused.push(t);else if(m.type()==='error')errs.push(t)});
 await p.addInitScript(([s,hour])=>{const g=Date.prototype.getHours;Date.prototype.getHours=function(){return Date.now()-this<6e4?hour:g.call(this)};try{for(const [k,v] of Object.entries(s))localStorage[k]??=v}catch{}},[{'little-room-1':JSON.stringify({in:true,nudged:true,...state}),...more},hour]);
 await p.goto('http://127.0.0.1:'+A.address().port+'/');const find=()=>p.frames().find(f=>f.parentFrame()?.parentFrame());for(let i=0;i<80&&!(await find()?.evaluate(()=>typeof Feed==='object'&&Link.on).catch(()=>0));i++)await wait(100);const g=find(),cdp=await c.newCDPSession(p);/* CPU=4 is a phone four times slower */if(process.env.CPU)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+process.env.CPU});await wait(500);
 /* real touches. path is a list of [x, y, ms after the one before] */
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1,radiusX:8,radiusY:8,force:1}]});
 const finger=async(path,{hold=0,lift=true}={})=>{/* a real finger doesn't wait for a busy phone, so neither does this one */const all=[],go=(...a)=>all.push(touch(...a).catch(()=>{}));let [x,y]=path[0],t=performance.now();go('touchStart',x,y);if(hold)await wait(hold);t=performance.now();for(const [a,b,ms=16] of path.slice(1)){t+=ms;const left=t-performance.now();if(left>0)await wait(left);go('touchMove',a,b)}if(lift)go('touchEnd');await Promise.all(all)};
 const swipe=(x,y,dx,dy,ms=140,n=Math.max(3,Math.round(ms/16)),o)=>finger([[x,y],...Array.from({length:n},(_,i)=>[x+dx*(i+1)/n,y+dy*(i+1)/n,ms/n])],o);
 const tap=async(x,y,ms=50)=>{await touch('touchStart',x,y);await wait(ms);await touch('touchEnd')};
 const live=(k,...a)=>g.evaluate(([k,a])=>{const l=Feed.live('snipe');return k?l?.game?.[k]?.(...a):!!l},[k,a]);
 /* a real shot at Snipe's rarest animal: hold, bring the cross to the sign over it, let go */
 const hunt=()=>g.evaluate(()=>{const h=Feed.live('snipe')?.game.now;return h&&{phase:h.phase,scope:h.scope,over:!!h.over,mark:h.mark&&[h.mark[0],h.mark[1]]}});
 const shoot=async(px=w/2,py=h*.45)=>{let h=await hunt();if(h?.phase!=='aim')return false;await touch('touchStart',px,py);let on=false;for(let i=0;i<60;i++){await wait(60);h=await hunt();if(h.phase!=='aim')break;if(h.over){on=true;break}if(h.scope>.4&&h.mark){px=Math.max(4,Math.min(w-4,px+Math.max(-24,Math.min(24,(h.mark[0]-.5)*w*.16))));py=Math.max(70,Math.min(h_-150,py+Math.max(-24,Math.min(24,(h.mark[1]-.5)*w*.16))));await touch('touchMove',px,py)}}await touch('touchEnd');return on},h_=h;
 /* keeps shooting until something is hit */
 const hit=async(ms=45e3)=>{const t=Date.now();let n=0;while(Date.now()-t<ms){const h=await hunt();if(h.phase==='show')return n;if(h.phase==='aim'&&await shoot())n++;await wait(120)}throw Error('nothing hit in '+n)};
 return {p,g,cdp,b,errs,hunt,shoot,hit,refused,strange,touch,finger,swipe,tap,live,wait,code:opened.code,rpc,
  /* the middle of something in the page or inside a game */
  at:(s,game)=>g.evaluate(([s,game])=>{const e=(game?Feed.live(game).root:document).querySelector(s),b=e?.getBoundingClientRect();return b&&b.width?[b.x+b.width/2,b.y+b.height/2,b.width,b.height]:null},[s,game]),
  press:async function(s,game){const q=await this.at(s,game);if(!q)throw Error('nothing to press: '+s);await tap(q[0],q[1])},
  claude:(text,x={})=>rpc('tools/call',{name:'reply_in_room',arguments:{room_code:opened.code,text,...x}}),
  note:()=>p.evaluate(()=>log.filter(m=>m.method==='ui/update-model-context').at(-1)?.params.content[0].text),
  keyboard:n=>p.evaluate(n=>keyboard(n),n),context:x=>p.evaluate(x=>{Object.assign(ctx,x);to({jsonrpc:'2.0',method:'ui/notifications/host-context-changed',params:x})},x),
  turn:async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.evaluate(()=>fit())},
  state:()=>g.evaluate(()=>{const l=Feed.live('snipe'),h=l?.game?.now;return {game:Feed.game,p:Feed.p,y:Feed.y,moving:Feed.moving,live:!!l,paused:l?.paused,phase:h?.phase,zoo:!!h?.zoo,shots:h?.shots,covered:!!document.querySelector('[data-game=snipe].covered'),drawn:!!document.querySelector('[data-game=snipe].drawn')}}),
  until:async(f,m,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return Date.now()-t;await wait(50)}throw Error('waited for: '+m)},
  end:async()=>{await b.close();A.close();B.close()}}};
