/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{
'use strict';
/* SIM: every rule and number. No page access, seeded chance, plain data: runs alone in Node. */
const GW=7,GH=11,HX=3,HY=5,DT=1/60,NIGHTS=4,YARNS=7;
const K=(x,y)=>y*GW+x,KX=k=>k%GW,KY=k=>k/GW|0,inside=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH,HOME=K(HX,HY);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const N4=[[1,0],[-1,0],[0,1],[0,-1]],N8=[...N4,[1,1],[-1,1],[1,-1],[-1,-1]];
/* families: G green, W water, H home, L light, B wall, T wood, N shiny things */
/* pulled patches: name, yarn, family, loops, what it likes beside it, extras (hp rows, light reach, wall, bell, dry) */
const P={
 home:['The first square',0,'H',1,{},{hp:3}],
 meadow:['Meadow',1,'G',1,{W:1}],pond:['Pond',1,'W',1,{G:1}],pocket:['Pocket',1,'H',1,{H:1}],hedge:['Hedge',1,'B',0,{G:1},{hp:3,wall:1}],
 lamp:['Lamp',1,'L',1,{H:1},{light:1}],button:['Lost button',1,'N',2,{N:1}],sapling:['Sapling',1,'T',1,{T:1,W:1}],sheep:['A very surprised sheep',1,'G',2,{G:1}],
 toadstool:['Toadstool',2,'T',2,{T:1,W:1}],hive:['Beehive',2,'G',1,{G:2}],well:['Well',2,'W',2,{H:2}],bell:['Bell',2,'N',2,{H:1},{bell:1}],stove:['Stove',2,'L',2,{H:1},{light:1,dry:1}],
 reeds:['Reeds',3,'W',2,{W:2}],boat:['Paper boat',3,'W',1,{W:3}],shell:['Shell',3,'N',2,{W:2}],fence:['Picket fence',3,'B',1,{G:2},{hp:4,wall:1}],lanternfish:['Lantern fish',3,'L',2,{W:2},{light:1}],
 vine:['Vine',4,'G',2,{B:2,H:1}],wardrobe:['Wardrobe',4,'H',3,{H:1,N:1}],clock:['Cuckoo clock',4,'H',3,{T:2}],thimble:['Thimble tower',4,'B',2,{B:1},{hp:6,wall:1}],plum:['Plum tree',4,'T',3,{T:1,G:1}],
 sunflower:['Sunflower',5,'G',3,{L:2},{light:1}],windmill:['Windmill',5,'N',3,{G:2}],haystack:['Haystack',5,'G',3,{G:1,N:2}],beacon:['Beacon',5,'L',3,{B:2},{light:2}],bridge:['Bridge',5,'W',2,{W:2,H:2}],
 moonflower:['Moonflower',6,'G',4,{L:2}],star:['Fallen star',6,'L',5,{N:1},{light:2}],telescope:['Telescope',6,'H',4,{L:2}],cloud:['Tame cloud',6,'W',4,{G:2},{dry:1}],
 snowfield:['Snowfield',7,'G',5,{G:1,T:1}],ice:['Ice pond',7,'W',5,{L:2}],needletree:['Needle tree',7,'T',6,{T:2}],eiderdown:['Eiderdown',7,'H',6,{H:2,L:1}],
};
const PULLED=Object.keys(P).filter(k=>k!=='home');
/* made patches: what comes of putting things beside each other. a: becomes this, n: needs these beside it, sq: four in a square */
const M={
 house:['House',1,'H',4,{G:1,W:1},{hp:2,light:1},{sq:'pocket'}],
 gate:['Gatelight',1,'L',3,{H:1,B:1},{hp:2,light:2},{a:'lamp',n:[['hedge',1]]}],
 lilypond:['Lily pond',1,'W',4,{G:1},{},{a:'pond',n:[['G',2]]}],
 orchard:['Orchard',1,'T',4,{T:1,W:1},{},{a:'sapling',n:[['sapling',2]]}],
 lake:['Lake with an island',1,'W',4,{W:1,G:1},{hp:1},{sq:'pond'}],
 maze:['Hedge maze',1,'B',4,{G:1},{hp:5,wall:1},{sq:'hedge'}],
 fair:['Flower fair',1,'G',4,{W:1,N:1},{},{sq:'meadow'}],
 buttontree:['Button tree',1,'N',6,{N:1},{},{a:'button',n:[['button',2]]}],
 honey:['Honey farm',2,'G',5,{G:1},{},{a:'hive',n:[['G',2]]}],
 toadhall:['Toad Hall Annexe',2,'T',6,{W:1},{},{a:'toadstool',n:[['W',1],['T',1]]}],
 wishing:['Wishing well',2,'W',7,{H:1},{},{a:'well',n:[['N',1]]}],
 bakery:['Bakery',2,'L',6,{H:2},{light:2,dry:1},{a:'stove',n:[['H',2]]}],
 belltower:['Bell tower',2,'N',6,{H:1},{hp:3,bell:2},{a:'bell',n:[['B',1]]}],
 harbour:['Harbour',3,'W',8,{W:1},{},{a:'boat',n:[['W',2]]}],
 lighthouse:['Lighthouse',3,'L',7,{W:1},{light:3,hp:2},{a:'lanternfish',n:[['W',2]]}],
 grotto:['Shell grotto',3,'N',8,{W:1},{hp:2},{a:'shell',n:[['W',1],['B',1]]}],
 cellar:['Cider cellar',4,'G',9,{H:1},{},{a:'vine',n:[['H',1],['T',1]]}],
 theatre:['Wardrobe theatre',4,'H',10,{L:1},{},{a:'wardrobe',n:[['L',1],['N',1]]}],
 clocktower:['Clock tower',4,'H',10,{B:1},{hp:3,bell:1},{a:'clock',n:[['B',1]]}],
 castle:['Thimble castle',4,'B',10,{B:1},{hp:8,wall:1},{a:'thimble',n:[['B',2]]}],
 mill:['Flour mill',5,'N',12,{G:1},{},{a:'windmill',n:[['haystack',1]]}],
 suntemple:['Temple of the sun',5,'G',12,{L:1},{light:3},{a:'sunflower',n:[['L',2]]}],
 observatory:['Observatory',6,'H',15,{L:1},{},{a:'telescope',n:[['star',1]]}],
 raingarden:['Rain garden',6,'W',14,{G:1},{dry:1},{a:'cloud',n:[['G',2]]}],
 palace:['Winter palace',7,'W',20,{H:1,L:1},{light:3,hp:4},{a:'ice',n:[['eiderdown',1],['L',1]]}],
};
const MADE=Object.keys(M),ALL={...P,...M};
const nameOf=i=>ALL[i][0],famOf=i=>ALL[i][2],ext=(i,k)=>ALL[i][5]?.[k]||0;
const YARN=[null,{n:'Moss'},{n:'Rust'},{n:'Sea'},{n:'Plum'},{n:'Straw'},{n:'Midnight'},{n:'White'}];
/* who comes to live here. when: what they are waiting for. help: what they do at night */
const count=(S,f)=>S.c.reduce((n,c)=>n+(c&&(f(c))?1:0),0),fams=(S,f)=>count(S,c=>famOf(c.i)===f);
const CR={
 sheep:{n:'Sheep',w:['sheep',1],ok:S=>count(S,c=>c.i==='sheep'||c.o==='sheep')>0,help:'earn',ev:0},
 frog:{n:'Frog',w:['W',3],ok:S=>fams(S,'W')>=3,help:'eat',ev:6.5},
 firefly:{n:'Firefly',w:['L',3],ok:S=>fams(S,'L')>=3,help:'light',ev:0},
 hedgehog:{n:'Hedgehog',w:['B',4],ok:S=>fams(S,'B')>=4,help:'mend',ev:4},
 mouse:{n:'Mouse',y:2,w:['H',6],ok:S=>S.y>=2&&fams(S,'H')>=6,help:'tease',ev:0},
 bee:{n:'Bee',w:['honey',1],ok:S=>count(S,c=>c.i==='honey')>0,help:'earn',ev:0},
 owl:{n:'Owl',y:3,w:['T',5],ok:S=>S.y>=3&&fams(S,'T')>=5,help:'eat',ev:5},
 snail:{n:'Snail',y:4,w:['W',7],ok:S=>S.y>=4&&fams(S,'W')>=7,help:'dry',ev:3},
 fox:{n:'Fox',y:5,w:['N',6],ok:S=>S.y>=5&&fams(S,'N')>=6,help:'chase',ev:4},
 hare:{n:'Hare',y:6,w:['G',10],ok:S=>S.y>=6&&fams(S,'G')>=10,help:'mend',ev:2.6},
};
const TOOLS={
 hook:{n:'Crochet hook',d:'One tap shakes everything close by',c:[40,500,3200]},
 darner:{n:'Darning egg',d:'Each mending tap mends more rows',c:[60,600]},
 tape:{n:'Tape measure',d:'One more patch to choose from',c:[90]},
 thimble:{n:'Thimble',d:'Every patch gets one more row',c:[140,900,4200]},
 cushion:{n:'Pincushion',d:'Pin one patch down for later',c:[200]},
 beads:{n:'Glass beads',d:'One more pull each day',c:[320,2600]},
 threader:{n:'Needle threader',d:'Holding a thread works faster',c:[260,1500]},
 bobbin:{n:'Big bobbin',d:'Mornings give a fifth more',c:[400,1900,5200]},
 wick:{n:'Long wick',d:'All light reaches further',c:[750,3800]},
};
const TOOLK=Object.keys(TOOLS);
/* big visitors, one at the end of every yarn */
const VIS=[null,{k:'aunt',n:'Auntie Moth',need:6,len:58},{k:'unpick',n:'The Unpicker',need:8,len:58},{k:'cat',n:'The Cat',need:8,len:58},{k:'whale',n:'The Washday Whale',need:17,len:58},{k:'magpie',n:'The Magpie',need:11,len:58},{k:'snips',n:'Mister Snips',need:8,len:58},{k:'cold',n:'The Long Cold',need:58,len:58}];
/* other rules for the next squares */
const PAT=[{n:'Plain stitch',d:'The first one'},{n:'Moss stitch',d:'Corners count as beside'},{n:'Lace',d:'Open edges pay, patches are thinner'},{n:'Cable',d:'Two patches from every pull, fewer pulls'}];

const rnd=S=>{let a=S.r=S.r+0x6D2B79F5|0,t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(S,a)=>a[rnd(S)*a.length|0],ev=(S,k,x,y,v,w)=>{S.ev.push({k,x,y,v,w})};
const tool=(S,k)=>S.tools[k]||0;
const newWorld=(seed=1,pat=0,keep={})=>{const S={v:1,r:seed|0,pat,y:1,n:1,night:0,ph:'day',c:Array(GW*GH).fill(null),loops:0,total:0,q:[],hand:null,pin:null,since:{},seen:[],gold:0,free:0,pulls:0,sewn:0,lost:0,perfect:0,fails:0,
  book:keep.book||[],tools:keep.tools||{},folk:[],wish:null,p:{x:HX,y:HY,tx:HX,ty:HY},plan:null,foes:[],V:null,t:0,len:0,hold:null,ev:[],done:0,id:1,time:0,story:0};
 S.c[HOME]={i:'home',l:1,h:6};S.left=dayPulls(S);while(S.q.length<4)S.q.push(draw(S));return S};
const dayPulls=S=>6+tool(S,'beads')-(S.pat===3?2:0);
const choices=S=>S.pat===3?2+Math.min(1,tool(S,'tape')):Math.min(3,(S.night===0?1:2)+tool(S,'tape'));

/* ---- What is in the ball ---- */
const FIRST=['meadow','pond','lamp','sheep','hedge','pocket','button'];
const weights=S=>PULLED.filter(k=>P[k][1]<=S.y&&!(k==='sheep'&&(S.folk.some(f=>f.id==='sheep')||[...S.q,...S.hand?.o||[],S.pin].some(q=>q?.i==='sheep')))).map(k=>[k,P[k][1]===S.y?3:P[k][1]===S.y-1?2:P[k][1]===1?1.4:1.2]);
/* nothing needed stays away for long: each family within ten, each new patch of this yarn soon. The odds shown are these, the real ones for the next */
const pool=S=>{const fresh=PULLED.filter(k=>P[k][1]===S.y&&!S.seen.includes(k)),w=weights(S),due=['L','B','W','G','H'].filter(f=>(S.since[f]||0)>=9).sort((a,b)=>S.since[b]-S.since[a])[0];
 return due?w.filter(x=>famOf(x[0])===due):fresh.length&&(S.since.new||0)>=4?w.filter(x=>fresh.includes(x[0])):w};
const odds=S=>{const w=pool(S),t=w.reduce((n,x)=>n+x[1],0);return w.map(([k,x])=>[k,x/t])};
const draw=S=>{let i=null;const n=S.pulls;
 if(!S.pat&&n<FIRST.length)i=FIRST[n];
 else{const w=pool(S);
  let t=rnd(S)*w.reduce((n,x)=>n+x[1],0);for(const x of w){t-=x[1];if(t<=0){i=x[0];break}}i??=w[w.length-1][0]}
 S.pulls++;for(const f of 'GWHLBTN')S.since[f]=famOf(i)===f?0:(S.since[f]||0)+1;
 if(!S.seen.includes(i)){S.seen.push(i);S.since.new=0}else S.since.new=(S.since.new||0)+1;
 const g=n>=FIRST.length&&(rnd(S)<1/14||S.gold>=17)?1:0;S.gold=g?0:S.gold+1;return {i,g}};

/* ---- What a place is worth ---- */
const nb=S=>S.pat===1?N8:N4;
const at=(S,x,y)=>inside(x,y)?S.c[K(x,y)]:null;
const maxH=(S,c)=>Math.max(1,3+(c.l-1)*2+ext(c.i,'hp')+(c.g?2:0)+tool(S,'thimble')-(S.pat===2?1:0));
const val=(S,k)=>{const c=S.c[k];if(!c)return 0;const p=ALL[c.i],x=KX(k),y=KY(k);let v=p[3];for(const [a,b] of nb(S)){const q=at(S,x+a,y+b);if(q)v+=p[4][famOf(q.i)]||0;else if(S.pat===2&&inside(x+a,y+b))v+=1}
 return Math.round(v*(1+.6*(c.l-1)))+(c.g?3:0)};
const around=(S,k)=>{let v=val(S,k);for(const [a,b] of nb(S)){const x=KX(k)+a,y=KY(k)+b;if(inside(x,y))v+=val(S,K(x,y))}return v};
const fits=(q,want)=>q&&(want.length===1?famOf(q.i)===want:q.i===want);
/* does something come of it? k is where a patch was just put */
const makes=(S,k)=>{const x=KX(k),y=KY(k),c=S.c[k];if(!c)return null;
 for(const m of MADE){const r=M[m][6];if(!r.sq||c.i!==r.sq)continue;for(const [a,b] of [[0,0],[-1,0],[0,-1],[-1,-1]]){const q=[[0,0],[1,0],[0,1],[1,1]].map(([u,v])=>[x+a+u,y+b+v]);if(q.every(([u,v])=>at(S,u,v)?.i===r.sq))return {m,k,sq:q.map(([u,v])=>K(u,v))}}}
 for(const [a,b] of [[0,0],...nb(S)]){const u=x+a,v=y+b,q=at(S,u,v);if(!q||q.o)continue;for(const m of MADE){const r=M[m][6];if(r.a!==q.i)continue;const near=nb(S).map(([a,b])=>at(S,u+a,v+b)).filter(Boolean);if(r.n.every(([w,n])=>near.filter(z=>fits(z,w)).length>=n))return {m,k:K(u,v)}}}
 return null};
const slots=S=>{const o=[];for(let k=0;k<S.c.length;k++){if(S.c[k])continue;const x=KX(k),y=KY(k);if(N4.some(([a,b])=>at(S,x+a,y+b)))o.push(k)}return o};
const canUp=(S,it,k)=>{const c=S.c[k];return !!c&&c.i!=='home'&&c.l<3&&famOf(c.i)===famOf(it.i)};
/* newer wool can go over older, if the place gets better by it. What was made of patches only gives way to much newer wool */
const canCover=(S,it,k)=>{const c=S.c[k];return !!c&&c.i!=='home'&&famOf(c.i)!==famOf(it.i)&&P[it.i][1]>=ALL[c.i][1]+(c.o?3:1)};
/* loops this patch would add there, and what would come of it */
const worth=(S,it,k)=>{const c=S.c[k];if(c){if(canUp(S,it,k)){const a=val(S,k);c.l++;const b=val(S,k);c.l--;return {v:Math.max(1,b-a),up:1}}
  if(!canCover(S,it,k))return null;const a=around(S,k);S.c[k]={i:it.i,l:c.l,h:1,g:it.g||c.g};const v=around(S,k)-a,m=makes(S,k);S.c[k]=c;return v>0?{v,m:m&&m.m,over:1}:null}
 if(!N4.some(([a,b])=>at(S,KX(k)+a,KY(k)+b)))return null;
 const a=around(S,k);S.c[k]={i:it.i,l:1,h:1,g:it.g};const v=around(S,k)-a,m=makes(S,k);S.c[k]=null;return {v:Math.max(1,v),m:m&&m.m}};
const gain=(S,n)=>{S.loops+=n;S.total+=n};

/* ---- The day ---- */
const pull=S=>{if(S.ph!=='day'||S.hand||S.left<=0)return false;const n=choices(S),o=S.q.splice(0,n);/* in Cable two of them are sewn on */S.hand={o,s:0,n:S.pat===3?2:1};while(S.q.length<4)S.q.push(draw(S));
 /* now and then one comes along for free */
 S.free++;const f=S.night>0&&(rnd(S)<.09||S.free>=15);if(f)S.free=0;else S.left--;ev(S,'pull',0,0,o.length,f);return true};
const choose=(S,i)=>{if(!S.hand)return false;if(i==='pin'){if(!S.pin)return false;S.hand.s='pin';return true}if(!S.hand.o[i])return false;S.hand.s=i;return true};
const held=S=>!S.hand?null:S.hand.s==='pin'?S.pin:S.hand.o[S.hand.s];
const pinIt=S=>{if(!S.hand||!tool(S,'cushion'))return false;if(S.pin)return choose(S,'pin');S.pin=S.hand.o.splice(S.hand.s,1)[0];S.hand.s=0;ev(S,'pin');if(!S.hand.o.length)endHand(S);return true};
const endHand=S=>{S.hand=null;if(!S.plan&&S.left<=2)plan(S);if(S.left<=0)S.ph='dusk'};
const tuck=S=>{if(!S.hand)return false;const n=S.hand.s==='pin'?0:1+S.y;gain(S,n);ev(S,'tuck',0,0,n);if(S.hand.s==='pin'){S.pin=null;S.hand.s=0}else endHand(S);return true};
const place=(S,k)=>{const it=held(S);if(!it||S.ph!=='day')return false;const w=worth(S,it,k);if(!w)return false;const x=KX(k),y=KY(k);
 if(w.up){const c=S.c[k];c.l++;if(it.g)c.g=1;c.h=maxH(S,c);ev(S,'up',x,y,w.v,c.l)}
 else{const b=S.c[k];if(b)apart(S,k);const c=S.c[k]={i:it.i,l:b?b.l:1,h:1,g:it.g||b&&b.g||0};c.h=maxH(S,c);S.sewn++;ev(S,'sew',x,y,w.v,it.g)}
 gain(S,w.v);if(S.hand.s==='pin'){S.pin=null}
 if(!w.up)for(let n=0;n<4;n++){const m=makes(S,k);if(!m)break;make(S,m)}
 if(it.i==='sheep')settle(S,'sheep',k);
 grant(S,k,it);S.p.tx=x;S.p.ty=y;
 const h=S.hand;if(h.s==='pin'){if(h.o.length)h.s=0;else endHand(S)}else{h.o.splice(h.s,1);h.s=0;h.n=(h.n||1)-1;if(h.n<=0||!h.o.length)endHand(S)}return true};
const make=(S,m)=>{const first=!S.book.includes(m.m);if(first)S.book.push(m.m);const ks=m.sq||[m.k];for(const k of ks){const c=S.c[k];c.o=c.i;c.i=m.m;c.h=maxH(S,c);if(m.sq)c.q=Math.min(...ks);else delete c.q}
 const b=first?8+10*M[m.m][1]:3*M[m.m][1];gain(S,b);const s=m.sq?.5:0,k=m.sq?Math.min(...ks):m.k;ev(S,'made',KX(k)+s,KY(k)+s,b,{m:m.m,first})};
/* wishes: somebody would like something beside them */
const settle=(S,id,k)=>{if(S.folk.some(f=>f.id===id))return;S.folk.push({id,k,t:2});ev(S,'folk',KX(k),KY(k),0,id)};
const newWish=S=>{if(S.wish||!S.folk.length)return;const free=S.folk.filter(f=>N4.some(([a,b])=>{const x=KX(f.k)+a,y=KY(f.k)+b;return inside(x,y)&&(!S.c[K(x,y)]||S.y>2&&!S.c[K(x,y)].o)}));const f=free.length&&pick(S,free);if(!f)return;const have=['G','W','H','L','T','N'].filter(q=>q!==famOf(S.c[f.k]?.i||'home'));S.wish={id:f.id,k:f.k,f:pick(S,have)};ev(S,'wish',KX(f.k),KY(f.k))};
const grant=(S,k,it)=>{const w=S.wish;if(!w||famOf(it.i)!==w.f||Math.abs(KX(k)-KX(w.k))+Math.abs(KY(k)-KY(w.k))!==1)return;S.wish=null;
 const r=rnd(S),c=S.c[w.k];let g;if(r<.5||!c){g='loops';const n=Math.round((12+rnd(S)*14)*S.y);gain(S,n);ev(S,'gift',KX(w.k),KY(w.k),n,g)}
 else if(r<.8){g='gold';c.g=1;c.h=maxH(S,c);ev(S,'gift',KX(w.k),KY(w.k),0,g)}else{g='pulls';S.left+=2;ev(S,'gift',KX(w.k),KY(w.k),2,g)}};
const buy=(S,k)=>{const n=tool(S,k),c=TOOLS[k].c[n];if(c===undefined||S.loops<c)return false;S.loops-=c;S.tools[k]=n+1;if(k==='beads'&&S.ph==='day')S.left++;if(k==='thimble')for(const c of S.c)if(c)c.h++;ev(S,'tool',0,0,0,k);return true};

/* ---- The night ---- */
const edges=S=>{let n=0;for(let k=0;k<S.c.length;k++)if(S.c[k])for(const [a,b] of N4)if(!at(S,KX(k)+a,KY(k)+b))n++;return n};
const rim=S=>S.c.map((c,k)=>c&&N4.some(([a,b])=>!at(S,KX(k)+a,KY(k)+b))?k:-1).filter(k=>k>=0);
const lowest=(S,x)=>{for(let y=GH-1;y>=0;y--)if(S.c[K(x,y)])return K(x,y);return -1};
const plan=S=>{const n=S.night+1,E=edges(S),big=S.n===NIGHTS,vi=S.stay?1+(S.night/4|0)%7:S.y,V=big?VIS[vi]:null,len=V?V.len:n===1?24:Math.min(48,38+n),o=[],soft=V?.4:1,size=count(S,()=>1),many=v=>Math.round(v*soft*(.4+E/50+size/110));
 const when=(i,m)=>(n===1?.3:1.4)+(len-11)*(i+.2+rnd(S)*.6)/m,sides=n===1?[1]:n<4?[pick(S,[0,1]),2]:[0,1,2];
 let m=n===1?2:Math.max(2,many(2.6+n*1.35));for(let i=0;i<m;i++)o.push({k:'moth',t:when(i,m),s:pick(S,sides),h:n>5&&rnd(S)<Math.min(.5,(n-5)*.035)?(n>16&&rnd(S)<.3?3:2):1});
 const add=(k,m,f)=>{for(let i=0;i<m;i++)o.push({k,t:when(i,m),...f()})},r=rim(S),cols=[...Array(GW).keys()].filter(x=>lowest(S,x)>=0);
 if(n>=3)add('thread',Math.max(1,many(1+n*.16)),()=>({c:pick(S,r)}));
 if(S.y>=2)add('paw',Math.max(1,many(1.2+(n-4)*.17)),()=>({x:pick(S,cols)}));
 if(S.y>=4)add('drop',many(2.5+(n-12)*.25),()=>({}));
 if(S.y>=5)add('burr',many(2+(n-16)*.25),()=>({s:pick(S,[0,1])}));
 if(S.y>=6)add('gust',big?1:2,()=>({s:pick(S,[0,1])}));
 if(S.y>=7)add('frost',many(3),()=>({c:pick(S,r)}));
 S.plan={o:o.sort((a,b)=>a.t-b.t),len,V:V&&V.k,vi}};
const dusk=S=>{if(S.ph!=='dusk')return false;if(!S.plan)plan(S);S.ph='night';S.t=0;S.len=S.plan.len;S.foes=[];S.had=count(S,()=>1);S.fell=0;S.shook=0;S.bell=0;S.warm={};S.over=0;S.hold=null;const V=S.plan.V&&VIS[S.plan.vi];
 S.V=V?{k:V.k,got:0,need:V.k==='cold'?V.need:Math.ceil(V.need*Math.max(.4,1-.2*(S.tries||0))),x:S.p.x,y:-3,tx:S.p.x,ty:S.p.y,t:0,st:'come',c:-1,lx:-9,ly:-9}:null;ev(S,'night',0,0,S.night+1,S.plan.V);return true};
const lights=S=>{const o=[],w=tool(S,'wick');for(let k=0;k<S.c.length;k++){const c=S.c[k];if(c&&ext(c.i,'light')&&!c.fz&&(c.q===undefined||c.q===k))o.push({x:KX(k),y:KY(k),r:ext(c.i,'light')+.6+w,cap:1+ext(c.i,'light')+(c.l>1?1:0),id:k})}for(const f of S.folk)if(f.id==='firefly')o.push({x:KX(f.k),y:KY(f.k),r:1.6+w,cap:2,id:-2});return o};
const apart=(S,k)=>{const q=S.c[k].q;if(q!==undefined)for(const j of [q,q+1,q+GW,q+GW+1]){const z=S.c[j];if(z&&z.q===q&&j!==k){z.i=z.o;delete z.o;delete z.q;z.h=Math.min(z.h,maxH(S,z))}}};
const lose=(S,k)=>{const c=S.c[k],v=Math.max(1,val(S,k));apart(S,k);
 S.c[k]=null;S.lost++;S.fell++;gain(S,v);ev(S,'lost',KX(k),KY(k),v,c.i);for(const f of S.folk)if(f.k===k){f.k=near(S,k);if(S.wish?.id===f.id)S.wish.k=f.k}if(K(S.p.tx,S.p.ty)===k){const j=near(S,k);S.p.tx=KX(j);S.p.ty=KY(j)}};
const near=(S,k)=>{let b=HOME,d=99;for(let j=0;j<S.c.length;j++)if(S.c[j]&&j!==k){const e=dist(KX(j),KY(j),KX(k),KY(k));if(e<d){d=e;b=j}}return b};
const hurt=(S,k,n)=>{const c=S.c[k];if(!c)return;c.h-=n;ev(S,'hurt',KX(k),KY(k),n);if(c.h<=0){if(k===HOME)c.h=1;else lose(S,k)}};
/* where a moth from this side comes down. A hedge beside the place takes it instead */
const aim=(S,s)=>{const o=[];if(s===2)for(let x=0;x<GW;x++){for(let y=0;y<GH;y++)if(S.c[K(x,y)]){o.push(K(x,y));break}}else for(let y=0;y<GH;y++){for(let i=0;i<GW;i++){const x=s?GW-1-i:i;if(S.c[K(x,y)]){o.push(K(x,y));break}}}
 const k=pick(S,o);if(ext(S.c[k].i,'wall'))return k;for(const [a,b] of N4){const q=at(S,KX(k)+a,KY(k)+b);if(q&&ext(q.i,'wall')&&q.h>1)return K(KX(k)+a,KY(k)+b)}return k};
const spawn=(S,o)=>{const f={id:S.id++,k:o.k,t:0,st:'come',h:o.h||1};
 if(o.k==='moth'){f.s=o.s;f.x=o.s===2?rnd(S)*GW:o.s?GW+2.5:-3.5;f.y=o.s===2?-3.5:rnd(S)*GH-1;f.c=aim(S,o.s);f.ate=0;f.m=f.h}
 else if(o.k==='thread'){f.c=S.c[o.c]&&rim(S).includes(o.c)?o.c:pick(S,rim(S));f.p=0;f.n=0}
 else if(o.k==='paw'){f.c=lowest(S,o.x);if(f.c<0)f.c=lowest(S,HX);f.h=3;f.m=3}
 else if(o.k==='drop'){const a=S.c.map((c,k)=>c?k:-1).filter(k=>k>=0);f.c=pick(S,a);f.p=0}
 else if(o.k==='burr'){const y=pick(S,[...Array(GH).keys()].filter(y=>[...Array(GW).keys()].some(x=>S.c[K(x,y)])));f.y=y;f.s=o.s;f.x=o.s?GW+1:-2;f.h=2;f.m=2;f.last=-1}
 else if(o.k==='gust'){f.s=o.s}
 else if(o.k==='frost'){const c=S.c[o.c];if(c&&!c.fz)c.fz=.01;return}
 if(f.c>=0&&f.x===undefined){f.x=KX(f.c);f.y=KY(f.c)}S.foes.push(f);ev(S,'come',f.x,f.y,0,f.k)};
const leave=(S,f)=>{f.st='off';f.t=0};
const shake=(S,f)=>{f.h--;S.shook++;ev(S,f.h>0?'tapfoe':'shoo',f.x,f.y,f.h,f.k);if(f.h<=0)leave(S,f)};
/* a tap on somebody unwelcome */
const tapFoe=(S,id)=>{const f=S.foes.find(f=>f.id===id&&f.st!=='off');if(!f)return false;if(f.k==='thread'||f.k==='gust')return false;
 if(f.k==='bubble'){S.V&&(S.V.got++);S.shook++;ev(S,'shoo',f.x,f.y,0,'bubble');leave(S,f);return true}
 if(f.k==='drop')return false;shake(S,f);const r=tool(S,'hook')*1.1;if(r)for(const g of S.foes)if(g!==f&&g.st!=='off'&&(g.k==='moth'||g.k==='burr'||g.k==='bubble')&&dist(g.x,g.y,f.x,f.y)<=r){if(g.k==='bubble'){S.V&&S.V.got++;leave(S,g)}else shake(S,g)}return true};
/* a tap on the visitor itself */
const tapV=S=>{const V=S.V;if(!V||V.k!=='snips')return false;if(V.st==='open'){V.got++;V.st='jam';V.t=0;ev(S,'vgot',V.x,V.y,V.got,V.k);return true}ev(S,'clack',V.x,V.y);return false};
/* a tap on a place: go there, mend it, ring it, warm it. Off the edge (k<0): throw some wool */
const tapAt=(S,x,y)=>{const k=inside(Math.round(x),Math.round(y))?K(Math.round(x),Math.round(y)):-1,c=k>=0?S.c[k]:null,V=S.V;
 if(V?.k==='cat'&&!c){if(V.cool>0)return false;V.cool=.7;const far=Math.abs(x-V.lx)>=2.5;ev(S,'throw',x,y,0,far);if(far&&V.st==='look'){V.got++;V.lx=x;V.st='chase';V.t=0;V.x=x;V.y=y;ev(S,'vgot',x,y,V.got,V.k)}return true}
 if(!c)return false;
 if(V?.k==='magpie'&&V.st==='glint'&&V.c===k){V.got++;V.st='sulk';V.t=0;ev(S,'vgot',x,y,V.got,V.k);S.p.tx=KX(k);S.p.ty=KY(k);return true}
 S.p.tx=KX(k);S.p.ty=KY(k);if(V?.k==='aunt'){V.tx=KX(k);V.ty=KY(k);V.led=1}
 if(c.fz){c.fz=0;S.warm[k]=6;S.shook++;ev(S,'thaw',KX(k),KY(k));for(const [a,b] of N4){const q=at(S,KX(k)+a,KY(k)+b);if(q&&q.fz&&q.fz<.6)q.fz=0}return true}
 if(ext(c.i,'bell')&&S.bell<=0){S.bell=9;const r=1.6+ext(c.i,'bell');let n=0;for(const f of S.foes)if(f.st!=='off'&&(f.k==='moth'||f.k==='burr'||f.k==='paw')&&dist(f.x,f.y,KX(k),KY(k))<=r){f.h=1;shake(S,f);n++}ev(S,'ring',KX(k),KY(k),r,n);return true}
 const m=maxH(S,c),cost=S.y;if(c.h<m&&S.loops>=cost&&!S.foes.some(f=>f.c===k&&f.st==='eat')){S.loops-=cost;c.h=Math.min(m,c.h+1+tool(S,'darner'));ev(S,'mend',KX(k),KY(k),c.h>=m?1:0);return true}
 ev(S,'step',KX(k),KY(k));return true};
const step=(S,dt=DT)=>{S.time+=dt;const p=S.p,d=dist(p.x,p.y,p.tx,p.ty),v=3.4*dt;if(d>v){p.x+=(p.tx-p.x)/d*v;p.y+=(p.ty-p.y)/d*v;p.go=1}else{p.x=p.tx;p.y=p.ty;p.go=0}
 if(S.ph!=='night')return;S.t+=dt;S.bell-=dt;const sp=1+tool(S,'threader')*.5,H=S.hold;for(const k in S.warm)if((S.warm[k]-=dt)<=0)delete S.warm[k];
 while(S.plan.o.length&&S.plan.o[0].t<=S.t&&!S.over)spawn(S,S.plan.o.shift());
 const Ls=lights(S);for(const L of Ls)L.n=S.foes.filter(f=>f.st==='lure'&&f.L===L.id).length;
 for(const f of S.foes){f.t+=dt;if(f.st==='off')continue;
  if(f.k==='moth'){
   if(f.st==='come'){if(!S.c[f.c])f.c=near(S,f.c);const X=KX(f.c),Y=KY(f.c),e=dist(f.x,f.y,X,Y),w=(1.25+S.night*.034)*dt;const L=Ls.find(L=>L.n<L.cap&&dist(f.x,f.y,L.x,L.y)<=L.r);
     if(L){f.st='lure';f.t=0;f.L=L.id;f.lx=L.x;f.ly=L.y;L.n++;ev(S,'lure',L.x,L.y)}
     else if(e<=w){f.x=X;f.y=Y;f.st='eat';f.t=0}else{f.x+=(X-f.x)/e*w;f.y+=(Y-f.y)/e*w}}
   else if(f.st==='lure'){const a=f.t*2.6+f.id;f.x=lerp(f.x,f.lx+Math.cos(a)*.55,.1);f.y=lerp(f.y,f.ly+Math.sin(a)*.4-.3,.1);if(f.t>5)leave(S,f)}
   else if(f.st==='eat'){if(!S.c[f.c]){f.st='come';continue}if(Math.round(p.x)===KX(f.c)&&Math.round(p.y)===KY(f.c)&&f.t>1.1){shake(S,f);f.t=0;continue}if(f.t>Math.max(1.15,2-S.night*.03)){f.t=0;f.ate++;hurt(S,f.c,1);if(f.ate>7)leave(S,f)}}}
  else if(f.k==='thread'){if(!S.c[f.c]){if(f.n++>=2){leave(S,f);continue}const n=N4.map(([a,b])=>[f.x+a,f.y+b]).filter(([x,y])=>at(S,x,y));if(!n.length){leave(S,f);continue}const q=pick(S,n);f.c=K(q[0],q[1]);f.x=q[0];f.y=q[1];f.t=0;f.p=0}
   if(H&&dist(H.x,H.y,f.x,f.y)<=1){f.p+=dt*sp/.8;f.t=Math.min(f.t,1.6);if(f.p>=1){S.shook++;ev(S,'tight',f.x,f.y);leave(S,f);S.c[f.c].h=Math.min(maxH(S,S.c[f.c]),S.c[f.c].h+1)}}else{f.p=Math.max(0,f.p-dt);if(f.t>3.4){f.t=1.5;hurt(S,f.c,1)}}}
  else if(f.k==='paw'){const lazy=S.folk.some(q=>q.id==='mouse')?1.6:1;if(!S.c[f.c]){leave(S,f);continue}if(f.st==='come'&&f.t>2.4*lazy){f.st='eat';f.t=0;f.n=0;ev(S,'pawup',f.x,f.y)}else if(f.st==='eat'&&f.t>1.25){f.t=0;f.n++;hurt(S,f.c,1);ev(S,'pat',f.x,f.y);if(f.n>=4)leave(S,f)}}
  else if(f.k==='drop'){if(f.st==='come'){if(f.t>1.1){f.st='eat';f.t=0;ev(S,'splash',f.x,f.y)}continue}if(!S.c[f.c]){leave(S,f);continue}if(H&&dist(H.x,H.y,f.x,f.y)<=1){f.p+=dt*sp/.65;if(f.p>=1){S.shook++;ev(S,'wrung',f.x,f.y);leave(S,f)}}
    else if(S.c.some((c,k)=>c&&ext(c.i,'dry')&&dist(KX(k),KY(k),f.x,f.y)<=1.5)){f.p+=dt*.45;if(f.p>=1){ev(S,'dry',f.x,f.y);leave(S,f)}}else if(f.t>4.2){hurt(S,f.c,2);leave(S,f)}}
  else if(f.k==='burr'){f.x+=(f.s?-1:1)*dt*.95;const x=Math.round(f.x),k=inside(x,f.y)?K(x,f.y):-1;if(k>=0&&S.c[k]&&k!==f.last){f.last=k;if(ext(S.c[k].i,'wall')){hurt(S,k,1);ev(S,'block',x,f.y);leave(S,f)}else hurt(S,k,1)}if(f.x<-2.5||f.x>GW+1.5)leave(S,f)}
  else if(f.k==='gust'){if(f.st==='come'&&f.t>2.2){f.st='eat';f.t=0;f.b=0;ev(S,'blow',0,0,0,f.s)}else if(f.st==='eat'){if(!H)f.b+=dt;if(f.b>1){f.b=0;for(let y=0;y<GH;y++)for(let i=0;i<GW;i++){const x=f.s?GW-1-i:i,c=at(S,x,y);if(c){if(!ext(c.i,'wall')&&rnd(S)<.6)hurt(S,K(x,y),1);break}}}if(f.t>3.2){if(f.b<.5&&H)ev(S,'heldon',HX,HY);leave(S,f)}}}
  else if(f.k==='bubble'){f.y+=dt*(f.ty-f.y0)/3;if(f.y>=f.ty){hurt(S,f.c,2);ev(S,'splash',f.x,f.ty);leave(S,f)}}}
 S.foes=S.foes.filter(f=>f.st!=='off'||f.t<1.1);
 /* frost creeps */
 if(S.y>=7)for(let k=0;k<S.c.length;k++){const c=S.c[k];if(!c?.fz)continue;if(Ls.some(L=>dist(L.x,L.y,KX(k),KY(k))<=Math.min(1.6,L.r))){c.fz-=dt*.25;if(c.fz<=0)c.fz=0;continue}c.fz+=dt*.2;if(c.fz>=1){c.fz=.55;hurt(S,k,1);const n=N4.map(([a,b])=>[KX(k)+a,KY(k)+b]).filter(([x,y])=>{const q=at(S,x,y);return q&&!q.fz&&!S.warm[K(x,y)]});if(n.length&&rnd(S)<.5){const q=pick(S,n);S.c[K(q[0],q[1])].fz=.01}}}
 help(S,dt);if(S.V)visit(S,dt,sp);
 if(S.over){if((S.over-=dt)<=0)dawn(S)}else if(S.V){if(S.V.got>=S.V.need)finish(S,1);else if(S.t>=S.len)finish(S,0)}else if(S.t>=S.len||S.t>12&&!S.plan.o.length&&!S.foes.length)finish(S,1)};
const finish=(S,ok)=>{S.over=S.V?2.2:.9;S.ok=ok;for(const f of S.foes)if(f.st!=='off')leave(S,f);S.plan.o=[];if(S.V){S.V.st=ok?'gone':'smug';S.V.t=0;ev(S,ok?'outwit':'smug',S.V.x,S.V.y,0,S.V.k)}};
const help=(S,dt)=>{for(const f of S.folk){const C=CR[f.id];if(!C.ev)continue;f.t-=dt;if(f.t>0)continue;const x=KX(f.k),y=KY(f.k);let did=0;
  if(C.help==='eat'){const m=S.foes.filter(q=>q.k==='moth'&&(q.st==='come'||q.st==='eat')&&dist(q.x,q.y,x,y)<=2.6)[0];if(m){m.h=1;shake(S,m);did=1;ev(S,'help',m.x,m.y,0,f.id)}}
  else if(C.help==='mend'){let b=-1,l=0;for(let k=0;k<S.c.length;k++)if(S.c[k]){const w=maxH(S,S.c[k])-S.c[k].h;if(w>l&&dist(KX(k),KY(k),x,y)<4){l=w;b=k}}if(b>=0){S.c[b].h++;f.k=b;if(S.wish?.id===f.id)S.wish.k=b;did=1;ev(S,'help',KX(b),KY(b),0,f.id)}}
  else if(C.help==='dry'){const m=S.foes.find(q=>q.k==='drop'&&q.st==='eat');if(m){leave(S,m);did=1;ev(S,'help',m.x,m.y,0,f.id)}}
  else if(C.help==='chase'){const m=S.foes.find(q=>(q.k==='burr'||q.k==='paw')&&q.st!=='off');if(m){m.h=1;shake(S,m);did=1;ev(S,'help',m.x,m.y,0,f.id)}}
  f.t=did?C.ev:.4}};
const visit=(S,dt,sp)=>{const V=S.V,H=S.hold;V.t+=dt;V.cool=(V.cool||0)-dt;if(V.st==='gone'||V.st==='smug')return;
 const rimPick=()=>{const r=rim(S).filter(k=>k!==V.c);return r.length?pick(S,r):HOME},go=k=>{V.c=k;V.x=KX(k);V.y=KY(k)};
 if(V.k==='aunt'){/* she comes to wherever the lantern is, and eats when she gets bored of it */
  if(V.st==='come'||V.st==='fly'){const e=dist(V.x,V.y,V.tx,V.ty),w=2.3*dt;if(e<=w){V.x=V.tx;V.y=V.ty;if(V.led&&dist(V.x,V.y,V.lx,V.ly)>=1.9){V.got++;ev(S,'vgot',V.x,V.y,V.got,V.k)}V.lx=V.x;V.ly=V.y;V.led=0;V.st='sit';V.t=0}else{V.x+=(V.tx-V.x)/e*w;V.y+=(V.ty-V.y)/e*w}}
  else{if(V.tx!==V.x||V.ty!==V.y)V.st='fly';else if(V.t>1.7){V.t=.5;const o=[[0,0],...N4].map(([a,b])=>[V.x+a,V.y+b]).filter(([x,y])=>at(S,x,y));if(o.length){const q=pick(S,o);hurt(S,K(q[0],q[1]),1)}}}}
 else if(V.k==='unpick'){if(V.st==='come'){if(V.c<0)go(rimPick());if(V.t>1.6){V.st='calm';V.t=0;V.w=1.8}}
  else{if(!S.c[V.c]){go(rimPick());V.st='come';V.t=0;return}
   if(V.st==='calm'){if(H)V.got=Math.min(V.need,V.got+dt*sp);else if((V.b=(V.b||0)+dt)>2.4){V.b=0;hurt(S,V.c,1)}if(V.t>V.w){V.st='warn';V.t=0}}
   else if(V.st==='warn'){if(V.t>.5){V.st='brace';V.t=0;V.w=1+rnd(S)*.7;V.b=0}}
   else{if(H){V.b+=dt;if(V.b>.25)V.got=Math.max(0,V.got-dt*.6);if(V.b>.35){V.b=.05;hurt(S,V.c,1);ev(S,'snag',V.x,V.y)}}else V.b=0;if(V.t>V.w){V.st='calm';V.t=0;V.w=1.3+rnd(S)*1.3;V.b=0}}}}
 else if(V.k==='cat'){if(V.st==='come'){if(V.t>1.2){V.st='look';V.t=0;V.c=pick(S,S.c.map((c,k)=>c?k:-1).filter(k=>k>=0));V.x=KX(V.c);V.y=KY(V.c);ev(S,'look',V.x,V.y)}}
  else if(V.st==='look'){if(V.t>Math.max(1.8,2.7-V.got*.1)){if(S.c[V.c])hurt(S,V.c,2);ev(S,'pat',V.x,V.y);V.st='pat';V.t=0}}else if(V.t>(V.st==='chase'?1.5:.8)){V.st='come';V.t=.7}}
 else if(V.k==='whale'){V.x=3+Math.sin(S.t*.5)*2.6;V.y=-2.2;if(V.t>Math.max(.95,1.9-V.got*.05)){V.t=0;const a=S.c.map((c,k)=>c?k:-1).filter(k=>k>=0),k=pick(S,a);S.foes.push({id:S.id++,k:'bubble',t:0,st:'come',h:1,c:k,x:KX(k),y0:-2.4,y:-2.4,ty:KY(k)});ev(S,'blowb',V.x,V.y)}}
 else if(V.k==='magpie'){if(V.st==='come'||V.st==='sulk'){if(V.t>(V.st==='sulk'?.75:1)){let b=[];for(let k=0;k<S.c.length;k++)if(S.c[k])b.push([val(S,k)+rnd(S)*4,k]);b.sort((a,c)=>c[0]-a[0]);go(b[Math.min(b.length-1,rnd(S)*6|0)][1]);V.st='glint';V.t=0;ev(S,'glint',V.x,V.y)}}
  else if(V.t>Math.max(1.35,2.1-V.got*.07)){V.st='come';V.t=0;if(S.c[V.c]){hurt(S,V.c,3);ev(S,'steal',V.x,V.y)}}}
 else if(V.k==='snips'){if(V.st==='come'||V.st==='jam'){if(V.t>(V.st==='jam'?1.1:.6)){go(rimPick());V.st='walk';V.t=0}}else if(V.st==='walk'){if(V.t>1.1){V.st='open';V.t=0;ev(S,'open',V.x,V.y)}}else if(V.st==='open'){if(V.t>Math.max(.7,1.1-V.got*.05)){V.st='snip';V.t=0;ev(S,'snip',V.x,V.y);if(S.c[V.c])hurt(S,V.c,2)}}else if(V.t>.45){V.st='come';V.t=.2}}
 else if(V.k==='cold'){V.got=S.t;V.f=(V.f||0)+dt;if(V.f>Math.max(1.1,2.2-S.t*.02)){V.f=0;const r=rim(S).filter(k=>!S.c[k].fz&&!S.warm[k]);if(r.length)S.c[pick(S,r)].fz=.05}}};
/* ---- The morning: everything is mended, everything pays, somebody may have come ---- */
const dawn=S=>{const V=S.V,ok=S.ok;S.ph='day';S.night++;S.foes=[];S.V=null;S.over=0;S.hold=null;S.plan=null;S.hand=null;S.warm={};const pay=[];let sum=0;const m=1+tool(S,'bobbin')*.2,extra=S.folk.filter(f=>CR[f.id].help==='earn');
 for(let k=0;k<S.c.length;k++){const c=S.c[k];if(!c)continue;c.fz=0;c.h=maxH(S,c);let v=val(S,k);for(const f of extra)if(f.k===k)v+=3*S.y;v=Math.max(1,Math.round(v*m));sum+=v;pay.push([k,v,dist(KX(k),KY(k),HX,HY)])}
 pay.sort((a,b)=>a[2]-b[2]);let bonus=0;if(!S.fell&&S.had>3){S.perfect++;bonus=5*S.y+2*S.night;S.streak=(S.streak||0)+1}else S.streak=0;gain(S,sum+bonus);ev(S,'dawn',0,0,sum,{pay,bonus,fell:S.fell,vis:V&&V.k,ok});
 if(V&&S.stay){S.n=ok?1:S.n;S.tries=ok?0:(S.tries||0)+1}else if(V){if(ok){if(S.y>=YARNS){S.done=1;S.ph='end';ev(S,'end');return}S.y++;S.n=1;S.tries=0;S.since.new=9;/* the ball changes colour: what is in sight of it too */S.q=[];while(S.q.length<4)S.q.push(draw(S));ev(S,'yarn',0,0,S.y)}else{S.fails++;S.tries=(S.tries||0)+1;ev(S,'again',0,0,0,V.k)}}else S.n++;
 for(const id in CR)if(!S.folk.some(f=>f.id===id)&&CR[id].ok(S)){const f=CR[id].w[0],a=S.c.map((c,k)=>c&&(famOf(c.i)===f||c.i===f||c.o===f)?k:-1).filter(k=>k>=0);settle(S,id,a.length?pick(S,a):HOME);break}
 S.left=dayPulls(S);if(S.night>=2)newWish(S)};
const stay=S=>{S.stay=1;S.ph='day';S.n=1;S.left=dayPulls(S);S.plan=null;S.hand=null};
/* END SIM */

/* ---- Wool, felt and thread: everything here is drawn once and kept as a picture ---- */
const TAU=Math.PI*2,hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const p=hx(a),q=hx(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')},dk=(c,t)=>mix(c,'#1c1430',t),lt=(c,t)=>mix(c,'#fff6e2',t);
const hash=(a,b=0,c=0)=>{let h=Math.imul(a+11,374761393)^Math.imul(b+7,668265263)^Math.imul(c+3,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const YC=[null,'#6fa35a','#c9683f','#3f93a6','#8a5a9c','#dba83c','#4b5cb0','#f1e8da'],YD=YC.map(c=>c&&dk(c,.38));
const FC={G:'#83ad58',W:'#5fb0c4',H:'#dd8d6b',L:'#e8b84f',B:'#4a8163',T:'#a3895a',N:'#d8789a'};
const GROUND={home:'#f3e3c8',snowfield:'#e9eef2',ice:'#b9dcec',eiderdown:'#d9b7d4',moonflower:'#6f7fc0',cloud:'#a9c4e4',star:'#7b6cc0',telescope:'#5d6bb0',haystack:'#d3b457',sunflower:'#a8b04a',toadstool:'#9c7a55',vine:'#7a9a5e',stove:'#c97f4a',plum:'#957aa0',palace:'#cfe3f2',raingarden:'#7fb8a0',observatory:'#5560a4',castle:'#8f8fae',thimble:'#8d93ad',needletree:'#8fa8a0',theatre:'#a4504e',lake:'#4a9fba',fair:'#93bd5c'};
const groundOf=i=>GROUND[i]||FC[famOf(i)];

/* the cloth: a crooked quilt, a little narrower at the back */
const RS=j=>.86+.018*j,RY=(()=>{const a=[0];for(let j=0;j<GH;j++)a.push(a[j]+78*RS(j+.5));return a})();
const yAt=y=>{const j=clamp(Math.floor(y),0,GH-1);return RY[j]+(y-j)*(RY[j+1]-RY[j])};
const flat=(x,y)=>[(x+.5-GW/2)*100*RS(y+.5),yAt(y+.5)];
const VX=[];for(let j=0;j<=GH;j++)for(let i=0;i<=GW;i++)VX.push([(i-GW/2)*100*RS(j)+(hash(i,j)-.5)*19,RY[j]+(hash(i,j,5)-.5)*15]);
const quad=k=>{const x=KX(k),y=KY(k),w=GW+1;return [VX[y*w+x],VX[y*w+x+1],VX[(y+1)*w+x+1],VX[(y+1)*w+x]]};
const mid=k=>{const q=quad(k);return [(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4]};
const inQ=(q,u,v)=>[lerp(lerp(q[0][0],q[1][0],u),lerp(q[3][0],q[2][0],u),v),lerp(lerp(q[0][1],q[1][1],u),lerp(q[3][1],q[2][1],u),v)];

/* shapes in felt */
const el=(x,y,a,b=a,r=0)=>{const p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);return p};
const rr=(x,y,w,h,r=5)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
const py=(a,s=.18)=>{const p=new Path2D,n=a.length;for(let i=0;i<n;i++){const A=a[(i+n-1)%n],B=a[i],C=a[(i+1)%n],u=[lerp(B[0],A[0],s),lerp(B[1],A[1],s)],v=[lerp(B[0],C[0],s),lerp(B[1],C[1],s)];i?p.lineTo(...u):p.moveTo(...u);p.quadraticCurveTo(...B,...v)}p.closePath();return p};
const felt=(g,p,c,o={})=>{g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=c;g.globalAlpha=.55;g.lineWidth=7;g.setLineDash([.6,3.4]);g.stroke(p);g.globalAlpha=1;g.setLineDash([]);g.strokeStyle=dk(c,.42);g.lineWidth=o.w??3.4;g.stroke(p);g.fillStyle=c;g.fill(p);
 g.clip(p);g.globalCompositeOperation='source-atop';g.strokeStyle=dk(c,.2);g.globalAlpha=.5;g.lineWidth=9;g.translate(-2.5,-3.5);g.stroke(p);g.translate(2.5,3.5);g.globalAlpha=1;if(!o.plain){g.strokeStyle=lt(c,.5);g.lineWidth=1.5;g.setLineDash([3.6,3.2]);const k=.86;const b=o.at;if(b){g.translate(b[0]*(1-k),b[1]*(1-k));g.scale(k,k);g.stroke(p)}}g.restore()};
const F=(g,x,y,a,b,c,r=0,o)=>felt(g,el(x,y,a,b,r),c,{at:[x,y],...o}),B_=(g,x,y,w,h,c,r=5,o)=>felt(g,rr(x,y,w,h,r),c,{at:[x+w/2,y+h/2],...o});
const PY=(g,a,c,s,o)=>{let x=0,y=0;for(const p of a){x+=p[0]/a.length;y+=p[1]/a.length}felt(g,py(a,s),c,{at:[x,y],...o})};
const yarn=(g,a,c,w=4)=>{g.save();g.lineCap=g.lineJoin='round';const p=new Path2D;p.moveTo(...a[0]);for(let i=1;i<a.length-1;i++)p.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);p.lineTo(...a[a.length-1]);g.strokeStyle=dk(c,.45);g.lineWidth=w+2.4;g.stroke(p);g.strokeStyle=c;g.lineWidth=w;g.stroke(p);g.strokeStyle=lt(c,.45);g.lineWidth=w*.35;g.setLineDash([w*.7,w*.8]);g.stroke(p);g.restore()};
const pom=(g,x,y,r,c)=>{g.save();g.lineCap='round';g.fillStyle=dk(c,.3);g.beginPath();g.arc(x,y,r*.9,0,TAU);g.fill();g.fillStyle=dk(c,.07);g.beginPath();g.arc(x,y,r*.78,0,TAU);g.fill();for(const [m,k,w] of [[1.06,dk(c,.35),3],[.95,c,3.2],[.62,lt(c,.28),2.2]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();for(let i=0;i<34;i++){const a=i/34*TAU+hash(i,r|0)*.5,q=r*m*(.86+hash(i,3)*.22);g.moveTo(x+Math.cos(a)*q*.2,y+Math.sin(a)*q*.2);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.stroke()}g.restore()};
const btn=(g,x,y,r,c,n=4)=>{F(g,x,y,r,r,c,0,{plain:1});g.save();g.strokeStyle=lt(c,.4);g.lineWidth=r*.13;g.beginPath();g.arc(x,y,r*.72,0,TAU);g.stroke();g.fillStyle=dk(c,.6);const d=r*.26;for(const [a,b] of n===4?[[-1,-1],[1,-1],[-1,1],[1,1]]:[[-1,0],[1,0]]){g.beginPath();g.arc(x+a*d,y+b*d,r*.12,0,TAU);g.fill()}g.strokeStyle='#fff3d6';g.lineWidth=r*.1;g.lineCap='round';g.beginPath();g.moveTo(x-d,y-d);g.lineTo(x+d,y+d);g.moveTo(x+d,y-d);g.lineTo(x-d,y+d);if(n===4)g.stroke();g.restore()};
const dots=(g,a,c,r=2.4)=>{g.fillStyle=c;for(const [x,y,q] of a){g.beginPath();g.arc(x,y,q||r,0,TAU);g.fill()}};
const face=(g,x,y,s=1,o={})=>{g.save();g.translate(x,y);g.scale(s,s);dots(g,[[-6,0,o.big?4.4:2.6],[6,0,o.big?4.4:2.6]],'#241a33');dots(g,[[-6.8,-1,1],[5.2,-1,1]],'#fff');g.strokeStyle='#241a33';g.lineWidth=1.8;g.lineCap='round';g.beginPath();if(o.oh)g.ellipse(0,7,2.6,3.6,0,0,TAU);else g.arc(0,3.5,3.4,.3,Math.PI-.3);g.stroke();g.fillStyle='#ef8f86';g.globalAlpha=.7;g.beginPath();g.ellipse(-11,4,3.2,2,0,0,TAU);g.ellipse(11,4,3.2,2,0,0,TAU);g.fill();g.restore()};
const win=(g,x,y,w=11,h=13,c='#ffd87a')=>{B_(g,x-w/2,y-h/2,w,h,c,3,{plain:1,w:3});g.strokeStyle='#5b3a3a';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y-h/2);g.lineTo(x,y+h/2);g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);g.stroke()};
const tree=(g,x,y,h,c,r)=>{yarn(g,[[x,y],[x+1,y-h/2],[x,y-h]],'#8a623f',6);pom(g,x,y-h-r*.5,r,c)};
const flower=(g,x,y,h,c,r=6)=>{yarn(g,[[x,y],[x+2,y-h/2],[x,y-h]],'#5f8a46',2.4);for(let i=0;i<5;i++){const a=i/5*TAU-1.57;F(g,x+Math.cos(a)*r*.85,y-h+Math.sin(a)*r*.85,r*.6,r*.6,c,0,{plain:1,w:2})}dots(g,[[x,y-h,r*.45]],'#ffe08a')};
const roof=(g,x,y,w,h,c)=>PY(g,[[x-w/2,y],[x-w*.1,y-h],[x+w*.1,y-h],[x+w/2,y]],c,.12);
const glow=(g,x,y,r,c='#ffe39a')=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+'cc');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
const cottage=(g,x,y,w,h,c,rc)=>{B_(g,x-w/2,y-h,w,h,c,6);roof(g,x,y-h+4,w*1.3,h*.72,rc)};
/* what stands on each patch. (0,0) is the middle of the patch, up is less */
const TOP={
 home:g=>{PY(g,[[0,10],[-19,-8],[-12,-20],[0,-13],[12,-20],[19,-8]],'#d8574f',.3)},
 meadow:g=>{flower(g,-24,4,17,'#f4f0e4');flower(g,17,16,20,'#f6b94d');flower(g,24,-10,14,'#e98aa8');flower(g,-6,-12,13,'#f4f0e4',5)},
 pond:g=>{F(g,0,2,37,22,'#3d8fae');g.strokeStyle='#cdeef2';g.lineWidth=2.5;g.lineCap='round';g.setLineDash([9,7]);g.beginPath();g.ellipse(0,2,24,13,0,0,TAU);g.stroke();g.setLineDash([]);F(g,15,8,8,5,'#7dbb62');pom(g,16,4,5,'#f4a6b8')},
 pocket:g=>{PY(g,[[-27,-22],[27,-22],[27,10],[0,24],[-27,10]],'#c56a4f',.2);B_(g,-30,-28,60,13,'#e6a274',5);btn(g,0,-21,6,'#f1dfb8');yarn(g,[[8,-28],[13,-44],[20,-38]],'#5f8a46',2.5);F(g,-10,-34,7,9,'#f3ead6')},
 hedge:g=>{for(const [x,y,r] of [[-30,-4,17],[30,-4,17],[-13,-11,19],[14,-11,19],[0,2,17]])pom(g,x,y-7,r,'#3f7a50');dots(g,[[-20,-18,3.4],[8,-22,3.4],[25,-10,3.4],[-3,-4,3.4]],'#e2574f')},
 lamp:g=>{glow(g,0,-58,44);yarn(g,[[0,12],[1,-20],[0,-46]],'#6b5a78',6);F(g,0,13,15,6,'#6b5a78');PY(g,[[-17,-46],[-10,-74],[10,-74],[17,-46]],'#ffd36b',.2);dots(g,[[0,-78,4]],'#e2574f')},
 button:g=>{g.save();g.translate(0,-6);g.rotate(-.15);btn(g,0,-6,27,'#e2574f');g.restore();yarn(g,[[2,14],[16,22],[32,14]],'#fff3d6',2.5)},
 sapling:g=>{tree(g,0,12,26,'#78ad55',20);F(g,12,-6,8,4.5,'#9ccc6c',-.5,{plain:1})},
 sheep:g=>{flower(g,-32,14,12,'#f6b94d',5);flower(g,33,8,12,'#f4f0e4',5);flower(g,24,20,10,'#e98aa8',4)},
 toadstool:g=>{B_(g,-8,-22,16,34,'#f3e6cf',7);PY(g,[[-32,-18],[-22,-44],[0,-54],[22,-44],[32,-18],[0,-12]],'#d5473f',.3);dots(g,[[-14,-34,5],[4,-44,4.5],[17,-29,5],[-2,-24,3.5]],'#fff3df');B_(g,20,0,8,14,'#f3e6cf',4,{plain:1});F(g,24,-2,13,8,'#d5473f')},
 hive:g=>{for(let i=0;i<4;i++)F(g,0,6-i*13,[27,28,22,13][i],10,i%2?'#eab54a':'#d99b34');F(g,0,-2,6,7,'#4a2e2a',0,{plain:1});yarn(g,[[-32,18],[0,24],[32,18]],'#8a623f',4)},
 well:g=>{B_(g,-22,-14,44,28,'#8f8fa8',9);F(g,0,-14,22,8,'#2b3f66');yarn(g,[[-20,-12],[-20,-46]],'#8a623f',5);yarn(g,[[20,-12],[20,-46]],'#8a623f',5);roof(g,0,-42,62,22,'#b5503f');yarn(g,[[0,-44],[0,-22]],'#f3e6cf',2);B_(g,-6,-24,12,10,'#c78b4c',3,{plain:1})},
 bell:g=>{yarn(g,[[-24,16],[-22,-52],[0,-60],[22,-52],[24,16]],'#8a623f',6);PY(g,[[-17,-12],[-11,-40],[0,-50],[11,-40],[17,-12]],'#f0bf45',.3);dots(g,[[0,-8,5]],'#a5662c')},
 stove:g=>{glow(g,0,-6,36,'#ff9a4d');B_(g,-23,-30,46,40,'#54506e',8);B_(g,-13,-19,26,18,'#ff9a4d',5,{plain:1});yarn(g,[[12,-30],[12,-56]],'#54506e',8);dots(g,[[12,-68,7],[18,-78,5]],'#ffffff88');dots(g,[[-6,-6,4],[4,-9,5]],'#ffe08a')},
 reeds:g=>{F(g,0,8,36,16,'#3d8fae');for(const [x,h] of [[-22,40],[-11,56],[2,44],[14,60],[25,42]]){yarn(g,[[x,12],[x+3,12-h/2],[x+1,12-h]],'#6f9a4a',2.8);F(g,x+1,8-h,4.4,10,'#8a5636',0,{plain:1})}},
 boat:g=>{F(g,0,6,38,19,'#3d8fae');PY(g,[[-30,-8],[30,-8],[18,12],[-18,12]],'#f7efdc',.1);PY(g,[[-14,-9],[0,-42],[14,-9]],'#fffaf0',.08);yarn(g,[[0,-42],[0,-54]],'#8a623f',2.5);PY(g,[[1,-54],[15,-49],[1,-44]],'#e2574f',.1,{plain:1})},
 shell:g=>{PY(g,[[-8,14],[-32,-8],[-20,-32],[0,-40],[20,-32],[32,-8],[8,14]],'#f2a9a0',.3);g.strokeStyle='#b8605f';g.lineWidth=2.4;g.lineCap='round';for(const x of [-19,-9,0,9,19]){g.beginPath();g.moveTo(x*.25,10);g.lineTo(x,-28+Math.abs(x)*.5);g.stroke()}F(g,0,12,6,6,'#fff6e6')},
 fence:g=>{yarn(g,[[-40,-6],[40,-6]],'#e9dcc2',5);yarn(g,[[-40,-22],[40,-22]],'#e9dcc2',5);for(const x of [-34,-17,0,17,34])PY(g,[[x-6,10],[x-6,-32],[x,-41],[x+6,-32],[x+6,10]],'#fbf3e0',.12)},
 lanternfish:g=>{F(g,0,8,37,18,'#2d5f86');glow(g,-24,-46,34);yarn(g,[[-6,-26],[-14,-48],[-24,-40]],'#5a4f86',3);F(g,4,-10,24,17,'#7a69b4');PY(g,[[24,-10],[42,-24],[40,4]],'#7a69b4',.2);dots(g,[[-24,-40,7]],'#ffe59a');dots(g,[[-8,-14,5.5]],'#fff');dots(g,[[-9,-14,2.6]],'#241a33')},
 vine:g=>{for(const x of [-26,26])yarn(g,[[x,14],[x,-44]],'#8a623f',5);yarn(g,[[-28,-40],[0,-52],[28,-40]],'#5f8a46',5);for(const [x,y] of [[-16,-30],[8,-32],[22,-22]])dots(g,[[x,y,5],[x+7,y,5],[x+3.5,y+7,5],[x+3,y-5,4]],'#8a4d9e');for(const [x,y] of [[-24,-46],[0,-52],[20,-46]])F(g,x,y,9,6,'#7fb25a',.4,{plain:1})},
 wardrobe:g=>{B_(g,-24,-56,48,66,'#a5623f',6);B_(g,-19,-50,18,54,'#bf7a4f',4);B_(g,1,-50,18,54,'#bf7a4f',4);dots(g,[[-4,-22,2.6],[4,-22,2.6]],'#ffd36b');PY(g,[[-28,-54],[0,-70],[28,-54]],'#a5623f',.2)},
 clock:g=>{B_(g,-18,-54,36,50,'#8a5636',6);roof(g,0,-50,56,20,'#5f8a46');F(g,0,-32,12,12,'#fbf3e0',0,{plain:1});g.strokeStyle='#3a2430';g.lineWidth=2.4;g.beginPath();g.moveTo(0,-32);g.lineTo(0,-40);g.moveTo(0,-32);g.lineTo(6,-29);g.stroke();yarn(g,[[-7,-4],[-7,12]],'#d9a441',2);yarn(g,[[7,-4],[7,6]],'#d9a441',2);dots(g,[[-7,14,4],[7,8,4]],'#7a4a2c')},
 thimble:g=>{PY(g,[[-20,12],[-15,-46],[0,-56],[15,-46],[20,12]],'#b9bfd2',.25);dots(g,[-36,-26,-16].flatMap((y,j)=>[-9,-3,3,9].map(x=>[x+(j%2)*2-1,y,1.9])),'#6d7390');B_(g,-23,4,46,11,'#d8dcea',5);B_(g,-5,-10,10,14,'#4a3f5e',5,{plain:1})},
 plum:g=>{tree(g,0,12,28,'#7a9a52',25);dots(g,[[-13,-26,5],[4,-36,5],[14,-22,5],[-3,-20,5],[-10,-40,4.4],[12,-40,4.4]],'#8a4d9e')},
 sunflower:g=>{for(const [x,h,r] of [[-17,38,13],[13,56,17]]){yarn(g,[[x,14],[x+3,14-h/2],[x,14-h]],'#5f8a46',4);pom(g,x,10-h,r,'#f3b52f');F(g,x,10-h,r*.45,r*.45,'#7a4a2c')}},
 windmill:g=>{PY(g,[[-18,12],[-11,-40],[11,-40],[18,12]],'#f3e6cf',.1);roof(g,0,-36,30,16,'#d5473f');win(g,0,-14);B_(g,-6,-1,12,13,'#8a5636',4,{plain:1})},
 haystack:g=>{PY(g,[[-32,12],[-24,-20],[0,-40],[24,-20],[32,12]],'#e8c65c',.35);g.strokeStyle='#b08a30';g.lineWidth=2;for(let i=0;i<13;i++){const x=-24+hash(i,2)*48,y=-20+hash(i,4)*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y-9);g.stroke()}},
 beacon:g=>{glow(g,0,-62,58,'#ffb347');for(const x of [-14,14])yarn(g,[[x*1.4,14],[x*.5,-40]],'#8a623f',5);yarn(g,[[-15,-10],[15,-10]],'#8a623f',4);B_(g,-17,-46,34,12,'#54506e',5);PY(g,[[-14,-44],[-10,-64],[0,-84],[11,-64],[14,-44]],'#ff8a3c',.3);PY(g,[[-6,-46],[0,-68],[7,-46]],'#ffe08a',.3,{plain:1})},
 bridge:g=>{F(g,0,8,40,16,'#3d8fae');g.save();yarn(g,[[-40,4],[-20,-22],[0,-26],[20,-22],[40,4]],'#c78b4c',11);yarn(g,[[-38,-14],[-18,-40],[0,-44],[18,-40],[38,-14]],'#e6b274',4);for(const x of [-26,-9,9,26])yarn(g,[[x,-14],[x,-38+Math.abs(x)*.35]],'#e6b274',3);g.restore()},
 moonflower:g=>{for(const [x,h,r] of [[-20,30,9],[0,48,12],[20,34,9]]){glow(g,x,14-h,r*2.2,'#cfd8ff');yarn(g,[[x,14],[x-3,14-h/2],[x,14-h]],'#4f7f7a',3);flower(g,x,14-h+1,1,'#e4e6ff',r)}},
 star:g=>{glow(g,0,-22,58,'#fff0a8');const a=[];for(let i=0;i<10;i++){const r=i%2?13:31,t=i/10*TAU-1.35;a.push([Math.cos(t)*r,-16+Math.sin(t)*r])}PY(g,a,'#ffd95e',.2);face(g,1,-17,.85)},
 telescope:g=>{for(const x of [-15,0,15])yarn(g,[[0,-20],[x,14]],'#8a623f',4);g.save();g.translate(0,-24);g.rotate(-.6);B_(g,-26,-9,34,18,'#b58a3c',5);B_(g,6,-12,26,24,'#d9ab4c',5);g.restore()},
 cloud:g=>{yarn(g,[[0,16],[3,-4],[0,-24]],'#f3e6cf',2);for(const [x,y,r] of [[-20,-36,14],[0,-44,19],[21,-36,14],[0,-30,16]])pom(g,x,y,r,'#eef3fb');face(g,0,-36,.9)},
 snowfield:g=>{for(const [x,y,r] of [[-22,6,12],[20,10,14],[4,-10,10]])F(g,x,y,r*1.5,r*.8,'#ffffff');F(g,14,-14,11,11,'#ffffff');F(g,14,-32,8,8,'#ffffff');dots(g,[[11,-33,1.4],[17,-33,1.4]],'#241a33');yarn(g,[[7,-24],[14,-21],[22,-25]],'#d5473f',3.4)},
 ice:g=>{PY(g,[[-38,4],[-20,-16],[14,-18],[38,0],[22,20],[-16,20]],'#d4f0fa',.2);g.strokeStyle='#7fb6d0';g.lineWidth=2;g.beginPath();g.moveTo(-20,2);g.lineTo(-4,-6);g.lineTo(4,6);g.moveTo(10,-10);g.lineTo(18,4);g.stroke()},
 needletree:g=>{for(const [x,h] of [[-20,48],[0,70],[20,52]]){yarn(g,[[x,14],[x,14-h]],'#c9ced8',4);for(let i=1;i<4;i++)yarn(g,[[x-12+i*2,14-h*.24*i+4],[x,14-h*.24*i-8],[x+12-i*2,14-h*.24*i+4]],'#4f8a74',4);dots(g,[[x,12-h,4.5]],'#e2574f')}},
 eiderdown:g=>{B_(g,-34,-20,68,38,'#c58fc0',14);for(const [x,y] of [[-17,-8],[0,-8],[17,-8],[-17,6],[0,6],[17,6]])dots(g,[[x,y,2.6]],'#7a4a86');B_(g,-28,-34,56,18,'#fbf3e0',9)},
 /* made */
 house:g=>{yarn(g,[[18,-52],[18,-74]],'#8a5636',9);cottage(g,0,12,58,42,'#f0dcb4','#cf5a45');win(g,-16,-12);win(g,16,-12);B_(g,-7,-10,14,22,'#5f7f9c',5,{plain:1});dots(g,[[22,-82,6],[28,-92,4.5]],'#ffffffaa')},
 gate:g=>{glow(g,0,-62,60);for(const x of [-26,26])pom(g,x,-6,17,'#3f7a50');yarn(g,[[-22,8],[-18,-46],[0,-58],[18,-46],[22,8]],'#6b5a78',5);PY(g,[[-13,-34],[-9,-56],[9,-56],[13,-34]],'#ffd36b',.2)},
 lilypond:g=>{TOP.pond(g);F(g,-15,-2,9,6,'#7dbb62');F(g,2,13,8,5,'#7dbb62');pom(g,-15,-7,7,'#fbe3ea');pom(g,3,9,5,'#f6b94d')},
 orchard:g=>{tree(g,-20,6,24,'#78ad55',17);tree(g,18,16,28,'#6aa04c',20);dots(g,[[-26,-24,4],[-15,-32,4],[-17,-19,4],[10,-20,4.4],[22,-28,4.4],[25,-15,4.4],[13,-33,4.4]],'#e2574f')},
 lake:g=>{F(g,0,8,52,27,'#2f86aa');F(g,2,2,17,9,'#8fbf5c');tree(g,2,0,13,'#6aa04c',10);PY(g,[[-36,12],[-18,12],[-22,20],[-32,20]],'#e2574f',.1,{plain:1});PY(g,[[-27,10],[-27,-4],[-18,8]],'#fffaf0',.1,{plain:1})},
 maze:g=>{for(let i=0;i<9;i++)pom(g,-40+i*10,-14+Math.sin(i)*2,10,'#3f7a50');for(const [x,y] of [[-40,0],[-40,12],[40,0],[40,12],[-18,4],[0,-2],[0,10],[18,4]])pom(g,x,y,10,'#4a8a5c');for(let i=0;i<8;i++)i!==3&&pom(g,-36+i*10.5,20,10,'#3f7a50');dots(g,[[-20,-18,3],[14,-18,3],[30,14,3]],'#f6b94d')},
 fair:g=>{for(let i=0;i<13;i++)flower(g,-42+hash(i,1)*84,20-hash(i,2)*30,12+hash(i,3)*8,['#f4f0e4','#f6b94d','#e98aa8','#e2574f'][i%4],5);yarn(g,[[-34,0],[-34,-50]],'#f3e6cf',3);yarn(g,[[34,0],[34,-50]],'#f3e6cf',3);yarn(g,[[-34,-48],[0,-34],[34,-48]],'#f3e6cf',2);for(let i=0;i<5;i++)PY(g,[[-27+i*13,-44+Math.sin(i/4*3.1)*7],[-18+i*13,-44+Math.sin(i/4*3.1)*7],[-22+i*13,-32+Math.sin(i/4*3.1)*7]],['#e2574f','#f6b94d','#5fb0c4'][i%3],.1,{plain:1,w:2})},
 buttontree:g=>{yarn(g,[[0,14],[2,-14],[0,-34]],'#8a623f',7);yarn(g,[[0,-14],[-18,-32]],'#8a623f',4);yarn(g,[[0,-18],[19,-34]],'#8a623f',4);btn(g,-21,-36,12,'#e2574f');btn(g,20,-38,12,'#5fb0c4');btn(g,0,-54,14,'#f0bf45')},
 honey:g=>{g.save();g.translate(-14,0);g.scale(.8,.8);TOP.hive(g);g.restore();flower(g,20,18,22,'#f6b94d');flower(g,33,8,18,'#e98aa8');PY(g,[[14,4],[34,4],[32,22],[16,22]],'#e8a42e',.2);B_(g,12,-1,24,7,'#fbf3e0',3,{plain:1})},
 toadhall:g=>{g.save();g.scale(1.12,1.12);B_(g,-13,-26,26,38,'#f3e6cf',9);PY(g,[[-36,-20],[-24,-50],[0,-62],[24,-50],[36,-20],[0,-13]],'#d5473f',.3);dots(g,[[-16,-38,5.5],[5,-49,5],[20,-31,5],[-3,-26,4]],'#fff3df');B_(g,-6,-8,12,20,'#6a8a4c',6,{plain:1});g.restore()},
 wishing:g=>{glow(g,0,-16,46,'#9fe6ff');TOP.well(g);btn(g,-28,12,7,'#f0bf45');btn(g,27,16,6,'#e2574f')},
 bakery:g=>{glow(g,0,0,44,'#ffb347');yarn(g,[[20,-46],[20,-68]],'#54506e',9);cottage(g,0,12,56,40,'#f6d9a4','#8a5636');B_(g,-20,-16,40,16,'#ff9a4d',4,{plain:1});for(const x of [-12,0,12])F(g,x,-7,6,4.4,'#c78b4c',0,{plain:1,w:2});for(let i=0;i<5;i++)B_(g,-25+i*10,-27,10,9,i%2?'#fbf3e0':'#d5473f',3,{plain:1,w:2})},
 belltower:g=>{B_(g,-16,-50,32,62,'#c9b8a0',5);roof(g,0,-68,46,24,'#5a6fa8');yarn(g,[[-13,-50],[-13,-70]],'#8a623f',4);yarn(g,[[13,-50],[13,-70]],'#8a623f',4);PY(g,[[-9,-50],[-5,-64],[5,-64],[9,-50]],'#f0bf45',.3);win(g,0,-28,10,12);B_(g,-6,-6,12,18,'#6a4a3a',5,{plain:1})},
 harbour:g=>{F(g,0,8,42,20,'#2f86aa');yarn(g,[[-40,10],[-6,14]],'#c78b4c',9);yarn(g,[[-30,12],[-30,24]],'#8a623f',4);g.save();g.translate(12,-2);g.scale(.8,.8);PY(g,[[-26,-8],[28,-8],[18,12],[-18,12]],'#e2574f',.1);yarn(g,[[0,-8],[0,-54]],'#8a623f',3);PY(g,[[3,-14],[3,-50],[25,-16]],'#fffaf0',.1);g.restore();B_(g,-34,-4,12,11,'#a5623f',3,{plain:1})},
 lighthouse:g=>{glow(g,0,-74,70);F(g,0,12,28,9,'#8f8fa8');for(let i=0;i<4;i++)PY(g,[[-17+i*2,10-i*17],[-15+i*2,-8-i*17],[15-i*2,-8-i*17],[17-i*2,10-i*17]],i%2?'#e2574f':'#fbf3e0',.08);B_(g,-10,-76,20,18,'#ffe08a',4,{plain:1});roof(g,0,-74,30,14,'#54506e')},
 grotto:g=>{PY(g,[[-36,14],[-34,-14],[-12,-38],[16,-36],[36,-10],[36,14]],'#8f86a8',.3);F(g,0,2,17,15,'#2b2348',0,{plain:1});F(g,-22,10,8,6,'#f2a9a0');F(g,22,12,8,6,'#fbf3e0');dots(g,[[0,4,5]],'#fff6e6');dots(g,[[-14,-22,3],[10,-26,3],[25,-8,3]],'#f2a9a0')},
 cellar:g=>{PY(g,[[-36,14],[-30,-16],[0,-32],[30,-16],[36,14]],'#7a9a5e',.35);B_(g,-12,-12,24,26,'#8a5636',9);yarn(g,[[0,-12],[0,14]],'#5e3a26',2);F(g,-26,10,10,10,'#b5774a');F(g,27,12,9,9,'#b5774a');dots(g,[[-9,-26,4],[-2,-29,4],[-5,-21,4]],'#8a4d9e')},
 theatre:g=>{B_(g,-32,-52,64,64,'#a5623f',7);B_(g,-25,-44,50,44,'#ffe08a',4,{plain:1});PY(g,[[-26,-45],[-6,-45],[-14,-20],[-24,0]],'#c03a44',.15);PY(g,[[26,-45],[6,-45],[14,-20],[24,0]],'#c03a44',.15);F(g,0,-12,7,8,'#5fb0c4',0,{plain:1});B_(g,-32,0,64,12,'#8a4a32',4);dots(g,[[-20,-57,3.4],[0,-60,3.4],[20,-57,3.4]],'#fff0a8')},
 clocktower:g=>{B_(g,-17,-64,34,76,'#b9a7c4',5);roof(g,0,-62,48,28,'#5a4f86');F(g,0,-44,13,13,'#fbf3e0',0,{plain:1});g.strokeStyle='#3a2430';g.lineWidth=2.6;g.beginPath();g.moveTo(0,-53);g.lineTo(0,-44);g.lineTo(6,-40);g.stroke();win(g,0,-20,9,12);B_(g,-6,-4,12,16,'#5a4f86',5,{plain:1})},
 castle:g=>{B_(g,-22,-34,44,46,'#a3a9c4',4);for(const x of [-28,28])PY(g,[[x-11,14],[x-8,-44],[x,-52],[x+8,-44],[x+11,14]],'#c3c8da',.22);for(const x of [-28,28]){yarn(g,[[x,-52],[x,-68]],'#8a623f',2.4);PY(g,[[x+1,-68],[x+14,-63],[x+1,-58]],'#e2574f',.1,{plain:1,w:2})}B_(g,-8,-10,16,22,'#4a3f5e',7,{plain:1});win(g,-10,-24,7,8);win(g,10,-24,7,8)},
 mill:g=>{PY(g,[[-23,12],[-14,-46],[14,-46],[23,12]],'#fbf3e0',.1);roof(g,0,-42,38,20,'#5a6fa8');win(g,0,-18);B_(g,-7,-4,14,16,'#8a5636',4,{plain:1});F(g,30,10,9,8,'#e8d9b4');F(g,-30,12,9,8,'#e8d9b4')},
 suntemple:g=>{glow(g,0,-50,64,'#ffd36b');B_(g,-32,2,64,11,'#f0dcb4',4);for(const x of [-23,-8,8,23])B_(g,x-4,-28,8,31,'#fbf3e0',3,{plain:1});PY(g,[[-34,-26],[0,-46],[34,-26]],'#e8b84f',.1);pom(g,0,-54,14,'#f3b52f')},
 observatory:g=>{B_(g,-26,-26,52,38,'#c9ced8',5);PY(g,[[-28,-24],[-22,-48],[0,-58],[22,-48],[28,-24]],'#5560a4',.3);g.save();g.translate(6,-46);g.rotate(-.8);B_(g,-4,-6,32,12,'#d9ab4c',4,{plain:1});g.restore();win(g,-12,-8,9,11);win(g,12,-8,9,11);dots(g,[[-20,-62,2.4],[-6,-70,2],[14,-76,2.4]],'#fff0a8')},
 raingarden:g=>{F(g,0,12,36,12,'#6fbf8a');for(let i=0;i<5;i++)flower(g,-26+i*13,18,14+i%2*5,['#e98aa8','#f6b94d','#e4e6ff'][i%3],5);g.save();g.translate(0,-22);TOP.cloud(g);g.restore()},
 palace:g=>{glow(g,0,-40,70,'#cfe8ff');for(const [x,h,w] of [[-26,48,16],[26,48,16],[0,72,22]]){B_(g,x-w/2,12-h,w,h,'#e6f3fb',4);PY(g,[[x-w*.7,14-h],[x,-14-h],[x+w*.7,14-h]],'#8fb6e0',.08);win(g,x,-h*.45,7,10)}B_(g,-6,-6,12,18,'#7a4a86',5,{plain:1})},
};
/* little pictures by family, never colour alone */
const SIGN={G:g=>{yarn(g,[[0,9],[0,-2]],'#4d7a38',3);F(g,-5,-3,6,3.6,'#8fc25e',.5,{plain:1});F(g,5,-5,6,3.6,'#8fc25e',-.5,{plain:1})},W:g=>PY(g,[[0,-11],[8,2],[5,9],[-5,9],[-8,2]],'#5fb0c4',.35,{plain:1}),H:g=>{B_(g,-7,-2,14,11,'#f0dcb4',2,{plain:1});roof(g,0,0,21,10,'#cf5a45')},L:g=>PY(g,[[-7,8],[-6,-1],[0,-12],[6,-1],[7,8]],'#ffb13c',.3,{plain:1}),B:g=>{for(const x of [-7,0,7])PY(g,[[x-3,9],[x-3,-5],[x,-9],[x+3,-5],[x+3,9]],'#fbf3e0',.1,{plain:1,w:2.4})},T:g=>{yarn(g,[[0,10],[0,0]],'#8a623f',4);F(g,0,-4,8.5,8.5,'#6aa04c',0,{plain:1})},N:g=>btn(g,0,0,9.5,'#d8789a')};

const Q=1.7,cache=new Map,keep=(k,f)=>{let c=cache.get(k);if(!c)cache.set(k,c=f());return c};
const bake=(k,w,h,ox,oy,s,f)=>keep(k,()=>{const c=cv(w*s,h*s),g=c.getContext('2d');g.scale(s,s);g.translate(ox,oy);f(g);return {c,w,h,ox,oy}});
const put=(g,b,x,y,s=1,r=0,sx=1,sy=1)=>{if(r||sx!==1||sy!==1){g.save();g.translate(x,y);g.rotate(r);g.scale(s*sx,s*sy);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore()}else g.drawImage(b.c,x-b.ox*s,y-b.oy*s,b.w*s,b.h*s)};
const topper=(i,big)=>bake('top'+i+(big?1:0),160,196,80,156,big?Q*1.7:Q,g=>TOP[i](g));
const sign=f=>bake('sign'+f,30,30,15,15,3,g=>SIGN[f](g));

/* knitted ground: stitches you can count, with a small pattern of its own */
const motif=(i,c,r)=>{const f=famOf(i),n=(i.length*7+i.charCodeAt(1))%5;if(i==='home')return (r===0||r===8||c===0||c===8)?1:0;
 if(f==='W')return (r+Math.round(Math.sin(c*1.1+n)*1.2)+9)%4===0?1:0;if(f==='G')return (c*3+r*5+n)%11===0?1:(c*2+r*3+n)%13===0?2:0;if(f==='H')return n%2?((c>>1)+(r>>1))%2:r%3===1?(c%2?1:0):0;
 if(f==='L')return Math.abs(c-4)+Math.abs(r-4)===3||Math.abs(c-4)+Math.abs(r-4)===6?1:0;if(f==='B')return r%2&&c%3===r%3?1:0;if(f==='T')return (c+(r%4<2?r%4:4-r%4))%4===0?1:0;return (c%4===2&&r%4===2)||(c%4===0&&r%4===0)?1:0};
const knit=(g,q,i,inset=.045)=>{const base=groundOf(i),A=[base,lt(base,.36),mix(base,'#e98aa8',.55)],p=new Path2D,I=inset,c4=[[I,I],[1-I,I],[1-I,1-I],[I,1-I]].map(([u,v])=>inQ(q,u,v));
 g.save();g.fillStyle=dk(base,.5);const o=py(c4.map(a=>a),.12);g.lineJoin='round';g.strokeStyle=dk(base,.5);g.lineWidth=5;g.stroke(o);g.fill(o);g.clip(o);const C=9,R=9,w=Math.hypot(c4[1][0]-c4[0][0],c4[1][1]-c4[0][1])/C;g.lineCap='round';
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){const col=mix(A[motif(i,c,r)],'#2a1c3a',hash(c,r,i.length)*.1),u=I+(c/C)*(1-2*I),v=I+(r/R)*(1-2*I),du=(1-2*I)/C,dv=(1-2*I)/R;
  for(const s of [0,1]){const a=inQ(q,u+du*(s?.9:.1),v-dv*.12),b=inQ(q,u+du*(s?.58:.42),v+dv*.92);g.strokeStyle=col;g.lineWidth=w*.46;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.strokeStyle=lt(col,.3);g.lineWidth=w*.11;g.beginPath();g.moveTo(a[0]-w*.06,a[1]+1);g.lineTo(b[0]-w*.06,b[1]-1);g.stroke()}}
 const m=inQ(q,.42,.36),G=g.createRadialGradient(m[0],m[1],8,m[0],m[1],72);G.addColorStop(0,'#fff6d828');G.addColorStop(.55,'#fff6d800');G.addColorStop(1,'#1c143058');g.fillStyle=G;g.fillRect(m[0]-120,m[1]-120,240,240);g.restore()};
const seam=(g,q,c,w=3)=>{g.save();g.lineCap='round';for(let e=0;e<4;e++){const n=6;for(let j=0;j<n;j++){const t=(j+.5)/n,[u,v,a,b]=[[t,0,t,.085],[1,t,.925,t],[t,1,t,.915],[0,t,.075,t]][e],s=inQ(q,u,v),f=inQ(q,a,b);g.strokeStyle='#1c143066';g.lineWidth=w+2;g.beginPath();g.moveTo(...s);g.lineTo(...f);g.stroke();g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...s);g.lineTo(...f);g.stroke()}}g.restore()};
/* one place in the cloth: the ground, and the hem that hangs from it when nothing is in front */
const ground=(k,c)=>{const y=P[c.o||c.i]?.[1]||1;return keep(['g',k,c.i,c.l,c.g?1:0].join(),()=>{const q=quad(k),x0=Math.min(q[0][0],q[3][0])-8,y0=Math.min(q[0][1],q[1][1])-8,x1=Math.max(q[1][0],q[2][0])+8,y1=Math.max(q[2][1],q[3][1])+8,b=cv((x1-x0)*Q,(y1-y0)*Q),g=b.getContext('2d');g.scale(Q,Q);g.translate(-x0,-y0);knit(g,q,c.i);seam(g,q,c.g?'#ffd95e':lt(YC[y||1],.35),c.g?4:3);
 for(let n=1;n<c.l;n++){const p=inQ(q,.86-(n-1)*.15,.86);btn(g,p[0],p[1],6.5,c.l>2?'#f0bf45':'#f1dfb8',2)}
 const h=cv((x1-x0)*Q,70*Q),e=h.getContext('2d');e.scale(Q,Q);const a=q[3],d=q[2],hy=Math.min(a[1],d[1])-8,col=dk(groundOf(c.i),.28);e.translate(-x0,-hy);const D=new Path2D;D.moveTo(...a);D.lineTo(...d);D.lineTo(d[0]-3,d[1]+22);D.quadraticCurveTo((a[0]+d[0])/2,(a[1]+d[1])/2+31,a[0]+3,a[1]+22);D.closePath();
 e.lineCap='round';for(let i=0;i<9;i++){const t=(i+.5)/9,X=lerp(a[0],d[0],t),Y=lerp(a[1],d[1],t)+22,L=10+hash(i,k)*20;e.strokeStyle=dk(col,.35);e.lineWidth=4;e.beginPath();e.moveTo(X,Y);e.quadraticCurveTo(X+4*(hash(i,k,2)-.5)*4,Y+L*.6,X+(hash(i,k,3)-.5)*10,Y+L);e.stroke();e.strokeStyle=lt(col,.12);e.lineWidth=2.2;e.stroke()}
 e.fillStyle=col;e.strokeStyle=dk(col,.5);e.lineWidth=3;e.lineJoin='round';e.stroke(D);e.fill(D);e.save();e.clip(D);for(let i=0;i<15;i++){const t=(i+.5)/15,X=lerp(a[0],d[0],t),Y=lerp(a[1],d[1],t);e.strokeStyle=lt(col,.2);e.lineWidth=3;e.beginPath();e.moveTo(X,Y);e.lineTo(X,Y+32);e.stroke()}const G=e.createLinearGradient(0,a[1],0,a[1]+30);G.addColorStop(0,'#1c143099');G.addColorStop(.5,'#1c143011');G.addColorStop(1,'#1c143055');e.fillStyle=G;e.fillRect(x0,hy,x1-x0,60);e.restore();
 return {c:b,x:x0,y:y0,w:x1-x0,h:y1-y0,hem:h,hy}})};
