// Residents May Whoop: what the feed needs to know (see shared/page.js).
let kept=null;
const SHOWN=[0,6,16,15,8,27,3,11];
Page.own({save,button:'#snd',muted:()=>!!M.mute,mute:()=>setMute(!M.mute),still:()=>true,back:()=>{resting=true},tell:told,
 // it lights the next piece while the train rolls on, gives the riders what they long for, and ends with a lap of everything that is lit
 show:{
  n:0,due:0,pick:-1,
  start(){kept=M;M=fresh();M.mute=kept.mute;M.n=9;M.seen={tr:1};for(const e of EVE)for(const g of e.g)if(g[0]==='p')give(M,g);M.car=kept.car||1;this.n=0;this.night();
   /* the first pieces are already lit */for(let i=0;i<2;i++)this.choose(true);V.s=Math.max(1,V.L-15);V.segs.forEach(g=>{if(g.s1<V.s)g.hit=true});V.say=null;camGo(true)},
  night(){const e=SHOWN[this.n++%SHOWN.length];press=null;resting=false;begin(e);G.tubes+=e?5:12;G.pass=9;
   /* the first garden is the one a new player starts in, with the good pieces in it already */
   if(!e){G.E={...G.E,first:0,k:6};G.riders[0].w='PBGPAB';G.pool='drop hill dip camel plunge loop cork camel helix dropbend climbbend lift hat bend tunnel'.split(' ')}
   G.hand=[];G.nx=[];G.bag=[];deal(G);shown.tubes=G.tubes;this.due=T+.5;this.pick=-1;size();camGo(true)},
  best(){let b=-1,s=-1e9;G.hand.forEach((o,i)=>{if(!o.legal||!o.ok)return;const e=o.end,up=e.y+e.v*e.v/19.6,room=e.d>0?ZONE[G.z].w-e.x:e.x,v=(o.feel!==G.last?6:-9)+(helps(G,o)?7:0)+(/loop|cork|helix|cobra|hat|plunge|jump|splash|drop|table/.test(o.id)?3:0)+Math.min(up,11)*.5-(room<7?3:0)+(G.tr.some(t=>t.id===o.id)?-2:0)+Math.random()*2;if(v>s){s=v;b=i}});return b},
  choose(at){const i=at===true?this.best():this.pick;press=null;this.pick=-1;if(i<0)return false;return choose(i)},
  step(){resting=false;
   if(cardOn||panel||V.ph==='show'||V.ph==='lap'&&V.s>V.L-7||V.ph==='home'&&V.s>V.L-5&&!(G.b&1)){this.night();return}
   if(V.ph!=='ride'||G.over)return;
   if(this.pick>=0){if(T>this.due){this.choose();this.due=T+.75}return}
   if(T>this.due&&V.L-V.s<11){this.pick=this.best();if(this.pick<0){this.night();return}/* the finger comes down, and then it lets go */press={k:'card',i:this.pick,id:-1};this.due=T+.22}},
  // somebody new begins the first night, in the same garden with the same rider: its first pieces are chosen to teach. Anybody else is back at their own night
  end(){press=null;const first=kept.n===1&&!kept.fin&&!kept.signs.length&&!Object.keys(kept.ev).length&&!(kept.cur&&kept.cur.log);M=kept;kept=null;if(first)M.cur=null;begin1();resting=false}
 }});
