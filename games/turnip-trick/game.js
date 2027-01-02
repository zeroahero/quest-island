/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
{
"use strict";
/* SIM: every rule and tuning number lives in this block. No drawing and no DOM, so it can run alone. */
/* Map key: # wall, o low furniture (see over it), g glass, b hiding bush, ~ ice, 1 and 2 timed doors, t lamp post, A to C linked mirrors, anything else is floor. */
const MAPS=[
{id:'hall',name:'Bramble Hall',lv:1,blurb:'Rooms, doorways and bushes in pots.',feat:'',g:`
####################
#......#....#......#
#.oo...#.bb.#...oo.#
#.oo........#...oo.#
#......#...........#
#b.....#....#.....b#
###.######.#####.###
#..................#
#..................#
#...####....####...#
#...#b........b#...#
#...#..........#...#
#.......oooo.......#
#.......oooo.......#
#...#..........#...#
#...#b........b#...#
#...####....####...#
#..................#
#..................#
###.#####.######.###
#......#....#......#
#.ooo..#....#..b...#
#...........#..b...#
#......#...........#
#b....b#.oo.#...oo.#
####################`},
{id:'maze',name:'Hedge Maze',lv:2,blurb:'Long, narrow lanes. You see far, but only straight ahead.',feat:'',g:`
####################
#........bb........#
#.####.######.####.#
#.#..............#.#
#.#.###.####.###.#.#
#...#b........b#...#
#.#.#.###..###.#.#.#
#.#...#......#...#.#
#.###.#.b..b.#.###.#
#.....#......#.....#
#.###.###..###.###.#
#.#b............b#.#
#.#.##...oo...##.#.#
#...##...oo...##...#
#.#b............b#.#
#.###.###..###.###.#
#.....#......#.....#
#.###.#.b..b.#.###.#
#.#...#......#...#.#
#.#.#.###..###.#.#.#
#...#b........b#...#
#.#.###.####.###.#.#
#.#..............#.#
#.####.######.####.#
#........bb........#
####################`},
{id:'pond',name:'Frost Pond',lv:4,blurb:'Slippery ice. The snow keeps everyone’s footprints.',feat:'snow',g:`
####################
#..b............b..#
#....####..####....#
#....#........#....#
#.b.......oo.....b.#
#....#........#....#
#....###.##.###....#
#..................#
#...~~~~~~~~~~~~...#
#..~~~~~~~~~~~~~~..#
#b.~~~~##~~~~~~~~.b#
#..~~~~##~~~~~~~~..#
#..~~~~~~~~~~##~~..#
#..~~~~~~~~~~##~~..#
#..~~~~##~~~~~~~~..#
#b.~~~~##~~~~~~~~.b#
#..~~~~~~~~~~~~~~..#
#...~~~~~~~~~~~~...#
#..................#
#.####........####.#
#.#..#...bb...#..#.#
#.#......bb......#.#
#.#..#........#..#.#
#.####..o..o..####.#
#b................b#
####################`},
{id:'market',name:'Lantern Market',lv:6,blurb:'Lanterns go out in turns. Nobody sees far in the dark.',feat:'lamps',g:`
####################
#..................#
#.ooo..ooo..###.b..#
#....t......#......#
#...........#..t...#
#.###..b..........o#
#...#.....###..b..o#
#...#..t....#.....o#
#b.........t#......#
#######.....#..#####
#......b...........#
#..ooo......ooo..b.#
#....t.......t.....#
#..ooo......ooo....#
#..............b...#
#####..#.......#####
#......#t..........#
#o.....#......t.#b.#
#o..b..###......#..#
#o...........b..##.#
#...t..#...........#
#......#......t....#
#..b...###..ooo..o.#
#...............bo.#
#..................#
####################`},
{id:'glass',name:'The Glasshouse',lv:8,blurb:'Glass walls: you can see through them, but not walk.',feat:'',g:`
####################
#bb..............bb#
#b................b#
#..ggggg....ggggg..#
#..g...g....g...g..#
#..g...............#
#..g...g.bb.g...g..#
#..gg.gg....gg.gg..#
#..................#
#b......gggg......b#
####....g..g....####
#b......g..g......b#
#...b..........b...#
#...b..........b...#
#b......g..g......b#
####....g..g....####
#b......gggg......b#
#..................#
#..gg.gg....gg.gg..#
#..g...g.bb.g...g..#
#...............g..#
#..g...g....g...g..#
#..ggggg....ggggg..#
#b................b#
#bb..............bb#
####################`},
{id:'train',name:'Night Train',lv:11,blurb:'Long and thin. In the tunnels, everything goes dark.',feat:'tunnel',g:`
#############
#bo.......ob#
#...........#
#.oo.....oo.#
#.oo.....oo.#
#...........#
#b.........b#
####.###.####
#...........#
#.###.b.###.#
#.#.......#.#
#.....o.....#
#.#.......#.#
#.###.b.###.#
#...........#
####.###.####
#b.........b#
#..oo...oo..#
#...........#
#..oo...oo..#
#b.........b#
####.###.####
#...........#
#.###.b.###.#
#.#.......#.#
#.....o.....#
#.#.......#.#
#.###.b.###.#
#...........#
####.###.####
#b.........b#
#...........#
#.oo.....oo.#
#.oo.....oo.#
#bo.......ob#
#############`},
{id:'theatre',name:'Clockwork Theatre',lv:14,blurb:'Red and blue doors take turns opening.',feat:'doors',g:`
####################
#bb......oo......bb#
#..................#
#..oooo......oooo..#
#..................#
#..b............b..#
###1####1##2####2###
#......#....#......#
#......2....1......#
#..oo..#.bb.#..oo..#
#..oo..#....#..oo..#
#......1....2......#
#b.....#....#.....b#
####2###1##2###1####
#b.....#....#.....b#
#......1....2......#
#..oo..#....#..oo..#
#..oo..#.bb.#..oo..#
#......2....1......#
#......#....#......#
###2####2##1####1###
#..b............b..#
#..................#
#...ooo..oo..ooo...#
#bb..............bb#
####################`},
{id:'mirror',name:'Mirror House',lv:17,blurb:'Step into a mirror and walk out of its twin.',feat:'mirrors',g:`
####################
#A....#......#....B#
#.....#..bb..#.....#
#..b..........b....#
#.....#......#.....#
###.######.#####.###
#..................#
#..oo..........oo..#
#......##..##......#
#b.....#....#.....b#
#...#..#.C..#..#...#
#...#..........#...#
#...####....####...#
#...####....####...#
#...#..........#...#
#...#..#..C.#..#...#
#b.....#....#.....b#
#......##..##......#
#..oo..........oo..#
#..................#
###.#####.######.###
#.....#......#.....#
#....b..........b..#
#.....#..bb..#.....#
#B....#......#....A#
####################`},
{id:'ball',name:'The Midnight Ball',lv:99,blurb:'The last party of the season.',feat:'final',g:`
####################
#bb......bb......bb#
#..................#
#...#..........#...#
#...#..oo..oo..#...#
#..................#
#.........b........#
#..##..........##..#
#..#............#..#
#b.#...######...#.b#
#......#bbbb#......#
#..................#
#...oo........oo...#
#...oo........oo...#
#..................#
#......#bbbb#......#
#b.#...######...#.b#
#..#............#..#
#..##..........##..#
#........b.........#
#..................#
#...#..oo..oo..#...#
#...#..........#...#
#..................#
#bb......bb......bb#
####################`}];
for(const m of MAPS){m.rows=m.g.trim().split('\n');m.w=m.rows[0].length;m.h=m.rows.length;m.nav={};m.floor=[];m.bush=[];m.lamps=[];m.link={};const seen={};
  m.t=m.rows.join('');
  for(let i=0;i<m.t.length;i++){const c=m.t[i];if(c==='.'||c==='~')m.floor.push(i);if(c==='b')m.bush.push(i);if(c==='t')m.lamps.push(i);if(c>='A'&&c<='C'){if(seen[c]!=null){m.link[i]=seen[c];m.link[seen[c]]=i}seen[c]=i}}}

const T={tile:40,r:12,run:134,walk:86,accel:13,ice:2.6,view:240,aiView:225,reach:50,grace:8,cool:6.5,burst:1.1,dust:9,dustSee:125,aiDust:85,hideSee:44,darkSee:88,
  dur:80,quota:5,crowd:8,hear:290,range:215,bubble:340,bubbleR:13,wind:.7,raise:.5,reload:4.5,trap:3.2,pointCool:5,pointRange:230,buttons:16,maxButtons:40,glintEvery:5.5,glintLen:1,door:10,lamp:9,lampR:135,tunnel:19,tunnelLen:4.5,wiggle:1.1,idle:9,
  /* Balance between the roles: how shy the computer trickster is of you as a guest, how much dust it carries and how well it dodges when you are the warden, and how dust answers a clean or a seen trick when you are the trickster. */
  shy:1,wardenDust:.5,wardenDodge:.6,cleanDust:.6,seenDust:1.35,spookR:190,spook:.5,wardenRash:.15,wardenCalm:.9,guestRash:1,wardenShy:2.4,wardenRaise:.7,witness:.12,trickAlert:.03,ballDodge:[.3,.4,.6],ballDust:.8,ballShy:[1.2,1.4,2.1],ballRaise:1.9,ballCool:[1.3,1.1,.95]};
/* Small corrections for maps whose layout favours one role. */
const EVEN={mirror:{shy:.7,trickDust:1.25},theatre:{wardenDust:.55}},even=(s,k,d)=>EVEN[s.map.id]?.[k]??d;
const TWISTS=[
{id:'rain',lv:3,name:'Button rain',text:'Twice as many buttons on the floor.'},
{id:'sticky',lv:3,name:'Sticky dust',text:'Purple dust stays on for twice as long.'},
{id:'fog',lv:5,name:'Thick fog',text:'Nobody can see very far.'},
{id:'short',lv:6,name:'Short fuse',text:'A quick round, with fewer turnips needed.'},
{id:'slow',lv:8,name:'Slow seeds',text:'Tricks sprout three seconds late, so ticks are off.'},
{id:'two',lv:9,name:'Two horns',text:'There are two wardens tonight.'},
{id:'moon',lv:10,name:'Full moon',text:'Everybody runs faster.'},
{id:'masks',lv:12,name:'Masquerade',text:'Everyone looks the same until you get close.'},
{id:'lost',lv:13,name:'Lost horn',text:'No warden. The horn is lying somewhere on the map.'},
{id:'big',lv:15,name:'Big party',text:'Ten guests, and more turnips to grow.'}];
const KNACKS=[
{id:'none',lv:1,name:'No knack',text:'Just you. No strengths, no weaknesses.'},
{id:'owl',lv:5,name:'Night owl',text:'See 18% further, but move 5% slower.'},
{id:'feet',lv:7,name:'Quick feet',text:'Move 7% faster, but see 15% less.'},
{id:'pockets',lv:9,name:'Deep pockets',text:'Buttons are worth half as much again, but you move 5% slower.'},
{id:'nose',lv:11,name:'Keen nose',text:'Spot dust from twice as far, but see 10% less overall.'},
{id:'voice',lv:13,name:'Big voice',text:'Your first pointing counts for more, later ones for less.'}];
const FAMED=[
{id:'velvet',name:'Velvet Nib',lv:4,text:'Shakes dust off in half the time.',dust:.5},
{id:'hurry',name:'Hasty Jack',lv:6,text:'Ready to trick again very quickly.',cool:.72},
{id:'smudge',name:'Old Smudge',lv:8,text:'Leaves dust on an innocent bystander too.',smudge:1},
{id:'hop',name:'Madam Hopscotch',lv:10,text:'Vanishes after a trick and pops up elsewhere.',hop:1},
{id:'silver',name:'Silver Tongue',lv:12,text:'Very good at blaming other people.',liar:1},
{id:'patient',name:'The Patient One',lv:15,text:'Almost never strikes when anyone can see.',careful:1}];
const FOLK=[
{n:'Pim',sp:'mouse',c:'#e8a13c',brave:.2,nosy:.4,social:.8,timid:.8,sharp:.7,chat:.5},
{n:'Barlo',sp:'badger',c:'#4f7fd9',brave:.9,nosy:.5,social:.5,timid:.1,sharp:.5,chat:.7},
{n:'Fenna',sp:'fox',c:'#2fa36b',brave:.6,nosy:.9,social:.4,timid:.2,sharp:.9,chat:.6},
{n:'Ottie',sp:'otter',c:'#e0607e',brave:.5,nosy:.5,social:.95,timid:.3,sharp:.5,chat:.9},
{n:'Mosk',sp:'mole',c:'#8a6fd1',brave:.4,nosy:.2,social:.3,timid:.6,sharp:.25,chat:.3},
{n:'Quill',sp:'hedgehog',c:'#c9762f',brave:.3,nosy:.6,social:.4,timid:.7,sharp:.85,chat:.4},
{n:'Juno',sp:'hare',c:'#38a9b8',brave:.5,nosy:.4,social:.6,timid:.6,sharp:.6,chat:.6},
{n:'Croke',sp:'frog',c:'#d4b02c',brave:.6,nosy:.7,social:.7,timid:.2,sharp:.4,chat:1},
{n:'Tibbs',sp:'cat',c:'#d65a3a',brave:.5,nosy:.6,social:.15,timid:.4,sharp:.8,chat:.3},
{n:'Wren',sp:'owl',c:'#6d8a3a',brave:.4,nosy:.7,social:.4,timid:.4,sharp:1,chat:.5},
{n:'Dilly',sp:'duck',c:'#f07fb0',brave:.7,nosy:.3,social:.9,timid:.2,sharp:.35,chat:.8},
{n:'Bram',sp:'bear',c:'#3f8f7a',brave:.95,nosy:.3,social:.6,timid:.15,sharp:.45,chat:.4}];
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const at=(m,cx,cy)=>cx<0||cy<0||cx>=m.w||cy>=m.h?'#':m.t[cy*m.w+cx];
const shutDoor=(s,c)=>(c==='1'&&s.phase===0)||(c==='2'&&s.phase===1);
const solidC=(s,c)=>c==='#'||c==='o'||c==='g'||c==='t'||shutDoor(s,c);
const opaqueC=(s,c)=>c==='#'||shutDoor(s,c);
const cx=(m,i)=>(i%m.w+.5)*T.tile,cy=(m,i)=>((i/m.w|0)+.5)*T.tile,cellOf=(m,x,y)=>clamp(y/T.tile|0,0,m.h-1)*m.w+clamp(x/T.tile|0,0,m.w-1);
/* Walk a line through the grid. Returns the distance to the first blocking tile, or the full distance. */
function ray(s,x0,y0,dx,dy,max,block){const K=T.tile,m=s.map;let ix=Math.floor(x0/K),iy=Math.floor(y0/K);const sx=dx>0?1:-1,sy=dy>0?1:-1,ax=dx?Math.abs(K/dx):1e9,ay=dy?Math.abs(K/dy):1e9;
  let tx=dx?((dx>0?(ix+1)*K-x0:x0-ix*K)/Math.abs(dx)):1e9,ty=dy?((dy>0?(iy+1)*K-y0:y0-iy*K)/Math.abs(dy)):1e9,t=0;
  for(let n=0;n<60;n++){if(tx<ty){t=tx;tx+=ax;ix+=sx}else{t=ty;ty+=ay;iy+=sy}if(t>=max)return max;if(block(s,at(m,ix,iy)))return t}return max}
function clearLine(s,x0,y0,x1,y1,block){const d=hyp(x1-x0,y1-y0);if(d<1)return true;return ray(s,x0,y0,(x1-x0)/d,(y1-y0)/d,d,block)>=d}
function walkLine(s,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0);if(d<1)return true;const nx=-(y1-y0)/d*11,ny=(x1-x0)/d*11;return clearLine(s,x0+nx,y0+ny,x1+nx,y1+ny,solidC)&&clearLine(s,x0-nx,y0-ny,x1-nx,y1-ny,solidC)}
/* Distance field to one cell, remembered per map and door phase. */
function nav(s,cell){const m=s.map,key=(m.feat==='doors'?s.phase:0)*10000+cell;let f=m.nav[key];if(f)return f;f=new Int16Array(m.t.length).fill(-1);const q=[cell];f[cell]=0;
  for(let h=0;h<q.length;h++){const c=q[h],d=f[c]+1;for(const o of[1,-1,m.w,-m.w]){const n=c+o;if(f[n]<0&&!solidC(s,m.t[n])){f[n]=d;q.push(n)}}const l=m.link[c];if(l!=null&&f[l]<0){f[l]=d;q.push(l)}}
  return m.nav[key]=f}
function steer(s,c,tx,ty){const m=s.map;let me=cellOf(m,c.x,c.y);const goal=cellOf(m,tx,ty),d=hyp(tx-c.x,ty-c.y);
  if(d<4)return[0,0];if(walkLine(s,c.x,c.y,tx,ty))return[(tx-c.x)/d,(ty-c.y)/d];
  const f=nav(s,goal);if(f[me]<0){let b=-1;for(const o of[1,-1,m.w,-m.w,m.w+1,m.w-1,-m.w+1,-m.w-1])if(f[me+o]>=0&&(b<0||f[me+o]<f[b]))b=me+o;if(b<0)return[0,0];const q=hyp(cx(m,b)-c.x,cy(m,b)-c.y)||1;return[(cx(m,b)-c.x)/q,(cy(m,b)-c.y)/q]}
  let cur=me,best=me;for(let n=0;n<7&&f[cur]>0;n++){let nx=cur;for(const o of[1,-1,m.w,-m.w])if(f[cur+o]>=0&&f[cur+o]<f[nx])nx=cur+o;const l=m.link[cur];if(l!=null&&f[l]>=0&&f[l]<f[nx]){best=cur;break}if(nx===cur)break;cur=nx;if(n<1||walkLine(s,c.x,c.y,cx(m,cur),cy(m,cur)))best=cur;else break}
  const X=cx(m,best),Y=cy(m,best),q=hyp(X-c.x,Y-c.y)||1;return[(X-c.x)/q,(Y-c.y)/q]}
const pathLen=(s,a,x,y)=>{const f=nav(s,cellOf(s.map,x,y))[cellOf(s.map,a.x,a.y)];return f<0?9999:f*T.tile};
function spot(s){const m=s.map;return m.floor[s.rnd()*m.floor.length|0]}
/* Start a round. o: map, role, twist, skill 0 to 1, knack, famed, seed, final, first */
const role0of=o=>o.role||'guest';
/* o.easy marks the first three rounds: the computer trickster leaves you alone and needs more turnips. o.find is a surprise that turns up on the floor. */
function fresh(o){const s={o,map:MAPS.find(m=>m.id===o.map)||MAPS[0],rnd:rng(o.seed||Math.random()*1e9|0),t:0,phase:0,twist:o.twist||'',skill:clamp(o.skill??.5,0,1.3),knack:o.knack||'none',famed:FAMED.find(f=>f.id===o.famed)||null,final:!!o.final,act:1,
    chars:[],buttons:[],turnips:[],horns:[],shots:[],prints:[],sprouts:[],ev:[],over:null,find:null,findAt:o.find?12+Math.random()*18:1e9,poofs:0,down:0,hornSeen:false,streak:0,streakT:0,lampOff:[],dark:0,vis:[],visT:0,hints:0,hold:!!o.first,idle:0,
    st:{buttons:0,tricks:0,clean:0,right:0,wrong:0,hits:0,shots:0,hero:0,close:0,hid:0,ticks:0,red:0,hint:0,warden:0,out:0,combo:0,ghost:0}};
  const n=s.final?10:s.twist==='big'?10:T.crowd;s.dur=s.final?170:s.twist==='short'?55:s.twist==='big'?90:T.dur;s.quota=s.final?8:s.twist==='short'?4:s.twist==='big'?6:T.quota;if(o.easy){if(role0of(o)==='trick'){s.quota=3;s.dur=75}else s.quota=6}s.view=T.view*(s.twist==='fog'?.66:1);
  s.fast=s.twist==='moon'?1.18:1;
  const pool=FOLK.map((f,i)=>i);for(let i=pool.length-1;i>0;i--){const j=s.rnd()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]]}
  const near=[];for(let i=0;i<n;i++){let b=0,bd=-1;for(let k=0;k<12;k++){const c=spot(s);let d=1e9;for(const q of near)d=Math.min(d,hyp(cx(s.map,c)-cx(s.map,q),cy(s.map,c)-cy(s.map,q)));if(d>bd){bd=d;b=c}}near.push(b)}
  for(let i=0;i<n;i++){const f=i?FOLK[pool[i-1]]:null;s.chars.push({i,f,p:f||{brave:.5,nosy:.5,social:.5,timid:.5,sharp:1,chat:0},name:f?f.n:'You',role:'guest',horn:false,alive:true,out:false,x:cx(s.map,near[i]),y:cy(s.map,near[i]),vx:0,vy:0,fx:0,fy:1,dust:0,cool:0,burst:0,load:0,wind:0,raise:0,vic:-1,aim:-1,trap:0,ban:false,cred:1,named:[],pointT:0,bush:false,warp:0,ix:0,iy:0,g:null,think:s.rnd()*.3,sayT:s.rnd()*4,fear:0,off:s.rnd()*5,sus:new Array(n).fill(.12),at:[],src:[],knows:{},heat:0,wait:0,note:{clear:0,dust:0,red:0},dustSeen:0,stuck:0,wig:0})}
  const you=s.chars[0];let rest=s.chars.slice(1).map(c=>c.i);const pick=()=>rest.splice(s.rnd()*rest.length|0,1)[0];
  const role=s.final?'warden':s.twist==='lost'&&o.role==='warden'?'guest':(o.role||'guest');s.role0=role;
  if(role==='trick')s.tk=0;else s.tk=pick();s.chars[s.tk].role='trick';
  if(s.twist!=='lost'){if(role==='warden')give(you);else give(s.chars[pick()]);if(s.twist==='two')give(s.chars[pick()])}
  else{const c=spot(s);s.horns.push({x:cx(s.map,c),y:cy(s.map,c)});s.hornSeen=true}
  if(role==='trick'&&o.grudge)for(const c of s.chars)c.sus[0]=.2;
  if(s.map.feat==='lamps')s.lampOff=s.map.lamps.map((_,i)=>i%3===0);
  const nb=s.twist==='rain'?T.buttons*2:T.buttons;for(let i=0;i<nb;i++)addButton(s);
  if(o.first){/* First round: a little trail of buttons right beside you. */let k=0;for(const c of s.map.floor.slice().sort((a,b)=>hyp(cx(s.map,a)-you.x,cy(s.map,a)-you.y)-hyp(cx(s.map,b)-you.x,cy(s.map,b)-you.y)))if(c!==cellOf(s.map,you.x,you.y)&&k<6){s.buttons[k++]={x:cx(s.map,c),y:cy(s.map,c),t:0}}}
  s.chars[s.tk].cool=T.grace;look(s);return s}
function give(c){c.role='warden';c.horn=true}
function addButton(s){for(let k=0;k<20;k++){const c=spot(s),x=cx(s.map,c)+(s.rnd()-.5)*14,y=cy(s.map,c)+(s.rnd()-.5)*14;if(s.buttons.every(b=>hyp(b.x-x,b.y-y)>50)){s.buttons.push({x,y,t:s.t});return}}}
const viewOf=(s,c)=>{let v=c.i?(c.role==='trick'?T.view+12:T.aiView)*(s.view/T.view):s.view;if(!c.i){const k=s.knack;v*=k==='owl'?1.18:k==='feet'?.85:k==='nose'?.9:1}return v*(s.dark>0?.42:1)};
const speedOf=(s,c)=>{let v=T.run*s.fast;if(!c.i){const k=s.knack;v*=k==='owl'||k==='pockets'?.95:k==='feet'?1.07:1}if(c.burst>0)v*=1.22;if(c.out)v*=.82;return v};
function inDark(s,x,y){if(s.map.feat!=='lamps')return false;for(let i=0;i<s.map.lamps.length;i++)if(!s.lampOff[i]&&hyp(cx(s.map,s.map.lamps[i])-x,cy(s.map,s.map.lamps[i])-y)<T.lampR)return false;return true}
/* Can a see the point or person b? Computer characters only see behind themselves at short range. */
function sees(s,a,b){const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d>viewOf(s,a))return false;if(b.bush&&d>T.hideSee)return false;if(b.dim&&d>T.darkSee)return false;if(a.i&&a.role!=='trick'&&d>70&&(dx*a.fx+dy*a.fy)/d<0)return false;return clearLine(s,a.x,a.y,b.x,b.y,opaqueC)}
function look(s){const you=s.chars[0];for(const c of s.chars){c.dim=inDark(s,c.x,c.y);c.bush=!c.out&&at(s.map,c.x/T.tile|0,c.y/T.tile|0)==='b'}for(const c of s.chars)s.vis[c.i]=c.i===0||(!c.out&&sees(s,you,c))}
/* In a masquerade you only know who somebody is from close up. */
const named=(s,c)=>s.twist!=='masks'||hyp(c.x-s.chars[0].x,c.y-s.chars[0].y)<115;
const living=s=>s.chars.filter(c=>!c.out);
function say(s,c,k,j,force){if(!c.i||c.out||(!force&&c.sayT>0))return;c.sayT=3.2+s.rnd()*3;s.ev.push({k:'say',i:c.i,w:k,j:j??-1})}
/* Someone says a name out loud. Those who hear it believe it more or less, depending on who is talking. */
function claim(s,c,j,w){const cr=c.cred*w;for(const o of s.chars)if(o.i&&o!==c&&!o.out&&o.i!==j&&hyp(o.x-c.x,o.y-c.y)<T.hear){const trust=clamp(1.15-o.sus[c.i],.1,1);if(o.role==='trick')continue;{const cap=c.i?.6:.86;if(o.sus[j]<cap){o.sus[j]=Math.min(cap,o.sus[j]+cr*trust*(1.1-o.p.sharp*.35));if(o.sus[j]>.6)o.src[j]=c.i?'told':'you'}};o.at[j]=o.at[j]||{x:s.chars[j].x,y:s.chars[j].y,t:s.t}}
  if(j===s.tk)s.chars[j].heat+=cr*.5;if(!c.named.includes(j)){c.named.push(j);c.cred*=c.i?.6:.62}}
function point(s,c,j){if(c.pointT>0||c.out||s.t<1)return false;const first=c.named.length===0;c.pointT=T.pointCool;let w=.5;if(!c.i&&s.knack==='voice')w=first?.78:.35;claim(s,c,j,w);const o=s.chars[j];
  if(!c.i){s.last=j;s.ev.push({k:'point',j});if(o.i&&!o.out)say(s,o,'deny',0,true);for(const q of s.chars)if(q.i&&q.i!==j&&!q.out&&hyp(q.x-c.x,q.y-c.y)<T.hear&&s.rnd()<.35){say(s,q,q.sus[j]>.55?'agree':'doubt',j,true);break}}return true}
function sprout(s,v,k){v.out=true;v.trap=0;v.wind=0;s.down++;v.outBy=k;s.turnips.push({x:v.x,y:v.y,i:v.i,t:s.t});poof(s,v.x,v.y,v);
  if(v.horn){v.horn=false;v.role='guest';s.horns.push({x:v.x,y:v.y});s.hornSeen=true;s.ev.push({k:'hornDrop',x:v.x,y:v.y})}
  if(v.i===0)s.st.out=s.t;if(s.down>=s.quota)finish(s,'harvest')}
function poof(s,x,y,v){s.poofs++;s.lastPoof={x,y,t:s.t};look(s);const tk=s.chars[s.tk],slow=s.twist==='slow',saw=s.vis[s.tk]&&s.tk!==0;
  s.ev.push({k:'poof',x,y,v:v?v.i:-1,seen:hyp(x-s.chars[0].x,y-s.chars[0].y)<s.view});
  if(!slow&&(!s.chars[0].out||(v&&v.i===0)))for(const c of s.chars)if(c.i&&!c.out){if(c.i===s.tk){if(saw&&s.tk!==0){if(!c.note.red){s.st.red++;s.ev.push({k:'red',j:c.i})}c.note.red=1}}else if(s.vis[c.i]&&!c.note.clear&&s.tk!==0&&named(s,c)){c.note.clear=1;s.st.ticks++;s.ev.push({k:'tick',j:c.i})}}
  for(const c of s.chars){if(!c.i||c.out||c.role==='trick')continue;c.fear=Math.min(1,c.fear+.14+c.p.timid*.12);
    const sv=v&&sees(s,c,{x,y}),st=sees(s,c,tk);
    if(!slow)for(const o of s.chars)if(o!==c&&!o.out&&o!==tk){if(sees(s,c,o))o.i!==s.tk&&(c.sus[o.i]*=.35);else c.sus[o.i]=Math.min(.6,c.sus[o.i]+.05)}
    if(!slow){if(st){const d=hyp(tk.x-c.x,tk.y-c.y),sure=.2+(s.tk?0:T.witness)+c.p.sharp*.4+s.skill*.12-(d/T.aiView)*.3-(s.twist==='masks'&&d>115?.35:0);if(s.rnd()<sure){c.sus[s.tk]=.98;c.src[s.tk]='saw';c.at[s.tk]={x:tk.x,y:tk.y,t:s.t};say(s,c,'saw',s.tk,true);claim(s,c,s.tk,.55);c.think=.35}
        else{/* Saw something, but not clearly. Might blame whoever else was close. */let b=null,bd=130;for(const o of s.chars)if(o!==c&&o!==tk&&!o.out){const q=hyp(o.x-x,o.y-y);if(q<bd&&sees(s,c,o)&&(o.i||!o.horn)){bd=q;b=o}}if(b&&s.rnd()<.55){c.sus[b.i]=Math.max(c.sus[b.i],.62);c.src[b.i]='think';say(s,c,'think',b.i,true);claim(s,c,b.i,.2)}else c.sus[s.tk]=Math.max(c.sus[s.tk],.5)}}
      else c.sus[s.tk]=Math.min(.6,c.sus[s.tk]+.06)}
    if(sv){c.fear=Math.min(1,c.fear+.25);c.think=Math.min(c.think,.3);c.g=null}else if(s.rnd()<c.p.nosy*(1-c.fear*.5)*.6){c.g={k:'peek',x,y,t:s.t+7,run:1}}else if(s.rnd()<.4){c.g=null}
    if(s.rnd()<.25*c.p.chat)say(s,c,'poof')}}
