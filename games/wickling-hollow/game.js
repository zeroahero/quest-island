/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
{
/* SIM: every rule and tuning number. No drawing and no page access, so it runs alone in Node. */
const W=400,H=560;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(a,r=Math.random)=>a[r()*a.length|0];
const RAR=['Common','Uncommon','Rare','Legendary'],SLOT=[0,0,1,1,2,3],ODDS=[30,30,15,15,7.5,2.5];
const STAGE=['Hatchling','Sprout','Young','Grown'],TIERN=['','Glowing','Aurora'];
const PLACES=[
 {id:'burrow',n:'The burrow',games:['wash','feed','rock'],cost:0,d:'Home. Baths, snacks and naps.'},
 {id:'meadow',n:'Dewy meadow',games:['toss','hide'],cost:0,d:'Long grass, good for throwing and hiding.'},
 {id:'cove',n:'Tidepool cove',games:['surf'],cost:260,d:'Warm shallow waves to ride.'},
 {id:'wood',n:'Mushroom wood',games:['echo'],cost:750,d:'The mushrooms here sing back.'},
 {id:'ember',n:'Ember springs',games:['spring'],cost:1700,d:'Steam jets that lift you off your feet.'},
 {id:'cloud',n:'Cloud ridge',games:['bounce'],cost:3900,d:'Clouds you can jump on.'},
 {id:'star',n:'Starfall peak',games:['trace'],cost:7500,d:'So high that you can draw with the stars.'}];
const EGGS=[{n:'Dew egg',cost:60},{n:'Tide egg',cost:150},{n:'Spore egg',cost:330},{n:'Ember egg',cost:640},{n:'Cloud egg',cost:1100},{n:'Star egg',cost:1800}];
const KEEPERS=['Mumblerock','Sir Lichen','Dame Cinder','Billowby','Old Quiet','Everglow'];
/* 36 kinds: egg kind = floor(index/6), rarity from the slot. Look values are read by the drawing code. */
const NAMES=['Mossop','Thistlewug','Bobbinpod','Clovermump','Honeyhush','Petalorn',
 'Dribblefin','Knockshell','Wavelump','Corrunk','Blottle','Pearlwhisp',
 'Umbrellop','Curlywick','Twiggin','Glimgrub','Nightfrill','Mycorra',
 'Cinderpuff','Kettlewhump','Toastle','Sizzlewing','Tuftember','Lavalorn',
 'Driftle','Whifflet','Kitterkite','Drizzlop','Rumbelow','Skywhorl',
 'Twinklump','Moonmop','Orbiloo','Comettle','Nebuloom','Aurorelle'];
const LORE=['Naps so long that daisies move in.','Prickly to look at, soft to hug.','Counts its own peas before bed.','Always finds the lucky leaf, then eats it.','Hums when it is thinking.','Flowers turn to face it as it passes.',
 'Leaves a tiny puddle everywhere it sits.','Knocks before leaving its own shell.','Waves at every wave.','Its horns grow a new branch each birthday.','Hugs with all its arms at once.','Glows softly when someone tells the truth.',
 'Happiest five minutes before rain.','Walks in spirals and still arrives early.','Birds keep asking to rent its antlers.','Reads under its own tail light.','Only opens its frill for close friends.','Whole forests whisper its name.',
 'Sneezes little smoke rings.','Whistles when it is ready for tea.','Smells of warm bread on cold days.','Its wings crackle like a campfire.','The tuft gets taller when it is proud.','Naps in lava, complains about baths.',
 'Changes shape when nobody is looking.','Can hear a biscuit from a mile up.','Always ends up on the roof.','Brings its own weather, politely.','Its tummy rumbles before every storm.','The wind asks it for directions.',
 'Wishes on itself.','Combs its fringe by moonlight.','Has never once lost its hoop.','Late for everything, but spectacular.','There is a small galaxy in there.','Paints the sky when it sings.'];
const kindOf=s=>s/6|0,rarOf=s=>s>35?3:SLOT[s%6];
NAMES.push('Everglow');LORE.push('It dreamed of you for a hundred years.');
/* Personality: favourite game, wriggle in games, how it behaves at home. */
const PERS=[{n:'Bouncy',fav:'toss',wr:1.5,d:'Never walks when it can hop.'},{n:'Shy',fav:'hide',wr:.7,d:'Peeks from behind things.'},{n:'Sleepy',fav:'rock',wr:.4,d:'Can nap anywhere.'},{n:'Cheeky',fav:'surf',wr:1.35,d:'Spins, shows off, tricks you.'},{n:'Peckish',fav:'feed',wr:1,d:'Always near the snacks.'},{n:'Brave',fav:'bounce',wr:1.1,d:'First to try anything.'},{n:'Dreamy',fav:'trace',wr:.7,d:'Floats when lost in thought.'},{n:'Tidy',fav:'wash',wr:.8,d:'Likes everything just so.'},{n:'Musical',fav:'echo',wr:1,d:'Sways to a tune you cannot hear.'},{n:'Cosy',fav:'spring',wr:.6,d:'Follows warm spots and friends.'}];
const TIER=[10,14,24,42,70,112,172],STARPAY=[0,.6,1,1.5],GROW=[0,3,5,8],NEED=[28,38,52,70],STAGEAT=[0,.12,.45,1];
const UPS=[
 {id:'blanket',n:'Picnic blanket',d:'One more friend tags along and grows with you.',cost:[90,420,1700,5200]},
 {id:'tea',n:'Growing tea',d:'Everyone grows 12% faster.',cost:[70,240,800,2300,5600]},
 {id:'purse',n:'Pip purse',d:'Earn 10% more pips.',cost:[80,280,900,2600,6200]},
 {id:'kit',n:'Care kit',d:'Bigger sponge, wider targets, softer edges in every game.',cost:[110,460,1500,4300]},
 {id:'ribbon',n:'Lucky ribbon',d:'Better odds of rare and legendary kinds in every egg.',cost:[160,650,2200,6000]}];
/* use: what creatures do with it. w: hangs on the wall. */
const DECOR=[
 {n:'Leaf bed',c:0,p:1,u:'sleep'},{n:'Moss rug',c:0,p:1,u:'sit',flat:1},{n:'Fern pot',c:40,p:1,u:'peek'},{n:'Toadstool seat',c:70,p:1,u:'sit'},{n:'Bunting',c:90,p:2,w:1},
 {n:'Puddle bath',c:140,p:2,u:'splash'},{n:'Bounce drum',c:220,p:2,u:'bounce'},{n:'Floor lantern',c:260,p:2,u:'warm'},{n:'Round picture',c:300,p:2,w:1},{n:'Snack stump',c:380,p:3,u:'eat'},
 {n:'Chime rack',c:520,p:3,u:'play'},{n:'Log swing',c:700,p:3,u:'swing'},{n:'Book nook',c:850,p:3,u:'look'},{n:'Pebble hearth',c:1100,p:3,u:'warm'},{n:'Star mobile',c:1300,p:3,w:1},
 {n:'Bubble jar',c:1700,p:3,u:'look'},{n:'Curly slide',c:2200,p:4,u:'slide'},{n:'Sun clock',c:2500,p:3,w:1},{n:'Cloud sofa',c:3000,p:4,u:'sleep'},{n:'Crystal patch',c:3600,p:4,u:'peek'},
 {n:'Spyglass',c:4500,p:4,u:'look'},{n:'Moon lamp',c:5500,p:4,u:'warm'},{n:'Little fountain',c:7000,p:5,u:'splash'},{n:'Golden acorn',c:-1,p:6,u:'sit'}];
const THEMES=[{n:'Burrow',c:0},{n:'Seaside',c:350},{n:'Toadstool',c:900},{n:'Hearth',c:2000},{n:'Cloud',c:3800},{n:'Starry',c:7000}];
const FOLK=[
 {n:'Pim Oddsocks',fav:0,hi:'I only came for a biscuit, but look who I brought!',yes:'Oh, brilliant. They can share my hat.',no:'Mm, my side feels a bit heavy.',bye:'Off I hop. Wrong shoes again.'},
 {n:'Marnie Quill',fav:2,hi:'Take your time, dear. I have a chair and a flask.',yes:'A kind swap. I will write you a postcard.',no:'Not quite even yet, dear.',bye:'I will leave the gate how I found it.'},
 {n:'Tock',fav:3,hi:'I am exactly four minutes early. Shall we?',yes:'Balanced to the gram. Lovely.',no:'The scales disagree, friend.',bye:'Tick along, then.'},
 {n:'Bexley Rue',fav:1,hi:'I walked the whole shoreline to show you these.',yes:'They will love the tide pools.',no:'Could you add a little more?',bye:'Smell the salt for me!'},
 {n:'Fen Gust',fav:4,hi:'The wind dropped me here. Good aim, wind.',yes:'Hold on to your hats, new friend!',no:'Almost. A touch more on your side.',bye:'Up, up and mostly sideways!'},
 {n:'Ottoline Small',fav:5,hi:'Mind the coat. There are three of them in it.',yes:'Plenty of room in the sleeves.',no:'I am small, but I can count.',bye:'Back in the pocket, everyone.'}];
const GAMES={
 wash:{n:'Bath time',v:['Scrub off the mud','Pull the burrs right off','Scrub, but leave the snail be']},
 feed:{n:'Snack time',v:['Give what the bubble shows','Remember the order, then feed it','Slide to catch the right snack']},
 rock:{n:'Nap time',v:['Swing the cradle into the green','Rock gently and tap moths away','Tap each note as the ring closes']},
 toss:{n:'Throw and fetch',v:['Pull back, aim ahead, let go','Pull back and allow for the wind','The small gold hoop is worth more']},
 hide:{n:'Hide and seek',v:['Watch the bush, then tap it','Tap friends as they pop up, let the stones nap','Drag the lantern to find everyone']},
 surf:{n:'Wave ride',v:['Slide to steer: shells yes, rocks no','Follow the trail of shells','Steer against the current']},
 echo:{n:'Mushroom choir',v:['Listen, then play it back','Play it back in reverse','Tap each cap while it glows']},
 spring:{n:'Steam lift',v:['Hold to rise, stay in the warm glow','Hold to rise. The glow jumps about','Hold to rise through the gaps']},
 bounce:{n:'Cloud hop',v:['Slide to steer onto clouds','These clouds drift, lead them','Thin clouds only hold once']},
 trace:{n:'Star drawing',v:['Drag through the stars in order','Memorise the shape, then draw it','Swipe the falling stars, not the clouds']},
 giant:{n:'Wake the keeper',v:['Tap, hold and swipe the ticklish spots']}};
const GIDS=Object.keys(GAMES).filter(k=>k!=='giant');
const PLACEOF={};PLACES.forEach((p,i)=>p.games.forEach(g=>PLACEOF[g]=i));

/* ---------- mini-games. Field is 400 x 560. i = {d,x,y,dx,dy,hit,up}. g.q is quality 0 to 1. ---------- */
const FOODS=8;
const tb=g=>clamp((g.T-g.t)/(g.T*.5));
const RULES={
 wash:{init(g){const n=Math.min(12,7+g.L);g.T=13;g.it=[];g.ox=0;g.held=-1;
   for(let k=0,tr=0;k<n&&tr<900;tr++){const a=g.r()*6.28,q=Math.sqrt(g.r()),x=Math.cos(a)*q*92,y=Math.sin(a)*q*84+6;if(g.it.every(o=>dist(o.x,o.y,x,y)>(tr>500?26:44))){g.it.push({x,y,hp:1,s:g.r()});k++}}
   g.n=g.it.length;g.sn={a:g.r()*6,cd:0,x:0,y:0}},
  step(g,dt,i){g.ox=Math.sin(g.t*1.7)*(6+g.L*3.4)*g.wr+Math.sin(g.t*4.1)*3*g.wr;const bx=200+g.ox,by=300;
   if(g.v===2){g.sn.a+=dt*.55;g.sn.x=Math.cos(g.sn.a)*58;g.sn.y=Math.sin(g.sn.a*1.3)*48;g.sn.cd-=dt}
   if(g.v===1){if(i.hit){let b=54+g.ez*4;g.held=-1;g.it.forEach((o,k)=>{const d=dist(i.x,i.y,bx+o.x,by+o.y);if(o.hp>0&&d<b){b=d;g.held=k}});if(g.held>=0){g.hx=i.x;g.hy=i.y}}
    if(!i.d)g.held=-1;else if(g.held>=0){const o=g.it[g.held],d=dist(i.x,i.y,g.hx,g.hy);o.pull=Math.min(d,100);o.px=i.x;o.py=i.y;if(d>92){o.hp=0;g.held=-1;g.hits++;g.ev.push(['good',i.x,i.y,g.hits])}}}
   else if(i.d){const mv=Math.hypot(i.dx,i.dy),R=36+g.ez*5;if(mv>.5){if(g.v===2&&g.sn.cd<=0&&dist(i.x,i.y,bx+g.sn.x,by+g.sn.y)<30){g.sn.cd=1.3;g.pen+=.13;g.ev.push(['bad',i.x,i.y])}
     let on=0;for(const o of g.it)if(o.hp>0&&dist(i.x,i.y,bx+o.x,by+o.y)<R){o.hp-=mv/300;on=1;if(o.hp<=0){g.hits++;g.ev.push(['good',bx+o.x,by+o.y,g.hits])}}if(on)g.ev.push(['rub',i.x,i.y])}}
   g.m=g.hits/g.n;if(g.hits>=g.n)g.done=1},
  q:g=>.5*g.m+(g.m>=1?.55*tb(g):0)-g.pen},
 feed:{init(g){g.T=g.v===1?18+g.L:14;g.n=g.v===1?0:9+g.L;g.held=-1;g.lock=0;g.fall=[];g.sp=0;g.bx=200;g.tot=0;g.pause=g.v===1?1.2:.95;g.want=g.r()*FOODS|0;if(g.v===1){g.round=0;RULES.feed.seq(g)}else RULES.feed.tray(g)},
  tray(g){const a=[g.want];while(a.length<Math.min(5,4+(g.L>2)))  {const f=g.r()*FOODS|0;if(!a.includes(f))a.push(f)}a.sort(()=>g.r()-.5);g.tray=a},
  seq(g){const n=Math.min(6,3+(g.L>>1)+g.round);g.seq=[];const s=[];while(s.length<5){const f=g.r()*FOODS|0;if(!s.includes(f))s.push(f)}g.tray=s;for(let k=0;k<n;k++){let f;do f=pick(s,g.r);while(f===g.seq[k-1]);g.seq.push(f)}g.n+=n;g.k=0;g.show=.5+n*.62},
  pos:(g,k)=>({x:200+(k-(g.tray.length-1)/2)*(g.tray.length>4?74:86),y:480}),
  step(g,dt,i){g.lock-=dt;
   if(g.v===2){g.bx+=clamp((i.x-g.bx),-560*dt,560*dt);g.sp-=dt;if(g.sp<=0&&g.t<g.T-1.9){g.sp=Math.max(.42,.68-g.L*.035);const good=g.r()<.6;let f=g.want;if(!good)do f=g.r()*FOODS|0;while(f===g.want);if(good)g.tot++;g.fall.push({x:40+g.r()*320,y:-20,f,good,w:g.r()*6})}
    for(const o of g.fall){o.y+=(205+g.L*20)*dt;if(!o.off&&g.lock<=0&&o.y>408&&o.y<462&&Math.abs(o.x-g.bx)<44+g.ez*4){o.off=1;if(o.good){g.hits++;g.ev.push(['good',o.x,430,g.hits])}else{g.lock=.7;g.ev.push(['pause',o.x,430])}}}g.fall=g.fall.filter(o=>!o.off&&o.y<600);g.m=g.t/g.T;return}
   if(g.v===1&&g.show>0){g.show-=dt;return}
   if(i.hit&&g.lock<=0){g.held=-1;g.tray.forEach((f,k)=>{const p=RULES.feed.pos(g,k);if(dist(i.x,i.y,p.x,p.y)<40)g.held=k});g.hx=i.x;g.hy=i.y}
   if(i.up&&g.held>=0){const mv=dist(i.x,i.y,g.hx,g.hy),f=g.tray[g.held];if(mv<16||dist(i.x,i.y,200,270)<130){const want=g.v===1?g.seq[g.k]:g.want;
      if(f===want){g.hits++;g.ev.push(['good',200,290,g.hits]);if(g.v===1){g.k++;if(g.k>=g.seq.length){if(g.round<1){g.round++;RULES.feed.seq(g);g.ev.push(['next',200,200])}else g.done=1}}else{if(g.hits>=g.n)g.done=1;else{let w;do w=g.r()*FOODS|0;while(w===g.want);g.want=w;RULES.feed.tray(g)}}}
      else{g.lock=g.pause;g.ev.push(['pause',200,290])}}g.held=-1}
   if(!i.d&&!i.up)g.held=-1;g.m=g.hits/g.n},
  q:g=>g.v===2?1.08*g.hits/Math.max(1,g.tot):g.v===1?.62*g.hits/g.n+(g.fin?.6*tb(g):0):.5*g.hits/g.n+(g.fin?.6*tb(g):0)},
 rock:{init(g){g.T=15;g.a=.12;g.w=0;g.m=0;g.b=.42;g.moth=[];g.sp=2;g.wd=Math.max(.075,.13-g.L*.008+g.ez*.011);
   if(g.v===2){g.note=[];let t=1;const n=9+g.L;for(let k=0;k<n;k++){g.note.push({x:200+Math.sin(k*1.9+g.r()*.5)*130,y:270+Math.cos(k*1.3+g.r()*.5)*95,t,s:0});t+=Math.max(.46,.82-g.L*.045)*(g.r()<.22?.62:1)}g.T=t+.8;g.lead=1}},
  step(g,dt,i){if(g.v===2){let left=0;for(const o of g.note){if(!o.s){const e=g.t-o.t;if(e>.26){o.s=-1;g.ev.push(['miss',o.x,o.y])}else left++}}
     if(i.hit){let b=null;for(const o of g.note)if(!o.s&&Math.abs(g.t-o.t)<.34&&dist(i.x,i.y,o.x,o.y)<62&&(!b||o.t<b.t))b=o;if(b){const e=Math.abs(g.t-b.t),v=e<.085+g.ez*.01?1:e<.17+g.ez*.01?.7:.3;b.s=v;g.hits++;g.sum+=v;g.ev.push([v===1?'perfect':'good',b.x,b.y,g.hits])}}
     g.m=g.sum/g.note.length;if(!left)g.done=1;return}
   if(i.d)g.w+=clamp(i.dx,-30,30)*.0062;g.w-=g.a*6.6*dt;g.w*=Math.exp(-.42*dt);g.a+=g.w*dt;if(Math.abs(g.a)>1){g.a=Math.sign(g.a);g.w*=-.3}
   g.amp=Math.hypot(g.a,g.w/2.57);g.b=.43+(g.L>0?.1*Math.sin(g.t*.62+1):0);const d=g.amp-g.b;g.inb=Math.abs(d)<g.wd;
   if(g.inb){g.m+=dt/7.4;if((g.tick=(g.tick||0)+dt)>.5){g.tick=0;g.hits++;g.ev.push(['soft',200,300,g.hits])}}else if(d>g.wd){g.m-=dt*.07;if(!g.over){g.over=1;g.ev.push(['whoa',200,280])}}if(d<g.wd)g.over=0;g.m=clamp(g.m);
   if(g.v===1){g.sp-=dt;if(g.sp<=0&&g.moth.length<3){g.sp=Math.max(1.7,3-g.L*.2);const s=g.r()<.5?-1:1;g.moth.push({x:200+s*210,y:120+g.r()*180,p:g.r()*6})}
     for(const o of g.moth){const cx=200+Math.sin(g.a)*210,cy=90+Math.cos(g.a)*210,q=dist(o.x,o.y,cx,cy)||1;o.x+=(cx-o.x)/q*58*dt;o.y+=(cy-o.y)/q*58*dt+Math.sin(g.t*7+o.p)*26*dt;if(q<40){o.off=1;g.m=clamp(g.m-.13);g.ev.push(['bad',o.x,o.y])}if(i.hit&&dist(i.x,i.y,o.x,o.y)<46){o.off=1;g.hits++;g.ev.push(['good',o.x,o.y,g.hits])}}g.moth=g.moth.filter(o=>!o.off)}
   if(g.m>=1)g.done=1},
  q:g=>g.v===2?g.m*1.04:g.fin?.82+.4*tb(g):g.m*.82},
 toss:{init(g){g.T=26;g.n=5;g.k=0;g.fly=null;g.sc=[];RULES.toss.next(g)},
  next(g){g.ty=(g.v===2?165:130)+g.r()*110;g.ph=g.r()*6;g.amp=Math.min(g.v?78:150,60+g.L*16+g.r()*30);g.spd=(.8+g.L*.14)*(g.r()<.5?-1:1);g.wind=g.v===1?(g.r()<.5?-1:1)*(35+g.r()*(40+g.L*7)):0;g.pull=null;g.goldx=(g.r()<.5?-1:1)*(70+g.r()*30)},
  tx:(g,t)=>200+Math.sin(t*g.spd+g.ph)*g.amp,
  land:(g,p)=>({x:200+p.x*2.9+g.wind,y:470+p.y*2.9}),
  step(g,dt,i){if(g.fly){const f=g.fly;f.t+=dt;if(f.t>=.6&&!f.hit){f.hit=1;const tx=RULES.toss.tx(g,g.t),d=dist(f.x,f.y,tx,g.ty);let v;
      if(g.v===2){const dg=dist(f.x,f.y,tx+g.goldx,g.ty-34);v=dg<25+g.ez*3?1:d<34+g.ez*4?.72:d<64?.4:.1}else v=d<27+g.ez*4?1:d<56+g.ez*4?.68:d<90?.3:.1;
      g.sum+=v;g.sc.push(v);g.hits=v>.6?g.hits+1:0;g.ev.push([v===1?'perfect':v>.6?'good':v>.25?'near':'miss',f.x,f.y,g.hits+1])}
     if(f.t>1.05){g.fly=null;g.k++;if(g.k>=g.n)g.done=1;else RULES.toss.next(g)}g.m=g.k/g.n;return}
   if(i.hit&&i.y>300)g.pull={x:0,y:0,sx:i.x,sy:i.y};
   if(g.pull){let x=g.pull.sx-i.x,y=g.pull.sy-i.y;const d=Math.hypot(x,y);if(d>135){x*=135/d;y*=135/d}g.pull.x=x;g.pull.y=y;
    if(i.up){if(d>28&&y<-15){const l=RULES.toss.land(g,g.pull);g.fly={x:clamp(l.x,10,390),y:clamp(l.y,50,440),t:0};g.ev.push(['throw',200,470])}g.pull=null}else if(!i.d)g.pull=null}},
  q:g=>g.sum/g.n},
 hide:{init(g){g.T=g.v?13:45;g.ph='show';g.pt=1;g.round=0;g.tot=0;g.pop=[];g.sp=.4;
   if(g.v===0){g.k=3+(g.L>1)+(g.L>3);g.sl=[...Array(g.k).keys()];g.at=g.r()*g.k|0;g.sw=null;g.left=3+g.L;g.try=0}
   if(g.v===1){g.holes=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)g.holes.push({x:85+c*115,y:200+r*120})}
   if(g.v===2){g.n=Math.min(7,4+(g.L>>1));g.it=[];for(let tr=0;g.it.length<g.n&&tr<900;tr++){const x=45+g.r()*310,y=110+g.r()*390;if(g.it.every(o=>dist(o.x,o.y,x,y)>85))g.it.push({x,y,dw:0,b:g.r()*4})}g.n=g.it.length;g.lx=200;g.ly=300}},
  bx:(g,s)=>200+(s-(g.k-1)/2)*(g.k>4?78:g.k>3?96:124),
  step(g,dt,i){if(g.v===0){g.pt-=dt;
     if(g.ph==='show'){if(g.pt<=0){g.ph='mix';g.pt=0}}
     else if(g.ph==='mix'){if(g.sw){g.sw.t+=dt/g.sw.d;if(g.sw.t>=1){const{a,b}=g.sw,A=g.sl.indexOf(a),B=g.sl.indexOf(b);g.sl[A]=b;g.sl[B]=a;g.sw=null;g.left--}}else if(g.left<=0){g.ph='pick';g.try=0}else{const a=g.r()*g.k|0;let b;do b=g.r()*g.k|0;while(a===b);g.sw={a,b,t:0,d:Math.max(.2,.46-g.L*.04-g.round*.03)+g.ez*.015};g.ev.push(['swish',200,300])}}
     else if(g.ph==='pick'){if(i.hit)g.sl.forEach((s,k)=>{if(Math.abs(i.x-RULES.hide.bx(g,s))<g.bw/2&&Math.abs(i.y-330)<80&&g.ph==='pick'&&g.wrong!==k){if(k===g.at){const v=g.try?.35:1;g.sum+=v;g.hits++;g.ev.push([g.try?'good':'perfect',i.x,300,g.hits]);g.ph='found';g.pt=.9}else if(g.try){g.ph='found';g.pt=1;g.ev.push(['miss',i.x,300])}else{g.try=1;g.wrong=k;g.ev.push(['bump',i.x,300])}}})}
     else if(g.pt<=0){g.wrong=-1;g.round++;if(g.round>=3)g.done=1;else{g.ph='show';g.pt=.75;g.left=3+g.L+g.round*2}}g.m=g.round/3;return}
   if(g.v===1){g.sp-=dt;if(g.sp<=0&&g.t<g.T-1){g.sp=Math.max(.42,.7-g.L*.045);const f=g.holes.map((_,k)=>k).filter(k=>!g.pop.some(p=>p.h===k)),h=pick(f,g.r),bad=g.L>0&&g.r()<.24;if(!bad)g.tot++;g.pop.push({h,t:0,d:Math.max(.62,1.12-g.L*.07)+g.ez*.05,bad})}
     for(const p of g.pop){p.t+=dt;const o=g.holes[p.h];if(i.hit&&!p.off&&!p.got&&dist(i.x,i.y,o.x,o.y-26)<56){if(p.bad){g.pen+=.09;g.ev.push(['bad',o.x,o.y-30])}else{g.hits++;g.ev.push(['good',o.x,o.y-30,g.hits])}p.got=1;p.t=Math.max(p.t,p.d-.18)}if(p.t>p.d)p.off=1}g.pop=g.pop.filter(p=>!p.off);g.m=g.t/g.T;return}
   g.lx+=(i.x-g.lx)*Math.min(1,dt*14);g.ly+=(i.y-40-g.ly)*Math.min(1,dt*14);let c=0;for(const o of g.it){if(o.f){c++;continue}if(dist(g.lx,g.ly,o.x,o.y)<34+g.ez*4){o.dw+=dt;if(o.dw>.32){o.f=1;c++;g.hits++;g.ev.push(['good',o.x,o.y,g.hits])}}else o.dw=0}g.m=c/g.n;if(c>=g.n)g.done=1},
  q:g=>g.v===0?g.sum/3:g.v===1?1.06*g.hits/Math.max(1,g.tot)-g.pen:.5*g.m+(g.fin?.62*tb(g):0)},
 surf:{init(g){g.T=14;g.x=200;g.it=[];g.sp=.3;g.tot=0;g.stun=0;g.cu=0;g.hitn=0;g.ph=g.r()*6;g.nl=1+(g.r()*3|0)},
  step(g,dt,i){g.stun-=dt;const sp=250+g.L*22;g.cu=g.v===2?Math.sin(g.t*1.1+g.ph)*(130+g.L*18):0;
   if(g.stun<=0)g.x+=clamp(i.x-g.x,-430*dt,430*dt);g.x=clamp(g.x+g.cu*dt,28,372);
   g.sp-=dt;if(g.sp<=0&&g.t<g.T-2){if(g.v===1){g.sp=.24;const x=200+Math.sin(g.t*(1.5+g.L*.09)+g.ph)*135;g.tot++;g.it.push({x,y:-20,k:'shell'});if(g.r()<.24+g.L*.03){const s=x>200?-1:1;g.it.push({x:x+s*(95+g.r()*60),y:-20,k:'rock'})}}
     else{g.sp=Math.max(.36,.56-g.L*.03);const l=g.nl;g.nl=clamp(l+(g.r()*3|0)-1,0,4);g.tot++;g.it.push({x:56+l*72,y:-20,k:'shell'});for(let q=0;q<(g.L>2?2:1);q++){const m=g.r()*5|0;if(m!==l&&m!==g.nl&&g.r()<.85)g.it.push({x:56+m*72,y:-30-g.r()*30,k:'rock'})}}}
   for(const o of g.it){o.y+=sp*dt;const d=dist(o.x,o.y,g.x,430);if(!o.off&&o.k==='shell'&&d<42+g.ez*3){o.off=1;g.hits++;g.ev.push(['good',o.x,o.y,g.hits])}else if(!o.off&&!o.b&&o.k==='rock'&&d<36-g.ez){o.b=1;g.hitn++;g.stun=.35;g.pen+=.075;g.hits=g.hits;g.ev.push(['bad',o.x,o.y])}}
   g.it=g.it.filter(o=>!o.off&&o.y<620);g.m=g.t/g.T},
  q:g=>1.06*g.hits/Math.max(1,g.tot)-g.pen},
 echo:{init(g){g.k=g.L>2?5:4;g.caps=[];for(let k=0;k<g.k;k++){const a=Math.PI*(1-(k+.5)/g.k);g.caps.push({x:200+Math.cos(a)*140,y:390-Math.sin(a)*140+(k%2)*46,l:0})}g.T=g.v===2?13.5:40;g.round=0;g.tot=0;g.live=null;g.sp=.4;if(g.v<2)RULES.echo.seq(g)},
  seq(g){const n=Math.min(8,3+g.round+(g.L>>1)-(g.v===1?1:0));g.seq=[];for(let k=0;k<n;k++){let c;do c=g.r()*g.k|0;while(c===g.seq[k-1]);g.seq.push(c)}g.tot+=n;g.ph='play';g.pi=0;g.pt=.5;g.bt=Math.max(.32,.54-g.L*.03)},
  step(g,dt,i){for(const c of g.caps)c.l=Math.max(0,c.l-dt*2.6);const hit=i.hit?g.caps.findIndex(c=>dist(i.x,i.y,c.x,c.y)<54):-1;
   if(g.v===2){g.sp-=dt;if(!g.live&&g.sp<=0&&g.t<g.T-.8){let c;do c=g.r()*g.k|0;while(c===g.lastc);g.lastc=c;g.live={c,t:0,d:Math.max(.5,.95-g.L*.06)+g.ez*.04};g.tot++;g.ev.push(['note',g.caps[c].x,g.caps[c].y,c])}
     if(g.live){g.live.t+=dt;g.caps[g.live.c].l=1;if(hit===g.live.c){g.hits++;g.ev.push(['good',i.x,i.y,g.hits]);g.live=null;g.sp=.12}else if(hit>=0){g.pen+=.05;g.ev.push(['bad',i.x,i.y])}else if(g.live.t>g.live.d){g.live=null;g.sp=.15;g.ev.push(['miss',200,240])}}g.m=g.t/g.T;return}
   if(g.ph==='play'){g.pt-=dt;if(g.pt<=0){if(g.pi>=g.seq.length){g.ph='you';g.pi=0;g.ev.push(['turn',200,200])}else{const c=g.seq[g.pi++];g.caps[c].l=1;g.ev.push(['note',g.caps[c].x,g.caps[c].y,c]);g.pt=g.bt}}}
   else if(g.ph==='you'&&hit>=0){const w=g.v===1?g.seq[g.seq.length-1-g.pi]:g.seq[g.pi];g.caps[hit].l=1;g.ev.push(['note',i.x,i.y,hit]);if(hit===w){g.hits++;g.ev.push(['good',i.x,i.y,g.hits])}else{g.pen+=.02;g.caps[w].l=.8;g.ev.push(['bad',i.x,i.y])}
     if(++g.pi>=g.seq.length){g.round++;if(g.round>=2)g.done=1;else RULES.echo.seq(g)}}g.m=(g.round+(g.ph==='you'?g.pi/g.seq.length:0))/2},
  q:g=>g.hits/Math.max(1,g.tot)*(g.v===2?1.05:1)-g.pen},
 spring:{init(g){g.T=14;g.y=300;g.vy=0;g.c=300;g.h=Math.max(40,66-g.L*4+g.ez*4);g.ins=0;g.ph=g.r()*6;g.jt=1.5;g.tc=300;g.gate=[];g.sp=.2;g.tot=0},
  step(g,dt,i){g.vy+=(i.d?-760:640)*dt;g.vy=clamp(g.vy*Math.exp(-1.1*dt),-330,330);g.y+=g.vy*dt;if(g.y<100){g.y=100;g.vy=0}if(g.y>500){g.y=500;g.vy=0}
   if(g.v===2){g.sp-=dt;const sp=150+g.L*12;if(g.sp<=0&&g.t<g.T-2){g.sp=1.2-g.L*.04;g.tc=clamp(g.tc+(g.r()-.5)*300,170,430);g.tot++;g.gate.push({x:430,y:g.tc,h:Math.max(56,82-g.L*4+g.ez*4)})}
     for(const o of g.gate){o.x-=sp*dt;if(!o.s&&o.x<120){if(Math.abs(g.y-o.y)<o.h-12){o.s=1;g.hits++;g.ev.push(['good',120,g.y,g.hits])}else{const by=Math.abs(g.y-o.y)-o.h+12;o.s=-1;g.vy*=-.5;g.ev.push([by<16?'near':'bump',120,g.y])}}}g.gate=g.gate.filter(o=>o.x>-50);g.m=g.t/g.T;return}
   if(g.v===0)g.c=300+Math.sin(g.t*(.75+g.L*.06)+g.ph)*95+Math.sin(g.t*1.7+g.ph)*32;else{g.jt-=dt;if(g.jt<=0){g.jt=Math.max(1.3,2.3-g.L*.12);let c;do c=160+g.r()*280;while(Math.abs(c-g.tc)<80);g.tc=c;g.ev.push(['swish',200,c])}g.c+=(g.tc-g.c)*Math.min(1,dt*4)}
   g.inb=Math.abs(g.y-g.c)<g.h;if(g.inb){g.ins+=dt;if((g.tick=(g.tick||0)+dt)>.6){g.tick=0;g.hits++;g.ev.push(['soft',200,g.y,g.hits])}}else g.hits=0;g.m=g.t/g.T},
  q:g=>g.v===2?1.03*g.hits/Math.max(1,g.tot):g.ins/g.T/(g.v?.8:.92)},
 bounce:{init(g){g.T=15;g.x=200;g.y=60;g.vy=560;g.cam=0;g.top=0;g.cl=[];g.nx=200;g.ny=0;g.w=Math.max(33,46-g.L*2+g.ez*3);g.fallen=0;g.goal=1720+g.L*25;g.feath=[];for(let k=0;k<14;k++)RULES.bounce.add(g)},
  add(g){g.ny+=84+g.r()*34;g.nx=clamp(g.nx+(g.r()-.5)*(230+g.L*14),50,350);const k=g.v===2&&g.r()<.5?2:g.r()<.16?1:0;g.cl.push({x:g.nx,bx:g.nx,y:g.ny,k,mv:g.v===1?(20+g.r()*(25+g.L*5)):0,p:g.r()*6})},
  step(g,dt,i){g.x+=clamp(i.x-g.x,-430*dt,430*dt);const py=g.y;g.vy-=1000*dt;g.y+=g.vy*dt;
   for(const c of g.cl){if(c.mv)c.x=c.bx+Math.sin(g.t*1.5+c.p)*c.mv;if(!c.off&&g.vy<0&&py>=c.y&&g.y<=c.y&&Math.abs(g.x-c.x)<g.w){g.y=c.y;g.vy=c.k===1?800:575;if(c.k===2)c.off=1;c.sq=.25;if(c.y>g.best){g.best=c.y;g.hits++}g.ev.push([c.k===1?'perfect':'good',g.x,460-(g.y-g.cam),g.hits])}if(c.sq>0)c.sq-=dt}
   if(g.y>g.top)g.top=g.y;g.cam+=(Math.max(0,g.top-230)-g.cam)*Math.min(1,dt*6);
   if(g.y<g.cam-70){g.vy=560;g.y=g.cam-60;g.fallen++;g.hits=0;g.ev.push(['whoa',g.x,500])}
   while(g.ny<g.cam+700)RULES.bounce.add(g);g.cl=g.cl.filter(c=>c.y>g.cam-120);g.m=clamp(g.top/g.goal);if(g.top>=g.goal)g.done=1},
  q:g=>g.fin?1:(g.m-.25)/.75-g.fallen*.05},
 trace:{init(g){g.T=g.v===2?13:15;g.round=0;g.k=0;g.tot=0;g.fall=[];g.sp=.3;if(g.v<2)RULES.trace.mk(g);g.lx=null},
  mk(g){const n=Math.min(10,(g.v?5:8)+(g.L>>1));g.st=[];let a=g.r()*6.28;for(let tr=0;g.st.length<n&&tr<2000;tr++){let x,y;if(!g.st.length){x=90+g.r()*220;y=150+g.r()*260}else{const p=g.st[g.st.length-1];const t=a+(g.r()-.5)*(tr>1000?6:3),r=80+g.r()*70;x=p.x+Math.cos(t)*r;y=p.y+Math.sin(t)*r;if(x<40||x>360||y<100||y>500){a+=1;continue}}if(g.st.every(o=>dist(o.x,o.y,x,y)>62)){g.st.push({x,y});}}g.k=0;g.tot+=g.st.length;g.show=g.v?1.1+n*.3:0},
  step(g,dt,i){if(g.v===2){g.sp-=dt;if(g.sp<=0&&g.t<g.T-1.6){g.sp=Math.max(.36,.6-g.L*.035);const bad=g.r()<.16+g.L*.02,s=g.r()<.5?-1:1;if(!bad)g.tot++;g.fall.push({x:200+s*(60+g.r()*150),y:60,vx:-s*(50+g.r()*70),vy:185+g.L*18+g.r()*60,bad})}
     for(const o of g.fall){o.x+=o.vx*dt;o.y+=o.vy*dt*(o.bad?.7:1);if(i.d&&!o.off&&dist(i.x,i.y,o.x,o.y)<(o.bad?26:38+g.ez*4)){o.off=1;if(o.bad){g.pen+=.09;g.ev.push(['bad',o.x,o.y])}else{g.hits++;g.ev.push(['good',o.x,o.y,g.hits])}}}g.fall=g.fall.filter(o=>!o.off&&o.y<590);g.m=g.t/g.T;return}
   if(g.show>0){g.show-=dt;return}
   if(i.d){const c=g.st[g.k];if(c&&dist(i.x,i.y,c.x,c.y)<30+g.ez*3){g.k++;g.hits++;g.wr0=-1;g.ev.push(['good',c.x,c.y,g.hits]);if(g.k>=g.st.length){g.round++;if(g.round>=(g.v?2:3))g.done=1;else{RULES.trace.mk(g);g.ev.push(['next',200,260])}}}
     else if(g.v===1){const w=g.st.findIndex((o,k)=>k>g.k&&dist(i.x,i.y,o.x,o.y)<20);if(w>=0&&w!==g.wr0){g.wr0=w;g.pen+=.08;g.ev.push(['bad',i.x,i.y])}}}
   const n=g.st.length;g.m=(g.round+g.k/n)/(g.v?2:3)},
  q:g=>g.v===2?1.08*g.hits/Math.max(1,g.tot)-g.pen:.5*Math.min(1,g.m)+(g.fin?.75*tb(g):0)-g.pen},
 /* Keepers: the only game that can be missed. Trying again is always free. v = keeper number. */
 giant:{init(g){g.T=g.v>4?44:32;g.ease=Math.min(1,(g.tries||0)*.17);g.m=.22+.5*g.ease;g.it=[];g.sp=.7;g.cb=0;g.win=0;g.need=1},
  step(g,dt,i){const K=g.v;g.sp-=dt;if(g.sp<=0&&g.it.length<2+(K>2)){g.sp=Math.max(.5,.92-K*.075);const r=g.r(),k=K>0&&r<.28?'hold':K>1&&r<.52?'swipe':'tap';let x,y,n=0;do{x=70+g.r()*260;y=190+g.r()*260}while(g.it.some(o=>dist(o.x,o.y,x,y)<100)&&n++<30);const o={k,x,y,t:0,d:k==='tap'?Math.max(.85,1.3-K*.08):k==='hold'?1.7:1.6-K*.04,h:0};if(k==='swipe'){const a=(x>200?Math.PI:0)+(g.r()-.5)*1.6;o.x2=clamp(x+Math.cos(a)*110,40,360);o.y2=clamp(y+Math.sin(a)*110,150,490)}g.it.push(o)}
   g.m-=dt*(.012+K*.0022)*(1-g.ease);
   const ok=(o,v)=>{o.off=1;g.cb++;g.hits=g.cb;g.m+=(.046-K*.0025)*v*(1+Math.min(.5,g.cb*.03));g.ev.push([v>=1?'perfect':'good',o.x2||o.x,o.y2||o.y,g.cb])},no=o=>{o.off=1;g.cb=0;g.m-=(.028+K*.003)*(1-g.ease);g.ev.push(['miss',o.x,o.y])};
   let used=0;for(const o of g.it){o.t+=dt;if(o.k==='tap'){if(i.hit&&!used&&dist(i.x,i.y,o.x,o.y)<50){used=1;const e=Math.abs(o.t-o.d*.78);ok(o,e<.13+g.ez*.015?1:e<.3?.7:.4)}}
     else if(o.k==='hold'){if(i.d&&dist(i.x,i.y,o.x,o.y)<54){o.h+=dt;if(o.h>.55)ok(o,1)}else if(o.h>0)o.h=Math.max(0,o.h-dt)}
     else{if(i.d&&dist(i.x,i.y,o.x,o.y)<46)o.a=1;if(!i.d)o.a=0;if(o.a&&dist(i.x,i.y,o.x2,o.y2)<46)ok(o,1)}
     if(!o.off&&o.t>o.d)no(o)}
   g.it=g.it.filter(o=>!o.off);g.m=clamp(g.m,.02,1);if(g.m>=1){g.win=1;g.done=1}},
  q:g=>g.win?1:g.m*.6}};