const outline=k=>keep('o'+k,()=>py(quad(k).map((p,i,q)=>{const m=[(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2];return [lerp(p[0],m[0],.07),lerp(p[1],m[1],.07)]}),.14));
/* a patch by itself, for the hand and the book */
const IQ=[[-46,-34],[45,-38],[50,36],[-49,38]];
const swatch=(i,o={})=>bake('s'+i+(o.g?1:0),124,166,62,112,Q*1.35,g=>{g.save();g.translate(0,6);g.fillStyle='#1c143055';g.fill(py(IQ.map(([x,y])=>[x*1.02,y+6]),.14));g.restore();knit(g,IQ,i,.03);seam(g,IQ,o.g?'#ffd95e':lt(YC[ALL[i][1]||1],.35),o.g?4.4:3);g.save();g.scale(.96,.96);TOP[i](g);if(i==='sheep'){g.translate(0,6);CREA.sheep(g)}g.restore()});

/* ---- Who lives here ---- */
const leg=(g,x,y,c)=>yarn(g,[[x,y],[x,y+9]],c,4);
const CREA={
 sheep:g=>{for(const x of [-13,-5,7,14])leg(g,x,-2,'#4a3b4c');pom(g,0,-18,19,'#f6efe0');F(g,-16,-26,10,11,'#4a3b4c');dots(g,[[-20,-28,4.6],[-12,-28,4.6]],'#fff');dots(g,[[-20,-27.4,2],[-12,-27.4,2]],'#1c1430');F(g,-16,-19,2.6,3.4,'#e98a8a',0,{plain:1,w:1});F(g,-27,-31,6,3,'#4a3b4c',.4,{plain:1});F(g,-6,-32,6,3,'#4a3b4c',-.4,{plain:1});pom(g,-16,-37,6,'#f6efe0')},
 frog:g=>{F(g,-13,1,8,5,'#5f9a44');F(g,13,1,8,5,'#5f9a44');F(g,0,-9,16,13,'#7fbf5a');F(g,-8,-21,6,6,'#7fbf5a');F(g,8,-21,6,6,'#7fbf5a');dots(g,[[-8,-22,3.6],[8,-22,3.6]],'#fff');dots(g,[[-8,-22,1.9],[8,-22,1.9]],'#1c1430');g.strokeStyle='#2f5a2c';g.lineWidth=2;g.beginPath();g.arc(0,-14,8,.4,2.74);g.stroke()},
 firefly:g=>{glow(g,0,-18,26,'#eaff9a');F(g,8,-28,10,5,'#e6f1fb',-.5,{plain:1});F(g,-8,-28,10,5,'#e6f1fb',.5,{plain:1});F(g,0,-12,7,9,'#e6f06a');F(g,0,-24,6.5,6,'#54506e');dots(g,[[-2.4,-25,1.5],[2.4,-25,1.5]],'#fff')},
 hedgehog:g=>{pom(g,3,-11,17,'#8a623f');F(g,-13,-7,10,8,'#efcfa0');dots(g,[[-22,-7,3]],'#1c1430');dots(g,[[-14,-10,2]],'#1c1430');leg(g,-8,-4,'#c79a68');leg(g,9,-4,'#c79a68')},
 mouse:g=>{yarn(g,[[12,-3],[24,-6],[28,-16]],'#e9a3a3',2.4);F(g,0,-9,13,10,'#a9a3b8');F(g,-9,-20,7,7,'#c9a9b8');F(g,3,-21,7,7,'#c9a9b8');F(g,-8,-11,9,8,'#a9a3b8',0,{plain:1});dots(g,[[-11,-13,1.9],[-5,-13,1.9]],'#1c1430');dots(g,[[-16,-9,2.4]],'#e2768a')},
 bee:g=>{F(g,-4,-30,9,6,'#e6f1fb',.4,{plain:1});F(g,8,-30,9,6,'#e6f1fb',-.4,{plain:1});F(g,1,-17,14,10,'#f3b52f');for(const x of [-2,6])yarn(g,[[x,-25],[x,-9]],'#3a2430',3);dots(g,[[-9,-19,2]],'#1c1430')},
 owl:g=>{F(g,0,-14,14,17,'#8a6a4c');F(g,0,-9,8,10,'#d9bd8f');F(g,-6,-22,7,7,'#fbf3e0',0,{plain:1});F(g,6,-22,7,7,'#fbf3e0',0,{plain:1});dots(g,[[-6,-22,3.4],[6,-22,3.4]],'#1c1430');PY(g,[[-3,-18],[3,-18],[0,-12]],'#f0a53c',.1,{plain:1,w:2});PY(g,[[-13,-26],[-12,-36],[-4,-29]],'#8a6a4c',.1,{plain:1});PY(g,[[13,-26],[12,-36],[4,-29]],'#8a6a4c',.1,{plain:1})},
 snail:g=>{F(g,-4,0,20,5,'#e6c79a');yarn(g,[[-20,-2],[-23,-16]],'#e6c79a',3);yarn(g,[[-16,-2],[-14,-17]],'#e6c79a',3);dots(g,[[-23,-18,3],[-14,-19,3]],'#1c1430');F(g,3,-12,13,13,'#c9683f');yarn(g,[[3,-12],[8,-14],[6,-19],[-1,-19],[-4,-11],[3,-4],[12,-8]],'#f0bf8a',2.4)},
 fox:g=>{F(g,17,-12,8,15,'#e07a3c',.7);dots(g,[[27,-22,5]],'#fff6e2');F(g,2,-9,14,11,'#e07a3c');leg(g,-6,-4,'#5a3340');leg(g,8,-4,'#5a3340');PY(g,[[-24,-22],[-4,-24],[-13,-7]],'#e07a3c',.25);PY(g,[[-23,-21],[-22,-34],[-14,-25]],'#e07a3c',.1,{plain:1});PY(g,[[-13,-25],[-6,-34],[-4,-22]],'#e07a3c',.1,{plain:1});dots(g,[[-17,-19,1.9],[-10,-19,1.9],[-13,-9,2.6]],'#1c1430')},
 hare:g=>{F(g,-5,-38,4.5,14,'#e9dcc9',-.15);F(g,4,-38,4.5,14,'#e9dcc9',.2);F(g,3,-9,13,12,'#e9dcc9');F(g,-2,-22,10,9,'#e9dcc9');dots(g,[[-6,-23,2],[2,-23,2]],'#1c1430');dots(g,[[-2,-19,2]],'#e2768a');pom(g,16,-6,6,'#fff')},
};
const crea=id=>bake('c'+id,84,84,42,62,Q*1.4,g=>CREA[id](g));
const HERO=(g,c)=>{leg(g,-6,-6,'#5a6fa8');leg(g,6,-6,'#5a6fa8');PY(g,[[-14,-2],[-10,-26],[10,-26],[14,-2],[0,2]],'#d8574f',.3);g.strokeStyle='#ffd9a8';g.lineWidth=2;g.setLineDash([3,3]);g.beginPath();g.moveTo(-12,-11);g.lineTo(12,-11);g.stroke();g.setLineDash([]);F(g,-14,-15,4.5,6,'#f3c9a0',.3,{plain:1});F(g,14,-15,4.5,6,'#f3c9a0',-.3,{plain:1});F(g,0,-36,15,14,'#f3c9a0');face(g,0,-35,.95);PY(g,[[-16,-40],[-12,-54],[0,-59],[12,-54],[16,-40]],c,.3);B_(g,-17,-46,34,9,lt(c,.45),4.5);pom(g,0,-61,7,'#fff3df');yarn(g,[[-11,-24],[0,-20],[11,-24]],'#f0bf45',5);yarn(g,[[7,-22],[10,-10]],'#f0bf45',4.5)};
const hero=y=>bake('hero'+y,60,86,30,72,Q*1.5,g=>HERO(g,YC[y===7?6:y]));

/* ---- Who comes at night ---- */
const FOE={
 wing:g=>{PY(g,[[0,0],[10,-19],[29,-22],[31,-6],[17,3],[22,16],[8,14]],'#cdbfe0',.3);dots(g,[[20,-12,5]],'#7d6a9c');dots(g,[[20,-12,2.4]],'#fbf3e0');dots(g,[[14,9,3]],'#7d6a9c')},
 moth:g=>{yarn(g,[[-2,-11],[-7,-20]],'#6d5a86',2);yarn(g,[[2,-11],[7,-20]],'#6d5a86',2);F(g,0,1,6.5,13,'#8d7aa8');dots(g,[[-3,-7,3],[3,-7,3]],'#fff');dots(g,[[-3,-6.6,1.6],[3,-6.6,1.6]],'#1c1430')},
 paw:g=>{B_(g,-22,0,44,150,'#e8a45c',20);F(g,0,4,29,24,'#e8a45c');for(const y of [44,66,88])yarn(g,[[-20,y],[0,y+6],[20,y]],'#b86f34',6);F(g,0,10,10,8,'#f2a9a0');for(const [x,y] of [[-17,-5],[-6,-12],[6,-12],[17,-5]])F(g,x,y,5,6,'#f2a9a0',0,{plain:1})},
 burr:g=>{pom(g,0,0,17,'#8a7a3c');for(let i=0;i<12;i++){const a=i/12*TAU;yarn(g,[[Math.cos(a)*13,Math.sin(a)*13],[Math.cos(a+.15)*22,Math.sin(a+.15)*22]],'#b8a44c',2)}face(g,0,0,.9,{oh:1})},
 drop:g=>{PY(g,[[0,-20],[13,3],[8,14],[-8,14],[-13,3]],'#6fc0e8',.35);dots(g,[[-4,2,3.4]],'#ffffffcc')},
 puddle:g=>{F(g,0,0,35,18,'#4f9fd0');dots(g,[[-12,-5,4],[10,4,3]],'#ffffffaa')},
 bubble:g=>{const G=g.createRadialGradient(-7,-9,2,0,0,24);G.addColorStop(0,'#ffffffdd');G.addColorStop(.4,'#bfe8f744');G.addColorStop(1,'#e8b8f0bb');g.fillStyle=G;g.beginPath();g.arc(0,0,23,0,TAU);g.fill();g.strokeStyle='#ffffffcc';g.lineWidth=2;g.setLineDash([4,3]);g.stroke()},
 frost:g=>{g.strokeStyle='#eaf8ff';g.lineCap='round';for(let i=0;i<7;i++){const x=(hash(i,1)-.5)*80,y=(hash(i,2)-.5)*56,r=9+hash(i,3)*13;g.lineWidth=2.4;for(let j=0;j<3;j++){const a=j/3*Math.PI+i;g.beginPath();g.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r*.7);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.7);g.stroke()}}},
 awing:g=>{PY(g,[[0,0],[26,-58],[88,-72],[98,-22],[58,6],[74,46],[30,48]],'#8f6fae',.3);PY(g,[[12,-10],[34,-46],[76,-56],[80,-24],[44,-2]],'#b893cc',.3);F(g,60,-34,14,14,'#f0bf45');F(g,60,-34,6,6,'#2b2348',0,{plain:1});F(g,44,28,9,9,'#f0bf45')},
 aunt:g=>{yarn(g,[[-7,-44],[-18,-64],[-32,-66]],'#5a4470',4);yarn(g,[[7,-44],[18,-64],[32,-66]],'#5a4470',4);F(g,0,14,17,40,'#7a5c96');for(const y of [4,18,32])yarn(g,[[-15,y],[0,y+6],[15,y]],'#cdbfe0',4);pom(g,0,-14,21,'#e6d9f0');F(g,0,-34,19,17,'#8d6fae');g.strokeStyle='#f0bf45';g.lineWidth=3;g.beginPath();g.arc(-8,-36,8,0,TAU);g.moveTo(16,-36);g.arc(8,-36,8,0,TAU);g.stroke();dots(g,[[-8,-36,4],[8,-36,4]],'#1c1430')},
 heron:g=>{PY(g,[[-6,0],[-64,-4],[-68,3],[-6,12]],'#c9ced8',.1);F(g,-60,2,6,6,'#e2574f');F(g,6,0,23,19,'#5f7f9c');yarn(g,[[14,-14],[34,-24],[50,-16]],'#2b2348',5);dots(g,[[-2,-4,6]],'#fff');dots(g,[[-3,-4,3]],'#1c1430')},
 cat:g=>{PY(g,[[-88,-20],[-84,-96],[-38,-62]],'#e8a45c',.15);PY(g,[[88,-20],[84,-96],[38,-62]],'#e8a45c',.15);PY(g,[[-78,-36],[-76,-76],[-50,-56]],'#f2a9a0',.15,{plain:1});PY(g,[[78,-36],[76,-76],[50,-56]],'#f2a9a0',.15,{plain:1});F(g,0,8,98,76,'#e8a45c');for(const x of [-26,0,26])yarn(g,[[x,-62],[x*.8,-34]],'#b86f34',8);F(g,0,30,34,24,'#fbe9cf');PY(g,[[-9,16],[9,16],[0,26]],'#e2768a',.2,{plain:1});g.strokeStyle='#3a2430';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(0,26);g.quadraticCurveTo(-4,40,-16,36);g.moveTo(0,26);g.quadraticCurveTo(4,40,16,36);for(const s of [-1,1])for(const y of [22,32]){g.moveTo(s*40,y);g.lineTo(s*88,y+(y-27)*2)}g.stroke();for(const x of [-42,42])F(g,x,-6,21,19,'#e6f06a',0,{plain:1})},
 whale:g=>{F(g,0,0,86,44,'#5a8fb8');F(g,0,18,74,24,'#d6ebf2');PY(g,[[76,-6],[112,-44],[120,-14],[108,10]],'#5a8fb8',.3);for(const x of [-36,-14,8,30])yarn(g,[[x,8],[x+2,36]],'#9cc4d8',3);dots(g,[[-54,-6,8]],'#fff');dots(g,[[-55,-6,4]],'#1c1430');PY(g,[[-22,-42],[10,-44],[6,-60],[-18,-58]],'#f3e6cf',.2);dots(g,[[-10,-66,7],[2,-72,9],[12,-62,6]],'#ffffffcc')},
 magpie:g=>{PY(g,[[14,-8],[62,16],[56,26],[10,8]],'#2b3f66',.2);F(g,0,-8,23,18,'#f6f1e6');PY(g,[[-6,-20],[24,-18],[30,2],[4,4]],'#2b2348',.3);F(g,-18,-24,13,12,'#2b2348');PY(g,[[-29,-25],[-46,-20],[-29,-17]],'#6b6a80',.1,{plain:1});dots(g,[[-21,-26,3.6]],'#fff');dots(g,[[-22,-26,1.8]],'#1c1430');yarn(g,[[-4,8],[-6,20]],'#6b6a80',3);yarn(g,[[6,8],[6,20]],'#6b6a80',3)},
 blade:g=>{PY(g,[[-6,10],[-7,-62],[2,-84],[8,-8]],'#ccd3e0',.12);F(g,-3,36,17,22,'#d5473f');F(g,-3,36,9,14,'#2b2348',0,{plain:1});yarn(g,[[0,8],[-2,18]],'#d5473f',9)},
};
const foe=(k,w,h,ox,oy)=>bake('f'+k,w,h,ox,oy,Q*1.2,g=>FOE[k](g));
const FO={wing:()=>foe('wing',44,50,4,28),moth:()=>foe('moth',36,46,18,26),paw:()=>foe('paw',70,180,35,28),burr:()=>foe('burr',60,60,30,30),drop:()=>foe('drop',40,50,20,28),puddle:()=>foe('puddle',90,56,45,28),bubble:()=>foe('bubble',56,56,28,28),frost:()=>foe('frost',110,90,55,45),awing:()=>foe('awing',116,140,8,82),aunt:()=>foe('aunt',90,140,45,76),heron:()=>foe('heron',150,70,76,34),cat:()=>foe('cat',220,200,110,106),whale:()=>foe('whale',230,130,94,82),magpie:()=>foe('magpie',130,80,54,44),blade:()=>foe('blade',56,160,28,92)};

