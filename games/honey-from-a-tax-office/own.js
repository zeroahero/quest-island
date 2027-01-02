// Honey from a Tax Office: what the feed needs to know (see shared/page.js).
// kept: their own book while the game plays itself. goal: the thing the bees are on their way to, seen: where they have been on this trip
let kept=null,goal=-1,seen=[];
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // holds, sideways slides and taps only: a flick up or down changes games at any moment
 tell:told,
 // a quiet day in Doorbell Row: the swarm goes where it hums best, keeps clear of the wasp and brings each full load home, and the street takes on its colours
 show:{
  start(){kept=B;B=fresh();Object.assign(B,{mute:kept.mute,seed:Math.floor(Math.random()*1e6)+1,d:1,days:3,bees:['maud','fern','olive','ziggy'],lead:['maud','fern'],hints:{go:1,full:1,comb:1}});goal=-1;seen=[];cardT=null;for(const k in THINGS)B.hints['m'+k]=1;newDay()},
  step(){if(UI||!D||D.dusk||D.t>D.len*.84){B=kept;this.start();return}
   frozen=false;hintT=0;cardT=null;const P=D.wasp,bad=i=>!!P&&P.st<3&&(P.i===i&&P.st<2||P.to===i&&P.st>0&&P.tm<1.4),full=D.n>=D.cap*.95||D.n>D.cap*.5&&seen.length>3;
   if(full||goal<0&&D.n>0&&!D.hold){D.hold=false;goal=-1;seen=[];return}
   const t=goal<0?null:D.things[goal];if(t&&!bad(goal)&&(D.at!==goal||D.stay<1.7||t.st===2)){D.hold=true;D.tx=t.x;return}
   let best=-9;const was=goal;D.things.forEach((o,i)=>{if(!o.on||i===was||bad(i))return;const v=(o.st===2?1.6:o.st===1?1.3:o.st===3?-.6:0)-Math.abs(o.x-D.x)/420-(seen.includes(i)?1.2:0);if(v>best){best=v;goal=i}});
   if(goal!==was){seen.push(goal);D.hold=true;D.tx=D.things[goal].x}},
  // somebody new: the first morning begins in the same street, and the bees on the picture fly home. Anybody else is back where they were
  end(){B=kept;kept=null;say=cardT=null;bits=[];pops=[];hintT=0;const o=D;
   if(!B.days&&B.at==='fly'&&o&&!UI){D=start(B);D.x=o.x;D.v=o.v;D.x0=o.x0;D.x1=o.x1;D.things.forEach((t,i)=>{t.lit=o.things[i].lit;t.was=o.things[i].was});bees.length=Math.min(bees.length,D.nb);bees.forEach((b,i)=>{b.id=B.lead[i]||null});people.length=Math.min(people.length,1);frozen=false;return}
   D=null;UI=null;if(B.at==='comb')endDay();else if(B.at==='rest')next([]);else newDay()}
 }
});
