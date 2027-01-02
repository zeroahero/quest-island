/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access; seeded chance; steps of 1/60 s. */
const N=100,HW=14,DT=1/60,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sgn=v=>v<0?-1:1;
const rnd=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},between=(S,a,b)=>a+rnd(S)*(b-a);
const bump=(x,c,r)=>{const d=Math.abs(x-c)/r;return d>=1?0:.5+.5*Math.cos(d*Math.PI)};

/* ---- where */
const PLACES=[
 {id:'hill',n:'The usual hill',say:'High in the middle. That helps, usually.',sea:-9,h:x=>1.5+8*bump(x,54,52)+.5*Math.sin(x*.22),grass:()=>1,trees:[86],tent:12},
 {id:'beach',n:'The beach',say:'The sea is on the left. It would like to be everywhere.',sea:2.6,h:x=>.3+8.5*bump(x,84,74)+.35*Math.sin(x*.3),grass:x=>x>66?1:0,trees:[93]},
 {id:'roof',n:'The roof',say:'Nothing grows here, so little burns. It is an old roof.',sea:-9,h:x=>x<3||x>96?-6:x<44?5.5:x<50?5.5+(x-44)*.45:8.2,grass:x=>Math.abs(x-88)<5?.7:0,trees:[]},
 {id:'lake',n:'The frozen lake',say:'Slippery. Lovely and flat, while it lasts.',sea:-9,cold:.62,h:x=>7-9.5*bump(x,50,42),lake:4,grass:()=>0,trees:[5,95]},
 {id:'round',n:'The roundabout',say:'The only free grass in town. Mind the edges: traffic.',sea:-9,h:x=>3+3.6*bump(x,50,36),grass:x=>x>20&&x<80?1:0,trees:[50],cars:1},
 {id:'isle',n:'A very small island',say:'The blanket floats. This will come up.',sea:3.2,h:x=>-4+12*bump(x,50,42),grass:x=>x>36&&x<64?1:0,trees:[62]},
 {id:'rim',n:'The edge of a volcano',say:'Warm. The middle goes up and down.',sea:-9,h:x=>8.5-10*bump(x,50,25)-3*bump(x,0,20)-3*bump(x,100,20),pool:1,grass:x=>x<24||x>78?.8:0,trees:[8]},
 {id:'old',n:'The first hill',say:'Grandmother chose this one.',sea:-9,h:x=>1.5+7.5*bump(x,44,54)+1.2*bump(x,84,18),grass:()=>1,trees:[74],tent:92}];

/* ---- what: lead is the length of the sign, len of the weather itself */
const DIS={
 gust:{n:'A gust',lead:2.6,len:7,say:'It wanted the napkins'},flood:{n:'A flood',lead:3.4,len:19,say:'It brought its own ducks'},frogs:{n:'Frogs',lead:3.2,len:10,say:'From above, for some reason'},fire:{n:'Grass fire',lead:3.2,len:15,say:'Somebody dropped a sunbeam'},
 meteors:{n:'Meteors',lead:3,len:12,say:'Small ones, they said'},wave:{n:'The big wave',lead:4,len:7,say:'It had been practising'},geese:{n:'Geese',lead:3,len:13,say:'They were not invited'},hail:{n:'Hail',lead:2.8,len:10,say:'Like eggs, but ruder'},
 bolts:{n:'Lightning',lead:3,len:13,say:'It likes whatever is tallest'},quake:{n:'An earthquake',lead:3,len:7,say:'The hill rolled over in bed'},boulders:{n:'Loose boulders',lead:3,len:12,say:'They had been up there for ages'},snow:{n:'A blizzard',lead:3.2,len:16,say:'In June'},
 tornado:{n:'A tornado',lead:3.4,len:14,say:'It is only looking for something'},sheep:{n:'Sheep, in a hurry',lead:3,len:9,say:'Sit still and they jump'},ants:{n:'The ants',lead:3,len:13,say:'They will take the whole blanket'},sink:{n:'Holes',lead:2.6,len:11,say:'The ground had an appointment'},
 volcano:{n:'A volcano',lead:3.6,len:20,say:'New. It was not here on Tuesday'},bees:{n:'Bees',lead:3,len:13,say:'It is about the jam'},geysers:{n:'Hot springs',lead:2.6,len:12,say:'Mind where you sit'},ship:{n:'Fog, and a ship',lead:3.8,len:8,say:'It took a wrong turn at the sea'},
 moon:{n:'The moon, too near',lead:3.4,len:15,say:'Everything weighs a little less'},quiet:{n:'Quiet',lead:4,len:34,say:''}};
const DID=Object.keys(DIS);

/* ---- who: cd is the rest after doing it */
const WHO={
 dad:{n:'Father',does:'Umbrella',cd:9,say:'Holds the umbrella over everybody. What falls bounces off. The wind likes it too.'},
 poppy:{n:'Poppy',does:'Throw',cd:5,say:'Throws a bun at the nearest trouble. She does not miss.'},
 gran:{n:'Grandmother',does:'Glare',cd:10,say:'Glares. Anything with eyes leaves. Even waves think again.'},
 dog:{n:'Biscuit',does:'Dig',cd:8,say:'Digs a ditch on the side the trouble comes from. Water, lava and boulders fall in.'},
 uncle:{n:'Uncle Horace',does:'Tuba',cd:9,say:'One low note. Blows away small creatures, flames and fog.'},
 aunt:{n:'Aunt Vera',does:'Tent peg',cd:9,say:'Nails the blanket down. Nothing can carry it off for a while.'},
 baby:{n:'The baby',does:'Laugh',cd:13,say:'Laughs. Everybody who stormed off comes back, and the tea pours itself.'},
 pell:{n:'Mr. Pell',does:'Complain',cd:19,say:'The neighbour. Complains to the weather, which stops to listen.'}};
const WID=Object.keys(WHO);

/* ---- the basket */
const BAG={
 cosy:{n:'Tea cosy',say:'Tea still brews while you move slowly.'},flask:{n:'Flask',say:'The first cup is already poured.'},pegs:{n:'Clothes pegs',say:'Wind pushes half as hard.'},wellies:{n:'Rubber boots',say:'Whoever gets up is back in half the time.'},
 dome:{n:'Glass dome',say:'The first two big knocks don’t touch the trifle.'},ring:{n:'Swim ring',say:'Shallow water no longer soaks the trifle.'},custard:{n:'More custard',say:'A quarter more trifle to begin with.'},mustard:{n:'Hot mustard',say:'Creatures that taste it leave twice as soon.'},
 sausages:{n:'Raw sausages',say:'Sit near fire or lava: each one cooked is worth 8 trifle. Three of them.'},bread:{n:'Stale bread',say:'Poppy throws twice as often.'},shade:{n:'Beach umbrella',say:'Father’s umbrella stays up twice as long.'},spade:{n:'Small spade',say:'Biscuit digs deeper and wider.'},
 specs:{n:'Reading glasses',say:'Grandmother can glare twice as often.'},soap:{n:'Bar of soap',say:'The blanket slides a third faster.'},stones:{n:'Flat stones',say:'The trifle stays where you put it.'},wool:{n:'Wet wool',say:'Flames do half the harm.'},
 ice:{n:'Block of ice',say:'Lava does half the harm.'},bell:{n:'Dinner bell',say:'Lie still, and whoever got up comes straight back.'},honey:{n:'Jar of honey',say:'Bees and ants see to the jar first.'},glass:{n:'Barometer',say:'Every sign comes a second and a half sooner.'},
 fork:{n:'Toasting fork',say:'Stuck in the far end. Lightning prefers it.'},watch:{n:'Fast watch',say:'The picnic is over a little sooner.'},spoon:{n:'Second helping',say:'Once, when little trifle is left, there is 25 more.'},cards:{n:'Pack of cards',say:'Everybody’s rest between turns is a fifth shorter.'}};
const BID=Object.keys(BAG);

/* ---- when one thing meets another */
const MET={
 waterfire:['Flood and fire','The flood put out the fire. Neither said thank you.'],waterlava:['Water and lava','A new piece of ground, still warm.'],coldwater:['Cold and flood','A free ice rink.'],lavaice:['Lava and ice','Somebody left the door open.'],firesnow:['Fire and snow','Slush. The worst of both.'],
 lavagrass:['Lava and grass','It only leaned on it.'],windfire:['Wind and fire','The wind took the fire for a walk.'],spout:['Tornado and water','It drank the flood.'],firewhirl:['Tornado and fire','It ate the flames and burped.'],frogfly:['Tornado and frogs','They had always wanted to travel.'],
 goosefly:['Tornado and geese','Geese can fly. They had forgotten.'],sheepfly:['Tornado and sheep','A cloud with legs.'],beefly:['Tornado and bees','A very cross cloud.'],meteorfly:['Tornado and meteor','Caught, and thrown back.'],tentfly:['Tornado and marquee','Mr. Pell’s marquee. It was full after that.'],
 boltwater:['Lightning and water','Every hair stood up. Even the pond’s.'],bolttree:['Lightning and tree','It was the tallest. It won.'],boltbrolly:['Lightning and umbrella','Father is fine. His hair is not.'],boltsheep:['Lightning and sheep','Twice the sheep.'],meteorwater:['Meteor and water','Plop.'],
 meteorice:['Meteor and ice','A fishing hole.'],meteorsnow:['Meteor and snow','Soup, briefly.'],frogant:['Frogs and ants','Lunch, for one side.'],frogbee:['Frogs and bees','Spicy lunch.'],frogcold:['Frogs and cold','They went stiff and very polite.'],
 beesmoke:['Bees and smoke','They nodded off.'],antwater:['Ants and water','They have small boats. Now we know.'],antfire:['Ants and fire','They changed the route.'],rockhole:['Boulder and hole','A perfect fit.'],rocklava:['Boulder and lava','A dam, by accident.'],
 rockwater:['Boulder and water','It made a wave of its own.'],sheepgrass:['Sheep and grass','Nothing left for a fire to eat.'],sheepfire:['Sheep and fire','About turn!'],crackwater:['Earthquake and flood','Somebody pulled the plug.'],cracklava:['Earthquake and lava','It went home.'],
 springfire:['Hot spring and fire','A fire engine from below.'],springrock:['Hot spring and meteor','Return to sender.'],springcold:['Hot spring and cold','A fountain that stopped to think.'],hailfire:['Hail and fire','Hiss, hiss, hiss.'],shipwater:['Ship and flood','It sailed by. Everybody waved.']};
const MID=Object.keys(MET);

/* ---- the 32 picnics: [title, place, dare, [weather, starts at, strength]...] */
const DARES={whole:'Lose no trifle at all',tea:'All five cups of tea',seats:'Nobody gets up',hands:'Ask nobody for help',meet:'Make two weathers meet',dry:'Never go afloat',half:'Use each guest at least once'};
const PIC=[
 ['Since March','hill','seats',['gust',2,.7],['flood',12,.8]],
 ['Not a cloud','hill','tea',['frogs',4,.8],['gust',19,1.1],['frogs',28,1]],
 ['A little warm','hill','meet',['fire',4,.9],['flood',14,1],['geese',36,.8]],
 ['Bring a hat','hill','half',['meteors',4,.8],['frogs',20,1],['fire',34,1],['gust',40,1]],
 ['Sea air','beach','seats',['geese',4,.9],['wave',19,.9],['geese',30,1.2]],
 ['Sand in everything','beach','tea',['wave',4,.9],['hail',15,1],['ants',28,1],['wave',37,1]],
 ['Bright intervals','beach','meet',['bolts',4,.9],['flood',15,.9],['ants',21,.9],['bolts',36,1.1]],
 ['High tide','beach','whole',['meteors',4,1],['wave',13,1],['frogs',24,1],['wave',36,1.15]],
 ['With a view','roof','seats',['hail',4,1],['quake',17,.8],['gust',28,1.3],['hail',37,1.2]],
 ['The neighbours complain','roof','hands',['sink',4,.8],['frogs',19,1],['ants',24,1],['bolts',40,1]],
 ['Mind the gap','roof','half',['quake',4,.9],['boulders',12,.9],['hail',27,1.1],['meteors',36,1.1]],
 ['Second floor','roof','tea',['boulders',4,1],['sink',17,1],['geese',21,1],['gust',37,1.3],['bolts',41,1]],
 ['Crisp','lake','seats',['snow',4,.8],['frogs',12,.9],['geese',26,1],['gust',39,1.2]],
 ['Thin','lake','meet',['meteors',4,.9],['snow',12,.8],['meteors',22,1],['sheep',36,1]],
 ['Warm socks','lake','whole',['tornado',4,.8],['geese',9,.9],['sheep',25,1],['bolts',29,1],['snow',42,.9]],
 ['It will hold','lake','tea',['quake',4,.8],['tornado',13,.9],['frogs',18,1],['hail',34,1.1],['meteors',45,1]],
 ['Town and country','round','seats',['sheep',4,.9],['bolts',7,.9],['bees',23,.9],['frogs',29,1],['gust',42,1.2]],
 ['Second exit','round','meet',['ants',4,1],['frogs',9,.9],['fire',26,1],['sheep',31,1],['ants',34,1],['hail',47,1.1]],
 ['Give way','round','half',['bees',4,.9],['tornado',10,.9],['fire',29,1],['bees',34,1],['sheep',48,1.2]],
 ['Round again','round','tea',['fire',4,.9],['tornado',10,1],['quake',28,1],['flood',34,1],['ants',52,1.1]],
 ['Plenty of room','isle','seats',['wave',4,.9],['geysers',14,.9],['meteors',19,.9],['bees',35,1],['wave',43,1.1]],
 ['Lovely and quiet','isle','dry',['ship',4,.8],['frogs',17,1],['bolts',29,1],['geysers',35,1],['gust',49,1.2]],
 ['Afloat','isle','meet',['moon',4,.9],['geysers',15,1],['snow',21,1],['ship',42,1],['tornado',52,.9],['meteors',55,.8]],
 ['One palm','isle','tea',['meteors',4,1],['ship',15,1],['moon',28,1],['frogs',34,1],['wave',46,1.1],['bolts',50,1]],
 ['Warm underfoot','rim','seats',['geysers',4,.9],['volcano',15,.65],['boulders',30,.8],['hail',43,1.1]],
 ['Hot sauce','rim','meet',['volcano',4,.8],['flood',16,1],['sheep',36,1],['fire',40,1],['gust',52,1.2]],
 ['Extra crispy','rim','half',['fire',4,1],['snow',8,1],['boulders',24,1],['volcano',34,.9],['snow',50,1]],
 ['Over the top','rim','tea',['quake',4,1],['tornado',12,1],['volcano',29,.7],['frogs',38,.9],['bolts',48,1],['quake',54,1]],
 ['The good plates','old','seats',['flood',4,1],['boulders',8,1],['snow',26,1],['geese',32,1],['fire',46,1],['geysers',49,1]],
 ['Somebody’s chair','old','meet',['ship',4,.9],['bees',14,1],['fire',19,1],['frogs',23,.8],['ants',37,1],['tornado',52,1.1]],
 ['All of it','old','whole',['gust',3,1.1],['fire',7,1],['meteors',20,1.1],['geysers',26,1],['quake',40,1],['volcano',45,.9],['moon',60,1],['hail',66,1.1]],
 ['This day','old','tea',['wave',4,1],['bolts',12,1],['sheep',17,1],['quiet',33,1]]];
const picLen=i=>{const L=PIC[i].slice(3).map(q=>q[1]+DIS[q[0]].lead+DIS[q[0]].len);return Math.max(...L)+1.5};

/* ---- a picnic begins. o: place, sched, who[4], bag[], seed, mercy, end */
const SEAT=[-10.5,-4.4,4.6,10.6];
const start=o=>{const P=PLACES.find(p=>p.id===o.place)||PLACES[0],S={r:o.seed|0||1,pl:P.id,P,t:0,dur:o.dur||60,first:o.first||0,free:o.free||0,past:[],sched:o.sched.map((q,n)=>({id:q[0],at:q[1],pw:q[2],n})),dis:[],seals:[],E:[],ev:[],bag:o.bag||[],sea:P.sea,sea0:P.sea,wind:0,windT:0,shake:0,cold:P.cold||0,coldT:P.cold||0,fog:0,rain:0,grav:1,moonX:-1,stop:0,
  max:100,tr:100,hard:o.hard||1,cups:0,tea:0,over:0,win:0,used:{},met:{},moved:0,ups:0,lost:0,afloat:0,float:0,by:{},sausage:0,cook:0,dome:0,spoon:0,umb:0,peg:0,joy:0,glare:0,cover:0,last:{},carT:3,feed:0,mark:[],wild:0};
 S.h=[];S.h0=[];S.w=new Array(N).fill(0);S.q=new Array(N).fill(0);S.ice=new Array(N).fill(0);S.sn=new Array(N).fill(0);S.l=new Array(N).fill(0);S.f=new Array(N).fill(0);S.g=[];S.ch=new Array(N).fill(0);
 for(let i=0;i<N;i++){S.h[i]=S.h0[i]=P.h(i);S.g[i]=P.grass(i);if(P.lake!==undefined&&S.h[i]<P.lake){S.w[i]=P.lake-S.h[i];S.ice[i]=1}if(P.sea>S.h[i])S.w[i]=P.sea-S.h[i];if(P.pool&&i>30&&i<70&&S.h[i]<2.5)S.l[i]=2.5-S.h[i]}
 S.trees=P.trees.map(x=>({x,burn:0,gone:0}));if(P.tent)S.E.push({k:'tent',x:P.tent,y:P.h(P.tent),vx:0,vy:0,t:0});
 const bx=o.x||(P.id==='isle'?50:P.id==='beach'?62:P.id==='rim'?20:46);S.b={x:bx,v:0,tx:bx,hold:0,air:0,vy:0,p:0,pv:0,jig:0};
 S.who=o.who.map((k,i)=>({k,up:0,cd:0,act:0,wet:0,cup:0,i}));const has=k=>S.bag.includes(k);
 if(has('custard'))S.max=125;S.tr=S.max;S.soft=1-.006*(o.mercy||0);/* after lost tries guests also sit down again sooner */if(o.mercy){S.max+=o.mercy;S.tr=S.max}if(has('flask'))S.cups=1;if(has('dome'))S.dome=2;if(has('sausages'))S.sausage=3;if(has('spoon'))S.spoon=1;if(has('watch'))S.dur-=6;
 S.y=blanketY(S);return S};
const has=(S,k)=>S.bag.includes(k),say=(S,k,o)=>S.ev.push({k,...o});
const met=(S,id,x)=>{if(!S.met[id]){S.met[id]=S.t;say(S,'met',{id,x})}};
const I=x=>clamp(Math.round(x),0,N-1);
/* the surface something heavy stands on; and where cloth would lie: water carries it once it is deep enough */
const solid=(S,x)=>{const i=I(x);return S.h[i]+S.sn[i]+(S.ice[i]>.3?S.w[i]:0)},level=(S,x)=>{const i=I(x);return S.h[i]+S.sn[i]+S.w[i]+S.l[i]*.0};
const DEEP=S=>has(S,'ring')?.5:1.1;
const cloth=(S,x)=>{const i=I(x);return S.float>.5?Math.max(solid(S,i),S.h[i]+S.w[i]):solid(S,i)};
const blanketY=S=>{let s=0;for(let k=-HW;k<=HW;k+=4)s+=cloth(S,S.b.x+k);return s/8};
const under=(S,f)=>{let s=0;for(let k=-12;k<=12;k+=3)s+=f(I(S.b.x+k));return s/9};
const hurt=(S,n,why,big)=>{if(S.over)return;n*=S.hard;if(big&&S.dome>0){S.dome--;say(S,'dome',{left:S.dome});return}S.tr-=n;S.lost+=n;S.by[why]=(S.by[why]||0)+n;S.last={why,t:S.t};if(big)say(S,'hurt',{n,why});
 if(S.spoon&&S.tr<25){S.spoon=0;S.tr+=25;say(S,'spoon')}};
const knock=(S,x,wet)=>{let b=null,d=99;for(const p of S.who)if(!p.up){const q=Math.abs(S.b.x+SEAT[p.i]-x);if(q<d){d=q;b=p}}if(b){b.up=(has(S,'wellies')?3.5:7)*S.soft;b.wet=wet?1:Math.max(b.wet,0);b.side=sgn(SEAT[b.i]);S.ups++;say(S,'up',{i:b.i,wet:!!wet})}};
const on=(S,x,m=0)=>Math.abs(x-S.b.x)<HW+m;
const add=(S,e)=>{const q={t:0,y:0,vx:0,vy:0,...e};S.E.push(q);return q};
const crater=(S,x,r,d)=>{for(let i=I(x-r);i<=I(x+r);i++){const b=bump(i,x,r);S.h[i]=Math.max(-7,S.h[i]-d*b);S.g[i]*=1-b;if(S.ice[i]>.1&&b>.25)S.ice[i]=0;S.sn[i]*=1-b;S.ch[i]=Math.max(S.ch[i],b)}};
const creature=e=>e.k==='frog'||e.k==='goose'||e.k==='ant'||e.k==='bee'||e.k==='sheep';
const airborne=S=>S.b.air>.6;

/* ---- the weather */
const W0={
 gust:{go(S,d){d.dir=d.side},run(S,d,u){S.windT+=d.dir*d.pw*(11+9*Math.sin(u*2.1))*Math.min(1,u*2,(d.len-u)*1.2)}},
 flood:{run(S,d,u){const k=Math.min(1,u/7,(d.len-u)/5);S.sea=Math.max(S.sea,lerp(Math.max(-1,S.sea0),Math.max(S.sea0,1.5)+4.6*d.pw,clamp(k,0,1)));S.rain=Math.max(S.rain,k)}},
 frogs:{run(S,d,u,dt){if((d.n=(d.n||0)-dt)<0&&u<d.len-2){d.n=.52/d.pw;add(S,{k:'frog',x:rnd(S)<.6?S.b.x+between(S,-20,20):between(S,4,96),y:34,vy:-6,vx:between(S,-2,2),st:'fall'})}}},
 fire:{go(S,d){const x=d.side>0?7:93;d.x=x;for(let k=0,i=x;k<40;k++,i+=d.side)if(S.g[I(i)]>.4){for(let j=-1;j<3;j++)S.f[I(i+j*d.side)]=1;break}},run(S,d,u){if(u<6)S.windT+=d.side*5*d.pw}},
 meteors:{run(S,d,u,dt){if((d.n=(d.n||0)-dt)<0&&u<d.len-3){d.n=1.75/d.pw;const x=clamp(rnd(S)<.62?S.b.x+between(S,-9,9):between(S,6,94),4,96);add(S,{k:'rock',x,y:60,st:'mark',fall:1.9,hot:1,r:7})}}},
 wave:{go(S,d){add(S,{k:'wave',x:d.side>0?-6:106,vx:d.side*19,a:7.4*d.pw+Math.max(0,S.sea0),dir:d.side})},run(){}},
 geese:{go(S,d){const n=Math.round(2+2*d.pw);for(let i=0;i<n;i++)add(S,{k:'goose',x:d.side>0?-3-i*5:103+i*5,st:'walk',full:0,dir:d.side,until:d.len-1})},run(){}},
 hail:{run(S,d,u,dt){d.c=50+(38*Math.sin(u*.62+d.side*1.3+d.z*6));d.n=(d.n||0)-dt;while(d.n<0&&u<d.len-.6){d.n+=.05/d.pw;add(S,{k:'hail',x:d.c+between(S,-22,22),y:34,vy:-34,vx:0})}}},
 bolts:{run(S,d,u,dt){if((d.n=(d.n===undefined?.2:d.n)-dt)<0&&u<d.len-1.8){d.n=2.5/d.pw;let b=0,bs=-99;if(has(S,'fork')&&rnd(S)<.75)b=S.b.x>50?5:95;else for(let i=3;i<97;i+=1){let s=solid(S,i)+rnd(S)*1.6;for(const t of S.trees)if(!t.gone&&Math.abs(t.x-i)<3)s+=5;if(on(S,i,-9))s+=1.2+(S.umb>0?9:0);if(s>bs){bs=s;b=i}}add(S,{k:'bolt',x:b,st:'mark',fall:1.25})}}},
 quake:{go(S,d){d.x=clamp(S.b.x+between(S,-14,14),16,84);d.up=rnd(S)<.5?-1:1;d.done=0;say(S,'crack',{x:d.x})},run(S,d,u,dt){S.shake=Math.max(S.shake,(u<5?1:.3)*d.pw);if(u<2.4){for(let i=0;i<N;i++){const e=Math.abs(i-d.x);if(e<4.5)S.h[i]-=dt*3.4*d.pw*(1-e/5.5);else if(sgn(i-d.x)===d.up&&i>2&&i<97)S.h[i]+=dt*.7*d.pw}}
   for(let i=I(d.x-3);i<=I(d.x+3);i++){if(S.w[i]>.3){S.w[i]*=1-dt*2.4;met(S,'crackwater',i)}if(S.l[i]>.3){S.l[i]*=1-dt*2.4;met(S,'cracklava',i)}}if(u<4.5&&on(S,d.x,-3)&&!airborne(S)&&S.peg<=0){hurt(S,dt*9*d.pw,'quake');S.b.jig=1;if(u>1.6&&!d.done){d.done=1;knock(S,d.x)}}}},
 boulders:{go(S,d){d.n=0},run(S,d,u,dt){if((d.n-=dt)<0&&u<d.len-4){d.n=2.9/d.pw;add(S,{k:'boulder',x:d.side>0?-4:104,y:solid(S,d.side>0?0:99)+6,vx:d.side*between(S,22,27),r:3,dir:d.side})}}},
 snow:{run(S,d,u,dt){const k=Math.min(1,u,(d.len-u)/3);S.coldT=Math.max(S.coldT,k);S.snowing=k;S.windT+=d.side*3.5*d.pw;for(let i=0;i<N;i++)if(S.f[i]<=0&&S.l[i]<.05&&(S.w[i]<.05||S.ice[i]>.3))S.sn[i]=Math.min(2.4,S.sn[i]+dt*.12*k)}},
 tornado:{go(S,d){add(S,{k:'twist',x:d.side>0?-8:108,dir:d.side,fed:0,life:d.len-1,pw:d.pw,ph:rnd(S)*6})},run(){}},
 sheep:{go(S,d){for(let i=0;i<9;i++)add(S,{k:'sheep',x:(d.side>0?-6:106)-d.side*i*6.5,vx:d.side*18,dir:d.side,st:'run',y:solid(S,d.side>0?0:99)})},run(){}},
 ants:{go(S,d){add(S,{k:'ant',x:d.side>0?-2:102,dir:d.side,st:'come',n:1,until:d.len-1})},run(){}},
 sink:{go(S,d){d.n=0},run(S,d,u,dt){if((d.n-=dt)<0&&u<d.len-3){d.n=3.5/d.pw;add(S,{k:'hole',x:clamp(S.b.x+between(S,-4,4),12,88),st:'mark',fall:2.5,r:10})}}},
 volcano:{go(S,d){d.x=d.side>0?7:93},run(S,d,u,dt){if(u<3){S.shake=Math.max(S.shake,.35);for(let i=0;i<N;i++){const b=bump(i,d.x,13);if(b>0){S.h[i]+=dt*3.2*b;S.g[i]*=1-dt*b}}}if(u>2.2&&u<d.len-6){for(let j=-1;j<=2;j++)S.l[I(d.x+j*d.side)]+=dt*4.6*d.pw}if(u>4&&u<d.len-5&&(d.n=(d.n||0)-dt)<0){d.n=3.1/d.pw;const x=between(S,22,78);add(S,{k:'rock',x,y:50,st:'mark',fall:1.9,hot:1,r:4.5,small:1})}}},
 bees:{go(S,d){add(S,{k:'bee',x:d.side>0?-5:105,y:14,st:'come',until:d.len-1,n:1})},run(){}},
 geysers:{run(S,d,u,dt){if((d.n=(d.n||0)-dt)<0&&u<d.len-3.4){d.n=1.9/d.pw;add(S,{k:'spring',x:clamp(rnd(S)<.6?S.b.x+between(S,-10,10):between(S,8,92),6,94),st:'mark',fall:2.1})}}},
 ship:{go(S,d){d.stop=d.side>0?between(S,46,58):between(S,42,54);d.s=add(S,{k:'ship',x:d.side>0?-22:122,dir:d.side,stop:d.stop,st:'sail'})},run(S,d,u){S.fogT=Math.min(1,(d.len-u)/2)}},
 moon:{run(S,d,u){const k=Math.min(1,u,(d.len-u)/2);S.grav=Math.min(S.grav,1-.68*k);S.moonX=lerp(d.side>0?15:85,d.side>0?85:15,u/d.len);S.moonK=k;if(S.sea0>-5)S.sea=Math.max(S.sea,S.sea0+1.4*k)}},
 quiet:{go(S){for(const t of S.trees){t.gone=0;t.burn=0}},run(S,d,u){S.hush=Math.min(1,u/3)}}};