/* ---- Far away: two needles, and whoever holds them ---- */
const NEEDLE=()=>bake('needle',40,420,20,20,1.4,g=>{const G=g.createLinearGradient(-6,0,8,0);G.addColorStop(0,'#c98d4a');G.addColorStop(.5,'#f0c98a');G.addColorStop(1,'#8a5636');g.fillStyle=G;g.beginPath();g.moveTo(0,390);g.lineTo(-7,350);g.lineTo(-7,8);g.lineTo(7,8);g.lineTo(7,350);g.closePath();g.fill();F(g,0,4,14,12,'#d5473f')});
/* she has given away all of her wool. bare: 0 the first time, 1 with our blanket still missing */
const SHE=()=>bake('she',420,460,210,230,1.5,g=>{const S='#e9cdb8';for(const x of [-70,-28,34,76])yarn(g,[[x,110],[x-4,205]],'#8a6a68',20);for(const x of [-70,-28,34,76]){g.strokeStyle='#b8979a';g.lineWidth=3.4;g.lineCap='round';for(let r=0;r<10;r++)for(const d of [-5,5]){const Y=124+r*8.4,X=x-4*r/10+d;g.beginPath();g.moveTo(X-4,Y-4);g.lineTo(X,Y+3);g.lineTo(X+4,Y-4);g.stroke()}}F(g,4,40,128,92,S,0,{w:5});g.save();g.clip(el(4,40,122,86));g.lineCap='round';for(let j=0;j<15;j++)for(let i=0;i<20;i++){const X=-122+i*13.4,Y=-42+j*12;g.strokeStyle=hash(i,j)<.5?'#dfbfa9':'#f3dccb';g.lineWidth=3.6;g.beginPath();g.moveTo(X-5,Y-4);g.lineTo(X,Y+4);g.lineTo(X+5,Y-4);g.stroke()}g.restore();for(let i=0;i<26;i++){const a=hash(i,1)*TAU,r=hash(i,2)*84;dots(g,[[4+Math.cos(a)*r*1.2,40+Math.sin(a)*r*.8,2]],'#c9a690')}g.strokeStyle='#c9a690';g.lineWidth=3;for(const [x,y] of [[-60,70],[40,90],[80,30],[-10,20]]){g.beginPath();g.arc(x,y,9,.5,2.4);g.stroke()}
 F(g,-98,-62,24,12,'#8a6a68',.5);F(g,42,-66,24,12,'#8a6a68',-.5);F(g,-28,-62,62,66,'#8a6a68',0,{w:5});pom(g,-28,-122,24,'#fbf6ec');for(const x of [-50,-8]){F(g,x,-68,13,14,'#fff',0,{plain:1});dots(g,[[x,-65,7]],'#1c1430');dots(g,[[x-2,-69,2.6]],'#fff')}F(g,-29,-28,24,15,'#a58480',0,{plain:1});dots(g,[[-36,-30,3],[-22,-30,3]],'#3a2430');g.strokeStyle='#3a2430';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.arc(-29,-24,9,.4,2.74);g.stroke()});

