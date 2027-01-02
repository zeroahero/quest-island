/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{
/* SIM  The rules. No page, no drawing, no clock of its own: they run alone in Node. */
const SP=16,AW=5,HW=2.5,PI=Math.PI,DT=1/60;                 /* crossing to crossing, aisle width, half of it */
const DX=[0,1,0,-1],DY=[1,0,-1,0];                          /* north, east, south, west. Right of d is d+1 */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,mod4=d=>(d%4+4)%4;
const T={base:8.7,flow:5.2,gain:.11,clear:.09,turn:.05,decay:.035,bump:.42,carry:.062,leap:7.4,grav:22,dive:-11,reach:1.35,lamp:.9};

/* ---- who, what, where ---- */
const FLOORS=[
 {id:'returns',name:'Returns',say:'Mind the paperbacks. They were nice once.'},
 {id:'travel',name:'Travel and Cookery',say:'Somebody left the windows open in Travel. It is windy in there.'},
 {id:'poetry',name:'Poetry',say:'It always rains in Poetry. Nobody has asked it to stop.'},
 {id:'reference',name:'Reference',say:'Shh. In Reference they sleep. Land softly.'},
 {id:'stacks',name:'The Stacks',say:'The shelves move by themselves down there. They say it is for tidiness.'},
 {id:'rare',name:'Rare Books',say:'Up there the lamps go out behind you. And so do I, usually.'}];
/* f: friends in the building, q: how many must get out, t: seconds, w h: crossings, H: [who, when] */
const STAGES=[
 {F:0,f:5,q:4,t:95,w:5,h:5,H:[['flock',24]],dare:'carry3'},
 {F:0,f:6,q:4,t:95,w:5,h:5,H:[['flock',5],['popup',0],['popup',0]],dare:'word1'},
 {F:0,f:7,q:5,t:100,w:5,h:5,H:[['flock',4],['popup',0],['popup',0],['popup',0],['dict',18]],dare:'topple1'},
 {F:0,f:6,q:4,t:125,w:5,h:5,boss:0,H:[['popup',0],['popup',0]],dare:'under4'},
 {F:1,f:7,q:5,t:100,w:6,h:5,H:[['atlas',3],['flock',12],['popup',0]],dare:'links6'},
 {F:1,f:7,q:5,t:100,w:6,h:5,H:[['cook',2],['atlas',10],['flock',25]],dare:'ride2'},
 {F:1,f:8,q:6,t:110,w:6,h:5,H:[['atlas',3],['cook',6],['dict',10],['flock',18],['popup',0]],dare:'carry4'},
 {F:1,f:6,q:4,t:130,w:5,h:5,boss:1,H:[['cook',8],['popup',0]],dare:'bump0'},
 {F:2,f:7,q:5,t:105,w:6,h:5,H:[['mag',4],['verse',0],['verse',0],['flock',20]],dare:'word1'},
 {F:2,f:8,q:6,t:110,w:6,h:6,H:[['mag',4],['mag',24],['verse',0],['verse',0],['atlas',12]],dare:'links9'},
 {F:2,f:8,q:5,t:115,w:6,h:5,H:[['mag',4],['flock',8],['verse',0],['verse',0],['dict',24],['popup',0]],dare:'carry5'},
 {F:2,f:7,q:5,t:135,w:5,h:5,boss:2,H:[['verse',0],['mag',20]],dare:'topple1'},
 {F:3,f:7,q:5,t:110,w:6,h:5,H:[['law',0],['law',0],['popup',0],['mag',20]],dare:'caught0'},
 {F:3,f:8,q:6,t:115,w:6,h:6,H:[['law',0],['law',0],['phone',0],['phone',0],['atlas',10]],dare:'phone2'},
 {F:3,f:9,q:6,t:120,w:6,h:6,H:[['law',0],['law',0],['phone',0],['phone',0],['dict',10],['cook',20]],dare:'carry5'},
 {F:3,f:7,q:5,t:140,w:5,h:5,boss:3,H:[['phone',0],['popup',0]],dare:'ride2'},
 {F:4,f:8,q:6,t:115,w:6,h:6,H:[['set',0],['flock',8],['popup',0]],dare:'train5'},
 {F:4,f:8,q:6,t:115,w:6,h:6,H:[['thrill',4],['set',0],['mag',18]],dare:'links12'},
 {F:4,f:9,q:7,t:120,w:6,h:6,H:[['thrill',4],['set',0],['dict',8],['atlas',16],['flock',30]],dare:'word2'},
 {F:4,f:7,q:5,t:140,w:5,h:5,boss:4,H:[['popup',0],['phone',0]],dare:'bump1'},
 {F:5,f:8,q:6,t:120,w:6,h:6,H:[['tale',0],['tale',0],['flock',6],['mag',16]],dare:'tale1'},
 {F:5,f:9,q:7,t:120,w:6,h:6,H:[['tale',0],['tale',0],['thrill',5],['law',0],['cook',12],['phone',0]],dare:'carry6'},
 {F:5,f:10,q:6,t:130,w:7,h:6,H:[['tale',0],['tale',0],['flock',4],['atlas',9],['dict',14],['verse',0],['set',0]],dare:'word2'},
 {F:5,f:9,q:9,t:230,w:6,h:5,boss:5,H:[['tale',0],['popup',0]],dare:'caught0'}];
const HUNT={
 flock:{name:'The Paperbacks',rule:'Too fast to run from. They can’t take a corner.',v:11.6,on:11,off:5},
 popup:{name:'Pop-up Book',rule:'Springs up when you come near. Step around it.',v:0},
 dict:{name:'The Dictionary',rule:'Rumbles, then charges in a straight line until a wall stops it.',v:17.5},
 atlas:{name:'The Atlas',rule:'As wide as the aisle, but there is room underneath.',v:5.6,on:99,off:1},
 cook:{name:'The Cookbook',rule:'Runs ahead of you and drops cakes. The cakes are heavy. Bump it from behind!',v:8.6},
 mag:{name:'The Magazine',rule:'Slides along the floor. Leap over it.',v:13.5,on:14,off:4},
 verse:{name:'Love Poems',rule:'Sings you closer. Lean away.',v:0},
 law:{name:'The Law Book',rule:'Asleep until it hears a landing or a bump.',v:12.6},
 phone:{name:'The Phone Book',rule:'Rings, and then they all know where you are. Leap on it first.',v:0},
 set:{name:'The Encyclopedia',rule:'All the volumes, always the same way round. Good stepping stones.',v:6.4},
 thrill:{name:'The Thriller',rule:'Stands still while you can see it.',v:12.4,on:6,off:3},
 tale:{name:'The Fairy Tale',rule:'Plays a page in trouble. It has a ribbon for a tail. Leap on it!',v:0}};
const BOSS=[
 {name:'The Bestseller',rule:'It can’t take corners either.',how:'corner',v:11.4},
 {name:'The World Atlas',rule:'Ticklish underneath.',how:'under',v:7},
 {name:'The Epic',rule:'So long that you can leap over the end of it.',how:'over',v:6.5},
 {name:'The Unabridged',rule:'Any noise wakes it. Then be round the corner.',how:'charge',v:18},
 {name:'The Whodunnit',rule:'Stands still while you see it. Leap right over it.',how:'stare',v:12},
 {name:'The First Loan',rule:'A corner. Then under. Then over.',how:'all',v:8.9}];
/* the words you can spell. w: how often each comes (the higher, the more often) */
const WORDS={
 QUICK:{w:5,t:8,say:'as fast as you can go'},MAGNET:{w:5,t:11,say:'everything comes to you'},GIANT:{w:4,t:8,say:'nothing stands in your way'},
 FLY:{w:4,t:7,say:'over all of it'},GHOST:{w:4,t:9,say:'nobody sees you'},FREEZE:{w:3,t:7,say:'they stand still'},
 RICHES:{w:3,t:9,say:'pennies everywhere'},DISCO:{w:2,t:9,say:'they can’t help it'},FRIENDS:{w:2,t:1,say:'two run out by themselves'}};
/* the ten who run, and one more. price in late pennies; stamps: comes by itself when you have that many */
const PAGES=[
 {id:'dot',name:'Dot',feel:'Runs like the wind. A normal wind.',price:0},
 {id:'biro',name:'Biro',feel:'Up again at once after a bump.',price:140},
 {id:'margo',name:'Margo',feel:'Slides twice as long, and faster.',price:260},
 {id:'folio',name:'Folio',feel:'The first three on the back weigh nothing.',price:400},
 {id:'quill',name:'Quill',feel:'Leaps higher and further.',price:560},
 {id:'nib',name:'Nib',feel:'So small that signs hang over the head.',price:740},
 {id:'blot',name:'Blot',feel:'Slides leave ink. They slip on it.',price:0,stamps:24},
 {id:'stanza',name:'Stanza',feel:'Leap, slide, leap counts double.',price:940},
 {id:'vellum',name:'Vellum',feel:'So quiet that they give up sooner.',price:1180},
 {id:'indy',name:'Index',feel:'Finds half as many pennies again.',price:1450},
 {id:'tarry',name:'Miss Tarry',feel:'Used to be late for everything. Starts fast.',price:0,end:1}];
const GEAR=[
 {id:'spring',k:'shoes',name:'Bed-spring boots',say:'Leap higher.'},
 {id:'roller',k:'shoes',name:'Roller boots',say:'Faster, but a bump costs more.'},
 {id:'slipper',k:'shoes',name:'Slippers',say:'Land without a sound. Slide further.'},
 {id:'welly',k:'shoes',name:'Rubber boots',say:'Puddles and cakes don’t slow you.'},
 {id:'cleat',k:'shoes',name:'Football boots',say:'Every corner makes you faster.'},
 {id:'moon',k:'shoes',name:'Moon boots',say:'Leap once more in the air.'},
 {id:'tap',k:'shoes',name:'Tap shoes',say:'A landing knocks over what is right beside you.'},
 {id:'satchel',k:'bag',name:'Satchel',say:'The first friend weighs nothing.'},
 {id:'ruck',k:'bag',name:'Big rucksack',say:'Everyone weighs a third less.'},
 {id:'wheel',k:'bag',name:'Wheelie case',say:'Past three friends, more add no weight.'},
 {id:'lunch',k:'bag',name:'Lunchbox',say:'Each trip to a lamp gives 4 more seconds.'},
 {id:'brolly',k:'bag',name:'Umbrella',say:'Stops the first book that gets you.'},
 {id:'kite',k:'bag',name:'Kite',say:'Glide a little at the top of a leap.'},
 {id:'tuba',k:'bag',name:'Tuba case',say:'Caught? It goes off, and all near you fall over.'},
 {id:'ribbon',k:'mark',name:'Long ribbon',say:'Fallen shelves block the way twice as long.'},
 {id:'tassel',k:'mark',name:'Red tassel',say:'Every word begins with one letter done.'},
 {id:'corner',k:'mark',name:'Gold corner',say:'Pennies count one and a half times.'},
 {id:'feather',k:'mark',name:'Feather',say:'Speed lasts longer.'},
 {id:'bell',k:'mark',name:'Little bell',say:'Signs show who hunts there from further away.'},
 {id:'tea',k:'mark',name:'Tea stain',say:'Cakes make you fast.'},
 {id:'clip',k:'mark',name:'Paper clip',say:'Your friends hold on: only half fall off.'},
 {id:'ear',k:'mark',name:'Dog-ear',say:'Those who miss a corner lie there twice as long.'},
 {id:'receipt',k:'mark',name:'Old receipt',say:'A friend comes for you one more time.'},
 {id:'ticket',k:'mark',name:'Trolley ticket',say:'You start on a trolley.'},
 {id:'flower',k:'mark',name:'Pressed flower',say:'You reach friends right across the aisle.'}];
const DARES={
 carry3:['Carry 3 at once',r=>r.n.most>=3],carry4:['Carry 4 at once',r=>r.n.most>=4],carry5:['Carry 5 at once',r=>r.n.most>=5],carry6:['Carry 6 at once',r=>r.n.most>=6],
 word1:['Spell a word',r=>r.n.words>=1],word2:['Spell 2 words',r=>r.n.words>=2],topple1:['Bring a shelf down',r=>r.n.topple>=1],under4:['Slide under 4 things',r=>r.n.under>=4],
 links6:['Leap, slide, leap: 6 in a row',r=>r.n.best>=6],links9:['Leap, slide, leap: 9 in a row',r=>r.n.best>=9],links12:['Leap, slide, leap: 12 in a row',r=>r.n.best>=12],ride2:['Ride twice',r=>r.n.ride>=2],
 bump0:['No bumps at all',r=>r.n.bump===0],bump1:['One bump at most',r=>r.n.bump<=1],caught0:['Never caught',r=>r.n.caught===0],phone2:['Silence 2 phone books',r=>r.n.phone>=2],train5:['Step on 5 volumes',r=>r.n.train>=5],tale1:['Unmask a fairy tale',r=>r.n.tale>=1]};

/* ---- the building: crossings on a grid, joined by aisles. Aisle e runs from its low end, t from 0 to SP ---- */
const edge=(r,i,j,d)=>{d=mod4(d);if(d===2){j--;d=0}if(d===3){i--;d=1}if(i<0||j<0||i>=r.w||j>=r.h)return -1;return d===0?(j<r.h-1?j*r.w+i:-1):(i<r.w-1?r.w*r.h+j*r.w+i:-1)};
const ends=(r,e)=>{const n=r.w*r.h,k=e%n;return {i:k%r.w,j:k/r.w|0,d:e<n?0:1}};
const isOpen=(r,i,j,d)=>{const e=edge(r,i,j,d);return e>=0&&r.open[e]};
const spot=(r,e,t,c)=>{const a=ends(r,e),q=(a.d+1)%4;return [a.i*SP+DX[a.d]*t+DX[q]*c,a.j*SP+DY[a.d]*t+DY[q]*c]};
const degree=(r,i,j)=>{let n=0;for(let d=0;d<4;d++)n+=isOpen(r,i,j,d)?1:0;return n};
const joined=r=>{const seen=new Uint8Array(r.w*r.h),q=[0];seen[0]=1;let n=1;while(q.length){const k=q.pop(),i=k%r.w,j=k/r.w|0;for(let d=0;d<4;d++)if(isOpen(r,i,j,d)){const m=(j+DY[d])*r.w+i+DX[d];if(!seen[m]){seen[m]=1;n++;q.push(m)}}}return n===r.w*r.h};
/* steps from every crossing to one crossing */
const flood=(r,i,j,shut)=>{const D=new Int16Array(r.w*r.h).fill(999),q=[j*r.w+i];D[q[0]]=0;for(let h=0;h<q.length;h++){const k=q[h],a=k%r.w,b=k/r.w|0;for(let d=0;d<4;d++){const e=edge(r,a,b,d);if(e<0||!r.open[e]||shut&&r.down[e]>0)continue;const m=(b+DY[d])*r.w+a+DX[d];if(D[m]===999){D[m]=D[k]+1;q.push(m)}}}return D};
const solid=(r,x,y)=>{const u=x+HW,v=y+HW,i=Math.floor(u/SP),j=Math.floor(v/SP),a=u-i*SP<AW,b=v-j*SP<AW;if(i<0||j<0||i>=r.w||j>=r.h)return true;if(a&&b)return false;if(!a&&!b)return true;return a?!isOpen(r,i,j,0):!isOpen(r,i,j,1)};
const sees=(r,x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L/.7);for(let k=1;k<n;k++)if(solid(r,x0+(x1-x0)*k/n,y0+(y1-y0)*k/n))return false;return true};

/* ---- walking on it: from crossing (i,j) towards d, s gone, l to the right. A corner is a quarter circle ---- */
const where=w=>{let x=w.i*SP,y=w.j*SP,a=w.d*PI/2;const dx=DX[w.d],dy=DY[w.d];if(w.q){const f=w.p/w.r,q=w.q,m=mod4(w.d+1);x+=dx*(SP-w.r+w.r*Math.sin(f))+DX[m]*q*w.r*(1-Math.cos(f));y+=dy*(SP-w.r+w.r*Math.sin(f))+DY[m]*q*w.r*(1-Math.cos(f));a+=q*f}else{x+=dx*w.s;y+=dy*w.s}
 w.x=x+Math.cos(a)*w.l;w.y=y-Math.sin(a)*w.l;w.a=a;w.cx=x;w.cy=y;return w};
const onEdge=(r,w)=>w.q?-1:edge(r,w.i,w.j,w.d),along=w=>w.d<2?w.s:SP-w.s,side=w=>w.d<2?w.l:-w.l;
const bend=(w,q)=>{w.q=q;w.r=Math.max(.6,SP-w.s);w.p=0};
/* goes on by n; pick(w) says -1, 0 or 1 at a crossing. Returns true when a crossing was passed */
const walk=(r,w,n,pick,R=2.6)=>{let passed=false;while(n>0){if(w.q){const L=w.r*PI/2,k=Math.min(n,L-w.p);w.p+=k;n-=k;if(w.p>=L-1e-6){w.i+=DX[w.d];w.j+=DY[w.d];w.d=mod4(w.d+w.q);w.s=w.r;w.q=0;w.asked=false;passed=true}continue}
  const at=w.asked?SP:SP-R,k=Math.min(n,Math.max(0,at-w.s));w.s+=k;n-=k;if(w.s>=at-1e-6){if(!w.asked){w.asked=true;const q=pick(w);if(q===2){w.asked=false;turnBack(w);return true}if(q)bend(w,q)}else{w.i+=DX[w.d];w.j+=DY[w.d];w.s=0;w.asked=false;passed=true}}else if(k===0)break}return passed};
const turnBack=w=>{w.i+=DX[w.d];w.j+=DY[w.d];w.d=mod4(w.d+2);w.s=SP-w.s;w.l=-w.l;w.asked=false};

/* ---- a round ---- */
const has=(r,id)=>r.gear.includes(id);
const makeRound=(st,{seed=1,gear=[],page='dot',first=false,hard=0,night=0}={})=>{
 const R=rng(seed),r={R,st,w:st.w,h:st.h,F:st.F,gear,page,first,hard,night,t:0,left:st.t,need:st.q,total:st.f,saved:0,open:[],down:[],props:[],friends:[],lamps:[],pen:[],hunt:[],bait:[],ink:[],ev:[],late:[],
  n:{most:0,words:0,topple:0,under:0,best:0,ride:0,bump:0,caught:0,phone:0,train:0,tale:0,stun:0,leap:0,trips:0},pennies:0,over:'',helpers:st.boss===5?5:2,noise:0,flowT:0,gate:[],wind:R()*4|0,storm:0,word:'',got:0,tile:null,fx:{},lines:0,seq:0};
 if(has(r,'receipt'))r.helpers++;
 const n=r.w*r.h;for(let e=0;e<2*n;e++){const a=ends(r,e);r.open[e]=edge(r,a.i,a.j,a.d)===e;r.down[e]=0}
 /* a few aisles are walled up, so that every crossing asks something */
 const sx=r.w>>1;let cut=first?0:Math.round((r.w-1)*(r.h-1)*.42),tries=300;while(cut>0&&tries-->0){const e=R()*2*n|0;if(!r.open[e])continue;const a=ends(r,e),i2=a.i+DX[a.d],j2=a.j+DY[a.d];if(a.d===0&&a.i===sx&&a.j<2)continue;if(degree(r,a.i,a.j)<3||degree(r,i2,j2)<3)continue;r.open[e]=false;if(joined(r))cut--;else r.open[e]=true}
 if(first){r.open[edge(r,sx,2,0)]=false;r.open[edge(r,0,1,0)]=false;r.open[edge(r,3,2,0)]=false;r.open[edge(r,1,1,0)]=false}
 const p=r.p={i:sx,j:0,d:0,s:3,l:0,v:0,z:0,vz:0,tx:0,duck:false,held:0,slid:0,flow:first?.1:0,chain:0,last:'',lastT:9,safe:0,sat:0,stum:0,carry:[],ride:null,full:0,air2:0,brolly:has(r,'brolly')?1:0,tuba:has(r,'tuba')?1:0,trail:[],odo:0,slip:0,coyote:0,buf:0,yell:0,x:0,y:0,a:0,cx:0,cy:0};
 if(page==='tarry')p.flow=.4;where(p);
 for(let k=14;k>0;k--)p.trail.push([p.cx,p.cy-k*.5,0]);
 furnish(r);
 if(has(r,'ticket'))p.ride={k:'trolley',t:3};
 pickWord(r);
 for(const [k,at] of st.H)r.late.push({k,at:first&&k==='flock'?at:at*.9});
 if(st.boss!==undefined)r.late.push({k:'boss',b:st.boss,at:1.2});
 for(const h of [...r.late])if(h.at===0){spawn(r,h.k);r.late.splice(r.late.indexOf(h),1)}
 r.map=null;return r};

const freeEdges=(r,far=0)=>{const D=flood(r,r.p.i+DX[r.p.d],r.p.j+DY[r.p.d]),L=[];for(let e=0;e<r.open.length;e++)if(r.open[e]){const a=ends(r,e);if(Math.min(D[a.j*r.w+a.i],D[(a.j+DY[a.d])*r.w+a.i+DX[a.d]])>=far)L.push(e)}return L};
const take=(r,L)=>L.length?L.splice(r.R()*L.length|0,1)[0]:-1;
const LOW=['pile','pile','stool'],put=(r,e,k,t,c=0,o)=>{const x={k,e,t,c,id:++r.seq,...o};r.props.push(x);return x};
function furnish(r){const {R}=r,busy={},sx=r.w>>1;
 if(r.first){/* the first minute is laid out by hand: a friend, a lamp, a corner, something to leap, something to slide under */
  const e0=edge(r,sx,0,0),e1=edge(r,sx,1,0);friend(r,e0,12.4,.0);r.lamps.push({e:e1,t:9,id:++r.seq,on:1});coins(r,e0,5,0,3);coins(r,e1,4,0,3);busy[e0]=busy[e1]=1;
  for(const [i,d] of [[sx,1],[sx,3]]){const e=edge(r,i,2,d);put(r,e,'pile',8);friend(r,e,d===1?12:4,0);coins(r,e,8,0,3,1);busy[e]=1;}
  for(const [i,d] of [[sx+1,1],[sx-1,3]]){const e=edge(r,i,2,d);put(r,e,'sign',8);coins(r,e,5,0,3);busy[e]=1}}
 let L=freeEdges(r,1).filter(e=>!busy[e]);
 if(!r.first){/* never start in front of a wall of trouble: the first aisle has a friend in it */
  const e0=edge(r,sx,0,0);if(r.st.boss===undefined)friend(r,e0,11,R()<.5?-1:1);coins(r,e0,6,0,3);L=L.filter(e=>e!==e0)}
 /* lamps lie apart */
 for(let k=r.lamps.length;k<(r.F===5?1:2);k++){let best=-1,far=-1;for(let q=0;q<12&&L.length;q++){const e=L[R()*L.length|0],[x,y]=spot(r,e,8,0),d=Math.min(...r.lamps.map(l=>{const [a,b]=spot(r,l.e,8,0);return Math.hypot(a-x,b-y)}),Math.hypot(r.p.x-x,r.p.y-y)*1.2);if(d>far){far=d;best=e}}r.lamps.push({e:best,t:8,id:++r.seq,on:1});L=L.filter(e=>e!==best);busy[best]=1}
 if(r.st.boss===undefined)while(r.friends.length<r.total){const e=take(r,L);if(e<0)break;busy[e]=1;friend(r,e,4+R()*8,[-1.2,0,1.2][R()*3|0]);if(R()<.45)put(r,e,R()<.5?'sign':'pile',r.friends[r.friends.length-1].t>8?4.4:11.6)}
 const kinds=['pile','sign','pile','sign','stool','trolley','lean','pile','sign'];if(r.F>=2)kinds.push('ladder','ladder');if(r.F===2)kinds.push('puddle','puddle','puddle');if(r.F!==4)kinds.push('trolley','lean');
 let k=0;for(const e of [...L]){if(R()<.16){coins(r,e,4,[-1,0,1][R()*3|0],5);continue}const what=kinds[k++%kinds.length];const t=6+R()*4;
  if(what==='stool'){put(r,e,'stool',t,R()<.5?-1.15:1.15)}else if(what==='lean'||what==='ladder')put(r,e,what,t,R()<.5?-1:1);else put(r,e,what,t);
  if(what==='pile'&&R()<.7)coins(r,e,t,0,3,1);else if(what==='sign'&&R()<.6)coins(r,e,t-2.4,0,3);else if(what==='lean')coins(r,e,t-2.4,1.5*r.props[r.props.length-1].c,4);else if(R()<.4)coins(r,e,t<8?t+3:t-4,R()<.5?-1:1,3)}}
const LOOKS=10;
const friend=(r,e,t,c,o)=>{const f={e,t,c,st:'down',id:++r.seq,look:(r.seq*7+(r.R()*5|0))%LOOKS,call:r.R()*3,x:0,y:0,...o};[f.x,f.y]=spot(r,e,t,c);r.friends.push(f);return f};
const coins=(r,e,t,c,n,arc)=>{for(let k=0;k<n;k++){const u=t+(k-(arc?(n-1)/2:0))*1.15;if(u>2.8&&u<SP-2.8)r.pen.push({e,t:u,c,z:arc?1.15-Math.abs(k-(n-1)/2)*.25:.45,got:0})}};
function pickWord(r){const L=Object.keys(WORDS).filter(w=>w!==r.lastWord&&(w!=='FRIENDS'||r.st.boss===undefined));let s=L.reduce((a,w)=>a+WORDS[w].w,0)*r.R(),w=L[0];for(const k of L){s-=WORDS[k].w;if(s<=0){w=k;break}}if(r.words0){w=r.words0;r.words0=''}r.word=w;r.got=has(r,'tassel')?1:0;r.tile=null;r.tileT=r.first&&r.n.words===0?16:2}
const ev=(r,k,o)=>r.ev.push({k,...o});

/* ---- the hunters ---- */
const hv=r=>1+r.hard*.012;
function spawn(r,k,b){const h={k,b,id:++r.seq,i:0,j:0,d:0,s:8,l:0,v:0,z:0,st:'',tm:0,stun:0,f:r.R()*9,x:0,y:0,a:0,hunt:0,rest:0,seen:0,near:99};
 if(k==='popup'||k==='verse'||k==='phone'||k==='tale'){const L=freeEdges(r,1).filter(e=>!r.friends.some(f=>f.e===e&&f.st==='down')&&!r.lamps.some(l=>l.e===e)&&!r.hunt.some(q=>q.fix===e));if(!L.length)return;const e=take(r,L);r.props=r.props.filter(p=>p.e!==e);r.pen=r.pen.filter(p=>p.e!==e);
  const a=ends(r,e);h.fix=e;h.i=a.i;h.j=a.j;h.d=a.d;h.s=8;h.l=k==='tale'?[-1.1,0,1.1][r.R()*3|0]:k==='phone'?0:(r.R()<.5?-1:1)*(k==='verse'?1.75:1.1);h.look=r.R()*LOOKS|0;if(k==='popup'||k==='verse')coins(r,e,5,h.l>0?-1.2:1.2,5);where(h);r.hunt.push(h);ev(r,'spawn',{h});return h}
 /* the others come from far away */
 const D=flood(r,r.p.i+DX[r.p.d],r.p.j+DY[r.p.d]);let best=0,bs=-1;for(let q=0;q<D.length;q++){const s=(D[q]>=3&&D[q]<50?8:D[q]>=50?-9:D[q])+r.R();if(s>bs){bs=s;best=q}}
 h.i=best%r.w;h.j=best/r.w|0;const o=[0,1,2,3].filter(d=>isOpen(r,h.i,h.j,d));h.d=o[r.R()*o.length|0];h.s=4;
 if(k==='set'){/* a loop round one block of shelves, or as near to it as there is */h.loop=findLoop(r);h.i=h.loop[0].i;h.j=h.loop[0].j;h.d=h.loop[0].d;h.s=2;h.body=[]}
 if(k==='law'){h.st='sleep';h.s=8;h.l=(r.R()<.5?-1:1)*1.2}
 if(k==='boss'){h.hp=r.total;h.how=BOSS[b].how;h.phase=0;h.body=[];h.big=1;if(h.how==='charge')h.st='sleep'}
 if(HUNT[k]?.on)h.hunt=HUNT[k].on;where(h);r.hunt.push(h);ev(r,'spawn',{h});return h}
function findLoop(r){const c=[];for(let j=0;j<r.h-1;j++)for(let i=0;i<r.w-1;i++)for(const [a,b] of [[1,1],[2,1],[1,2],[2,2]]){if(i+a>=r.w||j+b>=r.h)continue;const L=[];let ok=true,x=i,y=j;for(const [d,n] of [[0,b],[1,a],[2,b],[3,a]])for(let k=0;k<n;k++){if(!isOpen(r,x,y,d))ok=false;L.push({i:x,j:y,d});x+=DX[d];y+=DY[d]}if(ok&&!(i<=r.p.i&&j===0&&i+a>=r.p.i))c.push(L)}const L=c.length?c[r.R()*c.length|0]:null;if(L){L.forEach(q=>{const e=edge(r,q.i,q.j,q.d);r.fixed??={};r.fixed[e]=1});return L}
 return [{i:0,j:0,d:isOpen(r,0,0,0)?0:1}]}
/* which way at a crossing: towards the player, or anywhere */
const toward=(r,h,fear)=>w=>{const p=r.p,i=w.i+DX[w.d],j=w.j+DY[w.d],D=r.dist,B=r.distB;let best=null,bs=1e9;for(const q of [0,1,-1]){const d=mod4(w.d+q),e=edge(r,i,j,d);if(e<0||!r.open[e]||r.down[e]>0)continue;const a=(j+DY[d])*r.w+i+DX[d];
  let s=e===r.pe?-5:Math.min(D[a],B[a]+.4);if(fear)s=-s;if(!h.hunt&&!fear&&HUNT[h.k]?.on)s=r.R()*4;s+=r.R()*.2;if(s<bs){bs=s;best=q}}return best===null?2:best};
