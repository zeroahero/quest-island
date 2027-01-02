/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM */
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const FAM=['hearth','clean','paper','garden','work','beast','sky','odd'];
const FNAME={hearth:'Kitchen smells',clean:'Clean smells',paper:'Paper smells',garden:'Garden smells',work:'Workshop smells',beast:'Animal smells',sky:'Weather smells',odd:'Lost smells',mix:'Blends'};
/* id: name, family, price, how it moves, how it ages (-1 fades, 0 keeps, 1 ripens) */
const S={
bread:['Warm Bread','hearth',12,'slow',-1],coffee:['Coffee, Next Door','hearth',14,'puffs',-1],cinnamon:['Cinnamon','hearth',16,'curl',0],smoke:['Wood Smoke','hearth',15,'curl',1],
soap:['Green Soap','clean',17,'puffs',0],sheets:['Clean Sheets','clean',19,'slow',-1],rain:['Rain on Warm Stone','clean',22,'drift',-1],ironing:['Hot Ironing','clean',18,'curl',-1],
book:['A New Book','paper',22,'shy',-1],ink:['Spilled Ink','paper',21,'curl',0],wax:['Candle, Just Blown Out','paper',24,'sudden',0],letters:['Old Letters','paper',26,'slow',1],
rose:['Roses After Six','garden',27,'curl',-1],mint:['Stepped-On Mint','garden',25,'puffs',-1],grass:['Cut Grass','garden',24,'slow',-1],peach:['A Ripe Peach','garden',29,'shy',-1],
sawdust:['Sawdust','work',28,'puffs',0],tar:['Boat Tar','work',29,'slow',1],match:['A Struck Match','work',33,'sudden',-1],oil:['Clock Oil','work',31,'shy',0],
dog:['Wet Dog','beast',30,'curl',0],hay:['Hay','beast',31,'drift',1],horse:['Warm Horse','beast',33,'slow',0],kitten:['Top of a Kitten','beast',39,'shy',-1],
snow:['First Snow','sky',42,'drift',-1],thunder:['Thunder, Coming','sky',46,'sudden',-1],salt:['Sea Salt','sky',37,'puffs',0],morning:['Cold Morning','sky',40,'shy',-1],
bell:['A Drowned Bell','odd',62,'slow',1],amber:['Amber','odd',70,'slow',1],shell:['Inside of a Shell','odd',66,'slow',0],
breakfast:['Breakfast Someone Else Made','mix',46,0,-1,['bread','coffee']],reading:['A Rainy Day with a Book','mix',70,0,0,['book','rain']],
school:['First Day of School','mix',78,0,0,['ink','sawdust']],grandad:["Somebody's Grandfather",'mix',72,0,1,['smoke','letters']],
birthday:['After the Birthday Candles','mix',68,0,-1,['wax','cinnamon']],love:['A Love Letter, Not Sent','mix',80,0,1,['rose','ink']],
puppy:['A Dog on the Good Bed','mix',82,0,0,['dog','sheets']],storm:['A Storm, Seen from Indoors','mix',118,0,0,['thunder','salt']],
boatyard:['A Boat Not Finished Yet','mix',88,0,1,['sawdust','tar']],winter:['The Walk Home in Winter','mix',96,0,-1,['snow','smoke']],
picnic:['Nobody Working Today','mix',84,0,-1,['grass','peach']],stable:['Up Before Everyone','mix',104,0,-1,['hay','morning']],
sunday:['Sunday Best','mix',70,0,0,['soap','rose']],toy:['A Toy That Purrs','mix',102,0,0,['oil','kitten']],
light:['Someone Left a Light On','mix',0,0,0]};
for(const k in S){const a=S[k];S[k]={id:k,n:a[0],f:a[1],p:a[2],k:a[3],age:a[4],of:a[5]}}
const BASE=Object.keys(S).filter(k=>S[k].f!=='mix'),MIX=Object.keys(S).filter(k=>S[k].of);
const recipe=(a,b)=>MIX.find(k=>{const o=S[k].of;return a===o[0]&&b===o[1]||a===o[1]&&b===o[0]});
/* the seven quarters: what grows there, what they crave */
const Q=[
{n:"Bakers' Bend",src:['bread','coffee','cinnamon','smoke'],f:'hearth',want:['garden','beast'],say:'Everyone here is up at four and proud of it.'},
{n:'Laundry Lane',src:['soap','sheets','rain','ironing'],f:'clean',want:['hearth','sky'],say:'Nothing stays dry. Nothing stays secret.'},
{n:'Paper Row',src:['book','ink','wax','letters'],f:'paper',want:['hearth','garden'],say:'They whisper here, even outside.'},
{n:'Drowned Gardens',src:['rose','mint','grass','peach'],f:'garden',want:['clean','work'],say:'The gardeners row between the beds.'},
{n:"Tinkers' Lock",src:['sawdust','tar','match','oil'],f:'work',want:['paper','beast'],say:'If it is broken, it lives here.'},
{n:'Menagerie Stairs',src:['dog','hay','horse','kitten'],f:'beast',want:['garden','clean'],say:'The animals own the houses.'},
{n:'High Water',src:['snow','thunder','salt','morning'],f:'sky',want:['hearth','paper'],say:'The last street before the weather.'},
{n:'Low Water',src:[],f:'odd',want:[],say:'Only here while the canal is down.',low:1},
{n:'The Open Sea',src:[],f:'',want:[],say:'A different port each time.',sea:1}];
const HOME={};Q.forEach((q,i)=>q.src.forEach(s=>HOME[s]=i));['bell','amber','shell'].forEach(s=>HOME[s]=7);
const GATE=[0,2,5,9,14,19,25],NEED=4;
const maxQ=id=>S[id].of?Math.max(...S[id].of.map(x=>HOME[x])):HOME[id];
/* the regulars: quarter, name, [smell, what they say, what they say after] x3. The third is always a riddle */
const REG={
bram:[0,'Bram Butterley',['coffee','I have been up since three. Help.','Ah. Now I can feel my eyebrows.'],['rain','I only ever smell inside. Bring me some outside.','So that is weather. Well, well.'],['breakfast','Thirty years I made it for others. I never once woke up to it.','Somebody made this for ME. Excuse me. Flour in my eye.']],
tilda:[0,'Tilda Marsh',['cinnamon','My aunt kept a tin. I was not to touch the tin.','I have now touched the tin.'],['letters','He wrote every week. I only kept the smell. Then I lost that too.','There he is. Terrible handwriting.'],['birthday','I am turning eighty. I want the second just before the cake is cut.','And I still remember what I wished for.']],
pim:[0,'Pim, Aged Nine',['bread','I have two coins and a button.','It is still WARM!'],['match','Mum says I may not have one. So I want only the smell of one.','Fsssht! I will tell nobody.'],['puppy','I am not allowed one in my bed. Not even a wet one.','He is allowed now. In here he is.']],
gus:[0,'Gus the Lamplighter',['smoke','It gets cold on the ladder, up there.','Like a small stove in my pocket.'],['sheets','I sleep days. It never smells like bedtime.','Goodnight. It is noon. Goodnight.'],['winter','Boots crunching. Chimneys going. My own door at the end.','I can see my own window. Someone is waving.']],
wanda:[1,'Wanda Wringer',['bread','Everything here smells of clean. I miss a crumb.','I got butter on a sheet. I am so happy.'],['smoke','I air things all day. I want something that stays.','Oh, it is in my hair. Good.'],['sunday','My sister and me, scrubbed and pinned, with flowers on our hats.','She always stole the bigger flower. Every time.']],
otto:[1,'Otto Peck',['soap','I had one good bath. Nineteen years ago.','Behind the ears and everything!'],['ink','I used to be a clerk. I had blue fingers and a chair.','My chair squeaked. I had forgotten the squeak.'],['school','New shoes. Sharp pencils. A stomach full of bees.','I sat next to Edwin. I wonder about Edwin.']],
lune:[1,'Madame Lune',['ironing','My late husband had such flat shirts.','Flat as a lake. What a man.'],['rose','He brought them late, always late, when the shop was closing.','Late again, dear. Come in.'],['love','I found it in his coat. It was for me. It had no stamp.','I have written back. That has no stamp either.']],
fitch:[2,'Fitch and Daughter',['book','We sell them. We never have time to open one.','Page one! We got to page one!'],['coffee','She reads all night. I must stay up to tell her to stop.','We are both awake now. That was not the plan.'],['reading','Closed sign on the door. Drops on the glass. Chapter nine.','Do not disturb us until spring.']],
quill:[2,'Constance Quill',['ink','I have written the first line of a novel. I need the second.','"It rained." There. Two lines.'],['grass','My hero must lie down in a field. I have never met a field.','It itches! He must itch!'],['grandad','He sat by the stove with a tin of paper and told lies about whales.','They were very good lies. That is my book.']],
amos:[2,'Amos the Binder',['wax','I work late. I like the moment when I stop.','There. Day over.'],['tar','I bind books. My father tied up boats. Same knots.','Same knots. He would laugh.'],['boatyard','He never let me help. I stood in the shavings and watched her ribs go up.','She was called Amos. I never told anyone that.']],
nib:[2,'Little Nib',['cinnamon','I deliver letters. I am fast because of buns.','Bun power!'],['mint','I ran through someone\'s garden once. I would like to do it again.','Sorry about the garden!'],['picnic','A day when all the shops have their shutters down and we have fruit.','No letters today. Not one. Lie down.']],
hesper:[3,'Hesper Vale',['rose','I grow them. My nose stopped working at noon.','So THAT is what I do all day.'],['sheets','I sleep in the shed, among pots. I dream of a proper bed.','I slept nine hours and lost a glove.'],['sunday','I have mud up to here. I was once taken to church in gloves.','I even stood up straight for a minute.']],
moss:[3,'Old Moss',['mint','I trod on it when I was courting.','She married me anyway.'],['sawdust','I carved her a spoon. It took me a winter.','It was a bad spoon. She used it daily.'],['love','I wrote it with garden hands and hid it under the roses. Then it rained.','She had read it. She told me years later. The devil.']],
petra:[3,'Petra on the Raft',['peach','I float past them. I can never quite reach.','It is running down my chin!'],['tar','My raft leaks. It would be nice if it smelled as if it did not.','I feel almost dry.'],['picnic','Bare feet, somebody else\'s blanket, juice on your elbows.','I ate the last one. I would do it again.']],
sprock:[4,'Sprocket Jane',['oil','Something is squeaking and it may be me.','Quiet at last.'],['letters','I fix things people have kept. I would like to know why they keep them.','Oh. That is why.'],['toy','I made a tin cat when I was six. In my head, it was alive.','It is purring. I have checked it for a motor.']],
harl:[4,'Harl the Welder',['match','I burned my nose off in June. I want only the nice part of fire.','Ha! Hello, old enemy.'],['dog','I had one called Bucket. He slept on my boots in all weathers.','Good Bucket. Good lad.'],['boatyard','I want her the way she was before the water: all ribs and promises.','I might go and finish her now.']],
twopenny:[4,'Miss Twopenny',['sawdust','My shop sold dolls\' houses. I sold the last one.','I can hear the little doors.'],['book','I read to the dolls. They were good about it.','Once upon a time, ladies.'],['school','I taught forty years. Give me the first bell, before any of them can disappoint me.','Good morning, children. Sit. No, Edwin, sit.']],
doge:[5,'The Cat Duchess',['kitten','I remember being small and adored. Now I am only adored.','Hm. Yes. That one was me.'],['peach','My human eats them in the bath. I pretend not to care.','I still do not care. Leave the jar.'],['toy','One Christmas there was another cat. It never blinked. I respected it.','We never spoke. It was perfect.']],
farrow:[5,'Farrow the Groom',['hay','I am allergic to it. I love it. Such is my life.','Aa... aaa... thank you.'],['soap','The horse is cleaner than I am. She has remarked on it.','She let me stand next to her!'],['stable','Before the bell, when only the horses and I know it is a day.','She breathed on my hand. That was my whole childhood.']],
bo:[5,'Bo and the Dog',['dog','He is a dry dog. He wants to know what he is missing.','He has been in the canal. Thank you so much.'],['grass','He used to have a hill.','He is running. Look at his feet. He is asleep and he is running.'],['puppy','We are both too old for the stairs. The good bed is upstairs.','He made it. I made it. Do not tell the landlady.']],
brisk:[6,'Captain Brisk',['salt','I retired. The sea did not write.','She is still angry with me.'],['horse','I spent forty years on ships. I wanted to be a farmer.','Giddy-up. I said it. I finally said it.'],['storm','I want to hear her howl, and have a blanket, and a wall in between.','Blow, then! I am in my socks!']],
ysolde:[6,'Ysolde of the Light',['snow','I keep the lamp. I only see it fall. I never get to stand in it.','It is so quiet. Listen to it.'],['bread','Boats bring me fish. Only fish.','I ate the smell. Is that possible?'],['winter','A long white road, and at the end of it someone has lit the stove.','So that is what my lamp looks like from the other side.']],
knot:[6,'Knot and Knot',['morning','We get up early to disagree about the weather.','It is cold. It is NOT. It is!'],['hay','We grew up inland. One of us will not admit it.','Fine. It was a nice barn.'],['stable','We shared one coat and took turns to be warm. The cows were awake.','You had it longer. I did not. You did. I know.']],
vesna:[6,'Vesna Gale',['thunder','I collect storms. The jar keeps breaking.','Oh, this one GROWLS.'],['rose','Nothing grows up here. I have forgotten the shape of a flower.','So soft. I thought I had made that up.'],['storm','I was four. I sat on the sill in a quilt and she threw the whole sea at us.','She never got in. I was so brave.']]};
for(const k in REG){const a=REG[k];REG[k]={id:k,q:a[0],n:a[1],w:a.slice(2).map(x=>({id:x[0],ask:x[1],thx:x[2]}))}}
const REGS=Object.keys(REG);
/* what strangers say */
const ASK={hearth:['Something from a kitchen. Mine is broken.','It is cold in my house. And in my marriage.','Warm, please. I do not mind which warm.','I skipped lunch. I would like to skip it less.'],
clean:['Something clean. I have had a day.','I fell in. Twice. Help.','My mother is coming. You understand.','Something fresh. My coat has opinions.'],
paper:['Something quiet, for reading.','I am trying to look clever.','Something with pages in it.','My library closed. I did not.'],
garden:['Something green. I live over a tar shop.','I have one plant. It has died.','I want to feel like June.','For my balcony. It faces a wall.'],
work:['Something useful. My hands are bored.','I miss my uncle\'s shed.','Something that means business.','I bought a hammer. I want to deserve it.'],
beast:['Something with fur. Don\'t ask.','My landlord allows no pets. He said nothing of smells.','I miss a certain animal.','Something that is pleased to see me.'],
sky:['Something from high up.','I have been indoors since Tuesday.','A bit of weather, please. Not too much.','Something you could shout at.'],
odd:['Something nobody else has.','What have you got that is lost?','I am rich and very bored.','Bring me what the water took.']};
const YES=['Oh! That is the very one.','Oh. Oh, that is IT.','How did you know?','Do not move. I am remembering.','I had a whole street like that.'];
const OKAY=['Close to it. I like it.','Not quite, but it is nice.','Hm. That will do well.','A cousin of it. Pleasant.'];
const NOPE=['No, no. That is somebody else\'s.','Hm. No.','That makes me think of my dentist.','Not that. Never that.'];
const HIGH=['How much?!','For a smell?','I could buy a boat for that.','My ears must be broken.'];
const BYE=['Another day.','I will just breathe the air. It is free.','I think I hear my name.'];
const RIV={
whiff:{n:'Baron Whiff',say:'I buy anything. Then I sell too much of it.',act:'buy',look:'baron'},
drip:{n:'The Drip Twins',say:'We bought all the rain. ALL of it.',act:'sell',f:['clean','sky'],look:'twin'},
crumb:{n:'Old Crumb',say:'Cheap! Cheap! A little stale! Cheap!',act:'cheap',f:['hearth','paper'],look:'crumb'},
nan:{n:'Silk Nan',say:'I never sell, darling. I swap.',act:'swap',look:'nan'}};
const FEST=[{n:'Night of Open Windows',q:2,f:'hearth'},{n:'The Great Sneeze',q:1,f:'sky'},{n:'Blessing of the Cats',q:0,f:'beast'},{n:'The Washing of the Bees',q:3,f:'clean'},{n:'Feast of Lost Tools',q:4,f:'paper'},{n:'The Flower Quarrel',q:5,f:'garden'},{n:'Evening of Long Stories',q:6,f:'paper'},{n:'Hot Bun Regatta',q:1,f:'hearth'}];
const ROOM=[
{id:'shelf1',n:'A longer shelf',d:'Room for 6 jars.',c:45,slots:6},
{id:'bench',n:'Blending bench',d:'Pour two jars together. Some pairs become something new.',c:90},
{id:'lids',n:'Quick lids',d:'Half as much muck gets in.',c:180},
{id:'shelf2',n:'Upper shelf',d:'Room for 8 jars.',c:320,slots:8,after:'shelf1'},
{id:'ice',n:'Ice box',d:'Smells no longer fade overnight.',c:450},
{id:'cellar',n:'Dark cellar',d:'Smoke, letters, tar and hay ripen twice as fast.',c:600},
{id:'nose',n:'Brass nose',d:'Shows what strangers want in full color.',c:800},
{id:'lamp',n:'Bow lantern',d:'Each day is three bells longer.',c:1050},
{id:'heron',n:'Perch with heron',d:'He eats the first muck in every catch.',c:1350},
{id:'shelf3',n:'Glass gallery',d:'Room for 10 jars.',c:1700,slots:10,after:'shelf2'},
{id:'parlor',n:'Tiny parlor',d:'Word gets around: one more customer everywhere.',c:2200}];
const ORN=['A brass snail','A striped flag','A lucky onion','A paper swan','A bell with no clapper','A pink lantern','A carved nose','A string of shells','A very small piano','A stuffed eel','A moon on a stick','A golden cork'];
const PORTS=['Salt Teeth','Upper Hush','Port Almost','The Tin Harbor','Whistle Sands','Nine Umbrellas','Port Pardon','Lantern Shoals','Backwards Bay','The Soft Rocks','Old New Town','Cape Biscuit'];
function rnd(m){let t=m.rs=m.rs+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const pick=(m,a)=>a[rnd(m)*a.length|0],shuffle=(m,a)=>{for(let i=a.length;i>1;){const j=rnd(m)*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=seed=>{const m={v:1,rs:seed|0,day:1,bell:0,bells:9,coins:0,q:0,at:0,jars:[],slots:4,rooms:[],seen:{},made:{},sat:Q.map(()=>({})),good:Q.map(()=>0),wish:{},asked:{},plan:[],fest:null,next:null,gift:0,orn:[],hint:{},gold:0,sold:0,earn:0,dcoin:0,dsold:0,dheart:0,dbest:null,fine:0,caught:0,low:0,lowDone:0,fin:0,finSeen:0,first:0,night:0,tries:0,tut:0,port:null,last:null,wait:null,rivq:{}};planDay(m);return m};
const wishes=m=>{let n=0;for(const k in m.wish)n+=m.wish[k];return n};
const qWish=(m,q)=>{let n=0;for(const k in m.wish)if(REG[k].q===q)n+=m.wish[k]+(m.wish[k]>2?1:0);return n};/* a riddle solved counts double */
const isOpen=(m,q)=>q<7?wishes(m)>=GATE[q]:q===7?m.day>=4&&!m.lowDone&&lowNow(m):!!m.fin;
const openQ=m=>{let n=0;while(n<7&&wishes(m)>=GATE[n])n++;return n};
const strand=(m,q)=>Math.min(NEED,qWish(m,q)),strands=m=>{let n=0;for(let q=0;q<7;q++)if(strand(m,q)>=NEED)n++;return n};
const lowNow=m=>m.bell>=m.low&&m.bell<m.low+4;
const has=(m,r)=>m.rooms.includes(r);
const known=(m,q)=>Q[q].src;
const stockable=m=>{const n=openQ(m),a=[];for(let q=0;q<n;q++)a.push(...Q[q].src);return a};
/* does this regular have a wish that can be met with what is open? */
const wishOf=(m,r)=>{const s=m.wish[r]||0,w=REG[r].w[s];return w&&maxQ(w.id)<openQ(m)&&(s<2||has(m,'bench')||m.made[w.id])?w:null};
function newWant(m,q){/* a stranger's wish: from what the town can really offer, leaning to what this quarter craves */
 const all=stockable(m),d=wantsOf(m,q),r=rnd(m);let id;
 if(r<.42&&m.jars.length){const js=m.jars.filter(j=>!j.mud&&HOME[j.id]!==q);if(js.length)id=pick(m,js).id}
 if(!id){const c=all.filter(s=>d.includes(S[s].f));id=c.length&&rnd(m)<.72?pick(m,c):null}
 if(!id){const c=all.filter(s=>HOME[s]!==q);id=c.length?pick(m,c):pick(m,all)}
 return id}
function wantsOf(m,q){if(q===8)return m.port?m.port.want:[];const w=Q[q].want.slice();if(m.fest&&m.fest.q===q)w.unshift(m.fest.f,m.fest.f,m.fest.f);return w}
function stranger(m,q){const id=newWant(m,q),r=rnd(m),hard=clamp((m.day-3)/8,0,.75);
 return{t:'p',s:rnd(m)*1e6|0,id,see:r>hard?2:r>hard*.35?1:0,ask:rnd(m)*4|0,purse:.8+rnd(m)*.55,pat:2,done:0}}
function planQ(m,q){const st=[],src=shuffle(m,Q[q].src.slice()).slice(0,3);
 const people=[],regs=REGS.filter(r=>REG[r].q===q&&wishOf(m,r));shuffle(m,regs);regs.slice(0,m.day>5&&qWish(m,q)<NEED?3:2).forEach(r=>people.push({t:'r',r,pat:2,done:0}));
 let n=(m.day<2?2:2)+(has(m,'parlor')?1:0)-(people.length>1&&!has(m,'parlor')?1:0);while(n-->0)people.push(stranger(m,q));
 for(const k in m.rivq)if(m.rivq[k]===q)people.push(rival(m,k,q));
 shuffle(m,people);
 const op=stockable(m);
 src.forEach((id,i)=>{const s={t:'s',id,left:3,twin:null};if(m.day>2&&rnd(m)<.4){const mates=MIX.filter(k=>S[k].of.includes(id)).map(k=>S[k].of.find(x=>x!==id)).filter(x=>op.includes(x));if(mates.length)s.twin=pick(m,mates)}st.push(s);if(people.length)st.push(people.shift());if(i===2)st.push(...people)});
 return st.slice(0,8)}
function rival(m,k,q){const R=RIV[k],o={t:'v',r:k,done:0,ware:[]};if(R.act==='sell'||R.act==='cheap'){const c=R.act==='cheap'?BASE.filter(s=>S[s].f===R.f[0]||S[s].f===R.f[1]&&HOME[s]<openQ(m)+1):BASE.filter(s=>R.f.includes(S[s].f)&&HOME[s]<openQ(m)+2);shuffle(m,c);
  o.ware=c.slice(0,3).map(id=>({id,q:R.act==='cheap'?1:2,c:Math.round(S[id].p*(R.act==='cheap'?.55:1.35))}))}
 if(R.act==='swap'){const c=shuffle(m,BASE.filter(s=>HOME[s]<openQ(m)+1).concat(MIX.filter(k=>maxQ(k)<openQ(m))));o.ware=c.slice(0,3).map(id=>({id,q:2}))}return o}
function planDay(m){m.rivq={};m.plan=[];m.lowDone=0;m.low=3+(m.day*3)%6;const n=openQ(m);
 if(m.day>2){const ks=Object.keys(RIV);/* habits: the Baron follows your best day, the twins follow the rain, Crumb sits with the bakers, Nan goes where a festival is */
  if(m.day%2)m.rivq.whiff=m.last??0;else m.rivq.crumb=m.day%4?0:Math.min(2,n-1);
  if(n>1&&m.day%3===1)m.rivq.drip=rnd(m)<.6?1:Math.min(n-1,6);
  if(n>2&&m.day%3===2)m.rivq.nan=m.fest&&m.fest.q<n?m.fest.q:rnd(m)*n|0}
 for(const k in m.rivq){const q=m.rivq[k],R=RIV[k],fs=k==='whiff'?[]:R.f||[];for(const f of fs)for(const s of BASE)if(S[s].f===f)addSat(m,q,s,.8)}
 for(let q=0;q<n;q++)m.plan[q]=planQ(m,q);
 if(m.day===1){const a=m.plan[0],b={t:'s',id:'bread',left:3,twin:null};m.plan[0]=[b,{t:'g',done:0,pat:9},{t:'s',id:'coffee',left:3,twin:null},{t:'r',r:'bram',pat:2,done:0},{t:'p',s:77,id:'bread',see:2,ask:3,purse:1.1,pat:2,done:0},{t:'s',id:'cinnamon',left:3,twin:null},{t:'r',r:'tilda',pat:2,done:0}]}
 m.plan[7]=[];const odd=['bell','amber','shell'];if(m.day>=4)for(let i=0;i<3;i++)m.plan[7].push({t:'f',id:i===m.day%3?odd[(m.day/3|0)%3]:rnd(m)<.45?'coins':pick(m,stockable(m)),done:0});
 m.bell=0;m.at=0;if(m.q>=7)m.q=0;m.bells=(m.day===1?9:14)+(has(m,'lamp')?3:0);lastUp(m)}
/* with the seventh thread she comes at once, next to where you stand, or second in the row. Never more than eight stops */
function lastUp(m){const p=m.plan[0];if(m.fin||strands(m)<7||!p||p.some(s=>s.last))return 0;const i=m.q?1:m.at+1;p.splice(i,0,{t:'g',last:1,done:0,pat:9});
 if(p.length>8){let k=-1,b=-1;p.forEach((s,n)=>{const v=n===i||!m.q&&n===m.at?-1:s.done?2:s.t==='p'?1:0;if(v>=b&&v>=0){b=v;k=n}});p.splice(k,1);if(!m.q&&k<m.at)m.at--}return 1}
/* a gate opened during the day: that quarter gets its people at once */
function freshGates(m){const n=openQ(m),o=[];for(let q=0;q<n;q++)if(!m.plan[q]){m.plan[q]=planQ(m,q);o.push(q)}return o}
const stops=m=>m.plan[m.q]||[],here=m=>stops(m)[m.at];
const over=m=>m.bell>=m.bells;
function sail(m,q){if(q===m.q&&q!==8||!isOpen(m,q)||over(m))return false;m.q=q;m.at=0;m.bell++;if(q===7)m.lowDone=1;if(!q)m.at=Math.max(0,stops(m).findIndex(s=>s.last&&!s.done));
 if(q===8){const f=shuffle(m,FAM.slice(0,7));m.port={n:pick(m,PORTS.filter(p=>!m.port||p!==m.port.n)),want:f.slice(0,2),src:shuffle(m,stockable(m)).slice(0,3),hue:rnd(m)*360|0};m.sat[8]={};const st=[];m.port.src.forEach((id,i)=>{st.push({t:'s',id,left:3,twin:null},stranger(m,8));if(!i)st.push(stranger(m,8))});m.plan[8]=st}
 return true}
/* prices: what a quarter grows is cheap there, what it craves is dear, every sale fills it up a little and every night empties it */
const addSat=(m,q,id,n)=>{m.sat[q][id]=Math.min(4,(m.sat[q][id]||0)+n)};
const taste=(m,q,id)=>{const s=S[id],fs=s.of?s.of.map(x=>S[x].f):[s.f],src=q===8?(m.port?m.port.src:[]):Q[q].src,w=wantsOf(m,q);let x=1;
 if(fs.some(f=>w.includes(f)))x=1.4;if(!s.of&&src.includes(id))x=.6;if(m.fest&&m.fest.q===q&&fs.includes(m.fest.f))x=2;return x};
const satMul=(m,q,id)=>1/(1+.22*(m.sat[q][id]||0));
const QUAL=[.45,.8,1,1.3];
const ageMul=j=>{const a=S[j.id].age,n=j.age||0;return a<0?Math.max(.45,1-.16*n):a>0?Math.min(1.8,1+.14*n):1};
const worth=(m,q,j)=>S[j.id].p*taste(m,q,j.id)*satMul(m,q,j.id)*QUAL[j.q]*(j.g?2.5:1)*ageMul(j);
const goodMul=(m,q)=>1+Math.min(.3,m.good[q]*.008);
const stock=(m,j)=>{m.jars.push(j);const n=!m.seen[j.id];m.seen[j.id]=(m.seen[j.id]||0)+1;return n};

/* ---- catching: a line of air comes to the jar. g good, b muck, s a second smell, o gold, - nothing */
function stream(m,c){const id=c.id,k=c.last?'last':S[id].k,R=()=>rnd(m),h=clamp((m.day-2)/16,0,1)*.5+clamp((HOME[id]||0)/6,0,1)*.4,a=[],g=(t,l)=>a.push([t,l]),j=x=>x*(.85+R()*.3),B=x=>j(x*(1+h*.7));
 c.v={slow:.5,puffs:.62,curl:.62,sudden:1.9,drift:.44,shy:.8,last:.55}[k]*(1+h*.25);
 g('-',c.v*(c.loop?.35:.18));
 if(c.last){for(let i=0;i<7;i++){a.push(['w',.2,Q[i].src[0]]);g('-',.04);g('b',.13);g('-',.04)}}
 else if(c.first)g('g',2);
 else if(k==='slow'){g('g',j(.62));g('b',B(.24));g('g',j(.55));g('b',B(.3));g('g',j(.6));g('b',B(.3))}
 else if(k==='puffs')for(let i=0;i<5;i++){g('g',j(.3));g('-',.05);g('b',B(.15));g('-',.05)}
 else if(k==='curl'){g('g',j(.42));g('b',B(.18));g('g',j(.5));g('b',B(.24));g('g',j(.5));g('b',B(.3))}
 else if(k==='sudden'){g('-',1.2+R()*2);g('b',B(.45));g('-',.42);g('g',.62);g('-',.12);g('b',B(.5));g('-',.9+R()*1.2);g('g',.6);g('b',.6)}
 else if(k==='drift')for(let i=0;i<9;i++){g('g',j(.17));g('-',.05);if(i%3===1){g('b',B(.14));g('-',.05)}}
 else if(k==='shy'){g('g',j(.5));g('-',.06);g('b',B(.2));g('-',.06);g('g',j(.5));g('b',B(.24));g('g',j(.5))}
 if(c.twin&&!c.first){/* the second good stretch is somebody else's */let n=0;for(const x of a)if(x[0]==='g'){n++;if(k==='slow'||k==='curl'||k==='shy'?n===2:n%2===0)x[0]='s'}}
 if(c.gold){const i=a.findIndex((x,n)=>x[0]==='g'&&n>1);if(i>=0){const l=a[i][1];a.splice(i,1,['g',l*.35],['o',Math.min(.16,l*.4)],['g',l*.35])}}
 let x=c.end;c.seg=c.seg.filter(s=>s.b>c.d-2);for(const[t,l,w]of a){if(t!=='-')c.seg.push({t,a:x,b:x+l,w});x+=l}c.end=x+.25;c.loop++}
function newCatch(m){const s=here(m);if(!s||s.t!=='s'&&!(s.t==='g'&&s.last))return null;const c={id:s.id||'light',twin:s.twin,last:s.last,first:!m.first,d:0,end:0,seg:[],loop:0,g:0,b:0,s:0,w:0,ow:0,on:0,log:[],h:0,help:m.tries||0,eat:has(m,'heron')&&!s.last?1:0,lid:has(m,'lids'),done:0,gold:0};
 if(m.caught>3&&!s.last&&(rnd(m)<1/9||m.gold>=13))c.gold=1;
 stream(m,c);return c}
const total=c=>c.g+c.b+c.s+c.w;
/* one step of 1/60 s. returns what is at the mouth */
function stepCatch(m,c,open){if(c.done)return null;let v=c.v;
 if(open){c.h+=1/60;if(!c.on)c.log.push([c.d,c.d])}else c.h=Math.max(0,c.h-1/20);c.on=open;
 if(c.id&&!c.last&&S[c.id].k==='shy'&&!c.first)v*=open?Math.max(.12,1.1-c.h*.75):1;
 const dx=v/60,s=c.seg.find(s=>c.d>=s.a&&c.d<s.b);let at=s?s.t:null;c.d+=dx;
 if(open){c.log[c.log.length-1][1]=c.d;if(c.log.length>12)c.log.shift();
  if(s){if(s.t==='b'){if(s.eaten||c.eat){if(!s.eaten){s.eaten=1;c.eat=0}at='e'}else c.b+=dx*(c.lid?.5:1)}else if(s.t==='s')c.s+=dx;else if(s.t==='o'){c.g+=dx;c.ow+=dx/(s.b-s.a)}else if(s.t==='w')c.w+=dx;else c.g+=dx}}
 if(total(c)>=1){c.done=1}
 else if(c.d>=c.end-1.5)stream(m,c);
 return at}
/* what is in the jar now */
function judge(c){const t=total(c)||1,b=c.b/t,s=c.s/t;let id=c.id,mud=b,q;
 if(c.last)return{ok:b<.17+(c.help||0)*.1,b};
 if(s>.72)id=c.twin;else if(s>=.26){const r=recipe(c.id,c.twin);if(r)id=r;else mud+=.4}else mud+=s*.5;
 q=mud<.035?3:mud<.13?2:mud<.3?1:0;const j={id,q,age:0};if(!q)j.mud=1;if(c.ow>.55&&q)j.g=1;return j}
function endCatch(m,c){const j=judge(c),s=here(m);if(c.last){if(!j.ok)m.tries=(m.tries||0)+1;return j}s.left--;m.bell++;m.caught++;m.first=1;if(j.q===3)m.fine++;m.gold++;if(j.g)m.gold=0;if(S[j.id].of&&!m.made[j.id])j.isNew=1;
 if(S[j.id].of)m.made[j.id]=1;const n=!m.seen[j.id];if(m.jars.length<m.slots)stock(m,j);else{j.wait=1;m.wait=j}j.first=n;return j}
/* ---- dealing */
function offer(m,i){const s=here(m),j=m.jars[i],q=m.q;if(!s||!j||s.done)return null;
 if(s.t==='g')return{kind:'gray',love:1,limit:14,top:24};
 if(s.t==='r'){const w=wishOf(m,s.r);if(!w)return null;if(j.id===w.id&&!j.mud){const v=worth(m,q,j);return{kind:'wish',love:2,limit:v*1.8*goodMul(m,q),top:v*3.2,w}}
  s.pat--;const o=S[w.id],a=S[j.id];let h=0;if(j.mud)h=3;else if(o.of&&(o.of.includes(j.id)||a.of&&a.of.some(x=>o.of.includes(x))))h=2;else if(a.f===o.f||o.of&&o.of.some(x=>S[x].f===a.f))h=1;return{kind:'no',love:0,hint:h,gone:s.pat<=0}}
 let k=0;const a=S[j.id],w=S[s.id],wf=w.of?S[w.of[0]].f:w.f;if(j.mud)k=0;else if(j.id===s.id)k=1.65;else if(a.of&&a.of.includes(s.id))k=1.3;else if(a.f===wf)k=1;else if(a.of&&w.of&&a.of.some(x=>w.of.includes(x)))k=1;else if(a.of&&a.of.some(x=>S[x].f===wf))k=.95;else if(w.of&&w.of.includes(j.id))k=1;
 if(!k){s.pat--;return{kind:'no',love:0,hint:j.mud?3:0,gone:s.pat<=0}}
 const v=worth(m,q,j);return{kind:'sell',love:k>1.6?2:1,limit:v*k*s.purse*goodMul(m,q),top:v*3.2}}
/* how a price feels: 2 kind, 1 fair, 0 the most they will pay, -1 too much */
const feel=(o,p)=>{const r=p/o.limit;return r<=.62?2:r<=.84?1:r<=1.0001?0:-1};
function sell(m,i,o,p){const s=here(m),j=m.jars[i],f=feel(o,p),q=m.q;if(f<0){s.pat--;if(s.pat<=0&&s.t!=='g'){if(s.t==='p')s.done=2;return{ok:0,gone:1}}return{ok:0,counter:Math.max(1,Math.floor(o.limit*.86))}}
 m.jars.splice(i,1);m.coins+=p;m.earn+=p;m.dcoin+=p;m.sold++;m.dsold++;m.bell++;s.done=1;if(!m.dbest||p>m.dbest[1])m.dbest=[j.id,p];m.last=q;
 addSat(m,q,j.id,1);const fam=S[j.id].f;if(fam!=='mix')for(const b of BASE)if(b!==j.id&&S[b].f===fam)addSat(m,q,b,.25);
 const r={ok:1,f,hearts:f+(o.love>1&&o.kind==='sell'?1:0)};if(s.t==='g'){r.hearts=0;return r}
 if(o.kind==='wish'){const had=qWish(m,REG[s.r].q)>=NEED;m.wish[s.r]=(m.wish[s.r]||0)+1;delete m.asked[s.r];r.wish=1;r.thx=o.w.thx;r.strand=qWish(m,REG[s.r].q)>=NEED&&!had?1:0;r.opened=freshGates(m);r.up=lastUp(m);r.hearts+=1;if(m.wish[s.r]===2&&!has(m,'x')){const w=REG[s.r].w[2];m.hint[w.id]=1}if(m.wish[s.r]===3)r.full=1}
 m.good[q]+=r.hearts;m.dheart+=r.hearts;m.gift+=r.hearts;if(m.gift>=9){m.gift-=9;r.gift=gift(m)}return r}
/* a thank-you comes after every nine hearts, never by luck alone: only what it is varies */
function gift(m){const r=rnd(m),left=ORN.map((x,i)=>i).filter(i=>!m.orn.includes(i));
 if(left.length&&(r<.5||m.jars.length>=m.slots)){const o=pick(m,left);m.orn.push(o);return{t:'orn',o}}
 const un=MIX.filter(k=>!m.hint[k]&&!m.made[k]&&maxQ(k)<openQ(m));if(un.length&&r<.72){const k=pick(m,un);m.hint[k]=1;return{t:'hint',id:k}}
 if(r<.86&&m.jars.length<m.slots){const j={id:pick(m,stockable(m)),q:3,age:0,g:1};stock(m,j);return{t:'jar',id:j.id}}
 const c=20+m.day*6;m.coins+=c;return{t:'coins',c}}
function blend(m,i,k){const a=m.jars[i],b=m.jars[k];if(!a||!b||i===k||a.mud||b.mud)return null;const r=recipe(a.id,b.id);if(!r)return null;
 const j={id:r,q:Math.max(1,Math.min(3,Math.round((a.q+b.q)/2+.01))),age:0};if(a.g||b.g)j.g=1;m.jars=m.jars.filter((x,n)=>n!==i&&n!==k);j.isNew=!m.made[r];m.made[r]=1;stock(m,j);return j}
function deal(m,k,i){/* with a rival. k: which of theirs, i: which of ours */const s=here(m),R=RIV[s.r];if(R.act==='buy'){const j=m.jars[i];if(!j||s.n>=3)return 0;s.n=(s.n||0)+1;const c=Math.max(1,Math.round(worth(m,m.q,j)*.55));m.jars.splice(i,1);m.coins+=c;m.earn+=c;m.dcoin+=c;m.sold++;m.dsold++;if(!m.dbest||c>m.dbest[1])m.dbest=[j.id,c];addSat(m,m.q,j.id,1.5);if(s.n>=3)s.done=1;return c}
 const w=s.ware[k];if(!w)return 0;if(R.act==='swap'){if(!m.jars[i])return 0;m.jars.splice(i,1);s.done=1;m.bell++}else{if(m.coins<w.c||m.jars.length>=m.slots)return 0;m.coins-=w.c}
 s.ware[k]=null;if(s.ware.every(x=>!x))s.done=1;if(S[w.id].of)m.made[w.id]=1;stock(m,{id:w.id,q:w.q,age:0});return 1}
function find(m){const s=here(m);if(!s||s.t!=='f'||s.done)return null;if(s.id==='coins'){s.done=1;const c=15+m.day*3;m.coins+=c;return{c}}if(m.jars.length>=m.slots)return{full:1};s.done=1;const j={id:s.id,q:3,age:0};j.first=stock(m,j);return j}
const shop=m=>ROOM.filter(r=>!has(m,r.id)&&(!r.after||has(m,r.after)));
function buy(m,id){const r=ROOM.find(r=>r.id===id);if(!r||has(m,id)||m.coins<r.c||r.after&&!has(m,r.after))return false;m.coins-=r.c;m.rooms.push(id);if(r.slots)m.slots=r.slots;return true}
/* the night: things ripen or fade, the shelves of the town empty, tomorrow is drawn */
function sleep(m){for(const j of m.jars){const a=S[j.id].age;if(a<0&&has(m,'ice'))continue;j.age=(j.age||0)+(a>0&&has(m,'cellar')?2:1)}
 for(const s of m.sat)for(const k in s){s[k]*=.6;if(s[k]<.08)delete s[k]}
 m.day++;m.fest=m.next;m.next=null;if(m.day%3===2){const n=openQ(m),c=FEST.filter(f=>f.q<n&&FAM.indexOf(f.f)<n);if(c.length)m.next=pick(m,c)}
 m.dcoin=m.dsold=m.dheart=0;m.dbest=null;m.night=0;planDay(m)}
/* a save that is old, cut off or damaged becomes a game that works */
function mend(o){const b=fresh(1);if(!o||typeof o!=='object'||o.v!==1)return null;const N=(x,d,lo=0,hi=1e9)=>typeof x==='number'&&isFinite(x)?clamp(x,lo,hi):d,I=(x,d,lo,hi)=>Math.round(N(x,d,lo,hi)),m=b;
 for(const k of['bell','bells','coins','gift','gold','sold','earn','dcoin','dsold','dheart','fine','caught','low','lowDone','fin','finSeen','first','night','tries','tut'])m[k]=I(o[k],b[k]);
 m.rs=typeof o.rs==='number'?o.rs|0:7;m.day=I(o.day,1,1,9999);m.rooms=Array.isArray(o.rooms)?[...new Set(o.rooms.filter(r=>ROOM.some(x=>x.id===r)))]:[];m.slots=4;for(const r of ROOM)if(r.slots&&has(m,r.id))m.slots=Math.max(m.slots,r.slots);
 const J=j=>j&&S[j.id]&&j.id!=='light'?{id:j.id,q:I(j.q,1,0,3),age:N(j.age,0,0,99),...(j.g?{g:1}:{}),...(j.mud||j.q===0?{mud:1,q:0}:{})}:null;
 m.jars=(Array.isArray(o.jars)?o.jars:[]).map(J).filter(Boolean).slice(0,m.slots);m.wait=J(o.wait);if(m.wait&&m.jars.length<m.slots){m.jars.push(m.wait);m.wait=null}
 const D=(x,ok)=>{const r={};if(x&&typeof x==='object')for(const k in x)if(ok(k)&&N(x[k],0))r[k]=N(x[k],0);return r};
 m.seen=D(o.seen,k=>!!S[k]);m.made=D(o.made,k=>!!S[k]);m.hint=D(o.hint,k=>!!S[k]);m.wish=D(o.wish,k=>!!REG[k]);m.asked=D(o.asked,k=>!!REG[k]);for(const k in m.wish)m.wish[k]=I(m.wish[k],0,0,3);
 m.sat=Q.map((x,i)=>D(Array.isArray(o.sat)?o.sat[i]:0,k=>!!S[k]));m.good=Q.map((x,i)=>N(Array.isArray(o.good)?o.good[i]:0,0));m.orn=Array.isArray(o.orn)?[...new Set(o.orn.filter(x=>ORN[x]))]:[];
 const F=f=>f&&Q[f.q]&&f.q<7&&FAM.includes(f.f)?{n:String(f.n).slice(0,40),q:f.q,f:f.f}:null;m.fest=F(o.fest);m.next=F(o.next);m.dbest=Array.isArray(o.dbest)&&S[o.dbest[0]]?[o.dbest[0],N(o.dbest[1],1)]:null;m.last=Q[o.last]?o.last:null;
 m.port=o.port&&Array.isArray(o.port.want)&&Array.isArray(o.port.src)&&o.port.src.every(s=>S[s])&&PORTS.includes(o.port.n)?{n:o.port.n,want:o.port.want.filter(f=>FAM.includes(f)),src:o.port.src,hue:N(o.port.hue,0)}:null;
 const okS=s=>s&&(s.t==='s'&&S[s.id]&&HOME[s.id]!=null&&(!s.twin||S[s.twin])||s.t==='p'&&S[s.id]&&N(s.purse,0)>0&&typeof s.s==='number'||s.t==='r'&&REG[s.r]||s.t==='g'||s.t==='f'&&(S[s.id]||s.id==='coins')||s.t==='v'&&RIV[s.r]&&Array.isArray(s.ware)&&s.ware.every(w=>!w||S[w.id]));
 const p=Array.isArray(o.plan)?o.plan:[],n=openQ(m);let good=true;for(let q=0;q<n;q++)if(!Array.isArray(p[q])||!p[q].length||!p[q].every(okS))good=false;
 m.q=I(o.q,0,0,8);if(m.q<7&&m.q>=n||m.q===8&&(!m.port||!Array.isArray(p[8])||!p[8].every(okS))||m.q===7&&(!Array.isArray(p[7])||!p[7].length||!p[7].every(okS)))m.q=0;
 if(good){m.plan=[];for(let q=0;q<9;q++)if(Array.isArray(p[q])&&p[q].every(okS)&&(q<n||q>6))m.plan[q]=p[q];if(!m.plan[7])m.plan[7]=[]}else{const bl=m.bell;planDay(m);m.bell=Math.min(bl,m.bells)}
 m.bells=clamp(m.bells,9,17);m.bell=Math.min(m.bell,m.bells);m.at=I(o.at,0,0,Math.max(0,stops(m).length-1));lastUp(m);return m}
/* END SIM */
/* ---------- drawing */
const INK='#15352f',GOLD='#c7a050',PALE='#efdca6',ROSE='#cc8f8c',CREAM='#f7ecd6',BOT='#1f5147',MUCK='#6d6a2e';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;let g=null;
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixc=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},dark=(c,t=.3)=>mixc(c,'#12241f',t),lite=(c,t=.3)=>mixc(c,'#fff6e0',t);
const hash=n=>{let x=Math.imul(n|0,2654435761);x^=x>>>15;x=Math.imul(x,1597334677);x^=x>>>13;return(x>>>0)/4294967296};
const canv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const P=d=>{g.beginPath();let i=0;const n=d.length;while(i<n){const k=d[i++];if(k==='M')g.moveTo(d[i++],d[i++]);else if(k==='L')g.lineTo(d[i++],d[i++]);else if(k==='Q')g.quadraticCurveTo(d[i++],d[i++],d[i++],d[i++]);else if(k==='C')g.bezierCurveTo(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++]);else if(k==='Z')g.closePath()}};
const fill=c=>{g.fillStyle=c;g.fill()},line=(c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()},both=(f,w=2,c=INK)=>{fill(f);line(c,w)};
const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);fill(c)},oval=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU)},box=(x,y,w,h,r=0)=>{g.beginPath();r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const at=(x,y,s,f,r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);f();g.restore()};
/* how each smell moves: colors, form, height, wavelength, what grows on it */
const LK={bread:['#d9913f','#ffdf9e','curl',11,40,'crumb'],coffee:['#6b3f28','#d9a878','curl',7,24,'drop'],cinnamon:['#b5502c','#ffc08a','roll',9,34,'none'],smoke:['#7d7f86','#e4e0d6','wave',10,70,'puff'],
soap:['#4f9d7c','#d9f7e2','wave',6,44,'bubble'],sheets:['#9fc3dc','#ffffff','fold',9,56,'none'],rain:['#4a7fa3','#c9ecff','wave',4,26,'drop'],ironing:['#c98f9b','#fff0ee','step',7,46,'puff'],
book:['#c7a467','#fff6da','fold',8,28,'dash'],ink:['#2c3a6b','#93a6ea','wave',12,48,'blot'],wax:['#e0c15a','#fffbe0','wave',5,90,'spark'],letters:['#b0805a','#f5d9b0','roll',8,52,'dash'],
rose:['#c44b63','#ffc3cb','curl',9,46,'petal'],mint:['#3f9a62','#c8f7cf','zig',7,26,'leaf'],grass:['#6f9b34','#dff09a','wave',5,36,'blade'],peach:['#ee8f5c','#ffe0b8','curl',12,62,'leaf'],
sawdust:['#cf9d5a','#ffebc2','zig',5,16,'crumb'],tar:['#33302f','#8d8378','wave',6,64,'drop'],match:['#d8432e','#ffd76a','bolt',10,22,'spark'],oil:['#8a7a2b','#f0e08a','step',8,30,'cog'],
dog:['#8a6242','#d9b58c','hop',12,36,'tuft'],hay:['#d3b03e','#fff0a6','zig',8,40,'blade'],horse:['#7a4527','#d99c6b','hop',15,60,'tuft'],kitten:['#e6a673','#fff1dc','hop',8,24,'paw'],
snow:['#a9c6dd','#ffffff','wave',9,80,'flake'],thunder:['#57508f','#ffe98a','bolt',16,38,'spark'],salt:['#5fa8a8','#f2fffb','zig',10,48,'flake'],morning:['#e3a9b4','#dff1f7','wave',7,110,'star'],
bell:['#7d8f6a','#e5d79a','curl',14,54,'star'],amber:['#d6821f','#ffe08a','roll',12,60,'spark'],light:['#f0b93f','#fff8d2','curl',12,58,'star'],shell:['#d9a3b8','#fff3f6','roll',11,30,'bubble']};
for(const k in LK){const a=LK[k];LK[k]={c1:a[0],c2:a[1],form:a[2],a:a[3],f:a[4],orn:a[5]}}
const look=id=>LK[id]||(id==='muck'?{c1:MUCK,c2:'#b4ad4c',form:'zig',a:7,f:19,orn:'fly'}:id==='gold'?{c1:'#e3b23a',c2:'#fffbd6',form:'curl',a:9,f:30,orn:'star'}:id==='blank'?{c1:'#d8cfb8',c2:'#ffffff',form:'wave',a:8,f:50,orn:'none'}:LK.bread);
const tri=p=>{p=p-Math.floor(p);return p<.5?p*4-1:3-p*4};
function wig(l,s){const p=s/l.f,a=l.a;switch(l.form){case'curl':return[-sin(p*TAU)*a*1.35,cos(p*TAU)*a];case'roll':{const m=.5+.5*sin(p*2.1);return[-sin(p*TAU)*a*1.5*m,cos(p*TAU)*a*m]}case'wave':return[0,sin(p*TAU)*a];case'zig':return[0,tri(p)*a];case'fold':{const q=p-Math.floor(p);return[q<.82?0:-(q-.82)*50,(q<.82?q/.82*2-1:1-(q-.82)/.18*2)*a]}case'step':return[0,clamp(sin(p*TAU)*3,-1,1)*a];case'hop':return[0,(1-Math.abs(sin(p*Math.PI))*2)*a*.8];case'bolt':{const i=Math.floor(p),q=p-i,u=hash(i)*2-1,v=hash(i+1)*2-1;return[0,((i&1?1:-1)*(.5+Math.abs(u)*.5)*(1-q)+(i&1?-1:1)*(.5+Math.abs(v)*.5)*q)*a]}}return[0,0]}
/* a ribbon along a line. pts are even steps of ST; s0 is where on the smell the first point lies */
const ST=3;
function ribbon(pts,s0,id,w,o={}){const n=pts.length;if(n<3)return;const m=S[id]&&S[id].of;if(m&&id!=='light'){const wv=(sg)=>pts.map((p,i)=>{const q=pts[Math.min(n-1,i+1)],r=pts[Math.max(0,i-1)],dx=q[0]-r[0],dy=q[1]-r[1],d=Math.hypot(dx,dy)||1,a=sg*w*.62*sin((s0+i*ST)/21);return[p[0]-dy/d*a,p[1]+dx/d*a]});ribbon(wv(1),s0,m[0],w*.72,{...o,k:.5});ribbon(wv(-1),s0+40,m[1],w*.72,{...o,k:.5});return}
 const l=look(id),A=(o.k||1),L=[],R=[],C=[];let px,py;
 for(let i=0;i<n;i++){const q=pts[Math.min(n-1,i+1)],r=pts[Math.max(0,i-1)];let dx=q[0]-r[0],dy=q[1]-r[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const v=wig(l,s0+i*ST),e=Math.min(1,(i+.6)/7,(n-i-.4)/7),k=A*e*(o.am==null?1:o.am);C.push([pts[i][0]+dx*v[0]*k-dy*v[1]*k,pts[i][1]+dy*v[0]*k+dx*v[1]*k,e])}
 for(let i=0;i<n;i++){const q=C[Math.min(n-1,i+1)],r=C[Math.max(0,i-1)];let dx=q[0]-r[0],dy=q[1]-r[1];const d=Math.hypot(dx,dy)||1,h=w*.5*C[i][2]*(.72+.38*sin((s0+i*ST)/13));dx=dx/d*h;dy=dy/d*h;L.push([C[i][0]-dy,C[i][1]+dx]);R.push([C[i][0]+dy,C[i][1]-dx])}
 const c1=o.gray?'#b9b09a':l.c1,c2=o.gray?'#efe8d6':l.c2;if(o.al!=null)g.globalAlpha=o.al;g.lineJoin='round';g.lineCap='round';
 g.beginPath();g.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)g.lineTo(L[i][0],L[i][1]);for(let i=n-1;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.closePath();
 g.strokeStyle=o.edge||'#15352fcc';g.lineWidth=Math.max(1.6,w*.22);g.stroke();g.fillStyle=c1;g.fill('nonzero');
 g.beginPath();for(let i=1;i<n-1;i++)g.lineTo(C[i][0]*.7+L[i][0]*.3,C[i][1]*.7+L[i][1]*.3);g.strokeStyle=c2;g.lineWidth=w*.27;g.stroke();
 const gap=o.k?46:30;if(!o.bare)for(let i=2;i<n-2;i++){const s=s0+i*ST,j=Math.floor(s/gap);if(j===Math.floor((s-ST)/gap))continue;const h=hash(j*7+3),sd=j&1?1:-1,x=C[i][0],y=C[i][1],q=C[i+1],a=Math.atan2(q[1]-y,q[0]-x);orn(o.gray?(l.orn==='fly'?'fly':l.orn):l.orn,x-sin(a)*sd*w*.9,y+cos(a)*sd*w*.9,a,sd,w,o.gray?'#9c937d':l.c1,c2,h)}
 g.globalAlpha=1}
function orn(k,x,y,a,sd,w,c1,c2,h){const z=w*.1+.25;g.save();g.translate(x,y);g.rotate(a+(sd>0?0:Math.PI));g.scale(z,z);g.lineWidth=1.3;g.strokeStyle='#15352faa';g.fillStyle=c1;
 if(k==='leaf'){P(['M',0,-2,'Q',9,0,11,11,'Q',-1,10,0,-2,'Z']);both(c1,1.2)}else if(k==='petal'){P(['M',0,-2,'C',10,-2,10,10,2,12,'C',-6,8,-6,2,0,-2,'Z']);both(c2,1.2)}else if(k==='blade'){P(['M',-2,0,'Q',2,10,9,15,'Q',7,5,2,-1,'Z']);both(c1,1)}
 else if(k==='crumb'){dot(2,3+h*4,2.6,c1);dot(-5,6,1.6,c2)}else if(k==='drop'){P(['M',0,0,'Q',5,7,0,11,'Q',-5,7,0,0,'Z']);both(c2,1.1)}else if(k==='bubble'){oval(0,6,4+h*2,4+h*2);both(c2+'88',1.2,c1);dot(-1.4,4.4,1.1,'#fff')}
 else if(k==='flake'){g.strokeStyle=c1;g.lineWidth=1.8;g.beginPath();for(let i=0;i<3;i++){const b=i*1.047+h;g.moveTo(cos(b)*6,6+sin(b)*6);g.lineTo(-cos(b)*6,6-sin(b)*6)}g.stroke();dot(0,6,1.6,'#fff')}
 else if(k==='spark'||k==='star'){g.beginPath();for(let i=0;i<8;i++){const b=i*TAU/8+h,r=i&1?1.8:k==='star'?5.4:7;g.lineTo(cos(b)*r,6+sin(b)*r)}g.closePath();both(c2,1)}
 else if(k==='dash'){g.strokeStyle='#15352f99';g.lineWidth=1.6;g.beginPath();for(let i=0;i<3;i++){g.moveTo(-5+i*4,3+i*2.4);g.lineTo(-2+i*4,3+i*2.4)}g.stroke()}else if(k==='puff'){dot(0,5,3.8,c2);dot(4,7,2.8,c2)}
 else if(k==='tuft'){g.strokeStyle=c1;g.lineWidth=2.2;g.beginPath();for(let i=-1;i<2;i++){g.moveTo(i*3,-1);g.lineTo(i*4+2,7)}g.stroke()}else if(k==='paw'){dot(0,5,3,c1);dot(-4,9,1.4,c1);dot(0,10.4,1.4,c1);dot(4,9,1.4,c1)}
 else if(k==='cog'){g.beginPath();for(let i=0;i<16;i++){const b=i*TAU/16,r=(i>>1)&1?5.6:4;g.lineTo(cos(b)*r,6+sin(b)*r)}g.closePath();both(c2,1);dot(0,6,1.4,INK)}else if(k==='blot'){dot(0,5,3,c1);dot(4,9,1.5,c1)}
 else if(k==='fly'){dot(0,7,2,'#2b2a18');g.fillStyle='#ffffffaa';oval(-2,5,2.4,1.2,.6);g.fill();oval(2,5,2.4,1.2,-.6);g.fill()}
 g.restore()}
const even=(f,len)=>{/* even steps along a function of 0..1 */const o=[];let L=0,p=f(0);o.push(p);const N=90;let need=ST;for(let i=1;i<=N;i++){const q=f(i/N);let d=Math.hypot(q[0]-p[0],q[1]-p[1]);while(d>=need){const k=need/d;p=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];o.push(p);d-=need;need=ST}need-=d;p=q}return o};
/* a short ribbon in a ring or on a line, for labels */
function swirl(id,x,y,r,t,w,o){const p=[],n=Math.floor(TAU*r*.86/ST);for(let i=0;i<=n;i++){const a=-2.3+i*ST/r;p.push([x+cos(a)*r,y+sin(a)*r])}ribbon(p,t*14,id,w,o)}
function strip(id,x,y,len,w,t=0,o){const p=[];for(let i=0;i*ST<=len;i++)p.push([x+i*ST,y+sin(i*.07+1)*3]);ribbon(p,t,id,w,o)}