function canTrick(s,c){return c.role==='trick'&&!c.out&&c.cool<=0&&c.trap<=0}
/* Who would notice the trickster acting right now? */
function watchers(s,c,v){let n=0;for(const o of s.chars)if(o!==c&&o!==v&&!o.out&&o.trap<=0&&(sees(s,o,c)||sees(s,o,v)))n++;return n}
function trick(s,c,v){if(!canTrick(s,c)||!v||v.out||v.trap>0||hyp(v.x-c.x,v.y-c.y)>T.reach+8||!clearLine(s,c.x,c.y,v.x,v.y,opaqueC))return false;
  const f=c.i?s.famed:null,w=watchers(s,c,v);let cool=T.cool*(c.i?1.7-.5*Math.min(1,s.skill):1)*(f&&f.cool||1);if(s.final)cool*=T.ballCool[s.act-1];c.cool=cool;c.burst=T.burst;c.dust=T.dust*(s.twist==='sticky'?2:1)*(f&&f.dust||1)*(c.i&&s.role0==='warden'?(s.o.easy?1.2:s.final?T.ballDust:T.wardenDust)*even(s,'wardenDust',1):1)*(c.i?1:w?T.seenDust:T.cleanDust)*(c.i?1:even(s,'trickDust',1));c.dustT=0;c.afterT=1.2;
  s.st.tricks+=c.i?0:1;if(!c.i){if(!w){s.st.clean++;s.streakC=(s.streakC||0)+1}else s.streakC=0;s.ev.push({k:'trick',clean:!w,n:s.streakC,x:v.x,y:v.y})}
  if(f&&f.smudge){let b=null,bd=200;for(const o of living(s))if(o!==c&&o!==v){const d=hyp(o.x-c.x,o.y-c.y);if(d<bd){bd=d;b=o}}if(b)b.dust=T.dust*.8}
  if(s.twist==='slow'){s.sprouts.push({v:v.i,t:3,k:c.i});if(!c.i)s.ev.push({k:'plant',x:v.x,y:v.y})}else sprout(s,v,c.i);
  if(f&&f.hop&&!s.over){let b=null,bd=0;for(let i=0;i<10;i++){const q=spot(s),d=hyp(cx(s.map,q)-c.x,cy(s.map,q)-c.y);if(d>bd){bd=d;b=q}}c.x=cx(s.map,b);c.y=cy(s.map,b);s.ev.push({k:'hop',x:c.x,y:c.y})}
  return true}
function fire(s,c,tx,ty){if(!c.horn||c.load>0||c.trap>0||c.out)return false;const d=hyp(tx-c.x,ty-c.y)||1;c.load=T.reload;c.fx=(tx-c.x)/d;c.fy=(ty-c.y)/d;s.shots.push({x:c.x+c.fx*10,y:c.y+c.fy*10,vx:c.fx*T.bubble,vy:c.fy*T.bubble,by:c.i,d:0});if(!c.i)s.st.shots++;s.ev.push({k:'fire',i:c.i,x:c.x,y:c.y});return true}
function hit(s,b,c){const by=s.chars[b.by];if(c.i===s.tk){s.catcher=b.by;if(b.by===0)s.st.hits++;if(s.final&&s.act<3){swapFace(s,c);return}c.trap=99;finish(s,'caught');return}
  c.trap=T.trap;c.vx=c.vy=0;s.ev.push({k:'oops',i:c.i,by:b.by});if(b.by===0)s.st.wrong++;if(s.final){by.load=T.reload*2;return}
  by.horn=false;by.ban=true;if(by.role==='warden')by.role='guest';s.horns.push({x:by.x,y:by.y+4});s.hornSeen=true;s.ev.push({k:'hornDrop',x:by.x,y:by.y});for(const o of s.chars)if(o.i)o.sus[c.i]*=.3}
/* Finale: the grand trickster jumps into somebody else's place. */
function swapFace(s,c){s.act++;s.ev.push({k:'unmask',i:c.i,act:s.act,x:c.x,y:c.y});const op=living(s).filter(o=>o.i&&o!==c),free=op.filter(o=>!o.horn),pool=free.length?free:op;const n=pool[s.rnd()*pool.length|0];/* The new trickster must never walk off with the only horn. */if(n.horn){n.horn=false;s.horns.push({x:n.x,y:n.y});s.hornSeen=true;s.ev.push({k:'hornDrop',x:n.x,y:n.y})}c.role='guest';c.dust=0;c.sus.fill(.12);c.g=null;n.role='trick';s.tk=n.i;n.cool=5;n.dust=0;n.g=null;n.heat=0;s.dur+=8;
  const sp=op.map(o=>({x:o.x,y:o.y}));for(const o of s.chars){o.note={clear:0,dust:0,red:0};o.dustSeen=0;if(o.i){o.sus.fill(.12);o.at=[];o.g=null}}
  for(const o of[...op,c]){if(o.out)continue;const q=spot(s);o.x=cx(s.map,q);o.y=cy(s.map,q)}}
function finish(s,why){if(s.over)return;s.over=why;s.ev.push({k:'end',why})}
/* Player actions: one button does the right thing for your role. */
function target(s){const y=s.chars[0];if(s.over||y.out||y.trap>0)return -1;let b=-1,bs=1e9;const w=y.horn;for(const c of s.chars){if(!c.i||c.out||!s.vis[c.i])continue;const d=hyp(c.x-y.x,c.y-y.y);let q=d-((c.x-y.x)*y.fx+(c.y-y.y)*y.fy)/(d||1)*35;
    if(y.role==='trick'){if(d>T.reach+4||c.trap>0)continue}else{if(d>(w?T.range:T.pointRange))continue;q-=c.note.red*260+(c.note.dust?130:0);q+=c.note.clear*170}if(c.i===s.tgt)q-=18;if(q<bs){bs=q;b=c.i}}return b}
function act(s,j){const y=s.chars[0];if(s.over||y.out||y.trap>0||j<1)return false;const c=s.chars[j];if(!c||c.out)return false;if(y.role==='trick')return trick(s,y,c);if(!s.vis[j])return false;if(y.horn)return fire(s,y,c.x+c.vx*.12,c.y+c.vy*.12);return point(s,y,j)}

/* ---- Computer characters ---- */
function visTo(s,c){const v=[];for(const o of s.chars)if(o!==c&&!o.out&&sees(s,c,o)){v.push(o);c.at[o.i]={x:o.x,y:o.y,t:s.t}}return v}
function go(c,k,x,y,t,run,j){c.g={k,x,y,t,run:run?1:0,j:j??-1}}
function wander(s,c){const q=spot(s);go(c,'walk',cx(s.map,q),cy(s.map,q),s.t+9,0)}
function flee(s,c,from){let b=null,bs=-1e9;for(let i=0;i<9;i++){const q=spot(s),x=cx(s.map,q),y=cy(s.map,q),mine=pathLen(s,c,x,y),his=pathLen(s,from,x,y);const v=his-mine*.75+(mine<90?-120:0)-Math.max(0,mine-420)*.5+(clearLine(s,from.x,from.y,x,y,opaqueC)?-70:30);if(v>bs){bs=v;b=[x,y]}}go(c,'flee',b[0],b[1],s.t+1.6+s.rnd(),1,from.i)}
function guestThink(s,c,v){const p=c.p;let th=null,bs=0;for(const o of v){const d=hyp(o.x-c.x,o.y-c.y);
    if(o.dust>0&&d<T.aiDust){const add=(.015+.05*p.sharp)*(d<55?1.3:.45)*(.6+.5*s.skill);const was=c.sus[o.i];c.sus[o.i]=Math.min(.95,was+add);if(was<.6&&c.sus[o.i]>=.6)c.src[o.i]='dust',say(s,c,'dust',o.i,true)}
    if(c.sus[o.i]>.72&&d<230&&c.sus[o.i]/d>bs){bs=c.sus[o.i]/d;th=o}}
  for(const n of s.turnips)if(!c.knows[n.i]&&hyp(n.x-c.x,n.y-c.y)<190&&clearLine(s,c.x,c.y,n.x,n.y,opaqueC)){c.knows[n.i]=1;c.fear=Math.min(1,c.fear+.16);if(s.t-n.t<6)for(const o of v){const d=hyp(o.x-n.x,o.y-n.y);if(d<140&&s.t-n.t>.3)c.sus[o.i]=Math.max(c.sus[o.i],Math.min(.6,c.sus[o.i]+.16))}say(s,c,'turnip',n.i)}
  if(c.horn){wardenThink(s,c,v,th);return}
  if(!c.ban&&s.horns.length&&p.brave>.35&&!(th&&hyp(th.x-c.x,th.y-c.y)<120)){const h=s.horns[0],l=pathLen(s,c,h.x,h.y);if(l<220+p.brave*700&&(p.brave>.55||c.fear<.7)){if(!c.g||c.g.k!=='horn')say(s,c,'horn');go(c,'horn',h.x,h.y,s.t+5,1);return}}
  if(th){const d=hyp(th.x-c.x,th.y-c.y);if(c.pointT<=0&&s.rnd()<.35+.5*p.chat){c.pointT=T.pointCool*1.4;say(s,c,'accuse',th.i,true);claim(s,c,th.i,.32)}if(d<170){if(!c.g||c.g.k!=='flee'||s.t>c.g.t-.4)flee(s,c,th);return}}
  if(c.g&&s.t<c.g.t){if(c.g.k==='with'){const o=s.chars[c.g.j],a=c.at[c.g.j];if(o.out||!a||s.t-a.t>3||c.sus[o.i]>.6)c.g=null;else{c.g.x=a.x+c.ox;c.g.y=a.y+c.oy;c.g.run=hyp(a.x-c.x,a.y-c.y)>120;return}}else if(c.g.k==='rest')return;else if(hyp(c.g.x-c.x,c.g.y-c.y)>16)return;else if(c.g.k==='hide'){c.g.k='rest';c.g.t=s.t+4+s.rnd()*7;return}else if(c.g.k==='peek'){go(c,'rest',c.x,c.y,s.t+1+s.rnd());return}else c.g=null}else c.g=null;
  /* Alone with someone unproven while scared: drift away. */
  if(v.length===1&&c.fear>.35&&c.sus[v[0].i]>.24&&hyp(v[0].x-c.x,v[0].y-c.y)<100&&s.rnd()<p.timid+.1){flee(s,c,v[0]);c.g.run=c.fear>.6;return}
  const w=[];let b=null,bd=190;for(const q of s.buttons){const d=hyp(q.x-c.x,q.y-c.y);if(d<bd&&clearLine(s,c.x,c.y,q.x,q.y,opaqueC)){bd=d;b=q}}
  w.push(['walk',.9]);if(b)w.push(['button',1.5*(1-c.fear*.6)]);w.push(['rest',.45]);
  let fr=null,fs=-1;for(const o of s.chars)if(o!==c&&!o.out&&c.at[o.i]&&s.t-c.at[o.i].t<8&&c.sus[o.i]<.45){let q=1-c.sus[o.i]-hyp(c.at[o.i].x-c.x,c.at[o.i].y-c.y)/500;for(const z of s.chars)if(z!==o&&z!==c&&!z.out&&c.at[z.i]&&hyp(c.at[z.i].x-c.at[o.i].x,c.at[z.i].y-c.at[o.i].y)<90)q+=.25;if(q>fs){fs=q;fr=o}}
  if(fr)w.push(['with',(.25+p.social)*(.7+c.fear*1.8)]);w.push(['hide',p.timid*c.fear*1.7]);
  let sum=0;for(const q of w)sum+=q[1];let r=s.rnd()*sum,k='walk';for(const q of w){r-=q[1];if(r<=0){k=q[0];break}}
  if(k==='button')go(c,k,b.x,b.y,s.t+4,0);else if(k==='rest'){go(c,k,c.x,c.y,s.t+.8+s.rnd()*1.8);if(v.length&&s.rnd()<p.chat*.5)say(s,c,c.fear>.4?'worry':'chat',v[0].i)}
  else if(k==='with'){c.ox=(s.rnd()-.5)*76;c.oy=(s.rnd()-.5)*76;const a=c.at[fr.i];go(c,k,a.x+c.ox,a.y+c.oy,s.t+4+s.rnd()*5,0,fr.i);if(s.rnd()<.3)say(s,c,'group',fr.i)}
  else if(k==='hide'){let h=-1,hd=420;for(const q of s.map.bush){const d=pathLen(s,c,cx(s.map,q),cy(s.map,q));if(d<hd&&!s.chars.some(o=>o!==c&&!o.out&&cellOf(s.map,o.x,o.y)===q)){hd=d;h=q}}if(h<0)wander(s,c);else go(c,'hide',cx(s.map,h),cy(s.map,h),s.t+12,1)}
  else wander(s,c)}
function wardenThink(s,c,v,th){let top=null,ts=0;for(const o of v)if(c.sus[o.i]>ts){ts=c.sus[o.i];top=o}
  const need=.8+(s.tk?0:T.trickAlert)-.12*s.skill-(s.t>s.dur-15?.08:0)+(c.p.timid-.4)*.08;
  if(c.wind>0)return;
  if(top&&ts>need&&c.load<=0){const d=hyp(top.x-c.x,top.y-c.y);if(d<T.range*.7){c.wind=T.wind+(1-Math.min(1,s.skill))*.35;c.aim=top.i;c.g={k:'rest',x:c.x,y:c.y,t:s.t+.6,run:0};s.ev.push({k:'draw',i:c.i,j:top.i});say(s,c,'stop',top.i,true)}else go(c,'chase',top.x,top.y,s.t+2,1,top.i);return}
  if(top&&top.role==='trick'&&c.load>0&&ts>need&&hyp(top.x-c.x,top.y-c.y)<110){flee(s,c,top);return}
  let j=-1,js=.5;for(const o of s.chars)if(!o.out&&c.sus[o.i]>js&&c.at[o.i]){js=c.sus[o.i];j=o.i}
  if(j>=0){const a=c.at[j];if(s.t-a.t<9){if(hyp(a.x-c.x,a.y-c.y)>40){go(c,'tail',a.x,a.y,s.t+1.5,js>.65,j);return}delete c.at[j]}}
  if(c.g&&s.t<c.g.t&&hyp(c.g.x-c.x,c.g.y-c.y)>16)return;
  if(c.g&&c.g.k==='rest'&&s.t<c.g.t)return;
  if(s.lastPoof&&s.t-s.lastPoof.t<5&&c.peek!==s.lastPoof.t){c.peek=s.lastPoof.t;go(c,'peek',s.lastPoof.x,s.lastPoof.y,s.t+7,1);return}
  const r=s.rnd();if(r<.25)go(c,'rest',c.x,c.y,s.t+.7+s.rnd());else if(r<.6&&v.length){const o=v[s.rnd()*v.length|0];go(c,'walk',o.x+(s.rnd()-.5)*90,o.y+(s.rnd()-.5)*90,s.t+4)}else wander(s,c)}
function trickThink(s,c,v){const left=s.dur-s.t,need=s.quota-s.down,sk=Math.min(1,s.skill),press=clamp(need*(T.cool*1.4+4)/Math.max(6,left)-.8,0,1.2),fam=s.famed;
  for(const o of v)if(o.horn&&(o.shine||o.wind>0||o.load>0))c.knows['h'+o.i]=1;
  const shooter=v.find(o=>o.horn&&c.knows['h'+o.i]&&(o.wind>0||(o.load<=0&&(o.i?o.sus[c.i]>.7:c.heat>.6||c.note.red))));
  if(shooter&&s.rnd()<.35+.5*sk&&!(c.cool<=0&&hyp(shooter.x-c.x,shooter.y-c.y)<70)){if(!c.g||c.g.k!=='flee'||s.t>c.g.t-.5)flee(s,c,shooter);return}
  /* Caught in the act by a warden it can see: run for it. */
  if(s.role0==='warden'&&!s.final&&!s.o.easy&&c.note.red&&!s.chars[0].out&&v.includes(s.chars[0])&&hyp(s.chars[0].x-c.x,s.chars[0].y-c.y)<T.spookR&&s.rnd()<T.spook){if(!c.g||c.g.k!=='flee'||s.t>c.g.t-.5)flee(s,c,s.chars[0]);return}
  if(c.cool>0||c.trap>0){
    if(c.afterT>0&&c.afterT<9){c.afterT=0;let away=null,bs=-1;for(let i=0;i<8;i++){const q=spot(s),d=hyp(cx(s.map,q)-c.x,cy(s.map,q)-c.y),z=(d>130&&d<380?1:0)+s.rnd()*.4-(clearLine(s,c.x,c.y,cx(s.map,q),cy(s.map,q),opaqueC)?.4:0);if(z>bs){bs=z;away=q}}go(c,'slip',cx(s.map,away),cy(s.map,away),s.t+3,1);return}
    if(c.g&&c.g.k==='slip'&&s.t<c.g.t&&hyp(c.g.x-c.x,c.g.y-c.y)>18)return;
    if(v.length&&s.down&&c.sayT<=0&&s.rnd()<(fam&&fam.liar?.55:.14+.1*sk)){const o=s.chars.filter(q=>!q.out&&q!==c&&(q.i||!q.horn)&&!v.every(z=>z===q));const j=o[s.rnd()*o.length|0];if(j){say(s,c,'lie',j.i,true);claim(s,c,j.i,fam&&fam.liar?.4:.2)}}
    if(c.dust>1.5&&sk>.2){const near=v.find(o=>hyp(o.x-c.x,o.y-c.y)<150);if(near){if(!c.g||c.g.k!=='flee'||s.t>c.g.t-.5){flee(s,c,near);c.g.run=hyp(near.x-c.x,near.y-c.y)<100}return}if(c.g&&s.t<c.g.t&&hyp(c.g.x-c.x,c.g.y-c.y)>18)return;go(c,'rest',c.x,c.y,s.t+1);return}
    if(c.cool>3.5||c.g&&s.t<c.g.t){const f=c.fear;c.fear=.3;blend(s,c,v);c.fear=f;return}}
  /* Ready: pick somebody, preferring lone targets that nobody is watching. */
  let b=null,bs=-1e9;for(const o of v){if(o.trap>0)continue;const d=hyp(o.x-c.x,o.y-c.y);let w=0;for(const q of v)if(q!==o&&(sees(s,q,c)||sees(s,q,o)||hyp(q.x-o.x,q.y-o.y)<70))w++;if(s.rnd()>(s.role0==='warden'&&!s.final&&!s.o.easy?T.wardenCalm:.5+.5*sk))w=Math.max(0,w-1);
    let z=2.2-d/160-w*(1.7+.9*sk+(fam&&fam.careful?1.5:0))*(1-press*.75);if(o.horn&&c.knows['h'+o.i])z+=.8*sk;if(o.i===c.g?.j)z+=.35;if(!o.i&&o.horn)z-=s.final?T.ballShy[s.act-1]:T.wardenShy;if(!o.i&&s.role0==='guest')z-=T.shy+even(s,'shy',0);if(!o.i&&s.o.easy)z-=s.idle>T.idle?-1:s.o.first||s.t<45?9:1.5;if(o.sus[c.i]>.7&&o.i)z-=.5;if(z>bs){bs=z;b=o}}
  if(b&&(bs>.35-press*.5)){const d=hyp(b.x-c.x,b.y-c.y);if(d<T.reach){let w=0;for(const q of v)if(q!==b&&(sees(s,q,c)||sees(s,q,b)))w++;if(w<=Math.floor(press*2.2)||s.rnd()<(.08*(1-sk)+press*.12)*(s.final||s.o.easy?1:s.role0==='warden'?T.wardenRash:T.guestRash)){c.calm=false;c.raise=(T.raise-.12*Math.min(1,sk))*(!b.i?(s.final?T.ballRaise:b.horn?T.wardenRaise:1):1);c.vic=b.i;c.g=null;s.ev.push({k:'raise',i:c.i,j:b.i});return}}
    go(c,'stalk',b.x,b.y,s.t+.6,d<150||press>.5,b.i);return}
  if(c.g&&s.t<c.g.t&&hyp(c.g.x-c.x,c.g.y-c.y)>18&&c.g.k!=='stalk')return;
  /* Nobody suitable in sight: head for where someone was last seen, or roam. */
  let m=null,ms=-1;for(const o of s.chars)if(o!==c&&!o.out&&c.at[o.i]&&!v.includes(o)&&s.t-c.at[o.i].t<14){const z=s.rnd()+1/(1+(s.t-c.at[o.i].t));if(z>ms){ms=z;m=o}}
  if(m&&s.rnd()<.6){const a=c.at[m.i];delete c.at[m.i];go(c,'walk',a.x,a.y,s.t+5,press>.3)}else{const q=spot(s);go(c,'walk',cx(s.map,q),cy(s.map,q),s.t+7,press>.4)}}
function blend(s,c,v){const sus=c.sus.slice();for(const o of s.chars)c.sus[o.i]=.1;const h=c.horn,ban=c.ban;c.ban=true;guestThink(s,c,v.filter(o=>!(o.dust>0)));c.ban=ban;c.sus=sus}
function brain(s,c,dt){c.think-=dt;
  /* The wand goes up before a computer trickster strikes, so a quick guest can step out of reach. */
  if(c.raise>0){const v=s.chars[c.vic],d=hyp(v.x-c.x,v.y-c.y)||1;c.raise-=dt;if(c.vic&&!c.calm&&c.raise>.12&&watchers(s,c,v)>(s.t>s.dur*.6?1:0)&&!(c.calm=s.rnd()>(s.role0==='warden'&&!s.final&&!s.o.easy?T.wardenCalm:.5+.45*Math.min(1,s.skill)))){c.raise=0;c.cool=1.2;c.vic=-1;c.ix=c.iy=0;c.g=null;return}c.fx=(v.x-c.x)/d;c.fy=(v.y-c.y)/d;c.ix=c.fx*.4;c.iy=c.fy*.4;if(c.raise<=0){c.ix=c.iy=0;if(!trick(s,c,v)){c.cool=2.2;c.think=.5;if(!c.vic&&!v.out){s.st.dodge=(s.st.dodge||0)+1;s.ev.push({k:'dodge'})}}c.g=null}return}
  if(c.wind>0){const o=s.chars[c.aim];c.wind-=dt;c.ix=c.iy=0;const d=hyp(o.x-c.x,o.y-c.y)||1;c.fx=(o.x-c.x)/d;c.fy=(o.y-c.y)/d;if(!sees(s,c,o)&&d>40){c.wind=0;c.aim=-1;c.at[o.i]={x:o.x,y:o.y,t:s.t}}else if(c.wind<=0){const e=(1-Math.min(1,s.skill))*.34+.12,a=Math.atan2(o.y+o.vy*d/T.bubble*(.4+.5*s.skill)-c.y,o.x+o.vx*d/T.bubble*(.4+.5*s.skill)-c.x)+(s.rnd()-.5)*e;fire(s,c,c.x+Math.cos(a)*100,c.y+Math.sin(a)*100);c.aim=-1;c.think=.2}return}
  /* A computer trickster that sees a bubble coming tries to sidestep it. */
  if(c.role==='trick'&&s.shots.length&&!c.dodged){const b=s.shots[0],dx=c.x-b.x,dy=c.y-b.y,d=hyp(dx,dy);if(d<190&&(dx*b.vx+dy*b.vy)/d>T.bubble*.8){c.dodged=1;if(s.rnd()<(s.o.easy?0:s.final?T.ballDodge[s.act-1]:s.role0==='warden'?T.wardenDodge:.42)+.4*Math.min(1,s.skill)){const nx=-b.vy/T.bubble,ny=b.vx/T.bubble,q=ray(s,c.x,c.y,nx,ny,70,solidC)>=ray(s,c.x,c.y,-nx,-ny,70,solidC)?1:-1;c.ix=nx*q;c.iy=ny*q;c.burst=.5;c.think=.45;c.raise=0;c.vx+=c.ix*60;c.vy+=c.iy*60;c.g=null;s.ev.push({k:'sidestep',i:c.i})}}}else if(!s.shots.length)c.dodged=0;
  if(c.think<=0){c.think=.16+s.rnd()*.1;const v=visTo(s,c);c.role==='trick'?trickThink(s,c,v):guestThink(s,c,v);if(s.over)return;
    const g=c.g;if(!g||g.k==='rest'){c.ix=c.iy=0;if(s.rnd()<.12){const a=s.rnd()*6.28;c.fx=Math.cos(a);c.fy=Math.sin(a)}}else{const[a,b]=steer(s,c,g.x,g.y),d=hyp(g.x-c.x,g.y-c.y),q=(g.run?.97:T.walk/T.run)*(d<14?0:1);c.ix=a*q;c.iy=b*q}}
  if(c.g&&c.g.k!=='rest'&&hyp(c.vx,c.vy)<12&&hyp(c.ix,c.iy)>.1){c.stuck+=dt;if(c.stuck>.7){c.stuck=0;if(c.g.k==='with'){c.ox=c.oy=0}wander(s,c)}}else c.stuck=0}

/* ---- Physics and rules, one tick ---- */
function collide(s,c){const K=T.tile,m=s.map,r=T.r,me=cellOf(m,c.x,c.y);for(let n=0;n<2;n++)for(let iy=Math.floor((c.y-r)/K);iy<=Math.floor((c.y+r)/K);iy++)for(let ix=Math.floor((c.x-r)/K);ix<=Math.floor((c.x+r)/K);ix++){if(!solidC(s,at(m,ix,iy))||iy*m.w+ix===me)continue;const qx=clamp(c.x,ix*K,(ix+1)*K),qy=clamp(c.y,iy*K,(iy+1)*K),dx=c.x-qx,dy=c.y-qy,d=hyp(dx,dy);if(d<r&&d>0){c.x=qx+dx/d*r;c.y=qy+dy/d*r}}
  c.x=clamp(c.x,K+r,(m.w-1)*K-r);c.y=clamp(c.y,K+r,(m.h-1)*K-r)}
function step(s,ix,iy,dt){if(s.over)return;/* The very first round waits, frozen, for your first step. */if(s.hold){if(!ix&&!iy)return;s.hold=false}s.idle=ix||iy?0:s.idle+dt;s.t+=dt;const m=s.map,you=s.chars[0],W=s.twist==='two'?1:1;
  if(m.feat==='doors'){const p=Math.floor(s.t/T.door)%2;if(p!==s.phase){s.phase=p;s.ev.push({k:'door'})}}
  if(m.feat==='tunnel'){const q=s.t%T.tunnel,on=q>T.tunnel-T.tunnelLen;if(on!==s.dark>0)s.ev.push({k:'tunnel',on});s.dark=on?1:0}
  if(m.feat==='lamps'){const k=Math.floor(s.t/T.lamp)%3;if(k!==s.lk){s.lk=k;s.lampOff=m.lamps.map((_,i)=>i%3===k);s.ev.push({k:'lamp'})}}
  for(let i=s.sprouts.length;i--;){const q=s.sprouts[i];q.t-=dt;if(q.t<=0){s.sprouts.splice(i,1);const v=s.chars[q.v];if(!v.out)sprout(s,v,q.k);if(s.over)return}}
  you.ix=ix;you.iy=iy;
  for(const c of s.chars){if(c.i&&!c.out&&c.trap<=0){brain(s,c,dt);if(s.over)return}
    c.cool-=dt;c.burst-=dt;c.load-=dt;c.pointT-=dt;c.sayT-=dt;c.warp-=dt;if(c.afterT>0&&c.role!=='trick')c.afterT=0;c.fear=Math.max(0,c.fear-dt*.014);c.shine=c.horn&&(s.t+c.off)%T.glintEvery<T.glintLen;
    if(c.trap>0){c.raise=0;c.trap-=dt;c.vx=c.vy=0;continue}if(c.out&&c.i)continue;
    if(c.dust>0){c.dust-=dt;c.dustT=(c.dustT||0)-dt;if(c.i===s.tk&&c.dustT<=0&&!c.trailOff){c.dustT=.28;if(s.lastTrick!==s.poofs||1)s.prints.push({x:c.x,y:c.y+8,t:s.t,life:9,c:-1})}}
    const v=speedOf(s,c),ice=at(m,c.x/T.tile|0,c.y/T.tile|0)==='~',k=1-Math.exp(-(ice?T.ice:T.accel)*dt);c.vx+=(c.ix*v-c.vx)*k;c.vy+=(c.iy*v-c.vy)*k;c.x+=c.vx*dt;c.y+=c.vy*dt;const q=hyp(c.ix,c.iy);if(q>.1&&c.wind<=0){c.fx+=(c.ix/q-c.fx)*Math.min(1,dt*12);c.fy+=(c.iy/q-c.fy)*Math.min(1,dt*12)}
    if(!c.out)for(const o of s.chars)if(o.i>c.i&&!o.out){const dx=o.x-c.x,dy=o.y-c.y,d=hyp(dx,dy);if(d<22&&d>.1){const e=(22-d)*.25;c.x-=dx/d*e;c.y-=dy/d*e;o.x+=dx/d*e;o.y+=dy/d*e}}
    collide(s,c);
    const l=m.link[cellOf(m,c.x,c.y)];if(l!=null&&c.warp<=0&&hyp(c.x-cx(m,cellOf(m,c.x,c.y)),c.y-cy(m,cellOf(m,c.x,c.y)))<15){s.ev.push({k:'warp',i:c.i,x:c.x,y:c.y,x2:cx(m,l),y2:cy(m,l)});c.x=cx(m,l);c.y=cy(m,l);c.warp=2}
    if(m.feat==='snow'&&!c.out&&!ice){c.stepD=(c.stepD||0)+hyp(c.vx,c.vy)*dt;if(c.stepD>24){c.stepD=0;s.prints.push({x:c.x,y:c.y+9,t:s.t,life:9,c:c.i})}}
    for(let i=s.buttons.length;i--;){const b=s.buttons[i];if(hyp(b.x-c.x,b.y-c.y)<(c.i?18:26)){s.buttons.splice(i,1);s.respawn=(s.respawn||0)+1;if(!c.i&&s.st.buttons<T.maxButtons){s.streak=s.t-s.streakT<2.6?s.streak+1:1;s.streakT=s.t;s.st.combo=Math.max(s.st.combo,s.streak);let n=1;if(s.streak%5===0)n=2;s.st.buttons=Math.min(T.maxButtons,s.st.buttons+n);s.ev.push({k:'button',x:b.x,y:b.y,n,c:s.streak})}}}
    if(!c.out&&c.role!=='trick'&&!c.horn&&!c.ban)for(let i=s.horns.length;i--;)if(hyp(s.horns[i].x-c.x,s.horns[i].y-c.y)<24){s.horns.splice(i,1);c.horn=true;c.load=.6;c.hero=1;if(!c.i)s.st.hero++;s.ev.push({k:'hero',i:c.i});say(s,c,'hero',-1,true);break}}
  if(s.t>s.findAt&&!you.out){s.findAt=1e9;const q=spot(s);s.find={k:s.o.find,x:cx(m,q),y:cy(m,q)};s.ev.push({k:'findShow'})}
  if(s.find&&!you.out&&hyp(s.find.x-you.x,s.find.y-you.y)<28){s.st.find=s.find.k;s.ev.push({k:'find',w:s.find.k,x:s.find.x,y:s.find.y});s.find=null}
  if(s.respawn&&s.rnd()<dt*.45){s.respawn--;addButton(s)}
  for(let i=s.shots.length;i--;){const b=s.shots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.d+=T.bubble*dt;let dead=b.d>T.range*1.25||opaqueC(s,at(m,b.x/T.tile|0,b.y/T.tile|0));if(!dead)for(const c of s.chars)if(c.i!==b.by&&!c.out&&c.trap<=0&&hyp(c.x-b.x,c.y-b.y)<T.bubbleR+T.r){hit(s,b,c);dead=true;break}if(dead){s.shots.splice(i,1);s.ev.push({k:'pop',x:b.x,y:b.y});if(s.over)return}}
  if(s.prints.length&&s.t-s.prints[0].t>s.prints[0].life)s.prints.shift();if(s.prints.length>150)s.prints.shift();
  s.visT-=dt;if(s.visT<=0){s.visT=.08;look(s);s.tgt=target(s);const ds=T.dustSee*(s.knack==='nose'?2:1);
    if(!you.out&&you.role!=='trick')for(const c of s.chars)if(c.i&&!c.out&&s.vis[c.i]&&c.dust>0&&!c.note.dust&&hyp(c.x-you.x,c.y-you.y)<ds){c.dustSeen+=.08;if(c.dustSeen>.3){c.note.dust=1;s.ev.push({k:'dust',j:c.i})}}
    if(you.role==='trick'){for(const c of s.chars)if(c.horn&&s.vis[c.i]&&(c.shine||c.wind>0||c.load>0)&&!c.note.horn){c.note.horn=1;s.ev.push({k:'glint',j:c.i})}s.watch=s.tgt>0?watchers(s,you,s.chars[s.tgt]):-1}
    if(!you.out&&you.bush&&hyp(you.vx,you.vy)<20)s.st.hid+=.08;
    if(s.tk&&!you.out&&s.chars[s.tk].raise>0&&s.vis[s.tk]&&!s.chars[s.tk].note.red&&(s.chars[s.tk].vic===0||hyp(s.chars[s.tk].x-you.x,s.chars[s.tk].y-you.y)<165)){s.chars[s.tk].note.red=1;s.st.red++;s.ev.push({k:'red',j:s.tk})}
    /* Near miss: the trickster was closing in on you and gave up or lost you. */
    if(s.tk&&!you.out){const k=s.chars[s.tk],d=hyp(k.x-you.x,k.y-you.y);if(k.cool<=0&&k.g&&k.g.j===0&&d<85)s.hunt=1;else if(s.hunt&&d>150){s.hunt=0;s.st.close++;s.ev.push({k:'close'})}}}
  /* A turnip can still help: stay beside someone and wiggle a hint to them. */
  if(you.out&&s.tk&&s.hints<2){let b=null;for(const c of s.chars)if(c.i&&!c.out&&c.i!==s.tk&&!c['h0']&&hyp(c.x-you.x,c.y-you.y)<42)b=c;if(b){you.wig+=dt;if(you.wig>T.wiggle){you.wig=0;b.h0=1;s.hints++;s.st.hint++;b.sus[you.outBy]=Math.min(.95,b.sus[you.outBy]+.5);b.at[you.outBy]={x:s.chars[you.outBy].x,y:s.chars[you.outBy].y,t:s.t};say(s,b,'wiggle',you.outBy,true);s.ev.push({k:'hint',i:b.i})}}else you.wig=0}
  if(s.t>=s.dur)finish(s,'time')}
