/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{'use strict';
/* SIM: the rules. No page in here: runs alone in Node, in fixed steps, with its own seeded chance. */
/* Five things a village can turn into. 0 bath, 1 band, 2 boots, 3 soup, 4 boats */
const THEME=['baths','music','boots','soup','boats'];
/* id: [name, theme, what people say the first time, big] */
const THINGS={
tub:['A bathtub',0,'A bathtub. Still warm, somehow.',1],duck:['A rubber duck',0,'A rubber duck. It has seen things.'],towel:['A towel',0,'A towel. Frozen flat. Very absorbent of nothing.'],soap:['Some soap',0,'Soap. It got away from everybody twice.'],slipper:['Slippers',0,'Two slippers. They match! There was a small party.'],bottle:['A hot-water bottle',0,'A hot-water bottle. It is a cold-water bottle now.'],sponge:['A sponge',0,'A sponge. Nobody asks where it has been.'],kettle:['A kettle',0,'A kettle. It started whistling straight away.'],pillow:['A pillow',0,'A pillow. The mayor is testing it. Do not wake him.'],robe:['A bathrobe',0,'A bathrobe, size enormous.'],snorkel:['A snorkel',0,'A snorkel. Somebody had high hopes.'],seal:['A seal',0,'A seal. It says it was here first.',1],
piano:['A piano',1,'A piano! Only one key sticks. It is the good one.',1],tuba:['A tuba',1,'A tuba. Something was asleep in it. It still is.'],drum:['A drum',1,'A drum. The children were told not to. They did.'],bell:['A bell',1,'A bell. Now it can be lunch time officially.'],squeeze:['An accordion',1,'An accordion. It sighed when they picked it up.'],violin:['A violin',1,'A violin. It only knows sad ones.'],gramo:['A record player',1,'A record player. It knows one song, and so do we now.'],metro:['A metronome',1,'A metronome. Everybody is walking in time.'],tri:['A triangle',1,'A triangle. The hardest instrument, says the triangle player.'],musbox:['A music box',1,'A music box. It plays when nobody is looking.'],horn:['A very long horn',1,'A very long horn. You have to go outside to play it.'],goose:['A goose',1,'A goose. It has opinions.',1],
boot:['A left boot',2,'A boot. A left one.'],boot2:['Another left boot',2,'Another left boot. This is getting interesting.'],wellie:['A rain boot',2,'A rain boot. Also left.'],skate:['An ice skate',2,'An ice skate. So close to being useful.'],vase:['A vase',2,'A vase. Very old, or very badly made.'],portrait:['A painting',2,'A painting of somebody who looks at you. And at you.'],bust:['A stone head',2,'A stone head. It looks a bit like the mayor. He moved it into the hall.'],bone:['A big bone',2,'A big bone. The cat would like to speak to whoever it was.'],helmet:['A helmet',2,'A helmet. Good for soup, too.'],brolly:['An umbrella',2,'An umbrella. Three people are standing under it already.'],booth:['A phone booth',2,'A phone booth. It rang. Nobody dared.',1],clock:['A clock',2,'A clock. It is right twice a day, like all of us.'],
pot:['A soup pot',3,'A soup pot. There is still some in it. It is fine.'],ladle:['A ladle',3,'A ladle. At last. They had been using a shoe.'],cheese:['A cheese',3,'A cheese. Aged eleven thousand years.'],turnip:['A turnip',3,'A turnip. Nobody is pleased, except the turnip.'],spoon:['A giant spoon',3,'A giant spoon. Whose? Keep your voice down.'],cup:['A teacup',3,'A teacup. Somebody had just poured it.'],mill:['A pepper mill',3,'A pepper mill. The whole village sneezed at once.'],pie:['A pie',3,'A pie. They let it cool for an age. An ice age.'],tin:['A tin of something',3,'A tin of something. The label fell off. Tonight is exciting.'],toque:['A cook\u2019s hat',3,'A cook\u2019s hat. Whoever wears it has to cook. It is being passed around fast.'],bread:['A long bread',3,'A long bread. Two people carry it. One of them is eating it.'],mammoth:['A mammoth',3,'A mammoth. It would like breakfast.',1],
oar:['An oar',4,'An oar. Round in circles it is, then.'],anchor:['An anchor',4,'An anchor. That would explain the speed.'],ring:['A life ring',4,'A life ring. Mrs. Tack is wearing it to be safe.'],rowboat:['A rowboat',4,'A rowboat. On a mountain. Somebody was very early.',1],sail:['A sail',4,'A sail. They put it up. We are not one bit faster.'],lantern:['A lantern',4,'A lantern. It was still on.'],scope:['A telescope',4,'A telescope. Bo can see the sea! It was a puddle.'],net:['A net',4,'A net. It has caught two villagers so far.'],letter:['A letter in a bottle',4,'A letter in a bottle. It says: \u201cRunning late.\u201d'],flag:['A flag',4,'A flag. Nobody knows which country. We are it now.'],compass:['A compass',4,'A compass. It points at the soup.'],penguin:['A penguin',4,'A penguin. Wrong end of the world. Does not want to talk about it.',1]};
const TID=Object.keys(THINGS),PETS=['seal','goose','mammoth','penguin'];
/* six houses for each theme, in this order. id: [name, theme, what people say] */
const HOUSES={
foot:['The Foot Bath',0,'The Foot Bath is open. One foot at a time, please.'],steam:['The Steam House',0,'The Steam House is open. Nobody can find the door, or each other.'],towels:['The Towel Tower',0,'The Towel Tower is up. It is mostly towels.'],quiet:['The Quiet Room',0,'The Quiet Room is open. Shh.'],mud:['The Mud Room',0,'The Mud Room. Not that kind. Oh. Yes, that kind.'],big:['The Big Tub',0,'The Big Tub. The whole village fits, if nobody breathes.'],
bells:['The Bell House',1,'The Bell House. It is always five to something.'],practice:['The Practice Room',1,'The Practice Room. The walls are thick. Not thick enough.'],drums:['The Drum School',1,'The Drum School is open. The neighbors have moved twice.'],record:['The Record Inn',1,'The Record Inn. They play both records.'],hall:['The Piano Hall',1,'The Piano Hall. You go in over the keys.'],opera:['The Small Opera',1,'The Small Opera. Nine seats. Ten singers.'],
left:['The Left Boot Room',2,'The Left Boot Room. For left boots.'],lost:['Lost and Found',2,'Lost and Found. Mostly lost.'],faces:['The Hall of Faces',2,'The Hall of Faces. They all look at you when you chew.'],rain:['The Umbrella Gallery',2,'The Umbrella Gallery. It leaks.'],museum:['The Museum of Boots',2,'The Museum of Boots. Please take off your shoes.'],right:['The Right Boot',2,'The Right Boot. It is empty. It is for hope.'],
window:['The Soup Window',3,'The Soup Window is open. Bring your own hat.'],bakery:['The Bakery',3,'The Bakery. You can smell it from the next valley, and they come.'],cellar:['The Upstairs Cellar',3,'The Upstairs Cellar. It was easier than digging.'],tea:['The Tea Room',3,'The Tea Room. The cups slide about a little.'],pies:['The Pie Shop',3,'The Pie Shop. Ask what is in it. Go on.'],table:['The Long Table',3,'The Long Table. It starts indoors.'],
nets:['The Net Loft',4,'The Net Loft. Nobody has come out yet.'],light:['The Lighthouse',4,'The Lighthouse. So that the mountains can find us.'],boats:['The Boat House',4,'The Boat House. Twelve boats. No water. Yet.'],knots:['The School of Knots',4,'The School of Knots. The door is a knot.'],flags:['The Flag Shop',4,'The Flag Shop. Every flag means \u201chello\u201d.'],ferry:['The Ferry Office',4,'The Ferry Office. Closed until there is water.']};
const HID=Object.keys(HOUSES);
/* id: [name, theme, line, where from] */
const FOLK={
plim:['Mayor Plim',2,'Built the village on a glacier. By mistake. Says so himself.','start'],tack:['Mrs. Tack',4,'Keeps the list. It is a long list.','start'],bo:['Bo',1,'Has asked if we are there yet. We are not.','start'],
ottla:['Ottla',1,'Plays the tuba. Only at night.','house'],grue:['Mr. Gruel',3,'Makes one soup. It is a very good soup.','house'],fenna:['Fenna',4,'Builds boats. Has never seen water.','house'],dov:['Dov',2,'Collects left boots. Has his reasons.','house'],misk:['Auntie Misk',0,'Says a hot bath will fix it. Whatever it is.','house'],pell:['Pell',1,'Whistles. Cannot be stopped.','house'],humm:['Humm',0,'Sleeps standing up, like a horse.','house'],crumb:['Old Crumb',3,'Bakes bread the size of a dog.','house'],lind:['Lind',4,'Ties knots. Some of them on purpose.','house'],vesper:['Vesper',2,'Paints everybody. Always from behind.','house'],zuza:['Zuza',1,'Waves a stick at people until it is music.','house'],
frobb:['Captain Frobb',4,'Left for the Pole in 1911. Asks if this is it.','ice'],nod:['Sir Nod',2,'A knight. Was only resting his eyes.','ice'],quill:['Quill',2,'Has a letter for somebody\u2019s great-grandmother.','ice'],hanno:['Hanno',0,'Skied down the hill in 1962. Still going.','ice'],hester:['Hester',3,'Packed lunch for two. The other one was late.','ice'],
stamp:['Officer Stamp',2,'Came to check the papers. Stayed for the soup.','way'],bertil:['Uncle Bertil',1,'Came for the wedding cake. Left with the band.','way'],marl:['Marl',3,'We were going through her garden, so she brought it along.','way'],whist:['Conductor Whist',1,'His train was late. This is later, and he likes it.','way'],atla:['Atla',0,'Can lift a horse. The horse doesn\u2019t mind.','way'],reed:['Miss Reed',4,'Was watching a bird. Now she watches us.','way']};
const FID=Object.keys(FOLK);
/* the nine places. [name, theme that turns up more, line, four things beside the way: [id, line, who comes along]] */
const PLACES=[
['The high valley',2,'The high valley. This is where it all went wrong.',[['sign','The sign says the village is over there. It was.'],['goats','Goats. They have been watching us for a week.'],['hut','The man in the hut waves. He has time. So have we.'],['lift','Somebody in the ski lift asks how long it takes. About a year, we say.']]],
['The pine forest',3,'The pine forest. The trees step aside, in the end.',[['owls','Owls. They turned their heads to watch. All the way round.'],['bear','A bear is having a picnic. Nobody says anything.'],['treehouse','A child in a tree house wants to know if we are a ship.'],['logger','The woodcutter says it is going very well.']]],
['The border',2,'The border. We are crossing it at a hand\u2019s width an hour.',[['barrier','Anything to declare? \u201cA glacier.\u201d','stamp'],['queue','The sheep were first. Everybody agrees the sheep were first.'],['cases','They are looking through the suitcases. One of them is looking back.'],['booth2','The man in the passport booth has fallen asleep on the stamp.']]],
['Other people\u2019s gardens',3,'Other people\u2019s gardens. Sorry. Sorry. Sorry about the roses.',[['wall','It is a very nice garden wall. It was.','marl'],['washing','Somebody took in their washing just in time. Not the long underwear.'],['scarecrow','The scarecrow has made friends. That was not the plan.'],['glass','The greenhouse man asks us to be quick. We laughed for a long time.']]],
['A wedding',1,'A wedding. We were not invited. We are bringing ice.',[['couple','They said yes! Then they both looked up at us.'],['cake','There is a seat free beside the cake.','bertil'],['tent','The dancing tent. Three of ours are in there. Look at Mrs. Tack go.'],['speech','The best man is still speaking. He began before we came into view.']]],
['The railway',1,'The railway. The 9:15 has to wait for us. So does the 10:15.',[['train','The train is waiting for us to pass. They have started a card game.','whist'],['station','The station clock says we are late. Well.'],['signals','The signalman has a lever for everything. Not for this.'],['bridge','People on the bridge wave. They will wave again tomorrow.']]],
['The night fair',0,'The night fair. We are the slowest ride here.',[['wheel','The big wheel stops at the top, so that they can look at us.'],['horses','The merry-go-round has overtaken us eleven times.'],['hammer','She hit the bell so hard that it landed on our roof.','atla'],['balloons','The balloon man has sold one to the mayor. Hold on to him.']]],
['The marsh',4,'The marsh. Something said hello. It was a frog.',[['heron','The heron and the fisherman have not moved all day. It is a contest.'],['stilts','The house on legs lifted its feet for us. So polite.'],['reeds','A boat stuck in the reeds. He says he is nearly free. Since May.'],['birders','Bird watchers. We are on their list now.','reed']]],
['The coast',4,'The coast! You can smell salt. Mrs. Tack has packed a bag.',[['huts','Beach huts. Somebody is changing. Look at the clouds, everybody.'],['tower','The lighthouse man has never had to shine it this way before.'],['chairs','They had the front row. Now we are the view.'],['cart','The ice cream man looks at us. We look at the ice cream man.']]]];
/* which way: start, three forks, the marsh, the coast */
const FORKS=[[1,2],[3,4],[5,6]],LEGS=6,LEG=3200,TOTAL=LEGS*LEG,BASE=4;
const FORKSAY={1:'Through the pine forest',2:'Across the border',3:'Over people\u2019s gardens',4:'Past a wedding',5:'Along the railway',6:'To the night fair'};
/* what to do with a big thing. [line, [words, theme], [words, theme]] */
const USES={tub:['A bathtub. What is it for?',['For a bath',0],['It is a boat',4]],piano:['A piano. What is it for?',['Play it',1],['Serve soup on it',3]],booth:['A phone booth. What is it for?',['Show it to people',2],['Put a shower in',0]],rowboat:['A rowboat. What is it for?',['Keep it for the sea',4],['Fill it with soup',3]]};
const PETASK={mammoth:['The mammoth has had breakfast. Now what?','It stays','It pulls. We go a little faster.'],goose:['The goose is standing in the doorway.','It stays','It will tell everybody what to do.'],seal:['The seal has found the warm spot.','It stays','Then it needs its own towel.'],penguin:['The penguin has unpacked.','It stays','It says it is only for tonight.']};
/* the rest of the big questions. Shown on the village for as long as it lasts */
const TOWNASK=[['What goes on our flag?','flagpic',[['A boot','boot'],['A fish','fish'],['The goose\u2019s face','goose']]],['What does the mayor put on the roofs?','roofs',[['Stripes','stripe'],['Dots','dot'],['Nothing. It is a roof.','plain']]],['What do we do on Sundays?','sunday',[['Sing','sing'],['Sleep','sleep'],['Slide','slide']]]];
const NAMES=['Upper Slightly','Nether Later','Little Soon','Great Eventually','Much Dawdling','Lower Presently'];
const KIND1=['a spa','an orchestra','a museum of boots','one long dinner','a harbor with no water'];
const KIND2={'01':'a spa with an orchestra in the tub','02':'a spa for boots','03':'a bath you can eat','04':'a fleet of bathtubs','12':'a band that plays only on boots','13':'a dinner with an orchestra','14':'a music boat','23':'a boot museum with very good soup','24':'a navy of left boots','34':'a soup harbor'};
const DECOR=['lamps','bunting','snowmen','arch','fountain','stars'];
const DECORSAY={lamps:'Lamps, all along the street. Both ends of it.',bunting:'Somebody has hung up flags from roof to roof. Nobody knows what for. Good.',snowmen:'The snow people have moved in. They keep to themselves.',arch:'A welcome arch. It says \u201cMind the step\u201d.',fountain:'A fountain. It froze. It is a statue of a fountain.',stars:'Stars on strings. The real ones have been told.'};
/* where houses stand: x, 1 when in the back row. In the order they are used; the same place again means on top */
const PLOTS=[[722,1],[906,0],[630,0],[808,1],[976,1],[560,1],[1034,0],[500,0],[436,1],[1100,1],[1160,0],[374,0]];
const ORDER=[0,3,1,2,4,5,6,7,0,3,8,9,1,2,10,11,4,5,6,7,0,8,9,3,4,5];
const LEN=1400,YARD=765,ICE=[46,252],FULL=3,REACH=330,NITEMS=36;
const EVERY=7.5,SELF=15,DT=.1,MAXH=26;
const rnd=S=>{let a=S.r=(S.r+0x6D2B79F5)|0;a=Math.imul(a^a>>>15,1|a);a=a+Math.imul(a^a>>>7,61|a)^a;return((a^a>>>14)>>>0)/4294967296};
const pick=(S,a)=>a[rnd(S)*a.length|0];
const need=n=>Math.round(4+1.3*Math.min(n,20));
const radius=k=>THINGS[k]?(THINGS[k][3]?34:22):27;/* people asleep in the ice: 27 */
const themeOf=k=>THINGS[k]?THINGS[k][1]:FOLK[k][1];
const fresh=(seed=1,past)=>{const S={v:1,r:seed|0,n:past?past.n+1:0,T:0,pos:0,push:0,route:[0],fork:0,items:[],creaks:[],cool:1,last:0,roll:[],pile:[],built:[],folk:['plim','tack','bo'],away:[],pets:[],seen:{},spawned:0,sinceNew:0,asks:[],decor:[],town:{},ev:[],scene:0,happen:20,said:{},like:[0,0,0,0,0],iceq:0,petq:0,houseq:0,phase:'go',pt:0,best:0,freed:0,hand:0,album:past?past.album:{things:{},houses:{},folk:{},places:{}},gone:past?past.gone:[],kept:null,big:9,reading:0};
 for(const f of S.folk)S.album.folk[f]=1;S.album.places[0]=1;
 for(let i=0;i<NITEMS;i++)spawn(S,1);return S};
const emit=(S,k,o)=>{S.ev.push({k,...o});if(S.ev.length>60)S.ev.shift()};
const say=(S,t)=>emit(S,'say',{t});
const progress=S=>Math.min(1,S.pos/TOTAL);
const place=S=>S.route[Math.min(S.route.length-1,Math.floor(S.pos/LEG))];
/* ---- what comes up from the deep ---- */
const kindOf=S=>{const P=progress(S),seen=Object.keys(S.seen).length,inIce=new Set(S.items.map(i=>i.k));
 const ppl=FID.filter(f=>FOLK[f][3]==='ice'&&!S.folk.includes(f)&&!inIce.has(f)&&!S.roll.some(r=>r.k===f));
 if(ppl.length&&S.iceq<5&&P>[.06,.22,.42,.6,.78][S.iceq]){S.iceq++;return pick(S,ppl)}
 const pets=['mammoth','penguin','goose','seal'].filter(k=>!S.seen[k]&&!inIce.has(k)&&!S.roll.some(r=>r.k===k));if(pets.length&&S.petq<4&&P>[.03,.27,.47,.68][S.petq]){S.petq++;return pets[0]}
 const ok=k=>!inIce.has(k)&&!PETS.includes(k)&&!S.roll.some(r=>r.k===k&&THINGS[k][3]);
 const un=TID.filter(k=>!S.seen[k]&&ok(k)),quota=9+56*P,hid=S.items.filter(i=>THINGS[i.k]&&!S.seen[i.k]).length;
 let pool;if(un.length&&seen+hid<quota+5&&(S.sinceNew>=2||rnd(S)<.5)){pool=un;S.sinceNew=0;if(S.spawned<14)pool=un.filter(k=>!THINGS[k][3])}else{S.sinceNew++;pool=TID.filter(k=>S.seen[k]&&ok(k));if(pool.length<6)pool=un.length?un.filter(k=>!THINGS[k][3]||S.spawned>20):TID.filter(ok)}
 const W=themeWeights(S);let s=0;for(const k of pool)s+=W[themeOf(k)]*(THINGS[k][3]&&S.seen[k]?.35:1);let a=rnd(S)*s;for(const k of pool){a-=W[themeOf(k)]*(THINGS[k][3]&&S.seen[k]?.35:1);if(a<0)return k}return pool[0]||'boot'};
const themeWeights=S=>{const W=[1,1,1,1,1];for(const f of S.folk)W[FOLK[f][1]]+=.3;for(const p of S.pets)W[themeOf(p)]+=.4;W[PLACES[place(S)][1]]+=1;return W};
const spawn=(S,now)=>{const k=kindOf(S),r=radius(k);let bx=0,by=0,bd=-1;for(let n=0;n<26;n++){const x=44+rnd(S)*(LEN-88),y=ICE[0]+rnd(S)*(ICE[1]-ICE[0]);let d=1e9;for(const i of S.items)d=Math.min(d,Math.hypot(i.x-x,(i.y-y))-i.r-r);for(const c of S.creaks)d=Math.min(d,Math.hypot(c.x-x,c.y-y)-r-16);if(d>bd){bd=d;bx=x;by=y}if(d>20)break}
 S.spawned++;S.items.push({k,x:Math.round(bx),y:Math.round(Math.max(by,r+22)),r,a:now?9:0,q:Math.round((rnd(S)-.5)*60)/100,id:S.spawned})};
/* ---- cracks ---- */
const along=(S,c,ang,len=REACH)=>{const dx=Math.cos(ang),dy=Math.sin(ang),out=[];for(const i of S.items){if(i.a<1)continue;const x=i.x-c.x,y=i.y-c.y,t=x*dx+y*dy;if(t<0||t>len)continue;if(Math.abs(x*dy-y*dx)<i.r*.82+5)out.push([t,i])}return out.sort((a,b)=>a[0]-b[0]).map(o=>o[1])};
const bestLine=(S,c)=>{let b=[];for(const i of S.items){const h=along(S,c,Math.atan2(i.y-c.y,i.x-c.x));if(h.length>b.length)b=h}return b};
const nearItem=(S,c)=>{let b=null,d=1e9;for(const i of S.items){if(i.a<1)continue;const e=Math.hypot(i.x-c.x,i.y-c.y);if(e<d&&e<REACH){d=e;b=i}}return b};
/* where you look is where it creaks: look = [left, right] of the picture, in ice */
const creak=(S,look)=>{const lo=Math.max(30,(look?look[0]:0)+36),hi=Math.min(LEN-30,(look?look[1]:LEN)-36),want=rnd(S)<.8?3:2;let best=null,bs=-1;
 for(let n=0;n<70;n++){const x=lo+rnd(S)*Math.max(1,hi-lo),y=40+rnd(S)*215,c={x,y};let d=1e9;for(const i of S.items)d=Math.min(d,Math.hypot(i.x-x,i.y-y)-i.r);for(const o of S.creaks)d=Math.min(d,(Math.hypot(o.x-x,o.y-y)-70)/2);if(d<17)continue;const b=bestLine(S,c),in_=b.filter(i=>!look||i.x>look[0]&&i.x<look[1]).length,s=Math.min(in_,want)+rnd(S)*.5;if(s>bs){bs=s;best=c}if(in_>=want)break}
 if(!best)return false;const i=nearItem(S,best);S.creaks.push({x:Math.round(best.x),y:Math.round(best.y),a:0,h:i?Math.atan2(i.y-best.y,i.x-best.x):.5});return true};
/* a press at x,y: from which creak, which way, and what it frees. It always finds something */
const aim=(S,x,y)=>{let c=null,d=1e9;for(const o of S.creaks){const e=Math.hypot(o.x-x,o.y-y);if(e<d){d=e;c=o}}if(!c||d>REACH+70)return null;
 const near=nearItem(S,c);let ang=d<24?(near?Math.atan2(near.y-c.y,near.x-c.x):c.h):Math.atan2(y-c.y,x-c.x),hit=along(S,c,ang);
 for(const e of [.03,-.03,.06,-.06]){const h=along(S,c,ang+e);if(h.length>hit.length){hit=h;ang+=e;break}}
 if(!hit.length){let b=9,t=null;for(const i of S.items){if(i.a<1||Math.hypot(i.x-c.x,i.y-c.y)>REACH)continue;let q=Math.abs(Math.atan2(i.y-c.y,i.x-c.x)-ang)%(Math.PI*2);if(q>Math.PI)q=2*Math.PI-q;if(q<b){b=q;t=i}}if(t){ang=Math.atan2(t.y-c.y,t.x-c.x);hit=along(S,c,ang)}else{/* all near it are still coming up: then the nearest of those */let e=1e9;for(const i of S.items){const q=Math.hypot(i.x-c.x,i.y-c.y);if(q<e){e=q;t=i}}if(t){ang=Math.atan2(t.y-c.y,t.x-c.x);hit=[t]}}}
 return{c,ang,hit}};
const PUSH=[0,13,32,58,90,120];
const crack=(S,a,hand)=>{const{c,ang,hit}=a,i=S.creaks.indexOf(c);if(i<0)return 0;S.creaks.splice(i,1);S.last=S.T;
 const end=hit.length?Math.min(REACH,Math.hypot(hit[hit.length-1].x-c.x,hit[hit.length-1].y-c.y)+46):90;emit(S,'crack',{x:c.x,y:c.y,ang,len:end,n:hit.length,hand:!!hand});
 hit.forEach((it,n)=>{S.items.splice(S.items.indexOf(it),1);const w=Math.hypot(it.x-c.x,it.y-c.y)/620;S.roll.push({k:it.k,x:it.x,y:it.y,q:it.q,t:-w,d:2.1+Math.abs(it.x-YARD)/210+n*.22,id:it.id});emit(S,'free',{it,n,of:hit.length,w})});
 S.freed+=hit.length;if(hand){S.hand++;S.push+=PUSH[Math.min(5,hit.length)];S.best=Math.max(S.best,hit.length);if(hit.length>=3)S.big-=3}else S.push+=5;S.big-=hit.length;
 S.cool=Math.min(S.cool,EVERY);return hit.length};
const tap=(S,x,y)=>{if(S.phase==='edge'){calve(S);return 1}const a=S.phase==='go'&&aim(S,x,y);if(a)return crack(S,a,1);
 /* too far from every loose button: one comes loose over there instead */if(S.phase!=='go'||!S.creaks.length)return 0;const o=S.creaks.reduce((a,b)=>b.a>a.a?b:a),n=S.creaks.indexOf(o);S.creaks.splice(n,1);if(creak(S,[x-130,x+130]))return -1;S.creaks.push(o);return 0};
/* ---- the yard, and what is made there ---- */
const count=S=>{const c=[0,0,0,0,0];for(const p of S.pile)c[p[1]]+=p[2];return c};
const filled=S=>S.pile.reduce((a,p)=>a+p[2],0);
const nextHouse=(S,t)=>HID.find(h=>HOUSES[h][1]===t&&!S.built.some(b=>b.h===h));
/* what the yard would turn into now: the most of one kind, and of two alike the newest */
const plan=S=>{const c=count(S);let b=-1,bn=-1;for(let t=0;t<5;t++){if(!nextHouse(S,t))continue;const last=S.pile.reduce((a,p,i)=>p[1]===t?i:a,-1),n=c[t]+last/1e4;if(n>bn){bn=n;b=t}}return b<0?null:nextHouse(S,b)};
const builtMax=S=>S.built.length>=MAXH;
const kind=S=>{const c=[0,0,0,0,0];for(const b of S.built)c[HOUSES[b.h][1]]++;const o=[0,1,2,3,4].sort((a,b)=>c[b]-c[a]);if(c[o[0]]<3)return null;if(c[o[1]]>=3&&c[o[0]]-c[o[1]]<=1){const k=[o[0],o[1]].sort().join('');return{t:o[0],t2:o[1],name:KIND2[k]}}return{t:o[0],t2:-1,name:KIND1[o[0]]}};
const addPile=(S,k,t,w)=>{S.pile.push([k,t,w]);if(filled(S)<need(S.built.length+S.decor.length))return;
 if(builtMax(S)){if(S.decor.length<DECOR.length){const d=DECOR[S.decor.length];S.decor.push(d);S.pile=[];emit(S,'decor',{d});say(S,DECORSAY[d])}else{S.pile=[];emit(S,'party',{});say(S,'So many things that they held a party for them. The cheese made a speech.')}return}
 const h=plan(S)||HID.find(h=>!S.built.some(b=>b.h===h)),was=kind(S),p=ORDER[S.built.length];S.built.push({h,p,l:S.built.filter(b=>b.p===p).length});S.pile=[];S.album.houses[h]=1;emit(S,'build',{h,i:S.built.length-1});say(S,HOUSES[h][2]);
 const is=kind(S);if(is&&(!was||was.name!==is.name)){emit(S,'kind',{name:is.name});say(S,villageName(S)+' is now '+is.name+'.')}
 if(S.built.length%2===0)askHouse(S);if([5,11,17].includes(S.built.length)){const q=TOWNASK[S.built.length===5?0:S.built.length===11?1:2];ask(S,{kind:'town',q:q[0],key:q[1],opts:q[2].map(o=>({w:o[0],v:o[1]}))})}};
const villageName=S=>NAMES[S.n%NAMES.length];
/* ---- questions. Nobody has to answer: after a while the village does ---- */
const ask=(S,q)=>{q.t=0;q.id=++S.houseq;S.asks.push(q);emit(S,'ask',{q})};
const askHouse=S=>{const pool=FID.filter(f=>FOLK[f][3]==='house'&&!S.folk.includes(f)&&!S.asks.some(q=>q.kind==='house'&&q.opts.some(o=>o.v===f)));if(pool.length<1)return;const a=pick(S,pool),rest=pool.filter(f=>f!==a&&FOLK[f][1]!==FOLK[a][1]),b=rest.length?pick(S,rest):null;
 if(!b){join(S,a,'house');return}ask(S,{kind:'house',q:'Who moves in?',opts:[a,b].map(v=>({w:FOLK[v][0],v,line:FOLK[v][2]}))})};
const join=(S,f,from)=>{if(S.folk.includes(f))return;S.folk.push(f);S.album.folk[f]=1;emit(S,'join',{f,from});say(S,FOLK[f][0]+(from==='ice'?' is awake. ':from==='way'?' is coming with us. ':' has moved in. ')+FOLK[f][2])};
const answer=(S,id,n,self)=>{const i=S.asks.findIndex(q=>q.id===id);if(i<0)return;const q=S.asks[i],o=q.opts[n];if(!o)return;S.asks.splice(i,1);
 if(q.kind==='fork'){S.route.push(o.v);S.album.places[o.v]=1;if(S.route.length===4){S.route.push(7,8)}say(S,self?'The mayor threw a coin. '+FORKSAY[o.v]+', then.':FORKSAY[o.v]+'! It will take a moment to turn.')}
 if(q.kind==='house')join(S,o.v,'house');
 if(q.kind==='use'){addPile(S,q.k,o.t,3);say(S,self?'They voted. \u201c'+o.w+'.\u201d':'\u201c'+o.w+'.\u201d Done.')}
 if(q.kind==='pet'){if(o.v){S.pets.push(q.k);emit(S,'pet',{k:q.k});say(S,THINGS[q.k][0].replace(/^A /,'The ')+' stays. '+PETASK[q.k][2])}else{emit(S,'bye',{k:q.k});for(let n=0;n<3;n++)S.roll.push({k:pick(S,TID.filter(k=>themeOf(k)===themeOf(q.k)&&!THINGS[k][3])),x:YARD+40,y:-10,q:0,t:n*-.4,d:1.6,id:++S.spawned,gift:1});say(S,THINGS[q.k][0].replace(/^A /,'The ')+' has gone on ahead. It left us its luggage.')}}
 if(q.kind==='town'){S.town[q.key]=o.v;emit(S,'town',{key:q.key,v:o.v});say(S,q.key==='sunday'?'So that is Sundays: '+o.w.toLowerCase()+'.':'\u201c'+o.w.replace(/\.$/,'')+'\u201d it is.')}};
/* ---- small things that happen for no reason ---- */
const HAPPEN={snail:'A snail is overtaking us. It looks back once.',geese:'Geese. They asked the way. We said: down.',balloon:'A balloon. They waved. It took them one minute to go past our whole week.',snow:'It is snowing. Nobody knows where it all goes. We do.',washing:'Washing day. Everything dries into the shape it was in.',snowball:'Somebody threw a snowball. It was the mayor. He denies it.',choir:'They are singing the village song. It has one word.',catwalk:'The cat is walking across all the roofs. This is an inspection.',parcel:'Somebody ran beside us with a parcel. He had to wait for us to catch up.',kite:'Bo has a kite. Or the kite has Bo.',whale:'A cloud just like a whale. Everybody saw it. Almost everybody.',dance:'They are dancing. The ice is creaking along, a little off the beat.',wave:'Everybody is waving at you. You could wave back.',nap:'Nap time. The whole village. Keep it down.',star:'A shooting star. Mrs. Tack has put it on the list.',mole:'A mole came up, looked at the ice, and went down again.',broom:'They are sweeping the glacier. All of it. They have a plan.',stuck:'Somebody\u2019s tongue is stuck to a lamp post. Again. We will not say whose.'};
const HK=Object.keys(HAPPEN);
const happen=S=>{let pool=HK.filter(h=>!S.said[h]);if(!pool.length){S.said={};pool=HK}const night=[1,6].includes(place(S));pool=pool.filter(h=>h!=='star'||night);const h=pick(S,pool.length?pool:HK);S.said[h]=1;emit(S,'happen',{h});say(S,HAPPEN[h])};
/* ---- the sea ---- */
const calve=S=>{if(S.phase!=='edge')return;S.phase='float';S.pt=0;emit(S,'calve',{});S.creaks=[];S.asks=[]};
const keepable=S=>{const o=[];const b=S.built;if(b.length)o.push({t:'house',v:b[b.length-1].h});if(S.pets.length)o.push({t:'pet',v:pick(S,S.pets)});const f=S.folk.filter(f=>FOLK[f][3]!=='start');if(f.length)o.push({t:'folk',v:pick(S,f)});if(b.length>3&&o.length<4)o.push({t:'house',v:b[b.length/2|0].h});return o};
const onward=(S,keep,seed)=>{const k=kind(S);S.gone.push({name:villageName(S),kind:k?k.name:'a village like no other',houses:S.built.length,folk:S.folk.length});const N=fresh(seed,S);if(S.gone.length>12)S.gone.splice(0,S.gone.length-12);
 if(keep){N.kept=keep;if(keep.t==='house')N.built.push({h:keep.v,p:ORDER[0],l:0});if(keep.t==='folk')N.folk.push(keep.v);if(keep.t==='pet'){N.pets.push(keep.v);N.seen[keep.v]=1}}return N};
/* ---- time ---- */
const step=(S,look)=>{S.T+=DT;S.pt+=DT;
 for(let i=S.items.length;i--;)if(S.items[i].a<9)S.items[i].a=Math.min(9,S.items[i].a+DT*.45);
 for(const c of S.creaks)c.a+=DT;
 for(let i=0;i<S.roll.length;i++){const r=S.roll[i];r.t+=DT;if(r.t>=r.d){S.roll.splice(i--,1);arrive(S,r)}}
 if(S.phase==='float')return;
 if(S.phase==='edge'){if(S.pt>40)calve(S);return}
 /* a hand's width at a time */
 let v=BASE*(S.pets.includes('mammoth')?1.06:1)*DT;if(S.push>0){const p=Math.min(S.push,Math.max(.4,S.push*.09));S.push-=p;v+=p}
 const leg=Math.floor(S.pos/LEG);S.pos+=v;/* somebody is reading the question: the turning waits */if(S.reading&&Math.floor(S.pos/LEG)!==leg&&S.asks.some(q=>q.id===S.reading&&(q.kind==='fork'||leg===LEGS-1)))S.pos=(leg+1)*LEG-.01;
 const into=S.pos-Math.floor(S.pos/LEG)*LEG,now=Math.floor(S.pos/LEG);
 if(now<3&&S.fork===now&&into>LEG*.5){S.fork++;ask(S,{kind:'fork',q:'Which way?',opts:FORKS[now].map(v=>({w:PLACES[v][0],v}))})}
 if(now!==leg){if(now>=LEGS){S.pos=TOTAL;S.push=0;S.phase='edge';S.pt=0;S.creaks=[];S.asks.slice().forEach(q=>answer(S,q.id,0,1));emit(S,'edge',{});say(S,'The sea. Nobody says anything for a while.');return}
  const q=S.asks.find(q=>q.kind==='fork');if(q)answer(S,q.id,rnd(S)*2|0,1);emit(S,'land',{p:place(S)});S.album.places[place(S)]=1;say(S,PLACES[place(S)][2])}
 /* the scene beside the way comes level with the village */
 const sc=sceneAt(S.pos);if(sc>S.scene){S.scene=sc;const p=PLACES[S.route[(sc-1)/4|0]][3][(sc-1)%4];emit(S,'scene',{id:p[0]});say(S,p[1]);if(p[2])join(S,p[2],'way')}
 for(const q of S.asks.slice()){q.t+=DT;if(q.t>150)answer(S,q.id,rnd(S)*q.opts.length|0,1)}
 if(S.items.length<NITEMS&&rnd(S)<DT*.35)spawn(S);
 /* somebody looks somewhere else: a button there comes loose soon */if(look&&S.creaks.length===FULL&&!S.creaks.some(c=>c.x>look[0]+12&&c.x<look[1]-12)){const c=S.creaks.reduce((a,b)=>b.a>a.a?b:a);if(c.a>1){S.creaks.splice(S.creaks.indexOf(c),1);S.cool=.3}}
 if(S.creaks.length<FULL){S.cool-=DT;if(S.cool<=0){S.cool=creak(S,look)?EVERY:1}}
 if(S.creaks.length&&S.T-S.last>SELF){const c=S.creaks.reduce((a,b)=>b.a>a.a?b:a);if(c.a>6){const i=nearItem(S,c);if(i)crack(S,{c,ang:Math.atan2(i.y-c.y,i.x-c.x),hit:[i]});else S.creaks.splice(S.creaks.indexOf(c),1)}}
 if((S.happen-=DT)<=0){S.happen=46+rnd(S)*22;happen(S)}};
/* scenes stand at 1/8, 3/8, 5/8, 7/8 of each leg */
const scenePos=n=>(n+.5)*LEG/4,sceneAt=pos=>Math.min(LEGS*4,Math.floor(pos/(LEG/4)+.5));
const arrive=(S,r)=>{if(FOLK[r.k]){join(S,r.k,'ice');return}const first=!S.seen[r.k];S.seen[r.k]=(S.seen[r.k]||0)+1;S.album.things[r.k]=(S.album.things[r.k]||0)+1;emit(S,'arrive',{k:r.k,first});if(first)say(S,THINGS[r.k][2]);
 if(PETS.includes(r.k)){if(S.phase==='float'){S.pets.push(r.k);emit(S,'pet',{k:r.k});return}ask(S,{kind:'pet',k:r.k,q:PETASK[r.k][0],opts:[{w:PETASK[r.k][1],v:1,line:PETASK[r.k][2]},{w:'It goes on ahead',v:0,line:'It leaves its luggage.'}]});return}
 if(first&&USES[r.k]&&S.phase!=='float'){const u=USES[r.k];ask(S,{kind:'use',k:r.k,q:u[0],opts:[u[1],u[2]].map(o=>({w:o[0],t:o[1]}))});return}
 addPile(S,r.k,themeOf(r.k),THINGS[r.k][3]?3:1)};
/* a save from anywhere: take it only when it makes sense */
const sane=o=>{try{if(!o||o.v!==1||typeof o.pos!=='number'||!(o.pos>=0&&o.pos<=TOTAL)||!['go','edge','float'].includes(o.phase))return null;const S=fresh(o.r|0);S.items=[];for(const k in S)if(k in o&&(o[k]!==null||S[k]===null)&&typeof o[k]===typeof S[k]&&Array.isArray(o[k])===Array.isArray(S[k]))S[k]=o[k];const num=(...a)=>a.every(Number.isFinite);
 S.ev=[];S.reading=0;if(!num(S.r,S.T,S.push,S.cool,S.last,S.pt,S.happen,S.n,S.fork,S.scene,S.iceq,S.petq,S.houseq,S.spawned,S.sinceNew,S.freed,S.hand,S.best))return null;
 const thing=k=>typeof k==='string'&&(Object.hasOwn(THINGS,k)||Object.hasOwn(FOLK,k));
 S.items=S.items.filter(i=>i&&thing(i.k)&&num(i.x,i.y,i.r,i.a,i.q)).slice(0,NITEMS);S.creaks=S.creaks.filter(c=>c&&num(c.x,c.y,c.a,c.h)).slice(0,FULL);S.roll=S.roll.filter(i=>i&&thing(i.k)&&num(i.x,i.y,i.t,i.d));S.pile=S.pile.filter(p=>Array.isArray(p)&&Object.hasOwn(THINGS,p[0])&&p[1]>=0&&p[1]<5&&num(p[2]));
 S.folk=[...new Set(S.folk.filter(f=>Object.hasOwn(FOLK,f)))];S.pets=[...new Set(S.pets.filter(p=>PETS.includes(p)))];S.decor=S.decor.filter(d=>DECOR.includes(d));{const w=S.town&&typeof S.town==='object'?S.town:{};S.town={};for(const[,k,o]of TOWNASK)if(o.some(q=>q[1]===w[k]))S.town[k]=w[k]}
 const had=new Set();S.built=S.built.filter(b=>b&&Object.hasOwn(HOUSES,b.h)&&!had.has(b.h)&&had.add(b.h)).slice(0,MAXH).map((b,i,a)=>({h:b.h,p:ORDER[i],l:ORDER.slice(0,i).filter(p=>p===ORDER[i]).length}));
 const legs=Math.floor(Math.min(S.pos,TOTAL-1)/LEG);{const R=[0];for(let i=1;i<4;i++)if(FORKS[i-1].includes(S.route[i]))R.push(S.route[i]);else if(i<=legs)R.push(FORKS[i-1][0]);else break;if(R.length===4)R.push(7,8);S.route=R}
 S.fork=Math.max(S.fork,Math.min(3,S.route.length-1));S.asks=S.asks.filter(q=>q&&num(q.t,q.id)&&typeof q.q==='string'&&Array.isArray(q.opts)&&q.opts.length>1&&q.opts.every(o=>o&&typeof o.w==='string')&&({fork:q.opts.every(o=>PLACES[o.v])&&S.route.length<4,house:q.opts.every(o=>Object.hasOwn(FOLK,o.v)),use:!!USES[q.k]&&q.opts.every(o=>num(o.t)),pet:PETS.includes(q.k),town:TOWNASK.some(t=>t[1]===q.key&&q.opts.every(o=>t[2].some(u=>u[1]===o.v)))})[q.kind]);
 if(S.fork>S.route.length-1&&S.route.length<4&&!S.asks.some(q=>q.kind==='fork'))S.fork=S.route.length-1;
 const A=S.album,F=fresh(1).album;S.album={};for(const k in F)S.album[k]=A&&typeof A[k]==='object'&&A[k]&&!Array.isArray(A[k])?A[k]:F[k];S.gone=S.gone.filter(g=>g&&typeof g.name==='string'&&typeof g.kind==='string').slice(-12);if(S.phase!=='go')S.pos=TOTAL;return S}catch(_){return null}};
/* END SIM */
/* ---- cloth: everything is cut out, padded, and sewn on ---- */
/* cold cloth for things, one warm family for whatever is alive */
const C={n:'#2c3b69',d:'#4d6da4',b:'#82a8d5',p:'#c9def1',c:'#f3efe4',g:'#7d8ea8',t:'#4b93a0',m:'#a5d3ca',l:'#aaa3d2',v:'#655a9b',k:'#1b2440',w:'#ffffff',i:'#e3f1fb',
 o:'#ef7d3e',a:'#f6ab45',r:'#c1532c',h:'#f8c9a2',e:'#7d4730',y:'#ffd98a',q:'#a86a45',s:'#5a3226'};
const col=c=>C[c]||c;
const box=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const paths=new Map(),P2=s=>{let p=paths.get(s);if(!p)paths.set(s,p=new Path2D(s));return p};
const O=(x,y,r,ry=r)=>`M${x-r} ${y}a${r} ${ry} 0 1 0 ${2*r} 0a${r} ${ry} 0 1 0 ${-2*r} 0Z`;
const R=(x,y,w,h,r=3)=>{r=Math.min(r,w/2,h/2);return`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`};
/* one piece after the other: [color, path] is a padded piece; [color, path, width] a line; [color, path, width, [dashes]] stitches; [fn] draws by itself */
const pieces=(g,list,pad=1)=>{g.lineCap='round';g.lineJoin='round';for(const e of list){if(typeof e[0]==='function'){g.save();e[0](g);g.restore();continue}const p=P2(e[1]);if(e[2]){g.strokeStyle=col(e[0]);g.lineWidth=e[2];g.setLineDash(e[3]||[]);g.stroke(p);g.setLineDash([]);continue}
 g.fillStyle=col(e[0]);g.fill(p);if(!pad)continue;g.save();g.clip(p);g.lineWidth=2.6*pad;g.strokeStyle='rgba(20,28,70,.2)';g.translate(-.9*pad,-1.2*pad);g.stroke(p);g.translate(1.9*pad,2.5*pad);g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=2*pad;g.stroke(p);g.restore()}};
/* a finished patch: pieces on a felt backing with small stitches round its edge. Baked once for each size */
const bake=(list,w,h,k,{felt=2.6,fc='#f7f4ea',tick=1,pad=1,ox=w/2,oy=h/2}={})=>{const m=Math.ceil(felt+3),W=(w+2*m)*k,H=(h+2*m)*k,a=box(W,H),g=a.getContext('2d');g.scale(k,k);g.translate(m+ox,m+oy);pieces(g,list,pad);if(!felt)return{c:a,x:-m-ox,y:-m-oy,w:w+2*m,h:h+2*m};
 const s=box(W,H),q=s.getContext('2d');for(let i=0;i<16;i++)q.drawImage(a,Math.cos(i*Math.PI/8)*felt*k,Math.sin(i*Math.PI/8)*felt*k);q.globalCompositeOperation='source-in';q.fillStyle=fc;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';
 if(tick){/* follow the edge of the backing, a small stitch every few steps */const z=1,lw=Math.ceil(w+2*m),lh=Math.ceil(h+2*m),t=box(lw*z,lh*z),u=t.getContext('2d',{willReadFrequently:true});u.drawImage(s,0,0,t.width,t.height);const d=u.getImageData(0,0,t.width,t.height).data,on=(x,y)=>x>=0&&y>=0&&x<t.width&&y<t.height&&d[(y*t.width+x)*4+3]>110;
  const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];let sx=-1,sy=-1;for(let y=0;y<t.height&&sx<0;y++)for(let x=0;x<t.width;x++)if(on(x,y)){sx=x;sy=y;break}
  if(sx>=0){const tr=[];let x=sx,y=sy,dir=0;for(let n=0;n<2400;n++){let f=0;for(let i=0;i<8;i++){const e=(dir+6+i)%8;if(on(x+D[e][0],y+D[e][1])){dir=e;f=1;break}}if(!f)break;x+=D[dir][0];y+=D[dir][1];tr.push([x,y]);if(x===sx&&y===sy)break}
   q.save();q.scale(k,k);q.strokeStyle='rgba(52,74,128,.62)';q.lineWidth=.8;q.lineCap='round';q.beginPath();for(let i=0;i+3<tr.length;i+=6){const a=tr[i],b=tr[i+3];q.moveTo((a[0]*.86+b[0]*.14+.5),(a[1]*.86+b[1]*.14+.5));q.lineTo((b[0]+.5),(b[1]+.5))}q.globalCompositeOperation='source-atop';q.stroke();q.restore()}}
 q.drawImage(a,0,0);return{c:s,x:-m-ox,y:-m-oy,w:w+2*m,h:h+2*m}};
