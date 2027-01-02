/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page, no clock, no chance but the seeded one. Runs alone in Node. */
const DT=1/60, G_LIGHT=580, G_HOLD=1560, ROLL=130, PUSH=300, KICK=.24; /* KICK: how much the hill throws you when you are light on it */
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};

/* the seven countries, and the mountain. len and high: the size of the hills. mix: how often each kind of hill comes. */
const LAND=[
 {id:'pasture',name:'The Low Pasture',say:'Grass, sheep, one church.',len:[390,500],high:[190,260],tide:62,kinds:{roll:8,long:2,lip:1},drag:1,sheep:3,bell:1,kite:0,giant:{name:'Old Marrow',high:640,wide:1000,n:1,line:'He has been asleep since the last tide.'}},
 {id:'vines',name:'The Vineyards',say:'Short hills in pairs.',len:[290,390],high:[150,220],tide:66,kinds:{roll:5,pair:6,long:1,lip:2},drag:1,sheep:0,bell:1,kite:2,giant:{name:'Madam Tipple',high:560,wide:820,n:2,line:'She sways.'}},
 {id:'dunes',name:'The Dunes',say:'Some of them fold over.',len:[430,580],high:[220,320],tide:70,kinds:{roll:5,long:3,crumb:3,curl:3},drag:1.03,sheep:0,bell:0,kite:2,giant:{name:'The Duke of Dust',high:720,wide:1100,n:1,curl:1,line:'He folds over anyone who asks.'}},
 {id:'town',name:'Upper and Lower Street',say:'Mind the chimneys.',len:[330,450],high:[190,290],tide:72,kinds:{roof:7,flat:3,lip:3,pair:1},drag:1.02,sheep:0,bell:4,kite:1,giant:{name:'Alderman Steep',high:620,wide:860,n:2,roof:1,line:'Number 1 to number 900, all on one side.'}},
 {id:'barley',name:'The Barley',say:'The wind joins in.',len:[400,560],high:[210,320],tide:76,kinds:{roll:6,long:3,lip:2,curl:2,crumb:1},drag:1.03,gust:1,sheep:1,bell:1,kite:3,giant:{name:'Thunder Meg',high:760,wide:1080,n:1,gust:1,line:'You can hear her from here.'}},
 {id:'snow',name:'The White Country',say:'Fast. Very fast.',len:[480,660],high:[270,400],tide:78,kinds:{roll:6,long:4,lip:3,curl:2,crumb:2},drag:.8,sheep:1,bell:2,kite:1,giant:{name:'The Cold Shoulder',high:980,wide:1250,n:1,line:'Nobody has ever got past him.'}},
 {id:'clouds',name:'The Clouds',say:'There are holes in it.',len:[430,600],high:[230,350],tide:82,kinds:{roll:5,hole:5,lip:2,curl:3,pair:1},drag:.95,light:.84,gust:1,sheep:2,bell:1,kite:3,giant:{name:'Lady Overcast',high:860,wide:1150,n:2,curl:1,line:'She will see you now.'}},
 {id:'mountain',name:'The Mountain',say:'It has never moved.',len:[430,580],high:[230,340],tide:999,kinds:{roll:6,long:2,lip:2,roof:1,pair:1,curl:1},drag:.95,sheep:2,bell:2,kite:2}
];

/* things to ride. hold: how hard it presses. lift: how slowly it falls. spin: how quickly it turns. kind: how forgiving. slip: less drag.
   got: how you get it (0 at once, a number: daisies, 'g3': the fourth hill with a name leaves it behind) */
const THING=[
 {id:'door',name:'Front door',say:'Steady. Forgives a lot.',got:0,hold:1,lift:1,spin:1,kind:1.25,slip:1},
 {id:'tray',name:'Tea tray',say:'Turns in a blink. Fussy about landing.',got:180,hold:.95,lift:.97,spin:1.5,kind:.88,slip:1},
 {id:'board',name:'Ironing board',say:'Long and quick. Slow to turn.',got:480,hold:1.12,lift:1,spin:.84,kind:1.05,slip:.86},
 {id:'bath',name:'Bathtub',say:'Heavy. Crumbling hills don\'t stop it.',got:'g0',hold:1.38,lift:1.06,spin:.8,kind:1.15,slip:.95,tough:1},
 {id:'brolly',name:'Big umbrella',say:'Hangs in the air like a rumor.',got:'g1',hold:.9,lift:.86,spin:1.05,kind:1.05,slip:1.04,hang:1.9},
 {id:'bed',name:'Mattress',say:'A bad landing bounces.',got:950,hold:.95,lift:.95,spin:.95,kind:1.1,slip:1.06,bounce:1},
 {id:'rocker',name:'Rocking chair',say:'Backward turns pay double.',got:'g2',hold:1,lift:.97,spin:1.15,kind:1,slip:1,back:2},
 {id:'pew',name:'Church pew',say:'Seats three. The other two pick daisies.',got:2000,hold:1.15,lift:1.02,spin:.82,kind:1.1,slip:.98,reach:2.3},
 {id:'table',name:'Kitchen table',say:'Stays in the fold longer than anyone.',got:'g3',hold:1.05,lift:1,spin:.95,kind:1.1,slip:.98,tube:1.35},
 {id:'sofa',name:'Sofa',say:'Two falls a ride don\'t count.',got:3200,hold:1.2,lift:1,spin:.85,kind:1.15,slip:.98,soft:2},
 {id:'gate',name:'Farm gate',say:'The wind goes through it, and takes you along.',got:'g4',hold:1.05,lift:.93,spin:1.05,kind:1,slip:.92,wind:1.8},
 {id:'piano',name:'Piano',say:'Lands on a note. The line counts double.',got:5200,hold:1.4,lift:1.08,spin:.78,kind:1.05,slip:.92,twice:1},
 {id:'spoon',name:'Very big spoon',say:'Scoops. Turns fast. Goes far.',got:'g5',hold:1.12,lift:.93,spin:1.35,kind:1,slip:.88,reach:1.5},
 {id:'moon',name:'Half a moon',say:'It was just lying there.',got:'g6',hold:1.1,lift:.82,spin:1.25,kind:1.15,slip:.86,hang:1.5},
 {id:'horse',name:'The chalk horse',say:'It waited long enough.',got:'end',hold:1.15,lift:.86,spin:1.2,kind:1.3,slip:.8,reach:1.6}
];
const byId=id=>THING.find(t=>t.id===id)||THING[0];

/* turns and grabs. pay: daisies before the line counts. */
const TRICK={
 over:{name:'Head over',pay:3,how:'One turn to the right'},
 back:{name:'Heels over',pay:3,how:'One turn to the left'},
 over2:{name:'Twice round',pay:9,how:'Two turns to the right'},
 back2:{name:'Back and back',pay:9,how:'Two turns to the left'},
 mind:{name:'Changed my mind',pay:11,how:'Right, then left'},
 second:{name:'On second thought',pay:11,how:'Left, then right'},
 wash:{name:'Washing machine',pay:20,how:'Three turns in one jump'},
 lost:{name:'Completely lost',pay:38,how:'Four turns or more'},
 look:{name:'The long look',pay:7,how:'Slide, and keep your thumb there'},
 admire:{name:'Over and admire',pay:18,how:'Two turns and a long look'},
 anvil:{name:'Dropped spoon',pay:6,how:'Fall hard from high up, land clean'},
 nothing:{name:'Doing nothing',pay:6,how:'A long jump without a turn'},
 skip:{name:'Skipped one',pay:8,how:'Fly right over a whole hill'},
 sheep:{name:'Sorry, sheep',pay:8,how:'Land on a sheep'},
 sleeve:{name:'The whole sleeve',pay:45,how:'Stay in a fold until it lets you out'}
};
const TRICKS=Object.keys(TRICK);

/* dares: eight in a country, three or four wake the big one. k: what is counted in one ride. */
const DARE=[
 [['clean',3,'Land clean 3 times'],['turns',2,'Turn over 2 times in one ride'],['got',60,'Pick 60 daisies in one ride'],['line',3,'A line of 3'],['bells',1,'Ring the church bell'],['sheep',1,'Land on a sheep'],['hay',2,'Bounce on 2 haystacks'],['fares',1,'Give somebody a lift']],
 [['turns',5,'Turn over 5 times'],['kites',1,'Touch a kite'],['skip',1,'Fly right over a hill'],['line',5,'A line of 5'],['look',2,'Take 2 long looks'],['got',130,'Pick 130 daisies'],['vat',2,'Splash through 2 grape vats'],['happy',1,'Make a passenger happy']],
 [['tube',5,'Spend 5 seconds in a fold'],['air',2.2,'Stay up for 2.2 seconds'],['twice',2,'Turn twice in one jump, 2 times'],['kites',2,'Touch 2 kites'],['got',190,'Pick 190 daisies'],['pass',1,'Be ahead of Cordelia when it stops'],['whirl',2,'Jump into 2 whirlwinds'],['fares',2,'Give 2 passengers a lift']],
 [['bells',4,'Ring 4 bells'],['mind',1,'Turn one way, then the other'],['line',6,'A line of 6'],['turns',12,'Turn over 12 times'],['got',240,'Pick 240 daisies'],['whole',1,'A whole ride without a fall'],['smoke',3,'Ride the smoke of 3 chimneys'],['happy',1,'Make a passenger happy']],
 [['air',2.8,'Stay up for 2.8 seconds'],['kites',2,'Touch 2 kites'],['tube',9,'9 seconds in the folds'],['look',3,'Take 3 long looks'],['twice',4,'Turn twice in one jump, 4 times'],['pass',1,'Be ahead of Cordelia when it stops'],['ribbon',3,'Ride the wind for 3 seconds'],['happy',2,'Make 2 passengers happy']],
 [['fast',1500,'Go terribly fast'],['skip',4,'Fly right over 4 hills'],['wash',1,'Three turns in one jump'],['line',8,'A line of 8'],['got',380,'Pick 380 daisies'],['bells',3,'Ring 3 bells'],['pond',3,'Slide over 3 frozen ponds'],['fares',3,'Give 3 passengers a lift']],
 [['wash',3,'Three turns in one jump, 3 times'],['air',3.4,'Stay up for 3.4 seconds'],['sleeve',1,'Stay in a fold to the very end'],['kites',3,'Touch 3 kites'],['line',10,'A line of 10'],['got',480,'Pick 480 daisies'],['bow',2,'Slide along 2 rainbows'],['happy',2,'Make 2 passengers happy']]
];
/* the order they are asked in. The numbers are kept in saves, so a new one goes at the end of its list and gets its place here */
const ASKED=[0,1,6,2,7,3,4,5];
const need=l=>l<2?3:4;

/* weather: chance out of 100, once the second country is open */
const SKY={
 clear:{name:'Clear',odds:46,say:''},
 gold:{name:'Low sun',odds:18,say:'Daisies count double',pay:2},
 rain:{name:'Rain',odds:14,say:'Everything slides',slip:.8},
 wind:{name:'Gusts',odds:14,say:'The wind lifts you',gust:1},
 swell:{name:'High tide',odds:8,say:'The hills are huge',high:1.3},
 float:{name:'Light air',odds:8,say:'Everything hangs about',light:.74},
 sheep:{name:'Raining sheep',odds:7,say:'They have umbrellas'},
 fair:{name:'Market day',odds:8,say:'Everyone wants a lift',fares:1}
};

/* what a country has of its own. feat: how often each comes, once in three to five hills.
   hay: throws you up. vat: a splash, and everything slides. whirl: turns you over twice. smoke: lifts you. pond: ice. ribbon and bow: caught in the air, they carry you along */
const FEAT=[{hay:1},{vat:3,hay:1},{whirl:3,hay:1},{smoke:3,vat:1},{ribbon:3,hay:1,whirl:1},{pond:3,ribbon:1,whirl:1},{bow:3,whirl:1},{hay:1,vat:1,pond:1,smoke:1,bow:1,ribbon:1}];

/* people who want a lift. k, n: what makes them happy, counted from when they get on. hat: what they give you the first time they are. from: the country they start in */
const FARE=[
 {id:'nan',name:'Nan and her goose',ask:'No turning over, dear',k:'calm',n:0,hat:'cosy',from:0,hi:'Mind the goose.',bye:'Lovely. Not once!',sad:'I saw my own feet!'},
 {id:'twins',name:'The twins',ask:'Turn us over twice',k:'turns',n:2,hat:'prop',from:0,hi:'Again! Again!',bye:'AGAIN!',sad:'That was not enough.'},
 {id:'cow',name:'A cow',ask:'Go really fast',k:'fast',n:980,hat:'horns',from:0,hi:'Moo.',bye:'MOO!',sad:'Moo...'},
 {id:'tuba',name:'The tuba player',ask:'Land clean 3 times',k:'clean',n:3,hat:'brass',from:1,hi:'It is a wedding. I am late.',bye:'Oompah!',sad:'Bent. It is bent.'},
 {id:'cook',name:'A cook with soup',ask:'No bad landings',k:'smooth',n:0,hat:'pan',from:1,hi:'It is very full.',bye:'Not a drop!',sad:'It was soup.'},
 {id:'ghost',name:'A ghost',ask:'A nice long jump',k:'air',n:1.4,hat:'sheet',from:2,hi:'Boo. Sorry. Habit.',bye:'I felt something!',sad:'Too solid.'},
 {id:'lady',name:'A lady in a hurry',ask:'Pick 25 daisies',k:'got',n:25,hat:'bloom',from:2,hi:'I forgot the flowers!',bye:'They are perfect.',sad:'So few...'},
 {id:'mole',name:'A mole',ask:'Dive down hard, once',k:'dive',n:1,hat:'miner',from:3,hi:'Is this up? I hate up.',bye:'Down! Well done.',sad:'Too much sky.'},
 {id:'king',name:'A lost king',ask:'A line of 4',k:'line',n:4,hat:'crown',from:4,hi:'Which one is my hill?',bye:'Arise, whoever you are.',sad:'We have had better rides.'},
 {id:'star',name:'A stargazer',ask:'Take a long look',k:'look',n:1,hat:'wizard',from:5,hi:'Hold it steady up there.',bye:'I counted nine!',sad:'I saw a blur.'}
];
/* hats. got: daisies, or nothing for those that passengers give */
const HAT=[{id:'bob',name:'Bobble hat',got:0},...FARE.map(f=>({id:f.hat,fare:f.id})),{id:'bucket',got:150},{id:'beret',got:400},{id:'pot',got:900},{id:'pirate',got:1800},{id:'cake',got:3000},{id:'light',got:4500}];
const HATS={bob:'Bobble hat',cosy:'Tea cozy',prop:'Propeller cap',horns:'Horns',brass:'Tuba',pan:'Soup pot',sheet:'Bedsheet',bloom:'Flower hat',miner:'Lamp',crown:'Crown',wizard:'Star hat',bucket:'Bucket',beret:'Beret',pot:'Flowerpot',pirate:'Pirate hat',cake:'Cake',light:'Lighthouse'};
/* one thing to do on each thing to ride. Done once, it is gold for good, and every ride on it starts with a line of two */
const DEED={door:['line',6,'A line of 6'],tray:['turns',10,'Turn over 10 times'],board:['fast',1350,'Go terribly fast'],bath:['anvils',3,'3 dropped spoons'],brolly:['air',3,'Stay up for 3 seconds'],bed:['bounce',3,'Bounce 3 times'],rocker:['backs',6,'6 turns to the left'],pew:['got',170,'170 daisies in a ride'],table:['tube',6,'6 seconds in a fold'],sofa:['clean',14,'Land clean 14 times'],gate:['kites',2,'Touch 2 kites'],piano:['line',10,'A line of 10'],spoon:['skip',3,'Fly over 3 hills'],moon:['look',5,'5 long looks'],horse:['hills',45,'45 hills in one go']};

/* people. who rides what, and how well (0 to 1). All of them are played by the computer. */
const FOLK=[
 {id:'oram',name:'Mr. Oram',thing:'tray',skill:.42},{id:'fen',name:'Auntie Fen',thing:'board',skill:.5},{id:'cord',name:'Cordelia',thing:'table',skill:.68},
 {id:'plum',name:'The vicar',thing:'pew',skill:.35},{id:'meg',name:'Big Bo',thing:'bath',skill:.55},{id:'tolly',name:'Grandpa Tolly',thing:'sofa',skill:.3},{id:'odd',name:'The moon man',thing:'brolly',skill:.6}
];

/* races: the order they ask in, and how fast each goes. After a loss they are a little slower next time. Each one beaten gives a stripe of their own color for your scarf */
const RACE=[{who:'tolly',pace:.72},{who:'plum',pace:.78},{who:'oram',pace:.84},{who:'fen',pace:.9},{who:'meg',pace:.96},{who:'odd',pace:1.02},{who:'cord',pace:1.08}],RUN=24000;
const asker=B=>B.rides<3||B.rides-B.raced<(B.beat.length<7?2:5)?'':(RACE.find(r=>!B.beat.includes(r.who))||RACE[B.rides%7]).who;
const roll=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const between=(S,a,b)=>a+(b-a)*roll(S);
const pickOdds=(S,o)=>{let n=0;for(const k in o)n+=o[k];n*=roll(S);for(const k in o)if((n-=o[k])<0)return k;return Object.keys(o)[0]};

/* what is kept between rides */
const freshBook=()=>({v:1,d:0,land:0,at:0,dares:LAND.map(()=>[]),tries:{},big:[],own:['door'],thing:'door',tricks:[],best:{},rides:0,falls:0,seen:{},end:0,night:0,far:0,mute:0,seed:0,total:0,hats:['bob'],hat:'bob',met:{},star:[],beat:[],lost:{},raced:0});
const mend=o=>{
 const b=freshBook();if(!o||typeof o!=='object'||o.v!==1)return b;
 const num=(x,a,z,d)=>typeof x==='number'&&isFinite(x)?clamp(Math.floor(x),a,z):d, list=(x,ok)=>Array.isArray(x)?[...new Set(x.filter(ok))]:[];
 b.d=num(o.d,0,1e7,0);b.total=num(o.total,0,1e8,b.d);b.rides=num(o.rides,0,1e6,0);b.falls=num(o.falls,0,1e7,0);b.night=num(o.night,0,1e5,0);b.far=num(o.far,0,1e5,0);b.mute=o.mute?1:0;b.seed=num(o.seed,0,2**31,0);
 b.big=list(o.big,x=>Number.isInteger(x)&&x>=0&&x<7).sort();b.land=0;while(b.land<7&&b.big.includes(b.land))b.land++;b.big=b.big.filter(x=>x<b.land);
 b.end=o.end&&b.land===7?1:0;b.at=num(o.at,0,b.end?6:b.land,b.end?6:b.land);
 b.dares=LAND.map((_,i)=>list(o.dares&&o.dares[i],x=>Number.isInteger(x)&&x>=0&&x<8));
 b.own=['door',...list(o.own,x=>x!=='door'&&THING.some(t=>t.id===x))];for(const g of b.big){const t=THING.find(t=>t.got==='g'+g);if(!b.own.includes(t.id))b.own.push(t.id)}
 if(b.end&&!b.own.includes('horse'))b.own.push('horse');b.thing=b.own.includes(o.thing)?o.thing:'door';b.tricks=list(o.tricks,x=>TRICKS.includes(x));
 for(const k of['tries','best','seen'])if(o[k]&&typeof o[k]==='object')for(const q in o[k])if(/^[a-z0-9_]{1,20}$/i.test(q)&&typeof o[k][q]==='number'&&isFinite(o[k][q]))b[k][q]=clamp(o[k][q],0,1e7);
 b.hats=['bob',...list(o.hats,x=>x!=='bob'&&!!HATS[x])];b.hat=b.hats.includes(o.hat)?o.hat:'bob';b.star=list(o.star,x=>b.own.includes(x));b.beat=list(o.beat,x=>RACE.some(r=>r.who===x));b.raced=num(o.raced,0,b.rides,0);if(o.lost&&typeof o.lost==='object')for(const r of RACE){const n=num(o.lost[r.who],0,99,0);if(n)b.lost[r.who]=n}if(o.met&&typeof o.met==='object')for(const f of FARE){const n=num(o.met[f.id],0,1e6,0);if(n)b.met[f.id]=n}
 return b};
/* a dare gets a little easier each time it was tried and missed, down to 35 percent */
const goal=(B,l,i)=>{const[k,n]=DARE[l][i],t=B.tries[l+'_'+i]||0;return n<=1?1:k==='air'?Math.round(n*Math.max(.35,1-.08*t)*10)/10:Math.max(1,Math.ceil(n*Math.max(.35,1-.08*t)-.01))};
/* the words of a dare, with the number it asks for now */
const asks=(B,l,i)=>{const[,m,t]=DARE[l][i],n=goal(B,l,i);return n===m?t:t.replace(String(m),String(n)).replace(/, 1 times$/,'').replace(/\b1 times\b/,'once').replace(/ 1 (second|kite|bell|hill|long look|haystack|grape vat|whirlwind|chimney|frozen pond|passenger|rainbow)s\b/,' 1 $1')};
const shown=(B,l)=>l>6?[]:ASKED.filter(i=>!B.dares[l].includes(i)).slice(0,3);
const ready=(B,l)=>l<7?B.dares[l].length>=need(l)&&!B.big.includes(l):B.land===7&&!B.end;

/* ---- the ground: a chain of points, valley, top, valley, top. The rider's world moves with the hills; the grass and everything standing on it runs through at ROLL. */
const SHAPE={cos:t=>(1-Math.cos(Math.PI*t))/2,lin:t=>t,lip:t=>Math.pow(t,1.75),pour:t=>1-Math.pow(1-t,1.5),flat:t=>t};
const seg=(S,u)=>{const N=S.pts;let i=S.hint;if(i>=N.length-1)i=N.length-2;if(i<0)i=0;while(i>0&&N[i].u>u)i--;while(i<N.length-2&&N[i+1].u<=u)i++;S.hint=i;return i};
const height=(S,u)=>{const i=seg(S,u),a=S.pts[i],b=S.pts[i+1];return a.Y+(b.Y-a.Y)*SHAPE[b.e](clamp((u-a.u)/(b.u-a.u),0,1))};
const slope=(S,u)=>(height(S,u+3)-height(S,u-3))/6;
const add=(S,du,y,e,k)=>{const L=S.pts[S.pts.length-1],p={u:L.u+du,y,Y:y,e:e||'cos',k:k||'',n:S.count++,w:between(S,0,6.28)};S.pts.push(p);return p};
const daisy=(S,u,y,k)=>S.bits.push({k:k||'daisy',u,y,r:k?46:30});
const arc=(S,u0,y0,u1,y1,up,n)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;daisy(S,mix(u0,u1,t),mix(y0,y1,t)+up*4*t*(1-t))}};
const hill=(S,kind)=>{
 const L=S.L,g=S.high,len=()=>between(S,...L.len),high=()=>between(S,...L.high)*g,low=()=>between(S,0,50);
 const v=S.pts[S.pts.length-1];let c,w;
 if(kind==='roll'){c=add(S,len(),high(),'cos','top');w=add(S,len(),low())}
 else if(kind==='long'){c=add(S,len()*1.3,high()*1.3,'cos','top');w=add(S,len()*1.55,low()*.3)}
 else if(kind==='lip'){c=add(S,len()*1.1,high()*1.02,'lip','lip');w=add(S,len()*.95,low(),'cos')}
 else if(kind==='pair'){const h=high();c=add(S,len(),h,'cos','top');add(S,len()*.72,h*.5);add(S,len()*.72,h*1.02,'cos','top');w=add(S,len()*1.15,low())}
 else if(kind==='roof'){c=add(S,len()*.95,high(),'lin','roof');w=add(S,len()*1.05,low(),'lin')}
 else if(kind==='flat'){const h=high();c=add(S,len()*.8,h,'lin','roof');add(S,len()*.55,h*.97,'lin','roof');w=add(S,len()*1.1,low(),'lin')}
 else if(kind==='crumb'){c=add(S,len()*1.05,high()*1.05,'cos','crumb');w=add(S,len()*1.05,low())}
 else if(kind==='curl'){c=add(S,len()*1.35,high()*1.28,'lip','curl');w=add(S,len()*1.2,low())}
 else if(kind==='hole'){c=add(S,len(),high(),'cos','top');add(S,len()*.8,-between(S,190,280),'cos','hole');w=add(S,len()*.8,low()+40)}
 const d=roll(S),n=S.count;
 if(S.first>0){S.first--;arc(S,v.u+80,height(S,v.u+80)+30,v.u+80,0,0,0)}
 if(kind!=='curl'&&d<.86){
  const H=height(S,c.u);
  if(d<.34)for(let i=0;i<5;i++){const u=mix(c.u,w.u,.3+i*.12);daisy(S,u,height(S,u)+26)}                       /* down the slope: press here */
  else if(d<.7)arc(S,c.u-70,H+90,mix(c.u,w.u,.8),height(S,mix(c.u,w.u,.8))+34,between(S,70,150),7);        /* over the top and down again */
  else arc(S,c.u-40,H+190,w.u,height(S,w.u)+230,between(S,70,140),8)                                          /* a high one */
 }
 if(!/curl|hole|pair/.test(kind)&&S.first<=0&&--S.wait.feat<=0&&!(S.mode==='big'&&S.count>S.big.at-7)){S.wait.feat=between(S,2.4,4.6);feature(S,pickOdds(S,FEAT[S.land]),c,w)}
 if(S.mode!=='big'&&S.mode!=='race'&&S.B.rides>0&&--S.wait.fare<=0&&!S.fare&&S.left>20&&/roll|long|roof|flat|pair/.test(kind)){S.wait.fare=between(S,7,11)*(SKY[S.sky].fares?.5:1);const f=whoWaits(S);if(f)S.bits.push({k:'fare',f,u:c.u-30,y:0,g:0,r:72})}
 S.wait.bell-=1;S.wait.kite-=SKY[S.sky].fares?2:1;S.wait.sheep-=1;S.wait.geese-=1;
 if(L.sheep&&S.wait.sheep<=0){S.wait.sheep=between(S,2,9)/L.sheep*1.6;S.goods.push({k:'sheep',u:c.u+between(S,200,700),n:S.count})}
 if(L.bell&&S.wait.bell<=0){S.wait.bell=between(S,8,14)/L.bell;S.goods.push({k:'bell',u:c.u+between(S,200,700),n:S.count})}
 if(L.kite&&S.wait.kite<=0){S.wait.kite=between(S,6,10)/L.kite;S.bits.push({k:'kite',u:c.u+between(S,20,160),y:c.y+between(S,190,300),r:58})}
 if(S.B.land>0&&S.wait.geese<=0){S.wait.geese=between(S,16,30);S.bits.push({k:'geese',u:w.u,y:between(S,430,540)*g,r:80})}
};
/* who is standing at the top: somebody whose hat you don't have yet, mostly */
const whoWaits=S=>{const l=FARE.filter(f=>f.from<=S.land&&f.id!==S.lastFare&&(f.k!=='calm'||S.B.seen.flip>0)),n=l.filter(f=>!S.B.hats.includes(f.hat)),L=n.length&&roll(S)<.75?n:l,f=L[Math.floor(roll(S)*L.length)];if(f)S.lastFare=f.id;return f&&f.id};
const feature=(S,k,c,w)=>{const at=t=>mix(c.u,w.u,t);
 if(k==='hay')S.bits.push({k,u:at(.86),y:0,g:16,r:46});
 else if(k==='vat')S.bits.push({k,u:at(.8),y:0,g:14,r:48});
 else if(k==='pond')S.bits.push({k,u:at(1),y:0,g:0,r:0,w:150});
 else if(k==='whirl')S.bits.push({k,u:at(.3),y:c.y*.8+150,r:64,w:between(S,0,6)});
 else if(k==='smoke')S.bits.push({k,u:c.u+46,y:0,g:0,r:0,w:54});
 else S.bits.push({k,u:c.u+10,y:c.y+(k==='bow'?34:96),r:0,to:c.u+(k==='bow'?between(S,820,1050):between(S,1000,1500)),w:between(S,0,6),t:0})};
/* the way a rainbow or a river of wind goes. Hills that stand in it lift it */
const railY=(S,b,u)=>{const t=clamp((u-b.u)/(b.to-b.u),0,1);return Math.max(height(S,u)+26,b.k==='bow'?b.y+150*4*t*(1-t)-40*t:b.y+Math.sin(t*9+b.w)*26+50*t)};
const giant=S=>{
 const G=S.L.giant;if(G.curl&&!S.big.miss)hill(S,'curl');const h=G.high*.9*Math.max(.2,1-.17*S.big.miss);
 add(S,560,300,'cos','top');add(S,720,-60,'cos');for(let i=0;i<5;i++){const a=S.pts[S.pts.length-2],b=S.pts[S.pts.length-1],u=mix(a.u,b.u,.25+i*.13);daisy(S,u,height(S,u)+26)}
 let first;for(let i=0;i<G.n;i++){const c=add(S,G.wide*(i?.8:1),h*(i?1.08:1),G.roof?'lin':'cos','giant');if(!i)first=c;c.i=i;if(i<G.n-1)add(S,G.wide*.5,h*.62,G.roof?'lin':'cos')}
 add(S,G.wide*.95,0,G.roof?'lin':'cos','after');S.big.u=first.u;S.big.from=first.u-G.wide;{const f=first.u-G.wide,B2=S.bits; /* what the country has taught you helps here */if(S.land===1)B2.push({k:'vat',u:f-60,y:0,g:14,r:48});if(S.land===5)B2.push({k:'pond',u:f,y:0,g:0,r:0,w:190});if(S.land===3)for(const t of[.35,.68])B2.push({k:'smoke',u:f+G.wide*t,y:0,g:0,r:0,w:54});if(S.land===4||S.land===6)B2.push({k:S.land===4?'ribbon':'bow',u:f+G.wide*.42,y:h*.36,r:0,to:first.u+240,w:0,t:0,big:1});if(S.land===2)B2.push({k:'whirl',u:first.u+180,y:h+150,r:64,w:0});if(S.land===0)B2.push({k:'hay',u:first.u+G.wide*.8,y:0,g:16,r:46})}S.big.to=S.pts[S.pts.length-1].u;S.big.on=1;S.big.done=0;
 const c=S.pts[S.pts.length-2];arc(S,c.u+80,h+240,c.u+G.wide*.9,220,240,14)
};
const mountain=S=>{ /* nobody fails to climb it: every hill you have ridden pushes from behind */
 add(S,600,380,'cos','top');add(S,760,-40,'cos');S.big.from=S.pts[S.pts.length-1].u;
 add(S,900,620,'cos','mt');add(S,240,600,'cos','mt');add(S,900,1240,'cos','mt');add(S,240,1220,'cos','mt');const t=add(S,900,1900,'cos','peak');add(S,120,1896,'cos','peak');S.big.u=t.u+60;
 add(S,3300,-120,'cos','mt');add(S,900,520,'lip','lip');add(S,1500,-60,'cos');S.big.to=S.pts[S.pts.length-2].u;S.big.on=1;
 for(let j=0;j<4;j++)for(let i=0;i<9;i++){const u=t.u+500+j*640+i*42;daisy(S,u,height(S,u)+30)}
 arc(S,S.big.to-40,700,S.big.to+1500,240,560,22)
};
const grow=S=>{while(S.pts[S.pts.length-1].u<S.me.u+4200){
 if(S.mode==='big'&&!S.big.on&&S.count>S.big.at){if(S.land===7)mountain(S);else giant(S);continue}
 let k=pickOdds(S,S.L.kinds);
 if(S.first>0)k='roll';
 if((k==='curl')&&(S.count-S.lastCurl<18))k='roll';
 if(k==='curl')S.lastCurl=S.count;
 if(S.mode==='big'&&k==='curl'&&S.land<7)k='roll';
 hill(S,k)}
 const back=S.me.u-1800;let n=0;while(n<S.pts.length-3&&S.pts[n+1].u<back)n++;if(n){S.pts.splice(0,n);S.hint=0}
 S.bits=S.bits.filter(b=>b.u>back&&!b.gone);S.goods=S.goods.filter(b=>b.u>back)};
/* hills get up as they come nearer, breathe a little, and lie down when the tide goes out */
const breathe=S=>{for(const p of S.pts){const far=p.u-S.me.u,up=p.k==='giant'||p.k==='mt'||p.k==='peak'?mix(.16,1,ease((3300-far)/1900)):mix(.42,1,ease((2500-far)/1500));
 let a=up*S.swell;if(p.k==='giant')a*=S.big.duck;const b=p.k==='mt'||p.k==='peak'||S.land===7&&S.big.on?0:(p.k==='giant'&&S.land===1?.13:.035)*Math.sin(S.t*1.15+p.w);p.Y=p.y*a*(1+b)}};

