/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, seeded chance. Runs alone in Node.
   A thing is a number: its chain times ten, plus its size (1 is smallest). Shelves are three boards of four places, counted from the top left.
   S.ev is the list of what happened, for the picture to show; it must be emptied. */
const COLS=4,ROWS=3;
/* ---- the twelve chains: name, and what Grandma says the first time */
const CH=[
 ['metal',['Spoon','Somebody left it. Or it stayed.'],['Ladle','A spoon with ambition.'],['Soup tureen','Soup for everybody. We have no soup.'],['Bathtub','It was always going to be a bathtub.'],['Rowboat','Same as a bathtub, but you leave.'],['Ferry','Cars go on it. Don’t ask me.'],['Harbor','Smells of fish and good-byes.'],['The sea, with a plug','Nobody touch the plug.']],
 ['china',['Button','Off a coat. The coat got away.'],['Cookie','Four holes. Chewy.'],['Dinner plate','That’s one of us who can eat.'],['Wall clock','It is ten past something.'],['Wagon wheel','Time goes round. So does this.'],['Ferris wheel','Mind the ceiling.'],['The moon','Where did you get that?'],['The spare moon','You never know.']],
 ['cloth',['Sock','It had a friend once.'],['Long johns','Two socks. Longer in the middle.'],['Hammock','For lying in and regretting.'],['Tent','Long johns for the whole family.'],['Circus tent','I can hear a small trumpet.'],['Hot-air balloon','Hold on to something heavy.'],['A cloud on a string','Don’t let go, it’s the only one.']],
 ['glass',['Match','One go each.'],['Candle','Good for cakes and power cuts.'],['Table lamp','A candle that went to school.'],['Chandelier','Lamps come in bunches.'],['Street light','We’ll need a street.'],['Lighthouse','Ships will be very confused.'],['Comet','It won’t stay for dinner.'],['The sun, with a switch','Last one out turns it off.']],
 ['china',['Thimble','A bucket for a bee.'],['Egg cup','A throne for an egg.'],['Teacup','Now we’re getting somewhere.'],['Teapot','Short and stout. Like my mother.'],['Watering can','Tea for the garden.'],['Elephant','It’s the same shape. Look.'],['Whale','Two elephants, and nobody argued.']],
 ['cloth',['Pincushion','Do not sit.'],['Footstool','You may sit a little.'],['Armchair','That’s my chair. Or was.'],['Sofa','Two armchairs that made up.'],['Bunk beds','Nobody gets the bottom one.'],['Double-decker bus','Bunk beds, but on time.'],['Theater','Everybody face this way.'],['Parliament, asleep','Shh. They’re deciding.']],
 ['paper',['Stamp','Already licked.'],['Postcard','“Weather fine. Send spoons.”'],['Newspaper','Yesterday’s, but it’s new to us.'],['Book','It’s about a book.'],['Bookcase','I lent them all out. In 1961.'],['Library','Whisper in the kitchen, please.'],['Owl','It has read everything.']],
 ['bell',['Jingle bell','A very small announcement.'],['Whistle','For dogs, trains and husbands.'],['Trumpet','The neighbors will call.'],['Tuba','The neighbors have called.'],['Piano','Two tubas lying down.'],['Church organ','It’s only a big whistle, really.'],['Thunder, with a knob','Keep it on two.']],
 ['wood',['Pea','Dinner, for a beetle.'],['Brussels sprout','Nobody asked for this.'],['Cabbage','It only got worse.'],['Pumpkin','Much better.'],['Golden coach','Well, it was nearly midnight.'],['Palace','We’ll never heat it.'],['Dragon','Every palace has one. Or two do.']],
 ['soft',['Egg','Could be anybody.'],['Chick','It’s somebody!'],['Hen','She runs the place now.'],['Goose','Nobody look it in the eye.'],['Ostrich','That goose ate something.'],['Airplane','Somebody had to fly eventually.'],['A vacation','Two planes. Off we go.']],
 ['wood',['Matchbox','Somebody small lives here.'],['Birdhouse','To let. No cats.'],['Doghouse','He’s out.'],['Garden shed','Grandpa’s in there somewhere.'],['Cottage','Roses come by themselves.'],['House','Oh. That looks like ours.'],['Home','Well. There you all are.']],
 ['metal',['Hairpin','Opens everything but hair.'],['Egg whisk','Round and round and round.'],['Bicycle','It’s two egg whisks. Look at it.'],['Tandem','For people who like each other.'],['Steam engine','It wants tea.'],['Rocket','Hats on, everyone.'],['Tomorrow','It came early. Put it somewhere.']]
];
const MAX=CH.map(c=>c.length-1),cOf=k=>k/10|0,lOf=k=>k%10,nameOf=k=>CH[cOf(k)][lOf(k)][0],quip=k=>CH[cOf(k)][lOf(k)][1],HOUSE=106,HOME=107;
/* ---- two different things that make a third. They never stay on the shelf: they go and live in the house */
const ODD=[
 [91,42,'Breakfast','An egg and an egg cup. At last.'],
 [64,32,'A ghost story','A book and a candle. It reads itself.'],
 [103,12,'A dog','A cookie and a little house. What did you expect?'],
 [93,14,'A hen clock','It lays on the hour.'],
 [81,45,'A beanstalk','It was one pea.'],
 [84,32,'A pumpkin with a grin','It knows something.'],
 [94,21,'A goose, ready for school','It has one sock and a lot to say.'],
 [95,4,'A clean ostrich','It took both of them.'],
 [33,22,'Mr. Lamp, who came to stay','A lamp in long johns. He pays rent.'],
 [5,113,'A pedal boat','Nobody is steering.'],
 [44,115,'The tea train','Calling at Milk, Sugar and Mouth.'],
 [61,46,'An elephant, by mail','It was cheaper than the bus.'],
 [102,92,'A tenant','One chick, one birdhouse, no pets.'],
 [53,15,'A very slow car','An armchair on a wagon wheel.'],
 [43,27,'A storm in a teacup','Everybody warned us.'],
 [5,24,'A pirate ship','A rowboat and a tent. Arr, apparently.'],
 [94,75,'A difficult concert','The goose plays. Nobody dares leave.'],
 [72,3,'Soup that whistles','It’s ready when it screams.'],
 [112,83,'Coleslaw','Nobody is proud of this one.'],
 [52,17,'Somewhere to sit on the moon','One small step, with a cushion.']
];
const oddOf=(a,b)=>ODD.findIndex(o=>o[0]===a&&o[1]===b||o[0]===b&&o[1]===a);
/* ---- the rooms. b: how big each chain already is when it comes out of the drawer. w: what is missing, [thing, x, foot, size] */
const ROOM=[
 {n:'The kitchen',b:{0:1,4:1,3:1,1:1},w:[[4,262,184,96],[43,104,112,46],[3,172,184,70],[33,276,110,54],[44,112,222,58],[13,196,222,42]],say:'You can’t move in here. Lovely.'},
 {n:'The bathroom',b:{0:1,4:1,1:1,2:1},w:[[22,119,112,62],[14,275,106,56],[5,174,176,104],[45,116,227,60],[23,277,178,84],[13,226,227,42],[4,86,176,64]],say:'Nobody gets clean, but there’s room for all.'},
 {n:'The hall',b:{1:1,2:1,3:1,5:1},w:[[53,89,176,72],[15,217,182,72],[34,111,104,72],[35,154,205,111],[24,270,216,83],[54,92,227,54],[16,268,112,70]],say:'Mind the bus stop.'},
 {n:'The bedroom',b:{5:1,9:1,3:2,1:1,2:1,4:2},w:[[93,105,110,52],[55,98,195,100],[94,272,176,80],[36,172,227,101],[25,188,112,76],[16,307,227,52],[45,227,212,48]],say:'Somebody will sleep. I didn’t say who.'},
 {n:'The parlor',b:{7:1,6:1,9:1,5:1,3:2},w:[[73,150,108,56],[64,284,110,46],[75,158,227,85],[95,83,176,105],[74,218,176,84],[56,288,227,73],[65,73,227,47]],say:'We used to talk in here. Now we have a tuba.'},
 {n:'The study',b:{6:1,11:1,8:1,7:1,9:2},w:[[113,110,112,62],[83,179,108,48],[65,88,205,83],[114,179,176,84],[76,281,176,101],[66,176,227,58],[84,252,227,49]],say:'Very quiet. Apart from the engine.'},
 {n:'The garden room',b:{8:1,10:1,4:2,11:1,1:2},w:[[103,89,227,56],[84,184,227,52],[46,186,176,104],[104,284,219,92],[85,89,176,72],[115,267,112,75],[17,115,106,62]],say:'It was a room. The garden came in.'},
 {n:'The attic',b:{2:2,9:2,11:2,4:2,3:3,10:1},w:[[26,46,112,76],[96,261,110,84],[47,164,176,104],[116,91,227,97],[37,271,202,84],[105,230,227,66],[97,166,226,50]],say:'If it didn’t fit downstairs, it’s here. Hello, whale.'},
 {n:'The dining room',b:{0:2,5:3,6:3,8:2,7:2,2:3},w:[[57,87,176,69],[86,280,223,101],[7,181,176,84],[67,47,110,58],[77,118,108,66],[27,199,227,47],[58,110,227,54]],say:'Every chair we never had.'}
];
/* ---- who comes to dinner. r: the room they turn up in, after: how much is back by then, k: what they remember. g: what they bring */
const KIN=[
 {n:'Uncle Barnaby',r:0,after:3,k:32,g:'slot',say:'You read to me by that. Same page every night.'},
 {n:'Aunt Dot',r:1,after:1,k:12,g:'wish',say:'I took one in 1970. I came to put it back.'},
 {n:'Cousin Ferris',r:1,after:4,k:44,g:'up',say:'This one whistled whenever Dad sang.'},
 {n:'Great-uncle Horace',r:2,after:1,k:52,g:'peek',say:'I stood on it to reach the jam. I’m still not sorry.'},
 {n:'Little Mabel',r:2,after:4,k:33,g:'wish',say:'You left it on for me. I never told you I saw.'},
 {n:'Aunt Philippa',r:3,after:1,k:92,g:'slot',say:'Mine was called Gerald. This could be Gerald.'},
 {n:'Uncle Desmond',r:3,after:4,k:24,g:'luck',say:'We slept in this on the stairs. It was the jungle.'},
 {n:'Cousin Wren',r:4,after:1,k:63,g:'wish',say:'I’m on page nine! Under the marrow.'},
 {n:'Grandpa’s brother Stan',r:4,after:4,k:72,g:'ask',say:'One for supper, two for a fire. I ran for both.'},
 {n:'Cousin Lou',r:5,after:3,k:0,g:'cake',say:'I’m Lou.'},
 {n:'Cousin Lou',r:5,after:3,k:0,g:'cake',say:'I’m Lou.'},
 {n:'Auntie Bea',r:6,after:1,k:113,g:'slot',say:'You held on behind me. Then you weren’t holding on.'},
 {n:'Cousin Abe',r:6,after:4,k:102,g:'good',say:'I built that. Nothing ever moved in. I love it.'},
 {n:'Second cousin Olive',r:7,after:2,k:95,g:'wish',say:'That one chased me to school. Hello, you.'},
 {n:'The baby',r:8,after:2,k:54,g:'wish',say:'…'}
];
const GIFT={slot:'One more place on the shelf',wish:'Two wishbones',up:'Clatter goes up and down too',peek:'You can see what comes next',luck:'Things skip a size more often',ask:'Tap a picture on the drawer to get that one. Once a filling',cake:'Cake, and three wishbones',good:'Two good things in every filling'};
const WHOP=[.07,.12],WHMAX=[20,12],OPEN=4,BAG=12;

const rnd=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=(S,a)=>a[rnd(S)*a.length|0];
const has=(S,g)=>S.in.some(i=>KIN[i].g===g);
const fresh=(seed=Date.now()|0)=>{const S={v:1,r:seed|0,room:0,put:[],op:[0],bag:[],fill:0,sh:Array(12).fill(null),n:9,uid:1,wish:0,vis:[],in:[],seen:{},odd:{},luck:0,asked:0,nxt:0,full:0,fin:0,wants:0,merges:0,best:0,gone:0,did:{},ev:[]};
 [1,1,2,3].forEach((k,i)=>{S.sh[[1,4,5,6][i]]={k,u:S.uid++};S.seen[k]=1});S.bag=[1,1,1,1,41,41,41,41];S.fill=8;return S};
/* places in use: three on each board to begin with, and the fourth ones as they are given */
const usable=(S,i)=>i%COLS<3||[7,3,11].indexOf(i)<S.n-9;
const places=S=>S.sh.map((_,i)=>i).filter(i=>usable(S,i)),free=S=>places(S).filter(i=>!S.sh[i]);
const roomOf=S=>S.room<9?ROOM[S.room]:S.street||(S.street=street(S));
const left=S=>roomOf(S).w.map((_,i)=>i).filter(i=>!S.put.includes(i)),openNow=S=>S.op.filter(i=>!S.put.includes(i));
const wantAt=(S,k)=>{const o=openNow(S).find(i=>roomOf(S).w[i][0]===k);return o===undefined?-1:o},visAt=(S,k)=>S.vis.findIndex(v=>KIN[v].k===k),wanted=(S,k)=>wantAt(S,k)>=0||visAt(S,k)>=0;
const wantsNow=S=>[...openNow(S).map(i=>roomOf(S).w[i][0]),...S.vis.map(v=>KIN[v].k).filter(Boolean)];
const baseOf=(S,c)=>{const W=wantsNow(S).filter(k=>cOf(k)===c).map(lOf);return roomOf(S).b[c]||(W.length?Math.max(1,Math.min(...W)-2):1)};
const met=(S,k)=>{const f=!S.seen[k];S.seen[k]=1;return f};

/* ---- the drawer. It is filled with things that are needed, twelve at a time, and everything in it comes out before it is filled again. The pictures on its front are what is in it */
const fill=S=>{const need={},W=wantsNow(S);for(const k of W){const c=cOf(k),b=Math.min(baseOf(S,c),lOf(k));need[c]=(need[c]||0)+2**(lOf(k)-b)}
 for(const t of S.sh)if(t&&need[cOf(t.k)]!==undefined&&lOf(t.k)>=baseOf(S,cOf(t.k)))need[cOf(t.k)]-=2**(lOf(t.k)-baseOf(S,cOf(t.k)));
 let C=Object.keys(need).map(Number).filter(c=>need[c]>0);if(!C.length)C=Object.keys(need).map(Number);if(!C.length){const w=left(S);C=w.length?[cOf(roomOf(S).w[w[0]][0])]:Object.keys(roomOf(S).b).map(Number)}
 const tot=C.reduce((a,c)=>a+Math.max(1,need[c]||1),0),B=[];
 /* an even share of what is missing, and never just one of a kind */
 for(const c of C){let n=Math.max(2,Math.round(BAG*Math.max(1,need[c]||1)/tot));n=Math.min(n,Math.max(2,need[c]||2));for(let i=0;i<n;i++)B.push(c*10+baseOf(S,c))}
 const big=C.filter(c=>W.some(k=>cOf(k)===c&&lOf(k)>=baseOf(S,c)+3));
 if(big.length)for(let i=0;i<(has(S,'good')?2:1);i++){const c=pick(S,big);B.push(c*10+baseOf(S,c)+2)}
 /* now and then the other half of an odd pair nobody has found yet */
 if(S.room>0&&rnd(S)<.6){const O=ODD.map((_,i)=>i).filter(i=>{if(S.odd[i])return false;const[a,b]=ODD[i],can=k=>S.sh.some(t=>t&&t.k===k)||C.includes(cOf(k))&&lOf(k)>=baseOf(S,cOf(k))&&W.some(w=>cOf(w)===cOf(k)&&lOf(w)>lOf(k));return can(a)!==can(b)||can(a)&&can(b)});
  if(O.length){const[a,b]=ODD[pick(S,O)],on=k=>S.sh.some(t=>t&&t.k===k)||B.includes(k),q=on(a)&&!on(b)?b:on(b)&&!on(a)?a:C.includes(cOf(a))?b:a;if(!on(q))B.push(q)}}
 S.bag=B;S.fill=B.length;S.asked=0;S.nxt=0;S.ev.push({t:'fill'})};
const next=S=>{if(!S.bag.length)fill(S);if(!S.nxt||!S.bag.includes(S.nxt))S.nxt=pick(S,S.bag);return S.nxt};
const draw=S=>{if(S.fin===1||S.done)return false;const F=free(S);if(!F.length){rescue(S);return false}
 const k=next(S);S.bag.splice(S.bag.indexOf(k),1);S.nxt=0;const i=F[0],t={k,u:S.uid++};S.sh[i]=t;const b=baseOf(S,cOf(k));S.ev.push({t:'draw',u:t.u,k,i,good:lOf(k)>b,fresh:met(S,k)});if(!S.bag.length)fill(S);next(S);if(!free(S).length)rescue(S);return true};
const ask=(S,k)=>{if(!has(S,'ask')||S.asked||S.done||!free(S).length||!S.bag.includes(k))return false;S.nxt=k;S.asked=1;S.ev.push({t:'ask',k});return true};

/* ---- is there anything to do? */
const moves=S=>{if(S.fin===1){const h=places(S).filter(i=>S.sh[i]);return h.length>1?[['pair',h[0],h[1]]]:[]}const T=places(S).filter(i=>S.sh[i]),M=[];for(let a=0;a<T.length;a++){const x=S.sh[T[a]].k;if(wanted(S,x))M.push(['put',T[a]]);for(let b=a+1;b<T.length;b++){const y=S.sh[T[b]].k;if(x===y&&lOf(x)<MAX[cOf(x)]&&x!==HOUSE)M.push(['pair',T[a],T[b]]);else if(x!==y&&oddOf(x,y)>=0)M.push(['odd',T[a],T[b]])}}return M};
/* the rooms that are full */
const fullRooms=S=>S.fin||S.room>8?9:S.room+(S.done?1:0);
/* no room and no move: Grandma swaps the two least of them for the twin of one that is there. It comes out next, free */
const useful=(S,k)=>wantsNow(S).some(w=>cOf(w)===cOf(k)&&lOf(w)>=lOf(k));
const rescue=S=>{if(free(S).length||moves(S).length)return false;const T=places(S).sort((a,b)=>(useful(S,S.sh[a].k)-useful(S,S.sh[b].k))||lOf(S.sh[a].k)-baseOf(S,cOf(S.sh[a].k))-lOf(S.sh[b].k)+baseOf(S,cOf(S.sh[b].k)));S.full++;for(const i of T.slice(0,2)){const t=S.sh[i];S.sh[i]=null;S.ev.push({t:'back',u:t.u,k:t.k,i,auto:true})}
 const L=T.slice(2).map(i=>S.sh[i].k),k=L.find(k=>useful(S,k)&&lOf(k)<Math.max(...wantsNow(S).filter(w=>cOf(w)===cOf(k)).map(lOf)))??wantsNow(S).map(w=>cOf(w)*10+baseOf(S,cOf(w)))[0];if(k){S.bag.push(k);S.nxt=k}return true};
const back=(S,i,auto)=>{const t=S.sh[i];if(!t||S.fin===1)return false;S.sh[i]=null;if(useful(S,t.k)){S.bag.push(t.k);S.fill=Math.max(S.fill,S.bag.length);S.ev.push({t:'back',u:t.u,k:t.k,i,auto:!!auto})}else{/* nobody here wants it any more: next door does */S.gone++;S.ev.push({t:'gone',u:t.u,k:t.k,one:1})}return true};
const move=(S,i,j)=>{if(!S.sh[i]||S.sh[j]||!usable(S,j))return false;S.sh[j]=S.sh[i];S.sh[i]=null;S.ev.push({t:'move',u:S.sh[j].u,i:j});return true};

/* ---- two alike. What they make stands where the second one stood (only the very first two may swap, so that the first pair always goes off with a clatter), and if its own twin stands beside it, they go on by themselves: a clatter */
const beside=(S,i)=>{const o=[];if(i%COLS>0)o.push(i-1);if(i%COLS<COLS-1)o.push(i+1);if(has(S,'up')){if(i>=COLS)o.push(i-COLS);if(i<COLS*(ROWS-1))o.push(i+COLS)}return o.filter(j=>usable(S,j))};
const nextTo=(S,i,k,not)=>beside(S,i).find(j=>j!==not&&S.sh[j]&&S.sh[j].k===k);
const run=(S,i,k,a,b)=>{/* how far would it clatter on from here? */let n=0,at=i;const gone=new Set([a,b]);for(;;){if(lOf(k)>=MAX[cOf(k)]||k===HOUSE)return n;const j=beside(S,at).find(j=>!gone.has(j)&&S.sh[j]&&S.sh[j].k===k);if(j===undefined)return n;gone.add(j);at=j;k++;n++}};
const clang=(S,i,j,step)=>{const A=S.sh[i],B=S.sh[j];let k=A.k+1,whop=false;S.merges++;
 if(S.fin!==1&&step===0){const L=has(S,'luck')?1:0,top=Math.max(0,...wantsNow(S).filter(w=>cOf(w)===cOf(k)).map(lOf));S.luck++;if(lOf(k)<top&&!wanted(S,k)&&S.merges>12&&(rnd(S)<WHOP[L]||S.luck>=WHMAX[L])){k++;whop=true;S.luck=0}}
 S.sh[i]=null;const t={k,u:S.uid++};S.sh[j]=t;if(whop)met(S,k-1);S.ev.push({t:'merge',a:A.u,b:B.u,u:t.u,k,i:j,from:i,step,whop,fresh:met(S,k)});return t};
const pair=(S,i,j)=>{const A=S.sh[i],B=S.sh[j];if(!A||!B||i===j)return false;
 if(A.k===B.k){if(lOf(A.k)>=MAX[cOf(A.k)]||A.k===HOUSE&&S.fin!==1)return false;if(!S.merges&&run(S,i,A.k+1,i,j)>run(S,j,A.k+1,i,j))[i,j]=[j,i];
  let t=clang(S,i,j,0),n=1;for(;;){if(S.fin===1){if(t.k===HOME){S.fin=2;S.ev.push({t:'home'})}return true}if(lOf(t.k)>=MAX[cOf(t.k)]||t.k===HOUSE)break;const q=nextTo(S,j,t.k);if(q===undefined)break;t=clang(S,j,q,n++);j=q}
  if(n>S.best)S.best=n;if(n>=5){S.wish++;S.ev.push({t:'bone',n:1,why:'clatter'})}return true}
 const o=oddOf(A.k,B.k);if(o<0)return false;const first=!S.odd[o];S.odd[o]=(S.odd[o]||0)+1;S.sh[i]=S.sh[j]=null;S.ev.push({t:'odd',a:A.u,b:B.u,o,i:j,fresh:first});(S.pets=S.pets||[]).push([S.room,o]);if(S.pets.length>40)S.pets.shift();if(first){S.wish++;S.ev.push({t:'bone',n:1,why:'odd'})}return true};
