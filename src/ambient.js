// Room sounds: a quiet one for each place, made here in code like every other sound (sound.js). There are no recordings.
// Short sounds (a drop, a piano note, a chirp) are worked out once and kept. A small clock then plays them at uneven times,
// and the steady ones are overlapping pieces from random spots, so nothing goes round in a loop you could notice.
// Sound (sound.js) says when it is on, and game.js says where the player is. To hear it differently, change SCENES. LEVEL makes them all equally loud on a phone.
const Ambient=(()=>{
 const SR=22050,TAU=Math.PI*2,rnd=()=>Math.random(),mix=(a,b)=>a+rnd()*(b-a),pick=l=>l[rnd()*l.length|0],hz=m=>440*2**((m-69)/12);
 const after=mean=>-Math.log(1-rnd()*.98)*mean; /* uneven gaps, like real drops */
 /* fill works the sound out. The big ones stop at every yield, so prep() below can spread them out and nothing on screen stumbles */
 const kept=new Map(),finish=e=>{while(e.it)if(e.it.next().done)e.it=null;return e.b};let slowly=false,going=null;
 const keep=(key,sec,fill,rate=SR)=>{let e=kept.get(key);if(!e){const n=Math.ceil(sec*rate),b=new AudioBuffer({length:n,sampleRate:rate,numberOfChannels:1}),it=fill(b.getChannelData(0),n);kept.set(key,e={b,it:it?.next?it:null})}if(slowly){going=e.it&&e;return e.b}return finish(e)};
 const soften=(d,a=.002,z=.02)=>{const n=d.length,A=a*SR|0,Z=z*SR|0;for(let i=0;i<A;i++)d[i]*=i/A;for(let i=0;i<Z;i++)d[n-1-i]*=i/Z};
 const level=(d,to=1)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=to/m};
 const lowpass=(d,f)=>{const a=1-Math.exp(-TAU*f/SR);let y=0;for(let i=0;i<d.length;i++)d[i]=y+=a*(d[i]-y)};
 const highpass=(d,f)=>{const a=1-Math.exp(-TAU*f/SR);let y=0;for(let i=0;i<d.length;i++){y+=a*(d[i]-y);d[i]-=y}};
 /* a ringing tone added into d: pitch, loudness, seconds to fade to a thousandth */
 const ring=(d,f,v,t60,at=0,wrap=false,ph=0)=>{if(f>SR*.45)return;const n=d.length,r=Math.exp(-6.9/(t60*SR)),c=2*r*Math.cos(TAU*f/SR),q=r*r,len=Math.min(wrap?n:n-at,t60*1.3*SR|0);let a=v*Math.sin(ph-TAU*f/SR)/r,b=v*Math.sin(ph-2*TAU*f/SR)/q;
  for(let i=0;i<len;i++){const y=c*a-q*b;b=a;a=y;d[wrap?(at+i)%n:at+i]+=y}};
 /* a tiny puff of noise */
 const tick=(d,at,v,t60,f,wrap=false)=>{const n=d.length,len=Math.min(wrap?n:n-at,t60*SR|0),a=1-Math.exp(-TAU*f/SR);let y=0,z=0;for(let i=0;i<len;i++){y+=a*(rnd()*2-1-y);z+=a*(y-z);d[wrap?(at+i)%n:at+i]+=v*z*Math.min(1,i/12)*Math.exp(-6.9*i/len)}};

 /* ---- the kept sounds ---- */
 const pink=()=>keep('pink',9,function*(d,n){const f=SR*.5|0,a=new Float32Array(n+f);let p=0,q=0,r=0;for(let i=0;i<n+f;i++){const w=rnd()*2-1;p=.99765*p+w*.099046;q=.963*q+w*.2965164;r=.57*r+w*1.0526913;a[i]=(p+q+r+w*.1848)*.12;if(i%4e4===0)yield}
  for(let i=0;i<n;i++)d[i]=i<f?a[i]*Math.sqrt(i/f)+a[n+i]*Math.sqrt(1-i/f):a[i]});
 const drop=k=>keep('drop'+k,.09,d=>{tick(d,0,.9,.022+.004*k,2300-k*170);ring(d,620+k*131,.22,.03+.004*k);ring(d,1310+k*173,.1,.016);soften(d,.0015)});
 const patter=()=>keep('patter',9,(d,n)=>{for(let i=0;i<9*55;i++){const v=.05+.5*rnd()**5;tick(d,rnd()*n|0,v,mix(.008,.024),mix(1300,3000),true)}});
 const plip=k=>keep('plip'+k,.13,(d,n)=>{let p=0;const f=520+k*85,L=.1*SR;for(let i=0;i<n;i++){p+=TAU*f*(1+.55*(i/L)**1.5)/SR;d[i]=Math.sin(p)*Math.exp(-i/(.022*SR))*Math.min(1,i/60)}soften(d)});
 const crackle=k=>keep('crackle'+k,.16,(d,n)=>{const c=1+k%4;for(let i=0;i<c;i++){const at=i?mix(.01,.09)*SR|0:0,v=i?mix(.25,.7):1;tick(d,at,v*1.3,mix(.006,.016),mix(1500,3400));ring(d,mix(420,1100),v*.16,.03,at)}soften(d,.001)});
 const pop=k=>keep('pop'+k,.2,d=>{tick(d,0,1.5,.03,1500);ring(d,250+k*45,.5,.09);ring(d,560+k*70,.22,.05);soften(d,.002)});
 const felt=m=>keep('felt'+m,5.2,function*(d){const f=hz(m),long=Math.min(6,5.6*(262/f)**.35);for(let k=1;k<10;k++){const p=k*f*Math.sqrt(1+.00035*k*k);if(p>4200)break;const v=k**-1.15*Math.exp(-p/1250),t=long/k**.75,h=rnd()*6;ring(d,p,v*.62,t*.55,0,false,h);ring(d,p+.22+.1*k,v*.38,t*1.25,0,false,h);yield}
  tick(d,0,.5,.06,420);soften(d,.009,.9);level(d,.7)});
 const china=k=>keep('china'+k,.42,d=>{const s=1+(k-2)*.09,hits=1+(k%3);for(let h=0;h<hits;h++){const at=(h?mix(.04,.075)*h:0)*SR|0,v=h?mix(.3,.55):1;ring(d,1240*s,v*.2,.12,at);ring(d,1985*s,v*.45,.2,at);ring(d,2890*s*mix(.99,1.01),v*.3,.14,at);ring(d,4310*s,v*.09,.06,at)}soften(d,.0025,.05)});
 /* a pan just off the boil: many small bubbles, some of them close together */
 const bubbles=()=>keep('bubbles',9,(d,n)=>{for(let c=0;c<9*24;c++){const o=rnd()*n|0,L=mix(.018,.045)*SR|0,f=mix(380,980),v=.12+.6*rnd()**3;let p=0;for(let i=0;i<L;i++){p+=TAU*f*(1+.4*i/L)/SR;d[(o+i)%n]+=v*Math.sin(p)*Math.sin(Math.PI*i/L)**2}}level(d,.7)});
 const tap=k=>keep('tap'+k,.06,d=>{tick(d,0,1.2,.022+.004*k,1250+k*170);ring(d,310+k*55,.16,.03);soften(d,.002)});
 /* one drop into deep water, with a round note in it */
 const bead=k=>keep('bead'+k,.42,(d,n)=>{let p=0;const f=[440,523.3,587.3,659.3,784][k];for(let i=0;i<n;i++){const t=i/SR;p+=TAU*f*(1+.16*Math.min(1,t/.05)**2)/SR;d[i]=(Math.sin(p)+.12*Math.sin(2*p))*Math.exp(-t*17)*Math.min(1,i/110)}tick(d,0,.12,.012,1500);soften(d,.003,.08)});
 /* a scrap of far-off talk: a voice's buzz through moving mouth shapes, then blurred so there are no words */
 const VOWELS=[[320,900],[430,1050],[560,1000],[620,1250],[500,1500],[380,1700],[300,1900],[470,1200]];
 const talk=k=>keep('talk'+k,1.3+(k*7%10)*.22,function*(d,n){const f0=[108,196,128,176,215,118,150,188,137,205,122,165][k%12],g=new Float32Array(n);let i=0,ph=0,v=pick(VOWELS),a1=0,a2=0,b1=0,b2=0,F1=v[0],F2=v[1],was=0;
  while(i<n){const L=mix(.11,.27)*SR|0,to=pick(VOWELS),loud=mix(.45,1),lift=mix(.94,1.13);for(let j=0;j<L&&i<n;j++,i++){const u=j/L,f=f0*lift*(1.08-.2*i/n)*(1+.015*Math.sin(i*TAU*5/SR));ph=(ph+f/SR)%1;F1+=(to[0]-F1)*.0012;F2+=(to[1]-F2)*.0012;
    const s=(ph<.6?Math.sin(Math.PI*ph/.6)**2:0)-.3+(rnd()-.5)*.05,r1=.985,r2=.978;const x=(s-was*.94)*(.12+.88*Math.sin(Math.PI*u)**.8)*loud;was=s;
    const y1=x*.03+2*r1*Math.cos(TAU*F1/SR)*a1-r1*r1*a2;a2=a1;a1=y1;const y2=x*.03+2*r2*Math.cos(TAU*F2/SR)*b1-r2*r2*b2;b2=b1;b1=y2;g[i]=y1*.5+y2*5}
   yield;
   if(rnd()<.18)i+=mix(.05,.16)*SR|0}
  for(let j=0;j<n;j++)d[j]=g[j];lowpass(d,1500);lowpass(d,1900);highpass(d,560);highpass(d,420);highpass(d,300);soften(d,.08,.2);level(d,.7)});
 const chirp=k=>keep('chirp'+k,.3,(d,n)=>{const [f,p,gap]=[[2780,6,.03],[3240,4,.036],[2520,7,.028]][k],L=gap*.72*SR|0;let q=0;for(let j=0;j<p;j++)for(let i=0,o=j*gap*SR|0;i<L&&o+i<n;i++){q=TAU*f*(1-.012*i/L)/SR*(i)+j;d[o+i]=Math.sin(q)*Math.sin(Math.PI*i/L)**1.5*(.55+.45*j/p)}});
 const field=()=>keep('field',9,function*(d,n){for(let c=0;c<9;c++){const f=mix(2350,3500),v=mix(.2,1)**2,per=mix(.5,.95),p=3+c%4;for(let t=rnd()*per;t<9;t+=per*mix(.96,1.05))for(let j=0;j<p;j++){const o=(t+j*.032)*SR|0,L=.024*SR|0;for(let i=0;i<L;i++)d[(o+i)%n]+=v*Math.sin(TAU*f*i/SR)*Math.sin(Math.PI*i/L)**1.5}yield}level(d,.6)});
 const owl=()=>keep('owl',2.7,(d,n)=>{for(const [t,L,v,f] of[[0,.38,.8,372],[.62,.13,.55,366],[.84,.42,1,380],[1.62,.62,.85,370]]){let p=0;const o=t*SR|0,m=L*SR|0;for(let i=0;i<m&&o+i<n;i++){const u=i/m;p+=TAU*f*(.93+.07*Math.min(1,u*5)-.035*u*u)/SR;d[o+i]+=v*Math.sin(Math.PI*u**.7)**1.1*(Math.sin(p)+.13*Math.sin(2*p)+.04*Math.sin(3*p))}}level(d,.7)});
 /* a warm held note that joins up with itself exactly, so it can be held for as long as we like */
 const warm=m=>keep('warm'+m,6,function*(d,n){const f=hz(m);for(let k=1;k<7;k++)for(let j=0;j<(k<3?11:7);j++){const c=k*f*2**((mix(-1,1)+mix(-1,1))*9/1200),e=Math.round(c*6)/6,w=TAU*e/SR,v=k**-1.3,q=rnd()*TAU,co=2*Math.cos(w);let a=v*Math.sin(q-w),b=v*Math.sin(q-2*w);for(let i=0;i<n;i++){const y=co*a-b;b=a;a=y;d[i]+=y}yield}level(d,.7)});

 /* ---- one place, playing ---- */
 const echo=x=>keep('echo'+x.sampleRate,1.6,function*(c,n){const r=x.sampleRate;{let y=0,z=0;for(let i=.012*r|0;i<n;i++){const t=i/r,a=1-Math.exp(-TAU*(3600*Math.exp(-t*1.5)+350)/r);y+=a*(rnd()*2-1-y);z+=a*(y-z);c[i]=z*Math.exp(-t*3.5)*Math.min(1,(n-i)/(r*.4))*Math.min(1,(i/r-.012)/.02);if(i%2e4===0)yield}}},x.sampleRate); /* the echo of a room */
 class Place{
  constructor(x,to,name){this.x=x;this.live=new Set();this.nodes=[];this.jobs=[];this.count=0;this.out=this.gain(0,null);this.out.connect(to);this.trim=this.gain(LEVEL[name]??1,this.out);this.f=[0,0,0,1];this.t0=x.currentTime+.06;SCENES[name](this)}
  node(n,to){this.nodes.push(n);if(to)n.connect(to);return n}
  gain(v,to=this.trim){const g=this.x.createGain();g.gain.value=v;return this.node(g,to)}
  filter(type,f,q=.6,to=this.trim){const b=this.x.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return this.node(b,to)}
  echo(v,to=this.trim){const c=this.x.createConvolver();/* one side only: half the work, and a phone speaker is one side anyway */c.channelCount=1;c.channelCountMode='explicit';c.buffer=echo(this.x);this.node(c,this.gain(v,to));return c}
  /* do something again and again: it says how long until next time */
  every(first,run){this.jobs.push({t:this.t0+first,run})}
  /* let a setting drift about, never landing twice in the same spot */
  drift(p,lo,hi,sec){p.value=mix(lo,hi);this.every(rnd()*sec,t=>{p.setTargetAtTime(mix(lo,hi),t,sec*.45);return sec*mix(.6,1.5)})}
  /* one kept sound, once */
  hit(b,t,v,{rate=1,pan=0,to=this.trim,wet}={}){const x=this.x,s=x.createBufferSource(),g=x.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);let e=g;if(pan&&x.createStereoPanner){e=x.createStereoPanner();e.pan.value=pan;g.connect(e)}e.connect(to);if(wet)e.connect(wet);this.hold(s,[g,e]);s.start(Math.max(t,x.currentTime));return s}
  hold(s,l){this.count++;this.live.add(s);s.onended=()=>{this.live.delete(s);s.disconnect();l.forEach(n=>n.disconnect())}}
  /* a steady wash: overlapping pieces from random spots, so there is no loop to hear */
  wash(b,to,v=1){this.every(0,t=>{const x=this.x,over=1.4,len=mix(4.5,6.5),s=x.createBufferSource(),g=x.createGain(),up=new Float32Array(17),r=mix(.93,1.07);for(let i=0;i<17;i++)up[i]=v*Math.sin(i/16*Math.PI/2);const down=up.slice().reverse();s.buffer=b;s.loop=true;s.playbackRate.value=r;t=Math.max(t,x.currentTime);g.gain.setValueAtTime(0,t);g.gain.setValueCurveAtTime(up,t,over);g.gain.setValueCurveAtTime(down,t+len,over);s.connect(g).connect(to);this.hold(s,[g]);s.start(t,rnd()*b.duration);s.stop(t+len+over+.02);return len})}
  run(until){const n=this.x.currentTime;for(const j of this.jobs){if(j.t<n-.5)j.t=n;while(j.t<until)j.t+=Math.max(.01,j.run(j.t))}}
  now(){const[a,b,s,l]=this.f,u=Math.min(1,Math.max(0,(this.x.currentTime-s)/l));return a+(b-a)*u}
  fade(to,sec){const t=this.x.currentTime,v=this.now(),p=this.out.gain;p.cancelScheduledValues(t);p.setValueAtTime(v,t);p.linearRampToValueAtTime(to,t+sec);this.f=[v,to,t,sec]}
  end(){this.jobs=[];for(const s of this.live){s.onended=null;try{s.stop()}catch{}s.disconnect()}this.live.clear();this.nodes.forEach(n=>n.disconnect());this.nodes=[]}
 }

 const SCENES={
  money(p){
   const far=p.filter('lowpass',1900,.5),cut=p.filter('highpass',260,.5,far),near=p.gain(.5);p.wash(pink(),cut,.24);p.drift(far.frequency,1300,2300,5);
   const pat=p.filter('lowpass',3000,.5,near);p.wash(patter(),pat,.8);p.drift(near.gain,.32,.62,4);
   let gust=1;p.every(2,()=>{gust=mix(.45,1.7);return mix(3,8)});
   p.every(.2,t=>{p.hit(drop(rnd()*8|0),t,.07+.3*rnd()**3,{rate:mix(.8,1.25),pan:mix(-.6,.6)});return .03+after(.3/gust)});
   p.every(mix(3,5),t=>{let u=t;const n=3+rnd()*6|0,side=mix(-.5,.5),k=rnd()*5|0;for(let i=0;i<n;i++){p.hit(plip(Math.min(6,k+(rnd()*3|0))),u,mix(.05,.13)*(1-i/n*.5),{rate:mix(.9,1.1),pan:side});u+=mix(.09,.42)}return mix(9,21)})},
  rel(p){
   const low=p.filter('lowpass',620,.4),cut=p.filter('highpass',240,.5,low),burn=p.gain(.5,cut);p.wash(pink(),burn,.8);p.every(0,t=>{burn.gain.setTargetAtTime(mix(.34,.78),t,.16);return mix(.12,.5)});
   const air=p.filter('bandpass',900,.5),lick=p.gain(.1,air);p.wash(pink(),lick,.7);p.drift(lick.gain,.12,.42,1.3);
   let hot=1;p.every(1,()=>{hot=rnd()<.3?mix(1.8,3.4):mix(.35,1.1);return mix(.8,4)});
   p.every(.3,t=>{p.hit(crackle(rnd()*12|0),t,.05+.42*rnd()**3.2,{rate:mix(.7,1.2),pan:mix(-.35,.35)});return .02+after(.34/hot)});
   p.every(mix(2,4),t=>{p.hit(pop(rnd()*4|0),t,mix(.16,.36),{rate:mix(.8,1.2),pan:mix(-.25,.25)});return mix(3.5,11)})},
  mine(p){
   const wet=p.echo(.55),soft=p.filter('lowpass',2300,.4);soft.connect(wet);
   const H={D:[[50,57],[66,69,73],[74,76,78,81],['B','G','E']],B:[[59],[62,66,69],[73,74,76,78],['G','E','G']],G:[[55],[59,62,66],[71,74,78,81],['D','A','E']],E:[[52,59],[62,66,67],[71,74,76,78],['A','G']],A:[[57],[62,64,69],[71,73,74,76],['D','D','B']]};
   const N=(m,t,v)=>{const root=Math.round(m/3)*3;p.hit(felt(root),t,v*mix(.86,1.1),{rate:2**((m-root)/12),pan:(m-68)/45,to:soft})};
   let c='D',mel=76;
   p.every(.15,t=>{const[low,mid,top,next]=H[c],pulse=mix(.56,.7);let u=t;if(rnd()<.86)N(pick(low),u,.3);u+=pulse*pick([1,1,2]);
    for(const m of mid.slice().sort(()=>rnd()-.5).slice(0,rnd()<.6?2:1).sort()){N(m,u,.2);u+=rnd()<.35?mix(.03,.07):pulse}
    const n=pick([0,1,1,2,2,3,4]);for(let i=0;i<n;i++){const near=top.slice().sort((a,b)=>Math.abs(a-mel)-Math.abs(b-mel)).filter(m=>m!==mel);mel=near[rnd()<.72?0:1];N(mel,u+mix(-.02,.03),mix(.17,.27));u+=pulse*pick([1,1,1.5,2,3])}
    if(rnd()<.8)c=pick(next);return u-t+mix(.7,2.2)})},
  work(p){
   const wet=p.echo(.75),room=p.filter('bandpass',560,.4);p.wash(pink(),room,.12);
   for(let i=0;i<7;i++){const r=mix(.9,1.1),pan=mix(-.7,.7),v=[.3,.26,.22,.2,.17,.15,.13][i];p.every(mix(0,1.6),t=>{const b=talk(rnd()*12|0),q=r*mix(.95,1.06);p.hit(b,t,v*mix(.6,1.1),{rate:q,pan,wet});return b.duration/q+(rnd()<.3?mix(1.5,4.5):mix(.15,.9))})}
   p.every(1.8,t=>{const n=rnd()<.3?2:1;for(let i=0;i<n;i++)p.hit(china(rnd()*6|0),t+i*mix(.25,.6),mix(.025,.075),{rate:mix(.85,1.1),pan:mix(-.7,.7),wet});return 1+after(3.6)});
   /* somebody still typing, a few desks away */
   p.every(mix(3,5),t=>{let u=t;const pan=mix(-.6,.6);for(let i=0,n=4+rnd()*11|0;i<n;i++){p.hit(tap(rnd()*5|0),u,mix(.03,.075),{rate:mix(.9,1.12),pan,wet});u+=rnd()<.12?mix(.3,.6):mix(.09,.2)}return u-t+mix(4,12)});
   /* the milk steamer, far behind the counter */
   const st=p.gain(0,null),sf=p.filter('bandpass',1500,.9,st);p.wash(pink(),sf,1);st.connect(wet);
   p.every(mix(6,9),t=>{const L=mix(2.2,4.2),v=mix(.05,.085);st.gain.setTargetAtTime(v,t,.35);sf.frequency.setValueAtTime(1250,t);sf.frequency.linearRampToValueAtTime(1750,t+L);st.gain.setTargetAtTime(0,t+L,.3);return L+mix(16,34)})},
  kitchen(p){
   const wet=p.echo(.3),low=p.filter('bandpass',620,.45),sim=p.gain(.3,low);p.wash(pink(),sim,.45);p.every(0,t=>{sim.gain.setTargetAtTime(mix(.2,.42),t,.25);return mix(.2,.8)});
   const pan=p.gain(.3),lid=p.filter('lowpass',1500,.5,pan);p.wash(bubbles(),lid,.9);p.drift(pan.gain,.14,.46,2.6);
   p.every(2.2,t=>{const n=1+rnd()*2|0;for(let i=0;i<n;i++)p.hit(china(rnd()*6|0),t+i*mix(.2,.7),mix(.02,.05),{rate:mix(.78,1),pan:mix(-.5,.5),wet});return mix(5,13)});
   /* the lid of the pan, now and then */
   p.every(mix(5,8),t=>{let u=t;const r=mix(.62,.7);for(let i=0,n=3+rnd()*4|0;i<n;i++){p.hit(china(2),u,mix(.008,.018),{rate:r*mix(.98,1.02),pan:.3});u+=mix(.09,.2)}return mix(14,28)})},
  health(p){
   const wet=p.echo(.95),g=p.gain(.3),b=p.filter('bandpass',470,.7,g);p.wash(pink(),b,.42);p.drift(g.gain,.1,.42,2.2);p.drift(b.frequency,360,640,3);
   /* a slow lap against the side of the tub */
   const lap=p.gain(0),lf=p.filter('bandpass',900,.8,lap);p.wash(pink(),lf,.8);lap.connect(wet);p.every(1.5,t=>{const v=mix(.06,.2),L=mix(.7,1.3);lap.gain.setTargetAtTime(v,t,L*.35);lf.frequency.setTargetAtTime(mix(820,1150),t,L*.4);lap.gain.setTargetAtTime(.012,t+L,L*.6);lf.frequency.setTargetAtTime(600,t+L,L*.6);return mix(3,6.5)});
   let k=2;p.every(.5,t=>{k=pick([0,1,2,3,4].filter(i=>i!==k));const pan=mix(-.45,.45);p.hit(bead(k),t,mix(.07,.16),{rate:mix(.995,1.005),pan,wet});if(rnd()<.28)p.hit(bead(Math.max(0,k-1)),t+mix(.22,.5),mix(.03,.07),{pan,wet});return mix(1.7,5.2)})},
  garden(p){
   const wet=p.echo(.8),br=p.gain(.3),b=p.filter('bandpass',480,.6,br);p.wash(pink(),b,.45);p.drift(br.gain,.14,.46,4);p.drift(b.frequency,380,620,5);
   const lg=p.gain(.05),l=p.filter('bandpass',1700,.6,lg);p.wash(pink(),l,.5);p.drift(lg.gain,.015,.085,3);
   p.wash(field(),p.filter('lowpass',3600,.5),.035);
   for(const[k,per,v,pan]of[[0,.62,.055,-.45],[1,.47,.026,.55],[2,.78,.035,.15]]){let up=0;p.every(mix(.2,1.5),t=>{if(up<=0){up=8+rnd()*22|0;return mix(1.2,5)}up--;p.hit(chirp(k),t,v*mix(.75,1.05)*Math.min(1,(up+2)/4),{rate:mix(.995,1.005),pan,wet:k===2?wet:undefined});return per*mix(.95,1.06)})}
   p.every(mix(4,6),t=>{p.hit(owl(),t,mix(.045,.07),{rate:mix(.97,1.03),pan:mix(-.6,.6),wet});return mix(17,36)})},
  hall(p){
   const lp=p.filter('lowpass',1100,.4);p.drift(lp.frequency,800,1600,7);
   const V=[[55,60,64,71],[57,60,64,71],[57,60,65,67],[55,62,65,69],[55,59,64,71],[57,60,64,69],[59,62,67,69]];let v=V[0],first=true;
   p.every(0,t=>{const L=mix(10,15),x=p.x;v.forEach((m,i)=>{const r=m<61?58:m<67?64:69,s=x.createBufferSource(),g=x.createGain(),up=first?.8:mix(2.6,4),on=Math.max(t+(first?0:i*mix(.3,.9)),x.currentTime),off=t+L+i*.4;s.buffer=warm(r);s.loop=true;s.playbackRate.value=2**((m-r)/12);g.gain.setValueAtTime(0,on);g.gain.linearRampToValueAtTime(.16*mix(.7,1),on+up);g.gain.setTargetAtTime(0,off,1.5);let e=g;s.connect(g);if(x.createStereoPanner){e=x.createStereoPanner();e.pan.value=[-.4,.35,-.15,.45][i];g.connect(e)}e.connect(lp);p.hold(s,[g,e]);s.start(on,rnd()*6);s.stop(off+10)});
    first=false;v=pick(V.filter(w=>w!==v));return L})}};
 /* what each place needs worked out before it can start. It is done in small steps, so a door that is swinging doesn't stumble */
 const upTo=(f,n)=>Array.from({length:n},(_,i)=>()=>f(i)),NEEDS={hall:()=>[58,64,69].map(m=>()=>warm(m)),mine:()=>[echo,...[51,54,57,60,63,66,69,72,75,78,81].map(m=>()=>felt(m))],kitchen:()=>[echo,pink,bubbles,...upTo(china,6)],garden:()=>[echo,pink,field,owl,...upTo(chirp,3)],
  rel:()=>[pink,...upTo(crackle,12),...upTo(pop,4)],work:()=>[echo,pink,...upTo(talk,12),...upTo(china,6),...upTo(tap,5)],health:()=>[echo,pink,...upTo(bead,5)],money:()=>[pink,patter,...upTo(drop,8),...upTo(plip,7)]};
 /* measured so that all of them sound equally loud on a phone, well under a voice */
 const LEVEL={hall:.53,mine:.51,kitchen:.67,garden:1.08,rel:.37,work:.38,health:1.47,money:.56};

 /* ---- which one plays ---- */
 const TALK=.62,READ=.5,FADE=1.8;let x=null,to,now=null,name='',place='hall',talking=false,reading=false,clock=0,soon=0,turn=0;const old=new Set();
 const how=()=>(talking?TALK:1)*(reading?READ:1);
 const leave=(p,sec)=>{old.add(p);p.fade(0,sec);setTimeout(()=>{p.end();old.delete(p)},sec*1000+150)};
 const quiet=sec=>{turn++;clearTimeout(soon);clearInterval(clock);clock=0;[...old,now].forEach(p=>p&&leave(p,sec));now=null;name=''};
 const start=k=>{if(now)leave(now,FADE);name=k;now=new Place(x,to,k);now.run(x.currentTime+1.6);now.fade(how(),FADE);if(!clock)clock=setInterval(()=>now?.run(x.currentTime+1.6),400)};
 /* a few thousandths of a second of work at a time */
 /* the first time a place is needed, the work waits until a walk through a door has landed. After that it is kept, and starts on the way */
 const made=new Set(),moving=()=>document.body.classList.contains('going')||document.documentElement.classList.contains('strolling');
 const prep=(k,still,done)=>{const l=NEEDS[k]();let e=null;const step=()=>{if(!still())return;if(!made.has(k)&&moving())return soon=setTimeout(step,60);const t=performance.now();do{if(e){if(e.it.next().done){e.it=null;e=null}}else if(l.length){slowly=true;going=null;l.shift()(x);slowly=false;e=going}else{made.add(k);return done()}}while(performance.now()-t<5);soon=setTimeout(step,10)};step()};
 /* a short wait first: somebody swiping past three rooms only hears the one they stop at */
 const tune=(wait=160)=>{if(!x||document.hidden)return;clearTimeout(soon);const me=++turn,k=place;if(k===name)return now.fade(how(),.8);soon=setTimeout(()=>prep(k,()=>me===turn,()=>start(k)),wait)};
 return{SCENES,NEEDS,LEVEL,Place,get playing(){return name},get level(){return now?now.f[1]:0},get busy(){return[now,...old].reduce((a,p)=>a+(p?.live.size||0),0)},
  on(ctx){if(x===ctx)return;x=ctx;if(!to){to=x.createBiquadFilter();to.type='highpass';to.frequency.value=120;to.Q.value=.6;to.connect(x.destination)}tune(0)},
  off(sec=.5){quiet(sec);x=null},
  go(k,talk){if(!SCENES[k]||k===place&&talk===talking)return;place=k;talking=talk;tune()},
  read(v){if(v===reading)return;reading=v;if(now)now.fade(how(),v?.35:1.2)}};
})();
