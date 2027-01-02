// Bury a Teaspoon: what the feed needs to know (see shared/page.js). Written by hand.
/* the garden that tends itself until the first press. SHOW: what was there before, and what the gardener is busy with */
let SHOW=null;
const showClear=()=>{T=null;keys.w=undefined;kb=-1;FX=[];FLY=[];SAY=[];VIS={};camV=0;camTo=null;ending=0;endSpoon=0;cardOn=sheetOn=null;waitCards=[];$('sheet').classList.remove('on');document.body.classList.remove('end','blue');$('note').classList.remove('on');noteT=0;trayKey='';idle=0;shake=bolt=0;ghost=0;acc=0};
/* two stretches of bed in full swing, never the same twice */
const showBed=()=>{const s=fresh((Math.random()*2**31)|0),base=ORDER.filter(k=>!KIND[k].gen&&KIND[k].st<2);s.mute=SHOW.S.mute;s.own=base.slice();for(const k of ORDER)s.known[k]=1;Object.assign(s,{open:2,label:3,step:[5,5,0,0,0],gap:[2.5,4,9,9,9],first:0,picks:7,cash:120,tools:{bee:1,spout:1},next:pickOf(s,['rain','wind','fog']),skyT:9,pestT:14});S=s;taught={dig:1,pour:1,pick:1,pod:1,pest:1,buy:1,slide:1,gate:1,door:1};
 [['sock',.6],['bell',2],['spoon',2],['button',.5],['duck',1],['teapot',.4],['kipper',.3],['umbrella',1.2],['boot',.2],['bell',1]].forEach(([k,g],i)=>{const p=S.spot[i]=newPlant(S,k),D=need(S,i);if(g>=D){p.ph='ripe';p.n=D;p.p=1;p.marks=[2,2]}else if(g%1){p.ph='grow';p.n=Math.floor(g);p.p=g%1;p.marks=p.n?[2]:[]}else{p.n=g;p.ph='thirst';p.age=1}});
 S.pod[edge(1,2)]={k:childOf(S,1,2),f:.72};S.ev=[];shown=S.cash;NB=WHO.map((_,w)=>({x:LEFT[w]+300,up:0,joy:0,talk:0}));washT=[1,1,0,0,0];camX=clamp(XS[1]-W/Z/2,0,camMax());SHOW.rest=.5;SHOW.job=null;SHOW.at=0};
/* what goes into bare earth: a seed they made, something that goes with its neighbour, or something not in sight */
const showSeed=i=>{const o=Object.keys(S.seeds);if(o.length&&Math.random()<.6)return pickR1(o);const near=beside(i).map(j=>S.spot[j]&&S.spot[j].k).filter(Boolean),pair=S.own.filter(k=>near.some(q=>CROSS[k+'+'+q]));if(pair.length&&Math.random()<.5)return pickR1(pair);const far=S.own.filter(k=>k!=='spoon'&&!S.spot.some((p,j)=>p&&p.k===k&&Math.abs(j-i)<4));return pickR1(far.length?far:S.own)},pickR1=a=>a[Math.floor(Math.random()*a.length)];
/* the most pressing thing, the nearest first */
const showNext=()=>{const c=S.pest;if(c&&!c.soft&&(c.st==='act'&&c.tm>1||c.st==='nap'&&c.tm>2.5))return{k:'shoo',x:XS[c.i]};for(const e in S.pod)if(S.pod[e].f>=1)return{k:'pod',e,x:podXY(e)[0]};
 /* the emptier the bed, the more they plant and the longer they leave things standing */let b=null,bv=-1e9;const m=centre(),bare=S.spot.filter((p,i)=>!p&&i<10).length,grown=S.spot.filter(p=>p&&p.ph==='ripe').length;for(let i=0;i<10;i++){const p=S.spot[i];let v,k;if(!p){if(!canPlant(S,i)||c&&c.i===i)continue;k='dig';v=4+bare*1.5}else if(p.ph==='thirst'){k='pour';v=2+p.age}else if(p.ph==='ripe'){/* two that could make something new may stand together for a while */const wait=pairs(S,i).some(j=>!p.mate[j]);if(p.age<(wait?16:grown>3?1.2:9))continue;k='pick';v=3+p.age-(wait?14:0)}else continue;v-=Math.abs(XS[i]-m)/45;if(v>bv){bv=v;b={k,i,x:XS[i]}}}return b};