function mkGame(id,v,L,ez,pers,seed,tries){const g={id,tries,v,L,ez,wr:pers==null?1:PERS[pers].wr,r:rng(seed==null?Math.random()*1e9|0:seed),t:0,T:14,m:0,q:0,pen:0,hits:0,sum:0,best:0,ev:[],done:0,go:0,wait:0,stars:0,bw:76};RULES[id].init(g);return g}
/* What counts as a try. The press that starts the clock does not, unless it also does something in the game.
   Steering, dragging, holding to rise, pressing again, or any press the game answers all count. */
const TRYEV=['good','perfect','pause','throw','bump','near','rub'],FOLLOWS=g=>g.id==='surf'||g.id==='bounce'||g.id==='spring'||g.v===2&&(g.id==='feed'||g.id==='hide');
function tryStep(g,dt,i){if(g.tried)return;const first=g.px==null;if(!first){if(i.hit)g.tried=1;if(i.d||FOLLOWS(g)&&g.id!=='spring')g.mv=(g.mv||0)+Math.abs(i.x-g.px)+Math.abs(i.y-g.py);if(g.mv>24)g.tried=1;if(i.d&&g.id==='spring'&&(g.hd=(g.hd||0)+dt)>.4)g.tried=1}g.px=i.x;g.py=i.y}
function stepGame(g,dt,i){if(g.done)return;if(!g.go){g.wait+=dt;if(i.hit||g.wait>2.6)g.go=1;else return}
 tryStep(g,dt,i);
 g.t+=dt;RULES[g.id].step(g,dt,i);if(!g.tried&&!FOLLOWS(g)&&g.ev.some(e=>TRYEV.includes(e[0])))g.tried=1;g.fin=g.done;if(g.t>=g.T)g.done=1;if(g.done){g.q=clamp(RULES[g.id].q(g));g.stars=!g.tried?0:g.q>=.84?3:g.q>=.5?2:1}}

/* ---------- progress ---------- */
const VER=1,KEY='wickling-hollow-save';
let uid=1;
function fresh(){uid=1;return{v:VER,finds:0,show:0,showN:0,end:0,fp:null,findGap:0,goldGap:0,goldS:-1,offs:{},pips:0,earned:0,cr:[],lead:0,open:2,book:{},eggs:[1,0,0,0,0,0],pity:[0,0,0,0,0,0],pityL:[0,0,0,0,0,0],hatched:0,firsts:0,up:{blanket:0,tea:0,purse:0,kit:0,ribbon:0},own:{0:1,1:1},put:[{i:1,u:.5,v:.62},{i:0,u:.17,v:.25}],theme:0,themes:{0:1},mast:{},streak:0,cares:0,three:0,goal:0,req:[],reqN:0,vis:null,visAt:5,fair:0,fairAt:8,rib:[0,0,0],fairN:0,lamp:[0,0,0,0,0,0],fin:0,swaps:0,wish:-1,pages:{},stat:{grown:0,glow:0,stage:0,aur:0,upg:0,dec:0},last:{},var:{},seen:0,mute:0,calm:0}}
const by=(S,id)=>S.cr.find(c=>c.id===id),lead=S=>by(S,S.lead)||S.cr[0];
const kinds=S=>Object.keys(S.book).length;
const cosy=S=>{let n=0;for(const p of S.put)n+=DECOR[p.i].p;return n},cosyPct=S=>Math.min(60,cosy(S));
const need=c=>Math.round(NEED[rarOf(c.s)]*(1+.34*Math.min(5,kindOf(c.s))));
const stageOf=c=>{const q=c.g/need(c);return q>=1?3:q>=STAGEAT[2]?2:q>=STAGEAT[1]?1:0};
function odds(S,k){const L=S.up.ribbon,o=[ODDS[0]-L*2,ODDS[1]-L*2,ODDS[2],ODDS[3],ODDS[4]+L*3,ODDS[5]+L];if(S.wish>=0&&kindOf(S.wish)===k&&S.wish<36)o[S.wish%6]*=2;const t=o.reduce((a,b)=>a+b);return o.map(x=>x/t*100)}
function newC(S,s,o={}){while(S.cr.some(c=>c.id===uid))uid++;const c={id:uid++,s,g:0,t:0,p:Math.random()*PERS.length|0,m:0,...o};S.cr.push(c);if(!by(S,S.lead))S.lead=c.id;note(S,c);return c}
function note(S,c){const b=S.book[c.s]||(S.book[c.s]=[0,0,0,0,0]);b[0]=1;if(stageOf(c)===3)b[1]=1;if(c.t>0)b[2]=1;if(c.t>1)b[3]=1;if(c.m)b[4]=1}
const RAREAT=8,LEGAT=20,COAT=15;
function hatch(S,k,r=Math.random){if(!(S.eggs[k]>0))return null;S.eggs[k]--;S.hatched++;S.pity[k]++;S.pityL[k]++;
 const o=odds(S,k);let sl;const roll=a=>{let t=r()*a.reduce((q,j)=>q+o[j],0);for(const j of a)if((t-=o[j])<0)return j;return a[a.length-1]};
 if(S.hatched===1)sl=roll([0,1]);else if(S.pityL[k]>=LEGAT)sl=5;else if(S.pity[k]>=RAREAT)sl=roll([4,5]);else sl=roll([0,1,2,3,4,5]);
 if(sl>=4)S.pity[k]=0;if(sl===5)S.pityL[k]=0;const s=k*6+sl,isNew=!S.book[s],c=newC(S,s,{m:r()<1/COAT?1:0});return{c,isNew,rar:SLOT[sl],second:S.hatched===2}}
function buyEgg(S,k){if(!eggOpen(S,k)||S.pips<EGGS[k].cost)return 0;S.pips-=EGGS[k].cost;S.eggs[k]++;return 1}
const eggOpen=(S,k)=>k<S.open-1;
/* Friends who tag along: not grown yet, furthest along first, so three of a kind finish close together. */
function buddies(S){const n=1+S.up.blanket,l=lead(S);return S.cr.filter(c=>c!==l&&!c.t&&stageOf(c)<3).sort((a,b)=>(b.s===(l&&l.s))-(a.s===(l&&l.s))||b.g/need(b)-a.g/need(a)||a.id-b.id).slice(0,n)}
const mast=(S,id)=>S.mast[id]||0,mlv=(S,id)=>Math.min(6,Math.floor(Math.sqrt(mast(S,id)*.9)));
const tier=S=>TIER[Math.min(6,S.open-1)];
function payFor(S,id,stars,gold){const L=mlv(S,id);return Math.max(1,Math.round(tier(S)*STARPAY[stars]*(1+.05*L)*(1+Math.min(10,S.streak)*.05)*(1+S.up.purse*.1)*(1+cosyPct(S)/100)*(gold?3:1)*(PLACEOF[id]===S.open-1?1.2:1)*(1+.05*S.lamp.reduce((a,b)=>a+b,0))))}
function give(S,n){S.pips+=n;S.earned+=n;return n}
function grow(S,c,pts){if(c.t||stageOf(c)===3)return null;const a=stageOf(c),n=need(c),g0=c.g;c.g=Math.min(n,c.g+pts);const b=stageOf(c);if(b>a){S.stat.stage+=b-a;if(b===3)S.stat.grown++;note(S,c)}return{c,from:g0/n,to:c.g/n,a,b}}
/* Little finds: creatures sometimes bring something back after a well played game. Real chances, and never more than FINDMAX good games without one. */
const FINDP=.24,FINDMAX=5,FINDS=[{k:'pouch',w:50,n:'a pouch of pips'},{k:'treat',w:36,n:'growing biscuits for everyone'},{k:'egg',w:14,n:'an egg'}],GOLDP=.07,GOLDMAX=16;
const canGrow=c=>!c.t&&stageOf(c)<3,findSet=S=>canGrow(lead(S))||buddies(S).length?FINDS:FINDS.filter(f=>f.k!=='treat');
function find(S,stars,r=Math.random){if(stars<2||S.cares<3)return null;S.findGap++;if(r()>=FINDP&&S.findGap<FINDMAX)return null;S.findGap=0;S.finds++;const F=findSet(S);let t=r()*F.reduce((a,q)=>a+q.w,0),f=F[0];for(const q of F)if((t-=q.w)<0){f=q;break}
 const o={k:f.k,n:f.n,grew:[]};if(f.k==='pouch')o.pips=give(S,Math.round(tier(S)*(1.5+r()*2)));else if(f.k==='egg'){o.egg=Math.max(0,S.open-3);S.eggs[o.egg]++}else for(const c of [lead(S),...buddies(S)]){const g=grow(S,c,6);if(g)o.grew.push(g)}return o}
/* The first few games are gentler, so the first success comes easily. */
const gentle=S=>S.cares<3?3-S.cares:0;
function setUp(S,id,v,L,tries){const e=gentle(S),g=mkGame(id,v,L==null?mlv(S,id):L,S.up.kit+e,lead(S).p,null,tries);if(e&&id!=='giant')g.T*=1+.12*e;return g}
function care(S,id,stars,gold){const l=lead(S),fav=PERS[l.p].fav===id;S.cares++;if(stars===3){S.streak++;S.three++}else if(stars===1)S.streak=Math.max(0,S.streak-2);
 S.mast[id]=mast(S,id)+(stars===3?1.4:stars===2?.7:.2);S.stat['g_'+id]=(S.stat['g_'+id]||0)+1;if(stars===3)S.stat['s_'+id]=(S.stat['s_'+id]||0)+1;
 const pips=give(S,payFor(S,id,stars,gold)),pts=GROW[stars]*(1+S.up.tea*.12)*(gold?2:1),grew=[],b=buddies(S),full=l.t||stageOf(l)===3,g=grow(S,l,pts*(fav?1.5:1));if(g)grew.push(g);for(const c of b){const q=grow(S,c,pts*(full?.85:.6));if(q)grew.push(q)}
 if(!S.vis&&S.cares>=S.visAt){S.vis=mkVisitor(S);}
 if(!S.fair&&S.cares>=S.fairAt)S.fair=1;const got=find(S,stars);if(got)for(const g of got.grew){const o=grew.find(q=>q.c===g.c);if(o){o.to=g.to;o.b=g.b}else grew.push(g)}newRound(S);return{pips,grew,fav,full,got}}
/* Which three things the creature would enjoy next: a choice, never a queue of chores. */
function offers(S,r=Math.random){const l=lead(S),un=GIDS.filter(id=>PLACEOF[id]<S.open),out=[],w=id=>(id===PERS[l.p].fav?2.2:1)*(S.last[id]?1/(1+Math.max(0,4-(S.cares-S.last[id]))*1.2):1.5)*(PLACEOF[id]===S.open-1?(S.stat['g_'+id]||0)<2?9:1.7:1);
 while(out.length<3){const c=un.filter(i=>!out.some(o=>o.id===i));let t=r()*c.reduce((a,i)=>a+w(i),0),p=c[0];for(const i of c)if((t-=w(i))<0){p=i;break}out.push({id:p,v:nextVar(S,p,r),gold:0})}if(out[S.goldS])out[S.goldS].gold=1;return out}
const offersFor=S=>S.offs[S.lead]||(S.offs[S.lead]=offers(S));
/* A new round starts only when a game has really been played. Changing the lead, leaving or reloading changes nothing. */
function newRound(S,r=Math.random){S.offs={};S.goldS=-1;if(S.cares>5&&(r()<GOLDP*3||++S.goldGap>=GOLDMAX)){S.goldS=r()*3|0;S.goldGap=0}}
/* The same three cards with one certain game first, and never the same game twice. */
function offerFirst(S,id){const o=offersFor(S),k=o.findIndex(q=>q.id===id);if(k>0)[o[0],o[k]]=[o[k],o[0]];else if(k<0)o[0]={id,v:0,gold:o[0].gold};return o}
function nextVar(S,id,r=Math.random){const n=mast(S,id)<1?1:mast(S,id)<2.4?2:3,l=S.var[id];let v,t=0;do v=r()*n|0;while(v===l&&n>1&&t++<9);if(n>1&&!(S.seenV&&S.seenV[id+(n-1)]))v=n-1;return v}
function sawVar(S,id,v){S.var[id]=v;S.last[id]=S.cares+1;(S.seenV||(S.seenV={}))[id+v]=1}
const canOpen=S=>S.open<PLACES.length&&S.pips>=PLACES[S.open].cost;
function openPlace(S){S.pips-=PLACES[S.open].cost;S.open++;S.eggs[S.open-2]++;S.offs={}}
function upCost(S,id){const u=UPS.find(u=>u.id===id);return u.cost[S.up[id]]||0}
function buyUp(S,id){const c=upCost(S,id);if(!c||S.pips<c)return 0;S.pips-=c;S.up[id]++;S.stat.upg++;return 1}
/* Combining: three grown of a kind become one glowing one. Three glowing become an aurora. */
function trios(S){const m={};for(const c of S.cr)if(c.s<36&&c.t<2&&(c.t||stageOf(c)===3)){const k=c.s*3+c.t;(m[k]||(m[k]=[])).push(c)}return Object.keys(m).map(k=>({s:k/3|0,t:k%3,c:m[k]})).sort((a,b)=>b.c.length-a.c.length||b.t-a.t)}
function combine(S,s,t){const g=trios(S).find(q=>q.s===s&&q.t===t);if(!g||g.c.length<3)return null;const u=g.c.slice().sort((a,b)=>(b.id===S.lead)-(a.id===S.lead)||b.m-a.m).slice(0,3),keep=u[0];S.cr=S.cr.filter(c=>c===keep||!u.includes(c));keep.t=t+1;keep.g=need(keep);if(u.some(c=>c.m))keep.m=1;S.stat[t?'aur':'glow']++;note(S,keep);return keep}
/* Swapping: both sides have a visible worth. Visitors refuse a bad deal for you as well as for them. */
const VAL=[2,4,10,28];
const worth=c=>Math.round(VAL[rarOf(c.s)]*[1,1.6,2.4,3.4,4.8,6.5][Math.min(5,kindOf(c.s))]*(1+.3*stageOf(c))*(c.t===2?11:c.t?3.6:1)*(c.m?1.7:1)*2);
function mkVisitor(S,r=Math.random){const f=S.swaps+S.reqN+S.cares,w=f%FOLK.length,has=[],mx=S.open-2;for(let n=0;n<60&&has.length<3;n++){const k=r()<.55?mx:r()*(mx+1)|0,q=r(),sl=q<.34?r()*2|0:q<.76?2+(r()*2|0):q<.94?4:5,s=k*6+sl;if(has.some(h=>h.s===s)||has.length<2&&S.book[s]&&n<25)continue;const c={id:-1-has.length,s,g:0,t:0,p:r()*PERS.length|0,m:r()<.06?1:0};c.g=Math.round(need(c)*[0,.2,.5][r()*3|0]);has.push(c)}return{w,has}}
function judge(S,theirs,mine){const f=FOLK[S.vis.w],a=worth(theirs),b=mine.reduce((q,c)=>q+worth(c)*(kindOf(c.s)===f.fav?1.25:1),0);const lo=a*.88,hi=a*(mine.length>1?1.7:2.2),r=!mine.length?'none':b<lo?'low':b>hi?'over':'fair';/* pos: 0-44 too little, 46-82 fair, 84-98 too much */return{a,b:Math.round(b),r,pos:r==='none'?0:r==='low'?42*b/lo:r==='fair'?46+36*(b-lo)/(hi-lo):85+13*Math.min(1,(b-hi)/hi)}}
function swap(S,idx,ids){const th=S.vis.has[idx],mine=ids.map(i=>by(S,i));if(judge(S,th,mine).r!=='fair'||S.cr.length<=ids.length&&0)return null;S.cr=S.cr.filter(c=>!ids.includes(c.id));const c=newC(S,th.s,{g:th.g,p:th.p,m:th.m});if(!by(S,S.lead))S.lead=c.id;S.swaps++;S.vis.has.splice(idx,1);return c}
function endVisit(S){S.vis=null;S.visAt=S.cares+7;S.stat.met=(S.stat.met||0)+1}
/* The fair: three quick games in a row. */
function fairGames(S,r=Math.random){const un=GIDS.filter(id=>PLACEOF[id]<S.open),o=[];while(o.length<3){const g=pick(un,r);if(!o.some(q=>q.id===g))o.push({id:g,v:nextVar(S,g,r)})}return o}
function fairEnd(S,stars){const r=stars>=8?2:stars>=6?1:0;S.rib[r]++;S.fair=0;S.fp=null;S.fairAt=S.cares+10;S.fairN++;const pips=give(S,Math.round(tier(S)*[4,7,11][r]*(1+S.up.purse*.1))),egg=r===2?S.open-2:r===1?Math.max(0,S.open-3):-1;if(egg>=0)S.eggs[egg]++;newRound(S);return{r,pips,egg}}
/* Requests on the board. */
function mkReq(S,r=Math.random){const un=GIDS.filter(id=>PLACEOF[id]<S.open),w=r()*FOLK.length|0,k=r(),t=tier(S);let q;const used=S.req.map(x=>x.k+x.id);
 for(let n=0;n<12;n++){const id=pick(un,r),z=r();if(z<.34)q={k:'play',id,n:2+(r()*2|0),pay:2.6};else if(z<.6)q={k:'star',id,n:1+(r()*2|0),pay:3.2};else if(z<.75)q={k:'egg',id:'',n:1+(r()*2|0),pay:3.6};else if(z<.92)q={k:'stage',id:'',n:3+(r()*3|0),pay:3.8};else q={k:'streak',id:'',n:3,pay:3};if(!used.includes(q.k+q.id))break}
 q.w=w;q.b=reqVal(S,q);q.pay=Math.round(t*q.pay*(q.n>1?1.25:1));if(q.k==='streak')q.b=S.three;return q}
const reqVal=(S,q)=>q.k==='play'?S.stat['g_'+q.id]||0:q.k==='star'?S.stat['s_'+q.id]||0:q.k==='egg'?S.hatched:q.k==='stage'?S.stat.stage:S.three;
const reqDone=(S,q)=>clamp(reqVal(S,q)-q.b,0,q.n);
const reqText=q=>q.k==='play'?`Play ${GAMES[q.id].n.toLowerCase()} ${q.n} times`:q.k==='star'?`Get 3 stars in ${GAMES[q.id].n.toLowerCase()}${q.n>1?' '+q.n+' times':''}`:q.k==='egg'?`Hatch ${q.n>1?q.n+' eggs':'an egg'}`:q.k==='stage'?`Help creatures grow ${q.n} stages`:`Get 3 stars ${q.n} times`;
function fillReq(S){while(S.req.length<3)S.req.push(mkReq(S))}
function claimReq(S,i){const q=S.req[i];if(!q||reqDone(S,q)<q.n)return 0;S.req.splice(i,1);S.reqN++;fillReq(S);return give(S,q.pay)}
const lit=S=>S.lamp.reduce((a,b)=>a+b,0);
const canLight=(S,k)=>!S.lamp[k]&&S.cr.some(c=>c.t&&c.s<36&&kindOf(c.s)===k);
const lampPay=[150,350,800,1500,2600,4000];
/* The story goals, in order. f gives progress towards n. */
const played=(id)=>S=>S.stat['g_'+id]||0,topLv=S=>Math.max(...GIDS.map(id=>mlv(S,id))),ribs=S=>S.rib[0]+S.rib[1]+S.rib[2],aurs=S=>S.stat.aur;
const GOALS=[
 {t:'Hatch your first egg',n:1,f:S=>S.hatched,r:15,go:'hatch'},
 {t:'Pick something to do together',n:1,f:S=>S.cares,r:20,go:'home'},
 {t:'Help someone grow a stage',n:1,f:S=>S.stat.stage,r:25,egg:0,go:'home'},
 {t:'Hatch your second egg',n:2,f:S=>S.hatched,r:30,go:'eggs'},
 {t:'Buy something from the care kit',n:1,f:S=>S.stat.upg,r:40,go:'kit'},
 {t:'Get 3 stars, 3 times',n:3,f:S=>S.three,r:50,go:'home'},
 {t:'Put something new in the burrow',n:1,f:S=>S.stat.dec,r:40,go:'decor'},
 {t:'Raise a creature to Grown',n:1,f:S=>S.stat.grown,r:80,egg:0,go:'home'},
 {t:'Finish a request on the board',n:1,f:S=>S.reqN,r:60,go:'board'},
 {t:'Open Tidepool cove',n:3,f:S=>S.open,r:60,go:'map'},
 {t:'Ride the waves twice',n:2,f:played('surf'),r:60,go:'home'},
 {t:'Meet 6 kinds of creature',n:6,f:kinds,r:120,egg:1,go:'eggs'},
 {t:'Combine three of a kind',n:1,f:S=>S.stat.glow,r:150,go:'glow'},
 {t:'Light a lantern on the Great Tree',n:1,f:lit,r:150,go:'map'},
 {t:'Meet a visitor at the door',n:1,f:S=>S.stat.met||0,r:120,go:'home'},
 {t:'Win a ribbon at the fair',n:1,f:S=>S.fairN,r:150,go:'board'},
 {t:'Open Mushroom wood',n:4,f:S=>S.open,r:200,go:'map'},
 {t:'Sing with the mushrooms twice',n:2,f:played('echo'),r:150,go:'home'},
 {t:'Reach level 2 in any game',n:2,f:topLv,r:200,go:'home'},
 {t:'Meet 10 kinds of creature',n:10,f:kinds,r:300,egg:2,go:'eggs'},
 {t:'Finish 6 requests',n:6,f:S=>S.reqN,r:300,go:'board'},
 {t:'Raise 10 creatures to Grown',n:10,f:S=>S.stat.grown,r:250,go:'home'},
 {t:'Light 2 lanterns',n:2,f:lit,r:300,go:'map'},
 {t:'Open Ember springs',n:5,f:S=>S.open,r:350,go:'map'},
 {t:'Ride the steam twice',n:2,f:played('spring'),r:300,go:'home'},
 {t:'Meet 15 kinds of creature',n:15,f:kinds,r:500,egg:3,go:'eggs'},
 {t:'Raise 20 creatures to Grown',n:20,f:S=>S.stat.grown,r:400,go:'home'},
 {t:'Light 3 lanterns',n:3,f:lit,r:500,go:'map'},
 {t:'Reach a cosy score of 20',n:20,f:cosy,r:500,go:'decor'},
 {t:'Win 4 ribbons',n:4,f:ribs,r:600,go:'board'},
 {t:'Open Cloud ridge',n:6,f:S=>S.open,r:600,go:'map'},
 {t:'Hop the clouds twice',n:2,f:played('bounce'),r:500,go:'home'},
 {t:'Meet 19 kinds of creature',n:19,f:kinds,r:900,egg:4,go:'eggs'},
 {t:'Raise 26 creatures to Grown',n:26,f:S=>S.stat.grown,r:800,go:'home'},
 {t:'Light 4 lanterns',n:4,f:lit,r:900,go:'map'},
 {t:'Finish 14 requests',n:14,f:S=>S.reqN,r:900,go:'board'},
 {t:'Meet 21 kinds of creature',n:21,f:kinds,r:1000,egg:4,go:'eggs'},
 {t:'Raise 36 creatures to Grown',n:36,f:S=>S.stat.grown,r:900,go:'home'},
 {t:'Open Starfall peak',n:7,f:S=>S.open,r:1000,go:'map'},
 {t:'Draw with the stars twice',n:2,f:played('trace'),r:900,go:'home'},
 {t:'Meet 23 kinds of creature',n:23,f:kinds,r:1200,egg:5,go:'eggs'},
 {t:'Light 5 lanterns',n:5,f:lit,r:1500,egg:5,go:'map'},
 {t:'Meet 26 kinds of creature',n:26,f:kinds,r:1500,egg:5,go:'eggs'},
 {t:'Raise 50 creatures to Grown',n:50,f:S=>S.stat.grown,r:1500,go:'home'},
 {t:'Light all 6 lanterns',n:6,f:lit,r:2500,go:'map'},
 {t:'Wake whoever sleeps in the Great Tree',n:1,f:S=>S.fin,r:5000,go:'map'},
 {t:'Meet 32 kinds of creature',n:32,f:kinds,r:5000,egg:5,go:'eggs'},
 {t:'Make an aurora creature',n:1,f:aurs,r:8000,egg:5,go:'glow'},
 {t:'Meet all 36 kinds',n:36,f:S=>Object.keys(S.book).filter(k=>k<36).length,r:12000,go:'book'},
 {t:'Make every kind glow',n:36,f:S=>Object.keys(S.book).filter(k=>k<36&&S.book[k][2]).length,r:50000,go:'glow'}];
function checkGoal(S){const g=GOALS[S.goal];if(!g||g.f(S)<g.n)return null;S.goal++;give(S,g.r);if(g.egg!=null)S.eggs[g.egg]++;return g}
function pageDone(S,k){if(S.pages[k])return 0;for(let i=0;i<6;i++)if(!S.book[k*6+i])return 0;return 1}
function claimPage(S,k){if(!pageDone(S,k))return 0;S.pages[k]=1;S.eggs[Math.min(5,Math.max(0,S.open-2))]+=2;if(Object.keys(S.pages).length===1&&!S.own[23])S.own[23]=1;return give(S,EGGS[k].cost*4)}
/* Time away only ever adds a small capped present. Nothing goes down. */
function away(S,now){const h=S.seen?Math.min(4,(now-S.seen)/36e5):0;S.seen=now;if(h<.05||!S.cr.length)return 0;return give(S,Math.round(tier(S)*(1+h*5)))}
function mendC(c){if(!c||typeof c!=='object'||!NAMES[c.s]||!PERS[c.p]||!Number.isFinite(c.g))return false;if(c.g<0)c.g=0;if(c.t!==1&&c.t!==2)c.t=0;if(c.m!==1)c.m=0;if('n' in c){if(typeof c.n!=='string'||!c.n)delete c.n;else c.n=c.n.slice(0,12)}return true}
function load(txt){try{const o=JSON.parse(txt);if(!o||o.v!==VER||!Array.isArray(o.cr))return null;const f=fresh(),S={...f,...o};for(const k in f){const a=f[k],b=S[k];if(typeof a!==typeof b||Array.isArray(a)!==Array.isArray(b)||(b===null&&k!=='vis'))S[k]=a;if(typeof a==='number'&&!Number.isFinite(S[k]))S[k]=a}
 for(const k of['eggs','pity','pityL','lamp','rib'])S[k]=f[k].map((z,i)=>Number.isFinite(S[k][i])?Math.max(0,S[k][i]):0);for(const k of['up','stat'])for(const j in f[k])if(!Number.isFinite(S[k][j]))S[k][j]=f[k][j];
 S.open=clamp(S.open|0,2,7);if(S.fin&&o.end==null)S.end=S.cr.some(c=>c&&c.s===36)?1:0;S.goldS=S.goldS|0;for(const k in S.offs){const o=S.offs[k];if(!Array.isArray(o)||o.length!==3||!o.every(q=>q&&PLACEOF[q.id]<S.open&&q.v>=0&&q.v<3))delete S.offs[k]}S.vis=o.vis&&FOLK[o.vis.w]&&Array.isArray(o.vis.has)?o.vis:null;if(S.vis){S.vis.has=S.vis.has.filter(c=>mendC(c)&&c.s<36);S.vis.has.forEach((c,i)=>{if(!(c.id<0))c.id=-1-i});if(!S.vis.has.length)S.vis=null}
 const only=(m,ok)=>{for(const k in m)if(!ok(m[k],k))delete m[k]},num=v=>Number.isFinite(v)&&v>=0,flag=n=>(v,k)=>!!v&&typeof v!=='object'&&k>=0&&k<n;
 only(S.mast,(v,k)=>GAMES[k]&&num(v));only(S.last,(v,k)=>GAMES[k]&&num(v));only(S.var,(v,k)=>GAMES[k]&&(v===0||v===1||v===2));only(S.stat,num);only(S.own,flag(DECOR.length));only(S.themes,flag(THEMES.length));only(S.pages,flag(6));only(S.book,(v,k)=>NAMES[k]&&Array.isArray(v)&&v.length===5&&v.every(num));
 for(const k of['tr','seenV'])if(k in S){if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))delete S[k];else only(S[k],num)}for(const j in f.stat)if(!(j in S.stat))S.stat[j]=0;S.own[0]=S.own[0]||1;S.own[1]=S.own[1]||1;S.themes[0]=S.themes[0]||1;
 for(const k in f)if(typeof f[k]==='number'&&f[k]>=0&&S[k]<0)S[k]=f[k];S.goal=Math.min(GOALS.length,S.goal|0);if(!(Number.isInteger(S.wish)&&S.wish>=-1&&S.wish<36))S.wish=-1;for(const u of UPS)S.up[u.id]=clamp(S.up[u.id]|0,0,u.cost.length);for(const k of['eggs','pity','pityL','lamp','rib'])S[k]=S[k].map(Math.floor);
 if(S.fp&&!(S.fair&&Array.isArray(S.fp.l)&&S.fp.l.length===3&&S.fp.l.every(q=>q&&PLACEOF[q.id]<S.open&&[0,1,2].includes(q.v))&&[0,1,2].includes(S.fp.i)&&num(S.fp.st)&&S.fp.st<=S.fp.i*3))S.fp=null;S.put=S.put.filter(p=>p&&DECOR[p.i]&&Number.isFinite(p.u)&&Number.isFinite(p.v));S.req=S.req.filter(q=>q&&FOLK[q.w]&&['play','star','egg','stage','streak'].includes(q.k)&&num(q.n)&&q.n>0&&num(q.b)&&num(q.pay)&&(q.k==='play'||q.k==='star'?GAMES[q.id]:!q.id));if(!THEMES[S.theme]||!S.themes[S.theme])S.theme=0;
 /* A creature without its own number gets a new one, so nobody is ever dropped for sharing. */
 const ids=new Set;S.cr=S.cr.filter(mendC);let top=S.cr.reduce((a,c)=>Number.isSafeInteger(c.id)?Math.max(a,c.id):a,0);for(const c of S.cr){if(!Number.isSafeInteger(c.id)||c.id<1||ids.has(c.id))c.id=++top;ids.add(c.id)}for(const c of S.cr)if(!S.book[c.s])note(S,c);if(S.cr.length&&!ids.has(S.lead))S.lead=S.cr[0].id;if(!ids.has(S.show))S.show=0;if(!S.cr.length&&S.hatched)S.hatched=0;if(!S.cr.length&&!S.eggs.some(Boolean))S.eggs[0]=1;uid=S.cr.reduce((a,c)=>Math.max(a,c.id+1),1);return S}catch{return null}}
