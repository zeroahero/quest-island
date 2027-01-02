/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM : the rules. No page, no clock, no chance but the seeded one: the same bout can be played a thousand times by a machine.
   Sides are -1 (left on the screen) and 1 (right on the screen), for the dough and for the mitts alike. */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,STEP=1/60,ROUND_T=45,ROUNDS=3;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* what dough can do. wind: seconds of swelling, dmg: to you, grd: to your guard, open: how long they are spent when you were not there */
const BLOW={
 j:{n:'jab',wind:.72,dmg:9,grd:18,open:.7},
 h:{n:'swing',wind:1.08,dmg:19,grd:62,open:1.25},
 m:{n:'slam',wind:1.12,dmg:20,grd:70,open:1.35},
 s:{n:'hug',wind:1.2,dmg:20,grd:100,open:1.1},
 f:{n:'rattle',wind:.85,dmg:5,grd:8,open:.9,n4:5,gap:.19}
};
const HP=2.1,DMG=2.15,SHINE=.36,SNAP=.2,LEAN=.5,GATHER=.52,TAP=.19;
/* the seven places, each with something of its own */
const PLACE=[
 {id:'table',n:'The table',hour:'ten to two',rule:'',say:'Somebody forgot the dough.'},
 {id:'window',n:'The windowsill',hour:'half past two',rule:'gust',say:'Somebody forgot the window, too.'},
 {id:'cellar',n:'The cellar',hour:'ten past three',rule:'dark',say:'The lamp has always swung like that.'},
 {id:'oven',n:'In front of the oven',hour:'ten to four',rule:'crust',say:'Warm in here. They are getting a crust.'},
 {id:'cold',n:'The cold room',hour:'half past four',rule:'cold',say:'Breathe slowly. Mind the floor.'},
 {id:'shop',n:'The shop',hour:'ten past five',rule:'toss',say:'They have friends behind the counter.'},
 {id:'jar',n:'The top shelf',hour:'ten to six',rule:'all',say:'One hundred and forty years old, and wide awake.'}
];
/* The dough. ph: phrases of blows for each time they have been flat. L R: that side, x: either, y: the other one than before.
   ~ is a pretence, - a breath, t they show off, T they only seem to, e they puff themselves up, b a bow. */
const FOES=[
 {id:'crumb',n:'Crumb',p:0,hp:62,sp:.82,gap:1.5,ph:[['jx','jx - jy'],['jx jy','jx - hy'],['hx','jx jy','jx - hy']],say:'Three hours old. Has never been up this late.',tell:'Whatever swells is what comes.'},
 {id:'stick',n:'Skinny Lou',p:0,hp:70,sp:.92,gap:1.25,ph:[['jL jL','jR jR'],['jL jL jL','jR jR jR'],['jL jL hR','jR jR hL']],trick:'sway',say:'A breadstick. All elbow.',tell:'Sways away from the side the blow comes from.'},
 {id:'dot',n:'Dot',p:0,hp:78,sp:.9,gap:1.2,ph:[['~x jy','jx'],['~x jy jx','hx'],['~x hy','~x ~y jx']],trick:'wink',say:'A doughnut. Not all there in the middle.',tell:'Winks on the side that is true.'},
 {id:'tin',n:'Big Tin',p:0,hp:100,sp:.86,gap:1.25,ph:[['hx','hx - hy'],['hx hy','m'],['hx hy hx','m hx']],say:'Two pounds in a one pound tin.',tell:'Slow. The lid lifts just before.'},
 {id:'pretz',n:'Knotty',p:1,hp:84,sp:.92,gap:1.15,ph:[['hx','jx'],['hx hy','jx hy'],['hx jy hx','hx hy']],trick:'pass',say:'Has been tied up all evening.',tell:'The lump goes through the knot to the other side.'},
 {id:'matt',n:'Matt',p:1,hp:80,sp:.98,gap:1.05,ph:[['jx jy','hx'],['hx jy','jx jy hx'],['m hx','jx jy jx hy']],trick:'thin',say:'A flatbread. You could wipe your feet on him, and people have.',tell:'Edge on, there is nothing to hit. Wait until he turns.'},
 {id:'plait',n:'Tilly Plait',p:1,hp:90,sp:1,gap:1,ph:[['jx jy hx'],['jx jy hx','jx jy m'],['jx jy hx - jy jx hy']],trick:'waltz',say:'Lessons since she was a bun.',tell:'One, two, THREE.'},
 {id:'long',n:'Monsieur Long',p:1,hp:108,sp:.96,gap:1.1,ph:[['hx hy','m'],['hx hy hx','m hx'],['hx hy m','hx hy hx hy']],say:'Goes all the way around the corner.',tell:'After one end comes the other end.'},
 {id:'olive',n:'Nonna Olive',p:2,hp:92,sp:1,gap:1,ph:[['~x hy','jx'],['~x ~y hx','jx hy'],['~x ~y ~x hy','~x jx jy']],trick:'eyes',say:'Nine eyes, and not one of them on you.',tell:'One olive looks where the blow will be.'},
 {id:'poppy',n:'Poppy',p:2,hp:90,sp:1.04,gap:1,ph:[['f','jx jy'],['f hx','jx f'],['f hx','f - f','hx f']],say:'Gets absolutely everywhere.',tell:'When she shivers, keep your mitts up.'},
 {id:'raisin',n:'Old Raisin',p:2,hp:98,sp:1.02,gap:.95,ph:[['t','T','jx hy'],['T','t hx','hx jy'],['T hx','t','jx T']],trick:'sulk',say:'Not a chocolate chip, and tired of being asked.',tell:'Really yawning: hit. One eye open: don\'t.'},
 {id:'rye',n:'The Dark Rye',p:2,hp:116,sp:1,gap:1,ph:[['hx','m'],['hx hy','m jx'],['hx m','hx hy hx']],trick:'late',say:'Forty hours in the dark. It suits him.',tell:'He waits. The shine never lies.'},
 {id:'pop',n:'Popover Pete',p:3,hp:100,sp:1.06,gap:.95,ph:[['e','jx hy'],['e hx','jx jy hx'],['e m','hx hy','e jx jy']],trick:'puff',say:'Mostly air. Very proud of it.',tell:'When he puffs up, one heavy blow lets it all out.'},
 {id:'bagel',n:'Boyle',p:3,hp:108,sp:1.05,gap:.95,ph:[['s','jx jy'],['s hx','jx s'],['hx s','s - s','jx hy']],say:'Boiled, then baked. Nothing scares him now.',tell:'Both arms wide: don\'t lean. Hit him first.'},
 {id:'calz',n:'Cal Zone',p:3,hp:104,sp:1.08,gap:.9,ph:[['hx','s'],['hx hy','s jx'],['hx s','m hx']],trick:'shut',say:'Folds under pressure. That is how he likes it.',tell:'Shut tight, and only opens to hit.'},
 {id:'pizza',n:'Margherita',p:3,hp:112,sp:.97,gap:1.05,ph:[['hx hy','m'],['hx hx hy','f hx'],['hx hy hx','m f','hx hy hy']],trick:'spin',say:'Spent her youth being thrown in the air.',tell:'Whichever way she spins, there it comes from.'},
 {id:'cros',n:'Croissant',p:4,hp:104,sp:1.04,gap:.9,ph:[['jx jy','hx'],['jx jy jx','hx jy'],['jx jy jx hy','hx jy hx']],trick:'layers',say:'Eighty-one layers. You will meet most of them.',tell:'Lighter each time, and faster.'},
 {id:'chip',n:'Chip',p:4,hp:112,sp:1.08,gap:.9,ph:[['m','jx jy'],['m m','f jx'],['m hx m','f m']],say:'Refuses to be bread.',tell:'Jumps straight at you. Either side will do.'},
 {id:'claire',n:'Miss Claire',p:4,hp:104,sp:1.12,gap:.95,ph:[['b jx','b hx'],['b hx','b jx jy'],['b hx hy','b m','b jx hy']],trick:'bow',say:'An eclair. Beautiful manners, terrible temper.',tell:'She bows to the side she will hit from.'},
 {id:'strudel',n:'Herr Strudel',p:4,hp:128,sp:1.08,gap:1.15,ph:[['jx jy jx hy'],['jx jy hx jy','hx hy m'],['jx jy hx hy m','f hx hy']],say:'Goes on a bit.',tell:'He never stops half way. Afterwards he is all yours.'},
 {id:'ginger',n:'Ginger',p:5,hp:112,sp:1.1,gap:.9,ph:[['jx jy hx','hx jx'],['jx hy jx','hx hx jy'],['hx jy hx hy','jx jx hy jx']],trick:'show',say:'Has a plan, and wears it.',tell:'The buttons light up in the order it will come.'},
 {id:'halves',n:'The Half Sisters',p:5,hp:122,sp:1.12,gap:.85,ph:[['jL jR','hL hR'],['jL hR','hR jL jR'],['hL hR hL','jR hL jR hL','s']],trick:'duo',say:'Same bun. They don\'t talk about it.',tell:'If it isn\'t one, it\'s the other.'},
 {id:'brioche',n:'Madame Brioche',p:5,hp:136,sp:1.1,gap:.9,ph:[['s','hx hy','~x hy'],['s hx','m s','e hx'],['s m','hx ~y hx','e s']],trick:'late',say:'More butter than flour, and lets you know.',tell:'Her topknot leans first.'},
 {id:'mother',n:'Mother',p:6,hp:140,sp:1.06,gap:1,ph:[['borrow'],['borrow'],['borrow']],trick:'borrow',say:'The starter. Everybody here is made of her.',tell:'She remembers all of them. So do you.'}
];
/* mitts: what they change. Everything else stays 1 */
const MITTS={
 plain:{n:'Plain mitts',say:'Yours. A bit singed.'},
 quilt:{n:'Quilted mitts',say:'Your guard holds twice as much. Light punches are softer.',grd:.5,light:.8},
 pins:{n:'Rolling pins',say:'Heavy blows gather much faster, and cost more breath.',gather:.62,hcost:1.35},
 long:{n:'Long gloves',say:'Whoever misses you stays open longer. Heavy blows hit less hard.',open:1.45,heavy:.85},
 whisks:{n:'A pair of whisks',say:'Every tap hits twice. It takes your breath away.',twice:1,light:.68,lcost:1.5},
 hot:{n:'Hot mitts',say:'Hitting the swelling arm counts double. Everything else a little less.',counter:1.8,light:.86,heavy:.88},
 pans:{n:'Cast iron pans',say:'Mitts up at the last instant: it bounces off, and they stagger.',bounce:1,light:.85},
 towels:{n:'Wet tea towels',say:'Leaning costs nothing and dents take longer to rise. Your guard is thin.',lcoste:0,rise:.45,grd:1.5}
};
const HABITS={
 tea:{n:'Cup of tea',say:'More of your strength is back after every round.',tea:26},
 slippers:{n:'Good slippers',say:'The last instant lasts a little longer.',snap:.07},
 salt:{n:'A pinch of salt',say:'Dents rise much more slowly.',rise:.5},
 toast:{n:'Big breakfast',say:'You can take more.',hp:22},
 elbow:{n:'Elbow grease',say:'Heavy blows gather faster.',gather:.8},
 hum:{n:'Humming',say:'Your breath comes back faster.',regen:1.35},
 glasses:{n:'Clean glasses',say:'The shine comes a little earlier.',shine:.09},
 radio:{n:'Loud radio',say:'The shelf gets excited sooner.',heat:1.45},
 butter:{n:'Butter fingers',say:'The first blow of every round slides off.',slip:1},
 yeast:{n:'Early riser',say:'If you are knocked flat, you get up stronger.',up:28},
 grudge:{n:'A small grudge',say:'After you are hit, your next heavy blow hits harder.',grudge:1.5},
 broom:{n:'Swept floor',say:'You can lean again at once.',quick:1}
};
/* what a heavy blow turns into when the flame is full. at: how many are in the oven by then */
const RECIPE={
 big:{n:'Knocked back',say:'Nothing clever. Simply very hard.',at:0},
 tin:{n:'Back in the tin',say:'A tin over the head. Three seconds without a single blow.',at:4},
 loaf:{n:'Three baguettes',say:'Left, right, left. What they flatten stays flat.',at:8},
 timer:{n:'Egg timer',say:'For seven seconds the dough moves at half speed.',at:12},
 coals:{n:'Hot coals',say:'They brown for ten seconds, and nothing rises meanwhile.',at:16},
 ice:{n:'Deep freeze',say:'Frozen stiff. Every blow counts one and a half times until they thaw.',at:20},
 pound:{n:'A pound of butter',say:'For seven seconds, whatever hits you slides off.',at:23},
 spoon:{n:'A spoon of Mother',say:'You rise, too: forty strength back.',at:24}
};
const learned=B=>Object.keys(RECIPE).filter(k=>B.at>=RECIPE[k].at);
/* what small loaves are good for, in this order */
const TRACK=[[6,'check'],[12,'pocket'],[20,'apron'],[30,'stripe'],[42,'ember'],[54,'star'],[66,'pocket2'],[80,'pantry'],[100,'gold'],[125,'midnight']];
const PRIZE={check:{n:'Checked cloth',say:'Something new for your mitts to be made of.'},pocket:{n:'A third pocket',say:'You can take on three habits now.'},apron:{n:'A proper apron',say:'Ten more strength, in every bout.'},stripe:{n:'Striped cloth',say:'Like the baker\'s own.'},ember:{n:'A warm start',say:'Every bout begins with the flame a third full.'},star:{n:'Starry cloth',say:'For late hours.'},pocket2:{n:'A fourth pocket',say:'Four habits at once. That is a lot of habits.'},pantry:{n:'The pantry key',say:'Every night shift begins with a topping.'},gold:{n:'Gold thread',say:'Nobody has ever burned anything in these.'},midnight:{n:'Midnight cloth',say:'All the loaves there are to speak of. The baker bows.'},dawn:{n:'Sunrise cloth',say:'For somebody who worked a whole night shift.'}};
const CLOTH=['plain','check','stripe','star','gold','midnight','dawn'];
const has=(B,k)=>k==='dawn'?B.dawn>0:B.got>TRACK.findIndex(t=>t[1]===k)&&TRACK.some(t=>t[1]===k),slots=B=>2+(has(B,'pocket')?1:0)+(has(B,'pocket2')?1:0);
const bits3=n=>(n&1)+(n>>1&1)+(n>>2&1)+(n>>3&1),sum=a=>a.reduce((x,y)=>x+y,0);
/* small loaves: three for each one beaten, one more when they come back day-old, up to three for each break, three for every fifth bread of the longest night shift */
const farLoaves=n=>Math.min(6,Math.floor(n/5))*3,total=B=>sum(B.st.map(bits3))+sum(B.bun)+farLoaves(B.far);
const grant=B=>{const l=[],t=total(B);while(B.got<TRACK.length&&t>=TRACK[B.got][0])l.push(TRACK[B.got++][1]);return l};
/* toppings: only for a night shift, and they pile up. r: rare */
const TOPPING={
 sesame:{n:'Sesame',say:'Light punches hit a fifth harder.',light:1.2},
 rolled:{n:'Rolled oats',say:'Heavy blows hit a fifth harder.',heavy:1.2},
 coffee:{n:'Black coffee',say:'Your breath comes back much faster.',regen:1.4},
 glaze:{n:'Butter glaze',say:'Leaning is easy, and the last instant is longer.',lcoste:.4,snap:.03},
 flakes:{n:'Salt flakes',say:'Dents hardly rise any more.',rise:.4},
 jam:{n:'Jam',say:'A bit of strength back after every bread.',heal:9},
 crust:{n:'A good crust',say:'You can take more, and feel better at once.',hp:12},
 wool:{n:'Thick wool',say:'Your guard holds a lot longer.',grd:.6},
 chili:{n:'Chili',say:'Hitting the swelling arm hurts a third more.',counter:1.35},
 seeds:{n:'Pumpkin seeds',say:'The flame fills a third faster.',heat:1.35},
 almond:{n:'Almonds',say:'They stay open longer.',open:1.18},
 honey:{n:'Honey',say:'Every last-instant answer gives a little strength back.',sip:3},
 sugar:{n:'Brown sugar',say:'Changing hands counts for more.',kn:.06},
 lemon:{n:'Lemon peel',say:'The shine comes earlier.',shine:.07},
 egg:{n:'A shiny egg',say:'The first blow of every bread slides off.',slip:1,r:1},
 cherry:{n:'A cherry',say:'Get up once more when you are knocked flat.',revive:1,r:1},
 garlic:{n:'Garlic',say:'Whoever hits you is sorry at once.',thorn:16,r:1},
 powder:{n:'Baking powder',say:'Hit the swelling arm, and the whole dough goes off.',boom:16,r:1},
 poppy:{n:'Poppy seeds',say:'Every fifth light punch counts three times.',five:1,r:1},
 caramel:{n:'Caramel',say:'Every bread begins with the flame half full.',hot:50,r:1},
 moon:{n:'Moon dust',say:'The longer the night, the harder you hit.',pride:.02,r:1}
};
const GIFTS=['quilt','tea','pins','slippers','long','salt','toast','whisks','elbow','hum','hot','glasses','pans','radio','butter','towels','yeast','grudge','broom'];
const MOD={light:1,heavy:1,gather:1,open:1,counter:1,grd:1,lcost:1,hcost:1,lcoste:1,rise:1,regen:1,heat:1,fold:1};
/* two toppings that belong together do something more */
const PAIR=[{n:'Aioli',of:['garlic','chili'],say:'whoever hits you is twice as sorry',thorn:20},{n:'Everything bagel',of:['sesame','poppy'],say:'the punches that count three times come sooner',five:2},{n:'Butterscotch',of:['caramel','sugar'],say:'a special blow leaves the flame half full',again:50},{n:'Tea and cake',of:['honey','lemon'],say:'last-instant answers give twice the strength',sip:4,pot:26},{n:'Flapjack',of:['rolled','seeds'],say:'folding the dough counts half more',fold:1.5},{n:'Breakfast',of:['egg','coffee'],say:'your guard holds longer, too',grd:.6}];
const pairs=top=>PAIR.filter(q=>q.of.every(k=>top.includes(k)));
const ADD={hp:0,tea:0,snap:0,shine:0,up:0,slip:0,twice:0,bounce:0,quick:0,grudge:0,heal:0,sip:0,pot:0,again:0,kn:0,revive:0,thorn:0,boom:0,five:0,hot:0,pride:0};
const tired=n=>Math.max(.15,1-Math.max(0,n-10)*.045);
const mods=(B,R)=>{const m={...MOD,...ADD};if(has(B,'apron'))m.hp+=10;if(has(B,'ember'))m.hot+=34;for(const t of[MITTS[B.mitt]||{},...B.on.map(k=>HABITS[k]||{}),...(R?[...R.top.map(k=>TOPPING[k]||{}),...pairs(R.top)]:[])])for(const k in t)if(k in MOD)m[k]*=t[k];else if(k in ADD)m[k]+=t[k];if(R){if(m.pride){const k=1+m.pride*Math.min(R.n,20);m.light*=k;m.heavy*=k}/* a pile of the same must not end the game */m.light=Math.min(m.light,3.2);m.heavy=Math.min(m.heavy,3.2);m.counter=Math.min(m.counter,2.4);m.heat=Math.min(m.heat,1.8)*(R.n>=DAWN?Math.max(.35,1-(R.n-DAWN)*.04):1);m.snap=Math.min(m.snap,.09);m.grd=Math.max(m.grd,.3);m.rise=Math.max(m.rise,.15);m.open=Math.min(m.open,1.6);m.regen=Math.min(m.regen,2.4);m.sip=Math.min(m.sip,8)*tired(R.n);m.heal*=tired(R.n)}return m};
/* for the nights after the ending */
const TWIST={gust:'Flour in the air',dark:'Lights out',crust:'Crusty',cold:'Cold feet',toss:'Bad company',late:'In no hurry',fast:'In a hurry',big:'Extra yeast'};

const fresh=()=>({v:1,at:0,st:[],lose:[],own:['plain'],mitt:'plain',on:[],due:null,seen:[],know:{},end:0,n:0,best:0,mute:0,snap:0,flat:0,got:0,bun:[0,0,0,0,0,0],far:0,rec:'big',recn:1,brk:0,cloth:'plain',run:null,dawn:0,warm:0});
const mend=o=>{const B=fresh();if(!o||typeof o!=='object'||o.v!==1)return B;const int=(v,a,b)=>Number.isFinite(v)?clamp(Math.round(v),a,b):a;
 B.at=int(o.at,0,FOES.length);B.end=int(o.end,0,2);if(B.end)B.at=FOES.length;B.n=int(o.n,0,1e6);B.best=int(o.best,0,1e6);B.snap=int(o.snap,0,1e7);B.flat=int(o.flat,0,1e7);B.mute=o.mute?1:0;
 for(let i=0;i<FOES.length;i++){B.st[i]=int((o.st||[])[i],0,15);B.lose[i]=int((o.lose||[])[i],0,9);if(i<B.at)B.st[i]|=1}
 for(const k of Array.isArray(o.own)?o.own:[])if((Object.hasOwn(MITTS,k)||Object.hasOwn(HABITS,k))&&!B.own.includes(k))B.own.push(k);
 if(typeof o.mitt==='string'&&Object.hasOwn(MITTS,o.mitt)&&B.own.includes(o.mitt))B.mitt=o.mitt;B.got=int(o.got,0,TRACK.length);B.far=int(o.far,0,9999);B.dawn=int(o.dawn,0,9999);B.warm=o.warm?1:0;B.recn=int(o.recn,1,8);B.brk=int(o.brk,0,6);for(let i=0;i<6;i++)B.bun[i]=int((Array.isArray(o.bun)?o.bun:[])[i],0,3);
 if(learned(B).includes(o.rec))B.rec=o.rec;if(CLOTH.includes(o.cloth)&&(o.cloth==='plain'||has(B,o.cloth)))B.cloth=o.cloth;
 const R=o.run;if(R&&typeof R==='object'&&B.at>=4){const tops=a=>(Array.isArray(a)?a:[]).filter(k=>Object.hasOwn(TOPPING,k));B.run={n:int(R.n,0,9999),hp:int(R.hp,1,999),top:tops(R.top).slice(0,400),pick:null,seed:int(R.seed,1,1e9),rev:int(R.rev,0,99),buns:R.buns?1:0};const q=tops(R.pick).slice(0,3);if(q.length)B.run.pick=q;else if(Number.isFinite(R.left)){B.run.left=clamp(R.left,.02,1);B.run.fd=int(R.fd,0,2);B.run.pd=int(R.pd,0,9);const k=Array.isArray(R.kept)?R.kept:[];B.run.kept=[int(k[0],0,100),int(k[1],0,5),int(k[2],0,99),int(k[3],0,600)]}B.run.hp=Math.min(B.run.hp,100+mods(B,B.run).hp)}
 B.on=(Array.isArray(o.on)?o.on:[]).filter((k,i,a)=>HABITS[k]&&B.own.includes(k)&&a.indexOf(k)===i).slice(0,slots(B));
 if(Array.isArray(o.due)){const d=o.due.filter(k=>GIFTS.includes(k)&&!B.own.includes(k)).slice(0,2);B.due=d.length?d:null}
 for(const k of['light','lean','heavy','jab','swing','slam','hug','rattle','puff','knead','hot','bun','bigbun','night'])if(o.know&&o.know[k])B.know[k]=1;if(B.run)B.run.hp=Math.min(B.run.hp,100+mods(B,B.run).hp);return B};

/* ---- the night shift: one small bread after another, with the strength you have left. B.run is kept, so it can be put away at any time */
const DAWN=20,SHIFT={dmg:.66,more:.032,late:.0034,hp:78,step:10.5,heal:4},RAMP=.15,RISE=.035;
const shiftHp=(F,n)=>(n>=DAWN?1+(n-DAWN)*.06:1)*(SHIFT.hp+n*SHIFT.step+n*n*.85)*(.7+F.hp/330)*(n%5===4?.72:1);
const whoNext=(B,R)=>{const n=clamp(B.at,4,23),q=rng(R.seed*31+R.n*7919),top=Math.min(n,4+Math.floor(R.n*1.5)),low=Math.min(Math.max(0,top-9),Math.max(0,n-9));const at=m=>{const q=rng(R.seed*31+m*7919);return low+Math.floor(q()*(top-low))};let i=at(R.n);if(R.n&&i===at(R.n-1))i=low+(i-low+1)%(top-low);return i};
const MOST={egg:1,moon:2,cherry:2,garlic:3,powder:3,poppy:3,caramel:2,lemon:3,glaze:2,flakes:2};
const shiftOffer=(R,rare)=>{const q=rng(R.seed*17+R.n*5171+3),l=[],A=Object.keys(TOPPING);while(l.length<3){const want=rare&&!l.length||q()<.16,o=A.filter(k=>!!TOPPING[k].r===want&&!l.includes(k)&&R.top.filter(x=>x===k).length<(MOST[k]||9));if(o.length)l.push(o[Math.floor(q()*o.length)]);else{const e=['jam','crust','honey','chili','coffee'].filter(k=>!l.includes(k));l.push(e[Math.floor(q()*e.length)])}}return l};
const shiftOn=(B,seed)=>{B.run={n:0,hp:999,top:[],pick:null,seed:1+Math.abs(seed%1e9|0),rev:0,buns:0};if(has(B,'pantry'))B.run.pick=shiftOffer(B.run,true);B.run.hp=100+mods(B,B.run).hp;return B.run};
const shiftTake=(B,k)=>{const R=B.run;if(!R||!R.pick||!R.pick.includes(k))return false;const a=mods(B,R).hp;R.top.push(k);R.pick=null;const b=mods(B,R).hp;if(b>a)R.hp+=(b-a)+10;R.hp=Math.min(R.hp,100+b);return true};

/* a bread that is left standing stands just so when you come back: the strength you had, the dents it had */
const keep=(B,S)=>{const R=B.run;if(!R||!S||!S.shift||S.batch||S.run!==R.seed||S.shift!==R.n+1||R.pick||S.ph!=='fight')return;R.hp=Math.max(1,Math.round(S.p.need?30:S.p.hp));R.left=Math.max(.02,S.f.st==='down'?.7:S.f.hp/S.f.max);R.fd=S.f.downs;R.pd=S.p.downs;R.kept=[S.p.heat,S.p.slip,S.sipped,S.age].map(v=>Math.round(v*10)/10);B.warm=0};
/* a bout. o.i: whose turn, or o.extra: a number, for a made-up one after the ending */
function bout(B,o={}){
 const R=o.shift?B.run:null;if(R)o={...o,seed:R.seed+R.n*131,i:whoNext(B,R)};
 const r=rng((o.seed||1)*2654435761|0);let i=o.i==null?Math.min(B.at,FOES.length-1):o.i,rules=[],tw=[];
 if(o.extra!=null){const q=rng(o.extra*7919+11),T=Object.keys(TWIST);i=Math.floor(q()*(FOES.length-1));while(tw.length<2){const t=T[Math.floor(q()*T.length)];if(!tw.includes(t)&&!(t==='crust'&&FOES[i].id==='halves')&&!(t==='fast'&&tw.includes('late'))&&!(t==='late'&&tw.includes('fast')))tw.push(t)}rules=tw.filter(t=>PLACE.some(p=>p.rule===t))}
 else if(PLACE[FOES[i].p].rule)rules=[PLACE[FOES[i].p].rule];
 const pick=(q,no)=>{const T=Object.keys(TWIST).filter(t=>!no.includes(t)&&!(t==='crust'&&FOES[i].id==='halves')&&!(t==='late'&&FOES[i].trick==='late'));tw=[T[Math.floor(q()*T.length)]];if(PLACE.some(p=>p.rule===tw[0])&&!rules.includes('all'))rules=[...rules,tw[0]]};
 if(o.old)pick(rng(i*911+5),[...rules,'toss','fast']);if(R&&(R.n%5===4||R.n>5&&R.n%2))pick(r,[...rules,'big']);
 const F=FOES[i],m=mods(B,R),e=o.extra!=null||R?0:Math.min(B.lose[i]||0,6),lv=o.extra!=null?Math.min(.2,B.n*.012):o.old?.1:R?Math.min(.45,R.n*.012):0,max=100+m.hp;
 const S={i,F,r,m,e,tw,rules,extra:o.extra,old:!!o.old,shift:R?R.n+1:0,rec:B.rec,revs:R?m.revive-R.rev:0,egg:0,burn:0,butter:0,later:[],cast:'',t:0,clock:ROUND_T,round:1,ph:'enter',pt:0,over:'',ev:[],slow:0,wait:null,know:B.know,gust:0,gustN:6,toss:null,tossN:7,lamp:0,
  st:{snap:0,counter:0,hit:0,took:0,flat:0,block:0,by:{},knead:0,cast:0,light:0},
  p:{hp:R?Math.min(R.hp,max):max,max,soft:0,breath:100,rest:0,puffed:0,guard:100,gT:0,hold:0,held:false,ready:false,lean:0,lt:9,lcd:0,act:'',aT:0,side:0,stun:0,heat:m.hot,slip:m.slip,grudge:0,downs:0,need:0,taps:0},
  f:{hp:0,max:0,soft:0,sT:0,downs:0,st:'idle',t:0,T:1,q:[],last:'',k:'',side:1,from:1,shut:1,shT:0,mad:0,sp:F.sp*(1-e*.045)*(1+lv)*(tw.includes('fast')?1.12:1)*(R?1+Math.min(1.6,Math.max(0,R.n-9)*.03):1),dmg:(R?SHIFT.dmg+R.n*SHIFT.more+R.n*R.n*SHIFT.late:(1-e*.125)*(1+F.p*RAMP)*(o.old?1.15:1))*(tw.includes('big')?1.15:1),trick:tw.includes('late')&&!F.trick?'late':F.trick||'',trick2:tw.includes('late')?'late':'',crust:0,crT:0,look:0,hits:0,dents:[],mask:i,plan:[],fake:false,n:0,who:0,count:0,kn:0,ks:0,ice:0}};
 const f=S.f;f.max=f.hp=Math.round((R?shiftHp(F,R.n):F.hp*(i?HP:1.25)*(1+F.p*RISE))*(tw.includes('big')?1.2:1)*(R?1:1+lv));S.need=R?(R.n===DAWN-1?3:R.n%5===4?2:1):3;if(R){S.run=R.seed;S.age=0;S.sour=R.n===DAWN-1?95:R.n>=DAWN?64:52;S.sipped=0;S.cap=R.n%5===4&&R.n!==DAWN-1;S.sun=R.n===DAWN-1;if(R.n>=DAWN)f.dmg*=1+(R.n-DAWN+1)*.16;if(R.left){f.hp=Math.max(1,Math.round(f.max*R.left));f.downs=Math.min(R.fd,S.need-1);S.p.downs=R.pd}}
 if(S.sun)S.rules=S.rules.filter(t=>t!=='dark'&&t!=='gust'),S.tw=tw.filter(t=>t!=='dark'&&t!=='gust');S.nm=S.sun?'Sunrise Roll':F.n;if(B.warm&&i+(B.st[0]||0)>0)S.p.heat=100;if(i===2&&!B.st[2]&&!R&&o.extra==null&&!B.know.hot){S.lend=1;S.rec='tin';S.p.heat=100}if(R&&R.kept){const k=R.kept;S.p.heat=k[0];S.p.slip=k[1];S.sipped=k[2];S.age=k[3];while(S.sour<S.age){S.sour+=12;f.sp*=1.08;f.dmg*=1.2}}f.crust=S.rules.includes('crust')?1:0;f.T=F.gap;f.shut=F.trick==='thin'||F.trick==='shut'?2:r()<.5?-1:1;
 S.first=i===0&&!B.st[0]&&!B.know.lean&&o.extra==null&&!R;if(S.first){f.shut=0;S.lesson=0}
 return S}