const rider=(id,who,u)=>({id,who,u,y:0,v:0,vx:0,vy:0,a:0,air:0,hold:0,spin:0,turn:0,face:0,line:0,falls:0,roll:0,think:0,want:0,T:byId(id)});
/* a ride. mode: 'ride', 'big' (the hill with a name, or the mountain), 'night' (goes on as long as you do) */
const start=(B,o={})=>{
 const land=clamp(o.land??B.at,0,o.mode==='big'&&B.land===7?7:Math.min(6,B.land)),mode=o.mode||'ride',seed=o.seed??(B.seed=(B.seed+7919)%2147483647);
 const S={B,r:seed|0,t:0,L:LAND[land],land,mode,night:mode==='night'||o.night?1:0,pts:[],hint:0,count:0,bits:[],goods:[],ev:[],folk:[],swell:1,phase:'wait',calm:0,first:B.rides?0:4,lastCurl:0,high:1,
  wait:{bell:3,kite:3,sheep:2,geese:12,pair:0,feat:2,fare:between({r:seed|0},2,6)},fare:null,slick:0,lastFare:'',big:{at:mode==='big'?(land===7?14:12):1e9,on:0,miss:0,duck:1,u:0,from:0,to:0,won:0},tube:null,gust:0,gustAt:9,left:0,tide:0,
  R:{clean:0,turns:0,got:0,line:0,bells:0,sheep:0,kites:0,skip:0,look:0,air:0,twice:0,mind:0,wash:0,tube:0,sleeve:0,fast:0,falls:0,hills:0,pass:0,whole:0,jumps:0,sum:0,backs:0,asked:0,dive:0,anvil:0,anvils:0,bounce:0,hay:0,vat:0,whirl:0,smoke:0,ribbon:0,pond:0,bow:0,fares:0,happy:0,smooth:0},won:[],news:[]};
 roll(S);S.sky=land===7||mode==='big'?'clear':o.sky||(B.land>0?pickOdds(S,Object.fromEntries(Object.entries(SKY).map(([k,x])=>[k,x.odds]))):'clear');
 const W=SKY[S.sky];S.high=(W.high||1)*(mode==='night'?1.05:1);S.tide=S.left=mode==='night'?45:S.L.tide;
 S.me=rider(B.thing,'me',0);if(B.star.includes(B.thing))S.me.line=2;
 S.pts.push({u:-900,y:120,Y:120,e:'cos',k:'',n:S.count++,w:0});add(S,860,330,'cos','top');add(S,B.rides?560:620,0,'cos');if(!B.rides)for(let i=0;i<6;i++){const u=60+i*62;daisy(S,u,height(S,u)+28)}
 if(!B.rides){const c=add(S,430,235,'lip','lip');add(S,560,0);arc(S,c.u+30,330,c.u+520,120,190,9)}
 grow(S);breathe(S);S.me.y=height(S,0);
 const n=land===7?FOLK:mode==='big'?[]:mode==='race'?[FOLK.find(f=>f.id===o.who)||FOLK[0]]:B.rides?[FOLK[land===2||land===4?2:land],FOLK[(land+1+B.rides%5)%7]]:[FOLK[0]];
 n.forEach((f,i)=>{if(S.folk.some(q=>q.who===f.id))return;const q=rider(f.thing,f.id,land===7?-60-i*110:f.id==='cord'?40:i?460:B.rides?260:900);q.skill=f.skill;q.drag=.15+.03*(B.tries[land+'_5']||0); /* she is a little slower each time you have tried to beat her */q.y=height(S,q.u);S.folk.push(q)});
 if(mode==='race'){const f=S.folk[0],r=RACE.find(r=>r.who===f.who);f.u=70;f.y=height(S,70);f.pace=r.pace*Math.max(.7,1-.05*(B.lost[f.who]||0));S.race={f,to:RUN,first:'',lead:0};S.left=S.tide=99}
 return S};

const say=(S,k,x)=>S.ev.push({k,...x});
const learn=(S,id)=>{if(S.B.tricks.includes(id))return 0;S.B.tricks.push(id);return gain(S,15)};
const gain=(S,n)=>{n=Math.max(0,Math.round(n));S.B.d+=n;S.B.total+=n;S.R.got+=n;return n};
const judge=S=>{ /* dares are ticked the moment they are met */
 {const B=S.B,id=S.me.T.id,D=DEED[id];if(!B.star.includes(id)&&S.R[D[0]]>=D[1]){B.star.push(id);say(S,'star',{id,n:gain(S,60)})}}
 if(S.mode!=='ride'||S.night)return;
 for(const i of shown(S.B,S.land)){const[k]=DARE[S.land][i];if((k==='pass'||k==='whole')&&S.phase!=='over')continue;
  if(S.watch.includes(i)&&S.R[k]>=goal(S.B,S.land,i)){S.B.dares[S.land].push(i);S.won.push(i);const n=gain(S,25+S.land*12);say(S,'dare',{i,n});if(S.B.dares[S.land].length===need(S.land))say(S,'wake',{})}}};
const go=S=>{if(S.phase!=='wait')return;S.phase='ride';S.watch=S.mode==='ride'?shown(S.B,S.land):[];S.me.v=S.B.rides?420:480;for(const q of S.folk)q.v=400;say(S,'go')};

const launch=(S,q,vx,vy)=>{q.air=1e-6;q.vx=vx;q.vy=vy;q.turn=0;q.dirs=[];q.hung=0;q.whole=whole(q);q.from=q.u;q.top=q.y;q.press=0;q.free=0;q.hills=S.pts.reduce((n,p)=>n+(p.u<q.u&&/top|lip|roof|crumb|curl/.test(p.k)?1:0),0);q.n0=S.pts.find(p=>p.u>q.u)?.n||0};
/* a slide: one turn. dir 1 to the right, -1 to the left */
const flip=(S,dir)=>{const q=S.me;if(S.phase==='wait')return go(S);if(S.tube)return leaveTube(S,'out');if(S.phase!=='ride')return;
 if(q.rail){offRail(S,q,420);if(S.fare&&S.fare.f.k==='calm')return}if(!q.air||q.roll>0){q.buff=dir;q.buffT=.35;return}
 if((q.queue||0)<2){S.R.asked++;if(q.spin)q.queue=(q.queue||0)+1,(q.qd=q.qd||[]).push(dir);else{q.spin=dir;q.sp=0;say(S,'spin',{dir})}}};
const offRail=(S,q,vy)=>{const b=q.rail;q.rail=null;b.gone=b.k==='bow'?0:0;b.done=1;q.vy=vy;q.air=Math.max(q.air,.35);q.from=q.u;q.top=q.y;q.press=0;q.soft=1;say(S,'offrail',{kind:b.k,n:b.got||0})};
const enterTube=(S,p)=>{const q=S.me;S.tube={p,t:0,y:clamp((q.y-height(S,p.u-(p.u-S.pts[S.pts.indexOf(p)-1].u)))/Math.max(1,p.Y),.25,.6),v:0,out:0,got:0,pay:0,first:!S.B.seen.tube,w:between(S,0,6)};q.air=0;q.spin=0;q.queue=0;q.qd=[];S.B.seen.tube=1;say(S,'tube')};
const band=(S,T)=>{const e=clamp(T.t/8,0,1),w=mix(.27,.15,e)*(S.me.T.tube||1)*(T.first?1.25:1);return[clamp(.5+Math.sin(T.t*1.05+T.w)*mix(.08,.2,e),w,1-w),w]};
const leaveTube=(S,how)=>{const T=S.tube,q=S.me;if(!T||T.t<.35)return;S.tube=null;p=T.p;q.u=p.u-6;q.y=p.Y+20;const s=clamp(T.t/8,0,1);
 if(how==='fall'){q.v=330;q.y=height(S,q.u);q.air=0;fall(S,q);return}
 const n=gain(S,T.t*1.6*(1+.15*q.line)*pay(S));q.line+=1;S.R.line=Math.max(S.R.line,q.line);S.R.clean++;launch(S,q,680+330*s,430+290*s);
 if(how==='whole'){S.R.sleeve++;const x=learn(S,'sleeve');say(S,'trick',{id:'sleeve',n:gain(S,TRICK.sleeve.pay*pay(S))+x,size:3,fresh:x})}
 say(S,'untube',{n:n+T.pay,t:T.t,how})};let p;
const pay=S=>(SKY[S.sky].pay||1)*(S.night?1.5:1);
const times=(S,q)=>Math.min(5,1+q.line*(q.T.twice?.4:.2));
const fall=(S,q)=>{if(q.who!=='me'){q.v=Math.max(260,q.v*.5);q.roll=.6;q.spin=0;return}
 q.spin=0;q.queue=0;q.qd=[];q.sp=0;
 if(q.T.soft&&q.saved<q.T.soft||q.T.soft&&!q.saved){q.saved=(q.saved||0)+1;q.v=Math.max(320,q.v*.8);say(S,'saved');return}
 if(S.fare)drop(S,0,1);q.v=Math.max(250,q.v*.45);q.roll=.75;const n=gain(S,3);S.B.falls++;S.R.falls++;say(S,'fall',{line:q.line,n});q.line=0;if(S.mode==='night')S.left=Math.min(S.left,S.left*.6)};
/* a passenger: what they have seen so far, and the goodbye */
const sofar=S=>{const F=S.fare,f=F.f,R=S.R,a=F.at;return f.k==='calm'?(R.asked>a.asked?-1:0):f.k==='smooth'?(R.smooth>a.smooth?-1:0):f.k==='fast'||f.k==='air'||f.k==='line'?F.max:R[f.k]-a[f.k]};
const pleased=S=>{const f=S.fare.f,n=sofar(S);return f.k==='calm'||f.k==='smooth'?n===0:n>=f.n};
/* they stay until they are pleased, and a little longer to enjoy it. The quiet ones stay seven seconds, and nobody more than fourteen */
const board=(S,id)=>{const f=FARE.find(f=>f.id===id);S.fare={f,at:{...S.R},max:0,t:0,glad:0};say(S,'board',{id})};
const drop=(S,ok,fell)=>{const F=S.fare,f=F.f,B=S.B,R=S.R,good=F.glad>0||!fell&&pleased(S);S.fare=null;let n=good?25*pay(S):fell?0:8*pay(S);n=gain(S,n);
 if(!fell||good){R.fares++;B.met[f.id]=(B.met[f.id]||0)+1;if(good)R.happy++}let hat='';if(good&&!B.hats.includes(f.hat)){B.hats.push(f.hat);B.hat=hat=f.hat}
 say(S,'bye',{id:f.id,n,good,fell:fell||0,hat})};
const touchdown=(S,q,g)=>{
 const a=Math.atan(slope(S,q.u)),d=Math.atan2(q.vy,q.vx),off=Math.abs(d-a),sp=Math.hypot(q.vx,q.vy),hit=sp*Math.abs(Math.sin(d-a)),along=Math.max(120,sp*Math.cos(d-a)),air=q.air,K=q.T.kind*(S.B.rides?1:1.5);
 q.air=0;q.y=g;let part=0;if(q.spin){part=q.sp;if(part>.84){q.turn++;q.dirs.push(q.spin);part=0}q.spin=0;q.queue=0;q.qd=[]}q.sp=0;
 if(q.who!=='me'){q.v=along*(off<.25?1.02:.94);if(q.v<300)q.v=300;return}
 S.R.air=Math.max(S.R.air,air);
 const goods=S.goods.find(o=>o.k==='sheep'&&!o.hit&&Math.abs(o.u-q.u)<48);
 if(part&&!(S.B.rides<1&&part<.3)){if(q.T.bounce){S.R.bounce++;q.v=along*.8;const v=Math.min(560,240+hit*.3);say(S,'bounce',{hit});const l=q.line;launch(S,q,Math.max(300,q.v*Math.cos(a)),v);q.line=l;return}q.v=along;return fall(S,q)}
 let grade=off<.36*K||hit<150||q.soft&&off<1?2:off<.8*K||hit<310?1:0;q.soft=0;if(q.hang)grade=Math.min(grade,1);if(goods)grade=2;if(S.phase==='over'||S.phase==='ebb')grade=Math.max(1,grade);
 if(air<.3){q.v=along;if(!grade)q.v*=.93;return}
 S.R.jumps++;S.R.sum+=air;
 if(!grade)S.R.smooth++;if(!grade&&q.T.bounce){S.R.bounce++;q.v=along*.85;say(S,'bounce',{hit});const l=q.line;launch(S,q,Math.max(300,q.v*Math.cos(a)),Math.min(560,240+hit*.3));q.line=l;return}
 if(!grade&&off>1.32&&hit>760){q.v=along;return fall(S,q)}
 if(grade===2){q.v=Math.min(along*1.03+22,1900);q.line++;S.R.clean++;if(S.mode==='night')S.left=Math.min(60,S.left+3.2)}else if(grade===1)q.v=along*.97;else{q.v=along*.86;if(q.line)say(S,'broke',{line:q.line});q.line=0}
 S.R.line=Math.max(S.R.line,q.line);say(S,'land',{grade,hit,line:q.line,air});
 /* what was that? */
 const t=q.turn,D=q.dirs,both=D.includes(1)&&D.includes(-1),out=[];
 if(t){S.R.turns+=t;S.R.backs+=D.filter(d=>d<0).length;if(t>1)S.R.twice++;if(both)S.R.mind++;if(t>2)S.R.wash++;
  out.push(t>3?'lost':t>2?'wash':t===2?(both?(D[0]>0?'mind':'second'):D[0]>0?'over2':'back2'):D[0]>0?'over':'back');if(t>1&&q.hung>.4)out.push('admire')}
 if(q.hung>.4){S.R.look++;if(!out.includes('admire'))out.push('look')}
 const crossed=S.pts.filter(p=>p.n>=q.n0&&p.u<q.u&&/top|lip|roof|crumb|curl/.test(p.k)).length-(q.up?1:0);
 if(crossed>=1&&air>.9&&q.whole(S)){S.R.skip++;out.push('skip')}
 if(goods){goods.hit=1;S.R.sheep++;out.push('sheep')}
 if(grade&&q.press>.3&&q.top-g>110)S.R.dive++;
 if(grade===2&&!t&&!(q.hung>.4)){if(q.press>.45&&q.top-g>230){out.push('anvil');S.R.anvil++;S.R.anvils++}else if(air>1.5&&q.press<.15)out.push('nothing')}
 for(const id of out){let n=TRICK[id].pay*times(S,q)*pay(S)*(grade?1:.5);if(q.T.back&&/^back/.test(id))n*=2;if(t>4&&id==='lost')n*=t/4;const x=learn(S,id);n=gain(S,n)+x;say(S,'trick',{id,n,size:id==='lost'?3:id==='wash'||id==='admire'?2:t>1?1:0,grade,fresh:x})}
};
const whole=q=>S=>{let tops=0;for(let i=1;i<S.pts.length-1;i++){const P=S.pts[i];if(P.u<=q.from||P.u>=q.u)continue;if(/top|lip|roof|crumb|curl/.test(P.k)&&S.pts[i-1].u>q.from-30&&S.pts[i+1].u<q.u+(S.pts[i+1].u-P.u)*.6)tops++}return tops>0};

const move=(S,q)=>{
 const L=S.L,W=SKY[S.sky],T=q.T,me=q.who==='me',thumb=me?q.hold:q.want;
 let gl=G_LIGHT*T.lift*(L.light||1),gh=G_HOLD*T.hold;const slip=T.slip*(L.drag||1)*(W.slip||1)*(me&&S.slick>0?.3:1);if(W.light){gl*=W.light;gh*=.9}
 if(q.roll>0){q.roll-=DT}
 const press=thumb&&!(q.roll>.3)&&S.phase!=='over';
 if(!q.air){
  const a=Math.atan(slope(S,q.u)),g=press?gh:gl;q.a=a;
  q.v-=g*Math.sin(a)*DT;q.v-=q.v*q.v*.00021*slip*DT+q.v*.03*slip*DT;
  const onBig=me&&S.big.on&&S.land<7&&q.u>S.big.from+120&&q.u<S.big.to-100&&!S.big.done&&!S.big.ducking;
  if(!onBig&&q.v<PUSH&&S.phase!=='over')q.v+=430*DT*(q.v<200?2:1);
  if(me&&S.land===7&&S.big.on&&q.u>S.big.from&&q.u<S.big.u&&q.v<560)q.v+=1500*DT;
  if(S.phase==='ebb'||S.phase==='over')q.v-=q.v*(S.phase==='over'?1.6:.35)*DT;
  if(q.v<40)q.v=S.phase==='over'?Math.max(0,q.v-60*DT):40;
  if(onBig&&q.v<150&&a>0){S.big.ducking=1;S.big.miss++;say(S,'duck',{miss:S.big.miss})}
  const u0=q.u,y0=q.y,vx=q.v*Math.cos(a),vy=q.v*Math.sin(a);q.u+=vx*DT;const y1=height(S,q.u),by=y0+(vy-g*DT)*DT;
  if(me&&!S.tube){const i=seg(S,q.u),P=S.pts[i+1];
   if(P&&P.k==='curl'&&!P.used&&S.phase==='ride'&&q.roll<=0){const f=(q.u-S.pts[i].u)/(P.u-S.pts[i].u);if(f>.3&&f<.8){P.used=1;q.y=y1;enterTube(S,P);return}}
   const c=S.pts[i].k==='crumb'&&q.u-S.pts[i].u<120?S.pts[i]:P&&P.k==='crumb'&&P.u-q.u<120?P:null;
   if(c&&!c.used){c.used=1;if(!T.tough&&!q.air){q.v*=.62;say(S,'crumb',{});}}}
  if(by>y1+.03&&q.roll<=.1&&vx>150&&S.phase!=='over'){q.y=by;launch(S,q,vx,vy-g*DT+(press||vy<60?0:KICK*vy+30));if(me){say(S,'up',{v:q.v});if(q.buffT>0){flip(S,q.buff);q.buffT=0}}}
  else q.y=y1;
  if(q.buffT>0)q.buffT-=DT;
 }else{
  q.air+=DT;let g=gl;if(q.rail){const b=q.rail;b.t+=DT;q.vx+=((thumb===1?1180:b.big?900:760)-q.vx)*DT*3;q.u+=q.vx*DT;const y=railY(S,b,q.u);q.vy=clamp((y-q.y)/DT,-700,700);q.y=y;q.a=Math.atan2(q.vy,q.vx)*.8;q.hang=0;q.press=0;if(b.k==='ribbon')S.R.ribbon+=DT;b.tick=(b.tick||0)+DT;if(b.tick>.11){b.tick=0;b.got=(b.got||0)+gain(S,pay(S));say(S,'note',{i:Math.floor(b.t/.11)})}if(q.u>=b.to-4)offRail(S,q,b.k==='bow'?60:240);return}
  if(me){q.hang=thumb===2&&!q.spin&&q.hung<(T.hang||1)*1.3?1:0;if(q.hang){q.hung+=DT;if(q.vy<0)g*=.42;else g*=.85}else if(thumb===1&&!(q.wh>0)){g=gh;q.press+=DT}if(q.wh>0)q.wh-=DT}else if(press)g=gh;
  if(S.gust>0&&q.vy<120&&!(thumb===1))g-=520*(T.wind||1)*(me?1:.6);
  q.vy-=g*DT;q.vx-=q.vx*Math.hypot(q.vx,q.vy)*.00006*slip*DT;q.u+=q.vx*DT;q.y+=q.vy*DT;q.top=Math.max(q.top,q.y);
  if(q.spin){q.sp+=DT/.56*T.spin*(thumb===1?1.12:1);if(q.sp>=1){q.turn++;q.dirs.push(q.spin);say(S,'turned',{n:q.turn});q.sp=0;if(q.queue){q.queue--;q.spin=q.qd.shift();say(S,'spin',{dir:q.spin,n:q.turn})}else q.spin=0}}
  q.a=Math.atan2(q.vy,q.vx)*.6;
  const g0=height(S,q.u);if(q.y<=g0)touchdown(S,q,g0);
 }
};
/* the computer's thumb: also used for everybody else on the hill. */
const pilot=(S,q,skill)=>{
 if(!q.air)return slope(S,q.u+q.v*.07)<-.05?1:0;
 const fly=g=>{let u=q.u,y=q.y,vy=q.vy,h;for(let i=0;i<70;i++){vy-=g*.04;u+=q.vx*.04;y+=vy*.04;h=height(S,u);if(y<=h){const a=Math.atan(slope(S,u)),d=Math.atan2(vy,q.vx);return[Math.abs(d-a)-(a<-.1?.25:-.3)*skill,i*.04]}}return[9,3]};
 const A=fly(G_LIGHT*q.T.lift),H=fly(G_HOLD*q.T.hold);q.eta=A[1];return A[0]>.12&&H[0]<A[0]-.02?1:0};

const pickUp=S=>{const q=S.me,cy=q.y+30,reach=(q.T.reach||1)*(q.line>=5?1.8:1);
 if(S.slick>0)S.slick-=DT;
 for(const b of S.bits){if(b.gone)continue;if(b.g!==undefined)b.y=height(S,b.u)+b.g;
  if(b.to){if((q.air>.08||b.big&&S.big.miss&&!q.air&&!S.tube&&q.roll<=0)&&!q.rail&&!b.done&&q.u>b.u-6&&q.u<b.to-120&&Math.abs(q.y-railY(S,b,q.u))<(b.big?70:40)&&(b.big||q.vy<420)){if(!q.air)launch(S,q,Math.max(q.v,500),0);q.rail=b;q.spin=0;q.queue=0;q.qd=[];q.sp=0;q.vx=Math.max(q.vx,520);if(b.k==='bow')S.R.bow++;say(S,'rail',{kind:b.k})}continue}
  if(b.k==='para'){b.y-=62*DT;b.u-=ROLL*.5*DT;if(b.y<height(S,b.u)+12){b.gone=1;S.goods.push({k:'sheep',u:b.u,n:S.count});continue}}const dx=b.u-q.u,dy=b.y-cy;if(dx<-240||dx>240)continue;
  if(b.k==='pond'){if(!q.air&&!S.tube&&Math.abs(dx)<b.w){S.slick=Math.max(S.slick,.5);if(q.v<1500)q.v+=620*DT;if(!b.done){b.done=1;S.R.pond++;say(S,'pond',{u:b.u,n:gain(S,5*pay(S))})}}continue}
  if(b.k==='smoke'){const h=q.y-b.y;if(Math.abs(dx)<b.w&&h<520&&!S.tube&&q.roll<=0){if(!q.air)launch(S,q,q.v*.92,430);else if(q.vy<620&&!(q.hold===1))q.vy+=1900*DT;if(!b.done){b.done=1;S.R.smoke++;say(S,'smoke',{u:b.u,y:b.y,n:gain(S,6*pay(S))})}}continue}
  if(dx*dx+dy*dy<(b.r+(b.k==='daisy'?16*reach+(reach>1?18*reach:0):26))**2){b.gone=1;
   if(b.k==='daisy'){const n=gain(S,pay(S));say(S,'daisy',{u:b.u,y:b.y,n})}
   else if(b.k==='kite'){S.R.kites++;say(S,'kite',{u:b.u,y:b.y,n:gain(S,12*pay(S))})}
   else if(b.k==='geese'){if(q.air){q.vy=Math.max(q.vy,430);q.vx+=60}say(S,'geese',{u:b.u,y:b.y,n:gain(S,10*pay(S))})}
   else if(b.k==='hay'){if(S.tube)continue;S.R.hay++;const v=q.air?q.vx:q.v;if(!q.air)launch(S,q,v,0);q.spin=0;q.queue=0;q.qd=[];q.sp=0;q.vx=Math.max(430,v*.96);q.vy=Math.max(600,Math.min(820,420+v*.3));q.air=Math.max(q.air,.01);q.soft=1;q.from=q.u;q.top=q.y;q.press=0;say(S,'hay',{u:b.u,y:b.y,n:gain(S,3*pay(S))})}
   else if(b.k==='vat'){S.R.vat++;S.slick=3.2;if(q.air)q.vx=Math.min(1700,q.vx*1.12+110);else q.v=Math.min(1700,q.v*1.12+150);say(S,'vat',{u:b.u,y:b.y,n:gain(S,4*pay(S))})}
   else if(b.k==='whirl'){if(S.tube)continue;S.R.whirl++;if(!q.air)launch(S,q,q.v*.9,0);q.air=Math.max(q.air,.01);q.vy=Math.max(q.vy,640);q.vx=Math.max(360,q.vx*.9);const d=roll(S)<.5?1:-1;q.spin=d;q.sp=0;q.queue=1;q.qd=[d];q.wh=1.5;q.soft=1;say(S,'whirl',{u:b.u,y:b.y,n:gain(S,6*pay(S))})}
   else if(b.k==='para'){if(q.air){q.vy=Math.max(q.vy,300)}S.R.sheep++;say(S,'para',{u:b.u,y:b.y,n:gain(S,8*pay(S))})}
   else if(b.k==='fare'){if(S.fare||S.phase!=='ride'){b.gone=0;continue}board(S,b.f)}
   else if(b.k==='pair'){S.B.seen.wed=1;say(S,'wed',{u:b.u,y:b.y,n:gain(S,50*pay(S))})}}}
 for(const o of S.goods){o.u-=ROLL*DT;if(o.k==='bell'&&!o.hit){const y=height(S,o.u)+92;if(Math.abs(o.u-q.u)<58&&cy<y+130){o.hit=1;S.R.bells++;say(S,'bell',{u:o.u,y,n:gain(S,8*pay(S))})}}}};

/* one sixtieth of a second */
const step=S=>{
 S.t+=DT;const q=S.me;
 if(S.phase==='wait'){breathe(S);q.y=height(S,q.u);q.a=Math.atan(slope(S,q.u));for(const f of S.folk)f.y=height(S,f.u);for(const o of S.goods)if(o.u>q.u+300)o.u-=ROLL*DT*.3;return}
 if(S.phase==='top')return breathe(S);
 if(S.phase==='done')return breathe(S);
 if(S.tube){const T=S.tube;T.t+=DT;const hold=q.hold===1;T.v+=(hold?-2.7:2.3)*DT;T.v-=T.v*1.5*DT;T.y+=T.v*DT;const[c,w]=band(S,T),inn=Math.abs(T.y-c)<w;
  S.R.tube+=DT;S.left+=DT*.5;T.in=inn;T.out=inn?0:T.out+DT;
  if(inn){T.got+=DT*(1.5+T.t*.5);if(T.got>=1){T.got-=1;const n=gain(S,pay(S));T.pay+=n;say(S,'bit',{n})}}
  if(T.first&&T.t<5){T.y=clamp(T.y,.08,.92);if(T.y<=.08||T.y>=.92)T.v*=-.3;T.out=Math.min(T.out,.5)}
  if(T.y<=0||T.y>=1||T.out>1)leaveTube(S,'fall'),S.tube=null;else if(T.t>=8)leaveTube(S,'whole');
  for(const o of S.goods)o.u-=ROLL*2.4*DT}
 else{
  move(S,q);S.R.fast=Math.max(S.R.fast,q.air?Math.hypot(q.vx,q.vy):q.v);
  if(S.phase!=='over')pickUp(S)}
 if(S.race)race(S);
 if(!S.tube)for(const f of S.folk){if(--f.think<=0){f.think=S.land===7?5:4+Math.floor((1-f.skill)*16*roll(S));f.want=pilot(S,f,f.skill)}if(f.u<S.pts[S.pts.length-1].u-400&&f.u>S.pts[0].u+200){f.wait=0;move(S,f);if(f.who==='cord'&&!S.race&&S.phase==='ride')f.u-=(f.air?f.vx:f.v)*DT*(f.drag+(f.u>q.u+1100?.16:0));if(!f.met&&S.phase==='ride'&&Math.abs(f.u-q.u)<60&&S.t>4){f.met=1;say(S,'meet',{who:f.who})}
   if(S.land===7){if(f.u<q.u-900)f.v=Math.max(f.v,q.v*1.2)}else if(f.who!=='cord'&&!S.race&&S.phase==='ride'&&f.u<q.u-1500){f.u=q.u+2300+500*roll(S);f.y=height(S,f.u);f.air=0;f.v=430;f.met=0}}
  else if(f.u>S.pts[S.pts.length-1].u-400)f.wait=1;else if(f.who==='cord'&&!S.race&&S.phase==='ride'){f.u+=560*DT;f.air=0}else if(S.race)f.wait=1}
 if(S.fare){const F=S.fare;F.t+=DT;const k=F.f.k;if(k==='fast')F.max=Math.max(F.max,q.air?Math.hypot(q.vx,q.vy):S.tube?0:q.v);else if(k==='air')F.max=Math.max(F.max,q.air&&!q.rail||q.rail?q.air:0);else if(k==='line')F.max=Math.max(F.max,q.line);const quiet=k==='calm'||k==='smooth';if(!quiet&&pleased(S)){if(!F.glad)say(S,'glad',{id:F.f.id});F.glad+=DT}if(!S.tube&&(S.phase!=='ride'||(!q.air||F.t>16)&&(quiet?F.t>7||sofar(S)<0&&F.t>2.5:F.glad>1.1||F.t>14)))drop(S,1)}
 if(S.sky==='sheep'&&S.phase==='ride'){S.paraT=(S.paraT??1)-DT;if(S.paraT<0){S.paraT=between(S,1.4,2.6);S.bits.push({k:'para',u:q.u+between(S,800,1500),y:q.y+between(S,260,420),r:56,w:between(S,0,6)})}}
 grow(S);breathe(S);
 if(!q.air&&!S.tube)q.y=height(S,q.u);
 const i=seg(S,q.u);if(S.pts[i].n>(S.at||0)&&/top|lip|roof|crumb|curl|giant/.test(S.pts[i].k)){S.at=S.pts[i].n;S.R.hills++}
 /* wind */
 if(S.L.gust||SKY[S.sky].gust){S.gustAt-=DT;if(S.gustAt<0){S.gust=between(S,2.2,3.6);S.gustAt=S.gust+between(S,3.5,8);say(S,'gust')}if(S.gust>0)S.gust-=DT;if(S.L.giant&&S.L.giant.gust&&S.big.on&&S.big.seen&&!S.big.done)S.gust=Math.max(S.gust,.4)}
 /* a wedding, now and then: one ride in five, always within eight */
 if(S.mode==='ride'&&S.phase==='ride'&&!S.wait.pair&&S.t>18){S.wait.pair=1;const B=S.B;B.best.wed=(B.best.wed||0)+1;if(S.B.rides>2&&(roll(S)<.2||B.best.wed>=8)){B.best.wed=0;const c=S.pts.find(p=>p.u>q.u+1700&&/top|lip|roof/.test(p.k));if(c)S.bits.push({k:'pair',u:c.u+30,y:c.y+80,r:80})}}
 /* the big one */
 const G=S.big;
 if(G.on&&S.phase==='ride'){
  if(!G.seen&&q.u>G.from-1500){G.seen=1;say(S,'giant')}
  if(G.ducking){G.duck=Math.max(.12,G.duck-DT*1.3);if(q.u>G.to+60){G.ducking=0;G.on=0;G.duck=1;G.seen=0;G.at=S.count+3;for(const p of S.pts)if(p.k==='giant'){p.y*=.12;p.k='top'}}}
  else if(S.land===7){if(!G.top&&q.u>=G.u){G.top=1;q.u=G.u;q.air=0;q.v=0;q.y=height(S,q.u);S.phase='top';say(S,'top')}else if(G.top&&!G.won&&q.u>G.to&&!q.air&&!S.tube&&q.u>G.to+500){G.won=1;S.phase='ebb';S.calm=0;say(S,'won')}}
  else if(!G.done&&q.u>G.to-S.L.giant.wide*.95){G.done=1;say(S,'over')}
  if(G.done&&!G.won&&q.u>G.to-160&&!q.air){G.won=1;S.phase='ebb';S.calm=0;const B=S.B;if(!B.big.includes(S.land)){B.big.push(S.land);if(S.land===B.land)B.land++;const t=THING.find(t=>t.got==='g'+S.land);if(!B.own.includes(t.id))B.own.push(t.id);S.gift=t.id}say(S,'won',{n:gain(S,80+50*S.land)})}}
 if(S.phase==='ride'&&S.mode!=='big'&&!S.race){S.left-=DT;if(S.left<=0){S.phase='ebb';S.calm=0;say(S,'ebb')}}
 else if(S.phase==='ebb'){S.calm+=DT;S.swell=1-.9*ease(S.calm/3.4);if(S.calm>3.4&&!q.air&&!S.tube){S.phase='over';S.calm=0;if(!q.air){const c=S.folk.find(f=>f.who==='cord');if(c&&c.u<q.u)S.R.pass=1;if(!S.R.falls)S.R.whole=1}judge(S)}}
 else if(S.phase==='over'){S.calm+=DT;q.v=Math.max(0,q.v-DT*160);if(S.calm>1.2&&q.v<=46||S.calm>3.5){S.phase='done';q.v=0;finish(S)}}
 if(S.phase==='ride'||S.phase==='ebb')judge(S)
};
/* the other one in a race: rides like everybody, but never gets hopelessly far away, and keeps going when nobody is looking */
const race=S=>{const R=S.race,f=R.f,q=S.me;if(S.phase!=='ride'||S.tube)return;const gap=q.u-f.u;
 if(R.first!==f.who){const want=615*f.pace*(gap>0?Math.min(1.34,1+gap/3600):Math.max(.6,1+gap/5200));f.way=(f.way??f.u)+want*DT;const d=f.way-f.u;f.u+=f.wait?want*DT:clamp(d*1.1,-700,420)*DT;if(f.wait){f.air=0;f.v=want}if(f.u>=R.to){if(!R.first)R.at=S.t;R.first=R.first||f.who;say(S,'flag',{who:f.who})}}else{f.u=Math.min(f.u,R.to+120);f.v=Math.min(f.v,40);f.vx=0}
 const lead=gap>40?1:gap<-40?-1:R.lead;if(lead!==R.lead){if(R.lead)say(S,'pass',{lead,who:f.who});R.lead=lead}
 if(q.u>=R.to&&!S.tube){const won=!R.first;R.first=R.first||'me';R.won=won;R.near=won?gap<190:S.t-R.at<.5;S.phase='ebb';S.calm=0;const B=S.B;B.raced=B.rides+1;let stripe=0;if(won){if(!B.beat.includes(f.who)){B.beat.push(f.who);stripe=1}delete B.lost[f.who]}else B.lost[f.who]=(B.lost[f.who]||0)+1;say(S,'raced',{won,who:f.who,stripe,near:R.near,n:gain(S,won?stripe?50+15*RACE.findIndex(r=>r.who===f.who):30:10)})}};
const finish=S=>{const B=S.B;B.rides++;const k=['got','line','air','hills'];S.record=[];for(const x of k){const id=x+S.land;if(S.R[x]>(B.best[id]||0)){if(B.best[id])S.record.push(x);B.best[id]=Math.round(S.R[x]*100)/100}}
 if(S.mode==='night'&&S.R.hills>B.night){B.night=S.R.hills;S.record.push('night')}
 if(S.mode==='ride')for(const i of S.watch)if(!B.dares[S.land].includes(i)){const id=S.land+'_'+i;B.tries[id]=(B.tries[id]||0)+1}
 if(S.mode==='big'&&S.land===7){B.end=1;B.at=6;if(!B.own.includes('horse'))B.own.push('horse');B.thing='horse'}else if(S.mode==='big')B.at=B.land; /* the next country, and after the seventh hill the mountain */
 say(S,'done')};
const buyHat=(B,id)=>{const h=HAT.find(h=>h.id===id);if(!h||B.hats.includes(id)||!h.got||B.d<h.got)return false;B.d-=h.got;B.hats.push(id);B.hat=id;return true};
const buy=(B,id)=>{const t=byId(id);if(B.own.includes(id)||typeof t.got!=='number'||B.d<t.got)return false;B.d-=t.got;B.own.push(id);B.thing=id;return true};
/* END SIM */

