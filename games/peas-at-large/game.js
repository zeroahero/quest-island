/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM  The rules. No page access: runs alone in Node. One step is 1/60 s. */
const W=5,CAP=400,TAIL=13,DT=1/60,SPEED=8.4,REACH=23;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=R=>{let t=R.rs=(R.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
/* the shop: seven aisles, six runs each. The last run of an aisle has a big one at the end */
const AISLES=[
 {id:'tins',n:'Tins',rule:'Towers of tins'},
 {id:'bread',n:'Bakery',rule:'Flour in the air'},
 {id:'ice',n:'Frozen',rule:'Slippery floor'},
 {id:'tills',n:'Tills',rule:'Moving belts'},
 {id:'pets',n:'Pets',rule:'Somebody has paws'},
 {id:'soap',n:'Cleaning',rule:'Soap: the crowd spreads out'},
 {id:'garden',n:'Garden',rule:'Fans blow, sunbeams grow'}];
/* helpers: rescued in the third run of each aisle, and they stay */
const TEAM=[
 {id:'carrot',n:'Carla Carrot',does:'Her shots go right through everything'},
 {id:'corn',n:'Colonel Cob',does:'Fires all the time, a bit everywhere'},
 {id:'chilli',n:'Little Red',does:'Throws a pepper that bursts wide'},
 {id:'mush',n:'Mo Mushroom',does:'A new pea pops up beside Mo now and then'},
 {id:'onion',n:'Aunt Onion',does:'Everyone near her cries and gets weaker'},
 {id:'bean',n:'Big Bean',does:'Catches peas that would be lost'},
 {id:'potato',n:'Spud',does:'Rolls in front and knocks towers over'}];
const FLIP=.95,RAM=1.05;
const hyp=(a,b)=>Math.sqrt(a*a+b*b);
const SAUCE={ketchup:{n:'Ketchup',does:'three at once'},mustard:{n:'Mustard',does:'twice as fast'},brown:{n:'Brown sauce',does:'double strength'},mint:{n:'Mint sauce',does:'slows them down'},hot:{n:'Hot sauce',does:'splashes'}},SAUCES=Object.keys(SAUCE);
const BOSS=[
 {n:'The Dent',s:'Fell off a shelf in 2019. Still cross.',w:2.1,hp:9,moves:['roll','gift','open','slam','throw','open']},
 {n:'Old Crusty',s:'Baked on a Tuesday. Not this Tuesday.',w:2.3,hp:12,moves:['slam','cart','slam','open','gift','throw','open']},
 {n:'The Rind Minister',s:'A cheese with ambitions.',w:2.4,hp:14,moves:['throw','cart','slam','gift','open','sweep','open']},
 {n:'The Forgotten Yoghurts',s:'Nobody chose them. They noticed.',w:2.6,hp:16,moves:['throw','cart','throw','open','gift','slam','slam','open']},
 {n:'Mrs. Pickles',s:'Not past her date. Just awake.',w:2.7,hp:18,moves:['sweep','slam','open','gift','cart','sweep','slam','open']},
 {n:'Scrubmaster 9',s:'Has decided that you are a stain.',w:2.4,hp:20,moves:['sweep','cart','roll','open','gift','throw','sweep','open']},
 {n:'The Salad That Remembers',s:'You said you would eat it on Monday.',w:2.9,hp:24,moves:['throw','cart','slam','sweep','gift','open','roll','slam','gift','open']}];
/* the trolley: what stickers buy */
const UP=[
 {id:'start',n:'Bigger bag',does:l=>`Start with ${8+l*4} peas`,max:12,c:l=>Math.round(12*1.42**l)},
 {id:'rate',n:'Quick pips',does:l=>`Peas shoot ${l*9}% faster`,max:10,c:l=>Math.round(14*1.48**l)},
 {id:'hold',n:'Hold hands',does:l=>`Peas at the back get ${l*12}% more room to catch up`,max:5,c:l=>Math.round(20*1.9**l)},
 {id:'seat',n:'Child seat',does:l=>`Room for ${1+l} helper${l?'s':''}`,max:3,c:l=>[60,190,420][l]},
 {id:'sauce',n:'Sauce rack',does:l=>`Sauces last ${7+l*1.5} seconds`,max:5,c:l=>Math.round(18*1.75**l)},
 {id:'net',n:'Spare pod',does:l=>l?`Once a run, ${l*6} peas come back when all are gone`:'Once a run, some peas come back when all are gone',max:5,c:l=>Math.round(26*1.8**l)}];
const LV=[];
/* what is on each shelf. Every word is one stretch of about five seconds. See STRETCH */
const PLAN=[
 ['first two small two herd two','two narrow small gold two ride big','two tower rescue grow herd two small','two fork small flip swap narrow herd big','two mover herd pay gold ride small big','two narrow grow two herd two small boss'],
 ['two flour small grow two herd big','two narrow flour ride gold two small big','two flour fork rescue herd flip small two','start flour small tower big small herd tower big','grow pay flour ride mover flip gold herd','two narrow grow flour two herd small boss'],
 ['two tower grow herd flip mover small big','two narrow gold ride herd fork small big','grow tower two rescue small narrow herd big','two dark tower small mover herd grow small big','swap narrow big flip gold roll ride herd two','two mover grow small narrow roll two boss'],
 ['two belt small mover herd belt ride big','grow belt small flip gold herd narrow belt big','two belt pay rescue big belt herd two small','two rush two mover ride narrow two small two big herd two','belt flip roll grow gold belt swap narrow big','two belt narrow small grow herd belt two boss'],
 ['two paw small grow paw herd ride big','narrow paw small gold flip fork paw big two','paw grow two rescue herd paw mover small big','egg two small paw tower grow small paw tower two','swap narrow paw big ride pay gold paw roll herd','two paw grow herd narrow roll paw two boss'],
 ['two soap herd narrow small soap ride big','grow soap mover small gold flip soap fork big','soap two pay rescue soap herd narrow big','quiet two tower narrow small soap fork mover tower two','swap soap narrow big ride gold soap roll herd two','two soap grow small narrow herd soap two boss'],
 ['two sun small fan herd ride fan two big','fan narrow herd gold sun flip fan roll big','sun pay two rescue fan herd small narrow big','one sun two small grow fan herd two sun big','swap narrow fan big sun gold ride mover fan herd','two fan herd sun grow narrow small roll two pay boss']];
const TWIST={start:{n:'Full bag',t:'Start with 300. Bring 100 home',go:300,keep:100},dark:{n:'Power cut',t:'Only the torch is on'},rush:{n:'Closing sale',t:'Everything is faster'},egg:{n:'Mind the egg',t:'Bring the egg along',egg:1},quiet:{n:'Quiet, please',t:'No shooting. Just steer',mute:1},one:{n:'One brave sprout',t:'Start with one sprout',solo:1}};
PLAN.forEach((rows,a)=>rows.forEach((p,i)=>{let b=p.split(' ');if(!b.includes('gold')&&!b.includes('quiet')&&(a||i)){const j=b.indexOf('small',2);if(j>0)b[j]='gold'}const tw=b.find(x=>TWIST[x]);LV.push({a,i,b:b.filter(x=>!TWIST[x]&&x!=='tins'),tw,boss:b.includes('boss'),id:a*6+i})}));
/* what a run would start with, for somebody who buys as they go. Shelves are stacked for that */
const usual=l=>8+Math.min(48,Math.round(l*1.42)),usualRate=l=>1+Math.min(.9,l*.022),aim=l=>78+l*5.4;
/* how heavy the shelves are, run by run: found with bots, so that an average player ends near aim(l) */
const HEAVY=/*H*/[.6,.75,1.5,1.9,1.1,2.7,.53,2.7,2.2,1.8,2.2,2,1.67,2.5,2.4,1.07,2.9,3.8,3.6,3,3.3,1.99,2.37,4.4,.58,4.4,1.67,1.99,2.3,3.9,3.8,3,3.37,4.4,2,3.6,1.99,1.67,3.6,2.37,4,1.99]/*H*/;

/* what a usual player's crowd grows by on each stretch (measured with bots) */
const GAIN={first:1,flour:1.4,soap:1.2,fan:1.2,two:1.8,narrow:2,small:.8,herd:.75,big:.7,grow:1.3,tower:.95,gold:.95,rescue:.95,pay:1.2,swap:1.1,mover:1.7,fork:1.6,roll:.8,belt:1.6,paw:.85,sun:1.2,ride:1.7,flip:1.7};
/* ---- stacking the shelves ---- */
const make=(R,E,rate,l)=>{const T=[],q=()=>rnd(R),side=()=>q()<.5?-1:1,pick=a=>a[q()*a.length|0],
 half=(z,s,o)=>T.push({t:'gate',z,x0:s<0?-W:.12,x1:s<0?-.12:W,...o}),
 gate=(z,a,b,o)=>T.push({t:'gate',z,x0:a,x1:b,...o}),tins=(a,b,z,d=1.3,h=3)=>T.push({t:'tins',x0:a,x1:b,z,z0:z,z1:z+d,h}),
 foe=(x,z,n,o={})=>{n=Math.max(1,Math.round(n*E.f));T.push({t:'foe',x,z,n,n0:n,w:clamp(.75+Math.sqrt(n)*.085,.8,2.3),vz:0,vx:0,k:o.k??(q()*4|0),...o})},
 prize=(x,z,n,what)=>T.push({t:'box',x,z,n:Math.max(2,Math.round(n)),n0:n,w:.95,what}),coins=(x,z,m=5,dx=0)=>{for(let i=0;i<m;i++)T.push({t:'coin',x:clamp(x+dx*i,-4.4,4.4),z:z+i*1.7})},
 round=n=>n<20?Math.max(3,Math.round(n)):n<100?Math.round(n/5)*5:Math.round(n/10)*10,
 did=k=>{const g=E.n>130&&(k==='narrow'||k==='mover'||k==='fork')?1.5:GAIN[k];E.n=Math.min(CAP*.9,E.n*g*E.c)};
 const S={
  first(z){gate(z-17,-W,W,{op:'+',n:12});E.n+=12;coins(0,z-8,4);return 26},
  two(z){const s=side(),m=E.n<26||q()<.5;if(m){half(z,s,{op:'x',n:2});if(l>1&&q()<.35)half(z,-s,{op:'-',n:round(E.n*.3)});else half(z,-s,{op:'+',n:round(E.n*(.4+q()*.3))})}
   else{half(z,s,{op:'+',n:round(E.n*.75)});half(z,-s,{op:'+',n:round(E.n*.3)});coins(-s*2.5,z+4,5)}did('two');return 30},
  narrow(z){const s=side(),x=s*2.7,w=clamp(1.05+q()*.3,1,1.5);tins(s<0?-W:.5,s<0?x-w:x-w,z-3,4,3.4);tins(x+w,s<0?-.5:W,z-3,4,3.4);T.push({t:'gate',z:z+.6,x0:x-w,x1:x+w,op:'x',n:E.n>130?2:3});
   gate(z+.6,s<0?-.4:-W,s<0?W:.4,{op:'+',n:round(E.n*.55)});did('narrow');return 38},
  small(z){const s=side(),n=E.n*.62;foe(s*2.2,z,n);foe(-s*2.6,z+3,n*(.45+q()*.25));foe(s*1.2,z+15,n*.7);foe(-s*3.2,z+16,n*1.1);coins(s*2.4,z+4,4);did('small');return 42},
  herd(z){const n=E.n*.34,h=q()*3|0;for(let j=0;j<3;j++)for(let i=0;i<3;i++)foe((i-1)*3.3,z+j*8,n*((i+j*2+h)%3===0?.4:1+j*.16),{k:1});did('herd');return 46},
  big(z){const s=side()*q()*1.3;foe(s,z+3,E.n*1.5,{k:3,w:2.6,vz:-.8});coins(s>0?-4.1:4.1,z,6);did('big');return 44},
  grow(z){const s=side();half(z+8,s,{op:'+',n:round(E.n*.12),grow:1,per:Math.max(1,E.n/22),got:0});half(z+8,-s,{op:'+',n:round(E.n*.3)});foe(-s*2.4,z+3,E.n*.6,{vz:-1.2});did('grow');return 42},
  tower(z){let s=side();for(let i=0;i<3;i++){tins(s<0?-W:-.3,s<0?.3:W,z+i*11,1.5,4);coins(-s*2.7,z+i*11-2,3);s=-s}did('tower');return 52},
  gold(z){const s=side();T.push({t:'box',x:s*2.6,z:z+2,n:Math.round(E.n*.6),n0:Math.round(E.n*.6),w:1.05,what:'gold'});foe(-s*2.2,z+4,E.n*.5);did('gold');return 38},
  rescue(z){const s=side();T.push({t:'box',x:s*1.5,z:z+3,n:Math.round(E.n*.55),n0:Math.round(E.n*.55),w:1.3,what:'friend'});foe(-s*3,z+1,E.n*.45);did('rescue');return 40},
  pay(z){const s=side(),p=round(E.n*.2);half(z,s,{op:'-',n:p,price:1});T.push({t:'sauce',x:s*2.5,z:z+5,what:pick(SAUCES)});gate(z+12,s<0?-W:.8,s<0?-.8:W,{op:'x',n:2});half(z,-s,{op:'+',n:round(E.n*.18)});tins(-.14,.14,z,16,2.2);foe(q()*4-2,z+30,E.n*1.1,{k:2,w:2});did('pay');return 62},
  swap(z){const s=side();half(z,s,{op:'s',n:10});half(z,-s,{op:'+',n:round(E.n*.35)});did('swap');return 26},
  /* two signs that keep changing places, until the crowd is nearly there */
  flip(z){const s=side(),n=E.n>130?2:3,o=l>12?{op:'-',n:round(E.n*.2)}:{op:'+',n:round(E.n*.2)};half(z,s,{op:'x',n,fl:1,op2:o.op,n2:o.n});half(z,-s,{...o,fl:1,op2:'x',n2:n});did('flip');return 30},
  /* an empty trolley. Whoever touches it, everybody climbs in */
  ride(z){const s=side();T.push({t:'cart',x:s*1.9,z:z+2,w:1.7,v:70});for(let j=0;j<5;j++){const y=z+17+j*10,k=q()*3|0;for(let i=0;i<3;i++)if(j%2||i!==k)foe((i-1)*3.2+(q()-.5)*.8,y+(i===1?1.5:0),E.n*(.2+.1*(i===k)),{k:j%2});if(j===1||j===3){const c=side();tins(c<0?-W:1.9,c<0?-1.9:W,y+5,1.3,3.4)}coins(((j*2+k)%3-1)*2.4,y-4,2)}gate(z+59,-W,W,{op:'x',n:2});did('ride');return 97},
  mover(z){gate(z,-1.25,1.25,{op:'x',n:E.n>130?2:3,mv:2.9+q()*.5,ph:q()*6});gate(z+13,-2.3,2.3,{op:'+',n:round(E.n*.5),mv:2.4,ph:q()*6});did('mover');return 44},
  fork(z){const s=side(),L=26;tins(-.25,.25,z,L,3.4);foe(s*2.6,z+7,E.n*.85,{w:1.9});gate(z+18,s<0?-W:.4,s<0?-.4:W,{op:'x',n:E.n>130?2:3});gate(z+6,s<0?.4:-W,s<0?W:-.4,{op:'+',n:round(E.n*.35)});coins(-s*2.6,z+11,5);gate(z+20,s<0?.4:-W,s<0?W:-.4,{op:'+',n:round(E.n*.3)});did('fork');return 60},
  roll(z){for(let i=0;i<4;i++)foe((q()*2-1)*3.6,z+10+i*12,E.n*.5,{k:0,vz:-6.5,roll:1});did('roll');return 34},
  flour(z){T.push({t:'zone',k:'flour',x0:-W,x1:W,z:z-12,z0:z-12,z1:z+34});return S[pick(['two','small','narrow'])](z)},
  belt(z){const s=side();T.push({t:'zone',k:'belt',x0:-W,x1:W,z:z-8,z0:z-8,z1:z+18,v:s*3.1});tins(s<0?-W:1,s<0?-1:W,z+17,1.6,3);half(z+6,-s,{op:'x',n:2});half(z+6,s,{op:'+',n:round(E.n*.3)});did('belt');return 40},
  paw(z){for(let i=0;i<3;i++)T.push({t:'paw',z:z+i*11,x:(q()*2-1)*2.6,w:1.75,s:side()});coins((q()*2-1)*3,z+5,5);did('paw');return 42},
  soap(z){T.push({t:'zone',k:'soap',x0:-W,x1:W,z:z-6,z0:z-6,z1:z+30});return S[pick(['herd','narrow','two'])](z)},
  fan(z){const s=side();T.push({t:'zone',k:'fan',x0:-W,x1:W,z:z-6,z0:z-6,z1:z+26,v:s*4,s});return S[pick(['tower','two','herd'])](z)},
  sun(z){T.push({t:'zone',k:'sun',x0:-1.5,x1:1.5,z:z-4,z0:z-4,z1:z+30,mv:2.6,ph:q()*6});foe(q()*6-3,z+36,E.n*.9,{w:2});did('sun');return 50}};
 return {T,S}};
const stack=(R,l,L)=>{const E={n:L.go||usual(l),f:(L.f??HEAVY[l]??1)*(L.take?1:l>8&&l<19?1.18:1+Math.min(.22,l*.007))*(1-.13*(R.ease||0)),c:1},rate=usualRate(l),tw=TWIST[L.tw]||{};if(tw.go)E.n=tw.go;if(tw.solo)E.n=usual(l)*.6;const {T,S}=make(R,E,rate,l),grown=L.b.reduce((a,b)=>a*(GAIN[b]||1),l===0?18/6:1),to=L.aim||(tw.go?200:tw.egg?110:aim(l));E.c=(to/E.n/grown)**(1/L.b.length);let z=28;
 for(const b of L.b){if(b==='boss'){R.bossZ=z+6;break}E.n=Math.min(E.n,CAP*.9);(R.beats=R.beats||[]).push({b,z,E:E.n});z+=S[b](z)}
 E.n=Math.min(E.n,CAP*.9);R.E=E.n;if(L.boss){R.end=1e9;R.bossHp=Math.round(E.n*.42*rate*(L.hp||BOSS[L.a].hp))}
 else{const n=Math.round(E.n*(tw.go?.2:tw.mute?.3:.4+Math.min(.25,l*.007)));T.push({t:'wall',x0:-W,x1:W,z:z+8,n,n0:n});R.end=z+24}
 if(typeof l==='number'&&!L.take&&!R.had){const g=T.filter(a=>a.t==='gate'&&!a.mv&&!a.fl&&!a.grow&&a.op==='+'&&T.some(b=>b.t==='gate'&&b!==a&&Math.abs(b.z-a.z)<1&&b.op==='x'&&!b.mv&&!b.fl)),a=g[(l*5+2)%(g.length||1)];T.push({t:'lost',x:a?clamp((a.x0+a.x1)/2,-3.4,3.4):l%2?4:-4,z:a?a.z-4:58,w:.9})}
 if(tw.mute)for(const t of T)if(t.t==='foe'||t.t==='box')t.n=t.n0=Math.max(2,Math.round(t.n*.45));
 return T.map(thing).sort((a,b)=>a.z-b.z)};

/* every thing on the road has the same shape, which keeps the crowd quick */
const thing=o=>({fl:o.fl??0,fk:0,op2:o.op2??'',n2:o.n2??0,t:o.t,x:o.x??0,z:o.z,z0:o.z0??0,z1:o.z1??0,x0:o.x0??0,x1:o.x1??0,w:o.w??0,n:o.n??0,n0:o.n0??0,op:o.op??'',gone:0,used:0,k:o.k??0,v:o.v??0,vx:o.vx??0,vz:o.vz??0,mv:o.mv??0,ph:o.ph??0,grow:o.grow??0,per:o.per??1,got:0,price:o.price??0,what:o.what??'',h:o.h??3,s:o.s??0,sw:o.sw??0,w8:o.w8??0,max:o.max??0,on:0,at:0,done:0,open:0,hitT:-9,cry:-9,bag:0,last:null,wt:0,c:0,roll:o.roll??0,thrown:o.thrown??0,a:o.a??0,tx:0,m:o.m??0,mt:o.mt??0,moves:o.moves??null,lo:0,hi:0,lbl:'',seed:o.z*7.3%1});
/* the stocktake, after the ending: shelves in a new order every time. n is how many have been counted */
const shelf=n=>{const R={rs:n*2654435|0};for(let i=0;i<5;i++)rnd(R);const a=rnd(R)*7|0,own=[['tower','small'],['flour','flour'],['mover','roll'],['belt','belt'],['paw','paw'],['soap','soap'],['fan','sun']],boss=n%5===0,bag=['small','herd','big','grow','narrow','mover','fork','swap','roll','pay','gold','tower','ride','flip',...own[a],...own[rnd(R)*7|0]],b=['two'];let last='two';for(let i=0;i<(boss?8:10);i++){let k;do k=i%3===2?'two':bag[rnd(R)*bag.length|0];while(k===last||(k==='gold'&&b.includes('gold')));b.push(k);last=k}if(!b.includes('gold'))b[4]='gold';if(boss)b.push('boss');const t=!boss&&n%4===3?['dark','rush'][rnd(R)*2|0]:undefined;return {a,i:boss?5:0,b,tw:t,boss,id:41,take:n,aim:260,f:Math.min(6,1.8+n*.11),hp:16+Math.min(20,n*.5)}};
/* before each shelf of the stocktake: three offers, pick one. It holds for that shelf */
const DEAL=[
 {id:'bag',n:'Family bag',t:'Start with twice the peas. Leftovers 25% tougher'},
 {id:'half',n:'Half price',t:'Leftovers half as tough. A third fewer stickers'},
 {id:'clear',n:'Clearance',t:'Twice the stickers. Leftovers 70% tougher'},
 {id:'sauce',n:'Sauce bar',t:'Ketchup all the way. Helpers stay home'},
 {id:'sprout',n:'Sprout week',t:'Start with 8 sprouts instead of peas'},
 {id:'ride',n:'Test drive',t:'Two more trolleys. Everything a bit faster'},
 {id:'slow',n:'Quiet night',t:'Everything slower. Start with half the peas'},
 {id:'plus',n:'Two for one',t:'Every + counts double. No ×3 signs'},
 {id:'team',n:'Bring a friend',t:'One more helper comes along. No golden tin'},
 {id:'flip',n:'Moving day',t:'Signs keep swapping. 50% more stickers'}],
 dealsFor=n=>{const R={rs:n*7919+13|0},b=DEAL.slice(),o=[];for(let i=0;i<6;i++)rnd(R);while(o.length<3)o.push(b.splice(rnd(R)*b.length|0,1)[0]);return o};
/* who comes along with the offer of a friend: the best one who has no seat */
const mate=m=>(m.have||[]).filter(h=>!(m.team||[]).includes(h)).reverse().sort((a,b)=>((m.lvl||{})[b]||1)-((m.lvl||{})[a]||1))[0];
/* ---- a run ---- */
const pea=(R,x,z,k=0)=>{const p={x,z,k,vx:0,pz:z,c:0,cx:0,cz:0,cd:0,bump:0,stuck:-9,dead:0,gz:-1e9,hp:k===1?12:k>1?26:1,b:R.t||-1,s:rnd(R)*6.28,id:R.ids++};R.P.push(p);if(k<2)R.n++;return p};
const newRun=(l,m={},seed)=>{const deal=(l&&l.deal)||'';if(deal){l={...l,b:l.b.slice()};if(deal==='bag')l.f*=1.25;if(deal==='clear')l.f*=1.7;if(deal==='half')l.f*=.5;if(deal==='ride'){l.b.splice(2,0,'ride');l.b.splice(6,0,'ride')}if(deal==='team'){l.b=l.b.map(b=>b==='gold'?'small':b);const one=mate(m);if(one)m={...m,team:[one,...(m.team||[])],up:{...m.up,seat:((m.up||{}).seat||0)+1}}}if(deal==='sauce')m={...m,team:[]}}
 const L=typeof l==='object'?l:LV[l],u=m.up||{},no=typeof l==='object'?l.id:l,tw=TWIST[L.tw]||{},R={l:no,L,rs:seed??(9173+no*7919+(L.take||0)*131),t:0,z:0,x:0,tx:0,vx:0,P:[],n:0,ids:1,shots:[],ev:[],acc:0,coins:0,sauce:null,sauceT:0,over:null,lost:0,best:0,tw:L.tw,hit:0,why:{},trip:0,sprouts:0,squash:0,twist:tw,bean:0,spare:(u.net||0)*6,friends:[],gold:0,through:0,speed:SPEED*(L.tw==='rush'?1.32:1)*(deal==='ride'?1.12:deal==='slow'?.82:1),deal,mul:deal==='half'?.67:deal==='clear'?2:deal==='flip'?1.5:1};
 R.rate=1+(u.rate||0)*.09;R.tail=TAIL*(1+(u.hold||0)*.12);R.sauceL=7+(u.sauce||0)*1.5;R.lvl=m.lvl||{};R.ease=clamp((m.fail||0)-1,0,4);
 R.had=(m.found||[]).includes(no)?1:0;R.T=stack(R,no,L);if(deal==='plus')for(const o of R.T)if(o.t==='gate'){if(o.op==='+'){o.n*=2;o.per/=2}else if(o.op==='x')o.n=Math.min(o.n,2);if(o.op2==='+')o.n2*=2;else if(o.op2==='x')o.n2=2}
 if(deal==='flip')for(const o of R.T)if(o.t==='gate'&&!o.fl&&!o.mv&&!o.grow&&!o.price&&o.op!=='s'){const q=R.T.find(a=>a!==o&&a.t==='gate'&&!a.fl&&!a.mv&&!a.grow&&!a.price&&a.op!=='s'&&a.z===o.z&&(a.x0<0)!==(o.x0<0));if(q){o.fl=q.fl=1;o.op2=q.op;o.n2=q.n;q.op2=o.op;q.n2=o.n}}
 let n=tw.go||(tw.solo||deal==='sprout'?0:l===0||no===0?6:8+(u.start||0)*4);if(deal==='bag')n*=2;if(deal==='slow')n=Math.round(n/2);R.start=n;if(deal==='sauce'){R.sauce='ketchup';R.sauceT=R.sauceL=1e6}
 for(let i=0;i<n;i++){const a=i*2.4,r=.3*Math.sqrt(i);pea(R,Math.cos(a)*r,Math.sin(a)*r)}
 if(deal==='sprout')for(let i=0;i<8;i++)pea(R,Math.cos(i*2.4)*.5*Math.sqrt(i),Math.sin(i*2.4)*.5*Math.sqrt(i),1);
 if(tw.solo)for(let i=0;i<1+Math.floor((u.start||0)/3);i++)pea(R,i-.5,0,1);
 (m.team||[]).slice(0,1+(u.seat||0)).forEach((id,i)=>{const k=TEAM.findIndex(t=>t.id===id);if(k>=0){const p=pea(R,(i-1)*.9,-1.2,k+2);p.cd=rnd(R);R.crew=(R.crew||0)+1}});
 if(tw.egg)R.egg=pea(R,0,-.3,9);
 R.hatIn=m.hatLeft?m.dry:undefined;R.best=R.n;R.r=radius(R.n);R.v=0;return R};
const ev=(R,k,o={})=>{o.k=k;if(R.ev.length<400)R.ev.push(o)};
const radius=n=>clamp(.37-.0085*Math.sqrt(n),.195,.36),sizeOf=(R,p)=>p.k===0?R.r:p.k===1?R.r*2.05:p.k===9?.62:.62;
const lose=(R,p,why)=>{if(p.dead||(R.ride&&why!=='price'))return false;if(p.k===0&&R.bean>=1&&why!=='tail'&&why!=='price'){R.bean--;ev(R,'saved',{x:p.x,z:p.z});p.z-=.8;return false}
 p.dead=1;if(p.k<2)R.n--;R.lost++;R.why[why]=(R.why[why]||0)+1;ev(R,why==='price'?'paid':'gone',{x:p.x,z:p.z,kind:p.k,why});return true};
const grow=(R,x,z,k=0)=>{if(R.n>=CAP){R.over5=(R.over5||0)+1;if(R.over5>=30){R.over5=0;R.coins++;ev(R,'coin',{x,z,full:1})}return null}return pea(R,x,z,k)};
/* what a shot or a bump does to something with a number on it */
const hurt=(R,o,d,x)=>{if(o.gone)return;if(o.t==='boss'){if(o.open>0)d*=3;else if(o.safe)d*=.5}o.n-=d;o.hitT=R.t;R.hit+=d;if(o.n<=.001){o.gone=1;o.n=0;
  if(o.t==='foe'){R.squash++;ev(R,'pop',{x:o.x,z:o.z,w:o.w,kind:o.k,big:o.n0>R.E*.4});if(!o.thrown&&rnd(R)<.4)R.T.push(thing({t:'coin',x:o.x,z:o.z+.5}))}
  else if(o.t==='box')open(R,o);else if(o.t==='wall')ev(R,'crash',{x:0,z:o.z,n:o.n0});
  else if(o.t==='boss'){R.T.forEach(t=>{if(t.t==='foe'||t.t==='zap'||(t.t==='cart'&&!t.used))t.gone=1});R.end=R.z+30;ev(R,'bossdown',{x:o.x,z:o.z,a:R.L.a})}}};
const open=(R,o)=>{ev(R,'open',{x:o.x,z:o.z,what:o.what});if(o.what==='friend'){R.friends.push(R.L.a);const p=pea(R,o.x,o.z,R.L.a+2);p.cd=0}
 else{R.gold++;if(R.hatIn!==undefined&&!R.hat&&(R.hatIn>=2||rnd(R)<1/3)){R.hat=1;ev(R,'hat',{x:o.x,z:o.z})}else if(R.hatIn!==undefined&&!R.hat)R.hatIn++;const n=rnd(R)<.5?1:0;if(n){const w=SAUCES[rnd(R)*5|0];R.sauce=R.deal==='sauce'?'ketchup':w;R.sauceT=R.sauceL;R.sauces=(R.sauces||0)+1;ev(R,'sauce',{x:o.x,z:o.z,what:R.sauce})}else{const m=Math.round(Math.max(8,R.E*.2));for(let i=0;i<m;i++)grow(R,o.x+rnd(R)*1.6-.8,o.z+rnd(R)*1.6-.8);ev(R,'plus',{x:o.x,z:o.z,n:m})}}};
const cross=(R,g,p,kids)=>{ /* one pea goes through one label. What the label says is what happens */
 if(p.k>1)return;const n=g.n;
 if(g.op==='x'){g.used=(g.used||0)+1;for(let i=1;i<n;i++)kids.push([p.x+(rnd(R)-.5)*.5,p.z+rnd(R)*.4,p.k]);if(g.used===1){if(n>2)R.trip++;ev(R,'gate',{g,x:p.x,z:g.z})}}
 else if(g.op==='+'){if(g.used)return;g.used=1;for(let i=0;i<Math.floor(n);i++)kids.push([clamp(p.x+(rnd(R)-.5)*2.4,g.x0,g.x1),p.z+rnd(R)*1.6,0]);ev(R,'gate',{g,x:p.x,z:g.z})}
 else if(g.op==='-'){g.used=(g.used||0);if(g.used<n){if(!g.used)ev(R,'gate',{g,x:p.x,z:g.z});g.used+=p.k===1?12:1;lose(R,p,'price')}}
 else if(g.op==='s'){if(p.k)return;g.used=(g.used||0)+1;g.bag=(g.bag||0)+1;p.dead=1;R.n--;if(g.used===1)ev(R,'gate',{g,x:p.x,z:g.z});g.last=[p.x,p.z,R.t];if(g.bag===n){g.bag=0;R.sprouts++;kids.push([p.x,p.z,1])}}};
const front=(R,x,wide)=>{let b=null;for(const o of R.T)if(!o.gone&&(o.t==='foe'||o.t==='box'||o.t==='boss'||o.t==='wall')&&o.z>R.z&&o.z<R.z+REACH+8&&(o.t==='wall'||Math.abs(o.x-x)<o.w+wide)&&(!b||o.z<b.z))b=o;return b};
const HEAD=new Int32Array(20000),NEXT=new Int32Array(1200);
const step=(R,dt=DT)=>{if(R.over)return;R.t+=dt;const P=R.P,T=R.T,tw=R.twist;
 let v=R.speed,ice=R.L.a===2||R.L.ice,loose=1,wind=0;
 const boss=R.boss,wall=T.find(o=>o.t==='wall'&&!o.gone);
 for(const o of T)if(o.t==='zone'&&R.z>o.z0&&R.z<o.z1){if(o.k==='belt'){wind+=o.v;v*=1.12}else if(o.k==='soap')loose=1.42;else if(o.k==='fan')wind+=o.v*(.5+.5*Math.sin(R.t*2.1))}
 R.loose=loose;R.wind=wind;
 if(wall&&wall.z-R.z<4.5)v=Math.max(0,(wall.z-R.z-2.6)*3);
 const ride=R.ride;if(ride){ride.t+=dt;v*=1+(ride.ram?.3:.95)*Math.min(1,ride.t*3);if(ride.ram){if(ride.t>RAM||!boss||boss.gone){tip(R);if(boss&&!boss.gone){ev(R,'ram',{x:boss.x,z:boss.z-1});hurt(R,boss,boss.n0*.13/(boss.open>0?3:1),boss.x)}}}else if(R.z>ride.end||(wall&&wall.z-R.z<9)||(R.bossZ&&R.z>R.bossZ-33))tip(R)}
 R.v=v;R.z+=v*dt;R.r=radius(R.n);
 /* steering */
 const lim=W-.5;R.tx=clamp(R.tx,-lim,lim);
 if(ice){R.vx+=((R.tx-R.x)*15-R.vx*4.4)*dt;R.vx=clamp(R.vx,-13,13)}else R.vx=clamp((R.tx-R.x)*13,-15,15);
 R.x=clamp(R.x+R.vx*dt,-lim,lim);
 /* the big one comes in */
 if(R.bossZ&&!boss&&R.z>R.bossZ-30){const b=BOSS[R.L.a];R.boss=thing({t:'boss',x:0,tx:0,z:R.z+34,n:R.bossHp,n0:R.bossHp,w:b.w,a:R.L.a,m:-1,mt:1.6,open:0,moves:b.moves});T.push(R.boss);ev(R,'boss',{a:R.L.a})}
 if(boss&&!boss.gone)bossStep(R,boss,dt);
 /* things move */
 for(const o of T){if(o.gone)continue;
  if(o.fl===1){if(o.z-R.z<5.5*R.speed/SPEED){o.fl=2;if(o.x0<0)ev(R,'lock',{x:0,z:o.z})}else{const k=Math.floor(R.t/FLIP)&1;if(k!==o.fk){o.fk=k;[o.op,o.op2]=[o.op2,o.op];[o.n,o.n2]=[o.n2,o.n];if(o.x0<0&&o.z-R.z<26)ev(R,'flip',{z:o.z})}}}
  else if(o.t==='cart'&&o.used===2){o.z+=(R.speed*1.2+9)*dt;o.x+=(o.x<0?-1:1)*(1.5+(R.t-o.at)*5)*dt;if(Math.abs(o.x)>W){o.gone=1;ev(R,'bang',{x:o.x,z:o.z})}}
  if(o.mv&&o.t==='gate'){const c=Math.sin(R.t*1.15+o.ph)*o.mv,w=(o.x1-o.x0)/2;o.x0=c-w;o.x1=c+w}
  else if(o.mv&&o.t==='zone'){const c=Math.sin(R.t*.9+o.ph)*o.mv;o.x0=c-1.5;o.x1=c+1.5}
  else if(o.t==='foe'&&o.z-R.z<34){const slow=(R.sauce==='mint'?.35:1);o.z+=o.vz*dt*slow;if(o.vx){o.x+=o.vx*dt*slow;if(Math.abs(o.x)>W-o.w)o.vx=-Math.sign(o.x)*Math.abs(o.vx)}}
  else if(o.t==='paw'&&!o.done){const d=o.z-R.z;if(d<11.5&&!o.at){o.at=R.t;ev(R,'pawup',{x:o.x,z:o.z})}if(o.at&&R.t-o.at>1.12){o.done=1;ev(R,'paw',{x:o.x,z:o.z});let c=0,m=Math.max(4,R.n*.3);for(const p of P)if(!p.dead&&p.k<2&&Math.abs(p.x-o.x)<o.w&&Math.abs(p.z-o.z)<2.6&&c<m&&lose(R,p,'paw'))c++}}
  else if(o.t==='zap'){o.w8-=dt;if(o.sw){o.x+=o.sw*dt}if(o.w8<=0){if(!o.on){o.on=1;ev(R,'zap',{x:o.x,w:o.w,sw:o.sw})}let c=o.c||0,m=Math.max(4,o.max);for(const p of P)if(!p.dead&&p.k<2&&Math.abs(p.x-o.x)<o.w&&c<m&&lose(R,p,'zap'))c++;o.c=c;if(o.w8<-(o.sw?.9:.12))o.gone=1}}}
 /* the crowd: every pea wants to be with the others, and none wants to be squashed */
 const r=R.r,cell=r*2*loose,ahead=R.z;
 if(R.ride)for(let i=0;i<P.length;i++){const p=P[i],a=p.id*2.4,q=Math.sqrt(p.id*.618%1);p.pz=p.z;p.x+=(R.x+Math.cos(a)*q*1.05-p.x)*Math.min(1,dt*16);p.z+=v*dt+(R.z+Math.sin(a)*q*.8-p.z)*Math.min(1,dt*12)}
 else for(let i=0;i<P.length;i++){const p=P[i];if(p.dead)continue;const dx=R.x-p.x,dz=ahead-p.z+(p.k>1?(p.k===8?2:-.3):0),d=hyp(dx,dz)||1,f=Math.min(6.4,d*5);p.pz=p.z;
  let sx=dx/d*f+R.vx*.72*(ice?1:.9)+wind,sz=v+dz/d*Math.min(d>4?9:5.2,d*4);p.x+=sx*dt;p.z+=sz*dt}
 const zb=ahead-R.tail-3,gw=Math.ceil(W*2/cell)+2,gh=Math.ceil((R.tail+14)/cell)+2,N=P.length;HEAD.fill(-1,0,gw*gh);
 for(let i=0;i<N;i++){const p=P[i],cx=clamp((p.x+W)/cell+1|0,0,gw-1),cz=clamp((p.z-zb)/cell+1|0,0,gh-1),c=p.c=cz*gw+cx;p.cx=cx;p.cz=cz;NEXT[i]=HEAD[c];HEAD[c]=i}
 if(!R.ride)for(let i=0;i<N;i++){const p=P[i],big=p.k>0,rp=big?sizeOf(R,p):r,q=big?2:1,x1=Math.min(gw-1,p.cx+q),z1=Math.min(gh-1,p.cz+q);
  for(let cz=Math.max(0,p.cz-q);cz<=z1;cz++)for(let cx=Math.max(0,p.cx-q);cx<=x1;cx++)for(let j=HEAD[cz*gw+cx];j>=0;j=NEXT[j]){const o=P[j];if(j===i||(big?o.k&&j<i:o.k||j<i))continue;
   const m=(rp+(o.k?sizeOf(R,o):r))*loose*.96,dx=p.x-o.x,dz=p.z-o.z,d2=dx*dx+dz*dz;if(d2<m*m){if(d2<1e-9){p.x+=.02;continue}const d=Math.sqrt(d2),f=(m-d)/d*.42,wa=big&&!o.k?.2:.5;p.x+=dx*f*wa;p.z+=dz*f*wa;o.x-=dx*f*(1-wa);o.z-=dz*f*(1-wa)}}}
 /* walls, towers, labels, and things with a number */
 const near=[];for(const o of T)if(!o.gone&&((o.z>R.z-R.tail-4&&o.z<R.z+13)||(o.z1&&o.z0<R.z+13&&o.z1>R.z-R.tail-2))){ const ex=o.t==='zone'||o.t==='tins'?0:o.w+1.2;o.lo=(o.z0&&o.z1?o.z0:o.z)-ex-1;o.hi=o.t==='wall'?1e9:(o.z1||o.z)+ex+1;near.push(o)}
 const kids=[];
 if(R.ride)for(const o of near){if(o.gone)continue;if(o.t==='tins'){if(R.x+1.3>o.x0&&R.x-1.3<o.x1&&R.z+1.6>o.z0&&R.z<o.z1){o.gone=1;R.ride.n++;ev(R,'topple',{x:clamp(R.x,o.x0,o.x1),z:o.z0,o})}}else if((o.t==='foe'||o.t==='box')&&Math.abs(o.x-R.x)<o.w+1.3&&o.z-R.z<2.2&&o.z>R.z-1.5){R.ride.n++;hurt(R,o,o.n,o.x);ev(R,'bowl',{x:o.x,z:o.z,n:R.ride.n})}}
 for(let i=0;i<P.length;i++){const p=P[i];if(p.dead)continue;const rp=sizeOf(R,p);p.x=clamp(p.x,-W+rp,W-rp);
  for(let ni=0;ni<near.length;ni++){const o=near[ni];if(o.gone||p.z<o.lo||p.pz>o.hi)continue;
   if(o.t==='gate'){if(p.pz<o.z&&p.z>=o.z&&o.z>p.gz&&p.x>o.x0-.05&&p.x<o.x1+.05){p.gz=o.z;cross(R,o,p,kids);if(p.dead)break}}
   else if(o.t==='cart'){if(!o.used&&!R.ride&&Math.abs(p.x-o.x)<o.w&&p.z>o.z-1.3&&p.z<o.z+1.6){o.used=1;R.ride={o,t:0,end:o.z+o.v,n:0,ram:o.k};R.rides=(R.rides||0)+1;ev(R,'ride',{x:o.x,z:o.z})}}
   else if(o.t==='lost'){if(p.k<2&&Math.abs(p.x-o.x)<o.w+.2&&Math.abs(p.z-o.z)<1.1){o.gone=1;R.found=1;kids.push([o.x,o.z,0]);ev(R,'found',{x:o.x,z:o.z})}}
   else if(R.ride&&o.t!=='coin'&&o.t!=='sauce'&&o.t!=='zone')continue;
   else if(o.t==='tins'){const a=o.x0-rp,b=o.x1+rp,c=o.z0-rp,d=o.z1+rp;if(p.x>a&&p.x<b&&p.z>c&&p.z<d){if(p.k===8){o.gone=1;ev(R,'topple',{x:(o.x0+o.x1)/2,z:o.z0,o});continue}
     const l=p.x-a,s=b-p.x,f=p.z-c;if(f<Math.min(l,s)&&f<1.1){p.z=c;const toL=o.x0>-W+.6,toR=o.x1<W-.6,go=toL&&toR?(R.x<(o.x0+o.x1)/2?-1:1):toL?-1:1;p.x+=go*7.5*dt;p.stuck=R.t}else p.x=l<s?a:b}}
   else if(o.t==='foe'||o.t==='box'||o.t==='boss'){const dx=p.x-o.x,dz=p.z-o.z,m=o.w*.86+rp;if(dx*dx+dz*dz<m*m){
     if(p.k>1){if(R.t-(p.bump||0)>.12){p.bump=R.t;hurt(R,o,p.k===8?Math.max(6,o.n0*.16)*(1+.45*((R.lvl.potato||1)-1)):2,p.x);if(p.k===9){if(!o.gone){p.dead=1;R.over='egg';ev(R,'egg',{x:p.x,z:p.z})}}else if(p.k!==8&&--p.hp<=0){p.dead=1;ev(R,'nap',{x:p.x,z:p.z,kind:p.k})}}const d=hyp(dx,dz)||1;p.x=o.x+dx/d*m;p.z=Math.min(p.z,o.z+dz/d*m)}
     else if(p.k===1){const d=Math.min(o.n,1);if(R.t-(p.bump||0)>.03){p.bump=R.t;hurt(R,o,d,p.x);p.hp-=d;if(p.hp<=0)lose(R,p,'foe')}const g=hyp(dx,dz)||1;p.x=o.x+dx/g*m;p.z=o.z+dz/g*m}
     else{const had=lose(R,p,'foe');hurt(R,o,1,p.x);if(!had)p.z-=.5;if(had)break}}}
   else if(o.t==='wall'){if(p.z>o.z-rp){if(p.k>1){p.z=o.z-rp;if(R.t-(p.bump||0)>.15){p.bump=R.t;hurt(R,o,2,p.x)}}else if(p.k===1){p.z=o.z-rp;if(R.t-(p.bump||0)>.03){p.bump=R.t;hurt(R,o,1,p.x);if(--p.hp<=0)lose(R,p,'wall')}}else{const w=(o.wt||0);if(R.t>=w){o.wt=R.t+.35/Math.max(20,R.n)*2;lose(R,p,'wall');hurt(R,o,1,p.x)}else p.z=o.z-rp}if(p.dead)break}}
   else if(o.t==='coin'){if(Math.abs(p.x-o.x)<.75&&Math.abs(p.z-o.z)<.9){o.gone=1;R.coins++;ev(R,'coin',{x:o.x,z:o.z})}}
   else if(o.t==='sauce'){if(Math.abs(p.x-o.x)<1.2&&Math.abs(p.z-o.z)<1){o.gone=1;R.sauces=(R.sauces||0)+1;R.sauce=R.deal==='sauce'?'ketchup':o.what;R.sauceT=R.sauceL;ev(R,'sauce',{x:o.x,z:o.z,what:R.sauce})}}
   else if(o.t==='zone'&&o.k==='sun'&&p.k===0&&p.x>o.x0&&p.x<o.x1&&p.z>o.z0&&p.z<o.z1){R.sunA=(R.sunA||0)+dt*.17;if(R.sunA>=1){R.sunA--;kids.push([p.x+.1,p.z+.1,0]);ev(R,'sprout',{x:p.x,z:p.z})}}}
  if(!p.dead&&p.z<R.z-R.tail){if(p.k>1)p.z=R.z-2;else lose(R,p,'tail')}}
 for(const o of near)if(o.t==='gate'&&o.bag&&(R.t-o.last[2]>.7||R.n<=0)){for(let i=0;i<o.bag;i++)kids.push([o.last[0]+i*.05,o.last[1]+.3,0]);o.bag=0} /* fewer than ten left over: they stay peas */
 for(const k of kids){const p=grow(R,k[0],k[1],k[2]);if(p)p.gz=p.pz=p.z}
 if(kids.length)R.best=Math.max(R.best,R.n);
 let j=0;for(let i=0;i<P.length;i++)if(!P[i].dead)P[j++]=P[i];P.length=j;
 fire(R,dt);R.best=Math.max(R.best,R.n);
 if(R.sauceT>0){R.sauceT-=dt;if(R.sauceT<=0){R.sauce=null;ev(R,'dry')}}
 if(R.T.length>30&&(R.t*60|0)%60===0)R.T=T.filter(o=>!(o.gone&&R.t-(o.hitT||0)>1)&&(o.z1||o.z)>R.z-24);
 if(R.n<=0&&!R.over){if(R.spare>0){for(let i=0;i<R.spare;i++)pea(R,R.x+(rnd(R)-.5)*2,R.z+(rnd(R)-.5)*2);ev(R,'spare',{n:R.spare,x:R.x,z:R.z});R.spare=0}else if(!P.some(p=>p.k===1)){R.over='lost';ev(R,'lost')}}
 if(!R.over&&R.z>=R.end){R.over=tw.keep&&R.n<tw.keep?'few':'home';ev(R,R.over)}};
/* out of the trolley: everybody lands around where it stopped, and it rolls on by itself */
const tip=R=>{const {o,n,ram}=R.ride;R.ride=null;R.bowled=Math.max(R.bowled||0,n);o.used=2;o.at=R.t;o.x=R.x;o.z=R.z+2;if(!R.T.includes(o))R.T.push(o);R.P.forEach((p,i)=>{const a=i*2.4,r=.3*Math.sqrt(i);p.x=clamp(R.x+Math.cos(a)*r,-W+.3,W-.3);p.z=p.pz=R.z+Math.sin(a)*r*.8-.4;p.b=R.t});ev(R,'tip',{x:R.x,z:R.z,n,ram})};
const fire=(R,dt)=>{const S=R.shots,P=R.P,w=R.t;
 if(!R.twist.mute&&P.length&&!R.ride){
  let base=0;const mul=1+R.n*.022;
  for(const p of P){if(p.k===0)base+=.42;else if(p.k===1)base+=1.5;
   else if(p.k<9){const L=1+.45*((R.lvl[TEAM[p.k-2].id]||1)-1);p.cd=(p.cd||0)-dt;const at=p.k-2;
    if(at===0&&p.cd<=0){p.cd=.55;if(front(R,p.x,.6)){S.push({x:p.x,z:p.z,v:36,d:2.2*mul*L,k:1,r:34,hit:[]});ev(R,'carrot')}}
    else if(at===1&&p.cd<=0){p.cd=.12;S.push({x:p.x,z:p.z,v:30,vx:(rnd(R)-.5)*8,d:.5*mul*L,k:2,r:REACH})}
    else if(at===2&&p.cd<=0){const o=front(R,p.x,2.5);p.cd=.2;if(o){p.cd=1.5;S.push({x:p.x,z:p.z,v:24,vx:clamp((o.x??p.x)-p.x,-4,4)*1.1,d:4.2*mul*L,k:3,r:30})}}
    else if(at===3&&p.cd<=0){p.cd=2.4/L/Math.sqrt(mul);grow(R,p.x+.3,p.z);ev(R,'sprout',{x:p.x,z:p.z})}
    else if(at===4&&p.cd<=0){p.cd=.25;for(const o of R.T)if(!o.gone&&(o.t==='foe'||o.t==='boss')&&o.z-R.z<15&&o.z>R.z){hurt(R,o,.62*mul*L*(o.t==='boss'?.7:1),o.x);o.cry=R.t}}
    else if(at===5){R.bean=Math.min(6+6*L,R.bean+dt*.55*L*Math.sqrt(mul))}}}
  let q=base*R.rate*(R.sauce==='mustard'?2:1);const see=Math.min(q,95),d=q/see*(R.sauce==='brown'?2:1);R.acc+=see*dt;
  while(R.acc>=1){R.acc--;const p=P[rnd(R)*P.length|0];if(!p||p.k>1)continue;const m=R.sauce==='ketchup'?3:1;for(let i=0;i<m;i++)S.push({x:p.x,z:p.z+.3,v:33,vx:m>1?(i-1)*5:0,d:d*(m>1?.62:1)*(p.k===1?1.4:1),k:0,r:REACH,sp:R.sauce==='hot'})}}
 const tg=[];for(const o of R.T)if(!o.gone&&o.z>R.z-3&&o.z<R.z+40&&(o.t==='foe'||o.t==='box'||o.t==='boss'||o.t==='wall'||o.t==='tins'||(o.t==='gate'&&o.grow&&!o.used)))tg.push(o);
 let j=0;for(let i=0;i<S.length;i++){const s=S[i],z=s.z;s.z+=s.v*dt;s.r-=(s.v-R.v)*dt;if(s.vx)s.x+=s.vx*dt;let on=s.r>0&&Math.abs(s.x)<W+.3;
  if(on)for(const o of tg){if(o.gone)continue;if(o.t==='tins'||o.t==='gate'||o.t==='wall'){if(s.x>o.x0&&s.x<o.x1&&s.z>=o.z&&z<(o.z1||o.z)+.1){if(o.t==='gate'){if(o.last!==s){o.got+=s.d;const up=Math.floor(o.got/o.per);if(up){o.got-=up*o.per;o.n+=up;o.hitT=R.t}}if(s.k!==1)on=false}else if(o.t==='wall'){hurt(R,o,s.d*.5,s.x);on=false}else on=false;if(!on)break}}
   else if(Math.abs(s.x-o.x)<o.w&&s.z>o.z-o.w*.6&&z<o.z+o.w){if(s.k===1){if(s.hit.includes(o))continue;s.hit.push(o);hurt(R,o,s.d,s.x);continue}hurt(R,o,s.d,s.x);if(s.k===3||s.sp){const D=s.k===3?s.d*.7:s.d*.45,rr=s.k===3?3:1.8;for(const a of tg)if(a!==o&&!a.gone&&a.w&&hyp(a.x-o.x,a.z-o.z)<rr+a.w)hurt(R,a,D,s.x);if(s.k===3)ev(R,'splash',{x:s.x,z:s.z})}else if(rnd(R)<.3)ev(R,'tick',{x:s.x,z:o.z-o.w*.6});on=false;break}}
  if(on)S[j++]=s}S.length=j};
const bossStep=(R,b,dt)=>{const dist=R.ride&&R.ride.ram?16.5-13*Math.min(1,R.ride.t/RAM)**2:16.5;if(R.ride){b.mt=Math.max(b.mt,.7);R.tx+=(b.x-R.tx)*Math.min(1,dt*5)}b.z+=((R.z+dist)-b.z)*Math.min(1,dt*(b.m<0?1.7:9));b.mt-=dt;if(b.open>0){b.open-=dt;if(b.open<=0)ev(R,'shut',{x:b.x,z:b.z})}
 b.x+=clamp((b.tx-b.x)*3,-5,5)*dt;const max=Math.round(R.n*.3)+3,rage=b.n<b.n0*.4;
 if(b.mt<=0){b.m=(b.m+1)%b.moves.length;const mv=b.moves[b.m];b.mv=mv;b.mt=rage?2.1:2.6;const zap=(x,w,o={})=>R.T.push(thing({t:'zap',x,w,w8:1.15,z:R.z,max,...o}));
  if(mv==='slam'){const s=clamp(R.x,-3,3);zap(s,1.7);if(rage||R.L.a>2)zap(s>0?-3.3:3.3,1.5,{w8:1.75});b.tx=clamp(s,-2.4,2.4)}
  else if(mv==='roll'){const s=R.x>0?1:-1;zap(s*2.5,2.4,{w8:1.3});b.tx=s*2.2}
  else if(mv==='sweep'){const s=rnd(R)<.5?-1:1;zap(s*5.5,1.5,{w8:1.1,sw:-s*6.6,max:Math.round(R.n*.2)+2});b.mt+=.5}
  else if(mv==='throw'){const k=2+(rage?1:0)+(R.L.a>3?1:0);for(let i=0;i<k;i++){const n=Math.max(2,Math.round(R.E*.42*.12*(1+R.L.a*.1)));R.T.push(thing({t:'foe',x:(i-(k-1)/2)*3+(rnd(R)-.5),z:R.z+30+i*3.5,n,n0:n,w:clamp(.8+Math.sqrt(n)*.07,.8,1.6),vz:-3.6,vx:0,k:1,thrown:1}))}}
  else if(mv==='gift'){const s=rnd(R)<.5?-1:1,z=R.z+31;R.T.push(thing({t:'gate',z,x0:s<0?-W:.12,x1:s<0?-.12:W,op:'+',n:Math.max(8,Math.round(R.E*.24/5)*5)}));R.T.push(thing({t:'gate',z,x0:s<0?1.6:-3.6,x1:s<0?3.6:-1.6,op:'x',n:2}));b.mt+=1}
  else if(mv==='cart'){const s=R.x>0?-1:1;R.T.push(thing({t:'cart',x:s*2.2,z:R.z+17,w:1.7,v:30,k:1}));b.tx=-s*1.5;b.mt=2.8}
  else if(mv==='open'){b.open=2.7;b.tx=(rnd(R)*2-1)*2.4;b.mt=3.1}
  ev(R,'move',{mv,x:b.x,z:b.z,a:b.a})}};
/* how a run is judged: one star for getting home, two and three for bringing many */
const goal=(R,k)=>Math.max(R.twist.keep||0,Math.ceil(k>2?Math.min(370,R.E*1.3):R.E*.65)),stars=R=>R.over!=='home'?0:R.n>=goal(R,3)?3:R.n>=goal(R,2)?2:1;
const pay=(R,first)=>{const s=stars(R),home=R.over==='home';return Math.round((R.mul||1)*(R.coins+(home?6+R.l*.55+Math.sqrt(R.n)*1.1+s*2+(first?6+R.l*.5:0):2+Math.min(8,R.z/60))))};
/* the shopping list. t: what to do, w: what it pays, ok(R, D): is it done now? */
const LIST=[
 {id:'n100',t:'Have 100 peas at once',w:10,ok:R=>R.best>=100},
 {id:'coin12',t:'Pick up 12 stickers in one run',w:10,ok:R=>R.coins>=12},
 {id:'trip2',t:'Go through two ×3 signs in one run',w:12,ok:R=>R.trip>=2},
 {id:'gold1',t:'Open a golden tin',w:10,ok:R=>R.gold>0},
 {id:'lost1',t:'Find somebody who is lost',w:10,ok:(R,D)=>D.found.length>0},
 {id:'all40',t:'Clear 12 leftovers in one run',w:12,ok:R=>R.squash>=12},
 {id:'boss1',t:'Take The Dent off the shelf',w:20,ok:(R,D)=>D.lv>5},
 {id:'n200',t:'Bring 200 peas home',w:18,ok:R=>R.over==='home'&&R.n>=200},
 {id:'bowl7',t:'Bowl over 7 things in one trolley ride',w:20,ok:R=>R.bowled>6},
 {id:'sauce2',t:'Use two sauces in one run',w:15,ok:R=>(R.sauces||0)>=2},
 {id:'star9',t:'Collect 30 stars',w:25,ok:(R,D)=>D.star.reduce((a,b)=>a+b,0)>=30},
 {id:'sprout5',t:'Turn peas into 5 sprouts in one run',w:18,ok:R=>R.sprouts>=5},
 {id:'hat3',t:'Find 3 toppings',w:20,ok:(R,D)=>D.hats.length>=3},
 {id:'few',t:'Get home with fewer than 20 peas',w:20,ok:R=>R.over==='home'&&R.n<20},
 {id:'paw0',t:'Finish a pets run without a paw landing on you',w:22,ok:R=>R.over==='home'&&R.L.a===4&&!R.why.paw},
 {id:'camp5',t:'Have 5 things in the camp',w:25,ok:(R,D)=>D.home>=CAMP[4][0]},
 {id:'lost12',t:'Find 12 lost peas',w:35,ok:(R,D)=>D.found.length>11},
 {id:'full',t:'Have 400 peas at once',w:25,ok:R=>R.best>=400},
 {id:'team3',t:'Take three helpers along',w:20,ok:R=>R.crew>=3},
 {id:'alone',t:'Beat a big one without helpers',w:30,ok:R=>R.over==='home'&&R.L.boss&&!R.crew},
 {id:'neat',t:'Squeeze through a ×3 and leave nobody behind',w:20,ok:R=>R.over==='home'&&R.trip>0&&!R.why.tail},
 {id:'best',t:'Give a helper three stars',w:30,ok:(R,D)=>Object.values(D.lvl).some(l=>l>2)},
 {id:'aisle',t:'Get every star in one aisle',w:35,ok:(R,D)=>[0,1,2,3,4,5,6].some(a=>[0,1,2,3,4,5].every(i=>D.star[a*6+i]===3))},
 {id:'hat8',t:'Find 8 toppings',w:35,ok:(R,D)=>D.hats.length>=8},
 {id:'bigsq',t:'Clear 25 leftovers in one run',w:30,ok:R=>R.squash>=25},
 {id:'end',t:'Reach the garden',w:50,ok:(R,D)=>D.lv>=42},
 {id:'take5',t:'Count 5 shelves in the stocktake',w:40,ok:(R,D)=>D.take.n>5},
 {id:'star99',t:'Collect 110 stars',w:60,ok:(R,D)=>D.star.reduce((a,b)=>a+b,0)>=110},
 {id:'camp12',t:'Finish the camp',w:80,ok:(R,D)=>D.home>=CAMP[11][0]},
 {id:'lost42',t:'Find everybody',w:120,ok:(R,D)=>D.found.length>41}];
/* one pea is lost in every run. Names and words by run */
const LOST=[['Norman','I was reading the back of a tin.'],['Beryl','I came for one thing. That was Tuesday.'],['Otis','I thought the line started here.'],['Dot','I rolled. I regret nothing.'],['Mr. Small','Please do not tell them I cried.'],['Ingrid','I hid from The Dent. He waved.'],
 ['Crumb','It is not my real name. It is now.'],['Walter','Fell in the flour. Was a ghost for a week.'],['Fig','Not a fig. Long story.'],['Petra','Four days inside a bagel. Nice view.'],['Hugo','I rose at six. So did the bread.'],['Maude','Old Crusty is my neighbor. He hums.'],
 ['Bjorn','Cold? This is where I am from.'],['Flake','I was frozen once. It was restful.'],['Olga','I sold ice to a popsicle.'],['Stan','I have been sliding since March.'],['Minna','Somebody left the light on. It was me.'],['Gus','A cheese sat on me. We talked.'],
 ['Penny','I know what everything costs.'],['Bill','Beep.'],['Rosie','Nine times round the belt. Worth it.'],['Lou','I was somebody\u2019s change.'],['Queenie','I held the line. Nobody came.'],['Ray','Ask me if you need a bag. Go on.'],
 ['Whisker','I am undercover.'],['Biscuit','The hamster and I had an agreement.'],['Coco','I was raised by a goldfish.'],['Ned','She only wants to play. So she says.'],['Tuna','Wrong name for this aisle.'],['Agnes','I taught a parrot to say pea.'],
 ['Bubbles','I have never been so clean.'],['Clive','Went in green. Came out lemon.'],['Sue','I slid in. I could not slide out.'],['Moppet','The mop and I are just friends.'],['Hattie','Quiet here. I like it.'],['Buck','I lived in a bucket. Good echo.'],
 ['Fern','I have seen the sun. It is big.'],['Basil','Also not my real name.'],['Sprig','I tried to grow. It tickled.'],['June','I told a gnome everything.'],['Sol','I waited by the door. It has a handle.'],['Old Greta','First one out of the bag. What took you?']];
/* what somebody in the crowd says before a run they have not done yet */
const SAYS=['','So this is a store.','Somebody is stuck in a box.','Who moves signs at night?','Left, right. We are good at this.','Something dented is breathing.','It is snowing! No. Flour.','Do we like bread?','I can hear a cob.','There are 300 of us. Nobody panic.','My mother was a pod.','It smells of Tuesday.','Oh. We know this place.','Do not look at the freezer.','Something red is shouting.','Who turned off the lights?','I can skate. I cannot stop.','A cheese is making a speech.','The floor is going somewhere.','We have no money.','Is that a mushroom?','Everything must go. So must we.','Beep. Sorry.','The yoghurts know we are here.','Something purred.','Nobody squeak.','Somebody in that box is crying.','Careful with the egg.','I saw a tail. A long one.','She is right there.','It smells of lemons.','Hold on to somebody.','A bean! A big one!','Shh.','I have never been this clean.','A robot thinks we are dirt.','Is that sunlight?','I can feel the wind.','One more friend in a box.','Just me, then.','We can see the door!','The salad remembers us.'];
/* the camp at the start of every aisle grows with every pea that gets home */
const CAMP=[[120,'A napkin to sit on'],[350,'Matchbox beds'],[700,'A teacup bath'],[1200,'Fairy lights'],[1900,'A sardine-tin sofa'],[2800,'A tea light'],[3900,'A bottle-cap table'],[5200,'A sponge to bounce on'],[6800,'A milk-carton house'],[8800,'A spoon slide'],[11500,'A radio'],[15000,'A golden pea']],camped=n=>CAMP.filter(c=>c[0]<=n).length;
/* END SIM */
/* ---------- drawing: a supermarket flyer. Flat colours, thick ink, dots, price tags ---------- */
const INK='#1c1533',CREAM='#fff6dc',YEL='#ffd21f',RED='#e8262d',TAU=Math.PI*2,FONT='"Arial Black","Archivo Black","Roboto Black",Impact,system-ui,sans-serif';
const LOOK=[
 {wall:'#ffb91d',back:'#c4511c',lip:'#fff1c4',goods:['#e8262d','#fff6dc','#2a9d6e','#ffd21f','#2c6fd6','#f27a1a'],a:'#fff1cf',b:'#ffdf94',ceil:'#2b1a52',deep:'#5b2a6b',shape:0},
 {wall:'#ff9f5a',back:'#8a3d22',lip:'#ffe3bd',goods:['#d98a3a','#f3c06b','#b5602a','#fff0cf','#e76f51','#ffcf7a'],a:'#ffe9d2',b:'#ffc9a0',ceil:'#321a45',deep:'#7a3350',shape:1},
 {wall:'#5fd4f2',back:'#1f5fa8',lip:'#e8fbff',goods:['#ffffff','#8be0ff','#2c6fd6','#ff7aa8','#c6f3ff','#7a6cf0'],a:'#e2f8ff',b:'#ace6fa',ceil:'#141c4e',deep:'#234a94',shape:2},
 {wall:'#ff6fae',back:'#8a1f66',lip:'#ffe0f0',goods:['#ffd21f','#ff4f7b','#ffffff','#35c4c4','#8b4fe0','#ff9a3a'],a:'#f3e6f7',b:'#d5bde6',ceil:'#231047',deep:'#65257c',shape:3},
 {wall:'#7fd06a',back:'#23694a',lip:'#eaffd9',goods:['#ff8a3a','#fff6dc','#e8262d','#3a8ee0','#ffd21f','#8a5a35'],a:'#f2f6d6',b:'#cfe59c',ceil:'#152a45',deep:'#24605a',shape:4},
 {wall:'#3fd6b8',back:'#1a6e80',lip:'#dcfff5',goods:['#ff5fa0','#ffffff','#7a5cf0','#ffd21f','#38a6f0','#b0f04a'],a:'#e4fbf4',b:'#a9ecdb',ceil:'#17204f',deep:'#255f8a',shape:5},
 {wall:'#9bd64a',back:'#3d6b2a',lip:'#fbffd8',goods:['#e8714a','#4aa84a','#f7c948','#d9486e','#7fc24a','#c98a5a'],a:'#fbeed6',b:'#f0cfa2',ceil:'#4a2a66',deep:'#c4567a',shape:6}];
const mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
let g=null; /* the canvas being drawn on */
const fill=(c)=>{g.fillStyle=c;g.fill()},line=(w=5,c=INK)=>{g.lineWidth=w;g.strokeStyle=c;g.lineJoin='round';g.lineCap='round';g.stroke()},
 ell=(x,y,a,b=a,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU)},poly=(...p)=>{g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath()},
 rr=(x,y,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()},
 dots=(x0,y0,x1,y1,step,col,f)=>{g.fillStyle=col;g.beginPath();let j=0;for(let y=y0;y<y1;y+=step*.5,j++)for(let x=x0+(j%2?step*.5:0);x<x1;x+=step){const r=f((x-x0)/(x1-x0),(y-y0)/(y1-y0))*step*.5;if(r>.3){g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}}g.fill()},
 burst=(x,y,r,n=12,k=.78,rot=0)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n+rot,q=i%2?r*k:r;i?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()},
 word=(t,x,y,size,col=INK,out=0,oc=CREAM)=>{g.font=`900 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';if(out){g.lineWidth=out;g.strokeStyle=oc;g.lineJoin='round';g.strokeText(t,x,y)}g.fillStyle=col;g.fillText(t,x,y)};
/* faces. look: -1..1 sideways, up: looks away up the aisle */
const eyes=(x,y,r,gap,{lx=0,ly=0,shut=0,angry=0,w='#fff'}={})=>{for(const s of [-1,1]){const ex=x+s*gap;if(shut){g.beginPath();g.arc(ex,y-r*.3,r*.8,.15*Math.PI,.85*Math.PI);line(r*.38);continue}ell(ex,y,r,r*1.12);fill(w);line(r*.26);ell(ex+lx*r*.42,y+ly*r*.42,r*.5);fill(INK);ell(ex+lx*r*.42-r*.16,y+ly*r*.42-r*.2,r*.15);fill('#fff');if(angry){g.beginPath();g.moveTo(ex-s*r*1.2,y-r*.55-angry*r*.1);g.lineTo(ex+s*r*1.1,y-r*1.45);line(r*.5)}}},
 smile=(x,y,w,h,open=0)=>{g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+h*2,x+w,y);if(open){g.closePath();fill('#7a1330');line(4)}else line(w*.26)};
const bake=(w,h,f,scale=1)=>{const c=mk(w*scale,h*scale),o=g;g=c.getContext('2d');g.scale(scale,scale);f();g=o;return c};
/* one pea, 100 x 100 */
const peaArt=(v,shut)=>bake(100,100,()=>{const col=['#7ed13a','#6cc433','#8fdb45','#79cc3f','#62b92f','#86d640'][v];g.translate(50,52);g.rotate([-.2,.12,0,-.1,.2,.06][v]);ell(0,0,41);fill(col);g.save();ell(0,0,41);g.clip();dots(-41,-5,41,44,11,'#3f8f22',(a,b)=>b*.95);ell(-15,-23,13,8,-.6);fill('#e3ffb0');g.restore();ell(0,0,41);line(6);
 const d=[1,.8,1.1,.9,1,1][v];eyes(0,-8,10*d,14,{ly:-.75,lx:[-.2,.3,0,.2,-.3,0][v],shut});if(v%3===0){ell(0,13,6,7);fill('#7a1330');line(3)}else if(v%3===1)smile(0,11,9,5);else smile(0,10,10,7,1)},.8);
const VEG={ /* helpers, 120 x 150, feet at 140 */
 sprout(){g.translate(60,86);for(const [x,y,r,c] of [[-24,8,30,'#5aa53a'],[24,8,30,'#5aa53a'],[0,-6,40,'#8ccf55']]){ell(x,y,r,r*1.05);fill(c);line(6)}g.beginPath();g.moveTo(0,32);g.lineTo(0,-12);g.moveTo(0,16);g.lineTo(-20,0);g.moveTo(0,16);g.lineTo(20,0);line(4,'#d8f5a8');eyes(0,-16,10,14,{ly:-.6});smile(0,4,9,4)},
 carrot(){g.translate(60,84);for(const a of [-.5,0,.5]){g.save();g.rotate(a);ell(0,-58,8,22);fill('#3fae49');line(5);g.restore()}g.beginPath();g.moveTo(-30,-28);g.quadraticCurveTo(0,-52,30,-28);g.quadraticCurveTo(26,30,0,58);g.quadraticCurveTo(-26,30,-30,-28);fill('#ff8a24');line(6);g.beginPath();g.moveTo(-20,18);g.lineTo(-8,20);g.moveTo(20,6);g.lineTo(9,9);g.moveTo(-9,38);g.lineTo(2,39);line(4,'#c95a0c');eyes(0,-14,10,13,{ly:-.6});smile(0,6,8,6,1)},
 corn(){g.translate(60,82);rr(-26,-56,52,108,26);fill('#ffd21f');g.save();g.clip();g.beginPath();for(let y=-50;y<50;y+=12)for(let x=-26;x<=26;x+=13){g.moveTo(x+5,y);g.arc(x,y,5.4,0,TAU)}line(2.4,'#d99a06');g.restore();rr(-26,-56,52,108,26);line(6);poly(-32,4,-6,56,-20,58);g.beginPath();g.moveTo(-34,-4);g.quadraticCurveTo(-40,50,0,58);g.quadraticCurveTo(-16,30,-34,-4);fill('#4fae3d');line(5);g.beginPath();g.moveTo(34,-4);g.quadraticCurveTo(40,50,0,58);g.quadraticCurveTo(16,30,34,-4);fill('#4fae3d');line(5);eyes(0,-26,10,13,{ly:-.5});g.beginPath();g.moveTo(-14,-7);g.quadraticCurveTo(-7,-14,0,-8);g.quadraticCurveTo(7,-14,14,-7);line(5,'#a35c00')},
 chilli(){g.translate(60,84);g.beginPath();g.moveTo(-26,-30);g.quadraticCurveTo(0,-50,26,-30);g.quadraticCurveTo(34,20,-4,58);g.quadraticCurveTo(-10,60,-8,50);g.quadraticCurveTo(-34,20,-26,-30);fill('#ea2a2f');line(6);ell(-14,-14,5,12,.2);fill('#ff8c80');g.beginPath();g.moveTo(-20,-34);g.quadraticCurveTo(0,-48,20,-34);g.quadraticCurveTo(4,-52,10,-66);g.lineTo(0,-68);g.quadraticCurveTo(-2,-52,-20,-34);fill('#3fae49');line(5);eyes(2,-10,10,13,{ly:-.5,angry:1});smile(2,12,9,6,1)},
 mush(){g.translate(60,88);rr(-20,-14,40,62,16);fill('#ffeccb');line(6);g.beginPath();g.moveTo(-46,-6);g.quadraticCurveTo(-44,-58,0,-58);g.quadraticCurveTo(44,-58,46,-6);g.quadraticCurveTo(0,10,-46,-6);fill('#d9486e');line(6);for(const [x,y,r] of [[-24,-26,8],[4,-40,10],[28,-20,7]]){ell(x,y,r,r*.8);fill('#ffeccb')}eyes(0,14,8,11,{ly:-.5});smile(0,30,7,4)},
 onion(){g.translate(60,86);g.beginPath();g.moveTo(0,-60);g.quadraticCurveTo(-6,-40,-36,-18);g.quadraticCurveTo(-56,40,0,50);g.quadraticCurveTo(56,40,36,-18);g.quadraticCurveTo(6,-40,0,-60);fill('#c78ae0');line(6);g.beginPath();g.moveTo(-2,-44);g.quadraticCurveTo(-34,0,-20,42);g.moveTo(2,-44);g.quadraticCurveTo(34,0,20,42);line(3.5,'#8d4fb0');eyes(0,-2,10,14,{ly:-.4});smile(0,24,8,-4);ell(-24,16,4,7);fill('#7fd4ff');line(2.5);ell(24,18,4,7);fill('#7fd4ff');line(2.5)},
 bean(){g.translate(60,86);g.save();g.rotate(.14);g.beginPath();g.moveTo(-26,-34);g.bezierCurveTo(-18,-66,34,-58,34,-14);g.bezierCurveTo(34,30,16,52,-10,48);g.bezierCurveTo(-42,42,-34,14,-22,2);g.bezierCurveTo(-16,-8,-32,-14,-26,-34);fill('#9fdc7a');line(6);g.restore();eyes(4,-20,10,13,{ly:-.5});smile(4,0,9,6);ell(-18,30,14,8,.5);fill('#d8f7b8')},
 potato(){g.translate(60,90);ell(0,0,46,42,.2);fill('#d6a45c');line(6);for(const [x,y] of [[-28,14],[24,22],[30,-12],[-4,30]]){ell(x,y,5,3);fill('#8d6228')}eyes(-2,-10,10,14,{ly:-.5});smile(-2,12,11,6,1);g.beginPath();g.moveTo(-6,-42);g.quadraticCurveTo(-14,-58,-2,-60);line(5,'#5aa53a')},
 egg(){g.translate(60,84);g.beginPath();g.moveTo(0,-54);g.bezierCurveTo(30,-54,40,-6,40,12);g.bezierCurveTo(40,38,22,50,0,50);g.bezierCurveTo(-22,50,-40,38,-40,12);g.bezierCurveTo(-40,-6,-30,-54,0,-54);fill('#fff3e0');line(6);ell(-14,-22,7,12,.4);fill('#fff');eyes(0,0,9,14,{ly:-.7});ell(0,20,6,7);fill('#7a1330')}};
const vegArt=(id,s=1)=>bake(120,150,()=>VEG[id](),s);
/* things past their date, 160 x 160, feet at 150. A tag with their number goes on later */
const FOE={
 bun(m){g.translate(80,92);ell(0,0,62,54);fill('#d99148');line(7);g.save();ell(0,0,62,54);g.clip();dots(-62,0,62,58,14,'#9a5a22',(a,b)=>b);ell(-20,-34,24,9,-.3);fill('#f6c987');for(const [x,y,r] of [[36,-20,12],[-44,10,10],[10,38,9]]){ell(x,y,r,r*.8);fill('#7fb3a0')}g.restore();eyes(0,-12,12,18,{ly:.4,angry:1});smile(0,16,14,-6)},
 can(){g.translate(80,88);g.rotate(-.06);g.beginPath();g.moveTo(-46,-50);g.lineTo(-46,44);g.quadraticCurveTo(0,66,46,44);g.lineTo(46,8);g.lineTo(34,-4);g.lineTo(46,-18);g.lineTo(46,-50);fill('#b9c4cf');line(7);g.save();g.clip();g.fillStyle='#e8262d';g.fillRect(-50,-28,100,60);g.fillStyle=CREAM;g.fillRect(-50,-28,100,7);g.fillRect(-50,25,100,7);g.restore();ell(0,-50,46,13);fill('#e6edf3');line(6);ell(0,-50,30,7);line(4,'#8f9dab');eyes(-4,-6,12,17,{ly:.4,angry:1});smile(-4,17,12,-5)},
 muffin(){g.translate(80,92);poly(-38,6,38,6,28,56,-28,56);fill('#ffcf7a');line(7);g.beginPath();for(let x=-24;x<=24;x+=12){g.moveTo(x,10);g.lineTo(x*.76,52)}line(4,'#b5602a');g.beginPath();g.moveTo(-52,8);g.bezierCurveTo(-70,-20,-40,-40,-30,-36);g.bezierCurveTo(-20,-66,26,-66,32,-36);g.bezierCurveTo(56,-36,64,-8,50,8);g.closePath();fill('#8a4b2a');line(7);for(const [x,y] of [[-30,-8],[-12,-46],[20,-44],[36,-14]]){ell(x,y,6);fill('#6fae9a')}eyes(0,-20,11,17,{ly:.4,angry:1});smile(0,-1,10,-3)},
 lolly(){g.translate(80,84);rr(-9,36,18,34,8);fill('#e0b06a');line(6);g.beginPath();g.moveTo(-38,40);g.lineTo(-38,-24);g.arc(0,-24,38,Math.PI,0);g.lineTo(38,40);g.quadraticCurveTo(30,54,20,42);g.quadraticCurveTo(8,60,-6,44);g.quadraticCurveTo(-24,58,-38,40);fill('#ff7aa8');line(7);g.save();g.clip();g.fillStyle='#8be0ff';g.fillRect(-40,-66,80,34);g.fillStyle='#fff';g.globalAlpha=.8;for(const [x,y,r] of [[-26,-46,9],[24,-10,8],[-22,22,10],[20,30,6]]){burst(x,y,r,6,.4);g.fill()}g.restore();eyes(0,-10,12,16,{ly:.4,angry:1});smile(0,14,11,-4)},
 yog(){g.translate(80,92);poly(-44,-34,44,-34,32,54,-32,54);fill('#fff');line(7);g.save();g.clip();g.fillStyle='#ff6fae';g.fillRect(-50,-10,100,36);dots(-50,26,50,56,10,'#ffb0d2',()=>.6);g.restore();poly(-44,-34,44,-34,32,54,-32,54);line(7);g.beginPath();g.moveTo(-50,-34);g.quadraticCurveTo(-30,-70,30,-62);g.quadraticCurveTo(66,-60,50,-34);g.closePath();fill('#a7e08a');line(7);ell(-10,-52,7,5);fill('#dff7c8');eyes(0,2,12,17,{ly:.4,angry:1});smile(0,27,11,-4)},
 milk(){g.translate(80,88);poly(-38,-30,38,-30,44,56,-44,56);fill('#fff');line(7);g.save();g.clip();g.fillStyle='#2c6fd6';g.beginPath();g.moveTo(-50,60);g.lineTo(-50,30);g.quadraticCurveTo(-20,10,0,30);g.quadraticCurveTo(24,48,50,24);g.lineTo(50,60);g.fill();g.restore();poly(-38,-30,38,-30,24,-58,-24,-58);fill('#cfe0f5');line(7);rr(-26,-70,52,14,3);fill('#2c6fd6');line(6);eyes(0,-6,12,17,{ly:.4,angry:1});smile(0,17,11,-4)},
 tomato(){g.translate(80,94);g.beginPath();g.moveTo(-58,0);g.bezierCurveTo(-60,-46,-20,-50,0,-38);g.bezierCurveTo(24,-52,60,-44,58,2);g.bezierCurveTo(56,54,-54,56,-58,0);fill('#e0452c');line(7);g.save();g.clip();ell(-34,24,18,12);fill('#7a8a4a');ell(36,-18,12,9);fill('#7a8a4a');ell(-28,-22,9,14,.6);fill('#ff9b80');g.restore();burst(0,-40,20,5,.35,.3);fill('#3f8f3a');line(5);eyes(0,-4,12,18,{ly:.4,angry:1});smile(0,24,13,-5)},
 cheese(){g.translate(80,90);poly(-66,10,40,-54,68,-14,-60,30);g.beginPath();g.moveTo(-66,4);g.lineTo(34,-58);g.quadraticCurveTo(66,-40,68,-10);g.closePath();fill('#ffe27a');line(7);poly(-66,4,68,-10,68,50,-66,56);fill('#ffc42e');line(7);for(const [x,y,r] of [[-44,40,8],[50,34,10],[52,2,6],[8,46,6]]){ell(x,y,r,r*.85);fill('#d98f0c');line(3.5)}for(const [x,y] of [[16,-34],[42,-30]]){ell(x,y,9,5,-.4);fill('#6fae9a')}eyes(-4,14,13,19,{ly:.4,angry:1});smile(-4,38,14,-5)},
 pie(){g.translate(80,94);poly(-62,0,62,0,46,48,-46,48);fill('#c7d0da');line(7);g.beginPath();g.moveTo(-68,2);g.bezierCurveTo(-60,-54,60,-54,68,2);g.closePath();fill('#c77a35');line(7);g.beginPath();for(const x of [-34,0,34]){g.moveTo(x-7,-28+Math.abs(x)*.3);g.lineTo(x+5,-16+Math.abs(x)*.3)}line(6,'#6d3411');for(const x of [-44,30]){ell(x,-6,10,6);fill('#7fb3a0')}eyes(0,16,12,18,{ly:.4,angry:1});smile(0,36,13,-3)}};
const ROW=['can','muffin','lolly','yog','can','milk','tomato'],BIG=['pie','pie','cheese','cheese','pie','cheese','cheese'];
const foeName=(k,a)=>k===0?'bun':k===1?ROW[a]:k===2?'milk':BIG[a];
/* the two walls of an aisle: shelves full of made-up goods. 768 wide = 12 steps of floor */
const wallArt=a=>bake(768,512,()=>{const L=LOOK[a];let rs=77+a*31;const q=()=>(rs=(rs*16807)%2147483647)/2147483647;g.fillStyle=L.back;g.fillRect(0,0,768,512);
 dots(0,0,768,512,16,'rgba(28,21,51,.25)',(x,y)=>.5);
 for(let row=0;row<4;row++){const y=row*122+118,hh=104;let x=8;const bay=()=>x%384;while(x<752){const c=L.goods[q()*6|0],c2=L.goods[q()*6|0],w=26+q()*26|0,n=1+(q()*4|0),h=hh*(.55+q()*.38),sh=(L.shape===5&&q()<.6)?1:(L.shape===0&&q()<.7)?0:L.shape===1&&q()<.6?2:3;
   for(let i=0;i<n&&x+w<760;i++){if(Math.abs((x+w/2)%384-0)<14||384-(x%384)<w){x+=6}
    if(sh===0){rr(x,y-h,w-3,h,6);fill('#cdd6de');line(3);g.fillStyle=c;g.fillRect(x+1.5,y-h*.8,w-6,h*.62);g.fillStyle=c2;g.fillRect(x+1.5,y-h*.55,w-6,h*.16)}
    else if(sh===1){rr(x+w*.28,y-h,w*.4,h*.3,3);fill(c2);line(3);rr(x,y-h*.76,w-3,h*.76,9);fill(c);line(3);ell(x+w/2-1,y-h*.36,w*.28,h*.16);fill(CREAM)}
    else if(sh===2){rr(x,y-h*.6,w+8,h*.6,14);fill(c);line(3);g.beginPath();g.moveTo(x+10,y-h*.42);g.lineTo(x+16,y-h*.22);g.moveTo(x+22,y-h*.42);g.lineTo(x+28,y-h*.22);line(3,'#8a4b2a');x+=8}
    else{rr(x,y-h,w-3,h,3);fill(c);line(3);burst(x+w/2-1.5,y-h*.55,w*.3,8,.7);fill(c2)}x+=w}
   x+=q()<.18?26:3}
  g.fillStyle=L.lip;g.fillRect(0,y,768,14);g.fillStyle=INK;g.fillRect(0,y-1.5,768,3);g.fillRect(0,y+13,768,3);
  for(let i=0;i<9;i++){const lx=q()*730;g.fillStyle=q()<.35?YEL:'#fff';g.fillRect(lx,y+2,30,10);g.fillStyle=RED;g.fillRect(lx+5,y+5,14,4)}}
 for(const x of [0,384]){g.fillStyle=L.wall;g.fillRect(x,0,20,512);g.fillStyle=INK;g.fillRect(x+19,0,4,512);g.fillRect(x-2,0,3,512)}});
/* what bosses look like. Each is drawn live in a box about 200 wide, feet at y=0. o: open 0..1, t: time, hurt 0..1 */
const HUGE=[
 (o,t)=>{g.rotate(Math.sin(t*2)*.05);const k=o;g.beginPath();g.moveTo(-84,-190);g.lineTo(-84,-16);g.quadraticCurveTo(0,22,84,-16);g.lineTo(84,-70);g.lineTo(56,-92);g.lineTo(84,-122);g.lineTo(84,-190);fill('#b9c4cf');line(9);g.save();g.clip();g.fillStyle='#e8262d';g.fillRect(-90,-160,180,112);g.fillStyle=YEL;g.fillRect(-90,-160,180,12);g.fillRect(-90,-60,180,12);dots(-90,-60,90,10,14,'#7f8fa0',(a,b)=>b);g.restore();
  g.save();g.translate(-84,-190);g.rotate(-k*1.25);g.translate(84,0);ell(0,0,84,22);fill('#e6edf3');line(9);ell(0,0,58,13);line(5,'#8f9dab');g.restore();if(k>.1){ell(0,-190,76,18);fill('#ff8a24');line(7);for(let i=0;i<4;i++){ell(-40+i*26,-192+Math.sin(t*5+i)*3,13,9);fill('#ffb35c');line(4)}}eyes(-10,-112,20,28,{ly:.4,angry:k<.5?1:0,shut:0});smile(-10,-70,22,k>.5?10:-9,k>.5)},
 (o,t)=>{g.beginPath();g.moveTo(-104,0);g.quadraticCurveTo(-120,-140,-70,-170);g.quadraticCurveTo(0,-206,70,-170);g.quadraticCurveTo(120,-140,104,0);g.closePath();fill('#c97b34');line(9);g.save();g.clip();dots(-110,-70,110,4,16,'#8a4a1a',(a,b)=>b);g.restore();for(const x of [-50,0,50]){ell(x,-160+Math.abs(x)*.16,20,9,-.5);fill('#f3c98a');line(5)}
  const w=62+o*8;rr(-w,-134,w*2,116,40);fill(o>.3?'#fff0cf':'#e6a65a');line(8);if(o>.3)for(const [x,y] of [[-36,-40],[34,-44],[0,-30]]){ell(x,y,7,5);fill('#e2c48e')}eyes(0,-96,19,29,{ly:.4,angry:o<.5?1:0});smile(0,-54,24,o>.5?11:-10,o>.5);g.save();g.translate(0,-184);poly(-46,0,-52,-44,-24,-20,0,-54,24,-20,52,-44,46,0);fill(YEL);line(8);g.restore()},
 (o,t)=>{poly(-104,-104,60,-190,112,-128,-104,-104);g.beginPath();g.moveTo(-108,-104);g.lineTo(50,-190);g.quadraticCurveTo(108,-172,112,-120);g.closePath();fill('#ffe27a');line(9);poly(-108,-104,112,-120,112,0,-108,0);fill('#ffc42e');line(9);g.save();g.clip();dots(-110,-50,114,4,15,'#d98f0c',(a,b)=>b);g.restore();for(const [x,y,r] of [[-84,-30,13],[88,-90,11],[80,-26,16],[-86,-80,8]]){ell(x,y,r,r*.85);fill('#d98f0c');line(5)}
  poly(-26,-22,0,-12,26,-22,26,2,0,-6,-26,2);fill(RED);line(6);eyes(0,-78,19,30,{ly:.4,angry:o<.5?1:0,lx:Math.sin(t)*.4});g.beginPath();g.moveTo(-24,-48);g.quadraticCurveTo(-12,-58,0,-49);g.quadraticCurveTo(12,-58,24,-48);line(9,'#8a5a10');if(o>.4){ell(0,-36,17,12);fill('#7a1330');line(6)}g.save();g.translate(4,-172);g.rotate(-.18-o*.5);g.translate(0,-o*16);rr(-52,-8,104,14,6);fill(INK);rr(-32,-66,64,62,5);fill(INK);g.fillStyle=RED;g.fillRect(-32,-22,64,12);g.restore()},
 (o,t)=>{const pots=[[-66,-104,-.1,'#ff6fae'],[2,-120,.06,'#8be0ff'],[64,-102,.12,'#ffb35c'],[-34,-166,-.12,'#b48cf2'],[34,-168,.1,'#a7e08a']];for(const [x,y,r,c] of pots){g.save();g.translate(x,y+Math.sin(t*3+x)*3-o*10);g.rotate(r);poly(-34,-26,34,-26,26,44,-26,44);fill('#fff');line(7);g.fillStyle=c;g.fillRect(-27,-4,54,22);if(o>.3){ell(0,-28,34,12);fill(c);line(6)}else{ell(0,-28,36,8);fill('#dfe6ee');line(6)}eyes(0,2,9,13,{ly:.4,angry:o<.5?1:0});g.restore()}
  poly(-112,-92,112,-92,96,0,-96,0);fill('#e8262d');line(9);g.save();g.clip();g.beginPath();for(let x=-110;x<120;x+=22){g.moveTo(x,-92);g.lineTo(x*.86,0)}for(let y=-72;y<0;y+=22){g.moveTo(-112,y);g.lineTo(112,y)}line(5,'#a3121f');g.restore();burst(0,-46,46,14,.8,t*.2);fill(YEL);line(7);word('-90%',0,-45,28,RED)},
 (o,t)=>{const y=o>.4?10:0;g.beginPath();g.moveTo(-96,0);g.quadraticCurveTo(-112,-90,-60,-110);g.lineTo(60,-110);g.quadraticCurveTo(112,-90,96,0);g.closePath();fill('#f29a4a');line(9);for(const s of [-1,1]){g.beginPath();g.moveTo(s*78,-150);g.lineTo(s*82,-226);g.lineTo(s*30,-194);g.closePath();fill('#f29a4a');line(9);poly(s*70,-170,s*74,-206,s*46,-188);fill('#ffc6b0')}ell(0,-130+y,92,74);fill('#f29a4a');line(9);g.beginPath();for(const x of [-22,0,22]){g.moveTo(x,-200+y);g.lineTo(x*.8,-176+y)}line(9,'#b85e1c');ell(0,-104+y,42,30);fill('#fff1dc');eyes(0,-142+y,19,38,{ly:.5,shut:o>.4,w:'#e9ff9a'});poly(-9,-116+y,9,-116+y,0,-106+y);fill('#ff7a90');line(4);if(o>.4){ell(0,-88+y,20,18);fill('#7a1330');line(6);ell(0,-80+y,12,8);fill('#ff7a90')}else{g.beginPath();g.moveTo(-18,-96+y);g.quadraticCurveTo(-9,-84+y,0,-98+y);g.quadraticCurveTo(9,-84+y,18,-96+y);line(6)}g.beginPath();for(const s of [-1,1])for(const k of [-8,4]){g.moveTo(s*46,-106+y+k*.6);g.lineTo(s*102,-112+y+k*2)}line(4);for(const s of [-1,1]){ell(s*50,-8,30,17);fill('#fff1dc');line(8)}ell(0,-58+y,13);fill(YEL);line(6)},
 (o,t)=>{for(const s of [-1,1]){g.save();g.translate(s*70,-10);g.scale(1,.42);g.rotate(t*6*s);burst(0,0,58,10,.72);fill('#38a6f0');line(8);g.restore()}rr(-88,-150,176,134,30);fill('#f3f7fb');line(9);g.save();g.clip();g.fillStyle='#3fd6b8';g.fillRect(-90,-62,180,50);dots(-90,-62,90,-16,14,'#1a9a86',(a,b)=>b);g.restore();rr(-88,-150,176,134,30);line(9);rr(-64,-132,128,62,18);fill(INK);if(o>.4){g.beginPath();for(const s of [-1,1]){g.moveTo(s*28-11,-112);g.lineTo(s*28+11,-90);g.moveTo(s*28+11,-112);g.lineTo(s*28-11,-90)}line(7,'#ffd21f')}else for(const s of [-1,1]){rr(s*28-13,-114+Math.sin(t*3)*2,26,22,7);fill('#7cf5ff');g.beginPath();g.moveTo(s*12,-108);g.lineTo(s*44,-120);line(7,INK)}rr(-14,-184,28,34,6);fill(o>.4?RED:YEL);line(7);g.save();g.translate(88,-60);g.rotate(o*1.3);rr(-6,-26,34,52,8);fill(RED);line(7);g.restore();word('9',0,-42,34,'#fff')},
 (o,t)=>{g.save();g.translate(0,-96);const leaf=(x,y,r,s,c)=>{g.save();g.translate(x,y);g.rotate(r+Math.sin(t*2+x)*.06);g.beginPath();g.moveTo(0,30*s);g.bezierCurveTo(-46*s,16*s,-40*s,-50*s,-8*s,-58*s);g.bezierCurveTo(4*s,-74*s,30*s,-56*s,28*s,-40*s);g.bezierCurveTo(52*s,-10*s,30*s,20*s,0,30*s);fill(c);line(7);g.beginPath();g.moveTo(0,24*s);g.lineTo(-2*s,-44*s);line(4,'#d8f5a8');g.restore()};leaf(-66,-40-o*14,-.7,1.05,'#4a9a3f');leaf(64,-44-o*14,.7,1.05,'#6a8a2f');leaf(-24,-66-o*22,-.2,1.15,'#7ab84a');leaf(32,-70-o*22,.3,1.1,'#94c95a');g.restore();
  g.beginPath();g.moveTo(-100,-128+o*26);g.quadraticCurveTo(-116,-50,-92,0);g.lineTo(92,0);g.quadraticCurveTo(116,-50,100,-128+o*26);for(let i=0;i<8;i++)g.lineTo(100-(i+1)*25+12,(i%2?-128:-112)+o*26);g.closePath();g.globalAlpha=.9;fill('#cfeef5');g.globalAlpha=1;line(9);g.beginPath();g.moveTo(-84,-96);g.quadraticCurveTo(-94,-50,-80,-16);line(7,'#fff');ell(66,-20,20,12,.3);fill('#9a8a3a');rr(-50,-46,100,34,6);fill(YEL);line(6);word('MONDAY',0,-28,20,RED);eyes(0,-82,18,30,{ly:.4,angry:o<.5?1:0});if(o>.5)smile(0,-60,14,5,1)}];
/* toppings: found in golden tins. 100 x 100, sits on a pea's head at the bottom of the box */
const HATART=[
 ['cone','Party cone',()=>{poly(50,14,74,82,26,82);fill('#ff5fa0');g.save();g.clip();dots(20,20,80,90,16,YEL,()=>.7);g.restore();poly(50,14,74,82,26,82);line(5);burst(50,14,11,7,.5);fill(YEL);line(3)}],
 ['chef','Chef hat',()=>{for(const [x,y] of [[32,44],[68,44],[50,34]]){ell(x,y,20,18);fill('#fff');line(5)}rr(30,50,40,34,4);fill('#fff');line(5);g.fillStyle='#fff';g.fillRect(33,42,34,16)}],
 ['bow','Birthday bow',()=>{for(const s of [-1,1]){poly(50,72,50+s*32,54,50+s*32,90);fill(RED);line(5)}ell(50,72,9);fill('#ff8c80');line(5)}],
 ['crown','Paper crown',()=>{poly(24,86,20,48,36,62,50,40,64,62,80,48,76,86);fill(YEL);line(5);for(const x of [34,50,66]){ell(x,76,4);fill(RED)}}],
 ['bobble','Bobble hat',()=>{g.beginPath();g.moveTo(24,80);g.quadraticCurveTo(26,36,50,36);g.quadraticCurveTo(74,36,76,80);g.closePath();fill('#2c6fd6');line(5);rr(20,70,60,16,7);fill('#fff');line(5);burst(50,32,13,12,.8);fill('#fff');line(4)}],
 ['daisy','Daisy',()=>{g.beginPath();g.moveTo(50,88);g.lineTo(52,58);line(6,'#3f8f3a');for(let i=0;i<7;i++){const a=i*TAU/7;ell(52+Math.cos(a)*15,46+Math.sin(a)*15,9,9);fill('#fff');line(3)}ell(52,46,9);fill(YEL);line(3)}],
 ['top','Top hat',()=>{rr(18,76,64,11,5);fill(INK);rr(30,34,40,48,4);fill(INK);g.fillStyle='#8b4fe0';g.fillRect(30,64,40,10)}],
 ['spin','Propeller',()=>{g.beginPath();g.moveTo(26,84);g.quadraticCurveTo(28,54,50,54);g.quadraticCurveTo(72,54,74,84);g.closePath();fill(RED);line(5);g.beginPath();g.moveTo(50,54);g.lineTo(50,42);line(5);ell(32,40,18,7,.1);fill(YEL);line(4);ell(68,40,18,7,-.1);fill('#38a6f0');line(4)}],
 ['egg','Half an egg',()=>{g.beginPath();g.moveTo(22,82);g.quadraticCurveTo(24,30,50,28);g.quadraticCurveTo(76,30,78,82);g.lineTo(66,72);g.lineTo(56,84);g.lineTo(46,72);g.lineTo(34,84);g.closePath();fill('#fff3e0');line(5)}],
 ['cherry','Cherry',()=>{ell(50,68,18);fill(RED);line(5);ell(44,62,4,6,.6);fill('#fff');g.beginPath();g.moveTo(50,52);g.quadraticCurveTo(52,30,68,24);line(5,'#3f8f3a')}],
 ['pan','Saucepan',()=>{rr(28,52,44,32,7);fill('#9aa8b6');line(5);rr(70,56,26,9,4);fill(INK);rr(24,48,52,9,4);fill('#cfd8e0');line(5)}],
 ['sale','Sale sticker',()=>{burst(50,60,28,12,.8,.2);fill(YEL);line(5);word('-50',50,61,22,RED)}]];
/* what makes an aisle its own: two things that stand by the shelves, one that hangs, one on the floor, one in the air.
   stand: 170 x 210, feet at 200. hang: 200 x 120 from the top. floor: 100 x 100 from above. air: 30 x 30 */
const wheel=(x,y,r=11)=>{ell(x,y,r);fill('#5f6d7b');line(5)},crate=(x,y,w,h,c)=>{rr(x,y,w,h,5);fill(c);line(6);g.beginPath();g.moveTo(x+4,y+h*.5);g.lineTo(x+w-4,y+h*.5);line(4)};
const PROP=[
 [()=>{const c=[RED,'#2c6fd6','#2a9d6e',YEL];let k=0;for(let r=0;r<4;r++)for(let i=0;i<4-r;i++){const x=15+r*18+i*36,y=154-r*46;rr(x,y,34,46,7);fill('#d5dde5');g.fillStyle=c[k++%4];g.fillRect(x,y+10,34,25);rr(x,y,34,46,7);line(5);ell(x+17,y+22,7,6);fill(CREAM)}},
  ()=>{crate(20,128,126,72,'#e8b46a');crate(36,62,98,66,'#edbd7c');for(const [x,c] of [[56,RED],[84,'#2c6fd6'],[112,YEL]]){rr(x-12,24,24,38,6);fill(c);line(5)}},
  ()=>{for(const [x,l,c] of [[40,50,RED],[100,74,YEL],[160,44,'#2a9d6e']]){g.beginPath();g.moveTo(x,0);g.lineTo(x,l);line(4);rr(x-17,l,34,40,7);fill('#d5dde5');g.fillStyle=c;g.fillRect(x-17,l+9,34,21);rr(x-17,l,34,40,7);line(5)}},
  ()=>{rr(24,30,52,38,5);fill('#fff');line(5);g.fillStyle=RED;g.fillRect(32,38,36,8);g.fillRect(32,52,22,6)},null],
 [()=>{rr(14,40,142,160,12);fill('#8f9dab');line(8);rr(30,86,110,76,12);fill('#3a1c14');line(7);ell(85,148,42,16);fill('#ff8a24');ell(85,152,26,10);fill(YEL);for(const x of [58,112]){ell(x,128,20,13);fill('#e0a050');line(5)}for(const x of [44,72,100,128]){ell(x,64,8);fill(x<60?RED:'#fff');line(4)}rr(22,176,126,12,5);fill('#5f6d7b');line(4)},
  ()=>{for(const [x,y,w] of [[16,128,76],[76,138,80],[44,68,80]]){rr(x,y,w,200-y>72?66:200-y,18);fill('#fff6e6');line(7);rr(x+w*.24,y+22,w*.52,22,4);fill('#e76f51');line(4)}g.beginPath();g.moveTo(64,66);g.quadraticCurveTo(84,40,106,66);line(7)},
  ()=>{for(const [x,l] of [[46,26],[150,42]]){g.beginPath();g.moveTo(x,0);g.lineTo(x,l);line(4);g.beginPath();g.moveTo(x-26,l+54);g.bezierCurveTo(x-60,l,x+30,l-14,x+8,l+42);g.moveTo(x+26,l+54);g.bezierCurveTo(x+60,l,x-30,l-14,x-8,l+42);line(17);line(9,'#c9772f')}},
  ()=>{g.globalAlpha=.8;for(const [x,y,a,b] of [[46,52,34,24],[72,36,15,11],[24,76,11,8]]){ell(x,y,a,b);fill('#fffaf0')}g.globalAlpha=1},()=>{ell(15,15,8);fill('rgba(255,250,240,.95)')}],
 [()=>{rr(8,104,154,92,12);fill('#fff');line(8);rr(8,104,154,26,10);fill('#8be0ff');line(7);g.fillStyle='#2c6fd6';g.fillRect(14,152,142,18);for(const [x,c] of [[40,'#ff7aa8'],[74,YEL],[108,'#7a6cf0'],[136,'#ff7aa8']]){rr(x-13,76,26,34,11);fill(c);line(5)}burst(85,161,20,6,.35);fill('#fff');line(4)},
  ()=>{for(const [y,r] of [[156,44],[92,33],[44,25]]){ell(85,y,r*1.1,r);fill('#f2fbff');line(7)}poly(85,46,118,54,85,58);fill('#ff8a24');line(4);for(const x of [76,94]){ell(x,36,4);fill(INK)}g.beginPath();g.moveTo(58,66);g.quadraticCurveTo(85,82,112,66);line(15);line(7,RED);for(const y of [96,112]){ell(85,y,4);fill(INK)}rr(54,8,62,12,4);fill('#2c6fd6');line(5)},
  ()=>{for(let i=0;i<9;i++){const x=12+i*22,h=[46,78,34,96,58,40,84,50,66][i];poly(x-11,0,x+11,0,x+1,h);fill(i%3?'#d9f5ff':'#fff');line(4)}},
  ()=>{g.translate(50,50);for(let i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-40);g.moveTo(-11,-34);g.lineTo(0,-22);g.lineTo(11,-34);line(6,'#fff')}},()=>{burst(15,15,10,6,.4);fill('#fff')}],
 [()=>{rr(20,96,130,104,8);fill('#8b4fe0');line(8);rr(10,84,150,22,8);fill('#3b3357');line(7);rr(84,36,58,48,8);fill('#5f6d7b');line(7);rr(92,44,42,22,4);fill('#7cf5ff');line(4);g.beginPath();g.moveTo(38,84);g.lineTo(38,24);line(9);ell(38,20,18);fill(YEL);line(6);word('5',38,22,24,RED);rr(48,62,30,22,4);fill('#ff4f7b');line(5)},
  ()=>{rr(54,120,62,80,8);fill(RED);line(8);rr(70,146,30,22,4);fill(INK);ell(85,72,52);fill('#e6f6ff');line(8);g.save();ell(85,72,46);g.clip();let i=0;for(let y=52;y<122;y+=19)for(let x=44;x<132;x+=19){ell(x+(i%2)*6,y,10);fill([YEL,RED,'#35c4c4','#8b4fe0','#7ed13a'][i++%5]);line(3)}g.restore();rr(62,12,46,14,6);fill(RED);line(6)},
  ()=>{for(const [x,n,c] of [[46,'3','#7ed13a'],[152,'7',RED]]){g.beginPath();g.moveTo(x,0);g.lineTo(x,30);line(5);rr(x-30,28,60,58,13);fill(c);line(7);word(n,x,59,40,'#fff',7,INK)}},
  ()=>{g.beginPath();g.moveTo(34,8);g.lineTo(70,14);g.quadraticCurveTo(56,50,68,90);g.lineTo(28,84);g.quadraticCurveTo(42,46,34,8);fill('#fff');line(5);g.beginPath();for(const y of [30,44,58]){g.moveTo(44,y);g.lineTo(58,y+2)}line(4,'#8f9dab')},null],
 [()=>{rr(10,84,150,112,8);fill('#a9e4fa');line(8);g.fillStyle='#ffd98a';g.fillRect(15,172,140,20);for(const [x,h] of [[34,54],[134,42]]){g.beginPath();g.moveTo(x,176);g.quadraticCurveTo(x+12,176-h*.5,x,176-h);line(9,'#3f8f3a')}for(const [x,y,s,c] of [[72,126,1,'#ff8a24'],[112,150,-1,'#8b4fe0']]){poly(x-s*16,y,x-s*32,y-11,x-s*32,y+11);fill(c);line(4);ell(x,y,18,12);fill(c);line(5);ell(x+s*8,y-3,3);fill(INK)}rr(10,84,150,18,6);fill('#23694a');line(7)},
  ()=>{rr(76,30,20,166,5);fill('#d9a05b');line(6);rr(30,184,112,16,7);fill('#8a5a35');line(6);rr(18,86,96,18,8);fill('#8a5a35');line(6);rr(64,20,92,18,8);fill('#8a5a35');line(6);ell(46,62,30,26);fill('#3b3357');for(const s of [-1,1]){poly(46+s*26,50,46+s*24,20,46+s*6,38);fill('#3b3357')}for(const x of [36,58]){ell(x,60,8,9);fill('#e9ff9a');ell(x,61,3,7);fill(INK)}},
  ()=>{g.beginPath();g.moveTo(100,0);g.lineTo(100,16);line(5);g.beginPath();g.moveTo(58,112);g.lineTo(58,56);g.arc(100,56,42,Math.PI,0);g.lineTo(142,112);g.closePath();fill('rgba(255,246,220,.5)');for(const x of [72,86,100,114,128]){g.moveTo(x,22);g.lineTo(x,112)}line(4);ell(102,80,18,16);fill(YEL);line(5);poly(118,76,132,80,118,86);fill('#ff8a24');line(3);ell(108,75,3);fill(INK);rr(50,106,100,12,5);fill('#23694a');line(5)},
  ()=>{g.globalAlpha=.55;for(const [x,y] of [[34,68],[70,28]]){ell(x,y,13,11);fill('#8a5a35');for(const d of [-12,0,12]){ell(x+d,y-16+Math.abs(d)*.3,5,6);fill('#8a5a35')}}g.globalAlpha=1},null],
 [()=>{rr(14,58,142,140,12);fill('#fff');line(8);g.fillStyle='#ccd6e4';g.fillRect(20,64,130,24);ell(128,76,8);fill(RED);line(4);ell(85,140,46);fill('#5f6d7b');line(7);ell(85,140,35);fill('#8be0ff');line(5);g.save();ell(85,140,33);g.clip();ell(66,158,24,14,.3);fill('#ff5fa0');ell(106,152,20,12,-.4);fill(YEL);g.restore()},
  ()=>{g.beginPath();g.moveTo(128,8);g.lineTo(96,150);line(13);line(6,'#e8b46a');for(const d of [-24,-8,8,24]){g.beginPath();g.moveTo(126,10);g.quadraticCurveTo(126+d*1.3,24,124+d*1.2,58);line(15);line(8,'#fff')}poly(30,116,124,116,112,200,42,200);fill('#2c6fd6');line(8);ell(77,116,47,13);fill('#a9ecdb');line(6);for(const [x,y,r] of [[56,106,12],[78,98,15],[100,108,10]]){ell(x,y,r);fill('#fff');line(4,'#38a6f0')}},
  ()=>{g.beginPath();g.moveTo(0,6);g.quadraticCurveTo(100,34,200,6);line(5);for(const [x,c] of [[40,'#ff5fa0'],[160,YEL]]){rr(x-14,20,28,50,8);fill(c);line(5);ell(x+14,70,20,13,.2);fill(c);line(5)}rr(84,26,34,46,10);fill('#7a5cf0');line(5);for(const x of [88,98,108,117]){rr(x-5,64,10,26,5);fill('#7a5cf0');line(4)}},
  ()=>{g.globalAlpha=.75;ell(50,50,44,30,.2);fill('#d8fbff');ell(50,50,44,30,.2);line(3,'#38a6f0');ell(36,40,12,6,.3);fill('#fff');g.globalAlpha=1},()=>{ell(15,15,11);fill('rgba(255,255,255,.45)');line(2.5,'#38a6f0');ell(11,11,3);fill('#fff')}],
 [()=>{g.beginPath();g.moveTo(85,140);g.quadraticCurveTo(80,90,85,62);line(13);line(6,'#4aa84a');for(const s of [-1,1]){ell(85+s*24,112,22,11,s*-.5);fill('#58b04a');line(5)}burst(85,44,46,12,.72);fill(YEL);line(6);ell(85,44,22);fill('#7a4326');line(5);poly(44,138,126,138,114,200,56,200);fill('#e8714a');line(8);rr(38,130,94,20,5);fill('#f08a5c');line(7)},
  ()=>{rr(46,120,78,80,24);fill('#2c6fd6');line(8);rr(44,154,82,13,4);fill(INK);rr(76,150,20,20,3);fill(YEL);line(4);ell(85,98,34,32);fill('#ffcaa0');line(6);g.beginPath();g.moveTo(52,98);g.quadraticCurveTo(56,160,85,164);g.quadraticCurveTo(114,160,118,98);g.quadraticCurveTo(100,116,85,106);g.quadraticCurveTo(70,116,52,98);fill('#fff');line(6);ell(85,100,10,8);fill('#ff9a8a');line(4);for(const x of [72,98]){ell(x,86,4,5);fill(INK)}poly(44,78,126,78,92,6);fill(RED);line(8)},
  ()=>{for(const x of [64,136]){g.beginPath();g.moveTo(100,0);g.lineTo(x,48);line(4)}g.beginPath();g.moveTo(52,46);g.quadraticCurveTo(100,122,148,46);g.closePath();fill('#8a5a35');line(6);for(const [x,y,c] of [[60,40,'#d9486e'],[82,30,'#ff8fc0'],[104,38,YEL],[124,30,'#d9486e'],[144,42,'#ff8fc0']]){ell(x,y+12,15,11);fill('#58b04a');line(3);burst(x,y,15,6,.62);fill(c);line(4)}},
  ()=>{for(const [x,y,r,c] of [[34,36,.5,'#7fc24a'],[70,64,-.8,'#4aa84a']]){g.save();g.translate(x,y);g.rotate(r);ell(0,0,25,11);fill(c);line(4);g.beginPath();g.moveTo(-20,0);g.lineTo(20,0);line(3);g.restore()}},()=>{for(const s of [-1,1]){ell(15+s*6,13,7,9,s*.5);fill('#ff8fc0');line(2)}g.beginPath();g.moveTo(15,6);g.lineTo(15,23);line(3)}]];
/* standing and hanging things come every 15 steps, the floor ones every 7 */
const decor=(R,t)=>{const a=R.L.a,Z=R.z,P=PROP[a];for(let i=Math.floor((Z-9)/7);i*7<Z+52;i++){const z=i*7+2,d=z-Z;if(d<-9||i===0)continue;const r=Math.sin(i*127.1+a)*43758.5%1,s=sc(d),w=(1.5+Math.abs(r)*.9)*s,x=px(r*4.3,s);g.globalAlpha=clamp((52-d)/12,0,1)*.9;g.save();g.translate(x,py(s));g.scale(r>0?1:-1,.5);g.drawImage(SPR['flo'+a],-w/2,-w/2,w,w);g.restore()}g.globalAlpha=1};
const stands=(R,t)=>{const a=R.L.a,Z=R.z;for(let i=Math.floor((Z+FAR-6)/15);i*15>Z-10;i--){const z=i*15,d=z-Z;const s=sc(d),sd=i&1?1:-1,h=(d<30?1:clamp((FAR-6-d)/40,0,1)),al=h;
  if(i%2&&!R.boss){const s=sc(d+8),H=4.6*s,y=py(s,20.5);if(y+H>0){g.globalAlpha=al;for(const q of [-1,1])g.drawImage(SPR['hang'+a],px(q*3.25,s)-H*.83,y,H*1.66,H);g.globalAlpha=1}}
  for(const [k,x] of [[i>>1&1,sd*5.75]]){const H=5.2*s;g.globalAlpha=al;g.drawImage(SPR['std'+a+k],px(x,s)-H*.4,py(s)-H*.955,H*.81,H);g.globalAlpha=1}}};
const air=(R,t)=>{const im=SPR['air'+R.L.a];if(!im||calm||V.q<.8)return;const up=R.L.a===5?-1:1,n=R.L.a===2?20:12;for(let i=0;i<n;i++){const u=(i*.618)%1,v=((t*(.035+u*.05)+i*.37)%1+1)%1,x=((u*7.3+Math.sin(t*.6+i*2)*.06)%1+1)%1*V.w,y=(up>0?v:1-v)*V.h*.8,q=(7+u*13)*Math.min(1.5,V.w/390);g.globalAlpha=Math.min(1,v*6,(1-v)*6)*.85;g.drawImage(im,x-q/2,y-q/2,q,q)}g.globalAlpha=1};
/* a lost pea: looks at you, has a scarf in the colour of its aisle */
const lostArt=(c,v)=>bake(120,130,()=>{g.translate(60,70);ell(0,0,44);fill(v%2?'#86d640':'#7ed13a');g.save();ell(0,0,44);g.clip();dots(-44,0,44,46,11,'#3f8f22',(a,b)=>b*.9);ell(-16,-25,13,8,-.6);fill('#e3ffb0');g.restore();ell(0,0,44);line(6);g.beginPath();g.moveTo(-41,18);g.quadraticCurveTo(0,40,41,18);line(19);line(10,c);poly(20,30,36,26,40,54,24,56);fill(c);line(5);eyes(0,-8,11,15,{lx:v%3===0?.5:v%3===1?-.5:0,ly:.2});smile(0,9,8,5,v%2)},.9);
/* what stands in the camp. 160 x 160, feet at 152 */
const CAMPART=[null,
 ()=>{for(const [x,y,c] of [[14,92,'#2c6fd6'],[34,40,'#e8262d']]){rr(x,y,112,44,7);fill('#fff1cf');line(6);rr(x+36,y+6,70,32,6);fill(c);line(4);rr(x+8,y+9,24,26,8);fill('#fff');line(4)}},
 ()=>{ell(118,98,22,20);line(20);line(9,'#fff');g.beginPath();g.moveTo(18,70);g.quadraticCurveTo(22,150,76,150);g.quadraticCurveTo(130,150,134,70);g.closePath();fill('#fff');line(7);g.save();g.clip();g.fillStyle='#8be0ff';g.fillRect(0,104,160,14);g.restore();ell(76,70,58,15);fill('#a9e4fa');line(6);for(const [x,y,r] of [[44,62,13],[66,54,16],[92,58,14],[110,66,9]]){ell(x,y,r);fill('#fff');line(3.5,'#38a6f0')}},
 null,
 ()=>{rr(10,54,140,60,16);fill('#8fb3c7');line(7);rr(10,92,140,52,14);fill('#b9c4cf');line(7);rr(20,78,120,34,12);fill('#e8262d');line(6);g.beginPath();g.moveTo(80,80);g.lineTo(80,110);line(4);for(const x of [26,134]){rr(x-14,76,28,54,12);fill('#d5dde5');line(6)}g.save();g.translate(80,42);rr(-58,-9,116,16,8);fill('#d5dde5');line(6);g.restore()},
 ()=>{rr(34,112,92,38,9);fill('#d5dde5');line(7);ell(80,112,46,12);fill('#fff6dc');line(6);g.beginPath();g.moveTo(80,112);g.lineTo(80,98);line(5)},
 ()=>{for(const x of [44,80,116]){g.beginPath();g.moveTo(x,106);g.lineTo(x*.9+8,148);line(10);line(4,'#e8b46a')}g.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,r=i%2?62:70;i?g.lineTo(80+Math.cos(a)*r,92+Math.sin(a)*r*.36):g.moveTo(80+r,92)}g.closePath();fill('#e8262d');line(6);ell(80,87,50,15);fill('#fff');line(5);rr(60,66,16,20,3);fill('#8be0ff');line(4);rr(88,70,16,16,3);fill(YEL);line(4)},
 ()=>{rr(12,92,136,54,16);fill('#ffd21f');line(7);rr(12,118,136,30,12);fill('#3fae49');line(6);for(const [x,y,r] of [[36,106,5],[66,102,4],[98,107,6],[126,103,4]]){ell(x,y,r,r*.7);fill('#d99a06')}},
 ()=>{poly(24,54,136,54,136,150,24,150);fill('#fff');line(7);g.save();g.clip();g.fillStyle='#2c6fd6';g.fillRect(20,118,120,40);g.restore();poly(24,54,136,54,112,16,48,16);fill('#cfe0f5');line(7);rr(44,2,72,16,4);fill('#e8262d');line(6);rr(66,92,32,58,14);fill('#7a4326');line(6);ell(90,124,3.5);fill(YEL);for(const x of [44,116]){rr(x-12,70,24,22,4);fill(YEL);line(5);g.beginPath();g.moveTo(x,70);g.lineTo(x,92);line(3)}},
 ()=>{for(const x of [30,58]){g.beginPath();g.moveTo(x,20);g.lineTo(x,150);line(11);line(5,'#e8b46a')}g.beginPath();for(const y of [50,78,106,132]){g.moveTo(30,y);g.lineTo(58,y)}line(9);line(4,'#e8b46a');g.beginPath();g.moveTo(44,24);g.quadraticCurveTo(70,120,128,134);line(30);line(19,'#d5dde5');g.save();g.translate(124,134);ell(0,0,28,15,.15);fill('#eef3f7');line(6);g.restore()},
 ()=>{g.beginPath();g.moveTo(112,60);g.lineTo(136,12);line(6);ell(136,11,5);fill(RED);line(3);rr(16,58,128,90,14);fill('#ff6fae');line(7);ell(54,104,29);fill('#fff');line(6);dots(30,80,80,130,11,INK,()=>.45);ell(54,104,29);line(6);rr(92,76,40,20,4);fill('#8be0ff');line(5);for(const x of [100,124]){ell(x,120,8);fill(YEL);line(4)}},
 ()=>{rr(44,112,72,38,5);fill('#b97c38');line(7);rr(36,104,88,14,5);fill('#edbd7c');line(6);g.save();g.translate(80,64);ell(0,0,40);fill('#ffc21f');g.save();ell(0,0,40);g.clip();dots(-40,-5,40,44,11,'#d98f0c',(a,b)=>b*.95);ell(-15,-22,12,8,-.6);fill('#fff0a8');g.restore();ell(0,0,40);line(6);eyes(0,-8,9,13,{w:'#fff6b0'});smile(0,9,9,6);g.restore()}];
const CAMPAT=[[-3.9,1.6,0],[4.15,3,1.8],[-3.95,7.4,2.1],0,[4.1,8,1.9],[-3.05,4.6,1.3],[3.05,5.6,1.35],[-4.15,11.4,1.8],[4.2,13,3.9],[-4,15.6,3.3],[2.95,10.5,1.7],[-2.95,9.4,2.4]],SPOT=[[-4.3,.4],[-3.2,1.2],[4,1],[-4.2,3.4],[3.2,2.6],[-3.3,2.9],[4.3,5.2],[-2.9,6.4],[3.3,8.9],[-4.4,9.3],[2.7,12.2],[-2.9,13],[3.4,15.4],[-3,17]];
const dealIcon=id=>{const c=mk(100,100),o=g;g=c.getContext('2d');const im=(k,h,x=50,y=50)=>{const s=typeof k==='string'?SPR[k]:k,w=h*s.width/s.height;g.drawImage(s,x-w/2,y-h/2,w,h)};if(id==='bag')im('bag',66);else if(id==='half'){im('f_pie',92);word('½',74,26,38,RED,8,'#fff')}else if(id==='clear'){im('coin',62,36,40);im('coin',62,64,62)}else if(id==='sauce')im('s_ketchup',96);else if(id==='sprout')im('sprout',104);else if(id==='ride')im('cart1',84);else if(id==='slow'){ell(50,50,38);fill('#fff');line(6);g.beginPath();g.moveTo(50,26);g.lineTo(50,50);g.lineTo(68,60);line(7)}else if(id==='plus'){word('+',30,50,64,'#188a3c',8,'#fff');word('+',68,50,64,'#188a3c',8,'#fff')}else if(id==='team'){im('potato',74,36,52);im('carrot',80,68,50)}else{g.beginPath();for(const k of [-1,1]){const y=50+k*17;g.moveTo(50-k*36,y);g.lineTo(50+k*36,y);g.lineTo(50+k*16,y+k*18)}line(14);line(6,RED)}g=o;return c};
const campIcon=i=>{const c=mk(96,96),o=g;g=c.getContext('2d');g.scale(.6,.6);if(CAMPART[i])CAMPART[i]();else if(!i){poly(20,60,120,50,145,120,35,135);fill('#fff');g.save();g.clip();for(let y=0;y<4;y++)for(let x=0;x<5;x++)if((x+y)%2){g.fillStyle=RED;g.fillRect(14+x*27,46+y*24,27,24)}g.restore();poly(20,60,120,50,145,120,35,135);line(7)}else{g.beginPath();g.moveTo(8,40);g.quadraticCurveTo(80,120,152,40);line(5);[YEL,RED,'#7ed13a','#8be0ff','#ff6fae'].forEach((q,k)=>{const x=22+k*29,y=54+[2,20,26,20,2][k];ell(x,y+10,11,14);fill(q);line(5)})}g=o;return c};
const HAT={};const bakeHats=()=>{for(const h of HATART)HAT[h[0]]=bake(100,100,h[2],.7)};
/* ---------- the picture ---------- */
const V={w:390,h:844,st:0,sb:0,pr:1,cx:195,hy:160,cy:620,s0:36,F:504,cam:12};const D0=14,FAR=84,WX=5.35;
const view=()=>{const u=V.h-V.st-V.sb,wc=Math.min(V.w,u*.72);V.cx=V.w/2;V.s0=wc*.0945;V.hy=V.st+u*.215;V.cy=V.st+u*(u<520?.7:.735);V.F=V.s0*D0;V.cam=(V.cy-V.hy)/V.s0};
const sc=d=>V.F/Math.max(1.2,d+D0),px=(x,s)=>V.cx+(x-V.pan)*s,py=(s,y=0)=>V.hy+(V.cam-y)*s;V.pan=0;
let ART={};const PEA=[],BLINK=[],TINY=[],TINYB=[],SPR={};
const bakeAll=()=>{for(let i=0;i<6;i++){PEA[i]=peaArt(i,0);BLINK[i]=peaArt(i,1);for(const [a,b] of [[PEA,TINY],[BLINK,TINYB]]){const c=mk(44),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a[i],0,0,44,44);b[i]=c}}for(const k in VEG)SPR[k]=vegArt(k);for(const k in FOE)SPR['f_'+k]=bake(160,160,()=>FOE[k](),1);
 PROP.forEach((p,a)=>{SPR['std'+a+0]=bake(170,210,p[0]);SPR['std'+a+1]=bake(170,210,p[1]);SPR['hang'+a]=bake(200,120,p[2]);SPR['flo'+a]=bake(100,100,p[3]);if(p[4])SPR['air'+a]=bake(30,30,p[4],1.5)});
 for(let a=0;a<7;a++)for(let v=0;v<2;v++)SPR['lost'+a+v]=lostArt(LOOK[a].wall,a+v);CAMPART.forEach((f,i)=>{if(f)SPR['camp'+i]=bake(160,160,f)});
 SPR.cart0=bake(240,220,()=>{for(const x of [52,188]){ell(x,196,15,17);fill('#5f6d7b');line(6)}poly(22,70,218,70,196,172,44,172);fill('#7f8fa0');line(8);poly(36,84,204,84,188,160,52,160);fill('#4a5866')});
 SPR.cart1=bake(240,220,()=>{for(const x of [40,200]){ell(x,202,14,16);fill('#5f6d7b');line(6)}g.beginPath();for(let i=1;i<8;i++){g.moveTo(20+i*25,94);g.lineTo(40+i*20,180)}for(const y of [122,150]){g.moveTo(26,y);g.lineTo(214,y)}line(9);line(4,'#e6edf3');poly(18,92,222,92,200,182,40,182);line(13);line(6,'#e6edf3');rr(4,78,232,22,11);fill(RED);line(7);rr(92,80,56,18,5);fill(YEL);line(4)});
 SPR.shade=bake(64,32,()=>{ell(32,16,30,14);fill('rgba(28,21,51,.34)')});SPR.pip=bake(24,34,()=>{g.beginPath();g.moveTo(12,2);g.quadraticCurveTo(23,16,12,32);g.quadraticCurveTo(1,16,12,2);fill('#8cf03a');line(4)});SPR.kernel=bake(24,24,()=>{ell(12,12,9,9);fill(YEL);line(3)});SPR.orange=bake(26,44,()=>{poly(13,2,24,22,13,42,2,22);fill('#ff8a24');line(3.5)});SPR.hot=bake(40,40,()=>{burst(20,20,18,8,.6);fill(RED);line(3);burst(20,20,9,8,.6);fill(YEL)});
 for(const [k,c] of [['ketchup','#e8262d'],['mustard','#ffc21f'],['brown','#7a4326'],['mint','#3fbf83'],['hot','#ff5a1f']])SPR['s_'+k]=bake(80,130,()=>{g.translate(40,0);poly(-8,22,0,2,8,22);fill(c);line(5);rr(-14,22,28,14,4);fill(CREAM);line(5);rr(-26,36,52,86,16);fill(c);line(6);ell(-13,58,5,14);fill('rgba(255,255,255,.5)');rr(-20,72,40,28,5);fill(CREAM);line(4);if(k==='hot'){burst(0,86,12,8,.5);fill(RED)}else if(k==='mint'){ell(0,86,10,5,-.5);fill('#2c8f5e')}else if(k==='mustard'){burst(0,86,11,6,.6);fill(YEL);line(2)}else if(k==='brown'){ell(0,86,11,8);fill('#7a4326')}else{ell(0,87,9);fill(RED);ell(0,79,5,2);fill('#3f8f3a')}});
 SPR.coin=bake(64,64,()=>{g.translate(32,32);burst(0,0,30,11,.84);fill(YEL);line(4.5);word('%',0,2,30,RED)});
 SPR.box=bake(150,150,()=>{rr(12,34,126,106,8);fill('#d9a05b');line(7);g.beginPath();g.moveTo(14,60);g.lineTo(136,60);line(6);g.fillStyle='#b97c38';g.fillRect(62,37,26,100);poly(12,36,30,12,120,12,138,36);fill('#edbd7c');line(7);word('?',75,100,54,CREAM,9,INK)});
 SPR.gold=bake(130,150,()=>{g.translate(65,0);rr(-48,26,96,114,12);fill('#ffc21f');line(7);g.save();g.clip();g.fillStyle='#fff0a8';g.fillRect(-36,26,16,120);dots(-48,70,48,140,13,'#d98f0c',(a,b)=>b);g.restore();ell(0,28,48,14);fill('#fff0a8');line(6);burst(0,86,34,12,.76);fill(RED);line(5);word('★',0,87,34,CREAM)});
 SPR.bag=bake(320,220,()=>{g.translate(160,110);g.beginPath();g.moveTo(-140,20);g.quadraticCurveTo(-150,96,-110,100);g.lineTo(110,100);g.quadraticCurveTo(150,96,140,20);for(let i=0;i<9;i++)g.lineTo(140-(i+.5)*31,i%2?22:-12);g.closePath();fill('#e9f8ff');line(8);g.save();g.clip();g.fillStyle='#2f9e44';g.fillRect(-150,34,300,46);g.restore();word('FROZEN PEAS',0,58,32,CREAM);for(const [x,y,r] of [[-116,20,13],[118,16,15],[-90,90,9]]){burst(x,y,r,6,.35);fill('#8be0ff')}});
 SPR.hand=bake(110,130,()=>{g.translate(52,20);rr(-13,-14,26,74,13);fill('#fff');line(6);rr(-36,40,78,62,24);fill('#fff');line(6);rr(-13,-14,26,74,13);fill('#fff');g.beginPath();g.moveTo(-13,56);g.lineTo(-13,0);g.arc(0,0,13,Math.PI,0);g.lineTo(13,52);line(6);for(const x of [13,28]){g.beginPath();g.moveTo(x,46);g.lineTo(x,66);line(5)}g.save();g.translate(-34,60);g.rotate(-.7);rr(-10,-18,20,40,10);fill('#fff');line(6);g.restore();rr(-28,54,60,44,18);fill('#fff')});
 SPR.fan=bake(150,170,()=>{g.translate(75,70);rr(-8,60,16,40,4);fill('#8f9dab');line(6);rr(-34,90,68,14,6);fill('#5f6d7b');line(6);ell(0,0,62);fill('#e6f6ff');line(8);ell(0,0,46);line(3,'#8fb3c7')});
 SPR.paw=bake(220,420,()=>{g.translate(110,0);g.beginPath();g.moveTo(-52,0);g.lineTo(-58,330);g.quadraticCurveTo(-70,410,0,412);g.quadraticCurveTo(70,410,58,330);g.lineTo(52,0);g.closePath();fill('#f29a4a');line(9);g.beginPath();for(const y of [60,120,180]){g.moveTo(-52,y);g.lineTo(-22,y+8);g.moveTo(52,y);g.lineTo(22,y+8)}line(10,'#b85e1c');g.beginPath();g.moveTo(-60,330);g.quadraticCurveTo(-70,410,0,412);g.quadraticCurveTo(70,410,60,330);g.quadraticCurveTo(0,300,-60,330);fill('#fff1dc');line(8);g.beginPath();g.moveTo(-20,372);g.lineTo(-20,408);g.moveTo(20,372);g.lineTo(20,408);line(7)});
 for(let a=0;a<7;a++)ART[a]=null};
const wallOf=a=>ART[a]||(ART[a]=wallArt(a));
/* what never moves: the ceiling, the glow, the printed dots. Baked once for each size and aisle */
let BACK=null,backKey='';const backdrop=a=>{const k=[a,V.w,V.h,V.sb,V.st].join();if(k===backKey)return;backKey=k;const L=LOOK[a],q=Math.min(1.5,V.pr);
 BACK=bake(V.w,V.h,()=>{g.fillStyle=L.ceil;g.fillRect(0,0,V.w,V.h);const s=sc(FAR),y0=py(s);dots(0,0,V.w,V.hy+20,13,L.deep,(x,y)=>Math.max(0,y*1.15-.12));const G=g.createLinearGradient(0,y0,0,V.h);G.addColorStop(0,L.b);G.addColorStop(1,L.a);g.fillStyle=G;g.fillRect(0,y0,V.w,V.h-y0)},q);
 SPR.print=bake(V.w,V.h,()=>{const L=LOOK[a];dots(0,V.cy-V.h*.05,V.w,V.h+12,12,'rgba(28,21,51,.13)',(x,y)=>y*.95);
  for(const m of [0,1]){g.save();if(m){g.translate(V.w,0);g.scale(-1,1)}dots(0,0,V.w*.34,V.h*.75,13,'rgba(28,21,51,.34)',(x,y)=>Math.max(0,(1-x*1.1)*(1-y)*1.0));g.restore()}},q)};
let doorX=0;
const flat=(x0,x1,z0,z1)=>{const a=sc(z1),b=sc(z0);g.beginPath();g.moveTo(px(x0,a),py(a));g.lineTo(px(x1,a),py(a));g.lineTo(px(x1,b),py(b));g.lineTo(px(x0,b),py(b));g.closePath()};
const put=(im,x,z,h,y=0,k=1,ky=1,al=1)=>{const s=sc(z),H=h*s,Wd=H*im.width/im.height;if(al<1)g.globalAlpha=al;g.drawImage(im,px(x,s)-Wd*k/2,py(s,y)-H*ky,Wd*k,H*ky);if(al<1)g.globalAlpha=1};
const tag=(x,y,t,size,{bg=CREAM,col=INK,rot=0,pad=.34}={})=>{g.save();g.translate(x,y);if(rot)g.rotate(rot);g.font=`900 ${size}px ${FONT}`;const w=g.measureText(t).width+size*pad*2,h=size*1.24;rr(-w/2,-h/2,w,h,size*.2);fill(bg);line(Math.max(1.6,size*.12));g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,size*.05);g.restore()};
const SIGN={x:'×','+':'+','-':'−'};
const scene=(R,t)=>{const a=R.L.a,L=LOOK[a],Z=R.z,lit=1;V.pan=R.x*.1;backdrop(a);g.drawImage(BACK,0,0,V.w,V.h);
 const sf=sc(FAR),yf=py(sf),night=1-R.l/50;
 /* ceiling lights */
 for(let i=Math.floor(Z/14);i*14<Z+FAR;i++){const d0=i*14-Z,d1=d0+3.6;if(d0<-9)continue;const p=sc(d1),q=sc(d0),H=21;if(py(q,H)<-60)continue;poly(px(-1.6,p),py(p,H),px(1.6,p),py(p,H),px(1.6,q),py(q,H),px(-1.6,q),py(q,H));fill(R.tw==='dark'?'#4a3f6a':'#fffbe0')}
 /* the garden door, at the far end of every aisle */
 {const w=WX*sf,top=py(sf,13.5),bx=px(0,sf);g.save();g.beginPath();g.rect(bx-w-1,0,w*2+2,yf+1);g.clip();g.fillStyle=L.deep;g.fillRect(bx-w-1,0,w*2+2,yf+1);const near=.8+.2*(R.l/41),dw=w*.9*near,dh=(yf-top)*near;g.fillStyle='#ffe9a0';g.globalAlpha=.35;for(let i=0;i<9;i++){const A=-Math.PI*(i+.5)/9+Math.sin(t*.4)*.04;g.beginPath();g.moveTo(bx,yf-dh*.3);g.lineTo(bx+Math.cos(A-.08)*200,yf-dh*.3+Math.sin(A-.08)*200);g.lineTo(bx+Math.cos(A+.08)*200,yf-dh*.3+Math.sin(A+.08)*200);g.fill()}g.globalAlpha=1;
  rr(bx-dw,yf-dh,dw*2,dh+3,dw*.9);fill('#ffd86b');g.save();g.clip();ell(bx,yf-dh*.12,dw*.62);fill('#ff8a4a');g.fillStyle='#4aa84a';g.fillRect(bx-dw,yf-dh*.14,dw*2,dh*.2);g.restore();rr(bx-dw,yf-dh,dw*2,dh+3,dw*.9);line(2.2,CREAM);g.beginPath();g.moveTo(bx,yf-dh);g.lineTo(bx,yf);line(1.4,CREAM);g.restore()}
 /* floor tiles */
 {const T=2.5;g.fillStyle=L.b;g.beginPath();const i0=Math.floor((Z-9)/T);for(let i=i0;i*T<Z+FAR;i++){const d0=Math.max(-10.5,i*T-Z),d1=Math.min(FAR,(i+1)*T-Z);if(d1<=d0)continue;const p=sc(d1),q=sc(d0),yp=py(p),yq=py(q);if(yq<yf)continue;for(let j=-2;j<2;j++)if((i+j)&1){const x=j*WX/2,x2=x+WX/2;g.moveTo(px(x,p),yp);g.lineTo(px(x2,p),yp);g.lineTo(px(x2,q),yq);g.lineTo(px(x,q),yq);g.closePath()}}g.fill()}
 {const G=g.createLinearGradient(0,yf,0,V.cy);G.addColorStop(0,'rgba(255,214,90,.85)');G.addColorStop(1,'rgba(255,230,140,0)');flat(-WX*.62,WX*.62,2,FAR);g.fillStyle=G;g.fill()}
 decor(R,t);sign(R,L,Z);
 /* stretches of floor with a rule of their own */
 for(const o of R.T)if(o.t==='zone'&&o.z1>Z-10&&o.z0<Z+FAR)zone(R,o,t);else if(o.t==='zap'&&!o.gone)zap(R,o);else if(o.t==='paw'&&o.at&&!o.done){const s=sc(o.z-Z),k=clamp((R.t-o.at)/1.12,0,1);ell(px(o.x,s),py(s),o.w*s*(1.35-.35*k),2.4*s*.62*(1.35-.35*k));g.globalAlpha=.25+.4*k;fill(INK);g.globalAlpha=1;g.setLineDash([9,7]);line(3,k>.6&&(t*12|0)%2?YEL:RED);g.setLineDash([])}
 /* shelves on both sides */
 {const im=wallOf(a),step=V.q<.8?3:V.w>700?1.5:2,TH=18,edge=WX*sf;for(const side of [-1,1]){const x0=px(side*WX,sf);for(let sx=x0;side<0?sx>-step:sx<V.w+step;sx+=side*step){const s=Math.abs(sx-(V.cx-V.pan*0))/WX;let ss=side<0?(V.cx-sx)/(WX+V.pan):(sx-V.cx)/(WX-V.pan);if(ss<sf)continue;const z=V.F/ss-D0+Z,s2=(side<0?(V.cx-(sx-step))/(WX+V.pan):(sx+step-V.cx)/(WX-V.pan)),z2=V.F/s2-D0+Z;let u=((z2%22)+22)%22/22*768,w=clamp((z-z2)/22*768,1,768-u);const yt=py(ss,TH);g.drawImage(im,u,0,w,512,side<0?sx-step:sx,yt,step+.7,TH*ss)}}
  for(const side of [-1,1]){const e=V.F/20,xa=px(side*WX,sf),xb=px(side*WX,e),G=g.createLinearGradient(xb,0,xa,0);G.addColorStop(0,'rgba(43,26,82,0)');G.addColorStop(1,L.deep);poly(xa,py(sf,18),xb,py(e,18),xb,py(e),xa,py(sf));g.globalAlpha=.8;g.fillStyle=G;g.fill();g.globalAlpha=1}}stands(R,t)};
const sign=(R,L,Z)=>{if(R.boss||(mode==='wait'&&D.runs))return;for(let k=Math.floor((Z+FAR)/46);k>=0;k--){const d=k*46+30-Z;if(d<13||d>FAR-4)continue;const s=sc(d),h=2.6*s,w=8.2*s,x=px(0,s),y0=py(s,18.4),y=mode==='wait'?Math.max(y0,V.st+8):y0;if(y0<V.st+(mode==='wait'?-h:52)||h<5)continue;g.fillStyle=INK;g.fillRect(x-w*.36,0,Math.max(1,s*.12),y);g.fillRect(x+w*.36,0,Math.max(1,s*.12),y);rr(x-w/2,y,w,h,s*.3);fill(k%2?RED:YEL);line(Math.max(1.5,s*.14));word(k%2?'← DOOR →':(R.L.a+1)+' '+AISLES[R.L.a].n.toUpperCase(),x,y+h*.54,h*(k%2||AISLES[R.L.a].n.length>6?.47:.58),k%2?'#fff':INK)}};
const zone=(R,o,t)=>{const Z=R.z,a=Math.max(o.z0-Z,-9),b=Math.min(o.z1-Z,FAR);if(b<=a)return;
 if(o.k==='belt'){flat(-WX,WX,a,b);fill('#3b3357');g.save();flat(-WX,WX,a,b);g.clip();const s=Math.sign(o.v);for(let z=Math.floor(o.z0/3)*3;z<o.z1;z+=3){const d=z-Z;if(d<-10||d>FAR)continue;for(let x=-7;x<7;x+=3.4){const xx=x+((t*3.1*s)%3.4+3.4)%3.4,p=sc(d+.3),q=sc(d+1.5),r=sc(d+2.7);g.beginPath();g.moveTo(px(xx,p),py(p));g.lineTo(px(xx+s*1.1,q),py(q));g.lineTo(px(xx,r),py(r));line(Math.max(1.5,q*.24),YEL)}}g.restore()}
 else if(o.k==='soap'){flat(-WX,WX,a,b);g.globalAlpha=.55;fill('#8ff0ff');g.globalAlpha=1;for(let i=0;i<40;i++){const z=o.z0+(i*7.31%1+i*.37%1)*.5*(o.z1-o.z0),d=z-Z;if(d<-8||d>FAR)continue;const x=((i*3.77)%10)-5,s=sc(d),r=(.18+(i%5)*.08)*s*(1+.1*Math.sin(t*3+i));ell(px(x,s),py(s,.25+.15*Math.sin(t*2+i)),r);g.globalAlpha=.6;fill('#fff');g.globalAlpha=1;line(1.4,'#38a6f0')}}
 else if(o.k==='sun'){const n=10;g.beginPath();const pts=[];for(let i=0;i<=n;i++){const d=a+(b-a)*i/n,s=sc(d);pts.push([px(o.x0,s),px(o.x1,s),py(s)])}g.moveTo(pts[0][0],pts[0][2]);pts.forEach(p=>g.lineTo(p[0],p[2]));pts.reverse().forEach(p=>g.lineTo(p[1],p[2]));g.closePath();g.globalAlpha=.75+.12*Math.sin(t*4);fill('#fff27a');g.globalAlpha=1;line(3,'#ffb91d');for(let i=0;i<8;i++){const d=((i*3.7-t*2)%26+26)%26+o.z0-Z;if(d>a&&d<b){const s=sc(d);word('+',px((o.x0+o.x1)/2+Math.sin(i*9)*.9,s),py(s,.5),.8*s,'#f08a00')}}}
 else if(o.k==='fan'){const s=Math.sign(o.v),pw=.5+.5*Math.sin(R.t*2.1);for(let i=0;i<16;i++){const z=o.z0+i/16*(o.z1-o.z0),d=z-Z;if(d<-6||d>60)continue;const q=sc(d),x=((t*7*s+i*4.7)%13+13)%13-6.5;g.globalAlpha=.25+.6*pw;g.beginPath();g.moveTo(px(x,q),py(q,.9));g.quadraticCurveTo(px(x+s*1.2,q),py(q,1.2),px(x+s*2.3,q),py(q,.8));line(Math.max(1.5,q*.12),'#fff');g.globalAlpha=1}}};
const zap=(R,o)=>{const k=clamp(1-o.w8/1.2,0,1);if(o.w8>0){flat(o.x-o.w,o.x+o.w,-9,15);g.save();g.clip();g.globalAlpha=.3+.35*k;g.fillStyle=RED;g.fillRect(0,0,V.w,V.h);g.globalAlpha=1;const s=sc(15),e=sc(-9);for(let i=0;i<9;i++){const d=15-((i*2.7+R.t*9)%24),q=sc(d),q2=sc(d-1);g.beginPath();g.moveTo(px(o.x-o.w,q),py(q));g.lineTo(px(o.x,q2),py(q2));g.lineTo(px(o.x+o.w,q),py(q));line(q*.3,YEL)}g.restore();flat(o.x-o.w,o.x+o.w,-9,15);line(4,k>.65&&(R.t*14|0)%2?'#fff':RED)}else{flat(o.x-o.w,o.x+o.w,-9,15);g.globalAlpha=.9;fill('#fff');g.globalAlpha=1;line(5,RED)}};
const things=(R,t,alpha)=>{const Z=R.z,Q=[];for(const o of R.T){if(o.t==='zone'){if(o.k==='fan')for(let z=o.z0+4;z<o.z1;z+=11)if(z-Z>-8&&z-Z<FAR)Q.push([z,3,o]);continue}if(o.gone&&o.t!=='wall')continue;if(o.t==='paw'){if(o.at&&R.t-o.at<2.1&&R.t-o.at>.75)Q.push([o.z-.5,4,o]);continue}if(o.t==='zap')continue;const z=o.t==='tins'?Math.max(o.z0,Z-9.5):o.z;if((o.t==='tins'?o.z1:o.z)-Z<-8.5||z-Z>FAR-2)continue;Q.push([z,1,o])}
 if(R.ride)Q.push([Z+.2,6,R.ride]);else for(const p of R.P)if(p.z-Z>-10)Q.push([p.z,2,p]);if(Z<26&&(D.runs||D.home))camp(R,t,Q);for(const s of R.shots)Q.push([s.z,5,s]);
 Q.sort((a,b)=>b[0]-a[0]);const r=R.r;
 for(const q of Q){const o=q[2];if(q[1]===2)body(R,o,t,r);else if(q[1]===6)riding(R,t);else if(q[1]===7)campThing(R,o,t,q[0],q[3]);else if(q[1]===5){const s=sc(o.z-Z),im=o.k===1?SPR.orange:o.k===2?SPR.kernel:o.k===3||o.sp?SPR.hot:SPR.pip,h=(o.k===1?1.15:o.k===3?1:.78)*s*(o.k?1:Math.min(1.7,.85+Math.sqrt(o.d)*.2));g.drawImage(im,px(o.x,s)-h*.35,py(s,.45)-h*.5,h*im.width/im.height,h)}
  else if(q[1]===1)thingArt(R,o,t);else if(q[1]===3){const sd=-Math.sign(o.v)*4.9,s=sc(q[0]-Z);put(SPR.fan,sd,q[0]-Z,3.4);g.save();g.translate(px(sd,s),py(s,2));g.rotate(t*14);g.scale(s/36,s/36);for(let i=0;i<3;i++){g.rotate(TAU/3);ell(18,0,17,8,.3);fill('#38a6f0');line(3)}g.restore()}
  else{const k=R.t-o.at,y=k<1.12?(1-(k-.75)/.37)*13:k<1.45?0:(k-1.45)/.65*14,s=sc(o.z-Z),h=11*s;g.drawImage(SPR.paw,px(o.x,s)-h*.26,py(s,Math.max(0,y))-h+s*.7,h*.524,h)}}};
/* the camp: what peas at home have put together, and the lost ones who were found */
const camp=(R,t,Q)=>{const n=camped(D.home);for(let i=0;i<n;i++){const c=CAMPAT[i];if(i===3)Q.push([12,7,i]);else if(i)Q.push([c[1],7,i])}D.found.slice(-SPOT.length).forEach((l,i)=>Q.push([SPOT[i][1],7,100+l,i]))};
const campFlat=R=>{if(R.z>26||camped(D.home)<1)return;for(let i=0;i<5;i++)for(let j=0;j<5;j++){flat(-4.9+i*.48,-4.42+i*.48,-R.z-.6+j*.95,-R.z+.35+j*.95);fill((i+j)%2?RED:'#fff')}flat(-4.9,-2.5,-R.z-.6,-R.z+4.15);line(3)};
const campThing=(R,i,t,z,k)=>{if(calm)t=.4;const d=z-R.z,s=sc(d);if(d<-9)return;
 if(i>=100){const l=i-100,a=l/6|0,x=px(SPOT[k][0],s),y=py(s),h=1.5*s,hop=Math.max(0,Math.sin(t*3.1+l*1.7)-.75)*1.6*s;g.drawImage(SPR.shade,x-h*.42,y-h*.16,h*.84,h*.36);g.drawImage(SPR['lost'+a+l%2],x-h*.46,y-h*.95-hop,h*.92,h);return}
 if(i===3){const y=c=>py(s,10.2-1.9*(1-c*c));g.beginPath();for(let k=0;k<=16;k++){const c=k/8-1;k?g.lineTo(px(c*WX,s),y(c)):g.moveTo(px(c*WX,s),y(c))}line(Math.max(1.5,s*.07));for(let k=1;k<12;k++){const c=k/6-1,on=Math.sin(t*2.2+k*2.1)>-.5,X=px(c*WX,s),Y=y(c)+s*.28,col=[YEL,RED,'#7ed13a','#8be0ff','#ff6fae'][k%5];if(on){g.globalAlpha=.3;ell(X,Y,s*.62);g.fillStyle=col;g.fill();g.globalAlpha=1}ell(X,Y,s*.22,s*.3);fill(on?col:'#5b5370');line(Math.max(1,s*.06))}return}
 const c=CAMPAT[i],x=px(c[0],s),y=py(s),h=c[2]*s;g.drawImage(SPR.shade,x-h*.55,y-h*.13,h*1.1,h*.3);
 if(i===5){const f=1+Math.sin(t*9)*.08+Math.sin(t*23)*.05;g.globalAlpha=.35;burst(x,y-h*.62,h*1.1*f,14,.8,t*.2);g.fillStyle='#fff27a';g.fill();g.globalAlpha=1}
 g.drawImage(SPR['camp'+i],x-h/2,y-h*.95,h,h);
 if(i===5){const f=1+Math.sin(t*9)*.1;g.beginPath();g.moveTo(x,y-h*(.35+.55*f));g.quadraticCurveTo(x+h*.17,y-h*.45,x,y-h*.34);g.quadraticCurveTo(x-h*.17,y-h*.45,x,y-h*(.35+.55*f));fill('#ff8a24');line(Math.max(1.5,h*.05))}
 else if(i===7){const b=Math.abs(Math.sin(t*3.4)),q=.95*s;g.drawImage(PEA[4],x-q/2,y-h*.52-q*.8-b*2.1*s,q,q)}
 else if(i===9){const k=(t*.55)%1.6,q=.9*s;if(k<1)g.drawImage(PEA[1],x+h*(-.22+k*.5)-q/2,y-h*(.9-k*k*.25-k*.52)-q*.5,q,q)}
 else if(i===10&&!calm)for(let k=0;k<2;k++){const a=(t*.6+k*.5)%1;g.globalAlpha=1-a;word('\u266a',x+h*(.2+Math.sin(t*2+k*3)*.15),y-h*(1+a*.7),Math.max(9,h*.36),INK,h*.07,'#fff');g.globalAlpha=1}};
/* everybody in the trolley */
const riding=(R,t)=>{const s=sc(.2),x=px(R.x,s),sw=clamp(R.vx*.012,-.16,.16),W2=3.5*s,H2=W2*220/240,jig=calm?0:Math.abs(Math.sin(t*19))*.07*s,y=py(s,-.9);g.save();g.translate(x,y-jig);g.rotate(sw);g.drawImage(SPR.shade,-W2*.6,-W2*.14,W2*1.2,W2*.36);g.drawImage(SPR.cart0,-W2/2,-H2-.55*s,W2,H2);
 const m=Math.min(84,R.n),q=.98*s,top=.5+m/84*1.9,L=[];for(let i=0;i<m;i++){const a=i*2.4,r=Math.sqrt((i+.5)/m);L.push([Math.sin(a)*r,Math.cos(a)*r,1-r*r,i])}L.sort((a,b)=>b[0]-a[0]);const kids=R.P.filter(p=>p.k===1).length;
 const team=R.P.filter(p=>p.k>1),put2=(im,X,Y,h,w=h)=>g.drawImage(im,X-w/2,Y-h,w,h);
 L.forEach((e,i)=>{const X=e[1]*1.36*s,Y=-H2*.62-e[0]*.34*s-e[2]*top*s+Math.sin(t*14+e[3])*.05*s,sp=e[3]<kids*84/Math.max(84,R.n);if(sp)put2(SPR.sprout,X,Y+q*.3,q*1.7,q*1.36);else{put2(PEA[e[3]%6],X,Y+q*.3,q);if(D.hat&&e[3]%5===0)put2(HAT[D.hat],X,Y-q*.22,q*1.1)}if(i===(m>>1))team.forEach((p,j)=>{const f=p.k===9?'egg':TEAM[p.k-2].id;put2(SPR[f],(j-(team.length-1)/2)*.95*s,-H2*.62-top*s*.62,2*s*1.05,1.6*s*1.05)})});if(m<2)team.forEach((p,j)=>put2(SPR[p.k===9?'egg':TEAM[p.k-2].id],(j-(team.length-1)/2)*.95*s,-H2*.5,2*s,1.6*s));
 g.drawImage(SPR.cart1,-W2/2,-H2,W2,H2);g.restore()};
const body=(R,p,t,r)=>{const d=p.z-R.z,s=sc(d),age=R.t-p.b,pop=age<.28?.4+age/.28*.85:age<.4?1.25-(age-.28)*2:1;
 if(p.k===0){const q=r*2.5*s*pop,hop=Math.abs(Math.sin(t*11+p.s))*(R.v>1?.22:.1)*s,x=px(p.x,s),y=py(s);if(R.n<140||p.id&1)g.drawImage(SPR.shade,x-q*.46,y-q*.2,q*.92,q*.4);const sm=q*V.pr<46,im=(Math.sin(t*1.3+p.s*3)>.985?sm?TINYB:BLINK:sm?TINY:PEA)[p.id%6];g.drawImage(im,x-q/2,y-q*.92-hop,q,q);if(D.hat&&p.id%5===0)g.drawImage(HAT[D.hat],x-q*.55,y-q*1.5-hop,q*1.1,q*1.1);return}
 const id=p.k===1?'sprout':p.k===9?'egg':TEAM[p.k-2].id,im=SPR[id],h=(p.k===1?r*4.6:p.k===9?2:2.05)*s*pop,w=h*.8,hop=Math.abs(Math.sin(t*8+p.s))*(p.k===9?.1:.28)*s,x=px(p.x,s),y=py(s);g.drawImage(SPR.shade,x-w*.42,y-w*.17,w*.84,w*.36);const sq=1+Math.sin(t*16+p.s*2)*.03;g.drawImage(im,x-w/2*sq,y-h*.95/sq-hop,w*sq,h/sq)};
/* the numbers people steer by */
const thingArt=(R,o,t)=>{const back=o.z-R.z;if(o.t!=='tins'&&back<-2.2){if(back<-6)return;g.globalAlpha=1+(back+2.2)/3.8;thing2(R,o,t);g.globalAlpha=1}else thing2(R,o,t)};
const thing2=(R,o,t)=>{const d=o.z-R.z,s=sc(d),x=px(o.x,s),y=py(s),shake=R.t-o.hitT<.08?Math.sin(t*90)*s*.06:0,a=R.L.a;
 if(o.t==='foe'){const h=o.w*2.35*s,im=SPR['f_'+foeName(o.k,a)],wob=1+Math.sin(t*5+o.seed*9)*.03;g.drawImage(SPR.shade,x-o.w*s*1.05,y-o.w*s*.3,o.w*s*2.1,o.w*s*.62);g.save();g.translate(x+shake,y);if(o.roll)g.rotate(Math.sin(t*9+o.seed)*.22);if(R.t-o.hitT<.06)g.scale(1.06,.95);g.drawImage(im,-h/2,-h*.94*wob,h,h*wob);g.restore();if(R.t-o.cry<.3){ell(x-h*.2,y-h*.3+(t*60%20)*s*.02,s*.12,s*.2);fill('#7fd4ff')}
  const n=Math.ceil(o.n),far=clamp((56-d)/9,0,1);if(far>0){const ga=g.globalAlpha;g.globalAlpha=ga*far;tag(x+shake,y-h*1.02,n,clamp(s*.98*Math.min(1.25,.75+o.w*.22),10,46),{bg:'#fff'});g.globalAlpha=ga}}
 else if(o.t==='gate')label(R,o,t,s,y);
 else if(o.t==='tins')tower(R,o,t);
 else if(o.t==='box'){const h=o.w*2.5*s,im=o.what==='gold'?SPR.gold:SPR.box,b=Math.abs(Math.sin(t*4))*.05;g.drawImage(SPR.shade,x-h*.5,y-h*.13,h,h*.28);if(o.what==='gold'){g.save();g.translate(x,y-h*.5);g.rotate(t*.6);burst(0,0,h*.8,10,.5);g.globalAlpha=.5;fill('#fff6b0');g.globalAlpha=1;g.restore()}g.drawImage(im,x-h*im.width/im.height/2+shake,y-h*(1+b)+h*.05,h*im.width/im.height,h*(1+b));if(o.what==='friend'){const v=SPR[TEAM[a].id],k=h*.62;g.drawImage(v,x-k*.4+shake,y-h*1.02-k*.42-Math.abs(Math.sin(t*6))*s*.2,k*.8,k)}tag(x+shake,y-h*.22,Math.ceil(o.n),clamp(s*.9,11,40),{bg:o.what==='gold'?CREAM:YEL})}
 else if(o.t==='coin'){const h=1.05*s,w=Math.abs(Math.cos(t*3+o.z))*.75+.25;g.drawImage(SPR.coin,x-h*w/2,y-h*1.15-Math.sin(t*4+o.z)*s*.08,h*w,h)}
 else if(o.t==='sauce'){const h=2.6*s;g.save();g.translate(x,y-h*.6-Math.sin(t*4)*s*.12);g.save();g.rotate(t*.7);burst(0,0,h*.62,12,.66);fill('#fff');line(Math.max(1.5,s*.07));g.restore();g.rotate(Math.sin(t*3)*.12);g.drawImage(SPR['s_'+o.what],-h*.27,-h*.43,h*.54,h*.86);g.restore()}
 else if(o.t==='cart'){if(o.used===1)return;const W2=3.5*s,H2=W2*220/240,b=o.used?0:Math.abs(Math.sin(t*3.2))*.1*s;if(!o.used){g.save();g.translate(x,y-H2*.5);g.rotate(t*.5);burst(0,0,W2*.68,14,.72);g.globalAlpha=.55;fill('#fff6b0');g.globalAlpha=1;g.restore()}g.drawImage(SPR.shade,x-W2*.6,y-W2*.14,W2*1.2,W2*.36);g.drawImage(SPR.cart0,x-W2/2,y-H2-.5*s-b,W2,H2);g.drawImage(SPR.cart1,x-W2/2,y-H2-b,W2,H2);if(!o.used&&d<46)tag(x,y-H2*1.12-.5*s-b*2,o.k?'RAM IT!':'ALL IN!',clamp(s*.86,10,34),{bg:YEL,col:RED,rot:-.05})}
 else if(o.t==='lost'){const h=1.9*s,b=Math.abs(Math.sin(t*5))*.35*s,w=h*.92;g.drawImage(SPR.shade,x-h*.42,y-h*.14,h*.84,h*.34);g.save();g.translate(x,y-b);g.rotate(Math.sin(t*5)*.1);g.drawImage(SPR['lost'+a+R.l%2],-w/2,-h*.95,w,h);g.restore();if(d>-1)tag(x,y-h*1.16-b,'?',clamp(s*.95,11,38),{bg:'#fff',col:RED,rot:Math.sin(t*5)*.12})}
 else if(o.t==='wall'){if(!o.gone)wallOfTins(R,o,t,s)}
 else if(o.t==='boss')big(R,o,t,s,x,y)};
const label=(R,o,t,s,y)=>{if(o.z-R.z<-1.2)return;const x0=px(o.x0,s),x1=px(o.x1,s),w=x1-x0,b=py(s,1.55),h=2.35*s,top=b-h,cx=(x0+x1)/2,used=o.used&&o.op!=='x'&&o.op!=='s'&&!(o.op==='-'&&o.used<o.n),bad=o.op==='-',hit=R.t-o.hitT<.1;
 g.fillStyle=INK;const pw=Math.max(2,.2*s);g.fillRect(x0,top,pw,y-top);g.fillRect(x1-pw,top,pw,y-top);if(used)g.globalAlpha=.35;
 const sw=o.op==='s',bg=bad?'#cfc8d8':sw?'#bdf08a':o.op==='x'?YEL:'#fff';
 g.save();if(hit)g.translate(0,-s*.12);if(o.fl===1&&!calm){const f=R.t/FLIP%1,k=f<.14?Math.max(.06,Math.sin(f/.14*Math.PI/2)):f>.86?Math.max(.06,Math.sin((1-f)/.14*Math.PI/2)):1;g.translate(cx,0);g.scale(k,1);g.translate(-cx,0)}if(bad){g.beginPath();g.moveTo(x0,top);g.lineTo(x1,top);g.lineTo(x1,b-h*.05);const n=9;for(let i=1;i<n;i++)g.lineTo(x1-w*i/n,b-(i%2?h*.18:0));g.lineTo(x0,b-h*.1);g.closePath()}else rr(x0,top,w,h,s*.22);fill(bg);if(!bad){g.save();g.clip();g.fillStyle=sw?'#4d9a2f':RED;g.fillRect(x0,top,w,h*.15);if(o.op==='x'){burst(cx,top+h*.58,Math.max(h,w*.42),16,.82,t*.25);g.fillStyle='#ffe978';g.fill()}g.restore()}if(!bad)rr(x0,top,w,h,s*.22);line(Math.max(1.8,s*.13));
 const fs=Math.min(h*.86,w*.5);if(sw){const q=fs*.95;word('10',cx-fs*1.02,top+h*.6,fs*.7,INK);g.drawImage(PEA[0],cx-fs*.62,top+h*.6-q*.34,q*.66,q*.66);word('›',cx+fs*.3,top+h*.55,fs*.7,INK);g.drawImage(SPR.sprout,cx+fs*.42,top+h*.6-q*.62,q*.96,q*1.2)}
 else{const tx=SIGN[o.op]+Math.max(0,Math.floor(bad?o.n-(o.used||0):o.n));word(tx,cx,top+h*(bad?.46:.61),fs,bad?'#3a3350':o.op==='x'?RED:'#188a3c',fs*.14,bad?'#efeaf5':'#fff');if(o.grow&&!o.used){const k=(t*1.6)%1;g.globalAlpha=1-k;poly(cx+w*.36,top+h*.5-k*h*.3,cx+w*.36+s*.42,top+h*.78-k*h*.3,cx+w*.36-s*.42,top+h*.78-k*h*.3);fill('#188a3c');g.globalAlpha=1}}
 g.restore();g.globalAlpha=1;if(o.fl&&o.x1>0&&!o.used){const X=px(0,s),q=.62*s,Y=top-q*.3;g.save();g.translate(X,Y);burst(0,0,q*1.25,10,.8,o.fl===1?t*1.6:0);fill(o.fl===1?'#8be0ff':'#7ed13a');line(Math.max(1.5,s*.1));g.beginPath();if(o.fl===1)for(const k of [-1,1]){g.moveTo(-k*q*.55,k*q*.26);g.lineTo(k*q*.55,k*q*.26);g.lineTo(k*q*.22,k*q*.62)}else{g.moveTo(-q*.5,0);g.lineTo(-q*.1,q*.4);g.lineTo(q*.55,-q*.4)}line(Math.max(1.5,s*.15));g.restore()}};
const tower=(R,o,t)=>{const a=R.L.a,L=LOOK[a],d0=Math.max(o.z0-R.z,-10),d1=o.z1-R.z,s=sc(d0),q=sc(Math.min(d1,FAR)),h=o.h,x0=px(o.x0,s),x1=px(o.x1,s),y=py(s),top=py(s,h),X0=px(o.x0,q),X1=px(o.x1,q),T2=py(q,h),Y2=py(q);
 if(X0>x0+.5&&x0>V.cx*0-9e3&&o.x0>V.pan){poly(x0,top,X0,T2,X0,Y2,x0,y);fill(L.back);line(Math.max(1.5,s*.07))}if(X1<x1-.5&&o.x1<V.pan){poly(x1,top,X1,T2,X1,Y2,x1,y);fill(L.back);line(Math.max(1.5,s*.07))}
 poly(x0,top,X0,T2,X1,T2,x1,top);fill(L.lip);line(Math.max(1.5,s*.07));if(d0<=-10)return;
 const w=x1-x0,n=Math.max(1,Math.round((o.x1-o.x0)/1.05)),rows=Math.max(2,Math.round(h/1.15)),cw=w/n,ch=(y-top)/rows;g.fillStyle=L.back;g.fillRect(x0,top,w,y-top);
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const X=x0+i*cw,Y=top+j*ch,c=L.goods[(i+j*2+(o.z0|0))%2?0:2+(j%2)];rr(X+cw*.05,Y+ch*.04,cw*.9,ch*.94,cw*.12);fill('#d5dde5');if(s>9){g.fillStyle=c;g.fillRect(X+cw*.05,Y+ch*.22,cw*.9,ch*.54);g.fillStyle=CREAM;g.fillRect(X+cw*.05,Y+ch*.42,cw*.9,ch*.14)}else{g.fillStyle=c;g.fillRect(X+cw*.05,Y+ch*.2,cw*.9,ch*.6)}rr(X+cw*.05,Y+ch*.04,cw*.9,ch*.94,cw*.12);line(Math.max(1,s*.06))}};
const wallOfTins=(R,o,t,s)=>{const x0=px(-WX,s),x1=px(WX,s),y=py(s),k=clamp(o.n/o.n0,0,1),rows=5,cols=8,w=(x1-x0)/cols,h=1.35*s,L=LOOK[R.L.a],hit=R.t-o.hitT<.1?Math.sin(t*80)*s*.05:0;let left=Math.ceil(k*rows*cols);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(left--<=0)break;const X=x0+i*w+(j%2?w*.12:0)+hit*((i+j)%3-1),Y=y-(j+1)*h,c=L.goods[(i*2+j)%6];rr(X,Y,w*.96,h*.98,w*.14);fill('#d5dde5');g.fillStyle=c;g.fillRect(X,Y+h*.2,w*.96,h*.58);if(s>12){ell(X+w*.48,Y+h*.5,w*.2,h*.17);fill(CREAM)}rr(X,Y,w*.96,h*.98,w*.14);line(Math.max(1,s*.07))}
 const cx=(x0+x1)/2,cy=y-3.4*s,r=2.5*s;burst(cx,cy,r,14,.82,Math.sin(t)*.1);fill(YEL);line(Math.max(2,s*.12));word(Math.ceil(o.n),cx,cy+r*.04,r*.72,RED,r*.1,'#fff')};
const big=(R,o,t,s,x,y)=>{const k=o.w*2/200*s*1.12,bob=Math.abs(Math.sin(t*3))*6,sh=R.t-o.hitT<.07?Math.sin(t*100)*4:0,op=clamp(o.open>0?Math.min((2.7-o.open)*5,o.open*5,1):0,0,1);g.drawImage(SPR.shade,x-o.w*s*1.2,y-o.w*s*.3,o.w*s*2.4,o.w*s*.66);if(op>0){g.save();g.translate(x,y-110*k);g.rotate(t*.8);burst(0,0,175*k,14,.66);g.globalAlpha=.85;fill('#fff27a');g.globalAlpha=1;line(4,'#ff8a24');g.restore()}
 g.save();g.translate(x+sh,y);g.scale(k,k*(1+(o.open>0?0:Math.sin(t*6)*.015)));g.translate(0,-bob*(1-op));HUGE[o.a](op,t);g.restore();
 const n=Math.ceil(o.n),w=Math.min(V.w*.62,300),bx=V.cx-w/2,by=V.st+62;rr(bx,by,w,22,11);fill('#fff');line(4);const f=clamp(o.n/o.n0,0,1);if(f>0){rr(bx+3,by+3,Math.max(12,(w-6)*f),16,8);fill(op>0?'#ff8a24':RED)}word(n,V.cx,by+11.5,17,INK,4,'#fff')};
/* small bits that fly about */
const FX=[],TXT=[];
const spark=(x,z,y,n,col,sp=4,size=.3)=>{for(let i=0;i<n&&FX.length<240;i++){const a=Math.random()*TAU,v=sp*(.4+Math.random());FX.push({x,z,y,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.6+3,vy:3+Math.random()*sp*1.4,l:0,m:.45+Math.random()*.4,c:Array.isArray(col)?col[Math.random()*col.length|0]:col,s:size*(.6+Math.random()*.8),r:Math.random()*6})}};
const shout=(x,z,y,t,o={})=>{if(TXT.length>14)TXT.shift();TXT.push({x,z,y,t,l:0,m:o.m||.9,size:o.size||1,c:o.c||INK,b:o.b,vz:o.vz??5})};
const fx=(R,dt)=>{for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.l+=dt;if(p.l>p.m||p.z-R.z<-7){FX.splice(i,1);continue}p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=15*dt;if(p.y<0){p.y=0;p.vy*=-.4}const s=sc(p.z-R.z),r=p.s*s*(1-p.l/p.m*.6);if(p.ring){ell(px(p.x,s),py(s,.2),p.s*s*(.3+p.l/p.m*2.4),p.s*s*(.12+p.l/p.m*1));g.globalAlpha=1-p.l/p.m;line(Math.max(2,s*.14*(1-p.l/p.m)),p.c);g.globalAlpha=1;continue}g.save();g.translate(px(p.x,s),py(s,p.y));g.rotate(p.r+p.l*7);burst(0,0,r,5,.5);fill(p.c);if(r>5)line(1.6);g.restore()}
 for(let i=TXT.length-1;i>=0;i--){const p=TXT[i];p.l+=dt;if(p.l>p.m){TXT.splice(i,1);continue}p.z+=p.vz*dt;const s=sc(p.z-R.z),k=p.l/p.m,e=k<.15?k/.15*1.2:1,q=clamp(s*1.15*p.size*e,10,74),x=clamp(px(p.x,s),q,V.w-q),y=py(s,p.y+k*1.6);g.globalAlpha=k>.7?(1-k)/.3:1;if(p.b){const n=String(p.t).length,z=Math.min(q*.62,V.w*.84/n/.72);tag(clamp(x,z*n*.4,V.w-z*n*.4),y,p.t,z,{bg:p.b,col:p.c,rot:-.06})}else word(p.t,x,y,q,p.c,q*.2,'#fff');g.globalAlpha=1}};
const crowdTag=(R,t,k)=>{if(R.n<=0)return;let f=1e9,x=0,m=0;for(const p of R.P){x+=p.x;m++;if(p.z<f)f=p.z}x/=m||1;const s=sc(Math.max(-5,f-R.z)),X=px(clamp(x,-3.6,3.6),s),y=py(s)+16;V.tagY=V.tagY?V.tagY+(y-V.tagY)*.12:y;const r=21+Math.min(13,Math.sqrt(R.n)*.8);g.save();g.translate(X,V.tagY+4);g.scale(1+k*.35,1+k*.35);burst(0,0,r*1.18,13,.84,t*.3);fill('#fff');line(4);word(R.n,0,1,R.n>99?r*.74:r*.92,'#188a3c');if(!taking&&mode!=='wait'){const s=R.n>=goal(R,3)?3:R.n>=goal(R,2)?2:R.n<(R.twist.keep||0)?0:1;for(let i=0;i<3;i++){burst((i-1)*r*.66,r*(i===1?1.42:1.26),r*.36,5,.5,-Math.PI/2);fill(i<s?YEL:'#b9b0c8');line(2.6)}}g.restore()};
const mist=(R,t)=>{for(const o of R.T)if(o.t==='zone'&&o.k==='flour'&&R.z>o.z0-26&&R.z<o.z1){const k=clamp((R.z-o.z0+26)/26,0,1)*clamp((o.z1-R.z)/8,0,1);for(let i=0;i<11;i++){const d=19+i*5+Math.sin(t*.8+i)*2,s=sc(d),x=px(Math.sin(i*2.4+t*.35)*4.4,s);g.globalAlpha=.72*k;ell(x,py(s,1.6+i%3),s*(4.2+i%3),s*(2.6+i%2));g.fillStyle='#fffaf0';g.fill()}const y=py(sc(20),4);const G=g.createLinearGradient(0,V.hy-40,0,y+90);G.addColorStop(0,'rgba(255,250,240,0)');G.addColorStop(.35,'rgba(255,250,240,.9)');G.addColorStop(.75,'rgba(255,250,240,.86)');G.addColorStop(1,'rgba(255,250,240,0)');g.globalAlpha=k*.95;g.fillStyle=G;g.fillRect(0,V.hy-60,V.w,y+150-V.hy);g.globalAlpha=1}
 if(R.tw==='dark'){const s=sc(8),x=px(R.x,s),y=py(s),r=V.s0*8.5,G=g.createRadialGradient(x,y,r*.35,x,y,r*1.3);G.addColorStop(0,'rgba(16,10,40,0)');G.addColorStop(.7,'rgba(16,10,40,.8)');G.addColorStop(1,'rgba(16,10,40,.95)');g.fillStyle=G;g.fillRect(0,0,V.w,V.h)}};
/* ---------- sound: made here, nothing recorded ---------- */
let AC=null,OUT=null,MUS=null,NOISE=null,mute=false,nextBeat=0,beat=0,lastPop=0,popRow=0,lastTick=0;
const wake=()=>{if(mute)return;try{if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;AC=new K();const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(c);c.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.34;MUS.connect(OUT);const n=AC.sampleRate,b=AC.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;NOISE=b}if(AC.state==='suspended'&&!stopped)AC.resume().catch(()=>{})}catch(e){AC=null}};
const ok=()=>AC&&!mute&&AC.state==='running';
const tone=(f,d,{v=.2,type='sine',to=0,at=0,out=OUT,a=.005}={})=>{if(!ok())return;const t=AC.currentTime+at,o=AC.createOscillator(),q=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+a);q.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(q);q.connect(out);o.start(t);o.stop(t+d+.02)};
const noise=(d,{v=.2,f=1200,q=1,to=0,at=0,type='bandpass',out=OUT}={})=>{if(!ok())return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),k=AC.createGain();s.buffer=NOISE;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(k);k.connect(out);s.start(t,Math.random()*.6);s.stop(t+d+.02)};
const SND={
 pop(){const n=performance.now();if(n-lastPop<42)return;popRow=n-lastPop<260?popRow+1:0;lastPop=n;const f=420*2**(Math.min(popRow,22)/12);tone(f,.09,{v:.13,to:f*1.7,type:'sine'})},
 gate(big){const b=big?1:0;[0,4,7,12].slice(0,3+b).forEach((s,i)=>tone(523*2**(s/12),.22,{v:.13,at:i*.045,type:'triangle'}));noise(.12,{v:.12,f:5000,q:.7});tone(1568,.35,{v:.07,at:.12})},
 bad(){tone(240,.25,{v:.16,to:120,type:'square'});tone(180,.3,{v:.12,at:.08,to:80,type:'square'})},
 tick(){const n=performance.now();if(n-lastTick<62)return;lastTick=n;tone(700+Math.random()*300,.03,{v:.035,type:'square'})},
 gone(){const n=performance.now();if(n-lastPop<50)return;lastPop=n;tone(300+Math.random()*120,.08,{v:.07,to:140,type:'triangle'})},
 squash(w=1){tone(260/w,.18,{v:.2,to:60,type:'triangle'});noise(.16,{v:.2,f:900/w,to:200,q:.8});if(w>1.6)tone(90,.4,{v:.3,to:38})},
 ride(){[0,7,12,16,19,24].forEach((s,i)=>tone(262*2**(s/12),.22,{v:.14,at:i*.06,type:'square'}));noise(.5,{v:.22,f:500,to:3500,q:1})},rattle(){noise(.06,{v:.5,f:2200+Math.random()*1800,q:2.5});tone(220+Math.random()*60,.05,{v:.12,type:'square'})},
 bowl(n){tone(392*2**(Math.min(n,14)/12),.14,{v:.3,type:'triangle'});noise(.14,{v:.5,f:2600,to:700,q:1.2})},
 flip(){tone(880,.05,{v:.13,type:'triangle'});tone(1175,.06,{v:.13,at:.05,type:'triangle'})},lock(){tone(988,.05,{v:.11,type:'square'});tone(1319,.09,{v:.1,at:.05,type:'square'})},
 found(){[[0,0],[4,.09],[7,.18],[4,.3],[12,.4]].forEach(([s,t])=>tone(587*2**(s/12),.24,{v:.14,at:t,type:'triangle'}))},
 coin(){tone(1244,.07,{v:.08,type:'square'});tone(1661,.16,{v:.08,at:.06,type:'square'})},
 sauce(){noise(.3,{v:.2,f:400,to:2400,q:2});[0,5,9,14].forEach((s,i)=>tone(392*2**(s/12),.2,{v:.12,at:.06+i*.05,type:'triangle'}))},
 crash(){for(let i=0;i<9;i++){noise(.12,{v:.2,f:1500+Math.random()*3500,q:4,at:i*.035+Math.random()*.03});tone(500+Math.random()*900,.12,{v:.06,at:i*.04,type:'square'})}tone(80,.5,{v:.4,to:34})},
 open(){[0,4,7,11,14,19].forEach((s,i)=>tone(440*2**(s/12),.35,{v:.12,at:i*.055,type:'triangle'}));noise(.4,{v:.1,f:6000,q:.5})},
 warn(){tone(196,.16,{v:.18,type:'square'});tone(196,.16,{v:.18,at:.22,type:'square'})},
 slam(){tone(110,.35,{v:.5,to:36});noise(.2,{v:.3,f:500,to:120,q:.7})},
 weak(){[0,3,7,12].forEach((s,i)=>tone(659*2**(s/12),.14,{v:.12,at:i*.06,type:'square'}))},
 win(){const S=[[0,0],[4,.11],[7,.22],[12,.34],[7,.5],[12,.6],[16,.72]];S.forEach(([s,t])=>{tone(392*2**(s/12),.3,{v:.14,at:t,type:'triangle'});tone(196*2**(s/12),.3,{v:.1,at:t})})},
 lose(){[7,4,2,-3].forEach((s,i)=>tone(330*2**(s/12),.35,{v:.13,at:i*.17,type:'triangle'}))},
 star(i){tone(784*2**(i*4/12),.4,{v:.16,type:'triangle'});tone(1568*2**(i*4/12),.5,{v:.08,at:.03})},
 tap(){tone(620,.05,{v:.1,type:'triangle'})},buy(){tone(523,.09,{v:.12,type:'square'});tone(784,.1,{v:.12,at:.08,type:'square'});noise(.18,{v:.12,at:.16,f:7000,q:.6})},no(){tone(200,.1,{v:.1,type:'square'})}};
/* night music for shops: a slow bossa that wakes up when there is work to do */
const TUNE=[[0,[4,7,11,14]],[9,[12,16,19,23]],[2,[5,9,12,16]],[7,[5,11,14,17]]],MEL=[16,-1,14,11,-1,12,-1,7,-1,11,12,-1,14,-1,9,-1,12,-1,16,17,-1,16,-1,12,14,-1,11,-1,7,-1,-1,-1];
const MELS=[MEL,[12,-1,16,14,-1,12,-1,-1,9,-1,12,11,-1,9,-1,-1,14,-1,17,16,-1,14,-1,12,11,-1,14,-1,19,-1,-1,-1],[19,-1,-1,16,-1,-1,14,-1,16,-1,-1,12,-1,-1,9,-1,17,-1,-1,14,-1,-1,12,-1,11,-1,14,-1,16,-1,-1,-1],[12,12,-1,16,-1,12,16,-1,9,9,-1,12,-1,9,12,-1,14,14,-1,17,-1,14,17,-1,19,-1,17,-1,14,-1,11,-1],[4,-1,7,-1,-1,9,7,-1,4,-1,2,-1,-1,0,2,-1,5,-1,9,-1,-1,12,9,-1,7,-1,5,4,-1,2,-1,-1],[16,14,12,-1,14,-1,16,-1,12,11,9,-1,11,-1,12,-1,14,12,9,-1,12,-1,14,-1,11,12,14,-1,16,-1,19,-1],[12,-1,-1,-1,19,-1,16,-1,16,-1,-1,-1,12,-1,9,-1,14,-1,-1,-1,21,-1,17,-1,19,-1,16,-1,14,-1,11,-1]],LEAD=['sine','triangle','sine','square','triangle','triangle','sine'],PACE=[1,1.08,1.05,.94,1.1,.92,1];
const music=(hot,boss,key,a=0)=>{if(!ok())return;const now=AC.currentTime,len=(boss?.155:hot?.19:.235)*(boss?1:PACE[a])*(R&&R.ride?.78:1);if(nextBeat<now-.3)nextBeat=now+.05;while(nextBeat<now+.18){const at=nextBeat-now,b=beat%8,bar=Math.floor(beat/8)%4,[root,ch]=TUNE[bar],k=key-(boss?3:0),hz=s=>220*2**((s+k)/12),o={out:MUS};
  if(b===0||b===3||b===4||b===7)tone(hz(root)/ (b===4||b===7?1.335:2)/1,.3,{v:.42,type:'triangle',at,...o});
  if(b===1||b===3||b===6)ch.forEach((s,i)=>tone(hz(s-(boss&&i===0?1:0)),.24,{v:.1,type:'triangle',at,...o}));
  noise(.035,{v:b%2?.05:.1,f:8000,q:.8,at,...o});if(hot&&(b===2||b===6))noise(.09,{v:.17,f:1900,q:.9,at,...o});if(hot&&b%4===0)tone(120,.14,{v:.5,to:45,at,...o});
  const m=MELS[a][(beat+(a?0:(Math.floor(beat/32)%2)*5))%32];if(m>=0&&Math.floor(beat/64)%2===0)tone(hz(m+12),a===2?.5:.32,{v:(hot?.1:.13)*(a===3?.42:1),type:LEAD[a],at,...o});
  beat++;nextBeat+=len*(b%2?.92:1.08)}};
/* ---------- the player's save ---------- */
const KEY='peas-at-large-1',$=i=>document.getElementById(i);
const HATS=HATART.map(h=>({id:h[0],n:h[1]}));
const blank=()=>({v:1,lv:0,star:[],coins:0,up:Object.fromEntries(UP.map(u=>[u.id,0])),have:[],team:[],lvl:{},seen:{},runs:0,mute:0,end:0,take:{n:1,best:0},hats:[],hat:'',dry:0,fail:0,list:[],found:[],home:0,deal:null});
const mend=o=>{const b=blank();if(!o||typeof o!=='object'||o.v!==1)return b;const int=(v,a,z)=>Number.isFinite(+v)?clamp(Math.floor(+v),a,z):a,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 b.lv=int(o.lv,0,LV.length);b.coins=int(o.coins,0,1e7);b.runs=int(o.runs,0,1e7);b.mute=o.mute?1:0;b.end=o.end?1:0;b.star=LV.map((_,i)=>int((o.star||[])[i],0,3));for(const u of UP)b.up[u.id]=int(obj(o.up)[u.id],0,u.max);const ids=TEAM.map(t=>t.id);b.have=ids.filter(i=>Array.isArray(o.have)&&o.have.includes(i));for(let a=0;a<7;a++)if(b.lv>a*6+2&&!b.have.includes(ids[a]))b.have.push(ids[a]);b.team=(Array.isArray(o.team)?o.team:[]).filter((x,i,A)=>b.have.includes(x)&&A.indexOf(x)===i).slice(0,1+b.up.seat);for(const i of ids)b.lvl[i]=int(obj(o.lvl)[i],1,3);const se=obj(o.seen);for(const k in se)if(se[k]===1&&k.length<20)b.seen[k]=1;b.take={n:int(obj(o.take).n,1,1e6),best:int(obj(o.take).best,0,1e6)};b.hats=HATS.map(h=>h.id).filter(i=>Array.isArray(o.hats)&&o.hats.includes(i));b.hat=b.hats.includes(o.hat)?o.hat:'';b.dry=int(o.dry,0,2);b.fail=int(o.fail,0,9);b.list=LIST.map(l=>l.id).filter(i=>Array.isArray(o.list)&&o.list.includes(i));if(b.lv>=LV.length&&o.at==='take')b.at='take';b.found=LV.map((_,i)=>i).filter(i=>Array.isArray(o.found)&&o.found.includes(i));b.home=o.home===undefined?b.star.reduce((a,s,i)=>a+(s?40+s*30+i*2:0),0):int(o.home,0,1e9);const de=obj(o.deal);if(de.n===b.take.n&&(de.id===''||DEAL.some(d=>d.id===de.id)))b.deal={n:de.n,id:de.id};return b};
let D=blank();const load=()=>{try{D=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){D=mend(null)}mute=!!D.mute};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
/* ---------- a run on the screen ---------- */
let R=null,mode='wait',held=false,stopped=false,T0=0,slow=0,bump=0,shake=0,pulse=0,idle=0,panel='',calm=false,at=0,lastN=0,began=0;
const cv=$('field'),ctx=cv.getContext('2d');
let taking=false;
const fresh=l=>{taking=l==='take';at=taking?41:clamp(l,0,LV.length-1);D.at=taking?'take':'';D.hatLeft=HATS.length-D.hats.length;const deal=taking&&D.deal&&D.deal.n===D.take.n?D.deal:null;R=newRun(taking?{...shelf(D.take.n),deal:deal?deal.id:''}:at,!taking&&at<D.lv?{...D,fail:0}:D);ready()},again=()=>fresh(taking?'take':at);
let since=0;const ready=()=>{mode='wait';held=false;FX.length=TXT.length=0;V.tagY=0;idle=0;lastN=R.n;P0=null;hud();sheet(taking&&!(D.deal&&D.deal.n===D.take.n)?'deal':'')};
const go=()=>{if(mode==='wait'){mode='run';began=performance.now();hud()}held=false};
const buzz=k=>{if(!calm)shake=Math.max(shake,k)};
const events=()=>{for(const e of R.ev){const k=e.k;
 if(k==='gate'){const o=e.g,bad=o.op==='-';if(bad)SND.bad();else SND.gate(o.op==='x');pulse=1;if(!R.ride)shout(clamp((o.x0+o.x1)/2,-3,3),e.z+1,3.6,SIGN[o.op]?SIGN[o.op]+Math.floor(o.n):'10 › 1',{size:o.op==='x'?1.7:1.3,c:bad?'#3a3350':o.op==='x'?RED:'#188a3c',vz:9});if(!bad)spark(e.x,e.z,1.6,o.op==='x'?16:9,[YEL,RED,'#fff','#7ed13a'],5)}
 else if(k==='gone'){SND.gone();spark(e.x,e.z,.4,3,['#7ed13a','#c4f08a'],2.4,.2)}
 else if(k==='paid'){SND.gone();spark(e.x,e.z,.6,2,['#7ed13a'],3,.2)}
 else if(k==='saved'){SND.pop();spark(e.x,e.z,.6,3,['#fff','#9fdc7a'],3,.22)}
 else if(k==='pop'){SND.squash(e.big?2.2:1+e.w*.2);spark(e.x,e.z,1.2,e.big?26:10,[LOOK[R.L.a].goods[0],YEL,'#fff','#ff8a24'],e.big?8:5,e.big?.5:.34);FX.push({x:e.x,z:e.z,ring:1,s:e.w*1.3,l:0,m:.4,c:'#fff',vx:0,vy:0,vz:0,y:0});if(e.big&&!R.ride){buzz(9);slow=calm?0:.22;shout(e.x,e.z,2.5,['Splat!','Out of date!','Binned!','Cleared!'][R.ids%4],{size:1.25,b:YEL,c:RED,vz:7})}}
 else if(k==='ride'){SND.ride();buzz(8);slow=calm?0:.25;spark(e.x,e.z,1.6,22,[YEL,'#fff','#7ed13a'],7,.4)}
 else if(k==='bowl'){SND.bowl(e.n);buzz(7);shout(e.x,e.z,2.4,e.n,{size:1.1+Math.min(e.n,10)*.06,c:RED,vz:12})}
 else if(k==='tip'){SND.open();buzz(8);if(!e.ram)shout(0,e.z+2,4.4,e.n>6?'STRIKE!':'Everybody out!',{size:1.3,b:YEL,c:RED,m:1.3,vz:8.4});spark(e.x,e.z,1,14,['#7ed13a','#fff'],6)}
 else if(k==='ram'){SND.slam();SND.crash();buzz(18);slow=calm?0:.3;spark(e.x,e.z,2.5,26,[YEL,RED,'#fff','#d5dde5'],9,.6);shout(0,e.z,5,'BONK!',{size:1.7,b:YEL,c:RED,m:1.1,vz:8.4})}
 else if(k==='bang'){SND.crash();spark(e.x,e.z,1.5,14,['#d5dde5',RED,'#fff'],7,.45)}
 else if(k==='flip')SND.flip();else if(k==='lock')SND.lock();
 else if(k==='found'){SND.found();slow=calm?0:.3;shout(clamp(e.x,-2,2),e.z+2,4,LOST[R.l][0]+'!',{size:1.25,b:'#fff',c:'#188a3c',m:1.6,vz:8.4});spark(e.x,e.z,1.2,16,['#7ed13a',YEL,'#fff'],5)}
 else if(k==='tick')SND.tick();else if(k==='coin'){SND.coin();spark(e.x,e.z,1,4,[YEL,'#fff'],3,.22);hud()}
 else if(k==='sprout'){SND.pop();spark(e.x,e.z,.8,3,['#fff27a'],2,.2)}
 else if(k==='open'){SND.open();buzz(6);spark(e.x,e.z,1.5,26,[YEL,'#fff',RED,'#8be0ff'],7,.4);if(e.what==='friend'){const f=TEAM[R.L.a];slow=calm?0:.5;shout(0,e.z+3,4.6,f.n+'!',{size:1.15,b:'#fff',c:RED,m:2,vz:8.4})}}
 else if(k==='plus')shout(e.x,e.z,2.6,'+'+e.n,{size:1.5,c:'#188a3c',vz:9});
 else if(k==='sauce'){SND.sauce();shout(e.x,e.z,3,SAUCE[e.what].n+'!',{size:1.1,b:'#fff',c:RED,vz:9,m:1.2});spark(e.x,e.z,1.4,14,[RED,YEL,'#fff'],5)}
 else if(k==='splash'){spark(e.x,e.z,.8,7,[RED,YEL,'#ff8a24'],5,.36);SND.squash(1.1)}
 else if(k==='crash'){SND.crash();buzz(16);slow=calm?0:.4;for(let i=0;i<7;i++)spark(i*1.5-4.5,e.z,1+i%3,6,LOOK[R.L.a].goods.concat('#d5dde5'),9,.6);shout(0,e.z+2,4,'THROUGH!',{size:1.5,b:YEL,c:RED,m:1.3,vz:8.4})}
 else if(k==='topple'){SND.crash();spark(e.x,e.z,2,16,LOOK[R.L.a].goods,7,.5);buzz(6)}
 else if(k==='boss'){SND.warn();const b=BOSS[e.a];hail(b.n,b.s)}
 else if(k==='move'){if(['slam','roll','sweep'].includes(e.mv))SND.warn();else if(e.mv==='open'){SND.weak();shout(e.x,e.z,5,'NOW!',{size:1.6,b:YEL,c:RED,vz:8.4,m:1.1})}}
 else if(k==='zap'){SND.slam();buzz(10);for(let i=0;i<5;i++)spark(e.x,R.z-4+i*4,.4,3,['#fff',YEL],5,.4)}
 else if(k==='paw'){SND.slam();buzz(11);spark(e.x,e.z,.4,12,['#fff','#f29a4a'],6,.4)}
 else if(k==='bossdown'){SND.crash();SND.win();buzz(20);slow=calm?0:.8;for(let i=0;i<9;i++)spark(e.x+(Math.random()*4-2),e.z,2+i%4,10,[YEL,RED,'#fff','#7ed13a','#8be0ff'],10,.7);shout(0,e.z,4.4,'SOLD OUT!',{size:1.7,b:YEL,c:RED,m:2,vz:8.4})}
 else if(k==='spare'){SND.open();shout(e.x,e.z,2.6,'+'+e.n,{size:1.5,c:'#188a3c',vz:8.4});spark(e.x,e.z,1,16,['#7ed13a','#fff'],6)}
 else if(k==='hat'){shout(e.x,e.z+2,4.4,'A topping!',{size:1.3,b:'#fff',c:RED,m:1.6,vz:8.4})}
 else if(k==='egg'){SND.squash(1.4);spark(e.x,e.z,.6,14,['#fff3e0','#ffc21f'],5,.4)}
 else if(k==='nap'){SND.lose();shout(e.x,e.z,2.4,'Zzz',{size:1.1})}}
 if(R.n>lastN){pulse=Math.min(1,pulse+.12);SND.pop()}lastN=R.n;R.ev.length=0};
let hailT=0;const hail=(a,b)=>{const h=$('hail');h.firstElementChild.textContent=a;h.lastElementChild.textContent=b||'';h.classList.add('on');hailT=2.6};
const over=()=>{mode='end';R.shots.length=0;V.tagY=0;const home=R.over==='home',first=home&&!taking&&!D.star[at],s=taking?0:stars(R);let got=pay(R,first),friend=null,done=[];D.runs++;
 if(R.hat){const left=HATS.filter(h=>!D.hats.includes(h.id));if(left.length){const h=left[Math.random()*left.length|0];D.hats.push(h.id);D.hat=h.id;R.hatId=h;D.dry=0}}else D.dry=Math.min(2,D.dry+R.gold);
 if(home&&taking){got+=Math.round(8*(R.mul||1));D.take.best=Math.max(D.take.best,D.take.n);D.take.n++}
 else if(home){D.star[at]=Math.max(D.star[at]||0,s);if(at===D.lv)D.lv++;if(R.L.i===2&&!D.have.includes(TEAM[R.L.a].id)){friend=TEAM[R.L.a];D.have.push(friend.id);if(D.team.length<1+D.up.seat)D.team.push(friend.id)}}
 if(R.found&&!taking&&!D.found.includes(at)){D.found.push(at);R.lostNew=1;got+=5}
 if(home){const was=camped(D.home);D.home+=R.n;if(camped(D.home)>was)R.camp=camped(D.home)-1}
 for(const l of LIST)if(!D.list.includes(l.id)&&l.ok(R,D)){D.list.push(l.id);done.push(l);got+=l.w}
 D.coins+=got;if(home){SND.win();for(let i=0;i<6;i++)spark(i*1.6-4,R.z+3+i%3*2,2+i%3,6,[YEL,RED,'#fff','#8be0ff','#7ed13a'],8,.5)}else SND.lose();save();if(taking||at>=D.lv-(home?1:0))D.fail=home?0:Math.min(9,D.fail+1);save();if(taking)D.deal=null;save();const mine=R,fin=home&&!taking&&at===41&&!D.end;
 setTimeout(()=>{if(mode==='end'&&R===mine&&!panel)fin?finale():result(got,s,friend,done)},calm?300:home?1100:700)};
/* ---------- the window ---------- */
const size=()=>{const pb=getComputedStyle($('probe'));V.w=Page.innerWidth;V.h=Page.innerHeight;V.st=parseFloat(pb.paddingTop)||0;V.sb=parseFloat(pb.paddingBottom)||0;V.pr=Math.min(2,window.devicePixelRatio||1)*V.q;cv.width=Math.round(V.w*V.pr);cv.height=Math.round(V.h*V.pr);backKey='';view();document.documentElement.style.setProperty('--foot',V.sb+52+'px');if(panel&&panel!=='res')sheet(panel);else if(panel)fit();if(R)draw(clock,0)};V.q=1;
const draw=(t,dt)=>{if(mode==='fin'||mode==='fend'){g=ctx;g.setTransform(V.pr,0,0,V.pr,0,0);finDraw(t);return}g=ctx;g.setTransform(V.pr,0,0,V.pr,0,0);if(shake>.3){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.86}
 scene(R,t);if(mode==='wait'&&at===0&&!D.runs)put(SPR.bag,0,-2.2,3.1,-.9);if(!R.bossZ)finish(R,t);campFlat(R);things(R,t);mist(R,t);air(R,t);fx(R,dt);if(mode!=='wait'||!D.runs)crowdTag(R,t,pulse);g.drawImage(SPR.print,0,0,V.w,V.h);
 if(R.sauce&&mode==='run'){const x=12,y=V.st+60;g.drawImage(SPR['s_'+R.sauce],x+6,y,34,55);rr(x,y+59,46,13,6);fill('#fff');line(3);rr(x+3,y+62,Math.max(3,40*R.sauceT/R.sauceL),7,3);fill(RED)}
 bar(R);if(mode==='wait'&&!panel&&!taking&&at===D.lv&&SAYS[at]&&(R.say=(R.say||0)+dt)<4.2)bubble(R,SAYS[at],R.say);else if(mode==='wait'||held)hand(t)};
const bubble=(R,t,k)=>{let m=-9,x=0;for(const p of R.P)if(p.z>m){m=p.z;x=p.x}const s=sc(m-R.z),X=px(x,s),Y=py(s,1.5)-8,e=Math.min(1,k*5,(4.2-k)*5);if(e<=0)return;g.font='800 16px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';const w=g.measureText(t).width+26,bx=clamp(X,w/2+8,V.w-w/2-8);g.save();g.globalAlpha=clamp(e,0,1);g.translate(X,Y);g.scale(.7+.3*e,.7+.3*e);g.translate(-X,-Y);rr(bx-w/2,Y-44,w,34,13);fill('#fff');line(3.5);poly(X-7,Y-12,X+7,Y-12,X,Y);fill('#fff');g.beginPath();g.moveTo(X-7,Y-11);g.lineTo(X,Y);g.lineTo(X+7,Y-11);line(3.5);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(t,bx,Y-26.5);g.restore()};
const finish=(R,t)=>{const d=R.end-R.z;if(d>FAR-4||d<-6)return;const s=sc(d);for(let i=0;i<10;i++)for(let j=0;j<2;j++){const x=-5+i;if((i+j)%2){flat(x,x+1,d+j,d+j+1);fill(INK)}else{flat(x,x+1,d+j,d+j+1);fill('#fff')}}};
const bar=R=>{if(R.boss||mode==='wait')return;const w=Math.min(V.w-190,250),x=V.cx-w/2,y=V.st+29,k=clamp(R.z/(R.bossZ||R.end),0,1);rr(x,y-6,w,12,6);fill('#fff');line(3.5);rr(x+2,y-4,Math.max(8,(w-4)*k),8,4);fill('#7ed13a');if(R.bossZ){burst(x+w,y,15,9,.7);fill(RED);line(3);word('!',x+w,y+1,17,'#fff')}else{rr(x+w-7,y-13,16,24,7);fill('#ffd86b');line(3)}g.drawImage(PEA[0],x+(w-4)*k-11,y-13,25,25)};
const hand=t=>{if(panel)return;const show=mode==='wait'?(D.runs>6?idle>14:D.runs?idle>4.3:idle>1.1):idle>.7;if(!show)return;const k=Math.sin(t*2.6),x=V.cx+k*V.s0*2.5,q=Math.min(84,V.s0*1.9);let y;if(mode==='wait'){let m=0;for(const p of R.P)m=Math.max(m,p.z-R.z);y=py(sc(m),1.4)-q*.92}else y=Math.min(V.tagY+52,V.h-V.sb-q*.9);g.globalAlpha=Math.min(1,(idle-.6)*2);const w=V.s0*2.9;for(const s of [-1,1]){poly(V.cx+s*(w+15),y,V.cx+s*w,y-11,V.cx+s*w,y+11);fill('#fff');line(3)}g.beginPath();g.moveTo(V.cx-w,y);g.lineTo(V.cx+w,y);line(9);line(4,'#fff');g.drawImage(SPR.hand,x-q*.42,y-q*.16,q*.85,q);g.globalAlpha=1;if(mode==='wait')R.tx=calm?0:k*1.2;if(mode==='wait'){R.x+=(R.tx-R.x)*.12;let i=0;for(const p of R.P){p.x+=(R.x+(p.hx??(p.hx=p.x))-p.x)*.15}}};
/* ---------- input: sideways only. Up and down belong to whatever this page sits in ---------- */
let P0=null;const freeze=()=>{P0=null;if(mode==='run'){if(began&&R.t<.5)again();else{held=true;idle=0}}};
const down=e=>{if(e.target.closest('button,#sheet.on'))return;if(e.button>0)return;wake();idle=0;if(mode==='fin'){finTap();return}if(panel||mode==='end'||mode==='fend'){return}const late=mode==='wait'&&performance.now()-since<450;P0={id:e.pointerId,x:e.clientX,y:e.clientY,tx:mode==='wait'?R.x:R.tx,t:performance.now(),far:0,mouse:e.pointerType==='mouse',late};if(!late)go();try{cv.setPointerCapture(e.pointerId)}catch(_){}},
 move=e=>{if(!P0){if(e.pointerType==='mouse'&&mode==='run'&&!held&&!panel)R.tx=(e.clientX-V.cx)/V.s0;return}if(e.pointerId!==P0.id)return;const dx=e.clientX-P0.x,dy=e.clientY-P0.y;P0.far=Math.max(P0.far,Math.abs(dx));if(P0.late){if(P0.far<8)return;P0.late=false;go()}if(performance.now()-P0.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){freeze();return}R.tx=clamp(P0.tx+dx/V.s0*1.3,-W,W);const lim=W-.5;if(P0.tx+dx/V.s0*1.3>lim){P0.x=e.clientX;P0.tx=lim}else if(P0.tx+dx/V.s0*1.3<-lim){P0.x=e.clientX;P0.tx=-lim}},
 up=e=>{if(P0&&e.pointerId===P0.id)P0=null},cancel=e=>{if(P0&&e.pointerId===P0.id)freeze()};
const KEYS={};const keydown=e=>{const k=e.key.toLowerCase();if(k==='escape'&&panel){$('paper').querySelector(panel==='res'?'[data-next]':'.x').click();return}if(mode==='fin'){if(k===' '||k==='enter')finTap();return}if(panel==='res'&&(k==='enter'||k===' ')&&!(document.activeElement&&document.activeElement.tagName==='BUTTON')){e.preventDefault();$('paper').querySelector('[data-next]').click();return}if(panel||mode==='end')return;if(['arrowleft','arrowright','a','d',' '].includes(k)){if(k===' '&&document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();wake();KEYS[k]=1;idle=0;go()}},keyup=e=>{delete KEYS[e.key.toLowerCase()]};
/* ---------- the ending: out of the door ---------- */
let finI=0,finT=0,finD=null;
const TALE=['The garden door was never locked. It said PULL.','Sunrise. Actual soil. Nobody had told them about soil.',()=>`By June there were ${D.star.reduce((a,b)=>a+b,0)*97} peas. ${D.have.length?'Everyone from the team stayed for lunch.':''}`,'In aisle 3 a note was found on an empty freezer.'];
const say2=()=>{const b=$('tale'),t=TALE[finI];b.className=t?'':'off';b.textContent=typeof t==='function'?t():t||''};
const finale=()=>{mode='fin';finI=0;finT=0;hud();$('top').style.visibility='hidden';say2();SND.open()};
const finTap=()=>{if(finT<.7)return;finI++;finT=0;SND.tap();if(finI<TALE.length){say2();if(finI===1)SND.win();return}
 $('tale').className='off';$('top').style.visibility='';D.end=1;D.at='take';save();finI=3;mode='fend';panel='res';$('sheet').className='on';const st=D.star.reduce((a,b)=>a+b,0);
 $('paper').innerHTML=`<div class="res"><h2>The End</h2><p>${D.runs} runs, ${st} of ${LV.length*3} stars, ${D.hats.length} of ${HATS.length} toppings.</p><p>The shop has asked you back to count the shelves. They keep changing the order.</p></div><div class="two"><button class="tk" data-go="map2">Aisles</button><button class="tk big" data-next="take">Stocktake</button></div>`;fit()};
const sky=(c0,c1,c2,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,c0);G.addColorStop(.6,c1);G.addColorStop(1,c2);g.fillStyle=G;g.fillRect(0,0,V.w,V.h)};
const pic=(im,x,y,h,r=0)=>{const w=h*im.width/im.height;g.save();g.translate(x,y);if(r)g.rotate(r);g.drawImage(im,-w/2,-h,w,h);g.restore()};
const finDraw=t=>{const w=V.w,h=V.h,U=h-V.st-V.sb,k=Math.min(w/390,U/740),cx=w/2,f=calm?9:finT,gy=V.st+U*.5;
 if(finI===0){g.fillStyle='#4a2a66';g.fillRect(0,0,w,h);dots(0,0,w,gy,15,'#6b3f86',(a,b)=>b*.8);const o=clamp((f-.5)/1.4,0,1),e=o*o*(3-2*o),dw=128*k,dh=300*k;g.fillStyle='#f0cfa2';g.fillRect(0,gy,w,h);for(let i=0;i<9;i++){g.save();g.translate(cx,gy-dh*.4);g.rotate(i*TAU/9+t*.1);poly(0,0,-60*k,-900,60*k,-900);g.globalAlpha=.3*e;fill('#ffe9a0');g.restore()}g.globalAlpha=1;
  rr(cx-dw-14*k,gy-dh-14*k,dw*2+28*k,dh+14*k,16*k);fill('#2b1a52');line(6);g.save();g.beginPath();g.rect(cx-dw,gy-dh,dw*2,dh);g.clip();sky('#ffb36b','#ffd86b','#fff0b0',gy);burst(cx,gy-dh*.3,70*k,16,.8,t*.2);fill('#ff8a4a');line(5);ell(cx,gy+10*k,240*k,60*k);fill('#4aa84a');g.restore();for(const s of [-1,1]){const x=cx+s*(dw/2+e*dw*1.02);g.save();g.beginPath();g.rect(cx-dw,gy-dh,dw*2,dh);g.clip();rr(x-dw/2,gy-dh,dw,dh,4);g.globalAlpha=.86;fill('#7fb8d8');g.globalAlpha=1;line(7);rr(x-s*dw*.36-5*k,gy-dh*.55,10*k,60*k,5);fill(YEL);line(4);g.restore()}tag(cx,gy-dh-40*k,'GARDEN',30*k,{bg:YEL,col:RED,rot:-.03});
  for(let i=0;i<46;i++){const r=i/46,z=.5+r*.7,y=gy+(30+r*150)*k,x=cx+((Math.sin(i*91.7)*4375.8%1+1)%1*2-1)*165*k*z,q=40*k*z;pic(PEA[i%6],x,y-Math.abs(Math.sin(t*7+i))*6*k,q)}D.have.forEach((id,i)=>pic(SPR[id],cx+(i-(D.have.length-1)/2)*50*k,gy+(205+(i%2)*14)*k-Math.abs(Math.sin(t*6+i*2))*7*k,84*k))}
 else if(finI===1){sky('#ff9a6b','#ffc86b','#fff0b0',gy);burst(cx,gy-60*k,95*k,22,.84,t*.15);fill('#fff2b0');line(5,'#ff8a4a');for(const [x,y,r] of [[.12,.2,44],[.82,.13,56],[.6,.32,34]])for(const d of [-1,0,1]){ell(w*x+d*r*.8*k+Math.sin(t*.3)*8,V.st+gy*y,r*k*(d?.7:1),r*.55*k);fill('#fff6dc')}g.beginPath();g.moveTo(0,gy-30*k);g.quadraticCurveTo(w*.3,gy-90*k,w*.62,gy-24*k);g.quadraticCurveTo(w*.85,gy-70*k,w,gy-34*k);g.lineTo(w,h);g.lineTo(0,h);fill('#5fb84a');line(5);for(let r=0;r<5;r++){const y=gy+(14+r*52)*k;ell(cx,y+18*k,w*.62,24*k);fill(r%2?'#7a4a2a':'#8d5733');line(4)}
  for(let i=0;i<54;i++){const row=i%5,p=clamp(f*.9-i*.03,0,1),x=(Math.sin(i*127.1)*43758.5%1+1)%1*w,y=gy+(24+row*52)*k,jump=Math.sin(p*Math.PI)*190*k;if(p<=0)continue;pic(PEA[i%6],x+(cx-x)*(1-p),y+(1-p)*260*k-jump+Math.sin(t*3+i)*2,38*k)}D.have.forEach((id,i)=>pic(SPR[id],w*(.1+i*.8/Math.max(1,D.have.length-1||1)),gy-8*k-Math.abs(Math.sin(t*4+i))*9*k,80*k))}
 else if(finI===2){sky('#5fc4f0','#a9e4fa','#e8fbff',gy);burst(w*.82,V.st+70*k,46*k,14,.8,t*.2);fill(YEL);line(5);g.beginPath();g.rect(0,gy-20*k,w,h);fill('#6cc433');line(5);dots(0,gy-10*k,w,h,17,'#4c9d2a',(a,b)=>.5+b*.3);const n=Math.max(5,Math.round(w/(74*k)));for(let i=0;i<n;i++){const x=(i+.5)*w/n,G2=clamp(f*1.1-i*.09,0,1),H=(250+(i%3)*36)*k*G2,b=gy+(i%2)*26*k;g.beginPath();g.moveTo(x,b);g.lineTo(x+4,b-H-14*k);line(7*k,'#b97c38');g.beginPath();g.moveTo(x,b);for(let y=0;y<H;y+=12)g.lineTo(x+Math.sin(y*.05+i)*13*k,b-y);line(6*k,'#3f8f3a');for(let j=0;j<4;j++){const y=b-H*(.25+j*.22),s=j%2?1:-1;if(G2<.3+j*.18)continue;ell(x+s*24*k,y,17*k,9*k,s*-.5);fill('#58b04a');line(3);g.save();g.translate(x-s*20*k,y+8*k);g.rotate(s*(.5+Math.sin(t*2+i+j)*.08));rr(-11*k,0,22*k,58*k,11*k);fill('#4d9a2f');line(3.5);for(let q=0;q<3;q++)g.drawImage((t*2+i+j+q|0)%9?PEA[(i+j+q)%6]:BLINK[(i+q)%6],-9*k,(2+q*17)*k,19*k,19*k);g.restore()}}
  const y=gy+118*k;rr(cx-150*k,y-14*k,300*k,20*k,6);fill('#e8b46a');line(5);D.have.forEach((id,i)=>pic(SPR[id],cx+(i-(D.have.length-1)/2)*42*k,y-10*k-Math.abs(Math.sin(t*3+i*1.7))*4*k,80*k));g.fillStyle='#b97c38';for(const s of [-1,1]){rr(cx+s*110*k-8*k,y+6*k,16*k,50*k,3);fill('#b97c38');line(4)}}
 else{g.fillStyle='#234a94';g.fillRect(0,0,w,h);dots(0,0,w,h,15,'#1a3878',(a,b)=>b*.9);const y=gy+60*k,W2=300*k;rr(cx-W2/2,y-170*k,W2,210*k,14*k);fill('#e8fbff');line(8);rr(cx-W2/2+14*k,y-154*k,W2-28*k,70*k,8*k);fill('#8be0ff');line(6);for(const x of [-90,-20,60]){burst(cx+x*k,y-108*k,16*k,6,.35);fill('#fff')}tag(cx,y-4*k,'PEAS',36*k,{bg:RED,col:'#fff'});g.save();g.translate(cx+20*k,y-190*k);g.rotate(-.07+Math.sin(t)*.01);g.fillStyle=YEL;rr(-104*k,-110*k,208*k,134*k,4);fill(YEL);line(5);word('GONE OUT.',0,-66*k,29*k,INK);word('BACK NEVER.',0,-28*k,25*k,RED);pic(PEA[1],74*k,20*k,34*k);g.restore();if(f>1.5)pic(BLINK[3],cx-96*k,y-168*k+Math.max(0,1-(f-1.5)*2)*60*k,46*k)}
 g.globalAlpha=clamp(1-finT*2,0,1);g.fillStyle='#fff';if(!calm)g.fillRect(0,0,w,h);g.globalAlpha=1};
/* ---------- panels: paper cards that never scroll ---------- */
const STICK='<svg class="st" viewBox="-32 -32 64 64" aria-hidden="true"><path d="'+(()=>{let s='';for(let i=0;i<22;i++){const a=i*Math.PI/11,r=i%2?24:29;s+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}return s+'Z'})()+'" fill="#ffd21f" stroke="#1c1533" stroke-width="5"/><path d="M-9 11 9-11" stroke="#e8262d" stroke-width="6"/><circle cx="-8" cy="-7" r="5" fill="#e8262d"/><circle cx="8" cy="8" r="5" fill="#e8262d"/></svg>';
const STARP='M0-28 8-10 28-8 13 6 18 26 0 15-18 26-13 6-28-8-8-10Z',starSvg=(on,i=0)=>`<svg viewBox="-34 -34 68 68" class="${on?'on':''}" style="animation-delay:${.15+i*.28}s" aria-hidden="true"><path d="${STARP}" fill="${on?'#ffd21f':'#d8cfe0'}" stroke="#1c1533" stroke-width="5" stroke-linejoin="round"/></svg>`;
const ICON={cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h3l3 11h10l3-8H6"/><circle cx="9" cy="19.5" r="1.7"/><circle cx="17" cy="19.5" r="1.7"/></svg>',team:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 8c-6-2-8 3-5 8 2 4 4 6 5 6s3-2 5-6c3-5 1-10-5-8zM12 8V3M12 6l4-3"/></svg>',list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5h11M10 12h11M10 19h11M3 5l1.5 1.5L7 3.5M3 12l1.5 1.5L7 10.5M3 19l1.5 1.5L7 17.5"/></svg>',map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M4 3v18M12 3v18M20 3v18M4 8h4M12 13h4M4 17h4"/></svg>'};
const shown=u=>u.id==='seat'?D.have.length>0:u.id==='sauce'?D.lv>1:true,cost=u=>D.up[u.id]>=u.max?Infinity:u.c(D.up[u.id]||0),afford=()=>UP.some(u=>shown(u)&&(u.id!=='seat'||D.have.length>1+D.up.seat)&&cost(u)<=D.coins);
const hud=()=>{$('coins').innerHTML=STICK+(D.coins+(R&&mode==='run'?R.coins:0));$('snd').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/>${mute?'<path d="M16 9l6 6M22 9l-6 6"/>':'<path d="M16 9q2 3 0 6M19 6q4 6 0 12"/>'}</svg>`;$('snd').setAttribute('aria-pressed',!mute);
 const wait=mode==='wait'&&!panel,d=$('dock');d.className=wait&&D.runs>0?'':'off';if(wait&&D.runs>0){const b=[`<button class="tk ${afford()?'new':''}" data-go="cart">${ICON.cart}Trolley</button>`];if(D.have.length)b.push(`<button class="tk ${D.have.length&&D.team.length<Math.min(D.have.length,1+D.up.seat)?'new':''}" data-go="team">${ICON.team}Team</button>`);if(D.lv>1)b.push(`<button class="tk" data-go="map">${ICON.map}Aisles</button>`);b.push(`<button class="tk" data-go="list">${ICON.list}List</button>`);d.innerHTML=b.join('')}
 const L=R?R.L:LV[at],s=$('say'),tw=R&&R.twist;s.className=wait&&D.runs>0?'':'off';s.firstElementChild.textContent=taking?`Shelf ${D.take.n}: ${AISLES[L.a].n}`:tw&&tw.n?tw.n:`${AISLES[L.a].n} ${L.i+1}`;s.lastElementChild.textContent=taking?[tw&&tw.t,R&&R.deal&&DEAL.find(d=>d.id===R.deal).n,L.boss&&BOSS[L.a].n].filter(Boolean).join(' · '):tw&&tw.n?tw.t:L.boss?BOSS[L.a].n:R&&R.ease?'Somebody has tidied a little':''};