/* water and lava run downhill, for real */
const flow=(S,dt)=>{const {h,w,q,ice,sn,l,f,g,ch}=S,G=26*S.grav;
 for(let i=0;i<N-1;i++){if(ice[i]>.3||ice[i+1]>.3){q[i]=0;continue}const a=h[i]+w[i]+l[i],b=h[i+1]+w[i+1]+l[i+1];q[i]=(q[i]+G*(a-b)*dt)*.985;if(S.moonX>=0)q[i]+=sgn(S.moonX-i)*.9*(S.moonK||0)*dt*Math.min(w[i],3);let m=q[i]*dt;if(m>0)m=Math.min(m,w[i]*.3);else m=-Math.min(-m,w[i+1]*.3);w[i]-=m;w[i+1]+=m;q[i]=clamp(q[i],-14,14)}
 for(const i of[0,1,98,99]){const open=S.P.id!=='beach'||i<50||S.sea>S.sea0+.2,t=Math.max(0,S.sea-h[i]);if(open&&ice[i]<.3)w[i]+=(t-w[i])*Math.min(1,dt*6)}
 for(let i=0;i<N;i++){if(S.rain>.1&&ice[i]<.3&&S.rain)w[i]+=dt*.03*S.rain;else if(S.sea<h[i]&&S.P.lake===undefined)w[i]=Math.max(0,w[i]-dt*.035);
  if(S.sea>h[i]+w[i]+.4&&ice[i]<.3&&S.P.lake===undefined)w[i]+=dt*.5;
  /* cold makes ice, warmth takes it */
  if(w[i]>.25&&S.cold>.75){ice[i]=Math.min(1,ice[i]+dt*.32);if(ice[i]>.35&&S.P.id!=='lake'&&S.float<9)met(S,'coldwater',i)}else if(ice[i]>0&&S.cold<.4)ice[i]=Math.max(0,ice[i]-dt*.16);if(sn[i]>0&&S.cold<.5&&S.P.id!=='lake')sn[i]=Math.max(0,sn[i]-dt*.16);
  /* lava */
  if(l[i]>.02){if(i<N-1){}if(w[i]>.05&&ice[i]<.3){const m=Math.min(l[i],w[i],dt*3);l[i]-=m;w[i]-=m;h[i]+=m*.8;ch[i]=1;met(S,'waterlava',i);if(rnd(S)<.05)say(S,'steam',{x:i})}
   if(ice[i]>.05||sn[i]>.05){if(sn[i]>.1||ice[i]>.1)met(S,'lavaice',i);ice[i]=Math.max(0,ice[i]-dt*3);sn[i]=Math.max(0,sn[i]-dt*4)}
   if(g[i]>.2&&l[i]>.1){f[i]=Math.max(f[i],.6);met(S,'lavagrass',i)}g[i]=Math.max(0,g[i]-dt*.7);ch[i]=1;if(!S.P.pool||i<30||i>70){const c=Math.min(l[i],dt*.035);l[i]-=c;h[i]+=c*.6}}}
 for(let i=0;i<N-1;i++){const a=h[i]+l[i],b=h[i+1]+l[i+1];let m=(a-b)*dt*5.5;if(m>0)m=Math.min(m,l[i]*.24);else m=-Math.min(-m,l[i+1]*.24);if(l[i]+l[i+1]>.04){l[i]-=m;l[i+1]+=m}}
 for(const i of[0,99])if(l[i]>0)l[i]=Math.max(0,l[i]-dt*2);
 if(S.P.pool){const t=2.4+1.7*Math.sin(S.t*.33);for(let i=34;i<67;i++)if(h[i]<t+2)l[i]+=clamp(Math.max(0,t-h[i])-l[i],-1,1)*dt*.8}
 /* fire goes where the grass and the wind are */
 let any=0;for(let i=0;i<N;i++){if(f[i]>0){any=1;if(w[i]>.12&&ice[i]<.3){f[i]=Math.max(0,f[i]-dt*5);met(S,'waterfire',i);if(rnd(S)<.08)say(S,'steam',{x:i})}else if(sn[i]>.15){sn[i]=Math.max(0,sn[i]-dt*1.1);f[i]-=dt*.9;met(S,'firesnow',i)}if(S.rain>.5)f[i]-=dt*.18;
   g[i]-=dt*.17;ch[i]=Math.min(1,ch[i]+dt*.5);if(g[i]<=0){g[i]=0;f[i]-=dt*1.6}else f[i]=Math.min(1,f[i]+dt*.8);if(f[i]<0)f[i]=0;
   for(const s of[-1,1]){const j=i+s;if(j<0||j>=N||f[j]>0||g[j]<.15||w[j]>.1||sn[j]>.2)continue;const p=(1.5+s*S.wind*.42)*f[i];if(p>0&&rnd(S)<p*dt){f[j]=.15;if(Math.abs(S.wind)>6&&s===sgn(S.wind))met(S,'windfire',j)}}}}
 S.burning=any;for(const t of S.trees){const i=I(t.x);if(!t.gone&&(f[i]>.5||l[i]>.3))t.burn=Math.max(t.burn,.01);if(t.burn>0&&!t.gone){t.burn+=dt*.12;if(w[i]>1||S.rain>.8)t.burn-=dt*.3;if(t.burn>1)t.gone=1;if(t.burn<0)t.burn=0}}};

/* everything that moves by itself */
const aboard=(S,e)=>e.st==='on';
const go={
 frog(S,e,dt){const cold=S.cold>.7;if(e.st==='fall'){e.vy-=26*S.grav*dt;e.y+=e.vy*dt;e.x+=e.vx*dt;if(S.umb>0&&on(S,e.x,3)&&e.y<S.y+12&&e.vy<0){e.vy=9;e.vx=sgn(e.x-S.b.x)*between(S,9,16);e.b=1;say(S,'bounce',{x:e.x,y:e.y});return}const s=cloth(S,e.x);if(e.y<=s){e.y=s;e.st='sit';e.n=between(S,.4,1.4);e.eat=0;say(S,'plop',{x:e.x});if(on(S,e.x,-1)&&!airborne(S)&&!e.b){e.st='on';e.o=e.x-S.b.x;e.eat=between(S,3,6)*(has(S,'mustard')?.5:1);hurt(S,1.5,'frogs')}}return}
  if(cold){if(!e.ice){e.ice=1;met(S,'frogcold',e.x);if(e.st==='on')e.st='sit'}e.t=Math.max(e.t,6);return}
  if(e.st==='on'){e.x=S.b.x+e.o;e.y=cloth(S,e.x);e.eat-=dt;hurt(S,dt*.8,'frogs');if(e.eat<0||Math.abs(S.b.v)>34&&rnd(S)<dt*3)leap(S,e,sgn(e.o))}
  else if((e.n-=dt)<0){const near=on(S,e.x,16)&&!e.b&&e.t<9;leap(S,e,near?sgn(S.b.x-e.x):sgn(e.x-S.b.x)*(rnd(S)<.8?1:-1))}else e.y=cloth(S,e.x);if(e.x<-4||e.x>104||e.t>18)e.gone=1},
 goose(S,e,dt){if(e.st==='on'){e.x+=clamp(S.b.x+(e.o||0)-e.x,-dt*22,dt*22);if(!on(S,e.x,3))e.st='walk';e.y=cloth(S,e.x);e.full+=dt*(has(S,'mustard')?2:1);hurt(S,dt*2.1,'geese');if(e.full>5){e.st='leave';say(S,'honk',{x:e.x})}}
  else{const far=e.st==='leave'||e.t>e.until,d=far?(e.x<50?-1:1):sgn(S.b.x-e.x),ic=S.ice[I(e.x)]>.3?.6:1;e.dir=d;e.x+=d*dt*(far?15:8.5)*ic;e.y=cloth(S,e.x);if(S.f[I(e.x+d*3)]>.3||S.l[I(e.x+d*3)]>.3)e.x-=d*dt*8;if(!far&&on(S,e.x,-3)&&!airborne(S)){e.st='on';e.o=clamp(e.x-S.b.x,-11,11);say(S,'honk',{x:e.x})}if(e.x<-8&&far||e.x>108&&far)e.gone=1}},
 ant(S,e,dt){const i=I(e.x);if(S.w[i]>.3&&S.ice[i]<.3&&e.x>1&&e.x<99){met(S,'antwater',i);e.st='leave'}if(S.f[i]>.3){met(S,'antfire',i);e.st='leave'}
  if(e.st==='come'){const d=sgn(S.b.x-e.x);e.dir=d;e.x+=d*dt*10;if(on(S,e.x,-4)&&!airborne(S)){e.st='on';if(has(S,'honey')){e.st='jar';e.until=Math.min(e.until,e.t+2)}say(S,'ants',{x:e.x})}}
  else if(e.st==='on'){hurt(S,dt*1.5,'ants');S.carry=(S.carry||0)-e.dir*6.5;e.x+=clamp(S.b.x-e.dir*5-e.x,-dt*13,dt*13);if(!on(S,e.x,4))e.st='come';if(S.peg>0)S.carry=0}
  else e.x-=e.dir*dt*13;e.y=cloth(S,e.x);if(e.t>e.until*(has(S,'mustard')?.6:1))e.st='leave';if(e.x<-3||e.x>103)if(e.st==='leave')e.gone=1},
 bee(S,e,dt){let smoke=0;for(let k=-5;k<=5;k++)smoke+=S.f[I(e.x+k)];if(smoke>1.2&&e.st!=='leave'){e.st='leave';met(S,'beesmoke',e.x)}if(S.rain>.7&&e.t>3)e.st='leave';if(e.t>e.until)e.st='leave';
  if(e.st==='leave'){e.y+=dt*8;e.x+=dt*9*sgn(e.x-50);if(e.y>40)e.gone=1;return}const d=S.b.x-e.x;e.x+=clamp(d,-dt*12.5,dt*12.5);e.y+=(S.y+(Math.abs(d)<12?6:11)-e.y)*dt*2;if(Math.abs(d)<9){if(has(S,'honey')){e.jar=1;e.until=Math.min(e.until,e.t+3);return}S.busy=.3;hurt(S,dt*.7,'bees');if((e.n-=dt)<0){e.n=2.6;knock(S,e.x)}}},
 sheep(S,e,dt){const i=I(e.x+e.dir*5);if(e.st==='run'&&(S.f[i]>.3||S.l[i]>.4)&&!e.turn&&e.x>3&&e.x<97){e.turn=1;e.dir*=-1;e.vx*=-1;met(S,'sheepfire',i)}e.x+=e.vx*dt*(S.sn[I(e.x)]>.7?.7:1);const g0=cloth(S,e.x);if(e.y>g0+.05||e.vy>0){e.vy-=42*S.grav*dt;e.y+=e.vy*dt;if(e.y<g0){e.y=g0;e.vy=0}}else{e.y=g0;if(!e.hop&&Math.abs(e.x-S.b.x)<HW+5&&(S.b.x-e.x)*e.dir>0){e.hop=1;if(Math.abs(S.b.v)<6&&!airborne(S)&&S.umb<=0){e.vy=30*Math.sqrt(S.grav);say(S,'baa',{x:e.x})}else e.bad=1}}
  if(e.bad&&on(S,e.x,-6)){e.bad=0;hurt(S,3.4,'sheep');S.b.jig=1;say(S,'bump',{x:e.x});if(rnd(S)<.4)knock(S,e.x)}const j=I(e.x);if(S.g[j]>.05&&e.x>0&&e.x<99){for(const k of[-1,0,1])S.g[I(j+k)]=Math.max(0,S.g[I(j+k)]-dt*2.2);e.ate=(e.ate||0)+dt;if(e.ate>1.5)met(S,'sheepgrass',j)}if(e.t>1.5&&(e.x<-60||e.x>160||e.dir>0&&e.x>106||e.dir<0&&e.x<-6))e.gone=1},
 hail(S,e,dt){e.y+=e.vy*dt*(e.up?1:Math.sqrt(S.grav));if(e.up){e.vy-=60*dt;e.x+=e.vx*dt;if(e.vy<-12)e.gone=1;return}if(S.umb>0&&on(S,e.x,3)&&e.y<S.y+12&&e.y>S.y+8){e.up=1;e.vy=12;e.vx=between(S,-9,9);say(S,'tick',{x:e.x});return}const s=cloth(S,e.x);if(e.y<=s){if(on(S,e.x)&&!airborne(S)){hurt(S,.62,'hail');if((S.pelt=(S.pelt||0)+1)>14){S.pelt=0;knock(S,e.x)}}const i=I(e.x);if(S.f[i]>0){S.f[i]=Math.max(0,S.f[i]-.6);met(S,'hailfire',i)}e.up=1;e.vy=8;e.vx=between(S,-6,6);say(S,'tick',{x:e.x})}},
 rock(S,e,dt){if(e.st==='mark'){if(e.t>e.fall-.55*(1/Math.sqrt(S.grav))){e.st='fall';e.y=solid(S,e.x)+34}else return}
  if(e.st==='fall'){e.y-=dt*62*Math.sqrt(S.grav);if(S.umb>0&&on(S,e.x,2)&&e.y<S.y+13){e.st='away';e.vy=26;e.vx=sgn(e.x-S.b.x)*30;S.umb=Math.min(S.umb,.4);say(S,'clang',{x:e.x});return}for(const o of S.E)if(o.k==='spring'&&o.st==='jet'&&Math.abs(o.x-e.x)<7&&e.y<o.y+22){e.st='away';e.vy=40;e.vx=0;met(S,'springrock',e.x);return}
   const i=I(e.x),s=level(S,e.x);if(e.y<=s){e.gone=1;const R=e.r;if(S.w[i]>1.2&&S.ice[i]<.3){met(S,'meteorwater',i);for(let k=-6;k<=6;k++){const j=I(i+k);S.q[j]+=sgn(k)*7;S.w[j]=Math.max(0,S.w[j]-1.2*bump(k,0,6))}say(S,'splash',{x:e.x})}else{if(S.ice[i]>.3)met(S,'meteorice',i);else if(S.sn[i]>.4)met(S,'meteorsnow',i);crater(S,e.x,R*.9,e.small?1:2);if(S.g[I(i+4)]>.3&&rnd(S)<.5)S.f[I(i+4)]=.4;if(S.g[I(i-4)]>.3&&rnd(S)<.3)S.f[I(i-4)]=.4}say(S,'boom',{x:e.x,r:R});S.shake=Math.max(S.shake,e.small?.3:.6);const d=Math.abs(e.x-S.b.x);if(d<HW+R*.35&&!airborne(S)){const c=e.small?.6:1;hurt(S,c*(d<8?20:12),'meteors',1);knock(S,e.x);if(d<8)knock(S,e.x);S.b.jig=1.4;S.b.tx+=sgn(S.b.x-e.x)*3}}}
  if(e.st==='away'){e.vy-=30*dt;e.y+=e.vy*dt;e.x+=e.vx*dt;if(e.y<-9||e.x<-10||e.x>110||e.y>60)e.gone=1}},
 bolt(S,e,dt){if(e.st==='mark'&&e.t>e.fall){e.st='hit';e.t=0;const i=I(e.x);say(S,'bolt',{x:e.x});S.shake=Math.max(S.shake,.4);for(const t of S.trees)if(!t.gone&&Math.abs(t.x-e.x)<4){t.burn=Math.max(.02,t.burn);if(S.g[I(t.x)]>.2)S.f[I(t.x)]=.5;met(S,'bolttree',e.x)}if(S.g[i]>.3)S.f[i]=.5;S.ch[i]=1;if(S.w[i]>.4&&S.ice[i]<.3){met(S,'boltwater',i);if(S.float>.5&&!airborne(S)&&Math.abs(e.x-S.b.x)<34){hurt(S,5,'bolts',1);knock(S,e.x)}}for(const o of S.E)if(o.k==='sheep'&&Math.abs(o.x-e.x)<8){o.puff=1;met(S,'boltsheep',e.x)}
   if(on(S,e.x,2)&&!airborne(S)){if(S.umb>0){met(S,'boltbrolly',e.x);S.umb=0;hurt(S,7,'bolts',1);knock(S,S.b.x+SEAT[(S.who.find(p=>p.k==='dad')||{i:0}).i])}else{hurt(S,17,'bolts',1);knock(S,e.x)}}}if(e.st==='hit'&&e.t>.35)e.gone=1},
 boulder(S,e,dt){const i=I(e.x),s=solid(S,e.x),a=solid(S,e.x+3)-solid(S,e.x-3);if(e.x>1&&e.x<98){let L=solid(S,e.x-7),R=solid(S,e.x+7);if(e.st!=='air'&&s<L-1.7&&s<R-1.7&&e.y<s+e.r+1.2){for(let k=-3;k<=3;k++)S.h[I(i+k)]+=2.4*bump(k,0,4.5);e.gone=1;met(S,'rockhole',e.x);say(S,'thud',{x:e.x});return}}
  e.vx-=a*2.1*S.grav*dt*3;e.vx=e.dir>0?Math.max(e.vx,9):Math.min(e.vx,-9);if(S.w[i]>1.6&&S.ice[i]<.3){if(!e.wet){e.wet=1;met(S,'rockwater',e.x);say(S,'splash',{x:e.x});for(let k=0;k<8;k++)S.q[I(i+e.dir*k)]+=e.dir*8}e.vx*=1-dt*1.3}if(S.l[i]>.35){met(S,'rocklava',e.x);for(let k=-3;k<=3;k++){S.h[I(i+k)]+=2.6*bump(k,0,4);S.l[I(i+k)]*=.3}e.gone=1;say(S,'thud',{x:e.x});return}
  e.x+=e.vx*dt;const f=solid(S,e.x)+e.r;e.vy-=60*S.grav*dt;e.y+=e.vy*dt;if(e.y<f){if(e.vy<-14)say(S,'thud',{x:e.x});e.y=f;e.vy=e.vy<-9?-e.vy*.42:0}e.rot=(e.rot||0)+e.vx*dt*.3;if(!e.hit&&on(S,e.x,-3)&&!airborne(S)&&e.y<S.y+e.r+4){e.hit=1;hurt(S,14,'boulders',1);knock(S,e.x);knock(S,e.x);S.b.jig=1.4;e.vy=20}if(e.x<-9||e.x>109)e.gone=1},
 hole(S,e,dt){if(e.st==='mark'){for(let i=I(e.x-e.r);i<=I(e.x+e.r);i++)S.h[i]-=dt*.35*bump(i,e.x,e.r);if(e.t>e.fall){e.st='open';e.t=0;say(S,'hole',{x:e.x});S.shake=Math.max(S.shake,.4);if(Math.abs(e.x-S.b.x)<HW+e.r*.1&&!airborne(S)&&S.peg<=0){hurt(S,16,'holes',1);knock(S,e.x);knock(S,e.x);S.b.jig=1.5}else if(S.peg>0&&on(S,e.x))say(S,'peg')}}else{if(e.t<.5)for(let i=I(e.x-e.r);i<=I(e.x+e.r);i++){S.h[i]=Math.max(-7,S.h[i]-dt*11*bump(i,e.x,e.r));S.ice[i]=0}else e.gone=1}},
 spring(S,e,dt){e.y=solid(S,e.x);const i=I(e.x);if(e.st==='mark'){if(e.t>e.fall){if(S.cold>.8){e.st='ice';e.t=0;met(S,'springcold',e.x);say(S,'freeze',{x:e.x});return}e.st='jet';e.t=0;say(S,'jet',{x:e.x});S.ice[i]=0}}else if(e.st==='jet'){for(let k=-3;k<=3;k++){const j=I(i+k);if(S.ice[j]<.3)S.w[j]+=dt*.9;if(S.f[I(i+k*3)]>0){S.f[I(i+k*3)]=0;met(S,'springfire',i)}S.sn[j]=0}for(const o of S.E)if((o.k==='frog'||o.k==='goose')&&Math.abs(o.x-e.x)<5&&o.st!=='fall'){if(o.k==='frog'){o.st='fall';o.b=1;o.vy=26;o.vx=between(S,-14,14)}else o.st='leave'}if(!e.hit&&Math.abs(e.x-S.b.x)<HW-1){if(S.peg>0){e.hit=1;hurt(S,3,'springs')}else{e.hit=1;S.b.vy=17;S.b.air=.7;S.b.tx=clamp(S.b.x+sgn(S.b.x-e.x)*10,HW,N-HW);say(S,'whee',{x:e.x});hurt(S,5,'springs',1);if(rnd(S)<.6)knock(S,e.x,1)}}if(e.t>1.5)e.gone=1}else if(e.t>5)e.gone=1},
 twist(S,e,dt){const far=e.fed>=3||e.t>e.life;e.x+=dt*(far?e.dir*22:(clamp(S.b.x-e.x,-1,1)*4+e.dir*5+9*Math.sin(e.t*.9+e.ph)));if(e.glared>0){e.glared-=dt;e.x-=dt*14*sgn(S.b.x-e.x)}const i=I(e.x);for(let k=-5;k<=5;k++){const j=I(i+k);if(e.x>0&&e.x<99){if(S.w[j]>.3&&S.ice[j]<.3){S.w[j]*=1-dt*2.6;met(S,'spout',j);e.wet=1}if(S.f[j]>0){S.f[j]=0;met(S,'firewhirl',j);e.hot=1}if(S.sn[j]>0)S.sn[j]*=1-dt*3}}
  for(const o of S.E){if(o===e||Math.abs(o.x-e.x)>8||o.st==='mark'||o.fly)continue;const id={frog:'frogfly',goose:'goosefly',sheep:'sheepfly',bee:'beefly',rock:'meteorfly',tent:'tentfly',hail:0,ant:0,bun:0,boulder:0}[o.k];if(id===undefined)continue;if(id)met(S,id,o.x);if(o.k!=='hail'){o.fly=1;o.tw=e;o.t=0;e.fed+=o.k==='tent'?3:o.k==='boulder'||o.k==='bun'?1:.34;say(S,'suck',{x:o.x})}else o.gone=1}
  const d=Math.abs(S.b.x-e.x);if(d<20&&!far){S.carry=(S.carry||0)+sgn(e.x-S.b.x)*(20-d)*.42;S.b.jig=Math.max(S.b.jig,.5);if(d<9.5){if(S.peg>0){hurt(S,dt*2.5,'tornado')}else{hurt(S,dt*7*e.pw,'tornado');S.b.air=Math.max(S.b.air,.7);S.b.vy=Math.max(S.b.vy,4);if((e.k2=(e.k2||0)-dt)<0){e.k2=1.7;knock(S,e.x)}}}}
  if(e.x<-12||e.x>112)if(e.t>2)e.gone=1;e.y=solid(S,i);if(far&&e.fed>=3&&!e.full){e.full=1;say(S,'burp',{x:e.x})}},
 wave(S,e,dt){if(e.glared>0){e.glared-=dt;e.a-=dt*1.9}e.x+=e.vx*dt*(e.glared>0?.55:1);const i=I(e.x),lv=e.a;e.y=lv;if(e.x>-3&&e.x<103){const hh=S.h[i];if(hh>lv-.4)e.a-=dt*(4+(hh-lv)*2.5);else e.a-=dt*(.35+Math.max(0,hh-1)*.12);for(let k=-7;k<=2;k++){const j=i+k*e.dir;if(j<0||j>=N||S.ice[j]>.3)continue;const t=lv-S.h[j]-Math.max(0,-k)*.25;if(t>S.w[j]){S.w[j]+=(t-S.w[j])*Math.min(1,dt*7);S.q[j]+=e.dir*dt*22;S.f[j]=0}}
   for(const o of S.E)if(!o.wv&&Math.abs(o.x-e.x)<5&&o.k!=='wave'){o.wv=1;if(o.k==='ant'){o.st='leave';met(S,'antwater',o.x)}else if(o.k==='goose')o.st='leave';else if(o.k==='frog'){o.b=1;leap(S,o,e.dir)}}
   if(!e.hit&&on(S,e.x,-6)&&!airborne(S)){const over=lv-S.y;e.hit=1;if(over>.5){const c=clamp(over*.24,.25,1);if(S.float>.5&&over<3.2){S.b.air=.4;S.b.vy=9;hurt(S,7*c,'wave',1);say(S,'whee',{x:e.x})}else{hurt(S,24*c,'wave',1);knock(S,e.x,1);if(c>.5){knock(S,e.x,1);knock(S,e.x,1)}S.b.tx=clamp(S.b.x+e.dir*14*c,HW,N-HW);S.b.jig=1.3}say(S,'splash',{x:e.x,big:1})}}}
  if(e.a<.4||e.x<-10&&e.dir<0||e.x>110&&e.dir>0)e.gone=1},
 ship(S,e,dt){const i=I(e.x+e.dir*16),wet=S.w[I(e.x)]>2.2&&S.ice[I(e.x)]<.3;if(e.st==='sail'){const left=(e.stop-(e.x+e.dir*20))*e.dir;e.x+=e.dir*dt*clamp(left*1.1,0,19);if(left<.6){e.st='back';e.t=0;say(S,'horn',{x:e.x})}for(let k=-3;k<=3;k++){const j=I(e.x+e.dir*14+k);if(!wet&&e.x>-10&&e.x<110){S.h[j]=Math.max(S.h0[j]-3,S.h[j]-dt*3*(left>1?1:0));S.g[j]*=.9;S.ice[j]=0}}if(wet&&e.x>2&&e.x<98){e.sail=1;met(S,'shipwater',e.x)}
   const bow=e.x+e.dir*20;if(!e.hit&&(bow-S.b.x)*e.dir>-HW+2&&Math.abs(e.x-S.b.x)<HW+18&&left>1){if(S.float>.5){S.b.tx=clamp(S.b.x+e.dir*24*dt*3,HW,N-HW);S.carry=(S.carry||0)+e.dir*18;if(!e.nudge){e.nudge=1;hurt(S,4,'ship',1)}}else{e.hit=1;hurt(S,20,'ship',1);knock(S,bow);knock(S,bow);S.b.tx=clamp(S.b.x+e.dir*22,HW,N-HW);S.b.jig=1.4}}}
  else if(e.t>1.4)e.x-=e.dir*dt*16;e.y=wet?S.h[I(e.x)]+S.w[I(e.x)]:Math.max(solid(S,e.x-8),solid(S,e.x+8));if(e.st==='back'&&(e.x<-28||e.x>128))e.gone=1},
 tent(S,e,dt){const i=I(e.x);if(S.w[i]>1.5&&S.ice[i]<.3){e.x+=clamp(S.q[i]*.4+S.wind*.2,-6,6)*dt;e.x=clamp(e.x,2,98)}e.y=cloth(S,e.x);if(S.w[i]>1.5&&S.ice[i]<.3)e.y=S.h[i]+S.w[i];if(S.f[i]>.4||S.l[i]>.3){e.burn=(e.burn||0)+dt*.3;if(e.burn>1)e.gone=1}},
 bun(S,e,dt){const o=e.to;if(o&&!o.gone){const u=clamp(e.t/e.d,0,1);e.x=lerp(e.x0,o.x,u);e.y=lerp(e.y0,(o.k==='rock'&&o.st==='mark'?solid(S,o.x)+22:o.y+3),u)+Math.sin(u*Math.PI)*7;if(u>=1){e.gone=1;pelt(S,o)}}else{e.vy-=40*dt;e.y+=e.vy*dt;e.x+=8*dt;if(e.y<solid(S,e.x))e.gone=1}},
 car(S,e,dt){e.x+=e.vx*dt;e.y=S.h[I(e.x)]+(S.w[I(e.x)]>2?S.w[I(e.x)]:0);if(!e.hit&&on(S,e.x,3)&&!airborne(S)&&(e.x<21||e.x>79)){e.hit=1;say(S,'beep',{x:e.x});S.b.tx=clamp(S.b.x+sgn(50-S.b.x)*13,HW,N-HW);hurt(S,4,'traffic',1);S.b.jig=1;e.vx*=-1}if(e.x<21&&e.vx>0&&e.x>16||e.x>79&&e.vx<0&&e.x<84)e.vx*=-1;if(e.x<-9||e.x>109)e.gone=1}};
const leap=(S,e,d)=>{e.st='fall';e.vy=11*Math.sqrt(S.grav);e.vx=d*between(S,7,11);e.y+=.1;e.n=.8};
/* what a bun does when it gets there */
const pelt=(S,o)=>{o.aim=0;say(S,'bun',{x:o.x,y:o.y});if(o.k==='goose'){o.st='leave';o.full=9}else if(o.k==='frog'){o.st='sit';o.b=1;leap(S,o,sgn(o.x-S.b.x))}else if(o.k==='rock'){o.st='away';o.vy=22;o.vx=sgn(o.x-S.b.x)*34;o.y=Math.max(o.y,solid(S,o.x)+20)}else if(o.k==='ant'||o.k==='bee')o.st='leave';else if(o.k==='sheep'){o.vx=-o.vx;o.dir*=-1;o.hop=1}else if(o.k==='boulder'){o.vx*=.25;o.dir*=-1;o.vx=o.dir*16;o.hit=1}else if(o.k==='twist')o.fed+=1.5;else if(o.k==='ship'){o.stop-=o.dir*14}else if(o.k==='wave')o.a*=.8;else if(o.k==='bolt')o.x=clamp(o.x+sgn(o.x-S.b.x)*24,3,97)};
const RANK={boulder:9,rock:8,goose:6,ship:7,twist:6,bee:5,ant:5,sheep:3,wave:4,frog:4,bolt:8};
const target=(S,R=48)=>{let b=null,bs=-1;for(const e of S.E){if(!RANK[e.k]||e.gone||e.fly||e.st==='away'||e.st==='leave'||e.st==='back'||e.st==='hit'||e.aim)continue;const d=Math.abs(e.x-S.b.x);if(d>R)continue;if((e.k==='boulder'||e.k==='wave'||e.k==='sheep')&&(S.b.x-e.x)*e.dir<0)continue;if((e.k==='rock'||e.k==='bolt')&&d>HW+6)continue;if(e.k==='frog'&&e.b)continue;const s=RANK[e.k]*10+(e.st==='on'?25:0)-d;if(s>bs){bs=s;b=e}}return b};

