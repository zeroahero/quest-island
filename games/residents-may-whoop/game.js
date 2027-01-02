/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page access. */
const G9=9.8,MU=.03;
const rnd=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pickOf=(S,a)=>a[Math.floor(rnd(S)*a.length)];
const sm=u=>u*u*(3-2*u),clamp=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI;
/* Pieces. f(u) gives x, y (metres, from the join, going right), sx (turning round), sy (rolling over).
   feel: [least speed, feeling], the first that fits, measured at k: in, out, top */
const drop=(w,h)=>u=>[w*u,-h*sm(u)],turn=(w,h)=>u=>[w*Math.sin(PI*u),h*sm(u),Math.cos(PI*u)];
const hump=(w,h,n)=>u=>[w*u,h*(1-Math.cos(2*PI*n*u))/2];
const loop=(r,w)=>{const a=(w-1.4)/2,c=2*PI*r,L=2*a+c;return u=>{let s=u*L;if(s<a)return[s,0];s-=a;if(s<c){const t=s/r;return[a+1.4*s/c+r*Math.sin(t),r*(1-Math.cos(t))]}return[a+1.4+s-c,0]}};
const PIECE={
 drop:{n:'The Drop',f:drop(8,6.5),k:'out',feel:[[0,'P']]},
 dip:{n:'Little Dip',f:drop(6,3),k:'out',feel:[[11.5,'P'],[0,'B']]},
 hill:{n:'Hill',f:hump(9,3,1),k:'top',feel:[[6,'B'],[0,'A']]},
 bend:{n:'Bend',f:turn(4.2,-1.4),turn:1,k:'in',feel:[[8.5,'G'],[0,'A']]},
 loop:{n:'Loop',f:loop(2.7,7),k:'top',feel:[[5,'G'],[0,'P']]},
 rise:{n:'Rise',f:drop(8,-4),k:'out',feel:[[7,'B'],[0,'A']]},
 lift:{n:'Chain Lift',f:drop(8,-6),lift:3.2,k:'out',feel:[[0,'A']]},
 tea:{n:'Tea Terrace',f:u=>[7.5*u,0],brake:3.6,k:'out',feel:[[0,'A']]},
 dropbend:{n:'Falling Bend',f:turn(4.6,-5),turn:1,k:'out',feel:[[12.5,'P'],[0,'G']]},
 tunnel:{n:'Tunnel',f:u=>[8.5*u,0],dark:1,k:'in',feel:[[8,'P'],[0,'A']]},
 cork:{n:'Corkscrew',f:u=>[10*u,.8*(1-Math.cos(4*PI*u)),1,Math.cos(2*PI*sm(u))],k:'in',feel:[[7.5,'G'],[0,'P']]},
 camel:{n:'Two Humps',f:hump(13,2.3,2),twice:1,k:'top',feel:[[6,'B'],[0,'A']]},
 splash:{n:'Paddle',f:u=>[9*u,-1.5*sm(clamp(u*2.2,0,1))+1.5*sm(clamp(u*2.2-1.2,0,1))],wet:1,k:'in',feel:[[8,'B'],[0,'A']]},
 jump:{n:'The Gap',f:u=>[10*u,4*1.5*u*u*(1-u)*(1-u)*4],gap:[.27,.73],need:8,k:'in',feel:[[0,'B']]},
 climbbend:{n:'Climbing Bend',f:turn(4.4,3),turn:1,k:'out',feel:[[8,'G'],[0,'A']]},
 plunge:{n:'The Plunge',f:drop(7,10.5),k:'out',feel:[[0,'P']]},
 wave:{n:'Washboard',f:hump(10,.7,4),k:'in',feel:[[9,'G'],[0,'A']]},
 helix:{n:'Spiral Stair',f:u=>[5*u+2.6*Math.sin(4*PI*u),-5*u-.0*u,Math.cos(4*PI*u)],turn:1,k:'out',feel:[[0,'G']]},
 table:{n:'Turntable',f:u=>[6*u,0,Math.cos(PI*sm(clamp(u*1.4-.2,0,1)))],back:1,k:'in',feel:[[8.5,'P'],[0,'G']]},
 hat:{n:'Top Hat',f:hump(9,6.5,1),k:'top',feel:[[0,'B']]},
 boost:{n:'Catapult',f:u=>[9*u,0],boost:16.5,k:'out',feel:[[0,'P']]},
 cobra:{n:'Over and Back',f:u=>{const r=2.4,a=2,c=PI*r,L=a+c+5;let s=u*L;if(s<a)return[s,0];s-=a;if(s<c){const t=s/r;return[a+r*Math.sin(t),r*(1-Math.cos(t))]}s=(s-c)/5;return[a-4.6*s,2*r-3.4*sm(s),1,Math.cos(PI*sm(s))]},flip:1,k:'top',feel:[[5,'G'],[0,'P']]}
};
const PORD=Object.keys(PIECE);
for(const id of PORD){const p=PIECE[id],n=id==='loop'||id==='helix'||id==='cobra'?90:56;p.id=id;p.pt=[];let L=0,px=0,py=0,pa=0;
 for(let i=0;i<=n;i++){const q=p.f(i/n),x=q[0],y=q[1];if(i)L+=Math.hypot(x-px,y-py);p.pt.push({x,y,s:L,sx:q[2]??1,sy:q[3]??1,a:0});px=x;py=y}
 for(let i=0;i<=n;i++){const a=p.pt[Math.max(0,i-1)],b=p.pt[Math.min(n,i+1)];let t=p.turn?Math.atan2(b.y-a.y,Math.max(1.2*(p.L=L)/n,Math.abs(b.x-a.x)))*p.pt[i].sx:Math.atan2(b.y-a.y,b.x-a.x);while(t-pa>PI)t-=2*PI;while(t-pa<-PI)t+=2*PI;p.pt[i].a=pa=t}
 const e=p.pt[n];if(!p.flip)e.a=p.pt[0].a=0;p.L=L;p.ex=e.x;p.ey=e.y;p.dir=p.id==='helix'?1:(p.turn||p.flip)?-1:1;p.top=Math.max(...p.pt.map(q=>q.y));p.low=Math.min(...p.pt.map(q=>q.y))}
/* Parts of the garden */
const ZONE={
 lawn:{n:'The Back Lawn',w:36,c:16,y:10.5,may:'REST'},
 pond:{n:'The Pond',w:38,c:16,y:11,pond:[12,27],may:'SIT OUTSIDE'},
 roof:{n:'The Steep Roof',w:38,c:20,y:17.5,nolift:1,may:'GET SOME AIR'},
 beans:{n:'The Kitchen Garden',w:40,c:16,y:11,lamps:4,may:'WANDER'},
 fog:{n:'The Foggy Corner',w:38,c:16,y:11.5,fog:1,may:'WOBBLE'},
 cellar:{n:'The Cellar',w:44,c:9.5,y:7.5,low:1,may:'HUM'},
 drive:{n:'The Front Drive',w:27,c:19,y:14,may:'SHRIEK'}
};
const ZORD=Object.keys(ZONE);
const BASE=.8;
/* Bends squeeze themselves in at a wall and at the ground */
const fitTurn=(o,p,Z,st)=>{if(!p.turn||p.id==='helix')return;const room=(st.d>0?Z.w-.6-st.x:st.x-.6),W=Math.max(...p.pt.map(q=>q.x));let kx=Math.min(1,Math.max(1.1,room)/W),ky=1;if(p.id==='bend'){const h=st.y-BASE;if(h<1.4)ky=h<.6?-.7:h/1.4}if(kx===1&&ky===1)return;
 let L=0,a={x:0,y:0};o.pt=p.pt.map(q=>{const b={...q,x:q.x*kx,y:q.y*ky};L+=Math.hypot(b.x-a.x,b.y-a.y);b.s=L;b.a=q.a*ky;a=b;return b});o.L=L;o.ey=p.ey*ky};
/* What would this piece be like from here? */
const tryPiece=(G,id,st=G.st)=>{const p=PIECE[id],Z=ZONE[G.z],o={id,p,x:st.x,y:st.y,d:st.d,rev:st.rev,v0:st.v,vs:[],ok:true,legal:true,tags:'',fail:-1,pt:p.pt,L:p.L,ex:p.ex,ey:p.ey};fitTurn(o,p,Z,st);let v=st.v,vm=v,top=-1,vt=v,wet=!!p.wet,py=0,ps=0;
 if(p.need&&v<p.need)o.legal=false,o.slow=true;if(p.lift&&Z.nolift&&!G.free)o.legal=false;
 for(let i=0;i<o.pt.length;i++){const q=o.pt[i],y=st.y+q.y,x=st.x+st.d*q.x,ds=q.s-ps,dy=q.y-py;if(x<.599||x>Z.w-.599||y<BASE-.05-(p.wet&&Z.pond?1:0)||y>Z.c)o.legal=false;
  if(i){const u=i/(o.pt.length-1);if(p.lift)v=v+(p.lift-v)*Math.min(1,ds*1.4);else if(p.brake)v=v+(p.brake-v)*Math.min(1,ds*.5);else if(p.boost)v=Math.max(v,Math.sqrt(v*v+(p.boost*p.boost)*ds/(o.L*.8))>p.boost?Math.max(v,p.boost):Math.sqrt(v*v+(p.boost*p.boost)*ds/(o.L*.8)));
   else{let e=v*v-2*G9*dy-2*(G.oil?.006:MU)*G9*ds;if(Z.pond&&y<1.7&&x>Z.pond[0]&&x<Z.pond[1]){wet=true;e-=e*.03*ds}if(p.wet)e-=e*.035*ds;if(e<2.6||(p.id==='bend'&&e<4)){if(p.id==='bend')e=4;else if(dy<=.03*ds+1e-6)e=2.6;else if(e<.5){o.ok=false;o.fail=i;break}}v=Math.sqrt(e)}}
  o.vs.push(v);if(v>vm)vm=v;if(q.y>top+1e-6||(q.y>top-1e-6&&v<vt)){top=q.y;vt=v}py=q.y;ps=q.s}
 while(o.vs.length<o.pt.length)o.vs.push(.6);
 o.v=v;o.vm=vm;o.key=p.k==='in'?st.v:p.k==='out'?v:vt;
 for(const [m,f] of p.feel)if(o.key>=m){o.feel=f;break}
 if(o.ok){if(wet)o.tags+='W';if(p.dark)o.tags+='D';if(p.back)o.tags+='R';if(vm>=14.2)o.tags+='F';if(st.y+top>=Z.c-3.2&&st.y+top>=12)o.tags+='H';if(crosses(G,o))o.tags+='X';if(p.gap)o.tags+='J'}
 else{o.feel='';o.tags='R'}
 o.end={x:st.x+st.d*o.ex,y:st.y+o.ey,d:st.d*p.dir,v,rev:p.back?!st.rev:st.rev};if(o.end.y<BASE)o.end.y=BASE;if(p.id!=='bend'){const m=o.end.x+o.end.d*1.7;if(m<.6||m>Z.w-.6)o.legal=false}
 return o};
const at=(o,i)=>{const q=o.pt[i];return[o.x+o.d*q.x,o.y+q.y]};
const crosses=(G,o)=>{const A=[];for(let i=0;i<o.pt.length;i+=4)A.push(at(o,i));const n=G.tr.length;
 for(let j=0;j<n-1;j++){const t=G.tr[j];if(!t.ok)continue;if(t.B===undefined){t.B=[];for(let i=0;i<t.pt.length;i+=4)t.B.push(at(t,i))}const B=t.B;
  for(let a=1;a<A.length;a++)for(let b=1;b<B.length;b++){const[p,q,r,s]=[A[a-1],A[a],B[b-1],B[b]];if(Math.max(p[0],q[0])<Math.min(r[0],s[0])||Math.max(r[0],s[0])<Math.min(p[0],q[0])||Math.max(p[1],q[1])<Math.min(r[1],s[1])||Math.max(r[1],s[1])<Math.min(p[1],q[1]))continue;
   const c=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]);if(Math.abs(c)<1e-6)continue;const u=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/c,v=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/c;if(u>=0&&u<=1&&v>=0&&v<=1)return true}}
 return false};
/* People. say: getting in. was: told when they are happy, one line for each time */
const WHO={
 ab:{n:'Mrs. Abernathy',a:91,say:'Forty years on the number 12 bus. Never once over thirty.',was:['“That was over thirty.”','“I had 61 seats and nobody ever screamed. I took it personally.”','“If the bus had done that, I would have paid.”'],t:'swap'},
 ok:{n:'Mr. Okonjo',a:84,say:'I mended lifts. Always up. Show me down.',was:['“So that is what is at the bottom. Me, laughing.”','“Forty years of up. Nobody ever thanked the down.”','“Ground floor, please. Quickly.”'],t:'lift'},
 lu:{n:'Lucia Ferrante',a:79,say:'Trapeze. There is a moment when you weigh nothing. I miss it.',was:['“There. There it was.”','“My brother always caught me. He would have liked this car.”','“You never land, dear. You only stop falling.”'],t:'somer'},
 ha:{n:'Harold Pym',a:88,say:'Thirty years in a lighthouse. I would like the sea to come to me.',was:['“Salt or no salt, that was the sea.”','“I kept the light on for everybody else’s boat.”','“Wet socks. Finally.”'],t:'glass'},
 do:{n:'Dolores Quill',a:82,say:'I was a librarian. I have some noise saved up.',was:['“AAAAH. Forgive me. No, don’t.”','“I shushed eleven thousand people. I counted.”','“That one was for the reading room.”'],t:'peek'},
 te:{n:'Teddy Marsh',a:86,say:'Tea taster. After every wild one, a quiet one. That is how you taste.',was:['“Top note of terror. A long, calm finish.”','“I tasted 200 cups a day and never finished one.”','“This one I shall finish.”'],t:'brake'},
 iv:{n:'Ivy Novak',a:90,say:'I was never kissed in a tunnel. There was always a station.',was:['“It was dark. I shall say no more.”','“I ran the telephone exchange. I heard everybody’s kisses.”','“Once more through, driver.”'],t:'wild'},
 be:{n:'Bert Lowe',a:85,say:'I just happen to be sitting behind Ivy.',was:['“I dropped my glasses. It took a while.”','“I rang the exchange every day for a year. I had nobody to call.”','“She knew my voice.”'],t:'shove'},
 sa:{n:'Dr. Sato',a:81,say:'I measured earthquakes. From a chair.',was:['“Seven point two. At least.”','“The needle always had all the fun.”','“Please do that to the whole house.”'],t:'echo'},
 wi:{n:'Winifred Oakes',a:93,say:'I have been the right way up for 93 years. It’s enough.',was:['“The moon was under my shoes!”','“I taught good posture. Oh, what a waste.”','“My pockets are empty. I feel marvelous.”'],t:'turn'},
 ge:{n:'Gerald Finch',a:77,say:'Accountant. I want to be scared by something that isn’t a number.',was:['“I forgot what seven was!”','“I never once rounded up. Today I round up.”','“Total: wheee.”'],t:'count'},
 ma:{n:'Mabel Ruiz',a:87,say:'I flew crop dusters. Do these leave the ground?',was:['“They do leave the ground.”','“I flew under every bridge in the county. At night. Tell nobody.”','“No propeller. Cheeky.”'],t:'boost'},
 fr:{n:'Frances Bell',a:80,say:'Piano tuner. A ride is a tune, or it’s only a noise.',was:['“In tune. Even the scream was an A.”','“I tuned other people’s pianos and never played.”','“That was me playing. Did you hear?”']},
 os:{n:'Oskar Lind',a:89,say:'I drove trains. Forward, forward, forward.',was:['“So THAT is what I was leaving.”','“My whole life came at me the right way round, once it was behind me.”','“Backward is just forward for the curious.”']},
 no:{n:'Noor Haddad',a:83,say:'Astronomer. I would like to be a bit nearer.',was:['“Eleven meters nearer. It helps.”','“I found a comet. They named it after the telescope.”','“Hello. It’s me again.”']},
 pe:{n:'Percy Thorne',a:78,say:'Clockmaker. Everything goes round. I want to meet myself coming back.',was:['“I waved. I waved back!”','“I was always on time. Nobody else ever was.”','“He looks well, that fellow.”']},
 cl:{n:'Clementine Achebe',a:92,say:'I danced. The doctor said no more spinning. The doctor is 40.',was:['“The room is still going. Good.”','“I wore out 212 pairs of shoes and one husband.”','“Tell the doctor. In detail.”']},
 hu:{n:'Hugo Varga',a:85,say:'Baker. Up at four, all my life. I never saw a night from this side.',was:['“So this is what night is for.”','“I baked your wedding cake, Dolores. I licked the spoon.”','“Wake me at noon.”']},
 mt:{n:'Matron Hale',a:61,say:'This is an inspection. I shall sit here. I shall not enjoy it.',was:['“Within the rules. Barely.”','“I was checking the bolts. That was not a smile.”','“For safety, I should check it again.”']},
 pi:{n:'Pip',a:6,say:'Gran says I’m not allowed to tell you to go faster. GO FASTER.',was:['“AGAIN AGAIN AGAIN.”','“Gran screamed a bad word!”']},
 su:{n:'Suki',a:8,say:'I drew it first. It has to be like my drawing.',was:['“It’s nearly as good as my drawing.”','“When I’m old I’m moving in.”']}
};
const PEOPLE=Object.keys(WHO).slice(0,18);
/* Tricks: what a friend at the lever can do */
const TRICK={
 swap:{n:'Shuffle',d:'three other pieces',k:3},lift:{n:'Chain Lift',d:'puts a chain lift in the tray',k:2},somer:{n:'Somersault',d:'the next piece is giddy as well',k:2},
 glass:{n:'Spare glass',d:'two more tubes',k:1},peek:{n:'Looks ahead',d:'shows the next pieces, all evening',k:0},brake:{n:'Hand brake',d:'slows the car to a stroll',k:3},
 wild:{n:'Cross wires',d:'the next piece counts as everything',k:1},shove:{n:'Good shove',d:'a push from behind',k:3},echo:{n:'Aftershock',d:'the next piece counts twice',k:2},
 turn:{n:'About turn',d:'puts a bend in the tray',k:2},count:{n:'Rounds up',d:'one yawn does not count, all evening',k:0},boost:{n:'Propeller',d:'puts the catapult in the tray',k:1}};
/* Small rides. m: current for each neighbor. n: current it needs */
const RIDE={
 bikes:{n:'Pedal Bikes',m:2,q:0,d:'makes current for its neighbors'},
 wheel:{n:'Big Wheel',m:1,q:0,d:'first fright of the night: 1 tube back'},
 cups:{n:'Teacups',m:0,q:1,d:'first breath of the night: 1 tube back'},
 carousel:{n:'Carousel',m:0,q:1,d:'the whoop row begins with 1'},
 skelter:{n:'Helter-Skelter',m:1,q:1,d:'the ride starts 1.5 m higher'},
 boats:{n:'Swing Boats',m:1,q:1,d:'rolling back costs no tube'},
 floss:{n:'Candy Floss',m:0,q:1,d:'first giddy of the night: 1 tube back'},
 stall:{n:'Coconut Stall',m:0,q:1,d:'your helper helps once more'},
 band:{n:'Bandstand',m:0,q:2,d:'1 more tube every night'},
 ghost:{n:'Ghost Train',m:0,q:2,d:'tunnels are fright and breath'},
 mirrors:{n:'Hall of Mirrors',m:0,q:3,d:'one yawn a night does not count'},
 lamp:{n:'Little Lighthouse',m:0,q:3,d:'first float of the night: 2 tubes back'}};