let sel=0,page=0,tab=0;const LEAVES=Math.ceil(LIST.length/6)-1;
const sheet=name=>{panel=name;const S=$('sheet'),P=$('paper');S.className=name?'on':'';hud();if(!name)return;
 const head=(t)=>`<div class="hd"><h2>${t}</h2><span class="purse">${STICK}${D.coins}</span><button class="tk x" data-go="" aria-label="Close">✕</button></div>`;
 if(name==='deal'){const T=dealsFor(D.take.n),L=shelf(D.take.n);P.innerHTML=`<div class="hd"><h2>Pick an offer</h2><button class="tk x" data-deal="" aria-label="No offer">✕</button></div><p class="sub">Shelf ${D.take.n}: ${AISLES[L.a].n}${L.boss?', with '+BOSS[L.a].n:''}</p><div class="rows deals">${T.map(d=>`<button class="tk row" data-deal="${d.id}"><span><b>${d.n}</b><i>${d.t}.</i></span></button>`).join('')}</div>`;P.querySelectorAll('.deals button').forEach((b,i)=>b.prepend(dealIcon(T[i].id)))}
 else if(name==='cart')P.innerHTML=head('Trolley')+'<div class="rows">'+UP.map((u,i)=>{if(!shown(u))return '';const l=D.up[u.id]||0,full=l>=u.max,c=cost(u);return `<button class="tk row ${full?'full':c>D.coins?'poor':''}" data-buy="${i}"><span><b>${u.n}</b><i>${u.does(full?l:l+1)}</i></span><span class="pr">${full?'Full':STICK+c}</span></button>`}).join('')+'</div>';
 else if(name==='team'){const pal=taking&&D.deal&&D.deal.n===D.take.n&&D.deal.id==='team'?mate(D):'',room=1+D.up.seat+(pal?1:0),t=TEAM[sel],has=D.have.includes(t.id),inn=D.team.includes(t.id),l=D.lvl[t.id]||1,c=[0,45,130][l];P.innerHTML=head('Team')+tabs()+`<div class="team">${TEAM.map((x,i)=>`<button class="tk ${D.have.includes(x.id)?'':'no'} ${D.team.includes(x.id)||x.id===pal?'in':''} ${i===sel?'sel':''}" data-sel="${i}" aria-label="${x.n}"></button>`).join('')}<div style="display:grid;place-items:center;font:900 19px/1.1 var(--fat);text-align:center">${D.team.length+(pal?1:0)}/${room}<br><small style="font:700 13px/1 system-ui">seats</small></div></div><div class="card"><b>${has?t.n:'???'}</b> ${has?'★'.repeat(l):''}<p>${has?t.does+'.'+(l<3?' The next star makes that 45% stronger.':''):'Waiting in aisle '+(sel+1)+', '+AISLES[sel].n+'.'}</p></div>${has?`<div class="two"><button class="tk ${inn||t.id===pal?'':'big'}" data-seat="${t.id}" ${t.id===pal?'disabled':''}>${t.id===pal?'Along today':inn?'Take a rest':'Hop in'}</button><button class="tk ${inn&&l<3&&D.coins>=c?'big':l<3&&D.coins>=c?'':'poor'}" data-lift="${t.id}" ${l>2?'disabled':''}>${l>2?'Best there is':'★ for '+c}</button></div>`:''}`;
   P.querySelectorAll('.team button').forEach((b,i)=>{const c=mk(120,150);c.getContext('2d').drawImage(SPR[TEAM[i].id],0,0);b.appendChild(c)})}
 else if(name==='hats'){P.innerHTML=head('Toppings')+tabs()+`<div class="team hats">${HATS.map((h,i)=>`<button class="tk ${D.hats.includes(h.id)?'':'no'} ${D.hat===h.id?'in':''}" data-hat="${h.id}" aria-label="${D.hats.includes(h.id)?h.n:'Not found yet'}"></button>`).join('')}</div><div class="card" style="min-height:0"><b>${D.hat?HATS.find(h=>h.id===D.hat).n:'No topping'}</b><p>${D.hats.length<HATS.length?'In golden tins: 1 in 3 has a new one, and the third in a row always does.':'You found all '+HATS.length+'.'}</p></div>`;P.querySelectorAll('.team button').forEach((b,i)=>{const c=mk(100,125),x=c.getContext('2d');x.drawImage(PEA[i%6],8,42,84,84);x.drawImage(HAT[HATS[i].id],2,-4,96,96);b.appendChild(c)})}
 else if(name==='list'){const L=LIST.slice(page*6,page*6+6);P.innerHTML=head('Shopping list')+`<div class="rows">${L.map(l=>{const d=D.list.includes(l.id);return `<div class="tk row ${d?'full':''}" style="box-shadow:none"><span><b style="${d?'text-decoration:line-through;opacity:.6':''}">${l.t}</b></span><span class="pr gain">${d?'✓':STICK+'+'+l.w}</span></div>`}).join('')}</div><div class="turn"><button class="tk" data-leaf="-1" ${page?'':'disabled'} aria-label="Back">‹</button><span>${D.list.length} of ${LIST.length}</span><button class="tk" data-leaf="1" ${page<LEAVES?'':'disabled'} aria-label="On">›</button></div>`}
 else if(name==='map'){const A=AISLES[page];P.innerHTML=head('Aisles')+`<div class="card" style="min-height:0;margin:0 0 10px;background:${LOOK[page].wall}"><b>${page+1}. ${A.n}</b><p>${A.rule}.</p></div><div class="nodes">${[0,1,2,3,4,5].map(i=>{const l=page*6+i,o=l<=D.lv&&l<LV.length;return `<button class="tk ${i===5?'boss':''} ${l===D.lv?'next':''}" data-lv="${l}" ${o?'':'disabled'}>${i===5?'!':i+1}<small>${[1,2,3].map(s=>s<=(D.star[l]||0)?'★':'☆').join('')}</small>${D.found.includes(l)?'<em></em>':D.star[l]?'<em class="q">?</em>':''}</button>`}).join('')}</div><div class="turn"><button class="tk" data-page="-1" ${page?'':'disabled'} aria-label="Earlier aisle">‹</button><span>${D.star.reduce((a,b)=>a+(b||0),0)} of ${LV.length*3} ★<br><em class="in"></em>${D.found.length} of ${LV.length}</span><button class="tk" data-page="1" ${page<6?'':'disabled'} aria-label="Next aisle">›</button></div>${D.end?`<button class="tk big" data-take="1">Stocktake: shelf ${D.take.n}</button>`:''}`}
 fit()};
