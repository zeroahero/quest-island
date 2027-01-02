// Sorry About the Town: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let seed=1,turn=0,wait=0,aim=0,tried=0,stuck=null;
// always the first street, so that somebody new can go on in it, in other colours each time
const village=()=>{M=fresh(seed+=turn?7:0);M.tut=3;turn++;wait=aim=tried=0;stuck=null;startDay('street');s.b.dir=turn%2?1:-1};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?48:0,
 tell:()=>`Day ${M.day+1}${s?`, at ${s.P.n}`:''}.`,
 // the beast takes on one house after another, mostly with a run-up, and looks on while it all comes down
 show:{
  start(){seed=M.seed;turn=0;village()},
  step(){if(view!=='day'||card||s.done||s.bs.filter(b=>b.fell).length>s.bs.length*.55){village();return}
   // the sun stands still, and it stays as small as everybody's first day
   s.sun=s.sunMax;s.grow=s.gw=0;if(M.pts>150)M.pts=40;const b=s.b;if(b.act||b.z>0)return;
   if(b.hold){if(b.ch>=aim)letGo(s);return}if(b.net){bump(s,0);return}if(b.go)return;
   if(++wait<8||s.moving>5&&wait<34)return;
   let q=null;for(const t of s.bs)if(!t.fell){const ahead=((t.x0+t.x1)/2-b.x)*b.dir>0,d=Math.max(t.x0-b.x,b.x-t.x1,0)+(ahead?0:420);if(!q||d<q.d)q={t,d}}
   if(!q){village();return}const t=q.t,x=(t.x0+t.x1)/2,d=Math.max(t.x0-b.x,b.x-t.x1,0),to=Math.sign(x-b.x)||1;tried=stuck===t?tried+1:0;stuck=t;
   if(tried>9){village();return}wait=0;
   if(d<s.r*7&&(t.n>2||tried)){aim=.55+.4*((s.acts*7)%5)/4;charge(s,to)}else if(d<s.r*2.2)bump(s,to);else tapAt(s,to>0?t.x0+4:t.x1-4)},
  end(){hint.t=0;const m=load();if(m.tut||m.day||m.pts||m.eve||m.end.at||m.born>1||view!=='day'||card){M=m;opening();return}
   // somebody new goes on in this street: the morning sun, no points, and what has fallen has fallen
   M=s.m=fresh(seed);const b=s.b,D=s.day;for(const k in D)D[k]=typeof D[k]==='number'?0:typeof D[k]==='string'?'':{};D.sun0=s.sun=s.sunMax;s.free=s.grow=s.gw=s.acts=s.slid=0;s.chains=[];for(const p of s.ps)p.c=null;s.ev.length=0;later.length=0;title=null;shotImg=null;b.act=b.go=null;b.hold=b.ch=b.mv=b.n=b.nT=0;toastT=Math.min(toastT,1);wear(s)}
 }
});
