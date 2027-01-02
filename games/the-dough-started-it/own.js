// The Dough Started It: what the feed needs to know (see shared/page.js).
let kept=null;
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // sideways slides, taps and holds only: a flick up or down anywhere changes games at any moment
 rest:()=>page?48:0,
 back:()=>resume(), // it stands still until the next touch
 tell:told,
 // it waits for the swelling, leans away at the last instant, kneads with both hands and throws a heavy one
 show:{
  n:0,plan:null,
  next(){start(this.n++%4);cur.pt=.55;cur.p.heat=this.n>1?30:60;cur.f.T=.9;this.plan=null},
  start(){const n=$('page');kept={B,cur,fin,page,result,again,frozen,nodes:[...n.childNodes],cls:n.className,css:n.style.cssText,overT};cur=null;B=fresh();B.mute=kept.B.mute;B.at=4;B.recn=9;B.got=TRACK.length;
   for(const k of['light','lean','heavy','jab','swing','slam','hug','rattle','puff','knead','hot','bun','bigbun','night'])B.know[k]=1;this.n=0;this.next()},
  step(){const S=cur;if(!S||page||fin||S.ph==='corner'||S.ph==='over'&&overT>1.2){this.next();return}frozen=false;const p=S.p,f=S.f;p.slip=1;/* nothing ever lands on it */if(S.ph!=='fight'||p.act)return;
   if(f.st==='down'){drop(S);if(f.t>1.9)f.t=9;return}if(!canAct(p)||f.st==='rise'){drop(S);return}
   const left=f.T-f.t,tap=s=>{hold(S);letGo(S,s)},free=f.shut===1?-1:f.shut===-1?1:Math.random()<.5?-1:1;
   if(f.st==='wind'){if(f.fake)return;const q=this.plan;if(!q||q.f!==f.side||q.t>f.t)this.plan={f:f.side,t:0,hit:Math.random()<.3};this.plan.t=f.t;
    if(f.k==='rattle'){if(!p.held)hold(S);return}
    if(p.held&&p.ready&&left<.3){letGo(S,f.side);return}
    if(f.k==='hug'||this.plan.hit&&p.breath>20){if(left<.26){drop(S);tap(f.side)}return}
    if(left<.17)lean(S,-f.side||1);return}
   if(f.st==='open'){if(p.held){if(p.ready||left<.14)letGo(S,-f.ks||1);return}
    if(left>.66&&(f.kn>=5||f.kn>1&&left<.95)&&p.breath>20)hold(S);else if(p.breath>9)tap(-f.ks||(Math.random()<.5?-1:1));return}
   if(p.held){if(p.ready&&f.st!=='hit')letGo(S,free);return}
   if(f.st==='idle'&&p.breath>45&&left>.3){if(f.shut!==2&&f.mad<2)tap(free);else if(left>.8&&Math.random()<.2)hold(S)}},
  // somebody new meets the same dough and is shown how. Anybody else finds everything just as the game opened it
  end(){if(cur)drop(cur);ptr=null;kd='';stopT=acc=combo=flashT=shake=0;pops=[];const k=kept,a=A;kept=null;B=k.B;cur=null;
   if(k.cur&&k.cur.first&&!k.page){start(0);A=a;A.lump=null;return}
   cur=k.cur;fin=k.fin;result=k.result;again=k.again;frozen=k.frozen;overT=k.overT;props=[];bits=[];A=newA();curMitt=B.mitt;cloth=B.cloth;HB.f=HB.p=HB.b=1;M.fall=0;layout();if(cur)setCrowd(B,cur);
   shut();page=k.page;if(page){const n=$('page');n.replaceChildren(...k.nodes);n.className=k.cls;n.style.cssText=k.css;n.hidden=false;fit()}}
 }
});
