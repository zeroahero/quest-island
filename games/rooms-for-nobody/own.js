// Rooms for Nobody: what the feed needs to know (see shared/page.js). Written by hand.
/* the house that runs itself until the first press. SHOW: what was there before, and how far the day has got */
let SHOW=null;
const showClear=()=>{ptr=null;sel=null;PV=[];TM=[];DR=JO=NW=EV=null;air=[];fly=[];MODE='house';say.hidden=true;toastE.hidden=true;toastT=0;insLeave=0;flood=0;vel=0;idle=0;if(CARD){veil.hidden=true;CARD=null;cardE.textContent=''}};
/* a house with nine rooms and six friends, never the same twice. Third day: somebody knocks who is not what they seem */
const showHouse=()=>{m=fresh((Math.random()*2e9)|0);const mix1=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),ids=mix1(PEOPLE.filter(p=>!RARE[p.id]&&p.id!=='voice').map(p=>p.id)),ks=mix1(['music','wash','lamp','stove','play','books','green','kitchen','snow','stage','fountain','puppet','post']);
 m.rooms=Array.from({length:9},(_,i)=>({k:ks[i],who:i<7&&i!==3?ids[i]:null}));m.rooms.forEach(r=>{if(r.who)m.L[r.who]={st:0,h:-99,note:0,since:1}});m.day=2;m.fakeRun=2;m.jobRun=Math.floor(Math.random()*8);m.res={j:12,q:12,r:12,w:3};m.mailed=MAIL.map((_,i)=>i);m.skip=Object.keys(RARE);/* the rare ones stay a surprise */m.small=1;m.insp=2;m.flood=1;m.did={in:1,no:1,odd:1,flip:1,move:1,eve:1,morn:1,lamp:1,note:1};newDay(m);m.news=[];refeel();camGo(HX+110,1);dusk=0;Object.assign(SHOW,{t:0,jobs:0,moved:0,to:null});barShow()};