const put=(g,s,x,y,r=0,sx=1,sy=sx)=>{if(!r&&sx===1&&sy===1){g.drawImage(s.c,x+s.x,y+s.y,s.w,s.h);return}g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(sx,sy);g.drawImage(s.c,s.x,s.y,s.w,s.h);g.restore()};
/* eyes and such, small */
const eyes=(x,y,d=4,r=1.3,c='k')=>[[c,O(x-d/2,y,r)],[c,O(x+d/2,y,r)]];

/* ---- sixty things. Each about 40 wide, its middle at 0,0 ---- */
const DRAW={
tub:[['g','M-22 15q-6 2-5 8h8zM22 15q6 2 5 8h-8z'],['w','M-33-7h66q-1 27-15 27h-36q-14 0-15-27z'],['p',R(-36,-12,72,8,4)],['b','M-22-12q3-9 11-5q6-8 13-1q9-4 11 6z'],['n','M28-12v-10q0-5-6-5',3],['d',O(-9,4,2)],['d',O(0,7,2)],['d',O(9,4,2)]],
duck:[['m','M-18 2q0 15 17 15q19 0 20-17q-6 4-12 0z'],['m',O(-5,-7,10)],['d','M-15-7l-9 2 9 4z'],['t','M2 4q8-3 10 3q-5 6-11 2z'],['k',O(-7,-9,1.7)]],
towel:[['p','M-17-17q17 5 34 0v32q-17 5-34 0z'],['d','M-17-6q17 5 34 0v5q-17 5-34 0z'],['d','M-17 4q17 5 34 0v5q-17 5-34 0z'],['n','M-14 17v4M-7 18v4M0 18v4M7 18v4M14 17v4',1.6]],
soap:[['m',R(-18,-6,36,21,8)],['w',R(-12,-1,24,10,5)],['i',O(-12,-13,5)],['i',O(1,-16,7)],['i',O(13,-11,4)]],
slipper:[['l','M-22 6q0-16 11-15q9 0 9 12q0 10-9 10q-11 0-11-7z'],['v','M-21 3q0-11 10-11q8 0 8 10q-8-4-18 1z'],['l','M1 10q0-17 11-16q10 0 9 13q-1 10-9 10q-11 0-11-7z'],['v','M2 7q0-11 10-11q8 0 8 10q-8-4-18 1z'],['w',O(-12,-6,3)],['w',O(11,-2,3)]],
bottle:[['t','M-14-10q-3 2-3 8v12q0 8 8 8h18q8 0 8-8v-12q0-6-3-8q-4-3-9-4h-10q-5 1-9 4z'],['n',R(-5,-21,10,9,2)],['m','M0 12l-7-7q-2-5 3-5q3 0 4 3q1-3 4-3q5 0 3 5z']],
sponge:[['l','M-19-8q3-5 8-3q5-4 10-1q6-3 10 1q8-1 9 6q3 6-1 10q0 8-8 7q-5 4-10 1q-7 4-11-1q-8 0-8-8q-3-7 1-12z'],['v',O(-9,-2,2.6)],['v',O(2,4,3)],['v',O(10,-3,2.2)],['v',O(-4,8,1.8)],['v',O(1,-6,1.7)]],
kettle:[['n','M-11-9q0-13 11-13t11 13',3],['d','M-17 14q-3-23 17-23t17 23z'],['d','M14 1q9-1 10-10l4 2q0 14-13 17z'],['p',R(-19,12,38,5,2)],['n',O(0,-11,3)],['b','M-9 2q3-6 9-6',2]],
pillow:[['i','M-22-13q22 6 44 0q-5 13 0 27q-22-6-44 0q5-14 0-27z'],['b','M-13-5v11M-5-6v12M5-6v12M13-5v11',1.8]],
robe:[['p','M-8-20h16l13 9-5 9-5-3 2 25h-26l2-25-5 3-5-9z'],['d','M-8-20l8 16 8-16-3-1-5 9-5-9z'],['d',R(-12,1,24,4,1)],['d','M3 5l2 9',2.4]],
snorkel:[['n','M15-22v22q0 10-10 10h-3',4],['b',R(-20,-9,29,18,8)],['i',R(-16,-5,21,10,5)],['d','M9-2h9',3]],
seal:[['o','M-26 14q-6-4-9 2q4 3 9 2q12 4 30 2q14-1 15-14q1-22-11-23q-9-1-11 9q-2 14-23 22z'],['r','M-4 18q-4 8 5 7q3-4 2-8z'],['h','M4-2q-1 14-14 18q20 2 23-9z'],...eyes(9,-9,8,1.6),['k',O(10,-4,2)],['s','M4-4l-7-1M4-2l-6 3M16-4l7-1M16-2l6 3',.9]],
piano:[['n','M-30 24v-46q0-4 4-4h48q8 0 8 9v41z'],['k',R(-27,-18,54,15,2)],['w',R(-34,0,68,9,2)],['k','M-29 0v5M-24 0v5M-16 0v5M-11 0v5M-6 0v5M2 0v5M7 0v5M15 0v5M20 0v5M25 0v5',2.4],['d',R(-22,13,44,9,2)],['p',R(-9,-16,18,12,1)],['n','M-6-12h12M-6-9h12',1]],
tuba:[['d','M-14 4q0 14 12 14t12-14v-16h-7v15q0 6-5 6t-5-6v-7h-7z'],['b','M-5-22h28q-4 4-7 12q-7 3-14 0q-3-8-7-12z'],['p','M-5-22h28v3h-28z'],['d','M-17-4h11',3],['n',O(-2,4,2)],['n',O(5,4,2)]],
drum:[['d','M-18-8v17q0 7 18 7t18-7v-17z'],['i',O(0,-8,18,6)],['p','M-17-2l7 15M-10 14l8-16M-2-1l6 16M5 15l7-17',1.5],['c','M-4-9l-16-12M8-10l13-10',2.6],['c',O(-3,-9,2.4)],['c',O(7,-10,2.4)]],
bell:[['b','M-16 11q5-4 5-15q0-13 11-13t11 13q0 11 5 15z'],['d',R(-19,9,38,6,3)],['n',O(0,18,4)],['n','M-4-17q0-5 4-5t4 5',2.4],['p','M-6-2q0-8 5-10',2]],
squeeze:[['d',R(-23,-14,10,28,3)],['d',R(13,-14,10,28,3)],['p','M-13-12l4 4 4-4 4 4 4-4 5 4 5-4v24l-5 4-5-4-4 4-4-4-4 4-4-4z'],['b','M-9-8v22M-5-12v22M-1-8v22M3-12v22M8-8v22',1.2],['w','M18-9v3M18-3v3M18 3v3M18 9v1',4],['n',O(-18,-6,1.7)],['n',O(-18,0,1.7)],['n',O(-18,6,1.7)]],
violin:[['v','M-2 2q-12-2-12 7q0 4 3 5q-6 9 11 9t11-9q3-1 3-5q0-9-12-7z'],['n',R(-2,-22,4,26,1)],['n','M-5-22h10l-2-3h-6z'],['k','M-6 11q-2 4 1 6M6 11q2 4-1 6M-4 14h8',1.3],['c','M-17-15L15 18',1.5]],
gramo:[['n',R(-17,6,32,13,3)],['k',O(-1,6,13,3)],['d','M6 5q3-9-4-11',3],['b','M5-4q-17-1-22-16q9-5 17-3q9 2 9 16z'],['p','M-17-20q9-5 17-3q-7 4-17 3z'],['p',O(0,13,2)]],
metro:[['v','M-13 18l7-38h12l7 38z'],['i','M-7 9l4-25h6l4 25z'],['k','M0 9l8-22',1.8],['k',O(5,-5,3)],['l',R(-15,14,30,5,2)]],
tri:[['g','M-15 13L1-16l17 29h-26',3.6],['p','M-15 13L1-16l17 29h-26',1.2],['c','M9-5L20-18',2.8],['d','M1-16v-6',1.6]],
musbox:[['t',R(-18,0,36,17,3)],['m','M-18 0l4-15h28l4 15z'],['i',R(-12,-11,24,9,2)],['n','M18 9h6v-6',2.4],['n',O(24,3,2)],['w','M0-8v-10M0-18q5 0 6 4',2],['w',O(-2,-8,2.5)],['i','M-12 5l4 6 4-6 4 6 4-6 4 6',1.4]],
horn:[['c','M-27-13q12 20 36 20q9 0 11-4l10 10q-5 9-18 7q-31-2-42-30z'],['d','M20 3l10 10 2-2-10-11z'],['d','M-20-3l4-3M-9 6l3-5M5 12l1-6',2.4]],
goose:[['o','M-14 8q6 12 22 10q14-2 14-14q-8 5-16 1q-9-4-12-1q-2-12-3-18q-1-9-9-9q-8 1-8 8q0 5 5 6z'],['a','M-25-16l-9 3 8 4z'],['r','M4 3q12-2 15 5q-8 7-17 1z'],['k',O(-20,-16,1.6)],['e','M4 18v6h-5M12 17v7h-5',2]],
boot:[['n','M-12-20h16l1 20q14 2 14 13v3h-31z'],['c',R(-13,13,33,5,2)],['c',R(-14,-22,19,6,2)],['p','M6-3l-5-3M7 0l-6-3M9 3l-7-2',1.6]],
boot2:[['t','M-11-14h15v13q15 1 15 14h-30z'],['c',R(-12,11,32,5,2)],['m','M-11-9h15M-11-4h15',2.2],['m',O(-4,-18,5)]],
wellie:[['d','M-12-22h17v21q15 1 14 16h-31z'],['p',R(-13,-22,19,5,2)],['n',R(-12,12,32,5,2)],['b','M-7-12v20',2]],
skate:[['l','M-13-19h14v15q14 1 14 12h-28z'],['g','M-16 16h34q3 0 3-4',2.6],['g','M-7 8v8M8 8v8',2.6],['w','M1-13h-6M1-9h-6M1-5h-6',1.5],['v',R(-14,-21,16,5,2)]],
vase:[['b','M-7-21h14l-2 8q12 6 12 16q0 10-9 16h-16q-9-6-9-16q0-10 12-16z'],['i','M-16-1h32v7h-32z'],['n','M-14 4l4-4 4 4 4-4 4 4 4-4 4 4 4-4',1.4],['n','M-8-20h16',2],['k','M8-9l-3 5 4 3',1]],
portrait:[['n',R(-17,-21,34,42,2)],['l',R(-13,-17,26,34,1)],['v','M-12 17q1-13 12-13t12 13z'],['p',O(0,-4,7.5)],['k','M-9-9q2-8 9-8t9 8q-9-4-18 0z'],...eyes(1,-4,5,1.1),['k','M-3 0q3 1 5 0',1]],
bust:[['g',R(-11,15,22,6,1)],['p','M-6 15v-5q-12 0-12-2q0-3 5-4q-2-25 13-25t13 25q5 1 5 4q0 2-12 2v5z'],['i',O(0,-6,10,12)],['g','M-10-10q3-10 10-10t10 10q-4-4-10-3t-10 3zM-4 4q4 3 8 0',1.6],['g','M-5-7h2M3-7h2M0-5v5',1.6]],
bone:[['i','M-13 5q-9-2-10 5q0 5 6 5q0 6 6 5q5-1 4-9l18-16q9 2 9-5q0-5-6-5q-1-6-6-5q-5 2-4 9z'],['b','M-6 5L8-7',1.6]],
helmet:[['g','M-16 16q-3-34 16-34t16 34q-7 4-10-4h-12q-3 8-10 4z'],['k','M-12-3h24v4h-24z'],['p','M0-18v30',2.4],['l','M0-18q-2-9 13-6q8 2 10 10q-9-3-15-3z'],['k','M-7 7h2M-2 7h2M3 7h2',1.6]],
brolly:[['d','M-23-1q2-20 23-20t23 20q-4-4-8 0q-4-4-8 0q-4-4-8 0q-4-4-7 0q-4-4-8 0q-4-4-7 0z'],['p','M-7-1q-1-15 7-20q8 5 7 20q-3-4-7 0q-4-4-7 0z'],['n','M0-1v17q0 5 5 5t5-5',2.4],['n','M0-21v-4',2]],
booth:[['d',R(-17,-30,34,62,2)],['n',R(-19,-34,38,8,3)],['i',R(-12,-21,24,40,1)],['d','M0-21v40M-12-11h24M-12-1h24M-12 9h24',2.2],['n',R(-6,-8,8,12,2)],['w',R(-12,-32,24,4,1)]],
clock:[['v',O(0,0,20)],['i',O(0,0,15)],['k','M0 0v-10M0 0l7 4',2.2],['v','M0-14v3M14 0h-3M0 14v-3M-14 0h3',1.6],['v','M-12 17l-4 6M12 17l4 6',3]],
pot:[['n','M-20-5h40v13q0 10-11 10h-18q-11 0-11-10z'],['b',O(0,-5,18,4)],['d',R(-22,-9,44,5,2)],['n','M-20 0h-5v6h5M20 0h5v6h-5',2.6],['i','M-8-14q-3-4 0-7M0-13q-3-5 0-9M8-14q-3-4 0-7',2]],
ladle:[['g','M8-21q7-3 8 2M8-20L-4 5',3.6],['g','M-19 2h22q-1 13-11 13t-11-13z'],['p','M-19 2h22',2.4]],
cheese:[['c','M-21 6L8-14q13 4 13 20v10h-42z'],['p','M-21 6h42v10h-42z'],['l',O(-9,11,2.6)],['l',O(6,11,3.2)],['l',O(5,-2,3)],['l',O(15,12,1.6)]],
turnip:[['i','M-15-5q0-9 15-9t15 9q0 12-13 17l-2 9-2-9q-13-5-13-17z'],['l','M-15-5q0-9 15-9t15 9q-4 5-15 5t-15-5z'],['t','M-1-13q-10-3-9-10q7 1 9 7q0-8 4-9q5 4 0 10q4-4 9-2q-2 5-10 5z']],
spoon:[['p','M-27 9q-4-9 6-13q10-3 13 3L24-8q5-1 5 3t-4 4L-6 5q-1 9-10 10q-9 1-11-6z'],['b','M-22 7q-1-5 5-7q5-1 6 2',2]],
cup:[['w','M-16-8h29q-1 21-9 21h-11q-8 0-9-21z'],['b',O(-1.5,-8,14.5,3.5)],['w','M12-4q10-2 9 5q-1 6-12 6',3],['p',O(-1,15,18,3.5)],['i','M-5-14q-3-4 0-7M3-14q-3-4 0-7',2],['d','M-13 0q11 4 23 0',1.5]],
mill:[['v','M-9 19q0-10 4-15q-5-6-1-11h12q4 5-1 11q4 5 4 15z'],['n',O(0,-13,7)],['l',O(0,-21,3)],['g',R(-9,-9,18,3,1)],['k',O(-15,14,1.2)],['k',O(-18,18,1.2)],['k',O(-14,20,1.2)]],
pie:[['c','M-21-1q4-12 21-12t21 12z'],['g','M-19 0h38l-6 14h-26z'],['p',R(-23,-3,46,6,3)],['l','M-8-9l2 4M0-10v5M8-9l-2 4',2],['i','M-4-16q-3-4 0-7M5-16q-3-4 0-7',2]],
tin:[['g','M-13-15v29q0 4 13 4t13-4v-29z'],['p',O(0,-15,13,4)],['i',R(-13,-7,26,16,0)],['n','M-3-3q0-3 3-3t3 3q0 2-3 3v2M0 6v.5',2.2]],
toque:[['w','M-12 8q-11-3-9-12q2-8 11-7q3-8 10-8t10 8q9-1 11 7q2 9-9 12z'],['i',R(-13,6,26,11,2)],['b','M-5-3l1 9M5-3l-1 9',1.5]],
bread:[['c','M-30 8q-3-6 4-10l44-12q10-2 11 4q1 5-6 7l-44 14q-7 1-9-3z'],['g','M-18 2l6 5M-6-2l6 5M6-6l6 5M17-9l5 5',2]],
mammoth:[['r','M-24 22v-16h50v16q-5 3-9 0v-7h-10v8q-5 2-9 0v-8h-9v7q-7 3-13 0z'],['o','M-30 6q-3-20 14-26q9-5 17 1q12-3 20 4q12 8 8 27q-4 4-7 0q-4 5-8 0q-4 5-8 0q-4 5-9 0q-4 4-8 0z'],['o','M-37-4q1-18 15-18t14 15q0 11-13 11q-3 13-9 15q-6 0-4-5q3-3 2-10q-5-3-5-8z'],['e','M-30-19q3-9 11-8q7 2 6 8q-8-5-17 0z'],['c','M-27 4q-8 8-14 2q3 10 14 7q3-4 3-9z'],['r','M-16-10q7-3 8 4q0 7-6 7q-5-3-2-11z'],['k',O(-28,-7,1.9)]],
oar:[['c','M-4-3L19 20l-3 3L-7 0z'],['d','M-22-20q9-1 16 7q5 6 3 11q-6 2-12-3q-7-7-7-15z'],['p','M-18-16l11 11',1.6]],
anchor:[['n','M0-12v27M-9-6h18',4],['n','M-18 3q2 15 18 15t18-15',4.4],['n',O(0,-17,4.5),3],['n','M-22 7l4-7 6 5zM22 7l-4-7-6 5z']],
ring:[['w','M-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0M-9 0a9 9 0 1 1 18 0a9 9 0 1 1-18 0Z'],[g=>{g.beginPath();g.arc(0,0,20,0,7);g.arc(0,0,9.5,0,7,true);g.clip();g.fillStyle=C.d;for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,22,i*Math.PI/2+.45,i*Math.PI/2+1.1);g.fill()}}],['n',O(0,0,20),1]],
rowboat:[['d','M-36-6q36 9 72 0q-4 24-18 24h-36q-14 0-18-24z'],['p','M-37-9q37 10 74 0v6q-37 9-74 0z'],['n','M-27 8q27 6 54 0',1.5],['c','M-14-16L14 16',3],['c','M12 11q4-1 8 4t3 8q-5 0-9-4t-2-8z']],
sail:[['i','M2-22q18 14 17 33h-17z'],['p','M-2-16q-14 12-15 27h15z'],['d','M3 1q9-3 15-1l1 5h-16z'],['c','M0-24v41',2.6],['c','M-17 14h37',2.6]],
lantern:[['n',R(-11,13,22,6,2)],['n','M-10-10l3-7h14l3 7z'],['y',R(-9,-10,18,23,3)],['n','M-3-10v23M3-10v23',1.4],['n','M-6-17q0-7 6-7t6 7',2],['w',O(0,3,3,5)]],
scope:[['v','M-22 2L-6-7l5 9-17 10z'],['l','M-7-8L9-15l6 10-15 8z'],['d','M8-16l12-5 6 11-11 5z'],['n','M-3 2l-7 19M-2 2l7 19',2.6]],
net:[['d','M-18-8q18-10 36 0q-2 26-18 26t-18-26z'],['p','M-13-9l20 24M-4-12l18 20M6-12L-13 9M15-9L-7 15M-16 2L-2-12M0 17L17-2',1.3],['c',O(0,-9,18,5),2.6]],
letter:[['m','M-21 6q-3-10 6-12l13-3 8-7 7-2 2 7-6 4-5 7-9 7-9 4q-5 1-7-5z'],['c','M-15 1l15-5 2 6-14 5z'],['n','M13-18l4-3 4 6-4 2z'],['n','M-11 2l8-3M-10 5l7-2',1]],
flag:[['c','M-14-22v44',3],['d','M-13-20q9-5 17 0t16-1v20q-8 4-16 0t-17 1z'],['i','M4-15l1.800 4h4l-3 3 1 4-3.800-2-3.800 2 1-4-3-3h4z'],['c',O(-14,-23,3)]],
compass:[['g',O(0,2,18)],['i',O(0,2,14)],['n','M0-9l4 11h-8z'],['b','M0 13l4-11h-8z'],['g',R(-4,-22,8,7,3)],['n','M10 2h2M-12 2h2',1.6]],
penguin:[['e','M-13 14q-5-34 13-36t13 36q-5 6-13 6t-13-6z'],['h','M-8 13q-4-22 8-24t8 24q-3 4-8 4t-8-4z'],['e','M-12-4q-8 7-7 14q5-1 8-7zM12-4q8 7 7 14q-5-1-8-7z'],['a','M-3-11h6l-3 5z'],['a','M-9 19h8l-4 4h-5zM1 19h8l1 4h-5z'],...eyes(0,-14,7,1.5,'w'),...eyes(0,-14,7,.9)],
/* not in the ice, but about */
fish:[['d','M-20 0q14-18 30 0q6-6 12-8v16q-6-2-12-8q-16 18-30 0z'],['b','M-8-7q4 7 0 14',1.8],['w',O(-13,-2,2)]],
cat:[['o','M-12 14q-3-16 8-18l2-3q0-8 2-11l4 4h6l4-4q3 4 1 12q-2 4-5 5q4 8 1 15z'],['r','M-12 14q-10 2-11-8q0-5 4-4q3 1 1 4q1 4 7 3',3],['k',O(5,-7,1.1)],['k',O(11,-7,1.1)],['h',O(8,-4,2.6)]],
snail:[['h','M-20 12q-3-8 4-8q4 1 5 5h27q5 0 5 3z'],['a','M-17 5l-3-9M-14 5l1-9',1.6],['r',O(2,-1,12)],['a','M2-1q3-3 5 0t-2 5q-6 1-8-4t4-9q9-2 11 7',2]],
snowman:[['i',O(0,8,12)],['w',O(0,-9,8.500)],...eyes(0,-10,5,1.1),['o','M0-8l9 2-9 1z'],['n','M-7-15h14M-5-15v-7h10v7z'],['n','M-5-15v-7h10v7z'],['e','M-11 5l-9-6M11 5l9-6',1.8],['n',O(0,5,1.3)],['n',O(0,10,1.3)]]};
const THINGBOX=k=>THINGS[k]?.[3]?[84,76]:k==='bread'||k==='spoon'||k==='horn'?[64,52]:[56,56];
/* ---- people: padded dolls, feet at 0,0, about 42 tall. All of them warm ---- */
/* s skin, c coat, t trim, w width, h height, hair [style, color], hat [style, color], face: beard, tash, specs; x: extra pieces in front */
const LOOK={
plim:{s:'h',c:'r',t:'y',w:13,h:20,hat:['top','s'],tash:'c',x:[['y','M-7-20L7-6l-3 3L-9-15z']]},
tack:{s:'q',c:'o',t:'c',w:10,h:21,hair:['bun','c'],specs:1,x:[['c',R(3,-17,8,11,1)],['e','M5-14h4M5-11h4',1]]},
bo:{s:'h',c:'a',t:'r',w:8,h:13,hair:['mop','e'],hat:['bobble','o'],small:1},
ottla:{s:'e',c:'a',t:'r',w:12,h:20,hair:['big','s']},
grue:{s:'h',c:'c',t:'o',w:14,h:19,hat:['cook','c'],tash:'e',x:[['o',R(-6,-14,12,11,2)]]},
fenna:{s:'q',c:'r',t:'a',w:10,h:20,hair:['plaits','o'],hat:['cap','a']},
dov:{s:'h',c:'e',t:'a',w:10,h:22,hat:['flat','q'],beard:'r'},
misk:{s:'e',c:'h',t:'o',w:14,h:19,hat:['towel','c']},
pell:{s:'h',c:'o',t:'y',w:8,h:24,hair:['mop','r'],whistle:1},
humm:{s:'q',c:'y',t:'r',w:11,h:22,hat:['night','o'],shut:1},
crumb:{s:'h',c:'q',t:'c',w:12,h:18,beard:'c',hat:['flat','c'],x:[['c',R(-5,-14,10,11,2)]]},
lind:{s:'e',c:'o',t:'c',w:10,h:20,hair:['short','s'],x:[['c','M-9-8q9 5 18 0M-9-12q9 5 18 0',1.8]]},
vesper:{s:'h',c:'r',t:'h',w:9,h:23,hat:['beret','s'],hair:['long','e']},
zuza:{s:'q',c:'s',t:'y',w:11,h:20,hair:['big','c'],x:[['y','M0-18v12',1.4]]},
frobb:{s:'h',c:'q',t:'c',w:14,h:20,hat:['fur','c'],beard:'o'},
nod:{s:'h',c:'a',t:'r',w:12,h:20,hat:['knight','y'],tash:'e'},
quill:{s:'q',c:'o',t:'y',w:10,h:21,hat:['post','r'],x:[['e',R(3,-12,10,9,1)],['e','M-7-20L8-12',1.6]]},
hanno:{s:'h',c:'y',t:'o',w:10,h:21,hat:['bobble','r'],specs:2},
hester:{s:'e',c:'a',t:'c',w:12,h:19,hat:['sun','c'],x:[['q',R(4,-9,11,8,2)],['q','M6-9q3-6 7 0',1.5]]},
stamp:{s:'h',c:'e',t:'y',w:13,h:21,hat:['post','e'],tash:'s'},
bertil:{s:'h',c:'s',t:'c',w:14,h:19,hair:['short','c'],x:[['c','M0-19l-4 13h8z'],['o','M-4-18l4 2 4-2v4l-4-2-4 2z']]},
marl:{s:'q',c:'y',t:'r',w:12,h:19,hat:['sun','a'],hair:['plaits','e']},
whist:{s:'e',c:'r',t:'y',w:11,h:22,hat:['post','s'],beard:'c'},
atla:{s:'q',c:'o',t:'s',w:17,h:22,hair:['bun','s'],bare:1},
reed:{s:'h',c:'h',t:'e',w:9,h:23,hat:['sun','q'],x:[['s','M-6-19L5-9',1.2],['s',R(2,-11,9,7,2)],['y',O(6.5,-7.5,2)]]}};
/* passers-by, made up from a number */
const some=n=>({s:['h','q','e'][n%3],c:['o','a','r','q','y'][n%5],t:['c','y','r'][(n>>1)%3],w:9+n%5,h:18+n*7%6,hair:[['short','bun','mop','big','long','plaits'][n*5%6],['s','e','r','c','o'][(n*3+1)%5]],hat:n%4===1?[['flat','sun','bobble','beret'][(n>>2)%4],['e','c','o','a'][(n>>1)%4]]:null,tash:n%7===3?'e':null});
const HAIR={short:(y,c)=>[[c,`M-9 ${y+1}q-1-11 9-11t9 11q-3-5-9-5t-9 5z`]],bun:(y,c)=>[[c,O(0,y-10,4.5)],[c,`M-9 ${y+1}q-1-11 9-11t9 11q-3-6-9-6t-9 6z`]],mop:(y,c)=>[[c,`M-10 ${y+1}q-3-6 1-9q2-5 7-3q4-3 7 1q5 2 4 7q1 2-1 4q-1-5-4-4q-2 2-5-1q-3 3-5 0q-3 1-4 5z`]],big:(y,c)=>[[c,`M-9 ${y+6}q-6-2-4-8q-1-9 7-9q3-4 7-2q8-1 9 6q5 4 2 10q-2 3-4 3q1-9-4-10q-7 2-10 1q-3 3-3 9z`]],long:(y,c)=>[[c,`M-9 ${y+11}q-3-22 9-22t9 22h-4q1-9-1-13q-5-2-9 0q-1 6 0 13z`]],plaits:(y,c)=>[[c,`M-9 ${y+1}q-1-11 9-11t9 11q-3-6-9-6t-9 6z`],[c,`M-9 ${y}q-4 5-2 12M9 ${y}q4 5 2 12`,3.2]]};
const HAT={top:(y,c)=>[[c,R(-11,y-8,22,3.5,1.5)],[c,R(-7,y-21,14,14,2)],['o',R(-7,y-11,14,3,0)]],bobble:(y,c)=>[[c,`M-9 ${y-3}q0-10 9-10t9 10z`],['c',R(-10,y-5,20,4,2)],['c',O(0,y-14,3.5)]],cook:(y,c)=>[[c,`M-7 ${y-10}q-7-3-4-8q3-4 6-2q3-4 7-1q6-2 7 3q2 5-3 8z`],['c',R(-8,y-10,16,5,1)]],cap:(y,c)=>[[c,`M-9 ${y-3}q0-9 9-9t9 9h5q-1 3-5 3z`]],flat:(y,c)=>[[c,`M-10 ${y-4}q1-7 10-7t12 6q-1 3-5 3h-15z`]],towel:(y,c)=>[[c,`M-10 ${y-2}q-3-9 6-13q10-3 13 5q2 6-1 8q-8-5-18 0z`],['o',`M-8 ${y-5}q7-7 15-4`,1.5]],night:(y,c)=>[[c,`M-9 ${y-3}q0-10 10-11q9 1 13 12q-8-6-10-3l5 2z`],['c',O(14,y+1,3)],['c',R(-10,y-5,19,4,2)]],beret:(y,c)=>[[c,`M-11 ${y-5}q-1-7 9-7q11 0 11 5q-2 4-20 2z`],[c,`M-2 ${y-12}v-2`,2]],fur:(y,c)=>[[c,`M-12 ${y+7}q-4-20 12-21t12 21q-3 1-4-2q1-10-8-10t-8 10q-1 3-4 2z`]],knight:(y,c)=>[['y',`M-9 ${y-1}q-2-13 9-13t9 13q-5-2-9-2t-9 2z`],['r',`M0 ${y-13}q-3-8 7-7q6 2 6 7q-6-2-13 0z`]],post:(y,c)=>[[c,R(-9,y-12,18,7,2)],[c,`M-10 ${y-5}h20l2 3h-20z`],['y',O(0,y-8.5,2)]],sun:(y,c)=>[[c,O(0,y-5,15,3.5)],[c,`M-8 ${y-6}q0-8 8-8t8 8z`],['r',`M-8 ${y-6.5}h16`,2]]};
const POSES=['stand','a','b','up','wave','sit','sleep'];
const person=(L,pose)=>{const P=[],H=L.h,w=L.w,sit=pose==='sit',lg=sit?0:L.small?6:8,b=-lg,top=b-H,y=top-5,leg=L.bare?L.s:L.t==='c'?'e':'s';
 if(pose==='sleep')return[[g=>{g.translate(-10,-L.w*.6);g.rotate(-Math.PI/2+.08);pieces(g,person({...L,shut:1,hat:L.hat&&L.hat[0]==='top'?null:L.hat},'stand'),.9)}]];
 if(sit)P.push([leg,`M-4 -3q5-3 10 0v5M1-3q6-3 11 1v4`,4.5]);else if(pose==='a')P.push([leg,`M-3 ${b-2}L-7-1h3M3 ${b-2}L7-2h3`,4.4]);else if(pose==='b')P.push([leg,`M-3 ${b-2}L1-1h3M3 ${b-2}L0-3h3`,4.4]);else P.push([leg,`M-4 ${b-2}V-1h3M4 ${b-2}V-1h3`,4.4]);
 const arm=L.bare?L.s:L.c,ay=top+6;
 const A=(s,p)=>P.push([arm,p,4.6],[L.s,s,4.2]);
 if(pose==='up'){A(`M${-w+1} ${top-7}v-.1M${w-1} ${top-7}v-.1`,`M${-w+4} ${ay}L${-w+1} ${top-4}M${w-4} ${ay}L${w-1} ${top-4}`)}
 else if(pose==='wave')A(`M${w+6} ${top-9}v-.1M${-w-2} ${ay+11}v-.1`,`M${w-4} ${ay}L${w+5} ${top-6}M${-w+3} ${ay}L${-w-2} ${ay+8}`);
 P.push([L.c,`M${-w*.62} ${top+1}q${w*.62}-5 ${w*1.24} 0q${w*.5} ${H*.6} ${w*.34} ${H}q${-w*.96} 4 ${-w*1.92} 0q${-w*.16} ${-H*.4} ${w*.34} ${-H}z`]);P.push([L.t,`M${-w*.9} ${b-3}q${w*.9} 4 ${w*1.8} 0`,1.8]);
 if(L.x){const d=H-20;P.push([g=>{g.translate(0,b+1);if(d<-3)g.scale(.8,.8);pieces(g,L.x,.7)}])}
 if(pose!=='up'&&pose!=='wave'){const k=pose==='a'?4:pose==='b'?-3:0;A(`M${-w-1-k*.5} ${ay+11}v-.1M${w+1-k*.5} ${ay+11}v-.1`,`M${-w+3} ${ay}L${-w-1-k*.5} ${ay+8}M${w-3} ${ay}L${w+1-k*.5} ${ay+8}`)}
 if(L.hair&&L.hair[0]==='big'&&0);
 P.push([L.s,O(0,y,8.600,8.200)]);P.push(['o',O(-5,y+2.5,1.8)],['o',O(5.500,y+2.5,1.8)]);
 if(L.shut)P.push(['s',`M-5 ${y}q1.500 1.500 3 0M2 ${y}q1.500 1.500 3 0`,1.1]);else P.push(['k',O(-2.6,y-.5,1.15)],['k',O(3.2,y-.5,1.15)]);
 if(L.whistle)P.push(['s',O(.5,y+4,1.2)]);else if(!L.beard&&!L.tash)P.push(['s',`M-2 ${y+3.500}q2.500 2 4.500 0`,1.1]);
 if(L.beard)P.push([L.beard,`M-8.500 ${y+1}q1 3 4 2.500q4-2 9 0q3 .5 4-2.500q1 11-8.500 12q-9-1-8.500-12z`]);if(L.tash)P.push([L.tash,`M0 ${y+2.500}q-6-1-7 2.500q5 2 7-1q2 3 7 1q-1-3.500-7-2.500z`]);
 if(L.hair)P.push(...HAIR[L.hair[0]](y,L.hair[1]));if(L.hat)P.push(...HAT[L.hat[0]](y,L.hat[1]));
 if(L.specs===1)P.push(['k',O(-3,y-.5,2.6),.9],['k',O(3.600,y-.5,2.6),.9]);if(L.specs===2)P.push(['s',R(-7,y-3.500,14,6,3)],['y',R(-5.500,y-2.500,11,3.500,2)]);
 return P};