const RORD=Object.keys(RIDE);
const nextTo=i=>{const a=[];if(i%3)a.push(i-1);if(i%3<2)a.push(i+1);if(i>2)a.push(i-3);if(i<6)a.push(i+3);return a};
const current=grid=>{const lit=grid.map(r=>!!r&&!RIDE[r].q);for(let k=0;k<9;k++)grid.forEach((r,i)=>{if(r&&!lit[i]&&nextTo(i).reduce((s,j)=>s+(lit[j]?RIDE[grid[j]].m:0),0)>=RIDE[r].q)lit[i]=true});return lit};
const gets=(grid,i)=>{const l=current(grid);return nextTo(i).reduce((s,j)=>s+(l[j]?RIDE[grid[j]].m:0),0)};
const litRides=M=>{const l=current(M.grid);return M.grid.filter((r,i)=>r&&l[i])};
/* Evenings: z part, r riders with their longing, t tubes, k whoop row, g what it gives (p piece, w ride, h helper), p pool */
const EVE=[
 {z:'lawn',r:['ab:PB'],t:6,k:3,g:['p:dip'],first:[['drop'],['hill','bend'],['loop','bend','hill']],pool:'drop hill bend loop rise'},
 {z:'lawn',r:['ok:PAG'],t:9,k:4,g:['h:ab','p:lift']},
 {z:'lawn',r:['lu:BPB','ab:GP'],t:9,k:5,g:['h:ok','p:tea']},
 {z:'lawn',r:['te:PAGA','do:PP'],t:11,k:5,g:['p:dropbend','w:bikes']},
 {z:'lawn',r:['mt:ABA','lu:BGB'],t:10,k:6,g:['w:cups','h:lu'],insp:1},
 {z:'pond',r:['ha:WB','ok:PG'],t:10,k:5,g:['p:splash','w:wheel']},
 {z:'pond',r:['ha:PWA','cl:GAG'],t:11,k:6,g:['h:ha','p:cork']},
 {z:'pond',r:['wi:GPG','hu:AWA'],t:11,k:6,g:['w:carousel','p:climbbend']},
 {z:'pond',r:['pi:PGPB','ha:WPW'],t:12,k:7,g:['p:wave','w:floss']},
 {z:'roof',r:['no:HB','ge:PP'],t:10,k:6,g:['h:do','p:camel']},
 {z:'roof',r:['sa:GPG','no:HAB'],t:11,k:6,g:['h:te','p:plunge']},
 {z:'roof',r:['ge:PGPF','te:BAB'],t:11,k:7,g:['w:skelter','p:hat']},
 {z:'roof',r:['mt:AHB','wi:GBG','do:PPP'],t:13,k:7,g:['h:wi','w:stall'],insp:1},
 {z:'beans',r:['ma:PB','pe:X'],t:10,k:6,g:['p:jump','h:sa']},
 {z:'beans',r:['ma:JPJ','hu:ABA'],t:12,k:7,g:['w:boats','p:tunnel']},
 {z:'beans',r:['pe:XGX','fr:PBA'],t:12,k:7,g:['h:ge','p:helix']},
 {z:'beans',r:['su:GPBA','ab:FB'],t:12,k:7,g:['w:band','p:boost']},
 {z:'beans',r:['fr:PBAPBA','pe:XB'],t:13,k:8,g:['h:ma']},
 {z:'fog',r:['iv:DA','be:AB'],t:11,k:6,g:['h:be','w:ghost']},
 {z:'fog',r:['iv:PDA','be:DB'],t:12,k:7,g:['h:iv','p:table']},
 {z:'fog',r:['os:RBR','sa:GGP'],t:13,k:7,g:['w:mirrors']},
 {z:'fog',r:['mt:ADPA','os:PRB','cl:GBG'],t:14,k:8,g:['p:cobra'],insp:1},
 {z:'cellar',r:['do:PGP','hu:ABAB'],t:12,k:7,g:['w:lamp']},
 {z:'cellar',r:['cl:GAGBG','ge:PF'],t:13,k:8,g:[]},
 {z:'cellar',r:['be:DAD','iv:DBD','sa:GP'],t:14,k:8,g:[]},
 {z:'cellar',r:['fr:PBAGPBA','os:RAR'],t:15,k:9,g:[]},
 {z:'drive',r:['no:HP','ma:JGB'],t:14,k:8,g:[]},
 {z:'drive',r:['lu:BPBPB','wi:GXG'],t:14,k:9,g:[]},
 {z:'drive',r:['pi:PFPGP','su:BXBA'],t:14,k:9,g:[]},
 {z:'drive',r:['te:PAGABA','ok:HPA','pe:XB'],t:16,k:10,g:[]},
 {z:'drive',r:['mt:ABPGPB','ab:FPB'],t:15,k:10,g:[],insp:1},
 {z:'lawn',r:['mt:ABGPBP'],t:18,k:10,g:[],fin:1}
];
const START=['drop','hill','bend','loop','rise'];
const fresh=()=>({v:1,ev:{},pieces:START.slice(),rides:[],grid:Array(9).fill(''),help:[],sel:'',car:0,signs:[],ppl:{},mute:0,seen:{},fin:0,cur:null,n:1,whoops:0,open:0});
const isStr=(v,o)=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(o,v);
const mend=o=>{const M=fresh();if(!o||typeof o!=='object'||o.v!==1)return M;const arr=v=>Array.isArray(v)?v:[],num=(v,a,b)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):a;
 for(let i=0;i<EVE.length;i++)if(o.ev&&o.ev[i]!=null&&(i===0||M.ev[i-1]!=null))M.ev[i]=num(o.ev[i],1,7);
 for(let i=0;i<EVE.length;i++)if(M.ev[i])for(const g of EVE[i].g)give(M,g);
 arr(o.grid).slice(0,9).forEach((r,i)=>{if(M.rides.includes(r)&&!M.grid.includes(r))M.grid[i]=r});
 if(M.help.includes(o.sel))M.sel=o.sel;M.car=num(o.car,0,6);if(M.car>carsOpen(M))M.car=0;
 M.signs=arr(o.signs).filter(s=>s&&isStr(s.z,ZONE)&&Array.isArray(s.t)&&s.t.length<40&&s.t.every(t=>isStr(t,PIECE))&&typeof s.n==='string').slice(-24).map(s=>({z:s.z,t:s.t,n:s.n.slice(0,40),y:num(s.y,0,1),b:num(s.b,0,7)}));
 for(const k in WHO)if(o.ppl&&Number.isFinite(o.ppl[k]))M.ppl[k]=num(o.ppl[k],0,999);M.mute=o.mute?1:0;if(o.seen&&typeof o.seen==='object')for(const k of Object.keys(o.seen).slice(0,40))if(o.seen[k])M.seen[k]=num(+o.seen[k],1,99);
 M.fin=o.fin&&M.ev[EVE.length-1]?1:0;M.n=num(o.n,1,1e9);M.whoops=num(o.whoops,0,1e9);M.open=num(o.open,0,1e9);
 if(o.cur&&typeof o.cur==='object'){const c=o.cur;if(Number.isInteger(c.e)&&c.e>=-1&&c.e<EVE.length&&(c.e<0?M.fin:c.e===0||M.ev[c.e-1])&&Number.isFinite(c.seed)&&typeof c.log==='string'&&/^[0-2h]{0,60}$/.test(c.log)&&(c.e>=0||isStr(c.z,ZONE)))M.cur={e:c.e,seed:c.seed|0,log:c.log,z:c.z,sel:M.help.includes(c.sel)?c.sel:'',grid:arr(c.grid).slice(0,9).map(r=>M.rides.includes(r)?r:'')};if(M.cur)while(M.cur.grid.length<9)M.cur.grid.push('')}
 return M};
const give=(M,g)=>{const[k,id]=g.split(':'),a=k==='p'?M.pieces:k==='w'?M.rides:M.help;if(!a.includes(id)){a.push(id);return true}return false};
const bits=b=>(b&1)+(b>>1&1)+(b>>2&1),bulbs=M=>Object.values(M.ev).reduce((s,b)=>s+bits(b),0);
const CARAT=[0,8,20,34,50,66,82],carsOpen=M=>CARAT.filter(n=>n<=bulbs(M)).length-1;
const nextEve=M=>{for(let i=0;i<EVE.length;i++)if(!M.ev[i])return i;return -1};
/* An evening */
const openEve=(S,z,M)=>{const n=1+Math.floor(rnd(S)*3),ids=PEOPLE.concat(['pi','su','mt']),r=[];const F='PPBBAAGG'+(z==='pond'?'WW':'')+(z==='roof'||z==='drive'?'H':'')+'XDRF';while(r.length<n){const id=pickOf(S,ids);if(r.some(q=>q.startsWith(id)))continue;let w='';const L=n===1?5+Math.floor(rnd(S)*3):n===2?3+Math.floor(rnd(S)*2):2+Math.floor(rnd(S)*2);while(w.length<L){const c=pickOf(S,[...F]);if(w.at(-1)!==c&&!('XDRFHJ'.includes(c)&&[...w].some(q=>'XDRFHJ'.includes(q))))w+=c}r.push(id+':'+w)}
 const L=r.reduce((s,q)=>s+q.length-3,0);return{z,r,t:Math.min(18,8+Math.ceil(L*.8)),k:7+Math.floor(rnd(S)*3),g:[],open:1}};
const startEve=(M,e,seed,z,keep)=>{const S={r:seed|0};const E=e<0?openEve(S,z,M):EVE[e],Z=ZONE[E.z],sel=keep?keep.sel:M.sel,grid=keep?keep.grid:M.grid,lit=litRides({grid});
 const G={r:S.r,e,E,z:E.z,seed,log:'',lit,sel,oil:0,tr:[],bag:[],hand:[],nx:[],chain:lit.includes('carousel')?1:0,best:0,last:'',yawns:0,pass:lit.includes('mirrors')?1:0,used:{},ev:[],tubes:E.t+(lit.includes('band')?1:0),over:false,wild:0,somer:0,echo:0,dry:0,n:0,
  st:{x:4,y:Math.min(Z.c-1,Z.y+(lit.includes('skelter')?1.5:0)),d:1,v:3.4,rev:false},riders:E.r.map(s=>{const[id,w]=s.split(':');return{id,w,k:0}})};
 G.y0=G.st.y;const T=sel&&TRICK[WHO[sel].t];G.tk=T?WHO[sel].t:'';G.uses=T?T.k+(lit.includes('stall')&&T.k?1:0):0;if(G.tk==='count')G.pass++;
 if(Z.lamps){G.lamps=[];for(let i=0;i<Z.lamps;i++)G.lamps.push({x:7+i*(Z.w-12)/(Z.lamps-1)+(rnd(G)-.5)*3,y:2.5+rnd(G)*8,on:false})}
 G.pool=E.pool?E.pool.split(' '):M.pieces.slice().filter(p=>(p!=='lift'||!Z.nolift));
 if(E.z==='pond'&&!G.pool.includes('splash')&&e===5)G.pool.push('splash','splash');if(e===13)G.pool.push('jump');if(e===18||e===19||e===21||e===24)G.pool.push('tunnel','tunnel');
 for(const q of G.riders)for(const c of q.w){const h={W:'splash',D:'tunnel',R:'table',J:'jump',F:'plunge'}[c];if(h&&M.pieces.includes(h))G.pool.push(h)}
 deal(G);return G};
const drawBag=G=>{if(!G.bag.length){G.bag=G.pool.slice();for(let i=G.bag.length-1;i>0;i--){const j=Math.floor(rnd(G)*(i+1));[G.bag[i],G.bag[j]]=[G.bag[j],G.bag[i]]}}return G.bag.pop()};
const helps=(G,o)=>o.legal&&G.riders.some(q=>q.k<q.w.length&&hits(G,o).includes(q.w[q.k]));
const hits=(G,o)=>{let f=o.feel+o.tags;if(o.p.dark&&G.lit.includes('ghost'))f+='PA';return f};
const deal=G=>{const F=G.E.first&&G.E.first[G.n];if(F){G.hand=F.map(id=>tryPiece(G,id));return}
 const ids=G.hand.map(o=>o.id);while(ids.length<3){let id=G.nx.length?G.nx.shift():drawBag(G),n=0;while(ids.includes(id)&&n++<8)id=drawBag(G);ids.push(id)}while(G.nx.length<3)G.nx.push(drawBag(G));
 let H=ids.map(id=>tryPiece(G,id));const good=o=>o.legal&&o.ok,uniq=[...new Set(G.pool)];
 const put=(want)=>{const c=uniq.filter(id=>!H.some(o=>o.id===id)).map(id=>tryPiece(G,id)).filter(o=>good(o)&&want(o));if(!c.length)return false;const bad=[2,1,0].find(i=>!good(H[i]))??[2,1,0].find(i=>!helps(G,H[i]))??2;H[bad]=pickOf(G,c);return true};
 let n=0;while(H.filter(good).length<2&&n++<4)if(!put(()=>true))break;
 if(!H.some(o=>good(o)&&o.feel!==G.last))put(o=>o.feel!==G.last);{const g=H.filter(good),f=g.length>1&&g[0].feel;if(f&&g.every(o=>o.feel===f))put(o=>o.feel!==f)}
 if(!H.some(o=>good(o)&&helps(G,o)))G.dry++;else G.dry=0;if(G.dry>1&&put(o=>helps(G,o)))G.dry=0;
 const low=G.st.y+G.st.v*G.st.v/19.6<5.2;if(low&&G.e!==0&&!H.some(o=>o.id==='lift'||o.id==='boost')){G.free=1;const o=tryPiece(G,'lift');G.free=0;if(good(o)){const i=[2,1,0].find(i=>!good(H[i]))??[2,1,0].find(i=>!helps(G,H[i]))??2;H[i]=o}}
 if(!H.some(good)){for(const id of ['bend','lift','tea','climbbend','rise','dip']){G.free=1;const o=tryPiece(G,id);G.free=0;if(good(o)){H[2]=o;break}}}
 G.hand=H};
const act=(G,c)=>{if(G.over)return false;if(c==='h')return trick(G);const i=+c,o=G.hand[i];if(!o||!o.legal)return false;G.log+=c;G.n++;
 G.hand.splice(i,1);if(!(o.ok===false&&G.lit.includes('boats')))G.tubes--;const e={k:'lay',o,yawn:false,got:[],back:0,lamp:0};
 let f=hits(G,o);if(o.ok&&G.somer){f+='G';G.somer=0;e.somer=1}if(o.ok&&G.wild){f+='PBAGWDHFXRJ';G.wild=0;e.wild=1}const twice=(o.p.twice&&o.ok)||G.echo;if(o.ok&&G.echo){G.echo=0;e.echo=1}
 if(o.ok){o.hit=f;const same=o.feel===G.last&&!e.somer&&!e.wild;if(same&&G.pass>0){G.pass--;e.saved=1;G.chain++}else if(same){e.yawn=true;G.yawns++;G.chain=1}else G.chain++;G.last=o.feel;if(G.chain>G.best)G.best=G.chain;
  const once=(k,ride,n)=>{if(f.includes(k)&&G.lit.includes(ride)&&!G.used[ride]){G.used[ride]=1;G.tubes+=n;e.back+=n;e.ride=ride}};once('P','wheel',1);once('A','cups',1);once('G','floss',1);once('B','lamp',2);
  if(G.lamps)for(const l of G.lamps)if(!l.on)for(let j=0;j<o.pt.length;j++){const a=at(o,j);if(Math.hypot(a[0]-l.x,a[1]-l.y)<1.5){l.on=true;l.at=[G.tr.length,j];G.tubes++;e.back++;e.lamp++;break}}
  G.st=o.end}
 for(const q of G.riders)for(let r=0;r<(twice?2:1);r++)if(q.k<q.w.length&&f.includes(q.w[q.k])){q.k++;e.got.push([q.id,q.k-1,q.k===q.w.length])}
 e.chain=G.chain;G.tr.push(o);G.ev.push(e);
 const all=G.riders.every(q=>q.k>=q.w.length);if(G.tubes<=0||(all&&G.best>=G.E.k&&!G.E.fin)){G.over=true;G.b=score(G);G.ev.push({k:'over'})}else deal(G);return true};
const score=G=>(G.riders[0].k>=G.riders[0].w.length?1:0)+(G.riders.every(q=>q.k>=q.w.length)?2:0)+(G.best>=G.E.k?4:0);
const canTrick=G=>{if(G.over||!G.tk||G.uses<=0)return false;const t=G.tk,H=G.hand;if(t==='wild')return!G.wild;if(t==='somer')return!G.somer;if(t==='echo')return!G.echo;if(t==='brake')return G.st.v>4.5;if(t==='shove')return G.st.v<17;
 const id={lift:'lift',turn:'bend',boost:'boost'}[t];if(id){if(H.length<3)return false;G.free=1;const o=tryPiece(G,id);G.free=0;return o.legal&&o.ok&&!H.some(q=>q.id===id&&q.legal&&q.ok)}return!(G.E.first&&G.n<G.E.first.length)};
const trick=G=>{if(!canTrick(G))return false;const t=G.tk;G.uses--;G.log+='h';
 if(t==='swap'){G.hand=[];deal(G)}else if(t==='glass')G.tubes+=2;else if(t==='wild')G.wild=1;else if(t==='somer')G.somer=1;else if(t==='echo')G.echo=1;
 else if(t==='brake'||t==='shove'){G.st={...G.st,v:t==='brake'?4:Math.min(17,G.st.v+4)};G.hand=G.hand.map(o=>tryPiece(G,o.id));if(!G.hand.some(o=>o.legal&&o.ok)){G.hand=[];deal(G)}}
 else{const id={lift:'lift',turn:'bend',boost:'boost'}[t];G.free=1;const o=tryPiece(G,id);G.free=0;let i=[2,1,0].find(i=>!G.hand[i].legal||!G.hand[i].ok);if(i==null)i=[2,1,0].find(i=>!helps(G,G.hand[i]))??2;G.hand[i]=o}
 G.ev.push({k:'trick',t});return true};
/* Said when the evening is over: [night, who, words, who, words] */
const TALK={0:['ok','“Who is the back seat for?”','ab','“It’s taken, dear.”'],4:['mt','“And the seat at the back?”','ab','“Kept, Matron.” “For whom?” “Kept.”'],8:['pi','“Can I sit in the back?”','ha','“Not that one, captain. That one’s kept.”'],12:['mt','“There was a Rose in room nine. She used to ask me for things like this.”','no','“We remember Rose.”'],17:['fr','“Rose hummed. You could tune a piano to it.”','pe','“She was always early.”'],21:['mt','“I told Rose to rest. It was the rule. I wrote the rule.”','iv','“Yes, dear. We heard you.”'],25:['be','“What did Rose ask for?”','iv','“One go on something fast.”'],28:['wi','“Have you seen Matron’s chin?”','ok','“Rose’s chin. Yes. I saw it years ago.”'],30:['mt','“Rose was my mother.”','ab','“We know, dear.”']};
/* Evening over: what stays */
const settle=(M,G)=>{const R={b:G.b,ok:!!(G.b&1),news:[],ppl:[],first:false,car:-1};const c0=carsOpen(M);M.cur=null;M.n++;M.whoops+=G.best;
 for(const q of G.riders)if(q.k>=q.w.length){M.ppl[q.id]=(M.ppl[q.id]||0)+1;R.ppl.push(q.id)}
 if(G.e>=0&&R.ok){R.first=!M.ev[G.e];M.ev[G.e]=(M.ev[G.e]||0)|G.b;if(R.first)for(const g of G.E.g)if(give(M,g))R.news.push(g);if(G.E.fin)M.fin=1}else if(G.e<0)M.open++;
 for(const g of R.news)if(g[0]==='h'&&!M.sel)M.sel=g.slice(2);const c1=carsOpen(M);if(c1>c0)R.car=c1;
 const t=G.tr.filter(o=>o.ok).map(o=>o.id);if(R.ok&&t.length>2){const s={z:G.z,t,n:nameOf(G),y:G.y0>ZONE[G.z].y?1:0,b:G.b};R.sign=s;M.signs.push(s);if(M.signs.length>24)M.signs.shift()}return R};
const nameOf=G=>{const S={r:G.seed^77},c={P:0,B:0,A:0,G:0};G.tr.forEach(o=>o.ok&&c[o.feel]++);const m=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
 const A={P:['The Second Opinion','The Lost Slipper','Doctor’s Orders','The Loud Regret','Hold My Teeth','The Sudden Cousin','Mind the Hip','The Brave Biscuit'],B:['The Light Lunch','Nobody’s Weight','The Long Hello','The Empty Pocket','The Floating Vote','Feather and Son','The Missed Step','Up She Goes'],A:['The Slow Admirer','Sunday Drive','The Extra Blanket','A Nice Sit Down','The Polite Cough','Tea at Eleven','The Warm Side','Half Asleep Express'],G:['The Dizzy Aunt','Which Way Was Up','The Lost Glasses','Round Again, Doris','The Wrong Shoe','Spin the Colonel','The Silly Hour','Turned Heads']}[m];return pickOf(S,A)};
const replay=(M,c)=>{const G=startEve(M,c.e,c.seed,c.z,c);for(const k of c.log)if(!act(G,k))break;G.ev=[];return G};
/* END SIM */
/* ---------- drawing: glass tubes ---------- */
const $=i=>document.getElementById(i),C=$('c'),X0=C.getContext('2d',{alpha:false});
const COL={P:'#ff3d8b',B:'#3fa9ff',A:'#ffb02a',G:'#3df07f',W:'#35e6e6',D:'#b07bff',H:'#fff0d6',F:'#ff6a3a',X:'#ff8df0',R:'#ff5a4a',J:'#8fd0ff',N:'#6b5f74',O:'#ffe6bf'};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixW=(c,t)=>{const a=hex(c);return'rgb('+a.map(v=>Math.round(v+(255-v)*t))+')'},rgba=(c,a)=>'rgba('+hex(c)+','+a+')',dim=(c,t)=>'rgb('+hex(c).map(v=>Math.round(v*t))+')';
const CORE={};for(const k in COL)CORE[COL[k]]=mixW(COL[k],.78);const core=c=>CORE[c]||(CORE[c]=mixW(c,.78));
/* a lit tube: haze, colour, white-hot middle. p is a Path2D or a function that lays a path */
const lay=(c,p)=>{if(typeof p==='function'){c.beginPath();p(c);c.stroke()}else c.stroke(p)};
const tube=(c,p,col,w,a=1,haze=1)=>{const g=c.globalAlpha;c.lineCap=c.lineJoin='round';if(haze){c.globalCompositeOperation='lighter';c.strokeStyle=col;c.globalAlpha=g*a*.07*haze;c.lineWidth=w*6;lay(c,p);c.globalAlpha=g*a*.16*haze;c.lineWidth=w*2.9;lay(c,p);c.globalCompositeOperation='source-over'}
 c.globalAlpha=g*a;c.strokeStyle=col;c.lineWidth=w;lay(c,p);c.strokeStyle=core(col);c.lineWidth=w*.42;lay(c,p);c.globalAlpha=g};
const glass=(c,p,w,a=1,tint='#7c7088')=>{const g=c.globalAlpha;c.lineCap=c.lineJoin='round';c.globalAlpha=g*a*.55;c.strokeStyle='#0a070d';c.lineWidth=w*1.5;lay(c,p);c.globalAlpha=g*a*.8;c.strokeStyle=tint;c.lineWidth=w*.95;lay(c,p);c.globalAlpha=g*a*.7;c.strokeStyle='#221a28';c.lineWidth=w*.5;lay(c,p);c.globalAlpha=g};
/* one-stroke letters, 4 wide and 6 high */
const FONT={A:'0602204246|0444',B:'0600304142330333|3344453606',C:'4130100105163645',D:'060030414536 06',E:'46060040|0333',F:'060040|0333',G:'41301001051636454323',H:'0006|4046|0343',I:'2026',J:'4045361605',K:'0006|400346',L:'000646',M:'0600234046',N:'06004640',O:'103041453616050110',P:'06003041423303',Q:'103041453616050110|2446',R:'06003041423303|2346',S:'413010010213334445361605',T:'0040|2026',U:'000516364540',V:'002640',W:'0016233640',X:'0046|4006',Y:'002340|2326',Z:'00400646',
 0:'103041453616050110',1:'112026',2:'01103041420646',3:'0040233344453616 05',4:'36300444',5:'40000233444536 1605',6:'3010010516364544331304',7:'004016',8:'10304132120110|12030516364543 32',9:'443313020110304145361605',"'":'2021','!':'2024|2626','?':'0110304132232 4|2626','.':'2626','-':'1333'};
