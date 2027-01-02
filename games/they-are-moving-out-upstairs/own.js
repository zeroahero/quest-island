// They Are Moving Out Upstairs: what the feed needs to know (see shared/page.js).
let kept=null;
const SHOWN=[[4,'parasol'],[12,'tray'],[4,'tray'],[24,'tray'],[28,'tray'],[7,'tray'],[33,'tray']];
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // sideways slides, taps and holds only: a flick up or down anywhere changes games at any moment
 rest:()=>page?48:0,
 back:()=>resume(), // it stands still until the next touch
 tell:told,
 // it catches what breaks, sends heavy things away from the guests, and pushes the mattress to where the piano will land
 show:{
  n:0,
  start(){kept=B;B=blank();B.mute=kept.mute;B.h={slide:1,tap:1,push:1};B.lose=2;B.hab=['arms','feet'];this.n=0;this.evening();
   /* they see it from the middle, not from an empty street */for(let i=0;i<114;i++){if(i%3===0)this.think(cur);step(cur,aim);cur.ev.length=0}},
  evening(){const[i,tool]=SHOWN[this.n++%SHOWN.length];B.tool=tool;begin(i);banners=[];const S=cur,c=S.L/2;S.q=[];S.next=2.2;drop(S,'vase',c+(S.w.x<c?50:-50),{soon:1});S.q.push({t:.35,k:'mattress',x:c-70},{t:1.5,k:'piano',x:c-110},{t:2.6,k:'vase',x:c+90})},
  think(S){const W=S.w,sit=S.g.filter(g=>g.st==='sit'),sp=S.hb.feet?270:225,when=o=>{const b=S.o.find(b=>b.st==='down'&&b.k==='mattress'&&Math.abs(b.x-o.x)<b.w);return Math.max(0,o.y-(b?20:0))/o.v+(o.st==='peek'?o.t:0)+(o.hang>0?o.hang:0)},where=o=>o.path||o.st==='peek'||o.fan?o.tx:clamp(o.x+(o.vx||0)*o.y/o.v,20,S.L-20),
    bed=S.o.find(o=>o.k==='mattress'&&o.st==='down'),falls=S.o.filter(o=>(o.st==='air'||o.st==='peek')&&!(o.up&&(o.home||o.vy>0))&&o.string!==2).map(o=>({o,x:where(o),t:when(o)})),
    heavy=falls.filter(f=>!catchable(f.o.k)&&!K[f.o.k].soft),hurts=f=>sit.some(g=>Math.abs(g.x-f.x)<f.o.w+16),onBed=f=>bed&&Math.abs(bed.x-f.x)<bed.w+f.o.w*.3;let best=null,bs=0;
   const offer=(x,s)=>{if(s>bs){bs=s;best=x}};
   for(const f of falls){const d=Math.abs(f.x-W.x),can=d/sp<f.t+.15;if(catchable(f.o.k)&&can)offer(f.x,90-f.t*12-d*.05+(f.o.k==='fish'?15:0))}
   for(const f of heavy)if(!onBed(f)){const d=Math.abs(f.x-W.x);
    if((S.tool==='tray'||hurts(f)||f.o.wt>1)&&S.cd<f.t-.3&&d/sp<f.t-.25)offer(clamp(f.x+(S.tool==='tray'?0:f.x<S.L/2?-9:9),22,S.L-22),(hurts(f)?112:62)-f.t*11-d*.04);
    if(bed&&f.o.wt>1){const e=f.x-bed.x,s=sgn(e),side=bed.x-s*(bed.w+5),go=Math.abs(W.x-side)*((W.x-side)*s>0?1:.5)/sp+Math.abs(e)/200;if(Math.abs(e)<190&&go<f.t-.2)offer((W.x-bed.x)*s<-20?W.x+s*60:bed.x-s*(bed.w+14),84-Math.abs(e)*.08)}}
   for(const o of S.o)if(o.st==='down'){const d=Math.abs(o.x-W.x);if(o.k==='fish')offer(o.x,80-d*.1);if(o.k==='phone')offer(o.x,60-d*.1);if((o.k==='cat'||o.k==='parrot')&&!o.pat)offer(o.x,24-d*.05)}
   /* use what is carried just before it arrives, or get out from under it */
   for(const f of heavy){const ad=Math.abs(f.o.x-W.x),o=f.o;if(o.st!=='air'||o.vy>=0)continue;const y=o.y-W.y,reach=S.tool==='tray'?42+o.w*.8:30+o.w*.6;if(ad<reach&&!onBed(f)&&S.cd<=0&&W.st==='ok'&&y<(S.tool==='tray'?92:66)+o.v*(S.tool==='tray'?.08:.22)&&y>(S.tool==='tray'?40:60)){use(S);continue}
    const near=Math.abs(f.x-W.x)<o.w+14;if(near&&f.t<.62&&!(S.par>0||S.swing>0)&&(S.cd>f.t-.25||onBed(f))){const l=f.x-o.w-24,r=f.x+o.w+24,a=l<20?r:r>S.L-20?l:W.x<f.x?l:r;offer(a,200-f.t)}}
   if(best==null&&Math.abs(W.x-S.L/2)>90)best=S.L/2;aim=best},
  step(){if(!cur||fin||page||cur.over&&endT>1.1||cur.g.filter(g=>g.st==='sit').length<2){this.evening();return}frozen=false;if(!cur.over)this.think(cur)},
  // somebody new goes on with the same waiter and the same guests, their cups full, on the first evening. Anybody else is back at their own evening
  end(){const S=cur,first=!kept.r&&!kept.fin&&!kept.all&&!kept.lose&&!Object.keys(kept.st).length,here=S&&!S.over&&S.Q.h===0;B=kept;kept=null;P=null;keysDown={};later=[];
   if(B.fin===1)theEnd();else begin(B.r<ROUND.length?B.r:99);
   if(first&&here&&cur.n===S.n){const N=cur,w=S.w;N.w={...N.w,x:clamp(w.x,40,N.L-40),v:w.v,f:w.f};N.g=S.g.map(g=>({...g,st:'sit',d:2,t:0,to:0,hop:0,calm:0}));N.o=S.o.filter(o=>o.st==='down'&&o.k==='cushion');N.q[0].x=N.w.x;N.q[1].x=N.w.x+(N.w.x<N.L-130?90:-90)}
   frozen=false}
 }
});