const straight=r=>w=>isOpen(r,w.i+DX[w.d],w.j+DY[w.d],w.d)&&!(r.down[edge(r,w.i+DX[w.d],w.j+DY[w.d],w.d)]>0)?0:3;
function knock(r,h,s,why){if(h.k==='boss')s=Math.min(s,5);h.stun=Math.max(h.stun,s);h.st=h.k==='law'||h.how==='charge'?'sleep':'';h.go=0;r.n.stun++;ev(r,'knock',{h,why})}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function hunters(r,dt){const p=r.p,fx=r.fx,frozen=fx.FREEZE>0,disco=fx.DISCO>0,ghost=fx.GHOST>0||p.sat>0;
 const calm=r.page==='vellum'?1.5:1;
 for(const h of r.hunt){h.f+=dt;h.near=gap(h,p);if(h.gone)continue;
  if(h.stun>0){h.stun-=dt;continue}if(frozen||disco){if(disco&&h.near<2&&!h.paid){h.paid=1;pay(r,12,h);ev(r,'knock',{h,why:'disco'});h.stun=3}continue}h.paid=0;
  if(h.fix!==undefined){fixed(r,h,dt);continue}
  /* chase for a while, then lose interest for a while */
  const K=HUNT[h.k];if(K?.on){if(h.hunt>0){h.hunt-=dt*calm;if(h.hunt<=0||ghost){h.hunt=0;h.rest=K.off*calm}}else{h.rest-=dt;if(h.rest<=0&&!ghost)h.hunt=K.on}}
  const e=onEdge(r,h),same=e>=0&&e===r.pe;let v=(K?.v||0)*hv(r)*(h.hunt>0||!K?.on?1:.55);
  /* the one who has run past turns round */
  const back=()=>{if(same&&!h.q&&h.s>1){const dt2=(along(p)-along(h))*(h.d<2?1:-1);if(dt2<-.6)turnBack(h)}};
  if(r.ink.length&&h.k!=='set')for(const q of r.ink)if(Math.hypot(q.x-h.x,q.y-h.y)<1){knock(r,h,2.2,'ink');q.t=0;break}if(h.stun>0)continue;
  switch(h.k){
  case'flock':{if(h.tm>0){h.tm-=dt;v=0}if(h.hunt>0)back();const d0=h.d,q0=h.q;h.v=lerp(h.v,v,dt*5);walk(r,h,h.v*dt,w=>{const q=toward(r,h)(w);if(q&&q!==2&&h.hunt>0&&h.v>8){/* they shoot past the corner */h.tm=1.15*(has(r,'ear')?2:1);ev(r,'miss',{h});r.n.miss=(r.n.miss||0)+1}return q});if(h.tm>0)h.v*=.9;h.z=1;if(h.near<1.25&&!(p.z>2)&&!p.duck)caught(r,h);break}
  case'mag':{h.v=lerp(h.v,h.near<14&&Math.cos(h.a-p.a)>.5?Math.min(v,12.4):v,dt*4);walk(r,h,h.v*dt,w=>{const s=straight(r)(w);return s===3?toward(r,h)(w):s});if(h.near<1.05){if(p.z>.3){if(!h.over){h.over=1;dodged(r,'over',h)}}else caught(r,h)}else if(h.near>3)h.over=0;break}
  case'atlas':{back();h.v=lerp(h.v,v,dt*3);walk(r,h,h.v*dt,toward(r,h));if(h.near<1.3&&same){if(p.duck||r.page==='nib'&&false){if(!h.over){h.over=1;dodged(r,'under',h);h.stun=1.6}}else if(!h.over)caught(r,h)}else if(h.near>4)h.over=0;break}
  case'cook':{const ahead=r.distB;h.v=lerp(h.v,h.near<15?v:4,dt*4);if(same&&h.near<9){const dt2=(along(p)-along(h))*(h.d<2?1:-1);if(dt2>0)turnBack(h)}walk(r,h,h.v*dt,toward(r,h,true));h.tm-=dt;if(h.tm<=0&&!h.q&&h.s>3&&h.s<SP-3&&h.near<26){h.tm=2.6;r.bait.push({e:onEdge(r,h),t:along(h),c:[-1,0,1][r.R()*3|0],id:++r.seq,life:20});ev(r,'bait',{h})}if(h.near<1.3){knock(r,h,5,'bonk');pay(r,15,h);p.flow=Math.min(1,p.flow+.1);r.n.bonk=(r.n.bonk||0)+1}break}
  case'thrill':{const vx=h.x-p.trailX,vy=h.y-p.trailY,L=Math.hypot(vx,vy),fa=Math.sin(p.a)*vx+Math.cos(p.a)*vy;h.seen=L<40&&fa>L*.72&&h.near>0&&sees(r,p.x,p.y,h.x,h.y)?1:0;if(h.seen){h.v=0;if(h.near<1.4&&p.z>.4&&!h.over){h.over=1;dodged(r,'over',h)}break}h.over=0;back();h.v=v;walk(r,h,v*dt,toward(r,h));if(h.near<1)caught(r,h);break}
  case'law':{if(h.st==='sleep'){if(h.near<1.2&&p.z<.5){h.st='wake';h.tm=.5;ev(r,'wake',{h})}break}if(h.st==='wake'){h.tm-=dt;if(h.tm<=0){h.st='run';h.tm=6.5/calm}break}h.tm-=dt;if(h.tm<=0&&!h.q){h.st='sleep';ev(r,'doze',{h});break}h.l=lerp(h.l,0,dt*3);back();walk(r,h,HUNT.law.v*hv(r)*dt,toward(r,h));if(h.near<1.05)caught(r,h);break}
  case'dict':charge(r,h,dt,HUNT.dict.v*hv(r));break;
  case'set':{const L=h.loop;h.v=HUNT.set.v;h.at??=0;if(L.length>1)walk(r,h,h.v*dt,()=>{h.at=(h.at+1)%L.length;const d=L[h.at].d;return mod4(d-h.d+1)-1},2.6);else walk(r,h,h.v*dt,w=>{const s=straight(r)(w);return s===3?toward(r,h,true)(w):s});h.body.unshift([h.x,h.y,h.a]);if(h.body.length>140)h.body.pop();
    h.cool=Math.max(0,(h.cool||0)-dt);for(let k=0;k<6;k++){const b=h.body[Math.min(h.body.length-1,k*21)];if(!b)break;const g=Math.hypot(b[0]-p.x,b[1]-p.y);if(g<1.15){if(p.z>.55||p.ride){if(p.vz<=0&&!h.cool&&!p.ride){p.vz=6.4;h.cool=.25;r.n.train++;p.flow=Math.min(1,p.flow+.08);pay(r,4,p);ev(r,'step',{x:b[0],y:b[1]})}}else if(p.safe<=0&&!h.cool){caught(r,h);h.cool=1}break}}break}
  case'boss':boss(r,h,dt,back,same);break}
  where(h)}}
/* straight at you, once you are in line */
function charge(r,h,dt,v){const p=r.p;if(h.st==='run'){h.v=Math.min(v,h.v+dt*26);let hit=false;walk(r,h,h.v*dt,w=>{const s=straight(r)(w);if(s===3){hit=true;return 0}return 0});if(hit||h.s>SP-2.6&&!isOpen(r,h.i+DX[h.d],h.j+DY[h.d],h.d)){h.st='';h.v=0;h.s=Math.min(h.s,SP-1.5);h.asked=false;h.wall=1;knock(r,h,h.k==='boss'?4:4.5*(has(r,'ear')?1.6:1),'wall');h.turn=1;if(h.k==='boss')spill(r,h,2);ev(r,'crash',{h});return true}if(h.near<1.35)caught(r,h);return}
 if(h.turn){h.turn=0;const o=[-1,1].filter(q=>isOpen(r,h.i+DX[h.d],h.j+DY[h.d],h.d+q));if(o.length)bend(h,o[r.R()*o.length|0]);else turnBack(h)}
 if(h.st==='aim'){h.tm-=dt;if(h.tm<=0){h.st='run';h.v=5;ev(r,'charge',{h})}return}
 if(!h.q){for(const flip of [0,1]){const d=mod4(h.d+flip*2),fx=DX[d],fy=DY[d],ax=p.x-h.x,ay=p.y-h.y,f=fx*ax+fy*ay,o=Math.abs(fx*ay-fy*ax);if(f>4&&f<40&&o<2.6&&sees(r,h.x-0,h.y,p.cx,p.cy)&&!r.fx.GHOST){if(flip)turnBack(h);h.st='aim';h.tm=1.05;h.l=0;ev(r,'aim',{h});return}}}
 walk(r,h,(h.k==='boss'?7.5:4)*dt,toward(r,h))}
function fixed(r,h,dt){const p=r.p,same=h.fix===r.pe,g=same?Math.abs(along(p)-h.s):99,side2=same?Math.abs(side(p)-h.l):9;where(h);
 if(h.k==='popup'){if(h.st==='up'){h.tm-=dt;if(g<.8&&side2<1.15&&!p.ride)caught(r,h);if(h.tm<=0&&g>5)h.st=''}else if(g<9&&g>2.4&&h.st!=='shake'){h.st='shake';ev(r,'shake',{h})}else if(g<3.1){h.st='up';h.tm=1.6;ev(r,'pop',{h})}else if(g>11)h.st=''}
 if(h.k==='verse'){h.st=g<9?'sing':'';if(g<8&&!r.fx.GHOST){p.tx+=(h.l*(p.d<2?1:-1)>0?1:-1)*dt*2.7*(1-g/10);if(!h.sung){h.sung=1;ev(r,'sing',{h})}}else if(g>12)h.sung=0;if(g<.8&&side2<.75)caught(r,h)}
 if(h.k==='phone'){if(h.st==='mute')return;if(g<1&&p.z>.25&&p.z<1.5&&p.vz<0){h.st='mute';p.vz=6;r.n.phone++;pay(r,20,h);ev(r,'mute',{h})}else if(g<.9&&p.z<=.25&&!p.ride&&h.st!=='ring'){bump(r,'phone');h.st='ring'}else if(h.st==='ring'){h.tm-=dt;h.tick=(h.tick||0)-dt;if(h.tick<=0){h.tick=1;ev(r,'ring',{h});noise(r,h.x,h.y,40)}if(h.tm<=0)h.st=''}else if(g<1.6&&p.z<=.2&&!h.told||g>1&&g<3&&same&&h.passed){h.st='ring';h.tm=5;h.told=1;h.passed=0;ev(r,'ring',{h});for(const o of r.hunt)if(HUNT[o.k]?.on){o.hunt=HUNT[o.k].on;o.rest=0}noise(r,h.x,h.y,60)}else if(g>8)h.told=0}
 if(h.k==='tale'&&h.st!=='open'){if(g<1.1&&side2<1.35){if(p.z>.35){h.st='open';h.gone=0;r.n.tale++;pay(r,30,h);h.stun=1e9;ev(r,'unmask',{h})}else if(p.safe<=0&&!p.ride){h.st='open';h.stun=1e9;ev(r,'unmask',{h,bad:1});caught(r,h)}}}}
/* the big ones: each lets go of friends when it makes its own mistake */
function spill(r,h,n){n=Math.min(n,h.hp);h.hp-=n;for(let k=0;k<n;k++){let e=onEdge(r,h),t=clamp(along(h)+(k-.5)*2.2,3.2,SP-3.2);if(e<0||!r.open[e]){const D=[0,1,2,3].map(d=>edge(r,h.i+DX[h.d],h.j+DY[h.d],d)).filter(e=>e>=0&&r.open[e]);e=D[k%D.length];t=8}friend(r,e,t,[-1.1,1.1,0][k%3],{fresh:1})}ev(r,'spill',{h,n});if(h.hp<=0)ev(r,'emptied',{h})}
function boss(r,h,dt,back,same){const p=r.p,how=h.how==='all'?['corner','under','over'][h.phase%3]:h.how,V=BOSS[h.b].v*hv(r)*(h.hp<=0?.55:1),empty=h.hp<=0;h.act=how;h.cool=Math.max(0,(h.cool||0)-dt);
 if(empty&&h.how==='all'){/* it only wanted to go home */h.calm=1;h.v=0;if(h.near<2&&!h.taken&&r.saved>=r.total){h.taken=1;h.gone=1;p.carry.push({loan:1,look:-1,id:h.id});ev(r,'loan',{h})}return}
 if(empty){if(!h.shut){h.shut=1;h.stun=1e9;ev(r,'shelved',{h});pay(r,60,h)}return}
 const paid=n=>{h.cool=2.4;h.phase++;spill(r,h,n)};
 if(how==='corner'){if(h.go>0){/* past the corner and into the shelves */h.go-=dt;h.v=Math.max(9,h.v);let w0=false;walk(r,h,h.v*dt,w=>{if(straight(r)(w)===3)w0=true;return 0});if(w0||h.go<=0||h.s>SP-2.7&&!isOpen(r,h.i+DX[h.d],h.j+DY[h.d],h.d)){h.s=Math.min(h.s,SP-1.5);h.asked=false;h.go=0;h.turn=1;ev(r,'crash',{h});knock(r,h,5,'wall');paid(2)}return}
  if(h.turn){h.turn=0;const o=[-1,1].filter(q=>isOpen(r,h.i+DX[h.d],h.j+DY[h.d],h.d+q));if(h.s>SP-4&&o.length)bend(h,o[0])}
  back();h.v=lerp(h.v,V,dt*2.2);walk(r,h,h.v*dt,w=>{const q=toward(r,h)(w);if(q&&q!==2&&h.near<13&&h.v>7.5&&!h.cool){h.go=1.1;return 0}return q});if(h.near<1.6&&!h.go)caught(r,h)}
 else if(how==='under'){back();h.v=lerp(h.v,Math.min(V,7.4),dt*3);walk(r,h,h.v*dt,toward(r,h));if(h.near<1.7&&same){if(p.duck){if(!h.cool){dodged(r,'under',h);paid(2);h.stun=1.8}}else if(!h.cool)caught(r,h)}}
 else if(how==='over'){back();h.v=lerp(h.v,Math.min(V,9.4),dt*3);walk(r,h,h.v*dt,toward(r,h));where(h);h.body.unshift([h.x,h.y,h.a]);if(h.body.length>190)h.body.pop();if(h.near<1.4)caught(r,h);else for(let k=1;k<12;k++){const b=h.body[k*15];if(!b)break;if(Math.hypot(b[0]-p.x,b[1]-p.y)<1.15){if(p.z>.4){if(!h.cool){dodged(r,'over',h);paid(h.how==='all'?1:2);h.cool=.7}}else if(!h.cool){bump(r,'tail');h.cool=.8}break}}}
 else if(how==='charge'){if(h.st==='sleep')return;if(h.st==='wake'){h.tm-=dt;if(h.tm<=0)h.st='';return}if(charge(r,h,dt,V)){h.st='sleep'}else if(h.st===''){h.tm-=dt;if(h.tm<-9){h.tm=0;h.st='sleep'}}}
 else if(how==='stare'){const vx=h.x-p.x,vy=h.y-p.y,L=h.near,fa=Math.sin(p.a)*vx+Math.cos(p.a)*vy;h.seen=L<44&&fa>L*.6&&sees(r,p.x,p.y,h.x,h.y)?1:0;if(h.seen){h.v=0;if(h.near<1.5&&!h.cool){if(p.z>.4){dodged(r,'over',h);paid(2);h.tm=5;h.hop=1;ev(r,'vanish',{h});const D=r.dist;let c=[];for(let q=0;q<D.length;q++)if(D[q]===2||D[q]===3)c.push(q);const q=c[r.R()*c.length|0]||0;h.i=q%r.w;h.j=q/r.w|0;h.q=0;h.s=3;h.asked=false;h.d=[0,1,2,3].find(d=>isOpen(r,h.i,h.j,d));h.stun=2}else{bump(r,'boss');h.cool=1}}return}/* unseen for a while: it steps out of the shelves somewhere ahead */h.tm-=dt;if(h.tm<=0&&!p.q&&p.s>4&&p.s<11){h.tm=6.5;let i=p.i+DX[p.d],j=p.j+DY[p.d];if(isOpen(r,i,j,p.d)&&!r.lamps.some(l=>l.e===edge(r,i,j,p.d))){h.i=i;h.j=j;h.d=p.d;h.s=9;h.q=0;h.l=0;h.asked=false;h.v=0;h.over=0;ev(r,'vanish',{h});where(h);h.near=gap(h,p);return}h.tm=.5}back();h.v=lerp(h.v,V*.86,dt*3);walk(r,h,h.v*dt,toward(r,h));if(h.near<1.3&&!h.cool)caught(r,h)}}

/* ---- what happens to the one who runs ---- */
function noise(r,x,y,R){if(r.F!==3&&R<30)R*=.6;ev(r,'noise',{x,y,R});for(const h of r.hunt)if(h.st==='sleep'&&h.stun<=0&&Math.hypot(h.x-x,h.y-y)<R*(h.k==='boss'?2.6:1)){h.st='wake';h.tm=.75;ev(r,'wake',{h})}}
function pay(r,n,at){if(has(r,'corner'))n*=1.5;if(r.page==='indy')n*=1.5;r.pennies+=n;ev(r,'pay',{n:Math.round(n),x:at?.x,y:at?.y})}
function link(r,k){const p=r.p;if(p.last!==k&&p.lastT<1.5){p.chain++;p.flow=Math.min(1,p.flow+T.gain*(r.page==='stanza'?2:1)*(p.chain>8?.6:1));r.n.best=Math.max(r.n.best,p.chain);ev(r,'link',{n:p.chain})}else if(p.last!==k||p.lastT>1.5)p.chain=1;p.last=k;p.lastT=0}
function dodged(r,k,h){const p=r.p;p.flow=Math.min(1,p.flow+.12);p.safe=Math.max(p.safe,.25);if(k==='under')r.n.under++;pay(r,5,p);ev(r,'dodge',{how:k,h})}
function bump(r,k){const p=r.p;if(p.safe>0||p.ride||r.fx.GIANT>0||r.fx.FLY>0)return;r.n.bump++;p.chain=0;p.flow=Math.max(0,p.flow-T.bump*(has(r,'roller')?1.4:1)*(r.page==='biro'?.6:1));p.v*=r.page==='biro'?.6:.35;p.stum=r.page==='biro'?.2:.5;p.safe=.7;ev(r,'bump',{what:k});noise(r,p.x,p.y,18)}
function caught(r,h){const p=r.p;if(p.safe>0||p.sat>0||r.over||r.fx.FLY>0||r.fx.GHOST>0)return;
 if(p.ride||r.fx.GIANT>0){if(h.k!=='set')knock(r,h,4,'bowled');pay(r,10,h);return}
 if(p.brolly){p.brolly=0;p.safe=1.4;knock(r,h,3,'brolly');ev(r,'brolly',{h});return}
 r.n.caught++;p.flow=0;p.v=0;p.chain=0;p.duck=false;p.q&&0;ev(r,'caught',{h,n:p.carry.length});
 if(p.tuba){p.tuba=0;ev(r,'tuba',{});for(const o of r.hunt)if(gap(o,p)<14&&o.fix===undefined)knock(r,o,5,'tuba')}
 drop(r,has(r,'clip'));if(h.fix===undefined&&h.k!=='set')knock(r,h,3.4,'smug');
 if(r.helpers>0){r.helpers--;p.sat=2.1;ev(r,'help',{})}else{p.sat=99;finish(r,'caught')}}
/* everyone on your back tumbles off, but not far: nobody is ever lost for good */
function drop(r,half){const p=r.p;let n=0;const L=p.carry.filter(f=>!f.loan),keep=half?Math.ceil(L.length/2):0;while(p.carry.filter(f=>!f.loan).length>keep){const f=p.carry.pop();if(f.loan){p.carry.unshift(f);continue}let e=onEdge(r,p),t;if(e<0||!r.open[e]){const D=[0,1,2,3].map(d=>edge(r,p.i+DX[p.d],p.j+DY[p.d],d)).filter(e=>e>=0&&r.open[e]);e=D[n%D.length];t=4+n}else t=along(p)+(p.d<2?1:-1)*(3+n*1.5);t=clamp(t,3,SP-3);f.e=e;f.t=t;f.c=[-1.1,1.1,0][n%3];f.st='down';f.fresh=1;[f.x,f.y]=spot(r,e,t,f.c);n++}if(n)ev(r,'tumble',{n})}
function finish(r,why){if(r.over)return;r.over=why;ev(r,'over',{why,won:won(r)})}
const won=r=>r.saved>=r.need&&(r.st.boss!==5||!!r.loan);/* the last round is only won with the first book back */
const weight=r=>{const p=r.p;let n=0,k=0;for(const f of p.carry){if(f.loan){n+=2.4;continue}k++;if(r.page==='folio'&&k<=3)continue;if(has(r,'satchel')&&k===1)continue;if(has(r,'wheel')&&k>3)continue;n+=has(r,'ruck')?.67:1}return n};
function deliver(r,l){const p=r.p;const L=p.carry.splice(0),n=L.filter(f=>!f.loan).length,loan=L.some(f=>f.loan);for(const f of L)if(!f.loan)f.st='out';r.saved+=n;for(const f of L)if(!f.loan)(r.home||=[]).push(f.look);r.n.trips++;if(n){pay(r,5*n*(n+1)/2,p);ev(r,'deliver',{n,l,saved:r.saved});if(n>=3&&r.helpers<3){r.helpers++;ev(r,'helper',{})}if(has(r,'lunch'))r.left+=4}
 if(loan){ev(r,'home',{});r.loan=1;finish(r,'home');return}
 const B=r.hunt.find(h=>h.k==='boss');if(r.saved>=r.total&&!(B&&B.how==='all'))finish(r,'all');else{if(r.saved>=r.total&&B&&!r.last){/* only the first book is left: time enough to fetch it */r.last=1;r.left=Math.max(r.left,60);ev(r,'last',{h:B})}if(r.F===5&&!r.first)moveLamp(r,l)}}
function moveLamp(r,l){const L=freeEdges(r,2).filter(e=>e!==l.e&&!r.friends.some(f=>f.st==='down'&&f.e===e)&&!r.hunt.some(h=>h.fix===e));if(!L.length)return;l.old=[l.e,l.t];l.e=take(r,L);l.t=8;l.since=0;r.props=r.props.filter(q=>q.e!==l.e);ev(r,'lampgo',{l})}

/* ---- one sixtieth of a second. inp: dx (sideways, in aisle units), duck (held), leap (once) ---- */
function step(r,inp,dt=DT){const p=r.p,fx=r.fx;r.t+=dt;if(r.over){r.after=(r.after||0)+dt;p.v=lerp(p.v,0,dt*3);if(p.z>0||p.vz>0){p.vz-=T.grav*dt;p.z=Math.max(0,p.z+p.vz*dt)}for(const h of r.hunt)h.f+=dt;return}
 r.left-=dt;for(const k in fx)if(fx[k]>0){fx[k]-=dt;if(fx[k]<=0){fx[k]=0;ev(r,'wordend',{w:k});if(k==='FLY'){p.vz=0;p.safe=Math.max(p.safe,.8)}}}
 if(r.left<=0){r.left=0;finish(r,'time');return}
 p.safe=Math.max(0,p.safe-dt);p.lastT+=dt;p.stum=Math.max(0,p.stum-dt);p.full=Math.max(0,p.full-dt);p.buf=Math.max(0,p.buf-dt);
 for(const h of [...r.late])if(r.t>=h.at){spawn(r,h.k,h.b);r.late.splice(r.late.indexOf(h),1)}
 for(let e=0;e<r.down.length;e++)if(r.down[e]>0){r.down[e]-=dt;if(r.down[e]<=0)r.props=r.props.filter(q=>!(q.k==='fallen'&&q.e===e))}
 r.ink=r.ink.filter(q=>(q.t-=dt)>0);for(const b of r.bait)b.life-=dt;r.bait=r.bait.filter(b=>b.life>0);
 if(p.sat>0){p.sat-=dt;if(p.sat<=0){p.sat=0;p.safe=2.6;p.flow=.35;ev(r,'up',{})}}
 const still=p.sat>0;
 /* hands: sideways, low, leap */
 if(!still){p.tx=clamp(p.tx+(inp.dx||0),-2.9,2.9);if(p.slip>0){p.slip-=dt}}
 const want=p.tx>2.25?1:p.tx<-2.25?-1:0;p.want=want;
 p.l+=clamp(clamp(p.tx,-1.75,1.75)-p.l,-1,1)*Math.min(1,dt*(r.F===2&&p.wet>0?6:13));
 const fly=fx.FLY>0,down=inp.duck&&!still&&!fly;
 if(down&&!p.duck){if(p.z>0&&!p.ride)p.vz=Math.min(p.vz,T.dive);p.duck=true;p.slid=0}
 if(!inp.duck)p.duck=false;
 if(inp.leap&&!still)p.buf=.16;
 if(p.buf>0&&!still&&!fly){const g=p.z<=0;if(g||p.ride){if(p.ride){p.ride=null;p.flow=Math.min(1,p.flow+.12);p.safe=Math.max(p.safe,.3)}p.vz=T.leap*(has(r,'spring')?1.17:1)*(r.page==='quill'?1.16:1);p.z=Math.max(p.z,.01);p.buf=0;p.air2=has(r,'moon')?1:0;r.n.leap++;ev(r,'leap',{});link(r,'leap')}else if(p.air2&&inp.leap){p.air2=0;p.vz=T.leap*.92;p.buf=0;ev(r,'leap',{two:1})}}
 if(fly){p.z=lerp(p.z,2.3,dt*5);p.vz=0}else if(p.ride){p.z=lerp(p.z,p.ride.k==='ladder'?1.7:.75,dt*14);p.vz=0;p.ride.t-=dt;if(p.ride.t<=0){p.ride=null;p.vz=3;p.safe=.5;ev(r,'rideend',{})}}
 else if(p.z>0||p.vz>0){let g=T.grav;if(has(r,'kite')&&p.vz<1&&!p.duck)g*=.42;p.vz-=g*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vz=0;ev(r,'land',{});if(!has(r,'slipper'))noise(r,p.x,p.y,r.F===3?11:5);if(has(r,'tap'))for(const h of r.hunt)if(h.fix===undefined&&h.k!=='set'&&gap(h,p)<3)knock(r,h,2.4,'tap');if(p.duck)link(r,'slide')}}
 const slide=p.duck&&p.z<=0;if(slide){p.slid+=dt;if(p.slid>.14&&p.slid-dt<=.14&&p.last!=='slide')link(r,'slide');if(r.page==='blot'&&r.F>=0){p.inkT=(p.inkT||0)-dt;if(p.inkT<=0){p.inkT=.22;r.ink.push({x:p.x,y:p.y,t:7})}}}
 p.sliding=slide;
 /* speed */
 const lasts=r.page==='margo'?2.6:has(r,'slipper')?1.9:1.3,tired=slide&&p.slid>lasts;
 let v=(T.base+p.flow*T.flow)*(1-Math.min(.42,weight(r)*T.carry));if(has(r,'roller'))v*=1.07;if(slide)v*=tired?.72:r.page==='margo'?1.12:1.05;if(p.full>0)v*=.62;if(p.stum>0)v*=.5;if(p.wet>0)v*=slide?1.35:has(r,'welly')?1.12:.86;
 if(r.F===1&&!p.q){/* the wind goes round slowly. With it you fly, against it you wade */const a=mod4(p.d-r.wind);if(a===0)v*=1.13;else if(a===2)v*=.9}
 if(p.ride)v=p.ride.k==='ladder'?15:17;if(fx.QUICK>0)v=Math.max(v,15.5);if(fly)v=Math.max(v,14);if(still)v=0;
 if(r.hold)v*=r.hold;
 p.v+=clamp(v-p.v,-26*dt,(p.v<6?24:9)*dt);if(!still)p.flow=Math.max(tired?0:.0,p.flow-dt*(tired?.22:T.decay*(has(r,'feather')?.4:1)));
 p.wet=Math.max(0,(p.wet||0)-dt);if(p.lastT>1.6)p.chain=0;
 /* on we go */
 const s0=along(p),e0=onEdge(r,p),d0=p.d,q0=p.q;
 if(p.asked&&!p.q&&want&&p.s>SP-2.6&&p.s<SP-.7&&isOpen(r,p.i+DX[p.d],p.j+DY[p.d],p.d+want))bend(p,want);/* a little late is still in time */
 const n=p.v*dt;p.odo+=n;walk(r,p,n,w=>{const i=w.i+DX[w.d],j=w.j+DY[w.d],R=isOpen(r,i,j,w.d+1),L=isOpen(r,i,j,w.d-1),S=isOpen(r,i,j,w.d);if(want===1&&R)return 1;if(want===-1&&L)return -1;if(S)return 0;const g=p.l>.25?1:p.l<-.25?-1:(r.hint||1);if(R&&(g===1||!L))return 1;if(L)return -1;if(R)return 1;return 2});
 if(!q0&&p.q){p.turned=p.q;p.flow=Math.min(1,p.flow+(has(r,'cleat')?.17:T.turn));ev(r,'turn',{q:p.q,meant:want===p.q})}
 if(q0&&!p.q){p.tx=clamp(p.tx-q0*2.9,-1.2,1.2)*.3}
 if(p.q&&p.tx*p.q>1.2)p.tx-=p.q*dt*9;
 where(p);const last=p.trail[p.trail.length-1];if(!last||Math.hypot(last[0]-p.cx,last[1]-p.cy)>.4){p.trail.push([p.cx,p.cy,p.l]);if(p.trail.length>40)p.trail.shift()}
 [p.trailX,p.trailY]=p.trail[Math.max(0,p.trail.length-11)];
 r.pe=onEdge(r,p);const ni=p.i+DX[p.d],nj=p.j+DY[p.d];r.nx=ni;r.ny=nj;if(r.key!==ni+','+nj+','+p.i+','+p.j+','+(r.shape||0)){r.key=ni+','+nj+','+p.i+','+p.j+','+(r.shape||0);r.dist=flood(r,clamp(ni,0,r.w-1),clamp(nj,0,r.h-1),true);r.distB=flood(r,p.i,p.j,true)}
 if(!still)touch(r,e0,s0,dt);
 hunters(r,dt);tiles(r,dt);if(r.F===4)gates(r,dt);if(r.F===1){r.gust=(r.gust??14)-dt;if(r.gust<=0){r.gust=16;r.wind=mod4(r.wind+(r.R()<.5?1:3));ev(r,'wind',{d:r.wind})}}
 /* pennies grow back where nobody is looking */
 r.regrow=(r.regrow||0)+dt;if(r.regrow>9){r.regrow=0;const L=freeEdges(r,2).filter(e=>!r.pen.some(q=>q.e===e&&!q.got));if(L.length>4){r.pen=r.pen.filter(q=>!q.got);const e=L[r.R()*L.length|0];coins(r,e,5,[-1,0,1][r.R()*3|0],5)}}}
/* everything that lies in the aisle */
function touch(r,e0,s0,dt){const p=r.p,fx=r.fx,e=r.pe;if(e<0)return;const t=along(p),c=side(p),a=e===e0?Math.min(s0,t):t,b=e===e0?Math.max(s0,t):t,hit=(u,k)=>u>a-k&&u<b+k,big=fx.GIANT>0,mag=fx.MAGNET>0;
 for(const q of r.props){if(q.e!==e||q.dead)continue;
  if(q.k==='pile'||q.k==='fallen'){if(hit(q.t,.45)){if(big||p.ride){q.dead=1;pay(r,3,p);ev(r,'smash',{q})}else if(p.z<.42&&fx.FLY<=0||p.z<.42&&!fx.FLY){if(q.k==='fallen'&&q.age<.5)continue;if(!q.hit||r.t-q.hit>1.2){q.hit=r.t;bump(r,q.k)}}else clear(r,q,'leap')}}
  else if(q.k==='stool'){if(hit(q.t,.4)&&Math.abs(c-q.c)<.95){if(big||p.ride){q.dead=1;ev(r,'smash',{q})}else if(p.z<.45){if(!q.hit||r.t-q.hit>1.2){q.hit=r.t;bump(r,q.k)}}else clear(r,q,'leap')}}
  else if(q.k==='sign'){if(hit(q.t,.3)){if(big||p.ride){q.dead=1;ev(r,'smash',{q})}else if(p.duck||r.page==='nib'&&p.z<.3){if(!q.done||r.t-q.done>1){r.n.under++}clear(r,q,'slide')}else if(!fx.FLY&&(!q.hit||r.t-q.hit>1.2)){q.hit=r.t;bump(r,q.k)}}}
  else if(q.k==='puddle'){if(Math.abs(q.t-t)<1.9&&p.z<=.05){if(!(p.wet>0))ev(r,'splash',{});p.wet=.25}}
  else if(q.k==='trolley'){if(hit(q.t,.8)&&!p.ride&&!fx.FLY){if(p.z>.3){q.dead=1;p.ride={k:'trolley',t:2.7};p.duck=false;r.n.ride++;pay(r,5,p);ev(r,'ride',{q});link(r,'ride')}else if(p.duck){q.k2=1;clear(r,q,'slide')}else if(!q.hit||r.t-q.hit>1.2){q.hit=r.t;bump(r,q.k)}}}
  else if(q.k==='ladder'){if(hit(q.t,1.2)&&!p.ride&&p.z>.2&&c*q.c>.35){q.used=r.t;p.ride={k:'ladder',t:1.5,c:q.c};r.n.ride++;pay(r,5,p);ev(r,'ride',{q});link(r,'ride')}}
  else if(q.k==='lean'){if(hit(q.t,.6)&&c*q.c>.95){q.dead=1;r.n.topple++;p.flow=Math.min(1,p.flow+.08);const len=has(r,'ribbon')?20:10;r.down[e]=len;r.shape=(r.shape||0)+1;const f=put(r,e,'fallen',q.t,0,{age:0,from:q.c});p.safe=Math.max(p.safe,.5);ev(r,'topple',{q:f});for(const h of r.hunt){if(h.fix!==undefined||h.k==='set')continue;if(onEdge(r,h)===e&&Math.abs(along(h)-q.t)<7){knock(r,h,6,'shelf');pay(r,15,h)}}}}}
 for(const q of r.props)if(q.k==='fallen')q.age+=dt;
 r.props=r.props.filter(q=>!q.dead);
 const rb=T.reach+(has(r,'flower')?1.6:0)+(p.ride?.4:0);
 for(const f of r.friends){if(f.st!=='down')continue;const m=mag&&gap(f,p)<9;if(f.fresh){f.fresh+=dt;if(f.fresh<1.5)continue;f.fresh=0}if(m||f.e===e&&hit(f.t,.9)&&Math.abs(c-f.c)<rb&&(p.z<1.5||p.ride)){f.st='up';p.carry.push(f);r.n.most=Math.max(r.n.most,p.carry.length);p.flow=Math.min(1,p.flow+.06);pay(r,2,f);ev(r,'scoop',{f,n:p.carry.length})}}
 for(const l of r.lamps){l.since=(l.since??9)+dt;if(l.e===e&&hit(l.t,T.lamp)&&p.carry.length)deliver(r,l)}
 for(const q of r.pen){if(q.got)continue;if(q.e===e?(hit(q.t,.55)&&Math.abs(c-q.c)<(mag?9:.95)&&Math.abs(p.z+.5-q.z)<(mag?9:1.05)):false){q.got=1;pay(r,1,null);ev(r,'penny',{q})}else if(mag&&q.e===e&&Math.abs(q.t-t)<6){q.got=1;pay(r,1,null);ev(r,'penny',{q})}}
 if(fx.RICHES>0){r.rich=(r.rich||0)-dt;if(r.rich<=0){r.rich=.16;pay(r,1,null);ev(r,'penny',{})}}
 for(const b of r.bait)if(b.e===e&&hit(b.t,.5)&&Math.abs(c-b.c)<.8&&p.z<.4&&!p.ride){b.life=0;if(has(r,'tea')){p.flow=Math.min(1,p.flow+.25);ev(r,'cake',{good:1})}else if(!has(r,'welly')){p.full=2.4;ev(r,'cake',{})}}}