for(const k in FONT)FONT[k]=FONT[k].replace(/ /g,'').split('|').map(s=>s.match(/../g).map(q=>[+q[0],+q[1]]));
const LW=k=>k===' '?3:k==='I'||k==='.'||k==='!'||k==="'"?2.4:5.4;
const wordW=s=>[...s].reduce((a,k)=>a+LW(k),0)-1.4;
const letters=(s,x,y,u)=>{const p=new Path2D();for(const k of s){const f=FONT[k],o=LW(k)===2.4?-1.5:0;if(f)for(const l of f){l.forEach((q,i)=>{const a=x+(q[0]+o)*u,b=y+q[1]*u;i?p.lineTo(a,b):p.moveTo(a,b)});if(l.length===1||(l.length===2&&l[0][0]===l[1][0]&&l[0][1]===l[1][1]))p.lineTo(x+(l[0][0]+o)*u+.01,y+l[0][1]*u)}x+=LW(k)*u}return p};
/* signs for the feelings, in a square of 2 round the middle */
const GLYPH={
 P:c=>{c.moveTo(.35,-1);c.lineTo(-.5,.1);c.lineTo(.12,.1);c.lineTo(-.35,1);c.lineTo(.6,-.25);c.lineTo(-.02,-.25);c.closePath()},
 B:c=>{c.ellipse(0,-.3,.7,.76,0,0,7);c.moveTo(0,.46);c.quadraticCurveTo(.4,.7,0,.86);c.quadraticCurveTo(-.25,.98,.05,1.15)},
 A:c=>{c.moveTo(-.8,-.2);c.lineTo(-.6,.75);c.lineTo(.3,.75);c.lineTo(.5,-.2);c.closePath();c.moveTo(.5,0);c.quadraticCurveTo(1.05,.05,.38,.5);c.moveTo(-.4,-.5);c.quadraticCurveTo(-.2,-.7,-.4,-.95);c.moveTo(.1,-.5);c.quadraticCurveTo(.3,-.7,.1,-.95)},
 G:c=>{for(let i=0;i<=40;i++){const a=i/40*PI*4.6,r=.1+.85*i/40;i?c.lineTo(r*Math.cos(a),r*Math.sin(a)):c.moveTo(r,0)}},
 W:c=>{for(const y of[-.35,.4]){c.moveTo(-.95,y);c.quadraticCurveTo(-.6,y-.55,-.25,y);c.quadraticCurveTo(.1,y+.45,.4,y);c.quadraticCurveTo(.7,y-.45,.95,y)}},
 D:c=>{c.moveTo(-.8,.8);c.lineTo(-.8,0);c.arc(0,0,.8,PI,0);c.lineTo(.8,.8);c.moveTo(-.35,.8);c.lineTo(-.35,.1);c.arc(0,.1,.35,PI,0);c.lineTo(.35,.8)},
 H:c=>{for(let i=0;i<=10;i++){const a=i*PI/5-PI/2,r=i%2?.42:1;i?c.lineTo(r*Math.cos(a),r*Math.sin(a)):c.moveTo(0,-1)}},
 F:c=>{for(const x of[-.75,-.1,.5]){c.moveTo(x,-.65);c.lineTo(x+.45,0);c.lineTo(x,.65)}},
 X:c=>{c.moveTo(-.9,.7);c.bezierCurveTo(1.6,.2,.9,-1.6,0,-.7);c.bezierCurveTo(-.9,-1.6,-1.6,.2,.9,.7)},
 R:c=>{c.moveTo(.75,.75);c.quadraticCurveTo(1.05,-.5,-.6,-.3);c.moveTo(-.15,-.85);c.lineTo(-.7,-.3);c.lineTo(-.15,.3)},
 J:c=>{c.moveTo(-1,.7);c.lineTo(-.5,.35);c.moveTo(1,.7);c.lineTo(.5,.35);c.moveTo(-.45,-.1);c.quadraticCurveTo(0,-.9,.45,-.1);c.moveTo(.45,-.55);c.lineTo(.45,-.1);c.lineTo(.02,-.12)}};
const sprites=new Map(),spr=(key,w,h,f)=>{const k=key+'@'+DPR;let s=sprites.get(k);if(!s){if(sprites.size>420)sprites.clear();s=mk(w*DPR,h*DPR);const c=s.getContext('2d');c.scale(DPR,DPR);f(c);s.w=w;s.h=h;sprites.set(k,s)}return s};
const put=(c,s,x,y,k=1)=>c.drawImage(s,x-s.w*k/2,y-s.h*k/2,s.w*k,s.h*k);
/* state 0 dark glass, 1 promised, 2 lit */
const sign=(c,g,x,y,r,st=2)=>{r=Math.round(r*2)/2;put(c,spr('g'+g+r+st,r*4,r*4,q=>{q.translate(r*2,r*2);q.scale(r,r);const col=COL[g],w=2.5/r;if(st===2)tube(q,GLYPH[g],col,w,1,1.1);else{q.lineCap=q.lineJoin='round';q.strokeStyle='#0a070d';q.lineWidth=w*1.7;lay(q,GLYPH[g]);q.strokeStyle=st?col:dim(col,.62);q.lineWidth=w*.8;lay(q,GLYPH[g])}}),x,y)};
/* ---------- the residents, bent from glass ---------- */
const V1='#c79bff',R1='#ff6a5a',LOOK={
 ab:{c:'#ffc9a0',h:'bun',hc:COL.H,g:1,x:'pearl'},ok:{c:'#ffa35c',h:'bald',hc:COL.H,b:'stache'},lu:{c:'#ffc9a0',h:'sweep',hc:COL.P,x:'ear'},ha:{c:'#ffbf94',h:'cap',hc:COL.B,b:'beard'},do:{c:'#e8a878',h:'bob',hc:COL.A,g:2},te:{c:'#ffc9a0',h:'tufts',hc:COL.H,b:'curl',x:'bow'},iv:{c:'#ffd0b0',h:'curls',hc:V1,x:'ear'},be:{c:'#ffbf94',h:'flat',hc:COL.G,g:1},sa:{c:'#ffd29a',h:'spike',hc:COL.H,g:2},wi:{c:'#f2ae86',h:'beehive',hc:COL.W},ge:{c:'#ffc9a0',h:'side',hc:COL.A,g:1,x:'tie'},ma:{c:'#e79a68',h:'goggles',hc:R1},fr:{c:'#c98f66',h:'short',hc:COL.H,x:'ear'},os:{c:'#ffcaa8',h:'cap',hc:R1,b:'stache'},no:{c:'#e7aa7c',h:'scarf',hc:COL.B},pe:{c:'#ffc9a0',h:'tufts',hc:COL.A,g:3},cl:{c:'#c98a5e',h:'wrap',hc:COL.G,x:'ear'},hu:{c:'#ffbf94',h:'baker',hc:COL.H,b:'stache'},mt:{c:'#ffd0b0',h:'matron',hc:COL.R},pi:{c:'#e8a878',h:'tail',hc:COL.A,kid:1},su:{c:'#ffd29a',h:'fringe',hc:COL.P,kid:1}};
const HAIR={
 bun:c=>{c.moveTo(-.98,.05);c.bezierCurveTo(-1.15,-.9,-.5,-1.05,0,-.98);c.bezierCurveTo(.5,-1.05,1.15,-.9,.98,.05);c.moveTo(.36,-1.3);c.arc(0,-1.3,.36,0,7);c.moveTo(-.7,-.45);c.quadraticCurveTo(-.2,-.5,0,-.85);c.quadraticCurveTo(.2,-.5,.7,-.45)},
 bald:c=>{c.moveTo(-.98,.2);c.quadraticCurveTo(-1.25,-.05,-.98,-.3);c.moveTo(.98,.2);c.quadraticCurveTo(1.25,-.05,.98,-.3)},
 sweep:c=>{c.moveTo(-1,.35);c.bezierCurveTo(-1.35,-.7,-.7,-1.35,.1,-1.15);c.bezierCurveTo(1,-1.2,1.3,-.5,1.05,.3);c.quadraticCurveTo(1.35,.5,1.2,.75);c.moveTo(-.85,-.25);c.bezierCurveTo(-.3,-.35,.3,-.6,.45,-1.05)},
 cap:c=>{c.moveTo(-1,-.35);c.quadraticCurveTo(-1,-1.2,0,-1.2);c.quadraticCurveTo(1,-1.2,1,-.35);c.closePath();c.moveTo(-.2,-.35);c.quadraticCurveTo(.8,-.2,1.35,-.3)},
 bob:c=>{c.moveTo(-1.1,.6);c.quadraticCurveTo(-1.35,-1.15,0,-1.12);c.quadraticCurveTo(1.35,-1.15,1.1,.6);c.moveTo(-.85,-.4);c.lineTo(.85,-.4);c.moveTo(-.4,-1.05);c.lineTo(-.4,-.4);c.moveTo(.1,-1.1);c.lineTo(.1,-.4);c.moveTo(.5,-1);c.lineTo(.5,-.4)},
 tufts:c=>{for(const s of[-1,1]){c.moveTo(s*.9,-.45);c.quadraticCurveTo(s*1.5,-.6,s*1.05,-.2);c.quadraticCurveTo(s*1.6,-.2,s*1.02,.1)}},
 curls:c=>{for(let i=0;i<8;i++){const a=PI*(.98+i*.149),x=Math.cos(a)*1.05,y=Math.sin(a)*1.02;c.moveTo(x+.26,y);c.arc(x,y,.26,0,7)}},
 flat:c=>{c.moveTo(-1.1,-.4);c.quadraticCurveTo(-1,-1.15,-.1,-1.1);c.quadraticCurveTo(.9,-1.1,1.4,-.45);c.quadraticCurveTo(.2,-.75,-1.1,-.4);c.moveTo(.05,-1.12);c.lineTo(.12,-1.2)},
 spike:c=>{for(let i=-3;i<4;i++){const a=-PI/2+i*.3;c.moveTo(Math.cos(a)*.92,Math.sin(a)*.92);c.lineTo(Math.cos(a+.08)*1.38,Math.sin(a+.08)*1.38)}},
 beehive:c=>{c.moveTo(-1,-.05);c.bezierCurveTo(-1.2,-1.2,-.6,-1.85,0,-1.85);c.bezierCurveTo(.6,-1.85,1.2,-1.2,1,-.05);c.moveTo(-.95,-.6);c.quadraticCurveTo(0,-.35,.95,-.6);c.moveTo(-.85,-1.05);c.quadraticCurveTo(0,-.8,.85,-1.05);c.moveTo(-.6,-1.5);c.quadraticCurveTo(0,-1.3,.6,-1.5)},
 side:c=>{c.moveTo(-1,.05);c.quadraticCurveTo(-1.1,-.95,-.4,-1.05);c.quadraticCurveTo(.5,-1.25,1,-.5);c.moveTo(-.55,-1);c.quadraticCurveTo(.1,-.55,.95,-.5)},
 goggles:c=>{c.moveTo(-1,.1);c.quadraticCurveTo(-1.05,-1.1,0,-1.1);c.quadraticCurveTo(1.05,-1.1,1,.1);c.moveTo(-.05,-.62);c.arc(-.4,-.62,.33,0,7);c.moveTo(.73,-.62);c.arc(.4,-.62,.33,0,7)},
 short:c=>{for(let i=0;i<9;i++){const a=PI*(1.04+i*.115),x=Math.cos(a)*.98,y=Math.sin(a)*1;c.moveTo(x,y);c.arc(x*1.07,y*1.07,.15,a+PI,a+PI*2.6)}},
 scarf:c=>{c.ellipse(0,.02,1.18,1.25,0,0,7);c.moveTo(-.72,-.5);c.quadraticCurveTo(0,-1.05,.72,-.5);c.moveTo(-.7,1);c.quadraticCurveTo(0,1.5,.9,1.25)},
 wrap:c=>{c.moveTo(-1,-.3);c.quadraticCurveTo(-1.35,-1.5,0,-1.45);c.quadraticCurveTo(1.35,-1.5,1,-.3);c.quadraticCurveTo(0,-.75,-1,-.3);c.moveTo(-.9,-.75);c.quadraticCurveTo(.1,-1.2,.9,-.65);c.moveTo(.2,-1.45);c.quadraticCurveTo(.55,-1.95,.75,-1.4)},
 baker:c=>{c.moveTo(-.8,-.45);c.lineTo(-.85,-1);c.bezierCurveTo(-1.6,-1.35,-.8,-2,-.35,-1.65);c.bezierCurveTo(-.1,-2.1,.6,-2,.5,-1.6);c.bezierCurveTo(1.2,-1.8,1.4,-1.15,.85,-1);c.lineTo(.8,-.45);c.closePath()},
 matron:c=>{c.moveTo(-1,.2);c.quadraticCurveTo(-1.2,-.6,-.75,-.75);c.moveTo(1,.2);c.quadraticCurveTo(1.2,-.6,.75,-.75);c.moveTo(-.75,-.7);c.lineTo(-.6,-1.25);c.lineTo(.6,-1.25);c.lineTo(.75,-.7);c.closePath();c.moveTo(0,-1.17);c.lineTo(0,-.8);c.moveTo(-.18,-.98);c.lineTo(.18,-.98)},
 tail:c=>{c.moveTo(-1,0);c.quadraticCurveTo(-1,-1.05,0,-1.05);c.quadraticCurveTo(1,-1.05,1,0);for(const s of[-1,1]){c.moveTo(s*.95,-.5);c.bezierCurveTo(s*1.7,-1,s*1.7,0,s*1.2,.15)}},
 fringe:c=>{c.moveTo(-1.05,.7);c.quadraticCurveTo(-1.25,-1.1,0,-1.1);c.quadraticCurveTo(1.25,-1.1,1.05,.7);c.moveTo(-.85,-.3);c.quadraticCurveTo(0,-.55,.85,-.3)}};
/* moods: C calm, P, B, A, G, Y yawn, S smiling, N next (looking on) */
const face=(c,id,m,w)=>{const L=LOOK[id],T=(p,col,k=1)=>tube(c,p,col,w*k,1,.8);c.fillStyle='#140d18';c.beginPath();c.ellipse(0,0,.98,1.02,0,0,7);c.fill();if(L.h==='beehive'||L.h==='baker'||L.h==='wrap'||L.h==='cap'||L.h==='matron'){c.beginPath();HAIR[L.h](c);c.fill()}
 T(q=>{q.moveTo(-.9,-.3);q.bezierCurveTo(-1.02,.55,-.55,1.02,0,1.02);q.bezierCurveTo(.55,1.02,1.02,.55,.9,-.3);if(L.h==='bald'){q.bezierCurveTo(.85,-1.15,-.85,-1.15,-.9,-.3)}},L.c);
 T(HAIR[L.h],L.hc);
 const eye=(x)=>{T(q=>{if(m==='P'){q.moveTo(x+.17,-.12);q.arc(x,-.12,.17,0,7)}else if(m==='B'||m==='S'){q.moveTo(x-.18,-.05);q.quadraticCurveTo(x,-.28,x+.18,-.05)}else if(m==='A'||m==='Y'){q.moveTo(x-.18,-.12);q.quadraticCurveTo(x,.05,x+.18,-.12)}else if(m==='G'){for(let i=0;i<=14;i++){const a=i*.8,r=.02+.018*i;i?q.lineTo(x+r*Math.cos(a),-.1+r*Math.sin(a)):q.moveTo(x,-.1)}}else{q.moveTo(x+.07,-.15);q.lineTo(x+.07,-.03)}},m==='G'?COL.G:COL.H,.85)};eye(-.38);eye(.38);
 if(!L.kid&&L.h!=='goggles'){T(q=>{q.moveTo(-.55,m==='P'?-.5:-.36);q.quadraticCurveTo(-.38,m==='P'?-.62:-.48,-.2,m==='P'?-.5:-.4);q.moveTo(.55,m==='P'?-.5:-.36);q.quadraticCurveTo(.38,m==='P'?-.62:-.48,.2,m==='P'?-.5:-.4)},L.hc,.65)}
 if(L.g)T(q=>{for(const x of[-.38,.38]){if(L.g===3&&x<0)continue;const r=L.g===2?.31:.28;if(L.g===2){q.rect(x-.3,-.34,.6,.46)}else{q.moveTo(x+r,-.1);q.arc(x,-.1,r,0,7)}}if(L.g<3){q.moveTo(-.1,-.12);q.lineTo(.1,-.12)}else{q.moveTo(.6,.1);q.quadraticCurveTo(.75,.6,.5,.9)}},COL.W,.6);
 T(q=>{q.moveTo(.04,-.02);q.quadraticCurveTo(.2,.2,-.02,.24)},L.c,.7);
 if(L.b==='beard')T(q=>{q.moveTo(-.8,.15);q.quadraticCurveTo(-.95,1.3,0,1.45);q.quadraticCurveTo(.95,1.3,.8,.15);q.moveTo(-.4,.38);q.quadraticCurveTo(0,.28,.4,.38)},COL.H,.8);
 if(L.b==='stache')T(q=>{q.moveTo(-.48,.42);q.quadraticCurveTo(-.2,.24,0,.36);q.quadraticCurveTo(.2,.24,.48,.42)},COL.H,.9);
 if(L.b==='curl')T(q=>{q.moveTo(-.62,.22);q.quadraticCurveTo(-.5,.5,0,.34);q.quadraticCurveTo(.5,.5,.62,.22)},COL.H,.9);
 const my=L.b?.62:.55;T(q=>{if(m==='P'){q.ellipse(0,my+.06,.2,.27,0,0,7)}else if(m==='B'){q.moveTo(-.38,my-.1);q.quadraticCurveTo(0,my+.5,.38,my-.1);q.closePath()}else if(m==='S'||m==='A'){q.moveTo(-.33,my-.04);q.quadraticCurveTo(0,my+(m==='S'?.34:.2),.33,my-.04)}else if(m==='G'){q.moveTo(-.34,my+.05);q.quadraticCurveTo(-.17,my-.15,0,my+.05);q.quadraticCurveTo(.17,my+.25,.34,my+.05)}else if(m==='Y'){q.ellipse(.05,my+.08,.26,.2,0,0,7)}else{q.moveTo(-.2,my+.03);q.quadraticCurveTo(0,my+.1,.22,my)}},m==='P'?COL.P:R1);
 if(L.x==='pearl')T(q=>{for(let i=-2;i<3;i++){q.moveTo(i*.24+.07,1.2-.05*i*i);q.arc(i*.24,1.2-.05*i*i,.07,0,7)}},COL.H,.6);
 if(L.x==='ear')T(q=>{for(const s of[-1,1]){q.moveTo(s*.96+.08,.36);q.arc(s*.96,.36,.09,0,7)}},COL.A,.7);
 if(L.x==='bow')T(q=>{q.moveTo(0,1.18);q.lineTo(-.35,1);q.lineTo(-.35,1.38);q.lineTo(.35,1);q.lineTo(.35,1.38);q.closePath()},COL.P,.7);
 if(L.x==='tie')T(q=>{q.moveTo(-.12,1.08);q.lineTo(.12,1.08);q.lineTo(.02,1.5)},COL.B,.7);
 if(m==='Y')T(q=>{q.moveTo(1.15,-.7);q.lineTo(1.45,-.7);q.lineTo(1.15,-.4);q.lineTo(1.45,-.4)},COL.B,.7)};
const faceS=(id,m,r)=>{r=Math.round(r);return spr('f'+id+m+r,r*4.4,r*4.8,c=>{c.translate(r*2.2,r*2.7);c.scale(r,r);face(c,id,m,Math.max(1.5,r*.095)/r)})};
const drawFace=(c,id,m,x,y,r,k=1)=>{const s=faceS(id,m,r);c.drawImage(s,x-s.w*k/2,y-Math.round(r)*2.7*k,s.w*k,s.h*k)};
/* ---------- the wall, the light on it, the wet ground ---------- */
let DPR=1,w=390,h=844,inT=0,inB=0,S=20,gy=600,cx=10,zoom=1,T=0,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LMP=8,PADX=12,TOPM=30;
let LM,LX,DC,dcKey='',brickP,streakP,zoneNow='';
const makeBrick=()=>{const u=46,W=u*8,H=u*8,c=mk(W,H),g=c.getContext('2d');const S={r:7};g.fillStyle='#4a4350';g.fillRect(0,0,W,H);const bh=u/4*1.04,bw=u*1.0;let row=0;for(let y=0;y<H-1;y+=H/32,row++)for(let i=-1;i<9;i++){const x=i*bw+(row%2)*bw/2,q=.72+rnd(S)*.28,k=rnd(S);g.fillStyle=`rgb(${230*q+20*k|0},${205*q|0},${200*q+14*(1-k)|0})`;const b=H/32-2.2;for(const xx of[x,x-W,x+W]){g.fillRect(xx+1.2,y+1.1,bw-2.4,b);}
  g.fillStyle='rgba(0,0,0,.20)';g.fillRect(x+1.2,y+b-1.2,bw-2.4,2);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+1.2,y+1.1,bw-2.4,1.1);for(let n=0;n<5;n++){g.fillStyle=rnd(S)<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.10)';g.fillRect(x+2+rnd(S)*(bw-7),y+2+rnd(S)*(b-4),1+rnd(S)*4,1+rnd(S)*1.5)}}
 return c};
