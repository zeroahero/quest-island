// Heating Included: what the feed needs to know (see shared/page.js).
// kept: their own book while the game plays itself. rest: a breath between two puffs, in twentieths of a second
let kept=null,rest=0;
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // an evening in the front house: he warms whoever is coldest, lets go in the gold, and spends the big breath on everybody
 show:{
  start(){kept=B;this.again()},
  again(){B=fresh();Object.assign(B,{mute:kept.mute,n:1,cand:[2],seed:Math.floor(Math.random()*1e6)+1,seen:{puff:9,gold:9,shut:9,pet:9,soot:9,moth:9,grand:9}});panel=null;card.hidden=true;card.replaceChildren();fin=null;still=false;rest=3;newNight();shownG=grown(B);S.phase='play';S.pow=4;S.mothT=5;for(const q of S.who)if(q.at>0)q.at*=.3},
  step(){if(panel||mode!=='play'||S.phase==='done'&&doneT>1.1){this.again();return}
   still=false;idle=0;/* nobody is asked to tap anything yet */pops=pops.filter(p=>p.s!=='Tap him!');if(S.phase!=='play')return;
   if(S.on>=0){const q=S.rooms[S.on].who;if(!q||S.full||pred(S)>=mid(q)-1.2){release(S);rest=9;events()}return}
   if(rest-->0)return;rest=8;
   if(S.moth&&S.moth.t>1.2){snap(S);events();return}
   if(S.pow>=POW&&S.who.filter(q=>q.state==='home'&&S.rooms[q.room].T<mid(q)-8).length>1){grand(S);rest=24;events();return}
   const o=S.rooms.filter(o=>o.who&&o.who.state==='home'&&!S.balls.some(b=>b.r===o.r)&&mid(o.who)-o.T-o.add>14.5).sort((a,b)=>a.T-b.T)[0];
   if(o&&S.breath>34)hold(o.r);else rest=2},
  // somebody new: the first evening begins in the same house, with whoever was already home. Anybody else is back where they were
  end(){const home=S.who.filter(q=>q.in).map(q=>q.id),same=S.fl;B=kept;kept=null;panel=null;card.hidden=true;card.replaceChildren();fin=null;F=null;mode='play';still=false;idle=0;doneT=0;acc=0;parts=[];pops=[];coins=[];zaps=[];D.fill=0;S=evening(B);
   if(!B.n&&!B.tries&&!B.due&&!B.house&&!B.end){for(const q of S.who)if(!q.in&&home.includes(q.id)){q.at=0;enter(S,q)}S.ev.length=0;if(S.fl!==same)layout();return}
   shownG=grown(B);layout();if(B.due)onward()}
 }
});
