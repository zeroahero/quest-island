// A made-up player for test/check.mjs. It only looks at what is on the card, waits before it moves and never taps twice within 0.2 seconds.
export const make = SPOT => {
const brain=(s,k,R)=>{if(!s.b0){s.b0={ok:R()>k.m,wait:k.r*(.7+R()*.8),next:0,j:(R()-.5)*k.e,j2:R()}}const b=s.b0;if(s.out||s.late>0||!b.ok||s.t<b.wait)return null;const u=s.t/s.T;if(!s.dn&&k.ready&&!k.ready())return null;
 switch(s.m){case'tap':return s.t>s.a*s.T+.06+b.j2*k.e*.75&&(s.early?u<s.b:1)&&!b.d?(b.d=1,{tap:[0,0]}):null;case'mash':if(s.t>b.next){b.next=s.t+k.g*(.8+R()*.4);return{tap:[0,0]}}return null;
 case'hold':return s.dn?null:{down:[0,0]};case'fill':if(!s.dn&&s.p<s.lo)return{down:[0,0]};if(s.dn&&s.p>(s.lo+s.hi)/2+b.j*.5)return{up:1};return null;
 case'catch':return{x:s.ox+b.j*70+(s.wob?Math.sin(s.t*3)*k.e*20:0)};case'dodge':return s.v>k.r*.9/(s.T/s.n)?{x:-s.os[s.k]*80}:null;
 case'bal':b.h=(b.h||[]);b.h.push([s.a,s.v]);if(b.h.length>Math.max(1,Math.round(k.r*36)))b.h.shift();return{x:Math.max(-150,Math.min(150,-(b.h[0][0]*150+b.h[0][1]*62)*(1+b.j*.6)))};
 case'track':b.h=(b.h||[]);b.h.push(s.ox);if(b.h.length>Math.max(1,Math.round(k.r*40)))b.h.shift();return{x:b.h[0]+b.j*40};
 case'pick':if(s.t>b.wait*2.2&&!b.d){b.d=1;const i=R()<k.e*.35?(s.c+1)%s.n:s.c;return{tap:SPOT(s,i)}}return null;
 case'stop':if(s.lock<=0&&Math.abs(s.ox-s.tg+b.j*50)<s.wd*.7&&s.t>(b.next||0)){b.next=s.t+.5;b.j=(R()-.5)*k.e;return{tap:[0,0]}}return null;
 case'beat':{const q=s.bt.find(q=>!q.h);if(q&&s.t>q.at-.05+b.j*.35&&b.last!==q){b.last=q;b.j=(R()-.5)*k.e;return{tap:[0,0]}}return null}
 case'dont':return R()<k.e*.0012?{tap:[0,0]}:null;case'scrub':return{down:[0,0],dx:(Math.sin(s.t*14)>0?1:-1)*k.s/60};case'pull':return s.open&&(s.t+s.w0)%s.per-s.per*(1-s.op)>k.r*.5?{down:[0,0],dx:s.d*6}:{up:1};case'slide':return{down:[0,0],dx:s.d*6};case'end':return s.no?null:{tap:[0,0]}}return null};
const KINDS={careless:{r:.52,e:.62,m:.085,g:.3,s:420},average:{r:.38,e:.36,m:.03,g:.25,s:620},skilled:{r:.24,e:.16,m:.006,g:.2,s:900}};
return { brain, KINDS } };