/* END SIM */
/* ---------- drawing helpers ---------- */
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,PI=Math.PI;
const INK='#2b1d3d',hexC={},rgb=h=>hexC[h]||(hexC[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''),mixC={};
const mix=(a,b,t)=>{const k=a+b+t;return mixC[k]||(mixC[k]=toHex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*t)))};
const dk=(c,t=.18)=>mix(c,'#241540',t),lt=(c,t=.3)=>mix(c,'#fffaf0',t),rgba=(c,a)=>{const q=rgb(c);return`rgba(${q[0]},${q[1]},${q[2]},${a})`};
const hueC={};function hue(c,d){const k=c+d;if(hueC[k])return hueC[k];let[r,g,b]=rgb(c).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,q=mx-mn;let h=0,s=0;if(q){s=q/(1-Math.abs(2*l-1));h=mx===r?((g-b)/q+6)%6:mx===g?(b-r)/q+2:(r-g)/q+4}h=(h+d/60+6)%6;s=Math.min(1,s*1.05+.04);return hueC[k]=hsl(h*60,s,l)}
function hsl(h,s,l){const c=(1-Math.abs(2*l-1))*s,q=h/60%6,x=c*(1-Math.abs(q%2-1)),m=l-c/2,a=q<1?[c,x,0]:q<2?[x,c,0]:q<3?[0,c,x]:q<4?[0,x,c]:q<5?[x,0,c]:[c,0,x];return toHex(a.map(v=>(v+m)*255))}
const el=(x,c,X,Y,a,b=a,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,Math.max(0,a),Math.max(0,b),r,0,TAU);x.fill()};
const rr=(x,c,X,Y,w,h,r)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
const pl=(x,c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
/* smooth closed blob through points */
const bl=(x,c,...p)=>{x.fillStyle=c;const n=p.length/2,X=i=>p[(i%n)*2],Y=i=>p[(i%n)*2+1];x.beginPath();x.moveTo((X(0)+X(n-1))/2,(Y(0)+Y(n-1))/2);for(let i=0;i<n;i++)x.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);x.fill()};
const ln=(x,c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const cv=(x,c,w,a,b,d,e,f,g)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(d,e,f,g);x.stroke()};
const leaf=(x,c,X,Y,l,w,r,vein)=>{x.save();x.translate(X,Y);x.rotate(r);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(w,-l*.45,0,-l);x.quadraticCurveTo(-w,-l*.45,0,0);x.fill();if(vein)ln(x,vein,1.6,0,-2,0,-l*.72);x.restore()};
const starP=(x,X,Y,R,r=.48,n=5,a=-PI/2)=>{x.beginPath();for(let i=0;i<n*2;i++){const q=i%2?R*r:R,t=a+i*PI/n;x.lineTo(X+cos(t)*q,Y+sin(t)*q)}x.closePath()};
const star=(x,c,X,Y,R,r,n,a)=>{x.fillStyle=c;starP(x,X,Y,R,r,n,a);x.fill()};
const glowAt=(x,c,X,Y,R,a=.6)=>{const g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,rgba(c,a));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2)};

/* ---------- creatures ---------- b body, c [base, accent, belly], T top, B back, L tail, P pattern, f feet */
const EGGC=[['#dff2b8','#7cc36a'],['#c9ecf5','#4aa9cf'],['#f0d3ea','#b45fa8'],['#ffd0a8','#e2603c'],['#c0d9f8','#7fa6e0'],['#4b3f86','#ffd766'],['#fff0c8','#ffc94d']];
const GLOW=['#b9ff5e','#4df1ff','#ff8df0','#ffa638','#9fd0ff','#ffe75e','#ffd25a'];
const SPEC=[
 {b:'loaf',c:['#b58a63','#6fae4e','#d9b68e'],T:'moss',L:'puff',P:'belly'},{b:'round',c:['#86bf7f','#a45bd0','#c3e3b1'],T:'thistle',B:'spikes',P:'belly'},{b:'long',c:['#8ccc57','#d8f08c','#c8ec95'],T:'tendril',P:'peas'},{b:'pear',c:['#4fa77a','#a8e07a','#bfe8c4'],T:'clover',L:'leaf',P:'belly'},{b:'round',c:['#f4b942','#fff0c2','#ffe39a'],T:'antenna',B:'moth',P:'stripes'},{b:'pear',c:['#fbe3ee','#ef6f9f','#fff6fa'],T:'horn',B:'petals',L:'flower',P:'belly'},
 {b:'drop',c:['#57b4ea','#2f7fc4','#bfe6fa'],B:'fins',L:'fish',P:'belly'},{b:'round',c:['#f2a283','#fbe0b8','#ffd3bd'],T:'shell',P:'belly',f:'crab'},{b:'loaf',c:['#3c93b0','#8ee6e4','#a6dbe6'],T:'wave',L:'curl',P:'belly'},{b:'pear',c:['#fbd0b0','#f55f6b','#fff0e2'],T:'coral',L:'curl',P:'spots'},{b:'round',c:['#8f74dc','#ffc1e6','#c8b6f5'],T:'bulb',P:'spots',f:'tent'},{b:'tall',c:['#cfe0f5','#fdfbff','#eef6ff'],T:'pearls',B:'veil',P:'shine',f:'none'},
 {b:'tall',c:['#f3e3cd','#dba02f','#fff6e4'],T:'cap',P:'belly'},{b:'loaf',c:['#d7ad80','#8d5a86','#f1d6b3'],T:'stalks',B:'swirl',P:'belly',f:'none'},{b:'tall',c:['#94704f','#e59a3c','#c9a985'],T:'twigs',L:'leaf',P:'bark'},{b:'long',c:['#6d8f72','#ffe36b','#a5c29c'],T:'antenna',L:'lamp',P:'bands'},{b:'round',c:['#5a4d92','#f08fc0','#8b7cc4'],T:'bigears',B:'frill',P:'mask'},{b:'pear',c:['#dfe8d2','#2fa59a','#f7fbef'],T:'bigcap',B:'veil',P:'freck'},
 {b:'puff',c:['#776b7c','#ff8a4a','#a394a6'],T:'smoke',P:'embers'},{b:'round',c:['#cf6a4c','#5c4358','#f2a27f'],T:'lid',B:'spout',P:'shine'},{b:'square',c:['#f0bd72','#b56a34','#ffe0a6'],T:'butter',L:'curl',P:'crust'},{b:'round',c:['#e9543f','#ffc247','#ff9a75'],T:'horns',B:'flamew',L:'flame',P:'belly'},{b:'pear',c:['#9c3f45','#ff9b38','#e98a68'],T:'flame',L:'flame',P:'belly'},{b:'pear',c:['#463648','#ff7a2e','#6a5167'],T:'crystals',L:'gem',P:'cracks'},
 {b:'puff',c:['#eef4fc','#9cc4f0','#ffffff'],T:'wisp',L:'puff',P:'belly',f:'none'},{b:'tall',c:['#a9d9cf','#f7f3df','#e0f3ee'],T:'feathers',L:'feather',P:'belly'},{b:'kite',c:['#f4c348','#e8604f','#4fa8c9'],L:'bows',P:'quarters',f:'none'},{b:'drop',c:['#8fb0e4','#58b368','#d3e2fa'],T:'umbrella',P:'drops'},{b:'puff',c:['#66718f','#ffe04a','#96a1bd'],T:'horns',L:'bolt',P:'mask'},{b:'pear',c:['#cdbdf2','#f7d58a','#f1ebff'],T:'ram',B:'wings',L:'feather',P:'belly'},
 {b:'star',c:['#f59db4','#ffe27a','#ffd5df'],T:'none',P:'freck'},{b:'round',c:['#b9b0dc','#fff2b0','#dcd6f0'],T:'crescent',L:'puff',P:'mop'},{b:'round',c:['#ee8f68','#8fe0d8','#ffc9a8'],T:'none',B:'ringb',P:'bands2'},{b:'drop',c:['#66cfe2','#fff3b8','#c3f1f7'],T:'spark',L:'comet',P:'belly'},{b:'pear',c:['#40307a','#ff7fc8','#6b55b0'],T:'bloom',B:'fins',P:'stars'},{b:'tall',c:['#e6f6f2','#62e0b8','#ffffff'],T:'crown',B:'aurora',P:'shine'},
 {b:'round',c:['#fff1cc','#ffb52e','#fffbee'],T:'flame',B:'halo',L:'comet',P:'stars'}];
const BODY={round:{t:-36,rx:46,ey:0,by:44},pear:{t:-46,rx:44,ey:-14,by:46},loaf:{t:-26,rx:52,ey:6,by:44},drop:{t:-50,rx:43,ey:8,by:46},tall:{t:-52,rx:35,ey:-14,by:46},puff:{t:-36,rx:48,ey:2,by:42},star:{t:-50,rx:46,ey:2,by:42},long:{t:-30,rx:40,ey:0,by:40,ex:-20},kite:{t:-58,rx:44,ey:-6,by:50},square:{t:-42,rx:44,ey:4,by:44}};
function bodyPath(x,b,w=0){x.beginPath();
 if(b==='round')x.ellipse(0,3,46,42,0,0,TAU);
 else if(b==='pear'){x.moveTo(0,-46);x.bezierCurveTo(34,-46,32,-14,40,4);x.bezierCurveTo(54,34,34,46,0,46);x.bezierCurveTo(-34,46,-54,34,-40,4);x.bezierCurveTo(-32,-14,-34,-46,0,-46)}
 else if(b==='loaf')x.roundRect(-52,-28,104,73,[42,42,30,30]);
 else if(b==='drop'){x.moveTo(4+w,-58);x.bezierCurveTo(12,-34,44,-18,44,8);x.bezierCurveTo(44,34,24,46,0,46);x.bezierCurveTo(-24,46,-44,34,-44,8);x.bezierCurveTo(-44,-16,-10,-30,4+w,-58)}
 else if(b==='tall')x.roundRect(-35,-53,70,99,[35,35,28,28]);
 else if(b==='puff'){for(const[X,Y,r]of[[-28,16,26],[28,16,26],[-20,-10,26],[20,-12,26],[0,4,38],[0,26,20]]){x.moveTo(X+r,Y);x.arc(X,Y,r,0,TAU)}}
 else if(b==='star'){const p=[];for(let i=0;i<10;i++){const q=i%2?35:58,t=-PI/2+i*PI/5;p.push([cos(t)*q,sin(t)*q*.95])}x.moveTo((p[0][0]+p[9][0])/2,(p[0][1]+p[9][1])/2);for(let i=0;i<10;i++){const n=p[(i+1)%10];x.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+n[0])/2,(p[i][1]+n[1])/2)}}
 else if(b==='long'){for(const[X,Y,r]of[[46,22,20],[30,18,24],[10,12,28],[-20,2,36]]){x.moveTo(X+r,Y);x.arc(X,Y,r,0,TAU)}}
 else if(b==='kite'){x.moveTo(0,-62);x.quadraticCurveTo(10,-54,44,-8);x.quadraticCurveTo(50,0,42,8);x.quadraticCurveTo(10,50,0,54);x.quadraticCurveTo(-10,50,-42,8);x.quadraticCurveTo(-50,0,-44,-8);x.quadraticCurveTo(-10,-54,0,-62)}
 else if(b==='square'){x.moveTo(-40,44);x.quadraticCurveTo(-46,10,-40,-10);x.bezierCurveTo(-62,-20,-46,-44,-22,-43);x.lineTo(22,-43);x.bezierCurveTo(46,-44,62,-20,40,-10);x.quadraticCurveTo(46,10,40,44);x.quadraticCurveTo(0,50,-40,44)}}
/* features: origin at the anchor, already scaled by growth */
const TOP={none(){},
 moss(x,C,t){for(let i=-4;i<=4;i++)leaf(x,i%2?C.a:C.a2,i*9,7+Math.abs(i)*1.8,22-Math.abs(i),9,i*.13+sin(t*2+i)*.05);bl(x,C.a,-44,14,-34,-6,-12,-10,12,-10,34,-6,44,14,22,8,8,14,-8,8,-22,14);for(const[a,b]of[[-20,-6],[16,-8]]){for(let i=0;i<5;i++)el(x,'#fff',a+cos(i*1.257)*4,b+sin(i*1.257)*4,2.8);el(x,'#ffc94d',a,b,2.6)}},
 thistle(x,C,t){el(x,C.b2,0,0,14,10);for(let i=-4;i<=4;i++)ln(x,i%2?C.a:lt(C.a,.25),5,i*2.4,-2,i*7+sin(t*2)*1.5,-30+Math.abs(i)*2.2)},
 tendril(x,C,t){cv(x,C.b2,4,0,4,4,-18,14+sin(t*2)*2,-22);x.strokeStyle=C.b2;x.lineWidth=3.5;x.beginPath();x.arc(18+sin(t*2)*2,-20,6,PI,PI*2.6);x.stroke();leaf(x,C.b2,0,2,24,11,-.8+sin(t*2)*.06,C.b)},
 clover(x,C,t){for(const s of[-1,1]){x.save();x.translate(s*16,4);x.rotate(s*(.5+sin(t*2.2)*.05));ln(x,C.a2,4,0,0,0,-14);for(const a of[-1.2,0,1.2])el(x,C.a,sin(a)*10,-22-cos(a)*8,9.5,9.5);el(x,lt(C.a,.4),0,-22,5);x.restore()}},
 antenna(x,C,t){for(const s of[-1,1]){const w=sin(t*2.4+s)*2;cv(x,C.b2,3.6,s*9,4,s*12,-16,s*20+w,-22);el(x,C.a,s*20+w,-24,6);el(x,lt(C.a,.6),s*20+w-1.6,-26,2)}},
 horn(x,C){pl(x,'#ffe2a0',-8,4,8,4,2,-34);ln(x,'#f3b95a',2.4,-6,-4,5,-7);ln(x,'#f3b95a',2.2,-3.6,-14,3.4,-16)},
 shell(x,C,t){bl(x,C.a,-34,12,-30,-16,-8,-40,18,-34,36,-8,34,12,0,6);x.strokeStyle=C.a2;x.lineWidth=4;x.lineCap='round';x.beginPath();for(let i=0;i<34;i++){const a=i*.34,r=19-i*.52;x.lineTo(2+cos(a)*r,-13+sin(a)*r*.8)}x.stroke();el(x,lt(C.a,.6),-14,-20,5,3,-.6)},
 wave(x,C,t){const w=sin(t*2)*2;bl(x,C.a,-30,10,-26,-14,-2,-34+w,22,-26+w,28,-8,16,-12,10,-4,22,10);bl(x,'#fff',-16,-14,0,-30+w,22,-24+w,28,-8,18,-15,2,-20)},
 coral(x,C){for(const s of[-1,1]){x.save();x.translate(s*13,4);x.scale(s,1);ln(x,C.a,7,0,0,6,-16,4,-34);ln(x,C.a,6,6,-14,18,-26);ln(x,C.a,5,5,-24,-4,-32);el(x,lt(C.a,.4),18,-27,3);el(x,lt(C.a,.4),4,-35,3);x.restore()}},
 bulb(x,C,t){const w=sin(t*1.7)*5;cv(x,C.b2,4,0,4,-2,-16,8+w,-24);glowAt(x,C.a,10+w,-28,20,.5);el(x,C.a,10+w,-28,8);el(x,'#fff',7+w,-31,2.6)},
 pearls(x,C,t){for(let i=-2;i<=2;i++){const y=-6-(2-Math.abs(i))*5;el(x,i?'#f3e6ff':'#ffd9ec',i*11,y,i?6:8.5);el(x,'#fff',i*11-2,y-2.4,2.2)}},
 cap(x,C){bl(x,C.a,-46,14,-40,-16,-14,-34,14,-34,40,-16,46,14,20,8,-20,8);bl(x,rgba('#241540',.13),-46,14,-20,6,20,6,46,14,20,12,-20,12);for(const[a,b,r]of[[-22,-9,4],[0,-20,5],[22,-9,4]])leaf(x,'#fff0c4',a,b+12,20,r*1.6,a*.018)},
 bigcap(x,C,t){for(let i=-3;i<=3;i++){const w=sin(t*1.6+i)*2;ln(x,rgba(C.a,.55),3,i*15,8,i*15+w,30-Math.abs(i)*2);el(x,lt(C.a,.6),i*15+w,31-Math.abs(i)*2,3)}bl(x,C.a,-58,16,-46,-22,-18,-40,18,-40,46,-22,58,16,24,6,-24,6);el(x,lt(C.a,.55),-22,-14,9,7);el(x,lt(C.a,.55),10,-23,8,6);el(x,lt(C.a,.55),34,-7,6,5)},
 stalks(x,C,t){for(const s of[-1,1]){const w=sin(t*2+s)*2;cv(x,C.b,6,s*14,6,s*16,-10,s*20+w,-18);el(x,C.b,s*20+w,-20,7);el(x,C.a,s*20+w,-21,4)}},
 twigs(x,C,t){for(const s of[-1,1]){x.save();x.translate(s*14,6);x.scale(s,1);ln(x,C.b2,5.5,0,0,8,-18,18,-34);ln(x,C.b2,4,8,-18,24,-20);ln(x,C.b2,4,12,-26,4,-38);leaf(x,C.a,24,-20,15,7,1.1+sin(t*2)*.08);leaf(x,lt(C.a,.25),18,-34,15,7,.4);leaf(x,C.a,4,-38,13,6,-.5);x.restore()}},
 bigears(x,C,t){for(const s of[-1,1]){x.save();x.translate(s*20,8);x.rotate(s*(.42+sin(t*2.1)*.04));bl(x,C.b,-13,0,-16,-26,0,-52,16,-26,13,0);bl(x,C.a,-7,-6,-9,-24,0,-40,9,-24,7,-6);x.restore()}},
 smoke(x,C,t){for(let i=0;i<3;i++){const q=(t*.4+i/3)%1;x.globalAlpha*=1;el(x,mix(C.b,'#d8ccd8',q*.8),sin(q*5+i)*6,-q*34,9*(1-q*.55))}bl(x,C.b2,-14,6,-10,-8,10,-8,14,6)},
 lid(x,C,t){const h=Math.max(0,sin(t*5))*2.2*(sin(t*.9)>.3?1:0);rr(x,C.a,-26,-5-h,52,10,5);bl(x,C.a,-22,-4-h,-14,-15-h,14,-15-h,22,-4-h);el(x,'#ffd27a',0,-17-h,6.5)},
 butter(x,C,t){bl(x,'#fff0a0',-20,6,-22,-8,-4,-13,18,-10,22,4,14,18,8,6,0,12,-10,8);bl(x,'#ffe06a',-12,0,-10,-9,8,-10,10,0)},
 horns(x,C){for(const s of[-1,1])bl(x,C.a,s*12,8,s*16,-8,s*30,-24,s*28,-4,s*26,10)},
 flame(x,C,t){const w=sin(t*7)*3,v=sin(t*5+1)*2;bl(x,mix(C.a,'#ff4a2e',.45),-22,10,-24,-14,-12+w,-34,-2,-26,6+w,-56+v,18,-26,24,-10,20,10);bl(x,C.a,-13,10,-14,-10,-4+w,-24,4+w,-40+v,13,-12,12,10);bl(x,'#fff3b0',-7,9,-7,-4,1+w*.6,-20,8,-2,6,9)},
 crystals(x,C){for(const[a,h,r]of[[-16,30,-.45],[16,30,.45],[0,44,0]]){x.save();x.translate(a,6);x.rotate(r);pl(x,C.a,-8,0,-8,-h*.6,0,-h,8,-h*.6,8,0);pl(x,lt(C.a,.5),-8,0,-8,-h*.6,0,-h,-1,0);x.restore()}},
 wisp(x,C,t){const w=sin(t*2)*3;bl(x,C.a,-10,6,-8,-10,4+w,-24,18+w,-18,8+w,-14,12,4)},
 feathers(x,C,t){for(const s of[-1,1])for(let i=0;i<3;i++)leaf(x,[C.a,C.b2,C.b][i],s*15,8,44-i*9,15-i*3,s*(.35+i*.32+sin(t*2.4)*.05),i?0:C.b2)},
 umbrella(x,C,t){x.save();x.rotate(sin(t*1.8)*.08);ln(x,C.a2,4,0,10,0,-16);bl(x,C.a,-44,0,-34,-24,0,-36,34,-24,44,0,20,-8,0,-2,-20,-8);cv(x,C.a2,2,0,-30,-16,-22,-26,-6);cv(x,C.a2,2,0,-30,16,-22,26,-6);x.restore()},
 ram(x,C){for(const s of[-1,1]){x.strokeStyle=C.a;x.lineWidth=10;x.lineCap='round';x.beginPath();for(let i=0;i<16;i++){const a=-1.9+i*.34,r=17-i*.75;x.lineTo(s*(26+cos(a)*r),6+sin(a)*r)}x.stroke();x.strokeStyle=C.a2;x.lineWidth=2;for(let i=2;i<11;i+=3){const a=-1.9+i*.34,r=17-i*.75;ln(x,C.a2,2,s*(26+cos(a)*(r-4)),6+sin(a)*(r-4),s*(26+cos(a)*(r+4)),6+sin(a)*(r+4))}}},
 crescent(x,C,t){x.save();x.translate(0,-14);x.rotate(-.4+sin(t*1.5)*.06);x.fillStyle=C.a;x.beginPath();x.arc(0,0,17,.7,PI*2-.7);x.quadraticCurveTo(-6,0,cos(.7)*17,sin(.7)*17);x.fill();x.restore()},
 spark(x,C,t){star(x,C.a,2,-10,13+sin(t*4)*1.5,.36,4);star(x,'#fff',2,-10,6,.36,4)},
 bloom(x,C,t){for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.46;leaf(x,i%2?C.a:mix(C.a,'#8f7bff',.5),0,8,36,15,a+PI/2+sin(t*1.6)*.03)}el(x,'#ffe9a8',0,4,8)},
 crown(x,C,t){for(let i=-2;i<=2;i++){const h=30-Math.abs(i)*6;pl(x,i%2?'#9fe8ff':C.a,i*10-6,8,i*10+i*3,-h,i*10+6,8);el(x,'#fff',i*13,-h,3)}}};
const BACK={
 spikes(x,C){for(let i=0;i<9;i++){const a=PI+.15+i*(PI-.3)/8;pl(x,i%2?C.a:C.b2,cos(a-.13)*42,4+sin(a-.13)*38,cos(a)*62,4+sin(a)*58,cos(a+.13)*42,4+sin(a+.13)*38)}},
 moth(x,C,t){const f=1+sin(t*3)*.1;for(const s of[-1,1]){x.save();x.scale(s*f,1);bl(x,C.a,30,-6,58,-40,86,-30,80,2,56,14,34,16);bl(x,mix(C.a,C.b,.45),32,12,60,10,72,30,54,46,34,30);el(x,C.b2,64,-14,9);el(x,'#fff',64,-14,4);x.restore()}},
 petals(x,C,t){for(let i=0;i<13;i++){const a=i/13*TAU+sin(t)*.03;x.save();x.translate(0,-14);x.rotate(a);bl(x,i%2?C.a:lt(C.a,.35),-10,-26,-13,-46,0,-58,13,-46,10,-26);x.restore()}},
 fins(x,C,t){for(const s of[-1,1]){x.save();x.translate(s*38,8);x.scale(s,1);x.rotate(sin(t*3)*.12-.2);bl(x,C.a,-4,-12,16,-26,36,-18,28,-4,34,8,18,12,-4,12);ln(x,C.a2,2,4,-4,24,-12);ln(x,C.a2,2,4,3,22,3);x.restore()}},
 veil(x,C,t){for(const s of[-1,1])for(let i=0;i<3;i++){x.globalAlpha=x.globalAlpha;const w=sin(t*1.8+i)*4;bl(x,rgba(C.a,.6),s*22,-20+i*18,s*(56+w),-26+i*20,s*(66+w),2+i*20,s*48,14+i*16,s*24,10+i*14)}},
 swirl(x,C){el(x,C.a,20,-14,44,42);el(x,lt(C.a,.22),16,-17,33,31);x.strokeStyle=C.a2;x.lineWidth=5;x.lineCap='round';x.beginPath();for(let i=0;i<48;i++){const a=i*.3+1,r=38-i*.75;x.lineTo(20+cos(a)*r,-14+sin(a)*r)}x.stroke()},
 frill(x,C,t){for(let i=0;i<9;i++){const a=(i-4)*.42;leaf(x,i%2?C.a:mix(C.a,C.b,.5),0,16,82,20,a+sin(t*1.4+i)*.02,C.b2)}},
 spout(x,C){x.strokeStyle=C.b2;x.lineWidth=9;x.beginPath();x.arc(-46,2,19,PI*.45,PI*1.6);x.stroke();bl(x,C.b,34,18,56,14,58,-18,74,-24,76,-10,68,16,44,34)},
 flamew(x,C,t){for(const s of[-1,1]){x.save();x.scale(s,1);const w=sin(t*6)*4;bl(x,'#ff7a2e',30,10,46,-34,60,-20,72+w,-52,78,-22,92+w,-24,76,8,50,24);bl(x,C.a,36,10,50,-16,60,-8,70+w,-30,72,-8,62,10,46,18);x.restore()}},
 wings(x,C,t){const f=sin(t*2.6)*.12;for(const s of[-1,1]){x.save();x.translate(s*30,0);x.scale(s,1);x.rotate(f);for(let i=2;i>=0;i--)bl(x,i===1?C.a:lt(C.b,.45),0,-4+i*8,26,-44+i*20,58-i*6,-38+i*20,46-i*6,-8+i*16,10,16+i*6);x.restore()}},
 ringb(x,C,t){},
 aurora(x,C,t){const q=['#62e0b8','#7ab8ff','#d48bff'];for(const s of[-1,1])for(let i=0;i<3;i++){const w=sin(t*1.5+i*1.3)*7;bl(x,rgba(q[i],.75),s*16,-40+i*10,s*(46+i*6+w),-52+i*20,s*(74-i*4+w),-8+i*18,s*(56+w),30+i*8,s*(44),2+i*14,s*20,4+i*12)}},
 halo(x,C,t){for(let i=0;i<14;i++){const a=i/14*TAU+t*.2,l=66+(i%2)*14+sin(t*2+i)*4;pl(x,i%2?C.a:'#ffe08a',cos(a-.13)*40,4+sin(a-.13)*38,cos(a)*l,4+sin(a)*l,cos(a+.13)*40,4+sin(a+.13)*38)}}};
const TAIL={
 puff(x,C){for(const[a,b,r]of[[8,0,11],[16,-7,9],[17,5,8]])el(x,C.b2,a,b,r)},
 leaf(x,C,t){leaf(x,C.a,0,4,40,17,1+sin(t*3)*.12,C.a2)},
 flower(x,C,t){cv(x,'#6fb36a',4,0,6,18,6,24,-10);for(let i=0;i<5;i++)el(x,C.a,24+cos(i*1.257+t*.4)*7,-14+sin(i*1.257+t*.4)*7,5.5);el(x,'#ffd766',24,-14,4.5)},
 fish(x,C,t){x.rotate(sin(t*4)*.14);bl(x,C.a,-4,-4,14,-10,32,-26,28,0,34,20,14,10,-4,8)},
 curl(x,C,t){x.strokeStyle=C.b2;x.lineWidth=7;x.lineCap='round';x.beginPath();for(let i=0;i<18;i++){const a=PI*.9-i*.36,r=5+i*.5;x.lineTo(18+cos(a)*r*(18-i*.6)/14,-4-sin(a)*r)}x.stroke()},
 lamp(x,C,t){const g=.5+sin(t*2.2)*.15;cv(x,C.b2,5,0,0,18,4,22,-14);glowAt(x,C.a,23,-22,34,g);el(x,C.a,23,-22,11);el(x,'#fffbe0',20,-25,4.5)},
 flame(x,C,t){const w=sin(t*8)*3;bl(x,'#ff7a2e',-4,8,10,10,30,0,36+w,-30,22,-16,18,-22,6,-8);bl(x,C.a,2,6,14,6,25,-2,29+w,-18,18,-8,8,-4)},
 gem(x,C){cv(x,C.b,8,0,4,16,8,24,-4);pl(x,C.a,18,-6,26,-24,36,-8,28,4);pl(x,lt(C.a,.5),18,-6,26,-24,27,-6)},
 feather(x,C,t){for(let i=0;i<3;i++)leaf(x,i%2?C.b2:C.a,0,4,44-i*7,13,.5+i*.42+sin(t*2.4)*.07)},
 bows(x,C,t){let X=-40,Y=2,px=X,py=Y;for(let i=1;i<=3;i++){const nx=-40+i*13+sin(t*3+i)*5,ny=2+i*13;ln(x,C.b2,2.4,px,py,nx,ny);x.save();x.translate(nx,ny);x.rotate(sin(t*3+i)*.4);pl(x,i%2?C.a:C.l,0,0,-9,-6,-9,6);pl(x,i%2?C.a:C.l,0,0,9,-6,9,6);x.restore();px=nx;py=ny}},
 bolt(x,C,t){pl(x,C.a,0,-6,18,-20,16,-8,34,-20,20,8,22,-2,2,10)},
 comet(x,C,t){for(let i=3;i>=0;i--){const w=sin(t*5+i)*3;bl(x,i%2?rgba(C.a,.85):rgba(C.b,.75),-14,10-i*2,16,14-i*6,44+i*9+w,-14-i*7,20,-2-i*8,-10,-10)}star(x,'#fff',40,-14,6,.4,4)}};
const PAT={
 belly(x,C){el(x,C.l,0,38,27,26)},shine(x,C){el(x,rgba('#ffffff',.5),-20,-18,8,15,.5);el(x,C.l,0,42,24,18)},
 peas(x,C){for(const[a,b,r]of[[48,20,9],[30,18,11],[10,18,12]]){el(x,C.b2,a,b+1,r+2);el(x,C.a,a,b,r);el(x,'#fff',a-3,b-3,2.6)}},
 stripes(x,C){for(let i=0;i<3;i++)cv(x,C.b2,8,-50,18+i*14,0,30+i*14,50,18+i*14)},
 spots(x,C){PAT.belly(x,C);for(const[a,b,r]of[[-34,-2,7],[34,4,8],[-26,24,5],[30,28,5],[-10,-32,5],[14,-30,6]])el(x,C.a,a,b,r)},
 bark(x,C){PAT.belly(x,C);for(const[a,b,h]of[[-26,-8,18],[27,0,20],[-28,24,10],[24,-34,9]])ln(x,C.b2,3,a,b,a,b+h)},
 bands(x,C){for(const[a,r]of[[46,20],[28,24],[8,28]]){x.strokeStyle=C.l;x.lineWidth=5;x.beginPath();x.arc(a-6,18,r,-1,1);x.stroke()}},
 mask(x,C){el(x,C.l,0,BODY.round.ey+8,30,22)},freck(x,C){PAT.belly(x,C);for(const s of[-1,1])for(const[a,b]of[[28,10],[34,16],[27,19]])el(x,C.a,s*a,b,2.6)},
 embers(x,C,t){for(const[a,b,r]of[[-30,22,6],[26,26,7],[34,0,5],[-34,-2,4],[4,34,6]])el(x,mix(C.a,'#ffe08a',.5+.5*sin(t*3+a)),a,b,r,r*.7)},
 crust(x,C){x.strokeStyle=C.a;x.lineWidth=12;x.stroke();el(x,C.l,0,26,26,20)},
 cracks(x,C,t){const c=mix(C.a,'#ffd766',.3+.3*sin(t*2));ln(x,c,4,-40,10,-26,16,-22,30,-10,36);ln(x,c,4,42,6,30,14,32,28,20,40);ln(x,c,3,-22,30,-30,42);ln(x,c,3,-14,-42,-18,-32,-10,-28)},
 quarters(x,C){pl(x,C.a,0,-66,60,0,0,0);pl(x,C.a,0,60,-60,0,0,0);pl(x,C.l,0,60,60,0,0,0);ln(x,rgba('#ffffff',.5),2.5,0,-60,0,54);ln(x,rgba('#ffffff',.5),2.5,-46,0,46,0)},
 drops(x,C){PAT.belly(x,C);for(const[a,b]of[[-30,2],[32,6],[-26,26],[28,28],[4,-34]]){el(x,'#fff',a,b,3.4,4.4)}},
 mop(x,C,t){el(x,C.l,0,36,28,22);for(let i=-4;i<=4;i++){const w=sin(t*2+i)*1.2;leaf(x,i%2?'#f6f2ff':'#e4def4',i*10,-40+Math.abs(i)*3,-34-(i%2?0:7),13,-i*.09+w*.02)}},
 bands2(x,C){cv(x,C.b2,9,-50,-14,0,-2,50,-14);cv(x,C.l,7,-50,22,0,36,50,22)},
 stars(x,C,t){for(const[a,b,r]of[[-28,14,5],[26,20,6],[-14,32,4],[10,38,5],[34,0,4],[-20,-26,4],[20,-30,5]])star(x,mix(C.a,'#ffffff',.5+.5*sin(t*2.4+a)),a,b,r,.42,4)}};
const COL={};function cols(s,t,m,now){const sp=SPEC[s],k=s+'|'+t+'|'+(m?1:0);let C=COL[k];if(!C||t===2){let[b,a,l]=sp.c;if(m){b=hue(b,150);a=hue(a,190);l=hue(l,150)}if(t){const g=t===2?hsl((now*46+s*30)%360,.95,.7):m?hue(GLOW[kindOf(s)],120):GLOW[kindOf(s)];b=mix(mix(b,g,.22),t===2?'#1b1450':'#33217a',.42);l=mix(g,'#ffffff',t===2?.45:.35);a=g}C={b,a,l,b2:t?mix(b,a,.35):dk(b,.2),a2:t?mix(a,'#ffffff',.35):dk(a,.22)};if(t<2)COL[k]=C}return C}
/* o: {s,st:stage 0-3,t:tier,m:coat}  p: pose {t,sq,lx,ly,f,wk,arm,rot,alpha,sil} */
function drawC(x,o,X,Y,Z,p={}){const s=o.s,sp=SPEC[s],st=o.t?3:o.st,B=BODY[sp.b],t=p.t||0,C=cols(s,o.t||0,o.m,t),bs=[.62,.76,.9,1.04][st],k=[.34,.62,.86,1.08][st],sq=p.sq||0,br=p.f==='sleep'?sin(t*1.6)*.028:sin(t*2.6)*.016;
 x.save();x.translate(X,Y);if(!p.noShadow)el(x,'rgba(30,15,50,.2)',0,2,40*bs*Z*(1-clamp((p.hop||0)/160)*.5),8*bs*Z);
 x.translate(0,-(p.hop||0)*Z);if(p.rot){x.translate(0,-45*bs*Z);x.rotate(p.rot);x.translate(0,45*bs*Z)}
 if(o.t&&!p.sil){x.globalCompositeOperation='lighter';const g=.42+.1*sin(t*2.4);glowAt(x,C.a,0,-46*bs*Z,(o.t===2?112:92)*bs*Z,g);x.globalCompositeOperation='source-over'}
 x.scale(Z*bs*(1+sq*.5)*(p.flip?-1:1),Z*bs*(1-sq*.5+br));x.translate(0,-(sp.f==='none'?58+sin(t*2)*4:50));
 const ex=B.ex||0,now=p.sil?0:t;if(p.sil){for(const q in C);const c=p.sil;C.b=C.b}
 const CC=p.sil?{b:p.sil,a:p.sil,l:p.sil,b2:p.sil,a2:p.sil}:C;
 if(sp.L&&st>0){x.save();x.translate(sp.b==='long'?60:B.rx*.78,sp.b==='long'?16:24);x.scale(k,k);TAIL[sp.L](x,CC,now);x.restore()}
 if(sp.B&&st>0){const q=[0,.62,.85,1.05][st];x.save();x.translate(0,(1-q)*10);x.scale(q,q);BACK[sp.B](x,CC,now);x.restore()}
 if(sp.B==='ringb'&&st>0){x.strokeStyle=CC.a;x.lineWidth=9*k;x.beginPath();x.ellipse(0,8,68*Math.max(.8,k),17*k,-.16,PI,TAU);x.stroke()}
 const wk=p.wk||0,fe=sp.f||'stub',FC=CC.b2;
 if(fe==='stub'){for(const q of[-1,1])el(x,FC,q*18+ex*.3,B.by+1-Math.max(0,sin(wk+(q>0?PI:0)))*8,12,8)}
 else if(fe==='crab')for(const q of[-1,1]){for(let i=0;i<3;i++)ln(x,FC,6,q*(18+i*9),36-i*3,q*(26+i*12),47-i*2-Math.max(0,sin(wk+i*2+q))*6);el(x,CC.b,q*54,18-(p.arm||0)*22,11*k+3,9*k+3);}
 else if(fe==='tent')for(let i=-2;i<=2;i++){const w=sin(t*2.6+i+wk)*5;cv(x,i%2?CC.b:FC,12,i*15,34,i*17+w,46,i*19+w*1.5,51)}
 x.fillStyle=CC.b;bodyPath(x,sp.b,sin(t*2)*4);x.fill();
 if(!p.sil){x.save();x.clip();el(x,rgba('#ffffff',.13),-16,-22,40,34,-.4);x.save();if(st===0)x.globalAlpha=(p.alpha||1)*.55;if(sp.P&&PAT[sp.P]){if(sp.P==='mask')el(x,CC.l,0,B.ey+8,30,22);else PAT[sp.P](x,CC,t)}x.restore();
  x.strokeStyle='rgba(36,21,64,.13)';x.lineWidth=16;x.beginPath();x.ellipse(-6,B.ey<0?-4:-2,B.rx+9,54,0,-.35,PI*.62);x.stroke();x.restore()}
 if(st===3&&!p.sil&&!['mop','crust','quarters'].includes(sp.P)&&sp.b!=='long'){const y=B.ey+24;for(let i=-2;i<=2;i++)leaf(x,i%2?CC.a:lt(CC.a,.3),i*7,y-2+Math.abs(i)*-1.5,-15,8,-i*.25)}
 const am=p.arm||0;if(fe!=='crab'&&fe!=='none'&&sp.b!=='long')for(const q of[-1,1]){x.save();x.translate(q*(B.rx-7),14);x.rotate(q*(-.5-am*1.9));el(x,CC.b2,0,9,7,12);x.restore()}
 if(sp.B==='ringb'&&st>0){x.strokeStyle=CC.a;x.lineWidth=9*k;x.beginPath();x.ellipse(0,8,68*Math.max(.8,k),17*k,-.16,0,PI);x.stroke();x.strokeStyle=CC.a2;x.lineWidth=2;x.beginPath();x.ellipse(0,10,68*Math.max(.8,k),17*k,-.16,.1,PI-.1);x.stroke()}
 x.save();x.translate(ex,B.t+(sp.b==='drop'?2:4));x.scale(k,k);if(sp.T)TOP[sp.T](x,CC,now);x.restore();
 if(!p.sil)face(x,ex,B.ey+(st===0?7:st===1?3:0),[1.42,1.24,1.08,1][st],p,C,o);
 if(st===0&&!p.sil&&!p.noShell){const c=EGGC[kindOf(s)];x.save();x.translate(ex+16,B.t+6);x.rotate(.3);x.fillStyle=c[0];x.beginPath();x.moveTo(-20,6);x.bezierCurveTo(-18,-22,18,-22,20,6);for(let i=0;i<5;i++)x.lineTo(20-(i+.5)*8,i%2?4:11);x.closePath();x.fill();el(x,c[1],-4,-8,4,4);el(x,c[1],8,-3,3,3);x.restore()}
 x.restore()}