/* How the round went for you, whatever your job was. */
function verdict(s){const y=s.chars[0],r=s.role0;if(s.final)return{win:s.over==='caught',half:false};if(r==='trick')return{win:s.over==='harvest',half:s.over==='time'&&s.down>=s.quota-1};
  if(r==='warden')return{win:s.over==='caught'&&!y.out,half:s.over==='caught'||(s.over==='time'&&!y.out)};return{win:s.over!=='harvest'&&!y.out,half:s.over==='caught'}}


/* ---- Progress between rounds ---- */
const RAR=['Common','Fine','Rare','Grand'];
/* id, name, rarity. src: L = level gift, P = poster, F = finale, A = award, S = starter. Everything else comes from hatboxes and the shelf. */
const it=(a)=>a.map(q=>({id:q[0],name:q[1],r:q[2],src:q[3]||''}));
const LOOKS={
crit:it([['cat','Cat',0,'S'],['mouse','Mouse',0],['hare','Hare',0],['duck','Duck',0],['bear','Bear',0],['fox','Fox',1],['frog','Frog',1],['otter','Otter',1],['badger','Badger',1],['owl','Owl',1],['hedgehog','Hedgehog',1],['mole','Mole',1],['sheep','Cloud sheep',2],['axolotl','Axolotl',2],['moth','Moth',2],['dragon','Pocket dragon',3],['ghost','Bedsheet ghost',3],['moonling','Moonling',3,'F1']]),
hat:it([['none','Bare head',0,'S'],['straw','Straw hat',0,'A'],['bobble','Bobble hat',0],['flat','Flat cap',0],['bow','Big bow',0],['leaf','Lone leaf',0],['party','Party cone',0],['beret','Beret',0],['headband','Headband',0],['chef','Chef’s hat',1],['top','Top hat',1],['flower','Flower crown',1],['pot','Flowerpot',1],['acorn','Acorn cap',1],['wizard','Pointed hat',1],['earmuff','Earmuffs',1],['teacup','Teacup',1],['mush','Mushroom cap',2],['candle','Candle',2],['antler','Twig antlers',2],['snail','Pet snail',2],['kettle','Copper kettle',2],['halo','Halo',2],['crown','Paper crown',2,'L10'],['jester','Jester’s bells',3],['comet','Tiny comet',3],['cake','Three-tier cake',3],['moon','Moon crown',3,'F1'],['turnip','Turnip hat',3,'L20']]),
coat:it([['teal','Teal coat',0,'S'],['red','Red coat',0],['mustard','Mustard coat',0],['blue','Blue coat',0],['moss','Moss coat',0],['rose','Rose coat',0],['stripe','Striped jumper',0,'L3'],['dots','Spotted coat',1],['check','Checked coat',1],['sailor','Sailor suit',1],['rain','Raincoat',1],['apron','Gardener’s apron',1],['night','Night coat',1],['patch','Patchwork',2],['tux','Tailcoat',2],['petal','Petal coat',2],['ember','Ember coat',2],['aurora','Aurora coat',3],['gold','Gilded coat',3,'L15'],['star','Star map coat',3]]),
form:it([['turnip','Turnip',0,'S'],['cabbage','Cabbage',0],['boot','Old boot',0],['pumpkin','Pumpkin',0],['shroom','Toadstool',0],['teapot','Teapot',1],['cactus','Cactus',1],['cupcake','Cupcake',1],['jelly','Jelly',1],['pine','Pineapple',1],['globe','Snow globe',2],['gnome','Garden gnome',2],['clock','Alarm clock',2],['pie','Singing pie',3],['disco','Mirror ball',3]]),
trail:it([['none','No trail',0,'S'],['dots','Dots',0],['leaf','Leaves',0],['snow','Snow',0],['bubble','Bubbles',1],['petal','Petals',1],['star','Stars',1],['note','Music notes',1],['heart','Hearts',1],['spark','Sparks',2],['moon','Little moons',2],['rainbow','Rainbow',3],['comet','Comet tail',3,'L25']]),
bub:it([['clear','Clear bubble',0,'S'],['pink','Pink bubble',0],['mint','Mint bubble',0],['honey','Honey bubble',0],['swirl','Swirl bubble',1],['fish','Fishbowl',1],['stripe','Beach ball',1],['storm','Storm bubble',2],['galaxy','Galaxy bubble',2],['oil','Rainbow bubble',3]]),
dance:it([['bounce','Bounce',0,'S'],['sway','Sway',0],['spin','Spin',0],['hop','Side hop',0],['wobble','Wobble',1],['flip','Somersault',1],['stretch','Stretch',2],['float','Float',3]])};
const POSTERLOOK={velvet:['coat','velvet'],hurry:['trail','dash'],smudge:['form','smudge'],hop:['dance','hopscotch'],silver:['hat','mask'],patient:['bub','amber']};
LOOKS.coat.push({id:'velvet',name:'Velvet cloak',r:2,src:'P'});LOOKS.trail.push({id:'dash',name:'Dust dash',r:2,src:'P'});LOOKS.form.push({id:'smudge',name:'Ink bottle',r:2,src:'P'});LOOKS.dance.push({id:'hopscotch',name:'Hopscotch',r:2,src:'P'});LOOKS.hat.push({id:'mask',name:'Silver mask',r:2,src:'P'});LOOKS.bub.push({id:'amber',name:'Amber bubble',r:2,src:'P'});
const CATS=[['crit','Critter'],['hat','Hats'],['coat','Coats'],['trail','Trails'],['form','Turns into'],['bub','Bubbles'],['dance','Dances']];
const ALL=[];for(const[c]of CATS)for(const l of LOOKS[c]){l.cat=c;l.key=c+':'+l.id;ALL.push(l)}
const lookOf=k=>ALL.find(l=>l.key===k);
const M={box:90,odds:[60,27,10,3],pity:8,shelf:[130,230,420,800],seals:18,roleBase:{guest:1,warden:.5,trick:.5},rise:.22,wish:2.2,maxLv:50,quiet:180,quietBall:110};
const xpNeed=l=>38+13*Math.min(l,20);
/* Goals: k is a running total kept by addRound, n is how many. */
const GOALS=[
{k:'buttons',n:40,t:'Pick up 40 buttons'},{k:'winGuest',n:1,t:'Win as a guest'},{k:'winWarden',n:1,t:'Win as the warden'},{k:'winTrick',n:1,t:'Win as the trickster'},
{k:'ticks',n:6,t:'Clear 6 guests by watching them'},{k:'right',n:1,t:'Point at the real trickster'},{k:'tricks',n:6,t:'Trick 6 guests'},{k:'clean',n:3,t:'Trick 3 guests with nobody watching'},
{k:'hid',n:12,t:'Hide in bushes for 12 seconds'},{k:'dusts',n:2,t:'Spot purple dust on 2 people'},{k:'combo8',n:1,t:'Pick up 8 buttons in a row'},{k:'twists',n:2,t:'Play 2 rounds with a twist',lv:3},
{k:'wins',n:2,t:'Win 2 rounds'},{k:'catches',n:2,t:'Be there for 2 catches'},{k:'buttons',n:80,t:'Pick up 80 buttons',lv:6},{k:'right',n:3,t:'Point at the real trickster 3 times',lv:6},{k:'close',n:1,t:'Get away from the trickster',lv:3},
{k:'clean',n:6,t:'Trick 6 guests with nobody watching',lv:8},{k:'ticks',n:14,t:'Clear 14 guests by watching them',lv:8},{k:'wins',n:4,t:'Win 4 rounds',lv:8},{k:'hero',n:1,t:'Pick up a dropped horn',lv:5},{k:'seals',n:2,t:'Earn 2 new seals',lv:4}];
const AWARDS=[
{id:'pocket',k:'buttons',n:5,t:'Pocketful',d:'Pick up 5 buttons',look:'hat:straw'},{id:'b2',k:'buttons',n:300,t:'Button jar',d:'Pick up 300 buttons'},{id:'b3',k:'buttons',n:1200,t:'Haberdasher',d:'Pick up 1,200 buttons'},
{id:'g1',k:'winGuest',n:1,t:'Still standing',d:'Win as a guest'},{id:'g2',k:'winGuest',n:12,t:'Perfect guest',d:'Win 12 times as a guest'},
{id:'w1',k:'winWarden',n:1,t:'Got you',d:'Win as the warden'},{id:'w2',k:'winWarden',n:10,t:'Chief warden',d:'Win 10 times as the warden'},
{id:'t1',k:'winTrick',n:1,t:'Green fingers',d:'Win as the trickster'},{id:'t2',k:'winTrick',n:10,t:'Master gardener',d:'Win 10 times as the trickster'},
{id:'c1',k:'clean',n:10,t:'Who, me?',d:'Trick 10 guests unseen'},{id:'c2',k:'clean',n:50,t:'Butter wouldn’t melt',d:'Trick 50 guests unseen'},
{id:'p1',k:'right',n:3,t:'Sharp eye',d:'Point at the real trickster 3 times'},{id:'p2',k:'right',n:15,t:'Great detective',d:'Point at the real trickster 15 times'},
{id:'k1',k:'ticks',n:25,t:'People watcher',d:'Clear 25 guests by watching'},{id:'k2',k:'ticks',n:120,t:'Nothing gets past you',d:'Clear 120 guests by watching'},
{id:'h1',k:'hero',n:1,t:'Unlikely hero',d:'Pick up a dropped horn'},{id:'h2',k:'heroCatch',n:3,t:'Hero of the hour',d:'Catch 3 tricksters with a found horn'},
{id:'d1',k:'close',n:5,t:'Slippery',d:'Get away from the trickster 5 times'},{id:'hd',k:'hid',n:60,t:'Part of the bush',d:'Hide for 60 seconds in all'},
{id:'tn',k:'hint',n:3,t:'Helpful vegetable',d:'Give 3 hints as a turnip'},{id:'ps',k:'posters',n:6,t:'All six posters',d:'Unmask every famous trickster'},{id:'ml',k:'maps',n:8,t:'Been everywhere',d:'Play on all 8 maps'},{id:'sl',k:'sealsAll',n:24,t:'Full album',d:'Earn all 24 seals in one season'},{id:'fn',k:'finales',n:1,t:'The party goes on',d:'Win the Midnight Ball'}];
const SAVE_V=1;
function newSave(){const own={};for(const l of ALL)if(l.src==='S')own[l.key]=1;return{v:SAVE_V,lv:1,xp:0,coins:0,own,eq:{crit:'cat',hat:'none',coat:'teal',trail:'none',form:'turnip',bub:'clear',dance:'bounce'},seals:{},moon:0,ball:0,wait:{warden:0,trick:0},wish:'any',knack:'none',rounds:0,tot:{},goals:[],awards:{},posters:{},maps:{},boxes:0,pity:0,dry:0,quiet:0,shelf:[],mute:false,left:false,free:0,grudge:0,seenTwist:{},fresh:{},last:null}}
/* Read a save defensively: anything missing or odd falls back to a safe value. */
function cleanSave(o){const n=newSave();if(!o||typeof o!=='object'||o.v!==SAVE_V)return n;const num=(v,d,a,b)=>Number.isFinite(v)?clamp(v,a,b):d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  n.lv=Math.floor(num(o.lv,1,1,M.maxLv));n.xp=num(o.xp,0,0,1e5);n.coins=Math.floor(num(o.coins,0,0,1e7));for(const l of ALL)if(obj(o.own)[l.key])n.own[l.key]=1;for(const[c]of CATS)if(n.own[c+':'+obj(o.eq)[c]])n.eq[c]=o.eq[c];
  for(const m of MAPS){const b=num(obj(o.seals)[m.id],0,0,7)|0;if(b)n.seals[m.id]=b;if(obj(o.maps)[m.id])n.maps[m.id]=1}n.moon=num(o.moon,0,0,99)|0;n.ball=num(o.ball,0,0,99)|0;n.wait={warden:num(obj(o.wait).warden,0,0,99),trick:num(obj(o.wait).trick,0,0,99)};
  if(['any','guest','warden','trick'].includes(o.wish))n.wish=o.wish;const kn=KNACKS.find(k=>k.id===o.knack);if(kn&&kn.lv<=n.lv)n.knack=o.knack;n.rounds=num(o.rounds,0,0,1e7)|0;for(const k in obj(o.tot))n.tot[k]=num(o.tot[k],0,0,1e9);
  if(Array.isArray(o.goals))n.goals=o.goals.filter(g=>g&&GOALS[g.i]&&(GOALS[g.i].lv||0)<=n.lv&&Number.isFinite(g.a)).slice(0,3).map(g=>({i:g.i,a:g.a}));for(const a of AWARDS)if(obj(o.awards)[a.id])n.awards[a.id]=1;for(const f of FAMED)if(obj(o.posters)[f.id])n.posters[f.id]=1;
  n.boxes=num(o.boxes,0,0,1e6)|0;n.pity=num(o.pity,0,0,99)|0;n.dry=num(o.dry,0,0,99)|0;n.quiet=num(o.quiet,0,0,999);if(Array.isArray(o.shelf))n.shelf=o.shelf.filter(k=>lookOf(k)).slice(0,3);n.mute=!!o.mute;n.left=!!o.left;n.free=num(o.free,0,0,99)|0;n.grudge=o.grudge?1:0;for(const t of TWISTS)if(obj(o.seenTwist)[t.id])n.seenTwist[t.id]=1;for(const l of ALL)if(obj(o.fresh)[l.key])n.fresh[l.key]=1;n.free=Math.min(n.free,boxPool(n).length);return n}
const skillAt=v=>Math.min(1.25,.12+.028*Math.min(v.lv,22)+.1*v.moon);
const mapsOpen=v=>MAPS.filter(m=>m.lv<=v.lv);
const sealCount=v=>{let n=0;for(const k in v.seals)for(let b=1;b<8;b*=2)if(v.seals[k]&b)n++;return n};
const ROLEBIT={guest:1,warden:2,trick:4};
const FIRST=['guest','trick','warden'];
/* The chances shown on screen are exactly the ones used. The first three rounds are set, so each role gets a turn. */
function roleOdds(v){if(v.rounds<3){const o={guest:0,warden:0,trick:0};o[FIRST[v.rounds]]=1;return o}const w={guest:M.roleBase.guest,warden:M.roleBase.warden*(1+M.rise*2*v.wait.warden),trick:M.roleBase.trick*(1+M.rise*2*v.wait.trick)};if(v.wish!=='any')w[v.wish]*=M.wish;const s=w.guest+w.warden+w.trick;return{guest:w.guest/s,warden:w.warden/s,trick:w.trick/s}}
function rollRole(v,r=Math.random){const o=roleOdds(v),q=r();return q<o.guest?'guest':q<o.guest+o.warden?'warden':'trick'}
/* Three maps to vote on. Maps where you still need a seal come up more often. */
function ballot(v,r=Math.random){const pool=mapsOpen(v).map(m=>({m,w:(v.maps[m.id]?1:4)+((v.seals[m.id]||0)!==7?1.5:0)})),out=[];while(pool.length&&out.length<3){let s=0;for(const p of pool)s+=p.w;let q=r()*s,i=0;while(i<pool.length-1&&(q-=pool[i].w)>0)i++;out.push(pool.splice(i,1)[0].m.id)}return out}
/* Surprises on the floor: about one round in three, and never more than three rounds apart. */
const planFind=(v,r=Math.random)=>v.rounds===1||v.dry>=2||r()<.3?(v.rounds>1&&boxPool(v).length&&r()<.4?'box':'moon'):null;
/* The real odds of the next hatbox, given what is still left to find. */
function boxOdds(v){const p=boxPool(v),n=[0,1,2,3].map(k=>p.filter(l=>l.r===k).length),o=[0,0,0,0];if(!p.length)return o;for(let t=0;t<4;t++){let a=v.pity>=M.pity-1?Math.max(t,2):t;for(const k of[a,a+1,a+2,a+3,a-1,a-2,a-3])if(n[k]){o[k]+=M.odds[t];break}}return o}
/* A twist or a famous trickster for the next round. New ones always show up first. */
function planRound(v,role,r=Math.random){const tw=TWISTS.filter(t=>t.lv<=v.lv&&!(t.id==='lost'&&role==='warden')&&!(role==='trick'&&t.id==='sticky')),nw=tw.find(t=>!v.seenTwist[t.id]);const fm=role==='trick'?[]:FAMED.filter(f=>f.lv<=v.lv);
  if(nw)return{twist:nw.id};if(fm.length&&v.rounds%4===3){const u=fm.filter(f=>!v.posters[f.id]);const p=u.length?u:fm;return{famed:p[r()*p.length|0].id}}if(tw.length&&r()<.6)return{twist:tw[r()*tw.length|0].id};return{}}
const prize=(s)=>{const v=verdict(s),t=s.st,r=s.role0,L=[];const add=(n,c,x)=>{if(c||x)L.push({n,c,x})};
  add('Buttons picked up',Math.round(t.buttons*(s.knack==='pockets'?1.5:1)),Math.round(t.buttons*.4));
  if(s.final){if(v.win)add('Saved the party',400,250);else add('Unmasked '+(s.act-1)+' of 3',s.act*15,s.act*15);return{v,L}}
  if(v.win)add(r==='guest'?'Still standing':r==='warden'?'Trickster caught':'Harvest complete',r==='guest'?20:30,r==='guest'?30:38);else if(v.half)add(r==='trick'?'Nearly all':s.over==='time'?'The party made it':'Your side won',10,18);else add('Taking part',5,12);
  if(r==='trick'&&t.tricks)add(t.tricks+' tricked',t.tricks*3,t.tricks*2);if(t.clean)add(t.clean+' unseen',t.clean*3,t.clean*2);if(t.last_right)add('You pointed at the right one',12,10);if(s.catcher===0&&s.chars[0].hero)add('Hero’s catch',25,20);
  if(s.famed&&s.over==='caught')add('Unmasked '+s.famed.name,40,25);if(t.close)add('Got away',Math.min(3,t.close)*3,3);if(t.find==='moon')add('Moon button',20,5);if(t.find==='box')add('Lost hatbox',0,5);if(t.hint)add('Hints from a turnip',t.hint*6,t.hint*4);return{v,L}};
/* Put a finished round into the save. Returns everything the results screen should celebrate. */
function addRound(v,s,r=Math.random){const t=s.st;t.last_right=s.role0!=='trick'&&s.last!=null&&s.last===s.tk&&!s.final;const p=prize(s),role=s.role0,out={v:p.v,L:p.L,ups:[],goals:[],awards:[],seal:false,poster:null,gifts:[]};let c=0,x=0;for(const l of p.L){c+=l.c;x+=l.x}
  const T0=v.tot,add=(k,n)=>{if(n){T0[k]=(T0[k]||0)+n;for(const g of v.goals)if(GOALS[g.i].k===k)g.a+=n}};
  v.rounds++;if(!s.final)v.dry=s.o.find?0:v.dry+1;if(t.find==='box')freeBox(v,out);add('rounds',1);add('buttons',t.buttons);add('ticks',t.ticks);add('right',t.last_right?1:0);add('tricks',t.tricks);add('clean',t.clean);add('hid',Math.round(t.hid));add('dusts',s.chars.filter(q=>q.note.dust).length);add('combo8',t.combo>=8?1:0);add('twists',s.twist?1:0);add('close',t.close);add('hero',t.hero);add('hint',t.hint);
  if(s.over==='caught'&&role!=='trick')add('catches',1);if(s.catcher===0&&s.chars[0].hero)add('heroCatch',1);
  if(p.v.win){add('wins',1);if(!s.final)add(role==='guest'?'winGuest':role==='warden'?'winWarden':'winTrick',1)}
  if(!s.final){if(!v.maps[s.map.id]){v.maps[s.map.id]=1;add('maps',1)}if(p.v.win&&!((v.seals[s.map.id]||0)&ROLEBIT[role])){v.seals[s.map.id]=(v.seals[s.map.id]||0)|ROLEBIT[role];out.seal=true;add('seals',1);T0.sealsAll=Math.max(T0.sealsAll||0,sealCount(v))}
    for(const k of['warden','trick'])v.wait[k]=role===k?0:v.wait[k]+1;if(s.twist)v.seenTwist[s.twist]=1;v.grudge=role==='trick'?1:0}
  if(s.famed&&s.over==='caught'&&!v.posters[s.famed.id]){v.posters[s.famed.id]=1;out.poster=s.famed.id;add('posters',1);const k=POSTERLOOK[s.famed.id].join(':');gift(v,k,out)}
  if(s.final&&p.v.win){v.ball=v.moon+1;add('finales',1);for(const l of ALL)if(l.src==='F1')gift(v,l.key,out)}
  for(const a of AWARDS)if(!v.awards[a.id]&&(T0[a.k]||0)>=a.n){v.awards[a.id]=1;out.awards.push(a);c+=25;x+=10;if(a.look)gift(v,a.look,out)}
  for(let i=v.goals.length;i--;){const g=v.goals[i],d=GOALS[g.i];if(g.a>=d.n){out.goals.push(d);v.goals.splice(i,1);c+=40;x+=20}}fillGoals(v,r);
  /* A guarantee under dry spells: after about three minutes of rounds with nothing new, the host hands over a hatbox. */
  const lvUp=v.lv<M.maxLv&&v.xp+x>=xpNeed(v.lv);v.quiet=out.seal||out.goals.length||out.awards.length||out.gifts.length||t.find||lvUp?0:v.quiet+s.t+20;if(v.quiet>=(ballReady(v)?M.quietBall:M.quiet)&&boxPool(v).length){v.quiet=0;if(freeBox(v,out)){out.host=1;L_(out)}}
  v.coins+=c;v.xp+=x;out.c=c;out.x=x;out.from={lv:v.lv,xp:v.xp-x};while(v.lv<M.maxLv&&v.xp>=xpNeed(v.lv)){v.xp-=xpNeed(v.lv);v.lv++;const u=unlocksAt(v.lv);for(const l of ALL)if(l.src==='L'+v.lv)gift(v,l.key,out);out.ups.push({lv:v.lv,u,box:freeBox(v,out)})}if(v.lv>=M.maxLv)v.xp=Math.min(v.xp,xpNeed(v.lv)-1);v.coins+=out.extra||0;out.c+=out.extra||0;restock(v,r);return out}
/* A free hatbox, or buttons once there is nothing left for one to hold. */
function freeBox(v,o){if(boxPool(v).length>v.free){v.free++;return true}o.extra=(o.extra||0)+60;o.L.push({n:'Instead of a hatbox',c:60,x:0});return false}
const canBox=v=>boxPool(v).length>0&&(v.free>0||v.coins>=M.box);
const L_=o=>o.L.push({n:'A hatbox from the host',c:0,x:0});
function gift(v,k,out){if(v.own[k])return;v.own[k]=1;v.fresh[k]=1;out&&out.gifts.push(k)}
function unlocksAt(l){const u=[];for(const m of MAPS)if(m.lv===l)u.push({k:'Map',n:m.name,t:m.blurb,id:m.id});for(const t of TWISTS)if(t.lv===l)u.push({k:'Twist',n:t.name,t:t.text});for(const t of KNACKS)if(t.lv===l&&l>1)u.push({k:'Knack',n:t.name,t:t.text});for(const f of FAMED)if(f.lv===l)u.push({k:'Wanted',n:f.name,t:f.text});for(const a of ALL)if(a.src==='L'+l)u.push({k:'Look',n:a.name,t:'A gift for reaching level '+l+'.',look:a.key});return u}
function nextUnlock(v){for(let l=v.lv+1;l<=M.maxLv;l++){const u=unlocksAt(l);if(u.length)return{lv:l,u:u[0]}}return null}
function fillGoals(v,r=Math.random){while(v.goals.length<3){const has=v.goals.map(g=>GOALS[g.i].k),p=GOALS.map((g,i)=>i).filter(i=>(GOALS[i].lv||0)<=v.lv&&!has.includes(GOALS[i].k)&&!(GOALS[i].k==='seals'&&sealCount(v)>21)&&!(v.lastGoal===i));if(!p.length)break;const i=p[r()*p.length|0];v.lastGoal=i;v.goals.push({i,a:0})}}
const boxPool=v=>ALL.filter(l=>!l.src&&!v.own[l.key]);
function openBox(v,r=Math.random){const p=boxPool(v);if(!p.length)return null;if(v.free>0)v.free--;else if(v.coins>=M.box)v.coins-=M.box;else return null;v.boxes++;let q=r()*100,t=0;while(t<3&&(q-=M.odds[t])>0)t++;if(v.pity>=M.pity-1)t=Math.max(t,2);let c=[];for(const k of[t,t+1,t+2,t+3,t-1,t-2,t-3]){c=p.filter(l=>l.r===k);if(c.length)break}const l=c[r()*c.length|0];v.pity=l.r>=2?0:v.pity+1;v.own[l.key]=1;v.free=Math.min(v.free,p.length-1);v.fresh[l.key]=1;v.shelf=v.shelf.filter(k=>k!==l.key);return l}
function restock(v,r=Math.random){const p=boxPool(v);v.shelf=[];while(p.length&&v.shelf.length<3)v.shelf.push(p.splice(r()*p.length|0,1)[0].key)}
function buyShelf(v,k){const l=lookOf(k);if(!l||v.own[k]||!v.shelf.includes(k)||v.coins<M.shelf[l.r])return false;v.coins-=M.shelf[l.r];v.own[k]=1;v.fresh[k]=1;v.free=Math.min(v.free,boxPool(v).length);v.shelf=v.shelf.filter(q=>q!==k);return true}
const ballReady=v=>sealCount(v)>=M.seals;
function newSeason(v){if(v.ball<=v.moon)return false;v.moon++;v.seals={};return true}
/* END SIM */

