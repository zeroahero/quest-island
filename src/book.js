// One notebook as a real box: cover, spine, page edges, and pages that open. Drawn straight on, no vanishing point,
// so a flat picture sits on any side of it exactly and the ink line keeps the thickness of the room's own lines.
const Book=(()=>{
const SE=.42,CE=.907,BW=88,BL=128,RAD=Math.PI/180,LINE=INK;
const thick=b=>15+Math.min(12,b.n*.9),isYou=b=>b.id==='me';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const fit=(g,t,max,size,face='700 {}px Caveat,sans-serif')=>{let s=size;do{g.font=face.replace('{}',s);if(g.measureText(t).width<=max)break;s-=1}while(s>7);return s};
const blob=(g,pts,c,lw,line=LINE)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();if(c){g.fillStyle=c;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=line;g.lineJoin='round';g.stroke()}};
const label=(g,x,y,w,h,seed,c='#fff8e6',lw=1.4)=>{const r=Ink.rng(seed),j=()=>(r()-.5)*1.8;blob(g,[[x+j(),y+j()],[x+w/2,y+j()*.6],[x+w+j(),y+j()],[x+w+j()*.5,y+h/2],[x+w+j(),y+h+j()],[x+w/2,y+h+j()*.6],[x+j(),y+h+j()],[x+j()*.5,y+h/2]],c,lw)};

/* the cloth: a colour and a small pattern, a little more worn with every talk */
const cloth=(g,b,W,H)=>{const[c,pat]=b.cover,r=Ink.rng(b.id+pat),hi=mix(c,.17),lo=mix(c,-.16);g.fillStyle=c;g.fillRect(0,0,W,H);g.lineCap='round';g.lineWidth=1.3;
 if(pat==='leaf')for(let i=0;i<26;i++){const x=r()*W,y=r()*H,a=r()*6.3;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=i%2?hi:lo;g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(0,-5,6,0);g.quadraticCurveTo(0,5,-6,0);g.fill();g.restore()}
 if(pat==='stripe'){g.fillStyle=hi;for(let x=15;x<W;x+=13)g.fillRect(x,0,3.4,H)}
 if(pat==='dots')for(let y=6,i=0;y<H;y+=11,i++)for(let x=14+(i%2)*6;x<W;x+=12){g.fillStyle=hi;g.beginPath();g.arc(x,y,1.9,0,7);g.fill()}
 if(pat==='grid'){g.strokeStyle=lo;for(let x=18;x<W;x+=9){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=6;y<H;y+=9){g.beginPath();g.moveTo(9,y);g.lineTo(W,y);g.stroke()}}
 if(pat==='stars')for(let i=0;i<46;i++){g.fillStyle=i%5?'#ffe9a8aa':'#ffd970';g.beginPath();g.arc(12+r()*(W-14),r()*H,i%5?.7:1.3,0,7);g.fill()}
 g.fillStyle=mix(c,-.24);g.fillRect(0,0,9.5,H);g.strokeStyle=mix(c,-.42);g.lineWidth=1;g.beginPath();g.moveTo(9.5,0);g.lineTo(9.5,H);g.stroke();
 const w=Math.min(1,b.n/9);if(b.n>2&&!isYou(b)){g.fillStyle=mix(c,.5);for(const[x,y,sx,sy]of[[W,0,-1,1],[W,H,-1,-1]]){g.globalAlpha=.75;g.beginPath();g.moveTo(x,y);g.lineTo(x+sx*(4+9*w),y);g.quadraticCurveTo(x+sx*4*w,y+sy*4*w,x,y+sy*(4+9*w));g.fill()}g.globalAlpha=.5*w;g.strokeStyle=mix(c,.45);g.lineWidth=1.2;g.beginPath();g.moveTo(15,H*.1);g.quadraticCurveTo(18,H*.5,14,H*.93);g.stroke();g.globalAlpha=1}};
const portraits={};
/* the painted face, once, big enough to be looked at closely. It stops at every yield, so the desk can make it in pieces (cold, below) */
const all=it=>{while(!it.next().done);};
const makeFace=function*(b){const k=b.id+'|'+b.look;if(portraits[k])return;const c=mk(480,510),g=c.getContext('2d'),you=isYou(b),f=you||Face(b.look,b.id);if(!you)yield;const s=you?null:Compose.portrait(f,b.id,1.35);g.scale(3,3);if(s){yield;s.wash(g);yield;const t=mk(480,510),h=t.getContext('2d');h.scale(3,3);g.setTransform(1,0,0,1,0,0);/* the paint leaves the brush thin: the ink goes on at full strength */g.globalAlpha=1;/* the ink dries in five goes, each one short */for(let i=1;i<6;i++){s.ink(h,i<5?s.total*i/5:1/0);g.drawImage(t,0,0);if(i<5){h.clearRect(0,0,160,170);yield}}}portraits[k]??=c};
const face=b=>{const k=b.id+'|'+b.look;if(!portraits[k])all(makeFace(b));return portraits[k]};
const pane=g=>{const G=g.createRadialGradient(0,0,4,0,0,36);G.addColorStop(0,'#ffd97acc');G.addColorStop(1,'#ffd97a00');g.fillStyle=G;g.fillRect(-40,-40,80,80);g.fillStyle='#ffe08a';g.strokeStyle='#fff3cf';g.lineWidth=2.4;g.beginPath();g.moveTo(-15,20);g.lineTo(-15,-8);g.quadraticCurveTo(-14,-23,0,-24);g.quadraticCurveTo(14,-23,15,-8);g.lineTo(15,20);g.closePath();g.fill();g.stroke();g.lineWidth=1.7;g.beginPath();g.moveTo(0,-24);g.lineTo(0,20);g.moveTo(-15,-3);g.lineTo(15,-3);g.stroke();g.fillStyle='#a5455a';g.beginPath();g.moveTo(-14,19);g.lineTo(-13,-9);g.quadraticCurveTo(-6,4,-10,19);g.fill();g.beginPath();g.moveTo(14,19);g.lineTo(13,-9);g.quadraticCurveTo(6,4,10,19);g.fill();g.strokeStyle='#fff3cf';g.lineWidth=2.6;g.beginPath();g.moveTo(-20,21.5);g.lineTo(20,21.5);g.stroke();};
const covers={};
const plate=(W,H)=>Math.min(70*W/BW,H*.85-30*W/BW);
/* on a cover that is wider than it is tall the face gets smaller, so nobody loses the top of their head */
const faceW=(pw,ph)=>Math.min(pw,ph*1.1/1.0625);
/* a long name is cut to its first part on the tag, unless that says nothing: "Uncle Raymond" becomes "Raymond" */
const tag=n=>{if(n.length<=11)return n;const w=n.split(/[ ]+/).filter(x=>!/^(uncle|aunt|auntie|mr|mrs|ms|miss|dr|granny|grandma|grandpa|the|old)\.?$/i.test(x))[0]||n;if(w.length<=13)return w;const h=w.split(/[-–]/)[0];return h.length>2&&h.length<=13?h:w.slice(0,11)+'…'};
const paint=(g,b,W,H,o={})=>{cloth(g,b,W,H);const cx=(W+9.5)/2,k=W/BW,nm=tag(b.name);
 if(isYou(b)){g.strokeStyle='#e9bd57';g.lineWidth=1.5;g.strokeRect(15,6,W-21,H-12);g.lineWidth=.8;g.strokeRect(17.5,8.5,W-26,H-17);
  /* no face: a lit window, from outside, at night */
  if(!o.bare){g.save();g.translate(cx,H*.4);g.scale(k,k);pane(g);g.restore()}
  fit(g,nm,W*.6,27*k);g.fillStyle='#ffdf8e';g.textAlign='center';g.textBaseline='middle';g.fillText(nm,cx,H*.81);return}
 const pw=62*k,ph=plate(W,H),py=H*.075;label(g,cx-pw/2,py,pw,ph,b.id+'p','#fff8e6');
 g.save();g.beginPath();g.rect(cx-pw/2+1.5,py+1.5,pw-3,ph-2.6);g.clip();
 const fw=faceW(pw,ph),F=[cx-fw*.5,py+ph-fw*1.0625,fw,fw*1.0625];g.imageSmoothingQuality='high';if(o.face)o.face(g,...F);else g.drawImage(face(b),...F);g.restore();
 g.lineWidth=1.4;const lh=25*k,ly=H-lh-H*.075;label(g,cx-32*k,ly,64*k,lh,b.id+'n');
 const s=fit(g,nm,58*k,26*k);g.save();g.fillStyle=LINE;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(nm).width;
 if(o.name!=null){g.beginPath();g.rect(cx-tw/2-2,ly,(tw+4)*o.name,lh);g.clip()}g.fillText(nm,cx,ly+lh*.52);g.restore();return{x:cx-tw/2+tw*(o.name??1),y:ly+lh*.62}};
const keyOf=b=>[b.id,b.name,b.look,Math.min(9,b.n),b.cover,thick(b)].join();
const cover=(b,W=BW,H=BL,q=4,bare=0)=>{const k=keyOf(b)+W+H+q+(bare?'b':'');let c=covers[k];if(!c){c=covers[k]=mk(W*q,H*q);const g=c.getContext('2d');g.scale(q,q);paint(g,b,W,H,bare?{face:()=>{},bare:1}:{})}return c};
/* while it changes shape in the air the cover is painted afresh, so nothing on it stretches */
let liveC;const live=(b,l)=>{liveC??=mk(BW*4,BL*5);const c=liveC;c.width=BW*4;c.height=Math.round(l*4);const g=c.getContext('2d');g.scale(4,4);paint(g,b,BW,l,{face:()=>{},bare:1});return c};
const spines={};
const spine=(b,p=1)=>{const T=thick(b),k=keyOf(b)+(p<1?'x':'');let c=spines[k];if(c&&p===1)return c;if(!c)c=spines[k]=mk(BL*5,T*5);const g=c.getContext('2d');g.setTransform(5,0,0,5,0,0);const col=b.cover[0];g.fillStyle=mix(col,-.1);g.fillRect(0,0,BL,T);
 g.fillStyle=mix(col,-.34);for(const x of[7,11,BL-13,BL-9])g.fillRect(x,0,2,T);g.fillStyle='#ffffff22';g.fillRect(0,1,BL,2);const you=isYou(b);
 if(!you)label(g,20,2.6,BL-40,T-5.2,b.id+'s','#fff8e6',1.1);else{g.fillStyle='#e9bd57';for(const x of[7,11,BL-13,BL-9])g.fillRect(x,0,1.6,T)}
 fit(g,b.name,BL-46,T*1.12);g.fillStyle=you?'#ffdf8e':LINE;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(b.name).width;g.save();if(p<1){g.beginPath();g.rect(BL/2-w/2-2,0,(w+4)*p,T);g.clip()}g.fillText(b.name,BL/2,T*.52);g.restore();return c};

/* the two open pages, small. The right one is written on for real, line by line */
const PQ=5,pages={};
const squig=(g,u0,u1,v,seed,upto=1,from=0)=>{const n=46;g.beginPath();let on=0;for(let i=Math.floor(from*n);i<=Math.ceil(upto*n);i++){const t=i/n;if(t>upto+.02)break;const[x,y]=hand(u0,u1,v,seed,t);on++?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};
const hand=(u0,u1,v,seed,t)=>[u0+(u1-u0)*t+Math.sin(t*52+seed)*1.5,v+Math.sin(t*41+seed*3)*2.3*(.55+.45*Math.sin(t*9+seed))+Math.sin(t*5+seed)*.9];
const sheet=(c,b,left)=>{const g=c.getContext('2d');g.setTransform(PQ,0,0,PQ,0,0);g.clearRect(0,0,BW,BL);g.fillStyle=mix(b.cover[0],-.08);g.fillRect(0,0,BW,BL);g.fillStyle='#fffaf0';const m=4;left?g.fillRect(m,m,BW-m,BL-2*m):g.fillRect(0,m,BW-m,BL-2*m);
 const G=g.createLinearGradient(left?BW-22:0,0,left?BW:22,0);G.addColorStop(left?1:0,'#8a745a66');G.addColorStop(left?0:1,'#8a745a00');g.fillStyle=G;g.fillRect(left?BW-22:0,m,22,BL-2*m);g.lineCap='round';g.lineJoin='round';return g};
const LV=[21,37,53,69,85,101],old='#a79fb8',fresh='#3a3160';
const makePage=function*(b){if(pages[b.id])return;const p={l:mk(BW*PQ,BL*PQ),r:mk(BW*PQ,BL*PQ),row:0},g=sheet(p.l,b,1);
 if(isYou(b)){const t=mk(500,330),h=t.getContext('2d'),s=Compose.scene({draw:'house',feel:'night'},{W:200,H:132,seed:'me',bold:1.6});h.scale(2.5,2.5);yield;s.wash(h);yield;const i=mk(500,330),j=i.getContext('2d');j.scale(2.5,2.5);s.ink(j,1/0);g.drawImage(t,8,14,74,49);g.drawImage(i,8,14,74,49)}else{yield*makeFace(b);g.drawImage(face(b),14,10,58,62)}
 g.strokeStyle=old;g.lineWidth=3;for(let i=0;i<3;i++)squig(g,14,i===2?48:74,84+i*13,i+b.n);/* somebody may have needed it at once and be writing in it already */if(!pages[b.id]){pages[b.id]=p;turn(b)}};
const page=b=>{if(!pages[b.id])all(makePage(b));return pages[b.id]};
const turn=b=>{const p=pages[b.id]||page(b),g=sheet(p.r,b,0);p.row=1;g.strokeStyle=old;g.lineWidth=3;squig(g,10,72,LV[0],b.n)};
const write=(b,row,a,z)=>{const g=page(b).r.getContext('2d');g.setTransform(PQ,0,0,PQ,0,0);g.lineCap='round';g.lineJoin='round';g.strokeStyle=fresh;g.lineWidth=3.2;squig(g,10,row%3===2?50:74,LV[row],row*2+b.n,z,Math.max(0,a-.03))};
const nib=(b,row,t)=>hand(10,row%3===2?50:74,LV[row],row*2+b.n,t);

// ---- the box ----
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],flatp=v=>[v[0],v[2]*SE-v[1]*CE],seen=n=>n[1]*SE+n[2]*CE>.004,neg=v=>v.map(x=>-x);
const axes=p=>{const f=p.pitch*RAD,y=p.yaw*RAD,c=Math.cos(y),s=Math.sin(y),R=([X,Y,Z])=>[X*c+Z*s,Y,-X*s+Z*c];return[R([1,0,0]),R([0,-Math.sin(f),Math.cos(f)]),R([0,Math.cos(f),Math.sin(f)])]};
/* the face stays the right way up for whoever is looking, however the book is lying */
const emblem=(g,b,p,k)=>{const t=p.yaw*RAD*(1-Math.min(1,p.pitch/65)),c=Math.cos(t),s=Math.sin(t),top=add(k.O,k.N,k.T),A=add(k.A.map(x=>x*c),k.B,s),B=add(k.B.map(x=>x*c),k.A,-s),W=k.w,H=k.l,m=W/BW,cx=(W+9.5)/2,you=isYou(b),pw=62*m,ph=plate(W,H),py=H*.075,cy=you?H*.4:py+ph/2,P=(u,v)=>{const q=flatp(add(add(top,k.A,u),k.B,v));return[k.o[0]+q[0]*k.o[2],k.o[1]+q[1]*k.o[2]]},o=P(cx,cy),a=flatp(A),d=flatp(B),z=k.o[2]*m;g.save();if(!you){const x0=cx-pw/2+1.6,x1=cx+pw/2-1.6,y0=py+1.6,y1=py+ph-1.6;g.beginPath();[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(([u,v],i)=>{const q=P(u,v);i?g.lineTo(...q):g.moveTo(...q)});g.clip()}
 g.transform(a[0]*z,a[1]*z,d[0]*z,d[1]*z,o[0],o[1]);/* thin ink lines vanish in a quick resize */g.imageSmoothingQuality='high';if(you)pane(g);else{const f=faceW(62,ph/m)+8*Math.abs(s);g.drawImage(face(b),-f/2,ph/m/2-3.6*Math.abs(s)-f*1.0625,f,f*1.0625)}g.restore()};
const quad=(g,o,P,U,V,look,lw)=>{const a=flatp(P),u=flatp(U),v=flatp(V),q=[a,[a[0]+u[0],a[1]+u[1]],[a[0]+u[0]+v[0],a[1]+u[1]+v[1]],[a[0]+v[0],a[1]+v[1]]].map(([x,y])=>[o[0]+x*o[2],o[1]+y*o[2]]);
 if(look.fill)blob(g,q,look.fill);
 for(const[t,al]of look.tex||[])if(al>0){g.save();g.globalAlpha*=al;g.transform((q[1][0]-q[0][0])/t.width,(q[1][1]-q[0][1])/t.width,(q[3][0]-q[0][0])/t.height,(q[3][1]-q[0][1])/t.height,q[0][0],q[0][1]);g.drawImage(t,0,0);g.restore()}
 if(look.lines){const at=(i,j)=>[q[0][0]+(q[1][0]-q[0][0])*i+(q[3][0]-q[0][0])*j,q[0][1]+(q[1][1]-q[0][1])*i+(q[3][1]-q[0][1])*j];const[al,edge]=look.lines;g.strokeStyle='#b9a98a';g.lineWidth=lw*.28;for(const t of[.36,.52,.68]){g.beginPath();g.moveTo(...at(...(al?[0,t]:[t,0])));g.lineTo(...at(...(al?[1,t]:[t,1])));g.stroke()}
  g.fillStyle=edge;for(const[a,z]of[[0,.17],[.83,1]])blob(g,al?[at(0,a),at(1,a),at(1,z),at(0,z)]:[at(a,0),at(z,0),at(z,1),at(a,1)],edge)}
 if(look.dim){g.globalAlpha*=look.dim;blob(g,q,'#1b1233');g.globalAlpha/=look.dim}
 blob(g,q,null,lw)};
/* pose: x,y where its foot stands in the picture; s size; yaw turn; pitch how far it is held up; open 0 to 1; w,l,th if not its own */
const body=(b,p)=>{const w=p.w||BW,l=p.l||BL,T=(p.th??thick(b)),a=p.open||0,[A,B,N]=axes(p),au=w*.5*(1-a),O=add(add([0,0,0],A,-au),B,-l/2);return{w,l,T,a,A,B,N,O,o:[p.x,p.y,p.s||1]}};
const point=(b,p,u,v,n)=>{const k=body(b,p),P=flatp(add(add(add(k.O,k.A,u*k.w),k.B,v*k.l),k.N,n*k.T));return[k.o[0]+P[0]*k.o[2],k.o[1]+P[1]*k.o[2]]};
/* the free edge of the front cover as it swings */
const leafEdge=(b,p,v=.6)=>{const k=body(b,p),f=k.a*Math.PI,H=k.T*(1-.5*k.a),U=add(add([0,0,0],k.A,Math.cos(f)),k.N,Math.sin(f)),P=flatp(add(add(add(k.O,k.N,H),U,k.w),k.B,v*k.l));return[k.o[0]+P[0]*k.o[2],k.o[1]+P[1]*k.o[2]]};
const slab=(g,k,P,A,B,N,w,l,t,L,lw)=>{const top=add(P,N,t);
 if(seen(neg(N)))quad(g,k.o,P,A.map(x=>x*w),B.map(x=>x*l),L.under,lw);
 if(seen(neg(B)))quad(g,k.o,P,A.map(x=>x*w),N.map(x=>x*t),L.edge(1),lw);
 if(seen(B))quad(g,k.o,add(P,B,l),A.map(x=>x*w),N.map(x=>x*t),L.edge(1),lw);
 if(seen(neg(A)))quad(g,k.o,top,B.map(x=>x*l),N.map(x=>-x*t),L.back,lw);
 if(seen(A))quad(g,k.o,add(P,A,w),N.map(x=>x*t),B.map(x=>x*l),L.edge(0),lw);
 if(seen(N))quad(g,k.o,top,A.map(x=>x*w),B.map(x=>x*l),L.top,lw)};
const shade=(g,b,p,al=.2)=>{const k=body(b,p),w=k.w,q=[[k.a?-w*k.a:0,0],[w,0],[w,k.l],[k.a?-w*k.a:0,k.l]].map(([u,v])=>{const P=flatp(add(add(k.O,k.A,u),k.B,v));return[k.o[0]+P[0]*k.o[2]+5,k.o[1]+P[1]*k.o[2]+(p.lift||0)+4]});g.save();g.globalAlpha=al;blob(g,q,'#1b1233',6,'#1b1233');g.restore()};
/* p.plain: draw it with what is painted so far, and never wait. A cover in its own color, then its pattern and name, then the face */
const draw=(g,b,p)=>{const K=p.plain?keyOf(b):'',k=body(b,p),lw=(p.lw||3),c=b.cover[0],edge=mix(c,-.12),cream='#f6ead0',you=isYou(b),pg=you?'#e9c56c':cream,E=al=>({fill:pg,lines:[al,edge]}),pl=c=>({fill:c});g.save();if(p.alpha!=null)g.globalAlpha=p.alpha;
 if(!k.a){const front=K&&!covers[K+BW+BL+4+'b']?{fill:c}:{tex:[[p.tex||p.live||cover(b,BW,BL,4,1),1]]};
  const lying=p.pitch<20&&Math.sin(p.yaw*RAD)>.6,z=k.o[2],rib=b.loose?.length&&!p.nor?()=>{const[x,y]=point(b,p,lying?.3:.7,1,lying?.55:.5),X=x+(lying?1.5*z:0),w=9*z,h=(lying?17:14)*z;blob(g,[[X,y],[X+w,y+(lying?2:0)*z],[X+w+1*z,y+h],[X+w*.55,y+h-4.5*z],[X+.8*z,y+h+1.5*z]],'#e0503d',lw*.7)}:0;if(rib&&!lying)rib();
  slab(g,k,k.O,k.A,k.B,k.N,k.w,k.l,k.T,{top:front,under:pl(edge),back:K&&!spines[K]?pl(mix(c,-.1)):{tex:[[p.sp||spine(b),1]]},edge:E},lw);if(!p.tex&&seen(k.N)&&!(K&&!you&&!portraits[b.id+'|'+b.look]))emblem(g,b,p,k);if(rib&&lying)rib()}
 else{const P=K&&!pages[b.id]?null:page(b),h=k.T/2,f=k.a*Math.PI,cs=Math.cos(f),sn=Math.sin(f),U=add(k.A.map(x=>x*cs),k.N,sn),Q=add(k.N.map(x=>x*cs),k.A,-sn),H=k.T*(1-.5*k.a),hinge=add(k.O,k.N,H-(cs>0?h*cs:0)),L={top:K&&!covers[K+BW+BL+4]?pl(c):{tex:[[p.tex||cover(b),1]]},under:!P||K&&!P.f?pl('#fffaf0'):{tex:[[flipped(P),1]]},back:pl(edge),edge:E};
  const right=()=>slab(g,k,k.O,k.A,k.B,k.N,k.w,k.l,h,{top:P?{tex:[[P.r,1]]}:pl('#fffaf0'),under:pl(edge),back:pl(edge),edge:E},lw),leaf=()=>slab(g,k,hinge,U,k.B,Q,k.w,k.l,h,L,lw);
  right();leaf()}
 g.restore()};
/* the inside of the front cover is seen from behind, so its picture is kept the other way round */
const flipped=P=>{if(!P.f){P.f=mk(P.l.width,P.l.height);const g=P.f.getContext('2d');g.translate(P.f.width,0);g.scale(-1,1);g.drawImage(P.l,0,0)}return P.f};
/* what still has to be painted before this book can be drawn, a piece at a time. Nothing: it is ready. cloth: only the outside of a closed one, without the face */
const cold=(b,open,cloth)=>{const k=keyOf(b),you=isYou(b),todo=[[!cloth&&!you&&!portraits[b.id+'|'+b.look],()=>makeFace(b)],...open?[[!pages[b.id],()=>makePage(b)],[!pages[b.id]?.f,()=>flipped(page(b))],[!covers[k+BW+BL+4],()=>cover(b)]]:[[!covers[k+BW+BL+4+'b'],()=>cover(b,BW,BL,4,1)],[!spines[k],()=>spine(b)]]].filter(t=>t[0]);
 return todo.length?(function*(){for(const[,f]of todo){const it=f();if(it?.next)yield*it;yield}})():null};
const forget=id=>{delete pages[id];for(const o of [covers,spines])for(const k in o)if(!id||k.startsWith(id+','))delete o[k];for(const k in portraits)if(!id||k.startsWith(id+'|'))delete portraits[k];if(!id)for(const k in pages)delete pages[k]};
/* standing on the shelf behind: just the spine, upright */
const upright=(g,b,x,y,plain,lw=2.6)=>{const w=thick(b)*.74,h=70+(Ink.hash(b.id)%14),bare=plain&&!spines[keyOf(b)];if(!bare){const s=spine(b);g.save();g.imageSmoothingQuality='high';g.translate(x+w,y-h);g.rotate(Math.PI/2);g.drawImage(s,0,0,h,w);g.restore()}blob(g,[[x,y-h],[x+w,y-h],[x+w,y],[x,y]],bare?mix(b.cover[0],-.1):null,lw);return w};
return{cold,live,BW,BL,SE,CE,thick,draw,shade,point,leafEdge,cover,spine,paint,face,page,turn,write,nib,forget,upright,mk,blob,rows:LV.length,flat:b=>thick(b)*CE}})();