/* small pictures of where a smell comes from, in a box of 40 */
const IC={
bread(){P(['M',-17,8,'C',-22,-4,-12,-12,0,-12,'C',12,-12,22,-4,17,8,'Q',0,13,-17,8,'Z']);both('#d9913f');for(const x of[-9,0,9]){P(['M',x-4,-7,'Q',x+2,-3,x+3,3]);line('#ffe2a8',2.4)}},
coffee(){box(-13,-6,22,18,6);both('#f7ecd6');P(['M',9,-2,'C',18,-4,18,8,9,7]);line(INK,3);oval(-2,-6,11,3.4);both('#5b3320',1.6);oval(-2,14,17,3);both(ROSE,1.6)},
cinnamon(){for(const[x,r]of[[-6,-.5],[3,-.3],[9,-.1]]){g.save();g.translate(x,2);g.rotate(r);box(-4,-15,8,30,3);both('#a9562f',1.8);oval(0,-13,2,1.6);line('#ffc08a',1.4);g.restore()}P(['M',-14,3,'Q',2,9,15,0]);line('#c44b63',3)},
smoke(){box(-8,0,16,15,1);both('#a8604b');box(-11,-4,22,6,2);both('#8d4b39');for(const[x,y,r]of[[1,-9,4],[6,-14,5],[-1,-17,3.6]]){oval(x,y,r,r);both('#d8d4cb',1.4)}},
soap(){box(-15,-3,30,15,7);both('#69b392');box(-9,1,18,7,3);line('#d9f7e2',1.6);for(const[x,y,r]of[[-6,-9,5],[4,-11,6.5],[12,-7,3.5]]){oval(x,y,r,r);both('#eefcf6cc',1.4)}},
sheets(){P(['M',-20,-12,'Q',0,-8,20,-12]);line(INK,2);P(['M',-14,-11,'L',14,-11,'Q',11,2,15,14,'Q',6,9,0,14,'Q',-6,9,-13,14,'Q',-10,0,-14,-11,'Z']);both('#fbfbf6');P(['M',-5,-8,'Q',-3,2,-6,10]);line('#a9c3d3',1.6);P(['M',6,-8,'Q',4,2,7,10]);line('#a9c3d3',1.6)},
rain(){P(['M',-13,-2,'C',-20,-3,-17,-13,-9,-11,'C',-6,-20,9,-19,10,-10,'C',19,-11,19,-1,12,-2,'Z']);both('#8fb0c6');for(const x of[-8,0,8]){P(['M',x,2,'L',x-3,9]);line('#4a7fa3',2.6)}oval(0,14,16,3);both('#b9a58c',1.4)},
ironing(){P(['M',-17,8,'Q',-14,-5,2,-5,'L',14,-5,'L',16,8,'Z']);both('#8a8f98');P(['M',-6,-5,'C',-6,-15,12,-15,12,-5]);line(INK,4);P(['M',-19,10,'L',18,10]);line('#c98f9b',4)},
book(){P(['M',0,-8,'Q',-9,-13,-18,-9,'L',-18,10,'Q',-9,6,0,11,'Q',9,6,18,10,'L',18,-9,'Q',9,-13,0,-8,'Z']);both('#fff6da');P(['M',0,-8,'L',0,11]);line(INK,1.6);g.beginPath();for(let i=0;i<3;i++){g.moveTo(-14,-4+i*4);g.lineTo(-4,-3+i*4);g.moveTo(14,-4+i*4);g.lineTo(4,-3+i*4)}line('#b69a68',1.4)},
ink(){box(-10,-4,20,17,4);both('#2c3a6b');box(-5,-11,10,8,2);both('#d8cdb5');P(['M',2,-10,'Q',8,-22,16,-18,'Q',12,-10,3,-7,'Z']);both('#fff')},
wax(){box(-6,-3,12,17,2);both('#fff3cf');P(['M',-6,1,'Q',-2,8,2,2,'L',6,0]);line('#d9c58b',1.6);P(['M',0,-3,'L',0,-7]);line(INK,2);P(['M',0,-9,'C',6,-13,-5,-15,2,-20]);line('#a9a294',2.6);oval(0,15,13,3);both(GOLD,1.6)},
letters(){g.save();g.rotate(-.12);box(-16,-9,30,20,1.5);both('#f1dcb4');P(['M',-16,-9,'L',-1,3,'L',14,-9]);line(INK,1.6);g.restore();P(['M',-18,3,'Q',0,7,17,0]);line('#c44b63',2.6);dot(-1,4,3.4,'#c44b63')},
rose(){P(['M',0,3,'Q',2,12,-2,18]);line('#3f7a45',3);P(['M',0,11,'Q',10,6,13,12,'Q',6,17,0,11,'Z']);both('#5d9a4f',1.4);oval(0,-5,12,11);both('#d1596f');P(['M',-6,-4,'C',-6,-14,8,-13,6,-4,'C',4,2,-4,2,-2,-5,'C',0,-8,3,-7,3,-4]);line('#ffc3cb',2)},
mint(){for(const[x,y,r]of[[-7,4,-.9],[7,4,.9],[0,-6,0]]){g.save();g.translate(x,y);g.rotate(r);P(['M',0,9,'C',-10,4,-8,-8,0,-13,'C',8,-8,10,4,0,9,'Z']);both('#56b173',1.8);P(['M',0,7,'L',0,-9]);line('#c8f7cf',1.4);g.restore()}},
grass(){for(let i=0;i<7;i++){const x=-15+i*5;P(['M',x-2,14,'Q',x+(i-3)*1.2,-2,x+(i-3)*3,-13+Math.abs(i-3)*2,'Q',x+3,0,x+3,14,'Z']);both(i&1?'#8dbb45':'#6f9b34',1.4)}},
peach(){oval(0,2,14,13);both('#f3a06d');P(['M',1,-10,'Q',-6,2,1,14]);line('#c9603c',2);P(['M',1,-10,'Q',10,-19,16,-12,'Q',9,-6,1,-10,'Z']);both('#5d9a4f',1.6);oval(-6,-1,3,5);fill('#ffd6ae')},
sawdust(){P(['M',-19,12,'Q',-6,-6,2,-1,'Q',12,-2,19,12,'Z']);both('#e4b878');P(['M',-8,-16,'L',14,-8,'L',12,-3,'L',-9,-10,'Z']);both('#b9c0c4',1.6);for(let i=0;i<6;i++)dot(-10+i*4,6+(i%3)*2,1.2,'#a9713a')},
tar(){box(-13,-6,26,20,3);both('#4a3a30');P(['M',-13,0,'L',13,0,'M',-13,9,'L',13,9]);line(GOLD,2);oval(0,-6,13,4);both('#1c1a1a',1.8);P(['M',4,-7,'L',13,-19]);line('#b98b57',3.4);P(['M',-9,-5,'L',-9,4]);line('#1c1a1a',4)},
match(){P(['M',-14,15,'L',4,-5]);line('#e4c188',4.6);P(['M',4,-4,'C',-4,-10,4,-14,5,-20,'C',14,-14,14,-3,4,-4,'Z']);both('#e8613a');P(['M',5,-6,'C',2,-9,6,-11,6,-14,'C',10,-10,9,-6,5,-6,'Z']);fill('#ffe08a')},
oil(){P(['M',-12,12,'L',-7,-3,'L',7,-3,'L',12,12,'Z']);both('#a98d33');P(['M',0,-3,'Q',1,-13,17,-15]);line(INK,3);P(['M',18,-13,'Q',21,-8,18,-7,'Q',15,-8,18,-13,'Z']);both('#e8d15a',1.2);dot(0,5,3,PALE)},
dog(){P(['M',-13,-5,'C',-13,-17,13,-17,13,-5,'C',14,8,7,14,0,14,'C',-7,14,-14,8,-13,-5,'Z']);both('#a87950');P(['M',-11,-11,'C',-21,-11,-20,6,-14,6,'C',-10,4,-12,-4,-9,-9,'Z']);both('#6e4a2e');P(['M',11,-11,'C',21,-11,20,6,14,6,'C',10,4,12,-4,9,-9,'Z']);both('#6e4a2e');dot(-5,-3,2,INK);dot(5,-3,2,INK);oval(0,4,4,3);fill(INK);P(['M',0,7,'L',0,12]);line(INK,1.6);for(const x of[-15,16]){P(['M',x,9,'Q',x+2,13,x,14,'Q',x-2,13,x,9]);fill('#6fb0d6')}},
hay(){P(['M',-7,2,'L',-15,-13,'M',-3,1,'L',-7,-17,'M',0,1,'L',1,-18,'M',3,1,'L',9,-16,'M',7,2,'L',15,-12]);line('#d3b03e',3.6);P(['M',-8,2,'L',8,2,'L',14,15,'L',-14,15,'Z']);both('#e5c552');P(['M',-8,3,'Q',0,7,8,3]);line('#b5502c',3)},
horse(){P(['M',-4,-15,'L',2,-19,'L',4,-12,'C',14,-6,14,6,13,15,'L',-5,15,'C',-4,8,-4,5,-7,3,'C',-13,6,-18,3,-17,-1,'C',-12,-5,-9,-12,-4,-15,'Z']);both('#99603a');P(['M',4,-13,'C',14,-7,16,2,15,13]);line('#3f2416',4.5);dot(-5,-7,1.7,INK);dot(-14,0,1.1,INK)},
kitten(){P(['M',-12,-14,'L',-4,-9,'L',4,-9,'L',12,-14,'C',17,2,12,12,0,12,'C',-12,12,-17,2,-12,-14,'Z']);both('#edb583');P(['M',-7,-2,'Q',-5,1,-3,-2,'M',3,-2,'Q',5,1,7,-2]);line(INK,1.8);P(['M',-2,3,'L',2,3,'L',0,5,'Z']);fill('#c4566a');P(['M',0,5,'L',0,7,'M',-9,4,'L',-17,3,'M',9,4,'L',17,3]);line(INK,1.2);P(['M',-3,-9,'L',-2,-5,'M',3,-9,'L',2,-5,'M',0,-9,'L',0,-5]);line('#b56b3b',2)},
snow(){for(let i=0;i<3;i++){g.save();g.rotate(i*1.047);P(['M',0,-16,'L',0,16,'M',-4,-13,'L',0,-9,'L',4,-13,'M',-4,13,'L',0,9,'L',4,13]);line('#6d95b3',4.4);line('#fff',2.2);g.restore()}},
thunder(){P(['M',-15,-3,'C',-21,-5,-17,-15,-9,-12,'C',-5,-21,10,-19,10,-11,'C',19,-12,19,-2,13,-3,'Z']);both('#57508f');P(['M',2,-5,'L',-6,6,'L',0,6,'L',-3,17,'L',9,3,'L',2,3,'L',6,-5,'Z']);both('#ffe07a',1.6)},
salt(){P(['M',-20,6,'C',-14,-14,6,-18,12,-6,'C',14,0,7,4,4,-1,'C',0,6,8,12,20,8,'L',20,14,'L',-20,14,'Z']);both('#5fa8a8');P(['M',-13,5,'C',-7,-7,3,-11,8,-5]);line('#fff',2.4);dot(14,-13,2,'#fff');dot(17,-6,1.4,'#fff')},
morning(){g.beginPath();g.arc(0,6,11,Math.PI,0);both('#f2c078');g.beginPath();for(let i=0;i<5;i++){const a=Math.PI+(i+.5)*Math.PI/5;g.moveTo(cos(a)*14,6+sin(a)*14);g.lineTo(cos(a)*20,6+sin(a)*20)}line('#e3a9b4',3);P(['M',-19,8,'Q',-9,4,0,8,'Q',9,12,19,8,'M',-14,13,'Q',0,10,14,14]);line('#7fa7bb',2.6)},
bell(){P(['M',-13,9,'C',-7,4,-9,-13,0,-14,'C',9,-13,7,4,13,9,'Z']);both('#8c9c6c');oval(0,10,13,3);both('#c9c08a',1.6);dot(0,14,3,INK);P(['M',-9,-8,'C',-17,-4,-7,4,-14,9]);line('#3f7a5a',2.6)},
amber(){P(['M',-12,3,'C',-15,-10,2,-17,11,-8,'C',18,2,8,13,-2,12,'C',-8,12,-11,9,-12,3,'Z']);both('#e39a2c');P(['M',-7,0,'C',-7,-7,0,-10,4,-9]);line('#ffe9a6',2.6);oval(3,2,3,2,.5);fill('#5b3312');P(['M',0,2,'L',-3,5,'M',5,4,'L',6,8,'M',5,0,'L',9,-2]);line('#5b3312',1.2)},
shell(){P(['M',0,13,'C',-22,9,-18,-13,0,-14,'C',18,-13,22,9,0,13,'Z']);both('#eec0cf');for(const x of[-11,-6,0,6,11]){P(['M',0,12,'Q',x,0,x*.95,-11+Math.abs(x)*.4]);line('#b8758f',1.5)}},
coins(){for(const[x,y]of[[-6,8],[7,9],[0,1]]){oval(x,y,9,6);both('#e3b84a');oval(x,y,5,3);line('#fff1b8',1.4)}},
light(){P(['M',-8,-8,'L',8,-8,'L',11,10,'L',-11,10,'Z']);both('#ffdf7e');box(-6,-14,12,6,2);both(BOT);box(-13,10,26,5,2);both(BOT);P(['M',0,6,'C',-5,2,0,-1,0,-5,'C',5,-1,5,3,0,6,'Z']);fill('#fff');g.beginPath();g.arc(0,-15,4,Math.PI,0);line(INK,2)}};
function icon(id,x,y,s){at(x,y,s,()=>{g.lineJoin=g.lineCap='round';if(IC[id])IC[id]();else if(S[id]&&S[id].of){at(-8,-3,.72,IC[S[id].of[0]]);at(8,5,.72,IC[S[id].of[1]])}})}