/* ---------- chalk letters: an alphabet of single strokes, 10 high */
const GL={A:[7,'M0,10L3.5,0L7,10M1.3,6.6H5.7'],B:[6,'M0,0V10M0,0C6.6,-.3 6.6,4.8 0,4.8C7.8,4.8 7.8,10.2 0,10'],C:[6.4,'M6.3,1.7C4.5,-1 0,-.5 0,5C0,10.5 4.5,11 6.4,8.3'],D:[6.6,'M0,0V10C8.8,10 8.8,0 0,0'],E:[5.3,'M5.3,0H0V10H5.3M0,4.8H4.4'],F:[5.2,'M5.2,0H0V10M0,4.8H4.3'],G:[6.8,'M6.3,1.7C4.5,-1 0,-.5 0,5C0,10.6 6.8,11.2 6.8,5.7H4.2'],H:[6.6,'M0,0V10M6.6,0V10M0,4.9H6.6'],I:[1.2,'M.6,0V10'],J:[4.4,'M4.4,0V7C4.4,10.9 0,10.9 0,7.6'],K:[6,'M0,0V10M5.8,0L.2,5.7M2.2,3.9L6.1,10'],L:[5,'M0,0V10H5'],M:[8,'M0,10L.8,0L4,6.6L7.2,0L8,10'],N:[6.8,'M0,10V0L6.8,10V0'],O:[7.2,'M3.6,0C-1.2,0 -1.2,10 3.6,10C8.4,10 8.4,0 3.6,0'],P:[5.8,'M0,10V0C7.6,-.4 7.6,5.6 0,5.4'],Q:[7.4,'M3.6,0C-1.2,0 -1.2,10 3.6,10C8.4,10 8.4,0 3.6,0M4.6,7.4L7.6,10.8'],R:[6.2,'M0,10V0C7.4,-.4 7.4,5.3 0,5.2M2.7,5.2L6.2,10'],S:[5.7,'M5.4,1.5C4,-.9 .3,-.4 .3,2.4C.3,5.4 5.7,4.4 5.7,7.4C5.7,10.7 1.2,10.9 0,8.4'],T:[6.6,'M0,0H6.6M3.3,0V10'],U:[6.6,'M0,0V6.4C0,11.2 6.6,11.2 6.6,6.4V0'],V:[6.8,'M0,0L3.4,10L6.8,0'],W:[9.4,'M0,0L2.3,10L4.7,2.4L7.1,10L9.4,0'],X:[6.2,'M0,0L6.2,10M6.2,0L0,10'],Y:[6.4,'M0,0L3.2,5L6.4,0M3.2,5V10'],Z:[6,'M0,0H6L0,10H6'],
0:[6.4,'M3.2,0C-1.1,0 -1.1,10 3.2,10C7.5,10 7.5,0 3.2,0'],1:[3.4,'M.2,2.2L2.6,0V10'],2:[5.8,'M.2,2.4C.6,-.9 5.6,-.8 5.4,2.8C5.2,5.4 1.6,7.4 0,10H5.8'],3:[5.8,'M.3,1C2.4,-.8 5.4,0 5.2,2.5C5,4.6 3.2,4.8 2,4.8C3.6,4.8 5.8,5.2 5.8,7.4C5.8,10.4 1.8,10.8 0,8.8'],4:[6.4,'M4.7,10V0L0,7H6.4'],5:[5.8,'M5.3,0H1L.5,4.5C2.6,3.2 5.8,4 5.8,6.9C5.8,10.4 1.8,10.8 0,8.8'],6:[6,'M5,.2C1.6,1.2 0,4 0,6.8C0,11 6,11 6,6.9C6,3.4 1.2,3.4 .2,6.4'],7:[5.8,'M0,0H5.8L2,10'],8:[6,'M3,4.6C-.6,4.2 -.3,0 3,0C6.3,0 6.6,4.2 3,4.6C-1,5 -1,10 3,10C7,10 7,5 3,4.6'],9:[6,'M5.8,3.6C4.8,6.6 0,6.6 0,3.1C0,-1 6,-1 6,3.2C6,6 4.4,8.8 1,9.8'],
'.':[1,'M.4,9.6L.6,9.9'],',':[1.2,'M.9,9.3L.2,11.6'],"'":[1,'M.6,-.3L.3,2.2'],'!':[1.2,'M.6,0V6.8M.6,9.6V9.9'],'?':[5,'M.1,2C.6,-.9 5,-.6 4.9,2.5C4.8,4.6 2.5,4.4 2.5,6.8M2.5,9.6V9.9'],'-':[3.6,'M0,5.4H3.6'],'+':[5.4,'M0,5.4H5.4M2.7,2.7V8.1'],':':[1,'M.5,3.4V3.7M.5,8.6V8.9'],'/':[4.4,'M4.4,-.4L0,10.6'],'(':[2.4,'M2.4,-.6C-.6,3 -.6,7.4 2.4,10.8'],')':[2.4,'M0,-.6C3,3 3,7.4 0,10.8'],'&':[7,'M7,10L1.6,3C.4,.4 4.8,-1 4.6,2C4.4,4.2 0,4.6 0,7.6C0,11 5.6,11 6.6,6'],'×':[4.4,'M0,3.4L4.4,8.4M4.4,3.4L0,8.4'],'<':[5,'M5,0L0,5L5,10'],'>':[5,'M0,0L5,5L0,10'],'✓':[7.5,'M0,5.5L2.6,9L7,.5'],' ':[3.4,'']};
const GP={};for(const k in GL)GP[k]=new Path2D(GL[k][1]);
const isLow=c=>c>='a'&&c<='z';
const wide=(t,s)=>{let x=0;for(const c of t){const G=GL[c.toUpperCase()]||GL['?'];x+=(G[0]*(isLow(c)?.8:1)+2.3)*s/10}return x-(t?.23*s:0)};
/* y is the baseline */
const chalk=(g,t,x,y,s,col,al,w)=>{t=String(t);if(al==='c')x-=wide(t,s)/2;else if(al==='r')x-=wide(t,s);g.save();g.strokeStyle=col||'#f4f1e8';g.lineCap='round';g.lineJoin='round';let i=0;
 for(const c of t){const C=c.toUpperCase(),G=GL[C]||GL['?'],k=(isLow(c)?.8:1)*s/10,h=((i*37+C.charCodeAt(0)*13)%7-3)/3;g.save();g.translate(x,y-10*k+h*s*.012);g.rotate(h*.018);g.scale(k,k);g.lineWidth=(w||1.35)*(isLow(c)?1.16:1);g.stroke(GP[C]||GP['?']);g.restore();x+=(G[0]*(isLow(c)?.8:1)+2.3)*s/10;i++}
 g.restore()};
const wrap=(t,s,W)=>{const o=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(l&&wide(n,s)>W){o.push(l);l=w}else l=n}if(l)o.push(l);return o};
const chalks=(g,t,x,y,s,W,col,al,lh)=>{for(const l of wrap(t,s,W)){chalk(g,l,x,y,s,col,al);y+=s*(lh||1.5)}return y};

/* ---------- drawing tools */
const TAU=Math.PI*2,INK='#f4f1e8',BLACK='#121316';
const mk=(w,h,k)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k);return[c,g]};
const hash=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return((n^n>>>15)>>>0)/4294967296};
const P2={};const pa=d=>P2[d]||(P2[d]=new Path2D(d));
/* fill with coloured chalk, then a pale outline */
const ch=(g,d,f,s,w)=>{const p=typeof d==='string'?pa(d):d;if(f){g.fillStyle=BLACK;g.fill(p);g.globalAlpha*=.88;g.fillStyle=f;g.fill(p);g.globalAlpha/=.88}if(s!==0){g.strokeStyle=s||INK;g.lineWidth=w||2;g.stroke(p)}};
const dot=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const ln=(g,x0,y0,x1,y1,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
const mixc=(a,b,t)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};

/* the look of each country: a = its line, b = second colour, s = the sky's chalk, n = night or storm */
/* t, h: the sky at the top and low down; e: the inside of the ground */
const TONE=[{a:'#a6dd7f',b:'#f6e37a',s:'#8fc7e8',t:'#0d2230',h:'#2f7584',e:'#10201a'},{a:'#c9a2f2',b:'#93cf74',s:'#f0a6b8',t:'#24112e',h:'#8c3f66',e:'#1d1226'},{a:'#f5c46c',b:'#f08f5a',s:'#f3d9a0',t:'#2e1614',h:'#b8683a',e:'#25160f'},{a:'#f29c90',b:'#7fd3dc',s:'#e8c6a0',t:'#1a1c38',h:'#96506a',e:'#1f1519'},{a:'#f1d257',b:'#86aee0',s:'#a8c8f0',t:'#0c1e46',h:'#3f78b4',e:'#1e1a0e'},{a:'#cdeaff',b:'#8fb4ff',s:'#e4eeff',t:'#1c3350',h:'#86a8cc',e:'#121e2e'},{a:'#efc9f6',b:'#a8ecd8',s:'#ffd6b8',t:'#2c1a48',h:'#d07f92',e:'#1f1730'},{a:'#f4f1e8',b:'#f5c46c',s:'#c8c4d8',t:'#15151f',h:'#5a5478',e:'#17161c'}];

/* ---------- things to ride. 0,0 is where it touches the hill; feet stand at -STAND */
const STAND={door:11,tray:9,board:27,bath:15,brolly:18,bed:23,rocker:26,pew:24,table:29,sofa:26,gate:11,piano:43,spoon:10,moon:17,horse:41};
const DRAWN={
 door(g){ch(g,'M-50,-3L42,-3L54,-15L-38,-15Z','#d8553f');ch(g,'M-50,-3L42,-3L42,3L-50,3Z','#a83c2c');ch(g,'M-38,-6L-10,-6L-2,-12L-29,-12Z',null,'#ffd9c8',1.4);ch(g,'M0,-6L30,-6L37,-12L8,-12Z',null,'#ffd9c8',1.4);dot(g,40,-9,2.6,'#ffe07a')},
 tray(g){ch(g,'M-38,-6C-20,2 20,2 38,-6C20,-15 -20,-15 -38,-6Z','#7fc4d8');ch(g,'M-29,-6.5C-14,-2 14,-2 29,-6.5C14,-12 -14,-12 -29,-6.5Z',null,'#e8fbff',1.3);ch(g,'M-38,-6C-48,-14 -46,-2 -36,-4M38,-6C48,-14 46,-2 36,-4',null,INK,2.4)},
 board(g){ln(g,-26,-22,14,0,'#c9c4b6',3);ln(g,24,-22,-18,0,'#c9c4b6',3);ch(g,'M-58,-24C-40,-32 40,-34 62,-26C44,-18 -40,-18 -58,-24Z','#9db7ec');for(let i=-4;i<5;i++)dot(g,i*11,-26+(i&1)*2,1.7,'#fff')},
 bath(g){ch(g,'M-50,-40C-50,-6 -36,-2 -20,-2L26,-2C42,-2 50,-12 52,-36Z','#e9edf2');ch(g,'M-56,-41C-54,-46 54,-43 58,-37',null,INK,4);ln(g,-30,-2,-35,5,'#e6b95a',4);ln(g,30,-2,35,5,'#e6b95a',4);ch(g,'M46,-40C46,-54 36,-54 36,-46',null,'#e6b95a',3.4);for(const[x,y,r]of[[-34,-44,7],[-22,-47,6],[18,-46,6],[29,-44,5]]){dot(g,x,y,r,'#121316');dot(g,x,y,r-.8,'#cfe9f6')}},
 brolly(g){ch(g,'M-52,-30C-40,6 40,6 52,-30C44,-24 36,-24 28,-29C18,-22 8,-22 0,-28C-8,-22 -18,-22 -28,-29C-36,-24 -44,-24 -52,-30Z','#8b6bd6');ch(g,'M-28,-29C-22,-10 -12,-2 0,0C12,-2 22,-10 28,-29M0,-28V0',null,'#dccfff',1.4);ln(g,0,0,0,7,INK,3)},
 bed(g){ch(g,'M-52,-2C-56,-2 -56,-20 -52,-20L48,-20C54,-20 54,-2 48,-2Z','#f0d9d2');ch(g,'M-52,-20L-40,-27L58,-27L50,-20Z','#fff4ee');for(let i=-4;i<5;i++)ln(g,i*11,-19,i*11,-3,'#e08f8f',1.6);ch(g,'M34,-27C34,-36 58,-36 57,-27Z','#ffffff')},
 rocker(g){ch(g,'M-44,-8C-20,6 20,6 46,-10',null,'#d99a5b',5);ln(g,-24,-2,-22,-26,'#d99a5b',4);ln(g,24,-2,20,-26,'#d99a5b',4);ch(g,'M-30,-30L28,-30L28,-24L-30,-24Z','#d99a5b');for(let i=0;i<4;i++)ln(g,-30-i*2.4,-30-i*9,-28-i*2.6,-60,'#d99a5b',3);ch(g,'M-28,-28L-40,-64',null,'#d99a5b',5);ch(g,'M-42,-64L-32,-66',null,INK,3)},
 pew(g){ch(g,'M-62,-24L58,-24L58,-18L-62,-18Z','#b88a5a');ch(g,'M-62,-46L-56,-46L-54,2L-62,2Z','#93683f');ch(g,'M52,-34L58,-34L60,2L52,2Z','#93683f');ch(g,'M-56,-44L52,-40L52,-34L-56,-38Z','#b88a5a');ln(g,-58,-44,-58,-56,INK,2.4);ln(g,-62,-52,-54,-52,INK,2.4)},
 table(g){ln(g,-40,-24,-44,2,'#c98d55',4.5);ln(g,42,-24,46,2,'#c98d55',4.5);ch(g,'M-54,-24L48,-24L60,-33L-42,-33Z','#fff');ch(g,'M-54,-24L48,-24L48,-14L38,-9L28,-15L18,-9L8,-15L-2,-9L-12,-15L-22,-9L-32,-15L-42,-9L-54,-15Z','#fff');g.globalAlpha*=.8;for(let i=0;i<9;i++)ln(g,-49+i*11.5,-24,-51+i*11.5,-13,'#e0605a',2.6);for(let i=0;i<9;i++)ln(g,-46+i*11,-25,-36+i*11,-32.5,'#e0605a',2);g.globalAlpha/=.8},
 sofa(g){ch(g,'M-56,-40C-70,-40 -68,-2 -56,-2L54,-2C66,-2 68,-34 54,-34C46,-34 46,-24 46,-22L-46,-22C-46,-28 -46,-40 -56,-40Z','#5fb08a');ch(g,'M-46,-22L-46,-30C-20,-34 20,-34 46,-30L46,-22Z','#7fcfa6');ln(g,0,-22,0,-32,'#e3fff0',1.6);ln(g,-48,-1,-50,5,'#d99a5b',4);ln(g,48,-1,50,5,'#d99a5b',4)},
 gate(g){for(let i=0;i<5;i++)ch(g,`M${-54+i*2.4},${-1-i*3.4}L${46+i*2.4},${-1-i*3.4}`,null,i%2?'#e8e2d0':'#cfc6ac',3);ln(g,-54,1,-42,-16,INK,4);ln(g,46,1,58,-16,INK,4);ln(g,-48,-3,50,-14,'#e8e2d0',2.4)},
 piano(g){ch(g,'M-46,-42L46,-42L46,-2L-46,-2Z','#5b4a8a');ch(g,'M-50,-46L50,-46L50,-41L-50,-41Z','#7a68b4');ch(g,'M-46,-25L52,-25L52,-17L-46,-17Z','#fff');for(let i=0;i<13;i++)if(i%7!==2&&i%7!==6)ln(g,-39+i*7,-25,-39+i*7,-21,'#121316',3.4);for(let i=1;i<14;i++)ln(g,-46+i*7,-25,-46+i*7,-17,'#8a8a94',.8);dot(g,-36,3,4,'#e6b95a');dot(g,36,3,4,'#e6b95a')},
 horse(g){g.save();g.scale(.72,.72);running(g,clock*11,{run:1});g.restore()},
 spoon(g){ch(g,'M-64,-12C-40,-10 -20,-8 0,-6',null,INK,5.5);ch(g,'M-4,-7C10,-18 50,-18 58,-8C48,4 8,4 -4,-7Z','#c8d2de');ch(g,'M8,-8C20,-13 42,-13 50,-8',null,'#fff',2);dot(g,-65,-12,4,INK)},
 moon(g){ch(g,'M-52,-26C-46,10 46,10 52,-26C34,-8 -34,-8 -52,-26Z','#f8e79a');dot(g,-20,-7,3.4,'#d8bf5e');dot(g,12,-5,4.4,'#d8bf5e');dot(g,30,-11,2.4,'#d8bf5e')}
};
/* ---------- people. p: c crouch 0..1, l and r arm angles (0 out to the side, + up), lean, eyes, mouth. Feet at 0,0, about 64 high */
const LOOK={
 me:{coat:'#ef6a3c',leg:'#5b7fc4',skin:'#f2c39a',hat:'bob',hc:'#f7d154',scarf:'#ea4a5a'},
 oram:{coat:'#4d78c8',leg:'#39507f',skin:'#c98a5e',hat:'post',hc:'#4d78c8',tash:'#f4f1e8',bag:1},
 fen:{coat:'#59b08a',leg:'#7a5a94',skin:'#f0c8a8',hat:'bun',hc:'#dcdce4',spec:1,skirt:1},
 cord:{coat:'#f4f1e8',leg:'#d9b24a',skin:'#f3cfa8',hat:'tail',hc:'#e8b84a',smug:1},
 plum:{coat:'#5a4a78',leg:'#3e3654',skin:'#efb79a',hat:'bald',hc:'#efe9dc',collar:1,fat:1.25},
 meg:{coat:'#e2b33e',leg:'#c4553f',skin:'#8f5b3e',hat:'curl',hc:'#4a3a58',fat:1.35},
 tolly:{coat:'#a07850',leg:'#6a5a4a',skin:'#f0c8a8',hat:'cap',hc:'#8a6a48',tash:'#f4f1e8',nap:1},
 odd:{coat:'#dfe6f4',leg:'#aab4d0',skin:'#cfe4c4',hat:'bowl',hc:'#e4f0ff'}
};
const person=(g,L,p,t)=>{
 const c=p.c||0,f=L.fat||1,hip=-24+c*11,top=-46+c*17,ln2=p.lean||0,X=ln2*14;g.lineCap='round';g.lineJoin='round';
 const leg=(x,k)=>{g.beginPath();g.moveTo(X*.3+x*.5,hip);g.quadraticCurveTo(x+6+c*8*k,hip/2+1,x,-2);g.stroke()};
 g.strokeStyle=INK;g.lineWidth=9;leg(-8,1);leg(8,1.2);g.strokeStyle=L.leg;g.lineWidth=6.4;leg(-8,1);leg(8,1.2);
 g.strokeStyle=INK;g.lineWidth=5.4;g.beginPath();g.moveTo(-11,-2);g.lineTo(-3,-2);g.moveTo(5,-2);g.lineTo(13,-2);g.stroke();
 const arm=(a,s)=>{const sx=X+s*9*f,sy=top+7,ex=sx+Math.cos(a)*10*s,ey=sy-Math.sin(a)*10,hx=sx+Math.cos(a+.35)*21*s,hy=sy-Math.sin(a+.35)*21;for(const[w,k]of[[8.6,INK],[6,L.coat]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(ex,ey,hx,hy);g.stroke()}dot(g,hx,hy,4,INK);dot(g,hx,hy,3,L.skin)};
 arm(p.l??.2,-1);
 if(L.scarf&&p.wind!==undefined){const w=p.wind,n=6;g.beginPath();g.moveTo(X-3,top+1);for(let i=1;i<=n;i++)g.lineTo(X-3-i*(4+w*5),top+1+Math.sin(t*11-i*1.1)*(1.4+i*.5)+(1-w)*i*4.4);g.strokeStyle=INK;g.lineWidth=8;g.stroke();const SC=L.scarf;if(typeof SC==='string'){g.strokeStyle=SC;g.lineWidth=5.4;g.stroke()}else{g.lineWidth=5.4;const at=i=>i?[X-3-i*(4+w*5),top+1+Math.sin(t*11-i*1.1)*(1.4+i*.5)+(1-w)*i*4.4]:[X-3,top+1],m=Math.max(6,SC.length);for(let j=0;j<m;j++){g.strokeStyle=SC[j%SC.length];g.beginPath();for(const u of[j/m*n,(j+.5)/m*n,(j+1)/m*n]){const a=Math.floor(Math.min(u,n-.001)),f=u-a,p0=at(a),p1=at(a+1);g.lineTo(p0[0]+(p1[0]-p0[0])*f,p0[1]+(p1[1]-p0[1])*f)}g.lineCap=j===m-1?'round':'butt';g.stroke()}g.lineCap='round'}}
 g.beginPath();g.moveTo(X-8*f,top);g.quadraticCurveTo(X-11*f,(top+hip)/2,(L.skirt?-15:-11*f)+X*.3,hip+5);g.lineTo((L.skirt?15:11*f)+X*.3,hip+5);g.quadraticCurveTo(X+11*f,(top+hip)/2,X+8*f,top);g.closePath();
 g.fillStyle=BLACK;g.fill();g.fillStyle=L.coat;g.fill();g.strokeStyle=INK;g.lineWidth=1.8;g.stroke();
 if(!L.collar)for(let i=0;i<2;i++)dot(g,X*(.8-i*.2)+1,top+9+i*7,1.5,INK);else ln(g,X-4,top+2,X+4,top+2,'#fff',4);
 if(L.bag){ln(g,X-8,top+2,X+9,hip-2,'#d9a55a',2.6);ch(g,`M${X+4},${hip-5}h12v11h-12z`,'#d9a55a',INK,1.4)}
 arm(p.r??.2,1);
 g.save();g.translate(X*1.35+1,top-10);g.rotate(ln2*.25+(p.tilt||0));
 const H=L.hat,hc=L.hc;
 if(H==='curl'){for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);dot(g,Math.cos(a)*11,Math.sin(a)*10-1,6.4,INK)}for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);dot(g,Math.cos(a)*11,Math.sin(a)*10-1,5,hc)}}
 if(H==='tail'){ch(g,`M-7,-7C-24,-12 -30,${2+Math.sin(t*9)*4} -38,${-2+Math.sin(t*9+1)*5}C-28,8 -16,4 -8,2Z`,hc,INK,1.6)}
 dot(g,0,0,12.4,INK);dot(g,0,0,11,L.skin);
 if(HATD[H]){if(L===undefined||L.scarf)ch(g,'M-11,-1C-15,6 -14,10 -11,12M-11,-2C-9,-10 8,-12 11,-5',null,'#8a5a34',3.4);HATD[H](g,t)}
 else if(H==='chef'){ch(g,'M-10,-5V-14C-20,-18 -14,-30 -5,-26C0,-33 10,-31 10,-25C19,-26 19,-15 11,-13V-5Q0,-9 -10,-5Z','#fff',INK,1.7)}
 else if(H==='bob'){ch(g,'M-12,-3C-13,-17 13,-17 12,-3C6,-7 -6,-7 -12,-3Z',hc,INK,1.7);dot(g,-2,-17,5.4,INK);dot(g,-2,-17,4,'#fff')}
 else if(H==='post'||H==='cap'){ch(g,'M-12,-4C-13,-16 12,-17 12,-5Z',hc,INK,1.7);ch(g,'M8,-6C16,-7 19,-4 18,-2L8,-3Z',hc,INK,1.5)}
 else if(H==='bun'){ch(g,'M-12,0C-14,-16 13,-17 12,-4C4,-9 -4,-8 -12,0Z',hc,INK,1.5);dot(g,-6,-15,6.4,INK);dot(g,-6,-15,5,hc);ln(g,-14,-20,3,-11,'#e0605a',2)}
 else if(H==='tail')ch(g,'M-12,2C-14,-16 13,-17 12,-5C4,-9 -5,-8 -12,2Z',hc,INK,1.5);
 else if(H==='bald')ch(g,'M-12,4C-16,-4 -10,-6 -9,-2M12,2C14,-4 11,-6 9,-3',null,hc,4);
 else if(H==='bowl'){g.globalAlpha*=.35;dot(g,0,-2,17,'#cfe9ff');g.globalAlpha/=.35;g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.arc(0,-2,17,0,TAU);g.stroke()}
 /* face, looking right */
 const e=L.nap?'shut':p.eyes||'open',D='#1b1c22';g.strokeStyle=D;g.lineWidth=1.9;
 if(e==='shut'){g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(1.5,2.4,4,0);g.moveTo(6,0);g.quadraticCurveTo(8,2.4,10,0);g.stroke()}
 else if(e==='wide'){for(const x of[2,8]){dot(g,x,-1,3.3,'#fff');dot(g,x+.8,-1,1.7,D)}}
 else if(e==='happy'){g.beginPath();g.moveTo(-.5,1);g.quadraticCurveTo(1.7,-2.6,4,1);g.moveTo(6,1);g.quadraticCurveTo(8,-2.6,10,1);g.stroke()}
 else if(e==='cross'){for(const x of[2,8]){g.beginPath();g.moveTo(x-2,-2.4);g.lineTo(x+2,1.6);g.moveTo(x+2,-2.4);g.lineTo(x-2,1.6);g.stroke()}}
 else{dot(g,2,-.6,1.9,D);dot(g,8,-.6,1.9,D)}
 g.globalAlpha*=.5;dot(g,-1.5,4,2.4,'#e8756a');dot(g,9.4,4,2,'#e8756a');g.globalAlpha/=.5;
 if(L.spec){g.strokeStyle=INK;g.lineWidth=1.5;for(const x of[2,8.6]){g.beginPath();g.arc(x,-.6,3.6,0,TAU);g.stroke()}}
 if(L.tash)ch(g,'M4.5,3.6C0,2.4 -3,5 -4,6.4C0,7.6 3,6.6 4.8,5C7,6.6 10,7 12,5.6C10.6,3.4 7,2.6 4.5,3.6Z',L.tash,0);
 else{const m=L.smug?'smug':p.mouth||'smile';g.strokeStyle=D;g.lineWidth=1.7;g.beginPath();
  if(m==='open'){g.fillStyle='#7a2430';g.arc(5,5.2,3,0,TAU);g.fill()}else if(m==='grin'){g.fillStyle='#fff';g.moveTo(1,3.6);g.lineTo(9,3.6);g.quadraticCurveTo(5,10,1,3.6);g.fill();g.stroke()}
  else if(m==='flat'){g.moveTo(2.6,5.4);g.lineTo(7.4,5.4);g.stroke()}else if(m==='smug'){g.moveTo(3,5.4);g.quadraticCurveTo(7,6.6,9,3.4);g.stroke()}
  else{g.moveTo(2,4.2);g.quadraticCurveTo(5,7.4,8,4.2);g.stroke()}}
 if(p.petals){for(let i=0;i<5;i++){const a=hash(i*7+3)*TAU,r=4+hash(i+40)*6;flower(g,Math.cos(a)*r+2,Math.sin(a)*r,3.4)}}
 g.restore()};
const flower=(g,x,y,r)=>{g.fillStyle='#fdfaf0';for(let i=0;i<7;i++){const a=i/7*TAU;g.beginPath();g.ellipse(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.46,r*.27,a,0,TAU);g.fill()}dot(g,x,y,r*.34,'#f6c93e')};

/* ---------- things that live on the hills */
const sheep=(g,t,hit)=>{const b=Math.sin(t*3)*1;g.strokeStyle=INK;g.lineWidth=3;for(const x of[-10,-4,6,11]){g.beginPath();g.moveTo(x,-10);g.lineTo(x,0);g.stroke()}g.fillStyle=INK;for(const[x,y,r]of[[-12,-18,9],[-4,-24,10],[7,-23,10],[13,-17,8],[0,-15,11]]){dot(g,x,y+b*.4,r,INK)}g.strokeStyle='#b9b6ac';g.lineWidth=1.6;for(const[x,y]of[[-10,-20],[0,-24],[7,-18],[-3,-14]]){g.beginPath();g.arc(x,y,4,.4,4);g.stroke()}ch(g,`M-16,${-26+b}C-28,${-28+b} -30,${-14+b} -21,${-12+b}C-15,${-12+b} -14,${-20+b} -16,${-26+b}Z`,'#2a2a32',INK,1.4);dot(g,-23,-20+b,1.8,INK);if(hit)dot(g,-26,-14+b,2.4,'#e8756a');ch(g,`M-15,${-25+b}l7,-1l-5,5z`,'#2a2a32',INK,1.2)};
const church=(g,ring,t)=>{ch(g,'M-34,2L-34,-34L-8,-34L-8,2Z','#4a4c58');ch(g,'M-38,-32L-22,-50L-4,-32Z','#c4705a');ch(g,'M-8,2L-8,-66L18,-66L18,2Z','#5a5c6a');ch(g,'M-12,-66L5,-108L22,-66Z','#c4705a');ch(g,'M-3,-62h16v20h-16z','#121316');g.save();g.translate(5,-61);g.rotate(ring>0?Math.sin(t*17)*.7*ring:0);ch(g,'M-6,14C-4,8 -5,3 0,2C5,3 4,8 6,14Z','#f6c93e',INK,1.5);dot(g,0,16,2.2,INK);g.restore();ln(g,5,-108,5,-122,INK,2.2);ln(g,0,-116,10,-116,INK,2.2);ch(g,'M-26,-20h8v10h-8z','#f6e37a',INK,1.2);ch(g,'M0,2v-14c2,-6 8,-6 10,0v14z','#8a5a3c',INK,1.4)};
const kite=(g,t,c)=>{g.save();g.rotate(Math.sin(t*2)*.2);ch(g,'M0,-34L22,0L0,34L-22,0Z',c||'#ef6a8c');ln(g,0,-34,0,34,INK,1.5);ln(g,-22,0,22,0,INK,1.5);dot(g,-6,-6,2.4,BLACK);dot(g,7,-6,2.4,BLACK);ch(g,'M-6,5Q1,12 8,5',null,BLACK,2);g.beginPath();g.moveTo(0,34);for(let i=1;i<7;i++)g.lineTo(Math.sin(t*5-i)*7,34+i*8);g.strokeStyle=INK;g.lineWidth=1.8;g.stroke();for(let i=2;i<7;i+=2)ch(g,`M${Math.sin(t*5-i)*7-5},${31+i*8}l10,6m0,-6l-10,6`,null,'#f6e37a',2.4);g.restore()};
const goose=(g,t)=>{const w=Math.sin(t*9)*12;ch(g,'M-16,2C-8,-6 6,-6 12,0C18,-6 20,-12 26,-12C30,-12 30,-8 25,-7C22,2 10,9 -6,7Z','#f4f1e8',INK,1.4);ch(g,`M-4,-2L-10,${-6-w}L8,-1Z`,'#d8d4c8',INK,1.6);dot(g,26,-9.6,1.2,BLACK);ln(g,29,-9,34,-8,'#f09a4a',3)};
const couple=(g,t)=>{ /* a bride and groom on a bed with ribbons */
 ch(g,'M-56,-2L-56,-26L56,-26L56,-2Z','#fff');for(let i=-4;i<5;i++)dot(g,i*12,-13+(i&1)*5,3,'#ef9ab8');ln(g,-58,4,-58,-52,INK,4);ln(g,58,4,58,-40,INK,4);for(let i=0;i<3;i++)ch(g,`M-58,${-48+i*7}q-16,${Math.sin(t*7+i)*7} -34,${4+i*5}`,null,['#ef6a8c','#f6e37a','#7fd3dc'][i],3);
 g.save();g.translate(-15,-24);person(g,{coat:'#fff',leg:'#fff',skin:'#a86e4a',hat:'curl',hc:'#3e3048',skirt:1},{r:1.9+Math.sin(t*6)*.3,l:.2,eyes:'happy',mouth:'grin'},t);flower(g,24,-62,8);g.restore();g.save();g.translate(17,-24);person(g,{coat:'#2f3344',leg:'#2f3344',skin:'#f2c39a',hat:'bald',hc:'#d98a4a',collar:1},{r:1.2+Math.sin(t*6+1)*.4,l:.4,eyes:'happy',mouth:'grin'},t);g.restore()};