const tabs=()=>D.hats.length?`<div class="tabs"><button class="tk ${panel==='team'?'on':''}" data-go="team">Helpers</button><button class="tk ${panel==='hats'?'on':''}" data-go="hats">Toppings</button></div>`:'';
/* shrink a card until it fits. Nothing here ever scrolls */
const fit=()=>{const P=$('paper');P.style.transform='translateX(-50%)';const h=P.offsetHeight,all=V.h-V.st-V.sb-16,low=h<=all-52,room=low?all-52:all,k=Math.min(V.w>900?clamp(V.h/760,1,1.5):1,room/h),y=(low?60:8)+(room-h*k)*.34;$('snd').style.zIndex=low?2:'';P.style.top=V.st+y+'px';P.style.transformOrigin='50% 0';P.style.transform=`translateX(-50%) scale(${k})`};
const grown=()=>{const n=camped(D.home),a=n?CAMP[n-1][0]:0;return Math.round(100*(D.home-a)/(CAMP[n][0]-a))};
const result=(got,s,friend,done)=>{const L=R.L,home=R.over==='home',n=taking?'take':home&&at+1<LV.length?at+1:at,on=taking?home:n!==at;panel='res';$('sheet').className='on';hud();
 const why=home?(L.boss?BOSS[L.a].n+' is off the shelf. ':'')+`${R.n} ${R.n===1?'pea':'peas'} got through.`:R.over==='few'?`${R.n} got through. ${R.twist.keep} were needed.`:R.over==='egg'?'The egg got a knock. It is fine. It is just upset.':R.boss?`${BOSS[L.a].n} had ${Math.ceil(R.boss.n)} left.`:R.why.wall?'The last wall held.':'All gone, for now. They roll back together.';
 const C=[friend&&['pal',friend.n,friend.does+'. Here to stay.'],R.lostNew&&['lostp',(friend?LOST[at][0]:LOST[at][0]+' was lost'),'“'+LOST[at][1]+'”'],R.hatId&&['hatp',R.hatId.n,'A new topping, out of the golden tin.'],R.camp!==undefined&&['campp',CAMP[R.camp][1],'New in the camp: '+CAMP[R.camp][0]+' peas are home.']].filter(Boolean),full=C.length>2?1:C.length,
  cards=C.slice(0,full).map(c=>`<div class="card pal"><span id="${c[0]}"></span><span><b>${c[1]}</b><p>${c[2]}</p></span></div>`).join('')+(C.length>full?`<div class="minis${C.length>3?' three':''}">${C.slice(full).map(c=>`<div class="card pal"><span id="${c[0]}"></span><b>${c[1]}</b></div>`).join('')}</div>`:'')+(R.camp===undefined&&home&&camped(D.home)<CAMP.length?`<div class="grow"><span>${D.home} home</span><i><u style="width:${grown()}%"></u></i><span id="campn"></span></div>`:''),
  show=C.length>1?0:2,sum=done.slice(show).reduce((a,l)=>a+l.w,0),ticks=done.slice(0,show).map(l=>`<p class="tick">✓ ${l.t} <b>+${l.w}</b></p>`).join('')+(done.length>show?`<p class="tick">✓ ${show?'and ':''}${done.length-show} ${show?'more ':''}on the list <b>+${sum}</b></p>`:'');
 $('paper').innerHTML=`<div class="res"><h2>${home?(taking?'Counted!':s<2?'Just about!':['Through!','Clean sweep!','Out of here!'][s>2?at%3:at%3===1?0:at%3]):R.over==='few'?'Not enough':'Swept up!'}</h2>${home&&!taking?`<div class="stars">${[1,2,3].map(i=>starSvg(i<=s,i-1)).join('')}</div>`:''}<p>${why}</p>${home&&!taking&&s<3?`<p class="aim">${'★'.repeat(s+1)} from ${goal(R,s+1)} peas</p>`:''}${cards}${ticks}<div class="got">${STICK}+${got}</div></div><div class="two"><button class="tk ${afford()?'new':''}" data-go="cart2">Trolley</button><button class="tk big" data-next="${n}">${on?'Next':home?'Again':'Try again'}</button></div>`;
 if(friend){const c=mk(120,150);c.getContext('2d').drawImage(SPR[friend.id],0,0);$('pal').appendChild(c)}if(R.hatId){const c=mk(100,125),x=c.getContext('2d');x.drawImage(PEA[2],8,42,84,84);x.drawImage(HAT[R.hatId.id],2,-4,96,96);$('hatp').appendChild(c)}
 if(R.lostNew){const c=mk(108,117);c.getContext('2d').drawImage(SPR['lost'+R.L.a+at%2],0,0);$('lostp').appendChild(c)}if($('campp'))$('campp').appendChild(campIcon(R.camp));if($('campn'))$('campn').appendChild(campIcon(camped(D.home)));
 fit();if(home)for(let i=0;i<s;i++)setTimeout(()=>{if(panel==='res')SND.star(i)},190+i*280)};