function clear(r,q,k){if(q.done&&r.t-q.done<1)return;q.done=r.t;r.p.flow=Math.min(1,r.p.flow+T.clear);ev(r,'clear',{q,how:k})}
/* big letters lie about. Each one is the next of the word at the top */
function tiles(r,dt){const p=r.p;if(!r.tile){r.tileT-=dt;if(r.tileT>0)return;const D=r.dist,L=[];for(let e=0;e<r.open.length;e++)if(r.open[e]&&e!==r.pe&&!r.lamps.some(l=>l.e===e)&&!r.hunt.some(h=>h.fix===e)){const a=ends(r,e),m=Math.min(D[a.j*r.w+a.i],D[(a.j+DY[a.d])*r.w+a.i+DX[a.d]]);if(m<=1)L.push(e)}if(!L.length)return;const e=L[r.R()*L.length|0],o=r.props.find(q=>q.e===e);const t=o?(o.t>8?4.2:11.8):8;r.tile={e,t,c:[-1,0,1][r.R()*3|0],ch:r.word[r.got],age:0};[r.tile.x,r.tile.y]=spot(r,e,t,r.tile.c);return}
 const q=r.tile;q.age+=dt;if(q.age>13){r.tile=null;r.tileT=.4;return}if(gap(q,p)<(r.fx.MAGNET>0?7:1.45)&&(p.z<2||r.fx.FLY>0)&&!p.sat){r.got++;r.tile=null;r.tileT=.7;ev(r,'letter',{n:r.got,x:q.x,y:q.y});if(r.got>=r.word.length){const w=r.word;r.n.words++;r.lastWord=w;r.fx[w]=WORDS[w].t;ev(r,'word',{w});pay(r,10,p);if(w==='FRIENDS'){let k=0;for(const f of r.friends)if(f.st==='down'&&k<2&&r.saved<r.total){f.st='out';k++;r.saved++;(r.home||=[]).push(f.look);ev(r,'self',{f})}if(r.saved>=r.total)finish(r,'all')}if(w==='QUICK')p.flow=1;pickWord(r);r.tileT=7}}}
/* the shelves that move: one aisle shuts, another opens. They ring first, and never shut on anybody */
function gates(r,dt){r.gateT=(r.gateT??7)-dt;if(r.gateT<=0&&!r.plan){const L=[];for(let e=0;e<r.open.length;e++){if(!r.open[e]||r.fixed?.[e]||r.friends.some(f=>f.st==='down'&&f.e===e)||r.lamps.some(l=>l.e===e)||r.hunt.some(h=>h.fix===e))continue;const a=ends(r,e);if(degree(r,a.i,a.j)<3||degree(r,a.i+DX[a.d],a.j+DY[a.d])<3)continue;r.open[e]=false;if(joined(r))L.push(e);r.open[e]=true}
  const S=[];for(let e=0;e<r.open.length;e++)if(!r.open[e]){const a=ends(r,e);if(edge(r,a.i,a.j,a.d)===e)S.push(e)}if(!L.length||!S.length){r.gateT=5;return}const [px,py]=[r.p.x,r.p.y],near=L.map(e=>{const [x,y]=spot(r,e,8,0);return [Math.hypot(x-px,y-py)+r.R()*20,e]}).sort((a,b)=>a[0]-b[0]);r.plan={shut:near[0][1],open:S[r.R()*S.length|0],t:3};ev(r,'gatewarn',{e:r.plan.shut})}
 if(r.plan){r.plan.t-=dt;if(r.plan.t<=0){const e=r.plan.shut,a=ends(r,e);const inside=w=>{const q=onEdge(r,w);if(q===e)return true;if(w.q)return true;return false};if(r.friends.some(f=>f.st==='down'&&f.e===e)||inside(r.p)||(r.p.i+DX[r.p.d]===a.i&&r.p.j+DY[r.p.d]===a.j||r.p.i+DX[r.p.d]===a.i+DX[a.d]&&r.p.j+DY[r.p.d]===a.j+DY[a.d])&&r.p.s>SP-6||r.hunt.some(h=>onEdge(r,h)===e||h.q)){r.plan.t=.3;return}
  r.open[e]=false;r.open[r.plan.open]=true;r.props=r.props.filter(q=>q.e!==e);r.pen=r.pen.filter(q=>q.e!==e);r.bait=r.bait.filter(q=>q.e!==e);if(r.tile?.e===e)r.tile=null;coins(r,r.plan.open,5,0,6);r.shape=(r.shape||0)+1;ev(r,'gate',{shut:e,open:r.plan.open});r.plan=null;r.gateT=9}}}
/* what the sign at the next crossing says: for each way, who or what is nearest there */
function signs(r){const p=r.p,out=[],far=has(r,'bell')?3:2,D=r.dist;if(!D)return out;let i=p.i+DX[p.d],j=p.j+DY[p.d],d=p.d;if(p.q){d=mod4(p.d+p.q);i+=DX[d];j+=DY[d]}
 for(const q of [-1,0,1]){const k=mod4(d+q);if(!isOpen(r,i,j,k)){out.push(null);continue}const e0=edge(r,i,j,k),a=i+DX[k],b=j+DY[k],keep=r.open[e0];r.open[e0]=false;const F=flood(r,a,b);r.open[e0]=keep;out.push({q,e0,a,b,F,friend:99,lamp:99,hunter:99,who:'',tile:99,back:0})}
 const cost=(o,e)=>{if(e===o.e0)return 0;const m=ends(r,e);return 1+Math.min(o.F[m.j*r.w+m.i],o.F[(m.j+DY[m.d])*r.w+m.i+DX[m.d]])};
 const each=(e,f)=>{let b=null,bc=99;for(const o of out)if(o){const c=cost(o,e)+(o.q?.01:0);if(c<bc){bc=c;b=o}}if(b)f(b,bc)};
 for(const f of r.friends)if(f.st==='down')each(f.e,(o,c)=>{if(c<o.friend){o.friend=c;o.look=f.look}});
 for(const l of r.lamps)each(l.e,(o,c)=>{o.lamp=Math.min(o.lamp,c)});if(r.tile)each(r.tile.e,(o,c)=>{o.tile=c});
 for(const h of r.hunt){if(h.gone||h.st==='open')continue;if(h.calm){if(r.saved>=r.total){const e=onEdge(r,h);if(e>=0)each(e,(o,c)=>{if(c<o.friend){o.friend=c;o.loan=1}})}continue}const e=h.fix??onEdge(r,h);if(e<0||e===undefined)continue;if(h.k==='tale'){each(e,(o,c)=>{if(c<o.friend){o.friend=c;o.look=h.look;o.fake=1}});continue}for(const o of out)if(o){const c=cost(o,e);if(c<far&&c<o.hunter&&(h.fix===undefined||c===0)&&h.stun<50){o.hunter=c;o.who=h.k==='boss'?'boss'+h.b:h.k}}}
 return out}
/* the night shifts after the ending: any floor, any mix, a little harder each time */
const NIGHTKINDS=['flock','atlas','cook','dict','mag','verse','law','phone','set','thrill','tale','popup'];
const nightStage=n=>{const R=rng(n*7919+13),F=R()*6|0,H=[],k=Math.min(8,4+(n>>1)),L=[...NIGHTKINDS];for(let i=0;i<k;i++){const w=L.splice(R()*L.length|0,1)[0]||'popup';H.push([w,HUNT[w].v&&w!=='law'&&w!=='set'?3+i*4:0])}const f=7+Math.min(4,n>>2);const d=Object.keys(DARES);return {F,f,q:f-2,t:110,w:6,h:6,H,dare:d[R()*d.length|0],night:n+1,...(n%5===4?{boss:n/5%5|0,q:f-3,H:H.slice(0,3)}:{})}};
/* END SIM */

/* ---------- drawing: everything is cut like a linocut print. Few inks, thick shapes, cream lines cut out of them ---------- */
const TAU=PI*2,D=document,mk=(w,h)=>{const c=D.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const INK='#1f1c33',CREAM='#fbf0d6',SKIN=['#f3c9a0','#c98a5b','#8a5a3c','#f0b48c','#6d4630'];
/* each floor is printed in its own inks */
const PAL=[
 {sky:['#ffd98a','#fff0c4'],sun:'#fff7dc',far:'#f2a65a',far2:'#e2794a',haze:'#ffe6ae',case:'#2a2342',case2:'#3a2f55',sp:['#d9482b','#1f7a7a','#f4b63f','#f7e6c4','#a8322a'],floor:'#f3d9a6',tile:'#ecc98c',rug:'#d9482b',rug2:'#f4b63f',win:['#f4b63f','#e2653c','#2f9a94','#ffe9a8'],ui:'#d9482b'},
 {sky:['#8fd4ea','#eafaf2'],sun:'#ffffff',far:'#58a9c9',far2:'#3b86b0',haze:'#d8f2ee',case:'#1d2f4d',case2:'#2a456b',sp:['#f08a34','#2f7fb5','#f7e3b0','#e8573a','#74b7a8'],floor:'#f2e2bb',tile:'#e5cf9c',rug:'#2f7fb5',rug2:'#f7a64a',win:['#8fd4ea','#f7a64a','#f7e3b0','#4aa88f'],ui:'#2374ab'},
 {sky:['#c9a6dd','#f6dbe6'],sun:'#fff0f4',far:'#a77bbf',far2:'#85559f',haze:'#eed6e8',case:'#33204d',case2:'#4a3069',sp:['#8d4fa8','#3fa08c','#f3a5b0','#f5e4d0','#d65f86'],floor:'#e3d3e4',tile:'#d2bcd8',rug:'#3b8f80',rug2:'#f3a5b0',win:['#f3a5b0','#8d4fa8','#7fd0c0','#ffe3b8'],ui:'#7d4197'},
 {sky:['#f0cf6e','#fbf0c0'],sun:'#fffbe0',far:'#b59a3e',far2:'#7f8a3a',haze:'#f3e6ae',case:'#17342b',case2:'#23493c',sp:['#2f6b4a','#dba531','#b5452f','#f3e4bd','#5f8f55'],floor:'#e9dcae',tile:'#d8c68e',rug:'#2f6b4a',rug2:'#dba531',win:['#dba531','#2f8a5a','#b5452f','#fbeeb4'],ui:'#2b6a48'},
 {sky:['#f7b596','#ffe9cf'],sun:'#fff4e2',far:'#c9705a',far2:'#94506a',haze:'#fbd9bd',case:'#24304f',case2:'#35456d',sp:['#c8502c','#3c5f8e','#f6dc8b','#f6e7d2','#7a92b8'],floor:'#eed9c2',tile:'#dfc1a4',rug:'#3c5f8e',rug2:'#f0a35a',win:['#f0a35a','#3c5f8e','#c8502c','#fff0c0'],ui:'#36598a'},
 {sky:['#f79fae','#ffe0b8'],sun:'#fff5da',far:'#d1688a',far2:'#8c4f86',haze:'#fbd3c4',case:'#26234f',case2:'#3a3570',sp:['#d95f76','#2b3a67','#f2c14e','#fbe9d6','#7d5ba6'],floor:'#f3dbd0',tile:'#e6c0b6',rug:'#7d3f7d',rug2:'#f2c14e',win:['#f2c14e','#d95f76','#5d6fc0','#fff0c8'],ui:'#b8405c'}];
/* pictures are described as paths */
const pc={},P=(g,s,c,o)=>{const p=pc[s]??=new Path2D(s);if(c){g.fillStyle=c;g.fill(p)}if(o){g.strokeStyle=o;g.stroke(p)}};
const line=(g,s,c,w)=>{g.lineWidth=w;g.lineCap='round';g.lineJoin='round';P(g,s,0,c)};
const oval=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),r,0,TAU);g.fill()};
const poly=(g,L,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<L.length;i+=2)i?g.lineTo(L[i],L[i+1]):g.moveTo(L[i],L[i+1]);g.closePath();g.fill()};
const hatch=(g,x,y,w,n,s,c,lw=2,sl=.3)=>{g.strokeStyle=c;g.lineWidth=lw;g.lineCap='round';g.beginPath();for(let k=0;k<n;k++){const u=w*(1-k/n*.6);g.moveTo(x,y+k*s);g.lineTo(x+u,y+k*s-u*sl)}g.stroke()};
/* a picture with a cream edge, so that it stands out from the busy shelves. ox, oy: where the feet are */
const BK=2,cut=(w,h,ox,oy,draw,edge=5,k=BK)=>{const a=mk((w+edge*2)*k,(h+edge*2)*k),g=a.getContext('2d');g.scale(k,k);g.translate(ox+edge,oy+edge);g.lineJoin='round';draw(g);const m=mk(a.width,a.height),q=m.getContext('2d');
 if(edge>0){for(let i=0;i<12;i++)q.drawImage(a,Math.cos(i/12*TAU)*edge*k*.8,Math.sin(i/12*TAU)*edge*k*.8);q.globalCompositeOperation='source-in';q.fillStyle=CREAM;q.fillRect(0,0,m.width,m.height);q.globalCompositeOperation='source-over'}q.drawImage(a,0,0);return {c:m,ox:ox+edge,oy:oy+edge,w:w+edge*2,h:h+edge*2,k}};
const bank={};/* name -> picture, made when first asked for */
const pic=(name,make)=>bank[name]??=make();

/* ---- the pages. 0,0 is between the feet, 100 is the top of the hat ---- */
const FOLK=[{c:'#d9482b',h:'#5a2f22',s:0,t:'pill',b:'#f4b63f'},{c:'#2374ab',h:'#1f1c33',s:1,t:'cap',b:'#fbf0d6'},{c:'#e58a1f',h:'#e8c15a',s:3,t:'pill',b:'#1f7a7a'},{c:'#2f6b4a',h:'#7a3d22',s:0,t:'pill',b:'#dba531',fat:1.22},{c:'#8d4fa8',h:'#1f1c33',s:2,t:'plume',b:'#f3a5b0'},{c:'#d95f76',h:'#c96a2e',s:3,t:'pill',b:'#fbf0d6',tiny:.8},{c:'#2b3a67',h:'#1f1c33',s:4,t:'cap',b:'#5d9ad8'},{c:'#1f8f86',h:'#e07a3a',s:0,t:'plume',b:'#f4b63f'},{c:'#b7aa8c',h:'#efe6d6',s:1,t:'pill',b:'#7d4197'},{c:'#e8b62c',h:'#3d2a50',s:2,t:'cap',b:'#d9482b'},{c:'#4a3069',h:'#b9b4c4',s:0,t:'bun',b:'#f2c14e'}];
const dark=(c,k=.72)=>{const n=parseInt(c.slice(1),16);return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(clamp(v*k,0,255)).toString(16).padStart(2,'0')).join('')},pale=(c,k)=>mix(c,CREAM,k),mix=(a,b,k)=>{const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(lerp(x>>s&255,y>>s&255,k)).toString(16).padStart(2,'0')).join('')};
const limb=(g,x0,y0,x1,y1,x2,y2,w,c)=>{g.lineCap='round';g.lineJoin='round';for(const [k,s] of [[w+5,INK],[w,c]]){g.strokeStyle=s;g.lineWidth=k;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x1,y1,x2,y2);g.stroke()}};
const hatOn=(g,f,back)=>{g.lineWidth=3.5;if(f.t==='pill'){P(g,'M-17,-92 L-14,-108 Q0,-113 14,-108 L17,-92 Q0,-87 -17,-92 Z',f.c,INK);P(g,'M-17,-92 L-16,-98 Q0,-93 16,-98 L17,-92 Q0,-86 -17,-92 Z',f.b);oval(g,0,-109,8,2.4,dark(f.c))}else if(f.t==='cap'){P(g,'M-21,-90 Q-22,-110 0,-111 Q22,-110 21,-90 Q0,-84 -21,-90 Z',f.c,INK);line(g,'M0,-110 Q-9,-100 -9,-88 M0,-110 Q9,-100 9,-88',dark(f.c),2.4);oval(g,0,-111,3.6,2.6,f.b);if(!back)P(g,'M-20,-90 Q0,-80 20,-90 Q14,-79 0,-79 Q-14,-79 -20,-90 Z',f.b,INK)}
 else if(f.t==='plume'){P(g,'M-20,-91 Q-14,-108 2,-107 Q19,-106 20,-91 Q0,-85 -20,-91 Z',f.c,INK);P(g,'M8,-104 Q14,-128 34,-124 Q30,-108 12,-100 Z',f.b,INK);line(g,'M11,-103 Q18,-115 28,-119',INK,1.6)}else{oval(g,0,-108,12,10,INK);oval(g,0,-108,9.5,7.6,f.h);line(g,'M-13,-112 L15,-103',f.b,3)}};
const headBack=(g,f)=>{oval(g,0,-78,22.5,21,INK);oval(g,0,-78,20,18.5,f.h);P(g,'M-9,-62 Q0,-58 9,-62 L7,-55 Q0,-52 -7,-55 Z',SKIN[f.s]);line(g,'M-13,-82 Q-9,-74 -3,-72 M13,-82 Q10,-75 5,-72',pale(f.h,.3),2);oval(g,-21,-76,4,5.5,INK);oval(g,21,-76,4,5.5,INK);oval(g,-21,-76,2.4,3.8,SKIN[f.s]);oval(g,21,-76,2.4,3.8,SKIN[f.s]);hatOn(g,f,true)};
const headFront=(g,f,m='')=>{const sk=SKIN[f.s];oval(g,-21,-76,4.5,6,INK);oval(g,21,-76,4.5,6,INK);oval(g,0,-78,22.5,21,INK);oval(g,0,-77,19.8,18.2,sk);P(g,'M-20,-80 Q-21,-94 0,-94 Q21,-94 20,-80 Q12,-90 0,-88 Q-10,-89 -20,-80 Z',f.h);
 if(m==='x'){line(g,'M-11,-80 L-5,-74 M-5,-80 L-11,-74 M5,-80 L11,-74 M11,-80 L5,-74',INK,2.6);line(g,'M-5,-65 Q0,-69 5,-65',INK,2.6)}else if(m==='joy'){line(g,'M-12,-75 Q-8,-81 -4,-75 M4,-75 Q8,-81 12,-75',INK,2.8);P(g,'M-7,-70 Q0,-58 7,-70 Z',INK);P(g,'M-3.5,-65.5 Q0,-62 3.5,-65.5 Z','#e2653c')}else{oval(g,-8,-76,2.8,4,INK);oval(g,8,-76,2.8,4,INK);oval(g,-7,-77.5,1,1.3,CREAM);oval(g,9,-77.5,1,1.3,CREAM);if(m==='oh'){oval(g,0,-65.5,3.8,5,INK);line(g,'M-13,-84 L-5,-86 M13,-84 L5,-86',INK,2.4)}else line(g,'M-5,-68 Q0,-64 5,-68',INK,2.4)}
 oval(g,-14,-69,3.4,2.2,'rgba(226,90,60,.45)');oval(g,14,-69,3.4,2.2,'rgba(226,90,60,.45)');if(f.t==='bun'){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(-8,-76,6.5,0,TAU);g.moveTo(14.5,-76);g.arc(8,-76,6.5,0,TAU);g.stroke()}hatOn(g,f,false)};
const coatBack=(g,f,sw=0)=>{const w=f.fat||1;g.save();g.scale(w,1);g.lineWidth=3.5;P(g,'M-13,-60 Q-22,-44 -24,-24 Q-12,-17 -2,-21 L0,-30 L2,-21 Q12,-17 24,-24 Q22,-44 13,-60 Q0,-64 -13,-60 Z',f.c,INK);P(g,'M5,-58 Q17,-44 19,-26 Q12,-21 5,-23 Z',dark(f.c,.8));g.restore();line(g,`M-16,-38 Q0,-33 16,-38`,f.b,4);hatch(g,-17*w,-46,9,4,5,pale(f.c,.55),2,-.1);line(g,'M-12,-58 Q0,-53 12,-58',CREAM,4)};
const coatFront=(g,f)=>{const w=f.fat||1;g.save();g.scale(w,1);g.lineWidth=3.5;P(g,'M-13,-60 Q-22,-44 -24,-24 Q0,-16 24,-24 Q22,-44 13,-60 Q0,-64 -13,-60 Z',f.c,INK);P(g,'M6,-58 Q17,-44 19,-26 Q12,-22 6,-21 Z',dark(f.c,.8));g.restore();for(const y of [-50,-41,-32]){oval(g,-5,y,2.2,2.2,f.b);oval(g,5,y,2.2,2.2,f.b)}P(g,'M-10,-61 L0,-52 L10,-61 L6,-64 L-6,-64 Z',CREAM,INK)};
/* seen from behind, running: eight pictures for one stride */
const runner=(who,a,o={})=>g=>{const f=FOLK[who],k=(f.tiny||1);g.save();g.scale(k,k);const s=Math.sin(a),c=Math.cos(a),bob=-Math.abs(c)*6;
 for(const q of s>0?[1,-1]:[-1,1]){const l=Math.max(0,q*s),x=9*q;limb(g,x*.9,-26+bob,x*1.5,-14+bob-l*10,x*(1.1-l*.3),-3-l*27,8.5,dark(f.c,.55));if(l>.3){oval(g,x*.85,-4-l*28,9.5,7.6,INK);oval(g,x*.85,-4-l*28,6.6,5,'#c9793c');line(g,`M${x*.85-4},${-4-l*28} L${x*.85+4},${-4-l*28}`,INK,1.6)}else P(g,`M${x-7},-6 Q${x},-11 ${x+7},-6 L${x+8},1 L${x-8},1 Z`,INK)}
 g.translate(0,bob);g.rotate(s*.05);for(const q of [-1,1]){const u=q*s;limb(g,q*14*(f.fat||1),-54,q*(29+u*2),-48+u*7,q*(25-u*5),-34-u*15,8,f.c);oval(g,q*(25-u*5),-34-u*15,5.6,5.6,INK);oval(g,q*(25-u*5),-34-u*15,3.8,3.8,SKIN[f.s])}
 coatBack(g,f);g.rotate(-s*.04);headBack(g,f);g.restore()};
const leaper=(who,up)=>g=>{const f=FOLK[who],k=f.tiny||1;g.save();g.scale(k,k);for(const q of [-1,1]){limb(g,q*9,-26,q*(up?18:12),-22,q*(up?17:13),up?-8:-2,8,dark(f.c,.55));oval(g,q*(up?18:14),up?-7:0,7.6,6,INK);oval(g,q*(up?18:14),up?-7:0,5,3.6,'#c9793c');const y=up?-76:-66;limb(g,q*14*(f.fat||1),-55,q*31,-56,q*37,y,8,f.c);oval(g,q*37,y,5.6,5.6,INK);oval(g,q*37,y,3.8,3.8,SKIN[f.s])}coatBack(g,f);headBack(g,f);g.restore()};
const slider=who=>g=>{const f=FOLK[who],k=f.tiny||1;g.save();g.scale(k,k);g.translate(0,20);g.rotate(-.13);for(const q of [-1,1]){limb(g,q*8,-28,q*19,-26,q*25,-20,8.5,dark(f.c,.55));limb(g,q*14,-46,q*27,-40,q*33,-27,8,f.c);oval(g,q*33,-26,5.6,5.6,INK);oval(g,q*33,-26,3.8,3.8,SKIN[f.s])}g.save();g.scale(1.1,.74);g.translate(0,-10);coatBack(g,f);g.restore();g.translate(0,15);headBack(g,f);g.restore()};
const rider=who=>g=>{const f=FOLK[who],k=f.tiny||1;g.save();g.scale(k,k);for(const q of [-1,1]){limb(g,q*8,-26,q*13,-14,q*11,-3,8,dark(f.c,.55));P(g,`M${q*11-8},-6 Q${q*11},-11 ${q*11+8},-6 L${q*11+8},1 L${q*11-8},1 Z`,INK)}limb(g,-14,-54,-30,-58,-36,-72,8,f.c);limb(g,14,-54,28,-50,32,-38,8,f.c);oval(g,-36,-73,5.6,5.6,INK);oval(g,-36,-73,3.8,3.8,SKIN[f.s]);oval(g,32,-37,5.6,5.6,INK);oval(g,32,-37,3.8,3.8,SKIN[f.s]);coatBack(g,f);headBack(g,f);g.restore()};
/* sat down on the floor, facing us: waving for help, stamped, or cheering on their feet */
const sitter=(who,n,m='oh')=>g=>{const f=FOLK[who],k=f.tiny||1;g.save();g.scale(k,k);g.translate(0,20);for(const q of [-1,1]){limb(g,q*9,-27,q*20,-34,q*22,-22,9,dark(f.c,.55));oval(g,q*23,-22,8.5,8.5,INK);oval(g,q*23,-22,5.6,5.6,'#c9793c')}coatFront(g,f);if(m==='x'){for(const q of [-1,1]){limb(g,q*14,-54,q*26,-44,q*20,-32,8,f.c);oval(g,q*20,-31,5,5,SKIN[f.s])}}else{const w=n?-94:-86,x=n?38:44;limb(g,14,-54,34,-58,x,w,8,f.c);oval(g,x,w,6,6,INK);oval(g,x,w,4,4,SKIN[f.s]);limb(g,-14,-54,-34,-60,n?-44:-37,n?-84:-92,8,f.c);oval(g,n?-44:-37,n?-84:-92,6,6,INK);oval(g,n?-44:-37,n?-84:-92,4,4,SKIN[f.s])}headFront(g,f,m);
 if(m==='x'){g.save();g.translate(3,-84);g.rotate(-.22);g.globalAlpha=.9;g.strokeStyle='#d9282b';g.lineWidth=2.6;g.strokeRect(-19,-8,38,14);g.fillStyle='#d9282b';g.font='900 10px '+FONT;g.textAlign='center';g.fillText('LATE',0,2.6);g.restore()}g.restore()};
const cheerer=(who,n)=>g=>{const f=FOLK[who],k=f.tiny||1;g.save();g.scale(k,k);g.translate(0,n?-6:0);for(const q of [-1,1]){limb(g,q*8,-26,q*11,-14,q*(n?14:10),-3,8,dark(f.c,.55));P(g,`M${q*10-7},-6 Q${q*10},-11 ${q*10+9},-6 L${q*10+9},1 L${q*10-9},1 Z`,INK);limb(g,q*14,-54,q*32,-62,q*(n?30:36),n?-98:-90,8,f.c);oval(g,q*(n?30:36),n?-98:-90,6,6,INK);oval(g,q*(n?30:36),n?-98:-90,4,4,SKIN[f.s])}coatFront(g,f);headFront(g,f,'joy');g.restore()};
const stander=(who,book)=>g=>{const f=FOLK[who];for(const q of [-1,1]){P(g,`M${q*10-8},-6 Q${q*10},-11 ${q*10+8},-6 L${q*10+8},1 L${q*10-8},1 Z`,INK);P(g,`M${q*8-5},-22 L${q*8+5},-22 L${q*8+5},-6 L${q*8-5},-6 Z`,INK);limb(g,q*14,-54,q*27,-44,q*(book?20:15),book?-40:-34,8,f.c)}coatFront(g,f);headFront(g,f,book?'joy':'');for(const q of [-1,1]){oval(g,q*(book?22:9),book?-40:-33,5.6,5.6,INK);oval(g,q*(book?22:9),book?-40:-33,3.8,3.8,SKIN[f.s])}if(book){P(g,'M0,-52 Q-14,-60 -27,-54 L-27,-30 Q-14,-36 0,-28 Q14,-36 27,-30 L27,-54 Q14,-60 0,-52 Z','#a3392f',INK);line(g,'M0,-50 L0,-30',INK,3)}};
/* riding on somebody's back: seen from behind */
const packed=who=>g=>{const f=FOLK[who],k=(f.tiny||1)*.86;g.save();g.scale(k,k);g.translate(0,22);for(const q of [-1,1]){limb(g,q*10,-28,q*25,-30,q*24,-15,8,dark(f.c,.55));oval(g,q*24,-13,7,6,INK);limb(g,q*13,-52,q*25,-46,q*20,-34,8,f.c)}coatBack(g,f);headBack(g,f);g.restore()};
const W1=130,H1=150,page=(kind,who,n=0)=>pic(kind+who+'_'+n,()=>cut(W1,H1,W1/2,H1-8,kind==='run'?runner(who,n/8*TAU):kind==='up'?leaper(who,1):kind==='fall'?leaper(who,0):kind==='slide'?slider(who):kind==='ride'?rider(who):kind==='sit'?sitter(who,n):kind==='late'?sitter(who,0,'x'):kind==='stand'?stander(who,n):kind==='cheer'?cheerer(who,n):packed(who)));
const face=(who,m='')=>pic('face'+who+m,()=>cut(56,62,28,118,g=>headFront(g,FOLK[who],m),3,2.5));

/* ---- things in the aisle. 100 = one aisle unit ---- */
const FONT='Rockwell,"Rockwell Nova","Roboto Slab","Bookman Old Style",Bookman,"DejaVu Serif",Georgia,serif';
const bookFlat=(g,x,y,w,h,c,q=1)=>{g.fillStyle=INK;g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle=CREAM;q>0?g.fillRect(x+w-w*.12,y+h*.18,w*.12,h*.64):g.fillRect(x,y+h*.18,w*.12,h*.64);g.fillStyle=dark(c,.78);g.fillRect(x,y+h*.72,w*(q>0?.88:1),h*.28);g.fillStyle=CREAM;g.fillRect(x+w*.22,y+h*.3,w*.3,h*.16)};
const stackOf=(g,x,w,n,C,s=1)=>{const R=rng(x*7+w+n*31);let y=0;for(let k=0;k<n;k++){const h=(17+R()*8)*s,u=w*(.82+R()*.2);bookFlat(g,x+(w-u)*R(),y-h,u,h,C[(k+Math.abs(x|0))%4],R()<.5?1:-1);y-=h+3}};
const thing=(k,F=0)=>pic(k+'_'+F,()=>{const C=PAL[F].sp;
 if(k==='pile')return cut(500,120,250,112,g=>{for(const [x,w,n] of [[-236,96,2],[-140,92,3],[-48,96,3],[48,94,2],[142,94,3]])stackOf(g,x,w,n,C)},5,1.4);
 if(k==='stool')return cut(150,150,75,142,g=>{g.lineWidth=5;P(g,'M-44,-86 L-60,0 L-44,0 L-30,-80 Z M44,-86 L60,0 L44,0 L30,-80 Z',C[2],INK);P(g,'M-48,-44 L48,-44 L50,-32 L-50,-32 Z',C[2],INK);P(g,'M-52,-98 L52,-98 L56,-78 L-56,-78 Z',C[0],INK);stackOf(g,-34,66,1,C);g.translate(0,-100);stackOf(g,-36,70,2,[C[1],C[3],C[2],C[0]],.8)});
 if(k==='trolley')return cut(210,200,105,190,g=>{g.lineWidth=6;for(const x of [-70,70]){oval(g,x,-14,16,16,INK);oval(g,x,-14,7,7,CREAM)}P(g,'M-92,-52 L92,-52 L92,-30 L-92,-30 Z',C[1],INK);P(g,'M-92,-84 L92,-84 L92,-76 L-92,-76 Z',C[1],INK);P(g,'M-94,-120 L-80,-120 L-80,-40 L-94,-40 Z M94,-120 L80,-120 L80,-40 L94,-40 Z',C[2],INK);g.save();g.translate(0,-54);for(let i=0,x=-74;i<9;i++){const w=12+i*5%9;g.fillStyle=INK;g.fillRect(x-1,-28,w+2,28);g.fillStyle=C[i%5];g.fillRect(x+1,-26,w-2,26);x+=w+3}g.restore();P(g,'M-98,-124 L98,-124 L98,-108 L-98,-108 Z',C[0],INK);hatch(g,-84,-112,60,1,1,CREAM,3,0)});
 if(k==='ladder')return cut(150,560,75,552,g=>{g.lineWidth=5;P(g,'M-52,0 L-40,-540 L-28,-540 L-38,0 Z M52,0 L40,-540 L28,-540 L38,0 Z',C[2],INK);for(let y=-50;y>-520;y-=58)P(g,`M-44,${y} L44,${y} L44,${y-13} L-44,${y-13} Z`,'#c9793c',INK);for(const x of [-45,45]){oval(g,x,-8,15,15,INK);oval(g,x,-8,6,6,CREAM)}},6,1);
 if(k==='bait')return cut(100,110,50,100,g=>{g.lineWidth=4;oval(g,0,-8,44,13,INK);oval(g,0,-10,40,10,CREAM);P(g,'M-24,-40 L-18,-12 Q0,-6 18,-12 L24,-40 Z','#e8a23c',INK);line(g,'M-12,-36 L-9,-14 M0,-35 L0,-12 M12,-36 L9,-14',INK,2.5);P(g,'M-28,-40 Q-30,-58 -12,-58 Q-8,-76 6,-70 Q22,-70 20,-56 Q32,-52 28,-40 Q0,-32 -28,-40 Z','#f08aa0',INK);oval(g,3,-74,8,8,INK);oval(g,3,-74,5.6,5.6,'#d9282b');line(g,'M-9,-49 L-7,-47 M9,-60 L11,-58 M14,-48 L16,-50',CREAM,3.4)});
 if(k==='penny')return cut(60,60,30,30,g=>{oval(g,0,0,26,26,INK);oval(g,0,0,22,22,'#f4b63f');oval(g,2,2,15,15,'#d98a1f');g.fillStyle=CREAM;g.font='900 24px '+FONT;g.textAlign='center';g.fillText('1',0,8)},3,1.4);
 return null});
const tilePic=ch=>pic('tile'+ch,()=>cut(100,112,50,106,g=>{g.lineWidth=5;P(g,'M-42,-90 L34,-98 L42,-14 L-34,-4 Z','#d98a1f',INK);P(g,'M-42,-98 L38,-98 L38,-16 L-42,-16 Z',CREAM,INK);g.fillStyle='#d9282b';g.font='900 74px '+FONT;g.textAlign='center';g.fillText(ch,-2,-31)}));