/* small houses, trees and so on that stand on the grass, one kind for each country. h: 0..1 */
const STAND_ON=[
 (g,h)=>{if(h<.45){for(let i=0;i<4;i++)ln(g,i*20-30,2,i*20-30,-15,INK,2.2);ln(g,-34,-12,34,-12,INK,1.8);ln(g,-34,-6,34,-6,INK,1.8)}else if(h<.8){ln(g,0,2,0,-22,'#c99a6a',4);for(const[x,y,r]of[[-9,-30,11],[8,-32,12],[0,-42,11]]){dot(g,x,y,r+1.4,INK);dot(g,x,y,r,'#5f9a4e')}}else{ch(g,'M-22,2V-20H22V2Z','#cfc6ac');ch(g,'M-27,-19L0,-38L27,-19Z','#c4705a');ch(g,'M-5,2v-12h10v12z','#5a4a3a',INK,1.3);dot(g,-13,-10,3,'#f6e37a')}},
 (g,h)=>{for(let i=-1;i<2;i++){ln(g,i*24,2,i*24,-28,'#c99a6a',3);dot(g,i*24+5,-22,5,'#6fae58');dot(g,i*24-5,-25,4.4,'#6fae58');if(h>.3)for(const[x,y]of[[2,-13],[6,-13],[4,-9]])dot(g,i*24+x,y,2.6,'#c9a2f2')}ln(g,-34,-20,34,-20,INK,1.2)},
 (g,h)=>{if(h<.6)for(let i=-2;i<3;i++)ch(g,`M${i*4},2Q${i*5},-12 ${i*9},-18`,null,'#d8c27a',2);else{ch(g,'M-4,2C-6,-14 -5,-30 0,-34C5,-30 6,-14 4,2Z','#6f9a5e');ch(g,'M4,-12C14,-12 14,-20 13,-25M-4,-8C-13,-8 -13,-15 -12,-19',null,'#6f9a5e',6)}},
 (g,h)=>{const H=30+h*26,c=['#d98a78','#7fa8b8','#d8b46a','#a88ab8'][Math.floor(h*37)%4];ch(g,`M-24,2V${-H}H24V2Z`,c);ch(g,`M-29,${-H}L0,${-H-20}L29,${-H}Z`,'#6a4a58');ch(g,`M10,${-H-10}v-16h8v22z`,'#8a5a50',INK,1.4);for(let y=-H+8;y<-14;y+=15)for(const x of[-15,5])ch(g,`M${x},${y}h9v9h-9z`,(x+y+Math.floor(h*90))%3?'#f6e37a':'#2a2c38',INK,1);ch(g,'M-5,2v-12h9v12z','#3a2c34',INK,1.2)},
 (g,h,t)=>{for(let i=-4;i<5;i++){const s=Math.sin(t*2.4+i*.5+h*9)*6+5;ch(g,'M'+i*8+',2Q'+(i*8+s*.3)+',-16 '+(i*8+s)+',-30',null,'#e0bd4a',2);ln(g,i*8+s*.8,-24,i*8+s*1.3,-37,'#f6dc78',4)}},
 (g,h)=>{const s=.8+h*.7;g.scale(s,s);ln(g,0,2,0,-6,'#a07850',4);for(let i=0;i<3;i++)ch(g,`M${-17+i*4},${-5-i*13}L0,${-24-i*13}L${17-i*4},${-5-i*13}Z`,'#4f7f7a');ch(g,'M-7,-38L0,-50L7,-38Q0,-34 -7,-38Z','#fff',0)},
 (g,h,t)=>{g.strokeStyle='#ffe6f6';g.lineWidth=2.4;g.beginPath();g.arc(-10,-3,9,2.6,6.6);g.moveTo(16,-4);g.arc(6,-6,11,3.2,6.6);g.moveTo(26,0);g.arc(18,-1,8,3.6,7);g.stroke();if(h>.82){ln(g,0,-14,0,-34,INK,2);ch(g,'M0,-34l15,5l-15,5z','#a8ecd8',INK,1.3)}},
 (g,h)=>{if(h<.5)ch(g,'M-14,2L-9,-13L3,-17L13,-6L15,2Z','#6a6a78');else{ln(g,0,2,0,-16,'#a07850',3);ch(g,'M-12,-12L0,-38L12,-12Z','#54606e')}}
];
/* the chalk horse on the mountain, seven strokes, one for each hill with a name. Box 200 by 110 */
const HORSE=['M6,70C16,48 40,40 62,47C86,54 106,50 126,38','M56,50C52,66 40,74 26,90M68,54C70,72 62,84 64,102','M66,66C84,74 104,71 119,59','M119,56C126,72 140,74 152,86M110,64C113,80 124,84 121,102','M126,38C134,24 144,14 158,11M131,30L121,22M137,22L128,13M145,16L138,6','M158,11C168,14 178,24 186,33C180,39 170,35 162,30C152,34 144,44 137,56','M160,11L161,2L167,13M168,20.5V20.6'];
/* the same horse, up and running. a: where it is in its stride; up: 0 lying in the hillside, 1 standing */
const running=(g,a,o={})=>{const s=Math.sin,b=o.run?s(a*2)*4:0,L=(x,y,f,d)=>{const k=o.run?s(a+f)*.8:s(f)*.08,kx=x+Math.sin(k)*20*d,ky=y+Math.cos(k)*18,k2=k-(o.run?.55+.5*s(a+f+1.6):.05),fx=kx+Math.sin(k2)*21,fy=ky+Math.cos(k2)*20;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(kx,ky,fx,fy);g.stroke()};
 g.save();g.translate(0,b);g.strokeStyle='#fffdf4';g.lineCap='round';g.lineJoin='round';g.lineWidth=7;L(-34,-52,0,1);L(-26,-50,.9,1);L(32,-50,2.6,1);L(40,-52,3.4,1);g.lineWidth=9;
 g.stroke(pa('M-42,-56C-30,-68 0,-62 34,-66C46,-70 56,-86 66,-98C76,-96 84,-86 92,-78C86,-72 76,-76 70,-80C62,-74 54,-62 44,-52C20,-44 -10,-46 -36,-50'));
 g.lineWidth=5;g.beginPath();g.moveTo(-42,-56);g.bezierCurveTo(-58,-66+s(a*2)*6,-70,-52+s(a*2+1)*8,-84,-58+s(a*2+2)*9);g.stroke();for(let i=0;i<4;i++){g.beginPath();g.moveTo(40+i*7,-72-i*8);g.lineTo(28+i*7,-80-i*8+s(a*2+i)*3);g.stroke()}g.beginPath();g.moveTo(66,-98);g.lineTo(66,-110);g.lineTo(73,-97);g.stroke();dot(g,77,-88,3.2,o.shut?'#fffdf4':'#121316');if(!o.shut)dot(g,77.8,-88.8,1.2,'#fff');g.restore()};
/* ---------- what lives under the hills: three small scenes for each country, in a hollow about 150 wide. t: the clock, h: 0..1 */
const HOLE='#08090c',hollow=(g,w,h,c)=>{g.fillStyle=HOLE;g.beginPath();g.moveTo(-w,h*.4);g.bezierCurveTo(-w*1.08,-h*.9,-w*.4,-h*1.15,0,-h);g.bezierCurveTo(w*.5,-h*1.15,w*1.1,-h*.7,w,h*.4);g.bezierCurveTo(w*.95,h*.75,-w*.95,h*.75,-w,h*.4);g.fill();g.strokeStyle=c;g.lineWidth=2;g.stroke()};
const lamp=(g,x,y,t,c)=>{const a=.15+.03*Math.sin(t*7+x);g.globalAlpha*=a;dot(g,x,y,30,c||'#ffd98a');g.globalAlpha/=a;dot(g,x,y,4.5,c||'#ffe9a8')};
const ears=(g,x,y,k,c,t)=>{g.save();g.translate(x,y);g.scale(k,k);ch(g,'M-7,-8C-12,-26 -5,-28 -3,-10M7,-8C12,-26 5,-28 3,-10',c,INK,1.6);ch(g,'M-11,0C-11,-14 11,-14 11,0C11,9 -11,9 -11,0Z',c,INK,1.6);dot(g,-4,-2,1.6,BLACK);dot(g,4,-2,1.6,BLACK);ch(g,'M-2,3L2,3L0,5Z','#e8756a',0);ch(g,'M-10,8C-13,24 13,24 10,8Z',c,INK,1.6);g.restore()};
const shut=(g,x,y,w)=>{g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+w*.9,x+w,y);g.strokeStyle=BLACK;g.lineWidth=1.7;g.stroke()};
const snore=(g,x,y,t)=>{for(let i=0;i<2;i++){const u=(t*.35+i/2)%1;g.globalAlpha=(1-u)*.9;chalk(g,'z',x+u*14,y-u*22,8+u*6,INK)}g.globalAlpha=1};
const UNDER=[
 [(g,t)=>{hollow(g,84,42,'#7fa06a');lamp(g,0,-28,t);ln(g,0,-42,0,-32,INK,1.4);ears(g,-44,2+Math.sin(t*3),1,'#cdb89a');ears(g,44,2+Math.sin(t*3+2),1,'#e8e2d6');ears(g,-18,9,.62,'#e8e2d6');ch(g,'M-26,10H28L24,16H-22Z','#a87850',INK,1.6);ln(g,0,16,0,24,INK,2.4);ch(g,'M4,9q0,-10 9,-9q8,0 7,9z','#7fc4d8',INK,1.3);ch(g,'M20,3q6,-2 7,-6',null,INK,1.5);for(let i=0;i<2;i++){const u=(t*.6+i*.5)%1;g.globalAlpha=1-u;dot(g,26+Math.sin(u*6)*2,-4-u*14,1.8,INK)}g.globalAlpha=1},
  (g,t)=>{const d=Math.sin(t*6);ch(g,'M-90,14C-50,24 -20,20 6,16C36,10 34,-26 2,-26C-26,-26 -60,-10 -90,-12Z',HOLE,'#7fa06a',2);g.globalAlpha=.2;ch(g,'M14,-12L74,-34L74,20Z','#ffe9a8',0);g.globalAlpha=1;ch(g,'M-34,12C-36,-18 14,-20 18,2C19,12 6,15 -34,12Z','#6a5a62',INK,1.7);ch(g,'M16,-2C26,-2 26,6 17,6Z','#f0a6a0',INK,1.4);dot(g,8,-5,1.6,INK);ch(g,'M0,-14h13v5h-13z','#f6c93e',INK,1.3);dot(g,14,-12,3.4,'#fff6cf');for(const s of[0,1]){g.save();g.translate(12,8);g.rotate((s?d:-d)*.5);ch(g,'M0,-3L16,-5L19,0L16,5L0,3Z','#f0a6a0',INK,1.3);g.restore()}for(let i=0;i<5;i++){const u=(t*1.4+i/5)%1;g.globalAlpha=1-u;dot(g,26-u*34,-4-Math.sin(u*3)*22-i*2,2.2,'#b59a78')}g.globalAlpha=1},
  (g,t)=>{g.strokeStyle='#8f7a5a';g.lineWidth=3;g.stroke(pa('M-60,-46C-50,-20 -62,0 -44,22M-50,-16C-36,-10 -30,2 -32,16M50,-44C44,-22 58,-6 48,20M50,-8C36,-2 34,12 40,24'));const w=Math.sin(t*2)*3;ch(g,`M-20,20C-22,-8 -6,${-10+w} -2,6C2,20 12,20 14,${2-w}`,null,'#1b1c22',13);ch(g,`M-20,20C-22,-8 -6,${-10+w} -2,6C2,20 12,20 14,${2-w}`,null,'#e8958a',9.5);dot(g,14,-w,6.6,'#e8958a');dot(g,12,-1-w,1.5,BLACK);dot(g,17,-1-w,1.5,BLACK);ch(g,`M7,${-6-w}h15M10,${-6-w}v-10h9v10z`,'#2f3344',INK,1.5);ch(g,`M20,${8-w}l16,-5l4,13l-16,5z`,'#f4f1e8',INK,1.3)}],
 [(g,t)=>{hollow(g,90,40,'#a98ac0');lamp(g,0,-24,t,'#ffc98a');for(const x of[-54,-18,20,56]){dot(g,x,8,17.6,INK);dot(g,x,8,16,'#a8683f');g.strokeStyle='#6a3f28';g.lineWidth=2;g.beginPath();g.arc(x,8,11,0,TAU);g.moveTo(x-16,8);g.lineTo(x+16,8);g.moveTo(x-13,-1);g.lineTo(x+13,-1);g.moveTo(x-13,17);g.lineTo(x+13,17);g.stroke();dot(g,x,12,2.6,INK)}const u=t*.9%1;dot(g,20,16+u*12,2.4*(1-u),'#c9a2f2')},
  (g,t)=>{hollow(g,62,36,'#a98ac0');ch(g,'M-34,18C-40,-16 26,-22 34,10C36,18 28,20 -34,18Z','#8a6a58',INK,1.7);g.strokeStyle='#d8c0a0';g.lineWidth=1.8;g.beginPath();for(let i=0;i<9;i++){const a=3.5+i*.3;g.moveTo(Math.cos(a)*26,8+Math.sin(a)*17);g.lineTo(Math.cos(a)*36,8+Math.sin(a)*26)}g.stroke();ch(g,'M24,2C40,2 46,14 40,18L22,18Z','#d8b090',INK,1.5);dot(g,44,15,2.6,BLACK);shut(g,33,9,3.4);for(const[x,y]of[[-46,16],[-40,20],[-50,21],[-44,24]])dot(g,x,y,4,'#9a6ad8');snore(g,40,-8,t)},
  (g,t)=>{ch(g,'M-70,-10C-30,-34 30,-34 70,-10L70,16C30,28 -30,28 -70,16Z',HOLE,'#a98ac0',2);const r=t*40%120-60;g.save();g.translate(r*.8,6);g.rotate(r*.05);dot(g,0,0,13,INK);dot(g,0,0,11.4,'#f6d46a');dot(g,-4,-3,2.4,'#c9a23a');dot(g,4,2,3,'#c9a23a');dot(g,-1,6,1.8,'#c9a23a');g.restore();g.save();g.translate(r*.8,-8+Math.abs(Math.sin(t*9))*-2);ch(g,'M-10,0C-10,-12 8,-12 10,0Z','#b9b6c4',INK,1.5);dot(g,-5,-11,4,'#b9b6c4');dot(g,5,-4,1.3,BLACK);ch(g,'M-10,-1q-12,2 -14,-8',null,'#f0a6a0',2);g.restore()}],
 [(g,t)=>{g.globalAlpha=.95;ch(g,'M-80,-4C-50,-22 -10,-26 24,-14C40,-8 48,-22 60,-26',null,'#f0e4c8',5);g.strokeStyle='#f0e4c8';g.lineWidth=2.6;g.beginPath();for(let i=0;i<8;i++){const x=-38+i*8;g.moveTo(x,-21+Math.abs(i-4)*.8);g.quadraticCurveTo(x+6,-4,x-2,10-Math.abs(i-3)*2)}g.moveTo(-34,-16);g.lineTo(-38,8);g.lineTo(-30,22);g.moveTo(24,-12);g.lineTo(28,8);g.lineTo(22,22);g.stroke();ch(g,'M54,-34C72,-42 92,-30 94,-20L62,-14C54,-18 50,-28 54,-34Z','#f0e4c8',INK,1.6);dot(g,66,-28,4,HOLE);for(let i=0;i<4;i++)ln(g,72+i*6,-16,74+i*6,-11,'#f0e4c8',2);if(Math.sin(t*.7)>.9)shut(g,66,-28,4)},
  (g,t)=>{hollow(g,58,36,'#d0a070');const u=.5+.5*Math.sin(t*2);g.globalAlpha=.14+.1*u;ch(g,'M-26,-2L-50,-34L50,-34L26,-2Z','#ffd24a',0);g.globalAlpha=1;for(let i=0;i<7;i++)dot(g,-18+i*6,-2-hash(i)*6,4,i%3?'#ffd24a':'#ef6a8c');ch(g,'M-28,0H28V20H-28Z','#a8683f',INK,1.8);ch(g,'M-30,-6C-30,-24 30,-24 30,-6',null,'#a8683f',6);ch(g,'M-5,0h10v9h-10z','#f6c93e',INK,1.3);dot(g,-40,16,7,'#5f9a7a');ch(g,'M-50,18q-2,-12 10,-12q12,0 11,12z','#5f9a7a',INK,1.4);dot(g,-27,12,3.6,'#7fbf96')},
  (g,t)=>{g.save();g.rotate(-.16+Math.sin(t*.8)*.02);ch(g,'M-64,-6C-60,22 44,24 62,-12L44,-8C10,-2 -30,-2 -64,-6Z','#8a5a3c',INK,1.8);ln(g,-16,-4,-16,-50,'#c99a6a',4);ln(g,22,-6,22,-38,'#c99a6a',4);ch(g,'M-14,-46C14,-44 12,-22 -14,-18Z','#d8ccb0',INK,1.4);ch(g,'M24,-36C42,-34 40,-20 24,-16Z','#d8ccb0',INK,1.4);for(const x of[-38,-14,12,34])dot(g,x,6,3.6,HOLE);g.restore();dot(g,-38,12,3,'#f6e37a')}],
 [(g,t)=>{ch(g,'M-120,-26H120V22H-120Z',HOLE,'#b0857a',2);ln(g,-120,17,120,17,'#8a8c98',2);g.save();g.beginPath();g.rect(-119,-25,238,46);g.clip();const x=(t*110)%430-170;for(let c=0;c<3;c++){const X=x-c*70;ch(g,`M${X-32},-16h60c6,0 8,6 8,14v14h-68z`,c?'#d8553f':'#e0685a',INK,1.6);for(let i=0;i<3;i++){ch(g,`M${X-25+i*17},-10h11v11h-11z`,'#ffe9a8',INK,1);dot(g,X-19.5+i*17,-3,3,i+c&1?'#5b4a8a':'#a87850')}dot(g,X-18,14,4.4,INK);dot(g,X+18,14,4.4,INK)}g.restore()},
  (g,t)=>{g.strokeStyle='#8fa4ae';g.lineWidth=7;g.stroke(pa('M-88,-30H-50V4H-80M88,-26H56V22H84'));hollow(g,44,32,'#b0857a');ch(g,'M-32,18V4H30V18Z','#7a68b4',INK,1.7);ch(g,'M-32,4V-8H-27V4',null,INK,3);ch(g,'M-26,4C-26,-8 -8,-10 -6,4Z','#a8a4b0',INK,1.5);dot(g,-23,-4,3.6,'#a8a4b0');shut(g,-15,-1,3);ch(g,'M-8,4C0,-4 24,-4 30,4Z','#ef9ab8',INK,1.4);ch(g,'M30,14q14,2 12,-10',null,'#f0a6a0',2.2);snore(g,-10,-14,t);const u=t%1.4/1.4;dot(g,-50,8+u*16,2.4*(1-u*.4),'#8fd0f0')},
  (g,t)=>{hollow(g,56,38,'#b0857a');lamp(g,26,-24,t);ch(g,'M-36,-2C-36,20 -24,20 -14,20H14C24,20 34,14 36,-2Z','#e9edf2',INK,1.7);dot(g,-14,-12,8.6,INK);dot(g,-14,-12,7.4,'#f2c39a');shut(g,-17,-12,2);shut(g,-10,-12,2);ch(g,'M-22,-17C-20,-26 -8,-26 -6,-17Z','#ef6a8c',INK,1.3);for(let i=0;i<6;i++)dot(g,-28+i*11,-4-Math.sin(t*2+i)*1.6,6,i&1?'#cfe9f6':'#fff');ch(g,'M20,-9C20,-17 31,-16 30,-9Z','#f6c93e',INK,1.2)}],
 [(g,t)=>{hollow(g,74,38,'#b8a050');ch(g,'M-50,20V2H46V20Z','#8a5a3c',INK,1.7);ch(g,'M-50,2V-16H-44V2',null,INK,3);ch(g,'M-44,2C-44,-10 -16,-12 -14,2Z','#fff',INK,1.4);ch(g,'M-40,0C-44,-18 -14,-18 -18,0Z','#e8e6e0',INK,1.5);ch(g,'M-36,-12L-33,1M-22,-12L-25,1',null,'#2a2a32',5);shut(g,-34,-5,2.4);shut(g,-24,-5,2.4);dot(g,-29,1,2.4,BLACK);ch(g,'M-16,2C0,-12 36,-10 46,2V12H-16Z','#4d78c8',INK,1.5);for(let i=0;i<3;i++)ln(g,-4+i*16,-5,-4+i*16,11,'#86aee0',2);snore(g,-18,-16,t)},
  (g,t)=>{g.strokeStyle='#b8a050';g.lineWidth=17;g.lineCap='round';const d=pa('M-96,-18C-50,-24 -40,14 0,10C40,6 44,-22 96,-14');g.stroke(d);g.strokeStyle=HOLE;g.lineWidth=13.4;g.stroke(d);for(let i=0;i<8;i++){const u=((t*.07+i/8)%1),b=(a,b1,c,e)=>{const v=u<.5?u*2:u*2-1,n=1-v;return n*n*n*a+3*n*n*v*b1+3*n*v*v*c+v*v*v*e},x=u<.5?b(-96,-50,-40,0):b(0,40,44,96),y=u<.5?b(-18,-24,14,10):b(10,6,-22,-14);dot(g,x-4,y+2,2.6,'#c0553a');dot(g,x,y+1.6,2.2,'#c0553a');dot(g,x+3.6,y+1,2.4,'#c0553a');if(i%2)ch(g,`M${x-7},${y-3}l13,-3l2,-6l-13,2z`,i%4===1?'#8fc96a':'#f6dc78',INK,1)}},
  (g,t)=>{for(const[x,y,k,s]of[[-44,2,1,0],[0,8,1.25,1],[46,0,.95,2]]){ln(g,x,y-14*k,x+Math.sin(s*3)*8,-44,'#8f9a5a',2.4);g.save();g.translate(x,y);g.scale(k,k);g.rotate(Math.sin(t*1.5+s*2)*.06);ch(g,'M-17,2C-20,-14 -4,-18 6,-14C20,-9 20,8 8,13C-6,17 -15,12 -17,2Z','#d0a060',INK,1.6);const w=Math.sin(t*.9+s*1.7)>.93;for(const e of[-5,5])w?shut(g,e,-2,2.4):dot(g,e,-3,1.8,BLACK);ch(g,s===1?'M-4,3Q0,8 4,3':'M-3,4H3',null,BLACK,1.7);g.restore()}}],
 [(g,t)=>{ch(g,'M-92,-24C-40,-32 40,-32 92,-24C98,8 60,26 0,26C-60,26 -98,8 -92,-24Z','#1c4a6a','#d8f0ff',2.4);g.globalAlpha=.5;ch(g,'M-70,-22L-50,-12M-10,-25L8,-14M50,-23L40,-13',null,'#fff',2);g.globalAlpha=1;for(let i=0;i<4;i++){const s=i%2?1:-1,x=((t*(16+i*7)+i*50)%170-85)*s,y=-8+i*8;g.save();g.translate(x,y+Math.sin(t*3+i)*2);g.scale(s,1);ch(g,'M-9,0C-4,-7 6,-7 10,0C6,7 -4,7 -9,0L-16,-5V5Z',['#f5a85c','#ef6a8c','#f6e37a','#a8ecd8'][i],INK,1.3);dot(g,5,-1,1.3,BLACK);g.restore()}},
  (g,t)=>{ch(g,'M-50,28L-58,-16L-30,-42L36,-44L60,-12L48,28Z','#3a6a8a','#d8f4ff',2.4);ch(g,'M-32,22V2C-34,-22 6,-26 16,-14C30,-22 40,-10 36,0C34,8 40,12 34,20',null,INK,2);ch(g,'M-32,22V2C-34,-22 6,-28 16,-14L12,22H2V10H-18V22Z','#8a5f46',INK,1.6);ch(g,'M10,-16C26,-28 42,-14 36,2C34,10 42,12 34,20C28,14 28,6 24,4C12,4 8,-4 10,-16Z','#9a6d50',INK,1.6);ch(g,'M26,6C34,14 44,12 46,4',null,'#fff',3.4);dot(g,25,-9,2,BLACK);if(Math.sin(t*.8)>.6)dot(g,25.6,-9.6,.9,'#fff');g.globalAlpha=.45;ch(g,'M-46,-10L-20,-36M-40,14L8,-38',null,'#fff',3);g.globalAlpha=1},
  (g,t)=>{hollow(g,68,42,'#b8d4ea');lamp(g,38,10,t,'#ffae5a');for(let i=0;i<3;i++)ch(g,`M${31+i*6},18L${35+i*5},${-2-Math.abs(Math.sin(t*6+i*2))*8}L${40+i*5},18Z`,i&1?'#ffd07a':'#ff7a3c',0);ln(g,28,19,52,16,'#a07850',4);ch(g,'M-40,20C-50,-34 8,-36 2,20Z','#dfe9f2',INK,1.7);dot(g,-26,-10,1.9,BLACK);dot(g,-14,-10,1.9,BLACK);ch(g,'M-25,-3Q-20,1 -15,-3',null,BLACK,1.8);const k=Math.sin(t*7)*3;ln(g,-10,6+k,8,-6+k,INK,2.2);ln(g,-10,-4-k,10,6-k,INK,2.2);ch(g,`M-4,4C4,10 -2,20 8,22C16,24 20,20 24,22`,null,'#ef6a4c',6)}],
 [(g,t)=>{g.save();g.translate(Math.sin(t*.5)*16,Math.sin(t*.9)*6);ch(g,'M-64,4C-60,-34 30,-38 54,-6C64,6 66,10 60,16C30,30 -40,30 -64,4Z','#5f7fc8',INK,1.9);ch(g,'M-46,16C-20,28 30,26 56,15C30,14 -20,12 -46,16Z','#dfe6f4',0);ch(g,'M-62,2C-78,-4 -88,-20 -84,-28C-76,-26 -72,-20 -70,-14C-70,-22 -66,-30 -58,-32C-56,-20 -58,-6 -62,2Z','#5f7fc8',INK,1.7);dot(g,36,-2,2.6,BLACK);ch(g,'M58,10Q46,14 40,9',null,BLACK,1.8);for(let i=0;i<3;i++){const u=(t*.7+i/3)%1;g.globalAlpha=1-u;dot(g,18+(i-1)*12*u,-28-u*22,3,'#dff4ff')}g.globalAlpha=1;g.restore()},
  (g,t)=>{for(const[x,c,s]of[[-42,'#f6e37a',0],[38,'#f5b0c8',2]]){const r=Math.sin(t*1.2+s)*.16;g.save();g.translate(x,-34);g.rotate(r);ch(g,'M-34,0C-20,40 20,40 34,0',null,INK,1.8);g.translate(0,20);g.rotate(.3);g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-1.57,q=i&1?7:16;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=1.6;g.stroke();shut(g,-3,-1,2);shut(g,4,-1,2);g.restore()}snore(g,-30,-26,t)},
  (g,t)=>{for(const[x,y,c,s]of[[-36,0,'#ef9ab8',0],[6,8,'#a8ecd8',1.5],[42,-4,'#c9a2f2',3]]){const b=Math.sin(t*1.6+s)*6;g.save();g.translate(x,y+b);for(let i=-1;i<2;i++)ch(g,`M${i*7},0Q${i*7+Math.sin(t*3+i+s)*6},14 ${i*8},26`,null,c,2.4);ch(g,'M-16,2C-16,-22 16,-22 16,2Q8,-3 0,2Q-8,-3 -16,2Z',c,INK,1.6);dot(g,-5,-6,1.5,BLACK);dot(g,5,-6,1.5,BLACK);g.restore()}}],
 [(g,t)=>{for(const[x,h,c]of[[-34,40,'#8fb4ff'],[-14,58,'#c9a2f2'],[10,44,'#a8ecd8'],[30,30,'#8fb4ff']]){g.globalAlpha=.75+.25*Math.sin(t*2+x);ch(g,`M${x-9},22L${x-10},${22-h*.7}L${x},${22-h}L${x+10},${22-h*.7}L${x+9},22Z`,c,INK,1.6);ln(g,x,22-h,x-2,20,'#fff',1.2)}g.globalAlpha=1},
  (g,t)=>{hollow(g,58,38,'#8a8698');lamp(g,24,-10,t);ln(g,24,-10,20,2,INK,2);g.save();g.translate(-4,18);ch(g,'M-14,0C-16,-22 14,-22 14,0Z','#c4553f',INK,1.6);dot(g,0,-22,8,'#f2c39a');ch(g,'M-9,-25L0,-44L9,-25Z','#4f7f5a',INK,1.6);ch(g,'M-8,-20C-8,-4 8,-4 8,-20Z','#f4f1e8',INK,1.4);dot(g,-3,-23,1.4,BLACK);dot(g,3,-23,1.4,BLACK);g.rotate(Math.sin(t*4)*.3);ln(g,8,-8,26,-14,'#c99a6a',3);ch(g,'M20,-22Q30,-16 30,-6',null,'#c8d2de',4);g.restore()}]
];
/* ---------- what stands on the far hills, one or two things for each country */
const FAR=[
 (g,t,i)=>{if(i){ch(g,'M-16,2V-16H14V2Z',null,INK,2);ch(g,'M-20,-15L-1,-28L18,-15',null,INK,2);return}ch(g,'M-9,2L-6,-36H6L9,2Z','#2a3a40',INK,2);ch(g,'M-7,-35L0,-44L7,-35Z','#c4705a',INK,1.6);g.save();g.translate(0,-34);g.rotate(t*.9);for(let k=0;k<4;k++){g.rotate(Math.PI/2);ch(g,'M0,0L26,-2L26,-9L6,-7Z','#f4f1e8',INK,1.2)}g.restore()},
 (g,t,i)=>{if(i){for(const x of[-16,-4,9])ch(g,`M${x-5},2C${x-6},-20 ${x-2},-34 ${x},-36C${x+2},-34 ${x+6},-20 ${x+5},2Z`,'#3f5a44',INK,1.4);return}ch(g,'M-22,2V-22H22V2Z','#4a3a52',INK,1.8);for(const x of[-24,24]){ch(g,`M${x-7},2V-32H${x+7}V2Z`,'#5a4660',INK,1.7);ch(g,`M${x-10},-31L${x},-52L${x+10},-31Z`,'#8b6bd6',INK,1.6)}for(const x of[-10,0,10])ch(g,`M${x-2},-15h5v7h-5z`,'#f6e37a',0);ch(g,'M24,-52v-9l10,4l-10,4',null,'#ef6a8c',1.8)},
 (g,t,i)=>{if(i){g.translate(Math.sin(t*.2)*10,0);for(const x of[-16,14]){g.save();g.translate(x,0);ch(g,'M-10,2V-10C-10,-15 -7,-15 -5,-19C-2,-15 0,-15 3,-19C6,-15 8,-14 8,-10V2M8,-12C14,-10 13,-22 15,-23H20',null,'#e8c088',2.6);g.restore()}return}ch(g,'M-42,2L-6,-44L30,2Z','#6a4630',INK,2);ch(g,'M-6,-44L8,2H30Z','#94643f',0);ch(g,'M16,2L36,-22L56,2Z','#6a4630',INK,1.8)},
 (g,t,i)=>{const c='#3a3044';if(i){ch(g,'M-8,2V-46H8V2Z',c,INK,1.8);ch(g,'M-11,-46L0,-62L11,-46Z','#c4705a',INK,1.6);dot(g,0,-35,6,'#fff6cf');ln(g,0,-35,0,-39,BLACK,1.6);ln(g,0,-35,3,-35,BLACK,1.6);return}for(const[x,h,w]of[[-34,26,16],[-16,38,18],[4,22,18],[24,32,16]]){ch(g,`M${x},2V${-h}H${x+w}V2Z`,c,INK,1.6);for(let y=-h+6;y<-6;y+=9)for(let q=3;q<w-4;q+=6)if(hash(x*7+y*3+q)>.45)ch(g,`M${x+q},${y}h3v4h-3z`,'#f6e37a',0)}ln(g,32,-32,32,-44,INK,4);for(let k=0;k<3;k++){const u=(t*.25+k/3)%1;g.globalAlpha*=1-u;dot(g,32+u*16,-46-u*22,3+u*6,'#a8a4b4');g.globalAlpha/=Math.max(.01,1-u)}},
 (g,t,i)=>{if(i){ch(g,'M-7,2V-34C-7,-42 7,-42 7,-34V2Z','#7a5a4a',INK,1.8);ch(g,'M10,2V-16L24,-26L38,-16V2Z','#a8483a',INK,1.8);ch(g,'M19,2V-10H29V2',null,INK,1.6);return}g.translate(0,-52+Math.sin(t*.7)*8);ch(g,'M0,-34C-32,-34 -30,2 -9,15H9C30,2 32,-34 0,-34Z','#ef6a4c',INK,1.8);ch(g,'M-4,15C-14,0 -14,-24 0,-34C14,-24 14,0 4,15Z','#f6e37a',INK,1.3);ch(g,'M-6,24H6V32H-6ZM-8,15L-6,24M8,15L6,24',null,INK,1.7)},
 (g,t,i)=>{if(i){ch(g,'M-20,2C-20,-26 20,-26 20,2Z','#b8cfe2',INK,1.8);ch(g,'M-6,2C-6,-12 8,-12 8,2Z',HOLE,INK,1.5);ch(g,'M-18,-8H-7M-12,-16H12M9,-8H19M0,-16V-19',null,'#6a86a4',1.3);return}for(const[x,k]of[[-22,1],[0,1.35],[24,.9]]){g.save();g.translate(x,2);g.scale(k,k);ch(g,'M-10,0L0,-15L10,0ZM-8,-10L0,-24L8,-10ZM-6,-19L0,-32L6,-19Z','#3f6468',INK,1.3);ch(g,'M-3,-26L0,-32L3,-26Z','#fff',0);g.restore()}},
 (g,t,i)=>{g.translate(0,-36+Math.sin(t*.6+i*2)*7);if(i){ch(g,'M-22,8C-32,4 -24,-8 -14,-5C-12,-16 8,-16 10,-6C22,-8 26,6 16,8Z','#7a5a80',INK,1.6);ch(g,'M-3,-10V-26M-3,-26l12,4l-12,4',null,'#ffe6f6',2);return}ch(g,'M-30,8C-44,2 -34,-10 -24,-6H24C36,-10 44,4 30,8C14,18 -12,18 -30,8Z','#7a5a80',INK,1.6);ch(g,'M-18,-5V-26H18V-5Z','#b890b8',INK,1.6);for(const x of[-18,0,18]){ch(g,`M${x-5},-24V-36H${x+5}V-24Z`,'#d0a8cc',INK,1.5);ch(g,`M${x-7},-35L${x},-48L${x+7},-35Z`,'#8fb4e8',INK,1.4)}},
 (g,t,i)=>{for(const[x,k]of i?[[0,1]]:[[-14,1],[8,1.3]]){ch(g,`M${x-8*k},2L${x},${-28*k}L${x+8*k},2Z`,'#3e4656',INK,1.5)}}
];
/* ---------- hats. 0,0 is the middle of the head, 12 wide each way */
const HATD={
 cosy(g){ch(g,'M-14,-3C-17,-26 17,-26 14,-3Q0,-8 -14,-3Z','#e0708a',INK,1.7);for(let i=-1;i<2;i++)ch(g,`M${i*7},-6Q${i*6},-16 ${i*3},-21`,null,'#ffd9e0',2);dot(g,0,-23,4.6,INK);dot(g,0,-23,3.4,'#f6e37a')},
 prop(g,t){ch(g,'M-12,-4C-12,-18 12,-18 12,-4Z','#4d78c8',INK,1.7);ch(g,'M-5,-4C-6,-16 6,-16 5,-4Z','#f6c93e',0);ln(g,0,-15,0,-20,INK,2);const w=Math.cos(t*16)*13;ch(g,`M${-w},-21Q0,-25 ${w},-21Q0,-18 ${-w},-21Z`,'#ef6a3c',INK,1.4)},
 horns(g){ch(g,'M-12,-5C-12,-17 12,-17 12,-5Q0,-9 -12,-5Z','#8a5f46',INK,1.6);ch(g,'M-10,-10C-20,-10 -21,-20 -17,-25C-16,-18 -11,-16 -6,-15ZM10,-10C20,-10 21,-20 17,-25C16,-18 11,-16 6,-15Z','#f4ecd8',INK,1.6)},
 brass(g){ch(g,'M-5,-10L-4,-19Q-14,-22 -17,-31Q0,-26 17,-31Q14,-22 4,-19L5,-10Z','#e8b84a',INK,1.7);ch(g,'M-17,-31Q0,-36 17,-31Q0,-26 -17,-31Z','#a87a28',INK,1.4)},
 pan(g){ch(g,'M-14,-6V-20H14V-6Q0,-10 -14,-6Z','#b8c2cc',INK,1.7);ch(g,'M-16,-20H16',null,INK,3);ch(g,'M-14,-15H-21M14,-15H21',null,INK,3);ch(g,'M8,-20q2,7 5,1',null,'#f0a04a',3)},
 sheet(g,t){ch(g,`M-15,${13+Math.sin(t*5)*1.5}C-17,-20 17,-20 15,${13+Math.sin(t*5+2)*1.5}L9,9L3,14L-4,9L-10,14Z`,'#f4f6fa',INK,1.7);dot(g,2,-1,2.8,BLACK);dot(g,9,-1,2.8,BLACK);g.fillStyle=BLACK;g.beginPath();g.ellipse(6,7,2,2.6,0,0,TAU);g.fill()},
 bloom(g){ch(g,'M-19,-5C-10,-11 10,-11 19,-5C10,-2 -10,-2 -19,-5Z','#f0d8a0',INK,1.6);ch(g,'M-11,-7C-11,-18 11,-18 11,-7Z','#f0d8a0',INK,1.6);for(const[x,y,c]of[[-9,-9,'#ef6a8c'],[-2,-12,'#f6e37a'],[6,-10,'#c9a2f2']]){dot(g,x,y,4.6,INK);dot(g,x,y,3.6,c);dot(g,x,y,1.3,'#fff')}},
 miner(g){g.globalAlpha*=.22;ch(g,'M9,-12L60,-34L64,6Z','#fff2b0',0);g.globalAlpha/=.22;ch(g,'M-13,-4C-14,-19 13,-19 13,-5L17,-4Z','#f0b83a',INK,1.7);dot(g,9,-11,4.6,INK);dot(g,9,-11,3.4,'#fffbe2')},
 crown(g){ch(g,'M-12,-5L-14,-21L-6,-13L0,-24L6,-13L14,-21L12,-5Q0,-9 -12,-5Z','#f6c93e',INK,1.7);for(const[x,y,c]of[[-14,-22,'#ea4a5a'],[0,-25,'#7fd3dc'],[14,-22,'#ea4a5a']])dot(g,x,y,2.4,c)},
 wizard(g){ch(g,'M-12,-6L-4,-38L13,-5Z','#5b4a9a',INK,1.7);ch(g,'M-19,-4Q0,-11 19,-4Q0,1 -19,-4Z','#5b4a9a',INK,1.6);for(const[x,y]of[[-3,-14],[4,-10],[-3,-26]])chalk(g,'+',x-2,y+3,6,'#ffe07a')},
 bucket(g){ch(g,'M-14,-4L-10,-23H10L14,-4Q0,-9 -14,-4Z','#7fa8b8',INK,1.7);ln(g,-12,-13,12,-13,'#cfe9f6',1.8);ch(g,'M-14,-4C-12,16 12,16 14,-4',null,INK,1.5)},
 beret(g){ch(g,'M-15,-6C-22,-18 8,-24 16,-12C17,-7 10,-6 -15,-6Z','#c0392f',INK,1.7);ln(g,0,-18,2,-23,INK,2.4)},
 pot(g,t){ch(g,'M-11,-5L-13,-17H13L11,-5Q0,-9 -11,-5Z','#c4704a',INK,1.7);ch(g,'M-15,-17H15V-21H-15Z','#d8845a',INK,1.5);const w=Math.sin(t*4)*3;ch(g,`M0,-21Q${w},-30 ${w},-37`,null,'#6fae58',2.6);flower(g,w,-40,7)},
 pirate(g){ch(g,'M-19,-4C-16,-22 -6,-17 0,-24C6,-17 16,-22 19,-4Q0,-12 -19,-4Z','#2a2a36',INK,1.8);dot(g,0,-14,3.4,'#fff');ln(g,-5,-9,5,-11,'#fff',1.6);ln(g,-5,-11,5,-9,'#fff',1.6)},
 cake(g,t){ch(g,'M-14,-4V-15H14V-4Q0,-8 -14,-4Z','#f0a6b8',INK,1.6);ch(g,'M-9,-15V-24H9V-15Z','#fff4ee',INK,1.6);ch(g,'M-14,-13q4,6 7,0q4,6 7,0q4,6 7,0q4,6 7,0',null,'#fff',2);ln(g,0,-24,0,-31,'#7fd3dc',2.6);dot(g,0,-34+Math.sin(t*9)*.6,2.6,'#ffd24a')},
 light(g,t){g.globalAlpha*=.25;const a=Math.cos(t*2);ch(g,`M0,-33L${a*70},-46L${a*70},-20Z`,'#fff2b0',0);g.globalAlpha/=.25;ch(g,'M-9,-5L-6,-29H6L9,-5Q0,-9 -9,-5Z','#f4f1e8',INK,1.6);ch(g,'M-8,-12H8L7.4,-17H-7.4ZM-7,-21H7L6.4,-26H-6.4Z','#d8433a',0);ch(g,'M-5,-29V-37H5V-29Z','#ffe9a8',INK,1.4);ch(g,'M-7,-37L0,-44L7,-37Z','#d8433a',INK,1.4)}
};
const stripes=()=>B.beat.length?[LOOK.me.scarf,...B.beat.map(w=>LOOK[w].coat)]:LOOK.me.scarf,myLook=()=>({...LOOK.me,hat:B.hat,scarf:stripes()});
/* ---------- people who want a lift. Feet at 0,0. m: 1 happy, -1 not, 0 on the way; w: waving */
const FL={nan:{coat:'#b46a9a',leg:'#6a5a7a',skin:'#f0c8a8',hat:'bun',hc:'#eceaf2',skirt:1,spec:1},tuba:{coat:'#a83c3c',leg:'#33364a',skin:'#8f5b3e',hat:'cap',hc:'#a83c3c',tash:'#2a2024',fat:1.2},cook:{coat:'#f4f1e8',leg:'#5a6a8a',skin:'#f2c39a',hat:'chef',hc:'#fff',fat:1.15},lady:{coat:'#4a9a8a',leg:'#4a9a8a',skin:'#a86e4a',hat:'tail',hc:'#2e2430',skirt:1},king:{coat:'#8a3a6a',leg:'#e8d8b0',skin:'#f0c8a8',hat:'crown',hc:'#f6c93e',tash:'#f4f1e8',fat:1.35},star:{coat:'#3e4a8a',leg:'#2a3058',skin:'#e0b48a',hat:'wizard',hc:'#5b4a9a',spec:1}};
const figure=(g,id,t,m,w)=>{const po={c:.15,l:.3,r:w?1.5+Math.sin(t*8)*.4:.4,eyes:m>0?'happy':m<0?'shut':'open',mouth:m>0?'grin':m<0?'flat':'smile'};if(m<0){po.l=-.9;po.r=-.9;po.tilt=.18}if(m>0)g.translate(0,-Math.abs(Math.sin(t*9))*7);
 if(id==='cow'){const b=Math.sin(t*4);for(const x of[-17,-9,8,16])ch(g,`M${x-3},0V-18H${x+3}V0Z`,'#f4f1e8',INK,1.4);ch(g,'M-24,-14C-28,-40 22,-42 24,-16C18,-10 -18,-10 -24,-14Z','#f4f1e8',INK,1.8);ch(g,'M-14,-34C-4,-40 2,-30 -4,-24C-14,-22 -18,-28 -14,-34ZM8,-22C12,-28 20,-24 18,-17C12,-14 8,-16 8,-22Z','#3a3440',0);ch(g,`M-24,-28Q-34,-22 -32,${-10+b*4}`,null,INK,2.4);g.translate(24,-38+b);ch(g,'M-10,-8C-10,-18 12,-18 12,-6L14,6C12,14 -6,14 -8,6Z','#f4f1e8',INK,1.7);ch(g,'M-9,4C-8,15 14,15 14,4C8,0 -4,0 -9,4Z','#f0a6b0',INK,1.4);dot(g,-1,8,1.5,BLACK);dot(g,8,8,1.5,BLACK);ch(g,'M-8,-13C-12,-16 -12,-21 -10,-23M10,-13C14,-16 14,-21 12,-23',null,'#f4ecd8',3.4);ch(g,'M-10,-9L-19,-12L-11,-4Z',null,INK,2);if(m>0){shut(g,-2,-5,2.4);shut(g,6,-5,2.4)}else{dot(g,-2,-5,2,BLACK);dot(g,6,-5,2,BLACK)}return}
 if(id==='ghost'){const b=Math.sin(t*3)*3-4;ch(g,`M-18,${b}C-20,${-60+b} 20,${-60+b} 18,${b}L11,${-6+b}L5,${2+b}L-2,${-5+b}L-9,${2+b}Z`,'#e4ecf8',INK,1.8);dot(g,0,-32+b,m?2:3,BLACK);dot(g,10,-32+b,m?2:3,BLACK);if(m<0)ch(g,`M1,${-20+b}Q5,${-25+b} 10,${-20+b}`,null,BLACK,2);else{g.fillStyle=BLACK;g.beginPath();g.ellipse(5,-22+b,m>0?4:2.4,3.4,0,0,TAU);g.fill()}if(w)ch(g,`M17,${-24+b}Q28,${-34+b} 26,${-44+b+Math.sin(t*8)*4}`,null,'#e4ecf8',7);return}
 if(id==='mole'){ch(g,'M-16,0C-22,-42 20,-44 16,0Z','#5a4a56',INK,1.8);ch(g,'M4,-24C14,-28 24,-22 20,-17C14,-13 6,-15 4,-24Z','#f0a6b0',INK,1.5);dot(g,2,-29,1.6,BLACK);ch(g,'M-13,-31C-13,-46 15,-46 15,-32L18,-31Z','#f0b83a',INK,1.6);dot(g,11,-38,3.6,'#fffbe2');for(const s of[-1,1])ch(g,`M${s*13},-14q${s*13},${w&&s>0?-16+Math.sin(t*8)*4:-2} ${s*11},6`,null,'#f0a6b0',5);if(m<0)ch(g,'M4,-11Q8,-14 12,-11',null,BLACK,1.7);return}
 if(id==='twins'){for(const s of[0,1]){g.save();g.translate(s?10:-12,s?0:1);g.scale(.74,.74);person(g,{coat:s?'#f6c93e':'#7fd3dc',leg:'#8a5a9a',skin:'#c98a5e',hat:'curl',hc:'#3e2c34'},{...po,l:w||m>0?1.4+Math.sin(t*9+s*2)*.5:.4,r:w||m>0?1.4+Math.sin(t*9+s)*.5:.5},t);g.restore()}return}
 const L=FL[id];if(id==='tuba'){ch(g,'M-22,-30C-30,-14 -6,-8 -6,-26',null,'#e8b84a',6);ch(g,'M-26,-34L-36,-62Q-22,-70 -10,-62L-18,-34Z','#e8b84a',INK,1.7);ch(g,'M-36,-62Q-22,-56 -10,-62Q-22,-70 -36,-62Z','#a87a28',INK,1.3)}
 person(g,L,po,t);
 if(id==='nan'){g.save();g.translate(-17,-26);g.scale(.75,.75);ch(g,'M-14,6C-16,-8 8,-10 10,2C10,12 -8,14 -14,6Z','#f4f1e8',INK,1.7);ch(g,'M4,0C4,-16 4,-22 10,-24C17,-24 16,-17 11,-16C11,-8 11,0 9,5',null,'#f4f1e8',5);ch(g,'M14,-21L22,-19L14,-17Z','#f09a4a',INK,1);dot(g,10,-20,1.4,BLACK);g.restore()}
 if(id==='cook'){ch(g,'M12,-26H34V-12Q23,-6 12,-12Z','#b8c2cc',INK,1.6);ch(g,'M10,-26H36',null,INK,2.6);ch(g,`M14,-27Q23,${-31+Math.sin(t*6)*2} 32,-27`,null,'#f0a04a',3)}
 if(id==='lady'){ch(g,'M12,-24L20,-8L26,-25Z','#fff',INK,1.3);if(m>0)for(let i=0;i<4;i++)flower(g,13+i*4.4,-28-(i&1)*4,4.4)}
 if(id==='star'){ch(g,'M-22,-20L10,-34L13,-27L-19,-13Z','#c99a6a',INK,1.6);ln(g,12,-33,16,-25,INK,3)}};