const press=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;since=performance.now();wake();const d=b.dataset;
 if(b.id==='snd'){mute=!mute;D.mute=mute?1:0;if(mute){if(AC)AC.suspend().catch(()=>{})}else wake();save();hud();return}
 if(d.buy!==undefined){const u=UP[d.buy],c=cost(u);if(c<=D.coins){D.coins-=c;D.up[u.id]=(D.up[u.id]||0)+1;if(u.id==='seat'){const f=D.have.find(i=>!D.team.includes(i));if(f)D.team.push(f)}SND.buy();save();sheet('cart')}else SND.no();return}
 SND.tap();
 if(d.deal!==undefined){D.deal={n:D.take.n,id:d.deal};save();next('take');return}
 if(d.go!==undefined){if(d.go==='map2'){next('take');page=6;sheet('map')}else if(d.go==='cart2'){next(taking?'take':R.over==='home'&&at+1<LV.length?at+1:at);sheet('cart')}else if(d.go===''){if(mode!=='run')again();else sheet('')}else{if(d.go==='map')page=LV[at].a;if(d.go==='list'){const i=LIST.findIndex(l=>!D.list.includes(l.id));page=i<0?0:i/6|0}if(d.go==='team'){const i=TEAM.findIndex(t=>D.have.includes(t.id)&&!D.team.includes(t.id));sel=i>=0?i:TEAM.findIndex(t=>t.id===D.team[0])}sheet(d.go)}}
 else if(d.sel!==undefined){sel=+d.sel;sheet('team')}
 else if(d.seat){const i=D.team.indexOf(d.seat);if(i>=0)D.team.splice(i,1);else{while(D.team.length>D.up.seat)D.team.shift();D.team.push(d.seat)}save();sheet('team')}
 else if(d.lift){const l=D.lvl[d.lift]||1,c=[0,45,130][l];if(l<3&&D.coins>=c){D.coins-=c;D.lvl[d.lift]=l+1;SND.buy();save()}else SND.no();sheet('team')}
 else if(d.page){page=clamp(page+ +d.page,0,6);sheet('map')}
 else if(d.leaf){page=clamp(page+ +d.leaf,0,LEAVES);sheet('list')}else if(d.hat){if(D.hats.includes(d.hat)){D.hat=D.hat===d.hat?'':d.hat;save();sheet('hats')}else SND.no()}else if(d.take)next('take');
 else if(d.lv!==undefined)next(+d.lv);else if(d.next!==undefined)next(d.next==='take'?'take':+d.next)};