/* ---- the guests */
const trouble=S=>{let s=0;for(let k=4;k<44;k+=2)for(const d of[-1,1]){const i=S.b.x+d*(HW+k);if(i<0||i>99)continue;const j=I(i);s+=d*(S.l[j]*3+S.f[j]*.4+(S.w[j]>.2&&S.h[j]+S.w[j]>S.y-1.5?.6:0))/k}for(const e of S.E){if(e.k==='boulder'||e.k==='wave'||e.k==='sheep')s+=sgn(e.x-S.b.x)*3;}for(const d of S.dis)if(d.id==='boulders'||d.id==='volcano'||d.id==='wave')s-=d.side*2.5;return s};
const canAct=(S,i)=>{const p=S.who[i];return p&&!p.up&&p.cd<=0&&!S.over};
const act=(S,i)=>{if(!canAct(S,i))return false;const p=S.who[i],k=p.k;let cd=WHO[k].cd;if(has(S,'cards'))cd*=.8;p.act=1;S.used[k]=(S.used[k]||0)+1;
 if(k==='dad')S.umb=has(S,'shade')?9:4.5;
 else if(k==='poppy'){const o=target(S,70);if(has(S,'bread'))cd*=.5;if(o)o.aim=1;add(S,{k:'bun',x:S.b.x+SEAT[i],y:S.y+5,x0:S.b.x+SEAT[i],y0:S.y+5,to:o,d:o?.28+Math.abs(o.x-S.b.x)*.006:1,vy:14});if(!o)cd*=.35}
 else if(k==='gran'){if(has(S,'specs'))cd*=.5;S.glare=1.6;for(const e of S.E){const d=Math.abs(e.x-S.b.x);if(creature(e)&&d<34){if(e.k==='frog'){if(e.st!=='fall'){e.b=1;leap(S,e,sgn(e.x-S.b.x))}else e.b=1}else if(e.k==='sheep'){e.dir=sgn(e.x-S.b.x);e.vx=Math.abs(e.vx)*e.dir;e.hop=1}else e.st='leave'}else if((e.k==='wave'||e.k==='twist')&&d<60)e.glared=2.2;else if(e.k==='ship'&&e.st==='sail'&&d<70)e.stop-=e.dir*16}}
 else if(k==='dog'){const d=sgn(trouble(S)||S.b.v||1),sp=has(S,'spade'),x=S.b.x+d*(HW+(sp?6:5));S.digx={x,d,t:.7,r:sp?7.5:5.5,p:sp?6.4:4.6}}
 else if(k==='uncle'){S.fogT=0;S.fogBlow=6;for(const e of S.E){const d=e.x-S.b.x;if(Math.abs(d)>42)continue;if(e.k==='frog'){e.b=1;leap(S,e,sgn(d));e.vx*=2}else if(e.k==='goose'||e.k==='ant'||e.k==='bee')e.st='leave';else if(e.k==='hail')e.vx=sgn(d)*20;else if(e.k==='rock'&&Math.abs(d)<30){e.x+=sgn(d)*12}else if(e.k==='boulder'){e.vx*=.45}else if(e.k==='twist')e.glared=1.5}for(let i=0;i<N;i++)if(Math.abs(i-S.b.x)<30)S.f[i]=0;for(let i=0;i<N;i++)S.sn[i]*=Math.abs(i-S.b.x)<20?.3:1;S.cover=0}
 else if(k==='aunt')S.peg=5.5;
 else if(k==='baby'){S.joy=5;for(const q of S.who)if(q.up)q.up=.4}
 else if(k==='pell')S.stop=3.4;
 p.cd=cd;say(S,'act',{i,who:k,x:S.b.x+SEAT[i]});return true};
/* would it help now? The guest leans forward then */
const useful=(S,i)=>{if(!canAct(S,i))return 0;const k=S.who[i].k,E=S.E,near=(r,f)=>E.some(e=>Math.abs(e.x-S.b.x)<r&&!e.gone&&f(e));const bad=e=>creature(e)&&e.st!=='leave'&&!e.b&&!e.ice&&!e.jar;
 if(k==='dad')return S.umb<=0&&near(HW+3,e=>e.k==='rock'&&e.st!=='away'&&e.t>e.fall-1.2||e.k==='hail'&&!e.up)||S.umb<=0&&E.filter(e=>e.k==='frog'&&e.st==='fall'&&!e.b&&e.vy<0&&on(S,e.x,2)).length>1?1:0;
 if(k==='poppy'){const o=target(S);return o&&(o.st==='on'||o.k!=='frog'&&o.k!=='sheep')?1:0}
 if(k==='gran')return near(19,bad)&&E.filter(e=>bad(e)&&on(S,e.x,5)).length>=(near(19,e=>e.k!=='frog'&&e.k!=='sheep'&&bad(e))?1:2)||near(42,e=>(e.k==='wave'&&(S.b.x-e.x)*e.dir>0&&e.a>S.y+.5)||e.k==='ship'&&e.st==='sail')||near(16,e=>e.k==='twist')?1:0;
 if(k==='dog'){const t=trouble(S),d=sgn(t);if(Math.abs(t)<.5)return 0;return near(60,e=>e.k==='boulder'&&(S.b.x-e.x)*e.dir>12)||[6,10,14,18,22].some(q=>S.l[I(S.b.x+d*(HW+q))]>.15)?1:0}
 if(k==='uncle')return near(18,e=>bad(e)&&e.k!=='sheep')||under(S,j=>S.f[j])>.08||near(HW+4,e=>e.k==='rock'&&e.st==='mark')||S.fog>.6||S.cover>.5?1:0;
 if(k==='aunt')return S.peg<=0&&(Math.abs(S.wind)>9||near(17,e=>e.k==='twist'||e.k==='ant'&&e.st==='on')||near(HW,e=>(e.k==='hole'||e.k==='spring')&&e.t>e.fall-1))?1:0;
 if(k==='baby')return S.who.filter(p=>p.up>2).length>(has(S,'wellies')?0:0)?1:0;
 if(k==='pell')return dread(S,S.b.x)>9?1:0;return 0};

/* how bad would it be to sit here for the next few seconds? Reads only what can be seen: the dog looks where this is lowest */
const dread=(S,x)=>{let s=0;const ys=[];for(let k=-13;k<=13;k+=2){const i=I(x+k),j=S.l[i];ys.push(solid(S,i));if(j>.1)s+=3.2;if(S.f[i]>.05)s+=1.5;const deep=S.w[i]+0;if(S.ice[i]<.3&&deep>.15)s+=S.pl==='isle'?.25:.7}
 const top=ys.reduce((a,b)=>a+b)/ys.length;for(let q=15;q<34;q+=3)for(const d of[-1,1]){const i=x+d*q;if(i<0||i>99)continue;const j=I(i);if(S.l[j]>.15&&S.h[j]+S.l[j]>top-1.2)s+=16/q;if(S.f[j]>.1&&S.g[I(x+d*13)]>.15)s+=12/q*(1-d*clamp(S.wind,-6,6)/8)}
 for(const e of S.E){const d=Math.abs(e.x-x),t=e.fall-e.t;if(e.gone||e.fly)continue;if(e.k==='rock'&&e.st!=='away'&&d<HW+5)s+=13*(1.25-d/60);else if(e.k==='bolt'&&d<HW+4)s+=12;else if(e.k==='hole'&&e.st==='mark'&&d<HW+4)s+=11;else if(e.k==='spring'&&e.st!=='ice'&&d<HW+1)s+=8;else if(e.k==='twist'&&d<26)s+=(26-d)*.6;else if(e.k==='bee'&&e.st!=='leave'&&d<16)s+=(16-d)*.35;else if(e.k==='ant'&&e.st==='come'&&d<20)s+=(20-d)*.12;else if(e.k==='goose'&&e.st==='walk'&&d<20)s+=(20-d)*.1;else if(e.k==='wave'&&(x-e.x)*e.dir>-4)s+=clamp(e.a-top-Math.abs(x-e.x)*.012,0,6)*4;else if(e.k==='ship'&&e.st==='sail'&&S.float<.5){const m=(e.stop-(x-e.dir*HW))*e.dir;if(m>0)s+=8+m*.2}else if(e.k==='car'&&d<20)s+=3}
 for(const d of S.dis){const u=d.t-d.lead;if(d.id==='flood'&&u<11)s+=clamp(Math.max(S.sea0,1.5)+4.6*d.pw+.4-top,0,3)*(S.pl==='isle'?.5:3);if(d.id==='wave'&&u<1)s+=clamp(7.4*d.pw+Math.max(0,S.sea0)-top-Math.max(0,d.side>0?x:100-x)*.02,0,6)*2.5;if(d.id==='volcano'&&u<14)s+=clamp(44-(d.side>0?x:100-x),0,40)*.2+clamp(5.5-top,0,4)*.9;if(d.id==='quake'&&u>-1&&u<4.5&&d.x!==undefined&&Math.abs(x-d.x)<HW)s+=10;if(d.id==='bolts'&&u<d.len-2){s+=clamp(top-meanTop(S),0,6)*1.3;for(const t of S.trees)if(!t.gone&&Math.abs(t.x-x)<HW+5)s+=5}if(d.id==='hail'&&u>-.8&&d.c!==undefined)s+=Math.abs(x-d.c)<34?(34-Math.abs(x-d.c))*.2:0;if(d.id==='fire'&&u<3)s+=clamp(30-(d.side>0?x:100-x),0,30)*.12;if(d.id==='ship'&&u<0&&S.float<.5)s+=(d.side>0?x<74:x>26)?7:0}
 if(S.cover>.45&&Math.abs(x-S.b.x)<7)s+=5+S.cover*6;if(S.P.cars&&(x<HW+19||x>N-HW-19))s+=2.5;return s};
const meanTop=S=>{let s=0;for(let i=4;i<96;i+=6)s+=solid(S,i);return s/16};
const safest=S=>{let b=S.b.x,bs=dread(S,b)-1.2;for(let x=HW;x<=N-HW;x+=3){const s=dread(S,x)+Math.abs(x-S.b.x)*.035;if(s<bs){bs=s;b=x}}return b};

/* ---- one step of 1/60 s */
const step=S=>{if(S.over)return;const dt=DT;
 if(S.stop>0)S.stop-=dt;const run=S.stop<=0;if(run)S.t+=dt;
 S.windT=0;S.sea+=(S.sea0-S.sea)*Math.min(1,dt*.35);const sea=S.sea;S.rain=Math.max(0,S.rain-dt*.5);S.coldT=S.P.cold||0;S.snowing=0;S.shake=Math.max(0,S.shake-dt*1.4);S.fogT=0;S.carry=0;S.busy=Math.max(0,(S.busy||0)-dt);S.grav=1;S.moonX=-1;S.hush=0;
 if(run){const early=has(S,'glass')?1.5:0;while(S.sched.length&&S.t>=S.sched[0].at-early){const q=S.sched.shift(),D=DIS[q.id];let side=rnd(S)<.5?-1:1;if(S.pl==='beach'&&q.id==='wave')side=1;if(S.first&&q.id==='gust')side=1;if(S.pl==='rim'&&q.id==='volcano')side=S.b.x>50?1:-1;S.dis.push({n0:q.n,id:q.id,pw:q.pw,side,t:0,z:rnd(S),lead:D.lead+early,len:D.len,on:0});say(S,'sign',{id:q.id,side})}
  for(const d of S.dis){d.t+=dt;const u=d.t-d.lead,w=W0[d.id];if(u>=0){if(!d.on){d.on=1;if(w.go)w.go(S,d);say(S,'strike',{id:d.id,side:d.side})}if(u<d.len){w.run(S,d,u,dt)}else{d.gone=1;S.seals.push(d.id);S.past.push(d.n0);say(S,'seal',{id:d.id})}}}S.dis=S.dis.filter(d=>!d.gone)}
 if(S.sea<sea-.001&&S.dis.some(d=>d.id==='flood'))S.sea=Math.max(S.sea,sea-dt*2);
 S.wind+=(S.windT-S.wind)*Math.min(1,dt*2.4);S.cold+=clamp(S.coldT-S.cold,-dt*.22,dt*.45);if(S.fogBlow>0){S.fogBlow-=dt;S.fogT=0}S.fog+=clamp(S.fogT-S.fog,-dt*.5,dt*.9);if(S.fog>.3&&Math.abs(S.wind)>8)S.fogBlow=3;
 if(run)flow(S,dt);
 if(S.P.cars&&run&&(S.carT-=dt)<0){S.carT=between(S,4,7);const s=rnd(S)<.5?1:-1;add(S,{k:'car',x:s>0?-8:108,vx:s*16,c:Math.floor(rnd(S)*3)})}
 for(const e of S.E){if(!run&&e.k!=='bun')continue;e.t+=dt;if(e.fly){e.x=e.tw.x+Math.sin(e.t*7)*5*(1-e.t*.2);e.y+=dt*11;if(e.t>2.6||e.tw.gone)e.gone=1;continue}go[e.k](S,e,dt)}
 /* frogs eat ants and bees; a creature in the way of a jet or a flame thinks again */
 if(run)for(const a of S.E)if(a.k==='frog'&&!a.ice&&!a.gone)for(const b of S.E)if((b.k==='ant'||b.k==='bee')&&b.st!=='leave'&&Math.abs(a.x-b.x)<7){b.st='leave';met(S,b.k==='ant'?'frogant':'frogbee',a.x)}
 if(S.E.some(e=>e.gone))S.E=S.E.filter(e=>!e.gone);
 if(S.digx){const d=S.digx;d.t-=dt;for(let i=0;i<N;i++){const a=bump(i,d.x,d.r)*dt*d.p/.7,p=bump(i,d.x+d.d*(d.r+2.5),d.r*.75)*dt*d.p*.75/.7;S.h[i]=Math.max(-7,S.h[i]-a+p);if(a>0){S.g[i]=Math.max(0,S.g[i]-a);S.ice[i]=0;S.sn[i]=0}}if(d.t<=0)S.digx=null}
 /* the blanket */
 const b=S.b;S.umb=Math.max(0,S.umb-dt);S.peg=Math.max(0,S.peg-dt);S.joy=Math.max(0,S.joy-dt);S.glare=Math.max(0,S.glare-dt);b.jig=Math.max(0,b.jig-dt*2);
 const dp=under(S,i=>S.ice[i]>.3?0:S.w[i]),fl=dp>DEEP(S)?1:0;S.float+=clamp(fl-S.float,-dt*3,dt*3);if(S.float>.5)S.afloat+=dt;const ic=under(S,i=>S.ice[i]>.3&&S.sn[i]<1.3?1:0)*(S.float<.5?1:0);
 let push=S.carry+S.wind*.4*(S.umb>0?2.5:1)*(has(S,'pegs')?.5:1)*(S.float>.5?1.4:ic>.5?1.35:1);if(S.float>.5)push+=under(S,i=>S.q[i])*.9;if(S.peg>0)push=0;push=clamp(push,-24,24);
 if(!b.hold||Math.abs(S.carry)>1)b.tx=clamp(b.tx+push*dt,HW,N-HW);else if(b.hold)b.tx=clamp(b.tx,HW,N-HW);
 const y1=blanketY(S),slope=solid(S,b.x+9)-solid(S,b.x-9),want=b.tx-b.x,vm=(has(S,'soap')?56:42)*(S.float>.5?.66:1)*(1-clamp(slope*sgn(want)*.045,-.2,.45))*(1-clamp(under(S,i=>S.sn[i])*.2,0,.45)),v=S.peg>0?0:clamp(want*(ic>.4||S.grav<.6?3.2:7),-vm,vm),v0=b.v;b.v+=(v-b.v)*Math.min(1,dt*(ic>.4?2.2:S.grav<.6?3:9));if(S.peg>0)b.v=0;b.x=clamp(b.x+b.v*dt,HW,N-HW);S.moved+=Math.abs(b.v)*dt;
 if(b.air>0||b.vy>0){b.vy-=34*S.grav*dt;b.air+=b.vy*dt;if(b.air<=0){b.air=0;if(b.vy<-9){say(S,'land',{v:-b.vy});b.jig=1}b.vy=0}}
 S.y+=(y1-S.y)*Math.min(1,dt*14);
 /* the trifle slides when the blanket jerks or tips */
 const gr=has(S,'stones')?.3:1,ac=(b.v-v0)/dt,tip=-slope*(S.float>.5?0:1)*1.1;let fa=-ac*.028*gr+tip*.12*gr+b.jig*Math.sin(S.t*31)*7*gr;if(S.grav<.6)fa*=1.5;const fr=Math.abs(b.pv)<.02?.9:.55;b.pv+=(Math.abs(fa)>fr?fa-sgn(fa)*fr:0)*dt*1.5;b.pv-=b.pv*dt*3.2;if(Math.abs(b.p)>.02)b.pv-=b.p*dt*1.3;b.p+=b.pv*dt;if(Math.abs(b.p)>1){b.p=0;b.pv=0;hurt(S,9,'tipped',1);say(S,'splat',{})}
 /* what lies under and over it */
 if(run&&b.air<.6&&!S.hush){const f=under(S,i=>S.f[i]),l=under(S,i=>S.l[i]>.12?1:0),wet=S.float<.5&&!has(S,'ring')?under(S,i=>S.ice[i]<.3&&S.w[i]>.3?1:0):0;if(f>.01)hurt(S,dt*(8+f*12)*f*2*(has(S,'wool')?.5:1),'fire');if(l>0){hurt(S,dt*21*l*(has(S,'ice')?.5:1),'lava');if((S.hot=(S.hot||0)+dt*l)>1.1){S.hot=0;knock(S,b.x+(rnd(S)-.5)*20)}}if(wet>.25){hurt(S,dt*2*wet,'water');}
  if(S.snowing>.3&&Math.abs(b.v)<3&&S.umb<=0)S.cover=Math.min(1.4,S.cover+dt*.17);else S.cover=Math.max(0,S.cover-dt*(Math.abs(b.v)>6?1.6:.15));if(S.cover>1){hurt(S,dt*3.2,'snow')}
  if(S.sausage>0){let warm=0;for(let k=-22;k<=22;k+=2){const i=I(b.x+k);warm+=S.f[i]*.5+(S.l[i]>.1?1:0)}if(warm>.8&&(S.cook+=dt*.45)>1){S.cook=0;S.sausage--;S.tr=Math.min(S.max,S.tr+8);say(S,'sausage')}}}
 for(const p of S.who){if(p.act>0)p.act=Math.max(0,p.act-dt*.9);if(p.cd>0)p.cd=Math.max(0,p.cd-dt);if(p.up>0){p.up-=dt*(has(S,'bell')&&Math.abs(b.v)<2?4:1);if(p.up<=0){p.up=0;say(S,'sit',{i:p.i})}}}
 /* tea wants peace */
 const boardn=S.E.filter(e=>e.st==='on').length,calm=Math.abs(b.v)<(has(S,'cosy')?13:2.2)&&b.air<=0&&!boardn&&S.busy<=0&&S.shake<.5&&S.cover<1;S.calm=calm||S.joy>0;if(S.calm&&S.cups<5&&run){S.tea+=dt*(S.joy>0?2.2:1)*(S.float>.5?.6:1)/((Math.min(S.dur,90)-4)*.145);if(S.tea>=1){S.tea-=1;S.cups++;say(S,'cup',{n:S.cups})}}
 if(S.tr<=0){S.tr=0;S.over=1;S.win=0;S.why=S.last.why;say(S,'over',{win:0});return}
 if(S.who.every(p=>p.up>0)){S.alone=(S.alone||0)+dt;if(S.alone>1.5){S.over=1;S.win=0;S.why='alone';say(S,'over',{win:0});return}}else S.alone=0;
 if(S.free){if(!S.sched.length||S.sched[S.sched.length-1].at<S.t+6)more(S)}
 else if(S.t>=S.dur&&!S.sched.length&&(!S.dis.length||has(S,'watch'))){for(const d of S.dis){S.seals.push(d.id);S.past.push(d.n0);say(S,'seal',{id:d.id})}S.dis=[];S.over=1;S.win=1;say(S,'over',{win:1})}};
/* weather without end: always one more, a little sooner each time */
const more=S=>{const n=S.wild++,gap=Math.max(5.5,15-n*.55),last=S.sched.length?S.sched[S.sched.length-1].at:Math.max(S.t,2),pool=DID.filter(k=>k!=='quiet'&&k!==S.lastW&&!(k==='ship'&&S.dis.length>1)&&!((k==='boulders'||k==='wave')&&S.pl==='isle'&&n<4)),id=pool[Math.floor(rnd(S)*pool.length)];S.lastW=id;S.sched.push({id,at:last+(n?gap:1.5),pw:Math.min(1.35,.75+n*.03)})};

/* ---- the book: what is kept */
const fresh=()=>({v:1,at:0,won:{},tries:{},who:['dad','poppy','gran','dog'],bag:[],own:[],offer:null,met:[],seen:[],hint:{},seed:1,plays:0,end:0,best:0,bestN:0,mute:0});
const JOIN=[4,8,14,20],NEW=['uncle','aunt','baby','pell'];
const guests=B=>WID.slice(0,4).concat(NEW.filter((k,i)=>B.at>=JOIN[i]));
const seals=B=>Object.values(B.won).reduce((s,m)=>s+(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1),0);
const room=B=>{const s=seals(B);return s>=48?4:s>=22?3:s>=6?2:1},ROOMAT=[0,6,22,48];
const setup=(B,i,free,pl)=>{const P=PIC[clamp(i,0,31)],s=(B.seed*7919+B.plays*104729+i*31)|0;return free?{hard:1.5,place:pl||PLACES[Math.abs(s>>4)%8].id,sched:[],free:1,dur:1e9,who:B.who,bag:B.bag,seed:s}:{hard:1.05+i*.036,place:P[1],sched:P.slice(3),dur:picLen(i),who:B.who,bag:B.bag,seed:s,mercy:Math.min(100,(B.tries[i]||0)*20),first:i===0&&!B.at}};
const dareOk=(S,d)=>d==='whole'?S.lost<.5:d==='tea'?S.cups>=5:d==='seats'?S.ups===0:d==='hands'?!Object.keys(S.used).length:d==='meet'?Object.keys(S.met).length>0:d==='dry'?S.afloat<.5:d==='half'?S.who.every(p=>S.used[p.k]):false;
/* bits: 1 half the trifle is left, 2 everybody sits at the end, 4 four cups, 8 the dare */
const marks=(S,d)=>(S.tr>=50?1:0)|(S.who.every(p=>!p.up)?2:0)|(S.cups>=4?4:0)|(dareOk(S,d)?8:0);
const settle=(B,S,i,free)=>{B.plays++;const R={win:S.win,m:0,neu:0,met:[],join:null,free:!!free,room:0};for(const k in S.met)if(!B.met.includes(k)){B.met.push(k);R.met.push(k)}for(const k of S.seals)if(!B.seen.includes(k))B.seen.push(k);
 if(free){R.t=S.t;R.n=S.seals.length;R.best=S.seals.length>B.bestN;if(R.best){B.bestN=S.seals.length;B.best=Math.floor(S.t)}return R}
 if(!S.win){B.tries[i]=(B.tries[i]||0)+1;return R}const r0=room(B),g0=guests(B).length;R.m=marks(S,PIC[i][2]);R.neu=R.m&~(B.won[i]||0);R.was=B.won[i]||0;const firstWin=B.won[i]===undefined;B.won[i]=(B.won[i]||0)|R.m;delete B.tries[i];
 if(firstWin){B.at=Math.max(B.at,i+1);const left=BID.filter(k=>!B.own.includes(k));if(left.length&&i<31){const a=[];let s=B.seed*31+i*977;while(a.length<Math.min(2,left.length)){s=(s*1103515245+12345)&0x7fffffff;const k=left[(s>>8)%left.length];if(!a.includes(k))a.push(k)}B.offer=a}if(i===31){B.end=1;R.end=1}const g=guests(B);if(g.length>g0)R.join=g[g.length-1]}R.room=room(B)>r0?room(B):0;return R};
const take=(B,k)=>{if(!B.offer||!B.offer.includes(k))return false;B.own.push(k);B.offer=null;if(B.bag.length<room(B))B.bag.push(k);return true};
const pack=(B,k)=>{const i=B.bag.indexOf(k);if(i>=0){B.bag.splice(i,1);return true}if(!B.own.includes(k))return false;if(B.bag.length>=room(B))B.bag.shift();B.bag.push(k);return true};
const invite=(B,k,slot)=>{if(!guests(B).includes(k))return false;const j=B.who.indexOf(k);if(j>=0){const o=B.who[slot];B.who[slot]=k;B.who[j]=o}else B.who[slot]=k;return true};
/* a damaged or foreign save becomes a good one */
const mend=o=>{const B=fresh();if(!o||typeof o!=='object'||o.v!==1)return B;const arr=(a,ok)=>Array.isArray(a)?[...new Set(a.filter(k=>typeof k==='string'&&ok.includes(k)))]:[],num=(v,a,b,d=0)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):d;
 if(o.won&&typeof o.won==='object')for(let i=0;i<32;i++)if(Number.isFinite(o.won[i]))B.won[i]=o.won[i]&15;if(o.tries&&typeof o.tries==='object')for(let i=0;i<32;i++)if(o.tries[i]>0)B.tries[i]=num(o.tries[i],0,99);
 B.at=0;while(B.at<32&&B.won[B.at]!==undefined)B.at++;for(const k in B.won)if(+k>=B.at)delete B.won[k];B.own=arr(o.own,BID).slice(0,B.at);B.met=arr(o.met,MID);B.seen=arr(o.seen,DID);const g=guests(B);const w=arr(o.who,g);if(w.length===4)B.who=w;B.bag=arr(o.bag,B.own).slice(0,room(B));const f=arr(o.offer,BID).filter(k=>!B.own.includes(k));if(f.length&&B.own.length<Math.min(24,B.at)&&B.at<32)B.offer=f.slice(0,2);
 B.seed=num(o.seed,1,1e9,1);B.plays=num(o.plays,0,1e9);B.end=B.at>=32?1:0;B.best=num(o.best,0,1e7);B.bestN=num(o.bestN,0,1e6);B.mute=o.mute?1:0;if(o.hint&&typeof o.hint==='object')for(const k in o.hint)if(/^[a-z]{1,8}$/.test(k)&&o.hint[k])B.hint[k]=1;return B};
/* END SIM */