/* ---- a wishbone pulls a thing back into its two halves */
const snap=(S,i)=>{const t=S.sh[i];if(!t||!S.wish||lOf(t.k)<2||S.fin===1)return false;const F=free(S);if(!F.length)return false;const j=beside(S,i).find(x=>F.includes(x))??F[0];S.wish--;S.did.snap=1;const a={k:t.k-1,u:S.uid++},b={k:t.k-1,u:S.uid++};S.sh[i]=a;S.sh[j]=b;met(S,a.k);S.ev.push({t:'snap',u:t.u,a:a.u,b:b.u,k:a.k,i,j});return true};

/* ---- putting a thing where it used to be, or giving it to whoever remembers it */
const put=(S,i)=>{const t=S.sh[i];if(!t||S.fin===1)return false;const v=visAt(S,t.k),w=wantAt(S,t.k);if(v<0&&w<0)return false;S.sh[i]=null;
 if(v>=0){const who=S.vis[v];S.vis.splice(v,1);welcome(S,who,t)}else{S.put.push(w);S.ev.push({t:'put',u:t.u,k:t.k,w,i})}
 after(S);return true};
const welcome=(S,who,t)=>{S.in.push(who);const g=KIN[who].g;S.ev.push({t:'give',u:t&&t.u,k:t&&t.k,who});if(g==='slot')S.n=Math.min(12,S.n+1);if(g==='wish'){S.wish+=2}if(g==='cake'&&who===10)S.wish+=3};
/* two of the same guest */
const marry=S=>{if(!S.vis.includes(9)||!S.vis.includes(10))return false;S.vis=S.vis.filter(v=>v<9||v>10);S.ev.push({t:'marry'});welcome(S,9);welcome(S,10);after(S);return true};
const after=S=>{const R=roomOf(S);
 const turn=KIN.map((_,i)=>i).filter(i=>S.room===KIN[i].r&&S.put.length>=KIN[i].after&&!S.in.includes(i)&&!S.vis.includes(i));for(const v of turn)if(!S.vis.length||v===10){S.vis.push(v);S.ev.push({t:'visit',v})}
 const lim=S.room===0?[1,2,2,3,3,3][Math.min(5,S.put.length)]:OPEN;for(let i=0;i<R.w.length&&openNow(S).length<lim;i++)if(!S.op.includes(i)){S.op.push(i);S.ev.push({t:'open',w:i})}
 if(!left(S).length&&!S.vis.length&&!turn.length){S.done=1;S.ev.push({t:'done'})}
 else if(!S.bag.some(k=>useful(S,k)||ODD.some((o,i)=>!S.odd[i]&&(o[0]===k||o[1]===k))))fill(S);
 /* what nobody needs any more leaves the drawer by itself */
 else{const B=S.bag.filter(k=>wantsNow(S).some(w=>cOf(w)===cOf(k))||ODD.some((o,i)=>!S.odd[i]&&(o[0]===k||o[1]===k)));if(B.length)S.bag=B;if(S.nxt&&!S.bag.includes(S.nxt))S.nxt=0;if(!S.done)next(S)}};
/* ---- through the next door. Grandma gives away what the new room has no use for */
const onward=S=>{if(!S.done)return false;S.done=0;
 if(S.room===8&&S.fin===0){S.fin=1;S.gone+=S.sh.filter(Boolean).length;S.sh=Array(12).fill(null);S.sh[4]={k:HOUSE,u:S.uid++};S.sh[6]={k:HOUSE,u:S.uid++};met(S,HOUSE);S.ev.push({t:'two'});return true}
 S.room++;S.street=null;S.put=[];S.op=[];S.vis=[];const R=roomOf(S);let n=0;
 S.sh=S.sh.map(t=>{if(!t)return t;const c=cOf(t.k),b=R.b[c],top=Math.max(0,...R.w.filter(w=>cOf(w[0])===c).map(w=>lOf(w[0])),...KIN.filter(k=>k.r===S.room&&cOf(k.k)===c).map(k=>lOf(k.k)));if(b&&lOf(t.k)>=b&&lOf(t.k)<=top)return t;n++;S.ev.push({t:'gone',u:t.u,k:t.k});return null});
 S.gone+=n;S.bag=[];S.nxt=0;S.ev.push({t:'room',n:S.room,gone:n});after(S);if(!S.bag.length)fill(S);next(S);return true};
/* ---- after Sunday: the street. Every house on it wants five things, the ones nobody has seen yet first */
const WHOSE=['Mr. Abernathy','Mrs. Oyelaran','The Quills','Miss Tamsin','Old Fitch','The Marrows','Dr. Popov','Nobody at number 9','The Applebys','Señora Luz'];
const street=S=>{const P=ROOM[(S.room*4)%9].w.slice(0,5),all=CH.flatMap((c,i)=>c.slice(1).map((_,l)=>i*10+l+1)).filter(k=>k!==HOME&&k!==HOUSE),un=all.filter(k=>!S.seen[k]&&lOf(k)>3),K=[],C=new Set(),b={};
 const o=ODD.findIndex((_,i)=>!S.odd[i]);if(o>=0){for(const k of ODD[o].slice(0,2)){const c=cOf(k);if(!C.has(c)){C.add(c);const l=Math.min(MAX[c]-(c===10?1:0),Math.max(lOf(k)+1,4));K.push(c*10+l);b[c]=Math.max(1,Math.min(lOf(k),l-3))}}}
 while(K.length<5){const q=un.length?un.splice(rnd(S)*un.length|0,1)[0]:pick(S,all.filter(k=>lOf(k)>4)),c=cOf(q);if(K.includes(q)||!C.has(c)&&C.size>=4)continue;C.add(c);K.push(q);b[c]=Math.min(b[c]||9,Math.max(1,lOf(q)-4))}
 return {n:WHOSE[(S.room-9)%WHOSE.length],w:K.map((k,i)=>[k,...P[i].slice(1)]),b,look:(S.room*4)%9,say:pick(S,['They only asked for a spoon.','Lovely people. Terrible curtains.','That’s what neighbors are for.','They’ll want it all back to front by Friday.'])}};
/* ---- a save that is old or damaged is mended, or begun again */
const good=k=>Number.isInteger(k)&&cOf(k)>=0&&cOf(k)<12&&lOf(k)>0&&lOf(k)<=MAX[cOf(k)];
const mend=o=>{const F=fresh();try{if(!o||o.v!==1||!Array.isArray(o.sh))return F;const S={...F,...o,ev:[]},num=(k,a,b)=>{S[k]=Number.isFinite(o[k])?Math.max(a,Math.min(b,Math.floor(o[k]))):F[k]};
 num('room',0,9999);num('n',9,12);num('wish',0,999);num('fin',0,3);num('luck',0,99);num('merges',0,1e9);num('best',0,99);num('gone',0,1e9);num('full',0,1e9);num('uid',1,1e9);num('fill',0,99);num('asked',0,1);num('nxt',0,999);S.r=Number.isFinite(o.r)?o.r|0:F.r;
 S.in=[...new Set((Array.isArray(o.in)?o.in:[]).filter(i=>KIN[i]))];S.pets=(Array.isArray(o.pets)?o.pets:[]).filter(p=>Array.isArray(p)&&Number.isInteger(p[0])&&ODD[p[1]]);
 for(const k of ['seen','odd','did'])S[k]=o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?o[k]:{};
 if(S.room>8){if(!S.fin)S.fin=3;const s=o.street;if(!s||!Array.isArray(s.w)||s.w.length!==5||!s.w.every(w=>Array.isArray(w)&&w.length===4&&w.every(Number.isFinite)&&good(w[0]))||!s.b||typeof s.b!=='object'||!Object.entries(s.b).every(([c,l])=>CH[c]&&Number.isInteger(l)&&l>0&&l<9)||typeof s.n!=='string'||typeof s.say!=='string'||!ROOM[s.look])S.street=null}else S.street=null;
 const R=roomOf(S),N=R.w.length,idx=a=>[...new Set((Array.isArray(a)?a:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<N))];S.put=idx(o.put);S.op=idx(o.op);for(const i of S.put)if(!S.op.includes(i))S.op.push(i);S.vis=[...new Set((Array.isArray(o.vis)?o.vis:[]).filter(i=>KIN[i]&&KIN[i].r===S.room&&!S.in.includes(i)))];
 S.sh=Array.from({length:12},(_,i)=>{const t=o.sh[i];return t&&good(t.k)&&(usable(S,i))?{k:t.k,u:S.uid++}:null});S.bag=(Array.isArray(o.bag)?o.bag:[]).filter(good).slice(0,60);S.fill=Math.max(S.fill,S.bag.length);
 if(S.fin===1){if(S.sh.filter(t=>t&&t.k===HOUSE).length!==2){S.sh=Array(12).fill(null);S.sh[4]={k:HOUSE,u:S.uid++};S.sh[6]={k:HOUSE,u:S.uid++}}S.done=0;return S}
 S.done=0;/* the drawer comes back exactly as it was left */const B=S.bag.slice(),keep=[S.fill,S.asked,S.nxt,S.r];if(S.fin!==2)after(S);if(B.length){S.bag=B;[S.fill,S.asked,S.nxt,S.r]=keep;if(!B.includes(S.nxt))S.nxt=0}else if(!S.bag.length&&!S.done)fill(S);S.ev=[];return S}catch{return F}};
const pack=S=>{const{ev,...o}=S;return JSON.stringify(o)};
/* END SIM */
/* ---------- drawing: every thing is a few flat shapes in a box of 100 by 100 that stands on y=98. First letter: colour. Then a number for a line of that width.
   M… a path, ^M… a path and its mirror image, @ an ellipse, # a rectangle with round corners, ! two eyes */