/* ---- the wild books. n: which picture of the movement; back: going away from us ---- */
const eye=(g,x,y,r,a=0,lid=.35,c=CREAM)=>{oval(g,x,y,r+3,r+3,INK);oval(g,x,y,r,r,c);oval(g,x+a*r*.4,y+r*.15,r*.46,r*.5,INK);if(lid){g.save();g.beginPath();g.arc(x,y,r+2.5,0,TAU);g.clip();g.fillStyle=INK;g.translate(x,y);g.rotate((x<0?1:-1)*.42);g.fillRect(-r*1.8,-r*1.9,r*3.6,r*(.9+lid*2));g.restore()}};
const teeth=(g,x,y,w,n,h,d=1,c=CREAM)=>{g.fillStyle=c;g.beginPath();for(let k=0;k<n;k++){const a=x+w*k/n,b=x+w*(k+1)/n;g.moveTo(a,y);g.lineTo((a+b)/2,y+h*d);g.lineTo(b,y)}g.fill()};
const foot=(g,x,y,c)=>{g.lineWidth=4;P(g,`M${x-15},${y} Q${x-15},${y-14} ${x},${y-14} Q${x+15},${y-14} ${x+15},${y} Z`,c,INK)};
const BEAST={
 /* a paperback in the air */
 bird:[150,120,75,70,(g,n,b,F)=>{const u=[-34,-12,16,-6][n],C=PAL[F].sp[[0,1,4][b%3]];g.lineWidth=4.5;for(const q of [-1,1]){g.save();g.scale(q,1);P(g,`M0,6 L64,${u} L62,${u+34} L0,40 Z`,C,INK);P(g,`M2,2 L58,${u-2} L57,${u+24} L2,30 Z`,CREAM,INK);line(g,`M10,10 L48,${u+8} M10,18 L48,${u+15}`,INK,2);g.restore()}oval(g,0,16,13,20,INK);oval(g,0,16,9.5,16,C);if(b<3){eye(g,-9,6,7,.4,.3);eye(g,9,6,7,-.4,.3);P(g,'M-6,18 L6,18 L0,33 Z','#f4b63f',INK)}}],
 popup:[190,60,95,52,(g,n)=>{g.lineWidth=5;P(g,'M-80,-4 L-72,-34 L72,-34 L80,-4 Z','#d9282b',INK);P(g,'M-76,-10 L-71,-26 L71,-26 L76,-10 Z',CREAM,INK);P(g,'M-80,-34 L-70,-44 L70,-44 L80,-34 Z','#d9282b',INK);if(n){eye(g,-26,-19,8,0,.2);eye(g,26,-19,8,0,.2)}}],
 popped:[230,250,115,240,(g,n)=>{g.lineWidth=5;P(g,'M-100,0 L-90,-26 L0,-14 L90,-26 L100,0 L0,10 Z','#d9282b',INK);P(g,'M-92,-8 L-84,-32 L0,-18 L84,-32 L92,-8 L0,4 Z',CREAM,INK);let y=-16;for(let k=0;k<4;k++){P(g,`M-30,${y} L30,${y-12} L34,${y-24} L-26,${y-13} Z M30,${y-12} L-30,${y-28} L-26,${y-38} L34,${y-24} Z`,k%2?'#1f8f86':'#2fb0a4',INK);y-=26}
  P(g,'M-58,-128 Q-62,-196 0,-204 Q62,-196 58,-128 L84,-116 L-84,-116 Z','#2fb0a4',INK);P(g,'M-78,-116 L78,-116 L58,-84 Q0,-70 -58,-84 Z','#b3202c',INK);teeth(g,-72,-114,144,8,18);teeth(g,-54,-86,108,6,16,-1);eye(g,-28,-168,17,.5,.3);eye(g,28,-168,17,-.5,.3);hatch(g,-14,-186,26,3,7,CREAM,3,.1);P(g,'M-20,-204 L-30,-230 L-6,-214 L2,-236 L12,-213 L34,-226 L22,-203 Z','#f4b63f',INK)}],
 dict:[260,280,130,270,(g,n,b)=>{const s=n?6:-6;foot(g,-46,n?-8:0,'#7a2a22');foot(g,46,n?0:-8,'#7a2a22');g.translate(0,-Math.abs(s)*.6);g.rotate(s*.006);g.lineWidth=6;P(g,'M-96,-10 L-104,-226 L-84,-248 L96,-248 L104,-226 L98,-10 Z','#8d2f28',INK);P(g,'M82,-240 L100,-226 L95,-16 L82,-16 Z','#5f1c1c');for(let k=0;k<7;k++){const y=-220+k*29;P(g,`M-100,${y} Q-78,${y+4} -80,${y+13} Q-78,${y+22} -99,${y+24} Z`,CREAM,INK)}
  if(b){P(g,'M-54,-206 L66,-206 L66,-150 L-54,-150 Z','#f4b63f',INK);g.fillStyle=INK;g.font='900 40px '+FONT;g.textAlign='center';g.fillText('A-Z',6,-164);hatch(g,-50,-110,110,4,20,'#c0564a',4,0)}else{P(g,'M-62,-104 L76,-104 L66,-46 Q6,-24 -52,-46 Z',INK);teeth(g,-58,-103,130,6,24);teeth(g,-48,-46,110,5,20,-1);eye(g,-28,-158,24,.4,.42);eye(g,44,-158,24,-.4,.42);P(g,'M-60,-198 L4,-176 L8,-190 L-54,-214 Z M78,-198 L12,-176 L8,-190 L72,-214 Z',INK)}}],
 atlas:[520,400,260,390,(g,n,b,F)=>{const C=PAL[F].sp,s=n?8:-8;for(const q of [-1,1]){g.lineWidth=5;limb(g,q*196,-130,q*(208+s*.5),-70,q*200+s*q,-10,18,C[0]);foot(g,q*204+s*q,0,C[0])}g.lineWidth=7;P(g,'M-250,-150 L-240,-372 Q-120,-392 0,-360 Q120,-392 240,-372 L250,-150 Q120,-172 0,-136 Q-120,-172 -250,-150 Z',C[0],INK);if(b){hatch(g,-200,-190,170,6,26,pale(C[0],.4),4,0);hatch(g,40,-190,170,6,26,pale(C[0],.4),4,0);line(g,'M0,-358 L0,-138',INK,8);return}
  P(g,'M-236,-162 L-228,-360 Q-120,-378 -4,-348 L-4,-148 Q-120,-180 -236,-162 Z','#bfe3e0',INK);P(g,'M236,-162 L228,-360 Q120,-378 4,-348 L4,-148 Q120,-180 236,-162 Z','#bfe3e0',INK);P(g,'M-214,-330 Q-170,-352 -150,-320 Q-120,-318 -128,-280 Q-160,-262 -158,-230 Q-180,-190 -196,-232 Q-222,-280 -214,-330 Z M-96,-222 Q-60,-240 -44,-214 Q-40,-180 -80,-184 Z','#7fae5a',INK);P(g,'M40,-330 Q110,-356 190,-336 Q222,-300 186,-276 Q160,-240 130,-262 Q100,-220 78,-252 Q36,-280 40,-330 Z M160,-222 Q196,-232 204,-204 Q186,-184 162,-196 Z','#e8b04a',INK);
  eye(g,-104,-282,28,.5,.3);eye(g,104,-282,28,-.5,.3);P(g,'M-120,-206 Q0,-236 120,-206 Q90,-160 4,-150 Q-90,-160 -120,-206 Z',INK);teeth(g,-108,-208,216,9,20);line(g,'M0,-348 L0,-222',INK,5)}],
 cook:[230,260,115,250,(g,n,b)=>{const s=n?7:-7;foot(g,-34,n?-10:0,'#c9793c');foot(g,34,n?0:-10,'#c9793c');g.rotate(s*.008);g.lineWidth=5.5;P(g,'M-72,-12 L-78,-176 L70,-184 L78,-14 Z','#e8a23c',INK);P(g,'M62,-182 L72,-180 L76,-16 L64,-14 Z',CREAM,INK);P(g,'M-52,-120 L50,-124 L54,-26 L-50,-24 Z',CREAM,INK);oval(g,-20,-70,13,10,'#d9482b');oval(g,22,-50,9,7,'#8a5a3c');oval(g,14,-94,6,5,'#7fae5a');limb(g,72,-110,104,-130,92,-176+s*2,9,'#e8a23c');line(g,`M92,${-180+s*2} L100,-226 M92,${-180+s*2} Q74,-214 96,-232 Q116,-214 92,${-180+s*2}`,INK,4);
  P(g,'M-58,-172 Q-86,-206 -50,-222 Q-36,-250 -2,-240 Q34,-252 46,-222 Q78,-208 52,-176 Z',CREAM,INK);line(g,'M-26,-184 L-30,-214 M2,-186 L2,-222 M28,-186 L30,-212',INK,3);if(!b){eye(g,-26,-146,15,.3,.3);eye(g,22,-148,15,-.3,.3);P(g,'M-36,-124 Q0,-100 34,-126 Q20,-92 0,-94 Q-24,-94 -36,-124 Z',INK);teeth(g,-28,-119,54,5,10)}else{line(g,'M-60,-126 Q0,-114 58,-130',INK,5);P(g,'M-12,-124 L-34,-140 L-34,-108 Z M12,-124 L34,-140 L34,-108 Z','#d9482b',INK);eye(g,-54,-156,12,-1,.25)}}],
 mag:[260,110,130,96,(g,n)=>{const s=n?6:-6;g.lineWidth=5;P(g,`M-118,${-8+s} Q-60,-42 0,-26 Q60,-42 118,${-8-s} L84,-64 Q30,-76 0,-62 Q-30,-76 -84,-64 Z`,'#ee5f8f',INK);P(g,'M-70,-60 Q-30,-72 0,-60 L0,-32 Q-40,-44 -84,-30 Z','#ffd34d');P(g,'M10,-60 Q40,-70 72,-60 L84,-30 Q40,-44 10,-32 Z','#4bb7c9');eye(g,-30,-66,14,.3,.2);eye(g,30,-66,14,-.3,.2);P(g,'M-34,-34 Q0,-50 34,-34 Q0,-10 -34,-34 Z',INK);teeth(g,-28,-38,56,6,10);hatch(g,-96,-18,24,2,8,CREAM,3,.1);g.fillStyle=INK;for(let k=0;k<6;k++)g.fillRect(62+k*4,-30,k%2?1.4:2.6,12)}],
 verse:[190,300,95,290,(g,n)=>{const s=n?.05:-.05;g.rotate(s-.03);g.lineWidth=5.5;P(g,'M-56,0 L-60,-210 L54,-216 L60,-4 Z','#d65f86',INK);P(g,'M48,-214 L58,-208 L62,-8 L50,-6 Z',CREAM,INK);P(g,'M-4,-60 Q-46,-92 -28,-112 Q-10,-122 -4,-100 Q4,-122 22,-112 Q38,-92 -4,-60 Z','#8a1f45',INK);line(g,'M-38,-164 Q-26,-154 -14,-164 M8,-166 Q20,-156 32,-166',INK,5);line(g,'M-40,-160 L-46,-154 M34,-162 L40,-156',INK,3);oval(g,-3,-136,n?11:7,n?13:8,INK);oval(g,-3,-131,n?6:3,n?5:3,'#f3a5b0');P(g,'M-44,-212 Q-30,-250 -4,-224 Q24,-254 40,-216 Z','#7fae5a',INK);oval(g,-26,-226,9,9,'#f4b63f');oval(g,20,-230,10,10,'#f3a5b0');oval(g,-2,-222,8,8,CREAM)}],
 law:[240,280,120,270,(g,n,b)=>{foot(g,-40,n===1?-10:0,'#33204d');foot(g,40,n===2?-10:0,'#33204d');g.rotate(n===1?.04:n===2?-.04:0);g.lineWidth=6;P(g,'M-82,-10 L-88,-206 L86,-210 L90,-10 Z','#3a2f6b',INK);P(g,'M76,-208 L88,-200 L90,-14 L78,-12 Z',CREAM,INK);P(g,'M-62,-60 L62,-60 L62,-34 L-62,-34 Z','#f4b63f',INK);g.fillStyle=INK;g.font='900 24px '+FONT;g.textAlign='center';g.fillText('LAW',0,-39);
  for(const q of [-1,1])for(let k=0;k<4;k++){oval(g,q*(80-k),-196+k*27,22,16,INK);oval(g,q*(80-k),-196+k*27,18,12,'#efe6d6');line(g,`M${q*80-10},${-196+k*27} Q${q*80},${-204+k*27} ${q*80+10},${-196+k*27}`,INK,2.4)}P(g,'M-86,-196 Q-70,-252 0,-254 Q70,-252 86,-196 Q40,-222 0,-216 Q-40,-222 -86,-196 Z','#efe6d6',INK);line(g,'M-50,-222 Q-40,-240 -20,-232 M0,-220 Q10,-240 28,-232',INK,3);
  if(b)hatch(g,-50,-100,100,4,18,'#6a5cab',4,0);else if(n===0){line(g,'M-44,-160 Q-28,-148 -12,-160 M12,-160 Q28,-148 44,-160',CREAM,6);oval(g,0,-108,12,9,INK)}else{eye(g,-28,-160,20,.3,.4);eye(g,28,-160,20,-.3,.4);P(g,'M-44,-124 Q0,-142 44,-124 L36,-84 Q0,-72 -36,-84 Z',INK);teeth(g,-38,-126,76,5,18);teeth(g,-32,-82,64,4,12,-1)}}],
 phone:[210,190,105,180,(g,n)=>{g.lineWidth=5.5;foot(g,-40,0,'#8a5a3c');foot(g,40,0,'#8a5a3c');g.translate(n===1?4:n===2?-4:0,n?-6:0);P(g,'M-82,-8 L-86,-96 L82,-100 L86,-8 Z','#f4c93f',INK);P(g,'M-82,-14 L-84,-40 L84,-42 L85,-14 Z',CREAM,INK);hatch(g,-74,-20,150,3,-7,INK,2,0);if(n===3){line(g,'M-36,-72 L-20,-60 M-20,-72 L-36,-60 M20,-72 L36,-60 M36,-72 L20,-60',INK,5)}else{eye(g,-28,-70,15,0,n?.1:.3);eye(g,28,-70,15,0,n?.1:.3)}
  P(g,'M-52,-100 Q-50,-126 0,-128 Q50,-126 52,-100 Z','#d9282b',INK);g.save();g.translate(0,n===1||n===2?-18:0);g.rotate(n===1?.14:n===2?-.14:0);P(g,'M-84,-124 Q-86,-150 0,-152 Q86,-150 84,-124 L50,-122 Q50,-134 0,-134 Q-50,-134 -50,-122 Z','#b3202c',INK);g.restore()}],
 set:[150,190,75,180,(g,n)=>{const C=['#2f6b4a','#b5452f','#2b3a67'][n%3];for(const q of [-1,1]){oval(g,q*42,-14,16,16,INK);oval(g,q*42,-14,7,7,'#f4b63f')}g.lineWidth=5.5;P(g,'M-62,-20 L-62,-132 L62,-132 L62,-20 Z',C,INK);P(g,'M-62,-132 L-48,-150 L74,-150 L62,-132 Z',CREAM,INK);P(g,'M-62,-108 L62,-108 L62,-96 L-62,-96 Z M-62,-42 L62,-42 L62,-32 L-62,-32 Z','#f4b63f');g.fillStyle=CREAM;g.font='900 42px '+FONT;g.textAlign='center';g.fillText(['I','II','III','IV','V','VI'][n],0,-55);if(n===0){eye(g,-26,-116,15,0,.3);eye(g,26,-116,15,0,.3)}}],
 thrill:[210,320,105,310,(g,n)=>{g.lineWidth=6;P(g,'M-64,0 L-70,-206 L66,-210 L70,0 Z','#23223f',INK);P(g,'M-70,-206 L-64,0 L-86,0 Q-96,-120 -70,-206 Z M66,-210 L70,0 L90,0 Q98,-120 66,-210 Z','#3d3b66',INK);P(g,'M-70,-206 L-30,-150 L-54,-120 Z M66,-210 L30,-152 L54,-120 Z','#55528a',INK);P(g,'M-104,-216 Q0,-250 104,-216 Q0,-196 -104,-216 Z',INK);P(g,'M-62,-222 Q-56,-292 0,-280 Q56,-292 62,-222 Q0,-240 -62,-222 Z','#3d3b66',INK);line(g,'M-60,-230 Q0,-246 60,-230','#d9282b',7);if(n){eye(g,-22,-182,16,.2,.1,'#ffe27a');eye(g,22,-182,16,-.2,.1,'#ffe27a');P(g,'M-30,-146 Q0,-158 30,-146 Q0,-122 -30,-146 Z','#d9282b',INK);teeth(g,-24,-149,48,5,9)}else{line(g,'M-34,-182 L-12,-182 M12,-182 L34,-182','#8d8ac0',5)}line(g,'M0,-110 L0,-30','#55528a',4);for(const y of [-94,-68,-42])oval(g,10,y,4,4,'#f4b63f')}],
 wolf:[240,280,120,270,(g,n)=>{g.lineWidth=5.5;P(g,'M-104,0 L-94,-40 L0,-20 L94,-40 L104,0 L0,14 Z','#7d4197',INK);P(g,'M-94,-10 L-86,-48 L0,-26 L86,-48 L94,-10 L0,6 Z',CREAM,INK);P(g,'M-54,-30 Q-62,-110 -40,-140 L40,-140 Q62,-110 54,-30 Q0,-14 -54,-30 Z','#8a8399',INK);P(g,'M-52,-126 L-66,-204 L-28,-176 Q0,-186 28,-176 L66,-204 L52,-126 Q40,-84 0,-76 Q-40,-84 -52,-126 Z','#a59db3',INK);P(g,'M-22,-116 Q0,-128 22,-116 L14,-78 Q0,-66 -14,-78 Z',CREAM,INK);oval(g,0,-114,10,7,INK);eye(g,-24,-142,11,.4,.3,'#ffe27a');eye(g,24,-142,11,-.4,.3,'#ffe27a');P(g,'M-70,-170 Q-72,-238 0,-240 Q72,-238 70,-170 Q40,-206 0,-200 Q-40,-206 -70,-170 Z','#f3a5b0',INK);line(g,'M-62,-178 Q0,-226 62,-178',CREAM,5);teeth(g,-18,-82,36,4,10)}],
 /* the big ones */
 boss0:[330,370,165,358,(g,n,b)=>{const s=n?8:-8;foot(g,-60,n?-12:0,'#8a1f20');foot(g,60,n?0:-12,'#8a1f20');g.rotate(s*.006);g.lineWidth=8;P(g,'M-126,-14 L-134,-318 L122,-330 L132,-16 Z','#d9282b',INK);P(g,'M112,-326 L126,-316 L132,-20 L116,-18 Z',CREAM,INK);if(b){hatch(g,-96,-240,190,7,24,'#f0705c',5,0);P(g,'M-60,-300 L60,-304 L60,-262 L-60,-260 Z','#f4b63f',INK);return}P(g,'M-104,-306 L96,-314 L98,-262 L-104,-256 Z','#f4b63f',INK);g.fillStyle=INK;g.font='900 34px '+FONT;g.textAlign='center';g.save();g.rotate(-.04);g.fillText('No. 1 !!',8,-272);g.restore();eye(g,-48,-206,32,.4,.36);eye(g,48,-210,32,-.4,.36);P(g,'M-94,-150 Q0,-180 96,-154 L82,-66 Q0,-34 -80,-64 Z',INK);teeth(g,-86,-153,172,7,32);teeth(g,-74,-62,148,6,28,-1);P(g,'M-30,-62 Q4,-92 34,-62 Q4,-46 -30,-62 Z','#e2653c')}],
 boss3:[340,400,170,388,(g,n,b)=>{BEAST.dict[4]&&0;foot(g,-64,n===1?-12:0,'#1d3a2c');foot(g,64,n===2?-12:0,'#1d3a2c');g.lineWidth=8;P(g,'M-136,-14 L-146,-306 L-118,-334 L130,-334 L144,-306 L138,-14 Z','#23543f',INK);for(let k=0;k<8;k++){const y=-300+k*34;P(g,`M-142,${y} Q-112,${y+4} -114,${y+15} Q-112,${y+26} -140,${y+29} Z`,CREAM,INK)}P(g,'M-60,-334 Q-20,-392 60,-372 Q112,-350 96,-302 Q86,-330 70,-330 Z','#dba531',INK);oval(g,96,-296,16,16,INK);oval(g,96,-296,12,12,CREAM);if(b){hatch(g,-70,-250,170,7,26,'#4a8a66',5,0);return}if(n===0){line(g,'M-74,-214 Q-44,-194 -14,-214 M34,-214 Q64,-194 94,-214',CREAM,9);oval(g,10,-120,22,16,INK)}else{eye(g,-44,-212,34,.4,.42);eye(g,64,-212,34,-.4,.42);P(g,'M-92,-140 L112,-140 L96,-58 Q10,-24 -78,-58 Z',INK);teeth(g,-86,-138,190,7,34);teeth(g,-70,-56,160,6,28,-1)}}],
 boss2:[320,330,160,318,(g,n)=>{const s=n?7:-7;g.lineWidth=7;P(g,'M-150,-40 Q-160,-110 -120,-110 L120,-110 Q160,-110 150,-40 Q150,0 120,-4 L-120,-4 Q-150,0 -150,-40 Z','#f0dcae',INK);oval(g,-138,-58,20,46,INK);oval(g,-138,-58,14,38,'#d9b877');oval(g,138,-58,20,46,INK);oval(g,138,-58,14,38,'#d9b877');P(g,`M-110,-100 L-118,-262 Q0,${-300+s} 118,-262 L110,-100 Q0,-80 -110,-100 Z`,'#fbf0d6',INK);P(g,'M-118,-262 Q-138,-300 -100,-300 Q0,-326 100,-300 Q138,-300 118,-262 Q0,-296 -118,-262 Z','#d9b877',INK);eye(g,-46,-208,28,.3,.3);eye(g,46,-208,28,-.3,.3);P(g,'M-76,-158 Q0,-184 76,-158 Q60,-104 0,-98 Q-60,-104 -76,-158 Z',INK);teeth(g,-66,-162,132,7,24);P(g,'M-20,-102 Q0,-122 20,-102 L16,-60 L0,-74 L-16,-60 Z','#d65f86',INK)}],
 roll:[210,130,105,118,(g,n)=>{g.lineWidth=6;P(g,'M-88,-34 Q-92,-98 0,-100 Q92,-98 88,-34 Q86,-2 0,0 Q-86,-2 -88,-34 Z',n?'#fbf0d6':'#f0dcae',INK);line(g,'M-58,-74 L52,-76 M-64,-54 L58,-56 M-60,-34 L40,-35','#8d4fa8',5)}],
 boss4:[300,420,150,408,(g,n)=>{g.lineWidth=8;P(g,'M-92,0 L-100,-282 L96,-288 L100,0 Z','#2b2a52',INK);P(g,'M-100,-282 L-92,0 L-126,0 Q-142,-160 -100,-282 Z M96,-288 L100,0 L132,0 Q144,-160 96,-288 Z','#4a4880',INK);P(g,'M-146,-296 Q0,-344 146,-296 Q0,-266 -146,-296 Z',INK);P(g,'M-88,-306 Q-80,-400 0,-384 Q80,-400 88,-306 Q0,-330 -88,-306 Z','#4a4880',INK);line(g,'M-84,-316 Q0,-338 84,-316','#d9282b',10);P(g,'M-70,-250 Q0,-276 70,-250 Q74,-206 34,-208 Q0,-226 -34,-208 Q-74,-206 -70,-250 Z','#d9282b',INK);if(n){eye(g,-34,-234,17,.2,0,'#ffe27a');eye(g,34,-234,17,-.2,0,'#ffe27a')}else line(g,'M-46,-234 L-22,-234 M22,-234 L46,-234',CREAM,6);P(g,'M0,-184 Q-30,-204 -60,-176 Q-34,-168 0,-172 Q34,-168 60,-176 Q30,-204 0,-184 Z',INK);if(n){P(g,'M-30,-158 Q0,-170 30,-158 Q0,-128 -30,-158 Z',INK);teeth(g,-24,-161,48,5,12)}g.fillStyle='#f4b63f';g.font='900 90px '+FONT;g.textAlign='center';g.fillText('?',0,-40)}],
 boss5:[380,470,190,458,(g,n,b)=>{const s=n?8:-8;foot(g,-72,n?-14:0,'#5a2f22');foot(g,72,n?0:-14,'#5a2f22');g.rotate(s*.005);g.lineWidth=9;P(g,'M-142,-16 L-152,-396 L140,-410 L152,-18 Z','#a3392f',INK);P(g,'M126,-406 L144,-394 L152,-24 L132,-20 Z','#e9d5a4',INK);P(g,'M-152,-396 L-146,-330 Q-118,-352 -96,-398 Z M152,-18 L148,-86 Q112,-70 100,-17 Z','#f2c14e',INK);P(g,'M-148,-200 Q-120,-214 -118,-176 Q-96,-150 -124,-120 Q-116,-80 -144,-70 Z','#6f8f4a',INK);oval(g,-128,-150,5,5,'#a9c26a');oval(g,-132,-104,4,4,'#a9c26a');if(b===1){hatch(g,-90,-300,190,8,28,'#c9685a',5,0);return}P(g,'M-70,-378 L84,-386 L86,-330 L-68,-324 Z','#f7e6c4',INK);g.fillStyle='#a3392f';g.font='900 21px '+FONT;g.textAlign='center';g.save();g.rotate(-.04);g.fillText('DAY ONE',20,-346);g.restore();
  if(b===2){line(g,'M-74,-250 Q-48,-228 -22,-250 M26,-252 Q52,-230 78,-252',INK,9);line(g,'M-30,-168 Q4,-140 38,-168',INK,9)}else{eye(g,-48,-252,36,.3,.05);eye(g,54,-256,36,-.3,.05);line(g,'M-100,-300 L-24,-316 M108,-306 L30,-318',INK,11);P(g,'M-96,-176 Q4,-206 104,-180 L88,-84 Q4,-54 -80,-82 Z',INK);teeth(g,-88,-179,182,7,30);P(g,'M-28,-84 L34,-86 L38,6 L4,-10 L-26,8 Z','#fbf0d6',INK);line(g,'M-14,-62 L22,-63 M-14,-46 L24,-47 M-13,-30 L24,-31','#d9282b',4)}}]};
const beast=(k,n=0,b=0,F=0)=>pic('b'+k+n+'_'+(+b)+(k==='bird'||k==='atlas'?'_'+F:''),()=>{const [w,h,x,y,f]=BEAST[k];return cut(w,h,x,y,g=>f(g,n,b,F),7,w>300?1.3:1.7)});
/* what a wild book looks like on a sign or a card */
const portrait=k=>k==='flock'?beast('bird',1,0,0):k==='popup'?beast('popped'):k==='tale'?beast('wolf'):k==='boss1'?beast('atlas',0,0,1):k==='law'?beast('law',1):k==='thrill'?beast('thrill',1):k==='phone'?beast('phone',1):k==='boss3'?beast('boss3',1):k==='boss4'?beast('boss4',1):beast(k);

/* ---------- the library itself: walls by casting one ray for each upright strip, the rest as cut shapes in between ---------- */
const WH=5.7,EYE=2.75,BACK=4.4;
let W=390,H=844,ST=0,SB=0,DPR=2,cv,g2,calm=false,V={},look=-1,walls=null,pano=null,cw=2;
/* one stretch of shelf, or a wall with a window, printed once for near, middle and far */
const shelfTex=(F,kind,shade)=>{const C=PAL[F],w=512,h=640,c=mk(w,h),g=c.getContext('2d'),R=rng(F*97+kind*13+5);const s=shade?.84:1,col=a=>s<1?dark(a,s):a;
 if(kind===8){/* the outer wall: a tall coloured window with the sun behind it */g.fillStyle=col(C.case2);g.fillRect(0,0,w,h);g.fillStyle=col(C.case);for(let y=0;y<h;y+=40)for(let x=(y/40%2)*48;x<w;x+=96)g.fillRect(x,y,3,40),g.fillRect(x-96,y,96,3);
  for(const X of [36,284]){const a=192;g.save();g.beginPath();g.moveTo(X,h*.8);g.lineTo(X,190);g.arc(X+a/2,190,a/2,PI,0);g.lineTo(X+a,h*.8);g.closePath();g.fillStyle=INK;g.fill();g.clip();const P2=C.win;for(let y=80,k=0;y<h*.8;y+=52)for(let x=X+8,i=0;x<X+a-8;x+=45,i++,k++){g.fillStyle=P2[(k*7+i*3+(y/52|0))%4];g.fillRect(x,y,40,47);g.fillStyle='rgba(255,255,255,.28)';if((k+i)%3===0){g.beginPath();g.moveTo(x,y+30);g.lineTo(x+26,y);g.lineTo(x+36,y);g.lineTo(x,y+42);g.fill()}}g.restore();g.lineWidth=9;g.strokeStyle=INK;g.beginPath();g.moveTo(X,h*.8);g.lineTo(X,190);g.arc(X+a/2,190,a/2,PI,0);g.lineTo(X+a,h*.8);g.closePath();g.stroke();g.lineWidth=3;g.strokeStyle=CREAM;g.stroke()}
  g.fillStyle=INK;g.fillRect(0,h*.82,w,12);g.fillStyle=col(C.sp[0]);g.fillRect(0,h*.84,w,h*.16);g.fillStyle=INK;for(let x=0;x<w;x+=64)g.fillRect(x,h*.84,4,h*.16);g.fillRect(0,h-10,w,10);return c}
 if(kind===7){/* a walled-up aisle: little drawers for cards */g.fillStyle=col('#8a4b2a');g.fillRect(0,0,w,h);for(let y=26,k=0;y<h-30;y+=66)for(let x=14;x<w-20;x+=100,k++){g.fillStyle=INK;g.fillRect(x-4,y-4,94,60);g.fillStyle=col(k%3?'#c47a42':'#b56a36');g.fillRect(x,y,86,52);g.fillStyle=CREAM;g.fillRect(x+22,y+9,42,15);g.fillStyle=INK;g.fillRect(x+28,y+15,26,3);g.beginPath();g.arc(x+43,y+37,6,0,TAU);g.fill();g.fillStyle=col('#dc9860');g.fillRect(x+3,y+3,80,3)}g.fillStyle=INK;g.fillRect(0,0,w,12);g.fillRect(0,h-14,w,14);return c}
 g.fillStyle=col(C.case);g.fillRect(0,0,w,h);const rows=5,rh=(h-30)/rows;for(let r=0;r<rows;r++){const y0=16+r*rh,yb=y0+rh-13;for(const [xa,xb] of [[14,250],[264,500]]){g.fillStyle=col(dark(C.case,.7));g.fillRect(xa,y0,xb-xa,rh-13);let x=xa+2;while(x<xb-10){const t=R();if(t<.07){x+=10+R()*22;continue}if(t<.12&&xb-x>74){/* a few lying down */let y=yb;for(let q=0;q<3;q++){const bh=12+R()*6;y-=bh;g.fillStyle=col(C.sp[R()*5|0]);g.fillRect(x+R()*8,y,60,bh-2)}x+=74;continue}
    const bw=Math.min(xb-x-2,11+R()*19),bh=(rh-22)*(.66+R()*.34),c2=col(C.sp[[0,1,2,0,1,4,3][R()*7|0]]),lean=t<.18;g.save();if(lean){g.translate(x+bw,yb);g.rotate(-.13);g.translate(-x-bw,-yb)}g.fillStyle=c2;g.fillRect(x,yb-bh,bw-2.5,bh);g.fillStyle='rgba(31,28,51,.3)';g.fillRect(x+bw*.62,yb-bh,bw*.38-2.5,bh);g.fillStyle=R()<.5?CREAM:col(C.sp[2]);if(R()<.75)g.fillRect(x+2,yb-bh+bh*.16,bw-6.5,3.5);if(R()<.6)g.fillRect(x+2,yb-bh*.2,bw-6.5,3.5);if(bw>19&&R()<.6)g.fillRect(x+bw*.3,yb-bh*.7,bw*.28,bh*.34);g.restore();x+=bw}}
   g.fillStyle=col(C.case2);g.fillRect(0,yb,w,13);g.fillStyle=col(mix(C.case2,C.sp[2],.4));g.fillRect(0,yb,w,3)}
 g.fillStyle=col(C.case2);g.fillRect(0,0,14,h);g.fillRect(250,0,14,h);g.fillRect(500,0,12,h);g.fillStyle=col(mix(C.case2,C.sp[2],.35));g.fillRect(11,16,2.5,h);g.fillRect(261,16,2.5,h);g.fillStyle=INK;g.fillRect(0,0,w,5);g.fillStyle=col(C.sp[2]);g.fillRect(0,5,w,6);g.fillStyle=INK;g.fillRect(0,h-12,w,12);
 if(kind===2){g.fillStyle=CREAM;g.fillRect(120,h*.40,270,66);g.lineWidth=6;g.strokeStyle=INK;g.strokeRect(120,h*.40,270,66);g.fillStyle=C.ui;g.font='900 44px '+FONT;g.textAlign='center';g.fillText(['A – C','D – G','H – L','M – P','Q – S','T – Z'][F],255,h*.40+49)}return c};