/* ---- houses. A house is one storey, 84 wide and 52 tall, standing on 0,0; its roof goes on when nothing stands on top ---- */
/* c wall, p pattern, d door [x, style], w windows [x, style], f things on the front [what, x, y, size, turn], r roof [style, color], t things on the roof */
const HOUSE={
hall0:{c:'c',p:'plain',d:[0,'round'],w:[[-26,'sq'],[26,'sq']],r:['peak','n'],f:[['clock',0,-45,.42]]},shed0:{c:'b',p:'plank',d:[14,'sq'],w:[[-18,'round']],r:['lean','d']},
foot:{c:'m',p:'wave',d:[-22,'round'],w:[[20,'wide']],r:['barrel','t'],t:[['slipper',0,-36,.7]]},steam:{c:'i',p:'tile',d:[0,'round'],w:[[-27,'round'],[27,'round']],r:['dome','m'],chim:1,f:[['kettle',28,-8,.55]]},towels:{c:'p',p:'stripe',d:[18,'sq'],w:[[-18,'tall']],r:['flat','d'],t:[['towel',-20,-22,.85],['towel',14,-22,.85],['towel',-3,-44,.85]]},quiet:{c:'l',p:'quilt',d:[0,'round'],w:[[-27,'shut'],[27,'shut']],r:['hip','v'],t:[['pillow',0,-36,.9]]},mud:{c:'g',p:'wave',d:[-20,'sq'],w:[[18,'round']],r:['barrel','v'],f:[['sponge',29,-10,.6]]},big:{c:'t',p:'tile',d:[0,'round'],w:[[-28,'round'],[28,'round']],r:['none','t'],t:[['tub',0,-28,1.25]],chim:1},
bells:{c:'b',p:'plain',d:[0,'round'],w:[[-26,'tall'],[26,'tall']],r:['tower','n'],t:[['bell',0,-28,.72]]},practice:{c:'v',p:'quilt',d:[-20,'sq'],w:[[20,'shut']],r:['flat','n'],f:[['violin',2,-26,.7,.2]],t:[['tuba',16,-22,.95]]},drums:{c:'d',p:'zig',d:[0,'round'],w:[[-28,'sq'],[28,'sq']],r:['none','d'],t:[['drum',-16,-21,1],['drum',17,-20,.9]]},record:{c:'n',p:'dot',d:[22,'sq'],w:[[-18,'wide']],r:['hip','b'],t:[['gramo',2,-40,1]]},hall:{c:'p',p:'keys',d:[0,'sq'],w:[[-28,'tall'],[28,'tall']],r:['none','n'],t:[['piano',0,-29,1.15]]},opera:{c:'l',p:'column',d:[0,'round'],w:[],r:['dome','v'],t:[['tri',0,-62,.55]],f:[['metro',-30,-10,.45],['metro',30,-10,.45]]},
left:{c:'d',p:'lace',d:[16,'round'],w:[[-20,'round']],r:['none','n'],t:[['boot',-2,-30,1.45]]},lost:{c:'g',p:'patch',d:[-22,'sq'],w:[[18,'wide']],r:['lean','n'],f:[['brolly',36,-12,.6,.3]],t:[['helmet',-20,-30,.7]]},faces:{c:'i',p:'column',d:[0,'sq'],w:[],r:['peak','l'],f:[['portrait',-25,-28,.62],['portrait',25,-28,.62],['bust',0,-62,.55]]},rain:{c:'p',p:'dot',d:[-18,'round'],w:[[20,'sq']],r:['none','d'],t:[['brolly',0,-26,1.9]]},museum:{c:'c',p:'column',d:[0,'sq'],w:[],r:['peak','d'],f:[['boot2',-27,-13,.6],['wellie',27,-13,.6]],t:[['boot',0,-50,.8]]},right:{c:'n',p:'lace',d:[0,'round'],w:[[-27,'round'],[27,'round']],r:['none','n'],t:[['boot2',0,-32,-1.5]]},
window:{c:'b',p:'plank',d:[-27,'sq'],w:[[12,'hatch']],r:['awning','i'],t:[['pot',4,-32,.85]]},bakery:{c:'c',p:'dot',d:[20,'round'],w:[[-17,'wide']],r:['hip','g'],chim:1,t:[['bread',-2,-38,.95]]},cellar:{c:'g',p:'stone',d:[0,'round'],w:[[-28,'round'],[28,'round']],r:['barrel','n'],t:[['cheese',0,-38,1]]},tea:{c:'m',p:'stripe',d:[-22,'round'],w:[[18,'wide']],r:['none','m'],t:[['cup',0,-28,1.55]],chim:1},pies:{c:'l',p:'zig',d:[22,'sq'],w:[[-16,'wide']],r:['none','l'],t:[['pie',0,-27,1.75]]},table:{c:'p',p:'check',d:[0,'sq'],w:[[-28,'sq'],[28,'sq']],r:['hip','t'],f:[['toque',0,-60,.7]]},
nets:{c:'t',p:'plank',d:[18,'sq'],w:[[-20,'round']],r:['peak','n'],f:[['net',-22,-44,.95]]},light:{c:'i',p:'bands',d:[0,'round'],w:[],r:['light','n'],slim:1},boats:{c:'d',p:'plank',d:[-20,'sq'],w:[[20,'round']],r:['none','n'],t:[['rowboat',0,-20,1.15,Math.PI]]},knots:{c:'l',p:'rope',d:[0,'round'],w:[[-27,'round'],[27,'round']],r:['flat','v'],t:[['anchor',0,-27,.95]]},flags:{c:'c',p:'stripe',d:[-22,'round'],w:[[18,'sq']],r:['flat','b'],t:[['flag',-22,-26,.95],['flag',20,-26,.8],['flag',0,-34,1.1]]},ferry:{c:'p',p:'bands',d:[20,'sq'],w:[[-18,'round']],r:['barrel','d'],t:[['ring',-4,-40,.8]],f:[['oar',37,-20,.7,-.8]]}};
const PATTERN={plain:()=>{},stripe:g=>{for(let x=-40;x<44;x+=12){g.fillRect(x,-52,5,52)}},plank:g=>{for(let y=-46;y<0;y+=10)g.fillRect(-44,y,88,1.3)},wave:g=>{g.lineWidth=1.6;for(let y=-46;y<0;y+=9){g.beginPath();for(let x=-44;x<=44;x+=4)g.lineTo(x,y+Math.sin(x*.45)*2);g.stroke()}},tile:g=>{for(let y=-52;y<0;y+=9)for(let x=-44+(y/9&1)*6;x<44;x+=12)g.fillRect(x,y,10.5,7.5)},quilt:g=>{g.lineWidth=1.2;g.setLineDash([3,2.5]);for(let i=-90;i<90;i+=14){g.beginPath();g.moveTo(i,0);g.lineTo(i+52,-52);g.moveTo(i,-52);g.lineTo(i+52,0);g.stroke()}g.setLineDash([])},zig:g=>{g.lineWidth=2;for(let y=-46;y<4;y+=12){g.beginPath();for(let x=-44,i=0;x<=44;x+=7,i++)g.lineTo(x,y+(i&1?4:-3));g.stroke()}},dot:g=>{for(let y=-47,j=0;y<0;y+=10,j++)for(let x=-40+(j&1)*6;x<44;x+=12){g.beginPath();g.arc(x,y,2,0,7);g.fill()}},keys:g=>{g.fillStyle='rgba(27,36,64,.85)';for(let x=-38,i=0;x<40;x+=8,i++)if(i%7!==2&&i%7!==6)g.fillRect(x,-52,4,9)},column:g=>{for(const x of[-39,-13,9,35]){g.fillRect(x-2,-50,8,50)}},lace:g=>{g.lineWidth=2;for(let y=-46;y<-26;y+=8){g.beginPath();g.moveTo(-8,y);g.lineTo(8,y+6);g.moveTo(8,y);g.lineTo(-8,y+6);g.stroke()}},patch:g=>{const c=[C.b,C.l,C.p,C.t,C.v,C.m];for(let i=0;i<12;i++){g.fillStyle=c[(i*5)%6];g.globalAlpha=.55;g.fillRect(-42+(i%4)*21,-52+(i/4|0)*17.5,20,16.5)}g.globalAlpha=1},stone:g=>{for(let y=-50,j=0;y<0;y+=12,j++)for(let x=-50+(j&1)*9;x<44;x+=18){g.beginPath();g.ellipse(x+8,y+5,7.5,4.6,0,0,7);g.fill()}},check:g=>{for(let y=0;y<5;y++)for(let x=0;x<8;x++)if((x+y)&1)g.fillRect(-42+x*10.5,-52+y*10.500,10.5,10.5)},bands:g=>{for(let y=-52;y<0;y+=20)g.fillRect(-44,y,88,9)},rope:g=>{g.lineWidth=2.4;for(const y of[-46,-5]){g.beginPath();for(let x=-44;x<=44;x+=3)g.lineTo(x,y+Math.sin(x*.9)*2);g.stroke()}}};
const DARK={c:'rgba(125,141,168,.3)',i:'rgba(77,109,164,.22)',p:'rgba(77,109,164,.25)',w:'rgba(77,109,164,.2)'};
const roof=(st,c,w)=>{const W=w+6;return({peak:[[c,`M${-W}-1L0-36L${W}-1z`],['c',`M${-W+13}-7L0-28L${W-13}-7`,1.1,[3,2.5]]],hip:[[c,`M${-W}-1l17-23h${2*W-34}l17 23z`],['c',`M${-W+14}-6h${2*W-28}`,1.1,[3,2.5]],['c',`M${-W+21}-15h${2*W-42}`,1.1,[3,2.5]]],barrel:[[c,`M${-W}-1q2-26 ${W}-26t${W} 26z`],['c',`M${-W+10}-6q5-14 ${W-10}-14t${W-10} 14`,1.1,[3,2.5]]],dome:[[c,`M${-W+5}-1q-2-46 ${W-5}-48q${W-3} 2 ${W-5} 48z`],['c',`M0-46v44M${-W*.45}-2q1-28 ${W*.45}-44M${W*.45}-2q-1-28 ${-W*.45}-44`,1.1,[3,2.5]],['y',O(0,-51,3.5)]],flat:[[c,R(-W,-9,2*W,9,3)]],none:[[c,R(-W,-7,2*W,7,3)]],lean:[[c,`M${-W}-1v-9l${2*W}-17v26z`],['c',`M${-W+6}-6l${2*W-12}-14`,1.1,[3,2.5]]],awning:[[c,`M${-W+4}-22h${2*W-8}l6 20h${-2*W-4}z`],['d',`M${-W+16}-21l-3 19M${-W+34}-21l-2 19M${W-34}-21l2 19M${W-16}-21l3 19`,7]],tower:[[c,`M-24-1v-9h48v9z`],['i',R(-20,-48,5,40,1)],['i',R(15,-48,5,40,1)],[c,'M-27-46L0-70L27-46z']],light:[['p','M-21-1l3-52h36l3 52z'],[c,'M-20-20l1-15h38l1 15z'],['n',R(-22,-57,44,6,2)],['y',R(-12,-75,24,18,2)],['n','M-4-75v18M4-75v18',1.3],[c,'M-16-74L0-90L16-74z']]})[st]};
const WIN={sq:[13,15,'sq'],round:[14,14,'round'],tall:[11,23,'sq'],wide:[27,16,'sq'],shut:[14,15,'shut'],hatch:[34,18,'sq']};
const winBox=(x,s)=>{const[w,h]=WIN[s];return[x-w/2,-37,w,h]};
const house=(id,roofed,roofs)=>{const H=HOUSE[id],w=H.slim?30:42,P=[];
 P.push([H.c,R(-w,-52,w*2,52,4)]);P.push([g=>{g.clip(P2(R(-w,-52,w*2,52,4)));g.fillStyle=g.strokeStyle=DARK[H.c]||'rgba(255,255,255,.2)';PATTERN[H.p](g)}]);P.push(['c',R(-w+3.500,-48.500,w*2-7,45,3),1,[3.5,3]]);
 for(const[x,s]of H.w){const b=winBox(x,s),rr=WIN[s][2]==='round'?8:2;P.push(['c',R(b[0]-3,b[1]-3,b[2]+6,b[3]+6,rr+2)]);P.push([s==='shut'?'v':'k',R(...b,rr)]);if(s==='shut')P.push(['l',`M${b[0]+2} ${b[1]+4}h${b[2]-4}M${b[0]+2} ${b[1]+8}h${b[2]-4}M${b[0]+2} ${b[1]+12}h${b[2]-4}`,1.3]);else if(s!=='hatch')P.push(['c',`M${x} ${b[1]}v${b[3]}M${b[0]} ${b[1]+b[3]/2}h${b[2]}`,1.5]);else P.push(['c',R(b[0]-5,b[1]+b[3]+1,b[2]+10,4,2)])}
 const[dx,ds]=H.d;P.push(['c',ds==='round'?`M${dx-10} 0v-17q0-11 10-11t10 11v17z`:R(dx-10,-27,20,27,2)]);P.push([H.c==='n'?'b':'n',ds==='round'?`M${dx-7.500} 0v-16q0-9 7.500-9t7.500 9v16z`:R(dx-7.500,-24.5,15,24.500,1.5)]);P.push(['y',O(dx+4,-11,1.3)]);
 const thing=([k,x,y,s,r=0])=>[g=>{g.translate(x,y);g.rotate(r);g.scale(s,Math.abs(s));pieces(g,DRAW[k],.8)}];
 if(roofed){P.push([g=>{g.translate(0,-50);if(H.chim){pieces(g,[['g',R(w-20,-34,11,30,2)],['n',R(w-22,-37,15,5,2)]])}const r=roof(H.r[0],H.r[1],w);if(H.r[0]==='none'||H.r[0]==='flat'){(H.t||[]).forEach(t=>pieces(g,[thing(t)]));pieces(g,r)}else{pieces(g,r);if(roofs&&roofs!=='plain'&&!['light','tower','awning'].includes(H.r[0])){g.save();g.clip(P2(r[0][1]));g.fillStyle='rgba(255,255,255,.3)';for(let i=-60;i<60;i+=13)if(roofs==='stripe')g.fillRect(i,-60,6,60);else for(let j=0;j<5;j++){g.beginPath();g.arc(i+(j&1)*6,-5-j*10,2.6,0,7);g.fill()}g.restore()}(H.t||[]).forEach(t=>pieces(g,[thing(t)]))}}])}
 else P.push([H.r[1],R(-w-3,-54,w*2+6,6,3)]);
 for(const f of H.f||[])if(roofed||f[2]>-50)P.push(thing(f));return P};