const next=l=>{panel='';fresh(l)};
/* ---------- the loop ---------- */
let last=0,raf=0,clock=0,acc=0,slowN=0,saveT=0;
const tick=dt=>{clock+=dt;if(R&&R.ride&&mode==='run'&&!held&&!panel&&(clock*12|0)!==((clock-dt)*12|0))SND.rattle();idle+=dt;pulse=Math.max(0,pulse-dt*4);if(hailT>0){hailT-=dt;if(hailT<=0)$('hail').classList.remove('on')}
 if(mode==='run'&&!held&&!panel){const kx=(KEYS.arrowright||KEYS.d?1:0)-(KEYS.arrowleft||KEYS.a?1:0);if(kx)R.tx=clamp(R.tx+kx*13*dt,-W,W);let k=1;if(slow>0){slow-=dt;k=.35}acc=Math.min(acc+dt*k,.07);while(acc>=DT){acc-=DT;step(R);if(R.over)break}events();if(R.over)over()}else if(R){R.ev.length=0;if(mode==='end'&&R.over==='home')for(const p of R.P){p.z+=(8+p.id%5)*dt;p.x+=(-p.x*.8+Math.sin(p.id))*dt*.6}if(mode==='fin'||mode==='fend')finT+=dt}};
const frame=now=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;tick(dt);draw(clock,dt);music(mode==='run'&&!held,!!(R&&R.boss&&!R.boss.gone),[0,2,-2,3,-4,5,1][R.L.a],R.L.a);
 if(!document.hidden&&dt>.027&&mode==='run'){if(++slowN>50&&V.q>.55){V.q-=.15;slowN=0;size()}}else if(slowN>0)slowN-=.3};