function face(x,X,Y,z,p,C,o){const f=p.f||'idle',t=p.t||0,lx=clamp(p.lx||0,-1,1)*3.4,ly=clamp(p.ly||0,-1,1)*3,ink=INK,gap=15.5;x.save();x.translate(X,Y);
 el(x,'rgba(255,110,120,.36)',-25,10,6.4*z,4.2*z);el(x,'rgba(255,110,120,.36)',25,10,6.4*z,4.2*z);
 const blink=f==='idle'&&((t*.31+(o.s||0)*.37)%1)>.965,shut=f==='sleep'||blink;
 for(const s of[-1,1]){const ox=s*gap+lx*.4;x.strokeStyle=ink;x.lineWidth=3.2;x.lineCap='round';
  if(o.t||rgb(C.b)[0]+rgb(C.b)[1]+rgb(C.b)[2]<330){el(x,'#fff',ox,0,9.4*z,shut||f==='joy'?0:10.6*z)}
  if(shut||f==='joy'&&1||f==='wink'&&s>0){x.strokeStyle=o.t||rgb(C.b)[0]+rgb(C.b)[1]+rgb(C.b)[2]<330?'#fff':ink;x.beginPath();if(shut&&!blink)x.arc(ox,-3,6*z,.35,PI-.35);else if(blink){x.moveTo(ox-6,1);x.lineTo(ox+6,1)}else x.arc(ox,4,6.4*z,PI+.3,-.3);x.stroke()}
  else{const w=f==='wow'?1.2:1;el(x,ink,ox+lx,ly,7*z*w,8.2*z*w);el(x,'#fff',ox+lx-2.2*z,ly-3*z,2.7*z);el(x,'rgba(255,255,255,.65)',ox+lx+2.4*z,ly+3*z,1.4*z)}}
 const dark=o.t||rgb(C.b)[0]+rgb(C.b)[1]+rgb(C.b)[2]<330,mc=dark?'#fff':ink;x.strokeStyle=mc;x.lineWidth=2.8;x.lineCap='round';x.beginPath();const my=10+lx*0;
 if(f==='joy'||f==='eat'){const h=f==='eat'?4+Math.abs(sin(t*12))*6:8;x.fillStyle='#7c2743';x.beginPath();x.moveTo(-7,my);x.quadraticCurveTo(0,my-2,7,my);x.quadraticCurveTo(6,my+h+3,0,my+h+3);x.quadraticCurveTo(-6,my+h+3,-7,my);x.fill();el(x,'#ff8f9c',0,my+h,3.6,2.4)}
 else if(f==='wow'){el(x,'#7c2743',0,my+5,4.6,6)}
 else if(f==='sleep'){el(x,mc,0,my+3,2.6,2.2)}
 else if(f==='blep'){x.moveTo(-7,my+5);x.quadraticCurveTo(-3,my+1,0,my+4);x.quadraticCurveTo(4,my+7,7,my+3);x.stroke();el(x,'#ff8f9c',2,my+9,4,5)}
 else{x.moveTo(-6,my+1);x.quadraticCurveTo(-3,my+6,0,my+2);x.quadraticCurveTo(3,my+6,6,my+1);x.stroke()}
 x.restore()}
/* eggs */
function drawEgg(x,k,X,Y,Z,p={}){const[c,a]=EGGC[k],t=p.t||0;x.save();x.translate(X,Y);if(!p.noShadow)el(x,'rgba(30,15,50,.22)',0,1,30*Z,7*Z);x.rotate(p.rot||0);x.scale(Z*(1+(p.sq||0)*.5),Z*(1-(p.sq||0)*.5));
 x.beginPath();x.moveTo(0,-88);x.bezierCurveTo(26,-88,36,-48,36,-32);x.bezierCurveTo(36,-10,20,0,0,0);x.bezierCurveTo(-20,0,-36,-10,-36,-32);x.bezierCurveTo(-36,-48,-26,-88,0,-88);x.fillStyle=c;x.fill();x.save();x.clip();
 if(k===0){for(const[X,Y,r]of[[-16,-54,-.5],[14,-34,.4],[-12,-18,-.2],[18,-66,.5]])leaf(x,a,X,Y+9,22,10,r,lt(a,.4))}
 else if(k===1)for(let i=0;i<4;i++){x.strokeStyle=a;x.lineWidth=6;x.beginPath();for(let j=-4;j<=4;j++)x.lineTo(j*10,-14-i*20+(j%2?-5:3));x.stroke()}
 else if(k===2)for(const[X,Y,r]of[[-16,-50,10],[15,-30,12],[-10,-14,8],[12,-66,8]]){el(x,a,X,Y,r,r*.8);el(x,lt(a,.6),X,Y,r*.5,r*.4)}
 else if(k===3){for(let i=-1;i<=1;i++)bl(x,i?a:'#ffb347',i*24-14,6,i*24-10,-22,i*24+3,-52+Math.abs(i)*12,i*24+12,-20,i*24+14,6)}
 else if(k===4)for(const[X,Y,r]of[[-14,-26,13],[12,-52,11],[18,-14,9]]){el(x,'#fff',X-r*.7,Y+3,r*.8);el(x,'#fff',X+r*.7,Y+3,r*.8);el(x,'#fff',X,Y-2,r);el(x,rgba(a,.35),X,Y+r*.8,r*1.5,4)}
 else for(const[X,Y,r]of[[-15,-52,9],[14,-34,11],[-12,-17,7],[12,-68,7],[-26,-34,4],[2,-48,4]])star(x,a,X,Y,r,.45,k===6?8:5);
 el(x,'rgba(255,255,255,.4)',-15,-58,7,14,.35);x.strokeStyle='rgba(36,21,64,.14)';x.lineWidth=14;x.beginPath();x.ellipse(-5,-42,44,50,0,-.4,PI*.65);x.stroke();
 if(p.crack>0){x.strokeStyle=p.cc||INK;x.lineWidth=p.cc?4:2.6;x.lineJoin='round';const pts=[[-38,-40],[-24,-50],[-14,-38],[-3,-52],[8,-38],[20,-50],[38,-42]];x.beginPath();const n=Math.max(2,Math.ceil(p.crack*7));for(let i=0;i<n;i++)x.lineTo(...pts[i]);x.stroke();if(p.crack>.6)ln(x,p.cc||INK,p.cc?3.4:2.4,-3,-52,-8,-66,2,-76);if(p.crack>.8)ln(x,p.cc||INK,p.cc?3.4:2.4,8,-38,14,-24,8,-14)}
 x.restore();x.restore()}
/* food, all drawn about 40 wide */
function food(x,f,X,Y,z=1,r=0){x.save();x.translate(X,Y);x.rotate(r);x.scale(z,z);
 if(f===0){el(x,'#e0405e',-7,5,11);el(x,'#c22d50',8,6,11);cv(x,'#5b8f3f',3,-7,-4,0,-18,4,-18);cv(x,'#5b8f3f',3,8,-3,6,-14,4,-18);leaf(x,'#7cc35a',4,-16,14,8,1.3);el(x,'#fff',-10,1,3)}
 else if(f===1){rr(x,'#f6e2bd',-6,0,12,17,5);bl(x,'#e97b3f',-20,4,-14,-16,14,-16,20,4,0,1);el(x,'#fff1dc',-6,-7,3.6);el(x,'#fff1dc',7,-5,2.8)}
 else if(f===2){star(x,'#d99a4e',0,0,20,.62);star(x,'#f0bd72',0,-1,16,.62);for(const[a,b]of[[-4,-4],[5,-3],[0,6]])el(x,'#7d4a2a',a,b,2.4)}
 else if(f===3){bl(x,'#ff9b3c',-9,-10,0,-13,9,-10,5,12,0,22,-5,12);for(const a of[-.5,0,.5])leaf(x,'#63b256',0,-9,15,7,a);ln(x,'#d97422',2,-5,-3,1,-3);ln(x,'#d97422',2,0,5,4,5)}
 else if(f===4){bl(x,'#ffc53d',0,-20,14,2,12,16,0,20,-12,16,-14,2);el(x,'#fff3c4',-5,6,3.4,6,.3)}
 else if(f===5){rr(x,'#c98544',-20,2,40,13,5);bl(x,'#edb669',-22,4,-12,-13,12,-13,22,4);ln(x,'#c98544',2.6,-8,-6,-4,-1);ln(x,'#c98544',2.6,2,-7,6,-2);el(x,'#e0405e',0,-12,4)}
 else if(f===6){bl(x,'#5fc0e8',-20,0,-8,-12,8,-10,14,-2,22,-12,22,12,14,3,8,10,-8,11);el(x,INK,-10,-2,2.4);cv(x,'#3a93bd',2.4,-2,-6,2,0,-2,6)}
 else{el(x,'#9a5c36',0,5,13,14);bl(x,'#6e3f28',-16,-1,-12,-13,12,-13,16,-1);ln(x,'#6e3f28',4,0,-12,2,-18);el(x,'#c98a5c',-5,6,3,5)}x.restore()}
/* the computer visitors: small hooded wood folk with paper-pale faces */
const FOLKC=[['#e8705a','#ffd766',0],['#7a6aa8','#cfe08a',1],['#4b8f8a','#f0a94c',2],['#4a86c9','#ffe7c2',3],['#8fb56a','#ffffff',4],['#a3543f','#8fd3e8',5]];
function drawFolk(x,w,X,Y,Z,p={}){const[c,a,h]=FOLKC[w],t=p.t||0,b=sin(t*2.2)*1.5;x.save();x.translate(X,Y);el(x,'rgba(30,15,50,.22)',0,1,40*Z,8*Z);x.scale(Z*(h===5?.82:1),Z*(h===5?.82:1));x.translate(0,b*.6);
 el(x,dk(c,.35),-14,-3,11,7);el(x,dk(c,.35),14,-3,11,7);bl(x,c,-40,-2,-34,-50,-24,-92,0,-108,24,-92,34,-50,40,-2,14,-7,-14,-7);bl(x,dk(c,.14),18,-6,20,-50,14,-90,30,-60,40,-2);
 el(x,'#fff2dc',0,-70,21,20);for(const s of[-1,1]){const bk=(t*.27+w*.2)%1>.96;el(x,INK,s*8,-71,3.2,bk?.8:4);el(x,'rgba(255,120,110,.4)',s*14,-63,4,2.6)}
 x.strokeStyle=INK;x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.arc(0,-65,p.talk?4:4.6,.3,PI-.3);x.stroke();if(p.talk&&sin(t*16)>0)el(x,'#7c2743',0,-60,3.6,3);
 for(const s of[-1,1]){x.save();x.translate(s*30,-40);x.rotate(s*(-.35-(p.wave&&s>0?1.7+sin(t*9)*.35:0)));el(x,dk(c,.1),0,11,8,15);el(x,'#fff2dc',0,25,6);x.restore()}
 if(h===0){pl(x,a,-20,-92,20,-92,6,-138);el(x,'#fff',6,-138,7);rr(x,dk(a,.2),-24,-96,48,9,4)}
 else if(h===1){leaf(x,a,-6,-96,44,18,-.6,dk(a));leaf(x,dk(a,.1),6,-96,40,18,.5,dk(a));ln(x,INK,2,-14,-71,-2,-71);x.strokeStyle='#c99a3a';x.lineWidth=2.4;for(const s of[-1,1]){x.beginPath();x.arc(s*8,-71,7.5,0,TAU);x.stroke()}}
 else if(h===2){rr(x,a,-22,-122,44,30,6);rr(x,dk(a,.25),-30,-97,60,8,4);el(x,'#fff',0,-108,10);ln(x,INK,2,0,-108,0,-115);ln(x,INK,2,0,-108,5,-106)}
 else if(h===3){bl(x,a,-36,-90,-22,-112,22,-112,36,-90,0,-98);bl(x,'#e0405e',-22,-98,0,-104,22,-98,20,-92,0,-98,-20,-92)}
 else if(h===4){for(let i=0;i<4;i++)leaf(x,i%2?a:'#dfe9c8',-4+i*4,-98,38-i*3,10,-.6+i*.4+sin(t*3)*.08);const v=sin(t*3)*5;bl(x,'#ffd766',-20,-48,18,-46,24,-38,60+v,-52,64+v,-38,26,-30,-20,-38)}
 else{el(x,a,0,-100,24,16);el(x,lt(a,.4),-6,-104,8,5);el(x,'#fff',0,-117,7);rr(x,dk(c,.25),-5,-44,10,40,4)}
 x.restore()}
/* the sleeping keepers of each path */
const KEEPC=[['#7f97a3','#6fae6a','#c8d6dc'],['#8a9a5f','#e9d98a','#c9d3a0'],['#7c4a4a','#ff8a4a','#b87a6c'],['#c5d3ea','#ffffff','#eef3fc'],['#4a4278','#ffd766','#7a70b0'],['#fff1cc','#ffb52e','#fffbee']];
function drawKeeper(x,v,X,Y,m,p={}){const[c,a,l]=KEEPC[v],t=p.t||0,j=p.j||0,h=m*26;x.save();x.translate(X+sin(t*34)*j*4,Y-h+sin(t*1.5)*3);
 if(v===5){x.globalCompositeOperation='lighter';glowAt(x,'#ffc94d',0,0,300,.2+m*.35);x.globalCompositeOperation='source-over';for(let i=0;i<18;i++){const q=i/18*TAU+t*.08,L=190+(i%2)*22;pl(x,rgba(i%2?a:'#ffe08a',.25+m*.7),cos(q-.1)*140,sin(q-.1)*130,cos(q)*L,sin(q)*L,cos(q+.1)*140,sin(q+.1)*130)}}
 if(v===3)for(const[q,w,r]of[[-120,30,70],[120,30,70],[-80,-60,70],[80,-64,72],[0,-90,74],[0,90,90]])el(x,c,q,w,r);
 bl(x,dk(c,.12),-176,150,-170,-20,-118,-128,0,-160,118,-128,170,-20,176,150,90,180,-90,180);bl(x,c,-168,140,-160,-24,-112,-124,0,-154,104,-124,150,-24,156,140,80,168,-90,168);
 el(x,rgba(l,.55),-70,-84,46,26,-.5);
 if(v===0)for(const[q,w,r]of[[-96,-104,38],[-30,-140,44],[46,-138,40],[106,-96,30]]){el(x,a,q,w,r,r*.6);el(x,lt(a,.25),q-6,w-6,r*.6,r*.32)}
 if(v===1)for(let i=-3;i<=3;i++){x.save();x.translate(i*44,-128+Math.abs(i)*16);rr(x,'#f0e2c0',-6,-20,12,26,4);bl(x,i%2?'#c2554f':'#e0a04c',-24,-14,-14,-42,14,-42,24,-14,0,-18);x.restore()}
 if(v===2){for(const s of[-1,1])bl(x,a,s*60,-120,s*70,-170,s*130,-200,s*112,-140,s*108,-90);const q=mix(a,'#ffd766',.5+.5*sin(t*2));ln(x,q,6,-150,40,-120,52,-112,90,-84,104);ln(x,q,6,146,20,118,40,122,84,100,110)}
 if(v===4)for(let i=0;i<16;i++)star(x,mix(a,'#fff',.5+.5*sin(t*2+i)),sin(i*2.4)*136,-20+cos(i*1.7)*118,6+i%3*2,.42,4);
 for(const s of[-1,1])el(x,'rgba(255,110,120,.32)',s*92,34,24,15);
 const open=clamp((m-.35)*1.7);for(const s of[-1,1]){const ex=s*54;if(open<.12||m>=1){x.strokeStyle=INK;x.lineWidth=8;x.lineCap='round';x.beginPath();if(m>=1)x.arc(ex,12,20,PI+.3,-.3);else x.arc(ex,-8,20,.35,PI-.35);x.stroke()}else{el(x,'#fff',ex,-2,25,27*open);x.save();x.beginPath();x.ellipse(ex,-2,25,27*open,0,0,TAU);x.clip();el(x,INK,ex+(p.lx||0)*8,2,14);el(x,'#fff',ex-5,-4,5);x.restore();ln(x,dk(c,.3),5,ex-24,-26*open-4,ex+24,-26*open-4)}}
 x.strokeStyle=INK;x.lineWidth=7;x.lineCap='round';if(m>=1||j>.3){x.fillStyle='#7c2743';x.beginPath();x.moveTo(-34,46);x.quadraticCurveTo(0,38,34,46);x.quadraticCurveTo(26,92,0,92);x.quadraticCurveTo(-26,92,-34,46);x.fill();el(x,'#ff8f9c',0,82,16,8)}else{x.beginPath();x.moveTo(-22,52);x.quadraticCurveTo(-10,64,0,54);x.quadraticCurveTo(10,64,22,52);x.stroke()}
 x.restore()}
/* ---------- places, drawn once and kept ---------- */
const grad=(x,h,...c)=>{const g=x.createLinearGradient(0,0,0,h);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g};
const hill=(x,c,y,a,f,p,h)=>{x.fillStyle=c;x.beginPath();x.moveTo(-5,h);for(let i=-5;i<=405;i+=10)x.lineTo(i,y+sin(i*f+p)*a+sin(i*f*2.3+p*2)*a*.35);x.lineTo(405,h);x.fill()};
const cloudP=(x,c,X,Y,s)=>{x.fillStyle=c;x.beginPath();for(const[a,b,r]of[[-34,4,17],[-14,-8,23],[12,-5,21],[34,5,15],[0,8,22]]){x.moveTo(X+(a+r)*s,Y+b*s);x.arc(X+a*s,Y+b*s,r*s,0,TAU)}x.fill()};
const tree=(x,X,Y,s,c,t='#6b4a3a')=>{rr(x,t,X-6*s,Y-40*s,12*s,42*s,4);for(const[a,b,r]of[[0,-78,30],[-22,-58,24],[22,-58,24],[0,-52,28]])el(x,c,X+a*s,Y+b*s,r*s);el(x,lt(c,.18),X-10*s,Y-84*s,16*s,11*s,-.4)};
const shroom=(x,X,Y,s,c)=>{bl(x,'#efe0c8',X-9*s,Y,X-6*s,Y-44*s,X+6*s,Y-44*s,X+9*s,Y);bl(x,c,X-40*s,Y-40*s,X-34*s,Y-66*s,X-12*s,Y-82*s,X+12*s,Y-82*s,X+34*s,Y-66*s,X+40*s,Y-40*s,X,Y-46*s);for(const[a,b,r]of[[-18,-58,6],[6,-68,7],[24,-54,5]])el(x,rgba('#ffffff',.55),X+a*s,Y+b*s,r*s,r*.7*s)};
const tuft=(x,c,X,Y,s)=>{for(let i=-2;i<=2;i++)leaf(x,c,X+i*4*s,Y,(24-Math.abs(i)*4)*s,6*s,i*.25)};
const flower=(x,c,X,Y,s)=>{ln(x,'#4e8f55',2*s,X,Y,X,Y-14*s);for(let i=0;i<5;i++)el(x,c,X+cos(i*1.257)*4.5*s,Y-17*s+sin(i*1.257)*4.5*s,3.4*s);el(x,'#ffd766',X,Y-17*s,2.8*s)};
const TH=[{w:'#a8765a',w2:'#94634b',f:'#c99b6d',f2:'#b98859',t:'#6e4636'},{w:'#7fc0cc',w2:'#6bb0c0',f:'#f0dba6',f2:'#e3ca8e',t:'#3f8697'},{w:'#8d79b8',w2:'#7b67a8',f:'#8fbf8a',f2:'#7eb07b',t:'#56428a'},{w:'#c9705a',w2:'#b75f4c',f:'#8a5a58',f2:'#7b4d4d',t:'#7a3540'},{w:'#a9c9f0',w2:'#97bbe8',f:'#f3f6ff',f2:'#dfe8fb',t:'#6f94cc'},{w:'#3b3278',w2:'#322a69',f:'#6a5cae',f2:'#5c4f9f',t:'#231c50'}];
const SC={
 nook(x,h,r,th){SC.burrow(x,h,r,th,1)},
 burrow(x,h,r,th=0,nk=0){const T=TH[th],f=h*.43;x.fillStyle=grad(x,f,T.w2,T.w);x.fillRect(0,0,400,f+4);
  x.save();x.beginPath();x.rect(0,0,400,f);x.clip();
  if(th===0)for(let i=0;i<46;i++)el(x,rgba(T.t,.13),r()*400,r()*f,3+r()*7,2+r()*4);
  else if(th===1)for(let j=0;j<12;j++)for(let i=0;i<11;i++){x.strokeStyle=rgba('#ffffff',.2);x.lineWidth=2.5;x.beginPath();x.arc(i*40+(j%2)*20,j*24+20,20,.15,PI-.15);x.stroke()}
  else if(th===2)for(let j=0;j<8;j++)for(let i=0;i<8;i++)el(x,rgba('#ffffff',.13),i*56+(j%2)*28,j*46+20,8,7);
  else if(th===3)for(let j=0;j<16;j++)for(let i=0;i<8;i++){x.strokeStyle=rgba('#4a1f28',.2);x.lineWidth=2;x.strokeRect(i*60-(j%2)*30,j*24,60,24)}
  else if(th===4)for(let i=0;i<9;i++)cloudP(x,rgba('#ffffff',.35),r()*400,40+r()*(f-60),.5+r()*.4);
  else for(let i=0;i<60;i++)star(x,rgba('#ffe9a8',.3+r()*.6),r()*400,r()*f,1.5+r()*4,.4,4,r());
  x.restore();
  const wx=nk?52:300,wy=f*(nk?.74:.6);x.save();if(nk){x.translate(wx,wy);x.scale(.66,.66);x.translate(-wx,-wy)}el(x,T.t,wx,wy,50,50);x.save();x.beginPath();x.arc(wx,wy,41,0,TAU);x.clip();x.fillStyle=grad(x,f,'#ffd9a0','#9fd8e6','#ffe9c0');x.fillRect(wx-50,wy-50,100,100);hill(x,'#7dbb7a',wy+16,6,.05,1,wy+60);hill(x,'#5da36a',wy+27,5,.07,3,wy+60);x.restore();ln(x,T.t,6,wx,wy-42,wx,wy+42);ln(x,T.t,6,wx-42,wy,wx+42,wy);el(x,rgba('#ffffff',.25),wx-16,wy-18,12,6,-.7);x.restore();
  x.fillStyle=grad(x,h,T.f,T.f,T.f2);x.fillRect(0,f,400,h-f);for(let i=0;i<7;i++){const y=f+Math.pow(i/7,1.4)*(h-f);x.fillStyle=rgba(T.t,.09);x.fillRect(0,y,400,2.5)}
  x.fillStyle=T.t;x.fillRect(0,f-8,400,12);x.fillStyle=rgba('#ffffff',.18);x.fillRect(0,f-8,400,3);
  x.save();x.globalAlpha=.16;if(nk)pl(x,'#fff3c4',20,f+4,84,f+4,230,h*.82,110,h*.82);else pl(x,'#fff3c4',250,f+4,350,f+4,300,h*.82,120,h*.82);x.restore();
  if(!O)for(const s of[0,1]){const g=x.createLinearGradient(s?400:0,0,s?330:70,0);g.addColorStop(0,'rgba(30,12,40,.4)');g.addColorStop(1,'rgba(30,12,40,0)');x.fillStyle=g;x.fillRect(s?330:0,0,70,h)}
  if(th===0||th===2)for(let i=0;i<7;i++){const X=20+i*62;cv(x,T.t,7-i%3,X,-4,X+18,30+(i%3)*14,X+(i%2?-12:26),52+(i%3)*22)}},
 meadow(x,h,r,_,__,side){x.fillStyle=grad(x,h*.5,'#8fd6e8','#d8f0d6','#fff0c4');x.fillRect(0,0,400,h);if(!side){glowAt(x,'#fff6c8',320,h*.13,O?78:130,.9);el(x,'#fffbe0',320,h*.13,26)}cloudP(x,'rgba(255,255,255,.8)',90,h*.12,1);cloudP(x,'rgba(255,255,255,.6)',230,h*.2,.7);hill(x,'#a9d9a8',h*.3,14,.014,1,h);hill(x,'#8ac98a',h*.36,12,.02,3,h);for(const[X,s]of[[30,.9],[78,.6],[372,1]])tree(x,X,h*.4,s,'#5ea56e');hill(x,'#74bc6e',h*.41,6,.018,5,h);hill(x,'#66b064',h*.62,9,.013,0,h);for(let i=0;i<40;i++)tuft(x,i%2?'#559f59':'#82c878',r()*400,h*(.45+r()*.55),.5+r()*.5);for(let i=0;i<26;i++)flower(x,pick(['#fff','#ff9db5','#ffd766','#b9a2f0'],r),r()*400,h*(.46+r()*.52),.7+r()*.6)},
 cove(x,h,r,_,__,side){x.fillStyle=grad(x,h*.4,'#7cc7ee','#ffe3c0');x.fillRect(0,0,400,h);if(!side){glowAt(x,'#fff0c0',90,h*.18,O?88:120,.9);el(x,'#fff8dc',90,h*.18,24)}hill(x,'#5fa7a8',h*.25,16,.016,2,h);x.fillStyle=grad(x,h,'#5fd0dc','#48b4d4','#2f8fc4','#2f7fb8');x.fillRect(0,h*.28,400,h);for(let i=0;i<34;i++)cv(x,rgba('#ffffff',.22),2.5,...(a=>[a[0],a[1],a[0]+14,a[1]-6,a[0]+28,a[1]])([r()*380,h*(.3+r()*.68)]))},
 wood(x,h,r){x.fillStyle=grad(x,h,'#2f3a5c','#4a5a72','#5a7a6a','#39553f');x.fillRect(0,0,400,h);glowAt(x,'#ffd9a8',200,h*.3,230,.35);for(let i=0;i<7;i++){const X=i*66+r()*20;rr(x,rgba('#241c3c',.5),X,0,16+r()*14,h*.5,4)}for(const[X,s,c]of[[40,1.9,'#8a5a9c'],[360,2.2,'#5a7fae'],[130,1.1,'#a86a8e'],[290,1.2,'#7a6ab0']])shroom(x,X,h*.47,s,mix(c,'#3a4560',.35));hill(x,'#4b7253',h*.46,8,.02,1,h);hill(x,'#3f6448',h*.66,10,.015,4,h);for(let i=0;i<30;i++)tuft(x,i%2?'#355a40':'#5c8a60',r()*400,h*(.5+r()*.5),.6+r()*.5);for(let i=0;i<10;i++)shroom(x,r()*400,h*(.52+r()*.46),.16+r()*.14,pick(['#d98a4a','#c26fa8','#6fa8c2'],r));for(let i=0;i<30;i++)el(x,rgba('#fff2a8',.3+r()*.5),r()*400,r()*h*.7,1.4+r()*1.6)},
 ember(x,h,r){x.fillStyle=grad(x,h*.6,'#5a2f5e','#c4566a','#ffb070');x.fillRect(0,0,400,h);glowAt(x,'#ffe0a0',210,h*.34,200,.6);pl(x,'#7a3a52',-20,h*.5,90,h*.17,150,h*.3,200,h*.5);pl(x,'#8f4456',150,h*.5,290,h*.12,430,h*.5);pl(x,'#ffb45a',262,h*.185,290,h*.12,317,h*.18,302,h*.2,290,h*.175,276,h*.21);hill(x,'#6a3347',h*.44,8,.02,1,h);x.fillStyle=grad(x,h,'#6a3347','#532a45','#43233f');x.fillRect(0,h*.5,400,h);for(const[X,Y,w]of[[70,.56,60],[330,.62,70],[190,.74,90]]){el(x,'#3a1d36',X,h*Y+4,w+8,w*.3+5);el(x,'#58c2c4',X,h*Y,w,w*.3);el(x,rgba('#ffffff',.35),X-w*.25,h*Y-w*.07,w*.45,w*.09)}for(let i=0;i<26;i++)el(x,mix('#532a45','#a8606a',r()*.6),r()*400,h*(.5+r()*.5),4+r()*9,3+r()*5)},
 cloud(x,h,r){x.fillStyle=grad(x,h,'#4f86d6','#8fc0f2','#d6ebff','#fff0e0');x.fillRect(0,0,400,h);glowAt(x,'#ffffff',O?200:300,h*.2,190,.7);for(let i=0;i<9;i++)cloudP(x,rgba('#ffffff',.22+i*.03),r()*400,h*(.08+i*.1),.7+r()*.9);x.strokeStyle='rgba(255,255,255,.35)';for(const[c,q]of[['#ff9f9f',0],['#ffe08a',9],['#a4e6b4',18],['#9ec8ff',27]]){x.strokeStyle=rgba(c,.4);x.lineWidth=9;x.beginPath();x.arc(60,h*.62,230-q,-PI*.75,-.1);x.stroke()}},
 star(x,h,r){x.fillStyle=grad(x,h,'#120d33','#2a1f63','#5a3f8f','#b86f9c');x.fillRect(0,0,400,h);for(let i=0;i<5;i++){x.save();x.translate(200,h*.36);x.rotate(-.5);glowAt(x,'#8f7bff',(i-2)*90,0,90,.22);x.restore()}for(let i=0;i<150;i++)el(x,rgba('#ffffff',.25+r()*.7),r()*400,r()*h*.86,.5+r()*1.5);pl(x,'#3b2a68',-10,h,40,h*.8,95,h*.88,170,h*.76,240,h*.9,320,h*.79,410,h*.9,410,h);pl(x,'#2a1d52',-10,h,70,h*.88,160,h*.93,270,h*.87,410,h*.95,410,h)},
 hatch(x,h,r,_,__,side){x.fillStyle=grad(x,h,'#2b1f52','#5a3a72','#a0604f');x.fillRect(0,0,400,h);if(!side)glowAt(x,'#ffcf8a',200,h*.5,O?198:260,.55);x.fillStyle='rgba(30,18,58,.5)';if(!O)for(const k of[0,14]){x.beginPath();x.rect(0,0,400,h);x.ellipse(200,h*.5,236+k,h*.57+k,0,0,TAU);x.fill('evenodd')}for(let i=0;i<26;i++)el(x,rgba('#ffe9a8',.25+r()*.5),r()*400,r()*h,1.2+r()*1.8);if(O){x.fillStyle='#4a2c40';x.fillRect(0,h*.6,400,h)}else el(x,'#4a2c40',200,h*.66,250,70);if(!side)el(x,'#5f3a4a',200,h*.655,190,46)}};