/* ---- Sound: plucks, wool and needles ---- */
let AC=null,out=null,mute=false,wind=null;
const wake=()=>{if(mute)return;if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{AC=new A}catch{return}out=AC.createGain();out.gain.value=.55;const c=AC.createDynamicsCompressor();out.connect(c);c.connect(AC.destination);wind=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=wind.getChannelData(0);let s=9;for(let i=0;i<d.length;i++){s=Math.imul(s,1103515245)+12345|0;d[i]=(s>>>16)/32768-1}}if(AC.state==='suspended')AC.resume().catch(()=>{})};
const tone=(f,len=.2,v=.2,o={})=>{if(!AC||mute||AC.state!=='running')return;const t=AC.currentTime+(o.at||0),a=AC.createOscillator(),g=AC.createGain();a.type=o.w||'triangle';a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.in||.006));g.gain.exponentialRampToValueAtTime(.0008,t+len);a.connect(g);g.connect(out);a.start(t);a.stop(t+len+.03)};
const puff=(f,len=.1,v=.2,o={})=>{if(!AC||mute||AC.state!=='running')return;const t=AC.currentTime+(o.at||0),a=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();a.buffer=wind;b.type='bandpass';b.Q.value=o.q||1.2;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.in||.004));g.gain.exponentialRampToValueAtTime(.0008,t+len);a.connect(b);b.connect(g);g.connect(out);a.start(t,(t*7.3)%.6);a.stop(t+len+.03)};
const SC=[0,2,4,7,9],nt=(n,b=262)=>b*2**((SC[((n%5)+5)%5]+12*Math.floor(n/5))/12);
const pluck=(n,v=.16,at=0,b)=>{const f=nt(n,b);tone(f,.55,v,{at});tone(f*2.01,.22,v*.35,{at,w:'sine'})};
const SFX={
 tug(){tone(190,.22,.12,{to:420,w:'sine'});puff(500,.22,.14,{to:1600})},pop(g){tone(520,.12,.24,{to:980,w:'sine',at:.02});puff(1500,.06,.25,{at:.02});if(g)for(let i=0;i<6;i++)pluck(5+i*2,.12,.08+i*.06)},
 sew(n){for(let i=0;i<3;i++)puff(2600+i*300,.035,.2,{at:.05+i*.06,q:4});pluck(n,.2,.06);tone(130,.12,.2,{w:'sine',to:80})},
 up(n){pluck(n+3,.2);pluck(n+5,.17,.09);tone(150,.14,.2,{w:'sine',to:90})},
 made(first){const a=first?[0,2,4,5,7,9,10,12]:[2,4,7];a.forEach((n,i)=>pluck(n,.2,i*.085));if(first){[0,2,4].forEach(n=>pluck(n,.16,.78,131));puff(4000,.7,.07,{at:.5,q:.6})}},
 coin(n){pluck(n,.11)},no(){tone(170,.1,.13,{to:130})},pick(i){pluck(4+i,.12)},
 shoo(n){puff(1100,.1,.24,{to:3200});pluck(5+n%8,.15)},tapfoe(){puff(700,.07,.25);tone(240,.08,.14)},hurt(){puff(900,.13,.2,{to:300,q:2});tone(300,.15,.09,{to:190,w:'sawtooth'})},
 lost(){for(let i=0;i<5;i++)puff(1900-i*280,.06,.16,{at:i*.05,q:3});tone(330,.45,.12,{to:150,w:'sine'})},mend(){puff(2600,.04,.18,{q:4});puff(2900,.04,.18,{at:.06,q:4});pluck(6,.11,.05)},
 tight(){tone(180,.18,.18,{to:720});pluck(9,.18,.14)},lure(){pluck(11,.07,0,392);pluck(12,.05,.1,392)},ring(){for(const [m,v] of [[1,.25],[2.76,.12],[5.4,.06]])tone(620*m,1.4,v,{w:'sine'})},
 paw(){tone(110,.3,.22,{to:180,w:'sine'})},pat(){tone(120,.16,.3,{to:60,w:'sine'});puff(400,.1,.2)},splash(){puff(900,.22,.22,{to:300})},wrung(){puff(400,.3,.2,{to:2200});pluck(8,.13,.2)},blow(){puff(420,2.6,.3,{to:900,in:.6,q:.7})},
 thaw(){for(let i=0;i<3;i++)tone(1900+i*430,.13,.07,{at:i*.03,w:'sine'})},vgot(n){pluck(3+n,.2);pluck(5+n,.14,.08);pluck(7+n,.1,.16)},snip(){puff(5200,.05,.3,{q:3});puff(3600,.06,.3,{at:.06,q:3})},clack(){puff(3000,.04,.2,{q:5})},glint(){tone(2093,.3,.05,{w:'sine'});tone(3136,.35,.04,{at:.07,w:'sine'})},
 night(){tone(196,1.6,.12,{to:98,w:'sine'});[7,5,4,2,0].forEach((n,i)=>pluck(n,.1,i*.14,196))},dawn(){[0,2,4,7].forEach((n,i)=>pluck(n,.12,i*.1))},outwit(){[4,5,7,9,10,12,14].forEach((n,i)=>pluck(n,.19,i*.1));[0,2,4].forEach(n=>pluck(n,.14,.72,131))},
 yarn(){for(let i=0;i<13;i++)pluck(i,.13,i*.06,196);puff(700,1.2,.14,{to:4000,in:.5,q:.6})},folk(){pluck(7,.16);pluck(9,.16,.13);pluck(8,.16,.26);pluck(11,.18,.39)},gift(){[5,7,9,12].forEach((n,i)=>pluck(n,.18,i*.07))},baa(){tone(330,.5,.13,{w:'sawtooth',to:280});tone(334,.5,.1,{w:'square',to:270})},tool(){[2,4,7,9].forEach((n,i)=>pluck(n,.18,i*.08));puff(3000,.05,.2,{at:.32})},step(){puff(600,.04,.09)},
};
/* the needles far away keep time. By night a slow tune goes with them */
let beatT=0,beatN=0;const music=(dt,night,y)=>{if(!AC||mute)return;beatT-=dt;if(beatT>0)return;beatT=night?.42:.62;const n=beatN++,h=hash(n>>1,y);if(n%2===0){puff(night?2300:2700,.03,night?.045:.022,{q:9});puff(1800,.03,night?.035:.016,{at:.11,q:9})}
 const b=night?147:196,root=[0,0,-2,1,0,3,-2,-1][(n>>3)%8];if(n%8===0)tone(nt(root,b/2),night?3:4,night?.075:.05,{w:'sine',in:.3});if(h<(night?.5:.34)&&n%2===0)pluck(root+(hash(n,3)*6|0),night?.045:.032,0,b*2)};