const HAZE=[0,.2,.42,.62],HD=[11,22,38];
const setFloor=F=>{if(look===F)return;look=F;for(const k in bank)if(!k.startsWith('face'))delete bank[k];/* pictures of the last floor are let go */walls=[];for(const kind of [0,1,2,7,8])for(const sh of [0,1]){const c=shelfTex(F,kind,sh);(walls[kind]??=[])[sh]=HAZE.map((a,k)=>{if(!a)return c;const q=mk(256,320),g=q.getContext('2d');g.drawImage(c,0,0,256,320);g.globalAlpha=a;g.fillStyle=PAL[F].haze;g.fillRect(0,0,256,320);return q})}pano=panorama(F)};
/* far away, over the tops of the shelves: more library than there can be */
const PW=2800,PH=520;const panorama=F=>{const C=PAL[F],c=mk(PW,PH),g=c.getContext('2d'),R=rng(F*31+7);const q=g.createLinearGradient(0,0,0,PH);q.addColorStop(0,C.sky[0]);q.addColorStop(1,C.sky[1]);g.fillStyle=q;g.fillRect(0,0,PW,PH);
 /* the low sun, and its rays */const sx=PW*.13;g.fillStyle=C.sun;g.globalAlpha=.34;for(let k=0;k<13;k++){const a=-PI*.98+k*PI/12.5;g.beginPath();g.moveTo(sx,PH-140);g.lineTo(sx+Math.cos(a-.05)*900,PH-140+Math.sin(a-.05)*900);g.lineTo(sx+Math.cos(a+.05)*900,PH-140+Math.sin(a+.05)*900);g.fill()}g.globalAlpha=1;g.beginPath();g.arc(sx,PH-140,92,0,TAU);g.fill();
 /* two rows of arches and galleries */for(const [y,s,col,n] of [[PH-330,1,C.far,14],[PH-190,.72,C.far2,20]]){const w=PW/n;g.fillStyle=col;g.fillRect(0,y+210*s,PW,PH);for(let i=0;i<n;i++){const x=i*w;if(s===1&&Math.abs(x+w/2-sx)<150)continue;g.fillStyle=col;g.fillRect(x,y,w*.2,PH);g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+70*s);g.quadraticCurveTo(x+w,y+16,x+w*.6,y+14);g.quadraticCurveTo(x+w*.2,y+16,x+w*.2,y+90*s);g.lineTo(x,y+90*s);g.fill();g.fillStyle=mix(col,C.sky[1],.35);g.fillRect(x+w*.05,y+8,4,PH);g.fillStyle=CREAM;g.globalAlpha=.4;for(let k=0;k<5;k++)g.fillRect(x+w*.26+k*w*.14,y+196*s-(R()*14|0),w*.1,3);g.globalAlpha=1}
  g.fillStyle=mix(col,INK,.25);g.fillRect(0,y+206*s,PW,7);for(let x=0;x<PW;x+=17){g.fillStyle=mix(col,[C.sp[0],C.sp[1],C.sp[2]][R()*3|0],.5);g.fillRect(x,y+214*s,12,26+R()*8)}g.fillStyle=mix(col,INK,.25);g.fillRect(0,y+250*s,PW,6)}
 /* lamps on long strings, and clouds, because it is that big */for(let i=0;i<6;i++){const x=R()*PW,y=60+R()*150;g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(x,0);g.lineTo(x,y);g.stroke();g.fillStyle=C.sp[1];g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(x-26,y+22);g.quadraticCurveTo(x-20,y-6,x,y-6);g.quadraticCurveTo(x+20,y-6,x+26,y+22);g.closePath();g.fill();g.stroke();g.fillStyle=C.sun;g.beginPath();g.arc(x,y+25,9,0,PI);g.fill()}
 for(let i=0;i<7;i++){const x=(i+.3+R()*.4)*PW/7,y=34+R()*110,s=.8+R()*.7;g.fillStyle=F===2?mix(C.far2,INK,.25):CREAM;for(const [a,b,r] of [[-50,6,24],[-18,-8,34],[24,-3,28],[54,8,20]]){g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,TAU);g.fill()}g.fillRect(x-68*s,y+6*s,136*s,21*s);g.strokeStyle=F===2?C.far:C.far;g.lineWidth=3;g.beginPath();for(let k=0;k<3;k++){g.moveTo(x-40*s+k*12,y+(12+k*5)*s);g.lineTo(x+(30-k*8)*s,y+(12+k*5)*s)}g.stroke()}
 return c};

/* ---- the camera follows the way that was walked, so it never stands inside a shelf ---- */
const cam={x:0,y:0,a:0,roll:0,hz:300,f:330,eye:EYE,sn:0,cs:1,kick:0};
const backOn=(p,n)=>{/* the point n behind, along the trail */let x=p.cx,y=p.cy;for(let k=p.trail.length-1;k>=0&&n>0;k--){const t=p.trail[k],d=Math.hypot(t[0]-x,t[1]-y);if(d<1e-4)continue;if(d>=n){x+=(t[0]-x)*n/d;y+=(t[1]-y)*n/d;n=0}else{x=t[0];y=t[1];n-=d}}if(n>0){x-=Math.sin(p.a)*n;y-=Math.cos(p.a)*n}return [x,y]};
const aim=(p,dt)=>{const [bx,by]=backOn(p,BACK),lx=Math.cos(p.a),ly=-Math.sin(p.a);const tx=p.cx+Math.sin(p.a)*2.4+lx*p.l*.45,ty=p.cy+Math.cos(p.a)*2.4+ly*p.l*.45;let a=Math.atan2(tx-bx,ty-by);const da=((a-cam.a+PI*3)%TAU+TAU)%TAU-PI;cam.turn=lerp(cam.turn||0,dt?clamp(da/dt,-4,4):0,.2);cam.a=a;cam.x=bx+Math.cos(a)*p.l*.5;cam.y=by-Math.sin(a)*p.l*.5;cam.sn=Math.sin(a);cam.cs=Math.cos(a);
 cam.roll=lerp(cam.roll,calm?0:clamp(cam.turn*.022,-.06,.06),.12);const fast=calm?0:clamp((p.v-9)/9,0,1);cam.f=lerp(cam.f,V.f*(1-fast*.13),.06);cam.hz=V.hz+(calm?0:Math.sin(p.odo*1.45)*1.6*(p.z>0?0:1)-p.z*7)+cam.kick;cam.kick*=.86;cam.eye=EYE+p.z*.22};