/* ---------- ink, colour and paper: everything is cut like a wood block, a dark line and flat colour */
const TAU=Math.PI*2,INK='#17243b',PAPER='#f0e5ca',CREAM='#f8f0dc',RED='#c23b27',BLUE='#2c5f88',PALE='#a9c4c4',DEEPB='#1d3c60',OCHRE='#d9a441',MOSS='#7e9150',SKIN='#f6dcc0',PINK='#e2a59a',GREY='#8c938f',FONT='"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
const cv=document.getElementById('print');let g=cv.getContext('2d'),now=0,calm=false;
let PC=new Map();const P=d=>{let p=PC.get(d);if(!p){if(PC.size>1500)PC=new Map();p=new Path2D(d);PC.set(d,p)}return p};
const ink=(p,c,lw=2.2,s=INK)=>{if(c){g.fillStyle=c;g.fill(p)}if(lw){g.strokeStyle=s;g.lineWidth=lw;g.lineJoin='round';g.lineCap='round';g.stroke(p)}};
const S_=(d,c,lw,s)=>ink(P(d),c,lw,s),line=(d,lw=2,s=INK)=>S_(d,null,lw,s);
const disc=(x,y,r,c,lw=2,s=INK,ry=r)=>{g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);if(c){g.fillStyle=c;g.fill()}if(lw){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}};
const at=(x,y,z,f,flip,rot)=>{g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(flip?-z:z,z);f();g.restore()};
const box=(x,y,w,h,r=4)=>{const p=new Path2D();r=Math.min(r,w/2,h/2);p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();return p};
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));const o=g;g=c.getContext('2d');f(g);g=o;return c};
const txt=(t,x,y,z,c=INK,al='center',w=700)=>{g.font=`${w} ${z}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)};
const fit=(t,x,y,z,mw,c,al,w=700)=>{g.font=`${w} ${z}px ${FONT}`;const q=g.measureText(t).width;txt(t,x,y,q>mw?Math.max(13,z*mw/q):z,c,al,w)};
const lines=(t,z,mw,w=600)=>{g.font=`${w} ${z}px ${FONT}`;const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(l&&g.measureText(n).width>mw){o.push(l);l=q}else l=n}o.push(l);return o};
const wrap=(t,x,y,z,mw,lh,c=INK,al='center',w=600)=>{const L=lines(t,z,mw,w);L.forEach((l,i)=>txt(l,x,y+i*lh,z,c,al,w));return L.length};
/* cloth patterns, printed once */
const pat=(w,h,bg,f)=>g.createPattern(mk(w,h,q=>{q.fillStyle=bg;q.fillRect(0,0,w,h);f(q)}),'repeat');
const CLOTH={
 waves:pat(16,8,'#2c5f88',q=>{q.strokeStyle='#cfe0dc';q.lineWidth=1;for(const[x,y]of[[8,8],[0,4],[16,4],[8,0]])for(const r of[3,6]){q.beginPath();q.arc(x,y,r,Math.PI,0);q.stroke()}}),
 bars:pat(8,8,'#d9a441',q=>{q.fillStyle='#8c3a22';q.fillRect(0,0,3,8)}),dots:pat(10,10,'#c23b27',q=>{q.fillStyle='#f8f0dc';for(const[x,y]of[[2.5,2.5],[7.5,7.5]]){q.beginPath();q.arc(x,y,1.5,0,TAU);q.fill()}}),
 stars:pat(12,14,'#5a4a78',q=>{q.strokeStyle='#d8c8dc';q.lineWidth=1;for(let i=0;i<3;i++){q.beginPath();q.moveTo(6-6*Math.cos(i*1.047),7-7*Math.sin(i*1.047));q.lineTo(6+6*Math.cos(i*1.047),7+7*Math.sin(i*1.047));q.stroke()}}),
 leaf:pat(12,12,'#7e9150',q=>{q.fillStyle='#4d6238';for(const[x,y]of[[3,4],[9,10]]){q.beginPath();q.ellipse(x,y,3.4,1.5,.8,0,TAU);q.fill()}}),grid:pat(9,9,'#8c938f',q=>{q.strokeStyle='#4b5560';q.lineWidth=1.3;q.strokeRect(0,0,9,9)}),
 petal:pat(14,14,'#efb7a8',q=>{q.fillStyle='#fbf3e4';for(let i=0;i<5;i++){q.beginPath();q.arc(7+3*Math.cos(i*1.257),7+3*Math.sin(i*1.257),1.9,0,TAU);q.fill()}}),zig:pat(10,8,'#3f7d74',q=>{q.strokeStyle='#e8dcb8';q.lineWidth=1.5;q.beginPath();q.moveTo(0,6);q.lineTo(5,2);q.lineTo(10,6);q.stroke()})};
/* ---------- faces: a few strokes each */
const face=(o,x=0,y=-46)=>{const b=o.blink,m=o.mood||'';g.save();g.translate(x+(o.look||0)*1.6,y);g.strokeStyle=INK;g.lineCap='round';g.lineWidth=1.7;
 if(m==='glare'){line('M-6 -4L-1.4 -1.6M6 -4L1.4 -1.6',2.2);disc(-3.6,.4,1.5,INK,0);disc(3.6,.4,1.5,INK,0)}
 else if(m==='alarm'){line('M-6 -5.4Q-4 -7 -2 -6M6 -5.4Q4 -7 2 -6',1.4);disc(-3.7,-.6,2.2,CREAM,1.3);disc(3.7,-.6,2.2,CREAM,1.3);disc(-3.7,-.6,.9,INK,0);disc(3.7,-.6,.9,INK,0)}
 else if(m==='cross'){line('M-6 -3.6L-2 -2.4M6 -3.6L2 -2.4M-5 0H-2.2M2.2 0H5',1.7)}
 else if(b||m==='glad'){line(m==='glad'?'M-5.4 .4Q-3.7 -2 -2 .4M2 .4Q3.7 -2 5.4 .4':'M-5.2 -.4H-2.2M2.2 -.4H5.2',1.7)}
 else{line('M-5.6 -4Q-3.8 -5 -2.2 -4.2M5.6 -4Q3.8 -5 2.2 -4.2',1.2);disc(-3.7,-.3,1.25,INK,0,0,1.6);disc(3.7,-.3,1.25,INK,0,0,1.6)}
 line('M.4 .6Q1.6 2.4 0 3',1.1);if(m==='alarm')disc(0,6,1.9,RED,1.2,INK,2.3);else if(m==='cross'||m==='glare')line('M-2.4 6.6Q0 5 2.4 6.6',1.5);else line('M-2.6 5.4Q0 '+(m==='glad'?8.6:7)+' 2.6 5.4',1.5,'#9a2f22');g.restore()};
const drip=()=>{g.fillStyle=BLUE;for(let i=0;i<4;i++){const u=(now*.9+i*.27)%1;g.beginPath();g.ellipse(-12+i*8,-34+u*34,1.3,2.6,0,0,TAU);g.fill()}};
const arm=(x,y,tx,ty,c,hand=SKIN)=>{g.lineCap='round';g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();g.strokeStyle=c;g.lineWidth=6.2;g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();disc(tx,ty,3.4,hand,1.6)};
const cupA=(x,y)=>{S_('M-4 -4H4L3 3H-3Z',CREAM,1.4);};
/* one person, sitting; origin where they sit, about 60 high. o: act 0..1, mood, look, blink, cup, wet, stand */
const LOOKS={
 mother:{c:'waves',a:'#2c5f88',hair:()=>{S_('M-12 -46C-14 -62 14 -62 12 -46C9 -54 2 -55 -3 -54C-8 -53 -11 -50 -12 -46Z',INK,1.5);disc(0,-63,5.6,INK,1);line('M-7 -65L8 -61',2,RED)}},
 dad:{c:'grid',a:'#8c938f',hair:()=>{S_('M-12 -48C-12 -58 -6 -61 0 -61C6 -61 12 -58 12 -48C9 -52 6 -55 0 -55C-6 -55 -9 -52 -12 -48Z','#5b3a26',1.5)},over:()=>{S_('M-6.4 -40.4Q-3 -43 0 -41.4Q3 -43 6.4 -40.4Q3 -38.4 0 -39.8Q-3 -38.4 -6.4 -40.4Z','#5b3a26',1)}},
 poppy:{c:'dots',a:RED,s:.84,hair:()=>{S_('M-12 -46C-14 -61 14 -61 12 -46C8 -53 4 -53 0 -53C-4 -53 -9 -52 -12 -46Z',OCHRE,1.5);S_('M-12 -50C-22 -56 -23 -44 -17 -38C-17 -44 -15 -46 -12 -47ZM12 -50C22 -56 23 -44 17 -38C17 -44 15 -46 12 -47Z',OCHRE,1.5);disc(-13,-49,2.4,RED,1.2);disc(13,-49,2.4,RED,1.2)}},
 gran:{c:'stars',a:'#5a4a78',hair:()=>{S_('M-12 -45C-15 -61 15 -61 12 -45C10 -52 5 -56 0 -55C-5 -56 -10 -52 -12 -45Z','#e9e6dc',1.6);disc(1,-62,6.4,'#e9e6dc',1.6);line('M-2 -64Q1 -60 5 -63',1.1)},over:()=>{disc(-3.8,-46,3.5,null,1.2);disc(3.8,-46,3.5,null,1.2);line('M-.4 -46H.4',1.2)}},
 uncle:{c:'bars',a:OCHRE,w:1.14,hair:()=>{S_('M-12 -47C-14 -51 -13 -56 -10 -57C-9 -52 -11 -50 -12 -47ZM12 -47C14 -51 13 -56 10 -57C9 -52 11 -50 12 -47Z','#a8482c',1.4);S_('M-9 -55H9L7 -65H-7Z',INK,1.5);S_('M-13 -55H13L12 -52.4H-12Z',INK,1.4);line('M-7.6 -58H7.6',2,RED)},over:()=>{S_('M-9 -41Q-4 -44 0 -41.6Q4 -44 9 -41Q6 -36 0 -39Q-6 -36 -9 -41Z','#a8482c',1.2)}},
 aunt:{c:'leaf',a:MOSS,hair:()=>{S_('M-13 -40C-18 -60 -4 -62 0 -60C4 -62 18 -60 13 -40C11 -46 10 -52 0 -53C-10 -52 -11 -46 -13 -40Z','#8a3420',1.5);S_('M-16 -55Q0 -62 16 -55Q8 -53 0 -54Q-8 -53 -16 -55ZM-8 -57Q0 -70 8 -57Q0 -60 -8 -57Z',OCHRE,1.5);disc(7,-58,2.6,RED,1.2)}},
 baby:{c:'petal',a:PINK,s:.72,hair:()=>{S_('M-13 -46C-15 -62 15 -62 13 -46C10 -52 6 -54 0 -54C-6 -54 -10 -52 -13 -46Z',CREAM,1.6);line('M-1 -54Q3 -58 1 -52',1.6)}},
 pell:{c:'zig',a:'#3f7d74',hair:()=>{line('M-9 -56Q-3 -60 1 -56M-6 -58Q2 -62 8 -56',1.5);S_('M-12.4 -45C-14 -49 -13 -52 -11 -53L-10.6 -46ZM12.4 -45C14 -49 13 -52 11 -53L10.6 -46Z','#6b6f6a',1.3)},over:()=>{line('M-5 -41Q0 -43 5 -41',2.4,'#6b6f6a');disc(4,-46,3.4,null,1.2);line('M7 -45Q9 -40 8 -36',.9)}}};
const person=(k,o={})=>{const L=LOOKS[k],s=L.s||1,w=L.w||1,br=Math.sin(now*2.1+(o.i||0)*1.7)*.8,act=o.act||0,lean=(o.lean||0);g.save();g.scale(s,s);if(lean)g.transform(1,0,-lean*.35,1,0,0);
 if(o.stand){S_('M-8 0L-7 -14H-1L-2 0ZM8 0L7 -14H1L2 0Z',INK,1);g.translate(0,-10)}
 g.save();g.scale(w,1);S_(o.stand?'M-14 0C-15 -14 -10 -32 -7 -36H7C10 -32 15 -14 14 0Q0 3 -14 0Z':'M-19 0C-21 -8 -13 -14 -11 -22C-10 -30 -8 -34 -6 -36H6C8 -34 10 -30 11 -22C13 -14 21 -8 19 0Q0 4 -19 0Z',CLOTH[L.c],2.4);S_('M-5 -36L0 -27L5 -36L2.4 -37H-2.4Z',CREAM,1.6);S_('M-11.4 -20Q0 -16 11.4 -20L11.8 -14Q0 -10 -12.6 -14Z',k==='mother'||k==='pell'?RED:DEEPB,1.8);g.restore();
 const ac=L.a,hx=0,up=act>0?Math.min(1,act*3):0;g.save();g.translate(0,br*.5+(o.gasp?-1.5:0));
 disc(0,-45.5,11.6,SKIN,2.2,INK,12);L.hair();face(o,0,-46);if(L.over)L.over();g.restore();
 if(k==='dad'&&(o.umb||act>.3)){arm(9,-29,10,-42,ac)}
 else if(k==='poppy'&&act>.2){arm(9,-29,19,-50+act*8,ac);arm(-9,-29,-17,-22,ac)}
 else if(k==='uncle'&&act>.1){arm(9,-28,15,-26,ac);arm(-9,-28,-2,-24,ac);S_('M-4 -20C-8 -10 14 -8 16 -20L17 -44C22 -46 28 -54 30 -60H4C6 -54 9 -48 12 -45L10 -24C8 -18 2 -18 2 -24Z',OCHRE,2.2);disc(17,-60,13,'#a8741f',2,INK,4)}
 else if(k==='aunt'&&act>.1){const q=Math.abs(Math.sin(now*16));arm(-9,-29,-15,-14,ac);arm(9,-29,20,-40+q*22,ac);at(20,-40+q*22,1,()=>S_('M-3 -13H9V-5H-3ZM1 -5H5V3H1Z','#8c5a34',1.6),0,.4)}
 else if(k==='pell'&&act>.1){arm(9,-29,21,-48+Math.sin(now*20)*4,ac);arm(-9,-29,-12,-18,ac);S_('M-21 -26H-7V-8H-21Z',CREAM,1.6);line('M-18 -21H-10M-18 -17H-11M-18 -13H-12',1.2)}
 else if(k==='baby'){const q=act>.1||o.joy?Math.sin(now*14)*7:0;arm(9,-28,19,-36+q,ac);arm(-9,-28,-19,-36-q,ac)}
 else if(o.mood==='alarm'){arm(9,-29,17,-44+Math.sin(now*17+1)*2,ac);arm(-9,-29,-17,-44+Math.sin(now*17)*2,ac)}
 else if(o.mood==='cross'){arm(9,-28,-3,-23,ac);arm(-9,-28,4,-20,ac)}
 else if(k==='mother'){arm(-8,-28,-14,-22,ac);arm(8,-28,17,-27+(o.pour?-3:0),ac);if(!o.nopot)at(22,-31+(o.pour?-4:0),1,()=>{S_('M-6 0C-9 -9 9 -9 6 0Q0 3 -6 0Z',CREAM,1.8);S_('M6 -5L13 -9L12 -6L7 -1Z',CREAM,1.5);line('M-6 -5C-12 -6 -11 1 -6 0',1.8);disc(0,-8.4,1.6,BLUE,1.2);line('M-3.5 -3Q0 -1 3.5 -3',1.4,BLUE)},0,o.pour?.5:0)}
 else{arm(9,-28,12,-15,ac);if(o.cup){arm(-9,-28,-11,-25,ac);at(-12,-29,1,()=>{cupA();if((o.i+now*.3)%2<1.4){g.globalAlpha=.6;line(`M0 -7Q${3*Math.sin(now*2+o.i)} -11 0 -15`,1.3,GREY);g.globalAlpha=1}})}else arm(-9,-28,-12,-15,ac)}
 if(o.wet)drip();g.restore()};
const dog=(o={})=>{const d=(o.dir||1),w=Math.sin(now*(o.happy?16:7));g.save();if(d<0)g.scale(-1,1);if(o.act>0){g.translate(6,-4);g.rotate(.35)}
 S_(`M-15 -4Q-26 -10 ${-25+w*3} ${-22-Math.abs(w)*2}`,null,6.4);S_(`M-15 -4Q-26 -10 ${-25+w*3} ${-22-Math.abs(w)*2}`,null,3,'#c98a4a');
 S_('M-16 0C-20 -12 -12 -26 0 -30C8 -32 13 -24 12 -12L14 0Z','#d8a066',2.4);S_('M4 0C4 -10 8 -18 11 -20L14 0Z',CREAM,1.6);line('M-9 -2Q-8 -10 -2 -11',1.6);
 S_('M-6 -33C-7 -46 8 -52 15 -44C22 -43 28 -39 28 -35C27 -30 20 -28 13 -28C4 -27 -4 -26 -6 -33Z','#d8a066',2.4);S_('M18 -43C23 -42 28 -39 28 -35C27 -31 21 -30 16 -31C16 -35 15 -40 18 -43Z',CREAM,1.4);disc(27,-38,2.6,INK,0);
 if(o.alert)S_('M-4 -42C-9 -52 -8 -58 -3 -60C1 -56 4 -50 3 -46Z','#8c4f2a',1.8);else S_('M0 -46C-10 -48 -13 -38 -11 -30C-5 -29 -1 -36 2 -42Z','#8c4f2a',1.8);
 if(o.blink)line('M10 -39H15',1.8);else disc(12,-39,1.7,INK,0);S_('M-6 -31Q4 -24 13 -28L13 -23Q3 -20 -7 -26Z',RED,1.8);if(o.happy)S_('M19 -31Q20 -25 23 -26Q25 -27 23 -31Z',PINK,1.2);g.restore()};
/* the trifle: what is left of it, 0..1 */
const trifle=(f,wob=0,dome=0)=>{g.save();g.transform(1,0,wob,1,0,0);const h=26*clamp(f,0,1.3),c=new Path2D('M-15 -31L-12 -5Q0 -2 12 -5L15 -31Z');g.fillStyle='rgba(222,234,228,.75)';g.fill(c);g.save();g.clip(c);const L=[[.26,'#a94a3a'],[.2,'#e8c878'],[.2,'#c23b27'],[.18,OCHRE],[.16,'#fbf3e4']];let y=-4;for(const[q,k]of L){const d=h*q;g.fillStyle=k;g.fillRect(-17,y-d-.4,34,d+.8);y-=d;g.fillStyle=INK;g.fillRect(-17,y-.5,34,1)}g.restore();
 if(f>.12){const ty=-4-h,r=11+h*.1;g.fillStyle='#fbf3e4';g.beginPath();g.moveTo(-r,ty+1);for(let i=0;i<4;i++)g.quadraticCurveTo(-r+(i+.5)*r/2,ty-8-(i%2)*3,-r+(i+1)*r/2,ty+1);g.closePath();ink(new Path2D(),0,0);g.fill();g.strokeStyle=INK;g.lineWidth=1.6;g.stroke();disc(0,ty-9,3.4,RED,1.5);line(`M1 ${ty-12}Q3 ${ty-17} 6 ${ty-17}`,1.3)}
 ink(c,null,2.2);S_('M-2 -4L-3 -1H-8Q0 2 8 -1H3L2 -4Z',PALE,1.6);line('M-11 -26L-9.4 -12',1.6,CREAM);if(dome){g.globalAlpha=.35;S_('M-19 0V-30C-19 -56 19 -56 19 -30V0Z',CREAM,0);g.globalAlpha=1;S_('M-19 0V-30C-19 -56 19 -56 19 -30V0Z',null,1.8);disc(0,-52,3,CREAM,1.6)}g.restore()};
/* ---------- the weather's own creatures and things */
const ART={
 frog(o){const j=o.air?1:0;S_(j?'M-10 -4L-19 6M10 -4L19 6':'M-9 -3Q-18 -10 -15 0M9 -3Q18 -10 15 0',null,5);S_(j?'M-10 -4L-19 6M10 -4L19 6':'M-9 -3Q-18 -10 -15 0M9 -3Q18 -10 15 0',null,2.2,o.ice?PALE:MOSS);S_('M-12 -2C-13 -12 -7 -16 0 -16C7 -16 13 -12 12 -2Q0 3 -12 -2Z',o.ice?PALE:MOSS,2);disc(-6,-16,4,CREAM,1.8);disc(6,-16,4,CREAM,1.8);disc(-5.4,-16,1.5,INK,0);disc(6.6,-16,1.5,INK,0);line('M-7 -7Q0 -3 7 -7',1.6);if(o.eat)disc(0,-5,2.4+Math.sin(now*20),'#fbf3e4',1.2)},
 goose(o){const w=Math.sin(now*12+(o.p||0))*3;line(`M-3 -10L${-4+w} 0M3 -10L${4-w} 0`,2.6,'#c8702c');S_('M-20 -20C-14 -6 10 -6 14 -18C14 -28 6 -32 -4 -30Q-14 -30 -20 -20Z',CREAM,2.2);line('M-10 -20Q-2 -14 6 -22',1.6);const d=o.eat?Math.abs(Math.sin(now*9))*16:0;S_(`M6 -24C12 -30 8 -40 ${12+d*.3} ${-48+d}C${14+d*.3} ${-55+d} ${24+d*.2} ${-54+d} ${23+d*.2} ${-47+d}C22 ${-42+d} 17 ${-43+d} 17 -34C17 -26 14 -20 10 -18Z`,CREAM,2.2);S_(`M23 ${-49+d}L33 ${-46+d}L22 ${-44+d}Z`,OCHRE,1.6);disc(18+d*.2,-49+d,1.4,INK,0);line(`M14 ${-52+d}L20 ${-51+d}`,1.8)},
 ant(o){for(let i=0;i<7;i++){const x=-i*8.6,y=-3-Math.abs(Math.sin(now*11+i))*1.5;line(`M${x-2} ${y}L${x-4} 0M${x} ${y}V0M${x+2} ${y}L${x+4} 0`,1.2);disc(x-3,y,2.7,INK,0);disc(x,y,1.8,INK,0);disc(x+3,y-1,2.2,INK,0);if(i===0){line(`M${x} ${y}V-23`,1.6);S_(`M${x} -23L${x+12} -20L${x} -15Z`,RED,1.3)}}},
 bee(o){for(let i=0;i<13;i++){const a=now*3.1+i*2.4,x=Math.sin(a+i)*15+Math.cos(i*7)*8,y=-6+Math.cos(a*1.3+i*2)*13;at(x,y,.8,()=>{g.globalAlpha=.8;disc(-1,-4,3,CREAM,1,INK,2);disc(2,-4,3,CREAM,1,INK,2);g.globalAlpha=1;disc(0,0,4.6,OCHRE,1.5,INK,3.2);line('M-1 -3V3M2 -2.6V2.6',1.6)},Math.cos(a+i)<0)}},
 sheep(o){const u=now*13+(o.p||0),a=o.air?9:Math.sin(u)*6;line(`M-9 -8L${-11-a} 0M-5 -8L${-4+a} 0M6 -8L${5-a} 0M10 -8L${11+a} 0`,2.8);const z=o.puff?1.3:1;g.save();g.translate(0,-9);g.scale(z,z);S_('M-16 -2C-23 -6 -20 -15 -14 -15C-13 -22 -3 -24 1 -19C7 -24 16 -20 15 -13C21 -10 18 -1 12 -1C8 4 1 3 -2 0C-6 4 -13 3 -16 -2Z',CREAM,2.2);line('M-9 -9A4 4 0 1 1 -5 -6M3 -10A4 4 0 1 1 7 -7',1.4);g.restore();S_('M12 -27C15 -31 25 -30 26 -22C26 -17 21 -14 17 -16C13 -17 11 -22 12 -27Z',INK,1.4);disc(20,-24,2.1,CREAM,0);disc(20.6,-24,1,INK,0);S_('M12 -26L5 -26L10 -22Z',INK,1)},
 boulder(o){S_('M-20 6L-22 -8L-12 -20L4 -22L18 -14L22 2L13 17L-6 21Z','#9a9a8c',2.6);S_('M-12 -20L4 -22L18 -14L6 -9L-7 -10Z','#bdbba8',1.6);line('M-7 -10L-12 4L-6 21M6 -9L10 5L13 17M-12 4L10 5',1.5)},
 rock(o){for(let i=0;i<3;i++){const w=16-i*4,h=84-i*20+Math.sin(now*30+i)*5;S_(`M${-w} 0`,0,0);const p=new Path2D();p.moveTo(-w,0);p.quadraticCurveTo(-w*.9,-h*.5,Math.sin(now*22+i)*5,-h);p.quadraticCurveTo(w*.9,-h*.5,w,0);p.closePath();ink(p,[RED,'#e07b39','#f3cf74'][i],i?0:2.2)}S_('M-14 0C-16 -11 -5 -16 4 -14C14 -12 17 -2 12 8C7 15 -7 16 -12 9Z','#4a4038',2.4);disc(-4,-3,3,'#6b5d50',1.2);disc(5,4,2.2,'#6b5d50',1.2)},
 hail(o){disc(0,0,4.6,CREAM,1.6)},
 bun(){S_('M-8 3C-9 -7 9 -7 8 3Q0 6 -8 3Z',OCHRE,1.8);line('M-3 -2L-1 1M2 -3L4 0',1.2)},
 tent(o){const w=o.sway||0;S_(`M-34 0L-30 -26L30 -26L34 0Z`,CREAM,2.2);for(let i=0;i<4;i++)S_(`M${-32+i*17} 0L${-28+i*15.4} -26H${-20.6+i*15.4}L${-24+i*17} 0Z`,RED,0);S_('M-30 -26L34 -26L34 0M-34 0L-30 -26',null,2.2);S_(`M-37 -25Q-10 -36 ${w*8} -60Q10 -36 37 -25Q31 -20 24.6 -25Q18 -20 12 -25Q6 -20 0 -25Q-6 -20 -12 -25Q-18 -20 -24.6 -25Q-31 -20 -37 -25Z`,CREAM,2.2);S_(`M-12 -25Q-4 -40 ${w*8} -60Q4 -40 12 -25Q6 -20 0 -25Q-6 -20 -12 -25Z`,RED,1.6);line(`M${w*8} -60V-72`,2);S_(`M${w*8} -72L${w*8+13} -68L${w*8} -63Z`,DEEPB,1.4);S_('M-7 0V-18Q0 -23 7 -18V0Z',INK,1.2)},
 car(o){const c=[RED,OCHRE,BLUE][o.c||0];S_('M-27 -6V-15L-17 -18L-11 -28H10L17 -17L27 -14V-6Z',c,2.4);S_('M-13 -18L-8 -25H-1V-18ZM3 -18V-25H8L12 -18Z',PALE,1.6);for(const x of[-15,15]){disc(x,-5,6.4,INK,0);disc(x,-5,2.6,CREAM,0)}disc(25,-12,2,CREAM,1.2)},
 ship(o){S_('M-88 -14H76L104 -36L92 -14Q88 0 70 6H-70Q-84 2 -88 -14Z',DEEPB,2.8);S_('M-86 -6H90L88 -1H-84Z',RED,1.4);S_('M-88 -14L-92 -26H-60L-58 -20H70L104 -36L78 -14Z',CREAM,2.2);S_('M-52 -20V-40H42V-20Z',CREAM,2.2);for(let i=0;i<6;i++)disc(-43+i*15,-30,3.6,OCHRE,1.6);S_('M-34 -40V-52H24V-40Z',PAPER,2);for(const x of[-22,4]){S_(`M${x} -52L${x+3} -84H${x+17}L${x+18} -52Z`,RED,2.2);S_(`M${x+2.6} -78L${x+3} -84H${x+17}V-78Z`,INK,1)}line('M72 -26V-66',3);disc(72,-68,7,'#f7dc8a',2.2)},
 spring(h){const p=new Path2D();const s=Math.sin(now*18)*2;p.moveTo(-9,0);p.quadraticCurveTo(-7,-h*.6,-15+s,-h);p.quadraticCurveTo(0,-h-20,15+s,-h);p.quadraticCurveTo(7,-h*.6,9,0);p.closePath();ink(p,PALE,2.4);g.save();g.clip(p);for(let i=0;i<6;i++){const y=-((now*260+i*h/6)%h);line(`M${-4+(i%3)*4} ${Math.round(y)}V${Math.round(y)-16}`,2,CREAM)}g.restore();for(let i=0;i<5;i++){const a=-2.7+i*.56;const x=Math.cos(a)*19+s,y=-h+Math.sin(a)*13-4;disc(x,y,7,CREAM,2);line(`M${(x-2)|0} ${y|0}a3 3 0 1 1 4 2`,1.3,BLUE)}},
 icespring(){S_('M-10 0L-8 -40L-15 -62L-5 -58L0 -76L6 -57L15 -64L8 -38L10 0Z',PALE,2.4);line('M-3 -6L-2 -44M4 -10L3 -40',1.6,CREAM)},
 moon(){disc(0,0,50,'#f3e3ac',2.6);for(const[x,y,r]of[[-18,-12,9],[16,14,12],[14,-22,6],[-14,20,7]])disc(x,y,r,'#e2cb86',1.4);line('M-9 -2Q-6 -5 -3 -2M7 -4Q10 -7 13 -4M-2 8Q3 12 9 7',2)},
 pine(o){const c=o.burn?'#8a4a24':o.gone?null:'#4f6b45';S_('M-5 0C-3 -30 -14 -44 -4 -70L3 -92L6 -70C0 -48 8 -26 7 0Z',o.gone?INK:'#7a4b30',2.4);line('M-3 -40L-22 -56M2 -54L20 -66',4);if(c){for(const[x,y,w]of[[-24,-60,24],[20,-72,25],[-6,-96,28],[8,-118,17]]){const s=(o.sway||0)*(-y/70);S_(`M0 0`,0,0);const p=new Path2D();p.moveTo(x-w+s,y+5);for(let i=0;i<4;i++)p.quadraticCurveTo(x-w+(i+.5)*w/2+s,y-13-(i%2)*4,x-w+(i+1)*w/2+s,y+(i===3?5:-3));p.quadraticCurveTo(x+s,y+10,x-w+s,y+5);ink(p,c,2.2);line(`M${(x-w*.5+s)|0} ${y}l4 -6M${(x+s)|0} ${y}l4 -7M${(x+w*.4+s)|0} ${y}l3 -6`,1.2,'#2e4430')}}},
 blossom(o){S_('M-6 0C-3 -26 -16 -40 -6 -64L0 -84L5 -64C-1 -44 9 -24 8 0Z','#5b3a30',2.4);line('M-6 -44L-28 -62M2 -56L26 -74',4.4);if(!o.gone)for(const[x,y,r]of[[-30,-66,17],[-14,-86,20],[10,-98,21],[30,-78,18],[4,-76,17]]){const p=new Path2D();const s=(o.sway||0)*(-y/70);for(let i=0;i<7;i++){const a=i*TAU/7;p.moveTo(x+s+Math.cos(a)*r*.62+r*.45,y+Math.sin(a)*r*.62);p.arc(x+s+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.45,0,TAU)}g.strokeStyle=INK;g.lineWidth=4;g.stroke(p);g.fillStyle=o.burn?'#c8702c':'#efb7a8';g.fill(p);disc(x+s,y,r*.7,o.burn?'#c8702c':'#efb7a8',0);for(let i=0;i<4;i++)disc(x+s+Math.cos(i*1.7)*r*.6,y+Math.sin(i*1.7)*r*.6,2,CREAM,0)}},
 statue(){S_('M-20 0V-14H20V0ZM-14 -14V-34H14V-14Z','#a9aa9a',2.4);S_('M-9 -34L-7 -58C-12 -66 -6 -76 0 -76C6 -76 12 -66 7 -58L9 -34Z','#8fa79a',2.2);line('M6 -56L22 -72',5);line('M6 -56L22 -72',2.2,'#8fa79a');S_('M-7 -74H7L5 -84H-5Z','#8fa79a',1.8);line('M-9 -24H9',1.4)},
 umbrella(o){const u=o.u||1;g.scale(1,u);S_('M-78 -80C-70 -122 70 -122 78 -80Q66 -88 52 -80Q38 -88 26 -80Q13 -88 0 -80Q-13 -88 -26 -80Q-38 -88 -52 -80Q-66 -88 -78 -80Z',RED,2.8);S_('M-26 -80C-20 -100 -8 -110 0 -111C8 -110 20 -100 26 -80Q13 -88 0 -80Q-13 -88 -26 -80Z',CREAM,1.8);S_('M-78 -80C-72 -98 -56 -107 -40 -110C-50 -100 -53 -90 -52 -80Q-66 -88 -78 -80ZM78 -80C72 -98 56 -107 40 -110C50 -100 53 -90 52 -80Q66 -88 78 -80Z',CREAM,1.8);line('M0 -111V-119',3.4)},
 leafy(){S_('M-6 0Q0 -7 7 0Q0 6 -6 0Z',MOSS,1.4)},napkin(o){const a=Math.sin(now*9+(o.p||0));S_(`M-9 ${-6+a*2}Q0 ${-9-a*3} 9 ${-6-a*2}L8 ${7-a*2}Q0 ${4+a*3} -9 ${7+a*2}Z`,CREAM,1.6);line(`M-5 ${(a*2)|0}H4`,1.2,RED)},feather(){S_('M-10 6Q-6 -8 10 -8Q6 6 -10 6Z',CREAM,1.4);line('M-13 9L5 -4',1.2)},petal(){g.fillStyle='#efb7a8';g.beginPath();g.ellipse(0,0,4.4,2.5,0,0,TAU);g.fill()}};
/* the big wave with its claws. Height h in points, looking right */
const claw=h=>{const z=h/100;g.save();g.scale(z,z);const lw=2.6/z;S_('M-170 4C-110 -4 -84 -62 -44 -94C-14 -114 34 -104 44 -66C48 -52 42 -44 36 -40C36 -58 20 -70 4 -62C-18 -50 -8 -12 34 4Z',BLUE,lw);S_('M-132 4C-92 -8 -70 -54 -36 -80C-20 -92 -4 -92 6 -84C-34 -72 -42 -20 -4 4Z',DEEPB,0);S_('M-96 4C-72 -10 -54 -44 -30 -62C-42 -34 -36 -10 -18 4Z',PALE,0);
 for(const[x,y,r]of[[-46,-95,9],[-30,-104,11],[-12,-108,12],[8,-105,12],[26,-95,12],[39,-79,11],[43,-62,9]])disc(x,y,r,CREAM,lw*.8);for(const[x,y,a]of[[42,-56,1.7],[34,-52,2],[28,-62,2.2],[18,-68,2.3],[44,-70,1.2],[6,-66,2.6]])at(x,y,1,()=>S_('M-4 -4C6 -6 14 0 13 9C11 4 5 2 -3 4Z',CREAM,lw*.7),0,a-1.2);for(let i=0;i<9;i++)disc(52+i*7+Math.sin(now*7+i)*3,-70+i*5+Math.cos(now*6+i*2)*6,2.6,CREAM,1.1/z);g.restore()};
/* ---------- seals: one small picture for every weather, white on red */
const GLYPH={gust:'M-13 -5H4A5 5 0 1 0 -1 -10M-13 2H10A5 5 0 1 1 5 7M-13 9H-2',flood:'M-14 -2Q-9 -8 -4 -2T6 -2T15 -2M-14 6Q-9 0 -4 6T6 6T15 6M-5 -14L-7 -9M3 -14L1 -9',frogs:'M-11 7C-13 -5 -7 -8 0 -8C7 -8 13 -5 11 7ZM-7 -9A3 3 0 1 1 -6 -9M6 -9A3 3 0 1 1 7 -9M-5 2Q0 5 5 2',fire:'M0 13C-12 11 -11 0 -4 -5C-4 -1 -1 0 0 -3C1 -8 -1 -11 -2 -14C8 -9 14 3 8 10Q5 13 0 13Z',
 meteors:'M-12 -12L-1 -1M-5 -13L3 -5M-13 -5L-5 3M9 5A6 6 0 1 1 8.9 4.6',wave:'M-14 11C-8 9 -9 -10 4 -10C11 -10 13 -4 9 -1C8 -5 3 -5 2 -1C1 5 7 10 14 11Z',geese:'M-12 5C-8 12 6 12 8 4L8 -8A4 4 0 1 1 13 -5L8 -5M-12 5Q-4 0 4 3',hail:'M-10 -8A3 3 0 1 1 -10 -7.9M1 -5A3 3 0 1 1 1 -4.9M11 -9A3 3 0 1 1 11 -8.9M-7 6A3 3 0 1 1 -7 6.1M6 8A3 3 0 1 1 6 8.1',
 bolts:'M3 -14L-8 2H0L-4 14L9 -3H1L5 -14Z',quake:'M-14 4H-7L-3 -8L1 11L5 -4L8 4H14',boulders:'M-8 9L-11 0L-4 -9L6 -8L11 0L7 9Z M-4 -9L-1 0L7 9M-1 0L-11 0',snow:'M0 -13V13M-11 -6.5L11 6.5M-11 6.5L11 -6.5M-4 -11L0 -7L4 -11M-4 11L0 7L4 11',tornado:'M-13 -11H13M-10 -5H9M-6 1H7M-3 7H3M-1 13H1',sheep:'M-9 4C-15 0 -11 -8 -6 -7C-4 -13 4 -12 5 -7C11 -8 13 1 8 4ZM-5 4V11M4 4V11',
 ants:'M-9 2A3 3 0 1 1 -9 2.1M1 1A3.4 3.4 0 1 1 1 1.1M11 0A3.4 3.4 0 1 1 11 .1M-2 5L-5 11M0 5V11M2 5L5 11M9 -4L12 -9',sink:'M-14 -5H-9Q-7 9 0 9Q7 9 9 -5H14M0 -13V1M-4 -3L0 1L4 -3',volcano:'M-14 11L-5 -4H5L14 11ZM-3 -4Q0 2 3 -4M0 -8V-14M-5 -8L-8 -12M5 -8L8 -12',bees:'M-9 2C-9 -5 9 -5 9 2C9 9 -9 9 -9 2ZM-3 -3V7M3 -3V7M-2 -5C-8 -14 -1 -14 0 -6C1 -14 8 -14 3 -5',geysers:'M0 12V-3M-5 12Q-4 0 -11 -7M5 12Q4 0 11 -7M-4 -10Q0 -14 4 -10',ship:'M-13 3H13L8 11H-9ZM-5 3V-5H6V3M0 -5V-12',moon:'M5 -12A12 12 0 1 0 5 12A9.6 9.6 0 0 1 5 -12Z',quiet:'M-9 0H9M-4 -6H4M-4 6H4'};
const seal=(x,y,z,id,o={})=>{g.save();g.translate(x,y);g.scale(z,z);if(o.rot)g.rotate(o.rot);if(o.empty){g.globalAlpha=o.a||.5;ink(box(-17,-17,34,34,5),null,2);if(id)line(GLYPH[id],2);else txt('?',0,1,22);g.globalAlpha=1}else{ink(P('M-17 -15Q-17 -18 -13 -17.4L14 -18Q18 -17 17.4 -13L18 14Q17 18 13 17.4L-14 18Q-18 17 -17.4 13Z'),o.c||RED,0);line(GLYPH[id]||'M-7 0L-2 6L8 -7',2.5,CREAM);g.fillStyle=CREAM;for(const[a,b]of[[-15,-9],[13,15],[-4,16.6],[16,-3]]){g.beginPath();g.arc(a,b,.9,0,TAU);g.fill()}}g.restore()};
/* things for the basket */
const THING={cosy:()=>{S_('M-14 9C-16 -14 16 -14 14 9Z',CLOTH.bars,2.2);disc(0,-11,3.4,RED,1.8);line('M14 -1L21 -6M-14 -2C-22 -4 -21 7 -14 5',3)},flask:()=>{S_('M-8 14V-8H8V14Z',RED,2.2);S_('M-6 -8V-15H6V-8Z',PALE,2);line('M-8 -2H8M-8 8H8',2)},pegs:()=>{for(const x of[-9,2])S_(`M${x} -14V13H${x+3}V-2H${x+5}V13H${x+8}V-14Z`,OCHRE,2)},wellies:()=>S_('M-13 -14V11H3V5L-4 3V-14ZM1 -12V-1L5 1V10H16V5L10 3V-12Z',MOSS,2.2),dome:()=>{S_('M-14 10V-2C-14 -20 14 -20 14 -2V10Z',PALE,2.2);disc(0,-17,2.6,CREAM,1.8);line('M-17 11H17',3)},ring:()=>{disc(0,0,15,RED,2.2);disc(0,0,6.5,PAPER,2.2);line('M-15 0H-7M15 0H7M0 -15V-7M0 15V7',5,CREAM)},custard:()=>{S_('M-11 12L-8 -6H8L11 12Z',CREAM,2.2);S_('M-8 -6Q-4 -13 0 -9Q5 -15 8 -6V0Q4 5 1 0Q-4 6 -8 -1Z',OCHRE,2)},mustard:()=>{S_('M-9 13V-5H9V13Z',OCHRE,2.2);S_('M-7 -5V-11H7V-5Z',INK,1);line('M-5 4H5',2,RED)},sausages:()=>{S_('M-16 -4C-14 6 -2 8 3 3C6 0 2 -5 -1 -3C-5 0 -8 -2 -9 -7C-11 -11 -17 -9 -16 -4ZM2 6C6 14 17 11 17 2C17 -3 11 -4 10 1C9 4 7 3 5 2Z','#b5573a',2.2)},bread:()=>{S_('M-15 10V-4C-19 -11 -9 -14 -3 -11H8C18 -12 18 -5 14 -2V10Z','#c98a4a',2.2);line('M-5 -6L-7 1M2 -6L0 1M9 -6L7 1',1.8)},shade:()=>{S_('M-16 0C-14 -20 14 -20 16 0Q8 -5 0 0Q-8 -5 -16 0Z',BLUE,2.2);line('M0 0V15',3)},spade:()=>{line('M0 -15V2',4);S_('M-8 0H8V8Q0 18 -8 8Z',GREY,2.2);line('M-5 -15H5',4)},specs:()=>{disc(-8,1,6.5,PALE,2.4);disc(8,1,6.5,PALE,2.4);line('M-2 0H2M-14 -2L-17 -8M14 -2L17 -8',2.4)},soap:()=>{ink(box(-14,-4,28,15,5),PINK,2.2);disc(-6,-10,3.4,CREAM,1.5);disc(3,-12,5,CREAM,1.5);disc(11,-8,2.6,CREAM,1.5)},stones:()=>{disc(0,8,15,GREY,2.2,INK,5.5);disc(-1,-1,11,'#bdbba8',2.2,INK,5);disc(1,-9,7,GREY,2.2,INK,4)},wool:()=>{S_('M-15 9V-9Q0 -14 15 -9V9Q0 14 -15 9Z',CLOTH.waves,2.2)},ice:()=>{S_('M-12 -5L-2 -13L13 -8V8L2 14L-12 9Z',PALE,2.2);line('M-12 -5L2 -1L13 -8M2 -1V14',1.7)},bell:()=>{S_('M-13 8C-8 4 -10 -12 0 -12C10 -12 8 4 13 8Z',OCHRE,2.2);disc(0,11,3,INK,0);line('M0 -12V-16',3)},honey:()=>{S_('M-11 13C-15 4 -13 -6 -9 -7H9C13 -6 15 4 11 13Z',OCHRE,2.2);S_('M-10 -7V-13H10V-7Z',CREAM,2);line('M-5 3Q0 0 5 3',2)},glass:()=>{disc(0,0,14,CREAM,2.6);line('M0 0L7 -8M-9 0H-7M9 0H7M0 -9V-7',2.2);disc(0,0,2,RED,0)},fork:()=>{line('M0 16V-3M-6 -14V-6Q-6 -2 0 -2Q6 -2 6 -6V-14M0 -14V-4',2.8)},watch:()=>{disc(0,2,12,CREAM,2.6);line('M0 2V-5M0 2L5 5M0 -10V-15M-3 -15H3',2.4)},spoon:()=>{disc(-6,-6,8,GREY,2.2,INK,7);line('M0 0L14 13',4)},cards:()=>{at(-4,0,1,()=>ink(box(-8,-12,16,24,3),CREAM,2),0,-.25);at(5,1,1,()=>{ink(box(-8,-12,16,24,3),CREAM,2);S_('M0 5C-8 -1 -4 -7 0 -3C4 -7 8 -1 0 5Z',RED,0)},0,.2)}};

/* ---------- sound: plucked strings, wood and skin drums, wind and water, all made here */
let AC=null,out=null,noise=null,windN=null,rainN=null;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=.5;const c=AC.createDynamicsCompressor();out.connect(c);c.connect(AC.destination);noise=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const bed=(type,f,q)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),v=AC.createGain();s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.value=0;s.connect(b);b.connect(v);v.connect(out);s.start();return{b,v}};windN=bed('bandpass',420,1.1);rainN=bed('highpass',2600,.3)}if(AC.state==='suspended'&&alive)AC.resume()}catch(e){AC=null}};
const ok=()=>AC&&!B.mute&&AC.state==='running';
const tone=(f,t,d,v,type='triangle',f2,a=.004)=>{if(!ok())return;const o=AC.createOscillator(),q=AC.createGain(),T=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),T+d);q.gain.setValueAtTime(0,T);q.gain.linearRampToValueAtTime(v,T+a);q.gain.exponentialRampToValueAtTime(.0008,T+d);o.connect(q);q.connect(out);o.start(T);o.stop(T+d+.03)};
const hiss=(t,d,v,f,q=1,type='bandpass',f2)=>{if(!ok())return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),k=AC.createGain(),T=AC.currentTime+t;s.buffer=noise;b.type=type;b.frequency.setValueAtTime(f,T);if(f2)b.frequency.exponentialRampToValueAtTime(f2,T+d);b.Q.value=q;k.gain.setValueAtTime(v,T);k.gain.exponentialRampToValueAtTime(.0008,T+d);s.connect(b);b.connect(k);k.connect(out);s.start(T,Math.random());s.stop(T+d+.02)};
const pluck=(f,t=0,v=.2,d=.9)=>{tone(f,t,d,v,'triangle');tone(f*2.003,t,d*.45,v*.35,'sawtooth');hiss(t,.03,v*.6,2400,1)};
const drum=(t=0,v=.5,f=95)=>{tone(f,t,.42,v,'sine',f*.45);hiss(t,.05,v*.35,700,1)},wood=(t=0,v=.22,f=880)=>{tone(f,t,.07,v,'square',f*.7);hiss(t,.03,v,1900,3)};
const SC=[0,1,5,7,8,12,13,17,19,20,24],nt=i=>220*Math.pow(2,SC[Math.max(0,Math.min(10,i))]/12);
const lastS={},once=(k,ms,f)=>{const t=performance.now();if(t-(lastS[k]||-1e9)<ms)return;lastS[k]=t;f()};
const SND={grab(){hiss(0,.13,.1,900,.7,'bandpass',500)},tap(){wood(0,.16,980)},page(){hiss(0,.16,.12,2600,.8,'bandpass',900)},no(){wood(0,.13,330)},seal(){drum(0,.75,120);wood(.01,.3,560);pluck(nt(5),.12,.2);pluck(nt(7),.22,.2);pluck(nt(9),.32,.22,1.4)},met(){[2,4,6,8,10].forEach((n,i)=>pluck(nt(n),i*.075,.17,1.1));wood(.42,.2,1300)},cup(){tone(1250,0,.3,.12,'sine',1650);tone(1860,.07,.5,.1,'sine');hiss(0,.3,.05,1500,2,'bandpass',2600)},
 sign(){pluck(nt(0)*.5,0,.2,1.6);pluck(nt(1)*.5,.2,.17,1.8)},strike(){drum(0,.6,82);drum(.17,.45,92);drum(.29,.65,78)},hurt(n){drum(0,.35,150);hiss(0,.18,.2,500,1.4,'bandpass',180)},splat(){hiss(0,.26,.34,700,2,'bandpass',160);tone(260,0,.2,.16,'sine',80)},boom(r){drum(0,r>5?.9:.5,70);hiss(0,.7,r>5?.5:.25,420,.6,'lowpass',90)},bolt(){hiss(0,.09,.6,3800,.5,'highpass');hiss(.05,1.1,.42,320,.6,'lowpass',80);drum(.04,.6,60)},splash(b){hiss(0,b?.9:.45,b?.45:.25,1500,.6,'bandpass',380)},
 croak(){once('cr',90,()=>{const f=150+Math.random()*90;tone(f,0,.09,.16,'sawtooth',f*1.3);tone(f*1.1,.1,.13,.16,'sawtooth',f*.8)})},honk(){once('ho',120,()=>{tone(330,0,.17,.17,'sawtooth',260);tone(495,0,.15,.08,'square',400)})},baa(){once('ba',200,()=>{for(let i=0;i<5;i++)tone(400-i*9,i*.055,.06,.11,'sawtooth',370)})},tick(){once('ti',45,()=>wood(0,.07,1500+Math.random()*900))},clang(){tone(820,0,.4,.2,'square',780);tone(1240,0,.55,.12,'sine')},thud(){drum(0,.55,70)},
 dig(){for(let i=0;i<5;i++)hiss(i*.12,.09,.24,900-i*70,1.4)},umb(){hiss(0,.14,.3,1300,.8,'bandpass',420);wood(.12,.2,420)},glare(){tone(110,0,1.1,.2,'sawtooth',104,.2);tone(116,0,1.1,.16,'sawtooth',110,.2);wood(0,.3,1700)},throw(){hiss(0,.18,.16,700,1.4,'bandpass',2200)},tuba(){tone(87,0,1.1,.36,'sawtooth',82,.05);tone(174,0,1,.12,'square',165,.05)},peg(){[0,.2,.4].forEach(t=>{tone(1100,t,.16,.2,'square',1000);drum(t,.3,170)})},laugh(){[0,.12,.24,.4,.52].forEach((t,i)=>tone(620+(i%2)*180,t,.1,.13,'triangle',900))},grumble(){for(let i=0;i<9;i++)tone(150+Math.random()*80,i*.1,.09,.17,'sawtooth',130)},
 up(){tone(420,0,.16,.12,'triangle',620);tone(300,.13,.2,.1,'triangle',240)},sit(){wood(0,.12,620);pluck(nt(3),.05,.1,.5)},whee(){tone(330,0,.55,.17,'triangle',1050)},jet(){hiss(0,1.3,.35,900,.6,'bandpass',2400)},horn(){tone(98,0,1.7,.32,'sawtooth',96,.12);tone(147,0,1.7,.2,'sawtooth',145,.12)},steam(){once('st',160,()=>hiss(0,.4,.12,3600,.6,'highpass'))},beep(){tone(440,0,.12,.15,'square');tone(440,.17,.2,.15,'square')},burp(){tone(130,0,.5,.3,'sawtooth',62)},suck(){hiss(0,.3,.2,400,2,'bandpass',1900)},sizzle(){hiss(0,.7,.16,4200,.7,'highpass');pluck(nt(6),.1,.16)},
 win(){[0,2,4,5,7,9,10].forEach((n,i)=>pluck(nt(n),i*.11,.2,1.6));drum(.78,.6,90);drum(.95,.6,90)},lose(){[5,4,2,1,0].forEach((n,i)=>pluck(nt(n)*.5,i*.2,.2,1.5))}};
let beat=0,nextB=0,phrase=[0,3,2,4];
const music=()=>{if(!ok())return;const w=S&&!panel?Math.min(1,Math.abs(S.wind)/14):0,r=S&&!panel&&!still?S.rain*.1+(S.snowing||0)*.03:0;windN.v.gain.setTargetAtTime(w*.26*(still?0:1),AC.currentTime,.3);windN.b.frequency.setTargetAtTime(300+w*520,AC.currentTime,.4);rainN.v.gain.setTargetAtTime(r,AC.currentTime,.4);
 if(performance.now()<nextB)return;const hot=S&&!panel&&!waiting&&!still?S.dis.filter(d=>d.on).length:0,hush=S&&S.hush>.5&&!panel;const bp=hush?620:hot?265-hot*20:430;nextB=performance.now()+bp;if(still)return;beat++;if(beat%16===1)phrase=phrase.map(()=>Math.floor(Math.random()*5)+(hot?0:2));const n=phrase[(beat>>2)%4],k=beat%4;
 if(hush){if(k===0)pluck(nt(n)*.5,0,.13,2.6);if(beat%8===5)pluck(nt(n+3),0,.08,2.4);return}if(k===0){pluck(nt(n)*.5,0,.1,1.2);if(hot)drum(0,.16+hot*.05,84)}else if(k===2||Math.random()<.3)pluck(nt(n+[0,2,3,1][k]),0,.065,.9);if(hot>1&&k===2)wood(0,.06,700)};

/* ---------- where everything goes */
let W=0,H=0,DPR=1,TOP=0,BOT=0,sx=5,wW=500,ox=0,sy=14,Y0=600,z=1,cam=0,camy=0,ps=62,pY=700,hudX=0,hudW=0,shake=0,lowres=1,wide=false,grain=null,skyArt=null,hills=null,bakedFor='';
const probe=document.getElementById('probe');
const layout=()=>{W=Page.innerWidth;H=Page.innerHeight;const c=getComputedStyle(probe);TOP=Math.max(6,parseFloat(c.paddingTop)||0);BOT=parseFloat(c.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1)*lowres;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);g=cv.getContext('2d');
 wide=W/H>.95;wW=wide?Math.min(W,H*2.15):Math.max(W,Math.min(W*1.46,H*.95));sx=wW/N;ox=Math.max(0,(W-wW)/2);const low=H-Math.max(BOT+46,14);ps=clamp(Math.min(low*.105,W*.17),50,wide&&H>860?96:78);pY=low-ps/2-2;Y0=pY-ps/2-12;sy=clamp((Y0-TOP-50)/33,6.4,wide&&H>860?24:19);z=Math.min(sx*2*HW/140,(Y0-TOP)/300);z=clamp(z,.72,2.7);hudW=Math.min(W-20,520);hudX=(W-hudW)/2;bakedFor='';bake()};
const spare=()=>Math.max(0,wW-W)+36*z,camAt=x=>-18*z+spare()*(x-HW)/(N-2*HW);
const X=x=>ox+x*sx-cam,Y=y=>Y0-y*sy-camy,/* when a seat sinks low the view follows, so that nobody is behind the portraits */sunk=()=>{let y=9;for(const p of S.who)y=Math.min(y,p.up>0?level(S,S.b.x+(p.side||1)*(HW+5+(p.i%2)*3.4)):cloth(S,seatX(p.i)));return clamp(-y*sy,0,(Y0-TOP)*.34)},unX=px=>(px-ox+cam)/sx;
const col=x=>clamp(Math.round(x),0,N-1);
/* paper, wood grain, clouds and the far country, printed once for each place and size */
const TINTS={gust:['#7fa3ad','#e8dcb8'],flood:['#23405f','#8fa6a6'],frogs:['#3f6b55','#c9cf9f'],fire:['#8a4630','#edc27c'],meteors:['#2b2f55','#d98f6a'],wave:['#1d4468','#cfdcc8'],geese:['#6f97a5','#efe0ba'],hail:['#4a5d72','#c9d2cb'],bolts:['#232a45','#a59a94'],quake:['#7d6a58','#e6c79a'],boulders:['#8b8468','#ead9b0'],snow:['#5e7c93','#e8ecE4'],tornado:['#3a4d59','#b7b795'],sheep:['#6fa09a','#f1e2b4'],ants:['#a2844f','#f2deaa'],sink:['#6d5a4d','#dcc096'],volcano:['#4b2a35','#dd8452'],bees:['#b88a35','#f6e2a0'],geysers:['#3f7f86','#dfe2c8'],ship:['#8b9aa0','#d9dccf'],moon:['#1a2348','#7487a5'],quiet:['#c98a86','#f8e6c6']},DAY=['#3f7597','#f0e2bd'];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=a=>`rgb(${a.map(v=>Math.round(v)).join()})`;
let skyA=hex(DAY[0]),skyB=hex(DAY[1]);
const cloudBand=(x,y,w,c)=>{const p=new Path2D(),h=15;p.moveTo(x,y);p.arc(x,y+h/2,h/2,-Math.PI/2,Math.PI/2,true);p.lineTo(x+w*.7,y+h);p.arc(x+w*.7,y+h*1.5,h/2,-Math.PI/2,Math.PI/2);p.lineTo(x+w*.2,y+h*2);p.arc(x+w*.2,y+h*2.5,h/2,-Math.PI/2,Math.PI/2,true);p.lineTo(x+w*1.1,y+h*3);p.arc(x+w*1.1,y+h*2.5,h/2,Math.PI/2,-Math.PI/2,true);p.lineTo(x+w*.9,y+h*2);p.arc(x+w*.9,y+h*1.5,h/2,Math.PI/2,-Math.PI/2,true);p.lineTo(x+w*1.2,y+h);p.arc(x+w*1.2,y+h/2,h/2,Math.PI/2,-Math.PI/2,true);p.closePath();ink(p,c,1.8)};
const house=(x,y,s,c)=>at(x,y,s,()=>{S_('M-20 0V-22H20V0Z',CREAM,2.4);S_('M-27 -20Q-14 -26 -9 -40H9Q14 -26 27 -20Z',c,2.4);S_('M-5 0V-13H5V0Z',INK,1);S_('M9 -16H16V-9H9ZM-16 -16H-9V-9H-16Z',OCHRE,1.6)});
const bake=()=>{if(!S||!W)return;const key=S.pl+W+'x'+H+DPR;if(key===bakedFor)return;bakedFor=key;const cy0=camy;camy=0;let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,z1=wide?H/620:1;
 grain=mk(W,H,q=>{q.lineWidth=1;for(let y=-60;y<H+60;y+=3.4+R()*3){q.strokeStyle=R()<.6?'rgba(60,38,20,.05)':'rgba(255,248,226,.09)';q.beginPath();let v=y;for(let x=0;x<=W+40;x+=40){v=y+Math.sin(x*.006+y*.011)*9+Math.sin(y*.05)*3;x?q.lineTo(x,v):q.moveTo(x,v)}q.stroke()}for(let i=0;i<W*H/900;i++){q.fillStyle=R()<.5?'rgba(255,250,232,.16)':'rgba(40,30,20,.07)';q.fillRect(R()*W,R()*H,1+R()*1.4,1)}});
 skyArt=mk(W*DPR,H*DPR,q=>{q.scale(DPR,DPR);const hor=Y(3);for(let i=0;i<(wide?5:3);i++)cloudBand(wide?W*(i*.27-.05)+R()*30:W*[-.06,.52,.1][i]+R()*20,TOP+88+(wide?R()*.34:.09+i*.15)*(hor-TOP),(70+R()*60)*z1,'rgba(248,240,220,.62)')});
 const far=W+120;hills=mk(far*DPR,H*DPR,q=>{q.scale(DPR,DPR);const id=S.pl,base=Y(2);const ridge=(y,a,f,c,ph)=>{const p=new Path2D();p.moveTo(-5,H);for(let x=-5;x<=far+5;x+=8)p.lineTo(x,y-a*(.5+.5*Math.sin(x*f/z1+ph))-a*.4*Math.sin(x*f*2.3/z1+ph*2));p.lineTo(far+5,H);p.closePath();ink(p,c,2)};
  if(id==='beach'||id==='isle'){const y=Y(5.2);q.fillStyle='#3d7391';q.fillRect(0,y,far,H);line(`M0 ${y}H${far}`,2);for(let i=0;i<26;i++){const yy=y+6+R()*70,x=R()*far;line(`M${x|0} ${yy|0}q12 -5 24 0t24 0`,1.4,CREAM)}for(const f of[.2,.62,.86])at(far*f,y+3,.55*z1,()=>{S_('M-22 -3H24L16 8H-15Z','#7a4b30',2.4);S_('M0 -4V-44L22 -8Z',CREAM,2.2);S_('M-3 -40L-18 -8H-3Z',RED,2)})}
  else if(id==='roof'){ridge(Y(4),20*z1,.004,'#8aa7a2',1);for(let i=-1;i<far/(64*z1)+1;i++)house(i*66*z1+R()*20,Y(1.5)+R()*30,(1+R()*.7)*z1,[RED,BLUE,'#6b6f6a',MOSS][Math.floor(R()*4)]);}
  else if(id==='round'){ridge(Y(6),16*z1,.007,'#9fb08a',2);for(let i=-1;i<far/(80*z1)+1;i++)house(i*84*z1+R()*20,Y(4)+R()*8,(1.1+R()*.4)*z1,[BLUE,RED,OCHRE][i%3&3]||RED)}
  else if(id==='lake'){for(const[x,h,w]of[[.18,190,150],[.55,250,190],[.92,170,150]]){const X_=far*x,hh=Math.min(h*z1,(Y(5)-TOP)*.62),b=Y(4.5);const p=new Path2D(`M${X_-w*z1} ${b}Q${X_-w*.3*z1} ${b-hh*.55} ${X_-12} ${b-hh}L${X_+10} ${b-hh}Q${X_+w*.3*z1} ${b-hh*.55} ${X_+w*z1} ${b}Z`);ink(p,'#6d8ba0',2.2);q.save();q.clip(p);const c=new Path2D(`M${X_-90*z1} ${b-hh*.55}L${X_-40*z1} ${b-hh*.72}L${X_-22*z1} ${b-hh*.5}L${X_} ${b-hh*.7}L${X_+20*z1} ${b-hh*.48}L${X_+44*z1} ${b-hh*.72}L${X_+90*z1} ${b-hh*.5}V${b-hh-20}H${X_-90*z1}Z`);ink(c,CREAM,1.8);q.restore()}ridge(Y(4.5),14,.012,'#b9c9c6',0)}
  else if(id==='rim'){const b=Y(3),X_=far*.5,hh=(b-TOP)*.55;ink(new Path2D(`M${X_-230*z1} ${b}Q${X_-70*z1} ${b-hh*.5} ${X_-34*z1} ${b-hh}Q${X_} ${b-hh+14} ${X_+34*z1} ${b-hh}Q${X_+70*z1} ${b-hh*.5} ${X_+230*z1} ${b}Z`),'#7d5a55',2.4);ink(new Path2D(`M${X_-34*z1} ${b-hh}Q${X_-20*z1} ${b-hh*.6} ${X_-12*z1} ${b-hh*.45}Q${X_-6*z1} ${b-hh*.7} ${X_+2} ${b-hh*.62}Q${X_+12*z1} ${b-hh*.4} ${X_+18*z1} ${b-hh*.55}Q${X_+26*z1} ${b-hh*.8} ${X_+34*z1} ${b-hh}Q${X_} ${b-hh+14} ${X_-34*z1} ${b-hh}Z`),'#e07b39',2);ridge(Y(4),18*z1,.009,'#8d7a62',3)}
  else{{const pk=(X_,b,w,hh,c)=>{ink(new Path2D(`M${X_-w} ${b}Q${X_-w*.32} ${b-hh*.5} ${X_-w*.07} ${b-hh}L${X_+w*.07} ${b-hh}Q${X_+w*.32} ${b-hh*.5} ${X_+w} ${b}Z`),c,2.2);const p=new Path2D(`M${X_-w*.2} ${b-hh*.68}L${X_-w*.07} ${b-hh}L${X_+w*.07} ${b-hh}L${X_+w*.2} ${b-hh*.68}L${X_+w*.11} ${b-hh*.77}L${X_+w*.03} ${b-hh*.66}L${X_-w*.06} ${b-hh*.78}Z`);ink(p,CREAM,1.6)};const b=Y(6),t=b-TOP;pk(far*.76,b,Math.min(far*.42,330*z1),t*.46,'#6f93a4');if(wide)pk(far*.4,b,Math.min(far*.3,230*z1),t*.26,'#86a6ac')}ridge(Y(7.5),46*z1,.0052,'#7f9fa3',.4);ridge(Y(5.6),30*z1,.008,'#93ab8c',2.1);house(far*.24,Y(6.6),.72*z1,RED);house(far*.3,Y(6.4),.6*z1,BLUE);for(let i=0;i<9;i++)at(far*(.42+i*.052),Y(6.1)+R()*8,.22*z1,()=>ART.pine({}));ridge(Y(3.6),20*z1,.011,'#a8b57f',4)}});camy=cy0;
};
/* ---------- the ground, as layers of print */
const SOIL={hill:['#c9a15e','#a9743f','#7b4e30','#543524'],beach:['#ecd19a','#dcb673','#b98a52','#8a6239'],roof:['#b7583f','#97432f','#7b3526','#5a261c'],lake:['#bfae93','#94826d','#6c5d50','#4a4038'],round:['#c9a15e','#a9743f','#7b4e30','#543524'],isle:['#ecd19a','#cda063','#9a7044','#6b4a30'],rim:['#7c6459','#5f4a45','#463535','#2f2527'],old:['#c9a15e','#a9743f','#7b4e30','#543524']};
/* past the edges of the world the land goes on as its own mirror image */
const rf=i=>{i=Math.abs(i)%(2*(N-1));return i>N-1?2*(N-1)-i:i},sm=(f,i)=>f(i),edge0=()=>Math.min(0,Math.floor(unX(-12))),edge1=()=>Math.max(N-1,Math.ceil(unX(W+12)));
const topPath=(f,x0,x1,p=new Path2D(),rev)=>{const pts=[];for(let i=x0;i<=x1;i++)pts.push([X(i),Y(sm(f,i))]);if(rev)pts.reverse();pts.forEach((q,i)=>{if(!i)rev?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]);else{const o=pts[i-1];p.quadraticCurveTo(o[0],o[1],(o[0]+q[0])/2,(o[1]+q[1])/2);if(i===pts.length-1)p.lineTo(q[0],q[1])}});return p};
const drawGround=()=>{const a=Math.min(-1,Math.floor(unX(-10))),b=Math.max(N,Math.ceil(unX(W+10))),h=i=>S.h[rf(i)],C=SOIL[S.pl],shut=p=>{p.lineTo(X(b),H+9);p.lineTo(X(a),H+9);p.closePath();return p};
 ink(shut(topPath(h,a,b)),C[0],0);const D=[[1.1,.93],[3,.8],[6,.62]];D.forEach(([d,k],j)=>{ink(shut(topPath(i=>h(i)*k-d+.35*Math.sin(i*.5+j*2),a,b)),C[j+1],1.4)});
 if(S.pl==='roof'){g.save();g.clip(shut(topPath(h,a,b)));g.strokeStyle='rgba(23,36,59,.4)';g.lineWidth=1.3;g.beginPath();const bh=15*Math.min(1.4,z);for(let y=Y(9),r=0;y<H;y+=bh,r++){g.moveTo(0,y);g.lineTo(W,y);for(let x=((r%2)*bh-cam)%(bh*2)-bh*2;x<W;x+=bh*2){g.moveTo(x,y);g.lineTo(x,y+bh)}}g.stroke();g.restore()}
 /* the skin: grass, char, bare earth, snow */
 const th=9*Math.min(1.5,z),soft=S.pl==='beach'||S.pl==='isle';for(let i=Math.max(a,-1);i<Math.min(b,N+1)||i<b;i++){const j=rf(i),c=S.ch[j]>.5?'#3c332f':S.g[j]>.3?MOSS:S.g[j]>.05?'#a9a55f':S.pl==='round'?'#6b6f74':null;if(!c)continue;g.fillStyle=c;g.beginPath();g.moveTo(X(i)-.6,Y(h(i)));g.lineTo(X(i+1)+.6,Y(h(i+1)));g.lineTo(X(i+1)+.6,Y(h(i+1))+th+((i+1)%3)*1.6);g.lineTo(X(i)-.6,Y(h(i))+th+(i%3)*1.6);g.fill()}
 g.strokeStyle=INK;g.lineWidth=2.6;g.lineJoin='round';g.stroke(topPath(h,a,b));
 g.lineWidth=1.6;g.strokeStyle='#4d6238';g.beginPath();for(let i=a;i<b;i+=wide?1:2){const j=rf(i);if(S.g[j]<.35||S.sn[j]>.2||S.w[j]>.4)continue;const x=X(i+.4*Math.sin(i*7)),y=Y(h(i)),s=S.wind*.25+Math.sin(now*1.6+i*.7)*1.3,k=(5+(i*37%5))*Math.min(1.5,z);g.moveTo(x-3,y);g.quadraticCurveTo(x-4,y-k*.6,x-5+s,y-k);g.moveTo(x,y);g.quadraticCurveTo(x,y-k*.8,x+s,y-k*1.3);g.moveTo(x+3,y);g.quadraticCurveTo(x+4,y-k*.6,x+5+s,y-k)}g.stroke();
 if(S.pl==='round'){g.strokeStyle=CREAM;g.lineWidth=3;g.setLineDash([12,10]);g.beginPath();for(const[p,q]of[[a,19],[81,b]]){g.moveTo(X(p),Y(h(p))+5);for(let i=p;i<=q;i++)g.lineTo(X(i),Y(h(i))+5)}g.stroke();g.setLineDash([])}};
/* stretches of columns where something is true, as [from, to] */
const runs=f=>{const o=[],b=edge1();let s=null;for(let i=edge0();i<=b;i++){if(f(rf(i),i)){if(s===null)s=i}else if(s!==null){o.push([s,i-1]);s=null}}if(s!==null)o.push([s,b]);return o};
const ext=r=>r,grow=r=>[Math.max(edge0(),r[0]-1),Math.min(edge1(),r[1]+1)];
const band=(r,top,bot,c,lw=2.2)=>{const[a,b]=r,p=topPath(top,a,b);topPath(bot,a,b,p,true);p.closePath();ink(p,c,lw);return p};
const drawLiquids=()=>{const cl=rf,h=i=>S.h[cl(i)],w=i=>S.w[cl(i)];
 for(const r0 of runs(i=>S.l[i]>.06)){const r=grow(r0),lv=i=>h(i)+S.l[cl(i)]*1+(i>r[0]&&i<r[1]?.12+.1*Math.sin(now*2.6+i*.9):0);band(ext(r),lv,i=>h(i)-.35,'#e0702e',2.4);if(r[1]-r[0]>2){band([r[0]+1,r[1]-1],i=>lv(i)-.12,i=>Math.max(h(i)-.3,lv(i)-.12-S.l[cl(i)]*.45),'#f4c45a',0);g.fillStyle='#8f2d1c';for(let i=r[0]+1;i<r[1];i+=3){const u=(now*.25+i*.37)%1,x=X(i+u*2),y=Y(h(i)+S.l[cl(i)]*.35);g.beginPath();g.ellipse(x,y,sx*.7,2.4,0,0,TAU);g.fill()}}}
 for(const r0 of runs(i=>S.w[i]>.1)){const r=grow(r0),lv=i=>h(i)+w(i)+(S.ice[cl(i)]>.3?0:.1*Math.sin(now*3+i*.8)*Math.min(1,w(i)));const e=ext(r);band(e,lv,i=>h(i)-.05,'#2f6a90',2.4);band(e,i=>Math.max(h(i),lv(i)-1.1),i=>h(i),'#234f78',0);band(e,i=>Math.max(h(i),lv(i)-2.8),i=>h(i),DEEPB,0);
  g.strokeStyle=CREAM;g.lineWidth=2;g.beginPath();for(let i=e[0];i<e[1];i++){if(S.ice[cl(i)]>.3||w(i)<.3)continue;const x=X(i),y=Y(lv(i))+4,m=X(i+1);if((i+Math.floor(now*1.2))%4===3)continue;g.moveTo(x,y);g.quadraticCurveTo((x+m)/2,y+4,m,Y(lv(i+1))+4)}g.stroke();
  g.lineWidth=1.5;g.strokeStyle='rgba(248,240,220,.55)';g.beginPath();for(let i=e[0]+1;i<e[1]-3;i+=wide?4:7){const d=w(i);if(d<1.6)continue;for(let k=1.3;k<d&&k<7;k+=1.7){const x=X(i+((k*3)|0)%3+Math.sin(now*.7+k+i)*.6),y=Y(h(i)+d-k);g.moveTo(x,y);g.quadraticCurveTo(x+sx*1,y-4,x+sx*2,y)}}g.stroke();
  for(const q of runs((i,q)=>S.ice[i]>.3&&q>=r[0]&&q<=r[1])){const f=q[0]===q[1]?[q[0]-1,q[1]+1]:q,E=ext(f);band(E,lv,i=>lv(i)-.75,'#dbe7e2',2.2);line(`M${X(E[0])|0} ${(Y(lv(E[0]))+4)|0}L${X(E[1])|0} ${(Y(lv(E[1]))+4)|0}`,1.4,CREAM);g.strokeStyle='#8fb0b5';g.lineWidth=1.3;g.beginPath();for(let i=E[0]+2;i<E[1]-2;i+=6){const x=X(i),y=Y(lv(i));g.moveTo(x,y+1);g.lineTo(x+4,y+5);g.lineTo(x+1,y+9)}g.stroke()}}
 for(const r of runs(i=>S.sn[i]>.06)){const f=i=>h(i)+(S.ice[cl(i)]>.3?w(i):0);band(grow(r),i=>f(i)+S.sn[cl(i)]+.06*Math.sin(i*1.3),i=>f(i)-.15,CREAM,2)}};
const drawFire=()=>{for(let q=edge0(),m=edge1();q<m;q++){const i=rf(q),f=S.f[i];if(f<.12||(!wide&&i%2&&S.f[i-1]>.12))continue;const k=(30+13*Math.sin(now*9+i*2.1)+8*Math.sin(now*15+i))*f*Math.min(1.7,z),x=X(q+.5),y=Y(S.h[i])+3,w=(wide?.9:1.3)*Math.max(sx,9),s=S.wind*1.3+Math.sin(now*7+i)*4;const fl=(q,c,lw)=>{const p=new Path2D();p.moveTo(x-w*q,y);p.bezierCurveTo(x-w*q*1.3,y-k*q*.5,x-w*.2*q+s*.3,y-k*q*.6,x+s*q,y-k*q);p.bezierCurveTo(x+w*.2+s*.6,y-k*q*.6,x+w*q*1.3,y-k*q*.5,x+w*q,y);p.closePath();ink(p,c,lw)};fl(1,RED,1.8);fl(.62,'#e9a23f',0)}
 for(let i=0;i<N;i+=5)if(S.f[i]>.3||S.f[i+2]>.3){const u=(now*.5+i*.13)%1;g.globalAlpha=.5*(1-u);disc(X(i)+S.wind*u*5,Y(S.h[i])-(40+u*90)*z,(6+u*12)*z,GREY,1.2);g.globalAlpha=1}};
/* ---------- the blanket and everybody on it */
const clothY=x=>Y(cloth(S,x)+S.b.air)-(S.float>.5?Math.sin(now*2.6+x*.12)*3*z:0);
const drawBlanket=()=>{const b=S.b,x0=b.x-HW,n=14,bk=7*z,fr=9*z,q=S.b.jig*Math.sin(now*40)*3,pts=[];for(let i=0;i<=n;i++){const x=x0+i*2*HW/n;pts.push([X(x),clothY(x)+q*(i%2?1:-1)*.3-Math.max(0,Math.abs(b.v)-14)*.12*Math.sin(now*24+i)])}for(let k=0;k<2;k++)for(let i=1;i<n;i++)pts[i][1]=(pts[i-1][1]+2*pts[i][1]+pts[i+1][1])/4;
 const top=new Path2D(),L=k=>pts.map(p=>[p[0],p[1]+k]);const A=L(-bk),M=L((fr-bk)/2),C=L(fr);const poly=(U,D)=>{const p=new Path2D();U.forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));[...D].reverse().forEach(v=>p.lineTo(v[0],v[1]));p.closePath();return p};
 ink(poly(A,C),CREAM,4.4*Math.min(1.4,z));for(let i=0;i<n;i++){g.fillStyle=RED;g.fill(i%2?poly(A.slice(i,i+2),M.slice(i,i+2)):poly(M.slice(i,i+2),C.slice(i,i+2)));if(!(i%2)){g.fillStyle='rgba(194,59,39,.28)';g.fill(poly(A.slice(i,i+2),M.slice(i,i+2)))}}g.strokeStyle=INK;g.lineWidth=1.4;g.stroke(poly(A,C));
 g.lineWidth=1.6;g.strokeStyle=INK;g.beginPath();for(const e of[0,n])for(let k=0;k<4;k++){const y=A[e][1]+(C[e][1]-A[e][1])*(k+.5)/4;g.moveTo(A[e][0],y);g.lineTo(A[e][0]+(e?6:-6)*z,y+2)}g.stroke();
 if(S.peg>0)for(const e of[1,n-1])at(C[e][0],C[e][1]-2,z,()=>{line('M0 -20V6',5);line('M0 -20V6',2,OCHRE);S_('M-5 -20H5V-24H-5Z',GREY,1.6)});return{A,M,C}};
const seatX=i=>S.b.x+SEAT[i];
const moodOf=p=>{if(p.up)return'cross';if(p.k==='gran'&&S.glare>0)return'glare';if(S.b.air>.8||S.b.jig>.5||hotSeat>8)return'alarm';if(S.tea>.9||S.joy>0||S.hush>.3)return'glad';return''};
let hotSeat=0,safeX=50,thinkT=0,flipD=1;
const blinkOf=i=>((now*.31+i*.37)%1)<.03;
const drawPeople=()=>{const v=S.b.v,lean=clamp(-v*.011-S.wind*.006,-.5,.5);const pour=S.calm&&!waiting;
 at(X(S.b.x-.4),clothY(S.b.x)-10*z,z,()=>person('mother',{i:7,mood:S.b.jig>.6?'alarm':S.hush>.3?'glad':'',lean,pour,blink:blinkOf(7),gasp:hotSeat>8}));
 if(S.hush>0||S.quietPlate){g.globalAlpha=Math.min(1,S.hush||1);at(X(S.b.x+SEAT[3]+4.8),clothY(S.b.x+HW-1)-1,z,()=>{disc(0,-1,10,CREAM,1.8,INK,3.6);disc(0,-2,5.5,PALE,1.2,INK,1.8);at(0,-7,1.1,cupA)});g.globalAlpha=1}
 for(const p of S.who){const home=seatX(p.i),u=p.up,out=u>0?Math.min(1,(u>.6?1:u/.6)):0,sd=p.side||1,x=lerp(home,S.b.x+sd*(HW+5+(p.i%2)*3.4),out),y=out>.05?Math.min(Y(level(S,x)),clothY(x)+40)-Math.sin(out*Math.PI)*22:clothY(x)-(p.i%3?0:0);const lift=p.act>.75?Math.sin((1-p.act)*4*Math.PI)*7:0,hop=!u&&S.b.air>.8?Math.sin(now*20+p.i)*4+6:0;
  const us=want[p.i]&&!u?Math.abs(Math.sin(now*7))*5:0;
  at(X(x),y-1*z-(lift+hop+us)*z,z,()=>{if(p.k==='dog'){const d=u?-sd:sgn(safeX-S.b.x)*(Math.abs(safeX-S.b.x)>5?1:flipD);dog({dir:p.act>0&&digD?digD:d,act:p.act>.3?1:0,alert:hotSeat>6||want[p.i],happy:S.calm&&!hotSeat,blink:blinkOf(2)})}else person(p.k,{i:p.i,act:p.act,mood:moodOf(p),lean:u?0:lean,stand:u>.6,wet:p.wet&&u>0,blink:blinkOf(p.i),cup:S.cups>cupOrder(p.i),umb:p.k==='dad'&&S.umb>0,joy:S.joy>0,look:clamp((safeX-S.b.x)*.04,-1,1)})});
  if(u>.6){if((now+p.i*.3)%1.6<.9)at(X(x)+sd*13*z,y-(58)*z,z*.9,()=>line('M-5 3Q-8 -4 -2 -5Q0 -11 5 -6Q11 -6 7 1Q3 5 -5 3Z',1.6))}}
 const dome=has(S,'dome')&&S.dome>0;at(X(S.b.x+S.b.p*(HW-2)+(Math.abs(S.b.p)<.05?0:0)),clothY(S.b.x+S.b.p*(HW-2))+7*z,z*.92,()=>trifle(S.tr/100,clamp(v*.006,-.3,.3)+Math.sin(now*19)*S.b.jig*.2+Math.sin(now*9)*bumpT*.2,dome));
 if(S.umb>0){const p=S.who.find(q=>q.k==='dad');if(p){{const hx=X(seatX(p.i))+10*z,hy=clothY(seatX(p.i))-40*z;g.lineCap='round';for(const[w,c]of[[5,INK],[2.2,OCHRE]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(hx,hy);g.lineTo(X(S.b.x),clothY(S.b.x)-108*z);g.stroke()}}const u=Math.min(1,(4.5-Math.min(4.4,S.umb))*8+.3);at(X(S.b.x),clothY(S.b.x)-10*z+(1-u)*20,z*sx*(HW+3)/(78*z),()=>{g.rotate(clamp(S.wind*.012,-.2,.2));g.scale(1,z/(sx*(HW+3)/78));ART.umbrella({})})}}
 if(S.cover>.12){const k=Math.min(1.2,S.cover)*22*z,x0=X(S.b.x-HW-1),x1=X(S.b.x+HW+1),y=clothY(S.b.x)+10*z,p=new Path2D();p.moveTo(x0,y);for(let i=0;i<6;i++){const a=x0+(x1-x0)*i/6,b=x0+(x1-x0)*(i+1)/6;p.quadraticCurveTo((a+b)/2,y-k*(1.5+(i%2)*.3),b,i===5?y:y-k*.7)}p.closePath();ink(p,CREAM,2.2)}};
let bumpT=0,digD=0,want=[0,0,0,0];
const cupOrder=i=>[1,2,0,3][i]+0;
/* ---------- creatures and things */
const drawE=(front)=>{for(const e of S.E){const isF=e.k==='wave'||e.k==='rock'||e.k==='hail'||e.k==='bolt'||e.k==='bee'||e.k==='spring'||e.k==='twist'||e.k==='bun'||e.st==='on'||e.k==='sheep'||e.k==='boulder';if(isF!==front)continue;const x=X(e.x);if(x<-190*z&&e.k!=='ship'&&e.k!=='wave'||x>W+190*z&&e.k!=='ship'&&e.k!=='wave')continue;const y=Y(e.y),k=e.k,fz=z*.86;if(e.fly){at(x,y-20*z,fz*.8,()=>{const A={tent:'tent',sheep:'sheep',goose:'goose',frog:'frog',bee:'bee',rock:'rock',boulder:'boulder',bun:'bun'}[k];if(A)ART[A]({air:1})},0,e.t*6);continue}
 if(k==='frog')at(x,y-(e.st==='on'?0:0),fz*.8,()=>ART.frog({air:e.st==='fall',ice:e.ice,eat:e.st==='on'}));
 else if(k==='goose')at(x,y+3*z,fz*.86,()=>ART.goose({p:e.x,eat:e.st==='on'}),(e.st==='on'?-e.o:e.dir)<0);
 else if(k==='ant')at(x,y,fz*1.15,()=>ART.ant({}),(e.st==='leave'||e.st==='jar'?-e.dir:e.dir)<0);else if(k==='bee')at(x,y-14*z,fz*1.1,()=>ART.bee({}));
 else if(k==='sheep')at(x,y+2*z,fz*1.05,()=>ART.sheep({p:e.x*.2,air:e.vy>0||e.y>cloth(S,e.x)+.5,puff:e.puff}),e.dir<0);
 else if(k==='boulder')at(x,Y(e.y-e.r)-20*z*.95,z*.95,()=>ART.boulder({}),0,e.rot*.6);
 else if(k==='hail')disc(x,y,3.4*z,CREAM,1.5);
 else if(k==='rock'){const t=clamp(e.t/e.fall,0,1),gy=Y(level(S,e.x)),R=e.r*sx*(e.small?1.2:1);if(e.st!=='away'){g.globalAlpha=.25+.45*t;disc(x,gy+3,R*(.35+.65*t),INK,0,INK,R*(.1+.12*t));g.globalAlpha=1;g.setLineDash([7,6]);g.lineDashOffset=-now*22;disc(x,gy+3,R*1.05,null,2.6,RED,R*.26);g.setLineDash([])}if(e.st==='fall')at(x,y,z*(e.small?.7:1.1),()=>ART.rock({}));else if(e.st==='away')at(x,y,z*(e.small?.7:1.1),()=>ART.rock({}),0,2.6);else{const u=t;at(x+(1-u)*60,TOP+70+u*20,.5+u*.4,()=>{S_('M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z','#f3cf74',1.6)})}}
 else if(k==='bolt'){const gy=Y(solid(S,e.x));if(e.st==='mark'){const t=e.t/e.fall;for(let i=0;i<5;i++){const a=now*9+i*1.3,r=(20-12*t)*z;at(x+Math.cos(a)*r,gy-14*z+Math.sin(a*1.4)*r,z*(.6+t*.5),()=>S_('M2 -7L-4 1H0L-2 7L5 -1H1Z','#f3cf74',1.4))}g.globalAlpha=.35+.4*t;disc(x,gy+2,(HW*.5)*sx*(1.1-t*.4),null,3,'#8a6a1c',7*z);g.globalAlpha=1}else{const p=new Path2D(),t=TOP+40,s=(gy-t)/6;p.moveTo(x-14*z,t);for(let i=1;i<6;i++)p.lineTo(x+(i%2?18:-15)*z,t+s*i);p.lineTo(x,gy);for(let i=5;i>0;i--)p.lineTo(x+(i%2?18:-15)*z+13*z,t+s*i-10);p.lineTo(x+12*z,t);p.closePath();ink(p,'#f7e08e',3)}}
 else if(k==='hole'){if(e.st==='mark'){const t=e.t/e.fall,gy=Y(solid(S,e.x)),R=e.r*sx;g.setLineDash([6,7]);g.lineDashOffset=now*16;disc(x,gy+4,R*(.6+.4*t),null,3,'#5a261c',R*.2);g.setLineDash([]);for(let i=0;i<6;i++){const a=(i-2.5)/2.5,u=(now*1.6+i*.31)%1;disc(x+a*R*.9,gy-u*14*z,(2+2*u)*z,'#c9a15e',1.3)}}}
 else if(k==='spring'){if(e.st==='mark'){const t=e.t/e.fall,gy=Y(solid(S,e.x));g.globalAlpha=.8;disc(x,gy+3,(10+22*t)*z,PALE,2,INK,(3+4*t)*z);g.globalAlpha=1;for(let i=0;i<5;i++){const u=(now*1.5+i*.23)%1;disc(x+Math.sin(i*2.4)*16*z,gy-u*(12+34*t)*z,(2+3*t)*z*(1-u*.3),CREAM,1.6)}}else if(e.st==='jet')at(x,Y(solid(S,e.x))+4,z*1.15,()=>ART.spring(150*Math.min(1,e.t*6)*(e.t>1.2?(1.5-e.t)/.3:1)+4));else at(x,Y(solid(S,e.x))+3,z*1.2,()=>ART.icespring())}
 else if(k==='wave'){const gy=Y(Math.max(-.5,Math.min(e.a-1,solid(S,e.x)))),hh=Math.max(30,(e.a-Math.max(-.5,Math.min(e.a-1,solid(S,e.x))))*sy*1.35+16*z);at(x,gy+6,1,()=>claw(Math.min(hh,H*.42)),e.dir<0)}
 else if(k==='twist'){const gy=Y(e.y),h=Math.min(gy-TOP-60,340*z),c=e.hot?'#e07b39':e.wet?'#5f8fa8':'#8d9a94';for(let i=13;i>=0;i--){const u=i/13,r=(9+u*u*78+u*14)*z,yy=gy-u*h,q=Math.sin(now*5-u*5)*13*u*z;disc(x+q,yy,r,i%2?c:'#cfd3c0',2,INK,r*.27);g.beginPath();g.ellipse(x+q,yy,r*.7,r*.15,0,now*9+i,now*9+i+2.4);g.strokeStyle=INK;g.lineWidth=1.8;g.stroke()}for(let i=0;i<6;i++){const a=now*8+i;disc(x+Math.cos(a)*24*z,gy-6-Math.abs(Math.sin(a))*9,3*z,'#c9a15e',1.4)}}
 else if(k==='ship')at(x,y+8*z,z*sx*20/104/z*1.0,()=>{const q=1;g.rotate(Math.sin(now*1.3)*.015);g.scale(q,q);ART.ship({})},e.dir<0);
 else if(k==='tent')at(x,y+3,z*.95,()=>ART.tent({sway:clamp(S.wind*.12,-1.6,1.6)}));else if(k==='car')at(x,y+4,z*.95,()=>ART.car(e),e.vx<0);else if(k==='bun')at(x,y,z,()=>ART.bun(),0,e.t*13)}};
/* ---------- the signs, before it comes, and what fills the sky while it lasts */
const drawSky=()=>{const A=S.dis.filter(d=>d.t>.2),d=A[A.length-1],T=waiting||!d?DAY:TINTS[d.id];skyA=mix(skyA,hex(T[0]),.03);skyB=mix(skyB,hex(T[1]),.03);const q=g.createLinearGradient(0,0,0,Y(4));q.addColorStop(0,css(skyA));q.addColorStop(.2,css(mix(skyA,skyB,.45)));q.addColorStop(.52,css(skyB));q.addColorStop(1,css(mix(skyB,hex(CREAM),.4)));g.fillStyle=q;g.fillRect(0,0,W,H);
 const u=clamp(S.free?(S.t%120)/120:S.t/S.dur,0,1),px=W*(.2+.6*u),py=TOP+112*Math.min(1.3,z)+(Y(13)-TOP-80)*.32*(1-Math.sin(u*Math.PI*.9+.2));const night=S.moonX>=0;if(!night)disc(px,py,26*Math.min(1.7,z),RED,2.2);g.drawImage(skyArt,0,0,W,H);
 if(night||S.dis.some(d=>d.id==='moon')){const m=S.dis.find(d=>d.id==='moon'),k=m?clamp(m.t/m.lead,0,1):1,x=S.moonX>=0?X(S.moonX):X(m&&m.side>0?15:85);at(x,TOP+100+(1-k)*-160+70*z,z*1.35,ART.moon)}
 g.drawImage(hills,-60*clamp((cam+18*z)/spare(),0,1),-camy*.6,W+120,H)};
const cloudDark=(x,y,w,c)=>{const p=new Path2D();p.moveTo(x-w,y);for(let i=0;i<5;i++)p.quadraticCurveTo(x-w+(i+.5)*w*.4,y-(26+(i%2)*14)*z,x-w+(i+1)*w*.4,y);p.quadraticCurveTo(x+w*.9,y+15*z,x+w*.4,y+11*z);p.quadraticCurveTo(x,y+20*z,x-w*.4,y+11*z);p.quadraticCurveTo(x-w*.9,y+15*z,x-w,y);p.closePath();ink(p,c,2.4)};
const drawAir=()=>{for(const d of S.dis){const s=clamp(d.t/d.lead,0,1),u=d.t-d.lead,gone=clamp((d.len-u)/1.5,0,1),k=Math.min(s*1.4,1)*Math.min(1,gone),ex=d.side>0?0:W,near=u<0;
  if(d.id==='flood'||d.id==='hail'||d.id==='bolts'||d.id==='frogs'){const c={flood:'#2b4a66',hail:'#6c7f8c',bolts:'#2a2f47',frogs:'#4e7358'}[d.id],n=wide?Math.max(5,Math.ceil(W/300)):3,hc=d.id==='hail'?X(50+38*Math.sin(Math.max(0,u)*.62+d.side*1.3+d.z*6)):0;for(let i=0;i<n;i++){const x=d.id==='hail'?hc+(i-(n-1)/2)*70*z:W*(i+.5)/n+Math.sin(now*.3+i)*12,y=TOP+92+(i%2)*20*z-(1-k)*170;cloudDark(x,y,(wide?Math.min(W/8,200*Math.max(1,z*.6)):86),c)}if(d.id==='bolts'&&Math.sin(now*13)>.93)at(W*(.3+.4*d.z),TOP+120,z,()=>S_('M2 -14L-8 2H0L-4 14L10 -3H2Z','#f7e08e',2))}
  if(near){ /* small honest signs */
   const e=Math.max(30,Math.min(W-30,X(d.side>0?4:96))),gy=Y(solid(S,unX(e)))-4,bob=Math.abs(Math.sin(now*5))*6*z;const peek=(f,q=1,flip)=>at(e+(d.side>0?-1:1)*(1-s)*50,gy-bob,z*q,f,flip!==undefined?flip:d.side<0);
   if(d.id==='gust')for(let i=0;i<6;i++){const v=(now*.7+i*.19)%1;at(d.side>0?v*W:W-v*W,Y(8+i*2)+Math.sin(now*5+i)*14,z,ART.leafy,0,now*4+i)}
   else if(d.id==='flood')peek(()=>{for(let i=0;i<3;i++)at(i*17,0,.7,()=>{ART.goose({p:i});},1)},.8,d.side<0);
   else if(d.id==='frogs')at(W*(.35+.3*d.z),lerp(TOP+130,gy-30,s*s),z*.7,()=>ART.frog({air:1}));
   else if(d.id==='fire'){for(let i=0;i<4;i++){const v=(now*.5+i*.25)%1;g.globalAlpha=(1-v)*.8;disc(e+Math.sin(v*5+i)*9,gy-v*90*z,(5+v*12)*z,GREY,1.6);g.globalAlpha=1}}
   else if(d.id==='meteors')for(let i=0;i<4;i++){const v=(s*1.6+i*.27)%1;at(W*(.95-v*.8),TOP+80+v*90+i*16,.8*z*(1-v*.4),()=>{line('M0 0L34 -20',2.4,'#f3cf74');S_('M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z','#f3cf74',1.6)})}
   else if(d.id==='wave'){const y=Y(Math.max(1,S.sea0+1));at(e,y+lerp(20,0,s),lerp(.22,.6,s)*Math.min(1.5,z),()=>claw(100),d.side<0)}
   else if(d.id==='geese'){peek(()=>ART.goose({p:0}),.8);for(let i=0;i<2;i++){const v=(now*.35+i*.5)%1;at(e+(d.side>0?1:-1)*(30+v*70),gy-130*z+v*100*z+Math.sin(v*9)*6,z,ART.feather,0,Math.sin(now*3+i))}}
   else if(d.id==='sink')for(let i=0;i<3;i++){const x=S.b.x+(i-1)*13;if(x<1||x>N-1)continue;const v=(now*.55+i*.33)%1,r=(3+9*Math.sin(v*Math.PI))*z,y=Y(solid(S,x))+24*z;g.fillStyle='#2f211b';g.beginPath();g.ellipse(X(x),y,r*1.5,r*.5,0,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();for(let j=0;j<4;j++){const u=(now*1.4+j*.25+i*.1)%1,s=j%2?1:-1;disc(X(x)+s*r*1.7*(1-u*.8),y-10*z*(1-u*u),2*z*(1-u*.5),'#c9a15e',1.2)}}
   else if(d.id==='quake'||d.id==='geysers')for(let i=0;i<9;i++){const v=(now*2+i*.37)%1,x=S.b.x+(i-4)*5.4;if(x>0&&x<N)disc(X(x),Y(solid(S,x))-Math.sin(v*Math.PI)*15*z,2.6*z,d.id==='geysers'?PALE:'#c9a15e',1.4)}
   else if(d.id==='boulders'){for(let i=0;i<4;i++){const v=(now*.6+i*.25)%1,x=(d.side>0?0:99)+d.side*v*24;disc(X(x),Y(solid(S,x))-5*z-Math.abs(Math.sin(v*14))*9*z,(3.4+i%2*2)*z,'#9a9a8c',1.7)}}
   else if(d.id==='snow')for(let i=0;i<10;i++){const v=(now*.2+i*.1)%1;at((i*.137%1)*W+Math.sin(now+i)*20,TOP+60+v*(Y(6)-TOP-60),.5*z,()=>line(GLYPH.snow,2.6,CREAM))}
   else if(d.id==='tornado')for(let i=0;i<7;i++){const a=now*6+i*.9;at(e+Math.cos(a)*(14+i*4)*z,gy-i*15*z,z*.9,ART.leafy,0,a)}
   else if(d.id==='sheep')peek(()=>ART.sheep({}),.9);else if(d.id==='ants')at(e+d.side*s*20,gy+4,z*1.1,()=>ART.ant({}),d.side<0);else if(d.id==='bees'){for(let i=0;i<3;i++)at(e+Math.sin(now*4+i*2)*24*z,gy-(50+i*16)*z+Math.cos(now*5+i)*12,z,()=>{disc(0,-4,3,CREAM,1,INK,2);disc(0,0,5,OCHRE,1.6,INK,3.6);line('M-1 -3V3M2 -3V3',1.6)})}
   else if(d.id==='volcano')for(let i=0;i<5;i++){const v=(now*.45+i*.2)%1;disc(X(d.side>0?7:93)+Math.sin(i*3)*8*v*z,gy-v*120*z,(7+v*18)*z,i%2?'#5f4a45':'#8d7a72',1.8)}
   else if(d.id==='quiet'){}}
 }
 if(S.rain>.05){g.strokeStyle='rgba(23,36,59,.62)';g.lineWidth=1.3;g.beginPath();const n=Math.round((wide?170:85)*S.rain);for(let i=0;i<n;i++){const x=((i*.7548777)%1)*W+S.wind*2,v=((now*(1.5+(i%7)*.09)+i*.5698403)%1),y=TOP+90+v*(Y(3)-TOP-90),l=26+(i%5)*11;g.moveTo(x,y);g.lineTo(x-S.wind*1.4,y+l)}g.stroke()}
 if(S.snowing>.05){g.fillStyle=CREAM;g.strokeStyle='rgba(23,36,59,.55)';g.lineWidth=1.1;const n=Math.round((wide?120:60)*S.snowing);for(let i=0;i<n;i++){const v=(now*(.22+(i%5)*.03)+i*.618)%1,x=((i*83.7+S.wind*now*13+Math.sin(now+i)*16)%W+W)%W,y=TOP+40+v*(Y(0)-TOP-20);g.beginPath();g.arc(x,y,2+(i%3)*1.1,0,TAU);g.fill();g.stroke()}}
 if(Math.abs(S.wind)>3){g.strokeStyle='rgba(248,240,220,.85)';g.lineWidth=2.4;g.lineCap='round';const n=wide?9:5,sd=sgn(S.wind);for(let i=0;i<n;i++){const v=(now*(.5+Math.abs(S.wind)*.035)+i*.37)%1,x=sd>0?-120+v*(W+240):W+120-v*(W+240),y=Y(6+i*(wide?2.2:3.4))+Math.sin(v*6+i)*10;g.beginPath();g.moveTo(x-sd*90,y);g.quadraticCurveTo(x-sd*40,y-9,x,y);g.arc(x,y-8,8,Math.PI/2,sd>0?-1.6:Math.PI*1.5+.1,sd>0);g.stroke()}}
 if(S.hush>0){const n=wide?46:26;for(let i=0;i<n;i++){const v=(now*.07+i*.381)%1;g.globalAlpha=Math.min(1,S.hush);at((i*61.7%W)+Math.sin(now*.8+i)*30,TOP+40+v*(Y(5)-TOP-20),z,ART.petal,0,now+i);g.globalAlpha=1}}};
const drawFog=()=>{if(S.fog<.02&&!S.dis.some(d=>d.id==='ship'))return;const d=S.dis.find(d=>d.id==='ship');g.fillStyle=`rgba(222,224,212,${.62*S.fog})`;g.fillRect(0,0,W,H);for(let i=0;i<7;i++){const y=Y(1+i*3.1),x=Math.sin(now*.23+i*1.7)*46-40;g.globalAlpha=S.fog*.55;ink(box(x,y,W*(.62+.1*(i%3)),20*z,10*z),'#eceadb',0);ink(box(W-W*.58-x,y+24*z,W*.7,16*z,8*z),'#eceadb',0);g.globalAlpha=1}
 if(d){const e=d.s,dir=d.side,stop=e?e.stop:dir>0?52:48,lx=e?X(e.x+dir*14):dir>0?-10:W+10,ly=e?Y(e.y)-68*sx*20/104:Y(12);if(!e||e.st==='sail'){const x1=X(stop),k=.5+.2*Math.sin(now*4),p=new Path2D();p.moveTo(lx,ly);const n0=dir>0?-3:103;for(let i=0;i<=24;i++){const q=lerp(n0,stop,i/24);p.lineTo(X(q),Y(Math.max(solid(S,clamp(q,0,N-1)),S.sea))+2)}p.closePath();g.globalAlpha=k*clamp(d.t/1.5,0,1);g.fillStyle='#f7dc8a';g.fill(p);g.globalAlpha=1;disc(lx,ly,9*z,'#fbeeb8',2.4);if(!e){const w=Math.sin(now*3)*3;g.globalAlpha=.4;at(dir>0?40:W-40,Y(9)+w,z*.9,()=>ART.ship({}),dir<0);g.globalAlpha=1}}}};
/* ---------- small effects */
let fx=[];const addFx=o=>{if(fx.length<150)fx.push({t:0,d:.7,...o})};
const drawFx=()=>{for(const e of fx){const u=clamp(e.t/e.d,0,1);if(e.t<0)continue;const x=X(e.x),y=e.sy!==undefined?e.sy:Y(e.y);if(e.k==='puff')for(let i=0;i<(e.n||6);i++){const a=i*TAU/(e.n||6)+e.x,r=(8+u*34*(e.s||1))*z;g.globalAlpha=1-u;disc(x+Math.cos(a)*r,y-Math.abs(Math.sin(a))*r*.7-u*10,(7*(1-u)+2)*z*(e.s||1),e.c||CREAM,1.6);g.globalAlpha=1}
 else if(e.k==='crumb')for(let i=0;i<(e.n||8);i++){const a=-Math.PI*(.15+.7*(i+.5)/(e.n||8)),v=(60+(i*37%50))*z;at(x+Math.cos(a)*v*u*1.3,y+Math.sin(a)*v*u*1.6+150*u*u*z,z*(1-u*.5),()=>disc(0,0,4,[RED,OCHRE,'#fbf3e4'][i%3],1.3),0,u*6)}
 else if(e.k==='drops')for(let i=0;i<9;i++){const a=-Math.PI*(.12+.76*(i+.5)/9),v=(e.big?150:85)*z;at(x+Math.cos(a)*v*u,y+Math.sin(a)*v*u*1.5+190*u*u*z,z*(1.2-u*.7),()=>S_('M0 -8C6 0 5 6 0 6C-5 6 -6 0 0 -8Z',i%2?PALE:BLUE,1.5))}
 else if(e.k==='napkin'){const p=e.p||0;at(x+e.dir*u*(W*.8),y-Math.sin(u*2.4+p)*130*z-u*60*z+Math.sin(u*13+p)*14,z*1.15,()=>ART.napkin({p}),0,Math.sin(u*9+p)*.9)}
 else if(e.k==='say'){g.globalAlpha=u>.75?(1-u)*4:1;const s=e.z||19,yy=y-u*26;g.font=`700 ${s}px ${FONT}`;g.lineWidth=5;g.strokeStyle=CREAM;g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';const xx=clamp(x,40,W-40);g.strokeText(e.text,xx,yy);txt(e.text,xx,yy,s,e.c||INK);g.globalAlpha=1}
 else if(e.k==='glare'){for(const s of[-1,1])for(let i=0;i<4;i++){const r=(30+u*250)*z,a=-.32+i*.18;g.globalAlpha=1-u;line(`M${(x+s*Math.cos(a)*r)|0} ${(y+Math.sin(a)*r*.6)|0}L${(x+s*Math.cos(a)*(r+34*z))|0} ${(y+Math.sin(a)*(r+34*z)*.6)|0}`,4,'#5a4a78');g.globalAlpha=1}}
 else if(e.k==='rings'){for(let i=0;i<3;i++){const r=(20+(u*230-i*34))*z;if(r<20*z)continue;g.globalAlpha=(1-u);disc(x,y,r,null,4,OCHRE,r*.6);g.globalAlpha=1}}
 else if(e.k==='fallen'){at(x+u*30*(e.dir||1),y-Math.sin(u*Math.PI)*40*z+u*30*z,z,()=>trifle(.2,0,0),0,u*5)}}};
/* the seal that is stamped when a weather is over, and the paper slip when two of them meet */
let toasts=[];
const drawToast=()=>{const t=toasts[0];if(!t)return;const w=Math.min(W-28,340),y=TOP+(H<560?74:88),x=W/2,u=t.t,out=clamp((t.d-u)/.25,0,1),inn=clamp(u/.16,0,1);g.save();g.globalAlpha=out;
 if(t.k==='met'){const h=68;g.translate(x,y+h/2-(1-inn)*30);g.rotate(-.012);g.scale(1,inn);ink(box(-w/2+3,-h/2+4,w,h,4),'rgba(23,36,59,.35)',0);ink(box(-w/2,-h/2,w,h,4),PAPER,2.4);ink(box(-w/2,-h/2,46,h,4),DEEPB,2);S_('M-7 -5L0 -12L7 -5L0 2ZM-7 5L0 -2L7 5L0 12Z',0,0);at(-w/2+23,0,1.15,()=>line('M-9 -6H9M9 -6L4 -11M9 6H-9M-9 6L-4 11',2.6,CREAM));fit(MET[t.id][0],-w/2+58,-14,18,w-70,INK,'left');const L=lines(MET[t.id][1],14,w-72);L.slice(0,2).forEach((l,i)=>txt(l,-w/2+58,8+i*17-(L.length>1?2:-3),14,'#3a4658','left',600))}
 else if(t.k==='seal'){const s=inn<1?lerp(3,1.7,inn):1.7-.05*Math.sin(Math.min(1,(u-.16)*6)*Math.PI);const h=60;g.translate(x,y+h/2);const nw=Math.min(w,Math.max(220,96+(g.font=`700 20px ${FONT}`,g.measureText(DIS[t.id].n).width,84+(g.font=`600 14px ${FONT}`,g.measureText(DIS[t.id].say).width))));if(inn>=1){ink(box(-nw/2,-h/2,nw,h,4),PAPER,2.4);fit(DIS[t.id].n,-nw/2+72,-10,20,nw-80,INK,'left');fit(DIS[t.id].say,-nw/2+72,13,14,nw-80,'#3a4658','left',600)}seal(-nw/2+36,0,s,t.id,{rot:-.1})}
 else if(t.k==='name'){const h=38,nw=Math.min(w,96+(g.font=`700 20px ${FONT}`,g.measureText(t.text).width));g.translate(x-(1-inn)*60,y+h/2);ink(box(-nw/2,-h/2,nw,h,3),RED,2.4);at(-nw/2+24,0,.82,()=>line(GLYPH[t.id],2.6,CREAM));fit(t.text,8,1,19,nw-56,CREAM)}
 g.restore()};
/* ---------- the top of the page and the guests' portraits */
const drawHud=()=>{const x=hudX,y=TOP+8,w=hudW-54;ink(box(x,y,w,36,5),PAPER,2.2);at(x+20,y+31,.62,()=>trifle(clamp(S.tr/100,.02,1.1)));const bw=w-36-5*20-14,f=clamp(S.tr/S.max,0,1);ink(box(x+38,y+11,bw,14,3),'#d8c9a2',2);if(f>0){g.fillStyle=f<.3&&Math.sin(now*9)>0?'#e07b39':RED;g.fill(box(x+39,y+12,Math.max(3,(bw-2)*f),12,2))}g.fillStyle=INK;g.fillRect(x+38+bw*Math.min(1,50/S.max)-1,y+8,2,20);for(let i=0;i<5;i++)at(x+w-14-(4-i)*20,y+23,1.25,()=>{const on=i<S.cups;S_('M-6 -6H6L4 4H-4Z',on?CREAM:'#d8c9a2',1.7);line('M6 -4C10 -4 10 1 5 1',1.4);if(on){S_('M-5 -5H5L4 -2H-4Z','#a9743f',0)}else if(i===S.cups&&S.tea>0){g.save();g.beginPath();g.rect(-7,4-10*S.tea,14,10);g.clip();S_('M-6 -6H6L4 4H-4Z','#a9743f',1);g.restore()}});
 const ty=y+50;if(!S.free){line(`M${x+4} ${ty}H${x+w-4}`,2.4);const u=clamp(S.t/S.dur,0,1);disc(x+4+(w-8)*u,ty,6,RED,2);const PQ=PIC[picI].slice(3),xs=PQ.map(q=>x+4+(w-8)*clamp((q[1]+DIS[q[0]].lead+DIS[q[0]].len*.5)/S.dur,0,.97)),od=xs.map((_,i)=>i).sort((a,b)=>xs[a]-xs[b]);for(let i=1;i<od.length;i++)xs[od[i]]=Math.max(xs[od[i]],xs[od[i-1]]+22);for(let i=od.length-1,r=x+w-8;i>=0;i--){xs[od[i]]=Math.min(xs[od[i]],r);r=xs[od[i]]-22}PQ.forEach((q,i)=>{const px=xs[i],done=S.past.includes(i),cur=S.dis.find(d=>d.n0===i);if(done)seal(px,ty,.62,q[0]);else{g.fillStyle=PAPER;g.fill(box(px-10,ty-10,20,20,3));seal(px,ty,.6,cur&&(cur.on||B.seen.includes(q[0]))?q[0]:null,{empty:1,a:cur?1:.75})}})}
 else{ink(box(x,ty-13,w,26,4),PAPER,2);txt(`${S.seals.length} weathers`,x+10,ty+1,15,INK,'left');txt(B.bestN?'best '+B.bestN:'',x+w-10,ty+1,14,INK,'right',600)}};
const portX=i=>W/2+(i-1.5)*(ps+Math.min(16,(W-ps*4)/6));
const drawPorts=()=>{for(let i=0;i<4;i++){const p=S.who[i],x=portX(i),r=ps/2,wd=want[i]&&!p.up,y=pY-(wd?Math.abs(Math.sin(now*7))*6:0),rest=p.cd/(WHO[p.k].cd*(has(S,'cards')?.8:1)),off=p.up>0;if(wd){g.globalAlpha=.55+.3*Math.sin(now*7);ink(box(x-r-5,y-r-5,ps+10,ps+10,9),'#f3cf74',2.4);g.globalAlpha=1}ink(box(x-r,y-r,ps,ps,6),off?'#a9a28c':PAPER,wd?3.4:2.4);g.save();g.clip(box(x-r+1,y-r+1,ps-2,ps-2,5));g.fillStyle=off?'#8f8a78':['#cfdcd2','#ecc9b4','#d6cde0','#e6d3a0'][i];g.fillRect(x-r,y-r,ps,ps*.72);const q=ps/62;at(x,y+r+(p.k==='dog'?-2:p.k==='baby'?-4:p.k==='poppy'?2:9)*q,q*(p.k==='dog'?.95:p.k==='baby'?1.2:1.05),()=>p.k==='dog'?dog({dir:1,blink:blinkOf(2)}):person(p.k,{i,mood:off?'cross':'',blink:blinkOf(i)}));if(rest>0||off){g.fillStyle='rgba(23,36,59,.5)';g.beginPath();g.moveTo(x,y);g.arc(x,y,ps,-Math.PI/2,-Math.PI/2+TAU*clamp(off?1:rest,0,1));g.closePath();g.fill()}g.restore();ink(box(x-r,y-r,ps,ps,6),null,wd?3.4:2.4);
 at(x+r-9,y+r-9,ps/62*.62,()=>{disc(0,0,17,RED,2.6);line({dad:'M-10 2C-8 -10 8 -10 10 2ZM0 2V9',poppy:'M-9 6L6 -7M6 -7H-1M6 -7V0',gran:'M-10 0Q0 -9 10 0Q0 9 -10 0ZM0 -2V2',dog:'M-10 -4H-5Q-4 7 0 7Q4 7 5 -4H10',uncle:'M-6 -4V4M-1 -8V8M4 -5V5M9 -9V9',aunt:'M-7 -8H7M0 -8V9M-3 5L0 9L3 5',baby:'M-8 -3Q-5 -7 -3 -3M3 -3Q5 -7 8 -3M-7 3Q0 11 7 3Z',pell:'M-8 -8H8V9H-8ZM-4 -3H4M-4 2H4'}[p.k],3.2,CREAM)})}};
/* a drawn hand that shows a move, without words */
const hand=(x,y,down)=>at(x,y,1.15,()=>{S_('M-4 3C-7 -2 -1 -7 3 -2L10 8L12 5C15 3 18 5 18 8L20 7C23 6 26 8 26 11C30 10 33 13 32 18C32 26 31 32 25 36L12 38C6 36 2 30 -6 24C-10 20 -5 15 -1 18L4 21Z',CREAM,2.6);if(down)disc(-1,-1,11,null,2.4,RED)});

/* ---------- what is going on */
let B=fresh(),S=null,panel=null,waiting=true,still=false,hint=null,picI=0,free=false,idle=0,alive=true,raf=0,last=0,speed=1,only=0,buttons=[],keysKey='',after=0,told0='',res=null,acc=0,slowN=0,slowmo=0,pressed='',pageN=0,slot=0,look=null,naps=0,keyL=0,keyR=0,flash=0;
const KEY='picnic-ahead-1',keys=document.getElementById('keys'),snd=document.getElementById('snd'),live=document.getElementById('live');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){B=fresh()}
if(!B.plays&&B.seed===1)B.seed=1+Math.floor(Math.random()*9e5);
const speak=t=>{if(t!==told0){told0=t;live.textContent=t}};
const begin=(i,f,pl)=>{free=!!f;picI=clamp(i,0,31);S=start(setup(B,picI,free,pl));waiting=true;still=false;panel=null;hint=null;fx=[];toasts=[];idle=0;after=0;naps=0;shake=0;slowmo=0;buttons=[];hotSeat=0;want=[0,0,0,0];safeX=S.b.x;layout();cam=camAt(S.b.x);camy=sunk()};
const nextOne=()=>B.at>31?begin(0,true):begin(B.at);
const told=()=>panel?`Between picnics: ${Math.min(32,B.at)} of 32 picnics held, ${seals(B)} seals.`:`${free?'Weather without end':'Picnic '+(picI+1)+', '+PIC[picI][0]}. Trifle ${Math.round(S.tr)}, cups of tea ${S.cups} of 5, weathers over ${S.seals.length}, ${Math.round(S.t)} seconds in.${waiting?' Waiting to start.':''}`;
const toast=o=>{const D={met:3.1,seal:1.9,name:1.5}[o.k];if(o.k==='name')toasts=toasts.filter(t=>t.k!=='name');toasts.push({t:0,d:D,...o});if(toasts.length>4)toasts.splice(1,1)};

/* ---------- what the rules say happened */
const heard=()=>{for(const e of S.ev){const x=e.x!==undefined?e.x:S.b.x,y=level(S,x);switch(e.k){
 case'sign':SND.sign();if(e.id==='frogs')SND.croak();if(e.id==='geese')SND.honk();if(e.id==='sheep')SND.baa();break;
 case'strike':SND.strike();toast({k:'name',id:e.id,text:DIS[e.id].n});speak(DIS[e.id].n);if(e.id==='gust')for(let i=0;i<5;i++)addFx({k:'napkin',x:S.b.x+(i-2)*4,y:S.y+2,dir:e.side,p:i*1.3,d:2.6,t:-i*.12});if(e.id==='ship')SND.horn();break;
 case'seal':SND.seal();toast({k:'seal',id:e.id});if(!calm)shake=Math.max(shake,.25);break;
 case'met':if(!B.met.includes(e.id)&&!newMet.includes(e.id)){newMet.push(e.id);SND.met();toast({k:'met',id:e.id});speak(MET[e.id][0])}else if(!S.shown)S.shown=1;break;
 case'cup':SND.cup();addFx({k:'say',text:'Tea!',x:S.b.x,y:S.y+6,c:BLUE,d:1});break;
 case'hurt':SND.hurt(e.n);bumpT=1;addFx({k:'crumb',x:S.b.x+S.b.p*10,y:S.y+1.5,n:Math.round(5+e.n*.5),d:.8});flash=.25;if(!calm)shake=Math.max(shake,.3+e.n*.02);if(e.n>=15)slowmo=.16;break;
 case'splat':SND.splat();addFx({k:'fallen',x:S.b.x,y:S.y,d:.7,dir:1});break;
 case'dome':SND.clang();addFx({k:'say',text:'Clonk',x:S.b.x,y:S.y+5,d:.9});break;case'spoon':SND.cup();addFx({k:'say',text:'More trifle!',x:S.b.x,y:S.y+6,c:RED,z:22,d:1.6});break;
 case'up':SND.up();addFx({k:'say',text:['Well!','Honestly!','I’m wet!','My hat!'][e.wet?2:(e.i+S.ups)%2===0?0:e.i%2?1:3],x:seatX(e.i),y:S.y+6,d:1});break;case'sit':SND.sit();break;
 case'boom':SND.boom(e.r);addFx({k:'puff',x,y,n:9,s:e.r/4,c:'#c9a15e',d:.8});break;case'bolt':SND.bolt();flash=.12;addFx({k:'puff',x,y,n:7,c:'#f7e08e'});break;case'splash':SND.splash(e.big);addFx({k:'drops',x,y,big:e.big,d:.9});break;case'steam':SND.steam();addFx({k:'puff',x,y,n:4,c:CREAM,s:.8,d:.9});break;
 case'plop':SND.croak();break;case'honk':SND.honk();addFx({k:'say',text:'HONK',x,y:y+4,d:.7});break;case'baa':SND.baa();break;case'ants':break;case'bump':SND.thud();break;case'tick':SND.tick();break;case'bounce':SND.umb();break;case'clang':SND.clang();addFx({k:'say',text:'Ding!',x,y:S.y+11,d:.8,c:RED});break;case'thud':SND.thud();addFx({k:'puff',x,y,n:6,c:'#c9a15e'});break;
 case'hole':SND.boom(4);addFx({k:'puff',x,y,n:9,s:1.3,c:'#a9743f'});break;case'jet':SND.jet();break;case'whee':SND.whee();addFx({k:'say',text:'Wheee!',x:S.b.x,y:S.y+9,z:22,d:1.1});break;case'land':SND.thud();addFx({k:'puff',x:S.b.x,y:S.y,n:10,s:1.4});break;case'freeze':SND.cup();break;case'suck':SND.suck();break;case'burp':SND.burp();addFx({k:'say',text:'burp',x,y:y+14,z:24,d:1.3});break;case'horn':SND.horn();break;case'beep':SND.beep();addFx({k:'say',text:'beep!',x,y:y+4,d:.8});break;
 case'bun':SND.tick();addFx({k:'crumb',x:e.x,y:e.y+1,n:5,d:.5});addFx({k:'say',text:'Bonk',x:e.x,y:e.y+4,d:.6});break;case'sausage':SND.sizzle();addFx({k:'say',text:'Sausage! +8',x:S.b.x,y:S.y+7,c:RED,z:20,d:1.4});break;case'crack':SND.boom(5);break;case'peg':SND.clang();break;
 case'act':B.hint['a'+e.who]=1;({dad:SND.umb,poppy:SND.throw,gran:SND.glare,dog:SND.dig,uncle:SND.tuba,aunt:SND.peg,baby:SND.laugh,pell:SND.grumble})[e.who]();if(e.who==='gran')addFx({k:'glare',x:e.x,y:S.y+3.5,d:.9});if(e.who==='uncle')addFx({k:'rings',x:e.x,y:S.y+4,d:.9});if(e.who==='dog'){digD=S.digx?S.digx.d:1;addFx({k:'puff',x:S.digx?S.digx.x:x,y:S.y,n:9,c:'#a9743f',s:1.2,d:.9})}if(e.who==='pell')addFx({k:'say',text:'Excuse me!',x:e.x,y:S.y+7,z:22,d:1.6});if(e.who==='baby')addFx({k:'say',text:'Ha ha!',x:e.x,y:S.y+6,z:20,d:1.2});break;
 case'over':after=e.win?1.5:1.9;finish();break}}S.ev.length=0};
let newMet=[];
const finish=()=>{newMet=[];res=settle(B,S,picI,free);res.i=picI;res.cups=S.cups;res.tr=S.tr;res.why=S.why;res.seals=S.seals.slice();save();if(S.win)SND.win();else SND.lose();speak(S.win?'The picnic went ahead.':'This picnic is over.')};

/* ---------- pages between picnics */
const TALL={done:560,bag:600,end:640,map:720,book:720};const area=()=>{const w=Math.min(W-20,wide?760:470),b0=H-Math.max(BOT+48,12),t0=TOP+6,h=Math.min(b0-t0,wide?(panel&&TALL[panel.k])||720:panel&&panel.k==='end'?620:9999),t=t0+(b0-t0-h)/2;return{x:(W-w)/2,w,t,b:t+h,h}};
const btn=(x,y,w,h,label,act,o={})=>{buttons.push({x,y,w,h,label,act});if(o.bare)return;const on=pressed===label;ink(box(x+2,y+4,w,h,5),'rgba(23,36,59,.35)',0);ink(box(x,y+(on?2:0),w,h,5),o.dim?'#d3c7a6':o.main?RED:PAPER,2.4);fit(o.text||label,x+w/2,y+h/2+(on?2:0)+1,o.z||(o.main?20:16),w-14,o.main&&!o.dim?CREAM:INK)};
const sheet=(a,t)=>{const k=clamp(t/.22,0,1),y=(1-k)*30;g.fillStyle=`rgba(23,36,59,${.34*k})`;g.fillRect(0,0,W,H);ink(box(a.x+4,a.t+6+y,a.w,a.h,6),'rgba(23,36,59,.4)',0);ink(box(a.x,a.t+y,a.w,a.h,6),PAPER,3);g.drawImage(grain,a.x,a.t+y,a.w,a.h,a.x,a.t+y,a.w,a.h);ink(box(a.x+5,a.t+5+y,a.w-10,a.h-10,3),null,1.2)};
const open=(k,from)=>{panel={k,t:0,from:from||(panel?panel.k:'play')};SND.page();buttons=[];look=null;if(k==='map')pageN=clamp(Math.floor(Math.min(31,panel.from==='done'&&res?res.i:picI)/4),0,7);if(k==='book')pageN=0;if(k==='bag')pageN=0;save()};
const back=()=>{const f=panel.from;SND.page();buttons=[];if(f==='done'&&res&&S.over)panel={k:'done',t:9,from:'play'};else begin(picI,free)};
const LOST={frogs:'The frogs have it. They are very grateful.',meteors:'The trifle is in a crater. So, briefly, was Father.',geese:'The geese left a note. It says HONK.',fire:'Flambé was not the plan.',lava:'The trifle is now a rock. A lovely rock.',water:'Soup. It is trifle soup.',wave:'The sea sends its thanks.',tornado:'The trifle is over France by now.',hail:'It has more holes than trifle.',ants:'The ants have carried it off, layer by layer.',boulders:'Flat trifle. A new recipe.',alone:'Everybody has stormed off. Mother is still pouring.',snow:'It will be a lovely surprise in spring.',holes:'It went down very well.',tipped:'It slid. It was a noble slide.'};
const NOTE={uncle:'Uncle Horace has brought his tuba.',aunt:'Aunt Vera has brought a hammer.',baby:'The baby has woken up.',pell:'Mr. Pell from next door has come to complain.'};
const pages=(a,n,by,act)=>{btn(a.x+12,by,54,46,'Page back',()=>{if(pageN>0){pageN--;look=null;SND.page()}},{text:'‹',z:28,dim:!pageN});const on=B.at>31&&!(free&&panel.from==='play')&&panel.k==='map',cw=on?(a.w-156)/2:a.w-148;btn(a.x+74,by,cw,46,'Close',back,{main:1});if(on)btn(a.x+82+cw,by,cw,46,'Weather without end',()=>{begin(0,true);SND.page()},{text:cw>150?'Weather without end':'Without end',z:16});btn(a.x+a.w-66,by,54,46,'Next page',()=>{if(pageN<n-1){pageN++;look=null;SND.page()}},{text:'›',z:28,dim:pageN>=n-1})};
const CARD={
 done(a,t){const R=res,s=a.h<470,cx=W/2;let y=a.t+(s?26:34);const title=free?'The weather won, in the end':R.win?'The picnic went ahead':'Packed up early';fit(title,cx,y,s?21:26,a.w-112);y+=s?20:28;
  if(free){at(cx,y+80*(s?.8:1.3),s?.9:1.5,()=>person('mother',{i:7,blink:blinkOf(7)}));y+=(s?96:140);txt(`${R.n} weathers`,cx,y,30,RED);y+=30;txt(R.best?'A new best':'Best so far: '+B.bestN,cx,y,17);y+=30}
  else if(R.win){fit(PIC[R.i][0],cx,y,15,a.w-30,'#6a5a3c','center',600);y+=s?16:24;const T=['Half the trifle left','Everybody sitting','Four cups of tea',DARES[PIC[R.i][2]]],cw=(a.w-28)/4,sz=Math.min(cw*.5,s?34:48);for(let i=0;i<4;i++){const has1=R.m>>i&1,old=(R.was||0)>>i&1,x=a.x+14+cw*(i+.5),tt=t-.35-i*.28,on=has1&&tt>0;if(has1&&tt>0&&!panel['s'+i]){panel['s'+i]=1;if(t<3)SND.seal()}const k=on?lerp(2.2,1,clamp(tt/.13,0,1)):1;if(on||old)seal(x,y+sz*.6,sz/36*k,'ok',{c:on?(i===3?'#a87a1c':RED):'#c9a99a',rot:-.06+i*.04});else{ink(box(x-sz/2,y+sz*.1,sz,sz,5),null,1.6)}const L=lines(T[i],13,cw-6);L.slice(0,3).forEach((l,j)=>txt(l,x,y+sz*1.2+12+j*14.5,13,INK,'center',600))}y+=sz*1.2+(s?50:60)}
  else{y+=s?0:4;y+=s?10:0;const L=wrap(LOST[R.why]||'There will be other trifles.',cx,y+2,17,a.w-44,21);y+=L*21+8;if(a.b-y>240){at(cx,y+92,1.45,()=>{person('mother',{i:7,blink:blinkOf(7),nopot:1})});at(cx+64,y+92,1.6,()=>trifle(1+.15*Math.min(5,B.tries[R.i]||0),Math.sin(now*4)*.03));y+=116}wrap('Mother has made a bigger trifle for next time.',cx,y+6,15,a.w-44,19,'#6a5a3c');y+=30}
  const by=a.b-118;
  if(R.met.length&&(!B.offer||by-y>210)){const n=R.met.length;g.fillStyle=DEEPB;fit(n===1?'New in the book: '+MET[R.met[0]][0]:`New in the book: ${n} meetings`,cx,y+4,15,a.w-30,DEEPB);y+=24}
  if(R.join){const h=Math.min(84,by-y-(B.offer?150:8));if(h>44){const q=h/72;at(a.x+48,y+h-2,q,()=>person(R.join,{i:1,blink:blinkOf(1)}));wrap(NOTE[R.join],a.x+92,y+h/2-8,16,a.w-110,20,INK,'left');y+=h+8}}
  if(R.room&&by-y>(B.offer?170:20)){fit(`The basket holds ${R.room} things now`,cx,y+4,15,a.w-30,RED);y+=22}
  if(B.offer){const n=B.offer.length,gap=12,w=(a.w-28-gap*(n-1))/n,hh=Math.min(200,a.b-14-y);txt('One more for the basket',cx,y+4,15,'#6a5a3c','center',600);const y1=y+18,h1=hh-18;B.offer.forEach((id,i)=>{const x=a.x+14+i*(w+gap),bob=Math.sin(now*2.4+i*2)*2;ink(box(x+2,y1+4,w,h1,6),'rgba(23,36,59,.3)',0);ink(box(x,y1,w,h1,6),CREAM,2.6);const pic=Math.min(1.9,(h1-78)/34);if(pic>.5)at(x+w/2,y1+(h1-74)*.52+bob,pic,THING[id]);const ty=y1+h1-62;fit(BAG[id].n,x+w/2,ty,17,w-12);wrap(BAG[id].say,x+w/2,ty+18,13,w-14,15,'#3a4658');btn(x,y1,w,h1,BAG[id].n,()=>{take(B,id);save();SND.cup();res.got=id;panel.g=panel.t},{bare:1})});return}
  if(R.got&&by-y>70){const h=Math.min(110,by-y-10),u=clamp((t-(panel.g||0))/.25,0,1);at(cx,y+h/2,h/52*lerp(1.4,1,u),THING[R.got]);}
  btn(a.x+14,by,a.w-28,54,free?'Another':R.win?(R.end?'One more page':B.at>31&&R.i===31?'Weather without end':'Next picnic'):'Try again',()=>{if(R.end){R.end=0;panel={k:'end',t:0,from:'play'};SND.page()}else if(!R.win||free)begin(R.i,free);else if(R.i+1<B.at&&R.i<31)begin(R.i+1);else nextOne()},{main:1});foot(a)},
 map(a,t){const P=PLACES[pageN],s=a.h<470,op=B.at>=pageN*4;fit(op?P.n:'Not yet',W/2,a.t+(s?22:28),s?20:24,a.w-30);const cz=(a.h-(s?50:78)-64)/4;if(!s)fit(op?P.say:'Somewhere else.',W/2,a.t+54,14,a.w-30,'#6a5a3c','center',600);const y0=a.t+(s?50:74);for(let i=0;i<4;i++){const n=pageN*4+i,q=PIC[n],y=y0+i*cz,h=cz-8,ok=n<=B.at&&n<32,m=B.won[n]||0,won=B.won[n]!==undefined,qn=q.length-3,sg=Math.min(30,(a.w-190)/qn);ink(box(a.x+14,y,a.w-28,h,5),ok?CREAM:'#ddd0ae',won||!ok?2:3.2,n===B.at?RED:INK);fit(`${n+1}. ${ok?q[0]:'?'}`,a.x+26,y+h*.3,17,a.w-150,ok?INK:'#7d7257','left');q.slice(3).forEach((w,j)=>seal(a.x+38+j*sg,y+h*.7,Math.min(.72,h/60,sg/41),B.seen.includes(w[0])?w[0]:null,B.seen.includes(w[0])&&ok?{c:won?RED:'#7d7257'}:{empty:1,a:.6}));for(let j=0;j<4;j++){const x=a.x+a.w-108+j*24;if(m>>j&1)seal(x,y+h*.3,.52,'ok',{c:j===3?'#a87a1c':RED});else ink(box(x-9,y+h*.3-9,18,18,3),null,1.4)}if(ok){fit(won&&m>>3&1?'All asked, all done':DARES[q[2]],a.x+a.w-24,y+h*.7,13,a.w-54-qn*sg,'#6a5a3c','right',600);btn(a.x+14,y,a.w-28,h,'Picnic '+(n+1),()=>{begin(n);SND.page()},{bare:1})}}
  pages(a,8,a.b-56)},
 bag(a,t){const s=a.h<470,r=room(B),G=guests(B);fit('Who comes, and what they bring',W/2,a.t+26,s?17:21,a.w-116);let y=a.t+50;const gw=(a.w-28)/8,gh=Math.min(gw*1.25,s?50:72);WID.forEach((k,i)=>{const ok=G.includes(k),x=a.x+14+gw*i,inn=B.who.includes(k);ink(box(x+2,y,gw-4,gh,5),inn?'#ecc9b4':CREAM,look===k?3.4:2,look===k?RED:INK);g.save();g.clip(box(x+3,y+1,gw-6,gh-2,4));const q=gh/70;if(ok)at(x+gw/2,y+gh+(k==='dog'?-1:6)*q,q*(k==='dog'?.72:.92),()=>k==='dog'?dog({}):person(k,{i,blink:blinkOf(i)}));else txt('?',x+gw/2,y+gh/2,22,'#8d8262');g.restore();if(inn)seal(x+gw-9,y+9,.4,'ok');btn(x+1,y+(gh<44?gh/2-22:0),gw-2,Math.max(44,gh),ok?WHO[k].n:'Guest not here yet '+i,()=>{look=k;SND.tap()},{bare:1})});y+=gh+(s?6:12);
  const per=12,cols=6,cw=(a.w-28)/cols,det=s?84:104,ch=clamp((a.b-64-det-y-6)/2,44,96);BID.slice(pageN*per,pageN*per+per).forEach((k,i)=>{const own=B.own.includes(k),inn=B.bag.includes(k),x=a.x+14+(i%cols)*cw,yy=y+Math.floor(i/cols)*ch;ink(box(x+2,yy+2,cw-4,ch-4,5),inn?'#ecc9b4':own?CREAM:'#ddd0ae',look===k?3.4:1.8,look===k?RED:INK);if(own)at(x+cw/2,yy+ch/2,Math.min(1.25,(ch-10)/38,(cw-8)/38),THING[k]);else txt('?',x+cw/2,yy+ch/2,20,'#a3977a');if(inn)seal(x+cw-10,yy+11,.4,'ok');btn(x+1,yy,cw-2,ch,own?BAG[k].n:'Thing not found yet '+(pageN*per+i+1),()=>{look=k;SND.tap()},{bare:1})});y+=ch*2+4;
  const k=look,w=k&&WHO[k],b=k&&BAG[k];ink(box(a.x+14,y,a.w-28,det-4,5),CREAM,2);const bx=a.x+a.w-112;if(w&&G.includes(k)){fit(`${w.n}: ${w.does.toLowerCase()}`,a.x+26,y+17,17,a.w-60,INK,'left');wrap(w.say,a.x+26,y+37,14,a.w-(B.who.includes(k)?52:150),17,'#3a4658','left');if(!B.who.includes(k))btn(bx,y+det-54,90,44,'Invite',()=>{invite(B,k,slot);slot=(slot+1)%4;save();SND.sit()},{main:1,z:16})}else if(b&&B.own.includes(k)){const inn=B.bag.includes(k);fit(b.n,a.x+26,y+17,17,a.w-60,INK,'left');wrap(b.say,a.x+26,y+37,14,a.w-150,17,'#3a4658','left');btn(bx,y+det-54,90,44,inn?'Take out':'Pack',()=>{pack(B,k);save();SND.sit()},{main:!inn,z:16})}else{fit(`Four guests, and ${r} of ${B.own.length} things`,a.x+26,y+17,16,a.w-52,INK,'left');wrap(k&&WHO[k]?`Comes after picnic ${JOIN[NEW.indexOf(k)]}.`:r<4?`You have ${seals(B)} seals. With ${ROOMAT[r]} the basket holds ${r+1} things.`:'The basket holds four things. That is all it holds.',a.x+26,y+38,14,a.w-52,17,'#3a4658','left')}
  pages(a,2,a.b-56)},
 book(a,t){const s=a.h<470,per=s?6:8,n=Math.ceil(MID.length/per);fit('When weathers meet',W/2,a.t+(s?20:27),s?19:23,a.w-30);txt(`${B.met.length} of ${MID.length} seen`,W/2,a.t+(s?39:51),14,'#6a5a3c','center',600);const y0=a.t+(s?50:66),cols=wide?2:1,rows=per/cols,rh=(a.b-66-y0)/rows;MID.slice(pageN*per,pageN*per+per).forEach((k,i)=>{const x=a.x+14+(i%cols)*(a.w-28)/cols,y=y0+Math.floor(i/cols)*rh,w=(a.w-28)/cols-(cols>1?6:0),on=B.met.includes(k);ink(box(x,y,w,rh-5,4),on?CREAM:'#ddd0ae',1.8);fit(MET[k][0],x+12,y+(rh-5)*.32,16,w-22,on?DEEPB:'#6f6549','left');fit(on?MET[k][1]:'Not seen yet',x+12,y+(rh-5)*.7,14,w-22,on?'#3a4658':'#8d8262','left',600)});pages(a,n,a.b-56)},
 end(a,t){const s=a.h<470,cx=W/2,L=['Fifty years ago today, on this hill, it rained frogs. Grandmother was sitting alone. A young man held his umbrella over her trifle.','“Same time next year?” he said. They never missed one, whatever fell. She still brings his plate.','This year she looks at it for a while. Then she looks at Mr. Pell, who has been standing at the fence since March.','“Well, sit down,” says Grandmother. “It’s getting cold.”'];fit('One plate too many',cx,a.t+(s?24:34),s?21:26,a.w-30);const fz=s?14:17,lh=s?17:22;let y=a.t+(s?46:70);for(let i=0;i<4;i++){const u=clamp(t-.6-i*2.2,0,1);g.globalAlpha=u;y+=wrap(L[i],cx,y,fz,a.w-(wide?120:44),lh)*lh+(s?6:12);g.globalAlpha=1}
  const by=a.b-66,h=by-y-6,q=Math.min(wide?2.4:1.5,h/84);if(h>40){const yy=by-12;const K=['dad','poppy','mother','gran','pell'],u=clamp((t-8)/1.4,0,1);K.forEach((k,i)=>{const x=cx+(i-2)*Math.min(66*q,(a.w-60)/5)+(k==='pell'?(1-u)*80:0);g.globalAlpha=k==='pell'?u:1;at(x,yy,q,()=>person(k,{i,mood:'glad',cup:k!=='mother',blink:blinkOf(i)}));g.globalAlpha=1});for(let i=0;i<8;i++){const v=(now*.08+i*.23)%1;at(a.x+20+(i*.137%1)*(a.w-40),y+v*h,1,ART.petal,0,now+i)}}
  if(t>1)btn(a.x+14,a.b-64,a.w-28,52,'Weather without end',()=>{B.end=1;save();begin(0,true)},{main:1})}};
const foot=a=>{const w=(a.w-28-16)/3,y=a.b-56;btn(a.x+14,y,w,46,'Picnics',()=>open('map','done'));btn(a.x+22+w,y,w,46,'Basket',()=>open('bag','done'));btn(a.x+30+w*2,y,w,46,'Book',()=>open('book','done'));if(B.bag.length<Math.min(room(B),B.own.length)||res&&res.join){disc(a.x+20+w*2-8,y+4,7,RED,2)}};

/* ---------- the drawn hand: only when a move is new and would help */
const showHint=()=>{let h=null;if(panel||S.over)h=null;else if(still)h={k:'go',x:X(S.b.x),y:clothY(S.b.x)-20*z};
 else if(waiting){if(idle>1.7)h={k:'slide',x:X(S.b.x),y:clothY(S.b.x)+14*z,d:B.at?0:1}}
 else{const i=want.findIndex((w,i)=>w&&!B.hint['a'+S.who[i].k]);if(i>=0)h={k:'tap'+i,x:portX(i),y:pY};else if(B.at<3&&hotSeat>5&&Math.abs(safeX-S.b.x)>7&&!S.b.hold)h={k:'move',x:X(S.b.x),y:clothY(S.b.x)+14*z,to:X(safeX)}}
 if(!h){hint=null;return}h.t0=hint&&hint.k===h.k?hint.t0:now;hint=h};
const drawHint=()=>{if(!hint)return;const t=now-hint.t0,h=hint;if(h.k==='slide'){const u=Math.sin(t*2.2);for(const s of[-1,1])at(h.x+s*(62*z+Math.abs(u)*8),h.y+2,1.1,()=>S_('M-6 -9L8 0L-6 9Z',RED,2.2),s<0);hand(h.x+u*46,h.y,1)}else if(h.k==='move'){const u=(t*.8)%1,e=u*u*(3-2*u);hand(lerp(h.x,h.to,e),h.y,1);at(h.to,h.y-6,1.2,()=>S_('M-6 -9L8 0L-6 9Z',RED,2.2),h.to<h.x)}else{const u=Math.abs(Math.sin(t*4));hand(h.x+4,h.y+4+u*12,u<.4)}};

/* ---------- touch: a slide pulls the blanket, a tap on a guest asks them, a tap elsewhere sends the blanket there */
let press=null;
const wakeUp=()=>{if(waiting){waiting=false;idle=0;hint=null;for(let i=0;i<3;i++)addFx({k:'puff',x:S.b.x-HW+i*HW,y:S.y,n:4,s:.7})}};
const keep=()=>{const P=S.P;S.P=null;let c=null;try{c=structuredClone(S)}catch(e){}S.P=P;if(c)c.P=P;return c};
const portAt=(x,y)=>{if(Math.abs(y-pY)<ps/2+8)for(let i=0;i<4;i++)if(Math.abs(x-portX(i))<ps/2+4)return i;return-1};
const guestAt=(x,y)=>{let b=-1,d=30*z;const cy=clothY(S.b.x)-28*z;if(Math.abs(y-cy)>44*z)return-1;for(const p of S.who){if(p.up)continue;const q=Math.abs(X(seatX(p.i))-x);if(q<d*.62){d=q/.62;b=p.i}}return b};
const ask=i=>{if(act(S,i)){SND.tap();return true}SND.no();return false};
const gain=()=>{const s=spare();return 1/(sx*(1-s/((N-2*HW)*sx)))};
const down=e=>{if(e.button)return;wake();if(press&&press.id!==e.pointerId)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 press={id:e.pointerId,x:e.clientX,ox:e.clientX,y:e.clientY,t:performance.now(),dx:0};idle=0;if(panel||S.over)return;const was=waiting,i=portAt(e.clientX,e.clientY);if(still){still=false;press.woke=1}press.was=was;press.tx=S.b.tx;if(i>=0||was||press.woke){press.snap=keep();press.hints={...B.hint}}wakeUp();if(i>=0){press.port=1;ask(i);return}press.g=guestAt(e.clientX,e.clientY);press.x0=S.b.x;SND.grab()};
const move=e=>{if(!press||e.pointerId!==press.id||press.off)return;const dx=e.clientX-press.x,dy=e.clientY-press.y,dt=performance.now()-press.t;
 if(dt<250&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(e.clientX-press.ox)){undo();press.off=1;return}
 if(panel){if((panel.k==='map'||panel.k==='book'||panel.k==='bag')&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5){press.off=1;const n=pageN+(dx<0?1:-1),m=panel.k==='map'?8:panel.k==='bag'?2:Math.ceil(MID.length/(area().h<470?6:8));if(n>=0&&n<m){pageN=n;look=null;SND.page()}}return}
 if(press.port||S.over)return;if(!press.slide&&Math.abs(dx)>5){press.slide=1;press.sx0=S.b.x;press.x=e.clientX-sgn(dx)*2}if(press.slide){B.hint.slide=1;S.b.hold=1;S.b.tx=clamp(press.sx0+(e.clientX-press.x)*gain(),HW,N-HW)}};
const undo=()=>{const p=press;if(!p||panel||S.over)return;const ms=performance.now()-p.t;if(p.snap&&ms<1500){S=p.snap;B.hint=p.hints;fx=[];if(p.was)waiting=true;else if(p.woke)still=true}else if(!p.port&&p.tx!==undefined){S.b.tx=ms<250?p.tx:S.b.x;S.b.hold=0}};
const up=e=>{if(!press||e.pointerId!==press.id)return;const p=press;press=null;if(p.off||panel||S.over)return;S.b.hold=0;if(p.port)return;if(!p.slide){if(p.woke)return;if(performance.now()-p.t<400){if(p.g>=0)ask(p.g);else S.b.tx=clamp(unX(e.clientX),HW,N-HW)}}else if(Math.abs(S.b.tx-S.b.x)>16)S.b.tx=S.b.x+sgn(S.b.tx-S.b.x)*16};
const cancel=e=>{if(!press||e.pointerId!==press.id)return;if(!press.off)undo();press=null;S.b.hold=0;if(!panel&&!waiting&&!S.over)still=true};
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);
const setMute=v=>{B.mute=v?1:0;save();if(!v)wake();else if(AC)AC.suspend();snd.setAttribute('aria-label',v?'Sound is off':'Sound is on')};
snd.addEventListener('click',()=>setMute(!B.mute));
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='m'||k==='M'){setMute(!B.mute);return}const onKey=document.activeElement&&document.activeElement.parentNode===keys;if(panel){if(k==='Enter'&&!onKey){const b=buttons.find(b=>/^(Next picnic|Try again|Another|One more page|Weather without end|Close)$/.test(b.label));if(b)b.act()}else if(k==='Escape'&&CARD[panel.k]&&/map|bag|book/.test(panel.k))back();else if((k==='ArrowLeft'||k==='ArrowRight')&&/map|bag|book/.test(panel.k)){const b=buttons.find(b=>b.label===(k==='ArrowLeft'?'Page back':'Next page'));if(b)b.act()}return}
 if(k==='ArrowLeft'||k==='a'||k==='A'||k==='ArrowRight'||k==='d'||k==='D'){wake();still=false;wakeUp();if(k==='ArrowLeft'||k==='a'||k==='A')keyL=1;else keyR=1;e.preventDefault()}else if(/^[1-4]$/.test(k)&&!e.repeat){wake();still=false;wakeUp();ask(+k-1)}else if((k===' '||k==='Enter')&&!onKey&&document.activeElement!==snd){wake();still=false;wakeUp();const i=want.indexOf(1);if(i>=0&&!e.repeat)ask(i);e.preventDefault()}});
window.addEventListener('keyup',e=>{const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')keyL=0;if(k==='ArrowRight'||k==='d'||k==='D')keyR=0});

/* real buttons lie over the drawn ones, for fingers, keys and screen readers */
const layKeys=()=>{const k=buttons.map(b=>[b.label,b.x|0,b.y|0,b.w|0,b.h|0].join()).join('|');if(k===keysKey)return;keysKey=k;const foc=document.activeElement&&document.activeElement.parentNode===keys?document.activeElement.textContent:'';while(keys.children.length>buttons.length)keys.lastChild.remove();buttons.forEach((b,i)=>{let e=keys.children[i];if(!e){e=document.createElement('button');e.addEventListener('click',()=>{const b=buttons[i];wake();if(b){b.act();idle=0}});e.addEventListener('pointerdown',()=>{pressed=buttons[i]?buttons[i].label:''});for(const t of['pointerup','pointercancel','pointerleave'])e.addEventListener(t,()=>{pressed=''});keys.appendChild(e)}e.textContent=b.label;e.style.cssText=`left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;if(foc&&b.label===foc)e.focus()})};
const drawSound=()=>{const a=panel?area():null,x=a?a.x+a.w-26:hudX+hudW-22,y=a?a.t+26:TOP+26;snd.style.cssText=`left:${x-22}px;top:${y-22}px;width:44px;height:44px`;ink(box(x-18,y-18,36,36,5),PAPER,2.2);at(x-1,y,.9,()=>{S_('M-10 -4H-5L1 -9V9L-5 4H-10Z',INK,1);if(B.mute)line('M5 -5L12 5M12 -5L5 5',2.4);else line('M5 -4Q8 0 5 4M8.6 -7.4Q14 0 8.6 7.4',2.2)})};
const draw=()=>{buttons=[];g.setTransform(DPR,0,0,DPR,0,0);const q=shake>0&&!calm?shake*7:0,sh=S.shake>0&&!calm?S.shake*3.2:0,jx=(q+sh)*Math.sin(now*61),jy=(q+sh)*Math.cos(now*47);g.save();if(q+sh>.05)g.translate(jx,jy);
 drawSky();for(const t of S.trees){const x=X(t.x),y=Y(solid(S,t.x))+3;at(x,y,z*1.05,()=>S.pl==='old'?ART.blossom({burn:t.burn>0&&!t.gone,gone:t.gone,sway:S.wind*.4+Math.sin(now*1.3)}):S.pl==='round'?ART.statue():ART.pine({burn:t.burn>0&&!t.gone,gone:t.gone,sway:S.wind*.5+Math.sin(now*1.1)}))}
 drawE(false);drawLiquidsBack();drawGround();drawLiquids();drawFire();drawBlanket();drawPeople();drawE(true);drawAir();drawFog();drawFx();g.restore();g.drawImage(grain,0,0);
 if(S.stop>0){g.fillStyle='rgba(240,229,202,.3)';g.fillRect(0,0,W,H)}if(flash>0&&!calm){g.fillStyle=`rgba(248,240,220,${Math.min(.5,flash*2)})`;g.fillRect(0,0,W,H)}
 if(panel){CARD[panel.k](area(),panel.t,sheet(area(),panel.t))}else{drawPorts();drawHud();drawToast();if(waiting&&B.at>0){const n=3,y=TOP+(H<560?100:112),w=Math.min(108,(hudW-20)/3);fit(free?'Weather without end':`${picI+1}. ${PIC[picI][0]}`,W/2,y-14+(H<560?0:0),19,W-40);[['Picnics','map'],['Basket','bag'],['Book','book']].forEach(([l,k],i)=>btn(W/2+(i-1)*(w+8)-w/2,y+4,w,44,l,()=>open(k,'play')))}if(S.over&&S.win){}drawHint()}
 drawSound();layKeys()};