/* ---- Saving ---- */
const $=s=>document.querySelector(s),KEY='one-ball-of-wool-1',calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let S,D={v:1,mute:false,ends:0,know:{},pats:[],book:[],cloth:0};
const fresh=(pat=0)=>{S=newWorld((Date.now()^(Math.random()*1e9))|0,pat,{book:D.book,tools:D.ends?{tape:1}:{}})};
const good=s=>s&&s.v===1&&Array.isArray(s.c)&&s.c.length===GW*GH&&s.c[HOME]?.i==='home'&&s.c.every(c=>!c||ALL[c.i]&&c.h>=0&&c.l>=1)&&Array.isArray(s.q)&&s.q.every(q=>P[q.i])&&isFinite(s.loops)&&s.y>=1&&s.y<=YARNS&&Array.isArray(s.folk)&&s.folk.every(f=>CR[f.id])&&(!s.hand||s.hand.o?.every(q=>P[q.i]))&&['day','dusk','night','end'].includes(s.ph)&&(s.ph!=='night'||s.plan&&Array.isArray(s.foes))&&s.p&&isFinite(s.p.x+s.p.y)&&Number.isInteger(s.y)&&PAT[s.pat]&&Array.isArray(s.seen)&&s.since&&typeof s.since==='object'&&(!s.plan||Array.isArray(s.plan.o))&&(!s.V||VIS.some(v=>v&&v.k===s.V.k))&&(!s.pin||P[s.pin.i])&&(!s.wish||CR[s.wish.id]&&SIGN[s.wish.f])&&(!s.foes||s.foes.every(f=>f&&f.k));
const load=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.v===1){D={...D,...o,know:o.know||{},pats:o.pats||[],book:(o.book||[]).filter(m=>M[m])};delete D.S;mute=!!D.mute;if(good(o.S)){S=o.S;S.ev=[];S.hold=null;S.tools=S.tools||{};S.warm=S.warm||{};S.book=(S.book||[]).filter(m=>M[m]);return}}}catch{}fresh()};
const save=()=>{try{D.mute=mute;D.book=[...new Set([...D.book,...S.book])];localStorage.setItem(KEY,JSON.stringify({...D,S:{...S,ev:[]}}))}catch{}};

/* ---- The window and the picture ---- */
const cvs=$('#field'),g=cvs.getContext('2d');let W=0,H=0,D_=1,st=0,sb=0,T=0,dark=0,shakeT=0,bg=[],lm=null,lg=null;
const size=()=>{const p=getComputedStyle($('#probe'));st=parseFloat(p.paddingTop)||0;sb=parseFloat(p.paddingBottom)||0;W=Page.innerWidth;H=Page.innerHeight;D_=Math.min(2,window.devicePixelRatio||1);cvs.width=W*D_;cvs.height=H*D_;lm=cv(W/5,H/5);lg=lm.getContext('2d');bg=[];
 $('#loops').style.top=$('#snd').style.top=st+8+'px';$('#say').style.top=st+66+'px';$('#bag').style.top=H-sb-46-76+'px';cam.z=0;if(panel)panel.end?endCard():show(panel.p)};
/* the soft nowhere: a big dim knit, and a sky for the day and the night */
const sky=n=>bg[n]??=(()=>{const c=cv(W,H),q=c.getContext('2d'),y=S.y,A=n?['#141230','#2a2352','#3a2b5c']:[['#8fb7ac','#c9dcc0'],['#c99a86','#efd2ae'],['#7fb1bf','#d3e4d6'],['#a893bb','#ead0cf'],['#d5b26d','#f6e6b8'],['#6f80bd','#c3cbea'],['#a9bdcb','#f3f1ea']][y-1],G=q.createLinearGradient(0,0,0,H);A.forEach((a,i)=>G.addColorStop(i/(A.length-1),a));q.fillStyle=G;q.fillRect(0,0,W,H);
 q.lineCap='round';const s=22;for(let j=0;j*s*.9<H+s;j++)for(let i=0;i*s<W+s;i++){const x=i*s,Y=j*s*.9,k=hash(i,j,n);q.strokeStyle=k<.5?(n?'#ffffff':'#ffffff'):'#1c1430';q.globalAlpha=(n?.022:.05)+k*.02;q.lineWidth=7;q.beginPath();q.moveTo(x+2,Y);q.lineTo(x+s/2-1,Y+s*.8);q.moveTo(x+s-2,Y);q.lineTo(x+s/2+1,Y+s*.8);q.stroke()}
 q.globalAlpha=1;if(n){for(let i=0;i<46;i++){const x=hash(i,1)*W,Y=hash(i,2)*H*.95,r=1+hash(i,3)*1.7;q.strokeStyle='#fff0c0';q.globalAlpha=.25+hash(i,4)*.5;q.lineWidth=1.2;q.beginPath();q.moveTo(x-r*2,Y);q.lineTo(x+r*2,Y);q.moveTo(x,Y-r*2);q.lineTo(x,Y+r*2);q.stroke()}q.globalAlpha=1}
 else for(let i=0;i<7;i++){const x=hash(i,6)*W,Y=(.08+hash(i,7)*.84)*H;q.globalAlpha=.35;for(let j=0;j<4;j++)pom(q,x+(j-1.5)*21,Y+Math.abs(j-1.5)*5,17-Math.abs(j-1.5)*3,'#fdf8ea')}
 return c})();

/* the picture draws back by itself, so that everything fits */
const cam={x:0,y:0,z:0,pan:0};
const tight=()=>H-st-sb<540,lowY=()=>H-sb-46-(S.ph==='night'?26:tight()?96:112);
/* on a wide window the Cat gets room above the cloth */
const wide=()=>W>900,catS=()=>wide()?clamp(H/950,.6,1.15):Math.min(1.15,W/330);
const look=dt=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const add=k=>{const q=quad(k);x0=Math.min(x0,q[0][0],q[3][0]);x1=Math.max(x1,q[1][0],q[2][0]);y0=Math.min(y0,q[0][1]);y1=Math.max(y1,q[2][1])};for(let k=0;k<S.c.length;k++)if(S.c[k])add(k);if(S.ph==='day')for(const k of slots(S))add(k);
 y0-=S.ph==='night'?74:52;y1+=30;const top=st+(S.ph==='night'?(wide()&&S.V?.k==='cat'?66+132*catS():72):(tight()?60:84)+(S.plan?32:0)),bot=lowY(),w=W-20,h=bot-top,z=clamp(Math.min(w/(x1-x0),h/(y1-y0)),.28,clamp(H/715,1.18,1.6)),half=Math.max(0,((x1-x0)*z-w)/2);cam.pan=clamp(cam.pan,-half,half);cam.half=half;
 const X=W/2-(x0+x1)/2*z+cam.pan,Y=(top+bot)/2-(y0+y1)/2*z,a=cam.z?1-Math.exp(-dt*5):1;cam.x=lerp(cam.x,X,a);cam.y=lerp(cam.y,Y,a);cam.z=lerp(cam.z,z,a)};
const at_=(x,y)=>{const p=flat(x,y);return [p[0]*cam.z+cam.x,p[1]*cam.z+cam.y]},atK=k=>{const p=mid(k);return [p[0]*cam.z+cam.x,p[1]*cam.z+cam.y]};
const cellAt=(X,Y)=>{const wy=(Y-cam.y)/cam.z,wx=(X-cam.x)/cam.z;let y=0;while(y<GH&&RY[y+1]<wy)y++;if(wy<0)y=wy/78-.5;else y=y>=GH?GH-1+(wy-RY[GH])/84+.6:y-.5+(wy-RY[y])/(RY[y+1]-RY[y]);const s=RS(clamp(y,0,GH)+.5);return [wx/(100*s)+GW/2-.5,y]};
const nearest=(X,Y,ks,r)=>{let b=-1,d=r;for(const k of ks){const p=atK(k),e=Math.hypot(p[0]-X,(p[1]-Y)*1.15);if(e<d){d=e;b=k}}return b};

/* ---- Bits that fly ---- */
let bits=[],fly=null,anim={},later=[],sayT=0,lastTouch=0,shown=0,combo=0,ripple=[];
const bit=o=>{if(bits.length<240)bits.push({t:0,vx:0,vy:0,l:.8,...o})};
const fluff=(x,y,n,c,v=90)=>{if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9);bit({k:'f',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-30,c,r:2+Math.random()*4,l:.5+Math.random()*.7,a})}};
const num=(x,y,s,c='#ffe59a',z=17)=>bit({k:'n',x,y,vy:-44,s,c,z,l:1});
const after=(t,f)=>later.push({t,f});
const say=(s,big,t=2.4)=>{const e=$('#say');e.innerHTML=s;e.className='on'+(big?' big':'');sayT=t};
const thread=(x,y,n)=>{if(calm)n=Math.ceil(n/3);const C=['#e2574f','#f6b94d','#5fb0c4','#83ad58','#d8789a','#fff3df'];for(let i=0;i<n;i++){const a=-Math.random()*Math.PI,q=120+Math.random()*260;bit({k:'y',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,c:C[i%6],r:7+Math.random()*9,l:1+Math.random()*1,a:Math.random()*TAU,g:300})}};
const STORY=[['Far away: two needles.','Click. Click.'],0,['Somebody out there sneezed.','Rust-coloured wool now.'],['The needles go slower tonight.','Wool the colour of the sea.'],['A shiver ran through all of the wool.','Plum, and it itches a little.'],['Whoever is knitting has hooves.','Straw-coloured wool.'],['Her breath is a small cloud. She is cold.','Midnight wool.'],['White wool. It is still warm.','It is her own.']];
/* everything the rules report becomes something to see and hear */
const events=()=>{for(const e of S.ev){const p=e.x===undefined?[W/2,H/2]:at_(e.x,e.y),k=e.k,f=SFX[k];
 if(k==='pull'){SFX.tug();ball.pull=.42;after(calm?.05:.2,()=>{const g=S.hand?.o.some(o=>o.g);SFX.pop(g);const b=UI().ball;fluff(b[0],b[1]-34,12,YC[S.y],150);if(g){thread(b[0],b[1]-30,26);say('Gold thread!',1,1.6)}if(e.w){num(b[0],b[1]-74,'free!','#fff3df',20)}named()});handT=0}
 else if(k==='sew'||k==='up'){const c=K(e.x,e.y);anim[c]={t:0,k};combo++;f(Math.min(9,e.v));after(.1,()=>{const q=atK(c);num(q[0],q[1]-30*cam.z,'+'+e.v);fluff(q[0],q[1]+10,k==='up'?10:8,groundOf(S.c[c]?.i||'home'),110);if(e.w&&k==='sew')thread(q[0],q[1],14)})}
 else if(k==='made'){const {m,first}=e.w;after(.3,()=>{const q=at_(e.x,e.y);SFX.made(first);anim[K(Math.floor(e.x),Math.floor(e.y))]={t:0,k:'made'};fluff(q[0],q[1]-20,first?30:14,groundOf(m),200);if(first){thread(q[0],q[1]-20,46);say(nameOf(m)+'!',1,2.6);shakeT=.25;rings.push({x:q[0],y:q[1],t:0})}num(q[0],q[1]-46*cam.z,'+'+e.v,'#fff3df',22);bagNew=1})}
 else if(k==='folk'){after(.35,()=>{(e.w==='sheep'?SFX.baa:SFX.folk)();thread(p[0],p[1]-20,24);say(e.w==='sheep'?'A very surprised sheep':CR[e.w].n+' moves in',1,2.2);shy[e.w]=0})}
 else if(k==='wish')shown=T;
 else if(k==='gift'){after(.45,()=>{SFX.gift();thread(p[0],p[1]-20,26);num(p[0],p[1]-50,e.w==='loops'?'+'+e.v:e.w==='gold'?'gold thread':'two more pulls','#fff3df',20)})}
 else if(k==='tuck'){SFX.coin(3);const b=UI().ball;if(e.v)num(b[0]+60,b[1]-20,'+'+e.v)}
 else if(k==='pin')SFX.pick(2);
 else if(k==='shoo'||k==='tapfoe'){SFX[k](S.shook);fluff(p[0],p[1]-14,k==='shoo'?12:6,e.w==='burr'?'#b8a44c':e.w==='bubble'?'#d8f0ff':e.w==='paw'?'#e8a45c':'#cdbfe0',150);D.know[e.w]=(D.know[e.w]||0)+1}
 else if(k==='hurt'){SFX.hurt();anim['h'+K(e.x,e.y)]={t:0,k:'hurt'};fluff(p[0],p[1],5,groundOf(at(S,e.x,e.y)?.i||'home'),70)}
 else if(k==='lost'){SFX.lost();fluff(p[0],p[1],16,groundOf(e.w),130);num(p[0],p[1]-20,'+'+e.v,'#fbf1dc');shakeT=.18}
 else if(k==='tight'||k==='wrung'){SFX[k]();fluff(p[0],p[1],12,k==='tight'?'#fff3df':'#8fd0f0',160);D.know[k==='tight'?'thread':'drop']=(D.know[k==='tight'?'thread':'drop']||0)+1}
 else if(k==='mend'){f();num(p[0],p[1]-18,'+','#c9f0a8',20)}
 else if(k==='ring'){f();rings.push({x:p[0],y:p[1]-20,t:0,r:e.v*100*cam.z})}
 else if(k==='vgot'){f(e.v);fluff(p[0],p[1]-20,14,'#ffe59a',190);D.know[e.w]=(D.know[e.w]||0)+1}
 else if(k==='throw'){SFX.coin(1);D.toss={x:p[0],y:p[1],t:0}}
 else if(k==='thaw'){f();fluff(p[0],p[1],9,'#eaf8ff',120);D.know.frost=(D.know.frost||0)+1}
 else if(k==='heldon'){SFX.tight();D.know.gust=(D.know.gust||0)+1}
 else if(k==='night'){f();if(e.v===1)after(1.2,()=>say(STORY[0][0]+'<small>'+STORY[0][1]+'</small>',0,4));else if(e.w)after(.4,()=>say(VIS.find(v=>v&&v.k===e.w).n,1,2.6))}
 else if(k==='outwit'){f();thread(W/2,H*.4,80);say(e.w==='cold'?'Morning.':VIS.find(v=>v&&v.k===e.w).n+(e.w==='cat'?' curls up':e.w==='snips'?' is all buttoned up':' goes home happy'),1,2.4)}
 else if(k==='smug')say('…and off again, until tomorrow night',0,2.6);
 else if(k==='dawn'){f();const o=e.w;let n=0;const N=o.pay.length,step=Math.min(.09,1.7/N);for(const [c,v] of o.pay){const i=n++;after(.35+i*step,()=>{const q=atK(c);anim[c]={t:0,k:'pay'};num(q[0],q[1]-16*cam.z,'+'+v,'#ffe59a',15);if(i%Math.ceil(N/24)===0)SFX.coin(Math.min(14,i*15/N|0))})}
   after(.5+n*step,()=>{if(o.bonus){num(W/2,H*.42,'Not a stitch lost  +'+o.bonus,'#fff3df',21);SFX.gift()}})}
 else if(k==='yarn'){bg=[];ball.turn=1.6;after(1,()=>{SFX.yarn();const b=UI().ball;thread(b[0],b[1]-20,60);say(STORY[e.v][0]+'<small>'+STORY[e.v][1]+'</small>',0,5)})}
 else if(k==='tool')f();
 else if(k==='end'){ending=0;endStep=0}
 else if(f&&k!=='step')f(e.v);
 if(['dawn','night','made','tool'].includes(k))save()}
 S.ev.length=0};
