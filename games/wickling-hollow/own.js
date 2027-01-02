// Wickling Hollow: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save:store,
 button:'#mute',
 muted:()=>S.mute,
 still:()=>view==='map'||view==='home'&&!arr||view==='combine'||view==='game'&&!!G&&(['rock','surf','bounce','echo','spring'].includes(G.id)||G.id==='hide'&&G.v<2||G.id==='feed'&&G.v===2)||['sheet','res'].some(i=>!$(i).hidden), // taps, holds and sideways only in these games. Scrubbing, throwing, drawing and rubbing an egg go every way
 rest:()=>!$('sheet').hidden?48:0,
 tell:()=>`${S.cr.length} creatures at home, ${Object.keys(S.book).length} kinds found, ${S.hatched} eggs hatched.`,
 // an egg is rubbed until somebody climbs out, who then plays three quick games, and so on
 show:{
  start(){kept={S,view,HV,sheetN,sheetA,say:say.splice(0)};S=fresh();S.mute=kept.S.mute;S.calm=kept.S.calm;S.cares=3;turnN=0;nextUp()},
  step(){turnT+=.05;if(view==='hatch'&&HV){const v=HV;if(v.ph==='warm')finger(200+Math.sin(turnT*9)*85,vh*.5+Math.cos(turnT*5)*50);
     /* no card: whoever it is stands there and looks around */else if(v.ph==='burst'&&v.t>.3){v.ph='show';v.t=0;v.big=1;letGo();rain(30)}else if(v.ph==='show'&&v.t>1.7)nextUp();return}
   if(view!=='game'||!G)return nextUp();
   if(G.done){if(!G.bye){G.bye=T;G.end=Infinity}if(T-G.bye>1)nextUp();return}
   if(turnT>9.5)return nextUp();BOT[G.id]?.(G)},
  end(){letGo();G=RV=CV=FA=null;parts.length=waits.length=0;shake=hold=0;const k=kept;kept=null;S=k.S;closeSheet(1);shownP=S.pips;pipT.textContent=num(shownP);
   if(k.view==='hatch'&&k.HV){HV=k.HV;HV.t=0;view='hatch';ui();if(HV.ph==='show')hatchCard()}else home();
   if(k.sheetN)open(k.sheetN,k.sheetA);say.push(...k.say)}
 }
});
let kept=null,turnN=0,turnT=0;
// the finger: moves there and is down, or only taps
const finger=(x,y)=>{if(!inp.d)Q.push([1,x,y]);else Q.push([0,x,y])},tapAt=(x,y)=>{Q.push([1,x,y],[2,x,y])},slide=x=>Q.push([0,x,inp.y]);
const TURNS=[['bounce',0],['feed',0],['surf',0],0,['toss',0],['spring',2],['wash',0],0,['trace',0],['hide',1],['echo',2],0],EGGT=[0,3,1,4,2,5];
function nextUp(){letGo();turnT=0;const t=turnN?TURNS[(turnN-1)%TURNS.length]:0;
 if(!t){const k=EGGT[Math.floor(turnN/4)%6];S.eggs[k]=1;hatchView(k);HV.heat=.45;turnN++;return}
 turnN++;const c=S.cr[S.cr.length-1];S.lead=c.id;c.g=need(c)*[.13,.5,1][(turnN-2)%4%3];startGame({id:t[0],v:t[1],gold:0},{L:1});G.go=1;ui()}
const BOT={
 bounce(g){const top=g.y+(g.vy>0?g.vy*g.vy/2000:0),c=g.cl.filter(c=>!c.off&&c.y<top-12&&c.y>g.cam-20&&Math.abs(c.x-g.x)<260).sort((a,b)=>b.y-a.y)[0];if(c)slide(c.x)},
 surf(g){const o=g.it.filter(o=>o.k==='shell'&&o.y<440).sort((a,b)=>b.y-a.y)[0];let x=o?o.x:g.x;for(const r of g.it)if(r.k==='rock'&&!r.b&&r.y>290&&r.y<470&&Math.abs(r.x-x)<44)x=r.x+(x<r.x||r.x>330?-50:50);slide(x)},
 feed(g){if(turnT<(g.nt||.8)||g.lock>0)return;g.nt=turnT+.75;const p=RULES.feed.pos(g,g.tray.indexOf(g.want));tapAt(p.x,p.y)},
 wash(g){const o=g.it.filter(o=>o.hp>0).sort((a,b)=>a.hp-b.hp||a.x-b.x)[0];if(o)finger(200+g.ox+o.x+Math.sin(turnT*17)*24,300+o.y+Math.cos(turnT*11)*12)},
 toss(g){if(g.fly){g.pq=0;return}g.pq=(g.pq||0)+.05;const q=clamp((g.pq-.5)/.7),x=(RULES.toss.tx(g,g.t+.63)-200-g.wind)/2.9,y=(g.ty-470)/2.9;if(!q)return;const X=200-x*q,Y=430-y*q;if(!g.pull&&!inp.d)Q.push([1,200,430]);else if(g.pq>1.4)Q.push([2,X,Y]);else Q.push([0,X,Y])},
 spring(g){const o=g.gate.find(o=>!o.s),up=g.y+g.vy*.2>(o?o.y:300);if(up&&!inp.d)Q.push([1,200,380]);else if(!up&&inp.d)Q.push([2,200,380])},
 trace(g){const o=g.st[g.k];if(!o)return;const x=inp.d?inp.x:o.x,y=inp.d?inp.y:o.y,d=dist(x,y,o.x,o.y),k=Math.min(1,16/(d||1));finger(x+(o.x-x)*k,y+(o.y-y)*k)},
 hide(g){const p=g.pop.find(p=>!p.bad&&!p.got&&p.t>.28);if(p){const o=g.holes[p.h];tapAt(o.x,o.y-26)}},
 echo(g){if(g.live&&g.live.t>.3){const c=g.caps[g.live.c];tapAt(c.x,c.y)}}
};
