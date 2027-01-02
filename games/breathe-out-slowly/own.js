let kept=null,turnN=0,job=null;const JOBS=[[0,'beach'],[20,'dune'],[15,'star'],[8,'dune'],[10,'rose'],[21,'beach'],[6,'milk'],[13,'beach'],[12,'bath'],[17,'night']];
// Breathe Out Slowly: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, tap and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // one order after the other: it does what the order's own recipe says, knocks the glass off and looks at what lives in it
 show:{
  start(){kept=B;B=freshBook();B.mute=kept.mute;B.own=SANDS.slice();turnN=0;fin=null;this.next();
   // the first glass has been begun already, so that it is done in a few seconds
   for(let i=0;i<50;i++){this.blow();for(let k=0;k<3;k++)step(G)}G.ev.length=0;askA=1;G.t=0},
  next(){const[n,sand]=JOBS[turnN++%JOBS.length],o=JOBS[turnN%JOBS.length][0];B.sand=sand;last=null;begin(orderOf(n));wait=false;job={i:0,t:0,rest:0};bake1.push([orderOf(o).who,'ask'])},
  go(){job.i++;job.t=G.t},
  blow(){const A=G.aim,ht=heat(G),op=G.o.do[job.i],t=G.t-job.t,turn=w=>spinBy(G,clamp(w-G.w,-.9,.9));G.blow=0;if(ht<.5&&G.dip<=0&&!G.mould)fire(G);if(!op)return finish();const[k,a,b,c]=op;
   if(k==='b'){turn(b);if(G.lung<.06)job.rest=1;else if(G.lung>.5)job.rest=0;if(!job.rest&&ht>.42)G.blow=1;if(G.V>=a*1e3)this.go()}
   else if(k==='r'){turn(b);if(t>a||G.y[N]>=A.L*.99)this.go()}
   else if(k==='j'){turn(c||6);if(!G.jack)tool('jack');else if(t>.5&&judge(G).ex.jack>.98||t>6){tool('jack');this.go()}}
   else if(k==='p'){turn(1);if(!G.pot)tool('pot');else if(G.potY<=A.pot+3){tool('pot');this.go()}}
   else if(k==='k'){turn(7);if(!G.pin)tool('pin');else if(Math.abs(G.tw)>=A.pin*.97){tool('pin');this.go()}}
   else if(k==='h'){turn(1);if(Math.abs(rodY(G)-a)<4){const n=G.hy.length;tool('hand');if(G.hy.length>n)this.go()}}
   else if(k==='d'){tool('dip');this.go()}},
  step(){if(fin||panel||!G||!job)return this.next();idle=0;
   if(G.out){/* the card with the next orders stays away */if(last)last.o={...last.o,last:outT<.6?1:0};if(outT>4.4)this.next();return}
   wait=still=false;this.blow();if(G.out&&last)last.o={...last.o,last:1}},
  // as the game opens: a new glass on the pipe for somebody new, and where they were for anybody else
  end(){B=kept;kept=job=null;G=ORD=last=panel=fin=null;bits=[];shake=flash=0;still=false;P=null;
   if(!B.made)begin(ORDERS[0][0]);else if(B.end&&!B.seen.fin){for(const w in WHO)person(w,'joy');fin={t:0}}else{queue();open('rest')}wake()}
 }
});