/* ==== Drawing ==== */
const INK='#241a3d',TAU=Math.PI*2;
const E=(g,c,x,y,a,b,r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b??a),r||0,0,TAU);g.fill()};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
const R=(g,c,x,y,w,h,r)=>{g.fillStyle=c;rr(g,x,y,w,h,r||0);g.fill()};
const P=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const L=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const ink=(g,w)=>{g.strokeStyle=INK;g.lineWidth=w||1.6;g.lineJoin='round';g.stroke()};
const EO=(g,c,x,y,a,b,r)=>{E(g,c,x,y,a,b,r);ink(g)},RO=(g,c,x,y,w,h,r)=>{R(g,c,x,y,w,h,r);ink(g)},PO=(g,c,...p)=>{P(g,c,...p);ink(g)};
const star=(g,c,x,y,r,n,k)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<(n||5)*2;i++){const a=i*Math.PI/(n||5)-1.57,q=i%2?r*(k||.45):r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
const heart=(g,c,x,y,s)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.7,y-s*1.3,x,y-s*.4);g.bezierCurveTo(x+s*.7,y-s*1.3,x+s*1.6,y-s*.2,x,y+s);g.fill()};
const moonS=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,.6,5.2);g.arc(x+r*.55,y-r*.1,r*.78,4.75,1.05,true);g.fill()};
/* fur, belly, inner ear */
const SP={cat:['#f2a65a','#fff0d8','#e07b6a'],mouse:['#b9b4c4','#efecf4','#f2a7b8'],hare:['#d9c2a3','#fff6e8','#f0a8a0'],duck:['#ffe07a','#fff5c9','#f08a2c'],bear:['#9a6a45','#e0bd93','#d79b6e'],fox:['#e8703a','#fff3e4','#4a2b2b'],frog:['#7cc35a','#e4f5c0','#f7a6b4'],otter:['#8c6248','#f0d9bd','#5b3d2d'],badger:['#6f7285','#ffffff','#30303f'],owl:['#a88a63','#f6e5c4','#f0a53a'],hedgehog:['#e9c9a0','#fff0da','#6b4a3a'],mole:['#5d5570','#8d84a3','#f59ab0'],sheep:['#5a4a55','#fffaf2','#e6a0a8'],axolotl:['#ffb7cd','#ffe6ee','#f0688f'],moth:['#e8dcc6','#fff8ea','#b98a58'],dragon:['#4fb39a','#d9f5d2','#f2c14b'],ghost:['#f7f5ff','#ffffff','#c9c2ee'],moonling:['#ffe9a8','#fff8dc','#f2b84b']};
const COAT={teal:['#2aa198','#1d7a76'],red:['#d8434e','#a92c40'],mustard:['#e2a52e','#b67c18'],blue:['#4577d6','#2f56a8'],moss:['#6f9440','#4f6e2b'],rose:['#ea7fa8','#c0567f'],stripe:['#f4ecd8','#c94f5c','s'],dots:['#7f5bd0','#f7d9ff','d'],check:['#3f9c6b','#f5e6a8','c'],sailor:['#f7f7fb','#3458a8','n'],rain:['#ffd23c','#d9a514','b'],apron:['#8fb7d9','#5e4630','a'],night:['#2c3170','#ffd76a','t'],patch:['#d98b3a','#5a9aa8','p'],tux:['#2d2838','#ffffff','x'],petal:['#ffc4da','#e86a9a','l'],ember:['#5a2230','#ff8a3c','e'],aurora:['#3ec7a5','#7e6bf0','g'],gold:['#ffd35a','#c98a1b','o'],star:['#1e2a5c','#ffe9a0','m'],velvet:['#7a1f4d','#4e1232','v']};
function coatFill(g,k,custom){const c=custom?[custom,shade(custom,-.25)]:COAT[k]||COAT.teal;if(c[2]==='g'||c[2]==='e'||c[2]==='o'){const q=g.createLinearGradient(0,-14,0,10);q.addColorStop(0,c[2]==='o'?'#fff2b0':c[0]);q.addColorStop(1,c[1]);return[q,c]}return[c[0],c]}
function shade(h,k){const n=parseInt(h.slice(1),16),f=v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255);return'#'+((1<<24)+(f(n>>16)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1)}
function pattern(g,p,c){if(!p)return;g.save();g.beginPath();g.ellipse(0,-2,11,12,0,0,TAU);g.clip();const d=c[1];
  if(p==='s')for(let y=-12;y<12;y+=6)R(g,d,-13,y,26,3);if(p==='d')for(const q of[[-6,-6],[4,-4],[-2,2],[7,5],[-8,5]])E(g,d,q[0],q[1],2);if(p==='c'){for(let i=-12;i<13;i+=6){L(g,d,1.3,i,-14,i,12);L(g,d,1.3,-13,i,13,i)}}
  if(p==='n'){P(g,d,-11,-14,11,-14,0,-2);P(g,'#f7f7fb',-5,-14,5,-14,0,-6)}if(p==='b'||p==='x'){if(p==='x'){P(g,'#fff',-5,-14,5,-14,0,2);P(g,'#d8434e',-4,-9,4,-6,4,-9,-4,-6)}for(const y of[-3,3,8])E(g,p==='x'?'#ffd76a':'#8a5a12',0,y,1.4)}
  if(p==='a'){R(g,'#f7efdc',-7,-8,14,22,3);R(g,d,-4,1,8,5,2)}if(p==='t'||p==='m')for(const q of[[-6,-4],[5,-7],[1,1],[-5,6],[7,4]])star(g,d,q[0],q[1],p==='m'?3:2.4);if(p==='p'){R(g,d,-12,-12,11,12);R(g,'#c94f5c',0,-1,12,14);L(g,'#fff8',1,0,-14,0,12);L(g,'#fff8',1,-12,-1,12,-1)}
  if(p==='l')for(let i=0;i<4;i++)for(let j=0;j<3;j++)E(g,j%2?'#ff9dc0':'#ffdbe8',-9+i*6,-8+j*7,4,5);if(p==='e')for(const x of[-7,0,7])P(g,'#ffc24a',x-3,11,x+3,11,x,1);if(p==='v'){R(g,'#ffffff18',-11,-12,8,24);E(g,'#ffd35a',0,-9,2.2)}g.restore()}
function ears(g,sp,F,B,I,t){const w=Math.sin(t*2.3)*.06;switch(sp){
  case'mouse':for(const s of[-1,1]){EO(g,F,s*10,-9,7.5,7.5);E(g,I,s*10,-9,4.6)}break;
  case'hare':for(const s of[-1,1]){EO(g,F,s*5,-18,3.8,11,s*(.18+w));E(g,I,s*5.2,-18,1.9,8,s*(.18+w))}break;
  case'cat':case'fox':for(const s of[-1,1]){PO(g,F,s*12,-3,s*11,-17,s*2,-10);P(g,I,s*10,-7,s*9.8,-13.5,s*5,-10)}break;
  case'bear':case'otter':case'badger':for(const s of[-1,1]){const q=sp==='otter'?3.6:5;EO(g,F,s*9,-9,q,q);E(g,I,s*9,-9,q*.55)}break;
  case'frog':for(const s of[-1,1])EO(g,F,s*7,-10,5.4,5.4);break;
  case'owl':for(const s of[-1,1])PO(g,F,s*12,-4,s*12,-16,s*4,-10);break;
  case'hedgehog':g.fillStyle='#6b4a3a';g.beginPath();for(let i=0;i<=18;i++){const a=Math.PI*.95+i/18*Math.PI*1.1,q=i%2?18:13;g.lineTo(Math.cos(a)*q,Math.sin(a)*q+1)}g.closePath();g.fill();ink(g);break;
  case'sheep':for(let i=0;i<9;i++){const a=i/9*TAU;E(g,INK,Math.cos(a)*11,Math.sin(a)*9-2,6.8)}for(let i=0;i<9;i++){const a=i/9*TAU;E(g,B,Math.cos(a)*11,Math.sin(a)*9-2,5.4)}for(const s of[-1,1])EO(g,F,s*14,0,5,2.8,s*.4);break;
  case'axolotl':for(const s of[-1,1])for(const a of[-.7,-.2,.3])L(g,I,3.4,s*10,a*8,s*(19+Math.sin(t*3+a*4)),a*16-3);break;
  case'moth':for(const s of[-1,1]){L(g,INK,1.6,s*4,-10,s*10,-20);for(let i=0;i<4;i++)L(g,I,1.8,s*(5.5+i*1.5),-12-i*2.4,s*(10+i*1.4),-11-i*2.6)}break;
  case'dragon':for(const s of[-1,1]){PO(g,I,s*9,-7,s*12,-18,s*4,-10);PO(g,F,s*12,0,s*20,-5,s*12,5)}break;
  case'moonling':for(let i=0;i<8;i++){const a=i/8*TAU+t*.2;P(g,I,Math.cos(a-.2)*13,Math.sin(a-.2)*12,Math.cos(a+.2)*13,Math.sin(a+.2)*12,Math.cos(a)*18,Math.sin(a)*17)}break}}
/* Head drawn around 0,0. lx, ly: where it looks. mood: calm, scared, happy, dizzy, sly */
function face(g,sp,F,B,I,lx,ly,mood,blink,away){
  if(sp==='ghost'){g.fillStyle=F;g.beginPath();g.moveTo(-13,12);g.lineTo(-13,-1);g.bezierCurveTo(-13,-17,13,-17,13,-1);g.lineTo(13,12);g.lineTo(8,8);g.lineTo(3,12);g.lineTo(-3,8);g.lineTo(-8,12);g.closePath();g.fill();ink(g)}
  else{EO(g,F,0,0,13.5,12)}
  if(away)return;const x=lx*3.4,y=ly*2;
  if(sp==='fox'){E(g,B,-7+x*.6,4+y,6,5);E(g,B,7+x*.6,4+y,6,5)}else if(sp==='badger'){R(g,B,-3.4+x,-11.6,6.8,12,3);E(g,B,-9+x*.5,4,4,5.4);E(g,B,9+x*.5,4,4,5.4);R(g,'#30303f',-9+x*.7,-9,4.6,14,2);R(g,'#30303f',4.4+x*.7,-9,4.6,14,2)}
  else if(sp==='owl'){E(g,B,-5+x,0+y,6.2,6.6);E(g,B,5+x,0+y,6.2,6.6)}else if(sp!=='ghost'&&sp!=='sheep'&&sp!=='duck'&&sp!=='moonling')E(g,B,x*1.1,5+y,7,4.8);
  const ex=sp==='frog'?7:5,ey=sp==='frog'?-9:-1.5+y,wh=sp==='badger'||sp==='mole'||sp==='sheep';
  for(const s of[-1,1]){const X=s*ex+x,Y=ey;if(mood==='dizzy'){L(g,wh?'#fff':INK,1.7,X-2.4,Y-2.4,X+2.4,Y+2.4);L(g,wh?'#fff':INK,1.7,X+2.4,Y-2.4,X-2.4,Y+2.4)}
    else if(blink||mood==='happy'){g.strokeStyle=wh?'#fff':INK;g.lineWidth=1.9;g.lineCap='round';g.beginPath();g.arc(X,Y+1.4,2.6,mood==='happy'?3.5:.3,mood==='happy'?5.9:2.8);g.stroke()}
    else{const q=mood==='scared'?3.7:sp==='mole'?2.3:3;E(g,'#fff',X,Y,q+.7,q+1.2);E(g,INK,X+lx*1.1,Y+ly*1.1,mood==='scared'?1.5:q*.76,mood==='scared'?1.6:q*.9);E(g,'#fff',X+lx*1.1-.9,Y+ly*1.1-1.2,.9);if(mood==='sly')P(g,F,X-4.4,Y-5,X+4.4,Y-5,X+(s<0?4.4:-1),Y-(s<0?.4:2.4),X-(s<0?1:4.4)*1,Y-(s<0?2.4:.4))}}
  if(sp==='duck'){PO(g,I,-6+x*1.3,4+y,6+x*1.3,4+y,3+x*1.3,8.4+y,-3+x*1.3,8.4+y)}else if(sp==='owl')PO(g,I,-2.6+x*1.2,2+y,2.6+x*1.2,2+y,x*1.2,6.6+y);
  else{if(sp!=='ghost'&&sp!=='frog'&&sp!=='moonling')E(g,sp==='mole'?I:INK,x*1.3,3+y,sp==='mole'?3.4:2,sp==='mole'?2.6:1.5);g.strokeStyle=sp==='sheep'?'#fff':INK;g.lineWidth=1.4;g.beginPath();if(mood==='scared')g.ellipse(x*1.2,7.6+y,2,2.2,0,0,TAU);else g.arc(x*1.2,5.2+y,2.8,.4,2.7);g.stroke()}
  if(sp==='cat')for(const s of[-1,1]){L(g,'#fff9',1,s*9+x,3,s*15+x,2);L(g,'#fff9',1,s*9+x,5,s*14.5+x,6.5)}
  if(mood!=='scared')for(const s of[-1,1])E(g,'#ff6f8a44',s*9+x*.7,3.4+y,2.4,1.6)}
/* Hats sit with their brim at 0,0, the top of the head. */
function hat(g,id,t){const w=Math.sin(t*3);switch(id){
  case'straw':EO(g,'#f0cf7a',0,1,16,4.4);PO(g,'#f5da90',-8,0,-7,-9,7,-9,8,0);R(g,'#d8434e',-8,-3,16,3);break;
  case'bobble':g.fillStyle='#4577d6';g.beginPath();g.arc(0,1,11.5,3.14,6.28);g.fill();ink(g);RO(g,'#fff',-12.5,-1,25,5,2.5);EO(g,'#fff',0,-12,4.4,4.4);break;
  case'flat':g.fillStyle='#8a7a5c';g.beginPath();g.ellipse(-1,-3,12.5,6.4,-.08,0,TAU);g.fill();ink(g);RO(g,'#6d5f45',2,-3,13,4,2);break;
  case'bow':EO(g,'#e84f7d',-7,-4,7,5,.4);EO(g,'#e84f7d',7,-4,7,5,-.4);EO(g,'#ff8bab',0,-4,3,3);break;
  case'leaf':L(g,'#4f6e2b',2,0,1,1,-7);EO(g,'#8cc152',6,-10,7,3.6,-.5+w*.08);break;
  case'party':PO(g,'#58b8e8',-8,1,0,-19,8,1);L(g,'#ffd76a',2.2,-5,-4,4,-7);L(g,'#fff',2.2,-2,-11,3,-12);EO(g,'#ff6f8a',0,-19,3,3);break;
  case'beret':EO(g,'#c93f52',-2,-3,13,6,-.12);L(g,INK,2,-2,-9,-1,-11.5);break;
  case'headband':RO(g,'#38a9b8',-12,0,24,4.4,2);star(g,'#ffd76a',0,2,5);break;
  case'chef':RO(g,'#fff',-8.5,-7,17,9,2);for(const x of[-6,6,0])EO(g,'#fff',x,-11,6,5.6);R(g,'#fff',-7,-10,14,6);break;
  case'top':EO(g,'#2d2838',0,1,14,3.6);RO(g,'#2d2838',-8.5,-16,17,17,2);R(g,'#d8434e',-8,-4,16,3.6);break;
  case'flower':for(let i=-2;i<3;i++){EO(g,['#ff8fb3','#ffd76a','#fff','#9fd3ff','#ff8fb3'][i+2],i*5.4,-1+Math.abs(i)*1.6,3.8,3.8);E(g,'#e2902e',i*5.4,-1+Math.abs(i)*1.6,1.3)}break;
  case'pot':PO(g,'#c96a3a',-7,0,-9,-10,9,-10,7,0);RO(g,'#dd7f4c',-10,-13,20,4.4,1.5);L(g,'#4f8a3a',2,0,-13,0,-19);EO(g,'#ff6f8a',0,-21,4,4);E(g,'#ffd76a',0,-21,1.6);break;
  case'acorn':g.fillStyle='#8a5a34';g.beginPath();g.ellipse(0,0,13,9,0,3.14,6.28);g.fill();ink(g);for(let i=-9;i<10;i+=4.5)L(g,'#6b4325',1.2,i,-1,i*.7,-6);L(g,'#6b4325',3,0,-9,1.4,-13);break;
  case'wizard':EO(g,'#5a3fb0',0,1,16,4.4);PO(g,'#6b4fd0',-9,0,-2,-14,6+w,-20,9,0);star(g,'#ffd76a',0,-6,3.4);break;
  case'earmuff':g.strokeStyle='#d8434e';g.lineWidth=3;g.beginPath();g.arc(0,10,14,3.6,5.82);g.stroke();for(const s of[-1,1])EO(g,'#fff',s*14,8,4.6,5.6);break;
  case'teacup':RO(g,'#fff',-8,-10,16,11,5);g.beginPath();g.arc(10,-5,3.4,-1.4,1.6);ink(g,2);L(g,'#58b8e8',1.8,-6,-6,6,-6);E(g,'#b8763a',0,-9.6,6.4,1.6);break;
  case'mush':g.fillStyle='#d8434e';g.beginPath();g.ellipse(0,0,16,13,0,3.14,6.28);g.fill();ink(g);for(const q of[[-8,-4,2.6],[1,-8,3],[9,-4,2.2]])E(g,'#fff',...q);break;
  case'candle':EO(g,'#c9a24a',0,1,9,3);RO(g,'#fff6df',-3.6,-12,7.2,13,2);E(g,'#ff9a3c',0,-16.5,2.8,4.6+w*.5);E(g,'#ffe27a',0,-15.6,1.5,2.6);break;
  case'antler':for(const s of[-1,1]){L(g,INK,4.6,s*5,1,s*9,-10,s*14,-16);L(g,INK,4.6,s*9,-9,s*4,-15);L(g,'#9a6a45',2.8,s*5,1,s*9,-10,s*14,-16);L(g,'#9a6a45',2.8,s*9,-9,s*4,-15)}E(g,'#8cc152',-13,-15,3,1.8,.5);break;
  case'snail':EO(g,'#f0cf9a',2,-1,11,3.4);EO(g,'#c9762f',-2,-7,7,7);g.beginPath();g.arc(-2,-7,3.6,0,4.6);ink(g,1.4);L(g,INK,1.5,11,-3,12+w*.6,-9);EO(g,'#fff',12+w*.6,-10,1.8,1.8);break;
  case'kettle':EO(g,'#d07b45',0,-6,10,8);PO(g,'#d07b45',9,-7,16,-12,14,-14,7,-10);g.beginPath();g.arc(0,-11,7,3.4,6);ink(g,2.4);E(g,'#fff7',-4,-9,2.4,3);break;
  case'halo':g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.ellipse(0,-10+w,10,3.6,0,0,TAU);g.stroke();g.strokeStyle='#ffe27a';g.lineWidth=3;g.stroke();break;
  case'crown':PO(g,'#ffd35a',-10,1,-11,-10,-5,-5,0,-13,5,-5,11,-10,10,1);for(const x of[-5,0,5])E(g,['#d8434e','#58b8e8'][Math.abs(x)&1],x,-2,1.6);break;
  case'jester':PO(g,'#7f5bd0',-10,2,-19,-6+w,-7,-11,0,-4);PO(g,'#ffcf4a',10,2,19,-6-w,7,-11,0,-4);PO(g,'#d8434e',-5,1,0,-19,5,1);for(const q of[[-19,-5+w],[19,-5-w],[0,-20]])EO(g,'#ffe27a',q[0],q[1],2.8,2.8);break;
  case'comet':{const a=t*1.6;for(let i=6;i--;)E(g,['#fff','#bfe9ff','#8fd0ff','#7aa8ff','#8f86ff','#b58bff'][i],Math.cos(a-i*.24)*16,-8+Math.sin(a-i*.24)*5,3.6-i*.5)}break;
  case'cake':RO(g,'#ffd9e6',-11,-6,22,8,2);RO(g,'#fff',-8,-13,16,8,2);RO(g,'#ffd9e6',-5,-19,10,7,2);EO(g,'#e84f5f',0,-21,2.6,2.6);for(const x of[-8,-3,3,8])E(g,'#d8434e',x,-3,1.5);break;
  case'moon':RO(g,'#3b3a8c',-11,-3,22,5,2);moonS(g,'#ffe9a0',0,-12,8);star(g,'#fff',-10,-7,3);star(g,'#fff',10,-7,3);break;
  case'turnip':EO(g,'#fff1f7',0,-6,10,9);g.save();g.beginPath();g.ellipse(0,-6,9.4,8.4,0,0,TAU);g.clip();R(g,'#c65aa0',-10,-16,20,9);g.restore();for(const a of[-.5,0,.5])EO(g,'#6fae48',a*10,-19,2.8,6,a);break;
  case'mask':EO(g,'#dfe6f2',-6,9,6.4,5,.15);EO(g,'#dfe6f2',6,9,6.4,5,-.15);E(g,INK,-6,9,2.8,2);E(g,INK,6,9,2.8,2);L(g,'#aab6cc',2,11,6,17,0);break}}
/* x,y is the middle of the feet circle. o: fx,fy,walk,move,mood,blink,t,cloak */
function critter(g,x,y,z,k,o){const S=SP[k.sp]||SP.cat,[F,B,I]=S,t=o.t||0,mv=o.move||0,b=Math.sin(o.walk||0),br=Math.sin(t*2.4)*.35;g.save();g.translate(x,y);g.scale(z,z);if(o.rot)g.rotate(o.rot);if(o.sx)g.scale(o.sx,o.sy);
  const lx=clamp(o.fx||0,-1,1),ly=clamp(o.fy??1,-1,1),away=ly<-.6,up=-Math.abs(b)*2.6*mv;
  E(g,INK,-5,8+(b>0?-3*mv:0),4.4,3.2);E(g,INK,5,8+(b<0?-3*mv:0),4.4,3.2);g.translate(0,up);
  if(o.cloak){g.fillStyle='#5b5578';g.beginPath();g.moveTo(-13,9);g.bezierCurveTo(-15,-10,-14,-34,0,-35);g.bezierCurveTo(14,-34,15,-10,13,9);g.closePath();g.fill();ink(g);if(!away){E(g,'#2b2545',lx*3,-19,8.4,8);for(const s of[-1,1])E(g,'#ffe9a0',s*3.4+lx*4,-19.5,1.7,2.2)}g.restore();return}
  if(k.sp==='fox'||k.sp==='cat'||k.sp==='otter'){const q=Math.sin(t*3)*3;g.lineCap='round';g.strokeStyle=INK;g.lineWidth=k.sp==='fox'?9:6;g.beginPath();g.moveTo(-lx*8,3);g.quadraticCurveTo(-lx*16-6,2,-lx*18-8,-7+q);g.stroke();g.strokeStyle=F;g.lineWidth-=3;g.stroke()}
  if(k.sp==='moth'||k.sp==='dragon')for(const s of[-1,1])EO(g,k.sp==='moth'?'#d9b98a':'#f2c14b',s*13,-4,8,k.sp==='moth'?10:6,s*(.5+Math.sin(t*9)*.16));
  const[cf,cc]=coatFill(g,k.coat,k.cc);
  EO(g,cf,0,-2+br*.4,11,12);pattern(g,cc[2],cc);if(k.coat==='velvet'&&!k.cc)PO(g,'#4e1232',-9,-8,-15,9,-4,10);
  for(const s of[-1,1])EO(g,k.cc?k.cc:cc[0],s*10.6,-3+b*s*2.4*mv,3.6,5.2,s*(.25+(o.arms?1.9:0)));
  g.translate(lx*1.6,-21+br+(o.nod||0));ears(g,k.sp,F,B,I,t);face(g,k.sp,F,B,I,lx,ly*.6,o.mood||'',o.blink,away);if(k.hat&&k.hat!=='none'){g.translate(lx*.8,k.sp==='ghost'?-13:-9.5);hat(g,k.hat,t)}g.restore()}
/* What people get turned into. Drawn about 26 wide, standing on 0,8. */
function form(g,x,y,z,id,o){const t=o?.t||0,b=Math.sin(t*2.2+x)*.03;g.save();g.translate(x,y);g.scale(z*(1+b),z*(1-b));if(o?.rot)g.rotate(o.rot);if(o?.legs){const q=Math.sin(o.walk||0)*3;E(g,INK,-5,10+Math.max(0,q)*-.8,3.6,2.6);E(g,INK,5,10+Math.min(0,q)*.8,3.6,2.6)}let ey=0;switch(id){
  case'cabbage':EO(g,'#7fb54a',0,-1,14,11);EO(g,'#a5d66a',-3,-2,9.5,9);EO(g,'#c9ec94',2,-1,7,7);ey=0;break;
  case'boot':PO(g,'#8a5a34',-7,-16,6,-16,6,-3,15,0,15,8,-8,8);R(g,INK,-8,6,23,3);L(g,'#ffe0a0',1.6,-2,-11,4,-10);L(g,'#ffe0a0',1.6,-2,-7,4,-6);ey=2;break;
  case'pumpkin':for(const s of[-8,8,0])EO(g,s?'#ee8a2e':'#f79a3c',s,-1,s?7.5:8.5,10);L(g,'#4f7a34',3.6,0,-11,2,-16);break;
  case'shroom':RO(g,'#fff3df',-6,-4,12,13,5);g.fillStyle='#d8434e';g.beginPath();g.ellipse(0,-3,15,14,0,3.14,6.28);g.fill();ink(g);for(const q of[[-8,-7,2.6],[1,-12,3],[9,-7,2.2]])E(g,'#fff',...q);ey=3;break;
  case'teapot':PO(g,'#58a8d8',11,-3,19,-11,20,-8,12,4);g.beginPath();g.arc(-13,-1,5.4,1.4,5);ink(g,3);EO(g,'#6cbde8',0,0,13,10);EO(g,'#6cbde8',0,-9,7,3);EO(g,'#ffd76a',0,-13,2.4,2.4);L(g,'#fff',1.8,-9,5,9,5);break;
  case'cactus':RO(g,'#c96a3a',-8,1,16,9,2);RO(g,'#5fa052',-6,-17,12,19,6);RO(g,'#5fa052',6,-10,8,5,2.5);RO(g,'#5fa052',10,-15,5,9,2.5);EO(g,'#ff8fb3',0,-18,3.6,3);ey=-7;break;
  case'cupcake':PO(g,'#e88a5a',-9,-1,9,-1,7,9,-7,9);for(const q of[[0,-4,12,6],[0,-10,9,5],[0,-15,5,4]])EO(g,'#ffd0e2',...q);EO(g,'#e84f5f',0,-19,3,3);ey=3;break;
  case'jelly':g.globalAlpha=.9;PO(g,'#ef5b86',-13,8,-9,-9,-5,-13,5,-13,9,-9,13,8);g.globalAlpha=1;L(g,'#ffc0d2',2.6,-7,-6,-9,3);ey=0;break;
  case'pine':for(const a of[-.7,0,.7])EO(g,'#5fa052',a*8,-17,3,7,a);EO(g,'#f2b93a',0,-1,10,11);for(let i=-6;i<7;i+=6){L(g,'#c98a1b',1.1,i-4,-9,i+4,8);L(g,'#c98a1b',1.1,i+4,-9,i-4,8)}break;
  case'globe':RO(g,'#8a5a34',-10,4,20,6,2);EO(g,'#cfeaff',0,-5,12,12);P(g,'#5fa052',-6,3,0,-11,6,3);E(g,'#fff',0,3,9,2.4);for(let i=0;i<6;i++)E(g,'#fff',Math.sin(i*2.1+t)*8,-13+((i*4+t*7)%16),1.1);ey=-3;break;
  case'gnome':EO(g,'#4577d6',0,4,9,7);EO(g,'#ffd9b8',0,-4,6.6,6);PO(g,'#fff',-7,-3,7,-3,0,8);PO(g,'#d8434e',-8,-6,1,-22,8,-6);ey=-5;break;
  case'clock':for(const s of[-1,1])EO(g,'#ffcf4a',s*7,-13,5,4,s*.6);EO(g,'#e84f5f',0,-1,12,12);E(g,'#fff',0,-1,9);L(g,INK,1.7,0,-1,Math.cos(t*2)*6,-1+Math.sin(t*2)*6);ey=1;break;
  case'pie':EO(g,'#c98a4a',0,4,15,6);EO(g,'#eebb70',0,0,14,7);for(const x of[-6,0,6])L(g,'#b97434',1.6,x-2,-4,x+2,3);{const n=Math.sin(t*4)*2;L(g,'#fff',1.8,8,-12+n,8,-19+n,13,-20+n);E(g,'#fff',6.6,-12+n,2.2,1.7)}break;
  case'disco':EO(g,'#c9d3ea',0,-3,12,12);for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(i*i+j*j<6)R(g,['#fff','#ffb3dc','#a8d8ff','#fff1a0','#b8b0ff'][(i*3+j+20+(t*4|0))%5],i*4.6-1.8,j*4.6-4.8,3.6,3.6);break;
  case'smudge':RO(g,'#3b3a8c',-10,-7,20,16,4);RO(g,'#5b5ab8',-5,-12,10,6,1.5);EO(g,'#8a5a34',0,-14,4,2.6);R(g,'#ffffff30',-7,-4,3,10,1.5);break;
  default:for(const a of[-.55,0,.55])EO(g,a?'#6fae48':'#8cc152',a*9,-17,3.2,8,a);g.fillStyle='#fff1f7';g.beginPath();g.moveTo(-13,-4);g.bezierCurveTo(-13,-14,13,-14,13,-4);g.bezierCurveTo(13,5,4,6,0,12);g.bezierCurveTo(-4,6,-13,5,-13,-4);g.fill();ink(g);g.save();g.clip();R(g,'#c65aa0',-14,-16,28,9);E(g,'#c65aa0',-7,-7,6,3);E(g,'#c65aa0',6,-7,7,3.4);g.restore();ey=0}
  if(id!=='pie'||1)for(const s of[-1,1]){if(o?.blink)L(g,INK,1.6,s*4-2,ey,s*4+2,ey);else{E(g,'#fff',s*4,ey,2.7,3.2);E(g,INK,s*4+(o?.fx||0),ey+.4,1.5,1.9)}}g.restore()}