const INK='#17332b',PAL={k:INK,g:'#1f5a45',G:'#4f8f6b',l:'#a9cfae',w:'#fbf5e4',c:'#f0dfb8',C:'#d2b27a',r:'#c8432f',R:'#8f2b24',y:'#e6ae35',Y:'#b27a1c',b:'#9cc8d6',B:'#2f7396',n:'#23445f',o:'#dd7a35',p:'#eeb0a0',t:'#94613a',T:'#583620',s:'#c3cdc6',S:'#7f908a',x:'rgba(255,255,255,.4)',X:'rgba(23,51,43,.2)'};
const A={
11:'s@50,26,17,23|x@44,20,5,11|s#45,44,10,48,5|S#48,50,4,36,2',
12:'s5M52 12C64 6 70 16 62 22|s#46,12,9,58,4|S#49,18,3,46,1|sM18 62H82C82 88 68 98 50 98S18 88 18 62Z|S@50,62,32,7|x@32,76,5,10',
13:'w^M50 42H84C88 66 78 88 66 92H50Z|g4M15 42H85|w6^M84 52C100 50 98 70 82 70|w^M50 92H66L70 98H50Z|w^M50 28C66 28 76 34 79 40H50Z|g3M20 40H80|r@50,24,6,5|r@50,66,9,9|yM44 66L50 60L56 66L50 72Z|x@28,62,5,14',
14:'s4^M68 84L76 98|wM4 40H96C96 72 84 88 66 88H34C16 88 4 72 4 40Z|g6M3 41H97|s4M84 38V22H74|s4M74 22V28|b@30,38,16,7|w@20,34,9,8|w@33,29,11,10|w@46,35,9,7|x@18,60,5,14|yM66 36C66 28 80 28 78 36Z|o#63,31,6,4,2|k@74,31,1.4,1.4',
15:'t4M30 30L64 88|C@67,92,6,9,-30|tM2 56C22 66 78 66 98 56C94 84 80 94 62 94H38C20 94 6 84 2 56Z|c4M3 58C24 68 76 68 97 58|T3M10 74C34 82 66 82 90 74|r#40,60,20,7,2|t4M70 30L36 88|C@33,92,6,9,30',
16:'wM20 38H80V58H20Z|cM30 22H68V40H30Z|r#54,2,13,22,1|k#54,2,13,6,1|n@28,48,4,4|n@42,48,4,4|n@56,48,4,4|n@70,48,4,4|B#34,27,7,7,1|B#45,27,7,7,1|gM2 58H98L88 90H14Z|r5M10 86H90|w4M4 62H96|b5M0 95Q12 88 25 95T50 95T75 95T100 95',
17:'b#0,62,100,36,4|C#0,56,62,12,2|T5M10 66V90M28 66V90M46 66V90|w#6,26,20,30,1|rM2 28L16 12L30 28Z|k#13,42,7,14,1|y#28,36,20,20,1|RM26 38L38 25L50 38Z|k#35,44,6,7,1|w#78,18,12,50,2|r#78,28,12,9,0|r#78,46,12,9,0|y#80,8,8,11,2|k#76,16,16,4,1|gM44 74H86L80 88H50Z|w4M44 75H86|k3M64 74V56|wM66 56L80 70H66Z|w3M4 82Q14 76 24 82M88 86Q94 82 100 86',
18:'B@50,66,48,32|b@50,58,44,24|w4M14 54Q24 46 34 54T54 54T74 54|w4M30 68Q40 60 50 68T70 68T88 66|gM10 50L18 40L26 50Z|s4M74 32Q86 34 80 52|s4M74 32V18|k@74,15,11,5|S@74,13,11,5|r@50,80,3,3|wM48 78L40 62H52Z|n3M4 74Q50 108 96 74',
21:'r@50,58,38,38|R5M50 26A32 32 0 1 1 49.9 26|k@39,48,6,6|k@61,48,6,6|k@39,69,6,6|k@61,69,6,6|x@28,40,6,10,40',
22:'C@50,58,40,39|c@48,54,36,35|T@36,42,7,6|T@62,40,6,7|T@38,68,6,6|T@64,66,7,6|T@50,54,5,5|x@26,46,4,9,30',
23:'w@50,58,37,37|G4M50 23A35 35 0 1 1 49.9 23|C2M50 36A22 22 0 1 1 49.9 36|x@40,48,6,11,30|s4M7 98V52M1 24V40Q1 50 7 50Q13 50 13 40V24M7 24V46|s5M93 98V60|sM91 22Q100 34 98 64H91Z',
24:'t^M64 90L76 98H66L58 92Z|g@50,52,46,45|w@50,52,38,37|k5M50 52L36 34|k4M50 52L70 46|r@50,52,5,5|k4M50 18V24M50 80V86M16 52H22M78 52H84|k3M74 28L71 31M26 28L29 31M74 76L71 73M26 76L29 73|x@28,34,5,10,40',
25:'T7M50 9A42 42 0 1 1 49.9 9|C4M50 14A37 37 0 1 1 49.9 14|t6M50 14V88M13 51H87M24 25L76 77M76 25L24 77|r@50,51,12,12|y@50,51,6,6',
26:'g6M50 48L26 98M50 48L74 98|g4M34 84H66|r4M50 8A40 40 0 1 1 49.9 8|r3M50 20A28 28 0 1 1 49.9 20|w3M50 8V88M10 48H90M22 20L78 76M78 20L22 76|y#43,2,14,12,4|b#82,42,14,13,4|o#43,82,14,13,4|G#4,42,14,13,4|p#15,13,14,13,4|w#71,13,14,13,4|w#15,71,14,13,4|p#71,71,14,13,4|y@50,48,7,7',
27:'c@50,51,46,46|C@32,34,11,10|C@66,58,14,13|C@36,70,8,7|C@70,28,6,5|C@20,54,5,5|X@58,60,36,34|c@44,46,39,38|C@32,34,11,10|C@63,56,12,11|C@36,70,8,7|C@66,28,5,4|k3M34 50Q39 54 44 50M54 48Q59 52 64 48|k3M44 62Q50 66 56 60',
28:'c@48,51,45,46|C@28,34,10,9|C@50,72,10,9|C@22,60,6,6|C@54,22,7,6|X@40,54,30,30|c@42,48,34,34|C@30,34,9,8|C@48,70,9,8|k3M28 50H38M50 50H60|k3M38 62H50|y@84,54,13,13|Y@86,56,9,9|y@82,51,8,8|x@79,48,3,3|w#58,82,34,14,2|k3M63 89H86',
31:'wM34 6H62V54C62 64 84 68 86 82C88 94 78 98 66 98H46C34 98 34 88 34 78Z|r#32,4,32,10,3|r5M34 22H62|rM84 76C90 90 80 98 66 98C66 86 74 78 84 76Z|r@42,86,9,10|x#39,28,4,40,2',
32:'wM26 6H74L82 98H58L50 48L42 98H18Z|r5M25 10H75|r5M19 92H41M59 92H81|CM44 14H56V40H44Z|k@50,20,2,2|k@50,31,2,2|p#26,58,14,12,1|k2M26 62H40M31 58V70|x#30,18,4,34,2',
33:'t6M6 98V14M94 98V14|C4M6 28L14 42M94 28L86 42|rM12 40C30 84 70 84 88 40C80 98 20 98 12 40Z|w4M20 56C34 86 66 86 80 56|y4M28 72C40 86 60 86 72 72|w@74,44,13,8,-35|T3M14 92V98M86 92V98',
34:'gM50 12L98 96H2Z|GM50 12L70 96H30Z|kM50 30L64 96H36Z|cM50 30L36 96L28 96Z|cM50 30L64 96L72 96Z|t4M50 14V4|rM50 3L66 8L50 13Z|y3M4 96H96|k3M0 98L10 82M100 98L90 82',
35:'rM10 54H90V98H10Z|w#20,54,10,44,0|w#40,54,20,44,0|w#70,54,10,44,0|kM50 60L60 98H40Z|RM50 20L100 56H0Z|wM50 20L82 56H62ZM50 20L38 56H18Z|y@10,57,8,5|y@26,57,8,5|y@42,57,8,5|y@58,57,8,5|y@74,57,8,5|y@90,57,8,5|T3M50 22V4|yM50 3L70 9L50 15Z',
36:'t3M36 68L42 84M64 68L58 84|C#38,82,24,16,3|T3M38 88H62M38 93H62|r@50,38,40,36|w@50,38,26,36|r@50,38,12,36|RM20 62Q50 74 80 62L64 74H36Z|yM12 44Q50 58 88 44L87 50Q50 65 13 50Z|x@26,26,5,11,30',
37:'t3M50 58Q62 74 48 84T56 98|w@28,46,24,18|w@52,32,26,26|w@76,46,22,18|w@50,52,34,14|b@28,54,15,7|b@56,57,22,7|k@44,38,3,4|k@60,38,3,4|k3M47 48Q52 52 57 48|p@37,45,5,3|p@67,45,5,3|r@57,95,5,4',
41:'t#46,36,8,62,2|C#46,36,3,62,1|r@50,26,11,14|R@54,30,6,9|x@46,20,3,5',
42:'w#36,38,28,60,3|cM54 38H64V98H54Z|wM36 44C30 56 32 66 37 64V44Z|k3M50 38V28|yM50 4C64 20 60 32 50 32S36 20 50 4Z|oM50 16C57 24 55 31 50 31S43 24 50 16Z|x#40,48,4,40,2',
43:'yM32 6H68L88 54H12Z|xM38 10H48L36 50H18Z|Y4M13 52H87|t#47,54,6,28,0|g^M50 78C66 78 74 88 76 98H50Z|k2M70 54V70|r@70,72,3,4|y@50,60,5,5',
44:'k3M50 0V20|y@50,24,7,7|y5M50 30V58|y4M50 58C30 76 10 66 12 48M50 58C70 76 90 66 88 48M50 56C36 64 30 58 31 46M50 56C64 64 70 58 69 46|w#8,30,9,18,2|w#27,28,9,18,2|w#64,28,9,18,2|w#83,30,9,18,2|o@12,24,4,7|o@31,22,4,7|o@69,22,4,7|o@88,24,4,7|b@12,70,3,5|b@31,76,3,5|b@50,82,5,9|b@69,76,3,5|b@88,70,3,5|y@50,62,8,7',
45:'g#46,38,8,54,0|g#38,90,24,8,3|g#42,76,16,6,2|g5M34 46H66|yM34 12H66L60 36H40Z|xM40 14H48L46 34H43Z|gM28 14L50 0L72 14Z|g#38,34,24,5,2|k3M50 12V35|T@72,90,10,6|T@80,84,5,5|T3M64 88L58 82',
46:'S^M50 84H82C90 90 92 98 92 98H50Z|wM36 30H64L72 90H28Z|rM35 42H65L67 56H33Z|rM31 70H69L71 84H29Z|y#38,12,24,18,2|k#34,28,32,5,2|rM34 13L50 0L66 13Z|yM66 15L100 4V34L66 26Z|k2M46 12V28M54 12V28|k#45,60,9,8,4',
47:'bM4 6L66 50L50 70Z|wM14 20L70 52L56 68Z|yM22 4L74 46L64 54Z|yM66 34L72 48L88 46L79 59L88 73L73 71L66 86L59 72L43 74L53 61L44 48L60 49Z|o@66,60,14,14|k@61,58,2,3|k@71,58,2,3|k3M61 66Q66 70 71 66',
48:'yM50 0L58 14L74 8L74 24L90 26L84 40L98 50L84 58L90 74L74 74L72 88L58 82L50 94L42 82L28 88L26 74L10 74L16 58L2 50L16 40L10 26L26 24L26 8L42 14Z|o@50,48,29,29|y@46,44,23,22|w#39,34,22,30,4|S#46,40,8,18,2|r#45,39,10,9,2|k2M50 78V98|k@50,96,4,4',
51:'s^M50 10C66 10 70 20 78 94H50Z|S#20,90,60,7,3|S2M36 30H64M34 42H66M32 54H68M31 66H69M29 78H71|S2M42 18L38 88M50 18V88M58 18L62 88|x#36,22,4,60,2|s@50,15,13,5',
52:'w^M50 22H76C76 46 66 58 54 60V80C66 82 72 90 72 98H50Z|B5M24 24H76|B4M36 52H64|X@50,22,24,6|B3M32 95H68|x@34,38,4,10',
53:'w6M76 42C96 38 94 70 70 70|w^M50 30H78C78 62 68 82 62 84H50Z|X@50,30,28,7|t@50,31,24,5|G4M26 46H74|r@36,58,5,5|r@50,61,5,5|r@64,58,5,5|w@50,92,42,6|G3M10 92Q50 100 90 92|x@32,48,3,12',
54:'r6M78 44C98 42 96 76 76 74|r6M26 64C10 62 14 40 4 38|r@50,66,32,30|R@50,92,20,5|r#32,32,36,8,4|r@50,30,16,8|k@50,20,5,5|w@36,58,4,4|w@50,64,4,4|w@64,58,4,4|w@42,78,4,4|w@58,78,4,4|x@30,56,4,12,20',
55:'G6M44 34C48 4 92 8 84 60|G6M30 72L8 42|G@6,38,12,8,-40|lM0 44L12 30|G#26,40,56,56,5|g5M27 46H81M27 90H81|g@54,40,26,6|w@54,68,13,13|y@54,68,5,5|x#32,52,5,32,2',
56:'S#30,70,16,28,4|S#66,70,16,28,4|s@58,56,34,28|S@24,58,8,7|s@28,42,25,23|p@48,40,16,20|S4M48 26A15 18 0 1 1 46 27|s8M12 50C2 62 8 80 4 92C2 98 12 98 14 90|k@21,38,3,4|wM18 54C10 60 12 68 18 66Z|k3M90 48Q98 58 93 70|r@58,30,22,6|y3M38 32Q58 40 78 32|k2M36 97H40M72 97H76',
57:'n@48,62,46,32|w^M0 0|bM6 72C20 98 76 98 90 72C60 86 30 84 6 72Z|nM84 56C98 50 96 34 100 24C90 26 86 32 82 26C78 34 78 44 74 50Z|k@22,62,3,4|w@21,61,1,1|b4M34 30C34 12 22 14 20 20M34 30C34 12 46 14 48 20|B2M18 84C30 90 50 92 66 88|k3M10 72Q20 78 30 72|G@60,48,12,6',
61:'r@50,70,38,27|R@50,62,34,14|G4^M50 46C60 46 62 56 72 60|G^M50 44L66 50L54 54Z|k3M50 46V38|S2M34 56L24 24M62 54L74 18M44 54L42 14M70 64L92 42|y@24,22,5,5|b@74,16,5,5|w@42,12,5,5|o@93,40,5,5',
62:'t6M24 60L16 96M76 60L84 96M40 62L38 94M60 62L62 94|g@50,54,42,15|G@50,48,42,14|y3M10 50Q50 72 90 50|y@50,46,6,4|r@32,46,4,3|r@68,46,4,3',
63:'rM22 16C22 2 78 2 78 16V66H22Z|R^M50 56H70V76H50Z|r#4,42,24,46,11|r#72,42,24,46,11|R#22,64,56,24,3|T5M14 88V98M86 88V98|R@36,26,3,3|R@50,22,3,3|R@64,26,3,3|R@42,42,3,3|R@58,42,3,3|y#34,50,32,18,5|x#10,46,4,30,2',
64:'gM12 26C12 12 48 12 50 24C52 12 88 12 88 26V64H12Z|g#0,42,20,46,10|g#80,42,20,46,10|G#18,58,32,16,5|G#50,58,32,16,5|g#16,72,68,16,3|T5M10 88V98M90 88V98|r#22,38,18,20,4|yM62 40L78 36L80 56L64 58Z|x#6,46,4,28,2',
65:'t5M8 98V4M92 98V4|t#6,34,88,8,2|t#6,82,88,8,2|w#10,24,80,11,3|w#10,72,80,11,3|r#36,22,54,13,3|B#36,70,54,13,3|w@22,22,11,6|w@22,70,11,6|C4M70 42V82M84 42V82M70 52H84M70 62H84M70 72H84|y@8,4,4,4|y@92,4,4,4',
66:'r#4,8,92,80,9|w#4,42,92,8,0|b#10,15,18,20,3|b#32,15,18,20,3|b#54,15,18,20,3|b#76,15,14,20,3|b#10,53,18,18,3|b#32,53,18,18,3|k#56,53,16,35,2|y#76,54,16,9,2|k@24,88,11,10|s@24,88,5,5|k@76,88,11,10|s@76,88,5,5|y@8,80,4,4|xM12 17H18L13 32H11Z|w#38,76,16,7,1',
67:'cM6 34H94V94H6Z|CM50 2L100 34H0Z|r@50,24,9,6|k#22,42,56,46,2|r^M50 42H78V88H66C70 70 62 56 50 52Z|C#4,86,92,12,2|y4M22 50Q36 58 50 50Q64 58 78 50|c#8,38,9,50,1|c#83,38,9,50,1|C2M12 42V84M87 42V84|o@50,74,7,8|w@48,72,2,2|k3M50 81V86',
68:'t#0,34,100,60,4|T#0,30,100,8,2|g#4,52,92,16,4|g#4,76,92,18,4|p@18,46,8,9|p@50,45,8,9|p@82,47,8,9|k@18,38,10,5|s@50,37,10,5|kM72 40H92V37H87V26H77V37H72Z|k2M14 46H22M46 46H54M78 47H86|n#8,55,20,13,4|k#40,54,20,14,4|R#72,56,20,12,4|p@34,70,8,8|p@66,70,8,8|w@34,63,9,4|t@66,63,9,5|k2M30 70H38M62 70H70|n#24,78,20,16,4|G#56,78,20,16,4|b4M88 24H95L88 32H95M78 8H89L78 20H89',
71:'w@18,16,5,5|w@18,94,5,5|w@29,16,5,5|w@29,94,5,5|w@40,16,5,5|w@40,94,5,5|w@51,16,5,5|w@51,94,5,5|w@62,16,5,5|w@62,94,5,5|w@73,16,5,5|w@73,94,5,5|w@84,16,5,5|w@84,94,5,5|w@16,16,5,5|w@84,16,5,5|w@16,27,5,5|w@84,27,5,5|w@16,38,5,5|w@84,38,5,5|w@16,49,5,5|w@84,49,5,5|w@16,60,5,5|w@84,60,5,5|w@16,71,5,5|w@84,71,5,5|w@16,82,5,5|w@84,82,5,5|w@16,93,5,5|w@84,93,5,5|w#14,14,72,82,1|B#23,24,54,48,1|b#23,58,54,14,1|wM48 54V30L30 54Z|cM52 54V34L68 54Z|rM30 57H70L62 67H38Z|k3M30 82H46M54 82H60|y@69,33,5,5|k2M56 84Q64 78 72 84T88 84M56 91Q64 85 72 91T88 91',
72:'w#2,24,96,64,2|b#8,30,46,52,1|y@42,42,6,6|BM8 62H54V82H8Z|GM8 64Q18 50 30 64Z|wM36 56L48 72H32Z|k2M60 52H92M60 62H92M60 72H84|r#78,30,14,15,1|S2M70 34Q76 30 82 36T92 38',
73:'w#14,10,72,88,2|c#14,50,72,48,0|k#20,16,60,10,1|k2M20 32H80|S#20,38,28,24,1|k2M54 40H80M54 47H80M54 54H80M54 61H76|k2M20 70H46M20 77H46M20 84H42M54 70H80M54 77H80M54 84H74|C3M14 54H86|w@34,48,6,7|X#20,56,28,6,0',
74:'RM14 12H78V90H14Z|r#10,8,70,84,4|R#10,8,12,84,3|w#24,84,58,10,1|k2M26 89H80|y#32,24,38,24,2|k2M38 32H64M38 40H58|y3M28 14H74M28 76H74|gM60 8H68V34L64 28L60 34Z|x#26,14,3,60,1',
75:'t#8,2,84,96,3|T#14,8,72,24,1|T#14,38,72,24,1|T#14,68,72,24,1|r#16,11,8,21,1|y#25,14,7,18,1|G#33,10,9,22,1|w#43,15,6,17,1|B#50,11,9,21,1|rM62 31L72 12L79 16L70 33Z|b#16,42,9,20,1|o#26,40,7,22,1|w#34,44,8,18,1|G#54,41,8,21,1|r#63,43,7,19,1|n#71,40,10,22,1|y#16,71,10,21,1|n#27,74,7,18,1|r#35,70,8,22,1|l#46,84,26,8,1|p#48,77,22,7,1|T@78,86,5,6',
76:'c#6,40,88,52,0|CM50 4L98 40H2Z|k@50,26,8,8|w@50,26,6,6|k2M50 22V26H53|w#12,44,10,44,1|w#30,44,10,44,1|w#60,44,10,44,1|w#78,44,10,44,1|T#44,58,13,32,6|r#23,52,6,16,0|B#71,52,6,16,0|C#0,88,100,10,1|C#4,40,92,5,0|G#23,72,6,14,0|y#71,72,6,14,0',
77:'tM22 34C22 4 78 4 78 34V66C78 92 66 96 50 96S22 92 22 66Z|T^M50 24L80 4C82 16 80 28 76 34Z|c@50,68,18,24|C3M42 58Q46 62 50 58Q54 62 58 58M42 70Q46 74 50 70Q54 74 58 70|w@37,34,14,14|w@63,34,14,14|k@38,35,7,8|k@62,35,7,8|w@36,32,2,2|w@60,32,2,2|oM46 42H54L50 54Z|k3M37 20A14 14 0 1 1 36.9 20M63 20A14 14 0 1 1 62.9 20|o5M40 96H46M54 96H60|r#14,76,26,20,2|w#18,80,18,3,0|T@80,64,7,20,-12',
81:'y4M50 10A9 8 0 1 1 49.9 10|y@50,58,35,34|Y@50,66,33,8|y@50,58,35,8|k@38,80,5,5|k@62,80,5,5|k4M38 80L50 92L62 80|x@32,44,5,10,30',
82:'s#4,38,62,18,4|S#4,48,62,8,3|s@66,62,26,28|S@66,64,15,16|k@66,64,9,10|k#30,38,12,6,1|y5M92 46A7 7 0 1 1 91.9 46|x#10,41,40,4,2',
83:'yM98 24V84L72 62H24V46H72Z|Y@97,54,5,31|y6M16 54H72|y5M28 66C18 66 18 82 30 82H58C70 82 70 66 58 66|y#34,32,6,18,2|y#45,32,6,18,2|y#56,32,6,18,2|w@37,31,5,3|w@48,31,5,3|w@59,31,5,3|Y#4,48,10,12,3|xM94 34V50L76 54Z',
84:'yM20 2C48 14 74 12 96 0C92 24 78 34 70 48V80C70 102 22 102 22 78V52H36V76C36 86 54 86 54 76V44C50 32 28 24 20 2Z|Y@58,8,38,9,-3|k@60,8,22,4,-3|y5M22 54H8V46|Y#58,48,18,5,2|Y#58,58,18,5,2|Y#58,68,18,5,2|w@78,50,4,4|w@78,60,4,4|w@78,70,4,4|x#26,58,4,20,2',
85:'T5M14 78V98M88 78V98M46 78V98|T#4,46,92,18,2|TM6 12H64C80 12 78 34 94 38V48H6Z|t3M12 18H62|w#8,56,86,11,1|k2M16 56V67M24 56V67M32 56V67M40 56V67M48 56V67M56 56V67M64 56V67M72 56V67M80 56V67M88 56V67|T#4,66,92,12,2|w#26,24,26,16,1|k2M30 29H48M30 35H48|y@76,28,3,3|t@28,94,0,0',
86:'t#6,58,88,40,2|T#12,64,76,8,1|w#26,66,48,5,1|T#30,74,40,20,2|t#2,30,24,30,2|t#74,30,24,30,2|s#6,18,7,42,3|s#15,8,7,52,3|s#27,4,7,56,3|s#37,12,7,48,3|s#47,2,7,58,3|s#57,12,7,48,3|s#67,4,7,56,3|s#79,8,7,52,3|s#88,18,7,42,3|k2M6 50H13M15 48H22M27 46H34M37 48H44M47 46H54M57 48H64M67 46H74M79 48H86M88 50H95|y4M4 31H28M72 31H96|r#40,84,20,12,2',
87:'n@28,30,24,19|n@54,24,28,24|n@76,34,22,17|n@50,40,40,14|S@40,20,14,8|yM54 42H74L62 60H76L44 98L53 70H38Z|w@24,70,16,16|k4M24 70L32 60|r3M10 66L6 64M13 58L10 54M21 53V48M30 54L33 50|k@24,70,4,4',
91:'G@50,62,34,33|l@40,52,13,11,-30|g3M34 82Q56 90 74 70|x@38,48,5,4',
92:'g@50,60,38,37|G@50,54,33,29|g3M50 92V46M50 70L28 50M50 70L72 50M50 58L36 38M50 58L64 38|lM30 40Q44 20 50 32Q40 36 34 46Z|G#42,90,16,8,2',
93:'g@22,58,22,32,-20|g@78,58,22,32,20|G@50,58,40,38|l@50,50,30,29|G@50,52,18,18|l@48,46,9,8|l3M50 94V72M50 86L22 62M50 86L78 62|g3M24 78Q30 90 44 92M76 78Q70 90 56 92|lM30 34Q50 12 70 34Q50 26 30 34Z',
94:'g5M52 26C50 14 58 8 66 8|g3M52 20C66 24 74 14 84 22Q90 28 84 32|o@24,62,20,31|o@76,62,20,31|Y@38,61,19,35|Y@62,61,19,35|o@50,61,18,36|x@42,46,4,13|G@70,16,10,5,20',
95:'y@24,82,15,16|T@24,82,10,11|y@76,82,15,16|T@76,82,10,11|y4M4 66Q20 72 30 66H70Q84 72 98 60|yM22 36C22 12 78 12 78 36C82 54 74 68 66 68H34C26 68 18 54 22 36Z|n#31,32,16,18,4|n#53,32,16,18,4|Y3M50 30V66|r@39,44,5,6|y^M50 16L58 4L62 16Z|r@50,8,5,5|y@24,82,3,3|y@76,82,3,3|G@20,26,8,4,-40|G@80,26,8,4,40',
96:'w#12,44,76,54,1|w#4,30,18,68,1|w#78,30,18,68,1|w#36,24,28,40,1|BM2 31L13 6L24 31ZM76 31L87 6L98 31ZM33 25L50 -2L67 25Z|kM40 98V78C40 66 60 66 60 78V98Z|b#9,42,8,12,4|b#83,42,8,12,4|b#45,34,10,14,5|b#26,56,9,13,4|b#66,56,9,13,4|y#12,44,76,5,0|y3M50 78V98|r@13,5,3,3|r@87,5,3,3|C#9,70,8,10,1|C#83,70,8,10,1',
97:'gM46 36L96 2C98 22 90 30 98 42C86 40 84 52 90 62C78 56 70 62 66 68Z|G@52,70,28,27|l@48,74,16,20|G8M74 88C96 96 100 78 90 72|rM84 74L96 60L98 76Z|G#22,18,38,24,11|G@48,36,16,22|g@26,26,3,2|w@42,24,6,7|k@41,25,3,4|y^M0 0|yM48 14L54 2L56 16ZM58 20L68 10L64 26Z|wM28 40L31 47L34 41Z|oM20 32C8 30 4 38 -2 36C2 44 12 46 22 38Z|g#34,90,14,8,4|g#56,90,14,8,4|l2M38 66H58M37 74H59M39 82H57',
101:'wM50 8C72 8 84 40 84 62C84 84 70 97 50 97S16 84 16 62C16 40 28 8 50 8Z|cM72 30C80 42 84 54 84 62C84 84 70 97 50 97C36 97 26 91 21 82C50 92 78 76 72 30Z|x@36,34,6,14,20|C@44,58,2,2|C@60,50,2,2|C@54,72,2,2|C@34,66,2,2',
102:'o4M42 84V97H34M58 84V97H66|y@50,60,34,30|y@50,34,24,23|Y@28,62,12,9,-60|Y@72,62,12,9,60|k@41,32,3,4|k@59,32,3,4|oM44 38H56L50 48Z|y3M46 12Q44 4 50 4M52 12Q54 2 60 6|p@34,40,4,3|p@66,40,4,3',
103:'o4M44 86V97H34M58 86V97H50|wM26 20C44 12 50 30 52 42C70 44 82 36 92 20C102 50 90 88 54 90C24 90 18 62 24 44Z|cM48 56C60 50 78 52 84 46C86 66 66 80 50 72Z|rM22 20C18 6 28 10 30 12C32 2 40 6 40 14C48 10 48 22 42 24Z|k@32,28,3,4|oM24 30L10 36L24 40Z|r@24,46,5,8|k2M60 62Q66 66 72 60',
104:'o5M44 84V97H32M62 84V97H50|w@58,64,36,24|wM92 48L100 36L96 70Z|w#22,14,18,58,9|w@30,18,15,13|oM18 14L-2 20L18 26Z|k@28,15,3,4|k3M22 8L32 10|c@62,64,22,14|k2M54 62Q62 70 72 62M62 70Q70 76 80 66|r4M22 52H41|r^M0 0|rM30 52L24 62H36Z',
105:'p5M48 64V96H38M62 64V96H72|k@58,48,32,22|w@86,40,13,11|w@90,52,9,8|w@32,54,9,8|p#22,10,9,46,4|p@26,12,13,10|oM16 8L0 14L16 18Z|w@23,9,6,6|k@21,9,3,3|k3M18 2L16 -2M24 1V-4M30 3L33 -1|p#22,46,9,10,4|S@60,46,18,10',
106:'s@52,54,46,17|sM78 48L96 14H100V54Z|r@84,54,12,5|b@20,48,11,7|rM38 54L70 90H86L62 54Z|RM42 44L58 20H66L60 46Z|n@40,49,3,4|n@50,49,3,4|n@60,49,3,4|n@70,49,3,4|T@6,54,3,20|k@6,54,4,4|S#36,68,5,16,1|k@38,90,8,8|k@14,80,6,6|S#12,66,4,12,1|r4M14 62Q50 74 90 60',
107:'b#0,66,100,32,6|y@50,80,42,13|t6M56 78C54 54 60 42 50 24|G7M50 24C34 8 18 18 14 32M50 24C66 6 84 14 90 30M50 24C40 20 30 34 30 46M50 24C62 22 72 36 70 46|o@54,28,5,5|o@47,30,5,5|r#14,66,24,16,3|y3M20 66V60H32V66M20 66V82M32 66V82|w3M4 92Q14 86 24 92T44 92T64 92T84 92|y@84,12,9,9|rM66 74L80 62L96 74Z|w3M81 66V82',
111:'rM10 34L24 24H92L80 34Z|y#8,34,74,48,2|RM82 34L94 24V72L82 82Z|r#16,42,58,32,1|w@45,58,14,11|k4M36 58H54|k@54,58,3,3|S3M8 82H82',
112:'t#46,70,8,28,0|y#22,28,56,50,2|rM50 4L90 34H10Z|k@50,48,11,11|t5M50 66V72M44 70H60|Y3M36 30V76M64 30V76|w@12,26,0,0',
113:'t#14,40,72,56,2|rM50 8L98 46H2Z|RM50 8L98 46H88L50 16L12 46H2Z|kM32 96V70C32 50 68 50 68 70V96Z|w#36,36,28,11,2|k2M40 42H60|y@20,92,10,5|w#18,86,5,4,2|T3M14 60H30M14 76H30M70 60H86M70 76H86',
114:'G#10,36,80,62,1|g3M26 36V98M42 36V98M58 36V98M74 36V98|TM2 40L24 12H76L98 40Z|t3M10 38L28 14M36 38L42 14M64 38L58 14M90 38L72 14|T#34,52,30,46,1|t2M49 52V98|y@54,76,3,3|b#70,52,16,16,1|k2M78 52V68M70 60H86|S4M20 98L16 54|S#8,44,16,12,3',
115:'w#14,46,72,52,1|YM50 6C78 12 92 34 98 54C84 46 70 52 62 46C52 54 40 46 32 50C22 46 12 50 2 54C8 34 22 12 50 6Z|Y#66,0,11,24,1|r#40,64,18,34,8|b#20,60,15,15,2|b#64,60,15,15,2|k2M27 60V75M20 67H35M71 60V75M64 67H79|G4M36 98C32 80 44 70 36 54M62 98C66 82 58 72 64 56|r@36,58,4,4|p@39,72,4,4|r@34,84,4,4|p@63,60,4,4|r@61,74,4,4|p@65,86,4,4|y@54,82,2,2',
116:'c#16,34,68,64,0|gM50 2L96 38H4Z|r#70,2,12,24,0|G#42,66,16,32,2|y#22,44,15,15,1|y#63,44,15,15,1|y#22,70,13,15,1|y#65,70,13,15,1|y@50,26,7,7|k2M29 44V59M22 51H37M70 44V59M63 51H78M28 70V85M71 70V85M50 19V33M43 26H57|y@54,83,2,2|w3M16 62H84|t#38,94,24,4,0',
117:'yM50 0L104 40H-4Z|c#4,38,92,60,0|gM50 4L98 40H2Z|r#72,0,11,24,0|y#10,46,14,14,1|y#30,46,14,14,1|y#56,46,14,14,1|y#76,46,14,14,1|y#10,70,14,14,1|y#76,70,14,14,1|y#34,66,32,32,2|p@40,80,6,6|p@50,76,6,6|p@60,80,6,6|r#34,86,32,12,2|k2M38 80H42M48 76H52M58 80H62|r@50,26,8,7|w@47,24,2,2',
121:'y5M36 94V22C36 6 62 6 62 22V94|y5M62 94C62 84 54 82 62 72S54 60 62 50',
122:'t#44,2,12,36,5|r#42,34,16,6,2|s4M50 38C10 60 24 98 50 98S90 60 50 38|s4M50 38C34 60 38 98 50 98S66 60 50 38|s3M50 38V98|r5M58 20H74|k@76,20,5,5',
123:'k5M26 42A27 27 0 1 1 25.9 42M76 42A27 27 0 1 1 75.9 42|S2M26 44V94M1 70H51M8 52L44 88M44 52L8 88M76 44V94M51 70H101M58 52L94 88M94 52L58 88|r5M26 70L40 38H68L50 70ZM76 70L66 28M26 70H50M40 38L36 28|k5M28 26H44|k4M66 28C70 20 82 22 82 30|y@50,70,6,6',
124:'k4M19 54A20 20 0 1 1 18.9 54M81 54A20 20 0 1 1 80.9 54|S2M19 56V92M1 74H37M81 56V92M63 74H99M6 62L32 88M32 62L6 88M68 62L94 88M94 62L68 88|G5M19 74L30 44H74L81 74M30 44L44 74H19M44 74L52 44L62 74L74 44M44 74H62|k5M22 34H36M44 34H58|G4M29 44V34M51 44V34|k4M74 44L72 32C76 24 84 26 86 32|y@44,74,5,5|y@62,74,5,5',
125:'g#8,38,56,32,6|r#60,18,34,52,2|k#56,12,42,8,2|b#68,26,18,18,2|k#14,14,11,26,1|k#10,8,19,8,2|y@42,38,8,9|r#4,68,92,10,2|k@24,84,14,14|r@24,84,9,9|k@54,84,14,14|r@54,84,9,9|k@82,86,12,12|r@82,86,7,7|y4M24 84H54|rM0 78L8 70V94H0Z|y4M28 40V70M48 46V70|w@18,-2,0,0',
126:'rM34 62L14 84V98L36 86ZM66 62L86 84V98L64 86Z|wM50 -2C72 20 72 60 66 86H34C28 60 28 20 50 -2Z|rM50 -2C59 8 64 18 66 28H34C36 18 41 8 50 -2Z|k@50,44,11,11|b@50,44,8,8|r#33,64,34,7,0|k#40,86,20,6,1|yM40 92H60L50 104Z|x#38,32,4,44,2',
127:'w#8,12,84,82,3|r#8,12,84,20,3|S4M28 6V20M72 6V20|y@50,72,20,20|o3M50 46V40M30 56L25 51M70 56L75 51M22 72H15M78 72H85|G#8,74,84,20,0|lM8 74H92V80H8Z|k2M42 64V67M58 64V67|w3M34 22H66'
};
/* chain 0 is written 1 to 8 in the rules and 11 to 18 here, and so on: the key is (chain+1)*10+size */
const artOf=k=>A[k+10];
/* ---------- from words to enamel: shapes, a sheen, a few chips, and a dark rim all round, baked once */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const rr=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const shapes=(g,str)=>{g.lineCap=g.lineJoin='round';for(const part of str.split('|')){const m=/^([a-zA-Z])([\d.]*)(\^?)([M@#])(.*)$/.exec(part);if(!m)continue;const[,c,w,mir,op,body]=m;g.fillStyle=g.strokeStyle=PAL[c]||c;g.lineWidth=+w||1;
 const p=new Path2D();if(op==='M')p.addPath(new Path2D('M'+body));else{const a=body.split(',').map(Number);if(op==='@')p.ellipse(a[0],a[1],a[2],a[3],(a[4]||0)*Math.PI/180,0,7);else{const q=new Path2D();rr(q,a[0],a[1],a[2],a[3],a[4]||0);p.addPath(q)}}
 const go=()=>{if(w)g.stroke(p);else{g.fill(p);if(mir){g.lineWidth=.7;g.stroke(p)}}};go();if(mir){g.save();g.translate(100,0);g.scale(-1,1);go();g.restore()}}};
const seeded=n=>()=>{n=(n*1103515245+12345)&0x7fffffff;return n/0x7fffffff};
/* the picture has a margin of 8 on every side: 116 by 116 for a box of 100 */
const MAR=8,BOX=116,silOf=(c,color)=>{const s=mk(c.width,c.height),g=s.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,s.width,s.height);return s};
const enamel=(str,px,seed=1,{h=100,rim=2.1,chips=3}={})=>{const k=px/100,a=mk(BOX*k,(h+16)*k),g=a.getContext('2d');g.scale(k,k);g.translate(MAR,MAR);typeof str==='function'?str(g):shapes(g,str);
 g.globalCompositeOperation='source-atop';const s=g.createLinearGradient(0,0,70,h);s.addColorStop(0,'rgba(255,255,255,.2)');s.addColorStop(.45,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(23,51,43,.17)');g.fillStyle=s;g.fillRect(-MAR,-MAR,BOX,h+16);
 const r=seeded(seed*7919+13);for(let i=0;i<chips;i++){const x=12+r()*76,y=h*(.15+r()*.8),z=.5+r()*.8;g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(x,y,z*1.9,z*1.5,r()*3,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.ellipse(x,y,z*1.1,z*.8,r()*3,0,7);g.fill()}
 const o=mk(a.width,a.height),q=o.getContext('2d'),sil=silOf(a,INK);for(let i=0;i<14;i++){const t=i/14*Math.PI*2;q.drawImage(sil,Math.cos(t)*rim*k,Math.sin(t)*rim*k)}q.drawImage(a,0,0);o.k=k;return o};
/* ---- the odd pairs: mostly two things on top of each other, which is the joke */
const In=(k,x,y,s,turn=0)=>g=>{g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s);g.translate(-50,-50);shapes(g,artOf(k));g.restore()},Sh=s=>g=>shapes(g,s),all=(...f)=>g=>f.forEach(x=>x(g));
const ODDART=[
 all(Sh('w@50,90,48,8|G2M6 90Q50 100 94 90|yM62 60C62 50 92 50 90 62L92 88H62Z|cM66 63C66 56 88 56 86 64L88 84H66Z'),In(91,36,34,.6),In(42,36,66,.62),Sh('yM22 24L30 30L36 22L42 30L50 23L50 12H22Z')),
 all(In(64,50,78,.9,-1.57),In(32,84,44,.55),Sh('wM20 66C8 30 24 6 42 8C62 10 66 36 62 66L54 58L48 68L40 58L32 68L26 58Z|k@34,30,4,6|k@49,30,4,6|k@42,44,5,7')),
 all(In(103,62,50,.92),Sh('t@30,72,20,17|t#18,76,10,22,4|t#36,76,10,22,4|t6M48 66Q58 58 56 48|t@24,52,17,15|T@11,54,6,12,20|T@38,54,6,12,-20|k@19,49,2.6,3.4|k@30,49,2.6,3.4|k@24,57,5,3.6|rM22 62H29V70C29 74 22 74 22 70Z|r4M14 66Q24 70 36 66|y@25,72,3,3')),
 all(In(93,50,46,.96),Sh('g@54,62,23,22|w@54,62,18,17|k3M54 62V50M54 62L64 66|r@54,62,3,3|y3M40 84V96M68 84V96|Y#34,92,12,7,3|Y#62,92,12,7,3')),
 all(Sh('g7M50 98C20 84 84 66 48 48S70 20 46 0|G@28,78,15,8,20|G@74,72,15,8,-30|G@28,44,15,8,20|G@72,36,15,8,-30|G@30,14,14,8,20|G@66,10,12,7,-30'),In(81,78,54,.18),In(81,24,60,.18),In(81,76,18,.18),Sh('t^M50 90L70 90L74 98H50Z')),
 all(In(84,50,54,1),Sh('k^M62 48L76 58H58Z|kM50 62L55 70H45Z|kM22 72Q50 84 78 72Q72 92 50 92Q28 92 22 72Z|yM40 78H48V84H40ZM56 78H62V83H56Z|y@36,56,3,2|y@64,56,3,2')),
 all(In(94,50,52,.96),Sh('b#50,44,24,26,5|B#54,54,16,12,3|k2M54 50H70|B5M44 46Q40 62 50 68|rM12 12L26 4L40 12V18H12Z|k#8,16,24,4,2'),In(21,48,90,.3)),
 all(In(95,46,34,.72),In(4,50,64,.82),Sh('w@24,46,7,7|w@36,42,8,8|w@76,44,9,8|w@86,38,5,5|b@70,26,4,4|b@20,24,5,5|w@63,48,7,6')),
 all(In(22,50,66,.72),In(33,50,26,.62),Sh('k@42,18,2.5,3.5|k@58,18,2.5,3.5|k3M43 26Q50 31 57 26|w6M36 48L20 62M64 48L84 40|w@20,62,5,5|w@86,38,5,5')),
 all(In(113,46,46,.62),In(5,50,66,1),Sh('b5M0 96Q12 90 25 96T50 96T75 96T100 96|r@10,40,0,0')),
 all(In(115,46,58,.9),In(44,52,26,.5),Sh('w@12,16,8,6|w@22,8,6,5')),
 all(In(46,50,50,.95),Sh('C#26,36,42,40,2|T3M47 36V76M26 54H68|r#52,40,13,13,1|w#55,43,7,7,1|k2M31 62H42M31 67H42')),
 all(In(102,50,50,1),In(92,50,45,.34),Sh('w#60,70,22,10,2|k2M64 75H78')),
 all(In(15,22,78,.42),In(15,80,78,.42),In(53,50,48,.86),Sh('k4M20 50H8V40|k@8,38,7,7|y@86,60,6,6|T3M20 62H82')),
 all(In(43,50,62,.96),Sh('n@32,24,18,13|n@54,16,22,16|n@74,26,17,12|n@52,28,26,10|yM52 30H64L56 42H66L46 60L50 46H42Z|B2M30 40L26 50M72 40L68 50M80 38L77 46')),
 all(Sh('t5M50 74V4'),In(24,50,40,.6),In(5,50,72,.95),Sh('kM50 2H78L72 9L78 16H50Z|w@60,8,3.4,3.4|w2M54 13L66 13|w5M0 96Q12 90 25 96T50 96T75 96T100 96')),
 all(In(75,58,54,.9),In(94,34,28,.58),Sh('kM8 28L2 48L24 50L18 30Z|k2M78 8V20M78 8L86 11V22|k@76,21,3,2|k@84,23,3,2')),
 all(In(3,48,60,.9),In(72,54,24,.42),Sh('w4M14 20Q20 12 14 6M24 16Q30 8 24 2M82 16Q88 8 82 2')),
 all(Sh('w@50,82,46,15|X@50,80,34,8'),In(83,46,56,.6),In(112,70,36,.66,.5),Sh('l4M20 72Q26 62 34 72M60 78Q66 68 74 78|o4M40 80L54 76M28 80L36 84')),
 all(In(17,50,60,.9),In(52,50,24,.52),Sh('y@10,14,2,2|y@90,20,2.6,2.6|y@86,6,1.6,1.6|y@16,34,1.6,1.6'))
];
/* ---- the family. sk skin, hr hair (style, colour), top and low: clothes, h: how tall, x: things of their own */
const GRAN={sk:'#e9b48d',hr:['bun','#e9e6dc'],top:'r',low:'g',h:.86,dress:1,x:'glass apron',cheek:1};
const KINART=[
 {sk:'#c98a5e',hr:['bald','#5b4636'],top:'g',low:'t',h:1,w:1.25,x:'mous tie'},
 {sk:'#f0c3a0',hr:['bob','#c8432f'],top:'y',low:'y',dress:1,h:.9,w:1.15,x:'dots hatflower'},
 {sk:'#8a5a3c',hr:['curl','#2a1d18'],top:'B',low:'k',h:.97,w:.86,x:'scarf'},
 {sk:'#eec4a4',hr:['side','#d8d3c6'],top:'t',low:'T',h:.92,w:1.1,x:'mono beard'},
 {sk:'#d9a071',hr:['pig','#3b2418'],top:'r',low:'r',dress:1,h:.58,x:'bow'},
 {sk:'#6e4630',hr:['tall','#1f1713'],top:'p',low:'g',dress:1,h:.93,x:'bead'},
 {sk:'#f0c8a8',hr:['side','#a5622f'],top:'o',low:'n',h:1,w:1.05,x:'glass stripe'},
 {sk:'#b87a50',hr:['long','#1f1713'],top:'G',low:'n',h:.96,w:.85,x:'bookbag'},
 {sk:'#edc09a',hr:['cap','#c9c4b6'],top:'n',low:'n',h:.94,w:1.1,x:'mous button'},
 {sk:'#e2aa80',hr:['bob','#6b4327'],top:'c',low:'t',h:.94,x:'tie glass'},
 {sk:'#e2aa80',hr:['bob','#6b4327'],top:'c',low:'t',h:.94,x:'tie glass'},
 {sk:'#7b4e35',hr:['bun','#8f8a80'],top:'B',low:'B',dress:1,h:.84,w:1.3,x:'dots bead'},
 {sk:'#f0c3a0',hr:['bald','#d9a441'],top:'r',low:'B',h:1.06,w:1.15,x:'beard check'},
 {sk:'#c08a60',hr:['long','#8f8a80'],top:'l',low:'g',dress:1,h:1,w:.9,x:'hatflower scarf'},
 {sk:'#eebf9c',hr:['tuft','#b8722f'],top:'w',low:'w',h:.4,w:1.3,baby:1,x:'bib'}
];
const figure=(o,joy)=>g=>{const H=150*o.h+14,y0=166-H,w=(o.w||1),hx=50,hy=y0+19,R=o.baby?20:16,ty=hy+R-2,F=162,C=PAL[o.top],L=PAL[o.low],has=k=>o.x.includes(k),[hs,hc]=o.hr,S=s=>shapes(g,s);
 const bw=17*w,hem=o.dress?27*w:16*w,hip=o.dress?F-22:ty+(F-ty)*.5;
 /* hair behind */if(hs==='long')S(`${hc}M0 0`),g.fillStyle=hc,g.beginPath(),rr(g,hx-R-4,hy-R,2*R+8,R*3,12),g.fill();
 if(hs==='pig'){g.fillStyle=hc;for(const d of[-1,1]){g.beginPath();g.ellipse(hx+d*(R+5),hy+6,6,10,d*-.3,0,7);g.fill()}}
 /* legs */if(!o.baby){g.strokeStyle=o.dress?o.sk:L;g.lineWidth=o.dress?6:11*Math.min(1.1,w);for(const d of[-1,1]){g.beginPath();g.moveTo(hx+d*8*w,hip-4);g.lineTo(hx+d*8*w,F-4);g.stroke()}g.fillStyle=INK;for(const d of[-1,1]){g.beginPath();rr(g,hx+d*8*w-(d<0?10:5),F-6,15,7,3);g.fill()}}
 /* arms */const ay=ty+12,arm=(d)=>{g.strokeStyle=C;g.lineWidth=9;g.beginPath();g.moveTo(hx+d*(bw-3),ay);const ex=hx+d*(bw+(joy?11:7)),ey=joy?ay-14:ay+20*o.h;g.quadraticCurveTo(hx+d*(bw+(joy?10:8)),ay+(joy?6:8),ex,ey);g.stroke();g.fillStyle=o.sk;g.beginPath();g.arc(ex,ey+(joy?-4:4),5,0,7);g.fill()};arm(-1);arm(1);
 /* body */g.fillStyle=C;g.beginPath();g.moveTo(hx-bw*.72,ty+2);g.quadraticCurveTo(hx,ty-6,hx+bw*.72,ty+2);g.quadraticCurveTo(hx+bw+2,ty+10,hx+bw,ty+24);g.lineTo(hx+hem,o.baby?F:hip);g.quadraticCurveTo(hx,(o.baby?F:hip)+5,hx-hem,o.baby?F:hip);g.lineTo(hx-bw,ty+24);g.quadraticCurveTo(hx-bw-2,ty+10,hx-bw*.72,ty+2);g.closePath();g.fill();
 g.save();g.clip();if(has('dots')){g.fillStyle=PAL.w;for(let i=0;i<40;i++){g.beginPath();g.arc(hx-40+(i%8)*11+(i>>3)%2*5,ty+8+(i>>3)*14,2.4,0,7);g.fill()}}
 if(has('stripe')||has('check')){g.fillStyle=has('check')?'rgba(23,51,43,.45)':PAL.w;for(let i=0;i<9;i++)g.fillRect(0,ty+6+i*12,100,4);if(has('check'))for(let i=0;i<9;i++)g.fillRect(hx-40+i*11,ty,4,120)}
 if(has('apron')){g.fillStyle=PAL.w;g.beginPath();rr(g,hx-13,ty+10,26,90,5);g.fill();g.fillStyle=PAL.G;g.fillRect(hx-9,ty+50,18,3);g.fillStyle=PAL.w;g.fillRect(hx-30,hip-26,60,30);g.fillStyle=PAL.y;g.beginPath();rr(g,hx-8,ty+38,16,12,3);g.fill()}
 if(has('button')){g.fillStyle=PAL.y;for(let i=0;i<4;i++)for(const d of[-5,5]){g.beginPath();g.arc(hx+d,ty+10+i*11,2.2,0,7);g.fill()}}g.restore();
 if(has('tie')){g.fillStyle=PAL.w;g.beginPath();g.moveTo(hx-8,ty+1);g.lineTo(hx+8,ty+1);g.lineTo(hx,ty+14);g.fill();g.fillStyle=PAL.R;g.beginPath();g.moveTo(hx-3,ty+3);g.lineTo(hx+3,ty+3);g.lineTo(hx+5,ty+24);g.lineTo(hx,ty+30);g.lineTo(hx-5,ty+24);g.fill()}
 if(has('scarf')){g.fillStyle=PAL.r;g.beginPath();rr(g,hx-14,ty-3,28,9,4);rr(g,hx+4,ty,8,30,3);g.fill();g.fillStyle=PAL.w;g.fillRect(hx+4,ty+22,8,3)}
 if(has('bead')){g.fillStyle=PAL.w;for(let i=0;i<7;i++){const t=Math.PI*(.12+i*.127);g.beginPath();g.arc(hx+Math.cos(t)*13,ty+1+Math.sin(t)*10,2.6,0,7);g.fill()}}
 if(has('bookbag'))S(`t3M${hx-12} ${ty+4}L${hx+18} ${ty+46}|t#${hx+8},${ty+42},22,18,3|w#${hx+12},${ty+38},12,8,1`);
 if(has('bib'))S(`G@${hx},${ty+10},12,9`);
 /* head */g.fillStyle=o.sk;g.beginPath();g.ellipse(hx,hy,R,R*1.06,0,0,7);g.fill();for(const d of[-1,1]){g.beginPath();g.arc(hx+d*R,hy+2,3.6,0,7);g.fill()}
 g.fillStyle=hc;g.beginPath();const cap=(a,k)=>{g.moveTo(hx-R-1,hy+k);g.arc(hx,hy,R+1.6,Math.PI*(1-a),Math.PI*(2+a));g.quadraticCurveTo(hx+R*.4,hy-R*.45,hx,hy-R*.5);g.quadraticCurveTo(hx-R*.6,hy-R*.4,hx-R-1,hy+k)};
 if(hs==='bun'){g.arc(hx,hy-R-5,8,0,7);g.fill();g.beginPath();cap(0,0)}else if(hs==='bob'){cap(.08,2);g.fill();g.beginPath();for(const d of[-1,1]){rr(g,hx+d*(R-1)-4,hy-8,8,20,4)}}else if(hs==='curl'){for(let i=0;i<8;i++){const t=Math.PI*(1+i/7);g.moveTo(hx,hy-8);g.arc(hx+Math.cos(t)*R,hy-3+Math.sin(t)*R,6.4,0,7)}}
 else if(hs==='side'){for(const d of[-1,1])g.ellipse(hx+d*(R-1),hy-2,4.6,9,0,0,7);g.fill();g.beginPath();cap(-.1,-4)}else if(hs==='tall'){rr(g,hx-R-1,hy-R-17,2*R+2,26,12)}else if(hs==='pig'||hs==='long')cap(0,0);else if(hs==='bald'){for(const d of[-1,1])g.ellipse(hx+d*(R-.5),hy+1,4,7,0,0,7)}else if(hs==='tuft'){g.ellipse(hx,hy-R,3,8,.5,0,7);g.ellipse(hx+3,hy-R,2.6,7,1,0,7)}g.fill();
 if(hs==='cap')S(`n#${hx-R-2},${hy-R-5},${2*R+4},14,6|k#${hx-R-5},${hy-R+6},${2*R+10},5,2|y@${hx},${hy-R+1},3.4,3.4`);
 if(has('hatflower'))S(`G@${hx},${hy-R+3},${R+9},5|G#${hx-12},${hy-R-11},24,15,6|r@${hx+10},${hy-R-3},5,5|y@${hx+10},${hy-R-3},2,2`);
 if(has('bow'))S(`yM${hx} ${hy-R}L${hx-10} ${hy-R-7}V${hy-R+6}ZM${hx} ${hy-R}L${hx+10} ${hy-R-7}V${hy-R+6}Z`);
 /* face */if(has('beard')){g.fillStyle=hc;g.beginPath();g.moveTo(hx-R,hy+1);g.quadraticCurveTo(hx-R,hy+R+9,hx,hy+R+10);g.quadraticCurveTo(hx+R,hy+R+9,hx+R,hy+1);g.quadraticCurveTo(hx+6,hy+5,hx,hy+5);g.quadraticCurveTo(hx-6,hy+5,hx-R,hy+1);g.fill()}
 g.strokeStyle=g.fillStyle=INK;g.lineWidth=2;for(const d of[-1,1]){g.beginPath();if(joy){g.arc(hx+d*6,hy+1,3,Math.PI,0);g.stroke()}else{g.ellipse(hx+d*6,hy-1,1.9,2.5,0,0,7);g.fill()}}
 g.fillStyle='rgba(200,67,47,.32)';for(const d of[-1,1]){g.beginPath();g.ellipse(hx+d*10,hy+5,3.2,2.2,0,0,7);g.fill()}
 if(has('glass')||has('mono')){g.lineWidth=1.6;for(const d of has('mono')?[1]:[-1,1]){g.beginPath();g.arc(hx+d*6.4,hy-.5,5,0,7);g.stroke()}if(!has('mono')){g.beginPath();g.moveTo(hx-1.5,hy-1);g.lineTo(hx+1.5,hy-1);g.stroke()}}
 if(has('mous')){g.fillStyle=hc==='#5b4636'?hc:'#efeadd';g.beginPath();g.moveTo(hx,hy+4);g.quadraticCurveTo(hx+8,hy+2,hx+13,hy+8);g.quadraticCurveTo(hx+4,hy+11,hx,hy+7);g.quadraticCurveTo(hx-4,hy+11,hx-13,hy+8);g.quadraticCurveTo(hx-8,hy+2,hx,hy+4);g.fill()}
 else{g.strokeStyle=INK;g.lineWidth=2;g.beginPath();if(joy){g.fillStyle=PAL.R;g.arc(hx,hy+6,4.6,0,Math.PI);g.closePath();g.fill();g.stroke()}else{g.arc(hx,hy+4,4,.35,Math.PI-.35);g.stroke()}}};
/* 116 wide and 186 high for a box of 100 by 170 */
const person=(o,px,i,joy)=>enamel(figure(o,joy),px,i+400,{h:170,rim:1.9,chips:2});
/* ---------- the rooms: bare walls and lino, a window with the sun in it, and a door to the next one. A room is 400 wide and 230 high, and its wall goes on up */
const LOOK=[
 {wall:'#a9cdb0',pat:'sprig',ink:'#8ab896',dado:'#f2e6c4',fl:['#e9dcb8','#3f7a5f'],sky:['#bfe0e6','#fdf0c4']},
 {wall:'#a7cfda',pat:'tile',ink:'#8fbcc9',dado:'#fbf5e4',fl:['#f4ecd6','#2f7396'],sky:['#bfe0e6','#fdeebc']},
 {wall:'#e3b95a',pat:'stripe',ink:'#d3a542',dado:'#7e4a2e',fl:['#d9c79c','#8f2b24'],sky:['#c5e0dc','#fdeab0']},
 {wall:'#eebbab',pat:'dot',ink:'#e2a392',dado:'#fbf0dc',fl:['#c48d5c','#a87145'],sky:['#cfe0d6','#fde3a4'],wood:1},
 {wall:'#cf6a4e',pat:'leaf',ink:'#bd5a40',dado:'#f0dfb8',fl:['#1f5a45','#2e7158'],sky:['#dbdfc4','#fbd68e']},
 {wall:'#4f8a6d',pat:'stripe',ink:'#447c60',dado:'#6e4229',fl:['#b98352','#9c6a3e'],sky:['#e6d9b0','#f7c678'],wood:1},
 {wall:'#c9dfb4',pat:'glass',ink:'#f6f3dd',dado:'#4f8f6b',fl:['#d9b98a','#bb7d58'],sky:['#ecd6a4','#f4b66c']},
 {wall:'#b98a5e',pat:'plank',ink:'#a4774d',dado:'#a4774d',fl:['#8f6440','#7b5434'],sky:['#eec18c','#ec9a66'],wood:1},
 {wall:'#35597a',pat:'leaf',ink:'#426a8d',dado:'#f0dfb8',fl:['#efe3c2','#8f2b24'],sky:['#e8a582','#b9698a']}
];
const UP=170;/* this much more wall above */
const stamp=(g,kind,x,y)=>{g.beginPath();if(kind==='sprig'){g.ellipse(x,y,2.4,5,0,0,7);g.ellipse(x-5,y+4,2,4.4,-.9,0,7);g.ellipse(x+5,y+4,2,4.4,.9,0,7);g.rect(x-.6,y+3,1.2,9)}else if(kind==='dot'){g.arc(x,y,3,0,7);for(let i=0;i<5;i++){const t=i*1.257;g.moveTo(x,y);g.arc(x+Math.cos(t)*5.5,y+Math.sin(t)*5.5,2.2,0,7)}}else if(kind==='leaf'){for(const d of[-1,1])for(let i=0;i<3;i++){g.moveTo(x,y+i*8);g.quadraticCurveTo(x+d*9,y+i*8-9,x+d*11,y+i*8-2);g.quadraticCurveTo(x+d*6,y+i*8+4,x,y+i*8)}}g.fill()};
const bare=(g,r,{tint}={})=>{const L=LOOK[r],F=152;g.save();g.beginPath();g.rect(0,-UP,400,UP+231);g.clip();g.fillStyle=L.wall;g.fillRect(0,-UP,400,UP+F);g.fillStyle=g.strokeStyle=L.ink;
 if(L.pat==='stripe')for(let x=4;x<400;x+=26){g.fillRect(x,-UP,12,UP+F)}
 else if(L.pat==='tile'){g.lineWidth=1.4;g.beginPath();for(let y=F;y>-UP;y-=19){g.moveTo(0,y);g.lineTo(400,y);for(let x=(y/19|0)%2?0:12;x<400;x+=25){g.moveTo(x,y);g.lineTo(x,y-19)}}g.stroke()}
 else if(L.pat==='plank'){g.lineWidth=2;g.beginPath();for(let x=0;x<400;x+=29){g.moveTo(x,-UP);g.lineTo(x,F)}g.stroke();g.fillStyle='#6e4a2c';for(const d of[0,1]){g.save();if(d){g.translate(400,0);g.scale(-1,1)}g.beginPath();g.moveTo(0,64);g.lineTo(150,-UP);g.lineTo(0,-UP);g.fill();g.strokeStyle='#4d321c';g.lineWidth=7;g.beginPath();g.moveTo(0,66);g.lineTo(151,-UP);g.stroke();g.restore()}}
 else if(L.pat==='glass'){g.fillStyle='#bfe0dc';g.fillRect(0,-UP,400,UP+112);g.fillStyle='#7fb58c';g.beginPath();g.moveTo(0,112);for(let x=0;x<=400;x+=20)g.quadraticCurveTo(x+4,84-(x*7%23),x+20,98-(x*3%17));g.lineTo(400,112);g.fill();g.strokeStyle='#f6f3dd';g.lineWidth=5;g.beginPath();for(let x=0;x<=400;x+=50){g.moveTo(x,-UP);g.lineTo(x,112)}for(let y=44;y>-UP;y-=66){g.moveTo(0,y);g.lineTo(400,y)}g.stroke()}
 else for(let y=F-50,i=0;y>-UP;y-=30,i++)for(let x=i%2?10:30;x<400;x+=40)stamp(g,L.pat,x,y);
 /* dado, skirting */g.fillStyle=L.dado;g.fillRect(0,118,400,F-118);g.fillStyle='rgba(23,51,43,.16)';for(let x=8;x<400;x+=28)g.fillRect(x,122,1.6,F-128);g.fillStyle=INK;g.fillRect(0,116,400,2.4);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(0,118.4,400,2);g.fillStyle=L.dado;g.fillRect(0,F-8,400,8);g.fillStyle=INK;g.fillRect(0,F-9,400,1.6);g.fillRect(0,F-1,400,2);
 /* floor, seen from a little above */const H=231-F;g.fillStyle=L.fl[0];g.fillRect(0,F+1,400,H);g.fillStyle=L.fl[1];const rows=5;let y=F+1;for(let j=0;j<rows;j++){const h=H*(.1+.05*j)/(.1*rows+.05*10),f=(y-F)/H,f2=(y+h-F)/H,X=(x,t)=>200+(x-200)*(1+.5*t);if(L.wood){g.strokeStyle=L.fl[1];g.lineWidth=1.6;g.beginPath();g.moveTo(0,y+h);g.lineTo(400,y+h);for(let x=(j%2)*50-100;x<520;x+=100){g.moveTo(X(x,f),y);g.lineTo(X(x,f2),y+h)}g.stroke()}else for(let i=-4;i<20;i++)if((i+j)%2){g.beginPath();g.moveTo(X(i*26,f),y);g.lineTo(X(i*26+26,f),y);g.lineTo(X(i*26+26,f2),y+h);g.lineTo(X(i*26,f2),y+h);g.fill()}y+=h}
 /* window */if(L.pat!=='glass'){g.fillStyle=INK;g.beginPath();rr(g,160,18,80,84,r===7?40:5);g.fill();g.save();g.beginPath();rr(g,164,22,72,76,r===7?36:3);g.fillStyle='#fbf5e4';g.fill();g.beginPath();rr(g,169,27,62,66,r===7?31:2);g.clip();const s=g.createLinearGradient(0,27,0,93);s.addColorStop(0,L.sky[0]);s.addColorStop(1,L.sky[1]);g.fillStyle=s;g.fillRect(160,20,80,80);g.fillStyle='#fff6d2';g.beginPath();g.arc(214,48+r*3.6,9,0,7);g.fill();g.fillStyle='#5c9a76';g.beginPath();g.ellipse(178,98,34,16,0,0,7);g.ellipse(226,100,30,14,0,0,7);g.fill();g.restore();g.fillStyle='#fbf5e4';g.fillRect(197.5,24,5,72);g.fillRect(166,57,68,5);g.fillStyle=INK;g.beginPath();rr(g,154,98,92,8,3);g.fill();g.fillStyle='#fbf5e4';g.beginPath();rr(g,156,99,88,4.5,2);g.fill()}
 /* marks where things used to hang */g.fillStyle='rgba(255,255,255,.13)';for(const[x,y,w,h]of[[40,30,34,26],[262,24,26,34],[116,20,22,22]]){g.fillRect(x,y,w,h);g.fillStyle=INK;g.beginPath();g.arc(x+w/2,y-5,1.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.13)'}
 /* door */g.fillStyle=INK;g.beginPath();rr(g,340,44,58,109,4);g.fill();g.fillStyle=L.dado==='#fbf5e4'?'#e8dcba':L.dado;g.beginPath();rr(g,343,47,52,106,3);g.fill();g.fillStyle=r===8?'#22303c':'#2a4a3e';g.fillRect(349,53,40,99);const q=g.createLinearGradient(349,0,389,0);q.addColorStop(0,'rgba(255,230,160,.0)');q.addColorStop(1,'rgba(255,230,160,.35)');g.fillStyle=q;g.fillRect(349,53,40,99);g.fillStyle=INK;g.fillRect(343,151,52,3);
 /* the sun on the floor */g.save();g.globalCompositeOperation='soft-light';g.fillStyle='rgba(255,240,190,.85)';g.beginPath();g.moveTo(168,26);g.lineTo(232,26);g.lineTo(232,94);g.lineTo(150,230);g.lineTo(36,230);g.lineTo(168,94);g.fill();g.restore();
 const v=g.createLinearGradient(0,0,400,0);v.addColorStop(0,'rgba(23,51,43,.2)');v.addColorStop(.1,'rgba(23,51,43,0)');v.addColorStop(.9,'rgba(23,51,43,0)');v.addColorStop(1,'rgba(23,51,43,.2)');g.fillStyle=v;g.fillRect(0,-UP,400,UP+231);if(tint){g.globalCompositeOperation='hue';g.fillStyle=tint;g.globalAlpha=.6;g.fillRect(0,-UP,400,UP+231)}g.restore();
 g.fillStyle=INK;g.fillRect(-2,-UP,4,UP+231);g.fillRect(398,-UP,4,UP+231)};
/* where the family stands once it is in, and where the odd ones go */
const STAND=[[72,208],[338,222]],PETS=[[212,229,40],[84,230,38],[326,230,38],[270,230,36]];
/* ---------- words: one of them, two of them */
const MANY={Match:'matches','Long johns':'pairs of long johns',Goose:'geese',Ostrich:'ostriches',Library:'libraries','Bunk beds':'sets of bunk beds','The moon':'moons',Ferry:'ferries',Matchbox:'matchboxes','Double-decker bus':'double-decker buses','Golden coach':'golden coaches'},keep=/^(Ferris|Brussels|Mr)/,lowc=n=>keep.test(n)?n:n[0].toLowerCase()+n.slice(1),
 one=k=>{const n=nameOf(k);return /^(The |A |Long|Bunk|Thunder|Parliament|Tomorrow|Home)/.test(n)?lowc(n):(/^[AEIOU]/.test(n)?'an ':'a ')+lowc(n)},two=k=>MANY[nameOf(k)]||lowc(nameOf(k))+'s',cap=s=>s[0].toUpperCase()+s.slice(1),
 makes=k=>`Two ${two(k-1)} make ${one(k)}.`;
/* ---------- sound: everything is struck, as in a kitchen */
let AC=null,OUT=null,NB=null,mute=false,songT=0,songN=0;
const wake=()=>{if(AC){if(AC.state==='suspended'&&!paused)AC.resume().catch(()=>{});return}const C=window.AudioContext||window.webkitAudioContext;if(!C||Page0.showing)return;try{AC=new C();OUT=AC.createGain();OUT.gain.value=mute?0:.5;const q=AC.createDynamicsCompressor();OUT.connect(q);q.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}};
const quiet=()=>!AC||mute||DM.on||AC.state!=='running';
const ping=(f,t,v,d,type='sine',slide=0)=>{if(quiet())return;const n=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),n+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(OUT);o.start(n);o.stop(n+d+.02)};
const hiss=(t,v,d,f,q=1,type='bandpass')=>{if(quiet())return;const n=AC.currentTime+t,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b);b.connect(g);g.connect(OUT);s.start(n,Math.random()*.4);s.stop(n+d+.02)};
/* what a thing is made of: how its overtones lie, how long it rings */
const MAT={metal:[[1,2.76,5.4,8.9],.9,.2],china:[[1,2.3,4.1,6.2],.34,.22],glass:[[1,3.1,6.6],.7,.16],wood:[[1,2.5,3.9],.13,.3],cloth:[[1,1.5],.1,.2],soft:[[1,1.5,2],.14,.24],paper:[[1,1.9],.07,.16],bell:[[1,2,2.4,3,4.5],1.3,.15]};
const SC=[0,2,4,7,9,12,14,16,19,21,24],note=(n,b=262)=>b*2**(n/12);
const strike=(k,step=0,loud=1)=>{const[P,d,v]=MAT[CH[cOf(k)][0]],l=lOf(k),f=note(SC[Math.min(10,step*2)]-l*2.1+14);P.forEach((p,i)=>ping(f*p,0,v*loud*.75**i/(i?1.3:1),d*(1+l*.1)/(1+i*.5)));hiss(0,.2*loud,.04,2600,.8);ping(f/3,0,.2*loud+.02*l,.14+.02*l,'sine',.5);const m=CH[cOf(k)][0];if(m==='cloth'||m==='soft')hiss(0,.24*loud,.16,500,.7);if(m==='paper')hiss(0,.3*loud,.12,3800,.6)};
const SND={tap:k=>{const m=MAT[CH[cOf(k)][0]];ping(note(12-lOf(k)*1.5),0,.12,.09+m[1]*.15);hiss(0,.06,.03,3000)},no:()=>{ping(170,0,.14,.1,'triangle',.8);ping(140,.09,.12,.12,'triangle',.8)},open:()=>{hiss(0,.14,.12,900,.6);ping(220,.02,.06,.08,'triangle',1.5);ping(1400,.05,.03,.1)},land:k=>{strike(k,0,.28)},whoosh:()=>hiss(0,.07,.2,1400,.5),thump:l=>{ping(120-l*6,0,.5,.24,'sine',.45);hiss(0,.25,.09,400,.6);[0,4,7].forEach((n,i)=>ping(note(n+12),.05+i*.06,.1,.3,'triangle'))},
 family:()=>[0,4,7,12,16].forEach((n,i)=>{ping(note(n),i*.09,.12,.5,'triangle');ping(note(n+12),i*.09,.04,.4)}),odd:()=>[0,6,4,11,12].forEach((n,i)=>ping(note(n+5),i*.08,.12,.28,'square',1.01)),bone:()=>{hiss(0,.35,.05,2200,2);ping(500,0,.1,.06,'square',.5)},
 room:()=>[0,4,7,12,7,12,16,19].forEach((n,i)=>{ping(note(n),i*.1,.13,.6,'triangle');ping(note(n-12),i*.1,.05,.4)}),snore:()=>ping(90,0,.05,.5,'sawtooth',.7),
 home:()=>{ping(55,0,.6,2.4,'sine',.6);hiss(0,.5,.5,300,.5);[0,7,12,16,19,24,28].forEach((n,i)=>[0,1.6,3.2].forEach(t=>ping(note(n-5),t+i*.07,.1,2,'triangle')))}};
/* a slow kitchen waltz, now and then */
const TUNE=[[0,4,7],[5,9,12],[7,11,14],[0,4,7],[-3,0,4],[2,5,9],[7,11,14],[0,7,12]];
const music=dt=>{if(quiet())return;songT-=dt;if(songT>0)return;songT=.43;const b=songN%3,c=TUNE[(songN/3|0)%8],rest=(songN/24|0)%3===2;songN++;if(rest)return;const up=S.room%3*2-2;if(b===0)ping(note(c[0]-12+up),0,.05,.5,'triangle');else{ping(note(c[1]+up),0,.016,.22,'triangle');ping(note(c[2]+up),0,.016,.22,'triangle')}if((songN*7+(songN/24|0)*5)%4<2)ping(note(c[(songN*5)%3]+12+up),0,.022,.6)};
/* ---------- what is on the screen */
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),Page0=typeof Page==='undefined'?{showing:false}:Page,calm=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='two-spoons-make-a-ladle-1';let S,now=0,paused=false,W=1,H=1,top=0,low=0,dpr=1,Lx={},cam=0,camTo=0,act={},tasks=[],ready={},away=new Set(),hide=new Set(),sel=-1,bone=false,fx=[],puffs=[],say=[],said=null,saidT=0,drawerT=-9,gran=-9,idle=0,hand=null,cur=-1,stage=null,shake=0,dusk=0,lastSave=0,page=null;
const DM={on:false,S:null,t:0,i:0};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,out=t=>1-(1-t)**3,inn=t=>t*t*t,io=t=>t<.5?2*t*t:1-(2-2*t)**2/2,back1=t=>1+2.2*(t-1)**3+1.2*(t-1)**2;
const at=(d,f)=>{tasks.push([now+d,f]);tasks.sort((a,b)=>a[0]-b[0])};
/* pictures are baked once for each size they are needed in */
const CA=new Map();let bakeT=0;
const art=(id,px)=>{const q=Math.max(32,Math.ceil(px*dpr/24)*24),key=id+'@'+q;let c=CA.get(key);if(!c){const[t,n]=[id[0],+id.slice(1)];c=t==='k'?enamel(artOf(n),q,n):t==='o'?enamel(ODDART[n],q,n+200):t==='g'?person(GRAN,q*.6,99,n):t==='q'?silOf(person(KINART[n],q*.6,n,0),INK):t==='p'?person(KINART[n>>1],q*.6,n>>1,n&1):t==='s'?silOf(enamel(artOf(n),q,n,{rim:1}),'#fffaea'):t==='d'?silOf(enamel(artOf(n),q,n,{rim:2.6}),'#17332b'):t==='h'?silOf(enamel(artOf(n),q,n,{rim:4}),'#ffd65c'):null;CA.set(key,c);if(CA.size>420)CA.delete(CA.keys().next().value)}return c};
/* a thing stands with its foot at x,y and is as wide as size */
const thing=(c,id,x,y,size,{sx=1,sy=1,rot=0,a=1}={})=>{const i=art(id,size);c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.scale(sx,sy);const k=size/100;c.drawImage(i,-BOX/2*k,-106*k,BOX*k,BOX*k);c.restore()};
const folk=(c,id,x,y,h,{sx=1,sy=1,rot=0,a=1}={})=>{const i=art(id,h),k=h/170;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.scale(sx,sy);c.drawImage(i,-58*k,-176*k,116*k,186*k);c.restore()};