const BR=makeBrick();
const GLOW={};const glowS=col=>GLOW[col]||(GLOW[col]=(()=>{const c=mk(64,64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(col,.9));r.addColorStop(.18,rgba(col,.55));r.addColorStop(.5,rgba(col,.17));r.addColorStop(1,rgba(col,0));g.fillStyle=r;g.fillRect(0,0,64,64);return c})());
const W2=(c,k=1)=>{c.setTransform(S*zoom*DPR,0,0,S*zoom*DPR*k,(w/2-cx*S*zoom)*DPR,gy*DPR)};
const px=x=>w/2+(x-cx)*S*zoom,py=y=>gy-y*S*zoom;
const stamp=(x,y,col,r,a)=>{LX.globalAlpha=a;LX.drawImage(glowS(col),(x+PADX-r)*LMP,(TOPM-y-r)*LMP,2*r*LMP,2*r*LMP)};
const lightPiece=(o,col,k=1)=>{LX.globalCompositeOperation='lighter';let last=-9;for(const q of o.pt)if(q.s-last>.75){last=q.s;stamp(o.x+o.d*q.x,o.y+q.y,col,3.3,.17*k)}LX.globalAlpha=1};
/* things that hang on the wall: [colour, path in metres, y down, ground 0], light when that part of the garden is won */
const P2=f=>{const p=new Path2D();f(p);return p};const E2=(p,x,y,a,b=a)=>{p.moveTo(x+a,y);p.ellipse(x,y,a,b,0,0,7)};
const DECO={
 lawn:W=>[['A',P2(p=>{p.arc(W-5,-14.4,1.5,.6,5.2);p.quadraticCurveTo(W-5.4,-14.2,W-3.8,-13.5)})],
  ['B',P2(p=>{p.moveTo(9,-.1);p.lineTo(11.4,-2.6);p.moveTo(11.6,-.1);p.lineTo(9.2,-1.6);p.moveTo(9.1,-1.2);p.quadraticCurveTo(10.6,-.4,11.3,-2.5)})],
  ['P',P2(p=>{p.moveTo(15.4,0);p.lineTo(15.4,-3.6);p.moveTo(24,0);p.lineTo(24,-3.6);p.moveTo(15.4,-3.4);p.quadraticCurveTo(19.7,-2.8,24,-3.4);p.moveTo(17,-3.2);p.lineTo(16.8,-1.7);p.lineTo(17.5,-1.7);p.lineTo(17.7,-2.4);p.lineTo(17.9,-1.7);p.lineTo(18.6,-1.7);p.lineTo(18.4,-3.1)})],
  ['H',P2(p=>{p.moveTo(20.4,-3.05);p.lineTo(20.4,-1.5);p.quadraticCurveTo(21.2,-1.1,21.9,-1.5);p.lineTo(21.9,-3.1)})],
  ['G',P2(p=>{for(const x of[28,30]){p.moveTo(x,0);p.lineTo(x,-1);p.arc(x+.5,-1,.5,PI,0);p.lineTo(x+1,0)}E2(p,32.6,-.35,.35)})]],
 pond:W=>[['B',P2(p=>{for(let i=0;i<5;i++){const x=12+i*3;p.moveTo(x,-.05);p.quadraticCurveTo(x+.75,-.45,x+1.5,-.05);p.quadraticCurveTo(x+2.25,.35,x+3,-.05)}}),1],
  ['A',P2(p=>{for(const[x,s]of[[15,1],[22.5,-1]]){p.moveTo(x-1*s,-.5);p.quadraticCurveTo(x-.5*s,-.05,x+.5*s,-.1);p.quadraticCurveTo(x+1.2*s,-.4,x+.7*s,-1);p.quadraticCurveTo(x+.5*s,-1.7,x+1.05*s,-1.75);p.quadraticCurveTo(x+1.4*s,-1.7,x+1.35*s,-1.4);p.lineTo(x+1.75*s,-1.3);p.moveTo(x-1*s,-.5);p.quadraticCurveTo(x-.2*s,-.9,x+.7*s,-1)}})],
  ['G',P2(p=>{for(const x of[9.5,10.2,11,28,28.8,29.5]){p.moveTo(x,0);p.quadraticCurveTo(x+.1,-1.6,x+.5,-2.6-(x%1));p.moveTo(x+.5,-2.6-(x%1));p.lineTo(x+.62,-3.4-(x%1))}})],
  ['H',P2(p=>{p.moveTo(33,0);p.lineTo(33.2,-1.8);p.moveTo(33.6,0);p.lineTo(33.5,-1.8);p.moveTo(32.2,-1.6);p.quadraticCurveTo(33.2,-3.2,34.6,-1.8);p.quadraticCurveTo(33.3,-1.3,32.2,-1.6);p.moveTo(32.6,-2.2);p.bezierCurveTo(31.4,-3.4,33,-3.9,32.1,-4.6);p.lineTo(31,-4.4)})]],
 roof:W=>[['F',P2(p=>{for(let i=0;i<4;i++){const y=-1-i*.05;p.moveTo(2+i*9,y);for(let j=0;j<6;j++)p.quadraticCurveTo(2+i*9+j*1.5+.75,y+1,2+i*9+j*1.5+1.5,y)}})],
  ['O',P2(p=>{for(const x of[10,27]){p.moveTo(x,-1);p.lineTo(x,-4);p.lineTo(x+2.6,-4);p.lineTo(x+2.6,-1);p.moveTo(x+.4,-4);p.lineTo(x+.5,-5);p.lineTo(x+1.1,-5);p.lineTo(x+1.2,-4);p.moveTo(x+1.5,-4);p.lineTo(x+1.6,-5);p.lineTo(x+2.2,-5);p.lineTo(x+2.3,-4)}})],
  ['A',P2(p=>{p.moveTo(19,-1);p.lineTo(19,-5);p.moveTo(17.6,-4);p.lineTo(20.4,-4);p.moveTo(18,-5);p.quadraticCurveTo(18.7,-6.2,19.7,-5.6);p.quadraticCurveTo(20.6,-6,20.2,-7);p.lineTo(20.8,-6.6);p.quadraticCurveTo(21,-5,19.4,-5);p.closePath()})],
  ['D',P2(p=>{p.moveTo(33,-1.1);p.quadraticCurveTo(32.4,-3,33.5,-3.1);p.lineTo(33.5,-3.8);p.lineTo(33.9,-3.4);p.lineTo(34.3,-3.4);p.lineTo(34.7,-3.8);p.quadraticCurveTo(35,-2.8,34.4,-2.5);p.quadraticCurveTo(34.9,-1.8,34.7,-1.1);p.closePath();p.moveTo(33,-1.2);p.quadraticCurveTo(31.2,-1.2,31.7,-2.6)})]],
 beans:W=>[['G',P2(p=>{for(const x of[8,11,14]){p.moveTo(x-.9,0);p.lineTo(x+.1,-5);p.moveTo(x+.9,0);p.lineTo(x-.1,-5);for(let i=1;i<5;i++){const s=i%2?1:-1;p.moveTo(x,-i);p.quadraticCurveTo(x+s*.9,-i-.7,x+s*.95,-i+.1);p.quadraticCurveTo(x+s*.4,-i+.2,x,-i)}}})],
  ['F',P2(p=>{for(const[x,y]of[[20,-1.2],[21.3,-2],[22.4,-1.1],[21.2,-.6]])E2(p,x,y,.45)})],
  ['W',P2(p=>{p.moveTo(26,0);p.lineTo(26,-1.6);p.lineTo(28,-1.6);p.lineTo(28,0);p.closePath();p.moveTo(28,-.5);p.lineTo(29.4,-1.7);p.moveTo(29.1,-2);p.lineTo(29.8,-1.4);p.moveTo(26.2,-1.6);p.quadraticCurveTo(27,-3,27.8,-1.6)})],
  ['A',P2(p=>{p.moveTo(35,0);p.lineTo(35,-4);p.moveTo(33.2,-2.8);p.lineTo(36.8,-2.8);E2(p,35,-4.6,.6);p.moveTo(34,-5.1);p.lineTo(36,-5.1);p.moveTo(34.5,-5.1);p.lineTo(34.7,-5.9);p.lineTo(35.3,-5.9);p.lineTo(35.5,-5.1);p.moveTo(33.2,-2.8);p.lineTo(33,-2);p.moveTo(36.8,-2.8);p.lineTo(37,-2)})]],
 fog:W=>[['D',P2(p=>{for(const x of[11,28]){p.moveTo(x,0);p.quadraticCurveTo(x+.4,-3,x,-5);p.moveTo(x+1,0);p.quadraticCurveTo(x+.8,-3,x+1.2,-5);p.moveTo(x+.1,-4.4);p.quadraticCurveTo(x-1,-5.6,x-2.3,-5.7);p.moveTo(x+1.1,-4.6);p.quadraticCurveTo(x+2.2,-6,x+3.2,-6);p.moveTo(x+.6,-5);p.lineTo(x+.7,-7)}})],
  ['A',P2(p=>{for(const s of[-1,1])E2(p,30.6+s*.4,-6.9,.3);p.moveTo(30.4,-6.6);p.lineTo(30.6,-6.35);p.lineTo(30.8,-6.6);p.moveTo(29.8,-7.4);p.quadraticCurveTo(29.4,-5.3,30.6,-5.9);p.quadraticCurveTo(31.8,-5.3,31.4,-7.4);p.quadraticCurveTo(30.6,-7,29.8,-7.4)})],
  ['O',P2(p=>{p.moveTo(20,0);p.lineTo(20,-4.6);p.moveTo(19.4,-4.6);p.lineTo(20.6,-4.6);p.lineTo(20.9,-6);p.lineTo(19.1,-6);p.closePath();p.moveTo(18.9,-6);p.lineTo(20,-6.8);p.lineTo(21.1,-6)})]],
 cellar:W=>[['O',P2(p=>{for(let i=0;i<4;i++){const x=1+i*10.6;p.moveTo(x,0);p.lineTo(x,-5);p.quadraticCurveTo(x+5.1,-12.6,x+10.2,-5);p.lineTo(x+10.2,0)}})],
  ['A',P2(p=>{for(const x of[4,6.2]){E2(p,x,-1,1);E2(p,x,-1,.6);p.moveTo(x-.15,-1);p.lineTo(x+.15,-1)}E2(p,5.1,-2.75,1);E2(p,5.1,-2.75,.6)})],
  ['G',P2(p=>{for(let i=0;i<5;i++){const x=16+i*.9;p.moveTo(x-.25,0);p.lineTo(x-.25,-1);p.quadraticCurveTo(x-.1,-1.2,x-.1,-1.8);p.lineTo(x+.1,-1.8);p.quadraticCurveTo(x+.1,-1.2,x+.25,-1);p.lineTo(x+.25,0);p.closePath()}})],
  ['B',P2(p=>{p.moveTo(26,0);p.lineTo(26,-3);p.lineTo(30,-3);p.lineTo(30,-1.4);p.lineTo(33,-1.4);p.lineTo(33,-4.2);p.lineTo(38,-4.2);E2(p,28,-3,.5);p.moveTo(27.6,-3);p.lineTo(28.4,-3);p.moveTo(28,-3.4);p.lineTo(28,-2.6)})]],
 drive:W=>[['W',P2(p=>{for(const x of[4,12.4]){p.moveTo(x,0);p.lineTo(x,-4.6);E2(p,x,-5.1,.45)}for(let i=1;i<8;i++){p.moveTo(4+i*1.05,0);p.lineTo(4+i*1.05,-3.4-1.1*Math.sin(i/8*PI))}p.moveTo(4,-1.2);p.lineTo(12.4,-1.2);p.moveTo(4,-3.4);p.quadraticCurveTo(8.2,-5.8,12.4,-3.4)})],
  ['F',P2(p=>{p.moveTo(14.4,-.5);p.lineTo(14.4,-3.6);p.quadraticCurveTo(14.4,-4.2,15,-4.2);p.lineTo(20,-4.2);p.quadraticCurveTo(20.6,-4.2,20.6,-3.4);p.lineTo(20.6,-.5);p.closePath();E2(p,15.9,-.45,.45);E2(p,19.2,-.45,.45);for(let i=0;i<4;i++)p.rect(14.9+i*1.4,-3.6,1,1)})],
  ['A',letters('12',16.9,-2.2,.18)]]
};
const PAN={};const maySign=z=>PAN[z+(w<700)]||(PAN[z+(w<700)]=(()=>{const Z=ZONE[z],t=Z.may,nar=w<700&&z!=='roof',x=nar?.7:z==='drive'?2.2:z==='roof'?12:3,u=Math.min(z==='cellar'?.17:z==='drive'?.24:.27,nar?8.7/wordW('RESIDENTS MAY'):9),y=-(z==='cellar'?Z.c+4:z==='roof'?Z.c+.2:Z.c+1.2);return[letters('RESIDENTS MAY',x,y,u),letters(z==='cellar'?t:t,x,y+7.6*u,u*1.25),x,y,u]})());
const setZone=z=>{zoneNow=z;const Z=ZONE[z];LM=mk((Z.w+PADX*2)*LMP,(TOPM+2)*LMP);LX=LM.getContext('2d');dcKey='';
 const m=maySign(z);LX.globalCompositeOperation='lighter';for(let i=0;i<wordW('RESIDENTS MAY')*m[4];i+=1.4)stamp(m[2]+i,-m[3]-.8,'#ff5a4a',3,.12);for(let i=0;i<wordW(Z.may)*m[4]*1.25;i+=1.2)stamp(m[2]+i,-m[3]-2.9,'#ffb02a',3.2,.15);
 for(let y=1;y<14;y+=3)stamp(-5,y,'#ffb02a',4,.10);LX.globalAlpha=1};
const bakeDeco=()=>{const Z=ZONE[zoneNow],won=zoneWon(zoneNow),k=zoneNow+won+Math.round(S*DPR*10);if(k===dcKey)return;dcKey=k;const s=S*DPR,W=(Z.w+PADX*2)*s,H=(TOPM+1)*s;DC=mk(W,H);const c=DC.getContext('2d');c.setTransform(s,0,0,s,PADX*s,TOPM*s);
 /* the house on the left, where the train comes out, and a pillar on the right */
 const y0=Z.y;c.fillStyle='rgba(6,4,9,.24)';c.fillRect(-PADX,-TOPM,PADX,TOPM+1);c.fillRect(Z.w,-TOPM,PADX,TOPM+1);
 c.fillStyle='rgba(255,190,120,.05)';c.fillRect(-.35,-TOPM,.35,TOPM);c.fillRect(Z.w,-TOPM,.3,TOPM);
 c.fillStyle='#2b1808';c.fillRect(-4.6,-y0-3.2,4.3,3.6);c.fillStyle='rgba(255,176,42,.35)';c.fillRect(-4.6,-y0-3.2,4.3,3.6);c.fillStyle='rgba(255,220,160,.25)';c.fillRect(-4.1,-y0-2.8,3.4,2.6);
 tube(c,P2(p=>{p.moveTo(-4.8,-y0+.3);p.lineTo(-4.8,-y0-2.4);p.quadraticCurveTo(-2.4,-y0-4.6,-.2,-y0-2.4);p.lineTo(-.2,-y0+.3)}),COL.A,.13);
 glass(c,P2(p=>{p.rect(-3.6,-3.4,2.6,3.4);p.moveTo(-2.3,-3.4);p.lineTo(-2.3,0)}),.1,.7);
 for(const[g,p,lit]of DECO[zoneNow](Z.w)){if(lit||won){c.globalAlpha=lit?.6:.5;tube(c,p,COL[g],.09,1,.7);c.globalAlpha=1}else glass(c,p,.1,.75,dim(COL[g],.72))}
 if(Z.low){c.fillStyle='#0b0810';c.fillRect(-PADX,-Z.c-3.4,Z.w+PADX*2,1.6);c.fillStyle='#1a121e';c.fillRect(-PADX,-Z.c-1.8,Z.w+PADX*2,.25);for(let x=0;x<Z.w;x+=3.4){c.fillStyle='#0b0810';c.fillRect(x,-Z.c-1.8,.7,.8)}}
 const m=maySign(zoneNow);tube(c,m[0],'#ff5a4a',.12,.85,.9);tube(c,m[1],COL.A,.17,1,1.1)};
const amb={lawn:['#382b54','#241a32'],pond:['#1f385f','#1a243f'],roof:['#342a66','#2e1d44'],beans:['#283844','#22242c'],fog:['#3a3a57','#2f2c3e'],cellar:['#2e1e1a','#221512'],drive:['#3a2851','#2f1b34']};
const wall=(c)=>{const Z=ZONE[zoneNow];if(!brickP)brickP=c.createPattern(BR,'repeat');bakeDeco();
 c.setTransform(DPR,0,0,DPR,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;const g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,amb[zoneNow][0]);g.addColorStop(1,amb[zoneNow][1]);c.fillStyle=g;c.fillRect(0,0,w,h);
 W2(c);c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter';c.drawImage(LM,-PADX,-TOPM,LM.width/LMP,LM.height/LMP);
 for(const l of dynL){c.globalAlpha=l[4];c.drawImage(glowS(l[2]),l[0]-l[3],-l[1]-l[3],l[3]*2,l[3]*2)}c.globalAlpha=1;
 c.globalCompositeOperation='multiply';c.save();c.scale(1/46,1/46);c.fillStyle=brickP;const L=(cx-w/2/S/zoom-1)*46,R=w/S/zoom*46+92;c.fillRect(L,-gy/S/zoom*46-46,R,gy/S/zoom*46+46);c.restore();c.globalCompositeOperation='source-over';
 c.drawImage(DC,-PADX,-TOPM,DC.width/S/DPR,DC.height/S/DPR);c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='rgba(6,4,9,.24)';const l=px(-PADX),r=px(Z.w+PADX);if(l>0)c.fillRect(0,0,l,gy);if(r<w)c.fillRect(r,0,w-r,gy)};