const BUB={clear:['#d8f4ff','#8fd6ff'],pink:['#ffd3e6','#ff8fbf'],mint:['#d0fbe4','#66d9a6'],honey:['#ffeab0','#f2b23a'],swirl:['#e8dcff','#9a7bf0'],fish:['#c8ecff','#3f9fd8'],stripe:['#fff','#f0596a'],storm:['#c2cbe0','#5b6b94'],galaxy:['#5a4aa8','#c79bff'],oil:['#d6f5ff','#ff9de0'],amber:['#ffd08a','#c97a1b']};
function bubble(g,x,y,r,id,t){const c=BUB[id]||BUB.clear,w=Math.sin(t*6)*.04;g.save();g.translate(x,y);g.scale(1+w,1-w);g.globalAlpha=.34;E(g,c[0],0,0,r);g.globalAlpha=.95;if(id==='stripe')for(let i=0;i<3;i++){g.strokeStyle=['#f0596a','#58b8e8','#ffd35a'][i];g.lineWidth=r*.16;g.beginPath();g.ellipse(0,0,r*(.25+i*.27),r*.96,t*.8,0,TAU);g.stroke()}
  if(id==='swirl'||id==='galaxy'){g.strokeStyle=c[1];g.lineWidth=r*.11;g.beginPath();for(let i=0;i<26;i++){const a=i*.42+t*2,q=i/26*r*.9;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.stroke();if(id==='galaxy')for(let i=0;i<5;i++)star(g,'#fff',Math.cos(i*2.4+t)*r*.6,Math.sin(i*1.7+t)*r*.6,r*.13)}
  if(id==='fish'){const a=t*1.5;for(const k of[0,3.1]){const X=Math.cos(a+k)*r*.5,Y=Math.sin(a*2+k)*r*.3,d=-Math.sin(a+k)>0?1:-1;E(g,'#ff9a3c',X,Y,r*.2,r*.13);P(g,'#ff9a3c',X-d*r*.16,Y,X-d*r*.34,Y-r*.12,X-d*r*.34,Y+r*.12)}}
  if(id==='storm')L(g,'#ffe27a',r*.12,-r*.1,-r*.5,-r*.25,0,r*.12,0,-r*.05,r*.5);
  g.strokeStyle=c[1];g.lineWidth=Math.max(1.6,r*.1);if(id==='oil'){const q=g.createLinearGradient(-r,-r,r,r);q.addColorStop(0,'#ff8fd0');q.addColorStop(.35,'#ffe27a');q.addColorStop(.65,'#7af0c0');q.addColorStop(1,'#8fa8ff');g.strokeStyle=q}g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.globalAlpha=.9;E(g,'#fff',-r*.4,-r*.45,r*.2,r*.12,-.7);g.restore()}
/* One little trail mark, a from 1 to 0 as it fades. */
const TCOL={dots:['#ffd76a','#ff8fb3','#8fd6ff'],leaf:['#8cc152','#d98b3a','#c9a24a'],snow:['#fff','#dff2ff'],bubble:['#bfe9ff','#e4f7ff'],petal:['#ffb3cf','#ffdbe8'],star:['#ffe27a','#fff6c9'],note:['#c9b8ff','#fff'],heart:['#ff6f9a','#ffa3bf'],spark:['#ffb03c','#fff0a0'],moon:['#ffe9a0','#cfd4ff'],rainbow:['#ff6f7a','#ffb04a','#ffe56a','#7ad98a','#6ab8ff','#b48aff'],comet:['#fff','#9fe0ff','#8f9cff'],dash:['#c79bff','#e6d3ff']};
function mark(g,id,x,y,s,a,n){const C=TCOL[id];if(!C)return;const c=C[n%C.length];g.globalAlpha=Math.min(1,a*1.4);const r=s*(.5+a*.6);switch(id){case'leaf':case'petal':E(g,c,x,y,r*1.3,r*.7,n+a*3);break;case'star':case'spark':star(g,c,x,y,r*1.4,id==='spark'?4:5,id==='spark'?.25:.45);break;case'heart':heart(g,c,x,y,r*1.1);break;case'moon':moonS(g,c,x,y,r*1.2);break;case'note':L(g,c,1.5,x+r*.7,y,x+r*.7,y-r*2.4,x+r*1.7,y-r*2);E(g,c,x,y,r*.9,r*.7);break;case'bubble':g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.arc(x,y,r*1.1,0,TAU);g.stroke();break;default:E(g,c,x,y,r*(id==='rainbow'||id==='comet'?1.5:1))}g.globalAlpha=1}
/* Victory dances return offset, turn and stretch. */
function dance(id,t){const s=Math.sin,b=Math.abs(s(t*6));switch(id){case'sway':return{x:s(t*4)*6,rot:s(t*4)*.18};case'spin':return{sx:Math.cos(t*7),sy:1};case'hop':return{x:s(t*5)*11,y:-Math.abs(s(t*10))*9};case'wobble':return{rot:s(t*13)*.16,y:-b*3};case'flip':{const q=(t*1.1)%1;return{y:-s(q*3.14)*26,rot:q*TAU}}case'stretch':{const q=s(t*7);return{sx:1-q*.2,sy:1+q*.24}}case'float':return{y:-14+s(t*2)*5,rot:s(t*1.4)*.12};case'hopscotch':{const q=t*4|0;return{x:[-9,0,9,0][q%4],y:-Math.abs(s(t*12.56))*12}}default:return{y:-b*11,sx:1+(.5-b)*.12,sy:1-(.5-b)*.12}}}
const NPCHAT={Pim:'bobble',Barlo:'flat',Ottie:'flower',Juno:'bow',Croke:'top',Dilly:'beret',Mosk:'earmuff',Wren:'none',Quill:'none',Fenna:'headband',Tibbs:'none',Bram:'acorn'};

/* ==== Places ==== */
const TH={
hall:{f:['#a9764c','#9d6c44'],top:'#5b3f63',front:'#7a5480',edge:'#8f6a94',low:'#e8dcc0',lowF:'#b59a6e',bush:'#4f9a57',kind:'wood',acc:'#c9485b'},
maze:{f:['#6fa851','#67a04b'],top:'#2f6b46',front:'#24563a',edge:'#458a5a',low:'#cfd3da',lowF:'#8f97a6',bush:'#8cc152',kind:'grass',acc:'#ffd76a'},
pond:{f:['#eef4fb','#e6eef8'],top:'#6b5a78',front:'#85708f',edge:'#fdfeff',low:'#b98a5e',lowF:'#7d5838',bush:'#5f9f92',kind:'snow',acc:'#a8dcf5'},
market:{f:['#8b7f9a','#82768f'],top:'#4a3c62',front:'#5d4c78',edge:'#6f5d8c',low:'#e06a5a',lowF:'#8a5a34',bush:'#5a9a5f',kind:'cobble',acc:'#ffd76a'},
glass:{f:['#c3cfae','#b8c5a2'],top:'#566b52',front:'#6d8467',edge:'#86a07e',low:'#c96a3a',lowF:'#8f4522',bush:'#3f8f4c',kind:'tile',acc:'#ff8fb3'},
train:{f:['#8f3f4d','#863a48'],top:'#26324f',front:'#34456b',edge:'#c9a24a',low:'#3f7f86',lowF:'#2a585e',bush:'#c9a46a',kind:'carpet',acc:'#ffd76a'},
theatre:{f:['#b5525e','#aa4a57'],top:'#3f2747',front:'#573562',edge:'#d9ab4a',low:'#8f2f45',lowF:'#5f1c30',bush:'#4f7f8f',kind:'carpet',acc:'#ffd76a'},
mirror:{f:['#cfc6e6','#8f84b8'],top:'#3c3570',front:'#544a92',edge:'#8a7fd0',low:'#f0b84a',lowF:'#a87620',bush:'#58a89a',kind:'check',acc:'#bff2ff'},
ball:{f:['#d9cdf0','#6a5a9f'],top:'#2a2456',front:'#3f3778',edge:'#ffd35a',low:'#fff4dc',lowF:'#c9a24a',bush:'#4f8f7a',kind:'check',acc:'#ffd35a'}};
const hash=(a,b)=>{let h=a*374761393+b*668265263;h=(h^h>>13)*1274126177;return((h^h>>16)>>>0)/4294967296};
const MS=1.6;let mapPic={};
function bushArt(g,c,x,y,s){E(g,'#0002',x,y+13*s,18*s,6*s);for(const q of[[-9,3,11],[9,3,11],[0,-5,12],[0,6,12]]){E(g,INK,x+q[0]*s,y+q[1]*s,(q[2]+1.5)*s);}for(const q of[[-9,3,11],[9,3,11],[0,-5,12],[0,6,12]])E(g,c,x+q[0]*s,y+q[1]*s,q[2]*s);const l=shade(c,.22);for(const q of[[-8,-2,4],[4,-9,5],[9,2,3]])E(g,l,x+q[0]*s,y+q[1]*s,q[2]*s,q[2]*.7*s);for(const q of[[-3,2],[8,7],[-11,7]])E(g,'#ffffffb0',x+q[0]*s,y+q[1]*s,1.4*s)}
function paintMap(m){if(mapPic[m.id])return mapPic[m.id];for(const k in mapPic)delete mapPic[k];
  const K=T.tile,c=document.createElement('canvas');c.width=m.w*K*MS;c.height=m.h*K*MS;const g=c.getContext('2d');g.scale(MS,MS);const H=TH[m.id],A=(x,y)=>at(m,x,y);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const X=x*K,Y=y*K,h=hash(x,y),t=A(x,y);g.fillStyle=H.f[(x+y)&1];g.fillRect(X,Y,K+.5,K+.5);
    if(H.kind==='wood'){g.fillStyle='#0000000f';for(let i=0;i<4;i++)g.fillRect(X,Y+i*10,K,1.2);g.fillRect(X+(h*30|0),Y+(h*4|0)*10,1.2,10)}
    if(H.kind==='grass'){for(let i=0;i<3;i++){const q=hash(x*3+i,y*7);L(g,'#5a9143',1.4,X+q*36,Y+hash(y,x+i)*36+4,X+q*36+2,Y+hash(y,x+i)*36)}if(h>.93){E(g,'#fff',X+20,Y+20,2.6);E(g,'#ffd76a',X+20,Y+20,1.2)}}
    if(H.kind==='snow'&&h>.7)E(g,'#d5e2f0',X+h*30,Y+hash(y,x)*34,6,2.6);
    if(H.kind==='cobble'){for(let i=0;i<2;i++)for(let j=0;j<2;j++)R(g,hash(x*2+i,y*2+j)>.5?'#968aa6':'#786c86',X+i*20+1.5,Y+j*20+1.5,17,17,6)}
    if(H.kind==='tile'){g.strokeStyle='#0000001a';g.lineWidth=1.2;g.strokeRect(X,Y,K,K);if(h>.86)E(g,'#8fae6a',X+20,Y+24,9,5)}
    if(H.kind==='carpet'){if((x+y)%2)P(g,'#ffffff12',X+20,Y+8,X+32,Y+20,X+20,Y+32,X+8,Y+20)}
    if(H.kind==='check'){g.fillStyle='#ffffff18';g.fillRect(X+3,Y+3,K-6,2)}
    if(t==='~'){g.fillStyle=(x+y)&1?'#a9dcf2':'#a2d6ee';g.fillRect(X,Y,K+.5,K+.5);if(h>.55)L(g,'#ffffffb0',1.6,X+8,Y+24,X+20,Y+12);if(h<.12)L(g,'#7fbedb',1.4,X+6,Y+10,X+18,Y+20,X+30,Y+17)}}
  /* a rug or two, so rooms read differently */
  if(m.id==='hall'){g.globalAlpha=.75;R(g,'#a83a50',6*K+8,10*K+10,8*K-16,6*K-20,14);R(g,'#e8c06a',6*K+16,10*K+18,8*K-32,6*K-36,10);R(g,'#b5455a',6*K+21,10*K+23,8*K-42,6*K-46,8);g.globalAlpha=1}
  if(m.id==='pond'){g.strokeStyle='#dbeefa';g.lineWidth=5;for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(A(x,y)==='~')for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(A(x+a,y+b)==='.'){g.beginPath();a?(g.moveTo((x+(a>0))*K,y*K),g.lineTo((x+(a>0))*K,y*K+K)):(g.moveTo(x*K,(y+(b>0))*K),g.lineTo(x*K+K,(y+(b>0))*K));g.stroke()}}
  /* shadows, then walls and furniture */
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const t=A(x,y),X=x*K,Y=y*K;if(t==='#'&&A(x,y+1)!=='#'&&y<m.h-1){const q=g.createLinearGradient(0,Y+K,0,Y+K+14);q.addColorStop(0,'#0004');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(X,Y+K,K,14)}if(t==='#'&&A(x+1,y)!=='#'&&x<m.w-1){g.fillStyle='#0000001c';g.fillRect(X+K,Y,6,K)}if(t==='o'&&A(x,y+1)!=='o'){g.fillStyle='#0003';g.fillRect(X+2,Y+K-4,K-2,8)}}
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const t=A(x,y),X=x*K,Y=y*K,h=hash(x,y);
    if(t==='#'){const lo=A(x,y+1)!=='#'&&y<m.h-1;g.fillStyle=H.top;g.fillRect(X,Y,K+.5,K+.5);
      if(m.id==='maze'){for(let i=0;i<5;i++)E(g,i%2?'#3a7a50':'#28603e',X+hash(x*5+i,y)*K,Y+hash(y*5+i,x)*K,7,5);if(h>.8)E(g,'#ff8fb3',X+h*30,Y+12,2.6)}
      if(lo){g.fillStyle=H.front;g.fillRect(X,Y+K-17,K+.5,17);g.fillStyle='#ffffff14';g.fillRect(X,Y+K-17,K+.5,2.5);if(H.kind==='wood'&&x%2)R(g,H.acc,X+12,Y+K-13,16,9,1.5);if(m.id==='train'&&h>.2){R(g,'#ffe9a0',X+7,Y+K-14,26,9,3)}if(m.id==='theatre')P(g,H.edge,X,Y+K-17,X+K,Y+K-17,X+K/2,Y+K-8);if(m.id==='ball'&&x%2)star(g,H.edge,X+20,Y+K-8,5);if(m.id==='mirror')R(g,'#bff2ff55',X+10,Y+K-14,20,11,5)}
      g.fillStyle=H.edge;if(A(x,y-1)!=='#'&&y)g.fillRect(X,Y,K+.5,m.id==='pond'?9:3);if(A(x-1,y)!=='#'&&x)g.fillRect(X,Y,2.5,K-(lo?17:0));if(A(x+1,y)!=='#'&&x<m.w-1)g.fillRect(X+K-2.5,Y,2.5,K-(lo?17:0));if(lo)g.fillRect(X,Y+K-19,K+.5,2.5)}
    if(t==='o'){const d=A(x,y+1)!=='o',l=A(x-1,y)!=='o',r=A(x+1,y)!=='o',u=A(x,y-1)!=='o';g.fillStyle=INK;g.fillRect(X+(l?2:0),Y+(u?2:0),K-(l?2:0)-(r?2:0)+.5,K-(u?2:0)-(d?1:0)+.5);if(d){g.fillStyle=H.lowF;g.fillRect(X+(l?3.5:0),Y+K-13,K-(l?3.5:0)-(r?3.5:0)+.5,10.5)}
      const x0=X+(l?3.5:0),w0=K-(l?3.5:0)-(r?3.5:0)+.5,y0=Y+(u?3.5:0),h0=(d?K-13:K+.5)-(u?3.5:0);g.fillStyle=H.low;g.fillRect(x0,y0,w0,h0);
      if(m.id==='market'){for(let i=0;i<2;i++){g.fillStyle='#fff1d6';g.fillRect(X+i*20+4,y0,10,h0)}}
      else if(m.id==='train'||m.id==='theatre'){g.fillStyle='#ffffff20';g.fillRect(x0+3,y0+3,w0-6,6);if(m.id==='theatre')L(g,'#0003',1.4,X+20,y0,X+20,y0+h0)}
      else if(m.id==='pond'){for(let i=0;i<2;i++){E(g,'#8f6238',X+11+i*18,Y+16,8,6.4);E(g,'#d9ab78',X+11+i*18,Y+16,5.4,4)}}
      else if(m.id==='maze'||m.id==='glass'){if(m.id==='maze'){E(g,'#7fc6e8',X+20,Y+18,12,9);E(g,'#d5f1ff',X+17,Y+15,4,2)}else form(g,X+20,Y+12,.7,'cactus',{t:0})}
      else{if(h>.62)form(g,X+20,Y+12,.62,h>.8?'cupcake':'teapot',{t:0,blink:1});else if(h>.34){E(g,'#fff',X+20,Y+15,9,6);E(g,H.acc,X+20,Y+14,5,3)}else{R(g,'#fff6df',X+18,Y+4,4,10,1);E(g,'#ffb03c',X+20,Y+2,2,3.4)}}}
    if(t==='g'){E(g,'#0002',X+20,Y+34,20,5);R(g,'#e6fbff70',X+1,Y+4,K-2,K-10,3);g.strokeStyle='#f4ffff';g.lineWidth=2.4;rr(g,X+1.5,Y+4,K-3,K-10,3);g.stroke();L(g,'#fffc',2.4,X+9,Y+26,X+22,Y+10);L(g,'#fff8',2,X+17,Y+28,X+27,Y+15);R(g,'#7f9a78',X,Y+K-8,K+.5,6,1)}
    if(t==='t'){E(g,'#0003',X+20,Y+32,11,4);R(g,INK,X+16,Y+4,8,28,2);R(g,'#8a6fd1',X+17.5,Y+5,5,26,1.5)}
    if(t>='A'&&t<='C'){const q={A:'#8ff0ff',B:'#ffb3ec',C:'#c9ff9a'}[t];E(g,'#0003',X+20,Y+24,18,12);E(g,'#ffd35a',X+20,Y+21,17,14);E(g,INK,X+20,Y+21,15,12);E(g,q,X+20,Y+21,13.4,10.6);L(g,'#fffc',2.4,X+13,Y+24,X+22,Y+14)}}
  return mapPic[m.id]=c}
