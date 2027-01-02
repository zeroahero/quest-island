// Two Parts Thunder: what the feed needs to know (see shared/page.js).
let kept=null,wait=0;
/* the note that is due now, if there is one. Each is struck a hair early or late, as a person would */
const due=()=>{if(G.hold)return null;for(const e of G.L){if(e.st||!live(G,e))continue;if(e.ice===1){if(G.t>e.r-.62)return e;continue}e.off??=(Math.random()-.5)*(Math.random()<.15?.26:.1)-.02;if(G.t>=e.r+e.off)return e}return null};
/* a smithy somebody has worked in for a while, with the hammer already going */
const smithy=()=>{B={...freshBook(),mute:B.mute,ores:12,made:1,seen:{put:1,melt:0},end:0};for(let i=0;i<14;i++)B.done[i]=i%3?3:2;for(const [k,a] of [['spoon','butter'],['key','moss'],['shoe','thunder'],['bell','moon'],['key','pepper'],['cock','echo'],['shoe','frost'],['spoon','laugh']])B.wall.push({k,a,t:3});
 begin(ORDERS[14]);forge(recipe(O));G.st='ham';G.t=0;for(let t=0;t<330;t++){const e=due();if(e)hit(G,whereIs(e,G.t));step(G)}G.ev.length=0;wait=0};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>scr==='shop'||scr==='book'?48:0,
 tell:told,
 // one order after another: lumps into the pot, bellows, pouring after the goose, hammer, water, over the counter
 show:{
  start(){kept={B,G,scr,O,pot,drops,last,lastPot,showT,rockGot,fin,mood,still};rockGot=null;fin=null;smithy()},
  step(){still=false;P=null;wait-=.05;
   if(scr==='shop'){B.since=0;B.made=1;B.seed++;if(showT<3.4)return;const b=btns.find(b=>b.id[0]==='o');if(b)b.act();else smithy();if(!O||O.r||O.n>23||O.n<0)smithy();wait=.9;return}
   if(scr!=='work'||!O){smithy();return}
   /* the game's own drawn hand shows each lump, and the lump falls in when it comes down */
   if(!G){B.seen.add=0;idle=2;const r=recipe(O),c=count(pot),id=r.find(id=>(c[id]||0)<r.filter(x=>x===id).length);if(id){if(wait<=0&&hintA>.5&&handT>.5){add(id);handT=.2;wait=.3}}else if(wait<-.6){startBlow();wait=.3}return}
   if(G.st==='melt'){if(G.blow&&G.heat>.81)letBlow(G);else G.blow=1;wait=.5}
   else if(G.st==='pour'){idle=1;G.tx=clamp(mouldAt(G,G.pt+.12),0,100);if(wait<=0&&Math.abs(G.px-G.mx)<6)G.pour=1}
   else if(G.st==='ham'){const e=due();if(e)strike(fx(whereIs(e,G.t)))}
   else if(G.st==='water'&&G.t>.55)strike(cx)},
  // the real smithy, just as it was. Somebody new has the first spoon in front of them, from its first bump
  end(){P=null;({B,G,scr,O,pot,drops,last,lastPot,showT,rockGot,fin,mood,still}=kept);kept=null;bits=[];rings=[];puffs=[];shake=jolt=quake=lit=0;hintA=idle=0;hint=null;hd=hr=0;if(!B.made)begin(ORDERS[0]);else if(G)newTune(G.seed,G.L.length)}
 }
});