/* bottles: the shape tells the family, the ribbon inside tells the smell */
const JAR={hearth:[['M',-9,-21,'C',-9,-15,-17,-14,-17,-4,'L',-17,16,'Q',-17,22,-11,22,'L',11,22,'Q',17,22,17,16,'L',17,-4,'C',17,-14,9,-15,9,-21,'Z']],clean:[['M',-6,-21,'L',-6,-13,'C',-22,-8,-21,22,-8,22,'L',8,22,'C',21,22,22,-8,6,-13,'L',6,-21,'Z']],paper:[['M',-8,-21,'L',-8,-15,'L',-16,-11,'L',-16,22,'L',16,22,'L',16,-11,'L',8,-15,'L',8,-21,'Z']],garden:[['M',-5,-21,'C',-5,-10,-9,-8,-13,2,'C',-20,16,-12,22,-6,22,'L',6,22,'C',12,22,20,16,13,2,'C',9,-8,5,-10,5,-21,'Z']],work:[['M',-8,-21,'L',-8,-16,'L',-13,-14,'L',-18,2,'L',-13,22,'L',13,22,'L',18,2,'L',13,-14,'L',8,-16,'L',8,-21,'Z']],beast:[['M',-10,-21,'C',-10,-14,-20,-10,-19,6,'C',-19,18,-12,22,0,22,'C',12,22,19,18,19,6,'C',20,-10,10,-14,10,-21,'Z']],sky:[['M',-5,-21,'L',-5,-12,'L',-17,16,'Q',-18,22,-12,22,'L',12,22,'Q',18,22,17,16,'L',5,-12,'L',5,-21,'Z']],odd:[['M',-6,-21,'C',-6,-16,-14,-16,-15,-8,'C',-8,-3,-17,2,-17,12,'Q',-17,22,-8,22,'L',8,22,'Q',17,22,17,12,'C',17,2,8,-3,15,-8,'C',14,-16,6,-16,6,-21,'Z']],mix:[['M',-7,-21,'C',-7,-14,-18,-16,-18,-5,'C',-18,2,-12,3,-12,6,'C',-12,9,-18,10,-18,17,'Q',-18,22,-12,22,'L',12,22,'Q',18,22,18,17,'C',18,10,12,9,12,6,'C',12,3,18,2,18,-5,'C',18,-16,7,-14,7,-21,'Z']]};
/* fam, id, how full 0..1, open lid, time, parts for a half full jar */
function jar(id,o={}){const f=o.fam||(S[id]?S[id].f:'hearth'),d=JAR[f][0],lv=o.fill==null?1:o.fill;g.lineJoin=g.lineCap='round';
 P(d);g.fillStyle=o.mud?'#c9c79a':'#e6f0e2';g.globalAlpha=.82;g.fill();g.globalAlpha=1;g.save();P(d);g.clip();
 if(lv>0){const y=22-43*lv,L=look(S[id]&&S[id].of?S[id].of[0]:id);g.globalAlpha=.42;g.fillStyle=o.gold?'#ffd55e':o.mud?'#8d8a43':L.c1;g.fillRect(-24,y,48,60);g.globalAlpha=1;const p=[];for(let i=0;i<26;i++){const a=i*.42+(o.t||0)*1.4,r=12.5-i*.12;p.push([cos(a)*r*.9,17-i*1.35+sin(a)*3.4])}const q=p.filter(v=>v[1]>y-2);const e=[];for(let i=0;i<q.length-1;i++){const A=q[i],B=q[i+1],n=Math.max(1,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/ST));for(let k=0;k<n;k++)e.push([A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n])}ribbon(e,(o.t||0)*20,o.mud?'muck':o.gold?'gold':id,6.5,{am:.16,bare:1,edge:'#15352f66'})}
  g.fillStyle='#ffffff77';g.beginPath();g.ellipse(-10,2,2.4,12,.08,0,TAU);g.fill();g.restore();P(d);line(o.gold?'#a9771b':INK,2.2);
 if(!o.open){box(-9,-28,18,9,3);both(o.gold?'#f2c84f':o.mud?'#8b7a55':'#c99a62',2);P(['M',-7,-20,'Q',0,-17,7,-20]);line(GOLD,2.4)}
 if(o.q!=null&&!o.mud){for(let i=0;i<o.q;i++){const x=(i-(o.q-1)/2)*9;g.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-1.571,r=k&1?2:4.4;g.lineTo(x+cos(a)*r,17+sin(a)*r)}g.closePath();both(PALE,1.2)}}
 if(o.mud){dot(-2,14,1.8,INK);dot(5,14,1.8,INK);P(['M',-3,20,'Q',1,16,6,20]);line(INK,1.6)}}