/* Small picture of a map for the voting cards. */
function miniMap(c,m){const g=c.getContext('2d'),k=Math.floor(Math.min(c.width/m.w,c.height/m.h)),H=TH[m.id],ox=(c.width-m.w*k)/2,oy=(c.height-m.h*k)/2;g.fillStyle=H.top;g.fillRect(0,0,c.width,c.height);for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const t=at(m,x,y);g.fillStyle=t==='#'?H.top:t==='o'?H.low:t==='b'?H.bush:t==='~'?'#a9dcf2':t==='g'?'#eaffff':t==='t'?'#ffd76a':t==='1'?'#e8505b':t==='2'?'#4d8dea':t>='A'&&t<='C'?'#8ff0ff':H.f[(x+y)&1];g.fillRect(ox+x*k,oy+y*k,k+.6,k+.6)}}
/* ==== Save, sound, small helpers ==== */
const $=i=>document.getElementById(i),KEY='turnip-trick-save',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let v,canSave=true;function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}v=cleanSave(o);fillGoals(v);if(!v.shelf.length)restock(v)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(v));canSave=true}catch{canSave=false}}
let AC=null,out=null,mus=null;
function audio(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=v.mute?0:.5;const c=AC.createDynamicsCompressor();out.connect(c);c.connect(AC.destination);mus=AC.createGain();mus.gain.value=.34;mus.connect(out)}catch{AC=null}}
function tone(f,d,o){if(!AC||v.mute||AC.state!=='running')return;try{o=o||{};const t=AC.currentTime+(o.at||0),n=AC.createOscillator(),a=AC.createGain();n.type=o.w||'triangle';n.frequency.setValueAtTime(f,t);if(o.to)n.frequency.exponentialRampToValueAtTime(o.to,t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(o.v||.2,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(a);a.connect(o.bus||out);n.start(t);n.stop(t+d+.05)}catch{}}
let nb=null;function hiss(d,o){if(!AC||v.mute||AC.state!=='running')return;try{o=o||{};if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const b=nb.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=AC.currentTime+(o.at||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();n.buffer=nb;n.loop=true;f.type='bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f||900,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);a.gain.setValueAtTime(o.v||.2,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f);f.connect(a);a.connect(out);n.start(t);n.stop(t+d)}catch{}}
const N=n=>261.63*Math.pow(2,n/12),PENT=[0,2,4,7,9,12,14,16,19,21,24,26,28];
const chord=(a,gap,d,o)=>a.forEach((n,i)=>tone(N(n),d,{...o,at:(o?.at||0)+i*gap}));
const SFX={button:c=>{tone(N(12+PENT[Math.min(c-1,12)]),.13,{v:.13});if(c%5===0)chord([24,28,31],.05,.18,{v:.12})},poof:()=>{hiss(.42,{f:1500,to:240,v:.32});tone(330,.36,{to:90,v:.17,w:'sine'})},tick:()=>tone(N(28),.09,{v:.06,w:'sine'}),dust:()=>chord([15,18,22],.06,.22,{v:.12,w:'sine'}),red:()=>chord([12,18],.09,.26,{v:.17,w:'square'}),point:()=>{tone(N(7),.1,{v:.16});tone(N(14),.16,{v:.16,at:.08})},fire:()=>{tone(240,.24,{to:700,v:.24,w:'sine'});hiss(.12,{f:700,v:.14})},pop:()=>tone(900,.07,{to:300,v:.12,w:'sine'}),draw:()=>tone(N(0),.36,{to:N(9),v:.16,w:'sawtooth'}),raise:()=>chord([10,13,16,19],.07,.22,{v:.14,w:'sine'}),horn:()=>chord([7,12,16],.1,.3,{v:.15}),hero:()=>chord([12,16,19,24],.07,.32,{v:.2}),oops:()=>chord([7,4,0],.13,.3,{v:.18,w:'square'}),trick:n=>{hiss(.3,{f:2400,to:500,v:.2});chord([12,16,19,24].map(q=>q+Math.min(n,5)*2),.05,.2,{v:.15})},find:()=>chord([12,19,24,28,31],.07,.36,{v:.18}),dodge:()=>{hiss(.2,{f:500,to:3000,v:.22});chord([16,19,24,28],.06,.34,{v:.2})},win:()=>chord([0,4,7,12,16,19,24],.09,.5,{v:.2}),big:()=>{chord([0,4,7,12,16,19,24,28,31,36],.075,.7,{v:.22});chord([12,16,19],0,1.6,{v:.14,at:.8});tone(N(-12),1.6,{v:.2,at:.8})},lose:()=>chord([7,6,5,2],.17,.4,{v:.15}),level:()=>chord([0,7,12,16,19,24],.07,.5,{v:.19}),seal:()=>{hiss(.09,{f:200,v:.5});chord([19,24],.08,.4,{v:.17,at:.05})},click:()=>tone(N(16),.05,{v:.07}),door:()=>chord([0,-5],.08,.12,{v:.08,w:'square'}),warp:()=>tone(400,.24,{to:1300,v:.14,w:'sine'}),count:i=>tone(N(12+PENT[Math.min(i,12)]),.06,{v:.06}),box:r=>{r>=3?SFX.big():r===2?chord([0,7,12,16,19,24,28],.07,.5,{v:.2}):chord([12,16,19].slice(0,r+2),.07,.3,{v:.17})},tunnel:()=>hiss(1.4,{f:180,to:90,v:.4}),bell:()=>chord([24,24,24],.34,.6,{v:.14,w:'sine'})};
const buzz=n=>{try{if(AC&&!calm&&!v.mute)navigator.vibrate&&navigator.vibrate(n)}catch{}};
/* A small waltz that gets busier as more people are turned. */
const TUNE=[[0,7,12,3,7,12],[5,12,17,8,12,17],[-2,5,10,2,5,10],[3,10,15,7,10,15],[0,7,12,3,7,12],[8,15,20,12,15,20],[7,14,19,11,14,17],[0,7,15,12,7,3]];let mNext=0,mStep=0;
setInterval(()=>{if(!AC||v.mute||document.hidden||AC.state!=='running')return;const play=mode==='play'&&s,q=play?s.down/s.quota:0,b=.2-.05*q;if(mNext<AC.currentTime)mNext=AC.currentTime+.05;while(mNext<AC.currentTime+.3){const bar=TUNE[(mStep/6|0)%8],i=mStep%6,at=mNext-AC.currentTime;if(i===0)tone(N(bar[0]-24),.5,{v:.24,bus:mus,at,w:'sine'});if(i%2===0||q>.35)tone(N(bar[i]-12),.22,{v:.1,bus:mus,at});if(!play&&i%3===0&&(mStep/6|0)%2)tone(N(bar[(i+2)%6]),.4,{v:.07,bus:mus,at,w:'sine'});if(play&&q>.55&&i%2)tone(N(bar[0]+12),.08,{v:.05,bus:mus,at,w:'square'});mNext+=b;mStep++}},110);

/* ==== What people say ==== */
const SAY={saw:['I saw {n} do it!','{n}! I saw you!','It was {n}, right there!'],think:['I think it was {n}…','Was that {n}?','It looked like {n} to me.'],dust:['{n} has purple dust on!','Why is {n} so sparkly?'],accuse:['Watch out for {n}!','Stay away from {n}!','It’s {n}, I’m sure.'],lie:['Hmm, {n} looks guilty.','I saw {n} near there…','My bet is {n}.'],turnip:['Oh no, {n} is a turnip!','Poor {n}…','Is that {n}?!'],poof:['Did you hear that?','What was that poof?','That came from over there.'],worry:['I don’t like this.','Stay together, please.','Is anyone else shaking?'],group:['Can I walk with you?','Safer together.','Wait for me, {n}!'],horn:['The horn! Get the horn!','I’ll get it!'],hero:['I’ve got the horn!','Right. My turn.'],stop:['Hold still, {n}!','Got you, {n}!'],deny:['Me? Never!','What? It wasn’t me!','You’ve got the wrong one!'],agree:['I thought so too.','Yes! Get {n}!'],doubt:['{n}? Really?','Are you sure?'],wiggle:['The turnip says it was {n}!','It’s wiggling at {n}!']};
const CHAT={Pim:['I’ll stay by the wall, thanks.','Is it me or is it dark?'],Barlo:['Nobody panic. I’m in charge.','Back straight, everyone.'],Fenna:['I’m watching all of you.','Interesting…'],Ottie:['Hello again, {n}!','Best party all week!'],Mosk:['Who’s there? Oh. Hello.','Is this the kitchen?'],Quill:['Mind the spikes.','I counted. We’re one short.'],Juno:['Quick, let’s keep moving.','I can hear everything.'],Croke:['So anyway, as I was saying…','Lovely evening for it.'],Tibbs:['Hm.','I work alone.'],Wren:['I never forget a face.','Whoever it is will slip up.'],Dilly:['Ooh, buttons!','Follow me! Or don’t!'],Bram:['Stand behind me.','I’m not scared.']};
const pickOf=a=>a[Math.random()*a.length|0],nameOf=j=>j===0?'the one in the '+lookOf('coat:'+v.eq.coat).name.toLowerCase():s.chars[j]?.name||'someone';
function line(i,w,j){const n=s.chars[i].name;let t=pickOf(w==='chat'?CHAT[n]:SAY[w]||['…']).replace('{n}',nameOf(j));return t[0].toUpperCase()+t.slice(1)}

/* ==== Stage ==== */
const stage=$('stage'),cv=$('c'),g=cv.getContext('2d');
let s=null,mode='home',sc=1,vw=400,vh=800,cam={x:0,y:0},shake=0,slow=0,clock=0,last=0,acc=0,stick=null,keys={},tap=null,seen='',bits=[],marks=[],floats=[],says=[],ghosts=[],anim=[],arrows=[],eyes=[],eyeT=0,trailT=0,endT=0,poly=[],turnSeen={},coach='',coachT=0,step0={},ptrack=null,lampPic=null,lampKey='',banner=0,hudT=0,flashA=0;
/* A phone always shows 400 across. A wider window shows more of the map and fills up. */
function size(){const w=Page.innerWidth,h=Page.innerHeight,r=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(3.4e6/(w*h))));stage.classList.toggle('wide',w>h*.85&&w>620);cv.width=Math.round(w*r);cv.height=Math.round(h*r);sc=w>h*.6?cv.height/667:cv.width/400;vw=cv.width/sc;vh=cv.height/sc}
function fit(){const n=Page.innerWidth+'x'+Page.innerHeight+'x'+devicePixelRatio;if(n!==seen){seen=n;size();if(s)snap()}}
const lim=(q,a,view,pad0,pad1)=>a+pad0+pad1<view?(a-view)/2+(pad1-pad0)/2:clamp(q,-pad0,a-view+pad1);
/* How much of the screen the bars cover, in game units: the portraits, count and one line of talk above; the hint and the button below. */
let padT=190,padB=150;function bars(){const k=stage.clientWidth/vw,n=$('need').getBoundingClientRect(),top=stage.getBoundingClientRect().top;if(n.height)padT=(n.bottom-top+50)/k;padB=136/k}
/* The camera may run past the map's edge, just far enough that nobody ends up behind the bars. It also leans toward people near enough to act on. */
function aim(){const y=mode==='ending'&&focus>=0?(s.chars[focus]):s.chars[0],K=T.tile;let X=lim(y.x-vw/2,s.map.w*K,vw,0,0),Y=lim(y.y-padT-(vh-padT-padB)*.52,s.map.h*K,vh,padT,padB);const keep=o=>{X=clamp(X,o.x+26-vw,o.x-26);Y=clamp(Y,o.y+32+padB-vh,o.y-52-padT)};
  if(mode==='play'){const q=s.chars.filter(o=>o.i&&!o.out&&s.vis[o.i]&&hyp(o.x-y.x,o.y-y.y)<T.pointRange).sort((a,b)=>(a.i===s.tgt)-(b.i===s.tgt)||hyp(b.x-y.x,b.y-y.y)-hyp(a.x-y.x,a.y-y.y));for(const o of q)keep(o)}keep(y);return[X,Y]}let focus=-1;
function snap(){bars();const a=aim();cam.x=a[0];cam.y=a[1]}
const SUIT=['#ffd76a','#ff8fb3','#8fd6ff','#9be38a','#c9a5ff','#fff'];
function burst(x,y,n,cols,sp,o){if(calm){n=Math.min(n,8);sp*=.4}for(let i=0;i<n&&bits.length<230;i++){const a=Math.random()*TAU,q=sp*(.35+Math.random()*.9);bits.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-(o?.up||0),g:o?.g??0,t:(o?.t||.6)*(.6+Math.random()*.6),m:o?.t||.6,c:cols[i%cols.length],r:(o?.r||3)*(.6+Math.random()*.8),k:o?.k||0,a:Math.random()*6})}}
const puff=(x,y,cols)=>{burst(x,y-6,16,cols||['#e9d4ff','#c79bff','#fff'],110,{r:6,t:.55})};
let gard=null;const float=(x,y,t,c,z)=>{/* keep words from landing on top of each other */for(let i=0;i<4&&floats.some(f=>f.a<.7&&Math.abs(f.x-x)<100&&Math.abs(f.y-(calm?f.a*10:f.a*30)-y)<19);i++)y-=20;floats.push({x,y,t,c:c||'#fff',z:z||17,a:0});if(floats.length>12)floats.shift()};
const lookFor=c=>c.i?{sp:c.f.sp,cc:c.f.c,coat:'teal',hat:NPCHAT[c.f.n]||'none'}:{sp:v.eq.crit,coat:v.eq.coat,hat:v.eq.hat};
const ROLE={guest:{n:'Guest',c:'#3fbf97',g:'Stay standing until the bell. Find out who the trickster is and point at them.'},warden:{n:'Warden',c:'#f2b01e',g:'You carry the bubble horn. Work out who the trickster is, get close and catch them.'},trick:{n:'Trickster',c:'#a66bff',g:'Turn guests into silly things when nobody is watching, then blend back in.'}};
const ICON={eye:'<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>',horn:'<path d="M3 9v6l4 .6L18 20V4L7 8.4z" fill="currentColor"/><path d="M20.5 9v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',wand:'<path d="M4 20L15 9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M17 1.5l1.5 4 4 1.5-4 1.5L17 12.500l-1.500-4-4-1.500 4-1.500z" fill="currentColor"/>',btn:'<circle cx="12" cy="12" r="10" fill="#ffcf4a" stroke="#b9791b" stroke-width="2"/><circle cx="9" cy="9.500" r="1.700" fill="#8a5312"/><circle cx="15" cy="9.500" r="1.700" fill="#8a5312"/><circle cx="9" cy="14.500" r="1.700" fill="#8a5312"/><circle cx="15" cy="14.500" r="1.700" fill="#8a5312"/>',gear:'<path d="M12 2l2 3 3.600-.6.6 3.600L21.500 10 20 12l1.500 2-3.300 2-.6 3.600L14 19l-2 3-2-3-3.600.6-.6-3.600L2.500 14 4 12l-1.500-2 3.300-2 .6-3.600L10 5z" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="var(--hole,#2c2350)"/>',snd:'<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8.500a5 5 0 010 7M18.500 6a8.500 8.500 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',mute:'<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 9l5.500 6M21.500 9L16 15" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',pause:'<rect x="6" y="5" width="4" height="14" rx="1.500" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.500" fill="currentColor"/>',tick:'<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7.500a4 4 0 018 0V10" fill="none" stroke="currentColor" stroke-width="2.300"/>',box:'<rect x="4" y="9" width="16" height="11" rx="2" fill="#c9485b"/><rect x="2.500" y="6" width="19" height="5" rx="1.500" fill="#e8697a"/><rect x="10.500" y="6" width="3" height="14" fill="#ffd76a"/>',door:'<path d="M4 20V10l8-6 8 6v10h-6v-6h-4v6z" fill="currentColor"/>',hanger:'<path d="M12 9V7.500a2 2 0 10-2-2M12 9l9.500 7.500c.8.800.3 2-.8 2H3.300c-1.100 0-1.600-1.200-.8-2z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',book:'<path d="M3 5c3-1.500 6-1.200 9 .8 3-2 6-2.300 9-.8v14c-3-1.300-6-1-9 .8-3-1.800-6-2.100-9-.8z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M12 6v13" stroke="currentColor" stroke-width="2"/>',flag:'<path d="M5 21V4M5 4c5-2.500 8 2.500 14 0v10c-6 2.500-9-2.500-14 0" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',turnip:'<path d="M4 11c0-5 16-5 16 0 0 6-6 6-8 11-2-5-8-5-8-11z" fill="#fff"/><path d="M4 11c0-5 16-5 16 0z" fill="#c65aa0"/><path d="M12 8V2M10 8L7 3M14 8l3-5" stroke="#6fae48" stroke-width="2.600" stroke-linecap="round"/>'};
const ic=(k,z)=>`<svg viewBox="0 0 24 24" width="${z||22}" height="${z||22}" aria-hidden="true">${ICON[k]}</svg>`;
const RI={guest:'eye',warden:'horn',trick:'wand'};
const fmt=n=>Math.round(n).toLocaleString('en-GB');

/* ==== Starting a round ==== */
let plan={};
function startRound(o){s=fresh(o);mode='play';bits=[];marks=[];floats=[];says=[];ghosts=[];arrows=[];eyes=[];gard=null;anim=s.chars.map(()=>({w:Math.random()*6,mv:0,b:Math.random()*4,pop:0}));turnSeen={};stick=null;keys={};shake=slow=acc=0;focus=-1;endT=0;banner=0;hudT=0;lastTurn=0;coach='';coachT=0;step0={};skipping=false;$('banner').hidden=true;look(s);snap();paintMap(s.map);buildStrip();show('');hud(true)}
function buildStrip(){const d=s.chars.length;$('strip').innerHTML=s.chars.slice(1).map(c=>`<span id="p${c.i}"><canvas width="88" height="88"></canvas><i></i></span>`).join('');$('strip').className=d>8?'many':'';for(const c of s.chars)c.stamp=''}
function portrait(cn,k,o){const x=cn.getContext('2d'),W=cn.width;x.clearRect(0,0,W,W);x.save();critter(x,W/2,W*.98,W/42,k,{fy:1,t:0,...o});x.restore()}
function hud(force){if(!s)return;if(mode==='play')bars();const y=s.chars[0],r=y.out?'out':y.horn?'warden':y.role,R0=y.out?{n:'Turnip',c:'#c65aa0'}:ROLE[r];
  const rl=$('role');if(rl.dataset.r!==r||force){rl.dataset.r=r;rl.innerHTML=ic(y.out?'turnip':RI[r],19)+'<b>'+(y.hero&&y.horn?'Hero':R0.n)+'</b>';rl.style.background=R0.c}
  const left=Math.max(0,Math.ceil(s.dur-s.t)),tm=$('time');if(tm.textContent!==left+'s'){tm.textContent=left+'s';tm.classList.toggle('hot',left<=10)}
  $('coins').textContent=s.st.buttons;const need=s.quota-s.down;const nd=s.final?`Unmasked ${s.act-1} of 3, turnips ${s.down} of ${s.quota}`:s.role0==='trick'?`${s.down} of ${s.quota} tricked`:`Turnips ${s.down} of ${s.quota}`;if($('need').textContent!==nd)$('need').textContent=nd;
  for(const c of s.chars){if(!c.i)continue;const n=c.note,sus=s.role0==='trick'?(c.sus[0]>.7?2:c.sus[0]>.45?1:0):0,st=[c.out,n.clear,n.dust,n.red,n.horn,sus,s.over].join();if(c.stamp===st)continue;c.stamp=st;const el=$('p'+c.i);if(!el)continue;const cn=el.firstChild;if(c.out){const x=cn.getContext('2d');x.clearRect(0,0,88,88);form(x,44,48,2.3,formOf(c),{t:0,blink:1})}else portrait(cn,lookFor(c),{mood:n.red?'sly':''});
    el.className=(c.out?'gone ':'')+(n.red?'red':n.dust?'dust':n.clear?'clear':'')+(sus===2?' sus2':sus?' sus1':'');el.lastChild.innerHTML=c.out?'':n.red||sus===2?'<b>!</b>':sus?'<b>?</b>':n.dust?'<b class="d"></b>':n.horn?ic('horn',13):n.clear?ic('tick',14):''}
  actBtn()}
const formOf=c=>c.outBy===0?v.eq.form:'turnip';
let actKey='';function actBtn(){const b=$('act'),y=s.chars[0];if(mode!=='play'||(s.o.first&&!y.out&&!y.horn&&!s.poofs&&!s.chars.some(c=>c.note.dust||c.note.red))){b.hidden=true;return}b.hidden=false;let k,cls='',big,small='',cd=0;
  if(y.out){k='skip';big='Skip';small='to the end';cls='skip'}
  else{const tg=s.tgt>0?s.chars[s.tgt]:null,nm=tg?(named(s,tg)?tg.name:'them'):'';if(y.role==='trick'){cd=Math.max(0,y.cool/(s.t<T.grace?T.grace:T.cool));big='Trick';small=y.cool>0?'Ready in '+Math.ceil(y.cool):tg?(s.watch>0?s.watch+' watching':'Nobody looking'):'Get close';cls='trick '+(y.cool>0||!tg?'off':s.watch>0?'warn':'go')}
    else if(y.horn){cd=Math.max(0,y.load/T.reload);big='Bubble';small=y.load>0?'Filling up':tg?nm:'No one near';cls='warden '+(y.load>0||!tg?'off':'go')}
    else{cd=Math.max(0,y.pointT/T.pointCool);big='Point';small=y.pointT>0?'Wait '+Math.ceil(y.pointT):tg?'at '+nm:'No one near';cls='guest '+(y.pointT>0||!tg?'off':'go')}}
  const key=cls+big+small;if(key!==actKey){actKey=key;b.className=cls+(v.left?' left':'');b.innerHTML=`<b>${big}</b><small>${small}</small>`;b.setAttribute('aria-label',big+' '+small)}b.style.setProperty('--cd',(cd*360).toFixed(0)+'deg')}
let skipping=false;
function doAct(j){if(mode!=='play'||!s||s.hold)return;const y=s.chars[0];if(y.out){skipping=true;return}const k=j??s.tgt;if(!(k>0)){if(j==null)tip(y.role==='trick'?'Walk right up to somebody first.':'Nobody is in range.',1.6);return}
  if(y.role==='trick'&&y.cool>0){tip(s.t<T.grace?'Your wand is still warming up.':'Your wand is recharging.',1.4);return}if(y.role==='trick'&&j!=null&&hyp(s.chars[k].x-y.x,s.chars[k].y-y.y)>T.reach+8){tip('Too far away. Get closer.',1.4);return}
  if(y.horn&&y.load>0){tip('The horn is filling up.',1.2);return}if(y.role!=='trick'&&!y.horn&&y.pointT>0){tip('Give people a moment to listen.',1.4);return}
  if(act(s,k)){anim[0].arm=.35;buzz(12)}handle();hud()}
/* Words follow whatever is being used: a finger, or a mouse and keys. */
let keysOn=matchMedia('(hover:hover) and (pointer:fine)').matches;const press=w=>keysOn?'Press space, or click '+w:'Tap '+w;
function tip(t,d){coach=t;coachT=d||3;const c=$('coach');c.textContent=t;c.hidden=!t;c.classList.toggle('left',v.left)}
/* Short teaching lines, each shown once, when they are useful. */
function teach(){if(!s||mode!=='play')return;if(s.hold){tip(keysOn?'Move with the arrow keys or WASD, or click and drag. Everyone waits for you.':'Drag anywhere to move. Everyone waits for you.',.5);return}
  const y=s.chars[0],f=s.o.easy,once=(k,t,d)=>{if(step0[k])return false;step0[k]=1;tip(t,d||5);return true};if(coachT>0)return;
  if(s.final){if(s.t<1)once('fin','Catch the Midnight Gardener three times. Each time, they jump into somebody new.',7);return}
  if(y.out){once('out','You’re a turnip, but you can still help. Hop up to someone to give them a hint.',6);return}
  if(!f){if(s.t<1&&s.map.blurb&&!v.maps[s.map.id])once('map',s.map.blurb,5);return}
  if(s.role0==='guest'){if(s.t<4&&once('a','You’re a guest. Pick up the buttons, and stay out of trouble until the bell.',5))return;if(s.st.buttons>=3&&s.t<9)once('b','One of these guests is a secret trickster. Keep people in sight.',5);
    if(s.poofs&&s.st.ticks)once('c','Anyone you could see when it went poof is innocent. They get a green tick.',6);const d=s.chars.find(c=>c.i&&s.vis[c.i]&&(c.note.dust||c.note.red)&&!c.out);if(d&&!y.horn)once('d','That’s suspicious! '+press('Point')+' to tell everyone about '+d.name+'.',5);if(y.horn)once('h','You have the horn. Catch the trickster in a bubble.',5)}
  if(s.role0==='trick'){if(s.t<4)once('a','You’re the trickster! Follow someone who is on their own.',5);else if(y.cool<=0&&!s.st.tricks)once('b','Get close. '+press('Trick')+'. An eye means that person can see you.',6);else if(s.st.tricks&&y.dust>0)once('c','You have purple dust on you. Keep away from people until it fades.',6)}
  if(s.role0==='warden'){if(s.t<4)once('a','You have the bubble horn. Only use it when you’re sure.',5);else if(s.t<11)once('b','Look for purple dust, and for who was near when it went poof.',5);const d=s.chars.find(c=>c.i&&s.vis[c.i]&&(c.note.dust||c.note.red)&&!c.out);if(d)once('c','It’s '+d.name+'! Get close. '+press('Bubble')+'.',5)}}

/* ==== Things that happened in the rules ==== */
function handle(){const y=s.chars[0];for(const e of s.ev){const c=s.chars[e.i],j=s.chars[e.j];switch(e.k){
  case'button':float(e.x,e.y-14,'+'+e.n,e.n>1?'#fff':'#ffe27a',e.n>1?21:16);burst(e.x,e.y,e.n>1?9:4,['#ffd76a','#fff3b0'],80,{t:.35,r:2.4});SFX.button(e.c);if(!v.awards.pocket&&(v.tot.buttons||0)+s.st.buttons>=5)firstHat();break;
  case'say':{const near=s.vis[e.i]||hyp(c.x-y.x,c.y-y.y)<T.hear*1.25;if(!near)break;const t=line(e.i,e.w,e.j);says=says.filter(q=>q.i!==e.i);says.push({i:e.i,t,a:0,d:2.1+t.length*.035,hot:/saw|dust|accuse|think|lie|stop|wiggle|horn/.test(e.w)});if(says.length>4)says.shift();if(/saw|dust|accuse|think|lie|wiggle|hero|horn/.test(e.w))feed(c,t);break}
  case'poof':{SFX.poof();buzz(20);puff(e.x,e.y);if(e.v>0&&!(y.role==='trick'&&s.role0==='trick'))arrows.push({x:e.x,y:e.y,a:0,d:3,c:'#d9b3ff',w:'Poof!'});if(e.v===0){shake=calm?0:.3;SFX.lose();float(y.x,y.y-40,'You’re a turnip!','#ffb3e0',22)}break}
  case'tick':if(!s.o.easy||s.st.ticks<9){SFX.tick();float(j.x,j.y-44,'In the clear','#a8f0a0',14)}break;
  case'dust':SFX.dust();float(j.x,j.y-46,'Purple dust!','#dcb8ff',18);feed(j,'has purple dust on them',1);break;
  case'red':SFX.red();float(j.x,j.y-46,'Caught in the act!','#ff9a8f',19);feed(j,'is the trickster. You saw it!',1);break;
  case'glint':SFX.dust();float(j.x,j.y-46,'They have the horn!','#ffe27a',17);break;
  case'point':SFX.point();float(y.x,y.y-46,'It’s '+(named(s,j)?j.name:'you')+'!','#fff',19);arrows.push({from:0,to:e.j,a:0,d:.7});break;
  case'fire':SFX.fire();anim[e.i].arm=.4;break;case'pop':SFX.pop();burst(e.x,e.y,8,['#d8f4ff','#fff'],90,{t:.3,r:2.4});break;
  case'draw':if(s.vis[e.i]){SFX.draw();if(e.j===0){float(y.x,y.y-50,'Move!','#ffd0c9',22);buzz(30)}}break;
  case'raise':if(s.vis[e.i]){SFX.raise();if(e.j===0){float(y.x,y.y-50,'Look out!','#e2c2ff',22);buzz(40)}}break;
  case'sidestep':if(s.vis[e.i])float(c.x,c.y-44,'Dodged','#e2c2ff',16);break;
  case'dodge':big('Slipped away!','They had you in reach.',.5);SFX.dodge();burst(y.x,y.y-8,calm?10:34,SUIT,190,{t:.8,r:3.6});slow=calm?0:.55;break;
  case'close':float(y.x,y.y-46,'You lost them','#bff0d8',17);break;
  case'trick':SFX.trick(e.n);if(e.clean){float(e.x,e.y-40,e.n>1?'Unseen x'+e.n+'!':'Unseen!','#e2c2ff',18+Math.min(6,e.n*2));burst(e.x,e.y,10+e.n*3,SUIT,120,{t:.6})}else float(e.x,e.y-40,'Somebody saw!','#ffb3a8',18);break;
  case'plant':float(e.x,e.y-40,'Planted. Walk away!','#e2c2ff',17);break;
  case'hornDrop':SFX.horn();feed(null,'The horn is on the floor! Pick it up to become the hero.');break;
  case'hero':SFX.hero();burst(c.x,c.y,20,['#ffd76a','#fff','#ffb03c'],140);if(e.i===0){big('You’re the hero!','Now find the trickster.',1.1);anim[0].pop=1}break;
  case'oops':SFX.oops();c.byYou=e.by===0;float(c.x,c.y-44,e.i===0?'Not me!':'Wrong one!','#ffb3a8',19);if(e.by===0)feed(null,s.final?'Wrong guest. The horn needs longer to refill.':'Wrong guest. You dropped the horn.');break;
  case'hint':SFX.dust();float(c.x,c.y-44,'Hint given','#ffb3e0',17);break;
  case'findShow':feed(null,'Something shiny has turned up somewhere.');break;
  case'find':SFX.find();burst(e.x,e.y,26,SUIT,150,{t:.8});float(e.x,e.y-26,e.w==='box'?'A lost hatbox!':'Moon button! +20','#ffe9a0',21);break;
  case'door':SFX.door();break;case'warp':if(e.i===0||s.vis[e.i]){SFX.warp();burst(e.x,e.y,10,['#bff2ff','#fff'],100);burst(e.x2,e.y2,10,['#bff2ff','#fff'],100);if(e.i===0)snap()}break;
  case'hop':puff(e.x,e.y);break;case'tunnel':if(e.on)SFX.tunnel();break;
  case'unmask':/* old clues are about the last disguise, so clear them away */floats=[];says=[];arrows=[];ghosts=[];feedT=0;$('feed').hidden=true;gard={x:e.x,y:e.y,a:0};big('Unmasked!',c.name+' was the Gardener’s disguise. Now it’s someone else! '+(3-e.act+1)+' to go.',2.6);SFX.big();burst(e.x,e.y-10,30,SUIT,230,{t:1.1,r:4});slow=calm?0:.9;shake=calm?0:.3;puff(e.x,e.y);snap();break;
  case'end':ending(e.why);break}}s.ev.length=0}
function firstHat(){if(v.awards.pocket)return;const o={gifts:[]};v.awards.pocket=1;v.coins+=25;gift(v,'hat:straw',o);if(v.eq.hat==='none')v.eq.hat='straw';delete v.fresh['hat:straw'];save();const y=s.chars[0];anim[0].pop=1;SFX.find();burst(y.x,y.y-20,24,SUIT,140,{t:.8});float(y.x,y.y-56,'New: straw hat!','#ffe27a',20)}
let feedT=0;function feed(c,t,own){const f=$('feed');f.textContent=c?(own?c.name+' '+t:c.name+': '+t):t;f.style.setProperty('--c',c?c.f?.c||'#fff':'#ffd76a');f.hidden=false;feedT=4.2}
/* The banner takes the first free strip between the bars where it covers neither you nor anyone in sight, and steps aside if somebody walks under it. */
function placeBanner(){const e=$('banner'),k=stage.clientWidth/vw,H=stage.clientHeight,h=e.offsetHeight||80,w=Math.max(...[...e.children].map(q=>q.offsetWidth),120)/2+4,lo=padT*k-4,hi=H-padB*k-h;if(mode!=='play'){e.style.top=Math.max(lo,H*.26)+'px';return}
  const who=s.chars.filter(c=>c.i===0||(!c.out&&s.vis[c.i])).map(c=>({x:(c.x-cam.x)*k,t:(c.y-50-cam.y)*k,b:(c.y+34-cam.y)*k,y:c.i?1:3})).concat(talk.map(b=>({x:(b.x-cam.x)*k,t:(b.y-28-cam.y)*k,b:(b.y+6-cam.y)*k,y:.4}))),cost=y=>who.reduce((n,c)=>n+(Math.abs(c.x-stage.clientWidth/2)<w+18*k&&c.b>y&&c.t<y+h?c.y:0),0);const was=parseFloat(e.style.top);if(e.dataset.on&&was>=lo&&was<=hi&&!cost(was))return;let best=lo,bc=1e9;for(let y=lo;y<=hi;y+=10){const q=cost(y);if(q<bc){bc=q;best=y}if(!q)break}e.style.top=best+'px';e.dataset.on=1}
function big(a,b,d){const e=$('banner');delete e.dataset.on;e.innerHTML=`<b>${a}</b>${b?`<span>${b}</span>`:''}`;e.className='';void e.offsetWidth;e.className='pop';e.hidden=false;placeBanner();banner=d||1.6}
let result=null,called=false;
function ending(why){mode='ending';endT=0;stick=null;const vd=verdict(s),k=s.chars[s.tk],y=s.chars[0];$('act').hidden=true;$('coach').hidden=true;$('feed').hidden=true;called=why==='caught'&&s.role0!=='trick'&&!s.final&&s.last===s.tk;focus=why==='caught'?s.tk:why==='harvest'&&s.tk?s.tk:0;result=addRound(v,s);save();
  const who=s.tk?k.name:'you';
  if(why==='caught'){puff(k.x,k.y);if(s.final){SFX.big();big('The party is saved!','The Midnight Gardener is caught for good.',9);burst(k.x,k.y,calm?20:110,SUIT,260,{t:1.6,r:4.4,g:120,up:80})}
    else if(s.tk===0){SFX.lose();big('Bubbled!',s.chars[s.catcher].name+' worked it out.',9)}
    else if(called){SFX.big();buzz([30,40,60]);big('You called it!','It was '+who+(s.famed?', also known as '+s.famed.name:'')+'.',9);slow=calm?0:.8;burst(k.x,k.y-10,calm?20:110,SUIT,270,{t:1.7,r:4.4,g:120,up:90})}
    else{SFX.win();big(s.catcher===0?'Got them!':'Caught!','It was '+who+(s.famed?', also known as '+s.famed.name:'')+'.',9);burst(k.x,k.y-10,s.catcher===0?46:24,SUIT,190,{t:1.1,r:3.6,g:90,up:40})}}
  else if(why==='time'){SFX.bell();big(vd.win?'You made it!':s.role0==='warden'&&!s.final&&!y.out?'The party made it':'Time’s up',s.tk?'The bell rang. The trickster was '+who+'.':'You turned '+s.down+' of '+s.quota+'.',9);if(vd.win){SFX.win();burst(y.x,y.y-10,40,SUIT,180,{t:1.1,g:90,up:40})}else focus=s.tk}
  else{if(s.tk===0){SFX.win();setTimeout(()=>SFX.win(),260);big('What a harvest!',s.st.clean?s.st.clean+' tricked with nobody watching.':'All of them, fair and square.',9);burst(y.x,y.y-10,60,SUIT,220,{t:1.3,r:4,g:100,up:60})}else{SFX.lose();big('Too many turnips','The trickster was '+who+'.',9)}}
  hud(true)}

/* ==== Drawing a round ==== */
function lightPoly(){const y=s.chars[0],K=T.tile,m=s.map,V=(y.out?s.view*.9:viewOf(s,y)),A=[];for(let i=0;i<64;i++)A.push(i/64*TAU-Math.PI);
  const x0=Math.max(0,(y.x-V)/K|0),x1=Math.min(m.w-1,(y.x+V)/K|0),y0=Math.max(0,(y.y-V)/K|0),y1=Math.min(m.h-1,(y.y+V)/K|0),O=(a,b)=>opaqueC(s,at(m,a,b));
  for(let b=y0;b<=y1+1;b++)for(let a=x0;a<=x1+1;a++){const n=O(a-1,b-1)+O(a,b-1)+O(a-1,b)+O(a,b);if(n===1||n===3||(n===2&&O(a-1,b-1)===O(a,b))){const q=Math.atan2(b*K-y.y,a*K-y.x);if(hyp(a*K-y.x,b*K-y.y)<V+8)A.push(q-.002,q,q+.002)}}
  A.sort((a,b)=>a-b);poly.length=0;for(const a of A){const dx=Math.cos(a),dy=Math.sin(a),d=ray(s,y.x,y.y,dx,dy,V,opaqueC);const q=d<V?d+(dy<-.2?20:7):V;poly.push(y.x+dx*q,y.y+dy*q)}return V}
function text(t,x,y,z,c,o){g.font=`800 ${z}px ${FONT}`;g.textAlign='center';g.lineJoin='round';if(o!==0){g.strokeStyle='#1b1433e0';g.lineWidth=z*.26;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)}
const tags=[];const FONT='ui-rounded,"Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,sans-serif';
const talk=[];function sayBubble(q){const c=s.chars[q.i];let vis=s.vis[q.i];if(!vis||mode!=='play')return;g.font=`700 14.5px ${FONT}`;const w=Math.min(230,g.measureText(q.t).width+20),k=Math.min(1,q.a*7),x=clamp(c.x,cam.x+w/2+6,cam.x+vw-w/2-6),y0=Math.max(c.y-54,cam.y+150);let y=y0;for(let i=0;i<4;i++){const o=talk.find(b=>Math.abs(b.x-x)<(b.w+w)/2+4&&Math.abs(b.y-y)<29);if(!o)break;y=o.y-30}talk.push({x,y,w});g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=Math.min(1,(q.d-q.a)*4);R(g,q.hot?'#fff':'#f3edff',-w/2,-25,w,26,10);ink(g,1.8);P(g,q.hot?'#fff':'#f3edff',-5,0,5,0,c.x-x,8);g.fillStyle=q.hot?'#b02a52':INK;g.textAlign='center';g.fillText(q.t,0,-7);g.restore()}
function drawChar(c,ghost){const a=anim[c.i],L0=lookFor(c),caught=s.over==='caught'&&c.i===s.tk;let mood='',o={fx:c.fx,fy:c.fy,walk:a.w,move:Math.min(1,a.mv/60),t:clock+c.i*1.7,blink:(clock+c.i*.9)%3.7<.13,arms:a.arm>0||c.raise>0||c.wind>0},X=c.x,Y=c.y;
  if(s.twist==='masks'&&c.i&&!s.over&&!named(s,c))o.cloak=1;
  if(c.fear>.55||(s.over&&caught))mood='scared';if(c.trap>0)mood='dizzy';if(c.i&&c.note.red&&!s.over)mood='sly';if(c.i&&c.g&&c.g.k==='flee'&&c.role!=='trick')mood='scared';
  if(mode==='ending'&&endT>.5){const good=s.over==='harvest'?c.i===s.tk:c.i!==s.tk;if(good&&!c.trap){const d=calm?{}:dance(c.i?['bounce','sway','hop','wobble'][c.i%4]:v.eq.dance,clock+c.i*.3);X+=d.x||0;Y+=d.y||0;o.rot=d.rot;if(d.sx!=null){o.sx=d.sx||.05;o.sy=d.sy}mood='happy';o.fy=1;o.fx=0;o.arms=1}}
  if(s.over&&c.i===s.tk){o.fx=0;o.fy=1}o.mood=mood;const z=1.12*(1+Math.max(0,a.pop)*.35);E(g,'#0003',c.x,c.y+11,13,5);
  if(ghost)g.globalAlpha=ghost;if(c.bush&&!ghost)g.globalAlpha=.75;critter(g,X,Y,z,L0,o);g.globalAlpha=1;if(ghost)return;
  if(c.raise>0||(c.i&&caught)){const h=c.raise>0;if(h){L(g,INK,4,X+c.fx*8+9,Y-10,X+c.fx*8+16,Y-32);L(g,'#c79bff',2.2,X+c.fx*8+9,Y-10,X+c.fx*8+16,Y-32);star(g,'#fff',X+c.fx*8+16,Y-35,6+Math.sin(clock*20)*2,4,.3)}}
  if(c.horn&&(c.wind>0||a.arm>0||(c.i===0))){const q=Math.atan2(c.fy,c.fx);g.save();g.translate(X+c.fx*13,Y-6+c.fy*6);g.rotate(q);PO(g,'#ffcf4a',-6,-2.4,4,-3,10,-8,10,8,4,3,-6,2.4);g.restore()}
  if(c.shine&&c.i&&s.role0==='trick'&&!s.over)star(g,'#ffe27a',c.x+9,c.y-6,6+Math.sin(clock*12)*2.5,4,.22);
  if(c.dust>0&&!s.over){for(let i=0;i<5;i++){const q=clock*2.4+i*1.3;star(g,i%2?'#c78bff':'#f0d9ff',c.x+Math.cos(q)*13,c.y-14+Math.sin(q*1.3)*15,2.6+Math.sin(q*3)*1.2,4,.35)}}
  if(c.trap>0){bubble(g,X,Y-13,31+Math.sin(clock*5),s.catcher===0||c.byYou?v.eq.bub:'clear',clock)}}
function drawTurnip(n){const c=s.chars[n.i],a=Math.min(1,(s.t-n.t)/.35),z=n.i===0?1.15:1.15*(a<1?1+Math.sin(a*9)*.25*(1-a):1);if(mode==='ending'&&endT>1&&s.over!=='harvest'){if(!n.back){n.back=1;if(n.i)puff(n.x,n.y,['#fff','#ffe27a'])}drawChar(c);return}
  const X=n.i?n.x:c.x,Y=n.i?n.y:c.y;E(g,'#0003',X,Y+11,13,5);const hop=n.i===0?Math.abs(Math.sin(anim[0].w))*-7*Math.min(1,anim[0].mv/50):mode==='ending'&&!calm?Math.abs(Math.sin(clock*7+n.i))*-8:0;form(g,X,Y-2+hop,z,formOf(c),{t:clock,legs:n.i===0||mode==='ending',walk:anim[0].w,fx:n.i===0?c.fx:0,blink:(clock+n.i)%3<.12})}
function draw(){const y=s.chars[0],K=T.tile,m=s.map,H=TH[m.id];g.setTransform(sc,0,0,sc,0,0);g.fillStyle='#17122f';g.fillRect(0,0,vw,vh);const j=shake>0&&!calm?shake*14:0,ox=(Math.random()-.5)*j,oy=(Math.random()-.5)*j;g.translate(-cam.x+ox,-cam.y+oy);
  g.drawImage(paintMap(m),0,0,m.w*K,m.h*K);
  if(m.feat==='doors')for(let i=0;i<m.t.length;i++){const t=m.t[i];if(t==='1'||t==='2'){const X=(i%m.w)*K,Y=(i/m.w|0)*K,sh=shutDoor(s,t),c=t==='1'?'#e8505b':'#4d8dea',left=T.door-s.t%T.door;if(sh){R(g,INK,X,Y+2,K,K-4,4);R(g,c,X+2,Y+4,K-4,K-8,3);R(g,'#fff3',X+6,Y+8,K-12,5,2);E(g,'#ffe27a',X+K/2,Y+K/2,3.4)}else{g.globalAlpha=left<1.6&&Math.sin(clock*12)>0?.7:.3;R(g,c,X+2,Y+4,5,K-8,2);R(g,c,X+K-7,Y+4,5,K-8,2);R(g,c,X+7,Y+K/2-2,K-14,4,2);g.globalAlpha=1}}}
  for(const q of s.prints){const a=1-(s.t-q.t)/q.life;if(a<=0)continue;if(q.c<0){g.globalAlpha=a*.85;star(g,'#a94df0',q.x,q.y,4.6,4,.4);E(g,'#d9a8ff',q.x+4,q.y+3,1.3)}else{g.globalAlpha=a*.6;const c=s.chars[q.c].f?.c||COAT[v.eq.coat][0];E(g,c,q.x-3,q.y,2.6,3.6);E(g,c,q.x+3,q.y+4,2.6,3.6)}}g.globalAlpha=1;
  for(const k of marks)mark(g,v.eq.trail,k.x,k.y,4.4,1-k.a/.9,k.n);
  for(const b of s.buttons){const q=Math.sin(clock*3+b.x)*2,w=Math.abs(Math.cos(clock*1.8+b.y));E(g,'#0003',b.x,b.y+8,6,2.4);E(g,INK,b.x,b.y+q-2,7.6*w+1.2,8.6);E(g,'#ffcf4a',b.x,b.y+q-2,7.2*w,7.2);if(w>.4)for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])E(g,'#9a5f14',b.x+a*2.3*w,b.y+q-2+c*2.3,1.1*w,1.1)}
  if(s.find){const f=s.find,q=Math.sin(clock*4)*3;g.globalAlpha=.4;E(g,'#ffe9a0',f.x,f.y,20+q,18+q);g.globalAlpha=1;if(f.k==='box'){RO(g,'#c9485b',f.x-11,f.y-8+q,22,16,3);RO(g,'#e8697a',f.x-13,f.y-13+q,26,7,2);R(g,'#ffd76a',f.x-2.5,f.y-13+q,5,21)}else{EO(g,'#cfd9ff',f.x,f.y-4+q,11,11);moonS(g,'#5b6bd0',f.x-1,f.y-4+q,6)}}
  for(const h of s.horns){const q=Math.sin(clock*5)*3;g.globalAlpha=.35;E(g,'#ffd76a',h.x,h.y,24+q,20+q);g.globalAlpha=1;g.save();g.translate(h.x,h.y-6+q);g.rotate(-.4);PO(g,'#ffcf4a',-13,-3,3,-4,13,-12,13,12,3,4,-13,3);g.restore()}
  const lst=[];if(mode==='play'){for(const q of ghosts)if(q&&!s.vis[q.i]&&!s.chars[q.i].out)lst.push([q.y,()=>{g.globalAlpha=.4*(1-q.a/3.5);const c=s.chars[q.i];critter(g,q.x,q.y,1.12,lookFor(c),{fx:0,fy:1,t:0,cloak:s.twist==='masks'});g.globalAlpha=1}])}
  for(const i of m.bush){const X=(i%m.w+.5)*K,Y=((i/m.w|0)+.5)*K;if(X>cam.x-40&&X<cam.x+vw+40&&Y>cam.y-40&&Y<cam.y+vh+40)lst.push([Y+16,()=>{const inn=y.bush&&hyp(y.x-X,y.y-Y)<30;g.globalAlpha=inn?.62:1;bushArt(g,H.bush,X+(inn?Math.sin(clock*8)*hyp(y.vx,y.vy)*.01:0),Y+2,1);g.globalAlpha=1}])}
  const all=mode==='ending';for(const c of s.chars)if(!c.out&&(all||s.vis[c.i]))lst.push([c.y,()=>drawChar(c)]);
  for(const n of s.turnips){if(n.i&&!all&&!turnSeen[n.i]){if(hyp(n.x-y.x,n.y-y.y)<viewOf(s,y)&&clearLine(s,y.x,y.y,n.x,n.y,opaqueC))turnSeen[n.i]=1;else continue}lst.push([n.i?n.y:y.y,()=>drawTurnip(n)])}
  for(const i of m.lamps){const X=(i%m.w+.5)*K,Y=((i/m.w|0)+.5)*K,on=!s.lampOff[m.lamps.indexOf(i)];lst.push([Y+12,()=>{L(g,INK,7,X,Y+12,X,Y-14);L(g,'#6f5aa8',4,X,Y+12,X,Y-14);EO(g,on?'#ffe27a':'#4d4468',X,Y-20,9,10);R(g,INK,X-6,Y-31,12,3,1);if(on)E(g,'#fff8d0',X,Y-20,4,5)}])}
  lst.sort((a,b)=>a[0]-b[0]);for(const q of lst)q[1]();
  /* The part you can't see */
  if(!all){const V=lightPoly();
    if(m.feat==='lamps'){const key=s.lk+'';if(!lampPic||lampKey!==key){lampKey=key;lampPic=lampPic||document.createElement('canvas');lampPic.width=m.w*10;lampPic.height=m.h*10;const x=lampPic.getContext('2d');x.fillStyle='#120c33b8';x.fillRect(0,0,lampPic.width,lampPic.height);x.globalCompositeOperation='destination-out';m.lamps.forEach((i,n)=>{if(s.lampOff[n])return;const X=(i%m.w+.5)*10,Y=((i/m.w|0)+.5)*10,q=x.createRadialGradient(X,Y,6,X,Y,T.lampR/4*1.1);q.addColorStop(0,'#000');q.addColorStop(.75,'#000d');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,lampPic.width,lampPic.height)})}g.drawImage(lampPic,0,0,m.w*K,m.h*K)}
    g.beginPath();g.rect(cam.x-30,cam.y-30,vw+60,vh+60);if(poly.length){g.moveTo(poly[0],poly[1]);for(let i=2;i<poly.length;i+=2)g.lineTo(poly[i],poly[i+1]);g.closePath()}g.fillStyle=s.dark>0?'#0d0826e6':'#171039b0';g.fill('evenodd');
    const q=g.createRadialGradient(y.x,y.y,V*.55,y.x,y.y,V*1.02);q.addColorStop(0,'#17103900');q.addColorStop(1,s.dark>0?'#0d0826d0':'#17103988');g.save();g.beginPath();if(poly.length){g.moveTo(poly[0],poly[1]);for(let i=2;i<poly.length;i+=2)g.lineTo(poly[i],poly[i+1])}g.closePath();g.clip();g.fillStyle=q;g.fillRect(y.x-V-30,y.y-V-30,V*2+60,V*2+60);g.restore()}
  /* Names and marks */
  if(mode==='play'){const tg=s.tgt>0&&s.vis[s.tgt]&&!y.out?s.chars[s.tgt]:null;if(tg){const c=y.role==='trick'?(s.watch>0?'#ff8f7a':'#c79bff'):y.horn?'#ffcf4a':'#7af0c8';g.strokeStyle=c;g.lineWidth=3;g.setLineDash([9,6]);g.lineDashOffset=-clock*22;g.beginPath();g.ellipse(tg.x,tg.y+7,20,11,0,0,TAU);g.stroke();g.setLineDash([]);if(y.horn&&y.load<=0){g.globalAlpha=.4;L(g,c,2,y.x+y.fx*16,y.y-4,tg.x,tg.y-4);g.globalAlpha=1}}
    /* Names never sit on top of each other: a crowded one drops to the next free line, tied to its owner. */
    tags.length=0;g.font=`800 14px ${FONT}`;for(const c of s.chars){if(!c.i||c.out||!s.vis[c.i]||(!named(s,c)))continue;const n=c.note,w=g.measureText(c.name).width/2+3,X=clamp(c.x,cam.x+w+4,cam.x+vw-w-4);let Y=c.y+27;for(let k=0;k<9;k++){const o=tags.find(q=>Math.abs(q.x-X)<q.w+w&&Math.abs(q.y-Y)<16);if(!o)break;Y=o.y+16.5}tags.push({x:X,y:Y,w});if(Y>c.y+30){const q=c.f.c;L(g,'#1b1433',4,c.x,c.y+12,X,Y-11);L(g,q,2,c.x,c.y+12,X,Y-11)}text(c.name,X,Y,14,n.red?'#ff9a8f':n.dust?'#dcb8ff':n.clear?'#a8f0a0':'#fff');if(c.wind>0)text('!',c.x,c.y-46,24,'#ffcf4a')
      if(s.role0==='trick'){if(eyes[c.i]){g.save();g.translate(c.x-9,c.y-60);g.scale(.8,.8);E(g,INK,12,12,13,9);E(g,'#fff',12,12,10.5,6.6);E(g,'#e8505b',12+c.fx*3,12,4.2,4.6);g.restore()}const q=c.sus[0];if(q>.45)text(q>.7?'!':'?',c.x+17,c.y-40,20,q>.7?'#ff8f7a':'#ffd76a')}}
    if(y.role==='trick'||(y.out&&s.role0!=='trick')){}
    if(y.role==='trick'&&y.cool<=0){g.globalAlpha=.35+.15*Math.sin(clock*6);g.strokeStyle='#c79bff';g.lineWidth=2;g.beginPath();g.ellipse(y.x,y.y+4,T.reach,T.reach*.82,0,0,TAU);g.stroke();g.globalAlpha=1}
    if(y.out&&y.wig>0){R(g,INK,y.x-17,y.y-34,34,7,3);R(g,'#ff8fc8',y.x-15.5,y.y-32.5,31*Math.min(1,y.wig/T.wiggle),4,2)}}
  if(gard){g.globalAlpha=clamp(2.4-gard.a*1.2,0,1);critter(g,gard.x,gard.y-(calm?0:gard.a*20),1.35,{sp:'mole',coat:'night',hat:'none'},{fx:0,fy:1,t:clock,cloak:1});g.save();g.translate(gard.x,gard.y-(calm?0:gard.a*20)-46);hat(g,'turnip',clock);g.restore();g.globalAlpha=1}
  for(const b of s.shots){bubble(g,b.x,b.y-8,14,b.by===0?v.eq.bub:'clear',clock*2)}
  for(const b of bits){g.globalAlpha=Math.min(1,b.t/b.m*2);if(b.r>3.3)R(g,b.c,b.x-b.r,b.y-b.r*.6,b.r*2,b.r*1.2,1.5);else E(g,b.c,b.x,b.y,b.r)}g.globalAlpha=1;
  for(const q of arrows)if(q.to&&s.chars[q.to]&&mode==='play'){const c=s.chars[q.to];g.globalAlpha=1-q.a/q.d;L(g,'#7af0c8',4,y.x,y.y-12,y.x+(c.x-y.x)*Math.min(1,q.a*5),y.y-12+(c.y-y.y)*Math.min(1,q.a*5));g.globalAlpha=1}
  talk.length=0;for(const q of says)sayBubble(q);
  for(const f of floats){g.globalAlpha=Math.min(1,(1.25-f.a)*3);const k=calm?1:Math.min(1,f.a*8);text(f.t,clamp(f.x,cam.x+70,cam.x+vw-70),f.y-(calm?10:f.a*30),f.z*(f.a<.18&&!calm?.6+k*.55:1),f.c)}g.globalAlpha=1;
  /* Edge pointers for sounds and the dropped horn */
  g.setTransform(sc,0,0,sc,0,0);if(mode==='play'){const pt=(X,Y,c,w,a)=>{const x=X-cam.x,yy=Y-cam.y,top=150,bot=vh-120;if(x>20&&x<vw-20&&yy>top&&yy<bot&&!w)return;const px=clamp(x,30,vw-30),py=clamp(yy,top,bot),q=Math.atan2(yy-vh*.5,x-vw/2);g.globalAlpha=a;g.save();g.translate(px,py);g.rotate(q);PO(g,c,15,0,-6,-10,-1,0,-6,10);g.restore();if(w)text(w,clamp(px,44,vw-44),py+(py>vh/2?-18:30),15,c);g.globalAlpha=1};
    for(const q of arrows)if(q.w)pt(q.x,q.y,q.c,q.w,Math.min(1,(q.d-q.a)*1.4));for(const h of s.horns)pt(h.x,h.y,'#ffcf4a','',1);if(s.find)pt(s.find.x,s.find.y,'#cfd9ff','',.85)}
  if(mode==='play'&&s.hold){/* show the drag until you make your first move */const q=calm?.6:(clock*.7)%1,e=Math.min(1,q*1.6),X=vw*.5,Y=vh*.72;g.globalAlpha=.22;E(g,'#fff',X,Y,44);g.globalAlpha=.8;E(g,'#fff',X+34*Math.sin(e*1.57),Y,17);L(g,'#fff',3,X+58,Y,X+76,Y,X+69,Y-7);L(g,'#fff',3,X+76,Y,X+69,Y+7);g.globalAlpha=1}
  if(stick&&mode==='play'){const k=vw/stage.clientWidth,b=stage.getBoundingClientRect();g.globalAlpha=.2;E(g,'#fff',(stick.x0-b.left)*k,stick.y0*k,46);g.globalAlpha=.6;E(g,'#fff',(stick.x-b.left)*k,stick.y*k,20);g.globalAlpha=1}}

