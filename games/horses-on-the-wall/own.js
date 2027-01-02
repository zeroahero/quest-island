// Horses on the Wall: what the feed needs to know (see shared/page.js).
let kept=null,shows=0,leapAt=0;
/* a steady hand on the drum, a few hundredths of a second off now and then, like anybody's. The game calls it before each small step of its clock */
const drummer=S=>{if(S.phase==='stand'||S.phase==='wait'){press(S);letGo(S);return}if(S.phase!=='ride')return;
 const D=S.down&&S.down.b;if(D&&D.kind==='hold'&&D.st===2){if(S.p>=D.i+D.len)letGo(S);return}
 for(let k=S.nb;k<S.T.beat.length;k++){const b=S.T.beat[k];if(b.i>S.p+1)break;if(b.call||b.st)continue;if(b.kind==='turn'){if(S.p>b.i-.6){press(S);slide(S,-S.dir);letGo(S)}break}
  if(S.p>=b.i+(b.i*7%5-1.5)*.012*S.rate*S.m){press(S);if(b.kind==='tap')letGo(S)}break}};
/* somewhere in the middle of a good ride: a few run along already, flowers grow behind, and a leap comes up */
const gallop=()=>{const old=kept.B.rides||kept.B.done.length,R=RIDE[clamp(kept.B.at,0,ENDING-1)],n=shows++;
 const s=start(B,{ride:0});s.at=old?clamp(kept.B.at,0,ENDING-1):0;s.R={c:old?R.c:0,name:R.name,g:['wtcg','tcg','wtcg'][n%3],f:old?['jrjsjlj','sjrjj','jljrsj'][n%3]:['jjjjjj','jjjj','jjjjj'][n%3],len:old?110:95,dare:'row60'};
 s.T=layOut(s.R,B,n*37+s.at*101+5);s.first=false;s.asleep=0;s.phase='ride';s.p=0;s.max=6;s.named=1;put(s);S.named=1;drive=drummer;
 const L=S.T.beat.filter(b=>b.kind==='hold'&&b.air);leapAt=(L[1]||L[0]).i;for(let i=0;i<120*60&&S.phase==='ride'&&S.p<leapAt-5;i++){drive(S);step(S);if(S.ev.length)events()}
 segN=S.T.beat.filter(b=>b.kind==='turn'&&b.up).length;vd=S.dir;turnT=9;parts.length=pops.length=0;for(const b of blooms)b.t=1;shake=flash=0;heat=1;ZC=ZG[slotAt(S,S.p).g];S.mv=1;HX=W>700?W*(vd>0?.34:.66):W*(vd>0?.32:.68)};
/* somebody new rides on from here. What is in sight stays, with nothing in it to drum, and then their first ride begins. The others fall back into the rock */
const rideOn=was=>{const N=start(B),T=was.T,k=Math.max(0,Math.floor(was.p)-12),near=was.p+W*.7/(66*zoom);let c=Math.min(T.end,Math.floor(was.p)+7);for(const q of T.secs)if(q.kind==='leap'&&q.from<near&&q.to>c)c=q.to+1;c=Math.min(c,T.slot.length);
 const slot=T.slot.slice(k,c),n=slot.length,z=slot[n-1],u=z.u+z.len,m=T.secs.length,beat=T.beat.filter(b=>b.i>k&&b.i<c);
 for(const b of beat){if(b.st===0||b.st===2)b.st=1;b.i-=k}for(const q of T.secs){q.from-=k;q.to-=k;q.on=2}
 for(const s of N.T.slot)slot.push({...s,u:s.u+u,s:s.s?s.s+m:0});for(const b of N.T.beat)beat.push({...b,i:b.i+n,s:b.s?b.s+m:0});
 N.T={...N.T,slot,beat,secs:[...T.secs,...N.T.secs.map(q=>({...q,id:q.id+m,from:q.from+n,to:q.to+n}))],end:slot.length-1,far:N.T.far+u};
 N.p=was.p-k;N.phase='ride';N.asleep=0;N.rise=3;N.m=1;N.rate=was.rate;N.mv=was.mv;N.dir=was.dir;N.named=1;N.nameT=0;
 const t=fireT,off=was.herd.map(q=>({id:q.id,n:q.n,get t(){return .9-Math.max(0,fireT-t)},set t(v){}}));N.herd=off;setTimeout(()=>{N.herd=N.herd.filter(q=>!off.includes(q))},1000);
 S=N;sent=-1;pops.length=0;compose()};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>rest?48:0,
 tell:told,
 show:{
  start(){kept={B,S,rest};B=JSON.parse(JSON.stringify(B));B.seen={tap:1,hold:1,turn:1,rest:1,herd:1,foal:1};B.charm='';if(!B.rides&&!B.done.length)for(const id of ['rust','button','chalk','midnight','speck','honey'])B.horses[id]={t:0};
   panel=rest=null;buttons=[];lay();gallop()},
  step(){idle=0;if(S.phase==='done'||S.p>S.T.end-9)gallop()},
  end(){const was=S,k=kept;kept=null;drive=null;B=k.B;cardIn=0;S.down=null;S.ev.length=0;
   if(!B.rides&&!B.done.length){if(was.phase==='ride')rideOn(was);else put(start(B));return}
   put(k.S);pops.length=0;if(k.rest)openRest(k.rest.res)}
 }
});