const dynL=[];
const ground=(c,tr)=>{const Z=ZONE[zoneNow],H=h-gy;c.setTransform(DPR,0,0,DPR,0,0);c.save();c.beginPath();c.rect(0,gy,w,H+1);c.clip();c.fillStyle='#0b0911';c.fillRect(0,gy,w,H);
 W2(c,-.62);c.globalCompositeOperation='lighter';c.globalAlpha=.75;c.drawImage(LM,-PADX,-TOPM,LM.width/LMP,LM.height/LMP);c.globalAlpha=.32;c.lineCap='round';for(const t of tr){if(!t.pa)continue;c.strokeStyle=t.col;c.lineWidth=.32;c.stroke(t.pa)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';c.setTransform(DPR,0,0,DPR,0,0);
 /* ripples and cobbles */
 const n=Math.ceil(H/7);for(let i=0;i<n;i++){const y=gy+3+i*7+i*i*.12,o=(i*37.7-cx*S*zoom)%46;c.fillStyle=i%2?'rgba(5,3,8,.42)':'rgba(5,3,8,.25)';c.fillRect(0,y,w,2.2);if(i<9)for(let x=o-46;x<w+46;x+=46){const k=Math.sin(i*5.1+Math.round((x+cx*S*zoom)/46)*2.3);if(k>.2){c.fillStyle='rgba(255,235,225,'+(.045*k)+')';c.fillRect(x+k*14,y+3,22+k*10,1.3)}}}
 if(Z.pond){const a=px(Z.pond[0]),b=px(Z.pond[1]);c.fillStyle='rgba(30,110,190,.20)';c.fillRect(a,gy,b-a,H);c.strokeStyle='rgba(120,220,255,.5)';c.lineWidth=1.6;for(let i=0;i<4;i++){c.beginPath();for(let x=a;x<=b;x+=8){const y=gy+4+i*11+Math.sin(x*.05+T*(1.4+i*.3)+i)*2.2;x===a?c.moveTo(x,y):c.lineTo(x,y)}c.globalAlpha=.55-i*.12;c.stroke()}c.globalAlpha=1}
 const g=c.createLinearGradient(0,gy,0,h);g.addColorStop(0,'rgba(11,8,16,0)');g.addColorStop(.5,'rgba(11,8,16,.62)');g.addColorStop(1,'rgba(11,8,16,.92)');c.fillStyle=g;c.fillRect(0,gy,w,H);c.fillStyle='rgba(255,230,210,.16)';c.fillRect(0,gy-1,w,1.6);c.restore()};
/* ---------- the track and the train ---------- */
const tw=()=>Math.max(.13,3.6/S/zoom);
const pieceCol=o=>o.white?COL.O:COL[o.feel]||COL.N;
const pathOf=(o,a=0,b=1)=>{const p=new Path2D(),n=o.pt.length-1,g=o.p&&o.p.gap;let on=false;for(let i=0;i<=n;i++){const u=i/n;if(u<a||u>b||(g&&u>g[0]&&u<g[1])){on=false;continue}const q=o.pt[i],x=o.x+o.d*q.x,y=-(o.y+q.y);on?p.lineTo(x,y):p.moveTo(x,y);on=true}return p};
const prep=o=>{if(!o.pa){const n=o.pt.length;o.pa=pathOf(o,.6/n,1-1.2/n);o.col=pieceCol(o);o.mid=o.pt[Math.round((o.p&&(o.p.k==='top')?.5:.55)*(n-1))]}return o};
const socket=(c,x,y)=>{c.fillStyle='#08060b';c.fillRect(x-.2,y-.14,.4,.28);c.fillStyle='#8d8198';c.fillRect(x-.2,y-.14,.4,.06)};
const posts=(c,o)=>{c.fillStyle='rgba(7,5,10,.62)';for(const i of[0,Math.round(o.pt.length*.5)]){const q=o.pt[i],x=o.x+o.d*q.x,y=o.y+q.y;if(y>1.3){c.fillRect(x-.05,-y,.1,y);c.fillRect(x-.35,-.12,.7,.12)}}};
const dress=(c,o,k,front)=>{const p=o.p;if(!p)return;const X=u=>{const q=o.pt[clamp(Math.round(u*(o.pt.length-1)),0,o.pt.length-1)];return[o.x+o.d*q.x,-(o.y+q.y)]},col=o.col,t=k===2;
 const dr=(f,cl=col,W=.07)=>t?tube(c,f,cl,W,1,.7):glass(c,f,W,.7,dim(cl,.7));
 if(p.id==='tunnel'){const[a,y]=X(.14),[b]=X(.86),l=Math.min(a,b),r=Math.max(a,b);if(front){c.fillStyle='rgba(16,8,24,'+(front===2?.42:.88)+')';c.beginPath();c.moveTo(l,y+.35);c.lineTo(l,y-1.4);c.quadraticCurveTo((l+r)/2,y-3.6,r,y-1.4);c.lineTo(r,y+.35);c.fill();dr(q=>{q.moveTo(l,y+.35);q.lineTo(l,y-1.4);q.quadraticCurveTo((l+r)/2,y-3.6,r,y-1.4);q.lineTo(r,y+.35)},COL.D,.1);dr(q=>{const m=(l+r)/2;q.moveTo(m,y-.7);q.bezierCurveTo(m-1.1,y-1.4,m-.5,y-2,m,y-1.5);q.bezierCurveTo(m+.5,y-2,m+1.1,y-1.4,m,y-.7)},COL.P)}}
 if(front)return;
 if(p.lift)for(let i=1;i<12;i++){const[x,y]=X((i+(t?(T*.9)%1:0))/12.5);c.fillStyle=t?'#ffe9c9':'#5d5266';c.fillRect(x-.07,y+.14,.14,.2)}
 if(p.boost)for(let i=0;i<5;i++){const[x,y]=X(.14+i*.17),on=t&&((T*9|0)%5===i);dr(q=>{q.moveTo(x-.25*o.d,y+.3);q.lineTo(x+.2*o.d,y+.65);q.lineTo(x-.25*o.d,y+1)},on?COL.H:COL.F)}
 if(p.brake){for(const u of[.25,.5,.75]){const[x,y]=X(u);dr(q=>{q.moveTo(x-.35,y+.35);q.lineTo(x-.25,y+.8);q.lineTo(x+.25,y+.8);q.lineTo(x+.35,y+.35);q.closePath()},COL.A)}}
 if(p.id==='cork')for(const u of[.18,.34,.5,.66,.82]){const[x,y]=X(u);dr(q=>{q.ellipse(x,y-.5,.42,1.5,0,0,7)},col,.055)}
 if(p.id==='table'){const[x,y]=X(.5);dr(q=>{q.ellipse(x,y+.3,1.7,.35,0,0,7)},COL.R)}
 if(p.wet){const[x,y]=X(.5);dr(q=>{for(let i=-2;i<2;i++){q.moveTo(x+i*1.1,y+.45);q.quadraticCurveTo(x+i*1.1+.28,y+.1,x+i*1.1+.55,y+.45);q.quadraticCurveTo(x+i*1.1+.83,y+.8,x+i*1.1+1.1,y+.45)}},COL.W)}
 if(p.gap&&t){for(let i=1;i<6;i++){const[x,y]=X(.27+.46*i/6);c.fillStyle='rgba(143,208,255,'+(.35+.3*Math.sin(T*6-i))+')';c.fillRect(x-.05,y-.05,.1,.1)}}};
const drawPiece=(c,o,k)=>{prep(o);const W=tw()*(o.white?.6:1);if(k===2){const f=o.fl>0?((o.fl*22|0)%2?1:.15):1;if(f<.5)glass(c,o.pa,W);tube(c,o.pa,o.col,W,f)}else glass(c,o.pa,W,1);dress(c,o,k)};
/* where the train is: V.segs are the pieces one after the other, s counts metres from the first join */
const V={segs:[],s:-2,v:3.4,ph:'ride',L:0,end:0,mood:{},fly:[],spark:[],pop:null,shake:0,done:0,wob:0,push:0,back:null};
const addSeg=(o,e)=>{const g={o,e,s0:V.L,s1:V.L+o.L,hit:false};V.segs.push(g);V.L=g.s1;return g};
const segAt=s=>{for(let i=V.segs.length-1;i>=0;i--)if(s>=V.segs[i].s0)return V.segs[i];return null};
const posAt=s=>{const g=s>=0&&segAt(s);if(!g)return{x:4+s,y:G.y0,d:1,a:0,sx:1,sy:1,v:3.4,g:null,u:0};const o=g.o,P=o.pt,q=clamp(s-g.s0,0,o.L);let a=0,b=P.length-1;while(b-a>1){const m=(a+b)>>1;P[m].s<=q?a=m:b=m}const A=P[a],B=P[b],t=clamp((q-A.s)/((B.s-A.s)||1),0,1),m=(k)=>A[k]+(B[k]-A[k])*t;return{x:o.x+o.d*m('x'),y:o.y+m('y'),d:o.d,a:m('a'),sx:m('sx')*(o.rev?-1:1),sy:m('sy'),v:o.vs[a]+(o.vs[b]-o.vs[a])*t,g,u:(a+t)/(P.length-1)}};
/* car bodies, 1.9 long, wheels on 0, y down */
const CARS=[
 {n:'The Trolley',f:p=>{p.moveTo(-.88,-.25);p.lineTo(-.95,-.95);p.quadraticCurveTo(-.2,-.75,.2,-.8);p.quadraticCurveTo(.8,-.85,1,-1.1);p.quadraticCurveTo(1.05,-.4,.8,-.25);p.closePath()},c:'O'},
 {n:'The Bathtub',f:p=>{p.moveTo(-1,-1);p.lineTo(1,-1);p.quadraticCurveTo(1,-.2,.5,-.2);p.lineTo(-.5,-.2);p.quadraticCurveTo(-1,-.2,-1,-1);p.moveTo(.85,-1);p.quadraticCurveTo(.85,-1.35,.6,-1.3)},c:'W'},
 {n:'The Armchair',f:p=>{p.moveTo(-.95,-.2);p.quadraticCurveTo(-1.2,-1.7,-.75,-1.75);p.quadraticCurveTo(-.5,-1.7,-.5,-.85);p.lineTo(.6,-.85);p.quadraticCurveTo(1.05,-1.2,1,-.6);p.lineTo(.95,-.2);p.closePath()},c:'P'},
 {n:'The Teapot',f:p=>{p.moveTo(-.7,-.2);p.quadraticCurveTo(-1,-.6,-.75,-1);p.lineTo(.65,-1);p.quadraticCurveTo(.8,-.7,1.25,-1.15);p.moveTo(.6,-.2);p.quadraticCurveTo(.95,-.35,1.1,-.85);p.moveTo(-.7,-.2);p.lineTo(.6,-.2);p.moveTo(-.8,-.9);p.quadraticCurveTo(-1.3,-.7,-.78,-.4)},c:'A'},
 {n:'The Piano',f:p=>{p.moveTo(-.95,-.2);p.lineTo(-.95,-1.05);p.lineTo(.5,-1.05);p.lineTo(.5,-.8);p.lineTo(1.05,-.8);p.lineTo(1.05,-.6);p.lineTo(.5,-.55);p.lineTo(.5,-.2);p.closePath();for(let i=0;i<4;i++){p.moveTo(.58+i*.12,-.78);p.lineTo(.58+i*.12,-.64)}},c:'D'},
 {n:'The Bed',f:p=>{p.moveTo(-1,-.2);p.lineTo(-1,-1.5);p.moveTo(-1,-.4);p.lineTo(1,-.4);p.moveTo(1,-.2);p.lineTo(1,-1.05);p.moveTo(-1,-.85);p.quadraticCurveTo(0,-1.1,1,-.8);p.moveTo(-1,-1.25);p.lineTo(-.6,-1.25);p.lineTo(-.6,-.9)},c:'B'},
 {n:'The Swan',f:p=>{p.moveTo(-1.1,-1);p.quadraticCurveTo(-.7,-.1,.2,-.2);p.quadraticCurveTo(1,-.25,.95,-.9);p.bezierCurveTo(.9,-1.4,.6,-1.7,1,-1.9);p.quadraticCurveTo(1.3,-1.95,1.3,-1.65);p.lineTo(1.5,-1.6);p.moveTo(-1.1,-1);p.quadraticCurveTo(-.2,-1.1,.6,-.75)},c:'H'}];
const HR=.8,GAP=2.5;
const carS=(k,r)=>spr('car'+k+r,r*3.6,r*3.2,c=>{c.translate(r*1.8,r*2.6);c.scale(r,r);const b=P2(CARS[k].f);c.fillStyle='#150d19';c.fill(b);tube(c,b,COL[CARS[k].c],Math.max(1.6/r,.09),1,.9);for(const x of[-.55,.55]){c.fillStyle='#150d19';c.beginPath();c.arc(x,-.14,.2,0,7);c.fill();tube(c,q=>q.arc(x,-.14,.17,0,7),COL.H,.06,1,.5)}});
const seats=()=>{const a=G.riders.map(q=>q.id);if(G.E.fin)return['ab',['lu','ok','te','do','wi','os'][Math.max(0,V.segs.length-1)%6],'mt'];return a};
const drawTrain=c=>{const ids=seats(),n=ids.length+(G.E.fin?0:1),r=S*zoom*1.16,R=Math.max(6,r*HR);c.setTransform(DPR,0,0,DPR,0,0);
 for(let i=n-1;i>=0;i--){const q=posAt(V.s-i*GAP-(V.lead||0)),X=px(q.x),Y=py(q.y);if(X<-70||X>w+70)continue;const id=ids[i],m=V.mood[id],mo=m&&m.t>0?m.m:'C';c.save();c.translate(X,Y);c.scale(q.d,1);c.rotate(-q.a);let sx=q.sx,sy=q.sy;if(Math.abs(sx)<.36)sx=.36*(sx<0?-1:1);if(Math.abs(sy)<.2)sy=.2*(sy<0?-1:1);c.scale(sx,sy);
  if(id){const bob=calm?0:Math.sin(T*9+i)*Math.min(1,q.v/12)*r*.05,hx=-r*.08,hy=-r*1.5+bob-(mo==='B'?r*.28:0);
   /* arms */
   c.strokeStyle='#150d19';c.lineWidth=r*.2;const arm=p=>{if(mo==='B'||mo==='P'&&m.t>.9){const k=Math.sin(T*13)*.08;p.moveTo(hx-r*.45,-r*.9);p.quadraticCurveTo(hx-r*1.05,hy,hx-r*(.95+k),hy-r*1.15);p.moveTo(hx+r*.45,-r*.9);p.quadraticCurveTo(hx+r*1.05,hy,hx+r*(.95-k),hy-r*1.15)}else{p.moveTo(hx+r*.3,-r*.85);p.lineTo(hx+r*.8,-r*1)}};tube(c,arm,LOOK[id].c,Math.max(1.4,r*.09),1,.7);
   c.save();c.translate(hx,hy);if(q.d*sx<0)c.scale(-1,1);if(sy<0||Math.abs(q.a)>1.7){}drawFace(c,id,mo,0,0,R);c.restore()}
  else{/* the seat kept free */const g=.55+.25*Math.sin(T*2);c.globalAlpha=g;tube(c,p=>{p.moveTo(-r*.35,-r*1);p.lineTo(-r*.35,-r*1.75);p.quadraticCurveTo(-r*.35,-r*2,-r*.1,-r*2);p.lineTo(r*.15,-r*2);p.quadraticCurveTo(r*.4,-r*2,r*.4,-r*1.75);p.lineTo(r*.4,-r*1)},COL.H,Math.max(1.3,r*.07),1,.8);c.globalAlpha=1}
  put(c,carS(G.carK,Math.round(r)),0,-r*1,1);c.restore()}};
const homeSeg=()=>{const e=G.st,a={x:0,y:0},b={x:(-9-e.x)*e.d,y:BASE-e.y},m0=9,m1=-14*e.d,pt=[];let L=0,ox=0,oy=0;const n=70;for(let i=0;i<=n;i++){const t=i/n,h1=t*t*t-2*t*t+t,h2=3*t*t-2*t*t*t,h3=t*t*t-t*t,x=h1*m0*(e.d>0?1:2)+h2*b.x+h3*m1,y=h2*b.y;if(i)L+=Math.hypot(x-ox,y-oy);ox=x;oy=y;pt.push({x,y,s:L,sx:e.d>0?Math.cos(PI*sm(clamp(t*3.2,0,1))):1,sy:1,a:0})}
 for(let i=1;i<n;i++){const A=pt[i-1],B=pt[i+1];pt[i].a=Math.atan2(B.y-A.y,Math.max(.12,Math.abs(B.x-A.x)))*pt[i].sx}
 return{white:1,pt,L,x:e.x,y:e.y,d:e.d,rev:e.rev,ok:true,vs:pt.map((q,i)=>Math.max(6,Math.sqrt(Math.max(30,e.v*e.v-19*q.y*.8))))}};
/* ---------- sound ---------- */
let AC=null,OUT,NB,rum,rumG,rumF,hum,humG;
const wake=()=>{if(M.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const l=AC.createDynamicsCompressor();l.threshold.value=-14;l.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(l);NB=AC.createBuffer(1,AC.sampleRate*1.5,AC.sampleRate);const d=NB.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const q=Math.random()*2-1;b=b*.6+q*.4;d[i]=b}
  rum=AC.createBufferSource();rum.buffer=NB;rum.loop=true;rumF=AC.createBiquadFilter();rumF.type='bandpass';rumF.frequency.value=200;rumF.Q.value=.8;rumG=AC.createGain();rumG.gain.value=0;rum.connect(rumF);rumF.connect(rumG);rumG.connect(OUT);rum.start();
  hum=AC.createOscillator();hum.type='sawtooth';hum.frequency.value=60;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=240;humG=AC.createGain();humG.gain.value=.012;hum.connect(f);f.connect(humG);humG.connect(OUT);hum.start()}if(AC.state==='suspended')AC.resume()}catch{}};
const on=()=>AC&&!M.mute&&AC.state!=='closed';
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const tone=(f,d=.3,v=.12,type='triangle',at_=0,to=0)=>{if(!on())return;const t=AC.currentTime+at_,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,.008,v,d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.1)};
const hiss=(d,v,f,q=1,at_=0,to=0)=>{if(!on())return;const t=AC.currentTime+at_,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;env(g,t,.006,v,d);s.connect(b);b.connect(g);g.connect(OUT);s.start(t,Math.random());s.stop(t+d+.1)};
/* a voice: a buzz through two mouths' worth of filter. kind: whoo, aah, mmm, hee, yawn */
const VO={whoo:[[300,700],[420,950],.5,1.5],aah:[[750,1200],[650,1050],.55,1.12],mmm:[[260,600],[250,560],.55,.9],hee:[[330,2100],[300,2300],.34,1.25],yawn:[[600,950],[300,650],.8,.6]};
const voice=(k,p,v=.1,at_=0)=>{if(!on())return;const[a,b,d,bend]=VO[k],t=AC.currentTime+at_,o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(p,t);o.frequency.exponentialRampToValueAtTime(p*bend,t+d*.55);o.frequency.exponentialRampToValueAtTime(p*(k==='whoo'?1.05:bend*.85),t+d);lf.frequency.value=6.5;lg.gain.value=p*.022;lf.connect(lg);lg.connect(o.frequency);env(g,t,.05,v,d);for(let i=0;i<2;i++){const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=7;f.frequency.setValueAtTime(a[i],t);f.frequency.linearRampToValueAtTime(b[i],t+d);o.connect(f);f.connect(g)}g.connect(OUT);o.start(t);lf.start(t);o.stop(t+d+.15);lf.stop(t+d+.15)};
const PITCH={ab:300,ok:130,lu:330,ha:115,do:350,te:150,iv:310,be:140,sa:230,wi:380,ge:165,ma:270,fr:290,os:120,no:320,pe:175,cl:260,hu:110,mt:340,pi:520,su:560};
const SC=[0,2,4,7,9,12,14,16,19,21,24,26,28],nt=i=>196*Math.pow(2,SC[clamp(i,0,12)]/12),FB={P:0,B:4,A:2,G:3};
const SND={press(){hiss(.05,.12,2600,3);tone(1500,.05,.03,'square')},
 lit(f,n){tone(2300,.07,.05,'sine');hiss(.09,.1,5200,4);const b=nt(FB[f]+Math.min(n,8));tone(b,.5,.1,'triangle',.03);tone(b*1.5,.35,.05,'sine',.08);if(on()){humG.gain.setTargetAtTime(.05,AC.currentTime,.02);humG.gain.setTargetAtTime(.012,AC.currentTime+.18,.15)}},
 no(){tone(110,.12,.09,'square');tone(98,.14,.08,'square',.1)},
 feel(f,n,ids){const k={P:'aah',B:'whoo',A:'mmm',G:'hee'}[f],v=f==='A'?.09:.08+Math.min(n,9)*.012;ids.forEach((id,i)=>{voice(k,PITCH[id]*(1+Math.min(n,9)*.02),v,i*.06);if(f==='G')voice('hee',PITCH[id]*1.12,v*.8,.17+i*.06)})},
 yawn(id){voice('yawn',PITCH[id]*.8,.12)},wish(i){tone(nt(5+i),.5,.12,'sine');tone(nt(7+i),.5,.08,'sine',.07)},
 happy(){[0,2,4,7].forEach((q,i)=>{tone(nt(q+4),.6,.1,'triangle',i*.08);tone(nt(q+2),.7,.05,'sine',i*.08)})},
 row(){[0,2,3,5,7,9].forEach((q,i)=>{tone(nt(q+3),.8,.1,'triangle',i*.06);tone(nt(q)/2,.6,.07,'sawtooth',i*.06)});hiss(.9,.1,900,.7,0,5000)},
 splash(){hiss(.6,.3,900,.6,0,300)},roll(){tone(420,.7,.09,'triangle',0,120)},push(){[0,.16,.32].forEach(a=>{hiss(.09,.16,240,1,a);tone(90,.1,.1,'sine',a)})},back(){tone(880,.15,.09,'sine');tone(1320,.25,.09,'sine',.08)},trick(){tone(520,.12,.1,'square');tone(780,.2,.08,'triangle',.08)},tap(){tone(640,.07,.07,'triangle')},
 flick(){hiss(.05,.12,3800,5);tone(118,.12,.04,'sawtooth')},chord(f,n){const b=nt(FB[f]+n%6);tone(b,.7,.09,'triangle');tone(b/2,.8,.08,'sine');tone(b*1.25,.6,.05,'triangle',.05);tone(b*1.5,.6,.05,'triangle',.1)},snare(){hiss(.08,.08,2400,1)},kick(){tone(120,.16,.16,'sine',0,45)}};
const rumble=v=>{if(!on())return;const t=AC.currentTime,m=V.moving?clamp(v/18,0,1):0;rumG.gain.setTargetAtTime(m*m*.26+m*.05,t,.07);rumF.frequency.setTargetAtTime(130+m*620,t,.08)};
/* ---------- the page's own state ---------- */
const KEY='residents-may-whoop-1';let M=fresh(),G=null,resting=false,hidden=false,panel='',cardOn=false,trial=0;
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(M))}catch{}},save=()=>store();
try{const q=localStorage.getItem(KEY);if(q)M=mend(JSON.parse(q))}catch{M=fresh()}
const zoneWon=z=>EVE.every((e,i)=>e.z!==z||e.fin||M.ev[i]);
const zoneOpen=z=>M.fin||EVE.some((e,i)=>e.z===z&&(i===0||M.ev[i-1]));
let prog={},shown={chain:0,best:0,tubes:0};
const begin=(e,z,cur)=>{shut();if(cur){G=replay(M,cur)}else{const seed=(M.n*7919+Math.floor(Math.random()*1e6))|0;G=startEve(M,e,seed,z);M.cur={e,seed:G.seed,log:'',z:G.z,sel:M.sel,grid:M.grid.slice()}}
 G.carK=M.car;if(M.fin&&ZONE.lawn.may!=='WHOOP!'){ZONE.lawn.may='WHOOP!';delete PAN.lawntrue;delete PAN.lawnfalse}setZone(G.z);V.segs=[];V.L=0;V.s=-1.6;V.v=3.4;V.ph='ride';V.mood={};V.fly=[];V.spark=[];V.pop=null;V.done=0;V.back=null;V.lead=0;V.say=null;V.name='';V.old=0;V.fin=0;V.finS=0;V.push=0;V.outT=0;V.ending=G.over;V.t0=T;zoom=1;prog={};for(const q of G.riders)prog[q.id]=q.k;shown={chain:G.chain,best:G.best,tubes:G.tubes};
 for(const o of G.tr)if(o.ok){prep(o);lightPiece(o,o.col);addSeg(o,null).hit=true}if(G.tr.length)V.s=Math.max(-1.6,V.L-1.2);else say(G.riders[0].id,WHO[G.riders[0].id].say);
 size();camGo(true);hand={at:T,on:0};badge();store()};
const say=(id,t)=>{V.say={id,t,at:T,d:3.2+t.length*.045}};
let hand={at:0,on:0};
const lay_=(o,e)=>{if(!o.ok)return failSeg(o,e);prep(o);o.fl=calm?0:.32;lightPiece(o,o.col);const g=addSeg(o,e);SND.lit(o.feel,e.chain);const q=o.end;for(let i=0;i<9;i++)V.spark.push({x:o.x+o.d*(o.pt[0].x),y:o.y,vx:(Math.random()-.5)*7,vy:Math.random()*6,t:.5,c:o.col});return g};
const failSeg=(o,e)=>{prep(o);o.col=COL.N;const g=addSeg(o,e);g.fail=true;SND.flick();return g};
const choose=i=>{if(!G||G.over||V.ph!=='ride'||cardOn||panel)return false;if(G.hand[i]&&G.hand[i].legal){const g=V.segs.at(-1);if(V.back)endBack();else if(g&&g.fail)dropGrey(g)}const o=G.hand[i];if(!o)return false;if(!act(G,i+'')){SND.no();return false}M.cur.log=G.log;store();hand={at:T,on:0,used:1};if(V.say&&T-V.say.at>1.2)V.say.d=Math.min(V.say.d,T-V.say.at+.8);pull();return true};
const doTrick=()=>{if(!G||V.ph!=='ride'||!canTrick(G)){SND.no();return}M.seen.tr=1;act(G,'h');M.cur.log=G.log;store();SND.trick();hand={at:T,on:0,used:1};pull()};
const pull=()=>{for(const e of G.ev.splice(0)){if(e.k==='lay'){lay_(e.o,e);shown.tubes=tubesNow()}else if(e.k==='over')V.ending=true;else if(e.k==='trick'){shown.tubes=tubesNow();if(e.t==='shove'||e.t==='brake')V.wob=1;V.trickT=T}}};
const mood=(id,m,t)=>{V.mood[id]={m,t}};
const pop=(t,col,big)=>{V.pop={t,col,at:T,big}};
const whoop=n=>n<3?'':'WH'+'O'.repeat(Math.min(7,n-1))+'P!';
/* the train reaches the moment of a piece */
const feelIt=g=>{const o=g.o,e=g.e,ids=G.riders.map(q=>q.id);g.hit=true;if(!e){return}
 if(G.E.fin)PEOPLE.forEach(id=>mood(id,e.yawn?'Y':o.feel,1.5));
 if(o.tags.includes('W')){SND.splash();const q=posAt(V.s);for(let i=0;i<34;i++)V.spark.push({x:q.x+(Math.random()-.5)*2,y:.3,vx:(Math.random()-.5)*9+q.d*3,vy:4+Math.random()*7,t:.9,c:COL.W,g:1})}
 if(e.yawn){ids.forEach(id=>mood(id,'Y',1.8));SND.yawn(ids[0])}else{ids.forEach(id=>mood(id,o.feel,1.5));SND.feel(o.feel,e.chain,ids)}
 for(const[id,k,full]of e.got){const q=posAt(V.s),a=ui.r[ids.indexOf(id)],w1=G.riders.find(q=>q.id===id).w[k];V.fly.push({g:w1,x:px(q.x),y:py(q.y)-40,a,k,id,full,t:0})}
 if(e.back){V.fly.push({g:'tube',x:px(o.x),y:py(o.y)-30,a:null,t:-.15,n:e.back})}shown.tubes=tubesNow();
 shown.chain=e.yawn?1:e.chain;const was=shown.best;shown.best=Math.max(shown.best,e.chain);
 if(shown.best>=G.E.k&&was<G.E.k){SND.row();pop(whoop(shown.best),COL.P,1);V.shake=calm?0:.5;burst()}else if(!e.yawn&&e.chain>=3&&(e.chain%2||e.chain>=G.E.k))pop(whoop(e.chain),o.col,0)};
