// Population Forty-One: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,plan=[],busy=null,turn=0;
/* what comes up while it plays itself, one after the other: requests (S), a new building (B) and the affairs of state, with the vote last */
const SHOW='SFSBSTSGSSWSHSSPSBSV'.split('');
const showNext=()=>{if(!plan.length)plan=SHOW.slice();const c=plan.shift(),q=c==='S'?null:c==='B'?shop(S):affair(S,c);
 if(q){S.now=q;S.last=q.who;S.think=[];S.heard.fill(0)}else{S.now=null;S.at=PLAN[S.term].lastIndexOf('S')-1}go()};
/* everything drawn afresh for the country that is in S now. The old page turns over it */
const showPage=()=>{const from=canv(w,h);from.getContext('2d').drawImage(cv,0,0,w,h);D0=busy=null;keyAim=0;FX=[];shake=0;closeCard();setInk(S.term);popShow=people(S);coinShow=S.coins;setFolk();rebake();makeTune();cam.x=195;cam.y=250;cam.z=1;wipeC=from;wipe=1};
const showLand=()=>{S=fresh((Math.random()*2**31)|0);S.tut=(1<<20)-1;S.coins=26;S.mood=S.mood.map(v=>v+.7);S.known=S.known.map((_,i)=>i%3?1:0);for(const k of ['library','fountain','balloon','bandst','goatmin'])S.props[k]=1;S.built=2;S.n=1;born={};plan=SHOW.slice()};
/* the stamp more people like, and sooner one that leaves something behind */
const showSide=q=>{const v=o=>{if(!can(S,o))return -99;const a=sum(S,o.e,q.who);return a.up-a.down+(o.e[0]==='+'?9:0)};return v(q.R)>v(q.L)?1:0};
/* a hand that slides: down, across by dx in s seconds, and up */
const slide=(b,dx,s)=>{if(!b.on){b.on=1;b.t0=mt;AF.down(0,0)}const u=min(1,(mt-b.t0)/s);AF.move(0,dx*(u*u*(3-2*u)));if(u<1)return false;b.on=0;b.n++;b.t=mt;AF.up(0,0,{free:1});return true};
const showAffair={
 // the pie: two cuts, each where somebody has had enough
 P(b,q){if(b.n<2&&mt-b.t>.7){const a=b.n?b.c+.12:.12,to=b.n?q.w[0]+q.w[1]:q.w[0];if(slide(b,(to-a)*w*.95,1.1))b.c=to}},
 // the line-up: along the row, back to the one it must be, and a finger on them
 W(b,q){if(mt-b.t<(b.n?.55:1.2)||b.end)return;b.t=mt;const g=q.line.indexOf(q.guilty);if(b.n>g){AF.key(0);b.end=1}else{AF.key(1);b.n++}},
 // the boats: the light stays on the one that came first until the harbor has it
 T(b,q){const N=q.n,hz=inT+(uiY-inT)*.42,ly=uiY+U*70;b.p=b.p||Array(N).fill(0);b.a=b.a||0;const way=i=>{const p=b.p[i],x=((i*2.4+1.3)%5-2)/2.5*(w*.5-26)*(1-p*.72)*(.8+p*.2),y=hz+10+(ly+16*U-hz)*p*.93;return Math.atan2(x/1.3,-(y-10-(ly-62*U)))};
  const dt=mt-b.t;b.t=mt;b.a+=(AF.aim-b.a)*(1-Math.exp(-dt*12));let on=-1;for(let i=0;i<N;i++){if(mt<1.1+i*(4.3-min(1.4,S.term*.25))||b.p[i]>=1)continue;const d=way(i);if(abs(d-b.a*1.02)<.17||abs(d)>1.18)b.p[i]+=dt*.28;if(on<0&&abs(d)<1.3)on=i}
  if(on>=0){AF.down(0,0);AF.move(0,max(-.16,min(.16,(way(on)/1.02-AF.aim)*.6))*w*.36)}},
 // the queen: a bit too much first, then just enough
 H(b,q){if(b.n<2&&mt-b.t>1.1){const to=b.n?1-q.min-.03:min(1,1-q.min+.14),from=b.n?b.c:.5;if(slide(b,(to-from)*(BW()-68),.9))b.c=to}},
 F(b){if(b.n<3&&mt-b.t>.55){b.t=mt;if(!b.k){b.k=1+(Math.random()*3|0)}else if(--b.k){AF.key(1)}else{AF.key(1);AF.key(0);b.n++}}},
 G(b,q){const V=.92-min(.3,S.term*.05);if(b.n<q.n&&mt-1.6>=b.n*V*1.25-(b.n%3===2&&S.term>3?.2*V:0)-.02){b.n++;AF.down();AF.up()}},
 V(b){if(!S.done&&mt-b.t>.5){b.t=mt;AF.key(1)}}
};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They rule Nearly, a rock with ${people(S)} inhabitants, in term ${S.term+1} of 6. ${Object.keys(S.props).length} things have changed since the king went out for milk, and there are ${S.coins} coins.`,
 // it rules by itself: leans one way, then the other, stamps, and looks after every affair of state
 show:{
  start(){kept=S;showLand();showPage();wipe=0;showNext()},
  step(){idle=hintT=0;if(S.done){/* the votes are counted: on to the next term, or a new country */if(!turn)turn=T;if(T-turn<4.3)return;turn=0;if(S.term>=TERMS-1)showLand();else{newTerm(S);S.now=null;S.coins=max(S.coins,14)}showPage();showNext();return}turn=0;
   if(card||mode==='card'||mode==='end'){showLand();showPage();showNext();return}
   const q=S.now;if(mode==='aff'){if(!busy||busy.q!==q)busy={q,n:0,t:0};if(AF)showAffair[q.k]?.(busy,q);return}
   if(mode==='show'){if(mt>(R.stamp&&R.stamp.mis?3.4:2.7))showNext();return}
   if(mode!=='ask')return;if(!busy||busy.q!==q){const s=showSide(q);busy={q,s,both:can(S,s?q.L:q.R)&&Math.random()<.6,ask:S.pack.findIndex(Boolean)};if(busy.ask<0&&S.think.length&&Math.random()<.35)busy.ask=S.think[0]}
   /* whoever is packing a suitcase is asked why, and stays. Now and then it asks somebody in the street what they think */if(busy.ask>=0){if(mt>.9){listen(busy.ask);busy.ask=-1;busy.wait=mt+2.2}return}
   const t=mt-(busy.wait||.7),a=busy.s?1:-1;if(t<0)return;const one=busy.both?.8:0,aim=t<one?-a*.6:a*.82;D0={x:0,y:0,x0:0,t:T,on:-1,free:1,aim};if(t>one+.75){D0=null;commit(busy.s)}},
  // the real country comes back, just as the game opens
  end(){S=kept;kept=null;turn=0;born={};AF=TK=R=null;showPage();if(S.fin===1&&S.end){mode='end';EN={i:0,t:9,e:{y:Array(41).fill(1)},c:1,L:LINES,n:0};endCard()}else go()}
 }
});