/* ---- where everything goes */
const probe=$('probe'),layout=()=>{W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle(probe),feed=document.documentElement.dataset.feed!==undefined,b=parseFloat(p.paddingBottom)||0;top=parseFloat(p.paddingTop)||0;low=feed?b:b>20?b+46:b+14;
 dpr=Math.min(2,window.devicePixelRatio||1)*slow;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 const av=Math.max(300,H-top-low),L=Lx={};let ph=52,dh=72,s=1;for(let i=0;i<3;i++){s=Math.min(W/400,(av-ph-dh)/(222+258),2.2);ph=clamp(50*s,44,92);dh=clamp(98*s,62,140)}
 const ex=Math.max(0,av-ph-dh-(222+258)*s);L.s=s;L.up=ex*.3;L.sy=top+L.up;L.sh=226*s;L.rs=W<700?Math.max(s,Math.min(W/400,(L.sy+L.sh)/196)):s;L.py=L.sy+L.sh;L.ph=ph+ex*.06;const gap=(W>700?11:6)*s;L.rh=(258*s-gap)/3+ex*.14;L.cw=W<=480?(W-8)/4:Math.min((W-12)/4,Math.max(98*s,L.rh*1.16));L.shx=(W-L.cw*4)/2;L.shy=L.py+L.ph;L.dy=L.shy+L.rh*3+4+gap;L.dh=dh+ex*.16;L.dw=Math.min(W,L.cw*4+44);L.dx=(W-L.dw)/2;L.cx=W/2;L.un=Math.min(L.cw*.9,L.rh*.9);
 const P=$('plate').style;P.top=L.py+'px';P.height=L.ph+'px';P.width=Math.min(W,L.dw)+'px';P.left=(W-Math.min(W,L.dw))/2+'px';$('plate').classList.toggle('big',L.ph>56&&W>700);P.fontSize=clamp(L.ph*.34,16,30)+'px';const N=$('go').style;N.top=L.dy+8+'px';N.height=Math.max(46,L.dh-16)+'px';N.width=Math.min(W-24,L.dw-24)+'px';N.left=(W-Math.min(W-24,L.dw-24))/2+'px';
 for(const[i,x]of[['bk',8],['snd',W-52]]){const q=$(i).style;q.top=top+6+'px';q.left=x+'px'}const C=$('card').style;C.top=top+4+'px';C.bottom=Math.max(8,low-(b>20&&!feed?38:6))+'px';
 CA.clear();BG=null;RB.clear();for(const u in act)delete act[u].tw;place0()};
