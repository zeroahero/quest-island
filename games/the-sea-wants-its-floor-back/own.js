// The Sea Wants Its Floor Back: what the feed needs to know (see shared/page.js).
let kept=null,turn0=0,homeward=false,ride=false,most=5;
// short tides that begin in the middle of things. n: how far the sea is out, x: where you are, T: when it turns, has: in your arms
// ride: stay until the wave comes, and go home on it
const TIDES=[
 {n:2,x:150,T:8.5,hat:'boater'},
 {n:5,x:4*SL+560,T:3.2,hat:'rain',has:['plank'],ride:1},
 {n:2,x:120,T:9,kind:'fish',hat:'cap'},
 {n:1,x:560,T:12.5,hat:'top',big:1},
 {n:3,x:2*SL+160,T:3.6,kind:'night',hat:'star',has:['tub'],ride:1},
 {n:2,x:SL-200,T:6.5,kind:'ice',hat:'bow'}];
const clear=()=>{panel=null;card.style.display='none';card.textContent='';liftTo=liftY=0;parts=[];pops=[];P=null;still=false;cardIn=0;news=null;record=0;hint=null;hintA=0;shake=0;sway=swayV=0;drain=9;gotN=0;acc=0;waitT=0;for(const k in held)delete held[k]};
const tide=()=>{const t=TIDES[turn0++%TIDES.length];clear();
 B=mend({...freshBook(),n:t.n,tide:7,p:120+turn0*85,boots:t.big?5:4,straps:t.big?6:4,help:['crab','dog'],shell:1,surf:2,letters:3,stay:0,kind:t.kind||'day',seed:1+Math.floor(Math.random()*1e9),hats:['boater',t.hat],hat:t.hat,fix:t.n>1?[0,1,2].map(i=>({id:'plank',x:SL+260+i*330})):[],
  hints:{slide:1,back:1,put:1,plank:1,lamp:1,refuge:1,tap:1,sail:1},mute:kept.mute});
 shownP=B.p;S=start(B);S.T=t.T;S.me.x=t.x;S.me.stack=(t.has||[]).slice();S.rival=null;homeward=false;ride=!!t.ride;most=t.big?2:5;
 // something lies close by, so that it begins with a find
 const q=S.things.filter(fits).sort((a,b)=>Math.abs(a.x-t.x-200)-Math.abs(b.x-t.x-200))[0];if(q&&!S.masts.includes(q.x))q.x=t.x+130;
 planWarm();go(S);follow(0,1)};
const big=q=>IT[q.id].use==='mark',fits=q=>!q.mine&&!q.h&&q.id!=='hum'&&q.id!=='fish'&&!big(q)&&IT[q.id].w<2.4;
// is there time to fetch it and still be home a little before the wave?
const time=q=>{if(ride)return true;const M=S.me,d=Math.abs(q.x-M.x)/pace(S);M.stack.push(q.id);const v=pace(S);M.stack.pop();return S.t+d+.5+(q.dug?.5:0)+q.x/v<S.T+(S.L-190)/S.V};
const runner=()=>{const M=S.me;if(M.x<=0){S.run=0;return}
 if(!homeward&&!M.act){const g=S.goal&&S.things.find(q=>q.u===S.goal.u);if(g?time(g):false)return;
  const c=S.things.filter(q=>q.x>M.x-30&&(fits(q)&&M.stack.length<most||big(q)&&most===2)&&time(q)).sort((a,b)=>a.x-b.x)[0];
  if(c){S.run=0;S.goal={k:'thing',u:c.u,x:c.x};return}homeward=true}
 if(homeward&&!M.act){S.goal=null;S.run=-1}};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, tap and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // it fetches what it can carry and is home just before the wave, or rides home on it. Then the next tide, somewhere else
 show:{
  start(){kept=B;document.getElementById('snd').style.opacity=0;/* no button until somebody plays */turn0=0;tide()},
  step(){if(panel||S.phase==='wait'||S.phase==='done'&&S.ph>.4){tide();return}still=false;
   if(S.phase==='out')runner();else if(S.phase==='surf'){const F=S.surf,a=F.p+F.v*.45;S.run=Math.abs(a)<.12?0:-Math.sign(a)}else S.run=0},
  // somebody new sets out on the first tide, toward the shell. Anybody else is back on their beach
  end(){B=kept;kept=null;document.getElementById('snd').style.opacity='';clear();shownP=B.p;news=B.news||null;S=start(B);planWarm();
   if(B.tide)next();else{go(S);const h=S.things.find(t=>t.id==='hum');if(h)S.goal={k:'thing',u:h.u,x:h.x}}follow(0,1);liftY=liftTo}
 }
});