const drawLiquidsBack=()=>{};
const tick=dt=>{now+=dt;for(const e of fx)e.t+=dt;if(fx.length)fx=fx.filter(e=>e.t<e.d);if(toasts[0]&&!panel){toasts[0].t+=dt*(toasts.length>2?1.6:1);if(toasts[0].t>toasts[0].d)toasts.shift()}shake=Math.max(0,shake-dt*1.6);flash=Math.max(0,flash-dt);bumpT=Math.max(0,bumpT-dt*1.6);if(panel){panel.t+=dt;return}
 idle+=dt;if(waiting){if((naps-=dt)<0&&!panel){naps=naps<-900?0:3.4;if(idle>.6){for(let i=0;i<3;i++)addFx({k:'napkin',x:S.b.x+(i-1)*6,y:S.y+2,dir:1,p:i*1.7+now,d:2.8,t:-i*.2});}}}
 else if(!still){if(keyL||keyR){S.b.tx=clamp(S.b.x+(keyR-keyL)*9,HW,N-HW)}let d=dt*speed*(slowmo>0?.3:1);slowmo=Math.max(0,slowmo-dt);acc+=d;let n=0;while(acc>=DT&&n++<8*speed){acc-=DT;step(S);if(S.ev.length)heard()}if(acc>DT*8)acc=0;
  if((thinkT-=dt)<0){thinkT=.2;safeX=safest(S);hotSeat=dread(S,S.b.x);want=S.who.map((p,i)=>useful(S,i)?1:0)}if(S.over&&after>0&&(after-=dt)<=0){panel={k:'done',t:0,from:'play'};S.b.hold=0;press=null}}
 const k=camAt(S.b.x);cam+=(k-cam)*Math.min(1,dt*12);camy+=(sunk()-camy)*Math.min(1,dt*6);showHint()};