const fit=()=>{const u=H-ST-SB;V.f=Math.max(Math.min(W*.86,u*.62),W*.46);V.hz=ST+u*.37;cam.f=V.f;cw=clamp(W/230,1.5,2.6);V.n=Math.ceil(W/cw)+1;V.z=new Float32Array(V.n+1);V.t=new Float32Array(V.n+1);V.k=new Int16Array(V.n+1);V.s=new Uint8Array(V.n+1)};
const spotOn=(x,y,h)=>{const dx=x-cam.x,dy=y-cam.y,z=dx*cam.sn+dy*cam.cs;return {z,x:W/2+(dx*cam.cs-dy*cam.sn)*cam.f/z,y:cam.hz+(cam.eye-h)*cam.f/z,s:cam.f/z}};
/* a flat shape in the room, cut off where it comes too near */
const NEAR=.35;const shape=(g,L,col)=>{let A=[];for(const [x,y,h] of L){const dx=x-cam.x,dy=y-cam.y;A.push([dx*cam.cs-dy*cam.sn,dx*cam.sn+dy*cam.cs,h])}const B=[];for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length],ia=a[1]>=NEAR,ib=b[1]>=NEAR;if(ia)B.push(a);if(ia!==ib){const t=(NEAR-a[1])/(b[1]-a[1]);B.push([a[0]+(b[0]-a[0])*t,NEAR,a[2]+(b[2]-a[2])*t])}}if(B.length<3)return false;g.fillStyle=col;g.beginPath();B.forEach((b,i)=>{const s=cam.f/b[1],x=W/2+b[0]*s,y=cam.hz+(cam.eye-b[2])*s;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();if(col)g.fill();return true};
const LB=c=>c&1?((c-1)/2)*SP+HW:(c/2)*SP-HW;/* the low edge of a cell */
const cast=r=>{const seen=V.seen=new Set(),nx=r.w*2-1,ny=r.h*2-1;let c0=Math.floor((cam.x+HW)/SP),d0=Math.floor((cam.y+HW)/SP);c0=c0*2+((cam.x+HW)-c0*SP>=AW?1:0);d0=d0*2+((cam.y+HW)-d0*SP>=AW?1:0);
 const shut=(c,d)=>{if(c<0||d<0||c>=nx||d>=ny)return 8;if(c&1&&d&1)return 1;if(c&1)return r.open[r.w*r.h+(d>>1)*r.w+(c>>1)]?0:7;if(d&1)return r.open[(d>>1)*r.w+(c>>1)]?0:7;return 0};
 for(let k=0;k<V.n;k++){const o=((k+.5)*cw-W/2)/cam.f,dx=cam.sn+cam.cs*o,dy=cam.cs-cam.sn*o;let c=c0,d=d0,t=0,sd=0,hit=0,n=0;const sx=dx>0?1:-1,sy=dy>0?1:-1;
  while(n++<60){seen.add(d*64+c);const tx=Math.abs(dx)<1e-7?1e9:(LB(dx>0?c+1:c)-cam.x)/dx,ty=Math.abs(dy)<1e-7?1e9:(LB(dy>0?d+1:d)-cam.y)/dy;if(tx<ty){c+=sx;t=tx;sd=0}else{d+=sy;t=ty;sd=1}hit=shut(c,d);if(hit)break}
  const at=sd?cam.x+dx*t:cam.y+dy*t,q=sd?c:d,lo=LB(q),len=LB(q+1)-lo;let u=clamp((at-lo)/len,0,.9999);let kind=hit;if(hit===1)kind=[0,1,2,0,1][(c*7+d*13+(sd?3:0))%5];const rep=len>8?2:1;u=u*rep%1;if((sd?sy:-sx)<0&&hit!==8)u=1-u-1e-4;V.z[k]=Math.max(.05,t);V.t[k]=u;V.k[k]=kind;V.s[k]=sd}};
const drawWalls=g=>{for(let k=0;k<V.n;k++){const z=V.z[k],s=cam.f/z,y0=cam.hz+(cam.eye-WH)*s,h=WH*s,lv=z<HD[0]?0:z<HD[1]?1:z<HD[2]?2:3,t=walls[V.k[k]][V.s[k]][lv],w=t.width;g.drawImage(t,Math.min(w-2,V.t[k]*w),0,Math.max(1,Math.min(6,cw*z/cam.f/5.5*w)),t.height,k*cw,y0,cw+.7,h)}
 /* a thick cut line along the top and the foot of each stretch */g.fillStyle=INK;let a=0;const run=b=>{for(const [hh,th] of [[WH,.07],[0,.05]]){g.beginPath();const Y=k=>cam.hz+(cam.eye-hh)*cam.f/V.z[k],T=k=>Math.max(1.2,th*cam.f/V.z[k]);g.moveTo(a*cw,Y(a)-T(a));g.lineTo((b+1)*cw,Y(b)-T(b));g.lineTo((b+1)*cw,Y(b)+T(b));g.lineTo(a*cw,Y(a)+T(a));g.fill()}if(b<V.n-1){const z=Math.min(V.z[b],V.z[b+1]),s=cam.f/z,w=Math.max(1.2,.05*s);g.fillRect((b+1)*cw-w/2,cam.hz+(cam.eye-WH)*s,w,WH*s)}};
 for(let k=1;k<V.n;k++)if(V.s[k]!==V.s[k-1]||Math.abs(V.z[k]-V.z[k-1])>Math.max(.25,V.z[k]*.09)||(V.k[k]===7)!==(V.k[k-1]===7)){run(k-1);a=k}run(V.n-1)};
const drawFloor=(g,r)=>{const C=PAL[r.F],hz=cam.hz;const q=V.fl?.F===r.F&&Math.abs(V.fl.y-hz)<14?V.fl.q:null;let G=q;if(!G){G=g.createLinearGradient(0,hz,0,hz+(H-hz)*.6);G.addColorStop(0,C.haze);G.addColorStop(.35,C.floor);G.addColorStop(1,C.floor);V.fl={F:r.F,y:hz,q:G}}g.fillStyle=G;g.fillRect(-40,hz-1,W+80,H-hz+60);
 const cells=[...V.seen].map(k=>[k&63,k>>6]).filter(([c,d])=>c>=0&&d>=0&&c<=r.w*2-2&&d<=r.h*2-2&&!(c&1&&d&1));
 const far=(x,y)=>Math.hypot(x-cam.x,y-cam.y);
 for(const [c,d] of cells){const x0=LB(c),x1=LB(c+1),y0=LB(d),y1=LB(d+1),mx=(x0+x1)/2,my=(y0+y1)/2,D=far(mx,my);if(D>75)continue;
  if(c&1||d&1){const v=d&1,e=v?(d>>1)*r.w+(c>>1):r.w*r.h+(d>>1)*r.w+(c>>1);if(!r.open[e])continue;const B=(t,a)=>v?[mx+a,y0+t,0]:[x0+t,my+a,0],L=SP-AW;
   shape(g,[B(0,-1.75),B(L,-1.75),B(L,1.75),B(0,1.75)],INK);shape(g,[B(0,-1.66),B(L,-1.66),B(L,1.66),B(0,1.66)],C.rug2);shape(g,[B(0,-1.45),B(L,-1.45),B(L,1.45),B(0,1.45)],C.rug);
   if(D<44){const n=5;for(let k=0;k<n;k++){const t=(k+.5)*L/n;shape(g,[B(t-.55,0),B(t,-.8),B(t+.55,0),B(t,.8)],C.rug2);shape(g,[B(t-.28,0),B(t,-.42),B(t+.28,0),B(t,.42)],INK)}for(let k=0;k<=n;k++){const t=clamp(k*L/n,.12,L-.12);shape(g,[B(t-.07,-1.45),B(t+.07,-1.45),B(t+.07,1.45),B(t-.07,1.45)],C.rug2)}}
   /* the wind blows along here */if(r.F===1&&D<40){const w=r.wind;if((w===0||w===2)===!!v){const sg=w<2?1:-1;for(let k=0;k<3;k++){const t=((k/3+r.t*.45*sg)%1+1)%1*L;for(const q of [-2.1,2.1])shape(g,[B(t-sg*.5,q-.16),B(t+sg*.5,q),B(t-sg*.5,q+.16)],CREAM)}}}
   /* it rings before it moves */if(r.plan?.shut===e&&(r.t*5|0)%2)shape(g,[B(0,-2.5),B(L,-2.5),B(L,2.5),B(0,2.5)],'rgba(217,40,43,.45)')}
  else{const a=2.35;shape(g,[[mx,my-a,0],[mx+a,my,0],[mx,my+a,0],[mx-a,my,0]],INK);const b=2.18;shape(g,[[mx,my-b,0],[mx+b,my,0],[mx,my+b,0],[mx-b,my,0]],C.rug2);const e=1.7;shape(g,[[mx,my-e,0],[mx+e,my,0],[mx,my+e,0],[mx-e,my,0]],C.rug);if(D<36){const q=.7;shape(g,[[mx-q,my-q,0],[mx+q,my-q,0],[mx+q,my+q,0],[mx-q,my+q,0]],C.rug2)}}
  /* sun through the windows lies on the floor */if((c+d*3)%4===0&&D<50){const w=1.5;shape(g,[[mx-2.4,my-w-.6,0],[mx+2.4,my-w+.9,0],[mx+2.4,my+w+.9,0],[mx-2.4,my+w-.6,0]],'rgba(255,248,214,.33)')}}
 for(const l of r.lamps){const [x,y]=spot(r,l.e,l.t,0);if(far(x,y)>70)continue;const p=1+Math.sin(tm*4)*.05;ring(g,x,y,2.4*p,'rgba(255,226,122,.55)');ring(g,x,y,1.8*p,'rgba(255,246,200,.8)')}
 for(const q of r.props)if(q.k==='puddle'){const [x,y]=spot(r,q.e,q.t,0);if(far(x,y)<50){ring(g,x,y,2.2,mix(C.far,C.sky[1],.2));ring(g,x+.2,y+.2,1.7,mix(C.far,C.sky[1],.55));const k=(tm*1.3+q.id)%1;ring(g,x,y,1.5*k,'rgba(255,255,255,'+(.5*(1-k)).toFixed(2)+')')}}
 for(const q of r.ink)ring(g,q.x,q.y,.75*Math.min(1,q.t),'#1f2c5e')};
const ring=(g,x,y,R,c)=>{const L=[];for(let k=0;k<14;k++)L.push([x+Math.cos(k/14*TAU)*R,y+Math.sin(k/14*TAU)*R,0]);shape(g,L,c)};
/* a cut-out standing in the room: height hgt in aisle units, 100 of the picture = u units */
const stand=(g,p,x,y,h,u,o={})=>{const s=spotOn(x,y,h);if(s.z<.9)return;const k=s.s*u/100,w=p.w*k,hh=p.h*k;let X=s.x-p.ox*k,Y=s.y-p.oy*k;if(X>W+40||X+w<-40)return;if(s.z<3.2){const q=clamp((s.z-1.3)/1.9,0,1);if(q<=.02)return;o={...o,al:(o.al??g.globalAlpha)*q}}if(o.rot||o.sx||o.flip||o.sy){g.save();g.translate(s.x,s.y);if(o.rot)g.rotate(o.rot);g.scale((o.sx||1)*(o.flip?-1:1),o.sy||1);if(o.al!==undefined)g.globalAlpha=o.al;g.drawImage(p.c,-p.ox*k,-p.oy*k,w,hh);g.restore()}else{if(o.al!==undefined)g.globalAlpha=o.al;g.drawImage(p.c,X,Y,w,hh);g.globalAlpha=1}return s};
const shade=(g,x,y,R,al=.28)=>{const s=spotOn(x,y,0);if(s.z<.5)return;g.fillStyle=`rgba(31,28,51,${al})`;g.beginPath();g.ellipse(s.x,s.y,R*s.s,R*s.s*clamp(cam.eye/s.z,.08,.6),0,0,TAU);g.fill()};
/* everything that stands about, from far to near, hidden where a shelf is in front of it */
let list=[];const add=(x,y,R,f,near=0)=>{const dx=x-cam.x,dy=y-cam.y,z=dx*cam.sn+dy*cam.cs;if(z<.4||z>64)return;list.push({z:z-near,sx:W/2+(dx*cam.cs-dy*cam.sn)*cam.f/z,w:R*cam.f/z,f})};
const drawList=g=>{list.sort((a,b)=>b.z-a.z);for(const o of list){let a=clamp(Math.floor((o.sx-o.w)/cw),0,V.n-1),b=clamp(Math.ceil((o.sx+o.w)/cw),0,V.n-1);if(o.sx+o.w<0||o.sx-o.w>W)continue;let vis=0,i0=-1,i1=-1;for(let k=a;k<=b;k++)if(V.z[k]>o.z-.35){vis++;if(i0<0)i0=k;i1=k}if(!vis)continue;if(vis>=b-a+1)o.f(g);else{g.save();g.beginPath();g.rect(i0*cw,-60,(i1-i0+1)*cw+1,H+120);g.clip();o.f(g);g.restore()}}list=[]};
/* across the aisle: from canonical side a to b */
const across=(r,e,t,a,b)=>[spot(r,e,t,a),spot(r,e,t,b)];
const board=(g,A,B,h0,h1,c,edge=.07)=>{const q=(d,c)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L*d,uy=(B[1]-A[1])/L*d;shape(g,[[A[0]-ux,A[1]-uy,h0-d],[B[0]+ux,B[1]+uy,h0-d],[B[0]+ux,B[1]+uy,h1+d],[A[0]-ux,A[1]-uy,h1+d]],c)};q(edge*1.7,CREAM);q(edge,INK);q(0,c)};
/* words painted on something that hangs across the aisle, always the right way round for us */
const signText=(g,x,y,h,u,t,c)=>{const s=spotOn(x,y,h);if(s.z<.8||s.z>40)return;g.fillStyle=c;g.font=`900 ${s.s*u}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width,m=s.s*4.1;if(w>m)g.font=`900 ${s.s*u*m/w}px ${FONT}`;g.fillText(t,s.x,s.y);g.textBaseline='alphabetic'};
const SIGN=['QUIET','NO CAKE','NO UMBRELLAS','SHH','PUSH','DO NOT LICK'];
const lampPic=()=>pic('lamp',()=>cut(240,230,120,60,g=>{g.lineWidth=6;line(g,'M0,-60 L0,-20',INK,7);P(g,'M-104,60 Q-96,-24 0,-26 Q96,-24 104,60 Z','#1f8f66',INK);P(g,'M-86,48 Q-78,-6 -22,-12 Q-60,8 -64,48 Z','#6fcf9a');P(g,'M-104,60 L104,60 L98,76 L-98,76 Z','#f4b63f',INK);P(g,'M-40,78 Q0,122 40,78 Z','#fff6c8',INK);oval(g,0,-28,12,9,INK);oval(g,0,-28,8,5.6,'#f4b63f')},7,1.6));
const helpPic=n=>pic('help'+n,()=>cut(120,90,60,84,g=>{g.lineWidth=5;P(g,'M-52,-78 L52,-78 L52,-26 L10,-26 L0,-6 L-10,-26 L-52,-26 Z',CREAM,INK);g.fillStyle='#d9282b';g.font=`900 ${n?34:38}px ${FONT}`;g.textAlign='center';g.fillText(n?'HERE!':'HELP',0,-40)},2,1.6));
let tm=0;
const things=r=>{const p=r.p,F=r.F;
 for(const q of r.props){const [x,y]=spot(r,q.e,q.t,0);
  if(q.k==='pile')add(x,y,2.6,g=>{for(const c of [-1.25,1.25])0;stand(g,thing('pile',F),x,y,0,1)});
  else if(q.k==='stool'){const [a,b]=spot(r,q.e,q.t,q.c);add(a,b,1,g=>{shade(g,a,b,.8);stand(g,thing('stool',F),a,b,0,1.02)})}
  else if(q.k==='sign'){const [A,B]=across(r,q.e,q.t,-2.4,2.4);add(x,y,2.7,g=>{const w=(tm*1.7+q.id),k=Math.sin(w)*.04,al=clamp((spotOn(x,y,1).z-2.7)/1.3,0,1);if(al<=0)return;g.globalAlpha=al;for(const c of [-1.9,1.9]){const P2=spot(r,q.e,q.t,c);const s=spotOn(P2[0],P2[1],2),s2=spotOn(P2[0],P2[1],WH);if(s.z>.6){g.strokeStyle=INK;g.lineWidth=Math.max(1.5,.05*s.s);g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s2.x,s2.y);g.stroke()}}board(g,A,B,1.12+k,2.02+k,PAL[F].ui);shapeStripe(g,A,B,1.12+k,2.02+k);signText(g,x,y,1.57+k,.62,SIGN[q.id%6],CREAM);g.globalAlpha=1})}
  else if(q.k==='trolley')add(x,y,1.3,g=>{shade(g,x,y,1.1);stand(g,thing('trolley',F),x,y,0,.95)});
  else if(q.k==='ladder'){const [a,b]=spot(r,q.e,q.t,q.c*2.05);add(a,b,.9,g=>{stand(g,thing('ladder',F),a,b,0,.92);if(Math.hypot(a-p.x,b-p.y)<16)arrowUp(g,a,b,1.9)})}
  else if(q.k==='lean')leaning(r,q);
  else if(q.k==='fallen')fallen(r,q)}
 for(const l of r.lamps){const [x,y]=spot(r,l.e,l.t,0);add(x,y,1.7,g=>{const s=spotOn(x,y,3.3),al=clamp((s.z-3)/2.4,0,1);if(al<=0)return;g.globalAlpha=al;const t=spotOn(x,y,0);const w=1.9*s.s;g.fillStyle='rgba(255,240,170,.34)';g.beginPath();g.moveTo(s.x-.9*s.s,s.y+.3*s.s);g.lineTo(s.x+.9*s.s,s.y+.3*s.s);g.lineTo(t.x+w,t.y);g.lineTo(t.x-w,t.y);g.fill();const u=spotOn(x,y,9);g.strokeStyle=INK;g.lineWidth=Math.max(1.5,.05*s.s);g.beginPath();g.moveTo(s.x,s.y);g.lineTo(u.x,u.y);g.stroke();stand(g,lampPic(),x,y,3.5,1,{rot:Math.sin(tm*1.6+l.id)*.05,al});g.globalAlpha=1});
  /* the ones who are out cheer from the edge of the light */if(r.saved>0)for(let k=0;k<Math.min(2,r.saved);k++){const [a,b]=spot(r,l.e,l.t+(k?1:-1)*1.5,k?2.1:-2.1);add(a,b,.6,g=>{shade(g,a,b,.4);stand(g,page('cheer',r.home?.[r.saved-1-k]??(l.id+k*3)%10,(tm*4+k|0)%2),a,b,0,1.35)})}}
 for(const f of r.friends){if(f.st!=='down')continue;const n=(tm*5+f.look|0)%2;let hop=0,fx=f.x,fy=f.y;if(f.fresh){const k=clamp(f.fresh/.6,0,1);hop=Math.sin(k*PI)*1.6}add(fx,fy,.8,g=>{shade(g,fx,fy,.55);const s=stand(g,page('sit',f.look,n),fx,fy,hop,1.5);if(!s)return;if(s.z>5&&s.z<48){const b=1+Math.sin(tm*7+f.id)*.07;const u=clamp(s.z/16,1,1.9)*1.1;stand(g,helpPic(0),fx,fy,1.75+hop,u*b)}})}
 for(const q of r.pen){if(q.got)continue;const [x,y]=q.x===undefined?[q.x,q.y]=spot(r,q.e,q.t,q.c):[q.x,q.y];const dx=x-cam.x,dy=y-cam.y;if(dx*dx+dy*dy>1500)continue;add(x,y,.3,g=>{const s=spotOn(x,y,q.z),P2=thing('penny'),k=s.s*.0125;const c=Math.abs(Math.cos(tm*3.4+q.t*.7));if(s.z<.7)return;g.drawImage(P2.c,s.x-P2.ox*k*Math.max(.18,c),s.y-P2.oy*k,P2.w*k*Math.max(.18,c),P2.h*k)})}
 if(r.tile){const q=r.tile;add(q.x,q.y,.9,g=>{const s=spotOn(q.x,q.y,1);g.strokeStyle='rgba(255,246,200,.75)';g.lineWidth=Math.max(2,s.s*.09);for(let k=0;k<8;k++){const a=k/8*TAU+tm*1.2,R1=s.s*.74,R2=s.s*(.92+.08*Math.sin(tm*6+k));g.beginPath();g.moveTo(s.x+Math.cos(a)*R1,s.y+Math.sin(a)*R1);g.lineTo(s.x+Math.cos(a)*R2,s.y+Math.sin(a)*R2);g.stroke()}shade(g,q.x,q.y,.5);stand(g,tilePic(q.ch),q.x,q.y,.45+Math.sin(tm*3)*.1,1,{rot:Math.sin(tm*2.2)*.09})})}
 for(const b of r.bait){const [x,y]=spot(r,b.e,b.t,b.c);add(x,y,.6,g=>{shade(g,x,y,.5);const s=stand(g,thing('bait'),x,y,0,.95);if(s&&s.z<26){g.strokeStyle='rgba(143,190,70,.9)';g.lineWidth=Math.max(1.5,.05*s.s);g.beginPath();for(const q of [-.2,.2])for(let k=0;k<5;k++){const Y=s.y-(1.05+k*.13)*s.s,X=s.x+(q+Math.sin(tm*5+k*1.3)*.07)*s.s;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}})}
 for(const h of r.hunt)hunterPics(r,h);me(r)};
const shapeStripe=(g,A,B,h0,h1)=>{const m=(t)=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)];for(const [h,k] of [[h0+.07,h0+.13],[h1-.13,h1-.07]]){const a=m(.02),b=m(.98);shape(g,[[...a,h],[...b,h],[...b,k],[...a,k]],PAL[look].rug2)}};
const arrowUp=(g,x,y,h)=>{const s=spotOn(x,y,h+Math.sin(tm*8)*.12);if(s.z<2)return;const k=s.s*.4;g.fillStyle=INK;g.beginPath();g.moveTo(s.x,s.y-k*1.35);g.lineTo(s.x+k*1.15,s.y+k*.1);g.lineTo(s.x-k*1.15,s.y+k*.1);g.fill();g.fillStyle='#ffe27a';g.beginPath();g.moveTo(s.x,s.y-k);g.lineTo(s.x+k*.75,s.y-k*.06);g.lineTo(s.x-k*.75,s.y-k*.06);g.fill()};
/* a shelf that only waits for somebody to pull at it: it leans out, with a tassel on it */
const leaning=(r,q)=>{const F=r.F,C=PAL[F],w=Math.sin(tm*3+q.id)*.05,c=q.c,[mx,my]=spot(r,q.e,q.t,c*2.1);add(mx,my,1.6,g=>{const a=spot(r,q.e,q.t-1.25,c*2.3),b=spot(r,q.e,q.t+1.25,c*2.3),a2=spot(r,q.e,q.t-1.25,c*(1.55+w)),b2=spot(r,q.e,q.t+1.25,c*(1.55+w));const m=(h,t)=>{const u=h/4.6;return [lerp(lerp(a[0],b[0],t),lerp(a2[0],b2[0],t),u),lerp(lerp(a[1],b[1],t),lerp(a2[1],b2[1],t),u),h]};
  shape(g,[m(-.02,-.07),m(-.02,1.07),m(4.75,1.07),m(4.75,-.07)],CREAM);shape(g,[m(0,-.035),m(0,1.035),m(4.66,1.035),m(4.66,-.035)],INK);for(let k=0;k<4;k++){const h=.2+k*1.1;shape(g,[m(h,.05),m(h,.95),m(h+.95,.95),m(h+.95,.05)],dark(C.case,.7));for(let i=0;i<7;i++){const t=.07+i*.125;shape(g,[m(h,t),m(h,t+.1),m(h+.62+(i*7+k*3)%4*.08,t+.1),m(h+.62+(i*7+k*3)%4*.08,t)],C.sp[(i*3+k)%5])}}
  const T=m(2.2,.5),s=spotOn(T[0],T[1],1.6),sw=Math.sin(tm*4)*.1*s.s;if(s.z<1)return;g.strokeStyle=INK;g.lineWidth=Math.max(2,.08*s.s);g.beginPath();g.moveTo(s.x,s.y-1.6*s.s);g.quadraticCurveTo(s.x,s.y-.6*s.s,s.x+sw,s.y);g.stroke();const k=.2*s.s;g.fillStyle=INK;g.beginPath();g.arc(s.x+sw,s.y+k*.6,k*1.25,0,TAU);g.fill();g.fillStyle='#d9282b';g.beginPath();g.arc(s.x+sw,s.y+k*.6,k*.9,0,TAU);g.fill();g.fillStyle='#ffe27a';g.fillRect(s.x+sw-k*.6,s.y+k*1.3,k*1.2,k*1.2)})};
const fallen=(r,q)=>{const C=PAL[r.F],k=clamp(q.age/.45,0,1),lift=1-k*k,[x,y]=spot(r,q.e,q.t,0);add(x,y,2.6,g=>{if(spotOn(x,y,0).z<2.6)return;const c=q.from,h=t=>lerp(.15,4.6*lift+.85*(1-lift)*(1-t*.25),t),S=(t,u)=>{const v=lerp(2.3*c,lerp(-2.3*c,1.6*c,lift),t);const [a,b]=spot(r,q.e,q.t+u,v);return [a,b,h(t)]};shape(g,[S(-.02,-1.35),S(1.02,-1.35),S(1.02,1.35),S(-.02,1.35)],CREAM);shape(g,[S(0,-1.28),S(1,-1.28),S(1,1.28),S(0,1.28)],INK);for(let i=0;i<4;i++){shape(g,[S(.04+i*.24,-1.15),S(.24+i*.24,-1.15),S(.24+i*.24,1.15),S(.04+i*.24,1.15)],C.case2)}if(k>=1)stand(g,thing('pile',r.F),x,y,0,.95)})};
const Hz={bird:.62,popup:.9,popped:.95,dict:.92,atlas:1,cook:.88,mag:.95,verse:.95,law:.92,phone:.8,set:.95,thrill:.95,wolf:.95,boss0:1.05,boss1:1.12,boss2:.95,boss3:1.02,boss4:.98,boss5:1};
const hunterPics=(r,h)=>{if(h.gone)return;const F=r.F,n=(h.f*7|0)%2,far=h.near>60;if(far&&!h.body)return;const fx=Math.sin(h.a),fy=Math.cos(h.a),away=fx*cam.sn+fy*cam.cs>.35&&h.v>.5,st=h.stun>0&&h.stun<50;let hop=0,o={};if(st){o.rot=(h.st==='sleep'?0:.0)+Math.sin(tm*9)*.05;o.sy=.86}else if(r.fx.DISCO>0){o.rot=Math.sin(tm*9+h.id)*.22;hop=Math.abs(Math.sin(tm*9+h.id))*.5}else if(r.fx.FREEZE>0)o.al=.75;else if(h.v>.5)hop=Math.abs(Math.sin(h.f*11))*.13;
 const dizzy=(g,H2)=>{if(!st)return;for(let k=0;k<3;k++){const a=tm*5+k*TAU/3,s=spotOn(h.x+Math.cos(a)*.5*cam.cs,h.y-Math.cos(a)*.5*cam.sn,H2+Math.sin(a)*.12);if(s.z<1)continue;star(g,s.x,s.y,s.s*.17,'#ffe27a')}};
 if(h.k==='flock'){for(let k=0;k<6;k++){const a=h.f*2.3+k*1.05,R1=st?.5:.75,x=h.x+Math.sin(a)*R1+Math.sin(k*9)*.3,y=h.y+Math.cos(a*1.3)*R1*.7,z=st?.1+k*.05:1+Math.sin(h.f*4+k*2)*.42+(k%3)*.22;add(x,y,.6,g=>{shade(g,x,y,.32,.18);stand(g,beast('bird',st?1:(h.f*13+k*1.7|0)%4,away?k%3+3:k%3,F),x,y,z,Hz.bird,{rot:st?k:Math.sin(a)*.2});})}add(h.x,h.y,1,g=>dizzy(g,1.4),-.5);return}
 if(h.k==='set'){for(let k=5;k>=0;k--){const b=h.body[Math.min(h.body.length-1,k*21)];if(!b||h.body.length<k*21)continue;add(b[0],b[1],.9,g=>{shade(g,b[0],b[1],.75);stand(g,beast('set',k),b[0],b[1],Math.abs(Math.sin(h.f*6+k))*.06,Hz.set)})}return}
 if(h.k==='popup'){const up=h.st==='up',shake=h.st==='shake';add(h.x,h.y,1.3,g=>{shade(g,h.x,h.y,.9);if(up){const k=clamp((1.6-h.tm)/.14,.2,1);stand(g,beast('popped'),h.x,h.y,0,Hz.popped,{sy:k*(1+Math.sin(tm*14)*.03),sx:2-k,rot:Math.sin(tm*8)*.05})}else stand(g,beast('popup',1),h.x,h.y,0,Hz.popup,{rot:shake?Math.sin(tm*50)*.07:0});});return}
 if(h.k==='tale'){if(h.st==='open'){add(h.x,h.y,1.3,g=>{stand(g,beast('wolf',(tm*5|0)%2),h.x,h.y,0,Hz.wolf,{sy:clamp((r.t-(h.t0??=r.t))*7,.2,1),rot:Math.sin(tm*6)*.05})});return}add(h.x,h.y,.9,g=>{shade(g,h.x,h.y,.55);const s=spotOn(h.x,h.y,.35);if(s.z>1){g.strokeStyle=INK;g.lineWidth=.3*s.s;g.lineCap='round';const w=Math.sin(tm*5)*.16*s.s;const pth=()=>{g.beginPath();g.moveTo(s.x+.2*s.s,s.y);g.quadraticCurveTo(s.x+.75*s.s,s.y-.05*s.s,s.x+.82*s.s+w,s.y-.75*s.s);g.stroke()};pth();g.strokeStyle='#7d4197';g.lineWidth=.19*s.s;pth()}stand(g,page('sit',h.look,(tm*5+h.look|0)%2),h.x,h.y,0,1.5);if(s.z>5&&s.z<48)stand(g,helpPic(1),h.x,h.y,1.75,clamp(s.z/16,1,1.9)*1.1)});return}
 if(h.k==='boss'){const b=h.b,B=b===1?'atlas':'boss'+b;if(b===2||b===5&&h.act==='over'&&!h.calm){const L=h.body;for(let k=11;k>0;k--){const q=L[k*15];if(q)add(q[0],q[1],1.1,g=>{shade(g,q[0],q[1],.9);stand(g,b===2?beast('roll',k%2):thing('pile',r.F),q[0],q[1],Math.abs(Math.sin(h.f*5+k*.7))*.12,b===2?(.95-k*.035):.42)})}}
  let nn=n,bk=away?1:0;if(b===3){nn=h.st==='sleep'?0:n+1;}if(b===4){nn=h.seen?0:1;bk=0}if(b===2)bk=0;if(b===5&&(h.calm||h.stun>50))bk=2;const u=Hz['boss'+b]*(1-(h.hp<=0?.12:0));add(h.x,h.y,b===1?3:1.9,g=>{shade(g,h.x,h.y,b===1?2.3:1.5);stand(g,beast(B,nn,bk,r.F),h.x,h.y,hop,u,o);dizzy(g,3.4);if(h.hp>0&&h.stun<=0){/* those it still holds look out at the top */for(let k=0;k<Math.min(3,h.hp);k++){const s=spotOn(h.x,h.y,(b===1?3.6:b===4?3.9:b===5?4.2:b===2?3:3.6)*u/1.02+hop),f=face((h.id+k*3)%10,'oh'),q=s.s*.0098;if(s.z>1)g.drawImage(f.c,s.x+(k-1)*.62*s.s-f.ox*q,s.y-28*q+Math.sin(tm*8+k)*2,f.w*q,f.h*q)}}if(h.st==='sleep')zzz(g,h,3.4)});return}
 let nn=n,b=away?1:0;if(h.k==='law'){nn=h.st==='sleep'?0:n+1;if(h.st==='sleep')b=0}if(h.k==='phone'){nn=h.st==='mute'?3:h.st==='ring'?1+n:0;b=0}if(h.k==='thrill'){nn=h.seen?0:1;b=0}if(h.k==='verse'){nn=(tm*3|0)%2;b=0}if(h.k==='mag')b=0;
 if(h.st==='aim')o.rot=Math.sin(tm*46)*.06;if(h.st==='wake')hop=.35*Math.abs(Math.sin(tm*12));const R1=h.k==='atlas'?2.7:h.k==='mag'?1.4:1.3;
 add(h.x,h.y,R1,g=>{shade(g,h.x,h.y,h.k==='atlas'?2.2:.95);stand(g,beast(h.k,nn,b,F),h.x,h.y,h.k==='mag'?.02:hop,Hz[h.k],o);dizzy(g,h.k==='mag'?1.2:2.7);if(h.k==='law'&&h.st==='sleep')zzz(g,h,2.7);if(h.k==='verse'&&h.st==='sing')notes(g,h);if(h.k==='phone'&&h.st==='ring')waves(g,h)})};
const zzz=(g,h,H2)=>{for(let k=0;k<3;k++){const t=(tm*.5+k/3)%1,s=spotOn(h.x,h.y,H2+t*1.1);if(s.z<1.5)continue;g.globalAlpha=1-t;g.fillStyle=INK;g.font=`900 ${s.s*(.3+t*.35)}px ${FONT}`;g.textAlign='center';g.fillText('z',s.x+(.3+t*.6)*s.s,s.y);g.globalAlpha=1}};
const notes=(g,h)=>{for(let k=0;k<4;k++){const t=(tm*.6+k/4)%1,s=spotOn(h.x,h.y,2+t*1.2);if(s.z<1.5)continue;const x=s.x+Math.sin(t*6+k)*.5*s.s,q=s.s*.16;g.globalAlpha=1-t;g.fillStyle='#8a1f45';g.beginPath();g.ellipse(x,s.y,q,q*.75,-.3,0,TAU);g.fill();g.fillRect(x+q*.7,s.y-q*3,q*.35,q*3);g.fillRect(x+q*.7,s.y-q*3,q*1.3,q*.5);g.globalAlpha=1}};
const waves=(g,h)=>{const s=spotOn(h.x,h.y,1.6);if(s.z<1)return;g.strokeStyle='#d9282b';g.lineWidth=Math.max(2,.08*s.s);for(let k=0;k<3;k++){const t=(tm*2+k/3)%1;g.globalAlpha=1-t;g.beginPath();g.arc(s.x,s.y,s.s*(.8+t*1.5),-PI*.9,-PI*.1);g.stroke()}g.globalAlpha=1};
const star=(g,x,y,R,c)=>{g.beginPath();for(let k=0;k<10;k++){const a=k*PI/5-PI/2,q=k&1?R*.45:R;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.lineWidth=R*.5;g.lineJoin='round';g.strokeStyle=INK;g.stroke();g.fillStyle=c;g.fill()};
/* the one you are, and everybody on your back */
let sq=0,wob=0,wobV=0,lastL=0,lastA=0;const who=r=>PAGES.findIndex(p=>p.id===r.page);
const me=r=>{const p=r.p,w=FOLKOF[r.page]??0;add(p.x,p.y,2,g=>{const giant=r.fx.GIANT>0?1.75:1,U=1.5*giant;shade(g,p.x,p.y,.55*giant*(1-Math.min(.5,p.z*.2)),.34);if(p.safe>0&&!p.sat&&(tm*14|0)%2&&!r.over&&p.safe<9)g.globalAlpha=.55;const al=g.globalAlpha*(r.fx.GHOST>0?.5:1);
  let k,n=0,o={al};if(p.sat>0)k='late';else if(p.ride){k='ride'}else if(p.z>.02)k=p.vz>-1?'up':'fall';else if(p.sliding||p.duck)k='slide';else if(r.over){k=won(r)?'cheer':'run';n=(tm*5|0)%2}else{k='run';n=p.v<.5?((tm*7|0)%8):(p.odo*2.1|0)%8}
  const s=1+sq;o.sy=s;o.sx=2-s;o.rot=clamp((p.l-lastL)*2.2,-.25,.25)+(p.q?p.q*.1:0)+(p.want?p.want*.09:0);if(p.stum>0)o.rot+=Math.sin(tm*40)*.18;
  if(p.ride?.k==='trolley'){stand(g,thing('trolley',r.F),p.x,p.y,-.0,.95,{rot:Math.sin(tm*30)*.015})}if(r.fx.FLY>0)wings(g,p,U);
  stand(g,page(k,w,n),p.x,p.y,p.z+(p.ride?.k==='trolley'?.42:0),U,o);
  /* the tower */const base=p.sliding?.62:p.sat?0:.92;let i=0;for(const f of p.carry){const h=p.z+(p.ride?.k==='trolley'?.42:0)+(base+i*.62)*giant,sw=wob*(i+1)*.16;const x=p.x+Math.cos(cam.a)*sw-cam.sn*.12*(i+1)*.3,y=p.y-Math.sin(cam.a)*sw-cam.cs*.12*(i+1)*.3;if(f.loan)stand(g,beast('boss5',0,1),p.x,p.y,h-.1,.62,{rot:wob*.12});else stand(g,page('pack',f.look),x,y,h,U*.95,{rot:sw*.35+Math.sin(tm*9+i)*.03});i++}
  if(p.brolly){}if(p.full>0){const s2=spotOn(p.x,p.y,1.9+i*.62);g.fillStyle=INK;g.font=`900 ${s2.s*.3}px ${FONT}`;g.textAlign='center';g.fillText('burp',s2.x+s2.s*.6,s2.y)}g.globalAlpha=1})};
const wings=(g,p,U)=>{const s=spotOn(p.x,p.y,p.z+.75),f=Math.sin(tm*13)*.4;for(const q of [-1,1]){g.save();g.translate(s.x,s.y);g.scale(q*s.s*.016,s.s*.016);g.rotate(-.2+f);g.lineWidth=5;P(g,'M6,0 Q40,-58 104,-44 Q92,-10 74,0 Q84,8 60,18 Q58,30 34,26 Q16,28 6,14 Z',CREAM,INK);line(g,'M28,-6 L82,-28 M30,6 L64,4',PAL[look].sp[1],4);g.restore()}};
const FOLKOF={dot:0,biro:1,margo:2,folio:3,quill:4,nib:5,blot:6,stanza:7,vellum:8,indy:9,tarry:10};

/* ---- loose things in the air: letters, dust, stars, pennies ---- */
let bits=[];const bit=(k,x,y,z,o)=>{if(bits.length<170)bits.push({k,x,y,z,vx:0,vy:0,vz:0,t:0,life:.8,s:.3,r:Math.random()*6,...o})};
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ',letterPic=(ch,c)=>pic('ch'+ch+c,()=>{const q=mk(40,40),g=q.getContext('2d');g.font='900 32px '+FONT;g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle=CREAM;g.strokeText(ch,20,31);g.fillStyle=c;g.fillText(ch,20,31);return {c:q}});
const burst=(x,y,z,n,sp,col)=>{if(calm)n=n/3|0;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.4+Math.random()*.7);bit('ch',x,y,z,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:2+Math.random()*sp,life:.7+Math.random()*.6,ch:ABC[Math.random()*26|0],c:col||[INK,PAL[look].sp[0],PAL[look].sp[1]][i%3],s:.32+Math.random()*.2})}};
const puff=(x,y,n=5,z=.1)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU;bit('puff',x,y,z,{vx:Math.cos(a)*1.9,vy:Math.sin(a)*1.9,vz:.5,life:.36,s:.05+Math.random()*.06})}};
const moveBits=dt=>{for(const b of bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.k==='ch'||b.k==='star'||b.k==='pen'){b.vz-=9*dt;if(b.z<.05){b.z=.05;b.vz*=-.3;b.vx*=.6;b.vy*=.6}}if(b.k==='air'){b.vz=Math.sin(b.t*2+b.r)*.5}}bits=bits.filter(b=>b.t<b.life)};
const drawBits=()=>{for(const b of bits){const k=b.t/b.life;add(b.x,b.y,.3,g=>{const s=spotOn(b.x,b.y,b.z);if(s.z<2.2)return;const R=b.s*s.s;g.globalAlpha=Math.min(1,(1-k)*2.2);if(b.k==='puff'){if(s.z<3.3)return;g.fillStyle=CREAM;g.beginPath();g.arc(s.x,s.y,R*(1+k),0,TAU);g.fill()}else if(b.k==='star')star(g,s.x,s.y,R,'#ffe27a');else if(b.k==='pen'){const p=thing('penny');g.drawImage(p.c,s.x-R,s.y-R,R*2,R*2)}else{g.save();g.translate(s.x,s.y);g.rotate(b.r+b.t*(b.k==='air'?1.2:5));g.drawImage(letterPic(b.ch,b.c).c,-R,-R,R*2,R*2);g.restore()}g.globalAlpha=1})}};
let airT=0;const weather=(r,dt)=>{airT-=dt;if(airT<=0&&!calm){airT=r.F===1?.09:.22;const a=cam.a+(Math.random()-.5)*1.2,d=6+Math.random()*14,w=r.F===1?r.wind:0,v=r.F===1?6:.7;bit('air',cam.x+Math.sin(a)*d,cam.y+Math.cos(a)*d,.6+Math.random()*3.4,{vx:DX[w]*v+(Math.random()-.5),vy:DY[w]*v+(Math.random()-.5),life:2.2,ch:ABC[Math.random()*26|0],c:PAL[r.F].sp[Math.random()*3|0],s:.2})}};
const rain=(g,r)=>{if(r.F!==2)return;g.strokeStyle='rgba(255,255,255,.62)';g.lineWidth=2;g.beginPath();const n=calm?16:46,v=r.p.v;for(let k=0;k<n;k++){const q=(k*.618)%1,sp=1.3+q,x=((q*7.3+k*.137)%1)*W,y=((tm*sp+k*.37)%1)*(H*.95)-20,c=(x-W/2)/W;g.moveTo(x,y);g.lineTo(x+c*v*2.2,y+18+q*16)}g.stroke()};
/* streaks at the edges when you are really going */
const streaks=(g,p)=>{const k=clamp((p.v-11.5)/5,0,1);if(k<=0||calm)return;g.strokeStyle=CREAM;g.lineCap='round';for(let i=0;i<14;i++){const a=i/14*TAU+((tm*9|0)*2.4+i*.7),t=(tm*2.6+i*.37)%1,R0=Math.max(W,H*.7)*(.42+t*.35),x=W/2+Math.cos(a)*R0,y=cam.hz+Math.sin(a)*R0;g.globalAlpha=k*.6*(1-t);g.lineWidth=2+t*3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*(26+60*k),y+Math.sin(a)*(26+60*k));g.stroke()}g.globalAlpha=1};
/* the whole picture */
const scene=(g,r,dt)=>{setFloor(r.F);const p=r.p;aim(p,dt);const C=PAL[r.F];
 sq=lerp(sq,p.duck&&p.z<=0?-.06:p.vz>2?.12:0,.25)+(sq2*=.82);wobV+=(-wob*46-wobV*5+(p.l-lastL)/Math.max(dt,.001)*3+(p.a-lastA)/Math.max(dt,.001)*2)*dt;wob=clamp(wob+wobV*dt,-1.6,1.6);
 g.save();if(Math.abs(cam.roll)>.001){g.translate(W/2,cam.hz);g.rotate(-cam.roll);g.scale(1+Math.abs(cam.roll)*1.1,1+Math.abs(cam.roll)*1.1);g.translate(-W/2,-cam.hz)}
 /* far away */const pw=TAU*cam.f*.92,ph=Math.max(PH*pw/PW,cam.hz+30),off=-(((cam.a/TAU)%1+1)%1)*pw;for(const k of [0,1])if(off+k*pw<W+20&&off+(k+1)*pw>-20)g.drawImage(pano,off+k*pw-20,cam.hz-ph+8,pw+1,ph);loan(g,r,pw,off);
 cast(r);drawFloor(g,r);drawWalls(g);things(r);drawBits();drawList(g);g.restore();rain(g,r);streaks(g,p);lastL=p.l;lastA=p.a};
let sq2=0;
/* the most overdue book of all. It walks along behind everything, from the very first round, and a little nearer on each floor */
const loan=(g,r,pw,off)=>{if(r.st.boss===5||r.done)return;const x=((.30+Math.sin(tm*.021)*.09)*pw+off+pw*2)%pw-0,b=beast('boss5',(tm*1.6|0)%2),h=(96+r.F*24)*cam.f/335,k=h/b.h,y=cam.hz-cam.f*.05+Math.abs(Math.sin(tm*2.5))*-3;for(const X of [x,x-pw]){if(X<-200||X>W+200)continue;g.drawImage(b.c,X-b.ox*k,y-b.oy*k,b.w*k,h);g.globalAlpha=.42-r.F*.05;g.fillStyle=PAL[r.F].haze;g.fillRect(X-b.ox*k,y-b.oy*k,0,0);g.globalAlpha=1}};

/* ---------- sound: all of it made here ---------- */
let AC=null,out=null,mus=null,mute=false,nz=null;
const wake=()=>{if(mute)return;try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;out=AC.createGain();out.gain.value=.8;out.connect(c);c.connect(AC.destination);mus=AC.createGain();mus.gain.value=.42;mus.connect(out);nz=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended'&&!off)AC.resume().catch(()=>{})}catch(e){AC=null}};
const live=()=>AC&&!mute&&AC.state==='running',pan=(n,p)=>{if(!p||!AC.createStereoPanner)return n;const s=AC.createStereoPanner();s.pan.value=clamp(p,-1,1);n.connect(s);return s};
const tone=(f,t,v=.2,o={})=>{if(!live())return;const a=AC.currentTime+(o.at||0),q=AC.createOscillator(),g=AC.createGain();q.type=o.w||'triangle';q.frequency.setValueAtTime(f,a);if(o.to)q.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),a+t);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+(o.in||.006));g.gain.exponentialRampToValueAtTime(.0008,a+t);q.connect(g);pan(g,o.pan).connect(o.m?mus:out);q.start(a);q.stop(a+t+.03)};
const hiss=(f,t,v=.2,o={})=>{if(!live())return;const a=AC.currentTime+(o.at||0),s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nz;s.loop=true;b.type=o.k||'bandpass';b.frequency.setValueAtTime(f,a);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,a+t);b.Q.value=o.q||1;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+(o.in||.004));g.gain.exponentialRampToValueAtTime(.0008,a+t);s.connect(b);b.connect(g);pan(g,o.pan).connect(o.m?mus:out);s.start(a,Math.random()*.6);s.stop(a+t+.03)};
const SC=[0,2,4,7,9,12,14,16,19,21,24,26,28,31],nt=(k,b=392)=>b*2**(SC[clamp(k,0,13)]/12);
const SND={
 step:v=>{hiss(300+Math.random()*160,.05,.05+v*.004,{q:1.4});tone(120,.05,.03+v*.002,{to:70})},
 leap:()=>{tone(260,.18,.13,{to:560,w:'sine'});hiss(1500,.14,.05,{to:3000})},land:()=>{tone(150,.09,.16,{to:70});hiss(420,.08,.1)},slide:()=>hiss(900,.3,.12,{to:360,q:.7}),
 link:n=>{tone(nt(n),.2,.13);tone(nt(n)*2,.14,.05,{at:.03})},penny:n=>tone(nt(5+n%6,440),.1,.06,{w:'square'}),
 scoop:n=>{tone(nt(n+1),.12,.18);tone(nt(n+3),.2,.16,{at:.07});tone(700,.09,.07,{at:.12,to:1100,w:'sine'})},
 deliver:n=>{for(let k=0;k<n;k++){tone(nt(k+1,330),.26,.17,{at:k*.09});tone(nt(k+3,330),.26,.1,{at:k*.09,w:'square'})}for(const k of [0,2,4])tone(nt(k+(n>3?3:0),330),.8,.1,{at:n*.09+.02});if(n>2)hiss(5000,.7,.06,{at:n*.09,k:'highpass'})},
 bump:()=>{tone(170,.2,.28,{to:52,w:'square'});hiss(500,.2,.24,{to:120});hiss(2400,.3,.05,{at:.06})},turn:q=>hiss(700,.14,.07,{to:1500,pan:q*.5}),
 caught:()=>{hiss(300,.12,.4,{k:'lowpass'});tone(90,.24,.4,{to:46});tone(330,.3,.14,{at:.16,to:220,w:'square'});tone(247,.5,.14,{at:.4,to:140,w:'square'})},up:()=>{for(const k of [0,2,4])tone(nt(k),.16,.15,{at:k*.045})},
 smash:()=>{hiss(1200,.22,.24,{to:300});tone(130,.14,.2,{to:60})},topple:()=>{tone(80,.7,.3,{to:38,w:'sawtooth'});for(let k=0;k<7;k++)hiss(500+Math.random()*900,.12,.2,{at:.32+k*.06});tone(60,.3,.4,{at:.36,to:35})},
 ride:()=>{tone(330,.3,.15,{to:660});hiss(800,.7,.1,{to:1800})},letter:n=>{tone(nt(n+3),.22,.17,{w:'sine'});tone(nt(n+5),.3,.09,{at:.06,w:'sine'})},word:()=>{[0,2,4,5,7,9].forEach((k,i)=>{tone(nt(k),.34,.15,{at:i*.065});tone(nt(k)/2,.34,.08,{at:i*.065,w:'square'})});hiss(6000,.8,.05,{k:'highpass',at:.3})},
 won:()=>{[0,2,4,5,4,5,7].forEach((k,i)=>{tone(nt(k),.3,.17,{at:i*.12});tone(nt(k)/2,.3,.12,{at:i*.12,w:'square'})});tone(98,.9,.2,{at:.72})},lost:()=>{[4,3,1,0].forEach((k,i)=>tone(nt(k)/2,.42,.17,{at:i*.2,w:'square'}))},
 stamp:()=>{tone(110,.13,.4,{to:48});hiss(260,.1,.4,{k:'lowpass'})},tick:()=>tone(1250,.03,.06,{w:'square'}),no:()=>tone(160,.14,.12,{to:120,w:'square'}),yes:()=>{tone(523,.1,.12);tone(784,.16,.12,{at:.06})},hurry:()=>{tone(880,.06,.09,{w:'square'});tone(660,.08,.09,{at:.12,w:'square'})},
 knock:p=>{tone(210,.22,.2,{to:80,pan:p});for(let k=0;k<3;k++)tone(900+k*170,.09,.05,{at:.08+k*.07,w:'sine',pan:p})},splash:()=>hiss(1700,.25,.16,{to:500}),cake:()=>{tone(180,.2,.2,{to:90});tone(110,.3,.16,{at:.16,to:70,w:'sawtooth'})},gate:()=>{tone(1050,.3,.08);tone(790,.4,.08,{at:.2});hiss(180,.8,.16,{k:'lowpass',at:.1})},clap:()=>{for(let k=0;k<14;k++)hiss(1300+Math.random()*900,.05,.11,{at:Math.random()*.9})},
 /* every wild book has a voice, and you can hear which side it is on */
 flock:(p,v)=>{for(let k=0;k<3;k++)hiss(1300+k*300,.05,.11*v,{at:k*.055,pan:p,q:2});if(Math.random()<.4)tone(1150,.09,.05*v,{to:760,w:'sawtooth',pan:p})},dict:(p,v)=>{tone(58,.2,.4*v,{to:40,w:'square',pan:p});hiss(140,.16,.24*v,{k:'lowpass',pan:p})},atlas:(p,v)=>{hiss(500,.3,.14*v,{to:900,pan:p,q:.6});tone(84,.2,.2*v,{to:60,pan:p})},cook:(p,v)=>{tone(620+Math.random()*200,.07,.07*v,{pan:p,w:'sine'});hiss(2500,.05,.05*v,{at:.06,pan:p})},mag:(p,v)=>hiss(2600,.24,.12*v,{to:3600,pan:p,q:3}),
 thrill:(p,v)=>{tone(62,.13,.4*v,{pan:p,w:'sine'});tone(62,.13,.3*v,{at:.19,pan:p,w:'sine'})},law:(p,v)=>{tone(130,.1,.2*v,{pan:p,w:'square'});tone(98,.12,.2*v,{at:.12,pan:p,w:'square'})},set:(p,v)=>{hiss(300,.06,.16*v,{pan:p});hiss(300,.06,.12*v,{at:.1,pan:p})},boss:(p,v)=>{tone(48,.26,.5*v,{to:34,w:'square',pan:p});hiss(120,.2,.3*v,{k:'lowpass',pan:p})},
 ring:p=>{for(let k=0;k<6;k++)tone(k%2?1180:940,.06,.09,{at:k*.06,w:'square',pan:p})},sing:p=>{[0,4,2,5].forEach((k,i)=>tone(nt(k,523),.4,.06,{at:i*.24,w:'sine',pan:p}))},snore:p=>hiss(240,.8,.05,{to:120,in:.4,pan:p}),pop:p=>{tone(300,.2,.25,{to:900,w:'square',pan:p});hiss(1500,.12,.2)},growl:()=>tone(92,.5,.2,{to:60,w:'sawtooth'})};
/* a small band: a plucked bass, a woodblock and a tune that has somewhere to be. It plays faster when you run faster */
let beat=0,nextB=0;const KEY=[196,220,174.6,185,164.8,207.7],BASS=[[0,7,9,7],[0,4,5,7],[0,3,7,10],[0,7,5,2],[0,3,5,3],[0,9,5,7]],TUNE=[[4,2,0,2,4,5,4,-1,5,4,2,4,2,0,-1,-1],[0,2,4,7,-1,5,4,2,4,5,7,9,7,-1,5,-1],[7,-1,5,4,2,-1,4,-1,2,-1,0,2,4,-1,-1,-1],[0,-1,-1,4,-1,-1,2,-1,-1,5,-1,-1,4,-1,2,-1],[0,0,3,-1,5,5,3,-1,7,5,3,5,3,-1,0,-1],[7,9,7,5,4,-1,5,7,9,-1,12,9,7,-1,5,-1]];
const music=(F,quick,low,hush)=>{if(!live())return;const now=AC.currentTime;if(nextB<now-.3)nextB=now+.05;while(nextB<now+.12){const st=60/(104+quick*58)/2,at=nextB-now,k=KEY[F],b=beat%8,bar=(beat/8|0)%4,ro=BASS[F][bar],v=hush?.4:1;const P=(n,f,t,vol,w)=>tone(k*2**((n+ro)/12)*f,t,vol*v,{at,w,m:1});
  if(b%2===0)P(b%4?7:0,.5,.2,.3,'triangle');if(b%4===2&&!hush)hiss(2300,.035,.16*v,{at,m:1,q:4});if(!hush)hiss(7000,.022,(b%2?.07:.03)*v,{at,m:1,k:'highpass'});if(b%2===1)P(4,1,.07,.07,'square'),P(7,1,.07,.07,'square');
  if(!low){const n=TUNE[F][beat%16];if(n>=0&&(beat/64|0)%4!==3)tone(k*2*2**(n/12),st*1.7,.13*v,{at,w:F===2?'sine':'square',m:1})}else if(b%8===0)P(0,.25,.5,.3,'sawtooth');nextB+=st;beat++}};

/* ---------- the save, the round that runs, and what the thumb does ---------- */
const $=id=>D.getElementById(id),KEEP='terribly-overdue-1';
const blank=()=>({v:1,open:0,at:0,st:{},pen:0,pages:['dot'],page:'dot',gear:[],wear:{shoes:'',bag:'',mark:'',mark2:''},met:{},hint:{},night:-1,best:0,fin:0,end:0,pend:null,fail:0,rounds:0,out:0,mute:0,seed:Math.random()*1e6|0});
let G=blank();
const mend=o=>{const b=blank();if(!o||typeof o!=='object'||o.v!==1)return b;for(const k in b){const t=b[k],v=o[k];if(v===undefined||v===null)continue;if(Array.isArray(t)){if(Array.isArray(v))b[k]=v.filter(x=>typeof x==='string')}else if(typeof t==='number'){if(Number.isFinite(+v))b[k]=+v}else if(typeof t==='string'){if(typeof v==='string')b[k]=v}else if(t&&typeof t==='object'&&typeof v==='object'&&!Array.isArray(v))b[k]={...t,...v};else if(t===null&&typeof v==='object')b[k]=v}
 b.open=clamp(b.open|0,0,STAGES.length-1);b.at=clamp(b.at|0,0,b.open);b.pages=[...new Set(['dot',...b.pages.filter(p=>PAGES.some(q=>q.id===p))])];if(!b.pages.includes(b.page))b.page='dot';b.gear=[...new Set(b.gear.filter(i=>GEAR.some(q=>q.id===i)))];for(const k in b.wear)if(!b.gear.includes(b.wear[k]))b.wear[k]='';if(b.wear.mark2===b.wear.mark)b.wear.mark2='';b.pen=Math.max(0,Math.round(b.pen));b.night=clamp(b.night|0,-1,998);if(!b.end)b.night=-1;for(const k in b.st)if(!Number.isInteger(b.st[k]))delete b.st[k];
 if(b.pend&&!(Array.isArray(b.pend.L)&&(b.pend.L=b.pend.L.filter(i=>GEAR.some(q=>q.id===i)&&!b.gear.includes(i))).length))b.pend=null;return b};
const load=()=>{try{const s=localStorage.getItem(KEEP);G=mend(s?JSON.parse(s):null)}catch(e){G=blank()}mute=!!G.mute};
const save=()=>{try{G.mute=mute?1:0;localStorage.setItem(KEEP,JSON.stringify(G))}catch(e){}};
const stamps=()=>Object.values(G.st).reduce((a,b)=>a+(b&1)+(b>>1&1)+(b>>2&1),0);

let r=null,mode='wait',off=false,held=false,inp={dx:0,duck:false,leap:false},ptr=null,acc=0,slow=1,waitT=0,touched=false,endT=0,hush=0,flash=0,flashC='#fff',say=[],big=null,pops=[],shown=null,intro=null,swing=0,hintOn='',hintT=0,ribbon=null,deliverT=0,countUp=0,shownPen=0,lesson=null;
const stageNow=()=>G.night>=0?nightStage(G.night):STAGES[G.at];
const newRound=()=>{const st=stageNow(),first=G.at===0&&G.night<0&&!(G.st[0]&1);const gear=Object.values(G.wear).filter(Boolean);r=makeRound(st,{seed:first?11:(G.seed+G.rounds*7919+G.at*131)|0,gear,page:G.page,first,hard:(G.night>=0?6+G.night*2:G.at)-Math.min(24,G.fail*6),night:G.night>=0?1:0});if(G.fail>=2)r.helpers++;r.idx=G.at;r.done=G.fin;
 mode='wait';held=false;inp={dx:0,duck:false,leap:false};waitT=0;slow=1;keys[1]=keys[-1]=0;big=null;pops=[];say=[];bits=[];ribbon=null;lesson=null;hintOn='';endT=0;shownPen=0;cam.a=r.p.a;r.dist=flood(r,r.p.i,r.p.j+1);r.distB=flood(r,r.p.i,r.p.j);r.pe=onEdge(r,r.p);cam.turn=0;cam.roll=0;ui()};
const go=()=>{if(mode!=='wait')return;mode='run';touched=true;r.p.v=5;puff(r.p.x,r.p.y,8);ui()};
const pop=(t,x,y,o={})=>{pops.push({t,x,y,a:0,life:o.life||.9,s:o.s||22,c:o.c||CREAM,vy:o.vy??-60});if(pops.length>14)pops.shift()};
const atMe=(h=2)=>{const s=spotOn(r.p.x,r.p.y,r.p.z+h);return [s.x,s.y]};
const panOf=(x,y)=>clamp(((x-r.p.x)*cam.cs-(y-r.p.y)*cam.sn)/7,-1,1);
const shout=(t,sub,life=1.5,c)=>{big={t,sub,a:0,life,c:c||CREAM}};
const happen=()=>{const E=r.ev;r.ev=[];const p=r.p;for(const e of E)switch(e.k){
 case'leap':SND.leap();sq2=.05;puff(p.x,p.y,4);break;case'land':SND.land();sq2=-.05;puff(p.x,p.y,5);cam.kick=calm?0:3;break;
 case'link':if(e.n>1){SND.link(e.n-1);if(e.n>2&&!big){const [x,y]=atMe(2.1);pop('×'+e.n,x+46,y+30,{s:18+Math.min(16,e.n*1.6),c:'#ffe27a',life:.6})}}break;
 case'clear':if(e.how==='slide'&&G.hint.hold!==9){G.hint.hold=9}if(e.how==='leap'&&G.hint.tap!==9)G.hint.tap=9;break;
 case'turn':SND.turn(e.q);if(e.meant)G.hint.side=9;break;case'bump':SND.bump();sq2=-.09;burst(p.x,p.y,.8,9,4);cam.kick=calm?0:12;shake=calm?0:.3;break;
 case'penny':SND.penny(pn++);pnT=.6;break;case'pay':shownPen+=e.n;if(e.n>=10&&e.x!==undefined&&!E.some(q=>q.k==='deliver')){const s=spotOn(e.x,e.y,1.6);if(s.z>.6)pop('+'+e.n,clamp(s.x,40,W-40),clamp(s.y,ST+150,H-SB-60),{c:'#ffe27a',s:20+Math.min(14,e.n/6)})}break;
 case'scoop':{SND.scoop(e.n);sq2=-.05;const [x,y]=atMe(2.2+e.n*.6);pop(e.n>1?e.n+'!':'Got you!',x,Math.max(ST+160,y),{s:20+e.n*4});for(let k=0;k<4;k++)bit('star',p.x,p.y,1.2,{vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,vz:3,s:.14});break}
 case'deliver':{SND.deliver(e.n);deliverT=1;const n=e.n;shout(['','One out!','Two out!','Three out!','Four at once!','FIVE AT ONCE!','SIX AT ONCE!','A WHOLE TOWER!'][Math.min(7,n)],'+'+Math.round(5*n*(n+1)/2),n>2?1.5:1,n>2?'#ffe27a':CREAM);flash=calm?.15:Math.min(.6,.12+n*.09);flashC='#fff3c0';for(let k=0;k<n*6;k++)bit(k%3?'star':'pen',p.x,p.y,1.6,{vx:(Math.random()-.5)*(4+n),vy:(Math.random()-.5)*(4+n),vz:3+Math.random()*(2+n),s:.13+Math.random()*.12,life:1});if(n>2){slowFor=.35;SND.clap()}break}
 case'helper':pop('A friend is ready',W/2,H*.52,{s:18});break;
 case'caught':{SND.caught();flash=.35;flashC='#d9282b';shake=calm?0:.5;burst(p.x,p.y,1,16,5);const k=e.h.k==='boss'?'boss'+e.h.b:e.h.k;meet(k);lesson={k,a:0,rule:e.h.k==='boss'?BOSS[e.h.b].rule:HUNT[k].rule,name:e.h.k==='boss'?BOSS[e.h.b].name:HUNT[k].name};break}
 case'up':SND.up();lesson=null;shout('Up you get!','',.9);break;
 case'smash':SND.smash();{const [x,y]=spot(r,e.q.e,e.q.t,0);burst(x,y,.8,12,6)}break;
 case'topple':SND.topple();shout('TIMBER!','',1,'#ffe27a');shake=calm?0:.25;for(let k=0;k<14;k++)burst(...spot(r,e.q.e,e.q.t,(k%5-2)*.8),1.6,1,3);break;
 case'ride':SND.ride();shout(e.q.k==='ladder'?'Wheee!':'All aboard!','',.9);break;
 case'letter':SND.letter(e.n);burst(e.x,e.y,1,6,3,'#d9282b');swing=1;break;case'word':SND.word();shout(e.w+'!',WORDS[e.w].say,1.9,'#ffe27a');flash=calm?.1:.35;flashC='#ffe27a';break;case'self':{const s=spotOn(e.f.x,e.f.y,1);pop('I found the way!',W/2,H*.45,{s:18})}break;
 case'knock':SND.knock(panOf(e.h.x,e.h.y));if(e.h.near<20)for(let k=0;k<5;k++)bit('star',e.h.x,e.h.y,2,{vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,vz:3,s:.16});if(e.why==='bonk'||e.why==='bowled'||e.why==='shelf'){const s=spotOn(e.h.x,e.h.y,2.6);if(s.z>1)pop({bonk:'Bonk!',bowled:'Strike!',shelf:'Squash!'}[e.why],clamp(s.x,60,W-60),clamp(s.y,ST+150,H-SB-80),{s:26})}break;
 case'miss':if(e.h.near<16){const [x,y]=atMe(2.6);pop('They missed the corner!',W/2,H*.5,{s:17})}break;
 case'dodge':{const [x,y]=atMe(2.4);pop(e.how==='under'?'Under!':'Over!',x,y,{s:22,c:'#ffe27a'})}break;case'step':SND.scoop(1);{const [x,y]=atMe(2.4);pop('Step!',x,y,{s:20})}break;
 case'spawn':{const h=e.h,k=h.k==='boss'?'boss'+h.b:h.k;if(h.fix===undefined&&h.k!=='law'){ribbon={k,a:0,name:h.k==='boss'?BOSS[h.b].name:HUNT[k].name,big:h.k==='boss'};if(h.k==='boss')SND.growl()}break}
 case'pop':SND.pop(panOf(e.h.x,e.h.y));meet('popup');break;case'ring':SND.ring(panOf(e.h.x,e.h.y));meet('phone');break;case'mute':SND.stamp();pop('Hung up!',W/2,H*.45,{s:24});meet('phone');break;case'sing':SND.sing(panOf(e.h.x,e.h.y));meet('verse');break;case'unmask':SND.pop(0);meet('tale');shout(e.bad?'A wolf!':'I knew it!','',1);break;case'wake':meet('law');if(e.h.near<30)SND.law(panOf(e.h.x,e.h.y),1);break;
 case'aim':if(e.h.near<44){SND.growl();aimT=1}break;case'crash':shake=calm?0:e.h.near<25?.3:.1;SND.topple();burst(e.h.x,e.h.y,1.4,14,6);break;
 case'spill':shout(e.n>1?'It dropped '+e.n+'!':'It dropped one!','',1.1,'#ffe27a');SND.scoop(3);break;case'emptied':pop('It is empty!',W/2,H*.4,{s:24});break;case'last':shout('It wants to go home','Fetch the First Loan',2.6,'#ffe27a');break;case'shelved':SND.stamp();break;case'loan':SND.word();shout('Got you, old thing','to a lamp',2);break;
 case'brolly':SND.smash();shout('Umbrella!','',.9);break;case'tuba':SND.caught();shout('OOMPAH!','',1,'#ffe27a');break;case'splash':SND.splash();puff(p.x,p.y,4);break;case'cake':SND.cake();if(!e.good)pop('So full…',W/2,H*.45,{s:20});break;
 case'gatewarn':case'gate':{const [x,y]=spot(r,e.shut??e.e,8,0);if(Math.hypot(x-p.x,y-p.y)<34)SND.gate()}break;case'wind':hiss(500,1.6,.16,{to:1300,in:.5});break;case'lampgo':pop('The lamp moves on',W/2,H*.5,{s:16});break;
 case'over':over(e);break}};
let sideTo=[-1,1],pn=0,pnT=0,shake=0,slowFor=0,aimT=0;
const meet=k=>{if(!G.met[k]){G.met[k]=1}};
const over=e=>{if(big?.t!=='')big=null;mode='after';endT=0;ptr=null;inp={dx:0,duck:false,leap:false};if(e.won||e.why==='home'){SND.won();SND.clap()}else SND.lost();shout(e.why==='home'?'Home':e.why==='all'?'Everybody out!':e.why==='time'?'Closing time!':'Stamped!',r.saved+' of '+r.total+' out',9,e.won?'#ffe27a':CREAM);settle()};
/* counted and saved at once, so that nothing is lost if they leave now */
const settle=()=>{const st=r.st,w=won(r),pen=Math.round(r.pennies)+(w?20:0);let bitsNow=0;if(w)bitsNow|=1;if(r.saved>=r.total)bitsNow|=2;if(DARES[st.dare][1](r)&&(w||st.dare!=='caught0'&&st.dare!=='bump0'&&st.dare!=='bump1'))bitsNow|=4;G.pen+=pen;G.rounds++;G.out+=r.saved;const res=shown={w,pen,saved:r.saved,total:r.total,need:r.need,why:r.over,bits:bitsNow,old:0,night:G.night>=0,at:G.at,dare:DARES[st.dare][0],fresh:false};
 if(G.night>=0){if(w){G.best=Math.max(G.best,G.night+1);G.night++}}else{res.old=G.st[G.at]||0;G.st[G.at]=res.old|bitsNow;const firstWin=w&&!(res.old&1);res.fresh=firstWin;if(firstWin){const L=choices();if(L.length)G.pend={L}}if(w&&st.boss===5){if(!G.end)G.fin=1}else if(w&&G.at===G.open&&G.open<STAGES.length-1){G.open++;G.at=G.open}else if(w&&G.at<G.open)G.at++}
 G.fail=w?0:G.fail+1;/* losing makes the next try kinder, at night too */
 if(!G.pages.includes('blot')&&stamps()>=24){G.pages.push('blot');res.join='blot'}save()};
const choices=()=>{const R=rng(G.seed+G.at*977+G.rounds),L=[];for(const k of ['shoes','bag','mark']){const q=GEAR.filter(i=>i.k===k&&!G.gear.includes(i.id));if(q.length)L.push(q[R()*q.length|0].id)}while(L.length<3){const q=GEAR.filter(i=>!G.gear.includes(i.id)&&!L.includes(i.id));if(!q.length)break;L.push(q[R()*q.length|0].id)}return L};

/* ---- the thumb: tap to leap, hold to slide low, sideways to steer. Never up or down: that belongs to the feed ---- */
const reach=()=>.037*clamp(390/W,.7,1.1);
const down=e=>{if(e.button>0)return;wake();if(ptr)letGo(false);if(mode==='after'){if(endT>1.1)ptr={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,t:performance.now(),m:'',end:1};return}if(mode==='card'||mode==='end')return;touched=true;lastIn=e.pointerType==='mouse'?'mouse':'touch';const res=held;held=false;const st=mode==='wait';if(st)go();ptr={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,t:performance.now(),m:'',st,res};try{cv.setPointerCapture(e.pointerId)}catch(q){}/* it is not a slide yet: that takes a moment of holding, see tick() */};
const move=e=>{if(!ptr||e.pointerId!==ptr.id)return;const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y,ax=Math.abs(dx),ay=Math.abs(dy);if(ay>8&&ay>ax&&performance.now()-ptr.t<250){taken();return}/* later than that a thumb may drift; the feed says so itself when it wants the finger */if(!ptr.m&&ax>7){ptr.m=performance.now()-ptr.t>190?'low':'side';if(ptr.m==='side')inp.duck=false}if(ptr.end)return;if(ptr.m){inp.dx+=(e.clientX-ptr.lx)*reach();}ptr.lx=e.clientX};
const lift=e=>{if(!ptr||e.pointerId!==ptr.id)return;if(ptr.end){const tap=Math.abs(e.clientX-ptr.x)<14&&Math.abs(e.clientY-ptr.y)<14;ptr=null;if(tap)result();return}/* the touch that wakes a run that stood still does only that */letGo(ptr.m!=='side'&&!(ptr.res&&!inp.duck))};
const letGo=leap=>{ptr=null;inp.duck=false;if(leap&&mode==='run')inp.leap=true};
/* the feed took the finger: nothing it began counts, and the run stands still until the next touch */
const taken=()=>{if(!ptr)return;const st=ptr.st;ptr=null;inp={dx:0,duck:false,leap:false};r.p.tx=clamp(r.p.tx,-1.75,1.75);if(mode==='run'){if(st&&r.t<.7){/* this touch had only just set us off: back to the start, hand and all */newRound();touched=false;return}held=true}};
const keys={};let lastIn=Page.innerWidth>=700&&window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches?'key':'touch';const key=e=>{const k=e.key.toLowerCase(),d=e.type==='keydown';if(e.ctrlKey||e.metaKey||e.altKey)return;const n=k==='arrowleft'||k==='a'?-1:k==='arrowright'||k==='d'?1:0,up=k==='arrowup'||k==='w'||k===' ',dn=k==='arrowdown'||k==='s';if(!d){if(n)keys[n]=0;if(dn)inp.duck=false}if((k==='escape'||k==='p')&&mode==='run'){if(d&&!e.repeat){held=!held;inp={dx:0,duck:false,leap:false}}return}if(mode==='card'||mode==='end'){if(d&&!e.repeat){if(n)sheetTurn(n);else if(k==='escape')closeCard()}return}if(!n&&!up&&!dn&&k!=='enter')return;if(D.activeElement?.tagName==='BUTTON'&&(k===' '||k==='enter'))return;e.preventDefault();if(d&&e.repeat)return;wake();if(d&&mode==='after'){if(endT>1.1)result();return}lastIn='key';if(d&&held){held=false;if(!dn&&!n)return}if(d&&mode==='wait'){go()}touched=true;if(n){keys[n]=d?performance.now():0;if(d)inp.dx+=n*1.25}if(up&&d)inp.leap=true;if(dn)inp.duck=d};
const heldKeys=dt=>{for(const n of [-1,1])if(keys[n]&&performance.now()-keys[n]>150)inp.dx+=n*dt*11};
/* the first time each move is needed, time slows down and a hand shows it */
const hints=dt=>{const p=r.p;hintOn='';let s=1;if(mode==='run'&&!p.sat&&r.pe>=0){const sg=p.d<2?1:-1;for(const q of r.props)if(q.e===r.pe){const d=(q.t-along(p))*sg,k=q.k==='sign'?'hold':q.k==='pile'||q.k==='trolley'?'tap':'';if(k&&(G.hint[k]||0)<3&&d>0&&d<5.4){if(k==='tap'&&p.z>.1||k==='hold'&&p.duck)continue;hintOn=k;s=d<3.4?.16:.4;if(!q.told){q.told=1}}else if(k&&q.told&&d<0&&!q.counted){q.counted=1;if((G.hint[k]||0)<3)G.hint[k]=(G.hint[k]||0)+1}}
  if(!hintOn&&(G.hint.side||0)<3&&r.first&&p.s>SP-6.5&&p.s<SP-2.4&&!p.q){const i=p.i+DX[p.d],j=p.j+DY[p.d];if(!isOpen(r,i,j,p.d)&&!p.want){hintOn='side';sideTo=[-1,1].filter(q=>isOpen(r,i,j,p.d+q));s=p.s>SP-4.6?.12:.45;if(r.sideAt!==i+','+j){r.sideAt=i+','+j;G.hint.side=(G.hint.side||0)+1}}}}
 slow=lerp(slow,slowFor>0?.35:s,s<slow?.3:.16);slowFor=Math.max(0,slowFor-dt);if(mode==='wait'&&!touched&&waitT>1.8)hintOn='tap';hintT=hintOn?hintT+dt:0};

/* ---------- what lies over the picture ---------- */
const txt=(g,t,x,y,s,c=CREAM,al='center',ed=INK,wt=900)=>{g.font=`${wt} ${s}px ${FONT}`;g.textAlign=al;g.lineJoin='round';if(ed){g.lineWidth=Math.max(4,s*.24);g.strokeStyle=ed;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)};
const plate=(g,x,y,w,h,c,b=INK,rr=10,ed=3)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,rr):g.rect(x,y,w,h);g.fillStyle=c;g.fill();if(ed){g.lineWidth=ed;g.strokeStyle=b;g.stroke()}};
const put2=(g,p,x,y,h,al=1)=>{const k=Math.min(h/p.h,h*1.12/p.w);h=p.h*k;g.globalAlpha=al;g.drawImage(p.c,x-p.w*k/2,y-h/2,p.w*k,h);g.globalAlpha=1};
const hud=(g,dt)=>{const p=r.p,C=PAL[r.F],y=ST+10,run=mode==='run'||mode==='after';{/* a veil, so that nothing up there gets in the way of reading */const q=g.createLinearGradient(0,0,0,y+104);q.addColorStop(0,C.sky[0]);q.addColorStop(1,C.sky[0]+'00');g.globalAlpha=.7;g.fillStyle=q;g.fillRect(0,0,W,y+104);g.globalAlpha=1}
 /* the clock */const cx=36,cy=y+25,left=clamp(r.left/r.st.t,0,1),hot=r.left<15&&mode==='run';g.save();if(hot){const k=1+Math.sin(tm*9)*.06;g.translate(cx,cy);g.scale(k,k);g.translate(-cx,-cy)}oval(g,cx,cy,26,26,INK);oval(g,cx,cy,22.5,22.5,CREAM);g.fillStyle=hot?'#d9282b':C.ui;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,22.5,-PI/2,-PI/2+TAU*left);g.fill();oval(g,cx,cy,14.5,14.5,CREAM);g.font='900 15px '+FONT;g.textAlign='center';g.fillStyle=INK;g.fillText(Math.ceil(r.left),cx,cy+5.5);g.restore();
 /* a face for everyone in the building. Those who are out are inked in; the little flag is how many you need */
 const n=r.total,x0=72,x1=W-64,sp=Math.min(27,(x1-x0-16)/n),wd=sp*n+14;plate(g,x0,y+4,wd,42,'rgba(251,240,214,.93)');for(let k=0;k<n;k++){const X=x0+7+sp*(k+.5),out=k<r.saved,car=!out&&k<r.saved+p.carry.filter(f=>!f.loan).length,b=out?1+Math.max(0,deliverT-.12*(r.saved-k))*.35:1;if(out)put2(g,face(r.home?.[k]??k%10,'joy'),X,y+24,27*b);else if(car){put2(g,face(p.carry.filter(f=>!f.loan)[k-r.saved]?.look??k%10),X,y+24,23,.95);g.fillStyle=C.sp[2];g.fillRect(X-7,y+38,14,3.5)}else{oval(g,X,y+26,7.5,7.5,'rgba(31,28,51,.26)');g.fillStyle='rgba(31,28,51,.26)';g.fillRect(X-6,y+13.5,12,7)}}
 const fx=x0+7+sp*r.need;g.fillStyle=INK;g.fillRect(fx-1.3,y+1,2.6,46);g.fillStyle=r.saved>=r.need?'#1f8f66':'#d9282b';g.beginPath();g.moveTo(fx,y-1);g.lineTo(fx+13,y+4.5);g.lineTo(fx,y+10);g.fill();
 /* the word */if(run){const L=r.word.length,s=21,wx=W/2-L*(s+3)/2;swing=Math.max(0,swing-dt*2);for(let k=0;k<L;k++){const on=k<r.got,q=k===r.got-1?swing:0,X=wx+k*(s+3);g.save();g.translate(X+s/2,y+66);g.scale(1+q*.6,1+q*.6);plate(g,-s/2,-s/2,s,s,on?CREAM:'rgba(31,28,51,.42)',on?INK:'rgba(251,240,214,.7)',4,2);g.font='900 15px '+FONT;g.textAlign='center';g.fillStyle=on?'#d9282b':'rgba(251,240,214,.85)';g.fillText(r.word[k],0,5.4);g.restore()}
  let k=0;for(const w in r.fx)if(r.fx[w]>0&&WORDS[w].t>1){const q=r.fx[w]/WORDS[w].t,Y=y+88+k*22;plate(g,W/2-60,Y,120,17,INK,INK,8,0);plate(g,W/2-58,Y+2,116*q,13,'#f4b63f',INK,6,0);g.font='900 13px '+FONT;g.textAlign='center';g.fillStyle=CREAM;g.lineWidth=3;g.strokeStyle=INK;g.strokeText(w,W/2,Y+13);g.fillText(w,W/2,Y+13);k++}}
 /* those who can still come for you, and pennies */if(run){if(r.helpers>0)plate(g,9,y+55,r.helpers*20+10,29,'rgba(251,240,214,.88)',INK,9,3);for(let k=0;k<r.helpers;k++){put2(g,page('cheer',(k*4+3)%10,0),24+k*20,y+69,27)}}
 pnT=Math.max(0,pnT-dt);if(run){const X=W-14,Y=y+66;g.font='900 16px '+FONT;const t=''+Math.round(shownPen),w=g.measureText(t).width;txt(g,t,X,Y+6,16+pnT*4,'#ffe27a','right');const P2=thing('penny');g.drawImage(P2.c,X-w-26,Y-10,20,20)}
 if(mode==='run')signpost(g,y+(Object.values(r.fx).some(v=>v>0)?116:92));dangers(g);
 for(const q of pops){q.a+=dt;const k=q.a/q.life;if(k<1){const s=q.s*(k<.15?.6+k*2.7:1);g.globalAlpha=Math.min(1,(1-k)*2.5);txt(g,q.t,q.x,Math.max(y+(Object.values(r.fx).some(v=>v>0)?172:148)+s,q.y+q.vy*k),s,q.c);g.globalAlpha=1}}pops=pops.filter(q=>q.a<q.life);
 if(ribbon&&mode==='run'){ribbon.a+=dt;const a=ribbon.a,L=2.3;if(a>L)ribbon=null;else{const k=Math.min(1,a*5)*Math.min(1,(L-a)*5),w=Math.min(W-40,300),X=W/2-w/2+(1-k)*W,Y=Math.min(H-SB-150,V.hz+EYE*V.f/BACK+34);plate(g,X,Y,w,50,ribbon.big?'#d9282b':INK,CREAM,6,3);put2(g,portrait(ribbon.k),X+38,Y+20,70);g.font=`900 ${ribbon.big?22:19}px ${FONT}`;g.textAlign='left';g.fillStyle=CREAM;g.fillText(ribbon.name,X+76,Y+32,w-86)}}
 if(big){big.a+=dt;const k=big.a/big.life;if(k>=1)big=null;else{const s0=big.a<.14?.5+big.a*4:1+Math.max(0,.2-big.a)*.3,m=Math.min(46,W/ (big.t.length*.62));g.globalAlpha=Math.min(1,(1-k)*4);g.save();g.translate(W/2,V.hz-(mode==='after'?40:18));g.rotate(-.035);g.scale(s0,s0);txt(g,big.t,0,0,m,big.c);if(big.sub)txt(g,big.sub,0,m*.62+6,19);g.restore();g.globalAlpha=1}}
 if(lesson&&p.sat>0&&mode==='run'){lesson.a+=dt;const k=Math.min(1,lesson.a*6),w=Math.min(W-36,330),h=92,X=W/2-w/2,Y=lerp(V.hz-20,V.hz-90,k);g.globalAlpha=k;plate(g,X,Y,w,h,CREAM,INK,8,4);put2(g,portrait(lesson.k),X+46,Y+h/2-4,94);g.fillStyle='#d9282b';g.font='900 17px '+FONT;g.textAlign='left';g.fillText(lesson.name,X+94,Y+26);g.fillStyle=INK;wrap(g,lesson.rule,X+94,Y+47,w-106,18,'600 15px '+FONT);g.globalAlpha=1}
 if(held){g.fillStyle='rgba(31,28,51,.5)';g.fillRect(0,0,W,H);const X=W/2,Y=V.hz+120;oval(g,X,Y,46,46,INK);oval(g,X,Y,41,41,CREAM);g.fillStyle=C.ui;g.beginPath();g.moveTo(X-13,Y-21);g.lineTo(X+24,Y);g.lineTo(X-13,Y+21);g.fill()}
 else if(hintOn)(lastIn==='key'?cap:hand)(g,hintOn)};
const wrap=(g,t,x,y,w,lh,f)=>{g.font=f;let l='';for(const q of t.split(' ')){const u=l?l+' '+q:q;if(g.measureText(u).width>w&&l){g.fillText(l,x,y);y+=lh;l=q}else l=u}g.fillText(l,x,y);return y};
/* the sign at the next crossing: left, on, right, and who or what is that way */
const signpost=(g,y)=>{const p=r.p,d=p.q?0:SP-p.s;if(p.sat||r.over)return;if(p.q||p.s<3){V.sg=null;return}if(!V.sg||(tm*6|0)!==V.sgT){V.sg=signs(r);V.sgT=tm*6|0}const S=V.sg,a=clamp((13-d)/2.5,0,1);if(a<=0)return;const w=Math.min(96,(W-36)/3),h=50;g.save();g.translate(0,(1-a)*-14);g.globalAlpha=a;
 S.forEach((s,k)=>{if(!s)return;const X=W/2+(k-1)*(w+8)-w/2,on=p.want===k-1&&(p.want||d<6),C=PAL[r.F];g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(X+18,y-9);g.lineTo(X+18,y);g.moveTo(X+w-18,y-9);g.lineTo(X+w-18,y);g.stroke();
  plate(g,X,y,w,h,on?'#ffe27a':CREAM,INK,7,3.5);g.save();const ax=k===0?X+15:k===2?X+w-15:X+w/2,ay=k===1?y+12:y+h/2;g.translate(ax,ay);g.rotate(k===0?-PI/2:k===2?PI/2:0);g.fillStyle=C.ui;g.beginPath();g.moveTo(0,-9);g.lineTo(9,2);g.lineTo(3.6,2);g.lineTo(3.6,9);g.lineTo(-3.6,9);g.lineTo(-3.6,2);g.lineTo(-9,2);g.fill();g.restore();
  const I=[];if(s.friend<90)I.push([s.friend,s.loan?portrait('boss5'):face(s.look??0,'oh'),0,s.fake]);if(s.lamp<90)I.push([s.lamp-(p.carry.length?.5:0),lampPic(),1]);if(s.tile<2)I.push([s.tile+.5,tilePic(r.word[r.got]||'A'),2]);I.sort((a,b)=>a[0]-b[0]);if(s.who)I.unshift([0,portrait(s.who),3]);const L=I.slice(0,2),bx=k===0?X+w*.6:k===2?X+w*.4:X+w/2,by=k===1?y+34:y+h/2;
  L.forEach((q,i)=>{const u=k===1?25:32,sz=q[2]===3?u*1.15:u*(q[0]<1?1:.8);const ix=bx+(L.length>1?(i-.5)*30:0);if(q[2]===3){oval(g,ix,by,sz*.52,sz*.52,'#d9282b')}put2(g,q[1],ix,by,sz*(q[2]===3?.9:1),a);if(q[3]){g.fillStyle='#7d4197';g.fillRect(ix+8,by+6,11,5)}g.globalAlpha=a})});g.restore()};
/* who is behind you: their faces rise at the bottom edge as they come near */
const dangers=g=>{const p=r.p;if(mode!=='run'||p.sat)return;for(const h of r.hunt){if(h.gone||h.fix!==undefined||h.stun>0||h.st==='sleep'||h.k==='set'||h.k==='cook'||h.near>17||r.fx.FREEZE>0||r.fx.DISCO>0)continue;const dx=h.x-p.x,dy=h.y-p.y,f=dx*cam.sn+dy*cam.cs;if(f>-1.5)continue;const near=clamp(1-(h.near-2)/15,0,1),s=lerp(34,64,near),x=clamp(W/2+(dx*cam.cs-dy*cam.sn)*26,44,W-44),y=H-SB-26-s/2+Math.sin(tm*(8+near*14))*3*near;oval(g,x,y,s*.62,s*.62,INK);oval(g,x,y,s*.56,s*.56,near>.62?'#d9282b':'#f4b63f');put2(g,portrait(h.k==='boss'?'boss'+h.b:h.k),x,y,s*.98);g.fillStyle=INK;g.beginPath();g.moveTo(x,y-s*.86);g.lineTo(x+8,y-s*.66);g.lineTo(x-8,y-s*.66);g.fill()}};
const WORD={tap:'Tap',hold:'Hold',side:'Slide'};
/* on a keyboard: the key itself, going down */
const cap=(g,k)=>{const t=hintT%1.2,dn=k==='tap'?t<.25:t>.2,x=W/2,y=H-SB-64,L=k==='side'?sideTo.map(q=>q<0?'←':'→'):[k==='tap'?'space':'↓'],w=k==='tap'?150:58;L.forEach((s,i)=>{const X=x+(i-(L.length-1)/2)*74,q=dn&&(L.length<2||i===(hintT/1.2|0)%2)?6:0;plate(g,X-w/2,y-24,w,58,INK,INK,10,3);plate(g,X-w/2,y-32+q,w,54,q?'#ffe27a':CREAM,INK,10,4);g.fillStyle=INK;g.font='900 24px '+FONT;g.textAlign='center';g.fillText(s,X,y+3+q)});if(k==='hold')txt(g,'Hold',x,y-48,24,'#ffe27a')};
const hand=(g,k)=>{const t=hintT%1.5,x0=W/2,sd=k==='side'&&sideTo.length===1&&sideTo[0]<0?-1:1,y0=W>=700?H-SB-84:Math.min(H-SB-84,V.hz+300);let x=x0+34,y=y0,down=0;if(k==='tap'){down=t%.75<.22?1:0}else if(k==='hold'){down=1}else{down=t>.2&&t<1.25?1:0;const u=clamp((t-.3)/.7,0,1);x=x0+34+sd*(u*110-74);if(down){g.strokeStyle=CREAM;g.lineWidth=15;g.lineCap='round';g.globalAlpha=.75;g.beginPath();g.moveTo(x0-sd*74,y-14);g.lineTo(x-34,y-14);g.stroke();g.globalAlpha=1}}
 const px=x-34,py=y-14;txt(g,WORD[k],k==='hold'?px:x0,y0-(k==='hold'?74:62),26,'#ffe27a');
 if(k==='hold'){/* the finger stays down while the ring fills */const R=36,u=Math.min(1,hintT%1.5/1.1);g.lineCap='butt';for(const [c,w,e] of [[INK,16,1],[CREAM,9,1],['#d9282b',9,u]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(px,py,R,-PI/2,-PI/2+TAU*e);g.stroke()}}
 else if(down){for(const [R,w] of [[24,5],[34,3]]){g.strokeStyle=INK;g.lineWidth=w+4;g.beginPath();g.arc(px,py,R,0,TAU);g.stroke();g.strokeStyle='#ffe27a';g.lineWidth=w;g.beginPath();g.arc(px,py,R,0,TAU);g.stroke()}}
 g.save();g.translate(px,py+(down?0:-12));g.rotate(-.35);g.scale(1.15,1.15);g.lineWidth=4;P(g,'M-7,2 Q-8,-9 0,-9 Q8,-9 8,2 L9,24 Q13,18 19,21 Q22,17 28,21 Q32,18 37,24 Q42,40 36,58 L34,72 L2,72 Q-4,58 -14,48 Q-24,36 -16,31 Q-10,29 -6,36 Z',CREAM,INK);line(g,'M9,24 L10,36 M19,22 L20,34 M28,22 L28,34',INK,2.6);P(g,'M0,72 L36,72 L36,84 L0,84 Z','#d9282b',INK);g.restore()};

/* ---------- cards: one at a time, turned sideways, never scrolled ---------- */
let card=null,cardN=0;const sheet=()=>$('sheet');
const el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e};
const pix=(p,h)=>{const c=mk(p.c.width,p.c.height);c.getContext('2d').drawImage(p.c,0,0);c.style.height=h+'px';c.style.width=h*p.w/p.h+'px';return c};
const btn=(t,f,c='')=>{const b=el('button','btn '+c,t);b.type='button';b.addEventListener('click',()=>{wake();f()});return b};
const showCard=(name,...L)=>{card=name;if(mode!=='end')mode='card';const s=sheet();s.replaceChildren(...L.filter(Boolean));s.dataset.k=name;$('over').className=name==='end'?'bare':'';$('over').hidden=false;fitCard();ui()};
const fitCard=()=>{const s=sheet();s.style.transform='none';const room=H-ST-SB-16,h=s.offsetHeight,w=s.offsetWidth;$('over').style.paddingTop=ST+(card!=='end'&&h<room-60?66:8)+'px';const k=Math.min(1,room/h,(W-12)/w);s.style.transform=k<1?`scale(${k})`:'none'};
const closeCard=()=>{if(!card)return;if(card==='result'||card==='gift'||card==='end')return;card=null;$('over').hidden=true;newRound()};
const shut=()=>{card=null;$('over').hidden=true};
const head=(t,x=true)=>{const h=el('div','head');h.append(el('h2','',t));if(x){const b=btn('×',closeCard,'x');b.setAttribute('aria-label','Close');h.append(b)}return h};
const purse=()=>{const d=el('div','purse');d.append(pix(thing('penny'),22),el('b','',String(Math.round(G.pen))));return d};
/* after a round */
const TITLES={home:'It came home',all:'Everybody out!',time:'Closing time',caught:'Stamped!'};
const result=()=>{if(mode!=='after')return;const q=shown;if(G.fin&&!G.end&&q.at===STAGES.length-1&&q.w&&!q.night){finale();return}
 const top=el('div','top '+(q.w?'won':'lost'));top.append(el('h2','',q.w?TITLES[q.why]||'Out!':TITLES[q.why]||'Stamped!'),el('p','big',`${q.saved} of ${q.total} out`+(q.w?'':q.saved>=q.need?'. Now carry the First Loan to a lamp.':`. You need ${q.need}.`)));
 const row=el('div','stamps');const names=[['OUT',`${q.need} out`],['ALL','Everybody'],['DARE',q.dare]];if(!q.night)names.forEach(([a,b],k)=>{const on=(q.bits|q.old)>>k&1,now=q.bits>>k&1&&!(q.old>>k&1),d=el('div','st'+(on?' on':'')+(now?' now':''));d.style.setProperty('--d',.25+k*.32+'s');const s=el('span','ink',a);d.append(s,el('small','',b));row.append(d);if(now)setTimeout(()=>{if(card==='result'&&!off)SND.stamp()},250+k*320)});
 const pay2=el('div','purse');pay2.append(pix(thing('penny'),24),el('b','','+'+q.pen),el('span','','you have '+Math.round(G.pen)));
 let line='';if(q.join)line='Blot has seen your stamps and wants to run too.';else if(q.fresh&&q.at%4===3&&G.at>q.at)line='Miss Tarry: “'+FLOORS[STAGES[G.at].F].say+'”';else if(q.fresh)line=TARRY[q.at]?'Miss Tarry: “'+TARRY[q.at]+'”':'';else if(!q.w&&G.fail>=2)line='Next time one more friend is ready to come for you.';
 const b=el('div','btns');if(G.pend)b.append(btn('Open the lost property box',gift,'main'));else{b.append(btn(q.w?(q.night?'Next night':q.at===G.at?'Again':'On we go'):'Again',()=>{shut();newRound()},'main'))}
 showCard('result',top,row,pay2,line&&el('p','say',line),b)};
const TARRY={0:'Oh good. You run. The last one walked.',1:'Every book here was borrowed once. Most of them take it personally.',2:'You may have seen something large at the back. Pay it no attention.',4:'The cakes are not from our kitchen. We have no kitchen.',5:'I said pay it no attention.',6:'It? What it? I said nothing about an it.',8:'If a poem looks at you, look away. It is only polite.',9:'I opened this library myself, you know. On a Monday. In the morning.',10:'Lovely, that first morning. One loan. Just the one.',12:'You didn’t happen to read the date in it? No? Good. No reason.',13:'I am not hiding. I am dusting.',14:'It is walking faster, isn’t it.',16:'I had the shelves put on wheels. So that things would be harder to find.',17:'Why would I want a thing not to be found? What a question.',18:'All right. I know which book it is.',20:'I only wanted to finish the last chapter.',21:'And then it was late. And then it was very late.',22:'It is up there. Would you bring it to me? I will wait at the desk.'};
/* lost property: three things, take one */
const gift=()=>{const L=G.pend?.L||[];if(!L.length){shut();newRound();return}const g=el('div','gifts');for(const id of L){const it=GEAR.find(q=>q.id===id),b=el('button','gift');b.type='button';b.append(pix(gearPic(id),74),el('b','',it.name),el('span','',it.say));b.addEventListener('click',()=>{G.gear.push(id);G.pend=null;const s=it.k==='mark'&&G.wear.mark&&!G.wear.mark2&&G.open>=12?'mark2':it.k;if(!G.wear[s]||it.k!=='mark')G.wear[s]=id;save();SND.yes();shut();newRound()});g.append(b)}showCard('gift',head('Lost property: take one',false),g)};
const KIND={shoes:'Shoes',bag:'Bag',mark:'Bookmark'};
/* who runs */
const cast2=(n=PAGES.findIndex(p=>p.id===G.page))=>{const N=PAGES.length;cardN=(n+N)%N;const q=PAGES[cardN],own=G.pages.includes(q.id),hid=q.end&&!G.end;const mid=el('div','one');const pc2=pix(page('cheer',cardN,0),190);if(!own)pc2.className='dim';if(hid)pc2.className='shadow';mid.append(btn('‹',()=>{SND.tick();cast2(cardN-1)},'arr'),pc2,btn('›',()=>{SND.tick();cast2(cardN+1)},'arr'));
 const b=el('div','btns');if(own)b.append(btn(G.page===q.id?'Running':'Run as '+q.name,()=>{G.page=q.id;save();SND.yes();closeCard()},'main'));else if(q.price){const c=btn(`${q.price} pennies`,()=>{if(G.pen<q.price){SND.no();return}G.pen-=q.price;G.pages.push(q.id);G.page=q.id;save();SND.word();cast2(cardN)},'main');if(G.pen<q.price)c.classList.add('poor');b.append(c)}else b.append(el('p','say',q.stamps?`Comes by when you have ${q.stamps} stamps. You have ${stamps()}.`:'At the desk, for now.'));
 const h=head('Who runs?');h.insertBefore(purse(),h.lastChild);showCard('cast',h,mid,el('h3','',hid?'?':q.name),el('p','feel',hid?'Somebody who used to be late for everything.':q.feel),b)};
/* what you wear */
let kind='shoes',pick='';const bag=(k=kind)=>{kind=k;const h=head('Lost property');h.insertBefore(purse(),h.lastChild);const tabs=el('div','tabs');for(const q of ['shoes','bag','mark'])tabs.append(btn(KIND[q]+(q==='mark'&&G.open>=12?'s':''),()=>{SND.tick();pick='';bag(q)},q===k?'on':''));const g=el('div','grid'+(k==='mark'?' small':''));const L=GEAR.filter(i=>i.k===k),worn=i=>Object.values(G.wear).includes(i);if(!L.some(i=>i.id===pick))pick=G.wear[k]||L[0].id;
 for(const it of L){const own=G.gear.includes(it.id),b=el('button','slot'+(worn(it.id)?' worn':'')+(it.id===pick?' pick':'')+(own?'':' no'));b.type='button';b.setAttribute('aria-label',it.name);b.append(pix(gearPic(it.id),k==='mark'?40:50));b.addEventListener('click',()=>{const same=pick===it.id;pick=it.id;if(own){if(worn(it.id)){if(same)for(const s in G.wear)if(G.wear[s]===it.id)G.wear[s]=''}else if(k==='mark'&&G.open>=12&&G.wear.mark&&!G.wear.mark2)G.wear.mark2=it.id;else if(k==='mark'&&G.open>=12&&G.wear.mark){G.wear.mark=G.wear.mark2;G.wear.mark2=it.id}else G.wear[k]=it.id;SND.yes();save()}else SND.tick();bag(k)});g.append(b)}
 const it=GEAR.find(i=>i.id===pick),own=G.gear.includes(pick),price=gearPrice(),info=el('div','info'),t=el('div');t.append(el('b','',it.name),el('span','',it.say));info.append(t);if(!own){const c=btn(price+'',()=>{if(G.pen<price){SND.no();return}G.pen-=price;G.gear.push(pick);G.wear[k==='mark'&&G.wear.mark&&!G.wear.mark2&&G.open>=12?'mark2':k]=pick;save();SND.word();bag(k)},'buy');c.prepend(pix(thing('penny'),20));if(G.pen<price)c.classList.add('poor');info.append(c)}else info.append(el('i','',worn(pick)?'on':'off'));showCard('bag',h,tabs,g,info)};
const gearPrice=()=>120+G.gear.length*25;
/* the whole building, cut open */
const house=()=>{const h=head(G.end?`${stamps()} of 72 stamps`:'The building');const g=el('div','house');for(let F=5;F>=0;F--){const row=el('div','floor');row.style.setProperty('--c',PAL[F].ui);row.append(el('span','nm',F*4<=G.open?FLOORS[F].name:'?'));for(let n=0;n<4;n++){const k=F*4+n,ok=k<=G.open,b=el('button','room'+(ok?'':' shut')+(k===G.at&&G.night<0?' here':'')+(n===3?' boss':''));b.type='button';b.setAttribute('aria-label',FLOORS[F].name+' '+(n+1));const s=G.st[k]||0;if(ok){if(n===3)b.append(pix(portrait('boss'+F),26));const d=el('span','dots');for(let q=0;q<3;q++)d.append(el('i',s>>q&1?'on':''));b.append(d);b.addEventListener('click',()=>{G.at=k;G.night=-1;G.fail=0;save();SND.yes();closeCard()})}else b.disabled=true;row.append(b)}g.append(row)}
 const b=el('div','btns two');if(G.end)b.append(btn('Night shift '+(Math.max(G.night,G.best,0)+1),()=>{G.night=Math.max(G.night,G.best,0);save();SND.yes();closeCard()},'main'));if(Object.keys(G.met).length)b.append(btn('Who is who',()=>{SND.tick();whos(0)}));if(G.end)b.append(btn('The ending',()=>{shut();finale()}));showCard('house',h,g,b)};
const whos=n=>{const L=[...Object.keys(HUNT),...BOSS.map((b,i)=>'boss'+i)];cardN=(n+L.length)%L.length;const k=L[cardN],q=k.startsWith('boss')?BOSS[+k[4]]:HUNT[k],met=G.met[k];const mid=el('div','one'),p2=pix(portrait(k),170);if(!met)p2.className='shadow';if(p2.offsetWidth>220||portrait(k).w>400){p2.style.width='200px';p2.style.height=200*portrait(k).h/portrait(k).w+'px'}mid.append(btn('‹',()=>{SND.tick();whos(cardN-1)},'arr'),p2,btn('›',()=>{SND.tick();whos(cardN+1)},'arr'));const h=head('Who is who');h.lastChild.replaceWith(btn('×',house,'x'));showCard('whos',h,mid,el('h3','',met?q.name:'?'),el('p','feel',met?q.rule:'You haven’t met. Yet.'))};
const sheetTurn=n=>{if(card==='cast'){SND.tick();cast2(cardN+n)}else if(card==='whos'){SND.tick();whos(cardN+n)}else if(card==='bag'){SND.tick();pick='';const K=['shoes','bag','mark'];bag(K[(K.indexOf(kind)+n+3)%3])}};
/* small pictures of the things you can wear */
const GP={
 spring:g=>{line(g,'M-26,-8 L26,-14 L-26,-22 L26,-28 L-26,-36',INK,9);line(g,'M-26,-8 L26,-14 L-26,-22 L26,-28 L-26,-36','#b9b4c4',4);shoe(g,'#2374ab',-34)},roller:g=>{for(const x of [-26,-2,24]){oval(g,x,-9,10,10,INK);oval(g,x,-9,5,5,'#f4b63f')}shoe(g,'#d9482b',-18)},slipper:g=>{P(g,'M-44,-4 L-44,-22 Q-10,-24 0,-44 Q34,-40 46,-14 L46,-4 Z','#d65f86',INK);oval(g,8,-42,13,12,INK);oval(g,8,-42,10,9,CREAM);P(g,'M-44,-4 L46,-4 L46,-11 L-44,-11 Z','#8a5a3c')},welly:g=>{P(g,'M-26,-92 L18,-92 L18,-40 Q46,-36 46,-8 L46,0 L-26,0 Z','#e8b62c',INK);P(g,'M-26,-92 L18,-92 L18,-80 L-26,-80 Z',CREAM,INK);line(g,'M-16,-70 L-16,-20',CREAM,5)},
 cleat:g=>{for(const x of [-30,-12,10,30])P(g,`M${x-5},-14 L${x+5},-14 L${x+3},0 L${x-3},0 Z`,CREAM,INK);shoe(g,'#1f8f66',-12);line(g,'M2,-34 L16,-26 M-6,-40 L8,-32',CREAM,4)},moon:g=>{P(g,'M-34,-86 Q-6,-96 22,-86 L24,-46 Q50,-42 50,-8 L50,0 L-36,0 Z','#cfd6e6',INK);for(const y of [-66,-46])line(g,`M-34,${y} L24,${y}`,INK,4);P(g,'M-36,-12 L50,-12 L50,0 L-36,0 Z','#5d6fc0',INK)},tap:g=>{shoe(g,'#1f1c33',-8);P(g,'M20,-8 L48,-8 L48,0 L20,0 Z','#f4b63f',INK);line(g,'M52,-20 L62,-26 M54,-8 L66,-6 M46,-38 L54,-48','#d9282b',5);line(g,'M-10,-42 L4,-34',CREAM,4)},
 satchel:g=>{line(g,'M-34,-60 Q0,-112 34,-60',INK,10);line(g,'M-34,-60 Q0,-112 34,-60','#c9793c',5);P(g,'M-44,-62 L44,-62 L44,-4 L-44,-4 Z','#c9793c',INK);P(g,'M-44,-62 L44,-62 L36,-30 L-36,-30 Z','#e29a58',INK);P(g,'M-7,-38 L7,-38 L7,-22 L-7,-22 Z','#f4b63f',INK)},ruck:g=>{P(g,'M-36,-86 Q0,-104 36,-86 L42,-4 L-42,-4 Z','#2f6b4a',INK);P(g,'M-36,-86 Q0,-104 36,-86 L38,-58 L-38,-58 Z','#5f8f55',INK);P(g,'M-26,-44 L26,-44 L26,-14 L-26,-14 Z','#dba531',INK);P(g,'M-44,-98 L44,-98 L44,-86 L-44,-86 Z','#d9482b',INK)},wheel:g=>{line(g,'M-14,-74 L-14,-104 L16,-104 L16,-74',INK,6);P(g,'M-36,-78 L38,-78 L38,-12 L-36,-12 Z','#2374ab',INK);for(const y of [-62,-46,-30])line(g,`M-26,${y} L28,${y}`,'#8fd4ea',4);for(const x of [-24,26]){oval(g,x,-7,9,9,INK);oval(g,x,-7,4,4,CREAM)}},lunch:g=>{line(g,'M-16,-62 Q0,-84 16,-62',INK,7);P(g,'M-44,-60 L44,-60 L44,-4 L-44,-4 Z','#d9282b',INK);P(g,'M-44,-60 L44,-60 L44,-42 L-44,-42 Z','#f0705c',INK);P(g,'M-8,-48 L8,-48 L8,-34 L-8,-34 Z','#f4b63f',INK);oval(g,0,-20,10,9,CREAM)},
 brolly:g=>{line(g,'M0,-92 L0,-12 Q0,0 12,0 Q20,-2 18,-12',INK,7);P(g,'M-52,-44 Q-46,-98 0,-100 Q46,-98 52,-44 Q38,-56 26,-44 Q12,-56 0,-44 Q-12,-56 -26,-44 Q-38,-56 -52,-44 Z','#7d4197',INK);line(g,'M-22,-52 Q-20,-84 0,-98 Q20,-84 22,-52','#f3a5b0',4)},kite:g=>{P(g,'M6,-104 L44,-58 L-4,-8 L-34,-66 Z','#f08a34',INK);P(g,'M6,-104 L44,-58 L4,-60 Z','#2f7fb5',INK);P(g,'M4,-60 L-4,-8 L-34,-66 Z','#fbf0d6',INK);line(g,'M-4,-8 Q-24,-4 -30,6 Q-38,-4 -48,2',INK,4)},tuba:g=>{P(g,'M-40,-90 Q-6,-112 26,-90 L14,-44 Q48,-32 40,-6 L-34,-6 Q-44,-34 -20,-44 Z','#3a2f55',INK);line(g,'M-26,-82 Q-6,-92 14,-82',CREAM,4);for(const y of [-30,-18])line(g,`M-22,${y} L26,${y}`,'#f4b63f',5)},
 ribbon:g=>strip(g,'#d65f86',s=>line(s,'M-8,-96 L-8,-24 M8,-96 L8,-24',CREAM,3)),tassel:g=>{strip(g,'#fbf0d6');line(g,'M0,-100 Q26,-112 30,-84',INK,5);P(g,'M22,-84 L38,-84 L42,-52 L18,-52 Z','#d9282b',INK)},corner:g=>{P(g,'M-40,-4 L-40,-84 L40,-4 Z','#f4b63f',INK);line(g,'M-30,-14 L-30,-58 M-30,-14 L14,-14',CREAM,5)},feather:g=>{P(g,'M-20,-4 Q-44,-60 24,-104 Q44,-54 0,-20 Z','#3fa08c',INK);line(g,'M-26,6 Q-6,-40 20,-92',INK,4);line(g,'M-10,-36 L-22,-44 M0,-54 L-14,-64 M2,-40 L18,-46',CREAM,4)},
 bell:g=>{P(g,'M-36,-22 Q-26,-32 -24,-60 Q-20,-88 0,-88 Q20,-88 24,-60 Q26,-32 36,-22 Z','#f4b63f',INK);oval(g,0,-14,9,9,INK);oval(g,0,-94,6,6,INK);line(g,'M-12,-60 Q-10,-74 -2,-78',CREAM,5)},tea:g=>{strip(g,'#fbf0d6');g.strokeStyle='#a8683a';g.lineWidth=7;g.beginPath();g.arc(2,-56,19,.3,5.9);g.stroke();oval(g,16,-24,4,4,'#a8683a')},clip:g=>{line(g,'M-14,-20 L-14,-78 Q-14,-94 2,-94 Q18,-94 18,-78 L18,-24 Q18,-8 4,-8 Q-6,-8 -6,-22 L-6,-70 Q-6,-78 2,-78 Q8,-78 8,-70 L8,-30',INK,12);line(g,'M-14,-20 L-14,-78 Q-14,-94 2,-94 Q18,-94 18,-78 L18,-24 Q18,-8 4,-8 Q-6,-8 -6,-22 L-6,-70 Q-6,-78 2,-78 Q8,-78 8,-70 L8,-30','#5d9ad8',5)},ear:g=>{P(g,'M-34,-98 L10,-98 L36,-72 L36,-4 L-34,-4 Z',CREAM,INK);P(g,'M10,-98 L36,-72 L10,-72 Z','#f4b63f',INK);line(g,'M-22,-54 L24,-54 M-22,-38 L24,-38 M-22,-22 L8,-22',INK,4)},
 receipt:g=>{P(g,'M-26,-100 L26,-100 L26,-6 L17,-14 L9,-6 L0,-14 L-9,-6 L-17,-14 L-26,-6 Z',CREAM,INK);line(g,'M-16,-84 L16,-84 M-16,-70 L8,-70 M-16,-56 L14,-56',INK,4);line(g,'M-14,-34 L-4,-26 L14,-44','#1f8f66',7)},ticket:g=>{P(g,'M-46,-66 L46,-66 L46,-50 Q36,-44 46,-36 L46,-18 L-46,-18 L-46,-36 Q-36,-44 -46,-50 Z','#f08a34',INK);line(g,'M20,-62 L20,-22',CREAM,3);g.fillStyle=INK;g.font='900 24px '+FONT;g.textAlign='center';g.fillText('GO',-12,-34)},flower:g=>{strip(g,'#eaf0d0');line(g,'M0,-12 L0,-56',INK,5);line(g,'M0,-28 Q12,-32 14,-42','#2f8a5a',6);for(let k=0;k<6;k++){const a=k/6*TAU;oval(g,Math.cos(a)*13,-68+Math.sin(a)*13,10,10,INK)}for(let k=0;k<6;k++){const a=k/6*TAU;oval(g,Math.cos(a)*13,-68+Math.sin(a)*13,7,7,'#d65f86')}oval(g,0,-68,7,7,'#f4b63f')}};
const shoe=(g,c,y)=>{g.save();g.translate(0,y);g.lineWidth=5;P(g,'M-40,-54 L-6,-54 Q-2,-34 22,-30 Q48,-26 48,-8 L48,0 L-42,0 Z',c,INK);P(g,'M-42,-8 L48,-8 L48,0 L-42,0 Z',CREAM,INK);P(g,'M-42,-54 L-6,-54 L-5,-44 L-41,-44 Z',pale(c,.5),INK);g.restore()},strip=(g,c,f)=>{g.lineWidth=5;P(g,'M-24,-104 L24,-104 L24,-4 L0,-18 L-24,-4 Z',c,INK);f&&f(g)};
const gearPic=id=>pic('gear'+id,()=>cut(130,126,64,112,g=>{g.lineWidth=5;GP[id](g)},4,1.6));
/* what is on screen when */
const ui=()=>{const w=mode==='wait'&&!r?.first&&(G.rounds>0);$('bar').hidden=!w;$('bar').className=W>700?'wide':'';if(w){const f=$('bWho');f.replaceChildren(pix(face(FOLKOF[G.page],'joy'),50));const b=$('bBag');b.replaceChildren(pix(gearPic(G.wear.shoes||G.wear.bag||G.wear.mark||'satchel'),46));const h=$('bHouse');h.replaceChildren(el('b','',G.night>=0?'☾'+(G.night+1):(STAGES[G.at].F+1)+'·'+(G.at%4+1)));$('bWho').classList.toggle('new',PAGES.some(q=>q.price&&!G.pages.includes(q.id)&&q.price<=G.pen));$('bBag').classList.toggle('new',G.gear.length<GEAR.length&&G.pen>=gearPrice())}drawMute()};
const drawMute=()=>{const m=$('mute');m.setAttribute('aria-pressed',mute?'true':'false');m.setAttribute('aria-label',mute?'Sound is off':'Sound is on');m.innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 9v6h4l6 5V4L7 9z" fill="#1f1c33"/>${mute?'<path d="M16 9l6 6M22 9l-6 6" stroke="#d9282b" stroke-width="2.6" stroke-linecap="round"/>':'<path d="M16.5 8.5a5 5 0 010 7M19 6a8.500 8.500 0 010 12" stroke="#1f1c33" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}</svg>`};

