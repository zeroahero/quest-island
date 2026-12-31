// A small pen and a small paintbox. Shapes come in as plain paths; they leave wobbled, inked and washed.
// Path language: M L Q C Z (absolute) and E cx cy rx ry for an ellipse. Boxes are 100 wide, standing on y=100.
const Ink=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rng=s=>{let a=hash(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const field=s=>{const r=rng(s),g=Array.from({length:289},()=>r()*2-1),f=t=>t*t*(3-2*t);return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=f(x-X),v=f(y-Y),a=(i,j)=>g[((i%17)+17)%17*17+((j%17)+17)%17];return (a(X,Y)*(1-u)+a(X+1,Y)*u)*(1-v)+(a(X,Y+1)*(1-u)+a(X+1,Y+1)*u)*v}};
const memo=new Map();
const flat=d=>{if(memo.has(d))return memo.get(d);const out=[];let cur=null,x=0,y=0;const t=d.match(/[MLQCZE]|-?[\d.]+/g)||[];let i=0;const n=()=>+t[i++];
 const seg=(f,len)=>{const k=Math.max(2,Math.ceil(len/2.5));for(let j=1;j<=k;j++)cur.p.push(f(j/k))},dist=(a,b,c,e)=>Math.hypot(a-c,b-e);
 while(i<t.length){const c=/[A-Z]/.test(t[i])?t[i++]:'L';
  if(c==='M'){x=n();y=n();cur={p:[[x,y]],z:false};out.push(cur)}
  else if(c==='L'){const a=n(),b=n(),X=x,Y=y;seg(s=>[X+(a-X)*s,Y+(b-Y)*s],dist(X,Y,a,b));x=a;y=b}
  else if(c==='Q'){const a=n(),b=n(),e=n(),f=n(),X=x,Y=y;seg(s=>[(1-s)**2*X+2*s*(1-s)*a+s*s*e,(1-s)**2*Y+2*s*(1-s)*b+s*s*f],dist(X,Y,a,b)+dist(a,b,e,f));x=e;y=f}
  else if(c==='C'){const a=n(),b=n(),e=n(),f=n(),g=n(),h=n(),X=x,Y=y;seg(s=>{const q=1-s;return[q**3*X+3*q*q*s*a+3*q*s*s*e+s**3*g,q**3*Y+3*q*q*s*b+3*q*s*s*f+s**3*h]},dist(X,Y,a,b)+dist(a,b,e,f)+dist(e,f,g,h));x=g;y=h}
  else if(c==='Z'){const [a,b]=cur.p[0],X=x,Y=y;if(dist(X,Y,a,b)>1)seg(s=>[X+(a-X)*s,Y+(b-Y)*s],dist(X,Y,a,b));cur.z=true;x=a;y=b}
  else if(c==='E'){const a=n(),b=n(),r=n(),q=n(),k=Math.max(8,Math.ceil((r+q)*1.3));cur={p:Array.from({length:k+1},(_,j)=>{const u=-2+j/k*Math.PI*2;return[a+r*Math.cos(u),b+q*Math.sin(u)]}),z:true};out.push(cur)}}
 memo.set(d,out);return out};
const inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[e,f]=p[j];if(b>y!==f>y&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c};

// how the hand feels: w thickness, warp how far shapes lean, shake how nervous, pass how often a line is gone over
const HANDS={steady:{w:1.75,warp:1.5,shake:.35,pass:1},quick:{w:1.4,warp:2.4,shake:.35,pass:2,over:5},soft:{w:1.6,warp:1.7,shake:.25,pass:1,a:.72},shaky:{w:1.5,warp:1.8,shake:.85,pass:1},heavy:{w:2.9,warp:1.6,shake:.4,pass:1},scratchy:{w:1.45,warp:1.8,shake:.7,pass:3,over:4}};
const INKC='#2f2540';
let grain;const speckle=()=>{if(grain)return grain;grain=document.createElement('canvas');grain.width=grain.height=160;const g=grain.getContext('2d'),r=rng('paper'),d=g.createImageData(160,160);for(let i=0;i<d.data.length;i+=4)d.data[i+3]=r()<.5?r()*70:0;g.putImageData(d,0,0);return grain};

/* parts: [{ink:'path|path', wash:[[colour,path]...], mask:'path', x,y,s,flip, w, few: fewer points, for shading}] from back to front, in a W x H space */
const Sketch=(parts,W,H,{seed='a',hand='steady',bold=1,sky=null}={})=>{
 const h=HANDS[hand]||HANDS.steady,r=rng(seed),fx=field(seed+'x'),fy=field(seed+'y'),ft=field(seed+'t');
 const put=(q,p)=>{let x=(p[0]-50)*(q.flip?-1:1)*(q.s??1)+(q.x??50),y=(p[1]-100)*(q.s??1)+(q.y??100);return[x+fx(x/26,y/26)*h.warp*1.7,y+fy(x/26,y/26)*h.warp*1.7]};
 const masks=parts.map(q=>q.mask?q.mask.split('|').flatMap(d=>flat(d).map(s=>s.p.map(p=>put(q,p)))):[]);
 /* a box around each mask: most points are nowhere near it, and that is quick to see */
 const boxes=masks.map(l=>l.map(m=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of m){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return{m,a,b,c,d}})),hid=(o,x,y)=>x>=o.a&&x<=o.c&&y>=o.b&&y<=o.d&&inside(o.m,x,y);
 const strokes=[];
 parts.forEach((q,i)=>{const over=boxes.slice(i+1).flat();
  for(const d of (q.ink||'').split('|').filter(Boolean))for(const s of flat(d))for(let k=0;k<h.pass;k++){
   if(k&&s.p.length<7)continue;
   const ox=(r()-.5)*(k?2.6:.9),oy=(r()-.5)*(k?2.6:.9),sd=r()*99;let P=(q.few?s.p.filter((_,i)=>!(i%2)||i===s.p.length-1):s.p).map(p=>put(q,p));
   if(s.z){const n=Math.min(3,P.length-1);P=P.concat(P.slice(1,1+n).map((p,j)=>[p[0]+(j+1)*.25,p[1]-(j+1)*.2]))}
   else if(h.over&&P.length>5&&r()<.6){const a=P.at(-1),b=P.at(-3),L=Math.hypot(a[0]-b[0],a[1]-b[1])||1,o=h.over*r();P.push([a[0]+(a[0]-b[0])/L*o,a[1]+(a[1]-b[1])/L*o])}
   P=q.few?P.map(p=>[p[0]+ox,p[1]+oy]):P.map((p,j)=>[p[0]+ox+ft(j*.9+sd,k*3)*h.shake,p[1]+oy+ft(k*3,j*.9+sd)*h.shake]);
   let run=[];const done=()=>{if(run.length>1)strokes.push({p:run,w:h.w*bold*(q.w||1)*(k?.7:1),sd,c:q.c,few:q.few});run=[]};
   for(const p of P){if(over.some(o=>hid(o,p[0],p[1])))done();else run.push(p)}done()}});
 let total=0;for(const s of strokes){s.len=[0];for(let i=1;i<s.p.length;i++)s.len.push(s.len[i-1]+Math.hypot(s.p[i][0]-s.p[i-1][0],s.p[i][1]-s.p[i-1][1]));s.at=total;total+=s.len.at(-1)+6}
 const segs=[];for(const s of strokes){const L=s.len.at(-1);/* a shading stroke goes down in one movement */if(s.few){segs.push([s.at+L,s.p[0],s.p.slice(1),s.w*.85,s.c]);continue}for(let i=1;i<s.p.length;i++){const u=s.len[i]/L,end=Math.min(1,Math.min(s.len[i],L-s.len[i])/7+.42);segs.push([s.at+s.len[i],s.p[i-1],s.p[i],s.w*(.72+.28*end)*end**.4*(1+ft(s.sd,u*L/9)*.42),s.c])}}
 let n=0;
 const ink=(g,upto)=>{g.lineCap='round';g.globalAlpha=h.a||.93;while(n<segs.length&&segs[n][0]<=upto){const[,a,b,w,c]=segs[n++];g.strokeStyle=c||INKC;g.lineWidth=Math.max(.5,w);g.beginPath();g.moveTo(a[0],a[1]);if(b[0].length)for(const p of b)g.lineTo(p[0],p[1]);else g.lineTo(b[0],b[1]);g.stroke()}return n>=segs.length};
 const poly=(g,P)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
 const wet=(g,P,c,k,al=.34)=>{const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length,size=Math.max(...P.map(p=>Math.hypot(p[0]-cx,p[1]-cy))),am=Math.min(2.6,.5+size*.045);
  for(let l=0;l<3;l++){const sd=r()*50;g.globalAlpha=al;g.fillStyle=l===2?mix(c,-.07):c;poly(g,P.map((p,i)=>{const a=Math.atan2(p[1]-cy,p[0]-cx),d=ft(a*2.2+sd+9,l*4+k)*am+ft(i*.55+sd,l)*am*.45;return[p[0]+Math.cos(a)*d+.8,p[1]+Math.sin(a)*d+.9]}));g.fill()}
  g.save();poly(g,P);g.clip();for(let j=0;j<4;j++){const x=cx+(r()-.5)*size*1.7,y=cy+(r()-.5)*size*1.7,q=size*(.35+r()*.6),light=j<2,G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,(light?'#ffffff':mix(c,-.28))+(light?'78':'55'));G.addColorStop(1,(light?'#ffffff':mix(c,-.28))+'00');g.globalAlpha=1;g.fillStyle=G;g.fillRect(x-q,y-q,q*2,q*2)}g.restore();
  g.globalAlpha=al<.2?.1:.3;g.strokeStyle=mix(c,-.3);g.lineWidth=.9;g.lineJoin='round';poly(g,P.map(p=>[p[0]+.8,p[1]+.9]));g.stroke()};
 const blush=(g,P,c)=>{const n=P.length,x=P.reduce((a,p)=>a+p[0],0)/n,y=P.reduce((a,p)=>a+p[1],0)/n,q=Math.max(...P.map(p=>Math.abs(p[0]-x)))*1.5,G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,c+'88');G.addColorStop(.5,c+'4a');G.addColorStop(1,c+'00');g.globalAlpha=1;g.fillStyle=G;g.fillRect(x-q,y-q,q*2,q*2)};
 const wash=g=>{
  if(sky){const P=Array.from({length:46},(_,i)=>{const a=i/46*Math.PI*2,d=.86+ft(Math.cos(a)*1.6+4,Math.sin(a)*1.6+4)*.3;return[W/2+Math.cos(a)*W*.47*d,H*.44+Math.sin(a)*H*.42*d]});g.save();g.globalAlpha=1;wet(g,P,sky,7,.15);g.restore()}
  parts.forEach((q,i)=>{if(masks[i].length){g.save();g.globalCompositeOperation='destination-out';g.globalAlpha=1;for(const m of masks[i]){poly(g,m);g.fill()}g.restore()}
   (q.wash||[]).forEach(([c,d,soft],k)=>{if(c)for(const s of flat(d))(soft?blush:wet)(g,s.p.map(p=>put(q,p)),c,k,q.wa)})});
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.globalAlpha=.55;g.fillStyle=g.createPattern(speckle(),'repeat');g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore()};
 return {W,H,total,ink,wash}};

