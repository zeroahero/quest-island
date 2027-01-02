// Shoal keeper: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 mirror:true,
 button:'#mute',
 muted:()=>opt.mute,
 still:'#sheet, #over.fin', // a gift card opens in the middle of steering, so a stroke must not change the game there
 tell:()=>`In ${AREAS[s.m.area].n}, water ${s.m.area+1} of ${AREAS.length}. ${s.m.shoal} fish follow them, of ${Object.keys(s.m.sp).length} kinds. ${Object.keys(s.m.beat).length} big ones beaten.`,
 // it swims rings around the ripest blooms, pops the bubbles, and rings the bell with a full bag
 show:(()=>{let kept=null,steer=null,card=null,plan=null,nets=0;
  const clean=()=>{clearFx();letgo();toasts=[];banners=[];bannerT=toastT=0;asks=[];talk=null;qReady=null;freeze=shake=flash=flash2=sum=0;$('banner').className=$('toast').className='';builtFor=null;dirty=true;shownGlow=s.m.glow},
   sea=()=>{const m=freshMeta();Object.assign(m,{tut:9,shoal:20,slots:4,team:['pip','spa','gar','tid'],net:2,bag:4,fins:4,rib:5,evs:{}});for(const k of m.team)m.sp[k]={r:2,n:0};s=fresh(m);const w=s.w;w.p.y-=90;w.evT=9;w.foeT=16;s.ev.length=0;plan=null;nets=0},
   // the best ring to swim from here: many ripe blooms inside, not far, and no boulder in the way
   ring=()=>{const w=s.w,p=w.p;let best=null,top=-1;for(let i=0;i<26;i++){const b=pick(w.beds),r=rr(56,92),x=clamp(b.x,r+24,w.W-r-24),y=clamp(b.y,r+34,w.H-r-60);if(w.rocks.some(o=>Math.abs(hyp(o.x-x,o.y-y)-r)<o.r+22))continue;let n=0;for(const q of w.beds)if(q.g>.6&&hyp(q.x-x,q.y-y)<r)n+=q.g;const v=n/(hyp(x-p.x,y-p.y)+210);if(v>top){top=v;best={x,y,r}}}
    if(!best)return null;best.d=(p.x-best.x)*p.vy-(p.y-best.y)*p.vx<0?-1:1;best.t=w.t;best.n=s.m.cnt.nets||0;return best},
   swim=()=>{const w=s.w,p=w.p,e=w.ev,to=(x,y)=>{goal={x,y,best:1e9,idle:0};return toGoal()};
    if(plan&&((s.m.cnt.nets||0)>plan.n||w.t-plan.t>9)){nets++;plan=null}
    if(!plan){if(s.bag>s.S.cap*.9)return to(w.bell.x,w.bell.y-34);if(e&&e.k==='gild')return to(e.x,e.y);
     const o=w.toks.filter(o=>o.t>1&&hyp(o.x-p.x,o.y-p.y)<250).concat(w.stars.filter(o=>o.f<.6)).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];if(o&&nets%3)return to(p.x+(o.x-p.x)*3,p.y+(o.y-p.y)*3);
     plan=ring();if(!plan)return to(w.W/2,w.H/2)}
    const f=w.foes.find(f=>hyp(f.x-plan.x,f.y-plan.y)<plan.r+70);if(f){plan.x+=(f.x-plan.x)*.02;plan.y+=(f.y-plan.y)*.02}
    const g=Math.atan2(p.y-plan.y,p.x-plan.x),far=hyp(p.x-plan.x,p.y-plan.y)>plan.r*1.5,a=g+plan.d*(far?.9:.8);return to(plan.x+Math.cos(a)*plan.r*1.06,plan.y+Math.sin(a)*plan.r*1.06).map((v,i,l)=>v/(hyp(l[0],l[1])||1))};
  return{
   start(){kept=s;card=[over,paused,$('over').hidden];over=null;paused=false;$('over').hidden=true;steer=input;input=swim;sea();clean();fit();snap()},
   step(){if(s.w.ev&&s.w.ev.k==='bottle')s.w.ev=null;if(s.offer)s.offer=null;if(s.m.eggs>3)s.m.eggs=0},
   // somebody new swims on from the very same spot, with five small fish and an empty bag. Anybody else is back where they were
   end(){const p=s.w.p,beds=s.w.beds,c=cam;input=steer;s=kept;kept=null;const first=!s.m.total&&!s.m.tut&&!card[0];if(first){const q=s.w.p;q.x=p.x;q.y=p.y;q.face=p.face;s.w.beds=beds;s.w.fish=[];refresh(s)}
    clean();[over,paused]=card;$('over').hidden=card[2];last=0;if(first)cam=c;else snap();if(!first&&!over)banner(AREAS[s.m.area].n,AREAS[s.m.area].tip,3.4)}}})()
});