/* ---------- what a country has of its own */
const FX={
 hay(g,t,b){ch(g,'M-44,3C-46,-22 -26,-44 0,-46C26,-44 46,-22 44,3Z','#e0b544',INK,2);g.strokeStyle='#fbe69a';g.lineWidth=2;g.beginPath();for(let i=0;i<13;i++){const x=-36+i*6,y=-6-hash(i)*26*(1-Math.abs(x)/50);g.moveTo(x,y);g.lineTo(x+5-hash(i*3)*10,y-9)}g.stroke();ch(g,'M-44,3L-54,-2M44,3L55,-3M-2,-46L-8,-56M4,-45L12,-54',null,'#fbe69a',2.4)},
 vat(g,t,b){ch(g,'M-44,4L-50,-26H50L44,4Z','#9a6238',INK,2);ch(g,'M-48,-16H48M-46,-4H46',null,'#5a3a28',3);ch(g,'M-50,-26C-40,-36 40,-36 50,-26C40,-17 -40,-17 -50,-26Z',b.gone?'#4a2a5a':'#8a3fb0',INK,2);for(let i=0;i<5;i++){const x=-30+i*15,y=-27+Math.sin(t*3+i*2)*2;dot(g,x,y,5.4,INK);dot(g,x,y,4.2,i&1?'#b878e8':'#7a36a8')}},
 whirl(g,t){g.lineCap='round';for(let i=0;i<9;i++){const y=44-i*12,r=8+i*5.2,o=Math.sin(t*4+i*.5)*5;g.globalAlpha=.5+.5*hash(i);g.strokeStyle=i%3===1?'#fff6dc':i%3?'#f5c46c':'#e8a05a';g.lineWidth=4.4;g.setLineDash([r*1.9,r*.5]);g.lineDashOffset=-t*210;g.beginPath();g.ellipse(o,y,r,r*.3,0,0,TAU);g.stroke()}g.setLineDash([]);g.globalAlpha=1},
 para(g,t,b){g.rotate(Math.sin(t*2+b.w)*.16);ln(g,0,-34,0,-4,INK,2);ch(g,'M-40,-32C-36,-64 36,-64 40,-32Q27,-40 14,-32Q0,-40 -14,-32Q-27,-40 -40,-32Z',['#ef6a8c','#7fd3dc','#f6c93e'][Math.floor(b.w*7)%3],INK,2);g.translate(3,24);sheep(g,t*2)}
};
const smokeUp=(b,k)=>{const x=sx(b.u),y=sy(b.y);if(x<-90||x>W+90)return;const h=520*cam.z;onHill(b.u,4,k,()=>{ch(g,'M-15,3V-34H15V3Z','#b0604a',INK,2);ch(g,'M-20,-34H20V-42H-20Z','#d8846a',INK,2);ch(g,'M-15,-12H15M-15,-23H15M0,-23V-12',null,'#f0b8a0',1.5)},.1);
 for(let i=0;i<11;i++){const u=(clock*.55+i/11)%1,r=(9+u*26)*k*1.1;g.globalAlpha=(1-u)*.55;dot(g,x+Math.sin(u*7+i*2)*12*k,y-38*k-u*h,r,i&1?'#c8c4d4':'#a8a4ba')}g.globalAlpha=1};
const pondAlong=b=>{if(sx(b.u+b.w)<-20||sx(b.u-b.w)>W+20)return;for(const[w,c,o]of[[15,'#d8f4ff',0],[10,'#5fb0e0',0],[3,'#fff',-2]]){g.strokeStyle=c;g.lineWidth=w*ks();g.lineCap='round';g.setLineDash(o?[18,30]:[]);g.beginPath();for(let i=0;i<=16;i++){const u=b.u-b.w+i/16*b.w*2,x=sx(u),y=sy(height(S,u))+(3+o)*ks();i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.setLineDash([])};
const railAlong=(b,k)=>{if(sx(b.to)<-20||sx(b.u)>W+40)return;const n=30,P=[];for(let i=0;i<=n;i++){const u=b.u+(b.to-b.u)*i/n;P.push([sx(u),sy(railY(S,b,u))])}const on=S.me.rail===b,path=o=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]+o):g.moveTo(p[0],p[1]+o))};g.lineCap=g.lineJoin='round';
 if(b.k==='bow'){const C=['#ef5a5a','#f5a04a','#f6e05a','#7fd07a','#6ab0f0','#b088ea'];C.forEach((c,i)=>{g.globalAlpha=b.done&&!on?.35:.92;g.strokeStyle=c;g.lineWidth=5.6*k;path((i*5.2+3)*k);g.stroke()});if(on){g.globalAlpha=.8;g.strokeStyle='#fff';g.lineWidth=2.4*k;path(0);g.stroke()}}
 else{for(let j=0;j<4;j++){g.globalAlpha=(b.done&&!on?.25:.85)-j*.12;g.strokeStyle=j&1?'#fff':'#a8d0ff';g.lineWidth=(j?2.4:5)*k;g.setLineDash([46-j*6,18+j*8]);g.lineDashOffset=-clock*(330+j*60)+j*33;path((j*8-4+Math.sin(clock*3+j)*3)*k);g.stroke()}g.setLineDash([])}
 if(!b.done&&!on){const p=P[1];g.globalAlpha=.6+.4*Math.sin(clock*6);for(let i=0;i<3;i++){const x=p[0]-26*k+i*11*k;ch(g,`M${x},${p[1]-15*k}l${8*k},${9*k}l${-8*k},${9*k}`,null,'#fff',3*k)}}g.globalAlpha=1};
/* somebody at the top of a hill, with a sign */
const waiting=(b,k)=>{const x=sx(b.u);if(x<-90||x>W+90)return;onHill(b.u,1,k,()=>{ln(g,-34,0,-34,-56,'#c99a6a',3.4);ch(g,'M-56,-74H-12V-54H-56Z','#f4f1e8',INK,1.8);chalk(g,'Lift?',-34,-60,9.5,'#1b1c22','c',1.7);figure(g,b.f,clock,0,1)},.2)};

const HAND='M-7,-2C-7,-18 5,-18 5,-2L5,16C9,12 16,13 17,18C22,16 27,18 27,23C32,22 35,25 35,30L35,44C35,60 26,68 12,68C0,68 -8,62 -13,50L-20,34C-23,27 -14,23 -10,29L-7,33Z';
const hand=(g,x,y,down,al)=>{g.save();g.globalAlpha=al;g.translate(x,y);if(down){g.strokeStyle='#fff';g.lineWidth=2.6;for(const r of[20,31]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}}g.scale(down?1:1.12,down?1:1.12);g.translate(0,down?0:9);g.lineJoin='round';ch(g,HAND,'#fbf8ef','#1b1c22',2.6);g.restore()};

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,SW,HUMS=[],nextBeat=0,beat=0,lastTick=0,tickN=0;
const ROOT=[196,174.6,220,196,164.8,220,233.1,196],PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28],CHORDS=[[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],[[0,3,7],[5,8,12],[3,7,10],[7,10,14]],[[0,4,7],[1,5,8],[0,4,7],[10,14,17]],[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],[[0,4,7],[4,7,11],[9,12,16],[5,9,12]],[[0,4,11],[5,9,16],[2,5,12],[7,11,14]],[[0,4,7],[7,11,14],[9,12,16],[5,9,12]]];
const hz=n=>ROOT[S?S.land:0]*Math.pow(2,n/12);
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.62;OUT.connect(c);c.connect(AC.destination);
  NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const n=AC.createBufferSource();n.buffer=NOISE;n.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=.7;const g=AC.createGain();g.gain.value=0;n.connect(f);f.connect(g);g.connect(OUT);n.start();SW={f,g};
  for(const k of[1,1.503,2.004]){const o=AC.createOscillator(),q=AC.createGain();o.type='triangle';o.frequency.value=200*k;q.gain.value=0;o.connect(q);q.connect(OUT);o.start();HUMS.push({o,q,k})}}
  if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type,at,to)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(f,d,v,to,q,at)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;b.type='bandpass';b.Q.value=q||1;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.15);g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(b);b.connect(g);g.connect(OUT);n.start(t,Math.random());n.stop(t+d+.03)};
const pluck=(n,v,d,at)=>{const f=hz(n);tone(f*2,d||.5,v,'triangle',at);tone(f*4,(d||.5)*.4,v*.4,'sine',at)};
const SND={
 daisy(){const t=performance.now();tickN=t-lastTick<420?Math.min(tickN+1,12):0;lastTick=t;tone(hz(PENTA[tickN%PENTA.length]+24),.11,.055,'sine')},
 land(g,line){if(g===2){const n=PENTA[Math.min(line-1,PENTA.length-1)];pluck(n,.2,.7);if(line>=3)pluck(n+7,.09,.6,.04);puff(900,.18,.12,300)}else if(g===1){tone(hz(0),.14,.12,'sine',0,hz(-5));puff(600,.16,.12,250)}else{tone(150,.2,.22,'sine',0,70);puff(400,.28,.25,150)}},
 up(){puff(500,.32,.09,1600,1.4)},
 spin(n){puff(700+n*160,.26,.16,1900+n*300,2.4)},
 trick(z,line){const n=Math.min(line,8);for(let i=0;i<3+z*2;i++)pluck(PENTA[(n+i*2)%13]+(i>4?12:0),.11+z*.02,.45,.05+i*.065)},
 fall(){tone(420,.4,.16,'square',0,110);puff(500,.5,.3,140,.8);for(let i=0;i<4;i++)tone(900-i*120,.07,.06,'sine',.25+i*.09)},
 bell(){for(const[k,v,d]of[[1,.2,2.2],[2.02,.12,1.5],[2.76,.1,1.1],[5.4,.04,.5]])tone(hz(12)*k,d,v,'sine')},
 kite(){for(let i=0;i<4;i++)tone(hz(PENTA[i+4]+12),.2,.09,'square',i*.05,hz(PENTA[i+4]+14))},
 geese(){for(let i=0;i<4;i++)for(const k of[1,1.5])tone((330+i%2*60)*k,.13,.07,'sawtooth',i*.13,(280+i%2*50)*k)},
 sheep(){for(let i=0;i<7;i++)tone(330+(i&1)*26,.075,.13,'sawtooth',i*.062,320)},
 wed(){for(const[i,n]of[[0,7],[2,12],[3,12],[4,12]])pluck(n,.2,.4,i*.16);SND.bell()},
 crumb(){puff(300,.6,.35,90,.6)},
 hay(){puff(2400,.22,.2,700,.7);tone(170,.26,.2,'sine',.02,520)},
 vat(){puff(700,.34,.3,240,.8);for(let i=0;i<5;i++)tone(420+Math.random()*500,.09,.07,'sine',.06+i*.05,260+Math.random()*200)},
 whirl(){puff(400,1.3,.2,2200,2.6);for(let i=0;i<8;i++)tone(hz(PENTA[i]+5),.12,.05,'triangle',i*.07)},
 smoke(){puff(260,.7,.2,700,.8);tone(hz(0),.5,.1,'sine',0,hz(12))},
 pond(){for(let i=0;i<5;i++)tone(hz(PENTA[4+i]+24),.16,.06,'sine',i*.05);puff(4200,.5,.08,6400,2)},
 board(){tone(300,.1,.16,'sine',0,420);tone(420,.14,.16,'sine',.1,640)},
 happy(){[0,4,7,12].forEach((n,i)=>pluck(n+5,.15,.4,i*.07))},
 gust(){puff(400,2.4,.13,1200,3)},
 dare(){for(const[i,n]of[[0,0],[1,4],[2,7],[3,12],[5,16]])pluck(n,.17,.7,i*.08)},
 wake(){for(let i=0;i<4;i++){tone(hz(-12+i*2),.9,.16,'sawtooth',i*.28,hz(-13+i*2))}},
 duck(){tone(330,.7,.2,'triangle',0,120);tone(220,.7,.14,'square',.05,90)},
 won(){[0,4,7,12,16,19,24].forEach((n,i)=>pluck(n,.2,1.2,i*.09));[0,4,7].forEach(n=>pluck(n+12,.13,2,.75))},
 tap(){pluck(7,.09,.16)},buy(){[0,7,12].forEach((n,i)=>pluck(n,.16,.4,i*.07))},no(){tone(180,.14,.12,'square',0,140)},
 ebb(){[12,7,4,0].forEach((n,i)=>pluck(n,.12,1.1,i*.22))},
 knock(){for(let i=0;i<3;i++){tone(210,.07,.2,'sine',i*.14,120);puff(900,.05,.1,500,1,i*.14)}},
 neigh(){for(let i=0;i<10;i++)tone(900-i*46+(i&1)*90,.07,.1,'sawtooth',i*.055)}
};
/* the ground under you hums, and hums better the longer the line is */
const hum=dt=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime,q=S.me,run=S.phase==='ride'||S.phase==='ebb',sp=q.air?Math.hypot(q.vx,q.vy):q.v,live=run&&!still&&!panel;
 const v=!live?0:S.tube?.13:q.air?.02+Math.min(.05,sp/22000):Math.min(.17,sp/7600)*(q.hold?1.3:1);
 SW.g.gain.setTargetAtTime(v,t,.05);SW.f.frequency.setTargetAtTime(S.tube?500+S.tube.t*160:q.air?1100+sp*.5:380+sp*.75,t,.06);
 const line=live?Math.min(q.line,8):0,ch0=CHORDS[S.land][Math.floor(beat/8)%4];HUMS.forEach((h,i)=>{h.o.frequency.setTargetAtTime(hz(ch0[i])*(q.air?1.004:1),t,.05);h.q.gain.setTargetAtTime(live&&(line||S.tube)?(q.air?.006:.012)*(1+line*.42)*(S.tube?1.6:1):0,t,.12)});
 if(nextBeat<t-.5)nextBeat=t+.05;
 const calm=!live,len=calm?.34:.215-Math.min(line,8)*.004;
 while(nextBeat<t+.12){const b=beat%32,C=CHORDS[S.land][Math.floor(b/8)],at=nextBeat-t,s=b%8,e=line+(S.big.on?4:0),v=calm?.5:1;
  if(s===0||s===4&&!calm){tone(hz(C[0])/1,.4,.1*v,'triangle',at);tone(hz(C[0])*2,.2,.03*v,'sine',at)}
  if(calm?s%4===2:[2,3,6,7].includes(s)||e>4)pluck(C[(s+b/8|0)%3]+(s>4?12:0),.032*v*(1+e*.08),.3,at);
  if(!calm&&s%2===0&&e>1)puff(5200,.04,.035,4000,1,at);if(!calm&&e>2&&s===4)puff(1700,.1,.07,900,.8,at);
  if(e>=5&&s%2)pluck(PENTA[(b*5+7)%10]+12,.03,.22,at);
  nextBeat+=len;beat++}};

/* ---------- the picture */
const cv=document.getElementById('hill'),g0=cv.getContext('2d',{alpha:false});let U=1; /* on a big window everything is drawn this much larger, so words and cards can be read from a chair */
let g=g0,W=390,H=844,D=1,T0=0,B0=844,PAPER,GRAIN,MOUNT,mountKey='',paperKey='',clock=0,slowF=0,cap=2;
const cam={u:0,y:150,z:.46,rx:105,ay:480,x:0},parts=[],pops=[];let trail=[],shake=0,flash=0,wipe=0;
const calmly=()=>reduced;
const probe=document.getElementById('probe');
const size=()=>{U=clamp(Math.min(Page.innerWidth/1100,Page.innerHeight/700),1,3);W=Math.max(200,Page.innerWidth/U);H=Math.max(300,Page.innerHeight/U);D=Math.min(cap,window.devicePixelRatio||1)*U;cv.width=Math.round(W*D);cv.height=Math.round(H*D);const s=getComputedStyle(probe);T0=(parseFloat(s.paddingTop)||0)/U;B0=H-(parseFloat(s.paddingBottom)||0)/U;cam.rx=W<700?W*.245:W*.3;cam.ay=T0+(B0-T0)*.63;paperKey=mountKey='';
 if(!GRAIN){const[c,q]=mk(320,320,1),im=q.createImageData(320,320);for(let i=0;i<320*320;i++){const r=Math.random(),y=i/320|0,x=i%320,band=Math.sin(x*.21+y*.13)+Math.sin(x*.07-y*.29);im.data[i*4]=18;im.data[i*4+1]=19;im.data[i*4+2]=22;im.data[i*4+3]=r<.13+band*.03?200:r<.4?72:r<.62?26:0}q.putImageData(im,0,0);GRAIN=g0.createPattern(c,'repeat')}
 const sn=document.getElementById('snd').style;sn.left=(W-54)*U+'px';sn.top=(T0+8)*U+'px';sn.width=sn.height=46*U+'px'};
const sx=u=>cam.rx+(u-cam.u)*cam.z,sy=y=>cam.ay-(y-cam.y)*cam.z,ks=()=>Math.max(.55,cam.z*2);
const tone0=()=>{const T=TONE[S.land];if(S.night)return{a:mixc(T.a,'#8fb0ff',.35),b:mixc(T.b,'#b9c8ff',.3),s:'#9fb4ff',t:'#080a16',h:mixc(T.h,'#131a3c',.72),e:mixc(T.e,'#0b0d16',.6)};if(S.sky==='gold')return{...T,t:mixc(T.t,'#4a1c1c',.5),h:mixc(T.h,'#f09a4a',.5)};if(S.sky==='rain')return{...T,t:mixc(T.t,'#14181e',.55),h:mixc(T.h,'#4a5664',.6)};return T};
const paper=()=>{const key=[W,H,S.land,S.night,S.sky].join();if(key===paperKey)return;paperKey=key;const[c,q]=mk(W,H,Math.min(D,1.5)),T=tone0();PAPER=c;q.fillStyle=T.t;q.fillRect(0,0,W,H);
 const hz0=cam.ay-40,G=q.createLinearGradient(0,0,0,hz0);G.addColorStop(0,T.t);G.addColorStop(.55,mixc(T.t,T.h,.42));G.addColorStop(1,T.h);q.fillStyle=G;q.fillRect(0,0,W,hz0+60);
 /* the side of the chalk, dragged across the sky */
 q.lineCap='round';for(let i=0;i<46;i++){const y=T0+hash(i*3+S.land*50)*(hz0-T0)*1.02,x=hash(i*7+1)*W*1.2-W*.1,l=60+hash(i*5)*W*.5;q.strokeStyle=S.sky==='gold'&&i%3===0?'#f6c96a':T.s;q.globalAlpha=(S.night?.025:.05)+.07*(y-T0)/(hz0-T0);q.lineWidth=8+hash(i)*20;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+l/2,y-6+hash(i*9)*8,x+l,y+3);q.stroke()}
 q.globalAlpha=1;if(S.night){for(let i=0;i<90*W/390;i++){const x=hash(i*11)*W,y=T0+hash(i*13+5)*hz0*.9,r=.6+hash(i*17)*1.3;dot(q,x,y,r,i%7?'#dfe6ff':'#f6e37a');if(i%9===0){ln(q,x-4,y,x+4,y,'#dfe6ff',.8);ln(q,x,y-4,x,y+4,'#dfe6ff',.8)}}}
 for(let i=0;i<30;i++){q.globalAlpha=.03;dot(q,hash(i*23)*W,hash(i*29)*H,10+hash(i)*50,'#fff')}q.globalAlpha=1};
/* the mountain: one place on the glass, always. It never moves. What is drawn of the horse is what has been won. */
const mpos=()=>{const w=Math.min(250,W*.56),h=w*.98;return{w,h,x:W<700?W*.66:W*.72,y:cam.ay-(B0-T0)*.06}};
const mount=()=>{const key=[B.big.length,B.end,W,H,D].join();if(key===mountKey)return;mountKey=key;const{w,h}=mpos(),[c,q]=mk(w*1.5,h*1.2,Math.min(D,2));MOUNT=c;q.translate(w*.75,h*1.1);q.lineCap=q.lineJoin='round';const k=w/250;q.scale(k,k);
 const p=new Path2D('M-178,20C-140,-20 -112,-70 -86,-112C-70,-140 -58,-190 -34,-222C-22,-238 -8,-246 2,-240C18,-232 30,-206 48,-190C62,-176 68,-150 88,-118C112,-82 140,-26 180,20Z');q.fillStyle='#1a1b21';q.fill(p);q.save();q.clip(p);q.strokeStyle='#c9c6d6';
 for(let i=0;i<54;i++){const x=-170+i*6.6,y=-236+Math.abs(x)*1.35;q.globalAlpha=x>10?.3:.12;q.lineWidth=x>10?2.4:1.6;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+(x>0?26:-22),y+70,x+(x>0?54:-50),y+190+hash(i)*60);q.stroke()}
 q.globalAlpha=.9;ch(q,'M-50,-196C-34,-226 -14,-246 2,-240C18,-232 30,-206 46,-192C36,-198 32,-184 24,-196C16,-206 10,-184 0,-198C-10,-210 -14,-186 -24,-198C-32,-204 -40,-190 -50,-196Z','#f4f1e8',0);q.restore();q.globalAlpha=.95;q.strokeStyle=INK;q.lineWidth=2.6;q.stroke(p);
 q.save();q.translate(-74,-128);q.scale(.82,.82);HORSE.forEach((d,i)=>{const on=B.big.length>i;if(B.end)return;q.globalAlpha=on?1:.75;q.strokeStyle=on?'#fffdf4':'#d9d6e6';q.lineWidth=on?i===6?5:6.4:2.6;q.setLineDash(on?[]:[1,7]);q.stroke(new Path2D(d))});q.restore()};