const frame=t=>{raf=0;if(!alive)return;const dt=Math.min(.05,Math.max(0,(t-last)/1000));if(last&&t-last>30&&t-last<200){if(++slowN>70&&lowres>.55){lowres*=.8;slowN=0;layout()}}else slowN=Math.max(0,slowN-1);last=t;if(!only){tick(dt);draw();music()}raf=requestAnimationFrame(frame)};
const pause=()=>{alive=false;save();if(raf)cancelAnimationFrame(raf);raf=0;keyL=keyR=0;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{if(alive&&raf)return;alive=true;last=0;if(AC&&!B.mute)AC.resume();if(!raf)raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!panel&&!waiting&&!S.over)still=true;pause()}else resume()});
window.addEventListener('pagehide',save);window.addEventListener('resize',()=>{layout();cam=camAt(S.b.x);if(!raf)draw()});window.addEventListener('blur',()=>{keyL=keyR=0;if(press){press=null;S.b.hold=0}});
const mq=window.matchMedia('(prefers-reduced-motion: reduce)');calm=mq.matches;mq.addEventListener&&mq.addEventListener('change',()=>{calm=mq.matches});
nextOne();if(B.offer){S.over=1;S.win=1;res={win:1,i:Math.max(0,B.at-1),m:B.won[B.at-1]||0,was:0,met:[],join:null,room:0};panel={k:'done',t:5,from:'play'}}
raf=requestAnimationFrame(frame);