/* ---------- people. Feet at 0,0, about 200 tall, turned a little to the left. Everybody here has a remarkable nose */
const SK=['#f3cfae','#e8b48a','#c98d62','#9c6440','#6f4529','#f6dccb'],HC=['#2b2320','#6b3d24','#a8602c','#d9a441','#8d8a88','#e8e3da','#7a2f2a'],CL=['#b5636a','#2f6b5c','#c79a45','#6d5a8c','#3f5f86','#a9562f','#7f8f55','#8c4a5e','#4d7f86','#d0a08b'];
function randLook(s){const h=k=>hash(s*13+k*101),p=(a,k)=>a[h(k)*a.length|0];return{sk:p(SK,1),hc:p(HC,2),hair:p(['bun','bob','short','curl','long','bald','wave','braid'],3),hat:p(['none','none','bowl','wide','tall','flat','flower','scarf','feather','beret'],4),hatc:p(CL,5),body:p(['coat','gown','cape','suit','shawl','apron'],6),c1:p(CL,7),c2:p([PALE,CREAM,'#d9a7a0','#a9c3a4','#c9b7d9'],8),nose:p(['long','hook','bulb','up','ski','pear'],9),beard:h(3)>.45&&h(3)<.75?0:p(['none','none','none','mo','full','goat'],10),specs:h(11)>.8,fat:.86+h(12)*.4,tall:.92+h(13)*.14,old:h(2)>.6,mark:h(14)>.7}}
const WHO={bram:{sk:SK[1],hc:'#8d8a88',hair:'short',hat:'chef',hatc:'#fffaf0',body:'apron',c1:'#d0a08b',c2:'#fffaf0',nose:'bulb',beard:'mo',fat:1.3},
tilda:{sk:SK[5],hc:'#e8e3da',hair:'bun',hat:'flower',hatc:'#8c4a5e',body:'shawl',c1:'#8c4a5e',c2:'#d9a7a0',nose:'hook',specs:1,old:1,tall:.88},
pim:{sk:SK[2],hc:'#2b2320',hair:'curl',hat:'flat',hatc:'#a9562f',body:'coat',c1:'#3f5f86',c2:PALE,nose:'up',kid:1,tall:.78},
gus:{sk:SK[3],hc:'#2b2320',hair:'short',hat:'tall',hatc:'#22322f',body:'coat',c1:'#22423b',c2:GOLD,nose:'long',beard:'full',tall:1.08,held:'lamp'},
wanda:{sk:SK[0],hc:'#a8602c',hair:'bun',hat:'scarf',hatc:'#fffaf0',body:'apron',c1:'#4d7f86',c2:'#fffaf0',nose:'ski',fat:1.25},
otto:{sk:SK[1],hc:'#6b3d24',hair:'wave',hat:'bowl',hatc:'#5a4a3a',body:'suit',c1:'#7d6a52',c2:'#a9c3a4',nose:'pear',beard:'full',old:1},
lune:{sk:SK[5],hc:'#2b2320',hair:'long',hat:'wide',hatc:'#2d2340',body:'gown',c1:'#40325a',c2:'#c9b7d9',nose:'long',tall:1.05,fat:.88,veil:1},
fitch:{sk:SK[2],hc:'#8d8a88',hair:'bald',hat:'none',body:'suit',c1:'#2f6b5c',c2:PALE,nose:'long',specs:1,two:{sk:SK[2],hc:'#2b2320',hair:'braid',hat:'none',body:'gown',c1:'#c79a45',c2:CREAM,nose:'long',specs:1,kid:1,tall:.66}},
quill:{sk:SK[4],hc:'#2b2320',hair:'curl',hat:'beret',hatc:'#b5636a',body:'cape',c1:'#b5636a',c2:PALE,nose:'up',held:'pen'},
amos:{sk:SK[1],hc:'#e8e3da',hair:'short',hat:'none',body:'apron',c1:'#5a4a3a',c2:'#a9713a',nose:'hook',beard:'goat',specs:1,old:1},
nib:{sk:SK[0],hc:'#d9a441',hair:'short',hat:'post',hatc:'#c44b63',body:'suit',c1:'#c44b63',c2:GOLD,nose:'ski',kid:1,tall:.78},
hesper:{sk:SK[3],hc:'#6b3d24',hair:'long',hat:'wide',hatc:'#c79a45',body:'apron',c1:'#7f8f55',c2:'#c9b98a',nose:'pear',flowers:1},
moss:{sk:SK[0],hc:'#e8e3da',hair:'bald',hat:'flat',hatc:'#5d6f3f',body:'coat',c1:'#5d6f3f',c2:'#c9b98a',nose:'bulb',beard:'full',old:1,tall:.9},
petra:{sk:SK[2],hc:'#7a2f2a',hair:'wave',hat:'scarf',hatc:'#ee8f5c',body:'shawl',c1:'#4d7f86',c2:'#ee8f5c',nose:'ski'},
sprock:{sk:SK[1],hc:'#7a2f2a',hair:'curl',hat:'goggles',hatc:'#8a7a2b',body:'apron',c1:'#8a5a33',c2:'#c79a45',nose:'up'},
harl:{sk:SK[4],hc:'#2b2320',hair:'bald',hat:'none',body:'apron',c1:'#4a4a4f',c2:'#7a5a3a',nose:'bulb',beard:'full',fat:1.4,tall:1.05},
twopenny:{sk:SK[5],hc:'#8d8a88',hair:'bun',hat:'feather',hatc:'#6d5a8c',body:'gown',c1:'#6d5a8c',c2:CREAM,nose:'hook',specs:1,old:1,fat:.82},
doge:{cat:1,sk:'#8d8a88',hc:'#6d6a68',hair:'bald',hat:'crown',hatc:'#e3b84a',body:'gown',c1:'#8c4a5e',c2:PALE,nose:'cat',tall:.92},
farrow:{sk:SK[0],hc:'#a8602c',hair:'short',hat:'flat',hatc:'#7d6a52',body:'suit',c1:'#7a4527',c2:'#d3b03e',nose:'long',rednose:1,fat:.85,tall:1.08},
bo:{sk:SK[3],hc:'#e8e3da',hair:'short',hat:'flat',hatc:'#3f5f86',body:'coat',c1:'#3f5f86',c2:'#d9a7a0',nose:'bulb',old:1,beard:'mo',dog:1,tall:.93},
brisk:{sk:SK[1],hc:'#e8e3da',hair:'short',hat:'captain',hatc:'#1f3350',body:'suit',c1:'#1f3350',c2:GOLD,nose:'bulb',beard:'full',fat:1.2},
ysolde:{sk:SK[5],hc:'#d9a441',hair:'long',hat:'none',body:'cape',c1:'#4a6f8c',c2:'#fffaf0',nose:'long',tall:1.08,fat:.86},
knot:{sk:SK[0],hc:'#6b3d24',hair:'short',hat:'beret',hatc:'#4d7f86',body:'coat',c1:'#4d7f86',c2:PALE,nose:'pear',beard:'mo',tall:.96,two:{sk:SK[0],hc:'#6b3d24',hair:'short',hat:'beret',hatc:'#a9562f',body:'coat',c1:'#a9562f',c2:PALE,nose:'pear',beard:'mo',tall:.86}},
vesna:{sk:SK[2],hc:'#e8e3da',hair:'wild',hat:'none',body:'cape',c1:'#57508f',c2:'#ffe98a',nose:'hook'},
gray:{sk:SK[5],hc:'#c9c5bd',hair:'bun',hat:'wide',hatc:'#8f9690',body:'coat',c1:'#a3aaa4',c2:'#dfe2da',nose:'up',old:1,tall:.94,fat:.92},
baron:{sk:SK[1],hc:'#2b2320',hair:'short',hat:'tall',hatc:'#8c2f45',body:'suit',c1:'#8c2f45',c2:GOLD,nose:'long',beard:'mo',fat:1.45,specs:1},
twin:{sk:SK[0],hc:'#4a7fa3',hair:'bob',hat:'none',body:'cape',c1:'#4a7fa3',c2:'#c9ecff',nose:'ski',tall:.92,fat:.8,two:{sk:SK[0],hc:'#4a7fa3',hair:'bob',hat:'none',body:'cape',c1:'#3f6b8a',c2:'#c9ecff',nose:'ski',tall:.92,fat:.8}},
crumb:{sk:SK[2],hc:'#8d8a88',hair:'wild',hat:'flat',hatc:'#a9713a',body:'apron',c1:'#a9713a',c2:'#d9c58b',nose:'pear',beard:'goat',old:1,tall:.9},
nan:{sk:SK[4],hc:'#2b2320',hair:'bob',hat:'feather',hatc:'#c79a45',body:'gown',c1:'#c79a45',c2:'#fff1c9',nose:'hook',fat:.84,tall:1.1},
me:{sk:SK[2],hc:'#6b3d24',hair:'wave',hat:'wide',hatc:'#2f6b5c',body:'shawl',c1:'#2f6b5c',c2:'#d9777a',nose:'long',me:1}};
/* M: brow -1 frown .. 1 raised, smile -1..1, eye 0 shut..1, sniff 0..1, blush, arm 0 down..1 out */
function person(L,M,t){if(L.two){at(34,2,1,()=>one(L.two,{...M,brow:-M.brow*.6+(M.brow>0?.9:0)},t+1.3))}if(L.dog)at(42,-2,1.05,()=>pup(t,M));one(L,M,t)}
function pup(t,M){g.lineJoin=g.lineCap='round';P(['M',-14,0,'C',-16,-24,-10,-34,2,-34,'C',14,-32,16,-14,16,0,'Z']);both('#c9a47c');P(['M',16,-10,'Q',26,-16+sin(t*7)*5*(M.smile>.3?1:.2),25,-24]);line(INK,6);line('#c9a47c',3);at(-6,-42+M.smile*2,.9,()=>IC.dog())}
function one(L,M,t){const f=(L.fat||1),T=L.tall||1,br=sin(t*1.7)*1.2;g.save();g.scale(T,T);g.lineJoin=g.lineCap='round';const c1=L.c1,c2=L.c2,d1=dark(c1,.28),hy=-145+br,W=34*f*(L.kid?.9:1);
 g.fillStyle='#0c221d44';oval(0,0,W*1.25,5);g.fill();
 /* hair behind */
 const hc=L.hc,H=L.hair;if(H==='long'){P(['M',-18,hy-18,'C',-10,hy-46,34,hy-42,32,hy,'C',32,hy+30,46,hy+52,34,hy+84,'C',24,hy+74,22,hy+60,14,hy+44,'L',-14,hy+20,'Z']);both(hc);P(['M',26,hy-6,'C',26,hy+28,38,hy+46,32,hy+72]);line(lite(hc,.25),1.6)}
 else if(H==='wild'){g.beginPath();for(let i=0;i<=16;i++){const a=2.6+i*.32,r=i&1?46:34;g.lineTo(6+cos(a)*r,hy-2+sin(a)*r+sin(t*2+i)*1.5)}g.closePath();both(hc)}else if(H==='bob'){P(['M',-16,hy-18,'C',-8,hy-42,34,hy-40,33,hy,'Q',34,hy+22,26,hy+26,'L',-6,hy+24,'Z']);both(hc)}else if(H==='braid'){for(let i=0;i<5;i++){oval(26+i*2,hy+8+i*11,7-i*.5,8);both(hc,1.8)}}else if(H==='wave'){P(['M',-14,hy-20,'C',-4,hy-42,34,hy-40,32,hy-4,'C',40,hy+8,26,hy+16,36,hy+30,'C',26,hy+40,10,hy+30,6,hy+20,'Z']);both(hc)}
 /* body */
 const b=L.body,sh=-113+br*.6;if(b==='gown'){P(['M',-15*f,sh,'C',-26*f,sh+12,-20*f,-74,-15*f,-66,'C',-22*f,-40,-46*f,-20,-48*f,0,'L',46*f,0,'C',44*f,-24,24*f,-42,18*f,-66,'C',24*f,-76,28*f,sh+14,16*f,sh,'Z']);both(c1);P(['M',-6,-64,'C',-10,-36,-24,-16,-26,-2,'M',6,-64,'C',8,-36,18,-18,20,-2]);line(d1,2);P(['M',-47*f,-3,'Q',-30*f,-14,-16*f,-3,'Q',0,-14,14*f,-3,'Q',30*f,-14,45*f,-3]);line(c2,3.4);P(['M',-15*f,-67,'Q',0,-61,17*f,-67]);line(c2,4)}
 else if(b==='cape'){P(['M',-12*f,sh-2,'C',-34*f,sh+18,-44*f,-40,-46*f,-2,'L',44*f,-2,'C',42*f,-44,36*f,sh+16,14*f,sh-2,'Z']);both(c1);P(['M',-4,sh+4,'C',-14,-60,-10,-30,-16,-3,'M',18*f,sh+16,'C',26*f,-60,24*f,-30,28*f,-3]);line(d1,2.2);P(['M',-46*f,-7,'Q',0,-1,44*f,-7]);line(c2,3);dot(-3,sh+3,4.4,GOLD);dot(-3,sh+3,2,CREAM)}
 else{const w=b==='shawl'?36:32;P(['M',-14*f,sh,'C',-30*f,sh+3,-30*f,-86,-28*f,-60,'Q',-30*f,-24,-w*f,0,'L',(w-2)*f,0,'Q',28*f,-24,28*f,-60,'C',30*f,-88,30*f,sh+4,15*f,sh,'Z']);both(c1);
  if(b==='coat'){P(['M',-5,sh+4,'Q',-9,-60,-7,-2]);line(d1,2.2);for(let i=0;i<4;i++)dot(-13,-90+i*21,2.8,c2);P(['M',-13*f,sh+1,'L',-4,sh+20,'L',12*f,sh+1]);line(c2,5)}
  else if(b==='suit'){P(['M',-11*f,sh,'L',-6,sh+30,'L',7*f,sh,'Z']);both(CREAM,1.6);P(['M',-6,sh+5,'L',-9,sh+12,'L',-5,sh+26,'L',-1,sh+12,'Z']);both(c2,1.4);P(['M',-6,sh+30,'L',-7,-2]);line(d1,2.2);P(['M',-12*f,sh,'L',-14*f,sh+20,'L',-6,sh+30,'M',9*f,sh,'L',9*f,sh+20,'L',-6,sh+30]);line(d1,2.4);dot(-11,-66,2.4,c2);dot(-11,-52,2.4,c2)}
  else if(b==='apron'){P(['M',-13*f,sh+14,'L',10*f,sh+14,'L',15*f,-60,'Q',22*f,-28,20*f,-8,'L',-26*f,-8,'Q',-24*f,-30,-20*f,-60,'Z']);both(c2,1.8);P(['M',-20*f,-62,'L',16*f,-62]);line(d1,2.4);box(-13*f,-48,18*f,15,3);line(d1,1.6)}
  else{P(['M',-15*f,sh-2,'C',-40*f,sh+12,-38*f,-66,-30*f,-54,'Q',-4,-50,-3,-46,'Q',4,-50,30*f,-54,'C',38*f,-68,38*f,sh+10,15*f,sh-2,'Z']);both(c2);P(['M',-30*f,-84,'Q',-22,-66,-6,-64,'M',30*f,-84,'Q',22,-66,2,-64]);line(dark(c2,.2),1.6);g.beginPath();for(let i=-3;i<4;i++)if(i){g.moveTo(i*8*f,-55);g.lineTo(i*8.6*f,-47)}line(c2,2.6);dot(-3,sh+12,4.4,GOLD);dot(-3,sh+12,2,CREAM)}}
 /* neck and head */
 const hw=L.kid?1.06:1;{P(['M',-6,sh+4,'L',-5,hy+22,'L',12,hy+22,'L',11,sh+4,'Q',2,sh+10,-6,sh+4,'Z']);both(dark(L.sk,.12),1.8)}
 g.save();g.translate(3,hy);g.scale(hw,hw);g.rotate((M.tilt||0)*.16-(M.sniff||0)*.1);const sk=L.sk;
 if(L.cat){P(['M',-22,-14,'L',-21,-36,'L',-7,-25,'Q',3,-28,11,-25,'L',24,-37,'L',26,-14,'C',32,8,20,25,2,25,'C',-16,25,-28,8,-22,-14,'Z']);both(sk);P(['M',-18,-22,'L',-18,-30,'L',-12,-25,'Z']);fill('#e3a9b4');P(['M',22,-23,'L',21,-31,'L',15,-26,'Z']);fill('#e3a9b4');P(['M',-3,-24,'L',-2,-15,'M',2,-25,'L',2,-15,'M',7,-24,'L',6,-15]);line('#5d5a58',2.6)}
 else{P(['M',-21,-10,'C',-20,-32,24,-34,26,-8,'C',27,8,18,28,0,29,'C',-14,29,-22,8,-21,-10,'Z']);both(sk);if(H!=='long'&&H!=='bob'){oval(24,2,5,7);both(sk,1.8);P(['M',23,-1,'Q',26,2,23,5]);line(dark(sk,.35),1.4)}}
 if(M.blush){g.globalAlpha=.5*M.blush;oval(-14,9,5,3.4);fill('#e0646c');oval(12,9,6,3.6);fill('#e0646c');g.globalAlpha=1}
 if(L.old&&!L.cat){P(['M',-15,12,'Q',-17,15,-15,18,'M',15,11,'Q',18,15,15,19]);line(dark(sk,.25),1.3)}
 /* eyes: M.eye 0 is blissfully shut */
 const e=M.eye==null?1:M.eye,bl=(t*.37+(L.fat||1)*3)%1<.03?0:1,ex=-13,ex2=5,ey=-3,lx=(M.look==null?-1.6:M.look),open=e*bl;for(const[x,r]of[[ex,5],[ex2,5.8]]){if(open>.25){oval(x,ey,r,r*1.12*Math.min(1.15,open+.05));both(L.cat?'#d9e27a':'#fffdf6',1.7);if(L.cat){oval(x+lx*.8,ey,1.5,4);fill(INK)}else{dot(x+lx,ey+.6,2.7,INK);dot(x+lx-.9,ey-.5,.9,'#fff')}}else{P(['M',x-5.4,ey,'Q',x,ey+(M.smile>=0?4.5:3),x+5.4,ey]);line(INK,2.2)}}
 if(L.specs){oval(ex,ey,7.6,7.6);line(GOLD,2);oval(ex2,ey,8.2,8.2);line(GOLD,2);P(['M',ex+7.4,ey-1,'Q',-4.6,ey-3.4,ex2-8,ey-1,'M',ex2+8,ey-1,'L',22,ey-3]);line(GOLD,2)}
 /* mouth */
 const s=M.smile||0,my=18;if(M.say&&sin(t*17)>0){oval(-5,my,4.4,3.6);both('#7c2f35',1.6)}else if(s>.75){P(['M',-12,my-2,'Q',-4,my+11,5,my-3,'Q',-4,my+1,-12,my-2,'Z']);both('#8c3a40',1.8);P(['M',-9,my,'Q',-4,my+2.4,2,my-1]);line('#fff',2)}else{P(['M',-10,my-s*2.4,'Q',-4,my+s*7,4,my-s*3]);line(L.cat?INK:'#7c2f35',2.4)}
 if(L.beard==='full'){P(['M',-18,8,'C',-12,13,-14,9,-9,11,'Q',-4,8,2,11,'Q',12,10,24,-2,'C',30,22,16,46,-4,48,'C',-20,42,-24,24,-18,8,'Z']);both(hc);if(s>.4){P(['M',-9,17,'Q',-3,24,4,16]);line('#7c2f35',2.6)}else{P(['M',-8,18,'Q',-3,18+s*4,3,18]);line('#7c2f35',2.2)}P(['M',-10,30,'Q',-6,38,-6,43,'M',4,30,'Q',3,37,0,43,'M',14,22,'Q',12,32,8,37]);line(dark(hc,.2),1.6)}
 if(L.beard==='goat'){P(['M',-9,23,'Q',-3,26,3,23,'Q',2,40,-6,44,'Q',-9,34,-9,23,'Z']);both(hc,1.8)}if(L.beard==='mo'||L.beard==='full'){const u=s*3;P(['M',-7,10,'C',-15,8,-20,14-u,-24,9-u*1.5,'C',-22,19,-12,19,-6,14,'C',2,19,13,18,17,9-u*1.5,'C',10,13-u,2,8,-7,10,'Z']);both(L.beard==='full'?lite(hc,.15):hc,1.8)}
 if(L.cat){P(['M',-9,7,'L',0,7,'L',-4.5,11,'Z']);both('#c4566a',1.4);P(['M',-14,11,'L',-30,8,'M',-14,14,'L',-29,16,'M',8,11,'L',26,8,'M',8,14,'L',25,16]);line(INK,1.3)}
 else{/* noses */const n=M.sniff||0,nz=1+n*.12*(1+sin(t*13)),nc=L.rednose?'#e58a78':mixc(sk,'#d9776a',.2),K={long:['M',-6,-6,'C',-12,2,-30,6,-29,11,'C',-28,16,-12,14,-5,11],hook:['M',-6,-7,'C',-19,-10,-27,2,-25,14,'C',-20,15,-14,11,-5,11],bulb:['M',-6,-4,'C',-10,-2,-14,-1,-19,1,'C',-29,6,-22,19,-13,15,'C',-9,14,-6,12,-4,10],up:['M',-6,-5,'C',-9,4,-20,-1,-23,2,'C',-26,7,-17,14,-5,11],ski:['M',-6,-7,'C',-8,3,-19,6,-28,0,'C',-31,8,-18,16,-5,11],pear:['M',-6,-6,'C',-14,-1,-20,3,-20,10,'C',-20,18,-6,18,-3,10]}[L.nose]||[];g.save();g.translate(-6,4);g.scale(nz,nz);g.translate(6,-4);P(K);both(nc,2);P(['M',-15,11,'Q',-12,8,-9,11]);line(dark(sk,.45),1.7);g.restore()}
 /* hair in front */
 if(H==='bun'){P(['M',-20,-10,'C',-16,-22,-2,-24,6,-22,'C',18,-20,24,-10,26,-2,'C',32,-22,20,-37,2,-36,'C',-16,-36,-24,-24,-20,-10,'Z']);both(hc);oval(17,-38,11,10);both(hc);P(['M',11,-40,'Q',17,-46,23,-39]);line(lite(hc,.3),1.6)}
 else if(H==='short'||H==='braid'){P(['M',-20,-10,'C',-19,-18,-8,-16,-3,-23,'C',6,-14,20,-20,26,-4,'C',32,-26,20,-37,2,-36,'C',-18,-36,-24,-22,-20,-10,'Z']);both(hc)}
 else if(H==='curl'){for(const[x,y,r]of[[-17,-18,8],[-9,-27,9],[3,-31,10],[15,-27,10],[24,-17,9],[27,-5,7]]){oval(x,y,r,r);both(hc,1.8)}dot(3,-24,11,hc);dot(14,-20,9,hc);dot(-8,-21,7,hc)}
 else if(H==='long'||H==='bob'||H==='wave'){P(['M',-21,-6,'C',-20,-20,-8,-22,-6,-26,'C',4,-14,22,-16,27,6,'C',34,-22,22,-38,2,-37,'C',-18,-37,-26,-22,-21,-6,'Z']);both(hc);P(['M',-2,-28,'C',8,-20,20,-20,26,-6]);line(lite(hc,.3),1.6)}
 else if(H==='wild'){P(['M',-20,-9,'L',-22,-26,'L',-12,-22,'L',-8,-36,'L',1,-25,'L',9,-38,'L',14,-25,'L',26,-31,'L',25,-14,'Z']);both(hc)}
 /* the eyebrow says it all */
 const B=M.brow||0,bc=L.cat?'#5d5a58':L.old||hc==='#e8e3da'?mixc(hc,'#6b665e',.45):dark(hc,.2),by=-13;P(['M',ex-6,by+(B<0?-1+B*1:1-B*3),'Q',ex,by-3-(B>0?B*4:0),ex+5,by+(B<0?-B*5:-B*2)]);line(bc,3.6);P(['M',ex2-5,by+(B<0?-B*5:-B*7),'Q',ex2+1,by-4-(B>0?B*11:0),ex2+8,by+(B<0?B*2:-B*4)]);line(bc,3.8);
 hat(L,t);if(L.flowers)for(const[x,c]of[[-12,'#c44b63'],[0,'#fff'],[12,'#e6a673']]){oval(x,-29,5,5);both(c,1.6);dot(x,-29,1.6,GOLD)}
 if(L.veil){g.globalAlpha=.3;P(['M',-26,-22,'L',30,-22,'Q',28,2,4,4,'Q',-20,4,-26,-22,'Z']);fill('#2d2340');g.globalAlpha=1}
 g.restore();
 /* arms */
 if(!L.me){const a=M.arm||0,sx=-21*f,hx=-20*f-16*a,hy2=-62-26*a;P(['M',sx,sh+14,'Q',sx-14-6*a,-78,hx,hy2]);line(INK,14);line(b==='shawl'||b==='apron'?c1:dark(c1,.1),10.4);dot(hx,hy2,6.2,INK);dot(hx,hy2,4.6,sk);if(L.held==='lamp'&&!a){P(['M',hx,hy2+3,'L',hx,hy2+10]);line(INK,2);at(hx,hy2+24,.8,IC.light)}if(L.held==='pen'&&!a){P(['M',hx-3,hy2+4,'L',hx-9,hy2-20,'Q',hx-2,hy2-16,hx-1,hy2,'Z']);both('#fff',1.4)}
  P(['M',22*f,sh+14,'Q',36*f,-84,20*f,-64]);line(INK,14);line(b==='shawl'||b==='apron'?c1:dark(c1,.1),10.4);dot(18*f,-63,6.2,INK);dot(18*f,-63,4.6,sk)}
 g.restore()}
function hat(L,t){const c=L.hatc,d=dark(c||'#000000',.3);switch(L.hat){
 case'bowl':P(['M',-18,-22,'C',-18,-50,24,-50,24,-22,'Z']);both(c);P(['M',-27,-20,'Q',3,-30,33,-20,'Q',3,-14,-27,-20,'Z']);both(c);P(['M',-17,-27,'Q',3,-33,23,-27]);line(L.c2,4);break;
 case'wide':P(['M',-14,-26,'C',-14,-50,22,-50,22,-26,'Z']);both(c);P(['M',-44,-14,'C',-26,-34,30,-36,50,-20,'C',34,-18,14,-22,2,-22,'C',-14,-22,-30,-18,-44,-14,'Z']);both(c);P(['M',-14,-29,'Q',4,-36,22,-29]);line(L.c2,4.6);P(['M',19,-31,'C',34,-40,40,-30,46,-36+sin(t*2)*3]);line(L.c2,4);break;
 case'tall':P(['M',-15,-24,'L',-18,-68,'Q',3,-74,25,-68,'L',22,-24,'Z']);both(c);P(['M',-27,-21,'Q',3,-32,34,-21,'Q',3,-15,-27,-21,'Z']);both(c);P(['M',-15,-32,'Q',3,-38,22,-32]);line(L.c2,5.5);break;
 case'flat':P(['M',-24,-20,'C',-24,-42,30,-44,30,-20,'Q',4,-28,-24,-20,'Z']);both(c);P(['M',-30,-16,'Q',-18,-28,2,-24,'L',-4,-18,'Q',-18,-20,-30,-16,'Z']);both(d);break;
 case'flower':P(['M',-22,-20,'C',-22,-44,28,-44,28,-18,'Q',4,-30,-22,-20,'Z']);both(c);for(const[x,y,q]of[[14,-36,'#e6a673'],[23,-28,CREAM],[8,-30,ROSE]]){for(let i=0;i<5;i++){const a=i*1.257;oval(x+cos(a)*4.4,y+sin(a)*4.4,3.6,3.6);both(q,1.2)}dot(x,y,2.6,GOLD)}break;
 case'scarf':P(['M',-22,-10,'C',-20,-42,28,-44,29,-6,'C',22,-20,-8,-26,-22,-10,'Z']);both(c);P(['M',27,-10,'C',38,-14,42,-4,36,2,'C',32,0,30,-2,27,-10,'Z']);both(c);P(['M',-16,-18,'Q',4,-30,25,-16]);line(d,1.8);break;
 case'feather':P(['M',-20,-22,'C',-16,-40,24,-42,28,-20,'Q',4,-30,-20,-22,'Z']);both(c);P(['M',14,-34,'C',10,-62,34,-74,44,-62+sin(t*2)*2,'C',42,-48,26,-46,18,-32,'Z']);both(L.c2);P(['M',17,-35,'Q',22,-54,38,-62]);line(d,1.6);break;
 case'beret':P(['M',-22,-22,'C',-34,-34,0,-48,26,-38,'C',40,-32,32,-20,26,-18,'Q',4,-28,-22,-22,'Z']);both(c);P(['M',4,-41,'L',6,-48]);line(INK,3);break;
 case'chef':P(['M',-15,-24,'L',-17,-38,'C',-34,-46,-18,-64,-6,-56,'C',2,-70,20,-66,18,-54,'C',36,-56,34,-38,23,-37,'L',22,-23,'Q',3,-30,-15,-24,'Z']);both(c);P(['M',-15,-31,'Q',3,-38,22,-31]);line('#d9c9b0',2);break;
 case'post':P(['M',-18,-22,'L',-17,-40,'Q',4,-48,25,-40,'L',25,-20,'Q',3,-30,-18,-22,'Z']);both(c);P(['M',-26,-16,'Q',-14,-26,6,-23,'L',2,-18,'Q',-12,-20,-26,-16,'Z']);both(INK);dot(0,-34,4,GOLD);break;
 case'captain':P(['M',-20,-24,'C',-34,-42,-6,-50,4,-48,'C',30,-50,38,-36,26,-22,'Q',3,-30,-20,-24,'Z']);both('#fffaf0');P(['M',-20,-23,'Q',3,-32,26,-21,'L',26,-28,'Q',3,-38,-20,-29,'Z']);both(c);P(['M',-27,-15,'Q',-14,-26,8,-23,'L',2,-17,'Q',-12,-20,-27,-15,'Z']);both(INK);dot(2,-39,4,GOLD);break;
 case'goggles':P(['M',-21,-19,'Q',4,-30,27,-16]);line(INK,6);for(const x of[-9,7]){oval(x,-25,8,7.4);both('#9fd0c9',3,GOLD);line(INK,1)}break;
 case'crown':P(['M',-10,-24,'L',-13,-42,'L',-4,-33,'L',3,-46,'L',9,-33,'L',18,-42,'L',15,-24,'Z']);both(c);dot(3,-29,2.6,'#c44b63');break}}