const rings=[],shy={};let bagNew=0;
const ball={pull:0,turn:0,r:0,press:0};let handT=9;
const named=()=>{const h=held(S);if(h&&handT>=0)say(nameOf(h.i)+(h.g?' in gold thread':''),0,1.8)};

/* ---- Where things are at the bottom ---- */
const UI=()=>{const y=H-sb-46-50,o=S.hand?S.hand.o:[],n=o.length,w=Math.min(88,(W-150)/Math.max(n,1));return {ball:[W/2,y],R:46,card:o.map((_,i)=>[W/2+(i-(n-1)/2)*w,y+2]),w,tuck:[Math.min(W-37,W/2+230),y],pin:W>700?[W/2+294,y]:[W-37,y-68]}};
const ballPic=y=>bake('ball'+y,110,110,55,55,2.4,q=>{const c=YC[y];F(q,0,0,45,45,c,0,{plain:1});q.save();q.clip(el(0,0,45,45));q.lineCap='round';for(let j=0;j<4;j++){q.save();q.rotate([.5,-.9,1.7,2.6][j]);for(let i=-5;i<6;i++){const u=i*8.4;if(j>1&&Math.abs(i)>2)continue;q.strokeStyle=dk(c,.36);q.lineWidth=7;q.beginPath();q.ellipse(0,u-34,58,42,0,.3,Math.PI-.3);q.stroke();q.strokeStyle=i%2?c:lt(c,.16);q.lineWidth=4.8;q.stroke();q.strokeStyle=lt(c,.42);q.lineWidth=1.3;q.setLineDash([4,4]);q.stroke();q.setLineDash([])}q.restore()}
 const G=q.createRadialGradient(-14,-18,6,0,0,50);G.addColorStop(0,'#fff6d855');G.addColorStop(.5,'#fff6d800');G.addColorStop(1,'#1c143088');q.fillStyle=G;q.fillRect(-50,-50,100,100);q.restore()});
const moonPic=()=>bake('moon',110,110,55,55,2.4,q=>{glow(q,0,0,55,'#fff0c0');btn(q,0,0,38,'#f3e3b0')});
const chip=(x,y,s,o={})=>{g.font=`800 ${o.z||14}px ui-rounded,"Segoe UI",system-ui,sans-serif`;const w=g.measureText(s).width+(o.star?17:0)+(o.up?12:0)+11,h=(o.z||14)+7;g.fillStyle=o.c||'#fff6e2';g.strokeStyle='#2a2140';g.lineWidth=2;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill();g.stroke();let X=x-w/2+6;g.fillStyle='#2a2140';if(o.star){star5(X+6,y,7,'#cf4c44');X+=17}if(o.up){g.beginPath();g.moveTo(X,y+1);g.lineTo(X+4.5,y-5);g.lineTo(X+9,y+1);g.closePath();g.moveTo(X,y+6);g.lineTo(X+4.5,y);g.lineTo(X+9,y+6);g.closePath();g.fill();X+=12}g.textAlign='left';g.textBaseline='middle';g.fillText(s,X,y+.5)};
const star5=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-1.571,q=i%2?r*.48:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
const HAND=()=>bake('hand',60,80,18,8,2.4,q=>{PY(q,[[-6,2],[0,-3],[6,2],[7,26],[16,24],[30,30],[33,44],[27,62],[4,62],[-12,42],[-14,34],[-6,36]],'#fbe3c8',.3,{plain:1});B_(q,2,58,29,12,'#cf4c44',4,{plain:1})});

/* ---- Drawing the world ---- */
let best=null,bestKey='';
const offers=()=>{const it=held(S);if(!it||S.ph!=='day')return null;const key=it.i+it.g+S.sewn+'|'+S.pulls+'|'+S.hand.s+'|'+S.total+'|'+S.c.reduce((n,c)=>n+(c?c.l:0),0);if(key!==bestKey){bestKey=key;const o=[];for(let k=0;k<S.c.length;k++){const w=worth(S,it,k);if(w)o.push({k,...w})}const ups=o.filter(q=>q.up||q.over).sort((a,b)=>b.v+(b.m?9:0)-a.v-(a.m?9:0)),cut=new Set(ups.slice(6).map(q=>q.k));for(const q of o)q.quiet=cut.has(q.k);best=o}return best};
const pt=(q,x,y)=>g.setTransform(D_*cam.z,0,0,D_*cam.z,D_*(cam.x+shx),D_*(cam.y+shy_)),scr=()=>g.setTransform(D_,0,0,D_,D_*shx,D_*shy_);let shx=0,shy_=0;
const wob=(x,s=1)=>calm?0:Math.sin(T*1.7*s+x*1.3);
const cloth=(k,c)=>{const G=ground(k,c),a=anim[k];let s=1,dy=0;if(a&&(a.k==='sew'||a.k==='made'||a.k==='up'||a.k==='pay')){const t=a.t;s=a.k==='sew'?1+Math.exp(-t*7)*Math.cos(t*22)*.28:1+Math.exp(-t*8)*Math.sin(t*20)*(a.k==='pay'?.07:.14);}
 const h=anim['h'+k];if(h)dy=Math.sin(h.t*50)*4*Math.exp(-h.t*7);const X=G.x+G.w/2,Y=G.y+G.h/2;if(s!==1||dy){g.save();g.translate(X,Y+dy);g.scale(s,s);g.translate(-X,-Y)}
 if(!S.c[k+GW]||KY(k)===GH-1)g.drawImage(G.hem,G.x,G.hy,G.w,70);
 const m=maxH(S,c),f=clamp(c.h/m,0,1);if(f<1){/* rows that have come undone */const y=G.y+8+(G.h-16)*f;g.save();g.globalAlpha=.9;g.fillStyle='#231c3e';g.fill(outline(k));g.restore();g.save();g.clip(outline(k));g.strokeStyle=lt(groundOf(c.i),.1);g.lineWidth=2.6;g.lineCap='round';for(let r=0,Y=y+6;Y<G.y+G.h-6;Y+=9,r++){g.beginPath();for(let i=0;i<=12;i++){const X=G.x+4+(G.w-8)*i/12,q=Y+(i%2?4:-3)+wob(i+r,2);i?g.lineTo(X,q):g.moveTo(X,q)}g.stroke()}g.restore();g.drawImage(G.c,0,0,G.c.width,G.c.height*(y-G.y)/G.h,G.x,G.y,G.w,y-G.y);
  g.strokeStyle=lt(groundOf(c.i),.35);g.lineWidth=3;g.beginPath();for(let i=0;i<7;i++){const X=G.x+12+(G.w-24)*(i+.5)/7;g.moveTo(X+5,y);g.arc(X,y,5,0,Math.PI)}g.stroke()}
 else g.drawImage(G.c,G.x,G.y,G.w,G.h);
 if(c.fz>.02){g.save();g.globalAlpha=clamp(.35+c.fz*.6,0,.95);g.fillStyle='#d5ecfa';g.fill(outline(k));g.globalAlpha=1;put(g,FO.frost(),X,Y,clamp(.4+c.fz,0,1));g.restore()}
 if(s!==1||dy)g.restore()};
const stand=(k,c)=>{const a=anim[k];let s=1;if(a){const t=a.t;s=a.k==='sew'?(t<.08?0:1+Math.exp(-(t-.08)*7)*Math.cos((t-.08)*18)*-.7):a.k==='made'?1+Math.exp(-t*5)*Math.sin(t*16)*.4:1+Math.exp(-t*8)*Math.sin(t*20)*.16}
 if(s<=0)return;let p=mid(k),big=0;if(c.q!==undefined){const a=mid(k),b=mid(k+GW+1);p=[(a[0]+b[0])/2,(a[1]+b[1])/2+22];big=1}const f=c.h/maxH(S,c),b=topper(c.i,big),z=(big?1.75:1)*RS(KY(k))*(f<.4?.94:1);
 g.save();g.translate(p[0],p[1]+3);g.transform(1,0,wob(k*.7)*.018+(f<.4?wob(k,9)*.03:0),1,0,0);g.scale(z,z*s);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore();
 if((c.i==='windmill'||c.i==='mill')){const h=c.i==='mill'?-44:-38;g.save();g.translate(p[0],p[1]+h*z);g.rotate(T*(S.ph==='night'?1.6:.7));for(let i=0;i<4;i++){g.rotate(TAU/4);put(g,bake('sail',50,24,4,12,Q,q=>PY(q,[[0,-2],[40,-9],[42,6],[0,3]],'#f6c86a',.1)),0,0)}g.restore()}
 if(c.g&&hash(k,(T*1.5)|0)<.3){const u=(T*1.5)%1;g.globalAlpha=Math.sin(u*Math.PI);const o=hash(k,(T*1.5)|0,2);scrStar(p[0]-30+o*60,p[1]-40+hash(k,(T*1.5)|0,4)*50,8);g.globalAlpha=1}};
const scrStar=(x,y,r)=>{g.strokeStyle='#fff3b0';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()};
const critter=f=>{const s=shy[f.id]=(shy[f.id]||0)+dtF,m=mid(f.k),o=folkAt[f.id]??=[m[0],m[1]],i=Object.keys(CR).indexOf(f.id),X=m[0]+[-26,24,8,-20,26,-8,22,-26,18,-14][i]+wob(i*3,.3)*7,Y=m[1]+[14,22,26,24,12,20,8,20,22,14][i],d=Math.hypot(X-o[0],Y-o[1]),v=Math.min(d,dtF*170);if(d>1){o[0]+=(X-o[0])/d*v;o[1]+=(Y-o[1])/d*v}const hop=d>4?Math.abs(Math.sin(T*11))*11:(f.id==='bee'||f.id==='firefly')?14+wob(i,2)*6:Math.max(0,wob(i,.6)-.93)*60,b=crea(f.id);g.save();g.translate(o[0],o[1]-hop);const w=s<1?1+Math.exp(-s*5)*Math.sin(s*16)*.5:1;g.scale((X<o[0]-3?1:X>o[0]+3?-1:1)*.86,.86*w);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore();
 if(S.wish?.id===f.id&&S.ph!=='night'){const y=o[1]-hop-64+wob(4,1.4)*3,x=o[0]+4;g.fillStyle='#fff6e2';g.strokeStyle='#2a2140';g.lineWidth=2.4;g.beginPath();g.ellipse(x,y,21,19,0,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x-9,y+22,3.6,0,TAU);g.fill();g.stroke();put(g,sign(S.wish.f),x,y,1.15)}};
let folkAt={},dtF=0;
const person=()=>{const p=flat(S.p.x,S.p.y),b=hero(S.y),go=S.p.go,h=go?Math.abs(Math.sin(T*12))*9:0;g.save();g.translate(p[0]+(S.p.x===HX&&S.p.y===HY?0:-22),p[1]+20-h);g.rotate(go?Math.sin(T*12)*.07:0);g.scale(1,1+(go?0:wob(2)*.018));g.fillStyle='#1c143044';g.beginPath();g.ellipse(0,h+3,15,5,0,0,TAU);g.fill();g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);if(S.V?.k==='aunt'||S.ph==='night'){g.drawImage(bake('lant',30,40,15,20,2.4,q=>{glow(q,0,0,15);yarn(q,[[0,-14],[0,-8]],'#6b5a78',2.4);B_(q,-6,-8,12,14,'#ffd36b',4,{plain:1,w:2.4})}).c,9,-32,30,40)}g.restore()};
const moth=f=>{const p=f.st==='eat'?flat(f.x,f.y):flat(f.x,f.y);let x=p[0],y=p[1]-(f.st==='eat'?16:38);const a=f.st==='off'?1-f.t/1.1:1;if(a<=0)return;if(f.st==='off'){y-=f.t*170;x+=Math.sin(f.t*9)*20}else if(f.st!=='eat')y+=Math.sin(T*4+f.id)*9;const w=f.st==='eat'?.55+Math.sin(T*9+f.id)*.35:Math.abs(Math.sin(T*15+f.id*2)),s=(f.m>1?1.05+.2*f.m:1)*1.12/Math.max(.8,cam.z*1.3),b=FO.wing();g.save();g.globalAlpha=a;g.translate(x,y);g.scale(s,s);g.rotate(Math.sin(T*2+f.id)*.14);for(const d of [-1,1]){g.save();g.scale(d*(.3+w*.8),1);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore()}put(g,FO.moth(),0,0);if(f.m>1&&f.st!=='off')for(let i=0;i<f.h;i++){g.fillStyle='#ffe59a';g.beginPath();g.arc((i-(f.h-1)/2)*8,-28,2.8,0,TAU);g.fill()}g.restore()};
const gauge=(x,y,v,r=27)=>{g.lineCap='round';g.strokeStyle='#1c143088';g.lineWidth=8;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.strokeStyle='#ffe59a';g.lineWidth=5.5;g.beginPath();g.arc(x,y,r,-1.571,-1.571+TAU*clamp(v,0,1));g.stroke()};
const strand=(a,c,w)=>{g.lineCap=g.lineJoin='round';for(const [k,q] of [[dk(c,.5),w+2.6],[c,w]]){g.strokeStyle=k;g.lineWidth=q;g.beginPath();g.moveTo(...a[0]);for(let i=1;i<a.length-1;i++)g.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);g.lineTo(...a[a.length-1]);g.stroke()}};
const nuis=f=>{const a=f.st==='off'?clamp(1-f.t/.6,0,1):1;if(a<=0)return;const p=f.x===undefined?[0,0]:flat(f.x,f.y);
 if(f.k==='thread'){const c=lt(groundOf(S.c[f.c]?.i||'home'),.3),pull=f.st==='off'?-60*f.t:0,d=f.x<HX?-1:1,s=Math.sin(T*(f.p>0?40:7))*(f.p>0?2:5);g.globalAlpha=a;strand([[p[0]+d*8,p[1]+8],[p[0]+d*52,p[1]-24+s],[p[0]+d*105,p[1]+28-s],[p[0]+d*(260+pull),p[1]+(120)]],c,5.5);g.fillStyle='#fff6e2';g.strokeStyle=dk(c,.5);g.lineWidth=3;g.beginPath();g.arc(p[0]+d*8,p[1]+8,9+Math.sin(T*8)*1.6,0,TAU);g.stroke();g.globalAlpha=1;if(f.st!=='off'&&f.p>0)gauge(p[0],p[1],f.p,34)}
 else if(f.k==='paw'){const up=f.st==='come'?clamp((f.t-.9)/1.2,0,1)*.72:f.st==='eat'?1:1-f.t*2,b=FO.paw(),hit=f.st==='eat'?Math.max(0,Math.sin(f.t*5))*20:0;if(up<=0)return;g.save();g.translate(p[0]+Math.sin(T*3)*3,p[1]+190-up*160-hit);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);if(f.st!=='off')for(let i=0;i<f.h;i++){g.fillStyle='#ffe59a';g.beginPath();g.arc((i-1)*11,-34,3.6,0,TAU);g.fill()}g.restore()}
 else if(f.k==='drop'){if(f.st==='come')put(g,FO.drop(),p[0],p[1]-(1.1-f.t)*330);else{g.globalAlpha=a*.9;put(g,FO.puddle(),p[0],p[1]+4,1+Math.sin(T*6)*.03-(f.p||0)*.5);g.globalAlpha=1;if(f.p>0&&f.st!=='off')gauge(p[0],p[1],f.p,32)}}
 else if(f.k==='burr'){g.globalAlpha=a;put(g,FO.burr(),p[0],p[1]-14-Math.abs(Math.sin(T*7))*8-(f.st==='off'?f.t*160:0),1.1,(f.s?-1:1)*T*4);g.globalAlpha=1}
 else if(f.k==='bubble'){g.globalAlpha=a;const s=f.st==='off'?1+f.t*2:1+Math.sin(T*5+f.id)*.05;put(g,FO.bubble(),p[0]+Math.sin(T*2+f.id)*9,p[1]-16,s*1.15);g.globalAlpha=1;if(f.st!=='off'){const q=flat(f.x,f.ty);g.fillStyle='#1c143055';g.beginPath();g.ellipse(q[0],q[1]+4,20,9,0,0,TAU);g.fill()}}};
const wind_=f=>{const on=f.st==='eat',a=f.st==='off'?0:on?1:f.t/2.2*.5;if(!a)return;g.strokeStyle='#e8f0ff';g.lineCap='round';for(let i=0;i<14;i++){const y=st+70+hash(i,f.id)*(lowY()-st-60),u=((T*(on?1.5:.4)+hash(i,2))%1),x=f.s?W*(1.2-u*1.5):W*(u*1.5-.3),l=70+hash(i,3)*90;g.globalAlpha=a*(S.hold?.3:.65);g.lineWidth=2+hash(i,5)*2.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3,y-9,x+l*.6,y+9,x+l,y);g.stroke()}g.globalAlpha=1};
/* the big ones */
const visitorBack=()=>{const V=S.V;if(!V)return;const gone=V.st==='gone'||V.st==='smug'?clamp(1-V.t/1.4,0,1):clamp(S.t/1.2,0,1);
 if(V.k==='cat'){const b=FO.cat(),s=catS(),x=W/2,y=Math.max(st+(wide()?62+106*s:104),atTop()-26*cam.z)+(1-gone)*190,l=flat(V.x,V.y),lx=clamp((l[0]*cam.z+cam.x-W/2)/W*2,-1,1);put(g,b,x,y,s);g.fillStyle='#1c1430';for(const d of [-42,42]){const nap=V.st==='gone';if(nap){g.lineWidth=4;g.strokeStyle='#1c1430';g.beginPath();g.arc(x+d*s,y-8*s,13*s,.2,Math.PI-.2);g.stroke()}else{g.beginPath();g.ellipse(x+(d+lx*9)*s,y-3*s,(V.st==='chase'?11:6)*s,15*s,0,0,TAU);g.fill()}}}
 if(V.k==='whale'){const x=W/2+Math.sin(S.t*.5)*W*.28,y=Math.max(st+112,atTop()-30*cam.z)-(1-gone)*260+wob(1)*6,s=Math.min(.95,W/360);put(g,FO.whale(),x,y,s)}};
const atTop=()=>{let y=1e9;for(let k=0;k<S.c.length;k++)if(S.c[k])y=Math.min(y,quad(k)[0][1]);return y*cam.z+cam.y};
const visitor=()=>{const V=S.V;if(!V)return;const over=V.st==='gone'||V.st==='smug',up=over?V.t*V.t*160:0,p=flat(V.x,V.y);
 if(V.k==='aunt'){const s=1.05/Math.max(.62,cam.z)*.8,w=V.st==='sit'?.62+Math.sin(T*3)*.2:.5+Math.abs(Math.sin(T*8))*.6,b=FO.awing(),x=p[0],y=p[1]-58*s-up+(V.st==='sit'?0:Math.sin(T*4)*9);g.save();g.translate(x,y);g.scale(s,s);for(const d of [-1,1]){g.save();g.scale(d*w,1);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore()}put(g,FO.aunt(),0,0);g.restore()}
 else if(V.k==='unpick'){const d=V.x<HX?1:-1,br=V.st==='brace',wa=V.st==='warn',h=S.hold&&!over,s=1/Math.max(.62,cam.z)*.85,x=p[0]+d*(84+(br?26:wa?12:h?-12:0))*s+(wa?Math.sin(T*46)*5:0)+(V.st==='come'?(1.6-V.t)*150*d:0)+d*up,y=p[1]-34*s+(br?-8:0);const c=br?'#e2574f':wa?'#f6b94d':'#fff3df';strand([[p[0],p[1]+4],[(p[0]+x-d*64*s)/2,p[1]+(br?0:h?2:26)+(br?Math.sin(T*50)*4:0)],[x-d*64*s,y+2]],c,br?4:6.5);g.save();strand([[x+d*18*s,y-2],[x+d*74*s,y-30*s],[x+d*44*s,y-190*s],[x+d*110*s,y-900*s]],'#5f7f9c',22*s);g.translate(x,y);g.scale(d*s,s);put(g,FO.heron(),0,0);g.restore();
   if(!over&&V.st!=='come'){g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.arc(p[0],p[1],36+Math.sin(T*7)*2,0,TAU);g.stroke();if(br){g.beginPath();g.moveTo(p[0]-13,p[1]-13);g.lineTo(p[0]+13,p[1]+13);g.moveTo(p[0]+13,p[1]-13);g.lineTo(p[0]-13,p[1]+13);g.stroke()}else{g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],h?13:8,0,TAU);g.fill()}}}
 else if(V.k==='cat'){if(V.st==='look'||V.st==='pat'){const n=2.4,u=V.st==='look'?clamp(V.t/n,0,1)*.7:1-V.t,b=FO.paw();g.fillStyle='#1c143066';g.beginPath();g.ellipse(p[0],p[1]+6,36*u+10,18*u+6,0,0,TAU);g.fill();g.save();g.translate(p[0],p[1]-60+(V.st==='pat'?48*(1-V.t):-u*20));g.rotate(Math.PI);g.scale(1.15,1.15);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore()}
   if(D.toss){const q=D.toss;scr();const c=YC[S.y],t=clamp(q.t/.35,0,1),b=UI().ball,x=lerp(b[0],q.x,t)+(q.t>.35?Math.sin(q.t*5)*14:0),y=lerp(b[1],q.y,t)-Math.sin(t*Math.PI)*90;put(g,ballPic(S.y),x,y,.34,q.t*9);if(q.t>.5){const e=clamp((q.t-.5)*4,0,1)*clamp((1.7-q.t)*3,0,1);g.save();g.translate(x+22,y+(1-e)*160+Math.sin(q.t*13)*7);g.rotate(-.2);const bb=FO.paw();g.scale(.9,.9);if(e>0)g.drawImage(bb.c,-bb.ox,-bb.oy,bb.w,bb.h);g.restore()}pt()}}
 else if(V.k==='magpie'){const s=1/Math.max(.62,cam.z)*.85;if(V.st==='glint'){const t=V.t,r=26+Math.sin(T*16)*6;g.strokeStyle='#ffe59a';g.lineWidth=5;g.beginPath();g.arc(p[0],p[1]-10,40-t*5,0,TAU);g.stroke();scrStar(p[0]+4,p[1]-24,r);const u=clamp(t/2,0,1);put(g,FO.magpie(),p[0]+(1-u)*190,p[1]-60-(1-u)*170+Math.sin(T*14)*5,s,Math.sin(T*14)*.08)}else put(g,FO.magpie(),p[0]+(V.st==='sulk'?60:30),p[1]-120-V.t*60-up,s,V.st==='sulk'?.4:0)}
 else if(V.k==='snips'){const s=1/Math.max(.62,cam.z)*.9,op=V.st==='open'?.55:V.st==='jam'?.34:V.st==='walk'?.12+Math.abs(Math.sin(T*8))*.12:V.st==='snip'?0:.1,x=p[0]+(V.st==='jam'?Math.sin(T*50)*4:0),y=p[1]-42*s-up-(V.st==='walk'?Math.abs(Math.sin(T*8))*12:0),b=FO.blade();g.save();g.translate(x,y);g.scale(s,s);g.rotate(Math.PI+(V.st==='walk'?Math.sin(T*8)*.1:0));for(const d of [-1,1]){g.save();g.scale(d,1);g.rotate(op);g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);g.restore()}btn(g,0,8,6,'#f0bf45',2);g.restore();if(V.st==='jam'){g.save();g.translate(x,y+48*s);btn(g,0,0,17,'#e2574f');g.restore()}if(V.st==='open'){g.strokeStyle='#ffe59a';g.lineWidth=5;g.setLineDash([9,7]);g.beginPath();g.arc(x,y+46*s,30,0,TAU);g.stroke();g.setLineDash([])}}};
