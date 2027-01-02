// One Ball of Wool: what the feed needs to know (see shared/page.js).
let kept=null,next=0,goal=null,grabbed=null;
/* the best thing to do with what is in the hand: which patch, and where */
const bestMove=()=>{let b=null;S.hand.o.forEach((it,i)=>{for(let k=0;k<S.c.length;k++){const w=worth(S,it,k);if(!w)continue;const v=w.v+(w.m?30:0)-(w.up||w.over?4:0)-dist(KX(k),KY(k),HX,HY)*.3;if(!b||v>b.v)b={v,i,k}}});return b};
const forget=()=>{undo();later=[];anim={};folkAt={};fly=null;goal=grabbed=null;bestKey='';coinShown=-1;handT=9;bagNew=0;ball.pull=ball.turn=ball.press=0;rings.length=0;for(const k in shy)delete shy[k];sayT=0;$('#say').className='';cache.forEach((_,k)=>{if(k[0]==='g'&&k[1]===',')cache.delete(k)})};
/* a small world with two nights behind it, sewn by the game's own rules */
const sewn=()=>{S=newWorld((Date.now()^Math.random()*1e9)|0,0,{book:[],tools:{tape:1}});
 while(S.night<2){while(S.ph==='day'){pull(S);const b=bestMove();if(b){choose(S,b.i);place(S,b.k)}else tuck(S)}S.ok=1;S.fell=0;S.had=count(S,()=>1);dawn(S)}
 S.ev=[];forget();bg=[];bits=[];dark=0;cam.z=cam.pan=0;next=T+.3};
/* by day: pull, look, sew. By night: shake the moths off, hold what comes loose, and lead the big visitor about */
const knitter=()=>{lastTouch=T;if(S.ph==='day'){S.hold=null;
  if(!S.hand){if(S.night>=7){sewn();return}act({k:'ball'});goal=null;next=T+.8}
  else if(!goal){goal=bestMove();if(!goal){act({k:'tuck'});next=T+.6}else{if(S.hand.s!==goal.i)act({k:'card',i:goal.i});ghost=goal.k;next=T+.55}}
  else{act({k:'slot',s:goal.k});ghost=-1;goal=null;next=T+(S.hand?.4:.85)}}
 else if(S.ph==='dusk'){act({k:'ball'});/* a short and busy night, so that the day comes round again */for(const o of S.plan.o)o.t=S.V?o.t*.6:Math.max(.1,o.t*.42-.4);if(!S.V)S.len=Math.min(S.len,20);next=T+.5}
 else if(S.ph==='night'&&!S.over){const on=f=>f.st!=='off'&&f.st!=='lure',V=S.V;
  if(grabbed){if(S.foes.includes(grabbed)&&on(grabbed))return;grabbed=S.hold=null;next=T+.3;return}
  const m=S.foes.find(f=>on(f)&&(f.k==='moth'&&(f.st==='eat'&&f.t>.25||f.c>=0&&dist(f.x,f.y,KX(f.c),KY(f.c))<1.1)||f.k==='paw'&&f.st==='eat'));if(m){tapFoe(S,m.id);next=T+.3;return}
  const h=S.foes.find(f=>on(f)&&f.t>.6&&(f.k==='thread'||f.k==='drop'&&f.st==='eat'));if(h){grabbed=h;S.hold={x:h.x,y:h.y};return}
  const ks=S.c.map((c,k)=>c?k:-1).filter(k=>k>=0);
  if(V?.k==='aunt'&&V.st==='sit'&&V.t>.45){const a=ks.filter(k=>{const d=dist(KX(k),KY(k),V.x,V.y);return d>=2&&d<4.2}),k=a[Math.random()*a.length|0];if(k!==undefined)tapAt(S,KX(k),KY(k));next=T+.5;return}
  if(V?.k==='unpick'){S.hold=V.st==='calm'?{x:V.x,y:V.y}:null;return}
  const w=V?-1:ks.find(k=>S.c[k].h<maxH(S,S.c[k])&&S.loops>=S.y&&!S.foes.some(f=>f.c===k));if(w>=0){tapAt(S,KX(w),KY(w));next=T+.6}}};
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,rest:()=>panel?100:0,tell:told,
 show:{
  start(){kept={S,D,ending,endStep};D={...D,book:[],know:{}};for(const k of ['moth','paw','burr','drop','thread','gust','bubble','frost',...VIS.map(v=>v&&v.k)])D.know[k]=9;ending=-1;endStep=0;sewn()},
  step(){if(T>=next){knitter();events()}},
  // somebody new: this world comes undone into fluff and their own first square is left in the middle of it. Anybody else is back in theirs
  end(){const k=kept,was=S;kept=null;const first=!k.S.night&&!k.S.sewn&&!k.S.hand&&!k.D.ends&&k.ending<0;S.hold=null;forget();
   if(first){bits=[];for(let i=0;i<was.c.length;i++)if(was.c[i]&&i!==HOME){const p=atK(i);fluff(p[0],p[1],7,groundOf(was.c[i].i),150)}}else{bits=[];cam.z=0}
   S=k.S;D=k.D;ending=k.ending;endStep=k.endStep;cam.pan=0;if(was.y!==S.y)bg=[];if(first){S.p.x=was.p.x;S.p.y=was.p.y}else dark=S.ph==='night'?1:0;lastTouch=T}
 }});