const say=(S,e,o)=>{S.ev.push({e,...o})},is=(S,k)=>S.rules.includes(k)||S.rules[0]==='all'&&S.f.rule===k;
const canAct=p=>!p.stun&&!p.puffed&&!p.need;

/* ---- what a player can do: hold, letGo, lean, take away */
function hold(S){const p=S.p;if(S.ph!=='fight')return;if(p.need)return;p.held=true;p.hold=0;p.ready=false;p.gT=S.t}
function letGo(S,side){const p=S.p,was=p.held,h=p.hold,ready=p.ready;p.held=false;p.hold=0;p.ready=false;
 if(p.need){p.taps++;say(S,'heave');return}
 if(S.ph!=='fight'||!was||!canAct(p))return;
 const w=S.wait;if(!ready&&w&&w.want==='heavy'&&(w.k==='knead'||w.k==='hot')&&++w.no>5){unwait(S);return}
 if(ready)punch(S,'heavy',side);else if(h<TAP)punch(S,'light',side)}
/* a lesson that isn't taken up lets go by itself, and comes again another time */
function unwait(S){const f=S.f;S.noteach=1;S.wait=null;f.t=0;f.T=1}
function drop(S){const p=S.p;p.held=false;p.hold=0;p.ready=false}
function lean(S,d){const p=S.p;if(S.ph!=='fight'||!canAct(p)||p.lcd>0||p.act&&p.aT<.05)return false;
 if(p.breath<6&&S.m.lcoste)return false;
 if(S.batch)return false;const w=S.wait;if(w){if(w.k==='tap'||w.k==='heavy'||w.k==='knead')return false;if(w.want&&w.want!=='lean')return false;if(w.k==='swing'&&d===w.side)return false}
 spend(S,9*S.m.lcoste);p.lean=d;p.lt=0;p.lcd=S.m.quick?.3:.46;p.act='';drop(S);say(S,'lean',{d});if(w){S.know[w.k]=1;S.know.lean=1;S.wait=null}return true}
function spend(S,n){if(!n||S.batch)return;const p=S.p;p.breath-=n;p.rest=.5;if(p.breath<=0&&!S.first){p.breath=0;p.puffed=1.5;drop(S);say(S,'puffed')}else p.breath=Math.max(p.breath,0)}
function punch(S,k,side){const p=S.p,w=S.wait;if(p.act&&p.aT<(k==='light'?.13:.2))return false;
 if(w){if(w.want==='lean'||w.want==='guard'||w.want==='heavy'&&k!=='heavy')return false}
 p.cool=S.t-(p.last||-9);p.last=S.t;p.act=k;p.aT=0;p.side=side;p.done=false;p.second=false;spend(S,k==='light'?7*S.m.lcost:19*S.m.hcost);say(S,'throw',{k,side});return true}

/* ---- a mitt arrives */
function sip(S){if(!S.m.sip)return;const p=S.p,n=S.shift?Math.min(S.m.sip,24+S.m.pot-S.sipped):S.m.sip;if(n<=0)return;S.sipped=(S.sipped||0)+n;p.hp=Math.min(p.max,p.hp+n)}
function land(S,k,side,again){const p=S.p,f=S.f,m=S.m,w=S.wait;if(S.batch)return bop(S,k,side);
 if(['down','rise','out','enter'].includes(f.st)){say(S,'air',{side});return}
 let big=k==='heavy'&&p.heat>=100&&!S.first,d=k==='light'?5.2*m.light:(big?S.rec==='big'?36:18:14.5)*m.heavy;if(k==='light'&&m.five&&++S.st.light%Math.max(2,6-m.five)===0){d*=3;say(S,'five',{side})}if(f.ice>0)d*=1.5;if(k==='heavy'&&p.grudge){d*=p.grudge;p.grudge=0}
 const shine=f.st==='wind'&&!f.fake&&f.T-f.t<=SHINE+m.shine,meets=f.k==='hug'||f.k==='slam'||side===f.side;
 if(f.st==='wind'&&shine&&(k==='heavy'||meets)&&f.k!=='rattle'&&p.cool>.42){d=(k==='heavy'?d*1.35:12)*m.counter;hurt(S,d,true,side,'counter',big);S.st.counter++;heat(S,20);sip(S);say(S,'counter',{side,k:f.k});if(m.boom&&f.st==='wind')hurt(S,m.boom,true,0,'boom');if(w){S.know[w.k]=1;S.wait=null}if(f.st==='wind')opens(S,1.35);S.slow=.32;return}
 if(w&&w.k!=='tap'&&w.k!=='heavy'&&w.k!=='puff'&&w.k!=='knead'&&w.k!=='hot')return;
 if(f.st==='idle'||f.st==='bow'||f.st==='show'){
  if(f.trick==='sulk'&&f.fakeOpen){say(S,'trap',{side});f.fakeOpen=false;f.q.unshift(side<0?'jL':'jR');f.quick=.5;begin(S);return}
  if(f.shut===2||f.shut===side){
   if(k==='light'){say(S,'shut',{side});spend(S,3);f.mad++;if(f.mad>=3){f.mad=0;f.q.unshift(side<0?'jL':'jR');f.quick=.72;begin(S)}return}
   hurt(S,d*.3,true,side,'crush',big);f.t=Math.max(f.t,f.T-.3);if(f.trick!=='thin'&&f.trick!=='shut')f.shut=-side;f.shT=0;return}
  if(k==='heavy'&&!S.first){hurt(S,d*.55,true,side,'crush',big);f.shut=side;f.shT=0;f.t=Math.max(f.t,f.T-.3);return}
  hurt(S,d,k==='heavy',side,'hit',big);f.mad++;if(f.mad>=3&&!S.first){f.mad=0;f.shut=f.trick==='thin'||f.trick==='shut'?2:side;f.shT=0;if(k==='light'){f.q.unshift(side<0?'jL':'jR');f.quick=.8;begin(S);return}}
  if(w&&(w.k==='tap'||w.k==='heavy'&&k==='heavy'))step1(S,k);return}
 if(f.st==='puff'){if(k==='heavy'){say(S,'burst');hurt(S,d*1.2,true,side,'burst',big);S.know.puff=1;S.wait=null;opens(S,1.5)}else hurt(S,d*.5,false,side,'hit');return}
 if(f.st==='open'){if(!again)f.hits++;
  /* changing hands: each punch from the other side counts for more, and from the fourth on the dents stay */
  if(k==='light'&&!again){f.kn=f.kn&&side===f.ks?1:f.kn+1;f.ks=side}const n=f.kn,kn=1+(.055+m.kn)*Math.min(n-1,7);let add=0;
  if(k==='heavy'){if(n>=3){const q=Math.min(n,10);add=q*q*.5*m.fold*(1+m.kn*5);S.st.knead++;say(S,'kneaded',{n,side})}f.kn=0}else if(n>1)say(S,'knead',{n,side});
  hurt(S,d*1.15*(k==='light'?kn:1)+add,k==='heavy'||n>=4,side,'open',big);if(f.st==='open'&&f.hits>=8){f.t=Math.max(f.t,f.T-(f.kn>=4&&!m.twice?1.15:.12));f.hits=0}
  if(w&&w.k==='hot'&&k==='heavy'){S.know.hot=1;S.wait=null;return}if(w&&w.k==='knead'){if(w.want!=='heavy'){w.side=-side;w.t=0;if(f.kn>=6){w.want='heavy';w.side=0;w.no=w.all=0}else if((w.hits=(w.hits||0)+1)>12)unwait(S)}else{S.know.knead=1;S.wait=null;f.t=0;f.T=1.2}}if(w&&(w.k==='tap'||w.k==='heavy'&&k==='heavy'))step1(S,k);return}
 if(f.st==='wind'&&k==='heavy'&&f.k==='jab'){hurt(S,d,true,side,'hit',big);if(f.st==='wind')opens(S,.55);return}
 hurt(S,d*(f.st==='wind'?.4:1),k==='heavy',side,'hit',big)}
function heat(S,n){const p=S.p,b=p.heat;p.heat=clamp(b+n*S.m.heat,0,100);if(b<100&&p.heat>=100)say(S,'hot')}
function hurt(S,d,flat,side,how,big){const f=S.f,p=S.p;
 if(f.crust&&is(S,'crust')){if(flat){f.crust=0;f.crT=0;d+=4;say(S,'crack',{side})}else{d*=.35;say(S,'tock',{side})}}
 if(big){p.heat=Math.min(60,S.m.again);S.cast=S.rec;S.st.cast++;if(S.lend)S.know.hot=1;say(S,'big',{side,rec:S.rec})}
 f.hp-=d;S.st.hit+=d;if(how==='burn'){f.sT=0}else if(flat){f.soft=0;f.dents.length=0}else{f.soft+=d*.72;f.sT=0;f.dents.push({side,y:S.r(),t:0});if(f.dents.length>7)f.dents.shift()}
 if(how!=='burn'&&how!=='thorn')heat(S,how==='open'&&f.kn&&!big?1.6+(f.kn>=4?1:0):flat?5:1.6);say(S,'hit',{side,flat,d,how,big});
 if(S.first&&f.hp<8&&S.lesson<6)f.hp=8;
 if(f.hp<=0){f.hp=0;f.downs++;S.st.flat++;f.soft=0;f.st='down';f.t=0;f.q=[];f.next=null;f.look=0;f.count=0;f.fakeOpen=false;f.ice=0;S.later.length=0;S.cast='';S.wait=null;S.toss=null;say(S,'flat',{n:f.downs});S.slow=.5;
  if(f.downs>=S.need){f.st='out';S.over='won';S.how='flat';S.ph='over';S.pt=0;drop(S);say(S,'over',{won:true})}}}
function opens(S,t){const f=S.f;f.st='open';f.t=0;f.T=t*S.m.open;f.hits=0;f.q=[];f.plan=[];f.mad=0;f.fake=false;f.fakeOpen=false;f.kn=0;f.ks=0;f.ice=0;f.tinned=0}
/* the special blow does what it does, once the heavy one has landed */
function cast(S){const k=S.cast,f=S.f,p=S.p;S.cast='';if(S.ph!=='fight'||['down','rise','out'].includes(f.st))return;
 if(k==='tin'){opens(S,1);f.T=3;f.hits=-4;f.tinned=1}else if(k==='ice'){opens(S,1);f.T=2.4;f.hits=-4;f.ice=2.4}else if(k==='loaf')S.later=[{t:.2,s:-1},{t:.38,s:1},{t:.56,s:-1}];else if(k==='timer')S.egg=7;else if(k==='coals')S.burn=10;else if(k==='pound')S.butter=7;else if(k==='spoon')p.hp=Math.min(p.max,p.hp+40);say(S,'cast',{k})}

/* ---- the dough thinks */
const flip=(S,c)=>{const f=S.f;return c==='L'?-1:c==='R'?1:c==='y'?-f.last:S.r()<.5?-1:1};
/* chosen a moment before it starts, so that a lean, a wink or a look tells the truth about what comes, not about what has been */
function choose(S){const f=S.f;let F=S.F,lv=S.shift?Math.min(2,Math.floor((S.shift-1)/5)+f.downs):Math.min(f.downs+(S.old?1:0),2);
 if(F.trick==='borrow'){const pool=[[1,2,3,4,6,7],[8,9,11,12,13,15],[16,17,18,19,21,22,14]][lv];let k;do k=pool[Math.floor(S.r()*pool.length)];while(k===f.mask);f.mask=k;const G=FOES[k];f.trick=G.trick||'';F=G;f.rule=PLACE[G.p].rule;if(f.rule!=='crust')f.crust=0;lv=Math.min(2,1+(S.r()*2|0));f.shut=f.trick==='thin'||f.trick==='shut'?2:f.shut===2?(S.r()<.5?-1:1):f.shut;f.shT=0;say(S,'mask',{k})}
 const L=F.ph[lv];let s;do s=L[Math.floor(S.r()*L.length)];while(L.length>1&&s===f.lastPh);f.lastPh=s;f.last=S.r()<.5?-1:1;
 /* sides are settled now, so that whoever looks closely can know them before the first blow */
 const q=s.split(' ').map(t=>{const c=t[1];if(!c)return t;const d=flip(S,c);f.last=d;return t[0]+(d<0?'L':'R')});f.next=q;
 const real=q.find(t=>/^[jh]/.test(t));f.look=real?(real[1]==='L'?-1:1):0}
function phrase(S){const f=S.f;if(!f.next)choose(S);f.q=f.next;f.next=null;
 if(f.trick==='show'){f.plan=f.q.filter(t=>/^[jhms]/.test(t)).map(t=>({k:t[0],s:t[1]==='L'?-1:t[1]==='R'?1:0}));f.st='show';f.t=0;f.T=.42*f.plan.length+.25;say(S,'show');return}
 begin(S)}
function begin(S){const f=S.f,t=f.q.shift();f.t=0;f.fake=false;f.fakeOpen=false;
 if(!t){f.st='idle';if(!f.next)f.look=0;f.T=S.F.gap*(f.downs>1?.8:f.downs?.9:1)*(1+S.r()*.35);f.shT=0;f.plan=[];if(f.trick==='thin'||f.trick==='shut')f.shut=2;return}
 const c=t[0],s=t[1]==='L'?-1:t[1]==='R'?1:0;
 if(c==='-'){f.st='idle';f.T=.42;f.mid=true;return}
 if(c==='t'||c==='T'){f.st=c==='t'?'open':'idle';f.T=1.25;f.hits=0;f.fakeOpen=c==='T';f.mid=true;f.shut=c==='T'?0:f.shut;say(S,c==='t'?'yawn':'sham');return}
 if(c==='e'){f.st='puff';f.T=1.7;say(S,'puff');return}
 if(c==='b'){f.st='bow';f.T=.62;const n=f.q[0]||'';f.side=n[1]==='R'?1:n[1]==='L'?-1:0;f.quick=.6;say(S,'bow');return}
 if(c==='~'){f.st='wind';f.k='jab';f.fake=true;f.side=f.from=s;f.T=.44/f.sp;say(S,'feint',{side:s});return}
 const b=BLOW[c];f.st='wind';f.k=b.n;f.c=c;f.side=s||(S.r()<.5?-1:1);f.from=f.side;f.n=0;f.who=f.side<0?0:1;
 let T=b.wind/f.sp*(f.quick||1);f.quick=0;if(f.trick==='show')T*=.74;
 if(f.trick==='late'||f.trick2==='late')T+=[0,.3,.62][Math.floor(S.r()*3)];
 if(f.trick==='waltz'&&c!=='j')T*=1.05;
 if(f.trick==='pass'&&c!=='m'&&c!=='s'){f.side=-f.from;T*=1.12}   /* side is where it will come from; from is where the lump is first */
 f.T=Math.max(T,c==='j'?.42:.5);if(S.F.id==='cros')f.T*=[1.08,.95,.86][f.downs]||.86;
 say(S,'wind',{k:f.k,side:f.from})}
function strike(S){const p=S.p,f=S.f,b=BLOW[f.c],m=S.m,near=p.lean&&p.lt<=LEAN+(is(S,'cold')?.12:0)-.04,away=f.k==='hug'?false:f.k==='swing'?p.lean===-f.side:true,snap=p.lt<=SNAP+m.snap+(S.egg>0?.12:0);
 const last=!f.q.length&&f.k!=='rattle';let res;
 if(near&&away){res=snap?'snap':'miss';if(snap&&f.k!=='rattle'){S.st.snap++;heat(S,17);S.slow=.5;sip(S)}else heat(S,5)}
 else{const dmg=b.dmg*f.dmg*DMG*(p.act?1.2:1);
  if(p.held&&canAct(p)&&f.k!=='hug'){if(m.bounce&&p.hold<.24){res='bounce';S.st.snap++;heat(S,14)}else{res='block';p.guard-=b.grd*m.grd*(S.shift>12?1+(S.shift-12)*.07:1);p.hp-=S.shift>DAWN?dmg*.06:0;p.hold=0;p.ready=false;p.hp=Math.max(1,p.hp-dmg*.1);S.st.block++;heat(S,2);if(p.guard<=0){res='broken';p.guard=60;p.stun=1.35;drop(S)}}}
  else if(S.butter>0)res='slip';else if(p.slip){p.slip--;res='slip'}
  else{res='hit';p.hp-=dmg;p.soft=Math.min(p.soft+dmg*.45,p.max*.4);p.sT=0;p.stun=f.k==='jab'||f.k==='rattle'?.24:.46;S.st.took+=dmg;S.st.by[f.k]=(S.st.by[f.k]||0)+1;drop(S);p.act='';p.grudge=m.grudge;heat(S,4);if(m.thorn)S.later.push({t:.12,s:f.side,d:m.thorn,how:'thorn'})}}
 const tried=near&&!away;say(S,'strike',{k:f.k,side:f.side,res,tried});
 if(res==='hit'&&p.hp<=0){p.hp=0;p.downs++;p.soft=0;S.toss=null;say(S,'floor',{n:p.downs});S.slow=.4;f.q=[];f.st='idle';f.t=0;f.T=9;
  if(S.shift?S.revs<p.downs:p.downs>=3){S.over='lost';S.how='flat';S.ph='over';S.pt=0;say(S,'over',{won:false})}else{p.need=7+p.downs*4;p.taps=0;p.cnt=0;p.stun=0;p.puffed=0;p.lean=0}return}
 if(f.k==='rattle'&&++f.n<b.n4){f.t=f.T-b.gap/Math.max(1,f.sp*.95);return}
 if((res==='snap'&&f.k!=='rattle')||res==='bounce'){f.spent=2.1;f.q=[]}
 else if(last||f.k==='rattle'&&!f.q.length)f.spent=res==='miss'||res==='snap'?b.open:res==='block'?(f.k==='rattle'?1.15:.62):res==='slip'?1:0;
 else f.spent=0;
 f.st='hit';f.t=0;f.T=f.spent?.16:.27}

/* the first minute: every new thing waits for you, and nothing can go wrong */
function step1(S,k){if(!S.first)return;const f=S.f;
 if(S.lesson===0&&++f.pat>=3||S.lesson===2&&++f.pat>=3){f.pat=0;S.wait=null;S.lesson++;f.st='idle';f.t=0;f.T=.7;f.mad=0;f.shut=0;S.know.light=1}
 else if(S.lesson===4){S.know.heavy=1;S.wait=null;S.lesson=6;f.st='open';f.t=0;f.T=1;f.shut=1}}
function lesson(S){const f=S.f;f.pat=f.pat||0;f.shut=S.lesson<6?0:f.shut;
 if(S.lesson===0){S.wait={k:'tap',want:'tap'};return true}
 if(S.lesson===1&&f.st==='idle'&&f.t>f.T){f.q=['jL'];S.know.jab=0;begin(S);S.lesson=1.5;return false}
 if(S.lesson===1.5&&f.st==='open'){S.lesson=2;S.wait={k:'tap',want:'tap'};return true}
 if(S.lesson===1.5&&f.st==='idle'){S.lesson=1;f.t=0;f.T=.9;return false}   /* it got through after all: once more */
 if(S.lesson===3&&f.st==='idle'&&f.t>f.T){f.st='open';f.T=99;f.hits=-99;S.lesson=4;S.wait={k:'heavy',want:'heavy'};return true}
 return false}

/* ---- one sixtieth of a second */
function step(S){if(S.batch)return stepBatch(S);let dt=STEP;const p=S.p,f=S.f,m=S.m;S.t+=dt;S.pt+=dt;S.lamp+=dt;if(S.slow>0){S.slow-=dt;dt*=.34}
 if(S.ph==='enter'){if(S.pt>(S.first?.5:1.15)){S.ph='fight';S.pt=0;f.t=0;say(S,'bell',{n:S.round})}return}
 if(S.ph==='over'){if(p.act)p.aT+=dt;p.lt+=dt;return}
 if(S.ph==='corner'){p.lt+=dt;if(S.pt>2.6){S.ph='fight';S.pt=0;S.round++;S.clock=ROUND_T;f.st='idle';f.t=0;f.T=S.F.gap;f.q=[];p.slip=m.slip;say(S,'bell',{n:S.round})}return}
 /* the mitts */
 p.lcd=Math.max(0,p.lcd-dt);p.lt+=S.egg>0&&p.lean&&f.st==='wind'?dt*.5:dt;if(p.lean&&p.lt>LEAN+(is(S,'cold')?.14:0)){p.lean=0;p.lt=9}
 if(p.stun>0&&(p.stun-=dt)<=0)p.stun=0;if(p.puffed>0&&(p.puffed-=dt)<=0){p.puffed=0;p.breath=45}
 if((p.rest-=dt)<0&&!p.puffed)p.breath=Math.min(100,p.breath+dt*34*m.regen*(is(S,'cold')?.68:1));
 if(p.held&&canAct(p)){p.hold+=dt;if(!p.ready&&p.hold>GATHER*m.gather){p.ready=true;say(S,'ready')}if(S.wait&&S.wait.want==='guard'&&p.hold>.16){S.know[S.wait.k]=1;S.wait=null}}else if(p.held)p.hold=0;
 if(!p.held)p.guard=Math.min(100,p.guard+dt*13);
 if((p.sT=(p.sT||0)+dt)>2.2&&p.soft>0){const q=Math.min(p.soft,dt*4);p.soft-=q;p.hp=Math.min(p.max,p.hp+q)}
 if(p.act){p.aT+=dt;const at=p.act==='light'?.06:.12;if(!p.done&&p.aT>=at){p.done=true;land(S,p.act,p.side);if(S.cast)cast(S);if(S.ph!=='fight')return}if(m.twice&&p.act==='light'&&!p.second&&p.aT>=.15){p.second=true;land(S,'light',p.side,true);if(S.ph!=='fight')return}if(p.aT>(p.act==='light'?.2:.36))p.act=''}
 /* what a special blow left behind */
 for(let i=0;i<S.later.length;i++){const q=S.later[i];if((q.t-=dt)<=0){S.later.splice(i--,1);if(!p.need&&!['down','rise','out'].includes(f.st))hurt(S,q.d||13*m.heavy,true,q.s,q.how||'loaf');if(S.ph!=='fight')return}}
 if(!S.wait&&!p.need){if(S.egg>0)S.egg-=dt;if(S.butter>0)S.butter-=dt;if(S.burn>0&&!['down','rise'].includes(f.st)){const a=Math.ceil(S.burn*2);S.burn-=dt;if(Math.ceil(S.burn*2)<a){hurt(S,1.7,false,0,'burn');if(S.ph!=='fight')return}}}
 /* down on the floor: tap to get up */
 if(p.need){p.cnt+=dt;const n=Math.floor(p.cnt);if(n!==p.lastN&&n>0){p.lastN=n;say(S,'count',{n})}if(p.taps>=p.need){p.need=0;p.lastN=0;p.hp=Math.min(p.max,(p.downs===1?66:52)+m.up);p.breath=100;p.guard=100;f.st='idle';f.t=0;f.T=1.1;say(S,'up')}else if(p.cnt>10){S.over='lost';S.how='count';S.ph='over';S.pt=0;say(S,'over',{won:false})}return}
 if(S.first&&S.lesson<6&&lesson(S))return;
 if(S.wait){const w=S.wait;if(w.k==='knead'||w.k==='hot'){w.all=(w.all||0)+dt;if(!p.held&&!p.act&&(w.t=(w.t||0)+dt)>9||w.all>13&&!p.ready)unwait(S)}return}
 /* on the night shift nobody can be kept waiting */
 if(S.shift&&(S.age+=dt)>S.sour){S.sour+=12;f.sp*=1.08;f.dmg*=1.2;say(S,'sour')}
 /* dents rise again, crust comes back */
 f.sT+=dt;if(f.sT>1.1&&f.soft>0&&f.st!=='down'){const q=Math.min(f.soft,dt*5.5*m.rise);f.soft-=q;f.hp=Math.min(f.max,f.hp+q);if(f.soft<=.01)f.dents.length=0}for(const d of f.dents)d.t+=dt;
 if(is(S,'crust')&&!f.crust&&(f.crT+=dt)>8){f.crust=1;say(S,'crusty')}
 if(S.egg>0&&f.st!=='down'&&f.st!=='open')dt*=.5;f.t+=dt;if(f.ice>0)f.ice-=dt;
 if(f.st==='down'){const n=Math.floor(f.t/.62);if(n!==f.count){f.count=n;if(n)say(S,'count',{n,f:1})}p.guard=100;p.hp=Math.min(p.max,p.hp+dt*1.5);if(f.t>.62*(4.4+f.downs*1.6)){f.st='rise';f.t=0;f.T=.9;f.hp=f.max*(S.shift?.7:f.downs===1?.82:.66);f.sp*=1.045;say(S,'rise')}return}
 if(f.st==='rise'){if(f.t>f.T){f.st='idle';f.t=0;f.T=.8;f.crust=is(S,'crust')?1:0;f.shut=f.trick==='thin'||f.trick==='shut'?2:1}return}
 /* the clock of the round */
 if((!S.first||S.lesson===6)&&!S.shift){S.clock-=dt;if(S.clock<=0&&f.st==='idle'||S.clock<-6)return bell(S)}
 /* friends behind the counter, flour from the window */
 if(is(S,'gust')){S.gust=Math.max(0,S.gust-dt);if((S.gustN-=dt)<0){S.gustN=8.5+S.r()*4;S.gust=2.6;say(S,'gust')}}else S.gust=0;
 if(is(S,'toss')&&!S.toss&&f.st==='idle'&&(S.tossN-=dt)<0){S.tossN=7+S.r()*4;S.toss={side:S.r()<.5?-1:1,t:0,T:1.25};say(S,'toss',{side:S.toss.side})}
 if(S.toss&&(S.toss.t+=dt)>=S.toss.T){const o=S.toss,near=p.lean&&p.lt<LEAN;S.toss=null;let res='hit';if(near)res='miss';else if(p.held&&canAct(p)){res='block';p.guard-=8*m.grd;p.hold=0;p.ready=false;if(p.guard<=0){p.guard=60;p.stun=1.2;res='broken';drop(S)}}else{p.hp=Math.max(4,p.hp-7*f.dmg);p.stun=.2;S.st.took+=7*f.dmg}say(S,'raisin',{side:o.side,res})}
 switch(f.st){
 case'idle':f.shT+=dt;if(f.shut!==2&&f.shut!==0&&f.shT>1.3){f.shT=0;f.shut=-f.shut;f.mad=0;say(S,'shift')}
  if(f.t>=f.T-.5&&!f.next&&!f.q.length&&!f.mid&&!S.toss&&!(S.first&&S.lesson<6))choose(S);
  if(f.t>=f.T&&!S.toss&&!(S.first&&S.lesson<6)){f.fakeOpen=false;if(f.shut===0&&!S.first)f.shut=1;if(f.q.length||f.mid){f.mid=false;begin(S)}else phrase(S)}break;
 case'show':case'bow':if(f.t>=f.T)begin(S);break;
 case'puff':f.hp=Math.min(f.max,f.hp+dt*9);if(!S.know.puff&&f.t>.8){S.wait={k:'puff',want:'heavy'};}if(f.t>=f.T){say(S,'puffed-up');begin(S)}break;
 case'open':if(S.lend&&!S.know.hot&&!S.noteach&&p.heat>=100&&f.t>.1&&!p.act&&!p.held&&!p.stun&&!p.puffed){S.wait={k:'hot',want:'heavy',side:0,no:0};p.breath=Math.max(p.breath,50);return}
  if(!S.know.knead&&!S.noteach&&!S.lend&&S.i>0&&!S.shift&&S.extra==null&&!S.first&&f.T>1&&f.t>.1&&!p.act&&!p.held&&!p.stun&&!p.puffed&&!f.yawnT){S.wait={k:'knead',want:'tap',side:-1,no:0};p.breath=Math.max(p.breath,90);return}
  if(f.t>=f.T){f.tinned=0;f.st='idle';f.t=0;f.T=.5;f.shT=0;if(f.q.length||f.mid){f.mid=true}f.shut=f.trick==='thin'||f.trick==='shut'?2:S.r()<.5?-1:1}break;
 case'wind':if(f.fake){if(f.t>=f.T)begin(S);break}
  if(!S.know[f.k]&&f.T-f.t<=SHINE*.5&&S.extra==null&&!p.stun&&!p.puffed&&!(p.lean&&p.lt+f.T-f.t<=LEAN+(is(S,'cold')?.12:0)-.04&&(f.k!=='swing'||p.lean!==f.side)&&f.k!=='hug')&&!(p.held&&(f.k==='rattle'||f.k==='jab'))){S.wait={k:f.k,side:f.side,want:f.k==='hug'?'tap':f.k==='rattle'?'guard':'lean'};p.breath=Math.max(p.breath,40);p.lcd=0;return}
  if(!S.shone&&f.k!=='rattle'&&f.T-f.t<=SHINE+m.shine){S.shone=true;say(S,'shine',{side:f.side,k:f.k})}
  if(f.t>=f.T){S.shone=false;strike(S)}break;
 case'hit':if(f.t>=f.T){if(f.spent){const t=f.spent;f.spent=0;opens(S,t)}else begin(S)}break}
 if(f.st!=='wind')S.shone=false}
function bell(S){const p=S.p,f=S.f;drop(S);p.act='';p.lean=0;S.toss=null;say(S,'ring',{n:S.round});
 if(S.round>=ROUNDS){const a=f.downs*1.2+1-f.hp/f.max,b=p.downs*1.2+1-p.hp/p.max;S.over=a>=b?'won':'lost';S.how='points';S.ph='over';S.pt=0;say(S,'over',{won:S.over==='won'});return}
 S.ph='corner';S.pt=0;p.hp=Math.min(p.max,p.hp+14+S.m.tea);p.soft=0;p.breath=100;p.guard=100;p.stun=p.puffed=0;f.hp=Math.min(f.max,f.hp+f.soft);f.soft=0;f.dents.length=0;f.st='idle';f.t=0}
/* what is written down after a bout. Three marks: beaten, never on the floor, five last-instant answers */
function settle(B,S){if(S.batch)return settleBatch(B,S);const won=S.over==='won',i=S.i,r={won,how:S.how,marks:0,fresh:0,gift:null,place:false,end:false,snaps:S.st.snap+S.st.counter};B.snap+=S.st.snap;B.flat+=S.st.flat;
 if(won)r.marks=1|(S.p.downs?0:2)|(r.snaps>=5?4:0);r.before=total(B);
 B.warm=0;if(S.shift){const R=B.run;r.shift=S.shift;delete R.left;delete R.fd;delete R.pd;delete R.kept;if(!won){r.best=R.n>=B.far&&R.n>0;r.n=R.n;r.top=R.top;B.run=null;return r}
  R.n++;R.rev+=S.p.downs;R.hp=Math.round(clamp(S.p.hp+(R.n>=DAWN?0:SHIFT.heal*tired(R.n))+S.m.heal,1,S.p.max));const a=farLoaves(B.far);B.far=Math.max(B.far,R.n);r.more=farLoaves(B.far)-a;R.more=r.more;if(R.n===DAWN){B.dawn++;r.dawn=B.dawn}R.pick=shiftOffer(R,R.n%5===0);R.buns=R.n%5===0?1:0;return r}
 if(S.extra!=null){if(won){B.n++;B.best=Math.max(B.best,B.n)}return r}
 if(!won){B.lose[i]=Math.min(9,(B.lose[i]||0)+1);return r}
 if(S.old)r.marks|=8;
 r.fresh=r.marks&~(B.st[i]||0);B.st[i]=(B.st[i]||0)|r.marks;B.lose[i]=0;
 if(i===B.at){B.at++;if(B.at>=FOES.length){r.end=true}else{r.place=FOES[B.at].p!==FOES[i].p;if(r.place)B.brk=FOES[B.at].p;B.due=offer(B);r.gift=B.due}}return r}
