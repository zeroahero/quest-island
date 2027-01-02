// Wake the Quiet: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,tip=false,nextI=0,lineup=[];
/* nothing said, thrown or owed in the show is left over */
const wipe=()=>{for(const q of live)q.el.remove();live=[];nq=[];cardQ=[];s.ev=[];$('card').hidden=true;$('banner').hidden=true;banT=0;paused=scene=stick=null;inq={};keys={};hold=shake=0;bossW=0};
const begin=()=>{wipe();const G=freshG();G.set=kept.set;G.lvl=5;G.st.pow=8;G.st.voi=8;G.c.wake=20;G.aq[0]=[2,2];G.stT=G.evT=1e6;G.fT=1e9;
   lineup=['harp','horn','flute','drum','bells','wire','sticks','squeeze'];for(const i of lineup){G.own[i]=112;G.seen[i]=1}for(const g of GOALS)G.goal[g[0]]=1;for(const k of ['move','cast','castb','dodge','grow','tired'])G.tut[k]=1;G.eq='harp';nextI=9;
   s.G=G;s.nh=null;s.drops=[];enter(s,0);const n=s.M.N[s.M.gr[0]];s.p.x=n.x;s.p.y=n.y+70;for(const m of s.mobs)m.born=0;s.ev=[];arrive()};
Page.own({
 save,
 button:'#mute',
 muted:()=>s.G.set.mute,
 still:()=>paused==='panel'||!!scene&&scene.k==='end',
 tell:()=>`Level ${s.G.lvl}, on ${AREAS[s.area].n}. ${Math.min(7,s.G.open)} of 7 islands open. Instruments found: ${Object.keys(s.G.own).length}.`,
 // it walks up to whoever is nearest, steps off the red ground, and picks up another instrument every few seconds
 show:{
  start(){tip=paused==='card';kept=s.G;begin()},
  step(){if(cardQ.length||scene||paused)wipe();const G=s.G,p=s.p,I=INST[G.eq];if(s.dead||s.fight)return begin();p.hp=Math.max(p.hp,s.d.hp*.45);G.pts=0;G.fT=1e9;s.find=null;
   const q=quest(s);if(!q||q.k!=='kill')G.aq[0]=[pick([0,2,4]),0];
   if((nextI-=.05)<0){nextI=8;equip(s,lineup[(lineup.indexOf(G.eq)+1)%lineup.length]);p.ca=.6;p.cb=2.5;if(G.lvl>8){G.lvl=5;G.xp=0;derive(s)}}
   const bad=s.tele.find(t=>!t.dead&&t.T-t.t<.4&&inTele(t,p.x,p.y,T.pr+8)),m=near(s,p.x,p.y,420)||qTarget(s,q);let a=0,b=0;
   if(m){const r=route(s,m.x,m.y),dx=r.x-p.x,dy=r.y-p.y,d=hyp(dx,dy)||1,e=hyp(m.x-p.x,m.y-p.y),far=clamp(I.range*.62,46,135),w=Math.sin(s.t*.9)>0?1:-1;
    if(e>far+18){a=dx/d;b=dy/d}else if(e<far-26){a=-dx/d*.8;b=-dy/d*.8}else if(G.eq!=='harp'){a=-dy/d*w*.55;b=dx/d*w*.55}
    if(e<Math.max(90,I.range*.8)&&hyp(m.x-p.x,m.y-p.y)<300){if(p.ca<=0){inq.a=1;inq.aT=clock}else if(p.cb<=0&&p.ca>1){inq.b=1;inq.bT=clock}}}
   if(bad){const c=bad.k==='l'?segd(p.x,p.y,bad,{x:bad.x+Math.cos(bad.a)*bad.len,y:bad.y+Math.sin(bad.a)*bad.len}):bad,x=p.x-c.x||.1,y=p.y-c.y,d=hyp(x,y)||1;a=x/d;b=y/d;if(p.dn>0){inq.dodge=1;inq.da=Math.atan2(b,a);inq.dodgeT=clock}}
   stick={id:-1,x0:0,y0:0,x:a*30,y:b*30,sx:0,sy:0,t:0}},
  // somebody new goes on from here with two twigs, and nobody attacks until they move. Anybody else is back at camp
  end(){wipe();s.drops=[];s.nh=s.rift=s.find=s.named=s.big=null;s.q=[];const G=kept,p=s.p;s.G=G;kept=null;
   if(!G.c.wake&&!G.tut.move){s.shots=[];s.es=[];s.tele=[];s.zones=[];s.pals=[];s.streak=s.slow=s.stop=s.ring=0;const{x,y,fx,fy}=p;s.p={x,y,vx:0,vy:0,fx,fy,hp:1,inv:4,cd:0,ca:0,cb:0,dg:0,dn:1,still:0,dash:null,hurt:9,safe:0};s.d=null;derive(s);s.p.hp=s.d.hp;for(const m of s.mobs){m.st='idle';m.hide=0}for(const k in mem)delete mem[k];btnKey='';coinShow=0;colK=satOf();bloom=null;said=''}
   else{enter(s,G.area);events();if(tip){$('card').hidden=false;paused='card'}}
  }
 }
});