const scache={};function scene(id,h,k,th=0){const q=id+th+'|'+(h|0)+'|'+k.toFixed(2)+(O?'w':'');let c=scache[id];if(c&&c.q===q)return c.c;const e=document.createElement('canvas');e.width=Math.round(400*k);e.height=Math.ceil(h*k);const x=e.getContext('2d');x.scale(e.width/400,k);SC[id.replace('+','')](x,h,rng(id.replace('+','').length*77+id.charCodeAt(0)),th,0,id.includes('+'));scache[id]={q,c:e};return e}
/* In a wide window the place carries on at both sides, mirrored so it meets. The sun is left out there. */
function back(x,id,th=0){const n=Math.ceil((O+20)/400);if(O){const e=scene(id+'+',vh,K,th);for(let i=-n;i<=n;i++){if(!i)continue;x.save();x.translate(i*400,0);if(i%2){x.translate(400,0);x.scale(-1,1)}x.drawImage(e,-.4,0,400.8,vh);x.restore()}}x.drawImage(scene(id,vh,K,th),0,0,400,vh)}
/* ---------- furniture. Origin is the middle of the base. ---------- */
const FURN=[
 (x,t)=>{el(x,'#3f7a48',0,-6,46,17);for(let i=0;i<9;i++)leaf(x,i%2?'#6fb35c':'#8dcb70',(i-4)*9,-4,26,12,(i-4)*.32,'#4f9150');el(x,'#a8dc86',0,-7,34,10)},
 (x,t)=>{el(x,'#5c9a56',0,0,78,24);el(x,'#7dbb6c',0,-1,70,20);el(x,'#96cf80',0,-1,50,13);for(let i=0;i<10;i++)el(x,'#fff',cos(i*.628)*62,-1+sin(i*.628)*17,2.4)},
 (x,t)=>{for(let i=-3;i<=3;i++)leaf(x,i%2?'#57a35f':'#75bf70',0,-26,54-Math.abs(i)*5,13,i*.36+sin(t*1.2+i)*.03,'#3f8650');bl(x,'#c9764f',-20,-28,20,-28,15,0,-15,0);rr(x,'#e08e63',-23,-32,46,10,4)},
 (x,t)=>{rr(x,'#f1e0c4',-8,-26,16,28,6);bl(x,'#d98f3a',-32,-22,-26,-40,-8,-48,8,-48,26,-40,32,-22,0,-27);for(const[a,b]of[[-14,-34],[4,-40],[17,-31]])el(x,'#fff0c4',a,b,4,3)},
 (x,t)=>{cv(x,'#fff2dc',3,-120,-12,0,36,120,-12);for(let i=0;i<9;i++){const u=i/8*2-1,X=u*112,Y=-12+(1-u*u)*25;x.save();x.translate(X,Y);x.rotate(sin(t*1.6+i)*.1);pl(x,['#f0707e','#ffd05c','#5fc7b0','#7fa8f0'][i%4],-10,0,10,0,0,22);x.restore()}},
 (x,t)=>{el(x,'#8a5a3c',0,-6,48,19);el(x,'#a87350',0,-11,48,18);el(x,'#6fd0e6',0,-12,40,13);el(x,'rgba(255,255,255,.6)',-12+sin(t)*3,-14,14,3.4)},
 (x,t)=>{rr(x,'#c25a4a',-34,-22,68,24,8);for(let i=0;i<6;i++)ln(x,'#ffd766',2.4,-30+i*12,-20,-24+i*12,-2);el(x,'#fff0d8',0,-22,34,10);el(x,'#ffe0b0',0,-22,24,6)},
 (x,t)=>{glowAt(x,'#ffcf6a',0,-32,56,.4+sin(t*3)*.05);rr(x,'#6b4650',-17,-6,34,7,3);rr(x,'#ffd98a',-13,-42,26,37,6);bl(x,'#ff9b3c',-5,-12,-6,-22,sin(t*6)*2,-34,6,-22,5,-12);rr(x,'#6b4650',-17,-48,34,8,3);x.strokeStyle='#6b4650';x.lineWidth=3;x.beginPath();x.arc(0,-50,9,PI,0);x.stroke()},
 (x,t)=>{el(x,'#8a5a3c',0,0,32,32);el(x,'#fbe9c8',0,0,25,25);x.save();x.beginPath();x.arc(0,0,25,0,TAU);x.clip();hill(x,'#8fc98a',8,3,.09,0,30);el(x,'#ff9b6a',8,-6,7);bl(x,'#6aa3d8',-22,12,-8,-12,6,12);x.restore()},
 (x,t)=>{bl(x,'#8a5f43',-30,-20,30,-20,34,2,-34,2);el(x,'#e8c795',0,-20,30,10);x.strokeStyle='#c9a26c';x.lineWidth=2;x.beginPath();x.ellipse(0,-20,18,6,0,0,TAU);x.stroke();food(x,5,-8,-32,.72);food(x,0,14,-30,.6)},
 (x,t)=>{rr(x,'#8a5a3c',-40,-58,6,60,3);rr(x,'#8a5a3c',34,-58,6,60,3);rr(x,'#a87350',-42,-62,84,8,4);for(let i=0;i<5;i++){x.save();x.translate(-26+i*13,-54);x.rotate(sin(t*2+i)*.07);rr(x,['#f0707e','#ffb04c','#ffe06a','#6fcf97','#6fb3f0'][i],-4,0,8,38-i*5,4);x.restore()}},
 (x,t)=>{const a=sin(t*1.8)*.16;pl(x,'#8a5a3c',-46,2,-40,2,-4,-104,-10,-104);pl(x,'#8a5a3c',46,2,40,2,4,-104,10,-104);rr(x,'#a87350',-16,-108,32,8,4);x.save();x.translate(0,-102);x.rotate(a);ln(x,'#f0dcb4',3,-18,0,-20,78);ln(x,'#f0dcb4',3,18,0,20,78);rr(x,'#c98a52',-28,76,56,10,5);x.restore()},
 (x,t)=>{rr(x,'#8a5a3c',-40,-80,80,82,8);rr(x,'#5f3a2c',-34,-74,68,32,4);rr(x,'#5f3a2c',-34,-38,68,34,4);const q=['#f0707e','#ffd05c','#5fc7b0','#7fa8f0','#c58ae0','#ff9b5c'];for(let j=0;j<2;j++)for(let i=0;i<6;i++){const h=22+((i*7+j*5)%4)*2.4;rr(x,q[(i+j*2)%6],-31+i*10.6,(j?-5:-43)-h,9,h,2)}},
 (x,t)=>{glowAt(x,'#ff9b3c',0,-26,74,.42+sin(t*5)*.05);for(let i=0;i<9;i++){const a=PI+i*PI/8;el(x,i%2?'#a8a0b0':'#8d8598',cos(a)*36,-8+sin(a)*46,13,11)}rr(x,'#3a2230',-27,-38,54,40,16);const w=sin(t*8)*3;bl(x,'#ff7a2e',-18,0,-14,-20,w,-40,14,-20,18,0);bl(x,'#ffd05c',-9,0,-7,-12,w*.6,-24,8,-12,9,0);rr(x,'#6b4436',-22,-5,44,7,3)},
 (x,t)=>{ln(x,'#fff2dc',2,0,-46,0,-24);rr(x,'#c98a52',-38,-26,76,5,2);for(let i=-2;i<=2;i++){const l=16+Math.abs(i*7)%11;ln(x,'#fff2dc',1.6,i*18,-22,i*18+sin(t+i)*2,l-6);star(x,['#ffd766','#ff9db5','#fff6c8','#9fd8ff','#ffd766'][i+2],i*18+sin(t+i)*2,l,9,.5)}},
 (x,t)=>{rr(x,'#8a5a3c',-24,-8,48,10,4);rr(x,'rgba(160,225,240,.75)',-22,-66,44,60,14);for(let i=0;i<5;i++)el(x,'rgba(255,255,255,.7)',-10+i*5+sin(t*2+i)*2,-12-((t*14+i*11)%46),2.4+i%2);food(x,6,sin(t)*8,-36,.55,0);rr(x,'#c98a52',-15,-73,30,9,4)},
 (x,t)=>{rr(x,'#8a5a3c',22,-84,8,86,3);rr(x,'#8a5a3c',42,-84,8,86,3);for(let i=0;i<4;i++)rr(x,'#a87350',22,-22-i*18,28,5,2);x.strokeStyle='#e8a23c';x.lineWidth=22;x.lineCap='round';x.beginPath();x.moveTo(34,-86);x.bezierCurveTo(-10,-84,20,-28,-46,-8);x.stroke();x.strokeStyle='#ffc766';x.lineWidth=12;x.stroke()},
 (x,t)=>{for(let i=0;i<12;i++){const a=i/12*TAU+t*.05;pl(x,i%2?'#ffb04c':'#ffd766',cos(a-.16)*26,sin(a-.16)*26,cos(a)*42,sin(a)*42,cos(a+.16)*26,sin(a+.16)*26)}el(x,'#fff6df',0,0,28);el(x,'#ffe3a8',0,0,28,0);ln(x,INK,3,0,0,cos(t*.1)*17,sin(t*.1)*17);ln(x,INK,3.6,0,0,0,-12);el(x,INK,0,0,3)},
 (x,t)=>{for(const[a,b,r]of[[-42,-18,18],[42,-18,18],[-22,-34,21],[4,-40,23],[26,-32,20],[0,-12,30],[-26,-10,20],[26,-10,20]])el(x,'#eef4ff',a,b,r);el(x,'#d3e0f8',0,-8,40,10)},
 (x,t)=>{for(const[a,h,r,c]of[[-22,34,-.35,'#ff9db5'],[20,40,.3,'#8fd3ff'],[0,60,0,'#c7a2ff'],[-9,26,-.15,'#a8f0dc'],[11,24,.2,'#ffe08a']]){x.save();x.translate(a,0);x.rotate(r);pl(x,c,-9,0,-9,-h*.65,0,-h,9,-h*.65,9,0);pl(x,lt(c,.5),-9,0,-9,-h*.65,0,-h,-1,0);x.restore()}glowAt(x,'#d8c2ff',0,-26,46,.25)},
 (x,t)=>{ln(x,'#6b4650',5,0,-34,-20,0);ln(x,'#6b4650',5,0,-34,20,0);ln(x,'#6b4650',5,0,-34,2,0);x.save();x.translate(0,-40);x.rotate(-.55+sin(t*.6)*.06);rr(x,'#c98a3c',-32,-9,54,18,5);rr(x,'#ffd05c',16,-12,22,24,5);rr(x,'#8a5a3c',-38,-6,8,12,3);x.restore()},
 (x,t)=>{glowAt(x,'#fff0b0',0,-56,70,.42);rr(x,'#5a4a78',-3,-34,6,36,2);el(x,'#5a4a78',0,0,18,5);x.save();x.translate(0,-56);x.rotate(-.4);x.fillStyle='#fff2b0';x.beginPath();x.arc(0,0,24,.7,TAU-.7);x.quadraticCurveTo(-8,0,cos(.7)*24,sin(.7)*24);x.fill();x.restore()},
 (x,t)=>{el(x,'#9aa8c0',0,-6,52,18);el(x,'#b8c4d8',0,-11,52,17);el(x,'#7fd4ec',0,-12,44,12);rr(x,'#b8c4d8',-7,-46,14,36,5);el(x,'#b8c4d8',0,-46,24,8);el(x,'#7fd4ec',0,-47,18,5);for(let i=0;i<6;i++){const q=(t*.9+i/6)%1,s=i%2?1:-1;el(x,'rgba(220,248,255,.9)',s*q*34,-58-sin(q*PI)*22+q*44,3)}},
 (x,t)=>{glowAt(x,'#ffd766',0,-34,54,.4);rr(x,'#6b4650',-22,-8,44,10,4);el(x,'#ffc53d',0,-28,20,21);bl(x,'#e09a2a',-24,-34,-18,-54,18,-54,24,-34);ln(x,'#e09a2a',6,0,-52,3,-61);el(x,'#fff0b8',-7,-26,4,8)}];
/* small pictures for buttons, about 40 across */
const ICON={
 wash(x){el(x,'#7fd4ec',-6,4,13);el(x,'#b8ecf8',10,-7,9);el(x,'#fff',-10,0,3.6);el(x,'#fff',7,-10,2.6);el(x,'#7fd4ec',12,10,5)},feed(x){food(x,0,0,0,1)},
 rock(x){x.fillStyle='#ffe08a';x.beginPath();x.arc(-2,0,16,.7,TAU-.7);x.quadraticCurveTo(-8,0,-2+cos(.7)*16,sin(.7)*16);x.fill();star(x,'#fff',12,-8,5,.4,4);star(x,'#fff',15,6,3.4,.4,4)},
 toss(x){el(x,'#f0707e',0,0,15);cv(x,'#fff',4,-13,-7,0,3,13,-7);el(x,'#fff',0,8,3)},hide(x){for(const[a,b,r]of[[-10,4,11],[10,4,11],[0,-5,13]])el(x,'#5fae62',a,b,r);for(const s of[-1,1]){el(x,'#fff',s*5,0,4.4);el(x,INK,s*5+1,0,2.4)}},
 surf(x){bl(x,'#3f9fd0',-19,14,-17,-6,0,-18,16,-11,14,-2,6,-3,8,8,19,14);bl(x,'#fff',-6,-10,2,-17,15,-11,13,-3,4,-9)},echo(x){shroom(x,0,17,.42,'#c26fa8');},
 spring(x){for(let i=-1;i<=1;i++){x.strokeStyle='#ff9b5c';x.lineWidth=4.5;x.lineCap='round';x.beginPath();x.moveTo(i*11,15);x.bezierCurveTo(i*11-9,5,i*11+9,-4,i*11,-15);x.stroke()}},bounce(x){cloudP(x,'#cfe4ff',0,6,.44);ln(x,'#5a86d6',4,0,-3,0,-17);ln(x,'#5a86d6',4,-6,-11,0,-17,6,-11)},
 trace(x){ln(x,'#b9a2f0',3,-14,8,-3,-10,8,3,15,-9);for(const[a,b]of[[-14,8],[-3,-10],[8,3],[15,-9]])star(x,'#ffc94d',a,b,6.5,.45)},giant(x){bl(x,'#8fa6b2',-18,15,-15,-12,15,-12,18,15);ln(x,INK,3,-9,-1,-4,-1);ln(x,INK,3,4,-1,9,-1)},
 pip(x){el(x,'#d98f1e',0,1.5,14);el(x,'#ffc94d',0,-.5,14);el(x,'#ffe08a',0,-.5,10);leaf(x,'#d98f1e',0,8,16,7,.35)},
 egg(x){drawEgg(x,0,0,16,.38,{noShadow:1})},crew(x){drawC(x,{s:0,st:2},0,17,.44,{noShadow:1})},map(x){bl(x,'#8fc98a',-18,-10,-6,-15,6,-10,18,-15,18,11,6,15,-6,10,-18,15);ln(x,'#fff6df',3,-11,6,-3,0,3,5,11,-6);el(x,'#e0405e',11,-8,4)},
 home(x){bl(x,'#a87350',-18,16,-16,-8,0,-19,16,-8,18,16);rr(x,'#5f3a2c',-7,-2,14,18,7);el(x,'#ffd766',3,8,1.6)},board(x){rr(x,'#c98a52',-17,-15,34,30,5);rr(x,'#fff6df',-12,-10,11,12,2);rr(x,'#ffe08a',2,-8,10,11,2);rr(x,'#bfe8f5',-6,4,12,8,2)},
 snd(x){pl(x,'#fff6df',-12,-5,-5,-5,3,-12,3,12,-5,5,-12,5);cv(x,'#fff6df',3,7,-6,12,0,7,6)},mute(x){pl(x,'#fff6df',-12,-5,-5,-5,3,-12,3,12,-5,5,-12,5);ln(x,'#fff6df',3,8,-5,15,5);ln(x,'#fff6df',3,15,-5,8,5)},menu(x){for(const y of[-7,0,7])ln(x,'#fff6df',3.4,-10,y,10,y)},
 heart(x){bl(x,'#f0506e',0,12,-14,-1,-9,-12,0,-6,9,-12,14,-1)},star(x){star(x,'#ffc23a',0,1,15,.5)},ribbon(x){bl(x,'#e0405e',-9,2,-12,17,-4,12,0,4,4,12,12,17,9,2);el(x,'#ffc94d',0,-3,12);el(x,'#fff0c4',0,-3,7)},back(x){ln(x,'#fff6df',4,5,-9,-5,0,5,9)}};