function pause(){save();stopped=true;cancelAnimationFrame(raf);raf=0;if(mode==='run'){held=true;idle=0}P0=null;for(const k in KEYS)delete KEYS[k];if(AC)AC.suspend().catch(()=>{})}
function resume(){if(!stopped&&raf)return;stopped=false;last=performance.now();if(!raf)raf=requestAnimationFrame(frame);if(AC&&!mute)AC.resume().catch(()=>{})}
/* one line on how it is going, for whoever asks */
function told(){const L=R.L;return `${taking?'Stocktake, shelf '+D.take.n:'Aisle '+(L.a+1)+', '+AISLES[L.a].n+', run '+(L.i+1)}. ${D.star.reduce((a,b)=>a+b,0)} of ${LV.length*3} stars, ${D.have.length} of 7 helpers and ${D.found.length} of ${LV.length} lost peas found.${mode==='run'?' '+R.n+' peas rolling now.':''}`}
const mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');calm=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',()=>calm=mq.matches);
load();bakeAll();bakeHats();size();fresh(D.at==='take'?'take':Math.min(D.lv,LV.length-1));if(D.lv>=LV.length&&!D.end)finale();
window.addEventListener('resize',size);window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);
window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',()=>{for(const k in KEYS)delete KEYS[k]});window.addEventListener('click',press);window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
raf=requestAnimationFrame(frame);