/* ==== Frame ==== */
function input(){let a=(keys.r|0)-(keys.l|0),b=(keys.d|0)-(keys.u|0),d=hyp(a,b);if(d)return[a/d,b/d];if(!stick)return[0,0];a=stick.x-stick.x0;b=stick.y-stick.y0;d=hyp(a,b);if(d<6)return[0,0];const m=Math.min(1,.35+d/52);return[a/d*m,b/d*m]}
function tick(dt){for(let i=0;i<s.chars.length;i++){const c=s.chars[i],a=anim[i];a.mv=hyp(c.vx,c.vy);a.w+=a.mv*dt*.115;a.arm=Math.max(0,(a.arm||0)-dt);a.pop=Math.max(0,a.pop-dt*2.4);if(i&&!c.out){if(s.vis[i]){ghosts[i]={i,x:c.x,y:c.y,a:0}}else if(ghosts[i]&&(ghosts[i].a+=dt)>3.5)ghosts[i]=null}}
  for(const b of bits){b.t-=dt;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=1-2.4*dt;b.vy*=1-2.4*dt}bits=bits.filter(b=>b.t>0);for(const f of floats)f.a+=dt;floats=floats.filter(f=>f.a<1.25);for(const q of says)q.a+=dt;says=says.filter(q=>q.a<q.d);for(const q of arrows)q.a+=dt;arrows=arrows.filter(q=>q.a<q.d);if(gard&&(gard.a+=dt)>2)gard=null;for(const k of marks)k.a+=dt;marks=marks.filter(k=>k.a<.9);
  const y=s.chars[0];trailT-=dt;if(v.eq.trail!=='none'&&anim[0].mv>40&&trailT<=0&&!y.out&&marks.length<26){trailT=.075;marks.push({x:y.x-(y.vx*.06)+(Math.random()-.5)*8,y:y.y+4+(Math.random()-.5)*6,a:0,n:(clock*13|0)%6})}
  if(feedT>0&&(feedT-=dt)<=0)$('feed').hidden=true;if(coachT>0&&(coachT-=dt)<=0)$('coach').hidden=true;if(banner>0&&(banner-=dt)<=0)$('banner').hidden=true;shake=Math.max(0,shake-dt)}
let lastTurn=0;
function frame(now){fit();const dt=clamp((now-last)/1000||0,0,.05);last=now;clock+=dt;
  if(s&&(mode==='play'||mode==='ending')){let td=dt;if(slow>0){slow-=dt;td*=.35}
    if(mode==='play'){acc+=skipping?0:td;const[a,b]=input();let n=0;if(skipping){const t0=performance.now();while(!s.over&&performance.now()-t0<11&&n++<240){step(s,0,0,1/60);for(const e of s.ev)if(e.k==='end'){s.ev=[e];break}if(!s.over)s.ev.length=0}if(s.over)handle()}else while(acc>=1/60&&n++<4){step(s,a,b,1/60);acc-=1/60;if(s.ev.length)handle();if(mode!=='play')break}if(acc>.2)acc=0;
      if(mode==='play'){eyeT-=dt;if(eyeT<=0){eyeT=.1;if(s.role0==='trick')for(const c of s.chars)eyes[c.i]=c.i&&!c.out&&sees(s,c,s.chars[0])}hudT-=dt;if(hudT<=0){hudT=.1;hud();teach();if(banner>0)placeBanner();const l=Math.ceil(s.dur-s.t);if(l<=5&&l!==lastTurn&&l>0){lastTurn=l;tone(N(12),.08,{v:.1})}}}}
    else{endT+=td;if(endT>(s.final?5:3.4))results()}
    tick(td);const q=aim(),k=1-Math.exp(-(mode==='ending'?3.4:7)*dt);cam.x+=(q[0]-cam.x)*k;cam.y+=(q[1]-cam.y)*k;draw()}
  else if(mode==='pause'||mode==='reveal'){if(s)draw()}else scene(dt);
  if(preview)preview(dt);requestAnimationFrame(frame)}
/* The porch behind the home and results screens. */
const PAL=[];function scene(dt){g.setTransform(sc,0,0,sc,0,0);const G=g.createLinearGradient(0,0,0,vh);G.addColorStop(0,'#1c1645');G.addColorStop(.5,'#4a2f6e');G.addColorStop(1,'#241a3d');g.fillStyle=G;g.fillRect(0,0,vw,vh);const O=(vw-400)/2,more=Math.ceil(O/400);
  for(let i=0;i<34+O/9;i++){g.globalAlpha=.4+.4*Math.sin(clock*1.3+i*2);E(g,'#fff',hash(i,3)*vw,hash(i,9)*vh*.4,1+hash(i,5)*1.1)}g.globalAlpha=1;
  g.translate(O,0);const top0=homeTop*(vw/stage.clientWidth),top=top0+(screen==='home'?38:0),bot=homeBot*(vw/stage.clientWidth),gy=Math.max(top0+90,bot-56);
  const room=bot-top0;if(room>165){g.globalAlpha=.16;E(g,'#ffe9a0',322,top+44,46);g.globalAlpha=1;E(g,'#ffe9a0',322,top+44,28);E(g,'#f2d27e',314,top+38,5);E(g,'#f2d27e',330,top+53,7)}
  for(let k=-more;k<=more;k++){g.save();g.translate(k*400,0);if(k&1){g.translate(400,0);g.scale(-1,1)}P(g,'#2d2058',0,gy-20,60,gy-72,130,gy-34,210,gy-88,300,gy-40,400,gy-78,400,gy+60,0,gy+60);g.restore()}
  /* the house, windows lit */
  R(g,'#1f1740',40,gy-104,130,110);P(g,'#33235f',28,gy-102,105,gy-150,182,gy-102);for(let i=0;i<3;i++){R(g,(Math.sin(clock*.7+i*2)>-.8)?'#ffcf6a':'#5a4680',54+i*38,gy-86,22,26,3);L(g,'#1f1740',2,65+i*38,gy-86,65+i*38,gy-60)}R(g,'#6b3f63',92,gy-46,26,50,3);
  g.fillStyle='#3f6b4a';g.fillRect(-O,gy,vw,vh);for(let i=0;i<22+O/9;i++)E(g,i%2?'#4b7d56':'#386043',hash(i,1)*vw-O,gy+4+hash(i,2)*30,16,7);for(let i=0;i<5;i++)bushArt(g,'#4f9a57',[8,212,250,382,340][i],gy-4+(i%2)*6,1);for(let i=0,X=70;X<O+20;X+=46+hash(i,6)*70,i++){bushArt(g,'#4f9a57',-X,gy-4+(i%2)*6,1);bushArt(g,'#4f9a57',400+X,gy-4+((i+1)%2)*6,1)}
  if(room>150){g.strokeStyle='#1a1336';g.lineWidth=2;g.beginPath();g.moveTo(-5,top+16);g.quadraticCurveTo(130,top+70,280,top+20);g.stroke();for(let i=0;i<7;i++){const q=(i+.5)/7,X=-5+285*q,Y=top+16+Math.sin(q*3.14)*27,c=SUIT[i%5];g.globalAlpha=.25;E(g,c,X,Y+7,13);g.globalAlpha=1;EO(g,c,X,Y+7+Math.sin(clock*2+i)*1.2,6,7.4)}}
  /* friends wander past; you stand at the front */
  for(let i=0;i<4;i++){const f=FOLK[(i*5+v.rounds*3)%12],q=((clock*(9+i*3)+i*140)%(vw+120))-60-O,d=i%2?1:-1,X=d>0?q:400-q;critter(g,X,gy+2+i*3,.92,{sp:f.sp,cc:f.c,coat:'teal',hat:NPCHAT[f.n]},{fx:d,fy:.4,walk:clock*8+i,move:1,t:clock+i,blink:(clock+i)%3.4<.12})}
  const D=joy>0&&!calm?dance(v.eq.dance,clock):{};joy-=dt;critter(g,206+(D.x||0),gy+24+(D.y||0),2,{sp:v.eq.crit,coat:v.eq.coat,hat:v.eq.hat},{fx:Math.sin(clock*.6)*.7,fy:1,t:clock,mood:joy>0?'happy':'',blink:clock%3.1<.13,rot:D.rot,sx:D.sx,sy:D.sy});form(g,268,gy+28,1.3,v.eq.form,{t:clock,blink:clock%4<.12})}
let homeTop=60,homeBot=300,joy=0,preview=null;

