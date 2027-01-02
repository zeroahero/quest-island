// Exit, Pursued by a Rook: what the feed needs to know (see shared/page.js).
let kept=null,night=0,wait=0,chosen=null,over=0;const NIGHTS=[2,7,12,19,6,13,20,11,24,23,26,31];
Page.own({save:keep,button:'#snd',muted,mute:()=>setMute(!meta.mute),still:()=>true,rest:()=>mode==='menu'?100:0,tell:told,
 // the troupe plays short scenes by itself: somebody steps forward, the squares light up, and they go. The curtain falls between two scenes
 show:{
  start(){kept={meta,P,mode};const m=fresh();m.mute=meta.mute;m.dress=meta.dress;m.hat=meta.hat;m.have=CAST.slice();m.open=SHOW.length-1;m.seen.bench=1;meta=m;$('card').hidden=true;end_=null;night=0;drape=drapeTo=0;this.next(1)},
  next(quiet){const i=NIGHTS[night++%NIGHTS.length];begin(i,{quiet});/* the rivals make more mistakes, so a scene is won in a few moves */P.ease=5;chosen=null;over=0;wait=now+.5},
  step(){idle=now;hand=null;wantGuide=0;
   if(mode!=='play'||!P){sheetOff();drape=1;this.next();return}
   if(over||P.backs>1||P.mine>16&&busy<now){if(!over){over=1;drapeTo=1;seq++;tw=[];busy=1e12}if(drape>.97)this.next();return}
   if(P.over){if(after!==null&&now>after-.4){after=1e12;over=1;drapeTo=1}return}
   if(busy>now||P.s.t<0||!T||!T.done||!T.L.length){wait=now+.3;chosen=null;return}
   if(now<wait)return;if(chosen){const m=chosen;chosen=null;act(m);return}
   const o=P.sc.b?bestMove():pick(P.s,T,'critic',P.r,0,P.seen);if(!o)return;shutBench();choose(o.m>>6&63);chosen=o.m;wait=now+.6},
  // everybody is back at the scene where they were. For somebody new that is the first rehearsal
  end(){const k=kept;kept=null;chosen=null;over=0;meta=k.meta;dark=darkTo=flash=shake=clap_=0;spot=null;wantGuide=0;drape=drapeTo=0;$('say').hidden=true;
   if(k.mode==='end'){startEnd();drape=0;return}begin(k.P.idx,{keep:k.P,quiet:1});idle=now-.6}
 }});
