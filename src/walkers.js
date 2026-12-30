// The two people who walk. Walker.host(who, book) and Walker.you() give {legs, top, grab(root), pose(state)}.
// A figure is two legs, two arms, a body and a head. Legs and arms only ever move by transforms. The body and the head
// are small models: rings of a certain width and depth, one above the other, so they can be drawn from any side.
// A turned face is a real three-quarter face, then a side view, then the back of the hair. Each side is drawn once, when first needed.
// Needs Portrait.kit from people.js. Each person's hair and clothes for walking are in HAIR and WEAR below.
const Walker=(()=>{
const R=Math.PI/180,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),n=v=>+v.toFixed(2),n1=v=>+v.toFixed(1);
const at=v=>[215+(v[0]-v[1])*.866,400+(v[0]+v[1])*.5-v[2]];                       // floor and height in px, to the room's picture
const way=yaw=>{const c=Math.cos(yaw*R),s=Math.sin(yaw*R);return [(c-s)*.7071,(c+s)*.7071]};   // 0 faces you, + turns to the left of the picture, 180 faces away
const {CAST,bl,tones}=Portrait.kit,DIM='#1d1230',GLOW='#ffe9c4',SW=7.2,STEP=5;

// ---------- a model made of rings ----------
// rows: [height, half width, how far forward, how far back]; in between it is a smooth curve
const table=rows=>y=>{let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;const a=rows[i-1],b=rows[i],p=rows[i-2]||a,q=rows[i+1]||b,h=b[0]-a[0]||1,t=clamp((y-a[0])/h);
 return a.slice(1).map((v,k)=>{const w=b[k+1],d=(w-v)/h,m0=i>1?(d+(v-p[k+1])/(a[0]-p[0]||1))/2:d,m1=i<rows.length-1?(d+(q[k+1]-w)/(q[0]-b[0]||1))/2:d,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*v+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*w+(t3-t2)*h*m1})};
const dome=(top,yc,w,f,b,below=[],e=2.3)=>[...[0,.008,.03,.1,.22,.38,.58,.8,1].map(u=>{const q=Math.pow(1-Math.pow(1-u,e),1/e)||.03;return [top+(yc-top)*u,w*q,f*q,b*q]}),...below];
const levels=(a,b,step=7)=>{const m=Math.max(2,Math.ceil((b-a)/step));return Array.from({length:m+1},(_,i)=>a+(b-a)*i/m)};
const xy=v=>n1(v[0])+' '+n1(v[1]),line=p=>'M'+p.map(xy).join('L'),soft=p=>p.length<4?line(p):`M${xy(p[0])}`+p.slice(1,-1).map((v,i)=>{const w=p[i+2],m=i===p.length-3?w:[(v[0]+w[0])/2,(v[1]+w[1])/2];return `Q${xy(v)} ${xy(m)}`}).join('');
// looking at everything from one side: turn = where the nose points, + is the right of the picture
const look=turn=>{const s=Math.sin(turn*R),c=Math.cos(turn*R),DIP=.085;
 const pt=(x,y,z)=>{const d=z*c-x*s;return [x*c+z*s,y+d*DIP,d]};
 const shell=(rows,y0=rows[0][0],y1=rows.at(-1)[0],step)=>{const T=table(rows),ys=levels(y0,y1,step),C=new Map(),ring=y=>{let g=C.get(y);if(!g){const [a,f,b]=T(y);g={y,a:Math.max(.5,a),z:(f-b)/2,d:Math.max(.5,(f+b)/2)};g.e=Math.atan2(g.a*c,g.d*s)/R;C.set(y,g)}return g},on=(g,t)=>pt(g.a*Math.sin(t*R),g.y,g.z+g.d*Math.cos(t*R));
  const edge=g=>g.e,near=(t,B)=>{const m=B-90;return t+360*Math.round((m-t)/360)};     // B: the right-hand edge you can see; the left one is B-180
  // the part between two angles, cut to what can be seen; lo and hi may depend on the height
  const region=(lo,hi,a=y0,b=y1)=>{const L=[],H=[],q=levels(a,b,step);let any=0,first,last;for(const y of q){const g=ring(y),B=edge(g),A=B-180;let l=lo(y,A,B),h=hi(y,A,B);l=clamp(l,A,B);h=clamp(h,A,B);if(h-l>1)any=1;else h=l;L.push(on(g,l));H.push(on(g,h));last=[g,l,h];first=first||last}
   if(!any)return '';const arc=([g,l,h])=>[1,2,3,4].map(i=>on(g,l+(h-l)*i/5));return soft([...L,...arc(last),...H.reverse(),...arc(first).reverse()])+'Z'};
  // a patch at a fixed place on it, w wide to either side of angle t
  const patch=(t,w,a,b,round=0)=>{const half=y=>{const k=typeof w==='function'?w(y):w;return round?k*Math.pow(Math.max(0,1-Math.abs((y-(a+b)/2)/((b-a)/2))**round),1/round):k},m=(A,B)=>{const g=ring((a+b)/2);return near(t,edge(g))};return region((y,A,B)=>m(A,B)-half(y),(y,A,B)=>m(A,B)+half(y),a,b)};
  const strokes=list=>list.map(p=>{let d='',run=[];const q=[],end=()=>{if(run.length>1)d+=soft(run);run=[]};for(let i=0;i<p.length-1;i++)for(let k=0;k<3;k++)q.push([p[i][0]+(p[i+1][0]-p[i][0])*k/3,p[i][1]+(p[i+1][1]-p[i][1])*k/3]);q.push(p.at(-1));for(const [t,y] of q){const g=ring(y),B=edge(g),u=near(t,B);if(u>B-166&&u<B-13)run.push(on(g,u));else end()}end();return d}).join('');
  return {ring,on,edge,near,region,patch,strokes,ys,y0,y1,step,T}};
 // paints one, with an opening (o1 to o2 degrees, by height) if it has one
 const paint=(S,col,{open,shade=.26,glow=.3,ink=SW,line:ln=INK,from=S.y0,to=S.y1,bottom=1,cap=0,ref=0}={})=>{
  // where the opening is at this height: its two edges, whether there is one, and where the far ends stop (at the nape both show)
  const K=open?360*Math.round((S.edge(S.ring(from))-90-ref)/360):0,lim=(y,A,B)=>{const o=open&&open(y);if(!o)return [B-90,B-90,0,A,B];const h=o[1]-o[0]>.5,p=clamp(o[0]+K,A,B),q=clamp(o[1]+K,A,B);return [p,q,h&&q-p>.5?1:h?2:0,h?clamp(o[1]+K-360,A,B):A,h?clamp(o[0]+K+360,A,B):B]};
  const E=8,left=!open?'':S.region((y,A,B)=>lim(y,A,B)[3],(y,A,B)=>{const l=lim(y,A,B);return l[2]?l[0]:Math.min(B,l[0]+E)},from,to),right=open?S.region((y,A,B)=>{const l=lim(y,A,B);return l[2]?l[1]:Math.max(A,l[1]-E)},(y,A,B)=>lim(y,A,B)[4],from,to):S.region((y,A)=>A,(y,A,B)=>B,from,to);
  const dark=S.region((y,A,B)=>Math.max(B-46,open?lim(y,A,B)[1]:A),(y,A,B)=>lim(y,A,B)[4],from,to)+(open?S.region((y,A,B)=>Math.min(Math.max(B-46,A),lim(y,A,B)[0]),(y,A,B)=>lim(y,A,B)[0],from,to):'');
  const lit=S.region((y,A)=>A+26,(y,A,B)=>{const u=(y-from)/(to-from),l=A+26+27*Math.sqrt(Math.max(0,1-((u-.38)/.24)**2));return Math.max(A+26,Math.min(l,open&&lim(y,A,B)[1]>A?lim(y,A,B)[0]-5:l))},from+(to-from)*.14,from+(to-from)*.62);
  // its ink line: only where there is something to outline
  let d='';if(ink){const q=levels(from,to,S.step),c=[[],[],[],[]],put=(i,v)=>v?c[i].push(v):c[i].push(null);let last,began,mid;for(const y of q){const g=S.ring(y),B=S.edge(g),A=B-180,l=lim(y,A,B),two=l[2]===1,wl=l[2]?l[0]-l[3]>3:1,wr=l[2]?l[4]-l[1]>3:1;if(two&&!began&&wl&&wr)mid=[g,l[0],l[1]];began=began||two;put(0,(wl||l[2]&&l[1]<l[3]+3)&&S.on(g,l[3]));put(1,(wr||l[2]&&l[0]>l[4]-3)&&S.on(g,l[4]));put(2,two&&wl&&B-l[0]>1&&S.on(g,l[0]));put(3,two&&wr&&l[1]-A>1&&S.on(g,l[1]));last=[g,A,B,l]}
   for(const ch of c){let run=[];for(const v of [...ch,null]){if(v)run.push(v);else{if(run.length>1)d+=soft(run);run=[]}}}
   const arc=(g,a,b)=>b-a>3?line([0,1,2,3,4,5,6].map(i=>S.on(g,a+(b-a)*i/6))):'';if(mid)d+=arc(...mid);if(bottom){const [g,A,B,l]=last;d+=l[2]?arc(g,l[3],l[0])+arc(g,l[1],l[4]):arc(g,A,B)}if(cap){const g=S.ring(from),B=S.edge(g);d+=arc(g,B-180,B)}}
  return `<path d="${left}${right}" fill="${col}"/>${lit&&glow?`<path d="${lit}" fill="${bl(col,GLOW,.6)}" opacity="${glow}"/>`:''}${dark&&shade?`<path d="${dark}" fill="${DIM}" opacity="${shade}"/>`:''}${d?`<path d="${d}" fill="none" stroke="${ln}" stroke-width="${ink}"/>`:''}`};
 return {s,c,pt,shell,paint,turn}};
const P=(d,f,x='')=>d?`<path d="${d}" fill="${f}" ${x}/>`:'',St=(d,c,w,x='')=>d?`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`:'';

// ---------- hair: a shell round the head with an opening for the face ----------
// open: [height, left edge, right edge] in degrees round the head from the nose. more(): a bun, a hat, a tail
const SHORT=[[80,0,0],[83,-42,42],[90,-56,56],[104,-64,64],[122,-68,68],[132,-76,76],[142,-100,100],[151,-122,122],[160,-138,138],[172,-144,144]];
const LOWS=(w,b)=>[[128,w-1,42,b-2],[146,w-6,34,b-9],[160,w-12,20,b-19],[172,w-20,6,b-28]];
const ball=(V,x,y,z,r,c)=>{const p=V.pt(x,y,z);return {z:p[2],s:`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="${SW}"/><path d="M${n1(p[0]+r*.2)} ${n1(p[1]-r*.95)}A${r} ${r} 0 0 1 ${n1(p[0]+r*.2)} ${n1(p[1]+r*.95)}A${r*1.3} ${r*1.3} 0 0 0 ${n1(p[0]+r*.2)} ${n1(p[1]-r*.95)}Z" fill="${DIM}" opacity=".26"/><path d="M${n1(p[0]-r*.62)} ${n1(p[1]+r*.1)}A${n1(r*.66)} ${n1(r*.66)} 0 0 1 ${n1(p[0]-r*.05)} ${n1(p[1]-r*.62)}" fill="none" stroke="${bl(c,GLOW,.6)}" stroke-width="4.6" opacity=".7"/>`}};
const rope=(V,pts,c,plait)=>{const q=[];for(let i=0;i<pts.length-1;i++)for(let k=0;k<5;k++){const u=k/5,P0=pts[Math.max(0,i-1)],A=pts[i],B=pts[i+1],P3=pts[Math.min(pts.length-1,i+2)];q.push(A.map((a,j)=>.5*(2*a+(B[j]-P0[j])*u+(2*P0[j]-5*a+4*B[j]-P3[j])*u*u+(3*a-P0[j]-3*B[j]+P3[j])*u**3)))}q.push(pts.at(-1));
 const w=q.map(p=>[...V.pt(p[0],p[1],p[2]),p[3]]),L=[],H=[],M=[];w.forEach((p,i)=>{const a=w[Math.max(0,i-1)],b=w[Math.min(w.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,r=p[3];L.push([p[0]-dy/l*r,p[1]+dx/l*r]);H.push([p[0]+dy/l*r,p[1]-dx/l*r]);M.push([p[0]+dy/l*r*.4,p[1]-dx/l*r*.4])});
 const mid=w[w.length>>1][2];if(plait){const e=w[w.length-3],z=w.slice(2,-4).filter((_,i)=>i%3===0).map(p=>`M${n1(p[0]-p[3]*.8)} ${n1(p[1]-6)}Q${n1(p[0])} ${n1(p[1]+8)} ${n1(p[0]+p[3]*.8)} ${n1(p[1]-6)}`).join('');return {z:mid,s:`<path d="${line([...L,...H.reverse()])}Z" fill="${c}" stroke="${INK}" stroke-width="${SW}"/>${St(z,bl(c,DIM,.6),4.400)}<path d="M${n1(e[0]-10)} ${n1(e[1]-4)}h20" stroke="#d9a53a" stroke-width="8" fill="none"/>`}}return {z:mid,s:`<path d="${line([...L,...H.reverse()])}Z" fill="${c}" stroke="${INK}" stroke-width="${SW}"/>${St(line(M.slice(2,-3)),bl(c,GLOW,.45),4,'opacity=".6"')}${St(line(w.slice(1,-2).map(p=>[p[0]-p[3]*.3,p[1]])),bl(c,DIM,.55),3.6,'opacity=".5"')}`}};
const HAIR={
 mara:{c:'#3a2520',rows:dome(48,108,54,47,66,LOWS(54,66)),open:[[80,-4,6],[84,-22,32],[89,-35,42],[96,-44,53],[107,-55,60],[122,-65,67],[132,-76,76],[142,-100,100],[151,-122,122],[160,-138,138],[172,-144,144]],end:168,up:1,locks:[-72,72],
  more:V=>[ball(V,2,34,-22,29,'#33201c')]},
 bea:{c:'#c9c6d2',rows:dome(38,104,58,52,70,LOWS(58,70)),open:[[84,30,32],[89,27,43],[95,23,50],[101,6,57],[104,-30,58],[108,-47,60],[118,-60,64],[134,-68,72],[142,-92,94],[152,-116,118],[162,-134,134],[172,-142,142]],end:172,lines:'#a5a1b2',choppy:1},
 jules:{c:'#7b5a46',rows:dome(50,106,53,46,64,LOWS(52.5,64)),open:[[77,-14,-4],[81,-38,34],[88,-53,53],[104,-63,63],[122,-68,68],[132,-76,76],[142,-100,100],[151,-122,122],[160,-138,138],[172,-144,144]],end:168,ears:1,buzz:1,glow:.18},
 ines:{c:'#2a2029',rows:[...dome(38,106,60,50,70),[150,63,48,70],[208,65,44,64]],open:[[72,-18,-16],[78,-26,-5],[84,-36,10],[90,-43,25],[96,-50,38],[104,-60,56],[126,-67,67],[170,-66,66],[208,-60,60]],end:206,shine:'#9a96c8',lines:'#5a5578',streak:'#d9d6df'},
 cleo:{c:'#31212a',rows:[...dome(20,92,84,62,84),[120,82,58,82],[150,72,46,72],[172,54,22,56]],open:[[84,-8,8],[88,-36,38],[98,-48,50],[116,-53,54],[136,-56,57],[150,-66,68],[164,-84,86],[174,-110,110]],end:172,shine:'#c07f66',curls:1},
 wren:{c:'#6b4a3d',rows:[...dome(48,108,56,50,66),[150,59,46,66],[196,58,38,58]],open:[[88,-4,3],[94,-28,26],[104,-50,46],[112,-61,58],[126,-66,64],[160,-68,72],[196,-66,84]],end:194,shine:'#f0ddd0',lines:'#d8cbc8',hat:1,
  more:V=>[rope(V,[[-46,160,10,12],[-56,196,26,15],[-60,236,36,14],[-60,272,38,12],[-60,300,38,7]],'#7a5646',1)]},
 theo:{c:'#b9491f',rows:[...dome(32,106,63,52,72),[136,64,48,72],[160,72,46,70],[184,70,46,64],[212,76,46,62],[234,64,42,56]],open:[[73,-23,-20],[80,-28,-16],[84,-34,-12],[90,-44,10],[96,-53,29],[106,-61,51],[120,-64,65],[140,-63,63],[170,-60,60],[200,-52,54],[234,-46,48]],end:232,shine:'#ffc07a',lines:'#ffc98a',wavy:1},
 yasmin:{c:'#38241f',rows:[...dome(34,106,62,52,72),[136,63,48,72],[158,71,46,70],[182,65,44,64],[208,71,44,62],[230,62,40,56]],open:[[74,14,18],[80,1,33],[84,-9,42],[92,-36,52],[108,-53,62],[122,-62,68],[150,-63,63],[170,-60,60],[200,-52,52],[230,-46,46]],end:228,shine:'#d08a58',lines:'#a8683f',wavy:1},
 odell:{c:'#d3cfd9',rows:dome(30,104,56,50,68,LOWS(54,68)),open:[[76,-30,-24],[80,-41,-6],[85,-50,26],[92,-58,50],[104,-64,63],[122,-68,68],[132,-76,76],[142,-100,100],[151,-122,122],[160,-138,138],[172,-144,144]],end:170,ears:1.1,lines:'#b3aebd',sweep:1},
 marisol:{c:'#40271f',rows:dome(40,106,57,51,66,LOWS(55,66)),open:[[104,-6,-2],[107,-12,18],[110,-32,32],[115,-52,50],[120,-61,61],[130,-67,68],[142,-98,98],[152,-122,122],[160,-136,136],[172,-142,142]],end:164,shine:'#e2a068',lines:'#c98a58',up:1,locks:[-70,70],
  more:V=>[rope(V,[[14,40,-34,9],[36,34,-66,17],[50,70,-84,23],[54,120,-86,25],[60,170,-78,23],[56,214,-74,15],[50,234,-74,6]],'#3a231d'),ball(V,16,40,-38,13,'#d8362f')]},
 freya:{c:'#dda94e',rows:[...dome(33,106,61,51,70),[140,61,48,70],[160,68,46,68],[186,60,42,58]],open:[[79,15,19],[86,4,28],[92,-8,40],[97,-42,48],[104,-54,57],[112,-61,63],[134,-65,68],[160,-68,72],[186,-70,66]],end:184,shine:'#fff0c0',lines:'#fbe0a0',wavy:1},
 kofi:{c:'#2a1e22',rows:dome(28,104,52.5,48,64,LOWS(51,64)),open:[[82,-10,10],[85,-44,44],[92,-57,57],[106,-65,65],[122,-68,68],[132,-78,78],[142,-102,102],[152,-126,126],[166,-178,178]],end:164,ears:1,twists:1,glow:.14,shine:'#8a6058'},
 charlie:{c:'#85808c',rows:dome(30,104,59,51,72,[[128,57,42,72],[150,53,34,66],[172,44,16,50]]),open:[[74,4,8],[78,-14,24],[84,-40,42],[92,-54,55],[106,-62,62],[124,-66,66],[134,-74,74],[144,-92,92],[156,-104,104],[172,-116,116]],end:170,ears:1,lines:'#d6d2dc',sweep:1}};

// ---------- the head of a person, from any side ----------
const head=(who,turn)=>{
 const o=CAST[who],V=look(turn),h=HAIR[who],t=tones(o.skin),F=o.face,tw=+F[1][2].split(',')[0],ch=+F[2][2].split(',')[0],[jx,jy]=F[3][2].split(',').map(Number),[cw,cy]=F[4][1].split(',').map(Number),{s,c}=V,ln=INK;
 const face=[[58,12,12,14],[64,30,30,38],[74,42,38,52],[90,48,43,58],[108,tw,43,62],[130,tw,40,60],[150,ch,42,46],[166,(ch+jx+7)/2,42,24],[jy-6,jx+4,43,8],[jy+6,jx-5,43,-6],[cy-8,(cw+jx)*.44,43,-18],[cy-2,cw*.95,41,-24],[cy+1,cw*.4,37,-28]],f=table(face),SK=V.shell(face,58,cy+1,6);
 const zs=(x,y)=>f(y)[1]-50*(1-Math.sqrt(1-Math.min(.97,(x/52)**2))),lim=52*c,cl=x=>s>0?Math.min(x,lim):s<0?Math.max(x,-lim):x,fp=(x,y,dz=0)=>{x=cl(x);return V.pt(x,y,zs(x,y)+dz)},poly=(a,dz)=>line(a.map(q=>fp(q[0],q[1],dz)));
 const seen=c>-.38,H=V.shell(h.rows,h.rows[0][0],h.end,4),open=table(h.open),mid0=(h.open[0][1]+h.open[0][2])/2,op=y=>y<h.open[0][0]?[mid0,mid0]:open(y),dk=bl(h.c,DIM,.5),lt=bl(h.c,h.shine||GLOW,.5);
 let tail='',b='';
 // the far side of the hair, behind everything
 {const L=[],Q=[];for(const y of H.ys){const g=H.ring(y),q=op(y)||[0,0];let a=1e9,z=-1e9,pa,pz;for(let k=0;k<=24;k++){const u=q[1]+(360-(q[1]-q[0]))*k/24,p=H.on(g,u);if(p[0]<a){a=p[0];pa=p}if(p[0]>z){z=p[0];pz=p}}L.push(pa);Q.push(pz)}
  tail+=`<path d="${line([...L,...Q.reverse()])}Z" fill="${dk}" stroke="${INK}" stroke-width="${SW}"/>`}
 const extra=(h.more?h.more(V):[]);for(const e of extra)if(e.z<0)tail+=e.s;
 // ears: the near one goes over the hair, the others stay behind the head
 const ey=138,ear=k=>{const v=k*90+turn,cv=Math.cos(v*R),p=V.pt(k*(tw-1),ey-4,-6),r=(5.5+5*Math.max(0,cv))*(h.ears||1),x=n1(p[0]+Math.sin(v*R)*4),show=cv>-.36;return {cv,show,s:`<ellipse cx="${x}" cy="${n1(p[1])}" rx="${n1(r)}" ry="${n1(14*(h.ears||1))}" fill="${k>0?bl(t.s,t.sh,.5):t.s}" stroke="${INK}" stroke-width="${SW*.86}"/>${cv>.3?`<path d="M${n1(+x-1.5)} ${n1(p[1]-6)}q5 3 1 12" fill="none" stroke="${t.dp}" stroke-width="4"/>`:''}`,x:+x,y:p[1]}};
 const ears=[-1,1].map(ear),bare=h.ears||h.up;
 const lobe=e=>{const g={mara:'#f4c04a',theo:'#f4c04a',cleo:'#ff8a5c'}[who];if(who==='marisol')return `<g transform="translate(${e.x} ${n1(e.y+13)})"><path d="M0 0C9 3 11 12 6 20Q0 27 -6 20C-11 12 -9 3 0 0Z" fill="#ffd23c" stroke="${INK}" stroke-width="4.600"/><path d="M0 1q5 -7 11 -3q-4 6 -11 3z" fill="#5a9a4c" stroke="${INK}" stroke-width="3"/></g>`;if(g){const r=who==='cleo'?13:7;return `<ellipse cx="${e.x}" cy="${n1(e.y+13+r)}" rx="${n1(r*(.35+.6*Math.abs(c)))}" ry="${r}" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="${e.x}" cy="${n1(e.y+13+r)}" rx="${n1(r*(.35+.6*Math.abs(c)))}" ry="${r}" fill="none" stroke="${g}" stroke-width="3.6"/>`}
  const d={bea:'#dfe6ee',freya:'#d23b6d',charlie:'#5fd0c8',kofi:'#f4c04a'}[who];return d?`<circle cx="${e.x}" cy="${n1(e.y+16)}" r="4.600" fill="${d}" stroke="${INK}" stroke-width="3"/>`:''};
 if(bare||who==='cleo'||who==='bea')for(const e of ears)if(e.show&&e.cv<.3)b+=(bare||e.cv>-.2?e.s:'')+(seen?lobe(e):'');
 // nose, behind the face first so its outline shows where it sticks out
 const N=o.nose,ny=N.y,nz=[[126,4,1],[140,4.6,6+(N.hump||0)],[ny-14,6,11+(N.hump||0)*.6],[ny-6,N.w*.72,14.5+(N.up||0)*.5],[ny,N.w*.8,12],[ny+4,N.w*.5,2]],nt=table(nz),nose=grow=>{const L=[],Q=[];for(const y of levels(126,ny+4,5)){const [w,p]=nt(y),z=f(y)[1],q=[V.pt(-w,y,z-6),V.pt(w,y,z-6),V.pt(0,y,z+p)].sort((a,b)=>a[0]-b[0]);L.push(q[0]);Q.push(q[2])}return {d:line([...L,...[...Q].reverse()])+'Z',side:s>0?Q:L}},ns=nose();
 if(seen&&Math.abs(s)>.3)b+=`<path d="${ns.d}" fill="${t.s}" stroke="${INK}" stroke-width="${SW}"/>`;
 b+=V.paint(SK,t.s,{shade:0,glow:0});
 // the shaded side of the face, and its light
 b+=P(SK.region((y,A,B)=>B-40+(y>150?(y-150)*.4:0),(y,A,B)=>B,66,cy),bl(t.sh,t.dp,.3),'opacity=".5"');
 if(seen){
  const blush=k=>{const v=k*36+turn,q=Math.cos(v*R);if(q<.12)return '';const p=fp(k*31,ny-7);return `<ellipse cx="${n1(p[0])}" cy="${n1(p[1])}" rx="${n1(13*q)}" ry="8" fill="${t.bl}" opacity=".5"/>`};b+=blush(-1)+blush(1);
  if(who==='kofi'){b+=P(poly([[-50,140],[-46,166],[-36,184],[-18,205],[0,212],[18,205],[36,184],[46,166],[50,140],[44,162],[32,174],[16,173],[0,175],[-16,173],[-32,174],[-44,162]],.5)+'Z','#1c1418','opacity=".62"')}
  if(who==='wren'||who==='theo')b+=St([-33,-27,-20,20,27,33].map((x,i)=>{const p=fp(x,152+i%2*5);return Math.cos((x+turn)*R)>.2?`M${n1(p[0])} ${n1(p[1])}h.1`:''}).join(''),'#b0602f',4,'opacity=".55"');
  // eyes and brows
  const E=o.eye;for(const k of s>=0?[1,-1]:[-1,1]){const v=k*21+turn,q=Math.cos(v*R);if(q<.16)continue;const p=fp(k*E.x,E.y,-1),bp=fp(k*E.x,E.y-18,1),d=k*(12.5),gx=n1(clamp(s*2.6,-3,3)),out=k>0?1:-1;
   b+=`<g transform="translate(${n1(p[0])} ${n1(p[1])}) scale(${n(q)} 1)"><path d="M-13 1Q0 -15 13 0Q1 10 -13 1Z" fill="#fbf5ef" stroke="none"/><ellipse cx="${gx}" cy="-1.600" rx="${n1(Math.min(7.6,7.2/Math.sqrt(q)))}" ry="7.600" fill="${bl(E.c,'#120a12',.45)}" stroke="none"/><circle cx="${n1(gx-2.4)}" cy="-4.600" r="2.800" fill="#fff" stroke="none"/><path d="M${-13} ${out<0?-.5:1.5}Q0 -16 13 ${out<0?1.5:-.5}" fill="none" stroke="${INK}" stroke-width="5"/>${o.man===1?'':`<path d="M${out*12} -.5l${out*4.5} -3.500" fill="none" stroke="${INK}" stroke-width="4"/>`}</g><path d="M${n1(bp[0]-12.5*q)} ${n1(bp[1]+(out<0?4:1.5))}Q${n1(bp[0]+out*q*2)} ${n1(bp[1]-6)} ${n1(bp[0]+12.5*q)} ${n1(bp[1]+(out<0?1.5:4))}" fill="none" stroke="${o.brow.c}" stroke-width="${o.man===1||who==='yasmin'?7:5.6}"/>`}
  // mouth
  const my=o.mouth.y,mo=o.mouth.c,mw=o.mouth.w,up=[-1,-.55,0,.55,1].map(u=>[u*mw,my-5*u*u]),dn=[1,.62,0,-.62,-1].map((u,i)=>[u*mw,my+(o.rest.op?10:7)*(1-u*u)-5*u*u]);
  if(Math.abs(turn)<108){const m=poly([...up,...dn],3)+'Z';b+=o.rest.op||who==='jules'?`<path d="${m}" fill="#fffaf2" stroke="${bl(mo,INK,.35)}" stroke-width="5"/>`:`<path d="${m}" fill="${mo}" stroke="${bl(mo,INK,.45)}" stroke-width="3.600"/>`+St(poly(up,3),bl(mo,INK,.6),3.6)}
  // nose
  b+=P(ns.d,t.s);if(Math.abs(s)>.26)b+=(Math.abs(s)>.72?St(soft(ns.side.slice(1)),INK,SW*.86):St(soft(ns.side.slice(3)),t.dk,4.600,'opacity=".7"'));if(Math.abs(s)<.5){const a=V.pt(6,ny-6,f(ny)[1]+9),e=V.pt(5,ny,f(ny)[1]+8),g=V.pt(-6,ny+1,f(ny)[1]+8);b+=St(line([a,e,g]),t.dk,4.4,'opacity=".75"')}
  if(who==='odell')b+=`<path d="${poly([[-32,183],[-24,179],[-12,171],[0,173],[12,171],[24,179],[32,183],[24,189],[10,186],[0,182],[-10,186],[-24,189]],7)}Z" fill="#e4e0e8" stroke="${INK}" stroke-width="5"/>`;
  if(who==='bea'){const g=k=>{const q=Math.max(.12,Math.cos((k*20+turn)*R)),p=fp(k*E.x,E.y+1,5);return Math.cos((k*20+turn)*R)<.1?'':`<rect x="${n1(p[0]-17*q)}" y="${n1(p[1]-12.500)}" width="${n1(34*q)}" height="25" rx="${n1(9*q)}" ry="9" fill="#fff" fill-opacity=".12" stroke="#4a2f3c" stroke-width="5"/>`};b+=g(-1)+g(1)+St(line([fp(-5,E.y-3,9),fp(5,E.y-3,9)]),'#4a2f3c',4.6);for(const k of [-1,1])if(Math.cos((k*62+turn)*R)>0)b+=St(line([fp(k*38,E.y-2,5),V.pt(k*52,E.y-4,0)]),'#4a2f3c',4.6)}
 }
 // the hair you can see
 const wob=h.curls?1:0;let hs=V.paint(H,h.c,{open:op,ref:mid0,shade:.3,glow:h.glow??.34});
 const free=(a,y)=>{const q=op(y);return y<h.open[0][0]||a<q[0]-4||a>q[1]+4};
 if(h.lines||h.shine){const w=h.wavy?5:h.sweep?3:0,A=[-165,-140,-112,-88,-70,-36,-12,14,40,70,90,116,142,168,180],seg=(x,a,b)=>{const q=[];for(const y of levels(a,b,12)){if(!free(x,y)){if(q.length>1)break;q.length=0;continue}q.push([x+w*Math.sin(y*.13+x),y])}return q.length>1?q:null};
  const y0=h.rows[0][0]+10,l1=A.map((x,i)=>seg(x,y0+i*7%16,h.end-8-i*11%26)).filter(Boolean);b+='';hs+=St(H.strokes(l1.filter((_,i)=>i%2)),lt,3.6,'opacity=".62"')+St(H.strokes(l1.filter((_,i)=>!(i%2))),dk,3.6,'opacity=".5"')}
 if(h.buzz)hs+=St(H.strokes([-160,-130,-100,-74,-40,-10,20,50,76,104,134,164].flatMap((x,i)=>[58,72,90,108,126,144].map(y=>[x+(y*7%13),y+i%3*3]).filter(q=>free(q[0],q[1]+4)&&free(q[0],q[1])).map(q=>[q,[q[0]+2,q[1]+5]]))),dk,3,'opacity=".45"');
 if(h.streak)hs+=P(H.region((y,A,B)=>H.near(34,B)+(y-70)*.36,(y,A,B)=>H.near(34,B)+(y-70)*.36+(y<76?2:11),60,200).replace(/^$/,''),h.streak,'opacity=".95"');
 if(h.twists||h.curls){                                                                     // bumps all over: small round tufts, nearest last
  const T=[];const rows=h.curls?[[30,5],[52,9],[78,11],[104,12],[130,12],[156,11]]:[[36,5],[46,9],[60,11],[74,12]];rows.forEach(([y,m],r)=>{for(let i=0;i<m;i++){const a=(i+.5*(r%2))/m*360-180;if(h.twists&&y>70&&Math.abs(a)<46)continue;if(!h.twists&&!free(a,Math.min(y+6,h.end)))continue;const g=H.ring(y),p=H.on(g,a),B=H.edge(g),u=H.near(a,B);T.push([p,p[2],(u-B+90)/90])}});T.sort((a,b)=>a[1]-b[1]);const r=h.curls?17:9.5;
  const back=T.filter(q=>q[1]<-8),fr=T.filter(q=>q[1]>=-8),dot=(q,i)=>`<circle cx="${n1(q[0][0])}" cy="${n1(q[0][1])}" r="${r}" fill="${bl(h.c,q[2]>.35?DIM:h.shine,q[2]>.35?.3:.1)}" stroke="${bl(h.c,INK,.7)}" stroke-width="4.200"/><path d="M${n1(q[0][0]-r*.5)} ${n1(q[0][1]+r*.1)}q${n1(r*.1)} ${n1(-r*.6)} ${n1(r*.6)} ${n1(-r*.6)}" fill="none" stroke="${h.shine}" stroke-width="3.200" opacity="${q[2]>.4?.25:.6}"/>`,rim=q=>`<circle cx="${n1(q[0][0])}" cy="${n1(q[0][1])}" r="${r+3}" fill="${INK}"/>`;
  tail=T.map(rim).join('')+back.map(dot).join('')+tail.replace(/stroke="[^"]*"/,'stroke="none"');hs=V.paint(H,h.c,{open:op,ref:mid0,shade:.3,glow:0,ink:0})+fr.map(dot).join('');if(h.twists)hs+=''}
 b+=hs;
 if(h.locks&&seen)for(const a of h.locks){const g=H.ring(120),B=H.edge(g),u=H.near(a,B);if(u>B-170&&u<B-6){const p=H.on(g,a),q=p[0]>0?1:-1;b+=`<path d="M${n1(p[0])} 106q${7*q} 22 ${3*q} 40q${q} 14 ${9*q} 24" fill="none" stroke="${INK}" stroke-width="10"/><path d="M${n1(p[0])} 104q${7*q} 24 ${3*q} 42q${q} 13 ${8*q} 21" fill="none" stroke="${h.c}" stroke-width="4.600"/>`}}
 if(bare)for(const e of ears)if(e.cv>=.3)b+=e.s+lobe(e);
 if(who==='freya'){const e=ears[1];if(e.cv>.1)b+=lobe(e)}if((who==='bea'||who==='charlie'||who==='theo'||who==='cleo')&&seen&&!bare)for(const e of ears)if(e.cv>=.3)b+=lobe(e);
 for(const e of extra)if(e.z>=0)b+=e.s;
 // a straw hat: the brim is a flat ring round the head, tipped back
 if(h.hat){const ring=(r,y,a0,a1,k)=>Array.from({length:k+1},(_,i)=>{const a=(a0+(a1-a0)*i/k)*R,x=r*Math.sin(a),z=r*Math.cos(a)-6,p=V.pt(x,y-z*.07,z);return [p[0],p[1]+p[2]*.13]}),st='#eac36e',mid=-turn;
  tail=`<path d="${line(ring(99,80,0,360,40))}Z" fill="${bl(st,DIM,.22)}" stroke="${INK}" stroke-width="${SW}"/>`+tail;
  const C=V.shell(dome(14,76,54,50,58,[],2.8),14,76,6);b+=V.paint(C,'#f0cd80',{shade:.22,glow:.4})+St(C.strokes([34,50].map(y=>[-180,-120,-60,0,60,120,180].map(a=>[a,y]))),'#b98a3c',3,'opacity=".6"')+P(C.region((y,A)=>A,(y,A,B)=>B,60,76),'#4f8a66',`stroke="${INK}" stroke-width="4"`);
  const f0=ring(99,80,mid-90,mid+90,22),f1=ring(53,79,mid+90,mid-90,14);b+=`<path d="${line([...f0,...f1])}Z" fill="${st}" stroke="${INK}" stroke-width="${SW}"/>`+St(line(ring(84,80,mid-80,mid+80,18)),'#b98a3c',3.4,'opacity=".6"')+P(line([...ring(97,80,mid+20,mid+88,10),...ring(56,79,mid+86,mid+20,8)])+'Z',DIM,'opacity=".16"')}
 return {tail,b}};

// ---------- clothes, from any side ----------
// hem: how far down the top layer goes. back: what is on the back of it
const WEAR={mara:{hem:398},bea:{hem:436,flare:8},jules:{hem:400},ines:{hem:406},cleo:{hem:412,flare:5},wren:{hem:398},theo:{hem:414},yasmin:{hem:410,flare:4},odell:{hem:408},marisol:{hem:372},freya:{hem:398},kofi:{hem:404},charlie:{hem:410}};
const torso=(who,turn)=>{
 const o=CAST[who],w=WEAR[who],V=look(turn),t=tones(o.skin),man=o.man===1?8:o.man?5:0,old=o.old>.6?4:0,fl=w.flare||0,hem=w.hem,arm=o.arm,cu=o.cuff||bl(arm,GLOW,.16),top2=o.top2||arm,dk=bl(arm,DIM,.5),lt=bl(arm,GLOW,.42);
 const rows=g=>[[212,25+man*.4+g,15+g,29+g],[222,40+man*.6+g,21+g,33+g],[233,55+man+g,27+g,36+g],[248,64+man+g,32+g,38+g],[275,64+man+g,34+g,38+g],[310,60+man*.8+old+g,33+old+g,36+g],[345,59+man*.6+old+g+fl*.3,33+old+g,35+g+fl*.3],[392,63+man*.4+old+g+fl*.7,34+old+g+fl*.6,37+g+fl*.7],[450,66+man*.3+old+g+fl*1.4,36+old+g+fl,40+g+fl*1.2]];
 const NK=V.shell([[158,(o.man===1?27:22),15,29],[206,(o.man===1?28:23),15,28],[226,(o.man===1?32:27),16,30]],158,226,7),IN=V.shell(rows(-2),212,398,8),OUTR=V.shell(rows(2),212,hem,8);
 const neck=V.paint(NK,t.s,{shade:0,glow:0})+P(NK.region((y,A)=>A,(y,A,B)=>B,184,212),t.dp,'opacity=".42"');
 const col=(S,y0,y1,c,g=0)=>V.paint(V.shell([[y0,(o.man===1?30:25)+g,19+g,31+g],[(y0+y1)/2,(o.man===1?34:29)+g,21+g,33+g],[y1,(o.man===1?42:37)+g,25+g,37+g]],y0,y1,5),c,{shade:.24,glow:.3,cap:1});
 const edgeV=y1=>table([[212,-44,44],[y1-22,-15,15],[y1,-.6,.6],[y1+4,0,0]]),jac=table([[212,-46,46],[240,-26,26],[290,-20,20],[345,-20,20],[450,-26,26]]);
 let s=neck;
 const back=(d,c=dk,wd=4)=>St(OUTR.strokes(d),c,wd,'opacity=".7"'),lapels=(c,a,y1)=>[-1,1].map(k=>{const S=OUTR,inn=a,d=S.region((y,A,B)=>{const m=S.near(0,B);return k>0?m+inn(y)[1]:m+inn(y)[0]-(24*clamp((y1-y)/26)*clamp((y-206)/14))},(y,A,B)=>{const m=S.near(0,B);return k>0?m+inn(y)[1]+(24*clamp((y1-y)/26)*clamp((y-206)/14)):m+inn(y)[0]},212,y1);return P(d,k>0?bl(c,DIM,.16):c,`stroke="${INK}" stroke-width="4.600"`)}).join('');
 const v=o.cut;
 if(v==='vee'||v==='crew'||v==='cowl'){
  const e=v==='vee'?edgeV(who==='charlie'?272:268):v==='crew'?null:null,op=e?y=>e(y):undefined;
  if(e)s+=P(IN.region((y,A,B)=>IN.near(0,B)-64,(y,A,B)=>IN.near(0,B)+64,212,272),bl(t.s,t.sh,.35));
  s+=V.paint(OUTR,arm,{open:op});
  if(v==='vee'){s+=lapels(cu,e,258)+back([[[0,272],[0,hem-4]]],dk,4.4);if(who==='ines'||who==='charlie')s+=[300,336,372].map(y=>{const g=OUTR.ring(y),p=OUTR.on(g,5),B=OUTR.edge(g),u=OUTR.near(5,B);return u>B-170&&u<B-10?`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="3.800" fill="#fbf6ee"/>`:''}).join('');s+=col(OUTR,206,220,cu)}
  if(v==='crew')s+=col(OUTR,204,227,top2,1)+back([-150,-110,-66,-22,22,66,110,150,180].map(a=>[[a,250],[a,hem-14]]),lt,4)+back([[-180,-90,0,90,180].map(a=>[a,hem-13])],dk);
  if(v==='cowl')s+=col(OUTR,198,232,top2,6);
  if(v==='vee')s+=back([[[-180,240],[-130,244]],[[180,240],[130,244]]])+(who==='yasmin'?back([[[180,250],[180,hem]]]):back([[[176,246],[176,hem-8]],[[-176,246],[-176,hem-8]]],dk,3.4));
  if(v==='cowl')s+=back([[[180,240],[180,hem-6]]],dk,3.6)}
 else if(v==='open'||v==='roll'){
  const e=v==='roll'?table([[212,-50,50],[240,-30,30],[300,-22,22],[345,-22,22],[450,-34,34]]):jac;
  s+=V.paint(IN,top2,{shade:.1,glow:0,ink:who==='marisol'?SW*.9:0});if(v==='open'&&who!=='marisol'&&who!=='kofi'&&who!=='jules')s+=P(IN.patch(0,y=>Math.max(0,30-(y-212)*(who==='theo'?.62:1.2)),212,who==='theo'?262:238),bl(t.s,t.sh,.35));else if(v==='open')s+=P(IN.patch(0,y=>Math.max(0,54-(y-212)*2.2),212,236),bl(t.s,t.sh,.35),`stroke="${INK}" stroke-width="3.600"`);
  if(who==='jules')s+=St(IN.strokes([256,278,300,322,344,366,388].map(y=>[-60,-20,20,60].map(a=>[a,y]))),'#35517c',5);
  if(o.bow){for(const k of [-1,1]){const g=IN.ring(238),p=IN.on(g,0),q=IN.on(g,k*24);if(V.c>.05)s+=`<path d="${line([[p[0],p[1]-3],[q[0],q[1]-11],[q[0],q[1]+11],[p[0],p[1]+3]])}Z" fill="${k>0?bl(o.bow,DIM,.2):o.bow}" stroke="${INK}" stroke-width="4.600"/>`}}
  const rn=v==='roll'?col(OUTR,198,221,bl(top2,GLOW,.12),2):'';if(V.c>-.1)s+=rn;
  s+=V.paint(OUTR,arm,{open:y=>e(y),cap:v==='roll'});if(V.c<=-.1)s+=rn;if(v==='open')s+=lapels(cu,e,who==='theo'?290:262)+col(OUTR,208,222,cu,1).replace(/^/,V.c>-.15?'<g visibility="hidden">':'<g>')+'</g>';
  if(who==='jules'||who==='kofi'||who==='marisol')s+=back([[-178,-120,-80,-58].map(a=>[a,264]),[178,120,80,58].map(a=>[a,264]),[-180,-90,-30].map(a=>[a,hem-14]),[180,90,30].map(a=>[a,hem-14])],who==='marisol'?'#e9c37a':dk)+(who==='marisol'?back([[[150,266],[158,hem-16]],[[-150,266],[-158,hem-16]]],'#e9c37a',3.6):back([[[180,266],[180,hem-14]]]));
  if(who==='theo')s+=back([[[180,232],[180,hem]],[[150,250],[158,340],[150,hem]],[[-150,250],[-158,340],[-150,hem]]]);
  if(who==='odell'||who==='bea')s+=back([[-180,-120,-60,-34].map(a=>[a,hem-13]),[180,120,60,34].map(a=>[a,hem-13]),[[180,250],[180,hem-14]]]);
  if(who==='odell')s+=[290,320,350,380].map(y=>{const g=OUTR.ring(y),a=-27,B=OUTR.edge(g),u=OUTR.near(a,B),p=OUTR.on(g,a);return u>B-170&&u<B-10?`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="3.600" fill="#e8b84a"/>`:''}).join('')}
 else if(v==='bib'){
  const e=edgeV(256);s+=P(IN.region((y,A,B)=>IN.near(0,B)-60,(y,A,B)=>IN.near(0,B)+60,212,260),bl(t.s,t.sh,.35));s+=V.paint(OUTR,arm,{open:y=>e(y)})+lapels('#fff3da',e,250)+col(OUTR,206,220,'#fff3da');
  const strap=p=>St(OUTR.strokes([p]),INK,19)+St(OUTR.strokes([p]),o.bib,11);s+=strap([[-40,226],[-36,300]])+strap([[40,226],[36,300]])+strap([[-140,228],[-170,300],[-200,344]])+strap([[140,228],[170,300],[200,344]]);
  const A2=V.shell(rows(5).map(r=>[r[0],r[1]+(r[0]>380?7:0),r[2]+(r[0]>380?6:0),r[3]+(r[0]>380?4:0)]),286,448,8),half=y=>y<332?46:Math.min(150,46+(y-332)*5);s+=V.paint(A2,o.bib,{ref:180,open:y=>[half(y),360-half(y)],shade:.24,cap:0})+St(A2.strokes([[-46,0,46].map(a=>[a,288])]),INK,SW)+St(A2.strokes([[-30,0,30].map(a=>[a,352])]),bl(o.bib,DIM,.5),4.4);
  if(V.c<.3){const g=OUTR.ring(346),B=OUTR.edge(g),u=OUTR.near(180,B);if(u>B-172&&u<B-8){const p=OUTR.on(g,180);s+=`<g transform="translate(${n1(p[0])} ${n1(p[1])}) scale(${n(-V.c)} 1)" fill="${o.bib}" stroke="${INK}" stroke-width="5"><path d="M-3 4L-16 56L-4 52L2 6M3 4L18 60L7 58L0 6"/><path d="M0 0C-12 -20 -32 -18 -32 -2S-12 16 0 2C12 16 32 14 32 -2S12 -20 0 0Z"/></g>`}}
  s+=St(OUTR.strokes([[[-60,340],[-120,342],[-176,344]],[[60,340],[120,342],[176,344]]]),INK,16)+St(OUTR.strokes([[[-60,340],[-120,342],[-176,344]],[[60,340],[120,342],[176,344]]]),o.bib,9)}
 return s};

// ---------- Pip ----------
const MINT='#93f3df',rHead=turn=>{
 const V=look(turn),H=V.shell(dome(66,122,77,60,60,[[150,77,60,60],[176,71,56,56],[194,54,44,44],[203,30,26,26],[207,10,10,10]],3),66,207,6),{s,c}=V;let b='';
 const pad=k=>{const v=k*90+turn,cv=Math.cos(v*R),p=V.pt(k*76,134,0),w=8+15*Math.max(0,cv),x=p[0]+Math.sin(v*R)*7;return {cv,s:`<rect x="${n1(x-w)}" y="${n1(p[1]-25)}" width="${n1(w*2)}" height="50" rx="${n1(Math.min(w,20))}" fill="${k>0?'#8f86a2':'#b9b4c2'}" stroke="${INK}" stroke-width="${SW}"/>${cv>.3?`<circle cx="${n1(x)}" cy="${n1(p[1])}" r="${n1(w*.45)}" fill="#ee744f" stroke="${INK}" stroke-width="4"/>`:''}`}},pads=[-1,1].map(pad);
 for(const p of pads)if(p.cv<.3&&p.cv>-.6)b+=p.s;
 b+=V.paint(H,'#ece6ee',{shade:.2,glow:.9});
 b+=P(H.patch(180,y=>34,98,142,5),'#b9afc6',`stroke="${INK}" stroke-width="5"`)+St(H.strokes([109,120,131].map(y=>[[158,y],[180,y],[202,y]])),INK,5,'opacity=".7"')+P(H.patch(180,7,158,176,2),'#f4bb42',`stroke="${INK}" stroke-width="4.600"`);
 b+=P(H.patch(0,y=>60,90,194,3.4),'#2c2144',`stroke="${INK}" stroke-width="5"`);
 const face=(t,y)=>{const g=H.ring(y),B=H.edge(g),u=H.near(t,B),p=H.on(g,t);return u>B-176&&u<B-4?[p[0],p[1],Math.cos((u-B+90)*R)]:null};
 for(const k of [-1,1]){const p=face(k*24,131);if(p&&p[2]>.12)b+=`<g transform="translate(${n1(p[0])} ${n1(p[1])}) scale(${n(p[2])} 1)"><circle r="25" fill="#f4bb42" stroke="${INK}" stroke-width="4.600"/><circle r="17" fill="#231a38"/><path d="M-11 4Q0 -12 11 4" fill="none" stroke="${MINT}" stroke-width="7.500"/></g>`;const q=face(k*42,164);if(q&&q[2]>.12)b+=`<ellipse cx="${n1(q[0])}" cy="${n1(q[1])}" rx="${n1(9*q[2])}" ry="6" fill="#ff8f86" opacity=".6"/>`}
 b+=St(H.strokes([[[-14,174],[-7,180],[0,182],[7,180],[14,174]]]),MINT,8);
 for(const p of pads)if(p.cv>=.3)b+=p.s;
 const a=V.pt(0,66,0),e=V.pt(5,28,6);return {tail:'',b:`<g data-lag><path d="M${n1(a[0])} 70Q${n1(a[0])} 50 ${n1(e[0])} 34" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="${n1(e[0])}" cy="26" r="13" fill="#f4bb42" stroke="${INK}" stroke-width="${SW}"/><circle cx="${n1(e[0]-4)}" cy="22" r="4" fill="#fff"/></g>`+b}};
const rBody=turn=>{
 const V=look(turn),B=V.shell(dome(222,300,76,56,56,[[340,72,54,54],[372,60,46,46],[392,38,30,30],[398,20,16,16]],2.5),222,398,7),N=V.shell([[196,24,20,20],[232,26,22,22]],196,232,7);
 const dot=(t,y,c)=>{const g=B.ring(y),E=B.edge(g),u=B.near(t,E),p=B.on(g,t),q=Math.cos((u-E+90)*R);return u>E-176&&u<E-4&&q>.12?`<ellipse cx="${n1(p[0])}" cy="${n1(p[1])}" rx="${n1(11*q)}" ry="11" fill="${c}" stroke="${INK}" stroke-width="4.600"/>`:''};
 return V.paint(N,'#a79fb4',{shade:.3})+St(N.strokes([206,217].map(y=>[-180,-90,0,90,180].map(a=>[a,y]))),INK,4,'opacity=".5"')+V.paint(B,'#ee744f',{shade:.3,glow:.55})+P(B.patch(0,40,270,330,4),'#c9523f',`stroke="${INK}" stroke-width="4.600"`)+dot(-17,300,'#f4bb42')+dot(17,300,MINT)+P(B.patch(180,34,268,336,4),'#c9523f',`stroke="${INK}" stroke-width="4.600"`)+St(B.strokes([286,302,318].map(y=>[[160,y],[180,y],[200,y]])),INK,5,'opacity=".7"')};

// ---------- arms and legs ----------
// a rounded limb L long: the ink goes underneath so joints have no line across them; a lighter line down the lit side
const bone=(k,L,w,c)=>`<path data-b="${k}" d="M0 0H${L}" stroke="${c||INK}" stroke-width="${c?w:w+4}"/>`+(c?`<path data-b="${k}" d="M1 ${n1(-w*.24)}H${L-1}" stroke="${bl(c,DIM,.3)}" stroke-width="${n1(w*.5)}"/><path data-b="${k}" d="M2 ${n1(w*.23)}H${L-2}" stroke="${bl(c,GLOW,.32)}" stroke-width="${n1(w*.2)}"/>`:'');
const limb=(side,kind,a,b,wa,wb,ca,cb,end,extra='')=>`<g data-limb="${side}${kind}" fill="none" stroke-linecap="round">${end[0]}${bone('b',b,wb)}${bone('a',a,wa)}${end[1]}${bone('b',b,wb,cb)}${bone('a',a,wa,ca)}${extra}</g>`;
const G=b=>`<g stroke-linejoin="round" stroke-linecap="round" stroke="none">${b}</g>`;
const human=who=>{
 const o=CAST[who],L=26.4,A=23,man=o.man===1,w=man?14:12.6,aw=man?11.4:10,shoe=[`<path data-b="f" d="M0 0H12" stroke="${INK}" stroke-width="13.4"/>`,`<path data-b="f" d="M0 0H12" stroke="${o.shoe}" stroke-width="9.4"/><path data-b="f" d="M4 -2.2H11" stroke="${bl(o.shoe,GLOW,.45)}" stroke-width="1.800"/>`],r=man?5.4:4.9;
 const cuff=o.bare?`<path data-b="b" d="M4 ${-aw/2+.6}V${aw/2-.6}" stroke="${o.cuff||bl(o.arm,GLOW,.2)}" stroke-width="3.600"/>`:`<path data-b="b" d="M${A+1.5} ${-aw/2+1}V${aw/2-1}" stroke="${o.cuff||bl(o.arm,GLOW,.2)}" stroke-width="3.400"/>`;
 const hand=[`<g data-b="h"><ellipse cy="4.500" rx="${r+2}" ry="${r+3}" fill="${INK}" stroke="none"/></g>`,`<g data-b="h"><ellipse cy="4.500" rx="${r}" ry="${r+1}" fill="${o.skin}" stroke="none"/></g>`];
 return {who,L,A,u:.275,hip:[57.2,6.6],sho:[36,man?17.6:15.6],neck:[0,210],pivot:[0,388],
  leg:s=>limb(s,'leg',L,L,w,w-1.4,o.legs,o.legs,shoe),arm:s=>limb(s,'arm',A,A,aw,o.bare?aw-2.6:aw-1,o.arm,o.bare?o.skin:o.arm,hand,cuff),
  head:t=>head(who,t),body:t=>torso(who,t)}};
const robot=()=>{
 const A=22,g='#a79fb4',hand=[`<circle data-b="h" r="7.200" fill="${INK}"/>`,'<circle data-b="h" r="4.800" fill="#e3dfe9"/>'],knob=(k,L)=>`<g data-b="${k}"><circle cx="${L}" r="4.800" fill="#ee744f" stroke="${INK}" stroke-width="2"/></g>`;
 return {who:'robot',metal:1,L:25,A,u:.285,hip:[47,8],sho:[31,23],neck:[0,206],pivot:[0,388],
  leg:s=>`<g data-limb="${s}leg" fill="none" stroke-linecap="round">${bone('b',25,6.4)}${bone('a',25,6.4)}${bone('a',25,6.4,g)}${bone('b',25,6.4,g)}${knob('b',0)}<path data-b="f" d="M-2 0H11" stroke="${INK}" stroke-width="12.5"/><path data-b="f" d="M-1 0H10" stroke="#ee744f" stroke-width="8.500"/><path data-b="f" d="M2 -2.600H9" stroke="#ffc09a" stroke-width="2"/></g>`,
  arm:s=>limb(s,'arm',A,A,7.4,7,g,g,hand,knob('b',0)+knob('a',0)),head:rHead,body:rBody}};

// ---------- the player, always seen from behind: there is no face to draw ----------
// Everything about their look is here. Change these to restyle them; the figure on the sofa follows too.
const YOU={style:'bob',hair:'#5a3426',skin:'#e6ab82',top:'#ffd04a',trousers:'#46568f',shoes:'#e8674f'};
const NAPE=o=>`<path d="M-8 -60V-42Q1 -36 10 -42V-60Z" fill="${o.skin}"/><path d="M-17 -72q-7 -2 -6 5t7 6zM19 -72q7 -2 6 5t-7 6z" fill="${o.skin}"/>`;
const HAIRS={
 bob:o=>`<path d="M-18 -66C-20 -88 -10 -98 2 -98S23 -88 21 -66C20 -50 12 -44 1 -44S-17 -50 -18 -66Z" fill="${o.hair}"/>`,
 short:o=>NAPE(o)+`<path d="M-18 -68C-20 -88 -10 -98 2 -98S23 -88 21 -68C19 -58 13 -53 1 -53S-16 -58 -18 -68Z" fill="${o.hair}"/>`,
 long:o=>`<path d="M-18 -68C-20 -88 -10 -98 2 -98S23 -88 21 -68C22 -48 23 -34 19 -20Q1 -12 -16 -20C-20 -34 -19 -48 -18 -68Z" fill="${o.hair}"/>`,
 bun:o=>`<circle cx="1.500" cy="-101" r="9.500" fill="${o.hair}"/>`+HAIRS.short(o),
 curls:o=>`<path d="M-17 -54C-27 -56 -28 -68 -22 -73C-28 -82 -20 -92 -12 -91C-9 -101 5 -103 9 -97C18 -100 27 -91 24 -83C31 -77 29 -66 23 -63C24 -52 12 -46 5 -49C-2 -43 -14 -46 -17 -54Z" fill="${o.hair}"/>`,
 bare:o=>NAPE(o)+`<path d="M-18 -68C-20 -88 -10 -98 2 -98S23 -88 21 -68C19 -56 13 -51 1 -51S-16 -56 -18 -68Z" fill="${o.skin}"/>`};
const youHead=()=>(HAIRS[YOU.style]||HAIRS.bob)(YOU);
const seated=()=>`<g ${ST}><path d="M-27 6C-30 -36 -16 -46 0 -46S30 -36 27 6Z" fill="${YOU.top}"/>${youHead()}</g>`;
const plainLimb=(side,kind,L,wa,wb,ca,cb,end)=>{const B=(k,w,c)=>`<path data-b="${k}" d="M0 0H${L}" stroke="${c||INK}" stroke-width="${c?w:w+4.4}"/>`;return `<g data-limb="${side}${kind}" fill="none" stroke-linecap="round">${end[0]}${B('b',wb)}${B('a',wa)}${end[1]}${B('b',wb,cb)}${B('a',wa,ca)}</g>`};
const player=()=>{
 const L=25,A=17,B='M-20 7C-24 -30 -15 -45 0 -45S24 -30 20 7Q0 12 -20 7Z';
 const shoe=['<path data-b="f" d="M0 0H10" stroke="'+INK+'" stroke-width="13"/>',`<path data-b="f" d="M0 0H10" stroke="${YOU.shoes}" stroke-width="8.500"/>`],hand=[`<circle data-b="h" r="6.500" fill="${INK}"/>`,`<circle data-b="h" r="4.300" fill="${YOU.skin}"/>`];
 return {away:1,L,A,u:1,hip:[49,5.6],sho:[33,17.5],neck:[1,-46],pivot:[0,0],
  leg:s=>plainLimb(s,'leg',L,11,10.5,YOU.trousers,YOU.trousers,shoe),arm:s=>plainLimb(s,'arm',A,10,7.6,YOU.top,YOU.skin,hand),
  plainBody:`<g ${ST}><path d="${B}" fill="${YOU.top}"/></g>`,plainHead:`<g ${ST}>${youHead()}</g>`}};

// Drawings are kept, so each side of each person is only worked out once. warm(who) does it quietly beforehand, a little at a time.
const KEPT=new Map(),kept=(f,name,k)=>{const id=f.who+name+k;let d=KEPT.get(id);if(!d)KEPT.set(id,d=f[name](k));return d};
let waiting=0;const warm=who=>{const f=who==='robot'?robot():human(who),me=++waiting,todo=[];for(let k=0;k<=180;k+=STEP)for(const s of k%180?[k,-k]:[k===180?-180:k])todo.push(['head',s],['body',s]);
 const later=window.requestIdleCallback||(g=>setTimeout(()=>g({timeRemaining:()=>5}),30)),go=t=>{if(me!==waiting)return;do{const n=todo.shift();if(!n)return;kept(f,...n)}while(t.timeRemaining()>8);later(go)};later(go)};
const make=(f,book,rest='')=>{
 const legs=`<g data-w="legs">${f.leg('L')}${f.leg('R')}${f.leg('L')}</g>`,arms=()=>f.arm('L')+f.arm('R');
 const bk=book?`<g data-book ${ST}><rect x="-12" y="-16" width="24" height="31" rx="3" fill="${book}"/><path d="M-7 -16v31M-2 -8h9M-2 -2h9" fill="none" stroke-width="1.800"/></g>`:'';
 const top=`<g data-w="top"><g data-part="tail"></g><g data-w="far">${bk}${arms()}</g><g data-part="body">${f.plainBody||''}</g><g data-w="nigh">${bk}${arms()}</g><g data-part="head">${f.plainHead||''}</g>${book?`<g data-lap ${ST}><rect width="50" height="29" x="-25" y="-14.500" rx="3" fill="${book}"/><path d="M-21 -11.500h42v22h-42z" fill="#fffaf0" stroke-width="1.800"/><path d="M0 -11.500v22M-16 -4.500h11M-16 1.500h9M5 -4.500h11" stroke-width="1.800"/></g>`:''}<g data-rest>${rest}</g></g>`;
 const on=(e,v)=>{if(e&&e._v!==v){e._v=v;e.style.visibility=v?'':'hidden'}},T=(e,v)=>e&&e.setAttribute('transform',v);
 let q;
 const grab=roots=>{const all=s=>roots.flatMap(r=>[...r.querySelectorAll(s)]),one=s=>all(s)[0],parts=e=>{const o={e};for(const k of 'abfh')o[k]=[...e.querySelectorAll(`[data-b=${k}]`)];return o};
  const [l1,r,l2]=all('[data-w=legs]>[data-limb]').map(parts),far=all('[data-w=far]>[data-limb]').map(parts),nigh=all('[data-w=nigh]>[data-limb]').map(parts);
  q={l1,r,l2,far,nigh,legs:all('[data-w=legs]'),head:one('[data-part=head]'),body:one('[data-part=body]'),tail:one('[data-part=tail]'),lap:one('[data-lap]'),rest:one('[data-rest]'),books:all('[data-book]'),seen:{}}};
 // the side of the head or body that shows at this angle: drawn the first time it is needed, then only shown and hidden
 const side=(name,yaw)=>{const k=((Math.round(-yaw/STEP)*STEP%360)+540)%360-180,old=q.seen[name];if(old===k)return;
  // one new drawing each frame is enough: the other waits for the next one
  if(old!=null&&!q.exact&&![...q[name].children].some(e=>+e.dataset.k===k)){if(q.made)return;q.made=1}q.seen[name]=k;
  const hold=p=>{let e=[...p.children].find(e=>+e.dataset.k===k);for(const x of p.children)x.style.display=x===e?'':'none';return e};let a=hold(q[name]),b=name==='head'?hold(q.tail):1;
  if(!a){const d=kept(f,name,k),add=(p,s)=>{const t=document.createElementNS('http://www.w3.org/2000/svg','g');t.dataset.k=k;for(const [n,v] of [['stroke-linejoin','round'],['stroke-linecap','round']])t.setAttribute(n,v);t.innerHTML=s;p.append(t)};if(name==='head'){add(q.head,d.b);add(q.tail,d.tail)}else add(q.body,d)}};
 const seg=(list,A,B,L,k)=>{const x=B[0]-A[0],y=B[1]-A[1],t=`translate(${n(A[0])} ${n(A[1])}) rotate(${n(Math.atan2(y,x)/R)}) scale(${n(Math.hypot(x,y)/L)} ${n(k)})`;for(const e of list)T(e,t)};
 const away=(y,a)=>{y=((y%360)+360)%360;return clamp(y,a,360-a)};                        // how far someone may turn towards us
 const pose=s=>{q.made=0;q.exact=s.exact;
  if(f.away)s={...s,yaw:away(s.yaw,100)};
  const k=s.k,h=way(s.yaw),l=[h[1],-h[0]],add=(v,f,sd,z)=>[v[0]+h[0]*f*k+l[0]*sd*k,v[1]+h[1]*f*k+l[1]*sd*k,v[2]+z*k],hip=[s.g[0],s.g[1],s.z*k+(s.up||0)],H=at(hip),tilt=(s.lean||0)+(s.roll||0),ct=Math.cos(tilt*R),st=Math.sin(tilt*R);
  const reach=(e,a,m)=>{const v=e.map((q,j)=>q-a[j]),d=Math.hypot(...v);return d>m?a.map((q,j)=>q+v[j]*m/d):e};
  const lean=v=>{const x=v[0]-H[0],y=v[1]-H[1];return [H[0]+x*ct-y*st,H[1]+x*st+y*ct]};
  // legs: from the hip to where the foot really is, the knee bends forwards
  const foot=[0,1].map(i=>{const sd=i?-1:1,a=add(hip,0,sd*f.hip[1],-1),F=s.feet[i],e=reach([F.p[0],F.p[1],F.p[2]+5*k],a,f.L*k*2.08),w=way(F.yaw??s.yaw),v=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],d=Math.hypot(...v),B=f.L*k;let kn=[a[0]+v[0]/2,a[1]+v[1]/2,a[2]+v[2]/2];
   const b=f.metal?0:Math.sqrt(Math.max(0,B*B-d*d/4));if(b){const u=v.map(q=>q/d),g=[h[0],h[1],.18],dot=g[0]*u[0]+g[1]*u[1]+g[2]*u[2],m=g.map((q,j)=>q-dot*u[j]),z=Math.hypot(...m)||1;kn=kn.map((q,j)=>q+m[j]/z*b)}
   const cp=Math.cos(F.pitch*R),sp=Math.sin(F.pitch*R),toe=[e[0]+w[0]*8*k*cp,e[1]+w[1]*8*k*cp,e[2]+8*k*sp],heel=[e[0]-w[0]*3*k*cp,e[1]-w[1]*3*k*cp,e[2]-3*k*sp];
   return {a:at(a),k:at(kn),e:at(e),h:at(heel),t:at(toe),deep:a[0]+a[1]+(e[0]+e[1])*.5}});
  const put=(P,F)=>{seg(P.a,F.a,F.k,f.L,k);seg(P.b,F.k,F.e,f.L,k);seg(P.f,F.h,F.t,f.metal?9:11,k)};
  put(q.l1,foot[0]);put(q.r,foot[1]);put(q.l2,foot[0]);const lf=foot[0].deep>foot[1].deep;on(q.l1.e,!lf);on(q.l2.e,lf);
  // body and head
  const U=k*f.u,sq=s.squash||1,sx=f.away?1-.14*Math.abs(Math.sin(s.yaw*R)):1;
  T(q.body,`translate(${n(H[0])} ${n(H[1])}) rotate(${n(tilt)}) scale(${n(U*sx/sq)} ${n(U*sq)}) translate(${-f.pivot[0]} ${-f.pivot[1]})`);
  const nk=lean([H[0]+(f.neck[0]-f.pivot[0])*U*sx,H[1]+(f.neck[1]-f.pivot[1])*U*sq]),hy=s.yaw+(s.look||0),ht=`translate(${n(nk[0])} ${n(nk[1]+(s.nod||0)*k)}) rotate(${n(tilt*.4+(s.tilt||0))}) scale(${n(U)} ${n(U)}) translate(${-f.neck[0]} ${-f.neck[1]})`;
  T(q.head,ht);T(q.tail,ht);
  const still=(s.rest||0)===1;if(f.body&&!still){side('body',s.yaw);side('head',hy);const lag=[...q.head.children].find(e=>e.style.display!=='none')?.querySelector('[data-lag]');if(lag)T(lag,`rotate(${n(s.wag||0)} 0 66)`)}
  // arms
  s.arms.forEach((a,i)=>{const sd=i?-1:1,S=add(hip,0,sd*f.sho[1],f.sho[0]*sq),dir=(d,o)=>[Math.sin(d*R),sd*o,-Math.cos(d*R)],B=f.A,d1=dir(a[0],a[2]??.06),E=add(S,d1[0]*B,d1[1]*B,d1[2]*B),d2=dir(a[0]+a[1],a[3]??-.1),W=add(E,d2[0]*B,d2[1]*B,d2[2]*B);
   const deep=(E[0]+E[1]+W[0]+W[1])/2-hip[0]-hip[1],front=deep>-3,[P,Q]=front?[q.nigh[i],q.far[i]]:[q.far[i],q.nigh[i]],[A1,B1,C1]=[S,E,W].map(v=>lean(at(v)));
   on(Q.e,false);on(P.e,!s.armless);seg(P.a,A1,B1,B,k);seg(P.b,B1,C1,B,k);for(const e of P.h)T(e,`translate(${n(C1[0])} ${n(C1[1])}) scale(${n(k)})`);
   if(q.books.length&&s.book===i){const c=lean(at(add(hip,6,sd*(f.sho[1]-2),9))),t=`translate(${n(c[0])} ${n(c[1])}) rotate(${n(tilt+(s.yaw>0?8:-8))}) scale(${n(k*.88)} ${n(k)})`;q.books.forEach(b=>T(b,t));const u=clamp(s.lap||0),r0=[[214.6,456],5];on(q.books[1],front&&!u);on(q.books[0],!front&&!u);on(q.lap,u>0&&!(s.rest>=1));if(u)T(q.lap,`translate(${n(c[0]+(r0[0][0]-c[0])*u)} ${n(c[1]+(r0[0][1]-c[1])*u)}) rotate(${n((1-u)*-82+u*r0[1])}) scale(${n(.62-.06*u)} ${n(.84-.24*u)})`)}});
  const v=+clamp(s.rest||0).toFixed(3);on(q.rest,v>0);if(q.rest._o!==v){q.rest._o=v;q.rest.style.opacity=v;const still=v===1;if(q.still!==still){q.still=still;for(const e of [...q.rest.parentNode.children,...(q.legs||[])])if(e!==q.rest)e.style.opacity=still?0:''}}};
 return {legs,top,grab,pose,f}};
// more of the clothes, from the edge of the talk picture's bust down to the hem: only seen while they stand behind the table
const low=who=>{if(who==='robot')return '';const o=CAST[who],b=(d,f)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="4"/>`,L=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,open=o.cut==='open'||o.cut==='roll',dk=bl(o.arm,DIM,.5);
 return `<path d="M50 332V424H250V332Z" fill="${o.arm}"/><path d="M212 332V424H250V332Z" fill="${DIM}" opacity=".26"/>`+(open?b('M112 330V424H188V330Z',o.top2)+(who==='jules'?L('M114 346H186M114 362H186M114 378H186M114 394H186M114 410H186','#35517c'):''):o.cut==='bib'?b('M88 330V424H212V330Z',o.bib):o.cut==='vee'?L('M150 330V424',dk):L('M118 334V424M150 334V424M182 334V424',dk,2))+L('M50 330V424M250 330V424',INK,4.5)};
return {host:(who,book,rest)=>make(who==='robot'?robot():human(who),book,rest),you:rest=>make(player(),'',rest),look:YOU,seated,at,way,low,warm,head:(who,t)=>who==='robot'?rHead(t):head(who,t),torso:(who,t)=>who==='robot'?rBody(t):torso(who,t)}})();