/* ---- the nine places: sky above, sky below, far hills, near hills, the bank, its dark, night 0..1, sun or moon ---- */
const PAL=[
['#8ebbe8','#e9f5fc','#bcd2e9','#93b4da','#e4eef7','#a9c2de',0,'sun'],['#7bafbd','#d5ebe6','#93bfbd','#64989b','#8cbfb2','#4f8487',.06,'sun'],['#a3b2de','#f0eef8','#bbc4e4','#929ccc','#cdd4ec','#8c96c4',0,'sun'],
['#86c8e8','#e6f7f0','#aedad2','#83c3b7','#b3e0cc','#6fb1a2',0,'sun'],['#aeabe3','#f3eef8','#cbc3ea','#a79fd6','#d5def2','#9b98cf',.05,'sun'],['#809fc8','#dbe7f1','#a3b8d1','#748eb1','#b2c4d6','#6d86a6',0,'sun'],
['#1b2352','#5566ab','#3c4b90','#2b3774','#4f60a6','#323f80',.55,'moon'],['#6297ab','#d2e9e4','#84b3b8','#568b98','#90c1b4','#4c7f88',.16,'moon'],['#78b4e6','#eef8fc','#acd0ec','#8ab8e0','#e9e9df','#b5bdc4',0,'sun']];
const SEA=['#8f9be0','#fbeef0','#b9c6ee','#98a9dd','#7fa6d8','#5b84bf',.04,'sun'];
/* small things along the bank */
const TREE=(c,d)=>[['n','M0 0v-14',4],[c,'M-19-10q19 7 38 0L0-40z'],[d,'M-15-29q15 6 30 0L0-58z'],[c,'M-10-47q10 4 20 0L0-70z']],ROUND=(c)=>[['v','M0 0v-26',4],[c,'M0-20q-20 2-21-16q-1-14 12-16q6-12 18-6q14 1 13 16q3 20-22 22z']];
const PROP={
pine:TREE('t','d'),pinew:TREE('i','p'),pineb:TREE('d','n'),tree:ROUND('m'),treel:ROUND('l'),treet:ROUND('t'),
rock:[['g','M-20 0q-3-14 8-17q5-7 15-3q13 1 14 20z'],['i','M-11-16q5-8 15-4q6 0 9 5q-11-4-24-1z']],snow:[['w','M-24 0q2-14 16-13q9-9 19 0q12 0 13 13z']],
fence:[['c','M-26-12h52M-26-5h52',3],['c','M-22 0v-18M-11 0v-18M0 0v-18M11 0v-18M22 0v-18',3.6]],bush:[['t','M-20 0q-5-13 8-15q6-8 14-2q16-1 17 17z']],flowers:[['t','M-12 0v-10M0 0v-15M11 0v-9',2],['l',O(-12,-12,4)],['i',O(0,-17,5)],['b',O(11,-11,4)],['c',O(0,-17,1.8)]],
lamp:[['n','M0 0v-40',3],['y',O(0,-44,6)],['n',R(-7,-52,14,4,2)]],post:[['d','M0 0v-26',4],['p',R(-12,-30,24,9,2)]],pole:[['g','M0 0v-54M-13-46h26',3],['w',O(-10,-49,2.5)],['w',O(10,-49,2.5)]],
hay:[['c',O(0,-12,13)],['g','M-6-12a6 6 0 1 1 6 6',1.6]],reed:[['t','M-10 0q-2-15-5-24M-4 0v-34M3 0q1-16 5-28M9 0q3-10 8-17',2],['v','M-15-24v-9M-4-34v-10M8-28v-9',4.6]],pond:[['b','M-32 0q4-7 32-7t32 7q-4 5-32 5t-32-5z'],['i','M-16-1h14M2 1h14',1.5]],
dune:[['c','M-40 0q26-22 50-14q20 6 30 14z'],['t','M8-13q-2-9-7-13M11-13q0-9 3-14M14-12q3-7 8-9',1.6]],shell:[['l','M-9 0q-4-14 9-15q13 1 9 15z'],['c','M0-1v-12M-4-1l-4-9M4-1l4-9',1]],parasol:[['g','M0 0v-36',2.6],['d','M-26-30q4-22 26-22t26 22z'],['p','M-9-30q0-20 9-22q9 2 9 22z']],
tentlet:[['d','M-22 0l4-24h36l4 24z'],['p','M-9 0l3-24h12l3 24z'],['n','M-25-23L0-44L25-23z'],['y',O(0,-46,3)]],stripe:[['c','M0 0v-44',4],['d','M0-6l0 .1M0-18v.1M0-30v.1',4]]};
const PROPS=[['pinew','rock','snow','pinew','fence'],['pine','pineb','pine','bush','pineb'],['post','stripe','rock','treel','fence'],['tree','flowers','fence','bush','flowers'],['treel','flowers','hay','tree','lamp'],['pole','pole','bush','post','treet'],['lamp','tentlet','lamp','treel','tentlet'],['reed','pond','reed','treet','pond'],['dune','shell','parasol','dune','fence']];
/* what stands beside the way. p: cloth pieces, t: things, f: people and animals [who, x, y, pose, size], l: moves by itself */
const SCENE={
sign:{p:[['e','M-8 0v-62',5],['c','M-62-66h60l16 12-16 12h-60z'],['n','M-52-54h34',3],['n','M-24-60l7 6-7 6',3]],t:[['bust',52,-16,.9]],f:[[3,40,0,'wave'],[8,76,0,'stand']]},
goats:{p:[['g','M-84 0q-4-34 34-42q28-34 62-8q44 2 52 50z'],['i','M-50-42q28-34 62-8q12 2 20 6q-30-12-82 2z']],f:[['goat',-34,-46,0,1],['goat',18,-54,0,1.1],['goat',62,-14,0,.9]]},
hut:{p:[['v',R(-50,-40,64,40,3)],['i','M-62-36L-18-72L26-36z'],['n',R(-26,-26,16,26,2)],['y',R(-44,-30,12,12,2)],['g',R(-2,-78,10,22,2)]],t:[['skate',64,-14,.7]],f:[[14,36,0,'wave',1.1]]},
lift:{p:[['n','M-90-112L96-84',2],['n','M-58 0L-50-106L-42 0',4],['n','M0-98v22',2.6],['d',R(-20,-78,40,8,3)],['n','M-20-76v-20h40v20',2.6]],f:[[5,-8,-76,'sit',.9],[12,10,-76,'wave',.9]],sway:1},
owls:{p:[['v','M0 0q-4-50 2-92',11],['v','M0-50q-26-4-44-18M2-64q24-4 46-22',6],['t','M-40-66q-20-14-4-28q4-22 30-16q20-22 42-4q26 0 22 24q10 20-14 24q-38 14-76 0z']],f:[['owl',-30,-58,0,1],['owl',0,-60,0,.8],['owl',34,-72,0,1]]},
bear:{p:[['p','M-60 0q52-14 116 0q-50 10-116 0z'],['d','M-34-3h66M-12-7l-8 9M14-7l6 9',1.4]],t:[['pie',-4,-12,.8],['cup',-34,-10,.6],['cheese',26,-10,.6]],f:[['bear',54,0,0,1.15]]},
treehouse:{p:[['v','M0 0q-3-30 0-60',13],['t','M-50-50q-22-20 4-34q4-34 44-28q40-8 46 26q28 12 6 36z'],['c',R(-22,-82,44,30,3)],['n','M-30-80L0-106L30-80z'],['k',R(-9,-74,18,16,2)],['c','M34 0v-52M44 0v-52M34-12h10M34-24h10M34-36h10',2]],f:[['bo2',0,-58,'wave',.62]]},
logger:{p:[['c',R(-64,-16,50,14,7)],['g',O(-20,-9,6)],['v','M40 0v-50',12],['t','M4-30q36 14 72 0L40-84z'],['d','M12-58q28 11 56 0L40-104z'],['g','M-26-10l10-22',3],['n','M-22-34l12 6-2 7-13-7z']],f:[[2,6,0,'sleep',1]]},
barrier:{p:[['d',R(-76,-46,36,46,3)],['n','M-82-44L-58-62L-34-44z'],['y',R(-68,-36,20,16,2)],['n','M-26 0v-26',6],['w','M-26-24L70-30',6],['d','M-10-25l12-1M16-27l12-1M44-28.500l12-1',6]],f:[['stamp',-12,0,'wave',1],[16,90,0,'stand',1]]},
queue:{p:[['n','M-70 0v-24M0 0v-24M70 0v-24',3],['b','M-70-22q35 14 70 0q35 14 70 0',2.4]],f:[['sheep',-48,0,0,1],['sheep',-12,0,0,1],['sheep',24,0,0,1],[9,62,0,'stand',1]]},
cases:{p:[['g',R(-64,-22,110,5,2)],['n','M-56 0v-18M38 0v-18',4],['v',R(-58,-42,30,20,3)],['t',R(-22,-38,26,16,3)],['d',R(10,-46,30,24,3)],['k',R(14,-34,22,6,2)],['c','M-48-42q5-7 10 0M-13-38q4-6 8 0M20-46q5-7 10 0',2.2]],t:[['slipper',-66,-50,.5]],f:[['peek',25,-30,0,1],[19,62,0,'up',1]]},
booth2:{p:[['n','M-60 0v-96M60 0v-96',4],['b','M-60-94q20-7 36 0t10 2v22q-20 6-46 0z'],['l','M60-94q-20-7-36 0t-10 2v22q20 6 46 0z'],['d',R(-26,-54,52,54,3)],['n',R(-32,-62,64,10,3)],['y',R(-18,-46,36,24,2)],['c',R(-24,-22,48,5,1)]],f:[['nap',0,-22,0,1]]},
wall:{p:[['g',R(-90,-34,60,34,3)],['g',R(16,-34,50,34,3)],['p','M-86-24h52M-86-12h52M20-24h42M20-12h42',1.6],['g',R(-22,-12,16,12,2)],['g',R(0,-9,13,9,2)],['m','M-90-34q10-14 22-4q14-12 24 0q8-8 14 4z']],t:[['turnip',78,-14,.8],['turnip',94,-10,.6]],f:[['marl',-4,0,'up',1]]},
washing:{p:[['c','M-78 0v-66M78 0v-66',4],['n','M-78-62q78 16 156 0',1.6],['p','M-44-56h28l3 48h-12l-5-26-5 26h-12z'],['b','M4-54h26v26h-26z'],['l','M42-56l20-2 6 10-6 4v16h-16v-14z']],f:[[11,-62,0,'up',1]]},
scarecrow:{p:[['c','M0 0v-58M-32-44h64',4],['d','M-20-52h40v30q-20 6-40 0z'],['g',R(-9,-36,10,10,1)],['i',O(0,-62,10)],['n','M-15-68h30M-8-69q0-13 8-13t8 13z'],['n','M-4-63l3 3M-1-63l-3 3M3-63l3 3M6-63l-3 3M-4-57q4 3 8 0',1.2],['g','M-32-48l-8 8M32-48l8 8M-30-40l-6 9M30-40l6 9',2]],f:[['bird',-26,-50,0,1],['bird',20,-50,0,1],['bird',2,-82,0,1],['bird',52,0,0,1]]},
glass:{p:[['i',R(-60,-46,90,46,2)],['i','M-66-44L-15-78L36-44z'],['t','M-50-4q-4-22 6-28q12 4 8 28zM-20-4q-2-18 8-24q10 8 6 24zM6-4q-2-16 6-20q10 6 6 20z'],['d','M-60-46v46M-30-46v46M0-46v46M30-46v46M-66-44L-15-78L36-44zM-15-78v32',2.4]],t:[['kettle',78,-12,.7]],f:[[21,54,0,'wave',1]]},
couple:{p:[['c','M-38 0v-52q0-38 38-38t38 38v52',6],['m',O(-36,-46,7)],['l',O(-28,-72,8)],['m',O(-8,-88,7)],['i',O(12,-89,8)],['l',O(30,-72,7)],['m',O(38,-48,7)]],f:[['groom',-13,0,'stand',1],['bride',13,0,'wave',1]]},
cake:{p:[['i','M-46-26h92l6 26h-104z'],['w',R(-30,-44,60,18,3)],['p',R(-22,-60,44,17,3)],['w',R(-13,-74,26,15,3)],['l','M-28-34q7 6 14 0t14 0t14 0t14 0M-20-52q7 5 13 0t13 0t13 0',2]],f:[['twoduck',0,-74,0,1],['bertil',66,0,'up',1]]},
tent:{p:[['p','M-90 0l6-46h168l6 46z'],['d','M-54 0l4-46h20l-2 46zM8 0v-46h22l4 46z'],['l','M-96-44Q-50-58 0-100Q50-58 96-44q-24 8-32 0q-16 9-32 0q-16 9-32 0q-16 9-32 0q-16 9-32 0q-8 8-32 0z'],['n','M-20 0v-32q20-12 40 0v32z'],['y',O(0,-103,4)]],f:[[7,-8,0,'up',.8],[10,10,0,'up',.8]]},
speech:{p:[['i','M-76-18h130l4 18h-138z'],['g','M-76-18h130',2]],t:[['cup',-50,-25,.45],['cup',30,-25,.45]],f:[[14,-58,0,'sleep',.8],[4,-6,-16,'wave',1],[17,36,0,'stand',1],[22,76,0,'sleep',.8]]},
train:{p:[['g','M-120 0h240',3],['d',R(-112,-44,62,36,4)],['d',R(-44,-44,62,36,4)],['n',R(24,-36,58,28,6)],['n',R(58,-56,24,24,3)],['n',R(30,-52,10,18,2)],['y',R(-104,-38,12,13,2)],['y',R(-86,-38,12,13,2)],['y',R(-68,-38,12,13,2)],['y',R(-36,-38,12,13,2)],['y',R(-18,-38,12,13,2)],['y',R(0,-38,12,13,2)],['k',O(-96,-6,7)],['k',O(-66,-6,7)],['k',O(-30,-6,7)],['k',O(4,-6,7)],['k',O(38,-6,7)],['k',O(68,-6,7)],['i',O(36,-64,6)],['i',O(28,-76,8)]],f:[['whist',98,0,'wave',1]]},
station:{p:[['p',R(-64,-44,84,44,3)],['n','M-74-42L-52-64h60L30-42z'],['n',R(-32,-28,18,28,2)],['y',R(-56,-32,14,14,2)],['y',R(0,-32,14,14,2)],['d','M52 0v-60',4],['c',O(52,-66,13)],['n','M52-66v-8M52-66h6',2],['g','M-80 0h170',5]],f:[[6,74,0,'up',1],[13,34,0,'stand',1]]},
signals:{p:[['d','M-34 0l6-44h56l6 44z'],['n',R(-38,-82,76,40,3)],['y',R(-32,-76,64,22,2)],['v','M-46-80L0-100L46-80z'],['c','M-20-54v-16M-8-54v-13M16-54v-16M26-54v-12',2.4],['n','M70 0v-72',4],['w',R(68,-74,30,8,2)],['d',R(86,-74,6,8,0)]],f:[[18,3,-54,'up',.5]]},
bridge:{p:[['g','M-110 0v-46h220v46h-22q-2-32-36-32t-36 32h-32q-2-32-36-32t-36 32z'],['p','M-112-48h224',5],['n','M-104-62h208M-90-62v12M-60-62v12M-30-62v12M0-62v12M30-62v12M60-62v12M90-62v12',2]],f:[[20,-62,-46,'wave',.9],[23,-26,-46,'wave',.9],[1,30,-46,'up',.9],['dog',62,-46,0,1]]},
wheel:{p:[['n','M-34 0L0-66L34 0',5]],f:[],live:'wheel'},
horses:{p:[['d','M-70-2h140v-8h-140z'],['n','M0-10v-60',6],['n','M-56-10v-46M-24-10v-46M26-10v-46M56-10v-46',2]],f:[],live:'horses',over:[['l','M-80-54L0-96L80-54q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0z'],['y',O(0,-98,4)]]},
hammer:{p:[['v',R(-8,-96,16,96,3)],['w','M0-12v-70',3],['b',O(0,-100,10)],['n','M-22 0h44v-7h-44z']],f:[['atla',46,0,'up',1.1],[15,-50,0,'up',1]],t:[['drum',-82,-15,.7]]},
balloons:{p:[['n','M0-34L-24-84M0-34L-4-96M0-34L18-86M0-34L36-70',1.2],['b',O(-26,-94,12,14)],['l',O(-4,-108,12,14)],['m',O(20,-97,12,14)],['i',O(40,-80,11,13)]],f:[[19,6,0,'up',1],[2,-44,0,'up',.8],['dog',74,0,0,1]]},
heron:{p:[['b','M-90 2q10-9 90-9t90 9q-10 7-90 7t-90-7z'],['c','M34-30L-6-54',2],['n','M-6-54v50',.8],['c',R(38,-10,24,10,2)]],f:[['heron',-44,0,0,1],[9,48,-9,'sit',1]]},
stilts:{p:[['n','M-30 0L-24-44M24-44L30 0M-10 0v-44M10 0v-44',4],['t',R(-36,-78,72,36,3)],['n','M-46-76L0-104L46-76z'],['y',R(-26,-70,14,14,2)],['n',R(4,-68,14,26,2)],['c','M44 0v-44M54 0v-44M44-10h10M44-22h10M44-34h10',2]],f:[['cat',-60,-12,0,.7]]},
reeds:{p:[['d','M-46-14q46 12 92 0q-6 20-22 20h-48q-16 0-22-20z'],['c','M10-12l34-34',3]],f:[[4,-4,-10,'sit',1]],over:[['t','M-52 6v-32M-40 6v-40M-28 6v-26M30 6v-32M42 6v-42M54 6v-28',2],['v','M-52-26v-9M-40-34v-10M30-26v-9M42-36v-10',4.6]]},
birders:{p:[['t','M-60 0q-8-22 12-26q10-12 26-4q20-8 28 6q16 4 12 24z'],['n','M44 0l8-26 8 26M52-26v-8',2.4],['k','M42-38l22-4',7]],f:[['reed',78,0,'stand',1],[11,-16,-6,'stand',.9],['bird',-38,-30,0,1]]},
huts:{p:[['d',R(-80,-36,34,36,2)],['n','M-85-34L-63-54L-41-34z'],['i',R(-34,-36,34,36,2)],['d','M-39-34L-17-54L5-34z'],['l',R(12,-36,34,36,2)],['v','M7-34L29-54L51-34z'],['c',R(-71,-26,16,26,1)],['n',R(-25,-26,16,26,1)],['c',R(21,-26,16,26,1)]],f:[['legs',29,0,0,1],[16,74,0,'stand',1]]},
tower:{p:[['g','M-60 0q-2-16 24-18h70q26 2 28 18z'],['w','M-18-16l6-76h24l6 76z'],['d','M-16-36l2-18h28l2 18zM-13-70l1-16h24l1 16z'],['n',R(-17,-96,34,6,2)],['y',R(-10,-112,20,16,2)],['n','M-14-111L0-124L14-111z']],f:[[14,34,-16,'wave',.9]],live:'beam'},
chairs:{p:[['c','M-62 0l20-30M-34 0l-22-16M14 0l20-30M42 0l-22-16',3],['d','M-42-30l-20 24 22-2z'],['l','M34-30l-20 24 22-2z']],t:[['duck',76,-12,.7]],f:[[6,-46,-6,'sit',1],[11,30,-6,'sit',1]]},
cart:{p:[['i',R(-46,-34,62,26,4)],['d','M-54-58h78l8 14h-94z'],['n','M-42-44v10M12-44v10',2.6],['n',O(-30,-4,8)],['n',O(0,-4,8)],['l',O(-34,-38,5)],['m',O(-22,-38,5)],['w',O(-10,-38,5)]],f:[[3,38,0,'stand',1]]}};
/* passers-by who are not people */
Object.assign(DRAW,{
goat:[['h','M-16 0v-12h4v12zM10 0v-12h4v12z'],['c','M-20-24q16-6 32 0q8-10 12-10q8 2 8 8l-8 4q-2 14-8 14h-32q-8-6-4-16z'],['h','M14-32q0-10-8-12M20-33q2-10-4-13',2.4],['c','M28-22l-1 7',2],['k',O(22,-28,1.4)]],
owl:[['q','M-13 0q-5-26 13-27t13 27q-13 6-26 0z'],['h',O(-5.5,-17,5.5)],['h',O(5.5,-17,5.5)],['k',O(-4.5,-17,2)],['k',O(6.5,-17,2)],['a','M-2-14h4l-2 4z'],['q','M-11-23l-2-8 8 4zM11-23l2-8-8 4z'],['h','M-5-5q5 3 10 0',1.3]],
bear:[['e','M-20 0q-8-36 8-44q10-6 20 2q12 8 8 42z'],['e',O(-12,-56,5)],['e',O(6,-56,5)],['e',O(-3,-48,14,12)],['h',O(-8,-44,6.500,5)],['k',O(-9,-46,2)],['k',O(-8,-51,1.3)],['k',O(3,-51,1.3)],['h','M-12-6q-2-20 8-22q10 2 8 22z'],['e','M-12-30q-12 2-20-2',6]],
sheep:[['e','M-9 0v-8M7 0v-8',3.4],['c','M-14-8q-9-5-2-12q0-9 9-8q7-7 13 0q9 0 8 9q5 7-3 11q-12 5-25 0z'],['e','M10-22q10-3 11 5q-1 7-7 6q-6-3-4-11z'],['w',O(16,-17,1.2)]],
bird:[['r','M-9-2q0-10 10-10q8 0 8 7q-4 8-13 6l-9 3z'],['a','M8-7l6 2-6 2z'],['k',O(4,-7,1.1)],['e','M-1 0v4M3 0v4',1]],
dog:[['q','M-14 0v-14q-4-6-2-10q3 6 8 5h12q0-10 9-11q8 2 9 7l-8 5v18h-4v-9h-14v9z'],['e','M4-30q-5 3-3 11q5-2 6-9z'],['k',O(13,-24,1.2)],['k',O(21,-22,1.6)]],
heron:[['a','M-2 0v-26M5 0v-26',1.800],['h','M-20-22q16-18 26-10q6 4 0 10q-10 6-26 0z'],['h','M5-30q10-12 2-22q-2-8 6-8',4.500],['h',O(13,-60,5)],['o','M17-62l18 4-18 2z'],['k',O(14,-61,1.1)],['e','M10-64q-8-4-13-1',1.8]],
peek:[['a',O(-5,0,2.6)],['a',O(5,0,2.6)],['k',O(-4.5,0,1.2)],['k',O(5.5,0,1.2)]],
nap:[['h',O(0,-8,9,8)],['e','M-9-9q0-10 9-10t9 10q-9-5-18 0z'],['s','M-5-6q1.500 1.500 3 0M2-6q1.500 1.500 3 0',1.1],['r','M-16 0q2-9 9-5q7 3 14 0q8-3 9 5z']],
twoduck:[['a','M-12 0q-3-8 3-8q-1-5 3-5t4 5q2 8-3 8zM2 0q-4-8 1-8q-1-5 3-5t4 5q4 8-1 8z'],['r','M-14-9h-3M12-9h3',1.6]],
legs:[['h','M-4 0v-8M4 0v-8',3.6]]});
LOOK.bo2={...LOOK.bo,c:'r'};LOOK.groom={s:'h',c:'s',t:'y',w:10,h:22,hair:['short','e'],hat:['top','s']};LOOK.bride={s:'e',c:'c',t:'o',w:13,h:21,hair:['bun','s'],x:[['o',O(0,-9,3.5)],['y',O(-4,-7,2.5)],['a',O(4,-7,2.5)]]};
const BEAST=new Set(['goat','owl','bear','sheep','bird','dog','heron','peek','nap','twoduck','legs','cat']);
/* ---- the picture. One unit is one point on a phone 844 high ---- */
const $=id=>document.getElementById(id),cv=$('cv'),G=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,s=1,K=1,dpr=1,s0=1,top_=0,low=0,surf=0,cam=0,S=null,T=0,demo=false,zoom=1,quality=2,sea=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<0?0:t>1?1:t*t*(3-2*t),back=t=>t>=1?1:1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
const hash=n=>{let a=Math.imul(n|0,0x9E3779B1)^0x5bd1e995;a=Math.imul(a^a>>>15,0x85ebca6b);a^=a>>>13;a=Math.imul(a,0xc2b2ae35);return((a^a>>>16)>>>0)/4294967296};
const SX=x=>(x-cam)*s,ux=px=>px/s+cam,uy=py=>(py-surf)/s;
const viewW=()=>W/s,bounds=()=>{const w=viewW(),lo=Math.min(-10,LEN/2+40-w/2),hi=Math.max(LEN+190-w,lo);return[lo,hi]};
/* ---- patches, baked when first needed ---- */
let store=new Map();const keep=(k,f)=>{let b=store.get(k);if(!b){b=f();store.set(k,b);if(store.size>420){const o=store.keys().next().value;store.delete(o)}}return b};
/* a thing in the ice has a dark edge behind it, so that pale ones show on pale ice. One picture, so it costs nothing more to draw */const iceS=k=>keep('i'+k,()=>{const b=thingS(k),m=6,c=box(b.c.width+2*m*K,b.c.height+2*m*K),e=box(b.c.width,b.c.height),h=e.getContext('2d'),g=c.getContext('2d');h.drawImage(b.c,0,0);h.globalCompositeOperation='source-in';h.fillStyle='#2c4a86';h.fillRect(0,0,e.width,e.height);const z=1.07,w=b.w*K,q=b.h*K;g.globalAlpha=.5;g.drawImage(e,m*K-w*(z-1)/2,(m+1.5)*K-q*(z-1)/2,w*z,q*z);g.globalAlpha=1;g.drawImage(b.c,m*K,m*K,w,q);return{c,x:b.x-m,y:b.y-m,w:c.width/K,h:c.height/K}});
const thingS=k=>keep('t'+k,()=>{if(THINGS[k]||DRAW[k]){const[w,h]=THINGBOX(k);return bake(DRAW[k],w,h,K)}return bake(person(LOOK[k],'sleep'),72,56,K,{ox:42,oy:34})});
const beastS=k=>keep('b'+k,()=>bake(DRAW[k],70,92,K*.9,{oy:78,felt:2}));
const folkS=(id,pose)=>keep('f'+id+pose,()=>bake(person(typeof id==='number'?some(id):LOOK[id],pose),pose==='sleep'?110:66,82,K,{oy:74,felt:1.9}));
const houseS=(id,r,rf)=>keep('h'+id+r+rf,()=>bake(house(id,r,rf),112,150,K,{oy:142}));
/* ---- the ice: big padded patches, pale on top, deep blue below ---- */
const IW=600,ID=470;let ice=null,lip=null;
const iceTile=()=>{const c=box(IW*K,ID*K),g=c.getContext('2d');g.scale(K,K);const nx=5,ny=5,V=[];for(let j=0;j<=ny;j++){V[j]=[];for(let i=0;i<=nx;i++){const a=i%nx;V[j][i]=[i*IW/nx+(hash(j*31+a*7+3)-.5)*52+(j&1)*26,j===0?-6:j*ID/ny*(1+j*.012)-8+(hash(j*17+a*13+9)-.5)*34]}}
 const P=(j,i)=>{const q=V[j][((i%nx)+nx)%nx];return[q[0]+Math.floor(i/nx)*IW,q[1]]};
 const top=['#d3e9f8','#bfdcf3','#cbe4f2','#b9d6ef','#d9edf7'],mid=['#9fc6e8','#8fb9e0','#a6cde6','#8ab0da','#98c3df'],deep=['#5f8fc6','#5582bb','#6a9ac8','#4d78b2','#5b89bd'];
 for(let j=0;j<ny;j++)for(let i=-1;i<=nx;i++){const a=P(j,i),b=P(j,i+1),d=P(j+1,i+1),e=P(j+1,i),n=((i+nx)%nx)*3+j*7,p=new Path2D(),bow=(u,v,k)=>{const m=[(u[0]+v[0])/2+(v[1]-u[1])*k,(u[1]+v[1])/2-(v[0]-u[0])*k];p.quadraticCurveTo(m[0],m[1],v[0],v[1])};const kh=(jj,ii)=>(hash(jj*41+((ii+nx)%nx)*5)-.5)*.16;
  p.moveTo(...a);bow(a,b,kh(j,i));bow(b,d,kh(j+50,i+1));bow(d,e,-kh(j+1,i));bow(e,a,-kh(j+50,i));p.closePath();
  const C5=n%5,cA=j===0?top[C5]:j===1?top[(C5+2)%5]:j===2?mid[C5]:j===3?mid[(C5+1)%5]:deep[C5],cx=(a[0]+b[0]+d[0]+e[0])/4,cy=(a[1]+b[1]+d[1]+e[1])/4;
  g.save();g.clip(p);g.fillStyle=cA;g.fillRect(cx-110,cy-90,220,180);
  /* printed on the cloth, tone on tone */g.fillStyle=g.strokeStyle='rgba(255,255,255,.2)';const k=n%7;g.lineWidth=1.4;if(k===1)for(let y=-90;y<90;y+=15)for(let x=-110;x<110;x+=15){g.beginPath();g.arc(cx+x+((y/15)&1)*7,cy+y,1.9,0,7);g.fill()}else if(k===3)for(let x=-220;x<220;x+=13){g.beginPath();g.moveTo(cx+x,cy-90);g.lineTo(cx+x+90,cy+90);g.stroke()}else if(k===5){for(let y=-80;y<90;y+=38)for(let x=-100;x<110;x+=38){g.beginPath();for(let q=0;q<3;q++){const u=q*Math.PI/3;g.moveTo(cx+x-Math.cos(u)*8,cy+y-Math.sin(u)*8);g.lineTo(cx+x+Math.cos(u)*8,cy+y+Math.sin(u)*8)}g.stroke()}}else if(k===6)for(let y=-90;y<90;y+=12){g.beginPath();for(let x=-110;x<=110;x+=6)g.lineTo(cx+x,cy+y+Math.sin(x*.16)*3);g.stroke()}
  const r=g.createRadialGradient(cx-18,cy-20,6,cx,cy,88);r.addColorStop(0,'rgba(255,255,255,.42)');r.addColorStop(.45,'rgba(255,255,255,.1)');r.addColorStop(.72,'rgba(30,60,130,.05)');r.addColorStop(1,'rgba(28,52,120,.34)');g.fillStyle=r;g.fillRect(cx-110,cy-90,220,180);
  g.lineWidth=9;g.strokeStyle='rgba(30,58,128,.13)';g.stroke(p);g.lineWidth=4;g.strokeStyle='rgba(30,58,128,.2)';g.stroke(p);g.translate(1.6,2);g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.3)';g.stroke(p);g.restore();
  g.save();g.clip(p);g.translate(cx,cy);g.scale(.885,.87);g.translate(-cx,-cy);g.lineCap='round';g.setLineDash([7,5.5]);g.lineWidth=2.1;g.translate(.6,1.2);g.strokeStyle='rgba(36,66,136,.34)';g.stroke(p);g.translate(-.6,-1.2);g.strokeStyle='rgba(255,255,255,.88)';g.lineWidth=1.8;g.stroke(p);g.restore()}
 const d=g.createLinearGradient(0,0,0,ID);d.addColorStop(0,'rgba(255,255,255,.12)');d.addColorStop(.4,'rgba(70,120,200,0)');d.addColorStop(1,'rgba(22,40,104,.5)');g.fillStyle=d;g.fillRect(0,0,IW,ID);/* every glacier has its own blue */const t=[0,'rgba(120,214,190,.3)','rgba(160,140,226,.3)','rgba(96,120,190,.28)'][(S?S.n:0)%4];if(t){g.fillStyle=t;g.fillRect(0,0,IW,ID)}return c};