/* own.js */
// The Picnic Will Go Ahead: what the feed needs to know (see shared/page.js).
let kept=null,turnN=0,askT=0;
// the picnics it shows, and who comes along. It starts just before the first weather arrives
const SHOW=[[3,'dad poppy gran dog'],[6,'dad poppy uncle gran'],[14,'dad uncle poppy aunt'],[17,'poppy gran dad baby'],[23,'dad poppy gran uncle'],[25,'dog dad poppy pell']];
const showNext=()=>{const[i,w]=SHOW[turnN++%SHOW.length];B.who=w.split(' ');B.plays=Math.floor(Math.random()*1e5);B.met=[];B.tries={};newMet=[];begin(i);waiting=false;S.hard=.3;S.soft=.4;askT=0;
 const first=S.sched[0];for(let n=0;n<900&&S.t<first.at+DIS[first.id].lead-.6;n++){if(n%12===0)showMove();step(S)}S.ev.length=0;cam=camAt(S.b.x);camy=sunk()};
const showMove=()=>{const to=safest(S);if(dread(S,S.b.x)>3&&Math.abs(to-S.b.x)>4)S.b.tx=to};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps and slides sideways: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // it sits still while the tea is poured, pulls the blanket away from what is coming, and asks whoever can help
 show:{
  start(){kept={B,S,panel,res,free,picI,waiting,still};const m=B.mute;B=fresh();B.mute=m;B.at=9;for(const k of WID)B.hint['a'+k]=1;B.hint.slide=1;turnN=0;showNext()},
  step(){if(panel||S.over&&after<.7)return showNext();still=false;if(S.over)return;if(hotSeat>3&&Math.abs(safeX-S.b.x)>4)S.b.tx=safeX;
   const i=want.findIndex((w,i)=>w&&canAct(S,i));if(i<0)askT=0;else if((askT+=.05)>.3){askT=0;act(S,i);want[i]=0}},
  // somebody new begins the first picnic with the blanket where it lies. Anybody else is back where they were
  end(){const k=kept,x=S.b.x,m=B.mute;kept=null;press=null;B=k.B;B.mute=m;newMet=[];
   if(!B.at&&!B.plays){begin(0);S.b.x=S.b.tx=safeX=clamp(x,HW,N-HW);S.y=blanketY(S);cam=camAt(S.b.x);camy=sunk();return}
   begin(k.picI,k.free);({S,panel,res,waiting,still}=k);S.b.hold=0;safeX=S.b.x;layout();cam=camAt(S.b.x);camy=sunk()}
 }
});

})();
