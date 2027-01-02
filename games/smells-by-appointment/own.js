let kept=null,nth=0,pause0=0,met=-1;
// Smells by Appointment: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#bsnd',
 mute,
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>V.panel?48:0 /* the boat rocks in the evening picture */,
 tell:()=>`Day ${m.day} at ${m.q===8&&m.port?m.port.n:Q[m.q].n}. ${m.coins} coins, ${m.jars.length} jars on the shelf, ${wishes(m)} wishes granted, ${strands(m)} of 7 threads of the smell nobody can name${m.fin?', and it has been found':''}.`,
 // a good hour on the water: fill a jar while the smell is clean, give people what they long for, ask a fair price
 show:{
  start(){kept=m;nth=0;this.day()},
  /* the first time the first morning, later a day in some other quarter */
  day(){m=fresh(Math.random()*1e9|0);const n=nth++%4;if(n){m.day=3;REGS.filter(r=>REG[r].q!==n).slice(0,4).forEach(r=>m.wish[r]=2);m.q=n;planDay(m);m.fest=null}
   Object.assign(m,{tut:127,first:1,sold:3,coins:24+n*30,gift:-60});for(let q=0;q<7;q++)if(!m.plan[q])m.plan[q]=planQ(m,q);// gates stand open already, so no late news about them
   const a=n?stops(m).filter(s=>s.t==='p'||s.t==='r').map(s=>s.t==='p'?s.id:wishOf(m,s.r)?.id).filter(k=>k&&!S[k].of).slice(0,2):['coffee'];if(!a.length)a.push('bread');for(const id of a)stock(m,{id,q:2,age:0});
   anew();V.trans=nth>1?1:0;V.cam=m.at;V.sun=m.bell/m.bells;met=-1;arrive()},
  step(){idle=0;const s=here(m);if(V.panel||V.end||V.swap||over(m)&&!V.fly&&!(V.after>0)||!s){this.day();return}if(m.at!==met){met=m.at;pause0=0}pause0+=.05;
   if(V.mode==='catch'&&V.c){const c=V.c,n=m.jars.filter(j=>j.id===s.id).length;if(!c.g&&!V.press&&(m.jars.length>=m.slots||n>=(s.id==='bread'?2:1))){this.on();return}
    const at=d=>c.seg.find(s=>d>=s.a&&d<s.b)?.t,ok=t=>t==='g'||t==='o',go=ok(at(c.d+c.v*.02))&&at(c.d+c.v*.1)!=='b'&&at(c.d+c.v*.06)!=='s';
    if(go&&!V.press){c.held=0;V.press={key:1,hold:1,t:0,jar:-1,snap:null}}else if(!go&&V.press){letGo(0);c.held=0}return}
   if(V.mode==='price'){const to=Math.max(1,Math.floor(V.o.limit*.82));if(V.p<to){V.p=Math.min(to,V.p+Math.max(1,Math.round(V.o.limit*.03)));moveTag();pause0=0}else if(pause0>.45){closeDeal();pause0=0}return}
   if(V.mode!=='idle'||V.fly||V.after>0||V.leave>0||pause0<.9)return;
   if(!spent(s)){if(s.t==='f'){digUp();pause0=0;return}const i=this.jar(s);if(i>=0){tapJar(i);pause0=0;return}}
   this.on()},
  jar(s){const J=m.jars,w=s.t==='r'?wishOf(m,s.r)?.id:s.t==='p'?s.id:0;if(s.t==='g'){const i=J.findIndex(j=>j.id!=='bread');return i<0?0:i}if(!w)return-1;const i=J.findIndex(j=>j.id===w&&!j.mud);return i>=0||s.t==='r'?i:J.findIndex(j=>!j.mud&&S[j.id].f===S[w].f)},
  on(){const st=stops(m);let i=m.at+1;while(st[i]&&spent(st[i]))i++;if(st[i])go(i);else this.day()},
  // back to their own day. Somebody new begins with the first jar of bread
  end(){m=kept;kept=null;anew();V.cam=m.at;V.sun=m.bell/m.bells;if(m.fin&&!m.finSeen){V.end=1;V.et=0;ending(0)}else if(m.wait)swapUp(m.wait);else if(m.night||over(m))mooring();else arrive();save()}
 }
});
/* nothing in hand, nothing open, nothing said */
function anew(){hold(false);Object.assign(V,{mode:'idle',c:null,cc:{},o:null,i:-1,fx:[],fly:null,mix:-2,swap:null,press:null,panel:null,boat:null,end:0,trans:0,after:0,leave:0,dusk:0,tm:0,bad:0,shake:0,gate:0});calmMood();say('');for(const k of ['price','back','dim','panel','cap'])$(k).hidden=true;$('panel').textContent=$('news').textContent='';nq.length=0;newsT=0;idle=0;size()}