/* ---------- the town: every house is painted once per quarter and kept */
const SP=230,HH=430;let TOWN={},townQ='';
const PAL=[['#e2b48f','#c98a78','#f1d8b4','#8c4b44'],['#b9cfd3','#dfe3da','#8fb0ba','#3f6673'],['#d8bd83','#c7a06a','#efe0b8','#6d4b32'],['#a9c6a0','#cfd9ae','#8db29a','#3d6b52'],['#b98468','#a56b57','#cfa27c','#4f4248'],['#d9a97c','#cdb58a','#e5c9a4','#7a4a34'],['#a7b4c9','#c4c5d6','#8d9db8','#3d4768'],['#8f9a7a','#a3a486','#77876f','#3f4a3c'],['#e3c8a0','#cfae88','#efe0c0','#51606b']];
function arch(x,y,w,h,f,o=PALE){P(['M',x-w/2,y,'L',x-w/2,y-h+w*.5,'C',x-w/2,y-h-2,x-w*.12,y-h,x,y-h-w*.14,'C',x+w*.12,y-h,x+w/2,y-h-2,x+w/2,y-h+w*.5,'L',x+w/2,y,'Z']);both(f,2.2);P(['M',x,y,'L',x,y-h*.62,'M',x,y-h*.62,'C',x-w*.1,y-h*.8,x-w*.34,y-h*.8,x-w*.5,y-h+w*.5,'M',x,y-h*.62,'C',x+w*.1,y-h*.8,x+w*.34,y-h*.8,x+w*.5,y-h+w*.5]);line(o,1.8)}
function vine(x,y,h,s,c='#4f8a5a',fl='#cc8f8c'){g.beginPath();g.moveTo(x,y);const p=[];for(let i=0;i<=10;i++){const q=i/10,a=x+sin(q*7+s)*9*(1-q*.3),b=y-h*q;g.lineTo(a,b);p.push([a,b,i])}line(dark(c,.35),3);for(const[a,b,i]of p){const d=i&1?1:-1;P(['M',a,b,'Q',a+d*9,b-11,a+d*17,b-3,'Q',a+d*8,b+5,a,b,'Z']);both(c,1.4);if((i+s|0)%3===0){dot(a-d*6,b-3,4.4,INK);dot(a-d*6,b-3,3.2,fl);dot(a-d*6,b-3,1.2,PALE)}}}
const whip=(x,y,s,c=GOLD,w=2.4)=>{P(['M',x,y,'C',x+s*14,y-4,x+s*24,y-22,x+s*13,y-28,'C',x+s*5,y-31,x+s*2,y-22,x+s*9,y-19]);line(c,w)};
function wall(w,h,c,s){const G=g.createLinearGradient(0,-h,0,0);G.addColorStop(0,lite(c,.22));G.addColorStop(1,dark(c,.12));P(['M',-w/2,0,'L',-w/2,-h,'L',w/2,-h,'L',w/2,0,'Z']);both(G,2.2);g.save();g.clip();g.globalAlpha=.16;for(let i=0;i<14;i++){const x=(hash(s+i*7)-.5)*w,y=-hash(s+i*11)*h;P(['M',x,y,'L',x+14,y,'M',x+4,y+5,'L',x+22,y+5]);line(INK,1.6)}g.restore()}
const HOUSE=[
/* bakers */(v,p)=>{const h=[300,255,335,280][v],w=[150,176,140,168][v],c=p[v%3];wall(w,h,c,v*31);P(['M',-w/2-9,-h+4,'C',-w*.38,-h-24,-w*.16,-h-40,0,-h-78,'C',w*.16,-h-40,w*.38,-h-24,w/2+9,-h+4,'Z']);both(p[3]);whip(-4,-h-16,-1);whip(4,-h-16,1);box(w*.2,-h-76,20,44,2);both(dark(c,.2));for(const x of[-w*.27,w*.27])arch(x,-h+92,30,56,'#f7dfa0');arch(0,-h+66,24,42,'#f7dfa0');P(['M',-w/2+6,-88,'L',w/2-6,-88,'L',w/2+4,-64,'L',-w/2-4,-64,'Z']);both(CREAM);for(let i=0;i<4;i++){const a=-w/2+6+i*(w-12)/4,u=-w/2-4+i*(w+8)/4;P(['M',a,-88,'L',a+(w-12)/8,-88,'L',u+(w+8)/8,-64,'L',u,-64,'Z']);fill('#b5636a')}P(['M',-w/2+10,0,'L',-w/2+10,-60,'L',w/2-10,-60,'L',w/2-10,0]);both('#5d3a35');for(let i=0;i<4;i++)at(-w/2+30+i*(w-60)/3,-14,.7,IC.bread)},
/* laundry */(v,p)=>{const h=[270,320,250,300][v],w=[170,140,180,150][v],c=p[v%3];wall(w,h,c,v*17);P(['M',-w/2-7,-h,'Q',0,-h-34,w/2+7,-h,'L',w/2+7,-h+10,'Q',0,-h-20,-w/2-7,-h+10,'Z']);both(p[3]);for(let r=0;r<2;r++){for(const x of[-w*.26,w*.26]){arch(x,-h+80+r*92,34,56,r?'#d7ecef':'#f3eccb');P(['M',x-23,-h+82+r*92,'L',x+23,-h+82+r*92,'M',x-20,-h+82+r*92,'L',x-20,-h+66+r*92,'L',x+20,-h+66+r*92,'L',x+20,-h+82+r*92]);line(INK,2);for(let i=-2;i<3;i++){P(['M',x+i*7,-h+66+r*92,'L',x+i*7,-h+82+r*92]);line(INK,1.4)}}}P(['M',-SP/2,-h+128,'Q',0,-h+150,SP/2,-h+128]);line(INK,1.8);const cc=['#fffdf6','#d99a96','#fffdf6','#e6cf8c','#9cc0b2'];for(let i=0;i<5;i++){const x=-88+i*44,y=-h+128+18*(1-(x/115)**2);if((i+v)%2){P(['M',x-9,y,'L',x+9,y,'L',x+16,y+9,'L',x+10,y+14,'L',x+9,y+36,'L',x-9,y+36,'L',x-10,y+14,'L',x-16,y+9,'Z'])}else P(['M',x-14,y,'L',x+14,y,'Q',x+10,y+18,x+15,y+38,'Q',x,y+33,x-13,y+38,'Q',x-9,y+18,x-14,y,'Z']);both(cc[(i+v)%5],1.8)}},
/* paper */(v,p)=>{const h=[330,290,350,265][v],w=[132,160,126,176][v],c=p[v%3];wall(w,h,c,v*23);P(['M',-w/2-6,-h,'L',-w/2-6,-h-16,'L',-w*.3,-h-16,'L',-w*.3,-h-38,'L',-w*.12,-h-38,'Q',0,-h-72,w*.12,-h-38,'L',w*.3,-h-38,'L',w*.3,-h-16,'L',w/2+6,-h-16,'L',w/2+6,-h,'Z']);both(lite(c,.25));dot(0,-h-34,8,INK);dot(0,-h-34,5.6,GOLD);for(let r=0;r<3;r++){const y=-h+56+r*62;box(-w/2+13,y-42,w-26,44,4);both('#4c3527');for(let i=0,x=-w/2+17;x<w/2-22;i++){const q=hash(v*99+r*31+i*7),bw=6+q*7,bh=22+q*15;box(x,y-1-bh,bw,bh,1);both(['#b5636a','#2f6b5c','#c79a45','#efe0b8','#3f5f86','#8c4a5e'][(i*5+r+v)%6],1.3);x+=bw+(hash(i+r*9)>.8?9:0)}}for(const s of[-1,1]){P(['M',s*w*.5,-120,'Q',s*(w*.5+14),-122,s*(w*.5+15),-108]);line(INK,2);oval(s*(w*.5+15),-94,10,14);both('#ffe9b0');P(['M',s*(w*.5+6),-98,'L',s*(w*.5+24),-98,'M',s*(w*.5+6),-90,'L',s*(w*.5+24),-90]);line('#c98f5a',1.4)}arch(0,0,46,82,'#6d4b32')},
/* gardens */(v,p)=>{const w=[190,150,196,140][v],h=[170,235,150,260][v];if(v%2){/* a great tree */P(['M',-22,0,'C',-12,-70,-30,-120,-54,-190,'L',-36,-190,'C',-18,-150,-8,-150,-2,-190,'L',12,-190,'C',10,-150,26,-150,46,-200,'L',60,-192,'C',30,-120,14,-70,26,0,'Z']);both('#6b4c38');for(const[x,y,r]of[[-62,-214,42],[-16,-262,52],[44,-238,48],[70,-196,34],[4,-205,40]]){oval(x,y,r,r*.82);both(v>2?'#d9a7a0':'#7fa765')}for(let i=0;i<26;i++){const x=(hash(i*5+v)-.5)*170,y=-180-hash(i*9+v)*110;if(x*x/8000+(y+225)**2/3600<1){P(['M',x-6,y,'Q',x,y-6,x+6,y]);line(v>2?'#f5d5cf':'#c3d68c',2.2)}}vine(-14,-6,130,v)}
  else{P(['M',-w/2,0,'L',-w/2,-h,'C',-w/2,-h-90,-w*.12,-h-96,0,-h-132,'C',w*.12,-h-96,w/2,-h-90,w/2,-h,'L',w/2,0,'Z']);g.fillStyle='#cfe5d2';g.globalAlpha=.85;g.fill();g.globalAlpha=1;for(let i=0;i<5;i++)vine(-w*.38+i*w*.19,-4,h*.55+hash(i+v)*80,i*2+v,['#4f8a5a','#7fa765','#3d7a5c'][i%3],['#c44b63','#fff','#ee8f5c'][i%3]);P(['M',-w/2,0,'L',-w/2,-h,'C',-w/2,-h-90,-w*.12,-h-96,0,-h-132,'C',w*.12,-h-96,w/2,-h-90,w/2,-h,'L',w/2,0]);line('#2c5a48',5);P(['M',-w/2,-h,'Q',0,-h-14,w/2,-h,'M',-w*.25,0,'L',-w*.25,-h,'Q',-w*.22,-h-76,0,-h-128,'Q',w*.22,-h-76,w*.25,-h,'L',w*.25,0,'M',0,0,'L',0,-h-130]);line('#2c5a48',2.6);P(['M',-w/2,-h,'Q',0,-h-14,w/2,-h]);line(GOLD,2);dot(0,-h-138,7,INK);dot(0,-h-138,5,GOLD)}},
/* tinkers */(v,p)=>{const h=[230,275,210,250][v],w=[186,150,192,166][v],c=p[v%3];wall(w,h,c,v*7);g.save();P(['M',-w/2,0,'L',-w/2,-h,'L',w/2,-h,'L',w/2,0,'Z']);g.clip();g.globalAlpha=.3;for(let r=0;r<h/14;r++)for(let i=-7;i<8;i++){P(['M',i*28+(r&1?14:0),-r*14,'L',i*28+(r&1?14:0),-r*14-14]);line(p[3],1.2)}g.restore();P(['M',-w/2-7,-h+3,'L',-w/2+6,-h-36,'L',-w/6,-h,'L',-w/6,-h-36,'L',w/6,-h,'L',w/6,-h-36,'L',w/2+7,-h+3,'Z']);both(p[3]);for(let i=0;i<2;i++){const x=(i?.32:-.36)*w;box(x-9,-h-84+i*22,18,70-i*22,1);both('#7d5648');box(x-12,-h-88+i*22,24,8,2);both(GOLD)}const gear=(x,y,r,n,q)=>{g.beginPath();for(let i=0;i<n*4;i++){const a=i*TAU/n/4,z=(i>>1)&1?r:r*.82;g.lineTo(x+cos(a)*z,y+sin(a)*z)}g.closePath();both(q,2);dot(x,y,r*.5,INK);dot(x,y,r*.42,p[2]);dot(x,y,r*.14,INK)};gear(-w*.2,-h+58,30,12,GOLD);gear(-w*.2+44,-h+36,18,9,'#a9b0ac');arch(w*.28,-h+92,38,60,'#ffc873');P(['M',-w/2+12,0,'L',-w/2+12,-82,'Q',0,-108,w/2-12,-82,'L',w/2-12,0,'Z']);both('#3b3033');P(['M',-w/2+12,-82,'Q',0,-108,w/2-12,-82]);line('#e8613a',4)},
/* menagerie */(v,p)=>{const w=[196,180,200,170][v],n=3+(v&1);for(let r=n-1;r>=0;r--){const y=-r*82,ww=w*(1-r*.17);P(['M',-ww/2,y,'L',-ww/2,y-74,'Q',-ww/2,y-88,-ww/2+16,y-88,'L',ww/2-16,y-88,'Q',ww/2,y-88,ww/2,y-74,'L',ww/2,y,'Z']);both(p[(r+v)%3]);P(['M',-ww/2-5,y-86,'Q',0,y-100,ww/2+5,y-86,'L',ww/2+5,y-79,'Q',0,y-92,-ww/2-5,y-79,'Z']);both(p[3],1.8);for(const x of r?[-ww*.24,ww*.24]:[-ww*.3,ww*.3]){oval(x,y-42,19,21);both('#5a3527');oval(x,y-42,19,21);line(GOLD,1.8);const k=(r*3+v+(x>0?1:0))%4;g.save();oval(x,y-42,18,20);g.clip();if(k===0)at(x,y-36,.8,IC.kitten);else if(k===1)at(x,y-36,.8,IC.dog);else if(k===2){oval(x,y-28,12,15);both('#efe0b8');dot(x-4,y-37,3.4,'#fff');dot(x+4,y-37,3.4,'#fff');dot(x-4,y-37,1.6,INK);dot(x+4,y-37,1.6,INK);P(['M',x-2,y-33,'L',x+2,y-33,'L',x,y-28,'Z']);fill('#d9913f')}else at(x+2,y-34,.85,IC.horse);g.restore()}}P(['M',-w/2-6,0,'L',-w*.36,-20,'L',w*.0,-20]);vine(-w*.46,0,90,v,'#7fa765')},
/* high water */(v,p)=>{P(['M',-124,0,'C',-112,-50,-86,-60,-80,-110,'C',-60,-118,-54,-150,-20,-146,'C',10,-168,44,-148,54,-116,'C',86,-108,92,-50,122,0,'Z']);both('#7b8496');P(['M',-90,-30,'Q',-66,-60,-62,-94,'M',-20,-20,'Q',0,-70,-10,-120,'M',60,-20,'Q',66,-60,48,-92]);line('#a9b2c2',2.4);if(v===1){P(['M',-22,-140,'L',-14,-330,'L',18,-330,'L',26,-140,'Z']);both(CREAM);for(let i=0;i<3;i++){const y=-170-i*56;P(['M',-20.6+i*2.4,y,'L',24.6-i*2.4,y,'L',23.6-i*2.4,y-26,'L',-19.6+i*2.4,y-26,'Z']);both('#b5636a',1.6)}box(-22,-342,48,12,3);both(p[3]);box(-13,-372,30,30,3);both('#ffe9a0');P(['M',-20,-371,'Q',2,-404,24,-371,'Z']);both(p[3]);g.globalAlpha=.25;P(['M',2,-358,'L',-115,-400,'L',-115,-316,'Z']);fill('#fff3b8');g.globalAlpha=1}else{const c=p[v%3];g.save();g.translate(0,-138);g.rotate([.03,0,-.04,.05][v]);const h=[130,0,160,115][v];P(['M',-46,8,'L',-46,-h,'L',46,-h,'L',46,8,'Z']);both(c);for(let y=-h+12;y<4;y+=13){P(['M',-46,y,'L',46,y]);line(dark(c,.22),1.4)}P(['M',-60,-h+5,'C',-30,-h-10,-14,-h-46,0,-h-70,'C',14,-h-46,30,-h-10,60,-h+5,'Z']);both(p[3]);arch(-18,-h+66,26,46,'#ffe9a0');arch(20,-h+66,26,46,'#ffe9a0');P(['M',0,-h-70,'L',0,-h-96,'L',22,-h-88,'L',0,-h-82]);both('#b5636a',2);g.restore()}},
/* low water */(v,p)=>{P(['M',-124,0,'C',-100,-34,-60,-26,-30,-40,'C',10,-54,50,-22,122,0,'Z']);both('#7a7357');if(v&1){P(['M',-70,-24,'C',-60,-100,40,-140,92,-150,'C',80,-90,60,-40,40,-20,'Z']);both('#6d4b32');for(let i=0;i<5;i++){P(['M',-46+i*24,-26,'Q',-36+i*22,-80,-26+i*26,-106-i*8]);line('#4a3222',3)}P(['M',10,-120,'L',-14,-250]);line(INK,8);line('#8a6242',4.6);P(['M',-12,-240,'Q',40,-210,8,-150]);line(INK,1.6)}else{for(const x of[-70,-20,46]){P(['M',x,-20,'L',x+(v?8:-6),-190-hash(x)*70]);line(INK,13);line('#6b5a46',9);P(['M',x-5,-70,'Q',x+6,-60,x+5,-90]);line('#5a8a5a',4)}P(['M',-80,-150,'Q',-10,-120,56,-160]);line('#c79a45',3)}},
/* sea */(v,p)=>{const c=p[v%3],h=[120,170,140,100][v];for(const x of[-70,-24,24,70]){P(['M',x,0,'L',x*.9,-64]);line(INK,11);line('#7d6a52',7)}box(-100,-74,200,14,3);both('#a88a62');g.save();g.translate(0,-74);wall(120,h,c,v);P(['M',-76,-h+4,'Q',0,-h-90,76,-h+4,'Z']);both(p[3]);P(['M',-50,-h-20,'Q',0,-h-60,50,-h-20]);line(GOLD,2.4);arch(-28,-h+74,30,50,'#ffe9a0');arch(28,-h+74,30,50,'#ffe9a0');g.restore();P(['M',84,-74,'L',84,-230]);line(INK,6);P(['M',84,-228,'Q',58+v*4,-220,50,-204,'L',84,-200,'Z']);both(['#b5636a','#c79a45','#2f6b5c','#6d5a8c'][v])}];
const FARC=['#cf9f94','#9db9bd','#cdb68e','#9cbaa0','#b0968f','#cbaa90','#a3aac4','#9aa58c','#a9c0c4'];
function town(q,K,pr){const id=q+'|'+K.toFixed(2)+'|'+pr;if(townQ===id)return TOWN;townQ=id;const g_=g,s=Math.min(2.6,K*pr);TOWN={h:[],s};for(let v=0;v<4;v++){const c=canv((SP+36)*s,(HH+12)*s);g=c.getContext('2d');g.scale(s,s);g.translate(SP/2+18,HH+2);g.lineJoin=g.lineCap='round';HOUSE[q](v,PAL[q]);TOWN.h.push(c)}
 const f=canv(460*s*.6,300*s*.6);g=f.getContext('2d');g.scale(s*.6,s*.6);g.translate(0,300);g.fillStyle=FARC[q];g.beginPath();g.moveTo(0,0);const pts=[];for(let i=0;i<9;i++){const x=i*460/8.99,h=120+hash(q*50+i)*120;pts.push([x,h])}g.lineTo(0,-150);if(q===6||q===8||q===7){for(let x=0;x<=460;x+=10)g.lineTo(x,-(q===8?70:130)-sin(x/460*TAU)*30-sin(x/460*TAU*3)*18)}else for(let i=0;i<8;i++){const x=i*57.5,h=130+hash(q*50+i)*110;g.lineTo(x+3,-h);if(i%3===1)g.quadraticCurveTo(x+29,-h-70,x+52,-h);else if(i%3)g.lineTo(x+28,-h-46);g.lineTo(x+54,-h);g.lineTo(x+54,-120)}g.lineTo(460,-150);g.lineTo(460,0);g.closePath();g.fill();g.strokeStyle='#fff6e055';g.lineWidth=2.4;g.stroke();TOWN.far=f;g=g_;return TOWN}
/* the ring behind a customer */
const RING={};function ring(gold,s){const id=gold+'|'+s.toFixed(2);if(RING[id])return RING[id];const c=canv(150*s,150*s),o=g;g=c.getContext('2d');g.scale(s,s);g.translate(75,75);g.lineJoin='round';oval(0,0,66,66);both(gold?'#fbe7b0':'#f2ead2',3);oval(0,0,66,66);line(GOLD,1.6);oval(0,0,36,36);both(gold?'#e8c978':'#dcd6b8',1.6,GOLD);for(let i=0;i<24;i++){g.save();g.rotate(i*TAU/24);if(gold){P(['M',-4,-66,'Q',0,-74,4,-66,'Z']);both('#e3b84a',1.4)}else dot(0,-61.5,1.5,GOLD);g.restore()}g=o;return RING[id]=c}
/* where a smell comes from: an arched niche with the thing itself in it */
function niche(id,left,t,glow){const l=look(id);P(['M',-50,54,'L',-50,-18,'C',-50,-62,-16,-60,0,-74,'C',16,-60,50,-62,50,-18,'L',50,54,'Z']);both(mixc('#24463e',l.c1.slice(0,7),.22),3);g.save();P(['M',-46,52,'L',-46,-18,'C',-46,-58,-14,-56,0,-69,'C',14,-56,46,-58,46,-18,'L',46,52,'Z']);g.clip();const G=g.createRadialGradient(0,16,4,0,10,66);G.addColorStop(0,left?'#ffedb4':'#8fa69a');G.addColorStop(1,'#ffedb400');g.fillStyle=G;g.globalAlpha=left?.8:.35;g.fillRect(-60,-80,120,140);g.restore();P(['M',-46,52,'L',-46,-18,'C',-46,-58,-14,-56,0,-69,'C',14,-56,46,-58,46,-18,'L',46,52]);line(GOLD,2.6);
 g.globalAlpha=left?1:.45;at(0,14,1.75+(glow||0)*.1,()=>icon(id,0,0,1));g.globalAlpha=1;box(-60,48,120,13,4);both(CREAM,2.4);whip(-50,46,-1);whip(50,46,1);for(let i=0;i<3;i++){dot(-14+i*14,54.5,4,INK);dot(-14+i*14,54.5,2.8,i<left?'#e3b23a':'#b9b09a')}}
/* the boat, all of it, for the mooring: it shows every room you own */
function boat(m,t){g.lineJoin=g.lineCap='round';const H=r=>has(m,r);
 if(H('lamp')){P(['M',-142,-34,'C',-160,-60,-150,-84,-130,-86]);line(INK,6);line(GOLD,3);g.globalAlpha=.3+.06*sin(t*3);dot(-130,-68,26,'#ffe9a0');g.globalAlpha=1;at(-130,-68,.9,IC.light)}
 if(H('shelf3')){P(['M',16,-92,'L',16,-112,'Q',62,-146,108,-112,'L',108,-92,'Z']);g.fillStyle='#cfe5d2cc';g.fill();line('#2c5a48',3);P(['M',39,-92,'L',39,-124,'M',62,-92,'L',62,-129,'M',85,-92,'L',85,-124]);line('#2c5a48',2);for(let i=0;i<4;i++)at(27+i*23,-102,.36,()=>jar(['rose','snow','salt','amber'][i],{}))}
 if(H('shelf1')||1){box(16,-92,H('shelf2')?92:62,64,5);both('#7a4a34');const n=H('shelf2')?4:H('shelf1')?3:2;for(let r=0;r<2;r++){P(['M',18,-62+r*30,'L',H('shelf2')?106:76,-62+r*30]);line(GOLD,3);for(let i=0;i<n;i++)at(28+i*(n>3?22:n>2?19:28),-74+r*30,.44,()=>jar(BASE[(i*5+r*3)%28],{}))}}
 box(-74,-86,84,58,5);both('#dfc79b');P(['M',-82,-84,'Q',-32,-116,18,-84,'Z']);both('#2f6b5c');P(['M',-74,-86,'Q',-32,-108,10,-86]);line(GOLD,2.4);arch(-54,-36,24,38,'#ffe9a0');arch(-22,-36,24,38,'#ffe9a0');
 if(H('parlor')){box(-64,-134,60,34,4);both('#d9a7a0');P(['M',-70,-133,'Q',-34,-158,2,-133,'Z']);both('#8c4a5e');for(const x of[-50,-34,-18])arch(x,-108,11,18,'#ffe9a0')}
 if(H('nose')){at(-34,H('parlor')?-160:-114,1.1,()=>{P(['M',3,-14,'C',0,-4,-16,2,-14,9,'C',-10,14,4,12,6,6,'Z']);both('#e3b84a')})}
 if(H('cellar')){box(-60,2,34,15,3);both('#3b3033');dot(-43,9,2.4,GOLD)}if(H('ice')){box(112,-58,30,30,3);both('#cfe6ee');P(['M',117,-52,'L',123,-40,'M',126,-53,'L',133,-42]);line('#fff',3);at(127,-64,.42,IC.snow)}
 if(H('bench')){box(-116,-52,36,24,2);both('#a88a62');P(['M',-108,-70,'L',-88,-70,'L',-96,-58,'L',-96,-52,'L',-100,-52,'L',-100,-58,'Z']);both('#a9c3bd')}if(H('lids'))for(let i=0;i<3;i++){box(-112+i*11,-24,9,6,2);both('#c99a62',1.4)}
 P(['M',-168,-52,'C',-150,-30,-130,-27,-100,-28,'L',140,-28,'C',152,-30,160,-38,166,-50,'C',166,-8,136,24,96,24,'L',-90,24,'C',-134,22,-158,-6,-168,-52,'Z']);both('#1f5147',3);P(['M',-158,-32,'C',-140,-16,-120,-15,-100,-15,'L',138,-15,'C',148,-16,156,-22,160,-28]);line(GOLD,3);whip(-120,8,1);whip(-88,8,1);whip(90,8,-1);whip(122,8,-1);
 P(['M',-168,-52,'C',-182,-70,-166,-88,-154,-78,'C',-146,-70,-158,-62,-162,-70]);line(INK,7);line(GOLD,4);
 if(H('heron')){at(150,-52,.9,()=>{P(['M',-3,0,'L',-3,-22,'M',3,0,'L',3,-22]);line(INK,2);P(['M',14,-22,'C',8,-44,-14,-42,-10,-26,'C',-6,-16,6,-18,14,-22,'Z']);both('#a9b8c9');P(['M',-8,-34,'C',-20,-46,2,-52,-6,-64]);line(INK,7);line('#e8ecef',4);dot(-6,-66,5.4,INK);dot(-6,-66,4,'#e8ecef');P(['M',-10,-67,'L',-28,-63,'L',-10,-63,'Z']);both('#e6a23c',1.6);dot(-7,-67,1.2,INK)})}
 m.orn.forEach((o,i)=>{if(o===1){P(['M',10,-86,'L',10,-168]);line(INK,3);const w=sin(t*3)*3;P(['M',10,-168,'Q',26,-172+w,44,-164,'L',44,-148,'Q',26,-156+w,10,-150,'Z']);both('#cc8f8c');P(['M',10,-162,'Q',26,-166+w,44,-158,'M',10,-156,'Q',26,-160+w,44,-153]);line(CREAM,2.4)}else at(-96+i*19,-16,.62,()=>charm(o,t))})}