Page.own({
 save,
 back(){/* nothing moves on until they touch it */resting=true},
 button:'#snd',
 muted:()=>!!S.mute,
 mute:()=>setMute(!S.mute),
 still:()=>true, // nothing in it ever uses up or down
 tell:()=>`${Object.keys(S.known).length} of ${ORDER.length} plants grown, ${S.cash} pennies, ${S.open} of 5 stretches of the bed open. ${S.end?'The box has been opened.':S.ask.filter(Boolean).map((o,i)=>o.story&&o.k?`Somebody wants: ${KIND[o.k].name}.`:'').join(' ')}`,
 // the bed tends itself: things are buried, watered to the line, crossed and picked, and the weather comes over
 show:{
  start(){SHOW={S,taught};/* its slips of paper would be blank here: words are hidden before the first press */$('note').style.visibility='hidden';showClear();resting=false;showBed()},
  step(){const o=SHOW;idle=0;if(cardOn||sheetOn||ending||S.side){showClear();showBed();return}
   const j=o.job;if(j){const p=S.spot[j.i];j.t+=.05;
    if(j.k==='pour'){if(!p||!p.held){T=null;o.job=null;o.rest=.3}else if(p.wet>=deep(p.k,p.n)-.02){T=null;stop(S,j.i);o.job=null;o.rest=.25}return}
    if(j.t<j.d)return;T=null;if(j.k==='pick')pick(S,j.i);else if(j.k==='dig')plant(S,j.i,S.hand);else if(j.k==='pod')takePod(S,j.e);else shoo(S);o.job=null;o.rest=.2+Math.random()*.25;return}
   if((o.rest-=.05)>0)return;const n=showNext();if(!n)return;
   /* walk there first */const x=sx(n.x),e=Math.min(W*.24,130*Z),t=clamp(n.x-W/Z/2,0,camMax());if((x<e||x>W-e)&&Math.abs(t-camX)>6){camTo=n.x;return}
   if(n.k==='pour'){if(!pour(S,n.i))return;vis(n.i).sv+=2;T={kind:'pour',i:n.i,t:.3}}else if(n.k==='pick')T={kind:'pull',i:n.i,t:0};else if(n.k==='dig'){hold(S,showSeed(n.i));T={kind:'dig',i:n.i,t:0}}
   o.job={...n,t:0,d:n.k==='dig'?.55:n.k==='pick'?.3:.2}},
  // somebody new stands at the same wall, its bed cleared for their first teaspoon: what is grown there opens the book and pays, so none of it is given away. Anybody else is back where they were
  end(){const o=SHOW,was=S,at=camX;SHOW=null;if(!o)return;letKey();showClear();$('note').style.visibility='';S=o.S;taught=o.taught;
   const first=!S.picks&&!S.cash&&!Object.keys(S.known).length&&!S.spot.some(Boolean);
   if(first){for(let i=0;i<PLACE[0].n;i++){const p=was.spot[i];if(p)splat(XS[i],-40,[...colsOf(p.k),'#8fa36a'],14)}camX=at;if(centre()>LEFT[1])camTo=XS[2];resting=false}
   else{resting=true;camX=clamp(XS[S.at]-W/Z/2,0,camMax());washT=[0,1,2,3,4].map(k=>k<S.open?1:0);document.body.classList.toggle('blue',!!S.side);skyMix.a=0}
   shown=S.cash;$('cash').textContent=S.cash.toLocaleString('en-US');NB=WHO.map((_,w)=>({x:LEFT[w]+300,up:0,joy:0,talk:0}));hud(true);tray();if(S.end===1)startEnd();
   /* a payment that was still on its way */setTimeout(()=>{SAY=SAY.filter(q=>!q.big)},570)}
 }
});