/* ==== Screens ==== */
const ui=$('ui');let screen='',cards=[],pickMap=0,tab='crit',bookTab='seals',votes=null;
function show(h,c){ui.innerHTML=h;ui.className=c||'';ui.hidden=!h;$('hud').hidden=mode!=='play'&&mode!=='ending';preview=null;measure();thumbs()}
function measure(){const q=ui.querySelector('.gap');if(!q)return;const b=q.getBoundingClientRect();homeTop=b.top;homeBot=b.bottom}
/* Draw every little picture on the current screen. */
function thumbs(){for(const c of ui.querySelectorAll('canvas[data-k]'))thumb(c,c.dataset.k,c.dataset.lock);for(const c of ui.querySelectorAll('canvas[data-map]'))miniMap(c,MAPS.find(m=>m.id===c.dataset.map));for(const c of ui.querySelectorAll('canvas[data-f]')){const f=FAMED.findIndex(q=>q.id===c.dataset.f),x=c.getContext('2d');critter(x,c.width/2,c.height*.82,c.width/60,{sp:['mole','hare','badger','frog','fox','owl'][f],coat:['velvet','ember','night','petal','tux','moss'][f],hat:['none','comet','top','jester','mask','wizard'][f]},{t:1,mood:'sly'});if(c.dataset.lock)silhouette(x,c)}}
function silhouette(x,c){x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#4b3f77';x.fillRect(0,0,c.width,c.height);x.restore()}
function thumb(c,key,lock,t){const x=c.getContext('2d'),W=c.width,H=c.height,[cat,id]=key.split(':');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.save();const k={sp:v.eq.crit,coat:v.eq.coat,hat:'none'},z=W/58;t=t||0;
  if(cat==='crit')critter(x,W/2,H*.78,z*1.08,{...k,sp:id,hat:'none'},{t});else if(cat==='coat')critter(x,W/2,H*.78,z*1.08,{...k,coat:id},{t});else if(cat==='hat'){if(id==='none')critter(x,W/2,H*.78,z*1.08,k,{t});else critter(x,W/2,H*.86,z*1.05,{...k,hat:id},{t})}
  else if(cat==='form')form(x,W/2,H*.6,z*1.35,id,{t});else if(cat==='bub')bubble(x,W/2,H/2,W*.33,id,t+.4);else if(cat==='trail'){if(id==='none')L(x,'#8d80b5',4,W*.3,H*.5,W*.7,H*.5);else for(let i=0;i<7;i++)mark(x,id,W*(.16+i*.11),H*(.66-Math.sin(i*.55+t)*.24),W*.065,(i+2)/9,i)}
  else{const d=dance(id,t||.42);critter(x,W/2+(d.x||0)*z*.6,H*.8+(d.y||0)*z*.45,z*.92,{...k,hat:v.eq.hat},{t,mood:'happy',arms:1,rot:d.rot,sx:d.sx,sy:d.sy})}
  x.restore();if(lock)silhouette(x,c)}
const bar=(a,b,c)=>`<i class="bar"><i style="width:${clamp(a/b*100,0,100).toFixed(1)}%;${c?'background:'+c:''}"></i></i>`;
function topBar(){return`<div class="top"><div class="lv"><b>${v.lv}</b><span><small>Level ${v.lv}${v.moon?', season '+(v.moon+1):''}</small>${bar(v.xp,xpNeed(v.lv),'#7ad98a')}</span></div><span class="coin">${ic('btn',20)}<b id="purse">${fmt(v.coins)}</b></span><button class="ib" data-a="settings" aria-label="Settings">${ic('gear')}</button></div>`}
function nav_(on){const n=Object.keys(v.fresh).length,can=canBox(v);return`<nav>${[['home','Party','door'],['looks','Looks','hanger'],['book','Book','book'],['goals','Goals','flag']].map(([a,t,i])=>`<button data-a="${a}" class="${on===a?'on':''}" ${on===a?'aria-current="page"':''}>${ic(i,23)}<span>${t}</span>${a==='looks'&&(n||can)?'<em></em>':''}</button>`).join('')}</nav>`}
const pct=o=>{const e=['guest','warden','trick'].map(k=>[k,Math.floor(o[k]*100),o[k]*100%1]);let r=100-e.reduce((a,b)=>a+b[1],0);e.slice().sort((a,b)=>b[2]-a[2]).forEach(q=>{if(r-->0)q[1]++});return Object.fromEntries(e.map(q=>[q[0],q[1]]))};
function home(){mode='home';s=null;screen='home';votes=null;if(!cards.length){cards=ballot(v);pickMap=0}const ball=ballReady(v),o=pct(roleOdds(v)),n=nextUnlock(v),set=v.rounds<3,sl=sealCount(v);
  show(topBar()+`<div class="gap">${ball&&Page.innerHeight<700?'':'<h1>The Turnip Trick</h1>'}</div><div class="low">
  ${ball?`<button class="ball" data-a="ball"><b>${v.ball>v.moon?'Play the Midnight Ball again':'The Midnight Ball is open'}</b><small>The final party. Catch the Midnight Gardener three times.</small></button>`:n?`<p class="next">${sl?`Seals ${sl} of ${M.seals} for the final party. `:''}Level ${n.lv} opens: <b>${n.u.n}</b></p>`:''}
  <div class="vote ${cards.length===1?'one':''}">${cards.map((c,i)=>{const m=MAPS.find(q=>q.id===c),b=v.seals[c]||0;return`<button data-a="map:${i}" class="${i===pickMap?'on':''}" aria-pressed="${i===pickMap}"><canvas data-map="${c}" width="200" height="260"></canvas><b>${m.name}</b><span class="pips">${['guest','warden','trick'].map(r=>`<i style="${b&ROLEBIT[r]?'background:'+ROLE[r].c:''}" title="${ROLE[r].n} seal"></i>`).join('')}</span><span class="vs"></span></button>`}).join('')}</div>
  ${set?`<p class="set">${ic(RI[FIRST[v.rounds]],22)}<span><b>Next you’re ${FIRST[v.rounds]==='guest'?'a guest':'the '+ROLE[FIRST[v.rounds]].n.toLowerCase()}</b>After your first three rounds, you can wish for a role here.</span></p>`:`<div class="wish" role="group" aria-label="Role you would like">${[['any','Any role'],['guest','Guest'],['warden','Warden'],['trick','Trickster']].map(([k,t])=>`<button data-a="wish:${k}" class="${v.wish===k?'on':''}" style="--c:${k==='any'?'#8d80d8':ROLE[k].c}"><b>${t}</b><small>${k==='any'?'No wish':o[k]+'%'}</small></button>`).join('')}</div>`}
  ${v.lv>=5?`<button class="knack" data-a="knacks"><small>Knack</small><b>${KNACKS.find(k=>k.id===v.knack).name}</b><small>change</small></button>`:''}
  <button class="go" data-a="start">Start the party</button><p class="note">Everyone else here is a computer character.</p></div>`+nav_('home'),'home')}
/* Computer characters vote too. Yours counts as four. */
function castVotes(){if(votes)return;mode='home';if(cards.length<2)return begin(cards[0]);votes={n:cards.map((_,i)=>i===pickMap?4:0),t:[]};const seq=[];for(let i=0;i<7;i++)seq.push(Math.random()*cards.length|0);const B=[...ui.querySelectorAll('.vote button')];ui.querySelector('.go').textContent='Counting votes…';ui.classList.add('busy');const put=(i,c)=>{const e=document.createElement('i');e.style.background=c;B[i].querySelector('.vs').append(e)};for(let i=0;i<4;i++)put(pickMap,'#fff');
  const fin=()=>{for(const t of votes.t)clearTimeout(t);let b=pickMap;const n=cards.map((_,i)=>i===pickMap?4:0);for(const q of seq)n[q]++;n.forEach((q,i)=>{if(q>n[b])b=i});B.forEach((e,i)=>e.classList.toggle('won',i===b));SFX.level();votes.t=[setTimeout(()=>begin(cards[b]),480)];votes.skip=()=>{clearTimeout(votes.t[0]);begin(cards[b])}};
  seq.forEach((q,i)=>votes.t.push(setTimeout(()=>{put(q,FOLK[(i*3+v.rounds)%12].c);SFX.count(i)},130+i*110)));votes.t.push(setTimeout(fin,1050));votes.skip=fin}
function begin(map){votes=null;const role=rollRole(v),p=planRound(v,role);cards=[];const easy=v.rounds<3;startRound({map,role,twist:easy?'':p.twist,famed:easy?'':p.famed,skill:easy?0:skillAt(v),knack:v.knack,easy,first:v.rounds===0,find:planFind(v),grudge:v.grudge});if(v.rounds>0)reveal();else teach()}
function reveal(){mode='reveal';const r=s.role0,q=ROLE[r],tw=TWISTS.find(t=>t.id===s.twist),f=s.famed;SFX.hero();$('hud').hidden=true;show(`<div class="rev" data-a="go" style="--c:${q.c}"><small>${s.final?'The Midnight Ball':s.map.name}</small><div class="em">${ic(RI[r],84)}</div><p>You’re ${r==='guest'?'a':'the'}</p><h2>${q.n}</h2><p class="g">${s.final?'The Midnight Gardener is hiding among the guests. Catch them three times before eight people are turned.':q.g}</p>${tw?`<p class="tw"><b>Twist: ${tw.name}</b>${tw.text}</p>`:''}${f?`<p class="tw"><b>Wanted: ${f.name}</b>A famous trickster is here. ${f.text}</p>`:''}<button class="go" data-a="go">I’m ready</button></div>`,'full')}
function goPlay(){if(mode!=='reveal')return;mode='play';show('');last=performance.now();if(s.o.grudge&&s.role0!=='trick'){}says.push({i:1,t:s.o.grudge?'You got me last time. I’m watching you.':'Evening! Lovely party.',a:-.6,d:2.8})}
/* What to call a round that wasn’t a win: say what really happened. */
function headline(R0){const out=s.chars[0].out;if(s.over==='caught')return R0==='trick'?'You were bubbled':'Your side won';if(s.over==='harvest')return out?'You were turned':'Too many turnips';return R0==='trick'?(s.down>=s.quota-1?'One short':'Time’s up'):out?'You were turned':'The party made it'}
/* Results. Nothing starts by itself from here. */
function results(again){if(mode!=='ending')return;mode='result';screen='result';$('banner').hidden=true;const r=result,w=r.v.win,k=s.chars[s.tk],R0=s.role0,cat=s.catcher!=null&&s.over==='caught'?s.chars[s.catcher]:null;let how='';
  if(cat&&cat.i&&s.tk){const q=cat.src[s.tk];how=cat.name+' caught '+k.name+(q==='saw'?', who was seen doing it.':q==='dust'?' after spotting purple dust.':q==='you'?' because you pointed them out.':' after watching everyone closely.')}else if(cat&&cat.i)how=cat.name+(({saw:' saw you do it.',dust:' spotted your purple dust.'})[cat.src[0]]||' put the clues together.');else if(cat)how='You caught '+(s.final?'the Midnight Gardener':k.name)+(s.famed?', also known as '+s.famed.name:'')+'.';else if(s.over==='time')how=s.tk?k.name+' was the trickster all along.':'You turned '+s.down+' of the '+s.quota+' you needed.';else how=s.tk?k.name+' was the trickster.':'Nobody could stop you.';
  if(R0==='warden'&&!s.final&&!w&&s.over==='time'&&!s.st.out)how='The bell rang with guests still standing. A win and a seal need a catch, and '+k.name+' was the trickster.';if(R0==='warden'&&!s.final&&!w&&s.over==='caught')how+=' You were a turnip by then, so there’s no seal this time.';if(R0!=='trick'&&!w&&s.st.out)how+=' You lasted '+Math.round(s.st.out)+' seconds.';
  const hd=s.final?(w?'The party is saved!':'The Gardener got away'):called?'You called it!':w?({guest:'Still standing!',warden:'Trickster caught!',trick:'What a harvest!'})[R0]:headline(R0);if(w)joy=6;if(!again)SFX[w?'win':'click']();
  const gl=r.gifts.filter(q=>lookOf(q).src[0]!=='L');const tl=s.final?'':(!w?({guest:'Tip: stay with people who have a green tick.',warden:'Tip: watch who has purple dust just after a poof.',trick:'Tip: wait until no eyes are showing before you strike.'})[R0]:'');
  show(topBar()+`<div class="gap"></div><div class="sheet"><h2 class="${w?'w':''}">${hd}</h2><p>${how}</p>
  ${r.seal?`<div class="stamp" style="--c:${ROLE[R0].c}">${ic(RI[R0],24)}<span><b>New seal: ${s.map.name}</b>Won as the ${ROLE[R0].n.toLowerCase()}. ${sealCount(v)} of ${M.seals} for the final party.</span></div>`:''}
  ${s.final&&w?`<div class="up"><h3>Thank you for playing</h3><p>The turnips have all turned back, and the music has started again. A new season brings sharper guests and a fresh set of seals. You keep every look.</p><button class="alt" data-a="season">Start season ${v.moon+2}</button></div>`:''}
  ${r.ups.map(q=>`<div class="up"><h3>Level ${q.lv}!</h3>${q.box?'<p>You also get a free hatbox.</p>':''}${q.u.map(a=>`<div class="un">${a.id?`<canvas data-map="${a.id}" width="96" height="96"></canvas>`:a.look?`<canvas data-k="${a.look}" width="96" height="96"></canvas>`:`<span class="tag">${a.k}</span>`}<span><b>${a.n}</b>${a.t}</span></div>`).join('')}</div>`).join('')}
  ${gl.length||r.poster?`<div class="up"><h3>${r.poster?'Poster found: '+FAMED.find(f=>f.id===r.poster).name:'New look'+(gl.length>1?'s':'')}</h3>${gl.map(q=>`<div class="un"><canvas data-k="${q}" width="96" height="96"></canvas><span><b>${lookOf(q).name}</b>${CATS.find(c=>c[0]===lookOf(q).cat)[1]}</span></div>`).join('')}</div>`:''}
  <ul class="tally">${r.L.map(l=>`<li><span>${l.n}</span><b>${l.c?'+'+l.c:'Yours'}</b></li>`).join('')}${r.goals.map(q=>`<li class="gd"><span>Goal done: ${q.t}</span><b>+40</b></li>`).join('')}${r.awards.map(q=>`<li class="gd"><span>Award: ${q.t}</span><b>+25</b></li>`).join('')}<li class="sum"><span>Buttons earned</span><b data-n="${r.c}">0</b></li></ul>
  <div class="xp"><small>Level ${v.lv}</small>${bar(v.xp,xpNeed(v.lv),'#5fbf72')}<small>${fmt(xpNeed(v.lv)-v.xp)} to go</small></div>
  ${tl?`<p class="tip">${tl}</p>`:''}</div><div class="foot">${v.free&&boxPool(v).length?`<button class="alt" data-a="box:r">${ic('box',24)}Open a hatbox</button>`:''}<button class="go" data-a="home">${s.final?'Back to the porch':'Next party'}</button></div>`,'res');
  if(again){for(const e of ui.querySelectorAll('[data-n]'))e.textContent='+'+fmt(+e.dataset.n);return}if(r.ups.length)setTimeout(()=>SFX.level(),500);if(r.seal)setTimeout(()=>SFX.seal(),260);for(const e of ui.querySelectorAll('[data-n]'))countUp(e,+e.dataset.n)}
function countUp(e,n){if(calm||n<3){e.textContent='+'+fmt(n);return}const t0=performance.now();let c=0;const f=t=>{const q=clamp((t-t0)/800,0,1),k=1-Math.pow(1-q,3);e.textContent='+'+fmt(n*k);if(q*12>c){SFX.count(c++)}if(q<1&&e.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}
/* Looks: a hatbox (real odds shown), a shelf you can buy from directly, and everything you own. */
const srcText=l=>l.src[0]==='L'?'Level '+l.src.slice(1):l.src==='P'?'Poster':l.src==='F1'?'Final party':l.src==='A'?'Award':'Hatbox';
function looks(){mode='home';s=null;screen='looks';const list=LOOKS[tab],od=boxOdds(v),left=boxPool(v).length,own=list.filter(l=>v.own[l.key]).length,go=canBox(v);for(const l of list)if(v.fresh[l.key])l.nw=1;
  show(topBar()+`<div class="page"><div class="pv"><canvas id="pv" width="330" height="270"></canvas><div class="hb"><b>Hatbox</b>${left?`<small>Always something new.<br>${od.map((q,i)=>q?RAR[i]+' '+q+'%':'').filter(Boolean).join(', ')}.<br>Rare or better within ${Math.max(1,M.pity-v.pity)}.</small><button class="${go?'go':'off'}" data-a="box:l">${v.free?`Open free (${v.free})`:`${ic('btn',18)} ${M.box}`}</button>`:'<small>You’ve found everything a hatbox can hold.</small>'}</div></div>
  ${v.shelf.length?`<h3>On the shelf <small>changes after each round</small></h3><div class="shelf">${v.shelf.map(k=>{const l=lookOf(k),p=M.shelf[l.r];return`<button data-a="buy:${k}" class="r${l.r} ${v.coins<p?'poor':''}"><canvas data-k="${k}" width="96" height="96"></canvas><b>${l.name}</b><small>${ic('btn',15)} ${p}</small></button>`}).join('')}</div>`:''}
  <div class="tabs">${CATS.map(([c,t])=>`<button data-a="tab:${c}" class="${c===tab?'on':''}">${t}${LOOKS[c].some(l=>v.fresh[l.key])?'<em></em>':''}</button>`).join('')}</div><p class="cnt">${own} of ${list.length} found. ${({crit:'Who you are at the party.',hat:'Worn on your head.',coat:'What you wear.',trail:'What you leave behind when you run.',form:'What people become when you trick them.',bub:'What your horn blows.',dance:'How you celebrate a win.'})[tab]}</p>
  <div class="grid">${list.slice().sort((a,b)=>(v.own[b.key]?1:0)-(v.own[a.key]?1:0)||a.r-b.r).map(l=>{const o=v.own[l.key];return`<button data-a="wear:${l.key}" class="r${l.r} ${v.eq[tab]===l.id?'on':''} ${o?'':'lk'}" ${o?'':'aria-disabled="true"'}><canvas data-k="${l.key}" ${o?'':'data-lock="1"'} width="116" height="116"></canvas><b>${o?l.name:srcText(l)}</b>${l.nw&&o?'<em>New</em>':''}</button>`}).join('')}</div></div>`+nav_('looks'),'pg');
  for(const l of list){delete v.fresh[l.key];delete l.nw}save();
  preview=()=>{const c=$('pv');if(!c)return;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,330,270);const G=x.createRadialGradient(150,130,20,150,140,170);G.addColorStop(0,'#7a5bb0');G.addColorStop(1,'#7a5bb000');x.fillStyle=G;x.fillRect(0,0,330,270);const D=tab==='dance'&&!calm?dance(v.eq.dance,clock):{};E(x,'#0004',150,216,66,14);if(tab==='trail'||v.eq.trail!=='none')for(let i=0;i<8;i++){const q=(clock*.8+i/8)%1;mark(x,v.eq.trail,110-q*84,206-Math.sin(q*3)*16,11,1-q,i)}
    critter(x,150+(D.x||0)*3,196+(D.y||0)*2.6,3.5,{sp:v.eq.crit,coat:v.eq.coat,hat:v.eq.hat},{fx:Math.sin(clock*.8)*.6,fy:1,t:clock,mood:tab==='dance'?'happy':'',arms:tab==='dance',blink:clock%3<.13,rot:D.rot,sx:D.sx,sy:D.sy});form(x,262,190,2.1,v.eq.form,{t:clock});if(tab==='bub'){bubble(x,266,82,34,v.eq.bub,clock)}}}
let boxBack='l';function boxOpen(){const l=openBox(v);if(!l){return}save();mode='home';hiss(.5,{f:300,to:900,v:.12});show(`<div class="open r${l.r}" data-a="boxdone"><div class="lid">${ic('box',150)}</div><div class="got"><canvas data-k="${l.key}" width="300" height="300"></canvas><small>${RAR[l.r]}</small><h2>${l.name}</h2><p>${CATS.find(c=>c[0]===l.cat)[1]}</p><button class="go" data-a="wearnow:${l.key}">Wear it now</button><button class="alt" data-a="boxdone">Keep for later</button></div></div>`,'full');
  const o=ui.firstChild,t=setTimeout(()=>{if(!o.isConnected)return;o.classList.add('done');SFX.box(l.r);confetti(l.r)},calm?60:[500,600,900,1200][l.r]);o.addEventListener('click',e=>{if(!o.classList.contains('done')){e.stopPropagation();clearTimeout(t);o.classList.add('done');SFX.box(l.r);confetti(l.r)}},{capture:true})}
function confetti(r){if(calm||r<1)return;const o=ui.firstChild;for(let i=0;i<[0,10,26,60][r];i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}%;background:${SUIT[i%6]};animation-delay:${Math.random()*.4}s;animation-duration:${1.4+Math.random()*1.2}s`;o.append(e)}}
function book(){mode='home';s=null;screen='book';const T1=[['seals','Seals'],['posters','Posters'],['awards','Awards'],['notes','Notes']];let h='';
  if(bookTab==='seals'){const n=sealCount(v);h=`<p class="cnt">Win on each map in each role. ${n} of 24 seals. The final party opens at ${M.seals}.</p>${bar(n,M.seals,'#ffcf4a')}<div class="rows">${MAPS.filter(m=>m.lv<99).map(m=>{const o=m.lv<=v.lv,b=v.seals[m.id]||0;return`<div class="row ${o?'':'lk'}"><canvas data-map="${m.id}" width="96" height="96"></canvas><span><b>${o?m.name:'Opens at level '+m.lv}</b>${m.blurb}</span><span class="se">${['guest','warden','trick'].map(r=>`<i class="${b&ROLEBIT[r]?'y':''}" style="--c:${ROLE[r].c}" title="${ROLE[r].n}">${ic(RI[r],18)}</i>`).join('')}</span></div>`}).join('')}<div class="row fin ${ballReady(v)?'':'lk'}"><canvas data-map="ball" width="96" height="96"></canvas><span><b>The Midnight Ball</b>${v.ball?(n=>'Won '+n+(n>1?' times.':' time.'))(Math.max(v.ball,v.tot.finales||0)):'The Midnight Gardener is waiting.'}</span></div></div>`}
  if(bookTab==='posters')h=`<p class="cnt">Famous tricksters turn up now and then. Be there when they’re caught. ${Object.keys(v.posters).length} of 6.</p><div class="posters">${FAMED.map(f=>{const o=v.posters[f.id];return`<div class="${o?'':'lk'}"><small>${o?'Unmasked':'Wanted'}</small><canvas data-f="${f.id}" ${o?'':'data-lock="1"'} width="150" height="150"></canvas><b>${f.lv<=v.lv||o?f.name:'Level '+f.lv}</b><p>${f.lv<=v.lv||o?f.text:'Not seen around here yet.'}</p></div>`}).join('')}</div>`;
  if(bookTab==='awards')h=`<p class="cnt">${Object.keys(v.awards).length} of ${AWARDS.length} awards.</p><div class="rows">${AWARDS.map(a=>{const o=v.awards[a.id],n=Math.min(a.n,v.tot[a.k]||0);return`<div class="row aw ${o?'':'nt'}"><span><b>${a.t}</b>${a.d}</span><span class="ok">${o?ic('tick',24):fmt(n)+' / '+fmt(a.n)}</span></div>`}).join('')}</div>`;
  if(bookTab==='notes'){const t=v.tot;h=`<p class="cnt">What you know so far.</p><div class="rows">${[['Green tick','You could see them when it went poof, so they’re innocent.'],['Purple dust','The trickster sparkles for a few seconds after each trick, and leaves a trail. A trick nobody sees leaves less dust.'],['Raised wand','If a wand goes up near you, step back at once.'],['Bushes','Nobody can see you inside unless they come close.'],['The horn','If the warden falls, any guest can pick it up and become the hero.'],...TWISTS.map(q=>q.lv<=v.lv?['Twist: '+q.name,q.text]:['A twist you haven’t met','Opens at level '+q.lv+'.'])].map(q=>`<div class="row aw"><span><b>${q[0]}</b>${q[1]}</span></div>`).join('')}</div><h3>Your records</h3><div class="rows">${[['Rounds',v.rounds],['Wins as a guest',t.winGuest],['Wins as the warden',t.winWarden],['Wins as the trickster',t.winTrick],['Right accusations',t.right],['Unseen tricks',t.clean]].map(q=>`<div class="row aw"><span><b>${q[0]}</b></span><span class="ok">${fmt(q[1]||0)}</span></div>`).join('')}</div>`}
  show(topBar()+`<div class="page"><div class="tabs">${T1.map(([c,t])=>`<button data-a="bt:${c}" class="${c===bookTab?'on':''}">${t}</button>`).join('')}</div>${h}</div>`+nav_('book'),'pg')}
function goals(){mode='home';s=null;screen='goals';const up=[];for(let l=v.lv+1;l<=M.maxLv&&up.length<5;l++)for(const u of unlocksAt(l))up.push({l,u});
  show(topBar()+`<div class="page"><h3>Goals</h3><p class="cnt">Each one gives 40 buttons. Take as long as you like.</p><div class="rows">${v.goals.map(q=>{const d=GOALS[q.i];return`<div class="row gl"><span><b>${d.t}</b>${bar(q.a,d.n,'#ff8fb3')}</span><span class="ok">${Math.min(q.a,d.n)} / ${d.n}</span></div>`}).join('')}</div><h3>Coming up</h3><div class="rows">${up.slice(0,5).map(q=>`<div class="row"><span class="tag">Lv ${q.l}</span><span><b>${q.u.n}</b>${q.u.k==='Look'?'A new look to wear.':q.u.t}</span></div>`).join('')||'<p class="cnt">You’ve opened everything. The seals and looks are still there to finish.</p>'}</div><h3>The long game</h3><div class="rows"><div class="row gl"><span><b>Open the Midnight Ball</b>${bar(sealCount(v),M.seals,'#ffcf4a')}</span><span class="ok">${sealCount(v)} / ${M.seals}</span></div><div class="row gl"><span><b>Fill the wardrobe</b>${bar(Object.keys(v.own).length,ALL.length,'#9a7bf0')}</span><span class="ok">${Object.keys(v.own).length} / ${ALL.length}</span></div></div>${v.ball>v.moon?`<button class="go" data-a="season">Start season ${v.moon+2}</button><p class="cnt">Guests get sharper and the seals start again. You keep your level and looks.</p>`:''}</div>`+nav_('goals'),'pg')}
let sure=0;let back='home';function closeBox(){sure=0;if(back==='result'&&s&&result){mode='ending';results(true)}else(DO[back]||DO.home)()}
function settings(from){const inR=mode==='pause';if(screen!=='settings')back=screen;screen='settings';show(`<div class="modal"><div class="box"><h2>${inR?'Paused':'Settings'}</h2>${inR?`<button class="go" data-a="resume">Carry on</button>`:''}<button class="opt" data-a="mute">${ic(v.mute?'mute':'snd')}<span>Sound is ${v.mute?'off':'on'}</span></button><button class="opt" data-a="side">${ic('wand')}<span>Action button on the ${v.left?'left':'right'}</span></button><p>Drag anywhere to move. Tap the big button, or tap a character, to act. On a keyboard, move with the arrow keys or WASD and act with the space bar.</p>${canSave?'':'<p><b>This browser isn’t letting the game save.</b> You can still play.</p>'}${inR?`<button class="alt" data-a="leave">Leave this round</button>`:`${sure?`<p><b>Erase all progress?</b> This can’t be undone.</p><div class="two"><button class="alt" data-a="noreset">Keep it</button><button class="bad" data-a="reset">Erase</button></div>`:`<button class="alt" data-a="askreset">Reset progress</button>`}<button class="go" data-a="closebox">Done</button>`}</div></div>`,'full dim')}
function knacks(){screen='knacks';show(`<div class="modal"><div class="box"><h2>Pick a knack</h2><p>Each one helps with something and costs you something.</p>${KNACKS.map(k=>{const o=k.lv<=v.lv;return`<button class="opt ${v.knack===k.id?'on':''}" ${o?'':'disabled'} data-a="knack:${k.id}"><span><b>${o?k.name:'Level '+k.lv}</b>${o?k.text:k.name}</span></button>`}).join('')}<button class="go" data-a="home">Done</button></div></div>`,'full dim')}
function pause(){if(mode!=='play')return;mode='pause';stick=null;keys={};settings()}
const DO={closebox:closeBox,home(){sure=0;home()},looks,book,goals,settings(){sure=0;settings()},knacks,start:castVotes,go:goPlay,pause,resume(){mode='play';show('');hud(true)},
  map(i){pickMap=+i;for(const[n,b]of[...ui.querySelectorAll('.vote button')].entries()){b.classList.toggle('on',n===pickMap);b.setAttribute('aria-pressed',n===pickMap)}},wish(k){v.wish=k;save();home()},knack(k){v.knack=k;save();knacks()},
  ball(){startRound({map:'ball',role:'warden',final:true,skill:Math.min(1.1,.5+.12*v.moon),knack:v.knack,find:null});reveal()},season(){if(newSeason(v)){save();SFX.big();cards=[];home()}},
  tab(t){tab=t;const y=0;looks()},bt(t){bookTab=t;book()},wear(k){const l=lookOf(k);if(!v.own[k])return;v.eq[l.cat]=l.id;save();const y=ui.querySelector('.page').scrollTop;looks();ui.querySelector('.page').scrollTop=y;SFX.point()},
  buy(k){if(buyShelf(v,k)){save();boxBack='l';const l=lookOf(k);SFX.box(Math.max(1,l.r));v.eq[l.cat]=l.id;tab=l.cat;save();looks()}else SFX.lose()},
  box(b){boxBack=b;if(!canBox(v))return;boxOpen()},boxdone(){boxBack==='r'?home():looks()},wearnow(k){const l=lookOf(k);v.eq[l.cat]=l.id;delete v.fresh[k];tab=l.cat;save();boxBack==='r'?home():looks();joy=3},
  mute(){v.mute=!v.mute;save();if(out)out.gain.value=v.mute?0:.5;muteIcon();settings()},side(){v.left=!v.left;save();actKey='';settings()},leave(){mode='home';home()},askreset(){sure=1;settings()},noreset(){sure=0;settings()},reset(){sure=0;try{localStorage.removeItem(KEY)}catch{}v=newSave();fillGoals(v);restock(v);cards=[];save();boot()}};
function muteIcon(){$('mute').innerHTML=ic(v.mute?'mute':'snd');$('mute').setAttribute('aria-label',v.mute?'Turn sound on':'Turn sound off')}
ui.addEventListener('click',e=>{audio();if(votes){votes.skip&&votes.skip();return}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[a,...r]=b.dataset.a.split(':');if(!/box|buy|start|go/.test(a))SFX.click();DO[a]&&DO[a](r.join(':'))});
$('pause').addEventListener('click',()=>{audio();pause()});$('mute').addEventListener('click',()=>{audio();v.mute=!v.mute;if(out)out.gain.value=v.mute?0:.5;save();muteIcon()});
$('act').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audio();doAct()});$('act').addEventListener('click',e=>{if(e.detail===0)doAct()});
/* ==== Touch, mouse and keys ==== */
cv.addEventListener('pointerdown',e=>{audio();if(mode==='ending'){if(endT>.9)results();return}if(mode!=='play'||stick)return;stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),far:0};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!stick||e.pointerId!==stick.id)return;stick.x=e.clientX;stick.y=e.clientY;const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=hyp(dx,dy);stick.far=Math.max(stick.far,d);if(d>56){stick.x0=stick.x-dx/d*56;stick.y0=stick.y-dy/d*56}});
const drop=e=>{if(!stick||e.pointerId!==stick.id)return;const q=stick;stick=null;if(e.type==='pointerup'&&q.far<9&&performance.now()-q.t<280&&mode==='play'){const b=stage.getBoundingClientRect(),k=vw/stage.clientWidth,X=(q.x-b.left)*k+cam.x,Y=q.y*k+cam.y;let c=null,d=36;for(const o of s.chars)if(o.i&&!o.out&&s.vis[o.i]){const z=hyp(o.x-X,o.y-14-Y);if(z<d){d=z;c=o}}if(c&&!s.chars[0].out)doAct(c.i)}};
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,drop);
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')keysOn=false;else if(e.pointerType==='mouse')keysOn=true},true);
addEventListener('keydown',e=>{const k=KM[e.code];if(k)keysOn=true;if(mode==='play'){if(k){e.preventDefault();keys[k]=1;audio()}if((e.code==='Space'||e.code==='KeyE')&&!e.repeat){e.preventDefault();audio();doAct()}if(e.code==='Escape'||e.code==='KeyP')pause()}else if(mode==='pause'&&e.code==='Escape')DO.resume();else if(e.code==='Escape'&&mode!=='play'&&screen==='settings'){e.preventDefault();closeBox()}else if(e.code==='Escape'&&mode==='home'&&screen==='knacks'){e.preventDefault();DO.home()}else if(e.code==='Escape'&&mode==='home'&&ui.querySelector('.open'))DO.boxdone();else if(mode==='ending'&&(e.code==='Space'||e.code==='Enter')&&endT>.9){e.preventDefault();results()}else if(mode==='reveal'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();goPlay()}});
addEventListener('keyup',e=>{delete keys[KM[e.code]]});const calmDown=()=>{keys={};stick=null};addEventListener('blur',calmDown);document.addEventListener('visibilitychange',()=>{calmDown();if(document.hidden){if(mode==='play'&&s.t>.5)pause();save()}});
stage.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',()=>{fit();measure()});
function boot(){fit();muteIcon();if(v.rounds===0){begin('hall')}else home()}
load();size();boot();requestAnimationFrame(frame);

/* own.js */
// The Turnip Trick: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,nth=0,seed=0,busy=0,idle=0,want=null;
// one short party after another: first as the trickster, then as the warden who catches one
const party=()=>{seed=1+Math.random()*1e8|0;const role=nth%2?'warden':'trick',map=nth<2?'hall':MAPS[(nth>>1)%3].id;nth++;startRound({map,role,twist:'',famed:'',skill:.3,knack:'none',easy:true,find:null,grudge:0,seed});
 step0={a:1,b:1,c:1,d:1,h:1,out:1,map:1};s.chars[s.tk].cool=1;busy=idle=0;want=null};
const walkTo=(x,y)=>{const[a,b]=steer(s,s.chars[0],x,y);stick={id:-1,x0:-999,y0:-999,x:-999+a*56,y:-999+b*56,t:0,far:99}};
// is nobody else in the way of the bubble?
const open=(y,c,d)=>!living(s).some(o=>{if(o===y||o===c)return false;const k=((o.x-y.x)*(c.x-y.x)+(o.y-y.y)*(c.y-y.y))/(d*d||1);return k>0&&k<1&&hyp(y.x+(c.x-y.x)*k-o.x,y.y+(c.y-y.y)*k-o.y)<28});
Page.own({
 save,
 button:'#mute',
 muted:()=>v.mute,
 still:()=>Page.showing||mode!=='play',
 rest:()=>mode==='pause'||mode==='reveal'||ui.className==='pg'?100:0,
 tell:()=>`Level ${v.lv}, ${v.rounds} rounds played. ${s&&['play','pause','reveal'].includes(mode)?`In a round now, at ${s.map.name}.`:'Between rounds.'}`,
 show:{
  start(){kept=v;v=newSave();v.mute=kept.mute;v.awards.pocket=1;nth=0;party()},
  step(){if(!s||mode!=='play'&&(mode!=='ending'||endT>2.6)||s.chars[0].out||s.t>55){party();return}if(mode!=='play')return;
   const y=s.chars[0],far=c=>hyp(c.x-y.x,c.y-y.y);
   // nobody is sure enough to put an end to it
   if(y.role==='trick')for(const c of s.chars)c.sus[0]=Math.min(c.sus[0],c.horn?.5:.68);
   if(y.cool>3.5)y.cool=3.5;if(y.load>1.5)y.load=1.5;const ready=y.role==='trick'?y.cool<=.9:s.poofs>0||s.t>12;
   if(hyp(y.vx,y.vy)<14)idle++;else idle=0;
   if(--busy<=0||!want||want.i&&want.out){busy=8;want=null;
    if(idle>14){const c=spot(s);want={x:cx(s.map,c),y:cy(s.map,c)};busy=18;idle=0}
    else if(ready){if(y.role==='trick'){let b=1e9;for(const c of living(s))if(c.i){const q=pathLen(s,y,c.x,c.y)+watchers(s,y,c)*60;if(q<b){b=q;want=c}}}else want=s.chars[s.tk]}
    else{let b=1e9;for(const o of s.buttons){const q=pathLen(s,y,o.x,o.y);if(q<b){b=q;want=o}}}}
   if(!want)return;
   if(ready&&want.i){const d=far(want);if(y.role==='trick'){if(y.cool<=0&&d<T.reach&&clearLine(s,y.x,y.y,want.x,want.y,opaqueC)){doAct(want.i);busy=0;return}}
    else if(s.vis[want.i]&&d<T.range*.6&&y.load<=0&&open(y,want,d)){doAct(want.i);return}
    if(d<26){stick=null;return}}
   walkTo(want.x,want.y)},
  end(){const was=s,at=seed;stick=null;keys={};v=kept;kept=null;if(v.rounds){s=null;home();return}
   // somebody new: the same guests stand where they stood, all of them on their feet again, and wait for the first step
   cards=[];startRound({map:'hall',role:'guest',twist:'',famed:'',skill:0,knack:v.knack,easy:true,first:true,find:planFind(v),grudge:v.grudge,seed:at});
   if(was&&was.map===s.map){for(const c of s.chars){const o=was.chars[c.i];if(o){c.x=o.x;c.y=o.y;c.fx=o.fx;c.fy=o.fy}}const y=s.chars[0],m=s.map,near=c=>hyp(cx(m,c)-y.x,cy(m,c)-y.y);let k=0;for(const c of m.floor.slice().sort((a,b)=>near(a)-near(b)))if(c!==cellOf(m,y.x,y.y)&&k<6)s.buttons[k++]={x:cx(m,c),y:cy(m,c),t:0};look(s);snap();hud(true)}
   teach()}
 }
});

}