function charm(o,t){const K=[()=>{P(['M',-14,8,'Q',10,12,16,6,'L',14,0,'Q',4,8,-10,4,'Z']);both('#e8c978');oval(0,0,9,9);both(GOLD);P(['M',0,0,'C',5,-4,5,6,-2,5]);line(INK,1.6)},()=>{},()=>{oval(0,3,10,9);both('#d9a7a0');P(['M',0,-6,'Q',3,-12,8,-14]);line('#4f8a5a',3)},()=>{P(['M',-14,2,'L',10,8,'L',16,-6,'L',4,2,'L',-4,-12,'L',-6,0,'Z']);both('#fff')},()=>IC.bell(),()=>{oval(0,0,10,12);both('#e58fa0');P(['M',-9,-4,'L',9,-4,'M',-9,4,'L',9,4]);line('#fff',1.4)},()=>{P(['M',3,-12,'C',0,-4,-14,2,-12,8,'C',-8,13,4,11,6,5,'Z']);both('#c98d62')},()=>{for(let i=0;i<4;i++){oval(-12+i*8,sin(i)*3,5,5);both(CREAM,1.6)}},()=>{box(-13,-8,26,16,2);both('#2b2320');box(-11,0,22,5);both('#fff',1.2)},()=>{P(['M',-15,2,'Q',-6,-12,2,0,'Q',8,10,15,-2]);line(INK,8);line('#7f8f55',5)},()=>{P(['M',0,14,'L',0,0]);line(INK,3);P(['M',4,-14,'C',-12,-12,-10,6,6,4,'C',-3,0,-3,-8,4,-14,'Z']);both('#ffe9a0')},()=>{box(-7,-9,14,18,3);both('#e3b23a')}];K[o]&&K[o]()}
/* ---------- sound: everything is made here, note by note */
let AC=null,OUT=null,MUS=null,muted=false,noiseB=null,hum=null;
function wake(){if(AC){if(AC.state==='suspended'&&!paused)AC.resume().catch(()=>{});return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{AC=new C();OUT=AC.createGain();OUT.gain.value=muted?0:.8;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.32;MUS.connect(OUT);const n=AC.sampleRate;noiseB=AC.createBuffer(1,n,n);const d=noiseB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f,d,v=.2,type='sine',at=0,to=0,dest){if(!AC||muted)return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a);a.connect(dest||OUT);o.start(t);o.stop(t+d+.05)}
function hiss(d,v,f,q=1,at=0,to=0){if(!AC||muted)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(a);a.connect(OUT);s.start(t);s.stop(t+d+.05)}
const N=n=>261.63*Math.pow(2,n/12),SCALE=[0,2,4,7,9,12,14,16,19,21,24];
const TONE={hearth:'triangle',clean:'sine',paper:'triangle',garden:'sine',work:'square',beast:'triangle',sky:'sine',odd:'sine',mix:'triangle'};
const SND={open(){hiss(.12,.12,900,2,0,1800);tone(320,.09,.12,'triangle',0,520)},shut(){tone(420,.07,.12,'triangle',0,240)},pop(q){tone(180,.09,.3,'sine',0,620);hiss(.05,.2,1500,1);for(let i=0;i<=q;i++)tone(N(SCALE[2+i*2]),.35,.13,'triangle',.08+i*.07)},gold(){for(let i=0;i<8;i++)tone(N(12+SCALE[i]),.5,.08,'sine',i*.05)},yuck(){tone(150,.16,.13,'sawtooth',0,90);hiss(.14,.09,300,2)},
sniff(){hiss(.2,.13,1400,1.4,0,2600);hiss(.22,.13,1400,1.4,.26,2900)},love(){[0,4,7,12,16].forEach((n,i)=>tone(N(n+5),.5,.12,'triangle',i*.075))},ok(){tone(N(4),.25,.13,'triangle');tone(N(9),.35,.13,'triangle',.1)},no(){tone(N(-3),.18,.14,'triangle');tone(N(-7),.3,.14,'triangle',.14)},huh(){tone(N(-2),.13,.12,'triangle',0,N(-8))},
coin(n=1){for(let i=0;i<Math.min(6,n);i++){tone(1320+i*70,.12,.1,'square',i*.06);tone(1980+i*70,.2,.05,'sine',i*.06+.03)}},heart(i=0){tone(N(12+SCALE[i%5]),.3,.09,'sine',i*.1)},tick(){tone(1100,.03,.05,'square')},tap(){tone(520,.05,.09,'triangle',0,700)},row(){hiss(.5,.09,500,.8,0,250);hiss(.4,.06,700,.8,.25,300)},buy(){[0,7,12,19].forEach((n,i)=>tone(N(n),.4,.12,'triangle',i*.09))},big(){[0,4,7,12,16,19,24].forEach((n,i)=>{tone(N(n),.9,.12,'triangle',i*.09);tone(N(n-12),.9,.06,'sine',i*.09)})},bell(){tone(784,1.3,.13,'sine');tone(1568,.8,.05,'sine');tone(2350,.4,.03,'sine')},night(){[12,9,5,4,0].forEach((n,i)=>tone(N(n),.8,.1,'sine',i*.18))},blend(){for(let i=0;i<6;i++)tone(300+i*60,.12,.08,'sine',i*.06,420+i*90);hiss(.4,.06,1200,1)}};
/* the hum of a jar filling: rises with what is in it, goes sour with muck */
function hold(on,f,bad,fam){if(!AC)return;if(on&&!hum&&!muted){const o=AC.createOscillator(),p=AC.createOscillator(),a=AC.createGain();o.type=TONE[fam]==='square'?'triangle':TONE[fam]||'triangle';p.type='sine';a.gain.value=0;o.connect(a);p.connect(a);a.connect(OUT);o.start();p.start();hum={o,p,a}}
 if(!hum)return;const t=AC.currentTime;if(on){const b=N(-5+f*14);hum.o.frequency.setTargetAtTime(b*(bad?.7:1),t,.04);hum.p.frequency.setTargetAtTime(b*(bad?1.06*.7:1.5),t,.04);hum.a.gain.setTargetAtTime(muted?0:.085,t,.03)}else{const h=hum;hum=null;h.a.gain.setTargetAtTime(0,t,.03);h.o.stop(t+.25);h.p.stop(t+.25)}}
/* a slow waltz for each quarter, never the same twice */
const CH=[[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],[[2,5,9],[7,11,14],[0,4,7],[9,12,16]],[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],[[9,12,16],[2,5,9],[4,8,11],[9,12,16]],[[5,9,12],[0,4,7],[7,11,14],[5,9,12]],[[4,7,11],[0,4,7],[2,5,9],[11,14,18]],[[0,3,7],[1,5,8],[0,3,7],[7,10,14]],[[0,4,7],[2,5,9],[5,9,12],[0,4,7]]];
let mt=0,beat=0;function music(dt){if(!AC||muted||AC.state!=='running')return;mt-=dt;if(mt>0)return;const q=m.q,low=over(m)?1.25:1,L=.46*low;mt+=L;if(mt<-1)mt=0;const c=CH[q][Math.floor(beat/6)%4],b=beat%3,key=-5+[0,2,-3,5,-2,3,-4,-7,1][q];if(b===0)tone(N(c[0]+key-12),L*2.4,.2,'triangle',0,0,MUS);else for(const n of[c[1],c[2]])tone(N(n+key),L*.8,.075,'triangle',0,0,MUS);
 if(Math.random()<(b?.38:.62)){const n=c[Math.random()*3|0]+12+(Math.random()<.2?12:0);tone(N(n+key),L*2.2,.11,'sine',0,0,MUS);if(Math.random()<.25)tone(N(n+key+2),L*.9,.08,'sine',L/2,0,MUS)}beat++}
/* ---------- the page */
const $=id=>document.getElementById(id),KEY='smells-by-appointment-1',cv=$('c'),X=cv.getContext('2d');
let m,W=0,H=0,TT=0,BB=0,PR=1,K=1,CX=0,Y0=0,RY=0,RH=0,BY=0,cell=[],paused=false,T=0,idle=0,calm=false;
const V={mode:'idle',cam:0,c:null,cc:{},o:null,i:-1,p:0,tm:0,mood:{brow:0,smile:.2,eye:1},fx:[],fly:null,mix:-2,swap:null,press:null,shake:0,say:'',panel:null,end:0,hand:0,bad:0,trans:0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...m,mute:muted?1:0}))}catch(e){}};
(()=>{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}try{m=mend(o)}catch(e){m=null}muted=!!(o&&o.mute);if(!m)m=fresh((Date.now()^Math.random()*1e9)|0)})();
try{const q=matchMedia('(prefers-reduced-motion: reduce)');calm=q.matches;q.addEventListener&&q.addEventListener('change',e=>calm=e.matches)}catch(e){}
function size(){W=Page.innerWidth;H=Page.innerHeight;const cs=getComputedStyle($('probe'));TT=(parseFloat(cs.paddingTop)||0)+8;const ib=parseFloat(cs.paddingBottom)||0;BB=H-(ib?ib+46:Math.min(46,H*.055))-4;
 PR=Math.min(2,window.devicePixelRatio||1)*V.q||1;cv.width=Math.round(W*PR);cv.height=Math.round(H*PR);lay();if(V.panel)V.panel.f();day()}V.q=1;
/* on a big computer window everything grows a little, up to 1.4 times */
function lay(){const u=V.u=W>900?clamp(H/800,1,1.4):1,w=Math.min(W-14,560*u),x=(W-w)/2,s=m.slots;const top=$('top');top.style.cssText=`left:${x}px;width:${w}px;top:${TT}px`;const by=TT+48;BY=by+48;$('beads').style.cssText=`left:${x}px;width:${w}px;top:${by}px;height:46px`;
 const rows=s>6?2:1,cols=s>6?s/2:Math.max(4,s),big=BB-TT>560;RH=(rows===2?(big?142:118):(big?92:78))*u;RY=BB-RH;const cw=Math.min((w-8)/cols,92*u),ch=(RH-8)/rows;cell=[];for(let i=0;i<s;i++)cell.push([W/2+((i%cols)-(cols-1)/2)*cw,RY+4+ch*(Math.floor(i/cols)+.5),cw,ch]);V.jk=Math.min(cw/42,ch/56,1.6*u);
 const g0=20;Y0=RY-g0*.9;K=clamp(Math.min((Y0-BY-2)/236,W/278),.55,1.7*u);Y0=RY-16*K;K=clamp(Math.min((Y0-BY-2)/236,W/278),.55,1.7*u);CX=W/2;
 const nx=$('next');nx.style.cssText=`left:${Math.min(W-62,CX+150*K)}px;top:${Math.min(Y0-64,RY-116)}px`;$('mix').style.cssText=`left:${Math.min(W-59,CX+150*K+3)}px;top:${RY-55}px`;$('price').style.cssText=`left:${x}px;width:${w}px;top:${RY}px;height:${RH}px`;$('back').style.cssText=`left:${x+w-46}px;top:${RY-50}px`;$('cap').style.bottom=H-BB+6+'px';
 const sw=Math.min(250,W*.5+8);$('say').style.cssText=`left:${W<600?6:CX-13*K-10-sw}px;top:${BY+2+(W>900?Math.max(0,Y0-BY-250*K-110):0)}px;width:${sw}px`;newsAt();hud()}
/* ---- top of the screen */
const mini=(id,px,o)=>{const c=canv(px*2,px*2),k=g;g=c.getContext('2d');g.scale(px*2/50,px*2/50);g.translate(25,27);g.lineJoin=g.lineCap='round';o?o():at(0,0,.95,()=>jar(id,{}));g=k;c.style.width=c.style.height=px+'px';return c};
const lookOf=s=>s.t==='r'?WHO[s.r]:s.t==='g'?WHO.gray:s.t==='v'?WHO[RIV[s.r].look]:s.L||(s.t==='p'?(LOOKS[s.s]||(LOOKS[s.s]=randLook(s.s))):null),LOOKS={};
function beadPic(s){const c=canv(92,92),k=g;g=c.getContext('2d');g.scale(92/46,92/46);g.translate(23,23);g.lineJoin=g.lineCap='round';oval(0,0,21.5,21.5);both(s.t==='r'||s.t==='g'?'#fbe7b0':s.t==='s'?'#dfeade':s.t==='v'?'#e8c4c0':CREAM,2.4);g.save();oval(0,0,20.5,20.5);g.clip();if(s.t==='s'||s.t==='f')icon(s.t==='f'?(s.done?'coins':'shell'):s.id,0,1,.86);else at(2,99,.62*(1/(lookOf(s).tall||1)),()=>person(lookOf(s),{brow:0,smile:s.done?1:.2,eye:s.done?0:1},0));g.restore();oval(0,0,21.5,21.5);line(s.t==='r'||s.t==='g'?GOLD:INK,2.4);
 if(s.t==='s')for(let i=0;i<s.left;i++){dot((i-(s.left-1)/2)*7,17,3,INK);dot((i-(s.left-1)/2)*7,17,2,'#e3b23a')}if(s.done===1){dot(13,13,6.6,INK);P(['M',10,13,'L',12.4,15.6,'L',16.4,10.4]);line('#ffe08a',2.4)}g=k;return c}
const spent=s=>!s||s.done||(s.t==='s'&&s.left<=0)||((s.t==='r'||s.t==='p')&&s.pat<=0);
function suggest(){/* the next place worth going to */const st=stops(m);if(over(m))return-1;for(let d=1;d<st.length;d++){const i=(m.at+d)%st.length,s=st[i];if(!spent(s)&&(s.t!=='s'||m.jars.length<m.slots))return i}return-1}
let hudKey='';function hud(){$('cn').textContent=m.coins;$('hb').style.width=m.gift/9*100+'%';$('top').style.visibility=$('beads').style.visibility=V.end?'hidden':'';const st=stops(m),sg=spent(here(m))?suggest():-1,k=JSON.stringify([m.q,m.day,m.at,sg,st.map(s=>[s.t,s.id||s.r||s.s,s.left,s.done,s.pat>0])]);if(k!==hudKey){hudKey=k;const b=$('beads');b.textContent='';if(m.first||m.day>1)st.forEach((s,i)=>{const e=document.createElement('button');e.className=(i===m.at?'on ':'')+(spent(s)?'off ':'')+(i===sg?'go':'');e.setAttribute('aria-label',s.t==='s'?S[s.id].n:s.t==='r'?REG[s.r].n:s.t==='v'?RIV[s.r].n:s.t==='f'?'Something in the mud':'A customer');e.append(beadPic(s));e.onclick=()=>go(i);b.append(e)})}
 const early=m.day===1&&!m.sold;$('coins').style.visibility=$('day').style.visibility=$('bbook').style.visibility=early||V.end?'hidden':'';$('bmap').style.visibility=m.day===1&&m.sold<3&&openQ(m)<2||V.end?'hidden':'';$('wav').style.opacity=muted?0:1;$('bsnd').setAttribute('aria-pressed',muted);
 const done=spent(here(m)),nx=$('next');nx.hidden=!(done&&V.mode==='idle'&&!V.panel&&!V.end&&!over(m)&&!V.swap&&(m.sold||m.first));$('mix').hidden=!(has(m,'bench')&&m.jars.length>1&&!V.panel&&!V.end&&(V.mode==='idle'||V.mode==='catch')&&!V.swap);$('mix').className=V.mix>-2?'on':'';day()}
function day(){const c=$('dc'),r=$('day'),w=r.clientWidth,h=40;if(!w)return;c.width=w*2;c.height=h*2;const k=g;g=c.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';const n=m.bells,x0=13,x1=w-15,X1=i=>x0+(x1-x0)*i/n,y=29,A=i=>y-sin(i/n*Math.PI)*15;
 if(m.day>=4){const a=Math.min(n,m.low),b=Math.min(n,m.low+4);g.globalAlpha=m.lowDone?.3:1;box(X1(a),y-1,Math.max(6,X1(b)-X1(a)),8,4);both('#8f7f55',1.4);g.globalAlpha=1}
 for(let i=0;i<=n;i++)dot(X1(i),A(i)+3,i<m.bell?1.4:2.2,i<m.bell?'#b9a878':BOT);const s=Math.min(m.bell,n);dot(X1(s),A(s)+3,9,INK);dot(X1(s),A(s)+3,7,over(m)?'#dfe6ea':'#f2b83c');if(over(m))dot(X1(s)-3,A(s)+1,5.4,CREAM);g=k}
/* ---- words */
let newsT=0,newsA=0;const nq=[];/* one at a time, never over a page, and under what somebody is saying */
function news(big,small,t=2.6,now){if(now){nq.unshift([big,small,t]);newsT=0}else nq.push([big,small,t]);if(nq.length>3)nq.shift()}
function newsTick(dt){const n=$('news'),h=!!(V.panel||V.end);if(n.hidden!==h)n.hidden=h;if(h)return;newsA+=dt;newsT-=dt;if(newsT<=0||nq.length&&newsA>1.4){if(n.firstChild)n.textContent='';if(nq.length){newsUp(...nq.shift());newsA=0}else newsT=0}}
const newsAt=()=>{const e=$('say');$('news').style.top=(e.hidden?BY+4:Y0-BY<340?BY-56:e.offsetTop+e.offsetHeight+14)+'px'};
function newsUp(big,small,t){const d=document.createElement('div');const b=document.createElement('strong');b.textContent=big;d.append(b);if(small)d.append(small);$('news').append(d);newsT=t;newsAt()}
function say(t,who){const e=$('say');if(!t){e.hidden=true;V.say='';newsAt();return}if(V.say===t+who)return;V.say=t+who;e.hidden=true;e.textContent='';e.className=who?'lb by':'lb';if(who){const b=document.createElement('b');b.textContent=who;e.append(b)}e.append(t);void e.offsetWidth;e.hidden=false;newsAt()}
/* ---- moving along the canal */
const calmMood=()=>V.mood={brow:0,smile:.2,eye:1,arm:0,sniff:0,blush:0};
function go(i){if(V.end||V.panel&&V.panel.lock)return;if(V.mode==='sniff'||V.mode==='swap')return;if(V.panel)shut();unprice();if(i===m.at){return}V.mix=-2;m.at=i;m.tut|=16;V.mode='move';V.c=null;V.press=null;say('');wake();SND.row();hud();idle=0;save()}
function arrive(){V.mode='idle';V.o=null;calmMood();V.want=-1;const s=here(m);if(s&&s.t==='s')say('');if(!s){m.at=0;return}
 if(s.t==='s'||s.t==='g'&&s.last){if(s.last?!s.done:s.left>0&&!over(m)){const k=m.day+':'+m.q+':'+m.at+':'+(s.left||0);V.c=V.cc[k]||(V.cc={[k]:newCatch(m)})[k];V.c.held=0;V.mode='catch'}if(s.last&&!s.done)say('Seven threads. Now, all together. Slowly.','The woman in gray')}
 else if(s.done||s.pat<=0){}
 else if(s.t==='g')say('Good morning. It was evening, and I was small. It smelled of… I have no word for it.','A woman in gray');
 else if(s.t==='r'){const w=wishOf(m,s.r);if(w){m.asked[s.r]=1;say(w.ask,REG[s.r].n)}else s.done=2}
 else if(s.t==='p')say(ASK[S[S[s.id].of?S[s.id].of[0]:s.id].f][s.ask],BUYER);
 else if(s.t==='v')rivalUp(s);
 else if(s.t==='f')say('Something is stuck in the mud here.');
 hud()}
function nextStop(){const i=suggest();if(i>=0)go(i);else if(!over(m))openMap()}
function dusk(){if(!over(m)||V.panel||V.end)return;V.mode='idle';V.c=null;say('');SND.night();mooring()}
/* ---- the jar */
function boxPos(){return[-44,-128]}
function finishCatch(){const c=V.c,s=here(m);hold(false);V.press=null;V.c=null;V.cc={};if(s.last){const j=endCatch(m,c);if(j.ok){m.fin=1;save();SND.big();V.end=1;V.et=0;ending(0);return}SND.yuck();say('Nearly. A little of the canal got in. The town will help you. Again?','The woman in gray');V.mode='move';V.tm=.6;V.cam=m.at-.001;save();return}
 const j=endCatch(m,c);SND.pop(j.q);if(j.g){SND.gold();news('A golden jar!','Worth two and a half times as much')}else if(j.isNew){SND.big();news(S[j.id].n,'A new blend! Written in your book',3.4)}else if(j.mud)news('Oh dear.',S[j.id].n+', with a bit of drain');
 burst(-44,-130,j.g?26:j.q>2?16:8,j.g?'#ffd55e':look(S[j.id].of?S[j.id].of[0]:j.id).c2);m.tut|=1;if(j.q>1&&c.loop>0)m.tut|=2;
 if(j.wait)swapUp(j);else{V.fly={j,i:m.jars.length-1,t:0,from:[-44,-128],hide:1};V.mode='idle'}
 V.after=.75;hud();save()}
function swapUp(j){V.swap=j;V.mode='swap';V.st=T;say('The shelf is full. Which one goes in the canal?')}
function swapTap(i){if(T-V.st<.45)return;const j=V.swap;delete j.wait;if(i>=0){m.jars[i]=j;m.seen[j.id]=(m.seen[j.id]||0)+1;V.fly={j,i,t:0,from:[-44,-128],hide:1}}SND.shut();hiss(.3,.1,600,.8,.05,200);splash();V.swap=m.wait=null;V.mode='idle';say('');V.after=.5;hud();save()}
const splash=()=>{for(let i=0;i<10;i++)V.fx.push({x:-110+Math.random()*30,y:18,vx:(Math.random()-.5)*80,vy:-60-Math.random()*90,g:260,t:.7,c:'#d5efe6',r:3})};
/* ---- a customer */
function tapJar(i){if(over(m)&&V.mode!=='swap'||V.end)return;wake();const s=here(m);if(V.mode==='swap'){swapTap(i);return}
 if(V.mix>-2){if(!m.jars[i])return;SND.tap();if(V.mix===-1){V.mix=i;hud();return}if(V.mix===i){V.mix=-1;return}const a=V.mix,A=m.jars[a],B=m.jars[i],j=blend(m,a,i);V.mix=-2;if(j){SND.blend();setTimeout(()=>j.isNew?SND.big():SND.pop(j.q),350);news(S[j.id].n,j.isNew?'A new blend! Written in your book':'Blended',3);V.fly={j,i:m.jars.length-1,t:0,from:[-80,-30],hide:1};delete j.isNew;m.tut|=8;save()}else{SND.no();V.shake=.4;news('These two do not speak.',A.mud||B.mud?'Muck spoils everything':S[A.id].n+' and '+S[B.id].n+' stay apart')}hud();return}
 if(!m.jars[i]||V.mode!=='idle'||!s||spent(s))return;
 if(s.t==='v'){rivalJar(s,i);return}if(s.t==='s'||s.t==='f')return;
 const o=offer(m,i);if(!o)return;SND.tap();V.o=o;V.i=i;V.mode='sniff';V.tm=0;V.fly={j:m.jars[i],i,t:0,out:1,to:[24,-88]};m.tut|=4;V.said=0;hud()}
const BUYER='Passer-by',whoIs=s=>s.t==='r'?REG[s.r].n:s.t==='g'?'A woman in gray':BUYER;
function sniffed(){const s=here(m),o=V.o,who=whoIs(s);if(o.kind==='no'){SND.no();V.mood={brow:-.7,smile:-.7,eye:1,tilt:1};V.fly={j:m.jars[V.i],i:V.i,t:0,from:[24,-88],hide:1};const h=o.hint;say(h===3?'Something died in this one.':s.t==='p'?NOPE[(s.s+V.i)%4]:h===2?'Wait. Half of it is in there. Something is missing.':h===1?'You are in the right street. Wrong door.':'No. Not even close, dear.',who);V.mode='idle';V.o=null;if(o.gone){V.leave=1.5;if(s.t==='p')s.done=2}hud();save();return}
 V.mode='price';V.max=Math.max(8,Math.ceil(o.top*1.05));V.p=clamp(Math.round(o.limit*(.38+hash(m.sold*7+m.day)*.16)),1,V.max);if(s.t==='g')V.p=6;if(o.love>1||o.love&&s.t==='g'){SND.love();V.mood={brow:.5,smile:1,eye:1,blush:1,arm:1};burst(58,-150,12,'#ffd9e0');say(s.t==='g'?'That is not it. But it is warm, and it is kind. What do I owe you?':s.t==='r'?'Oh. Oh, that is it. What do you ask?':YES[(s.s+m.day)%5],who)}else{SND.ok();V.mood={brow:.2,smile:.5,eye:1,arm:1};say(OKAY[(s.s+m.day)%4],who)}showPrice();hud()}
function showPrice(){$('price').hidden=false;$('back').hidden=here(m).t==='g';moveTag()}
function moveTag(){const w=$('price').clientWidth-116;const t=$('tag');t.style.left=58+w*V.p/V.max+'px';t.textContent=V.p;$('price').setAttribute('aria-valuenow',V.p);const f=feel(V.o,V.p),r=V.p/V.o.limit;V.f=f;V.feel=r;
 V.mood={arm:1,eye:1,blush:f>1?1:f>0?.5:0,look:f<1?-3:-1.6,brow:r<.62?.15:r<=1?.15+(r-.62)*2.4:-Math.min(1,.45+(r-1)*1.6),smile:f>1?1:f>0?.6:f===0?-.05:-Math.min(1,.5+(r-1))}}
function unprice(){if(V.mode!=='price')return;$('price').hidden=$('back').hidden=true;V.fly={j:m.jars[V.i],i:V.i,t:0,from:[24,-88],hide:1};V.mode='idle';V.o=null;calmMood()}
function closeDeal(){const s=here(m),o=V.o,j=m.jars[V.i],who=whoIs(s),p=V.p,first=s.t==='g',before=openQ(m);const r=sell(m,V.i,o,p);m.tut|=32;
 if(!r.ok){SND.huh();V.shake=.3;if(r.gone&&s.t!=='g'){$('price').hidden=$('back').hidden=true;say(BYE[(V.p+m.day)%3],who);V.mode='idle';V.fly={j,i:V.i,t:0,from:[24,-88],hide:1};V.o=null;V.mood={brow:-1,smile:-.8,eye:1};V.leave=1.2}else{V.p=Math.max(1,r.counter);say(HIGH[(p+m.day)%4]+' '+V.p+', perhaps.',who);moveTag()}hud();save();return}
 $('price').hidden=$('back').hidden=true;V.mode='idle';V.o=null;V.i=-1;SND.coin(1+Math.min(5,p/12|0));const big=r.wish?1:0;for(let i=0;i<Math.min(14,2+p/8);i++)V.fx.push({x:40,y:-95,vx:-60-Math.random()*130,vy:-90-Math.random()*130,g:420,t:.9,c:'#e8bf4a',r:4,coin:1});V.fx.push({x:20,y:-120,vx:-18,vy:-34,g:0,t:1.3,txt:'+'+p,c:'#fff3c4'});
 for(let i=0;i<r.hearts;i++){V.fx.push({x:58+(i-r.hearts/2)*16,y:-205,vx:(i-1)*10,vy:-26,g:0,t:1.4,heart:1,r:7});SND.heart(i)}V.mood={brow:.3,smile:1,eye:0,blush:1,arm:.3};
 if(first)say('Thank you. Nobody has a name for the other one. If you ever find it… I walk here, mornings.',who);else if(r.wish){SND.big();say(r.thx,who);burst(58,-150,26,'#ffd55e');if(r.full)setTimeout(()=>news(REG[s.r].n+' is happy','All three wishes, granted'),500)}else say('');if(r.up){V.cc={};V.cam=m.at}
 if(r.strand)setTimeout(()=>{SND.big();news(strands(m)===7?'All seven threads':'A thread of the nameless smell',strands(m)===7?(over(m)?'Tomorrow someone waits in ':'Someone is waiting in ')+Q[0].n:Q[REG[s.r].q].n+' trusts you: '+strands(m)+' of 7',4.5)},1500);
 if(r.opened)r.opened.forEach((q,i)=>setTimeout(()=>{SND.bell();news(Q[q].n,'A lock gate has opened. See the map',4);V.gate=1;hud()},(r.strand?5200:1300)+i*3000));
 if(r.gift)setTimeout(()=>{const f=r.gift;SND.buy();news('A thank-you from the town',f.t==='orn'?ORN[f.o]+', for your boat':f.t==='hint'?'A tip: '+S[S[f.id].of[0]].n+' + '+S[S[f.id].of[1]].n:f.t==='jar'?'A golden jar of '+S[f.id].n:f.c+' coins',3.6)},r.wish?2600:900);
 V.after=r.wish||first?1.6:1;hud();save()}
/* ---- rivals: their wares hang on the quay */
function rivalUp(s){const R=RIV[s.r];say(R.say,R.n)}
function wareTap(k){const s=here(m),R=RIV[s.r],w=s.ware[k];if(!w)return;wake();if(R.act==='swap'){V.want=V.want===k?-1:k;SND.tap();if(V.want>=0)say('That one, darling? Then give me one of yours.',R.n);return}if(m.coins<w.c){SND.no();say('That is '+w.c+'. You have '+m.coins+'. I can count.',R.n);return}if(m.jars.length>=m.slots){SND.no();say('And where would you put it?',R.n);return}if(deal(m,k)){SND.coin(2);V.fly={j:m.jars[m.jars.length-1],i:m.jars.length-1,t:0,from:[20+k*38,-60],hide:1};say(['A pleasure.','No refunds.','I will miss it.'][k],R.n);hud();save()}}
function rivalJar(s,i){const R=RIV[s.r];if(R.act==='buy'){const c=deal(m,0,i);if(c){SND.coin(2);V.fx.push({x:20,y:-120,vx:-18,vy:-34,g:0,t:1.3,txt:'+'+c,c:'#fff3c4'});say(s.done?'Enough! My cellar is full.':'Mine! '+c+' coins. Next!',R.n);hud();save()}}else if(R.act==='swap'){if(V.want>=0){const k=V.want;if(deal(m,k,i)){V.want=-1;SND.pop(2);V.fly={j:m.jars[m.jars.length-1],i:m.jars.length-1,t:0,from:[20+k*38,-60],hide:1};say('A fair swap. Almost.',R.n);V.after=1;hud();save()}}else say('First point at one of mine, darling.',R.n)}}
function digUp(){const s=here(m);if(s.t!=='f'||s.done)return;wake();const f=find(m);if(f.full){SND.no();say('No room on the shelf.');return}splash();if(f.c){SND.coin(4);say('A purse! Wet, but it still counts.');V.fx.push({x:50,y:-60,vx:0,vy:-34,g:0,t:1.3,txt:'+'+f.c,c:'#fff3c4'})}else{SND.gold();say('An old jar, still shut.');news(S[f.id].n,'Dug out of the mud',3);V.fly={j:f,i:m.jars.length-1,t:0,from:[58,-30],hide:1}}V.after=1;hud();save()}
const burst=(x,y,n,c)=>{if(calm)n=Math.min(n,6);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=40+Math.random()*120;V.fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-30,g:90,t:.5+Math.random()*.5,c,r:2+Math.random()*2.6,star:i%3===0})}};
/* ---------- panels: nothing scrolls, long lists turn over like pages */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function show(f,lock){if(V.mode==='price')unprice();if(V.press)letGo(1);V.panel={f,lock,p:0};$('dim').hidden=false;say('');f();hud()}
function shut(){V.panel=null;$('panel').hidden=$('dim').hidden=true;$('panel').textContent='';V.say='';if(V.mode!=='swap'&&V.mode!=='sniff'&&V.mode!=='move')arrive();hud();idle=0}
function frameUp(title,lock,maxH=640){const p=$('panel'),w=Math.min(W-14,470),h=Math.min(BB-TT,maxH);p.textContent='';p.style.cssText=`left:${(W-w)/2}px;width:${w}px;top:${TT+(BB-TT-h)/2}px;height:${h}px`;p.hidden=false;const hd=el('header');const t=el('h2','',title);hd.append(t);if(!lock){const x=el('button','x','✕');x.setAttribute('aria-label','Close');x.onclick=()=>{SND.shut();shut()};hd.append(x)}p.append(hd);return p}
/* cut a list into pages that fit */
function pages(main,rows,foot){let pg=[[]],h=0;const max=main.clientHeight;main.textContent='';const hs=rows.map(r=>{main.append(r);const x=r.offsetHeight+6;r.remove();return x});const all=hs.reduce((a,b)=>a+b,0);const lim=all<=max+6?max+6:max-46;rows.forEach((r,i)=>{if(h+hs[i]>lim&&pg[pg.length-1].length){pg.push([]);h=0}pg[pg.length-1].push(r);h+=hs[i]});
 const n=pg.length;V.panel.p=clamp(V.panel.p,0,n-1);const draw=()=>{main.textContent='';const b=el('div');b.style.height=n>1?max-46+'px':'auto';pg[V.panel.p].forEach(r=>b.append(r));main.append(b);if(n>1){const f=el('div','pg'),a=el('button','','‹'),z=el('button','','›');a.setAttribute('aria-label','Page before');z.setAttribute('aria-label','Next page');a.disabled=!V.panel.p;z.disabled=V.panel.p===n-1;a.onclick=()=>turn(-1);z.onclick=()=>turn(1);f.append(a,el('b','',V.panel.p+1+' of '+n),z);main.append(f)}};V.panel.turn=turn;function turn(d){const q=clamp(V.panel.p+d,0,n-1);if(q!==V.panel.p){V.panel.p=q;SND.tap();draw()}}draw()}