let slow=1,BG=null;const RB=new Map();
const slotX=i=>Lx.shx+(i%4+.5)*Lx.cw,slotY=i=>Lx.shy+((i/4|0)+1)*Lx.rh-9*Lx.s,big=k=>Lx.un*Math.min(1,.6+lOf(k)*.062);
const roomX=x=>Lx.cx+(x-200)*Lx.rs,roomY=y=>Lx.py-(230-y)*Lx.rs;
const place0=()=>{for(let i=0;i<12;i++){const t=S&&S.sh[i];if(t){const a=act[t.u]||(act[t.u]={k:t.k,sq:0});a.x=slotX(i);a.y=slotY(i);a.i=i}}};
const rebuild=()=>{act={};dead.clear();tasks=[];ready={};away.clear();hide.clear();fx=[];puffs=[];say=[];said=null;sel=-1;bone=false;stage=null;shake=0;place0();cam=camTo=S.room;dusk=0;plate();buttons()};

/* ---- the room pictures, bare, baked once each */
const lookOf=n=>n<9?n:(n*4)%9,roomPic=n=>{const r=lookOf(n),key=r+(n>8?'s'+n%5:'');let c=RB.get(key);if(!c){const k=Lx.rs*dpr;c=mk(400*k,(231+UP)*k);const q=c.getContext('2d');q.scale(k,k);q.translate(0,UP);bare(q,r,{tint:n>8?['#c8432f','#2f7396','#8f6fb0','#4f8f6b','#e3a92f'][n%5]:0});RB.set(key,c);if(RB.size>6)RB.delete(RB.keys().next().value)}return c};
const kinIn=n=>KIN.map((_,i)=>i).filter(i=>KIN[i].r===n&&S.in.includes(i));
/* everything that stands in room n, from the back to the front */
const furnish=(c,n,t)=>{const here=n===S.room,R=here?roomOf(S):n<9?ROOM[n]:null;if(!R)return;const L=[];if(here||n<S.room)R.w.forEach((w,i)=>{const done=here?S.put.includes(i)&&!hide.has('w'+i):n<S.room;if(done)L.push([w[2]+(w[2]<130?-100:0),()=>{const b=pop['w'+i],q=b&&here?squash(now-b):0;thing(c,'k'+w[0],w[1],w[2],w[3],{sx:1+q,sy:1-q})}])});
 kinIn(n).filter(i=>!hide.has('p'+i)).forEach((i,j)=>{const[x,y]=STAND[j%2],b=Math.max(0,Math.sin(t*2.2+i*2))*(here?1.6:0);L.push([y,()=>folk(c,'p'+(i*2+1),x,y-b,104)])});
 (S.pets||[]).filter(p=>p[0]===n).slice(-4).forEach((p,j)=>{if(hide.has('o'+p[1]))return;const[x,y,z]=PETS[j];L.push([y,()=>thing(c,'o'+p[1],x,y,z,{rot:here?Math.sin(t*1.7+j)*.03:0})])});
 L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]()};