const lipTile=()=>{const h=64,c=box(IW*K,h*K),g=c.getContext('2d');g.scale(K,K);const e=x=>40+Math.sin(x/IW*Math.PI*2*5)*4+Math.sin(x/IW*Math.PI*2*13+1)*2.5;g.beginPath();g.moveTo(0,6);for(let x=0;x<=IW;x+=6)g.lineTo(x,6+Math.sin(x/IW*Math.PI*4)*2);for(let x=IW;x>=0;x-=4)g.lineTo(x,e(x));g.closePath();const f=g.createLinearGradient(0,4,0,48);f.addColorStop(0,'#dbe9f7');f.addColorStop(.35,'#f6fafd');f.addColorStop(.75,'#ffffff');f.addColorStop(1,'#cfe0f2');g.fillStyle=f;g.fill();
 g.lineCap='round';g.setLineDash([7,5]);g.lineDashOffset=0;g.lineWidth=1.7;g.strokeStyle='rgba(84,118,176,.55)';g.beginPath();for(let x=0;x<=IW;x+=4)g.lineTo(x,e(x)-7);g.stroke();g.setLineDash([]);g.lineWidth=3;g.strokeStyle='rgba(40,70,140,.25)';g.beginPath();for(let x=0;x<=IW;x+=4)g.lineTo(x,e(x)+1.5);g.stroke();return c};
/* ---- hills: strips of cloth with lines of stitches that follow their edge ---- */
const CW=480;
const hill=(l,x)=>l===0?-250-34*Math.sin(x*.0061)-22*Math.sin(x*.0147+1)-10*Math.sin(x*.031):l===1?-196-24*Math.sin(x*.0083+2)-12*Math.sin(x*.021):-118-9*Math.sin(x*.0102)-5*Math.sin(x*.027+1);
const SPEED=[.1,.34,1];
const legOf=x=>clamp(Math.floor(x/LEG),0,LEGS);
const palAt=i=>i>=LEGS?SEA:PAL[S.route[Math.min(i,S.route.length-1)]];
const strip=(l,n,leg)=>keep('s'+l+'_'+n+'_'+(leg>=LEGS?'sea':S.route[Math.min(leg,S.route.length-1)])+(l===2?S.n%7:''),()=>{const y0=l===0?-330:l===1?-286:-236,y1=l===2?40:-60,h=y1-y0,c=box(CW*K+1,h*K),g=c.getContext('2d'),pal=palAt(leg),X=n*CW,water=leg>=LEGS&&l===2,isSea=leg>=LEGS;g.scale(K,K);g.translate(-X,-y0);
 if(isSea){/* the sea is sewn in scallops */const wy=l===0?-176:l===1?-150:-118;if(l===0){return{c,y0,h}}g.fillStyle=l===1?'#8fb4e0':pal[4];g.fillRect(X-2,wy,CW+4,300);const r=l===1?15:24;for(let j=0;j<12;j++)for(let i=Math.floor(X/(r*2))-1;i<(X+CW)/(r*2)+1;i++){const x=i*r*2+(j&1)*r,y=wy+j*r*.62;g.beginPath();g.arc(x+r,y+r*.55,r,Math.PI,0);g.fillStyle=l===1?'rgba(255,255,255,.09)':'rgba(255,255,255,.07)';g.fill();g.setLineDash([5,4]);g.lineCap='round';g.lineWidth=1.4;g.strokeStyle='rgba(255,255,255,.55)';g.stroke()}g.setLineDash([]);return{c,y0,h}}
 const f=x=>hill(l,x);if(l===2){const q=LEGS*LEG;/* props and scenes stand on this strip, behind its edge */}
 const edge=()=>{g.beginPath();g.moveTo(X-4,90);for(let x=X-4;x<=X+CW+4;x+=6)g.lineTo(x,f(x));g.lineTo(X+CW+4,90);g.closePath()};
 if(l===1){/* a few trees on the near hills */for(let i=Math.floor(X/90)-1;i<(X+CW)/90+1;i++){const r=hash(i*7+leg*3);if(r<.45)continue;const x=i*90+r*50,z=.5+r*.3;g.fillStyle=pal[3];g.globalAlpha=.9;g.beginPath();for(const[w,a,b]of[[17,2,-26],[13,-14,-40],[8,-30,-52]]){g.moveTo(x-w*z,f(x)+a*z);g.quadraticCurveTo(x,f(x)+(a+5)*z,x+w*z,f(x)+a*z);g.lineTo(x,f(x)+b*z)}g.fill();g.globalAlpha=1}}
 if(l===2){const L=PROPS[S.route[Math.min(leg,S.route.length-1)]];for(let i=Math.floor(X/118)-1;i<=(X+CW)/118+1;i++){const r=hash(i*13+5+S.n*99),x=i*118+r*62,sc=((x/(LEG/4))%1+1)%1;if(Math.abs(sc-.5)*LEG/4<132||x<0)continue;const p=L[hash(i*29+S.n)*L.length|0],b=keep('p'+p,()=>bake(PROP[p],90,90,K*.85,{oy:80,felt:1.8}));put(g,b,x,f(x)+5,0,.78+r*.3)}}
 edge();g.fillStyle=pal[2+l];g.fill();g.save();edge();g.clip();const gr=g.createLinearGradient(0,-260+l*60,0,40);gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(20,40,100,.16)');g.fillStyle=gr;g.fillRect(X-4,y0,CW+8,h);
 g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.3)';g.beginPath();for(let x=X-4;x<=X+CW+4;x+=6)g.lineTo(x,f(x)+3);g.stroke();g.lineCap='round';for(let k=0;k<(l===2?6:5);k++){g.setLineDash(l===2?[7,6]:[4,4]);g.lineDashOffset=-k*3;g.lineWidth=l===2?1.7:1.2;g.strokeStyle=l===2&&palAt(leg)[6]<.3?'rgba(70,100,160,.34)':'rgba(255,255,255,.42)';g.beginPath();const o=(l===2?11:8)+k*(l===2?17:11);for(let x=X-4;x<=X+CW+4;x+=5)g.lineTo(x,f(x)*(1)+o+Math.sin(x*.02+k)*k*.8);g.stroke()}g.setLineDash([]);g.restore();return{c,y0,h}});
/* where one piece of land is sewn to the next */
const drawStrips=(l,pos,leg)=>{const X0=pos*SPEED[l]+(cam-YARD)*(l===2?1:SPEED[l]*.6+.2)+(l<2?4000*(l+1):0),n0=Math.floor(X0/CW),n1=Math.floor((X0+viewW())/CW);for(let n=n0;n<=n1;n++){const b=strip(l,n,l===2?(n*CW>=LEGS*LEG-1?LEGS:Math.min(LEGS-1,legOf(Math.max(0,(n+.5)*CW)))):leg);G.drawImage(b.c,0,0,b.c.width,b.c.height,n*CW-X0,surf/s+b.y0,CW+1/s,b.h)}};
/* ---- sky ---- */
const skyS=i=>keep('sky'+i+W+'x'+H,()=>{const s=s0,q=.5,c=box(W*q,(surf+10)*q),g=c.getContext('2d'),p=i===9?SEA:PAL[i];g.scale(q,q);const f=g.createLinearGradient(0,0,0,surf-90*s);f.addColorStop(0,p[0]);f.addColorStop(1,p[1]);g.fillStyle=f;g.fillRect(0,0,W,surf+10);
 g.save();g.scale(s,s);g.lineCap='round';g.setLineDash([5,6]);g.lineWidth=1.3;g.strokeStyle=p[6]>.3?'rgba(190,205,255,.2)':'rgba(255,255,255,.42)';const w=W/s,h=surf/s;for(let x=-h;x<w;x+=74){g.beginPath();g.moveTo(x,0);g.lineTo(x+h,h);g.moveTo(x+h,0);g.lineTo(x,h);g.stroke()}g.setLineDash([]);
 if(p[6]>.1)for(let n=0;n<w*h/(p[6]>.3?2600:9000);n++){const x=hash(n*3+1)*w,y=hash(n*3+2)*(h-110),r=1+hash(n)*1.7;g.strokeStyle='rgba(255,246,214,.85)';g.lineWidth=1;g.beginPath();g.moveTo(x-r*1.6,y);g.lineTo(x+r*1.6,y);g.moveTo(x,y-r*1.6);g.lineTo(x,y+r*1.6);g.stroke()}g.restore();return{c}});
const sunS=k=>keep('sun'+k,()=>bake(k==='sun'?[['y',O(0,0,24)],['w',O(0,0,17),1.5,[4,3]],['#e0a84e',O(-5,-5,2.4)],['#e0a84e',O(5,-5,2.4)],['#e0a84e',O(-5,5,2.4)],['#e0a84e',O(5,5,2.4)],['#e9bb66','M-5-5L5 5M5-5L-5 5',1.6]]:[['i',O(0,0,22)],['b',O(-6,-5,2.4)],['b',O(5,-5,2.4)],['b',O(-5,6,2.4)],['b',O(6,6,2.4)],['g','M-6-5L6 6M5-5L-5 6',1.6]],56,56,K));
const cloudS=n=>keep('cl'+n,()=>bake(n===9?[['w','M-70 8q-4-26 22-30q34-18 70-4q18 4 24 14q8-10 20-12q2 12-8 18q8 4 6 14q-14 0-22-8q-14 14-50 14q-48 4-62-6z'],['i','M-52 14q20 8 46 6',2],['d',O(-44,-4,2.4)]]:[['w',['M-40 10q-14-2-10-14q4-10 16-8q4-16 22-14q14 0 18 12q14-6 22 4q10 2 8 12q-4 8-14 8z','M-30 8q-12-2-8-12q6-10 16-6q8-14 22-8q14-4 18 8q14 2 10 12q-4 6-12 6z','M-52 8q-10-4-4-12q8-8 18-4q6-12 20-10q12-10 26 0q12-4 18 6q16 0 16 10q0 10-14 10z'][n%3]],['#dfeaf6','M-26 4q18 6 40 2',1.8,[4,3]]],150,60,K*.8,{fc:'#ffffff'}));
/* ---- people and animals of the village ---- */
let cast=[],cracks=[],bits=[],drops=[],show_=null,glide=0,camT=null,camWait=0,hurrah=0;
const actor=(id,x,pet)=>({id,pet,x:x??(YARD-150+hash(id.length*77+id.charCodeAt(1)*9)*300),y:8+hash(id.charCodeAt(0)*31+id.length)*10,tx:null,t:hash(id.charCodeAt(0)+id.length*5)*4,st:'stand',f:1,hop:0,r:hash(id.length*9+id.charCodeAt(0))*99|0});
const crew=()=>{const want=[...S.folk,...S.pets,'cat'];cast=cast.filter(a=>want.includes(a.id));for(const id of want)if(!cast.some(a=>a.id===id))cast.push(actor(id,null,PETS.includes(id)||id==='cat'));cast.sort((a,b)=>a.y-b.y)};
const REST={sing:['stand','up','wave','sit'],sleep:['sit','sleep','sit','stand','sleep'],slide:['stand','wave','up','sit']};
const live=dt=>{const pulls=S.roll.filter(r=>r.t>.5).length;hurrah=Math.max(0,hurrah-dt);
 for(const a of cast){a.t-=dt;if(a.hop>0){a.hop=Math.max(0,a.hop-dt*2.1)}if(hurrah>0&&!a.hop&&a.st!=='sleep'&&Math.random()<dt*2.5)a.hop=1;
  if(a.st==='walk'){const v=(a.id==='bo'?34:a.pet?13:18)*(a.run?2:1)*dt;if(Math.abs(a.tx-a.x)<=v){a.x=a.tx;a.run=0;a.st='rest';const L=REST[S.town.sunday]||['stand','sit','wave','stand','up'];a.po=a.pet?'stand':L[Math.random()*L.length|0];a.t=a.po==='sleep'?14:3+Math.random()*7}else{a.f=a.tx<a.x?-1:1;a.x+=a.f*v}}
  else if(a.t<=0){a.st='walk';const near=Math.random()<.5;a.tx=clamp(near?YARD+(Math.random()<.5?-1:1)*(96+Math.random()*110):270+Math.random()*980,250,1270);a.t=99}}
 if(pulls&&!cast.some(a=>a.run)){const a=cast.filter(a=>!a.pet&&a.po!=='sleep').sort((p,q)=>Math.abs(p.x-YARD)-Math.abs(q.x-YARD))[Math.random()*3|0];if(a){a.st='walk';a.run=1;a.tx=YARD+(a.x<YARD?-48:48);a.t=99}}};
const drawActor=(a,dy=0)=>{const hop=a.hop>0?Math.sin(a.hop*Math.PI)*13:0,x=SX(a.x),y=surf+(a.y+dy)*s-hop*s;if(x<-60*s||x>W+60*s)return;let sp,sy=1;if(a.pet){const wob=a.st==='walk'&&!calm?Math.sin(T*7+a.r)*.05:0,cat=a.id==='cat';sp=thingS(a.id);const z=a.id==='mammoth'?1.25:cat?.72:.85,hh=a.id==='mammoth'?24:a.id==='goose'?25:a.id==='penguin'?23:a.id==='seal'?25:14;const face=(a.id==='mammoth'||a.id==='goose')?-a.f:a.f;put(G,sp,x/s,y/s-hh*z,wob,face*z,z);return}
 const po=a.st==='walk'?(calm?'stand':(T*(a.run?9:5)+a.r|0)&1?'a':'b'):a.hop>0&&hurrah>0?'up':a.po||'stand';sp=folkS(a.id,po);if(a.st!=='walk'&&!calm)sy=1+Math.sin(T*1.7+a.r)*.018;put(G,sp,x/s,y/s,0,a.f,sy)};
/* ---- houses ---- */
const plotXY=p=>{const q=PLOTS[p];return{x:q[0],y:q[1]?-21:0,z:q[1]?.84:1}};
const stacks=()=>{const o=PLOTS.map(()=>[]);o[1].push({h:'shed0',at:-9});o[2].push({h:'hall0',at:-9});S.built.forEach((b,i)=>o[b.p].push({h:b.h,at:b.at??-9,poke:b.poke,i}));return o};
const houseTop=(p,n)=>{const q=plotXY(p);return{x:q.x,y:q.y-n*52*q.z,z:q.z}};
const drawStack=(p,st,night)=>{const q=plotXY(p),x=q.x-cam;if(x*s<-90*s||x*s>W+90*s)return;st.forEach((b,i)=>{const top=i===st.length-1||T<(st[i+1].at>0?st[i+1].at+.15:0),sp=houseS(b.h,top?1:0,S.town.roofs||'plain'),y=surf/s+q.y-i*52*q.z,a=T-b.at;let z=q.z,sy=q.z,dy=0;if(b.at>0&&a<1.1&&!calm){if(a<0)return;const e=a<.35?a/.35:1;dy=-(1-e*e)*150;const w=a>.35?Math.exp(-(a-.35)*6)*Math.cos((a-.35)*22)*.16:0;sy=q.z*(1-w);z=q.z*(1+w*.8);if(a<.12)return}
  if(b.poke){const e=T-b.poke;if(e<.6){const w=Math.exp(-e*7)*Math.sin(e*24)*.09;sy*=1-w;z*=1+w}}
  put(G,sp,x,y+dy,0,z,sy);
  /* somebody is home */const H_=HOUSE[b.h];for(let j=0;j<H_.w.length;j++){const on=hash((b.i??50)*7+j*3+Math.floor(T/40+j*.3))<.3+night*1.2;if(!on||H_.w[j][1]==='shut')continue;const B=winBox(...H_.w[j]),c=H_.w[j][1]!=='hatch';G.fillStyle='#ffc766';G.globalAlpha=.92;G.beginPath();const wx=x+B[0]*z,wy=y+dy+B[1]*sy,ww=B[2]*z,wh=B[3]*sy;if(WIN[H_.w[j][1]][2]==='round')G.ellipse(wx+ww/2,wy+wh/2,ww/2,wh/2,0,0,7);else G.rect(wx,wy,ww,wh);G.fill();G.globalAlpha=1;if(c){G.strokeStyle=C.c;G.lineWidth=1.4*z;G.beginPath();G.moveTo(wx+ww/2,wy);G.lineTo(wx+ww/2,wy+wh);G.moveTo(wx,wy+wh/2);G.lineTo(wx+ww,wy+wh/2);G.stroke()}if(night>.1)glow(wx+ww/2,wy+wh/2,30,night*.5)}})};
let glowS=null;const glow=(x,y,r,a)=>{if(!glowS){glowS=box(64,64);const g=glowS.getContext('2d'),f=g.createRadialGradient(32,32,2,32,32,32);f.addColorStop(0,'rgba(255,214,130,.9)');f.addColorStop(.4,'rgba(255,190,100,.3)');f.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=f;g.fillRect(0,0,64,64)}lights.push([x,y,r,a])};
let lights=[];
/* ---- the yard: what has come, and the sign that shows what it will be ---- */
const heap=(i,n)=>{const row=[6,5,3];let r=0,k=i;while(r<2&&k>=row[r]){k-=row[r];r++}const m=Math.min(row[r],n-(i-k));return{x:YARD-4+(k-(m-1)/2)*20.5+(hash(i*7)-.5)*3,y:-11-r*18-hash(i*3)*2,q:(hash(i*5)-.5)*.6}};
const signS=(h,part,c)=>keep('sign'+h+(part*60|0)+c,()=>bake([['e','M0 0v-60',4],['c',R(-31,-110,62,62,7)],['#dbe7f3',R(-25,-104,50,50,4)],[g=>{/* stitches round the edge: orange where it is done */const L=224,n=28;g.lineCap='round';for(let i=0;i<n;i++){const at=i/n,p=at*4,e=p|0,f=(p-e)*56-28+1,d=6,[x0,y0,x1,y1]=e===0?[f,-28,f+d,-28]:e===1?[28,f,28,f+d]:e===2?[-f,28,-f-d,28]:[-28,-f,-28,-f-d];g.strokeStyle=at<part-.001?C.o:'rgba(44,59,105,.3)';g.lineWidth=at<part-.001?3.4:1.8;g.beginPath();g.moveTo(x0,y0-79);g.lineTo(x1,y1-79);g.stroke()}}],...(h?[[g=>{g.translate(0,-57);g.scale(.44,.44);g.beginPath();g.rect(-60,-110,120,112);g.clip();if(!c)g.globalAlpha=.95;pieces(g,house(h,1,'plain'))}]]:[['n','M-7-84q0-8 7-8t7 7q0 5-7 7v5M0-66v.5',4]])],66,118,K,{oy:114}));
const drawYard=()=>{const x=YARD-cam,y=surf/s;/* a blanket */const b=keep('mat',()=>bake([['l','M-66 2q66-9 132 0l10 14q-76 9-152 0z'],['c','M-58 5q58-7 116 0M-66 12q66 6 132 0',1.3,[4,3]]],160,30,K,{felt:1.8}));put(G,b,x,y+4);
 const n=S.pile.length,show=Math.min(n,14),off=n-show;for(let i=0;i<show;i++){const p=S.pile[i+off],h=heap(i,show);put(G,thingS(p[0]),h.x-cam,y+h.y+4,h.q,p[2]>2&&THINGS[p[0]][3]?.74:.68)}
 /* at sea there is nothing to build */if(S.phase==='float')return;
 const tot=need(S.built.length+S.decor.length),h=S.built.length>=MAXH?null:n?plan(S):null,sp=signS(h,filled(S)/tot,1),e=T-signT;put(G,sp,x+76,y+9,e<.5&&!calm?Math.sin(e*26)*.07*(1-e*2):0)};
let signT=-9;
/* ---- everything the village put up later ---- */
const drawDecor=night=>{const y=surf/s;const L=k=>S.decor.includes(k);if(L('lamps'))for(let x=300;x<1260;x+=118){const b=keep('dlamp',()=>bake([['n','M0 0v-44',3],['n','M0-44q0-10 10-10',2.6],['y',O(11,-49,5)]],40,64,K,{oy:58,felt:1.6}));put(G,b,x-cam+30,y+5);if(night>.1)glow(x-cam+41,y-44,46,night*.8)}
 const line=(y0,fn,step)=>{for(let x=330;x<1200;x+=step)for(let i=0;i<5;i++){const u=(i+.5)/5;fn(x+u*step-cam,y+y0+Math.sin(u*Math.PI)*15,i+x)}};
 if(L('bunting')){G.strokeStyle=C.n;G.lineWidth=1.2;for(let x=330;x<1200;x+=145){G.beginPath();G.moveTo(x-cam,y-58);G.quadraticCurveTo(x-cam+72,y-28,x-cam+145,y-58);G.stroke()}line(-58,(x,Y,i)=>{G.fillStyle=[C.c,C.t,C.l,C.d,C.i][i%5];G.beginPath();G.moveTo(x-6,Y-1);G.lineTo(x+6,Y-1);G.lineTo(x,Y+12);G.fill()},145)}
 if(L('stars'))line(-112,(x,Y,i)=>{G.fillStyle=(i+(T*1.5|0))%3?'#ffe7b0':'#fff';G.beginPath();G.arc(x,Y,2.8,0,7);G.fill();if(night>.1)glow(x,Y,20,night*.6)},190);
 if(L('snowmen'))for(const x of[330,690,1000,1180])put(G,thingS('snowman'),x-cam,y-9);
 if(L('arch')){const b=keep('arch',()=>bake([['d','M-40 0v-58q0-34 40-34t40 34v58h-9v-56q0-25-31-25t-31 25v56z'],['c',R(-31,-88,62,17,4)],['n','M-24-79h48',2.5,[5,4]]],96,110,K,{oy:100}));put(G,b,1205-cam,y+8)}
 if(L('fountain')){const b=keep('fount',()=>bake([['g','M-30 0q-2-12 8-12h44q10 0 8 12z'],['i','M0-12v-30M0-42q-18-10-20 12M0-42q18-10 20 12M0-42q-9-4-9 24M0-42q9-4 9 24',4]],70,70,K,{oy:60}));put(G,b,565-cam,y+12)}
 if(S.town.flagpic){const w=calm?0:Math.sin(T*2)*.05,b=keep('tflag'+S.town.flagpic,()=>bake([['n','M0 0v-96',3.5],['c','M2-95h44l-7 15 7 15h-44z'],[g=>{g.translate(21,-80);g.scale(.52,.52);pieces(g,DRAW[S.town.flagpic])}]],110,110,K,{ox:30,oy:102}));put(G,b,600-cam,y+5,w*.3)}};
/* ---- beside the way ---- */
const sceneS=id=>keep('sc'+id,()=>bake([...SCENE[id].p,...(SCENE[id].t||[]).map(([k,x,y,z])=>[g=>{g.translate(x,y);g.scale(z,z);pieces(g,DRAW[k])}])],260,140,K*.9,{oy:130,felt:2.2}));
const drawScenes=()=>{const X0=S.pos+(cam-YARD),w=viewW(),y0=surf/s;for(let n=Math.max(0,Math.floor(X0/(LEG/4)-1));n<LEGS*4;n++){const sx=scenePos(n)-X0;if(sx>w+150)break;if(sx<-150)continue;const leg=n/4|0;if(leg>=S.route.length)break;const d=PLACES[S.route[leg]][3][n%4],id=d[0],sc=SCENE[id],y=y0+hill(2,scenePos(n))+7,z=.82;G.save();G.translate(sx,y);if(sc.sway&&!calm)G.rotate(Math.sin(T*.8)*.02);G.scale(z,z);
  if(sc.live==='wheel'){const b=keep('whl',()=>bake([['d',O(0,0,46),4],['b','M-46 0h92M0-46v92M-32-32l64 64M32-32l-64 64',2.4],['n',O(0,0,6)]],104,104,K*.9,{felt:1.8}));const a=calm?.2:T*.16;put(G,b,0,-66,a);for(let i=0;i<8;i++){const q=a+i*Math.PI/4,x=Math.cos(q)*46,yy=-66+Math.sin(q)*46;put(G,keep('gond'+i%3,()=>bake([[['p','l','m'][i%3],'M-9 0h18q-1 11-9 11t-9-11z'],['n','M-8 0L0-10L8 0',1.4],['o',O(0,-2,3.5)]],26,28,K*.9,{felt:1.4})),x,yy+8)}}
  if(sc.live==='horses'){put(G,sceneS(id),0,0);for(let i=0;i<4;i++){const q=(calm?0:T*.5)+i*Math.PI/2,x=Math.cos(q)*56,b=keep('horse',()=>bake([['i','M-14-4q0-10 10-9h8q2-9 8-10l6 5-5 3q0 12-6 13v9h-3v-8h-10v8h-4v-8q-4 0-4-3z'],['o','M-2-13q-1-7 3-8t4 7z'],['h',O(1,-24,3.5)]],40,44,K*.9,{oy:30,felt:1.6}));if(Math.sin(q)>-.7)put(G,b,x,-22+Math.sin(T*2.4+i)*4*!calm,0,Math.sin(q)>0?1:-1,1)}}
  else put(G,sceneS(id),0,0);
  if(sc.live==='beam'&&!calm){G.globalAlpha=.25+.2*Math.sin(T);G.fillStyle=C.y;G.beginPath();G.moveTo(-8,-104);G.lineTo(-120,-132);G.lineTo(-120,-88);G.fill();G.globalAlpha=1}
  for(const[w_,x,yy,po,sz]of sc.f){if(typeof w_==='string'&&FOLK[w_]&&S.folk.includes(w_)&&sx<viewW()/2-40&&S.scene>n)continue;const r=hash(x*7+n),bob=calm?0:Math.max(0,Math.sin(T*(1.1+r)+r*9))*(po==='up'?3:1);put(G,BEAST.has(w_)?(DRAW[w_]===DRAW.cat?thingS('cat'):beastS(w_)):folkS(w_,po==='wave'?(calm||(T*1.6+r*4)%3<1.6?'wave':'stand'):po),x,yy-bob,0,sz||1)}
  if(sc.over)put(G,keep('ov'+id,()=>bake(sc.over,200,120,K*.9,{oy:110,felt:2})),0,0);G.restore()}};
/* ---- small flying things: stuffing, notes, steam ---- */
const bit=(k,x,y,o={})=>{if(bits.length<150)bits.push({k,x,y,vx:0,vy:0,g:0,t:0,d:1.4,r:3,q:Math.random()*6,w:(Math.random()-.5)*5,...o})};
const fluff=(x,y,n,v=70)=>{if(calm)n=Math.min(3,n);for(let i=0;i<n;i++){const a=Math.random()*6.3,p=v*(.3+Math.random()*.7);bit('fluff',x+Math.cos(a)*6,y+Math.sin(a)*6,{vx:Math.cos(a)*p,vy:Math.sin(a)*p-25,g:36,d:.9+Math.random()*1.1,r:2+Math.random()*4.5})}};
const NOTE=new Path2D('M-1 5a4 3 0 1 1-1-3v-13l9 3v5l-7-2.500z');
const drawBits=dt=>{for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;if(b.t>b.d){bits.splice(i,1);continue}if(b.t<0)continue;b.vx*=1-dt*1.6;b.vy=b.vy*(1-dt*1.6)+b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.q+=b.w*dt;const u=b.t/b.d,x=b.x-cam,y=surf/s+b.y;G.globalAlpha=u<.12?u/.12:1-Math.pow(u,3);
 if(b.k==='fluff'){G.fillStyle='#fff';G.beginPath();G.arc(x,y,b.r,0,7);G.arc(x+b.r*.8,y-b.r*.3,b.r*.7,0,7);G.fill()}
 else if(b.k==='steam'){G.globalAlpha*=.75;G.fillStyle='#f7fbff';G.beginPath();G.arc(x+Math.sin(b.t*2+b.q)*3,y,b.r*(1+u*1.6),0,7);G.fill()}
 else if(b.k==='note'){G.save();G.translate(x+Math.sin(b.t*3+b.q)*4,y);G.scale(1.25,1.25);G.rotate(Math.sin(b.t*3)*.2);G.fillStyle=C.c;G.strokeStyle=C.c;G.lineWidth=3;G.stroke(NOTE);G.fillStyle=C.n;G.fill(NOTE);G.restore()}
 else if(b.k==='flake'){G.fillStyle='#fff';G.beginPath();G.arc(x+Math.sin(b.t*1.3+b.q)*8,y,b.r,0,7);G.fill()}
 else if(b.k==='thing')put(G,thingS(b.v),x,y,b.q*.4,b.z||.5);
 else if(b.k==='button'){put(G,buttonS(0),x,y,b.q*2,b.z||1)}
 else if(b.k==='thread'){G.strokeStyle='#fff';G.lineWidth=1.8;G.lineCap='round';G.save();G.translate(x,y);G.rotate(b.q);G.beginPath();G.moveTo(-4,0);G.quadraticCurveTo(0,-4,4,1);G.stroke();G.restore()}
 }G.globalAlpha=1};
