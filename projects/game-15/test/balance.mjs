// node test/balance.mjs [games]   whole games by five kinds of player; the seconds are estimates, not measured on people
import {load} from './sim.mjs';import {mkBot,play} from './bots.mjs';const S=load();
const G=+process.argv[2]||20,WALK=+(process.env.WALK||0);
/* real seconds: a person needs time to read, walk and choose. Measured by hand later. */
const T={task:4.5,act:5,read:4,shop:9,eve:16};
const run=(seed,s,st,fams=1)=>{const R=S.rng(seed*31+7),m=S.fresh(seed);let clock=40,last=0,wait=0,big=0,wbig=0,days=[],rew=(b)=>{wait=Math.max(wait,clock-last);last=clock;if(b){wbig=Math.max(wbig,clock-big);big=clock}};const tk=(k,sk,lv,sd)=>{const t=S.newTask(k,sk,lv,sd);const r=play(S,t,mkBot(S,s,R));clock+=r.T*1.35+T.task;m._t=t;if(!r.done)bad++;return S.quality(m,t)};let bad=0,starsum=0,nt=0;m.kid.n='Fig';
 const out={};let guard=0;
 while(m.hr<12&&m.day<80&&guard++<2000){const d0=clock,h0=m.hr;
  if(m.vis!=null){const i=S.visitorOk(m,0)&&R()<.5?0:1;S.visit(m,i);clock+=T.act+T.read;rew()}
  for(const id in m.own){if(R()<st.use&&S.useItem(m,id)){clock+=2.5}}
  let g2=0;while(m.left>0&&g2++<30){
   if(!S.canMend(m)){const t=S.mendTask(m);const q=tk(t.k,t.sk,t.lv,t.s);S.mendDone(m,q);clock+=T.act+T.read;rew(1);if(m.hr>=12)break;continue}
   if(m.nd.f<30&&R()<.7){S.meal(m);clock+=T.act;continue}if(m.nd.r<20&&R()<.5){S.nap(m);clock+=T.act;continue}
   let did=0;for(const id of S.NK){if(S.NB[id].f>=S.floors(m)||R()>st.nb)continue;const x=S.nbState(m,id);if(x==='new'){S.nbAsk(m,id);clock+=T.read}else if(x==='play'){const w=S.NB[id].s[m.nb[id].s][1];const q=tk(w.g,w.sk,Math.min(4,Math.floor(m.hr/3)),R()*1e9);S.nbDone(m,id,q);clock+=T.act+T.read;rew(1);did=1;break}else if(x==='give'||x==='ready'){S.nbDone(m,id);clock+=T.act+T.read;rew(1);did=1}else if(x==='chat'){S.nbChat(m,id);clock+=2}}
   if(did)continue;
   const wantW=m._sh!==m.day||R()<st.work;if(m.left>=3&&wantW){m._sh=m.day;const js=S.jobsOpen(m);const nxt=S.HOURS[m.hr]?.[4];let j=st.plan&&js.includes(nxt)&&R()<.5?nxt:js[Math.floor(R()*js.length)];if(st.spec)j=js.sort((a,b)=>m.jobs[b]-m.jobs[a])[0];const os=S.orders(m,j).filter(o=>o.c<=m.left);const o=os[Math.floor(R()*os.length*(s>.5?1:.99))]||os[0];const p=S.shiftPlan(m,j,o);const qs=p.list.map(t=>tk(t.k,t.sk,t.lv,t.s));qs.forEach(q=>{starsum+=S.stars(q);nt++});const r=S.endShift(m,p,qs);clock+=T.act+T.read;rew(r.up||r.keep)}
   else{const o=S.offers(m),x=o[Math.floor(R()*o.length)];const q=tk(x[2]===''?'story':x[2],x[3],S.momLv(m),R()*1e9);const r=S.momentDone(m,x,q,m._t.k==='story'?m._t.ch:null);clock+=T.act;rew(r.up)}
   const f=S.forSale(m).filter(id=>S.price(m,id)<=m.cr*st.shop);if(f.length&&R()<st.buy){S.buy(m,f[Math.floor(R()*f.length)],0);clock+=T.shop;rew(1)}}
  if(m.hr>=12)break;if(S.isFest(m)){const F=S.festNow(m);const q=tk(F[1],F[2],Math.min(4,Math.floor(m.day/3)),R()*1e9);S.festDone(m,q);clock+=T.read*2;rew(1)}else{S.supper(m);clock+=6}const o=S.offers(m),x=o[0];const q=tk(x[2],x[3],S.momLv(m),R()*1e9);S.momentDone(m,x,q,m._t.k==='story'?m._t.ch:null,1);S.bedDone(m);clock+=T.eve-6;S.nextDay(m);days.push([(clock-d0)/60,m.hr-h0,m.cr])}
 return {m,min:clock/60,wait:wait/60,wbig:wbig/60,day:m.day,bad,days,st:starsum/nt}};
const avg=(a,f)=>a.reduce((x,y)=>x+f(y),0)/a.length;
const P={careless:[.3,{use:.3,nb:.25,work:.1,shop:.95,buy:.6}],average:[.6,{use:.6,nb:.6,work:.35,shop:.6,buy:.45,plan:1}],skilled:[.93,{use:.9,nb:.9,work:.6,shop:.35,buy:.35,plan:1}],'homebody':[.6,{use:.8,nb:.8,work:0,shop:.95,buy:.8}],'worker':[.6,{use:.2,nb:.1,work:.9,shop:.3,buy:.2,spec:1}]};
for(const k in P){const r=[];for(let i=0;i<G;i++)r.push(run(i+1,...P[k]));const end=r.filter(x=>x.m.hr>=12).length;console.log(k.padEnd(9),`end ${end}/${G} min ${avg(r,x=>x.min).toFixed(0)} (${Math.min(...r.map(x=>x.min)).toFixed(0)}-${Math.max(...r.map(x=>x.min)).toFixed(0)}) days ${avg(r,x=>x.day).toFixed(1)} min/day ${avg(r,x=>avg(x.days,d=>d[0])).toFixed(1)} stars ${avg(r,x=>x.st).toFixed(2)} items ${avg(r,x=>Object.keys(x.m.own).length).toFixed(0)} keeps ${avg(r,x=>x.m.keeps.length).toFixed(1)} mom ${avg(r,x=>x.m.kid.mom).toFixed(0)} visits ${avg(r,x=>x.m.st.visits).toFixed(0)} wait ${avg(r,x=>x.wait).toFixed(1)} big ${avg(r,x=>x.wbig).toFixed(1)} cr ${avg(r,x=>x.m.cr).toFixed(0)} stuck ${avg(r,x=>x.bad)}`,'ranks',S.JK.map(j=>avg(r,x=>S.rank(x.m,j)).toFixed(1)).join(' '));if(process.argv[3])console.log(r[0].days.map(d=>d[1]+':'+d[2]).join(' '))}
