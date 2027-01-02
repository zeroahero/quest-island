// Fishing for Tuesday: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,caught=0;
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!muted),
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>panel?100:0,
 tell:()=>`At ${SKIES[s.m.sky].n}. ${s.m.st.got} caught so far, ${s.m.beat.filter(Boolean).length} of 8 big ones.${s.m.fin?' They have finished the story.':''}`,
 // it lets go on the glow, strikes when the float goes under, keeps the hoop on the catch, and sails on to another sky now and then
 show:{
  start(){kept={s,opt,sure,todo,fin};const m=freshMeta();m.tut=3;m.st.got=3;m.bask=3;m.seenSky=m.seenSky.map(()=>1);for(const f of FISH)m.fish[f.id]={n:1,best:1.5,cl:0,tr:0};/* nothing is new, so no card comes up */for(const q of m.req)q.i=4;/* and nobody asks for anything */
   s=fresh(m);opt={...opt,h:{tw:1,soon:1,par:1,full:1,sell:1,gear:1,parc:1,derby:1,sh:1,pass:1,bolt2:9}};for(let i=0;i<8;i++)opt.h['leg'+i]=1;for(const k of ['gust','fog','bolt','flow','ice','flip'])opt.h[k]=opt.h['r_'+k]=1;
   todo=[];story=leap=fin=null;$('fin').hidden=true;hush();caught=0;coinS=0;dirty=1;
   /* it opens with one nearly in the boat */const q=s.sh[0];q.go=1;s.fl={x:q.x,sweet:true,was:true,sh:q,t:9,tw:0,nib:0,nibs:0,scared:0,again:0,held:0};startFight(s,1);s.f.p=.62;events()},
  step(){const m=s.m,k=m.sky;rest=false;m.st.got=3;if(legendReady(m,k))m.stir[k]=0;if(story)story=null;if(sayT>0)hush();
   if(s.ph==='idle'){if(leap||s.t<.35||todo.length)return;
    if(m.basket.length>=3){caught+=m.basket.length;sell(s);events();if(caught%6===0){const L=[0,1,2,4];newSky(s,L[(L.indexOf(k)+1)%4]);events()}return}
    press(s)}
   else if(s.ph==='charge'){if(Math.abs(s.c-s.sun.x)<sunW(s)*.8)release(s)}
   else if(s.ph==='wait')s.hold=false;
   else if(s.ph==='bite'){if(s.t>.16)press(s)}
   else if(s.ph==='fight'&&s.f.st==='go'){const f=s.f,up=f.y+f.vy*.12-f.hy-f.hv*.22<0;s.hold=!f.bA&&(f.rule==='flip'?!up:up)}
   else s.hold=false;if(s.ev.length)events()},
  // a new player starts under this same sky. Anybody else is back where they were
  end(){hush();({s,opt,sure,todo,fin}=kept);kept=null;s.hold=held=rest=false;story=leap=null;floats=[];slow=0;built=-1;coinS=s.m.coins;$('coins').lastChild.textContent=fmt(coinS);$('fin').hidden=!fin;mood='n';dirty=1;ui()}
 }
});
