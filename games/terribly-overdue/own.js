// Terribly Overdue: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
const SHOW=[1,4,9,13,16,6,2,20,10,14,18,5,21];let kept=null,turnN=0,way=0,wayAt='',leaptAt=0,change=0;
// the next round of the show, already running: another floor each time
const begin=()=>{G=blank();G.seed=Math.random()*1e6|0;G.at=G.open=SHOW[turnN++%SHOW.length];G.rounds=1+turnN;G.hint={tap:9,hold:9,side:9};const P=PAGES.filter(q=>!q.end);G.page=turnN===1?'dot':P[Math.random()*P.length|0].id;newRound();r.p.flow=.5;way=0;wayAt='';leaptAt=0;change=0;go()};
Page.own({
 save,
 button:'#mute',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 play:()=>{if(mode==='wait')go()},
 rest:()=>mode==='card'?60:0, // the game doesn't count these frames when it looks for a slow phone
 tell,
 // it scoops up friends, carries them to a lamp, leaps what lies there and slides under what hangs there
 show:{
  start(){kept=G;ptr=null;turnN=0;if(card)shut();begin()},
  step(){held=false;if(mode!=='run'){if(mode!=='after'||endT>1.6){if(card)shut();begin()}return}
   const p=r.p;p.safe=99;/* nobody is caught in the show */r.left=Math.max(r.left,20);
   if(r.t>20&&r.n.trips&&deliverT>.9&&!change)change=r.t+1.6;if(change&&r.t>change||r.t>70){begin();return}
   if(p.sat||p.q){inp.duck=false;return}
   const sg=p.d<2?1:-1,me=along(p),e=r.pe,left=SP-p.s,load=p.carry.length,ahead=(t,a=0,b=12)=>{const d=(t-me)*sg;return d>a&&d<b?d:0};
   // which way at the next crossing: to a friend, or with enough on its back to a lamp
   const k=p.i+','+p.j+','+p.d;if(left<7&&wayAt!==k){wayAt=k;let best=1e9;way=0;const lamp=load>=3||load&&!r.friends.some(f=>f.st==='down');for(const o of signs(r)){if(!o)continue;const c=(lamp?o.lamp:Math.min(o.friend,load?o.lamp+1.5:99))*4-(o.tile<1&&!lamp?2:0)+(o.hunter<1?3:0)+Math.random();if(c<best){best=c;way=o.q}}}
   let to=0,near=99;const go2=(t,c,w=0)=>{const d=ahead(t,-.3,11);if(d&&d-w<near){near=d-w;to=c*sg}};
   for(const f of r.friends)if(f.st==='down'&&f.e===e)go2(f.t,f.c,4);if(r.tile&&r.tile.e===e)go2(r.tile.t,r.tile.c,2);for(const q of r.pen)if(!q.got&&q.e===e)go2(q.t,q.c);
   let leap=false,duck=false;const jump=p.v*.27;
   for(const q of r.props){if(q.e!==e||q.dead)continue;const d=ahead(q.t,-.6);if(!d)continue;if(q.k==='sign')duck=duck||d<2.6;else if(q.k==='lean'){if(d<7&&near>3)to=q.c*sg*1.7}else if(q.k==='stool'){if(d<6&&near>3)to=-q.c*sg;else if(d<jump)leap=true}else if(q.k==='ladder'){if(d<7){to=q.c*sg*1.3;leap=leap||d<jump}}else if(q.k!=='puddle'&&d<jump)leap=true}
   for(const h of r.hunt){if(h.gone||h.stun>0||h.st==='open'||h.st==='mute')continue;if(h.fix===e){const d=ahead(h.s,-.5);if(!d)continue;if(h.k==='popup'||h.k==='verse'){if(d<8)to=h.l>0===sg>0?-1.5:1.5}else if(h.k==='tale'){if(d<8)to=h.l*sg;leap=leap||d<jump}else leap=leap||d<jump}
    else if(h.near<3.4){if(h.k==='atlas'||h.k==='flock'||h.k==='boss'&&h.act==='under')duck=true;else if(h.k!=='cook'&&h.near<2.8)leap=true}}
   const turning=left<5.6&&way;if(turning)to=way*2.8;
   inp.dx=turning?clamp(to-p.tx,-1,1):clamp(to-p.tx,-.55,.55);
   if(leap&&p.z<=0&&!p.ride&&r.t-leaptAt>.35){leaptAt=r.t;inp.leap=true;duck=false}
   inp.duck=duck&&p.z<=.4&&!p.ride},
  // the first round waits for somebody new; anybody else is back at the door they had reached, as when the game opens
  end(){G=kept;kept=null;ptr=null;if(card)shut();shake=flash=slowFor=deliverT=0;touched=false;newRound();if(G.fin&&!G.end&&G.at===STAGES.length-1)finale();else if(G.pend)gift()}
 }
});
