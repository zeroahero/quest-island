/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: every rule and tuning number. No page access and no drawing, so it runs alone in Node. */
const TS=40,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,VER=1;
const angd=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
/* seeded random: o.rs is the state */
function rnd(o){let t=o.rs=(o.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}
const rint=(o,a,b)=>a+Math.floor(rnd(o)*(b-a+1)),pick=(o,a)=>a[Math.floor(rnd(o)*a.length)];
function shuf(o,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(o)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const T={walk:96,run:168,under:62,r:11,nHard:46,nRun:96,nRunHard:140,nWater:72,nRunWater:150,nCreak:165,nMiss:200,
  catchR:25,giveR:36,near:46,candles:5,keep:.7,rare:.18,rareMax:4,caseP:.5,mag:46};

/* ---------- the five wings ---------- */
const WINGS=[
 {id:'velvet',n:'The Velvet Rooms',say:'Red carpets. Soft on the feet.'},
 {id:'kitchen',n:'The Night Kitchens',say:'Hard tiles. Every step can be heard.'},
 {id:'library',n:'The Deep Library',say:'Dark corners between the lamps.'},
 {id:'baths',n:'The Sunken Baths',say:'Mind the water. Somebody is in it.'},
 {id:'roots',n:'The Oldest Floors',say:'Nobody has checked in down here for years.'}];

/* ---------- guests. ear: the ring round them (0 = deaf). When a noise ring touches it, they hear. see: how far. half: half the width of the look. ---------- */
const GUEST={
 nodd:{n:'Colonel Nodd',w:0,rule:'Sees only what is in front of him.',use:'Walk behind his back.',thing:'medal',walk:52,run:142,ear:24,see:176,half:.52,shy:1,gift:'The lift waits 3 seconds longer'},
 harka:{n:'Dame Harka',w:0,rule:'Cannot see. Hears every step on hard floor.',use:'Stand still and she walks right past.',thing:'silver trumpet',walk:42,run:124,ear:88,see:0,half:0,shy:1,gift:'Your steps are 10% quieter'},
 tag:{n:'Little Tag',w:0,rule:'Moves only while you move.',use:'Stop, and he stops. Get out of his sight and he forgets.',thing:'teddy',walk:0,run:0,ear:0,see:330,half:4,touch:1,gift:'You run 4% faster'},
 snoot:{n:'Chef Snoot',w:1,rule:'Follows your footprints. They fade in 9 seconds.',use:'Keep moving, or cross water.',thing:'wooden spoon',walk:50,run:84,ear:0,see:0,half:0,touch:1,gift:'Start every run with a biscuit'},
 shiver:{n:'Mrs. Shiver',w:1,rule:'Goes to the last boiler you lit, and stays there.',use:'Light the far one first to send her away.',thing:'hot water bottle',walk:66,run:136,ear:0,see:82,half:4,gift:'Sweet spots are 6% wider'},
 blink:{n:'Professor Blink',w:2,rule:'Sees far, but only sees you in the light.',use:'Keep to the dark parts of the floor.',thing:'reading glasses',walk:54,run:150,ear:14,see:290,half:.62,shy:1,gift:'Guests see 6% less far'},
 waltz:{n:'Madame Waltz',w:2,rule:'Dances in straight lines and turns at walls. Never looks.',use:'Read her line and step aside.',thing:'dancing shoe',walk:92,run:92,ear:0,see:0,half:0,touch:1,gift:'10% more tips'},
 paddle:{n:'Captain Paddle',w:3,rule:'Feels every step in his pool. Never leaves the water.',use:'Cross when he is at the far end.',thing:'rubber duck',walk:44,run:128,ear:0,see:0,half:0,touch:1,gift:'Water does not slow you'},
 pym:{n:'The Pym Twins',w:3,rule:'If one sees you, both come.',use:'Look for the second one first.',thing:'odd sock',walk:56,run:146,ear:14,see:165,half:.5,shy:1,gift:'Deal the cards again once a run'},
 peek:{n:'Baron Peek',w:4,rule:'Opens one eye. If you move then, he calls everybody.',use:'Freeze while the eye is open. Stoking is fine.',thing:'monocle',walk:0,run:0,ear:0,see:250,half:4,gift:'Start every run with a music box'}};
const GK=Object.keys(GUEST);
const BIG={
 duchess:{n:'The Duchess of Duvet',w:0,rule:'Her bed rolls at any loud noise, and cannot stop.',use:'Knock on the crates, then jump aside.',see:0,ear:150,half:0,walk:0,run:250},
 gravy:{n:'Great-Aunt Gravy',w:1,rule:'Her long arms sweep round and round for a snack.',use:'Duck under a table. A biscuit stops her.',see:0,ear:0,half:0,walk:0,run:0},
 maestro:{n:'Maestro Lull',w:2,rule:'Loud music hides every noise. In the quiet he hears a pin.',use:'Run when it is loud. Creep when it stops.',see:0,ear:112,half:0,walk:60,run:205},
 tide:{n:'Mrs. Tidewater',w:3,rule:'Her bathtub sails wherever there is water. The tide comes and goes.',use:'When the tide is out, she is stuck.',see:0,ear:0,half:0,walk:70,run:122},
 nethers:{n:'Mr. Nethers, Night Manager',w:4,rule:'The sign on his head shows his sense: eye, ear or nose.',use:'You know all three by now.',see:200,ear:104,half:.6,walk:60,run:150}};
const BK=Object.keys(BIG);
const info=k=>GUEST[k]||BIG[k];

/* ---------- people ---------- */
const PORTER={
 wick:{n:'Wick',c:0,t:'New here. The first miss on every boiler makes no noise.'},
 olive:{n:'Olive',c:60,t:'Long legs. Walks and runs 12% faster, but her running is louder.'},
 bo:{n:'Bo',c:120,t:'Big arms. Every boiler needs one stoke less. Runs 7% slower.'},
 dot:{n:'Dot',c:180,t:'Very small. Guests see her from a quarter less far.'},
 moss:{n:'Mr. Moss',c:260,t:'Old slippers. His running makes half the noise.'},
 juno:{n:'Juno',c:340,t:'Whistler. Has a whistle that never runs out, to lead guests away.'},
 penny:{n:'Penny',c:450,t:'Lucky. Half again as many tips, but one candle less.'},
 nobody:{n:'Nobody',c:-1,t:'A uniform with no one in it. Cannot be seen while standing still. One candle less.'}};
const HELPER={
 crumpet:{n:'Crumpet',w:0,t:'A dog. Once on every floor, he leads a chasing guest away.'},
 mabel:{n:'Mabel',w:1,t:'A maid. Stokes a boiler by herself, slowly.'},
 soot:{n:'Soot',w:2,t:'A cat. Her purring sends a guest beside you to sleep.'},
 button:{n:'Button',w:3,t:'A bellboy. Fetches tips and holds the lift 8 seconds longer.'}};

/* ---------- things to carry ---------- */
const ITEM={
 clock:{n:'Alarm clock',c:9,t:'Rings where you leave it. Guests who can hear go there.'},
 biscuit:{n:'Biscuit',c:8,t:'Any guest who comes near stops to eat it.'},
 socks:{n:'Woolly socks',c:10,t:'9 seconds: quick, and no noise at all.'},
 box:{n:'Music box',c:14,t:'Guests around you nod off for 5 seconds.'},
 sheet:{n:'Dust sheet',c:11,t:'8 seconds: stand still and you are furniture.'},
 chute:{n:'Laundry chute',c:15,t:'Straight back to the lift.'},
 whistle:{n:'Whistle',c:0,t:'Leads guests to where you stood. Never runs out.'}};
const IK=['clock','biscuit','socks','box','sheet','chute'];

/* ---------- cards: 4 sets of 6. Three of a set give a bonus. r: rare ---------- */
const SETS={quiet:{n:'Quiet',b:'Running makes half the noise'},hot:{n:'Hot',b:'Every boiler needs one stoke less'},rich:{n:'Rich',b:'A free thing for your pocket after every floor'},quick:{n:'Quick',b:'You run 8% faster and the lift waits 6 seconds more'}};
const CARD={
 felt:{s:'quiet',n:'Felt soles',t:'Walking on hard floors makes no noise.'},
 muff:{s:'quiet',n:'Boiler cosy',t:'The first miss on every boiler is silent.'},
 small:{s:'quiet',n:'Breathe in',t:'Guests see you from 15% less far.'},
 lull:{s:'quiet',n:'Forgettable face',t:'Guests who chase you give up twice as soon.'},
 cloth:{s:'quiet',n:'Long tablecloths',t:'Under tables you crawl at full speed.'},
 ghost:{s:'quiet',n:'Warm shadow',t:'Guests will not walk into the glow of a boiler you lit.',r:1},
 calm:{s:'hot',n:'Steady hands',t:'Sweet spots are 25% wider.'},
 embers:{s:'hot',n:'Old embers',t:'Every boiler starts with one stoke done.'},
 hush:{s:'hot',n:'Warm toes',t:'After you light a boiler: 6 seconds of silent steps.'},
 brisk:{s:'hot',n:'Extra coal',t:'One stoke less for every boiler, but misses are much louder.'},
 doze:{s:'hot',n:'Cosy wave',t:'Lighting a boiler sends guests nearby to sleep for 4 seconds.'},
 chain:{s:'hot',n:'Shared pipes',t:'A perfect stoke also stokes every other boiler.',r:1},
 jar:{s:'rich',n:'Tip jar',t:'40% more tips.'},
 mag:{s:'rich',n:'Magnet gloves',t:'Tips fly to you from three steps away.'},
 greed:{s:'rich',n:'Full house',t:'Double tips, but one more guest on every floor.'},
 pocket:{s:'rich',n:'Deep pocket',t:'One more pocket, and something in it.'},
 luck:{s:'rich',n:'Lost property',t:'A suitcase on every floor.'},
 gold:{s:'rich',n:'Gold coal',t:'Every boiler you light pays 8 more tips.',r:1},
 legs:{s:'quick',n:'Light legs',t:'Run 10% faster.'},
 boots:{s:'quick',n:'Big boots',t:'Run 20% faster, but 40% louder.'},
 late:{s:'quick',n:'Slow lift',t:'The lift waits 8 seconds longer.'},
 dart:{s:'quick',n:'Cold feet',t:'When a guest spots you, you get a 2 second burst of speed.'},
 spare:{s:'quick',n:'Spare candle',t:'One more candle, right now.'},
 pillow:{s:'quick',n:'Pillow swap',t:'Once on every floor, the guest who grabs you gets a pillow instead.',r:1}};
const CK=Object.keys(CARD);
const cardOdds=pity=>pity>=T.rareMax-1?1:T.rare;

/* ---------- staff room ---------- */
const PERK={
 shoes:{n:'Better shoes',t:'Run 3% faster',c:[40,110,240]},
 hands:{n:'Coal practice',t:'Sweet spots 6% wider',c:[50,130,260]},
 tips:{n:'Nice smile',t:'8% more tips',c:[45,120,250]},
 lift:{n:'Oil the lift',t:'The lift waits 2 seconds longer',c:[35,100,210]},
 pocket:{n:'Third pocket',t:'Carry one more thing',c:[160]},
 choice:{n:'Fourth card',t:'Pick from 4 cards, not 3',c:[220]},
 candle:{n:'Candle box',t:'Start with one more candle',c:[300]}};
const PK=Object.keys(PERK);

/* ---------- landings to choose from ---------- */
const MOD={
 plain:{n:'Quiet landing',t:'Nothing odd about it.'},
 tips:{n:'Party upstairs',t:'Double tips. One more guest.',g:1,tip:2},
 dark:{n:'Power cut',t:'Darker. Guests see less far. No lamps.',vis:.78},
 creak:{n:'Old boards',t:'Many creaky boards. A suitcase for sure.'},
 rush:{n:'Hasty lift',t:'The lift waits less. 15 tips for making it.',bell:-5,bonus:15},
 linen:{n:'Linen room',t:'A spare candle is hidden here. One more guest.',g:1},
 hot:{n:'Extra boiler',t:'One more boiler to light. 15 tips for doing it.',b:1,bonus:15}};

/* ---------- suitcases. Real chances, shown in the Book. ---------- */
const CASE={tips:.4,item:.25,post:.23,hat:.12};
const POST=[
 ['The first stone','“Dear all. They wanted the tallest hotel in the world. The hill was in the way, so they went down.”'],
 ['Floor 1','“The view from my room is very brown.”'],
 ['Floor 3','“I asked for a room with a window. They gave me a painting of a window. It has a painting of rain.”'],
 ['Floor 5','“The Duchess has not left her bed since she came. The bed, however, goes everywhere.”'],
 ['Floor 6','“Soup again. Aunt Gravy says it is a different soup. It looked at me the same way.”'],
 ['Floor 8','“Everybody sleeps so well here. Everybody also walks. The two should not happen at once.”'],
 ['Floor 10','“I asked the desk for a wake-up call. That was in spring. I think.”'],
 ['Floor 12','“The library has a book on how to wake up. All forty guests have it out at once.”'],
 ['Floor 14','“The Maestro plays till three, stops, and listens. It is worse when he listens.”'],
 ['Floor 16','“The pool is warm and deep. Someone in it says ahoy.”'],
 ['Floor 18','“The builders dig on. They say the air below smells of toast. I do not ask.”'],
 ['Floor 20','“All of us ordered breakfast on the terrace. There is no terrace. Is there?”'],
 ['Floor 21','“We all walk DOWN in our sleep. Not one of us walks up. Funny.”'],
 ['Floor 23','“Mr. Nethers turned the boilers low to save coal. Then he nodded off. Then we all did.”'],
 ['Floor 24','“I put my ear to the last floor. I heard birds.”'],
 ['No address','“If you find this, light the big one. We would like our eggs soft. Thank you.”']];
const HAT=['Teapot','Nightcap','Lampshade','Paper boat','Chef hat','Snorkel','Tiny crown','Flower pot','Pigeon','Egg cup'];

/* ---------- maps drawn by hand. # wall . carpet , hard ~ water ^ tide T table W wardrobe B boiler L lift O pillar S sofa P plant C crates G big guest X great boiler b biscuit K clock ---------- */
const MAPS={
 first:`
#############
#P.B..#..W..#
#.....#.....#
#...........#
#.TT........#
#.....#..S..#
###LL####..##
#.....B.....#
#...........#
#..TT.......#
#.........P.#
#############`,
 duchess:`
###################
#P.B...##B##...B.P#
#......#...#......#
#..O...#...#...O..#
#......#CCC#......#
#......#CCC#......#
#.................#
#W...............W#
#.................#
#..O...........O..#
#........G........#
#.................#
#....TT.....TT....#
#.................#
#..O...........O..#
#.................#
#####..#####..#####
#...........B.....#
#.................#
#.................#
###..###LL####..###
#.................#
#P...............P#
###################`,
 gravy:`
#################
#,W,B,,,,,,,B,W,#
#,,,,,,,,,,,,,,,#
#,,,,,,,,,,,,,,,#
#,,,,,,B,,,,,,,,#
#,,,,T,,,,T,,,,,#
#,,,,,,,,,,,,,,,#
#,,,,,,,,,,,,,,,#
#,,,,,,,G,,,,,,,#
#,,T,,,,,,,,,T,,#
#,,,,B,,T,,B,,,,#
#,,,,,,,,,,,,,,,#
#,,,T,,,,,,T,,,,#
#,,,,,,,,,,,,,b,#
#,b,,,,,,,,,,,,,#
##,,###LL####,,##
#,,,,,,,,,,,,,,,#
#,P,,,,,,,,,,,P,#
#################`,
 maestro:`
#################
#B..,,,,,,,,,..B#
#...,,,,G,,,,...#
#...,,,,,,,,,...#
#..O,,,,,,,,,O..#
#,,,,,,,,,,,,,,,#
#,SSS,SSSSS,SSS,#
#,,,,,,,,,,,,,,,#
#,SSS,SSSSS,SSS,#
#W,,,,,,,,,,,,,W#
#,SSS,SSSSS,SSS,#
#,,,,,,,,,,,,,,,#
#.O..,,,,,,,..O.#
#....,,TTT,,....#
#B...,,,,,,,...B#
#....,,,,,,,....#
##..###LL####..##
#...............#
#P.............P#
#################`,
 tide:`
#################
#,B,,,~~~~~,,,B,#
#,,,,,~~~~~,,,,,#
#,,,,,~~~~~,,,,,#
#^^^^^~~~~~^^^^^#
#^^^^^~~~~~^^^^^#
#~~~~~~~~~~~~~~~#
#~~~~~~~G~~~~~~~#
#^^^^~~~~~~~^^^^#
#^^^^^,,B,,^^^^^#
#,,,^^,,,,,^^,,,#
#,B,^^,,,,,^^,B,#
#,,,^^^^^^^^^,,,#
#^^^^^^^^^^^^^^^#
#~~~~^^^^^^^~~~~#
#~~~~^^^^^^^~~~~#
#,,,,,,,,,,,,,,,#
#,W,,,,,,,,,,,W,#
##,,###LL####,,##
#,,,,,,,,,,,,,,,#
#,P,,,,,,,,,,,P,#
#################`,
 nethers:`
###################
#P...B...,,...B..P#
#........,,.......#
#..TT....,,...TT..#
#.....O..,,..O....#
#........,,.......#
#W....#######....W#
#.....#,,,,,#.....#
#.....#,,X,,#.....#
#..O...,,,,,...O..#
#......,,,,,......#
#.....#,,,,,#.....#
#.....##,,,##.....#
#........G........#
#..,,,,,,,,,,,,...#
#.B...O.....O...B.#
#.................#
#...TT...W...TT...#
#.................#
###..###LL####..###
#.....B...........#
#P...............P#
###################`};

/* ---------- save ---------- */
function newSave(){return{v:VER,tok:0,earned:0,open:0,done:0,star:{},own:{wick:1},who:'wick',found:{},help:'',perk:{},note:{},met:{},post:{},hats:{},hat:-1,fail:[0,0,0,0,0],deep:0,runs:0,floors:0,caught:0,lit:0,back:0,cases:0,casePity:0,noCase:0,tut:0,fin:0,run:null,mute:0}}
const num=(v,d,a=0,b=1e7)=>typeof v==='number'&&isFinite(v)?clamp(Math.floor(v),a,b):d;
function mend(o){const d=newSave();if(!o||typeof o!=='object'||o.v!==VER)return null;
  for(const k of ['tok','earned','deep','runs','floors','caught','lit','back','cases','casePity','noCase','tut'])d[k]=num(o[k],d[k]);d.open=num(o.open,0,0,4);d.done=num(o.done,0,0,1);d.fin=num(o.fin,0,0,1);d.mute=num(o.mute,0,0,1);d.hat=num(o.hat,-1,-1,HAT.length-1);
  const obj=(k,ok,mx)=>{if(o[k]&&typeof o[k]==='object')for(const q in o[k])if(ok(q)){const v=num(o[k][q],0,0,mx);if(v)d[k][q]=v}};
  obj('star',q=>+q>=0&&+q<25,7);obj('own',q=>PORTER[q],1);obj('found',q=>HELPER[q],1);obj('perk',q=>PERK[q],3);obj('note',q=>GUEST[q],3);obj('met',q=>info(q)||/^(i_[a-z]+|m_\d+)$/.test(q),1);obj('post',q=>POST[q],1);obj('hats',q=>HAT[q],1);
  for(const q in d.perk)d.perk[q]=Math.min(d.perk[q],PERK[q].c.length);
  if(Array.isArray(o.fail))d.fail=d.fail.map((v,i)=>num(o.fail[i],0,0,99));if(typeof o.who==='string'&&d.own[o.who])d.who=o.who;if(typeof o.help==='string'&&d.found[o.help])d.help=o.help;if(d.hat>=0&&!d.hats[d.hat])d.hat=-1;
  if(d.done)d.own.nobody=1;d.run=mendRun(o.run,d);return d}
const PHASES=['floor','card','lift','stop'];
function mendRun(r,S){try{if(!r||typeof r!=='object'||!PHASES.includes(r.ph)||!PORTER[r.who])return null;const q={rs:r.rs|0,w0:num(r.w0,0,0,5),f:num(r.f,-1,-1,9999),candles:num(r.candles,1,0,99),max:num(r.max,3,1,9),tips:num(r.tips,0),got:num(r.got,0),pity:num(r.pity,0,0,9),re:num(r.re,0,0,1),n:num(r.n,0),who:r.who,help:HELPER[r.help]?r.help:'',ph:r.ph,cards:(r.cards||[]).filter(c=>CARD[c]).slice(0,60),items:(r.items||[]).filter(c=>ITEM[c]).slice(0,6),opt:[],offer:(r.offer||[]).filter(c=>CARD[c]).slice(0,4),ware:(r.ware||[]).filter(w=>w&&(ITEM[w.k]||w.k==='candle')).map(w=>({k:w.k,c:num(w.c,10,1,999),sold:w.sold?1:0})).slice(0,4),cur:null,it0:Array.isArray(r.it0)?r.it0.filter(c=>ITEM[c]).slice(0,6):null,c0:num(r.c0,0,0,99),last:r.last&&typeof r.last==='object'?{f:num(r.last.f,0),tips:num(r.last.tips,0),st:num(r.last.st,0,0,7),miss:r.last.miss?1:0}:null};
  if(q.f<0)return null;const okO=o=>o&&MOD[o.mod]&&Array.isArray(o.g)&&o.g.every(k=>info(k))?{seed:o.seed|0,mod:o.mod,cg:o.cg?1:0,lg:o.lg?1:0,g:o.g.slice(0,9),boss:o.boss&&BIG[o.boss]?o.boss:'',case:o.case?1:0}:null;q.opt=(r.opt||[]).map(okO).filter(Boolean).slice(0,2);q.cur=okO(r.cur);
  if(q.ph==='floor'&&!q.cur||q.ph==='lift'&&!q.opt.length||q.ph==='card'&&!q.offer.length||q.ph!=='floor'&&q.f<1)return null;return q}catch(e){return null}}

/* ---------- a run ---------- */
const themeOf=f=>f<25?Math.floor(f/5):[0,1,2,3,4][Math.floor((f-25)/5)%5],hard=f=>f<25?f:Math.min(40,22+(f-25)*.5),valOf=f=>1+Math.floor(Math.min(4,Math.floor(f/5))/2);
const isBoss=f=>f%5===4;
function newRun(S,w,seed){const r={rs:seed|0,w0:w,f:w*5,candles:0,max:0,tips:0,got:0,pity:0,re:0,n:0,who:S.who,help:S.help,ph:'floor',cards:[],items:[],opt:[],offer:[],ware:[],cur:null,last:null};
  r.max=T.candles+(S.perk.candle?1:0)-(S.who==='penny'||S.who==='nobody'?1:0);r.candles=r.max+(w<5?Math.min(3,S.fail[w]):0);
  if(S.note.snoot>2)r.items.push('biscuit');if(S.note.peek>2)r.items.push('box');if(S.who==='juno')r.items.unshift('whistle');r.items.length=Math.min(r.items.length,slots(S,r));
  r.cur=plan(S,r,1)[0];S.runs++;S.run=r;return r}
const slots=(S,r)=>2+(S.perk.pocket?1:0)+r.cards.filter(c=>c==='pocket').length+(r.who==='juno'?1:0);
const hasSet=(r,k)=>r.cards.filter(c=>CARD[c].s===k).length>=3;
/* everything the porter, perks, notes and cards add up to */
function derive(S,r){const c=k=>r.cards.includes(k)?1:0,p=k=>S.perk[k]||0,n=k=>S.note[k]>2?1:0,w=r.who;return{
  run:T.run*(1+.03*p('shoes')+.04*n('tag')+.1*c('legs')+.2*c('boots')+(hasSet(r,'quick')?.08:0)+(w==='olive'?.12:0)-(w==='bo'?.07:0)),walk:T.walk*(w==='olive'?1.12:1),
  loud:(1-.1*n('harka'))*(1+.4*c('boots'))*(hasSet(r,'quiet')?.5:1)*(w==='moss'?.5:1)*(w==='olive'?1.2:1),step:(c('felt')?0:1)*(1-.1*n('harka')),
  zone:(1+.06*p('hands')+.06*n('shiver')+.25*c('calm')),start:c('embers'),less:(w==='bo'?1:0)+c('brisk')+(hasSet(r,'hot')?1:0),free:(w==='wick'||c('muff'))?1:0,miss:1+.7*c('brisk'),
  bell:2*p('lift')+3*n('nodd')+8*c('late')+(hasSet(r,'quick')?6:0)+(r.help==='button'?8:0),tips:(1+.08*p('tips')+.1*n('waltz')+.4*c('jar')+(w==='penny'?.5:0))*(c('greed')?2:1),
  vis:(1-.06*n('blink'))*(1-.15*c('small'))*(w==='dot'?.75:1),lull:c('lull')?.5:1,mag:c('mag')?T.mag*2.8:T.mag,cloth:c('cloth'),ghost:c('ghost'),hush:c('hush'),doze:c('doze'),chain:c('chain'),gold:c('gold')?8:0,luck:c('luck'),dart:c('dart'),pillow:c('pillow'),still:w==='nobody'?1:0,wade:n('paddle')}}
/* who walks on floor f. New kinds come in one at a time. */
const NEWAT={0:'nodd',2:'harka',3:'tag',5:'snoot',7:'shiver',10:'blink',12:'waltz',15:'paddle',17:'pym',20:'peek'};
const GN=[1,1,2,2,0, 2,2,3,3,0, 3,3,3,3,0, 2,3,3,3,0, 3,3,4,4,0];
function crew(S,r,f,extra){const nw=NEWAT[f],pool=GK.filter(k=>{const at=+Object.keys(NEWAT).find(q=>NEWAT[q]===k);return at<f&&(k!=='paddle'||themeOf(f)===3)}),n=(f<25?GN[f]:Math.min(6,4+Math.floor((f-25)/8)))+extra,out=nw?[nw]:[];
  const cap=k=>k==='peek'||k==='shiver'||k==='snoot'||k==='tag'?1:k==='paddle'?1:2,th=themeOf(f);let i=0;while(out.length+(out.includes('pym')?1:0)<n&&i++<60){if(!pool.length){out.push('nodd');continue}
    /* people of this wing turn up more often */
    const w=pool.map(k=>GUEST[k].w===th?3:1),sm=w.reduce((a,b)=>a+b,0);let q=rnd(r)*sm,k=pool[0];for(let j=0;j<pool.length;j++){q-=w[j];if(q<0){k=pool[j];break}}
    if(out.filter(g=>g===k).length<cap(k))out.push(k)}return out}
function plan(S,r,one){const f=r.f,ops=[];if(isBoss(f))return[{seed:rnd(r)*2**31|0,mod:'plain',g:f===19?['nodd']:f===24?['nodd','waltz']:f<25?[]:[pick(r,GK.filter(k=>GUEST[k].see&&k!=='peek'&&k!=='shiver'))],boss:BK[themeOf(f)],case:0}];
  const ms=f<2?['plain']:shuf(r,Object.keys(MOD).filter(m=>m!=='plain'));for(let i=0;i<(one||f<2?1:2);i++){const m=one?'plain':ms[i],ex=(MOD[m].g||0)+(r.cards.includes('greed')?1:0);const must=S.noCase>0||r.cards.includes('luck')||m==='creak';ops.push({seed:rnd(r)*2**31|0,mod:m,g:crew(S,r,f,ex),boss:'',case:f>0&&(must||rnd(r)<T.caseP)?1:0})}return ops}
function offerCards(S,r){const n=S.perk.choice?4:3,o=[],left=CK.filter(k=>k==='spare'||k==='pocket'||!r.cards.includes(k));const rares=left.filter(k=>CARD[k].r),com=left.filter(k=>!CARD[k].r);
  if(rares.length&&rnd(r)<cardOdds(r.pity)){o.push(pick(r,rares));r.pity=0}else r.pity++;let i=0;while(o.length<n&&i++<99){const k=pick(r,com.length?com:left);if(!o.includes(k))o.push(k)}if(!o.length)o.push('spare');r.offer=shuf(r,o);r.ph='card'}
function redeal(S,r){if(!(S.note.pym>2)||r.re||r.ph!=='card')return 0;r.re=1;const p=r.pity;offerCards(S,r);if(r.pity)r.pity=p;return 1}
function addItem(S,r,k){if(r.items.length>=slots(S,r))return 0;r.items.push(k);return 1}
function takeCard(S,r,k){if(r.ph!=='card'||!r.offer.includes(k))return 0;r.cards.push(k);r.offer=[];if(k==='spare')r.candles++;if(k==='pocket')addItem(S,r,pick(r,IK));stockLift(S,r);return 1}
function stockLift(S,r){r.ph='lift';r.opt=plan(S,r);const ks=shuf(r,IK.slice()).slice(0,2),m=1+Math.floor(r.f/5)*.25;r.ware=ks.map(k=>({k,c:Math.round(ITEM[k].c*m),sold:0}));r.ware.push({k:'candle',c:Math.round(25*m*(1+.45*Math.max(0,r.candles-2))),sold:0})}
function buyWare(S,r,i){const w=r.ware[i];if(!w||w.sold||r.tips<w.c)return 0;if(w.k==='candle')r.candles++;else if(!addItem(S,r,w.k))return 0;r.tips-=w.c;w.sold=1;return 1}
function goLanding(S,r,i){const o=r.opt[i];if(!o||r.ph!=='lift')return 0;r.cur=o;r.opt=[];r.ware=[];r.ph='floor';return 1}
/* going on after a big guest, with candles and cards kept */
function goOn(S,r){if(r.ph!=='stop')return 0;offerCards(S,r);return 1}
function bank(S,r,lost,quit){const n=lost?Math.ceil(r.tips*T.keep):r.tips;S.tok+=n;S.earned+=n;if(lost&&!quit&&r.f<25){const w=Math.floor(r.f/5);S.fail[w]++}S.run=null;return n}
function buyPerk(S,k){const l=S.perk[k]||0,c=PERK[k].c[l];if(!c||S.tok<c)return 0;S.tok-=c;S.perk[k]=l+1;return 1}
function buyPorter(S,k){const p=PORTER[k];if(!p||S.own[k]||p.c<0||S.tok<p.c)return 0;S.tok-=p.c;S.own[k]=1;S.who=k;return 1}
const starN=v=>(v&1)+(v>>1&1)+(v>>2&1),stars=(S,w)=>{let n=0;for(let i=w*5;i<w*5+5;i++)n+=starN(S.star[i]||0);return n};

/* ---------- a floor ---------- */
const solidP=t=>t===1||t===2||t===4||t===6||t===7,solidG=t=>t!==0,blind=t=>t===1||t>3;
const at=(s,x,y)=>{const a=Math.floor(x/TS),b=Math.floor(y/TS);return a<0||b<0||a>=s.W||b>=s.H?1:s.t[b*s.W+a]},cell=(s,x,y)=>clamp(Math.floor(y/TS),0,s.H-1)*s.W+clamp(Math.floor(x/TS),0,s.W-1),mid=(s,i)=>[(i%s.W+.5)*TS,(Math.floor(i/s.W)+.5)*TS];
const isWater=(s,i)=>s.sf[i]===3||s.sf[i]===4&&s.high;
function los(s,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/9);for(let i=1;i<n;i++){const k=i/n;if(blind(at(s,x0+(x1-x0)*k,y0+(y1-y0)*k)))return false}return true}
/* how far each tile is from a target, for guests (g), for the porter (p) or inside a pool (w) */
function field(s,i,m='g'){const key=m+i;let f=s.fc.get(key);if(f)return f;f=new Int16Array(s.W*s.H).fill(-1);const q=[i];f[i]=0;const ok=j=>m==='g'?!solidG(s.t[j])&&!(s.no&&s.no[j]):m==='p'?!solidP(s.t[j]):isWater(s,j)&&!solidG(s.t[j]);
  for(let h=0;h<q.length;h++){const c=q[h],v=f[c]+1;for(const j of [c-1,c+1,c-s.W,c+s.W])if(j>=0&&j<f.length&&f[j]<0&&ok(j)&&!(s.t[j]===5&&j===c+s.W||s.t[c]===5&&j===c-s.W)){f[j]=v;q.push(j)}}if(s.fc.size>90)s.fc.clear();s.fc.set(key,f);return f}
function newTiles(s,W,H){s.W=W;s.H=H;s.t=new Uint8Array(W*H).fill(1);s.sf=new Uint8Array(W*H);s.rm=new Int8Array(W*H).fill(-1);s.lit=new Uint8Array(W*H);s.fc=new Map()}
const TALL={pillar:1,shelf:1,clock:1,statue:1,crate:1};
function prop(s,k,tx,ty,w=1,tile=2){s.props.push({k,tx,ty,w,x:(tx+w/2)*TS,y:(ty+1)*TS-6,v:Math.floor(rnd(s)*4)});for(let i=0;i<w;i++)s.t[ty*s.W+tx+i]=tile}
function boiler(s,tx,ty,big){const F=hard(s.f),wg=themeOf(s.f),kinds=['dial'];if(s.f>=5)kinds.push('press');if(s.f>=11)kinds.push('rings');if(s.f>=16)kinds.push('swing');const nw={5:'press',6:'press',11:'rings',16:'swing'}[s.f],i=s.boil.length;
  const k=nw&&i%2===0?nw:pick(s,kinds);const base=s.f<2?3:s.f<10?4:5,need=big?9:Math.max(2,base-s.d.less);
  const b={i,tx,ty,x:(tx+.5)*TS,y:(ty+1.5)*TS-4,k,need,got:0,on:0,z:.5,ph:rnd(s)*.5,big:big?1:0,miss:0,hold:-1,hot:0};if(s.d.start&&!big)b.got=1;s.boil.push(b);zone(s,b);s.t[ty*s.W+tx]=7}
/* the moving mark and the sweet spot of each kind of boiler. Everything runs from 0 to 1. */
const PER={dial:1.95,press:1.7,rings:1.35,swing:2.3},HW={dial:.082,press:.1,rings:.1,swing:.115};
const per=(s,b)=>PER[b.k]*(1-.26*Math.min(1,hard(s.f)/26))*(s.f===0?1.15:1),hw=(s,b)=>HW[b.k]*s.d.zone*(1-.17*Math.min(1,hard(s.f)/26))*(s.f===0?1.4:s.f<3?1.15:1);
function mark(s,b){const t=b.ph/per(s,b);return b.k==='dial'?t%1:b.k==='rings'?t%1:b.k==='press'?t%1:.5-.5*Math.cos(t*TAU)}
function zone(s,b){const m=mark(s,b);if(b.k==='press')b.ph=0;b.z=b.k==='dial'?(m+.42+rnd(s)*.3)%1:b.k==='press'?.42+rnd(s)*.4:b.k==='rings'?.8:.3+rnd(s)*.4}
const off=(s,b)=>{const m=mark(s,b);return b.k==='dial'?Math.abs(((m-b.z)%1+1.5)%1-.5):Math.abs(m-b.z)};

function handMap(s,name){const rows=MAPS[name].trim().split('\n'),W=rows[0].length,H=rows.length;newTiles(s,W,H);const todo=[];const base=name==='gravy'||name==='tide'?1:0;let lift=null;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=rows[y][x],i=y*W+x;if(c==='#')continue;s.rm[i]=0;s.t[i]=0;s.sf[i]=c===','?1:c==='~'?3:c==='^'?4:c==='.'?0:base;if('TWBOSPCGXbKL'.includes(c))todo.push([c,x,y])}
  for(const [c,x,y] of todo){const i=y*W+x;if(c==='L'){if(!lift)lift=[x,y]}else if(c==='B')boiler(s,x,y);else if(c==='X')boiler(s,x,y,1);else if(c==='W')prop(s,'ward',x,y,1,4);else if(c==='O')prop(s,'pillar',x,y,1,7);else if(c==='P')prop(s,'plant',x,y,1,2);else if(c==='C')prop(s,'crate',x,y,1,6);else if(c==='S'){prop(s,'seat',x,y,1,2)}else if(c==='T'){if(s.t[i]!==3){let w=1;while(rows[y][x+w]==='T')w++;prop(s,'table',x,y,w,3)}}else if(c==='b')s.pick.push({k:'biscuit',x:(x+.5)*TS,y:(y+.5)*TS});else if(c==='G')s.gx=[(x+.5)*TS,(y+.5)*TS]}
  setLift(s,lift[0],lift[1])}
function setLift(s,tx,ty){s.t[ty*s.W+tx]=s.t[ty*s.W+tx+1]=5;s.sf[ty*s.W+tx]=s.sf[ty*s.W+tx+1]=0;s.lift={tx,ty,x:(tx+1)*TS,y:(ty+.8)*TS,open:0}}
/* rooms in a grid, every room with ways through, furniture that never blocks a path */
function roomMap(s,cols,rows){const th=themeOf(s.f),cw=[],ch=[];for(let c=0;c<cols;c++)cw.push(rint(s,5,7));for(let r=0;r<rows;r++)ch.push(rint(s,4,6));const W=1+cw.reduce((a,b)=>a+b+1,0),H=1+ch.reduce((a,b)=>a+b+1,0);newTiles(s,W,H);
  const R=[];let y=1;for(let r=0;r<rows;r++){let x=1;for(let c=0;c<cols;c++){const q={id:R.length,c,r,x,y,w:cw[c],h:ch[r],lamp:0};R.push(q);for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++){s.t[(y+j)*W+x+i]=0;s.rm[(y+j)*W+x+i]=q.id}x+=cw[c]+1}y+=ch[r]+1}s.rooms=R;
  const E=[];for(const q of R){if(q.c<cols-1)E.push([q.id,q.id+1,0]);if(q.r<rows-1)E.push([q.id,q.id+cols,1])}shuf(s,E);const up=R.map((_,i)=>i),root=i=>up[i]===i?i:root(up[i]),deg=R.map(()=>0),keep=new Uint8Array(W*H);let merged=0;
  const cut=([a,b,v])=>{const A=R[a],B=R[b];deg[a]++;deg[b]++;const open=merged<cols&&rnd(s)<.22;if(open)merged++;
    if(v){const yy=B.y-1,x0=open?A.x+1:rint(s,A.x,A.x+A.w-2),n=open?A.w-2:2;for(let i=0;i<n;i++){const j=yy*W+x0+i;s.t[j]=0;s.rm[j]=a;keep[j]=keep[j-W]=keep[j+W]=1}}
    else{const xx=B.x-1,y0=open?A.y+1:rint(s,A.y+1,A.y+A.h-2),n=open?A.h-1:2;for(let i=0;i<n;i++){if(y0+i>=A.y+A.h)break;const j=(y0+i)*W+xx;s.t[j]=0;s.rm[j]=a;keep[j]=keep[j-1]=keep[j+1]=1}}};
  const rest=[];for(const e of E){const a=root(e[0]),b=root(e[1]);if(a!==b){up[a]=b;cut(e)}else rest.push(e)}for(const e of rest)if(deg[e[0]]<2||deg[e[1]]<2||rnd(s)<.45)cut(e);
  /* what is underfoot */
  const surf=(q,v)=>{for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)s.sf[(q.y+j)*W+q.x+i]=v};const hardP=[.3,.85,.35,1,.5][th];for(const q of R)surf(q,rnd(s)<hardP?1:0);
  for(let i=0;i<W*H;i++)if(s.t[i]===0&&s.rm[i]>=0){const q=R[s.rm[i]],x=i%W,yy=Math.floor(i/W);if(x<q.x||x>=q.x+q.w||yy<q.y||yy>=q.y+q.h)s.sf[i]=s.sf[q.y*W+q.x]}
  /* the lift: bottom row, in the wall above a room */
  const freeN=q=>{const o=[];for(let i=0;i<q.w;i++)if(s.t[(q.y-1)*W+q.x+i]===1)o.push(q.x+i);return o};
  const bot=shuf(s,R.filter(q=>q.r===rows-1));let L=null;for(const q of bot.concat(R)){const f=freeN(q).filter(x=>s.t[(q.y-1)*W+x+1]===1&&x+1<q.x+q.w);if(f.length){L=[q,pick(s,f)];break}}if(!L)return false;
  const[lr,lx]=L;s.t[(lr.y-1)*W+lx]=s.t[(lr.y-1)*W+lx+1]=1;setLift(s,lx,lr.y-1);s.home=lr.id;for(let i=-1;i<3;i++){const x=lx+i;if(x>=lr.x&&x<lr.x+lr.w){keep[lr.y*W+x]=1;keep[(lr.y+1)*W+x]=1}}
  /* pools in the baths: a band of water across a room */
  s.pool=[];const pools=(th===3?rint(s,2,3):0)+(s.cur.g.includes('paddle')&&th!==3?1:0);if(pools)for(const q of shuf(s,R.filter(q=>q.id!==lr.id)).sort((a,b)=>b.w*b.h-a.w*a.h).slice(0,pools+1).slice(0,pools)){const y0=q.y+1,n=q.h-2,ed=rnd(s)<.5?0:1,list=[];for(let j=0;j<n;j++)for(let i=0;i<q.w;i++){if(ed&&(j===0&&(i===0||i===q.w-1)))continue;const k=(y0+j)*W+q.x+i;s.sf[k]=3;list.push(k)}s.pool.push(list)}
  const total=()=>{const w=[];for(let i=0;i<W*H;i++)if(s.t[i]===0)w.push(i);return w},joined=()=>{const w=total();if(!w.length)return false;const f=new Uint8Array(W*H),qq=[w[0]];f[w[0]]=1;for(let h=0;h<qq.length;h++)for(const j of [qq[h]-1,qq[h]+1,qq[h]-W,qq[h]+W])if(!f[j]&&s.t[j]===0){f[j]=1;qq.push(j)}return qq.length===w.length};
  const fits=(tx,ty,w=1)=>{const o=[];for(let i=0;i<w;i++){const j=ty*W+tx+i;if(s.t[j]!==0||keep[j]||s.sf[j]===3||s.rm[j]!==s.rm[ty*W+tx])return false;o.push(j)}for(const j of o)s.t[j]=2;const ok=joined();for(const j of o)s.t[j]=0;return ok};
  const wall=q=>shuf(s,freeN(q).filter(x=>!keep[q.y*W+x])),front=(x,y)=>{keep[(y+1)*W+x]=1};
  /* boilers: spread out, nearest first */
  const LF=field(s,lr.y*W+lx),dist=q=>LF[(q.y+(q.h>>1))*W+q.x+(q.w>>1)];const far=R.slice().sort((a,b)=>dist(a)-dist(b)),want=[2,3,3,3,0,3,3,4,4,0,4,4,4,4,0,4,4,4,5,0,4,4,5,5][s.f]||Math.min(6,4+(s.f>32)),nb=Math.min(want+(MOD[s.cur.mod].b||0),R.length);
  const ch2=[];const order=[far[rint(s,0,1)],...shuf(s,far.slice(2))].concat(far);for(const q of order)if(!ch2.includes(q)&&ch2.length<nb){let ok=0;for(const x of wall(q))if(fits(x,q.y)&&s.sf[(q.y+1)*W+x]!==9){boiler(s,x,q.y);keep[q.y*W+x-1]=keep[q.y*W+x+1]=1;front(x,q.y);ok=1;break}if(ok)ch2.push(q)}if(s.boil.length<2)return false;
  /* hiding places */
  for(const q of R){let n=rnd(s)<.62?1:0;if(q.id===lr.id)n=0;for(const x of wall(q)){if(!n)break;if(fits(x,q.y)){prop(s,'ward',x,q.y,1,4);front(x,q.y);keep[q.y*W+x-1]=keep[q.y*W+x+1]=1;n--}}
    if(rnd(s)<.68)for(let k=0;k<8;k++){const w=rint(s,1,2)+(q.w>6?1:0),x=rint(s,q.x+1,q.x+q.w-1-w),yy=rint(s,q.y+2,q.y+q.h-2);if(yy>q.y&&fits(x,yy,w)){prop(s,'table',x,yy,w,3);break}}}
  if(!s.props.some(p=>p.k==='ward')){for(const q of shuf(s,R.slice()))for(const x of wall(q))if(!s.props.some(p=>p.k==='ward')&&fits(x,q.y)){prop(s,'ward',x,q.y,1,4);front(x,q.y)}}
  /* furniture by wing */
  const low=[['sofa','plant','trunk'],['sacks','barrel','stool'],['globe','stool','books'],['basin','plant','towels'],['roots','trunk','barrel']][th],tall=[['clock','statue'],['shelf','rack'],['shelf','shelf'],['pillar','statue'],['pillar','clock']][th];
  for(const q of R){for(let k=rint(s,1,3);k>0;k--){const cx=rnd(s)<.5?q.x:q.x+q.w-1,cy=rnd(s)<.5?q.y:q.y+q.h-1;if(fits(cx,cy))prop(s,pick(s,low),cx,cy,1,2)}
    if(rnd(s)<.7)for(const x of wall(q))if(fits(x,q.y)){prop(s,pick(s,tall),x,q.y,1,7);break}
    if(q.w>=6&&q.h>=5&&rnd(s)<.4){const x=q.x+(q.w>>1),yy=q.y+(q.h>>1);if(fits(x,yy))prop(s,'pillar',x,yy,1,7)}}
  /* lamps and creaky boards */
  const dark=s.cur.mod==='dark';for(const q of R)if(!dark&&rnd(s)<[.75,.7,.5,.65,.55][th]){q.lamp=1;const f=freeN(q);const x=f.length?pick(s,f):q.x;s.lamps.push({x:(x+.5)*TS,y:q.y*TS+6,r:150})}
  const nc=(s.cur.mod==='creak'?14:s.f<1?0:s.f<4?2:4);for(let k=0,n=0;k<200&&n<nc;k++){const i=rint(s,0,W*H-1);if(s.t[i]===0&&s.sf[i]<2&&s.rm[i]!==lr.id&&!(keep[i]&&rnd(s)<.6)){s.sf[i]=2;n++}}
  return true}
function relight(s){s.lit.fill(0);const L=s.lamps.concat(s.boil.filter(b=>b.on).map(b=>({x:b.x,y:b.y-20,r:165})),[{x:s.lift.x,y:s.lift.y+20,r:110}]);for(const l of L)for(let i=0;i<s.t.length;i++){if(s.lit[i]||s.t[i]===1)continue;const[x,y]=mid(s,i);if(hyp(x-l.x,y-l.y)<l.r&&los(s,l.x,l.y+16,x,y))s.lit[i]=1}
  s.no=null;if(s.d.ghost){s.no=new Uint8Array(s.t.length);for(const b of s.boil)if(b.on)for(let i=0;i<s.t.length;i++){const[x,y]=mid(s,i);if(hyp(x-b.x,y-b.y)<78)s.no[i]=1}}s.fc.clear()}
function freeSpot(s,ok,tries=300){for(let k=0;k<tries;k++){const i=rint(s,0,s.t.length-1);if(s.t[i]===0&&ok(i))return i}return -1}

function newFloor(S,r){/* coming back to a landing that was begun starts it again, with what was in the pockets then */if(r.it0){r.items=r.it0.slice();r.candles=Math.min(r.candles,r.c0||99)}else{r.it0=r.items.slice();r.c0=r.candles}let s;const cur=r.cur,f=r.f;for(let k=0;k<40;k++){s={S,r,f,cur,rs:(cur.seed+k*7919)|0,d:derive(S,r),t_:0,props:[],boil:[],lamps:[],pick:[],coin:[],g:[],rooms:[],pool:[],trail:[],bait:[],ev:[],high:0,T:0,bell:-1,bell0:0,over:0,tips:0,chased:0,lostC:0,ret:cur.lg?1:0,pillow:0,hushT:0,calm:2.5,lost:null,case:null,friend:null,boss:null,gx:null,no:null,barked:0,clk:0};
    if(cur.boss){handMap(s,cur.boss);break}if(f===0){handMap(s,'first');break}const sz=f===1?[2,2]:f<4?[2,3]:f<9?[3,3]:f<15?[3,3]:[3,4];if(roomMap(s,sz[0],sz[1]))break}
  const W=s.W,L=s.lift,start=(L.ty+1)*W+L.tx;s.p={x:L.x,y:L.y,a:Math.PI/2,v:0,run:0,hid:0,in:-1,cool:0,st:0,tile:-1,missT:0,lock:0,socks:0,sheet:0,dart:0,seenBy:null,out:0,ph:0,streak:0};
  if(!s.rooms.length){for(const p of s.props)if(p.k==='pillar')s.lamps.push({x:p.x,y:p.y-26,r:120});s.lamps.push({x:L.x-90,y:L.ty*TS+44,r:120})}
  const D=field(s,start),reach=i=>D[i]>0;
  /* the guests */
  if(cur.boss){const b=mkBoss(s,cur.boss);s.g.push(b);s.boss=b}
  const list=f===0?['nodd']:cur.g;for(const k of list){if(k==='pym'){const a=mkGuest(s,k,D),b=mkGuest(s,k,D);if(a&&b){a.tw=1;b.tw=2;a.pal=s.g.length+1;b.pal=s.g.length;b.id=a.id+1;s.g.push(a,b)}}else{const g=mkGuest(s,k,D);if(g)s.g.push(g)}}
  if(cur.boss==='maestro')for(let i=0;i<2;i++){const g=mkGuest(s,'waltz',D);if(g){g.band=1;s.g.push(g)}}
  if(f===0){const g=s.g[0];g.way=[[8,3],[10,4],[10,2],[5,3],[2,3]].map(([a,b])=>b*W+a);[g.x,g.y]=mid(s,g.way[0]);g.x0=g.x;g.y0=g.y}
  /* tips in short rows, some of them in awkward places */
  const v=valOf(f),n=cur.boss?16:14+Math.floor(hard(f)*.35);let guard=0;while(s.coin.length<n&&guard++<400){const i=freeSpot(s,q=>reach(q)&&s.sf[q]!==3&&s.sf[q]!==4);if(i<0)break;const h=rnd(s)<.5?1:W,m=rint(s,2,4);for(let k=0;k<m&&s.coin.length<n;k++){const j=i+h*k;if(j>=s.t.length||s.t[j]!==0&&s.t[j]!==3||s.rm[j]!==s.rm[i]||s.coin.some(c=>c.i===j))break;const[x,y]=mid(s,j);s.coin.push({i:j,x,y,v})}}
  if(f===0){s.coin=[];for(const[a,b]of[[5,8],[6,8],[7,8],[9,8],[10,8],[10,6],[10,5],[8,3],[7,3],[6,3],[4,3],[2,3],[2,8],[2,9]]){const i=b*W+a,[x,y]=mid(s,i);s.coin.push({i,x,y,v})}}
  const deepSpot=(m,far)=>{let b=-1,bd=-1;for(let k=0;k<14;k++){const i=freeSpot(s,q=>reach(q)&&s.rm[q]!==s.home&&s.sf[q]<3&&!s.boil.some(o=>hyp(o.x-mid(s,q)[0],o.y-mid(s,q)[1])<50));if(i>=0&&D[i]>=m&&(D[i]>bd||!far)&&!s.used?.includes(i)){b=i;bd=D[i];if(!far)break}}if(b>=0)(s.used||(s.used=[])).push(b);return b<0?null:mid(s,b)};
  if(!cur.boss&&f>0){const own=s.g.filter(g=>(S.note[g.k]||0)<3);const low=(own.length?own:s.g).slice().sort((a,b)=>(S.note[a.k]||0)-(S.note[b.k]||0))[0];if(low&&!cur.lg){const q=deepSpot(5);if(q)s.lost={k:low.k,x:q[0],y:q[1],held:0}}
    if(cur.case&&!cur.cg){const q=deepSpot(6,1);if(q)s.case={x:q[0],y:q[1],t:0,open:0}}if(cur.mod==='linen'){const q=deepSpot(6,1);if(q)s.pick.push({k:'candle',x:q[0],y:q[1]})}
    else if(rnd(s)<.4){const q=deepSpot(4);if(q)s.pick.push({k:pick(s,IK),x:q[0],y:q[1]})}
    /* a helper waits in a locked wardrobe on the third floor of each wing until found */
    const hk=Object.keys(HELPER).find(k=>HELPER[k].w===themeOf(f)&&!S.found[k]);if(hk&&f<25&&f%5>=2){const w=s.props.filter(p=>p.k==='ward').sort((a,b)=>D[(b.ty+1)*W+b.tx]-D[(a.ty+1)*W+a.tx])[0];if(w){w.lock=hk;s.friend={k:hk,x:w.x,y:(w.ty+1.4)*TS,t:0}}}}
  if(r.help&&HELPER[r.help])s.help={k:r.help,x:L.x+16,y:L.y+6,a:0,v:0,t:0,cool:0,b:-1,pp:[]};
  relight(s);for(const k of cur.g)S.met[k]=S.met[k]||0;return s}

function mkGuest(s,k,D){const G=GUEST[k],g={k,x:0,y:0,a:0,st:'walk',al:0,wi:0,way:[],wait:rnd(s)*2,doze:0,gone:0,lose:0,lx:0,ly:0,v:0,ph:rnd(s)*6,q:-1,qx:0,qy:0,qt:0,x0:0,y0:0,id:s.g.length,eat:0,freeze:0,pool:-1},busy=i=>s.g.some(o=>hyp(o.x-mid(s,i)[0],o.y-mid(s,i)[1])<110);let i=-1;
  if(k==='paddle'){if(!s.pool.length)return null;g.pool=0;const L=s.pool.slice().sort((a,b)=>b.length-a.length)[0].filter(q=>s.t[q]===0);i=L[Math.floor(rnd(s)*L.length)];g.way=[L[0],L[L.length-1],L[Math.min(L.length-1,4)]]}
  else if(k==='peek'){i=freeSpot(s,q=>D[q]>7&&s.sf[q]<3&&!busy(q)&&s.t[q-1]===0&&s.t[q+1]===0&&s.t[q-s.W]===0&&s.t[q+s.W]===0&&s.t[q-s.W-1]===0&&s.t[q+s.W+1]===0)}
  else{const m=s.f<2?6:8;i=freeSpot(s,q=>D[q]>m&&!busy(q)&&s.sf[q]!==3);if(i<0)i=freeSpot(s,q=>D[q]>4)}
  if(i<0)return null;[g.x,g.y]=mid(s,i);
  if(k==='waltz'){g.a=(rint(s,0,3)+.5)*Math.PI/2+(rnd(s)-.5)*.3}
  else if(!g.way.length&&k!=='peek'&&k!=='tag'){/* a round through three or four places, some of them by a boiler */const w=[i];for(let n=rint(s,2,3);n>0;n--){let j=-1;if(rnd(s)<.55&&s.boil.length){const b=pick(s,s.boil);j=(b.ty+1)*s.W+b.tx;if(D[j]<5||s.t[j]!==0)j=-1}if(j<0)j=freeSpot(s,q=>D[q]>4&&s.sf[q]!==3);if(j>=0&&!w.includes(j))w.push(j)}g.way=w}
  g.x0=g.x;g.y0=g.y;g.a0=g.a;return g}
function mkBoss(s,k){const g={k,boss:1,x:s.gx[0],y:s.gx[1],x0:s.gx[0],y0:s.gx[1],a:Math.PI/2,a0:Math.PI/2,st:'rest',al:0,wi:0,way:[],wait:1,doze:0,gone:0,lose:0,lx:0,ly:0,v:0,ph:0,q:-1,qx:0,qy:0,qt:0,id:0,eat:0,freeze:0,t:0};
  if(k==='gravy'){g.arm=.6;g.dir=1}if(k==='tide'){s.high=0;g.t=0}if(k==='maestro'){g.loud=1;g.t=6}if(k==='nethers'){g.sense='eye';g.way=[[9,14],[3,10],[4,4],[14,4],[15,10]].map(([a,b])=>b*s.W+a)}return g}

const say=(s,k,o={})=>{o.k=k;s.ev.push(o)};
/* a noise: everybody who can hear within r*ear goes to look */
function noise(s,x,y,r,kind='step'){if(r<=0)return;if(s.boss&&s.boss.k==='maestro'&&s.boss.loud)r=0;say(s,'noise',{x,y,r,kind});if(r<=0)return;for(const g of s.g){let e=earOf(s,g);if(kind==='call')e=g.boss||g.k==='peek'?0:2000;if(!e||g.gone||g.doze>0||g.freeze>0)continue;if(hyp(g.x-x,g.y-y)<r+e)heard(s,g,x,y)}}
const earOf=(s,g)=>g.k==='nethers'&&g.sense!=='ear'||g.k==='maestro'&&g.loud?0:info(g.k).ear;
function heard(s,g,x,y){if(g.k==='duchess'){if(g.st==='rest'){g.st='aim';g.t=1.3;g.lx=x;g.ly=y;g.a=Math.atan2(y-g.y,x-g.x);say(s,'aim',{x:g.x,y:g.y})}return}
  if(g.k==='waltz'||g.k==='tag'||g.k==='snoot'||g.k==='paddle'||g.k==='peek'||g.k==='gravy'||g.k==='tide')return;
  if(g.st==='chase'){if(g.k==='harka'||g.k==='maestro'||g.k==='nethers'&&g.sense==='ear'){g.lx=x;g.ly=y;g.lose=0}return}
  if(g.st!=='heard'){g.st='heard';g.freeze=.32;say(s,'huh',{x:g.x,y:g.y,g:g.id})}g.lx=x;g.ly=y;g.lose=0;g.q=-1}
function hidden(s,g){const p=s.p;if(p.in>=0||p.hid)return!(p.seenBy&&p.seenBy.includes(g.id));if(p.sheet>0&&p.v<8)return true;return s.d.still&&p.v<8&&p.st>.35}
const safe=s=>at(s,s.p.x,s.p.y)===5;
function sees(s,g,R,half){const p=s.p;if(s.calm>0||safe(s)||hidden(s,g))return false;R*=s.d.vis*(MOD[s.cur.mod].vis||1)*(s.f<1?Math.max(.25,.6-.12*s.lostC):s.f<2?.8:1);const dx=p.x-g.x,dy=p.y-g.y,d=hyp(dx,dy);if(d>R)return false;if(half<3&&d>14&&Math.abs(angd(Math.atan2(dy,dx),g.a))>half)return false;return los(s,g.x,g.y,p.x,p.y)}
const reachOf=(s,g,see)=>(see+hard(s.f)*1.2)*s.d.vis*(MOD[s.cur.mod].vis||1)*(s.f<1?Math.max(.25,.6-.12*s.lostC):s.f<2?.8:1);
const inLight=(s,x,y)=>s.lit[cell(s,x,y)]>0;
/* walk towards a tile or point along the shortest way, cutting corners when the way is clear */
function clearLine(s,x0,y0,x1,y1,m){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/12),nx=-(y1-y0)/(d||1)*10,ny=(x1-x0)/(d||1)*10;for(let i=0;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;for(const q of [-1,1]){const j=cell(s,x+nx*q,y+ny*q);if(m==='w'?!isWater(s,j)||solidG(s.t[j]):solidG(s.t[j])||s.no&&s.no[j])return false}}return true}
function go(s,g,tx,ty,v,dt,m='g'){let i=cell(s,tx,ty);const ok=j=>m==='w'?isWater(s,j)&&s.t[j]===0:s.t[j]===0&&!(s.no&&s.no[j]);
  if(!ok(i)){/* the target itself cannot be stood on: aim for the nearest place beside it */let b=-1,bd=1e9;const cx=i%s.W,cy=Math.floor(i/s.W);for(let r=1;r<4&&b<0;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const a=cx+x,c=cy+y;if(a<0||c<0||a>=s.W||c>=s.H)continue;const j=c*s.W+a;if(ok(j)){const q=mid(s,j),d=hyp(q[0]-tx,q[1]-ty)+hyp(q[0]-g.x,q[1]-g.y)*.05;if(d<bd){bd=d;b=j}}}if(b<0)return true;i=b;[tx,ty]=mid(s,i)}
  g.qt-=dt;if(g.q!==i||g.qt<=0){g.q=i;g.qt=.12;const F=field(s,i,m),c=cell(s,g.x,g.y);let cur=c;if(F[c]<0){/* pushed off the walkable part: step to the nearest good tile */let b=-1,bd=1e9;for(let j=0;j<F.length;j++)if(F[j]>=0){const q=mid(s,j),d=hyp(q[0]-g.x,q[1]-g.y);if(d<bd){bd=d;b=j}}if(b<0||bd>90){g.v=0;return true}[g.qx,g.qy]=mid(s,b)}
    else{let far=null;for(let n=0;n<7&&F[cur]>0;n++){let b=cur;for(const j of [cur-1,cur+1,cur-s.W,cur+s.W])if(j>=0&&j<F.length&&F[j]>=0&&F[j]<F[b])b=j;if(b===cur)break;cur=b;const q=mid(s,cur);if(!far||clearLine(s,g.x,g.y,q[0],q[1],m))far=q;else break}
      if(F[c]<=1&&clearLine(s,g.x,g.y,tx,ty,m)||!far)far=[tx,ty];[g.qx,g.qy]=far}}
  const dx=g.qx-g.x,dy=g.qy-g.y,d=hyp(dx,dy),st=v*dt;if(d>.5){const a=Math.atan2(dy,dx),da=angd(a,g.a);g.a+=clamp(da,-dt*7,dt*7);const k=Math.min(d,st);g.x+=dx/d*k;g.y+=dy/d*k;g.v=v}else{g.v=0;g.qt=0}
  return hyp(tx-g.x,ty-g.y)<6}
function round(s,g,v,dt){if(g.wait>0){g.wait-=dt;g.v=0;/* a slow look about while waiting */if(g.way.length>1&&info(g.k).see)g.a+=Math.sin(s.T*1.7+g.id*2)*dt*.9;return}if(!g.way.length)return;const[x,y]=mid(s,g.way[g.wi%g.way.length]);if(go(s,g,x,y,v,dt,g.k==='paddle'?'w':'g')){g.wi++;g.wait=.7+rnd(s)*1.1}}
function spot(s,g){if(g.st==='chase')return;g.st='chase';g.al=1;g.freeze=.65;g.lose=0;g.lx=s.p.x;g.ly=s.p.y;s.chased++;say(s,'spot',{x:g.x,y:g.y,g:g.id});if(s.d.dart)s.p.dart=2;
  if(s.help&&s.help.k==='crumpet'&&!s.barked){s.barked=1;s.help.bark=4;s.help.gx=g.id;say(s,'bark',{x:s.help.x,y:s.help.y})}}
/* after a few failed runs in a wing its guests get warm milk: a little slower each time */
const milk=(S,f)=>f<25?clamp(S.fail[Math.floor(f/5)]||0,0,5)*.075:0,pace=s=>.78*(1-milk(s.S,s.f))*(1-.07*Math.min(4,s.lostC))*(s.bell>=0?1.12:1)*(1+Math.max(0,hard(s.f)-24)*.006)*(s.f<3&&!s.S.open?.9:1),notes=(s,k)=>s.S.note[k]||0,slow=(s,g)=>notes(s,g.k)>1?.88:1;
function chase(s,g,dt,R,v){const p=s.p,see=sees(s,g,R*1.35,4);if(see||g.lose<.45&&!hidden(s,g)&&!safe(s)){g.lx=p.x;g.ly=p.y}if(see)g.lose=0;else g.lose+=dt;const near=go(s,g,g.lx,g.ly,v,dt);if(safe(s)&&g.lose>.2||g.lose>2.6*s.d.lull||near&&g.lose>.7){g.st='look';g.wait=1.5;g.al=.5;say(s,'gave',{x:g.x,y:g.y,g:g.id})}}
/* the watchers: see, wonder, chase, give up */
function watcher(s,g,dt,o={}){const G=info(g.k),R=(o.see||G.see)+hard(s.f)*1.2,sp=pace(s)*slow(s,g),run=(G.run+hard(s.f)*.8)*sp;const lit=!o.light||inLight(s,s.p.x,s.p.y)||hyp(s.p.x-g.x,s.p.y-g.y)<46,see=G.half&&!o.blind&&lit&&sees(s,g,R,G.half);
  if(g.st==='chase'){if(o.light&&!lit&&g.lose<1){g.lose+=dt*.6}chase(s,g,dt,R,run);return}
  if(see){const d=hyp(s.p.x-g.x,s.p.y-g.y);g.al+=dt/((.6+1*d/R)*(1-.3*Math.min(1,hard(s.f)/25))*(s.f<2?1.7:1));if(g.st!=='see'&&g.st!=='heard'){g.back=g.st;g.st='see';say(s,'hm',{x:g.x,y:g.y,g:g.id})}g.a+=clamp(angd(Math.atan2(s.p.y-g.y,s.p.x-g.x),g.a),-dt*2.2,dt*2.2);g.v=0;if(g.al>=1){spot(s,g);if(g.pal!=null&&s.g[g.pal]&&!s.g[g.pal].gone&&s.g[g.pal].doze<=0){spot(s,s.g[g.pal]);s.chased--}}return}
  g.al=Math.max(0,g.al-dt*.45);if(g.st==='see'){if(g.al<.55){g.st='heard';g.lose=0;g.lx=s.p.x;g.ly=s.p.y}return}
  if(g.st==='heard'){g.lose+=dt;const v=(G.walk*1.25+14)*sp;if(go(s,g,g.lx,g.ly,v,dt)||g.lose>7){g.st='look';g.wait=1.8}return}
  if(g.st==='look'){g.wait-=dt;g.v=0;g.a+=Math.sin(s.T*3+g.id)*dt*2.4;if(g.wait<=0){g.st='walk';g.wait=0}return}
  round(s,g,G.walk*sp,dt)}
function earOnly(s,g,dt,home){const G=info(g.k),sp=pace(s)*slow(s,g);if(g.st==='heard'||g.st==='chase'){g.lose+=dt;const v=(G.run+hard(s.f)*.7)*sp;g.al=1;if(go(s,g,g.lx,g.ly,v,dt)||g.lose>5){g.st='look';g.wait=1.7}return}g.al=Math.max(0,g.al-dt);if(g.st==='look'){g.wait-=dt;g.v=0;g.a+=Math.sin(s.T*3+g.id)*dt*2;if(g.wait<=0){g.st='walk';g.wait=0}return}if(home)home();else round(s,g,G.walk*sp,dt)}
function follow(s,g,dt,v){/* along the footprints: from the one at hand to the next younger one */let b=null,bd=1e9;for(const f of s.trail){const d=hyp(f.x-g.x,f.y-g.y);if(d<130&&f.n>(g.fn||0)&&(d<62||los(s,g.x,g.y,f.x,f.y))&&d<bd){bd=d;b=f}}if(!b&&g.fn){for(const f of s.trail)if(f.n>g.fn&&f.n<=g.fn+6){b=f;break}}if(!b){if(g.fn)say(s,'gave',{x:g.x,y:g.y,g:g.id});g.fn=0;g.al=Math.max(0,g.al-dt);return false}
  if(!g.fn)say(s,'sniff',{x:g.x,y:g.y,g:g.id});g.al=1;if(go(s,g,b.x,b.y,v,dt)||bd<16)g.fn=b.n;return true}
const MOVE={
 nodd:(s,g,dt)=>watcher(s,g,dt),pym:(s,g,dt)=>watcher(s,g,dt),blink:(s,g,dt)=>watcher(s,g,dt,{light:1}),harka:(s,g,dt)=>earOnly(s,g,dt),
 tag:(s,g,dt)=>{const p=s.p,see=sees(s,g,330,4);if(see){g.lx=p.x;g.ly=p.y;g.lose=0;if(!g.on){g.on=1;say(s,'hm',{x:g.x,y:g.y,g:g.id})}}else if(g.on){g.lose+=dt;if(g.lose>2.5||hidden(s,g)){g.on=0;g.al=0}}g.al=g.on?1:0;if(g.on&&p.v>12)go(s,g,g.lx,g.ly,p.v*.8*pace(s)*slow(s,g),dt);else g.v=0},
 snoot:(s,g,dt)=>{const sp=pace(s)*slow(s,g);if(!follow(s,g,dt,(GUEST.snoot.run+hard(s.f)*.5)*sp))round(s,g,GUEST.snoot.walk*sp,dt)},
 shiver:(s,g,dt)=>{const sp=pace(s)*slow(s,g),b=s.last;if(g.st==='chase'){const hx=b?b.x:g.x0,hy=b?b.y:g.y0;chase(s,g,dt,120,GUEST.shiver.run*sp);if(hyp(g.x-hx,g.y-hy)>210&&g.st==='chase'){g.st='look';g.wait=1;g.al=0}return}if(sees(s,g,GUEST.shiver.see,4)){g.al+=dt/.5;if(g.al>=1)return spot(s,g)}else g.al=Math.max(0,g.al-dt);if(g.st==='look'){g.wait-=dt;g.v=0;if(g.wait<=0)g.st='walk';return}
   if(b){if(go(s,g,b.x+14,b.y+2,GUEST.shiver.walk*1.15*sp,dt)){g.v=0;g.a=-Math.PI/2;g.warm=1}else g.warm=0}else round(s,g,GUEST.shiver.walk*.8*sp,dt)},
 waltz:(s,g,dt)=>{if(g.band&&s.boss&&!s.boss.loud){g.v=0;return}const v=(GUEST.waltz.walk+hard(s.f)*.8)*pace(s)*slow(s,g);let dx=Math.cos(g.a),dy=Math.sin(g.a);const bad=(x,y)=>{for(const[a,b]of[[-12,-12],[12,-12],[-12,12],[12,12]]){const j=cell(s,x+a,y+b);if(solidG(s.t[j])||s.no&&s.no[j])return true}return false};const nx=g.x+dx*v*dt,ny=g.y+dy*v*dt,hx=bad(nx,g.y),hy=bad(g.x,ny);if(hx)dx=-dx;if(hy)dy=-dy;if(!hx&&!hy&&bad(nx,ny)){dx=-dx;dy=-dy}g.a=Math.atan2(dy,dx);if(hx||hy){/* a tiny turn, so that no line repeats for ever */g.a+=(rnd(s)-.5)*.16;say(s,'turn',{x:g.x,y:g.y})}else{if(!bad(nx,ny)){g.x=nx;g.y=ny}}g.v=v},
 paddle:(s,g,dt)=>{const p=s.p,i=cell(s,p.x,p.y),c=cell(s,g.x,g.y),sp=pace(s)*slow(s,g),wet=isWater(s,i)&&s.calm<=0&&field(s,i,'w')[c]>=0;if(wet){if(!g.on){g.on=1;g.freeze=.25;say(s,'splash',{x:g.x,y:g.y,g:g.id})}g.al=1;go(s,g,p.x,p.y,(GUEST.paddle.run+hard(s.f)*.5)*sp,dt,'w');if(hyp(p.x-g.x,p.y-g.y)<60){const d=hyp(p.x-g.x,p.y-g.y)||1,k=Math.min(d,GUEST.paddle.run*dt*.5),x=g.x+(p.x-g.x)/d*k,y=g.y+(p.y-g.y)/d*k;if(isWater(s,cell(s,x,y))){g.x=x;g.y=y}}}else{g.on=0;g.al=Math.max(0,g.al-dt*1.5);round(s,g,GUEST.paddle.walk*sp,dt)}},
 peek:(s,g,dt)=>{g.t=(g.t||0)+dt;const c=g.t%6.4;const ph=c<3.6?0:c<4.5?1:2;if(ph!==g.eye){g.eye=ph;if(ph)say(s,ph===1?'stir':'eye',{x:g.x,y:g.y});g.told=0}if(ph===2&&!g.told&&c>4.7&&s.p.v>14&&sees(s,g,GUEST.peek.see*(notes(s,'peek')>1?.88:1),4)){g.told=1;s.chased++;say(s,'call',{x:g.x,y:g.y});noise(s,s.p.x,s.p.y,420,'call')}g.al=ph===2?1:ph===1?.5:0},
 duchess:(s,g,dt)=>{g.t-=dt;if(g.st==='aim'){g.v=0;if(g.t<=0){g.st='roll';g.t=3.2;say(s,'roll',{x:g.x,y:g.y})}}
   else if(g.st==='roll'){const v=info(g.k).run*(1+.06*s.boil.filter(b=>b.on).length),nx=g.x+Math.cos(g.a)*v*dt,ny=g.y+Math.sin(g.a)*v*dt;g.v=v;let hit=0;for(let k=0;k<12;k++){const a=k/12*TAU,x=nx+Math.cos(a)*24,y=ny+Math.sin(a)*20,q=at(s,x,y);if(q===6){for(const p of s.props)if(p.k==='crate'&&!p.gone&&hyp(p.x-x,p.y-14-y)<72){p.gone=1;s.t[p.ty*s.W+p.tx]=0;say(s,'crash',{x:p.x,y:p.y})}s.fc.clear();relight(s);hit=1}else if(q!==0&&q!==3)hit=1}if(hit||g.t<=0){g.st='dizzy';g.t=3.4;g.v=0;say(s,'bump',{x:g.x,y:g.y})}else{g.x=nx;g.y=ny}}
   else if(g.st==='dizzy'){if(g.t<=0){g.st='home';g.t=1}}else if(g.st==='home'){/* the bed drifts back to the middle of the hall */const near=hyp(g.x-g.x0,g.y-g.y0)<8;if(near||g.t<-7){g.st='rest';g.v=0}else go(s,g,g.x0,g.y0,72,dt);if(g.t<.2&&g.t>-6.9)g.st==='home'&&(g.soft=1)}else g.v=0;g.al=g.st==='aim'||g.st==='roll'?1:0},
 gravy:(s,g,dt)=>{for(const b of s.bait)if(b.k==='biscuit'&&!b.gone&&hyp(b.x-g.x,b.y-g.y)<250){b.gone=1;g.eat=6;say(s,'eat',{x:g.x,y:g.y})}if(g.eat>0){g.eat-=dt;g.al=0;return}g.al=.6;const n=s.boil.filter(b=>b.on).length;if(n!==g.n){g.n=n;if(n)g.dir*=-1}g.arm=(g.arm+g.dir*(.42+.035*n)*(1-milk(s.S,s.f)*2)*dt)%TAU;const p=s.p;if(s.calm<=0&&!p.hid&&p.in<0&&!safe(s)&&!(p.sheet>0&&p.v<8)){const dx=p.x-g.x,dy=p.y-g.y;for(const a of [g.arm,g.arm+Math.PI]){const al=dx*Math.cos(a)+dy*Math.sin(a),pr=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(al>20&&al<214&&pr<12)return caught(s,g)}}},
 maestro:(s,g,dt)=>{g.t-=dt;if(g.t<=0){g.loud=g.loud?0:1;g.t=g.loud?5.6:4.2;say(s,g.loud?'loud':'quiet',{x:g.x,y:g.y});if(g.loud&&g.st!=='chase'){g.st='walk'}}if(g.loud){g.al=0;if(g.st!=='walk')g.st='walk';if(!go(s,g,g.x0,g.y0,140,dt)){}else{g.v=0;g.a=Math.PI/2}return}earOnly(s,g,dt,()=>{if(go(s,g,g.x0,g.y0,60,dt)){g.v=0;g.a=Math.PI/2}})},
 tide:(s,g,dt)=>{g.t+=dt;const c=g.t%17,h=c>8.5&&c<16.5?1:0,w=c>6.4&&c<=8.5?1:0;if(w!==g.warn){g.warn=w;if(w)say(s,'gurgle',{})}if(h!==s.high){s.high=h;s.fc.clear();say(s,h?'high':'low',{})}const p=s.p,i=cell(s,p.x,p.y),me=cell(s,g.x,g.y);g.al=0;if(!isWater(s,me)){g.v=0;g.stuck=1;return}g.stuck=0;const F=field(s,me,'w'),v=info('tide');if(isWater(s,i)&&F[i]>=0&&s.calm<=0){g.al=1;go(s,g,p.x,p.y,v.run+6*s.boil.filter(b=>b.on).length,dt,'w')}else{/* drifts to the water nearest the porter */g.wait-=dt;if(g.wait<=0){g.wait=.7;let b=me,bd=1e9;for(let j=0;j<F.length;j++)if(F[j]>=0){const[q,z]=mid(s,j),d=hyp(q-p.x,z-p.y);if(d<bd){bd=d;b=j}}g.dr=b}const[x,y]=mid(s,g.dr??me);if(go(s,g,x,y,v.walk,dt,'w'))g.v=0}},
 nethers:(s,g,dt)=>{const n=s.boil.filter(b=>b.on&&!b.big).length,se=['eye','ear','nose'][n%3];if(se!==g.sense){g.sense=se;g.st='look';g.wait=1.6;g.al=0;g.fn=0;say(s,'sense',{x:g.x,y:g.y,to:se})}if(se==='eye')watcher(s,g,dt);else if(se==='ear')earOnly(s,g,dt);else if(!follow(s,g,dt,96*pace(s)))round(s,g,info(g.k).walk,dt)}};
/* does touching this guest right now mean bed? */
function grabs(g){if(g.k==='gravy')return false;if(g.k==='duchess')return g.st==='roll';if(g.k==='peek')return false;if(GUEST[g.k]&&GUEST[g.k].touch||g.k==='tide')return true;if(g.k==='nethers'&&g.sense==='nose')return true;return g.st==='chase'||(g.k==='harka'||g.k==='maestro'||g.k==='nethers'&&g.sense==='ear')&&g.st==='heard'}
function caught(s,g){const p=s.p;if(s.calm>0||s.over||p.tuck>0)return;if(s.d.pillow&&!s.pillow){s.pillow=1;g.doze=5;g.t=0;g.st=g.k==='duchess'?'dizzy':'walk';g.al=0;s.calm=1.2;say(s,'pillow',{x:g.x,y:g.y});return}
  s.lostC++;s.S.caught++;/* the very first landing is for learning */if(s.f)s.r.candles--;p.tuck=1;p.streak=0;say(s,'caught',{x:p.x,y:p.y,g:g.k,left:s.r.candles,free:s.f?0:1});if(s.r.candles<=0){s.over=2;return}
  s.over=3}
/* after the bedtime scene: back in the lift, guests back where they began */
function getUp(s){if(s.over!==3)return;const p=s.p;s.way=null;s.over=0;p.tuck=0;p.x=s.lift.x;p.y=s.lift.y;p.v=0;p.in=-1;p.hid=0;p.socks=p.sheet=p.dart=0;p.missT=0;s.calm=2.5;s.trail=[];for(const g of s.g){g.x=g.x0;g.y=g.y0;g.a=g.a0??g.a;g.st=g.boss?'rest':'walk';g.al=0;g.wi=0;g.wait=.5;g.on=0;g.fn=0;g.freeze=0;g.q=-1;g.lose=0;if(g.k==='maestro')g.st='walk'}for(const b of s.boil)b.hold=-1;if(s.help){s.help.x=p.x+16;s.help.y=p.y;s.help.b=-1}if(s.bell>=0)done(s)}
function done(s,late){if(s.over)return;s.over=1;const st=1|(s.chased?0:2)|(s.ret||s.boss&&!s.lostC?4:0);s.st=st;s.late=late?1:0;say(s,'done',{st,late:late?1:0})}

function lightUp(s,b){b.on=1;s.last=b;s.S.lit++;const n=s.boil.filter(q=>!q.on).length;earn(s,(b.big?20:2)*valOf(s.f)+s.d.gold,b.x,b.y,1);say(s,'lit',{x:b.x,y:b.y,i:b.i,left:n,big:b.big});relight(s);if(s.d.hush)s.hushT=6;if(s.d.doze)sleepy(s,b.x,b.y,200,4);
  if(!n){const F=field(s,(s.lift.ty+1)*s.W+s.lift.tx,'p'),d=Math.max(4,F[cell(s,s.p.x,s.p.y)]);s.bell0=s.bell=Math.max(9,d*TS/112+7+s.d.bell+(MOD[s.cur.mod].bell||0)+(s.f<2?8:0));say(s,'bell',{})}}
function earn(s,n,x,y,q){n=n*s.d.tips*(MOD[s.cur.mod].tip||1);const w=Math.floor(n)+(rnd(s)<n%1?1:0);s.tips+=w;if(!q)say(s,'tip',{x,y,n:w});else say(s,'pay',{x,y,n:w});return w}
function sleepy(s,x,y,r,t){let n=0;for(const g of s.g)if(!g.gone&&!g.boss&&hyp(g.x-x,g.y-y)<r){g.doze=t;g.st='walk';g.al=0;g.on=0;n++;say(s,'doze',{x:g.x,y:g.y})}return n}
function stoke(s,b,o){const w=hw(s,b);if(o<=w){const pf=o<=w*.36,n=pf?2:1;b.got=Math.min(b.need,b.got+n);s.p.streak++;b.hot=1;say(s,'stoke',{x:b.x,y:b.y,i:b.i,pf:pf?1:0,n:b.got,of:b.need,c:s.p.streak});if(pf&&s.d.chain)for(const q of s.boil)if(q!==b&&!q.on&&!q.big&&q.got<q.need-1){q.got++;say(s,'share',{x:q.x,y:q.y})}
    if(b.got>=b.need)lightUp(s,b);else{if(b.big&&b.got%3<n){b.k=['dial','press','rings','swing'][Math.floor(b.got/3+1)%4];b.ph=0;b.hold=-1}zone(s,b)}return 1}return 0}
function missed(s,b){b.miss++;s.p.streak=0;s.p.lock=.38;b.hold=-1;const quiet=s.d.free&&b.miss===1;say(s,'miss',{x:b.x,y:b.y,i:b.i,quiet:quiet?1:0});if(!quiet)noise(s,b.x,b.y,T.nMiss*s.d.miss*(s.f<2?.8:1),'miss')}
const ready=(s,b)=>!b.on&&(!b.big||s.boil.every(q=>q.on||q.big));
/* the crate within reach, for knocking with a key */const nearCrate=s=>s.p.in>=0?null:s.props.find(q=>q.k==='crate'&&!q.gone&&hyp(q.x-s.p.x,q.y-s.p.y)<70)||null;
function knock(s){const p=s.p;p.a=-Math.PI/2;say(s,'knock',{x:p.x,y:p.y-30});noise(s,p.x,p.y,360,'ring')}
function nearBoiler(s){const p=s.p;if(p.in>=0||p.hid)return null;let b=null,bd=T.near;for(const q of s.boil){if(!ready(s,q))continue;const d=hyp(q.x-p.x,(q.y-p.y)*1.1);if(d<bd){bd=d;b=q}}return b}

function useItem(s,i){const r=s.r,k=r.items[i],p=s.p;if(!k||s.over)return 0;if(k==='whistle'){if(p.whis>0)return 0;p.whis=10}
  if(k==='clock')s.bait.push({k,x:p.x,y:p.y,t:0});else if(k==='biscuit')s.bait.push({k,x:p.x,y:p.y,t:0});else if(k==='socks')p.socks=9;else if(k==='box'){sleepy(s,p.x,p.y,210,5)}else if(k==='sheet')p.sheet=8;else if(k==='chute'){s.way=null;p.x=s.lift.x;p.y=s.lift.y;p.in=-1;p.hid=0;s.calm=1.2}else if(k==='whistle')s.bait.push({k,x:p.x,y:p.y,t:0});
  if(k!=='whistle')r.items.splice(i,1);say(s,'use',{it:k,x:p.x,y:p.y});return 1}
function openCase(s){const S=s.S,c=s.case;c.open=1;s.cur.cg=1;S.cases++;const noP=POST.every((_,i)=>S.post[i]),noH=HAT.every((_,i)=>S.hats[i]);let k,q=rnd(s);if(S.casePity>=2&&!(noP&&noH))q=CASE.tips+CASE.item+q*(CASE.post+CASE.hat);k=q<CASE.tips?'tips':q<CASE.tips+CASE.item?'item':q<CASE.tips+CASE.item+CASE.post?'post':'hat';
  if(k==='post'&&noP)k=noH?'tips':'hat';if(k==='hat'&&noH)k=noP?'tips':'post';if(k==='item'&&s.r.items.length>=slots(S,s.r))k='tips';S.casePity=k==='tips'||k==='item'?S.casePity+1:0;const o={x:c.x,y:c.y,w:k};
  if(k==='tips')o.n=earn(s,15*valOf(s.f),c.x,c.y,1);else if(k==='item'){o.it=pick(s,IK);addItem(S,s.r,o.it)}else if(k==='post'){o.i=POST.findIndex((_,i)=>!S.post[i]);S.post[o.i]=1}else{const l=HAT.map((_,i)=>i).filter(i=>!S.hats[i]);o.i=pick(s,l);S.hats[o.i]=1}say(s,'case',o)}

/* ---------- walking by taps: a tap says where to, and this finds the way ---------- */
/* the shortest way, but round creaky boards and water when that costs little */
const liftWall=(s,a,b)=>s.t[b]===5&&b===a+s.W||s.t[a]===5&&b===a-s.W,dear=(s,i)=>s.sf[i]===2&&s.t[i]===0?3:isWater(s,i)?1.2:0;
/* the porter is careful too: round a guest who is near, and not through a look that can be seen on the floor */
function care(s){const D=new Float32Array(s.t.length),G=s.g.filter(g=>!g.gone&&g.doze<=0&&g.k!=='gravy');for(const g of G){const see=G_see(s,g),half=info(g.k).half,R=Math.max(74,see);const x0=Math.max(0,Math.floor((g.x-R)/TS)),x1=Math.min(s.W-1,Math.floor((g.x+R)/TS)),y0=Math.max(0,Math.floor((g.y-R)/TS)),y1=Math.min(s.H-1,Math.floor((g.y+R)/TS));
  for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){const i=b*s.W+a,x=(a+.5)*TS,y=(b+.5)*TS,d=hyp(x-g.x,y-g.y);if(d<74)D[i]+=6;else if(d<see&&(half>3||Math.abs(angd(Math.atan2(y-g.y,x-g.x),g.a))<half+.15)&&(g.k!=='blink'||s.lit[i])&&los(s,g.x,g.y,x,y))D[i]+=5}}return D}
const G_see=(s,g)=>{const G=info(g.k);return g.k==='peek'||g.k==='tag'||g.k==='nethers'&&g.sense!=='eye'?0:G.half?reachOf(s,g,G.see):0};
function wayTo(s,to,D){const N=s.t.length,C=new Float64Array(N).fill(1e9),P=new Int32Array(N).fill(-1),from=cell(s,s.p.x,s.p.y),Q=[from];C[from]=0;while(Q.length){let b=0;for(let i=1;i<Q.length;i++)if(C[Q[i]]<C[Q[b]])b=i;const i=Q[b];Q[b]=Q[Q.length-1];Q.pop();if(i===to)break;for(const j of [i-1,i+1,i-s.W,i+s.W]){if(j<0||j>=N||solidP(s.t[j])||liftWall(s,i,j))continue;const n=C[i]+1+dear(s,j)+(D?D[j]:0);if(n<C[j]){if(C[j]>=1e9)Q.push(j);C[j]=n;P[j]=i}}}
  if(C[to]>=1e9)return null;const p=[];for(let i=to;i!==from&&i>=0;i=P[i])p.unshift(i);return p}
/* can the porter walk straight from here to there? */
function straight(s,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/8),nx=-(y1-y0)/(d||1)*(T.r+1),ny=(x1-x0)/(d||1)*(T.r+1);let last=cell(s,x0,y0);for(let i=1;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k,c=cell(s,x,y);if(c!==last){const A=s.t[last]===5,B=s.t[c]===5;if(A!==B&&(A?c-last:last-c)!==s.W||dear(s,c)&&c!==cell(s,x1,y1))return false;last=c}for(const q of [-1,1])if(solidP(at(s,x+nx*q,y+ny*q)))return false}return true}
/* what lies under a tap, in the order a person would mean it */
function aim(s,X,Y){const p=s.p,l=s.lift,cr=s.props.filter(q=>q.k==='crate'&&!q.gone);
  if(cr.length){const x0=Math.min(...cr.map(q=>q.x)),x1=Math.max(...cr.map(q=>q.x)),y1=Math.max(...cr.map(q=>q.y));/* crates, or what is behind them: go and knock */if(X>x0-26&&X<x1+26&&Y<y1+8&&(Y>y1-80||Y>y1-215&&s.boil.some(b=>!b.on&&Math.abs(b.x-X)<70&&b.y<y1&&field(s,cell(s,s.lift.x,s.lift.y+TS),'p')[cell(s,b.x,b.y)]<0)))return{k:'knock',x:clamp(X,x0,x1),y:y1+30}}
  for(const b of s.boil)if(ready(s,b)&&Math.abs(X-b.x)<34&&Y>b.ty*TS-66&&Y<b.y+20)return{k:'boil',x:b.x,y:b.y+3};
  if(s.lost&&s.lost.held)for(const g of s.g)if(g.k===s.lost.k&&!g.gone&&Math.abs(X-g.x)<32&&Y>g.y-84&&Y<g.y+18)return{k:'guest',g,x:g.x,y:g.y};
  for(const q of [s.lost&&!s.lost.held&&!s.lost.done?s.lost:0,s.case&&!s.case.open?s.case:0,...s.pick])if(q&&hyp(X-q.x,Y-q.y)<24)return{k:'thing',x:q.x,y:q.y};
  for(let i=0;i<s.props.length;i++){const q=s.props[i];if(q.gone)continue;if(q.k==='ward'&&Math.abs(X-q.x)<25&&Y>q.y-80&&Y<q.y+10)return q.lock?{k:'thing',x:q.x,y:(q.ty+1.4)*TS}:{k:'ward',w:i,x:q.x,y:(q.ty+1)*TS+14};
    if(q.k==='table'&&X>q.tx*TS-4&&X<(q.tx+q.w)*TS+4&&Y>q.ty*TS-8&&Y<(q.ty+1)*TS+5)return{k:'table',x:clamp(X,(q.tx+.5)*TS,(q.tx+q.w-.5)*TS),y:(q.ty+.5)*TS}}
  if(Math.abs(X-l.x)<54&&Y>l.ty*TS-56&&Y<(l.ty+1)*TS+6)return{k:'lift',x:l.x,y:l.y};
  return{k:'spot',x:X,y:Y}}
/* the nearest place to stand to a point, a little off the walls */
function footing(s,X,Y){const D=field(s,cell(s,s.lift.x,s.lift.y+TS),'p');let b=-1,bd=1e9;const c=cell(s,X,Y);if(D[c]>=0&&X>0&&Y>0&&X<s.W*TS&&Y<s.H*TS)b=c;else for(let i=0;i<D.length;i++)if(D[i]>=0){const q=mid(s,i),d=hyp(q[0]-X,q[1]-Y);if(d<bd){bd=d;b=i}}
  const x0=b%s.W*TS,y0=Math.floor(b/s.W)*TS,m=j=>solidP(s.t[j])?T.r+2:1;return[clamp(X,x0+m(b-1),x0+TS-m(b+1)),clamp(Y,y0+m(b-s.W),y0+TS-m(b+s.W))]}
function order(s,X,Y,run){const p=s.p;if(s.over)return'';if(p.in<0&&s.way&&Math.abs(X-p.x)<20&&Y>p.y-42&&Y<p.y+12){s.way=null;return'stop'}
  const o=aim(s,X,Y);o.run=run?1:0;o.t=0;o.n=0;if(o.k==='spot')[o.x,o.y]=footing(s,X,Y);if(p.in>=0&&o.k==='ward'&&o.w===p.in)return'';o.p=p.in>=0?null:wayTo(s,cell(s,o.x,o.y),care(s));if(!o.p&&p.in<0){return''}s.way=o;return o.k}
/* the next step along the way, as a direction. In a hurry the porter runs without being told. */
const hurry=s=>s.bell>=0||s.g.some(g=>!g.gone&&g.doze<=0&&(g.st==='chase'||g.st==='aim'||g.st==='roll'||g.on&&g.k==='paddle')&&hyp(g.x-s.p.x,g.y-s.p.y)<330);
function steer(s,i,dt){const w=s.way,p=s.p;if(!w||s.over)return i;if(p.in>=0){if(w.k==='ward'&&w.w===p.in){s.way=null;return i}i.my=1;w.p=null;return i}
  if(w.k==='guest'){if(w.g.gone||!s.lost.held){s.way=null;return i}w.re=(w.re||0)-dt;if(w.re<=0){w.re=.25;const g=w.g,b=GUEST[g.k].shy?30:0;[w.x,w.y]=footing(s,g.x-Math.cos(g.a)*b,g.y-Math.sin(g.a)*b);w.p=null}}
  if(!w.p){w.p=wayTo(s,cell(s,w.x,w.y),w.k==='guest'?null:care(s));if(!w.p){s.way=null;return i}}
  i.run=!!w.run||hurry(s);const c=cell(s,p.x,p.y);const at_=w.p.indexOf(c);if(at_>=0)w.p.splice(0,at_+1);
  let x=w.x,y=w.y;const d=hyp(x-p.x,y-p.y);if(d<(i.run?6:4)||w.k==='ward'&&w.push){if(w.k==='ward'){w.push=(w.push||0)+dt;if(w.push>1.2){s.way=null;return i}i.mx=clamp((w.x-p.x)/12,-.4,.4);i.my=-1;i.run=false;return i}if(w.k==='knock')knock(s);if(w.k!=='guest')s.way=null;return i}
  if(w.p.length&&!(d<(w.p.length>4?60:150)&&straight(s,p.x,p.y,x,y))){let k=0;for(let n=Math.min(7,w.p.length-1);n>0;n--){const q=mid(s,w.p[n]);if(straight(s,p.x,p.y,q[0],q[1])){k=n;break}}[x,y]=mid(s,w.p[k])}
  const m=hyp(x-p.x,y-p.y)||1;i.mx=(x-p.x)/m;i.my=(y-p.y)/m;
  /* pushed off the way, or against a corner: look for the way again, and give up after a few tries */
  w.t+=dt;if(w.t>.5){if(w.lx!=null&&hyp(w.lx-p.x,w.ly-p.y)<8){w.p=null;if(++w.n>4)s.way=null}else w.n=0;w.lx=p.x;w.ly=p.y;w.t=0}return i}

/* circle against tiles */
function slide(s,p){const l=s.lift,lx=l.tx*TS;/* the lift opens to the front only */if(p.x>lx-4&&p.x<lx+TS*2+4){const e=l.ty*TS;if(p.y>e-T.r&&p.y<e+7)p.y=e-T.r;else if(p.y>=e+7&&p.y<e+14+T.r&&at(s,p.x,p.y)===5)p.y=e+14+T.r}for(let n=0;n<2;n++){const cx=Math.floor(p.x/TS),cy=Math.floor(p.y/TS);for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){const t=x<0||y<0||x>=s.W||y>=s.H?1:s.t[y*s.W+x];if(!solidP(t))continue;const qx=clamp(p.x,x*TS,x*TS+TS),qy=clamp(p.y,y*TS,y*TS+TS),dx=p.x-qx,dy=p.y-qy,d=hyp(dx,dy);if(d>=T.r)continue;if(d>.01){p.x=qx+dx/d*T.r;p.y=qy+dy/d*T.r}else{/* inside: out by the nearest side that is free */const L=[[p.x-x*TS,-1,0],[x*TS+TS-p.x,1,0],[p.y-y*TS,0,-1],[y*TS+TS-p.y,0,1]].filter(q=>!solidP(at(s,(x+.5+q[1])*TS,(y+.5+q[2])*TS))).sort((a,b)=>a[0]-b[0])[0];if(L){p.x+=L[1]*(L[0]+T.r);p.y+=L[2]*(L[0]+T.r)}}}}}
function helper(s,dt){const h=s.help,p=s.p;h.cool-=dt;h.t+=dt;const walk=(x,y,v)=>{const F=field(s,cell(s,x,y),'p'),c=cell(s,h.x,h.y);let tx=x,ty=y;if(F[c]>1){let b=c;for(const j of [c-1,c+1,c-s.W,c+s.W])if(F[j]>=0&&F[j]<F[b])b=j;[tx,ty]=mid(s,b)}else if(F[c]<0){h.x=p.x;h.y=p.y;return true}const dx=tx-h.x,dy=ty-h.y,d=hyp(dx,dy),k=Math.min(d,v*dt);if(d>1){h.x+=dx/d*k;h.y+=dy/d*k;h.a=Math.atan2(dy,dx);h.v=v}return hyp(x-h.x,y-h.y)<10};h.v=0;
  if(h.k==='mabel'){let b=s.boil[h.b];if(!b||b.on){const F_=field(s,cell(s,h.x,h.y),'p'),l=s.boil.filter(q=>!q.on&&!q.big&&F_[cell(s,q.x,q.y)]>=0);if(l.length>(s.boil.length>2?1:0)&&s.T>4){l.sort((a,c)=>hyp(c.x-p.x,c.y-p.y)-hyp(a.x-p.x,a.y-p.y));h.b=l[0].i;b=l[0]}else b=null}if(b){if(walk(b.x-16,b.y+4,70)){h.work=1;if(h.cool<=0){h.cool=3.4;b.got++;say(s,'maid',{x:b.x,y:b.y});if(b.got>=b.need)lightUp(s,b)}}else{h.work=0;h.cool=3.4}return}h.work=0}
  if(h.k==='crumpet'&&h.bark>0){h.bark-=dt;const g=s.g[h.gx];if(g&&g.st==='chase'){const q=s.boil[(h.gx+1)%s.boil.length];g.lx=h.x;g.ly=h.y;g.lose=1;walk(q.x,q.y+8,150);go(s,g,h.x,h.y,90,dt);if(h.bark<=0){g.st='look';g.wait=1.5;g.al=0}return}h.bark=0}
  if(h.k==='button'){let c=null,bd=170;for(const q of s.coin){const d=hyp(q.x-h.x,q.y-h.y);if(d<bd&&hyp(q.x-p.x,q.y-p.y)<230){bd=d;c=q}}if(c){if(walk(c.x,c.y,120)){s.coin.splice(s.coin.indexOf(c),1);earn(s,c.v*(s.bell>=0?2:1),c.x,c.y)}return}}
  if(h.k==='soot'&&h.cool<=0)for(const g of s.g)if(!g.boss&&!g.gone&&g.doze<=0&&hyp(g.x-p.x,g.y-p.y)<78&&(g.st==='chase'||grabs(g))){g.doze=3.5;g.st='walk';g.al=0;g.on=0;h.cool=14;say(s,'purr',{x:g.x,y:g.y});break}
  const d=hyp(p.x-h.x,p.y-h.y);if(p.in>=0){return}if(d>38)walk(p.x,p.y,d>110?190:d>60?130:90)}

/* one step. i: mx,my (-1..1), run, hit (pressed just now), hold (still down), use (pocket number or -1) */
function step(s,i,dt){if(s.over)return;const p=s.p,S=s.S;s.T+=dt;if(s.calm>0)s.calm-=dt;if(s.hushT>0)s.hushT-=dt;for(const k of ['socks','sheet','dart','lock','cool','whis'])if(p[k]>0)p[k]-=dt;if(i.use>=0)useItem(s,i.use);
  const mg=Math.min(1,hyp(i.mx,i.my)),go_=mg>.12;let run=i.run&&go_;const here=at(s,p.x,p.y),wasHid=p.hid;
  /* in a wardrobe */
  if(p.in>=0){p.v=0;p.st+=dt;if(!go_)p.out=1;if(go_&&(p.out||i.my>.5)){const w=s.props[p.in];p.x=w.x;p.y=(w.ty+1)*TS+14;p.in=-1;p.cool=.55;p.seenBy=null;say(s,'outof',{x:p.x,y:p.y})}}
  else{const wet=isWater(s,cell(s,p.x,p.y)),under=here===3;let v=run?s.d.run*(p.dart>0?1.3:1)*(p.socks>0?1.12:1):s.d.walk*(.55+.45*clamp((mg-.12)/.5,0,1));if(wet&&!s.d.wade)v*=.8;if(under&&!s.d.cloth){v=Math.min(v,T.under);run=false}
    if(go_){const a=Math.atan2(i.my,i.mx);p.a=a;const vx=Math.cos(a)*v,vy=Math.sin(a)*v,ox=p.x,oy=p.y;p.x+=vx*dt;p.y+=vy*dt;slide(s,p);const mv=hyp(p.x-ox,p.y-oy);p.v+=((mv/dt)-p.v)*Math.min(1,dt*18);p.ph+=mv;p.st=0;
      /* into a wardrobe by walking against its door */
      if(p.cool<=0&&i.my<-.35){const c=cell(s,p.x,p.y-22),w=s.t[c]===4?s.props.findIndex(q=>q.k==='ward'&&q.ty*s.W+q.tx===c&&!q.lock):-1;if(w>=0&&Math.abs(s.props[w].x-p.x)<17){p.push=(p.push||0)+dt;if(p.push>.1){p.push=0;p.in=w;p.out=0;p.seenBy=s.g.filter(g=>g.st==='chase'&&g.lose<.25).map(g=>g.id);p.x=s.props[w].x;p.y=(s.props[w].ty+.6)*TS;say(s,'into',{x:p.x,y:p.y});}}else p.push=0}
      /* footsteps */
      const c=cell(s,p.x,p.y),sf=s.sf[c],w2=isWater(s,c),mute=p.socks>0||s.hushT>0;if(c!==p.tile){p.tile=c;if(sf===2&&!mute&&p.in<0&&s.t[c]===0){say(s,'creak',{x:p.x,y:p.y});noise(s,p.x,p.y,T.nCreak,'creak')}}
      if(p.in<0&&p.ph>(run?38:30)){p.ph=0;const n=mute?0:w2?(run?T.nRunWater*s.d.loud:T.nWater):run?(sf===0?T.nRun:T.nRunHard)*s.d.loud:sf===0?0:T.nHard*s.d.step;say(s,'foot',{x:p.x,y:p.y,run:run?1:0,sf:w2?3:sf});noise(s,p.x,p.y,n,'step');if(!w2&&!mute){s.trail.push({x:p.x,y:p.y,t:s.T,n:s.T,a:p.a});}else if(w2){s.trail.length=0}}}
    else{p.v*=Math.max(0,1-dt*16);if(p.v<4)p.v=0;p.st+=dt}
    p.run=run?1:0;p.hid=at(s,p.x,p.y)===3?1:0;if(p.hid&&!wasHid)p.seenBy=s.g.filter(g=>g.st==='chase'&&g.lose<.25&&hyp(g.x-p.x,g.y-p.y)<150).map(g=>g.id);if(!p.hid&&p.in<0)p.seenBy=null}
  while(s.trail.length&&s.T-s.trail[0].t>9)s.trail.shift();
  /* the boiler at hand */
  const b=nearBoiler(s);if(b!==s.at_){if(s.at_)s.at_.hold=-1;s.at_=b;p.missT=0;if(b)say(s,'near',{i:b.i})}
  for(const q of s.boil)if(q.hot>0)q.hot=Math.max(0,q.hot-dt*2);
  if(b){b.ph+=dt;if(p.missT>0){p.missT-=dt;if(go_&&mg>.2)p.missT=0;else if(p.missT<=0)missed(s,b)}
    if(i.hit&&p.lock<=0&&!go_){if(!stoke(s,b,off(s,b)))p.missT=.13}}
  /* tips and finds */
  if(p.in<0){const M=s.d.mag;for(let k=s.coin.length-1;k>=0;k--){const c=s.coin[k],d=hyp(c.x-p.x,c.y-p.y);if(d<M&&(d<30||los(s,p.x,p.y,c.x,c.y)))c.fly=1;if(c.fly){const q=Math.min(d,(300)*dt);c.x+=(p.x-c.x)/(d||1)*q;c.y+=(p.y-c.y)/(d||1)*q;if(d<14){s.coin.splice(k,1);earn(s,c.v*(s.bell>=0?2:1),p.x,p.y)}}}
    for(let k=s.pick.length-1;k>=0;k--){const c=s.pick[k];if(hyp(c.x-p.x,c.y-p.y)<26){if(c.k==='candle'){s.r.candles++}else if(!addItem(S,s.r,c.k)){if(!c.full){c.full=1;say(s,'full',{x:c.x,y:c.y})}continue}s.pick.splice(k,1);say(s,'found',{it:c.k,x:c.x,y:c.y})}else c.full=0}
    if(s.lost&&!s.lost.held&&!s.ret&&hyp(s.lost.x-p.x,s.lost.y-p.y)<28){s.lost.held=1;say(s,'thing',{g:s.lost.k,x:p.x,y:p.y})}
    const c=s.case;if(c&&!c.open){if(hyp(c.x-p.x,c.y-p.y)<34&&p.v<20){c.t+=dt;if(c.t>.7)openCase(s)}else c.t=Math.max(0,c.t-dt*2)}
    const fr=s.friend;if(fr&&!fr.out){if(hyp(fr.x-p.x,fr.y-p.y)<34){fr.t+=dt;if(fr.t>1.1){fr.out=1;S.found[fr.k]=1;const w=s.props.find(q=>q.lock);if(w)w.lock=0;if(!s.help){s.r.help=fr.k;S.help=fr.k;s.help={k:fr.k,x:fr.x,y:fr.y,a:0,v:0,t:0,cool:0,b:-1};if(fr.k==='button')s.d.bell+=8}p.cool=.8;say(s,'friend',{f:fr.k,x:fr.x,y:fr.y})}}else fr.t=Math.max(0,fr.t-dt)}}
  /* clocks, whistles and biscuits */
  for(let k=s.bait.length-1;k>=0;k--){const c=s.bait[k];c.t+=dt;if(c.k==='clock'){if(c.t>1.5&&c.t<7){c.n=(c.n||0)-dt;if(c.n<=0){c.n=.8;noise(s,c.x,c.y,330,'ring')}}if(c.t>7)s.bait.splice(k,1)}else if(c.k==='whistle'){if(c.t>.8){noise(s,c.x,c.y,280,'ring');s.bait.splice(k,1)}}
    else{if(!c.gone)for(const g of s.g)if(!g.boss&&!g.gone&&g.doze<=0&&g.k!=='peek'&&g.k!=='waltz'&&hyp(g.x-c.x,g.y-c.y)<105&&c.t>.25){g.eat=5.5;g.st='walk';g.al=0;g.on=0;g.ex=c.x;g.ey=c.y;c.gone=1;say(s,'eat',{x:g.x,y:g.y});break}if(c.gone&&(c.gt=(c.gt||0)+dt)>5.5)s.bait.splice(k,1)}}
  /* guests */
  for(const g of s.g){if(g.gone)continue;if(g.doze>0){g.doze-=dt;g.v=0;continue}if(g.eat>0&&!g.boss){g.eat-=dt;if(!go(s,g,g.ex,g.ey,60,dt,g.k==='paddle'?'w':'g')){}else g.v=0;g.al=0;continue}if(g.freeze>0){g.freeze-=dt;g.v=0;continue}
    MOVE[g.k](s,g,dt);g.ph+=g.v*dt;if(s.over)return;const d=hyp(g.x-p.x,g.y-p.y);
    if(s.lost&&s.lost.held&&g.k===s.lost.k&&d<T.giveR&&!(GUEST[g.k].shy&&g.st==='chase')){giveBack(s,g);continue}
    if(s.calm>0||safe(s))continue;const inr=(p.in>=0||p.hid);if(inr&&hidden(s,g))continue;if(d<(inr?44:T.catchR+(g.boss&&g.k!=='nethers'&&g.k!=='maestro'?14:0))){if(grabs(g)){caught(s,g);if(s.over)return}else if(d<21&&!g.boss&&g.k!=='peek'&&g.k!=='shiver'&&!hidden(s,g)){/* bumped into somebody asleep */if(g.k==='harka')heard(s,g,p.x,p.y);else if(g.st!=='chase')spot(s,g)}}}
  if(s.help)helper(s,dt);
  if(s.bell>=0){s.bell-=dt;if(safe(s))return done(s);if(s.bell<=0){s.bell=0;s.lostC++;if(s.f)s.r.candles--;S.caught++;if(s.r.candles<=0){s.over=2;say(s,'late',{left:0})}else{say(s,'late',{left:s.r.candles});done(s,1)}}}}
function giveBack(s,g){const S=s.S;g.gone=1;g.gx=g.x;g.gy=g.y;s.ret=1;s.cur.lg=1;s.lost.held=0;s.lost.done=1;const o=S.note[g.k]||0;S.note[g.k]=Math.min(3,o+1);S.back++;const n=earn(s,8*valOf(s.f),g.x,g.y,1);say(s,'back',{g:g.k,lv:S.note[g.k],up:S.note[g.k]>o?1:0,x:g.x,y:g.y,n});if(g.k==='pym'){for(const q of s.g)if(q.k==='pym'){q.gone=1;q.gx=q.x;q.gy=q.y}}}

/* the lift doors close: pay, stars, and what comes next */
function finish(s){const S=s.S,r=s.r,f=s.f,v=valOf(f);let b=0;const L=[['Boilers and tips',s.tips]];if(s.st&2){b=6*v;s.tips+=b;L.push(['Never chased',b])}if(s.boss&&s.st&4){b=10*v;s.tips+=b;L.push(['Kept every candle',b])}const m=MOD[s.cur.mod].bonus;if(m&&!s.late){s.tips+=m;L.push([MOD[s.cur.mod].n,m])}
  r.tips+=s.tips;r.got+=s.tips;r.n++;S.floors++;for(const k of s.cur.g)S.met[k]=1;if(s.boss)S.met[s.boss.k]=1;if(f===0)S.met.nodd=1;S.noCase=s.cur.case||s.boss||f===0?0:S.noCase+1;if(f<25)S.star[f]=(S.star[f]||0)|s.st;r.last={f,tips:s.tips,st:s.st,miss:s.late};r.cur=null;r.it0=null;s.tips=0;if(hasSet(r,'rich'))addItem(S,r,pick(r,IK));
  const w=Math.floor(f/5);let won=0;if(isBoss(f)&&f<25){S.fail[w]=0;won=S.open<w+1?1:0;if(w<4)S.open=Math.max(S.open,w+1);if(f===24&&!S.done){won=1;S.fin=1}}if(f>=25)S.deep=Math.max(S.deep,f-24);r.f++;
  if(isBoss(f))r.ph='stop';else offerCards(S,r);return{lines:L,total:r.last.tips,won,w,boss:isBoss(f)}}
/* the last page of the ending has been read */
function ended(S){S.fin=0;if(!S.done){S.done=1;S.own.nobody=1}}
/* END SIM */
/* ===== DRAWING: every picture is made here, in code. x is the canvas being drawn on. ===== */
const $=i=>document.getElementById(i),cv=$('c');let x=cv.getContext('2d',{alpha:false});
const calmQ=matchMedia('(prefers-reduced-motion:reduce)');let calm=calmQ.matches;calmQ.addEventListener&&calmQ.addEventListener('change',e=>{calm=e.matches});
const FONT='ui-rounded,"SF Pro Rounded","Segoe UI",system-ui,sans-serif',INK='#1b1029',GOLD='#f0b84a',CREAM='#fbeed2';let clock=0;
const el=(c,X,Y,a,b=a,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,Math.max(0,a),Math.max(0,b),r,0,TAU);x.fill()};
const rr=(X,Y,w,h,r=0)=>{x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)};
const R=(c,X,Y,w,h,r=0)=>{x.fillStyle=c;x.beginPath();rr(X,Y,w,h,r);x.fill()};
const P=(c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
const L=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const F=(c,f)=>{x.fillStyle=c;x.beginPath();f();x.fill()},O=(c,w,f)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();f();x.stroke()};
/* filled shape with an ink line round it: the look of the whole hotel */
const I=(c,f,w=2.2)=>{x.fillStyle=c;x.beginPath();f();x.fill();x.strokeStyle=INK;x.lineWidth=w;x.lineJoin=x.lineCap='round';x.stroke()};
const Ie=(c,X,Y,a,b=a,r=0,w=2.2)=>I(c,()=>x.ellipse(X,Y,a,b,r,0,TAU),w),Ir=(c,X,Y,w,h,r=0,l=2.2)=>I(c,()=>rr(X,Y,w,h,r),l),Ip=(c,...p)=>I(c,()=>{x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath()});
const tx=(t,X,Y,s,c,o,f='800')=>{x.font=f+' '+s+'px '+FONT;x.textAlign='center';x.textBaseline='middle';if(o){x.lineJoin='round';x.strokeStyle=o;x.lineWidth=s*.3;x.strokeText(t,X,Y)}x.fillStyle=c;x.fillText(t,X,Y)};
const bez=(...p)=>x.bezierCurveTo(...p),qd=(...p)=>x.quadraticCurveTo(...p);
function mix(a,b,k){const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')}
/* a picture kept in its own canvas; w,h in world units, origin in the middle of the foot line, b units above the bottom edge */
function mk(w,h,b,z,f){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*z));c.height=Math.max(1,Math.ceil(h*z));c.w=w;c.h=h;c.b=b;const o=x;x=c.getContext('2d');x.setTransform(z,0,0,z,w/2*z,(h-b)*z);try{f()}finally{x=o}return c}
let POSE=new Map(),SC=2;
function pose(k,w,h,b,f){let c=POSE.get(k);if(!c){c=mk(w,h,b,SC,f);POSE.set(k,c);if(POSE.size>520){const q=POSE.keys().next().value;POSE.delete(q)}}else if(POSE.size>400){POSE.delete(k);POSE.set(k,c)}return c}
const put=(c,X,Y,sx=1,sy=1)=>{if(sx===1&&sy===1)x.drawImage(c,X-c.w/2,Y-c.h+c.b,c.w,c.h);else{x.save();x.translate(X,Y);x.scale(sx,sy);x.drawImage(c,-c.w/2,-c.h+c.b,c.w,c.h);x.restore()}};

/* ---------- colours of the wings ---------- */
const PAL=[
 {car:'#8c2342',car2:'#a83654',pat:'#d99a4e',hard:'#9a5f3c',hard2:'#85502f',wall:'#1f6b6c',wall2:'#2a7f7d',trim:'#e0a640',cap:'#224958',cap2:'#3b6b80',amb:'#7b6e9e',out:'#2a1530',soil:'#573743',lamp:'#ffcf87'},
 {car:'#b8863c',car2:'#c99a50',pat:'#8a5a24',hard:'#e6d9b8',hard2:'#5e8a78',wall:'#cfd8c4',wall2:'#e2e8d6',trim:'#c9673a',cap:'#396364',cap2:'#568386',amb:'#7d7ba3',out:'#1c2a2c',soil:'#4b4c44',lamp:'#ffe0a0'},
 {car:'#21573f',car2:'#2b6b4e',pat:'#c79a45',hard:'#6b4129',hard2:'#5a3420',wall:'#7c2f35',wall2:'#91404a',trim:'#d8b05a',cap:'#3f2836',cap2:'#5f4659',amb:'#6c6896',out:'#1c1220',soil:'#4d3439',lamp:'#ffc670'},
 {car:'#cfa873',car2:'#dcb985',pat:'#a77f4c',hard:'#8fcfc4',hard2:'#74b9b2',wall:'#f0cda4',wall2:'#f7dcba',trim:'#2f7f9a',cap:'#2e6077',cap2:'#49829f',amb:'#717bae',out:'#142838',soil:'#424a51',lamp:'#fff0c8'},
 {car:'#5a3266',car2:'#6b3f78',pat:'#c08a3c',hard:'#7d7089',hard2:'#6b5f78',wall:'#8d6a35',wall2:'#a27f45',trim:'#e6b857',cap:'#3a314e',cap2:'#5a5076',amb:'#736b9d',out:'#1d1226',soil:'#563a47',lamp:'#ffb765'}];
const hsh=(a,b,c=0)=>{let h=(a*374761393+b*668265263+c*1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

/* ---------- eyes and other face parts. m: 0 asleep, 1 half awake, 2 wide awake, 3 happy asleep ---------- */
function eyes(a,b,y,m,s=1){for(const e of [a,b]){if(e==null)continue;if(m===2){Ie('#fff',e,y,3.6*s,4.2*s,0,1.4);el(INK,e+.5,y+.3,1.4*s)}else if(m===1){Ie('#fff',e,y+.4,3*s,2.6*s,0,1.2);el(INK,e,y+1,1.2*s);L(INK,1.7,e-3.2*s,y-1,e+3.2*s,y-.6)}else O(INK,1.7,()=>x.arc(e,m===3?y+1.5:y-1,2.8*s,m===3?Math.PI:.15,m===3?TAU:Math.PI-.15))}}
const cheek=(a,b,y,c='#ff7f7055')=>{el(c,a,y,3,2);if(b!=null)el(c,b,y,3,2)};
/* a long gown from the shoulders to the floor, swinging with the steps */
function gown(w,h,c,b,top=.55,hem=-3){I(c,()=>{x.moveTo(-w*top,-h);qd(-w*.95,-h*.5,-w+b*1.5,hem);qd(-w*.5+b*2,hem+4,0,hem);qd(w*.5+b*2,hem+4,w+b*1.5,hem);qd(w*.95,-h*.5,w*top,-h);x.closePath()})}
const slippers=(b,c,w=7,d=0)=>{Ie(c,-w*(d===1?.3:1),-2-(b>0?b*3:0),5.5,3.4,0,1.8);Ie(c,w*(d===1?.8:1),-2-(b<0?-b*3:0),5.5,3.4,0,1.8)};
/* sleepwalking arms: straight out in front */
function arms(c,sk,y,w,d,b,m){const k=m===2?-6:0;if(d===1){L(INK,9.5,0,y,17,y-1+b*1.5+k);L(c,6,0,y,15,y-1+b*1.5+k);Ie(sk,19,y-1+b*1.5+k,3.6,3.2,0,1.6)}else if(d===0){for(const q of [-1,1]){const h=y+7+b*q*1.5+k*1.6;L(INK,9.5,q*w,y,q*(w-2),h);L(c,6,q*w,y,q*(w-2),h);Ie(sk,q*(w-2),h+3,4,3.6,0,1.6)}}else for(const q of [-1,1]){L(INK,9.5,q*w,y,q*(w+1),y-2+b*q);L(c,6,q*w,y,q*(w+1),y-2+b*q)}}
/* a floppy night cap */
function cap(X,Y,w,c,c2,d,b,l=22){const s=d===1?-1:1;I(c,()=>{x.moveTo(X-w,Y);qd(X-w*.7,Y-l*.9,X-s*2,Y-l*.95);qd(X-s*(w+6),Y-l*1.05,X-s*(w+9)+b*2,Y-l*.25);qd(X-s*(w+1),Y-l*.5,X-s*w*.2,Y-l*.45);qd(X+w*.8,Y-l*.35,X+w,Y);x.closePath()});Ie('#fff',X-s*(w+9)+b*2,Y-l*.2,3.8,3.8,0,1.6);Ir(c2,X-w-1.5,Y-3,w*2+3,6,3,1.8)}

/* ---------- the guests. d: 0 front, 1 side, 2 back. b: swing of the walk (-1..1). m: mood. feet at 0,0 ---------- */
const GA={
 nodd(d,b,m){slippers(b,'#7a3d2a',6,d);gown(13,40,'#dfe8f2',b,.6);for(let i=-2;i<3;i++)L('#5d86b8',2.4,i*4,-38,i*5.2+b,-6);if(d===0){L('#e0a640',3,-9,-36,8,-22);Ie('#f0b84a',6,-26,3.4,3.4,0,1.5);L('#c83a4a',2.5,6,-33,6,-29)}arms('#dfe8f2','#f2c3a0',-34,11,d,b,m);
   Ie('#f2c3a0',d===1?1:0,-49,9.5,11);if(d<2){const e=d===1?5:0;if(d===1){Ie('#f0a68a',11,-47,4.6,3.6,0,1.8);eyes(4,null,-51,m)}else{eyes(-4,4,-51,m);Ie('#f0a68a',0,-47,4,3.4,0,1.8)}/* the great moustache */I('#fff',()=>{x.moveTo(e,-45);qd(e+6,-46,e+13-(d===1?4:0),-39);qd(e+7,-37,e,-41);qd(e-7,-37,e-13+(d===1?6:0),-39);qd(e-6,-46,e,-45)},1.8)}cap(d===1?0:0,-56,10.5,'#c83a4a','#fbeed2',d,b,25)},
 harka(d,b,m){slippers(b,'#e98fb0',8,d);gown(19,36,'#8fd0b4',b,.72);for(const q of [-14,-5,5,14])el('#c5efdb',q+b,-6,4,3);L('#5fae90',2,-15,-20,15,-20);arms('#8fd0b4','#e8b592',-31,15,d,b,m);
   Ie('#e8b592',0,-44,11.5,11);/* curlers */for(const[a,c]of d===2?[[-8,-52],[0,-55],[8,-52],[-9,-44],[9,-44],[-3,-46],[4,-48]]:[[-10,-51],[-3,-56],[5,-56],[11,-50]])Ie('#ff9ab8',a,c,5,4,0,1.8);if(d<2){const e=d===1?4:0;Ir('#f36f96',e-10,-49,d===1?15:20,8,4,1.8);O('#fff',1.5,()=>{x.arc(e-4,-46,2.4,.2,2.9);x.moveTo(e+6.4,-46);x.arc(e+4,-46,2.4,.2,2.9)});Ie('#dd9a78',e+(d===1?6:0),-41,3.4,3,0,1.6);el(m===2?'#7d2436':'#a5483f',e,-36.5,m===2?3:2,m===2?2.6:1.2)}
   /* ear trumpets */const t=(q,s)=>I('#d5dbe6',()=>{x.moveTo(q,-45);x.lineTo(q+s*11,-55-m*2);x.lineTo(q+s*15,-46-m*2);x.closePath()},1.8);if(d!==1)t(-11,-1);t(d===1?-3:11,d===1?-1:1)},
 tag(d,b,m){Ie('#f08a3c',-5,-3-(b>0?b*3:0),4.5,4,0,1.8);Ie('#f08a3c',5,-3-(b<0?-b*3:0),4.5,4,0,1.8);/* blanket trailing behind */if(d!==0)I('#7fb6e8',()=>{x.moveTo(-4,-18);qd(-16,-12,-24+b*2,-1);x.lineTo(-10,0);qd(-7,-8,0,-10);x.closePath()},1.8);Ie('#f39a4a',0,-15,10,12);if(d===0)Ie('#ffd9a8',0,-13,6,7.5,0,1.4);
   Ie('#f39a4a',0,-31,12.5,11.5);/* bunny ears, one always bent */const e=(q,r,l)=>{x.save();x.translate(q,-40);x.rotate(r+b*.08);Ie('#f39a4a',0,-l,3.8,l);if(d!==2)el('#ffc1a0',0,-l,1.7,l*.65);x.restore()};e(-6,-.25,11);e(6,m===2?.25:.9,m===2?11:8);
   if(d<2){const q=d===1?4:0;Ie('#ffdcb8',q,-30,8.5,8,0,1.4);if(d===1)eyes(8,null,-31,m,.9);else eyes(-3.4,3.4,-31,m,.9);cheek(q-5,q+5,-28);m===2?Ie('#a5483f',q,-25.6,2.6,2,0,1.2):el('#a5483f',q,-26,1.5,1);if(d===0){L('#6fa5d8',7,10,-18,15,-4+b);L(INK,1.5,12,-3+b,18,-3+b)}}else el('#fff',0,-9,4)},
 snoot(d,b,m){slippers(b,'#2f3d4f',8,d);gown(18,34,'#f4f0e6',b,.7);Ie('#f4f0e6',d===1?3:0,-19,17,15);if(d!==2){Ir('#c9d8d2',(d===1?3:0)-10,-28,20,23,4,1.6);L('#8fa8a0',1.8,(d===1?3:0)-5,-14,(d===1?3:0)+5,-14)}arms('#f4f0e6','#eeb08c',-29,14,d,b,m);
   const y=d===1?-38:-41;Ie('#eeb08c',d===1?6:0,y,10.5,10);if(d<2){const q=d===1?10:0;eyes(d===1?9:-5,d===1?null:5,y-3,m);/* the nose that leads him */Ie('#e88a6a',d===1?20:0,y+(d===1?4:3),d===1?8.5:6.5,d===1?5.5:6);el('#ffc1a0',d===1?21:-2,y+(d===1?2:1),2.4,1.4);if(d===1)el(INK,26,y+6,1.4,1);O(INK,2.2,()=>{x.moveTo(q-7,y+9);qd(q-3,y+6,q,y+9);qd(q+3,y+6,q+7,y+9)})}
   const z=d===1?3:0,s=d===1?-1:1;I('#fff',()=>{x.moveTo(z-s*9,y-7);qd(z-s*14,y-24,z-s*5,y-22);qd(z-s*2,y-29,z+s*6,y-24);qd(z+s*16,y-22,z+s*20,y-12);qd(z+s*8,y-14,z+s*9,y-7);x.closePath()});Ir('#fff',z-10,y-10,20,6,2,1.8)},
 shiver(d,b,m){slippers(b*.6,'#7fa8e0',6,d);/* a quilt with somebody in it */const q=['#6f8fd6','#e57f8f','#f0c45a','#7fc49a'];I('#6f8fd6',()=>{x.moveTo(-9,-46);qd(-22,-34,-18+b,-4);qd(0,2,18+b,-4);qd(22,-34,9,-46);x.closePath()});x.save();x.beginPath();x.moveTo(-9,-46);qd(-22,-34,-18+b,-4);qd(0,2,18+b,-4);qd(22,-34,9,-46);x.clip();for(let i=-2;i<3;i++)for(let j=0;j<5;j++){R(q[(i*3+j*2+12)%4],i*9.5-4.7+b*.5,-46+j*10,9.5,10);L('#fff8',1,i*9.5-3.5,-44+j*10,i*9.5+3,-44+j*10)}if(d!==2)L(INK,2,d===1?8:0,-36,(d===1?8:0)+b*2,-2);x.restore();
   I('#6f8fd6',()=>{x.ellipse(0,-48,13.5,13,0,0,TAU)});if(d<2){const e=d===1?4:0;Ie('#dcebf7',e,-47,9,9.5,0,1.8);eyes(d===1?7:-3.6,d===1?null:3.6,-49,m);Ie('#8fb8ee',e+(d===1?6:0),-45,3,2.6,0,1.5);O(INK,1.6,()=>{x.moveTo(e-4,-40.5);for(let i=0;i<4;i++)x.lineTo(e-3+i*2,-40.5+(i%2?1.4:-1))})}else for(let i=-1;i<2;i++)el(q[i+2],i*7,-50,4,5);Ie('#fff',0,-61,3.6,3.6,0,1.6)},
 blink(d,b,m){slippers(b,'#4a2a5a',6,d);gown(15,44,'#7a3a58',b,.62);if(d===0){P('#f4e6c8',-4,-43,4,-43,0,-16);L('#e0a640',2.6,-12,-22,12,-22);L('#e0a640',2.6,3,-22,5+b,-12)}if(d===1){L('#e0a640',2.6,-10,-22,11,-22)}arms('#7a3a58','#e3c3a4',-38,12,d,b,m);
   /* a book in front of him */if(d<2){const q=d===1?20:0,y=-34+b;Ip('#3f7f6a',q-9,y-4,q,y-1,q+9,y-4,q+9,y+7,q,y+10,q-9,y+7);P('#fff6dc',q-7,y-5,q,y-2,q,y+7,q-7,y+4);P('#fff6dc',q+7,y-5,q,y-2,q,y+7,q+7,y+4)}
   Ie('#e3c3a4',d===1?3:0,-54,10,11.5);if(d<2){const e=d===1?6:0;/* round lenses */for(const q of d===1?[4]:[-5,5]){Ie(m===2?'#fffbd8':m===1?'#fff2b0':'#b9c6d8',e+q,-55,5.6,5.6,0,2);if(m)el(INK,e+q,-55,m===2?1.6:2.4);else L(INK,1.7,e+q-3,-54.5,e+q+3,-54.5)}Ie('#d9a78a',e+(d===1?6:0),-49,2.8,2.6,0,1.4);I('#cfd3da',()=>{x.moveTo(e-5,-46);qd(e,-43,e+5,-46);qd(e+3,-34,e,-32);qd(e-3,-34,e-5,-46)},1.7)}
   for(const q of [-1,1]){if(d===1&&q>0)continue;I('#cfd3da',()=>{x.moveTo(q*7,-62);qd(q*16,-66,q*13,-52);qd(q*9,-54,q*8,-58);x.closePath()},1.7)}Ip('#4a2a5a',-10,-64,12,-64,14,-67,0,-72,-12,-67)},
 waltz(d,b,m){/* a wide skirt that never stops turning */I('#f3a6c0',()=>{x.moveTo(-6,-34);qd(-12,-18,-25+b*3,-4);for(let i=0;i<5;i++){const a=-25+b*3+i*10;qd(a+5,3,a+10,-4)}qd(12,-18,6,-34);x.closePath()});for(let i=-2;i<3;i++)L('#e07fa2',1.8,i*2,-32,i*9+b*4,-6);Ir('#e0668f',-7,-45,14,13,5,2);
   if(d===1){L(INK,8,2,-42,18,-48);L('#f3a6c0',4.8,2,-42,17,-48);Ie('#c98a66',19,-49,3.2,3,0,1.5);L(INK,8,0,-40,13,-36);L('#f3a6c0',4.8,0,-40,12,-36)}else{L(INK,8,-6,-42,-20,-46+b);L('#f3a6c0',4.8,-6,-42,-19,-46+b);Ie('#c98a66',-21,-46+b,3.2,3,0,1.5);L(INK,8,6,-42,15,-50-b);L('#f3a6c0',4.8,6,-42,14,-50-b);Ie('#c98a66',15,-52-b,3.2,3,0,1.5)}
   Ie('#c98a66',0,-54,8.5,9.5);I('#3a2238',()=>{x.moveTo(-9,-54);qd(-11,-68,0,-68);qd(11,-68,9,-54);qd(d===2?0:4,d===2?-44:-62,d===2?-4:0,d===2?-46:-62);qd(-6,-61,-9,-54)});Ie('#3a2238',d===1?-4:0,-70,6,5.5);Ie('#ff6a7c',d===1?3:6,-65,3.6,3.4,0,1.5);if(d<2){const e=d===1?3:0;d===1?eyes(5,null,-54,3):eyes(-3.4,3.4,-54,3);O('#b8344a',2,()=>x.arc(e,-50.5,2.2,.2,2.9));cheek(e-5,e+5,-51)}},
 paddle(d,b,m){/* only the half above the water; the ring sits on the surface */const y=b*1.2;Ie('#f2c3a0',0,-22+y,13,15);x.save();x.beginPath();x.ellipse(0,-22+y,13,15,0,0,TAU);x.clip();for(let i=0;i<5;i++)R(i%2?'#fff':'#d8434f',-15,-31+y+i*6,30,6);x.restore();O(INK,2.2,()=>x.ellipse(0,-22+y,13,15,0,0,TAU));
   if(m===2){L(INK,9,-10,-26+y,-19,-42+y);L('#f2c3a0',5.6,-10,-26+y,-19,-42+y);L(INK,9,10,-26+y,19,-42+y);L('#f2c3a0',5.6,10,-26+y,19,-42+y)}else for(const q of [-1,1]){L(INK,9,q*11,-26+y,q*20,-12+y+b*q*4);L('#f2c3a0',5.6,q*11,-26+y,q*20,-12+y+b*q*4)}
   Ie('#f2c3a0',0,-43+y,10.5,10.5);I('#e8e2d6',()=>{x.moveTo(-10,-43+y);qd(-13,-28+y,0,-26+y);qd(13,-28+y,10,-43+y);qd(0,-34+y,-10,-43+y)},1.9);if(d<2){const e=d===1?3:0;d===1?eyes(6,null,-46+y,m):eyes(-4,4,-46+y,m);Ie('#e88a6a',e+(d===1?4:0),-41+y,3.6,3.2,0,1.6);if(m===2)Ie('#7d2436',e,-35+y,3.4,2.8,0,1.4)}
   Ir('#fff',-12,-58+y,24,8,4,2);I('#24406e',()=>{x.moveTo(-11,-52+y);x.lineTo(11,-52+y);x.lineTo(d===2?11:15,-49+y);x.lineTo(-12,-49+y);x.closePath()},1.8);if(d<2)Ie(GOLD,d===1?6:0,-54+y,2.4,2.4,0,1.2);
   /* swim ring */I('#ffd45a',()=>x.ellipse(0,-7,23,8,0,0,TAU));for(let i=0;i<4;i++){const a=i*TAU/4+.5;x.save();x.beginPath();x.ellipse(0,-7,23,8,0,0,TAU);x.clip();el('#f0703c',Math.cos(a)*20,-7+Math.sin(a)*6,6,5);x.restore()}Ie('#1f6f86',0,-10,13,3.6,0,1.6);I('#f2c3a0',()=>{x.ellipse(0,-13,11.5,5,0,0,Math.PI)},0.1);O('#bff2ee',2,()=>x.ellipse(0,-4,27,8.5,0,.3,2.8))},
 pym(d,b,m,t){const c=t===2?'#c98be0':'#8fc93f',c2=t===2?'#9a5cb8':'#649a24';slippers(b,'#33402c',5,d);Ir(c,-8,-24,7.5,21-(b>0?b*3:0),3,2);Ir(c,.5,-24,7.5,21-(b<0?-b*3:0),3,2);Ir(c,-9.5,-42,19,24,6,2.2);if(d===0){L(c2,2,0,-40,0,-20);for(const q of [-36,-30,-24])el('#fff',3,q,1.4)}arms(c,'#f6d3b2',-37,9,d,b,m);
   Ie('#f6d3b2',0,-52,8.5,11.5);if(d<2){const e=d===1?3:0;d===1?eyes(5,null,-53,m):eyes(-3.6,3.6,-53,m);Ie('#eea98c',e+(d===1?6:0),-49,2.4,4,0,1.5);el('#a5483f',e,-43.5,m===2?2.6:1.8,m===2?2.4:.9)}I(c,()=>{x.moveTo(-9.5,-58);x.lineTo(b*2+(t===2?5:-5),-86);x.lineTo(9.5,-58);x.closePath()});for(let i=1;i<3;i++)L(c2,2.4,-7+i*1.6,-60-i*7,6-i*1.6,-60-i*7);Ie('#fff',b*2+(t===2?5:-5),-87,3.8,3.8,0,1.6);Ir('#fbeed2',-10.5,-61,21,5.5,2.7,1.8)},
 peek(d,b,m){/* he never leaves the chair */I('#6e2f3f',()=>{x.moveTo(-27,-4);x.lineTo(-27,-34);qd(-31,-60,-19,-66);qd(0,-74,19,-66);qd(31,-60,27,-34);x.lineTo(27,-4);x.closePath()});for(const[a,c]of[[-12,-60],[0,-62],[12,-60],[-6,-52],[6,-52]])el('#4d1c2b',a,c,1.8);Ir('#8a3f50',-30,-32,13,28,6);Ir('#8a3f50',17,-32,13,28,6);L('#c98a3c',4,-22,-3,-22,1);L('#c98a3c',4,22,-3,22,1);
   Ie('#3f6f66',0,-18,17,17);P('#f4e6c8',-6,-33,6,-33,0,-16);Ie('#e8b592',-17,-20,4,3.6,0,1.6);Ie('#e8b592',17,-20,4,3.6,0,1.6);Ie('#e8b592',0,-41,13,12.5);const y=-43;if(m===0){L(INK,2,-9,y,-3,y+.5);O(INK,2,()=>x.arc(5,y-2,5.4,.25,Math.PI-.25))}else{L(INK,2,-9,y,-3,y+.5);if(m===1){Ie('#fff',5,y,6,3.4,0,1.8);el(INK,5,y+.8,2)}else{Ie('#fff',5,y-1,9,9.5,0,2.2);Ie('#d8434f',5,y-1,4.6,4.6,0,1.6);el(INK,5,y-1,2.2);el('#fff',7,y-3.5,1.6)}}Ie('#dd8a70',-1,-37,4,3.4,0,1.6);I('#5a3a2c',()=>{x.moveTo(-1,-34);qd(6,-34,10,-29);qd(3,-30,-1,-32);qd(-5,-30,-12,-29);qd(-8,-34,-1,-34)},1.6);Ir('#c83a4a',-9,-65,18,12,3);L(GOLD,2.4,0,-65,11,-60,11+b*2,-54);O(INK,1.4,()=>{})},
 /* ----- the big ones ----- */
 duchess(d,b,m){const w=33;for(const q of [-26,26])for(const r of [-6,-1]){Ie('#3a2238',q,r-1,5,5,0,2)}Ir('#7a4a2c',-w,-34,w*2,30,6,2.4);/* duvet */I('#e57f9c',()=>{x.moveTo(-w+3,-12);x.lineTo(-w+2,-42);qd(-16,-62,0,-61);qd(16,-62,w-2,-42);x.lineTo(w-3,-12);qd(w/2,-7,0,-12);qd(-w/2,-7,-w+3,-12)});for(let j=0;j<3;j++)for(let i=-2+j%2*.5;i<=2;i++)Ie('#f3a6bb',i*12,-20-j*12,3.4,3.4,0,1.2);
   Ir('#fff',-22,-78,44,22,8);/* her */Ie('#f0c0a2',0,-72,14,13.5);for(const[a,c]of[[-12,-80],[-5,-86],[4,-87],[12,-81]])Ie('#e8d27a',a,c,6,5);if(d===2){}else{if(m===2)eyes(-5,5,-73,2,1.2);else if(m===1){O(INK,2,()=>{for(const q of [-5,5]){x.moveTo(q+3,-73);x.arc(q,-73,3,0,TAU*.9)}})}else eyes(-5,5,-73,0,1.1);Ie('#e59a80',0,-68,3.8,3.2,0,1.6);el('#a5483f',0,-62.5,m===2?4:2.2,m===2?3.4:1.4);cheek(-9,9,-67)}Ip(GOLD,-8,-88,-9,-97,-4,-92,0,-100,4,-92,9,-97,8,-88);
   for(const q of [-w,w]){Ir('#8f5a34',q-3,-104,6,100,3,2);Ie(GOLD,q,-106,5,5,0,2)}I('#a83654',()=>{x.moveTo(-w-4,-101);x.lineTo(w+4,-101);x.lineTo(w+4,-94);for(let i=0;i<6;i++){const a=w+4-i*12.4;qd(a-6.2,-84,a-12.4,-94)}x.closePath()})},
 gravy(d,b,m){/* she fills her own kitchen */Ie('#4f7f6f',0,-30,42,36);Ir('#f4efe0',-26,-46,52,44,10);for(let i=-2;i<3;i++)el('#e8867a',i*10,-12,3);for(const[a,c]of[[-14,-28],[14,-28],[0,-34]])el('#e8867a',a,c,3);
   Ie('#e8b08e',0,-74,22,20);I('#d9dbe4',()=>{x.moveTo(-22,-76);qd(-26,-98,0,-98);qd(26,-98,22,-76);qd(12,-90,0,-89);qd(-12,-90,-22,-76)});Ie('#d9dbe4',0,-102,11,9);L('#d8a05a',3.4,-12,-108,12,-96);eyes(-8,8,-75,m,1.35);Ie('#dc8468',0,-68,5.4,4.4,0,2);cheek(-15,15,-67);if(m===3||m===4){Ie('#a5483f',0,-59,6,3.6,0,1.8)}else O(INK,2.2,()=>x.arc(0,-63,6,.3,2.84));Ir('#c9673a',-30,-14,60,17,6,2.6);Ie('#7a3a20',0,-14,28,7);Ie('#e0a04a',0,-14,23,4.6,0,1.4)},
 maestro(d,b,m){slippers(b,'#1c1a2c',7,d);gown(12,40,'#f0ead8',b,.6);I('#262444',()=>{x.moveTo(-11,-46);qd(-18,-26,-16+b*2,-8);x.lineTo(-7,-14);x.lineTo(d===2?0:-3,-30);x.lineTo(d===2?0:3,-30);x.lineTo(7,-14);x.lineTo(16+b*2,-8);qd(18,-26,11,-46);x.closePath()});if(d===0)Ip('#d8434f',-5,-46,0,-43,5,-46,5,-40,0,-43,-5,-40);
   const u=m===4?-1:1;L(INK,9.5,-11,-42,-22,-42-u*0+(m===4?b*14-8:6));L('#262444',6,-11,-42,-21,-42+(m===4?b*14-8:6));Ie('#e8c0a0',-23,-42+(m===4?b*14-9:7),3.8,3.6,0,1.6);L(INK,9.5,11,-42,20,-52-(m===4?b*12:0));L('#262444',6,11,-42,19,-51-(m===4?b*12:0));Ie('#e8c0a0',21,-54-(m===4?b*12:0),3.8,3.6,0,1.6);L('#fff',2.4,22,-55-(m===4?b*12:0),33,-70-(m===4?b*16:0));
   Ie('#e8c0a0',0,-56,9.5,11);for(const[a,c,r]of[[-12,-60,7],[-10,-69,7],[0,-73,7.5],[10,-69,7],[12,-60,7]])Ie('#f4f4fa',a,c,r,r*.9,0,2);el('#f4f4fa',0,-67,11,6);if(d<2){m===2?eyes(-4,4,-57,2):eyes(-4,4,-57,m===4?3:0);Ie('#dd9a78',0,-52,2.8,4,0,1.5);el('#a5483f',0,-46.5,2,1.2)}},
 tide(d,b,m){const y=b*1.6;Ie('#e8b592',0,-34+y,13,14);Ie('#e8b592',0,-52+y,12.5,12);I('#7fd0e0',()=>{x.moveTo(-14,-53+y);qd(-18,-72+y,0,-72+y);qd(18,-72+y,14,-53+y);qd(0,-60+y,-14,-53+y)});for(const[a,c]of[[-7,-64],[2,-67],[9,-61]])el('#fff',a,c+y,2.2);eyes(-4.6,4.6,-52+y,m,1.1);Ie('#e08a70',0,-47+y,3.4,3,0,1.6);el('#a5483f',0,-42+y,m===2?3.4:2,m===2?3:1.2);
   L(INK,9,11,-34+y,25,-40+y);L('#e8b592',5.6,11,-34+y,25,-40+y);L(INK,5,20,-58+y,33,-10+y);L('#c98a4a',2.8,20,-58+y,33,-10+y);Ir('#f4e6c8',14,-66+y,13,10,3,2);
   /* the tub */I('#f7f4ee',()=>{x.moveTo(-37,-28);qd(-34,2,-18,2);x.lineTo(18,2);qd(34,2,37,-28);x.closePath()});I('#fff',()=>rr(-40,-33,80,8,4));for(const[a,r]of[[-26,7],[-14,9],[0,8],[13,9],[25,7]])Ie('#e9fbff',a,-34,r,r*.75,0,1.7);el('#d8dfe8',-24,-14,4,8,.3);L(GOLD,5,-16,2,-20,8);L(GOLD,5,16,2,20,8);O('#bff2ee',2.4,()=>x.ellipse(0,3,42,9,0,.2,2.9))},
 nethers(d,b,m,se){for(const q of [-1,1])Ie('#15101f',q*6,-2-Math.max(0,q*b)*3,6,3.4,0,1.8);Ir('#2b2540',-10,-34,8,31,2);Ir('#2b2540',2,-34,8,31,2);I('#3a3258',()=>{x.moveTo(-10,-66);qd(-17,-44,-15+b,-20);x.lineTo(15+b,-20);qd(17,-44,10,-66);x.closePath()});if(d===0){P('#f4ead2',-4,-66,4,-66,0,-46);Ip('#c83a4a',-2,-64,2,-64,3,-50,0,-47,-3,-50);for(const q of [-40,-33,-26])Ie(GOLD,6,q,1.8,1.8,0,1);L('#8f86b0',1.2,-14,-30,-6,-44,-13,-52)}arms('#3a3258','#d6cfc0',-60,11,d,b,m);Ie(GOLD,-13,-24,4,4,0,1.6);L(GOLD,2,-13,-20,-15,-13);L(GOLD,2,-12,-20,-10,-14);
   Ie('#d6cfc0',0,-79,9,14);if(d<2){const e=d===1?3:0;const mm=se==='eye'?(m||1):0;d===1?eyes(5,null,-81,mm):eyes(-4,4,-81,mm);Ie('#c0a890',e+(d===1?6:0),-75,2.6,5.4,0,1.5);O(INK,1.8,()=>{x.moveTo(e-4,-67);x.lineTo(e+4,-67)});L('#4a4560',2.4,e-6,-86,e-1,-85);if(d===0)L('#4a4560',2.4,6,-86,1,-85)}R('#2b2540',-9,-93,18,4,2);
   /* the sign on his hat */Ir('#c83a4a',-11,-98,22,7,2);Ir(CREAM,-14,-127,28,28,6,2.4);const y=-113;if(se==='ear'){O(INK,2.6,()=>{x.arc(0,y-2,6.5,2.6,.6);x.moveTo(5,y+2);qd(2,y+4,2,y+7);qd(0,y+10,-3,y+7)});O(INK,2,()=>x.arc(0,y-1.5,3,3.4,.4))}else if(se==='nose'){O(INK,2.6,()=>{x.moveTo(-1,y-9);qd(-3,y,-6,y+4);qd(-3,y+9,1,y+6);qd(6,y+7,5,y+1)})}else{O(INK,2.4,()=>{x.moveTo(-10,y);qd(0,y-10,10,y);qd(0,y+10,-10,y)});el(INK,0,y,3.6)}}};
/* a guest as kept poses: six steps to a walk, three sides, a slow breath */
const GBOX={duchess:[96,122,14],gravy:[108,128,14],tide:[96,92,14],nethers:[60,142,8],peek:[74,86,8],waltz:[70,86,8],pym:[60,102,8],maestro:[84,96,8]};
function guestAt(g,X,Y,o={}){const k=g.k,mv=o.mv?1:0,a=g.a||0,c=Math.cos(a),sn=Math.sin(a);let d=o.d??(Math.abs(c)>.62?1:sn<0?2:0),fl=c<0?-1:1;if(d!==1)fl=1;if(k==='peek'||k==='duchess'||k==='gravy'||k==='tide'){d=0;fl=1}
  const n=mv?Math.floor((o.w||0)/9)%6:0,b=mv?Math.sin((n+.5)/6*TAU):Math.round(Math.sin(clock*1.8+(g.id||0))*2)*.12,m=o.m||0,t=k==='pym'?g.tw||1:k==='nethers'?g.sense||'eye':0,B=GBOX[k]||[66,92,8];
  const pc=pose('g|'+[k,d,mv?'w'+n:Math.round(b*10),m,t].join(),B[0],B[1],B[2],()=>GA[k](d,b,m,t));put(pc,X,Y,fl*(o.sx||1),o.sy||1)}

/* ---------- the porters ---------- */
const PCOL={wick:{sk:'#f6cfa8',co:'#d8364a',c2:'#a8203a',hr:'#e8783a'},olive:{sk:'#a86f48',co:'#4f9a5a',c2:'#2f7040',hr:'#3a221c'},bo:{sk:'#e8b48c',co:'#3a5fae',c2:'#26427e',hr:'#5a3422'},dot:{sk:'#ffdcc0',co:'#f0b73a',c2:'#c88a1c',hr:'#2a2430'},moss:{sk:'#f0c8a6',co:'#8a93a4',c2:'#626b7e',hr:'#f4f4f6'},juno:{sk:'#7a4a32',co:'#8f5ac8',c2:'#6a3a9e',hr:'#1f1622'},penny:{sk:'#ffe0c6',co:'#f07fa6',c2:'#c84f7e',hr:'#f2cf62'},nobody:{sk:'#2a2246',co:'#4a7fd0',c2:'#2f5aa0',hr:'#2a2246'}};
/* d side, b swing, o: {who,hat,m:mood 0 calm 1 scared 2 happy,act:arm up,lit:candle} */
function porterArt(d,b,o){const w=PCOL[o.who],id=o.who,z=id==='dot'?.84:1,wide=id==='bo'?1.2:id==='olive'?.92:1,tall=id==='olive'?1.12:1;x.save();x.scale(z*wide,z*tall);const y=-Math.abs(b)*2.4,gh=id==='nobody';
  if(!gh){for(const q of [-1,1]){const l=Math.max(0,b*q)*4;Ir('#2a2240',q*(d===1?2.5:5)-3.4+(d===1?b*q*4:0),-9-l,6.8,8,2,1.8);Ie(id==='moss'?'#c98a5a':'#15101f',q*(d===1?2.5:5)+(d===1?b*q*4+1.5:0),-1.8-l,5,2.9,0,1.6)}}x.translate(0,y);
  /* arm behind */const cdl=(X,Y)=>{if(!o.lit)return;Ir('#f4ead2',X-2,Y-11,4,9,1,1.5);Ie(GOLD,X,Y-1.5,5,2.2,0,1.5);};if(d===1){L(INK,7.6,-3,-22,-8-b*5,-13);L(w.c2,4.6,-3,-22,-8-b*5,-13)}
  I(w.co,()=>{x.moveTo(-7,-27);qd(-11.5,-16,-10.5,-8);qd(0,-5,10.5,-8);qd(11.5,-16,7,-27);x.closePath()});if(d===0){for(const q of [-3.6,3.6])for(const e of [-22,-17,-12])el(GOLD,q,e,1.5);L(GOLD,1.6,-9.5,-9.4,9.5,-9.4)}else if(d===1){for(const e of [-22,-17,-12])el(GOLD,5.5,e,1.4);L(GOLD,1.6,-9.5,-9.4,9.5,-9.4)}else{L(w.c2,2,0,-25,0,-10);L(GOLD,1.6,-9.5,-9.4,9.5,-9.4)}
  /* arms and candle */if(d===1){const h=o.act?-34:-19;L(INK,7.6,2,-22,11,h+b*1.5);L(w.co,4.6,2,-22,10.5,h+b*1.5);Ie(gh?'#fff':w.sk,12,h+b*1.5,3,2.8,0,1.5);cdl(14,h+b*1.5)}else{const s=d===2?-1:1;L(INK,7.6,-9*s,-23,-13*s,-13-b*2);L(w.co,4.6,-9*s,-23,-13*s,-13-b*2);Ie(gh?'#fff':w.sk,-13*s,-11.5-b*2,2.9,2.7,0,1.5);const h=o.act?-32:-17;L(INK,7.6,9*s,-23,13*s,h+b*2);L(w.co,4.6,9*s,-23,13*s,h+b*2);Ie(gh?'#fff':w.sk,13*s,h+b*2,2.9,2.7,0,1.5);cdl(14*s,h+b*2)}
  /* head */const hy=-37;if(id==='olive'){if(d!==0)I(w.hr,()=>{x.moveTo(-5,hy+4);qd(-15,hy+14,-9+b*2,hy+25);qd(-4,hy+14,1,hy+6);x.closePath()},1.8)}if(id==='juno')for(const[a,c]of[[-10,0],[-11,-6],[10,0],[11,-6]])if(!(d===1&&a>0))Ie(w.hr,a,hy+c,5,5,0,1.8);if(id==='penny'&&d!==0)Ie(w.hr,d===1?-11:0,hy-2+(d===2?2:0),6,6,0,1.8);
  if(gh){I('#1c1638',()=>x.ellipse(0,hy+2,8.5,8,0,0,TAU),1.6);if(d<2){el('#ffe9a0',d===1?4:-3,hy+1,1.7,2.1);if(d===0)el('#ffe9a0',3,hy+1,1.7,2.1)}}
  else{Ie(w.sk,0,hy,11.5,10.8);if(d===0||d===1){if(d===0){Ie(w.sk,-11.5,hy+1,2.6,3.2,0,1.6);Ie(w.sk,11.5,hy+1,2.6,3.2,0,1.6)}const e=d===1?4:0,sc=o.m===1;for(const q of d===1?[4]:[-4.2,4.2]){if(o.m===2)O(INK,2,()=>x.arc(e*.4+q,hy+1.5,2.6,Math.PI,TAU));else if(sc){Ie('#fff',e*.4+q,hy,3.4,3.9,0,1.4);el(INK,e*.4+q+.4,hy+.4,1.3)}else{el(INK,e*.4+q,hy+.2,1.9,2.5);el('#fff',e*.4+q+.7,hy-.7,.8)}}
      if(id==='dot')for(const q of d===1?[5.6]:[-4.2,4.2])O(INK,1.8,()=>x.arc(q,hy,4.6,0,TAU));cheek(e*.6-6,d===1?null:6,hy+4);if(id==='bo'){I(w.hr,()=>{x.moveTo(e,hy+3);qd(e+8,hy+3,e+8,hy+8);qd(e+3,hy+6,e,hy+6);qd(e-3,hy+6,e-8,hy+8);qd(e-8,hy+3,e,hy+3)},1.6)}else if(id==='moss'){I(w.hr,()=>{x.moveTo(e-8,hy+3);qd(e,hy+5,e+8,hy+3);qd(e+7,hy+16,e,hy+17);qd(e-7,hy+16,e-8,hy+3)},1.8)}if(sc)Ie('#7d2436',e,hy+6,2.4,2.8,0,1.2);else if(id!=='moss')O(INK,1.6,()=>x.arc(e,hy+4,2.6,.25,2.9));el(mix(w.sk,'#e06a50',.35),e+(d===1?6:0),hy+2.6,1.9,1.5)}
    /* hair */if(id!=='bo'){if(d===2)I(w.hr,()=>{x.moveTo(-11.5,hy+2);qd(-13,hy-11,0,hy-11);qd(13,hy-11,11.5,hy+2);qd(0,hy+11,-11.5,hy+2)},1.8);else I(w.hr,()=>{x.moveTo(-11.8,hy+1);qd(-13,hy-11,0,hy-11);qd(13,hy-11,d===1?9:11.8,hy-(d===1?4:0));qd(6,hy-7,0,hy-6);qd(-7,hy-6,-11.8,hy+1)},1.8)}if(id==='wick'&&d<2){L(INK,3.4,9,hy-7,13,hy-9);L(w.hr,2.2,9,hy-7,13,hy-9)}}
  /* hat */if(o.hat>=0)hatArt(o.hat,hy-9,d);else{Ir(w.co,-8.5,hy-18,17,9.5,2.5,2);R(w.c2,-7.5,hy-11.5,15,2.4);L(GOLD,2,-7.5,hy-9.6,7.5,hy-9.6);el(GOLD,d===1?6:0,hy-14,1.8);if(d===0)O(INK,1.1,()=>{x.moveTo(-8,hy-9);qd(-9,hy+4,-4,hy+9.5)})}
  x.restore()}
function hatArt(i,y,d){x.save();x.translate(0,y);const f=[()=>{Ie('#7fc4d8',0,-7,10,8);Ie('#7fc4d8',0,-15,4,2.4);Ie('#fff',0,-18,2,2,0,1.4);L(INK,5,9,-6,16,-12);L('#7fc4d8',2.8,9,-6,16,-12);O(INK,2.4,()=>x.arc(-11,-7,4,1,5))},()=>cap(0,0,9.5,'#5a6fc8','#fff',d,0,22),()=>{Ip('#f4d98a',-7,-17,7,-17,13,0,-13,0);for(let k=-1;k<2;k++)L('#c99a3c',1.6,k*3.4,-16,k*6.5,-1);for(let k=-2;k<3;k++)el('#d8434f',k*5.4,1.4,1.8)},()=>{Ip('#fff',-14,-6,-6,-4,0,-16,6,-4,14,-6,8,1,-8,1);L('#9fb4c8',1.5,0,-15,0,0)},()=>{Ie('#fff',-5,-12,6,6);Ie('#fff',5,-12,6,6);Ie('#fff',0,-15,6,6);Ir('#fff',-8,-9,16,9,2)},()=>{Ir('#ff8a3c',-11,-3,22,5,2.5);Ie('#bfeaf2',d===1?5:0,-1,8,5);L(INK,6,11,0,13,-18);L('#ffd45a',3.6,11,0,13,-18)},()=>Ip(GOLD,-6,0,-7,-9,-3,-5,0,-12,3,-5,7,-9,6,0),()=>{L('#4f9a5a',2.4,0,-12,-2,-22);Ie('#ff7f9c',-2,-24,4.4,4.4);el('#ffd45a',-2,-24,1.8);Ip('#d0703c',-9,-12,9,-12,6,0,-6,0);Ir('#e08448',-10,-14,20,4,1.5)},()=>{Ie('#8f9ab8',-1,-8,9,6.5);Ie('#8f9ab8',7,-15,4.6,4.4);Ip('#ff9d3c',11,-16,16,-14.5,11,-13);el(INK,8,-16,1.1);Ip('#6f7a9a',-8,-10,-17,-13,-10,-5);L('#ff9d3c',2,-2,-2,-2,1)},()=>{Ie('#fff6e6',0,-12,6.5,8);Ip('#5aa0d8',-8,-9,8,-9,5,-1,-5,-1);Ie('#5aa0d8',0,1,7,2.4)}][i];f&&f();x.restore()}
function porterAt(X,Y,o){const c=Math.cos(o.a),sn=Math.sin(o.a);const d=o.d??(Math.abs(c)>.62?1:sn<0?2:0),fl=d===1&&c<0?-1:1,mv=o.mv?1:0,n=mv?Math.floor((o.w||0)/6.5)%8:0,b=mv?Math.sin((n+.5)/8*TAU):Math.round(Math.sin(clock*2.6)*1.4)*.1;
  const pc=pose('p|'+[o.who,o.hat,d,mv?'w'+n:Math.round(b*10),o.m||0,o.act?1:0,o.lit?1:0].join(),62,84,10,()=>porterArt(d,b,o));put(pc,X,Y,fl*(o.sx||1),o.sy||1);
  if(o.lit){const z=o.who==='dot'?.84:1,h=(o.act?(d===1?-34:-32):(d===1?-19:-17))*z-15;flame(X+fl*(d===1?14:d===2?-14:14)*z,Y+h-(mv?2:0),.8)}}
function flame(X,Y,z=1,c1='#ffb13c',c2='#fff3b0'){const s=calm?0:Math.sin(clock*13+X)*.9;F(c1,()=>{x.moveTo(X-3*z,Y);qd(X-4*z,Y-5*z,X+s*z,Y-11*z);qd(X+4*z,Y-5*z,X+3*z,Y);qd(X,Y+2.5*z,X-3*z,Y)});F(c2,()=>{x.moveTo(X-1.5*z,Y);qd(X-2*z,Y-3*z,X+s*.6*z,Y-6*z);qd(X+2*z,Y-3*z,X+1.5*z,Y);qd(X,Y+1.4*z,X-1.5*z,Y)})}

/* ---------- helpers ---------- */
const HA={
 crumpet(d,b){const f=b*4;for(const[a,s]of[[-8,1],[-4,-1],[6,-1],[9,1]])L(INK,5.4,a,-8,a+f*s,-1),L('#d79a55',3,a,-8,a+f*s,-1);Ie('#d79a55',0,-12,13,7.5);el('#f4d8a8',2,-8,8,3);L(INK,5.4,-12,-15,-18,-23+b*3);L('#d79a55',3,-12,-15,-18,-23+b*3);Ie('#d79a55',12,-21,8.5,8);Ie('#f4d8a8',18,-18.5,5.4,4,0,1.6);el(INK,22,-20,2.2,1.8);el(INK,13,-22,1.6,2);I('#8a5428',()=>{x.ellipse(7,-20,4,7.5,.25,0,TAU)});Ir('#d8364a',4,-15.5,10,3.6,1.5,1.4);Ir('#d8364a',7,-34,10,6,2,1.7)},
 soot(d,b){const f=b*4;for(const[a,s]of[[-7,1],[-3,-1],[5,-1],[8,1]])L(INK,5,a,-7,a+f*s,-1),L('#4a4660',2.6,a,-7,a+f*s,-1);O(INK,5.6,()=>{x.moveTo(-10,-12);qd(-20,-14,-17,-26+b*2)});O('#4a4660',3,()=>{x.moveTo(-10,-12);qd(-20,-14,-17,-26+b*2)});Ie('#4a4660',0,-11,11.5,6.5);Ip('#4a4660',5,-23,6,-33,11,-27);Ip('#4a4660',12,-27,17,-33,17,-23);Ie('#4a4660',11,-20,8.5,7.5);O('#ffe08a',2,()=>{x.arc(8.5,-20,2,.2,2.9);x.moveTo(15.9,-20);x.arc(14,-20,2,.2,2.9)});el('#ff9ab8',11.4,-17,1.4,1);el('#fff',4,-9,3.4,2.4)},
 button(d,b){porterArt(d,b,{who:'dot',hat:-1,m:2,lit:0})},
 mabel(d,b){slippers(b,'#2a2240',4,d);gown(11,26,'#3f4a78',b,.5);Ir('#fff',-6,-24,12,19,3,1.6);Ie('#f6d2b0',0,-34,9.5,9.5);I('#c8562e',()=>{x.moveTo(-10,-32);qd(-11,-45,0,-45);qd(11,-45,10,-32);qd(4,-39,-2,-39);qd(-7,-38,-10,-32)},1.8);I('#fff',()=>{x.moveTo(-9,-40);for(let i=0;i<4;i++)qd(-7+i*4.6,-48,-4.5+i*4.6,-41);x.closePath()},1.7);if(d<2){el(INK,d===1?5:-3.4,-33,1.7,2.2);if(d===0)el(INK,3.4,-33,1.7,2.2);O(INK,1.5,()=>x.arc(d===1?4:0,-30,2.2,.2,2.9))}L(INK,4,11,-26,15,-4);L('#c98a4a',2,11,-26,15,-4);Ie('#d8434f',16,-3,4,3,0,1.5)}};
function helperAt(k,X,Y,a,v,w,o={}){const c=Math.cos(a),an=k==='crumpet'||k==='soot',d=an?1:Math.abs(c)>.62?1:Math.sin(a)<0?2:0,fl=d===1&&c<0?-1:1,mv=v>8,n=mv?Math.floor(w/7)%6:0,b=mv?Math.sin((n+.5)/6*TAU):Math.round(Math.sin(clock*2.2)*1.4)*.1;put(pose('h|'+[k,d,mv?'w'+n:Math.round(b*10)].join(),62,66,8,()=>HA[k](d,b)),X,Y,fl*(o.s||1),o.s||1)}
/* ---------- furniture. Origin: middle of the foot line. ---------- */
const BOX={boil:[70,112,12],ward:[56,96,10],table:[0,60,12],pillar:[56,112,10],plant:[60,80,10],clock:[50,104,10],statue:[54,100,10],shelf:[54,96,10],rack:[56,96,10],crate:[56,72,10],sofa:[60,58,10],trunk:[56,50,10],sacks:[56,56,10],barrel:[50,58,10],stool:[44,44,10],globe:[50,66,10],books:[50,50,10],basin:[52,70,10],towels:[52,56,10],roots:[60,64,10],seat:[48,50,10]};
const DRAW={
 /* o.v: which kind of boiler; o.s: 0 asleep 1 warm 2 burning */
 boil(o){const c={dial:['#c9673a','#e08a50'],press:['#4f8f8a','#6fb3aa'],rings:['#8a5aa8','#a97cc6'],swing:['#b8902f','#d8b354'],big:['#a8323c','#cf5148']}[o.v],on=o.s===2,wm=o.s===1;Ir('#4a3a4e',-7,-100,14,50,3);L(GOLD,3.4,-8,-88,8,-88);L(GOLD,3.4,-8,-70,8,-70);if(o.v==='press'){Ir('#7a4a2c',12,-66,14,9,2);Ip('#a8683a',12,-57,26,-57,23,-44,15,-44)}if(o.v==='swing'){L(INK,4,16,-68,16,-46);L(GOLD,2,16,-68,16,-48);Ie(GOLD,16,-46,5,5)}
   for(const q of [-15,15]){Ir('#3a2c40',q-4,-9,8,10,2)}I(c[0],()=>{x.moveTo(-17,-58);qd(-29,-40,-23,-12);qd(0,-4,23,-12);qd(29,-40,17,-58);qd(0,-66,-17,-58)});F(c[1],()=>{x.moveTo(-14,-55);qd(-23,-40,-19,-18);qd(-13,-22,-14,-38);qd(-12,-50,-6,-57);x.closePath()});for(const q of [-17,-6,6,17])el(GOLD,q,-13+(Math.abs(q)<10?2:0),1.5);Ir('#3a2c40',-19,-64,38,8,3);
   /* its face: the vents are eyes and the grate is a mouth */if(on){O(INK,2.4,()=>{x.arc(-8,-44,3.4,Math.PI,TAU);x.moveTo(11.4,-44);x.arc(8,-44,3.4,Math.PI,TAU)});I('#ffdf6a',()=>{x.moveTo(-13,-34);x.lineTo(13,-34);qd(11,-17,0,-17);qd(-11,-17,-13,-34)});F('#ff8a2c',()=>{x.moveTo(-10,-33);qd(-6,-24,-3,-31);qd(0,-21,3,-31);qd(6,-24,10,-33);x.closePath()});cheek(-16,16,-37,'#ffb06a99')}
   else{if(wm){eyes(-8,8,-44,1,1)}else O(INK,2.2,()=>{x.arc(-8,-45,3.2,.2,2.9);x.moveTo(11,-44.4);x.arc(8,-45,3.2,.2,2.9)});Ir(wm?'#7a2f22':'#241a2c',-12,-34,24,14,4);for(let i=-2;i<3;i++)L('#5a4a60',2,i*4.6,-32,i*4.6,-22);if(wm){el('#ff9a3c',-4,-23,3,2);el('#ffca5a',4,-23,2.4,1.6)}}},
 ward(o){Ir('#6b3f26',-21,-76,42,76,3,2.4);Ir('#7d4c2e',-18,-70,17,62,2,1.8);Ir('#7d4c2e',1,-70,17,62,2,1.8);if(o.s===1){R('#170e1e',-5,-69,10,60);eyes(-2.2,2.6,-34,2,.62)}for(const q of [-9.5,9.5]){O('#5a331e',1.8,()=>x.ellipse(q,-52,5,10,0,0,TAU));O('#5a331e',1.8,()=>rr(q-5,-34,10,18,2))}el(GOLD,-3.5,-38,1.7);el(GOLD,3.5,-38,1.7);Ip('#5a331e',-24,-74,24,-74,19,-82,8,-82,0,-87,-8,-82,-19,-82);for(const q of [-16,16])Ir('#4a2a1a',q-4,-3,8,5,1.5,1.8);if(o.s===2){L('#b9c0d0',3.4,-18,-52,18,-24);L('#b9c0d0',3.4,18,-52,-18,-24);O(INK,3.4,()=>x.arc(0,-44,5,Math.PI,TAU));Ir(GOLD,-7,-44,14,12,2.5)}},
 table(o){const w=o.w*TS-4,h=w/2,c=['#fbeed2','#fbeed2','#7c2f35','#e8f4f2','#8a6bb0'][o.th],c2=['#d8434f','#5e8a78','#d8b05a','#2f9ab0','#e6b857'][o.th];I(c,()=>{x.moveTo(-h,-30);x.lineTo(-h-2,-3);const n=o.w*3;for(let i=0;i<n;i++){const a=-h-2+(w+4)*i/n;qd(a+(w+4)/n/2,3,a+(w+4)/n,-3)}x.lineTo(h,-30);x.closePath()});for(let i=0;i<o.w*3;i++){const a=-h+w*(i+.5)/(o.w*3);L(mix(c,'#000000',.14),1.6,a,-24,a,-5)}L(c2,2.4,-h-1,-8,h+1,-8);I(mix(c,'#ffffff',.25),()=>rr(-h-1,-42,w+2,16,7));O(c2,1.5,()=>rr(-h+3,-39.5,w-6,11,5));
   if(o.s===1){R('#1c1228',-9,-20,18,9);eyes(-4,4,-15,2,.75)}/* what is on it */const q=o.w>1?-12:0;if(o.v%4===0){Ie('#fff',q,-36,7,3.4,0,1.6);Ie('#e08a50',q,-38,4,2.4,0,1.4)}else if(o.v%4===1){Ir('#fff',q-2.5,-47,5,11,1,1.6);el('#ffb13c',q,-49,1.6,2.6)}else if(o.v%4===2){Ie('#7fc4d8',q,-40,6,5,0,1.7);L(INK,1.8,q+6,-41,q+10,-44)}if(o.w>1){Ie('#fff',14,-35,7,3.2,0,1.6);if(o.v%2)Ie('#d8434f',14,-38,3,3,0,1.5)}},
 pillar(o){const c=['#efe2c8','#dfe8dc','#8a5a3a','#f4ead6','#9a8aa6'][o.th];Ir(mix(c,'#000000',.2),-17,-10,34,11,3);Ir(c,-12,-84,24,76,2);for(const q of [-6,0,6])L(mix(c,'#000000',.16),2,q,-78,q,-14);Ir(mix(c,'#ffffff',.2),-17,-96,34,13,4);L(GOLD,2.4,-14,-86,14,-86)},
 plant(o){Ip(['#d0703c','#d0703c','#4f6fa8','#fff','#8a6a3a'][o.th],-12,-20,12,-20,9,0,-9,0);Ir(['#e08448','#e08448','#5f82c0','#e8f4f2','#a27f45'][o.th],-13.5,-24,27,7,2);const g=o.th===4?['#7a5a8a','#946ca8']:['#3f8f5a','#57b070'];for(let i=0;i<7;i++){const a=-2.75+i*.4,l=30+(i%2)*9;I(g[i%2],()=>{x.moveTo(0,-22);qd(Math.cos(a)*l*.5-6,-22+Math.sin(a)*l*.9,Math.cos(a)*l*.95,-20+Math.sin(a)*l);qd(Math.cos(a)*l*.6+5,-20+Math.sin(a)*l*.5,0,-22)},1.8)}},
 clock(){Ir('#5a331e',-13,-78,26,78,3);Ir('#6e4126',-16,-96,32,26,6);Ie(CREAM,0,-83,9.5,9.5);L(INK,2,0,-83,0,-89);L(INK,2,0,-83,4,-81);Ir('#241a2c',-7,-62,14,42,3);L(GOLD,2,0,-60,3,-34);Ie(GOLD,3.4,-32,4.4,4.4,0,1.8);Ir('#4a2a1a',-16,-7,32,9,2)},
 statue(o){Ir('#b9b2c4',-15,-24,30,25,2);R('#cfc9d8',-12,-21,24,5);const c='#dcd8e4';I(c,()=>{x.moveTo(-10,-24);qd(-14,-46,-6,-54);x.lineTo(6,-54);qd(14,-46,10,-24);x.closePath()});Ie(c,0,-63,8.5,9.5);if(o.v%2){Ie(c,-13,-40,4,9,.4);Ie(c,14,-52,4,10,-.6)}else{L(INK,8,-8,-46,8,-40);L(c,5,-8,-46,8,-40)}O(INK,1.6,()=>{x.arc(-3,-64,1.8,.2,2.9);x.moveTo(4.8,-64);x.arc(3,-64,1.8,.2,2.9)});if(o.v===3)cap(0,-69,8,'#d8434f','#fff',0,0,18)},
 shelf(o){Ir('#5a331e',-20,-84,40,84,3);const cs=['#d8434f','#f0b84a','#4f8f8a','#8a5aa8','#e8dcc0','#5a7fc0'];for(let r=0;r<4;r++){R('#2a1820',-16,-79+r*20,32,16);let q=-15,i=0;while(q<12){const w=3+hsh(r,i,o.v)*4,h=10+hsh(i,r,o.v+3)*5;R(cs[Math.floor(hsh(i,o.v,r)*6)],q,-63.5+r*20-h,w,h,.8);q+=w+.8;i++}}L('#7a4a2c',2.4,-19,-1,19,-1)},
 rack(){Ir('#6b4a34',-20,-84,40,84,3);R('#33262e',-16,-80,32,74);L(GOLD,2.4,-15,-72,15,-72);for(const[q,r,c]of[[-9,6,'#d0703c'],[4,7,'#8fa0b0'],[13,4,'#d0703c']]){L(INK,2,q,-72,q,-62);Ie(c,q,-56,r,r)}L('#8a6242',3,-16,-40,16,-40);Ie('#e8dcc0',-8,-46,6,6,0,1.6);Ie('#8fd0b4',5,-46,6,6,0,1.6);Ir('#e8dcc0',-13,-32,11,22,3,1.8);Ir('#c9673a',2,-28,11,18,3,1.8)},
 crate(o){Ir('#a8683a',-20,-30,40,30,4);L(INK,2,-20,-17,20,-17);for(const q of [-11,11]){R('#5a331e',q-2.5,-30,5,30)}Ir(GOLD,-4,-21,8,8,1.5,1.8);Ir('#4f8f8a',-16,-52,32,23,4);L(INK,2,-16,-41,16,-41);Ir('#e8dcc0',-4,-44,8,6,1,1.6);O(INK,3,()=>x.arc(0,-53,5,Math.PI,TAU))},
 sofa(){Ir('#a8324e',-24,-38,48,26,9);for(const q of [-10,0,10])el('#7c2039',q,-28,1.6);Ir('#c23f5e',-24,-20,48,14,6);Ir('#a8324e',-28,-24,10,20,5);Ir('#a8324e',18,-24,10,20,5);L(GOLD,3.4,-20,-3,-20,1);L(GOLD,3.4,20,-3,20,1)},
 seat(){Ir('#7c2f35',-15,-36,30,28,8);Ir('#a8434b',-15,-16,30,11,5);L(GOLD,2.4,-11,-30,11,-30);L(INK,4,-12,-4,-12,0);L(INK,4,12,-4,12,0)},
 trunk(){Ir('#7a5a34',-20,-26,40,26,4);I('#94703f',()=>{x.moveTo(-20,-22);qd(-20,-36,0,-36);qd(20,-36,20,-22);x.closePath()});R('#54391e',-13,-34,5,33);R('#54391e',8,-34,5,33);Ir(GOLD,-4,-25,8,8,1.5,1.8)},
 sacks(){for(const[q,y,c]of[[-9,0,'#c9b088'],[10,0,'#b89a6c'],[0,-14,'#dcc49c']]){I(c,()=>{x.moveTo(q-11,y-2);qd(q-14,y-20,q-4,y-23);x.lineTo(q-6,y-29);x.lineTo(q+6,y-29);x.lineTo(q+4,y-23);qd(q+14,y-20,q+11,y-2);x.closePath()});L('#8a5424',2,q-5,y-23,q+5,y-23)}},
 barrel(){I('#8a5a34',()=>{x.moveTo(-14,-40);qd(-21,-20,-14,0);x.lineTo(14,0);qd(21,-20,14,-40);x.closePath()});for(const y of [-32,-9])O('#5b6577',3.4,()=>{x.moveTo(-16.5,y);qd(0,y+4,16.5,y)});Ie('#a8713f',0,-40,14,4.5)},
 stool(){L(INK,5,-9,-16,-11,0);L(INK,5,9,-16,11,0);L('#6b4129',2.4,-9,-16,-11,0);L('#6b4129',2.4,9,-16,11,0);Ie('#c23f5e',0,-19,15,7)},
 globe(){Ir('#5a331e',-11,-6,22,7,2);L(INK,6,0,-6,0,-18);L(GOLD,3,0,-6,0,-18);Ie('#4f8fb8',0,-33,16,16);I('#6fae6a',()=>{x.moveTo(-10,-42);qd(-2,-46,2,-38);qd(-4,-32,-3,-24);qd(-12,-28,-10,-42)},1.4);F('#6fae6a',()=>x.ellipse(9,-30,4.5,7,.3,0,TAU));O(GOLD,2.4,()=>x.arc(0,-33,19,-1.2,1.9))},
 books(){let y=0;for(const[w,c,r]of[[30,'#d8434f',1],[26,'#4f8f8a',-2],[28,'#f0b84a',2],[20,'#8a5aa8',-1]]){Ir(c,-w/2+r,y-8,w,8,1.5,1.8);R('#fff6dc',-w/2+r+3,y-6,w-6,2.4);y-=8}},
 basin(){Ir('#e8f4f2',-5,-24,10,24,2);I('#fff',()=>{x.moveTo(-20,-38);qd(-16,-18,0,-18);qd(16,-18,20,-38);x.closePath()});Ie('#7fd0e0',0,-38,19,5.5);L(INK,5,0,-40,0,-52);L(GOLD,2.6,0,-40,0,-52);L(INK,5,0,-52,7,-50);L(GOLD,2.6,0,-52,7,-50)},
 towels(){let y=0;for(const c of ['#fff','#7fd0e0','#fff','#ff9ab8']){Ir(c,-17,y-10,34,10,4,1.9);L('#0002',1.6,-10,y-5,12,y-5);y-=9}},
 roots(){for(const[a,b,w]of[[-20,-34,7],[-6,-46,9],[10,-38,7],[22,-22,6]]){L(INK,w+3.6,0,0,a*.6,b*.6,a,b);L('#7a5634',w,0,0,a*.6,b*.6,a,b)}Ie('#ffcf5a',-8,-20,5,4,0,1.6);Ie('#ffcf5a',8,-14,4,3.2,0,1.6);Ie('#9a7244',0,-3,15,6)}};
function propPic(k,o={}){const b=BOX[k],w=k==='table'?o.w*TS+20:b[0];return pose('f|'+[k,o.v||0,o.s||0,o.w||1,o.th||0].join(),w,b[1],b[2],()=>DRAW[k](o))}

/* small things lying about, about 24 across, middle at 0,0 */
const THING={
 coin(){Ie(GOLD,0,0,7,7,0,1.8);O('#a86a1c',1.6,()=>x.arc(0,0,4,0,TAU));el('#fff3c0',-2.4,-2.6,1.6,1.1)},
 candle(){Ir('#fbf3dc',-4,-8,8,16,2);el('#ffb13c',0,-12,3,4.6);el('#fff3b0',0,-11,1.4,2.4);Ie(GOLD,0,9,9,3,0,1.7)},
 clock(){Ie('#d8434f',-6,-8,4.4,4);Ie('#d8434f',6,-8,4.4,4);Ie(CREAM,0,1,10,10);L(INK,2,0,1,0,-5);L(INK,2,0,1,4,3);L(INK,3,-6,9,-8,12);L(INK,3,6,9,8,12)},
 biscuit(){Ie('#d99a4e',0,0,11,10);for(const[a,b]of[[-4,-3],[3,-4],[5,3],[-2,4],[-6,3]])el('#6b3a1c',a,b,1.8)},
 socks(){for(const q of [-5,4]){I('#d8434f',()=>{x.moveTo(q-4,-11);x.lineTo(q+4,-11);x.lineTo(q+4,2);qd(q+11,4,q+9,9);qd(q+2,11,q-4,8);x.closePath()},1.9);L('#fff',2.2,q-3,-6,q+3,-6);L('#fff',2.2,q-3,-1,q+3,-1)}},
 box(){Ir('#8a5aa8',-11,-4,22,14,2.5);Ip('#a97cc6',-11,-4,-8,-13,14,-13,11,-4);L(GOLD,2.6,11,3,16,3);L(GOLD,2.6,16,3,16,-2);tx('♪',0,3.5,11,'#ffe9a0')},
 sheet(){I('#eef2fa',()=>{x.moveTo(-10,10);qd(-13,-12,0,-13);qd(13,-12,10,10);qd(5,6,3,11);qd(0,7,-4,11);qd(-6,7,-10,10)});el(INK,-3.4,-3,1.6,2.2);el(INK,3.4,-3,1.6,2.2)},
 chute(){Ir('#8fa0b0',-10,-12,20,23,3);Ir('#33262e',-7,-8,14,10,2,1.8);Ip('#ffd45a',-5,4,5,4,0,10)},
 whistle(){Ie('#f0b84a',-2,2,8,7.5);Ir('#f0b84a',-2,-6,15,7,2);el(INK,-2,2,2.6);L('#d8434f',2.2,-9,-2,-12,-9)},
 medal(){Ip('#4f8fd0',-7,-12,7,-12,3,0,-3,0);Ie(GOLD,0,5,8,8);tx('1',0,5.6,9,'#8a5a14')},
 horn(){I('#d5dbe6',()=>{x.moveTo(-12,6);x.lineTo(5,-10);x.lineTo(12,3);x.closePath()});Ie('#aab4c8',8.6,-3.6,4,7.4,-.5,1.8)},
 teddy(){for(const q of [-6,6])Ie('#b07a44',q,-10,4,4);Ie('#b07a44',0,-5,8.5,7.5);Ie('#b07a44',0,6,7.5,6.5);el('#e8c698',0,-3,4,3);el(INK,-3,-7,1.2);el(INK,3,-7,1.2);el(INK,0,-4,1.5,1)},
 spoon(){L(INK,6.4,-10,11,4,-4);L('#c98a4a',3.4,-10,11,4,-4);Ie('#c98a4a',7,-8,6.4,5,-.8)},
 bottle(){Ir('#d8434f',-9,-7,18,18,6);Ir('#fbeed2',-3.5,-13,7,7,1.5);O('#fff8',2,()=>{x.moveTo(-4,-2);x.lineTo(-4,6);x.moveTo(1,-2);x.lineTo(1,6)})},
 specs(){for(const q of [-6,6])Ie('#cfe6f4',q,0,5.6,5.6,0,2.4);L(INK,2.4,-1,-1,1,-1);L(INK,2.4,-11.5,-1,-14,-5);L(INK,2.4,11.5,-1,14,-5)},
 shoe(){I('#e0668f',()=>{x.moveTo(-12,-6);qd(-5,2,3,2);qd(12,3,12,8);x.lineTo(-4,8);qd(-6,2,-9,2);x.lineTo(-9,10);x.lineTo(-12,10);x.closePath()});Ie(GOLD,6,2,2.4,2.4,0,1.4)},
 duck(){Ie('#ffd45a',0,3,11,8);Ie('#ffd45a',5,-7,6.4,6);Ip('#ff8a3c',10,-8,16,-6,10,-4);el(INK,6.4,-8.4,1.4);O('#d8a02c',2,()=>x.arc(-3,3,4,.2,2.6))},
 sock1(){I('#8fc93f',()=>{x.moveTo(-6,-12);x.lineTo(4,-12);x.lineTo(4,3);qd(12,5,10,10);qd(2,13,-6,9);x.closePath()});for(const y of [-7,-1,5])L('#c98be0',2.6,-5,y,3,y)},
 mono(){Ie('#cfe6f4',-1,-2,8.5,8.5,0,3);O(GOLD,2,()=>{x.arc(-1,-2,8.5,0,TAU);x.moveTo(6,4);qd(12,6,9,13)})},
 sack_(){}};
const LOSTPIC={nodd:'medal',harka:'horn',tag:'teddy',snoot:'spoon',shiver:'bottle',blink:'specs',waltz:'shoe',paddle:'duck',pym:'sock1',peek:'mono'};
const thing=(k,z=1)=>pose('t|'+k+z,34*z,34*z,17*z,()=>{x.scale(z,z);THING[k]()});
function caseArt(op){Ir('#c9673a',-15,-9,30,20,4);R('#8a3f20',-9,-9,4,20);R('#8a3f20',5,-9,4,20);O(INK,3,()=>x.arc(0,-10,5,Math.PI,TAU));if(op){Ip('#a84f2a',-15,-9,-12,-22,12,-22,15,-9);R('#fff3c0',-11,-10,22,3)}else Ir(GOLD,-3.5,-3,7,6,1.5,1.6);for(const[a,b,c]of[[-11,5,'#fff'],[11,-3,'#7fd0e0']])el(c,a,b,2.2)}

/* ---------- a floor, painted once ---------- */
const MG=3;/* tiles of earth painted round the building */
function tilePaint(s,i,tx_,ty_,C){const X=tx_*TS,Y=ty_*TS,sf=s.sf[i],th=themeOf(s.f);
  if(sf===3)return R('#1b6d82',X,Y,TS+.5,TS+.5);
  if(sf===0){R(C.car,X,Y,TS+.5,TS+.5);x.save();x.beginPath();x.rect(X,Y,TS,TS);x.clip();if(th===0){/* fans */for(const[a,b]of[[0,TS],[TS,TS],[TS/2,TS/2+TS],[TS/2,TS/2]])for(let r=20;r>4;r-=6){O(r===20?C.pat+'88':C.pat+'44',1.3,()=>x.arc(X+a,Y+b,r,Math.PI,TAU))}}
      else if(th===1){L(C.pat+'66',2,X,Y+10,X+TS,Y+10);L(C.pat+'66',2,X,Y+30,X+TS,Y+30);for(const a of [10,30])P(C.car2,X+a,Y+13,X+a+6,Y+20,X+a,Y+27,X+a-6,Y+20)}
      else if(th===2){O(C.pat+'66',1.6,()=>{x.moveTo(X+20,Y);x.lineTo(X+40,Y+20);x.lineTo(X+20,Y+40);x.lineTo(X,Y+20);x.closePath()});P(C.car2,X+20,Y+11,X+29,Y+20,X+20,Y+29,X+11,Y+20);el(C.pat+'aa',X+20,Y+20,2)}
      else if(th===3){for(let k=0;k<4;k++){R(C.car2,X,Y+k*10+1,TS,7.4,1);L(C.pat+'88',1.2,X,Y+k*10+9.4,X+TS,Y+k*10+9.4)}}
      else{O(C.pat+'55',1.6,()=>{x.arc(X+20,Y+20,13,0,TAU);x.moveTo(X+26,Y+20);x.arc(X+20,Y+20,6,0,TAU)});for(const[a,b]of[[0,0],[40,0],[0,40],[40,40]])el(C.pat+'55',X+a,Y+b,4)}x.restore()}
  else{if(th===1||th===3&&sf!==4){const n=th===3?4:2,z=TS/n;for(let a=0;a<n;a++)for(let b=0;b<n;b++)R((a+b+(th===3?0:0))%2?C.hard:th===3?mix(C.hard,C.hard2,.5+hsh(tx_*4+a,ty_*4+b)*.5):C.hard2,X+a*z,Y+b*z,z+.4,z+.4);if(th===3)for(let a=0;a<=n;a++){L('#ffffff33',.8,X+a*z,Y,X+a*z,Y+TS);L('#ffffff33',.8,X,Y+a*z,X+TS,Y+a*z)}}
    else if(th===4){R(mix(C.hard,C.hard2,hsh(tx_,ty_)),X,Y,TS+.5,TS+.5);L('#0003',1.8,X,Y+TS,X+TS,Y+TS);L('#0003',1.8,X+(ty_%2?20:0),Y,X+(ty_%2?20:0),Y+TS);L('#fff1',1.6,X+2,Y+2,X+TS-2,Y+2);if(hsh(tx_,ty_,5)<.2)O('#0002',1.6,()=>{x.moveTo(X+8,Y+10);x.lineTo(X+18,Y+20);x.lineTo(X+15,Y+30)})}
    else{/* boards */for(let k=0;k<2;k++){R(mix(C.hard,C.hard2,hsh(Math.floor((tx_+k)/2),ty_*2+k,3)),X,Y+k*20,TS+.5,20.4);L('#0003',1.4,X,Y+k*20,X+TS,Y+k*20);if((tx_+ty_*2+k)%3===0)L('#0003',1.4,X+13,Y+k*20,X+13,Y+k*20+20)}}
    if(sf===4){/* below the tide line: wet, with a wavy mark */R('#2f8aa055',X,Y,TS+.5,TS+.5);for(const b of [12,30])O('#e9ffff66',1.6,()=>{x.moveTo(X,Y+b);qd(X+10,Y+b-5,X+20,Y+b);qd(X+30,Y+b+5,X+40,Y+b)})}}
  if(sf===2){/* creaky board: lifted, split, easy to tell */R('#c98f58',X+3,Y+5,TS-6,12,2);R('#b87c46',X+3,Y+22,TS-6,12,2);O(INK,1.8,()=>{rr(X+3,Y+5,TS-6,12,2);rr(X+3,Y+22,TS-6,12,2)});for(const[a,b]of[[8,11],[32,11],[8,28],[32,28]])el(INK,X+a,Y+b,1.5);L(INK,1.6,X+16,Y+6,X+20,Y+11,X+17,Y+16);L(INK,1.6,X+25,Y+23,X+22,Y+28,X+26,Y+33)}}
let FLOORC=null,WALLC=null,MAPZ=1;
function bakeFloor(s){const C=PAL[themeOf(s.f)],W=s.W,H=s.H,th=themeOf(s.f);MAPZ=Math.min(SC,2);
  FLOORC=mk((W+MG*2)*TS,(H+MG*2)*TS,0,MAPZ,()=>{x.setTransform(MAPZ,0,0,MAPZ,MG*TS*MAPZ,MG*TS*MAPZ);/* the earth the hotel was dug into */R(C.soil,-MG*TS,-MG*TS,(W+MG*2)*TS,(H+MG*2)*TS);for(let i=0;i<W*H*.5;i++){const a=hsh(i,1,s.f)*(W+6)*TS-120,b=hsh(i,2,s.f)*(H+6)*TS-120,r=3+hsh(i,3)*11;el(mix(C.soil,i%3?'#000000':'#ffffff',.08),a,b,r,r*.7,hsh(i,4)*3)}
    for(let i=0;i<14;i++){const a=hsh(i,8,s.f)*(W+5)*TS-100,b=hsh(i,9,s.f)*(H+5)*TS-100,k=i%5;x.save();x.translate(a,b);x.rotate(hsh(i,7)*6);x.globalAlpha=.45;if(k===0){O('#d8cdb8',4,()=>{x.moveTo(-9,0);x.lineTo(9,0)});for(const[q,w]of[[-10,-3],[-10,3],[10,-3],[10,3]])el('#d8cdb8',q,w,3.6)}else if(k===1){O('#d8cdb8',2.4,()=>{for(let q=0;q<13;q+=.4)x.lineTo(Math.cos(q)*q,Math.sin(q)*q)})}else if(k===2){O('#e08a9a',4,()=>{x.moveTo(-12,3);qd(-4,-8,2,2);qd(7,9,13,0)})}else if(k===3){Ie('#8f9ab0',0,0,9,6);el('#c0c8d8',-3,-2,3,1.5)}else{Ir('#7a5a44',-6,-9,9,14,2);Ir('#7a5a44',-6,2,16,7,3)}x.restore()}x.globalAlpha=1;
    for(let i=0;i<W*H;i++)if(s.t[i]!==1)tilePaint(s,i,i%W,Math.floor(i/W),C);
    /* pools: rim, depth, tiles below */for(let i=0;i<W*H;i++)if(s.sf[i]===3&&s.t[i]!==1){const X=i%W*TS,Y=Math.floor(i/W)*TS,dry=j=>s.sf[j]!==3||s.t[j]===1;R('#2387a0',X,Y,TS+.5,TS+.5);for(let a=0;a<2;a++)for(let b=0;b<2;b++)if((a+b)%2)R('#2b93ab',X+a*20,Y+b*20,20,20);if(dry(i-W)){R('#0f4a5e',X,Y,TS+.5,13);R('#e8f4f2',X,Y,TS+.5,4)}if(dry(i+W))R('#e8f4f2',X,Y+TS-4,TS+.5,4);if(dry(i-1))R('#e8f4f2',X,Y,4,TS+.5);if(dry(i+1))R('#e8f4f2',X+TS-4,Y,4,TS+.5)}
    /* rug border where carpet meets hard floor */for(let i=W;i<W*(H-1);i++)if(s.t[i]!==1&&s.sf[i]===0){const X=i%W*TS,Y=Math.floor(i/W)*TS,e=j=>s.t[j]!==1&&(s.sf[j]===1);if(e(i-1))R(C.pat,X,Y,3,TS+.5);if(e(i+1))R(C.pat,X+TS-3,Y,3,TS+.5);if(e(i-W))R(C.pat,X,Y,TS+.5,3);if(e(i+W))R(C.pat,X,Y+TS-3,TS+.5,3)}
    /* soft shade at the foot of walls */const sh=(X,Y,w,h,a,b,c,d)=>{const g=x.createLinearGradient(a,b,c,d);g.addColorStop(0,'#0a041a88');g.addColorStop(1,'#0a041a00');x.fillStyle=g;x.fillRect(X,Y,w,h)};for(let i=0;i<W*H;i++)if(s.t[i]!==1){const X=i%W*TS,Y=Math.floor(i/W)*TS;if(s.t[i-W]===1)sh(X,Y,TS+.3,24,X,Y,X,Y+24);if(s.t[i-1]===1)sh(X,Y,12,TS+.3,X,Y,X+12,Y);if(s.t[i+1]===1)sh(X+TS-12,Y,12.3,TS+.3,X+TS,Y,X+TS-12,Y)}
    /* the lift: a warm box in the wall */const l=s.lift,X=l.tx*TS,Y=l.ty*TS;R('#7a2338',X,Y-8,TS*2,TS+10);for(let k=0;k<4;k++)P('#94304a',X+k*20,Y+20,X+k*20+10,Y+10,X+k*20+20,Y+20,X+k*20+10,Y+30);R('#c98a3c',X,Y-14,TS*2,14);R('#5a2a3a',X+6,Y-12,TS*2-12,9,3)});
  /* walls in their own canvas, drawn a row at a time between the people */
  WALLC=mk(W*TS,(H+1)*TS,0,MAPZ,()=>{x.setTransform(MAPZ,0,0,MAPZ,0,TS*MAPZ);const w=(a,b)=>a<0||b<0||a>=W||b>=H||s.t[b*W+a]===1;for(let b=0;b<H;b++)for(let a=0;a<W;a++)if(s.t[b*W+a]===1){let near=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(!w(a+u,b+v))near=1;if(!near)continue;const X=a*TS,Y=b*TS,S_=!w(a,b+1);
      if(S_){/* papered face */R(C.wall,X,Y+6,TS+.4,34);x.save();x.beginPath();x.rect(X,Y+6,TS+.4,34);x.clip();if(th===0){for(let q=0;q<4;q++)R(C.wall2,X+q*10+2,Y+6,4,20);R(C.trim,X,Y+26,TS+.4,2.4);R(mix(C.wall,'#000000',.25),X,Y+28.4,TS+.4,12);for(let q=0;q<2;q++)O(C.trim+'99',1.2,()=>rr(X+q*20+3,Y+30.5,14,7,1))}
        else if(th===1){for(let r=0;r<4;r++)for(let q=0;q<5;q++){const z=r%2*5;O('#7f9a8a66',1,()=>x.rect(X+q*10-z,Y+7+r*8,10,8))}R(C.trim,X,Y+15,TS+.4,2.6);R(mix(C.wall,'#2a4a40',.4),X,Y+35,TS+.4,5)}
        else if(th===2){R('#2a1218',X,Y+10,TS+.4,24);let q=X,i=0;const cs=['#a8434b','#c79a45','#3f7f6a','#6f4a8a','#d8c8a0','#466a9a'];while(q<X+TS){const v=3+hsh(a,i,b)*4;R(cs[Math.floor(hsh(i,a,b+7)*6)],q,Y+34-14-hsh(i,b,a)*8,v,24,.6);q+=v+.7;i++}R(C.trim,X,Y+33,TS+.4,2.2);R('#4a1f24',X,Y+35.2,TS+.4,5)}
        else if(th===3){for(let q=0;q<2;q++){R(C.wall2,X+q*20+1,Y+7,18,14,2)}R(C.trim,X,Y+23,TS+.4,8);for(let q=0;q<4;q++)O('#bff2ee',1.5,()=>{x.arc(X+q*10+5,Y+29,4,Math.PI,TAU)});R('#d8b48c',X,Y+31,TS+.4,9)}
        else{for(let q=0;q<2;q++){const z=X+q*20+10;P(C.wall2,z,Y+9,z+6,Y+17,z,Y+25,z-6,Y+17)}R(C.trim,X,Y+28,TS+.4,2);R(mix(C.wall,'#000000',.35),X,Y+30,TS+.4,10);if(hsh(a,b,2)<.45)F('#4a3444',()=>{x.moveTo(X+8,Y+6);x.lineTo(X+30,Y+6);x.lineTo(X+24,Y+20);x.lineTo(X+18,Y+15);x.lineTo(X+13,Y+24);x.closePath()});if(hsh(a,b,3)<.35)O('#6b4a34',3,()=>{x.moveTo(X+20,Y+4);qd(X+28,Y+18,X+18,Y+34)})}
        const g=x.createLinearGradient(0,Y+6,0,Y+18);g.addColorStop(0,'#0008');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(X,Y+6,TS+.4,12);x.restore();
        /* now and then a picture, a number or a pipe */const h=hsh(a,b,11);if(h<.16&&!w(a,b+1)&&!s.lamps.some(l=>Math.abs(l.x-X-20)<26&&Math.abs(l.y-Y-40)<30)){Ir(C.trim,X+10,Y+8,20,17,1.5,1.6);R(['#7fb6d8','#e8c890','#8fb08a'][Math.floor(h*180)%3],X+12.5,Y+10.5,15,12);el(['#6b8f5a','#c23f5e','#3f5a7a'][Math.floor(h*300)%3],X+20,Y+20,6,4.4)}}
      const ct=Y-16,cb=S_?Y+8:Y+TS-15.5;R(C.cap,X,ct,TS+.4,cb-ct);/* top edge lines */if(!w(a,b-1))R(C.cap2,X,ct,TS+.4,3);if(S_)R(C.trim,X,Y+5,TS+.4,3.4);if(!w(a-1,b))R(C.cap2,X,ct,3,cb-ct);if(!w(a+1,b))R(C.cap2,X+TS-3,ct,3.4,cb-ct)}});
  LMC=null}

/* ---------- light: a small dark picture laid over the scene ---------- */
const LZ=.2;let LM=null,LMx=null,LMC=null;
/* what a lamp can reach, as a many-sided shape */
function reach(s,X,Y,r,n=90,tall=0){const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,dx=Math.cos(a),dy=Math.sin(a);let d=0;while(d<r){d+=7;const t=at(s,X+dx*d,Y+dy*d);if(blind(t)&&(t===1||!tall||t===5)&&!(t===5&&dy>=0)){d+=dy<0?20:9;break}}p.push(X+dx*Math.min(d,r),Y+dy*Math.min(d,r))}return p}
function lamp(g,p,X,Y,r,c,a){g.save();g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.closePath();g.clip();const q=g.createRadialGradient(X,Y,0,X,Y,r);const h=n=>Math.round(n*255*a).toString(16).padStart(2,'0');q.addColorStop(0,c+h(1));q.addColorStop(.45,c+h(.62));q.addColorStop(.8,c+h(.2));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2);g.restore()}
/* lamps that do not move are laid down once each time one is lit */
function bakeLight(s){const C=PAL[themeOf(s.f)],c=document.createElement('canvas'),z=LZ;c.width=Math.ceil((s.W+MG*2)*TS*z);c.height=Math.ceil((s.H+MG*2)*TS*z);const g=c.getContext('2d');g.setTransform(z,0,0,z,MG*TS*z,MG*TS*z);g.fillStyle=s.cur.mod==='dark'?'#3a3370':C.amb;g.fillRect(-999,-999,9999,9999);g.globalCompositeOperation='lighter';for(const l of s.lamps)lamp(g,reach(s,l.x,l.y+18,l.r+24),l.x,l.y+18,l.r+24,C.lamp,.62);for(const b of s.boil)if(b.on)lamp(g,reach(s,b.x,b.y,b.big?420:215,90,1),b.x,b.y-14,b.big?420:215,'#ff9a48',.85);const l=s.lift;lamp(g,reach(s,l.x,l.y+16,170),l.x,l.y+14,170,'#ffdf9a',.8);LMC=c;LMC.lit=s.boil.filter(b=>b.on).length}
/* ===== SOUND: made from oscillators and noise, started by the first touch ===== */
const A=(()=>{let c=null,m,mus,nb,next=0,beat=0;const hz=n=>220*Math.pow(2,n/12),off_=()=>!c||S.mute;
 const start=()=>{if(c){if(c.state==='suspended'&&!asleep)c.resume().catch(()=>{});return}try{c=new(window.AudioContext||window.webkitAudioContext)();m=c.createGain();m.gain.value=S.mute?0:.55;mus=c.createGain();mus.gain.value=.8;const k=c.createDynamicsCompressor();mus.connect(m);m.connect(k);k.connect(c.destination);nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){c=null}};
 const t=(n,d=.15,v=.2,ty='triangle',w=0,sl=0,to)=>{if(off_())return;try{const o=c.createOscillator(),g=c.createGain(),T0=c.currentTime+w,f=hz(n);o.type=ty;o.frequency.setValueAtTime(f,T0);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*sl),T0+d);g.gain.setValueAtTime(0,T0);g.gain.linearRampToValueAtTime(v,T0+.006);g.gain.exponentialRampToValueAtTime(.001,T0+d);o.connect(g);g.connect(to||m);o.start(T0);o.stop(T0+d+.03)}catch(e){}};
 const n=(d,v,fr,ty='bandpass',w=0,to=0)=>{if(off_())return;try{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),T0=c.currentTime+w;s.buffer=nb;s.loop=true;f.type=ty;f.frequency.setValueAtTime(fr,T0);if(to)f.frequency.exponentialRampToValueAtTime(to,T0+d);g.gain.setValueAtTime(v,T0);g.gain.exponentialRampToValueAtTime(.001,T0+d);s.connect(f);f.connect(g);g.connect(m);s.start(T0,Math.random()*.4);s.stop(T0+d+.03)}catch(e){}};
 const seq=(a,g=.08,d=.25,v=.16,ty)=>a.forEach((q,i)=>t(q,d,v,ty,i*g)),PEN=[0,2,4,7,9,12,14,16,19,21,24];const last={};
 const fx={tap:()=>t(12,.05,.09),go:()=>t(7,.05,.05,'sine'),go2:()=>{t(7,.05,.06,'sine');t(12,.06,.07,'sine',.05)},stop:()=>t(0,.07,.06,'sine'),knock:()=>{for(const w of [0,.16,.32]){n(.07,.5,420,'bandpass',w);t(-17,.08,.35,'sine',w,.7)}},no:()=>t(-4,.12,.1,'square',0,.8),foot:a=>{const v=a?.075:.03;n(.05,v,[320,900,700,1500][a>>1&3]||400,'lowpass')},
  stoke:i=>{n(.09,.4,700,'bandpass',0,260);t(-12,.12,.28,'sine',0,.6);t(PEN[Math.min(i,10)],.18,.15,'triangle',.02)},perfect:i=>{n(.12,.45,900,'bandpass',0,300);t(-12,.14,.3,'sine',0,.6);t(12+PEN[Math.min(i,10)],.35,.15,'sine',.02);t(24+PEN[Math.min(i,10)],.4,.09,'sine',.07)},
  miss:q=>{n(q?.25:.6,q?.12:.42,2600,'highpass',0,900);t(-10,.22,q?.06:.2,'sawtooth',0,.55)},lit:()=>{n(.9,.4,180,'lowpass',0,900);seq([0,7,12,16,19],.07,.6,.17);t(-24,.8,.35,'sine',0,1.3)},big:()=>{n(2.4,.5,120,'lowpass',0,1200);seq([-12,0,7,12,16,19,24,28],.12,1.4,.17);t(-24,2,.4,'sine',0,1.5)},
  bell:()=>{for(const w of [0,.28,.56]){t(24,.9,.17,'sine',w);t(31,.7,.08,'sine',w);t(36.2,.4,.05,'sine',w)}},ding:()=>{t(24,1,.14,'sine');t(28,.9,.06,'sine')},gate:()=>{n(.35,.14,1800,'bandpass',0,600);n(.3,.1,900,'bandpass',.1)},
  huh:()=>{t(3,.12,.1,'sine',0,1.35)},hm:()=>{t(8,.09,.08,'sine',0,1.2)},spot:()=>{t(14,.1,.2,'square');t(20,.3,.18,'square',.1);n(.2,.2,1200)},gave:()=>t(5,.4,.09,'sine',0,.55),tuck:()=>{seq([12,7,8,3,0],.22,.5,.16,'sine');n(.4,.16,400,'lowpass',.1)},snuff:()=>n(.5,.2,1400,'bandpass',0,200),
  tip:i=>t(19+PEN[i%6],.07,.07,'triangle'),pay:()=>seq([19,23,26],.05,.12,.09),item:()=>seq([7,12,16],.06,.18,.13),find:()=>seq([12,16,19,24],.09,.4,.15),rare:()=>seq([7,12,16,19,24,28,31],.09,.6,.15),back:()=>seq([4,7,12,11,12,16],.12,.5,.15,'sine'),friend:()=>seq([0,4,7,4,7,12,16],.09,.35,.17),
  creak:()=>{t(-4,.3,.13,'sawtooth',0,1.5);t(-9,.2,.1,'sawtooth',.12,1.7)},into:()=>{n(.1,.25,500);t(-14,.1,.2,'sine',.05,.7)},roll:()=>{n(1,.35,160,'lowpass',0,320);seq([19,24,19,24,19],.09,.08,.07,'square')},bump:()=>{n(.4,.6,200,'lowpass');t(-26,.4,.5,'sine',0,.5)},crash:()=>{n(.5,.5,1400);n(.6,.4,500,'lowpass',.05);t(-20,.3,.4,'square',0,.5)},
  splash:()=>n(.4,.25,900,'bandpass',0,2200),ring:()=>{for(let i=0;i<5;i++)t(i%2?26:24,.06,.12,'square',i*.07)},whistle:()=>{t(26,.25,.13,'sine',0,1.2);t(29,.35,.13,'sine',.28,.8)},doze:()=>seq([19,16,12,7],.13,.5,.1,'sine'),eye:()=>{t(2,.7,.12,'sawtooth',0,1.04)},stir:()=>n(.7,.1,300,'lowpass'),call:()=>{t(16,.6,.2,'sawtooth',0,1.3);t(17,.6,.15,'sawtooth',0,1.3)},
  tide:()=>n(1.6,.3,300,'lowpass',0,1400),low:()=>n(1.6,.2,1200,'lowpass',0,200),sense:()=>seq([0,1,7],.1,.3,.14,'triangle'),bark:()=>{t(0,.09,.25,'sawtooth',0,.6);t(0,.09,.25,'sawtooth',.18,.6)},purr:()=>{for(let i=0;i<8;i++)n(.05,.12,160,'lowpass',i*.07)},pillow:()=>{n(.3,.3,500,'lowpass');t(12,.3,.15,'sine',.05,.7)},card:()=>{n(.06,.12,2400);t(12,.12,.09)},buy:()=>seq([12,19],.07,.2,.13),win:()=>seq([0,4,7,12,7,12,16,19,24],.12,.6,.17),lose:()=>seq([7,3,0,-5],.25,.7,.15,'triangle'),gurgle:()=>{for(let i=0;i<6;i++)t(-10+Math.random()*8,.1,.12,'sine',i*.13,1.6)},lift:()=>{t(-20,1.2,.16,'sawtooth',0,.7);n(1,.08,200,'lowpass')}};
 /* a small music box in three-time. Each wing has its own four chords. */
 const CH=[[[0,3,7],[-4,0,3],[5,8,12],[-5,-1,2]],[[0,4,9],[2,5,9],[-5,-1,5],[0,4,7]],[[0,3,7],[1,5,8],[-2,2,5],[-5,-1,2]],[[0,4,7],[5,9,12],[4,7,11],[-5,-1,5]],[[0,3,8],[-2,1,6],[3,6,10],[-5,-1,2]]],MEL=[[2,-1,1,0,-1,-1],[0,1,2,1,-1,0],[2,2,-1,1,0,-1],[1,-1,-1,0,-1,2]];
 return{start,get ctx(){return c},fx:(k,a)=>{const w=clock;if(last[k]&&w-last[k]<.04)return;last[k]=w;fx[k]&&fx[k](a|0)},vol(){if(m)m.gain.value=S.mute?0:.55},sleep(){if(c&&c.state==='running')c.suspend().catch(()=>{})},
  tick(o){if(!c||S.mute||c.state!=='running')return;const T0=c.currentTime;if(T0<next-.06)return;if(next<T0-.3)next=T0;const sp=o.bell?.17:o.chase?.2:o.quiet?.36:.285,w=Math.max(0,next-T0);next+=sp;const st=beat++,bar=Math.floor(st/6)%8,p=st%6,ch=CH[o.wing][bar%4],mo=MEL[(Math.floor(st/24)+bar)%4];if(o.hush)return;
   if(p===0)t(ch[0]-24+(ch[0]>4?-12:0),1.1,.12,'sine',w,0,mus);if((p===2||p===4)&&!o.quiet){t(ch[1]-12,.3,.032,'triangle',w,0,mus);t(ch[2]-12,.3,.028,'triangle',w,0,mus)}const k=mo[p];if(k>=0&&(bar%4!==3||p<3)){t(ch[k]+12,.9,.05,'sine',w,0,mus);t(ch[k]+24,.35,.018,'sine',w,0,mus)}if(o.chase){t(p%2?-23:-24,.12,.16,'square',w,.8,mus)}if(o.bell&&p%2===0)t(31,.05,.03,'square',w,0,mus)}}})();
/* ===== SAVE ===== */
const KEY='sleepwalk-hotel-1';let S=newSave(),storeOK=true,asleep=false;
/* inside a feed the game's name is already on the screen */const FED=document.documentElement.dataset.feed!==undefined;if(FED)$('stage').classList.add('fed');
function load(){try{const t=localStorage.getItem(KEY);if(t){const o=mend(JSON.parse(t));if(o)S=o}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));storeOK=true}catch(e){storeOK=false}}
/* ===== STATE ===== */
let s=null,mode='',W=0,H=0,DPR=1,Z=1,VT=0,VB=0,quality=1,cam={x:0,y:0,z:1},gate=0,gateTo=0,acc=0,hold=0,shake=0,kick=0,after=null,afterT=0,intro=null,tuck=null,deskW=0,fade=1,tale=0;
const parts=[],rings=[],pops=[],bubbles=[],inp={on:false,id:-1,x0:0,y0:0,hit:false,up:null,use:-1},keys={};let usedKeys=false,moved=0;const MOUSE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const LOW=()=>calm;
/* ===== EFFECTS ===== */
function puff(X,Y,n,c,v=60,o={}){if(LOW())n=Math.ceil(n/3);for(let i=0;i<n&&parts.length<240;i++){const a=o.a!=null?o.a+(Math.random()-.5)*(o.w||1):Math.random()*TAU,u=v*(.4+Math.random()*.8);parts.push({x:X+(Math.random()-.5)*(o.r||8),y:Y+(Math.random()-.5)*(o.r||8),vx:Math.cos(a)*u,vy:Math.sin(a)*u-(o.up||0),t:0,l:(o.l||.7)*(.6+Math.random()*.7),c:Array.isArray(c)?c[i%c.length]:c,s:(o.s||3)*(.6+Math.random()*.8),g:o.g||0,k:o.k||0,rot:Math.random()*6})}}
const pop=(X,Y,t,c='#ffe27a',z=15)=>{if(pops.length>14)pops.shift();pops.push({x:X,y:Y,t,c,z,a:0})};
function bubble(X,Y,t,g){for(let i=bubbles.length-1;i>=0;i--)if(bubbles[i].g===g)bubbles.splice(i,1);bubbles.push({x:X,y:Y,t,g,a:0})}
const MUTTER={nodd:['Left… right… snore…','At ease, pillow.','Who goes… zzz.'],harka:['Speak up, dear…','Was that a mouse?','…such a loud carpet.'],tag:['Are we there yet?','…five more minutes…','Wait for me…'],snoot:['More salt…','I smell… porter?','Mmm. Coal soup.'],shiver:['So c-c-cold…','Is it w-warm there?','Socks. More socks.'],blink:['Chapter nine…','Too dark to read…','Hmm. Footnote.'],waltz:['One two three…','…and turn!','Lead, dear, lead.'],paddle:['Ahoy…','Man over bed…','Tide is nice…'],pym:['You first.','No, you first.','Same dream?'],peek:['I am not asleep…','I see… nothing.'],duchess:['To the west wing, bed!'],gravy:['Who wants seconds?','Where is that spoon…'],maestro:['Softly… softly…'],tide:['Pass the soap, dear.'],nethers:['No running. No breathing.','Turn it down. Save coal.']};
const TUCKSAY={nodd:'“Lights out, soldier!”',harka:'“Such cold ears. Under you go.”',tag:'“Night night. Teddy says so.”',snoot:'“Leave to simmer until morning.”',shiver:'“There. Now we are both warm.”',blink:'“The end. Good night.”',waltz:'“And… bow. And… bed.”',paddle:'“Hammock time, sailor.”',pym:'“Tuck the left.” “Tuck the right.”',peek:'“I saw that.”',duchess:'“Room for one more!”',gravy:'“Too thin! Rest first, then soup.”',maestro:'“Shhh. This is the quiet part.”',tide:'“Clean ears, clean sheets.”',nethers:'“Staff must be horizontal by ten.”'};
/* ===== EVENTS: what the rules say happened, as sound and motion ===== */
function events(){for(const e of s.ev)switch(e.k){
 case'noise':if(e.r>0&&(e.kind!=='step'||e.r>30))rings.push({x:e.x,y:e.y,r:e.r,t:0,k:e.kind});if(e.kind==='ring')A.fx('ring');break;
 case'foot':A.fx('foot',(e.run?1:0)|((e.sf===3?3:e.sf===0?0:1)<<1));if(e.sf===3)puff(e.x,e.y,4,'#d8fbff',50,{up:40,g:160,l:.5,s:2});else if(e.run)puff(e.x,e.y+2,2,'#ffffff66',16,{l:.4,s:3});break;
 case'creak':A.fx('creak');pop(e.x,e.y-46,'creeeak','#ffd0a0',14);break;
 case'near':break;case'knock':A.fx('knock');pop(e.x,e.y-20,'KNOCK KNOCK','#ffe27a',17);kick=.6;break;
 case'stoke':kick=1;A.fx(e.pf?'perfect':'stoke',e.c);puff(e.x,e.y-34,e.pf?12:6,e.pf?['#fff3b0','#ffb13c']:['#ff9a3c','#ffca5a'],e.pf?110:70,{up:50,g:120,l:.6});puff(e.x,e.y-96,3,'#ffffff88',20,{up:36,l:.9,s:6,k:1});if(e.pf)pop(e.x,e.y-128,'Perfect! +2','#fff3b0',16);break;
 case'share':puff(e.x,e.y-34,4,['#ff9a3c'],60,{up:40});break;case'maid':puff(e.x,e.y-34,4,['#ff9a3c'],50,{up:30});break;
 case'miss':A.fx('miss',e.quiet);puff(e.x,e.y-60,e.quiet?5:16,'#ffffffaa',e.quiet?40:120,{l:1,s:8,k:1});shake=e.quiet?.1:.45;pop(e.x,e.y-128,e.quiet?'Phew. Nobody heard':'HISSS!',e.quiet?'#c8f0d0':'#ffb0a0',e.quiet?14:19);if(S.lit<2)tip('Tap when the needle is on gold',2.6);break;
 case'lit':A.fx(e.big?'big':'lit');hold=e.big?.22:.07;shake=e.big?.9:.3;fadeLit=1;puff(e.x,e.y-34,e.big?70:26,['#ffdf6a','#ff9a3c','#ff6a3c','#fff3b0'],e.big?240:150,{up:70,g:90,l:1.1,s:4});puff(e.x,e.y-98,6,'#ffffff99',26,{up:46,l:1.4,s:9,k:1});if(s.boss&&s.boss.k==='nethers'&&!e.big&&s.boil.every(b=>b.on||b.big))later(.5,()=>tip('Now the great one, in the middle!',4));break;
 case'bell':A.fx('bell');goalKick();break;
 case'huh':bubble(e.x,e.y,'?',e.g);A.fx('huh');break;case'hm':A.fx('hm');break;case'sniff':bubble(e.x,e.y,'sniff',e.g);A.fx('huh');break;case'splash':bubble(e.x,e.y,'!',e.g);A.fx('splash');puff(e.x,e.y,8,'#d8fbff',70,{up:60,g:200});break;
 case'spot':bubble(e.x,e.y,'!',e.g);A.fx('spot');shake=.25;if(S.caught<2&&s.f<3)tip('Hide! '+(MOUSE?'Click':'Tap')+' a wardrobe or a table',2.6);break;case'gave':bubble(e.x,e.y,'…',e.g);A.fx('gave');break;
 case'caught':startTuck(e);break;case'late':if(e.left<=0)startTuck({g:null,left:0,late:1});else{tuckNote='The lift left without you. You took the laundry chute'+(s.f?', and it cost a candle.':'.')}break;
 case'pillow':A.fx('pillow');puff(e.x,e.y-30,18,'#fff',90,{l:1.2,s:4,g:50});pop(e.x,e.y-70,'Pillow swap!','#fff',17);break;
 case'tip':tipN++;A.fx('tip',tipN);pop(e.x,e.y-56,'+'+e.n,'#ffe27a',14);hud.t=0;break;case'pay':if(e.n)pop(e.x,e.y-70,'+'+e.n,'#ffe27a',19);A.fx('pay');break;
 case'found':A.fx('item');if(e.it==='candle'){pop(e.x,e.y-50,'+1 candle','#fff3b0',17)}else{pop(e.x,e.y-50,ITEM[e.it].n,'#fff',15);if(!S.met['i_'+e.it])tip(ITEM[e.it].n+': '+ITEM[e.it].t,3.4)}break;
 case'full':pop(e.x,e.y-50,'Pockets are full','#ffd0c0',14);break;
 case'thing':A.fx('find');tip('Found: '+GUEST[e.g].thing+'. Bring it to '+GUEST[e.g].n+(GUEST[e.g].shy?' from behind':''),4.2);break;
 case'back':{A.fx('back');puff(e.x,e.y-40,16,['#ff9ab8','#ffe27a','#fff'],80,{up:40,l:1.3,k:2,s:5});pop(e.x,e.y-86,'Sleep tight','#ffd0e0',18);const g=GUEST[e.g];tip(e.up?g.n+' says thank you. '+noteText(e.g,e.lv):g.n+' sleeps soundly',4.6);break}
 case'case':{const c=e.w;A.fx(c==='post'||c==='hat'?'rare':'item');puff(e.x,e.y-10,c==='hat'||c==='post'?26:10,['#ffe27a','#fff','#ff9ab8'],120,{up:60,g:140,l:1});if(c==='tips')tip('A suitcase full of tips: +'+e.n);else if(c==='item')tip('In the suitcase: '+ITEM[e.it].n+'. '+ITEM[e.it].t,3.6);else if(c==='post')showNote({pic:'post',t:'Old postcard: '+POST[e.i][0],p:POST[e.i][1],i:Object.keys(S.post).length+' of '+POST.length+' found'});else showNote({pic:'hat:'+e.i,t:'A hat: '+HAT[e.i],p:'Wear it from the Staff page at the front desk.',i:Object.keys(S.hats).length+' of '+HAT.length+' found'});save();break}
 case'friend':A.fx('friend');puff(e.x,e.y-30,20,['#ffe27a','#fff'],120,{up:60,g:140});showNote({pic:'help:'+e.f,t:HELPER[e.f].n+' was locked in!',p:HELPER[e.f].t,i:s.help&&s.help.k===e.f?'Comes along from now on. Played by the computer.':'Pick your helper at the front desk. Played by the computer.'});save();break;
 case'use':A.fx(e.it==='whistle'?'whistle':e.it==='box'?'doze':'item');S.met['i_'+e.it]=1;if(e.it==='chute'){puff(s.p.x,s.p.y-20,14,'#fff',90);cam.jump=1}if(e.it==='box')rings.push({x:e.x,y:e.y,r:210,t:0,k:'soft'});itemsUI();break;
 case'eat':bubble(e.x,e.y,'yum',-1);A.fx('pillow');break;case'doze':bubble(e.x,e.y,'zzz',-1);A.fx('doze');break;case'purr':A.fx('purr');bubble(e.x,e.y,'purrr',-1);break;case'bark':A.fx('bark');pop(e.x,e.y-40,'Woof!','#fff',18);break;
 case'into':A.fx('into');wardT=.4;break;case'outof':A.fx('into');wardT=.3;break;case'turn':if(near(e.x,e.y))A.fx('hm');break;
 case'aim':A.fx('huh');bubble(e.x,e.y-40,'!',0);break;case'roll':A.fx('roll');break;case'bump':A.fx('bump');shake=.7;puff(e.x,e.y,14,'#ffffffaa',110,{l:.8,s:7,k:1});break;case'crash':A.fx('crash');puff(e.x,e.y-16,12,['#a8683a','#4f8f8a','#fbeed2'],190,{up:80,g:320,l:1,s:6,k:3});break;
 case'stir':A.fx('stir');break;case'eye':A.fx('eye');break;case'call':A.fx('call');shake=.4;bubble(e.x,e.y-6,'PORTER!',-2);break;case'loud':A.fx('win');break;case'quiet':A.fx('gave');break;case'gurgle':A.fx('gurgle');tip('The tide is coming in!',2);break;case'high':A.fx('tide');break;case'low':A.fx('low');break;
 case'sense':A.fx('sense');bubble(e.x,e.y-40,e.to,-3);break;
 case'done':A.fx('ding');gateTo=0;A.fx('gate');mode='leave';afterT=1.15;after=()=>floorDone();save();break}s.ev.length=0}
let fadeLit=0,tipN=0,wardT=0,tuckNote='',laters=[];const later=(t,f)=>laters.push({t,f,s});
const near=(X,Y)=>Math.abs(X-cam.x)<260&&Math.abs(Y-cam.y)<340,keysOn=()=>usedKeys;
const noteText=(k,l)=>l===1?'Now you can see where they are going.':l===2?'They walk slower for you now.':'A lasting gift: '+GUEST[k].gift+'.';
/* ===== WORDS AT THE TOP ===== */
let tipT=0,tipX='';function tip(t,d=3){if(intro)return;tipX=t;tipT=d;goalUI(1)}
function goalLine(){if(!s||panel)return'';if(tipT>0)return typeof tipX==='string'?esc(tipX):esc(tipX.t)+'<small>'+esc(tipX.p)+'</small>';if(s.bell>=0)return'Back to the lift!<small>Tips are worth double now</small>';if(s.friend&&!s.friend.out&&hyp(s.friend.x-s.p.x,s.friend.y-s.p.y)<90)return'Somebody knocks inside';return''}
/* a guest is introduced when first seen, on the way, without stopping the game. What to do about them comes with the first bedtime. */
let greetT=0;const known={};function greet(dt){greetT+=dt;if(greetT<.25)return;greetT=0;if(mode!=='play'||panel||intro||tipT>0||s.over||s.bell>=0||s.f===0&&!s.boil.some(b=>b.on)||s.T<1.2)return;for(const g of s.g)if(!g.gone&&!S.met[g.k]&&!known[g.k]&&(g.boss||Math.abs(g.x-V.x-V.w/2)<V.w/2-14&&g.y>V.y+(VT+96)/Z&&g.y<V.y+V.h-(VB+60)/Z)){known[g.k]=1;tip({t:info(g.k).n,p:info(g.k).rule+(g.boss?' '+info(g.k).use:'')},g.boss?6:4.4);A.fx('huh');return}}
let stokeS='';function stokeUI(){const b=mode==='play'&&!panel&&!intro&&s&&s.at_&&!s.way&&!s.over?s.at_:null,k=b?(s.p.lock>0?'wait':off(s,b)<=hw(s,b)?'gold':'on'):'';if(k===stokeS)return;stokeS=k;const e=$('stoke');e.hidden=!b;e.className=k;$('stage').classList.toggle('near',!!b)}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let goalS='';function goalUI(k){const g=mode==='play'||mode==='leave'?goalLine():'';if(g!==goalS){goalS=g;$('goal').innerHTML=g;k=1}if(k&&g){$('goal').classList.remove('pop');void $('goal').offsetWidth;$('goal').classList.add('pop')}}
const goalKick=()=>goalUI(1);
/* ===== HUD ===== */
const hud={t:-1,k:''};
function hudUI(){if(!s||!s.r)return;const r=s.r,l=s.boil.filter(b=>b.on).length,k=[r.candles,l,s.boil.length,r.tips+s.tips,mode==='desk'].join();if(k===hud.k)return;hud.k=k;const c=r.candles;$('hc').innerHTML='<canvas data-p="th:candle:26"></canvas>'+Math.max(0,c);$('hb').innerHTML='<canvas data-p="boil:26"></canvas>'+l+'/'+s.boil.length;$('ht').innerHTML='<canvas data-p="th:coin:24"></canvas>'+(r.tips+s.tips);pics($('hud'))}
let itemK='';function itemsUI(){const box=$('items'),r=s&&s.r,on=mode==='play'&&r&&!intro&&!panel;const k=on?r.items.join()+(s.p.whis>0?1:0):'';if(k===itemK)return;const grew=k.length>itemK.length;itemK=k;box.replaceChildren();if(!on)return;r.items.forEach((q,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',ITEM[q].n);b.innerHTML='<canvas data-p="th:'+q+':42"></canvas>'+(usedKeys?'<span class="k">'+(i+1)+'</span>':'')+(S.met['i_'+q]&&!(grew&&i===r.items.length-1)?'':'<span class="nm">'+ITEM[q].n+'</span>');if(q==='whistle'&&s.p.whis>0)b.className='wait';b.addEventListener('click',()=>{A.start();if(mode==='play'&&!panel&&!intro){inp.use=i;idle=0}});box.append(b)});pics(box);if(grew)setTimeout(()=>{for(const e of box.querySelectorAll('.nm'))e.remove()},2600)}
/* ===== PICTURES INSIDE PANELS ===== */
function pics(root){for(const c of root.querySelectorAll('canvas[data-p]')){if(c.done)continue;c.done=1;const a=c.dataset.p.split(':'),px=+a[a.length-1]||60,k=2;c.width=c.height=px*k;c.style.width=c.style.height=px+'px';const o=x;x=c.getContext('2d');x.scale(k,k);x.translate(px/2,px/2);try{const z=px/60;if(a[0]==='th'){x.scale(px/32,px/32);THING[a[1]]()}else if(a[0]==='boil'){x.translate(0,px*.47);x.scale(px/72,px/72);DRAW.boil({v:'dial',s:2})}
  else if(a[0]==='g'){const big=BIG[a[1]];if(a[2]==='no'){tx('?',0,0,px*.5,'#fff8')}else{const h=big?{duchess:112,gravy:114,maestro:84,tide:78,nethers:130}[a[1]]:{pym:94,waltz:80,peek:74,blink:76,nodd:80,tag:56,paddle:64,shiver:68,harka:62}[a[1]]||72,q=px*.9/h;x.translate(0,px*.46);x.scale(q,q);GA[a[1]](0,0,a[2]==='up'?2:0,a[1]==='nethers'?'eye':1)}}
  else if(a[0]==='p'){x.translate(0,px*.44);x.scale(px/66,px/66);porterArt(0,0,{who:a[1],hat:+a[2],m:a[3]==='2'?2:0,lit:1})}else if(a[0]==='help'){x.translate(0,px*.4);x.scale(px/50,px/50);HA[a[1]](1,0)}else if(a[0]==='hat'){x.translate(0,px*.3);x.scale(px/38,px/38);hatArt(+a[1],0,0)}else if(a[0]==='card'){x.scale(z,z);CARDPIC[a[1]]()}else if(a[0]==='post'){x.scale(z,z);Ir('#fbeed2',-22,-15,44,30,3);L('#8a5a70',1.6,3,-8,3,9);for(const y of [-5,1,7])L('#8a5a70',1.6,-17,y,-3,y);Ir('#d8434f',9,-10,8,9,1,1.6)}else if(a[0]==='star'){starShape(px*.4,+a[1])}}finally{x=o}}}
function starShape(r,on){I(on?'#ffd45a':'#4a3260',()=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath()},2.4)}
const at0=(f,X,Y,z,r=0)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(z,z);f();x.restore()},TH=(k,z=1.5,X=0,Y=0)=>at0(THING[k],X,Y,z),bo=(v,st=2)=>at0(()=>DRAW.boil({v,s:st}),0,28,.58);
const CARDPIC={felt:()=>TH('socks',1.7),muff:()=>{bo('dial',0);L('#d8434f',6,-15,6,15,6);L('#d8434f',5,9,6,12,20)},small:()=>at0(()=>porterArt(0,0,{who:'dot',hat:-1,m:1}),0,18,.75),lull:()=>at0(()=>porterArt(0,0,{who:'nobody',hat:-1,m:0}),0,25,.95),cloth:()=>at0(()=>DRAW.table({w:1,v:1,th:0,s:1}),0,24,1.1),ghost:()=>{el('#ffb13c55',0,6,28,24);bo('big')},calm:()=>{Ie('#2a1530',0,0,22,22);O(GOLD,7,()=>x.arc(0,0,16,-1.4,.3));L('#fff',3,0,0,12,-11);Ie('#fff',0,0,3,3,0,1.4)},embers:()=>bo('dial',1),hush:()=>{TH('socks',1.2,-9,4);flame(13,14,2.4)},brisk:()=>{for(const[a,b,r]of[[-9,9,10],[9,10,9],[0,-4,11]])Ie('#3a3248',a,b,r,r*.85);flame(0,-10,1.6)},doze:()=>{bo('dial');tx('z',-19,-12,15,'#fff',INK);tx('Z',20,-18,18,'#fff',INK)},chain:()=>{for(const q of [-14,14])at0(()=>DRAW.boil({v:'press',s:2}),q,26,.42);L(GOLD,4,-12,-19,12,-19)},jar:()=>{Ir('#cfe6f4',-14,-16,28,36,7);for(const[a,b]of[[-5,12],[6,12],[0,4],[-7,3],[7,2]])at0(THING.coin,a,b,.85);Ir('#c9673a',-15,-22,30,8,3)},mag:()=>{O(INK,15,()=>x.arc(0,-2,13,Math.PI,TAU));O('#d8434f',10,()=>x.arc(0,-2,13,Math.PI,TAU));for(const q of [-13,13]){L(INK,15,q,-2,q,10);L('#d8434f',10,q,-2,q,6);R('#fff',q-5,6,10,7)}at0(THING.coin,0,20,.9)},greed:()=>{for(const[k,q]of[['nodd',-13],['harka',13]])at0(()=>GA[k](0,0,0),q,26,.6)},pocket:()=>{Ir('#d8364a',-18,-14,36,34,8);L(GOLD,3,-17,-8,17,-8);at0(THING.biscuit,-5,-15,.8);at0(THING.clock,8,-15,.7)},luck:()=>at0(()=>caseArt(1),0,8,1.5),gold:()=>{bo('swing');at0(THING.coin,-17,18,.9);at0(THING.coin,17,18,.9)},legs:()=>at0(()=>porterArt(1,1,{who:'olive',hat:-1,m:2}),0,25,.9),boots:()=>{for(const q of [-13,5]){I('#5a331e',()=>{x.moveTo(q-6,-18);x.lineTo(q+5,-18);x.lineTo(q+5,4);qd(q+16,6,q+15,16);x.lineTo(q-6,16);x.closePath()});L(GOLD,2.6,q-5,-12,q+4,-12)}},late:()=>{Ir(GOLD,-17,-20,34,42,4);Ir('#5a2438',-12,-12,24,34,1);for(const q of [-6,0,6])L(GOLD,2,q,-12,q,21);tx('…',0,-17,12,INK)},dart:()=>{L('#fff',3,-22,-6,-10,-6);L('#fff',3,-24,4,-10,4);at0(()=>porterArt(1,-1,{who:'wick',hat:-1,m:1}),7,25,.9)},spare:()=>TH('candle',1.8),pillow:()=>{x.rotate(-.15);Ir('#fff',-21,-13,42,28,10);L('#d8434f',2,-14,-6,-14,8);L('#d8434f',2,14,-6,14,8);tx('z',0,1,17,'#8a5aa8')}};
/* ===== PANELS ===== */
const sheet=$('sheet'),desk=$('desk');let acts={},panel='';
let pg=0;function show(html,a,cls='',at=0){acts=a;pg=at;sheet.className=cls;sheet.innerHTML=html;sheet.hidden=false;pics(sheet);inp.on=false;$('note').hidden=true;$('goal').innerHTML=goalS='';$('hud').hidden=true;if(mode==='panel')$('pau').hidden=true;itemsUI();stokeUI();$('belltime').hidden=true;layPages()}
/* nothing in the game scrolls: what does not fit goes on the next page, turned with the arrows or the arrow keys */
function layPages(){const n=sheet.querySelector('.in');if(!n)return;const o=sheet.querySelector('.turn');if(o)o.remove();n.classList.remove('paged');n.style.columnWidth='';n.scrollLeft=0;for(const b of n.querySelectorAll('button'))b.style.visibility='';if(n.scrollHeight<=n.clientHeight+2)return;
 const t=document.createElement('div');t.className='turn';t.innerHTML='<button data-a="pg:-1" aria-label="Page before"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span></span><button data-a="pg:1" aria-label="Next page"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';n.after(t);n.classList.add('paged');n.style.columnWidth=n.clientWidth+'px';turn(0)}
function turn(d){const n=sheet.querySelector('.paged'),t=sheet.querySelector('.turn');if(!n)return;const w=n.clientWidth+16,N=Math.max(1,Math.round((n.scrollWidth+16)/w)),o=pg;pg=clamp(pg+d,0,N-1);n.scrollLeft=pg*w;{/* what is on another page can't be pressed or reached with the keys */const L=n.getBoundingClientRect();for(const b of n.querySelectorAll('button')){const q=b.getBoundingClientRect(),m=(q.left+q.right)/2;b.style.visibility=m>L.left&&m<L.right?'':'hidden'}}if(pg!==o)A.fx('card');const nm=(n.dataset.names||'').split('|');t.children[1].textContent=N===2&&nm[1]?(pg?'Back: '+nm[0]:'Next: '+nm[1]):(pg+1)+' of '+N;t.children[0].disabled=pg===0;t.children[2].disabled=pg===N-1}
function hide(){sheet.hidden=true;sheet.innerHTML='';panel=''}
function unpause(){hide();$('hud').hidden=false;if(intro)$('note').hidden=false;itemsUI();goalUI(1)}
function click(e){const b=e.target.closest('[data-a]');if(!b||b.disabled)return;A.start();const[k,...v]=b.dataset.a.split(':');if(k==='pg')return turn(+v[0]);const f=acts[k];if(f){A.fx('tap');f(...v)}}
sheet.addEventListener('click',click);desk.addEventListener('click',click);
const btn=(a,t,c='big',o='')=>`<button class="${c}" data-a="${a}" ${o}>${t}</button>`;
function sumHTML(q){const n=q.f<25?`${WINGS[themeOf(q.f)].n}, floor ${q.f+1} down`:`The Other Lift, floor ${q.f-24}`,b=v=>q.st>>v&1;return`<h1>Landing lit</h1><p class="sub">${n}. Tips: <b style="color:#ffe27a">+${q.tips}</b></p>${tuckNote?`<p class="sub" style="color:#ffc0b0">${tuckNote}</p>`:''}<div class="stars">${[[0,'All lit'],[1,'Never chased'],[2,isBoss(q.f)?'Kept every candle':'Gave back a lost thing']].map(([v,t])=>`<div class="st ${b(v)?'on':''}"><canvas data-p="star:${b(v)?1:0}:38"></canvas>${t}</div>`).join('')}</div>`}
function floorDone(){const q=finish(s);save();s.fin_=q;if(q.boss)return stopPanel(q);cardPanel()}
const SETC={quiet:'#a9d8d0',hot:'#f6a36a',rich:'#f7d56e',quick:'#e6a8d8'};
function setLine(r){const o=[];for(const k in SETS){const n=r.cards.filter(c=>CARD[c].s===k).length;if(n)o.push(`<span style="white-space:nowrap"><b style="color:${SETC[k]}">${SETS[k].n} ${Math.min(n,3)}/3</b>${n>2?' ✓ '+SETS[k].b:''}</span>`)}return o.length?`<div class="sum">${o.join('')}</div>`:''}
function cardPanel(){panel='card';mode='panel';const r=S.run,q=r.last||{f:r.f-1,tips:0,st:0};const cs=r.offer.map((k,i)=>{const c=CARD[k],n=r.cards.filter(d=>CARD[d].s===c.s).length;return`<button class="hang ${c.r?'rare':''}" style="--c:${SETC[c.s]};animation-delay:${i*.08}s" data-a="card:${k}"><canvas data-p="card:${k}:58"></canvas><b>${c.n}</b><span>${c.t}</span><em>${c.r?'Rare · ':''}${SETS[c.s].n} ${Math.min(3,n+1)}/3</em></button>`}).join('');
 show(`<div class="in mid">${sumHTML(q)}<h2 style="text-align:center;margin-top:6px">Pick one card for this run</h2><div class="cards ${r.offer.length>3?'four':''}">${cs}</div>${setLine(r)}<p class="sub fine" style="font-size:13.5px">Three of one colour give a bonus. Chance of a rare card next time: ${Math.round(cardOdds(r.pity)*100)}%</p></div>${S.note.pym>2&&!r.re?`<div class="foot">${btn('deal','Deal again (once a run)','alt')}</div>`:''}`,{card:k=>{if(takeCard(S,r,k)){A.fx('card');tuckNote='';save();liftPanel()}},deal:()=>{if(redeal(S,r)){save();cardPanel()}}})}
function landHTML(o,i,f){const m=MOD[o.mod],B=o.boss&&BIG[o.boss],nw=o.g.concat(o.boss||[]).filter(k=>!S.met[k]);return`<button class="land" data-a="go:${i}"><b>${B?'The last landing of this wing':m.n}</b><p>${B?B.n+' is down there.':m.t}</p><div class="who">${o.g.concat(o.boss?[o.boss]:[]).map(k=>`<canvas data-p="g:${k}:42"></canvas>`).join('')}${nw.length?'<span style="color:#a83654">Somebody new!</span>':''}${o.case?'<span>+ suitcase</span>':''}</div><em>Go down</em></button>`}
function liftPanel(){panel='lift';mode='panel';const r=S.run,full=r.items.length>=slots(S,r);const ws=r.ware.map((w,i)=>{const c=w.k==='candle',it=ITEM[w.k];return`<div class="ware"><canvas data-p="th:${w.k}:40"></canvas><div class="t"><b>${c?'Candle':it.n}</b><span>${c?'One more try when a guest gets you':it.t}</span></div>${btn('buy:'+i,w.sold?'Sold':w.c+' tips','sm',w.sold||r.tips<w.c||!c&&full?'disabled':'')}</div>`}).join('');
 const nx=r.f<25?`${WINGS[themeOf(r.f)].n}, floor ${r.f+1} down`:`The Other Lift, floor ${r.f-24}`;
 show(`<div class="in mid" data-names="landings|trolley"><h1>${r.opt.length>1?'Pick your landing':'The next landing'}</h1><p class="sub"><span class="wide">${nx}. </span>You carry <b style="color:#ffe27a">${r.tips} tips</b> and ${r.candles} ${r.candles===1?'candle':'candles'}.</p><div class="lands">${r.opt.map((o,i)=>landHTML(o,i,r.f)).join('')}</div><div class="box"><h2>Trolley</h2>${ws}<p style="font-size:13.5px;color:#e3cbd8;padding-top:4px">Pockets: ${r.items.length} of ${slots(S,r)}${r.items.length?' ('+r.items.map(k=>ITEM[k].n).join(', ')+')':''}</p></div></div><div class="foot">${btn('home',`Stop here and keep all ${r.tips} tips`,'alt')}</div>`,{buy:i=>{if(buyWare(S,r,+i)){A.fx('buy');save();const t=pg;liftPanel();pg=t;turn(0)}},go:i=>{if(goLanding(S,r,+i)){save();startFloor()}},home:()=>goHome(0)})}
function stopPanel(q){panel='stop';mode='panel';const r=S.run,l=r.last||{f:r.f-1,tips:0,st:1},w=themeOf(l.f),deepr=l.f>=25;if(l.f===24&&S.fin)return ending();A.fx('win');const nx=l.f===24?'the Other Lift':deepr?'the next stop':WINGS[w+1].n;
 show(`<div class="in mid"><h1>${deepr?'Stop '+(Math.floor((l.f-25)/5)+1)+' of the Other Lift':WINGS[w].n+' '+(q&&q.won?'are warm again!':'are warm')}</h1><div style="text-align:center"><canvas data-p="g:${BK[w]}:92"></canvas></div><p class="sub">${BIG[BK[w]].n} rolls over and smiles in her sleep.</p>${q&&q.won&&l.f<24?`<div class="box" style="text-align:center"><b style="color:#a6e8b8">New stop: ${nx}</b><br><span style="font-size:14.5px;color:#e3cbd8">From now on you can start there.</span></div>`:''}${sumHTML(l).replace('Landing lit','').replace('<h1></h1>','')}${setLine(r)}</div><div class="foot">${btn('on',`Go on to ${nx}<br><span style="font-size:13.5px;font-weight:700">Keep your ${r.candles} candles and ${r.cards.length} cards</span>`)}${btn('home',`Go home with ${r.tips} tips`,'alt')}</div>`.replace('rolls over and smiles in her sleep',w===2||w===4?'rolls over and smiles in his sleep':'rolls over and smiles in her sleep'),{on:()=>{if(goOn(S,r)){save();cardPanel()}},home:()=>goHome(0)})}
function goHome(lost,why){const r=S.run;if(!r)return frontDesk();if(lost&&s&&s.r===r){r.tips+=s.tips;s.tips=0}const had=r.tips,n=bank(S,r,lost,why==='quit');save();if(!lost){A.fx('pay');deskMsg=n?`+${n} tips put away`:'';return frontDesk()}overPanel(r,had,n,why)}
function overPanel(r,had,n,why){panel='over';mode='panel';s&&(s.r=r);A.fx('lose');const f=r.f,w=themeOf(f),fl=f<25?S.fail[w]:0,ks=s?[s.boss&&s.boss.k].concat(s.g.map(g=>g.k)).filter(Boolean):[],k=tuck&&tuck.g?tuck.g:ks[0],G=k&&info(k);
 show(`<div class="in mid"><h1>${why==='quit'?'You took the stairs up':'Good night, porter'}</h1><p class="sub">${f<25?WINGS[w].n+', floor '+(f+1)+' down':'The Other Lift, floor '+(f-24)}. Landings lit this run: ${r.n}</p><div style="text-align:center"><canvas data-p="p:${r.who}:${S.hat}:130"></canvas></div><div class="box" style="text-align:center">You keep <b style="color:#ffe27a">${n}</b> of your ${had} tips.</div>${why==='quit'||!G?'':`<div class="box guest"><canvas data-p="g:${k}:64"></canvas><p><b style="color:#ffe0a0">${G.n}</b><br>${G.rule} ${G.use}</p></div>`}${why!=='quit'&&f<25&&fl>0?`<p class="sub">Next time the desk gives you ${Math.min(3,fl)} extra ${fl>1?'candles':'candle'}${fl>1?', and the guests get warm milk: they walk a little slower':''}.</p>`:''}</div><div class="foot">${btn('desk','To the front desk')}</div>`,{desk:()=>frontDesk()})}
function pausePanel(){if(mode!=='play'||panel)return;panel='pause';const r=s.r,all=r.tips+s.tips,k=Math.ceil(all*T.keep);const gs=[...new Set(s.g.map(g=>g.k))];
 show(`<div class="in mid"><h1>Paused</h1>${gs.map(k=>`<div class="box guest"><canvas data-p="g:${k}:56"></canvas><p><b style="color:#ffe0a0">${info(k).n}</b><br>${info(k).rule} ${info(k).use}</p></div>`).join('')}${r.cards.length?`<div class="box"><h2>Your cards</h2><p style="font-size:14.5px;line-height:1.35;color:#f0dcd8">${r.cards.map(c=>'<b>'+CARD[c].n+'</b>: '+CARD[c].t).join('<br>')}</p>${setLine(r)}</div>`:''}<p class="sub" style="font-size:14px">${usedKeys||MOUSE?'Click where to go, twice to run. Or: arrows or WASD walk, Shift runs, Space stokes, 1 2 3 use things.':'Tap where to go. Tap twice to run. Tap yourself to stop. Tap a boiler to stoke it when the needle is on gold.'}</p></div><div class="foot">${btn('back','Back to work')}${btn('quit',`Take the stairs home (keep ${k} of ${all} tips)`,'alt')}</div>`,{back:unpause,quit:()=>{hide();goHome(1,'quit')}})}
/* a small note over the floor; the game waits */
function showNote(o){intro=o;const n=$('note');n.innerHTML=`<canvas data-p="${o.pic}:76"></canvas><div style="flex:1"><b>${esc(o.t)}</b><p>${esc(o.p)}</p>${o.i?`<i>${esc(o.i)}</i>`:''}<button class="go">Got it</button></div>`;n.hidden=false;pics(n);inp.on=false;stokeUI();n.querySelector('.go').addEventListener('click',shutNote);itemsUI()}
let noteQ=[];function shutNote(){A.start();A.fx('tap');$('note').hidden=true;intro=null;inp.on=inp.hit=false;if(noteQ.length)showNote(noteQ.shift());else itemsUI()}
/* ===== THE FRONT DESK ===== */
let deskMsg='',wasOpen=-1;const canBuy=()=>PK.some(k=>(S.perk[k]||0)<PERK[k].c.length&&S.tok>=PERK[k].c[S.perk[k]||0]),canHire=()=>Object.keys(PORTER).some(k=>!S.own[k]&&PORTER[k].c>=0&&S.tok>=PORTER[k].c);
function frontDesk(){hide();s=null;mode='desk';panel='desk';hud.k='';$('hud').hidden=true;$('pau').hidden=true;$('goal').innerHTML=goalS='';$('note').hidden=true;$('belltime').hidden=true;intro=null;noteQ=[];itemsUI();parts.length=pops.length=rings.length=bubbles.length=0;tuck=null;if(wasOpen!==S.open)deskW=wasOpen=S.open;deskW=clamp(deskW,0,S.done?5:S.open);deskHTML();save()}
function deskHTML(){const w=deskW,B=deskBox(),n=S.done?6:5;let h=`<div class="top">${deskMsg?`<b class="msg">${deskMsg}</b>`:'<b>Sleepwalk Hotel</b>'}<div class="pill" style="border-color:#e0a64066"><canvas data-p="th:coin:22"></canvas>${S.tok} tips</div></div>`;
 for(let i=0;i<n;i++){const op=i<=S.open||i===5,y=B.y+i*B.h;h+=`<button class="fl ${i===w?'on':''}" style="left:${B.x}px;top:${y}px;width:${B.w}px;height:${Math.max(44,B.h)}px" ${op?`data-a="wing:${i}"`:'disabled'} aria-label="${op?i===5?'The Other Lift':WINGS[i].n:'Closed'}"><b>${op?i===5?'The Other Lift':WINGS[i].n:i===S.open+1?WINGS[i].n:'Dark and cold'}</b><span>${op?i===5?S.deep?'Best: floor '+S.deep:'No bottom':'★ '+stars(S,i)+' of 15':i===S.open+1?'Calm '+BIG[BK[i-1]].n+' first':'…'}</span></button>`}
 const nm=w===5?'the Other Lift':WINGS[w].n,ex=w<5?Math.min(3,S.fail[w]||0):0;h+=`<div class="bot">${btn('down',`Take the lift down<br><span style="font-size:14px;font-weight:750">${nm}${ex?` · ${ex} extra ${ex>1?'candles':'candle'}`:''}</span>`)}<div class="row">${btn('staff','Staff'+(canHire()?'<i class="dot"></i>':''),'alt')}${btn('perks','Improve'+(canBuy()?'<i class="dot"></i>':''),'alt')}${btn('book','Book','alt')}</div>${storeOK?'':'<p style="font-size:13px;text-align:center">This browser does not let the game save.</p>'}</div>`;
 desk.innerHTML=h;desk.hidden=false;pics(desk);acts={wing:i=>{deskW=+i;deskMsg='';deskHTML()},down:()=>{deskMsg='';desk.hidden=true;newRun(S,deskW,Math.random()*2**31|0);save();startFloor()},staff:()=>staffPanel(),perks:()=>perkPanel(),book:()=>bookPanel('guests')}}
const back=()=>{hide();mode='desk';deskHTML();save()};
function staffPanel(){panel='staff';desk.hidden=true;const pl=Object.keys(PORTER).map(k=>{const p=PORTER[k],o=S.own[k],on=S.who===k;return`<div class="ware"><canvas data-p="p:${k}:${on?S.hat:-1}:54"></canvas><div class="t"><b>${o||p.c>=0?p.n:'?'}</b><span>${o||p.c>=0?p.t:'Somebody waits at the very bottom.'}</span></div>${on?btn('who:'+k,'On duty','sm on','disabled style="background:#6fc08a;color:#1b1029"'):o?btn('who:'+k,'Choose','sm'):p.c<0?'':btn('hire:'+k,p.c+' tips','sm',S.tok<p.c?'disabled':'')}</div>`}),ps=[pl.slice(0,-1).join(''),pl[pl.length-1]];
 const hs=Object.keys(HELPER).map(k=>{const f=S.found[k],on=S.help===k;return`<div class="ware">${f?`<canvas data-p="help:${k}:54"></canvas>`:`<canvas data-p="g:x:no:54"></canvas>`}<div class="t"><b>${f?HELPER[k].n:'Not found yet'}</b><span>${f?HELPER[k].t:'Locked in a wardrobe in '+WINGS[HELPER[k].w].n+'.'}</span></div>${f?btn('help:'+(on?'':k),on?'With you':'Bring','sm',on?'style="background:#6fc08a"':''):''}</div>`}).join('');
 const hats=HAT.map((n,i)=>`<button class="cell ${S.hat===i?'on':''}" aria-label="${S.hats[i]?n:'Hat not found yet'}" ${S.hats[i]?`data-a="hat:${i}"`:'disabled'}>${S.hats[i]?`<canvas data-p="hat:${i}:50"></canvas>`:'?'}</button>`).join('');
 show(`<h1>Staff</h1><p class="sub" style="padding-bottom:8px"><b style="color:#ffe27a">${S.tok} tips</b> put away</p><div class="in"><div class="box"><h2>Night porters</h2>${ps[0]}</div><div class="box whole"><h2>One more porter</h2>${ps[1]}</div><div class="box whole"><h2>Helpers</h2><p style="font-size:13.5px;color:#e3cbd8">One can come along. The computer plays them.</p>${hs}</div><div class="box whole"><h2>Hats</h2><p style="font-size:13.5px;color:#e3cbd8;padding-bottom:6px">From suitcases. Just for looks.</p><div class="grid">${hats}</div></div></div><div class="foot">${btn('back','Back')}</div>`,{who:k=>{if(S.own[k])S.who=k;keep(staffPanel)},hire:k=>{if(buyPorter(S,k)){A.fx('friend')}keep(staffPanel)},help:k=>{S.help=k||'';keep(staffPanel)},hat:i=>{S.hat=S.hat===+i?-1:+i;keep(staffPanel)},back})}
function keep(f){const t=pg;save();f();pg=t;turn(0)}
function perkPanel(){panel='perks';desk.hidden=true;const ks=PK.map(k=>{const p=PERK[k],l=S.perk[k]||0,m=p.c.length,c=p.c[l];return`<div class="ware"><div class="t"><b>${p.n}</b><span>${p.t}${m>1?' each time':''}</span><span style="letter-spacing:2px;color:#ffe27a" aria-label="${l} of ${m}">${'●'.repeat(l)}${'○'.repeat(m-l)}</span></div>${l>=m?btn('x','Done','sm','disabled'):btn('perk:'+k,c+' tips','sm',S.tok<c?'disabled':'')}</div>`}).join('');show(`<div class="in"><h1>Improve</h1><p class="sub"><b style="color:#ffe27a">${S.tok} tips</b> put away. These last for ever.</p><div class="box">${ks}</div><p class="sub" style="font-size:14px">Tips you bring home are spent here and on the Staff page.</p></div><div class="foot">${btn('back','Back')}</div>`,{perk:k=>{if(buyPerk(S,k))A.fx('buy');keep(perkPanel)},back})}
function bookPanel(tab){panel='book';desk.hidden=true;let h='';const tabs=[['guests','Guests'],['post','Postcards'],['cards','Cards'],['odds','Facts']];
 if(tab==='guests'){h=`<p class="sub">Give a guest their lost thing back three times for a lasting gift.</p>`+GK.map(k=>{const g=GUEST[k],m=S.met[k],n=S.note[k]||0;return m||n?`<div class="box guest"><canvas data-p="g:${k}:70"></canvas><p><b style="color:#ffe0a0">${g.n}</b><br>${g.rule} ${g.use}<br><span class="n ${n>0?'on':''}">${n>0?'✓':'1.'} You see where they go</span><br><span class="n ${n>1?'on':''}">${n>1?'✓':'2.'} Slower for you</span><br><span class="n ${n>2?'on':''}">${n>2?'✓':'3.'} ${g.gift}</span></p></div>`:`<div class="box guest"><canvas data-p="g:${k}:no:50"></canvas><p style="align-self:center">Not met yet. Sleeps in ${WINGS[g.w].n}.</p></div>`}).join('')+BK.map(k=>{const g=BIG[k],m=S.met[k];return m?`<div class="box guest"><canvas data-p="g:${k}:80"></canvas><p><b style="color:#ffe0a0">${g.n}</b><br>${g.rule} ${g.use}</p></div>`:`<div class="box guest"><canvas data-p="g:${k}:no:50"></canvas><p style="align-self:center">Somebody big, at the end of ${WINGS[g.w].n}.</p></div>`}).join('')}
 else if(tab==='post')h=`<p class="sub">${Object.keys(S.post).length} of ${POST.length} found, in suitcases.</p>`+POST.map((p,i)=>S.post[i]?`<div class="post"><b>${p[0]}</b>${p[1]}</div>`:`<div class="post no">Postcard ${i+1}: still in a suitcase</div>`).join('');
 else if(tab==='cards')h=Object.keys(SETS).map(q=>`<div class="box"><h2 style="color:${SETC[q]}">${SETS[q].n}</h2><p style="font-size:14.5px;color:#fff">Three of these: ${SETS[q].b}.</p><p style="font-size:14px;line-height:1.35;color:#e9d3dc;margin-top:4px">${CK.filter(k=>CARD[k].s===q).map(k=>`<b>${CARD[k].n}</b>${CARD[k].r?' (rare)':''}: ${CARD[k].t}`).join('<br>')}</p></div>`).join('');
 else h=`<div class="box"><h2>Real chances</h2><p style="font-size:14.5px;line-height:1.45">In a suitcase: tips ${CASE.tips*100}%, a thing to use ${CASE.item*100}%, a postcard ${CASE.post*100}%, a hat ${CASE.hat*100}%. After two without a postcard or hat, the next always has one, while any are left. If something is all found or your pockets are full, you get another thing instead.<br><br>A suitcase stands on half of all landings, and always after one without. The first landing and the big guests have none.<br><br>A rare card shows up in ${Math.round(T.rare*100)}% of deals, and always by the ${T.rareMax}th deal without one.</p></div><div class="box"><h2>So far</h2><p style="font-size:14.5px;line-height:1.5">Landings lit: ${S.floors}<br>Boilers lit: ${S.lit}<br>Times tucked into bed: ${S.caught}<br>Lost things given back: ${S.back}<br>Suitcases opened: ${S.cases}<br>Runs: ${S.runs}${S.done?'<br>Deepest in the Other Lift: '+S.deep:''}</p></div>${S.done?btn('tale','See the ending again','alt'):''}`;
 show(`<h1 style="padding-bottom:8px">The Book</h1><div class="tabs">${tabs.map(([k,n])=>`<button data-a="tab:${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div><div class="in">${h}</div><div class="foot">${btn('back','Back')}</div>`,{tab:k=>bookPanel(k),back,tale:()=>ending(1)})}
/* ===== A FLOOR BEGINS ===== */
function startFloor(){const r=S.run;hide();tuckNote='';desk.hidden=true;tuck=null;s=newFloor(S,r);fitZ();{const z=clamp(Z*DPR,1,2.6);if(Math.abs(z-SC)>.02){SC=z;POSE.clear()}}bakeFloor(s);mode='play';gate=0;gateTo=1;acc=0;moved=0;tipT=0;hud.k='';itemK='-';$('hud').hidden=false;$('pau').hidden=false;parts.length=pops.length=rings.length=bubbles.length=0;laters.length=0;cam.jump=1;fade=1;A.fx('ding');A.fx('gate');inp.on=inp.hit=false;inp.use=-1;flag=null;idle=0;noteQ=[];intro=null;$('note').hidden=true;
 for(const k in known)delete known[k];if(s.f===0&&S.floors===0)S.met.nodd=0;for(const g of s.g)g.w_=0;save();hudUI();itemsUI();goalUI()}
/* ===== TUCKED INTO BED ===== */
function startTuck(e){takeBack();tuck={g:e.g,left:e.left,free:e.free,t:0,late:e.late,over:e.left<=0};mode='tuck';A.fx('tuck');later(.9,()=>A.fx('snuff'));$('goal').innerHTML=goalS='';itemsUI();$('belltime').hidden=true;save()}
function endTuck(){if(!tuck||tuck.t<.9)return;const o=tuck.over,k=tuck.g;if(o){goHome(1);return}tuck=null;mode='play';getUp(s);cam.jump=1;gate=1;gateTo=1;hud.k='';idle=0;save();events();if(k&&info(k))tip({t:info(k).n,p:info(k).use},4.4)}
/* ===== THE ENDING ===== */
const TALE=['The great boiler wakes. Warm air runs up through all twenty-five floors.','The lift does not go up. It goes one floor further down, where there is no button.','The doors open on… a roof. Sun. Birds. The hotel was dug so deep that it came out on the other side of the world.','“Ah,” says Mr. Nethers, wide awake. “The breakfast terrace. I knew we had one.”','One by one the guests walk out, open their eyes, and sit down. The eggs are soft. The tea is hot.','Nobody walks in their sleep any more. Well. Hardly anybody. And there is still that other lift…'];
let taleAgain=0;function ending(again){taleAgain=again||0;panel='end';mode='end';tale=0;taleT=0;if(!s){}$('hud').hidden=true;$('pau').hidden=true;A.fx('win');talePage()}
let taleT=0;function talePage(){taleT=0;show(`<div style="flex:1"></div><div class="foot"><div class="tale">${TALE[tale]}</div>${tale===TALE.length-1&&!taleAgain?`<div class="box" style="text-align:center"><b style="color:#a6e8b8">New: the Other Lift, a hotel with no bottom.<br>New porter: Nobody.</b></div>`:''}${btn('next',tale<TALE.length-1?'Go on':'The end')}</div>`,{next:()=>{if(tale<TALE.length-1){tale++;A.fx('ding');talePage()}else{hide();if(!taleAgain){ended(S);if(S.run)bank(S,S.run,0);save();deskMsg='Good morning!';deskW=5}frontDesk()}}},'clear')}
/* ===== SIZE ===== */
/* small landings are drawn a little larger */
function fitZ(){Z=W<H*.9?W/364:Math.min(H/600,W/540);if(s&&W<H*.9)Z*=clamp((H-VT-VB-150)/Z/(s.H*TS+110),1,1.2)}
function size(){W=Math.max(200,Page.innerWidth);H=Math.max(200,Page.innerHeight);const c=getComputedStyle($('probe'));VT=parseFloat(c.paddingTop)||0;VB=parseFloat(c.paddingBottom)||0;$('stage').style.setProperty('--t',VT+'px');$('stage').style.setProperty('--b',VB+'px');DPR=Math.min(2,window.devicePixelRatio||1)*quality;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);fitZ();DESK=null;$('stage').classList.toggle('tight',H-VT-VB<520);
 const z=clamp(Z*DPR,1,2.6);if(s&&Math.abs(z-SC)>.02){SC=z;POSE.clear();bakeFloor(s)}else if(Math.abs(z-SC)>.02){SC=z;POSE.clear()}if(mode==='desk'&&panel==='desk'||!desk.hidden)deskHTML();if(s)cam.jump=1;if(!sheet.hidden)layPages()}
let rsT=0;addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(size,60)});
/* ===== INPUT: taps only. Tap where to go, tap a boiler to stoke it, tap twice to run. =====
   A stroke never does anything here: in the feed a swipe up or down leaves the game, at any moment. What the finger set off as it came down is taken back. */
const SLIP=9;let lastTap={t:-9,x:0,y:0},undo=null,idle=0;
const toWorld=(X,Y)=>[V.x+X/(Z*cam.z),V.y+Y/(Z*cam.z)],dialAt={x:0,y:-999},/* only the round dial, the boiler itself and the porter in front of it: a tap beside them is a step away */atDial=(X,Y)=>{const b=s.at_;return b&&!s.way&&(hyp(X-dialAt.x,Y-dialAt.y)<45||Math.abs(X-b.x)<(b.big?52:29)&&Y<b.y+15&&Y>(b.ty+1)*TS-(b.big?130:72))};
/* what a tap on the floor means. The signs at the edge of the screen can be tapped too */
function floorTap(cx,cy){const [X,Y]=toWorld(cx,cy),dbl=clock-lastTap.t<.36&&hyp(cx-lastTap.x,cy-lastTap.y)<46;lastTap={t:clock,x:cx,y:cy};const old=s.way;
 let g=null;for(const q of signs)if(hyp(q.x-X,q.y-Y)<25)g=q;if(!g&&atDial(X,Y)&&!s.props.some(q=>q.k==='ward'&&!q.gone&&Math.abs(X-q.x)<20&&Y>q.y-70&&Y<q.y&&Math.abs(q.x-s.at_.x)>40))return press();
 const k=g?order(s,g.tx,g.ty,dbl):order(s,X,Y,dbl);if(!k)return;moved++;idle=0;A.fx(k==='stop'?'stop':dbl?'go2':'go');undo=()=>{s.way=old};if(s.way)flag={x:s.way.x,y:s.way.y,t:0,run:dbl}}
let flag=null;function press(){const m=s.p.missT;inp.hit=true;moved++;idle=0;undo=()=>{inp.hit=false;s.p.missT=m}}
const takeBack=()=>{if(undo){undo();undo=null;flag=null}inp.on=false};
function touch(el,start){el.addEventListener('pointerdown',e=>{if(inp.on&&inp.id!==e.pointerId)return;A.start();undo=null;inp.on=true;inp.id=e.pointerId;inp.x0=e.clientX;inp.y0=e.clientY;inp.up=null;usedKeys=false;try{el.setPointerCapture(e.pointerId)}catch(q){}start(e)});
 el.addEventListener('pointermove',e=>{if(inp.on&&e.pointerId===inp.id&&hyp(e.clientX-inp.x0,e.clientY-inp.y0)>SLIP){inp.up=null;takeBack()}});
 el.addEventListener('pointerup',e=>{if(e.pointerId!==inp.id)return;inp.id=-1;if(inp.on&&hyp(e.clientX-inp.x0,e.clientY-inp.y0)>SLIP){inp.up=null;takeBack()}inp.on=false;undo=null;const f=inp.up;inp.up=null;if(f)f()});
 for(const k of ['pointercancel','lostpointercapture'])el.addEventListener(k,e=>{if(e.pointerId!==inp.id)return;inp.id=-1;inp.up=null;if(inp.on)takeBack()})}
touch(cv,e=>{if(mode==='tuck')inp.up=endTuck;else if(intro&&!panel)inp.up=shutNote;else if(mode==='play'&&!panel&&s&&gate>.3)floorTap(e.clientX,e.clientY)});
touch($('stoke'),e=>{e.preventDefault();if(mode==='play'&&!panel&&!intro)press()});
const DIR={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(DIR[c]||c==='Space'){if(mode==='play'&&!panel){if(e.target.tagName!=='BUTTON'||DIR[c]||e.target.id==='stoke')e.preventDefault()}}if(e.repeat)return;A.start();
 if(intro){if(c==='Enter'||c==='Space'){e.preventDefault();shutNote()}return}if(mode==='tuck'){if(c==='Enter'||c==='Space')endTuck();return}
 if(c==='Escape'||c==='KeyP'){if(panel==='pause')unpause();else pausePanel();return}if(!sheet.hidden&&(c==='ArrowLeft'||c==='ArrowRight')){turn(c==='ArrowLeft'?-1:1);return}if(mode!=='play'||panel)return;if(DIR[c]){keys[c]=1;usedKeys=true;s.way=null;idle=0}if(c==='ShiftLeft'||c==='ShiftRight')keys.run=1;if(c==='Space'){if(!s.at_&&!s.over&&nearCrate(s)){s.way=null;knock(s)}inp.hit=true;usedKeys=true;idle=0}if(/^Digit[1-6]$/.test(c))inp.use=+c[5]-1});
addEventListener('keyup',e=>{delete keys[e.code];if(e.code.startsWith('Shift'))delete keys.run});
const letGo=()=>{for(const k in keys)delete keys[k];inp.on=inp.hit=false;inp.up=undo=null};addEventListener('blur',letGo);
document.addEventListener('contextmenu',e=>{if(e.target===cv)e.preventDefault()});
function want(){let mx=0,my=0,run=false;for(const k in keys)if(DIR[k]){mx+=DIR[k][0];my+=DIR[k][1]}const i={mx:0,my:0,run:false,hit:inp.hit,use:inp.use};if(mx||my){const d=hyp(mx,my);i.mx=mx/d;i.my=my/d;i.run=!!keys.run;s.way=null}else steer(s,i,1/60);return i}
$('pau').addEventListener('click',()=>{A.start();if(panel==='pause')unpause();else pausePanel()});
function sndIcon(){$('snd').innerHTML=S.mute?'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.500l5 5M21 9.5l-5 5"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.500 9a4.500 4.5 0 010 6M18 6.500a8 8 0 010 11"/></svg>';$('snd').setAttribute('aria-label',S.mute?'Sound is off':'Sound is on')}
$('snd').addEventListener('click',()=>{S.mute=S.mute?0:1;A.start();A.vol();sndIcon();save();A.fx('tap')});$('pau').innerHTML='<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>';
/* ===== THE PICTURE ===== */
const V={x:0,y:0,w:0,h:0};
function draw(dt){const k=Z*DPR*cam.z,p=s.p;V.w=W/(Z*cam.z);V.h=H/(Z*cam.z);
 /* the camera keeps the porter in the part of the screen that nothing covers */
 const top=(VT+96)/Z,bot=(VB+70)/Z,midY=(top+(V.h-bot))/2,lead=p.v>20?26:0;let tx_=p.x+Math.cos(p.a)*lead,ty_=p.y-14+Math.sin(p.a)*lead;const MW=s.W*TS,MH=s.H*TS,pad=26;if(MW+pad*2<V.w)tx_=MW/2;else tx_=clamp(tx_,V.w/2-pad,MW-V.w/2+pad);const lo=midY-(VT+122)/Z-96,hi=MH+22+bot-(V.h-midY);ty_=hi<lo?(lo+hi)/2:clamp(ty_,lo,hi);
 if(cam.jump){cam.x=tx_;cam.y=ty_;cam.jump=0}else{const e=1-Math.exp(-dt*5.5);cam.x+=(tx_-cam.x)*e;cam.y+=(ty_-cam.y)*e}const sh=LOW()?0:shake*shake*9;V.x=cam.x-V.w/2+Math.sin(clock*71)*sh;V.y=cam.y-midY+Math.cos(clock*83)*sh;
 x.setTransform(1,0,0,1,0,0);x.fillStyle=PAL[themeOf(s.f)].out;x.fillRect(0,0,cv.width,cv.height);x.setTransform(k,0,0,k,-V.x*k,-V.y*k);const seen=(X,Y,m=60)=>X>V.x-m&&X<V.x+V.w+m&&Y>V.y-m&&Y<V.y+V.h+m+60;
 x.fillStyle=PAL[themeOf(s.f)].soil;x.fillRect(V.x,V.y,V.w,V.h);blit(FLOORC,-MG*TS,-MG*TS);
 const c0=Math.max(0,Math.floor(V.x/TS)),c1=Math.min(s.W-1,Math.floor((V.x+V.w)/TS)),r0=Math.max(0,Math.floor(V.y/TS)),r1=Math.min(s.H-1,Math.floor((V.y+V.h)/TS)+1);water(r0,r1,c0,c1);
 /* lines on the floor: where known guests are going, footprints, rings of noise */
 for(const g of s.g)if(!g.gone&&notes(s,g.k)>0&&g.way.length>1&&g.st==='walk')pathLine(g);
 if(s.g.some(g=>(g.k==='snoot'||g.k==='nethers')&&!g.gone))for(const f of s.trail){const a=1-(s.T-f.t)/9;x.globalAlpha=Math.max(0,a)*.75;const q=Math.round(f.t*7)%2?3:-3;el('#d8c8ff',f.x-Math.sin(f.a)*q,f.y+4+Math.cos(f.a)*q,2.6,3.8,f.a+1.57)}x.globalAlpha=1;
 if(mode==='play')wayDraw(dt);for(const g of s.g)if(!g.gone&&g.doze<=0)ground(g);
 for(const c of s.coin)if(seen(c.x,c.y)){const b=c.fly?0:Math.sin(clock*3+c.x*.05)*2;el('#0005',c.x,c.y+8,6,2.4);put(thing('coin'),c.x,c.y+b-2,s.bell>=0?1.2:1,s.bell>=0?1.2:1)}
 for(const c of s.pick){el('#0005',c.x,c.y+11,9,3);put(thing(c.k),c.x,c.y-4+Math.sin(clock*2.6)*2)}for(const c of s.bait){if(c.k==='whistle')continue;if(c.gone&&c.k==='biscuit'){el('#d99a4e',c.x-4,c.y,1.6);el('#d99a4e',c.x+5,c.y+2,1.3);continue}const j=c.k==='clock'&&c.t>1.5?Math.sin(clock*60)*2:0;put(thing(c.k),c.x+j,c.y)}
 if(s.lost&&!s.lost.held&&!s.lost.done){const b=Math.sin(clock*2.6)*2;x.globalAlpha=.5+.2*Math.sin(clock*3);el('#ffe9a0',s.lost.x,s.lost.y+2,19,12);x.globalAlpha=1;put(thing(LOSTPIC[s.lost.k]),s.lost.x,s.lost.y-6+b,1.15,1.15)}
 if(s.case){const c=s.case;el('#0005',c.x,c.y+11,18,5);x.save();x.translate(c.x,c.y);if(!c.open)x.rotate(Math.sin(clock*9)*.03*(1+c.t*4));caseArt(c.open);x.restore();if(c.t>0&&!c.open)ringBar(c.x,c.y-34,c.t/.7)}
 /* everything that stands, from back to front, with the walls between */
 const Q=[];for(let b=r0;b<=r1+1&&b<s.H;b++)Q.push([b*TS+20,wallRow,b]);for(const q of s.props)if(!q.gone&&seen(q.x,q.y,80))Q.push([q.k==='table'?q.y-10:q.y,propDraw,q]);for(const b of s.boil)if(seen(b.x,b.ty*TS,110))Q.push([(b.ty+1)*TS-7,boilDraw,b]);
 for(const g of s.g)if(seen(g.gone?g.gx:g.x,g.gone?g.gy:g.y,130))Q.push([(g.gone?g.gy:g.y)+(g.k==='duchess'?14:0),guestDraw,g]);if(mode!=='tuck'&&p.in<0&&!p.hid)Q.push([p.y,porterDraw,p]);if(s.help&&seen(s.help.x,s.help.y))Q.push([s.help.y-1,helpDraw,s.help]);Q.push([(s.lift.ty+1)*TS-1,gateDraw,s.lift]);Q.sort((a,b)=>a[0]-b[0]);for(const q of Q)q[1](q[2],dt);
 if(s.boss&&s.boss.k==='gravy')armsDraw(s.boss);
 light(k);
 /* over the dark: looks, flames, glows and words */
 x.setTransform(k,0,0,k,-V.x*k,-V.y*k);for(const g of s.g)if(!g.gone&&g.doze<=0&&seen(g.x,g.y,330))lookDraw(g);
 for(const r of rings){const a=r.t/(r.k==='step'?.4:.75),R_=r.r*Math.min(1,.35+a*.65);x.globalAlpha=(1-a)*(r.k==='step'?.4:.85);O(r.k==='soft'?'#c8a8ff':r.k==='step'?'#ffffff':'#ffb0a0',r.k==='step'?1.6:3.4,()=>x.ellipse(r.x,r.y,R_,R_,0,0,TAU))}x.globalAlpha=1;
 for(const b of s.boil)if(b.on&&seen(b.x,b.y,200)){x.globalCompositeOperation='lighter';x.globalAlpha=.24+(LOW()?0:Math.sin(clock*7+b.x)*.04);glow(b.x,b.y-40,b.big?170:92,'#ff8a3c');x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 if(s.no)for(const b of s.boil)if(b.on){x.setLineDash([5,7]);O('#ffb86a99',2,()=>x.ellipse(b.x,b.y,78,78,0,0,TAU));x.setLineDash([])}
 if(mode==='play')arrows();drawParts(dt);if(s.at_&&mode==='play'&&!s.way)dial(s.at_);wordsDraw(dt);if(mode==='play'&&!intro&&!panel)cue();
 if(fade>0){x.setTransform(1,0,0,1,0,0);x.globalAlpha=Math.min(1,fade);x.fillStyle=INK;x.fillRect(0,0,cv.width,cv.height);x.globalAlpha=1}}
/* copy only the part of a big picture that is on screen */
function blit(c,X,Y){const z=c.width/c.w,ax=Math.max(X,V.x),ay=Math.max(Y,V.y),bx=Math.min(X+c.w,V.x+V.w),by=Math.min(Y+c.h,V.y+V.h);if(bx<=ax||by<=ay)return;x.drawImage(c,(ax-X)*z,(ay-Y)*z,(bx-ax)*z,(by-ay)*z,ax,ay,bx-ax,by-ay)}
function wallRow(b){const c=WALLC,z=c.width/c.w,Y=b*TS-17,sy=(Y+TS)*z,ax=Math.max(0,V.x),bx=Math.min(s.W*TS,V.x+V.w);if(bx<=ax)return;/* only where this row is wall: the foot of the wall behind must not cover whoever stands in front of it */let a=Math.floor(ax/TS);const e=Math.min(s.W,Math.ceil(bx/TS)),w=a=>s.t[b*s.W+a]===1;while(a<e){if(!w(a)){a++;continue}let n=a;while(n<e&&w(n))n++;const X=Math.max(0,a*TS-2),q=Math.min(s.W*TS,n*TS+2)-X;x.drawImage(c,X*z,Math.max(0,sy),q*z,58*z,X,Y,q,58);a=n}}
function water(r0,r1,c0,c1){const t=clock*.9;for(let b=r0;b<=r1&&b<s.H;b++)for(let a=c0;a<=c1;a++){const i=b*s.W+a,f=s.sf[i];if(s.t[i]===1||f!==3&&f!==4)continue;const X=a*TS,Y=b*TS;if(f===4){const g=s.boss,hi=s.high;if(!hi&&!(g&&g.warn))continue;x.globalAlpha=hi?.86:.3+.2*Math.sin(clock*9);R('#2387a0',X,Y,TS+.6,TS+.6);x.globalAlpha=1;if(!hi)continue}
   O('#c8fbff77',1.5,()=>{for(const q of [11,29]){const o=Math.sin(t*2+a*1.3+q+b)*4;x.moveTo(X+6+o,Y+q);qd(X+13+o,Y+q-4,X+20+o,Y+q);qd(X+27+o,Y+q+4,X+34+o,Y+q)}});if(hsh(a,b)<.2){x.globalAlpha=.4+.4*Math.sin(t*3+a);el('#fff',X+12+hsh(b,a)*16,Y+12+hsh(a,b,3)*16,1.6);x.globalAlpha=1}}}
function pathLine(g){const w=g.way[g.wi%g.way.length],F=field(s,w,g.k==='paddle'?'w':'g');let c=cell(s,g.x,g.y),n=0;if(F[c]<0)return;x.setLineDash([2,9]);O('#ffe9a0aa',3,()=>{x.moveTo(g.x,g.y+3);while(F[c]>0&&n++<60){let b=c;for(const j of [c-1,c+1,c-s.W,c+s.W])if(F[j]>=0&&F[j]<F[b])b=j;if(b===c)break;c=b;const q=mid(s,c);x.lineTo(q[0],q[1]+3)}});x.setLineDash([]);const q=mid(s,w);O('#ffe9a0aa',2.4,()=>{x.moveTo(q[0]-5,q[1]-2);x.lineTo(q[0]+5,q[1]+8);x.moveTo(q[0]+5,q[1]-2);x.lineTo(q[0]-5,q[1]+8)})}
/* the ring that means bed, the dancer's line, the ring of hearing */
function ground(g){const touch=GUEST[g.k]&&GUEST[g.k].touch||g.k==='tide'||g.k==='nethers'&&g.sense==='nose';if(touch){x.setLineDash([5,5]);O('#ff8f8fbb',2,()=>x.ellipse(g.x,g.y+1,T.catchR+(g.k==='tide'?14:0),(T.catchR+(g.k==='tide'?14:0))*.8,0,0,TAU));x.setLineDash([])}
 if(g.k==='waltz'&&!(g.band&&!s.boss.loud)){let X=g.x,Y=g.y,a=g.a;x.setLineDash([3,8]);O('#ffb0d0cc',3,()=>{x.moveTo(X,Y);for(let n=0;n<26;n++){const nx=X+Math.cos(a)*9,ny=Y+Math.sin(a)*9;let hx=0,hy=0;if(solidG(at(s,nx+Math.sign(Math.cos(a))*12,Y)))hx=1;if(solidG(at(s,X,ny+Math.sign(Math.sin(a))*12)))hy=1;if(hx||hy)break;X=nx;Y=ny}x.lineTo(X,Y)});x.setLineDash([]);O('#ffb0d0cc',2.4,()=>x.arc(X,Y,6,0,TAU))}
 const e=earOf(s,g);if(e>60&&mode==='play'){const u=(clock*.5)%1;x.globalAlpha=.5;x.setLineDash([2,7]);O('#9fe8ff',2,()=>x.ellipse(g.x,g.y,e,e,0,0,TAU));x.setLineDash([]);if(!LOW()){x.globalAlpha=.28*(1-u);O('#9fe8ff',2,()=>x.ellipse(g.x,g.y,e*(1-u*.7),e*(1-u*.7),0,0,TAU))}x.globalAlpha=1}
 if(g.k==='duchess'&&(g.st==='aim'||g.st==='roll')){x.save();x.translate(g.x,g.y-6);x.rotate(g.a);x.globalAlpha=g.st==='aim'?.35+.2*Math.sin(clock*24):.22;P('#ff8f6a',20,-28,420,-28,420,28,20,28);x.globalAlpha=1;x.restore()}}
function propDraw(q){let o={th:themeOf(s.f),v:q.v,w:q.w,s:0},sx=1,sy=1;const p=s.p;if(q.k==='ward'){if(p.in>=0&&s.props[p.in]===q)o.s=1;if(q.lock)o.s=2;if(o.s===1&&wardT>0){const b=Math.sin(wardT*40)*wardT*.16;sx=1+b;sy=1-b}if(o.s===2&&!LOW())sx=1+Math.sin(clock*30)*(Math.sin(clock*2)>.6?.02:0)}if(q.k==='table')o.s=p.hid&&Math.floor(p.x/TS)>=q.tx&&Math.floor(p.x/TS)<q.tx+q.w&&Math.floor(p.y/TS)===q.ty?1:0;if(q.k!=='table'&&q.k!=='ward')el('#0005',q.x,q.y-1,20,6);put(propPic(q.k,o),q.x,q.y,sx,sy);if(q.lock&&s.friend&&s.friend.t>0)ringBar(q.x,q.y-92,s.friend.t/1.1)}
let boilS=[];function boilDraw(b){const st=b.on?2:b.got>0?1:0,h=b.hot||0,sq=LOW()?0:h>0?Math.sin(h*9)*h*.09:b.on?Math.sin(clock*5+b.x)*.012:0,z=b.big?1.45:1,off_=!b.on&&!ready(s,b);if(off_)x.globalAlpha=.8;put(pose('f|boil'+[b.big?'big':b.k,st],BOX.boil[0],BOX.boil[1],BOX.boil[2],()=>DRAW.boil({v:b.big?'big':b.k,s:st})),b.x,(b.ty+1)*TS-5,z*(1+sq),z*(1-sq));x.globalAlpha=1;if(b.on&&!LOW()&&Math.random()<.02)puff(b.x,b.y-98*z,1,'#ffffff66',10,{up:26,l:1.6,s:7,k:1});if(b!==s.at_&&!b.on&&!b.big&&Math.random()<.004)bubble(b.x,b.ty*TS-20,'z','b'+b.i)}
function guestDraw(g){if(g.gone){/* put to bed on the spot, smiling */const X=g.gx,Y=g.gy;el('#0005',X,Y,24,7);Ir('#7a4a2c',X-26,Y-13,52,12,4);Ir('#fff',X+7,Y-27,19,15,5);x.save();x.beginPath();x.rect(X-40,Y-70,80,58);x.clip();x.translate(X+13,Y-18);x.rotate(1.57-3.14*0);x.restore();Ie('#f2c3a0',X+15,Y-24,8,7.5);O(INK,1.6,()=>{x.arc(X+12,Y-23.5,2,Math.PI,TAU);x.moveTo(X+20,Y-23.5);x.arc(X+18,Y-23.5,2,Math.PI,TAU)});Ir({nodd:'#5d86b8',harka:'#8fd0b4',tag:'#f39a4a',snoot:'#f4f0e6',shiver:'#6f8fd6',blink:'#7a3a58',waltz:'#f3a6c0',paddle:'#d8434f',pym:'#8fc93f',peek:'#3f6f66'}[g.k]||'#a83654',X-26,Y-25,35,18,6);if(Math.random()<.008)bubble(X+12,Y-6,'z','g'+g.id);return}
 const doz=g.doze>0,m=doz?3:g.k==='gravy'?(g.eat>0?3:1):g.k==='maestro'?(g.loud?4:g.st==='chase'||g.st==='heard'?2:1):g.k==='peek'?(g.eye===2?2:g.eye===1?1:0):g.st==='chase'||g.al>.9?2:g.al>.15||g.st==='heard'||g.st==='look'?1:0,mv=g.v>4&&!doz;g.w_=(g.w_||0)+(mv?g.v*.016:0);const o={m:g.k==='waltz'?0:m,mv,w:g.ph};let X=g.x,Y=g.y;if(g.freeze>0&&!LOW()){o.sy=1+Math.sin(g.freeze*22)*.07;Y-=Math.abs(Math.sin(g.freeze*9))*4}if(g.k==='waltz'){o.d=Math.floor(clock*5)%4===3?2:Math.floor(clock*5)%4===1?1:0;const f=Math.floor(clock*5)%4===2?-1:1;o.sx=f;o.mv=0}if(g.k==='duchess'){if(g.st==='dizzy')o.m=1;if(g.st==='roll')Y+=Math.sin(clock*40)*1.5}if(g.k==='nethers')o.d=g.sense==='nose'&&mv?undefined:undefined;
 if(g.k!=='paddle'&&g.k!=='tide'){const w={duchess:42,gravy:46,peek:30,nethers:16}[g.k]||16;x.globalAlpha=.35;el('#0a0414',X,g.y+1,w,w*.32);x.globalAlpha=1}if(g.k==='maestro'&&g.loud){Ir('#7a4a2c',X-20,Y-5,40,10,3);Y-=5}guestAt(g,X,Y,o);
 if(g.k==='snoot'&&g.fn&&Math.floor(clock*4)%2)O('#fff9',1.6,()=>{x.moveTo(X+24*(Math.cos(g.a)<0?-1:1),Y-40);qd(X+29*(Math.cos(g.a)<0?-1:1),Y-43,X+27*(Math.cos(g.a)<0?-1:1),Y-48)});if(doz&&Math.random()<.02)bubble(X,Y,'z','d'+g.id);
 if(m===0&&mode==='play'&&near(X,Y)&&Math.random()<.0009&&MUTTER[g.k])bubble(X,Y,MUTTER[g.k][Math.random()*MUTTER[g.k].length|0],g.id)}
function porterDraw(p){const mv=p.v>10,r=s.r;x.globalAlpha=.35;el('#0a0414',p.x,p.y+1,11,4);x.globalAlpha=1;if(p.sheet>0&&p.v<8){Ir('#eef2fa',p.x-15,p.y-38,30,38,8);L('#c8d0e0',2,p.x-6,p.y-30,p.x-7,p.y-3);L('#c8d0e0',2,p.x+6,p.y-30,p.x+7,p.y-3);el(INK,p.x-4,p.y-26,1.8,2.4);el(INK,p.x+4,p.y-26,1.8,2.4);return}const sc=s.g.some(g=>!g.gone&&g.st==='chase'),wet=isWater(s,cell(s,p.x,p.y)),sq=LOW()?0:kick*.14;let al=1;if(s.d.still&&p.v<8&&p.st>.35)al=.45;if(s.calm>0&&s.calm<2.4&&!safe(s)&&Math.floor(clock*12)%2)al=.6;x.globalAlpha=al;const o={who:r.who,hat:S.hat,a:s.at_&&!mv?-Math.PI/2:p.a,mv,w:p.ph_||0,m:sc?1:s.over===1?2:0,act:kick>.2&&s.at_?1:0,lit:1,sx:1+sq,sy:1-sq};if(s.at_&&!mv&&kick<=0)o.a=-Math.PI/2;
 if(wet){x.save();x.beginPath();x.rect(p.x-50,p.y-110,100,104);x.clip();porterAt(p.x,p.y+3,o);x.restore();O('#c8fbffaa',2,()=>x.ellipse(p.x,p.y-6,13,4.5,0,0,TAU))}else porterAt(p.x,p.y,o);x.globalAlpha=1;if(s.lost&&s.lost.held)put(thing(LOSTPIC[s.lost.k],.8),p.x-(Math.cos(p.a)<-.3?-15:15),p.y-60+Math.sin(clock*4)*2);if(p.socks>0||s.hushT>0){x.globalAlpha=.7;O('#c8a8ff',2,()=>x.ellipse(p.x,p.y+1,15,6,0,clock*4,clock*4+4));x.globalAlpha=1}}
function helpDraw(h){x.globalAlpha=.3;el('#0a0414',h.x,h.y+1,12,4);x.globalAlpha=1;h.w=(h.w||0)+(h.v||0)*.016;helperAt(h.k,h.x,h.y,h.a||0,h.v||0,h.w,{s:h.k==='button'?.86:1})}
/* the lift: brass frame, folding gate, a hand that points at the floor */
function gateDraw(l){const X=l.x,Y=(l.ty+1)*TS,op=gate,bell=s.bell>=0;if(op<.98){const w=36*(1-op);for(const q of [-1,1]){const a=q<0?X-38:X+38-w;R('#e0a64033',a,Y-52,w,50);for(let i=0;i<=5;i++){const b=a+w*i/5;L('#8a5a1c',3.4,b,Y-52,b,Y-2);L(GOLD,1.6,b,Y-52,b,Y-2)}for(let i=0;i<5;i++)L(GOLD,1.4,a+w*i/5,Y-50+i%2*46,a+w*(i+1)/5,Y-50+(i+1)%2*46)}}
 for(const q of [-1,1]){Ir('#7a2338',X+q*42-5,Y-68,10,68,2);L(GOLD,2,X+q*42,Y-64,X+q*42,Y-4)}I('#7a2338',()=>{x.moveTo(X-50,Y-64);x.lineTo(X-50,Y-75);qd(X-30,Y-81,X-24,Y-91);qd(X,Y-103,X+24,Y-91);qd(X+30,Y-81,X+50,Y-75);x.lineTo(X+50,Y-64);x.closePath()});L(GOLD,2.4,X-46,Y-67,X+46,Y-67);Ie(bell&&Math.floor(clock*5)%2?'#fff3b0':CREAM,X,Y-80,9.5,9.5);const a=Math.PI*(1-((s.f%5)+.5)/5);L('#a83654',2.4,X,Y-79,X+Math.cos(a)*7,Y-79-Math.sin(a)*7);if(bell){const sw=Math.sin(clock*22)*.3;x.save();x.translate(X+34,Y-76);x.rotate(sw);Ip(GOLD,-6,3,-4,-7,4,-7,6,3);el(INK,0,5,2);x.restore()}}
function armsDraw(g){for(const a of [g.arm,g.arm+Math.PI]){const n=9,pts=[];for(let i=0;i<=n;i++){const d=24+i*(196-24)/n,w=g.eat>0?14:0;pts.push(g.x+Math.cos(a)*d+Math.sin(a)*Math.sin(i*1.2+clock*5)*(3+w*.4),g.y-26*(1-i/n)+Math.sin(a)*d+Math.cos(a)*Math.sin(i*1.2+clock*5)*3)}x.globalAlpha=.3;L('#0a0414',15,...pts.map((v,i)=>i%2?v+12:v));x.globalAlpha=1;L(INK,17,...pts);L('#4f7f6f',12.6,...pts);const X=pts[n*2],Y=pts[n*2+1];if(g.eat<=0){x.save();x.translate(X,Y);x.rotate(a);L(INK,6,0,0,20,0);L('#c98a4a',3.4,0,0,20,0);Ie('#d8dce4',23,0,9,8);el('#aab2c0',23,0,5,4.4);x.restore()}Ie('#e8b08e',X,Y,8.5,8)}}
/* ---------- the dark ---------- */
const GLOW={};function glow(X,Y,r,c){let g=GLOW[c];if(!g){g=GLOW[c]=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),d=q.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c);d.addColorStop(.5,c+'66');d.addColorStop(1,c+'00');q.fillStyle=d;q.fillRect(0,0,64,64)}x.drawImage(g,X-r,Y-r,r*2,r*2)}
function light(k){const lit=s.boil.filter(b=>b.on).length;if(!LMC||LMC.lit!==lit||LMC.cr!==s.props.filter(p=>p.gone).length){bakeLight(s);LMC.cr=s.props.filter(p=>p.gone).length}const w=Math.ceil(V.w*LZ)+2,h=Math.ceil(V.h*LZ)+2;if(!LM){LM=document.createElement('canvas');LMx=LM.getContext('2d')}if(LM.width!==w||LM.height!==h){LM.width=w;LM.height=h}const g=LMx;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle=s.cur.mod==='dark'?'#3a3370':PAL[themeOf(s.f)].amb;g.fillRect(0,0,w,h);const ox=Math.floor(V.x*LZ)/LZ,oy=Math.floor(V.y*LZ)/LZ;g.drawImage(LMC,(-MG*TS-ox)*LZ,(-MG*TS-oy)*LZ);g.setTransform(LZ,0,0,LZ,-ox*LZ,-oy*LZ);g.globalCompositeOperation='lighter';
 const p=s.p,fl=LOW()?1:1+Math.sin(clock*9)*.02+Math.sin(clock*23)*.012,r=(s.cur.mod==='dark'?128:158)*fl*(p.in>=0||p.hid?.5:1);if(mode!=='tuck')lamp(g,reach(s,p.x,p.y-4,r,80,1),p.x,p.y-6,r,'#ffd9a0',.72);if(fadeLit>0){const b=s.last;if(b)lamp(g,reach(s,b.x,b.y,360,60,1),b.x,b.y,360,'#ffb060',fadeLit*.6)}
 x.setTransform(k,0,0,k,-V.x*k,-V.y*k);x.globalCompositeOperation='multiply';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(LM,ox,oy,w/LZ,h/LZ);x.globalCompositeOperation='source-over'}
/* what a guest can see: a soft wedge that fills as they notice */
function lookDraw(g){const G=info(g.k);let R_=0,half=0,c='#fff0b0',a=.2;if(g.k==='nethers'&&g.sense!=='eye')return;if(G.half>0&&G.half<3){R_=reachOf(s,g,G.see);half=G.half}else if(g.k==='shiver')R_=G.see*s.d.vis;else if(g.k==='peek'){if(!g.eye)return;R_=G.see*(notes(s,'peek')>1?.88:1)*s.d.vis;c=g.eye===2?'#ff9a8a':'#fff0b0';a=g.eye===2?.22:.1}else return;if(g.st==='chase'){c='#ff8a7a';a=.24}if(g.k==='shiver')half=Math.PI;if(half===0)half=Math.PI;const n=half>3?48:18,X=g.x,Y=g.y,pt=[];for(let i=0;i<=n;i++){const q=g.a-half+half*2*i/n,dx=Math.cos(q),dy=Math.sin(q);let d=0;while(d<R_){d+=8;if(blind(at(s,X+dx*d,Y+dy*d)))break}pt.push(Math.min(d,R_),dx,dy)}
 const path=k=>{x.beginPath();if(half<3)x.moveTo(X,Y);for(let i=0;i<pt.length;i+=3){const d=Math.min(pt[i],R_*k);x.lineTo(X+pt[i+1]*d,Y+pt[i+2]*d)}x.closePath()};x.globalAlpha=a;x.fillStyle=c;path(1);x.fill();x.globalAlpha=Math.min(1,a*2.6);x.strokeStyle=c;x.lineWidth=1.8;if(g.k==='blink')x.setLineDash([7,6]);x.stroke();x.setLineDash([]);if(g.al>.02&&g.st!=='chase'&&g.k!=='peek'){x.globalAlpha=.34;x.fillStyle='#ff9a5a';path(Math.min(1,g.al));x.fill()}x.globalAlpha=1}
function ringBar(X,Y,k){Ie(INK,X,Y,12,12);O(GOLD,5,()=>x.arc(X,Y,8,-1.57,-1.57+TAU*clamp(k,0,1)))}
/* ---------- the stoking dial ---------- */
let dialT=0;function dial(b){const X=clamp(b.x,V.x+50,V.x+V.w-50),Y=(b.ty+1)*TS-(b.big?178:126),m=mark(s,b),w=hw(s,b),ok=off(s,b)<=w,z=Math.min(1,dialT*7),e=LOW()?1:z*(1+.25*(1-z))+(kick>0?kick*.06:0);const minY=V.y+(VT+(s.bell>=0?166:122))/Z+44,yy=Math.max(Y,minY);dialAt.x=X;dialAt.y=yy;x.save();x.translate(X,yy);x.scale(e,e);const lock=s.p.lock>0;
 if(b.k==='dial'){Ie('#2a1838',0,0,40,40,0,3);Ie('#3d2652',0,0,34,34,0,1);const A0=-Math.PI/2+b.z*TAU;O('#a8691c',15,()=>x.arc(0,0,27,A0-w*TAU,A0+w*TAU));O(GOLD,11,()=>x.arc(0,0,27,A0-w*TAU,A0+w*TAU));O('#fffbe0',11,()=>x.arc(0,0,27,A0-w*.36*TAU,A0+w*.36*TAU));const a=-Math.PI/2+m*TAU;L(INK,7,0,0,Math.cos(a)*34,Math.sin(a)*34);L(lock?'#8a7a9a':ok?'#fff':'#ff7a6a',3.6,0,0,Math.cos(a)*34,Math.sin(a)*34);Ie(GOLD,0,0,6,6,0,2)}
 else if(b.k==='press'){Ir('#2a1838',-50,-19,100,38,14,3);R('#3d2652',-43,-10,86,20,6);const p=q=>-43+q*82;R(GOLD,p(b.z-w),-10,w*2*82,20,3);R('#fffbe0',p(b.z-w*.36),-10,w*.72*82,20,2);const v=Math.min(1.04,m);R(lock?'#8a7a9a':ok?'#fff':'#ff7a6a',-43,-5,Math.max(3,v*82),10,4);L(INK,6,p(v),-14,p(v),14);L('#fff',3,p(v),-14,p(v),14)}
 else if(b.k==='rings'){Ie('#2a1838',0,0,42,42,0,3);const r=q=>38*(1-q)+4;const R0=r(b.z);O('#a8691c',w*2*38+4,()=>x.arc(0,0,R0,0,TAU));O(GOLD,w*2*38,()=>x.arc(0,0,R0,0,TAU));O('#fffbe0',w*.72*38,()=>x.arc(0,0,R0,0,TAU));O(INK,6,()=>x.arc(0,0,r(m),0,TAU));O(lock?'#8a7a9a':ok?'#fff':'#ff7a6a',3.4,()=>x.arc(0,0,r(m),0,TAU))}
 else{I('#2a1838',()=>{x.moveTo(0,-34);x.arc(0,-26,58,.35,Math.PI-.35);x.closePath()},3);const A_=q=>Math.PI-.5-(Math.PI-1)*q,R1=46;O('#a8691c',15,()=>x.arc(0,-26,R1,A_(b.z+w),A_(b.z-w)));O(GOLD,11,()=>x.arc(0,-26,R1,A_(b.z+w),A_(b.z-w)));O('#fffbe0',11,()=>x.arc(0,-26,R1,A_(b.z+w*.36),A_(b.z-w*.36)));const a=A_(m),q=Math.cos(a)*R1,v=-26+Math.sin(a)*R1;L(INK,6,0,-26,q,v);L(GOLD,3,0,-26,q,v);Ie(lock?'#8a7a9a':ok?'#fff':'#ff7a6a',q,v,7.5,7.5,0,2.4)}
 const n=b.need,g=Math.min(12,86/n);{const q=(n-1)*g+18,Y=b.k==='press'?30:b.k==='swing'?44:51;Ir('#fbeed2',-q/2,Y-8,q,16,8,2)}for(let i=0;i<n;i++){const q=(i-(n-1)/2)*g;Ie(i<b.got?'#ff8a1c':'#cdb9a8',q,b.k==='press'?30:b.k==='swing'?44:51,g>9?4.6:3.6,g>9?4.6:3.6,0,2)}
x.restore()}
/* ---------- bits, words, arrows ---------- */
function drawParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=1-p.t/p.l;x.globalAlpha=a;if(p.k===1)el(p.c,p.x,p.y,p.s*(1.6-a*.8));else if(p.k===2)F(p.c,()=>{const q=p.s*.9;x.moveTo(p.x,p.y+q);bez(p.x-q*2,p.y-q*.4,p.x-q,p.y-q*1.6,p.x,p.y-q*.5);bez(p.x+q,p.y-q*1.6,p.x+q*2,p.y-q*.4,p.x,p.y+q)});else if(p.k===3){x.save();x.translate(p.x,p.y);x.rotate(p.rot+p.t*6);R(p.c,-p.s,-p.s*.6,p.s*2,p.s*1.2,1);x.restore()}else el(p.c,p.x,p.y,p.s*a)}x.globalAlpha=1}
function wordsDraw(dt){for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;if(r.t>(r.k==='step'?.4:.75))rings.splice(i,1)}
 const edge=(X,w)=>clamp(X,V.x+w/2+6,V.x+V.w-w/2-6),topY=V.y+(VT+118)/Z;
 for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.a+=dt;const g=typeof b.g==='number'&&b.g>=0?s.g[b.g]:null;if(g&&!g.gone){b.x=g.x;b.y=g.y}const big=b.t==='?'||b.t==='!'||b.t==='…',life=b.t==='z'?2:big?1.3:b.t.length>8?2.8:1.5;if(b.a>life){bubbles.splice(i,1);continue}if(g&&(b.x<V.x||b.x>V.x+V.w||b.y<V.y||b.y>V.y+V.h+20))continue;const h=g?({nethers:140,duchess:112,gravy:116,maestro:90,pym:100,waltz:84,peek:80,tag:60,paddle:70,tide:82}[g.k]||78):typeof b.g==='string'?40:70;if(b.t==='z'){const q=b.a/life;x.globalAlpha=1-q;tx('z',b.x+10+Math.sin(b.a*3)*5,b.y-h*.6-q*30,11+q*8,'#e8dcff',INK);x.globalAlpha=1;continue}
  const e=LOW()?1:Math.min(1,b.a*8)*(1+.3*Math.max(0,.2-b.a));x.save();const w=big?26:b.t.length*7.4+16;x.translate(edge(b.x,w),Math.max(topY,b.y-h-8));x.scale(e,e);const c=b.t==='!'?'#ff6a5a':b.t==='?'?'#ffd45a':'#fff';Ip(c,-4,8,4,8,0,17);Ir(c,-w/2,-13,w,24,9);R(c,-3.4,7,6.8,4);tx(b.t,0,0,big?18:13.5,b.t==='!'?'#fff':INK);x.restore()}
 for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.a+=dt;if(p.a>1.1){pops.splice(i,1);continue}x.globalAlpha=Math.min(1,(1.1-p.a)*3);const w=p.t.length*p.z*.58,e=LOW()?1:Math.min(1,.5+p.a*6);tx(p.t,edge(p.x,w),Math.max(topY,p.y-p.a*26),p.z*e,p.c,INK)}x.globalAlpha=1}
/* small signs at the edge of the screen: boilers still cold, and the lift */
let signs=[];function arrows(){signs=[];if(mode!=='play')return;const m=27/cam.z,l=V.x+m,r=V.x+V.w-m,t=V.y+(VT+(s.bell>=0?176:W>700?76:128))/Z,b=V.y+V.h-(VB+(W>700?36:72))/Z,pk=s.r.items.length?V.y+V.h-(VB+72+66*s.r.items.length)/Z:1e9,A_=(X,Y,pic,hot,TX=X,TY=Y)=>{if(X>l-14&&X<r+14&&Y>t-26&&Y<b+20)return;const cx=(l+r)/2,cy=(t+b)/2,dx=X-cx,dy=Y-cy,q=Math.min(Math.abs((r-l)/2/(dx||.01)),Math.abs((b-t)/2/(dy||.01))),ay=cy+dy*q,ax=ay>pk&&cx+dx*q>r-62/cam.z?r-62/cam.z:cx+dx*q,an=Math.atan2(dy,dx),z=hot?1.25+Math.sin(clock*9)*.12:1;signs.push({x:ax,y:ay,tx:TX,ty:TY});x.save();x.translate(ax,ay);x.scale(z,z);x.globalAlpha=hot?1:.9;x.save();x.rotate(an);Ip(hot?'#ffe27a':CREAM,13,-8,24,0,13,8);x.restore();Ie(hot?'#ffe27a':CREAM,0,0,15,15);pic();x.restore();x.globalAlpha=1};
 if(s.bell>=0){A_(s.lift.x,s.lift.y,()=>{Ir('#7a2338',-7,-9,14,18,2,1.8);L(GOLD,1.8,0,-8,0,8)},1);return}for(const q of s.boil)if(!q.on&&ready(s,q))A_(q.x,q.y-30,()=>{F('#ff8a3c',()=>{x.moveTo(-7,7);qd(-10,-2,0,-11);qd(10,-2,7,7);x.closePath()});F('#ffdf6a',()=>{x.moveTo(-3,7);qd(-5,1,0,-3);qd(5,1,3,7);x.closePath()})});if(s.lost&&s.lost.held)for(const g of s.g)if(g.k===s.lost.k&&!g.gone){A_(g.x,g.y-30,()=>at0(THING[LOSTPIC[g.k]],0,0,.7));break}}
/* where the last tap sends the porter: dots on the floor and a ring at the end. Orange when running */
function wayDraw(dt){if(flag){flag.t+=dt;if(flag.t<.45){const q=flag.t/.45;x.globalAlpha=1-q;O(flag.run?'#ffb48a':'#fff',3,()=>x.ellipse(flag.x,flag.y,8+q*20,(8+q*20)*.7,0,0,TAU));x.globalAlpha=1}else flag=null}
 const w=s.way;if(!w||w.k==='guest')return;const c=w.run?'#ffb48a':'#fff6d8',p=s.p;x.globalAlpha=.75;let X=p.x,Y=p.y,left=14;const P=(w.p||[]).slice(0,-1).map(i=>mid(s,i)).concat([[w.x,w.y]]);if(w.run)left=10;for(const q of P){const d=hyp(q[0]-X,q[1]-Y);let a=left;for(;a<d;a+=w.run?13:16)el(c,X+(q[0]-X)*a/d,Y+(q[1]-Y)*a/d,w.run?3.2:2.3,w.run?2.4:1.8);left=a-d;[X,Y]=q}
 const u=1+(LOW()?0:Math.sin(clock*6)*.1);O(INK,5,()=>x.ellipse(w.x,w.y,12*u,8.4*u,0,0,TAU));O(c,2.6,()=>x.ellipse(w.x,w.y,12*u,8.4*u,0,0,TAU));x.globalAlpha=1}
/* a hand that shows the first two taps, without a word. Also for somebody who has not touched anything for a while */
function hand(X,Y,down){const u=LOW()?.2:(clock*1.25)%1,d=u<.35?u/.35:Math.max(0,1-(u-.35)*3),q=u>.3?(u-.3)/.7:0;if(q){x.globalAlpha=1-q;O('#fff',3.4,()=>x.ellipse(X,Y,6+q*24,(6+q*24)*.8,0,0,TAU));x.globalAlpha=1}x.save();x.translate(X+(down?-1:1)*(3+(1-d)*7),Y+(down?-1:1)*(1-d)*13);x.rotate(down?2.82:-.32);x.scale(1.25,1.25);I('#fff',()=>{x.moveTo(-4,2);qd(-4,-3,0,-3);qd(4,-3,4,2);x.lineTo(4,15);qd(16,13,17,20);x.lineTo(15,34);x.lineTo(-3,34);qd(-9,28,-13,20);qd(-12,14,-4,20);x.closePath()},2.6);Ir('#d8434f',-5,34,22,9,3,2.4);x.restore()}
function cue(){if(usedKeys||s.over||s.bell>=0&&s.f>0)return;const first=s.f===0&&S.floors===0&&S.lit<1;if(s.way||s.g.some(g=>g.al>.3||g.st==='chase')||!(first?idle>.7:idle>9&&s.f<3))return;if(s.at_){if(first&&s.at_.got<1&&off(s,s.at_)<hw(s,s.at_)*1.6){const q=$('stoke').getBoundingClientRect();if(q.width)hand(...toWorld(q.left+q.width/2,q.top-4),1)}return}
 let b=null,bd=1e9;const F=field(s,cell(s,s.p.x,s.p.y),'p');for(const q of s.boil)if(ready(s,q)){const d=F[cell(s,q.x,q.y)];if(d>=0&&d<bd){bd=d;b=q}}const t=s.bell>=0?{x:s.lift.x,y:s.lift.y-22}:b?{x:b.x,y:b.ty*TS+18}:null;if(!t)return;for(const q of signs)if(hyp(q.tx-t.x,q.ty-t.y)<60)return hand(q.x,q.y);hand(t.x,t.y)}

/* ---------- tucked into bed ---------- */
function drawTuck(dt){tuck.t+=dt;const t=tuck.t,q0=Math.min(Math.min(W,560)/400,(H-VB)/640),w=W/q0,k=q0*DPR,h=H*DPR/k,cx=w/2,fy=h*.62-(VB-VT)/k*.4;x.setTransform(k,0,0,k,0,0);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a1f52');g.addColorStop(1,'#1b1029');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<w/36+1;i++){R(i%2?'#ffffff08':'#0000',i*36,0,36,fy)}R('#4a2438',0,fy,w,h);R('#e0a64088',0,fy-3,w,4);x.save();x.beginPath();x.ellipse(cx,fy+62,170,44,0,0,TAU);x.fillStyle='#7a2f48';x.fill();x.restore();
 const e=Math.min(1,t*3),sq=t<.5?Math.sin(t*20)*.05*(1-t*2):0;/* the bed, the porter in it, the blanket up to the nose */x.save();x.translate(cx,fy+56);x.scale(1.5*(1+sq),1.5*(1-sq));Ir('#7a4a2c',-62,-66,10,66,4,2.6);Ir('#7a4a2c',52,-44,10,44,4,2.6);Ir('#8f5a34',-56,-26,112,18,3,2.6);Ir('#fff',-52,-44,40,20,9);x.save();x.beginPath();x.rect(-70,-130,140,112);x.clip();x.translate(-32,-24);x.rotate(-.25+Math.sin(clock*2)*.02);const q=S.run?S.run.who:s.r.who;x.translate(0,31);porterArt(0,0,{who:q,hat:S.hat,m:1});x.restore();const up=Math.min(1,Math.max(0,(t-.25)*3));I('#4f8f8a',()=>{const a=-44+up*22;x.moveTo(56,-10);x.lineTo(56,-34);qd(20,-46,-14-up*6,-36);x.lineTo(-26-up*4,-20);x.lineTo(-24,-10);x.closePath()});for(let i=0;i<4;i++)Ie('#f0b84a',-6+i*16,-24+i%2*4,3.6,3.6,0,1.4);L('#fff',5,-18-up*6,-36,-26-up*4,-18);x.restore();
 if(tuck.g){const big=BIG[tuck.g],z=big?1.35:1.9;x.save();x.translate(cx+(big?96:86)+(1-e)*120,fy+(big?20:40));x.scale(-z,z);GA[tuck.g]((big&&tuck.g!=='maestro'&&tuck.g!=='nethers')?0:1,Math.sin(t*9)*(t<1.4?.6:0),3,tuck.g==='nethers'?'eye':1);x.restore()}
 /* the candle on the night table goes out */const nx=cx-128,ny=fy+30;Ir('#6b3f26',nx-18,ny-34,36,40,3);Ir(GOLD,nx-10,ny-38,20,5,2);Ir(CREAM,nx-5,ny-64,10,26,2);if(t<.9)flame(nx,ny-66,2);else{x.globalAlpha=Math.max(0,1-(t-.9)*.8);O('#fff',3,()=>{x.moveTo(nx,ny-70);qd(nx-8+Math.sin(t*4)*4,ny-90,nx+3,ny-110)});x.globalAlpha=1}
 const lines=tuck.late?['The lift has gone.']:[TUCKSAY[tuck.g]||'“Good night.”'];const ty0=Math.max((VT+82)*DPR/k,fy-220);Ir(CREAM,cx-172,ty0-22,344,44,14,2.6);tx(lines[0],cx,ty0,16.5,INK,null,'750');
 const n=Math.max(0,tuck.left);for(let i=0;i<=n-(tuck.free?1:0)&&i<8;i++){x.save();x.translate(cx+(i-(tuck.free?n-1:n)/2)*34,fy+142);x.globalAlpha=i<n?1:t<.9?1:.3;at0(THING.candle,0,0,1.5);if(i===n&&t>=.9){R(INK,-5,-26,10,9)}x.restore()}x.globalAlpha=1;tx(tuck.free?'Your first night: this one costs no candle':tuck.over?'That was the last candle':n===1?'One candle left':n+' candles left',cx,fy+186,17,'#ffe9b0');if(t>.9)tx(usedKeys?'Press space':'Tap to get up',cx,fy+212,14.5,'#cbb4c6');if(t>3.4)endTuck()}

/* ---------- the front desk: the whole hotel, cut open ---------- */
let DESK=null;function deskBox(){const n=S.done?6:5,bw=Math.min(W-24,460),tight=H-VT-VB<520,y=VT+(tight?44:96),bot=VB+(tight?46+100:50+124),h=(H-y-bot-10)/n;return{x:(W-bw)/2,y,w:bw,h,n,tight}}
function bakeDesk(){const B=deskBox(),c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const o=x;x=c.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);const g=x.createLinearGradient(0,0,0,B.y+20);g.addColorStop(0,'#141238');g.addColorStop(1,'#3c2a66');x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<70;i++){x.globalAlpha=.3+hsh(i,1)*.6;el('#fff',hsh(i,2)*W,hsh(i,3)*B.y,.6+hsh(i,4)*1.2)}x.globalAlpha=1;
 /* earth */const gy=B.y-6;const e=x.createLinearGradient(0,gy,0,H);e.addColorStop(0,'#4a2f3c');e.addColorStop(1,'#1e1226');x.fillStyle=e;x.fillRect(0,gy,W,H);L('#5f8a5a',7,0,gy,W,gy);for(let i=0;i<90;i++)el(i%2?'#0002':'#ffffff0a',hsh(i,5)*W,gy+12+hsh(i,6)*(H-gy),3+hsh(i,7)*9,2+hsh(i,8)*5);
 /* the little house on top that is all the street can see */const cx=W/2;if(!B.tight||1){const q=Math.min(1,(B.y-VT)/96),X=W<560?W/2+50:W/2;x.save();x.translate(X,gy);x.scale(q,q);Ip('#7a2338',-42,-34,0,-66,42,-34);Ir('#a83654',-34,-34,68,34,2);Ir('#ffd98a',-9,-24,18,24,2);for(const a of [-24,22])Ir('#ffd98a',a-7,-24,14,12,1.5);Ir(INK,-30,-50+12,60,0.1);tx('HOTEL',0,-42,12,'#ffe27a',INK);L(GOLD,2,0,-66,0,-74);x.restore()}
 for(let i=0;i<B.n;i++){const Y=B.y+i*B.h,C=PAL[i%5],op=i<=S.open||i===5,X=B.x,w=B.w,h=B.h;Ir(op?C.wall:'#33263e',X,Y,w,h,i===B.n-1?10:3,3);if(op){for(let q=0;q*14+10<w;q++)R(C.wall2,X+q*14+3,Y+3,5,h*.62);R(C.trim,X+2,Y+h*.66,w-4,2.4);R(mix(C.car,'#000000',.1),X+2,Y+h*.86,w-4,h*.14-2)}/* lift shaft */Ir('#160d22',X+6,Y-1,34,h+2,0,2);/* five little landings */const rw=Math.min(34,(w*.34)/5),rh=Math.min(h*.6,40);for(let k=0;k<5;k++){const a=X+w-10-(5-k)*(rw+4),b=Y+h*.84-rh,on=i<5&&S.star[i*5+k]&1||i===5&&S.deep>k*5;I(on?'#ffb45a':op?'#221634':'#1c1228',()=>{x.moveTo(a,b+rh);x.lineTo(a,b+rw*.5);x.arc(a+rw/2,b+rw*.5,rw/2,Math.PI,TAU);x.lineTo(a+rw,b+rh);x.closePath()},2);if(op){x.save();x.translate(a+rw/2,b+rh-2);const z=rh/118*(k===4?1:.98);x.scale(z,z);if(k===4&&i<5&&rh>24){x.save();x.scale(.82,.82);GA[BK[i]](0,0,on?3:0,'eye');x.restore()}else DRAW.boil({v:['dial','press','rings','swing','dial'][i%5],s:on?2:0});x.restore()}}
  if(!op){x.globalAlpha=.5;for(let k=0;k<3;k++)O('#0006',2,()=>{x.moveTo(X+50,Y+h*(k+.6)/3);qd(X+w*.4,Y+h*(k+.9)/3,X+w-20,Y+h*(k+.4)/3)});x.globalAlpha=1}}
x=o;c.key=deskKey();return c}
const deskKey=()=>[W,H,DPR,VT,VB,S.open,S.done,S.deep,Object.keys(S.star).length].join();let deskY=null;
function drawDesk(dt){if(!DESK||DESK.key!==deskKey())DESK=bakeDesk();x.setTransform(1,0,0,1,0,0);x.drawImage(DESK,0,0);if(!desk.hidden){const B=deskBox(),Y=B.y+(deskW+1)*B.h;deskY=deskY==null?Y:deskY+(Y-deskY)*(1-Math.exp(-dt*5));x.setTransform(DPR,0,0,DPR,0,0);const X=B.x+23,h=Math.min(44,B.h-8),z=h/52;L('#8a7a9a',1.6,X,B.y,X,deskY-h-3);Ir('#7a2338',X-15,deskY-h-3,30,h,3,2);R('#ffdf9a',X-12,deskY-h,24,h-6);x.save();x.translate(X,deskY-5);x.scale(z*.78,z*.78);porterArt(0,0,{who:S.who,hat:S.hat,m:2,lit:0});x.restore()}}

/* ---------- the ending ---------- */
function drawEnd(dt){taleT+=dt;const k=Math.max(W/(W>H?1000:400),H/900)*DPR,w=W*DPR/k,h=H*DPR/k,cx=w/2;x.setTransform(k,0,0,k,0,0);const t=taleT;
 if(tale<2){R('#1b1029',0,0,w,h);const gy=Math.min(h*.5,(H-VB-50-178)*DPR/k-96);for(let i=-1;i<9;i++){const y=((i*110-(tale===1?t*90:0))%990+990)%990-110;R(PAL[(i+5)%5].wall,cx-170,y,340,96);R(PAL[(i+5)%5].trim,cx-170,y+66,340,3);R('#241a2c',cx-170,y+96,340,14)}R('#160d22',cx-58,0,116,h);if(tale===0){x.globalCompositeOperation='lighter';x.globalAlpha=.6;glow(cx,gy-10,240,'#ff8a3c');x.globalAlpha=1;x.globalCompositeOperation='source-over';x.save();x.translate(cx,gy+90);const q=1+Math.sin(clock*4)*.015;x.scale(2.1*q,2.1/q);DRAW.boil({v:'big',s:2});x.restore();if(Math.random()<.3)tale===0&&puff(cx,gy-120,1,'#ffffff66',30,{up:60,l:2,s:14,k:1})}else{L('#8a7a9a',3,cx,0,cx,gy-70);Ir('#7a2338',cx-50,gy-70,100,130,6,3);R('#ffdf9a',cx-42,gy-60,84,112);x.save();x.translate(cx,gy+50);x.scale(1.7,1.7);porterArt(0,0,{who:S.who,hat:S.hat,m:0,lit:1});x.restore();for(let i=0;i<=6;i++)L(GOLD,2,cx-42+i*14,gy-60,cx-42+i*14,gy+52)}drawParts(dt);return}
 /* morning */const g=x.createLinearGradient(0,0,0,h*.62);g.addColorStop(0,'#6fc3ea');g.addColorStop(.6,'#ffe3a8');g.addColorStop(1,'#ffc07a');x.fillStyle=g;x.fillRect(0,0,w,h);const sy=h*.17-(tale===2?Math.max(0,1-t)*60:0);x.globalAlpha=.6;glow(cx+70,sy,190,'#fff3c0');x.globalAlpha=1;el('#fff6cf',cx+70,sy,38);for(let i=0;i<5;i++){const X=((hsh(i,1)*500+clock*(3+i))%(w+160))-80,Y=h*.07+hsh(i,2)*h*.22;for(const[a,b,r]of[[-22,4,13],[0,0,19],[22,4,14]])el('#ffffffdd',X+a,Y+b,r,r*.7)}for(let i=0;i<4;i++){const X=((clock*22+i*130)%(w+80))-40,Y=h*.13+i*17+Math.sin(clock*2+i)*6,f=Math.sin(clock*9+i)*5;L(INK,2.4,X-8,Y-f,X,Y,X+8,Y-f)}
 const room=(H-VB-50-(tale===5?H<700?225:270:190))*DPR/k,zc=Math.min(tale>3?(w-16)/352:2,clamp((room-(VT+40)*DPR/k)/300,.5,1.25)),fy=Math.max((VT+44)*DPR/k+70*zc,room-222*zc);/* hills, then the terrace */el('#8fc08a',cx-120,fy+30,230,90);el('#a8d08f',cx+150,fy+40,240,90);el('#6fae7a',cx,fy+70,320,84);I('#f0dcb8',()=>{x.moveTo(-10,fy);x.lineTo(w+10,fy);x.lineTo(w+10,h);x.lineTo(-10,h)});for(let i=0;i<14;i++)for(let j=0;j<16;j++)if((i+j)%2)P('#e4c896',cx+(i-7)*46*(1+j*.05),fy+j*28,cx+(i-6)*46*(1+j*.05),fy+j*28,cx+(i-6)*46*(1.05+j*.05),fy+j*28+28,cx+(i-7)*46*(1.05+j*.05),fy+j*28+28);for(let i=0;i<w/22+1;i++)Ir('#fff',i*22-4,fy-24,7,26,2,1.8);Ir('#fff',-8,fy-31,w+16,8,3,2);
 /* the lift comes up through the floor */x.translate(cx,fy);x.scale(zc,zc);x.translate(-cx,-fy);Ir('#7a2338',cx-150,fy-66,76,84,4,2.6);R('#ffdf9a',cx-142,fy-56,60,72);tx('OPEN',cx-112,fy-74,14,'#fff',INK);const who=(d,X,Y,z,m,ph=0,s2)=>{x.save();x.translate(X,Y);el('#0003',0,0,18,5);x.scale(z,z);GA[d](0,LOW()?0:Math.sin(clock*2+ph)*.25,m,s2);x.restore()},pr=(X,Y,z,w_=S.who)=>{x.save();x.translate(X,Y);x.scale(z,z);porterArt(0,Math.sin(clock*3)*.1,{who:w_,hat:w_===S.who?S.hat:-1,m:2});x.restore()};
 const tab=(X,Y)=>{x.save();x.translate(X,Y);x.scale(1.15,1.15);DRAW.table({w:2,th:0,v:0});x.restore()};if(tale===2)pr(cx-112,fy+18,1.6);if(tale===3){who('nethers',cx+20,fy+120,1.35,2,0,'eye');pr(cx-70,fy+126,1.5)}
 if(tale>=4){const L1=['nodd','harka','blink','waltz','pym','shiver'],L2=['tag','snoot','gravy','peek','maestro'];L1.forEach((q,i)=>who(q,cx-158+i*63+(i%2)*4,fy+52+i%2*10,.92,2-(i%3===0),i,1));tab(cx-92,fy+94);tab(cx+92,fy+94);L2.forEach((q,i)=>who(q,cx-150+i*75,fy+164+i%2*12,q==='gravy'?.78:1,q==='peek'?2:q==='maestro'?4:i%2?0:2,i+3,1));if(tale===5){pr(cx-34,fy+214,1.25);pr(cx+36,fy+214,1.25,'nobody')}else pr(cx,fy+214,1.3)}}

/* ===== THE LOOP ===== */
let last=0,raf=0,slowN=0,frames=0;
function tick(dt){clock+=dt;for(let i=laters.length-1;i>=0;i--){const l=laters[i];if(panel==='pause')break;l.t-=dt;if(l.t<=0){laters.splice(i,1);if(l.s===s)l.f()}}
 if(kick>0)kick=Math.max(0,kick-dt*5);if(shake>0)shake=Math.max(0,shake-dt*1.7);if(wardT>0)wardT-=dt;if(fadeLit>0)fadeLit=Math.max(0,fadeLit-dt*1.4);if(tipT>0&&!panel){tipT-=dt;if(tipT<=0)goalUI(1)}
 if(s&&(mode==='play'||mode==='leave')){const g0=gate;gate+=clamp(gateTo-gate,-dt*3,dt*3);if(fade>0&&mode==='play')fade=Math.max(0,fade-dt*2.4);if(mode==='leave'){afterT-=dt;if(afterT<.45)fade=Math.min(1,fade+dt*2.6);if(afterT<=0&&after){const f=after;after=null;f()}}
  if(mode==='play'&&!panel&&!intro&&gate>.6){if(hold>0)hold-=dt;else{acc=Math.min(acc+dt,.1);while(acc>=1/60&&mode==='play'){acc-=1/60;const i=want();inp.hit=false;inp.use=-1;const x0=s.p.x,y0=s.p.y;step(s,i,1/60);s.p.ph_=(s.p.ph_||0)+hyp(s.p.x-x0,s.p.y-y0);events()}}}dialT=s.at_?dialT+dt:0;hud.t+=dt;idle+=dt;hudUI();stokeUI();greet(dt);if(Math.floor(clock*5)!==Math.floor((clock-dt)*5)){goalUI();itemsUI()}
  const bt=$('belltime');if(s.bell>=0&&mode==='play'&&!panel){const n=Math.ceil(s.bell);bt.hidden=false;if(bt.textContent!==String(n)){bt.textContent=n;bt.className=n<=5?'low':'';if(n<=5)A.fx('hm')}}else bt.hidden=true}
 A.tick({wing:s&&mode!=='desk'?themeOf(s.f):4,chase:mode==='play'&&s&&!panel&&s.g.some(g=>!g.gone&&g.st==='chase'),bell:mode==='play'&&s&&s.bell>=0&&!panel,quiet:mode==='desk'||mode==='panel',hush:mode==='play'&&s&&s.boss&&s.boss.k==='maestro'&&!s.boss.loud})}
function render(dt){if(mode==='tuck'&&tuck)drawTuck(dt);else if(mode==='end')drawEnd(dt);else if(mode==='desk'||!s)drawDesk(dt);else if(mode==='play'||mode==='leave')draw(dt);else{/* behind panels: the dark of the shaft, floors going by */x.setTransform(DPR,0,0,DPR,0,0);R('#1b1029',0,0,W,H);for(let i=0;i<8;i++){const y=((i*150-clock*24)%1200+1200)%1200-150;x.globalAlpha=.25;R(PAL[themeOf(S.run?S.run.f:0)].wall,W/2-190,y,380,130);x.globalAlpha=1}}}
function frame(now){raf=requestAnimationFrame(frame);const d=Math.min(.1,(now-last)/1000||0);last=now;tick(d);render(d);/* too slow for a while: draw a little coarser */if(d>.026&&d<.1&&mode==='play'&&!Page.resting)slowN++;else slowN=Math.max(0,slowN-.5);if(slowN>90&&quality>.6){quality=quality>.8?.75:.6;slowN=0;size()}}
/* for the app around the game: pause() puts it away until resume(). A hidden page rests in the same way, but wakes by itself. */
let away=false;
function rest(){asleep=true;letGo();cancelAnimationFrame(raf);raf=0;A.sleep();save()}
function wake(){asleep=false;if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}if(A.ctx&&A.ctx.state==='suspended')A.ctx.resume().catch(()=>{})}
let left=0;function pause(){away=true;left=performance.now();rest()}
/* back in the middle of a floor: a moment in which nobody can see or catch the porter */
function resume(){if(away&&mode==='play'&&s&&!s.over&&performance.now()-left>1200)s.calm=Math.max(s.calm,1.6);away=false;if(!document.hidden)wake()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!panel&&!intro&&moved>1&&!away)pausePanel();rest()}else if(!away)wake()});addEventListener('pagehide',()=>save());
/* ===== START ===== */
load();sndIcon();size();
function begin(){const r=S.run;if(S.fin)return ending();if(r&&r.candles<=0)return goHome(1);if(r){if(r.ph==='card')return cardPanel();if(r.ph==='lift')return liftPanel();if(r.ph==='stop')return stopPanel();startFloor();return}if(!S.runs){newRun(S,0,20261);save();startFloor();return}frontDesk()}
begin();resume();

/* own.js */
// Sleepwalk Hotel: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>S.mute,
 still:()=>true, // the game is played with taps only, so a flick anywhere changes games at any moment
 rest:()=>mode==='desk'||panel?48:0,
 tell:()=>`${S.run?`On landing ${S.run.f+1} of 25.`:'At the front desk.'} ${S.runs} nights so far, ${S.open} wings warm.`
});

})();