/* put a sketch on the page: two sheets, colour below and ink on top. mode: 'done' at once, 'wait' for play() */
const mount=(el,sk,w,mode='done')=>{const h=w*sk.H/sk.W,k=Math.min(3,Math.max(2,devicePixelRatio||1)),mk=c=>{const e=document.createElement('canvas');e.className=c;e.width=Math.round(w*k);e.height=Math.round(h*k);const g=e.getContext('2d');g.scale(w*k/sk.W,w*k/sk.W);return[e,g]};
 const [a,ga]=mk('wash'),[b,gb]=mk('pen0');el.style.width=w+'px';el.style.height=h+'px';el.replaceChildren(a,b);el.classList.add('sk');let raf=0;
 const finish=()=>{cancelAnimationFrame(raf);sk.ink(gb,1/0);a.style.opacity=1};
 sk.wash(ga);if(mode==='done'||calm)finish();else a.style.opacity=0;
 return {finish,play:(ms=1300,delay=0)=>{if(calm)return finish();a.style.opacity=0;const t0=performance.now()+delay,step=now=>{const t=(now-t0)/ms;if(t>=0){const e=t<.5?2*t*t:1-(2-2*t)**2/2;if(sk.ink(gb,sk.total*Math.min(1,e))&&t>=1)return}raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);a.animate([{opacity:0},{opacity:1}],{duration:ms*.9,delay:delay+ms*.45,fill:'both',easing:'ease-out'})}}};
return {Sketch,mount,rng,hash,flat,field,HANDS}})();