/* ---- creaking spots: loose buttons ---- */
const buttonS=()=>keep('btn',()=>bake([['c',O(0,0,15)],['#cfd9e8',O(0,0,10.500),2],['n',O(-3.600,-3.600,1.9)],['n',O(3.600,-3.600,1.9)],['n',O(-3.600,3.600,1.9)],['n',O(3.600,3.600,1.9)],['o','M-3.600-3.600L3.600 3.600M3.600-3.600L-3.600 3.600',1.7]],34,34,K,{felt:1.5,fc:'#8fb0d8',tick:0}));
const drawCreak=(c,z=1)=>{const x=c.x-cam,y=surf/s+c.y,a=Math.min(1,c.a/.5),full=clamp(c.a/8,0,1),w=calm?0:Math.sin(T*(3+full*9)+c.x)*(.07+full*.13);G.save();G.translate(x,y);
 /* threads have sprung already */G.strokeStyle='rgba(255,255,255,.95)';G.lineCap='round';G.lineWidth=2.4*z;for(let i=0;i<6;i++){const q=i*1.05+c.x,r0=19*z,r1=(23+full*13*(.6+.4*hash(i+c.x)))*z;G.beginPath();G.moveTo(Math.cos(q)*r0,Math.sin(q)*r0);G.lineTo(Math.cos(q+.16)*(r0+r1)/2,Math.sin(q+.16)*(r0+r1)/2);G.lineTo(Math.cos(q)*r1,Math.sin(q)*r1);G.stroke()}
 if(!calm){const p=(T*.7+c.x*.01)%1;G.globalAlpha=(1-p)*.55*a;G.lineWidth=2.5*z;G.beginPath();G.arc(0,0,(17+p*20)*z,0,7);G.stroke();G.globalAlpha=1}
 put(G,buttonS(),0,0,w,back(a)*(1+full*.07)*z);G.restore()};
/* ---- the crack: a seam that comes open, and is sewn up again ---- */
const newCrack=e=>{const p=[],n=Math.max(3,Math.round(e.len/20)),dx=Math.cos(e.ang),dy=Math.sin(e.ang);for(let i=0;i<=n;i++){const o=i===0||i===n?0:(i&1?1:-1)*(3+Math.random()*6);p.push([e.x+dx*e.len*i/n-dy*o,e.y+dy*e.len*i/n+dx*o])}cracks.push({p,len:e.len,t:0,n:e.n,g:e.giant})};
const drawCracks=dt=>{for(let i=cracks.length;i--;){const c=cracks[i],life=c.g?99:8.5;if(c.t>life){cracks.splice(i,1);continue}const head=Math.min(1,c.t*620/c.len),n=c.p.length-1,wid=(c.g?26:4.5+c.n*2.2)*(c.g?Math.min(1,c.t):c.t<2?1:Math.max(0,1-(c.t-2)/2.2)),pt=u=>{const k=Math.min(n-1,u*n|0),f=u*n-k;return[mix(c.p[k][0],c.p[k+1][0],f),mix(c.p[k][1],c.p[k+1][1],f)]},N=Math.ceil(n*2*head),L=[],Rr=[];
  const x0=c.p[0],x1=c.p[n],l=Math.hypot(x1[0]-x0[0],x1[1]-x0[1])||1,nx=-(x1[1]-x0[1])/l,ny=(x1[0]-x0[0])/l;for(let k=0;k<=N;k++){const u=head*k/N,q=pt(u),w=wid*(Math.sin(Math.PI*clamp(u/head*.94+.05,0,1))**.5)*(.75+.25*Math.sin(k*2.3));L.push([q[0]+nx*w,q[1]+ny*w]);Rr.push([q[0]-nx*w,q[1]-ny*w])}
  const Y=surf/s;if(wid>.3){G.beginPath();L.forEach((q,k)=>k?G.lineTo(q[0]-cam,Y+q[1]):G.moveTo(q[0]-cam,Y+q[1]));Rr.reverse().forEach(q=>G.lineTo(q[0]-cam,Y+q[1]));G.closePath();G.lineJoin='round';G.lineWidth=6;G.strokeStyle='#fff';G.stroke();G.fillStyle='#21356f';G.fill()}
  /* sewn up */const sew=clamp((c.t-1.9)/2.4,0,1);if(!c.g&&sew>0){G.globalAlpha=clamp((life-c.t)/2,0,1);G.strokeStyle='#fff';G.lineWidth=2;G.lineCap='round';G.beginPath();const m=Math.round(c.len/9);for(let k=0;k<m*sew;k++){const q=pt((k+.5)/m),o=k&1?5:-5;G.moveTo(q[0]-nx*5-cam,Y+q[1]-ny*5);G.lineTo(q[0]+nx*5+(x1[0]-x0[0])/l*4*(k&1?1:-1)-cam,Y+q[1]+ny*5)}G.stroke();G.globalAlpha=1}}};
/* ---- a thing on its way from the ice to the yard ---- */
const rollAt=r=>{const x0=r.x,y0=r.y,R_=(THINGS[r.k]?.[3]?26:17);if(r.t<0)return{x:x0+Math.sin(r.t*60)*1.5,y:y0,q:r.q};const end=r.d-.45,side=x0<YARD?-1:1,x1=YARD+side*52;if(r.gift&&r.t<.3)return{x:x0,y:-R_,q:0};
 if(r.t<.75){const u=r.t/.75,h=Math.min(150,60+y0*.35);return{x:mix(x0,mix(x0,x1,.12),u),y:mix(y0,-R_*.8,u)-Math.sin(u*Math.PI)*h*(1-.25*u),q:r.q+u*5*-side,z:1+Math.sin(u*Math.PI)*.16}}
 if(r.t<end){const u=(r.t-.75)/Math.max(.1,end-.75),b=Math.abs(Math.sin(u*Math.PI*3))*24*(1-u);return{x:mix(mix(x0,x1,.12),x1,u*(1.6-.6*u)),y:-R_*.8-b+6,q:r.q-side*(5+u*Math.abs(x1-x0)/26),z:1-u*.2}}
 const u=clamp((r.t-end)/.45,0,1);return{x:mix(x1,YARD,u),y:mix(-R_*.8+6,-34,u)-Math.sin(u*Math.PI)*46,q:u*4*-side,z:.8-.25*u}};
/* ---- where a press would go ---- */
let aimed=null,finger=null;
const drawAim=()=>{if(!aimed||S.phase!=='go'||!S.creaks.includes(aimed.c))return;const{c,ang,hit}=aimed,len=hit.length?Math.min(REACH,Math.hypot(hit[hit.length-1].x-c.x,hit[hit.length-1].y-c.y)+40):70,Y=surf/s;G.save();G.lineCap='round';G.setLineDash([9,8]);G.lineDashOffset=calm?0:-T*50;G.lineWidth=6;G.strokeStyle='rgba(33,53,111,.55)';G.beginPath();G.moveTo(c.x-cam+Math.cos(ang)*20,Y+c.y+Math.sin(ang)*20);G.lineTo(c.x-cam+Math.cos(ang)*len,Y+c.y+Math.sin(ang)*len);G.stroke();G.lineWidth=3.4;G.strokeStyle='#fff';G.stroke();G.restore();
 for(const i of hit){G.strokeStyle='#fff';G.lineWidth=3;G.beginPath();G.arc(i.x-cam,Y+i.y,i.r+9+(calm?0:Math.sin(T*9)*1.5),0,7);G.stroke()}};
const drawItems=()=>{const Y=surf/s,w=viewW()/zoom,hot=aimed?new Set(aimed.hit):null;for(const i of S.items){const x=i.x-cam;if(x<-60||x>w+60)continue;const u=i.a<1?ease(i.a):1,h=hot&&hot.has(i),sp=iceS(i.k),br=calm?0:Math.sin(T*.6+i.id)*.9;G.globalAlpha=u;put(G,sp,x,Y+i.y+(1-u)*26+br,i.q+(h&&!calm?Math.sin(T*24+i.id)*.05:0),(.6+.4*u)*(h?1.1:1));
  if(!h){/* under a skin of ice */G.globalAlpha=u*.2;G.strokeStyle='#fff';G.lineWidth=3;G.lineCap='round';G.beginPath();G.moveTo(x-i.r*.9,Y+i.y+br+i.r*.3);G.lineTo(x+i.r*.3,Y+i.y+br-i.r*.9);G.moveTo(x-i.r*.3,Y+i.y+br+i.r*.7);G.lineTo(x+i.r*.8,Y+i.y+br-i.r*.45);G.stroke()}}G.globalAlpha=1};
/* ---- the front of the glacier pushes the land up in folds ---- */
const drawFront=pal=>{const Y=surf/s,x0=LEN+30,w=viewW()/zoom,sh=S.pos%40;if(x0-cam>w)return;const edge=LEGS*LEG-S.pos+YARD,ly=x=>{const d=x-x0-36;return Y+150+Math.sin((x+S.pos)*.011)*7-26*Math.exp(-((d-34)**2)/420)-17*Math.exp(-((d-84)**2)/520)-9*Math.exp(-((d-136)**2)/620)};
 const draw=(a,b,c,seaS)=>{if(b<=a)return;G.beginPath();G.moveTo(a-cam,Y+620);for(let x=a;x<b;x+=8)G.lineTo(x-cam,seaS?Y+168+Math.sin(x*.05+T)*2:ly(x));G.lineTo(b-cam,seaS?Y+168:ly(b));G.lineTo(b-cam,Y+620);G.closePath();G.fillStyle=c;G.fill();G.lineCap='round';G.strokeStyle='rgba(255,255,255,.5)';G.lineWidth=1.7;for(let k=0;k<9;k++){G.setLineDash([8,7]);G.lineDashOffset=seaS?0:S.pos%15;G.beginPath();for(let x=a;x<b;x+=10)G.lineTo(x-cam,(seaS?Y+168:ly(x)*(1-k/16)+(Y+150)*k/16)+13+k*24);G.stroke()}G.setLineDash([])};
 const r=cam+w+20,e=clamp(edge,x0,r);draw(x0,e,pal[5],0);if(e<r)draw(e,r,SEA[5],1)};
/* ---- sound: made here, soft, and only after a press ---- */
let ac=null,out=null,mus=null,muted=false,barAt=0,bar=0;
const hz=n=>220*Math.pow(2,n/12),SCALE=[0,2,4,7,9,12,14,16,19,21,24,26,28];
const sound=()=>{if(demo)return;if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=muted?0:.8;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);mus=ac.createGain();mus.gain.value=.5;mus.connect(out);barAt=ac.currentTime+.3}catch(_){ac=null}}if(ac&&ac.state==='suspended'&&!hidden)ac.resume().catch(()=>{})};
const tone=(f,t,d,v,type='sine',to,slide)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(to||out);o.start(t);o.stop(t+d+.02)};
let nbuf=null;const noise=(t,d,v,f,q=1,type='bandpass')=>{if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+d)};
const ready=()=>ac&&!muted&&!demo&&!hidden&&ac.state==='running';
const pluck=(n,t,v=.16,to)=>{const f=hz(n);tone(f,t,.9,v,'triangle',to);tone(f*2,t,.35,v*.35,'sine',to)};
const play=(k,a=0)=>{if(!ready())return;const t=ac.currentTime;
 if(k==='rip'){noise(t,.16,.5,900,.7);tone(150,t,.22,.34,'sine',null,60);const n=Math.min(26,a/11|0);for(let i=0;i<n;i++){const u=t+i*11/620;noise(u,.035,.2,2300+i*90,5);tone(420+i*16,u,.04,.05,'square')}}
 if(k==='free'){pluck(SCALE[Math.min(12,3+a*2)]+3,t+.02,.24);if(a>1)pluck(SCALE[Math.min(12,5+a*2)]+3,t+.07,.14)}
 if(k==='big'){[0,4,7,12,16].forEach((n,i)=>pluck(n+3,t+.5+i*.07,.2))}
 if(k==='land')tone(130+a*20,t,.16,.2,'sine',null,80);
 if(k==='drop'){tone(300,t,.12,.12,'triangle',null,190);noise(t,.05,.08,1400)}
 if(k==='build'){tone(90,t+.32,.3,.4,'sine',null,45);noise(t+.32,.25,.25,500,.6);[0,4,7,12].forEach((n,i)=>pluck(n+3,t+.5+i*.1,.2));pluck(19,t+.95,.12)}
 if(k==='join')[7,12,16].forEach((n,i)=>pluck(n+3,t+i*.1,.16));
 if(k==='ask'){pluck(15,t,.11);pluck(10,t+.16,.11)}
 if(k==='tick')tone(660,t,.07,.09,'triangle');
 if(k==='thud'){tone(120,t,.14,.2,'sine',null,70);noise(t,.07,.1,400)}
 if(k==='hop')tone(330+a*30,t,.14,.1,'sine',null,620+a*40);
 if(k==='creak'){const o=ac.createOscillator(),g=ac.createGain(),b=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(64,t);o.frequency.linearRampToValueAtTime(92+Math.random()*20,t+.5);b.type='bandpass';b.frequency.value=520;b.Q.value=6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.12);g.gain.linearRampToValueAtTime(0,t+.55);o.connect(b);b.connect(g);g.connect(out);o.start(t);o.stop(t+.6)}
 if(k==='sea'){tone(70,t,2.4,.5,'sine',null,32);noise(t,1.8,.5,300,.5);noise(t+1.5,3,.28,900,.3);[0,4,7,11,14,16,19].forEach((n,i)=>pluck(n-2,t+2.4+i*.16,.17))}};
/* a slow tune that never quite repeats. Every house with music in it adds a player */
const CH=[[-9,0,3,7],[-5,2,7,10],[-12,0,4,9],[-7,0,5,9],[-9,3,7,12],[-2,2,5,10]].map(c=>c.map(n=>n+3));
const music=()=>{if(!ready()||ac.currentTime<barAt-1.2)return;if(barAt<ac.currentTime)barAt=ac.currentTime+.1;const n=S?S.built.filter(b=>HOUSES[b.h][1]===1).length:0,c=CH[(bar*5+(bar>>2))%CH.length],L=4.8,t=barAt,night=nightNow()>.3;
 for(const x of c.slice(0,3)){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=hz(x-(night?12:0));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+1.6);g.gain.linearRampToValueAtTime(0,t+L+.9);o.connect(g);g.connect(mus);o.start(t);o.stop(t+L+1)}
 const P=[0,3,5,6,2,4,7];for(let i=0;i<4+Math.min(4,n);i++){const q=(P[(i*3+bar)%7])/8*L;if(Math.random()<.72)pluck(c[(i+bar)%4]+12*(Math.random()<.35?1:0),t+q,.085,mus)}
 if(n>0)for(const q of[0,.5])tone(hz(c[0]-12),t+q*L,.5,.15,'triangle',mus);
 if(n>1)for(let i=0;i<8;i++)if(i%2||Math.random()<.3)tone(hz(c[3]+12),t+i*L/8,.09,.025,'square',mus);
 if(n>2)[1,2,3].forEach((k,i)=>tone(hz(c[k]+12),t+L*(.25+i*.125),1.1,.05,'sine',mus));
 if(n>4){tone(hz(c[2]+24),t+L*.75,1.6,.05,'sine',mus)}
 bar++;barAt+=L};