function icon(id,s=40){const c=document.createElement('canvas');c.width=c.height=s*2;c.style.width=c.style.height=s+'px';const x=c.getContext('2d');x.translate(s,s);x.scale(s/20,s/20);x.scale(.96,.96);ICON[id](x);c.setAttribute('aria-hidden','true');return c}
/* ---------- how each mini-game looks. x is already moved to the 400 x 560 field. ---------- */
const bsOf=o=>[.62,.76,.9,1.04][o.t?3:o.st];
const asO=c=>({s:c.s,st:stageOf(c),t:c.t,m:c.m});
const FIT={round:[1,1,0],pear:[.86,1.05,4],loaf:[1.08,.72,16],drop:[.82,.95,12],tall:[.68,1.08,0],puff:[1,.9,6],star:[.8,.85,2],long:[1,.72,14],kite:[.68,.86,0],square:[.88,.95,2]};
function fitSpots(g,o){const f=FIT[SPEC[o.s].b];if(g.id==='wash')for(const k of g.it){k.x*=f[0]*(k.y<-20&&/pear|drop|kite|tall/.test(SPEC[o.s].b)?.72:1);k.y=k.y*f[1]+f[2]}}
const ring=(x,c,w,X,Y,r)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(X,Y,Math.max(0,r),0,TAU);x.stroke()};
const bubble=(x,X,Y,w,h,tx,ty)=>{x.fillStyle='#fffaf0';x.beginPath();x.roundRect(X-w/2,Y-h/2,w,h,h/2.2);x.fill();const a=Math.atan2(ty-Y,tx-X);el(x,'#fffaf0',X+cos(a)*(h/2+8),Y+sin(a)*(h/2+6),7);el(x,'#fffaf0',X+cos(a)*(h/2+22),Y+sin(a)*(h/2+16),4)};
const dots=(x,n,Y,f,X0=200,gap=22)=>{rr(x,'rgba(43,29,61,.6)',X0-(n-1)*gap/2-15,Y-14,(n-1)*gap+30,28,14);for(let i=0;i<n;i++)el(x,f(i)?'#ffc94d':'rgba(255,255,255,.5)',X0+(i-(n-1)/2)*gap,Y,f(i)?7.5:6)};
const snail=(x,X,Y,t)=>{el(x,'#ffe0a8',X+2,Y+7,17,6);cv(x,'#ffe0a8',3,X+15,Y+4,X+20,Y-2,X+19,Y-9);el(x,INK,X+19,Y-10,2.2);el(x,'#e8705a',X-3,Y-2,12);el(x,'#ffb08a',X-3,Y-2,7);el(x,'#e8705a',X-3,Y-2,3)};
/* solid ground under a keeper, so nothing behind it peeps out */
const ground=(x,v,Y)=>{const c=['#66b064','#f0dba6','#3f6448','#532a45','#ffffff','#2f2159'][v];if(v===4)for(const[a,b,r]of[[-190,8,44],[-120,-8,50],[-40,0,54],[40,0,54],[120,-8,50],[190,8,44]])el(x,c,200+a,Y+b+12,r),x.fillRect(-20-O,Y+20,440+2*O,vh);else el(x,c,200,Y+14,262,52);el(x,'rgba(30,15,50,.2)',200,Y+16,186,22)};
const GD={
 wash(x,g,o,t,P){const z=2.2/bsOf(o),bx=200+g.ox;el(x,'rgba(60,30,40,.25)',200,470,170,26);el(x,'#8a5a3c',200,408,158,34);el(x,'#7fd4ec',200,406,146,28);
  drawC(x,o,bx,300+110,z,{t,f:P.f||(g.v===2&&g.sn.cd>.6?'blep':inp.d?'joy':'idle'),lx:(inp.x-200)/120,ly:(inp.y-300)/120,sq:P.sq,arm:P.arm,noShadow:1});
  for(const k of g.it)if(k.hp>0){const X=bx+k.x,Y=300+k.y;if(g.v===1){const q=k.pull&&g.held===g.it.indexOf(k)?1:0,XX=q?lerp(X,k.px,.7):X,YY=q?lerp(Y,k.py,.7):Y;if(q)ln(x,'#8a6b4a',3,X,Y,XX,YY);el(x,'#ffedd2',XX,YY,16);for(let i=0;i<9;i++)ln(x,'#ffedd2',6.5,XX,YY,XX+cos(i*.7+k.s)*19,YY+sin(i*.7+k.s)*19);for(let i=0;i<9;i++)ln(x,'#5e4430',3.4,XX,YY,XX+cos(i*.7+k.s)*19,YY+sin(i*.7+k.s)*19);el(x,'#a57f52',XX,YY,12);el(x,'#c49a68',XX-3,YY-3,5)}
    else{const a=.62+.38*k.hp,m=.62+.38*k.hp;x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(k.s*6);x.scale(m,m);x.save();x.scale(1.12,1.12);bl(x,'#f3dcc0',-24,-4,-14,-18,6,-14,22,-16,24,6,10,18,-8,14,-20,16);x.restore();bl(x,'#463650',-24,-4,-14,-18,6,-14,22,-16,24,6,10,18,-8,14,-20,16);el(x,'#75607c',-5,-4,9,6);x.restore()}}
  if(g.v===2)snail(x,bx+g.sn.x,300+g.sn.y,t);
  x.save();x.fillStyle='#a87350';x.beginPath();x.moveTo(38,406);x.lineTo(362,406);x.lineTo(348,478);x.quadraticCurveTo(343,502,318,502);x.lineTo(82,502);x.quadraticCurveTo(57,502,52,478);x.closePath();x.fill();x.clip();for(let i=0;i<9;i++)ln(x,'rgba(60,30,40,.22)',3,58+i*35.5,410,68+i*33,506);x.restore();rr(x,'#d9a45c',38,428,324,12,5);rr(x,'#d9a45c',48,472,304,11,5);for(let i=0;i<13;i++)el(x,i%3?'#fff':'#dff4fb',50+i*25,408+sin(t*2+i)*3,17+(i*7)%9);
  if(inp.d&&g.v!==1){x.save();x.translate(inp.x,inp.y);x.rotate(sin(t*14)*.12);const r=30+g.ez*4;bl(x,'#ffc94d',-r,-r*.5,0,-r*.72,r,-r*.5,r,r*.5,0,r*.72,-r,r*.5);for(const[a,b]of[[-12,-6],[8,-9],[2,8],[16,5],[-16,8]])el(x,'#e5a52c',a,b,3.6);x.restore()}},
 feed(x,g,o,t,P){if(g.v===2){for(const f of g.fall)food(x,f.f,f.x,f.y,1.35,sin(t*3+f.w)*.4);bubble(x,330,86,92,76,g.bx,300);food(x,g.want,330,86,1.35);const z=1.15/bsOf(o);drawC(x,o,g.bx,556,z,{t,f:P.f||'idle',lx:0,ly:-1,sq:P.sq,arm:1,wk:g.bx*.09});bl(x,'#c98a52',g.bx-48,430,g.bx+48,430,g.bx+30,462,g.bx-30,462);el(x,'#8a5a3c',g.bx,432,45,8);return}
  const z=1.9/bsOf(o);drawC(x,o,200,404,z,{t,f:P.f||(g.held>=0?'wow':'idle'),lx:g.held>=0?(inp.x-200)/150:.3,ly:g.held>=0?.7:-.4,sq:P.sq,arm:P.arm});
  rr(x,'#7a4b34',-10-O,466,420+2*O,110,10);rr(x,'#a87350',-10-O,440,420+2*O,84,14);rr(x,'#c08a60',-10-O,440,420+2*O,10,5);
  if(g.v===0){bubble(x,322,128,104,90,230,230);food(x,g.want,322,128,1.7,sin(t*3)*.06);dots(x,g.n,34,i=>i<g.hits,160,Math.min(18,236/g.n))}
  else{const n=g.seq.length,w=Math.max(150,n*56+30);bubble(x,200,104,w,78,200,240);for(let i=0;i<n;i++){const X=200+(i-(n-1)/2)*56;if(g.show>0){const on=(n*.62+.3-g.show)>i*.62;if(on)food(x,g.seq[i],X,104,1.3)}else if(i<g.k)food(x,g.seq[i],X,104,1.3);else{el(x,i===g.k?'#ffc94d':'#e6dccb',X,104,17);x.fillStyle=INK;x.font=FN(20);x.textAlign='center';x.fillText('?',X,111)}}}
  g.tray.forEach((f,k)=>{const p=RULES.feed.pos(g,k),z1=g.lock>0?.4:1,h=g.held===k&&inp.d;el(x,'#f6e6cc',p.x,p.y+12,33,14);if(!h){x.save();x.globalAlpha=g.v===1&&g.show>0?.35:z1;food(x,f,p.x,p.y-6,1.55);x.restore()}});if(g.held>=0&&inp.d)food(x,g.tray[g.held],inp.x,inp.y-24,1.9)},
 rock(x,g,o,t,P){x.fillStyle='rgba(30,18,70,.52)';x.fillRect(-20-O,-oy,440+2*O,vh);for(let i=0;i<14;i++)star(x,rgba('#ffe9a8',.4+.4*sin(t*1.5+i)),(i*83)%400,(i*47)%200-40,3+i%3,.42,4);
  if(g.v===2){const z=1.35/bsOf(o);el(x,'#6fb35c',200,536,120,26);el(x,'#8dcb70',200,530,96,17);drawC(x,o,200,534,z,{t,f:'sleep',sq:P.sq,noShadow:1});for(const n of g.note){const d=n.t-g.t;if(n.s||d>1.15)continue;const a=clamp((1.15-d)*4);x.save();x.globalAlpha=a;el(x,'#ffd766',n.x,n.y,25);el(x,'#fff2b8',n.x,n.y,18);ln(x,INK,4,n.x+4,n.y+7,n.x+4,n.y-10,n.x+11,n.y-6);el(x,INK,n.x-.5,n.y+7,5,4);ring(x,Math.abs(d)<.12?'#8dff9a':'#fff',4,n.x,n.y,27+Math.max(0,d)*62);x.restore()}return}
  const b=g.b,w=g.wd,py=90,R=232;for(const s of[-1,1]){x.strokeStyle=g.inb?'rgba(141,255,154,.85)':'rgba(110,220,140,.55)';x.lineWidth=20;x.lineCap='butt';x.beginPath();x.arc(200,py,R+44,PI/2-s*(b-w)-(s>0?2*w:0),PI/2-s*(b-w)+(s<0?2*w:0));x.stroke();x.strokeStyle='rgba(255,140,120,.35)';x.beginPath();x.arc(200,py,R+44,...(s>0?[PI/2-b-w-.3,PI/2-b-w]:[PI/2+b+w,PI/2+b+w+.3]));x.stroke()}
  x.save();x.translate(200,py);el(x,'#6b4a3a',0,0,14);x.rotate(-g.a);ln(x,'#e8d3a8',4,0,0,-62,168);ln(x,'#e8d3a8',4,0,0,62,168);x.save();x.translate(0,216);drawC(x,o,0,18,1.22/bsOf(o),{t,f:P.f||(g.m>.35?'sleep':'idle'),noShadow:1,sq:P.sq,ly:.4});x.restore();bl(x,'#7dbb6c',-88,168,-56,190,56,190,88,168,72,238,0,258,-72,238);bl(x,'#96cf80',-74,186,-46,200,46,200,74,186,58,224,0,236,-58,224);el(x,'#8dff9a',0,R+44,g.inb?9:6);x.restore();
  rr(x,'rgba(255,255,255,.2)',100,38,200,14,7);rr(x,'#ffe08a',100,38,Math.max(14,200*g.m),14,7);x.fillStyle='#fff';x.font=FN(14);x.textAlign='center';x.fillText('Sleepy',200,30);
  for(const m of g.moth){const f=Math.abs(sin(t*16));x.save();x.translate(m.x,m.y);for(const s of[-1,1]){el(x,'#ffb8d9',s*11*(.4+f*.6),-3,11*(.4+f*.6),13,s*.4);el(x,'#fff0f7',s*11*(.4+f*.6),-4,4,5)}el(x,'#8a5a7c',0,0,4.6,11);ring(x,'rgba(255,255,255,.55)',2.5,0,0,30+sin(t*6)*3);x.restore()}},
 toss(x,g,o,t,P){const tx=RULES.toss.tx(g,g.t),ty=g.ty,z=.95/bsOf(o),f=g.fly;const jump=f&&f.t>.42&&f.t<.95?sin((f.t-.42)/.53*PI)*34:0;
  if(g.v===1){const s=Math.sign(g.wind),n=Math.abs(g.wind);for(let i=0;i<7;i++){const X=((t*n*3.2*s+i*77)%440+440)%440-20,Y=130+i*46;leaf(x,rgba('#ffffff',.75),X,Y+sin(t*3+i)*8,16,7,s*1.4)}rr(x,'rgba(43,29,61,.75)',150,8,100,34,17);const L=16+n*.28;ln(x,'#fff',5,200-s*L,25,200+s*L,25,200+s*(L-10),17);ln(x,'#fff',5,200+s*L,25,200+s*(L-10),33)}
  drawC(x,o,tx,ty+122,z,{t,f:P.f||(f?'wow':'idle'),lx:0,ly:.9,arm:1,hop:jump,sq:P.sq,wk:tx*.15});
  const hoop=(X,Y,R,c,c2)=>{el(x,rgba(c2,.28),X,Y,R);ring(x,c,8,X,Y,R);for(let i=0;i<8;i++){const a=i/8*TAU+t*.6;el(x,'#fff',X+cos(a)*R,Y+sin(a)*R,4.4)}};const u=jump*.6;
  if(g.v===2){hoop(tx,ty-u,34+g.ez*4,'#ff8fae','#ffffff');hoop(tx+g.goldx,ty-34,25+g.ez*3,'#ffc94d','#fff0b0')}else{hoop(tx,ty-u,54+g.ez*4,'#ff8fae','#ffffff');ring(x,'#ffd766',5,tx,ty-u,27+g.ez*4);el(x,'rgba(255,215,102,.35)',tx,ty-u,27)}
  const ball=(X,Y,r)=>{el(x,'#e0405e',X,Y,r);cv(x,'#fff',r*.28,X-r*.86,Y-r*.4,X,Y+r*.2,X+r*.86,Y-r*.4);el(x,'rgba(255,255,255,.5)',X-r*.35,Y-r*.4,r*.24)};
  if(f){const q=Math.min(1,f.t/.6),X=lerp(200,f.x,q),Y=lerp(470,f.y,q)-sin(q*PI)*70;el(x,'rgba(20,40,20,.2)',X,lerp(480,f.y+20,q),15*(1-q*.4),5);if(f.t<.95)ball(X,Y+(f.t>.6?(f.t-.6)*40:0),24-q*9)}
  else{const p=g.pull,px=p?p.x:0,py=p?p.y:0;if(p&&Math.hypot(px,py)>20&&py<0){const far=g.L===0?1:.62;if(g.L===0)ring(x,'rgba(255,255,255,.75)',3,clamp(200+px*2.9,10,390),clamp(470+py*2.9,50,440),15);for(let i=1;i<=9;i++){const q=i/9*far,l={x:200+px*2.9+(g.v===1?0:0),y:470+py*2.9};el(x,rgba('#ffffff',.95-q/far*.6),lerp(200,l.x,q),lerp(470,l.y,q)-sin(q*PI)*70,6-q/far*2.2)}}bl(x,'#8a5a3c',150,510,250,510,240,545,160,545);ln(x,'#7a4b34',12,160,515,158,474);ln(x,'#7a4b34',12,240,515,242,474);const bx=200-px*.42,by=470-py*.42;cv(x,'#ffe2b8',6,158,472,(158+bx)/2,by+8,bx,by+14);cv(x,'#ffe2b8',6,242,472,(242+bx)/2,by+8,bx,by+14);ball(bx,by,24)}
  for(let i=0;i<g.n;i++){const v=g.sc[i];el(x,'rgba(43,29,61,.6)',26+i*28,546,12);if(v==null)el(x,'rgba(255,255,255,.35)',26+i*28,546,4);else if(v>.6)star(x,v===1?'#ffc94d':'#fff',26+i*28,546,10,.5);else ball(26+i*28,546,6.5)}},
 hide(x,g,o,t,P){const bush=(X,Y,s,c,j=0)=>{x.save();x.translate(X,Y);x.rotate(j);x.scale(s,s);el(x,'rgba(20,50,30,.25)',0,44,50,9);for(const[a,b,r]of[[-28,18,24],[28,18,24],[-16,-6,26],[18,-8,25],[0,18,32]])el(x,c,a,b,r);el(x,lt(c,.2),-14,-16,14,9,-.4);for(const[a,b]of[[-24,10],[14,2],[26,24],[-4,26]])el(x,'#ff9db5',a,b,4);x.restore()};
  if(g.v===0){const s=g.k>4?.78:g.k>3?.92:1.1,z=.86*s/bsOf(o);g.sl.forEach((sl,k)=>{let X=RULES.hide.bx(g,sl),Y=330,sc=s;if(g.sw&&(g.sw.a===sl||g.sw.b===sl)){const a=g.sw.a===sl,q=g.sw.t,e=q*q*(3-2*q);X=lerp(X,RULES.hide.bx(g,a?g.sw.b:g.sw.a),e);Y+=sin(q*PI)*(a?-46:46);sc*=1+sin(q*PI)*(a?-.12:.12)}
    const me=k===g.at,up=me&&(g.ph==='show'?clamp(g.pt*4):g.ph==='found'?1:0);if(up)drawC(x,o,X,Y+34*s-up*46*s,z,{t,f:g.ph==='found'?'joy':'wink',arm:1,noShadow:1});bush(X,Y,sc,g.wrong===k?'#7d9a72':'#4fa35c',g.ph==='pick'&&me&&P.per===1?0:g.sw?sin(t*30)*.03:0)});if(g.ph==='pick'){x.fillStyle='#fff';x.font=FN(20);x.textAlign='center';x.fillText(g.try?'Not in there. One more try':'Which bush?',200,240)}dots(x,3,470,i=>i<g.round||g.ph==='found'&&i===g.round);return}
  if(g.v===1){for(let k=0;k<9;k++){const h=g.holes[k],p=g.pop.find(p=>p.h===k);el(x,'#6f4a33',h.x,h.y+6,47,16);el(x,'#3f2a24',h.x,h.y+4,38,11);if(p){const q=clamp(Math.min(p.t,p.d-p.t)*7);x.save();x.beginPath();x.rect(h.x-70,h.y-130,140,136);x.clip();const Y=h.y+64-q*64+8;if(p.bad){bl(x,'#98a3ae',h.x-32,Y,h.x-28,Y-44,h.x,Y-58,h.x+28,Y-44,h.x+32,Y);ln(x,INK,3.4,h.x-15,Y-32,h.x-6,Y-32);ln(x,INK,3.4,h.x+6,Y-32,h.x+15,Y-32);x.fillStyle='#fff';x.font=FN(15);x.fillText('z',h.x+22,Y-54+sin(t*3)*3)}else{const q2=k%3===1?o:{s:(o.s+k*5)%36,st:k%2?1:2};drawC(x,q2,h.x,Y+6,.74/bsOf(q2),{t,f:p.got?'joy':'wink',arm:p.got?1:0,noShadow:1})}x.restore()}bl(x,'#8a6244',h.x-50,h.y+8,h.x,h.y+16,h.x+50,h.y+8,h.x+42,h.y+26,h.x-42,h.y+26)}return}
  g.it.forEach((h,k)=>{const q2=k%2?{s:(o.s+k*7)%36,st:1}:o;bush(h.x,h.y+22,.6,'#4fa35c');drawC(x,q2,h.x,h.y+30,.62/bsOf(q2),{t:t+k,f:h.f?'joy':'idle',arm:h.f?1:0,noShadow:1,hop:h.f?Math.abs(sin(t*5+k))*14:0});if(!h.f)bush(h.x,h.y+44,.42,'#438f50')});
  const d=dark(),dw=Math.ceil(400+2*O);if(d.c.width!==dw)d.c.width=dw;d.g.globalCompositeOperation='source-over';d.g.clearRect(0,0,dw,900);d.g.fillStyle='rgba(16,10,44,.94)';d.g.fillRect(0,0,dw,900);d.g.globalCompositeOperation='destination-out';const hole=(X,Y,R)=>{X+=O;const q=d.g.createRadialGradient(X,Y,R*.35,X,Y,R);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');d.g.fillStyle=q;d.g.fillRect(X-R,Y-R,R*2,R*2)};hole(g.lx,g.ly+oy,86+g.ez*7);for(const h of g.it)if(h.f)hole(h.x,h.y+oy,62);x.drawImage(d.c,-O,-oy);
  for(const h of g.it)if(!h.f&&((t+h.b)%3.6)<.5){for(const s of[-1,1])el(x,'rgba(255,245,190,.8)',h.x+s*6,h.y,3,3.6)}x.save();x.translate(g.lx,g.ly+16);glowAt(x,'#ffd98a',0,0,60,.3);rr(x,'#6b4650',-9,-14,18,5,2);rr(x,'#ffe9a8',-7,-9,14,18,4);rr(x,'#6b4650',-9,9,18,5,2);x.restore();for(const h of g.it)if(!h.f&&h.dw>0)ring(x,'#ffe08a',4,h.x,h.y,30*(h.dw/.32)+8)},
 surf(x,g,o,t,P){const sp=250+g.L*22,wg=x.createLinearGradient(0,-oy,0,vh-oy);wg.addColorStop(0,'#5fd0dc');wg.addColorStop(1,'#2f86c0');x.fillStyle=wg;x.fillRect(-20,-oy-20,440,vh+40);if(O){x.fillStyle='#f0dba6';x.fillRect(-O-20,-oy-20,O+8,vh+40);x.fillRect(412,-oy-20,O+8,vh+40)}for(const s of[-1,1]){for(let i=-1;i<9;i++){const Y=((t*sp+i*120)%1080)-160;el(x,'#f0dba6',200+s*(212+(i&1)*5),Y,26,70)}}for(let i=0;i<9;i++){const Y=((t*sp*.8+i*110)%990)-150-oy*.3;for(let j=0;j<3;j++)cv(x,'rgba(255,255,255,.28)',4,(i*97+j*150)%420-20+g.cu*.1,Y,(i*97+j*150)%420+12,Y-12,(i*97+j*150)%420+44,Y)}
  if(g.v===2){const s=Math.sign(g.cu);for(let i=0;i<8;i++){const X=((t*g.cu*.0+t*s*170+i*60)%440+440)%440-20,Y=60+i*62;ln(x,'rgba(255,255,255,.5)',4,X-14*s,Y,X,Y,X-7*s,Y-6)}}
  for(const q of g.it){if(q.k==='shell'){x.save();x.translate(q.x,q.y);x.rotate(sin(t*4+q.x)*.15);el(x,'rgba(255,240,180,.3)',0,0,24);bl(x,'#ffd3b8',-17,4,-14,-12,0,-19,14,-12,17,4,6,14,-6,14);for(const a of[-9,0,9])ln(x,'#ff9b84',2.6,a*.3,11,a,-11);x.restore()}else{el(x,'rgba(255,255,255,.55)',q.x,q.y+14,34+sin(t*6)*2,12);bl(x,q.b?'#8f9aa6':'#6e7b8a',q.x-28,q.y+16,q.x-22,q.y-12,q.x-2,q.y-24,q.x+20,q.y-14,q.x+28,q.y+16);el(x,'rgba(255,255,255,.3)',q.x-7,q.y-9,9,5,-.4);el(x,INK,q.x-8,q.y+1,2.6);el(x,INK,q.x+8,q.y+1,2.6);cv(x,INK,2.4,q.x-4,q.y+7,q.x,q.y+10,q.x+4,q.y+7)}}
  const tilt=clamp((inp.x-g.x)/120,-.35,.35)+(g.stun>0?sin(t*30)*.2:0);for(let i=1;i<6;i++)for(const s of[-1,1])el(x,`rgba(255,255,255,${.5-i*.08})`,g.x+s*(12+i*8),462+i*15,9-i);x.save();x.translate(g.x,452);x.rotate(tilt);bl(x,'#5fae62',0,-44,38,-8,30,30,0,44,-30,30,-38,-8);ln(x,'#8ed08a',4,0,-32,0,34);drawC(x,o,0,14,.8/bsOf(o),{t,f:P.f||(g.stun>0?'wow':'joy'),sq:P.sq,arm:1,lx:tilt*2,noShadow:1});x.restore()},
 echo(x,g,o,t,P){const cl=['#f0707e','#ffb84c','#6fcf97','#6fb3f0','#c58ae0'];g.caps.forEach((c,k)=>{const l=g.v===2?(g.live&&g.live.c===k?1:0):c.l,s=1.12+l*.12;if(l>.05){x.globalCompositeOperation='lighter';glowAt(x,cl[k],c.x,c.y,110,.6*l);x.globalCompositeOperation='source-over'}x.save();x.translate(c.x,c.y+52);x.scale(s,s*(1-l*.06));el(x,'rgba(20,20,40,.3)',0,0,34,8);shroom(x,0,0,1.06,l>.05?lt(cl[k],.35*l):mix(cl[k],'#40466a',.28));for(const q of[-1,1])if(l>.05){x.strokeStyle=INK;x.lineWidth=3;x.lineCap='round';x.beginPath();x.arc(q*4-0,-24,0.1,0,1);x.arc(q*5,-24,3,PI,0);x.stroke()}else el(x,INK,q*5,-25,2,2.6);if(l>.05)el(x,'#7c2743',0,-15,3.6,4.4);x.restore();if(g.live&&g.v===2&&l)ring(x,'#fff',5,c.x,c.y,50*(1-g.live.t/g.live.d)+14)});
  drawC(x,o,200,548,1.05/bsOf(o),{t,f:P.f||(g.ph==='you'?'idle':'joy'),sq:P.sq,rot:sin(t*4)*.08,arm:.5+sin(t*4)*.3,ly:-.8});x.fillStyle='#fff';x.font=FN(21);x.textAlign='center';if(g.v<2)x.fillText(g.ph==='play'?'Listen...':g.v===1?'Your turn, last one first':'Your turn',200,150);if(g.v<2&&g.seq)dots(x,g.seq.length,180,i=>g.ph==='you'&&i<g.pi)},
 spring(x,g,o,t,P){const X=g.v===2?120:200;el(x,'#3a1d36',X,548,110,30);el(x,'#58c2c4',X,544,96,23);for(let i=0;i<12;i++){const q=(t*(inp.d?1.7:.7)+i/12)%1,Y=540-q*(540-g.y);el(x,`rgba(255,255,255,${(inp.d?.5:.2)*(1-q*.5)})`,X+sin(i*2+t*3)*(10+q*16),Y,11+q*12)}
  if(g.v===2)for(const q of g.gate){const T0=q.y-q.h,B0=q.y+q.h;for(const[a,b]of[[-oy,T0],[B0,vh-oy]]){rr(x,'#8f4456',q.x-26,a,52,b-a,12);rr(x,'#b05a68',q.x-20,a,14,b-a,7)}el(x,'#ffb45a',q.x,T0,31,11);el(x,'#ffb45a',q.x,B0,31,11);if(!q.s)star(x,'#ffe08a',q.x,q.y,12+sin(t*5)*2,.5)}
  else{const G=x.createLinearGradient(0,g.c-g.h,0,g.c+g.h),c=g.inb?'#ffe08a':'#ffb070';G.addColorStop(0,rgba(c,0));G.addColorStop(.2,rgba(c,.65));G.addColorStop(.8,rgba(c,.65));G.addColorStop(1,rgba(c,0));x.fillStyle=G;x.fillRect(-20-O,g.c-g.h*1.15,440+2*O,g.h*2.3);for(const s of[-1,1]){ln(x,rgba('#fff6d8',.9),3,20,g.c+s*g.h,380,g.c+s*g.h);for(let i=0;i<5;i++)el(x,'#fff6d8',40+((i*84+t*50)%340),g.c+s*(g.h-9),3)}}
  drawC(x,o,X,g.y+46,.92/bsOf(o),{t,f:P.f||(g.inb||g.v===2?'joy':'idle'),sq:clamp(-g.vy/1400,-.2,.2)+(P.sq||0),arm:inp.d?1:.3,rot:sin(t*3)*.06,noShadow:1});for(const s of[-1,1])el(x,'rgba(255,255,255,.55)',X+s*18,g.y+50,20,9);if(g.v<2){rr(x,'rgba(43,29,61,.5)',130,12,140,14,7);rr(x,'#ffc94d',130,12,Math.max(12,140*clamp(g.ins/g.T/(g.v?.8:.92))),14,7)}},
 bounce(x,g,o,t,P){const Y=y=>460-(y-g.cam);for(let i=0;i<8;i++){const q=(i*137-g.cam*.3)%900;cloudP(x,'rgba(255,255,255,.25)',(i*91)%400,((-q%900)+900)%900-150,1)}const gy=Y(g.goal);if(gy>-oy-40){for(let i=0;i<12;i++)star(x,i%2?'#ffc94d':'#fff',i*36,gy+sin(t*3+i)*6,11,.5);ln(x,'#ffc94d',5,-10,gy,410,gy)}
  for(const c of g.cl){const y=Y(c.y);if(y<-oy-40||y>vh)continue;x.save();x.translate(c.x,y+14);const q=c.sq>0?c.sq*1.4:0,s=g.w/46;x.scale(s*(1+q*.4),s*(1-q));if(c.off)x.globalAlpha=Math.max(0,c.sq*3);if(c.k===1){cloudP(x,'#ffd766',0,0,1);cloudP(x,'#ffeaa8',-3,-5,.7);ln(x,'#d98f1e',4,-7,0,0,-7,7,0)}else if(c.k===2){x.globalAlpha*=.6;cloudP(x,'#e2d4ff',0,0,1)}else{cloudP(x,'#dbe8fb',0,4,1);cloudP(x,'#fff',0,0,.94)}x.restore()}
  drawC(x,o,g.x,Y(g.y)+4,.84/bsOf(o),{t,f:P.f||(g.vy>0?'joy':'wow'),sq:clamp(-g.vy/1600,-.25,.2),arm:g.vy>0?1:.4,rot:clamp((inp.x-g.x)/400,-.2,.2),noShadow:1,lx:clamp((inp.x-g.x)/80,-1,1)});rr(x,'rgba(43,29,61,.35)',382,90,10,380,5);rr(x,'#ffc94d',382,470-380*g.m,10,380*g.m,5);star(x,'#ffc94d',387,82,10,.5)},
 trace(x,g,o,t,P){drawC(x,o,54,vh-oy-22,.72/bsOf(o),{t,f:P.f||'idle',lx:.7,ly:-1,sq:P.sq,arm:P.arm});
  if(g.v===2){for(const f of g.fall){if(f.bad){cloudP(x,'#8d8fb8',f.x,f.y,.8);ln(x,INK,3,f.x-12,f.y-2,f.x-4,f.y);ln(x,INK,3,f.x+12,f.y-2,f.x+4,f.y)}else{const a=Math.atan2(f.vy,f.vx);for(let i=1;i<6;i++)el(x,`rgba(255,226,140,${.5-i*.08})`,f.x-cos(a)*i*11,f.y-sin(a)*i*11,11-i*1.6);star(x,'#ffc94d',f.x,f.y,19,.5,5,t*3);star(x,'#fff4c8',f.x,f.y,11,.5,5,t*3)}}}
  else{const S=g.st,n=S.length;if(g.show>0){const u=clamp((1.1+n*.3-g.show)/(n*.3))*(n-1);for(let i=0;i<n-1;i++)if(u>i){const q=clamp(u-i);ln(x,'rgba(255,226,140,.8)',5,S[i].x,S[i].y,lerp(S[i].x,S[i+1].x,q),lerp(S[i].y,S[i+1].y,q))}}
   else{if(g.v===0)for(let i=0;i<n-1;i++)ln(x,'rgba(255,255,255,.16)',3,S[i].x,S[i].y,S[i+1].x,S[i+1].y);for(let i=0;i<g.k-1;i++)ln(x,'#ffd766',5,S[i].x,S[i].y,S[i+1].x,S[i+1].y);if(g.k>0&&inp.d)ln(x,'rgba(255,215,102,.6)',4,S[g.k-1].x,S[g.k-1].y,inp.x,inp.y)}
   S.forEach((q,i)=>{const on=i<g.k&&g.show<=0,nx=i===g.k&&g.show<=0&&(g.v===0||g.k===0);if(nx)ring(x,'#fff',3,q.x,q.y,22+sin(t*6)*4);star(x,on?'#ffc94d':'#e9e4ff',q.x,q.y,on?16:13,.45);if(g.v===0||g.show>0){x.fillStyle=on?'#ffe9a8':'rgba(255,255,255,.85)';x.font=FN(14);x.textAlign='center';x.fillText(i+1,q.x,q.y-20)}})}
  if(inp.d)glowAt(x,'#fff2b8',inp.x,inp.y,30,.8)},
 giant(x,g,o,t,P){ground(x,g.v,478);drawKeeper(x,g.v,200,330,g.m,{t,j:P.j||0,lx:sin(t)});
  for(const q of g.it){const c=q.k==='tap'?'#ffd766':q.k==='hold'?'#8dffb0':'#8fd3ff',a=clamp(q.t*6);x.save();x.globalAlpha=a;if(q.k==='swipe'){const A=Math.atan2(q.y2-q.y,q.x2-q.x);ln(x,'rgba(255,255,255,.45)',26,q.x,q.y,q.x2,q.y2);ring(x,c,5,q.x2,q.y2,24);const f=(t*1.6)%1;el(x,c,lerp(q.x,q.x2,f),lerp(q.y,q.y2,f),7);el(x,c,q.x,q.y,24);ln(x,INK,5,q.x-cos(A)*9,q.y-sin(A)*9,q.x+cos(A)*9,q.y+sin(A)*9);ln(x,INK,5,q.x+cos(A-.9)*-1+cos(A)*2,q.y+sin(A-.9)*-9+sin(A)*2,q.x+cos(A)*10,q.y+sin(A)*10)}
    else{el(x,c,q.x,q.y,25);el(x,'rgba(255,255,255,.5)',q.x,q.y,16);if(q.k==='tap'){const d=(q.d*.78-q.t);ring(x,Math.abs(d)<.14?'#fff':'rgba(255,255,255,.75)',5,q.x,q.y,27+Math.max(0,d)*52)}else{x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.arc(q.x,q.y,33,-PI/2,-PI/2+TAU*clamp(q.h/.55));x.stroke();x.fillStyle=INK;x.font=FN(13);x.textAlign='center';x.fillText('Hold',q.x,q.y+5)}}x.restore()}
  rr(x,'rgba(43,29,61,.7)',50,20,300,24,12);rr(x,mix('#ff9b5c','#8dff9a',g.m),54,24,Math.max(16,292*g.m),16,8);x.fillStyle='#fff';x.font=FN(14);x.textAlign='center';x.lineWidth=5;x.strokeStyle=INK;x.strokeText('Giggles',200,37);x.fillText('Giggles',200,37);
  const c=party();c.forEach((q,i)=>drawC(x,asO(q),200+(i-(c.length-1)/2)*Math.min(84,330/c.length),vh-oy-16,.58/bsOf(asO(q)),{t:t+i,f:'joy',arm:.6+sin(t*8+i)*.4,hop:Math.abs(sin(t*6+i))*16,noShadow:1}))}};
let darkC;const dark=()=>{if(!darkC){const c=document.createElement('canvas');c.width=400;c.height=900;darkC={c,g:c.getContext('2d')}}return darkC};
/* ---------- shell ---------- */
const $=i=>document.getElementById(i),stage=$('stage'),cvs=$('c'),X=cvs.getContext('2d'),FN=s=>`800 ${s}px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,"Trebuchet MS",sans-serif`;
const mq=matchMedia('(prefers-reduced-motion:reduce)');let S=fresh(),stored=true,vh=800,K=1,cw=375,ch=812,oy=90,T=0,view='home',G=null,GO=null,HV=null,CV=null,RV=null,FA=null,sheetN=null,sheetA=null,shake=0,hold=0,off=[],keysOn=0,P={},arr=false,dragF=null,dragO=[0,0],hand=matchMedia('(hover:hover) and (pointer:fine)').matches?'mouse':'touch';
const wd=s=>hand==='touch'?s:s.replace(/\bTap\b/g,'Click').replace(/\btap\b/g,'click').replace(/\bswipe\b/g,'drag').replace(/\bSwipe\b/g,'Drag'),startWords=()=>keysOn?'Press Space to start':hand==='touch'?'Touch to start':'Click to start';
addEventListener('pointerdown',e=>{hand=e.pointerType==='mouse'?'mouse':'touch'},true);
const calm=()=>mq.matches||S.calm,u2=()=>(400+2*O)/cw;
function store(){S.seen=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));stored=true}catch{stored=false}}
function restore(){try{const t=localStorage.getItem(KEY);if(t){const q=load(t);if(q)S=q}}catch{stored=false}}
/* O: how far the picture reaches past the 400 across that every phone shows, on each side. Play stays inside the 400. */
let seenSz='',O=0;function fit(){const w=Page.innerWidth,h=Page.innerHeight,n=w+'x'+h+'x'+devicePixelRatio;if(n===seenSz||!w||!h)return;seenSz=n;ch=h;cw=w;stage.classList.toggle('wide',w>h*.85&&w>620);const r=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(3.4e6/(w*h))));cvs.width=Math.round(w*r);cvs.height=Math.round(h*r);K=w>h*.62?cvs.height/645:cvs.width/400;vh=cvs.height/K;O=Math.max(0,(cvs.width/K-400)/2);oy=Math.max(74*u2(),(vh-560)*.6);if(view==='map')nodes()}
/* ---------- sound ---------- */
let AC=null,out=null,mNext=0,mStep=0,lastRub=0;
function wake(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=S.mute?0:.5;out.connect(AC.destination)}catch{AC=null}}
function tone(f,d=.15,ty='sine',v=.2,sl=0,dl=0){if(!AC||S.mute)return;try{const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*sl),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}catch{}}
const PEN=[0,2,4,7,9,12,14,16,19,21,24,26,28],nt=(b,i)=>b*Math.pow(2,PEN[Math.min(12,Math.max(0,i))]/12),arp=(b,a,d=.09,ty='triangle',v=.18)=>a.forEach((i,k)=>tone(nt(b,i),.32,ty,v,0,k*d));
const sfx={tap:()=>tone(520,.07,'triangle',.14,1.3),good:n=>{tone(nt(392,Math.min(10,n-1)),.18,'triangle',.22);tone(nt(784,Math.min(10,n-1)),.12,'sine',.08)},perfect:n=>{tone(nt(523,Math.min(9,n-1)),.2,'triangle',.22);tone(nt(523,Math.min(9,n-1)+2),.26,'sine',.16,0,.06)},bad:()=>tone(230,.22,'triangle',.18,.6),near:()=>{tone(392,.1,'triangle',.15);tone(370,.16,'triangle',.15,0,.09)},rub:()=>{if(T-lastRub<.09)return;lastRub=T;tone(500+Math.random()*500,.06,'sine',.06,1.5)},soft:n=>tone(nt(262,n%6),.4,'sine',.14),swish:()=>tone(300,.13,'sine',.09,2),note:k=>tone(nt(330,k),.36,'triangle',.24),coin:()=>{tone(988,.08,'square',.05);tone(1319,.2,'square',.05,0,.06)},stage:()=>arp(392,[0,2,3,5,7]),goal:()=>arp(523,[0,2,5],.1),pet:()=>{const b=620+Math.random()*240;tone(b,.09,'sine',.14,1.5);tone(b*1.3,.12,'sine',.12,1.3,.09)},crack:n=>{tone(180+n*50,.08,'square',.09,.5);tone(700+n*180,.12,'triangle',.12,1.1,.02)},rar:r=>{[()=>arp(392,[0,2,4],.08),()=>arp(392,[0,2,4,5,7],.08),()=>arp(440,[0,2,4,5,7,9,10],.08),()=>{arp(523,[0,2,4,5,7,9,10,12],.085);arp(262,[0,3,5,7],.17,'sine',.2)}][r]()},glow:()=>{for(let i=0;i<10;i++)tone(nt(523,i),.6,'sine',.09,0,i*.07);tone(131,1.4,'sine',.25,2)},star:i=>tone(nt(523,i*2),.3,'triangle',.2),knock:()=>{tone(170,.07,'triangle',.3,.7);tone(170,.07,'triangle',.3,.7,.16)},place:()=>tone(260,.1,'triangle',.2,.7),giggle:()=>{for(let i=0;i<3;i++)tone(150+Math.random()*50,.09,'triangle',.2,1.4,i*.1)}};
function music(){if(!AC||S.mute||document.hidden||AC.state!=='running')return;const t=AC.currentTime;if(mNext<t)mNext=t+.1;while(mNext<t+.25){const pl=view==='game'?PLACEOF[G.id]||0:0,rt=[196,220,247,185,208,233,262][pl],m=[0,-1,2,4,-1,3,2,-1,5,-1,4,2,1,-1,2,-1][mStep%16],dl=mNext-t,b=view==='game'&&G.id==='giant'?.6:1;if(m>=0&&(mStep%32<16||m%2===0))tone(nt(rt*2,m),.7,'sine',.035,0,dl);if(mStep%8===0)tone(rt/2*[1,1,1.335,1.5][(mStep/8|0)%4],1.7,'sine',.05,0,dl);if(b<1&&mStep%2===0)tone(80,.1,'triangle',.07,.6,dl);mNext+=.32*b;mStep++}}
/* ---------- particles and flying words ---------- */
const parts=[];function part(k,x,y,vx,vy,l,r,c,g=0){if(parts.length>(calm()?50:150))parts.shift();parts.push({k,x,y,vx,vy,l,t:0,r,c,g,a:Math.random()*6})}
const CF=['#ffc94d','#ff8fae','#7fd4ec','#a8e07a','#c7a2ff','#fff'];
function burst(x,y,n,k='star',c=CF,v=170){n=calm()?Math.ceil(n/3):n;for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.35+Math.random());part(k,x,y,cos(a)*q,sin(a)*q-40,.5+Math.random()*.5,4+Math.random()*6,Array.isArray(c)?pick(c):c,240)}}
function rain(n=60){n=calm()?14:n;for(let i=0;i<n;i++)part('conf',Math.random()*(400+2*O)-O,-10-Math.random()*200,(Math.random()-.5)*50,150+Math.random()*160,2.6,6+Math.random()*5,pick(CF),20)}
const word=(s,x,y,c='#fff',z=22)=>{parts.push({k:'txt',s,x,y,vx:0,vy:-46,l:.95,t:0,r:z,c,g:0,a:0})};
function drawParts(x,dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const q=p.t/p.l,a=q>.6?(1-q)/.4:1;x.globalAlpha=clamp(a);if(p.k==='txt'){const z=p.r*(q<.12?.6+q*4.5:1);x.font=FN(z);x.textAlign='center';x.lineWidth=5;x.lineJoin='round';x.strokeStyle=INK;x.strokeText(p.s,p.x,p.y);x.fillStyle=p.c;x.fillText(p.s,p.x,p.y)}else if(p.k==='star')star(x,p.c,p.x,p.y,p.r*(1-q*.5),.48,5,p.a+p.t*4);else if(p.k==='bub'){el(x,rgba(p.c,.55),p.x,p.y,p.r);el(x,'rgba(255,255,255,.8)',p.x-p.r*.3,p.y-p.r*.35,p.r*.28)}else if(p.k==='heart'){x.save();x.translate(p.x+sin(p.t*5+p.a)*5,p.y);x.scale(p.r/14,p.r/14);bl(x,p.c,0,12,-14,-1,-9,-12,0,-6,9,-12,14,-1);x.restore()}else if(p.k==='conf'){x.save();x.translate(p.x,p.y);x.rotate(p.a+p.t*4);x.scale(1,cos(p.t*7+p.a));x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/3,p.r,p.r*.66);x.restore()}else if(p.k==='pip'){x.save();x.translate(p.x,p.y);x.scale(.5,.5);ICON.pip(x);x.restore()}else el(x,p.c,p.x,p.y,p.r*(1-q))}x.globalAlpha=1}
const waits=[];const later=(s,f)=>waits.push({t:s,f});
/* ---------- input ---------- */
const inp={x:200,y:300,d:false},Q=[];let pid=null;
const toF=e=>{const b=cvs.getBoundingClientRect();return[(e.clientX-b.left)*u2()-O,(e.clientY-b.top)*vh/ch-(view==='game'?oy:0)]};
cvs.addEventListener('pointerdown',e=>{wake();if(pid!==null)return;pid=e.pointerId;keysOn=0;try{cvs.setPointerCapture(pid)}catch{}if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();const[a,b]=toF(e);Q.push([1,a,b]);press(a,b)});
cvs.addEventListener('pointermove',e=>{if(pid!==null&&e.pointerId!==pid)return;const[a,b]=toF(e);const l=Q[Q.length-1];if(l&&l[0]===0){l[1]=a;l[2]=b}else Q.push([0,a,b]);drag(a,b)});
const lift=e=>{if(e.pointerId!==pid)return;pid=null;const[a,b]=toF(e);Q.push([2,a,b]);release(a,b)};
cvs.addEventListener('pointerup',lift);cvs.addEventListener('pointercancel',lift);cvs.addEventListener('lostpointercapture',e=>{if(pid!==null)lift(e)});stage.addEventListener('contextmenu',e=>e.preventDefault());
const KD={};function letGo(){pid=null;for(const k in KD)delete KD[k];Q.length=0;inp.d=false;dragF=null}
addEventListener('blur',letGo);document.addEventListener('visibilitychange',()=>{letGo();if(document.hidden){store();if(AC)AC.suspend().catch(()=>{})}else if(AC)AC.resume().catch(()=>{})});addEventListener('pagehide',store);
const ARW={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape'){if(sheetN)backSheet();else if(!$('leave').hidden||view==='map')leave();return}if(view!=='game'&&view!=='hatch'&&view!=='combine')return;if(ARW[e.code]){e.preventDefault();KD[e.code]=1;keysOn=1}else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat){wake();keysOn=1;Q.push([1,inp.x,inp.y]);press(inp.x,inp.y);KD.Space=1}}});
addEventListener('keyup',e=>{if(KD.Space&&e.code==='Space'){Q.push([2,inp.x,inp.y]);release(inp.x,inp.y)}delete KD[e.code]});
function keyMove(dt){let a=0,b=0;for(const k in KD)if(ARW[k]){a+=ARW[k][0];b+=ARW[k][1]}if(a||b){const x=clamp(inp.x+a*520*dt,0,400),y=clamp(inp.y+b*520*dt,view==='game'?-20:0,view==='game'?560:vh);Q.push([0,x,y]);drag(x,y)}}
/* one step of input for the rules: at most one press or release each step */
function take(){const o={d:inp.d,x:inp.x,y:inp.y,dx:0,dy:0,hit:false,up:false};while(Q.length){const[k,a,b]=Q.shift();if(k===1){inp.d=o.d=true;inp.x=a;inp.y=b;o.hit=true;break}if(k===2){o.up=inp.d;inp.d=o.d=false;if(o.up){inp.x=a;inp.y=b}break}if(inp.d){o.dx+=a-inp.x;o.dy+=b-inp.y}inp.x=a;inp.y=b}o.x=inp.x;o.y=inp.y;return o}
/* ---------- small page pieces ---------- */
function h(t,p,...c){const e=document.createElement(t);for(const k in p||{}){if(k==='on')e.addEventListener('click',ev=>{wake();p.on(ev)});else if(k==='cls')e.className=p.cls;else if(k==='css')e.style.cssText=p.css;else if(k in e&&k!=='list')e[k]=p[k];else e.setAttribute(k,p[k])}for(const q of c.flat())if(q!=null&&q!==false)e.append(q);return e}
const num=n=>n>=1e6?(n/1e6).toFixed(1)+'m':n>=1e4?(n/1e3).toFixed(1)+'k':String(Math.round(n)),cost=(n,s=22)=>h('span',{cls:'cost'},icon('pip',s),num(n)),bar=(q,c)=>h('span',{cls:'bar'},h('i',{css:`width:${clamp(q)*100}%${c?';background:'+c:''}`}));
const btn=(t,on,c='',dis=false)=>h('button',{cls:'btn '+c,disabled:dis,on:()=>{sfx.tap();on()}},t);
function pic(w,hh,f){const c=document.createElement('canvas');c.width=w*2;c.height=hh*2;c.style.width=w+'px';c.style.height=hh+'px';const x=c.getContext('2d');x.scale(2,2);f(x);c.setAttribute('aria-hidden','true');return c}
const thumb=(o,s=74,p={})=>pic(s,s,x=>drawC(x,o,s*(o.t?.5:.48),s*.93,s/(o.s===36?205:160)*(o.st===3||o.t?.98:1.12),{t:2.1,noShell:p.noShell,...p}));
const eggPic=(k,s=54)=>pic(s,s,x=>drawEgg(x,k,s/2,s*.94,s/104)),folkPic=(w,s=76)=>pic(s,s*1.15,x=>drawFolk(x,w,s/2,s*1.1,s/128,{t:1}));
const nm=c=>c.n||NAMES[c.s],rtag=s=>h('span',{cls:'tag r'+rarOf(s)},RAR[rarOf(s)]);
const say=[];let sayT=0;function toast(s,d=1.9){say.push([s,d])}
function toasts(dt){if(sayT>0){sayT-=dt;if(sayT<=0){$('toast').hidden=true;$('goal').style.visibility=''}return}if(say.length){const[s,d]=say.shift(),e=$('toast');e.hidden=true;e.textContent='';e.append(...[].concat(s));void e.offsetWidth;e.hidden=false;$('goal').style.visibility='hidden';sayT=say.length?Math.min(d,1.3):d}}
/* ---------- the top and bottom bars ---------- */
let shownP=0;function hud(){const m=$('mute');m.replaceChildren(icon(S.mute?'mute':'snd',30));m.setAttribute('aria-label',S.mute?'Turn sound on':'Turn sound off');$('menu').replaceChildren(icon('menu',30));$('leave').replaceChildren(icon('back',30));const s=$('streak');s.hidden=S.streak<2||view!=='home';s.replaceChildren(icon('star',26),'x'+S.streak);s.title='3-star streak: '+Math.min(50,S.streak*5)+'% more pips'}
const pipT=document.createElement('span');$('pips').append(icon('pip',32),pipT);
function goalBar(){const g=GOALS[S.goal],b=$('goal');b.hidden=view!=='home'||!g||arr;if(!g)return;const n=Math.min(g.n,g.f(S));b.replaceChildren(h('span',{css:'flex:1'},h('b',{},g.t+(g.n>1?` (${n} of ${g.n})`:'')),bar(n/g.n)),h('span',{cls:'rew'},icon('pip',20),num(g.r),g.egg!=null?icon('egg',24):null))}
$('goal').addEventListener('click',()=>{wake();sfx.tap();const g=GOALS[S.goal];if(g)goTo(g.go)});
function goTo(w){if(w==='home'){if(view!=='home')home();closeSheet();toast('Pick one of the three cards below')}else if(w==='hatch')hatchView(S.eggs.findIndex(Boolean));else if(w==='map')mapView();else if(w==='kit'||w==='decor')open('burrow',w==='kit'?0:1);else if(w==='crew'||w==='book'||w==='glow')open('crew',{crew:0,book:1,glow:2}[w]);else open(w)}
const NAV=[['eggs','Eggs','egg'],['crew','Creatures','crew'],['map','Map','map'],['burrow','Burrow','home'],['board','Board','board']];
function ready(){const d={};d.eggs=S.eggs.reduce((a,b)=>a+b,0);d.crew=trios(S).filter(t=>t.c.length>2).length+[0,1,2,3,4,5].filter(k=>pageDone(S,k)).length;d.map=(canOpen(S)?1:0)+[0,1,2,3,4,5].filter(k=>canLight(S,k)).length+(lit(S)===6&&!S.fin&&S.open===7?1:0);d.board=S.req.filter(q=>reqDone(S,q)>=q.n).length;d.burrow=S.stat.upg<2&&UPS.some(u=>upCost(S,u.id)&&upCost(S,u.id)<=S.pips)?1:0;return d}
function needBtn(o,l){return h('button',{cls:'need'+(o.gold?' gold':PERS[l.p].fav===o.id?' fav':''),on:()=>{sfx.tap();startGame(o)}},icon(o.id,38),GAMES[o.id].n,)}
function dock(){const d=$('dock');d.hidden=view!=='home';if(view!=='home')return;$('nodes').hidden=true;const l=lead(S),r=ready();if(arr){$('chips').replaceChildren();$('needs').replaceChildren();$('who').textContent='Drag things around. Drop below the floor to put away.';$('nav').replaceChildren(h('button',{css:'grid-column:1/-1;font-size:17px;justify-content:center',on:()=>{arr=false;sfx.tap();store();ui()}},'Done arranging'));return}
 off=offersFor(S);const ch=[];const full=l.t||stageOf(l)===3,nx=full&&S.cr.filter(c=>!c.t&&stageOf(c)<3).sort((a,b)=>b.g/need(b)-a.g/need(a))[0];
 if(S.vis)ch.push(h('button',{cls:'chip v',on:()=>{sfx.tap();open('visitor')}},FOLK[S.vis.w].n+' is at the door'));
 if(S.fair)ch.push(h('button',{cls:'chip',on:()=>{sfx.tap();startFair()}},icon('ribbon',28),'Join the fair'));
 const ei=S.eggs.findIndex(Boolean);if(ei>=0&&ch.length<2)ch.push(h('button',{cls:'chip',on:()=>{sfx.tap();hatchView(ei)}},icon('egg',30),'Hatch your egg'));
 if(nx&&ch.length<2)ch.push(h('button',{cls:'chip v',on:()=>{sfx.pet();setLead(nx.id)}},'Play with '+nm(nx)));$('chips').replaceChildren(...ch);
 $('who').textContent=`${nm(l)} is feeling ${PERS[l.p].n.toLowerCase()}. What next?`;$('needs').replaceChildren(...off.map(o=>needBtn(o,l)));
 $('nav').replaceChildren(...NAV.map(([k,t,i])=>h('button',{on:()=>{sfx.tap();k==='map'?mapView():open(k)}},icon(i,30),t,r[k]?h('span',{cls:'dot'},r[k]):null)))}
function ui(){hud();goalBar();dock();$('pips').hidden=$('mute').hidden=view==='game';$('menu').hidden=view!=='home'&&view!=='map';$('leave').hidden=view!=='game'&&!(view==='combine'&&CV&&CV.ph==='hold');$('pips').style.visibility=view==='combine'?'hidden':'';$('hud').style.visibility=view==='hatch'&&S.hatched<1?'hidden':'';$('nodes').hidden=view!=='map';$('hint').hidden=view!=='game';$('tbar').hidden=view!=='game'||!!G&&!G.go;$('go').hidden=view!=='game'||!G||!!G.go;$('go').textContent=startWords();$('res').hidden=view!=='result'}
$('mute').addEventListener('click',()=>{S.mute=S.mute?0:1;wake();if(out)out.gain.value=S.mute?0:.5;if(!S.mute)sfx.tap();store();hud()});$('menu').addEventListener('click',()=>{wake();sfx.tap();open('menu')});$('leave').addEventListener('click',()=>{sfx.tap();leave()});
function leave(){if(view==='game'&&G&&G.done&&(G.stars||G.win)){endGame(1);return}if(view==='game'){G=null;FA=null;home()}else if(view==='map')home();else if(view==='combine'&&CV&&CV.ph==='hold'){CV=null;home()}}
function goals(quiet){let g;const L=[];while(L.length<6&&(g=checkGoal(S))){L.push(g);later(.2+L.length*.3,()=>{sfx.goal();burst(200,120,6,'pip')});if(!quiet)toast(['Done: '+g.t+'. ',cost(g.r),g.egg!=null?' and an egg':''])}if(L.length)store();return L}
const goalLine=L=>L.length?h('div',{cls:'got goal'},icon('star',24),h('span',{},L.length>1?`${L.length} goals done`:'Goal done: '+L[0].t),h('b',{},'+'+num(L.reduce((a,g)=>a+g.r,0))),L.some(g=>g.egg!=null)?eggPic(L.find(g=>g.egg!=null).egg,24):null):null;
function home(){arr=false;dragF=null;view='home';G=RV=HV=CV=null;Q.length=0;inp.d=false;closeSheet(1);fillReq(S);goals();ui();store()}
function setLead(id){S.lead=id;if(ACT[id])ACT[id].hopT=1;ui();store()}
/* ---------- life at home ---------- */
const ACT={},fl=()=>({a:vh*.43+26,b:Math.max(vh*.43+90,vh-$('dock').offsetHeight*u2()-12)});
function shown(){const l=lead(S),b=buddies(S),r=S.cr.filter(c=>c!==l&&!b.includes(c)).sort((a,b)=>b.t-a.t||b.s-a.s);return[l,...b,...r].slice(0,7)}
function actor(c,F){let a=ACT[c.id];if(!a){a=ACT[c.id]={x:60+Math.random()*280,v:Math.random(),tx:200,tv:.5,act:'idle',t:Math.random()*2,wk:0,hop:0,rot:0,f:'idle',per:c.p};a.tx=a.x;a.tv=a.v}return a}
function live(dt){const F=fl(),L=shown(),l=lead(S);for(const c of L){const a=actor(c,F),isL=c===l,p=PERS[c.p].n;a.t-=dt;a.hopT=Math.max(0,(a.hopT||0)-dt*1.7);a.rot=0;a.f=a.hopT>0?'joy':'idle';let sp=isL?70:46;if(p==='Sleepy'||p==='Dreamy')sp*=.7;if(p==='Bouncy')sp*=1.3;
  if(a.t<=0){a.item=null;const r=Math.random();if(isL){a.tx=150+Math.random()*100;a.tv=.72+Math.random()*.25;a.act='walk';a.t=3+Math.random()*4}
   else{const it=S.put.filter(q=>DECOR[q.i].u&&!L.some(o=>o!==c&&ACT[o.id]&&ACT[o.id].item===q)),like={Sleepy:'sleep',Peckish:'eat',Bouncy:'bounce',Musical:'play',Tidy:'splash',Cosy:'warm',Shy:'peek',Brave:'slide',Cheeky:'swing',Dreamy:'look'}[p];
    if(it.length&&r<.62){const w=it.filter(q=>DECOR[q.i].u===like),q=w.length&&Math.random()<.6?pick(w):pick(it);a.item=q;a.tx=30+q.u*340;a.tv=q.v+.02;a.act='walk';a.t=9+Math.random()*7}
    else if(r<.74&&L.length>1){const o=ACT[pick(L).id];if(o){a.tx=clamp(o.x+(Math.random()<.5?-52:52),30,370);a.tv=o.v}a.act='walk';a.t=5}
    else if(r<.86){a.act={Sleepy:'sleep',Cheeky:'spin',Bouncy:'hops',Dreamy:'float',Musical:'sway'}[p]||'look';a.t=2.5+Math.random()*3}
    else{a.tx=40+Math.random()*320;a.tv=Math.random();a.act='walk';a.t=4+Math.random()*3}}}
  const dx=a.tx-a.x,dv=a.tv-a.v,d=Math.hypot(dx,dv*150);if(a.act==='walk'&&d>3){const m=Math.min(1,sp*dt/d);a.x+=dx*m;a.v+=dv*m;a.wk+=dt*9;a.lx=clamp(dx/40,-1,1);a.hop=p==='Bouncy'?Math.abs(sin(a.wk*.7))*22:Math.abs(sin(a.wk))*3}
  else{a.hop*=.8;a.lx=sin(T*.7+c.id)*.6;if(a.item){const u=DECOR[a.item.i].u,s=T*2+c.id;if(u==='sleep'){a.f='sleep';a.hop=16}else if(u==='bounce'){a.hop=22+Math.abs(sin(T*4+c.id))*58;a.f='joy'}else if(u==='splash'){a.hop=12+Math.abs(sin(T*3))*7;a.f='joy';if(Math.random()<dt*5)part('bub',a.x+(Math.random()-.5)*40,a.y-20,(Math.random()-.5)*30,-40,1,4+Math.random()*4,'#7fd4ec')}else if(u==='swing'){a.hop=24;a.rot=0;a.sx=sin(T*1.8)*13;a.f='joy'}else if(u==='eat'){a.f='eat'}else if(u==='play'){a.f='joy';a.rot=sin(s*2)*.1;if(Math.random()<dt*1.5)part('star',a.x,a.y-60,(Math.random()-.5)*30,-40,1,6,'#ffe08a')}else if(u==='slide'){const q=(T*.32+c.id*.1)%1;a.hop=q<.4?q/.4*88:q<.6?88*(1-(q-.4)/.2):0;a.sx=q<.4?28:q<.6?lerp(34,-44,(q-.4)/.2):lerp(-44,28,(q-.6)/.4);a.f=q>.38&&q<.7?'joy':'idle'}else if(u==='warm')a.f='joy';else if(u==='peek')a.lx=sin(T*2)}
   else if(a.act==='sleep')a.f='sleep';else if(a.act==='spin'){a.rot=calm()?0:(T*5)%TAU;a.f='joy'}else if(a.act==='hops'){a.hop=Math.abs(sin(T*6))*34;a.f='joy'}else if(a.act==='float')a.hop=14+sin(T*2)*6;else if(a.act==='sway')a.rot=sin(T*4)*.13}
  if(!a.item||a.act!=='walk'||d>3)if(!(a.item&&d<=3))a.sx=0;a.hop=Math.max(a.hop,sin(a.hopT*PI)*36);a.y=lerp(F.a,F.b,a.v)}for(const k in ACT)if(!L.some(c=>c.id==k))delete ACT[k]}
/* where each thing meets the floor or wall: half width, half height, centre */
const FOOT=[[54,22,-5],[86,29,0],[32,12,0],[30,11,0],[118,31,6],[56,24,-7],[42,15,-3],[28,11,0],[39,39,0],[43,15,-2],[51,14,0],[58,16,0],[50,14,0],[60,18,-2],[48,46,-6],[34,12,-3],[60,16,0],[48,48,0],[66,20,-6],[44,14,-2],[33,12,0],[27,10,0],[60,24,-8],[32,12,-2]];
const putAt=(q,F)=>{const w=DECOR[q.i].w,z=w?.92:.74+q.v*.3;return[30+q.u*340,w?vh*.43*(.32+q.v*.42):lerp(F.a,F.b,q.v),z]};
function foot(x,q,F){const[X0,Y,z]=putAt(q,F),f=FOOT[q.i];x.strokeStyle=dragF===q?'#fff':'#ffc94d';x.lineWidth=dragF===q?4.5:3;x.beginPath();x.ellipse(X0,Y+f[2]*z,f[0]*z,f[1]*z,0,0,TAU);x.stroke()}
function drawHome(x,dt){const F=fl();back(x,'burrow',S.theme);live(dt);const L=[],wall=vh*.43;const ds=v=>.74+v*.3;
 for(const q of S.put){const d=DECOR[q.i];if(d.w){x.save();x.translate(30+q.u*340,wall*(.32+q.v*.42));x.scale(.92,.92);FURN[q.i](x,T);x.restore();if(arr)foot(x,q,F)}else L.push([d.flat?-1:lerp(F.a,F.b,q.v),()=>{const X0=30+q.u*340,Y=lerp(F.a,F.b,q.v);x.save();x.translate(X0,Y+(dragF===q?-10:0));const z=ds(q.v);x.scale(z,z);if(!d.flat)el(x,'rgba(30,15,50,.16)',0,1,42,9);FURN[q.i](x,T);x.restore()}])}
 if(arr)for(const q of S.put)if(!DECOR[q.i].w)L.push([DECOR[q.i].flat?-.5:lerp(F.a,F.b,q.v)-1,()=>foot(x,q,F)]);
 const l=lead(S);for(const c of shown()){const a=ACT[c.id];if(!a)continue;const u=a.item&&DECOR[a.item.i].u;L.push([a.y+(u==='peek'?-3:a.item?2:0),()=>{const o=asO(c),z=(c===l?.86:.6)*ds(a.v)*(c.s===36?1.15:1);drawC(x,o,a.x+(a.sx||0)*ds(a.v),a.y,z,{t:T+c.id*1.7,f:a.f,lx:a.lx,wk:a.wk,hop:a.hop/z*.75,rot:a.rot,arm:a.f==='joy'?1:0,sq:a.hopT>.8?-.15:0});if(a.f==='sleep'){x.fillStyle='#fff';x.font=FN(14);x.fillText('z',a.x+26,a.y-62*z-((T*12)%16))}}])}
 if(S.vis)L.push([F.a+4,()=>drawFolk(x,S.vis.w,352,F.a+16,.78,{t:T,wave:1})]);
 L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());const g=x.createLinearGradient(0,vh-190,0,vh);g.addColorStop(0,'rgba(29,20,48,0)');g.addColorStop(1,'rgba(29,20,48,.6)');x.fillStyle=g;x.fillRect(-O,vh-190,400+2*O,190)}
