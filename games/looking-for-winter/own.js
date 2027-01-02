// Looking for Winter: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 // until the first press a hand drives the van about: it cranks the freezer, pumps the engine, scoops at the hatch, catches parcels and sends
 // somebody to another place. A new road every quarter of a minute, and now and then thirsty camels or the sun itself
 show:(()=>{
  const LEGS=[[0,['folk','sky'],[0,1,2],0],[1,['sky','gulls'],[0,3,4],2],[0,0,[0,2,1],3],[2,['folk','breeze'],[0,5,3],1],[4,0,[0,7,1],4],[3,['sky','folk'],[0,6,2],5],[4,['folk','gulls'],[0,4,7],3],[1,0,[0,1,5],1]];
  let kept=null,leg=0,left=0,won=0,job=null,wait=0,last=-1,sent=0,hx=0,hy=0,tx=0,ty=0,down=0,draw=null;
  const clean=()=>{closeCard();closePanel();fx=[];later=[];hello2=null;sel=null;TC=null;toastT=0;$('toast').replaceChildren();flash=0;shake=0;vanC=null;V.show=null;V.hit=0;hint.t=0;asleep=false;showCold=s.cold;showCoin=M.coins};
  const road=()=>{
    const[l,good,crew,paint]=LEGS[leg++%LEGS.length],m=fresh(Math.random()*1e9);
    Object.assign(m,{l,paint,crew:[...crew],met:[...crew],k:good?2:7,at:good?1:2,cold:72,coins:M===kept.M?12:M.coins,tut:1048575,road:good||[],next:good?'huts':null,cards:{bus:1},fit:['bell','ladder','parasol'].slice(0,1+leg%3),fl:['vanilla','mint','berry'],tubs:['vanilla','mint','berry']});
    M=m;s=start(m);s.heat=40;s.v=1;Object.assign(s.T,{c:.3,a:1,g:6,h:7,sing:5,eat:8});if(s.b&&s.b.k==='sun')s.b.r=1;if(s.b&&s.b.k==='camel')for(const c of s.b.c)c.back=Math.min(c.back,.3+c.i*.7);
    left=good?330:500;won=0;job=null;wait=3;sent=60;last=-1;clean();if(leg>1)hail()};
  const spot=i=>[toX(THING[i][0]),toY(THING[i][1])],busy=i=>s.crew.some(p=>p.st===i&&!p.go.length);
  // what wants doing now: a tap, a place to hold, or somebody to carry over
  const choose=()=>{
    const b=s.b,tap=(at,f)=>({at,f,n:5});
    if(s.gull&&s.gull.on)return tap(()=>[toX(66),toY(-134)],()=>shoo(s));
    if(s.leak>.4)return tap(()=>[toX(37),toY(-90)],()=>fix(s));
    const a=s.air.find(a=>a.p>.14&&a.p<.6);if(a)return tap(()=>s.air.includes(a)?[airX(a),airY(a)]:null,()=>tapAir(s,a.id));
    if(b&&b.k==='camel'&&last!==9){const c=b.c.find(c=>!c.full&&c.back<=0);if(c){last=9;return tap(()=>[toX(CX(c.i)-16),toY(-36)],()=>BOSS.camel.tap(s,b,c.i))}}
    if(b&&b.k==='dust'){const i=s.dusty.findIndex(d=>d>0);if(i>=0)return tap(()=>spot(i),()=>BOSS.dust.tap(s,b,i))}
    const hold=(i,r)=>{last=i;return{at:()=>spot(i),st:i,n:Math.round(r*17.2)+2}};
    if(b&&b.k==='sun')return hold([FZ,HA,RO][b.ph],2);
    if(b&&b.k==='camel')return hold(HA,2);
    if(sent<=0&&s.crew.length>1){sent=150;const to=[HA,RO,FZ,EN].find(i=>!busy(i)&&i!==last),p=s.crew.find(p=>p.st!==WH&&!p.go.length&&!p.off);if(p&&to!=null)return{at:()=>[toX(p.x),toY(p.y-30)],to,id:p.id,n:26}}
    if(s.cust.length&&last!==HA)return hold(HA,Math.min(3,s.cust.length+.1));
    if(s.heat>46&&last!==EN)return hold(EN,2);
    if(s.cold<82&&last!==FZ)return hold(FZ,2);
    return last===WH?hold(s.cust.length?HA:s.heat>30?EN:FZ,2):hold(WH,2)};
  return{
   start(){kept={M,s,later,V:{...V},asleep};draw=drawHint;leg=0;hx=tx=w*.62;hy=ty=botY-30;
    drawHint=()=>{hx+=(tx-hx)*.17;hy+=(ty-hy)*.17;glove(hx,hy,down?.5+.5*sin(V.t*11):0)};road()},
   step(){
    if(card)closeCard();
    if(s.ph==='card'){later=[];down=0;if(s.own.st>=0)free(s);if(++won>34)road();return}
    if(!shown()||--left<0||s.ph==='drive'&&s.x>s.len-2.5)return road();
    // never in trouble: a little cold and a little calm, out of sight
    if(s.cold<34)s.cold+=.25;if(s.heat>70)s.heat-=.5;sent--;
    if(!job){down=0;if(--wait>0)return;job=choose();job.i=0}
    const at=job.at();if(!at){job=null;wait=2;return}
    if(job.i<27||job.to==null||job.i===0)[tx,ty]=at;
    if(!job.i&&Math.hypot(tx-hx,ty-hy)>16)return;
    job.i++;down=1;
    if(job.f){if(job.i===2)job.f();if(job.i>=job.n){job=null;wait=3}}
    else if(job.st!=null){if(job.i===1)grab(s,job.st);if(job.i>=job.n){free(s);job=null;wait=5}}
    else{if(job.i>6)[tx,ty]=[toX(PX[job.to]),toY(job.to===RO?-150:-40)];if(job.i===20)send(s,job.id,job.to);if(job.i>=job.n){job=null;wait=5}}},
   end(){
    // the real van comes back just as it was; whoever is new starts on the first road
    const k=kept;kept=null;free(s);drawHint=draw;M=k.M;s=k.s;clean();later=k.later;V.turn=k.V.turn;paintCard();hint.t=0;
    if(s.ph==='tow')showTow();else enter()}}})(),
 tell:()=>`They are in ${LAND[M.l].n}, ${M.home?'taking Winter home':'looking for winter'}. The van has ${Math.round(s.cold)} cold and ${M.coins} coins.`
});