/* a finger on a small job, twenty times a second */
const showJob=(t,o)=>{const j=JB[t.k],slide=(x,v)=>{if(!t.on)j.down(t,x,170);j.move(t,t.lx+clamp(x-t.x,-v,v))};o.tap=(o.tap||0)-.05;
 if(t.k==='pump'){if(!t.on){if(!t.wait&&o.tap<=0)j.down(t)}else if(t.lv>=t.goal[t.p]-.015){j.up(t);o.tap=.9}}
 else if(t.k==='nail'){if(t.hit<=0&&o.tap<=0&&Math.abs(Math.cos(t.a))<.2){j.down(t);o.tap=.7}}
 else if(t.k==='saw'){if(!o.dir)o.dir=1;if(t.x>=288)o.dir=-1;if(t.x<=72)o.dir=1;if(!t.on)j.down(t,180);if(!t.fin)j.move(t,t.lx+o.dir*20)}
 else if(t.k==='drops'){const d=t.d.filter(d=>!d.o).sort((a,b)=>b.y-a.y)[0];if(d)slide(d.x,17)}
 else if(t.k==='fuse'){if(t.show>=t.seq.length&&t.tm<=0&&!t.end&&o.tap<=0){j.down(t,60+80*t.seq[t.at],130);o.tap=.35}}
 else if(t.k==='roll'){if(t.p<t.n&&!t.fin){if(o.row!==t.p){o.row=t.p;o.dir=t.x>180?-1:1}if(!t.on)j.down(t,t.x);j.move(t,t.lx+o.dir*17)}}
 else if(t.k==='tune'){if(t.p<t.n)slide(t.goal[t.p],6)}
 else if(t.k==='dust'){const i=t.s.findIndex(s=>s.k==='bun'&&s.u0-s.u>.3);if(i>=0&&o.tap<=0){j.down(t,(i%3)*120+60,i>2?250:90);o.tap=.25}}
 jobEv()};
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true, // only taps, holds and sideways slides are the game's: a flick anywhere may leave, at any moment
 rest:()=>CARD?60:0,
 tell:()=>state(),
 // a day in the house: find what is odd and send it away, let a friend in, move somebody, mend something, evening, a lamp at night
 show:{
  start(){SHOW={m,alt};alt=null;showClear();showHouse()},
  step(){const o=SHOW;idle=0;o.t+=.05;
   /* a card would stand in the way: what it says at the bottom is pressed for it */if(CARD){const b=cardE.querySelector('.bt .go')||cardE.querySelector('.bt button');if(b)b.click();else shut();return}
   if(MODE==='door'){const D=DR;if(!D)return;if(D!==o.door){o.door=D;o.t=0;o.n=0}if(D.shown){if(D.next&&T-D.boom>2)D.next();return}if(D.go)return;const k=D.k;
    if(k.fake){const q=k.odd.find(p=>!(k.seen||[]).includes(p));if(q){if(o.t>1.1+o.n*.9){found(q);o.n++}}else if(o.t>1.3+o.n*.9)doorSay(false)}
    else{if(k.back&&!o.n&&o.t>1){D.flip=true;snd('page');o.n=1}if(o.t>(k.back?2.7:1.7))doorSay(true)}return}
   if(MODE==='job'){if(JO&&!JO.res&&!JO.t.done&&JO.age>.6)showJob(JO.t,o.job);o.t=0;return}
   if(MODE==='night'){const w=NW;if(!w||w.caught)return;const d=w.at.x-w.lamp;w.moved=1;if(w.T>.7)w.lamp+=clamp(d,-9,9);o.t=0;return}
   if(MODE!=='house'){o.t=0;return}
   if(m.ph==='sleep'){if(o.t>1.6){if(m.day>=5||m.rooms.every(r=>r.who)){showClear();showHouse()}else{morning();m.mail=null;m.visit='';Object.assign(o,{t:0,jobs:0,moved:0})}}return}
   /* somebody is being carried to the room where they smile most */
   if(ptr&&ptr.carry){const h=home(o.to),x=X(h.x+95),y=Y(h.y-70),e=clamp((o.t-.5)/.9,0,1),q=e*e*(3-2*e);ptr.cx=ptr.x+(x-ptr.x)*q;ptr.cy=ptr.y+(y-ptr.y)*q-Math.sin(q*Math.PI)*40;if(o.t>1.6){ptr=null;moveTo(o.to);camGo(h.x+95);o.t=0}return}
   if(m.knocks.length){if(o.t>1.5&&Math.abs(camTo-cam)<4){const x=X(HX+56);if(x<20||x>W-20)camGo(HX+110);else openDoor()}return}
   if(!o.moved&&o.t>1.6){o.moved=1;let b=null,bv=0;m.rooms.forEach((r,s)=>{if(!r.who||isF(r.who)||m.away[r.who])return;for(let t=0;t<m.rooms.length;t++){if(t===s||m.away[m.rooms[t].who]||Math.abs(colOf(t)-colOf(s))>1)continue;const z=swap(m,s,t);let v=0;z.rooms.forEach((q,i)=>{if(q.who&&!isF(q.who))v+=mood(z,i)});m.rooms.forEach((q,i)=>{if(q.who&&!isF(q.who))v-=FEEL[i]});if(v>bv){bv=v;b=[s,t]}}});
    if(b){o.carry=b;camGo((home(b[0]).x+home(b[1]).x)/2+95);o.t=0}return}
   if(o.carry){if(o.t<1)return;const [s,t]=o.carry,id=m.rooms[s].who;o.carry=null;o.to=t;pickUp(id,s);const x=X(roomX(id,s)),y=Y(upY(upOf(s))-60);ptr={id:'show',carry:id,side:1,x,y,cx:x,cy:y,cam,mode:MODE};o.t=0;return}
   if(o.jobs<1&&m.jobs.length){const j=m.jobs[0];if(!o.jt){o.jt=1;seeSlot(j.s);o.t=Math.min(o.t,.3)}if(o.t>1.5){o.jt=0;o.jobs++;o.job={};startJob(j);o.t=0}return}
   if(o.t>1.7){o.t=0;startEvening()}},
  // somebody new begins at their own front door, with the first friend knocking. Anybody else is back where they were
  end(){const o=SHOW,door=MODE==='door';SHOW=null;if(!o)return;showClear();m=o.m;alt=o.alt;refeel();dusk=m.ph==='sleep'||m.ph==='dusk'?1:0;insX=YX+44;flood=m.visit==='flood'?46:0;camGo(HX+110,1);if(m.ph==='dusk'&&m.night)startNight();else if(door&&m.day===1&&m.knocks.length&&!met(m))openDoor();barShow();save()}
 }
});
