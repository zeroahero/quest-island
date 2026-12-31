import {readFileSync} from 'node:fs';
export const load=()=>{const h=readFileSync(new URL('../game/index.html',import.meta.url),'utf8'),s=h.slice(h.indexOf('/* SIM'),h.indexOf('/* END SIM'));return new Function(s+';return {fresh,newDay,decide,inspect,mood,feel,swap,place,build,setKind,spaceCost,can,KINDS,K,kindOpen,storyReady,tell,evening,nightDone,sleepNow,answerMail,inspect2,jobPay,ends,met,PEOPLE,P,LOCKS,lockCheck,CU,isF,repair,newJob,jobStep,JB,jobQ,newNight,nightStep,nightQ,likes,gives,minds,newStreet,setPost,letGo,knock,RARE,FAKES,rng,MAIL,TRINK,HELP}')()};
export const total=(S,m)=>m.rooms.reduce((a,r,i)=>a+(r.who&&!S.isF(r.who)?S.mood(m,i):0),0);
export const arrange=(S,m,tries)=>{for(let b=m.bench.length-1;b>=0;b--){const f=m.rooms.findIndex(r=>!r.who);if(f>=0)S.place(m,-b-1,f)}let mv=0;for(let t=0;t<tries;t++){let best=0,bp=null;const T=total(S,m);for(let a=0;a<m.rooms.length;a++)if(m.rooms[a].who)for(let b=0;b<m.rooms.length;b++)if(a!==b){const d=total(S,S.swap(m,a,b))-T;if(d>best){best=d;bp=[a,b]}}if(!bp)break;S.place(m,...bp);mv++}return mv};
export const play=(S,seed,kind,log)=>{const R=S.rng(seed),m=S.fresh(seed),sk={careless:.35,average:.75,skilled:.96}[kind],tr={careless:0,average:2,skilled:6}[kind];let sec=0,dry=0,maxdry=0;const rw=()=>{maxdry=Math.max(maxdry,dry);dry=0},T=s=>{sec+=s;dry+=s};
 while(m.locks<5&&m.day<120){S.newDay(m);T(4);while(m.knocks.length){const k=m.knocks[0],right=R()<sk;if(k.fake&&right)for(const o of k.odd)S.inspect(m,k,o);T(kind==='skilled'?11:16);S.decide(m,right?!k.fake:R()<.6);rw()}
  if(m.visit==='insp'){arrange(S,m,tr);S.inspect2(m);T(12)}else if(m.visit==='flood'){m.flood=1;m.visit='';T(25)}
  for(const j of m.jobs.slice()){if(kind==='careless'&&R()<.3)continue;S.jobPay(m,j,R()<sk?3:R()<.6?2:1);T(12);rw()}
  if(m.mail){S.answerMail(m,R()<.5?1:0);T(12)}
  for(const id of Object.keys(m.L))if(S.storyReady(m,id)){S.tell(m,id,R()<.5?0:1);T(13);rw()}
  /* spend */
  for(let g=0;g<6;g++){const c=S.spaceCost(m);if(c&&S.can(m,c)&&m.rooms.filter(r=>!r.who).length-m.bench.length<2){S.build(m);T(6);rw();continue}
   if(kind!=='careless'||R()<.5){let best=null;const base=total(S,m);if(c&&m.rooms.length<9&&R()<.6)break;for(let s=0;s<m.rooms.length;s++)if(m.rooms[s].who&&m.rooms[s].k==='bare')for(const [i,K] of S.KINDS.entries())if(i&&S.kindOpen(m,i)&&S.can(m,K.cost)){const o=JSON.parse(JSON.stringify(m));o.rooms[s].k=K.id;const d=total(S,o)-base;if(d>0&&(!best||d>best[0]))best=[d,s,K.id]}if(best){S.setKind(m,best[1],best[2]);T(9);rw();continue}}break}
  T(arrange(S,m,tr)*6);const e=S.evening(m);T(9);rw();if(m.night){const q=R()<sk?3:2;S.nightDone(m,q);T(16)}else S.sleepNow(m);S.repair(JSON.parse(JSON.stringify(m)));
  if(log)console.log(m.day,'rooms',m.rooms.length,'met',S.met(m),'bench',m.bench.length,'ends',S.ends(m),'lk',m.lk.join(''),JSON.stringify(m.res),'mood',(total(S,m)/Math.max(1,m.rooms.filter(r=>r.who).length)).toFixed(2),'min',(sec/60).toFixed(1))}
 return{m,min:sec/60,maxdry}};