const sky=()=>{const T=tone0(),gold=S.sky==='gold';
 /* the sun is the clock: when it is down, the tide goes out */
 const f=S.mode==='big'||S.race||S.phase==='wait'?.25:clamp(1-S.left/S.tide,0,1),x=W*.14+f*W*.16,y=mix(T0+(B0-T0)*.2,cam.ay-(B0-T0)*.12,f*f),r=gold?44:26;
 if(S.sky!=='rain'){g.save();g.translate(x,y);const c=S.night?'#e8ecff':gold?'#ffb14a':'#f8dc7a';g.globalAlpha=.16;dot(g,0,0,r*1.9,c);g.globalAlpha=1;dot(g,0,0,r,c);if(S.night){g.globalAlpha=.3;dot(g,-8,-5,6,'#8f9cc8');dot(g,7,7,8,'#8f9cc8')}else{g.strokeStyle=c;g.lineWidth=2.4;g.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU+clock*.08,q=r+7,l=i%2?9:16;g.moveTo(Math.cos(a)*q,Math.sin(a)*q);g.lineTo(Math.cos(a)*(q+l),Math.sin(a)*(q+l))}g.stroke()}g.restore()}
 const n=S.sky==='rain'?7:S.land===6?6:4;for(let i=0;i<n;i++){const w=W+260,cx=((hash(i*31+S.land)*w-clock*(3+i)-cam.u*.012)%w+w)%w-130,cy=T0+(B0-T0)*(.1+hash(i*37)*.26),k=.6+hash(i*41)*.6;g.save();g.translate(cx,cy);g.scale(k,k);g.globalAlpha=S.night?.22:S.sky==='rain'?.6:.42;g.strokeStyle=S.sky==='rain'?'#a9b8c8':INK;g.lineWidth=2.4;g.stroke(pa('M-54,12C-70,8 -62,-10 -46,-8C-44,-24 -20,-28 -12,-14C0,-26 24,-22 24,-6C40,-14 58,-2 48,12Z'));g.lineWidth=5;g.globalAlpha*=.5;g.stroke(pa('M-40,6L36,6M-28,-2L14,-2M-8,-10L4,-10'));g.restore()}
};
const drawMount=()=>{const m=mpos();let a=1,x=m.x,y=m.y,r=0;if(S.land===7&&S.big.on)a=clamp((S.big.from-1500-S.me.u)/900,0,1);if(a<=0)return;mount();
 if(B.end){const t=clock*.35;x=W*.5+Math.sin(t*.4)*W*.36;y+=Math.sin(t*2)*13+16;r=Math.cos(t*2)*.05}
 g.save();g.globalAlpha=a*(S.night?.6:.95);g.translate(x,y);g.rotate(r);g.drawImage(MOUNT,-m.w*.75,-m.h*1.1,m.w*1.5,m.h*1.2);g.restore()};