function openMap(){show(()=>{const p=frameUp(m.q===8&&m.port?m.port.n:'Where to?',0,590),main=el('main'),gr=el('div','map');p.append(main);main.append(gr);const list=[0,1,2,3,4,5,6,7];if(m.fin)list.push(8);const sm=BB-TT<500&&list.length>8;if(sm)gr.className='map sm';else if(BB-TT<500)gr.className='map lo';const wk=wishes(m);
 list.forEach(q=>{const b=el('button'),op=isOpen(m,q),L=PAL[q];b.style.background=`linear-gradient(160deg,${dark(L[3],.05)},${dark(L[0],.45)})`;const nm=el('strong','',Q[q].n);b.append(nm);const lock=q<7&&wk<GATE[q];
  if(lock){b.className='no';b.append(el('span','',GATE[q]-wk+(GATE[q]-wk===1?' more wish':' more wishes')))}else if(q===7){if(!op)b.className='no';b.append(el('span','',op?'The canal is down!':m.day<4?'Under water':m.lowDone?'Been there today':sm?'When the sun meets it':'When the sun meets the mud'))}else if(q===8)b.append(el('span','','A new port each time'));
  else{const s=el('span');const ws=[...new Set(wantsOf(m,q))];s.className='cr';s.append(m.fest&&m.fest.q===q?sm?'★ ':'Festival! ':sm?'':'Craves ');ws.forEach(f=>s.append(mini('',24,()=>famPic(f))));b.append(s);const d=el('span');for(let i=0;i<NEED;i++)d.append(el('i',i<strand(m,q)?'f':''));const n=(m.plan[q]||[]).filter(s=>s.t==='r'&&!spent(s)||s.t==='g'&&!s.done).length;if(n)d.append(el('em','',sm?' '+n+' ♥':' '+n+' waiting'));b.append(d)}
  if(q===m.q)b.className+=' here';if(op&&q!==m.q&&(q===0&&strands(m)===7&&!m.fin||q<7&&q>0&&!m.good[q]&&!strand(m,q)))b.className+=' go';
  b.onclick=()=>{if(!op){SND.no();return}if(q===m.q&&q!==8){shut();return}if(over(m)){SND.no();return}if(sail(m,q)){m.tut|=64;V.gate=0;V.cc={};V.panel=null;$('panel').hidden=$('dim').hidden=true;V.trans=1;V.cam=0;V.mode='move';V.tm=.5;SND.row();news(q===8?m.port.n:Q[q].n,q===8?'They crave '+m.port.want.map(f=>FNAME[f].toLowerCase()).join(' and '):Q[q].say,3);save();hud()}};gr.append(b)});
 const bed=el('button','go2','Tie up for the night');bed.style.marginTop='7px';bed.style.minHeight='44px';bed.onclick=()=>{m.bell=m.bells;save();shut();V.mode='idle';V.c=null;V.panel=null;SND.night();mooring()};p.append(bed)})}
