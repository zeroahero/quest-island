// Whoever Yawns First: what the feed needs to know (see shared/page.js).
let kept=null,evening=0,move=null;
// who sits where while it plays itself. The first is the porch, where somebody new begins
const EVENINGS=[[0,['may','doz','even']],[1,['bark','fig','glib']],[3,['loud','dit','like']],[6,['cop','halv','why']],[2,['hypo','doz','fig']],[5,['vap','pul','may']]];
const sitDown=()=>{const [h,f]=EVENINGS[evening++%EVENINGS.length];begin(-2,{h,f,e:[1,2,1]},{ideas:['word','rhy'],walk:['olive','flute','laurel','goat'],lv:9});s.bt=.35;s.leaf=18;s.pt=2.5;fx.dare=0;fx.overT=undefined;fx.last=0;move=null};
Page.own({save,button:'#snd',muted:()=>mute,mute:()=>$('snd').click(),still:()=>true,rest:()=>panel?48:0,back:()=>{if(s)hang()},tell:told,
 // it picks somebody, answers at the last moment, now and then holds and bends it, and lets a Great Yawn go as soon as the wreath is full
 show:{
  start(){kept=D;s=null;D=fresh();D.seen={slide:1,hold:1,great:1,pass:1};held=false;evening=0;sitDown()},
  step(){if(mode!=='play'||!s||panel||!$('card').hidden||s.ph==='over'&&!(fx.overT>.25)){sitDown();return}held=false;if(s.ph!=='play')return;
   const h=s.y.find(y=>y.st==='held');if(h){if(!move||h.ht>=move.hold){release(s);events();move=null}return}
   const y=coming(s);if(!y)return;const W=windowOf(s,y),r=y.D-y.u;
   if(!move){const a=others(s,0),full=s.leaf>=LEAVES-3,to=!full&&awake(s,PASS)&&Math.abs(s.px)<.9?PASS:a[Math.floor(Math.random()*a.length)],q=Math.random();move={hold:full?.5:q<.3?.34:0,at:q>.8?.8:.4};if(to!==undefined&&to!==s.aim)aimAt(s,to)}
   if(r<=Math.max(W*move.at,.03)){press(s);events()}},
  // back to where it was, as when the game opens. Somebody new gets the very first debate, in the same hall
  end(){D=kept;kept=null;s=null;held=false;gest=null;acc=0;fx.owl=fx.fall=null;fx.overT=undefined;fx.last=0;fx.dare=0;shake=0;
   if(D.on==='c'&&D.midc)goCrowd(D.midc.hall);else if(D.on==='s'&&D.ev)goEv();else if(D.mid)go(D.mid.i);else goNext();if(D.n>0)held=true;
   if(D.offer&&mode==='play'){fx.owed=true;fx.rows=[];fx.ols=null;fx.oil=0;fx.line='You had one to choose.';finishRe()}}
 }});
