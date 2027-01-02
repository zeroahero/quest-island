// Higher, Mr. Flea: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null;
const showTo=x=>{s.tx=clamp(s.tx+clamp(x-s.tx,-24,24),24,376)};
const showClear=()=>{s.ev.length=0;swing=opening=after=bigT=talk=null;fx=[];ptr=null;wait=false;padT=idle=slowmo=flash=zapT=crowdUp=0;hero={sq:0,rot:0,pose:'stand',mood:''};later.length=trickQ.length=0;$('news').replaceChildren();shown.cam=0;shown.tix=s.m.tix;$('pn').textContent=s.m.tix;bar()};
const showNew=()=>{const m=fresh();m.read=9;m.met.flap=1;m.finSeen=1;m.tix=0;s=newGame(m,(Math.random()*1e9)|0);s.lt=-.35;showClear();padT=1};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true,
 back:()=>{if(s.ph==='fly'||s.ph==='rain'||s.ph==='tube')wait=true},
 tell,
 // the mallet falls on the star, the flea steers from hoop to hoop, flaps at the top of its jump, and is caught in the net
 show:{
  start(){kept={s,fin,taught};taught={slide:1};fin=0;showNew()},
  step(){const m=s.m,f=s.fl;wait=false;idle=0;m.flights=0;m.boxes.length=0;m.dares.length=0;if(m.open>3&&s.ph==='pad'){showNew();return}
   if(s.ph==='pad'){if(padT>.9&&canHit()&&Math.abs(lightAt(s))<zoneOf(s)*.9){m.bell=0;swing={t:0,j:judge(s),lt:s.lt}}return}
   if(s.ph==='drop'){f.from=-1;return}
   if(s.ph==='rain'){const o=s.fall.filter(o=>!o.done&&!o.low&&s.rt>=o.t0).sort((a,b)=>a.y-b.y)[0];if(o)showTo(o.x);return}
   if(s.ph!=='fly')return;
   if(f.flaps>0&&s.v<62&&s.v>-60)flap(s);
   const G=s.G;let x=null,best=1e9;
   if(G&&!G.gone&&G.y-s.y<300&&s.v>0){const p=gateSpots(G,s).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];if(p)x=p.x}
   if(x===null)for(const o of s.ob){if(o.dead||o.hit)continue;const dy=o.y-s.y,up=s.v>-20;let w=o.x;
    if(o.k==='flat')w=o.gx===undefined?200:o.gx;else if(o.k==='draft')w=o.cx===undefined?o.x:o.cx;else if(!['hoop','bal','help','tic','box','line','kite','jar','cog','lamp','star'].includes(o.k))continue;
    if(o.k==='draft'?dy>300||s.y>o.y1:up?dy<4||dy>430:dy>20||dy<-400)continue;
    const c=Math.abs(dy)+Math.abs(w-s.x)*.7-(o.k==='help'||o.k==='hoop'?60:0);if(c<best){best=c;x=w}}
   if(x===null)x=s.x;
   for(const o of s.ob){const dy=o.y-s.y;if(o.dead||o.hit||dy<-20||dy>150)continue;if(['gull','pend','mothy'].includes(o.k)&&Math.abs(o.x-x)<62)x=o.x+(s.x<o.x?-76:76);else if(o.k==='cloud'&&Math.abs(o.x-x)<o.hw)x=o.x<200?o.x+o.hw+30:o.x-o.hw-30;else if(o.k==='cloudz'&&o.aim&&Math.abs(o.bx-x)<50)x=o.bx+(s.x<o.bx?-60:60)}
   showTo(x)},
  // a clean start on the pier for somebody new. Anybody else is back where they were
  end(){({s,fin,taught}=kept);kept=null;showClear();if(fin)shown.cam=s.y-500}
 }
});
