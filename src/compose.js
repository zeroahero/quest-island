// From a few words to a picture. draw: "red van, sea" · feel: "windy, quick" · people: drawn from their own look.
const Compose=(()=>{
const WORD={};for(const[k,p]of Object.entries(PIECES)){WORD[k]=k;for(const w of(p.aka||'').split(' '))if(w&&!WORD[w])WORD[w]=k}WORD['glass']='glasses2';WORD['wine']='glasses2';delete WORD.break;
const find=w=>{w=w.toLowerCase();return WORD[w]||(w.endsWith('es')&&WORD[w.slice(0,-2)])||(w.endsWith('s')&&WORD[w.slice(0,-1)])||(w.endsWith('ing')&&(WORD[w.slice(0,-3)]||WORD[w.slice(0,-3)+'e']))||''};
/* words the box doesn't know are simply skipped. The last word that means something wins, so "birthday cake" is a cake */
const pieces=t=>String(t||'').split(/[,;]| and /).map(x=>{const l=x.trim().split(/[^A-Za-z]+/).filter(Boolean),c=l.map(w=>HUE[w.toLowerCase()]).find(Boolean),k=[...l].reverse().map(find).find(k=>k&&!WEATHER.includes(k));return k&&{k,c,two:l.some(w=>/^(two|pair)$/i.test(w)),small:l.some(w=>/^(small|little|tiny)$/i.test(w)),empty:0}}).filter(Boolean).filter((x,i,a)=>a.findIndex(y=>y.k===x.k)===i).slice(0,4);
const mood=t=>{const l=String(t||'').toLowerCase().split(/[^a-z]+/);let w='';for(const x of l){w=WEATHER.find(k=>k===x||(WEATHERWORDS[k]||'').split(' ').includes(x));if(w)break}const hand=l.find(x=>Ink.HANDS[x])||({nervous:'shaky',anxious:'shaky',angry:'scratchy',tense:'scratchy',tender:'soft',gentle:'soft',weighed:'heavy',light:'quick',playful:'quick'})[l.find(x=>/nervous|anxious|angry|tense|tender|gentle|light|playful/.test(x))]||'steady';return{w,hand}};
const paint=(p,c)=>c?p.wash.map(([a,d],i)=>[i===(p.c??0)||i===p.c2?c:a,d]):p.wash;
const one=(k,x,y,s,{c,flip}={})=>({...PIECES[k],c:'',wash:paint(PIECES[k],c),x,y,s,flip});
/* where things go: places behind, one thing in front, the rest to the sides, weather above, people on the ground */
const scene=({draw,feel,who=[],how='',strokes},{W=200,H=130,seed='s',bold=1}={})=>{const r=Ink.rng(seed+'lay'),l=pieces(draw),m=mood(feel),out=[],g=H-7,bg=l.filter(x=>PIECES[x.k].bg),fg=l.filter(x=>!PIECES[x.k].bg&&!PIECES[x.k].up),up=l.filter(x=>PIECES[x.k].up),wide=W/200,u=H/130;
 const people=who.slice(0,2).map((w,i)=>({f:Figure(w,{back:how==='apart'||how==='behind'}),i})),pw=people.length;
 const n0=fg.length;
 if(m.w){const wideW={wind:1.05,fog:1.15,snow:1.05,rainbow:1.3}[m.w],s=wideW?wideW*u*(m.w==='rainbow'?1:.85):(bg.length||fg.length||pw?.62:.95)*PIECES[m.w].k/.7*u,top={sun:18,break:5,cloud:22,rain:8,drizzle:8,storm:4,wind:20,fog:22,snow:10,night:12,rainbow:18}[m.w]||10,busy=fg.length>1||pw;
  const tall=fg.some(f=>PIECES[f.k].k>.75),side=r()<.5?.2:.8;if(m.w==='wind'&&pw)out.push(one('wind',W*.17,H*.62,.5*u),one('wind',W*.86,H*.5,.42*u));else out.push(one(m.w,(wideW?.5:pw===2?.5:pw?.2:busy?(tall?side:.3+r()*.4):side)*W,H*.05+(100-top)*s,s))}
 bg.forEach(b=>out.push({...one(b.k,W/2,g-(fg.length?7:0),u*1.02*Math.max(1,wide),b),mask:''}));
 up.forEach(b=>out.push(one(b.k,W*(.3+r()*.4),H*.62,PIECES[b.k].k*u,b)));
 const n=fg.length,slots=[[.5],[.62,.27],[.5,.2,.8],[.5,.18,.82,.34]][Math.max(0,n-1)]||[],small=n>1?.86:1;
 const px=pw?(n?[.76,.9]:[how==='apart'?.24:how==='close'?.44:.38,how==='apart'?.76:how==='close'?.57:.62]):[];
 const mir=!pw&&r()<.5,order=fg.map((f,i)=>({f,x:(pw?slots[i]*.68:mir?1-slots[i]:slots[i])*W+(r()-.5)*(pw?6:22),big:PIECES[f.k].k*(.9+r()*.2)})).sort((a,b)=>b.big-a.big);
 order.forEach(({f,x},i)=>{const s=PIECES[f.k].k*u*(1.06+r()*.2)*small*(f.small?.7:1),y=g-(order.length>1&&PIECES[f.k].k>.8?4:0)+(PIECES[f.k].k<.6?3:0);out.push(one(f.k,x,y,s,{c:f.c,flip:f.k!=='clock'&&f.k!=='book'&&f.k!=='calendar'&&f.k!=='hospital'&&r()<.42}));if(f.two)out.push(one(f.k,x+34*s+14,y+2,s*.94,{flip:true}))});
 people.forEach(({f,i})=>{const s=f.k*u*1.06*(n?.94:1.12);f.parts.forEach(p=>out.push({...p,mask:p.mask,x:px[i]*W,y:g+2,s,flip:i===1}))});
 if(strokes)out.push(...own(strokes,W/2,g,u*.95));
 if(!bg.length)out.push({ink:`M${W*.07} ${g+1}Q${W*.3} ${g-2+r()*3} ${W*.5} ${g+1}Q${W*.72} ${g+3-r()*3} ${W*.94} ${g}`,wash:[],x:50,y:100,s:1,mask:'',back:1,w:.7});
 const i=out.findIndex(p=>p.back);if(i>0)out.unshift(out.splice(i,1)[0]);
 return Ink.Sketch(out,W,H,{seed,hand:m.hand,bold,sky:m.w?PIECES[m.w].sky:'#efe3cc'})};
/* Claude's own lines: lists of numbers from 0 to 100, nothing else gets through. Joined into smooth curves by our pen */
const safe=l=>(Array.isArray(l)?l:[]).slice(0,10).map(s=>(Array.isArray(s)?s:[]).slice(0,32).map(Number).filter(Number.isFinite).map(n=>Math.max(0,Math.min(100,n)))).map(s=>s.slice(0,s.length-s.length%2)).filter(s=>s.length>=4);
const bend=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1],L=Math.hypot(x,y)*Math.hypot(u,v)||1;return(x*u+y*v)/L<.3?0:1};
const curve=s=>{const p=[];for(let i=0;i<s.length;i+=2)p.push([s[i],s[i+1]]);let d=`M${p[0]}`.replace(',',' ');for(let i=0;i<p.length-1;i++){const L=p.length,loop=L>3&&Math.hypot(p[0][0]-p[L-1][0],p[0][1]-p[L-1][1])<3,a=p[i-1]||(loop?p[L-2]:p[i]),b=p[i],c=p[i+1],e=p[i+2]||(loop?p[1]:c),j=bend(a,b,c)/6,q=bend(b,c,e)/6;d+=`C${b[0]+(c[0]-a[0])*j} ${b[1]+(c[1]-a[1])*j} ${c[0]-(e[0]-b[0])*q} ${c[1]-(e[1]-b[1])*q} ${c[0]} ${c[1]}`}return d.replace(/-?\d+\.\d+(e-\d+)?/g,x=>(+x).toFixed(1))};
const own=(l,x,y,s,c=['#cfe0e4','#f0dcae','#e7c1b4'])=>safe(l).map((t,i)=>{const d=curve(t),n=t.length,closed=Math.hypot(t[0]-t[n-2],t[1]-t[n-1])<7&&n>=8;return{ink:d,wash:closed?[[c[i%3],d+'Z']]:[],mask:'',x,y,s}});
const portrait=(look,seed,bold=1)=>Ink.Sketch(Face(look,seed),160,170,{seed:seed+'p',bold,hand:'steady',sky:'#f0e3c9'});
const solo=(k,seed,hand='steady')=>{const p=PIECES[k];return Ink.Sketch([{...p,c:'',x:60,y:112,s:1}],120,122,{seed,hand})};
return{scene,portrait,solo,own,safe,curve,pieces,mood,find,WORD}})();
