// After You, Duck: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
let kept=null;
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true,
 rest:()=>page?48:0,
 tell:told,
 // it rests behind the next bird, waits for the third feather, and flings itself past
 show:{
  start(){kept=D;D=fresh();D.trio=['pip','bertha','fenn'];D.did={hold:1,slide:1};lift(0)},
  step(){if(scene!=='fly'||!S||S.end||S.over){lift(0);return}frozen=false;const p=S.B[0],q=S.B.filter(o=>o.i&&o.m!=='off'&&!o.fin&&o.y>p.y+12&&o.y<p.y+260).sort((a,b)=>a.y-b.y)[0],full=p.ch>=1,x=q&&!full?softX(q,q.x<p.x?1:-1,GAP,p.lean||0):jetX(S.C,p.y+70),d=x-p.tx;
   if(Math.abs(d)>4&&!(p.sh>.5&&!full)){dx+=clamp(d,-9,9);steerT=.13}if(full||q&&q.y-p.y>70&&p.sh<.5&&p.br>.3)keys[' ']=1;else delete keys[' ']},
  // somebody new flies on from here, with everything at nothing. Anybody else is back where they were
  end(){const first=!kept.at&&!kept.res&&!kept.snap&&!kept.total,here=scene==='fly'&&S&&!S.end&&!S.over;letGo();D=kept;kept=null;fx=[];
   if(first&&here){for(const k in S.st)if(typeof S.st[k]==='number')S.st[k]=0;D.seed++;return}
   if(D.snap)lift(D.snap.j,D.snap);else if(D.res||D.at){atPond(clamp(D.res?D.res.j:D.at-1,0,47));D.res?showResult():showNext()}else lift(0)}
 }
});