/* ---------- the ending ---------- */
let fin=null;const FIN=[
 ['It only wanted to be brought back.',0],['Miss Tarry opened it at the front, where the dates are. There was one date. There was one name.',1],['“M. Tarry,” she read. “First morning. Nine o’clock. That was me.”',1],['“I meant to finish it. Then it was late. Then it was very late. Then I built more library, so I wouldn’t have to look at it.”',2],['The fine was a penny a day. It came to rather a lot of days.',3],['So she paid it another way. She sat down under the lamp and read the last chapter. Out loud, to everybody.',4],['And all the wild books came and sat down and were quiet, because nobody had read to them for years.',5],['Everything is back where it belongs now. Except the cookbook. Nobody knows where the cookbook is.',6]];
const finale=()=>{mode='end';fin={n:0,a:0};shut();$('bar').hidden=true;nextFin(0)};
const nextFin=n=>{fin.n=n;fin.a=0;const last=n>=FIN.length-1;const b=el('div','btns');b.append(btn(last?'The end':'Go on',()=>{SND.tick();if(last){const f=!G.end;G.end=1;G.fin=1;if(!G.pages.includes('tarry'))G.pages.push('tarry');if(f&&G.night<0)G.night=0;save();shut();fin=null;mode='wait';SND.won();newRound();if(f){shout('Night shift','Miss Tarry runs too now',3,'#ffe27a')}}else nextFin(n+1)},'main'));showCard('end',el('p','tale',FIN[n][0]),b)};
const drawFin=(g,dt)=>{fin.a+=dt;const n=FIN[fin.n][1],A=Math.max(150,H-SB-26-($('sheet').offsetHeight||190)-ST),k=Math.min(1,fin.a*1.6),C=PAL[5],u=Math.min(1.3,W/390,A/440),fy=ST+A-205*u;setFloor(5);g.fillStyle=C.sky[1];g.fillRect(0,0,W,H);const pw=PW*.7;g.drawImage(pano,-420-Math.sin(tm*.05)*160,fy-Math.max(fy,PH*.7),pw,Math.max(fy,PH*.7));g.fillStyle=INK;g.fillRect(0,fy-4,W,4);g.fillStyle=C.floor;g.fillRect(0,fy,W,H-fy);const cx=W/2;
 const glow=n>=4;if(glow){g.fillStyle='rgba(255,240,170,.5)';g.beginPath();g.moveTo(cx-40*u,fy-190*u);g.lineTo(cx+40*u,fy-190*u);g.lineTo(cx+230*u,fy+110*u);g.lineTo(cx-230*u,fy+110*u);g.fill();oval(g,cx,fy+110*u,230*u,44*u,'rgba(255,246,200,.75)');g.fillRect(cx-2,0,4,0);g.fillStyle=INK;g.fillRect(cx-2,0,4,fy-230*u);put2(g,lampPic(),cx,fy-196*u,104*u)}
 const at=(p,x,y,h,o=0)=>{const q=h/p.h;g.save();g.translate(x,y);g.rotate(o);g.drawImage(p.c,-p.ox*q,-p.oy*q,p.w*q,h);g.restore()};const tar=(x,y,h)=>at(page('stand',10,1),x,y+Math.sin(tm*2)*2,h);
 if(n<4){/* the desk */at(beast('boss5',0,n===0?0:2),cx-(n===0?lerp(200,70,k):70)*u,fy+90*u,280*u,Math.sin(tm*2)*.015);at(n===0?page('cheer',10,(tm*3|0)%2):page('stand',10,0),cx+108*u,fy+44*u,150*u);g.lineWidth=5;const X=cx+20*u,Y=fy+52*u;plate(g,X,Y,170*u,66*u,'#8a4b2a',INK,6,5);plate(g,X-10*u,Y-13*u,190*u,18*u,'#c47a42',INK,5,5);at(page('run',FOLKOF[G.page],0),cx-118*u,fy+170*u,130*u);if(n===3){const d=Math.min(1,fin.a/1.6);txt(g,Math.round(14975*d).toLocaleString('en-US'),cx,fy-150*u,58*u,'#ffe27a')}if(n===1||n===2){plate(g,cx+22*u,fy-190*u,150*u,92*u,CREAM,INK,8,5);g.fillStyle='#d9282b';g.font=`900 ${17*u}px ${FONT}`;g.textAlign='center';g.fillText('DAY ONE',cx+97*u,fy-160*u);g.fillStyle=INK;g.font=`900 ${20*u}px ${FONT}`;g.fillText('M. Tarry',cx+97*u,fy-128*u)}}
 else{at(beast('boss5',0,2),cx,fy+62*u,190*u,Math.sin(tm)*.01);tar(cx,fy+104*u,120*u,1);const L=['flock','dict','atlas','mag','verse','law','phone','thrill','tale','popup'];const m=n===4?3:L.length;for(let i=0;i<m;i++){const q=n===4?1:clamp(fin.a*2.4-i*.25,0,1),sd=i%2?1:-1,row=i>>1,x=cx+sd*(80+row*24*clamp((W/2-46*u-80*u)/(96*u),0,1))*u+sd*(1-q)*200,y=fy+(66+row*34)*u,h=(L[i]==='flock'||L[i]==='mag'?46:92)*u;at(L[i]==='law'?beast('law',0):L[i]==='thrill'?beast('thrill',0):portrait(L[i]),x,y,h,Math.sin(tm*1.3+i)*.03)}for(const [i,x] of [[1,-54],[4,0],[7,56]])at(page('pack',i),cx+x*u,fy+190*u,84*u);if(n===6){const x=((fin.a*46)%(W+160))-80;at(beast('cook',(tm*6|0)%2),x,fy+186*u,96*u)}}};

