// The Whale's Barber: what the feed needs to know (see shared/page.js).
/* before the first press: one guest after another is done in one breath, blows, and swims off in something new. The patch was laid out along one good way
   through, first thing to last, so that order never breaks the breath */
let kept=null,turnOf=0,rest=0;
const ROTA=[[1,1,7],[4,0,12],[3,2,16],[7,1,16],[0,2,10],[9,2,20],[8,0,14],[2,1,9]],THEIRS=()=>Object.fromEntries([...SORTS,'full','nib','mend','bay','col'].map(k=>[k,9]));
/* the phone must not buzz in a hand that only looks */
const still2=f=>{const n=navigator;try{Object.defineProperty(n,'vibrate',{value:undefined,configurable:true})}catch(e){}try{f()}finally{try{delete n.vibrate}catch(e){}}};
const guest1=()=>{const[g,s,n]=ROTA[turnOf++%ROTA.length],S1=begin({g,s,n,seed:turnOf<2?0:Math.floor(Math.random()*9e4)+1});S1.parts=turnOf%3?1:2;S1.ask=null;gifts=[];off=null;blowT=spout=0;B.look[g]=[-1,-1,-1,-1];delete PIC[g];sitDown(S1,turnOf<2);rest=.35};
const DEMO={
 start(){save();kept=B;B={...freshBook(),mute:kept.mute,seen:THEIRS(),pearls:120,lodg:[0,1,3,4,8],sit:GUEST.map(()=>[3,3,3,3])};turnOf=0;P=null;guest1()},
 step(){const T=.05;if(mode==='off'){if(!off||off.t>off.d-.12)guest1();return}
  if(mode!=='sit'||!S||panel){guest1();return}
  still=false;
  if(S.phase==='blow'){if(blowT<.5){const g=S.g,s=S.s;blowT=spout=0;gifts=[];B.due=null;const L=offers(g,s);B.look[g][s]=L[turnOf%L.length];if(s)B.look[g][0]=offers(g,0)[turnOf%2];delete PIC[g];swimOff(g,W_[g].by[s])}return}
  if(dip>.3)return;rest-=T;
  if(S.phase==='full'){if(S.hand){if(S.fill>.97){letGo(S);events()}}else if(S.wait>.7)begun(fx+170*k,fy+190*k);return}
  if(S.phase!=='work')return;arm=Math.max(arm,.9);
  const h=S.hand;
  if(h&&h.i!==undefined){const o=S.it[h.i],how=SORT[o.k].how,go=x=>{lastXY=[clamp(x,-20,FW+20),lastXY[1]];still2(()=>{slide(S,x);events()})};
   if(how==='hold'){if(h.h>=Math.max(.3,span(S,o)[0]+.06))still2(()=>{letGo(S);events()})}
   else if(how==='pull'){if(h.h>=(easy(S,o)?.32:.8))still2(()=>{S.hand=null;free(S,o,1);events()})}
   else if(how==='turn'){h.w=h.w||1;if(Math.abs(h.x+h.w*14-o.x)>34)h.w=-h.w;go(h.x+h.w*14)}
   else if(how==='rock'){h.w=h.w||1;if(h.did&&h.d===h.w)h.w=-h.w;go(h.x+h.w*13)}
   else if(how==='harp'){if(h.x>o.x+o.L+20)S.hand=null;else go(h.x+12)}
   else go(h.x+13);
   if(!S.hand)rest=.16+Math.random()*.16;return}
  if(rest>0)return;
  if(S.nib&&S.nib.t>1.6&&S.nib.x>20&&S.nib.x<FW-20){still2(()=>begun(fx+S.nib.x*k,fy+S.nib.y*k));rest=.3;return}
  if(S.carry>=0){const[x,y]=rockTop(HOMES[S.g%10][0]);still2(()=>begun(x,y));rest=.4;return}
  const o=S.it.find(o=>isOpen(S,o));if(!o)return;const how=SORT[o.k].how;let x=o.x,y=o.y;
  if(how==='wait'&&!upNow(S,o)||how==='ring'&&o.p&&!easy(S,o)&&Math.abs(swing(S,o))<.5)return;
  if(how==='peel'||how==='harp'){x-=Math.cos(o.a)*o.L*.85;y-=Math.sin(o.a)*o.L*.85}
  if(how==='knots')[x,y]=knotAt(o,o.p);if(how==='tap')[x,y]=crabAt(S,o);if(how==='round'){const i=[0,1,2,3].find(i=>!(o.p>>i&1));if(i>=0)[x,y]=lugAt(o,i)}
  still2(()=>begun(fx+x*k,fy+y*k));if(!S.hand)rest=o.gone?.2+Math.random()*.16:.14},
 end(){if(!kept)return;const first=!count(kept)&&!kept.pearls&&!(kept.cur&&(kept.cur.took||kept.cur.part)),here=mode==='sit'&&S&&S.phase==='work'&&!panel&&S.it.filter(o=>!o.gone).length>2&&S;
  P=null;if(S)dropHand(S);B=kept;kept=null;gifts=[];off=null;blowT=spout=0;speech=null;arm=0;for(const g in PIC)delete PIC[g];ROCK=null;rock();
  /* somebody new goes on with the guest on screen, as gently as with the very first one */
  if(first&&here){Object.assign(here,{br:0,run:0,top:0,wish:0,big:0,nib:null,nibs:1,oy:0,rough:0,slip:0,took:0,idle:0,carry:-1,first:1,dead:0,help:0});cleanParts=[];bestRun=0;B.last=here.g;B.at[here.g+'.'+here.s]=here.n;ground();bake();save();return}
  /* everybody else is where the game opens */
  S=null;if(B.end&&!B.saw){gifts=[{end:1}];nextGift()}else if(B.cur&&!first){const s=B.cur;s.ev=[];s.hand=null;if(!s.echo||typeof s.echo.i!=='number')s.echo=null;sitDown(s,1)}else if(count(B)===0){sitDown(seat(B,0),1);speak(W_[0].hi[0],4)}else if(B.due||B.more.length){mode='bay';ground();gifts=[...B.due?[{pic:'touch',g:B.due[0],s:B.due[1]}]:[],...B.more];nextGift()}else bay()}
};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 show:DEMO
});