const setMute=v=>{muted=v;$('mute').setAttribute('aria-pressed',v);$('mute').setAttribute('aria-label',v?'Sound is off':'Sound is on');if(out)out.gain.setTargetAtTime(v?0:.8,ac.currentTime,.03);save()};
/* ---- putting it on the screen ---- */
let hidden=false,lastTouch=-9,kept=null,surprise=null,shownN=0;
const blend=()=>{if(S.phase!=='go')return{i:S.phase==='edge'?8:9,j:9,u:S.phase==='float'?1:0,a:LEGS-1+(S.phase==='float'),b:LEGS};const f=S.pos/LEG,i=Math.floor(f),u=f-i,R=S.route,w=.045;if(u>1-w&&i<LEGS-1&&R[i+1]!=null)return{i:R[i],j:R[i+1],u:ease((u-1+w)/(2*w)),a:i,b:i+1};if(u<w&&i>0)return{i:R[i-1],j:R[i],u:ease(.5+u/(2*w)),a:i-1,b:i};return{i:R[i],j:R[i],u:1,a:i,b:i}};
const palOf=i=>i===9?SEA:PAL[i];
const nightNow=()=>{const b=blend();return mix(palOf(b.i)[6],palOf(b.j)[6],b.u)};
const resize=()=>{const mid=W?cam+W/s/2:0;W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle($('pad'));top_=parseFloat(p.paddingTop)||0;low=parseFloat(p.paddingBottom)||0;dpr=Math.min(quality,devicePixelRatio||1);s0=clamp(Math.min(H/844,(H-top_-low-14)/548),.5,1.7);const k=s0*dpr;if(Math.abs(k-K)>.001||!ice){K=k;store.clear();ice=null;lip=null}else for(const q of[...store.keys()])if(q.startsWith('sky'))store.delete(q);s=s0*zoom;surf=Math.round(Math.min(H*.475,H-low-14-292*s0));cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);if(S)setCam(mid?mid-W/s/2:cam);dirty=true};
const setCam=x=>{const[b0,b1]=bounds();cam=clamp(x,b0,b1)};
const home=()=>YARD-viewW()/2+(W>H?25:0);
let dirty=true,happenT=0;
/* ---- what happens for no reason, drawn ---- */
const walkTo=(a,x,run)=>{a.st='walk';a.tx=x;a.run=run;a.t=99};
const startHappen=h=>{show_={h,t:0,d:{snail:46,geese:15,balloon:48,snow:26,washing:42,snowball:2.2,choir:11,catwalk:26,parcel:9,kite:30,whale:60,dance:12,wave:7,nap:15,star:5,mole:12,broom:16,stuck:34}[h]||10,a:null};const P=cast.filter(a=>!a.pet);
 if(h==='choir'||h==='dance')hurrah=h==='dance'?11:4;if(h==='wave')P.forEach(a=>{a.st='rest';a.po='wave';a.f=1;a.t=6});if(h==='nap')P.forEach((a,i)=>{a.st='rest';a.po=i%3?'sleep':'sit';a.t=14+i*.3});if(h==='broom')P.slice(0,5).forEach((a,i)=>{a.x=YARD-170+i*46;walkTo(a,YARD+60+i*46,0);a.po='stand'})
 ;if(h==='snowball'){const a=P.find(a=>a.id==='plim')||P[0],b=P.filter(q=>q!==a)[0];show_.p=[a,b]}if(h==='parcel')show_.x=YARD-210};
const drawHappenBack=()=>{if(!show_)return;const h=show_.h,t=show_.t,Y=surf/s,w=viewW(),u=t/show_.d;
 if(h==='geese')for(let i=0;i<7;i++){const k=(i+1)>>1,x=mix(w+40,-160,u)+k*26,y=Y-292+(i&1?-1:1)*k*13+Math.sin(t*1.3)*6,f=calm?4:Math.sin(t*8+i)*9;G.strokeStyle=C.o;G.lineWidth=4;G.lineCap='round';G.lineJoin='round';G.beginPath();G.moveTo(x-12,y-f);G.quadraticCurveTo(x-4,y-3,x,y);G.quadraticCurveTo(x+4,y-3,x+12,y-f);G.stroke();G.fillStyle=C.a;G.beginPath();G.ellipse(x-2,y+1,7,3,0,0,7);G.fill()}
 if(h==='balloon'){const b=keep('ball',()=>bake([['n','M-12-24L-9-8M12-24L9-8',1.6],['d','M0-104q40 2 40 40q-2 24-28 42h-24q-26-18-28-42q0-38 40-40z'],['p','M0-104q16 8 16 40q0 24-8 42h-16q-8-18-8-42q0-32 16-40z'],['v',R(-12,-10,24,16,3)]],96,124,K,{oy:112}));const x=mix(-60,w+60,u),y=Y-215+Math.sin(t*.5)*10;put(G,folkS(8,'wave'),x-4,y+2,0,.42);put(G,b,x,y,Math.sin(t*.6)*.03)}
 if(h==='whale'){put(G,cloudS(9),mix(w+90,-110,u),Y-300,Math.sin(t*.4)*.03)}
 if(h==='star'&&t>1.2){const q=(t-1.2)/.9;if(q<1){const x=mix(w*.85,w*.2,q),y=Y-345+q*80;G.strokeStyle='#ffe9b8';G.lineWidth=3;G.lineCap='round';G.beginPath();G.moveTo(x,y);G.lineTo(x+46*(1-q),y-15*(1-q));G.stroke()}}
 const by=x=>Y+hill(2,x+cam-YARD+S.pos)+6;
 if(h==='snail'){const x=w/2-150+u*330;put(G,thingS('snail'),x,by(x)-9,0,-.95*1,.95)}
 if(h==='mole'){const x=w/2+70,up=Math.min(1,t*1.5)*Math.min(1,(show_.d-t)*1.5),b=keep('mole',()=>bake([['e','M-13 16v-16q0-14 13-14t13 14v16z'],['h',O(0,0,4.500,3.500)],['k',O(0,-1,2)],['k',O(-6,-6,1.3)],['k',O(6,-6,1.3)],['h',O(-11,8,4)],['h',O(11,8,4)]],36,40,K));G.save();G.beginPath();G.rect(x-40,by(x)-60,80,62);G.clip();put(G,b,x,by(x)+22-up*26);G.restore();put(G,keep('molehill',()=>bake([['g','M-24 0q4-14 24-13t24 13z']],54,20,K,{oy:16})),x,by(x)+6)}
 if(h==='parcel'){const x=w/2+mix(-170,20,Math.min(1,t/5));put(G,folkS(21,t<5?((T*9|0)&1?'a':'b'):'wave'),x,by(x),0,.95);if(t<5)put(G,keep('pcl',()=>bake([['c',R(-9,-8,18,16,2)],['d','M0-8v16M-9 0h18',2]],22,22,K,{felt:1.5})),x+4,by(x)-42,0,.9);else if(t<6.2){const q=(t-5)/1.2;put(G,keep('pcl',()=>bake([['c',R(-9,-8,18,16,2)],['d','M0-8v16M-9 0h18',2]],22,22,K,{felt:1.5})),mix(x,YARD-cam,q),mix(by(x)-42,Y-20,q)-Math.sin(q*3.14)*40,q*5)}}};
const drawHappenFront=()=>{if(!show_)return;const h=show_.h,t=show_.t,Y=surf/s;
 if(h==='washing'){const a=clamp(t*2,0,1)*clamp(show_.d-t,0,1);G.globalAlpha=a;G.strokeStyle=C.n;G.lineWidth=1.5;const x0=676-cam,x1=856-cam;G.beginPath();G.moveTo(x0,Y-86);G.quadraticCurveTo((x0+x1)/2,Y-72,x1,Y-86);G.stroke();['robe','towel','toque','pillow'].forEach((k,i)=>{const q=(i+.6)/4.2;put(G,thingS(k),mix(x0,x1,q),Y-84+Math.sin(q*3.14)*7+18,calm?0:Math.sin(T*1.6+i)*.1,.68)});G.globalAlpha=1}
 if(h==='snowball'){const[a,b]=show_.p;if(b&&t<1){const x=mix(a.x,b.x,t)-cam,y=Y-26-Math.sin(t*3.14)*60;G.fillStyle='#fff';G.beginPath();G.arc(x,y,5,0,7);G.fill()}else if(b&&!show_.hit){show_.hit=1;fluff(b.x,-28,14,80);b.hop=1}}
 if(h==='catwalk'){const c=cast.find(a=>a.id==='cat'),st=stacks(),q=t/show_.d,x=mix(480,1060,q);let y=0;st.forEach((k,i)=>{const p=plotXY(i);if(k.length&&Math.abs(p.x-x)<44*p.z)y=Math.min(y,p.y-(k.length*52+24)*p.z)});if(show_.y==null)show_.y=y;show_.y=mix(show_.y,y,.12);if(c)c.hide=1;put(G,thingS('cat'),x-cam,Y+show_.y-10,0,.72)}
 if(h==='kite'){const b=cast.find(a=>a.id==='bo');if(b){const x=b.x-cam,y=Y-26,kx=x+70+Math.sin(t*.7)*34,ky=Y-236+Math.sin(t*1.1)*18;G.strokeStyle='rgba(44,59,105,.7)';G.lineWidth=1;G.beginPath();G.moveTo(x,y);G.quadraticCurveTo(x+60,y-60,kx,ky);G.stroke();put(G,keep('kite',()=>bake([['l','M0-20L14 0L0 24L-14 0z'],['d','M0-20L14 0H0z'],['d','M0 24L-14 0H0z'],['c','M0 24q8 8 0 14t0 12',1.8]],36,80,K,{oy:26})),kx,ky,.3+Math.sin(t*1.9)*.15)}}
 if(h==='stuck'){const x=700-cam;put(G,keep('spost',()=>bake([['n','M0 0v-58',4],['y',O(0,-62,6)]],20,76,K,{oy:70})),x,Y+12);put(G,folkS(6,'stand'),x-13,Y+12,.16+Math.sin(T*3)*.02)}};
const stepHappen=dt=>{if(!show_)return;show_.t+=dt;const h=show_.h,x0=cam,w=viewW();
 if(h==='snow'&&show_.t<22&&bits.length<90)for(let i=0;i<2;i++)bit('flake',x0+Math.random()*w*1.1,-surf/s-10-(show_.t<1.5?-Math.random()*surf/s:0),{vx:-14,vy:78,g:118,t:0,d:9,r:1.6+Math.random()*2.6});
 if((h==='choir'||h==='dance')&&Math.random()<dt*4){const a=cast[Math.random()*cast.length|0];if(a&&!a.pet)bit('note',a.x,-46,{vy:-26,d:2.4,g:-4})}
 if(h==='broom'&&Math.random()<dt*9){const a=cast.filter(a=>!a.pet)[Math.random()*5|0];if(a)fluff(a.x+14,2,1,24)}
 if(show_.t>show_.d){const c=cast.find(a=>a.id==='cat');if(c)c.hide=0;show_=null}};
/* what the village is, you can see from far away */
let moodT=0;const mood=dt=>{const k=kind(S);if((moodT-=dt)>0||!S.built.length)return;moodT=k?.55:1.6;const b=S.built[Math.random()*S.built.length|0],th=HOUSES[b.h][1],st=S.built.filter(q=>q.p===b.p).length+(b.p===1||b.p===2?1:0),p=houseTop(b.p,st),x=p.x+(Math.random()-.5)*50*p.z,y=p.y-26*p.z;
 if(th===0||th===3)for(let i=0;i<(k?2:1);i++)bit('steam',x,y-6,{t:-i*.3,vy:-22,g:-7,vx:5,d:3.2,r:4+Math.random()*4});if(th===1)bit('note',x,y,{vy:-20,g:-6,vx:8,d:3});if(k&&(k.t===2||k.t2===2)&&th===2&&Math.random()<.4)bit('thing',x,y,{v:'boot',vy:-70,g:95,vx:(Math.random()-.5)*50,d:1.7,w:6,z:.42});
 if(k&&(k.t===4||k.t2===4)&&th===4)fluff(x,y,2,20)};
/* ---- the sea: the front breaks off, and floats ---- */
const berg=()=>{const Y=surf/s;G.beginPath();G.moveTo(232,Y+4);let q=[232,4];[[214,40],[246,96],[226,150],[300,236],[388,290],[520,388],[690,420],[840,402],[980,330],[1100,300],[1200,226],[1262,160],[1250,96],[1286,40],[1268,4]].forEach(p=>{G.quadraticCurveTo(q[0],Y+q[1],(q[0]+p[0])/2,Y+(q[1]+p[1])/2);q=p});G.lineTo(1268,Y+4);G.closePath()};
const drawIce=()=>{const Y=surf/s,a=Math.floor((cam-60)/IW),b=Math.floor((cam+viewW())/IW);for(let n=a;n<=b;n++)G.drawImage(ice,n*IW-cam,Y+10,IW+1/s,Math.max(ID,zoom<1?ID:H/s-Y-9))};
const drawLip=(x0,x1)=>{const Y=surf/s,a=Math.floor((cam-60)/IW),b=Math.floor((cam+viewW())/IW);G.save();G.beginPath();const q=x1-cam,l=x0-cam;G.moveTo(l+14,Y-40);G.lineTo(q-16,Y-40);G.quadraticCurveTo(q+2,Y-26,q,Y+40);G.lineTo(l,Y+40);G.quadraticCurveTo(l-2,Y-26,l+14,Y-40);G.clip();for(let n=a;n<=b;n++)G.drawImage(lip,n*IW-cam,Y-30,IW+1/s,64);G.restore()};
/* afloat: poles and flags over the whole village, put up one after the other */
const drawFlags=()=>{const Y=surf/s,P=[270,510,750,990,1230],up=i=>ease(clamp((S.pt-2-i*.7)/1.2,0,1))*286;G.lineCap='round';P.forEach((x,i)=>{const h=up(i);if(h<2)return;G.strokeStyle=C.c;G.lineWidth=6;G.beginPath();G.moveTo(x-cam,Y-14);G.lineTo(x-cam,Y-h);G.stroke();G.strokeStyle=C.n;G.lineWidth=3;G.stroke();G.fillStyle='#ffc766';G.beginPath();G.arc(x-cam,Y-h-3,5,0,7);G.fill()});
 for(let i=0;i<4;i++){const u=clamp(S.pt-5.5-i*.5,0,1);if(u<=0)continue;const x0=P[i]-cam,x1=P[i+1]-cam,at=q=>[mix(x0,x1,q),Y-282+Math.sin(q*Math.PI)*34+(calm?0:Math.sin(T*1.4+q*9+i)*2)];G.strokeStyle=C.n;G.lineWidth=1.4;G.beginPath();for(let k=0;k<=20*u;k++)G.lineTo(...at(k/20));G.stroke();for(let k=0;k<9*u;k++){const[x,y]=at((k+.5)/9);G.fillStyle=[C.c,C.t,C.l,C.d,C.i][(k+i)%5];G.beginPath();G.moveTo(x-9,y);G.lineTo(x+9,y);G.lineTo(x+(calm?0:Math.sin(T*3+k)*2),y+19);G.closePath();G.fill();G.strokeStyle='#fff';G.lineWidth=1.2;G.stroke()}}};
const draw=dt=>{if(!ice){ice=iceTile();lip=lipTile()}const b=blend(),float=S.phase==='float',Y=surf/s,night=nightNow();lights=[];G.setTransform(dpr,0,0,dpr,0,0);const sa=skyS(b.i);G.drawImage(sa.c,0,0,W,surf+10);if(b.u>0&&b.j!==b.i){G.globalAlpha=b.u;G.drawImage(skyS(b.j).c,0,0,W,surf+10);G.globalAlpha=1}
 G.setTransform(dpr*s,0,0,dpr*s,0,0);const w=viewW(),top=(top_+56)/s;
 const sk=palOf(b.u>.5?b.j:b.i)[7],sx=w*.8-((S.pos/LEG)%1)*w*.32,sy=Math.max(top+34,Y-338+30*Math.sin(S.pos/900));put(G,sunS(sk),sx,sy,calm?0:Math.sin(T*.3)*.12,1/Math.max(.75,zoom));
 if(night<.4||float)for(let i=0;i<4;i++){const x=((i*371+90-T*(1.6+i*.5)-S.pos*.05)%(w+320)+w+320)%(w+320)-160;G.globalAlpha=.95-night;put(G,cloudS(i),x,Math.max(top+14,Y-352+i*29),0,.62+.13*i)}G.globalAlpha=1;
 const par=S.pos+(float?S.pt*7:0);if(float){G.fillStyle=SEA[5];G.fillRect(0,Y-60,w,H/s)}
 for(let l=0;l<2;l++){drawStrips(l,par,b.a);if(b.u>0&&b.b!==b.a){G.globalAlpha=b.u;drawStrips(l,par,b.b);G.globalAlpha=1}}
 drawStrips(2,par);if(!float||S.pt<30){const p=S.pos;S.pos=par;drawScenes();S.pos=p}drawHappenBack();
 if(!float){const e=LEGS*LEG-S.pos+YARD-cam;G.fillStyle=palOf(b.u>.5?b.j:b.i)[4];G.fillRect(0,Y+36,w,H/s);if(e<w){G.fillStyle=SEA[4];G.fillRect(Math.max(0,e),Y+36,w,H/s)}}
 G.save();if(float&&!calm){const q=Math.min(1,S.pt/6);G.translate(0,Math.sin(S.pt*.8)*5*q+(1-Math.exp(-S.pt*.8))*10*0);G.translate(750-cam,Y);G.rotate(Math.sin(S.pt*.53)*.008*q);G.translate(-(750-cam),-Y)}
 /* the far side of the street, and the back row */
 G.save();if(float){G.translate(0,-22);drawLip(262,1240);G.translate(0,22)}else{G.translate(0,-22);drawLip(-900,LEN-14);G.translate(0,22)}G.restore();
 if(float)drawFlags();const st=stacks();PLOTS.forEach((p,i)=>p[1]&&st[i].length&&drawStack(i,st[i],night));if(S.decor.includes('stars')||S.decor.includes('bunting')||1)drawDecor(night);
 /* the ice */
 if(!float)drawFront(palOf(b.u>.5?b.j:b.i));
 G.save();if(float){G.translate(-cam,0);berg();G.clip();G.translate(cam,0)}else{SNOUTclip()}drawIce();if(float&&S.pt<8){G.globalAlpha=1}drawCracks(dt);drawItems();drawAim();for(const c of S.creaks)drawCreak(c);if(S.phase==='edge')drawCreak({x:GIANT[0],y:GIANT[1],a:9},2.1);G.restore();
 if(float)drawLip(226,1274);else{drawLip(-900,LEN+4)}
 PLOTS.forEach((p,i)=>!p[1]&&st[i].length&&drawStack(i,st[i],night));
 cast.sort((a,b)=>a.y-b.y);const nearY=a=>Math.abs(a.x-YARD)<92;for(const a of cast)if(!a.hide&&nearY(a))drawActor(a,-9);drawYard();for(const a of cast)if(!a.hide&&!nearY(a))drawActor(a,0);if(surprise)put(G,thingS('snowman'),surprise-cam,Y-6);
 drawHappenFront();for(const r of S.roll){const p=rollAt(r),f=FOLK[r.k]?1:(THINGS[r.k][3]?.82:.8);put(G,thingS(r.k),p.x-cam,Y+p.y,p.q,(p.z||1)*(r.t<.3?1:mix(1,f,clamp(r.t-.3,0,1))))}
 G.restore();
 if(float){/* the water in front */const y=Y+62;G.fillStyle='rgba(62,106,180,.6)';G.fillRect(0,y,w,H/s-y);G.lineCap='round';for(let k=0;k<12;k++){const q=22+k*3,Yk=y+k*k*3.2+k*12,off=((S.pt*(6+k)+k*17-cam*.3)%(q*2)+q*2)%(q*2);G.setLineDash([6,5]);G.lineWidth=1.8;G.strokeStyle='rgba(255,255,255,'+(.75-k*.05)+')';G.beginPath();for(let x=-off-q*2;x<w+q;x+=q*2){G.moveTo(x,Yk+q*.3);G.arc(x+q,Yk+q*.3,q,Math.PI,0)}G.stroke()}G.setLineDash([]);
  const c=(S.pt%34)/7;if(S.pt>9&&c<1){const wx=w*(.16+.66*c),wy=y+52-Math.sin(c*Math.PI)*92;G.save();G.beginPath();G.rect(0,0,w,y+30);G.clip();put(G,keep('whl2',()=>bake([['o','M-46 4q2-28 36-28q34 0 44 20q8-2 12-14q-12-2-14-10q10 0 14 6q4-7 14-6q-2 10-10 12q0 26-22 32q-48 12-74-12z'],['h','M-45 6q20 14 52 8q-30 20-52-8z'],['k',O(-30,-3,2.2)],['s','M-40 4q6 4 14 2',1.6]],124,64,K)),wx,wy,-.5+c*1.1,-1,1);G.restore()}}
 drawBits(dt);
 if(night>.02){G.setTransform(1,0,0,1,0,0);G.globalCompositeOperation='multiply';const q=night*.62,m=(a)=>Math.round(mix(255,a,q));G.fillStyle=`rgb(${m(84)},${m(96)},${m(170)})`;G.fillRect(0,0,cv.width,cv.height);G.globalCompositeOperation='lighter';G.setTransform(dpr*s,0,0,dpr*s,0,0);for(const[x,y,r,a]of lights){G.globalAlpha=Math.min(1,a);G.drawImage(glowS,x-r,y-r,2*r,2*r)}G.globalAlpha=1;G.globalCompositeOperation='source-over'}
 drawHand()};
const GIANT=[1284,128];
const SNOUTclip=()=>{const Y=surf/s;G.beginPath();G.moveTo(LEN-4-cam,Y+6);G.bezierCurveTo(LEN+44-cam,Y+22,LEN+58-cam,Y+110,LEN+66-cam,Y+190);G.quadraticCurveTo(LEN+74-cam,Y+360,LEN+70-cam,Y+900);G.lineTo(-900-cam,Y+900);G.lineTo(-900-cam,Y+6);G.closePath();G.fillStyle='#e9f3fb';G.save();G.lineWidth=7;G.strokeStyle='#f7fbff';G.stroke();G.restore();G.clip()};
/* ---- a drawn hand shows a move, without words ---- */
let hand=null,handT=0;const handS=()=>keep('hand',()=>bake([['c','M-5 0v-20q0-5 4.500-5t4.500 5v13l12 3q7 2 6 9l-3 13h-20l-10-14q-2-5 2-6q3 0 4 4z'],['d','M4-7v6M10-6v6M15-4v6',1.3]],44,56,K,{ox:16,oy:30,fc:'#2c3b69',tick:0,felt:2}));
const drawHand=()=>{if(!hand)return;G.setTransform(dpr*s,0,0,dpr*s,0,0);const d=hand.down?1:0;if(d){G.strokeStyle='#fff';G.lineWidth=3;G.globalAlpha=.8;G.beginPath();G.arc(hand.x-cam,surf/s+hand.y,16+Math.sin(T*9)*2,0,7);G.stroke();G.globalAlpha=1}put(G,handS(),hand.x-cam+2,surf/s+hand.y+24+(d?0:7),-.2,1.15*(d?.94:1))};
/* ---- what the rules tell us ---- */
const onEvents=()=>{for(const e of S.ev){switch(e.k){
 case'crack':{newCrack(e);play('rip',e.len);bit('button',e.x,e.y,{vx:(Math.random()-.5)*120,vy:-170,g:420,d:1.1,w:9});for(let i=0;i<3+e.n*3;i++){const u=Math.random()*e.len;bit('thread',e.x+Math.cos(e.ang)*u,e.y+Math.sin(e.ang)*u,{t:-u/620,vx:(Math.random()-.5)*90,vy:-40-Math.random()*50,g:130,d:1.2})}if(e.n>=3){play('big');hurrah=Math.max(hurrah,1.2+e.n*.3)}break}
 case'free':{const i=e.it;setTimeout(()=>{fluff(i.x,i.y,e.of>=3?12:8);play('free',e.n)},e.w*1000);break}
 case'arrive':play('drop');signT=T;break;
 case'build':{const b=S.built[e.i];b.at=T+.25;const p=plotXY(b.p);setTimeout(()=>{fluff(p.x,p.y-b.l*52*p.z,calm?4:26,120)},600);hurrah=3.4;play('build');const x=p.x;if(!demo&&!finger&&T-lastTouch>1.2&&(SX(x)<40*s||SX(x)>W-40*s)){camT=x-viewW()/2;camWait=3.6;glide=cam}break}
 case'join':{crew();const a=cast.find(a=>a.id===e.f);if(a){a.x=e.from==='way'?YARD+viewW()*.3:e.from==='ice'?YARD:YARD-60;a.hop=1;a.st='rest';a.po='wave';a.t=6}fluff(a?a.x:YARD,-20,8,60);play('join');break}
 case'pet':crew();break;case'decor':case'party':hurrah=5;play('build');fluff(YARD,-40,24,130);break;
 case'kind':hurrah=6;play('big');break;case'ask':play('ask');break;case'happen':startHappen(e.h);break;
 case'scene':case'land':play('creak');break;
 case'edge':play('creak');camWait=0;if(T-lastTouch>2){camT=GIANT[0]-viewW()*.62;glide=cam}break;
 case'calve':{newCrack({x:GIANT[0]+20,y:0,ang:Math.PI/2+.08,len:420,n:3,giant:1});fluff(GIANT[0],60,40,190);play('sea');speak('Off it comes. We are afloat, all of us. The mayor says that this was the plan.');hurrah=14;camT=null;aimed=null;break}
 case'say':speak(e.t);break}}S.ev.length=0};
/* ---- time ---- */
let acc=0,lastF=0,slow=0,raf_=0,saveT=0;
const busy=()=>demo||finger||hand||camT!=null||bits.length||S.roll.length||cracks.some(c=>c.t<4.5)||hurrah>0||T-lastTouch<2.5||S.phase==='float'&&S.pt<12||show_&&['geese','parcel','star','snow'].includes(show_.h);
const frame=now=>{raf_=requestAnimationFrame(frame);const el=now-lastF;if(!dirty&&el<(busy()?12:40))return;lastF=now;const dt=Math.min(.1,el/1000);dirty=false;tickWorld(dt);draw(dt);
 if(busy()&&el>30&&el<200){if(++slow>90&&quality>1){slow=0;quality=Math.max(1,quality-.35);resize()}}else if(slow>0)slow-=.5};
const tickWorld=dt=>{T+=dt;acc+=dt;for(const c of cracks)c.t+=dt;if(cracks.length>24)cracks.splice(0,cracks.length-24);const look=[ux(0),ux(W)];S.reading=typeof card==='number'?card:0;while(acc>=DT){acc-=DT;step(S,look)}onEvents();live(dt);stepHappen(dt);mood(dt);music();ui(dt);
 const zt=S.phase==='float'?clamp(Math.max(W/s0/1180,.5),.5,.86)*ease(S.pt/7)+1-ease(S.pt/7):1;if(Math.abs(zt-zoom)>.0005){const c=cam+viewW()/2;zoom=zt;s=s0*zoom;setCam(mix(c,750,.03)-viewW()/2)}
 if(camT!=null){const[b0,b1]=bounds(),t=clamp(camT,b0,b1);cam+=(t-cam)*Math.min(1,dt*2.6);if(Math.abs(t-cam)<1){if(camWait>0){camWait-=dt;if(camWait<=0){camT=glide;camWait=0}}else camT=null}}
 if(demo)demoStep(dt);else hints(dt);if((saveT+=dt)>5){saveT=0;save()}};
/* ---- it plays itself until the first press ---- */
let demoN=0,dm=null;const starter=S=>{for(let n=0;n<3;n++)creak(S,[cam,cam+viewW()]);S.creaks.forEach((c,i)=>c.a=2+i*2);S.ev.length=0};
const begin=N=>{if(!S||S.n%4!==N.n%4)ice=null;S=N;cracks=[];bits=[];cast=[];show_=null;aimed=null;hand=null;hurrah=0;surprise=null;camT=null;said=[];sayT=0;{const n=$('news');n.classList.remove('on');n.hidden=true;n.textContent=''}zoom=1;s=s0;setCam(home());crew();dirty=true};
const demoStart=()=>{if(!demo){kept=S}closeAll();demo=true;const N=fresh(4711+977*(demoN++%9));begin(N);starter(S);dm={t:.3,p:0}};
const demoStep=dt=>{if(S.built.length>=2||S.T>110||S.phase!=='go'){demoStart();return}dm.t-=dt;if(dm.p===0&&dm.t<=0){let b=null,bn=0;for(const c of S.creaks)for(const i of S.items){const x=SX(i.x);if(x<34||x>W-34)continue;const a=aim(S,i.x,i.y);if(a&&a.hit.length>bn){bn=a.hit.length;b=i}}if(!b){dm.t=.4;return}if(dm.n%3===1&&S.creaks[0])b=S.creaks[0];dm.to=b;dm.n=(dm.n|0)+1;dm.from=hand?{x:hand.x,y:hand.y}:{x:b.x+60,y:b.y+90};dm.p=1;dm.t=.75}
 else if(dm.p===1){const u=ease(1-dm.t/.75);hand={x:mix(dm.from.x,dm.to.x,u),y:mix(dm.from.y,dm.to.y,u),down:0};if(dm.t<=0){dm.p=2;dm.t=.5;hand.down=1;aimed=aim(S,dm.to.x,dm.to.y)}}
 else if(dm.p===2&&dm.t<=0){tap(S,dm.to.x,dm.to.y);aimed=null;hand.down=0;dm.p=0;dm.t=1.9}};