/* ---------- the loop ---------- */
let raf=0,last=0,ft=16,slowN=0,voiceT=0,stepT=0;
const size=()=>{W=Math.max(200,Page.innerWidth);H=Math.max(200,Page.innerHeight);const pr=getComputedStyle($('probe'));ST=parseFloat(pr.paddingTop)||0;SB=parseFloat(pr.paddingBottom)||0;const d=Math.min(DPRMAX,window.devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);DPR=d;V.fl=null;fit();if(card)fitCard();if(raf||r)paint(0)};
let DPRMAX=2;
const paint=dt=>{const g=g2;g.setTransform(DPR,0,0,DPR,0,0);if(mode==='end'&&fin){drawFin(g,dt);return}if(!r)return;g.save();if(shake>0){shake=Math.max(0,shake-dt);const k=shake*22;g.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}scene(g,r,dt);g.restore();if(flash>0){g.globalAlpha=flash;g.fillStyle=flashC;g.fillRect(0,0,W,H);g.globalAlpha=1;flash=Math.max(0,flash-dt*1.6)}if(mode!=='card')hud(g,dt)};
const tick=dt=>{tm+=dt;deliverT=Math.max(0,deliverT-dt);if(mode==='wait'){waitT+=dt;hints(dt);weather(r,dt);moveBits(dt);return}if(mode==='card'||mode==='end'){moveBits(dt);return}
 if(mode==='after'){endT+=dt;step(r,{},dt);moveBits(dt);if(won(r)&&Math.random()<.3&&endT<2)bit('star',r.p.x+(Math.random()-.5)*3,r.p.y+(Math.random()-.5)*3,2+Math.random()*2,{vz:2,s:.16});if(endT>2.3)result();return}
 if(held)return;if(ptr&&!ptr.m&&!inp.duck&&performance.now()-ptr.t>110)inp.duck=true;heldKeys(dt);hints(dt);acc=Math.min(acc+dt*slow,.1);const o=r.p.odo;while(acc>=DT&&mode==='run'){acc-=DT;const was=r.p.sliding;step(r,inp);inp.dx=0;inp.leap=false;if(r.p.sliding&&!was)SND.slide();happen()}
 if((r.p.odo/1.5|0)!==(o/1.5|0)&&r.p.z<=0&&!r.p.sliding&&!r.p.ride)SND.step(r.p.v);if(r.p.sliding&&Math.random()<.4)puff(r.p.x,r.p.y,1);weather(r,dt);moveBits(dt*slow);voices(dt)};
const voices=dt=>{voiceT-=dt;if(voiceT<=0){voiceT=.3;const L=r.hunt.filter(h=>!h.gone&&h.fix===undefined&&!(h.stun>0)&&h.near<22&&h.st!=='sleep'&&!(h.k==='thrill'&&h.seen)).sort((a,b)=>a.near-b.near)[0];for(const h of r.hunt)if(!h.gone&&h.fix===undefined&&h.near<14)meet(h.k==='boss'?'boss'+h.b:h.k);if(L&&SND[L.k])SND[L.k](panOf(L.x,L.y),clamp(1.15-L.near/22,.12,1));const z=r.hunt.find(h=>h.st==='sleep'&&h.near<16);if(z&&Math.random()<.3)SND.snore(panOf(z.x,z.y))}if(r.left<10&&r.left>0&&(r.left|0)!==hush){hush=r.left|0;SND.hurry()}};
const frame=now=>{raf=0;if(off)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);const real=now-last;last=now;if(mode!=='card'){ft=lerp(ft,Math.min(60,real),.04);if(ft>24&&++slowN>90&&DPRMAX>1){DPRMAX=DPRMAX>1.5?1.5:1;slowN=0;ft=16;size()}else if(ft<20)slowN=0}
 tick(dt);const hq=!(held&&mode==='run');if($('quit').hidden!==hq)$('quit').hidden=hq;const near=r?.hunt.some(h=>h.near<11&&h.stun<=0&&h.fix===undefined&&h.st!=='sleep');if(mode!=='wait'||touched)music(r?r.F:0,mode==='run'?clamp((r.p.v-8)/8,0,1):0,mode==='run'&&near,mode!=='run'||held);paint(dt)};
const pause=()=>{if(ptr)taken();save();off=true;if(raf)cancelAnimationFrame(raf);raf=0;if(AC)AC.suspend().catch(()=>{})};
const resume=()=>{if(!off&&raf)return;off=false;last=performance.now();if(mode==='run')held=true;if(AC&&!mute)AC.resume().catch(()=>{});if(!raf)raf=requestAnimationFrame(frame)};
const setMute=m=>{mute=!!m;if(mute){if(AC)AC.suspend().catch(()=>{})}else wake();save();drawMute()};
const tell=()=>r?`Terribly Overdue: ${G.night>=0?'night shift '+(G.night+1):'floor '+(STAGES[G.at].F+1)+' of 6 ('+FLOORS[STAGES[G.at].F].name+'), round '+(G.at%4+1)+' of 4'}, running as ${PAGES.find(p=>p.id===G.page).name}. ${stamps()} of 72 stamps, ${G.out} pages brought out so far.`:'';
const start=()=>{cv=$('c');g2=cv.getContext('2d',{alpha:false});const mq=window.matchMedia?.('(prefers-reduced-motion: reduce)');calm=!!mq?.matches;mq?.addEventListener?.('change',e=>{calm=e.matches});load();size();newRound();if(G.fin&&!G.end&&G.at===STAGES.length-1)finale();else if(G.pend)gift();
 cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',lift);window.addEventListener('pointercancel',e=>{if(ptr&&e.pointerId===ptr.id)taken()});window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',()=>{if(ptr)taken();keys[1]=keys[-1]=0;inp.duck=false});
 /* cards turn with a slide sideways too */let sx=null;$('over').addEventListener('pointerdown',e=>{sx=[e.clientX,e.clientY,e.pointerId];wake()});$('over').addEventListener('pointerup',e=>{if(sx&&sx[2]===e.pointerId){const dx=e.clientX-sx[0];if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(e.clientY-sx[1])*1.5)sheetTurn(dx<0?1:-1)}sx=null});$('over').addEventListener('pointercancel',()=>{sx=null});
 $('mute').addEventListener('click',()=>setMute(!mute));$('quit').addEventListener('click',()=>{if(mode==='run'){SND.tick();newRound()}});$('bWho').addEventListener('click',()=>{wake();SND.tick();cast2()});$('bBag').addEventListener('click',()=>{wake();SND.tick();bag()});$('bHouse').addEventListener('click',()=>{wake();SND.tick();house()});
 window.addEventListener('resize',size);window.addEventListener('pagehide',save);D.addEventListener('visibilitychange',()=>{D.hidden?pause():resume()});cv.addEventListener('contextmenu',e=>e.preventDefault());last=performance.now();raf=requestAnimationFrame(frame)};
start();

/* own.js */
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

})();