/* far away */
const farAway=()=>{/* beside the cloth when there is room there, behind it on a phone */const y=S.y,c=.42+y*.075,side=wide()?W/2-H*.33:0,s=side?clamp(side/420,.5,1.45)*c*1.05:Math.min(W,520)/390*c,x=side?side/2+6:W/2,Y=side?H*.5-150*s:st+30+y*4,k=calm?0:Math.sin(T*(dark>.5?7.4:5))*.05,b=NEEDLE();g.globalAlpha=(.2+y*.035)*(dark*.75+.45);if(y>=4){g.save();g.globalAlpha*=.75*(y-3)/4;const q=SHE();put(g,q,x,side?H*.5+30*s:st+212+(7-y)*20,s*(side?1:1.15));g.restore()}put(g,b,x-34*s*2,Y,s*.95,-.62+k);put(g,b,x+34*s*2,Y+6,s*.95,.62-k*.8);g.globalAlpha=1};
const glowPic=()=>keep('glw',()=>{const c=cv(128,128),q=c.getContext('2d'),G=q.createRadialGradient(64,64,4,64,64,64);G.addColorStop(0,'#000');G.addColorStop(.45,'#000a');G.addColorStop(1,'#0000');q.fillStyle=G;q.fillRect(0,0,128,128);return c});
const night_=()=>{if(dark<.02)return;const w=lm.width,h=lm.height,s=w/W;lg.globalCompositeOperation='source-over';lg.clearRect(0,0,w,h);lg.fillStyle=S.y>=7?'#1b2450':'#1a1440';lg.globalAlpha=.56*dark;lg.fillRect(0,0,w,h);lg.globalAlpha=1;lg.globalCompositeOperation='destination-out';const G=glowPic(),L=(x,y,r)=>lg.drawImage(G,(x-r)*s,(y-r)*s,2*r*s,2*r*s);for(const l of lights(S)){const p=l.id>=0?atK(l.id):at_(l.x,l.y);L(p[0],p[1]-22*cam.z,(l.r+.55)*100*cam.z*(1+wob(l.x*3,3)*.03))}const p=at_(S.p.x,S.p.y);L(p[0],p[1]-10,105*cam.z);g.drawImage(lm,0,0,W,H)};
/* in the evening you can see where they will come from */
const signs=()=>{if(!S.plan||S.ph==='night')return;const n=[0,0,0],a=.75+wob(1,1.5)*.2;for(const o of S.plan.o)if(o.k==='moth')n[o.s]++;const Y=st+92;g.globalAlpha=a;for(const [i,x,y] of [[0,Math.max(38,W/2-250),Y],[1,Math.min(W-38,W/2+250),Y],[2,Math.max(38,W/2-250)+(n[0]?72:0),Y]])if(n[i]){put(g,FO.moth(),x,y,1.15);for(const d of [-1,1])put(g,FO.wing(),x,y,1.15,0,d*(.75+wob(i,4)*.2),1);g.globalAlpha=1;chip(x,y+25,['→ ×'+n[i],'×'+n[i]+' ←','↓ ×'+n[i]][i],{c:'#e6d9f0',z:13});g.globalAlpha=a}
 pt();for(const o of S.plan.o){if(o.k==='thread'&&S.c[o.c]){const p=mid(o.c),d=KX(o.c)<HX?-1:1;strand([[p[0]+d*30,p[1]+20],[p[0]+d*48,p[1]+4+wob(o.c,2)*5],[p[0]+d*62,p[1]+34]],'#fff3df',4)}if(o.k==='paw'){const k=lowest(S,o.x);if(k>=0){const p=mid(k);put(g,FO.paw(),p[0],p[1]+92+wob(o.x)*5,.62)}}}scr();
 if(S.plan.V){const v=S.plan.V;g.globalAlpha=.8;const x=Math.min(W-38,W/2+250)-(n[1]?78:0),y=st+96;if(v==='cat')put(g,FO.cat(),x,y,.3);if(v==='whale')put(g,FO.whale(),x,y,.32);if(v==='aunt'){for(const d of [-1,1])put(g,FO.awing(),x,y,.34,0,d,1);put(g,FO.aunt(),x,y,.34)}if(v==='unpick')put(g,FO.heron(),x+8,y,.5);if(v==='magpie')put(g,FO.magpie(),x,y,.65);if(v==='snips')for(const d of [-1,1])put(g,FO.blade(),x,y,.4,d*.4,d,1);if(v==='cold')put(g,FO.frost(),x,y,.7)}g.globalAlpha=1};

/* ---- One picture ---- */
const paint=()=>{shx=shakeT>0&&!calm?Math.sin(T*70)*5*shakeT*3:0;shy_=shakeT>0&&!calm?Math.cos(T*61)*4*shakeT*3:0;scr();g.globalAlpha=1;g.drawImage(sky(0),-6,-6,W+12,H+12);if(dark>0){g.globalAlpha=dark;g.drawImage(sky(1),-6,-6,W+12,H+12);g.globalAlpha=1}
 if(ending>=0){drawEnd();return}
 farAway();visitorBack();
 /* the yarn from the ball to the world */
 const U=UI(),hp=atK(lowest(S,HX)>=0?lowest(S,HX):HOME);if(S.ph==='day'&&!calm)strand([[U.ball[0]+20,U.ball[1]-30],[U.ball[0]+46+wob(1)*8,lerp(U.ball[1],hp[1],.4)],[hp[0]-16+wob(2)*6,lerp(U.ball[1],hp[1],.75)],[hp[0],hp[1]+44*cam.z]],YC[S.y],2.6);
 pt();const of=offers();
 for(const f of S.foes)if(f.k==='paw'&&f.st==='come')nuis(f);
 for(let k=0;k<S.c.length;k++)if(S.c[k])cloth(k,S.c[k]);
 for(const f of S.foes)if(f.k==='drop'&&f.st!=='come')nuis(f);
 if(of){for(const o of of){const c=S.c[o.k],hot=ghost===o.k;if(c&&!hot&&o.quiet)continue;g.save();g.globalAlpha=c?.95:.9;g.setLineDash([10,8]);g.lineDashOffset=-T*14;g.lineWidth=hot?6:3.6;g.strokeStyle=hot?'#ffe59a':c?'#fff3df':'#fffaf0';if(!c){g.fillStyle=hot?'#ffe59a66':'#fffaf02e';g.fill(outline(o.k))}g.stroke(outline(o.k));g.restore()}}
 if(ghost>=0&&of){const h=held(S),p=mid(ghost);if(h){g.globalAlpha=.75;put(g,topper(h.i),p[0],p[1]-4,RS(KY(ghost)));g.globalAlpha=1}}
 const up=[];for(let k=0;k<S.c.length;k++){const c=S.c[k];if(!c||c.q!==undefined&&c.q!==k)continue;up.push([mid(c.q!==undefined?k+GW:k)[1],0,k,c])}for(const f of S.folk)up.push([mid(f.k)[1]+22,1,f]);up.push([flat(S.p.x,S.p.y)[1]+19,2]);up.sort((a,b)=>a[0]-b[0]);for(const u of up)u[1]===0?stand(u[2],u[3]):u[1]===1?critter(u[2]):person();
 for(const f of S.foes)if(f.k==='thread')nuis(f);
 scr();night_();if(S.ph!=='night')signs();pt();
 for(const f of S.foes)if(f.k==='moth')moth(f);else if(f.k==='burr'||f.k==='bubble'||f.k==='drop'&&f.st==='come'||f.k==='paw'&&f.st!=='come')nuis(f);
 visitor();scr();for(const f of S.foes)if(f.k==='gust')wind_(f);
 if(of)for(const o of of){const c=S.c[o.k];if(o.quiet&&ghost!==o.k)continue;const p=atK(o.k);chip(p[0],p[1]+(c?24*cam.z:0),(cam.z<.46?'':'+')+o.v,{star:!!o.m,up:o.up,c:o.m?'#ffe59a':c?'#e4f0d2':'#fff6e2',z:ghost===o.k?18:13})}
 for(const r of rings){const u=r.t/.7;g.globalAlpha=1-u;g.strokeStyle='#ffe59a';g.lineWidth=9*(1-u)+1;g.beginPath();g.arc(r.x,r.y,(r.r||170)*(.2+u*.8),0,TAU);g.stroke()}g.globalAlpha=1;
 hud(U);drawBits();hint(U)};
const drawBits=()=>{for(const b of bits){const u=b.t/b.l;g.globalAlpha=clamp((1-u)*2,0,1);if(b.k==='n'){g.font=`800 ${b.z}px "Iowan Old Style",Palatino,Georgia,serif`;g.textAlign='center';g.textBaseline='middle';const s=b.t<.12?.6+b.t*4.6:1.15-Math.min(.15,(b.t-.12)*2);g.save();const w=g.measureText(b.s).width/2+8;g.translate(clamp(b.x,w,W-w),b.y);g.scale(s,s);g.lineJoin='round';g.strokeStyle='#2a2140';g.lineWidth=5;g.strokeText(b.s,0,0);g.fillStyle=b.c;g.fillText(b.s,0,0);g.restore()}
  else if(b.k==='f'){g.fillStyle=b.c;g.beginPath();g.arc(b.x,b.y,b.r*(1-u*.5),0,TAU);g.fill()}else{g.strokeStyle=b.c;g.lineWidth=3;g.lineCap='round';const a=b.a+b.t*5,c=Math.cos(a)*b.r,s=Math.sin(a)*b.r;g.beginPath();g.moveTo(b.x-c,b.y-s);g.quadraticCurveTo(b.x+s*.8,b.y-c*.8,b.x+c,b.y+s);g.stroke()}}g.globalAlpha=1};
const hud=U=>{const [x,y]=U.ball;
 /* the pulls left today, or how far the night is */
 const cx=W/2,cy=st+31;if(S.ph==='night'){const V=S.V;if(V&&V.k!=='cold'){const n=Math.min(9,V.need),w=Math.min(17,(W-215)/n);for(let i=0;i<n;i++){const on=i<Math.floor(V.got/V.need*n+.01),X=cx+18+(i-(n-1)/2)*w,Y=cy;g.fillStyle=on?'#ffe59a':'#1c143077';g.strokeStyle='#fff3df';g.lineWidth=1.6;g.beginPath();g.arc(X,Y,w*.36,0,TAU);g.fill();g.stroke()}}
   const u=clamp(S.t/S.len,0,1),w=Math.min(150,W-250),Y=V&&V.k!=='cold'?cy+20:cy,X=cx+18;g.lineCap='round';g.setLineDash([1,8]);g.strokeStyle='#fff3df99';g.lineWidth=3.4;g.beginPath();g.moveTo(X-w/2,Y);g.lineTo(X+w/2,Y);g.stroke();g.setLineDash([]);put(g,moonPic(),X-w/2+w*u,Y,.24);pom(g,X+w/2+10,Y,6,'#f6b94d')}
 else if(S.ph!=='end'){const n=Math.max(S.left,dayPulls(S)),w=Math.min(17,(W-190)/n);for(let i=0;i<n;i++){const X=cx+18+(i-(n-1)/2)*w;g.lineCap='round';for(const [c,q] of [['#2a2140',6.5],[i<S.left?YC[S.y]:'#fff6e255',4]]){g.strokeStyle=c;g.lineWidth=q;g.beginPath();g.moveTo(X-4,cy-6);g.lineTo(X,cy+5);g.lineTo(X+4,cy-6);g.stroke()}}for(let i=0;i<NIGHTS;i++){const X=cx+18+(i-1.5)*15,on=i<S.n-1;g.fillStyle=on?'#ffe59a':'#2a214066';g.strokeStyle='#2a2140';g.lineWidth=1.4;g.beginPath();g.arc(X,cy+19,i===NIGHTS-1?5.6:3.8,0,TAU);g.fill();g.stroke()}}
 if(S.ph==='night')return;
 const h=S.hand;if(!h){let s=1,sy=1,oy=0;if(ball.press>0)sy=.9;s+=wob(3,1.2)*.012;if(ball.turn>0)oy=-Math.sin(ball.turn/1.6*Math.PI)*60;if(S.ph==='dusk'){put(g,moonPic(),x,y-4+wob(1)*3,1.12+wob(2,1.4)*.03);return}
   if(S.left>0){g.fillStyle='#1c143044';g.beginPath();g.ellipse(x,y+45,38,9,0,0,TAU);g.fill();put(g,ballPic(S.y),x,y+oy,s,ball.r,1/sy,sy);/* what is next shows as bumps */const n=choices(S);for(let i=0;i<Math.min(n,S.q.length);i++){const q=S.q[i],a=(i-(n-1)/2)*.95-1.571,X=x+Math.cos(a)*24,Y=y+oy+Math.sin(a)*22;g.globalAlpha=.95;g.fillStyle=q.g?'#ffd95e':lt(YC[S.y],.3);g.strokeStyle=YD[S.y];g.lineWidth=2.4;g.beginPath();g.arc(X,Y,13.5,0,TAU);g.fill();g.stroke();g.globalAlpha=1;put(g,sign(famOf(q.i)),X,Y,.86)}}return}
 if(handT<.75)put(g,ballPic(S.y),x,y+40+clamp(handT-.2,0,1)*330,.8,ball.r);
 const t=handT-.2;h.o.forEach((o,i)=>{const [X,Y]=U.card[i],on=h.s===i,k=t<0?0:calm?1:1-Math.exp(-t*8)*Math.cos(t*15),s=(on?.86+wob(1,2)*.012:.66)*Math.max(.01,k)*Math.min(1,U.w/78);if(t<0){/* the tug: wool stretching round something */const u=clamp(handT/.2,0,1);if(i===0){g.save();g.translate(x,y+36-u*52);g.scale(1-u*.2,1+u*.5);put(g,ballPic(S.y),0,0,.62);g.restore()}return}
  const X2=lerp(x,X,clamp(t*7,0,1)),Y2=Y-(on?12:0)-Math.sin(clamp(t*3.5,0,1)*Math.PI)*34;if(on){g.fillStyle='#ffe59a55';g.beginPath();g.arc(X2,Y2-6,47*Math.min(1,U.w/78),0,TAU);g.fill()}put(g,swatch(o.i,o),X2,Y2+4,s,on?wob(1,1.6)*.03:0);put(g,sign(famOf(o.i)),X2+(on?34:26)*Math.min(1,U.w/78),Y2+27,on?.95:.8)});
 if(t>.1){round(U.tuck,22);const tn=h.s==='pin'?0:1+S.y;put(g,ballPic(S.y),U.tuck[0],U.tuck[1],.32);g.strokeStyle='#2a2140';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(U.tuck[0],U.tuck[1],18,-2.4,-.5);g.stroke();g.beginPath();g.moveTo(U.tuck[0]+19,U.tuck[1]-14);g.lineTo(U.tuck[0]+16,U.tuck[1]-7);g.lineTo(U.tuck[0]+10,U.tuck[1]-12);g.stroke();if(tn)chip(U.tuck[0],U.tuck[1]+27,'+'+tn,{z:13});
  if(tool(S,'cushion')){round(U.pin,24,h.s==='pin');if(S.pin)put(g,swatch(S.pin.i,S.pin),U.pin[0],U.pin[1]+5,.4);else put(g,toolPic('cushion'),U.pin[0],U.pin[1],.8)}}};
const round=([x,y],r,on)=>{g.fillStyle='#fbf1dc';g.strokeStyle=on?'#cf4c44':'#2a2140';g.lineWidth=on?4:2.4;g.beginPath();g.arc(x,y,r+2,0,TAU);g.fill();g.stroke()};
/* a drawn hand shows the move, without words, when nobody does anything */
const hint=U=>{if(panel||P0)return;const idle=T-lastTouch,wait=S.night<2?2:S.night<6?5:9;let to=null,hold=0;const nw=k=>(D.know[k]||0)<2;
 if(S.ph==='night'){const V=S.V;let f;if(V&&!V.t0)V.t0=1;if(V&&(D.know[V.k]||0)<2&&V.t>.35){if(V.k==='aunt'&&V.st==='sit'){const k=S.c.map((c,k)=>c&&dist(KX(k),KY(k),V.x,V.y)>=2?k:-1).filter(k=>k>=0)[0];if(k>=0)to=atK(k)}else if(V.k==='unpick'){if(V.st==='calm'){to=at_(V.x,V.y);hold=1}}else if(V.k==='cat'){if(V.st==='look'){const e=wide()?W/2-Math.min(W/2-70,430*cam.z):34;to=[V.lx>3?e:W-e,lowY()-(wide()?56:10)]}}else if(V.k==='magpie'){if(V.st==='glint')to=at_(V.x,V.y)}else if(V.k==='snips'){if(V.st==='open')to=at_(V.x,V.y)}else if(V.k==='whale'){f=S.foes.find(f=>f.k==='bubble'&&f.st!=='off');if(f)to=at_(f.x,f.y)}}
  if(!to)for(f of S.foes){if(f.st==='off'||f.st==='lure'||f.t<.5)continue;if((f.k==='thread'||f.k==='drop'&&f.st==='eat')&&nw(f.k)){to=at_(f.x,f.y);hold=1;break}if(f.k==='gust'&&nw('gust')&&f.t>1){to=[W/2,H*.5];hold=1;break}if((f.k==='moth'||f.k==='burr'||f.k==='paw'&&f.st==='eat')&&(nw(f.k)||idle>6)){const p=at_(f.x,f.y);to=[p[0],p[1]-(f.k==='moth'?26*cam.z:0)];if(to[0]>20&&to[0]<W-20&&to[1]>st+60)break;to=null}}
  if(!to&&nw('frost')){const k=S.c.findIndex(c=>c?.fz>.05);if(k>=0)to=atK(k)}}
 else if(idle>wait&&S.ph!=='end'){if(!S.hand)to=[U.ball[0],U.ball[1]-6];else if(handT>.8){const o=offers()?.slice().sort((a,b)=>b.v+(b.m?20:0)-(b.up||b.over?3:0)-a.v-(a.m?20:0)+(a.up||a.over?3:0))[0];to=o?atK(o.k):U.tuck}}
 if(!to)return;const u=(T*(hold?.55:1.1))%1,d=hold?(u<.15?u/.15:u<.85?1:(1-u)/.15):Math.max(0,Math.sin(u*TAU)),b=HAND();if(d>.6){g.strokeStyle='#fff6e2';g.lineWidth=3.5;g.globalAlpha=.8;g.beginPath();g.arc(to[0],to[1],hold?13+u*20:12+d*9,0,TAU);g.stroke();g.globalAlpha=1}put(g,b,to[0]+3,to[1]+16-d*12,1.05,-.12)};

/* ---- Fingers ---- */
let P0=null,ghost=-1,panel=null,ending=-1,endStep=0,paused=false;
const hitCircle=(p,x,y,r)=>Math.hypot(p[0]-x,p[1]-y)<=r;
const what=(x,y)=>{const U=UI();if(S.ph==='day'&&S.hand){if(handT<.24)return {k:'wait'};if(hitCircle(U.tuck,x,y,29))return {k:'tuck'};if(tool(S,'cushion')&&hitCircle(U.pin,x,y,29))return {k:'pin'};for(let i=0;i<U.card.length;i++)if(Math.abs(U.card[i][0]-x)<U.w/2&&Math.abs(U.card[i][1]-y)<54)return {k:'card',i};const o=offers().map(q=>q.k),k=nearest(x,y,o,Math.max(38,62*cam.z));if(k>=0)return {k:'slot',s:k};return {k:'none'}}
 if(S.ph==='day'||S.ph==='dusk'){if(hitCircle(U.ball,x,y,66)||S.night===0&&S.sewn===0)return {k:'ball'};const c=nearest(x,y,S.c.map((c,k)=>c?k:-1).filter(k=>k>=0),58*cam.z+8);if(c>=0)return {k:'cell',c};return y>lowY()&&Math.abs(x-U.ball[0])<150?{k:'ball'}:{k:'none'}}
 return {k:'night'}};
const foeAt=(x,y)=>{let b=null,d=46;for(const f of S.foes){if(f.st==='off'||f.x===undefined||f.k==='thread'||f.k==='drop')continue;if(f.k==='paw'&&f.st==='come'&&f.t<.9)continue;const p=at_(f.x,f.y),z=cam.z;let q=p[1];if(f.k==='moth')q-=(f.st==='eat'?16:38)*z;else if(f.k==='burr'||f.k==='bubble')q-=16*z;else if(f.k==='paw')q+=(f.st==='eat'?18:70)*z;const e=Math.hypot(p[0]-x,q-y)-(f.k==='paw'?16:0)-(f.st==='lure'?-16:0);if(e<d){d=e;b=f}}return b};
const undo=()=>{P0=null;ghost=-1;S.hold=null;ball.press=0};
const down=e=>{if(e.button>0)return;wake();if(P0)return;lastTouch=T;const x=e.clientX,y=e.clientY;if(ending>=0){P0={id:e.pointerId,x,y,x0:x,y0:y,t:T,w:{k:'end'}};return}const w=what(x,y);P0={id:e.pointerId,x,y,x0:x,y0:y,t:T,w};if(w.k==='slot')ghost=w.s;if(w.k==='ball'){ball.press=1;if(S.ph==='day')SFX.step()}if(w.k==='night'){const c=cellAt(x,y);S.hold={x:c[0],y:c[1]}}};
const move=e=>{const p=P0;if(!p||e.pointerId!==p.id)return;p.x=e.clientX;p.y=e.clientY;lastTouch=T;const dx=p.x-p.x0,dy=p.y-p.y0;
 /* early on, a stroke up or down belongs to somebody else. After a quarter of a second a drifting thumb is just a thumb */
 if(T-p.t<.25&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){undo();return}
 if(p.w.k!=='night'&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)){if(cam.half>0){if(p.lx===undefined)p.lx=p.x;cam.pan+=p.x-p.lx;p.lx=p.x;p.drag=1;ghost=-1;ball.press=0}else if(p.w.k==='slot'){const w=what(p.x,p.y0);if(w.k==='slot'){p.w=w;ghost=w.s}}}
 if(p.w.k==='night'&&S.hold&&Math.abs(dx)>70)S.hold.x=cellAt(p.x,p.y0)[0]};
const lift=e=>{const p=P0;if(!p||e.pointerId!==p.id)return;const w=p.w;undo();lastTouch=T;if(p.drag||panel)return;if(w.k==='end'){endTap();return}act(w,p.x0,p.y0,T-p.t);events()};
const act=(w,x,y,t=0)=>{if(w.k==='ball'){if(S.ph==='dusk'){dusk(S);later=later.filter(l=>l.t<.3)}else if(S.ph==='day'){if(pull(S))save()}}
 else if(w.k==='card'){if(S.hand.s!==w.i){choose(S,w.i);SFX.pick(w.i)}named()}else if(w.k==='tuck'){tuck(S);save()}else if(w.k==='pin'){pinIt(S);named();save()}
 else if(w.k==='slot'){const it=held(S),U=UI(),from=S.hand.s==='pin'?U.pin:U.card[S.hand.s],i=it&&{...it};if(place(S,w.s)){fly={i,f:from,k:w.s,t:0};save()}else SFX.no()}
 else if(w.k==='cell'){S.p.tx=KX(w.c);S.p.ty=KY(w.c);anim[w.c]={t:0,k:'pay'};SFX.step();if(w.c!==HOME)say(nameOf(S.c[w.c].i),0,1.4)}
 else if(w.k==='night'&&S.ph==='night'&&!S.over){if(S.V?.k==='snips'&&['open','walk','snip'].includes(S.V.st)){const p=at_(S.V.x,S.V.y);if(hitCircle([p[0],p[1]-10],x,y,56)){tapV(S);return}}
  if(S.V?.k==='magpie'&&S.V.st==='glint'){const p=at_(S.V.x,S.V.y);if(hitCircle([p[0],p[1]-12],x,y,46)){tapAt(S,S.V.x,S.V.y);return}}
  const f=foeAt(x,y);if(f&&f.st!=='lure'){tapFoe(S,f.id);return}if(t>.4)return;const c=cellAt(x,y);let k=nearest(x,y,S.c.map((c,k)=>c?k:-1).filter(k=>k>=0),S.V?.k==='cat'?46*cam.z:56*cam.z+6);if(k>=0)tapAt(S,KX(k),KY(k));else if(S.V?.k==='cat'){/* a throw lands where the finger was, also just beside a patch */const q=[clamp(c[0],-3,GW+2),c[1]];if(at(S,Math.round(q[0]),Math.round(q[1])))q[0]+=q[0]>Math.round(q[0])?.51:-.51;if(at(S,Math.round(q[0]),Math.round(q[1])))q[1]=GH+.6;tapAt(S,q[0],q[1])}}};
cvs.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',lift);window.addEventListener('pointercancel',e=>{if(P0&&e.pointerId===P0.id)undo()});window.addEventListener('blur',()=>undo());
/* keys: space pulls, arrows sideways walk through the places, enter sews */
let keyI=0;window.addEventListener('keydown',e=>{if(panel){if(e.key==='Escape')shut();return}if(e.target!==cvs&&e.target.tagName==='BUTTON')return;wake();lastTouch=T;const o=S.ph==='day'&&S.hand&&handT>.24?offers():null;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(!o?.length)return;keyI=(keyI+(e.key==='ArrowRight'?1:-1)+o.length)%o.length;ghost=o[keyI].k}else if(e.key==='Backspace'&&o){act({k:'tuck'});ghost=-1;events()}else if(/^[123]$/.test(e.key)&&o){act({k:'card',i:Math.min(S.hand.o.length-1,e.key-1)});ghost=-1}else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(ending>=0)endTap();else if(o){if(ghost>=0){act({k:'slot',s:ghost});ghost=-1}}else if(S.ph!=='night')act({k:'ball'});events()}});

