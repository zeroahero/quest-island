// Flop Works: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 tell:()=>`In ${s.R.n}. ${stamps(s.m)} stamps, ${s.m.shows} shows.`,
 // a hand sets off whatever somebody stands on, makes them tuck in the air, and carries the next one over. A new room every quarter of a minute
 show:(()=>{let kept=null,end=null,tour=0,left=0,idle=0,wait=0,aim=0,pull=0,y0=0,last='';
  const TOUR=[['shop',[['glove',44,480,1],['boing',158,480,1],['books',318,480,-1]],['bodkin','dumpling','thimble']],
   ['bath',[['boing',86,480,1],['bath',262,480,1]],['noodle','dumpling','bodkin']],
   ['bake',[['toaster',246,480,-1],['corn',128,480,1]],['mop','bodkin','sprig']],
   ['loft',[['pom',128,0,1],['seesaw',282,480,1]],['thimble','noodle','dumpling']],
   ['yard',[['fan',46,480,1],['balloon',200,480,1],['tramp',316,480,-1]],['colonel','sprig','noodle']]],
   clean=()=>{letAll();fx=[];pops=[];coins=[];cards=null;newsQ=[];$('news').replaceChildren();clapT=flash=shake=acc=0;actQ=null;lastXY=null;purse=s.m.btn;$('pn').textContent=purse;ordKey='';strip(1);tut()},
   room=()=>{const[id,lay,who]=TOUR[tour++%TOUR.length];if(s!==kept)letAll();
    if(id==='shop'){const m=freshMeta();Object.assign(m,{shows:60,tut:9});for(const R of ROOMS)m.open[R.id]=m.seen[R.id]=1;for(const k of KINDS)m.own[k]=1;for(const k in DOLLS)m.met[k]=1;m.crew=who;s=newWorld(m,(Math.random()*1e9)|0)}
    s.m.crew=who;cards=null;enter(s,id,lay);s.hands=s.t;s.evWait=6;s.m.evN=0;left=tour%TOUR.length===1?300:250;idle=wait=0;last=''},
   /* is somebody where this one can do something to them? */
   ready=i=>{if(i.cdT>0)return false;const on=(w,h)=>s.dolls.some(d=>!d.gone&&!d.held&&Math.abs(d.cx-i.x)<w&&d.cy>i.y-h&&d.cy<i.y),k=i.k;
    return k==='glove'?s.dolls.some(d=>!d.gone&&!d.held&&(d.cx-i.x)*i.f>16&&(d.cx-i.x)*i.f<112&&d.cy>400):k==='boing'||k==='toaster'||k==='corn'?on(26,76):k==='bath'?on(50,40)&&rnd(s)<.08:k==='tramp'?on(44,84)&&rnd(s)<.1:k==='seesaw'?on(70,110)&&rnd(s)<.12:k==='pom'?s.dolls.some(d=>!d.gone&&!d.held&&Math.abs(d.cx-i.x)<110&&d.cy>330)&&rnd(s)<.1:k==='fan'?!(i.on>0)&&on(240,120)&&rnd(s)<.02:k==='balloon'?on(90,110)&&rnd(s)<.03:false};
  return{
   start(){kept=s;end=fin;fin=null;tour=0;room();size();clean()},
   step(){if(--left<0&&!s.show&&!s.grab&&!cards||left<-120){room();return}wait--;
    const g=s.grab;if(g){/* up, along, and let go over the next thing */const d=aim-g.x;moveGrab(s,g.x+clamp(d,-13,13));if(lastXY)lastXY={x:g.x,y:y0};s.hands=s.t;if(--pull<0||g.t>.75&&Math.abs(d)<8&&g.y<190)release(s),lastXY=null,wait=8;return}
    const f=s.dolls.find(d=>d.fl&&!d.fl.end&&!d.hang&&!d.gone&&d.air>.16&&d.mode==='limp');
    if(f){s.tuck=f.cy<330||f.vy<0;if(s.tuck)s.hands=s.t;idle=0}else{s.tuck=false;idle++}
    if(s.evt&&s.evt.k==='pigeon'&&!s.evt.hit&&s.evt.x>130){popPigeon(s);return}if(s.parcel&&s.parcel.y>RH-60&&rnd(s)<.05){openParcel(s);return}
    if(wait>0)return;
    for(const i of s.items)if(ready(i)){tapItem(s,i);wait=9;return}
    const torn=s.dolls.find(d=>d.seam>0&&d.mode==='up');if(torn&&idle>4){pat(s,torn);wait=6;return}
    if(idle>7){const up=s.dolls.filter(d=>!d.gone&&!d.hang&&(d.mode==='up'||idle>50)),d=up.find(d=>d.id!==last)||up[0];if(!d)return;const h=d.p[1];if(!grab(s,h.x,h.y)||!s.grab||!s.grab.d){letGo(s);wait=5;return}
     last=s.grab.d.id;y0=h.y;lastXY={x:h.x,y:y0};pull=60;const L=s.items.filter(i=>!['fan','glove','pom','balloon'].includes(i.k)&&Math.abs(i.x-h.x)>40);aim=clamp((L.length?pick(s,L).x:pick(s,[90,310]))+rr(s,-9,9),40,RW-40)}},
   // a clean floor for somebody new. Anybody else is back in their own room, just as it was
   end(){s=kept;kept=null;fin=end;end=null;size();clean();s.hands=s.t}}})()
});
// The shelf of inventions slides when it is dragged with a mouse too, as a finger does by itself
{const t=document.getElementById('tiles');let d=null;
 t.addEventListener('pointerdown',e=>{d=e.pointerType==='mouse'?{x:e.clientX,s:t.scrollLeft,m:false}:null});
 window.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x;if(Math.abs(x)>6)d.m=true;if(d.m)t.scrollLeft=d.s-x});
 window.addEventListener('pointerup',()=>{const m=d?.m;d=null;if(m){t.dataset.slid=1;setTimeout(()=>delete t.dataset.slid,30)}});
 t.addEventListener('click',e=>{if(t.dataset.slid){e.stopPropagation();e.preventDefault()}},true);
 t.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){t.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