/* ---------- the map ---------- */
SC.map=(x,h)=>{x.fillStyle=grad(x,h,'#1b1446','#5a4a9c','#9fbff0','#e8a07a','#4f7a63','#58b4c8','#7cc27a','#8fcf82');x.fillRect(0,0,400,h);
 for(let i=0;i<34;i++)star(x,rgba('#fff2c0',.3+.3*sin(i)),(i*71)%400,(i*37)%(h*.27),2+i%3,.4,4);hill(x,'#6e8fd0',h*.36,10,.02,1,h);for(let i=0;i<5;i++)cloudP(x,'rgba(255,255,255,.8)',(i*97+0)%460-30,h*(.385+(i%2)*.03),.8);hill(x,'#b8656a',h*.45,12,.018,2,h);hill(x,'#8f4a5e',h*.49,9,.03,4,h);hill(x,'#47705a',h*.55,9,.02,1,h);for(let i=0;i<6;i++)shroom(x,20+i*72,h*(.6+(i%2)*.03),.6,['#a86a9e','#dba02f'][i%2]);hill(x,'#f0dba6',h*.645,6,.02,1,h);hill(x,'#55bcd4',h*.665,5,.03,2,h);for(let i=0;i<7;i++)cv(x,'rgba(255,255,255,.5)',3,(i*61+0)%420-20,h*(.68+(i%3)*.02),(i*61+0)%420-8,h*(.68+(i%3)*.02)-6,(i*61+0)%420+6,h*(.68+(i%3)*.02));hill(x,'#8bcb80',h*.745,7,.02,0,h);hill(x,'#74b96c',h*.83,8,.018,2,h);for(let i=0;i<8;i++)tree(x,(i*53+20)%400,h*(.79+(i%3)*.05),.5,['#4f9c62','#62ac5e'][i%2]);};
const LAMPS=[[-43,-64],[-16,-60],[-24,-92],[24,-92],[16,-60],[43,-64]],lantern=(x,X,Y,c)=>{ln(x,'#ffe9bd',2,X,Y-15,X,Y-9);rr(x,'#ffe9bd',X-8.5,Y-10,17,21,6);rr(x,c||'#6d5a7e',X-6,Y-6.5,12,14,4);if(c)el(x,'#fff',X,Y+1,2.6,4);else el(x,'#a792b8',X,Y+1,2,3)};
const MP=[[.27,.885],[.72,.8],[.27,.7],[.72,.6],[.27,.5],[.72,.405],[.27,.325],[.6,.24]];
function drawMap(x){back(x,'map');for(let i=0;i<8;i++)star(x,rgba('#fff2c0',.5+.4*sin(T*2+i)),(i*71+30)%400,(i*37)%(vh*.27),3+i%3,.4,4);for(let i=0;i<5;i++)cv(x,'rgba(255,255,255,.6)',3,(i*81+T*6)%420-20,vh*(.68+(i%3)*.02),(i*81+T*6)%420-8,vh*(.68+(i%3)*.02)-6,(i*81+T*6)%420+6,vh*(.68+(i%3)*.02));
 const P2=MP.map(p=>[p[0]*400,p[1]*vh]);for(let i=0;i<7;i++){const[a,b]=P2[i],[c,d]=P2[i+1],op=i<S.open-1||i===6&&lit(S)>0;x.setLineDash(op?[]:[2,16]);cv(x,op?'#fff2cf':'rgba(255,255,255,.55)',op?11:6,a,b,(a+c)/2+(i%2?-60:60),(b+d)/2+14,c,d)}x.setLineDash([]);
 const tx=P2[7][0],ty=P2[7][1]-28*u2();if(S.fin||lit(S)){x.globalCompositeOperation='lighter';glowAt(x,'#ffc94d',tx,ty-50,60+lit(S)*17+(S.fin?50:0),.5);x.globalCompositeOperation='source-over'}bl(x,'#5a4038',tx-20,ty+20,tx-13,ty-46,tx+13,ty-46,tx+20,ty+20);for(const[a,b,r]of[[0,-86,34],[-34,-62,27],[34,-62,27],[0,-56,32]])el(x,S.fin?'#d9b84a':mix('#3d5a5c','#7fb36a',lit(S)/6),tx+a,ty+b,r);for(let i=0;i<6;i++){const[a,b]=LAMPS[i],lx=tx+a,ly=ty+b,on=S.lamp[i];if(on)glowAt(x,GLOW[i],lx,ly,26,.9);lantern(x,lx,ly,on?GLOW[i]:null)}
 const pe=shown();for(let i=0;i<Math.min(S.open,pe.length);i++){const c=pe[i],p=P2[i];drawC(x,asO(c),p[0]+(p[0]>200?-78:78)+sin(T*.6+i)*8,p[1]+16,.4,{t:T+i,wk:T*6,lx:cos(T*.6+i)})}
 for(let i=S.open;i<7;i++){const p=P2[i];for(let k=0;k<3;k++)cloudP(x,`rgba(226,214,240,${.5+k*.12})`,p[0]+(k-1)*46+sin(T*.5+i+k)*6,p[1]+(k%2)*14-6,.95)}
 const gr=x.createLinearGradient(0,vh-60,0,vh);gr.addColorStop(0,'rgba(29,20,48,0)');gr.addColorStop(1,'rgba(29,20,48,.5)');x.fillStyle=gr;x.fillRect(-O,vh-60,400+2*O,60)}
function nodes(){const n=$('nodes');n.replaceChildren(...MP.map((p,i)=>{const tr=i===7,op=i<S.open,can=i===S.open&&canOpen(S),big=tr&&(lit(S)===6&&S.open===7&&!S.fin||[0,1,2,3,4,5].some(k=>canLight(S,k)));return h('button',{cls:'node'+(tr?' tree'+(big?' can':''):op?'':can?' can':' lock'),css:`left:calc(50% + ${(p[0]-.5)*400/u2()}px);top:${p[1]*100}%`,on:()=>{sfx.tap();i===0?home():open('place',i)}},tr?'The Great Tree':PLACES[i].n,tr?h('small',{},S.fin?'Awake':lit(S)+' of 6 lit'):op?i===0?h('small',{},'Go home'):null:i===S.open?h('small',{},can?'Ready to open':num(PLACES[i].cost)+' pips'):h('small',{},'Further up'))}))}
function mapView(){arr=false;closeSheet(1);view='map';nodes();ui()}
/* ---------- sheets ---------- */
function open(n,a){sheetN=n;sheetA=a;const s=$('sheet');s.hidden=true;$('tabs').replaceChildren();$('tabs').hidden=true;s.className=n==='crew'||n==='burrow'?'tabbed':'';PANEL[n](a);$('scrim').hidden=false;void s.offsetWidth;s.hidden=false;$('body').scrollTop=0}
function redo(){if(!sheetN)return;const t=$('body').scrollTop,sw=[...document.querySelectorAll('.sw')].map(e=>e.scrollLeft);PANEL[sheetN](sheetA);$('body').scrollTop=t;document.querySelectorAll('.sw').forEach((e,i)=>e.scrollLeft=sw[i]||0);ui();if(view==='map')nodes()}
function closeSheet(q){if(!sheetN)return;if(sheetN==='ending'){S.end=1;store()}sheetN=null;$('sheet').hidden=$('scrim').hidden=true;if(!q){goals();ui();if(view==='map')nodes()}}
$('scrim').addEventListener('click',()=>{sfx.tap();closeSheet()});
const backSheet=()=>sheetN==='creature'?open('crew',0):sheetN==='kind'?open('crew',1):closeSheet();
$('shx').addEventListener('click',()=>{sfx.tap();backSheet()});
const title=t=>$('sht').textContent=t,fill=(...c)=>$('body').replaceChildren(...c.flat().filter(q=>q!=null&&q!==false)),tabs=(a,i)=>{const t=$('tabs');t.hidden=false;t.replaceChildren(...a.map((n,k)=>h('button',{'aria-pressed':String(k===i),on:()=>{sfx.tap();open(sheetN,k)}},n)))};
const paid=()=>{sfx.coin();goals();store();redo()};
let eggSel=-1,vi=-1,vm=[],resetAsk=0;
const PANEL={
 eggs(){title('Eggs');const top=S.open-2;if(eggSel<0||eggSel>top)eggSel=top;fill(EGGS.map((e,k)=>{const op=eggOpen(S,k);if(!op)return k===top+1?h('div',{cls:'row',css:'opacity:.75'},eggPic(k),h('div',{cls:'t'},h('b',{},e.n),h('span',{cls:'dim'},'Open '+PLACES[k+1].n+' to find these'))):null;const have=S.eggs[k],o=(l=>S.pityL[k]+1>=LEGAT?l.map((_,i)=>i===5?100:0):S.pity[k]+1>=RAREAT?l.map((v,i)=>i>3?v/(l[4]+l[5])*100:0):l)(odds(S,k)),sel=k===eggSel;
  return h('div',{cls:'row',css:'flex-wrap:wrap'},eggPic(k),h('button',{cls:'t',css:'text-align:left;min-height:48px','aria-expanded':String(sel),on:()=>{sfx.tap();eggSel=k;redo()}},h('b',{},e.n+(have?` (${have} waiting)`:'')),h('span',{cls:'dim'},sel?'Chances for each kind are below':wd('Tap to see the chances'))),have?btn('Hatch',()=>hatchView(k),'g'):h('button',{cls:'btn',disabled:S.pips<e.cost,on:()=>{if(buyEgg(S,k)){sfx.coin();store();hatchView(k)}}},cost(e.cost)),
   sel?h('div',{css:'flex-basis:100%'},h('div',{cls:'grid'},[0,1,2,3,4,5].map(i=>{const s=k*6+i,b=S.book[s];return h('button',{cls:'card r'+rarOf(s),css:'min-height:0'+(S.wish===s?';border-color:#ef6a7f':''),'aria-label':(b?NAMES[s]:'Not met yet')+', make a wish',on:()=>{S.wish=S.wish===s?-1:s;sfx.goal();store();redo()}},thumb({s,st:b?2:2},52,b?{}:{sil:'#b9a88e'}),h('small',{},b?NAMES[s]:'Not met yet'),h('b',{},o[i].toFixed(1)+'%'))})),
    h('p',{cls:'dim',css:'margin:8px 0 0'},(S.wish>=0&&kindOf(S.wish)===k?'Your wish makes that kind nearly twice as likely. ':wd('Tap')+' a kind to wish for it. That makes it nearly twice as likely. ')+`A rare or better is certain within ${RAREAT-S.pity[k]} more ${RAREAT-S.pity[k]===1?'egg':'eggs'}, a legendary within ${LEGAT-S.pityL[k]}. 1 in ${COAT} comes in a twilight coat.`)):null)}),h('p',{cls:'dim'},'Eggs only ever cost pips you earn by playing.'))},
 crew(i=0){title(i===2?'Glowing forms':i?'The book':`Creatures (${S.cr.length})`);tabs(['Mine','Book','Glow'],i);
  if(!i){const l=lead(S),b=buddies(S),o=S.cr.slice().sort((p,q)=>(q===l)-(p===l)||b.includes(q)-b.includes(p)||(stageOf(p)===3)-(stageOf(q)===3)||q.t-p.t||p.s-q.s);fill(h('p',{cls:'dim'},wd('Tap one to play together. Friends marked "along" grow with you.')),h('div',{cls:'grid'},o.map(c=>h('button',{cls:'card r'+rarOf(c.s)+(c===l?' on':''),on:()=>{sfx.pet();open('creature',c.id)}},thumb(asO(c),74),nm(c),h('small',{},c.t?TIERN[c.t]:STAGE[stageOf(c)]+(c===l?', lead':b.includes(c)?', along':'')),c.t||stageOf(c)===3?null:bar(c.g/need(c))))))}
  else if(i===1){const q=[];for(let k=0;k<6;k++){let n=0;for(let j=0;j<6;j++)if(S.book[k*6+j])n++;q.push(h('div',{css:'display:flex;align-items:center;gap:8px;margin:8px 0 6px'},eggPic(k,34),h('b',{css:'flex:1;font-size:17px'},`${PLACES[k+1].n}: ${n} of 6`),pageDone(S,k)?btn('Claim',()=>{const g=claimPage(S,k);rain(40);toast(['Page complete! ',cost(g),' and 2 eggs'],2.4);paid()},'g'):S.pages[k]?h('span',{cls:'tag r1'},'Complete'):null),h('div',{cls:'grid'},[0,1,2,3,4,5].map(j=>{const s=k*6+j,b=S.book[s];return b?h('button',{cls:'card r'+rarOf(s),on:()=>{sfx.pet();open('kind',s)}},thumb({s,st:b[1]?3:1,t:b[3]?2:b[2]?1:0},70),NAMES[s],h('small',{},b[3]?'Aurora':b[2]?'Glowing':b[1]?'Grown':'Met')):h('div',{cls:'card un'},thumb({s,st:3},70,{sil:'#bfae92'}),'Not met',h('small',{},RAR[rarOf(s)]))})))}if(S.book[36])q.unshift(h('div',{cls:'row'},thumb({s:36,st:3},70),h('div',{cls:'t'},h('b',{},'Everglow'),h('span',{cls:'dim'},LORE[36]))));fill(q)}
  else{const t=trios(S).slice(0,24);fill(h('p',{},'Three fully grown creatures of one kind can combine into one glowing creature. Three glowing ones make an aurora.'),t.length?t.map(q=>h('div',{cls:'row'},thumb({s:q.s,st:3,t:q.t},66),h('div',{cls:'t'},h('b',{},(q.t?'Glowing ':'')+NAMES[q.s]),h('span',{cls:'dim'},`${Math.min(3,q.c.length)} of 3 ${q.t?'glowing':'grown'}`),bar(q.c.length/3)),btn('Combine',()=>combineView(q.s,q.t),'',q.c.length<3))):h('p',{cls:'dim'},'Nobody is fully grown yet. Keep playing together.'))}},
 creature(id){const c=by(S,id);if(!c)return open('crew',0);const st=stageOf(c),q=trios(S).find(t=>t.s===c.s&&t.t===c.t);title(nm(c));fill(h('div',{css:'display:flex;gap:12px;align-items:center'},thumb(asO(c),124,{f:'joy'}),h('div',{css:'flex:1'},rtag(c.s),h('p',{css:'margin:6px 0 2px'},(c.t?TIERN[c.t]+' ':STAGE[st]+' ')+NAMES[c.s]+(c.m?' in a twilight coat':'')),h('p',{cls:'dim',css:'margin:0'},`${PERS[c.p].n}. ${PERS[c.p].d} Loves ${GAMES[PERS[c.p].fav].n.toLowerCase()}.`))),c.t||st===3?null:h('div',{css:'margin:8px 0'},bar(c.g/need(c)),h('span',{cls:'dim'},`Next: ${STAGE[st+1]}`)),h('p',{},LORE[c.s]),h('label',{cls:'dim'},'Name',h('input',{type:'text',maxLength:12,value:c.n||'',placeholder:NAMES[c.s],oninput:e=>{c.n=e.target.value.trim().slice(0,12)||undefined;title(nm(c))},onchange:()=>{store();ui()}})),h('div',{cls:'two'},btn('Play together',()=>{setLead(c.id);closeSheet();if(view!=='home')home()},'g',c===lead(S)),btn('Combine',()=>combineView(c.s,c.t),'',!(q&&q.c.length>2&&c.s<36))))},
 kind(s){const b=S.book[s];title(NAMES[s]);fill(h('div',{css:'display:flex;justify-content:space-between'},[0,1,2,3].map(i=>thumb({s,st:i},76,i&&!b[1]&&i>1?{sil:'#bfae92'}:{}))),h('p',{},rtag(s),' '+LORE[s]),h('div',{css:'display:flex;gap:8px;justify-content:center;background:#2b1f52;border-radius:18px;padding:8px;margin-bottom:12px'},thumb({s,t:1},96,b[2]?{}:{sil:'#4a3b78'}),thumb({s,t:2},96,b[3]?{}:{sil:'#4a3b78'}),thumb({s,st:3,m:1},96,b[4]?{}:{sil:'#4a3b78'})),h('p',{cls:'dim'},`Glowing: ${b[2]?'found':'not yet'}. Aurora: ${b[3]?'found':'not yet'}. Twilight coat: ${b[4]?'found':'not yet'}.`),btn(S.wish===s?'Stop wishing for this one':'Wish for this one (nearly twice as likely)',()=>{S.wish=S.wish===s?-1:s;store();redo()},'p w'))},
 burrow(i=0){title(i===0?'Care kit':i===1?'Things for the burrow':'Rooms');tabs(['Care kit','Things','Rooms'],i);
  if(!i)fill(UPS.map(u=>{const c=upCost(S,u.id),L=S.up[u.id];return h('div',{cls:'row'},h('div',{cls:'t'},h('b',{},u.n+(L?` ${L}`:'')),h('span',{cls:'dim'},u.d),bar(L/u.cost.length,'#ffc94d')),c?h('button',{cls:'btn',disabled:S.pips<c,'aria-label':'Buy '+u.n,on:()=>{if(buyUp(S,u.id)){sfx.stage();burst(200,200,20);paid()}}},cost(c)):h('span',{cls:'tag r1'},'Full'))}));
  else if(i===1)fill(h('p',{},`Cosy score ${cosy(S)}: every quick game pays ${cosyPct(S)}% more. Creatures use what you put out.`),btn('Arrange the burrow',()=>{closeSheet();home();arr=true;ui()},'p w'),h('div',{css:'height:12px'}),DECOR.map((d,k)=>{const own=S.own[k],put=S.put.find(p=>p.i===k);if(d.c<0&&!own)return null;return h('div',{cls:'row'},pic(64,60,x=>{x.translate(32,d.w?(k===4?22:28):52);x.scale(k===4?.27:.46,k===4?.4:.46);FURN[k](x,1)}),h('div',{cls:'t'},h('b',{},d.n),h('span',{cls:'dim'},`Cosy +${d.p}`)),own?btn(put?'Put away':'Put out',()=>{if(put)S.put=S.put.filter(p=>p!==put);else S.put.push({i:k,u:.2+Math.random()*.6,v:d.w?Math.random()*.6:.1+Math.random()*.5});sfx.place();store();redo()},'p'):h('button',{cls:'btn',disabled:S.pips<d.c,'aria-label':'Buy '+d.n,on:()=>{if(S.pips<d.c)return;S.pips-=d.c;S.own[k]=1;S.put.push(spot(k));S.stat.dec++;sfx.place();toast(d.n+' is in the burrow');paid()}},cost(d.c)))}));
  else fill(THEMES.map((t,k)=>h('div',{cls:'row'},pic(84,60,x=>{x.save();x.beginPath();x.roundRect(0,0,84,60,12);x.clip();x.scale(.21,.21);x.translate(0,-40);SC.burrow(x,640,rng(5),k);x.restore()}),h('div',{cls:'t'},h('b',{},t.n)),S.themes[k]?btn(S.theme===k?'In use':'Use',()=>{S.theme=k;sfx.place();store();redo()},'p',S.theme===k):h('button',{cls:'btn',disabled:S.pips<t.c,'aria-label':'Buy '+t.n,on:()=>{if(S.pips<t.c)return;S.pips-=t.c;S.themes[k]=1;S.theme=k;sfx.stage();paid()}},cost(t.c)))))},
 board(){title('The board');fill(h('div',{cls:'row',css:'background:#ffeec2'},icon('ribbon',46),h('div',{cls:'t'},h('b',{},'The fair'),h('span',{cls:'dim'},S.fair?'Three quick games in a row for a ribbon. It waits for you.':`Comes back after ${S.fairAt-S.cares>1?S.fairAt-S.cares+' more games':'one more game'}.`),h('span',{cls:'dim',css:'display:block'},`Gold ${S.rib[2]}, silver ${S.rib[1]}, bronze ${S.rib[0]}`)),S.fair?btn('Join',startFair,'g'):null),h('p',{css:'margin:10px 0 6px'},'Requests from computer-played neighbours. Take as long as you like.'),S.req.map((q,i)=>{const d=reqDone(S,q),ok=d>=q.n;return h('div',{cls:'row'},folkPic(q.w,48),h('div',{cls:'t'},h('b',{},reqText(q)),h('span',{cls:'dim'},FOLK[q.w].n+` (${d} of ${q.n})`),bar(d/q.n)),h('button',{cls:'btn'+(ok?' g':''),disabled:!ok,'aria-label':'Claim reward',on:()=>{if(claimReq(S,i)){burst(200,240,20,'pip');paid()}}},cost(q.pay)))}))},
 place(i){const s=$('sheet');s.className='short';if(i===7){title('The Great Tree');const all=lit(S)===6;fill(h('p',{},S.fin?'Every lantern is lit and Everglow is awake. Each lantern still pays you 5% more.':'Each lantern needs a glowing creature from one kind of egg. It only lends its light, so it stays with you. With every lantern the quick games pay 5% more.'),h('div',{id:'lamps'},[0,1,2,3,4,5].map(k=>h('div',{cls:'row',css:'margin:0;padding:8px 7px;gap:5px'},eggPic(k,32),h('div',{cls:'t'},h('b',{css:'font-size:14px'},EGGS[k].n.replace(' egg',''))),S.lamp[k]?h('span',{cls:'tag r3'},'Lit'):btn('Light',()=>{S.lamp[k]=1;const g=give(S,lampPay[k]);sfx.glow();closeSheet();burst(MP[7][0]*400,MP[7][1]*vh-80,40,'star',[GLOW[k],'#fff']);toast([`Lantern lit! `,cost(g)],2.2);goals();store();ui();nodes()},'',!canLight(S,k))))),S.fin?null:btn(all?S.open===7?'Wake whoever sleeps here':'Open Starfall peak first':'Light all six to wake the sleeper',()=>startGate(5),'w',!(all&&S.open===7)));return}
  const p=PLACES[i],op=i<S.open;title(p.n);if(op)fill(h('p',{},p.d),p.games.map(g=>h('div',{cls:'row'},icon(g,40),h('div',{cls:'t'},h('b',{},GAMES[g].n),h('span',{cls:'dim'},`Level ${mlv(S,g)}: +${mlv(S,g)*5}% pips`)),btn('Play',()=>startGame({id:g,v:nextVar(S,g)}),'g'))),i>0?h('div',{cls:'row'},eggPic(i-1,44),h('div',{cls:'t'},h('b',{},EGGS[i-1].n)),btn('See eggs',()=>{eggSel=i-1;open('eggs')},'p')):null);
  else if(i===S.open)fill(h('div',{css:'display:flex;gap:12px;align-items:center'},pic(130,100,x=>{x.translate(65,54);x.scale(.31,.31);drawKeeper(x,i-2,0,0,.1,{t:1})}),h('p',{css:'flex:1'},`${KEEPERS[i-2]} fell asleep across the path. Tickle them awake and ${p.n} opens for good. Trying again is free.`)),h('p',{cls:'dim'},`Needs ${num(p.cost)} pips. You have ${num(S.pips)}. Opens a new game and a new egg.`),btn(['Wake '+KEEPERS[i-2]+' ',cost(p.cost)],()=>startGate(i-2),'w',!canOpen(S)));
  else fill(h('p',{},'Clouds cover this part of the path. Open '+PLACES[S.open].n+' first.'))},
 visitor(){const V=S.vis;if(!V)return closeSheet();const f=FOLK[V.w];title(f.n);const th=V.has[vi],mine=vm.map(i=>by(S,i)).filter(Boolean),j=th?judge(S,th,mine):null;
  fill(h('div',{id:'say'},folkPic(V.w,64),h('p',{},!j||j.r==='none'?f.hi:j.r==='low'?f.no:j.r==='over'?'That is far too generous. Keep some back!':f.yes)),h('p',{cls:'dim',css:'margin:6px 0 2px'},`${f.n} is a computer-played visitor and loves ${PLACES[f.fav+1].n.replace(/^The /,'the ')} creatures. Choose who you would like to meet.`),h('div',{cls:'sw'},V.has.map((c,i)=>h('button',{cls:'card r'+rarOf(c.s)+(i===vi?' on':''),'aria-pressed':String(i===vi),on:()=>{sfx.pet();vi=i;redo()}},thumb(asO(c),70),NAMES[c.s],h('small',{},S.book[c.s]?STAGE[stageOf(c)]:'New to you')))),
   th?[h('p',{cls:'dim',css:'margin:2px 0'},'Now choose who would like to go. The pointer needs to sit in the green.'),h('div',{cls:'meter'},h('i',{css:`left:${clamp(j.pos,2,98)}%`})),h('div',{cls:'sw'},S.cr.filter(c=>c.s<36).sort((a,b)=>a.t-b.t||worth(a)-worth(b)).map(c=>{const n=S.cr.filter(q=>q.s===c.s).length;return h('button',{cls:'card r'+rarOf(c.s)+(vm.includes(c.id)?' on':''),'aria-pressed':String(vm.includes(c.id)),on:()=>{sfx.tap();vm=vm.includes(c.id)?vm.filter(q=>q!==c.id):[...vm,c.id];redo()}},thumb(asO(c),70),nm(c),h('small',{},c.t?(c.t===2?'Aurora':'Glowing'):n>1?`One of ${n}`:'Your only one'))}))]:null,
   h('div',{cls:'two'},btn('Swap',()=>{const c=swap(S,vi,vm);if(!c)return;const nw=S.book[c.s];endVisit(S);vi=-1;vm=[];closeSheet(1);store();meet(c,'Say hello to '+NAMES[c.s],'Your friend waves from the path and promises to write.')},'g',!j||j.r!=='fair'),btn('Say goodbye',()=>{toast('"'+f.bye+'"');endVisit(S);vi=-1;vm=[];const g=give(S,Math.round(tier(S)*1.2));later(.4,()=>burst(330,300,10,'pip'));toast([f.n+' left you a thank-you: ',cost(g)]);closeSheet();store()},'p')))},
 menu(){title('Wickling Hollow');fill(h('div',{cls:'row'},h('div',{cls:'t'},h('b',{},'Sound')),btn(S.mute?'Off':'On',()=>{$('mute').click();redo()},'p')),h('div',{cls:'row'},h('div',{cls:'t'},h('b',{},'Calmer pictures'),h('span',{cls:'dim'},'Less shaking, spinning and confetti')),btn(calm()?'On':'Off',()=>{S.calm=S.calm?0:1;store();redo()},'p',mq.matches)),h('p',{},'Pick one of the three cards to play a quick game. Stars earn pips and help creatures grow. Three grown ones of a kind combine into a glowing one, and glowing ones light the Great Tree.'),h('p',{cls:'dim'},`Little finds: after a game with 2 or 3 stars there is a ${Math.round(FINDP*100)} in 100 chance that a creature brings something back, and it always happens within ${FINDMAX} such games. Of 100 finds, about ${FINDS[0].w} are pips, ${FINDS[1].w} growing biscuits and ${FINDS[2].w} an egg. When nobody along can grow any more, biscuits are left out: about ${Math.round(FINDS[0].w/(FINDS[0].w+FINDS[2].w)*100)} are pips and ${Math.round(FINDS[2].w/(FINDS[0].w+FINDS[2].w)*100)} an egg. Every egg shows its own chances on the Eggs page.`),h('p',{cls:'dim'},'Creatures are always fine when you are away. On a keyboard, use the arrow keys to move and Space to press.'),h('p',{cls:'dim'},stored?'Progress is saved on this device.':'This browser is not letting the game save, so progress lasts until you close it.'),resetAsk?h('div',{cls:'row',css:'flex-wrap:wrap'},h('div',{cls:'t',css:'flex-basis:100%'},h('b',{},'Start again from the first egg?'),h('span',{cls:'dim'},'This removes every creature and all progress. It cannot be undone.')),btn('Keep playing',()=>{resetAsk=0;redo()},'g'),btn('Start again',()=>{resetAsk=0;const m=S.mute,c=S.calm;S=fresh();S.mute=m;S.calm=c;arr=false;dragF=null;FA=null;off=[];shownP=0;eggSel=-1;for(const k in ACT)delete ACT[k];fillReq(S);store();closeSheet(1);hatchView(0)},'p')):btn('Start again',()=>{resetAsk=1;redo();$('body').scrollTop=9999},'p w'))},
 away(g){title('They are pleased to see you');fill(h('div',{css:'display:flex;justify-content:center'},shown().slice(0,4).map(c=>thumb(asO(c),84,{f:'joy',arm:1}))),h('p',{css:'text-align:center'},'While you were out, everyone played, napped and tidied up a few pips for you.'),h('div',{id:'earn'},icon('pip',34),'+'+num(g)),btn('Hello, everyone',()=>{sfx.coin();burst(200,300,20,'heart',['#f0506e','#ff8fae']);closeSheet();for(const k in ACT)ACT[k].hopT=1},'w'))},
 ending(){title('The hollow is glowing');fill(h('div',{css:'display:flex;justify-content:center;background:#2b1f52;border-radius:18px;padding:8px'},shown().slice(0,4).map(c=>thumb(asO(c),80,{f:'joy',arm:1}))),h('p',{css:'margin-top:10px'},'Everglow had been dreaming in the Great Tree for a hundred years, waiting for enough light to wake up to. You brought it, one small game at a time.'),h('p',{},`Together you played ${S.cares} games, hatched ${S.hatched} eggs, met ${kinds(S)} kinds and made ${S.stat.glow} of them glow.`),h('p',{cls:'dim'},'Still to find: '+(36-Object.keys(S.book).filter(k=>k<36).length)+' kinds, the twilight coats, and the aurora forms made from three glowing creatures.'),btn('Go home with Everglow',()=>{closeSheet();home()},'w'))}};
function spot(k){const d=DECOR[k];let b=null,bs=-1;for(let n=0;n<24;n++){const q={i:k,u:.08+Math.random()*.84,v:d.w?Math.random()*.7:Math.random()*.55};if(d.w&&Math.abs(q.u-.79)<.2)continue;const m=Math.min(9,...S.put.filter(p=>!!DECOR[p.i].w===!!d.w).map(p=>Math.hypot(p.u-q.u,(p.v-q.v)*.5)));if(m>bs){bs=m;b=q}}return b||{i:k,u:.5,v:.3}}
/* ---------- playing a mini-game ---------- */
function startGame(o,ex={}){arr=false;closeSheet(1);const l=lead(S);G=setUp(S,o.id,o.v,ex.L,ex.tries);G.gold=o.gold;GO=asO(l);fitSpots(G,GO);P={per:l.p,sq:0};G.end=0;view='game';RV=null;parts.length=0;Q.length=0;inp.d=false;inp.x=200;inp.y=o.id==='surf'||o.id==='bounce'?480:380;$('hint').textContent=wd(GAMES[o.id].v[o.id==='giant'?0:o.v]);sawVar(S,o.id,o.v);if(o.id==='giant')S.last.giant=0;ui()}
function startFair(){/* the round so far is kept in the save, so leaving or reloading never loses a star */
 FA=S.fp||(S.fp={l:fairGames(S),i:0,st:0});sfx.goal();startGame(FA.l[FA.i]);toast(`The fair! Game ${FA.i+1} of 3`+(FA.i?`. ${FA.st} ${FA.st===1?'star':'stars'} so far`:''),1.4)}
function startGate(k){const t=S.tr&&S.tr[k]||0;startGame({id:'giant',v:k},{L:0,tries:t});G.gate=k}
const party=()=>[lead(S),...buddies(S)].slice(0,5);
const WORDS=['Lovely','Great','Super','Wonderful'];
function onEv([k,x,y,n]){const Y=y+oy;if(k==='good'){sfx.good(n);burst(x,Y,4,'star',CF,120);P.f='joy';P.ft=.35;P.sq=-.16;if(n>0&&n%5===0)word(n+' in a row',x>300?300:x<100?100:x,Y-34,'#ffe08a',20)}
 else if(k==='perfect'){sfx.perfect(n);burst(x,Y,8);word(pick(WORDS)+'!',clamp(x,70,330),Y-30,'#ffe08a',24);P.f='joy';P.ft=.6;P.sq=-.25;hold=calm()?0:.045;P.j=1}
 else if(k==='pause'){sfx.near();P.f='blep';P.ft=.8;P.sq=.12;word('Not that one',clamp(x,80,320),Y-150,'#fff',19)}
 else if(k==='bad'){sfx.bad();P.f='blep';P.ft=.5;P.sq=.2;shake=calm()?0:.16;word('Oops',clamp(x,60,340),Y-24,'#ffd0d8',18)}
 else if(k==='near'){sfx.near();word('So close!',clamp(x,70,330),Y-30,'#fff',21);P.f='wow';P.ft=.5}
 else if(k==='bump'){sfx.near();P.f='wow';P.ft=.5}
 else if(k==='miss'){tone(300,.1,'sine',.08,.8);if(G.id==='toss')word('Fetched it!',200,Y-20,'#fff',17)}
 else if(k==='rub'){sfx.rub();if(Math.random()<.4)part('bub',x+(Math.random()-.5)*50,Y+(Math.random()-.5)*40,(Math.random()-.5)*40,-50,.9,4+Math.random()*8,'#b8ecf8')}
 else if(k==='soft'){sfx.soft(n);part('heart',x+(Math.random()-.5)*80,Y-30,0,-50,1,8,'#ff9db5')}
 else if(k==='whoa'){sfx.near();word('Whoa, gently',clamp(x,80,320),Y-60,'#ffd0d8',19);P.f='wow';P.ft=.6}
 else if(k==='note')sfx.note(n);else if(k==='swish')sfx.swish();else if(k==='throw')tone(280,.2,'sine',.16,2.2);else if(k==='turn')tone(660,.12,'sine',.12);else if(k==='next'){sfx.goal();burst(x,Y,14);word('And another',200,Y,'#ffe08a',22)}
 if(G.id==='giant'&&(k==='good'||k==='perfect')){sfx.giggle();P.j=1}}
