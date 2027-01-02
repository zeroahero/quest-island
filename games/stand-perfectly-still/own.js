Page.own({save,button:'#snd',muted:()=>muted,mute:()=>setMute(!muted),still:()=>true,
 tell:()=>{const wall=WHO.reduce((a,k)=>a+meta.gal[k].toString(2).replace(/0/g,'').length,0);return `${meta.open} of 21 scenes done, ${meta.hearts.reduce((a,b)=>a+b,0)} of 63 hearts, ${wall} of 48 pictures on the wall.${meta.fin?` The story is finished. Next feast: ${FEASTS[meta.feast%8][1]}.`:''}`},
 // the guards get dressed up while nobody looks, let go in time, and then the King is shown. After three shows, the next hall
 show:{
  start(){kept=meta;meta=blank();Object.assign(meta,{open:20,taught:255,tip:255,coat:kept.coat,own:['long','nose'],worn:['long','nose'],seed:1+Math.random()*1e9|0});for(const k in FOLK)meta.tr[k]=31;turnN=0;nextUp()},
  step(){const s=S;if(!s||CP||panelUp||mode!=='play')return nextUp();waiting=false;V.idle=0;turnT+=.05;$('home').hidden=true;
   if(s.over){if(s.over<.4)nextUp();return}
   if(shows>2&&turnT-shownAt>2.4||turnT>32)return nextUp();
   if(s.drill>0)return;if(s.pose){if(s.pose.w>.45&&turnT-tapAt>.12){tapAt=turnT;steady(s)}return}
   if(s.hold>=0){if(danger(s,s.hold)||warned(s,s.hold)>.5||s.slots[s.hold].st>=aimFor)release(s);return}
   if(turnT<restT)return;
   if(s.fly&&s.fly.t>1.1&&s.fly.x>.3&&s.fly.x<3.7){V.grabXY=flyXY(s.fly);grab(s);restT=turnT+.5;return}
   const ready=s.slots.filter(o=>o.st>2).length,H=heads(s),h=H.findIndex(h=>{const a=giver(s,h);return a>=0&&!h.o.wear&&s.slots[a].st>2&&unaware(s,h,a)});
   if(shows&&!dressed&&ready>1&&h>=0){if(dress(s,h)){dressed=1;restT=turnT+1;return}}
   if(ready+H.filter(h=>h.o.wear).length>=3||ready>1&&turnT-shownAt>9){if(show(s)){shows++;shownAt=turnT;restT=turnT+1.5}return}
   const L=[0,1,2,3,4].filter(a=>(a!==2||ready>2)&&s.slots[a].st<3&&!danger(s,a)&&warned(s,a)<.1);if(!L.length)return;
   const a=L.sort((a,b)=>s.slots[b].st-s.slots[a].st||Math.random()-.5)[0];aimFor=Math.random()<.35?4:3;s.lastA=a;press(s,a);restT=turnT+.25},
  // somebody new starts on the first morning. Anybody else is back where they were
  end(){meta=kept;kept=null;touch=kd=null;wallDay=-1;if(meta.open>20&&!meta.fin){start(20);S.done=true;mode='end';fin={t:0,n:0};endStart()}else nextScene()}
 }});
let kept=null,turnN=0,turnT=0,restT=0,tapAt=0,shownAt=0,shows=0,dressed=0,aimFor=3;
// each hall with its own watcher, and a row that is half dressed already
const TURNS=[[3,'dot pim bram grigg'],[10,'fen loft hush twill'],[13,'twill dot grigg loft'],[6,'hush fen pim bram'],[16,'grigg twill dot fen'],[1,'bram loft twill pim']];
function nextUp(){const[i,row]=TURNS[turnN++%TURNS.length];meta.row=row.split(' ');meta.offer=null;meta.due=[];start(i,{...SCENES[i],goal:420,mods:[],dare:null});turnT=restT=tapAt=shownAt=shows=dressed=0;S.started=true;S.flyT=6;
 for(const a of [0,1,3]){const o=S.slots[a];o.st=[3,3,0,2][a];o.p=TH[o.st-1]}}
