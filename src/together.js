// Walk in together: both of you get up, walk to the door, and the view follows you through it.
// Together(room, talk, {stage, V, door, who, book, long, ajar, was, edge, fx}) -> {go(), back(), skip(), hold(t), remove()}
// room is the room's picture, talk a box holding the talk picture, edge what lies round that picture on a big screen. V says where the room sits: size of the screen, scale and corner.
// The house never moves. Every moment is worked out from the time alone, so any moment can be shown, skipped or stopped.
// Nothing here knows any room by name: the furniture is taken from the picture itself, in the groups rooms.js puts it in (seat, mid, side, sofa, rest).
const Together=(()=>{
const NS='http://www.w3.org/2000/svg',U=36,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix1=(a,b,u)=>a+(b-a)*u,part=(t,a,b)=>clamp((t-a)/(b-a)),soft=u=>u*u*(3-2*u),io=u=>u<.5?2*u*u:1-(2-2*u)**2/2,out=u=>1-(1-u)**3,hump=u=>Math.sin(Math.PI*clamp(u)),over=(u,k=1.7)=>1+(k+1)*(u-1)**3+k*(u-1)**2,deg=180/Math.PI;
// ---------- where they walk, in squares of floor ----------
const SEAT={host:[2.9,2.6],you:[2.62,5.15]},UP={host:[2.45,3.72],you:[3.2,3.98]};
const MID=[[4.58],[1.72],[1.44],[4.3]];
const WAY={host:[[[1.2,4.25]],[[1.15,3.6],[.8,2.1]],[[1,3.75],[.7,1.75],[1.15,.8]],[[4.5,3.65],[4.45,1.4]]],you:[[[1.4,4.2]],[[1.3,3.75],[.8,2.1]],[[1.1,3.85],[.72,1.75],[1.5,.85]],[[4.4,3.55],[4.62,1.5]]]},SIDE=[[1.9,4.12],[1.9,4.12],[4.15,4.02],[4.15,4.02]];
const route=(who,i)=>{const L=i<2,m=MID[i][0],up=i===3?(who==='host'?[3.35,3.72]:[3.7,4]):UP[who],door=(o,s=0)=>L?[o,m+s]:[m+s,o];
 // corners are cut round, then the line is measured
 // once through, the host turns off behind one side of the doorway and you behind the other, so nobody has to fade away
 const G=(who==='host'?door(0,-.3):door(0,.34)).map(n=>n*U);let p=(who==='side'?[SEAT.you,[3.17,4.02],SIDE[i]]:[SEAT[who],up,...WAY[who][i],who==='host'?door(0,-.3):door(0,.34),...(who==='host'?[door(-.45,-.7),door(-.95,-1.9),door(-1.1,-3.2)]:[door(-.45,.42),door(-1.1,1.5),door(-1.3,3.2)])]).map(v=>v.map(n=>n*U));
 for(let r=0;r<3;r++)p=p.flatMap((a,j)=>{const b=p[j+1];return j===p.length-1?[a]:[...(j?[]:[a]),[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75],...(j===p.length-2?[b]:[])]});p=p.filter((v,j)=>!j||Math.hypot(v[0]-p[j-1][0],v[1]-p[j-1][1])>.01);
 const at=[0];for(let j=1;j<p.length;j++)at.push(at[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));
 let near=0,best=1e9;p.forEach((v,j)=>{const d=Math.hypot(v[0]-G[0],v[1]-G[1]);if(d<best){best=d;near=j}});
 const pos=s=>{s=clamp(s,0,at.at(-1));let j=1;while(j<at.length-1&&at[j]<s)j++;const u=(s-at[j-1])/(at[j]-at[j-1]||1);return [mix1(p[j-1][0],p[j][0],u),mix1(p[j-1][1],p[j][1],u)]};
 return {pos,gate:who==='side'?at.at(-1):at[near],all:at.at(-1)}};
const yawOf=(x,y)=>Math.atan2(y-x,x+y)*deg,wrap=(a,b)=>b+((a-b)%360+540)%360-180;   // a, turned to sit nearest to b

// ---------- one walk: feet are put down on the floor and stay there; the body travels over them ----------
// o: r (route), rest (which way they face on the chair), feet (where feet rest when sitting), stride, d (how long both feet stay down), back (walking home)
const gait=o=>{
 const {r,rest,feet,back}=o,home=o.home,S=r.all,from=back?r.gate+o.from:0,pos=s=>r.pos(back?from-s:s),len=back?from:S;
 // heading, smoothed, and turned towards how they sit when they are near the chair
 const N=60,W=o.turn||30,raw=[];let last=back?null:rest;
 for(let i=0;i<=N;i++){const s=len*i/N,a=pos(Math.max(0,s-W*.5)),b=pos(Math.min(len,s+W)),near=back?len-s:s,q=yawOf(b[0]-a[0],b[1]-a[1]);let y=last===null?q:wrap(q,last);
  if(last!==null)y=clamp(y,last-60,last+60);last=y;raw.push([y,near])}
 if(back){const e=wrap(rest,raw.at(-1)[0]);raw.forEach(v=>{const u=soft(1-clamp((v[1]-o.sitTurn*.45)/(o.sitTurn*.9)));v[0]=mix1(v[0],e,u)});}
 else raw.forEach(v=>{const u=soft(clamp(v[1]/o.sitTurn));v[0]=mix1(rest,v[0],u)});
 let yaw=s=>{const i=clamp(s/len)*N,j=Math.min(N-1,i|0);return mix1(raw[j][0],raw[j+1][0],i-j)+0};if(o.face)yaw=s=>mix1(o.face,rest,soft(clamp(s/len)));
 // where each foot comes down
 const d=o.d,off=back?0:.4,total=back?Math.max(o.face?2:3,Math.round(len/o.stride-.6)):99,stride=back?len/(total+.5-d):o.stride,plants=[];
 const spot=(j,s)=>{const c=pos(clamp(s,0,len)),y=yaw(s),h=Walker.way(y),sd=j%2?o.lead:-o.lead;return {p:[c[0]+h[1]*sd*o.wide,c[1]-h[0]*sd*o.wide,0],yaw:y}};
 if(back){for(let j=-1;j<total;j++)plants.push([j,spot(j,j*stride)]);for(const j of [total,total+1])plants.push([j,feet[(j%2?o.lead:-o.lead)>0?0:1]])}
 else{for(const j of [-1,0])plants.push([j,feet[(j%2?o.lead:-o.lead)>0?0:1]]);for(let j=1;(j+.1)*stride<S+stride*2;j++)plants.push([j,spot(j,(j+off-.3)*stride)])}
 const get=new Map(plants);
 return {pos,yaw,len,stride,plants,goneAt:back?1e9:r.all-6,state:s=>{const p=s/stride-off+(back?0:.3*soft(clamp(s/stride)));   // the first step comes off the chair a little sooner

  const foot=sd=>{let j=-1;while(get.has(j+1)&&p>=j+1-.5-d+1e-6)j++;if((j%2?o.lead:-o.lead)!==sd)j--;const a=get.get(j)||get.get(j+2),b=get.get(j+2),u=b?clamp((p-(j+.5+d))/(1-2*d)):0;if(!u||!b)return {p:a.p,yaw:a.yaw,pitch:0};
   const e=soft(u)*.6+u*.4;return {p:[mix1(a.p[0],b.p[0],e),mix1(a.p[1],b.p[1],e),o.lift*Math.sin(Math.PI*Math.pow(u,.8))],yaw:mix1(a.yaw,wrap(b.yaw,a.yaw),e),pitch:o.flat?0:-46*hump(u*1.7)+16*hump((u-.55)/.6)}};
  return {p,feet:[foot(1),foot(-1)]}}}};

const el=(c,html='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=html;return e};

const moves=e=>e?e.getAnimations({subtree:true}).filter(a=>a.animationName):[];

return Object.assign((room,talk,o)=>{
 const V=o.V,i=o.door,left=i<2,robot=o.who==='robot',vb=room.getAttribute('viewBox'),P=n=>room.querySelector(`[data-p="${n}"]`),kids=n=>[...P(n)?.children||[]],R=(x,y)=>[V.ox+x*V.k,V.oy+y*V.k];
 // ---------- the room again, in layers, so people can pass behind and in front of things ----------
 const box=el('together'),house=el('house'),near=el('near'),pic=(html,z,c='')=>{const e=el(c,`<svg xmlns="${NS}" viewBox="${vb}" preserveAspectRatio="none">${html}</svg>`);if(z!=null)e.style.zIndex=z;return e};
 const s0=x=>x?x.outerHTML.replace(/ (data-touch|role|tabindex|aria-label)="[^"]*"/g,''):'',all=l=>`<g>${l.map(s0).join('')}</g>`,svgHTML=n=>all([].concat(n).flatMap(kids));
 // what is drawn before a person is behind them, and what comes after is in front
 const seats=kids('seat'),hi=seats.findIndex(e=>e.matches('[data-host]')),sofa=kids('sofa'),yi=sofa.findIndex(e=>e.matches('[data-you]')),pi=Math.max(0,sofa.findIndex(e=>e.matches('.pad'))),pat=sofa.slice(pi+1,yi)[0];
 const wrapper=document.createElement('div');wrapper.innerHTML=room.outerHTML;const back=wrapper.firstElementChild;back.querySelector('.near').remove();back.querySelectorAll('[tabindex]').forEach(e=>e.removeAttribute('tabindex'));
 const lampG=back.querySelector('[data-p=corner]');lampG?.remove();const far=el('far3');far.append(back);const door=back.querySelector(`[data-i="${i}"]`),hole=door.querySelector('clipPath polygon').getAttribute('points');
 const leafG=door.cloneNode(true);leafG.querySelectorAll(':scope>:not(.slab):not(defs)').forEach(e=>e.classList.contains('spill')?e.setAttribute('visibility','hidden'):e.remove());door.querySelector(':scope>.slab').setAttribute('visibility','hidden');
 const inside=door.querySelector('.inside').parentNode.cloneNode(true);
 const plainly=e=>e.outerHTML.replace(/ (data-[a-z]+|role|tabindex|aria-label)="[^"]*"/g,''),host=Walker.host(o.who,o.book,'<g data-host-copy>'+plainly(room.querySelector('[data-host]'))+'</g>'),you=Walker.you(plainly(room.querySelector('[data-you]')));
 const L={ground:pic('<g fill="#2b2238"><ellipse data-s="0" rx="1" ry="1"/><ellipse data-s="1" rx="1" ry="1"/></g>',1),leaf:pic('',3),lamp:pic(s0(lampG),3.5),chair:pic(all(seats.slice(0,hi)),6),host:pic(host.legs+host.top,7),arm:pic(all([...seats.slice(hi+1),...kids('mid')]),8),side:pic(svgHTML('side'),9),legs:pic(you.legs,8.6),seat:pic(all(sofa.slice(0,pi+1)),12),you:pic(you.top,13),hand:pic(pat?plainly(pat):'<g></g>',12),rest:pic(all([...sofa.slice(yi+1),...kids('rest')]),14)};
 // half steps are not allowed in z-index, so everything is doubled
 for(const k in L){L[k].style.zIndex=Math.round((L[k].style.zIndex||0)*2);near.append(L[k])}L.legs.style.zIndex=17;L.hand.style.zIndex=25;L.side.style.zIndex=19;L.lamp.style.zIndex=3;
 L.leaf.firstElementChild.append(leafG);const warm=pic('');warm.firstElementChild.append(inside);
 house.append(warm,far,near);box.append(house);o.stage.append(box);
 far.style.background=`linear-gradient(var(--top),var(--low)) 0 ${-V.head}px / 100% ${V.all}px`;
 const pts=hole.trim().split(/\s+/).map(s=>R(...s.split(',').map(Number)));
 // the part you can really see through: the doorway less the thickness of the wall and the sill
 const deep=.4*U/82,slim=(a,b)=>[mix1(b[0],a[0],deep),mix1(b[1],a[1],deep)],rise=.4*U*V.k,clear=[[pts[0][0],pts[0][1]-rise],(v=>[v[0],v[1]-rise])(slim(pts[0],pts[1])),slim(pts[3],pts[2]),pts[3]],
  lens=(k=>[[mix1(clear[0][0],clear[1][0],k),mix1(clear[0][1],clear[1][1],k)-3*V.k],clear[1].map((v,j)=>v-3*V.k*j),clear[2].map((v,j)=>v+3*V.k*j),[mix1(clear[3][0],clear[2][0],k),mix1(clear[3][1],clear[2][1],k)+3*V.k]])(.1),c=[(lens[0][0]+lens[2][0])/2,(lens[0][1]+lens[2][1])/2];
 const cut=(P,r)=>`polygon(${P.map(p=>p.map((v,j)=>(c[j]+(v-c[j])/r).toFixed(1)+'px').join(' ')).join(',')})`;
 far.style.clipPath=`path(evenodd,"M-900 -900H2400V2400H-900ZM${pts.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')}Z")`;house.style.transformOrigin=`${c[0]}px ${c[1]}px`;
 host.grab([L.host]);you.grab([L.legs,L.you]);
 const chairAt=R(...Walker.at([2.9*U,2.6*U,0])),sofaAt=R(...Walker.at([2.9*U,5*U,0]));
 // things in front of the doorway are nearer than it is, so they grow faster and drop out of the bottom of the view: [how much nearer, springs from]
 const NEAR={chair:[.3,chairAt],arm:[.3,chairAt],side:[.4],seat:[.5,sofaAt],rest:[.5,sofaAt]};for(const k of [...Object.keys(NEAR),'legs','you'])L[k].style.transformOrigin='0 0';let drop=null;
 const drops=()=>{drop={};for(const k in NEAR){const b=L[k].firstElementChild.getBBox(),top=R(0,b.y)[1]-c[1],r=Z**(1+NEAR[k][0]);drop[k]=[top,Math.max(0,(V.h-c[1]+12)/r-top)]}
  // the lamp goes up and out of the top, an open door slides out at its hinges, and on the way back you come up from below
  const b=L.lamp.firstElementChild.getBBox();drop.lamp=Math.max(0,R(0,b.y+b.height)[1]-c[1]+(c[1]+12)/Z);const [,hy]=R(...Walker.at([SIDE[i][0]*U,SIDE[i][1]*U,165]));drop.you=Math.max(0,(V.h-c[1]+12)/Z**1.4-(hy-c[1]))};
 const nearer=(k,z,e)=>{const [p,o]=NEAR[k],r=z**(p*e),d=drop[k][1]*e**1.6;return {out:(drop[k][0]+d)*r*z+c[1]>V.h+4,t:`translate(${(c[0]*(1-r)).toFixed(2)}px,${(c[1]*(1-r)+d*r).toFixed(2)}px) scale(${r.toFixed(4)})`}};
 // how far to go in before the doorway is bigger than the picture
 let Z=1;lens.forEach((a,j)=>{const b=lens[(j+1)%4],x=b[1]-a[1],y=a[0]-b[0],h=(a[0]-c[0])*x+(a[1]-c[1])*y,g=h<0?-1:1;for(const e of [[0,0],[V.w,0],[0,V.h],[V.w,V.h]])Z=Math.max(Z,((e[0]-c[0])*x+(e[1]-c[1])*y)*g/Math.abs(h))});Z=Math.min(45,Z*1.04);
 const m=[V.w/2,V.h/2],tall=pts[0][1]-pts[3][1],small=Math.max(tall*1.12/V.h+.02,Math.abs(pts[1][0]-pts[0][0])*1.1/V.w,(Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1])))*1.04/V.h);
 // ---------- the talk picture's own parts ----------
 const wrap=c=>{const e=talk.querySelector(c);if(!e)return null;const g=document.createElementNS(NS,'g');e.replaceWith(g);g.append(e);return g},TK={who:wrap('.person'),arms:wrap('.arms'),m1:wrap('.cup.l'),m2:wrap('.cup.r')};
 // from the picture's edge down to the hem: only seen while they stand behind the table
 if(TK.who){const g=TK.low=document.createElementNS(NS,'g');g.setAttribute('transform',TK.who.firstElementChild.getAttribute('transform'));g.setAttribute('visibility','hidden');g.innerHTML=Walker.low(o.who);TK.who.append(g)}
 const first=!!o.long;let speed=1,trip=null,raf=0;

 // ---------- the plan for each trip ----------
 const plan=dir=>{
  const quick=dir==='out'||!first,rh=route('host',i),ry=route('you',i),A={rest:0,sitTurn:46,wide:6,lead:left?-1:1},B={rest:180,sitTurn:40,wide:5.500,lead:left?-1:1};
  const fp=(x,y,yaw)=>({p:[x*U,y*U,0],yaw}),hf=robot?[fp(3.2,2.86,20),fp(2.62,3,-10)]:[fp(3.2,2.78,20),fp(2.56,3,20)],yf=[fp(3,4.02,180),fp(3.3,4.02,180)];
  const base=quick?{d:.02,lift:12}:{d:.08,lift:8},hs=robot?{stride:quick?46:35,flat:1,lift:quick?7:5,turn:24}:{stride:quick?58:45},ys={stride:quick?58:45};
  if(dir==='in'){
   const v=(first?245:378)*[.86,1,1,1][i]*(first||i!==0?1:.9),h=gait({...base,...A,...hs,r:rh,feet:hf}),y=gait({...base,...B,...ys,r:ry,feet:yf}),a=.22,Th=rh.gate/v/(1-a/2)+(first?.02:0),lag=first?.24:.13,h0=first?.05:.01,y0=first?.25:.12,Ty=Math.max(ry.gate/v/(1-a/2),Th+h0+lag-y0);
   const run=(T,g)=>(t,t0)=>{const u=Math.max(0,(t-t0)/T);return g*(u<a?u*u/(2*a):u-a/2)/(1-a/2)};
   const zoom=y0+Ty-(first?.22:.2),zl=first?.46:.36,here=zoom+zl*.68,sit=here+(first?.05:.02),sl=first?.22:.18,end=sit+sl+(first?.17:.15);
   let gone=zoom;while(gone<here-.12&&(s=>rh.gate+(s-rh.gate)*2.8)(run(Th,rh.gate)(gone,h0))<rh.all-6)gone+=.01;
   return {dir,h,y,gone:Math.max(zoom+zl*.2,gone),sh:t=>{const s=run(Th,rh.gate)(t,h0);return s>rh.gate?rh.gate+(s-rh.gate)*2.8:s},sy:t=>run(Ty,ry.gate)(t,y0),gh:rh.gate,gy:ry.gate,h0,y0,rise:first?.3:.2,zoom,zl,here,sit,sl,end,open:first?.3:.2,glance:[h0+Th*(first?.56:.5),first?.5:.3],bob:quick?3.4:2.3,Th,Ty}}
  // home again: through the door first the player, then the host
  const h=gait({...base,...A,...hs,r:rh,feet:hf,back:1,from:78,sitTurn:58}),rs=route('side',i),y=gait({...base,...B,...ys,r:rs,feet:yf,back:1,from:0,sitTurn:62,face:left?140:220}),v=515,b=.3,run=T=>u=>{u=clamp(u);return (u<1-b?u:1-b+(u-1+b)-(u-1+b)**2/(2*b))/(1-b/2)};
  const Th=h.len/v/(1-b/2),Ty=y.len/210/(1-b/2),y0=.19,h0=.15,te=Math.max(y0+Ty,h0+Th),end=te+.16;
  return {dir,h,y,sh:t=>h.len*run(Th)((t-h0)/Th),sy:t=>y.len*run(Ty)((t-y0)/Ty),h0,y0,zoom:0,zl:.34,end,bob:3.2,Th,Ty,eh:h0+Th,ey:y0+Ty,close:Math.min(end-.24,h0+.34)}};

 const shadows=[...L.ground.querySelectorAll('ellipse')];
 const person=(w,G,s,t,x)=>{                                                     // x: {sit 0..1, arms, bob ...}
  const st=G.state(s),f=w.f,[gx,gy]=G.pos(s),ph=st.p,mv=x.move,yaw=G.yaw(s),h=Walker.way(yaw),stance=Math.cos(Math.PI*ph)*(left?-1:1)*-1;
  const k=x.k,sway=mv*stance*(robot&&w===host?1.2:1.6),bob=mv*x.bob*(w.f.metal?.6:1)*Math.cos(2*Math.PI*ph),sitZ=w===you?33:40.6;
  const z=mix1(f.hip[0]+bob,sitZ,x.sit)+(x.dip||0),swing=Math.sin(Math.PI*ph)*mv;                      // swing: which leg is ahead
  const g=[gx+h[1]*sway,gy-h[0]*sway];const ahead=n=>{const F=st.feet[n].p;return clamp(((F[0]-gx)*h[0]+(F[1]-gy)*h[1])/26,-1.2,1.2)*mv};
  const amp=f.metal?20:x.fast?46:34,arm=n=>{const q=ahead(1-n);return [q*amp+(f.metal?4:0),f.metal?14:(x.fast?52:26)+q*16,f.metal?.14:.07,f.metal?.1:-.1]};
  const arms=[arm(0),arm(1)],lap=w===you?[14,56,.12,-.4]:[18,66,.08,-.5];if(x.book!=null)arms[x.book]=[-10+ahead(1-x.book)*7,74,.14,-.12];
  for(const n of [0,1])arms[n]=arms[n].map((v,j)=>mix1(v,lap[j],x.sit));
  const fwd=(h[0]-h[1])*.866;
  w.pose({g,z,yaw,k,feet:st.feet,arms,lean:(fwd*(x.fast?7:4)*mv+fwd*(x.tip||0)),roll:f.metal?stance*(x.fast?7:5.5)*mv:stance*1.3*mv,look:x.look||0,nod:-bob*.35+(x.nod||0),tilt:x.tilt||0,wag:f.metal?-stance*16*mv:0,book:x.book,lap:soft(part(x.sit,.15,1)),rest:x.rest||0,squash:x.squash||1,armless:w===you&&x.sit>.86,exact:!!trip?.hold});
  const c0=Walker.at([gx,gy,0]),e=shadows[w===host?0:1],r=19*k*(1-.12*(bob/x.bob||0)*mv);e.setAttribute('transform',`translate(${c0[0].toFixed(2)} ${c0[1].toFixed(2)}) scale(${r.toFixed(2)} ${(r*.5).toFixed(2)})`);e.setAttribute('opacity',(.2*x.shade).toFixed(3));return [gx,gy]};
 // further away is a little smaller, so a head on its way through never meets the top of the door
 const size=(g)=>{const a=left?g[0]:g[1],b=left?g[1]-MID[i][0]*U:g[0]-MID[i][0]*U,d=Math.hypot(a,b);return (1-.09*soft(1-clamp(d/80))-(a<0?-a*.0012:0))*Math.min(1,(144+a)/138)};
 const V1=(e,v)=>{if(e._on!==v){e._on=v;e.style.visibility=v?'visible':'hidden'}},Zi=(e,v)=>{if(e._z!==v)e.style.zIndex=e._z=v},O=(e,v)=>{v=+clamp(v).toFixed(3);if(e._o!==v){e._o=v;e.style.opacity=v===1?'':v}},X=(e,v)=>{if(e._x!==v)e.style.transform=e._x=v},Cl=(e,v)=>{if(e._c!==v)e.style.clipPath=e._c=v};
 const springy=(t,a)=>{const u=(t-a)/.3;return u<=0||u>=1?1:1+.055*Math.sin(u*Math.PI*2.5)*(1-u)};

 const ajar=o.ajar||0;
 const paint=(T,t)=>{
  const into=T.dir==='in',fast=!into||!first;
  // the door
  const turn=into?(t<=0?ajar:mix1(ajar,Doors.WIDE,Math.max(0,over(part(t,0,T.open),1.3)))):mix1(Doors.WIDE,ajar,io(part(t,T.close,T.close+.22)));for(const g of [door,leafG])if(g._t!==turn){g._t=turn;Doors.set(g,turn)}
  door.querySelector(':scope>.slab').setAttribute('visibility','hidden');leafG.querySelector('.spill').setAttribute('visibility','hidden');
  Zi(L.leaf,turn>Doors.WIDE*.8?10:3);                                                   // the lamp in the corner stays in front of a door that is still swinging
  // people
  const sh=T.sh(t),sy=T.sy(t),hg=T.h.pos(sh),yg=T.y.pos(sy),past=(g)=>left?-g[0]:-g[1];
  let hu,yu,hm,ym,dipH=0,dipY=0,sqH=1,sqY=1,tip=0;
  if(into){hu=1-soft(part(t,.01,.01+T.rise));yu=1-soft(part(t,T.y0*.8,T.y0*.8+T.rise));hm=soft(part(sh,8,44));ym=soft(part(sy,8,44));tip=9*hump(part(t,0,T.rise*1.2));
   sqH=1-.05*hump(part(t,0,T.h0*.9))+.04*hump(part(t,T.h0,T.h0+T.rise));sqY=1-.05*hump(part(t,0,T.y0*.9))+.04*hump(part(t,T.y0,T.y0+T.rise))}
  else{hu=io(part(sh,T.h.len-46,T.h.len));yu=io(part(sy,T.y.len-38,T.y.len));hm=1-soft(part(sh,T.h.len-30,T.h.len));ym=1-soft(part(sy,T.y.len-30,T.y.len));sqH=1-.07*hump(part(t,T.eh-.03,T.eh+.13));sqY=1-.07*hump(part(t,T.ey-.03,T.ey+.13))}
  const look=into&&T.glance?hump(part(t,T.glance[0],T.glance[0]+T.glance[1]))**.7:0,facing=T.h.yaw(sh),turnTo=(facing<180&&facing>0?-1:1)*(facing>180?-1:1);
  const goal=robot?(facing>0?-facing:-facing):facing>180?92:facing>0?-95:95;
  person(host,T.h,sh,t,{sit:hu,move:hm,k:size(hg),bob:T.bob,fast,book:into?(i===3?1:0):(left?1:0),squash:sqH,tip:into?tip:-6*hump(hu),rest:into?1-part(t,0,.07):part(t,T.eh+.04,T.eh+.12),nod:into?-3*hump(part(t,0,.16)):0,look:look*goal,tilt:look*(goal>0?-5:5),shade:clamp(1-past(hg)/30)*(1-clamp(hu))});
  person(you,T.y,sy,t,{sit:yu,move:ym,k:size(yg),bob:T.bob,fast,squash:sqY,tip:into?tip:0,shade:clamp(1-past(yg)/30)*(1-clamp(yu)),look:0,rest:into?1-part(t,0,.05):part(t,T.ey+.03,T.ey+.11)});
  O(L.hand,into?1-part(t,0,.07):0);
  // who is in front of what
  const low=(g)=>left?g[0]<1.75*U&&(i===0||g[1]<3.62*U||g[0]<1.3*U):i===2&&(g[0]<1.6*U&&g[1]<3.5*U||g[0]<2.4*U&&g[1]<1.6*U),up=hu<.35&&hg[1]>3.15*U||hg[0]>4.3*U;
  Zi(L.host,low(hg)?4:up||into&&sh>40?17:14);if(L.host._z===17)L.host.style.order=0;
  const yl=low(yg);Zi(L.legs,yl?7:18);Zi(L.you,yl?8:yg[1]>4.25*U?26:18);
    // the view goes in, or comes back out
  const zu=into?part(t,T.zoom,T.zoom+T.zl):1-part(t,0,T.zl),e=into?io(zu):1-out(1-zu)**1.15,z=Z**e;
  X(house,z===1?'none':`scale(${z.toFixed(4)})`);const s0=small*(1/small)**e,q=(s0-small)/(1-small);
  // the picture is always at least as big as the part of the doorway you can see
  let s=s0;for(const j of [0,1]){const at=c[j]+(m[j]-c[j])*q,far=j?V.h:V.w,ends=pts.map(p=>c[j]+(p[j]-c[j])*z);s=Math.max(s,(at-Math.max(0,Math.min(...ends)))/m[j],(Math.min(far,Math.max(...ends))-at)/m[j])}X(talk,s===1?'none':`translate(${(c[0]+(m[0]-c[0])*q-s*m[0]).toFixed(2)}px,${(c[1]+(m[1]-c[1])*q-s*m[1]).toFixed(2)}px) scale(${s.toFixed(4)})`);
  if(o.edge)O(o.edge,part(q,.84,1));
  if(e&&!drop)drops();X(L.lamp,e?`translateY(${(-drop.lamp*e**1.6).toFixed(2)}px)`:'none');X(L.leaf,e?`translateX(${((left?-7:7)*V.k*e**1.6).toFixed(2)}px)`:'none');
  const rY=z**(.4*e),cutBy=(p,r)=>p<=0?'none':cut(p<6?pts:clear,r),pH=past(hg),pY=into?past(yg):0,yt=e?`translate(${(c[0]*(1-rY)).toFixed(2)}px,${(c[1]*(1-rY)+(into?0:drop.you*rY*e**1.6)).toFixed(2)}px) scale(${rY.toFixed(4)})`:'none';
  Cl(L.host,cutBy(pH,1));V1(L.host,pH<=0||(into?sh<T.h.goneAt:t>T.h0));for(const k of ['legs','you']){X(L[k],yt);Cl(L[k],cutBy(pY,rY))}
  O(L.ground,1-part(zu,.1,.35));O(warm.querySelector('.inside'),into?1-part(zu,.02,.42):1-part(zu,.02,.42));
  const spring={chair:into?T.h0+T.rise*.35:T.eh-.06,seat:into?T.y0+T.rise*.3:T.ey-.06};spring.arm=spring.chair;spring.rest=spring.seat;
  for(const k in NEAR){if(e){const n=nearer(k,z,e);V1(L[k],!n.out);X(L[k],n.t);continue}V1(L[k],true);const v=spring[k]==null?1:springy(t,spring[k]),w=1-(v-1)*.4,o=NEAR[k][1];X(L[k],v===1?'none':`translate(${(o[0]*(1-w)).toFixed(2)}px,${(o[1]*(1-v)).toFixed(2)}px) scale(${w.toFixed(4)},${v.toFixed(4)})`)}
  // the other side: they come round the table, sit, open the notebook, and the mugs land
  const tr=(e,v)=>{if(e&&e._t!==v){e._t=v;v?e.setAttribute('transform',v):e.removeAttribute('transform')}};
  let dx=0,dy=0,a1=0,a2=0,sq=1,sway=0;const high=robot?66:104,from=left?1:-1;
  const stride=u=>{dx=from*330*(1-u);dy=-high-Math.abs(Math.sin(u*Math.PI*3))*9;sway=Math.sin(u*Math.PI*3)*1.6};
  if(into){const d=part(t,T.sit,T.sit+T.sl),b=part(t,T.sit+T.sl,T.sit+T.sl+.15);stride(1-(1-part(t,T.gone,T.here))**1.7);
   if(t>=T.sit){dy=-high*(1-d*d*(1.5-.5*d))-5*hump(part(d,0,.3));sway=0}if(b>0&&b<1){dy=11*Math.sin(b*Math.PI*2)*(1-b)**1.2;sq=1-.05*hump(b*1.6)}
   a1=part(t,T.sit+T.sl*.8,T.sit+T.sl*.8+.15);a2=part(t,T.sit+T.sl,T.sit+T.sl+.15)}
  else{const d=out(part(t,0,.07)),w=part(t,.04,.19);if(w>0)stride(1-w*w);else dy=-high*d;a1=a2=1}
  const mv=(x,y,q)=>x||y||q!==1||sway?`translate(${x.toFixed(1)} ${y.toFixed(1)})${sway?` rotate(${sway.toFixed(2)} 215 566)`:''}${q!==1?` translate(0 ${(566*(1-q)).toFixed(2)}) scale(1 ${q.toFixed(4)})`:''}`:'',lift=mv(dx,Math.min(0,dy),1);
  if(TK.low)TK.low.setAttribute('visibility',dy<-1?'visible':'hidden');tr(TK.who,mv(dx,dy,sq));tr(TK.arms,lift);
  const mug=(e,u,x,y,d)=>{const fall=part(u,0,.5),b=part(u,.5,1);tr(e,u>=1?'':`translate(${x} ${(y-d*(1-fall*fall)).toFixed(1)}) scale(${(1+.1*hump(b)).toFixed(3)} ${(1-.13*hump(b)+.0).toFixed(3)}) translate(${-x} ${-y})`);O(e,part(u,0,.2))};mug(TK.m1,a1,108,606,52);mug(TK.m2,a2,322,612,46)};

 // ---------- playing it ----------
 const sounds=T=>T.dir==='in'?[[.01,'creak'],[T.h0+T.Th*.45,'step'],[T.h0+T.Th*.75,'step'],[T.zoom,'whoosh'],[T.sit+T.sl*.35+.1,'mug'],[T.sit+T.sl*.6+.1,'mug']]:[[.01,'whoosh'],[T.y0+T.Ty*.5,'step'],[T.ey,'land']];
 const tidy=()=>{TK.low?.setAttribute('visibility','hidden');box.classList.remove('on');for(const e of [talk,house])X(e,'none');talk.style.transform='';for(const e of [TK.who,TK.arms,TK.m1,TK.m2])if(e){e.removeAttribute('transform');e._t='';e.style.opacity=e.style.visibility='';e._o=1}talk._x=''};
 const stop=ok=>{const T=trip;if(!T)return;trip=null;cancelAnimationFrame(raf);tidy();T.done(ok)};
 // whatever the seated picture was doing (patting the seat, blinking) carries on into the first moment, then stops
 const same=go=>{for(const a of moves(L.seat.firstElementChild))a.cancel();for(const [k,e] of [['host',L.host.querySelector('[data-host-copy]')],['pat',L.hand.firstElementChild]])moves(e).forEach((m,i)=>{const w=go&&o.was?.[k]?.[i];m.currentTime=w&&w[0]===m.animationName?w[1]:0;m.pause()})};
 const play=dir=>{stop(false);const T=plan(dir);let was=null;T.t=0;T.n=0;T.fx=sounds(T);T.hold=false;box.classList.add('on');
  T.tick=now=>{if(trip!==T)return;if(was!==null&&!T.hold)T.t+=Math.min(60,now-was)/1000*speed;was=now;if(!drop&&T.n++)drops();if(!T.hold){while(T.fx.length&&T.fx[0][0]<=T.t)o.fx?.(T.fx.shift()[1]);if(T.t>=T.end)return stop(true);paint(T,T.t)}raf=requestAnimationFrame(T.tick)};
  T.fx.sort((a,b)=>a[0]-b[0]);trip=T;paint(T,0);same(dir==='in');raf=requestAnimationFrame(T.tick);return new Promise(r=>T.done=r)};
 tidy();
 return {go:()=>play('in'),back:()=>play('out'),skip:()=>stop(true),speed:v=>speed=v,remove:()=>{stop(false);box.remove()},get busy(){return !!trip},get total(){return trip?.end},get plan(){return trip},hold:t=>{if(trip){trip.hold=true;trip.t=t;paint(trip,t)}},time:dir=>plan(dir).end}},{
// how far along the picture's own small movements are
clock:svg=>{const at=e=>moves(e).map(a=>[a.animationName,a.currentTime]);return {host:at(svg.querySelector('[data-host]')),pat:at(svg.querySelector('.pad+g:not([data-you])'))}}})})();
