let aside=null,turnN=0,mine=null;const NIGHTS=[0,3,2,4,16,1,12];
// Fifty Birds, Forty-Nine Chairs: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps and holds: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // one evening after the other, with short tunes. It feints, dawdles in the spotlight and near a good chair, and sits down in time
 show:{
  start(){aside=B;B=fresh();B.mute=aside.mute;B.open=29;for(const k of ['sit','hold','lean','light','glass','door','cheer'])B.seen[k]=1;for(const k of PK)B.ph[k]=[0,'sparrow','none'];for(let i=0;i<30;i++)B.dare[i]=1;turnN=0;this.next()},
  next(){begin(NIGHTS[turnN++%NIGHTS.length]);mine={r:-1,f:0,t:0};strike()},
  // the best chair: near, and nobody quicker on the way to it
  chair(){const me=S.birds[0];let m=null;for(const c of S.chairs)if(free(c)&&!c.up){const d=cd(me,c)/me.spd;let s=d+(c.i===S.cat?.5:0)+(c.k==='hop'||c.k==='sulk'?.6:0)-(c.k==='gold'||c.k==='gift'?.12:0);
    for(const o of S.birds)if(o.i&&!o.out&&cd(o,c)/o.spd<d)s+=o.st==='run'&&o.to===c.i?.6:S.ph==='stop'&&o.st==='stand'?.06:.02;if(!m||s<m.s)m={s,i:c.i}}return m},
  step(){if(fin||panel||S.fin)return this.next();if(waiting)strike();const me=S.birds[0],b=S.brk;
   if(S.ph==='sat'){if(S.pt>1.3&&(S.r>=S.e.s.length-1||alive(S).length<2||me.out&&!chance(S)))this.next();return}
   if(mine.r!==S.r){mine={r:S.r,f:0,t:0};const n=Math.min(S.phr,/light|turn|cat|waiter/.test(S.num)?2:1);S.phr=n;S.len=n*8*S.beat;S.teases.length=n-1}
   if(S.ph==='walk'){const left=S.len-S.pt;if(!mine.f&&S.r%2===0&&S.pt>1&&left>1.4){mine.f=1;let m=null;for(const c of S.chairs)if(cd(me,c)>40){const n=S.birds.filter(o=>o.i&&!o.out&&cd(o,c)<80).length;if(!m||n>m.n)m={n,i:c.i}}if(m)act(S,'chair',m.i)}
    const c=left<1.5&&this.chair();act(S,'hold',S.sp&&!S.sp.gone&&!S.swing&&S.sp.on||c&&c.s<.45)}
   else if(S.ph==='stop'){if(me.out||me.st==='sit'||S.pt<.18)return;const t=S.chairs[me.to];if(t&&free(t)&&S.t-mine.t<.35)return;const c=this.chair();if(c){mine.t=S.t;if(c.i!==me.to)act(S,'chair',c.i)}}
   else if(S.ph==='break'&&b&&!b.done){if(b.k==='door'){if(wingAt(b)>WING+.12)breakTap(0,0)}else if(b.k==='glass'){if(S.pt>1&&Math.abs(b.pos-.5)<.05)breakTap(0,0)}
    else if(b.k==='cups'){if(S.pt>b.t0+b.moves.length*b.step+.35){const q=breakXY();breakTap(W/2+(Math.round(cupAt(b,b.cake,S.pt)[0])-1)*q.gap,q.y)}}
    else{const f=b.it.find(f=>!f.s&&S.pt>f.t+.45&&S.pt<f.t+1.4);if(f)breakTap(X(f.x),Y(f.y)-8)}}},
  // the band strikes up at once: the first evening for somebody new, and where they were for anybody else
  end(){B=aside;aside=mine=null;begin(B.run?B.run.ev:B.end?shuffled():Math.min(29,B.open),B.run);strike();wake()}
 }
});
