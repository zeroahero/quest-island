// Moon crumbs: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,plan=null,tour=0,idle=0;const PLACES=[0,3,1,8,6,2,4],woke=wake;
Page.own({
 save,
 button:'#mute',
 muted:()=>M.mute,
 still:()=>scene==='home'||paused||!$('sheet').hidden||!$('card').hidden,
 quick:true, // it is played to a beat
 rest:()=>scene==='run'&&paused?100:!$('sheet').hidden?48:0,
 tell:()=>`The moon is level ${M.moon.lv}. ${Object.keys(M.lings).length} moonlings found. ${scene==='run'?'They are out gathering crumbs.':'They are at home with the moon.'}${M.pal?' '+palSay()+', and comes along.':''}${M.wish?' The moon wishes for '+wishSay()+'.':''}`,
 // it topples spires in rows, fills its satchel, dodges home, feeds the moon, and goes somewhere new
 show:{
  start(){kept={M,scene,queue:cur?[cur,...queue]:queue,owed};const m=newMeta();m.mute=M.mute;m.stats.runs=9;for(const k of RIDS)m.stats.fox[k]=1;m.lings={'0-1':{s:2,tr:1}};m.pal='0-1';m.moon.lv=8;m.moon.foods=[0,0,1,2,0,3];m.seenTr=255;m.up.topple=3;m.up.satchel=2;m.evIn=6;
   M=m;while(M.goals.length<3)newGoal(M);M.wish={k:'b',v:0};wake=()=>{};hideCard();fin=null;queue=[];cur=null;owed=0;herd=[];plan=null;tour=0;this.trip();const f=wipeTo;wipeTo=null;wipe=0;f();bannerT=0},
  trip(){const z=PLACES[tour++%PLACES.length];M.zone=z;M.sel=z;M.up.might=Math.round(z*6.2+2);go(z,'grove')},
  step(){bannerT=0;if(wipe>0)return;
   if(scene==='home'){ptr=null;queue=queue.filter(q=>q.k==='feed');if(cur&&cur.k!=='feed')next();if(cur)idle=0;else if(++idle>14){idle=0;this.trip()}return}
   const p=R.p,go=(a,b)=>{ptr={id:-1,mv:true,x0:0,y0:0,x:a*34,y:b*34,tx:p.x,hx:[]}};
   if(R.mode==='grove'){
    const to=(X,Y,own)=>{let a=X-p.x,b=Y-p.y,d=Math.hypot(a,b);if(d<5){go(0,0);return true}a/=d;b/=d;let c=a,e=b;
     for(const s of R.sp){if(s.st!=='up'||s===own&&d<70)continue;const u=s.x-p.x,v=s.y-p.y,al=u*a+v*b,pe=u*b-v*a;if(al>0&&al<Math.min(d+20,90)&&abs(pe)<s.r+20){const w=(pe>0?-1:1)*1.5;c+=b*w;e-=a*w}}
     d=Math.hypot(c,e);go(c/d,e/d)};
    const full=R.carry.length>=cap(M),near=R.items.filter(c=>c.no<=0&&c.y>R.fogY+40).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    if(R.t>17&&!near||full||R.t>24){to(clamp(p.x,60,340),T.QH+40);return}
    if(near&&!R.sp.some(s=>s.st==='fall')){plan=null;to(near.x,near.y);return}
    if(!plan||plan.R!==R||plan.s.st!=='up'||plan.s.sunk>0){plan=null;let best=-1e9;const X0=p.x,Y0=p.y;for(const s of R.sp){if(s.st!=='up'||s.sunk>0)continue;for(let i=0;i<8;i++){const a=i*TAU/8,X=s.x+cos(a)*(s.r+20),Y=s.y+sin(a)*(s.r+20);if(X<30||X>370||Y<60||R.sp.some(o=>o!==s&&o.st==='up'&&Math.hypot(o.x-X,o.y-Y)<o.r+22))continue;p.x=X;p.y=Y;const v=foresee(M,R,s).down.length*110-Math.hypot(X-X0,Y-Y0)-(s.sz?60:0);if(v>best){best=v;plan={R,s,X,Y,n:0}}}}p.x=X0;p.y=Y0}
    if(!plan){to(clamp(p.x,60,340),T.QH+40);return}
    const g=R.ring,there=plan.hit||++plan.n>70||to(plan.X,plan.Y,plan.s);if(!there)return;
    if(!R.target){if(plan.hit||plan.n>110)plan=null;else to(plan.s.x,plan.s.y,plan.s);return}plan.hit=1;go(0,0);if(g.t-g.per-T.late>-.045)want.strike=true}
   else if(R.mode==='road'){
    let best=p.x,low=1e9;for(let X=44;X<=356;X+=12){let c=abs(X-p.x)*.12+abs(X-200)*.02;for(const o of R.road){const d=o.y-p.y;if(o.k==='ollo'){if(o.st==='tell'||o.st==='charge')c+=abs(o.x-X)<62?80:0;continue}if(d<-10||d>270)continue;const u=abs((o.x||0)-X),k=1-d/400;if(o.k==='shard'){if(u<26)c-=14*k}else if(o.k==='log'){if(u<o.w+22)c+=14*k}else if(['wave','gust','ice'].includes(o.k));else if(o.st==='trip'||o.st==='sad'||o.st==='smug');else if(u<(o.r||22)+30)c+=70*k}if(c<low){low=c;best=X}}
    go(0,0);ptr.tx=best;
    if(p.hop<=0&&R.road.some(o=>{const d=o.y-p.y,u=abs((o.x||0)-p.x);return d>22&&d<64&&(o.k==='log'?u<o.w+16:o.k==='bram'?u<80:o.k==='twins'?1:['rock','roller','vent','snare','pip','honey','wave'].includes(o.k)&&u<(o.r||24)+16)}))want.hop=true}},
  // somebody new goes on among these spires, and the fog waits for their first touch. Anybody else is at home with the moon
  end(){const k=kept;kept=null;plan=null;wake=woke;M=k.M;ptr=null;want={};pend=null;wipe=0;wipeTo=null;queue=[];cur=null;herd=[];ready={};bub=[];floats.length=0;endT=0;endRes=null;stop=0;bannerT=0;hideCard();hint('');shown=M.sh;moonShow={lv:M.moon.lv,xp:M.moon.xp};owed=k.owed;$('dock').hidden=true;
   if(M.stats.runs===0){const up=R&&scene==='run'&&R.z===0&&R.mode==='grove'&&R.p.y>300?R.sp.filter(s=>s.st==='up'):[];if(up.length<6){go(0,'grove');const f=wipeTo;wipeTo=null;wipe=1.01;f();return}
    const p=R.p;Object.assign(R,{tut:true,begun:false,t:0,fogT:T.fogWait+17,fogY:-90,carry:[],items:[],qr:[],road:[],mets:[],event:null,stray:null,strayGot:false,combo:0,combos:0,chips:0,bumps:0,fooled:0,seen:null,target:null,holdT:0,shield:0,floatBack:0,prick:0});
    up.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).forEach((s,i)=>{s.shell=s.burn=0;s.q='';s.max=s.hp=i<2&&!s.sz?4.5:T.hpBase*[1,2.3,6.5][s.sz]});buildRoad(M,R);return}
   R=null;scene='home';keyM=1;yard=cam=0;$('fog').hidden=true;$('moonbar').hidden=false;queue=k.queue;if(queue.length)next();else dock()}
 }
});