const pop={},squash=t=>t<0||t>.8?0:Math.exp(-t*6)*Math.cos(t*26)*.2;
const scene=t=>{const s=Lx.rs;g.save();g.beginPath();g.rect(0,0,W,Lx.py+1);g.clip();const half=Math.ceil((W/s-400)/800);for(let n=Math.floor(cam)-half;n<=Math.ceil(cam)+half;n++){const x=Lx.cx+(n-cam)*400*s-200*s;if(x>W||x+400*s<0)continue;if(n<0){g.fillStyle='#7d9c8a';g.fillRect(x,0,400*s+1,Lx.py+2);hedge(x,s,n);if(n===-1){g.fillStyle=INK;g.fillRect(x+400*s-6,0,6,Lx.py+2)}continue}
  const c=roomPic(n);g.drawImage(c,x,roomY(-UP),400*s,(231+UP)*s);if(roomY(-UP)>0){g.fillStyle=LOOK[lookOf(n)].wall;g.fillRect(x,0,400*s,roomY(-UP)+1)}
  g.save();g.translate(x,roomY(0));g.scale(s,s);const here=n===S.room;if(here&&!S.done)patches(t);furnish(g,n,t);if(here){granny(t);guests(t)}g.restore();if(n>S.room){g.fillStyle='rgba(18,40,34,.62)';g.fillRect(x,0,400*s+1,Lx.py+2)}}
 g.restore()};
const hedge=(x,s,n)=>{g.save();g.translate(x,roomY(0));g.scale(s,s);g.beginPath();g.rect(-1,-400,402,640);g.clip();g.fillStyle='#bfe0e6';g.fillRect(0,-400,400,560);g.fillStyle='#fff6d2';g.beginPath();if(n===-1)g.arc(90,0,26,0,7);g.fill();g.fillStyle='#fbf5e4';g.beginPath();g.ellipse(250,-20,52,13,0,0,7);g.ellipse(228,-30,28,16,0,0,7);g.ellipse(266,-34,30,20,0,0,7);g.fill();g.fillStyle='#a9cfae';g.beginPath();g.ellipse(80,150,190,70,0,0,7);g.ellipse(360,160,160,90,0,0,7);g.fill();g.fillStyle='#4f8f6b';g.fillRect(0,130,400,110);thing(g,'k105',90,136,62);thing(g,'k106',190,134,54);g.fillStyle=INK;g.fillRect(292,40,12,110);g.fillStyle='#8a5a34';g.fillRect(294,40,8,110);for(const[X,Y,r]of[[298,10,44],[268,38,30],[330,36,32]]){g.fillStyle=INK;g.beginPath();g.arc(X,Y,r+2,0,7);g.fill()}for(const[X,Y,r]of[[298,10,44],[268,38,30],[330,36,32]]){g.fillStyle='#1f5a45';g.beginPath();g.arc(X,Y,r,0,7);g.fill()}g.fillStyle='#e9dcb8';g.beginPath();g.moveTo(400,186);g.quadraticCurveTo(220,176,120,240);g.lineTo(290,240);g.quadraticCurveTo(320,212,400,214);g.fill();for(let i=0;i<11;i++){g.fillStyle=INK;g.beginPath();rr(g,i*26-2,148,15,46,4);g.fill();g.fillStyle='#fbf5e4';g.beginPath();rr(g,i*26,150,11,42,3);g.fill()}g.fillStyle=INK;g.fillRect(0,160,270,7);g.fillStyle='#fbf5e4';g.fillRect(0,161.5,270,4);g.restore()};
const patches=t=>{const R=roomOf(S),have=new Set(S.sh.filter(Boolean).map(x=>x.k));for(const i of openNow(S)){const w=R.w[i],b=pop['n'+i],a=b?clamp((now-b)*2.5,0,1):1,on=have.has(w[0]),sq=b?squash(now-b)*.6:0;if(on)thing(g,'h'+w[0],w[1],w[2],w[3],{a:.55+.35*Math.sin(t*5),sx:1+sq,sy:1-sq});thing(g,'d'+w[0],w[1],w[2],w[3],{a:a*.72,sx:1+sq,sy:1-sq});thing(g,'s'+w[0],w[1],w[2],w[3],{a:a*(on?.95:.84),sx:1+sq,sy:1-sq})}
 for(const i of S.put)if(hide.has('w'+i)){const w=R.w[i];thing(g,'s'+w[0],w[1],w[2],w[3],{a:.7})}};
const granny=t=>{const j=now-gran<1.6,b=j?Math.abs(Math.sin((now-gran)*9))*7*(1-(now-gran)/1.6):Math.sin(t*1.6)*.6;folk(g,'g'+(j?1:0),27,226-Math.max(0,b),100,{rot:j?Math.sin((now-gran)*12)*.04:0})};
const guests=t=>{S.vis.forEach((v,i)=>{if(hide.has('v'+v))return;const K=KIN[v],b=pop['v'+v],e=b?clamp((now-b)*2,0,1):1,lou=v>8&&v<11,x=lou&&v===9?312:368,y=Math.min(222,152+66*out(e)),h=mix(80,104,e);folk(g,'p'+v*2,x,y+Math.sin(t*2+v)*.7,h,{a:e});if(e<1||lou&&!S.vis.includes(19-v))return;const by=lou?78:88,r=lou?20:25,b0=lou?340:K.k===54?352:334,bx=/* not under the sound button */roomY(by-r)<top+54?Math.min(b0,(W-58-Lx.cx)/Lx.rs+200-r):b0,q=1+Math.sin(t*3)*.03,on=K.k&&S.sh.some(s=>s&&s.k===K.k);if(lou&&v===10)return;
  g.fillStyle=INK;g.beginPath();g.arc(bx,by,(r+2)*q,0,7);g.moveTo(bx+8,by+r-4);g.lineTo(bx+24,by+r+14);g.lineTo(bx+20,by+r-12);g.fill();g.fillStyle=on?'#ffe08a':'#fffaea';g.beginPath();g.arc(bx,by,r*q,0,7);g.moveTo(bx+10,by+r-5);g.lineTo(bx+20,by+r+8);g.lineTo(bx+18,by+r-12);g.fill();if(lou)heart(bx,by,9*q);else thing(g,'k'+K.k,bx,by+17,35)})};
const heart=(x,y,r)=>{g.fillStyle=PAL.r;g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.8,y-r*.2,x-r,y-r*1.3,x,y-r*.4);g.bezierCurveTo(x+r,y-r*1.3,x+r*1.8,y-r*.2,x,y+r);g.fill()};

/* ---- the kitchen wall with its shelves, and the big drawer under them. Baked in one go */
const backdrop=()=>{const c=mk(W*dpr,(H-Lx.py+2)*dpr),q=c.getContext('2d'),L=Lx,s=L.s,y0=L.py;q.scale(dpr,dpr);q.translate(0,-y0);q.fillStyle='#ecdfba';q.fillRect(0,y0,W,H);const tl=L.rh/2;q.strokeStyle='#d8c899';q.lineWidth=1.5;q.beginPath();for(let y=L.shy,j=0;y<H;y+=tl,j++){q.moveTo(0,y);q.lineTo(W,y);for(let x=L.cx-Math.ceil(W/tl)*tl+(j%2)*tl/2;x<W;x+=tl){q.moveTo(x,y);q.lineTo(x,y+tl)}}q.stroke();q.fillStyle='rgba(255,255,255,.35)';const r=seeded(5);for(let i=0;i<W*3*L.rh/3000;i++)q.fillRect(r()*W,L.shy+r()*L.rh*3,2+r()*9,1.5);
 /* the sun from the window above, once more */q.fillStyle='rgba(255,236,170,.33)';q.beginPath();q.moveTo(L.cx+20*s,y0);q.lineTo(L.cx+130*s,y0);q.lineTo(L.cx-60*s,L.dy);q.lineTo(L.cx-210*s,L.dy);q.fill();
 const end=W>L.cw*4+80,x0=end?L.shx-22:0,x1=end?W-L.shx+22:W;for(let j=0;j<3;j++){const y=L.shy+(j+1)*L.rh-9*s;q.fillStyle='rgba(23,51,43,.17)';q.fillRect(x0+4,y+9*s,x1-x0,7*s);if(end)for(const x of[x0+20,x1-32]){q.fillStyle=INK;q.beginPath();q.moveTo(x,y+4*s);q.lineTo(x+12,y+4*s);q.lineTo(x+12,y+22*s);q.quadraticCurveTo(x+2,y+18*s,x,y+4*s);q.fill()}
  q.fillStyle=INK;q.beginPath();rr(q,x0-1.5,y-2.5,x1-x0+3,10*s+5,3);q.fill();q.fillStyle='#1f5a45';q.fillRect(x0,y-1,x1-x0,10*s+2);q.fillStyle='#4f8f6b';q.fillRect(x0,y-1,x1-x0,2.6*s);q.fillStyle='rgba(255,255,255,.35)';q.fillRect(x0,y-.6,x1-x0,1.1);const z=seeded(j+9);for(let i=0;i<5;i++){const x=x0+z()*(x1-x0);q.fillStyle='#fbf5e4';q.beginPath();q.ellipse(x,y+8*s,3+z()*4,2.2*s,0,0,7);q.fill();q.fillStyle=INK;q.beginPath();q.ellipse(x,y+8.6*s,2+z()*2.4,1.4*s,0,0,7);q.fill()}}
 /* the cupboard */q.fillStyle=INK;q.fillRect(0,L.dy-3,W,H);q.fillStyle='#1f5a45';q.fillRect(0,L.dy,W,H);q.fillStyle='#e9dcb8';q.fillRect(0,L.dy,W,5*s);q.fillStyle='rgba(23,51,43,.35)';q.fillRect(0,L.dy+5*s,W,3);const dy=L.dy+L.dh+6,wd=Math.min(230*Math.max(1,s),W/2-14);for(let x=L.cx-Math.ceil(W/2/wd)*wd;x<W;x+=wd){q.strokeStyle='#17332b';q.lineWidth=3;q.beginPath();rr(q,x+8,dy+4,wd-16,H-dy+30,8);q.stroke();q.strokeStyle='rgba(169,207,174,.35)';q.lineWidth=2;q.beginPath();rr(q,x+18,dy+14,wd-36,H-dy+30,5);q.stroke();q.fillStyle='#e6ae35';q.beginPath();q.arc(x+((x/wd|0)%2?24:wd-24),dy+40,5,0,7);q.fill()}
 if(end)for(const d of[-1,1])for(let x=L.cx+d*(L.dw/2+8);d>0?x<W:x>-200;x+=d*190*s){const a=d>0?x:x-180*s;q.fillStyle='#17332b';q.beginPath();rr(q,a,L.dy+12,180*s,L.dh-12,6);q.fill();q.fillStyle='#2a6a52';q.beginPath();rr(q,a+3,L.dy+15,180*s-6,L.dh-18,4);q.fill();q.fillStyle='#e6ae35';q.beginPath();rr(q,a+65*s,L.dy+L.dh/2,50*s,7*s,4);q.fill()}
 return c};
/* a wide window has room on the wall for the family photograph and a plan of the house. Both fill up */
const wall=()=>{const L=Lx,gap=L.shx-30;if(gap<190)return;const w=Math.min(gap-60,330*L.s),h=Math.min(L.rh*2.5,w*.95),y=L.shy+L.rh*.2,frame=(x,t)=>{g.fillStyle='rgba(23,51,43,.2)';g.fillRect(x+5,y+7,w,h);g.fillStyle=INK;g.beginPath();rr(g,x-3,y-3,w+6,h+6,8);g.fill();g.fillStyle='#8f2b24';g.beginPath();rr(g,x,y,w,h,6);g.fill();g.fillStyle='#fbf0d2';g.beginPath();rr(g,x+10,y+10,w-20,h-20,3);g.fill();g.fillStyle=INK;g.font=`800 ${Math.max(14,15*L.s)}px ${FONT}`;g.textAlign='center';g.fillText(t,x+w/2,y+h-18)};
 let x=(gap-w)/2+8;frame(x,`${S.in.length} of 15 for dinner`);const lb=30+15*L.s,fh=(h-lb-16)/2.9,cw=(w-44)/5;for(let i=0;i<15;i++){const c=i%5,r=i/5|0,px=x+22+cw*(c+.5)+(r%2?cw*.16:-cw*.06),py=y+16+fh*(r+1)-r*2;if(S.in.includes(i)&&!hide.has('p'+i))folk(g,'p'+(i*2+1),px,py,fh*.98);else folk(g,'q'+i,px,py,fh*.98,{a:.2})}
 x=W-gap+(gap-w)/2-8;frame(x,fullRooms(S)<9?`${fullRooms(S)} of 9 rooms full`:'The house is full');const bw=(w-60)/3,bh=(h-lb-16-h*.2)/3,bx=x+30,by=y+14+h*.2;g.fillStyle=INK;g.beginPath();g.moveTo(bx-10,by);g.lineTo(bx+bw*1.5,y+18);g.lineTo(bx+bw*3+10,by);g.fill();g.fillStyle='#c8432f';g.beginPath();g.moveTo(bx,by-3);g.lineTo(bx+bw*1.5,y+23);g.lineTo(bx+bw*3,by-3);g.fill();g.fillStyle=INK;g.fillRect(bx-3,by-2,bw*3+6,bh*3+5);PLAN.forEach((row,j)=>row.forEach((n,i)=>{const X=bx+i*bw+1.5,Y=by+j*bh+1,on=n<S.room||n===S.room&&(S.done||S.fin);g.fillStyle=on?LOOK[n].wall:n===S.room?'#ffe9a8':'#c9bf9c';g.fillRect(X,Y,bw-3,bh-3);g.fillStyle=on||n===S.room?LOOK[n].fl[1]:'#b5ab88';g.fillRect(X,Y+bh*.66,bw-3,bh*.34-3);if(on){const k=ROOM[n].w;for(const[q,u]of[[2,.3],[3,.7]])thing(g,'k'+k[q][0],X+bw*u,Y+bh*.92,Math.min(bw*.42,bh*.72))}else if(n===S.room)folk(g,'g0',X+bw/2,Y+bh*.94,bh*.86)}))};