/* ---- The knitting bag: tools, things made, who lives here, what is in the ball. Pages, never a list to scroll ---- */
const TP={hook:q=>{yarn(q,[[-14,18],[6,-10],[12,-18],[6,-22],[1,-16]],'#b9bfd2',6)},darner:q=>{F(q,0,-6,15,12,'#c78b4c');yarn(q,[[0,4],[0,22]],'#a5662c',7)},tape:q=>{F(q,-2,0,16,16,'#f0bf45');F(q,-2,0,6,6,'#a5662c',0,{plain:1});B_(q,2,8,22,9,'#fbf3e0',2,{plain:1})},thimble:q=>{q.scale(.72,.72);q.translate(0,20);TOP.thimble(q)},cushion:q=>{F(q,0,4,19,14,'#d5473f');for(const [x,y,c] of [[-8,-12,'#fbf3e0'],[2,-16,'#5fb0c4'],[10,-10,'#f0bf45']]){yarn(q,[[x*.6,2],[x,y]],'#ccd3e0',2);dots(q,[[x,y,4]],c)}},beads:q=>{for(let i=0;i<8;i++){const a=i/8*TAU;F(q,Math.cos(a)*15,Math.sin(a)*13,5.4,5.4,['#5fb0c4','#e2574f','#f0bf45','#83ad58'][i%4],0,{plain:1,w:2})}},threader:q=>{PY(q,[[0,-20],[12,-6],[0,8],[-12,-6]],'#ccd3e0',.1);F(q,0,14,10,8,'#5fb0c4')},bobbin:q=>{B_(q,-15,-20,30,8,'#c78b4c',3);B_(q,-11,-12,22,24,'#8a5a9c',3);B_(q,-15,12,30,8,'#c78b4c',3)},wick:q=>{q.scale(.7,.7);q.translate(0,34);TOP.lamp(q)}};
const toolPic=k=>bake('tool'+k,56,56,28,28,3,q=>TP[k](q));
const copy=(b,w,h)=>{const c=cv(w*2,h*2),q=c.getContext('2d');q.scale(2,2);const sw=b.h===166,s=sw?Math.min(w/108,h/122):Math.min(w/b.w,h/b.h);q.drawImage(b.c,(w-b.w*s)/2,sw?h-(b.h-4)*s:(h-b.h*s)/2,b.w*s,b.h*s);return c};
const canBuy=k=>{const c=TOOLS[k].c[tool(S,k)];return c!==undefined&&S.loops>=c};
const needs=m=>{const r=M[m][6];if(r.sq)return Array(4).fill(r.sq);return [r.a,...r.n.flatMap(([w,n])=>Array(n).fill(w))]};
const gridH=()=>Math.min(276,H-st-sb-46-204-(tight()?6:62)),rows=()=>gridH()<230?2:3;
const pagesOf=()=>{const o=[],split=(h,a,n,H,per)=>{for(let i=0;i<a.length;i+=per)o.push({h,n,H,it:a.slice(i,i+per)})};
 split('Tools',TOOLK.map(k=>({k,t:'tool',l:TOOLS[k].n})),3,46,3*rows());const mk=MADE.filter(m=>M[m][1]<=Math.min(7,S.y+0));split('Made so far: '+S.book.length+' of '+MADE.length,mk.map(k=>({k,t:'made',l:S.book.includes(k)?nameOf(k):'?'})),4,52,4*rows());split('Who lives here',Object.keys(CR).map(k=>({k,t:'folk',l:S.folk.some(f=>f.id===k)?CR[k].n:'?'})),4,52,4*rows());
 const od=odds(S).sort((a,b)=>b[1]-a[1]);split('What is in the ball',od.map(([k,v])=>({k,t:'odd',l:(v*100).toFixed(1)+'%'})),4,52,4*rows());return o};
const more=it=>{if(!it)return '';const wrap=(b,s,x='')=>`<div><b>${b}</b>${s}</div>${x}`;if(it.t==='tool'){const n=tool(S,it.k),c=TOOLS[it.k].c[n];return wrap(TOOLS[it.k].n+(n?' '+'I'.repeat(n):''),TOOLS[it.k].d,c===undefined?'':`<button class="go" id="buy" ${S.loops<c?'disabled':''}>${c}</button>`)}
 if(it.t==='made'){const ok=S.book.includes(it.k);return wrap(ok?nameOf(it.k):'Not made yet',ok?'+'+M[it.k][3]+' each morning, and more in good company':'')+`<div class="need" style="flex:none"></div>`}
 if(it.t==='folk'){const f=CR[it.k],ok=S.folk.some(q=>q.id===it.k);return wrap(ok?f.n:'Somebody is looking for a home',!ok?(S.y<(f.y||1)?'Not before the '+YARN[f.y].n.toLowerCase()+' wool':''):{earn:'Brings more loops every morning',eat:'Chases moths off at night',light:'Carries a light around',mend:'Mends rows at night',tease:'Keeps the paws busy',dry:'Dries what gets wet',chase:'Runs after burrs and paws'}[f.help])+(ok?'':`<div class="need" style="flex:none"></div>`)}
 return wrap(nameOf(it.k)+' +'+P[it.k][3],(Object.keys(P[it.k][4]).length?'More beside <span class="need in"></span>':'')+'<br>Gold thread: 1 in 14, never more than 18 apart')};
const show=(p=0,sel=null)=>{const pg=pagesOf();p=clamp(p,0,pg.length-1);panel={p,n:pg.length};undo();const q=pg[p],el_=$('#paper'),gh=gridH();$('#sheet').className='on';sel??=q.it.find(i=>i.t==='tool'&&canBuy(i.k))?.k??q.it[0]?.k;const it=q.it.find(i=>i.k===sel);
 el_.innerHTML=`<button id="x" aria-label="Close">✕</button><h2>${q.h}</h2><div class="grid" style="--n:${q.n};--h:${Math.min(q.H,gh/rows()-40)}px;height:${gh}px"></div><div class="more">${more(it)}</div><div class="turn"><button data-t="-1" aria-label="Back">‹</button><span>${pg.map((_,i)=>`<i class="${i===p?'on':''}"></i>`).join('')}</span><button data-t="1" aria-label="Next">›</button></div>`;
 const G=el_.querySelector('.grid');for(const i of q.it){const b=document.createElement('button');const off=i.t==='made'&&!S.book.includes(i.k)||i.t==='folk'&&!S.folk.some(f=>f.id===i.k);b.className='cell'+(i.k===sel?' on':'')+(off?' off':'')+(i.t==='tool'&&canBuy(i.k)?' can':'');b.append(copy(i.t==='tool'?toolPic(i.k):i.t==='folk'?crea(i.k):swatch(i.k),76,52),i.l);b.setAttribute('aria-label',i.l);b.addEventListener('click',()=>{SFX.pick(1);show(p,i.k)});G.append(b)}
 const nd=el_.querySelector('.need');if(nd&&it){let a=[],plus='';if(it.t==='made')a=needs(it.k);else if(it.t==='folk'){a=[CR[it.k].w[0]];plus='×'+CR[it.k].w[1]}else a=Object.keys(P[it.k][4]);for(const w of a)nd.append(copy(w.length===1?sign(w):swatch(w),a.length>3?28:36,40));if(it.t!=='odd')nd.querySelectorAll('canvas').forEach(c=>c.style.width=(a.length>3?28:36)+'px');nd.append(plus)}$('#buy')?.prepend(copy(loopPic(),19,19));
 $('#x').addEventListener('click',shut);$('#buy')?.addEventListener('click',()=>{if(buy(S,sel)){events();save();show(p,sel);coins()}});for(const b of el_.querySelectorAll('[data-t]'))b.addEventListener('click',()=>{SFX.pick(0);show((p+ +b.dataset.t+pg.length)%pg.length)});
 el_.style.top=st+(tight()?6:62)+'px'};
const shut=()=>{panel=null;$('#sheet').className='';$('#paper').innerHTML='';lastTouch=T};
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet')&&ending<0)shut()});
/* a stroke over a button is a swipe, not a press */
let stroke=null;window.addEventListener('pointerdown',e=>{stroke=[e.clientX,e.clientY,0]},true);window.addEventListener('pointermove',e=>{if(stroke&&Math.abs(e.clientY-stroke[1])>10&&Math.abs(e.clientY-stroke[1])>Math.abs(e.clientX-stroke[0]))stroke[2]=1},true);window.addEventListener('click',e=>{if(stroke?.[2]&&e.detail){e.stopPropagation();e.preventDefault()}},true);
let sx=null;$('#sheet').addEventListener('pointerdown',e=>{sx=[e.clientX,e.clientY]});window.addEventListener('pointerup',e=>{if(sx&&panel&&ending<0){const dx=e.clientX-sx[0];if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(e.clientY-sx[1]))show((panel.p+(dx<0?1:-1)+panel.n)%panel.n)}sx=null});window.addEventListener('pointercancel',()=>{sx=null});
$('#bag').addEventListener('click',()=>{wake();bagNew=0;if(ending<0&&S.ph!=='night'){SFX.pick(2);show(0)}});
const ear=()=>{$('#snd').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="#2a2140" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="#2a2140"/>${mute?'<path d="M16 9l5 6M21 9l-5 6"/>':'<path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/>'}</svg>`;$('#snd').setAttribute('aria-pressed',String(!mute))};
const setMute=v=>{mute=!!v;if(mute)AC?.suspend().catch(()=>{});else wake();ear();save()};$('#snd').addEventListener('click',()=>setMute(!mute));
const loopPic=()=>bake('loop',30,30,15,15,3,q=>{yarn(q,[[-9,9],[-13,-6],[0,-13],[13,-6],[7,8],[-3,6]],'#e2574f',4.5)});
let coinShown=-1;const coins=()=>{const n=S.loops;if(coinShown<0)coinShown=n;if(coinShown!==n){const d=n-coinShown;coinShown+=Math.abs(d)<3?d:Math.trunc(d*.2)||Math.sign(d)}const e=$('#loops');if(!e.firstChild){e.append(copy(loopPic(),26,26),document.createElement('span'))}const t=String(coinShown);if(e.lastChild.textContent!==t)e.lastChild.textContent=t};

/* ---- The end: who was knitting ---- */
let quilt=null,endUp=0;const makeQuilt=()=>{const w=GW*100*1.06,h=RY[GH]+90,s=.8,c=cv(w*s,h*s),o=g_();function g_(){return c.getContext('2d')}o.scale(s,s);o.translate(w/2,60);for(let k=0;k<S.c.length;k++)if(S.c[k]){const G=ground(k,S.c[k]);o.drawImage(G.c,G.x,G.y,G.w,G.h)}for(let k=0;k<S.c.length;k++){const q=S.c[k];if(!q||q.q!==undefined&&q.q!==k)continue;const b=topper(q.i,q.q!==undefined),p=q.q!==undefined?mid(k+GW):mid(k),z=q.q!==undefined?1.75:1;o.drawImage(b.c,p[0]-b.ox*z+(z>1?50:0),p[1]-b.oy*z,b.w*z,b.h*z)}return {c,w,h}};
const LINES=[['The clicking has stopped.',''],['There she is.','She has been knitting all this time, with her own wool.'],['She gave all of it away.','Every single stitch.'],['And it was a cold night.',''],['','']];
const drawEnd=()=>{const t=ending,s=Math.min(W/430,(H-st-sb-46)/760),x=W/2,Y=st+(H-st-sb-46)*.5-endUp*165*s,b=SHE(),sh=endStep<4?Math.sin(T*38)*2.2:0,e=clamp(t/1.6,0,1),n=NEEDLE();g.fillStyle='#fff6e2';g.globalAlpha=.25*(endStep>=4?1:.2);g.fillRect(0,0,W,H);g.globalAlpha=1;
 if(endStep===0){const k=1+t*.05;put(g,n,x-90*s,Y-190*s,s*k,-.5);put(g,n,x+90*s,Y-184*s,s*k,.5)}
 else{const a=endStep===1?e:1;g.globalAlpha=a;put(g,b,x+sh,Y,s*(endStep===1?.8+e*.2:1));if(endStep<4){put(g,n,x-150*s,Y-30*s,s*.7,-.9);put(g,n,x+172*s,Y-16*s,s*.7,.9);if((T%2.4)<1.1){const u=(T%2.4)/1.1;g.globalAlpha=(1-u)*.6;pom(g,x-60*s-u*70*s,Y-26*s-u*18,8+u*16,'#ffffff')}}g.globalAlpha=1;
  if(endStep>=4){quilt??=makeQuilt();const u=clamp(t/2.2,0,1),v=u*u*(3-2*u),q=quilt,w=290*s,h=230*s,cx=x+6*s,cy=Y+34*s;/* the whole world, laid over her back */
   if(v<1){const z=lerp(cam.z,w/q.w,v);g.save();g.translate(lerp(x,cx,v),lerp(H*.42,cy,v)-Math.sin(v*Math.PI)*70);g.rotate(Math.sin(v*Math.PI)*.1);g.drawImage(q.c,-q.w*z/2,-q.h*z*.5,q.w*z,q.h*z*lerp(1,.8,v));g.restore()}
   else{const N=48;for(let i=0;i<N;i++){const a=(i+.5)/N*2-1,dy=(1-Math.sqrt(Math.max(0,1-a*a*.86)))*88*s+Math.sin(T*1.4+i*.2)*1.4,hh=h*(.88+.12*Math.cos(a*3));g.drawImage(q.c,q.c.width*i/N,0,q.c.width/N+1,q.c.height,cx-w/2+w*i/N,cy-h*.5+dy,w/N+1,hh)}
    /* her head goes in front of it, the wool stays round her neck */g.save();g.beginPath();g.ellipse(x-28*s,Y-66*s,82*s,82*s,0,0,TAU);g.clip();put(g,b,x,Y,s);g.restore();const m=clamp(t-2.4,0,1);g.globalAlpha=m;g.fillStyle='#8a6a68';for(const d of [-50,-8]){g.beginPath();g.ellipse(x+d*s,Y-68*s,15*s,16*s,0,0,TAU);g.fill()}g.strokeStyle='#3a2430';g.lineWidth=4*s;g.lineCap='round';for(const d of [-50,-8]){g.beginPath();g.arc(x+d*s,Y-72*s,10*s,.3,Math.PI-.3);g.stroke()}g.globalAlpha=1;
    const pz=s*.9,h_=hero(7);put(g,h_,x+92*s,Y-44*s+wob(1,2)*2,pz)}}}
 drawBits()};
const endSay=()=>{const l=LINES[endStep];if(endStep<4)say(l[0]+(l[1]?`<small>${l[1]}</small>`:''),1,99)};
const endTap=()=>{if(ending<.7||panel||endStep>=4)return;endStep++;ending=0;if(endStep===4){$('#say').className='';SFX.yarn();after(2.3,()=>{SFX.outwit();SFX.baa();thread(W/2,H*.4,90);say('It fits.',1,4)});after(6.2,endCard)}else{SFX.pick(endStep);endSay()}};
const endCard=()=>{if(ending<0)return;if(!D.counted){D.counted=1;D.ends++;if(!D.pats.includes(S.pat))D.pats.push(S.pat);save()}panel={p:0,n:1,end:1};const p=$('#paper');$('#sheet').className='on';$('#sheet').style.background='none';p.innerHTML=`<h2 style="margin-right:4px">She casts on a new square</h2><p style="margin:0 4px;font-size:14px">${S.night} nights. ${count(S,()=>1)} patches in her blanket. ${S.book.length} of ${MADE.length} things made.</p><div class="next"></div>`;const n=p.querySelector('.next');
 const add=(b,t,d,f)=>{const q=document.createElement('button');q.append(copy(b,52,50));const s=document.createElement('span');s.innerHTML=`<b>${t}</b>${d}`;q.append(s);q.addEventListener('click',()=>{if(T-born>.7)f()});n.append(q)},born=T;
 [1,2,3].forEach((i,j)=>add(swatch(['maze','ice','bridge'][j]),PAT[i].n+(D.pats.includes(i)?' ✓':''),PAT[i].d,()=>begin(i)));add(crea('sheep'),'Stay here','This world goes on, night after night',()=>{stay(S);D.counted=0;closeEnd()});
 p.style.top=Math.max(st+60,H-sb-46-10-p.offsetHeight)+'px'};
const closeEnd=()=>{ending=-1;endStep=0;quilt=null;$('#sheet').style.background='';shut();bg=[];cam.z=0;bits=[];folkAt={};save()};
const begin=i=>{fresh(i);bestKey='';D.counted=0;coinShown=0;anim={};later=[];cache.forEach((_,k)=>{if(k[0]==='g'&&k[1]===',')cache.delete(k)});closeEnd();say(PAT[i].n+'<small>'+PAT[i].d+'</small>',1,4)};

/* ---- The loop: the only clock there is ---- */
let slips=0,raf=0,last=0,acc=0,saveT=0,endSaid=0;
const tick=dt=>{T+=dt;dtF=dt;if(handT<9)handT+=dt;ball.pull=Math.max(0,ball.pull-dt);ball.turn=Math.max(0,ball.turn-dt);if(ball.pull>0)ball.r+=dt*3;shakeT=Math.max(0,shakeT-dt);if(D.toss&&(D.toss.t+=dt)>1.8)delete D.toss;
 if(!panel&&ending<0){acc=Math.min(acc+dt,.1);while(acc>=DT){acc-=DT;step(S);if(S.ph==='end')break}events()}
 for(const l of later)l.t-=dt;const go=later.filter(l=>l.t<=0);if(go.length){later=later.filter(l=>l.t>0);for(const l of go)l.f()}
 for(const k in anim)if((anim[k].t+=dt)>1.2)delete anim[k];for(const r of rings)r.t+=dt;while(rings[0]?.t>.7)rings.shift();
 for(const b of bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.g||0)*dt;if(b.k==='f'){b.vx*=1-2.5*dt;b.vy*=1-2.5*dt}}bits=bits.filter(b=>b.t<b.l);
 if(sayT>0&&(sayT-=dt)<=0)$('#say').className=$('#say').className.replace('on','');
 const n=S.ph==='night'&&!S.over?1:S.ph==='dusk'?.5:S.ph==='day'&&S.plan?.22:0;dark+=(n-dark)*(1-Math.exp(-dt*1.8));
 if(ending>=0){ending+=dt;if(endStep===0&&!endSaid){endSaid=1;sayT=0;endSay()}if(endStep===4&&ending>7&&!panel)endCard()}else endSaid=0;endUp+=((panel?.end?1:0)-endUp)*(1-Math.exp(-dt*3));
 if((saveT+=dt)>5){saveT=0;if(S.ph==='night')save()}
 look(dt);coins();$('#bag').classList.toggle('new',S.ph!=='night'&&(bagNew>0&&S.night<3||TOOLK.some(canBuy)));$('#bag').style.display=S.ph==='night'||ending>=0?'none':'';$('#loops').style.display=ending>=0?'none':'';music(dt,S.ph==='night',S.y)};
const frame=t=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);last=t;try{tick(dt);paint();slips=0}catch(e){console.error(e);if(++slips>5){slips=0;fresh();anim={};later=[];folkAt={};ending=-1;panel=null;$('#sheet').className=''}}};
const pause=()=>{if(paused)return;paused=true;undo();save();cancelAnimationFrame(raf);AC?.suspend().catch(()=>{})};
const resume=()=>{if(!paused)return;paused=false;last=performance.now();if(!mute)AC?.resume().catch(()=>{});raf=requestAnimationFrame(frame)};
const told=()=>`One Ball of Wool, ${PAT[S.pat].n.toLowerCase()}: ${S.ph==='night'?'night':'day'} ${S.night+1}, ${YARN[S.y].n.toLowerCase()} wool (${S.y} of 7), ${count(S,()=>1)} patches, ${S.book.length} of ${MADE.length} things made. Living there: ${S.folk.map(f=>CR[f.id].n.toLowerCase()).join(', ')||'nobody yet'}.${S.V?' '+VIS.find(v=>v&&v.k===S.V.k).n+' is visiting.':''}`;
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',()=>save());window.addEventListener('pageshow',()=>{if(!document.hidden)resume()});window.addEventListener('resize',()=>size());
load();$('#bag').append(copy(bake('bagp',50,50,25,25,3,q=>{yarn(q,[[-11,-6],[-8,-20],[8,-20],[11,-6]],'#8a623f',4);PY(q,[[-19,-8],[19,-8],[15,18],[-15,18]],'#cf4c44',.2);F(q,-6,-9,8,7,'#5fb0c4');F(q,8,-9,7,6,'#f0bf45');B_(q,-19,-6,38,7,'#e2847a',3,{plain:1})}),40,40));
ear();size();if(S.ph==='end'){ending=0}raf=requestAnimationFrame(frame);



/* own.js */
// One Ball of Wool: what the feed needs to know (see shared/page.js).
let kept=null,next=0,goal=null,grabbed=null;
/* the best thing to do with what is in the hand: which patch, and where */
const bestMove=()=>{let b=null;S.hand.o.forEach((it,i)=>{for(let k=0;k<S.c.length;k++){const w=worth(S,it,k);if(!w)continue;const v=w.v+(w.m?30:0)-(w.up||w.over?4:0)-dist(KX(k),KY(k),HX,HY)*.3;if(!b||v>b.v)b={v,i,k}}});return b};
const forget=()=>{undo();later=[];anim={};folkAt={};fly=null;goal=grabbed=null;bestKey='';coinShown=-1;handT=9;bagNew=0;ball.pull=ball.turn=ball.press=0;rings.length=0;for(const k in shy)delete shy[k];sayT=0;$('#say').className='';cache.forEach((_,k)=>{if(k[0]==='g'&&k[1]===',')cache.delete(k)})};
/* a small world with two nights behind it, sewn by the game's own rules */
const sewn=()=>{S=newWorld((Date.now()^Math.random()*1e9)|0,0,{book:[],tools:{tape:1}});
 while(S.night<2){while(S.ph==='day'){pull(S);const b=bestMove();if(b){choose(S,b.i);place(S,b.k)}else tuck(S)}S.ok=1;S.fell=0;S.had=count(S,()=>1);dawn(S)}
 S.ev=[];forget();bg=[];bits=[];dark=0;cam.z=cam.pan=0;next=T+.3};
/* by day: pull, look, sew. By night: shake the moths off, hold what comes loose, and lead the big visitor about */
const knitter=()=>{lastTouch=T;if(S.ph==='day'){S.hold=null;
  if(!S.hand){if(S.night>=7){sewn();return}act({k:'ball'});goal=null;next=T+.8}
  else if(!goal){goal=bestMove();if(!goal){act({k:'tuck'});next=T+.6}else{if(S.hand.s!==goal.i)act({k:'card',i:goal.i});ghost=goal.k;next=T+.55}}
  else{act({k:'slot',s:goal.k});ghost=-1;goal=null;next=T+(S.hand?.4:.85)}}
 else if(S.ph==='dusk'){act({k:'ball'});/* a short and busy night, so that the day comes round again */for(const o of S.plan.o)o.t=S.V?o.t*.6:Math.max(.1,o.t*.42-.4);if(!S.V)S.len=Math.min(S.len,20);next=T+.5}
 else if(S.ph==='night'&&!S.over){const on=f=>f.st!=='off'&&f.st!=='lure',V=S.V;
  if(grabbed){if(S.foes.includes(grabbed)&&on(grabbed))return;grabbed=S.hold=null;next=T+.3;return}
  const m=S.foes.find(f=>on(f)&&(f.k==='moth'&&(f.st==='eat'&&f.t>.25||f.c>=0&&dist(f.x,f.y,KX(f.c),KY(f.c))<1.1)||f.k==='paw'&&f.st==='eat'));if(m){tapFoe(S,m.id);next=T+.3;return}
  const h=S.foes.find(f=>on(f)&&f.t>.6&&(f.k==='thread'||f.k==='drop'&&f.st==='eat'));if(h){grabbed=h;S.hold={x:h.x,y:h.y};return}
  const ks=S.c.map((c,k)=>c?k:-1).filter(k=>k>=0);
  if(V?.k==='aunt'&&V.st==='sit'&&V.t>.45){const a=ks.filter(k=>{const d=dist(KX(k),KY(k),V.x,V.y);return d>=2&&d<4.2}),k=a[Math.random()*a.length|0];if(k!==undefined)tapAt(S,KX(k),KY(k));next=T+.5;return}
  if(V?.k==='unpick'){S.hold=V.st==='calm'?{x:V.x,y:V.y}:null;return}
  const w=V?-1:ks.find(k=>S.c[k].h<maxH(S,S.c[k])&&S.loops>=S.y&&!S.foes.some(f=>f.c===k));if(w>=0){tapAt(S,KX(w),KY(w));next=T+.6}}};
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,rest:()=>panel?100:0,tell:told,
 show:{
  start(){kept={S,D,ending,endStep};D={...D,book:[],know:{}};for(const k of ['moth','paw','burr','drop','thread','gust','bubble','frost',...VIS.map(v=>v&&v.k)])D.know[k]=9;ending=-1;endStep=0;sewn()},
  step(){if(T>=next){knitter();events()}},
  // somebody new: this world comes undone into fluff and their own first square is left in the middle of it. Anybody else is back in theirs
  end(){const k=kept,was=S;kept=null;const first=!k.S.night&&!k.S.sewn&&!k.S.hand&&!k.D.ends&&k.ending<0;S.hold=null;forget();
   if(first){bits=[];for(let i=0;i<was.c.length;i++)if(was.c[i]&&i!==HOME){const p=atK(i);fluff(p[0],p[1],7,groundOf(was.c[i].i),150)}}else{bits=[];cam.z=0}
   S=k.S;D=k.D;ending=k.ending;endStep=k.endStep;cam.pan=0;if(was.y!==S.y)bg=[];if(first){S.p.x=was.p.x;S.p.y=was.p.y}else dark=S.ph==='night'?1:0;lastTouch=T}
 }});

})();