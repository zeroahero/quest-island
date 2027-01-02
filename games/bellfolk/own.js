// Bellfolk and the Hush: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,showN=0,ringT=0;const SHOWN=[[6,['bramble','toast','puddle','fizz']],[24,['gong','finn','joan','ada']],[13,['cobble','auntie','moss','twins']],[36,['kettle','tess','pebblin','mere']],[9,['bramble','gritta','puddle','fizz']],[43,['bung','odal','root','finn']]];
Page.own({
 save(){/* a fight that is over is written down a moment later. Leaving in between must not lose it */if(mode==='fight'&&endT>0)finish();save()},
 back(){/* the bells practise while they are away, also when the game was only waiting */const s=P.last?(Date.now()-P.last)/1000:0,n=awayPay(P,s),m=Math.min(s,28800)/60;if(n>0){P.notes+=n;queue.push({kind:'away',n,w:m>=60?Math.floor(m/60)+(m<120?' hour':' hours'):Math.floor(m)+' minutes'});save();if(mode!=='fight'){ui();if(!cur)setTimeout(nextShow,650)}}},
 button:'#mute',
 muted:()=>!P.snd,
 still:()=>true, // nothing is ever dragged: a flick anywhere changes games, in a fight too
 tell:()=>`${P.stage>=60?'All 60 stages are done.':`Stage ${P.stage+1} of 60.`} Team: ${P.team.filter(Boolean).join(', ')}. ${Object.keys(P.heroes).length} bells found. ${mode==='fight'?'In a fight now.':'Between fights.'}`,
 // four bells in a fight that looks good: they wait for the gold, ring two elements together and never fall. Each fight is somewhere else
 show:{
  start(){kept={P,queue:[cur,...queue].filter(Boolean)};showN=0;ringT=.5;const s=P.snd;P=freshSave();P.snd=s;P.st.gold=9;P.st.rings=9;for(const k in CHORDS)P.chords[k]=1;this.next()},
  next(){const [n,t]=SHOWN[showN++%SHOWN.length];cur=null;queue=[];$('show').hidden=true;P.stage=n;P.team=t;P.heroes={};for(const id of t)P.heroes[id]={...nh(),l:Math.min(T.capA,Math.round(foeLv(n)*1.05)+2)};
   run=null;begin(stage(n),{gild:showN%3===2?1:-1});B.A.forEach((u,i)=>{if(u)u.en=[70,92,100,84][i]})},
  step(){$('say').hidden=true;sayT=0;if(mode!=='fight'||cur||sheet||!B||B.mode==='lost'||B.mode==='won'&&endT<.15){this.next();return}if(B.mode!=='fight'||B.gap>0)return;
   for(const u of B.A)if(u&&!u.dead)u.hp=Math.max(u.hp,u.max*.34);if((ringT-=.05)>0)return;
   const t=aim(),L=B.A.map((u,i)=>i).filter(i=>{const u=B.A[i];return u&&!u.dead&&u.en>=100&&!(u.stun>0)});if(!t||!L.length)return;
   const c=B.E.find(e=>!e.dead&&e.ch),helps=i=>{const f=B.A[i].d.u;return f.healAll||f.healOne||f.shieldAll||f.shieldFront||f.shield},strikes=i=>{const f=B.A[i].d.u;return f.d||f.all||f.n};let go=L;
   if(c&&c.ch.k==='brace'){go=c.ch.dur-c.ch.t<1.8?L.filter(helps):[]}else if(c&&c.ch.pip>0&&!inGold(B,c)&&c.ch.dur-c.ch.t<2.6)return;else if(t.mir>0)go=L.filter(i=>!strikes(i));
   else if(!(c&&c.ch.pip>0)&&!(c&&c.ch.k==='sip')&&!t.mark&&L.length<2&&B.A[L[0]].full<1.2)return;
   const i=(t.mark&&go.find(i=>B.A[i].el!==t.mark.el))??go.find(strikes)??go[0];if(i===undefined)return;
   if(ring(B,i,t.id)){pump();ringT=t.mark&&inGold(B,t)?.3:.7}},
  // somebody new gets the very first fight, with one bell glowing and the foes waiting for it. Anybody else is back at their camp
  end(){P=kept.P;queue=kept.queue;kept=null;cur=null;run=null;B=null;mode='camp';result=null;endT=hold=shake=slowmo=resumeT=manual=lockT=0;sheet='';paused=false;buf=[0,0,0,0];VS.clear();for(const a of [bits,floats,shots,rings,campV])a.length=0;nums.clear();lead=under=null;$('show').hidden=$('say').hidden=$('res').hidden=$('sheet').hidden=true;sayT=0;
   if(P.stage===0&&!P.st.rings)startStage(0);else{ui();fit();cards();if(queue.length)nextShow()}}
 }
});