const burst=()=>{const q=posAt(V.s);for(let i=0;i<(calm?14:60);i++){const a=i/60*2*PI*3,r=4+Math.random()*9;V.spark.push({x:q.x,y:q.y+1.5,vx:Math.cos(a)*r,vy:Math.sin(a)*r+3,t:.7+Math.random()*.6,c:[COL.P,COL.B,COL.A,COL.G][i%4]})}};
const tubesNow=()=>Math.max(0,G.tubes-V.segs.reduce((n,g)=>n+(!g.hit&&g.e&&g.e.back||0),0)-V.fly.reduce((n,f)=>n+(f.g==='tube'&&!f.end?f.n:0),0));
/* a grey piece gives its wishes (going backwards) once, when the train rolls or when the piece is taken away early */
const greyGot=g=>{if(g.paid)return;g.paid=1;const q=posAt(V.s),ids=G.riders.map(q=>q.id);for(const[id,k,full]of(g.e&&g.e.got)||[])V.fly.push({g:'R',x:px(q.x),y:py(q.y)-40,a:ui.r[ids.indexOf(id)],k,id,full,t:0})};
const dropGrey=g=>{greyGot(g);V.segs.pop();V.L=g.s0;if(V.s>V.L-.9)V.push={from:V.s,to:V.L-.9,t:0}};
const endBack=()=>{const b=V.back;if(!b)return;V.back=null;greyGot(b.g);V.segs.pop();V.L=b.g.s0;if(V.s!==V.L){V.push={from:V.s,to:V.L-.9,t:0}}G.riders.forEach(q=>mood(q.id,'S',1.2))};
const finish=()=>{V.ending=false;V.ph='home';addSeg(prep(homeSeg()),null).hit=true};
const lapGo=()=>{V.ph='lap';V.s=-2;V.beat=0;V.lapT=0;V.segs.forEach(g=>g.hit=!g.e&&!g.o.feel);camGo(true)};
const showOff=()=>{if(V.ph==='show')return;V.ph='show';V.showT=0;V.segs=V.segs.filter(g=>!g.o.white&&!g.fail);{let a=4,b=8,t=5,m=9;for(const g of V.segs)for(const q of g.o.pt){const x=g.o.x+g.o.d*q.x,y=g.o.y+q.y;a=Math.min(a,x);b=Math.max(b,x);t=Math.max(t,y)}if(h-inB<700||w>700)t=Math.max(t,.8-maySign(G.z)[3]);V.box=[a,b,0,t]}V.moving=0;result()};
const ride=dt=>{V.moving=0;const L=V.L;for(const k in V.mood){V.mood[k].t-=dt}
 if(resting||panel)return;
 if(V.push){const p=V.push;p.t+=dt*1.3;V.s=p.from+(p.to-p.from)*sm(clamp(p.t,0,1));V.moving=1;V.v=3;if(!p.snd){p.snd=1;SND.push()}if(p.t>=1)V.push=0;return}
 if(V.back){const b=V.back;b.t+=dt;const q=posAt(V.s),q2=posAt(V.s+.25),sl=(q2.y-q.y)/.25;V.v+=-G9*sl*dt*1.5;V.v*=Math.exp(-dt*(b.t>1.6?.75:.12));V.s+=V.v*dt*1.25;const lo=Math.max(-1,b.lo),hi=b.g.s0+b.stop;if(V.s<lo){V.s=lo;V.v=Math.abs(V.v)*.4}if(V.s>hi){V.s=hi;V.v=Math.min(0,-V.v*.3)}V.moving=1;if(V.v<-1&&!b.r){b.r=1;SND.roll();const ids=G.riders.map(q=>q.id);ids.forEach(id=>mood(id,'P',1.6));SND.feel('B',3,ids);greyGot(b.g)}if(b.t>4.6||(b.t>1.8&&Math.abs(V.v)<.5))endBack();return}
 let k=1.25;const d=L-V.s;if(V.ph==='ride'){if(V.ending&&V.segs.every(g=>g.hit)&&d<3&&!V.back){finish();return}const n=V.segs[V.segs.length-1];if(!(V.ending||(n&&n.fail)))k*=clamp((d-.5)/3.4,0,1)}else if(V.ph==='lap')k=1.7;else if(V.ph==='show')return;
 const q=posAt(V.s);let v=q.v*(V.s<0?1.15:1);V.v+=(v-V.v)*Math.min(1,dt*14);const step=V.v*k*dt;V.s+=step;V.moving=clamp(k,0,1);V.eff=V.v*Math.min(k,1.3);
 for(const g of V.segs){if(!g.hit){const o=g.o;if(g.fail){const st=o.pt[Math.max(0,o.fail-1)].s;if(V.s>=g.s0+st-.05){g.hit=true;V.back={g,t:0,stop:st,lo:lowOf(g)};V.v=0;return}}else{const m=o.p.k==='top'?o.pt[o.pt.length>>1].s:o.L*.55;if(V.s>=g.s0+m){if(V.ph==='lap'){g.hit=true;G.riders.forEach(q=>mood(q.id,o.feel,1.1));SND.chord(o.feel,V.beat++);if(V.beat%3===0)SND.feel(o.feel,4,[G.riders[V.beat%G.riders.length].id])}else feelIt(g)}}}}
 if(V.ph==='home'&&V.s>L-2){if(G.b&1)lapGo();else showOff()}else if(V.ph==='lap'){V.lapT+=dt;if(V.s>L-1.5)showOff()}};
const lowOf=g=>{let lo=-1;for(const q of V.segs)if(q!==g&&(q.o.p&&(q.o.p.lift||q.o.p.boost||q.o.p.brake)))lo=q.s1-.1;return Math.min(lo,g.s0)};
const camGo=(snap,dt=0)=>{if(!G)return;const Z=ZONE[G.z],q=posAt(V.s-(V.ph==='ride'?.6:0)),half=w/2/S;let t=q.x+q.d*(q.sx<0&&!q.g?-1:1)*2.6;if(V.ph==='ride'&&!V.ending){const e=G.st;t=(q.x*1+e.x+e.d*3.4)/2;if(Math.abs(e.x-q.x)>half*1.3)t=q.x+Math.sign(e.x-q.x)*half*.5}
 if(V.ph==='show'){const b=V.box,u=sm(clamp(V.showT/1.1,0,1)),top=inT+(w<700?74:52),bot=ui.showB-26;zoom=1+(Math.min(w>700?1:1.25,(w-36)/((b[1]-b[0]+1)*S),(bot-top)/((b[3]+.6)*S))-1)*u;const H=(b[3]+.6)*S*zoom,g2=Math.min(bot,top+(bot-top-H)*.62+H);gy=ui.gy+(g2-ui.gy)*u;t=(b[0]+b[1])/2}else{zoom=1;gy=ui.gy}
 const hz=w/2/S/zoom,lo=hz-3.4,hi=Z.w+2.4-hz;t=V.ph==='show'?t:lo>hi?Z.w/2:clamp(t,lo,hi);cx=snap?t:cx+(t-cx)*(1-Math.exp(-dt*(V.ph==='show'?5:3.6)))};
const told=()=>'Residents May Whoop: '+(M.fin?'the garden is open all night. ':'night '+(nextEve(M)+1)+' of '+EVE.length+'. ')+bulbs(M)+' bulbs lit, '+M.signs.length+' signs built'+(M.signs.length?', the last one called '+M.signs.at(-1).n:'')+'.';
/* ---------- sizes ---------- */
const ui={r:[],cards:[],trick:null};
const size=()=>{w=Page.innerWidth;h=Page.innerHeight;const p=getComputedStyle($('probe'));inT=parseFloat(p.paddingTop)||0;inB=parseFloat(p.paddingBottom)||0;const D=Math.min(2,window.devicePixelRatio||1)*slowK;if(D!==DPR){DPR=D;sprites.clear()}if(C.width!==Math.round(w*DPR)||C.height!==Math.round(h*DPR)){C.width=Math.round(w*DPR);C.height=Math.round(h*DPR)}dcKey='';
 const low=h-inB<560,wide=w>900&&h>640,bot=h-inB-(w>700&&!(G&&G.tk==='peek')?26:46);ui.wide=wide;ui.th=low?70:wide?108:88;ui.ty=bot-ui.th;ui.tubeY=ui.ty-15;ui.gy=gy=ui.tubeY-20;ui.rt=inT+6;ui.R=low?15:wide?24:19;ui.rh=ui.R*2.95+22;ui.showB=low?inT+150:Math.min(h*.46,430);
 if(G){const Z=ZONE[G.z],top=ui.rt+ui.rh+(low?0:14);S=Math.max(8,Math.min((gy-top)/(Z.c+(low?.4:1.6)),Math.max(w/13.4,w>700?w/30:0),w>900?64:32))}
 const n=G?G.riders.length:1,W=Math.min(w-108,n*(wide?210:150)),x0=w/2-W/2;ui.r=[];for(let i=0;i<n;i++)ui.r.push({x:x0+W/n*(i+.5),y:ui.rt+ui.R*1.9,w:W/n});
 const tw_=G&&G.tk?(wide?84:62):0,cw=Math.min(wide?156:118,(w-20-tw_-(tw_?8:0)-16)/3),all=cw*3+16+(tw_?tw_+8:0);ui.cw=cw;ui.edge=all/2+12;ui.cx=w/2-all/2;ui.tk=tw_?{x:ui.cx+cw*3+24,y:ui.ty,w:tw_,h:ui.th}:null;
 for(const i of['snd','home'])$(i).style.top=inT+6+'px';if(cardOn)cardPos()};