/* own.js */
// Peas at Large: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
let kept=null,tour=0,rested=0;
// the first run of every aisle that looks different, and runs with a trolley in them
const TOUR=[0,1,7,12,19,24,31,36];
// where somebody good would steer to now: every place across the floor is weighed by what comes soon
const steer=R=>{const n=R.n,half=Math.min(2.6,R.r*Math.sqrt(n)*.9+.2),v=R.v||R.speed;let best=-1e9,to=R.x;
 for(let x=-4.2;x<4.3;x+=.3){let s=-Math.abs(x-R.x)*.4-Math.abs(x)*.05;
  for(const o of R.T){if(o.gone||o.t==='zone'&&o.k!=='sun')continue;const d=(o.t==='tins'?o.z0:o.z)-R.z,end=(o.z1||o.z)-R.z;if(end<-1.5||d>26)continue;const near=Math.exp(-Math.max(0,d)/11),soon=R.t+Math.max(0,d)/v;
   if(o.t==='gate'){if(d<0||o.used&&o.op==='+')continue;let a=o.x0,b=o.x1,op=o.op,k=o.n;if(o.mv){const c=Math.sin(soon*1.15+o.ph)*o.mv,w=(b-a)/2;a=c-w;b=c+w}
    if(o.fl===1&&(Math.floor((R.t+Math.max(0,d-5.5)/v)/FLIP)&1)!==o.fk){op=o.op2;k=o.n2}
    const in_=clamp((Math.min(b,x+half)-Math.max(a,x-half))/(2*half),0,1);s+=near*(op==='x'?in_*n*(k-1):op==='+'?(in_>.15?k*(.7+.3*in_):0):op==='-'?-in_*Math.min(n,k)*1.5:in_*3)}
   else if(o.t==='foe'){const g=Math.abs(x-o.x)-o.w-half*.7;if(g<0)s-=near*Math.min(n,o.n)*1.3*Math.min(1,-g+.3)}
   else if(o.t==='tins'){if(x>o.x0-half*.8&&x<o.x1+half*.8)s-=near*n*1.6}
   else if(o.t==='box'){if(Math.abs(x-o.x)<o.w)s+=near*(d>7?8:-o.n)}
   else if(o.t==='cart'){if(!o.used&&Math.abs(x-o.x)<o.w)s+=near*(20+n)}
   else if(o.t==='lost'||o.t==='sauce'){if(Math.abs(x-o.x)<.9)s+=near*14}
   else if(o.t==='coin'){if(Math.abs(x-o.x)<.7)s+=near*1.5}
   else if(o.t==='paw'){if(!o.done&&Math.abs(x-o.x)<o.w+half*.6)s-=near*n*.5}
   else if(o.t==='zone'){if(d<4&&x>o.x0&&x<o.x1)s+=6}}
  if(s>best){best=s;to=x}}
 return to};
