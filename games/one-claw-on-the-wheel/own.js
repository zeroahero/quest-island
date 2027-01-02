// One Claw on the Wheel: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
// how the crab looks after a ferry by itself: one thing at a time, and the wheel whenever nothing else calls
let kept=null,sail_=0,job_=null,busy_=0;
const SAILED=[[2,7],[12,4],[4,9],[9,4],[1,26],[18,3],[28,3],[13,11],[25,3],[6,8],[17,16]];
const hard_=o=>!['buoy','box','gate'].includes(o.k)&&!o.hit&&!o.go;
const lane_=()=>{const L=S.ob.filter(o=>!o.hit&&o.z-S.dist>.05&&o.z-S.dist<3.4),lim=(S.q.wall||.95)-.08,n=L.find(o=>(o.k==='buoy'||o.k==='box')&&Math.abs(o.x-S.x)<(o.z-S.dist)*.8+.2);let x=n?n.x:S.x*.9;
 const B=L.filter(o=>hard_(o)&&o.z-S.dist<2.3),ok=x=>Math.abs(x)<lim&&B.every(o=>Math.abs(o.x-x)>o.w+.21);if(!ok(x))for(let d=.04;d<2;d+=.04){const a=S.x>x?1:-1;if(ok(x+a*d)){x+=a*d;break}if(ok(x-a*d)){x-=a*d;break}}return x};
const soon_=d=>S.ob.some(o=>hard_(o)&&o.z>S.dist-.05&&o.z-S.dist<d&&Math.abs(o.x-S.x)<o.w+.24);
// what calls loudest: [what to hold, is it done, where it goes]
const calls_=()=>{const has=k=>S.slots.includes(k),near=(k,d)=>S.ob.some(o=>o.k===k&&!o.hit&&!o.go&&o.z>S.dist&&o.z-S.dist<d),pot=get(S,'teapot'),cake=get(S,'cake'),jam=get(S,'jam');
 if(has('horn')&&S.ob.some(o=>o.k==='gate'&&!o.ask&&!o.hit&&o.z>S.dist&&o.z-S.dist<4.6))return['horn',()=>!S.ob.some(o=>o.k==='gate'&&!o.ask&&!o.hit&&o.z>S.dist&&o.z-S.dist<4.6)];
 const shy=()=>near('ducks',4)||near('boat',4)||near('seal',4);if(has('horn')&&shy())return['horn',()=>!shy()];
 if(cake&&Math.abs(cake.tilt)>.42)return['cake',()=>!get(S,'cake')||Math.abs(get(S,'cake').tilt)<.08];
 if(pot&&(pot.x<.1||pot.x>.84))return['teapot',()=>Math.abs(get(S,'teapot')?.x-.42)<.04,()=>.42];
 if(S.wasp&&S.wasp.st==='in'&&S.wasp.t>.8&&jam&&!(jam.open>0))return['jam',()=>S.heldT>.35];
 if(S.wasp&&S.wasp.st==='aim'&&S.wasp.t>.5&&!(jam&&jam.open>0))return['wasp',()=>1];
 if(S.thief&&S.thief.st==='in'&&S.thief.t>1)return['thief',()=>1];
 if(S.hand&&S.hand.st==='ask'&&S.hand.t>1&&get(S,S.hand.want))return[S.hand.want,()=>!S.hand||(get(S,S.held)?.x??1)>.9,()=>.95];
 if(S.water>.22&&has('pump'))return['pump',()=>S.water<.03];
 if(has('wiper')&&dirt(S)>.14)return['wiper',()=>dirt(S)<.02||S.heldT>3,()=>.5+Math.sin(S.heldT*7)*.55];
 if(has('heater')&&S.frost.reduce((a,b)=>a+b,0)>3)return['heater',()=>S.frost.reduce((a,b)=>a+b,0)<.4];
 if(S.phone&&S.phone.st==='ring'&&get(S,'phone'))return['phone',()=>!S.phone||S.phone.st!=='ring'];
 if(S.cat&&S.cat.st==='lie')return['cat',()=>!S.cat||S.cat.st!=='lie'];
 if(has('lamp')&&S.dark>.6&&S.dist-(S.lit_||0)>3.5){S.lit_=S.dist;const o=S.ob.find(o=>!o.hit&&o.z-S.dist>1.2)||{x:0};return['lamp',()=>S.heldT>.7,()=>cl(.5+(o.x-S.x)*.25,.1,.9)]}
 return null};
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 back,           // a trip under way stands still until the next touch
 rest:()=>panel?100:scr==='harbour'?32:0,
 tell:told,
 // one crossing after another, each with its own trouble. Water that gets in never gets far
 show:{
  start(){kept=m;m=fresh(11);m.use=kept.use;m.col=kept.col.slice();m.mute=kept.mute;for(const h of HINTS)m.seen[h[0]]=1;for(const k of TRK)m.tr[k]=1;m.kit=['sandwich','jam'];m.own={sandwich:1,jam:1};sail_=0;this.next()},
  next(){const [n,at]=SAILED[sail_++%SAILED.length];job_=null;busy_=0;go(TRIPS[n]);S.dist=at;for(const o of S.ob)if(o.z<at)o.hit=2;else if(hard_(o)&&o.z<at+1.9)o.hit=3;for(const e of S.evs)if(e.at>at+3&&e.at<at+40)e.at-=Math.min(6,(e.at-at)*.3)},
  step(){if(scr!=='trip'||!S||S.ph!=='go'||S.dist>SAILED[(sail_-1)%SAILED.length][1]+19){this.next();return}wait=0;S.water=Math.min(S.water,.62);S.leak=Math.min(S.leak,.01);if(S.numb>0)return;busy_-=.05;
   if(job_&&(S.held!==job_[0]||job_[1]()||soon_(1.3)&&S.heldT>.3&&job_[0]!=='horn')){if(S.held===job_[0])drop(S);job_=null;busy_=.45}
   if(!job_&&busy_<=0&&!soon_(1.5)){const c=calls_();if(c){job_=c;if(!grab(S,c[0])||!S.held){vis.claw.tap=.26;[vis.claw.tx,vis.claw.ty]=spotOf(c[0]);job_=null;busy_=.5}}}
   if(job_){if(job_[2]){const a=S.val[S.held]??get(S,S.held)?.x??.5;move(S,a+cl(job_[2]()-a,-.07,.07))}return}
   if(S.held!=='wheel'){if(S.held)drop(S);vis.claw.a=-1.4;if(grab(S,'wheel'))vis.claw.w0=S.w}
   if(S.held==='wheel'){const w=cl((lane_()-S.x)*2.6-S.vx*.45-S.wind*.1,-.95,.95);move(S,S.w+cl(w-S.w,-.14,.14))}},
  // somebody new sets off on the first crossing at once. Anybody else is back at the harbour
  end(){if(S)S.held=null;m=kept;kept=job_=null;pr=null;vis.shake=0;vis.heel=0;for(const q of TQ)q.d.remove();TQ.length=0;if(!m.done[0])go(TRIPS[0]);else harbour()}
 }
});
