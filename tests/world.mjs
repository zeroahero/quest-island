// The real server with a pretend Cloudflare around it: every code and every home gets its own store, like online.
// at is how far the clock has moved: pass(hours) moves it, and rings every alarm that is due.
const m=await import('../worker.js');
export const world=()=>{const all=new Map(),real=Date.now;let off=0,down=false,calls=0;const born={};
 const make=id=>{const st=new Map(),o={st,alarm:0,q:Promise.resolve()};const storage={get:async k=>structuredClone(st.get(k)),put:async(k,v)=>{const n=JSON.stringify(v).length;if(n>131072)throw Error('too big for one row: '+n);st.set(k,structuredClone(v))},delete:async k=>{for(const x of [k].flat())st.delete(x);return true},list:async({prefix=''}={})=>new Map([...st].filter(([k])=>k.startsWith(prefix)).sort(([a],[b])=>a<b?-1:1)),setAlarm:async t=>{o.alarm=+t},deleteAlarm:async()=>{o.alarm=0},deleteAll:async()=>{st.clear()}};
  o.box=new m.Island({storage});/* one at a time, as Cloudflare does it */o.fetch=r=>{const p=o.q.then(()=>o.box.fetch(r));o.q=p.catch(()=>{});return p};return o};
 const env={ISLAND:{idFromName:c=>c,get:id=>{if(!all.has(id))all.set(id,make(id));const o=all.get(id);return {fetch:(u,q)=>o.fetch(new Request(u,q))}}}};
 const rpc=async(method,params)=>(await(await m.default.fetch(new Request('http://x/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}),env)).json()),call=async(name,a)=>{calls++;if(down)throw Error('no connection');const r=await rpc('tools/call',{name,arguments:a});if(!r.result)throw Error(JSON.stringify(r.error||r).slice(0,300));return r.result};
 return {all,rpc,call,/* when each chat was opened, as the game is told every time that chat is opened again */born,save:async(code,save)=>(await call('game_sync',{room_code:code,save})).structuredContent.save,
  room:async a=>{const d=(await call('open_little_room',a||{})).structuredContent;born[d.code]=d.since;return d.code},homes:()=>[...all].filter(([k,o])=>k.startsWith('home:')&&o.st.size).map(([k,o])=>({id:k.slice(5),...o.st.get('meta'),chunks:[...o.st.keys()].filter(k=>k.startsWith('c:')).length})),
  cut:v=>{down=v},get calls(){return calls},
  async pass(h){off+=h*36e5;Date.now=()=>real()+off;for(const o of all.values())if(o.alarm&&o.alarm<=Date.now()){o.alarm=0;await o.box.alarm()}},still(){Date.now=real;off=0}}};