let acc=0;
function playStep(dt){if(!G)return;if(hold>0){hold-=dt;return}acc+=dt;while(acc>=1/60){acc-=1/60;if(!G.done){stepGame(G,1/60,take());for(const e of G.ev)onEv(e);G.ev.length=0;if(G.done){G.end=T+(G.stars===3||G.win?.95:.6);if(G.id!=='giant'){if(G.stars)sfx.star(G.stars);if(G.stars===3){burst(200,oy+280,14);word('Three stars!',200,oy+230,'#ffe08a',34)}else word(G.stars?'Finished':'All quiet',200,oy+230,'#fff',30);P.f='joy';P.ft=2}else if(G.win){if(G.gate===5)S.fin=1;else openPlace(S);store();sfx.rar(3);rain(70);word('Wide awake!',200,oy+80,'#ffe08a',34)}else word('Dozed off again',200,oy+90,'#fff',28)}}else Q.length=0}
 if(G.done&&T>G.end)endGame()}
/* out: the player is going back, so a fair game is counted but the next one does not start */
function endGame(out){const g=G;G=null;Q.length=0;inp.d=false;
 if(g.id==='giant'){const k=g.gate;if(!g.win){if(g.tried)(S.tr||(S.tr={}))[k]=(S.tr[k]||0)+1;store();view='result';RV={g,miss:1};resBox([h('h2',{},g.m>.75?'So close to waking up':'Still dozing'),h('p',{},`${KEEPERS[k]} rolled over and dozed off with a smile. They sleep more lightly now, so the next try is easier.`),h('div',{cls:'two'},btn('Try again',()=>startGate(k),''),btn('Later',()=>k===5?mapView():mapView(),'p'))]);return}
  if(k===5){HV={k:6,ph:'warm',heat:0,t:0,fin:1};view='hatch';ui();return}
  rain();sfx.rar(2);store();view='result';RV={g,won:1,at:T};const p=PLACES[S.open-1];offerFirst(S,p.games[0]);const gs=goals(1);resBox([h('h2',{},p.n+' is open'),h('p',{},`${KEEPERS[k]} shuffles aside, still giggling. New game: ${GAMES[p.games[0]].n.toLowerCase()}. They also left you ${/^E/.test(EGGS[S.open-2].n)?'an':'a'} ${EGGS[S.open-2].n.toLowerCase()}.`),goalLine(gs),h('div',{cls:'two',css:'margin-top:10px'},btn('Play '+GAMES[p.games[0]].n.toLowerCase(),()=>startGame({id:p.games[0],v:0}),'g'),btn('Hatch the egg',()=>hatchView(S.open-2)))].filter(Boolean));store();return}
 if(FA){FA.st+=g.stars;FA.i++;if(g.stars)S.stat['g_'+g.id]=(S.stat['g_'+g.id]||0)+1;if(g.stars===3){S.stat['s_'+g.id]=(S.stat['s_'+g.id]||0)+1;S.three++}if(FA.i<3){store();if(out){FA=null;home();return}startGame(FA.l[FA.i]);toast(`Game ${FA.i+1} of 3. ${FA.st} ${FA.st===1?'star':'stars'} so far`,1.4);return}
  const st=FA.st;if(!st){FA=S.fp=null;store();return quiet(null)}const r=fairEnd(S,st);FA=null;view='result';RV={g,fair:r.r,at:T};if(r.r===2)rain(50);sfx.rar(r.r);const gs=goals(1);store();resBox([h('h2',{},['Bronze','Silver','Gold'][r.r]+' ribbon'),h('p',{},`${st} of 9 stars. ${r.r===2?'The whole hollow cheered.':r.r===1?`${8-st===1?'One more star':'Two more stars'} would make gold.`:'Everyone loved it. Six stars wins silver.'}`),h('div',{id:'earn'},icon('pip',34),'+'+num(r.pips),r.egg>=0?eggPic(r.egg,40):null),goalLine(gs),h('div',{css:'height:10px'}),btn('Back home',home,'w')].filter(Boolean));return}
 if(!g.stars)return quiet(g);
 const l=lead(S),was=stageOf(l),r=care(S,g.id,g.stars,g.gold);const gs=goals(1);off=offersFor(S);view='result';const up=r.grew.filter(q=>q.b>q.a),lu=up.find(q=>q.c===l);RV={g,r,l,was:lu?was:null,at:T,up,stars:g.stars,sh:0};resCare(r,g,l,up,gs);if(S.vis&&S.cares===S.visAt)later(1.6,()=>{if(!S.vis)return;sfx.knock();toast(FOLK[S.vis.w].n+' is knocking at the burrow')});store()}
/* Nobody touched anything: no star, nothing used up, and a friendly way back in. */
function quiet(g){view='result';RV={g:g||{id:'feed'},at:T};const l=lead(S);resBox([h('h2',{},'A quiet moment'),h('p',{},g?`${nm(l)} waited beside you. Whenever you are ready, ${GAMES[g.id].n.toLowerCase()} is still here.`:'The fair will still be here whenever you are ready.'),h('div',{cls:'two'},g?btn('Play again',()=>startGame({id:g.id,v:g.v,gold:g.gold}),'g'):btn('Join the fair',startFair,'g'),btn('Home',home,'p'))])}
function resBox(c){$('res').replaceChildren(...c);ui()}
function resCare(r,g,l,up,gs){const sh=r.grew.slice(0,4),e=h('div',{id:'earn'},icon('pip',34),h('span',{},'+0')),nxt=S.eggs.findIndex(Boolean),tri=trios(S).find(t=>t.c.length>2&&!t.t&&up.some(q=>q.c.s===t.s&&q.b===3));
 const big=up.find(q=>q.b===3)||up[0],T1=big?big.b===3?`${nm(big.c)} is fully grown`:big.b===2?`${nm(big.c)} is growing up fast`:`${nm(big.c)} is now a sprout`:['','Nice try','Well played','Wonderful'][g.stars];
 const rows=sh.map(q=>{const b=h('i',{css:`width:${q.from*100}%`});setTimeout(()=>b.style.width=q.to*100+'%',60);return h('div',{cls:'gr'+(q.b>q.a?' up':'')},h('span',{cls:'n'},nm(q.c)),h('span',{cls:'bar'},b),h('span',{cls:'s'},STAGE[q.b]))});
 const gt=r.got,gl=gt?h('div',{cls:'got'},gt.k==='egg'?eggPic(gt.egg,28):icon(gt.k==='treat'?'feed':'pip',26),h('span',{},`${nm(l)} found ${gt.n}`),gt.pips?h('b',{},'+'+num(gt.pips)):null):null;if(gl)later(1,()=>{sfx.goal()});
 resBox([h('h2',{},T1),e,rows,gl,goalLine(gs),r.grew.length>4?h('p',{cls:'dim',css:'margin:0'},`and ${r.grew.length-4} more`):null,h('div',{css:'height:12px'}),tri?btn('Combine three '+NAMES[tri.s]+'s',()=>combineView(tri.s,tri.t),'w'):h('div',{cls:'needs'},off.map(o=>needBtn(o,lead(S)))),h('div',{cls:'two',css:'margin-top:6px'},btn('Home',home,'p'),nxt>=0?btn('Hatch an egg',()=>hatchView(nxt)):btn('Eggs',()=>{home();open('eggs')},'p'))].flat().filter(Boolean));RV.e=e.lastChild;RV.n=0}
/* Warm light over the burrow wall above a result: one lantern lit for each star or ribbon step. Left out when there is no room. */
function cheer(x,n,low){const a=66*u2(),room=low-a;glowAt(x,'#ffd08a',200,low+30,150+n*32,.16+n*.09);if(room<62)return;const dip=Math.min(26,room*.2),y=q=>a+dip*4*q*(1-q),s=Math.min(1,(room-dip)/62);cv(x,'#5a3a30',3,-6,a,200,a+dip*2,406,a);if(O)for(const s of[-1,1])cv(x,'#5a3a30',3,200+s*206,a,200+s*(206+O/2),a+dip,200+s*(206+O),a-8);
 [.2,.5,.8].forEach((q,i)=>{const X=q*400,Y=y(q),on=[1,0,2][i]<n;x.save();x.translate(X,Y);x.rotate(calm()?0:sin(T*1.3+i)*.05);x.scale(s,s);if(on)glowAt(x,'#ffd27a',0,31,62,.55);ln(x,'#5a3a30',2.4,0,0,0,12);el(x,on?'#ffcf70':'#a5826c',0,31,17,18);el(x,on?'#ffe9b0':'#b5937c',0,31,8.5,17.5);rr(x,'#5a3a30',-8,10,16,5,2);rr(x,'#5a3a30',-8,47,16,5,2);x.restore()})}
function drawResult(x,dt){const v=RV,sc=v.g.id==='giant'&&v.won?PLACES[S.open-1].id:v.g.id==='giant'?v.g.gate>4?'star':PLACES[v.g.gate+1].id:PLACEOF[v.g.id]?PLACES[PLACEOF[v.g.id]].id:'nook';back(x,sc,S.theme);if(sc==='cove'||sc==='cloud'){el(x,sc==='cove'?'#f0dba6':'#fff',200,vh-$('res').offsetHeight*u2(),230+O*1.3,60)}const top=vh-$('res').offsetHeight*u2(),Y=top-20;
 if(sc==='nook')cheer(x,v.fair!=null?v.fair+1:v.stars||0,v.fair!=null?Math.max(130,Y-210*Math.min(1.25,(top-150)/175))-50:Math.max(100,Y-190*Math.min(1.25,(top-150)/175)-20)-40);
 if(v.miss){ground(x,v.g.v,Math.min(330,top-130)+146);drawKeeper(x,v.g.v,200,Math.min(330,top-130),.1,{t:T});return}if(v.won)ground(x,v.g.v+1,top-44),drawKeeper(x,v.g.v,200,top-190,1,{t:T,j:.2});
 const q=party(),t=T-(v.at??T),l=lead(S),flip=v.was!=null&&t<.85,z=Math.min(1.25,(top-150)/175);q.slice(1).forEach((c,i)=>{const o=asO(c);drawC(x,o,i%2?200+(82+i*22):200-(104+i*22),Y-8+(i>1?-14:6),z*.62,{t:T+i*2,f:'joy',arm:.5+sin(T*7+i)*.5,hop:Math.abs(sin(T*5+i))*18})});
 const o=v.l?asO(l):asO(q[0]);if(flip){o.st=v.was;if(t>.55)glowAt(x,'#fff2b8',200,Y-50*z,130*(t-.4)*2,.9)}else if(v.was!=null&&!v.done){v.done=1;const gr=stageOf(l)===3;sfx.stage();if(gr)rain(26);burst(200,Y-60*z,gr?24:12,'star');if(top>370)word(STAGE[stageOf(l)]+'!',200,Y-165*z,'#ffe08a',32);P.sq=-.5}
 drawC(x,o,200,Y,z,{t:T,f:'joy',arm:.6+sin(T*8)*.4,hop:flip?0:Math.abs(sin(T*5))*22,sq:P.sq});
 if(v.stars){rr(x,'rgba(43,29,61,.42)',96,Math.max(100,Y-190*z-20)-37,208,80,40);for(let i=0;i<3;i++){const at=.12+i*.2,on=i<v.stars,k=clamp((t-at)*7),X0=200+(i-1)*64,YY=Math.max(100,Y-190*z-20)+Math.abs(i-1)*9;star(x,'rgba(255,246,228,.28)',X0,YY,27,.52);if(on&&k>0){if(v.sh<=i){v.sh=i+1;sfx.star(i);burst(X0,YY,8)}star(x,'#d98f1e',X0,YY+2,28*(k<1?k*1.3:1),.52);star(x,'#ffc94d',X0,YY,27*(k<1?k*1.3:1),.52);star(x,'#ffe9a0',X0,YY-2,16*k,.52)}}
  if(v.n<v.r.pips){v.n=t>1.1?v.r.pips:Math.floor(v.r.pips*clamp((t-.3)/.8));v.e.textContent='+'+num(v.n)+(v.n===v.r.pips?v.g.gold?' (triple)':S.streak>1&&v.stars===3?` (streak x${S.streak})`:'':'');if(v.n===v.r.pips)sfx.coin()}}
 if(v.fair!=null){x.save();x.translate(200,Math.max(130,Y-210*z));x.scale(2.6,2.6);bl(x,['#b5714a','#8fa0b8','#e0405e'][v.fair],-9,2,-12,17,-4,12,0,4,4,12,12,17,9,2);el(x,['#d98f5e','#cfd8e6','#ffc94d'][v.fair],0,-3,12);el(x,'#fff',0,-3,7);x.restore()}}
/* ---------- hatching: warm it, watch it crack, meet someone new ---------- */
const RC=['#ffffff','#8dff9a','#7cc4ff','#ffd24a'];
function hatchView(k){if(k<0)return open('eggs');closeSheet(1);arr=false;HV={k,ph:'warm',heat:0,t:0,rot:0};view='hatch';RV=null;parts.length=0;Q.length=0;inp.d=false;ui()}
function meet(c,t,s){HV={k:Math.min(6,kindOf(c.s)),ph:'show',t:0,res:{c,isNew:true,rar:rarOf(c.s)},ti:t,su:s};view='hatch';HV.big=c.t||t?2:1;sfx.rar(c.t?3:HV.res.rar);rain(c.t?90:30);ui();hatchCard()}
function hatchStep(dt){const v=HV;v.t+=dt;while(Q.length){const i=take();if(v.ph==='warm'){if(i.d)v.heat+=Math.hypot(i.dx,i.dy)/(S.hatched?720:560);if(i.hit)v.heat+=.09;if(i.d&&(i.dx||i.dy)){v.rot=clamp((v.rot||0)+i.dx*.0035,-.3,.3);sfx.rub();if(Math.random()<.5)part('dot',inp.x+(Math.random()-.5)*50,inp.y+(Math.random()-.5)*50,0,-60,.7,5,'#ffcf6a')}}else if(i.hit&&v.ph==='crack'&&v.n>0)v.t=9;else if(i.hit&&v.ph==='burst')v.t=9}
 v.rot=(v.rot||0)*Math.exp(-5*dt);if(v.ph==='warm'){if(v.t>4)v.heat+=dt*.08;if(v.heat>=1){v.ph='crack';v.t=0;v.n=0;if(v.fin){const c=newC(S,36,{p:5});c.g=need(c);note(S,c);v.res={c,isNew:true,rar:3};S.lead=c.id}else v.res=hatch(S,v.k);if(!v.res)return home();S.show=v.res.c.id;S.showN=v.res.isNew?1:0;store()}}
 else if(v.ph==='crack'){const beat=.42;if(v.t>beat){v.t=0;v.n++;if(v.n>3){v.ph='burst';v.t=0;v.big=v.res.isNew||v.res.rar>1?1+(v.res.rar>1&&v.res.isNew?1:0):0;shake=calm()?0:v.big*.14;sfx.crack(6);burst(200,vh*.46,10+v.big*16,'star',[EGGC[v.k][0],EGGC[v.k][1],'#fff'],150+v.big*50)}else{sfx.crack(v.n);v.sq=.35;burst(200,vh*.46,4,'star',[EGGC[v.k][0],'#fff'])}}}
 else if(v.ph==='burst'&&v.t>(v.big?.75:.35)){v.ph='show';v.t=0;if(v.big)sfx.rar(Math.max(1,v.res.rar));else sfx.pet();if(v.big)rain(24+v.res.rar*20);hatchCard()}v.sq=(v.sq||0)*Math.exp(-7*dt)}
function hatchCard(){const gs=goals(1),v=HV,c=v.res.c,s=c.s,l=v.fin,more=S.eggs.findIndex((e,k)=>e&&k===v.k)>=0?v.k:S.eggs.findIndex(Boolean);const b=[h('h2',{},v.ti||(l?'Everglow is awake':NAMES[s]+(c.m?' in a twilight coat':''))),h('p',{},v.ti?null:h('span',{},rtag(s),' ',v.res.isNew?h('span',{cls:'tag',css:'background:#b8405c'},'New'):null,' ')),h('p',{},v.su||(l?LORE[36]:LORE[s]+' '+(c.t?'':'This one is '+PERS[c.p].n.toLowerCase()+'.')))];if(gs.length)b.push(goalLine(gs),h('div',{css:'height:10px'}));
 if(l)b.push(btn('Look around',()=>{store();home();open('ending')},'w'));else if(S.hatched<=1&&!v.ti)b.push(btn('Take '+NAMES[s]+' home',()=>{setLead(c.id);home()},'w'));else b.push(h('div',{cls:'two'},btn(c.t||stageOf(c)===3?'Home':'Play together',()=>{if(!c.t)setLead(c.id);home()},'g'),more>=0?btn('Hatch another',()=>{hatchView(more)}):btn('Back home',home,'p')));$('res').replaceChildren(...b);$('res').hidden=false;$('hud').style.visibility='';S.show=0;store()}
function rays(x,X,Y,c,a,n=12){const R=Math.hypot(210+O,Math.max(Y,vh-Y))+50,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,rgba(c,Math.min(.5,a*1.7)));g.addColorStop(.5,rgba(c,Math.min(.4,a*1.25)));g.addColorStop(1,rgba(c,a*.35));x.save();x.fillStyle=g;x.translate(X,Y);if(!calm())x.rotate(T*.22);for(let i=0;i<n;i++){x.beginPath();x.moveTo(0,0);x.arc(0,0,R,i*TAU/n,(i+.5)*TAU/n);x.fill()}x.restore()}
function drawHatch(x){const v=HV,k=v.k;back(x,'hatch');const Y=vh*.655;const nest=f=>{if(!f)el(x,'#6b4630',200,Y+2,108,26);else for(let i=0;i<26;i++){const a=(i/25-.5)*2.5;ln(x,i%2?'#a87a4a':'#c99a5e',6,200+sin(a)*104,Y+8+cos(a)*13-(i%3)*3,200+sin(a+.35)*104,Y+4+cos(a+.35)*15+(i%2)*6)}};
 if(v.ph==='warm'||v.ph==='crack'){glowAt(x,'#ffcf6a',200,Y-90,150+v.heat*70,.2+Math.min(1,v.heat)*.45);nest(0);const w=v.ph==='crack'?sin(T*36)*.05*(v.t<.25?1:.2):v.rot+sin(T*3)*.02+(v.heat>.5?sin(T*22)*.02*v.heat:0),cc=v.ph==='crack'?'#ffb84c':null;drawEgg(x,k,200,Y,2.15*(v.fin?1.2:1),{t:T,rot:w,sq:(v.sq||0)+sin(T*2.4)*.02,crack:v.ph==='crack'?Math.min(1,.3+v.n*.25):0,cc});nest(1);
  if(v.ph==='warm'){x.textAlign='center';x.fillStyle='#fff';x.font=FN(27);x.fillText(v.fin?'Someone is stirring':S.hatched?EGGS[k].n:'Something is inside',200,vh*.2);x.font=FN(18);x.fillText('Rub the egg to warm it up',200,vh*.2+32);if(!S.hatched){x.font=FN(20);x.fillStyle='#ffd98a';}rr(x,'rgba(0,0,0,.35)',100,Y+52,200,16,8);rr(x,'#ffc94d',100,Y+52,Math.max(16,200*clamp(v.heat)),16,8);if(v.t>1.2&&v.heat<.1){const a=sin(T*4)*46;el(x,'rgba(255,255,255,.35)',200+a,Y-80,26);el(x,'rgba(255,255,255,.85)',200+a,Y-80,15)}}
  return}
 const c=v.res.c,o=asO(c),r=v.res.rar,big=c.t||o.st===3,z=(big?1.75:o.st?2:2.3);if(v.ph==='burst'){const q=clamp(v.t/.35);if(v.big)rays(x,200,Y-100,EGGC[k][0],.12+v.big*.08,14);glowAt(x,'#ffffff',200,Y-90,120+q*200,.9);nest(0);drawC(x,o,200,Y+2,z*(.7+q*.3),{t:T,sil:'#3a2660',noShadow:1,noShell:1});nest(1);return}
 const top=vh-($('res').hidden?0:$('res').offsetHeight*u2()),F=Math.min(Y+6,top-34),zz=Math.min(z,(F-115)/ (big?158:135/bsOf(o)*.62+20)),pop=v.t<.3?.8+v.t*.9:1+Math.max(0,.07-(v.t-.3)*.3);if(v.big||c.t)rays(x,200,F-70,r?RC[r]:EGGC[k][0],.12+r*.05);glowAt(x,v.big&&r?RC[r]:'#ffcf6a',200,F-70,190,.5);el(x,'rgba(255,255,255,.18)',200,F,120,24);
 drawC(x,o,200,F,zz*pop,{t:T,f:v.t<.7?'wow':'joy',arm:v.t<.7?0:.5+sin(T*7)*.5,hop:v.t>.6?Math.abs(sin((v.t-.6)*4.4))*26*Math.exp(-(v.t-.6)*.35):0,lx:sin(T)*.5});if(r>1&&!calm()&&Math.random()<.2)part('star',60+Math.random()*280,F-Math.random()*220,0,-30,1,6,RC[r]);if(v.ph==='show'&&v.big&&!v.ti&&(r>1||v.res.isNew)&&v.t<2.2){x.font=FN(34);x.textAlign='center';x.lineWidth=7;x.strokeStyle=INK;const w=r>1?RAR[r]+'!':'Someone new!';const wy=Math.max(96,F-215-(v.fin?80:0));x.strokeText(w,200,wy);x.fillStyle=RC[r];x.fillText(w,200,wy)}}
/* ---------- combining ---------- */
function combineView(s,t){const q=trios(S).find(g=>g.s===s&&g.t===t);if(!q||q.c.length<3)return;closeSheet(1);arr=false;CV={s,t,l:q.c.slice(0,3).map(asO),h:0,ph:'hold',tm:0};view='combine';RV=null;parts.length=0;Q.length=0;inp.d=false;ui()}
function combineStep(dt){const v=CV;take();v.tm+=dt;if(v.ph==='hold'){const g=inp.d?1:v.h>.15?-.25:0;v.h=clamp(v.h+g*dt/1.9);if(inp.d&&(v.b=(v.b||0)+dt)>.16){v.b=0;tone(nt(262,v.h*12|0),.3,'sine',.14)}if(v.h>=1){v.ph='flash';v.tm=0;sfx.glow();shake=calm()?0:.35;burst(200,vh*.45,70,'star',[GLOW[kindOf(v.s)],'#fff'],320);v.c=combine(S,v.s,v.t);S.lead=S.show=v.c.id;for(const k in ACT)delete ACT[k];store()}}
 else if(v.tm>.9){const c=v.c;CV=null;meetGlow(c)}}
const meetGlow=c=>meet(c,(c.t===2?'Aurora ':'Glowing ')+NAMES[c.s],c.t===2?'Three lights became one, and every colour stayed. This is the rarest form there is.':`Three friends, one light. It can light the ${EGGS[kindOf(c.s)].n.replace(' egg','').toLowerCase()} lantern on the Great Tree.`);
function drawCombine(x){const v=CV;back(x,'star');const Y=vh*.47,col=v.t?hsl(T*60%360,.9,.7):GLOW[kindOf(v.s)],q=v.h*v.h;rays(x,200,Y,col,.06+q*.2);glowAt(x,col,200,Y,90+q*170,.35+q*.6);if(v.ph==='flash'){glowAt(x,'#ffffff',200,Y,300,.9*Math.max(0,1-v.tm*.6));drawC(x,{s:v.s,st:3,t:v.t+1},200,Y+80,1.5,{t:T,sil:'#fff',noShadow:1});return}
 v.a=(v.a||0)+(calm()?.004:.008+q*.16);const R=112*(1-q*.82);v.l.map((o,i)=>({o,a:v.a+i*TAU/3})).sort((a,b)=>sin(a.a)-sin(b.a)).forEach(({o,a})=>{const X0=200+cos(a)*R,YY=Y+60+sin(a)*R*.55;ring(x,rgba(toHex(rgb(col)),.7),4,X0,YY,34);drawC(x,o,X0,YY,.86,{t:T+a,f:v.h>.1?'joy':'idle',hop:q*50,rot:calm()?0:q*sin(T*10)*.3})});ring(x,'#fff',5,200,vh*.8,46+sin(T*4)*3);el(x,rgba(toHex(rgb(col)),.55),200,vh*.8,40);x.strokeStyle='#ffc94d';x.lineWidth=9;x.lineCap='round';x.beginPath();x.arc(200,vh*.8,46,-PI/2,-PI/2+TAU*v.h);x.stroke();x.fillStyle='#fff';x.textAlign='center';x.font=FN(26);x.fillText(v.h>.5?'Keep holding':'Hold to bring them together',200,vh*.18)}
/* ---------- touching things at home ---------- */
function press(x,y){if(view==='hatch'&&HV&&HV.ph==='show'){burst(x,y,6,'heart',['#f0506e','#ff8fae']);sfx.pet();return}if(sheetN){closeSheet();Q.length=0;return}if(view!=='home')return;const F=fl();
 if(arr){let b=null,bd=1.35;for(const q of S.put){const d=DECOR[q.i],[X0,Y,z]=putAt(q,F),f=FOOT[q.i],rx=Math.max(30,f[0]*z),m=Math.min(Math.hypot((x-X0)/rx,(y-Y-f[2]*z)/Math.max(24,f[1]*z)),d.w||d.flat?9:Math.hypot((x-X0)/rx,(y-Y+30*z)/38))+(d.flat?.3:0);if(m<bd){bd=m;b=q;dragO=[x-X0,y-Y]}}dragF=b;if(b)sfx.tap();return}
 if(S.vis&&dist(x,y,352,F.a-30)<52){sfx.knock();open('visitor');return}let b=null,bd=54;for(const c of shown()){const a=ACT[c.id];if(!a)continue;const m=dist(x,y,a.x,a.y-34-a.hop*.5);if(m<bd){bd=m;b=c}}if(b){const a=ACT[b.id];a.hopT=1;if(a.item){a.item=null;a.t=.8;a.act='idle'}sfx.pet();burst(a.x,a.y-60,5,'heart',['#f0506e','#ff8fae'],90)}}
function drag(x,y){if(dragF){const F=fl(),d=DECOR[dragF.i];x-=dragO[0];y-=dragO[1];dragF.u=clamp((x-30)/340);dragF.v=d.w?clamp((y/(vh*.43)-.32)/.42):clamp((y-F.a)/(F.b-F.a));dragF.out=!d.w&&y>F.b+40}}
function release(){if(dragF){if(dragF.out){S.put=S.put.filter(p=>p!==dragF);toast('Put away. It is in Things')}else delete dragF.out;sfx.place();dragF=null;store()}}
/* ---------- each frame ---------- */
let last=0;function frame(now){requestAnimationFrame(frame);fit();const dt=Math.min(.05,Math.max(0,(now-last)/1000||0));last=now;T+=dt;keyMove(dt);for(let i=waits.length-1;i>=0;i--)if((waits[i].t-=dt)<=0)waits.splice(i,1)[0].f();toasts(dt);music();
 if(P.ft>0&&(P.ft-=dt)<=0)P.f=null;P.sq=(P.sq||0)*Math.exp(-9*dt);P.j=(P.j||0)*Math.exp(-4*dt);shake=Math.max(0,shake-dt);
 if(view==='game')playStep(dt);else if(view==='hatch'&&HV)hatchStep(dt);else if(view==='combine'&&CV)combineStep(dt);else Q.length=0;
 const x=X;x.setTransform(K,0,0,K,O*K,0);if(shake>0&&!calm())x.translate((Math.random()-.5)*shake*30,(Math.random()-.5)*shake*30);
 if(view==='home')drawHome(x,dt);else if(view==='map')drawMap(x);else if(view==='game'&&G){const pi=G.id==='giant'?G.v>4?6:G.v+1:PLACEOF[G.id];back(x,pi?PLACES[pi].id:'nook',S.theme);x.save();x.translate(0,oy);GD[G.id](x,G,GO,T,P);const go=$('go'),wt=!G.go&&!G.done;if(go.hidden===wt){go.hidden=!wt;$('tbar').hidden=wt}if(wt&&go.textContent!==startWords())go.textContent=startWords();if(keysOn){ring(x,INK,6,inp.x,inp.y,inp.d?12:17);ring(x,'#fff',3,inp.x,inp.y,inp.d?12:17)}x.restore();$('tbar').firstChild.style.transform=`scaleX(${clamp(1-G.t/G.T)})`}
 else if(view==='result'&&RV)drawResult(x,dt);else if(view==='hatch'&&HV)drawHatch(x);else if(view==='combine'&&CV)drawCombine(x);drawParts(x,dt);
 if(shownP!==S.pips){const d=S.pips-shownP;shownP=Math.abs(d)<1?S.pips:shownP+Math.sign(d)*Math.min(Math.abs(d),Math.max(1,Math.abs(d)*dt*7));if(Math.abs(S.pips-shownP)<.6)shownP=S.pips;pipT.textContent=num(shownP)}else if(!pipT.textContent)pipT.textContent=num(shownP)}
/* ---------- start ---------- */
restore();fit();fillReq(S);shownP=S.pips;
if(!S.cr.length)hatchView(Math.max(0,S.eggs.findIndex(Boolean)));else{const g=away(S,Date.now()),c=by(S,S.show),old=S.fin&&!S.end;home();if(g&&(old||c))toast(['Everyone tidied up a few pips: ',cost(g)]);
 /* Closed in the middle of a big moment: pick it up where it was. */
 if(S.fin&&!S.cr.some(c=>c.s===36)){HV={k:6,ph:'warm',heat:0,t:0,fin:1};view='hatch';ui()}
 else if(c&&c.t)meetGlow(c);
 else if(c){const n=!!S.showN,fin=c.s===36?1:0;HV={k:kindOf(c.s),ph:'show',t:0,fin,big:fin?2:n||rarOf(c.s)>1?1:0,res:{c,isNew:n,rar:rarOf(c.s)}};view='hatch';ui();hatchCard()}
 else if(old)open('ending');else if(g)open('away',g)}
requestAnimationFrame(frame);


/* own.js */
// Wickling Hollow: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save:store,
 button:'#mute',
 muted:()=>S.mute,
 still:()=>view==='map'||view==='home'&&!arr||view==='combine'||view==='game'&&!!G&&(['rock','surf','bounce','echo','spring'].includes(G.id)||G.id==='hide'&&G.v<2||G.id==='feed'&&G.v===2)||['sheet','res'].some(i=>!$(i).hidden), // taps, holds and sideways only in these games. Scrubbing, throwing, drawing and rubbing an egg go every way
 rest:()=>!$('sheet').hidden?48:0,
 tell:()=>`${S.cr.length} creatures at home, ${Object.keys(S.book).length} kinds found, ${S.hatched} eggs hatched.`,
 // an egg is rubbed until somebody climbs out, who then plays three quick games, and so on
 show:{
  start(){kept={S,view,HV,sheetN,sheetA,say:say.splice(0)};S=fresh();S.mute=kept.S.mute;S.calm=kept.S.calm;S.cares=3;turnN=0;nextUp()},
  step(){turnT+=.05;if(view==='hatch'&&HV){const v=HV;if(v.ph==='warm')finger(200+Math.sin(turnT*9)*85,vh*.5+Math.cos(turnT*5)*50);
     /* no card: whoever it is stands there and looks around */else if(v.ph==='burst'&&v.t>.3){v.ph='show';v.t=0;v.big=1;letGo();rain(30)}else if(v.ph==='show'&&v.t>1.7)nextUp();return}
   if(view!=='game'||!G)return nextUp();
   if(G.done){if(!G.bye){G.bye=T;G.end=Infinity}if(T-G.bye>1)nextUp();return}
   if(turnT>9.5)return nextUp();BOT[G.id]?.(G)},
  end(){letGo();G=RV=CV=FA=null;parts.length=waits.length=0;shake=hold=0;const k=kept;kept=null;S=k.S;closeSheet(1);shownP=S.pips;pipT.textContent=num(shownP);
   if(k.view==='hatch'&&k.HV){HV=k.HV;HV.t=0;view='hatch';ui();if(HV.ph==='show')hatchCard()}else home();
   if(k.sheetN)open(k.sheetN,k.sheetA);say.push(...k.say)}
 }
});
let kept=null,turnN=0,turnT=0;
// the finger: moves there and is down, or only taps
const finger=(x,y)=>{if(!inp.d)Q.push([1,x,y]);else Q.push([0,x,y])},tapAt=(x,y)=>{Q.push([1,x,y],[2,x,y])},slide=x=>Q.push([0,x,inp.y]);
const TURNS=[['bounce',0],['feed',0],['surf',0],0,['toss',0],['spring',2],['wash',0],0,['trace',0],['hide',1],['echo',2],0],EGGT=[0,3,1,4,2,5];
function nextUp(){letGo();turnT=0;const t=turnN?TURNS[(turnN-1)%TURNS.length]:0;
 if(!t){const k=EGGT[Math.floor(turnN/4)%6];S.eggs[k]=1;hatchView(k);HV.heat=.45;turnN++;return}
 turnN++;const c=S.cr[S.cr.length-1];S.lead=c.id;c.g=need(c)*[.13,.5,1][(turnN-2)%4%3];startGame({id:t[0],v:t[1],gold:0},{L:1});G.go=1;ui()}
const BOT={
 bounce(g){const top=g.y+(g.vy>0?g.vy*g.vy/2000:0),c=g.cl.filter(c=>!c.off&&c.y<top-12&&c.y>g.cam-20&&Math.abs(c.x-g.x)<260).sort((a,b)=>b.y-a.y)[0];if(c)slide(c.x)},
 surf(g){const o=g.it.filter(o=>o.k==='shell'&&o.y<440).sort((a,b)=>b.y-a.y)[0];let x=o?o.x:g.x;for(const r of g.it)if(r.k==='rock'&&!r.b&&r.y>290&&r.y<470&&Math.abs(r.x-x)<44)x=r.x+(x<r.x||r.x>330?-50:50);slide(x)},
 feed(g){if(turnT<(g.nt||.8)||g.lock>0)return;g.nt=turnT+.75;const p=RULES.feed.pos(g,g.tray.indexOf(g.want));tapAt(p.x,p.y)},
 wash(g){const o=g.it.filter(o=>o.hp>0).sort((a,b)=>a.hp-b.hp||a.x-b.x)[0];if(o)finger(200+g.ox+o.x+Math.sin(turnT*17)*24,300+o.y+Math.cos(turnT*11)*12)},
 toss(g){if(g.fly){g.pq=0;return}g.pq=(g.pq||0)+.05;const q=clamp((g.pq-.5)/.7),x=(RULES.toss.tx(g,g.t+.63)-200-g.wind)/2.9,y=(g.ty-470)/2.9;if(!q)return;const X=200-x*q,Y=430-y*q;if(!g.pull&&!inp.d)Q.push([1,200,430]);else if(g.pq>1.4)Q.push([2,X,Y]);else Q.push([0,X,Y])},
 spring(g){const o=g.gate.find(o=>!o.s),up=g.y+g.vy*.2>(o?o.y:300);if(up&&!inp.d)Q.push([1,200,380]);else if(!up&&inp.d)Q.push([2,200,380])},
 trace(g){const o=g.st[g.k];if(!o)return;const x=inp.d?inp.x:o.x,y=inp.d?inp.y:o.y,d=dist(x,y,o.x,o.y),k=Math.min(1,16/(d||1));finger(x+(o.x-x)*k,y+(o.y-y)*k)},
 hide(g){const p=g.pop.find(p=>!p.bad&&!p.got&&p.t>.28);if(p){const o=g.holes[p.h];tapAt(o.x,o.y-26)}},
 echo(g){if(g.live&&g.live.t>.3){const c=g.caps[g.live.c];tapAt(c.x,c.y)}}
};

}