const tourRun=()=>{const l=TOUR[tour++%TOUR.length];D.lv=l;D.up.start=Math.min(12,Math.round(l*.36));D.up.rate=Math.min(10,Math.round(l*.25));D.have=D.team=l>5?TEAM.slice(0,Math.ceil(l/12)).map(t=>t.id):[];D.up.seat=2;D.runs=0;rested=0;
 $('tale').className='off';$('top').style.visibility='';$('hail').classList.remove('on');hailT=0;slow=shake=0;panel='';fresh(l);go()};
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true,
 back:()=>{if(mode==='run')held=true},
 rest:()=>panel?100:0,
 tell:told,
 show:{
  start(){kept=D;D=blank();D.mute=kept.mute;tour=kept.runs?1+Math.random()*(TOUR.length-1)|0:0;tourRun()},
  step(){if(mode==='run'&&!panel){held=false;idle=0;R.tx+=clamp(steer(R)-R.tx,-.7,.7)}
   // they roll on over the line for a moment, then the next aisle
   else if(mode!=='end'||panel||++rested>(R.over==='home'?17:9))tourRun()},
  // somebody new rolls on from here with no stickers and nothing in the way for two seconds. Anybody else is back where they were
  end(){const here=at===0&&mode==='run'&&R.n>5&&!(R.end-R.z<45);D=kept;kept=null;slow=0;P0=null;
   if(!D.runs&&!D.lv){if(here){R.coins=0;R.found=0;for(const o of R.T)if(o.t==='foe'&&!o.gone&&o.z>R.z-2&&o.z<R.z+18){o.gone=1;R.ev.push({k:'pop',x:o.x,z:o.z,w:o.w,kind:o.k})}held=false;hud()}else{fresh(0);go()}return}
   fresh(D.at==='take'?'take':Math.min(D.lv,LV.length-1));if(D.lv>=LV.length&&!D.end)finale()}
 }
});

})();