const isNew=o=>!o||!o.T;
const demoEnd=()=>{if(!demo)return;demo=false;hand=null;aimed=null;dm=null;if(!isNew(kept)){const k=kept;kept=null;begin(k);return}/* somebody new goes on from the picture on the screen */kept=null;S.hand=0;S.best=0;save()};
/* ---- hints for somebody new ---- */
let quiet=0,slid=0;const hints=dt=>{quiet+=dt;if(finger||card){hand=null;return}
 if(S.phase==='go'&&!S.n&&S.hand<2&&quiet>2.2&&S.creaks.length){const t=(quiet-2.2)%2.6,c=S.creaks.find(c=>SX(c.x)>20&&SX(c.x)<W-20);if(c){const u=ease(t/.8);hand={x:c.x+50*(1-u),y:c.y+70*(1-u),down:t>.9&&t<1.5};return}}
 if(S.phase==='edge'&&quiet>4&&SX(GIANT[0])<W-10){const t=quiet%2.4,u=ease(t/.8);hand={x:GIANT[0]+40*(1-u),y:GIANT[1]+60*(1-u),down:t>.9&&t<1.5};return}
 if(S.phase==='go'&&!slid&&S.hand>=5&&S.hand<9&&quiet>4&&quiet<9.2&&viewW()<LEN*.8){const t=(quiet-4)%2.6,u=ease((t-.4)/1.4);hand={x:cam+viewW()*(.72-.44*u),y:120,down:t>.3&&t<1.9};return}
 hand=null};
/* ---- words and buttons ---- */
let said=[],sayT=0,card=null,pageOpen=false,tab=0,leaf=[0,0,0,0],chosen=null,sure=false;
const speak=t=>{said.push(t);if(said.length>3)said.splice(0,said.length-3);if(sayT>2.6)sayT=2.6};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
/* a small picture for a card: draws one patch in the middle */
const pic=(w,h,f)=>{const c=el('canvas'),d=Math.min(2,devicePixelRatio||1);c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(d,d);f(g,w,h,d);return c};
const fit=(g,b,w,h,d)=>{const z=Math.min(w/b.w,h/b.h);g.drawImage(b.c,(w-b.w*z)/2,(h-b.h*z)/2,b.w*z,b.h*z)};
const picThing=(k,w,h,dim)=>pic(w,h,(g,_,__,d)=>{const[a,b]=THINGBOX(k);fit(g,bake(DRAW[k],a,b,d*1.3,{felt:dim?0:2.6}),w,h);if(dim)shade(g,w,h)});
const picFolk=(f,w,h,dim)=>pic(w,h,(g,_,__,d)=>{fit(g,bake(person(LOOK[f],'stand'),44,64,d*1.5,{oy:60,felt:dim?0:2}),w,h);if(dim)shade(g,w,h)});
const picHouse=(k,w,h,dim)=>pic(w,h,(g,_,__,d)=>{fit(g,bake(house(k,1,'plain'),100,122,d,{oy:118,felt:dim?0:2.6}),w,h);if(dim)shade(g,w,h)});
const shade=(g,w,h)=>{g.globalCompositeOperation='source-in';g.fillStyle='rgba(84,112,164,.5)';g.fillRect(0,0,w,h)};
const picPlace=(i,w,h)=>pic(w,h,(g,_,__,d)=>{const p=i===9?SEA:PAL[i];g.beginPath();g.roundRect?g.roundRect(0,0,w,h,10):g.rect(0,0,w,h);g.clip();g.fillStyle=p[1];g.fillRect(0,0,w,h);g.fillStyle=p[0];g.globalAlpha=.6;g.fillRect(0,0,w,h*.45);g.globalAlpha=1;const hl=(y,c,a)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=4)g.lineTo(x,y+Math.sin(x/w*5+a)*h*.06);g.lineTo(w,h);g.fill();g.setLineDash([4,3]);g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,y+5+Math.sin(x/w*5+a)*h*.06);g.stroke();g.setLineDash([])};if(i!==9){hl(h*.42,p[2],0);hl(h*.56,p[3],2)}hl(h*.74,p[4],4);
 const z=h/120,at=(l,x,y,q,bw=90,bh=90)=>{const b=bake(l,bw,bh,d*z*q,{oy:bh-10,felt:2});g.drawImage(b.c,x+b.x*z*q,y+b.y*z*q,b.w*z*q,b.h*z*q)};if(i===9){at(DRAW.sail,w*.5,h*.72,1.1);return}const P=PROPS[i];at(PROP[P[0]],w*.2,h*.86,1);at(PROP[P[1]],w*.82,h*.88,.9);const id=PLACES[i][3][[1,1,0,2,0,0,0,1,1][i]][0],sc=SCENE[id];at([...sc.p,...(sc.over||[])],w*.5,h*.94,.78,230,130);for(const f of sc.f.slice(0,3))if(BEAST.has(f[0]))at(DRAW[f[0]],w*.5+f[1]*.78*z,h*.94+f[2]*.78*z,.78);else at(person(typeof f[0]==='number'?some(f[0]):LOOK[f[0]],f[3]),w*.5+f[1]*.78*z,h*.94+f[2]*.78*z,.78,66,82)});
const closeCard=()=>{card=null;goBack($('card'));$('card').hidden=true;dirty=true};
const goBack=b=>{if(b.contains(document.activeElement)){document.activeElement.blur();if(back_&&!back_.hidden)back_.focus({preventScroll:true})}};
const closePage=()=>{pageOpen=false;$('bar').inert=false;goBack($('book'));$('book').hidden=true;$('veil').hidden=true;dirty=true};
const closeAll=()=>{closeCard();closePage()};
const opt=(pc,w,line,f)=>{const b=el('button','opt');b.append(pc);const d=el('span','ow');d.append(el('b','',w));if(line)d.append(el('small','',line));b.append(d);b.onclick=e=>{play('tick');f()};return b};
const showAsk=()=>{const q=S.asks[0];if(!q)return;card=q.id;const c=$('card');c.replaceChildren(el('h2','',q.q));const row=el('div','opts '+(q.kind==='fork'?'wide':''));const small=Page.innerWidth<380,N=q.opts.length;
 q.opts.forEach((o,n)=>{let p;if(q.kind==='fork')p=picPlace(o.v,small?132:148,small?78:88);else if(q.kind==='house')p=picFolk(o.v,58,74);else if(q.kind==='use')p=picHouse(nextHouse(S,o.t)||HID[o.t*6],66,70);else if(q.kind==='pet')p=o.v?picThing(q.k,70,64):pic(70,64,(g,w,h,d)=>{for(const[x,y,z]of[[22,40,1],[48,42,.9],[36,20,.8]]){const b=bake([['v',R(-15,-11,30,22,3)],['c','M-6-11q6-8 12 0',2.4],['y',R(-3,-2,6,5,1)]],34,34,d);g.drawImage(b.c,x-b.w*z/2,y-b.h*z/2,b.w*z,b.h*z)}});else p=q.key==='flagpic'?picThing(o.v,56,52):q.key==='roofs'?pic(70,58,(g,w,h,d)=>fit(g,bake(house('museum',1,o.v).filter((_,i)=>i>-1),100,122,d,{oy:118}),w,h)):pic(56,58,(g,w,h,d)=>fit(g,bake(person(LOOK.bo,{sing:'up',sleep:'sleep',slide:'wave'}[o.v]),o.v==='sleep'?96:44,64,d*1.5,{oy:58}),w,h));
  row.append(opt(p,o.w,o.line,()=>{const id=q.id;closeCard();answer(S,id,n);quiet=0;onEvents();save()}))});
 c.append(row);const l=el('button','later','Not now');l.onclick=()=>{play('tick');closeCard()};c.append(l);c.hidden=false;dirty=true};
const showEnd=()=>{card='end';const c=$('card'),k=kind(S);c.replaceChildren(el('h2','',villageName(S)+' is at sea'),el('p','','It turns out that this is what everybody wanted.'),el('p','dim',`On board: ${k?k.name:'a village like no other'}, ${S.built.length} houses, ${S.folk.length} people${S.pets.length?', '+S.pets.map(p=>THINGS[p][0].toLowerCase()).join(', '):''} and the cat.`));const r=el('div','two'),a=el('button','go','Another glacier'),b=el('button','later','Just float');a.onclick=()=>{play('tick');showKeep()};b.onclick=()=>{play('tick');closeCard()};r.append(a,b);c.append(r);c.hidden=false;dirty=true};
const showKeep=()=>{card='keep';const c=$('card');c.replaceChildren(el('h2','','What comes along to the next one?'));const row=el('div','opts'),K_=keepable(S);K_.slice(0,4).forEach(o=>row.append(opt(o.t==='house'?picHouse(o.v,62,66):o.t==='folk'?picFolk(o.v,54,66):picThing(o.v,62,62),o.t==='house'?HOUSES[o.v][0]:o.t==='folk'?FOLK[o.v][0]:THINGS[o.v][0],'',()=>{closeCard();next_(o)})));if(!K_.length){c.querySelector('h2').textContent='Nothing to bring. Off we go?';const g=el('button','go','Off we go');g.onclick=()=>{play('tick');closeCard();next_(null)};row.style.justifyContent='center';row.append(g)}c.append(row);const l=el('button','later','Not yet');l.onclick=()=>{play('tick');closeCard()};c.append(l);c.hidden=false};
const next_=o=>{const N=onward(S,o,(Math.random()*2**31)|0);begin(N);starter(S);said=[];speak(villageName(S)+'. Another village, another glacier. By mistake, again.');shownN=0;save()};
const ui=dt=>{/* one line at a time, long enough to read */sayT-=dt;if(sayT<=0){const b=$('news');if(said.length&&!pageOpen){const t=said.shift();b.textContent=t;b.hidden=false;void b.offsetWidth;b.classList.add('on');sayT=3.4+t.length*.055}else if(b.classList.contains('on')){b.classList.remove('on');sayT=.5}else sayT=.1}
 const q=S.asks[0],end=S.phase==='float'&&S.pt>16,on=(q||end)&&!demo&&card==null&&!pageOpen,a=$('ask');if(a.hidden===!!on){a.hidden=!on}if(on&&a.dataset.k!==String(q?q.id:'end')){a.dataset.k=q?q.id:'end';const c=q?(q.kind==='fork'?pic(40,40,(g,w,h,d)=>fit(g,bake([['n','M0 18v-36',4],['c','M-2-17h17l6 6-6 6h-17z'],['c','M2-3h-17l-6 6 6 6h17z']],46,42,d),w,h)):q.kind==='house'?picFolk(q.opts[0].v,38,44):q.kind==='town'?picFolk('plim',38,44):picThing(q.k,42,42)):picThing('compass',40,40);a.replaceChildren(c,el('i','','?'))}
 /* nobody answers for you while you are reading */if(typeof card==='number'){const q=S.asks.find(q=>q.id===card);if(q)q.t=0}if(typeof card==='number'&&!S.asks.some(q=>q.id===card))closeCard();
 if(end&&!shownN&&!demo&&!card&&!pageOpen){shownN=1;showEnd()}
 if((wayT-=dt)<=0){wayT=2;drawWay()}};
let wayT=0;
/* the thread at the top: how far it is to the sea */
const drawWay=()=>{const c=$('way'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const x0=16,x1=w-24,y=h/2+3,P=progress(S);g.lineCap='round';g.lineWidth=3;g.setLineDash([5,6]);g.strokeStyle='rgba(44,59,105,.35)';g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();g.strokeStyle=C.o;g.beginPath();g.moveTo(x0,y);g.lineTo(mix(x0,x1-17,P),y);g.stroke();g.setLineDash([]);
 for(let i=1;i<LEGS;i++){const x=mix(x0,x1,i/LEGS);g.fillStyle=P>=i/LEGS?C.o:'#93a6c8';g.beginPath();g.arc(x,y,3.2,0,7);g.fill()}g.strokeStyle=C.d;g.lineWidth=2.4;for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<2;i++){g.moveTo(x1-1+i*8,y-3+k*7);g.arc(x1+3+i*8,y-3+k*7,4,Math.PI,0)}g.stroke()}const b=keep('mini',()=>bake([['#bfdcf3','M-15 3h30q-2 13-15 13t-15-13z'],['c',R(-7,-7,14,10,1)],['n','M-10-6L0-15L10-6z'],['o',R(-2,-3,5,6,1)]],34,36,d*1.2,{felt:1.6,tick:0}));g.drawImage(b.c,mix(x0,x1-17,P)-b.w*.45,y-b.h*.52,b.w*.9,b.h*.9)};
/* ---- the book ---- */
const TABS=['Found','People','Houses','The way'];
/* whoever goes by keys must land in what has just opened, and come back to where they were */
let back_=null;const into=b=>{const a=document.activeElement;if(!b.contains(a)){back_=a&&a.tagName==='BUTTON'?a:null}const f=b.querySelector('button[aria-pressed=true],.opt,.go,button');if(f)f.focus({preventScroll:true})};
const openPage=()=>{closeCard();pageOpen=true;chosen=null;sure=false;$('book').hidden=false;$('veil').hidden=false;drawPage();into($('book'));$('bar').inert=true};
const drawPage=()=>{const B=$('book'),A=S.album,was=[...B.querySelectorAll('button')].indexOf(document.activeElement);paintPage(B,A);if(was>=0){const l=[...B.querySelectorAll('button')],b=l[was]&&!l[was].disabled?l[was]:l[was-2]&&!l[was-2].disabled?l[was-2]:l[4];b.focus({preventScroll:true})}};
const paintPage=(B,A)=>{B.replaceChildren();const t=el('div','tabs');TABS.forEach((n,i)=>{const b=el('button','',n);b.setAttribute('aria-pressed',i===tab);b.onclick=()=>{play('tick');tab=i;chosen=null;sure=false;drawPage()};t.append(b)});const x=el('button','x','\u00d7');x.setAttribute('aria-label','Close');x.onclick=()=>{play('tick');closePage()};t.append(x);B.append(t);const body=el('div','body');B.append(body);
 if(tab===3){const r=el('div','legs');for(let i=0;i<=LEGS;i++){const p=i===LEGS?9:S.route[i],here=S.phase==='go'&&Math.floor(S.pos/LEG)===i,d=el('div','leg'+(here?' here':'')+(i<LEGS&&S.pos>=(i+1)*LEG?' past':''));d.append(p!=null?picPlace(p,74,44):pic(74,44,(g,w,h)=>{g.strokeStyle='#8298c2';g.lineWidth=2;g.setLineDash([5,4]);g.strokeRect(2,2,w-4,h-4);g.fillStyle='#6b80aa';g.font='700 22px sans-serif';g.textAlign='center';g.fillText('?',w/2,h/2+8)}),el('span','',i===LEGS?'The sea':p!=null?PLACES[p][0]:'Not yet'));r.append(d)}body.append(r);
  const k=kind(S);body.append(el('p','line',villageName(S)+(k?': '+k.name+'.':'. It could still become anything.')));if(S.gone.length)body.append(el('p','line dim','At sea: '+S.gone.slice(-2).map(g=>g.name+', '+g.kind).join('. ')+'.'));
  const b=el('button','later',sure?'Yes, begin again from nothing':'Begin again');b.onclick=()=>{if(!sure){sure=true;drawPage();return}closeAll();begin(fresh((Math.random()*2**31)|0));starter(S);save()};body.append(b);return}
 const L=[TID,FID,HID][tab],per=tab===0?15:10,n=Math.ceil(L.length/per),pg=leaf[tab]=clamp(leaf[tab],0,n-1),got=[A.things,A.folk,A.houses][tab],g=el('div','grid'),sz=clamp(Math.floor((Math.min(Page.innerWidth-20,440)-60)/5),44,68),hh=Math.round(Math.min(tab===0?sz:sz*1.2,(Page.innerHeight-top_-low-46-225)/(tab===0?3:2)-(tab?17:6)));
 L.slice(pg*per,pg*per+per).forEach(k=>{const has=!!got[k],b=el('button','cell'+(chosen===k?' on':''));b.append((tab===0?picThing:tab===1?picFolk:picHouse)(k,sz-4,Math.max(34,hh),!has));const nm=has?(tab===0?THINGS:tab===1?FOLK:HOUSES)[k][0]:'Not yet';b.setAttribute('aria-label',nm);b.onclick=()=>{play('tick');chosen=k;drawPage()};g.append(b)});body.append(g);
 const c=chosen&&got[chosen]?chosen:null,all=L.filter(k=>got[k]).length;let txt=c?(tab===0?THINGS[c][2]:tab===1?FOLK[c][0]+'. '+FOLK[c][2]:HOUSES[c][2]):chosen?(tab===0?'Still in the ice, somewhere.':tab===1?'Somebody we have not met.':'Not built yet. It depends on what you find.'):all===L.length?'That is everybody and everything. Mrs. Tack is so proud.':L.slice(pg*per,pg*per+per).some(k=>got[k])?`${all} of ${L.length}. Tap one.`:`${all} of ${L.length}. None of these yet.`;body.append(el('p','line two-lines',txt));
 const nav=el('div','nav'),a=el('button','','\u2039'),z=el('button','','\u203a');a.setAttribute('aria-label','Page before');z.setAttribute('aria-label','Next page');a.disabled=pg===0;z.disabled=pg===n-1;a.onclick=()=>{play('tick');turnPage(-1)};z.onclick=()=>{play('tick');turnPage(1)};nav.append(a,el('span','',`${pg+1} / ${n}`),z);body.append(nav)};
const turnPage=d=>{leaf[tab]+=d;chosen=null;drawPage()};
/* ---- saving ---- */
const KEY='glacier-running-late-1';
let unpressed=false;const save=()=>{if(demo||unpressed||!S)return;try{const{ev,...o}=S;localStorage.setItem(KEY,JSON.stringify({...o,cam:Math.round(cam),mute:muted?1:0,slid:slid?1:0,at:Date.now()}))}catch(_){}};
const load=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(!o)return null;muted=!!o.mute;slid=o.slid?1:0;const N=sane(o);return N&&{S:N,cam:Number.isFinite(o.cam)?o.cam:null,at:+o.at||0}}catch(_){return null}};
const pause=()=>{if(hidden)return;hidden=true;cancelAnimationFrame(raf_);raf_=0;letGo();save();if(ac)ac.suspend().catch(()=>{})};
const resume=()=>{if(!hidden)return;hidden=false;lastF=performance.now();dirty=true;if(!raf_)raf_=requestAnimationFrame(frame);if(ac&&!muted)ac.resume().catch(()=>{})};
/* ---- touch: a tap, and a slide sideways. Up and down is never ours ---- */
const letGo=()=>{finger=null;aimed=null;dirty=true};
const inIce=(x,y)=>y>surf+12*s;
const firstPress=()=>{unpressed=false;const own=demo&&!isNew(kept);if(demo)demoEnd();sound();return own};
const down=e=>{if(finger||e.button>0)return;quiet=0;lastTouch=T;camT=null;/* a finger may be on its way to the next game: only a tap or a slide counts as a press */const touch=e.pointerType!=='mouse';const own=!touch&&firstPress();if(pageOpen)return;
 finger={own,shut:card!=null,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),cam,pan:0,mouse:e.pointerType==='mouse'};try{cv.setPointerCapture(e.pointerId)}catch(_){}if(!demo&&card==null&&inIce(e.clientX,e.clientY)&&S.phase==='go')aimed=aim(S,ux(e.clientX),uy(e.clientY));dirty=true};
const move=e=>{if(!finger){if(e.pointerType==='mouse'&&!e.buttons&&!demo&&S.phase==='go'&&card==null&&!pageOpen){const was=aimed;aimed=inIce(e.clientX,e.clientY)?aim(S,ux(e.clientX),uy(e.clientY)):null;if(aimed||was){dirty=true;lastTouch=T}}return}if(e.pointerId!==finger.id)return;const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
 if(!finger.pan&&(finger.mouse?Math.abs(dy)>24:performance.now()-finger.t<250&&Math.abs(dy)>8)&&Math.abs(dy)>Math.abs(dx)){letGo();return}
 if(!finger.pan&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)){finger.pan=1;finger.x0=e.clientX;aimed=null;if(demo){firstPress();finger.cam=cam}}if(finger.pan){slid=1;lastTouch=T;setCam(finger.cam-(e.clientX-finger.x0)/s);dirty=true}};
const up=e=>{if(!finger||e.pointerId!==finger.id)return;const f=finger;finger=null;aimed=null;dirty=true;lastTouch=T;quiet=0;if(f.pan){sound();return}if(Math.abs(e.clientY-f.y)>24)return;if(firstPress()||f.own)return;if(f.shut){closeCard();return}press(f.x,f.y)};
let tooSoon=-99;const press=(px,py)=>{const x=ux(px),y=uy(py);if(S.phase==='edge'&&Math.hypot(x-GIANT[0],y-GIANT[1])<110){tap(S,0,0);onEvents();save();return}
 if(inIce(px,py)&&S.phase==='go'){const n=tap(S,x,y);if(n>0)onEvents();else{play(n?'tick':'thud');fluff(x,y,3,26);if(!n&&!S.creaks.length&&T-tooSoon>25){tooSoon=T;nudge('No button is loose just now. There will be one in a moment.')}}return}
 if(inIce(px,py)){play('thud');fluff(x,y,3,26);return}
 /* the village answers too */let b=null,bd=26;for(const a of cast){if(a.hide)continue;const h=a.id==='mammoth'?26:20,d=Math.hypot(a.x-x,(a.y-h-y)*.8);if(d<bd+(a.id==='mammoth'?14:0)){bd=d;b=a}}
 if(b){b.hop=1;b.po=b.pet?'stand':'wave';if(b.st==='walk')b.st='rest';b.t=3.5;b.f=1;play('hop',b.r%6);if(FOLK[b.id])nudge(FOLK[b.id][0]+'. '+FOLK[b.id][2]);else nudge(b.id==='cat'?'The cat. It was here before the village.':PETASK[b.id][2]);return}
 if(Math.abs(x-YARD)<66&&y>-80&&y<14||Math.abs(x-YARD-76)<34&&y>-112&&y<10){const n=need(S.built.length+S.decor.length)-filled(S),h=S.pile.length?plan(S):null;signT=T;play('tick');nudge(S.phase==='float'?'The yard. There is nothing left to build. It can wait.':S.built.length>=MAXH?'The yard. Everything is built. Now we are just showing off.':h?`It is going to be ${HOUSES[h][0].replace(/^The/,'the')}. ${n} more ${n===1?'thing':'things'}. What there is most of decides.`:'The yard. Whatever turns up most decides what they build.');return}
 const st=stacks();for(const front of[0,1])for(let p=0;p<PLOTS.length;p++){if(PLOTS[p][1]!==front||!st[p].length)continue;const q=plotXY(p);if(Math.abs(x-q.x)>44*q.z)continue;const n=Math.floor((q.y-y)/(52*q.z));if(n<0||n>st[p].length||n===st[p].length&&(q.y-y)/(52*q.z)-n>.8)continue;const h=st[p][Math.min(n,st[p].length-1)],o=h.i!=null?S.built[h.i]:null;if(o)o.poke=T;play('hop',p%5);fluff(q.x,q.y-st[p].length*52*q.z-20,4,30);nudge(h.h==='hall0'?'The town hall. It was the first mistake.':h.h==='shed0'?'The shed. Nobody has the key.':HOUSES[h.h][2]);return}
 if(Math.hypot(px-(viewW()*.8-((S.pos/LEG)%1)*viewW()*.32)*s,py-Math.max((top_+56)/s+34,surf/s-338+30*Math.sin(S.pos/900))*s)<34*s){play('hop',5);nudge(nightNow()>.1?'The moon. It is sewn on.':'The sun. It is only a button. Do not tell anybody.')}};
const nudge=t=>{said=said.slice(-1);said.unshift(t);sayT=0};
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{if(finger&&e.pointerId===finger.id)letGo()});cv.addEventListener('pointerleave',()=>{if(!finger){aimed=null;dirty=true}});cv.addEventListener('contextmenu',e=>e.preventDefault());
/* a sideways slide turns a page of the book */
let bx=null;$('book').addEventListener('pointerdown',e=>{bx=[e.clientX,e.clientY]});$('book').addEventListener('pointerup',e=>{if(!bx)return;const dx=e.clientX-bx[0],dy=e.clientY-bx[1];bx=null;if(tab<3&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){const n=Math.ceil([TID,FID,HID][tab].length/(tab?10:15)),t=leaf[tab]+(dx<0?1:-1);if(t>=0&&t<n)turnPage(dx<0?1:-1)}});$('book').addEventListener('pointercancel',()=>{bx=null});
$('veil').addEventListener('click',closePage);
const on=(id,f)=>$(id).addEventListener('click',()=>{unpressed=false;quiet=0;lastTouch=T;if(demo)demoEnd();sound();play('tick');f()});
on('open',()=>pageOpen?closePage():(tab===3&&(tab=0),openPage()));on('wayb',()=>{tab=3;openPage()});on('ask',()=>{if(S.asks.length)showAsk();else if(S.phase==='float')showEnd();else return;into($('card'))});on('mute',()=>setMute(!muted));
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;unpressed=false;const k=e.key,btn=document.activeElement&&document.activeElement.tagName==='BUTTON';if(k==='m'||k==='M'){if(demo)demoEnd();sound();setMute(!muted);return}quiet=0;lastTouch=T;if(demo&&!btn&&['ArrowLeft','ArrowRight',' ','Enter'].includes(k)){demoEnd();sound();e.preventDefault();return}
 if(k==='Escape'){if(pageOpen)closePage();else if(card!=null)closeCard();return}if(k==='ArrowLeft'||k==='ArrowRight'){const d=k==='ArrowLeft'?-1:1;if(pageOpen){const n=tab<3?Math.ceil([TID,FID,HID][tab].length/(tab?10:15)):1;if(tab<3&&leaf[tab]+d>=0&&leaf[tab]+d<n)turnPage(d)}else{camT=null;slid=1;setCam(cam+d*46)}dirty=true;e.preventDefault();return}
 if((k===' '||k==='Enter')&&!btn&&!pageOpen&&card==null){sound();if(S.phase==='edge'){tap(S,0,0);onEvents()}else{const c=S.creaks.find(c=>SX(c.x)>0&&SX(c.x)<W)||S.creaks[0];if(c){tap(S,c.x,c.y);onEvents()}}e.preventDefault()}});
addEventListener('resize',resize);addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('blur',letGo);
/* one line for whoever asks how it is going */
const story=()=>{const k=kind(S);return`${villageName(S)}, a village on a slow glacier, is ${S.phase==='float'?'at sea':'passing '+PLACES[place(S)][0].toLowerCase()+', '+Math.round(progress(S)*100)+'% of the way to the sea'}. ${S.built.length} houses, ${S.folk.length} people${k?'. It is now '+k.name:''}.`};
const bookOpen=()=>pageOpen;
/* ---- and off we go ---- */
{const L=load();S=L?L.S:fresh((Math.random()*2**31)|0);if(muted){$('mute').setAttribute('aria-pressed',true);$('mute').setAttribute('aria-label','Sound is off')}resize();if(L&&!isNew(L.S)){begin(L.S);if(L.cam!=null)setCam(L.cam);if(S.phase==='float'){shownN=S.pt>16?1:0;cracks=[]}/* away for a while: one small surprise, nothing more */if(L.at&&Date.now()-L.at>6e5){surprise=YARD-118;speak('Somebody has made a snow person. Nobody will say who.')}}else if(calm){unpressed=true;begin(S);starter(S)}else{const N=S;demoStart();kept=N}resize();lastF=performance.now();if(document.hidden)hidden=true;else raf_=requestAnimationFrame(frame)}


/* own.js */
// The Glacier Is Running Late: what the feed needs to know (see shared/page.js). A tap and a slide sideways, so a flick up or down may change games at any moment.
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true,
 // it goes on by itself: behind the book a few pictures a second, and when little moves about twenty-five
 rest:()=>pageOpen?120:busy()?0:40,
 tell:story,
 // its own loop does the tapping while "demo" is on, and puts the real save aside and back
 show:{start(){demoStart()},step(){},end(){demoEnd()}}
});

})();