if(process.argv[1].endsWith('sim.mjs')){const S=load();if(process.argv[2]==='log')play(S,5,process.argv[3]||'average',1);else for(const k of ['careless','average','skilled']){const r=[];for(let i=1;i<=60;i++)r.push(play(S,i*977,k));const a=r.map(x=>x.min).sort((x,y)=>x-y);console.log(k,'min',a[0].toFixed(0),a[30].toFixed(0),a[59].toFixed(0),'days',Math.min(...r.map(x=>x.m.day)),Math.max(...r.map(x=>x.m.day)),'lost',r.filter(x=>x.m.locks<5).length,'dry s',Math.max(...r.map(x=>x.maxdry)).toFixed(0),'met',(r.reduce((s,x)=>s+S.met(x.m),0)/60).toFixed(0),'fakes',(r.reduce((s,x)=>s+Object.values(x.m.fk).filter(v=>v).length,0)/60).toFixed(1))}
 /* small jobs by a rough hand */
 const R=S.rng(4);for(const k of ['pump','nail','saw','drops','fuse','roll','tune','dust'])for(const [nm,sl] of [['bad',1],['good',.15]]){let q=[],tt=0;for(let i=0;i<30;i++){const t=S.newJob(k,.4,i+1);let g=0;const J=S.JB[k];let st={};while(!t.done&&g++<6000){S.jobStep(t,1/60);const e=(R()-.5)*sl;
  if(k==='pump'){if(!t.wait){if(!t.on&&!st.a){J.down(t);st.a=1}if(t.on&&t.lv>t.goal[t.p]+e*.4-.01){J.up(t);st.a=0}if(!t.on)st.a=0}}
  else if(k==='nail'){if(Math.abs(Math.cos(t.a))<.1+Math.abs(e)*1.4&&t.hit<=0)J.down(t)}
  else if(k==='saw'){if(!t.on){J.down(t,180);st.x=180;st.d=1}const L=110*(1-Math.abs(e)*1.2);st.x+=st.d*9;if(st.x>180+L){st.x=180+L;st.d=-1}if(st.x<180-L){st.x=180-L;st.d=1}J.move(t,st.x)}
  else if(k==='drops'){if(!t.on){J.down(t,180);st.x=180}const d=t.d.filter(d=>d.w<=0)[0]||t.d[0];if(d){const dx=S.CU&&Math.max(-7,Math.min(7,(d.x-t.x)/1.25));if(R()>sl*.55){st.x+=dx;J.move(t,st.x)}}}
  else if(k==='fuse'){if(t.show>=t.seq.length&&t.tm<=0&&g%22===0)J.down(t,(R()<sl*.15?Math.floor(R()*4):t.seq[t.at])*80+50,0)}
  else if(k==='roll'){if(!t.on){J.down(t,30);st.x=30;st.d=1}st.x+=st.d*(sl>.5?48:9);J.move(t,st.x);if(t.x>=330)st.d=-1;if(t.x<=30)st.d=1}
  else if(k==='tune'){if(!t.on){J.down(t,180);st.x=180}if(t.p<t.n){st.x+=Math.max(-3,Math.min(3,(t.goal[t.p]-t.x)*.1))+e*3;J.move(t,st.x)}}
  else if(k==='dust'){t.s.forEach((s,i)=>{if(s.k==='bun'&&s.u<s.u0-.4-R()*sl*3||(s.k==='cat'&&R()<sl*.01))J.down(t,(i%3)*120+60,i>2?250:90)})}
  t.ev.length=0}q.push(S.jobQ(t));tt+=t.T;if(!t.done)console.log('NEVER ENDED',k)}console.log(k,nm,'stars',(q.reduce((a,b)=>a+b)/30).toFixed(2),'s',(tt/30).toFixed(1))}
 {let q=0,n=0;for(let i=0;i<40;i++){const m=play(S,i+5,'average').m;m.night={t:'walk',who:m.rooms.find(r=>r.who).who};const w=S.newNight(m,i);let g=0,p=0;while(!w.done&&g++<9000){/* follow the prints */const pr=w.prints;let tx=w.at.x;w.lamp+=Math.max(-4,Math.min(4,tx-w.lamp));S.nightStep(w,1/60)}q+=w.T;n++;if(!w.done)console.log('night stuck')}console.log('night s',(q/n).toFixed(1))}
}