/* hills far away, rolling too */
const far=()=>{const T=tone0(),mat=cam.u*.4;for(let l=0;l<2;l++){const base=cam.ay-(B0-T0)*(.075-l*.045)+(cam.y-150)*cam.z*.05*(l+1),amp=(17+l*13)*S.swell,k=.013-l*.003,v=(.1+l*.13),off=cam.u*v*.5+clock*8*(l+1),f=x=>base-amp*Math.sin((x+off)*k)-amp*.4*Math.sin((x+off)*k*2.3+1);
  g.beginPath();g.moveTo(-5,H);for(let x=-5;x<=W+12;x+=12)g.lineTo(x,f(x));g.lineTo(W+12,H);if(!l){const gp=W<700?250:330,o=off*1.0,m0=Math.floor((o-60)/gp);for(let m=m0;m<=m0+Math.ceil(W/gp)+1;m++){if(hash(m*13+S.land*7)<.22)continue;const X=m*gp+hash(m*5+3)*120-o;if(X<-70||X>W+70)continue;g.save();g.translate(X,f(X)+2);g.scale(1.05,1.05);g.globalAlpha=S.night?.5:.85;g.lineCap=g.lineJoin='round';FAR[S.land](g,clock,hash(m*3+1)>.55?1:0);g.restore()}g.globalAlpha=1;g.beginPath();g.moveTo(-5,H);for(let x=-5;x<=W+12;x+=12)g.lineTo(x,f(x));g.lineTo(W+12,H)}g.fillStyle=mixc(T.e,T.h,.34-l*.17);g.fill();g.strokeStyle=mixc(T.a,mixc(T.e,T.h,.5),.5-l*.2);g.lineCap='round';
  for(let j=0;j<4;j++){g.globalAlpha=(j?.5-j*.1:.95);g.lineWidth=j?1.5:2.2;g.setLineDash(j?[20,14,50,18]:[]);g.lineDashOffset=off*1.4+j*30;g.beginPath();for(let x=-5;x<=W+12;x+=12){const y=mix(f(x),base,j*.12)+j*(9+l*3);x<0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}g.setLineDash([]);g.globalAlpha=1}};
let TOP=[];const GX=7;
const onHill=(u,dy,k,f,tilt)=>{const y=height(S,u),a=Math.atan(slope(S,u));g.save();g.translate(sx(u),sy(y)+dy);g.rotate(-a*(tilt??.55));g.scale(k,k);f();g.restore()};
const scenery=()=>{const k=ks(),mat=ROLL*S.t,gap=[190,120,230,112,150,190,200,190][S.land],u0=cam.u-cam.rx/cam.z-120,u1=cam.u+(W-cam.rx)/cam.z+120,m0=Math.floor((u0+mat)/gap),m1=Math.ceil((u1+mat)/gap);
 if(S.mode==='big'&&S.land===7&&S.big.top){}
 for(let m=m0;m<=m1;m++){const h=hash(m*3+S.land*991);if(h<.36)continue;const u=m*gap-mat+hash(m*5)*90;if(u<S.pts[0].u+20)continue;if(S.big.on&&S.big.seen&&u>S.big.from+80&&u<S.big.to)continue;onHill(u,3,k*(.72+hash(m*9)*.3),()=>STAND_ON[S.land](g,hash(m*7),clock))}
 for(const o of S.goods){if(o.u<u0||o.u>u1)continue;if(o.k==='bell'){if(o.hit&&o.ring===undefined)o.ring=1;if(o.ring>0)o.ring=Math.max(0,o.ring-.006);onHill(o.u,3,k*.95,()=>church(g,o.ring||0,clock),.35)}else if(o.k==='sheep')onHill(o.u,1,k,()=>sheep(g,clock+o.n,o.hit),.9)}
 if(S.race&&sx(S.race.to)<W+90)onHill(S.race.to,2,k,()=>{for(const x of[-46,46])ln(g,x,2,x,-112,'#e8e2d0',5);ch(g,'M-46,-112H46V-86H-46Z','#f4f1e8',INK,2);for(let i=0;i<9;i++)for(let j=0;j<2;j++)if(i+j&1)ch(g,`M${-45+i*10},${-111+j*12}h10v12h-10z`,'#1b1c22',0);for(const s of[-1,1]){const w=Math.sin(clock*6+s)*3;ch(g,`M${s*46},-112v-22l${16},${6+w}l-16,8`,'#ef6a3c',INK,1.6)}},.3);
 for(const b of S.bits)if(!b.gone){if(b.k==='smoke')smokeUp(b,k);else if(b.to)railAlong(b,k)}};
const ground=()=>{const T=tone0(),n=Math.ceil(W/GX)+3;TOP.length=n;const u0=cam.u-cam.rx/cam.z,du=GX/cam.z;for(let i=0;i<n;i++)TOP[i]=sy(height(S,u0+(i-1)*du));
 const X=i=>(i-1)*GX,mat=(cam.u+ROLL*S.t)*cam.z,flat=TOP.reduce((a,b)=>a+b,0)/n+10,line=j=>{const f=Math.exp(-j*.17),d=j*(9+j*1.15);g.beginPath();for(let i=0;i<n;i++){const y=mix(flat,TOP[i],f)+d+Math.sin((X(i)+mat)*.021+j*2)*1.6;i?g.lineTo(X(i),y):g.moveTo(X(i),y)}};
 g.beginPath();g.moveTo(-GX,H+9);for(let i=0;i<n;i++)g.lineTo(X(i),TOP[i]);g.lineTo(W+GX*2,H+9);g.closePath();g.fillStyle=T.e;g.fill();g.save();g.clip();
 g.lineCap='round';g.lineJoin='round';const jn=Math.min(24,Math.ceil((H-Math.min(...TOP))/24)+5);
 for(let j=1;j<jn;j++){g.globalAlpha=clamp(.95-j*.033,.22,1);g.strokeStyle=j%4===3?T.b:T.a;g.lineWidth=j%3?2:3.2;g.setLineDash([34+j*7,12+j*2,70,16,14,10]);g.lineDashOffset=mat*(1-j*.012)+j*61;line(j);g.stroke()}
 g.setLineDash([]);g.globalAlpha=1;below(n,X,flat,mat);
 /* the way down shines: this is where to press */
 if(S.phase==='ride'||S.phase==='wait'){g.lineWidth=13;g.strokeStyle=S.me.hold&&!S.me.air?'#fff':T.b;for(let q=0;q<2;q++){g.globalAlpha=q?.5:.2;g.lineWidth=q?6:17;g.beginPath();let on=0;for(let i=1;i<n;i++){const d=TOP[i]-TOP[i-1];if(d>GX*.2){if(!on){g.moveTo(X(i-1),TOP[i-1]+5);on=1}g.lineTo(X(i),TOP[i]+5)}else on=0}g.stroke()}g.globalAlpha=1}
 if(S.land===3){g.strokeStyle=T.a;g.globalAlpha=.4;g.lineWidth=2;g.beginPath();const m0=Math.floor(mat/46);for(let j=1;j<9;j++)for(let m=m0-1;m<m0+W/46+2;m++){const x=(m+(j&1)*.5)*46-mat,i=x/GX+1,q=Math.floor(i);if(q<0||q>=n-1)continue;const y=k=>mix(flat,mix(TOP[q],TOP[q+1],i-q),Math.exp(-k*.17))+k*(9+k*1.15);g.moveTo(x,y(j)+2);g.lineTo(x,y(j+1)-2)}g.stroke()}
 if(S.land===5){g.strokeStyle='#ffffff';for(const[w,a]of[[34,.16],[20,.4]]){g.globalAlpha=a;g.lineWidth=w;g.beginPath();for(let i=0;i<n;i++)i?g.lineTo(X(i),TOP[i]):g.moveTo(X(i),TOP[i]);g.stroke()}}
 g.globalAlpha=1;g.restore();
 if(S.land===6){for(let p=0;p<2;p++){g.fillStyle=p?'#2a2632':mixc(T.a,'#ffffff',.4);const st=15,m0=Math.floor(mat/st);for(let m=m0-1;m<m0+W/st+3;m++){const at=x=>{const i=x/GX+1,q=clamp(Math.floor(i),0,n-2);return mix(TOP[q],TOP[q+1],i-q)},x0=m*st-mat,c=Math.min(6,Math.ceil(Math.abs(at(x0+st)-at(x0))/15)||1);for(let e=0;e<c;e++){const x=x0+e/c*st,r=13+hash(m*3+e*77)*10;g.beginPath();g.arc(x,at(x)+r*.62,r-(p?2.6:0),0,TAU);g.fill()}}}
  g.strokeStyle=T.a;g.lineWidth=2;g.globalAlpha=.6;g.beginPath();const st=62,m0=Math.floor(mat/st);for(let j=1;j<7;j++)for(let m=m0-1;m<m0+W/st+3;m++){if(hash(m*7+j*31)<.4)continue;const x=(m+(j&1)*.5)*st-mat,i=x/GX+1,q=clamp(Math.floor(i),0,n-2),y=mix(flat,mix(TOP[q],TOP[q+1],i-q),Math.exp(-j*.3))+j*(26+j*4);g.moveTo(x-16,y);g.arc(x-6,y,10,Math.PI,TAU);g.arc(x+13,y,9,Math.PI,TAU)}g.stroke();g.globalAlpha=1}
 /* grass: short strokes that belong to the ground, so they run through under the hill */
 const mt=ROLL*S.t,gp=[26,26,34,0,13,40,0,26][S.land],m0=Math.floor((u0+mt)/gp),m1=gp?Math.ceil((u0+W/cam.z+mt)/gp):m0;g.strokeStyle=mixc(T.a,'#ffffff',.25);g.lineWidth=1.8;g.beginPath();const gl=cam.z*34*[1,.7,.5,1,2,.4,1,.8][S.land];
 for(let m=m0;m<=m1&&gp;m++){const h=hash(m*17+S.land),u=m*gp-mt+h*16,i=(u-u0)/du+1,q=Math.floor(i);if(q<0||q>=n-1)continue;const y=mix(TOP[q],TOP[q+1],i-q),x=sx(u),s=Math.sin(clock*2.4+m*.6)*3+(S.gust>0?-7:0);g.moveTo(x,y+1);g.quadraticCurveTo(x+s*.3,y-gl*(.3+h*.4),x+s-3+h*6,y-gl*(.5+h*.6))}g.stroke();
 if(S.land===4){g.fillStyle='#f6dc78';for(let m=m0;m<=m1;m++){const h=hash(m*17+4),u=m*gp-mt+h*16,i=(u-u0)/du+1,q=Math.floor(i);if(q<0||q>=n-1||h<.3)continue;const s=Math.sin(clock*2.4+m*.6)*3+(S.gust>0?-7:0);g.save();g.translate(sx(u)+s-3+h*6,mix(TOP[q],TOP[q+1],i-q)-gl*(.55+h*.6));g.rotate(s*.06+.2);g.fillRect(-1.8,-7,3.6,9);g.restore()}}
 if(S.land===6)return tops();
 g.strokeStyle=mixc(T.a,'#ffffff',.55);g.lineWidth=3.6;g.beginPath();for(let i=0;i<n;i++)i?g.lineTo(X(i),TOP[i]):g.moveTo(X(i),TOP[i]);g.stroke();g.globalAlpha=.5;g.lineWidth=1.4;g.beginPath();for(let i=0;i<n;i++){const y=TOP[i]+4.5+Math.sin((X(i)+mat)*.05)*1.4;i?g.lineTo(X(i),y):g.moveTo(X(i),y)}g.stroke();g.globalAlpha=1;tops()};
/* the small scenes under the hills, each at its own place in the ground */
const below=(n,X,flat,mat)=>{const k=Math.max(.78,ks())*(W<700?.98:1),gap=350*k,L=UNDER[S.land];for(let r=0;r<2;r++)for(let o=mat*(.9-r*.08)+r*gap*.5,m0=Math.floor((o-130)/gap),m=m0;m<=m0+Math.ceil((W+260)/gap);m++){const h=hash(m*19+S.land*83+r*977);if(h<.12+r*.1)continue;const x=m*gap+hash(m*11+r)*60-o;if(x<-130*k||x>W+130*k)continue;if(S.land<7&&S.big.on){const u=cam.u+(x-cam.rx)/cam.z;if(u>S.big.from-60&&u<S.big.to-S.L.giant.wide*.4)continue}const i=clamp(Math.round(x/GX)+1,3,n-4),low=Math.max(TOP[i],TOP[Math.max(0,i-9)],TOP[Math.min(n-1,i+9)]),y=Math.max(low+66*k,mix(flat,TOP[i],.3)+(96+hash(m*29)*30)*k)+r*124*k;if(y>H+40)continue;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1;g.lineCap=g.lineJoin='round';L[(((m+r*2)%L.length)+L.length)%L.length](g,clock+m*1.7,h);g.restore()}g.globalAlpha=1};
const tops=()=>{const T=tone0();for(const b of S.bits)if(b.k==='pond')pondAlong(b);
 /* tops that crumble, tops that fold */
 for(const p of S.pts){g.globalAlpha=1;const x=sx(p.u);if(x<-200||x>W+200)continue;const y=sy(p.Y),k=ks();
  if(p.k==='crumb'){g.save();g.translate(x,y);g.scale(k,k);for(let i=0;i<13;i++){const a=(i/12-.5)*150,fy=Math.abs(a)*.18-6+Math.sin(clock*(p.used?9:5)+i*2)*(p.used?7:3);dot(g,a,fy,9+hash(i)*8,INK);dot(g,a+1,fy+2,6+hash(i)*7,'#4a4238')}g.strokeStyle=INK;g.lineWidth=2;for(let i=0;i<7;i++){const t=(clock*.8+hash(i*9))%1;g.globalAlpha=1-t;dot(g,-60-t*50-i*8,-10-t*26,3,INK)}g.restore()}
  if(p.k==='curl'&&!(S.tube&&S.tube.p===p)){g.save();g.translate(x,y);g.scale(k,k);const b=Math.sin(clock*2+p.w)*4;g.globalAlpha=p.used?.5:1;ch(g,`M6,2C-10,-46 -70,-66 -112,${-38+b}C-138,${-18+b} -138,${8+b} -122,${22+b}C-124,${2+b} -108,-16 -84,-14C-56,-12 -40,14 -34,46C-20,30 -6,14 6,2Z`,mixc(T.a,'#141619',.72),mixc(T.a,'#ffffff',.5),3);g.strokeStyle=T.a;g.lineWidth=2;g.stroke(pa('M-8,-14C-30,-46 -70,-54 -104,-34M-16,2C-34,-32 -66,-42 -98,-26M-24,18C-38,-14 -62,-28 -90,-20'));if(!p.used){g.globalAlpha=.5+.4*Math.sin(clock*5);g.fillStyle=T.b;g.beginPath();g.ellipse(-78,26,26,34,.5,0,TAU);g.fill()}g.restore()}}
};
/* a hill with a name has a face */
const face=p=>{let x,y;const k=Math.max(.5,S.L.giant.high*cam.z/250),Q=S.big,near=S.me.u>Q.from-900,won=Q.done||Q.won,wakeUp=near?1:0,duck=Q.ducking,T=tone0();p.lid=(p.lid??1)+((near||won?0:1)-(p.lid??1))*.08;g.save();const fu=p.u-S.L.giant.wide*.27;x=sx(fu);y=sy(height(S,fu));g.translate(x,y+88*k*Math.max(.3,Q.duck));g.scale(k,k*Math.max(.35,Q.duck));g.rotate(Math.sin(clock*.9)*.02);
 const lx=clamp((sx(S.me.u)-x)/160,-1,1)*6,ly=clamp((sy(S.me.y)-y-60)/160,-1,1)*5;
 for(const s of[-1,1]){dot(g,s*34,0,20,INK);dot(g,s*34,0,17.6,'#fffdf2');dot(g,s*34+lx,ly,7.5,'#1b1c22');dot(g,s*34+lx+2.4,ly-2.6,2.2,'#fff');g.save();g.beginPath();g.rect(s*34-22,-22,44,44*p.lid);g.clip();dot(g,s*34,0,20.5,mixc(T.a,'#141619',.4));g.restore();if(p.lid>.8){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(s*34,2,14,.3,Math.PI-.3);g.stroke()}
  g.strokeStyle=mixc(T.a,'#ffffff',.6);g.lineWidth=8;g.beginPath();const br=won?-12:duck?4:near?-2:-4;g.moveTo(s*54,-30+(won?-6:4));g.quadraticCurveTo(s*36,-40+br,s*15,-28+(near&&!won?9:-4));g.stroke()}
 g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(-6,14);g.quadraticCurveTo(-14,38,4,38);g.stroke();
 const m=won?'O':p.lid>.6?'z':duck?'smirk':'line';if(m==='O'){g.fillStyle='#101114';g.beginPath();g.ellipse(2,64,17,14+Math.sin(clock*6)*3,0,0,TAU);g.fill();g.stroke()}else{g.lineWidth=6;g.beginPath();if(m==='z'){g.moveTo(-14,60);g.quadraticCurveTo(2,54,18,60)}else if(m==='smirk'){g.moveTo(-26,56);g.quadraticCurveTo(6,82,30,52)}else{g.moveTo(-26,62);g.quadraticCurveTo(0,52,28,64)}g.stroke()}
 g.lineWidth=2.4;g.globalAlpha=.6;g.stroke(pa('M-74,26q-8,14 -2,30M76,24q10,14 4,32M-20,-58q20,-8 42,0M-12,-68q14,-5 28,0'));if(p.lid>.8){for(let i=0;i<3;i++){const t=(clock*.4+i/3)%1;g.globalAlpha=1-t;chalk(g,'z',56+t*30,-40-t*50,12+t*14,INK)}}g.restore()};
const bitsDraw=()=>{const k=ks(),x1=W+80;for(const b of S.bits){if(b.to||b.k==='smoke'||b.k==='pond')continue;const x=sx(b.u);if(x<-90||x>x1)continue;const y=sy(b.y);
 if(b.k==='daisy'){const w=Math.sin(clock*2.6+b.u*.02)*2;g.drawImage(FLOWER,x-13*k-2,y+w-13*k-2,26*k+4,26*k+4)}
 else if(b.k==='fare')waiting(b,k);else if(b.k==='hay'||b.k==='vat')onHill(b.u,3,k,()=>FX[b.k](g,clock,b),.8);else if(FX[b.k]){g.save();g.translate(x,y);g.scale(k,k);FX[b.k](g,clock+b.u,b);g.restore()}
 else{g.save();g.translate(x,y);g.scale(k,k);if(b.k==='kite'){g.strokeStyle='#8a8a94';g.lineWidth=1.2;const e=Math.max(60,(sy(height(S,b.u-90*k/cam.z))-y)/k);g.beginPath();g.moveTo(0,30);g.quadraticCurveTo(-60,30+(e-30)*.4,-90,e+2);g.stroke();kite(g,clock+b.u,['#ef6a8c','#7fd3dc','#f6a84a'][Math.floor(b.u/97)%3])}else if(b.k==='geese')for(const[i,j]of[[0,0],[-34,-20],[-36,18],[-68,-38],[-70,34]]){g.save();g.translate(i,j);g.scale(.8,.8);goose(g,clock+i);g.restore()}else{g.translate(0,26);couple(g,clock)}g.restore()}}};
let FLOWER;
const poseOf=(q,o={})=>{const t=clock,me=q.who==='me';if(o.pose)return{wind:.3,...o.pose};
 if(q.roll>0)return{c:.6,l:2.4,r:2.2,eyes:'cross',mouth:'flat',petals:1,wind:.4,lean:-.3};
 if(S.phase==='wait')return{c:.1+.06*Math.sin(t*2.4),l:.1+Math.sin(t*2.4)*.12,r:.3,wind:.25,eyes:'open',mouth:'smile'};
 if(!q.air)return q.hold||q.want?{c:.85,l:-.5,r:.5,lean:.35,eyes:'open',mouth:'flat',wind:1}:{c:.22,l:.45+Math.sin(t*5)*.1,r:.35,lean:.12,eyes:q.line>2?'happy':'open',mouth:q.line>2?'grin':'smile',wind:.8};
 if(q.spin)return{c:1,l:-1,r:-.9,eyes:'wide',mouth:'open',wind:.9};
 if(q.hang)return{c:0,l:.95,r:.95,lean:.55,eyes:'happy',mouth:'grin',wind:1};
 if(q.hold===1||q.want)return{c:.9,l:1.5,r:1.4,lean:.3,eyes:'wide',mouth:'flat',wind:1};
 return{c:.1,l:1,r:1.15,lean:.1,eyes:q.vy>0?'happy':'open',mouth:'open',wind:.9}};
const riderDraw=(q,o={})=>{const x=o.x??sx(q.u),y=o.y??sy(q.y),k=o.k||Math.max(.7,ks())*(q.who==='me'?1.12:.92);if(o.x===undefined&&(x<-80||x>W+80))return;g.save();g.translate(x,y-1);
 let a=q.a||0;if(q.spin)a=a*.4-q.spin*(q.sp||0)*TAU*1;const fall=q.roll>0?(1-q.roll/.75)*TAU:0;if(o.a!==undefined)a=o.a;q.sa=q.spin||o.a!==undefined?a:(q.sa??a)+(((a-(q.sa??a)+Math.PI)%TAU+TAU)%TAU-Math.PI)*.35;a=q.sa;
 const up=q.air||q.roll>0?26:0;g.translate(0,-up*k*.0);g.scale(k,k);g.translate(0,-(q.air?22:0));g.rotate(-a+fall);g.translate(0,q.air?22:0);
 const sq=q.squash||0;if(sq>0){g.scale(1+sq*.18,1-sq*.26)}
 DRAWN[q.T.id](g);if(q.who==='me'&&B.star.includes(q.T.id))for(let i=0;i<4;i++){const a=Math.sin(clock*5+i*1.9);if(a>0){const x=-44+i*29,y=-6-(i%2)*10,r=7*a;ch(g,`M${x-r},${y}L${x+r},${y}M${x},${y-r}L${x},${y+r}`,null,'#ffe07a',2.2)}}g.translate(q.T.id==='pew'?14:0,-STAND[q.T.id]);const rides=q.who==='me'&&S.fare&&!q.roll;if(rides)g.translate(9,0);
 if(q.T.id==='pew'&&q.who==='me'){for(const i of S.fare?[-10]:[-34,-10]){g.save();g.translate(i-14,2);g.scale(.82,.82);person(g,i<-20?LOOK.fen:LOOK.plum,{c:.8,l:1.2+Math.sin(clock*4+i)*.4,r:1.4,eyes:'happy'},clock);g.restore()}g.translate(12,0)}
 if(q.T.id==='sofa'||q.T.id==='rocker')g.translate(0,1);
 person(g,q.who==='me'?myLook():LOOK[q.who],poseOf(q,o),clock+(q.id==='me'?0:3));if(rides){g.translate(q.T.id==='pew'?-56:-36,1);g.scale(.8,.8);figure(g,S.fare.f.id,clock,S.fare.glad?1:0,0)}g.restore()};
const line=()=>{if(trail.length<2)return;const L=S.me.line,c=L>=8?'#ffd24a':L>=5?'#ffe48a':L>=2?'#fff4c2':'#ffffff';g.lineJoin=g.lineCap='round';for(let p=0;p<2;p++){g.strokeStyle=p?c:L>=3?'#ffb84a':'#cfe4ff';g.lineWidth=p?2.4+Math.min(L,8)*.35:9+Math.min(L,8)*1.5;g.globalAlpha=p?.95:.2;g.beginPath();trail.forEach((t,i)=>{const x=sx(t.u),y=sy(t.y)-5;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}g.globalAlpha=1};
const tubeDraw=()=>{const T=S.tube,q=S.me,tn=tone0(),R=Math.min(W*.4,(B0-T0)*.3,230),cx=W<700?W*.5:W*.5,cy=T0+(B0-T0)*.47,[c,w]=band(S,T),A=y=>mix(1.25,5.35,y),k=ease(Math.min(1,T.t*4));
 g.fillStyle=S.night?'#0b0d16':'#101114';g.globalAlpha=k*.94;g.fillRect(0,0,W,H);g.globalAlpha=k;g.save();g.translate(cx,cy);const sc=mix(1.5,1,k);g.scale(sc,sc);g.lineCap='round';
 /* the wall runs round and round */
 for(let i=0;i<15;i++){const r=R*(1.03+i*.105+i*i*.006),e=i/15;g.strokeStyle=i%4===2?tn.b:tn.a;g.globalAlpha=k*(.75-e*.6);g.lineWidth=2+i*.35;g.setLineDash([40+i*9,16+i*2,90,20]);g.lineDashOffset=-clock*(360+T.t*36)+i*77;g.beginPath();g.ellipse(0,0,r,r*(.95+e*.1),0,.62-e*.2,5.7+e*.28);g.stroke()}g.setLineDash([]);
 /* the way out */
 for(let i=0;i<7;i++){const y=(i-3)*.2;g.globalAlpha=k*(.5-Math.abs(i-3)*.1);g.strokeStyle=i%2?'#fffbe2':tn.b;g.lineWidth=3;g.setLineDash([26,18]);g.lineDashOffset=clock*260+i*31;g.beginPath();g.moveTo(R*.95,y*R*.5);g.lineTo(R*2.4,y*R*1.5);g.stroke()}g.setLineDash([]);
 /* the bright place */
 g.globalAlpha=k;const glow=T.in?1:.6;for(const[lw,al]of[[46,.16],[30,.28],[9,.95]]){g.globalAlpha=k*al*glow;g.strokeStyle=lw>10?tn.b:'#fffbe2';g.lineWidth=lw;g.beginPath();g.arc(0,0,lw>10?R*.92:R*1.0,A(c-w),A(c+w));g.stroke()}
 g.globalAlpha=k;for(const s of[-1,1]){const a=A(c+s*w);ln(g,Math.cos(a)*R*.8,Math.sin(a)*R*.8,Math.cos(a)*R*1.03,Math.sin(a)*R*1.03,'#fffbe2',3)}
 /* crumbling ends */
 for(let i=0;i<9;i++)for(const e of[0,1]){const a=A(e?1.02+i*.012:-.02-i*.012)+Math.sin(clock*8+i)*.03;dot(g,Math.cos(a)*R*(.84+i*.03),Math.sin(a)*R*(.84+i*.03),8+hash(i)*5,i%2?INK:mixc(tn.a,'#ffffff',.5))}
 /* how long so far: eight marks */
 for(let i=0;i<8;i++){const a=2.2+i*.27,on=T.t>i+.5;g.globalAlpha=k*(on?1:.3);dot(g,Math.cos(a)*R*.5+R*.16,Math.sin(a)*R*.5,on?5:3.4,on?'#ffd24a':INK)}
 g.restore();g.globalAlpha=1};
const tubeRider=()=>{const T=S.tube,q=S.me,R=Math.min(W*.4,(B0-T0)*.3,230),A=y=>mix(1.25,5.35,y);g.save();g.translate(W*.5,T0+(B0-T0)*.47);
 /* the way out, on top of the grain so it is seen */
 for(let i=0;i<3;i++){const t=(clock*.9+i/3)%1,ax=R*(.42+t*.55);g.globalAlpha=ease(Math.min(1,T.t*4))*Math.sin(t*Math.PI);g.strokeStyle='#fffbe2';g.lineWidth=6;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(ax,-17);g.lineTo(ax+15,0);g.lineTo(ax,17);g.stroke()}
 g.globalAlpha=1;const a=A(T.y),bx=Math.cos(a)*R*.96,by=Math.sin(a)*R*.96;
 for(let i=1;i<9;i++){const b=A(clamp(T.y-T.v*i*.03,0,1))-i*.0,z=1-i/9;g.globalAlpha=z*.5;dot(g,Math.cos(b)*R*.97-i*7*Math.sin(b)*-1,Math.sin(b)*R*.97-i*7*Math.cos(b),z*7,q.line>2?'#ffd24a':'#fff')}
 g.globalAlpha=1;riderDraw(q,{x:bx,y:by,k:.92,a:Math.PI/2-a+(T.out>0?Math.sin(clock*40)*.12:0),pose:{c:q.hold?.8:.25,l:q.hold?-.4:.9,r:.6,wind:1,lean:.2,eyes:T.in?'happy':'wide',mouth:T.in?'grin':'open'}});g.restore();g.globalAlpha=1};
const weather=()=>{const n=Math.round(W/9);if(S.sky==='rain'){g.strokeStyle='#a9c8e8';g.lineWidth=1.6;g.globalAlpha=.55;g.beginPath();for(let i=0;i<n;i++){const v=700+hash(i)*300,y=(hash(i*3)*H+clock*v)%(H+60)-30,x=((hash(i*7)*W*1.4-clock*v*.32-cam.u*.2)%(W*1.2)+W*1.2)%(W*1.2)-W*.1;g.moveTo(x,y);g.lineTo(x-7,y+20)}g.stroke();g.globalAlpha=1}
 if(S.gust>0){g.strokeStyle='#dcebff';g.lineWidth=2.2;const a=Math.min(1,S.gust);for(let i=0;i<9;i++){const x=((hash(i*5)*W+clock*(330+i*30))%(W+260))-160,y=T0+70+hash(i*11)*(cam.ay-T0-40)+Math.sin(clock*2+i)*8-(clock*40+i*30)%50;g.globalAlpha=a*.6;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+50,y-14,x+90,y+12,x+130,y-8);if(i%3===0)g.bezierCurveTo(x+156,y-22,x+140,y-34,x+128,y-22);g.stroke()}g.globalAlpha=1}
 if(S.land===5||S.land===2||S.land===6){g.fillStyle=S.land===5?'#fff':tone0().s;g.globalAlpha=.7;for(let i=0;i<n*.8;i++){const y=(hash(i*3)*H+clock*(30+hash(i)*40))%H,x=((hash(i*7)*W-clock*20-cam.u*(.15+hash(i)*.2))%W+W)%W;g.fillRect(x,y,S.land===5?2.6:1.6,S.land===5?2.6:1.6)}g.globalAlpha=1}};
const bubble=(x,y,t,s)=>{const L=wrap(t,s||10.5,Math.min(210,W*.55)),w=Math.max(...L.map(l=>wide(l,s||10.5)))+24,h=L.length*17+16;x=clamp(x,w/2+8,W-w/2-8);g.save();g.translate(x,y-h);const p=new Path2D();p.roundRect(-w/2,0,w,h,12);g.fillStyle='#f4f1e8';g.fill(p);g.beginPath();g.moveTo(-9,h-1);g.lineTo(-13,h+11);g.lineTo(6,h-1);g.fill();L.forEach((l,i)=>chalk(g,l,0,21+i*17,s||10.5,'#1b1c22','c',1.5));g.restore()};
const partsDraw=()=>{for(const p of parts){const l=p.t/p.d,x=p.fix?p.x:sx(p.u),y=p.fix?p.y:sy(p.y);g.globalAlpha=Math.max(0,1-l)*(p.al||1);
 if(p.k==='ring'){g.strokeStyle=p.c;g.lineWidth=(1-l)*5+.5;g.beginPath();g.ellipse(x,y,p.r*ease(l*1.4),p.r*.32*ease(l*1.4),-(p.a||0),0,TAU);g.stroke()}
 else if(p.k==='petal'){g.save();g.translate(x,y);g.rotate(p.w+l*6);flower(g,0,0,p.r);g.restore()}
 else if(p.k==='ray'){const a=p.w,r0=p.r*(.4+l*.9);ln(g,x+Math.cos(a)*r0,y+Math.sin(a)*r0,x+Math.cos(a)*(r0+p.l*(1-l)),y+Math.sin(a)*(r0+p.l*(1-l)),p.c,3)}
 else{g.fillStyle=p.c;const r=p.r*(1-l*.5);g.fillRect(x-r,y-r,r*2,r*2)}}g.globalAlpha=1;
 let row=0;for(const p of pops){const l=p.t/p.d,a=Math.min(1,(1-l)*3.5),s=(p.s||17)*(1+.5*Math.max(0,1-p.t*9)),y=T0+130+p.row*46-ease(l)*8;g.globalAlpha=a;const w=wide(p.a,s)/2+22;g.save();g.translate(W/2,y);g.rotate(p.tw);const bw=Math.max(w+(p.n?24:0),p.b?wide(p.b,10.5)/2+12:0);g.fillStyle='rgba(16,17,20,.82)';g.fillRect(-bw,-s-7,bw*2,s+(p.b?33:17));chalk(g,p.a,p.n?-wide('+'+p.n,s*.8)/2-8:0,0,s,p.c||INK,'c');if(p.n){const x=wide(p.a,s)/2-wide('+'+p.n,s*.8)/2+4;chalk(g,'+'+p.n,x,0,s*.8,'#ffd24a');flower(g,x+wide('+'+p.n,s*.8)+11,-s*.36,8)}if(p.b)chalk(g,p.b,0,19,10.5,'#d8d4c8','c');g.restore()}g.globalAlpha=1};
/* somebody who just got off goes up with a balloon. And nothing is said on top of the big words */
let off=null;const free=y=>!pops.some(p=>p.t<p.d-.2&&T0+130+p.row*46+30>y);
const balloon=()=>{if(off){const u=off.t,k=.8*ks(),low=B0-T0<620,x=off.x-10+u*(low?-30:52),y=off.y-26-u*(low?12:34);g.globalAlpha=clamp((off.d-u)*2.5,0,1);g.save();g.translate(x,y);g.scale(k,k);ch(g,'M0,-62C6,-84 2,-96 4,-112',null,INK,1.6);ch(g,'M4,-112C-22,-118 -24,-160 4,-162C32,-160 30,-118 4,-112Z',off.good?'#f6c93e':'#8fa4c8',INK,2);g.save();figure(g,off.f,clock,off.good?1:-1,off.good);g.restore();g.restore();g.globalAlpha=1}};
const hud=()=>{if(S.phase==='top')return;const y=T0+31,n=String(Math.round(shownD));if(B.total){flower(g,25,y-1,11);chalk(g,n,41,y+6.5,14,INK)}
 const x0=Math.max(41+wide(n,14)+20,W*.3),x1=W-74;if(S.phase==='ride'&&x1-x0>60&&S.mode!=='night'){let f;if(S.race)f=clamp(S.me.u/S.race.to,0,1);else if(S.mode==='big')f=clamp(S.big.on?mix(.7,1,(S.me.u-S.big.from+1500)/2200):S.count/(S.big.at+1)*.7,0,1);else f=1-S.left/S.tide;g.strokeStyle='#8a8c98';g.lineWidth=2;g.setLineDash([3,6]);g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();g.setLineDash([]);ln(g,x0,y,mix(x0,x1,f),y,INK,3);if(S.mode==='big'){ch(g,`M${x1-13},${y+8}Q${x1},${y-22} ${x1+13},${y+8}Z`,tone0().a);dot(g,x1-4,y-1,1.7,BLACK);dot(g,x1+4,y-1,1.7,BLACK);dot(g,mix(x0,x1-14,f),y,6,'#ef6a3c')}else if(S.race){ln(g,x1,y+9,x1,y-13,INK,2.4);ch(g,`M${x1},${y-13}l13,5l-13,5z`,'#ef6a3c',INK,1.4);const F=S.race.f;for(const[v,c,r]of[[clamp(F.u/S.race.to,0,1),LOOK[F.who].coat,6.4],[f,'#ef6a3c',7.4]]){dot(g,mix(x0,x1-4,v),y,r+1.6,INK);dot(g,mix(x0,x1-4,v),y,r,c)}}else{dot(g,mix(x0,x1,f),y,7.5,BLACK);dot(g,mix(x0,x1,f),y,6.4,'#f8dc7a')}}
 if(S.mode==='night'&&S.phase==='ride'){chalk(g,S.R.hills+' hills',x0,y+5,12,'#cfd8ff');ln(g,x0,y+14,x0+Math.max(0,(x1-x0)*Math.min(1,S.left/60)),y+14,'#f6e37a',3)}
 /* the line: marks in fives, like counting on a wall */
 const L=S.me.line;if(L>0&&S.phase!=='done'){const c=L>=5?'#ffd24a':INK,s=1+Math.max(0,.35-lineT)*1.4;const few=S.fare&&W<430?10:20,m=Math.min(L,few);g.fillStyle='rgba(16,17,20,.62)';g.beginPath();g.roundRect(8,T0+51,Math.max(L>=2?54:0,Math.floor((m-1)/5)*42+((m-1)%5+1)*8+16),L>=2?50:31,10);g.fill();g.save();g.translate(16,T0+66);g.scale(s,s);for(let i=0;i<m;i++){const f=Math.floor(i/5)*42,j=i%5;j<4?ln(g,f+j*8+2,-9,f+j*8+(hash(i)-.5)*3+2,9,c,3):ln(g,f-3,6,f+31,-6,c,3)}g.restore();if(L>=2)chalk(g,'×'+times(S,S.me).toFixed(1).replace('.0',''),17,T0+94,12,c)}
 /* who is on board, and what they would like */
 if(S.fare&&S.phase!=='done'){const F=S.fare,f=F.f,n=sofar(S),ok=pleased(S),few=f.n>1&&f.n<12,s=12,t=f.ask,w=Math.min(W-96,Math.max(wide(t,11)+20,few?f.n*13+20:0,f.n>=12?120:0)),h=few||f.n>=12?44:29,x=W-10-w,y=T0+56;g.fillStyle=ok&&f.n?'rgba(30,58,36,.92)':n<0?'rgba(58,30,30,.92)':'rgba(16,17,20,.84)';g.beginPath();g.roundRect(x,y,w,h,10);g.fill();chalk(g,t,x+10,y+19,fit(t,11,w-20),n<0?'#c8a8a4':INK);if(few)for(let i=0;i<f.n;i++){dot(g,x+16+i*13,y+32,4.6,i<n?'#a6f0a0':'#4a4c56')}else if(f.n>=12){const p=clamp(n/f.n,0,1);ln(g,x+12,y+32,x+w-12,y+32,'#4a4c56',5);if(p>.02)ln(g,x+12,y+32,x+12+(w-24)*p,y+32,ok?'#a6f0a0':'#ffd24a',5)}}
 if(S.me.hi>0&&S.me.words&&!S.tube){const y=sy(S.me.y)-92*ks();if(free(y-40))bubble(sx(S.me.u)-10,y,S.me.words);else S.me.hi=Math.max(S.me.hi,1.2)}

 /* what you came for, for the first few seconds */
 if(S.watch&&S.watch.length&&S.phase==='ride'&&S.t<5&&!pops.length&&S.me.line<2&&B.rides){g.globalAlpha=clamp((5-S.t)*1.5,0,1)*clamp(S.t*4,0,1);const ls=S.watch.filter(i=>!B.dares[S.land].includes(i)).map(i=>asks(B,S.land,i));if(ls.length){g.fillStyle='rgba(16,17,20,.92)';g.beginPath();g.roundRect(8,T0+101,Math.max(...ls.map(s=>wide(s,11.5)))+46,ls.length*27+6,10);g.fill()}ls.forEach((s,j)=>{const y=T0+122+j*27;g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(17,y-11,14,14);chalk(g,s,40,y+1,11.5,INK)});g.globalAlpha=1}
 /* where Cordelia is, when it matters */
 if(S.phase==='ride'&&!S.tube&&S.watch)for(const f of S.folk)if(S.race||f.who==='cord'&&S.watch.some(i=>DARE[S.land][i][0]==='pass')){const x=sx(f.u);if(x>W||x<0){const r=x>W,y=cam.ay-90,s=FOLK.find(x=>x.id===f.who).name,w=wide(s,10)+30;g.fillStyle='#f4f1e8';g.beginPath();g.roundRect(r?W-w-6:6,y,w,24,8);g.fill();chalk(g,s,r?W-w+4:26,y+17,10,'#1b1c22','l',1.5);chalk(g,r?'>':'<',r?W-19:11,y+17,10,'#d8553f','l',2.2)}}
 const sn=!B.mute;g.save();g.translate(W-31,T0+31);ch(g,'M-13,-5h6l8,-7v24l-8,-7h-6z',sn?INK:'#8a8c98',0);g.strokeStyle=sn?INK:'#8a8c98';g.lineWidth=2.6;g.beginPath();if(sn){g.arc(2,0,7,-.8,.8);g.moveTo(9.6,-8);g.arc(2,0,12,-.8,.8)}else{g.moveTo(5,-5);g.lineTo(13,5);g.moveTo(13,-5);g.lineTo(5,5)}g.stroke();g.restore()};
const follow=(dt,snap)=>{const q=S.me,alt=Math.max(0,q.y-height(S,q.u)),gy=(height(S,q.u)+height(S,q.u+330)*1.2)/2.2,b0=clamp((B0-T0)/640,.72,1.12)*(W>=700?.58:.43);let z=b0/(1+Math.max(0,alt-90)/560),y=mix(gy,q.y,.42)+20;
 if(S.phase==='top'){z=b0*.92;y=q.y+10}else if(S.big.on&&S.land<7&&S.big.seen&&!S.big.won){z*=.64;y=mix(gy,q.y,.7)}
 z=Math.max(z,b0*.42);const k=snap?1:1-Math.exp(-dt*3),k2=snap?1:1-Math.exp(-dt*7);cam.z+=(z-cam.z)*k;cam.y+=(y-cam.y)*k2;
 /* the rider never leaves the picture */
 const lo=T0+130,hi=B0-(B0-T0)*.2,ry=sy(q.y);if(ry<lo)cam.y+=(lo-ry)/cam.z;else if(ry>hi)cam.y-=(ry-hi)/cam.z;cam.u=q.u-(calmly()?0:clamp((q.v-500)*.02,-10,20))};
const horseAt=()=>{ /* the horse, once it is up */
 if(S.land===7&&S.big.top){const q=S.me,t=topT,k=ks()*1.5;if(S.phase==='top'){const u=S.big.u+165,y=sy(height(S,u));g.save();g.translate(sx(u)+20,y+(1-ease((t-2.6)/1.6))*60*k);g.scale(-k,k);const up=ease((t-2.6)/1.6);g.globalAlpha=clamp((t-.6)/1.2,0,1);g.rotate(-(1-up)*.5);running(g,t>4.4?Math.sin(t*3)*.15:0,{shut:t<2});g.restore();g.globalAlpha=1}
  else{const u=q.u+230,gh=height(S,u);horseY=Math.max(gh,horseY+(Math.max(gh,q.y-30)-horseY)*.12);g.save();g.translate(sx(u),sy(horseY));g.rotate(-Math.atan(slope(S,u))*.5);g.scale(k,k);running(g,clock*11,{run:S.phase!=='done'});g.restore()}}
 else if(S.me.T.id!=='horse'&&(S.mode==='night'||B.end&&S.phase!=='wait')){const x=W*.62+Math.sin(clock*.23)*W*.22,k=.42;g.save();g.globalAlpha=.7;g.translate(x,cam.ay-(B0-T0)*.05-14+Math.sin(clock*1.1)*12);g.scale(k,k);running(g,clock*10,{run:1});g.restore()}};
let horseY=0;
const draw=()=>{g=g0;g.setTransform(D,0,0,D,0,0);paper();g.drawImage(PAPER,0,0,W,H);g.save();if(shake>0&&!calmly())g.translate(Math.sin(clock*70)*shake*6,Math.cos(clock*63)*shake*5);
 sky();drawMount();if(!(S.land===7&&S.big.top))horseAt();far();scenery();ground();if(S.land===7&&S.big.top)horseAt();weather();if(S.tube)tubeDraw();g.restore();const ox=((cam.u+ROLL*S.t)*cam.z*(calmly()?0:1))%320;g.save();g.translate(-ox,0);g.fillStyle=GRAIN;g.fillRect(0,0,W+320,H);g.restore();
 g.save();if(shake>0&&!calmly())g.translate(Math.sin(clock*70)*shake*6,Math.cos(clock*63)*shake*5);if(S.tube)tubeRider();else{for(const p of S.pts)if(p.k==='giant'&&!p.i)face(p);line();bitsDraw();for(const f of S.folk)if(!f.wait&&sy(f.y)>T0+62)riderDraw(f);riderDraw(S.me)}g.restore();
 g.save();g.globalAlpha=.34;g.translate(-(ox*.7)%320,-90);g.fillStyle=GRAIN;g.fillRect(0,0,W+640,H+90);g.restore();
 balloon();partsDraw();hud();
 if(!S.tube&&!off)for(const f of S.folk)if(f.hi>0&&!f.wait&&free(Math.min(sy(f.y),Math.abs(sx(f.u)-cam.rx)<130?sy(S.me.y):1e4)-88*ks()-40)&&sx(f.u)>10&&sx(f.u)<W-10)bubble(sx(f.u),Math.min(sy(f.y),Math.abs(sx(f.u)-cam.rx)<130?sy(S.me.y):1e4)-88*ks(),f.words);
 overlay();if(wipe>0){g.globalAlpha=wipe;g.fillStyle=BLACK;g.fillRect(0,0,W,H);g.globalAlpha=1}};

/* ---------- state */
const KEY='hill-tide-1';let B,S,panel=null,buttons=[],page=0,last=null,NEXT=null,still=false,on=true,raf=0,prev=0,acc=0,speed=1,drive=null,only=0,shownD=0,lineT=9,topT=0,idle=0,lastSave=0,freeze=0,rideLine=[],bootSeed=0;
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;let reduced=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',e=>reduced=e.matches);
const load=()=>{try{return mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){return freshBook()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
B=load();if(!B.seed)B.seed=1+Math.floor(Math.random()*1e9);
const nextOpts=()=>{const big=B.at===7?B.land===7&&!B.end:ready(B,B.at);return{land:B.at,mode:nightOn?'night':big?'big':'ride'}};let nightOn=false,cardIn=0,wakeIn=0;
/* the next ride is made as soon as the last one ends, so its weather can be shown. Changing what you ride keeps the same weather. */
const nextRide=again=>{if(!again)bootSeed=B.seed=(B.seed*16807+11)%2147483647;const o=nextOpts();NEXT=start(B,{...o,seed:bootSeed})};
const put=s=>{S=s;off=null;cardIn=wakeIn=0;trail=[];rideLine=[];parts.length=0;topT=0;idle=0;still=false;lineT=9;horseY=0;follow(0,1)};
const live=t=>{document.getElementById('live').textContent=t};

/* ---------- small things that fly about */
const bit=(k,u,y,o)=>{if(parts.length<170)parts.push({k,u,y,t:0,d:.6,r:3,c:INK,vu:0,vy:0,...o})};
const dust=(n,q,c,pow)=>{for(let i=0;i<n;i++)bit('dust',q.u-10+Math.random()*20,q.y+4,{vu:(q.air?q.vx:q.v)*.45+(Math.random()-.6)*pow,vy:Math.random()*pow*.9,r:1.2+Math.random()*2.4,d:.35+Math.random()*.5,c,gr:500})};
const pop=(a,o={})=>{if(o.tick)a='✓'+a;let row=0;while(pops.some(p=>p.row===row&&p.t<p.d-.25))row++;if(row>2){const k=[2,1,0].map(r=>pops.find(p=>p.row===r&&!p.keep)).find(Boolean)||o.keep&&pops.find(p=>p.row===2);if(!k)return;row=k.row}for(let i=pops.length;i--;)if(pops[i].row===row)pops.splice(i,1);pops.push({a,t:0,d:1.5,row,tw:(Math.random()-.5)*.05,...o})};
const rays=(n,x,y,c,r)=>{for(let i=0;i<n;i++)parts.push({k:'ray',fix:1,x,y,w:i/n*TAU,t:0,d:.5,r:r||50,l:34,c})};
const WORDS={oram:['Morning! Second delivery.','Letter for you. Later.','Not my hill, sorry!'],fen:['Knees, dear!','I ironed this one flat.','Lovely day for it.'],cord:['Oh. You again.','Do try to keep up.','That is a door.'],plum:['Bless this hill!','Is it slowing down?','I left the oven on!'],meg:['MOVE OVER!','Best. Bath. Ever.','WAAAHEY!'],tolly:['Zzz...','Five more hills...','Zzz. Left a bit.'],odd:['It is lower than I thought.','Nice planet.','Which way is up?']};
const events=()=>{for(const e of S.ev){const q=S.me,T=tone0();switch(e.k){
 case'go':live('Off you go');puff(300,.5,.2,900);break;
 case'daisy':SND.daisy();bit('petal',e.u,e.y,{r:9,d:.3,vy:80,w:0,vu:q.v*.6});break;
 case'up':SND.up();dust(5,q,T.a,130);break;
 case'spin':SND.spin(e.n||0);break;case'turned':bit('ring',q.u,q.y+30,{r:44,d:.3,c:'#fff'});break;
 case'land':q.squash=1;SND.land(e.grade,e.line);if(e.grade===2){lineT=0;bit('ring',q.u,q.y,{r:70+Math.min(e.line,8)*9,a:q.a,d:.42,c:e.line>=5?'#ffd24a':T.b});dust(6+Math.min(e.line,8),q,T.a,170);if(e.line===5){pop('Singing!',{c:'#ffd24a',b:'the line pulls daisies in'});rays(12,cam.rx,sy(q.y),'#ffd24a')}}else dust(e.grade?6:14,q,INK,e.grade?150:240);if(!e.grade&&!calmly())shake=.35;if(B.rides===0&&e.grade===2)B.seen.ok=(B.seen.ok||0)+1;break;
 case'broke':break;
 case'trick':{const K=TRICK[e.id];pop(K.name,{n:e.n,b:e.fresh?'the first time':'',s:15+e.size*3.5,d:1.35+e.size*.3,c:e.size>1?'#ffd24a':e.size?'#ffe9a8':INK});SND.trick(e.size,q.line);if(e.size>1){freeze=.06;rays(8+e.size*5,cam.rx,sy(q.y)-20,'#ffd24a',40+e.size*16);if(e.size>2&&!calmly())shake=.4}if(e.id==='sheep')SND.sheep();break}
 case'fall':SND.fall();if(!calmly())shake=.7;for(let i=0;i<13;i++)bit('petal',q.u+Math.random()*30,q.y+20,{r:4+Math.random()*5,vu:250+Math.random()*420-160,vy:120+Math.random()*380,d:1+Math.random()*.5,w:Math.random()*6,gr:800});dust(16,q,T.a,260);pop('Face full of daisies',{n:e.n,s:14});break;
 case'saved':q.squash=1;pop('The sofa took that one',{s:13});SND.land(0,0);break;case'bounce':q.squash=1;pop('Boing',{s:15,c:T.b});tone(200,.3,.2,'sine',0,520);break;
 case'crumb':SND.crumb();dust(26,q,INK,260);if(!calmly())shake=.5;break;
 case'kite':SND.kite();pop('Kite!',{n:e.n,s:15});rays(8,sx(e.u),sy(e.y),'#ef6a8c',30);break;
 case'geese':SND.geese();pop('Lift!',{n:e.n,s:15,b:'the geese don\'t mind'});break;
 case'bell':SND.bell();pop('Ding dong',{n:e.n,s:14});for(let i=0;i<3;i++)bit('ring',e.u,e.y,{r:70+i*30,d:.5+i*.2,c:'#f6c93e',vu:-ROLL});break;
 case'wed':SND.wed();pop('Congratulations!',{n:e.n,s:19,c:'#ffd24a',b:'you caught the flowers'});for(let i=0;i<22;i++)bit('petal',e.u,e.y+40,{r:4+Math.random()*7,vu:q.v*.7+(Math.random()-.5)*500,vy:Math.random()*500,d:1.4,w:Math.random()*6,gr:600});break;
 case'hay':SND.hay();q.squash=1;for(let i=0;i<16;i++)bit('ray0',e.u+(Math.random()-.5)*60,e.y+20,{c:i&1?'#e0b544':'#fbe69a',r:2+Math.random()*3,vu:q.vx*.6+(Math.random()-.5)*420,vy:150+Math.random()*420,d:.8+Math.random()*.4,gr:700});pop('Hay!',{n:e.n,s:15});break;
 case'vat':SND.vat();for(let i=0;i<20;i++)bit('drop',e.u+(Math.random()-.5)*70,e.y+20,{c:i%3?'#a85ae0':'#d8a8ff',r:2+Math.random()*3.4,vu:(q.air?q.vx:q.v)*.7+(Math.random()-.5)*480,vy:120+Math.random()*460,d:.7+Math.random()*.5,gr:900});pop('Splosh!',{n:e.n,s:15,c:'#d8a8ff',b:'slippery'});break;
 case'whirl':SND.whirl();pop('Round we go!',{n:e.n,s:15,c:'#f5c46c'});break;
 case'smoke':SND.smoke();pop('Somebody is cooking',{n:e.n,s:13});break;
 case'pond':SND.pond();pop('Wheee!',{n:e.n,s:15,c:'#bfe8ff'});dust(14,q,'#d8f4ff',240);break;
 case'para':SND.sheep();pop('Sorry, sheep',{n:e.n,s:14});break;
 case'rail':SND.up();lineT=0;pop(e.kind==='bow'?'On the rainbow':'On the wind',{s:16,c:e.kind==='bow'?'#ffb0d0':'#bfe0ff'});break;
 case'note':pluck(PENTA[Math.min(12,e.i%13)]+(e.i%26>12?12:0),.1,.32);bit('petal',q.u,q.y+20,{r:6,d:.4,vy:60,w:0});break;
 case'offrail':if(e.n)pop(e.kind==='bow'?'The end of the rainbow':'Let go',{n:e.n,s:14});break;
 case'board':{const f=FARE.find(f=>f.id===e.id);q.squash=1;SND.board();q.hi=2.4;q.words=f.hi;live(f.name+'. '+f.ask);break}
 case'bye':{const f=FARE.find(f=>f.id===e.id);const words=e.fell&&!e.good?'I will walk.':e.good?f.bye:f.sad;off={f:e.id,good:e.good,t:0,d:2.6,x:Math.max(34,sx(q.u)-26),y:sy(q.y)-14};if(e.fell)for(let i=0;i<4;i++)bit('petal',q.u-20,q.y+40,{r:6,vu:200,vy:300,d:1,w:i,gr:700});e.good?SND.happy():SND.tap();q.hi=0;if(e.hat){B.seen.hatnew=1;freeze=.3}pop(f.name,{n:e.n,s:14,c:e.good?'#a6f0a0':INK,d:2.6,b:words});if(e.hat){pop(HATS[e.hat]+'!',{keep:1,s:18,d:3.4,c:'#ffd24a',b:'a present for you'});SND.dare();rays(14,cam.rx,sy(q.y)-40,'#ffd24a',44)}save();break}
 case'pass':{const f=S.race.f;if(e.lead>0){pop('You are ahead',{s:13,c:'#a6f0a0',d:1.1});SND.up()}else{pop(FOLK.find(x=>x.id===f.who).name+' is ahead',{s:13,d:1.1});tone(hz(4),.16,.1,'triangle',0,hz(0))}if(!(f.hi>0)&&Math.random()<.6){f.hi=1.8;f.words=WORDS[f.who][Math.floor(Math.random()*3)]}break}
 case'flag':pop(FOLK.find(x=>x.id===e.who).name+' is there already',{s:13,d:1.6});break;
 case'raced':{const nm=FOLK.find(x=>x.id===e.who).name;pop(e.won?'You won!':nm+' was first',{n:e.n,s:e.won?22:16,d:2.8,c:e.won?'#ffd24a':INK,b:e.near?'by a nose':''});if(e.stripe){pop('A stripe for your scarf',{keep:1,s:14,d:3.2,c:LOOK[e.who].coat==='#f4f1e8'?INK:mixc(LOOK[e.who].coat,'#ffffff',.35)})}if(e.won){SND.won();rays(20,cam.rx,sy(q.y),'#ffd24a',60)}else SND.ebb();save();break}
 case'glad':{SND.happy();const f=FARE.find(f=>f.id===e.id);pop(f.ask,{tick:1,s:12.5,c:'#a6f0a0',d:1.6});rays(9,sx(q.u)-20,sy(q.y)-40,'#a6f0a0',26);break}
 case'star':SND.won();pop(byId(e.id).name+', gold',{keep:1,n:e.n,s:17,d:3,c:'#ffd24a',b:'every ride on it starts with a line of 2'});rays(18,cam.rx,sy(q.y),'#ffd24a',60);save();break;
 case'tube':puff(300,.8,.25,1100,2);break;case'bit':SND.daisy();break;
 case'untube':lineT=0;SND.trick(1,q.line);pop(e.how==='whole'?'Out the other end':'Out!',{n:e.n,s:17,b:e.t.toFixed(1)+' seconds inside'});rays(14,cam.rx,sy(q.y),tone0().b);B.seen.out=1;break;
 case'gust':SND.gust();break;
 case'meet':{if(S.R.said>3)break;S.R.said=(S.R.said||0)+1;const f=S.folk.find(f=>f.who===e.who);f.hi=2.2;f.words=WORDS[e.who][Math.floor(Math.random()*3)];break}
 case'dare':SND.dare();pop(asks(B,S.land,e.i),{n:e.n,s:12.5,d:2.6,c:'#a6f0a0',tick:1});break;
 case'wake':wakeIn=.9;break;
 case'giant':SND.wake();pop(S.L.giant?S.L.giant.name:'The Mountain',{s:22,d:2.6,c:tone0().a,b:S.L.giant?S.L.giant.line:'It has never moved.'});break;
 case'duck':SND.duck();pop('It ducked',{s:18,d:2,b:'here it comes again, a bit lower'});break;
 case'over':SND.trick(3,8);pop('Over the top!',{s:22,c:'#ffd24a',d:2.2});rays(20,cam.rx,sy(q.y),'#ffd24a',70);break;
 case'won':SND.won();if(S.land<7)pop(S.L.giant.name,{n:e.n,s:19,c:'#ffd24a',d:2.8,b:'ridden'});mountKey='';save();break;
 case'top':topT=0;live('The top. It is quiet here.');break;
 case'ebb':SND.ebb();pop('The tide is going out',{s:13,d:2});break;
 case'done':save();last=S;NEXT=null;cardIn=.4;break;
}}S.ev.length=0};

/* ---------- cards. Nothing on them scrolls: long lists are pages, turned sideways. */
const keysEl=document.getElementById('keys');
const btn=(x,y,w,h,label,act)=>buttons.push({x,y,w,h,label,act});
const frame0=(q,w,h)=>{q.fillStyle='rgba(20,21,26,.965)';q.beginPath();q.roundRect(3,3,w-6,h-6,14);q.fill();q.strokeStyle=INK;q.lineWidth=2.4;q.stroke();q.globalAlpha=.35;q.lineWidth=1.2;q.beginPath();q.roundRect(8,8,w-16,h-16,10);q.stroke();q.globalAlpha=1};
const box=(q,x,y,w,h,f,s,lw)=>{q.beginPath();q.roundRect(x,y,w,h,11);if(f){q.fillStyle=f;q.fill()}q.strokeStyle=s||INK;q.lineWidth=lw||2;q.stroke()};
const icon=(q,id,x,y,k)=>{q.save();q.translate(x,y);q.scale(k,k);q.lineCap=q.lineJoin='round';if(id==='horse')q.scale(.74,.74);DRAWN[id](q);q.restore()};
const smallFace=(q,x,y,k,c,awake)=>{q.save();q.translate(x,y);q.scale(k,k);ch(q,'M-34,16C-26,-14 -14,-26 0,-26C14,-26 26,-14 34,16Z',mixc(c,'#141619',.45),INK,2.4);for(const s of[-1,1]){if(awake){dot(q,s*9,-7,5.4,'#fff');dot(q,s*9-1,-6,2.4,'#1b1c22')}else{q.strokeStyle=INK;q.lineWidth=2;q.beginPath();q.arc(s*9,-8,5,.3,Math.PI-.3);q.stroke()}}q.beginPath();q.moveTo(-6,6);q.quadraticCurveTo(0,awake?12:9,7,6);q.strokeStyle=INK;q.lineWidth=2.4;q.stroke();q.restore()};
const CARD={
 rest(q,w,x0,room){ /* after a ride, and when you come back */
  const L=LAND[B.at],T=TONE[B.at],big=ready(B,B.at),o=[],R=last&&last.R,N=NEXT;let y=0;const tight=room<405;
  const draw1=[];const D2=f=>draw1.push(f),who=nightOn||big||B.at>6?'':asker(B),squeeze=tight&&who&&!(last&&last.gift);
  y=30;const yT=y;D2(()=>{chalk(q,nightOn?'Night tide':L.name,20,yT+3,16,T.a);const s=nightOn?'Best: '+B.night+' hills':N&&N.sky!=='clear'?SKY[N.sky].name+'. '+SKY[N.sky].say:L.say;chalk(q,s,20,yT+23,10.5,N&&N.sky!=='clear'?'#f6e37a':'#c8c6bc')});y=66;
  if(R&&!squeeze){const h=tight?48:last.gift?96:78,y1=y;D2(()=>{q.save();q.beginPath();q.roundRect(14,y1,w-28,h,9);q.fillStyle='#0d0e11';q.fill();q.clip();
    if(last.gift){const t=byId(last.gift);icon(q,t.id,72,y1+h-22,Math.min(1,h/90));{const s=LAND[last.land].giant.name+' left something behind:';if(tight)chalk(q,s,138,y1+19,fit(s,10.5,w-160),'#c8c6bc');else chalks(q,s,138,y1+26,10.5,w-160,'#c8c6bc')}chalk(q,t.name,138,y1+h-(tight?8:20),15,'#ffd24a')}
    else{const P=rideLine;if(P.length>3){let lo=1e9,hi=-1e9;for(const p of P){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}const a=P[0][0],b=P[P.length-1][0];q.strokeStyle=TONE[last.land].a;q.globalAlpha=.4;q.lineWidth=1.4;q.beginPath();P.forEach((p,i)=>q[i?'lineTo':'moveTo'](20+(p[0]-a)/(b-a)*(w-40),y1+h-7-(p[2]-lo)/(hi-lo)*(h-31)));q.stroke();q.globalAlpha=1;q.strokeStyle='#fff6cf';q.lineWidth=2.2;q.beginPath();P.forEach((p,i)=>q[i?'lineTo':'moveTo'](20+(p[0]-a)/(b-a)*(w-40),y1+h-7-(p[1]-lo)/(hi-lo)*(h-31)));q.stroke()}
     q.fillStyle='rgba(13,14,17,.7)';q.fillRect(14,y1,w-28,23);const n='+'+R.got;chalk(q,n,24,y1+18,13,'#ffd24a');flower(q,24+wide(n,13)+12,y1+12,8);const s=last.mode==='night'?R.hills+' hills':'line of '+R.line;chalk(q,s,w-24,y1+18,12,last.record.length?'#a6f0a0':INK,'r');if(last.record.length)chalk(q,'best',w/2+4,y1+17,10,'#a6f0a0','c')}
    q.restore()});y+=h+9}
  else if(!tight){const y1=y;D2(()=>{q.save();q.translate(w/2,y1+72);q.scale(.7,.7);DRAWN[B.thing](q);q.translate(0,-STAND[B.thing]);if(STAND[B.thing]<30)person(q,myLook(),{l:1.2,r:.3,wind:.2},1);q.restore()});y+=78}
  if(!nightOn&&B.at<7){const list=[],won=last&&last.land===B.at&&last.won||[];for(const i of won)list.push([i,1]);if(!big)for(const i of shown(B,B.at))if(list.length<3+won.length&&list.length<4)list.push([i,0]);
   if(big){const y1=y;D2(()=>{smallFace(q,w/2,y1+42,1.35,T.a,1);chalk(q,L.giant.name+' is awake',w/2,y1+86,14,T.a,'c');chalk(q,'Go fast down, then all the way up.',w/2,y1+106,10.5,'#c8c6bc','c')});y+=118}
   else if(B.big.includes(B.at)&&!list.length){const y1=y;D2(()=>{smallFace(q,48,y1+26,.8,T.a,1);chalks(q,'Nothing left to prove here. Ride for the daisies.',90,y1+18,11,w-110)});y+=54}
   else{for(const[i,ok]of list){const y1=y,n=goal(B,B.at,i),m=DARE[B.at][i][1],t=asks(B,B.at,i),less=n<m;D2(()=>{box(q,20,y1+3,20,20,ok?'#2c4a30':null,ok?'#a6f0a0':INK,2);if(ok){q.strokeStyle='#a6f0a0';q.lineWidth=3.4;q.beginPath();q.moveTo(23,y1+13);q.lineTo(29,y1+20);q.lineTo(43,y1-1);q.stroke()}chalk(q,t,50,y1+18,fit(t,11.5,w-72-(less?84:0)),ok?'#a6f0a0':INK);if(less)chalk(q,'easier now',w-20,y1+18,9.5,'#a6f0a0','r')});y+=33}
    if(!B.big.includes(B.at)){const y1=y,n=B.dares[B.at].length;D2(()=>{smallFace(q,42,y1+20,.52,T.a,0);chalk(q,'wakes after',72,y1+22,10.5,'#c8c6bc');for(let i=0;i<need(B.at);i++)ln(q,78+wide('wakes after',10.5)+10+i*11,y1+8,86+wide('wakes after',10.5)+i*11,y1+26,i<n?'#ffd24a':'#5a5c66',i<n?4:3)});y+=36}}}
  else if(B.at===7){const y1=y;D2(()=>{chalks(q,'All seven are ridden. The horse is nearly drawn.',w/2,y1+20,12.5,w-60,INK,'c');chalk(q,'There is one hill left.',w/2,y1+66,13,'#ffd24a','c')});y+=84}
  else{const y1=y;D2(()=>chalks(q,'It goes on for as long as you land clean.',w/2,y1+20,11.5,w-60,INK,'c'));y+=48}
  if(who){const y1=y+2,F=FOLK.find(f=>f.id===who);btn(14,y1,w-28,46,'Race '+F.name,()=>raceWith(who));D2(()=>{box(q,14,y1,w-28,46,'#26323a',mixc(LOOK[who].coat,'#ffffff',.3),2.2);q.save();q.beginPath();q.rect(16,y1+2,60,42);q.clip();q.translate(44,y1+71);q.scale(.92,.92);person(q,LOOK[who],{l:.2,r:1.4},1);q.restore();chalk(q,F.name,84,y1+20,12.5,INK);chalk(q,RACES[who],84,y1+37,fit(RACES[who],10,w-150),'#c8c6bc');q.save();q.translate(w-42,y1+39);ln(q,0,0,0,-31,INK,2.4);ch(q,'M0,-31L20,-24L0,-16Z','#ef6a3c',INK,1.6);q.restore()});y+=52}
  const yb=y+4,bw=(w-40-16)*.27,mw=w-28-bw*2-16;const canT=THING.some(t=>!B.own.includes(t.id)&&typeof t.got==='number'&&B.d>=t.got),hatP=HAT.findIndex(h=>h.got&&!B.hats.includes(h.id)&&B.d>=h.got);btn(14,yb,bw,58,'Things to ride',()=>{page=B.seen.hatnew?4+Math.floor(HAT.findIndex(h=>h.id===B.hat)/6):!canT&&hatP>=0&&(B.seen.hatp||0)<hatP?4+Math.floor(hatP/6):Math.floor(THING.findIndex(t=>t.id===B.thing)/4);B.seen.hatnew=0;if(page===4+Math.floor(hatP/6))B.seen.hatp=hatP;open('things')});btn(14+bw+8,yb,mw,58,big||B.at===7?'Ride the big one':'Ride',ride);btn(22+bw+mw+8,yb,bw,58,'Map',()=>{page=0;open('map')});
  D2(()=>{const can=canT||hatP>=0&&(B.seen.hatp||0)<hatP||B.seen.hatnew;box(q,14,yb,bw,58,'#23252c',can?'#ffd24a':INK);icon(q,B.thing,22+bw/2,yb+50,Math.min(.46,bw/165));q.save();q.translate(33,yb+27);q.scale(.5,.5);q.lineCap=q.lineJoin='round';if(B.hat!=='sheet'){dot(q,0,0,12.4,INK);dot(q,0,0,11,LOOK.me.skin);dot(q,2,1,1.9,'#1b1c22');dot(q,8,1,1.9,'#1b1c22')}if(B.hat==='bob'){ch(q,'M-12,-1C-13,-17 13,-17 12,-1C6,-5 -6,-5 -12,-1Z',LOOK.me.hc,INK,1.7);dot(q,0,-16,4.6,'#fff')}else HATD[B.hat](q,1);q.restore();if(can){dot(q,14+bw-5,yb+5,9,BLACK);flower(q,14+bw-5,yb+5,8)}
   box(q,14+bw+8,yb,mw,58,'#ef6a3c','#fff',2.6);chalk(q,'Ride',14+bw+8+mw/2,yb+39,21,'#fff','c',1.7);
   const mx=22+bw+mw+8;box(q,mx,yb,bw,58,'#23252c');q.save();q.translate(mx+bw/2,yb+46);q.scale(.17,.17);ch(q,'M-150,10L-34,-190L2,-210L48,-160L150,10Z','#33353e',INK,11);q.translate(-70,-105);q.scale(.8,.8);q.strokeStyle='#fff';HORSE.forEach((d,i)=>{if(B.big.length>i){q.lineWidth=13;q.stroke(pa(d))}});q.restore()});
  y=yb+58+14;return[y,()=>draw1.forEach(f=>f())]},
 things(q,w,x0,room){if(page>3)return CARD.hats(q,w,room);const P=THING.slice(page*4,page*4+4),ch0=Math.min(144,(room-116)/2),cw=(w-36)/2,hh=54+ch0*2+8+62;
  P.forEach((t,i)=>{const x=14+(i%2)*(cw+8),y=50+Math.floor(i/2)*(ch0+8),own=B.own.includes(t.id);btn(x,y,cw,ch0,t.name+(own?'':typeof t.got==='number'?', '+t.got+' daisies':''),()=>{if(own){B.thing=t.id;SND.tap()}else if(buy(B,t.id))SND.buy();else{SND.no();return}save();nextRide(1);open('things')})});if(page>3)return CARD.hats(q,w,room);foot(w,hh-58,7);
  return[hh,()=>{chalk(q,'Things to ride',20,33,15,INK);const s=String(B.d);chalk(q,s,w-22,33,13,'#ffd24a','r');flower(q,w-36-wide(s,13),27,8);
   P.forEach((t,i)=>{const x=14+(i%2)*(cw+8),y=50+Math.floor(i/2)*(ch0+8),own=B.own.includes(t.id),me=B.thing===t.id,num=typeof t.got==='number',can=num&&B.d>=t.got;box(q,x,y,cw,ch0,me?'#3a2a20':'#1c1e24',me?'#ef6a3c':own?INK:can?'#ffd24a':'#6a6c78',me?3.4:1.8);
    q.save();if(!own&&!num)q.globalAlpha=.22;icon(q,t.id,x+cw/2,y+ch0*.4,Math.min(.8,ch0/150,cw/150));q.restore();const f=fit(t.name,12,cw-14);chalk(q,t.name,x+cw/2,y+ch0*.4+19,f,own?INK:'#c8c6bc','c');
    const yy=y+ch0*.4+36;if(!own&&!num){chalks(q,t.got==='end'?'Asleep in the mountain':LAND[+t.got[1]].giant.name+' has it',x+cw/2,yy,9.5,cw-14,'#a8a69c','c',1.45)}else{const gold=B.star.includes(t.id),D=DEED[t.id][2];if(!own||gold||ch0>=136)chalks(q,t.say,x+cw/2,yy,9.5,cw-12,'#c8c6bc','c',1.4);if(own){const fy=gold||ch0>=136?y+ch0-8:yy+4;if(gold)chalk(q,'✓ gold',x+cw/2,fy,10,'#ffd24a','c');else{const fs=fit(D,9.5,cw-34),ww=wide(D,fs);q.strokeStyle='#ffd24a';q.lineWidth=1.5;q.strokeRect(x+cw/2-ww/2-9,fy-8.5,9,9);chalk(q,D,x+cw/2-ww/2+5,fy,fs,'#ffe9a8')}}if(!own){const s=String(t.got),W2=wide(s,12)+22,tight=ch0<136,px=tight?x+9:x+cw/2-W2/2,py=tight?y+20:y+ch0-9;chalk(q,s,px,py,12,can?'#ffd24a':'#8a8c98');flower(q,px+W2-6,py-6,7)}}});footDraw(q,w,hh-58,7)}]},
 hats(q,w,room){const P=HAT.slice((page-4)*6,(page-4)*6+6),ch0=Math.min(112,(room-124)/2),cw=(w-28-16)/3,hh=54+ch0*2+8+62;
  P.forEach((h,i)=>{const x=14+(i%3)*(cw+8),y=50+Math.floor(i/3)*(ch0+8),own=B.hats.includes(h.id);btn(x,y,cw,ch0,own||!h.fare?HATS[h.id]+(own?'':', '+h.got+' daisies'):'A hat from '+FARE.find(f=>f.id===h.fare).name,()=>{if(own){B.hat=h.id;SND.tap()}else if(buyHat(B,h.id))SND.buy();else{SND.no();return}save();open('things')})});foot(w,hh-58,7);
  return[hh,()=>{chalk(q,'Hats',20,33,15,INK);const s=String(B.d);chalk(q,s,w-22,33,13,'#ffd24a','r');flower(q,w-36-wide(s,13),27,8);
   P.forEach((h,i)=>{const x=14+(i%3)*(cw+8),y=50+Math.floor(i/3)*(ch0+8),own=B.hats.includes(h.id),me=B.hat===h.id,can=h.got&&B.d>=h.got;box(q,x,y,cw,ch0,me?'#3a2a20':'#1c1e24',me?'#ef6a3c':own?INK:can?'#ffd24a':'#6a6c78',me?3.4:1.8);
    q.save();q.beginPath();q.rect(x+2,y+2,cw-4,ch0-4);q.clip();q.lineCap=q.lineJoin='round';const k=Math.min(1.15,ch0/88);if(own||h.got){q.translate(x+cw/2-3,y+ch0*.53+34*k);q.scale(k,k);q.beginPath();person(q,{...LOOK.me,hat:h.id},{c:0,l:.3,r:.3,wind:undefined},1)}else{const u=.62*k;q.translate(x+cw/2,y+ch0*.68);q.scale(u,u);q.globalAlpha=.55;figure(q,h.fare,1,0,0)}q.restore();
    q.fillStyle=me?'#3a2a20':'#1c1e24';q.fillRect(x+4,y+ch0-26,cw-8,22);const nm=own?HATS[h.id]:h.got?String(h.got):FARE.find(f=>f.id===h.fare).name;chalk(q,nm,x+cw/2-(own||!h.got?0:7),y+ch0-10,fit(nm,10.5,cw-14),own?INK:can?'#ffd24a':'#a8a69c','c');if(!own&&h.got)flower(q,x+cw/2+wide(nm,10.5)/2+4,y+ch0-14,6)});footDraw(q,w,hh-58,7)}]},
 map(q,w,x0,room){const rows=B.end?8:7,rh=Math.min(46,(room-112)/rows),hh=50+(page?5*Math.min(62,(room-112)/5):rows*rh)+62,T5=Math.min(62,(room-112)/5);
  if(!page){LAND.slice(0,7).forEach((L,i)=>{if(i<=B.land)btn(14,46+i*rh,w-28,Math.max(44,rh),L.name,()=>{nightOn=false;B.at=i;SND.tap();save();nextRide();last=null;open('rest')})});if(B.land===7&&!B.end)btn(14,1,w-28,44,'The Mountain',()=>{B.at=7;nightOn=false;save();nextRide();last=null;open('rest')});if(B.end)btn(14,46+7*rh,w-28,Math.max(44,rh),'Night tide',()=>{nightOn=true;B.at=Math.min(6,B.at);nextRide();last=null;open('rest')})}
  foot(w,hh-58,7);
  return[hh,()=>{if(page===6){chalk(q,'Races',20,33,14,INK);chalk(q,B.beat.length+'/7',w-22,33,12,'#ffd24a','r');const r7=(hh-62-50)/7;RACE.forEach((r,i)=>{const y=46+i*r7,F=FOLK.find(f=>f.id===r.who),won=B.beat.includes(r.who),seen=won||B.lost[r.who]||asker(B)===r.who,k=Math.min(.5,r7/76);q.save();q.translate(44,y+r7-3);q.scale(k,k);if(!seen)q.globalAlpha=.25;person(q,LOOK[r.who],{l:.3,r:won?1.5:.3},1);q.restore();chalk(q,seen?F.name:'?',76,y+r7/2+5,12.5,seen?INK:'#9a9ca6');q.lineCap='butt';for(let j=0;j<4;j++)ln(q,w-70+j*12,y+r7/2,w-58+j*12,y+r7/2,won?(j&1?LOOK.me.scarf:LOOK[r.who].coat):'#3a3c46',10);q.lineCap='round'})}else if(page>3){chalk(q,'Passengers',20,33,14,INK);chalk(q,FARE.filter(f=>B.hats.includes(f.hat)).length+'/'+FARE.length,w-22,33,12,'#ffd24a','r');FARE.slice((page-4)*5,(page-4)*5+5).forEach((f,i)=>{const y=52+i*T5,met=B.met[f.id],has=B.hats.includes(f.hat);q.save();q.translate(40,y+T5-12);q.scale(.56,.56);q.lineCap=q.lineJoin='round';if(!met)q.globalAlpha=.25;figure(q,f.id,1,has?1:0,0);q.restore();chalk(q,met?f.name:'?',76,y+19,fit(met?f.name:'?',12.5,w-150),met?INK:'#9a9ca6');if(met)chalk(q,f.ask,76,y+36,fit(f.ask,10,w-150),'#c8c6bc');q.save();q.translate(w-38,y+T5/2+10);q.scale(.8,.8);q.lineCap=q.lineJoin='round';if(has)HATD[f.hat](q,1);else{q.setLineDash([3,5]);ch(q,'M-12,0C-12,-18 12,-18 12,0Z',null,'#6a6c78',2);q.setLineDash([])}q.restore()})}else if(!page){const m=B.land===7&&!B.end;if(m)box(q,14,8,w-28,34,'#3a2a20','#ffd24a',2.6);chalk(q,m?'The Mountain':'Where the hills roll',m?w/2:20,32,m?16:14,m?'#ffd24a':INK,m?'c':'l');
    LAND.slice(0,7).forEach((L,i)=>{const y=46+i*rh,open0=i<=B.land,c=open0?TONE[i].a:'#5a5c66',at=i===B.at&&!nightOn;if(at)box(q,14,y+1,w-28,rh-4,'#3a2a20','#ef6a3c',2.4);q.strokeStyle=c;q.lineWidth=2;for(let j=0;j<2;j++){q.globalAlpha=j?.4:1;q.beginPath();for(let x=0;x<=52;x+=4)q[x?'lineTo':'moveTo'](24+x,y+rh/2+2+j*6+Math.sin(x*.12+i*2)*(5+i%3*2));q.stroke()}q.globalAlpha=1;
     chalk(q,open0?L.name:'?',86,y+rh/2+5,fit(L.name,12.5,w-180),open0?INK:'#7a7c86');if(B.big.includes(i))smallFace(q,w-44,y+rh/2+4,.5,TONE[i].a,1);else if(open0)for(let j=0;j<need(i);j++)ln(q,w-62+j*10,y+rh/2-7,w-63+j*10,y+rh/2+8,j<B.dares[i].length?'#ffd24a':'#5a5c66',3.6)});
    if(B.end){const y=46+7*rh;if(nightOn)box(q,14,y+1,w-28,rh-4,'#3a2a20','#ef6a3c',2.4);dot(q,50,y+rh/2,9,'#e8ecff');dot(q,54,y+rh/2-3,8,'#16181e');chalk(q,'Night tide',86,y+rh/2+5,12.5,'#cfd8ff');chalk(q,String(B.night||''),w-26,y+rh/2+5,12,'#cfd8ff','r')}}
   else{chalk(q,'Turns and landings',20,33,14,INK);chalk(q,B.tricks.length+'/'+TRICKS.length,w-22,33,12,'#ffd24a','r');TRICKS.slice((page-1)*5,page*5).forEach((id,i)=>{const y=52+i*T5,has=B.tricks.includes(id),K=TRICK[id];box(q,22,y+4,18,18,has?'#4a3a14':null,has?'#ffd24a':'#6a6c78',2);if(has)flower(q,31,y+13,7);chalk(q,K.name,52,y+18,13,has?INK:'#9a9ca6');chalk(q,K.how,52,y+35,fit(K.how,10,w-74),'#c8c6bc');chalk(q,'+'+K.pay,w-22,y+18,11,has?'#ffd24a':'#8a8c98','r')})}
   footDraw(q,w,hh-58,7)}]},
 end(q,w,x0,room){const hh=Math.min(room,386),k=Math.min(1,(hh-226)/160);btn(24,hh-74,w-48,58,'Night tide',()=>{B.seen.fin=1;nightOn=true;B.at=6;nextRide();last=null;save();open('rest')});
  return[hh,()=>{q.save();q.translate(w/2-4,26+128*k);q.scale(k*1.05,k*1.05);running(q,1.1,{run:1});q.restore();const y=52+128*k;chalk(q,'The mountain moved',w/2,y+12,18,'#ffd24a','c');chalks(q,'It had been waiting for somebody to draw the horse.',w/2,y+36,11,w-50,INK,'c');chalk(q,B.rides+' rides. '+B.falls+' faces full of daisies.',w/2,y+82,fit(B.rides+' rides. '+B.falls+' faces full of daisies.',11,w-40),'#c8c6bc','c');box(q,24,hh-74,w-48,58,'#3a4a8a','#fff',2.6);chalk(q,'Night tide',w/2,hh-36,19,'#fff','c',1.6)}]}
};
const fit=(t,s,w)=>{const n=wide(t,s);return n>w?s*w/n:s};
const foot=(w,y,n)=>{btn(14,y,64,46,'Page before',()=>turn(-1,n));btn(w-78,y,64,46,'Next page',()=>turn(1,n));btn(w/2-60,y,120,46,'Back',()=>{SND.tap();open('rest')})};
const footDraw=(q,w,y,n)=>{for(const s of[0,1]){const x=s?w-78:14,off=s?page>=n-1:page<=0;q.globalAlpha=off?.25:1;box(q,x,y,64,46,'#23252c');chalk(q,s?'>':'<',x+32,y+31,16,INK,'c',1.8);q.globalAlpha=1}box(q,w/2-60,y,120,46,'#23252c');chalk(q,'Back',w/2,y+26,14,INK,'c');for(let i=0;i<n;i++)dot(q,w/2-(n-1)*6+i*12,y+36,i===page?3.6:2.2,i===page?'#ffd24a':'#8a8c98')};
const pagesOf=()=>7;
const turn=(d,n)=>{const p=clamp(page+d,0,n-1);if(p!==page){page=p;SND.tap();slideX=d*60;open(panel.kind)}};let slideX=0;
const open=kind=>{if(!NEXT)nextRide();buttons=[];const w=Math.min(W-16,396),room=B0-46-(T0+58),x=Math.round((W-w)/2);const dummy=mk(1,1,1)[1];let[h,f]=CARD[kind](dummy,w,x,room);buttons=[];const c=mk(w,h,Math.min(D,3)),q=c[1];q.lineCap=q.lineJoin='round';f=CARD[kind](q,w,x,room)[1];frame0(q,w,h);f();
 const same=panel&&panel.kind===kind;panel={kind,w,h,x,y:Math.round(W>=700?(B0-h)*.62:B0-46-h),c:c[0],t:same?1:0};if(panel.y<T0+54)panel.y=T0+54;
 const had=document.activeElement&&keysEl.contains(document.activeElement)?document.activeElement.textContent:'';keysEl.textContent='';for(const b of buttons){const e=document.createElement('button');e.textContent=b.label;e.setAttribute('aria-label',b.label);e.style.cssText=`left:${(panel.x+b.x)*U}px;top:${(panel.y+b.y)*U}px;width:${b.w*U}px;height:${b.h*U}px`;e.addEventListener('click',ev=>{if(performance.now()-slidAt<350)return;wake();b.act()});keysEl.appendChild(e);if(had&&b.label===had)e.focus()}};
const close=()=>{panel=null;buttons=[];keysEl.textContent='';cv.focus&&cv.focus({preventScroll:true})};
const ride=()=>{if(!NEXT)nextRide();put(NEXT);NEXT=null;last=null;close();wipe=1;go(S);SND.knock();save()};
const raceWith=who=>{const o={land:Math.min(6,B.at),mode:'race',who,seed:bootSeed};put(start(B,o));S.who=who;NEXT=null;last=null;close();wipe=1;go(S);SND.knock();save()};
const RACES={tolly:'Race you. After my nap.',plum:'A small race? For charity.',oram:'First to the flag!',fen:'Race me, slowcoach.',meg:'RACE! NOW!',odd:'Which way is the flag?',cord:'I suppose you could try.'};
let slidAt=-1e9;

/* ---------- the hand that shows what to do, without a word */
let hint=null,hintA=0,late=0,handX=0,slow=1,flipAsk=0;
const teach=dt=>{let h=null;slow=1;const q=S.me,sn=B.seen,busy=q.rail||q.wh>0||S.fare&&S.fare.f.k==='calm';if(busy)flipAsk=-1;if(!panel){
  if(still)h={k:'tap'};
  else if(S.phase==='wait'){idle+=dt;if(idle>1.3)h={k:'tap'}}
  else if(S.phase==='top'){if(topT>5.6)h={k:'tap'}}
  else if(S.phase==='ride'){
   if(S.tube){const T=S.tube;if(!sn.out&&T.t>3.4)h={k:'slide'};else if((sn.tubes||0)<2){const c=band(S,T)[0],w=T.y+T.v*.3>c;h=T.in&&Math.abs(T.v)<.2?null:{k:w?'press':'lift'}}}
   else if(!busy&&!sn.flip&&(B.rides>0||(sn.ok||0)>=2)&&q.air>.12){if(!flipAsk){pilot(S,q,1);flipAsk=q.eta>.75&&q.hold!==1&&((sn.ask=(sn.ask||0)+1)<4||sn.ask%5===0)?1:-1}if(flipAsk>0){slow=.32;h={k:'slide'}}}
   else if(!busy&&sn.flip>=4&&!sn.look&&B.land>0&&q.air>.12&&!q.hold){if(!flipAsk){pilot(S,q,1);flipAsk=q.eta>1&&(sn.ask2=(sn.ask2||0)+1)<5?1:-1}if(flipAsk>0){slow=.4;h={k:'stay'}}}
   else if(!q.rail&&!(q.wh>0)&&(sn.ok||0)<3&&B.rides<2&&!q.roll){const w=pilot(S,q,1);if(w!==(q.hold?1:0))late+=dt;else late=0;if(late>.22)h={k:w?'press':'lift'}}
   if(!q.air)flipAsk=0}}
 if(h&&(!hint||hint.k!==h.k))handX=0;if(h)hint=h;hintA=clamp(hintA+(h?dt*7:-dt*6),0,1);handX+=dt};
const drawHint=()=>{if(hintA<=0||!hint)return;const x=W*(W<700?.6:.5),y=Math.min(B0-130,T0+(B0-T0)*.8),k=hint.k;if(k==='tap')hand(g,x,y,handX%1.3>.55,hintA);else if(k==='press')hand(g,x,y,1,hintA);else if(k==='lift')hand(g,x+4,y-12*ease(handX*3),0,hintA);else{const t=(handX%(k==='stay'?1.7:1.05)),e=ease(t/.45),dx=-50+e*110;g.save();g.globalAlpha=hintA*.6;g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x-50,y);g.lineTo(x+dx-20,y);g.stroke();g.restore();hand(g,x+dx,y,1,hintA*(k==='stay'?1:1-ease((t-.7)/.35)))}};
const overlay=()=>{if(S.phase==='top'&&topT>.8){const t=topT,s=t<2.4?'The top.':t<4.4?'Somebody was asleep up here.':'It wants to run.';g.globalAlpha=t<2.4?clamp((t-.8)*2,0,1):1;chalk(g,s,W/2,T0+100,fit(s,18,W-50),INK,'c');g.globalAlpha=1}
 if(S.land===7&&S.phase==='ride'&&S.big.top&&topT<9&&topT>6.2){g.globalAlpha=clamp((9-topT)*2,0,1);const s='The mountain is moving';chalk(g,s,W/2,T0+134,fit(s,20,W-50),'#ffd24a','c');g.globalAlpha=1}
 if(still&&!panel){g.fillStyle='rgba(16,17,20,.35)';g.fillRect(0,0,W,H)}drawHint();
 if(panel){const e=panel.t<1?1-Math.pow(1-panel.t,3):1;g.globalAlpha=.4*e;g.fillStyle='#0d0e11';g.fillRect(0,0,W,H);g.globalAlpha=e;g.drawImage(panel.c,panel.x+slideX,panel.y+(1-e)*0+(1-e)*24,panel.w,panel.h);g.globalAlpha=1}};

/* ---------- touch. Only: hold, let go, slide sideways. Up and down is never ours. */
let P=null;const now=()=>performance.now();
const press=v=>{if(S)S.me.hold=v};
const letGo=freezeIt=>{press(0);if(P&&P.began&&now()-P.t<400&&S.phase==='ride'){const o={land:S.land,mode:S.mode,seed:bootSeed,who:S.who};put(start(B,o));if(B.rides&&!panel)open('rest')}else if(freezeIt&&S.phase==='ride'&&!panel)still=true;P=null};
const down=e=>{if(P||e.button>0)return;wake();const t=e.target;if(t.closest&&t.closest('#snd'))return;P={id:e.pointerId,mouse:e.pointerType==='mouse',x:e.clientX/U,y:e.clientY/U,ox:e.clientX/U,t:now(),slid:0};if(panel)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}
 if(still){still=false;P.t0=1}idle=0;
 if(S.phase==='wait'){P.began=1;go(S);press(1)}else if(S.phase==='top'){if(topT>4.4){P.top=1;leaveTop()}}else if(S.me.air)P.late=1;else press(1)};
const move0=e=>{if(!P||e.pointerId!==P.id)return;const x=e.clientX/U,dx=x-P.x,dy=e.clientY/U-P.y;if(!P.slid&&!P.mouse&&now()-P.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){if(panel){P=null;return}return letGo(true)}
 if(panel){if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)&&(panel.kind==='things'||panel.kind==='map')&&!P.slid){P.slid=1;slidAt=now();turn(dx<0?1:-1,pagesOf(panel.kind))}return}
 const d=x-P.ox;if(Math.abs(d)>(P.slid?44:24)){P.ox=x;P.slid=1;P.late=0;slide(d>0?1:-1)}
 else if(P.slid&&Math.sign(d)===P.dir)P.ox=x};