const offer=B=>{const l=GIFTS.filter(k=>!B.own.includes(k));return l.length?[l[0],...l.slice(1).filter(k=>!!MITTS[k]!==!!MITTS[l[0]]).slice(0,1).concat(l.slice(1)).slice(0,1)]:null};
const take=(B,k)=>{if(!B.due||!B.due.includes(k))return false;B.due=null;B.own.push(k);if(HABITS[k]){if(B.on.length<slots(B))B.on.push(k)}else B.mitt=k;return true};
/* ---- the break between two places: small buns hop up, left and right. Tap the side, hold for a big one, leave the burnt ones alone */
function batch(B,o={}){const p=clamp(o.p||0,0,5),S=bout(B,{i:FOES.findIndex(f=>f.p===p+1),seed:o.seed||1});S.first=false;S.rules=[];S.f.crust=0;S.f.trick='';S.f.shut=0;S.m=mods(B);S.p.heat=0;S.batch={p,t:0,T:24,next:.5,buns:[],score:0,max:0,N:30+p*2,run:0,miss:0,burnt:0,n:0,shift:!!o.shift};S.bp=p;return S}
function stepBatch(S){let dt=STEP;const p=S.p,b=S.batch;S.t+=dt;S.pt+=dt;
 if(S.ph==='enter'){if(S.pt>1.5){S.ph='fight';S.pt=0;say(S,'bell',{n:1})}return}if(S.ph!=='fight')return;
 if(p.stun>0)p.stun=Math.max(0,p.stun-dt);if(p.held&&canAct(p)){p.hold+=dt;if(!p.ready&&p.hold>.42){p.ready=true;say(S,'ready')}}else if(p.held)p.hold=0;
 if(p.act){p.aT+=dt;if(!p.done&&p.aT>=(p.act==='light'?.05:.1)){p.done=true;bop(S,p.act,p.side)}if(p.aT>(p.act==='light'?.16:.3))p.act=''}
 if(S.wait)return;b.t+=dt;
 for(const q of b.buns){if(q.gone){q.gt+=dt;continue}q.t+=dt;if(q.t>.3&&(q.k==='bun'&&!S.know.bun||q.k==='big'&&!S.know.bigbun)){S.wait={k:q.k==='big'?'bigbun':'bun',want:q.k==='big'?'heavy':'tap',side:q.side||0};return}
  if(q.t>=q.T){q.gone='left';q.gt=0;if(q.k!=='burnt'){b.run=0;b.miss++;say(S,'left',{side:q.side})}}}
 b.buns=b.buns.filter(q=>!q.gone||q.gt<.7);const live=b.buns.filter(q=>!q.gone),u=b.max/b.N;
 if(b.max<b.N){if((b.next-=dt)<=0){const free=[-1,1].filter(s=>!live.some(q=>q.side===s||!q.side)),hard=b.p*.035,x=S.r();b.n++;
   let k=b.t<4?'bun':x<.1+hard*.5?'big':x<.3+hard?'burnt':x<.36+hard?'gold':'bun';const room=b.N-b.max;if(k==='big'&&room<4||k==='gold'&&room<3)k='bun';if(k==='big'&&live.length)k='bun';if(k==='burnt'&&b.lastB)k='bun';
   if(!free.length){b.next=.15}else{const s=free[Math.floor(S.r()*free.length)];b.lastB=k==='burnt';b.buns.push({k,side:k==='big'?0:s,t:0,T:k==='big'?1.9:k==='gold'?.8:mix3(1.2,.68,u)-hard,gone:'',gt:0,id:b.n});if(k!=='burnt')b.max+=k==='big'?4:k==='gold'?3:1;b.next=k==='big'?1.35:mix3(.78,.34,u)-hard*.5;say(S,'hop',{side:k==='big'?0:s,k})}}}
 else if(!live.length){S.over='won';S.ph='over';S.pt=0;say(S,'over',{won:true})}}
const mix3=(a,b,k)=>a+(b-a)*clamp(k,0,1);
function bop(S,k,side){const b=S.batch,q=b.buns.find(q=>!q.gone&&(q.side===side||!q.side)),w=S.wait;if(!q){say(S,'air',{side});return}
 if(q.k==='big'&&k==='light'){say(S,'tock',{side});return}
 if(w){S.know[w.k]=1;S.wait=null}q.gone=q.k==='burnt'?'burst':'in';q.gt=0;
 if(q.k==='burnt'){b.score=Math.max(0,b.score-2);b.run=0;b.burnt++;S.p.stun=.5;drop(S);say(S,'burnt',{side});return}
 b.run++;b.score+=q.k==='big'?4:q.k==='gold'?3:1;say(S,'bop',{side:q.side||side,k:q.k,n:b.run})}
const TRAY=[.45,.75,.95],batchStars=b=>TRAY.filter(q=>b.score>=Math.ceil(b.N*q)).length;
function settleBatch(B,S){const b=S.batch,n=batchStars(b),r={won:true,batch:true,stars:n,score:b.score,max:b.N,warm:n===3,before:total(B),fresh:0};if(n===3)B.warm=1;
 if(b.shift&&B.run){const R=B.run;R.buns=0;r.heal=6+n*9;R.hp=Math.min(R.hp+r.heal,100+mods(B,R).hp);return r}
 r.fresh=Math.max(0,n-B.bun[b.p]);B.bun[b.p]=Math.max(n,B.bun[b.p]);if(B.brk===b.p+1)B.brk=0;return r}
/* END SIM */
/* ---------- the print: a paper bag, dark lines, white ink, one red, one more colour for each place */
const INK={paper:'#c99a64',D:'#38211a',W:'#fff6e4',R:'#d9361f',S:'#4d7f8f',M:'#a9743f',G:'#e3a245',C:'#8a4f22'};
const PAPER={
 table:{paper:'#cda06b',S:'#3f7d86',M:'#b3814b'},window:{paper:'#b3aa8c',S:'#2f6b93',M:'#948a6b'},cellar:{paper:'#80604a',S:'#d8a03a',M:'#664a38'},
 oven:{paper:'#dd9653',S:'#8c2f4b',M:'#c27a3a'},cold:{paper:'#a9bdb9',S:'#3a6ea5',M:'#8aa19e'},shop:{paper:'#e6ab97',S:'#2f7a62',M:'#cf8d79'},jar:{paper:'#ebc06a',S:'#7a4a8f',M:'#d3a34c'}};
const FONT='"Cooper Black","Rockwell","Roboto Slab",Georgia,serif';
let g=null,P={...INK};const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*(3-2*k),hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const usePaper=id=>{P={...INK,...PAPER[id]}};
const path=f=>{g.beginPath();f()};
/* fill a hair out of place, line on top: that is what makes it look printed */
function ink(f,fill,lw=3.4,line=P.D,off=1.6){g.beginPath();f();if(fill){g.save();g.translate(-off,off*.8);g.fillStyle=fill;g.fill('evenodd');g.restore()}if(lw){g.beginPath();f();g.strokeStyle=line;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke()}}
const smooth=(p,open)=>{const n=p.length;if(open){g.moveTo(p[0][0],p[0][1]);for(let i=1;i<n-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(p[n-1][0],p[n-1][1]);return}g.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const q=p[(i+1)%n];g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+q[0])/2,(p[i][1]+q[1])/2)}g.closePath()};
const oval=(x,y,a,b=a,r=0)=>{g.moveTo(x+a*cos(r),y+a*sin(r));g.ellipse(x,y,a,b,r,0,TAU)},rect=(x,y,w,h,r=0)=>{if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)};
const stroke=(f,lw=3,c=P.D)=>{g.beginPath();f();g.strokeStyle=c;g.lineWidth=lw;g.lineCap=g.lineJoin='round';g.stroke()},fill=(f,c=P.D)=>{g.beginPath();f();g.fillStyle=c;g.fill('evenodd')};
const star4=(x,y,r,q=.22)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,d=i%2?r*q:r;g[i?'lineTo':'moveTo'](x+cos(a)*d,y+sin(a)*d)}g.closePath()};
/* the coarse dots of a cheap press, as a shade */
const DOTS={};function dots(c,s=6){const k=c+s;if(DOTS[k])return DOTS[k];const q=document.createElement('canvas');q.width=q.height=s*2;const h=q.getContext('2d');h.fillStyle=c;for(const[x,y]of[[s/2,s/2],[s*1.5,s*1.5]]){h.beginPath();h.arc(x,y,s*.27,0,TAU);h.fill()}return DOTS[k]=g.createPattern(q,'repeat')}

/* ---------- the dough. Body outline from a rounded box; everything on it goes through one bend, so faces and toppings follow the punch */
const LOOK={
 crumb:{w:168,h:142,n:2.3,face:-74},stick:{w:74,h:236,n:3.4,face:-176},dot:{w:186,h:184,n:2,face:-128,hole:[0,-62,25]},tin:{w:164,h:206,n:3.2,face:-136},
 pretz:{w:214,h:186,n:2.1,face:-112,holes:[[-60,-98,24,27],[60,-98,24,27],[0,-32,25,17]]},matt:{w:206,h:186,n:2.5,face:-108},plait:{w:142,h:214,n:2.6,face:-150},long:{w:92,h:262,n:2.7,face:-196},
 olive:{w:204,h:172,n:4,face:-92},poppy:{w:170,h:168,n:2.05,face:-92},raisin:{w:172,h:190,n:3,face:-110},rye:{w:196,h:212,n:2.6,face:-128,dark:1},
 pop:{w:178,h:184,n:2.2,face:-112},bagel:{w:196,h:190,n:2.1,face:-56,hole:[0,-128,24]},calz:{w:212,h:150,n:2,face:-70},pizza:{w:210,h:208,n:2,face:-104},
 cros:{w:206,h:170,n:2,face:-84},chip:{w:186,h:164,n:2.4,face:-86},claire:{w:104,h:226,n:2.7,face:-158},strudel:{w:212,h:160,n:3,face:-96},
 ginger:{w:172,h:216,n:2,face:-164,brown:1},halves:{w:214,h:148,n:2.2,face:-76},brioche:{w:204,h:206,n:2.4,face:-98},mother:{w:190,h:232,n:3,face:-174}};
const WARP={ /* how the outline of each one differs from the rounded box: takes angle parts and a point, gives a point */
 tin:(x,y,h)=>[x*(y<-h*.56?1.13:.93),y],pop:(x,y,h)=>[x*(y>-h*.42?.62+.1*(-y/h):1.06),y],plait:(x,y,h)=>[x*(1+.13*abs(sin(y/h*Math.PI*3.02))),y],matt:(x,y,h)=>[x*(1+.05*sin(y*.09+1)),y+5*sin(x*.07)],
 chip:(x,y)=>[x*(1+.05*sin(y*.11)),y+6*sin(x*.06+.6)],calz:(x,y,h)=>[x,y>-h*.25?y*.55-4:y],long:(x,y,h)=>[x*(1-.24*(-y/h)**4)+22*sin(-y/h*2.7)-10,y],cros:(x,y,h)=>y<-h*.4?[x*1.04,y+22+(abs(x)/103)**2.4*30]:[x*1.08,y+22-24*(1-(x/103)**2)],
 olive:(x,y)=>[x,y+3*sin(x*.13)],claire:(x,y)=>[x,y],pretz:(x,y,h)=>[x*(y>-h*.4?.82+.18*(-y/h/.4):1),y+(y<-h*.7?abs(x)<34?20*(1-abs(x)/34):0:0)],
 brioche:(x,y,h)=>y>-h*.42?[x*(.7+.36*(-y/h)/.42)+2.5*sin(y*.3),y]:[x*1.02,y*.84-h*.067],bagel:(x,y)=>[x,y],mother:(x,y,h)=>[x*(y<-h*.62?1.1:.92),y]};
function outline(id){const L=LOOK[id],W=WARP[id],p=[],N=40;for(let i=0;i<N;i++){const a=i/N*TAU,c=cos(a),s=sin(a),q=2/L.n;let x=L.w/2*Math.sign(c)*abs(c)**q,y=-L.h/2+L.h/2*Math.sign(s)*abs(s)**q;if(W)[x,y]=W(x,y,L.h);if(y>-8)y=-8+(y+8)*.4;p.push([x,y])}return p}
const EDGE={};for(const k in LOOK)EDGE[k]=outline(k);
let stale=false;const shades=(id,baked)=>{const L=LOOK[id];if(stale&&!baked&&!L.dark)return{f:L.brown?'#9c7445':'#dcc48f',l:P.D,s:P.C};if(baked)return{f:L.dark?'#6b3c1f':L.brown?'#a5622b':P.G,l:P.D,s:P.C};return L.dark?{f:'#6a4632',l:P.D,s:'#3a241b',lite:1}:L.brown?{f:'#b9793f',l:P.D,s:'#8a5226'}:{f:P.W,l:P.D,s:'#c9ad86'}};
/* one of them. q: bend(x,y) → [x,y], mood, look, blink, open mouth, t, spin, lid, dents, plan ... */
function body(id,q){const L=LOOK[id],b=q.bend||((x,y)=>[x,y]),C=shades(id,q.baked),pts=EDGE[id].map(p=>b(p[0],p[1])),at=(x,y,f)=>{const o=b(x,y),u=b(x+6,y);g.save();g.translate(o[0],o[1]);g.rotate(Math.atan2(u[1]-o[1],u[0]-o[0]));f();g.restore()},line=(a,lw=2.6,c=C.l)=>stroke(()=>smooth(a.map(p=>b(p[0],p[1])),1),lw,c),hole=(x,y,r,r2=r)=>{const a=[];for(let i=0;i<14;i++)a.push(b(x+cos(-i/14*TAU)*r,y+sin(-i/14*TAU)*r2));smooth(a)};
 const shape=()=>{smooth(pts);if(L.hole)hole(...L.hole);if(L.holes)for(const h of L.holes)hole(...h)};
 if(id==='halves'){halves(q,b,C);return}
 if(id==='ginger'){ginger(q,b,C,at,line);return}
 if(id==='brioche')knob(q,b,C);
 if(C.lite)stroke(shape,10,'#c9a37c');ink(shape,C.f,4.2,C.l,2.2);
 /* shade: dots along the lower right */
 g.save();g.beginPath();shape();g.clip('evenodd');g.translate(-L.w*.1,-L.h*.12);g.beginPath();g.rect(-400,-500,900,900);smooth(pts);g.fillStyle=dots(C.s);g.fill('evenodd');g.restore();
 (TOP[id]||(()=>{}))(q,{at,line,b,C,L,shape});
 if(q.dents)for(const d of q.dents){const x=d.side*L.w*(.27+.1*hash(d.y*9)),y=L.face+26+d.y*L.h*.2,k=Math.min(1,.35+q.soft);if(q.soft>.02)at(x,y,()=>{fill(()=>oval(0,0,12*k+2,10*k+1),C.s);stroke(()=>g.arc(0,0,13*k+2,-2.6,.4),3)})}
 face(id,q,at,C,L)}
/* faces */
function eye(k,s,look,C,R=1){const w=5.2*R;
 if(k==='x'){stroke(()=>{g.moveTo(-6,-6);g.lineTo(6,6);g.moveTo(6,-6);g.lineTo(-6,6)},3.4,C.ey);return}
 if(k==='swirl'){stroke(()=>{for(let i=0;i<22;i++){const a=i*.62+C.t*7,r=1+i*.42;g[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}},2.4,C.ey);return}
 if(k==='shut'){stroke(()=>g.arc(0,-3,7,.35,Math.PI-.35),3.2,C.ey);return}
 if(k==='wide'){ink(()=>oval(0,0,9,10),P.W,3,P.D,0);fill(()=>oval(look*3.4,1,3.2));return}
 fill(()=>oval(look*3,0,w,k==='half'?w*.7:w*1.22),C.ey);if(k==='half')stroke(()=>{g.moveTo(-8,-5);g.lineTo(8,-5)},3.2,C.ey);else fill(()=>oval(look*3-1.6,-2.4,1.7),P.W)}
function face(id,q,at,C,L){const m=q.mood||'calm',E={...C,ey:L.dark?P.W:P.D,t:q.t||0},gap={stick:15,long:17,claire:20,ginger:19,pretz:16,plait:25}[id]||30,fy=L.face,lk=q.look||0;
 const kind=s=>m==='flat'?'x':m==='dizzy'?'swirl':m==='hit'?(id.length%2?'shut':'wide'):m==='sleep'?'shut':m==='sham'?(s===1?'half':'shut'):m==='happy'?'shut':q.wink===s?'shut':m==='wind'?'wide':q.blink?'shut':'dot';
 if(id==='olive'){for(let i=0;i<9;i++){const x=[-62,-30,4,38,66,-50,-8,30,58][i],y=[-128,-140,-130,-142,-122,-96,-104,-100,-88][i];at(x,y,()=>{fill(()=>oval(0,0,10.5),q.baked?P.D:'#4a5a2a');const true1=i===(lk<0?0:4)&&lk,k=kind(1);if(k==='x'||k==='swirl')eye(k,1,0,{...E,ey:P.W});else if(k==='shut')stroke(()=>{g.moveTo(-5,0);g.lineTo(5,0)},2.4,P.W);else fill(()=>oval(true1?lk*4.5:(hash(i+Math.floor((q.t||0)*.7+i*.3))-.5)*7,true1?1:(hash(i*3+Math.floor((q.t||0)*.6))-.5)*6,true1?4.6:3.2),P.W)})}mouth(at,-62,m,E,q,1.1);return}
 for(const s of[-1,1])at(s*gap/1*(1),fy,()=>{eye(kind(s),s,lk,E);
  if(m==='wind'||m==='angry')stroke(()=>{g.moveTo(-s*9,-9);g.lineTo(s*9,-17)},4,E.ey);else if(id==='raisin'||id==='rye')stroke(()=>{g.moveTo(-s*9,-13);g.lineTo(s*10,-10)},4,E.ey);else if(id==='claire'||id==='brioche'||id==='dot')stroke(()=>{g.moveTo(s*5,-6);g.lineTo(s*12,-11);g.moveTo(s*2,-8);g.lineTo(s*7,-14)},2.6,E.ey)});
 mouth(at,fy+(gap>20?26:23),m,E,q,gap>20?1:.72);
 if(id==='long'||id==='rye')at(0,fy+15,()=>ink(()=>{g.moveTo(0,-2);g.bezierCurveTo(12,-12,24,2,id==='rye'?44:30,-8);g.bezierCurveTo(26,12,12,10,0,3);g.bezierCurveTo(-12,10,-26,12,id==='rye'?-44:-30,-8);g.bezierCurveTo(-24,2,-12,-12,0,-2)},id==='rye'?P.W:P.D,id==='rye'?2.4:0,P.D,0));
 if(['crumb','dot','poppy','claire','plait'].includes(id)&&!q.baked)for(const s of[-1,1])at(s*(gap+17),fy+13,()=>{g.globalAlpha*=.6;fill(()=>oval(0,0,8,5.5),'#eda48a');g.globalAlpha/=.6})}
function mouth(at,y,m,C,q,z){at(0,y,()=>{g.scale(z,z);const c=C.ey;
 if(m==='wind'||m==='angry')stroke(()=>{g.moveTo(-13,3);g.quadraticCurveTo(-6,-5,0,1);g.quadraticCurveTo(7,6,13,-2)},3.6,c);
 else if(m==='hit')ink(()=>oval(0,4,9,11),P.R,3,c===P.W?P.W:P.D,0);
 else if(m==='dizzy')stroke(()=>{g.moveTo(-14,2);for(let i=1;i<=6;i++)g.lineTo(-14+i*4.7,2+(i%2?5:-3))},3.4,c);
 else if(m==='happy')ink(()=>{g.moveTo(-14,-2);g.quadraticCurveTo(0,20,14,-2);g.closePath()},P.R,3,c===P.W?P.W:P.D,0);
 else if(m==='yawn'||m==='sham')ink(()=>oval(0,5,m==='yawn'?12:9,m==='yawn'?15:7),P.R,3,c===P.W?P.W:P.D,0);
 else if(m==='flat')stroke(()=>{g.moveTo(-10,4);g.quadraticCurveTo(0,-3,10,4)},3.4,c);
 else if(m==='puff')ink(()=>oval(0,2,5,6),P.D,0);
 else stroke(()=>{g.moveTo(-10,0);g.quadraticCurveTo(0,m==='smug'?9:5,11,-1)},3.4,c)})}
/* what makes each one who they are */
const speck=(o,n,sd,f,top=.96)=>{const L=o.L;for(let i=0;i<n;i++){const a=i*2.4+sd,r=Math.sqrt((i+.5+hash(i+sd)*.6)/n)*.86,x=cos(a)*r*L.w/2,y=-L.h/2+sin(a)*r*L.h/2*top;if(abs(x)<46&&abs(y-L.face-8)<30)continue;o.at(x,y,()=>f(i))}};
const TOP={
 crumb:(q,o)=>{o.line([[-34,-133],[0,-120],[34,-108]],4);o.line([[34,-133],[0,-120],[-34,-108]],4)},
 stick:(q,o)=>{for(let i=0;i<4;i++)o.line([[-24,-40-i*24],[0,-34-i*24],[24,-44-i*24]],2.6);speck(o,16,5,()=>fill(()=>oval(0,0,2.6,1.8)))},
 dot:(q,o)=>{const p=[];for(let i=0;i<=20;i++){const a=Math.PI+i/20*Math.PI;p.push([cos(a)*88,-96+sin(a)*84])}for(let i=0;i<=8;i++)p.push([84-i*21,-98+(i%2?13:-3)]);ink(()=>smooth(p.map(v=>o.b(v[0],v[1]))),q.baked?P.S:P.S,3.2);for(let i=0;i<20;i++){const x=(hash(i)-.5)*150,y=-178+hash(i+40)*64;if(x*x/7400+(y+96)**2/6600>1||abs(x)<44&&y>-146)continue;o.at(x,y,()=>{g.rotate(i);stroke(()=>{g.moveTo(-4,0);g.lineTo(4,0)},3.6,i%3?P.W:P.G)})}},
 tin:(q,o)=>{const T=[[-74,-92],[74,-92],[66,-2],[-66,-2]].map(v=>o.b(v[0],v[1]));ink(()=>{g.moveTo(...T[0]);for(const v of T.slice(1))g.lineTo(...v);g.closePath()},'#b8b9ad',4);o.line([[-78,-92],[0,-90],[78,-92]],7);for(const x of[-40,0,40])o.line([[x,-80],[x*.95,-14]],2.2);o.line([[-56,-190],[-20,-176],[22,-178],[58,-190]],3);
  o.at(0,-206-(q.lid||0)*34,()=>{g.rotate((q.lid||0)*.3);ink(()=>rect(-66,-9,132,13,4),'#b8b9ad',3.6);ink(()=>oval(0,-14,8,7),P.S,3.2)})},
 pretz:(q,o)=>{o.line([[-26,-78],[0,-66],[27,-80]],4);o.line([[-20,-66],[4,-78],[26,-62]],4);for(let i=0;i<22;i++){const a=i/22*TAU,x=cos(a)*88*(hash(i)*.2+.88),y=-96+sin(a)*76*(hash(i+9)*.18+.88);if(y>-40&&abs(x)<40)continue;o.at(x,y,()=>{g.rotate(i);ink(()=>rect(-3.4,-3,7,6),P.W,1.8,P.D,0)})}if(q.lump!=null)o.at(mix(-60,60,q.lump),-70,()=>{ink(()=>oval(0,0,26,24),q.baked?P.G:P.W,4);fill(()=>oval(0,0,20,18),dots(P.R,5))})},
 matt:(q,o)=>{for(let i=0;i<9;i++){const x=cos(i*2.4)*84*(i%2?1:.7),y=-92+sin(i*2.4)*72;if(abs(x)<48&&abs(y+100)<32)continue;o.at(x,y,()=>{fill(()=>oval(0,0,11+hash(i)*7,8+hash(i+1)*5,i),P.C);fill(()=>oval(-2,-2,6,4,i),P.D)})}},
 plait:(q,o)=>{for(let i=0;i<5;i++){const y=-24-i*39;if(i===3)continue;o.line([[-62,y-22],[-10,y-14],[30,y+12]],3.6);o.line([[62,y-22],[18,y-16],[2,y-6]],3.6)}o.line([[-58,-180],[-20,-190],[30,-172]],3.4);o.at(0,-216,()=>{for(const s of[-1,1])ink(()=>{g.moveTo(0,0);g.quadraticCurveTo(s*26,-20,s*30,0);g.quadraticCurveTo(s*24,16,0,0)},P.S,3);ink(()=>oval(0,0,6),P.S,3)})},
 long:(q,o)=>{for(let i=0;i<4;i++)o.line([[-22,-46-i*32],[2,-58-i*32],[24,-52-i*32]],4);o.at(4,-262,()=>{g.rotate(-.12);ink(()=>{g.ellipse(0,2,36,12,0,0,TAU)},P.S,3.4);ink(()=>oval(6,-8,4),P.S,3)})},
 olive:(q,o)=>{for(let i=0;i<7;i++){const x=-82+i*27,y=[-36,-24,-34,-20,-38,-26,-40][i];o.at(x,y,()=>{g.rotate(i*1.3);stroke(()=>{g.moveTo(-9,0);g.lineTo(9,0);for(let j=-1;j<2;j++){g.moveTo(j*6,0);g.lineTo(j*6+4,-5);g.moveTo(j*6,0);g.lineTo(j*6+4,5)}},2.2,'#4a5a2a')})}},
 poppy:(q,o)=>speck(o,64,2,i=>fill(()=>oval(0,0,3,2.4),i%6?P.D:P.S)),
 raisin:(q,o)=>{speck(o,17,8,i=>{fill(()=>oval(0,0,8,6.5,i),'#4a2338');stroke(()=>{g.moveTo(-4,-1);g.lineTo(3,2)},1.6,'#9a6a86')});o.line([[-70,-150],[-30,-168],[0,-164],[40,-170],[72,-150]],3)},
 rye:(q,o)=>{for(let i=0;i<4;i++)o.line([[-62+i*14,-196+i*4],[-20+i*16,-182+i*2],[30+i*10,-186]],2.8,'#c9a37c');speck(o,20,4,()=>fill(()=>oval(0,0,2.4),'#c9a37c'));o.line([[-60,-40],[0,-30],[60,-40]],2.6,'#c9a37c')},
 pop:(q,o)=>{o.line([[-92,-84],[-40,-70],[0,-76],[44,-68],[92,-84]],4);o.line([[-34,-168],[-6,-156],[26,-172]],3.4);for(const x of[-30,0,30])o.line([[x*1.1,-60],[x*.95,-12]],2.6)},
 bagel:(q,o)=>{speck(o,38,6,i=>{g.rotate(i);ink(()=>oval(0,0,5,2.8),q.baked?P.W:P.G,1.6,P.D,0)});o.line([[-34,-160],[0,-168],[36,-158]],2.6)},
 calz:(q,o)=>{const p=[];for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI;p.push([cos(a)*106,-52+sin(a)*96])}for(let i=1;i<12;i++){const v=p[i];o.line([[v[0]*.98,v[1]],[v[0]*.8,-52+(v[1]+52)*.78]],3)}if(q.lid2){const y=-52-30*(1-q.lid2)*2;const s=[];for(let i=0;i<=14;i++){const a=Math.PI+i/14*Math.PI;s.push([cos(a)*92,-56+sin(a)*mix(80,60,1)*1.1])}s.push([92,y+26],[40,y+34],[0,y+30],[-44,y+35],[-92,y+26]);ink(()=>smooth(s.map(v=>o.b(v[0],v[1]))),shades('calz',q.baked).f,3.6);o.line([[-60,y-10],[0,y-2],[60,y-10]],2.6)}},
 pizza:(q,o)=>{const c=[];for(let i=0;i<26;i++){const a=i/26*TAU;c.push(o.b(cos(a)*86,-104+sin(a)*85))}ink(()=>smooth(c),q.baked?'#f0c062':'#f6d798',3);for(let i=0;i<9;i++){const a=i/9*TAU+(q.spin||0),r=i%3?68:52,x=cos(a)*r,y=-104+sin(a)*r;if(abs(x)<44&&abs(y+96)<28)continue;o.at(x,y,()=>{g.rotate(a);if(i%3===2)ink(()=>{g.moveTo(-13,0);g.quadraticCurveTo(0,-11,13,0);g.quadraticCurveTo(0,11,-13,0)},'#4f7a35',2.4);else ink(()=>oval(0,0,12.5),P.S,2.8)})}},
 cros:(q,o)=>{const n=4-(q.lay||0);for(let i=-n;i<=n;i++){if(!i)continue;const x=i*(88/(n+.6)),k=Math.sign(i);o.line([[x+k*6,-150+abs(x)*.42],[x-k*9,-100+abs(x)*.2],[x+k*2,-64+abs(x)*.3]],3.6)}for(const s of[-1,1])o.at(s*96,-40,()=>{g.rotate(s*.5);stroke(()=>g.arc(0,0,11,s>0?-1.2:1.9,s>0?1.5:4.6),3.2)})},
 chip:(q,o)=>speck(o,15,21,i=>{g.rotate(i);ink(()=>{g.moveTo(-9,6);g.lineTo(0,-10);g.lineTo(10,6);g.closePath()},'#4b2a1c',2.4)}),
 claire:(q,o)=>{const p=[[-50,-150],[-52,-190],[-34,-222],[0,-230],[34,-222],[52,-190],[50,-150],[42,-168],[24,-184],[4,-178],[-14,-188],[-36,-172]];ink(()=>smooth(p.map(v=>o.b(v[0],v[1]))),'#4b2a1c',3.4);o.line([[-22,-210],[-4,-218],[12,-216]],3.4,P.W);for(let i=0;i<4;i++)o.at(-30+i*20,-112,()=>ink(()=>oval(0,0,6.5),P.W,2.4,P.D,0));o.line([[-38,-60],[0,-52],[38,-60]],3)},
 strudel:(q,o)=>{o.at(0,-42,()=>stroke(()=>{for(let i=0;i<30;i++){const a=i*.45+(q.t||0)*(q.mood==='wind'?5:0),r=3+i*.95;g[i?'lineTo':'moveTo'](cos(a)*r*1.3,sin(a)*r*.9)}},3.6));for(const x of[-78,-46,46,78])o.line([[x-10,-146],[x+4,-128],[x-2,-108]],4);speck(o,20,31,()=>fill(()=>rect(-2.5,-2.5,5,5),P.D))},
 brioche:(q,o)=>{for(let i=-3;i<=3;i++)o.line([[i*25,-82],[i*20,-46],[i*17,-10]],3.4);o.line([[-98,-90],[-50,-80],[0,-84],[50,-80],[98,-90]],4);for(let i=-3;i<=3;i++)o.at(i*20,-56+6*(3-abs(i))*.6,()=>ink(()=>oval(0,0,7.5),P.W,2.4,P.D,0))},
 mother:(q,o)=>{const J=[[-86,-126],[86,-126],[88,-10],[70,0],[-70,0],[-88,-10]].map(v=>o.b(v[0],v[1]));g.save();g.globalAlpha=.5;fill(()=>{g.moveTo(...J[0]);for(const v of J.slice(1))g.lineTo(...v);g.closePath()},'#b9dcd6');g.restore();stroke(()=>{g.moveTo(...J[0]);for(const v of J.slice(1))g.lineTo(...v);g.closePath()},5);for(let i=0;i<9;i++){const k=((q.t||0)*.22+hash(i))%1;o.at((hash(i+5)-.5)*140,-8-k*104,()=>stroke(()=>oval(0,0,3+hash(i)*6),2.2))}
  o.line([[-94,-128],[0,-124],[94,-128]],9);o.line([[-92,-128],[0,-124],[92,-128]],3.4,P.S);o.at(0,-60,()=>{ink(()=>rect(-46,-34,92,66,5),P.W,3.4);if(q.label)q.label();else{g.fillStyle=P.D;g.textAlign='center';g.font='800 17px '+FONT;g.fillText('1886',0,-6);g.font='700 13px '+FONT;g.fillText('feed me',0,14)}});
  for(let i=0;i<5;i++)o.at([-70,-34,8,44,74][i],[-196,-220,-226,-216,-190][i],()=>stroke(()=>oval(0,0,5+i%3*3),2.6))}};