/* a tea towel hangs where there is no place yet */
const towel=i=>{const x=slotX(i),y=slotY(i)-Lx.rh+(i<4?17:13)*Lx.s,w=Lx.cw*.56,h=Lx.rh*.62,b=pop['t'+i];g.fillStyle=INK;g.beginPath();g.arc(x-w*.4,y,2.4,0,7);g.arc(x+w*.4,y,2.4,0,7);g.fill();const sway=Math.sin(now*1.1+i)*1.6;g.fillStyle=INK;const P=o=>{g.beginPath();g.moveTo(x-w/2-o,y-o);g.quadraticCurveTo(x,y+6,x+w/2+o,y-o);g.lineTo(x+w/2+sway+o,y+h+o);g.quadraticCurveTo(x+sway,y+h-4+o,x-w/2+sway-o,y+h+o);g.closePath();g.fill()};P(2);g.fillStyle='#fbf5e4';P(0);g.fillStyle=PAL[['r','B','g'][i>>2]];g.fillRect(x-w/2+sway*.8,y+h*.72,w,3*Lx.s);g.fillRect(x-w/2+sway*.8,y+h*.84,w,1.6*Lx.s)};
let labels=[];
const drawer=t=>{const L=Lx,s=L.s;labels=[];if(S.done||S.fin===1||S.fin===2)return;const e=now-drawerT,o=e<.34?Math.sin(e/.34*Math.PI):0,x=L.dx+10,w=L.dw-20,y=L.dy+9*s,h=L.dh-9*s,dn=o*13*s+(holding?6:0);if(dn>0){g.fillStyle='#0e211b';g.beginPath();rr(g,x+2,y-3,w-4,dn+10,4);g.fill()}
 g.save();g.translate(0,dn);g.fillStyle=INK;g.beginPath();rr(g,x-2.5,y-2.5,w+5,h+5,9);g.fill();g.fillStyle='#fbf0d2';g.beginPath();rr(g,x,y,w,h,7);g.fill();g.fillStyle='#e9d8a8';g.fillRect(x+3,y+h-5*s,w-6,4*s);g.strokeStyle='#1f5a45';g.lineWidth=2.5;g.beginPath();rr(g,x+6,y+6,w-12,h-12,4);g.stroke();
 /* what is in it */const cnt={};for(const k of S.bag)cnt[k]=(cnt[k]||0)+1;const K=Object.keys(cnt).map(Number).sort((a,b)=>a-b),br=Math.max(22,20*s),x0=x+14,x1=L.dx+L.dw-br*2-24,n=Math.max(1,K.length),iw=Math.min(62*Math.max(.8,s),(x1-x0)/n),c0=Math.min(L.cx,x1-n*iw/2),ih=Math.min(iw*.76,h*.5),ly=y+9*Math.min(1,s);K.forEach((k,j)=>{const cx=c0+(j-(n-1)/2)*iw,nx=has(S,'peek')&&S.nxt===k,f=Math.max(13,13.5*s),tx=cx+iw*.3,ty=Math.min(ly+ih*.86,y+h*.69-f*.62-4);if(nx){g.fillStyle='#ffd65c';g.beginPath();rr(g,cx-iw/2+1,ly-3,iw-2,ih+7,8);g.fill()}thing(g,'k'+k,cx-iw*.1,ly+ih*.97,ih*.88);labels.push([cx-iw/2,ly,iw,ih+4,k]);
  g.font=`800 ${f}px ${FONT}`;g.textAlign='center';const tw=g.measureText(cnt[k]).width+f*.5;g.fillStyle=INK;g.beginPath();rr(g,Math.min(tx,cx+iw/2-tw/2)-tw/2,ty-f*.62,tw,f*1.24,f*.5);g.fill();g.fillStyle='#fffaea';g.fillText(cnt[k],Math.min(tx,cx+iw/2-tw/2),ty+f*.36)});
 /* handle */const hy=y+h*.69,hw=Math.min(170*s,w*.44);g.fillStyle='rgba(23,51,43,.22)';g.beginPath();rr(g,L.cx-hw/2+3,hy+6*s,hw,15*s,9*s);g.fill();g.fillStyle=INK;g.beginPath();rr(g,L.cx-hw/2-2.5,hy-2.5,hw+5,15*s+5,9*s);g.fill();g.fillStyle='#c8432f';g.beginPath();rr(g,L.cx-hw/2,hy,hw,15*s,8*s);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();rr(g,L.cx-hw/2+6,hy+2.5*s,hw-12,3*s,2);g.fill();g.restore();
 if(sel>=0&&S.sh[sel]){const r=Math.max(22,20*s),bx=L.dx+L.dw-r-16,by=y+h/2;L.bk=[bx,by,r];g.fillStyle=INK;g.beginPath();g.arc(bx,by,r+2,0,7);g.fill();g.fillStyle='#e6ae35';g.beginPath();g.arc(bx,by,r,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.lineCap=g.lineJoin='round';g.beginPath();const k=S.sh[sel].k;if(!useful(S,k)){/* out of the door */thing(g,'k'+k,bx-r*.28,by+r*.48,r*.86);g.beginPath();g.moveTo(bx+r*.2,by);g.lineTo(bx+r*.74,by);g.moveTo(bx+r*.48,by-r*.28);g.lineTo(bx+r*.76,by);g.lineTo(bx+r*.48,by+r*.28);g.stroke()}else{rr(g,bx-r*.62,by+r*.08,r*1.24,r*.5,2);g.fillStyle='#fbf0d2';g.fill();g.stroke();g.beginPath();g.moveTo(bx-r*.2,by+r*.34);g.lineTo(bx+r*.2,by+r*.34);g.stroke();g.save();g.beginPath();g.rect(bx-r,by-r,r*2,r*1.04);g.clip();thing(g,'k'+S.sh[sel].k,bx,by+r*.22+Math.sin(t*4)*r*.06,r*.95);g.restore()}}else L.bk=null};
const FONT='"Avenir Next","Trebuchet MS","Gill Sans",Verdana,sans-serif';

/* ---- things on the shelves move by little journeys: from, to, how long, how high */
const go=(u,x,y,d,{arc=0,z,ease=io,then}={})=>{const a=act[u];if(!a){then&&then();return}a.tw={t:now,d:calm.matches?Math.min(d,.12):d,x0:a.x,y0:a.y,x,y,arc:calm.matches?0:arc,z0:a.z||1,z:z||1,ease,then}};
const moveAll=()=>{for(const u in act){const a=act[u],w=a.tw;if(!w)continue;const t=clamp((now-w.t)/w.d,0,1),e=w.ease(t);a.x=mix(w.x0,w.x,e);a.y=mix(w.y0,w.y,e)-Math.sin(t*Math.PI)*w.arc;a.z=mix(w.z0,w.z,e);if(t>=1){a.tw=null;w.then&&w.then()}}};
const shelf=t=>{wall();const L=Lx,s=L.s,twin=sel>=0&&S.sh[sel]?S.sh[sel].k:0;for(const i of[3,7,11])if(!usable(S,i)||pop['t'+i]>now)towel(i);
 const pend=S.sh.map((o,i)=>o&&[i,o]).filter(Boolean);
 const list=Object.entries(act).filter(([u,a])=>!a.up).sort((a,b)=>(a[1].tw?1:0)-(b[1].tw?1:0)||a[1].y-b[1].y);for(const[u,a]of list){const i=a.i,o=S.sh[i],on=o&&o.u==u,se=on&&i===sel,z=big(a.k)*(a.z||1);let hop=0,rot=0;if(on&&!a.tw&&twin&&!se){if(o.k===twin&&lOf(twin)<MAX[cOf(twin)]){hop=Math.abs(Math.sin(t*7+i))*9*s;rot=Math.sin(t*7+i)*.07}else if(oddOf(o.k,twin)>=0){rot=Math.sin(t*9)*.13;spark(a.x+z*.4,a.y-z*.85,t)}}if(se){hop=(5+Math.sin(t*6)*2)*s}
  if(!twin&&on&&idle>7&&hint&&(hint[1]===i||hint[2]===i)&&!calm.matches)rot=Math.sin(t*10)*.06*Math.max(0,Math.sin(t*1.5));if(bone&&on&&lOf(a.k)>1)rot=Math.sin(t*14+i)*.05;
  const q=a.sq?squash(now-a.sq)*1.5:0,pr=pressed===i?.06:0;if(!a.tw){g.fillStyle='rgba(23,51,43,.25)';g.beginPath();g.ellipse(a.x,slotY(i)-1,z*.34*(1-hop/60),3*s,0,0,7);g.fill()}
  if(se)thing(g,'h'+a.k,a.x,a.y-hop,z,{rot});thing(g,'k'+a.k,a.x,a.y-hop,z,{sx:1+q+pr,sy:1-q-pr,rot:rot+(a.r||0)})}
 for(const[i,o]of pend){const a=act[o.u];if(!a||a.tw)continue;if(wanted(S,o.k)&&!away.has(o.u)){/* somebody wants this one */const z=big(o.k),x=slotX(i)+Math.min(L.cw/2-12*s,z*.46),y=Math.max(slotY(i)-L.rh+24*s,slotY(i)-z*.9)+Math.sin(t*3.4+i)*1.5*s;if(i!==sel){g.fillStyle=INK;g.beginPath();g.arc(x,y,9*s+2,0,7);g.fill();g.fillStyle='#ffd65c';g.beginPath();g.arc(x,y,9*s,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=2.4*s;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x,y+4.5*s);g.lineTo(x,y-4*s);g.moveTo(x-3.8*s,y-.6*s);g.lineTo(x,y-4.4*s);g.lineTo(x+3.8*s,y-.6*s);g.stroke()}}}
 if(cur>=0&&keyed){g.strokeStyle='#c8432f';g.lineWidth=3;g.setLineDash([7,5]);g.beginPath();rr(g,slotX(cur)-L.cw/2+3,slotY(cur)-L.rh+12*s,L.cw-6,L.rh-8*s,8);g.stroke();g.setLineDash([])}};
const spark=(x,y,t)=>{g.fillStyle='#ffd65c';g.strokeStyle=INK;g.lineWidth=1.5;g.save();g.translate(x,y);g.rotate(t*2);g.scale(Lx.s,Lx.s);g.beginPath();for(let i=0;i<8;i++){const r=i%2?3:8,a=i*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();g.restore()};
/* ---- bursts: as big as what happened */
const burst=(x,y,n,size)=>{fx.push({t:now,x,y,r:size,n});if(calm.matches)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(60+Math.random()*150)*(.6+size/90);puffs.push({t:now,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,r:1.6+Math.random()*3.4,c:['#fbf5e4','#1f5a45','#c8432f','#ffd65c'][i%4],l:.45+Math.random()*.4})}if(puffs.length>160)puffs.splice(0,puffs.length-160)};
const effects=dt=>{fx=fx.filter(f=>now-f.t<(f.w?1.1:.36));for(const f of fx){if(f.w)continue;const t=(now-f.t)/.36,r=f.r*(.5+out(t)*.75);g.globalAlpha=1-t*t;g.fillStyle='#fff6d2';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();const n=12;for(let i=0;i<n*2;i++){const a=i*Math.PI/n+.2,q=i%2?r*.62:r*(1+.16*((i*7)%3));g.lineTo(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q)}g.closePath();g.fill();g.stroke();g.globalAlpha=1}};
const dust=dt=>{puffs=puffs.filter(p=>now-p.t<p.l);for(const p of puffs){p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=1-((now-p.t)/p.l)**2;g.fillStyle=p.c;g.fillRect(p.x-p.r,p.y-p.r*.6,p.r*2,p.r*1.3)}g.globalAlpha=1;
 for(const f of fx)if(f.w){const t=(now-f.t)/1.1,z=back1(clamp(t*5,0,1));g.save();g.translate(f.x,f.y-t*16*Lx.s);g.rotate(-.06);g.scale(z,z);g.globalAlpha=1-t**8;g.font=`900 ${f.r}px ${FONT}`;g.textAlign='center';g.lineJoin='round';const w=g.measureText(f.w).width/2,x=clamp(0,w+8-f.x,W-w-8-f.x);g.strokeStyle=INK;g.lineWidth=f.r*.3;g.strokeText(f.w,x,0);g.fillStyle=f.c||'#ffd65c';g.fillText(f.w,x,0);g.restore()}};
const shout=(w,x,y,r,c)=>fx.push({t:now,x,y:y>Lx.shy?Math.max(y,Lx.shy+r*1.6):y,r,w,c});

/* ---- the sign between the room and the shelves */
const plate=()=>{const m=said,P=$('words');if(m){P.innerHTML='';const b=document.createElement('b');b.textContent=m.b;P.append(b);if(m.t){const i=document.createElement('span');i.textContent=m.t;P.append(i)}$('plate').className=($('plate').className.replace(/ ?(talk|rest)/g,''))+' talk'}
 else{P.innerHTML='';const b=document.createElement('b');b.textContent=S.fin===1?'The last two.':roomOf(S).n;P.append(b);if(S.fin!==1){const d=document.createElement('i');d.className='pips';d.setAttribute('aria-label',`${S.put.length} of ${roomOf(S).w.length} things are back`);roomOf(S).w.forEach((_,i)=>{const e=document.createElement('u');if(i<S.put.length)e.className='on';d.append(e)});P.append(d)}$('plate').className=($('plate').className.replace(/ ?(talk|rest)/g,''))+' rest'}
 const w=$('bone');w.hidden=!S.wish||S.fin===1||S.fin===2||!!DM.on;w.classList.toggle('on',bone);$('bn').textContent=S.wish;w.setAttribute('aria-label',`Wishbones: ${S.wish}. Press, then pick a thing to pull it back into two.`);const q=$('plate').classList;q.remove('snug');$('plate').style.top=Lx.py+'px';$('plate').style.height=Lx.ph+'px';if(P.scrollHeight>$('plate').clientHeight-4)q.add('snug');const o=$('plate').style,x=P.scrollHeight>$('plate').clientHeight-1&&q.contains('snug')?16:0;o.top=Lx.py-x+'px';o.height=Lx.ph+x+'px'};
/* keep: a line nobody should miss waits its time, however fast somebody plays */
const tell=(b,t='',d=3.2,keepIt=0)=>{const m={b,t,d,k:keepIt};if(said&&said.k&&now-saidT<said.d*.85){if(keepIt||say.length<2){if(!keepIt)say=say.filter(x=>x.k);say.push(m)}return}said=m;saidT=now;plate()};
const talkOn=()=>{if(said&&now-saidT>said.d){said=say.shift()||null;saidT=now;plate()}};
const buttons=()=>{const b=$('go');b.hidden=!(S.done&&!DM.on&&!away.size);if(!b.hidden)b.textContent=S.room===8&&!S.fin?'It’s Sunday':S.room>=8?'Next door':`On to ${ROOM[S.room+1].n.toLowerCase()}`};

/* ---- what the rules say happened, shown one after the other */
const dead=new Set(),lose=u=>{if(act[u]&&act[u].k)delete act[u];else dead.add(u)};
const heard=()=>{const E=S.ev;S.ev=[];let t=0;for(const e of E){
 if(e.t==='draw'){const a=act[e.u]={k:e.k,i:e.i,x:Lx.cx,y:Lx.dy+30*Lx.s,z:.5};drawerT=now;SND.open();a.tw=null;const u=e.u;go(u,slotX(e.i),slotY(e.i),.3,{arc:46*Lx.s,ease:io,then:()=>{if(!act[u])return;act[u].sq=now;SND.land(e.k);if(e.good){burst(slotX(e.i),slotY(e.i)-big(e.k)/2,8,30*Lx.s);shout('A good one!',slotX(e.i),slotY(e.i)-big(e.k),18*Math.max(.9,Lx.s))}}});ready[u]=now+.3;if(e.fresh)tell(nameOf(e.k)+'.',quip(e.k),2.6)}
 else if(e.t==='merge'){const s0=Math.max(now,ready[e.a]||0,ready[e.b]||0)+(e.step?E.some(x=>x.fresh)?.42:.09:0),q=s0+.17;ready[e.u]=q+.02;at(s0-now,()=>{const A=act[e.a],B=act[e.b];if(!A)return;const x=slotX(e.i),y=slotY(e.i);const d=Math.sign(x-A.x)||1;A.r=d*.2;go(e.a,x-d*6*Lx.s,y,.16,{ease:inn,arc:Math.abs(y-A.y)>5?0:8*Lx.s});SND.whoosh();if(B)B.r=-d*.12});
  at(q-now,()=>{delete act[e.a];delete act[e.b];if(!dead.delete(e.u))act[e.u]={k:e.k,i:e.i,x:slotX(e.i),y:slotY(e.i),sq:now};const l=lOf(e.k),x=slotX(e.i),y=slotY(e.i)-big(e.k)/2;burst(x,y,Math.min(26,4+l*2+e.step*4+(e.whop?8:0)),(24+l*4+e.step*7)*Lx.s);strike(e.k,e.step);if(l>4||e.step>1)shake=Math.min(7,l*.5+e.step*1.3);if(e.whop)shout('Too hard!',x,y-30*Lx.s,24*Math.max(.85,Lx.s),'#ff9d6c');else if(e.step>=1)shout(e.step>1?'CLATTER! ×'+(e.step+1):'Clatter!',x,y-26*Lx.s,(20+e.step*4)*Math.max(.85,Lx.s));if(e.fresh||e.whop){tell(e.whop?`Too hard! It’s ${one(e.k)}.`:makes(e.k),e.fresh?quip(e.k):'They skipped a size.',e.fresh?3.4:2.2);if(e.fresh)gran=now}});t=q-now}
 else if(e.t==='odd'){const s0=Math.max(now,ready[e.a]||0,ready[e.b]||0);hide.add('o'+e.o);at(s0-now,()=>{go(e.a,slotX(e.i),slotY(e.i),.2,{ease:inn});});at(s0-now+.21,()=>{delete act[e.a];delete act[e.b];const x=slotX(e.i),y=slotY(e.i);burst(x,y-30*Lx.s,22,58*Lx.s);SND.odd();gran=now;tell(ODD[e.o][2]+(e.fresh?'!':', again.'),e.fresh?ODD[e.o][3]:'',e.fresh?4:2);const u='o'+e.o+'_'+now;const n=(S.pets||[]).filter(p=>p[0]===S.room).slice(-4).length-1,[px,py,pz]=PETS[clamp(n,0,3)];flyer({id:'o'+e.o,x,y,z:Lx.un*1.25,tx:roomX(px),ty:roomY(py),tz:pz*Lx.rs,hold:e.fresh?.7:.1,then:()=>{hide.delete('o'+e.o);SND.thump(3)}})})}
 else if(e.t==='put'){const a=act[e.u],w=roomOf(S).w[e.w];hide.add('w'+e.w);lose(e.u);const x=a?a.x:slotX(e.i),y=a?a.y:slotY(e.i),rm=S.room;SND.whoosh();flyer({id:'k'+e.k,x,y,z:big(e.k),tx:roomX(w[1]),ty:roomY(w[2]),tz:w[3]*Lx.rs,hold:0,then:()=>{hide.delete('w'+e.w);if(S.room!==rm)return;pop['w'+e.w]=now;gran=now;SND.thump(lOf(e.k));burst(roomX(w[1]),roomY(w[2])-10*Lx.s,10+lOf(e.k)*2,(w[3]*.5)*Lx.s);shake=Math.min(6,lOf(e.k)*.7);if(!said||!said.k)plate();buttons()}})}
 else if(e.t==='give'){const who=e.who,K=KIN[who];hide.add('p'+who);const fin=()=>{hide.delete('p'+who);gran=now;SND.family();burst(roomX(360),roomY(150),16,40*Lx.s);if(e.k)tell(K.n,K.say,clamp(K.say.length*.062,2.8,5.2),1);if(K.g!=='cake'||who===10)tell(GIFT[K.g]+'.',who===10?'Two of the same guest make a married couple.':'From '+K.n+'.',3,1);if(K.g==='slot'){const i=[7,3,11][S.n-10];if(i!==undefined)burst(slotX(i),slotY(i)-30*Lx.s,14,40*Lx.s)}plate();buttons()};if(e.k){const a=act[e.u];lose(e.u);SND.whoosh();pop['v'+who]=0;ghost={v:who,t:now};flyer({id:'k'+e.k,x:a?a.x:Lx.cx,y:a?a.y:Lx.shy,z:big(e.k),tx:roomX(362),ty:roomY(190),tz:44*Lx.rs,hold:0,then:fin})}else at(.5,fin)}
 else if(e.t==='marry'){tell('Lou, this is Lou.','They’re married now. House rules.',4,1);SND.room();shout('♥',roomX(340),roomY(90),60*Lx.s,'#ff8f7a')}
 else if(e.t==='back'){const a=act[e.u];if(!a){dead.add(e.u);continue}const u=e.u;a.i=-1;go(u,Lx.cx,Lx.dy+40*Lx.s,.3,{arc:30*Lx.s,z:.5,then:()=>{delete act[u];drawerT=now-.1;SND.open()}});if(e.auto){gran=now;tell('Full up? Give me those.','Grandma swaps them for one you can use.',2.6)}}
 else if(e.t==='snap'){const a=act[e.u];lose(e.u);SND.bone();const x=a?a.x:slotX(e.i),y=a?a.y:slotY(e.i);for(const[u,i]of[[e.a,e.i],[e.b,e.j]]){act[u]={k:e.k,i,x,y,sq:0};go(u,slotX(i),slotY(i),.26,{arc:30*Lx.s,then:()=>{if(act[u])act[u].sq=now}});ready[u]=now+.26}burst(x,y-20*Lx.s,10,36*Lx.s);shout('Snap!',x,y-40*Lx.s,22*Lx.s)}
 else if(e.t==='move'){if(act[e.u]){act[e.u].i=e.i;go(e.u,slotX(e.i),slotY(e.i),.2,{arc:16*Lx.s,then:()=>{if(act[e.u])act[e.u].sq=now}});ready[e.u]=now+.2}}
 else if(e.t==='bone'){at(t+.25,()=>{shout(e.why==='clatter'?'A wishbone!':'+ wishbone',Lx.cx,Lx.shy+20*Lx.s,20*Math.max(.9,Lx.s),'#fbf5e4');plate()})}
 else if(e.t==='open')pop['n'+e.w]=now+.35;
 else if(e.t==='visit'){pop['v'+e.v]=now+.3}
 else if(e.t==='done'){const rm=S.room,who=S;at(.9,()=>{if(S!==who||S.room!==rm||!S.done||S.fin===1)return;SND.room();gran=now;tell(roomOf(S).n+' is full.',roomOf(S).say,5,1);buttons();for(let i=0;i<5;i++)at(i*.12,()=>burst(roomX(60+i*70),roomY(60+i%2*40),8,30*Lx.s))})}
 else if(e.t==='gone'){const u=e.u;if(e.one){SND.whoosh();tell('To the neighbors, then.','Nobody here was waiting for it.',2.4)}if(act[u]){act[u].i=-1;go(u,W+80,slotY(5)-60*Lx.s,.5+Math.random()*.3,{arc:60*Lx.s,then:()=>delete act[u]})}}
 else if(e.t==='room'){camTo=e.n;if(e.gone)tell('Grandma gave the rest to the neighbors.','We have talked about this.',3.2);plate()}
 else if(e.t==='two'){act={};place0();tell('Sunday. Everybody is here.','Two things are left. They look familiar.',4.5,1);SND.family()}
 else if(e.t==='home'){ending()}}
 if(S.sh[sel]===null||sel>=0&&!S.sh[sel])sel=-1};
let ghost=null,flying=[];
const flyer=o=>{o.t=now;o.d=calm.matches?.15:.42;away.add(o);flying.push(o)};
const flights=()=>{for(const o of[...flying]){let t=now-o.t;if(t<o.hold){const q=squash(t)*1.4;thing(g,o.id,o.x,o.y,o.z,{sx:1+q,sy:1-q});continue}t=clamp((t-o.hold)/o.d,0,1);const e=io(t);thing(g,o.id,mix(o.x,o.tx,e),mix(o.y,o.ty,e)-Math.sin(t*Math.PI)*50*Lx.s,mix(o.z,o.tz,e),{rot:Math.sin(t*Math.PI*2)*.16});if(t>=1){flying.splice(flying.indexOf(o),1);away.delete(o);o.then()}}};
/* ---------- the ending: the whole house, every room in use */
const PLAN=[[3,7,5],[1,4,6],[0,8,2]];
const ending=(again)=>{at(again?0:.5,()=>{sel=-1;bone=false;said=null;say=[];fx=[];puffs=[];flying=[];away.clear();stage={t:now,pic:null,lit:0,words:0,again};if(!again){SND.home();save()}document.body.classList.add('end');$('go').hidden=true;plate()})};
const housePic=()=>{const k=Math.min(1.1,W/1240,(H-top-low-176)/900)*dpr*1.15,c=mk(1240*k,900*k),q=c.getContext('2d'),sr=S.room;q.scale(k,k);q.translate(20,190);
 /* roof and walls */q.fillStyle=INK;q.beginPath();q.moveTo(-20,8);q.lineTo(600,-186);q.lineTo(1220,8);q.fill();q.fillStyle='#8f2b24';q.beginPath();q.moveTo(0,2);q.lineTo(600,-176);q.lineTo(1200,2);q.fill();q.fillStyle='#c8432f';for(let j=0;j<6;j++)for(let i=-12;i<12;i++){const y=-j*29,w=570-j*96,x=600+i*50+(j%2)*25;if(Math.abs(x+25-600)>w-20)continue;q.beginPath();q.arc(x+25,y-22,21,0,Math.PI);q.fill()}q.fillStyle=INK;q.fillRect(930,-170,76,110);q.fillStyle='#dd7a35';q.fillRect(935,-160,66,96);q.fillStyle='#fbf5e4';q.fillRect(926,-176,84,14);
 q.fillStyle=INK;q.fillRect(-10,0,1220,702);PLAN.forEach((row,j)=>row.forEach((n,i)=>{q.save();q.translate(i*400,j*230+4);q.beginPath();q.rect(3,0,394,226);q.clip();bare(q,n);furnish(q,n,2);if(n===8)folk(q,'g1',200,229,112);q.restore()}));return c};
const finale=t=>{const a=now-stage.t,sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2b3d63');sky.addColorStop(.55,'#b9698a');sky.addColorStop(1,'#f0a868');g.fillStyle=sky;g.fillRect(0,0,W,H);const r=seeded(3);g.fillStyle='#fff6d2';for(let i=0;i<50;i++){g.globalAlpha=.3+.5*Math.abs(Math.sin(t+i));g.fillRect(r()*W,r()*H*.4,2,2)}g.globalAlpha=1;
 if(!stage.pic)stage.pic=housePic();const room=H-top-low-176,fit=Math.min((W-8)/1240,room/900),cx=W/2,cy=top+54+room/2,e=io(clamp((a-.6)/3.4,0,1)),z=mix(Math.max(fit,Lx.s)*1.02,fit,e),fx0=620,fy0=mix(190+575,450,e);
 g.fillStyle='#1f4a3b';g.beginPath();g.ellipse(cx,cy+(892-fy0)*z+H*.5,W*1.1,H*.5+6,0,0,7);g.fill();
 g.drawImage(stage.pic,cx-fx0*z,cy-fy0*z,1240*z,900*z);PLAN.forEach((row,j)=>row.forEach((n,i)=>{const o=n===8?0:1+((n*5)%8)*.42+1.2,d=clamp((a-o)*2.5,0,1);if(d<1){g.fillStyle=`rgba(18,32,52,${.78*(1-d)})`;g.fillRect(cx+(20+i*400-fx0)*z,cy+(194+j*230-fy0)*z,400*z+.6,229*z)}if(d>0&&!(stage.lit&1<<n)){stage.lit|=1<<n;ping(note(SC[n]+5),0,.14,.8,'triangle')}}));
 if(a<1.1){g.fillStyle=`rgba(255,246,210,${1-clamp((a-.15)/.95,0,1)})`;g.fillRect(0,0,W,H)}
 const L=[[5.4,'Two houses make a home.',1],[8,'“Sit, sit. Everybody sit.”',.72],[10.6,'“…We’re one spoon short.”',.72]];let best=null;for(const l of L)if(a>l[0])best=l;const fs=clamp(W/15,21,40);
 if(best){const b=clamp((a-best[0])*3,0,1),y=cy+(892-fy0)*z+fs*1.45;g.globalAlpha=b;g.textAlign='center';g.font=`800 ${fs*best[2]}px ${FONT}`;g.lineJoin='round';g.strokeStyle='#17332b';g.lineWidth=7;g.strokeText(best[1],W/2,y);g.fillStyle='#fff6d2';g.fillText(best[1],W/2,y);g.globalAlpha=1}
 stage.by=Math.min(H-low-60,cy+(892-fy0)*z+fs*2);if(a>11.6&&$('go').hidden&&!DM.on){const q=$('go');q.hidden=false;q.style.height='54px';q.style.top=stage.by+'px';q.textContent=stage.again?'Back':'Ask next door'}};
const unstage=()=>{const B=$('go').style;B.top=Lx.dy+8+'px';B.height=Math.max(46,Lx.dh-16)+'px';const again=stage&&stage.again;document.body.classList.remove('end');stage=null;if(!again){S.fin=3;S.done=1;onward(S);rebuild();heard()}else rebuild();save()};

/* ---------- what a tap does */
let pressed=-1,holding=0,before=null,keyed=false,hint=null,downAt=null,pourT=0;
const bestPair=()=>{const P=moves(S).filter(m=>m[0]==='pair'&&!(wanted(S,S.sh[m[1]].k)));return P.flatMap(([q,a,b])=>[[q,a,b],[q,b,a]]).map(m=>[run(S,m[2],S.sh[m[1]].k+1,m[1],m[2]),m]).sort((a,b)=>b[0]-a[0])[0]?.[1]};
const advise=()=>{if(S.done||S.fin===1&&false)return null;if(S.vis.includes(10))return{k:'lou'};const M=moves(S),p=M.find(m=>m[0]==='put');if(p){const v=visAt(S,S.sh[p[1]].k);return{k:v>=0?'give':'put',i:p[1],w:wantAt(S,S.sh[p[1]].k)}}const q=S.fin===1?M[0]:bestPair();if(q)return{k:'pair',i:q[1],j:q[2]};const o=!free(S).length&&M.find(m=>m[0]==='odd');if(o)return{k:'odd',i:o[1],j:o[2]};return{k:'draw'}};
const whereIs=a=>{if(a.k==='lou')return[roomX(lou===9?368:312),roomY(170)];if(a.k==='give')return[roomX(366),roomY(165)];if(a.k==='put'){const w=roomOf(S).w[a.w];return[roomX(w[1]),roomY(w[2]-w[3]*.4)]}if(a.k==='pair'||a.k==='odd'){const i=sel===a.i?a.j:a.i;return[slotX(i),slotY(i)-Lx.rh*.3]}return[Lx.cx,Lx.dy+Lx.dh*.66]};
const target=(x,y)=>{const L=Lx;if(stage)return{k:'stage'};if(y<L.py){const q=(x-L.cx)/L.rs+200,r=(y-roomY(0))/L.rs;if(!S.done){for(const v of S.vis)if(v===9?q>270&&q<340&&r>60:v===10?q>340&&r>60:q>305&&r>56)return{k:'vis',v};let b=null,bd=1e9;for(const i of openNow(S)){const w=roomOf(S).w[i],d=Math.hypot(q-w[1],r-(w[2]-w[3]*.45));if(d<Math.max(w[3]*.6,26/L.rs)&&d<bd){bd=d;b=i}}if(b!==null)return{k:'want',w:b}}return{k:'room',q,r}}
 if(y>=L.shy-2&&y<L.dy-2){const c=Math.floor((x-L.shx)/L.cw),r=clamp(Math.floor((y-L.shy)/L.rh),0,2);if(c>=0&&c<4)return{k:'slot',i:r*4+c};return null}
 if(y>=L.dy&&y<L.dy+L.dh+8&&Math.abs(x-L.cx)<L.dw/2){if(L.bk&&Math.hypot(x-L.bk[0],y-L.bk[1])<L.bk[2]+8)return{k:'back'};if(has(S,'ask')&&!S.asked)for(const l of labels)if(x>l[0]&&x<l[0]+l[2]&&y<l[1]+l[3])return{k:'ask',q:l[4]};return{k:'drawer'}}return null};
const did=k=>{S.did[k]=1};
const onShelf=k=>S.sh.findIndex(t=>t&&t.k===k);
const pull=()=>{if(S.done||S.fin===1)return;sel=-1;const n=free(S).length;if(draw(S))did('draw');else if(!S.ev.length){SND.no();drawerT=now-.2;const a=advise();if(now-saidT>1.4)tell('The shelves are full.',a&&a.k==='put'?'Something up there is waiting for one of these.':a&&a.k==='pair'?'Two of these would like a word.':'Pair two odd ones, or put one back.',2.2)}done()};
const done=()=>{hint=null;heard();buttons();plate();lastSave=Math.min(lastSave,now-3);save()};
const tap=t=>{if(!t)return;if(t.k==='stage'){return}
 if(t.k==='drawer')return pull();if(t.k==='ask'){ask(S,t.q);return pull()}
 if(t.k==='back'){if(sel>=0){back(S,sel);sel=-1;done()}return}
 if(t.k==='vis'){const K=KIN[t.v];if(t.v===9||t.v===10){if(lou&&lou!==t.v){lou=0;sel=-1;did('lou');marry(S);return done()}lou=t.v;SND.tap(22);pop['v'+t.v]=0;tell('Cousin Lou','has noticed somebody.',2.4);return}
  const i=onShelf(K.k);if(i>=0){did('give');put(S,i);sel=-1;return done()}SND.no();return tell(K.n,(K.k===54?'is looking hard at the idea of ':'remembers ')+one(K.k)+'.',2.8)}
 if(t.k==='want'){const k=roomOf(S).w[t.w][0],i=onShelf(k);if(i>=0){if(visAt(S,k)>=0&&wantAt(S,k)<0)return;did('put');put(S,i);sel=-1;return done()}SND.tap(k);pop['n'+t.w]=now-.4;return tell(cap(one(k))+(S.seen[k]?'':', by the look of it')+'.',lOf(k)>1?`That’s two ${two(k-1)}.`:'',2.6)}
 if(t.k==='room'){if(t.q<60&&t.r>110){gran=now;SND.tap(43);tell('Grandma',pickOne(GRANS),2.8)}return}
 if(t.k!=='slot')return;const i=t.i,o=S.sh[i];if(!usable(S,i)){SND.tap(21);pop['t'+i]=0;return tell('No shelf there yet.','Somebody in the family may bring one.',2.2)}
 if(bone){bone=false;if(o){if(lOf(o.k)<2||!snap(S,i)){SND.no();tell(lOf(o.k)<2?'That’s as small as it gets.':'No room for two halves.','',2)}else{did('snap');said=null}sel=-1;return done()}plate();return}
 if(!o){if(sel>=0){move(S,sel,i);sel=-1;done()}return}
 if(sel<0){sel=i;SND.tap(o.k);if(act[o.u])act[o.u].sq=now;return}
 if(sel===i){if(wanted(S,o.k)){did('put');put(S,i);sel=-1;return done()}let j=-1,bd=99;if(lOf(o.k)<MAX[cOf(o.k)])S.sh.forEach((q,x)=>{if(q&&x!==i&&q.k===o.k){const d=Math.abs(x%4-i%4)+Math.abs((x>>2)-(i>>2));if(d<bd){bd=d;j=x}}});if(j>=0&&pair(S,j,i)){did('pair');sel=-1;return done()}sel=-1;return}
 const s=sel;if(pair(S,s,i)){did('pair');sel=-1;done()}else{sel=i;SND.tap(o.k);if(act[o.u])act[o.u].sq=now}};
let lou=0;
const GRANS=['I gave away the good scissors. And the other scissors.','Somebody asked. What was I supposed to say?','Put it firmly. It likes that.','I’m not crying, it’s the cabbage.','Sunday. All of them. At once.','If it clatters, leave it. It knows where it’s going.','Your grandfather gave away the stairs once.','I never lost anything. I know exactly who has it.'],pickOne=a=>a[Math.random()*a.length|0];
/* ---- fingers. A tap counts when it is let go, and not at all when it turns into a stroke up or down */
const press=e=>{if(page)return;if(e.pointerType==='mouse'&&e.button)return;keyed=false;const shown=DM.on&&DM.n>0;if(DM.on)demoOff();wake();idle=0;if(paused)resume();if(downAt)return;const t=shown?null:target(e.clientX,e.clientY);downAt={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),k:t};if(t&&t.k==='slot')pressed=t.i;if(t&&t.k==='drawer'){pourT=.42}try{cv.setPointerCapture(e.pointerId)}catch{}};
const slide=e=>{if(!downAt||e.pointerId!==downAt.id)return;const dx=Math.abs(e.clientX-downAt.x),dy=Math.abs(e.clientY-downAt.y);if(performance.now()-downAt.t<250&&dy>8&&dy>dx||dy>26||!holding&&dx>40)undo(e)};
/* a hold that turns into a stroke, or is taken away by the phone, puts everything back as it was */
const undo=e=>{if(!downAt||e.pointerId!==downAt.id)return;const b=holding&&before;drop(e);if(b){S={...JSON.parse(b),ev:[]};rebuild();save()}};
const drop=e=>{if(!downAt||e&&e.pointerId!==undefined&&e.pointerId!==downAt.id)return;downAt=null;pressed=-1;holding=0;pourT=0;before=null};
const lift=e=>{if(!downAt||e.pointerId!==downAt.id)return;const t=downAt.k,h=holding;drop(e);if(!h)tap(t)};
cv.addEventListener('pointerdown',press);cv.addEventListener('pointermove',slide);cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',undo);cv.addEventListener('lostpointercapture',drop);window.addEventListener('blur',()=>drop());
const btn=(i,f)=>$(i).addEventListener('click',()=>{if(DM.on)demoOff();wake();idle=0;f()});
btn('go',()=>{if(stage)return unstage();if(onward(S)){SND.room();sel=-1;done()}});
btn('bone',()=>{if(!S.wish)return;bone=!bone;sel=-1;SND.bone();plate();if(bone)tell('Pick a thing to pull in two.','Each half goes back on the shelf.',3);else{said=null;plate()}});
$('plate').addEventListener('pointerdown',()=>{if(DM.on)demoOff();wake();idle=0;if(paused)resume()});$('plate').addEventListener('click',()=>{if(said&&now-saidT>.5)said.d=0});
const setMute=m=>{mute=!!m;if(OUT)OUT.gain.value=mute?0:.5;const b=$('snd');b.classList.toggle('off',mute);b.setAttribute('aria-label',mute?'Sound is off':'Sound is on');try{localStorage.setItem(KEY+'-sound',mute?'off':'on')}catch{}};btn('snd',()=>{setMute(!mute);if(!mute)SND.tap(21)});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(page){if(k==='escape'||k==='b')shut();else if(k==='arrowleft')turn(-1);else if(k==='arrowright')turn(1);else return;e.preventDefault();return}
 const A={arrowleft:-1,arrowright:1,arrowup:-4,arrowdown:4}[k];if(!A&&!['enter',' ','d','n','b','m','w','escape','r'].includes(k)&&!(k>='1'&&k<='9'))return;if((k==='enter'||k===' ')&&document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();if(e.repeat&&k!=='d')return;if(DM.on)demoOff();wake();idle=0;
 if(A){keyed=true;let n=cur<0?5:cur;if(cur>=0){n+=A;if(n<0||n>11||Math.abs(A)===1&&(n>>2)!==(cur>>2))n=cur}cur=n}else if(k==='enter'||k===' '){if(!$('go').hidden)$('go').click();else if(S.vis.includes(10)&&sel<0)marry(S),done();else if(cur>=0){keyed=true;tap({k:'slot',i:cur})}}else if(k==='d')pull();else if(k>='1'&&k<='9'){const l=labels[k-1];if(l&&has(S,'ask')&&!S.asked)tap({k:'ask',q:l[4]})}else if(k==='n'){if(!$('go').hidden)$('go').click()}else if(k==='b')openBook();else if(k==='m')setMute(!mute);else if(k==='w')$('bone').click();else if(k==='r'){if(S.vis.includes(10)){marry(S);done()}else if(sel>=0)tap({k:'back'})}else if(k==='escape'){sel=-1;bone=false;plate()}});