const slide=dir=>{P&&(P.dir=dir);if(S.phase!=='ride'&&!S.tube)return;flip(S,dir);if(S.me.air){press(2);B.seen.flip=(B.seen.flip||0)+1}else if(!S.tube)press(P||keyHeld()?1:0)};
const keyHeld=()=>Object.keys(held).some(k=>/^( |Enter|ArrowDown|s)$/.test(k));
const up=e=>{if(!P||e.pointerId!==P.id)return;if(!panel)press(0);P=null};
const cancel=e=>{if(!P||e.pointerId!==P.id)return;if(panel){P=null;return}letGo(true)};
const leaveTop=()=>{S.phase='ride';S.me.u+=60;S.me.v=460;topT=6.2;SND.neigh();SND.won();horseY=height(S,S.me.u+230)};
addEventListener('pointerdown',down);addEventListener('pointermove',move0);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();document.getElementById('snd').setAttribute('aria-label',v?'Sound is off':'Sound is on');save()};
document.getElementById('snd').addEventListener('click',()=>setMute(!B.mute));
const held={};addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;if(k==='m'||k==='M'){if(!e.repeat)setMute(!B.mute);return}
 if(panel){if(k==='Escape'&&panel.kind!=='rest'&&panel.kind!=='end')open('rest');else if((k==='ArrowLeft'||k==='ArrowRight')&&/things|map/.test(panel.kind)){turn(k==='ArrowLeft'?-1:1,pagesOf(panel.kind));e.preventDefault()}else if((k===' '||k==='Enter')&&!(document.activeElement&&keysEl.contains(document.activeElement))&&!e.repeat){const b=buttons.find(b=>/^(Ride$|Ride the|Night tide)/.test(b.label));if(b&&panel.kind!=='map'){wake();b.act();held[k]=1;press(k===' '?1:0)}e.preventDefault()}return}
 if(![' ','Enter','ArrowDown','ArrowLeft','ArrowRight','s','a','d'].includes(k))return;if(document.activeElement&&document.activeElement.id==='snd'&&(k===' '||k==='Enter'))return;e.preventDefault();if(e.repeat)return;wake();still=false;idle=0;held[k]=1;
 if(S.phase==='top'){if(topT>4.4)leaveTop();return}if(S.phase==='wait')go(S);if(k==='ArrowLeft'||k==='a')slide(-1);else if(k==='ArrowRight'||k==='d')slide(1);else press(1)});
addEventListener('keyup',e=>{if(!held[e.key])return;delete held[e.key];if(!panel&&!P)press(keyHeld()?1:0)});
addEventListener('blur',()=>{for(const k in held)delete held[k];if(!P)press(0)});

/* ---------- time */
const tick=dt=>{clock+=dt;if(cardIn>0&&(cardIn-=dt)<=0&&!panel&&S.phase==='done')open(S.land===7?'end':'rest');if(wakeIn>0&&!still&&(wakeIn-=dt)<=0&&S.phase!=='wait'){SND.wake();pop(S.L.giant.name+' is awake',{s:15,d:2.6,c:tone0().a})}if(P&&P.late&&!panel&&now()-P.t>95){P.late=0;press(S.me.air&&S.me.spin&&!(S.me.wh>0)?2:1)}teach(dt);
 if(freeze>0)freeze-=dt;else if(!still&&!(panel&&S.phase!=='done')){acc+=dt*speed*(S.phase==='ride'?slow:1);let n=0;while(acc>=DT&&n++<8*Math.max(1,speed)){acc-=DT;const tb=!!S.tube;if(drive)drive(S);step(S);if(tb&&!S.tube)B.seen.tubes=(B.seen.tubes||0)+1;const q=S.me;if(!q.air&&q.hold===2)press(1);if(!S.tube&&S.phase!=='wait'){const t=trail[trail.length-1];if(!t||Math.abs(q.u-t.u)>11||Math.abs(q.y-t.y)>9){trail.push({u:q.u,y:q.y});if(trail.length>80)trail.shift()}if(Math.floor(S.t*60)%14===0&&rideLine.length<900)rideLine.push([q.u,q.y,height(S,q.u)])}
   if(q.hung>.4)B.seen.look=1;if(!q.air&&q.hold&&q.v>300&&S.phase==='ride'&&Math.random()<.4)dust(1,q,tone0().a,120);if(S.ev.length)events()}if(acc>DT*8)acc=0}
 if(S.phase==='top'||S.land===7&&S.big.top)topT+=dt;
 for(const q of[S.me,...S.folk]){if(q.squash>0)q.squash=Math.max(0,q.squash-dt*6);if(q.hi>0)q.hi-=dt}
 for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t>p.d){parts.splice(i,1);continue}p.u+=p.vu*dt;p.vy-=(p.gr||0)*dt;p.y+=p.vy*dt}
 if(off&&(off.t+=dt)>off.d)off=null;for(let i=pops.length;i--;){pops[i].t+=dt;if(pops[i].t>pops[i].d)pops.splice(i,1)}
 shownD+=(B.d-shownD)*Math.min(1,dt*9);if(Math.abs(B.d-shownD)<.6)shownD=B.d;lineT+=dt;shake=Math.max(0,shake-dt*2.2);wipe=Math.max(0,wipe-dt*4);if(panel&&panel.t<1)panel.t=Math.min(1,panel.t+dt*5);slideX*=Math.pow(.0001,dt);if(Math.abs(slideX)<.5)slideX=0;
 follow(dt);hum(dt);lastSave+=dt;if(lastSave>5&&S.phase==='ride'){lastSave=0;save()}};
const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;let dt=Math.min(.05,(t-prev)/1000||.016);prev=t;tick(dt);draw();const c=performance.now()-t;slowF=mix(slowF,dt>.03?1:0,.02);if(slowF>.7&&cap>1){cap=Math.max(1,cap-.5);slowF=0;if((window.devicePixelRatio||1)>cap){size();if(panel)open(panel.kind);draw() /* a new size empties the canvas: never leave it empty until the next frame */}}};
const pause=()=>{save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;press(0);P=null;if(S.phase==='ride'&&!panel)still=true;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
addEventListener('resize',()=>{size();follow(0,1);if(panel)open(panel.kind);draw()});
{const c=mk(32,32,2);FLOWER=c[0];flower(c[1],16,16,14)}
shownD=B.d;nextRide();size();if(ready(B,7)&&B.at!==7){B.at=7;nextRide(1)}
if(B.rides){const N=NEXT;put(N);NEXT=null;nextRide(1);open(B.end&&!B.seen.fin?'end':'rest')}else{put(NEXT);NEXT=null}
document.getElementById('snd').setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');
if(!document.hidden)resume();
/* one line on how it is going, for whoever asks */
const told=()=>`${S.mode==='night'?'Night tide':S.L.name}${S.race?', racing '+FOLK.find(f=>f.id===S.race.f.who).name:''}, ${panel?'between rides':S.tube?'in a fold':S.phase}. ${B.big.length} of 7 named hills ridden${B.end?', and the mountain':''}. ${B.d} daisies, riding a ${byId(B.thing).name.toLowerCase()}. This ride: ${S.R.got} daisies, line ${S.me.line}, ${S.R.turns} turns, ${S.R.falls} falls, ${S.t.toFixed(1)} s.`;


/* own.js */
// Hill Tide: what the feed needs to know (see shared/page.js).
let kept=null,nth=0,turned=0;
/* nobody has to press for this one: no card, no hand, a new country every ride */
const roll0=()=>{panel=null;buttons=[];keysEl.textContent='';NEXT=null;last=null;pops.length=0;nightOn=false;turned=0;const land=[0,2,4,1,5,3][nth++%6];B.at=land;B.land=5;B.rides=9;B.thing=B.own[nth%B.own.length];put(start(B,{land,sky:'clear',seed:4211+nth*977}));wipe=nth>1?1:0;go(S);S.watch=[];acc=0};
const steer=S=>{const q=S.me;if(S.tube){q.hold=S.tube.y+S.tube.v*.3>band(S,S.tube)[0]?1:0;return}if(S.phase!=='ride')return;if(q.hold!==2||!q.air)q.hold=pilot(S,q,.95);if(!q.air)turned=0;else if(q.air>.1&&!turned){turned=1;if(q.eta>.95&&!q.rail&&!(S.fare&&S.fare.f.k==='calm'))slide(nth+Math.floor(q.u/900)&1?1:-1)}};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, let go and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // a fair rider: it presses down the slopes, lets go at the top and turns over whenever there is air enough
 show:{
  start(){kept=[B,bootSeed];nth=0;B=freshBook();B.mute=kept[0].mute;B.seed=77;B.own=['door','bath','bed'];B.seen={flip:9,look:1,ok:9,out:1,tube:1,tubes:3,hatp:99};shownD=0;drive=steer;roll0()},
  step(){if(panel||still||S.phase==='done')roll0()},
  end(){drive=null;press(0);[B,bootSeed]=kept;kept=null;panel=null;buttons=[];keysEl.textContent='';last=null;pops.length=0;hint=null;hintA=0;nightOn=false;mountKey='';shownD=B.d;acc=0;nextRide(1);put(NEXT);NEXT=null;wipe=1;if(B.rides){nextRide(1);open(B.end&&!B.seen.fin?'end':'rest')}else go(S)}
 }
});

})();