const cardBox=i=>{const n=G.hand.length;return{x:ui.cx+(ui.cw+8)*i+(3-n)*(ui.cw+8)/2,y:ui.ty,w:ui.cw,h:ui.th}};
/* ---------- the picture ---------- */
const rr=(c,x,y,a,b,r)=>{c.beginPath();c.roundRect(x,y,a,b,r)};
const ghostKnob=o=>{const q=o.pt[clamp(Math.round((o.p.k==='top'?.5:o.p.turn?.5:.72)*(o.pt.length-1)),0,o.pt.length-1)];return[clamp(px(o.x+o.d*q.x),24,w-24),clamp(py(o.y+q.y),ui.rt+ui.rh+20,gy-6)]};
const foggy=()=>ZONE[G.z].fog&&G.tk!=='peek';
const drawGhosts=c=>{if(V.ph!=='ride'||G.over||V.back)return;const near=clamp(1.5-(V.L-V.s)/26,.35,1);G.hand.forEach((o,i)=>{if(!o.legal)return;prep(o);W2(c);const f=foggy(),col=!o.ok?COL.N:f?'#8a86a5':o.col,hot=press&&press.k==='card'&&press.i===i,W=tw();c.globalAlpha=near;c.lineCap=c.lineJoin='round';if(hot){tube(c,o.pa,col,W*1.1,1)}else{glass(c,o.pa,W,.9,dim(col,.75));c.globalAlpha=near*(.5+.25*Math.sin(T*3+i*2));c.strokeStyle=col;c.lineWidth=W*.45;c.stroke(o.pa)}
  /* a spark that runs the way you would go */
  if(!calm){const u=(T*.7+i*.33)%1,n=o.ok?o.pt.length-1:o.fail,q=o.pt[Math.min(o.pt.length-1,Math.floor(u*n))];c.globalAlpha=near*(1-u*.5);c.globalCompositeOperation='lighter';c.drawImage(glowS(o.ok&&!f?o.col:COL.H),o.x+o.d*q.x-.8,-(o.y+q.y)-.8,1.6,1.6);c.globalCompositeOperation='source-over'}
  c.globalAlpha=near;c.setTransform(DPR,0,0,DPR,0,0);const[kx,ky]=ghostKnob(o);c.fillStyle='rgba(16,10,20,.85)';c.beginPath();c.arc(kx,ky,15,0,7);c.fill();c.lineWidth=2;c.strokeStyle=col;c.stroke();if(!o.ok)sign(c,'R',kx,ky,7,1);else if(f){c.fillStyle='#d8d2ea';c.font='700 17px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillText('?',kx,ky+6)}else sign(c,o.feel,kx,ky,7,1);c.globalAlpha=1})};
/* small picture of a piece for the tray */
const mini=(id,W,H,col,st,d=1)=>spr('m'+id+W+H+col+st+d,W,H,c=>{if(d<0){c.translate(W,0);c.scale(-1,1)}const p=PIECE[id],xs=p.pt.map(q=>q.x),x0=Math.min(...xs),x1=Math.max(...xs),s=Math.min((W-20)/Math.max(3,x1-x0),(H-18)/Math.max(2.2,p.top-p.low));c.translate(W/2-(x0+x1)/2*s,H/2+(p.top+p.low)/2*s);c.scale(s,s);const o={p,pt:p.pt,x:0,y:0,d:1},q=pathOf(o);const wd=3.6/s;if(st===0)glass(c,q,wd,.8);else tube(c,q,col,wd,1,.9);
 const L=p.pt[0];c.fillStyle='#fff';c.beginPath();c.arc(L.x,-L.y,2.6/s,0,7);c.fill();const e=p.pt[p.pt.length-1],e0=p.pt[p.pt.length-4],a=Math.atan2(-(e.y-e0.y),e.x-e0.x);c.strokeStyle=col;c.lineWidth=2.4/s;c.beginPath();for(const k of[-2.5,2.5]){c.moveTo(e.x,-e.y);c.lineTo(e.x+Math.cos(a+k)*8/s,-e.y+Math.sin(a+k)*8/s)}c.stroke();
 if(p.gap)for(let i=1;i<5;i++){const q=p.pt[Math.round((.27+.46*i/5)*56)];c.fillStyle=col;c.fillRect(q.x-1/s,-q.y-1/s,2/s,2/s)}if(p.lift){for(let i=1;i<7;i++){const q=p.pt[i*8];c.fillStyle='#ffe9c9';c.fillRect(q.x-1.5/s,-q.y+4/s,3/s,4/s)}}if(p.boost)for(const x of[2,4,6]){c.beginPath();c.moveTo(x,4/s);c.lineTo(x+6/s,10/s);c.lineTo(x,16/s);c.stroke()}if(p.dark){c.beginPath();c.moveTo(1.5,2/s);c.lineTo(1.5,-8/s);c.quadraticCurveTo(4.2,-30/s,7,-8/s);c.lineTo(7,2/s);c.stroke()}if(p.brake)for(const x of[1.8,3.7,5.6]){c.strokeRect(x-4/s,5/s,8/s,7/s)}if(p.wet){c.strokeStyle=COL.W;c.beginPath();for(let x=1.5;x<7;x+=1.4){c.moveTo(x,10/s);c.quadraticCurveTo(x+.35,5/s,x+.7,10/s);c.quadraticCurveTo(x+1.05,15/s,x+1.4,10/s)}c.stroke()}if(p.back){c.beginPath();c.ellipse(3,6/s,2,5/s,0,0,7);c.stroke()}if(p.id==='cork')for(const x of[2,3.8,5.6,7.6]){c.lineWidth=1.6/s;c.beginPath();c.ellipse(x,-6/s,5/s,13/s,0,0,7);c.stroke()}});
const wants=o=>G.riders.map((q,i)=>o.ok||q.w[q.k]==='R'?(q.k<q.w.length&&hits(G,o).includes(q.w[q.k])?i:-1):-1).filter(i=>i>=0);
const drawTray=c=>{if(V.ph!=='ride')return;const out=G.over?clamp((T-(V.outT||(V.outT=T)))*3,0,1):0;if(!G.over)V.outT=0;if(out>=1)return;c.globalAlpha=1-out;G.hand.forEach((o,i)=>{const b=cardBox(i),hot=press&&press.k==='card'&&press.i===i,f=foggy(),col=!o.legal?'#4a4152':!o.ok?COL.N:f?'#a5a0c0':COL[o.feel],y=b.y+(hot?3:0),k=hot?.96:1;c.save();c.translate(b.x+b.w/2,y+b.h/2);c.scale(k,k);c.translate(-b.w/2,-b.h/2);
  c.fillStyle=hot?dim(col,.3):'#160e1c';rr(c,0,0,b.w,b.h,15);c.fill();const wt=o.legal&&!f?wants(o):[];c.globalAlpha=(1-out)*(o.legal?1:.5);if(wt.length){c.globalCompositeOperation='lighter';c.strokeStyle=col;c.globalAlpha=(1-out)*(.16+.08*Math.sin(T*4));c.lineWidth=9;c.stroke();c.globalCompositeOperation='source-over';c.globalAlpha=1-out}c.lineWidth=wt.length?3:2;c.strokeStyle=o.legal?col:'#3b3342';c.stroke();
  put(c,mini(o.id,Math.round(b.w-10),Math.round(b.h-24),o.legal?(o.ok?(f?'#a5a0c0':COL[o.feel]):COL.N):'#5a5063',o.legal&&o.ok?1:0,o.d),b.w/2,b.h/2+8);
  if(o.legal){let x=16;const L=o.ok?(f?[]:[o.feel,...o.tags]):['R'];for(const g of L){sign(c,g,x,14,6.5,2);x+=19}if(f&&o.ok){c.fillStyle='#d8d2ea';c.font='700 17px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillText('?',16,20)}
   wt.forEach((r,j)=>drawFace(c,G.riders[r].id,'S',b.w-15-j*21,18,8.5))}
  else{c.strokeStyle='#8a7d92';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(12,9);c.lineTo(21,18);c.moveTo(21,9);c.lineTo(12,18);c.stroke()}
  c.restore()});
 if(ui.tk){const b=ui.tk,ok=canTrick(G),hot=press&&press.k==='trick',on_=G.wild||G.somer||G.echo,pas=TRICK[G.tk].k===0;c.globalAlpha=(1-out)*(ok||pas||on_?1:.45);c.fillStyle=hot?'#3a2a12':'#160e1c';rr(c,b.x,b.y+(hot?3:0),b.w,b.h,15);c.fill();c.lineWidth=2;c.strokeStyle=on_?COL.G:COL.A;c.stroke();drawFace(c,G.sel,on_?'B':ok?'S':'C',b.x+b.w/2,b.y+b.h*.36,Math.min(15,b.h*.19));trickIcon(c,G.tk,b.x+b.w/2,b.y+b.h*.71,8);for(let i=0;i<G.uses;i++){c.fillStyle=COL.A;c.beginPath();c.arc(b.x+b.w/2+(i-(G.uses-1)/2)*9,b.y+b.h-7,2.8,0,7);c.fill()}}
 c.globalAlpha=1;
 if(G.tk==='peek'&&G.nx.length){const n=G.nx.length;G.nx.forEach((id,i)=>put(c,mini(id,46,34,'#a99fb5',0),w/2+(i-(n-1)/2)*50,h-inB-24,.9))}};
const trickIcon=(c,t,x,y,r)=>put(c,spr('t'+t+r,r*4,r*3,q=>{q.translate(r*2,r*1.5);q.scale(r,r);const f={swap:p=>{p.moveTo(-1.1,-.4);p.lineTo(.8,-.4);p.lineTo(.4,-.8);p.moveTo(1.1,.4);p.lineTo(-.8,.4);p.lineTo(-.4,.8)},lift:p=>{p.moveTo(-1,.7);p.lineTo(.8,-.7);p.moveTo(.1,-.75);p.lineTo(.85,-.75);p.lineTo(.8,0)},somer:p=>{p.arc(0,0,.75,-.6,4.6);p.lineTo(-.45,-.95);p.moveTo(-.05,-.75);p.lineTo(-.35,-.3)},glass:p=>{p.moveTo(-1,.2);p.lineTo(.2,.2);p.moveTo(.7,-.35);p.lineTo(.7,.75);p.moveTo(.15,.2);p.lineTo(1.25,.2)},peek:p=>{p.moveTo(-1.1,0);p.quadraticCurveTo(0,-1.1,1.1,0);p.quadraticCurveTo(0,1.1,-1.1,0);p.moveTo(.28,0);p.arc(0,0,.28,0,7)},brake:p=>{p.moveTo(-.7,.7);p.lineTo(.3,-.7);p.moveTo(-1,.7);p.lineTo(.9,.7);p.moveTo(.55,-.8);p.arc(.35,-.8,.2,0,7)},wild:p=>{GLYPH.X(p)},shove:p=>{p.moveTo(-1.1,0);p.lineTo(.9,0);p.moveTo(.35,-.6);p.lineTo(.95,0);p.lineTo(.35,.6)},echo:p=>{for(const a of[.35,.75,1.15]){p.moveTo(-.6+a*Math.cos(-.8),a*Math.sin(-.8));p.arc(-.6,0,a,-.8,.8)}},turn:p=>{p.moveTo(-.9,-.6);p.lineTo(.2,-.6);p.arc(.2,0,.6,-PI/2,PI/2);p.lineTo(-.7,.6);p.moveTo(-.35,.2);p.lineTo(-.8,.6);p.lineTo(-.35,1)},count:p=>{p.moveTo(-.9,.8);p.lineTo(-.3,.1);p.lineTo(.2,.4);p.lineTo(.95,-.7);p.moveTo(.4,-.75);p.lineTo(.95,-.7);p.lineTo(.95,-.15)},boost:p=>{p.ellipse(0,-.55,.22,.5,0,0,7);p.moveTo(0,0);p.ellipse(0,.55,.22,.5,0,-PI/2,5)}}[t];tube(q,f,COL.A,.24,1,.7)}),x,y);
const drawName=c=>{if(V.ph!=='show'||!V.name||V.fin)return;const a=V.showT-.7;if(a<0)return;const t=V.name.toUpperCase().replace(/’/g,"'").replace(/,/g,''),L=[t],W0=wordW(t);if((w-120)/W0<2.7&&t.includes(' ')){const q=t.split(' ');let b=1,bd=1e9;for(let i=1;i<q.length;i++){const d=Math.max(wordW(q.slice(0,i).join(' ')),wordW(q.slice(i).join(' ')));if(d<bd){bd=d;b=i}}L.splice(0,1,q.slice(0,b).join(' '),q.slice(b).join(' '))}const W=Math.max(...L.map(wordW)),u=Math.min(4.2,(w-124)/W);L.forEach((l,i)=>{const p=letters(l,w/2-wordW(l)*u/2,inT+13+i*u*8,u);const on1=a>.5||calm||(a*20|0)%2;on1?tube(c,p,COL.A,Math.max(2,u*.42),1,1.2):glass(c,p,Math.max(2,u*.4))})};
const drawTop=c=>{if(V.ph==='show')return;G.riders.forEach((q,i)=>{const b=ui.r[i],m=V.mood[q.id],full=(prog[q.id]||0)>=q.w.length,mo=m&&m.t>0?m.m:full?'S':'C',n=q.w.length,g=Math.min(17,(b.w-4)/n),y=b.y+ui.R*1.05+13;c.fillStyle='rgba(14,9,18,.95)';rr(c,b.x-Math.max(ui.R*1.5,n*g/2+5),ui.rt-3,Math.max(ui.R*3,n*g+10),ui.rh+5,16);c.fill();if(full){c.lineWidth=2;c.strokeStyle=COL.G;c.stroke()}else if(i===0&&G.riders.length>1){c.lineWidth=1.5;c.strokeStyle='#ffb02a88';c.stroke()}
  const k=m&&m.t>1.2?1+.35*(m.t-1.2):1;drawFace(c,q.id,mo,b.x,b.y,ui.R,k);[...q.w].forEach((s,j)=>{const x=b.x+(j-(n-1)/2)*g,lit=j<(prog[q.id]||0),claimed=j<q.k,nx=j===q.k;if(nx&&V.ph==='ride'&&!calm){c.globalAlpha=.35+.25*Math.sin(T*4);c.globalCompositeOperation='lighter';c.drawImage(glowS(COL[s]),x-15,y-15,30,30);c.globalCompositeOperation='source-over';c.globalAlpha=1}sign(c,s,x,y,6.5,lit?2:nx||claimed?1:0)})});
 if(V.say&&V.ph==='ride'){const s=V.say,a=T-s.at;if(a<s.d){const o=clamp(Math.min(a*4,(s.d-a)*3),0,1);c.globalAlpha=o;c.font='italic 700 15.5px "Trebuchet MS","Avenir Next",sans-serif';const W=Math.min(w-24,370),L=wrap(c,s.t,W-28),H=L.length*20+16,low=h-inB<700||w>700,y=low?gy-H-5:ui.rt+ui.rh+12;c.fillStyle='rgba(18,11,23,.92)';rr(c,w/2-W/2,y,W,H,14);c.fill();c.lineWidth=2;c.strokeStyle=LOOK[s.id].hc;c.stroke();const X=(ui.r[G.riders.findIndex(q=>q.id===s.id)]||ui.r[0]).x;c.fillStyle='#ffeeda';c.textAlign='center';L.forEach((t,i)=>c.fillText(t,w/2,y+22+i*20));c.fillStyle=LOOK[s.id].hc;if(low){drawFace(c,s.id,'C',w/2-W/2+15,y+2,10)}else{c.beginPath();c.moveTo(X-7,y);c.lineTo(X,y-8);c.lineTo(X+7,y);c.fill()}c.globalAlpha=1}}
 /* tubes left and the whoop row */
 if(V.ph==='ride'){const y=ui.tubeY,n=shown.tubes,k=G.E.k,wd=Math.min(9,(w*.42)/Math.max(n,1));let x=12+(w>700?w/2-ui.edge:0);for(let i=0;i<n;i++){c.fillStyle='#0a070d';rr(c,x-1,y-8,5.5,16,2.5);c.fill();c.fillStyle=n<=2?COL.F:'#cfe6ff';rr(c,x,y-6.5,3.5,13,1.7);c.fill();x+=wd}
  const R=w-12-(w>700?w/2-ui.edge:0),d=Math.min(14,w*.46/k);for(let i=0;i<k;i++){const X=R-(k-1-i)*d-4,o=i<shown.chain,b=i<shown.best;c.fillStyle='#0a070d';c.beginPath();c.arc(X,y,5.5,0,7);c.fill();c.beginPath();c.arc(X,y,3.8,0,7);c.fillStyle=o?COL.P:b?'#7a2c4c':'#463a4e';c.fill();if(o){c.globalCompositeOperation='lighter';c.globalAlpha=.55;c.drawImage(glowS(COL.P),X-10,y-10,20,20);c.globalAlpha=1;c.globalCompositeOperation='source-over'}}if(shown.best>=k){c.strokeStyle=COL.P;c.lineWidth=2;rr(c,R-(k-1)*d-13,y-10,(k-1)*d+18,20,10);c.stroke()}}};
const wrap=(c,t,W)=>{const o=[];let l='';for(const q of t.split(' ')){if(l&&c.measureText(l+' '+q).width>W){o.push(l);l=q}else l=l?l+' '+q:q}o.push(l);return o};
const drawHand=c=>{if(V.ph!=='ride'||G.over||press||cardOn||panel||V.back)return;const idle=T-hand.at,first=M.n===1&&G.n<3,need=first?(G.n?2.6:1.6):!M.seen.tr&&G.tk&&G.n>1?4:9;if(idle<need||(hand.used&&!first&&M.n>3&&(M.seen.tr||!canTrick(G)||G.n<2)))return;let i=G.hand.findIndex(o=>o.legal&&o.ok&&wants(o).length);if(i<0)i=G.hand.findIndex(o=>o.legal&&o.ok);if(i<0)return;const b=!first&&!M.seen.tr&&ui.tk&&canTrick(G)?ui.tk:cardBox(i),a=clamp((idle-need)*3,0,1),u=(idle-need)%1.5,d=u<.35?sm(u/.35):u<.6?1:1-sm(clamp((u-.6)/.4,0,1));const x=b.x+b.w*.6,y=b.y+b.h*.55+16-d*13;c.globalAlpha=a;if(d>.95){c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x-6,y-4,18+(u-.35)*30,0,7);c.globalAlpha=a*.7;c.stroke();c.globalAlpha=a}
 const p=q=>{q.moveTo(-5,4);q.lineTo(-5,-1);q.quadraticCurveTo(-5,-6,-1,-6);q.quadraticCurveTo(3,-6,3,-1);q.lineTo(3,14);q.quadraticCurveTo(9,11,11,16);q.quadraticCurveTo(17,14,19,19);q.quadraticCurveTo(26,18,26,26);q.lineTo(25,38);q.quadraticCurveTo(24,46,15,46);q.lineTo(6,46);q.quadraticCurveTo(0,46,-4,38);q.lineTo(-14,24);q.quadraticCurveTo(-14,17,-5,22);q.closePath()};c.save();c.translate(x,y);c.fillStyle='#1b1220';c.beginPath();p(c);c.fill();tube(c,p,COL.H,2.6,1,.8);c.restore();c.globalAlpha=1};
const drawFx=(c,dt)=>{W2(c);for(const p of V.spark){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=(p.g?16:9)*dt;if(p.y<.05){p.vy*=-.3;p.y=.05}c.globalAlpha=clamp(p.t*2.4,0,1);c.strokeStyle=p.c;c.lineWidth=.1;c.lineCap='round';c.beginPath();c.moveTo(p.x,-p.y);c.lineTo(p.x-p.vx*.05,-p.y+p.vy*.05);c.stroke()}V.spark=V.spark.filter(p=>p.t>0);if(V.spark.length>160)V.spark.splice(0,60);c.globalAlpha=1;c.setTransform(DPR,0,0,DPR,0,0);
 for(const f of V.fly){f.t+=dt*1.7;if(f.t<0)continue;const u=sm(clamp(f.t,0,1));let tx,ty;if(f.g==='tube'){tx=14+(w>700?w/2-ui.edge:0)+shown.tubes*8;ty=ui.tubeY}else{const n=G.riders.find(q=>q.id===f.id).w.length,g=Math.min(17,(f.a.w-4)/n);tx=f.a.x+(f.k-(n-1)/2)*g;ty=f.a.y+ui.R*1.05+13}const x=f.x+(tx-f.x)*u,y=f.y+(ty-f.y)*u-Math.sin(u*PI)*30;if(f.g==='tube'){c.fillStyle='#e8f4ff';rr(c,x-3,y-11,6,22,3);c.fill();c.globalCompositeOperation='lighter';c.drawImage(glowS(COL.B),x-20,y-20,40,40);c.globalCompositeOperation='source-over'}else sign(c,f.g,x,y,13-6*u,2);
  if(f.t>=1){f.end=1;if(f.g==='tube'){shown.tubes=tubesNow();SND.back()}else{prog[f.id]=Math.max(prog[f.id]||0,f.k+1);SND.wish(f.k);if(f.full){SND.happy();mood(f.id,'S',2);const n=(M.ppl[f.id]||0)%WHO[f.id].was.length;if(!G.over||G.e<0)say(f.id,WHO[f.id].was[n])}}}}V.fly=V.fly.filter(f=>!f.end);
 const p=V.pop;if(p){const a=T-p.at,d=p.big?1.5:.9;if(a>d)V.pop=null;else{const q=posAt(V.s),u=(p.big?w*.8/wordW(p.t):Math.min(4.6,w*.55/wordW(p.t))),k=calm?1:Math.min(1,.5+a*6),W=wordW(p.t)*u,x=p.big?w/2:clamp(px(q.x),W/2+10,w-W/2-10),y=p.big?(ui.rt+ui.rh+gy)/2-u*3:clamp(py(q.y)-S*4.2-a*22,ui.rt+ui.rh+12,gy-40);c.save();c.translate(x,y);c.scale(k,k);c.rotate(p.big?0:-.05);c.globalAlpha=clamp((d-a)*3.5,0,1)*(p.big&&a<.3&&(a*22|0)%2&&!calm?.3:1);tube(c,letters(p.t,-W/2,0,u),p.col,Math.max(3,u*.42),1,1.2);c.restore();c.globalAlpha=1}}};
const drawFog=c=>{if(!ZONE[G.z].fog||V.ph==='show')return;c.setTransform(DPR,0,0,DPR,0,0);for(let i=0;i<7;i++){const x=((i*173+T*(6+i*2)-cx*S*(.5+i*.08))%(w+360)+w+360)%(w+360)-180,y=ui.rt+ui.rh+30+(i*97)%(gy-ui.rt-ui.rh-40);c.globalAlpha=.17;c.drawImage(glowS('#9a98c8'),x-210,y-80,420,160)}c.globalAlpha=1};
const drawLamps=c=>{if(!G.lamps)return;W2(c);for(const l of G.lamps){const lit=l.on&&(!l.at||V.segs.some(g=>g.o===G.tr[l.at[0]]&&V.s>g.s0+g.o.pt[l.at[1]].s-.5)),p=q=>{q.moveTo(l.x-.3,-l.y-.6);q.quadraticCurveTo(l.x-.8,-l.y,l.x-.3,-l.y+.6);q.lineTo(l.x+.3,-l.y+.6);q.quadraticCurveTo(l.x+.8,-l.y,l.x+.3,-l.y-.6);q.closePath();q.moveTo(l.x,-l.y-.6);q.lineTo(l.x,-l.y-1.1);q.moveTo(l.x-.1,-l.y+.6);q.lineTo(l.x-.1,-l.y+1)};c.fillStyle='#140d18';c.beginPath();p(c);c.fill();if(lit)tube(c,p,COL.A,.12,1,1.3);else{glass(c,p,.11,1,'#b88a3c');c.globalAlpha=.35+.2*Math.sin(T*3+l.x);c.strokeStyle='#cfe6ff';c.lineWidth=.12;c.beginPath();c.moveTo(l.x,-l.y-.3);c.lineTo(l.x,-l.y+.3);c.stroke();c.globalAlpha=1}}};
let slowK=1;
const draw=dt=>{const c=X0;if(!G)return;const q=posAt(V.s);dynL.length=0;dynL.push([q.x+q.d,q.y+1.4,V.mood[G.riders[0].id]&&V.mood[G.riders[0].id].t>0?COL[V.mood[G.riders[0].id].m]||COL.H:COL.H,4.6,.42]);const sh=V.shake>0?Math.sin(T*60)*V.shake*5:0;V.shake=Math.max(0,V.shake-dt);const c0=cx;cx+=sh/S;
 const list=V.segs.filter(g=>!g.fail).map(g=>g.o);wall(c);ground(c,list);W2(c);
 /* the way in from the window */
 const y0=G.y0;c.save();const pl=new Path2D();pl.moveTo(-4.6,-y0);pl.lineTo(3.85,-y0);for(const o of list)posts(c,o);tube(c,pl,COL.O,tw());for(const o of list)drawPiece(c,o,2);for(const g of V.segs)if(g.fail)drawPiece(c,g.o,calm||g.hit||(T*14|0)%3?0:2);socket(c,4,-y0);for(const o of list){const e=o.pt[o.pt.length-1];if(!o.white)socket(c,o.x+o.d*e.x,-(o.y+e.y))}c.restore();
 drawLamps(c);drawGhosts(c);if(V.ph!=='show')drawTrain(c);W2(c);for(const g of V.segs)if(!g.fail&&g.o.p&&g.o.p.dark)dress(c,g.o,2,V.ph!=='show'&&V.s>g.s0+1&&V.s-GAP*(G.riders.length-1)<g.s1-1?2:1);drawFog(c);drawFx(c,dt);cx=c0;c.setTransform(DPR,0,0,DPR,0,0);drawTop(c);drawName(c);drawTray(c);drawHand(c)};
/* ---------- cards and the garden's pages: buttons and faces, nothing to scroll ---------- */
const el=(t,c,x,f)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==='button'){e.type='button';if(f)e.addEventListener('click',()=>{wake();SND.tap();f()})}return e};
const pic=(W,H,f)=>{const D=Math.min(2,window.devicePixelRatio||1),c=mk(W*D,H*D);c.style.width=W+'px';c.style.height=H+'px';const g=c.getContext('2d');g.scale(D,D);f(g);return c};
const facePic=(id,m,r=20)=>pic(r*3.4,r*3.7,c=>drawFace(c,id,m,r*1.7,r*2.1,r));
const RIDEART={
 bikes:c=>{for(const x of[-.6,.6]){c.moveTo(x+.36,.4);c.arc(x,.4,.36,0,7)}c.moveTo(-.6,.4);c.lineTo(-.2,-.3);c.lineTo(.4,-.3);c.lineTo(0,.4);c.closePath();c.moveTo(.6,.4);c.lineTo(.35,-.6);c.lineTo(.6,-.65)},
 wheel:c=>{c.arc(0,-.15,.75,0,7);for(let i=0;i<4;i++){const a=i*PI/4;c.moveTo(.75*Math.cos(a),-.15+.75*Math.sin(a));c.lineTo(-.75*Math.cos(a),-.15-.75*Math.sin(a))}c.moveTo(0,-.15);c.lineTo(-.5,.95);c.moveTo(0,-.15);c.lineTo(.5,.95)},
 cups:c=>{GLYPH.A(c)},carousel:c=>{c.moveTo(-.9,-.3);c.quadraticCurveTo(-.4,-.4,0,-.95);c.quadraticCurveTo(.4,-.4,.9,-.3);c.closePath();for(const x of[-.6,0,.6]){c.moveTo(x,-.3);c.lineTo(x,.8)}c.moveTo(-.9,.8);c.lineTo(.9,.8);for(const x of[-.6,.6]){c.moveTo(x-.25,.35);c.quadraticCurveTo(x,.1,x+.25,.3)}},
 skelter:c=>{c.moveTo(-.3,-.6);c.lineTo(-.6,.9);c.lineTo(.6,.9);c.lineTo(.3,-.6);c.closePath();c.moveTo(-.4,-.6);c.lineTo(0,-1);c.lineTo(.4,-.6);for(const y of[-.25,.15,.55]){c.moveTo(-.65,y+.2);c.quadraticCurveTo(0,y+.25,.55,y-.12)}},
 boats:c=>{c.moveTo(-.7,.95);c.lineTo(0,-.8);c.lineTo(.7,.95);c.moveTo(0,-.8);c.lineTo(-.35,.2);c.moveTo(0,-.8);c.lineTo(.6,.05);c.moveTo(-.55,.1);c.quadraticCurveTo(.1,.75,.8,-.1)},
 floss:c=>{c.arc(0,-.3,.6,0,7);c.moveTo(.2,-.5);c.bezierCurveTo(-.5,-.8,-.4,.2,.1,-.05);c.moveTo(0,.3);c.lineTo(0,1)},
 stall:c=>{c.moveTo(-.9,-.3);c.lineTo(-.7,-.9);c.lineTo(.7,-.9);c.lineTo(.9,-.3);for(let i=0;i<4;i++)c.arc(.675-i*.45,-.3,.225,0,PI);for(const x of[-.5,0,.5]){c.moveTo(x+.17,.35);c.arc(x,.35,.17,0,7)}c.moveTo(-.9,.65);c.lineTo(.9,.65)},
 band:c=>{c.moveTo(-.9,-.3);c.lineTo(0,-.9);c.lineTo(.9,-.3);c.closePath();c.moveTo(-.7,-.3);c.lineTo(-.7,.9);c.moveTo(.7,-.3);c.lineTo(.7,.9);c.moveTo(-.9,.9);c.lineTo(.9,.9);c.moveTo(-.1,.55);c.ellipse(-.25,.55,.17,.13,0,0,7);c.moveTo(-.08,.55);c.lineTo(-.08,-.05);c.lineTo(.3,.05)},
 ghost:c=>{c.moveTo(-.6,.85);c.lineTo(-.6,-.2);c.arc(0,-.2,.6,PI,0);c.lineTo(.6,.85);c.lineTo(.3,.6);c.lineTo(0,.85);c.lineTo(-.3,.6);c.closePath();c.moveTo(-.12,-.2);c.arc(-.22,-.2,.1,0,7);c.moveTo(.32,-.2);c.arc(.22,-.2,.1,0,7)},
 mirrors:c=>{c.ellipse(0,-.1,.6,.85,0,0,7);c.moveTo(-.25,.35);c.quadraticCurveTo(.3,.1,-.05,-.15);c.quadraticCurveTo(-.3,-.4,.25,-.55);c.moveTo(-.4,.95);c.lineTo(.4,.95)},
 lamp:c=>{c.moveTo(-.25,-.4);c.lineTo(-.4,.95);c.lineTo(.4,.95);c.lineTo(.25,-.4);c.closePath();c.rect(-.2,-.8,.4,.4);c.moveTo(-.4,-.65);c.lineTo(-.95,-.85);c.moveTo(-.4,-.5);c.lineTo(-.95,-.35);c.moveTo(.4,-.65);c.lineTo(.95,-.85);c.moveTo(.4,-.5);c.lineTo(.95,-.35)}};
const RCOL={bikes:'G',wheel:'P',cups:'A',carousel:'F',skelter:'W',boats:'B',floss:'P',stall:'A',band:'D',ghost:'D',mirrors:'W',lamp:'B'};
const ridePic=(id,r,lit)=>pic(r*2.8,r*2.8,c=>{c.translate(r*1.4,r*1.4);c.scale(r,r);const W=Math.max(2.2/r,.09);lit?tube(c,RIDEART[id],COL[RCOL[id]],W):glass(c,RIDEART[id],W,1,dim(COL[RCOL[id]],.6))});
const bulbPic=(b,s=1)=>pic(66*s,22*s,c=>{for(let i=0;i<3;i++){const x=(11+i*22)*s,y=11*s,o=b>>i&1;c.fillStyle='#0a070d';c.beginPath();c.arc(x,y,8*s,0,7);c.fill();c.fillStyle=o?COL.A:'#3a3040';c.beginPath();c.arc(x,y,6*s,0,7);c.fill();if(o){c.globalCompositeOperation='lighter';c.drawImage(glowS(COL.A),x-11*s,y-11*s,22*s,22*s);c.globalCompositeOperation='source-over';c.fillStyle='#fff3d6';c.beginPath();c.arc(x,y,3*s,0,7);c.fill()}}});
const miniPic=(id,W,H)=>pic(W,H,c=>{const s=mini(id,W,H,COL[PIECE[id].feel[0][1]],1);c.drawImage(s,0,0,W,H)});
const cardPos=()=>{const c=$('card');c.style.bottom=inB+46+'px';c.style.top='auto';const n=c.firstChild;if(n){n.style.zoom=1;const room=h-inB-46-inT-8,k=room/c.offsetHeight;if(k<1)n.style.zoom=k*.985}};
const card=f=>{const c=$('card');c.textContent='';const n=el('div','in');f(n);c.append(n);c.className='on';cardOn=true;cardPos();const top=c.getBoundingClientRect().top;ui.showB=Math.max(inT+90,top);return n};
const shut=()=>{cardOn=false;$('card').className='';$('card').textContent='';panel='';$('pan').className='';$('pan').textContent=''};
const NEW={p:id=>[miniPic(id,84,52),PIECE[id].n,'new piece'],w:id=>[ridePic(id,20,true),RIDE[id].n,RIDE[id].d],h:id=>[facePic(id,'S',18),WHO[id].n+' can help',TRICK[WHO[id].t].d]};
let lastR=null;
const result=()=>{if(V.old){card(n=>{n.append(el('h2','',V.name));const r=el('div','row');r.append(el('button','go','Ride again',()=>{shut();zoom=1;lapGo()}),el('button','q','Back',()=>{G=null;begin1();openPan('signs')}));n.append(r)});return}
 const R=settle(M,G);lastR=R;V.name=R.sign?R.sign.n:'';store();badge();const first=G.riders[0].id;
 card(n=>{if(!R.ok){const r=el('div','row');r.append(facePic(first,'S',22));n.append(r,el('h2','',['“I felt something. Not THE something.”','“Lovely. Wrong, but lovely.”','“Again, please. With more of it.”'][M.n%3]));const b=el('div','row');b.append(el('button','go','Again!',()=>begin(G.e,G.z)));n.append(b);return}
  const r=el('div','row');const cell=(node,ok)=>{const d=el('div');d.style.cssText='display:flex;flex-direction:column;align-items:center;opacity:'+(ok?1:.45);d.append(node,pic(34,24,c=>{c.fillStyle=ok?COL.A:'#3a3040';c.beginPath();c.arc(17,12,6,0,7);c.fill();if(ok){c.globalCompositeOperation='lighter';c.drawImage(glowS(COL.A),3,-2,28,28)}}));return d};
  r.style.gap='16px';r.append(cell(facePic(first,'S',17),1));if(G.riders.length>1){const d=el('div','row');d.style.gap='0';G.riders.slice(1).forEach(q=>d.append(facePic(q.id,q.k>=q.w.length?'S':'C',17)));r.append(cell(d,R.b&2))}else r.append(cell(pic(40,40,c=>sign(c,'H',20,20,13,R.b&2?2:0)),R.b&2));
  r.append(cell(pic(78,40,c=>{const t=whoop(Math.max(3,G.best)),W=wordW(t),u=Math.min(5,70/W);(R.b&4?tube:glass)(c,letters(t,39-W*u/2,20-u*3,u),...(R.b&4?[COL.P,2.4]:[2.4]))}),R.b&4));n.append(r);
  const tk=R.first&&TALK[G.e];if(tk){for(const i of[0,2]){const p=el('p','',tk[i+1]);const b=el('b','',WHO[tk[i]].n+' ');b.style.color=LOOK[tk[i]].hc;p.prepend(b);n.append(p)}}else{const id=R.ppl[M.n%R.ppl.length],W=WHO[id].was;const p=el('p','',W[(M.ppl[id]-1)%W.length]);n.append(p)}
  if(R.news.length||R.car>0){const d=el('div','row');d.style.margin='4px 0';for(const g of R.news){const[a,b,q]=NEW[g[0]](g.slice(2)),x=el('div');x.style.cssText='flex:1 1 128px;max-width:190px;display:flex;flex-direction:column;align-items:center;font-size:14px;line-height:1.2';x.append(a,el('b','',b),el('span','sm',q));d.append(x)}
   if(R.car>0){const x=el('div');x.style.cssText='display:flex;flex-direction:column;align-items:center;font-size:14px';x.append(carPic(R.car),el('b','',CARS[R.car].n));d.append(x)}n.append(d)}
  const b=el('div','row');b.style.marginTop='6px';if(G.E.fin){b.append(el('button','go','…',ending));n.append(b);return}
  if(R.b<7)b.append(el('button','q','Again',()=>begin(G.e,G.z)));if(R.news.some(g=>g[0]==='w'))b.append(el('button','q','Put it up',()=>openPan('park')));const e=nextEve(M);b.append(el('button','go',e<0?'Another night':'Next night',()=>e<0?begin(-1,pickOf({r:M.n*31},ZORD)):begin(e)));n.append(b)})};
const carPic=k=>pic(76,60,c=>{const s=carS(k,26);c.drawImage(s,38-s.w/2,54-s.h*.82,s.w,s.h)});
/* the end */
const ENDT=[['mt','“You kept the seat. All this time. For my mother.”'],['ab','“No, dear. Rose had all the rest she could stand.”'],['ab','“We kept it for you.”'],['mt','“I would like to go again. Faster. That is an instruction.”']];
const ending=()=>{let i=0;const go=()=>{if(i>=ENDT.length){V.fin=T;SND.happy();setTimeout(()=>{},0);card(n=>{n.append(el('p','','The garden is open all night now.'));const b=el('div','row');b.append(el('button','go','Go again',()=>begin(-1,'lawn')),el('button','q','The garden',()=>{begin(-1,'lawn');openPan('nights')}));n.append(b)});return}const[id,t]=ENDT[i++];card(n=>{const r=el('div','row');r.append(facePic(id,i===4?'B':i===1?'C':'S',26));n.append(r,el('h2','',t),el('button','go',i===4?'WHOOP':'…',go))})};go()};
const drawEnd=c=>{if(!V.fin)return;const a=T-V.fin,b=clamp(a*1.5,0,.93);c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='rgba(10,7,14,'+b+')';c.fillRect(0,0,w,ui.showB);const u=Math.min((w-50)/wordW('RESIDENTS MAY'),9),y=(inT+50+ui.showB)/2-u*8,x=w/2-wordW('RESIDENTS MAY')*u/2;tube(c,letters('RESIDENTS MAY',x,y,u),'#ff5a4a',Math.max(2.6,u*.4),clamp(a,0,1));const on1=a<2.2?((a>1.6&&(a*18|0)%2)?.15:1):0,U=u*1.7;if(on1)tube(c,letters('REST',w/2-wordW('REST')*U/2,y+u*8.4,U),COL.A,Math.max(3,U*.4),on1*clamp(a,0,1));else{const t='WHOOP!',k=Math.min(6,(a-2.6)*5|0),W=wordW(t)*U,X=w/2-W/2;if(!V.finS&&a>2.6){V.finS=1;SND.row();voice('whoo',340,.2,.2);PEOPLE.slice(0,6).forEach((id,i)=>voice('whoo',PITCH[id],.09,.35+i*.07))}for(let i=0,q=X;i<t.length;i++){const p=letters(t[i],q,y+u*8.4,U);if(i<k)tube(c,p,[COL.P,COL.A,COL.G,COL.B,COL.P,COL.A][i],Math.max(3,U*.42),1,1.3);else glass(c,p,Math.max(3,U*.4));q+=LW(t[i])*U}
  if(a>3.6){const ids=PEOPLE.concat(['mt']),n=ids.length,r=Math.min(13,w/34),yy=y+u*8.4+U*6+r*3.4;ids.forEach((id,i)=>{const row=i<10?0:1,m=row?n-10:10,k=clamp((a-3.6-i*.09)*5,0,1);if(k)drawFace(c,id,i%2?'B':'S',w/2+((row?i-10:i)-(m-1)/2)*r*2.7,yy+row*r*3.4+(calm?0:Math.sin(T*5+i)*2),r,k)})}}};
/* pages */
let pg={nights:0,people:0,signs:0,park:0,cars:0},pick=null,who='';
const TABS=[['nights','Nights'],['park','Park'],['people','People'],['cars','Cars'],['signs','Signs']];
const openPan=t=>{if(t==='nights'&&panel!==t){const e=nextEve(M);pg.nights=ZORD.indexOf(e<0?G.z:EVE[e].z)}panel=t;pick=null;drawPan();store()};
const pager=(k,n,f)=>{pg[k]=clamp(pg[k],0,n-1);const r=el('div','row');const a=el('button','q','‹',()=>{pg[k]--;drawPan()}),b=el('button','q','›',()=>{pg[k]++;drawPan()});a.disabled=pg[k]<=0;b.disabled=pg[k]>=n-1;a.setAttribute('aria-label','Page back');b.setAttribute('aria-label','Next page');const m=el('div','',f||pg[k]+1+' / '+n);m.style.cssText='min-width:170px;font-weight:700';r.append(a,m,b);return r};
const drawPan=()=>{const p=$('pan');p.textContent='';p.className='on';const bx=el('div','bx'),big=w>900;if(big)bx.style.width='min(94cqw,920px)';bx.style.top=inT+8+'px';bx.style.bottom=inB+46+'px';const body=el('div','body'),H=h-inT-inB-54-130,small=H<400;
 const top=el('div','row');top.style.cssText='min-height:46px;justify-content:center;padding:0 46px';const tt=el('h2','',{nights:bulbs(M)+' bulbs lit',park:small?'':'The small rides',people:who?'':'The residents',cars:small?'Cars':'Cars',signs:small?'Signs':'Signs you have built'}[panel]);top.append(tt);
 if(panel==='nights'){const z=ZORD[pg.nights],Z=ZONE[z],ok=zoneOpen(z);body.append(pager('nights',7,Z.n));const s=el('div','sm','Residents may '+Z.may.toLowerCase());if(!ok)s.textContent='Not yet';body.append(s);const g=el('div','gr');g.style.gridTemplateColumns=big?'repeat(3,150px)':'repeat(3,minmax(88px,116px))';EVE.forEach((e,i)=>{if(e.z!==z)return;const op=i===0||M.ev[i-1],b=el('button','cell'+(M.ev[i]?' lit':op?' sel':''),null,()=>begin(i));b.disabled=!op;const r=el('div','row');r.style.gap='0';if(op)e.r.forEach(q=>r.append(facePic(q.slice(0,2),M.ev[i]?'S':'C',e.r.length>2||small?8:11)));b.append(el('b','',e.fin?'The last one':'Night '+(i+1)),r,bulbPic(M.ev[i]||0,.8));g.append(b)});
  if(M.fin){const b=el('button','cell sel',null,()=>begin(-1,z));b.append(el('b','','Open night'),pic(30,30,c=>sign(c,'H',15,15,9,2)));g.append(b)}body.append(g)}
 if(panel==='park'){const lit=current(M.grid),cs=small?46:Math.min(96,Math.floor((H-150)/3)),g=el('div','gr');g.style.cssText=`grid-template-columns:repeat(3,${small?62:Math.max(58,cs)}px);gap:${small?9:14}px`;M.grid.forEach((r,i)=>{const b=el('button','cell'+(r&&lit[i]?' lit':'')+(pick&&!r?' sel':''),null,()=>{if(pick){const f=M.grid.indexOf(pick);if(f>=0)M.grid[f]=r&&f!==i?r:'';M.grid[i]=pick;pick=f===i?null:null;SND.push()}else if(r)pick=r;drawPan();store()});b.style.height=(small?52:Math.max(56,cs))+'px';b.setAttribute('aria-label',r?RIDE[r].n:'Empty plot');if(r){if(r===pick)b.classList.add('sel');b.append(ridePic(r,small?12:Math.max(15,cs*.27),lit[i]));const q=RIDE[r].q,have=gets(M.grid,i);b.append(pic(44,10,c=>{for(let k=0;k<q;k++){c.fillStyle=k<have?COL.G:'#4b3d55';c.beginPath();c.arc(22+(k-(q-1)/2)*11,5,3.8,0,7);c.fill()}if(!q)for(let k=0;k<RIDE[r].m;k++){c.fillStyle=COL.A;c.fillRect(20+(k-(RIDE[r].m-1)/2)*11,1,4,8)}}))}
   /* wires */if(r&&lit[i]&&RIDE[r].m){for(const j of nextTo(i)){if(!M.grid[j])continue;const d=el('i'),v=Math.abs(i-j)===3;d.style.cssText=`position:absolute;background:${COL.G};box-shadow:0 0 8px ${COL.G};`+(v?`width:4px;height:14px;left:calc(50% - 2px);${j>i?'bottom':'top'}:-16px`:`height:4px;width:14px;top:calc(50% - 2px);${j>i?'right':'left'}:-16px`);b.append(d)}}g.append(b)});body.append(g);
  const info=pick||'';const p1=el('p','',info?RIDE[info].n+': '+RIDE[info].d:M.rides.length?'Green wires carry current. A ride lights up when its dots are full.':'Your first small ride comes soon.');p1.style.minHeight='42px';if(small)p1.style.cssText+='font-size:14px;margin:0';body.append(p1);
  const free=M.rides.filter(r=>!M.grid.includes(r)),per=w<400?4:5,n=Math.max(1,Math.ceil(free.length/per));pg.park=clamp(pg.park,0,n-1);const r=el('div','row');free.slice(pg.park*per,pg.park*per+per).forEach(id=>{const b=el('button','cell'+(pick===id?' sel':''),null,()=>{pick=pick===id?null:id;drawPan()});b.style.cssText='width:'+(small?54:62)+'px;height:'+(small?48:62)+'px';b.setAttribute('aria-label',RIDE[id].n);b.append(ridePic(id,small?11:15,true));const q=RIDE[id].q;if(q)b.append(pic(44,9,c=>{for(let k=0;k<q;k++){c.fillStyle='#8a7d92';c.beginPath();c.arc(22+(k-(q-1)/2)*11,4.5,3.3,0,7);c.fill()}}));r.append(b)});
  if(pick&&M.grid.includes(pick))r.append(el('button','q','Take down',()=>{M.grid[M.grid.indexOf(pick)]='';pick=null;drawPan();store()}));else if(n>1)r.append(el('button','q','›',()=>{pg.park=(pg.park+1)%n;drawPan()}));body.append(r);M.seen.park=M.rides.length}
 if(panel==='people'){if(who){const W=WHO[who],n=M.ppl[who]||0;const r=el('div','row');r.append(facePic(who,n?'S':'C',small?17:36));body.append(r,el('h2','',W.n+', '+W.a),el('p','','“'+W.say+'”'));for(let i=0;i<Math.min(n,W.was.length);i++)body.append(el('p','sm',W.was[i]));if(M.help.includes(who)){const on_=M.sel===who,b=el('button','q'+(on_?' on':''),on_?'At the lever':'Come to the lever',()=>{M.sel=on_?'':who;drawPan();store()});const d=el('div','row');d.append(pic(40,30,c=>trickIcon(c,W.t,20,15,9)),el('span','',TRICK[W.t].n+': '+TRICK[W.t].d+(TRICK[W.t].k?' ('+TRICK[W.t].k+' a night)':'')));body.append(d);var lv=b}const d=el('div','row');if(typeof lv!=='undefined'&&lv)d.append(lv);d.append(el('button','q','‹ Everybody',()=>{who='';drawPan()}));body.append(d)}
  else{const ids=Object.keys(WHO),per=big?21:9;if(!big)body.append(pager('people',3));else pg.people=0;const g=el('div','gr');g.style.gridTemplateColumns=big?'repeat(7,120px)':'repeat(3,minmax(88px,120px))';ids.slice(pg.people*per,pg.people*per+per).forEach(id=>{const met=M.ppl[id]||(G&&G.riders.some(q=>q.id===id))||EVE.some((e,i)=>(i===0||M.ev[i-1])&&e.r.some(q=>q.startsWith(id))),b=el('button','cell'+(M.sel===id?' sel':''),null,()=>{who=id;drawPan()});b.disabled=!met;b.append(met?facePic(id,M.ppl[id]?'S':'C',small?9:16):pic(40,small?33:54,c=>{c.fillStyle='#4b3d55';c.font='700 22px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillText('?',20,small?24:36)}),el('span','',met?WHO[id].n.split(' ').pop():'…'));if(M.help.includes(id)){const t=pic(26,20,c=>trickIcon(c,WHO[id].t,13,10,6));t.style.cssText+='position:absolute;right:2px;top:2px';b.append(t)}g.append(b)});body.append(g);M.seen.help=M.help.length}}
 if(panel==='cars'){const g=el('div','gr'),b0=bulbs(M);g.style.gridTemplateColumns=small?'repeat(4,minmax(70px,90px))':'repeat(3,minmax(88px,120px))';CARS.forEach((q,i)=>{const op=b0>=CARAT[i],b=el('button','cell'+(M.car===i?' sel':''),null,()=>{M.car=i;if(G)G.carK=i;drawPan();store()});b.disabled=!op;b.append(carPic(i),el('span','',op?q.n:CARAT[i]+' bulbs'));g.append(b)});body.append(g)}
 if(panel==='signs'){const L=M.signs.slice().reverse(),n=Math.max(1,Math.ceil(L.length/(big?8:4)));body.append(pager('signs',n));const g=el('div','gr');g.style.gridTemplateColumns=big?'repeat(4,216px)':'repeat(2,minmax(140px,220px))';const W=Math.min(200,(w-60)/2),HH=Math.min(130,(H-120)/2-34);L.slice(pg.signs*(big?8:4),(pg.signs+1)*(big?8:4)).forEach(s=>{const b=el('button','cell',null,()=>rideOld(s));b.append(pic(W,HH,c=>signArt(c,s,W,HH)),el('span','',s.n));g.append(b)});if(!L.length)g.append(el('p','','The first one goes up tonight.'));body.append(g)}
 const tabs=el('div','tabs');for(const[k,n]of TABS){const b=el('button','q'+(panel===k?' on':''),n,()=>{who='';openPan(k)});b.style.fontSize=w<400?'13px':'15px';tabs.append(b)}
 const r=el('div','row');r.append(el('button',small?'q':'go',V.ph==='show'&&!V.old?'Next night':'Back to the ride',()=>{if(V.ph==='show'&&!V.old){const e=nextEve(M);e<0?begin(-1,G.z):begin(e)}else shut2()}));if(small){top.style.padding='0';top.style.flexWrap='nowrap';r.firstChild.style.borderColor=COL.P;top.append(r.firstChild);if(!tt.textContent)tt.remove();bx.append(top,body,tabs)}else bx.append(top,body,tabs,r);p.append(bx);if(body.scrollHeight>body.clientHeight+2){body.style.justifyContent='flex-start';const k=body.clientHeight/body.scrollHeight;for(const c of[...body.children])c.style.zoom=k}badge()};
const badge=()=>{$('home').className='tb'+((M.rides.length>(M.seen.park||0)||M.help.length>(M.seen.help||0))&&G&&V.ph==='show'?' new':'')};
const rebuild=s=>{const Z=ZONE[s.z],g={z:s.z,lit:[],tr:[],oil:0,st:{x:4,y:Math.min(Z.c-1,Z.y+(s.y?1.5:0)),d:1,v:3.4,rev:false}};g.y0=g.st.y;for(const id of s.t){const o=tryPiece(g,id);if(!o.ok){o.vs=o.vs.map(v=>Math.max(v,2.5));o.end={...o.end,v:Math.max(3,o.v||3)};o.ok=true;o.feel=o.p.feel.at(-1)[1]}g.tr.push(o);g.st=o.end}return g};
const signArt=(c,s,W,H)=>{const g=rebuild(s),Z=ZONE[s.z],k=Math.min((W-8)/Z.w,(H-6)/(Z.c+1));c.translate(W/2-Z.w/2*k,H-4);c.scale(k,k);for(const o of g.tr){prep(o);tube(c,o.pa,o.col,2.1/k,1,1)}};
const rideOld=s=>{shut();const g=rebuild(s);G={...g,e:-2,E:{r:[],k:99,t:0},hand:[],nx:[],ev:[],used:{},b:1,over:true,chain:0,best:0,sel:'',tk:'',uses:0,riders:['ab','lu','ok'].map(id=>({id:M.ppl[id]?id:'ab',w:'',k:0})).filter((q,i,a)=>a.findIndex(z=>z.id===q.id)===i),carK:M.car};
 setZone(G.z);Object.assign(V,{segs:[],L:0,s:-2,v:3.4,ph:'lap',mood:{},fly:[],spark:[],pop:null,back:null,push:0,ending:false,say:null,name:s.n,old:1,fin:0});prog={};shown={chain:0,best:0,tubes:0};for(const o of G.tr){prep(o);lightPiece(o,o.col);addSeg(o,null)}addSeg(prep(homeSeg()),null);size();lapGo()};
const begin1=()=>{V.old=0;V.fin=0;if(M.cur)try{begin(M.cur.e,M.cur.z,M.cur);return}catch{M.cur=null}{const e=nextEve(M);e<0?begin(-1,'lawn'):begin(e)}};
/* ---------- touch: taps only. A press shows at once, and counts when it is let go; a stroke up or down takes it back ---------- */
let press=null;
const hitAt=(x,y)=>{if(!G||V.ph!=='ride'||G.over)return null;for(let i=0;i<G.hand.length;i++){const b=cardBox(i);if(x>=b.x-4&&x<=b.x+b.w+4&&y>=b.y-6&&y<=b.y+b.h+8)return{k:'card',i}}const t=ui.tk;if(t&&x>=t.x-3&&x<=t.x+t.w+6&&y>=t.y-6&&y<=t.y+t.h+8)return{k:'trick'};
 let best=null,bd=46;if(!V.back)G.hand.forEach((o,i)=>{if(!o.legal)return;const[a,b]=ghostKnob(o);let d=Math.hypot(a-x,b-y)-12;for(let j=6;j<o.pt.length;j+=5){const q=o.pt[j];d=Math.min(d,Math.hypot(px(o.x+o.d*q.x)-x,py(o.y+q.y)-y)+6)}if(d<bd){bd=d;best={k:'card',i}}});return best};
C.addEventListener('pointerdown',e=>{if(e.button)return;wake();if(resting){resting=false;press=null;hand.at=T;return}if(press)return;try{C.setPointerCapture(e.pointerId)}catch{}const q=hitAt(e.clientX,e.clientY)||{k:V.ph==='home'||V.ph==='lap'?'skip':'none'};press={...q,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};if(q.k==='card'||q.k==='trick')SND.press()});
C.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId||press.x==null)return;const dx=e.clientX-press.x,dy=e.clientY-press.y;if(Math.hypot(dx,dy)>22||(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)&&performance.now()-press.t<250))press=null});
C.addEventListener('pointerup',e=>{const p=press;if(!p||p.id!==e.pointerId)return;press=null;if(p.k==='card')choose(p.i);else if(p.k==='trick')doTrick();else if(p.k==='skip'&&!cardOn){if(V.ph==='home'){V.s=V.L-1.9}else if(V.lapT>.6||V.old)showOff()}});
for(const k of['pointercancel','lostpointercapture'])C.addEventListener(k,e=>{if(press&&press.id===e.pointerId)press=null});
C.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='m'){setMute(!M.mute);return}if(k==='escape'){if(panel)shut2();else $('home').click();return}if(panel||cardOn)return;wake();resting=false;if('123'.includes(k)&&k.length===1){choose(+k-1);e.preventDefault()}else if(k==='h'||k==='4')doTrick();else if(k===' '||k==='enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();if(V.ph==='lap')showOff();else if(V.ph==='home')V.s=V.L-1.9}});
const shut2=()=>{if(V.ph==='show'&&cardOn){panel='';$('pan').className='';$('pan').textContent='';badge();return}shut();hand.at=T};
$('home').addEventListener('click',()=>{wake();if(panel){shut2();return}SND.tap();if(V.ph==='home'||V.ph==='lap'){showOff();return}openPan(M.rides.length>(M.seen.park||0)?'park':M.help.length>(M.seen.help||0)?'people':'nights')});
const setMute=v=>{M.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();store();muteIcon()};
const muteIcon=()=>{$('snd').innerHTML='<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v6h4l6 5V5L8 10z"/>'+(M.mute?'<path d="M18 10l5 6M23 10l-5 6"/>':'<path d="M18 9.500q2.500 3.500 0 7M21 7q4.500 6 0 12"/>')+'</svg>';$('snd').setAttribute('aria-label',M.mute?'Sound is off':'Sound is on')};
$('snd').addEventListener('click',()=>setMute(!M.mute));
/* ---------- the loop ---------- */
let raf=0,last=0,slow=0,speed=1;
const tick=dt=>{T+=dt;if(!G)return;if(V.ph==='show')V.showT+=dt;for(const g of V.segs)if(g.o.fl>0)g.o.fl-=dt;const n=Math.max(1,Math.ceil(dt/.0167));for(let i=0;i<n;i++)ride(dt/n);camGo(false,dt);rumble(V.moving?V.v:0)};
const frame=now=>{raf=requestAnimationFrame(frame);const d=Math.max(0,(now-last)/1000);last=now;if(d>.2){return}if(d>.034){if(++slow>50&&slowK>.5&&!document.documentElement.dataset.shot){slowK=Math.max(.5,slowK-.25);slow=0;size()}}else slow=Math.max(0,slow-.5);
 tick(Math.min(d,.05)*speed);if(panel)return;draw(d);drawEnd(X0)};
const pause=()=>{if(hidden)return;hidden=true;save();cancelAnimationFrame(raf);raf=0;press=null;if(AC)AC.suspend().catch(()=>{})};
const resume=()=>{if(!hidden)return;hidden=false;resting=true;last=performance.now();if(!raf)raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);addEventListener('resize',()=>{size();camGo(true);if(panel)drawPan()});
try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{calm=e.matches})}catch{}
const boot=()=>{muteIcon();size();begin1();resting=M.n>1||!!G.log;size();camGo(true);last=performance.now();raf=requestAnimationFrame(frame)};
boot();

/* own.js */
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

})();