/* ---------- Grandma's book: every chain, the odd pairs, the family */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const pic=(id,px,cls)=>{const c=mk(px*dpr*1.16,px*dpr*(id[0]==='p'||id[0]==='g'?1.86:1.16)),q=c.getContext('2d'),i=art(id,id[0]==='p'||id[0]==='g'?px*1.7:px);q.imageSmoothingQuality='high';q.drawImage(i,0,0,c.width,c.height);c.style.width=px*1.16+'px';c.style.height=px*(id[0]==='p'||id[0]==='g'?1.86:1.16)+'px';if(cls)c.className=cls;return c};
const PAGES=16;let leaf=0;
const showBook=()=>{const C=$('card');C.innerHTML='';const b=el('div','book');C.append(b);const big=W>700&&H-top-low>560,room=Math.min(H-top-low-20,big?520:500),tiny=room<470,inner=Math.min(W-24,big?720:460)-28,grid=el('div','grid'),h=el('h2');b.style.width=Math.min(W-16,big?720:460)+'px';b.style.height=room+'px';
 const cell=(id,name,known,px)=>{const c=el('div','cell'+(known?'':' no'));c.append(known||id[0]==='k'||id[0]==='o'?(known?pic(id,px):dim(id,px)):el('div'));c.append(el('span','',known?name:'?'));return c};
 if(leaf<12){const n=MAX[leaf],cols=4;h.textContent=cap(two(leaf*10+1))+' and up';grid.style.gridTemplateColumns=`repeat(${cols},1fr)`;const px=Math.min(inner/cols-14,(room-150)/2-38,120);for(let l=1;l<=n;l++)grid.append(cell('k'+(leaf*10+l),nameOf(leaf*10+l),!!S.seen[leaf*10+l],px))}
 else if(leaf<14){const a=(leaf-12)*10;h.textContent='Odd pairs';grid.style.gridTemplateColumns=`repeat(${big?5:tiny?5:4},1fr)`;const cols=big||tiny?5:4,px=Math.min(inner/cols-12,(room-150)/(10/cols+.4|0||2)-44,110);for(let i=a;i<a+10;i++){const o=ODD[i],c=cell('o'+i,o[2],!!S.odd[i],px);if(!S.odd[i]&&(S.seen[o[0]]||S.seen[o[1]])){c.lastChild.textContent=(S.seen[o[0]]?nameOf(o[0]):'?')+' + '+(S.seen[o[1]]?nameOf(o[1]):'?')}grid.append(c)}}
 else if(leaf===14){h.textContent=`Who’s coming: ${S.in.length} of 15`;const cols=big?8:tiny?8:5;grid.style.gridTemplateColumns=`repeat(${cols},1fr)`;grid.classList.add('tight');const px=Math.min(inner/cols*.8,(room-(tiny?130:140))/Math.ceil(16/cols)/(tiny?2.05:2.35),62);[-1,...KIN.keys()].forEach(i=>{const k=i<0||S.in.includes(i),c=el('div','cell'+(k?'':' no'));c.append(k?pic(i<0?'g1':'p'+(i*2+1),px):dim('p'+i*2,px));if(!tiny)c.append(el('span','',k?(i<0?'Grandma':KIN[i].n.replace(/^(Great-uncle|Grandpa’s brother|Second cousin|Uncle|Cousin|Auntie|Aunt|Little) /,'')):'?'));grid.append(c)})}
 else{h.textContent='The small print';grid.className='facts';const L=has(S,'luck')?1:0;[['Rooms that are full',fullRooms(S)>8?'all 9':`${fullRooms(S)} of 9`],['Things put together',S.merges],['Longest clatter',S.best],['Given to the neighbors',S.gone],['Things seen',Object.keys(S.seen).filter(k=>good(+k)).length+' of 88'],['Odd pairs found',Object.keys(S.odd).length+' of 20']].forEach(([a,c])=>{const r=el('p');r.append(el('b','',c),el('span','',a));grid.append(r)});grid.append(el('p','fine',`The pictures on the drawer are what is in it. All of it comes out before the drawer is filled again. When you put two things together and something bigger is wanted, ${Math.round(WHOP[L]*100)} in 100 go too hard and skip a size, and at the latest the ${WHMAX[L]}th.`));if(S.fin>=3){const q=el('button','','Sunday again');q.onclick=()=>{shut();ending(1)};grid.append(q)}}
 const nav=el('nav'),p=el('button','ar','‹'),x=el('button','main','Close'),n=el('button','ar','›');p.setAttribute('aria-label','Page before');n.setAttribute('aria-label','Next page');p.onclick=()=>turn(-1);n.onclick=()=>turn(1);x.onclick=shut;nav.append(p,x,n);b.append(h,grid,nav)};
const dim=(id,px)=>{const c=pic(id,px),q=c.getContext('2d');q.globalCompositeOperation='source-in';q.fillStyle='rgba(31,90,69,.28)';q.fillRect(0,0,c.width,c.height);return c};
const openBook=()=>{if(stage)return;page=1;$('veil').hidden=false;SND.tap(63);showBook()},shut=()=>{page=null;$('veil').hidden=true;$('card').innerHTML=''},turn=d=>{leaf=(leaf+d+PAGES)%PAGES;SND.tap(62);showBook()};btn('bk',openBook);
{let x0=0,y0=0,on=false;const C=$('veil');C.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;on=true});C.addEventListener('click',e=>{if(e.target===C&&Math.hypot(e.clientX-x0,e.clientY-y0)<12)shut()});C.addEventListener('pointercancel',()=>{on=false});C.addEventListener('pointerup',e=>{if(on&&page&&Math.abs(e.clientX-x0)>46&&Math.abs(e.clientX-x0)>Math.abs(e.clientY-y0)*1.5)turn(e.clientX<x0?1:-1);on=false})}

/* ---------- it plays itself until the first press. None of it counts */
const demoOn=()=>{if(DM.on)return;DM.on=true;DM.S=S;S=fresh(20270);DM.t=1.5;DM.n=0;rebuild()};
const demoStep=()=>{if(!DM.on||paused||calm.matches)return;const a=advise();if(a&&sel>=0&&sel===a.j)[a.i,a.j]=[a.j,a.i];if(!a||S.put.length>=4||DM.n>70){S=fresh(20270+DM.n);DM.n=0;DM.t=1.4;rebuild();return}DM.n++;const p=whereIs(a);hand={x:p[0],y:p[1],t:now,fast:1};const t=a.k==='draw'?{k:'drawer'}:a.k==='put'?{k:'want',w:a.w}:a.k==='give'?{k:'vis',v:S.vis[0]}:a.k==='lou'?{k:'vis',v:S.vis[0]}:{k:'slot',i:sel===a.i?a.j:a.i};at(.3,()=>{if(DM.on)tap(t)});DM.t=a.k==='draw'?.56:a.k==='put'?1.3:sel===a.i?(S.merges<1?2.6:1.05):.62};
const demoOff=()=>{if(!DM.on)return;DM.on=false;S=DM.S;DM.S=null;hand=null;rebuild();if(S.fin===2)ending(0);if(!S.merges)for(const u in act){const a=act[u];a.sq=now+.02*a.i}save()};

/* ---------- keeping it */
const save=()=>{if(DM.on){return}try{localStorage.setItem(KEY,pack(S))}catch{}};
const load=()=>{let o=null;try{o=JSON.parse(localStorage.getItem(KEY)||'null');mute=localStorage.getItem(KEY+'-sound')==='off'}catch{}return o?mend(o):fresh()};
const pause=()=>{save();paused=true;drop();if(AC&&AC.state==='running')AC.suspend().catch(()=>{})},resume=()=>{paused=false;last=0;if(AC&&!mute)AC.resume().catch(()=>{})};
window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{document.hidden?pause():resume()});
const told=()=>{const R=real();return R.fin>=3?`Sunday dinner has been and gone. Now helping the neighbors: ${roomOf(R).n}, ${R.put.length} of ${roomOf(R).w.length} things.`:`In ${ROOM[Math.min(8,R.room)].n.toLowerCase()}, ${R.put.length} of ${ROOM[Math.min(8,R.room)].w.length} things are back. ${R.in.length} of 15 relatives have arrived.`},real=()=>DM.on?DM.S:S;

/* ---------- the loop */
let last=0,heavy=0,frames=0;
const handAt=()=>{if(!hand)return;const a=now-hand.t;if(hand.fast&&a>.7)return;const dn=hand.fast?clamp(Math.sin(clamp(a/.5,0,1)*Math.PI)*1.2,0,1):(Math.sin(a*4.4)+1)/2,z=Lx.s*1.05*Math.max(.85,1),x=hand.x+8*z,y=hand.y+8*z+ (1-dn)*14*z;g.save();g.translate(x,y);g.rotate(-.35);g.scale(z,z);if(dn>.8){g.strokeStyle='#fffaea';g.lineWidth=4;g.beginPath();g.arc(-2,-4,15,0,7);g.stroke()}g.lineJoin='round';const P=new Path2D('M-5 0C-5 -7 5 -7 5 0V16L21 20C27 22 27 28 26 34L23 47H2L-10 32C-14 27 -9 22 -5 25Z');g.strokeStyle=INK;g.lineWidth=5;g.stroke(P);g.fillStyle='#fffaea';g.fill(P);g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(5,16);g.lineTo(5,25);g.moveTo(12,18);g.lineTo(12,26);g.moveTo(19,20);g.lineTo(19,27);g.stroke();g.fillStyle=PAL.r;g.fillRect(1,45,24,6);g.restore()};
const draw1=dt=>{g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingQuality='high';if(stage){finale(now);dust(dt);return}if(!BG)BG=backdrop();const sh=shake>.2&&!calm.matches?shake:0;shake*=Math.pow(.002,dt);if(sh)g.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);scene(now);g.drawImage(BG,0,Lx.py,W,H-Lx.py+2);if(sh){g.fillStyle=INK}drawer(now);shelf(now);effects(dt);if(ghost){const a=now-ghost.t;if(a>.75)ghost=null;else folk(g,'p'+(ghost.v*2+(a>.4?1:0)),roomX(368),roomY(222),104*Lx.rs,{})}flights();dust(dt);
 if(!DM.on){const a=!S.done&&idle>2&&!page?advise():null;if(a&&!S.did[a.k]&&!Object.keys(act).some(u=>act[u].tw)&&!tasks.length){const p=whereIs(a);if(!hand||hand.fast||Math.hypot(hand.x-p[0],hand.y-p[1])>4)hand={x:p[0],y:p[1],t:now}}else hand=null}handAt();g.globalAlpha=1};
const frame=ts=>{requestAnimationFrame(frame);if(paused){last=0;return}const ms=last?ts-last:16;last=ts;const dt=Math.min(.05,ms/1000)*SPEED;now+=dt;idle+=dt;
 if(ms<200&&++frames>40){heavy+=(ms>27?1:-1.5);heavy=Math.max(0,heavy);if(heavy>70&&slow>.55){slow*=.8;heavy=0;frames=0;layout()}}
 while(tasks.length&&tasks[0][0]<=now)tasks.shift()[1]();if(!tasks.length)for(const u in act){const a=act[u];if(!a.tw&&(!S.sh[a.i]||S.sh[a.i].u!=u))delete act[u]}moveAll();cam=calm.matches?camTo:cam+(camTo-cam)*(1-Math.exp(-dt*4.2));if(Math.abs(cam-camTo)<.002)cam=camTo;talkOn();music(dt);
 if(downAt&&downAt.k&&downAt.k.k==='drawer'&&!S.done){pourT-=dt;if(pourT<=0){if(!holding)before=pack(S);holding=1;if(free(S).length)pull();pourT=.2}}
 if(idle>6&&!hint){const q=bestPair();hint=q||['',-1,-1]}
 if(DM.on&&!INFEED){DM.t-=dt;if(DM.t<=0)demoStep()}
 draw1(dt)};
let SPEED=1;const INFEED=document.documentElement.dataset.feed!==undefined;
S=load();layout();rebuild();setMute(mute);if(S.fin===2)ending(0);if(!INFEED&&!calm.matches&&!S.merges&&!S.room)demoOn();
window.addEventListener('resize',()=>{layout();if(page)showBook();if(stage){stage.pic=null;if(!$('go').hidden){$('go').hidden=true}}plate()});
requestAnimationFrame(frame);



/* own.js */
// Two Spoons Make a Ladle: what the feed needs to know (see shared/page.js). Everything is a tap or a hold, so a flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true,
 rest:()=>page?100:0,
 back:()=>resume(),
 tell:told,
 // it plays the first room, over and over in different ways. The first press brings the real shelves back
 show:{start(){demoOn()},step(){DM.t-=.05;if(DM.t<=0)demoStep()},end(){demoOff()}}
});

})();