const FPIC={hearth:'bread',clean:'soap',paper:'book',garden:'rose',work:'sawdust',beast:'dog',sky:'thunder',odd:'shell'},famPic=f=>{dot(0,-1,22,CREAM);icon(FPIC[f],0,-1,.95)};
let tab=0;function openBook(){show(()=>{const p=frameUp(['Wishes','Smells','Blends'][tab]),tb=el('div','tabs');['Wishes','Smells','Blends'].forEach((n,i)=>{const b=el('button',i===tab?'on':'',n);b.onclick=()=>{tab=i;V.panel.p=0;SND.tap();V.panel.f()};tb.append(b)});p.append(tb);const main=el('main');p.append(main);const rows=[];
 if(tab===0){const r=el('div','row'),c=mini('',62,()=>{for(let q=0;q<7;q++){const on=strand(m,q)>=NEED,a=q/7*TAU;g.save();g.rotate(a);strip(on?Q[q].src[0]:'blank',4,0,18,5,q*30,{am:.35,bare:1,gray:!on});g.restore()}oval(0,0,3.4,3.4);both(PALE)});const d=el('div');d.append(el('strong','',m.fin?S.light.n:'The smell without a name'),el('em','',m.fin?'You found it.':strands(m)+' of 7 threads. Each quarter gives one, once it trusts you.'));r.append(c,d);rows.push(r);
  REGS.filter(k=>REG[k].q<openQ(m)).sort((a,b)=>(REG[a].q-m.q?1:0)-(REG[b].q-m.q?1:0)||REG[a].q-REG[b].q).forEach(k=>{const w=REG[k].w[m.wish[k]||0];if(!w&&!m.wish[k])return;if(w&&!m.asked[k]&&!m.wish[k])return;const r=el('div','row'),d=el('div');d.append(el('strong','',REG[k].n),el('em','',w?(wishOf(m,k)?(m.asked[k]?'“'+w.ask+'”':'Has something new to ask.'):'Waiting for something this town has not opened yet.'):'All three wishes granted.'));const t=el('em','',Q[REG[k].q].n);t.style.cssText='font-size:13px;color:#a84f5c';d.append(document.createElement('br'),t);d.children[2].remove();d.append(t);t.style.display='block';r.append(mini('',44,()=>at(2,100,.66/(WHO[k].tall||1),()=>person(WHO[k],{brow:0,smile:w?.2:1,eye:w?1:0},0))),d);rows.push(r)})}
 else if(tab===1){BASE.forEach(k=>{const on=m.seen[k],q=HOME[k];if(!on&&q>=openQ(m)&&q!==7||!on&&q===7)return;const s=S[k],r=el('div','row'),d=el('div');d.append(el('strong','',on?s.n:'Not caught yet'),el('em','',(q===7?'In the mud at low water':Q[q].n)+(on?s.age<0?'. Fades overnight.':s.age>0?'. Better with every night.':'. Keeps well.':'')));const c=canv(150,76),o=g;g=c.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';on?(strip(k,2,14,71,8,10),icon(k,38,27,.0001)):strip('blank',2,18,71,7,0,{gray:1});g=o;c.style.cssText='width:75px;height:38px';r.append(mini(k,40,on?()=>icon(k,0,-2,1):()=>{oval(0,-2,16,16);both('#d8ceb1')}),d,c);rows.push(r)})}
 else{let left=0;MIX.forEach(k=>{const on=m.made[k],h=m.hint[k];if(!on&&!h){left++;return}const o=S[k].of,r=el('div','row'),d=el('div');d.append(el('strong','',on?S[k].n:'Something new'),el('em','',S[o[0]].n+' + '+S[o[1]].n));r.append(mini(k,46,on?null:()=>icon(k,0,0,.95)),d);rows.push(r)});const r=el('div','row'),d=el('div');d.append(el('strong','',left?left+' blends still to find':'Every blend is in the book'),el('em','',has(m,'bench')?'Tap the funnel, then two jars. A pair that does not match costs nothing.':'Two smells in one jar can become a third. A blending bench helps: buy one at your mooring.'));r.append(d);rows.push(r)}
 pages(main,rows)})}
/* the evening: what the day brought, what can be built, what tomorrow holds */
function mooring(){m.night=1;save();show(()=>{const p=frameUp('Evening, day '+m.day,1,680),small=BB-TT<470;const c=canv(1,1),w=p.clientWidth-20,h=small?86:Math.min(190,(BB-TT)*.27);c.width=w*2;c.height=h*2;c.style.cssText=`width:${w}px;height:${h}px;border-radius:12px;display:block;margin:0 auto 6px;flex:none`;V.boat=[c,w,h];paintBoat();p.append(c);
 const s=el('div');s.style.cssText='flex:none;text-align:center;font-size:15px;padding:0 4px 6px;line-height:1.25';s.textContent=(m.dsold?m.dsold+(m.dsold===1?' jar sold, ':' jars sold, ')+m.dcoin+' coins. ':'A quiet day on the water. ')+(m.next?'Tomorrow: '+m.next.n+' in '+Q[m.next.q].n+'. They will want '+FNAME[m.next.f].toLowerCase()+'!':m.dbest&&!small?'Best sale: '+S[m.dbest[0]].n+', '+m.dbest[1]+'.':'');p.append(s);
 const main=el('main');p.append(main);const b=el('button','go2','Good morning');b.style.minHeight=small?'46px':'52px';b.textContent='Sleep until morning';b.onclick=()=>{sleep(m);V.boat=null;V.panel=null;$('panel').hidden=$('dim').hidden=true;V.cc={};V.cam=0;V.trans=1;V.mode='move';V.tm=.4;SND.bell();if(m.fest)news(m.fest.n,Q[m.fest.q].n+' wants '+FNAME[m.fest.f].toLowerCase()+' today',4);else news('Day '+m.day,Q[m.q].n,2);save();hud()};p.append(b);
 const rows=shop(m).slice(0,small?4:5).map(r=>{const e=el('div','row'),d=el('div');d.append(el('strong','',r.n),el('em','',r.d));const u=el('button','b',r.c);u.setAttribute('aria-label','Buy '+r.n+' for '+r.c);u.disabled=m.coins<r.c;u.onclick=()=>{if(buy(m,r.id)){SND.buy();save();lay();V.panel.f();V.boatPop=1}};e.append(d,u);return e});if(!rows.length)rows.push(el('div','row','Your boat has everything a boat can have.'));const mine=el('div','');pages(main,rows)},1)}
function paintBoat(){if(!V.boat)return;const[c,w,h]=V.boat,o=g;g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#24395a');G.addColorStop(.7,'#c98a86');G.addColorStop(1,'#e9b98a');g.fillStyle=G;g.fillRect(0,0,w,h);const s=Math.min(h/215,w/360);dot(w*.84,h*.24,h*.1,'#f7ecd6');g.save();g.translate(w/2,h-26*s-6);g.save();g.rotate(sin(T*1.1)*.012);g.scale(s,s);boat(m,T);g.restore();g.restore();g.fillStyle='#1c4a45';g.fillRect(0,h-13*s-6,w,40);for(let i=0;i<3;i++){g.beginPath();for(let x=0;x<=w;x+=6)g.lineTo(x,h-10*s-3+i*7+sin(x*.05+T*1.4+i*2)*2);line(i?'#3f7a6e':GOLD,1.6)}g=o}
/* ---- the ending */
const END=[['','She holds the jar with both hands. Then she breathes in.'],['','“It was evening. I had been lost all day.”'],['','“I came round the corner, and there was one window. Somebody had left it lit. For me.”'],['','“That is what it smells of. Bread and soap and paper and rain. And someone still awake.”'],['name','The whole town has come out to see what all the light is about.'],['','Bakers and cats and captains. You know what every one of them misses.'],['end','']];
function ending(i){V.ec=i;const c=$('cap');say('');c.hidden=false;c.textContent='';V.et=0;const e=END[i];if(!e){return}const s=el('span');if(e[0]==='end'){s.append(el('strong','',S.light.n));s.append(document.createElement('br'),`Found on day ${m.day}. ${m.sold} jars sold, ${Object.keys(m.made).length} of 14 blends, ${wishes(m)} of 72 wishes. Beyond the last lock, the sea is open.`);c.append(s);const b=el('button','go2','Sail on');b.style.cssText='max-width:300px;margin:10px auto 0;pointer-events:auto';b.onclick=()=>{m.finSeen=1;V.end=0;c.hidden=true;m.bell=Math.min(m.bell+1,m.bells);const s=here(m);if(s&&s.t==='g')s.done=1;V.mode='idle';V.cam=m.at;news('The sea is open','A new port each time. See the map',4);save();hud()};c.append(b);SND.big()}else{s.textContent=e[1];c.append(s);if(i===4)SND.big()}hud()}
/* ---------- the picture */
const SKY=[['#f3c7ae','#f8e3c2'],['#a9d0cf','#f4ecd0'],['#9cc7c4','#f6e9c4'],['#e8a98c','#f9dba6'],['#4a4f7c','#d98f86'],['#1c2b4a','#4f5f86']];
const UL=150,PX=g=>0;let PM=null,PA=null,PI2=null;function lanes(){const A=[-44,-196];PM=even(t=>{const u=1-t;/* backwards from the jar */const p=[A,[-40,-236],[36,-262],[58,-150]];return[u*u*u*p[0][0]+3*u*u*t*p[1][0]+3*u*t*t*p[2][0]+t*t*t*p[3][0],u*u*u*p[0][1]+3*u*u*t*p[1][1]+3*u*t*t*p[2][1]+t*t*t*p[3][1]]});PA=even(t=>[-44-t*150,-196-sin(t*2.6)*26-t*20]);PI2=even(t=>[-44+sin(t*3)*3,-196+t*44])}
lanes();
function drawStream(c){const n=PM.length,ni=PI2.length,na=PA.length,sx=ST/UL;for(const s of c.seg){if(s.b<c.d-na*sx||s.a>c.d+n*sx)continue;const id=s.t==='b'?'muck':s.t==='s'?c.twin:s.t==='o'?'gold':s.t==='w'?s.w:c.id;let run=[],s0=0,br=0;const flush=()=>{if(run.length>2)ribbon(run,s0,id,s.t==='b'?9:10,{al:s.eaten?.25:1});run=[]};
  for(let x=Math.ceil(s.a/sx)*sx;x<s.b;x+=sx){const u=(x-c.d)/sx;let p=null,b=0;if(u>=n-1)break;if(u>=0){const i=u|0,q=u-i;p=[PM[i][0]+(PM[i+1][0]-PM[i][0])*q,PM[i][1]+(PM[i+1][1]-PM[i][1])*q];b=1}else{const v=-u,i=v|0;let took=false;for(const l of c.log)if(x>=l[0]&&x<l[1]){took=true;break}const L=took?PI2:PA;if(i<L.length-1){const q=v-i;p=[L[i][0]+(L[i+1][0]-L[i][0])*q,L[i][1]+(L[i+1][1]-L[i][1])*q];b=took?2:3}}
   if(!p){flush();continue}if(run.length&&b!==br&&!(br!==1&&b===1)){flush()}if(!run.length)s0=x*UL;run.push(p);br=b}flush();
  if(s.t==='b'&&!s.eaten){const u=(s.a-c.d)/sx+4;if(u>0&&u<n-1){const p=PM[u|0];at(p[0],p[1],1,()=>{oval(0,0,9,8);both('#8d8a43',2);dot(-3.4,-1,1.7,INK);dot(3.2,-1,1.7,INK);P(['M',-6,-5,'L',-1.6,-3,'M',6,-5,'L',1.6,-3,'M',-3,5,'Q',0,2,3,5]);line(INK,1.6)})}}}}
let pose={brow:0,smile:.2,eye:1,arm:0,sniff:0,blush:0,tilt:0,look:-1.6},sky1=null,skyK='';
function mood(dt){const M=V.mood,k=Math.min(1,dt*11);for(const x of['brow','smile','eye','arm','sniff','blush','tilt','look'])pose[x]+=((M[x]??(x==='eye'?1:x==='look'?-1.6:0))-pose[x])*k}
function drawSky(){const n=m.bells,f=clamp(V.sun==null?m.bell/n:V.sun,0,1)*4+(over(m)||V.end?1:0),i=Math.min(4,f|0),q=f-i,a=mixc(SKY[i][0],SKY[i+1][0],q),b=mixc(SKY[i][1],SKY[i+1][1],q);const G=g.createLinearGradient(0,0,0,Y0);G.addColorStop(0,a);G.addColorStop(1,b);g.fillStyle=G;g.fillRect(0,0,W,Y0+20);
 const sx=W*(.12+.76*Math.min(1,f/4)),sy=Y0-Math.max(60,(Y0-BY)*(.62+.3*sin(Math.min(1,f/4)*Math.PI))),R=30*K;g.strokeStyle=f>4.4?'#dfe6ea55':'#fff3c866';g.lineWidth=2;for(let r=1;r<5;r++){g.beginPath();g.arc(sx,sy,R*(1+r*.55),0,TAU);g.stroke()}g.beginPath();for(let k=0;k<24;k++){const t=k*TAU/24+T*.02;g.moveTo(sx+cos(t)*R*1.2,sy+sin(t)*R*1.2);g.lineTo(sx+cos(t)*R*(k&1?2.4:3.2),sy+sin(t)*R*(k&1?2.4:3.2))}g.stroke();dot(sx,sy,R,f>4.4?'#eef0e6':'#fbe9b6');
 g.strokeStyle='#ffffff66';g.lineWidth=2.4;for(let k=0;k<4;k++){const x=((k*211+T*5-V.cam*20)%(W+260)+W+260)%(W+260)-130,y=BY+20+k*37*K;g.beginPath();g.moveTo(x-60,y);g.bezierCurveTo(x-20,y-20,x+10,y-18,x+20,y-4);g.bezierCurveTo(x+26,y+8,x+8,y+10,x+10,y);g.moveTo(x+14,y-10);g.bezierCurveTo(x+40,y-24,x+70,y-10,x+80,y);g.stroke()}return f}
function hand(x,y,dn){g.save();g.translate(x,y);if(dn){g.globalAlpha=.6;for(let i=0;i<2;i++){oval(0,0,15+((T*1.4+i*.5)%1)*20,15+((T*1.4+i*.5)%1)*20);line('#fff',2.4)}g.globalAlpha=1}g.translate(0,dn?0:-9);g.scale(1.15,1.15);P(['M',-5,-2,'C',-5,-8,5,-8,5,-2,'L',5,17,'C',9,14,13,16,12,20,'C',17,17,20,21,19,25,'C',25,24,26,30,24,36,'C',22,50,14,54,4,54,'C',-6,54,-10,46,-16,36,'C',-20,30,-14,26,-10,30,'L',-5,35,'Z']);both('#fffaf0',2.6);P(['M',5,17,'L',5,27,'M',12,20,'L',12,28,'M',19,25,'L',19,31]);line(INK,1.8);g.restore()}
function draw(){g=X;g.setTransform(PR,0,0,PR,0,0);g.lineJoin=g.lineCap='round';if(V.end){drawEnd();return}const q=m.q,F=drawSky(),night=F>4.3,tw=town(q,K,PR),st=stops(m),cam=V.cam,ox=CX+58*K;
 /* far roofs */
 const fw=460*K,fx=-((cam*SP*.35*K)%fw)-fw;for(let x=fx;x<W;x+=fw)g.drawImage(tw.far,x,Y0-300*K,fw+1,300*K);g.fillStyle=night?'#1c2b4a55':'#fff6e022';g.fillRect(0,Y0-300*K,W,300*K);
 /* houses */
 const n0=Math.floor(cam-(ox/K+140)/SP)-0,n1=Math.ceil(cam+((W-ox)/K+140)/SP);for(let i=n0;i<=n1;i++){const v=((i*7+q)%4+4)%4,x=ox+(i-cam)*SP*K;g.drawImage(tw.h[v],x-(SP/2+18)*K,Y0-(HH+2)*K,(SP+36)*K,(HH+12)*K)}
 if(night){g.fillStyle='#16234466';g.fillRect(0,0,W,Y0)}
 /* quay */
 const qh=BB-Y0;g.fillStyle='#b9a583';g.fillRect(0,Y0-7*K,W,9*K);g.fillStyle=INK;g.fillRect(0,Y0-8*K,W,2);g.fillStyle='#8b7a62';g.fillRect(0,Y0+2*K,W,18*K);g.strokeStyle='#5f5344';g.lineWidth=1.6;for(let i=-1;i<W/(34*K)+1;i++){const x=i*34*K-((cam*SP*K)%(34*K));g.strokeRect(x,Y0+2*K,34*K,18*K)}
 /* water */
 const wy=Y0+14*K,WG=g.createLinearGradient(0,wy,0,H);WG.addColorStop(0,night?'#24476a':'#4f8f86');WG.addColorStop(1,night?'#0f2233':'#17443e');g.fillStyle=WG;g.fillRect(0,wy,W,H-wy);for(let i=0;i<9;i++){const y=wy+12+i*i*3.4*K+i*7;if(y>H)break;g.beginPath();for(let x=-10;x<=W+10;x+=14)g.lineTo(x,y+sin(x*.022/(1+i*.12)+T*(.9-i*.05)+i*1.9)*(2+i*.7));g.strokeStyle=i%3===0?'#c7a05088':'#ffffff2e';g.lineWidth=1.6+i*.25;g.stroke()}
 /* people and niches on the quay */
 g.save();g.translate(ox,Y0-3*K);g.scale(K,K);for(let i=0;i<st.length;i++){const x=(i-cam)*SP;if(Math.abs(x)>W/K)continue;const s=st[i],me=i===m.at&&V.mode!=='move';g.save();g.translate(x,0);drawStop(s,me,i);g.restore()}g.restore();
 drawBoat();
 /* the stream and the jar */
 g.save();g.translate(CX,Y0);g.scale(K,K);if(V.mode==='catch'&&V.c){const c=V.c,L=Math.min(1,total(c)),bad=V.bad>0;drawStream(c);const sh=bad?sin(T*60)*2.4:0;g.save();g.translate(-44+sh,-128);if(c.on)g.scale(1+.03*sin(T*22),1-.02*sin(T*22));g.scale(1.25,1.25);jar(c.id,{fam:c.last?'mix':0,fill:L,open:1,t:T,mud:total(c)>.2&&judge(c).q===0&&!c.last});g.restore();
  if(!c.on)at(-44,-164,1,()=>{g.rotate(-.5);box(-11,-9,22,9,3);both('#c99a62',2)});else at(-20,-168,1,()=>{g.rotate(.9);box(-11,-9,22,9,3);both('#c99a62',2)});if(L>0){g.beginPath();g.arc(-44,-126,45,-1.571,-1.571+TAU*L);line('#15352faa',8);line(L>.98?'#fff3b8':'#f0c94e',4.4)}}
 if(V.mode==='swap'&&V.swap)at(-44,-128,1.3,()=>jar(V.swap.id,{q:V.swap.q,gold:V.swap.g,mud:V.swap.mud,t:T}));
 g.restore();
 drawRack();drawFx();if(V.trans>0){const a=V.trans;g.fillStyle='#1f5147';const x=W*(1-a)*1.3-W*.3;g.globalAlpha=Math.min(1,a*1.6);g.fillRect(0,0,W,H);g.globalAlpha=1}hints()}
function drawStop(s,me,i){if(s.t==='s'){g.save();g.translate(0,-140);niche(s.id,s.left,T,me&&V.c&&V.c.on?1:0);if(s.left>0&&!me){const p=[];for(let k=0;k<26;k++)p.push([-4+sin(k*.12)*14-k*.4,-60-k*ST*.75]);ribbon(p,-T*30,s.id,8,{al:.9})}g.restore();return}
 if(s.t==='f'){at(0,-6,1.5,()=>{P(['M',-34,4,'Q',-22,-22,0,-20,'Q',24,-22,36,4,'Z']);both('#6a6147');if(!s.done){g.save();g.rotate(.35);g.translate(2,-30);box(-9,-20,18,16,4);both('#c99a62');box(-13,-6,26,16,3);both('#a9c3bd');g.restore();P(['M',-20,-2,'Q',-6,-14,14,-8,'Q',26,-6,32,4,'L',-28,4,'Z']);both('#6a6147');for(let k=0;k<3;k++){const a=T*2+k*2.1;dot(cos(a)*30,-42+sin(a*1.3)*8,2,'#ffe9a0')}}});return}
 const L=lookOf(s),M=me?pose:{brow:0,smile:s.done?1:.15,eye:s.done?0:1},R=ring(s.t==='r'||s.t==='g',Math.min(3,K*PR)),left=s.pat<=0||s.done===2,hy=-150*Math.max(.86,L.tall||1);
 if(s.t!=='v'){g.globalAlpha=spent(s)?.55:1;g.drawImage(R,4-75,hy-75,150,150);g.globalAlpha=1;
  if(!spent(s))wantRing(s,4,hy)}
 if(me&&V.mode==='price'&&V.f>0)for(let i=0;i<V.f;i++)at(4+(i-(V.f-1)/2)*24,hy-82+sin(T*5+i)*2,.95,()=>{P(['M',0,8,'C',-16,-3,-8,-14,0,-5,'C',8,-14,16,-3,0,8,'Z']);both('#d9566b',2.4)});
 g.save();if(left&&me)g.globalAlpha=.85;person(L,M,T+i*.7);g.restore();
 if(s.t==='v'){const R=RIV[s.r];if(R.act!=='buy'&&!s.done){box(-62,-52,124,10,3);both('#8a6242');s.ware.forEach((w,k)=>{const x=-38+k*38;if(w){g.save();g.translate(x,-76-(V.want===k&&me?8+sin(T*6)*2:0));g.scale(.86,.86);jar(w.id,{});dot(0,8,13,CREAM);icon(w.id,0,8,.58);g.restore();if(w.c){box(x-15,-48,30,20,5);both(CREAM,1.8);g.fillStyle=INK;g.font='700 15px Georgia,serif';g.textAlign='center';g.fillText(w.c,x,-33)}}})}else if(R.act==='buy'){box(-62,-50,58,50,4);both('#8a6242');box(-66,-56,66,10,3);both('#a88a62');at(-33,-24,.9,()=>IC.coins())}}}
/* what they long for, going round their head: in full color, as a gray shape, or only the kind of thing */
function wantRing(s,x,y){let id,o={};if(s.t==='g'){for(let q=0;q<7;q++){const on=strand(m,q)>=NEED,p=[];const a0=q/7*TAU+T*.12;for(let i=0;i<=11;i++){const a=a0+i*ST/50;p.push([x+cos(a)*50,y+sin(a)*50])}ribbon(p,T*12,on?Q[q].src[0]:'blank',8,{am:.45,gray:!on,bare:!on})}return}
 if(s.t==='r'){const n=m.wish[s.r]||0;id=wishOf(m,s.r);if(!id)return;id=id.id;if(n===1)o={gray:1};if(n===2){riddle(x,y,id);return}}else{id=s.id;const see=has(m,'nose')?2:s.see;if(see===1)o={gray:1};if(!see){riddle(x,y,null,S[S[id].of?S[id].of[0]:id].f);return}}
 swirl(id,x,y,50,T,9,{...o,am:.62});if((m.day<3||has(m,'nose'))&&!o.gray){dot(x+45,y-43,15,INK);dot(x+45,y-43,13,CREAM);icon(id,x+45,y-43,.6)}}
function riddle(x,y,id,f){g.font='700 24px Georgia,serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<5;i++){const a=-2.6+i*1.05+sin(T*.7)*.1,px=x+cos(a)*50,py=y+sin(a)*50;if(f&&i%2===0)icon(FPIC[f],px,py,.52);else{g.fillStyle=INK;g.fillText('?',px,py)}}g.textBaseline='alphabetic'}
/* you, at the front of your boat */
function drawBoat(){g.save();g.translate(CX,Y0);g.scale(K,K);const bob=sin(T*1.3)*1.6,c=V.mode==='catch'&&V.c;g.translate(0,bob);g.save();g.translate(-96,34);g.scale(-.92,.92);const y=c&&V.bad>0;person(WHO.me,{brow:y?-.9:c&&c.on?.5:.1,smile:y?-1:V.after>0?1:.4,eye:c&&c.on&&!y?0:1,look:-2,sniff:c&&c.on?.6:0,blush:y?0:.4,tilt:c?-1:0},T);
 /* sleeves */const up=V.mode==='catch'||V.mode==='swap'?1:0;const hx=-36,hy=up?-162:-60;P(['M',-20,-100,'Q',-34,up?-96:-78,hx+4,up?-140:hy]);line(INK,15);line('#d9777a',11);dot(hx+2,up?-143:hy,6.6,INK);dot(hx+2,up?-143:hy,5,WHO.me.sk);P(['M',20,-100,'Q',34,-78,up?-6:16,up?-112:-60]);line(INK,15);line('#c96a6e',11);if(up){P(['M',10,-94,'Q',-16,-106,hx+4,-132]);line(INK,14);line('#d9777a',10);dot(hx+2,-128,6.4,INK);dot(hx+2,-128,4.8,WHO.me.sk)}else{dot(16,-60,6.4,INK);dot(16,-60,4.8,WHO.me.sk)}g.restore();g.restore();
 /* the side of the boat, with the shelf */const w=Math.min(W+60,620*V.u),x=CX-w/2,r=RY-8;g.fillStyle='#6d4433';box(x,r,w,RH+14,14);both('#6d4433',2.6);const HB=BB+4,hh=Math.max(26,Math.min(60,H-HB));P(['M',x-20,HB-4,'L',x+w+20,HB-4,'C',x+w,HB+hh*.7,x+w-60,HB+hh,x+w-90,HB+hh,'L',x+90,HB+hh,'C',x+60,HB+hh,x,HB+hh*.7,x-20,HB-4,'Z']);both('#1f5147',2.6);P(['M',x-10,HB+7,'L',x+w+10,HB+7]);line(GOLD,3);for(let i=0;i<6;i++)whip(x+w*(.12+i*.15),HB+36,i<3?1:-1)}
function slotXY(i){const c=cell[i];return[c[0],c[1]]}
function drawRack(){const rows=m.slots>6?2:1;for(let r=0;r<rows;r++){const c=cell[r*m.slots/2]||cell[0],y=c[1]+c[3]/2-3;g.fillStyle='#4a2c22';g.fillRect(CX-Math.min(W,600*V.u)/2+6,y-c[3]+9,Math.min(W,600*V.u)-12,c[3]-8);g.fillStyle=GOLD;g.fillRect(CX-Math.min(W,600*V.u)/2+6,y,Math.min(W,600*V.u)-12,3)}
 const s=here(m),deal=V.mode==='idle'&&s&&!spent(s)&&(s.t==='p'||s.t==='r'||s.t==='g'||s.t==='v'&&(RIV[s.r].act==='buy'||V.want>=0)),k=V.jk;for(let i=0;i<m.slots;i++){const[x,y,w,h]=cell[i],j=m.jars[i];if(!j||V.fly&&V.fly.i===i){oval(x,y+h/2-6,w*.3,4);g.fillStyle='#00000040';g.fill();if(!j&&!(V.fly&&V.fly.i===i)){at(x,y+1,k*.8,()=>{P(JAR.hearth[0]);line('#8a5f48',2)});continue}if(!j)continue;if(V.fly&&V.fly.i===i)continue}if((V.mode==='price'||V.mode==='sniff')&&i===V.i)continue;const lift=V.mix===i?-7:deal||V.mode==='swap'||V.mix===-1?-Math.abs(sin(T*3+i*.8))*4:0;drawJar(j,x,y+1+lift+(V.press&&V.press.jar===i?2:0),k*.93)}
 if(V.fly){const f=V.fly,e=Math.min(1,f.t/.32),q=e*e*(3-2*e),[tx,ty]=cell[Math.min(f.i,cell.length-1)],P0=p=>[CX+p[0]*K,Y0+p[1]*K],a=f.out?[tx,ty]:P0(f.from),b=f.out?P0(f.to):[tx,ty];drawJar(f.j,a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q-sin(q*Math.PI)*40,k*(f.out?1-.2*q:1.2-.27*q))}
 if(V.mode==='price'||V.mode==='sniff'&&(!V.fly)){const j=m.jars[V.i];if(j){drawJar(j,CX+24*K,Y0-88*K,K*.95);if(V.mode==='sniff'){g.save();g.translate(CX,Y0);g.scale(K,K);const p=[],e=Math.min(1,(V.tm-.3)*2.4);for(let i=0;i<30*e;i++){const u=i/30;p.push([24-sin(u*3)*16+u*14,-116-u*36])}ribbon(p,-T*70,j.mud?'muck':j.id,7,{am:.6});g.restore()}}}
}
function drawJar(j,x,y,s){at(x,y,s,()=>{jar(j.id,{mud:j.mud,gold:j.g,t:T*.35});if(!j.mud){oval(0,4,12.5,12);both(CREAM,1.6);icon(j.id,0,4,S[j.id].of?.6:.54);for(let i=0;i<j.q;i++)star(( i-(j.q-1)/2)*9,20,4.4)}})}
const star=(x,y,r)=>{g.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-1.571,q=k&1?r*.45:r;g.lineTo(x+cos(a)*q,y+sin(a)*q)}g.closePath();both('#ffe08a',1.3)};
function drawFx(){g.save();g.translate(CX,Y0);g.scale(K,K);for(const f of V.fx){g.globalAlpha=Math.min(1,f.t*2.5);if(f.txt){g.font='700 24px Georgia,serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle=INK;g.strokeText(f.txt,f.x,f.y);g.fillStyle=f.c;g.fillText(f.txt,f.x,f.y)}else if(f.heart){at(f.x,f.y,f.r/10,()=>{P(['M',0,8,'C',-16,-3,-8,-14,0,-5,'C',8,-14,16,-3,0,8,'Z']);both('#d9566b',2.6)})}else if(f.star)star(f.x,f.y,f.r*1.7);else{dot(f.x,f.y,f.r+1.2,f.coin?'#8a6a1c':'#15352f66');dot(f.x,f.y,f.r,f.c)}}g.globalAlpha=1;g.restore()}
/* a hand shows each new move once, without words, when nobody touches anything for two seconds */
/* over the price, which lies above the picture, the hand is a small picture of its own */
let hdDone=0;function handUp(x,y){const e=$('hd');if(!hdDone){hdDone=1;const k=g;g=e.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';hand(30,17,false);g=k}e.hidden=false;e.style.transform=`translate(${x-30}px,${y-8}px)`}
function hints(){const hd=$('hd');if(V.mode!=='price'||m.tut&32||idle<2||V.press||ps)hd.hidden=true;if(V.panel||V.end||V.press||V.mode==='move')return;const s=here(m),U=(x,y)=>[CX+x*K,Y0+y*K],w=V.mode==='catch'?V.c&&V.c.held?.35:(m.tut&2&&m.tut&1?99:1.7):2;if(idle<w)return;
 if(V.mode==='catch'&&V.c){const c=V.c,q=c.seg.find(s=>c.d>=s.a-.05&&c.d<s.b-.02);hand(...U(-44,-96),!!q&&q.t!=='b');V.demo=!!q&&q.t!=='b'}
 else if(V.mode==='price'&&!(m.tut&32)){const r=$('price'),x=parseFloat(r.style.left)+parseFloat($('tag').style.left);handUp(x+sin(T*2)*34,RY+RH*.5+14)}
 else if(V.mode==='idle'&&s&&!spent(s)&&(s.t==='g'||s.t==='p'||s.t==='r')&&!(m.tut&4)&&m.jars.length)hand(cell[0][0]+6,cell[0][1]+8,(T%1.2)<.6);
 else if(V.mode==='idle'&&s&&s.t==='f'&&!s.done)hand(...U(58,-40),(T%1.2)<.6)}
/* the last scene: everybody on the quay, windows coming on one by one */
function drawEnd(){const e=V.ec||0,t=V.etot||0;const f=drawSky();const tw=town(0,K,PR),pan=e<4?0:Math.min(REGS.length+1,(V.epan||0));g.fillStyle='#16234488';g.fillRect(0,0,W,Y0);const ox=CX;for(let i=-3;i<14;i++){const v=((i*7)%4+4)%4,x=ox+(i-pan*.42)*SP*K;if(x<-SP*K||x>W+SP*K)continue;g.drawImage(tw.h[v],x-(SP/2+18)*K,Y0-(HH+2)*K,(SP+36)*K,(HH+12)*K)}g.fillStyle=`rgba(18,28,58,${e<2?.62:e<4?.5:.3})`;g.fillRect(0,0,W,Y0+2);
 if(e>=2){const G=g.createRadialGradient(CX,Y0-190*K,6,CX,Y0-190*K,(e>3?330:170)*K);G.addColorStop(0,'#ffdf8ecc');G.addColorStop(1,'#ffdf8e00');g.fillStyle=G;g.fillRect(0,0,W,Y0)}
 g.fillStyle='#6d6150';g.fillRect(0,Y0-7*K,W,24*K);const WG=g.createLinearGradient(0,Y0,0,H);WG.addColorStop(0,'#28476a');WG.addColorStop(1,'#0f2233');g.fillStyle=WG;g.fillRect(0,Y0+14*K,W,H);for(let i=0;i<7;i++){g.beginPath();for(let x=-10;x<=W+10;x+=14)g.lineTo(x,Y0+26*K+i*i*4+i*9+sin(x*.02+T*.8+i*2)*3);line(i%2?'#ffdf8e55':'#ffffff22',2)}
 if(e>=4){g.save();g.translate(CX,Y0-3*K);g.scale(K,K);REGS.forEach((k,i)=>{const x=(i+1)*100-(V.epan||0)*100;if(Math.abs(x)<W/K+80){g.save();g.translate(x,0);person(WHO[k],{brow:.4,smile:1,eye:(i*7+(T*.7|0))%5?1:0,blush:.6},T+i);g.restore();at(x-34,-74,.7,IC.light)}});g.restore()}
 g.save();g.translate(CX-(e>=4?(V.epan||0)*100*K:0),Y0-3*K);g.scale(K,K);const p=e===0?{sniff:1,eye:0,smile:.1,arm:1}:e===1?{brow:.6,smile:0,eye:1,arm:1}:{brow:.5,smile:1,eye:e===3?0:1,blush:1,arm:1};g.drawImage(ring(1,Math.min(3,K*PR)),-75,-216,150,150);for(let q=0;q<7;q++){const P0=[],a0=q/7*TAU+T*.25;for(let i=0;i<=15;i++){const a=a0+i*ST/50;P0.push([cos(a)*50,-141+sin(a)*50])}ribbon(P0,T*16,Q[q].src[0],9,{am:.45})}person(WHO.gray,p,T);at(-40,-92,1.05,()=>{const G=g.createRadialGradient(0,0,4,0,0,46);G.addColorStop(0,'#ffe9a0cc');G.addColorStop(1,'#ffe9a000');g.fillStyle=G;g.fillRect(-50,-50,100,100);jar('light',{t:T,gold:1})});g.restore()}
/* ---------- touch: a tap, a hold, a slide sideways. Nothing reads up or down except to let go of it */
const zone=(x,y)=>{for(let i=0;i<m.slots;i++){const[a,b,w,h]=cell[i];if(Math.abs(x-a)<=w/2&&Math.abs(y-b)<=h/2)return i}return-1};
const snap=c=>c&&JSON.stringify(c);
function letGo(cancel){const p=V.press;V.press=null;if(!p)return;hold(false);if(p.hold&&V.c){const c=V.c;c.on=0;if(!cancel)SND.shut();else if(p.t<.25&&p.snap)Object.assign(c,JSON.parse(p.snap));else if(!c.seg.some(s=>s.t==='b'&&c.d>=s.a&&c.d<s.b))c.held=1/* taken away: the air stands still until the next touch */}}
function down(e){if(V.press||e.button>0)return;idle=0;wake();const x=e.clientX,y=e.clientY,p={id:e.pointerId,x,y,t:0,jar:-1};if(V.end){p.end=1;V.press=p;return}if(V.panel)return;if(V.mode==='move')return;V.press=p;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const j=y>RY-6&&y<BB+6?zone(x,y):-1;p.jar=j;if(j>=0||y>RY-4)return;
 const u=(x-CX)/K-58,v=(y-Y0)/K,st=stops(m);const di=Math.round(u/SP+V.cam);if(di!==m.at&&st[di]&&Math.abs(u/SP+V.cam-di)<.3&&v<4&&V.mode!=='price'&&V.mode!=='sniff'&&V.mode!=='swap'){p.to=di;return}
 if(V.mode==='swap'){p.dump=1;return}
 if(V.mode==='catch'&&V.c&&!V.c.done){p.snap=snap(V.c);p.hold=1;V.c.held=0;SND.open();return}
 const s=here(m);if(s&&s.t==='f'&&!s.done)p.dig=1;else if(s&&s.t==='v'&&!s.done&&v>-112&&v<0){const k=Math.round((u+38)/38);if(k>=0&&k<3)p.ware=k}else p.free=1}
function moved(e){const p=V.press;if(!p||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(p.t<.25&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){letGo(1);return}if(Math.hypot(dx,dy)>24)p.far=1}
function up(e){const p=V.press;if(!p||p.id!==e.pointerId)return;if(p.end){V.press=null;if(!p.far)endTap();return}if(p.hold){letGo(0);return}V.press=null;if(p.far)return;if(p.jar>=0)tapJar(p.jar);else if(p.to!=null)go(p.to);else if(p.dig)digUp();else if(p.ware!=null)wareTap(p.ware);else if(p.dump)swapTap(-1);else if(p.free&&V.mode==='idle'){if(V.mix>-2){V.mix=-2;hud()}else if(spent(here(m))&&!(V.after>.4)&&!over(m))nextStop()}}
const lost=e=>{const p=V.press;if(p&&p.id===e.pointerId)letGo(1)};
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',moved);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',lost);cv.addEventListener('lostpointercapture',e=>{const p=V.press;if(p&&p.id===e.pointerId)letGo(1)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
function endTap(){if(V.et<.7||V.ec>=END.length-1)return;SND.tap();ending(V.ec+1)}
/* the price: slide sideways, let go to agree */
const pr=$('price');let ps=null;pr.addEventListener('pointerdown',e=>{if(ps||V.mode!=='price')return;idle=0;wake();ps={id:e.pointerId,x:e.clientX,y:e.clientY,p:V.p,t:performance.now()};try{pr.setPointerCapture(e.pointerId)}catch(_){}$('tag').className='dn'});
const psOff=()=>{if(ps&&V.mode==='price'){V.p=ps.p;moveTag()}ps=null;$('tag').className=''};
pr.addEventListener('pointermove',e=>{if(!ps||ps.id!==e.pointerId||V.mode!=='price')return;const dx=e.clientX-ps.x,dy=e.clientY-ps.y;if(performance.now()-ps.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){psOff();return}idle=0;const v=clamp(Math.round(ps.p+dx/(pr.clientWidth-116)*V.max),1,V.max);if(v!==V.p){const f=V.f;V.p=v;moveTag();SND.tick();if(f!==V.f&&V.f<0)SND.huh()}});
pr.addEventListener('pointerup',e=>{if(!ps||ps.id!==e.pointerId)return;ps=null;$('tag').className='';if(V.mode==='price')closeDeal()});pr.addEventListener('pointercancel',e=>{if(ps&&ps.id===e.pointerId)psOff()});
/* panels: a slide sideways turns the page */
let sl=null;const pn=$('panel');pn.addEventListener('pointerdown',e=>{wake();idle=0;sl={id:e.pointerId,x:e.clientX,y:e.clientY}});pn.addEventListener('pointerup',e=>{if(sl&&sl.id===e.pointerId&&V.panel&&V.panel.turn){const d=e.clientX-sl.x;if(Math.abs(d)>46&&Math.abs(d)>Math.abs(e.clientY-sl.y)*1.4)V.panel.turn(d<0?1:-1)}sl=null});pn.addEventListener('pointercancel',()=>sl=null);
$('dim').onclick=()=>{if(V.panel&&!V.panel.lock)shut()};
const mute=()=>{muted=!muted;wake();if(OUT)OUT.gain.value=muted?0:.8;if(muted)hold(false);else SND.tap();hud();save()};
$('bsnd').onclick=mute;$('bmap').onclick=()=>{if(V.end||V.mode==='sniff'||V.mode==='swap'||V.panel&&V.panel.lock)return;wake();SND.tap();V.panel?shut():openMap()};$('bbook').onclick=()=>{if(V.end||V.mode==='sniff'||V.mode==='swap'||V.panel&&V.panel.lock)return;wake();SND.tap();V.panel?shut():openBook()};$('next').onclick=()=>{wake();nextStop()};$('back').onclick=()=>{SND.shut();unprice();V.say='';hud()};
$('mix').onclick=()=>{wake();SND.tap();V.mix=V.mix>-2?-2:-1;if(V.mix===-1)news('Blend two jars','Tap one, then another',2,1);hud()};
/* a pressed button gives the keys back; one reached by keyboard keeps them */
$('ui').addEventListener('click',e=>{const a=document.activeElement;if(e.detail&&a&&a!==document.body)a.blur()});
/* keys: left and right to move or set the price, space to hold the jar, 1 to 0 for the jars, M and B */
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;idle=0;if(k==='Escape'){if(V.panel&&!V.panel.lock)shut();else unprice();return}if(V.end){if((k===' '||k==='Enter')&&V.ec<END.length-1&&!e.repeat){wake();endTap();e.preventDefault()}return}if(V.panel){if(V.panel.turn&&(k==='ArrowLeft'||k==='ArrowRight')){V.panel.turn(k==='ArrowLeft'?-1:1)}return}
 if(V.mode==='price'){if(k==='ArrowLeft'||k==='ArrowRight'){V.p=clamp(V.p+(k==='ArrowLeft'?-1:1)*(e.shiftKey?10:1),1,V.max);moveTag();SND.tick();e.preventDefault()}else if((k==='Enter'||k===' ')&&!e.repeat){closeDeal();e.preventDefault()}return}
 if(k===' '&&e.target===document.body){e.preventDefault();if(e.repeat)return;wake();if(V.mode==='catch'&&V.c&&!V.press){V.press={key:1,hold:1,t:0,jar:-1,snap:null};V.c.held=0;SND.open()}else if(V.mode==='idle'){const s=here(m);if(s&&s.t==='f'&&!s.done)digUp();else if(spent(s))nextStop()}}
 else if((k==='ArrowLeft'||k==='ArrowRight')&&V.mode!=='move'&&V.mode!=='swap'&&!V.press){const i=m.at+(k==='ArrowLeft'?-1:1);if(stops(m)[i])go(i)}else if(/^[0-9]$/.test(k)){wake();tapJar(k==='0'?9:+k-1)}else if(k==='m')$('bmap').click();else if(k==='b')$('bbook').click()});
addEventListener('keyup',e=>{if(e.key===' '&&V.press&&V.press.key)letGo(0)});
addEventListener('blur',()=>{if(V.press)letGo(1);psOff()});addEventListener('resize',size);addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
/* ---------- the loop */
let raf=0,last=0,acc=0,slow=0,boatT=0;
function tick(dt){T+=dt;idle+=dt;if(V.press)V.press.t+=dt;newsTick(dt);if(V.trans>0)V.trans=Math.max(0,V.trans-dt*2.2);if(V.bad>0)V.bad-=dt;
 const want=clamp(m.bell/m.bells,0,1);V.sun=V.sun==null?want:V.sun+(want-V.sun)*Math.min(1,dt*1.5);
 if(V.end){V.et+=dt;if(V.ec>=4)V.epan=Math.min(REGS.length+.4,(V.epan||0)+dt*(calm?.6:1.15));for(const f of V.fx)f.t-=dt;V.fx=V.fx.filter(f=>f.t>0);music(dt);return}
 if(V.mode==='move'){const d=m.at-V.cam;if(V.tm>0)V.tm-=dt;V.cam+=d*Math.min(1,dt*7.5);if(Math.abs(d)<.02&&!(V.tm>0)){V.cam=m.at;arrive()}}
 if(V.fly){V.fly.t+=dt;if(V.fly.t>.34)V.fly=null}
 if(V.after>0){V.after-=dt;if(V.after<=0){V.after=0;hud();if(m.day===1&&!m.sold&&here(m).t==='s'&&m.jars.length)go(1);else if(V.mode==='idle'&&here(m)&&here(m).t==='s'&&here(m).left>0)arrive()}}
 if(!V.dusk&&over(m)&&V.mode==='idle'&&!V.panel&&!V.fly&&!(V.after>0)&&!V.end)V.dusk=here(m)&&V.say?1.8:1;
 if(V.dusk>0&&(V.dusk-=dt)<=0){V.dusk=0;dusk()}
 if(V.leave>0&&(V.leave-=dt)<=0){V.leave=0;if(V.mode==='idle'){say('');hud()}}
 if(V.mode==='sniff'){V.tm+=dt;V.mood={sniff:V.tm>.3?1:0,eye:V.tm>.3?0:1,smile:.1,arm:1};if(V.tm>.3&&!V.said){V.said=1;SND.sniff()}if(V.tm>.95)sniffed()}
 acc+=dt;while(acc>1/60){acc-=1/60;if(V.mode==='catch'&&V.c&&!V.panel){const c=V.c,open=!!(V.press&&V.press.hold),w=c.held&&!open?null:stepCatch(m,c,open);if(open){hold(true,Math.min(1,total(c)),w==='b',c.last?'mix':S[c.id].f);if(w==='b'){if(V.bad<=0)SND.yuck();V.bad=.2}else if(w==='o'&&Math.random()<.3)burst(-44,-170,1,'#ffe08a')}if(c.done)finishCatch()}}
 mood(dt);if(V.shake>0)V.shake-=dt;for(const f of V.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.g||0)*dt;f.t-=dt}V.fx=V.fx.filter(f=>f.t>0);music(dt);if(V.boat&&(boatT+=dt)>.06){boatT=0;paintBoat()}}
function frame(now){raf=0;if(paused)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;const a=performance.now();tick(dt);draw();const c=performance.now()-a;slow=slow*.95+c*.05;if(slow>17&&V.q>.55&&T>4){V.q=Math.max(.55,V.q-.2);slow=8;size()}raf=requestAnimationFrame(frame)}
function pause(){save();if(V.press)letGo(1);psOff();hold(false);paused=true;if(raf)cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running')AC.suspend().catch(()=>{})}
function resume(){if(!paused&&raf)return;paused=false;last=performance.now();if(AC&&!muted)AC.resume().catch(()=>{});if(!raf)raf=requestAnimationFrame(frame)}
size();V.cam=m.at;V.sun=m.bell/m.bells;if(m.fin&&!m.finSeen){V.end=1;V.et=0;ending(0)}else if(m.wait)swapUp(m.wait);else if(m.night||over(m)){V.mode='idle';mooring()}else arrive();save();resume();

/* own.js */
let kept=null,nth=0,pause0=0,met=-1;
// Smells by Appointment: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#bsnd',
 mute,
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>V.panel?48:0 /* the boat rocks in the evening picture */,
 tell:()=>`Day ${m.day} at ${m.q===8&&m.port?m.port.n:Q[m.q].n}. ${m.coins} coins, ${m.jars.length} jars on the shelf, ${wishes(m)} wishes granted, ${strands(m)} of 7 threads of the smell nobody can name${m.fin?', and it has been found':''}.`,
 // a good hour on the water: fill a jar while the smell is clean, give people what they long for, ask a fair price
 show:{
  start(){kept=m;nth=0;this.day()},
  /* the first time the first morning, later a day in some other quarter */
  day(){m=fresh(Math.random()*1e9|0);const n=nth++%4;if(n){m.day=3;REGS.filter(r=>REG[r].q!==n).slice(0,4).forEach(r=>m.wish[r]=2);m.q=n;planDay(m);m.fest=null}
   Object.assign(m,{tut:127,first:1,sold:3,coins:24+n*30,gift:-60});for(let q=0;q<7;q++)if(!m.plan[q])m.plan[q]=planQ(m,q);// gates stand open already, so no late news about them
   const a=n?stops(m).filter(s=>s.t==='p'||s.t==='r').map(s=>s.t==='p'?s.id:wishOf(m,s.r)?.id).filter(k=>k&&!S[k].of).slice(0,2):['coffee'];if(!a.length)a.push('bread');for(const id of a)stock(m,{id,q:2,age:0});
   anew();V.trans=nth>1?1:0;V.cam=m.at;V.sun=m.bell/m.bells;met=-1;arrive()},
  step(){idle=0;const s=here(m);if(V.panel||V.end||V.swap||over(m)&&!V.fly&&!(V.after>0)||!s){this.day();return}if(m.at!==met){met=m.at;pause0=0}pause0+=.05;
   if(V.mode==='catch'&&V.c){const c=V.c,n=m.jars.filter(j=>j.id===s.id).length;if(!c.g&&!V.press&&(m.jars.length>=m.slots||n>=(s.id==='bread'?2:1))){this.on();return}
    const at=d=>c.seg.find(s=>d>=s.a&&d<s.b)?.t,ok=t=>t==='g'||t==='o',go=ok(at(c.d+c.v*.02))&&at(c.d+c.v*.1)!=='b'&&at(c.d+c.v*.06)!=='s';
    if(go&&!V.press){c.held=0;V.press={key:1,hold:1,t:0,jar:-1,snap:null}}else if(!go&&V.press){letGo(0);c.held=0}return}
   if(V.mode==='price'){const to=Math.max(1,Math.floor(V.o.limit*.82));if(V.p<to){V.p=Math.min(to,V.p+Math.max(1,Math.round(V.o.limit*.03)));moveTag();pause0=0}else if(pause0>.45){closeDeal();pause0=0}return}
   if(V.mode!=='idle'||V.fly||V.after>0||V.leave>0||pause0<.9)return;
   if(!spent(s)){if(s.t==='f'){digUp();pause0=0;return}const i=this.jar(s);if(i>=0){tapJar(i);pause0=0;return}}
   this.on()},
  jar(s){const J=m.jars,w=s.t==='r'?wishOf(m,s.r)?.id:s.t==='p'?s.id:0;if(s.t==='g'){const i=J.findIndex(j=>j.id!=='bread');return i<0?0:i}if(!w)return-1;const i=J.findIndex(j=>j.id===w&&!j.mud);return i>=0||s.t==='r'?i:J.findIndex(j=>!j.mud&&S[j.id].f===S[w].f)},
  on(){const st=stops(m);let i=m.at+1;while(st[i]&&spent(st[i]))i++;if(st[i])go(i);else this.day()},
  // back to their own day. Somebody new begins with the first jar of bread
  end(){m=kept;kept=null;anew();V.cam=m.at;V.sun=m.bell/m.bells;if(m.fin&&!m.finSeen){V.end=1;V.et=0;ending(0)}else if(m.wait)swapUp(m.wait);else if(m.night||over(m))mooring();else arrive();save()}
 }
});
/* nothing in hand, nothing open, nothing said */
function anew(){hold(false);Object.assign(V,{mode:'idle',c:null,cc:{},o:null,i:-1,fx:[],fly:null,mix:-2,swap:null,press:null,panel:null,boat:null,end:0,trans:0,after:0,leave:0,dusk:0,tm:0,bad:0,shake:0,gate:0});calmMood();say('');for(const k of ['price','back','dim','panel','cap'])$(k).hidden=true;$('panel').textContent=$('news').textContent='';nq.length=0;newsT=0;idle=0;size()}

})();