function knob(q,b,C){const k=(q.knot||0)*30,o=b(k*.8,-204);ink(()=>oval(o[0]+k*.4,o[1],37,33),C.f,4.2,C.l,2.2);stroke(()=>g.arc(o[0]+k*.4,o[1],24,-2.4,-1),3)}
function halves(q,b,C){for(const s of[-1,1]){const on=q.who==null?0:q.who===(s<0?0:1)?1:-1,up=on*10,p=EDGE.halves.map(v=>{let x=v[0]*.5,y=v[1];if(s*x<-40)x=-s*40;return b(x*1.02+s*57,y*(1+on*.07))});ink(()=>smooth(p),C.f,4.2,C.l,2.2);g.save();g.beginPath();smooth(p);g.clip();g.beginPath();g.rect(-400,-500,900,900);g.translate(-9,-14);smooth(p);g.fillStyle=dots(C.s);g.fill('evenodd');g.restore();
  const at=(x,y,f)=>{const o=b(x+s*55,y-up*.6);g.save();g.translate(o[0],o[1]);f();g.restore()};for(let i=0;i<9;i++)at((hash(i+s)-.5)*70,-112-hash(i*2+s)*26,()=>{g.rotate(i);ink(()=>oval(0,0,5,2.8),P.G,1.6,P.D,0)});
  if(q.dents&&q.soft>.02)for(const d of q.dents)if(d.side===s)at(12*s,-60+(d.y-.5)*50,()=>stroke(()=>g.arc(0,0,14,-2.6,.4),3));
  const E={...C,ey:P.D,t:q.t||0},m=q.mood||'calm';for(const e of[-1,1])at(e*19,-78,()=>{eye(m==='flat'?'x':m==='dizzy'?'swirl':m==='happy'||m==='sleep'?'shut':m==='hit'?'wide':on>0?'wide':q.blink?'shut':'dot',e,on<0?-s*-1:0,E);if(m==='wind'&&on>0)stroke(()=>{g.moveTo(-e*8,-9);g.lineTo(e*8,-16)},3.6);else stroke(()=>{g.moveTo(e*3,-7);g.lineTo(e*9,-12)},2.4)});mouth(at,-55,on<0&&m==='wind'?'smug':m,E,q,.8)}}
function ginger(q,b,C,at,line){const head=[],bd=[];for(let i=0;i<20;i++){const a=i/20*TAU;head.push(b(cos(a)*56,-164+sin(a)*52))}for(const v of[[-34,-122],[34,-122],[64,-112],[58,-60],[66,-14],[44,0],[14,-4],[0,-26],[-14,-4],[-44,0],[-66,-14],[-58,-60],[-64,-112]])bd.push(b(v[0],v[1]));ink(()=>smooth(bd),C.f,4.2,C.l,2.2);ink(()=>smooth(head),C.f,4.2,C.l,2.2);
 for(const y of[-14]){line([[-62,y],[-50,y-7],[-38,y+2],[-26,y-6]],3.4,P.W);line([[62,y],[50,y-7],[38,y+2],[26,y-6]],3.4,P.W)}line([[-34,-204],[-18,-196],[-2,-205],[16,-196],[34,-204]],3.6,P.W);
 const pl=q.plan||[],n=Math.max(3,pl.length),lit=q.lit==null?-1:q.lit;for(let i=0;i<n;i++){const p=pl[i],y=-104+i*(76/(n-1||1)),on=p&&i<=lit&&i>=(q.done||0);at(on&&p.s?p.s*17:0,y,()=>{ink(()=>oval(0,0,on?11:7.5),on?(p.k==='j'?P.W:P.R):i<(q.done||0)?C.s:P.S,3);if(on)stroke(()=>{if(p.s){g.moveTo(-p.s*4,-5);g.lineTo(p.s*3,0);g.lineTo(-p.s*4,5)}else{g.moveTo(-5,0);g.lineTo(5,0)}},2.8,p.k==='j'?P.D:P.W)})}
 if(q.dents&&q.soft>.02)for(const d of q.dents)at(d.side*32,-100+(d.y-.5)*50,()=>stroke(()=>g.arc(0,0,13,-2.6,.4),3));
 at(0,-122,()=>{for(const s of[-1,1])ink(()=>{g.moveTo(0,0);g.lineTo(s*20,-9);g.lineTo(s*20,9);g.closePath()},P.S,2.8)});face('ginger',q,at,{...C},LOOK.ginger)}
/* an arm of dough and its fist */
function arm(sx,sy,x,y,r,o={}){const C=o.C,mx=(sx+x)/2+(o.el||0),my=(sy+y)/2+14,p=()=>{g.moveTo(sx,sy);g.quadraticCurveTo(mx,my,x,y)};if(!o.fistOnly){const w=clamp(r*.92,17,30);if(C.lite)stroke(p,w+13,'#c9a37c');stroke(p,w+7.5,C.l);stroke(p,w,C.f)}
 if(C.lite)fill(()=>oval(x,y,r+5.5),'#c9a37c');ink(()=>oval(x,y,r*(1+(o.sq||0)),r*(1-(o.sq||0))),C.f,4+r*.02,C.l,2);if(o.red>0){g.save();g.beginPath();oval(x,y,r-3);g.clip();g.fillStyle=dots(P.R,clamp(r*.16,5,14));g.globalAlpha*=Math.min(1,o.red);g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
 const s=o.s||1;stroke(()=>{for(let i=-1;i<2;i++){g.moveTo(x+i*.36*r,y+r*.3-abs(i)*r*.04);g.quadraticCurveTo(x+i*.42*r,y-r*.1,x+i*.36*r,y-r*.5+abs(i)*r*.08)}},2.2+r*.022,C.l);ink(()=>g.ellipse(x-s*r*.34,y+r*.46,r*.42,r*.21,-s*.34,0,TAU),C.f,2.2+r*.022,C.l,0)}

/* your two mitts, seen from behind. s: side, k: which pair, z: size */
let cloth='plain';const BASE={check:()=>P.W,stripe:()=>P.W,star:()=>'#34507a',gold:()=>P.G,midnight:()=>'#2a2140',dawn:()=>'#f0a04b'};
const WEAVE={dawn:()=>{for(let i=0;i<13;i++){const a=-Math.PI*i/12;fill(()=>{g.moveTo(0,40);g.lineTo(cos(a-.07)*190,40+sin(a-.07)*190);g.lineTo(cos(a+.07)*190,40+sin(a+.07)*190);g.closePath()},i%2?'#ffd873':'#e0573a')}fill(()=>oval(0,40,30),'#fff1b8')},check:()=>{g.fillStyle=P.R;for(let y=-4;y<5;y++)for(let x=-4;x<5;x++)if((x+y)%2===0)g.fillRect(x*17,y*17,17,17);g.globalAlpha=.28;for(let x=-4;x<5;x+=2)g.fillRect(x*17,-90,17,200);g.globalAlpha=1},stripe:()=>{for(let x=-3;x<4;x++)fill(()=>rect(x*24-5,-100,11,220),'#3f6f9e')},star:()=>{for(let i=0;i<12;i++)fill(()=>star4(-40+(i%4)*27+(i>>2)%2*13,-56+(i>>2)*40,11,.34),P.W)},gold:()=>{stroke(()=>{for(let i=-6;i<7;i++){g.moveTo(i*24-90,-90);g.lineTo(i*24+90,90);g.moveTo(i*24+90,-90);g.lineTo(i*24-90,90)}},3,'#fff1b8');for(let y=-3;y<4;y++)for(let x=-2;x<3;x++)fill(()=>oval(x*24+(y%2?12:0),y*24,3),P.R)},midnight:()=>{for(let i=0;i<14;i++)fill(()=>star4(-44+hash(i)*92,-64+hash(i+20)*120,5+hash(i+9)*7,.3),P.G);fill(()=>{g.arc(-8,-28,17,0,TAU)},P.G);fill(()=>{g.arc(0,-33,15,0,TAU)},'#2a2140')}};
function mitt(s,k,o={}){const cl=o.cloth||cloth,woven=WEAVE[cl]&&k!=='towels';g.save();g.scale(s,1);const hot=o.hot||0,base=woven?BASE[cl]():k==='hot'?P.R:k==='pans'?P.W:k==='towels'?P.W:k==='whisks'||k==='pins'?P.W:P.S,line=P.D,hand=()=>{g.moveTo(-38,70);g.bezierCurveTo(-50,20,-54,-26,-34,-56);g.bezierCurveTo(-20,-76,24,-78,36,-52);g.bezierCurveTo(46,-28,44,-8,42,2);g.bezierCurveTo(56,-14,76,-12,74,6);g.bezierCurveTo(72,26,48,34,40,50);g.lineTo(38,70);g.closePath()};
 if(k==='pins'){g.save();g.translate(4,-30);g.rotate(-.5);ink(()=>rect(-92,-17,184,34,14),P.G,4);ink(()=>rect(-118,-7,26,14,6),P.C,3.4);ink(()=>rect(92,-7,26,14,6),P.C,3.4);stroke(()=>{g.moveTo(-70,-4);g.lineTo(40,-4);g.moveTo(-30,6);g.lineTo(66,6)},2);g.restore()}
 if(k==='whisks'){g.save();g.translate(0,-54);g.rotate(-.12);for(const w of[34,21,7])stroke(()=>{g.moveTo(0,6);g.bezierCurveTo(-w*1.5,-54,-w*1.1,-104,0,-108);g.bezierCurveTo(w*1.1,-104,w*1.5,-54,0,6)},3.6,P.D);ink(()=>rect(-7,-4,14,40,4),'#b8b9ad',3.2);g.restore()}
 if(k==='pans'){g.save();g.translate(0,-52);ink(()=>oval(0,-8,66,62),'#4a4540',5);stroke(()=>oval(0,-8,52,48),3,'#8d867c');stroke(()=>g.arc(0,-8,40,3.5,4.5),4,'#c9c2b5');g.restore()}
 if(k==='towels'){ink(()=>{g.moveTo(-44,60);g.bezierCurveTo(-64,-10,-50,-70,-6,-72);g.bezierCurveTo(46,-76,60,-20,46,10);g.bezierCurveTo(74,30,66,70,52,92);g.lineTo(30,74);g.lineTo(10,96);g.lineTo(-14,76);g.lineTo(-34,92);g.closePath()},P.W,4.4);for(const y of[-40,-20,36,52])stroke(()=>{g.moveTo(-50,y+6);g.quadraticCurveTo(0,y-8,50,y+4)},4,P.S);g.restore();return}
 if(k==='long')ink(()=>{g.moveTo(-40,62);g.lineTo(-52,190);g.lineTo(52,190);g.lineTo(42,62);g.closePath()},P.S,4.4);
 ink(hand,base,4.8,line,2.4);g.save();g.beginPath();hand();g.clip();
 if(woven)WEAVE[cl]();
 if(k==='quilt'||k==='plain'&&!woven)stroke(()=>{const d=k==='quilt'?19:27;for(let i=-8;i<9;i++){g.moveTo(i*d-90,-90);g.lineTo(i*d+90,90);g.moveTo(i*d+90,-90);g.lineTo(i*d-90,90)}},k==='quilt'?3:2,k==='quilt'?P.D:'rgba(255,246,228,.55)');
 if(k==='hot')for(let i=0;i<3;i++)stroke(()=>{const x=-22+i*20;g.moveTo(x,20);g.quadraticCurveTo(x-10,4,x,-12);g.quadraticCurveTo(x+9,-26,x,-42)},4.4,P.W);
 g.fillStyle=dots('rgba(56,33,26,.55)',7);g.beginPath();g.rect(-90,-100,200,240);g.translate(-12,-10);hand();g.fill('evenodd');g.translate(12,10);
 if(o.worn>0){g.globalAlpha=Math.min(1,o.worn);stroke(()=>{g.moveTo(-8,-70);g.lineTo(2,-44);g.lineTo(-10,-30);g.lineTo(4,-6);if(o.worn>.55){g.moveTo(34,-30);g.lineTo(20,-16);g.lineTo(26,2);g.lineTo(12,20)}},4,P.W);g.globalAlpha=1}
 if(hot>0){g.globalAlpha=hot;g.fillStyle=dots(P.R,9);g.fillRect(-90,-100,200,240);g.globalAlpha=1}g.restore();
 stroke(()=>{g.moveTo(40,4);g.quadraticCurveTo(28,14,27,30)},3.4);ink(()=>rect(-46,58,92,26,9),P.W,4.4);stroke(()=>{for(let i=-3;i<4;i++){g.moveTo(i*12,64);g.lineTo(i*12,77)}},2.2,P.S);if(k==='long')stroke(()=>{for(const y of[100,122,144])for(const x of[-30,0,30]){g.moveTo(x-5,y);g.lineTo(x+5,y)}},4,P.W);g.restore()}
/* small pictures of habits, drawn in a box of 40 */
const ICON={
 tea:()=>{ink(()=>{g.moveTo(-13,-6);g.lineTo(11,-6);g.quadraticCurveTo(10,13,-1,13);g.quadraticCurveTo(-12,13,-13,-6)},P.W,2.6);stroke(()=>{g.arc(12,1,5,-1.4,1.6)},2.6);stroke(()=>{g.moveTo(-6,-10);g.quadraticCurveTo(-9,-14,-5,-18);g.moveTo(3,-10);g.quadraticCurveTo(0,-14,4,-18)},2.2)},
 slippers:()=>{for(const y of[-6,8])ink(()=>{g.moveTo(-15,y+4);g.quadraticCurveTo(-16,y-5,-5,y-5);g.quadraticCurveTo(14,y-4,16,y+4);g.closePath()},P.S,2.6)},
 salt:()=>{ink(()=>{g.moveTo(-8,14);g.lineTo(-6,-6);g.lineTo(6,-6);g.lineTo(8,14);g.closePath()},P.W,2.6);ink(()=>{g.moveTo(-7,-6);g.quadraticCurveTo(0,-20,7,-6);g.closePath()},'#b8b9ad',2.6);fill(()=>{oval(-2,-10,1.4);oval(3,-10,1.4)})},
 toast:()=>{ink(()=>{g.moveTo(-12,14);g.lineTo(-12,-3);g.quadraticCurveTo(-18,-14,-6,-14);g.lineTo(7,-14);g.quadraticCurveTo(18,-14,12,-3);g.lineTo(12,14);g.closePath()},P.G,2.8);fill(()=>rect(-5,-5,9,8,2),P.W)},
 elbow:()=>{ink(()=>{g.moveTo(-15,12);g.lineTo(-10,-12);g.lineTo(-1,-12);g.lineTo(-3,2);g.lineTo(15,2);g.lineTo(15,12);g.closePath()},P.W,2.8);fill(()=>oval(-6,5,4,3),P.S)},
 hum:()=>{stroke(()=>{g.moveTo(-6,10);g.lineTo(-6,-13);g.lineTo(10,-16);g.lineTo(10,6)},3);fill(()=>{oval(-10,11,5,4);oval(6,8,5,4)})},
 glasses:()=>{for(const x of[-9,9])ink(()=>oval(x,1,7.5),P.W,2.8);stroke(()=>{g.moveTo(-2,0);g.lineTo(2,0);g.moveTo(-16,-1);g.lineTo(-18,-8);g.moveTo(16,-1);g.lineTo(18,-8)},2.6)},
 radio:()=>{ink(()=>rect(-16,-7,32,20,4),P.S,2.8);ink(()=>oval(-6,3,6),P.W,2.4);stroke(()=>{g.moveTo(6,0);g.lineTo(12,0);g.moveTo(6,6);g.lineTo(12,6);g.moveTo(8,-7);g.lineTo(14,-18)},2.4)},
 butter:()=>{ink(()=>{g.moveTo(-15,12);g.lineTo(-15,-2);g.lineTo(-6,-10);g.lineTo(15,-10);g.lineTo(15,3);g.lineTo(6,12);g.closePath()},'#f4cf5b',2.8);stroke(()=>{g.moveTo(-15,-2);g.lineTo(6,-2);g.lineTo(6,12);g.moveTo(6,-2);g.lineTo(15,-10)},2.4)},
 yeast:()=>{ink(()=>{g.arc(0,8,11,Math.PI,TAU);g.closePath()},P.G,2.8);stroke(()=>{for(let i=0;i<5;i++){const a=Math.PI+(i+.5)*Math.PI/5;g.moveTo(cos(a)*15,8+sin(a)*15);g.lineTo(cos(a)*21,8+sin(a)*21)}g.moveTo(-18,8);g.lineTo(18,8)},2.6)},
 grudge:()=>{ink(()=>oval(0,0,14),P.W,2.8);stroke(()=>{g.moveTo(-9,-7);g.lineTo(-2,-3);g.moveTo(9,-7);g.lineTo(2,-3);g.moveTo(-6,8);g.quadraticCurveTo(0,3,6,8)},2.8);fill(()=>{oval(-5,0,1.8);oval(5,0,1.8)})},
 broom:()=>{stroke(()=>{g.moveTo(9,-18);g.lineTo(-3,4)},4,P.C);ink(()=>{g.moveTo(-8,1);g.lineTo(3,7);g.lineTo(-3,18);g.lineTo(-18,9);g.closePath()},P.G,2.6)}};
/* toppings, special blows and prizes, in the same box of 40 */
const seeds=(n,a,b,c,l=2)=>{for(let i=0;i<n;i++){const u=i*2.4,d=4.2*Math.sqrt(i)+1;g.save();g.translate(cos(u)*d*1.15,sin(u)*d);g.rotate(u*1.7);ink(()=>oval(0,0,a,b),c,l,P.D,0);g.restore()}};
const loafIcon=(c=P.G)=>{ink(()=>{g.moveTo(-16,9);g.quadraticCurveTo(-17,-10,0,-10);g.quadraticCurveTo(17,-10,16,9);g.quadraticCurveTo(15,12,11,12);g.lineTo(-11,12);g.quadraticCurveTo(-15,12,-16,9)},c,2.8);stroke(()=>{for(const x of[-7,1,9]){g.moveTo(x-3,2);g.lineTo(x,-5)}},2.4)};
const swatch=k=>()=>{g.save();g.beginPath();g.roundRect(-15,-15,30,30,6);g.clip();g.fillStyle=BASE[k]?BASE[k]():P.S;g.fillRect(-20,-20,40,40);g.scale(.62,.62);if(WEAVE[k])WEAVE[k]();else stroke(()=>{for(let i=-3;i<4;i++){g.moveTo(i*16-40,-40);g.lineTo(i*16+40,40);g.moveTo(i*16+40,-40);g.lineTo(i*16-40,40)}},2.4,'rgba(255,246,228,.6)');g.restore();stroke(()=>rect(-15,-15,30,30,6),2.8)};
Object.assign(ICON,{
 sesame:()=>seeds(13,4,2.3,P.W),rolled:()=>seeds(8,6,4.6,'#e9cf9b'),flakes:()=>{for(const[x,y,r]of[[-8,-6,8],[7,-9,6],[3,7,9],[-11,10,5]])ink(()=>star4(x,y,r,.5),P.W,2.2,P.D,0)},
 coffee:()=>{ink(()=>{g.moveTo(-14,-8);g.lineTo(9,-8);g.lineTo(6,14);g.lineTo(-11,14);g.closePath()},P.W,2.8);fill(()=>rect(-12,-6,20,6),'#4a2016');stroke(()=>g.arc(9,2,6,-1.4,1.7),2.6);stroke(()=>{g.moveTo(-6,-12);g.quadraticCurveTo(-9,-15,-5,-19);g.moveTo(3,-12);g.quadraticCurveTo(0,-15,4,-19)},2.2)},
 glaze:()=>{loafIcon();ink(()=>{g.moveTo(-13,-2);g.quadraticCurveTo(-10,-14,1,-13);g.quadraticCurveTo(14,-12,14,0);g.quadraticCurveTo(10,7,7,0);g.quadraticCurveTo(3,10,-1,0);g.quadraticCurveTo(-8,8,-13,-2)},'#f4cf5b',2.4,P.D,0)},
 jam:()=>{ink(()=>rect(-11,-8,22,23,4),'#b02a3c',2.8);ink(()=>rect(-13,-15,26,8,3),P.W,2.6);ink(()=>rect(-7,-2,14,10,2),P.W,2)},crust:()=>loafIcon(P.C),
 wool:()=>{ink(()=>oval(0,1,14),P.S,2.8);stroke(()=>{for(const r of[5,9.5])g.arc(0,1,r,r,r+4.2);g.moveTo(11,10);g.quadraticCurveTo(18,16,10,18)},2.2,P.W)},
 chili:()=>{ink(()=>{g.moveTo(-5,-9);g.quadraticCurveTo(12,-13,12,1);g.quadraticCurveTo(11,13,-9,16);g.quadraticCurveTo(0,8,-1,2);g.quadraticCurveTo(-2,-4,-5,-9)},P.R,2.8);stroke(()=>{g.moveTo(3,-11);g.quadraticCurveTo(3,-16,9,-18)},3.4,'#3d6b3a')},
 seeds:()=>seeds(7,6.4,3.6,'#8fa04a'),almond:()=>{for(const[x,y,a]of[[-7,-5,-.5],[7,-3,.6],[0,9,.1]]){g.save();g.translate(x,y);g.rotate(a);ink(()=>{g.moveTo(0,-9);g.quadraticCurveTo(9,1,0,8);g.quadraticCurveTo(-9,1,0,-9)},P.C,2.4);g.restore()}},
 honey:()=>{ink(()=>{g.moveTo(0,-14);g.quadraticCurveTo(15,4,8,12);g.quadraticCurveTo(0,18,-8,12);g.quadraticCurveTo(-15,4,0,-14)},'#f0ac2e',2.8);stroke(()=>g.arc(-1,6,6,1.7,2.9),2.4,P.W)},sugar:()=>{for(const[x,y]of[[-9,6],[8,6],[0,-8]])ink(()=>rect(x-7,y-7,14,14,2),'#c98a4b',2.6)},
 lemon:()=>{ink(()=>{g.moveTo(-17,0);g.quadraticCurveTo(-12,-12,0,-12);g.quadraticCurveTo(12,-12,17,0);g.quadraticCurveTo(12,12,0,12);g.quadraticCurveTo(-12,12,-17,0)},'#f6d743',2.8);stroke(()=>g.arc(0,0,7,3.4,4.8),2.4,P.W)},
 egg:()=>{ink(()=>{g.moveTo(0,-15);g.bezierCurveTo(13,-10,15,14,0,15);g.bezierCurveTo(-15,14,-13,-10,0,-15)},P.W,2.8);ink(()=>star4(4,-4,7,.25),P.G,1.8,P.D,0)},cherry:()=>{stroke(()=>{g.moveTo(-7,5);g.quadraticCurveTo(-3,-10,8,-15);g.quadraticCurveTo(8,-5,8,4)},2.6,'#3d6b3a');ink(()=>oval(-7,8,7.5),P.R,2.6);ink(()=>oval(8,8,7.5),P.R,2.6)},
 garlic:()=>{ink(()=>{g.moveTo(-3,-16);g.quadraticCurveTo(-3,-7,-12,-1);g.quadraticCurveTo(-18,13,0,14);g.quadraticCurveTo(18,13,12,-1);g.quadraticCurveTo(3,-7,3,-16);g.closePath()},P.W,2.8);stroke(()=>{g.moveTo(-2,-5);g.quadraticCurveTo(-8,4,-4,12);g.moveTo(2,-5);g.quadraticCurveTo(8,4,4,12)},2)},
 powder:()=>{ink(()=>star4(0,0,18,.45),P.R,2.8);ink(()=>star4(0,0,9,.5),P.W,2,P.D,0)},poppy:()=>{for(let i=0;i<22;i++)fill(()=>oval(cos(i*2.4)*3.3*Math.sqrt(i),sin(i*2.4)*3.3*Math.sqrt(i),2))},
 caramel:()=>{ink(()=>{g.moveTo(-16,-6);g.lineTo(-9,-1);g.lineTo(-9,2);g.lineTo(-16,8);g.closePath();g.moveTo(16,-6);g.lineTo(9,-1);g.lineTo(9,2);g.lineTo(16,8);g.closePath()},P.W,2.4);ink(()=>rect(-9,-8,18,17,4),'#c4712a',2.8)},moon:()=>{ink(()=>{g.arc(0,0,14,.6,5.1);g.quadraticCurveTo(-5,-1,11.5,8)},P.G,2.8);ink(()=>star4(10,-7,6,.3),P.W,1.8,P.D,0)},
 big:()=>{ink(()=>{for(let i=0;i<16;i++){const a=i/16*TAU,r=i%2?17:10;g[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}g.closePath()},P.R,2.8);ink(()=>oval(0,0,6),P.W,2.2,P.D,0)},tin:()=>{ink(()=>{g.moveTo(-10,-12);g.lineTo(10,-12);g.lineTo(15,12);g.lineTo(-15,12);g.closePath()},'#b8b9ad',2.8);stroke(()=>{g.moveTo(-17,12);g.lineTo(17,12)},3.6)},
 loaf:()=>{for(const y of[-9,0,9]){g.save();g.translate(0,y);g.rotate(-.18);ink(()=>rect(-17,-4,34,8,4),P.G,2.4);stroke(()=>{for(const x of[-8,0,8]){g.moveTo(x-2,2);g.lineTo(x+2,-2)}},1.8);g.restore()}},timer:()=>{ink(()=>{g.moveTo(0,-15);g.bezierCurveTo(14,-10,16,14,0,15);g.bezierCurveTo(-16,14,-14,-10,0,-15)},P.W,2.8);stroke(()=>{g.moveTo(-13,3);g.lineTo(13,3);g.moveTo(0,3);g.lineTo(0,-4);for(const x of[-7,7]){g.moveTo(x,3);g.lineTo(x,0)}},2.2)},
 coals:()=>{ink(()=>{g.moveTo(0,-17);g.bezierCurveTo(18,-3,14,14,0,14);g.bezierCurveTo(-15,14,-15,-1,-5,-6);g.quadraticCurveTo(-3,-12,0,-17)},P.R,2.8);ink(()=>{g.moveTo(1,-3);g.bezierCurveTo(9,4,7,11,0,11);g.bezierCurveTo(-8,11,-6,3,1,-3)},'#ffcf5a',2,P.D,0)},ice:()=>{stroke(()=>{for(let i=0;i<3;i++){const a=i*Math.PI/3;g.moveTo(cos(a)*16,sin(a)*16);g.lineTo(-cos(a)*16,-sin(a)*16);for(const s of[-1,1]){const x=cos(a)*s,y=sin(a)*s;g.moveTo(x*10-y*5,y*10+x*5);g.lineTo(x*7,y*7);g.lineTo(x*10+y*5,y*10-x*5)}}},3.2,'#3a6ea5')},
 pound:()=>ICON.butter(),spoon:()=>{stroke(()=>{g.moveTo(3,2);g.lineTo(13,16)},4.4,P.C);ink(()=>{g.save();g.translate(-4,-6);g.rotate(-.6);g.ellipse(0,0,9,12,0,0,TAU);g.restore()},P.W,2.8);fill(()=>oval(-4,-6,4.5),P.G)},
 pocket:()=>{ink(()=>{g.moveTo(-14,-12);g.lineTo(14,-12);g.lineTo(14,6);g.quadraticCurveTo(12,15,0,15);g.quadraticCurveTo(-12,15,-14,6);g.closePath()},P.S,2.8);stroke(()=>{g.setLineDash([4,3]);g.moveTo(-14,-6);g.lineTo(14,-6)},2.2,P.W)},apron:()=>{stroke(()=>{g.moveTo(-6,-12);g.quadraticCurveTo(0,-22,6,-12)},2.4);ink(()=>{g.moveTo(-7,-12);g.lineTo(7,-12);g.lineTo(8,-2);g.lineTo(15,0);g.lineTo(13,16);g.lineTo(-13,16);g.lineTo(-15,0);g.lineTo(-8,-2);g.closePath()},P.W,2.8);stroke(()=>rect(-6,4,12,7,2),2)},
 ember:()=>ICON.coals(),pantry:()=>{stroke(()=>oval(-7,-7,6.5),4,P.G);stroke(()=>{g.moveTo(-2,-2);g.lineTo(13,13);g.moveTo(8,8);g.lineTo(12,4);g.moveTo(12,12);g.lineTo(16,8)},4,P.G)},bun:()=>loafIcon(P.W)});
ICON.pocket2=ICON.pocket;for(const k of CLOTH)ICON['cloth-'+k]=swatch(k);for(const k of['check','stripe','star','gold','midnight','dawn'])ICON[k]=swatch(k);ICON.sun=()=>{for(let i=0;i<10;i++){const a=i*TAU/10;stroke(()=>{g.moveTo(cos(a)*13,sin(a)*13);g.lineTo(cos(a)*19,sin(a)*19)},3.4)}ink(()=>oval(0,0,9),P.G,3)};
/* a picture of somebody, for the shelf and the cards */
const SPR={};function sprite(id,h,baked,dark){const key=id+h+(baked?1:0)+(dark?1:0)+P.paper;if(SPR[key])return SPR[key];const c=document.createElement('canvas'),z=2,L=LOOK[id],G0=g;c.width=c.height=Math.ceil(h*z);g=c.getContext('2d');const k=h*z*.8/Math.max(L.h+(id==='brioche'||id==='tin'?34:12),L.w);g.translate(h*z/2,h*z*.93);g.scale(k,k);body(id,{mood:baked?'happy':'calm',baked,t:1});if(dark){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=P.D;g.globalAlpha=.75;g.fillRect(0,0,c.width,c.height)}g=G0;return SPR[key]=c}
/* ---------- the place: everything that stands still is printed once */
const cv=document.getElementById('bag'),X0=cv.getContext('2d'),probe=document.getElementById('probe'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const LOW=document.documentElement.dataset.feed!==undefined?4:46;let W=0,H=0,IT=0,IB=0,PR=1,capPR=2,V={},BG=null,bgKey='';
function layout(){W=Page.innerWidth;H=Page.innerHeight;const c=getComputedStyle(probe);IT=parseFloat(c.paddingTop)||0;IB=parseFloat(c.paddingBottom)||0;PR=Math.min(devicePixelRatio||1,capPR);const w=Math.round(W*PR),h=Math.round(H*PR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const F=H-Math.max(IB+LOW,20),top=IT+70,by=top+(F-top)*.73,z=Math.min((by-top-16)/278,W/355,2.1);V={W,F,top,by,z,cx:W/2,sy:Math.max(top+58,by-322*z)};const s=document.getElementById('snd');s.style.top=IT+10+'px';s.style.right='10px';bgKey=''}
const PROP={
 sack:()=>{ink(()=>{g.moveTo(-34,0);g.quadraticCurveTo(-42,-60,-24,-84);g.lineTo(-30,-102);g.lineTo(28,-102);g.lineTo(22,-84);g.quadraticCurveTo(44,-50,34,0);g.closePath()},P.W,3.4);stroke(()=>{g.moveTo(-26,-84);g.lineTo(24,-84)},3);stroke(()=>{for(const s of[-1,1]){g.moveTo(0,-14);g.quadraticCurveTo(s*16,-32,s*2,-58)}g.moveTo(0,-10);g.lineTo(0,-60)},3,P.S)},
 jar:()=>{ink(()=>rect(-20,-54,40,54,7),P.W,3.2);ink(()=>rect(-22,-66,44,13,4),P.S,3.2);fill(()=>rect(-15,-32,30,27,3),dots(P.C,5))},
 bowl:()=>{ink(()=>{g.moveTo(-44,-40);g.lineTo(44,-40);g.quadraticCurveTo(38,0,14,0);g.lineTo(-14,0);g.quadraticCurveTo(-38,0,-44,-40)},P.S,3.4);ink(()=>{g.moveTo(-37,-41);g.quadraticCurveTo(-20,-62,2,-52);g.quadraticCurveTo(26,-60,37,-41);g.closePath()},P.W,3)},
 milk:()=>{ink(()=>{g.moveTo(-15,0);g.lineTo(-15,-44);g.quadraticCurveTo(-8,-54,-8,-70);g.lineTo(8,-70);g.quadraticCurveTo(8,-54,15,-44);g.lineTo(15,0);g.closePath()},P.W,3.2);fill(()=>rect(-9,-76,18,7,2),P.S)},
 eggs:()=>{for(const[x,y]of[[-20,0],[4,0],[26,0],[-8,-17],[16,-17]])ink(()=>g.ellipse(x,y-12,10,12.5,0,0,TAU),P.W,2.8);ink(()=>rect(-36,-11,76,11,4),P.M,3)},
 scale:()=>{ink(()=>{g.moveTo(-26,0);g.lineTo(-16,-40);g.lineTo(16,-40);g.lineTo(26,0);g.closePath()},P.S,3.4);ink(()=>oval(0,-20,12),P.W,2.8);stroke(()=>{g.moveTo(0,-20);g.lineTo(6,-27)},2.6);ink(()=>{g.moveTo(-34,-52);g.lineTo(34,-52);g.lineTo(24,-42);g.lineTo(-24,-42);g.closePath()},P.W,3)},
 pin:()=>{ink(()=>rect(-52,-22,104,20,9),P.M,3.4);ink(()=>rect(-68,-16,17,8,4),P.W,2.8);ink(()=>rect(51,-16,17,8,4),P.W,2.8)},
 tins:()=>{for(const[x,y]of[[-22,0],[24,0],[0,-32]])ink(()=>{g.moveTo(x-22,y-30);g.lineTo(x+22,y-30);g.lineTo(x+18,y);g.lineTo(x-18,y);g.closePath()},P.M,3.2)},
 crate:()=>{ink(()=>rect(-46,-58,92,58,3),P.M,3.4);stroke(()=>{g.moveTo(-46,-39);g.lineTo(46,-39);g.moveTo(-46,-19);g.lineTo(46,-19)},2.8);for(let i=0;i<4;i++)ink(()=>oval(-30+i*20,-64,12,9),P.W,2.8)},
 ice:()=>{ink(()=>rect(-30,-48,60,48,6),'#e8f3f2',3.2);stroke(()=>{g.moveTo(-18,-36);g.lineTo(-4,-22);g.moveTo(8,-38);g.lineTo(18,-28)},3,P.S)},
 till:()=>{ink(()=>{g.moveTo(-46,0);g.lineTo(-46,-34);g.lineTo(-30,-70);g.lineTo(30,-70);g.lineTo(46,-34);g.lineTo(46,0);g.closePath()},P.S,3.6);ink(()=>rect(-24,-92,48,24,4),P.W,3);for(let i=0;i<9;i++)ink(()=>oval(-20+(i%3)*20,-58+(i/3|0)*10,4),P.W,2)},
 cake:()=>{ink(()=>{g.moveTo(-38,-10);g.quadraticCurveTo(-38,-62,0,-62);g.quadraticCurveTo(38,-62,38,-10);g.closePath()},'#f4ece0',3);ink(()=>oval(0,-65,5),P.S,2.6);ink(()=>rect(-24,-34,48,24,4),P.G,2.8);ink(()=>rect(-44,-10,88,10,4),P.W,3)}};
const TOOL=[()=>{stroke(()=>{g.moveTo(0,-4);g.lineTo(0,54)},6);ink(()=>oval(0,68,16,12),P.S,3.2)},()=>{stroke(()=>{g.moveTo(0,-4);g.lineTo(0,26)},7);for(const w of[17,9,1])stroke(()=>{g.moveTo(0,26);g.bezierCurveTo(-w*1.6,60,-w,84,0,86);g.bezierCurveTo(w,84,w*1.6,60,0,26)},2.6)},()=>{stroke(()=>{g.moveTo(0,-4);g.lineTo(0,30)},6);ink(()=>oval(0,52,22),P.W,3.4);fill(()=>oval(0,52,18),dots(P.D,3.4))},()=>{stroke(()=>{g.moveTo(0,-4);g.lineTo(0,40)},6);ink(()=>rect(-11,38,22,36,5),P.W,3.2);stroke(()=>{for(const x of[-4,4]){g.moveTo(x,46);g.lineTo(x,64)}},2.6)},()=>{ink(()=>{g.moveTo(-15,2);g.lineTo(15,2);g.lineTo(17,62);g.lineTo(6,56);g.lineTo(-4,64);g.lineTo(-17,58);g.closePath()},P.W,3.2);stroke(()=>{g.moveTo(-15,16);g.lineTo(15,16);g.moveTo(-16,46);g.lineTo(16,46)},3.4,P.S)},()=>{stroke(()=>{g.moveTo(0,-4);g.lineTo(0,34)},6);ink(()=>oval(0,58,24),P.M,3.4);stroke(()=>oval(0,58,17),2.4)}];
const PROPS={table:['bowl','sack','eggs','jar','pin','milk','scale','tins'],window:['milk','jar','pin','sack','bowl','eggs'],cellar:['sack','crate','jar','crate','sack','tins'],oven:['tins','crate','pin','tins','bowl'],cold:['milk','ice','eggs','ice','milk','crate'],shop:['till','cake','jar','cake','scale','jar'],jar:['jar','milk','jar','tins','jar','sack']};
function wall(id,hour){const{cx,by,z,sy,top}=V,k=Math.min(z,1.5),lx=n=>cx+n*k;
 if(id==='table'||id==='shop'){const s=46*k;g.save();g.globalAlpha=.55;stroke(()=>{for(let y=by-s;y>-s;y-=s){g.moveTo(0,y);g.lineTo(W,y)}for(let x=cx%s;x<W;x+=s){g.moveTo(x,0);g.lineTo(x,by)}},1.6,P.M);g.restore();fill(()=>{for(let y=0,j=0;by-s*(j+1)>-s;j++)for(let i=0;i<W/s+1;i++)if((i+j*3)%7===0)g.rect((cx%s)+(i-1)*s+4,by-s*(j+1)+4,s-8,s-8)},P.M)}
 if(id==='window'||id==='jar'){fill(()=>{for(let x=cx%26-26;x<W+26;x+=26)g.rect(x,0,11,by)},P.M)}
 if(id==='cellar'||id==='oven'){const h=27*k,w=66*k;g.save();g.globalAlpha=.75;stroke(()=>{for(let y=by,j=0;y>-h;y-=h,j++){g.moveTo(0,y);g.lineTo(W,y);for(let x=(cx%w)-(j%2?w/2:0);x<W+w;x+=w){g.moveTo(x,y);g.lineTo(x,y-h)}}},2,id==='cellar'?'#4d3528':P.C);g.restore()}
 if(id==='cold'){stroke(()=>{for(let x=cx%(90*k)-90*k;x<W+90;x+=90*k){g.moveTo(x,0);g.lineTo(x,by)}},3,P.M);for(let x=cx%(90*k)-45*k;x<W+90;x+=90*k)for(let y=by-40;y>0;y-=110*k)fill(()=>oval(x-34*k,y,3),P.M)}
 const deco=s=>{const x=W>2.4*200*k?lx(s*(W/k/2*.5>330?330:Math.max(230,W/k/2-120))):s<0?lx(-118):null;return x};
 const win=(x,y,w,h,moon)=>{ink(()=>rect(x-w/2,y,w,h),'#26394a',5);g.save();g.beginPath();g.rect(x-w/2,y,w,h);g.clip();for(let i=0;i<14;i++)fill(()=>oval(x-w/2+hash(i+x|0)*w,y+hash(i+9)*h*.7,1.6),P.W);if(moon)fill(()=>{g.arc(x+w*.18,y+h*.3,w*.1,0,TAU)},'#fbe9b4');fill(()=>{g.moveTo(x-w/2,y+h);for(let i=0;i<=8;i++){const u=x-w/2+i*w/8,v=y+h-(18+hash(i+3)*26)*k;g.lineTo(u,v);g.lineTo(u+w/8,v)}g.lineTo(x+w/2,y+h)},'#16222c');g.restore();stroke(()=>{g.moveTo(x,y);g.lineTo(x,y+h);g.moveTo(x-w/2,y+h*.5);g.lineTo(x+w/2,y+h*.5)},7,P.W);stroke(()=>{g.rect(x-w/2,y,w,h)},9,P.W);stroke(()=>{g.rect(x-w/2-5,y-5,w+10,h+10)},3)};
 const base=sy+26*k,room=by-base;
 if(id==='window'){win(cx,Math.max(top-30,by-300*z),Math.min(W-36,330*z),285*z-20,1);for(const s of[-1,1]){const x=cx+s*(Math.min(W/2-18,165*z)+4);ink(()=>{g.moveTo(x,by-320*z);g.quadraticCurveTo(x-s*70*z,by-190*z,x-s*6,by-60*z);g.lineTo(x+s*46*z,by-60*z);g.lineTo(x+s*46*z,by-320*z);g.closePath()},P.S,4)}if(W>900*k)for(const s of[-1,1])win(cx+s*430*k,by-250*k,150*k,190*k)}
 if(id==='oven'){const w=Math.min(W-30,320*z),h=236*z;ink(()=>{g.moveTo(cx-w/2,by);g.lineTo(cx-w/2,by-h*.62);g.quadraticCurveTo(cx-w/2,by-h,cx,by-h);g.quadraticCurveTo(cx+w/2,by-h,cx+w/2,by-h*.62);g.lineTo(cx+w/2,by);g.closePath()},'#4a2016',6);const G=g.createRadialGradient(cx,by-10,10,cx,by-20,w*.62);G.addColorStop(0,'#ffcf5a');G.addColorStop(.45,'#ee7a2a');G.addColorStop(1,'rgba(74,32,22,0)');g.save();g.beginPath();g.rect(cx-w/2+6,by-h,w-12,h);g.clip();g.fillStyle=G;g.fillRect(cx-w/2,by-h,w,h);g.restore();stroke(()=>{for(let i=0;i<=10;i++){const a=Math.PI+i/10*Math.PI;g.moveTo(cx+cos(a)*w*.5,by-h*.6+sin(a)*h*.4);g.lineTo(cx+cos(a)*w*.57,by-h*.6+sin(a)*h*.5)}},3.4);if(W>880*k)for(const s of[-1,1]){const x=cx+s*400*k;ink(()=>rect(x-62*k,by-170*k,124*k,96*k,8),'#4a2016',4);fill(()=>rect(x-50*k,by-158*k,100*k,60*k,5),'#ee7a2a');stroke(()=>{g.moveTo(x-40*k,by-86*k);g.lineTo(x+40*k,by-86*k)},5,P.W)}}
 if(id==='shop'){const w=60*k;for(let x=cx-w/2-Math.ceil(cx/w)*w,i=0;x<W;x+=w,i++)ink(()=>{const y=top-6;g.moveTo(x,y-90);g.lineTo(x+w,y-90);g.lineTo(x+w,y);g.arc(x+w/2,y,w/2,0,Math.PI);g.closePath()},i%2?P.W:P.S,3.4);const s=deco(-1),y=Math.max(sy+34*k,by-250*z);if(W>560)for(const q of[-1,1]){const x=cx+q*Math.min(W/2-90*k,330*k);win(x,by-240*k,150*k,150*k)}}
 if(id==='cold')stroke(()=>{for(let x=8,i=0;x<W;x+=17,i++){const h=(14+hash(i)*30)*k;g.moveTo(x-8,top-26);g.lineTo(x,top-26+h);g.lineTo(x+8,top-26)}},3,P.W);
 if(id==='jar'){const R=Math.min(W*.46,220*z);stroke(()=>{for(let i=0;i<=18;i++){const a=Math.PI+i/18*Math.PI;g.moveTo(cx+cos(a)*R*.86,by+sin(a)*R*.86);g.lineTo(cx+cos(a)*Math.max(W,H),by+sin(a)*Math.max(W,H))}},8*k,'#f6d58d');for(const s of[-1,1])stroke(()=>{const x=s<0?0:W;for(let r=1;r<5;r++){g.moveTo(x-s*r*20,top-20);g.quadraticCurveTo(x-s*r*7,top-20+r*7,x,top-20+r*20)}for(const a of[.3,.8,1.25]){g.moveTo(x,top-20);g.lineTo(x-s*cos(a)*88,top-20+sin(a)*88)}},1.8,P.W)}
 /* the clock on the wall tells how late it is */
 if(id==='table'||id==='cellar'||id==='cold'){const x=W>620?cx-250*k:cx-W*.34,y=W>620?by-210*k:sy+58*k,a=hour;if(W>620||by-sy>200){ink(()=>oval(x,y,29*k),P.W,4);stroke(()=>{for(let i=0;i<12;i++){const u=i/12*TAU;g.moveTo(x+cos(u)*23*k,y+sin(u)*23*k);g.lineTo(x+cos(u)*25.5*k,y+sin(u)*25.5*k)}g.moveTo(x,y);g.lineTo(x+sin(a/12*TAU)*13*k,y-cos(a/12*TAU)*13*k);g.moveTo(x,y);g.lineTo(x+sin((a%1)*TAU)*20*k,y-cos((a%1)*TAU)*20*k)},3)}
  if(W>880){const u=cx+260*k;if(id==='table')win(u+40*k,by-250*k,130*k,160*k,1);else{ink(()=>rect(u-40*k,by-232*k,130*k,232*k,6),P.M,4.4);ink(()=>oval(u+70*k,by-110*k,6*k),P.W,3)}}}
}
const HOURS=[1.83,2.5,3.17,3.83,4.5,5.17,5.83];
function print(p){const id=PLACE[p].id,key=id+W+'x'+H+PR+V.by;if(key===bgKey)return;bgKey=key;usePaper(id);document.documentElement.style.background=P.paper;BG=BG||document.createElement('canvas');BG.width=cv.width;BG.height=cv.height;const G0=g;g=BG.getContext('2d');g.scale(PR,PR);const{cx,by,z,F,sy,top}=V,k=Math.min(z,1.5);
 g.fillStyle=P.paper;g.fillRect(0,0,W,H);wall(id,HOURS[p]);
 /* things on hooks, where a tall screen has room */
 if(sy-top>120||W>900){const y=top+8*k,n=Math.floor(Math.min(W,1500)/(62*k));if(id!=='shop'&&id!=='cold'&&id!=='window'&&id!=='oven'){stroke(()=>{g.moveTo(-9,y);g.lineTo(W+9,y)},6,P.D);stroke(()=>{g.moveTo(-9,y);g.lineTo(W+9,y)},2,P.S);for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*62*k;if(sy-top<=120&&abs(x-cx)<Math.min(W/2,525)*.99)continue;g.save();g.translate(x,y);g.scale(k*.9,k*.9);g.rotate((hash(i+p*7)-.5)*.12);TOOL[(i*5+p)%TOOL.length]();g.restore()}}}
 /* the bench */
 const y0=by-24*z;fill(()=>rect(0,y0,W,H-y0),P.M);fill(()=>rect(0,y0+3,W,Math.max(60*z,F-y0-10)),P.paper);stroke(()=>{g.moveTo(-9,y0);g.lineTo(W+9,y0)},4.4);g.save();g.globalAlpha=.6;stroke(()=>{for(let i=0;i<9+W/60;i++){const x=hash(i*5+p)*W,y=y0+16*z+hash(i*3)*(H-y0-30),w=60+hash(i)*150;g.moveTo(x-w/2,y);g.bezierCurveTo(x-w/5,y-4,x+w/5,y+4,x+w/2,y)}},2,P.M);g.restore();
 fill(()=>g.ellipse(cx,by+4*z,150*z,24*z,0,0,TAU),P.W);g.save();g.globalAlpha=.8;for(let i=0;i<34;i++)fill(()=>oval(cx+(hash(i)-.5)*430*z,by+(hash(i+50)-.4)*56*z,1+hash(i+7)*3),P.W);g.restore();
 const list=PROPS[id],n=Math.ceil((W/2/k-120)/104);for(const s of[-1,1])for(let i=0;i<n;i++){const x=cx+s*(176*Math.max(1,z/k)+i*106)*k;if(x<-50||x>W+50)continue;g.save();g.translate(x,y0+5*k+(i%2?5*k:0));g.scale(k*.98,k*.98);PROP[list[(i*2+(s>0?1:0))%list.length]]();g.restore()}
 /* the paper itself: fibres, creases, and the cut edge of the bag */
 g.save();for(let i=0;i<W*H/900;i++){const x=hash(i)*W,y=hash(i+.5)*H,a=hash(i+.2)*3;g.strokeStyle=i%2?'rgba(56,33,26,.09)':'rgba(255,246,228,.16)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*7,y+sin(a)*7);g.stroke()}
 for(const u of W>700?[.09,.31,.69,.91]:[.12,.88]){const x=W*u,G=g.createLinearGradient(x-16,0,x+16,0);G.addColorStop(0,'rgba(56,33,26,0)');G.addColorStop(.49,'rgba(56,33,26,.13)');G.addColorStop(.51,'rgba(255,246,228,.22)');G.addColorStop(1,'rgba(255,246,228,0)');g.fillStyle=G;g.fillRect(x-16,0,32,H)}g.restore();
 fill(()=>{g.moveTo(0,0);for(let x=0;x<=W+12;x+=12){g.lineTo(x,5);g.lineTo(x+6,12)}g.lineTo(W+20,0)},'#2a1812');g=G0}

/* ---------- bits that fly */
let bits=[],pops=[],shake=0,flashT=0,stopT=0,cheer=0,time=0;
const puff=(x,y,n,o={})=>{if(calm.matches)n=Math.ceil(n/2);for(let i=0;i<n&&bits.length<170;i++){const a=o.a!=null?o.a+(Math.random()-.5)*(o.sp||1.4):Math.random()*TAU,v=(o.v||120)*(.4+Math.random()*.8)*V.z;bits.push({k:o.k||'flour',x:x+(Math.random()-.5)*(o.w||10),y:y+(Math.random()-.5)*8,vx:cos(a)*v,vy:sin(a)*v-(o.up||0)*V.z,g:o.g==null?260:o.g,r:(o.r||5)*(.5+Math.random())*V.z,t:0,l:(o.l||.6)*(.7+Math.random()*.6),c:o.c||'W',q:Math.random()*6})}};
const pop=(txt,x,y,big,c)=>{pops=pops.filter(p=>p.t>.25||!big);pops.push({txt,x,y,t:0,big,c:c||'W'})};
function drawBits(dt){for(const b of bits){b.t+=dt;b.vy+=b.g*V.z*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=1-dt*1.8;const k=1-b.t/b.l;if(k<=0)continue;if(b.k==='flour'){g.globalAlpha=Math.min(1,k*1.6);fill(()=>oval(b.x,b.y,b.r*(1.6-k*.6)),P[b.c]);g.globalAlpha=1}else if(b.k==='star')ink(()=>star4(b.x,b.y,b.r*2.4*Math.min(1,k*2),.36),P[b.c],2.2,P.D,0);else ink(()=>{const a=b.q+b.t*7;g.moveTo(b.x+cos(a)*b.r,b.y+sin(a)*b.r);g.lineTo(b.x+cos(a+2)*b.r,b.y+sin(a+2)*b.r);g.lineTo(b.x+cos(a+4)*b.r,b.y+sin(a+4)*b.r);g.closePath()},P[b.c],1.8,P.D,0)}bits=bits.filter(b=>b.t<b.l);
 for(const p of pops){p.t+=dt;const k=p.t<.12?p.t/.12*1.15:p.t<.2?1.15-(p.t-.12)*1.9:1,a=p.t>.75?1-(p.t-.75)/.3:1;if(a<=0)continue;g.save();g.globalAlpha=a;const pz=p.s||(p.big?30:20);g.font='900 '+pz+'px '+FONT;const pw=g.measureText(p.txt).width*.6+10,pk=Math.min(1,W/2/pw);g.translate(clamp(p.x,pw*pk,W-pw*pk),p.y-p.t*16);g.scale(pk,pk);g.scale(k,k);g.rotate(-.05);word(p.txt,0,0,pz,P[p.c]);g.restore()}pops=pops.filter(p=>p.t<1.05)}
function word(t,x,y,s,c,al='center'){g.font='900 '+s+'px '+FONT;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(4.5,s*.24);g.strokeStyle=c===P.D?P.W:P.D;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}

/* ---------- whoever is up. A is how they are drawn now; it runs after how they should be */
let A=null;const newA=()=>({l:{x:-90,y:-90,r:23},r:{x:90,y:-90,r:23},sx:1,sy:1,lean:0,x:0,y:0,kick:0,kv:0,sqz:0,sv:0,spin:0,lid:0,knot:0,thin:1,puff:1,hop:0,lump:null,red:0,shut:0,blink:0});
const spring=(o,k,v,to,dt,s=260,d=16)=>{o[v]+=(-(o[k]-to)*s-o[v]*d)*dt;o[k]+=o[v]*dt};
function pose(S,dt){const f=S.f,id=S.F.id,L=LOOK[id],hw=L.w/2,h=L.h,t=time,to={l:{},r:{}},near=.075;let lean=0,sx=1,sy=1,x=0,y=0,mood='calm',red=0,rate=15,look=0,lunge=0,spinV=0;
 const set=(s,x,y,r)=>{const q=s<0?to.l:to.r;q.x=s*x;q.y=y;q.r=r},shutF=s=>set(s,hw*.52,L.face+18+sin(t*3+s)*3,26),openF=s=>set(s,hw+24,-h*.26+sin(t*3+s)*4,22);
 for(const s of[-1,1])(f.shut===2||f.shut===s?shutF:openF)(s);
 const br=sin(t*2.6);sy=1+br*.016;sx=1-br*.012;x=sin(t*1.7)*5;if(S.F.trick==='waltz'||f.trick==='waltz'){x=sin(t*3.2)*10;y=-abs(sin(t*3.2))*7}
 const k=f.T?clamp(f.t/f.T,0,1):0,left=f.T-f.t;A.lump=null;
 if(S.ph==='enter'){mood='smug';y=-Math.max(0,1-S.pt/.35)*20*(S.first?0:1)}
 else if(S.ph==='corner'){mood='calm';sy*=.97}
 else switch(f.st){
 case'idle':look=f.look&&(f.trick==='eyes'||f.trick==='late'&&id==='brioche'||f.trick==='wink')?f.look:0;if(f.fakeOpen){mood='sham';for(const s of[-1,1])set(s,hw+20,-h*.14,21);lean=.05}else if(f.trick==='sway'&&f.T-f.t<.5)lean=-(f.look||0)*.14;break;
 case'show':mood='smug';y=-abs(sin(f.t*9))*5;break;
 case'bow':mood='smug';lean=f.side*.34*Math.sin(Math.min(1,k*1.15)*Math.PI);sy*=.93;look=f.side;break;
 case'puff':mood='puff';sx=1+k*.34;sy=1+k*.26;x+=sin(t*40)*k*2.5;for(const s of[-1,1])set(s,hw+34+k*30,-h*.5,20+k*8);break;
 case'wind':{mood='wind';look=f.fake?0:f.side;const s=f.side,u=ease(k),o=-s;
  if(f.fake){set(s,hw+34,-h*.5,24+9*sin(k*Math.PI));mood='smug';look=f.trick==='eyes'?f.look:-s*.4}
  else if(f.k==='jab'){set(s,hw+36+u*8,-h*.5-10*u,24+u*17);shutF(o);lean=s*.05*u}
  else if(f.k==='swing'){set(s,hw+48+u*16,-h*.56-26*u,25+u*30);set(o,hw*.6,-h*.5,24);lean=s*.13*u;sx*=1+.03*u}
  else if(f.k==='slam'){for(const e of[-1,1])set(e,hw*.55,-h-16-34*u,25+u*20);sy*=1+.1*u;y=-10*u}
  else if(f.k==='hug'){for(const e of[-1,1])set(e,hw+52+u*22,-h*.58-8*u,25+u*20);sx*=1+.06*u;mood='happy'}
  else if(f.k==='rattle'){for(const e of[-1,1])set(e,hw*.62+sin(t*46+e)*7,-h*.44+cos(t*41+e)*7,23+u*7);x+=sin(t*52)*4;sx*=1-.05*u}
  if(f.trick==='pass'&&f.side!==f.from){const m=clamp((k-.34)/.26,0,1);if(m<1){set(f.from,hw+36,-h*.5-14*u,mix(44,24,ease(m)));set(f.side,hw+30,-h*.45,24);look=f.from;if(m>0)A.lump=f.from>0?1-m:m}}
  if(f.trick==='sway')lean=-s*.2*u;if(f.trick==='spin')spinV=(s||1)*(3+u*7);if(id==='tin')A.lid+=((left<.45?1:0)-A.lid)*Math.min(1,dt*18);if(id==='brioche')A.knot+=(s*(f.k==='swing'||f.k==='jab'?1:0)-A.knot)*Math.min(1,dt*12);
  const sh=SHINE+S.m.shine;if(!f.fake&&left<sh&&f.k!=='rattle'){red=1-left/sh*.4;x+=sin(t*70)*1.6}
  if(left<near&&!f.fake){rate=34;lunge=1-left/near}break}
 case'hit':lunge=f.spent||k<.45?1:0;mood='wind';rate=30;break;
 case'open':{const y0=f.T>90;mood=f.yawn?'yawn':'dizzy';for(const s of[-1,1])set(s,hw+13,-h*.1+sin(t*5+s)*3,22);lean=sin(t*4.4)*.09;sy*=.96;/* kneaded dough gives way, wider with every change of hands */if(f.kn>1){const q=Math.min(f.kn,10);sx*=1+q*.035;sy*=1-q*.014;lean+=f.ks*-.012*q}break}
 case'down':{mood='flat';const q=f.t<.16?f.t/.16:1,r=Math.max(0,f.count>2?sin(f.t*9)*.05:0);sy=mix(1,.27+r,q);sx=mix(1,1.45,q);for(const s of[-1,1])set(s,hw*1.5,-10,20);rate=24;break}
 case'rise':{const q=clamp(f.t/.7,0,1);sy=mix(.27,1.12,ease(q));sx=mix(1.45,.94,ease(q));mood=q<.6?'sleep':'angry';break}
 case'out':{const q=clamp(S.pt/.16,0,1);sy=mix(1,.24,q);sx=mix(1,1.52,q);mood='flat';for(const s of[-1,1])set(s,hw*1.5,-9,20);rate=24;break}}
 if(S.ph==='over'&&f.st!=='out'){mood=S.over==='won'?'dizzy':'happy';if(S.over!=='won')y=-abs(sin(t*7))*16;for(const s of[-1,1])set(s,hw+22,S.over==='won'?-h*.12:-h*.9-abs(sin(t*7))*10,24)}
 if(S.p.need){mood='smug';y=-abs(sin(t*5))*5}
 A.lunge=lunge;if(lunge&&(f.st==='wind'||f.st==='hit')){const s=f.side,q=lunge,by=(V.F-V.by)/V.z-34;if(f.k==='jab')set(s,mix(hw+44,8,q),mix(-h*.5,by*.75,q),mix(41,74,q));else if(f.k==='swing')set(s,f.st==='hit'?mix(20,-120,k):mix(hw+64,34,q),mix(-h*.6,by*.62,q),mix(56,98,q));else if(f.k==='slam')for(const e of[-1,1])set(e,34,mix(-h-50,by*.7,q),mix(45,78,q));else if(f.k==='hug')for(const e of[-1,1])set(e,mix(hw+74,30,q),mix(-h*.6,by*.66,q),mix(45,72,q));else{const e=f.n%2?1:-1;set(e,20,mix(-h*.4,by*.7,q),mix(28,50,q))}sy*=1+.05*q;y+=12*q}
 const mx=(W/2-12)/V.z-A.x;for(const e of['l','r']){const q=to[e];if(abs(q.x)+q.r>mx)q.x=Math.sign(q.x)*Math.max(hw*.5,mx-q.r)}A.behind=f.st==='wind'&&!f.fake&&!lunge;
 if(f.st==='idle'||f.st==='show'||S.ph==='enter')A.thin+=(((id==='matt'||f.trick==='thin')&&f.shut===2&&S.ph==='fight'?.24:1)-A.thin)*Math.min(1,dt*11);else A.thin+=(1-A.thin)*Math.min(1,dt*20);
 A.lid2=((id==='calz'||f.trick==='shut'&&id==='calz')&&f.shut===2&&f.st==='idle'?1:0);if(id!=='tin'||f.st!=='wind')A.lid*=1-Math.min(1,dt*9);if(f.st!=='wind')A.knot+=((f.st==='idle'&&f.T-f.t<.45?f.look||0:0)-A.knot)*Math.min(1,dt*8);
 A.spin+=(spinV+(id==='pizza'?.3:0))*dt;const q=Math.min(1,dt*rate);for(const e of['l','r'])for(const v of['x','y','r'])A[e][v]+=(to[e][v]-A[e][v])*q;
 A.lean+=(lean-A.lean)*Math.min(1,dt*12);A.sx+=(sx-A.sx)*Math.min(1,dt*20);A.sy+=(sy-A.sy)*Math.min(1,dt*20);A.x+=(x-A.x)*Math.min(1,dt*10);A.y+=(y-A.y)*Math.min(1,dt*18);A.look=(A.look||0)+(look-(A.look||0))*Math.min(1,dt*14);
 spring(A,'kick','kv',0,dt,210,9);spring(A,'sqz','sv',0,dt,330,11);A.hitT=Math.max(0,(A.hitT||0)-dt);if(A.hitT>0&&f.st!=='down'&&f.st!=='out')mood='hit';A.red=red;A.blinkT=(A.blinkT||2)-dt;if(A.blinkT<-.1)A.blinkT=1.5+Math.random()*3;
 A.mood=mood;return A}
function foe(S){const f=S.f,id=S.F.id,L=LOOK[id],h=L.h;stale=S.old;const C=shades(id),hw=L.w/2;const bend=(x,y)=>{const u=clamp(-y/h,0,1.2),s=x<0?-1:1;let X=x*(A.sx+A.sqz*.5)*A.thin,Y=y*(A.sy-A.sqz*.6);X+=-y*A.lean*(.6+u*.5)+A.kick*u*(1.25-.4*u)+sin(y*.035+time*9)*abs(A.kv)*.006;if(A.dentS&&A.dentT>0){const d=(y-A.dentY)/36;if(s===A.dentS)X-=s*A.dentT*34*Math.exp(-d*d)*Math.min(1,abs(x)/hw+.25)}return[X,Y]};
 const sy=-h*.5,a=(s,fo)=>{const q=s<0?A.l:A.r,p=bend(s*hw*.82,id==='ginger'?-98:sy),here=f.st==='wind'&&!f.fake&&(f.k==='slam'||f.k==='hug'||s===f.side);if(S.over&&S.ph==='over'&&f.st==='out')return;arm(p[0],p[1],q.x+A.kick*.7,q.y*(f.st==='down'?1:A.sy),q.r,{C,s,fistOnly:fo,red:here?A.red:0})};
 g.save();g.translate(A.x,A.y);
 const front=s=>A.lunge>0&&(f.k==='slam'||f.k==='hug'||f.k==='rattle'||s===f.side)&&f.st!=='open'||(f.shut===2||f.shut===s)&&f.st==='idle';
 if(S.sun){const R=Math.max(hw,h*.5)+26;g.save();g.translate(0,-h*.5);g.rotate(time*.12);for(let i=0;i<12;i++){g.save();g.rotate(i*TAU/12);ink(()=>{g.moveTo(-15,-R-9);g.lineTo(0,-R-(i%2?34:50));g.lineTo(15,-R-9);g.closePath()},i%2?'#ffb03a':'#ffd873',3.4);g.restore()}ink(()=>oval(0,0,R),'#ffe08a',4);g.restore()}
 for(const s of[-1,1])if(!front(s))a(s);
 body(id,{bend,mood:A.mood,look:A.look,blink:A.blinkT<0,t:time,dents:f.dents,soft:f.max?Math.min(1,f.soft/14):0,lid:A.lid,lid2:A.lid2,knot:A.knot,spin:A.spin,lump:A.lump,lay:id==='cros'?f.downs:0,plan:f.st==='down'?[]:f.planAll,lit:f.st==='show'?Math.floor(f.t/.42):9,done:f.planDone||0,who:f.st==='wind'||f.st==='hit'?(f.k==='hug'||f.k==='slam'?null:f.side<0?0:1):null,
  wink:f.trick==='wink'&&(f.look||0)&&(f.fake||f.st==='idle'&&f.T-f.t<.4)?f.look:0,label:id==='mother'&&f.mask!==S.i?()=>{const c=sprite(FOES[f.mask].id,56);g.drawImage(c,-29,-32,58,58)}:null});
 if(S.cap){const o=bend(0,-h*.9),u=bend(0,-h*.6),a=Math.atan2(o[0]-u[0],u[1]-o[1]),w=clamp(hw*.62,24,58),j=sin(time*3)*5+A.kick*.2;g.save();g.translate(o[0],o[1]);g.rotate(a-.1);ink(()=>{g.moveTo(-w,0);g.quadraticCurveTo(-w*.7,-w*1.25,w*.35,-w*1.3);g.quadraticCurveTo(w*1.45,-w*1.15,w*1.5+j,-w*.35);g.quadraticCurveTo(w*.95,-w*.75,w,0);g.closePath()},P.S,4);stroke(()=>{g.moveTo(-w*.72,-w*.55);g.quadraticCurveTo(0,-w*.35,w*.95,-w*.5);g.moveTo(-w*.2,-w*1.1);g.quadraticCurveTo(w*.3,-w*.85,w*1.15,-w*.95)},3.4,P.W);ink(()=>oval(w*1.5+j,-w*.28,w*.23),P.W,3.4);ink(()=>rect(-w*1.12,-w*.12,w*2.24,w*.34,w*.17),P.W,3.6);g.restore()}
 if(f.crust&&f.st!=='down'&&f.st!=='out'&&id!=='halves'){g.save();g.setLineDash([30,9,16,9]);stroke(()=>smooth(EDGE[id].map(v=>bend(v[0]*.93,v[1]*.94-4))),9,P.C);g.restore()}
 for(const s of[-1,1])if(front(s))a(s);
 /* the shine: last chance to be somewhere else, or to hit it */
 if(S.gust<=0)gleam(S);
 g.restore();
 stale=false;if(S.old&&f.st!=='down'&&f.st!=='out')for(let i=0;i<4;i++){const a=(i%2?1:-1)*(hw*.3+hash(i+2)*hw*.4),y=-h*(.14+hash(i+6)*.14)-(i>1?h*.5:0),o=bend(a,y);stroke(()=>{g.moveTo(A.x+o[0]-8,A.y+o[1]-7);g.lineTo(A.x+o[0],A.y+o[1]);g.lineTo(A.x+o[0]-2,A.y+o[1]+8);g.lineTo(A.x+o[0]+7,A.y+o[1]+13)},2.6,P.C)}
 after(S,h,hw);
 if(f.st==='open'&&A.hitT<=0&&!f.tinned&&!(f.ice>0))for(let i=0;i<3;i++){const a=time*3.4+i*TAU/3;ink(()=>star4(A.x+cos(a)*58+A.lean*h,-h-6+sin(a)*13,9,.4),P.G,2.2,P.D,0)}}
/* what a special blow looks like while it lasts */
let props=[];
function after(S,h,hw){const f=S.f,x=A.x+A.kick*.9;
 if(f.tinned&&f.st==='open'){const k=Math.min(1,f.t*9),y=-h*.98-(1-k)*90,w=Math.max(hw*.92,62);g.save();g.translate(x,y+sin(time*22)*(A.hitT>0?3:0));g.rotate(A.lean+sin(time*5)*.03);ink(()=>{g.moveTo(-w*.78,-26);g.lineTo(w*.78,-26);g.lineTo(w,h*.34);g.lineTo(-w,h*.34);g.closePath()},'#b8b9ad',4.6);fill(()=>{g.moveTo(-w*.6,-20);g.lineTo(-w*.42,-20);g.lineTo(-w*.55,h*.3);g.lineTo(-w*.76,h*.3);g.closePath()},'rgba(255,255,255,.55)');ink(()=>rect(-w*1.09,h*.34-6,w*2.18,13,5),'#cfd0c6',4);g.restore()}
 if(f.ice>0&&f.st==='open'){const w=hw+30,a=Math.min(1,f.t*8);g.save();g.translate(x,0);g.globalAlpha=.55*a;fill(()=>rect(-w,-h-22,w*2,h+30,20),'#bfe4f2');g.globalAlpha=a;stroke(()=>rect(-w,-h-22,w*2,h+30,20),5,'#3a6ea5');stroke(()=>{g.moveTo(-w+18,-h+14);g.lineTo(-w+46,-h-10);g.moveTo(-w+16,-h+46);g.lineTo(-w+80,-h-10);g.moveTo(w-20,-34);g.lineTo(w-44,-10)},6,P.W);if(f.ice<.9)stroke(()=>{g.moveTo(-10,-h-20);g.lineTo(6,-h*.7);g.lineTo(-14,-h*.5);g.lineTo(10,-h*.25);g.lineTo(-2,6);g.moveTo(6,-h*.7);g.lineTo(w-8,-h*.6)},3.6,'#3a6ea5');g.restore()}
 if(S.burn>0){g.save();g.globalAlpha=.9;for(let i=0;i<6;i++){const q=(time*1.3+hash(i))%1,X=x+(i-2.5)/2.5*hw*.95+sin(time*6+i)*4,r=(1-q)*13;ink(()=>{g.moveTo(X,4-q*58-r*1.5);g.quadraticCurveTo(X+r,4-q*58,X,4-q*58+r);g.quadraticCurveTo(X-r,4-q*58,X,4-q*58-r*1.5)},i%2?P.R:'#ffb03a',2,P.D,0)}g.restore()}
 for(const q of props){const k=q.t/.3,a=q.s*mix(1.5,-.5,ease(k*1.3));g.save();g.translate(x+q.s*40,-h*.42);g.rotate(a);ink(()=>rect(-22,-210,44,236,21),P.G,5);stroke(()=>{for(let i=0;i<5;i++){g.moveTo(-11,-30-i*38);g.lineTo(11,-48-i*38)}},5,P.C);g.restore()}}
/* rings with what is still running: the egg timer, the coals, the butter */
function running(S){const l=[];if(S.egg>0)l.push(['timer',S.egg/7]);if(S.burn>0)l.push(['coals',S.burn/10]);if(S.butter>0)l.push(['pound',S.butter/7]);l.forEach(([k,u],i)=>{const x=V.cx-Math.min(W-28,400)/2+24+i*52,y=V.F-64;ink(()=>oval(x,y,21),P.W,3.4);g.save();g.translate(x,y);g.scale(.8,.8);ICON[k]();g.restore();stroke(()=>g.arc(x,y,21,-Math.PI/2,-Math.PI/2+TAU*clamp(u,0,1)),5,P.R)})}
/* ---------- the break: bowls with small buns in them */
const BUN=['crumb','dot','olive','pop','chip','bagel'],bunX=()=>Math.min(V.W/2-64*V.z,104*V.z);
function bunsDraw(S,dt){const b=S.batch,{cx,by,z}=V,X=bunX(),id=BUN[b.p];
 const bun=(q,sx,sy,h,a,k)=>{g.save();g.translate(sx,sy);g.rotate(a);const dark=q.k==='burnt',img=sprite(id,110,q.k==='gold'||k>.3,dark);g.drawImage(img,-h/2,-h*.93,h,h);if(dark){for(const s of[-1,1]){fill(()=>oval(s*h*.13,-h*.42,h*.055,h*.07),P.R);stroke(()=>{g.moveTo(s*h*.05,-h*.52);g.lineTo(s*h*.2,-h*.6)},3.4,P.R)}for(let i=0;i<3;i++){const u=(time*.9+i/3)%1;g.globalAlpha=.55*(1-u);fill(()=>oval(sin(time*3+i*2)*7,-h*.86-u*34,5+u*9),'#6b5a50');g.globalAlpha=1}}if(q.k==='gold')for(let i=0;i<3;i++){const u=time*4+i*2.1;ink(()=>star4(cos(u)*h*.5,-h*.45+sin(u)*h*.4,8,.3),P.G,2,P.D,0)}g.restore()};
 const bowl=(x,y,k)=>{fill(()=>g.ellipse(x,y+2,50*k,9*k,0,0,TAU),'rgba(56,33,26,.25)');g.save();g.translate(x,y);g.scale(k,k);ink(()=>{g.moveTo(-46,-38);g.lineTo(46,-38);g.quadraticCurveTo(40,2,16,2);g.lineTo(-16,2);g.quadraticCurveTo(-40,2,-46,-38)},P.S,3);stroke(()=>{g.moveTo(-38,-24);g.quadraticCurveTo(0,-14,38,-24)},3,P.W);ink(()=>rect(-50,-45,100,10,5),P.W,2.8);g.restore()};
 const up=q=>q.gone==='left'?Math.max(0,1-q.gt/.16):Math.min(1,ease(q.t/.17))*(q.T-q.t<.14?Math.max(0,(q.T-q.t)/.14):1);
 const inBowl=s=>{for(const q of b.buns)if(q.side===s&&q.gone!=='in'&&q.gone!=='burst'){const big=q.k==='big',h=(big?178:96)*z,u=up(q),x=cx+s*X,y=(big?by-20*z:by-8*z)+(1-u)*h*.9-(u>=1?abs(sin(q.t*7))*5*z:0);g.save();g.beginPath();g.rect(x-130*z,-50,260*z,(big?by-44*z:by-26*z)+50);g.clip();bun(q,x+(q.k==='burnt'?sin(time*40)*1.2:0),y-(big?18:22)*z,h,sin(q.t*9)*.07,0);g.restore()}};
 inBowl(0);if(b.buns.some(q=>!q.side&&q.gone!=='in'&&up(q)>0)||b.t>3)bowl(cx,by-8*z,1.35*z*(V.W/z<330?.9:1));inBowl(-1);inBowl(1);for(const s of[-1,1])bowl(cx+s*X,by+22*z,1.22*z);
 for(const q of b.buns)if(q.gone==='in'){const u=q.gt/.7,x0=cx+q.side*X,x=mix(x0,cx+(hash(q.id)-.5)*Math.min(W*.7,320),u),y=mix(by-60*z,V.sy+4,u)-sin(u*Math.PI)*90*z;bun(q,x,y,mix(q.k==='big'?170*z:96*z,40,u),u*9*(hash(q.id)<.5?-1:1),u)}}
function bunHud(S){const b=S.batch,w=Math.min(W-28,620),x0=V.cx-w/2,y=IT+13,tx=x0+21,ty=y+21,left=clamp(1-b.max/b.N,0,1);ink(()=>oval(tx,ty,20),P.W,3.6);fill(()=>{g.moveTo(tx,ty);g.arc(tx,ty,16,-Math.PI/2,-Math.PI/2+TAU*left);g.closePath()},left<.25?P.R:P.S);word(String(b.score),x0+60,ty+1,36,P.W,'left');{const n=batchStars(b),x1=x0+112+(b.score>99?10:0),bw=w-112-(W<700?66:10),u=clamp(b.score/b.N,0,1);bar(x1,ty-6,bw,14,u,0,P.G);for(let i=0;i<3;i++){g.save();g.translate(x1+bw*TRAY[i],ty+1);g.scale(i<n?.95:.8,i<n?.95:.8);loafIcon(i<n?undefined:P.paper);g.restore()}}
 if(b.run>=5&&S.ph==='fight')word(b.run+' in a row',V.cx,V.sy+30,20+Math.min(10,b.run*.4),b.run>=15?P.R:P.W)}
function gleam(S){const f=S.f;if(A.red>0&&!A.lunge)for(const s of[-1,1])if(f.k==='slam'||f.k==='hug'||s===f.side){const q=s<0?A.l:A.r,k=clamp((f.T-f.t)/(SHINE+S.m.shine),0,1);stroke(()=>oval(q.x,q.y,q.r+6+k*30),5,P.R);g.save();g.translate(q.x+s*q.r*.5,q.y-q.r*.6);g.rotate(time*2);ink(()=>star4(0,0,15+12*sin(k*Math.PI),.24),P.W,2.6,P.D,0);g.restore()}}

/* ---------- the mitts */
const M={l:{x:0,y:0,z:1,a:0},r:{x:0,y:0,z:1,a:0},cam:0,tilt:0,fall:0};
function mitts(S,dt){const p=S.p,z=V.z,F=V.F,half=Math.min(W/2-54*z,150*z),b=sin(time*3)*4,to={l:[-half,-34+b,1,-.08],r:[half,-34-b,1,.08]};const up=p.held&&p.hold>0&&!p.stun&&!p.puffed;
 if(p.puffed)for(const k of['l','r']){to[k][1]=18+sin(time*13)*3}else if(p.stun){to.l[0]-=26;to.r[0]+=26;to.l[1]=14;to.r[1]=14}
 if(up){const k=clamp((p.hold-.12)/(GATHER*S.m.gather-.12),0,1);to.l=[-46,-52+k*12,1.02,.16];to.r=[46,-52+k*12,1.02,-.16];if(p.ready){const j=sin(time*60)*2;to.r=[70+j,-26,1.22,.24];to.l=[-34,-64,1,.1]}}
 if(p.need){to.l=[-half*.9,70-(p.taps%2)*46,1,-.3];to.r=[half*.9,24+(p.taps%2)*46,1,.3]}
 let fast=18;if(p.act){const s=p.side,k=p.act==='light'?clamp(p.aT/.06,0,1):clamp(p.aT/.12,0,1),bk=p.act==='light'?clamp((p.aT-.09)/.11,0,1):clamp((p.aT-.18)/.16,0,1),e=(s<0?to.l:to.r),q=k*(1-bk);e[0]=mix(e[0],S.batch?(p.act==='light'?s*bunX():s*30*z):s*38*z*(p.act==='light'?1:.4),q);e[1]=mix(e[1],-(F-V.by)-(p.act==='light'?104:88)*z+30,q);e[2]=mix(1,p.act==='light'?.7:.98,q);e[3]=-s*.22*q;fast=55}
 if(S.ph==='over'&&S.over==='won'){to.l[1]=-46-abs(sin(time*7))*26;to.r[1]=-46-abs(cos(time*7))*26}
 const q=Math.min(1,dt*fast);for(const k of['l','r']){const m=M[k];m.x+=(to[k][0]-m.x)*q;m.y+=(to[k][1]-m.y)*q;m.z+=(to[k][2]-m.z)*q;m.a+=(to[k][3]-m.a)*q}
 M.cam+=((p.lean||0)-M.cam)*Math.min(1,dt*(p.lean?26:13));M.fall+=((!page&&(p.need||S.over==='lost'&&S.how!=='points')?1:0)-M.fall)*Math.min(1,dt*9);
 const worn=1-p.guard/100,hot=p.heat>=100?.55+.3*sin(time*9):0;for(const k of['l','r']){const m=M[k],s=k==='l'?1:-1;g.save();g.translate(V.cx+m.x+M.cam*-10,F+m.y);g.rotate(m.a);g.scale(m.z*z*1.02,m.z*z*1.02);if(p.puffed)g.rotate(s*.25);mitt(s,curMitt,{worn:worn>.12?worn*1.2:0,hot});
  if(p.ready&&k==='r'){const r=54+sin(time*12)*4;stroke(()=>{for(let i=0;i<10;i++){const a=i/10*TAU+time;g.moveTo(cos(a)*r*1.12,-8+sin(a)*r*1.2);g.lineTo(cos(a)*r*1.38,-8+sin(a)*r*1.45)}},5,p.heat>=100?P.R:P.W)}g.restore()}
 if(p.puffed)for(let i=0;i<2;i++){const k=(time*1.4+i*.5)%1;g.globalAlpha=1-k;fill(()=>oval(V.cx+(i?26:-26)*(1+k),F-30-k*40,8+k*14),P.W);g.globalAlpha=1}}
let curMitt='plain';

/* ---------- words and bars, printed on the bag */
function bar(x,y,w,h,k,soft,c,c2){fill(()=>rect(x-2,y-2,w+4,h+4,h/2+2),P.D);fill(()=>rect(x,y,w,h,h/2),'#6d4a37');if(k+soft>.004){g.save();g.beginPath();g.roundRect(x,y,w,h,h/2);g.clip();if(soft>.002){fill(()=>rect(x+w*k-3,y,w*soft+3,h),c2||P.paper);fill(()=>rect(x+w*k-3,y,w*soft+3,h),dots(P.D,3.4))}fill(()=>rect(x,y,w*k,h),c);g.restore()}}
const HB={f:1,p:1,b:1};
function hud(S,dt){const f=S.f,p=S.p,w=Math.min(W-28,620),x0=V.cx-w/2,y=IT+13,q=Math.min(1,dt*12),rt=W<700?58:0;HB.f+=(f.hp/f.max-HB.f)*q;HB.p+=(p.hp/p.max-HB.p)*q;HB.b+=(p.breath/100-HB.b)*q;
 const tx=x0+21,ty=y+21,late=S.clock<10&&S.ph==='fight';if(S.shift){ink(()=>oval(tx,ty,20),P.W,3.6);word(String(S.shift),tx,ty+1,S.shift>99?17:22,P.D);S.top&&S.top.forEach(([k,n],i)=>{const q=Math.floor((w-rt)/27),x=x0+13+(i%q)*27,yy=y+58+Math.floor(i/q)*27;ink(()=>oval(x,yy,12),P.W,2.2,P.D,0);g.save();g.translate(x,yy);g.scale(.5,.5);ICON[k]();g.restore();if(n>1){fill(()=>oval(x+9,yy+8,7),P.D);g.fillStyle=P.W;g.font='900 11px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(n,x+9,yy+8.5)}})}else if(!S.first||S.lesson===6){ink(()=>oval(tx,ty,20),P.W,3.6);fill(()=>{g.moveTo(tx,ty);g.arc(tx,ty,16,-Math.PI/2,-Math.PI/2+TAU*clamp(S.clock/ROUND_T,0,1));g.closePath()},late?P.R:P.S);for(let i=0;i<ROUNDS;i++){const a=Math.PI*.5+(i-1)*.62;ink(()=>oval(tx+cos(a)*25,ty+sin(a)*25,4),i<S.round?P.D:P.W,2.2,P.D,0)}}
 const bx=x0+54,bw=w-54-rt;g.font='900 18px '+FONT;g.textAlign='left';g.textBaseline='alphabetic';const dk=S.F.p===2||S.rules.includes('dark');g.fillStyle=dk?P.W:P.D;g.lineWidth=7;g.strokeStyle=dk?'#2a1812':P.paper;g.lineJoin='round';const nm=(S.old&&W>420?'Day-old ':'')+S.nm;{const c=g.fillStyle,tw=g.measureText(nm).width;g.globalAlpha=.86;fill(()=>rect(bx-7,y-4,tw+14,23,7),dk?'#2a1812':P.paper);g.globalAlpha=1;g.fillStyle=c;g.lineWidth=4;g.strokeStyle=dk?'#2a1812':P.paper}g.strokeText(nm,bx,y+14);g.fillText(nm,bx,y+14);
 for(let i=0;i<S.need;i++){const X=bx+bw-14-i*27,on=i<f.downs;ink(()=>on?oval(X,y+10,11,4):g.ellipse(X,y+8,9.5,8.5,0,0,TAU),on?P.G:P.W,2.6,P.D,0)}
 bar(bx,y+22,bw,14,clamp(HB.f,0,1),clamp(f.soft/f.max,0,1-HB.f),P.W);
 const w2=Math.min(W-28,400),x2=V.cx-w2/2,y2=V.F-25;bar(x2,y2,w2-40,14,clamp(HB.p,0,1),clamp(p.soft/p.max,0,1),p.hp<28&&Math.sin(time*9)>0?P.W:P.R);bar(x2,y2+20,w2-40,7,clamp(HB.b,0,1),0,p.puffed?'#8a7464':P.W);
 const hx=x2+w2-17,hy=y2+12,hk=p.heat/100;ink(()=>oval(hx,hy,17),P.W,3.4);g.save();g.beginPath();g.arc(hx,hy,15,0,TAU);g.clip();fill(()=>rect(hx-16,hy+16-32*hk,32,34),hk>=1?P.R:P.G);g.restore();ink(()=>{g.moveTo(hx,hy-10);g.bezierCurveTo(hx+11,hy-1,hx+8,hy+9,hx,hy+9);g.bezierCurveTo(hx-9,hy+9,hx-9,hy-1,hx-3,hy-3);g.quadraticCurveTo(hx-2,hy-7,hx,hy-10)},hk>=1&&sin(time*10)>0?P.W:null,2.6,P.D,0);
 if(hk>=1&&!S.first){const j=abs(sin(time*6))*5,X=hx-2,Y=hy-44-j;ink(()=>{oval(X,Y,23)},P.W,3.6);stroke(()=>oval(X,Y,26+j*.6),3,P.R);g.save();g.translate(X,Y);g.scale(.88,.88);ICON[S.rec]();g.restore()}
 for(let i=0;i<2;i++)if(i<p.downs)stroke(()=>{const X=x2+9+i*17;g.moveTo(X-5,y2-13);g.lineTo(X+5,y2-5);g.moveTo(X+5,y2-13);g.lineTo(X-5,y2-5)},3.4)}
/* a hand that shows the move, without a word */
function hand(x,y,down){g.save();g.translate(x,y);const s=(down?.92:1)*clamp(V.z*.8,.85,1.7);g.scale(s,s);ink(()=>{g.moveTo(-7,0);g.bezierCurveTo(-8,-10,8,-10,7,0);g.lineTo(8,24);g.bezierCurveTo(14,20,20,22,21,28);g.bezierCurveTo(28,25,34,29,34,36);g.lineTo(33,56);g.bezierCurveTo(32,72,22,80,10,80);g.bezierCurveTo(-6,80,-12,72,-18,60);g.lineTo(-29,40);g.bezierCurveTo(-31,32,-22,29,-16,36);g.lineTo(-8,46);g.closePath()},'#fffaf0',4,P.D,0);stroke(()=>{g.moveTo(8,26);g.lineTo(8,38);g.moveTo(21,30);g.lineTo(21,40)},3);g.restore()}
const fine=matchMedia('(hover:hover) and (pointer:fine)');function cap(t,x,y,on){if(!(keys||fine.matches&&W>=700))return;const w=t.length>1?92:46,z=clamp(V.z*.8,1,1.6);g.save();g.translate(x,y+(on?3:0));g.scale(z,z);if(!on)fill(()=>rect(-w/2,-17,w,44,9),P.D);ink(()=>rect(-w/2,-21,w,40,9),P.W,3.6,P.D,0);g.fillStyle=P.D;g.font='900 '+(t.length>1?18:23)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);g.restore()}
let teachT=0;function teach(S,dt){const w=S.wait;if(S.ph!=='fight'||!w&&!S.p.need){teachT=0;return}teachT+=dt;if(w&&S.p.held&&w.want!=='heavy'&&w.want!=='guard')teachT=0;if(w&&w.k==='knead'&&w.at!==w.side){w.at=w.side;teachT=.12}const{cx,by,z}=V,t=teachT-(w&&w.k==='tap'?1.1:.12);if(t<0)return;
 const ring=(x,y,k)=>{stroke(()=>oval(x,y,12+k*26),5,P.W)},y=by+16*z;
 if(S.p.need){const s=Math.floor(time*5)%2;cap('X',cx+130*z,y+30*z,s);hand(cx+(s?40:-40),y,1);ring(cx+(s?40:-40),y,(time*5)%1);return}
 if(w.want==='tap'){const s=w.side||(Math.floor(t/1.8)%2?-1:1),own=w.side&&w.k!=='knead'&&w.k!=='bun',x=own?cx+A[w.side<0?'l':'r'].x*z:w.k==='bun'?cx+s*bunX():cx+s*44*z,yy=own?by+A.l.y*z:w.k==='bun'?by-70*z:by-60*z,k=(t*1.7)%1;cap((w.side||(x<cx?-1:1))<0?'Z':'X',cx+(x<cx?-1:1)*130*z,y+30*z,k<.3);hand(x,yy+(k<.3?0:12),k<.3);if(k<.5)ring(x,yy,k*2)}
 else if(w.want==='lean'){const d=w.side?-w.side:1,k=(t*.85)%1,m=ease(clamp((k-.15)/.5,0,1)),x=cx+d*(m*150-60)*Math.min(z,1.3);g.save();g.globalAlpha=.9;stroke(()=>{g.moveTo(cx-d*60*z,y);g.lineTo(x,y)},13,P.W);g.restore();for(let i=0;i<3;i++)stroke(()=>{const X=cx+d*(60+i*26)*Math.min(z,1.3),e=9;g.moveTo(X-d*e,y-e*1.4);g.lineTo(X,y);g.lineTo(X-d*e,y+e*1.4)},i<m*4?8:4,P.W);cap(d<0?'\u2190':'\u2192',cx+d*185*z,y+6*z,k>.12&&k<.75);hand(x,y,k>.12&&k<.75)}
 else{const full=GATHER*S.m.gather+.15,per=w.want==='guard'?2:full+.75,k=t%per,hx=cx+34*z;if(S.p.held&&w.want==='heavy'&&S.p.ready){hand(hx,y-30-abs(sin(time*6))*16,0);return}if(S.p.held&&w.want==='heavy'){const q=clamp(S.p.hold/(GATHER*S.m.gather),0,1);hand(hx,y,1);stroke(()=>g.arc(hx,y,30,0,TAU),8,'rgba(56,33,26,.5)');stroke(()=>g.arc(hx,y,30,-Math.PI/2,-Math.PI/2+TAU*q),8,P.W);return}const on=w.want==='guard'?k>.2:k<full;cap('Space',cx-130*z,y+30*z,on);hand(hx,on?y:y-26,on);if(on)stroke(()=>g.arc(hx,y,30,-Math.PI/2,-Math.PI/2+TAU*clamp(w.want==='guard'?1:k/full,0,1)),8,P.W);else if(w.want!=='guard')ring(hx,y,(k-full)*1.6)}}

/* ---------- the shelf: everybody you baked, looking on */
let crowd=[];function setCrowd(B,S){const n=clamp(B.at,0,23);crowd=[];const max=Math.floor((W-16)/42),own=[];for(let i=n-1;i>=0&&own.length<max;i--)if(FOES[i].id!==S.F.id)own.push(FOES[i].id);own.forEach((id,i)=>{const s=i%2?1:-1,q=Math.ceil(i/2);crowd.push({id,x:V.cx+s*q*42,p:hash(i)*6})})}
function shelf(dt){cheer=Math.max(0,cheer-dt*.7);const y=V.sy;const w=Math.min(W+20,Math.max(crowd.length*42+46,300*V.z));fill(()=>rect(V.cx-w/2,y,w,8),P.C);stroke(()=>rect(V.cx-w/2,y,w,8),3);for(const c of crowd){const j=abs(sin(time*(cheer>.05?11:1.6)+c.p))*(cheer>.05?4+cheer*13:1.4),s=sprite(c.id,46,1);g.drawImage(s,c.x-23,y-43-j,46,46)}}

/* ---------- one picture */
function draw(S,dt){g=X0;g.setTransform(PR,0,0,PR,0,0);print(S.F.p);const f=S.f,p=S.p,{cx,by,z}=V;time+=dt;if(!A)A=newA();shake=Math.max(0,shake-dt*3.4);
 const sh=calm.matches?0:shake*shake*13,ox=(Math.random()-.5)*sh-M.cam*34*z,oy=(Math.random()-.5)*sh,rot=(calm.matches?0:M.cam*-.035)+M.fall*.1;
 g.fillStyle=P.D;g.fillRect(0,0,W,H);g.save();g.translate(cx+ox,by+oy);g.rotate(rot);const Z=1+abs(M.cam)*.09*(1)+M.fall*.12+(S.slow>0?.03:0)+W*abs(rot)*0;const zz=Math.max(Z,1+(abs(ox)+abs(oy)+abs(rot)*Math.max(W,H)*.55)/(Math.min(W,H)*.5)*1);g.scale(zz,zz);g.translate(-cx,-by);g.drawImage(BG,0,0,W,H);shelf(dt);
 const lamp=S.rules.includes('dark')||S.rules[0]==='all'&&f.rule==='dark';if(lamp)dark(S,1);pose(S,dt);A.dentT=Math.max(0,(A.dentT||0)-dt*4.5);
 if(S.wait&&S.wait.want!=='tap'&&S.wait.k!=='heavy'){g.fillStyle='rgba(56,33,26,.28)';g.fillRect(-W,-H,W*3,H*3)}
 if(!S.batch)fill(()=>g.ellipse(cx+A.x*z,by+3*z,LOOK[S.F.id].w*.55*z*A.sx*Math.max(.5,A.thin),11*z,0,0,TAU),'rgba(56,33,26,.28)');
 if(S.toss)friend(S,0);if(S.batch)bunsDraw(S,dt);else{g.save();g.translate(cx,by);g.scale(z,z);if(!S.gone)foe(S);g.restore()}for(const q of props)q.t+=dt;props=props.filter(q=>q.t<.3);if(S.gone)S.gone(dt);
 if(S.gust>0){flour(S);if(A.red>0){g.save();g.translate(cx,by);g.scale(z,z);g.translate(A.x,A.y);gleam(S);g.restore()}}if(lamp)dark(S);if(S.toss)friend(S,1);g.restore();
 mitts(S,dt);drawBits(dt);
 if(S.slow>.05&&S.ph==='fight'&&!calm.matches){const G=g.createRadialGradient(cx,by-90*z,140*z,cx,by-90*z,Math.max(W,H)*.75);G.addColorStop(0,'rgba(255,246,228,0)');G.addColorStop(1,'rgba(255,246,228,'+Math.min(.62,S.slow*1.6)+')');g.fillStyle=G;g.fillRect(0,0,W,H)}
 if(S.shift>14){const k=Math.min(1,(S.shift-14)/6)*.5,G=g.createLinearGradient(0,0,W*.3,H*.8);G.addColorStop(0,'rgba(255,214,120,'+k+')');G.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=G;g.fillRect(0,0,W,H)}
 if(page){g.fillStyle='rgba(42,24,18,.4)';g.fillRect(0,0,W,H);return}
 if(S.batch){bunHud(S);if(S.ph==='enter'){const k=S.pt,a=clamp(k/.16,0,1)*clamp((1.5-k)/.2,0,1);g.save();g.globalAlpha=a;word('Buns!',cx,by-170*z,44,P.W);g.restore()}teach(S,dt);return}
 hud(S,dt);running(S);const need=p.need&&S.ph==='fight';
 if(f.st==='down'&&f.count>0)number(f.count,cx,by-170*z,f.t/.62%1);if(need&&p.cnt>=1)number(Math.floor(p.cnt),cx,by-262*z,p.cnt%1,P.R);
 if(need){const w=170;bar(cx-w/2,Math.min(by+104*z,V.F-62),w,16,clamp(p.taps/p.need,0,1),0,P.W)}
 if(S.ph==='enter'&&!S.first)intro(S);if(S.ph==='corner')corner(S);teach(S,dt)}
const number=(n,x,y,k,c)=>{g.save();g.translate(x,y);const s=k<.18?1.5-k/.18*.5:1;g.scale(s,s);word(String(n),0,0,76,c||P.W);g.restore()};
function friend(S,front){const o=S.toss,{cx,by,z}=V,k=o.t/o.T,s=o.side,hx=cx+s*Math.min(W/2-26*z,205*z),up=Math.min(1,o.t*6)*(k>.8?Math.max(0,1-(k-.8)*5):1);if(!front){const c=sprite(s<0?'crumb':'halves',84);g.drawImage(c,hx-42*z,by-24*z-74*z*up,84*z,84*z);return}
 if(k<.3)return;const q=(k-.3)/.7,x=mix(hx,cx+s*10,q),y=mix(by-80*z,V.F-70*z,q)-sin(q*Math.PI)*90*z,r=(7+q*q*24)*z;ink(()=>oval(x,y,r,r*.86,time*9),'#4a2338',3.4);stroke(()=>{g.moveTo(x-r*.5,y);g.lineTo(x+r*.4,y+r*.2)},2.4,'#9a6a86');if(q>.62)stroke(()=>oval(x,y,r+8+(1-q)*50),5,P.R)}
function flour(S){const k=Math.min(1,(2.6-S.gust)*2.2,S.gust*2),{cx,by,z}=V;g.globalAlpha=k*.96;for(const s of[-1,1])for(let i=0;i<8;i++){const x=cx+s*(98+hash(i+3)*92)*z+sin(time*1.6+i)*13+(2.6-S.gust-1.3)*20,y=by-(34+i*21)*z+cos(time*2+i*2)*8,r=(28+hash(i)*20)*z;fill(()=>oval(x,y,r,r*.82),i%3?P.W:'#e9dcc0')}g.globalAlpha=k*.6;for(let i=0;i<26;i++){const x=((hash(i)*W+time*(180+hash(i+2)*160))%(W+60))-30;stroke(()=>{g.moveTo(x,by-hash(i+8)*300*z);g.lineTo(x+22,by-hash(i+8)*300*z+3)},2.4,P.W)}g.globalAlpha=1}
function dark(S,back){const{cx,by,z}=V,a=sin(S.lamp*1.25)*.62,L=Math.max(by-V.top+40,240),x=cx+sin(a)*L*.62,y=by-L*.9+cos(a)*L*.42,G=g.createRadialGradient(x,y+80*z,20*z,x,y+130*z,250*z);G.addColorStop(0,'rgba(30,16,14,0)');G.addColorStop(.55,'rgba(30,16,14,.42)');G.addColorStop(1,'rgba(30,16,14,.8)');if(back){stroke(()=>{g.moveTo(cx,-40);g.lineTo(x,y-20)},3,P.D);g.save();g.translate(x,y-10);g.rotate(-a*.6);ink(()=>{g.moveTo(-30,8);g.quadraticCurveTo(-22,-20,0,-22);g.quadraticCurveTo(22,-20,30,8);g.closePath()},P.S,3.6);fill(()=>oval(0,11,10,7),'#fff1b8');g.restore();return}
 g.fillStyle=G;g.fillRect(-W,-H,W*3,H*3);const f=S.f;g.save();g.translate(cx+A.x*z,by+A.y*z);g.scale(z,z);if(f.st==='wind'&&!f.fake)for(const s of[-1,1])if(f.k==='slam'||f.k==='hug'||f.k==='rattle'||s===f.side){const q=s<0?A.l:A.r;stroke(()=>oval(q.x,q.y,q.r+2),3,'rgba(255,246,228,.75)');if(A.red>0){stroke(()=>oval(q.x,q.y,q.r+9),5,P.R);ink(()=>star4(q.x+s*q.r*.5,q.y-q.r*.6,20,.24),P.W,2.6,P.D,0)}}g.restore()}
/* a word on who this is */
function intro(S){const k=S.pt,a=clamp(k/.16,0,1)*clamp((1.35-k)/.2,0,1),{cx,by,z}=V;if(a<=0)return;g.save();g.globalAlpha=a;const y=by+34*Math.min(z,1.3);word((S.old?'Day-old ':'')+S.nm,cx,y,Math.min(38,W/(S.old?13:10)),P.W);if(S.tw.length)word(S.tw.map(t=>TWIST[t]).join(' · '),cx,y+36,Math.min(21,W/18),P.G);g.restore()}
/* between rounds: a picture of what hit you most, and what to do about it */
function corner(S){const{cx,by,z}=V,b=S.st.by,k=Object.keys(b).sort((x,y)=>b[y]-b[x])[0],a=clamp(S.pt/.2,0,1)*clamp((2.6-S.pt)/.2,0,1);g.save();g.globalAlpha=a;const w=Math.min(W-40,300),y=by-176*Math.min(z,1.3),h=k?138:84;fill(()=>rect(cx-w/2,y,w,h,14),P.D);fill(()=>rect(cx-w/2+4,y+4,w-8,h-8,11),P.W);g.font='900 24px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle=P.D;g.fillText('Round '+(S.round+1),cx,y+(k?27:42));
 if(k){const C=shades('crumb'),X=cx-w*.24,Y=y+88,both=k==='hug'||k==='slam';for(const s of both?[-1,1]:[-1]){g.save();g.translate(X+(both?s*24:-14),Y);g.scale(.62,.62);arm(-s*60,20,0,k==='slam'?-14:0,k==='jab'?26:k==='rattle'?20:37,{C,s,red:1});g.restore()}stroke(()=>{g.moveTo(cx-20,Y);g.lineTo(cx+8,Y);g.moveTo(cx-2,Y-9);g.lineTo(cx+8,Y);g.lineTo(cx-2,Y+9)},5);
  const x=cx+w*.26;if(k==='hug'){g.save();g.translate(x,Y+4);g.scale(.5,.5);mitt(1,curMitt,{});g.restore();ink(()=>star4(x-6,Y-32,15,.4),P.R,2.4,P.D,0)}else if(k==='rattle'||k==='jab'){for(const s of[-1,1]){g.save();g.translate(x-s*20,Y);g.scale(.5,.5);mitt(s,curMitt,{});g.restore()}}else{const q=ease((S.pt*1.2)%1);g.save();g.translate(x-26+q*44,Y);g.scale(.5,.5);mitt(1,curMitt,{});g.restore();stroke(()=>{for(let i=0;i<2;i++){g.moveTo(x+26+i*12,Y-10);g.lineTo(x+36+i*12,Y);g.lineTo(x+26+i*12,Y+10)}},4.4,P.R)}}g.restore()}
/* ---------- sound: made here, nothing recorded. What swells on the left is heard on the left */
let AC=null,OUT=null,MUS=null,NB=null,mNext=0,mStep=0;const live=()=>AC&&!B.mute&&AC.state==='running';
function wake(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=B.mute?0:.85;OUT.connect(c);MUS=AC.createGain();MUS.gain.value=.34;MUS.connect(OUT)}if(AC.state==='suspended'&&!hidden)AC.resume()}catch(e){AC=null}}
const side=(n,p)=>{if(!p||!AC.createStereoPanner)return n;const s=AC.createStereoPanner();s.pan.value=p;n.connect(s);return s};
function tone(f,t=.2,o={}){if(!live())return;const a=AC.currentTime+(o.at||0),n=AC.createOscillator(),q=AC.createGain();n.type=o.w||'triangle';n.frequency.setValueAtTime(f,a);if(o.to)n.frequency.exponentialRampToValueAtTime(o.to,a+t);q.gain.setValueAtTime(0,a);q.gain.linearRampToValueAtTime(o.v||.2,a+(o.in||.006));q.gain.exponentialRampToValueAtTime(.0008,a+t);n.connect(q);side(q,o.p).connect(o.out||OUT);n.start(a);n.stop(a+t+.03)}
function noise(t=.2,o={}){if(!live())return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const a=AC.currentTime+(o.at||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),q=AC.createGain();n.buffer=NB;n.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||900,a);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,a+t);f.Q.value=o.q||.8;q.gain.setValueAtTime(.0001,a);q.gain.linearRampToValueAtTime(o.v||.2,a+(o.in||.004));q.gain.exponentialRampToValueAtTime(.0008,a+t);n.connect(f);f.connect(q);side(q,o.p).connect(o.out||OUT);n.start(a,Math.random()*.5);n.stop(a+t+.03)}
const hz=n=>220*Math.pow(2,n/12);
const SND={
 light:(p,n)=>{noise(.07,{f:700,v:.34,p});tone(190+n*14,.11,{to:88,w:'sine',v:.4,p})},heavy:p=>{noise(.2,{f:420,to:150,v:.55,p});tone(150,.3,{to:42,w:'sine',v:.7,p});tone(300,.08,{to:120,v:.2,p})},big:()=>{noise(.6,{f:900,to:90,v:.6});tone(120,.7,{to:30,w:'sine',v:.8});[0,7,12,19].forEach((n,i)=>tone(hz(n+12),.5,{at:i*.04,v:.12}))},
 counter:p=>{tone(1480,.5,{w:'sine',v:.22,p});tone(2217,.4,{w:'sine',v:.12,p,at:.02});noise(.1,{f:2400,v:.3,p})},snap:()=>{noise(.34,{f:500,to:2600,v:.2,q:1.4});tone(hz(24),.6,{w:'sine',v:.16,at:.05});tone(hz(31),.6,{w:'sine',v:.1,at:.11})},
 swish:p=>noise(.17,{f:900,to:1700,v:.13,p,in:.03}),throw:p=>noise(.08,{f:1500,to:700,v:.07,p}),shut:p=>{noise(.06,{f:380,v:.3,p});tone(120,.08,{to:90,w:'sine',v:.25,p})},block:p=>{noise(.12,{f:320,v:.5,p});tone(98,.16,{to:60,w:'sine',v:.4,p})},broken:()=>{noise(.35,{f:1500,to:200,v:.45});tone(260,.4,{to:70,w:'sawtooth',v:.12})},ouch:p=>{noise(.16,{f:260,v:.6,p});tone(110,.28,{to:48,w:'sine',v:.65,p})},
 wind:(p,k)=>{const T={jab:.34,swing:.7,slam:.75,hug:.8,rattle:.6}[k]||.4;tone({jab:210,swing:130,slam:110,hug:165,rattle:300}[k]||200,T,{to:{jab:380,swing:300,slam:270,hug:330,rattle:340}[k]||300,w:'triangle',v:.13,p,in:T*.7});if(k==='rattle')for(let i=0;i<7;i++)noise(.03,{f:3400,at:i*.07,v:.1})},shine:p=>tone(1760,.2,{w:'sine',v:.17,p}),fake:p=>tone(330,.18,{to:240,w:'square',v:.035,p}),
 ready:()=>{tone(hz(12),.12,{v:.12});tone(hz(19),.2,{v:.12,at:.06})},flat:()=>{tone(210,.5,{to:36,w:'sine',v:.7});noise(.5,{f:600,to:100,v:.5});noise(.7,{f:2600,v:.07,at:.1})},count:n=>tone(hz(3+n),.12,{w:'square',v:.06}),rise:()=>tone(90,.7,{to:310,w:'triangle',v:.2,in:.2}),ding:()=>{for(const[f,v]of[[1245,.22],[2490,.1],[3322,.05]])tone(f,1.1,{w:'sine',v})},floor:()=>{tone(130,.8,{to:30,w:'sine',v:.7});noise(.5,{f:200,v:.6})},heave:()=>tone(160+Math.random()*60,.09,{to:250,v:.16}),up:()=>{[0,5,9,12].forEach((n,i)=>tone(hz(n),.18,{at:i*.06,v:.16}))},puffed:()=>noise(.7,{f:700,to:300,v:.2,in:.2}),
 crack:()=>{for(let i=0;i<5;i++)noise(.05,{f:1800+Math.random()*1800,at:i*.03,v:.3,q:2})},tock:p=>tone(620,.05,{w:'square',v:.07,p}),gust:()=>noise(2.2,{f:500,to:900,v:.14,in:.7,q:1.4}),pop:()=>{noise(.3,{f:1300,to:300,v:.5});tone(500,.3,{to:70,w:'sine',v:.4})},puff:()=>tone(120,1.4,{to:300,w:'sine',v:.14,in:.9}),yawn:()=>tone(300,.7,{to:160,w:'sine',v:.14,in:.2}),hot:()=>{[0,4,7,12].forEach((n,i)=>tone(hz(12+n),.3,{at:i*.05,v:.12}))},no:()=>tone(140,.09,{v:.1}),tap:()=>{tone(520,.05,{v:.1});noise(.02,{f:2400,v:.06})},
 hop:p=>tone(300,.09,{to:520,w:'sine',v:.1,p:p*.5}),tin:()=>{[520,1310,2090].forEach((f,i)=>tone(f,.7,{w:'square',v:.06/(i+1),at:.1}));noise(.2,{f:2600,v:.3,at:.1})},ice:()=>{for(let i=0;i<6;i++)tone(1800+i*330,.2,{w:'sine',v:.08,at:i*.04});noise(.4,{f:5200,v:.16})},timer:()=>{for(let i=0;i<8;i++)tone(i%2?900:1200,.04,{w:'square',v:.07,at:i*.14})},coals:()=>noise(1,{f:500,to:1400,v:.3,in:.2}),fold:n=>{for(let i=0;i<n;i++)tone(hz(i*2),.12,{at:i*.03,v:.12});tone(70,.45,{to:34,w:'sine',v:.6,at:.05});noise(.35,{f:900,to:200,v:.3,at:.05})},pound:()=>{tone(240,.5,{to:110,w:'sine',v:.35});noise(.3,{f:500,v:.2})},spoon:()=>{[0,4,7,11,14].forEach((n,i)=>tone(hz(n+8),.5,{at:i*.07,w:'sine',v:.14}))},
 win:()=>{[0,4,7,12,9,12,16,19].forEach((n,i)=>tone(hz(n+3),.34,{at:i*.1,v:.17}));noise(1.4,{f:3200,v:.05,in:.3})},lose:()=>{[7,6,5,4].forEach((n,i)=>tone(hz(n-5),i===3?.8:.26,{at:i*.24,v:.16,w:'sawtooth',to:i===3?hz(-3):undefined}))},gift:()=>{[0,7,12,16].forEach((n,i)=>tone(hz(n+8),.4,{at:i*.07,w:'sine',v:.15}))}};
/* a walking bass and a brush, a little quicker each round. The tune goes by the place */
const WALK=[[0,4,7,9,10,9,7,4],[5,9,12,14,15,14,12,9],[0,4,7,9,10,9,7,4],[7,11,14,11,5,9,7,2]],LICK=[[12,null,15,16,null,19,null,null],[24,22,null,19,null,17,19,null],[12,16,null,19,21,null,19,null],[null,null,22,null,21,19,16,null]],KEYS=[0,3,-4,2,-2,5,0];
function music(S){if(!live()||!S)return;const now=AC.currentTime;if(mNext<now-.5)mNext=now+.06;const key=KEYS[S.F.p]-12,minor=S.F.p===2||S.F.p===6?1:0,quick=S.ph==='fight'?S.round*.012+S.f.downs*.01:-.03,bt=.27-quick;while(mNext<now+.2){const at=mNext-now,i=mStep%8,bar=(mStep>>3)%4,o={at,out:MUS},sw=i%2?bt*.24:0,n=WALK[bar][i]-(minor&&[4,11,16].includes(WALK[bar][i])?1:0);if(i%2===0||S.ph==='fight')tone(hz(n+key-12),bt*1.25,{...o,at:at+sw,w:'triangle',v:i%2?.2:.5});noise(i%4===2?.13:.05,{...o,at:at+sw,f:i%4===2?2100:5200,v:i%4===2?.18:.09});
  const l=LICK[(bar+(mStep>>5))%4][i];if(l!=null&&(mStep>>5)%3&&S.ph==='fight')tone(hz(l+key+(minor&&(l%12===4)?-1:0)),bt*1.4,{...o,at:at+sw,w:S.F.p%2?'square':'triangle',v:S.F.p%2?.06:.15});if(i===3||i===6)for(const c of[4-minor,10,14])tone(hz(c+key+(bar===1?5:0)),.09,{...o,at:at+sw,v:.09});mNext+=bt;mStep++}}
/* ---------- state, and what is heard and seen when something happens */
const KEY='dough-started-it-1',$=i=>document.getElementById(i);let B=fresh(),cur=null,fin=null,page='',frozen=false,hidden=false,last=0,raf=0,acc=0,result=null,overT=0,combo=0,comboT=0,seed=(Date.now()^Math.random()*1e9)|0,ptr=null,hintT=0,again=null;
try{const s=localStorage.getItem(KEY);if(s)B=mend(JSON.parse(s))}catch(e){B=fresh()}
function save(){keep(B,cur);try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
const playing=()=>!hidden&&!frozen&&!page;
function start(i,extra,o={}){keep(B,cur);fin=null;shut();result=null;overT=0;frozen=false;seed=seed*31+7|0;layout();curMitt=B.mitt;cloth=B.cloth;if(o.p!=null)cur=batch(B,{seed,p:o.p,shift:o.shift});else cur=bout(B,{i,extra,seed,old:o.old,shift:o.shift});if(cur.shift){const n={};for(const k of B.run.top)n[k]=(n[k]||0)+1;cur.top=Object.entries(n)}again={i:cur.i,extra,o};props=[];A=newA();bits=[];pops=[];combo=0;ptr=null;HB.f=HB.p=HB.b=1;setCrowd(B,cur);mNext=0;M.fall=0}
const START=()=>{if(B.at>=FOES.length&&!B.end){B.at=FOES.length;theEnd();return}if(B.end){start(null,B.n+1);frozen=true;if(news())onward();return}start(B.at);if(!cur.first)frozen=true;if(B.due||news())onward()};
const redo=()=>start(again.i,again.extra,again.o),news=()=>learned(B).length>B.recn||B.got<TRACK.length&&total(B)>=TRACK[B.got][0]||B.at>=5&&!B.know.night||B.brk>0;
const at=(s,h=-90)=>[V.cx+A.x*V.z+s*36*V.z,V.by+h*V.z];
const WORDS={snap:['just in time','not today','missed me','too slow'],counter:['POF!','sit down','oh no you don\'t','WHOMP'],heavy:['pof','thud','whump','splat']};let wn=0,foldT=-1;const some=k=>WORDS[k][wn++%WORDS[k].length];
function heard(S){for(const e of S.ev){const s=e.side||0,[x,y]=at(s||0),z=V.z;switch(e.e){
 case'throw':SND.throw(s*.4);break;case'lean':SND.swish(e.d*.6);break;case'ready':SND.ready();break;case'puffed':SND.puffed();break;
 case'hit':{const big=e.big,h=e.flat;if(e.how==='burn'){puff(V.cx+(Math.random()-.5)*90*z,V.by-40*z,2,{v:60,r:5,c:'G',up:60});noise(.05,{f:3000,v:.05});break}if(e.how==='loaf')props.push({s:e.side,t:0});combo=comboT>0?combo+1:1;comboT=1.1;A.kv+=-s*(h?big?900:560:240);A.sv+=h?big?13:9:4.2;A.dentS=s||1;A.dentT=1;A.dentY=LOOK[S.F.id].face+12;A.hitT=h?.34:.16;const c=at(s,LOOK[S.F.id].face+14);
  if(h){SND.heavy(s*.4);stopT=big?.13:.065;shake=Math.max(shake,big?1.3:.6);puff(c[0],c[1],big?30:13,{v:big?330:200,r:big?9:6});puff(c[0],c[1],big?12:4,{k:'star',v:300,r:5,c:'G',l:.5});if(e.how!=='counter'&&e.how!=='crush'&&!(e.how==='open'&&foldT===time&&!big))pop(big?RECIPE[S.rec].n:e.how==='thorn'?'garlic':e.how==='boom'?'BOOM':some('heavy'),big?V.cx:V.cx+s*70*z,c[1]-54*z,big,big?'R':'W')}
  else{SND.light(s*.4,Math.min(combo,12));puff(c[0],c[1],4,{v:120,r:4});stopT=Math.max(stopT,.018)}if(e.how==='open')cheer=Math.min(1,cheer+.08);break}
 case'counter':SND.counter(s*.5);{const q=s<0?A.l:A.r,X=V.cx+(A.x+q.x)*z,Y=V.by+q.y*z;puff(X,Y,14,{k:'star',v:300,r:6,c:'R'});pop(some('counter'),V.cx+s*50*z,Y-50*z,1,'R')}stopT=.1;cheer=Math.min(1,cheer+.5);shake=Math.max(shake,.7);break;
 case'big':SND.big();cheer=1;break;case'cast':SND[e.k]&&SND[e.k]();if(e.k==='spoon'){pop('+40',V.cx,V.F-150*z,1,'G');puff(V.cx,V.F-60*z,26,{k:'star',v:260,r:5,c:'G',up:160,w:160*z})}else if(e.k==='timer'||e.k==='pound')puff(V.cx,V.F-60*z,14,{v:180,r:6,c:e.k==='pound'?'G':'W',w:140*z});else if(e.k==='ice')puff(V.cx,V.by-100*z,24,{k:'bit',v:260,r:7,c:'W'});break;
 case'knead':pops=pops.filter(p=>!p.n);pops.push({txt:String(e.n),x:V.cx+s*104*z,y:V.by-(150+Math.min(e.n,8)*5)*z,t:0,big:1,n:1,s:22+Math.min(e.n,10)*3,c:e.n>=4?'G':'W'});break;case'kneaded':{const q=e.n>=6;foldT=time;SND.counter(0);if(q){SND.fold(Math.min(e.n,10));A.sv+=22;shake=Math.max(shake,1.1);stopT=.13}pop(q?'folded ×'+e.n:'kneaded '+e.n,V.cx,V.by-205*z,1,q?'R':'G');cheer=q?1:Math.min(1,cheer+.5);puff(x,y,q?34:14,{k:'star',v:q?460:320,r:q?8:6,c:'G'});break}case'sour':SND.fake(0);SND.puff();pop('losing patience',V.cx,V.by-215*z,0,'R');for(const k of[-1,1])puff(V.cx+k*40*z,V.by-150*z,9,{v:140,r:7,c:'W',up:120});shake=Math.max(shake,.4);break;case'five':SND.crack();puff(x,y,9,{k:'bit',v:240,c:'D',r:4});break;
 case'hop':SND.hop(s);if(e.k==='gold')SND.shine(s*.6);break;case'left':SND.swish(s*.5);break;case'burnt':SND.ouch(s*.4);flashT=.2;shake=.7;puff(V.cx+s*bunX(),V.by-70*z,20,{v:220,r:9,c:'D'});pop('burnt',V.cx+s*bunX(),V.by-130*z,1,'R');break;
 case'bop':{const X=V.cx+(e.k==='big'?0:s*bunX()),n=Math.min(e.n,14);if(e.k==='bun')SND.light(s*.5,n);else{SND.heavy(s*.3);SND.counter(s*.4)}puff(X,V.by-60*z,e.k==='bun'?8:22,{v:210,r:6});if(e.k!=='bun'){puff(X,V.by-80*z,12,{k:'star',v:300,r:6,c:'G'});pop(e.k==='big'?'+4':'+3',X,V.by-140*z,1,'G');shake=.4}cheer=Math.min(1,cheer+.07);stopT=.02;break}
case'hot':SND.hot();break;case'shut':SND.shut(s*.4);A.kv+=-s*80;puff(...at(s,LOOK[S.F.id].face+18),2,{v:80,r:3});break;
 case'crack':SND.crack();puff(x,y,10,{k:'bit',v:230,c:'C',up:60});break;case'tock':SND.tock(s*.4);puff(x,y,2,{k:'bit',v:120,c:'C',r:3});break;
 case'burst':SND.pop();puff(V.cx,V.by-110*z,34,{v:330,r:9});pop('pffffff',V.cx,V.by-210*z,1);break;case'puff':SND.puff();break;case'yawn':S.f.yawn=true;SND.yawn();break;case'sham':SND.yawn();break;case'trap':SND.fake(s);break;
 case'wind':S.f.yawn=false;if(S.f.trick==='show')S.f.planDone=S.f.planDone==null?0:S.f.planDone+1;SND.wind(s*.7,e.k);break;case'feint':SND.wind(s*.7,'jab');SND.fake(s);break;case'shine':SND.shine(e.k==='hug'||e.k==='slam'?0:s*.8);break;
 case'show':S.f.planAll=S.f.plan;S.f.planDone=null;SND.gift();break;
 case'strike':{const r=e.res,bx=V.cx+(e.side||0)*20*z,byy=V.F-74*z;S.f.yawn=false;
  if(r==='snap'){SND.snap();pop(some('snap'),V.cx-(S.p.lean||0)*-60*z,V.by-190*z,1);cheer=Math.min(1,cheer+.45);puff(bx,byy,8,{v:220,r:5})}else if(r==='miss'){SND.swish(-e.side*.7);cheer=Math.min(1,cheer+.1)}
  else if(r==='block'){SND.block(e.side*.4);shake=Math.max(shake,e.k==='jab'||e.k==='rattle'?.22:.55);puff(bx,byy,6,{v:160,r:5});M.l.y+=16;M.r.y+=16}else if(r==='broken'){SND.broken();shake=1;pop('guard broken',V.cx,V.F-150*z,1,'R');puff(bx,byy,16,{v:260,r:6})}else if(r==='bounce'){SND.counter(0);pop('clang',V.cx,V.F-160*z,1);shake=.6;puff(bx,byy,10,{k:'star',c:'W',v:260})}else if(r==='slip'){SND.swish(0);pop('slips off',V.cx,V.F-150*z,0)}
  else{SND.ouch(e.side*.4);flashT=.22;shake=Math.max(shake,e.k==='jab'||e.k==='rattle'?.55:1.15);combo=0;puff(V.cx+e.side*70*z,byy,10,{v:240,r:7});stopT=.05;if(navigator.vibrate&&!B.mute)try{navigator.vibrate(e.k==='jab'?18:40)}catch(q){}}break}
 case'raisin':if(e.res==='hit'){SND.ouch(0);flashT=.14;shake=Math.max(shake,.4)}else if(e.res==='miss')SND.swish(0);else SND.block(0);break;case'toss':SND.fake(s*.8);SND.wind(s*.8,'jab');break;case'gust':SND.gust();break;
 case'flat':SND.flat();shake=1.4;cheer=1;stopT=.14;puff(V.cx,V.by-10*z,46,{v:420,r:9,w:180*z,up:60,l:.9});if(e.n<3)pop('FLAT',V.cx,V.by-150*z,1,'R');break;
 case'count':SND.count(e.n);break;case'rise':SND.rise();puff(V.cx,V.by,12,{v:120,w:140*z});break;case'floor':SND.floor();shake=1.6;stopT=.12;break;case'heave':SND.heave();break;case'up':SND.up();break;case'air':SND.throw(s*.4);break;
 case'mask':S.f.mask=e.k;puff(V.cx,V.by-60*z,8,{v:120,r:5,c:'S'});break;case'bell':case'ring':SND.ding();break;
 case'over':overT=0;drop(S);if(e.won){SND.win();cheer=1}else SND.lose();result=settle(B,S);if(result.end)B.at=FOES.length;save();break}}
 S.ev.length=0}

/* ---- cards */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},put=(p,...a)=>{for(const x of a)if(x)p.append(x);return p};
const btn=(txt,f,c='',lab)=>{const b=el('button',c,txt);b.type='button';if(lab)b.setAttribute('aria-label',lab);b.addEventListener('click',()=>{wake();SND.tap();f()});return b};
function shut(){page='';$('snd').style.visibility='';$('page').hidden=true;$('page').textContent=''}
const short=()=>H-IT-Math.max(IB+LOW+4,24)<560;
function open(name,build){page=name;ptr=null;if(cur)drop(cur);usePaper(PLACE[cur?cur.F.p:6].id);const p=$('page');p.textContent='';p.hidden=false;p.className=PLACE[cur?cur.F.p:6].id;for(const k of['paper','S','M'])p.style.setProperty('--'+k,P[k]);const c=el('section','card '+name+(short()?' short':''));build(c);p.append(c);fit();const m=c.querySelector('button.main')||c.querySelector('button');if(m&&keys)m.focus({preventScroll:true})}
function fit(){const p=$('page'),c=p.firstChild;if(!c)return;$('snd').style.visibility=short()?'hidden':'';const low=cur&&!fin&&(page==='end'||page==='lost');p.style.top=IT+(short()?6:58)+'px';p.style.bottom=Math.max(IB+LOW+4,18)+'px';p.style.alignItems='center';c.style.transform='';const r=p.clientHeight,h=c.offsetHeight,big=W>=1000?Math.min(1.35,r/620):1,z=Math.min(big,r/h);if(abs(z-1)>.005)c.style.transform='scale('+z.toFixed(3)+')'}
const pic=(f,w,h,cls)=>{const c=el('canvas',cls);c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';c.setAttribute('aria-hidden','true');const G0=g;g=c.getContext('2d');g.scale(2,2);f(w,h);g=G0;return c};
const picOf=(id,h,baked,dark)=>pic(()=>g.drawImage(sprite(id,h,baked,dark),0,0,h,h),h,h),picMitt=(k,h)=>pic(()=>{g.translate(h*.47,h*.54);const z=h/(k==='pins'?250:k==='whisks'?260:k==='long'?300:200);g.translate(0,k==='whisks'?h*.16:k==='long'?-h*.14:0);g.scale(z,z);mitt(1,k)},h,h),picHabit=(k,h)=>pic(()=>{g.translate(h/2,h/2);g.scale(h/42,h/42);ICON[k]()},h,h),picGift=(k,h)=>MITTS[k]?picMitt(k,h):picHabit(k,h),info=k=>MITTS[k]||HABITS[k],picI=(k,h)=>pic(()=>{g.translate(h/2,h/2);g.scale(h/42,h/42);ICON[k]()},h,h);
/* bread, going brown */
function bake(id,h){const d=el('div','bake'),a=picOf(id,h,0),b=picOf(id,h,1);b.className='done';return put(d,a,b)}
const MARK=['beaten','never on the floor','five last-instant answers'];
const marks=(st,fr,all)=>{const r=el('div','marks');[1,2,4].forEach((b,i)=>{const on=st&b;put(r,put(el('div','mark'+(on?' on':'')+(fr&b?' new':'')),pic(()=>{g.translate(17,19);g.scale(.62,.62);if(on){ink(()=>{g.moveTo(-24,10);g.quadraticCurveTo(-24,-16,0,-16);g.quadraticCurveTo(24,-16,24,10);g.quadraticCurveTo(24,16,16,16);g.lineTo(-16,16);g.quadraticCurveTo(-24,16,-24,10)},P.G,4);stroke(()=>{for(const x of[-9,3,15]){g.moveTo(x-5,3);g.lineTo(x,-8)}},3.4)}else stroke(()=>{g.setLineDash([5,6]);g.moveTo(-24,10);g.quadraticCurveTo(-24,-16,0,-16);g.quadraticCurveTo(24,-16,24,10);g.quadraticCurveTo(24,16,16,16);g.lineTo(-16,16);g.quadraticCurveTo(-24,16,-24,10)},3)},34,34),all?el('span','',MARK[i]):null))});return r};
/* while a bout stands still, the drawer and the shelf are one tap away */
const night=()=>cur&&(cur.shift||cur.batch&&cur.batch.shift),waits=()=>{const n=$('wait'),on=frozen&&!page&&!fin&&!hidden&&cur&&B.at>0;if(on)$('shiftB').textContent=night()?'Day shift':'Night shift';if(n.hidden===!on)return;n.hidden=!on;if(on){n.style.top=IT+58+'px';n.className=PLACE[cur.F.p].id+(B.at>=4?' three':'');$('shiftB').hidden=B.at<4}},rest=()=>{shut();if(cur.ph==='enter'||cur.batch)redo();else{cur.m=mods(B,cur.shift?B.run:null);if(!cur.lend)cur.rec=B.rec;curMitt=B.mitt;cloth=B.cloth}frozen=true};
$('wait').append(btn('Drawer',()=>drawer(rest)),btn('Shelf',()=>shelfPage(rest)));{const b=btn('Night shift',()=>{if(night()){start(null,B.end?B.n+1:undefined);frozen=true}else nightPage(rest)});b.id='shiftB';$('wait').append(b)}
function nav(back,night=true){const n=night&&B.at>=4;return put(el('nav',n?'three':''),btn('Drawer',()=>drawer(back)),btn('Shelf',()=>shelfPage(back)),n&&btn('Night shift',()=>nightPage(back)))}
/* what comes after a card: first what was won, then the break, then whoever is next */
const onward=()=>{if(B.due)return gift();if(learned(B).length>B.recn)return recipe();if(B.at>=5&&!B.know.night)return nightPage(null);const l=grant(B);if(l.length){save();return prize(l)}if(B.brk)return breakCard();if(B.end)start(null,B.n+1);else start(Math.min(B.at,FOES.length-1))};
/* how far it is to the next thing the small loaves are good for */
function track(before){const t=total(B),i=TRACK.findIndex(q=>t<q[0]||q[0]>before&&t>=q[0]),q=TRACK[i<0?TRACK.length-1:i],lo=i>0?TRACK[i-1][0]:0,d=el('div','track'),k=n=>clamp((n-lo)/(q[0]-lo),.02,1)*100+'%',bar=el('div','line'),f=el('i');f.style.width=k(before);put(bar,f);setTimeout(()=>{f.style.width=k(t)},450);return put(d,picI(q[1],34),put(el('div'),bar,el('span','',i<0?t+' small loaves. Nothing left to win with them.':Math.min(t,q[0])+' of '+q[0]+' small loaves: '+PRIZE[q[1]].n.toLowerCase())))}
function ended(){const S=cur,r=result,F=S.F;if(r.end){theEnd();return}if(r.batch)return bunCard(r);if(S.shift)return!r.won?nightOver(r):r.dawn?dawnCard(r):nextTopping();
 if(!r.won){open('lost',c=>{put(c,picOf(F.id,short()?66:96),el('h2','',S.how==='points'?F.n+', on points':S.how==='count'?'You stayed down':'Knocked flat'),el('p','tell',F.id==='mother'?'She borrows from everybody. Look at the label on the jar.':F.tell),!S.old&&S.extra==null&&el('p','sub','They will be a little gentler now.'),btn('Again',redo,'main'),S.old&&btn('Somebody else',onward),nav(ended))});return}
 const pend=TRACK.slice(B.got).filter(q=>total(B)>=q[0]),won=pend.length===1&&CLOTH.includes(pend[0][1])&&S.extra==null?grant(B)[0]:r.won2||null,on=r.on||won&&B.cloth==='plain';r.won2=won;r.on=on;if(on)B.cloth=cloth=won;if(won)save();
 open('end',c=>{put(c,bake(F.id,short()?76:S.extra!=null?118:104),el('h2','',(S.old?'Day-old ':'')+F.n+(S.how==='points'?', on points':(F.id==='halves'?' are':' is')+(S.old?' toast':' in the oven'))),el('p','sub',S.extra!=null?B.n+(B.n===1?' night':' nights')+' since the shop opened.':S.old?(r.fresh&8?'A golden loaf for the shelf.':'The golden loaf was yours already.'):F.say),S.old?pic(()=>{g.translate(40,34);g.scale(1.7,1.7);loafIcon('#ffc93c');ink(()=>star4(15,-11,8,.3),P.W,2,P.D,0)},80,64):marks(r.marks,r.fresh,S.extra==null),S.extra==null&&(won?put(el('div','track'),picI(won,34),put(el('div'),el('b','',PRIZE[won].n),el('span','','For '+total(B)+' small loaves. '+(on?'Your mitts are wearing it.':'It is in the drawer.')))):track(r.before)),btn(r.gift?'What\'s this?':S.extra!=null?'Another night':'Next',onward,'main'),nav(ended))})}
/* ---- what was won */
const grid=(l,f,h)=>{const d=el('div','won');for(const k of l)put(d,picI(k,h));return d};
function recipe(){const L=learned(B),n=L.slice(B.recn),k=n[n.length-1];B.recn=L.length;save();open('gift',c=>{if(n.length>1)put(c,el('h2','','Special blows'),grid(n,0,short()?40:54),el('p','','When the flame by your strength is full, the next heavy blow turns into one of these. Choose which in the drawer.'),btn('To the drawer',()=>drawer(onward,2),'main'),btn('Later',onward));
 else put(c,el('p','sub',k==='tin'&&B.know.hot?'The one you borrowed. It is yours now':'A new special blow'),picI(k,short()?70:100),el('h2','',RECIPE[k].n),el('p','',RECIPE[k].say),el('p','sub','Fill the flame, then let a heavy one go.'),btn('Use this one',()=>{B.rec=k;save();onward()},'main'),btn('Keep “'+RECIPE[B.rec].n+'”',onward))})}
function prize(l){const one=l.length===1,k=l[0],cl=l.filter(x=>CLOTH.includes(x)).pop();open('gift',c=>{put(c,el('p','sub',total(B)+' small loaves'),one?picI(k,short()?70:100):grid(l,0,short()?40:54),el('h2','',one?PRIZE[k].n:'From the baker, with thanks'),el('p','',one?PRIZE[k].say:l.map((x,i)=>i?PRIZE[x].n.toLowerCase():PRIZE[x].n).join(', ')+'.'),cl?btn('Put it on',()=>{B.cloth=cloth=cl;save();onward()},'main'):btn(l.some(x=>x.startsWith('pocket'))?'To the drawer':'Lovely',()=>l.some(x=>x.startsWith('pocket'))?drawer(onward,1):onward(),'main'),cl&&btn('Later',onward));SND.gift()})}
const RULE={gust:'The wind throws flour in everybody\'s face.',dark:'The lamp swings. Half of it happens in the dark.',crust:'Only a heavy blow cracks a crust.',cold:'Breath comes back slowly, and leaning takes longer.',toss:'Somebody behind the counter throws raisins.',all:'And everything you have met so far.'};
function breakCard(){const p=clamp(B.brk,1,6),L=PLACE[p];open('gift',c=>put(c,el('p','sub',L.hour[0].toUpperCase()+L.hour.slice(1)),el('h2','',L.n),el('p','',L.say),L.rule&&el('p','sub',RULE[L.rule]),picOf(BUN[p-1],short()?56:84,0),el('p','','The small buns are up as well. Put them in the oven first? Leave the burnt ones.'),btn('Buns!',()=>start(0,null,{p:p-1}),'main'),btn('Straight on',()=>{B.brk=0;save();onward()})))}
function bunCard(r){const p=cur.batch.p,sh=cur.batch.shift;open('end',c=>{const d=el('div','marks');for(let i=0;i<3;i++)put(d,put(el('div','mark'+(i<r.stars?' on new':'')),pic(()=>{g.translate(26,28);if(i<r.stars)loafIcon();else{g.globalAlpha=.3;loafIcon(P.W)}},52,48)));put(c,el('h2','',r.stars===3?'A full tray':r.stars===2?'A good tray of buns':r.stars?'Some buns':'They got away'),d,el('p','',r.score+' of '+r.max+(cur.batch.burnt?', with '+cur.batch.burnt+' burnt':'')),sh?el('p','tell','+'+r.heal+' strength'):track(r.before),r.warm&&el('p','','Warm hands: the next bout begins with the flame full.'),btn(sh?'A topping, please':'Next',()=>sh?nextTopping():onward(),'main'),!sh&&btn('Once more',()=>start(0,null,{p})));if(sh)longest(c,B.run)})}
function bunPage(back){open('breaks',c=>{put(c,el('h2','','The breaks'));const d=el('div','grid g3');for(let p=0;p<6;p++){const on=B.at>=24||FOES[B.at].p>p,b=btn('',()=>start(0,null,{p}),'tile');b.disabled=!on;put(b,picOf(BUN[p],48,0,!on),el('span','',on?PLACE[p+1].n.replace(/^(In front of the|The) /,'').replace(/^./,c=>c.toUpperCase()):'?'),el('span','dots',on?'●'.repeat(B.bun[p])+'○'.repeat(3-B.bun[p]):' '));d.append(b)}put(c,d,btn('Back',back,'main'))})}
/* ---- the night shift */
function nightPage(back){const first=!B.know.night,R=B.run,go=()=>{if(!B.run)shiftOn(B,seed=(seed*31+7)|0||1);save();nightGo()};B.know.night=1;save();open('gift',c=>put(c,pic(()=>{g.translate(50,50);g.scale(2.2,2.2);ICON.moon()},100,100),el('h2','','Night shift'),el('p','',first?'While you are at it: the small breads are up, too. One quick bout after another.':'One quick bout after another.'),el('p','','Your strength has to last, but every bread leaves you a topping, and they pile up. Every fifth one wears a nightcap and is big. The sun comes up after twenty.'),el('p','sub',B.far?'Longest night: '+B.far+(B.far===1?' bread':' breads')+(B.far<30?'. Three small loaves at '+(Math.floor(B.far/5)+1)*5+'.':'.'):'Three small loaves for every five breads.'),btn(R?'Go on with bread '+(R.n+1):'Start',go,'main'),R&&R.n>0&&btn('Start over',()=>{B.run=null;go()}),btn(first?'Later':'Back',()=>first&&!back?onward():back())))}
const nightGo=()=>{const R=B.run;if(R.buns)return start(0,null,{p:Math.min(5,Math.floor(R.n/5)-1),shift:true});if(R.pick)return nextTopping();start(null,null,{shift:true})};
function dawnCard(r){const one=r.dawn===1;open('end',c=>{put(c,pic(()=>{g.translate(60,60);g.scale(2.7,2.7);ICON.sun()},120,120),el('h2','','Sunrise'),el('p','tell','Twenty breads in one night. Outside, somebody is already in the queue.'),one&&put(el('div','track'),picI('cloth-dawn',40),el('p','','A sunrise cloth for your mitts is in the drawer.')),el('p','','From here it is overtime: they hit harder each time, and your strength no longer comes back by itself.'),btn('Overtime',nextTopping,'main'),btn('Enough for tonight',onward));SND.gift()})}
function nextTopping(){const R=B.run;if(!R)return onward();if(R.buns)return start(0,null,{p:Math.min(5,Math.floor(R.n/5)-1),shift:true});if(!R.pick)return start(null,null,{shift:true});const max=100+mods(B,R).hp;
 open('top',c=>{const d=el('div','line red'),f=el('i');f.style.width=clamp(R.hp/max,0,1)*100+'%';put(d,f);put(c,el('h2','',R.n?R.n+(R.n===1?' bread':' breads')+' in the oven':'From the pantry'),put(el('div','track'),picI('apron',30),put(el('div'),d,el('span','',Math.round(R.hp)+' of '+max+' strength'))));longest(c,R);const box=el('div','tops');for(const k of R.pick){const T=TOPPING[k],n=R.top.filter(x=>x===k).length,q=n?null:pairs([...R.top,k]).find(q=>q.of.includes(k));put(box,put(btn('',()=>{shiftTake(B,k);save();SND.gift();start(null,null,{shift:true});if(q)pop(q.n,V.cx,V.by-235*V.z,1,'G')},'tile'+(T.r?' rare':''),T.n+'. '+T.say+(q?' '+q.n+': '+q.say+'.':'')),picI(k,46),put(el('div'),el('b','',T.n+(n?' ×'+(n+1):'')),el('span','',T.say),q&&el('span','pair',q.n+': '+q.say+'.'))))}put(c,box);if(R.top.length)put(c,row(R.top))})}
const longest=(c,R)=>{if(R&&R.more){put(c,el('p','tell','Your longest night: '+R.more+' small loaves'));R.more=0}},row=l=>{const n={};for(const k of l)n[k]=(n[k]||0)+1;const d=el('div','has');for(const k in n)put(d,put(el('span'),picI(k,24),n[k]>1?el('b','','×'+n[k]):null));return d};
function nightOver(r){open('lost',c=>put(c,picOf(cur.F.id,short()?66:92),el('h2','',r.n+(r.n===1?' bread':' breads')+(r.best?', your longest night':'')),el('p','',r.best?'They will talk about this on the shelf.':'Your longest night is '+B.far+'.'),r.top.length?row(r.top):null,btn('Another night shift',()=>{shiftOn(B,seed=(seed*31+7)|0||1);save();nightGo()},'main'),btn('Enough for tonight',onward),nav(ended,false)))}
function gift(){open('gift',c=>{put(c,el('h2','','Take one'),el('p','sub',B.due.length>1?'The other one stays in the cupboard.':'The last thing in the cupboard.'));const box=el('div','two');for(const k of B.due)put(box,put(btn('',()=>{take(B,k);save();SND.gift();onward()},'tile',info(k).n+'. '+info(k).say),picGift(k,short()?64:92),el('b','',info(k).n),el('span','',info(k).say)));c.append(box)})}
function pages(c,items,per,draw,start,key){const n=Math.max(1,Math.ceil(items.length/per));let p=clamp(start||0,0,n-1);const box=el('div','grid '+key),row=el('div','bar'),lab=el('span'),L=btn('‹',()=>go(-1),'arrow','Page before'),R=btn('›',()=>go(1),'arrow','Next page');put(row,L,lab,R);const go=d=>{p=clamp(p+d,0,n-1);show()},show=()=>{box.textContent='';for(let i=0;i<per;i++){const q=items[p*per+i];box.append(q!=null?draw(q):el('div','gap'))}lab.textContent=(p+1)+' / '+n;L.disabled=p===0;R.disabled=p===n-1};
 let x0=null,y0=0;box.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});box.addEventListener('pointerup',e=>{if(x0!=null&&abs(e.clientX-x0)>46&&abs(e.clientX-x0)>abs(e.clientY-y0)*1.4){go(e.clientX<x0?1:-1);slid=performance.now()}x0=null});box.addEventListener('pointercancel',()=>x0=null);put(c,box);if(n>1)c.append(row);show();return{show}}
let slid=-999;
const CLOTHS={plain:{n:'Plain cloth',say:'What they came in.'}};for(const k of CLOTH)if(PRIZE[k])CLOTHS[k]=PRIZE[k];
function drawer(back,tab=0,sel){open('drawer',c=>{const T=[MITTS,HABITS,RECIPE,CLOTHS][tab],ids=Object.keys(T),L=learned(B),own=k=>tab===3?k==='plain'||has(B,k):tab===2?L.includes(k):B.own.includes(k),used=k=>[B.mitt===k,B.on.includes(k),B.rec===k,B.cloth===k][tab],img=(k,h)=>tab===0?picMitt(k,h):tab===1?picHabit(k,h):picI(tab===3?'cloth-'+k:k,h);let cs=sel||(tab===1?ids.find(own)||ids[0]:[B.mitt,,B.rec,B.cloth][tab]);
 const tabs=el('div','tabs four');['Mitts','Habits','Specials','Cloth'].forEach((n,i)=>put(tabs,btn(n,()=>drawer(back,i),i===tab?'on':'')));put(c,tabs);const box=el('div','info');
 const not=k=>tab===2?'Comes when '+RECIPE[k].at+' are in the oven.':k==='dawn'?'For a whole night shift, until sunrise.':tab===3?'For '+TRACK.find(t=>t[1]===k)[0]+' small loaves. You have '+total(B)+'.':'One of them comes out each time somebody new is beaten.';
 const tell=()=>{box.textContent='';const h=own(cs);put(box,put(el('div'),el('b','',h||tab>1?T[cs].n:'Still in the cupboard'),el('p','',h?T[cs].say:not(cs))));if(h)box.append(btn(used(cs)?(tab===1?'Leave off':'On'):(tab===1?'Take on':tab===2?'Use':'Wear'),()=>{if(tab===1){if(used(cs))B.on=B.on.filter(k=>k!==cs);else{B.on.push(cs);if(B.on.length>slots(B))B.on.shift()}}else if(tab===2)B.rec=cs;else if(tab===3)B.cloth=cloth=cs;else B.mitt=cs;save();drawer(back,tab,cs)},used(cs)?'':'go'))};
 const per=short()?4:tab===1||tab===3?6:8;let G=pages(c,ids,per,k=>{const h=own(k),b=btn('',()=>{if(performance.now()-slid<80)return;cs=k;tell();G.show()},'tile'+(k===cs?' sel':'')+(used(k)?' used':''),h?T[k].n:'Not found yet');put(b,h?img(k,48):pic(()=>{g.globalAlpha=.3;g.drawImage(img(k,48),0,0,48,48)},48,48),el('span','',h?T[k].n:'?'));return b},Math.floor(ids.indexOf(cs)/per),short()?'g4':tab===1||tab===3?'g3':'g4');c.append(box);tell();if(tab===1)put(c,el('p','sub',B.on.length+' of '+slots(B)+' taken on'));if(tab===2)put(c,el('p','sub','When the flame is full, the next heavy blow is this.'));c.append(btn('Back',back,'main'))})}
function shelfPage(back,sel){open('shelf',c=>{let cs=sel==null?clamp(B.at-1,0,23):sel;const ids=FOES.map((f,i)=>i),box=el('div','info');put(c,el('h2','',Math.min(B.at,24)+' of 24 baked'),el('p','sub',total(B)+' of 132 small loaves'));const done=i=>i<B.at&&(B.at>=24||FOES[B.at].p>FOES[i].p);
 const tell=()=>{box.textContent='';const F=FOES[cs],met=cs<=B.at;put(box,put(el('div'),el('b','',met?F.n:'Somebody is rising'),el('p','',cs<B.at?F.tell:met?F.say:'Not up yet.')));if(cs<B.at)box.append(put(el('div','twob'),btn('Again',()=>start(cs),'go'),done(cs)&&btn('Day-old',()=>start(cs,null,{old:true}),B.st[cs]&8?'':'gold')))};
 const per=short()?4:8;const G=pages(c,ids,per,i=>{const F=FOES[i],met=i<=B.at,b=btn('',()=>{if(performance.now()-slid<80)return;cs=i;tell();G.show()},'tile'+(i===cs?' sel':''),met?F.n:'Not met yet');const s=B.st[i]||0;put(b,picOf(F.id,50,i<B.at,!met),el('span','dots',i<B.at?[1,2,4].map(q=>s&q?'●':'○').join('')+(s&8?'★':done(i)?'☆':''):' '));return b},Math.floor(cs/per),'g4');c.append(box);tell();if(done(0))put(c,el('p','sub','Day-old ones are harder, and worth a golden loaf.'),put(el('nav'),btn('The breaks',()=>bunPage(()=>shelfPage(back))),btn('Back',back,'main')));else c.append(btn('Back',back,'main'))})}

/* ---- ten to six */
function theEnd(){layout();if(!cur||cur.i!==23)cur=bout(B,{i:23,seed:3});A=newA();cur.ph='rest';cur.f.st='idle';cur.f.mask=23;cur.ev=[];shut();fin={t:0,ph:0,fed:0,grow:0};setCrowd(B,cur);bits=[];pops=[];ptr=null;frozen=false;M.fall=0;overT=0;result=null;
 open('fin',c=>put(c,picOf('mother',short()?70:104),el('h2','','She isn\'t angry'),el('p','','A hundred and forty years on a shelf, and tonight nobody fed her. You would have got out of the jar, too.'),btn('Feed her',()=>{shut();fin.ph=1;fin.t=0},'main')))}
function feed1(){const f=fin;if(f.ph!==1||f.t<.25)return;f.t=0;f.fed++;SND.gift();A.sv+=9;puff(V.cx,V.by-200*V.z,26,{v:200,r:7,c:f.fed===2?'S':'W'});pop(['flour','water','a good stir','a bit more flour'][f.fed-1],V.cx,V.by-250*V.z,1);if(f.fed>=4){f.ph=2;f.t=0;SND.win();cheer=1;B.end=1;save()}}
function drawFin(dt){const f=fin,{cx,by,z}=V;f.t+=dt;f.grow+=(f.fed*.035-f.grow)*Math.min(1,dt*5);time+=dt;g=X0;g.setTransform(PR,0,0,PR,0,0);print(6);g.drawImage(BG,0,0,W,H);
 if(f.ph>=2){const k=ease(f.t/2.5),G=g.createRadialGradient(cx,by,20,cx,by,Math.max(W,H)*.8);G.addColorStop(0,'rgba(255,240,190,'+.85*k+')');G.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=G;g.fillRect(0,0,W,H)}
 if(f.ph>=2)cheer=Math.max(cheer,.6);shelf(dt);spring(A,'sqz','sv',0,dt,330,11);A.blinkT=(A.blinkT||2)-dt;if(A.blinkT<-.1)A.blinkT=2;const s=1+f.grow,q=1+sin(time*2.4)*.015;fill(()=>g.ellipse(cx,by+3*z,110*z*s,12*z,0,0,TAU),'rgba(56,33,26,.28)');g.save();g.translate(cx,by-(f.ph>=2?abs(sin(time*5))*12*z:0));g.scale(z*s,z*s);const C=shades('mother');for(const e of[-1,1]){const up=f.ph>=2;arm(e*84,-116,e*(up?118:108),up?-190-abs(sin(time*6+e))*14:-34,22,{C,s:e})}body('mother',{mood:f.ph>=2?'happy':'calm',t:time,blink:A.blinkT<0,bend:(x,y)=>[x*(1+A.sqz*.4),y*(q-A.sqz*.5)]});g.restore();drawBits(dt);if(page){g.fillStyle='rgba(42,24,18,.26)';g.fillRect(0,0,W,H)}
 if(f.ph===1&&f.t>.8){const k=(time*1.6)%1;hand(cx,by+8*z+(k<.3?0:12),k<.3)}
 if(f.ph===2&&f.t>3.4&&!page)open('fin',c=>put(c,picOf('mother',short()?64:96,1),el('h2','','Six o\'clock. The shop is open.'),el('p','','Twenty-four breads, '+total(B)+' small loaves, and one apprentice with very tired mitts. The baker comes down, looks at the shelf, and asks if it was a quiet night.'),btn('Tomorrow\'s dough',onward,'main'),nav(()=>{fin.t=9;shut()})))}

/* ---- touch. Down: mitts up at once. Quick: a punch on that side. Held: guard, and a heavy blow gathers. Sideways: lean. Up and down is never ours */
let keys=false;const field=$('bag'),sideOf=x=>x<V.cx?-1:1;
function down(e){if(e.button>0||ptr)return;wake();keys=false;if(page)return;if(fin){ptr={id:e.pointerId,fin:1,x:e.clientX,y:e.clientY};return}if(!cur)return;if(frozen){frozen=false;last=performance.now();ptr={id:e.pointerId,woke:true,x:e.clientX,y:e.clientY};return}ptr={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,t:performance.now(),side:sideOf(e.clientX),swiped:false};try{field.setPointerCapture(e.pointerId)}catch(q){}hold(cur)}
function move(e){const p=ptr;if(!p||p.id!==e.pointerId||p.dead||p.fin)return;if(p.woke){if(abs(e.clientY-p.y)>8&&abs(e.clientY-p.y)>abs(e.clientX-p.x)){frozen=true;p.woke=false;p.dead=true}return}const dx=e.clientX-p.x0,ax=abs(e.clientX-p.x),ay=abs(e.clientY-p.y);if(!p.swiped&&performance.now()-p.t<250&&ay>8&&ay>ax){p.dead=true;drop(cur);return}
 if(abs(dx)>20&&abs(dx)>abs(e.clientY-p.y)*.7){const d=dx<0?-1:1;if(cur.p.need)return;lean(cur,d);p.swiped=true;drop(cur);p.x0=e.clientX;p.last=d}else if(p.swiped){if(p.last>0)p.x0=Math.max(p.x0,e.clientX);else p.x0=Math.min(p.x0,e.clientX)}}
function up(e){const p=ptr;if(!p||p.id!==e.pointerId)return;ptr=null;if(p.fin){if(fin&&!page&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<24)feed1();return}if(p.dead||p.woke||!cur)return;if(p.swiped){drop(cur);return}letGo(cur,p.side)}
function gone(e){const p=ptr;if(!p||p.id!==e.pointerId)return;ptr=null;if(cur){const long=!p.fin&&!p.dead&&!p.swiped&&performance.now()-p.t>250&&cur.ph==='fight';drop(cur);if(long||p.woke)frozen=true}}
field.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',gone);field.addEventListener('contextmenu',e=>e.preventDefault());
let kd='';window.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='m'){setMute(!B.mute);return}if(page){keys=true;return}const L=['arrowleft','a'].includes(k),R=['arrowright','d'].includes(k),l=['f','z'].includes(k),r=['j','x'].includes(k),s=k===' ';if(!L&&!R&&!l&&!r&&!s&&k!=='escape')return;e.preventDefault();if(e.repeat)return;keys=true;wake();if(fin){feed1();return}if(!cur)return;if(k==='escape'){drop(cur);kd='';if(cur.ph!=='over')frozen=!frozen;return}if(frozen){frozen=false;return}if(L||R){if(lean(cur,L?-1:1))kd='';return}if(l||r){if(kd)return;kd=k;hold(cur);return}if(s&&!kd){kd=k;hold(cur)}});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k!==kd||!cur)return;kd='';letGo(cur,['f','z'].includes(k)?-1:['j','x'].includes(k)?1:cur.wait&&cur.wait.side||(cur.f.shut===1?-1:1))});
function setMute(m){B.mute=m?1:0;const b=$('snd');b.classList.toggle('off',!!B.mute);b.setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');if(OUT)OUT.gain.value=B.mute?0:.85;save()}
$('snd').addEventListener('click',()=>{wake();setMute(!B.mute);if(!B.mute)SND.tap()});

/* ---- the loop */
let slowN=0,frames=0;
function tick(dt){const S=cur;if(!S)return;if(fin)return;comboT-=dt;if(stopT>0){stopT-=dt;return}acc+=Math.min(dt,.1);while(acc>=STEP){acc-=STEP;step(S);if(S.ev.length)heard(S);if(stopT>0){acc=0;break}}
 if(S.ph==='over'){overT+=dt;if(overT>(S.over!=='won'?1.7:S.shift?.95:1.5)&&!page&&result)ended()}}
function frame(n){raf=0;if(hidden)return;raf=requestAnimationFrame(frame);let dt=Math.min(.05,(n-last)/1000);if(!(dt>0))dt=0;const real=n-last;last=n;if(real>30&&real<200)slowN++;if(++frames>120){if(slowN>60&&capPR>1){capPR=Math.max(1,capPR-.5);layout()}frames=slowN=0}
 if(playing())tick(dt);if(fin)drawFin(dt);else if(cur){draw(cur,page?dt*.4:dt);flashT=Math.max(0,flashT-dt);if(flashT>0){g.strokeStyle=P.R;g.globalAlpha=Math.min(.85,flashT*4);g.lineWidth=20;g.strokeRect(0,0,W,H);g.globalAlpha=1}if(frozen&&!page){const k=(time*1.3)%1;hand(V.cx,V.by+14*V.z+(k<.3?0:12),k<.3);if(k<.5)stroke(()=>oval(V.cx,V.by+14*V.z,12+k*50),5,P.W)}}
 waits();if(!hidden&&!page&&!frozen)music(cur)}
function pause(){hidden=true;save();if(raf)cancelAnimationFrame(raf);raf=0;ptr=null;kd='';if(cur){drop(cur);if(cur.ph!=='over'&&!fin&&!cur.wait)frozen=true}try{if(AC&&AC.state==='running')AC.suspend()}catch(e){}}
function resume(){if(!hidden&&raf)return;hidden=false;last=performance.now();try{if(AC&&!B.mute)AC.resume()}catch(e){}if(!raf)raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',save);window.addEventListener('blur',()=>{kd='';if(cur&&!ptr)drop(cur)});
window.addEventListener('resize',()=>{layout();if(cur)setCrowd(B,cur);if(page){const c=$('page').firstChild;if(c)c.classList.toggle('short',short());fit()}});
/* what Claude may know about the bout on the screen */
const told=()=>{const S=cur;if(!S)return'';return fin?'The end: feeding the starter, and the shop opens.':(page?'A card is open. ':'')+(S.batch?'In the break: small buns hop out of bowls, '+S.batch.score+' in the oven so far.':S.shift?'On the night shift, bread '+S.shift+': '+S.F.n+'. '+Math.round(S.p.hp)+' strength left. Toppings: '+(B.run?B.run.top.map(k=>TOPPING[k].n).join(', ')||'none yet':'')+'.':'Up against '+(S.old?'a harder, day-old ':'')+S.F.n+' ('+(S.i+1)+' of 24, '+PLACE[S.F.p].n.toLowerCase()+'), round '+S.round+', they have been flat '+S.f.downs+' times, you '+S.p.downs+'. '+S.F.tell+' Wearing: '+MITTS[B.mitt].n+'. Special blow: '+RECIPE[B.rec].n+'.')};
layout();setMute(B.mute);START();last=performance.now();raf=requestAnimationFrame(frame);

/* own.js */
// The Dough Started It: what the feed needs to know (see shared/page.js).
let kept=null;
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // sideways slides, taps and holds only: a flick up or down anywhere changes games at any moment
 rest:()=>page?48:0,
 back:()=>resume(), // it stands still until the next touch
 tell:told,
 // it waits for the swelling, leans away at the last instant, kneads with both hands and throws a heavy one
 show:{
  n:0,plan:null,
  next(){start(this.n++%4);cur.pt=.55;cur.p.heat=this.n>1?30:60;cur.f.T=.9;this.plan=null},
  start(){const n=$('page');kept={B,cur,fin,page,result,again,frozen,nodes:[...n.childNodes],cls:n.className,css:n.style.cssText,overT};cur=null;B=fresh();B.mute=kept.B.mute;B.at=4;B.recn=9;B.got=TRACK.length;
   for(const k of['light','lean','heavy','jab','swing','slam','hug','rattle','puff','knead','hot','bun','bigbun','night'])B.know[k]=1;this.n=0;this.next()},
  step(){const S=cur;if(!S||page||fin||S.ph==='corner'||S.ph==='over'&&overT>1.2){this.next();return}frozen=false;const p=S.p,f=S.f;p.slip=1;/* nothing ever lands on it */if(S.ph!=='fight'||p.act)return;
   if(f.st==='down'){drop(S);if(f.t>1.9)f.t=9;return}if(!canAct(p)||f.st==='rise'){drop(S);return}
   const left=f.T-f.t,tap=s=>{hold(S);letGo(S,s)},free=f.shut===1?-1:f.shut===-1?1:Math.random()<.5?-1:1;
   if(f.st==='wind'){if(f.fake)return;const q=this.plan;if(!q||q.f!==f.side||q.t>f.t)this.plan={f:f.side,t:0,hit:Math.random()<.3};this.plan.t=f.t;
    if(f.k==='rattle'){if(!p.held)hold(S);return}
    if(p.held&&p.ready&&left<.3){letGo(S,f.side);return}
    if(f.k==='hug'||this.plan.hit&&p.breath>20){if(left<.26){drop(S);tap(f.side)}return}
    if(left<.17)lean(S,-f.side||1);return}
   if(f.st==='open'){if(p.held){if(p.ready||left<.14)letGo(S,-f.ks||1);return}
    if(left>.66&&(f.kn>=5||f.kn>1&&left<.95)&&p.breath>20)hold(S);else if(p.breath>9)tap(-f.ks||(Math.random()<.5?-1:1));return}
   if(p.held){if(p.ready&&f.st!=='hit')letGo(S,free);return}
   if(f.st==='idle'&&p.breath>45&&left>.3){if(f.shut!==2&&f.mad<2)tap(free);else if(left>.8&&Math.random()<.2)hold(S)}},
  // somebody new meets the same dough and is shown how. Anybody else finds everything just as the game opened it
  end(){if(cur)drop(cur);ptr=null;kd='';stopT=acc=combo=flashT=shake=0;pops=[];const k=kept,a=A;kept=null;B=k.B;cur=null;
   if(k.cur&&k.cur.first&&!k.page){start(0);A=a;A.lump=null;return}
   cur=k.cur;fin=k.fin;result=k.result;again=k.again;frozen=k.frozen;overT=k.overT;props=[];bits=[];A=newA();curMitt=B.mitt;cloth=B.cloth;HB.f=HB.p=HB.b=1;M.fall=0;layout();if(cur)setCrowd(B,cur);
   shut();page=k.page;if(page){const n=$('page');n.replaceChildren(...k.nodes);n.className=k.cls;n.style.cssText=k.css;n.hidden=false;fit()}}
 }
});

})();
