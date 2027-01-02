/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page access, seeded chance, steps of 1/60 s. */
const STEP=1/60;
/* everything that can be buried. id: name, plant, latin, worth, price of the packet, drinks, seconds a drink, stretch, habit, tags, a line for the book */
const KIND={},ORDER=[];
const base=(id,name,latin,val,price,D,T,st,habit,tags,line)=>{KIND[id]={id,name,latin,val,price,D,T,st,hab:[habit],tags:tags.split(' '),line,gen:0};ORDER.push(id)};
base('spoon','Teaspoon','Cochlear minimus',2,0,1,1.6,0,'many','shiny kitchen','Nobody has ever needed three.');
base('button','Button','Fibula perdita',4,8,1,2.6,0,'twos','round wear','Every shirt in town is missing one of these.');
base('sock','Sock','Pedalis solitarius',7,22,2,2.6,0,'thief','wear soft','Only ever grows the left one.');
base('bell','Bell','Tintinnabulum rusticum',12,45,2,3.4,0,'wake','rings shiny','Rings when it is ripe, and when it feels like it.');
base('duck','Rubber duck','Anas cummerbundia',16,80,2,4,1,'puddle','swims bird','You cannot give it too much water. It has been tried.');
base('umbrella','Umbrella','Pluvia negata',20,120,2,4.6,1,'shelter','rain','Opens indoors. Bad luck for the greenhouse.');
base('teapot','Teapot','Camellia sputans',24,160,3,3.6,1,'warm','kitchen pours','Best picked after about four minutes. Milk is extra.');
base('boot','Boot','Calceus lutosus',26,190,3,3.8,1,'guard','wear','Has a good kick. Pests know it.');
base('kipper','Kipper','Clupea horizontalis',28,230,2,5,1,'catnip','swims kitchen','Smoked on the vine. Every cat within a mile has noticed.');
base('letter','Letter','Epistola nondum',34,320,3,4.4,2,'caller','paper','Only opens when somebody is looking over the wall.');
base('candle','Candle','Cera timida',38,380,2,6,2,'shy','lights','Hates noise. Leans away from anything that rings.');
base('bulb','Light bulb','Bulbus literalis',42,450,3,5,2,'light','lights','The only bulb that comes up already switched on.');
base('glove','Glove','Manus gratis',46,520,3,5.2,2,'shake','wear soft','Shakes hands with whatever is next to it.');
base('scissors','Scissors','Forfex ipsa',50,600,3,5.4,2,'trim','shiny','Prunes itself. Prunes the neighbours too.');
base('mirror','Hand mirror','Ego florens',54,690,3,5.8,2,'copy','shiny','Will only bloom facing the door.');
base('watch','Pocket watch','Tempus fugitivum',62,1100,3,6,3,'quick','shiny round','Everything near it hurries up a bit.');
base('song','Half a song','Cantus interruptus',68,1500,3,6.4,3,'loud','rings paper','You will be humming it all day, up to the middle.');
base('key','Key','Clavis nescioquid',72,2000,3,6.6,3,'spare','shiny','Fits nothing you own. Opens everything nearby.');
base('glasses','Spectacles','Oculus alter',78,2600,3,7,3,'see','wear','Grows wherever you have just looked.');
base('moustache','Moustache','Labrum villosum',84,3300,2,9,3,'again','wear soft','Pick it, and it grows straight back.');
base('magnet','Magnet','Attractio fatalis',95,4200,4,6,4,'pull','shiny','Prices nearby are drawn upwards.');
base('balloon','Balloon','Inflatus temporarius',102,5400,3,8,4,'tall','flies round','The tallest thing in the bed. Lightning thinks so too.');
base('chair','Little chair','Sella expectans',110,6800,4,7,4,'sit','soft','Neighbours pay more when there is somewhere to sit.');
base('kite','Kite','Ventus domesticus',118,8500,3,8.6,4,'wind','flies paper','Sulks all week, then shoots up in a wind.');
/* what comes up between two neighbours. The clue is honest: it describes the two parents */
const CROSS={},cross=(id,a,b,name,latin,tags,clue,line)=>{const A=KIND[a],B=KIND[b],gen=1+Math.max(A.gen,B.gen);KIND[id]={id,name,latin,val:Math.round((A.val+B.val)*(gen>1?1.5:1.9)),price:0,D:Math.min(5,Math.max(A.D,B.D)+1),T:Math.round((A.T+B.T)*.55*10)/10,st:Math.max(A.st,B.st),hab:[...new Set([...A.hab,...B.hab])],tags:tags.split(' '),line,clue,of:[a,b],gen};CROSS[a+'+'+b]=CROSS[b+'+'+a]=id;ORDER.push(id)};
cross('puppet','button','sock','Sock puppet','Pedalis loquax','wear soft','It needs a warm foot and two eyes.','Has opinions about your other socks.');
cross('gong','spoon','bell','Dinner gong','Cochlear clamans','rings kitchen','Stir something that rings.','The peas come running.');
cross('shoehorn','spoon','boot','Shoehorn','Cochlear pedestre','shiny wear','A thing for scooping, a thing for feet.','A spoon that found its calling.');
cross('can','teapot','umbrella','Watering can','Camellia pluvialis','pours rain','One pours. One is all about rain.','Waters itself, smugly.');
cross('cosy','teapot','sock','Tea cosy','Camellia vestita','kitchen soft','A hot pot in something woolly.','Knitted by nobody. Fits everything.');
cross('jelly','umbrella','kipper','Jellyfish','Pluvia maritima','swims rain','It opens like a brolly and it swims.','Mostly sleeve.');
cross('horn','bell','duck','Bicycle horn','Anas tintinnans','rings','It rings. It quacks. It wants you to move.','Honks at slugs. Slugs do not care.');
cross('seal','candle','letter','Love letter','Epistola ardens','paper','Hot wax on something folded.','Smells of roses and one spelling mistake.');
cross('phone','letter','bell','Telephone','Epistola tintinnans','rings','A message, and it rings.','It is for you. It is always for you.');
cross('shade','bulb','umbrella','Lampshade','Bulbus pudicus','lights','A bright idea under a brolly.','Life of the party after ten.');
cross('glow','bulb','sock','Glow-worm','Pedalis lucens','lights soft','Something long and woolly, switched on.','Reads under the covers.');
cross('angler','bulb','kipper','Lantern fish','Clupea profunda','swims lights','It swims with the light on.','Looks fierce. Is only lost.');
cross('crab','scissors','glove','Crab','Forfex manualis','swims','A hand that snips.','Shakes hands once.');
cross('dolls','scissors','letter','Paper dolls','Epistola familiaris','paper','Snip something folded.','They hold hands. They will not say why.');
cross('disco','bulb','mirror','Glitter ball','Ego nocturnus','lights shiny round','A light that loves its own reflection.','The beetles have asked for something slower.');
cross('swan','mirror','duck','Swan','Anas gloriosa','swims bird','What a bath toy hopes to see.','Never mentions its childhood.');
cross('alarm','bell','watch','Alarm clock','Tempus molestum','rings','It knows the time and it rings.','Goes off at seven. Nobody asked.');
cross('kettle','teapot','song','Whistling kettle','Camellia cantans','rings kitchen','A pot with half a tune.','Knows the first half of everything.');
cross('taps','boot','song','Tap shoes','Calceus saltans','wear rings','Put a tune on your feet.','Keeps the worms up.');
cross('musicbox','key','song','Music box','Cantus clavis','rings','Wind up a tune.','Finishes the song, very slowly.');
cross('tin','key','kipper','Tin of fish','Clupea clausa','swims kitchen shiny','A fish that must be unlocked.','Thirty relatives, one room.');
cross('owl','glasses','duck','Owl','Anas sapiens','bird','A bird that reads.','It is not wise. It just cannot see you.');
cross('scope','glasses','mirror','Telescope','Oculus longus','shiny','One helps you see. One is polished glass.','Points at next door.');
cross('disguise','glasses','moustache','Clever disguise','Nemo incognitus','wear','What spies wear on their faces.','That is not a plant. That is a Mr Smith.');
cross('catfish','moustache','kipper','Catfish','Clupea barbata','swims','A fish that has stopped shaving.','Tells every worm he is a dolphin.');
cross('applause','glove','song','Round of applause','Manus plaudens','rings','Hands that liked the tune.','Claps when you leave. Claps when you come back.');
cross('compass','magnet','watch','Compass','Attractio polaris','shiny round','A round face, and it feels a pull.','Always knows where the biscuits are.');
cross('shoe','magnet','boot','Horseshoe','Attractio equina','shiny','It is bent and it sticks. It goes on a foot.','Three more and you have a horse.');
cross('bagpipe','balloon','song','Bagpipes','Inflatus lamentans','rings','A bag of air with a tune in it.','Best enjoyed from the next garden.');
cross('puffer','balloon','kipper','Puffer fish','Clupea inflata','swims round','Blow up a fish.','Has just heard the price.');
cross('ship','balloon','chair','Armchair airship','Sella volans','flies','Take a seat. Take off.','Travel, for people who hate getting up.');
cross('lantern','candle','kite','Sky lantern','Ventus ardens','flies lights','A small flame on a windy day.','Goes up at dusk. Comes down in Belgium.');
cross('airmail','kite','letter','Airmail','Epistola volans','flies paper','Send a message on the wind.','Arrives before you have thought of it.');
cross('timer','chair','watch','Time machine','Sella heri','shiny','Sit down. Wind it back.','Goes forward at one minute a minute.');
cross('cloud','can','jelly','Rain cloud','Pluvia privata','rain flies','A can that waters, a jelly that drifts.','Follows one person around for life.');
cross('dancer','musicbox','taps','Ballerina','Cantus en pointe','rings','A box with a tune, shoes with a beat.','One leg. Has never explained the other.');
cross('rumour','dolls','phone','Rumour','Fama volat','paper rings','Paper people, and one telephone.','You did not hear it from this plant.');
cross('engine','kettle','alarm','Steam engine','Camellia celeris','rings','Steam, a whistle, and never late.','Runs on tea.');
cross('planet','scope','disco','Pocket planet','Orbis parvus','round lights','Look far away at something that glitters.','Somebody on it is looking back.');
cross('band','bagpipe','applause','One-man band','Inflatus solus','rings','All that air, all that clapping.','The other members left. There were none.');
cross('tuesday','timer','compass','Last Tuesday','Dies Martis prior','round','Go back in time, and know the way.','Still warm. It was a good one.');
KIND.box={id:'box',name:'The locked box',latin:'Arca clausa',val:0,price:0,D:5,T:9,st:4,hab:[],tags:[],line:'',gen:0};
for(const k in KIND)KIND[k].has=Object.fromEntries(KIND[k].hab.map(h=>[h,1]));
const HABIT={many:'Sold in bunches of three.',twos:'Comes up double, one time in two.',thief:'Sips its neighbours’ water.',wake:'When ripe, it hurries its neighbours.',puddle:'Too much water is just right.',shelter:'Keeps the weather off its neighbours.',warm:'Keeps the frost off its neighbours.',guard:'Pests leave its neighbours alone.',catnip:'The cat comes and naps by it.',caller:'Opens only for a visitor.',shy:'Grows slowly next to noise.',light:'Lights up the shade around it.',shake:'Crosses form faster.',trim:'Its neighbours need one drink less.',copy:'Copies a neighbour’s weather mark.',quick:'Its neighbours grow faster.',loud:'Noisy. The magpie keeps away.',spare:'Pick it, and its neighbours jump ahead.',see:'Its neighbours are easier to water.',again:'Grows back once after picking.',pull:'Its neighbours are worth a quarter more.',tall:'Lightning likes it.',sit:'Neighbours pay half as much again.',wind:'Shoots up in the wind.'};
const TAG={shiny:'shiny',kitchen:'for the kitchen',round:'round',wear:'to wear',soft:'soft',rings:'noisy',swims:'that swims',rain:'for the rain',pours:'that pours',paper:'made of paper',lights:'that lights up',flies:'that flies',bird:'like a bird'};
/* the bed: five stretches */
const PLACE=[
 {id:'wall',name:'The dry wall',n:5,rule:'Warm bricks. Frost never bites here.'},
 {id:'tap',name:'Under the tap',n:5,rule:'The tap drips. The ground gets wet by itself.'},
 {id:'shade',name:'The shady end',n:5,rule:'Slow in the dark, but everything comes up twice.'},
 {id:'heap',name:'The compost',n:5,rule:'Very fast, worth more, and fussy about water.'},
 {id:'gate',name:'The far gate',n:6,rule:'The breeze carries. Plants cross over a gap.'}];
const FIRST=[],HOME=[];PLACE.forEach((p,i)=>{FIRST.push(HOME.length);for(let k=0;k<p.n;k++)HOME.push(i)});
const BOX=HOME.length;HOME.push(4);const BLUE=BOX+1,BLUEN=8;for(let i=0;i<BLUEN;i++)HOME.push(5);const SPOTS=HOME.length;
const SKY=['clear','rain','wind','fog','frost','storm'];
const MARK={rain:{name:'Dripping',m:1.5},wind:{name:'Twirled',m:1.6},fog:{name:'Ghostly',m:1.8},frost:{name:'Frosted',m:2},storm:{name:'Struck',m:3}};
const PRIZE=2,GIANT=4,GIANTODDS=24,GIANTSURE=40;
const TOOL=[
 {id:'spout',name:'Long spout',price:60,line:'The right spot is wider.'},
 {id:'gloves',name:'Long gloves',price:140,line:'Pick one, and the same kind beside it comes too.'},
 {id:'notes',name:'Courting notes',price:260,line:'Hearts on things that would like a neighbour in view.'},
 {id:'bee',name:'Bee hotel',price:520,line:'Crosses form much faster.'},
 {id:'vane',name:'Weathercock',price:1400,line:'Tap the weather to change it.'},
 {id:'pocket',name:'Deeper pockets',price:3200,line:'One more seed in every pod.'},
 {id:'rose',name:'Wide rose',price:6000,line:'Waters the plants on both sides as well.'},
 {id:'fork',name:'Brass fork',price:9500,line:'Lightning strikes the plant you touched last.'}];
/* the people over the wall. Five orders each; the fifth gives a piece of the label and opens the next stretch */
const WHO=[
 {id:'crumb',name:'Mrs Crumb',asks:[{k:'spoon',say:'My tea won’t stir itself.'},{k:'button',say:'I’ve popped one, dear.'},{k:'sock',say:'Just the one. Don’t ask.'},{k:'puppet',say:'Somebody to talk to.'},{k:'gong',say:'Dinner needs announcing!'}],bye:'I found this in the coal. It’s got writing on.'},
 {id:'drip',name:'Mr Drip',asks:[{k:'duck',say:'For work. I’m a plumber.'},{k:'umbrella',say:'It’s only wet where I stand.'},{k:'can',say:'A tap you can carry!'},{k:'boot',pz:1,say:'A perfect boot. For a perfect puddle.'},{k:'jelly',say:'Something for the bath.'}],bye:'This was blocking your drain. Paper, with ink on.'},
 {id:'twins',name:'The Glooms',asks:[{k:'candle',say:'We have run out of dark.'},{k:'seal',say:'It’s for a ghost.'},{tr:'fog',say:'Anything. But ghostly.'},{k:'crab',say:'We want a pet that hates us.'},{k:'phone',say:'So the ghost can ring back.'}],bye:'A ghost was using this as a bookmark.'},
 {id:'prof',name:'Professor Loam',asks:[{k:'watch',say:'I have been late since spring.'},{k:'alarm',say:'Now I am asleep since spring.'},{k:'kettle',say:'Tea, but with warning.'},{k:'catfish',say:'A colleague, in a sense.'},{k:'engine',say:'For my beard. Never mind why.'}],bye:'It was in my beard! With a small bird.'},
 {id:'cap',name:'Captain Binns',asks:[{k:'magnet',say:'My anchor has gone off me.'},{k:'compass',say:'Lost. In my own kitchen.'},{tr:'wind',k:'kite',say:'A twirly one. For signals.'},{k:'timer',say:'I’d like that lunch again.'},{k:'tuesday',say:'I was happy then.'}],bye:'Last piece! It blew in under the gate.'}];
/* chance, always from the save, so nothing changes by loading again */
const rnd=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pickOf=(S,a)=>a[Math.floor(rnd(S)*a.length)];
const fresh=(seed=1)=>({v:1,r:seed|0,cash:0,own:['spoon'],hand:'spoon',recent:['spoon'],seeds:{},known:{},seen:{},tools:{},spot:Array.from({length:SPOTS},()=>null),pod:{},open:1,label:0,ask:[null,null,null,null,null],step:[0,0,0,0,0],gap:[0,9,9,9,9],sky:'clear',next:'rain',skyT:70,bag:[],pest:null,pestT:50,at:2,last:2,giant:0,picks:0,served:0,made:0,prize:0,box:0,end:0,blue:{},side:0,t:0,flash:0,strike:0,first:1,mute:false,ev:[]});
const say=(S,e,o)=>S.ev.push({e,...o});
const homeOf=i=>PLACE[HOME[i]]||{id:'blue'},isOpen=(S,i)=>i===BOX?S.box>0:HOME[i]===5?S.end>1:HOME[i]<S.open;
const beside=i=>[i-1,i+1].filter(j=>j>=0&&j<SPOTS&&(HOME[j]===5)===(HOME[i]===5)&&j!==BOX&&i!==BOX);
const by=(S,i,h,ripe)=>beside(i).some(j=>{const p=S.spot[j];return p&&KIND[p.k].has[h]&&(!ripe||p.ph==='ripe')});
const need=(S,i)=>{const p=S.spot[i],k=KIND[p.k];return Math.max(1,k.D-(p.k!=='box'&&by(S,i,'trim')?1:0))};
/* how deep the thing lies, and how far off is still right */
const deep=(k,n=0)=>k==='box'?[.6,.84,.52,.9,.72][n%5]:k==='spoon'?.6:.55+((k.length*7+k.charCodeAt(0)*3+n*5)%9)*.036;
const width=(S,i)=>{const h=homeOf(i).id;return .085*(h==='heap'?.66:1)*(by(S,i,'see')?1.5:1)*(S.tools.spout?1.35:1)*(S.first?1.7:1)*(HOME[i]===5?1.1:1)};
const POUR=.62,OVER=1.18;
/* in the second bed everything they have ever grown is free to bury */
const mine=(S,k)=>S.own.includes(k)||S.seeds[k]>0||(S.side===1&&S.known[k]>0);
const canPlant=(S,i,k=S.hand)=>isOpen(S,i)&&!S.spot[i]&&!(S.pest&&S.pest.t==='cat'&&S.pest.i===i&&S.pest.st==='nap'&&!S.pest.soft)&&(i===BOX?k==='box'&&S.box===1:k!=='box'&&mine(S,k));
const newPlant=(S,k)=>({k,n:0,p:0,ph:'thirst',wet:0,pours:0,marks:[],tr:'',big:0,pz:0,sd:Math.floor(rnd(S)*1e6),mate:{},again:0,puddle:0,age:0});
const plant=(S,i,k=S.hand)=>{if(!canPlant(S,i,k))return false;const free=S.own.includes(k)||k==='box'||(HOME[i]===5&&S.known[k]);if(!free){S.seeds[k]--;if(!S.seeds[k])delete S.seeds[k]}S.spot[i]=newPlant(S,k);S.last=i;if(k==='box')S.box=2;say(S,'plant',{i,k});if(!free&&!S.seeds[k]&&S.hand===k){S.recent=S.recent.filter(x=>x!==k);S.hand=S.recent[0]||'spoon'}lean(S,i);return true};
const hold=(S,k)=>{if(k!=='box'&&!mine(S,k))return false;S.hand=k;S.recent=[k,...S.recent.filter(x=>x!==k&&(mine(S,x)))].slice(0,12);return true};
/* who could cross with whom from here */
const reach=(S,i)=>{const o=beside(i);if(HOME[i]===4)for(const j of[i-2,i+2])if(j>=0&&HOME[j]===4&&j!==BOX&&i!==BOX)o.push(j);return o};
const childOf=(S,i,j)=>{const a=S.spot[i],b=S.spot[j];if(!a||!b)return null;if(HOME[i]===5)return a.k===b.k&&!S.blue[a.k]?a.k:null;return CROSS[a.k+'+'+b.k]||null};
const pairs=(S,i)=>reach(S,i).filter(j=>childOf(S,i,j));
const lean=(S,i)=>{for(const j of pairs(S,i))say(S,'lean',{i,j})};
/* water: start and stop. A pour let go in the right place is judged; one taken away by a swipe only waits */
const pour=(S,i)=>{const p=S.spot[i];if(!p||p.ph!=='thirst')return false;if(!p.held){p.held=1;if(!p.wait)p.pours++;p.wait=0;p.from=p.wet}S.last=i;return true};
const waitPour=(S,i,undo)=>{const p=S.spot[i];if(!p||!p.held)return;p.held=0;for(const q of[p,...beside(i).map(j=>S.spot[j]).filter(q=>q&&q.rose)]){q.rose=0;if(undo){q.wet=q.from||0;q.pours=Math.max(0,q.pours-1);q.wait=0}else q.wait=1}};
const stop=(S,i)=>{const p=S.spot[i];if(!p||!p.held)return null;p.held=0;return judge(S,i)};
const judge=(S,i)=>{const p=S.spot[i],w=width(S,i),d=p.wet-deep(p.k,p.n);let m;
 if(d<-2*w){say(S,'under',{i});return'under'}
 if(Math.abs(d)<=w)m=p.pours<2?2:1;else m=d>2.2*w?0:1;if(m<2&&d>w&&KIND[p.k].has.puddle)m=2;
 p.marks.push(m);p.ph='grow';p.p=0;p.pours=0;p.wait=0;p.puddle=d>2.2*w?1:0;S.first=0;say(S,'drink',{i,m,n:p.n});return m};
const noisy=k=>KIND[k].has.loud||KIND[k].has.wake;
const speed=(S,i)=>{const p=S.spot[i],k=KIND[p.k],h=homeOf(i).id,H=k.has;let v=1/k.T;
 if(p.k==='box')return v;
 if(h==='shade'&&!H.light&&!by(S,i,'light'))v*=.62;if(h==='heap')v*=1.9;
 if(HOME[i]!==5){if(S.sky==='frost'&&h!=='wall'&&!H.warm&&!by(S,i,'warm'))v*=.6;if(H.wind&&(S.sky==='wind'))v*=3.5;
  if(H.caller&&p.n===need(S,i)-1&&!S.ask[HOME[i]])v*=.08}
 if(by(S,i,'quick'))v*=1.35;if(by(S,i,'wake',1))v*=1.25;if(H.shy&&beside(i).some(j=>S.spot[j]&&noisy(S.spot[j].k)))v*=.5;
 const c=S.pest;if(c&&c.t==='cat'&&c.soft&&Math.abs(c.i-i)<2)v*=1.5;if(p.marks[p.marks.length-1]===0)v*=.6;return v};
const ripen=(S,i)=>{const p=S.spot[i],k=KIND[p.k];p.ph='ripe';p.p=1;p.wet=0;p.puddle=0;p.age=0;if(p.k==='box'){say(S,'boxripe',{i});return}
 p.pz=p.marks.length&&p.marks.every(m=>m===2)?1:0;
 if(HOME[i]!==5){const sh=beside(i).some(j=>S.spot[j]&&KIND[S.spot[j].k].has.shelter);if(!p.tr&&!sh&&MARK[S.sky]&&S.sky!=='storm')p.tr=S.sky;
  if(k.has.copy&&!p.tr){const j=beside(i).find(j=>S.spot[j]&&S.spot[j].tr);if(j!==undefined)p.tr=S.spot[j].tr}
  if(S.picks>6){S.giant++;if(rnd(S)<1/GIANTODDS||S.giant>=GIANTSURE){p.big=1;S.giant=0}}}
 say(S,'ripe',{i,k:p.k,tr:p.tr,big:p.big,pz:p.pz})};
const worth=(S,i)=>{const p=S.spot[i],k=KIND[p.k],h=homeOf(i).id;let v=k.val;if(p.tr)v*=MARK[p.tr].m;if(p.pz)v*=PRIZE;if(p.big)v*=GIANT;if(h==='heap')v*=1.5;if(by(S,i,'pull'))v*=1.25;return Math.max(1,Math.round(v))};
const fits=(o,p)=>o&&o.got<o.n&&(!o.k||o.k===p.k)&&(!o.tag||KIND[p.k].tags.includes(o.tag))&&(!o.tr||p.tr===o.tr)&&(!o.pz||p.pz);
const pick=(S,i,chain)=>{const p=S.spot[i];if(!p||p.ph!=='ripe')return false;if(p.k==='box'){if(S.box===2){S.box=3;S.end=1;say(S,'ending',{})}return true}
 const k=KIND[p.k],h=homeOf(i).id,isNew=!S.known[p.k],n=(h==='shade'?2:1)*(k.has.twos&&rnd(S)<.5?2:1),v=worth(S,i);S.known[p.k]=(S.known[p.k]||0)+1;S.picks++;if(p.pz)S.prize++;S.seen[p.k]=(S.seen[p.k]||0)|(p.tr?1<<SKY.indexOf(p.tr):0)|(p.pz?64:0)|(p.big?128:0);
 let to=-1;if(HOME[i]!==5){const near=[0,1,2,3,4].sort((a,b)=>Math.abs(a-HOME[i])-Math.abs(b-HOME[i]));to=near.find(w=>fits(S.ask[w],p));if(to===undefined)to=-1}
 const left=to>=0?n-1:n,pay=v*left;S.cash+=pay;say(S,'pick',{i,k:p.k,n,v:pay,to,isNew,tr:p.tr,pz:p.pz,big:p.big});
 if(to>=0)serve(S,to,v);
 if(k.has.again&&!p.again){p.again=1;p.ph='grow';p.p=.25;p.n=Math.max(0,need(S,i)-1);p.tr='';p.big=0;p.mate={};p.marks=[p.pz?2:1]}
 else S.spot[i]=null;
 if(k.has.spare)for(const j of beside(i)){const q=S.spot[j];if(q&&q.ph==='grow'){q.p=1;say(S,'spare',{i:j})}}
 if(S.tools.gloves&&!chain){for(const s of[-1,1])for(let j=i+s;j>=0&&j<SPOTS&&S.spot[j]&&S.spot[j].k===p.k&&S.spot[j].ph==='ripe'&&(HOME[j]===5)===(HOME[i]===5);j+=s)pick(S,j,1)}
 return true};
const serve=(S,w,v)=>{const o=S.ask[w];o.got++;if(o.got<o.n)return;const h=[];PLACE[w]&&S.spot.forEach((p,i)=>HOME[i]===w&&p&&p.ph==='ripe'&&KIND[p.k].has.sit&&h.push(i));const pay=Math.round(o.pay*(h.length?1.5:1));S.cash+=pay;S.served++;S.ask[w]=null;S.gap[w]=5;let gift='';
 if(o.story){S.step[w]++;if(S.step[w]===WHO[w].asks.length){S.label|=1<<w;if(w<4){S.open=Math.max(S.open,w+2);S.gap[w+1]=1.5}say(S,'label',{w});if(S.label===31){S.box=1;say(S,'boxready',{})}}}
 else if(rnd(S)<.3){const c=ORDER.filter(k=>KIND[k].gen&&S.known[k]);if(c.length){gift=pickOf(S,c);S.seeds[gift]=Math.min(9,(S.seeds[gift]||0)+1);tuck(S,gift)}}
 say(S,'served',{w,pay,story:o.story,gift})};
const tuck=(S,k)=>{if(!S.recent.includes(k))S.recent.splice(1,0,k);S.recent=S.recent.slice(0,12)};
/* the pod between two ripe neighbours */
const edge=(i,j)=>Math.min(i,j)+'-'+Math.max(i,j),ends=e=>e.split('-').map(Number);
const podTime=(S,i,j)=>{const q=p=>p.marks.length?p.marks.reduce((a,b)=>a+b,0)/p.marks.length/2:.5,a=S.spot[i],b=S.spot[j];let t=13-9*(q(a)+q(b))/2;if(KIND[a.k].has.shake||KIND[b.k].has.shake)t/=1.6;if(S.tools.bee)t/=1.7;return t};
const takePod=(S,e)=>{const o=S.pod[e];if(!o||o.f<1)return false;const [i,j]=ends(e);delete S.pod[e];if(HOME[i]===5){S.blue[o.k]=1;say(S,'print',{i,j,k:o.k,n:Object.keys(S.blue).length});return true}
 const n=2+(HOME[i]===2?1:0)+(S.tools.pocket?1:0);S.seeds[o.k]=Math.min(9,(S.seeds[o.k]||0)+n);S.made++;hold(S,o.k);say(S,'pod',{i,j,k:o.k,n,isNew:!S.known[o.k]});return true};
/* shopping. Packets are for ever */
const shelf=S=>ORDER.filter(k=>!KIND[k].gen&&!S.own.includes(k)&&KIND[k].st<S.open);
const buy=(S,k)=>{const o=KIND[k];if(!o||S.own.includes(k)||o.gen||o.st>=S.open||S.cash<o.price)return false;S.cash-=o.price;S.own.push(k);hold(S,k);say(S,'buy',{k});return true};
const getTool=(S,id)=>{const t=TOOL.find(t=>t.id===id);if(!t||S.tools[id]||S.cash<t.price)return false;S.cash-=t.price;S.tools[id]=1;say(S,'tool',{id});return true};
const turnSky=S=>{if(!S.tools.vane||S.open<2)return false;S.skyT=0;return true};
/* what a neighbour wants next */
const makeable=S=>ORDER.filter(k=>KIND[k].gen&&KIND[k].of.every(q=>S.own.includes(q)||S.known[q]));
const newAsk=(S,w)=>{const s=S.step[w];if(s<WHO[w].asks.length){const a=WHO[w].asks[s],v=a.k?KIND[a.k].val:40;return{...a,n:1,got:0,story:1,pay:Math.round(v*(KIND[a.k]?.gen?2.2:2.6))+3}}
 const mk=makeable(S),un=mk.filter(k=>!S.known[k]),r=rnd(S),last=S.lastAsk;let o;
 if(un.length&&r<.5)o={k:pickOf(S,un),m:2.6};else if(r<.72)o={k:pickOf(S,mk.length&&rnd(S)<.6?mk:S.own.slice(-6)),n:1+(rnd(S)<.4),m:2.2};
 else if(r<.86){const t=Object.keys(TAG).filter(t=>S.own.some(k=>KIND[k].tags.includes(t)));o={tag:pickOf(S,t),tr:rnd(S)<.5?pickOf(S,['rain','wind','fog','frost'].filter((s,i)=>i<=S.open)):'',m:2.6}}
 else o={k:pickOf(S,S.own.slice(-8)),pz:1,m:2.4};
 if(o.k&&o.k===last)o.k=pickOf(S,S.own);S.lastAsk=o.k;const v=o.k?KIND[o.k].val:Math.max(...S.own.map(k=>KIND[k].val))*.8;return{k:o.k,tag:o.tag,tr:o.tr||'',pz:o.pz||0,n:o.n||1,got:0,pay:Math.round(v*(o.n||1)*o.m*(o.tr?1.4:1)*(o.pz?1.4:1))}};
const swapAsk=(S,w)=>{const o=S.ask[w];if(!o||o.story)return false;S.ask[w]=null;S.gap[w]=1.2;return true};
/* visitors that are not neighbours */
const PESTS=['snail','magpie','cat','mole'];
const callPest=(S,t)=>{const a=S.at,h=HOME[a];if(h===5)return;const near=[];for(let i=0;i<BOX;i++)if(HOME[i]===h&&isOpen(S,i))near.push(i);const safe=i=>by(S,i,'guard')||(S.spot[i]&&KIND[S.spot[i].k].has.guard);let c;
 if(t==='snail')c=near.filter(i=>S.spot[i]&&!safe(i)&&S.spot[i].ph!=='ripe');
 if(t==='magpie')c=near.filter(i=>S.spot[i]&&S.spot[i].ph==='ripe'&&!safe(i)&&KIND[S.spot[i].k].tags.includes('shiny')&&!beside(i).some(j=>S.spot[j]&&KIND[S.spot[j].k].has.loud));
 if(t==='cat'){const n=near.filter(i=>S.spot[i]&&KIND[S.spot[i].k].has.catnip);if(n.length){S.pest={t,i:pickOf(S,n),st:'come',tm:0,soft:1};say(S,'pest',{t});return true}c=near.filter(i=>!S.spot[i]);if(c.length<2)c=[]}
 if(t==='mole')c=near.filter(i=>!S.spot[i]&&S.spot[i-1]&&S.spot[i+1]&&HOME[i-1]===h&&HOME[i+1]===h&&!safe(i-1)&&!safe(i+1)&&S.spot[i-1].k!==S.spot[i+1].k&&!S.spot[i-1].held&&!S.spot[i+1].held);
 if(!c||!c.length)return false;S.pest={t,i:pickOf(S,c),st:'come',tm:0,dir:rnd(S)<.5?-1:1};say(S,'pest',{t});return true};
const tip=S=>Math.max(3,Math.round(S.own.reduce((m,k)=>Math.max(m,KIND[k].val),2)*1.5));
const shoo=S=>{const c=S.pest;if(!c||c.st==='go')return false;
 if(c.t==='cat'){if(c.soft){say(S,'purr',{});return true}const o=[];for(let i=FIRST[HOME[c.i]];i<BOX&&HOME[i]===HOME[c.i];i++)if(!S.spot[i]&&i!==c.i)o.push(i);if(++c.n>2||!o.length){c.st='go';c.tm=0}else{c.i=pickOf(S,o);c.st='come';c.tm=0}c.n=c.n||1;say(S,'shoo',{t:'cat',v:0});return true}
 const v=tip(S)*(c.t==='magpie'?2:1);S.cash+=v;c.st='go';c.tm=0;c.paid=1;say(S,'shoo',{t:c.t,v});return true};
const pestStep=(S,dt)=>{const c=S.pest;c.tm+=dt;const p=S.spot[c.i];
 if(c.st==='come'&&c.tm>({snail:4,magpie:1.2,cat:2.4,mole:1}[c.t])){c.st=c.t==='cat'?'nap':'act';c.tm=0}
 else if(c.st==='act'){
  if(c.t==='snail'){if(p&&p.wet>0&&!p.held)p.wet=Math.max(0,p.wet-dt*.12);if(c.tm>10||!p){c.st='go';c.tm=0}}
  if(c.t==='magpie'){if(!p||p.ph!=='ripe'){c.st='go';c.tm=0}else if(c.tm>5){const v=worth(S,c.i);S.spot[c.i]=null;const cr=ORDER.filter(k=>KIND[k].gen&&S.known[k]);let k='';if(cr.length){k=pickOf(S,cr);S.seeds[k]=Math.min(9,(S.seeds[k]||0)+2);tuck(S,k)}else S.cash+=v;c.st='go';c.tm=0;c.took=1;say(S,'swap',{i:c.i,k,v:k?0:v})}}
  if(c.t==='mole'&&c.tm>4.5){const a=c.i-1,b=c.i+1,A=S.spot[a],B=S.spot[b];if(A&&B&&!A.held&&!B.held){S.spot[a]=B;S.spot[b]=A;A.mate={};B.mate={};for(const e in S.pod)if(ends(e).some(q=>q===a||q===b)&&S.pod[e].f<1)delete S.pod[e];say(S,'dug',{a,b});lean(S,a);lean(S,b)}c.st='go';c.tm=0}}
 else if(c.st==='nap'){if(c.tm>(c.soft?40:22)||(c.soft&&!p)){c.st='go';c.tm=0}}
 else if(c.st==='go'&&c.tm>3){S.pest=null;S.pestT=38+rnd(S)*30}};
const nextSky=S=>{if(!S.bag.length){S.bag=['rain','wind','fog','frost','storm'].filter((s,i)=>i<=S.open);for(let i=S.bag.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[S.bag[i],S.bag[j]]=[S.bag[j],S.bag[i]]}}return S.bag.pop()};
const step=S=>{const dt=STEP;S.t+=dt;
 /* the sky */
 if(S.open>1&&S.side===0){S.skyT-=dt;if(S.skyT<=0){const was=S.sky;S.sky=S.next;S.next=S.sky==='clear'||S.tools.vane?nextSky(S):'clear';if(S.next===S.sky)S.next=nextSky(S);S.skyT=S.sky==='clear'?22:42;S.strike=S.sky==='storm'?7:0;say(S,'sky',{was,now:S.sky})}
  if(S.sky==='storm'){S.strike-=dt;if(S.strike<=0){S.strike=11;let bi=-1,bh=0;const h=HOME[S.at];S.spot.forEach((p,i)=>{if(!p||HOME[i]===5||i===BOX||p.tr==='storm'||p.n+p.p<.5)return;const c=S.tools.fork?(i===S.last?1e3:1):0;const v=tallOf(p,S,i)*(HOME[i]===h?1:.2)+c;if(v>bh){bh=v;bi=i}});if(bi>=0){S.spot[bi].tr='storm';say(S,'strike',{i:bi})}else say(S,'strike',{i:-1})}}}
 for(const o of S.ask)if(o)o.t=(o.t||0)+dt;
 for(let w=0;w<5;w++)if(!S.ask[w]&&w<S.open&&(w>0||S.picks>0)){S.gap[w]-=dt;if(S.gap[w]<=0){S.ask[w]=newAsk(S,w);say(S,'ask',{w})}}
 for(let i=0;i<SPOTS;i++){const p=S.spot[i];if(!p)continue;p.age+=dt;const h=homeOf(i).id;
  if(p.ph==='thirst'){
   if(p.held){const o=p.wet;p.wet+=dt*POUR*(p.k==='box'?.6:1);if(S.tools.rose&&p.k!=='box')for(const j of beside(i)){const q=S.spot[j];if(q&&q.ph==='thirst'&&!q.held){if(!q.rose){q.rose=1;q.from=q.wet;if(!q.wait)q.pours++;q.wait=0}q.wet=Math.max(q.wet,Math.min(deep(q.k,q.n),q.wet+dt*POUR))}}if(p.wet>=OVER){p.wet=OVER;p.held=0;judge(S,i);say(S,'full',{i})}}
   else if(p.rose&&beside(i).some(j=>S.spot[j]&&S.spot[j].held&&S.spot[j].k!=='box')){/* still being watered from next door */}
   else{if(p.rose){p.rose=0;if(p.wet>deep(p.k,p.n)-2*width(S,i))judge(S,i);continue}
    const d=deep(p.k,p.n);
    if(h==='tap'){/* a pour that waits is only topped up to where it should be */if(!p.wait||p.wet<d)p.wet=p.wait?Math.min(d,p.wet+dt*.075):p.wet+dt*.075;if(p.wet>d+width(S,i)*2.6&&!p.wait){p.pours=1;judge(S,i);continue}}
    else if(S.sky==='rain'&&HOME[i]!==5&&i!==BOX){if(p.wet<d)p.wet=Math.min(d,p.wet+dt*.11);else{p.pours=2;judge(S,i);continue}}
    else if(!p.wait)p.wet=Math.max(0,p.wet-dt*(by(S,i,'thief')?.06:.02)*(S.sky==='wind'?1.6:1));
   }}
  else if(p.ph==='grow'){p.wet=Math.max(0,p.wet-dt*.5);p.p+=dt*speed(S,i);if(p.p>=1){p.n++;p.p=0;if(p.n>=need(S,i))ripen(S,i);else{p.ph='thirst';p.wet=0;p.puddle=0;p.p=0;say(S,'thirst',{i})}}}
  else if(p.k!=='box'){for(const j of pairs(S,i))if(j>i){const q=S.spot[j];if(q.ph!=='ripe')continue;const e=edge(i,j);let o=S.pod[e];if(!o){if(p.mate[j]||q.mate[i])continue;const k=childOf(S,i,j);o=S.pod[e]={k,f:0};say(S,'bee',{i,j})}if(o.f<1&&!o.done){o.f=Math.min(1,o.f+dt/podTime(S,i,j));if(o.f>=1){p.mate[j]=1;q.mate[i]=1;say(S,'podripe',{i,j,k:o.k})}}}}
 }
 for(const e in S.pod){const o=S.pod[e];if(o.f<1){const [i,j]=ends(e),a=S.spot[i],b=S.spot[j];if(!a||!b||a.ph!=='ripe'||b.ph!=='ripe'||childOf(S,i,j)!==o.k)delete S.pod[e]}}
 if(S.pest)pestStep(S,dt);else if(S.open>1&&S.side===0){S.pestT-=dt;if(S.pestT<=0){const o=PESTS.slice(0,S.open>2?4:3);let ok=false;for(let q=0;q<4&&!ok;q++)ok=callPest(S,pickOf(S,o));if(!ok)S.pestT=6}}
};
const tallOf=(p,S,i)=>{const k=KIND[p.k];return(60+k.D*22+(k.has.tall?120:0))*(p.big?1.4:1)*Math.min(1,(p.n+p.p)/need(S,i)+.05)};
/* a save that is old, broken or strange becomes one that works */
const mend=o=>{if(!o||typeof o!=='object'||o.v!==1)return null;const f=fresh(1),S={...f};for(const k in f)if(o[k]!==undefined&&(o[k]!==null||f[k]===null)&&typeof o[k]===typeof f[k]&&Array.isArray(o[k])===Array.isArray(f[k])&&(typeof o[k]!=='number'||Number.isFinite(o[k])))S[k]=o[k];
 const real=k=>typeof k==='string'&&Object.hasOwn(KIND,k)&&k!=='box',clean=m=>Object.fromEntries(Object.entries(m||{}).filter(([k,v])=>real(k)&&Number.isFinite(v)&&v>0));S.ev=[];S.tools=Object.fromEntries(TOOL.filter(t=>S.tools[t.id]).map(t=>[t.id,1]));S.own=[...new Set(['spoon',...S.own.filter(k=>real(k)&&!KIND[k].gen)])];S.seeds=clean(S.seeds);S.known=clean(S.known);S.seen=clean(S.seen);S.blue=clean(S.blue);S.recent=S.recent.filter(k=>real(k)&&(S.own.includes(k)||S.seeds[k]));if(!S.recent.length)S.recent=['spoon'];S.cash=Math.max(0,Math.round(S.cash));
 S.open=Math.min(5,Math.max(1,Math.round(S.open)));S.step=f.step.map((_,w)=>Math.min(5,Math.max(0,Math.round(+S.step[w]||0))));S.gap=f.gap.map((_,w)=>Number.isFinite(S.gap[w])?S.gap[w]:3);
 S.label=0;S.step.forEach((n,w)=>{if(n===5){S.label|=1<<w;S.open=Math.max(S.open,Math.min(5,w+2))}});
 S.spot=Array.from({length:SPOTS},(_,i)=>{const p=S.spot[i];if(!p||typeof p!=='object'||!(real(p.k)&&i!==BOX||p.k==='box'&&i===BOX)||!['thirst','grow','ripe'].includes(p.ph)||![p.n,p.p,p.wet].every(Number.isFinite))return null;return{...newPlant({r:1},p.k),...p,held:0,wait:p.held||p.wait?1:0,rose:0,marks:Array.isArray(p.marks)?p.marks:[],mate:p.mate&&typeof p.mate==='object'?p.mate:{},tr:MARK[p.tr]?p.tr:''}});
 S.end=[0,1,2].includes(S.end)?S.end:0;S.box=S.label!==31?0:S.end?3:S.spot[BOX]?2:1;if(S.end&&!S.spot[BOX])S.spot[BOX]={...newPlant({r:1},'box'),n:5,p:1,ph:'ripe'};
 S.ask=f.ask.map((_,w)=>{const q=S.ask[w];if(!q||w>=S.open||typeof q!=='object')return null;const ok=(!q.k||real(q.k))&&(!q.tag||TAG[q.tag])&&(!q.tr||MARK[q.tr])&&Number.isFinite(q.pay)&&Number.isFinite(q.got)&&q.n>0&&(q.k||q.tag||q.tr);return ok&&(!q.story||S.step[w]<5)?q:null});
 for(const e of Object.keys(S.pod)){const [i,j]=ends(e),q=S.pod[e];if(!(i>=0&&j<SPOTS)||!q||!real(q.k)||!Number.isFinite(q.f))delete S.pod[e]}
 if(!SKY.includes(S.sky))S.sky='clear';if(!SKY.includes(S.next))S.next='rain';S.bag=S.bag.filter(s=>SKY.includes(s));S.pest=null;S.pestT=Math.max(8,S.pestT);S.side=S.side===1&&S.end>1?1:0;if(!(S.hand==='box'?S.box===1:real(S.hand)&&(S.own.includes(S.hand)||S.seeds[S.hand])))S.hand=S.recent[0];S.at=Math.min(SPOTS-1,Math.max(0,Math.round(S.at)));return S};
/* END SIM */

/* PICTURES. Every thing is a few shapes on a 100 by 100 card: "colour|path". No colour: only ink. "!": only paint. @x,y,r is a circle, &x,y,a,b an oval */
const HUE={S:'#c6cfd0',G:'#e2b24c',R:'#cd5741',B:'#7fa3bd',N:'#49637f',V:'#8fa86d',P:'#e6a59f',K:'#534a55',W:'#fbf4e2',O:'#e38d48',T:'#ad7f56',Y:'#f3d469',L:'#ab95bb',A:'#98c1b8',D:'#6e4a37',M:'#b0484f'};
const PIC={
spoon:['S|M46 46C44 60 44 76 45 90Q50 96 55 90C56 76 56 60 54 46Z','S|&50,28,17,23','|M41 20Q46 12 54 13'],
button:['R|@50,50,36','|@50,50,27','W|@41,41,5','W|@59,41,5','W|@41,59,5','W|@59,59,5','|M41 41L59 59M59 41L41 59'],
sock:['B|M34 10H64V50Q66 58 78 64Q90 72 84 84Q78 92 62 88L40 78Q32 72 34 58Z','W|M33 8H65V22H33Z','R|M64 84Q66 70 82 67Q92 76 84 84Q78 92 62 88Z','|M34 34H64M34 44H64'],
bell:['G|M50 12Q72 16 72 44Q73 64 84 72H16Q27 64 28 44Q28 16 50 12Z','G|M45 13Q43 4 50 4Q57 4 55 13Z','D|@50,80,8','G|M14 70H86V77H14Z','|M38 26Q34 36 34 48'],
duck:['Y|M14 56Q22 62 34 56Q36 48 32 40Q28 18 48 14Q70 14 70 34Q70 42 64 48Q86 46 88 62Q86 86 54 88Q18 88 14 56Z','O|M32 30L14 34Q16 42 32 40Z','!K|@45,28,3.6','|M52 62Q66 58 74 66Q66 78 52 72'],
umbrella:['R|M8 50Q12 14 50 12Q88 14 92 50Q82 42 72 50Q61 41 50 50Q39 41 28 50Q18 42 8 50Z','W|M36 45Q38 24 50 12Q62 24 64 45Q57 43 50 50Q43 43 36 45Z','|M50 12V5M50 50V82Q50 92 41 91Q34 89 35 82'],
teapot:['A|M24 42Q22 78 38 84H64Q80 78 77 42Z','A|M25 56Q12 52 8 36L2 38Q2 66 26 72Z','A|M28 42Q50 28 73 42Z','R|@50,29,5.5','|M77 50Q94 46 94 60Q92 74 74 72M36 60Q50 66 64 60','!R|@50,60,6'],
boot:['T|M30 8H62V52Q66 60 82 64Q94 70 92 84H28Q30 44 30 8Z','K|M26 82H93V92H26Z','D|M28 7H64V18H28Z','|M46 30H62M46 40H62M48 50H64'],
kipper:['G|M6 50Q30 18 66 42L92 26Q86 50 92 74L66 58Q30 82 6 50Z','W|@22,46,6','!K|@21,46,3','|M34 38Q40 50 34 62M44 40Q50 50 44 60M54 44Q58 50 54 56M8 54Q14 56 18 54'],
letter:['W|M10 24H90V78H10Z','|M10 24L50 56L90 24M10 78L40 48M90 78L60 48','R|M70 28H84V42H70Z'],
candle:['W|M36 40Q50 34 64 40V86H36Z','O|M50 6Q64 22 58 33Q50 40 42 33Q38 20 50 6Z','Y|M50 18Q56 27 53 33H47Q44 26 50 18Z','G|M22 84H78Q76 94 50 94Q24 94 22 84Z','|M50 38V33M42 41V54Q46 58 48 52V42'],
bulb:['Y|M34 64Q18 50 20 34Q24 10 50 10Q76 10 80 34Q82 50 66 64Z','S|M36 64H64V84Q50 94 36 84Z','|M36 71H64M37 78H63M42 62L38 42L46 48L50 38L54 48L62 42L58 62'],
glove:['M|M34 90L30 58L14 44Q12 32 24 36L34 46L30 18Q36 10 41 18L45 40L46 12Q52 5 57 12V40L62 18Q68 11 73 19L69 44L76 34Q84 30 85 40L70 66L68 90Z','W|M32 80H70V94H32Z'],
scissors:['S|M46 56L28 8Q22 14 28 28L50 62Z','S|M54 56L72 8Q78 14 72 28L50 62Z','R|M46 54Q56 58 46 76Q36 94 24 86Q14 74 28 66ZM38 70Q28 70 28 78Q34 84 40 72Z','R|M54 54Q44 58 54 76Q64 94 76 86Q86 74 72 66ZM62 70Q72 70 72 78Q66 84 60 72Z','K|@50,54,3.4'],
mirror:['G|M45 60H55L58 90Q50 97 42 90Z','G|&50,35,27,31','A|&50,35,20,24','|M40 28L52 16M42 40L62 20'],
watch:['G|M44 12H56V22H44Z','|@50,9,6','G|@50,56,35','W|@50,56,27','|M50 56V38M50 56L62 62M50 32V35M50 77V80M26 56H29M71 56H74'],
song:['W|M18 8H78V70L68 64L60 74L50 66L40 76L30 68L18 76Z','|M24 22H72M24 29H72M24 36H72M24 48H72M24 55H72','!K|&36,37,6,4.5','!K|&58,31,6,4.5','|M41 36V16L63 12V30'],
key:['G|M44 46H56V92H44Z','G|M56 72H72V80H64V86H56Z','G|@50,28,22','W|@50,28,10'],
glasses:['L|@27,52,20','L|@73,52,20','A|@27,52,14','A|@73,52,14','|M46 48Q50 42 54 48M8 46L2 34M92 46L98 34M20 50L28 42M66 50L74 42'],
moustache:['D|M50 44Q36 28 24 42Q14 54 2 44Q6 70 30 68Q46 66 50 54Q54 66 70 68Q94 70 98 44Q86 54 76 42Q64 28 50 44Z','|M26 50Q20 58 12 57M74 50Q80 58 88 57'],
magnet:['R|M14 40V14H36V44Q38 62 50 62Q62 62 64 44V14H86V40Q88 88 50 88Q12 88 14 40Z','S|M14 12H36V27H14Z','S|M64 12H86V27H64Z','|M25 6V2M75 6V2M8 8L4 4M92 8L96 4'],
balloon:['R|M50 6Q80 8 80 38Q78 64 52 72H48Q22 64 20 38Q20 8 50 6Z','R|M44 80L50 71L56 80Z','|M50 80Q42 88 52 96','!W|M34 20Q28 28 30 40Q35 30 41 22Z'],
chair:['G|M24 8H34V56H24Z','G|M66 8H76V56H66Z','G|M24 14H76V24H24ZM24 32H76V40H24Z','R|M18 54H82V66H18Z','G|M22 66H32V94H22Z','G|M68 66H78V94H68Z'],
kite:['O|M50 4L82 38L50 80L18 38Z','Y|M50 4L82 38H50Z','Y|M18 38H50V80Z','|M50 80Q40 86 50 92Q58 96 52 99','R|M44 84L54 90L45 94Z'],
puppet:['B|M30 94V40Q26 8 52 8Q80 10 78 38Q76 52 66 56L68 94Z','R|M50 38Q66 32 80 38Q76 54 58 54Q48 50 50 38Z','W|@46,24,7','W|@64,24,7','|M43 21L49 27M49 21L43 27M61 21L67 27M67 21L61 27M34 74H66M34 82H66'],
gong:['T|M12 12H22V94H12ZM78 12H88V94H78Z','T|M8 10H92V20H8Z','G|@50,54,27','|@50,54,18','|M36 20L38 30M64 20L62 30','R|@50,54,7'],
shoehorn:['S|M42 44Q28 34 32 16Q38 4 50 6Q62 4 68 16Q72 34 58 44L56 90Q50 96 44 90Z','|M40 18Q42 32 50 40Q58 32 60 18','R|M44 82H56V92Q50 97 44 92Z'],
can:['V|M28 40H74V88H28Z','V|M30 74L10 40L4 42L28 88Z','V|M0 36L16 30L18 40L4 46Z','|M34 40Q36 14 58 14Q90 18 88 50Q86 66 74 70M28 54H74','!B|@4,56,3','!B|@10,64,3','!B|@2,70,3'],
cosy:['O|M22 80Q18 26 50 22Q82 26 78 80Z','A|M22 62Q8 58 6 44L1 46Q2 72 22 76Z','|M24 66H77M25 52H76M28 40H72','R|@50,17,9','Y|M24 58L32 50L40 58L48 50L56 58L64 50L76 58V62H24Z','|M78 54Q95 52 92 64Q90 74 78 72'],
jelly:['P|M12 48Q14 10 50 10Q86 10 88 48Q78 42 69 50Q60 42 50 50Q40 42 31 50Q22 42 12 48Z','|M22 50Q16 66 24 78Q28 88 22 96M40 50Q34 64 41 76Q46 88 40 96M60 50Q66 64 59 76Q54 88 60 96M78 50Q84 66 76 78Q72 88 78 96','!K|@40,32,3.4','!K|@60,32,3.4','|M46 38Q50 42 54 38'],
horn:['K|@20,56,17','G|M36 48Q58 48 70 26Q80 14 92 14V84Q80 82 70 72Q58 62 36 62Z','|M80 20V78','G|M34 46H42V64H34Z'],
seal:['P|M8 26H92V80H8Z','|M8 26L50 58L92 26','R|M50 74Q30 60 33 47Q40 38 50 48Q60 38 67 47Q70 60 50 74Z','O|M80 4Q88 14 84 20Q80 24 76 20Q73 13 80 4Z'],
phone:['K|M16 88Q20 48 34 46H66Q80 48 84 88Z','K|M8 32Q8 14 28 16H72Q92 14 92 32Q92 42 78 41L72 30H28L22 41Q8 42 8 32Z','W|@50,66,14','!K|@50,58,2.4','!K|@43,64,2.4','!K|@57,64,2.4','!K|@46,72,2.4','!K|@54,72,2.4'],
shade:['Y|M34 14H66L86 58H14Z','T|M46 60H54V86H46Z','T|M28 86H72V94H28Z','|M42 14L34 58M58 14L66 58','R|M14 54H86V61H14Z'],
glow:['Y|@74,30,20','V|M4 70Q4 56 18 58Q30 60 34 72Q40 80 46 64Q50 44 66 46Q80 50 76 62Q66 60 62 74Q56 94 38 92Q24 90 20 78Q4 84 4 70Z','!K|@68,26,3.2','!K|@80,26,3.2','|M69 34Q74 39 79 34M66 12L60 4M82 12L88 4M36 74L30 80M50 60L58 62'],
angler:['N|M16 52Q20 24 52 28Q74 32 80 48L96 34V76L80 62Q70 84 42 82Q16 78 16 52Z','W|M14 56L24 52L28 60L34 52L40 60L46 52L50 60Q42 74 24 68Z','W|@40,42,7','!K|@39,42,3.6','|M46 28Q44 8 24 10','Y|@20,14,9'],
crab:['R|M22 58Q24 40 50 40Q76 40 78 58Q76 80 50 80Q24 80 22 58Z','R|M24 46Q8 40 10 22Q14 8 26 8L22 22L34 14Q38 32 26 40ZM76 46Q92 40 90 22Q86 8 74 8L78 22L66 14Q62 32 74 40Z','|M24 70L10 80M28 76L18 90M76 70L90 80M72 76L82 90','W|@42,36,6','W|@58,36,6','!K|@42,36,3','!K|@58,36,3','|M44 62Q50 66 56 62'],
dolls:['P|M20 34L32 60L30 90H10L8 60ZM50 34L62 60L60 90H40L38 60ZM80 34L92 60L90 90H70L68 60Z','W|@20,24,11','W|@50,24,11','W|@80,24,11','|M30 50Q35 56 40 50M60 50Q65 56 70 50','!K|@17,23,1.8','!K|@23,23,1.8','!K|@47,23,1.8','!K|@53,23,1.8','!K|@77,23,1.8','!K|@83,23,1.8'],
disco:['S|@50,54,36','|M50 18V4M14 54H86M20 36H80M20 72H80M50 18Q30 54 50 90M50 18Q70 54 50 90','!Y|M32 38H42V52H31Z','!P|M58 38H70V52H60Z','!B|M44 56H56V70H45Z','!L|M22 56H32V70H25Z'],
swan:['W|M20 60Q36 70 44 60Q56 52 46 38Q34 20 46 10Q62 2 66 18Q60 16 54 20Q66 38 62 50Q84 44 94 34Q96 84 52 86Q22 86 20 60Z','O|M47 12L32 20L44 23Z','!K|@50,14,2.6','|M52 66Q70 66 84 52M56 75Q72 74 86 62'],
alarm:['G|M18 26Q14 10 32 10L42 20Z','G|M82 26Q86 10 68 10L58 20Z','R|@50,54,34','W|@50,54,25','|M50 54V36M50 54L40 62M24 80L16 92M76 80L84 92M44 12H56V18','!K|@50,54,3'],
kettle:['S|M20 80Q16 40 50 34Q84 40 80 80Z','S|M76 62Q88 58 90 40L97 42Q98 70 79 76Z','|M28 44Q26 12 50 12Q74 12 72 44','K|M38 34H62V28H38ZM40 9H60V16H40Z','|M92 32Q86 26 92 20Q98 14 92 8','!R|@44,60,5'],
taps:['K|M6 72Q6 56 24 54L40 40L56 44V74H6Z','S|M6 72H26V80H6ZM44 72H56V80H44Z','K|M42 86Q42 70 60 68L76 52L94 56V88H42Z','S|M42 86H62V94H42ZM82 86H94V94H82Z','R|M36 42L30 32L42 36L50 28L48 42ZM72 54L66 44L78 48L86 40L84 54Z','|M10 44L4 38M20 38L18 28'],
musicbox:['M|M14 50H86V90H14Z','M|M14 50L22 22H94L86 50Z','G|M14 50H86V57H14ZM44 64H56V78H44Z','|M36 40V28L50 25V37M86 70H96V62','!K|@33,41,4','!K|@47,38,4'],
tin:['S|M8 44H92V80Q50 90 8 80Z','S|M8 44Q50 34 92 44Q50 54 8 44Z','O|M18 40Q22 14 32 22Q38 30 36 40ZM40 39Q44 10 54 18Q61 28 58 39ZM62 40Q68 14 77 22Q84 32 80 41Z','!K|@28,28,2.4','!K|@50,25,2.4','!K|@73,28,2.4','R|M18 58H82V74Q50 80 18 74Z'],
owl:['T|M20 32Q18 8 26 6L40 16H60L74 6Q82 8 80 32V64Q78 92 50 92Q22 92 20 64Z','W|M34 58Q50 50 66 58Q66 84 50 86Q34 84 34 58Z','A|@35,34,14','A|@65,34,14','!K|@36,35,5','!K|@64,35,5','O|M45 42H55L50 54Z','|M42 66L46 70L50 66L54 70L58 66M42 76L46 80L50 76L54 80L58 76'],
scope:['G|M8 58L50 30L60 46L18 74Z','T|M46 28L80 8L94 32L62 52Z','G|M78 6L88 2L99 26L92 34Z','|M50 50L36 94M50 50L66 94M50 50V90','G|@50,50,6'],
disguise:['P|M42 40H58Q66 62 58 68H42Q34 62 42 40Z','K|M4 28H46V46Q42 58 26 58Q8 56 4 28ZM54 28H96Q92 56 74 58Q58 58 54 46Z','W|M12 34H40V44Q36 52 26 51Q14 50 12 34ZM60 34H88Q86 50 74 51Q64 52 60 44Z','D|M50 68Q38 62 30 72Q22 80 16 74Q20 92 38 88Q48 84 50 78Q52 84 62 88Q80 92 84 74Q78 80 70 72Q62 62 50 68Z'],
catfish:['N|M10 48Q20 22 56 30Q74 36 80 48L96 34V74L80 60Q66 82 36 78Q12 74 10 48Z','D|M22 56Q30 52 34 58Q40 50 50 56Q48 70 36 64Q30 72 14 66Q22 64 22 56Z','|M12 58Q0 60 2 72M14 62Q8 72 12 82M58 32Q64 18 76 20L70 36','W|@30,40,6','!K|@29,40,3'],
applause:['P|M22 92L18 58L28 24Q35 18 38 27L34 48L48 18Q56 14 57 23L46 54L60 36Q68 34 66 43L50 80L44 92Z','O|M56 94L52 76L72 42Q80 38 81 47L72 62L84 54Q92 54 88 62L74 86L72 94Z','|M20 14L14 6M36 10V2M66 16L72 6M82 28L92 22'],
compass:['G|@50,54,38','W|@50,54,29','R|M50 30L57 54H43Z','S|M43 54H57L50 78Z','|M50 16V8M50 27V29M50 79V81M23 54H25M75 54H77','G|@50,8,6'],
shoe:['S|M20 88L14 82Q4 12 50 10Q96 12 86 82L80 88L66 84Q80 34 50 32Q20 34 34 84Z','!K|@20,60,3','!K|@22,42,3','!K|@34,26,3','!K|@66,26,3','!K|@78,42,3','!K|@80,60,3','R|M14 80L36 82L33 92L17 92ZM64 82L86 80L83 92L67 92Z'],
bagpipe:['M|M20 58Q24 38 50 42Q82 42 86 62Q82 86 52 86Q24 84 20 58Z','T|M36 44L22 6L30 4L46 42ZM52 42L48 2H56L62 42ZM68 44L76 8L84 10L78 46Z','T|M22 62L4 78L10 86L28 74Z','|M34 54L70 80M30 70L52 86M50 43L84 68'],
puffer:['Y|@48,52,30','O|M76 44L96 30V72L76 60Z','|M48 22V10M27 31L18 22M69 31L78 20M18 52H6M27 73L18 82M48 82V94M69 73L78 84','W|@34,42,8','W|@56,42,8','!K|@34,43,4','!K|@56,43,4','|@45,62,5'],
ship:['A|M4 28Q8 4 50 4Q92 4 96 28Q92 50 50 50Q8 50 4 28Z','|M50 4Q34 26 50 50M50 4Q66 26 50 50M30 48L34 62M70 48L66 62','R|M32 60Q50 54 68 60V78H32Z','R|M24 70H36V92H24ZM64 70H76V92H64Z','R|M32 78H68V92H32Z'],
lantern:['O|M22 18Q50 4 78 18L72 78Q50 86 28 78Z','Y|M50 44Q62 58 56 70Q50 76 44 70Q38 58 50 44Z','|M36 13L40 80M64 13L60 80M36 84H64M50 78V92'],
airmail:['W|M4 46L96 10L68 86L46 62Z','B|M46 62L96 10L38 58L36 84Z','|M36 84L52 68M8 70Q18 66 22 74M4 86Q18 80 24 90','!R|M60 60L66 70L74 46Z'],
timer:['G|M28 40H38V86H28ZM62 40H72V86H62Z','R|M26 60H74V74H26Z','R|M34 28H66V60H34Z','S|M4 50Q6 14 50 8Q94 14 96 50Q86 26 50 20Q14 26 4 50Z','W|@50,16,12','|M50 16V9M50 16L55 19M18 92H82M30 86L22 94M70 86L78 94'],
cloud:['B|M20 58Q4 56 8 42Q12 30 26 34Q30 12 52 14Q72 14 76 32Q94 32 94 46Q92 60 78 58Z','!K|@40,38,3.2','!K|@58,38,3.2','|M44 46Q49 50 54 46M26 66L20 80M44 66L38 82M62 66L56 80M80 66L74 82M34 82L30 94M54 84L50 96'],
dancer:['P|M20 52Q50 34 80 52Q86 60 78 62Q50 54 22 62Q14 60 20 52Z','P|M42 28H58L56 48H44Z','W|@50,18,10','D|M40 16Q40 6 50 6Q60 6 60 16Q50 10 40 16ZM45 5Q50 -2 55 5Z','W|M46 58H54L52 88L50 98L48 88Z','W|M54 58L72 74L60 78L56 70Z','|M42 32Q24 26 34 6M58 32Q76 26 66 6','!K|@46,19,1.6','!K|@54,19,1.6'],
rumour:['W|M10 14H70V48H36L22 62V48H10Z','P|M34 54H92V84H82V97L68 84H34Z','|M20 26H60M20 36H48','!K|@50,69,3.6','!K|@63,69,3.6','!K|@76,69,3.6'],
engine:['V|M8 38H36V70H8Z','V|M34 46H84V70H34Z','R|M6 30H40V38H6Z','K|M66 46V24H62V16H80V24H76V46Z','W|M14 44H28V56H14Z','K|@20,78,12','K|@48,80,10','K|@74,80,10','|M72 12Q66 4 76 2Q86 2 82 10M20 78H74'],
planet:['L|@50,50,30','!A|M30 34Q46 26 52 38Q44 50 32 46ZM54 56Q70 48 74 60Q64 76 54 70Z','G|M4 66Q0 56 22 50L24 55Q14 60 20 63Q50 66 80 44Q88 36 76 38L74 33Q98 28 97 38Q90 60 46 70Q12 76 4 66Z','|M16 16V24M12 20H20M84 74V82M80 78H88'],
band:['R|@50,64,25','W|@50,64,18','K|M36 22H64V34H36ZM30 32H70V37H30Z','W|M40 37H60V46Q50 52 40 46Z','G|M6 40L28 48L26 62L6 72ZM72 40H94L83 54Z','|M83 54V80M74 82H92M28 88L20 97M72 88L80 97','!K|@46,42,1.8','!K|@54,42,1.8'],
tuesday:['W|M14 18H86V90H14Z','R|M14 16H86V36H14Z','|M30 10V22M70 10V22','O|@50,62,15','|M50 42V38M50 86V82M28 62H24M76 62H72M34 46L31 43M66 46L69 43M34 78L31 81M66 78L69 81M45 64Q50 69 55 64','!K|@45,59,2','!K|@55,59,2'],
box:['T|M10 40H90V90H10Z','T|M10 40Q12 18 50 18Q88 18 90 40Z','G|M10 38H90V46H10ZM20 22H29V90H20ZM71 22H80V90H71Z','G|M40 40H60V62H40Z','!K|@50,49,4','!K|M48 50H52V58H48Z'],
};
/* how each one grows: shape, height, leaf, leaf colours, number of fruits, size of a fruit */
const GROW={
spoon:'bush 118 lance 0 3 44',button:'umbel 128 round 1 6 24',sock:'arch 134 heart 2 4 40',bell:'arch 150 lance 3 5 32',duck:'reed 120 reed 1 3 42',umbrella:'umbel 168 fern 2 5 38',teapot:'bush 142 round 0 3 48',boot:'tree 164 oak 4 4 42',kipper:'vine 170 heart 3 4 44',
letter:'stalk 158 lance 1 3 44',candle:'cup 128 lance 3 4 40',bulb:'arch 162 round 0 4 38',glove:'stalk 170 oak 2 3 48',scissors:'vine 166 fern 0 4 42',mirror:'cup 150 heart 1 1 74',watch:'vine 186 round 4 4 38',song:'reed 160 reed 3 4 42',key:'umbel 170 lance 4 6 32',glasses:'bush 154 round 2 4 46',moustache:'creep 74 fern 4 4 48',magnet:'cup 146 oak 3 2 58',balloon:'umbel 238 heart 0 5 46',chair:'tree 184 round 1 4 42',kite:'stalk 206 fern 3 4 46',
puppet:'stalk 156 heart 2 3 56',gong:'cup 158 lance 4 1 86',shoehorn:'reed 154 reed 0 5 42',can:'bush 166 fern 1 3 56',cosy:'cup 140 oak 4 2 66',jelly:'umbel 188 reed 3 5 44',horn:'arch 172 oak 0 4 44',seal:'vine 176 heart 5 5 42',phone:'arch 178 round 3 3 54',shade:'tree 190 lance 4 4 50',glow:'creep 92 round 0 4 56',angler:'arch 188 fern 3 3 60',crab:'creep 96 oak 1 3 60',dolls:'vine 188 lance 2 4 54',disco:'arch 192 fern 5 3 54',swan:'reed 178 reed 1 2 74',alarm:'umbel 176 oak 0 5 44',kettle:'bush 180 round 3 3 58',taps:'creep 90 lance 4 3 60',musicbox:'tree 188 heart 2 3 56',tin:'vine 180 fern 0 4 50',owl:'tree 204 oak 4 3 58',scope:'stalk 206 round 1 2 72',disguise:'stalk 172 fern 4 2 74',catfish:'reed 170 reed 3 3 62',applause:'umbel 180 round 5 7 40',compass:'cup 164 fern 1 1 86',shoe:'vine 190 oak 0 4 50',bagpipe:'bush 194 oak 2 3 66',puffer:'umbel 202 fern 0 4 56',ship:'stalk 226 heart 3 2 82',lantern:'arch 216 lance 5 5 46',airmail:'reed 200 reed 2 5 50',timer:'cup 178 round 4 1 100',cloud:'umbel 214 fern 3 3 72',dancer:'stalk 216 heart 5 3 70',rumour:'vine 214 heart 1 7 46',engine:'creep 112 oak 4 2 88',planet:'cup 206 fern 5 1 104',band:'tree 224 round 0 3 70',tuesday:'tree 232 lance 2 5 58',box:'tree 250 oak 0 5 70'};

/* THE HAND: ink and watercolour. Everything is painted once into small cards and then only moved */
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=t=>1-(1-t)**3;
const INK='#3a2c24',PAPER='#f4ead2';
const seeded=n=>{let s=n*2654435761>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),tone=(h,k)=>'rgb('+rgb(h).map(c=>Math.round(clamp(k<0?c*(1+k):c+(255-c)*k,0,255)))+')',alpha=(h,a)=>`rgba(${rgb(h)},${a})`;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
let BLUEINK=false;/* the second bed is printed white on blue */
const inkOf=()=>BLUEINK?'#eef6fb':INK,paperOf=()=>BLUEINK?'#1f4a78':PAPER;
const pathOf=d=>new Path2D(d.replace(/@(-?[\d.]+),(-?[\d.]+),([\d.]+)/g,(_,x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`).replace(/&(-?[\d.]+),(-?[\d.]+),([\d.]+),([\d.]+)/g,(_,x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0z`));
/* one shape: paper, thin paint that pools at its edge, a little hatching on the dark side, then the pen */
const shape=(c,p,col,{ink=2,box=100,hatch=true,sd=1,light=true}={})=>{const r=seeded(sd+7);c.save();c.fillStyle=paperOf();c.fill(p,'evenodd');c.clip(p,'evenodd');
 if(BLUEINK){c.fillStyle='rgba(235,246,252,.2)';c.fill(p,'evenodd');c.lineWidth=box*.07;c.strokeStyle='rgba(235,246,252,.28)';c.stroke(p)}
 else{c.globalAlpha=.82;c.fillStyle=col;c.save();c.translate(box*.012,box*.01);c.fill(p,'evenodd');c.restore();c.globalAlpha=1;
  const g=c.createLinearGradient(box*.2,box*.1,box*.85,box*.95);g.addColorStop(0,'rgba(255,250,235,.5)');g.addColorStop(.45,'rgba(255,250,235,0)');g.addColorStop(1,alpha('#3a2030',.26));c.fillStyle=g;c.fillRect(-2000,-2000,4000,4000);
  for(let i=0;i<5;i++){c.globalAlpha=.1;c.fillStyle=r()<.5?'#fff8e8':tone(col[0]==='#'?col:'#888888',-.3);c.beginPath();c.ellipse(r()*box,r()*box,box*(.08+r()*.16),box*(.05+r()*.12),r()*3,0,TAU);c.fill()}
  c.globalAlpha=.4;c.lineWidth=box*.06;c.strokeStyle=tone(col,-.35);c.stroke(p);c.globalAlpha=1}
 if(hatch){c.globalAlpha=BLUEINK?.5:.3;c.strokeStyle=inkOf();c.lineWidth=ink*.42;c.beginPath();for(let k=0;k<13;k++){const x=box*(.58+k*.055),y=box*(.2+k*.03);c.moveTo(x+box*.16,y);c.lineTo(x-box*.12,y+box*.5)}c.stroke();c.globalAlpha=1}
 c.restore();if(ink){c.save();c.strokeStyle=inkOf();c.lineJoin=c.lineCap='round';c.lineWidth=ink;c.stroke(p);c.globalAlpha=.35;c.translate(ink*.35,-ink*.3);c.lineWidth=ink*.5;c.stroke(p);c.restore()}};
const pen=(c,p,w=1.8)=>{c.save();c.strokeStyle=inkOf();c.lineJoin=c.lineCap='round';c.lineWidth=w;c.stroke(typeof p==='string'?pathOf(p):p);c.restore()};
const drawPic=(c,id,ink=1.8)=>{let n=0;for(const s of PIC[id]){const [a,d]=s.split('|'),p=pathOf(d);n++;if(!a)pen(c,p,ink*.85);else if(a[0]==='!'){c.save();c.fillStyle=BLUEINK?'#eef6fb':HUE[a[1]];c.globalAlpha=a[1]==='K'?1:.8;c.fill(p);c.restore()}else shape(c,p,HUE[a],{ink,sd:n+id.length*3,hatch:n<4})}};
/* cards */
let RES=2;const CARD=new Map();
const card=(key,w,h,fn,res=RES)=>{const k=key+(BLUEINK?'~':'');let s=CARD.get(k);if(!s){const c=canvas(w*res,h*res),g=c.getContext('2d');g.scale(res,res);fn(g);s={c,w,h};CARD.set(k,s)}return s};
const PAD=6;
const pic=(id,look='')=>card('p:'+id+look,112,112,g=>{g.translate(PAD,PAD);
 if(look==='shape'){const s=pic(id);g.drawImage(s.c,-PAD,-PAD,112,112);g.globalCompositeOperation='source-in';g.fillStyle=BLUEINK?'#8fb4d4':'#8d7a66';g.fillRect(-9,-9,130,130);return}
 if(look==='ghost'){g.globalAlpha=.62;const s=pic(id);g.drawImage(s.c,-PAD,-PAD,112,112);g.globalAlpha=.42;g.globalCompositeOperation='source-atop';g.fillStyle='#e9eef2';g.fillRect(-9,-9,130,130);return}
 drawPic(g,id);if(!look)return;g.globalCompositeOperation='source-atop';
 if(look==='rain'){g.globalAlpha=.3;g.fillStyle='#5b8fc0';g.fillRect(-9,-9,130,130);g.globalAlpha=1;g.globalCompositeOperation='source-over';for(const [x,y] of[[28,82],[52,94],[76,80]])shape(g,pathOf(`M${x} ${y-9}Q${x+7} ${y+2} ${x} ${y+6}Q${x-7} ${y+2} ${x} ${y-9}Z`),'#7fb0d8',{ink:1.4,hatch:false})}
 if(look==='frost'){g.globalAlpha=.5;g.fillStyle='#e6f3fa';g.fillRect(-9,-9,130,130);g.globalAlpha=1;g.globalCompositeOperation='source-over';for(const [x,y,r] of[[24,24,12],[76,30,9],[66,78,12]]){g.save();g.translate(x,y);g.strokeStyle='#5e93b4';g.lineWidth=2;g.lineCap='round';g.beginPath();for(let k=0;k<6;k++){g.rotate(TAU/6);g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(-r*.3,-r*.75);g.lineTo(0,-r*.5);g.lineTo(r*.3,-r*.75)}g.stroke();g.restore()}}
 if(look==='wind'){g.globalCompositeOperation='source-over';pen(g,'M4 30Q50 12 96 34M2 60Q50 40 98 66M10 88Q52 70 92 92',2.6)}
 if(look==='storm'){g.globalAlpha=.34;g.fillStyle='#ffe23d';g.fillRect(-9,-9,130,130);g.globalAlpha=1;g.globalCompositeOperation='source-over';for(const [x,y] of[[12,4],[74,52]])shape(g,pathOf(`M${x+10} ${y}L${x} ${y+19}H${x+8}L${x+3} ${y+36}L${x+20} ${y+13}H${x+11}L${x+16} ${y}Z`),'#ffd83d',{ink:1.6,hatch:false})}});
const LEAFHUE=[['#8ba36a','#6f8f5c'],['#a7b56e','#86995a'],['#7d9c86','#5f8472'],['#6f9a8f','#527e78'],['#a89a58','#8c7a48'],['#a8808a','#8a6472']];
const LEAF={lance:'M0 0Q18 -22 58 0Q20 16 0 0Z',round:'M0 0Q6 -26 30 -22Q54 -16 48 4Q40 24 20 18Q4 14 0 0Z',heart:'M0 0Q-2 -24 18 -22Q42 -18 58 4Q34 24 14 20Q-4 16 0 0Z',oak:'M0 0Q6 -14 16 -9Q18 -24 30 -13Q40 -22 45 -8Q60 -6 58 2Q58 10 44 9Q38 22 29 12Q18 24 15 9Q5 12 0 0Z',fern:'M0 0Q30 -10 62 0Q30 8 0 0Z',reed:'M0 -3Q50 -8 104 2Q50 8 0 4Z'};
const leaf=(type,hue,v=0,mood='')=>card(`l:${type}${hue}${v}${mood}`,122,64,g=>{g.translate(8,32);const p=pathOf(LEAF[type]);let col=LEAFHUE[hue][v];
 if(type==='fern'){g.save();for(let k=1;k<9;k++){const x=k*6.7,l=17*Math.sin(k/9*2.6+.3);for(const s of[-1,1]){const q=pathOf(`M${x} 0Q${x+3} ${s*l*.7} ${x+9} ${s*l}Q${x+11} ${s*l*.5} ${x+5} 0Z`);shape(g,q,col,{ink:1,box:60,hatch:false,sd:k})}}g.restore();pen(g,'M0 0Q30 -3 62 0',1.6)}
 else{shape(g,p,col,{ink:1.7,box:58,sd:v+hue+2});pen(g,type==='reed'?'M4 0Q50 -2 96 1':'M0 0Q24 -3 50 1M14 -1L22 -9M26 -1L35 -8M16 0L25 8M29 1L37 7',.9)}
 if(mood==='frost'){g.globalCompositeOperation='source-atop';g.globalAlpha=.5;g.fillStyle='#eaf5fb';g.fillRect(-9,-40,140,90)}if(mood==='ghost'){g.globalCompositeOperation='source-atop';g.globalAlpha=.5;g.fillStyle='#eef0ee';g.fillRect(-9,-40,140,90)}});
/* the bones of a plant, worked out once from its seed: stems, and what sits on them */
const BONES=new Map();
const bones=(k,sd)=>{const key=k+sd;let b=BONES.get(key);if(b)return b;if(BONES.size>260)BONES.clear();const [form,H,lf,hue,n,size]=GROW[k].split(' ').map((v,i)=>i===1||i>2?+v:v),r=seeded(sd+11),st=[],on=[],j=q=>(r()-.5)*2*q;
 const stem=(x0,y0,x1,y1,x2,y2,w,t0=0,t1=1)=>st.push({x0,y0,x1,y1,x2,y2,w,t0,t1})-1,lv=(s,u,a,z,v)=>on.push({s,u,a,z,f:0,v:v??(r()<.5?0:1)}),fr=(s,u,a,z=1)=>on.push({s,u,a,z,f:1});
 if(form==='bush'){const m=Math.max(5,n+2);for(let i=0;i<m;i++){const q=(i/(m-1)-.5)*2,x=q*46+j(5),h=H*(1-.32*q*q)+j(8),s=stem(q*4,0,q*16,-h*.6,x,-h+18,3.2,i%2*.08);for(let u=.24;u<.86;u+=.2)lv(s,u,(q+j(.3)>0?-.5:Math.PI+.5)+j(.4),.62+r()*.3);if((n<=3?[1,Math.floor(m/2),m-2]:[...Array(m).keys()]).slice(0,99).includes(i)&&on.filter(o=>o.f).length<n)fr(s,1,q*.3)}}
 if(form==='umbel'){const s=stem(0,0,j(8),-H*.35,j(6),-H*.62,4.4,0,.62);for(let i=0;i<5;i++)lv(s,.1+i*.17,i%2?-.35:Math.PI+.35,.95-i*.08);for(let i=0;i<n;i++){const q=n>1?(i/(n-1)-.5)*2:0,x=q*(38+size*.55),y=-H*(.99-.22*q*q)-(i%2)*size*.32,e=stem(st[s].x2,st[s].y2,q*12,-H*.8,x,y+size*.3,2.1,.55);fr(e,1,q*.35)}}
 if(form==='arch'){const d=r()<.5?-1:1,s=stem(-d*20,0,-d*26,-H*1.12,d*46,-H*.72,4);for(let i=0;i<3;i++)lv(s,.06+i*.1,d>0?Math.PI+.7-i*.3:-.7+i*.3,1.15-i*.12);lv(s,.03,d>0?-.55:Math.PI+.55,1.2);for(let i=0;i<n;i++)on.push({s,u:.5+i*(.5/Math.max(1,n-1)),a:0,z:1-.14*(i/(n||1)),f:1,hang:12+size*.42});for(let u=.4;u<.95;u+=.18)lv(s,u,-Math.PI/2+d*.5,.42)}
 if(form==='reed'){for(let i=0;i<9;i++){const q=(i-4)/4;const s=stem(q*10,0,q*14,-20,q*16,-26,1);on.push({s,u:.1,a:-Math.PI/2+q*.72+j(.1),z:.75+r()*.55,f:0,v:i%2})}for(let i=0;i<n;i++){const q=n>1?(i/(n-1)-.5)*2:0,s=stem(q*7,0,q*12,-H*.6,q*(22+size*.42),-H*(1-.16*Math.abs(q))+(i%2?14:0)+size*.3,3,.1);fr(s,1,q*.25)}}
 if(form==='tree'){const s=stem(0,0,j(9),-H*.3,j(5),-H*.55,8,0,.5),m=6;for(let i=0;i<m;i++){const q=(i/(m-1)-.5)*2,e=stem(st[s].x2*.8,-H*(.34+.2*(1-Math.abs(q))),q*32,-H*.72,q*(52)+j(4),-H*(.96-.4*q*q),3.6,.34);for(let u=.35;u<=1;u+=.17)for(const z of[-1,1])lv(e,u,(q>0?-.2:Math.PI+.2)+z*.95+j(.3),.6+r()*.22)}for(let i=0;i<n;i++){const q=n>1?(i/(n-1)-.5)*2:0;on.push({s:1+clamp(Math.round((q+1)/2*(m-1)),0,m-1),u:.96-(i%2)*.2,a:0,z:1,f:1,hang:8+size*.4})}}
 if(form==='vine'){st.cane=H;let px=0,py=0;const m=5;for(let i=0;i<m;i++){const d=i%2?-1:1,y=-H*(i+1)/m,s=stem(px,py,d*36,(py+y)/2,0,y,3,i/m*.8,(i+1)/m*.8+.16);px=0;py=y;lv(s,.45,d>0?-.3:Math.PI+.3,.9-i*.07);lv(s,.8,d>0?Math.PI+.5:-.5,.6)}for(let i=0;i<n;i++){const d=i%2?1:-1;on.push({s:clamp(1+Math.round(i*(m-2)/Math.max(1,n-1)),0,m-1),u:.42,a:0,z:1,f:1,hang:4+size*.3,dx:-d*size*.36})}}
 if(form==='cup'){for(let i=0;i<7;i++){const q=(i-3)/3,s=stem(q*6,0,q*9,-8,q*10,-12,1);on.push({s,u:.5,a:-Math.PI/2+q*1.28,z:1.35-Math.abs(q)*.1,f:0,v:i%2})}for(let i=0;i<n;i++){const q=n>1?(i/(n-1)-.5)*2:0,s=stem(q*5,0,q*18,-H*.5,q*(12+size*.42),-H*(1-.18*Math.abs(q))+size*.42,n===1?6:4,.12);lv(s,.42,q>0||!n%2?-.5:Math.PI+.5,.55);lv(s,.6,q>0?Math.PI+.5:-.5,.5);fr(s,1,q*.2)}}
 if(form==='creep'){for(let i=0;i<5;i++){const d=i%2?-1:1,l=26+i*9,s=stem(0,0,d*l*.4,-H*.5-i*5,d*l,-H*(.18+.13*(i%3)),3.4,i*.06);for(let u=.2;u<1;u+=.16)lv(s,u,-Math.PI/2+(u>.5?d:-d)*.7+j(.4),.62)}for(let i=0;i<n;i++){const q=n>1?(i/(n-1)-.5)*2:0,s=stem(q*6,0,q*28,-H*.7,q*(30+size*.35),-H*(.92-.3*Math.abs(q))+size*.34,3,.1);fr(s,1,q*.3)}}
 if(form==='stalk'){const s=stem(0,0,j(14),-H*.5,j(6),-H+size*.3,5);for(let i=0;i<8;i++)lv(s,.08+i*.1,i%2?-.42:Math.PI+.42,1.12-i*.09);for(let i=0;i<n;i++){if(i===0){fr(s,1,0,1.05);continue}const d=i%2?1:-1,e=stem(st[s].x2*.5,-H*(.72-.12*Math.floor(i/2)),d*20,-H*.72,d*(20+size*.44),-H*(.7-.13*(i-1)),2.4,.55);fr(e,1,d*.3,.86)}}
 b={st,on,hue,lf,size,H,form};BONES.set(key,b);return b};
const at=(s,u)=>{const v=1-u;return[v*v*s.x0+2*v*u*s.x1+u*u*s.x2,v*v*s.y0+2*v*u*s.y1+u*u*s.y2]};
/* draw a plant at the origin. g: how grown (0..1); f: how open its fruit; o: sway, look, asleep */
const drawPlant=(c,k,sd,g,f,o={})=>{const b=bones(k,sd),lk=o.look||'',ghost=lk==='fog'?'ghost':lk,mood=lk==='frost'?'frost':lk==='fog'?'ghost':'',sway=o.sway||0,tw=lk==='wind'?1:0,ink=inkOf(),z=.45+.55*g,sg=BLUEINK?'#dbeaf4':tone(LEAFHUE[b.hue][1],-.12);
 c.save();c.scale(z,z);const bend=(x,y)=>{const h=-y/170;return[x+sway*h*h*26+(tw?Math.sin(y*.06)*7:0)+(o.lean||0)*h*h*34,y+(o.drop||0)*h*h*16]};
 if(b.st.cane){c.strokeStyle=ink;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,0);const [a,d]=bend(0,-b.st.cane*Math.min(1,g*1.3+.1)-10);c.quadraticCurveTo(0,-b.st.cane*.5,a,d);c.stroke();c.strokeStyle=BLUEINK?'#86abc9':'#c9a878';c.lineWidth=2.6;c.stroke()}
 const len=b.st.map(s=>clamp((g-s.t0)/(s.t1-s.t0||1),0,1));if(lk==='fog')c.globalAlpha=.72;
 for(let pass=0;pass<2;pass++){c.lineCap='round';b.st.forEach((s,i)=>{const L=len[i];if(L<=0||s.w<1.5)return;c.beginPath();for(let q=0;q<=7;q++){const [x,y]=bend(...at(s,L*q/7));q?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=pass?sg:ink;c.lineWidth=pass?Math.max(1,s.w-1.6):s.w+1.2;c.stroke()})}
 for(let pass=0;pass<2;pass++)for(const q of b.on){if(!!q.f!==!!pass)continue;const L=len[q.s];if(L<=0)continue;const u=q.u;if(!q.f){const w=clamp((L-u*.86)*5,0,1);if(w<=0)continue;const [x,y]=bend(...at(b.st[q.s],Math.min(u,L))),e=leaf(b.lf,b.hue,q.v,mood),s=q.z*ease(w)*(1+(o.squash||0)*.2);c.save();c.translate(x,y);let a=q.a+Math.sin((o.t||0)*1.3+u*9+q.s)*.05+(o.drop||0)*(Math.cos(q.a)>=0?.55:-.55);if(Math.cos(a)<-.01){c.scale(-1,1);a=Math.PI-a}c.rotate(a);c.scale(s,s);c.drawImage(e.c,-8,-32,e.w,e.h);c.restore()}
  else if(f>0){const [x,y]=bend(...at(b.st[q.s],Math.min(u,L))),e=pic(k,lk==='fog'?'ghost':lk),s=b.size/100*q.z*f*(1+(o.squash||0)*.35);c.save();c.translate(x+(q.dx||0)*z,y);const sw=Math.sin((o.t||0)*1.9+u*5+q.s)*.07+sway*.12;if(q.hang){const h=q.hang*Math.min(1,f+.2);c.rotate(sw*1.5);c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();c.moveTo(-(q.dx||0)*.8,0);c.quadraticCurveTo(0,h*.2,0,h*.5);c.stroke();c.translate(0,h)}else{c.rotate(q.a+sw);c.translate(0,-b.size*.22*f)}c.scale(s,s);c.drawImage(e.c,-56,-56,112,112);c.restore()}
  else if(g>.8&&o.bud){const [x,y]=bend(...at(b.st[q.s],Math.min(u,L)));c.beginPath();c.arc(x+(q.dx||0),y+(q.hang||0)*.4,4.5,0,TAU);c.fillStyle=sg;c.fill();c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()}}
 c.restore()};
const plantTall=(k,g=1)=>{const b=GROW[k].split(' ');return(+b[1]+ +b[5]*.5)*(.45+.55*g)};

/* THE NEIGHBOURS and the uninvited, on cards of 160 */
const FACE={
crumb:{skin:'#eec3a4',at:[80,84],back:[['#cfc6bd','M80 4Q112 4 110 30Q104 44 80 44Q56 44 50 30Q48 4 80 4Z'],['#cfc6bd','M36 84Q28 34 80 32Q132 34 124 84Q120 100 112 96L48 96Q38 100 36 84Z']],head:'M46 76Q46 44 80 44Q114 44 114 76Q116 118 80 122Q44 118 46 76Z',body:[['#8d7fae','M14 176Q16 128 56 122L80 132L104 122Q144 128 146 176Z'],['#f3ead6','M56 120Q80 144 104 120L112 132Q80 156 48 132Z']],front:[['#cfc6bd','M44 74Q48 42 80 42Q112 42 116 74Q100 60 80 58Q60 60 44 74Z']],lines:'M70 16Q80 26 96 14M60 26Q80 36 102 24M70 16L112 8M108 6L118 2',specs:1,brow:'M58 70Q64 66 70 69M90 69Q96 66 102 70'},
drip:{skin:'#e7ad8b',at:[80,88],back:[['#6d4c3a','M42 84Q40 50 80 50Q120 50 118 84L114 100H46Z']],head:'M48 78Q50 52 80 52Q110 52 112 78Q116 124 80 128Q44 124 48 78Z',body:[['#5a7fa0','M10 176Q12 132 54 126L80 136L106 126Q148 132 150 176Z'],['#e2b24c','M50 128L64 130V176H46ZM110 128L96 130V176H114Z']],front:[['#cd5741','M40 60Q44 20 80 20Q116 20 120 60Q100 66 80 66Q60 66 40 60Z'],['#e8785f','M34 60Q80 48 126 60Q130 72 122 72Q80 60 38 72Q30 72 34 60Z']],lines:'M56 32Q66 24 78 26M118 78L126 96M122 100Q128 108 122 110Q116 108 122 100Z',tash:'M80 104Q66 96 54 108Q62 118 80 110Q98 118 106 108Q94 96 80 104Z',brow:'M58 76L72 78M102 76L88 78'},
twins:{two:1},
prof:{skin:'#c98f66',at:[80,74],back:[['#efe7d6','M30 72Q26 20 80 16Q134 20 130 72Q132 96 116 96H44Q28 96 30 72Z']],head:'M48 62Q50 34 80 34Q110 34 112 62Q114 104 80 108Q46 104 48 62Z',body:[['#7c8a55','M10 176Q14 132 52 124H108Q146 132 150 176Z']],front:[['#efe7d6','M46 82Q60 92 68 90Q80 82 92 90Q100 92 114 82Q124 130 100 146Q80 168 60 146Q36 130 46 82Z']],lines:'M56 104Q62 130 72 142M104 104Q98 130 88 142M80 112V148',specs:1,brow:'M54 54Q62 46 72 52M88 52Q98 46 106 54',bird:1},
cap:{skin:'#b9785a',at:[80,88],back:[['#d8d2c6','M40 92Q36 56 80 54Q124 56 120 92L114 116H46Z']],head:'M46 80Q48 54 80 54Q112 54 114 80Q116 124 80 128Q44 124 46 80Z',body:[['#3d5573','M8 176Q10 134 54 126L80 140L106 126Q150 134 152 176Z'],['#e2b24c','@66,154,5'],['#e2b24c','@94,154,5']],front:[['#f3ead6','M36 58Q34 24 80 22Q126 24 124 58Q80 46 36 58Z'],['#3d5573','M36 56Q80 42 124 56V68Q80 54 36 68Z'],['#2d3a4a','M46 66Q80 54 114 66Q112 78 80 72Q48 78 46 66Z'],['#d8d2c6','M46 98Q56 104 66 102Q80 96 94 102Q104 104 114 98Q112 132 80 136Q48 132 46 98Z']],lines:'',brow:'M56 80Q64 76 72 80M88 80Q96 76 104 80',badge:1}};
const faceBits=(g,x,y,{shut,talk,dx=16,hue=INK,sad}={})=>{g.save();g.strokeStyle=g.fillStyle=hue;g.lineWidth=2.2;g.lineCap='round';for(const d of[-dx,dx]){g.beginPath();if(shut){g.arc(x+d,y-2,4.5,.2,Math.PI-.2);g.stroke()}else{g.ellipse(x+d,y,3.2,4.2,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+d+1.2,y-1.5,1.2,0,TAU);g.fill();g.fillStyle=hue}}g.globalAlpha=.3;g.fillStyle='#d2604c';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*(dx+8),y+11,7,4.5,0,0,TAU);g.fill()}g.globalAlpha=1;g.beginPath();if(talk){g.fillStyle='#7d2f2c';g.ellipse(x,y+21,6,talk>1?7:4,0,0,TAU);g.fill();g.stroke()}else if(sad){g.arc(x,y+27,8,Math.PI+.5,-.5);g.stroke()}else{g.arc(x,y+15,8,.35,Math.PI-.35);g.stroke()}g.restore()};
const person=(id,shut=0,talk=0)=>card(`n:${id}${shut}${talk}`,164,180,g=>{const put=a=>a.forEach(([h,d],i)=>shape(g,pathOf(d),h,{ink:2,box:150,sd:i+5}));
 if(FACE[id].two){for(const [x,fl,h] of[[0,1,'#4b4560'],[70,-1,'#5c4b63']]){g.save();g.translate(x,x?14:0);shape(g,pathOf('M14 176Q12 138 32 132H66Q86 138 84 176Z'),'#3d3a4c',{ink:2});shape(g,pathOf('M12 98Q6 48 48 46Q90 48 86 98L88 128H72L74 90H22L26 128H10Z'),h,{ink:2});shape(g,pathOf('M22 88Q22 64 48 64Q76 64 76 88Q76 126 48 128Q22 126 22 88Z'),'#e6dccf',{ink:2});shape(g,pathOf(fl>0?'M18 88Q20 52 50 52Q76 54 80 88Q62 82 48 66Q36 82 18 88Z':'M80 88Q78 52 48 52Q22 54 16 88Q34 82 50 66Q62 82 80 88Z'),h,{ink:2});faceBits(g,48,96,{shut,talk:talk&&(x?talk-1:talk),dx:12,sad:!talk});g.restore()}return}
 const f=FACE[id];put(f.back);put(f.body);shape(g,pathOf(f.head),f.skin,{ink:2.1,box:130,sd:3,hatch:false});if(f.tash===undefined&&id!=='prof'&&id!=='cap')shape(g,pathOf(`M${f.at[0]-4} ${f.at[1]+4}Q${f.at[0]-9} ${f.at[1]+14} ${f.at[0]+3} ${f.at[1]+13}`),f.skin,{ink:1.8,hatch:false});
 put(f.front);const dy=id==='prof'?8:id==='cap'?6:0;faceBits(g,f.at[0],f.at[1],{shut,talk,dx:17});if(dy)shape(g,pathOf(`&${f.at[0]},${f.at[1]+11},8,7`),f.skin,{ink:1.7,hatch:false});if(id==='drip')shape(g,pathOf('&80,98,10,8'),'#dd8f73',{ink:1.8,hatch:false});if(f.tash)shape(g,pathOf(f.tash),'#6d4c3a',{ink:1.8});
 if(f.lines)pen(g,f.lines,1.6);pen(g,f.brow,2.4);if(f.specs){g.fillStyle='rgba(255,255,255,.25)';for(const d of[-17,17]){g.beginPath();g.arc(f.at[0]+d,f.at[1],12,0,TAU);g.fill()}pen(g,`@${f.at[0]-17},${f.at[1]},12@${f.at[0]+17},${f.at[1]},12M${f.at[0]-5} ${f.at[1]-2}Q${f.at[0]} ${f.at[1]-6} ${f.at[0]+5} ${f.at[1]-2}`,1.8)}
 if(f.bird){shape(g,pathOf('M88 118Q90 108 100 110Q108 114 104 122Q98 130 90 126Z'),'#cd5741',{ink:1.5,hatch:false});shape(g,pathOf('M106 114L114 117L106 120Z'),'#e2b24c',{ink:1.3,hatch:false});g.fillStyle=INK;g.beginPath();g.arc(101,115,1.6,0,TAU);g.fill()}if(f.badge)shape(g,pathOf('@80,38,7'),'#e2b24c',{ink:1.6,hatch:false})});
const HANDS={crumb:'#eec3a4',drip:'#e7ad8b',twins:'#e6dccf',prof:'#c98f66',cap:'#b9785a'};
const knuckles=id=>card('h:'+id,40,30,g=>shape(g,pathOf('M4 26Q2 8 12 6Q18 2 22 6Q30 4 32 10Q38 14 36 26Z'),HANDS[id],{ink:1.9,box:36,hatch:false}));
/* pests, on 120 cards, looking right */
const beast=(id,pose=0)=>card('b:'+id+pose,150,120,g=>{const S=(d,h,o)=>shape(g,pathOf(d),h,{ink:2,box:110,...o}),dot=(x,y,r=2.6)=>{g.fillStyle=INK;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 if(id==='snail'){if(!pose){S('M22 104Q18 92 40 90H92Q104 88 104 70Q104 58 114 58Q124 60 122 76Q118 104 96 106H34Q24 108 22 104Z','#c9b27e');pen(g,'M112 60L106 44M118 60L122 44',2);dot(106,42,3.4);dot(122,42,3.4);pen(g,'M110 78Q115 82 120 77',1.7)}else S('M26 104Q22 96 40 94H86Q96 96 94 104Z','#c9b27e');S('M28 92Q22 44 62 40Q100 42 98 78Q94 96 72 96H36Z','#b8705a');pen(g,'M62 92Q40 90 42 68Q46 52 64 54Q80 58 76 74Q70 82 62 76Q58 68 66 68',2);if(pose)pen(g,'M100 100Q108 98 106 92',1.6)}
 if(id==='magpie'){S('M10 34L56 58L48 74Z','#4c5f78');S('M40 70Q48 38 82 40Q92 20 108 26Q124 34 116 52Q112 88 78 92Q50 92 40 70Z','#3b3946');S('M66 74Q84 88 108 66Q106 88 80 92Q66 90 66 74Z','#fbf4e2',{hatch:false});S('M46 62Q62 44 84 58Q80 76 58 76Z','#6d93b0');S('M118 36L138 42L117 48Z','#534a55');g.fillStyle='#fff';g.beginPath();g.arc(107,38,5,0,TAU);g.fill();dot(108,38,2.8);pen(g,pose?'M74 92L64 104M88 90L96 104':'M74 92V108M88 90V108M68 108H80M82 108H94',2.2);if(pose)S('M50 60Q30 20 62 6Q84 30 80 60Z','#4c5f78')}
 if(id==='cat'){if(pose){S('M18 96Q16 58 60 56Q112 54 120 84Q122 106 96 108H36Q18 108 18 96Z','#e0a05c');S('M84 74L80 54L94 62H106L120 54L118 76Q118 96 102 96Q86 96 84 74Z','#e0a05c',{hatch:false});pen(g,'M92 80Q96 84 100 80M106 80Q110 84 114 80M101 86L103 88L105 86M34 64Q40 74 36 84M48 58Q54 70 50 82M62 57Q68 68 64 80M24 98Q50 110 84 100',1.9)}else{S('M20 100Q12 60 6 40Q4 28 12 30Q20 38 28 66Q50 56 88 62L92 108H82L78 88H44L40 108H28Z','#e0a05c');S('M80 58L78 32L92 42H108L122 32L120 58Q118 80 100 80Q82 80 80 58Z','#e0a05c',{hatch:false});dot(93,56,3);dot(108,56,3);pen(g,'M100 63L98 66H103L100 63M44 62Q48 74 44 84M58 60Q62 72 58 84M84 62L70 58M84 66L70 68M117 62L130 58M117 66L130 68',1.7)}}
 if(id==='mole'){S('M30 112Q26 40 72 38Q118 40 114 112Z','#6b5a62');S('M54 70Q56 56 72 56Q90 56 92 70Q88 82 72 82Q58 82 54 70Z','#e6a59f',{hatch:false});dot(72,62,5);pen(g,'M50 58Q55 62 60 58M84 58Q89 62 94 58M64 78Q72 84 80 78',2);S('M20 108Q16 88 30 86Q42 90 38 110Z','#e6a59f',{hatch:false});S('M124 108Q128 88 114 86Q102 90 106 110Z','#e6a59f',{hatch:false});S('M46 44Q52 26 74 26Q96 28 98 46Q72 36 46 44Z','#e2b24c',{hatch:false});S('@72,34,6','#fbf4e2',{hatch:false})}});
/* the hand that shows a move without a word */
const pointer=()=>card('hand',90,110,g=>{shape(g,pathOf('M30 8Q38 2 44 10L50 46L74 52Q86 56 84 70L78 96Q74 106 60 106H44Q34 104 28 92L12 70Q8 58 20 60L32 68Z'),'#fffaf0',{ink:2.6,box:90,hatch:false});pen(g,'M56 50V62M68 54V65',2)});

/* THE PLACE. World units: 0 is the ground, up is less than 0. Drawn from the far trees to the front */
const $=q=>document.getElementById(q),cv=$('field'),cx=cv.getContext('2d');
let W=390,H=844,ST=0,SB=0,DPR=2,Z=1,GY=500,camX=0,camV=0,camTo=null,now=0,still=false,TOPY=60,TRAYY=700;
const XS=[],GATE=[],LEFT=[];{let x=96;const r=seeded(5);PLACE.forEach((p,k)=>{LEFT.push(x-96);for(let i=0;i<p.n;i++){XS.push(x+(r()-.5)*14);x+=122}GATE.push(x+6);x+=106});XS.push(x+60);for(let i=0;i<BLUEN;i++)XS.push(110+i*126)}
const BACKX=40,BOXX=XS[BOX],DOORX=BOXX+205,WORLD=DOORX+120,BLUEW=110+BLUEN*126+70,worldW=()=>S.side?BLUEW:WORLD;
const sx=x=>(x-camX)*Z,camMax=()=>Math.max(0,worldW()-W/Z),centre=()=>camX+W/Z/2;
const near=x=>{let b=0,d=1e9;const a=S.side?BLUE:0,z=S.side?SPOTS:BLUE;for(let i=a;i<z;i++){const q=Math.abs(XS[i]-x);if(q<d){d=q;b=i}}return[b,d]};
/* painted once: the wall and the earth of each stretch */
const EARTH=[['#c79f72','#a87b52'],['#a98f74','#7d6650'],['#8d8271','#665c51'],['#b08a52','#7f5f36'],['#d2b98a','#ac8d5e']];
const TILE=new Map();const tileW=k=>k===5?Math.max(BLUEW,Math.ceil(W/Z)+4):k===4?WORLD-LEFT[4]:LEFT[k+1]-LEFT[k];
const UPH=430,DOWN=300;
const tile=k=>{const key=k+'|'+Z.toFixed(3)+'|'+DPR+(k===5?'|'+W:'');let c=TILE.get(key);if(c)return c;if(TILE.size>3)TILE.delete(TILE.keys().next().value);const w=tileW(k)+(k<4?62:2),res=Math.min(2,Z*DPR);c=canvas(w*res,(UPH+DOWN)*res);const g=c.getContext('2d');g.scale(res,res);g.translate(0,UPH);paintTile(g,k,tileW(k)+2);if(k<4){/* the earth melts into the next stretch */g.globalCompositeOperation='destination-out';const w1=tileW(k),q=g.createLinearGradient(w1-6,0,w1+58,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(w1-6,-4,80,DOWN+8);g.globalCompositeOperation='source-over';pillar(g,k,w1)}{g.globalCompositeOperation='destination-out';const q=g.createLinearGradient(0,DOWN-86,0,DOWN);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(-9,DOWN-86,w+80,90)}TILE.set(key,c);return c};
const pillar=(g,k,x)=>{const c=['#b9c0b0','#8c9a86','#c0a27a','#a9b0a4'][k],P=(d,h,b=60)=>{g.save();g.translate(x-26,-240);shape(g,pathOf(d),h,{ink:1.7,box:b,sd:k+3});g.restore()};P('M4 30H48V248H4Z',c,150);P('M-2 18H54V34H-2Z',tone('#c9c4b0',.1));P('@26,4,14','#d8c7a0');g.save();g.translate(x-26,-240);pen(g,'M4 78H48M4 126H48M4 174H48M4 218H48M26 34V78M14 78V126M34 126V174M20 174V218',1);g.restore()};
const wob=(r,a)=>(r()-.5)*2*a;
const paintTile=(g,k,w)=>{const r=seeded(k*31+9),P=(d,h,o)=>shape(g,pathOf(d),h,{ink:1.5,box:90,sd:Math.floor(r()*99),...o}),line=(d,t=1.2,a=1)=>{g.globalAlpha=a;pen(g,d,t);g.globalAlpha=1};
 const blob=(x,y,a,b,h,o=.3)=>{g.fillStyle=h;for(let i=0;i<4;i++){g.globalAlpha=o*.4;g.beginPath();g.ellipse(x+wob(r,a*.12),y+wob(r,b*.12),a*(1-i*.12),b*(1-i*.1),wob(r,.2),0,TAU);g.fill()}g.globalAlpha=1};
 /* solid behind, so nobody shows through */if(k<4){g.fillStyle=PAPER;if(k===2){for(let i=0;i<40;i++){g.beginPath();g.ellipse(i*w/38,-150+r()*20,40,62,0,0,TAU);g.fill()}g.fillRect(-4,-160,w+8,164)}else g.fillRect(-4,k===3?-150:-200,w+8,204)}
 if(k===5){for(let x=10;x<w;x+=34){const h=40+r()*90;line(`M${x} 0Q${x+wob(r,10)} ${-h*.6} ${x+wob(r,24)} ${-h}`,1.2,.35);for(let q=.3;q<1;q+=.14)line(`M${x} ${-h*q}q8 -10 16 -8M${x} ${-h*q}q-8 -10 -16 -8`,.9,.28)}}
 if(k===0){/* brick, some of it never coloured in */blob(w*.4,-110,w*.46,96,'#d79a78',.5);blob(w*.8,-90,150,90,'#d8a88a',.45);for(let y=0;y<9;y++)for(let x=-(y%2)*22;x<w;x+=44){const q=r();if(q<.16)continue;const X=x+2+wob(r,1),Y=-(y+1)*21+wob(r,1);if(q>.62){g.globalAlpha=.16+r()*.22;g.fillStyle=q>.85?'#b8644a':'#c98462';g.fillRect(X,Y,40,17);g.globalAlpha=1}line(`M${X} ${Y}h${40+wob(r,1.5)}v17h-40z`,.9,.34)}P(`M-4 -206H${w+4}V-190H-4Z`,'#d9b48e',{box:200});
  for(const x of[150,430]){P(`M${x} -160h62v78h-62z`,'#e8dcc4',{box:80});P(`M${x+5} -155h24v32h-24zM${x+33} -155h24v32h-24zM${x+5} -119h24v32h-24zM${x+33} -119h24v32h-24z`,'#9dbcc4',{ink:1.1,box:80,hatch:false});P(`M${x-6} -84h74v9h-74z`,'#d9b48e')}P(`M590 -206h12v206h-12z`,'#8fa3a0');P(`M584 -150h24v8h-24zM584 -60h24v8h-24z`,'#8fa3a0',{hatch:false})}
 if(k===1){blob(w*.5,-100,w*.5,95,'#9db3b0',.55);let y=0;for(let q=0;q<7;q++){const h=24+r()*8;let x=-r()*30;while(x<w){const l=34+r()*40;if(r()>.12){const d=`M${x+4} ${y-3}q-4 -${h*.5} 2 -${h-6}h${l-10}q6 ${h*.4} 1 ${h-6}z`;if(r()>.5){g.globalAlpha=.3;g.fillStyle=r()>.5?'#8aa4a4':'#a7b39a';g.fill(pathOf(d));g.globalAlpha=1}line(d,1,.42)}x+=l}y-=h}P(`M-4 -204Q${w/2} -212 ${w+4} -204V-188H-4Z`,'#b3bdb0',{box:200});for(let i=0;i<26;i++){const x=r()*w;blob(x,-196+r()*8,16+r()*18,6,'#7f9d5c',.7)}
  const t=w*.5-28;P(`M${t-8} -132h16v132h-16z`,'#b9875a');P(`M${t-14} -140h28v16h-28z`,'#c99a5e');P(`M${t+10} -136h22q8 0 8 8v14h-12v-8h-18z`,'#c99a5e');P(`M${t-12} -156h24v7h-24zM${t-3} -150h6v12h-6z`,'#cd5741',{hatch:false});for(const x of[70,300,520])for(let i=0;i<7;i++)line(`M${x} 0Q${x+wob(r,8)} -30 ${x+(i-3)*13} ${-46-r()*20}`,1.3,.5)}
 if(k===2){for(let i=0;i<46;i++)blob(r()*w,-40-r()*220,40+r()*34,26+r()*22,['#5d7a66','#6f8a72','#4f6b62','#7b8f78'][i%4],.34);for(let i=0;i<150;i++){const x=r()*w,y=-10-r()*205;line(`M${x} ${y}q5 -9 12 -4q-3 9 -12 4z`,.9,.32)}for(const x of[60,360,w-70]){P(`M${x-22} 4Q${x-12} -120 ${x-20} -385H${x+22}Q${x+10} -120 ${x+30} 4Q${x+6} -10 ${x-22} 4Z`,'#7a6656',{box:120});line(`M${x-8} -30Q${x-2} -160 ${x-8} -320M${x+6} -60Q${x+2} -200 ${x+8} -380`,1.1,.5)}for(let i=0;i<70;i++){const q=i%7<4;blob(40+r()*(w-80),-392+r()*70,34+r()*22,14+r()*18,['#5d7a66','#6f8a72','#4f6b62','#8a9a78'][i%4],q?.5:.7)}for(let i=0;i<120;i++){const x=20+r()*(w-40),y=-410+r()*100;line(`M${x} ${y}q6 -9 13 -4q-3 10 -13 4z`,1,.5)}for(const [x,y] of[[196,4],[500,3]]){P(`M${x} ${y}v-20h8v20z`,'#f3ead6',{ink:1.2});P(`M${x-10} ${y-18}q14 -22 28 0z`,'#cd5741',{ink:1.3});}}
 if(k===3){blob(w*.5,-100,w*.5,95,'#d9b878',.4);for(let x=-10;x<w;x+=36){const h=186+wob(r,9);P(`M${x} 6v-${h}l16 -13l16 13v${h}z`,r()>.4?'#d6b483':'#c9a878',{ink:1.3,box:140,hatch:r()>.5});line(`M${x+10} -20q4 -40 0 -80M${x+22} -60q-4 -50 1 -90`,.8,.35)}P(`M-4 -140h${w+8}v12h-${w+8}zM-4 -52h${w+8}v12h-${w+8}z`,'#c39a66',{box:300});
  P(`M205 6Q230 -98 330 -112Q430 -104 462 6Z`,'#8a6238',{box:260});for(const [x,y,h] of[[260,-40,'#e38d48'],[300,-84,'#8fa86d'],[350,-60,'#f3d469'],[390,-80,'#cd5741'],[420,-30,'#8fa86d'],[330,-24,'#fbf4e2']])P(`&${x},${y},${9+r()*6},${6+r()*4}`,h,{ink:1.3});line('M250 -20l16 -8M300 -50l14 6M370 -30l18 -6M400 -52l8 10M280 -66l10 -4',1.2,.7);P('M452 -150h7v154h-7z','#a97e54',{ink:1.3});P('M440 -10h30v-26q-15 -8 -30 0z','#98a3a3',{ink:1.3})}
 if(k===4){blob(w*.4,-60,w*.4,36,'#b9c48c',.6);blob(w*.75,-76,w*.3,30,'#cfd19c',.6);line(`M-4 -86Q${w*.25} -120 ${w*.5} -88T${w+4} -100`,1.3,.5);for(let x=8;x<DOORX-LEFT[4]-70;x+=26){P(`M${x} 4V-170l5 -14l5 14V4z`,'#6f8387',{ink:1.2,hatch:false})}P(`M-4 -150h${DOORX-LEFT[4]-60}v8H-4zM-4 -40h${DOORX-LEFT[4]-60}v8H-4z`,'#6f8387',{box:300,hatch:false});
  const b=BOXX-LEFT[4];blob(b,-4,110,18,'#8fa35f',.5);const d=DOORX-LEFT[4];P(`M${d-64} 4V-196Q${d} -262 ${d+64} -196V4H${d+46}V-184Q${d} -232 ${d-46} -184V4Z`,'#b98a6a',{box:200});P(`M${d-46} 4V-184Q${d} -232 ${d+46} -184V4Z`,'#4f7ba6',{box:180});line(`M${d-16} 2V-206M${d+16} 2V-206`,1.2,.6);P(`@${d+30},-90,6`,'#e2b24c',{hatch:false})}
 if(k===5){/* the way back: daylight through an arch */g.fillStyle='#1f4a78';g.fill(pathOf('M-2 4V-168Q40 -232 82 -168V4Z'));g.fillStyle='#f4ead2';g.fill(pathOf('M10 4V-160Q40 -208 70 -160V4Z'));g.fillStyle='#d7a184';g.fillRect(10,-92,60,96);g.fillStyle='#a9bb8e';g.beginPath();g.ellipse(40,-96,30,16,0,0,TAU);g.fill();line('M-2 4V-168Q40 -232 82 -168V4M10 4V-160Q40 -208 70 -160V4M10 -60H70M10 -30H70M30 -90V-60M52 -60V-30M30 -30V2',2)}
 /* earth, cut open like a cake */
 const [a,b]=k===5?['#2c5d92','#1f4a78']:EARTH[k];const top=[];for(let x=-4;x<=w+(k<4?74:4);x+=16)top.push([x,Math.sin(x*.021+k)*3+wob(r,1.6)]);const W0=w;if(k<4)w+=62;const e=new Path2D();e.moveTo(-4,DOWN+4);top.forEach(([x,y])=>e.lineTo(x,y));e.lineTo(w+4,DOWN+4);e.closePath();g.save();g.fillStyle=k===5?'#1f4a78':PAPER;g.fill(e);g.clip(e);const q=g.createLinearGradient(0,0,0,DOWN);q.addColorStop(0,a);q.addColorStop(.45,b);q.addColorStop(1,tone(b,-.25));g.globalAlpha=k===5?1:.86;g.fillStyle=q;g.fillRect(-4,-8,w+8,DOWN+12);g.globalAlpha=1;for(let i=0;i<w/22;i++)blob(r()*w,20+r()*DOWN,30+r()*50,14+r()*26,r()>.5?tone(b,-.25):tone(a,.25),.2);
 for(let i=0;i<w/7;i++){const x=r()*w,y=8+r()*r()*DOWN;if(r()>.4)line(`M${x} ${y}l${4+r()*8} ${wob(r,2)}`,1,.22);else line(`@${x},${y},${1+r()*1.6}`,.8,.3)}
 for(let i=0;i<w/52;i++){const x=r()*w,y=100+r()*160;P(`&${x},${y},${8+r()*12},${6+r()*7}`,k===5?'#3a6a9c':['#cfc0a4','#b9b1a2','#bba58c'][i%3],{ink:1.2,box:40})}
 for(let i=0;i<w/210;i++){const x=60+r()*(w-120),y=128+r()*70;if(i%3===0)P(`M${x} ${y}q10 -9 20 0t20 0q6 6 0 9q-10 8 -20 0t-20 0q-6 -4 0 -9z`,k===5?'#5a86b4':'#e0a090',{ink:1.3,box:50,hatch:false});else if(i%3===1)P(`M${x} ${y}q-7 -5 -3 -9q5 -3 8 3h22q3 -7 9 -3q4 4 -3 9q7 5 3 9q-5 3 -8 -3h-22q-3 7 -9 3q-4 -5 3 -9z`,k===5?'#7fa6cc':'#f1e8d2',{ink:1.2,box:50,hatch:false});else line(`M${x} ${y}q30 -20 52 6t46 4M${x+20} ${y-8}q6 14 0 26`,1.3,.4)}
 g.restore();pen(g,'M'+top.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L'),2);
 for(let i=0;i<w/9;i++){const x=r()*w,y=Math.sin(x*.021+k)*3,h=5+r()*11;g.globalAlpha=.75;g.strokeStyle=k===5?'#cfe3f2':['#7d8f52','#6c8a62','#5f7a62','#94884a','#97a35c'][k];g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+1);g.quadraticCurveTo(x+wob(r,2),y-h*.6,x+wob(r,7),y-h);g.stroke()}g.globalAlpha=1;
};
/* paper, and the far trees */
let paper,far,farKey='';
const backdrop=()=>{const key=W+'|'+H+'|'+DPR+S.side;if(key===farKey)return;farKey=key;const s=S.side;paper=canvas(W*DPR/2,H*DPR/2);let g=paper.getContext('2d');g.scale(DPR/2,DPR/2);g.fillStyle=s?'#2a5f96':PAPER;g.fillRect(0,0,W,H);const r=seeded(3);for(let i=0;i<70;i++){g.globalAlpha=.05;g.fillStyle=s?(r()>.5?'#3f79b4':'#1d4a7a'):r()>.5?'#d9c08c':'#fffdf2';g.beginPath();g.ellipse(r()*W,r()*H,40+r()*130,30+r()*80,r()*3,0,TAU);g.fill()}g.globalAlpha=.16;g.fillStyle=s?'#bcd8ee':'#8d6a3c';for(let i=0;i<W*H/900;i++)g.fillRect(r()*W,r()*H,.8,.8);g.globalAlpha=1;
 far=canvas(1000,260);g=far.getContext('2d');if(s)return;for(let i=0;i<26;i++){const x=i*40+r()*20,h=60+r()*120;g.globalAlpha=.13;g.fillStyle=['#8fae9c','#a9bb8e','#9db4b8'][i%3];for(let q=0;q<4;q++){for(const o of[-1000,0,1000]){g.beginPath();g.ellipse(x+o,260-h*.62,24+r()*26,h*.5,0,0,TAU);g.fill()}}g.globalAlpha=.25;g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(x,260);g.lineTo(x+4,260-h*.9);g.stroke()}g.globalAlpha=1};
/* what is only for the eye */
let FX=[],FLY=[],SAY=[],VIS={},shake=0,bolt=0,washT=[1,1,1,1,1],birdT=0;
const splat=(x,y,col,n=8,p=1)=>{if(still)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(40+Math.random()*130)*p;FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60*p,r:(3+Math.random()*8)*Math.sqrt(p),c:col[i%col.length],t:0,l:.5+Math.random()*.6,g:260})}if(FX.length>260)FX.splice(0,FX.length-260)};
const word=(x,y,t,big)=>{SAY.push({x,y,t,big,a:0});if(SAY.length>14)SAY.shift()};
const colsOf=k=>PIC[k].map(s=>HUE[s.split('|')[0].replace('!','')]).filter(Boolean);
const vis=i=>{const p=S.spot[i];let v=VIS[i];if(!p){delete VIS[i];return{}}if(!v||v.sd!==p.sd||v.k!==p.k)v=VIS[i]={sd:p.sd,k:p.k,g:gOf(i),f:p.ph==='ripe'?1:0,sq:0,sv:0,pull:0,lean:0,d:deep(p.k,p.n),drop:0,wet:p.wet};return v};
const gOf=i=>{const p=S.spot[i],D=need(S,i);return p.ph==='ripe'?1:clamp(.13+.87*(p.n+ease(p.p))/D,0,1)};
const SKYHUE={clear:null,rain:['#7f9db5',.2],wind:['#a8c3b4',.16],fog:['#e9ebe6',.34],frost:['#b9d6e6',.26],storm:['#4c4a68',.36]};
let skyMix={c:'#ffffff',a:0,k:'clear'};
const drops=Array.from({length:70},(_,i)=>({x:(i*.618)%1,y:(i*.377)%1,s:.7+(i%7)/10}));
const wetShape=(c,x,d,w=44)=>{const b=16+d*78;c.beginPath();c.moveTo(x-w,2);c.bezierCurveTo(x-w*.98,b*.7,x-w*.55,b,x,b);c.bezierCurveTo(x+w*.55,b,x+w*.98,b*.7,x+w,2);c.closePath()};
const heart=(c,x,y,r)=>{c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.7,y-r*1.1,x,y-r*.35);c.bezierCurveTo(x+r*.7,y-r*1.1,x+r*1.5,y-r*.1,x,y+r*.9);c.closePath()};
const dropIcon=(c,x,y,r)=>{c.beginPath();c.moveTo(x,y-r*1.4);c.quadraticCurveTo(x+r*1.1,y,x+r*.8,y+r*.5);c.arc(x,y+r*.4,r*.85,0,Math.PI);c.quadraticCurveTo(x-r*1.1,y,x,y-r*1.4);c.closePath()};
const inkUp=(c,f,w=1.8)=>{c.fillStyle=f;c.fill();c.strokeStyle=inkOf();c.lineWidth=w;c.lineJoin='round';c.stroke()};
const drawSpotEarth=(c,i)=>{const p=S.spot[i],x=XS[i],v=p&&vis(i),blue=!!S.side;if(!isOpen(S,i)&&i!==BOX)return;
 if(!p){if(i===BOX){if(S.box===0){c.fillStyle='rgba(60,40,25,.22)';c.beginPath();c.ellipse(x,3,62,7,0,0,TAU);c.fill();const e=pic('box');c.save();c.translate(x,-44+2);c.rotate(-.05);c.drawImage(e.c,-60,-60,120,120);c.restore();tag(c,x+12,-20);return}
   c.fillStyle='rgba(60,40,25,.5)';c.beginPath();c.moveTo(x-58,1);c.quadraticCurveTo(x,96,x+58,1);c.closePath();c.fill();return}
  c.save();c.translate(x,0);c.fillStyle=blue?'rgba(15,40,70,.55)':'rgba(74,48,30,.42)';c.beginPath();c.moveTo(-25,1);c.quadraticCurveTo(-16,24,0,25);c.quadraticCurveTo(17,24,25,1);c.closePath();c.fill();c.strokeStyle=inkOf();c.globalAlpha=.6;c.lineWidth=1.5;c.beginPath();c.moveTo(-25,1);c.quadraticCurveTo(-16,24,0,25);c.quadraticCurveTo(17,24,25,1);c.stroke();c.globalAlpha=1;c.fillStyle=blue?'#3b6c9f':tone(EARTH[HOME[i]][0],-.06);for(const d of[-1,1]){c.beginPath();c.ellipse(d*32,0,11,6.5,0,Math.PI,TAU);c.fill();c.strokeStyle=inkOf();c.lineWidth=1.4;c.stroke()}c.restore();return}
 const big=p.k==='box',w=big?84:46,wet=v.wet;if(wet>.01||p.puddle){c.fillStyle=blue?'rgba(150,200,240,.34)':'rgba(52,30,20,.5)';wetShape(c,x,wet,w);c.fill();c.strokeStyle=blue?'rgba(220,240,255,.7)':'rgba(40,22,14,.55)';c.lineWidth=1.6;c.stroke()}
 const y=16+v.d*78,s=big?.62:.36,ok=p.ph==='thirst'&&Math.abs(p.wet-deep(p.k,p.n))<=width(S,i),glad=p.ph!=='thirst'||ok;
 if(p.ph==='thirst'){/* the line to reach: it brightens when the water is there */c.save();c.setLineDash([5,5]);c.strokeStyle=ok?'#ffe27a':blue?'rgba(255,255,255,.6)':'rgba(255,246,220,.72)';c.lineWidth=ok?4:2;c.beginPath();c.arc(x,y,(big?40:24)+(ok?2+Math.sin(now*14)*1.5:0),0,TAU);c.stroke();c.restore();if(ok){c.globalAlpha=.3;c.fillStyle='#ffe27a';c.beginPath();c.arc(x,y,big?48:30,0,TAU);c.fill();c.globalAlpha=1}}
 /* roots */c.strokeStyle=inkOf();c.globalAlpha=.55;c.lineWidth=1.4;const g=v.g;for(let q=-3;q<=3;q++){const a=q*.42,l=(12+g*22)*(1-Math.abs(q)*.08);c.beginPath();c.moveTo(x,2);c.quadraticCurveTo(x+q*5,y*.5,x+Math.sin(a)*l*1.5,Math.min(y-4,8+Math.cos(a)*l*1.1));c.stroke()}c.globalAlpha=1;
 c.save();c.translate(x,y);c.rotate(Math.sin(p.sd)*.35+(p.held?Math.sin(now*22)*.03:0));const e=pic(p.k);c.scale(s*(1+v.sq*.2),s*(1-v.sq*.2));c.drawImage(e.c,-56,-56,112,112);c.restore();
 /* asleep until the water comes */c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=blue?'#12355a':INK;c.lineWidth=2;c.lineCap='round';for(const d of[-5.5,5.5]){c.beginPath();c.arc(d,1,4.6,0,TAU);c.save();c.fillStyle=blue?'#d7e9f6':'#fffaf0';c.fill();c.restore();c.beginPath();if(glad){c.arc(d,1,2.4,0,TAU);c.fill()}else{c.arc(d,-.5,3,.3,Math.PI-.3);c.stroke()}}c.restore();
 if(p.puddle){c.fillStyle='rgba(127,170,200,.75)';c.beginPath();c.ellipse(x,1,48,7,0,0,TAU);c.fill();c.strokeStyle=inkOf();c.lineWidth=1.3;c.stroke();c.strokeStyle='#fff';c.beginPath();c.ellipse(x-10,0,14,2,0,0,TAU);c.stroke()}};
const LABEL=['BURY','ME','AND','BRING','A SPOON'];
const tag=(c,x,y,s=1,full)=>{c.save();c.translate(x,y);c.scale(s,s);c.rotate(.04);shape(c,pathOf('M-34 -21H30L40 0L30 21H-34Z'),'#f7ecd0',{ink:1.6,box:60,hatch:false});c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<5;i++){const r=i<2?0:i<4?1:2,X=[-17,9,-20,10,-2][i],Y=-12+r*12;if((full??S.label)>>i&1){c.font='700 9px '+HANDF;c.fillText(LABEL[i],X,Y)}else{c.globalAlpha=.55;c.strokeStyle=INK;c.lineWidth=1.1;c.beginPath();const l=i===4?26:11;for(let q=-l;q<l;q+=3)c.lineTo(X+q,Y+(q/3%2?2.4:-2.4));c.stroke();c.globalAlpha=1}}c.restore()};
const HANDF='"Bradley Hand","Segoe Print","Comic Neue","Noteworthy",cursive',SERIF='Baskerville,"Baskerville Old Face","Hoefler Text","Palatino Linotype",Palatino,Georgia,serif';
const neighbourX=w=>{const a=LEFT[w]+70,b=GATE[w]-40,m=46/Z;return clamp(centre(),Math.max(a,camX+m),Math.max(a,Math.min(b,camX+W/Z-m)))};
let NB=WHO.map((_,w)=>({x:LEFT[w]+300,up:0,joy:0,talk:0}));
const drawPeople=(c,dt)=>{for(let w=0;w<S.open;w++){const n=NB[w],o=S.ask[w],q=clamp(centre(),LEFT[w]+70,GATE[w]-50),want=(o||n.joy>0||(w===0&&!S.picks))?1:0;n.x+=(q-n.x)*Math.min(1,dt*(still?9:2.2));n.up+=((want?(w===0&&!S.picks?.42:1):0)-n.up)*Math.min(1,dt*5);n.joy=Math.max(0,n.joy-dt);n.talk=Math.max(0,n.talk-dt);if(n.up<.02||sx(n.x)<-150||sx(n.x)>W+150)continue;
  const walk=Math.abs(q-n.x)>6?Math.sin(now*11)*3:0,t=n.talk>0?1+(Math.floor(now*8)%2):0,e=person(WHO[w].id,(Math.sin(now*.7+w*2)>.985||n.joy>.6)?1:0,t),y=-204+118*(1-n.up)-(n.joy>0?Math.abs(Math.sin(now*9))*12:0)+walk*.4+Math.sin(now*1.7+w)*1.2;c.save();c.translate(n.x,y);c.rotate(walk*.008);const s=.84;c.drawImage(e.c,-82*s,-132*s,164*s,180*s);c.restore();n.y=y}};
const drawFingers=c=>{for(let w=0;w<S.open;w++){const n=NB[w];if(n.up<.6||n.joy>0||sx(n.x)<-150||sx(n.x)>W+150)continue;const e=knuckles(WHO[w].id);c.save();c.translate(n.x-50,-222);c.drawImage(e.c,0,0,36,27);c.translate(100,0);c.scale(-1,1);c.drawImage(e.c,0,0,36,27);c.restore()}};
/* what they want, in pictures */
const bubbleAt=w=>{const n=NB[w],o=S.ask[w];if(!o||n.up<.7)return null;const x=sx(n.x);if(x<-20||x>W+20)return null;const wide=o.k&&w===0&&S.step[0]===3&&o.story?150:o.tag&&o.tr?118:o.k&&(o.tr||o.pz)?104:76,h=66,left=x>W*.5,bx=clamp(left?x-46*Z-wide:x+46*Z,6,W-wide-6),by=Math.max(TOPY+2,GY-(n.y?-n.y:204)*Z-92*Z-6);return{x:bx,y:by,w:wide,h,tx:x+(left?-24:24)*Z,left}};
const drawBubble=(c,w)=>{const b=bubbleAt(w),o=S.ask[w];if(!b)return;const pop=ease(clamp((NB[w].up-.7)/.3,0,1));c.save();c.translate(b.left?b.x+b.w:b.x,b.y+b.h);c.scale(pop,pop);c.translate(b.left?-b.w:0,-b.h);const w0=b.w,h=b.h,t=b.left?w0-24:24;const p=new Path2D(`M12 0H${w0-12}Q${w0} 0 ${w0} 12V${h-12}Q${w0} ${h} ${w0-12} ${h}H${t+9}L${t+(b.left?12:-12)} ${h+13}L${t-7} ${h}H12Q0 ${h} 0 ${h-12}V12Q0 0 12 0Z`);c.fillStyle='#fffaf0';c.fill(p);c.strokeStyle=INK;c.lineWidth=2;c.stroke(p);
 const put=(k,x,s,look)=>{const e=pic(k,look);c.drawImage(e.c,x-s/2,h/2-s/2,s,s)};let x=38;
 if(o.k){const kn=S.known[o.k]||!KIND[o.k].gen;if(w0===150){put('button',30,46);put('sock',84,46);heart(c,57,h/2,8);c.fillStyle='#cd5741';c.fill();put('puppet',126,42,'shape')}else{put(o.k,x,56,kn?'':'shape');if(!kn){c.font='900 24px '+SERIF;c.fillStyle='#fffaf0';c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle=INK;c.strokeText('?',x,h/2+2);c.fillText('?',x,h/2+2)}}x+=44}
 else if(o.tag){c.font='700 14px '+SERIF;c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';const l=TAG[o.tag].split(' ');c.fillText('something',38+2,h/2-9);c.fillText(TAG[o.tag].length>10?l.slice(-2).join(' '):TAG[o.tag],40,h/2+9);x=94}
 if(o.tr)skyIcon(c,o.tr,x,h/2,15);if(o.pz)rosette(c,x+2,h/2,14);if(o.n>1){for(let q=0;q<o.n;q++){c.beginPath();c.arc(w0-14-q*13,12,4.6,0,TAU);c.fillStyle=q<o.got?'#8fa86d':'#fffaf0';c.fill();c.strokeStyle=INK;c.lineWidth=1.5;c.stroke()}}c.restore()};
const rosette=(c,x,y,r)=>{c.save();c.translate(x,y);c.fillStyle='#cd5741';c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.moveTo(-r*.5,r*.4);c.lineTo(-r*.8,r*1.7);c.lineTo(-r*.1,r*1.2);c.lineTo(r*.1,r*1.2);c.lineTo(r*.8,r*1.7);c.lineTo(r*.5,r*.4);c.closePath();c.fill();c.stroke();c.beginPath();for(let i=0;i<=20;i++){const a=i/20*TAU,q=i%2?r:r*.84;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fillStyle='#e2b24c';c.fill();c.stroke();c.beginPath();c.arc(0,0,r*.55,0,TAU);c.fillStyle='#fffaf0';c.fill();c.stroke();c.restore()};
const skyIcon=(c,k,x,y,r)=>{c.save();c.translate(x,y);c.strokeStyle=INK;c.lineWidth=1.8;c.lineCap=c.lineJoin='round';const cloud=h=>{c.beginPath();c.moveTo(-r*.8,r*.2);c.arc(-r*.5,-r*.15,r*.42,2.2,4.6);c.arc(0,-r*.42,r*.52,3.6,5.9);c.arc(r*.55,-r*.1,r*.4,4.8,7.6);c.closePath();c.fillStyle=h;c.fill();c.stroke()};
 if(k==='clear'){c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8;c.moveTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke();c.beginPath();c.arc(0,0,r*.5,0,TAU);c.fillStyle='#f3c14b';c.fill();c.stroke()}
 if(k==='rain'){cloud('#a9c4d8');for(const d of[-.5,0,.5]){dropIcon(c,d*r,r*.72,r*.16);c.fillStyle='#5b8fc0';c.fill();c.lineWidth=1;c.stroke()}}
 if(k==='wind'){c.beginPath();c.moveTo(-r,-r*.35);c.lineTo(r*.3,-r*.35);c.arc(r*.3,-r*.68,r*.33,1.57,-2,true);c.moveTo(-r*.8,r*.1);c.lineTo(r*.6,r*.1);c.arc(r*.6,r*.45,r*.35,-1.57,2);c.moveTo(-r,r*.5);c.lineTo(0,r*.5);c.stroke()}
 if(k==='fog'){for(let i=0;i<4;i++){c.beginPath();const w=[.7,1,.85,.6][i]*r,Y=(-.6+i*.42)*r;c.moveTo(-w,Y);c.quadraticCurveTo(-w*.5,Y-4,0,Y);c.quadraticCurveTo(w*.5,Y+4,w,Y);c.stroke()}}
 if(k==='frost'){c.strokeStyle='#3f7ea6';c.lineWidth=2.2;c.beginPath();for(let i=0;i<6;i++){c.rotate(TAU/6);c.moveTo(0,0);c.lineTo(0,-r);c.moveTo(-r*.28,-r*.8);c.lineTo(0,-r*.52);c.lineTo(r*.28,-r*.8)}c.stroke()}
 if(k==='storm'){cloud('#8583a0');c.beginPath();c.moveTo(r*.1,0);c.lineTo(-r*.35,r*.62);c.lineTo(0,r*.56);c.lineTo(-r*.15,r*1.1);c.lineTo(r*.42,r*.36);c.lineTo(r*.08,r*.42);c.lineTo(r*.3,0);c.closePath();c.fillStyle='#ffd83d';c.fill();c.lineWidth=1.3;c.stroke()}c.restore()};
const podXY=e=>{const [i,j]=ends(e);return[(XS[i]+XS[j])/2,-26]};
const podCard=()=>card('pod',90,60,g=>{g.translate(45,30);shape(g,pathOf('M-38 4Q-20 -24 8 -20Q34 -16 40 -8Q30 22 0 22Q-26 20 -38 4Z'),'#9dbf62',{ink:2.2,box:60});for(const d of[-17,1,18])shape(g,pathOf(`@${d},1,8`),'#d7e58d',{ink:1.4,box:30,hatch:false})});
const drawPod=(c,e)=>{const o=S.pod[e],[i,j]=ends(e),[x,y]=podXY(e),f=o.f,rp=f>=1;c.strokeStyle=inkOf();c.lineWidth=4;c.beginPath();c.moveTo(XS[i]+14,-8);c.quadraticCurveTo(x,14-40*f,XS[j]-14,-8);c.stroke();c.strokeStyle=S.side?'#cfe3f2':'#8fae6a';c.lineWidth=2;c.stroke();const s=.3+.7*ease(f),b=rp?1+Math.sin(now*6)*.06:1;if(rp){c.globalAlpha=.32+.12*Math.sin(now*6);c.fillStyle='#ffe27a';c.beginPath();c.arc(x,y,38,0,TAU);c.fill();c.globalAlpha=1}const q=podCard();if(!rp){/* how far along it is */c.lineWidth=7;c.strokeStyle=S.side?'#1f4a78':INK;c.globalAlpha=.75;c.beginPath();c.arc(x,y,34,0,TAU);c.stroke();c.globalAlpha=1;c.lineWidth=4;c.strokeStyle=S.side?'#5a86b4':'#e9dcbd';c.stroke();c.strokeStyle=S.side?'#fff':'#e2b24c';c.beginPath();c.arc(x,y,34,-Math.PI/2,-Math.PI/2+TAU*f);c.stroke()}c.save();c.translate(x,y);c.rotate(-.12+(rp?Math.sin(now*9)*.08:0));c.scale(s*b,s*b);c.drawImage(q.c,-45,-30,90,60);c.restore();
 if(!rp){/* a bee at work */const a=now*3,X=XS[i]+(XS[j]-XS[i])*(.5+.5*Math.sin(a*.7)),Y=-150-Math.sin(a*2)*14;bee(c,X,Y,Math.cos(a*.7)>0?1:-1)}};
const bee=(c,x,y,d)=>{const e=card('bee',40,34,g=>{g.translate(20,18);shape(g,pathOf('&-4,-9,8,6'),'#dfeaf0',{ink:1.2,hatch:false});shape(g,pathOf('&5,-9,7,6'),'#dfeaf0',{ink:1.2,hatch:false});shape(g,pathOf('&0,1,12,8'),'#f3c14b',{ink:1.6,box:24,hatch:false});pen(g,'M-3 -6V8M3 -7V8',2.4);g.fillStyle=INK;g.beginPath();g.arc(9,-1,1.6,0,TAU);g.fill()});c.save();c.translate(x,y+Math.sin(now*30)*1.4);c.scale(d,1);c.drawImage(e.c,-20,-17,40,34);c.restore()};
const pestXY=()=>{const p=S.pest,x=XS[p.i],o=p.st==='come'?1-clamp(p.tm/({snail:4,magpie:1.2,cat:2.4,mole:1}[p.t]),0,1):p.st==='go'?clamp(p.tm/3,0,1):0,d=p.dir||1;
 if(p.t==='snail')return[x-d*(26+o*190),-1,d];if(p.t==='magpie'){const v=S.spot[p.i],t=v?plantTall(v.k):120;return[x+(p.st==='go'?-1:1)*o*330+10,-t-18-o*170,p.st==='go'?-1:1]}
 if(p.t==='cat')return[x+(p.soft?34:0)-o*(p.st==='come'?160:-170),2,1];return[x,40*o+2,1]};
const drawPest=c=>{const p=S.pest;if(!p)return;const [x,y,d]=pestXY(),s={snail:.62,magpie:.72,cat:.9,mole:.66}[p.t],pose=p.t==='snail'?(p.st==='go'?1:0):p.t==='magpie'?(p.st==='act'?0:Math.floor(now*9)%2):p.t==='cat'?(p.st==='nap'?1:0):0,e=beast(p.t,pose);c.save();if(p.t==='mole'){c.beginPath();c.rect(x-80,-200,160,203);c.clip()}c.translate(x,y);if(p.t==='snail'&&p.st==='go')c.globalAlpha=1-clamp(p.tm/3,0,1);c.scale(d*s,s*(1+Math.sin(now*(p.t==='cat'&&pose?2:7))*(pose&&p.t==='cat'?.03:.02)));c.drawImage(e.c,-70,-109,150,120);c.restore();
 if(p.t==='cat'&&p.st==='nap'){c.font='700 17px '+HANDF;c.fillStyle=INK;c.globalAlpha=.7;const q=now*.5%1;c.fillText('z',x+44+q*12,-74-q*26);c.globalAlpha=1}
 if(p.st==='act'&&p.t!=='cat'){c.strokeStyle='#cd5741';c.lineWidth=3;c.lineCap='round';c.beginPath();const Y=y-s*(p.t==='mole'?96:86);for(const a of[-.6,0,.6]){c.moveTo(x+Math.sin(a)*16,Y-Math.cos(a)*6);c.lineTo(x+Math.sin(a)*27,Y-Math.cos(a)*17-Math.sin(now*9)*2)}c.stroke()}};
const drawCan=(c,i)=>{const p=S.spot[i],v=vis(i),h=Math.max(70,plantTall(p.k,v.g)*.8),x=XS[i]+58,y=-h-34,e=pic('can');c.save();c.translate(x,y+Math.sin(now*20)*1.2);c.rotate(-.62);c.drawImage(e.c,-44,-44,88,88);c.restore();c.strokeStyle='#5b8fc0';c.lineWidth=2.4;c.lineCap='round';c.beginPath();const n=S.tools.rose?13:7,sp=S.tools.rose?70:15;for(let q=0;q<n;q++){const f=(now*2.6+q*.37)%1,X=XS[i]+14+((q/(n-1))-.5)*sp-f*14,Y=mix(y+26,0,f*f*.7+f*.3);c.moveTo(X,Y);c.lineTo(X-1.5,Math.min(0,Y+9))}c.stroke()};
const drawPlants=(c,dt)=>{const a=S.side?BLUE:0,z=S.side?SPOTS:BLUE,m=130;for(let i=a;i<z;i++){const p=S.spot[i];if(!p)continue;const v=vis(i),x=sx(XS[i]);const G=gOf(i),ripe=p.ph==='ripe';v.g+=(G-v.g)*Math.min(1,dt*7);const F=ripe?1:p.ph==='grow'&&p.n===need(S,i)-1?clamp((p.p-.62)/.38,0,1)*.62:p.again&&p.ph==='grow'?.2:0;v.f+=(F-v.f)*Math.min(1,dt*(ripe?11:8));v.sv+=(-v.sq*190-v.sv*9)*dt;v.sq+=v.sv*dt;v.d+=(deep(p.k,Math.min(p.n,need(S,i)-1))-v.d)*Math.min(1,dt*6);v.wet+=(p.wet-v.wet)*Math.min(1,dt*26);const dr=p.ph==='thirst'&&!p.held&&p.age>1.4?.55:0;v.drop+=(dr-v.drop)*Math.min(1,dt*3);
  if(x<-m*Z-80||x>W+m*Z+80)continue;let ln=0;const ps=pairs(S,i);for(const j of ps)if(!p.mate[j])ln+=j>i?1:-1;v.lean+=(clamp(ln,-1,1)*(.7+.12*Math.sin(now*3))-v.lean)*Math.min(1,dt*3);
  const look=ripe?p.tr:p.tr==='storm'?'storm':'',wind=S.side?0:S.sky==='wind'||S.sky==='storm'?.5+Math.sin(now*2.4+i)*.5:Math.sin(now*1.1+i*1.7)*.16,b=p.big&&ripe?1.38:1;c.save();c.translate(XS[i],0);c.scale(b*(1+v.sq*.16),b*(1-v.sq*.2+v.pull*.16));if(i===BOX)c.scale(1.12,1.12);drawPlant(c,p.k,p.sd,v.g,v.f,{sway:still?0:wind,look,t:still?0:now,lean:v.lean,drop:v.drop,squash:ripe?Math.max(0,v.sq):0,bud:1});c.restore();
  if(v.g<.42){const q=clamp((.46-v.g)*6,0,1)*Math.min(1,v.g*9),pop=1+v.sq*.25;c.save();c.translate(XS[i],-2);c.scale(q*pop,q*pop);c.strokeStyle=inkOf();c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,2);c.quadraticCurveTo(-2,-12,0,-24);c.stroke();c.strokeStyle='#8fae6a';c.lineWidth=2.6;c.stroke();const e=leaf('round',1,0);for(const d of[-1,1]){c.save();c.translate(0,-22);c.scale(d*.62,.62);c.rotate(-.42+Math.sin(now*3+i)*.06+v.drop*.7);c.drawImage(e.c,-8,-32,122,64);c.restore()}c.restore()}
  if(ripe&&p.pz)rosette(c,XS[i]+30,-14,12);
  if(p.ph==='thirst'&&!p.held&&p.age>.3){const Y=-plantTall(p.k,v.g)*(1-v.drop*.1)-26+Math.sin(now*4+i)*4;c.beginPath();c.arc(XS[i],Y,15,0,TAU);c.fillStyle=S.side?'#2a5f96':'#fffaf0';c.fill();c.strokeStyle=inkOf();c.lineWidth=1.8;c.stroke();dropIcon(c,XS[i],Y+1,7.5);inkUp(c,'#6ea2cb',1.4)}
  for(const j of ps)if(j>i&&!p.mate[j]&&!S.pod[edge(i,j)]){const X=(XS[i]+XS[j])/2,q=S.spot[j],Y=-Math.min(plantTall(p.k,v.g),plantTall(q.k,gOf(j)))*.55-30;c.save();c.globalAlpha=.75+.25*Math.sin(now*4);const r=9+Math.sin(now*4)*1.4;heart(c,X,Y,r);inkUp(c,S.side?'#cfe3f2':'#e0705c',1.6);c.restore()}
 }};
const weather=(c,dt)=>{const k=S.side?'clear':S.sky,h=SKYHUE[k];if(h&&skyMix.k!==k){skyMix.k=k;skyMix.c=h[0]}skyMix.a+=((h?h[1]:0)-skyMix.a)*Math.min(1,dt*1.4);if(skyMix.a<.01)return;c.globalAlpha=skyMix.a;c.fillStyle=skyMix.c;c.fillRect(0,0,W,GY+4);c.globalAlpha=1};
const weatherFront=(c,dt)=>{if(S.side)return;const k=S.sky,a=clamp(skyMix.a*5,0,1);if(k==='clear')return;const F=still?.25:1;c.lineCap='round';
 if(k==='rain'||k==='storm'){c.strokeStyle=k==='rain'?'rgba(74,120,160,.55)':'rgba(60,70,110,.55)';c.lineWidth=1.6;c.beginPath();const n=still?20:drops.length;for(let i=0;i<n;i++){const d=drops[i],y=((d.y+now*1.1*d.s*F)%1)*GY,x=((d.x*1.2*W-camX*.3-y*.12)%W+W)%W;c.moveTo(x,y);c.lineTo(x-2.5,y+15*d.s)}c.stroke()}
 if(k==='wind'){c.strokeStyle='rgba(70,60,50,.34)';c.lineWidth=1.7;for(let i=0;i<7;i++){const f=(now*.42*F+i*.31)%1,x=mix(-160,W+80,f),y=TOPY+40+(i*83)%(GY-TOPY-70);c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+50,y-12,x+90,y+12,x+130,y-4);c.stroke();if(i%2){const e=leaf('lance',i%5,0);c.save();c.translate(x+140,y+Math.sin(now*5+i)*14);c.rotate(now*4+i);c.scale(.26,.26);c.drawImage(e.c,-40,-32,122,64);c.restore()}}}
 if(k==='fog'){for(let i=0;i<6;i++){const y=GY-30-i*(GY-TOPY)/6,x=((i*170+now*(9+i*3)*F-camX*.4)%(W+420)+W+420)%(W+420)-210;c.globalAlpha=(i<3?.17:.34)*a;c.fillStyle='#f7f6ee';c.beginPath();c.ellipse(x,y,230,30+i*5,0,0,TAU);c.fill();c.beginPath();c.ellipse(x+190,y+12,170,22,0,0,TAU);c.fill()}c.globalAlpha=1}
 if(k==='frost'){c.fillStyle='#fff';c.strokeStyle='rgba(90,140,170,.6)';c.lineWidth=.8;for(let i=0;i<34;i++){const d=drops[i],y=((d.y+now*.09*d.s*F)%1)*GY,x=((d.x*W*1.1-camX*.3+Math.sin(now+i)*12)%W+W)%W;c.beginPath();c.arc(x,y,1.6+d.s*1.6,0,TAU);c.fill();c.stroke()}}
 if(k==='storm'&&bolt>0){c.globalAlpha=still?.12:bolt*.5;c.fillStyle='#fffbe0';c.fillRect(0,0,W,H);c.globalAlpha=1}};
let boltAt=null;
const drawBolt=c=>{if(bolt<=0||!boltAt)return;const [x,y]=boltAt,r=seeded(Math.floor(boltAt[2]));c.save();c.globalAlpha=Math.min(1,bolt*2);c.lineJoin='round';const P=[[x+60,-430]];for(let i=1;i<7;i++)P.push([mix(x+60,x,i/7)+(r()-.5)*46,mix(-430,y,i/7)]);P.push([x,y]);for(const [w,h] of[[11,INK],[7,'#ffd83d'],[2.5,'#fff']]){c.strokeStyle=h;c.lineWidth=w;c.beginPath();P.forEach(p=>c.lineTo(...p));c.stroke()}c.restore()};
/* where to look, when something is ready out of sight */
let TABS=[];
const tabs=c=>{TABS=[];for(const d of[-1,1]){let b=null,bd=1e9;const see=(x,k,w)=>{const q=sx(x);if(d<0?q>-14:q<W+14)return;const m=Math.abs(q-W/2)*w;if(m<bd){bd=m;b={x,k}}};for(const e in S.pod)if((HOME[ends(e)[0]]===5)===!!S.side&&S.pod[e].f>=1)see(podXY(e)[0],'pod',.4);const a=S.side?BLUE:0,z=S.side?SPOTS:BLUE;for(let i=a;i<z;i++){const p=S.spot[i];if(!p)continue;if(p.ph==='ripe'&&!(i===BOX&&S.end))see(XS[i],p.k,1);else if(p.ph==='thirst'&&p.age>1)see(XS[i],'drop',1.3)}if(!S.side&&S.box===1)see(BOXX,'box',.2);if(!S.side&&S.end===2&&!S.beenBlue)see(DOORX,'door',.6);if(S.side)see(BACKX,'door',3);if(!b){/* there is more bed this way: shown until they have walked once */if(!taught.slide&&S.picks>1&&(d<0?camX>30:camX<camMax()-30)){const o=still?0:Math.sin(now*3.5)*4,x=d<0?20:W-20,y=GY-150*Z;c.save();c.translate(x+d*o,y);c.scale(d,1);c.lineCap=c.lineJoin='round';for(const [w,h] of[[11,'#fffaf0'],[5,INK]]){c.lineWidth=w;c.strokeStyle=h;c.beginPath();c.moveTo(-6,-14);c.lineTo(7,0);c.lineTo(-6,14);c.stroke()}c.restore()}continue}
  const y=GY-150*Z,x=d<0?0:W;c.save();c.translate(x,y);c.scale(-d,1);const o=still?0:Math.sin(now*4)*2;c.translate(o-2,0);const p=new Path2D('M0 -29H40Q50 -29 50 -19V19Q50 29 40 29H0Z');c.fillStyle='#fffaf0';c.fill(p);c.strokeStyle=INK;c.lineWidth=2;c.stroke(p);c.scale(-d,1);const X=-d*24;if(b.k==='drop'){dropIcon(c,X,2,10);inkUp(c,'#6ea2cb')}else if(b.k==='pod'){const q=podCard();c.drawImage(q.c,X-22,-15,44,30)}else if(b.k==='door'){c.beginPath();c.moveTo(X-11,17);c.lineTo(X-11,-6);c.quadraticCurveTo(X,-22,X+11,-6);c.lineTo(X+11,17);c.closePath();inkUp(c,'#4f7ba6')}else c.drawImage(pic(b.k).c,X-20,-20,40,40);c.restore();TABS.push({x:d<0?0:W-54,y:y-32,w:54,h:64,to:b.x})}};
const box=(c,s,x,y,w,a)=>{c.font=s;};
let ghost=0;
/* the hole the keys are at, -1 when fingers or a mouse play. DOOR is the blue door */
let kb=-1;const DOOR=SPOTS,kbX=i=>i===DOOR?S.side?BACKX:DOORX:XS[i];
const draw=dt=>{const c=cx;c.setTransform(DPR,0,0,DPR,0,0);BLUEINK=!!S.side;backdrop();c.drawImage(paper,0,0,W,H);weather(c,dt);
 heaven(c);if(!S.side){const fw=1000*Z*.8,fy=GY-(196+150)*Z,o=-((camX*.35*Z)%fw);for(let x=o;x<W;x+=fw)c.drawImage(far,x,fy,fw,260*Z*.8)}
 const sh=shake>0&&!still?Math.sin(now*70)*shake*7:0;c.save();c.translate(sh,GY);c.scale(Z,Z);c.translate(-camX,0);if(!S.side)drawPeople(c,dt);
 const ks=S.side?[5]:[4,3,2,1,0];if((H-GY)/Z>DOWN-90)for(const k of ks){const x0=k===5?0:LEFT[k];c.fillStyle=k===5?tone('#1f4a78',-.22):tone(EARTH[k][1],-.18);c.fillRect(x0-2,DOWN-90,tileW(k)+4,(H-GY)/Z)}for(const k of ks){const x0=k===5?0:LEFT[k],w=tileW(k);if(x0+w+62<camX||x0>camX+W/Z)continue;c.drawImage(tile(k),x0,-UPH,w+(k<4?62:2),UPH+DOWN)}
 if(!S.side){for(let k=0;k<5;k++){const open=k<S.open;washT[k]+=((open?1:0)-washT[k])*Math.min(1,dt*1.1);if(washT[k]>.99)continue;const x0=LEFT[k],w=tileW(k),q=w*washT[k];const g=c.createLinearGradient(x0+q-60,0,x0+q+60,0);g.addColorStop(0,'rgba(244,234,210,0)');g.addColorStop(1,'rgba(244,234,210,.74)');c.fillStyle=g;const tp=k===2?-UPH:-214;c.fillRect(x0,tp,w,Math.max(DOWN,(H-GY)/Z)-tp);if(k!==2){for(let q=0;q<12;q++){c.globalAlpha=(q+1)/13;c.fillRect(x0,-310+q*8,w,8)}c.globalAlpha=1}if(!open&&k===S.open)padlock(c,x0+14,-70)}drawFingers(c);}
 const a=S.side?BLUE:0,z=S.side?SPOTS:BLUE;for(let i=a;i<z;i++){const x=sx(XS[i]);if(x>-120&&x<W+120)drawSpotEarth(c,i)}
 if(!S.side)drawTap(c);drawPlants(c,dt);for(const e in S.pod)if((HOME[ends(e)[0]]===5)===!!S.side)drawPod(c,e);if(!S.side)drawPest(c);
 for(let i=a;i<z;i++)if(S.spot[i]&&S.spot[i].held)drawCan(c,i);drawHover(c,dt);if(kb>=0){/* where the keys are */const x=kbX(kb);c.strokeStyle='#fffaf0';c.lineWidth=7;c.beginPath();c.ellipse(x,3,50,15,0,0,TAU);c.stroke();c.strokeStyle='#cd5741';c.lineWidth=3.5;c.stroke()}drawBolt(c);critters(c);
 for(const q of FX){const f=q.t/q.l;c.globalAlpha=(1-f)*.75;c.fillStyle=BLUEINK?'#dceaf5':q.c;c.beginPath();c.arc(q.x,q.y,q.r*(1+f*.7),0,TAU);c.fill()}c.globalAlpha=1;c.restore();
 weatherFront(c,dt);
 if(!S.side)for(let w=0;w<S.open;w++)drawBubble(c,w);tabs(c);drawFlying(c,dt);c.textAlign='center';c.textBaseline='middle';for(const q of SAY){const y=GY+q.y*Z-ease(Math.min(1,q.a))*46,al=clamp((q.big?2:1.3)-q.a,0,.3)/.3;c.globalAlpha=al;c.font=`700 ${q.big?25:19}px ${SERIF}`;c.lineWidth=5;c.lineJoin='round';c.strokeStyle=S.side?'#1f4a78':'#fffaf0';const hw=c.measureText(q.t).width/2+18,x=clamp(sx(q.x),hw,W-hw);c.strokeText(q.t,x,y);c.fillStyle=S.side?'#fff':q.big?'#a8412e':INK;c.fillText(q.t,x,y)}c.globalAlpha=1;drawHand(c,dt)};
const cloudCard=n=>card('cloud'+n,240,110,g=>{shape(g,pathOf(['M20 84Q4 80 10 62Q20 46 42 52Q48 20 84 22Q112 22 122 44Q150 26 172 46Q214 42 220 66Q222 86 204 86Z','M14 80Q6 62 30 58Q44 34 74 42Q100 10 134 34Q168 34 170 58Q198 60 192 80Z'][n]),'#e9eee6',{ink:1.5,box:200,hatch:false});pen(g,['M60 66Q80 56 98 66M130 70Q150 60 172 70','M58 66Q80 58 96 66M116 58Q134 50 150 60'][n],1.2)});
const heaven=c=>{if(S.side){return}const top=TOPY,room=GY-330*Z-top,k=S.sky;if(room>30&&k!=='storm'&&k!=='rain'){const e=card('sun',120,120,g=>{g.translate(60,60);g.strokeStyle='#b98a3c';g.lineWidth=2;g.lineCap='round';for(let i=0;i<24;i++){const a=i*TAU/24,q=i%2?54:46;g.beginPath();g.moveTo(Math.cos(a)*35,Math.sin(a)*35);g.lineTo(Math.cos(a)*q,Math.sin(a)*q);g.stroke()}shape(g,pathOf('@0,0,29'),'#f3c95c',{ink:1.8,box:30,hatch:false});g.fillStyle=INK;g.globalAlpha=.8;g.beginPath();g.arc(-9,-3,2.2,0,TAU);g.arc(9,-3,2.2,0,TAU);g.fill();pen(g,'M-8 8Q0 15 8 8',1.8)});c.globalAlpha=k==='fog'?.35:.95;c.save();c.translate(W*.2,top+room*.52+20);c.rotate(still?0:now*.03);c.drawImage(e.c,-52,-52,104,104);c.restore();c.globalAlpha=1}
 for(let i=0;i<3;i++){const e=cloudCard(i%2),sp=W+300,x=((i*sp/3+now*(still?0:4+i*2)-camX*.12)%sp+sp)%sp-240,y=top+Math.max(6,room*(.05+i*.3));c.globalAlpha=.9;c.drawImage(e.c,x,y,216*(1-i*.14),99*(1-i*.14))}c.globalAlpha=1};
const padlock=(c,x,y)=>{const e=card('lock',60,70,g=>{shape(g,pathOf('M16 32V20Q16 6 30 6Q44 6 44 20V32H37V21Q37 13 30 13Q23 13 23 21V32Z'),'#c6cfd0',{ink:2,box:60});shape(g,pathOf('M9 30H51V62H9Z'),'#e2b24c',{ink:2.2,box:60});g.fillStyle=INK;g.beginPath();g.arc(30,43,4.5,0,TAU);g.fill();g.fillRect(28,44,4,11)});c.drawImage(e.c,x-30,y-35,60,70)};
const drawTap=c=>{if(S.open<2)return;const x=LEFT[1]+tileW(1)*.5-28+36,f=(now*.8)%1;if(sx(x)<-20||sx(x)>W+20)return;c.save();c.globalAlpha=.9;dropIcon(c,x-1,mix(-112,-2,f*f),4);inkUp(c,'#7fb0d8',1.2);c.restore()};
const critters=c=>{if(still||S.side)return;for(let i=0;i<2;i++){const t=now*.23+i*3.1,x=centre()+Math.sin(t*1.3+i)*150,y=-150+Math.sin(t*2.7+i*2)*70,f=Math.abs(Math.sin(now*11+i));c.save();c.translate(x,y);c.rotate(Math.sin(t*3)*.4);for(const d of[-1,1]){c.beginPath();c.ellipse(d*6*f,-2,7*f+1,8,d*.4,0,TAU);inkUp(c,i?'#e8b45a':'#a9c4d8',1.2);c.beginPath();c.ellipse(d*5*f,6,5*f+1,5,-d*.3,0,TAU);inkUp(c,i?'#e38d48':'#d9e6ee',1.1)}c.strokeStyle=INK;c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(0,-6);c.lineTo(0,8);c.stroke();c.restore()}};
/* the thing in hand, waiting over the nearest bare earth */
let hoverI=-1,hoverX=0;
const drawHover=(c,dt)=>{if(S.box===1&&!S.side&&Math.abs(sx(BOXX)-W/2)<W*.5){const y=-90+Math.sin(now*3)*8;c.save();c.translate(BOXX,y);c.rotate(Math.sin(now*2)*.05);c.drawImage(pic('box').c,-58,-58,116,116);c.restore();tag(c,BOXX+16,y+34,1.15);return}
 let b=-1,d=1e9;const m=T&&T.kind==='dig'?XS[T.i]:kb>=0&&kb<SPOTS?XS[kb]:centre();const a=S.side?BLUE:0,z=S.side?SPOTS:BOX;for(let i=a;i<z;i++)if(canPlant(S,i)&&!(S.pest&&S.pest.i===i)){const q=Math.abs(XS[i]-m);if(q<d&&sx(XS[i])>8&&sx(XS[i])<W-8){d=q;b=i}}if(b<0){ghost=Math.max(0,ghost-dt*5);return}if(b!==hoverI){hoverI=b;if(!ghost)hoverX=XS[b]}ghost=Math.min(1,ghost+dt*4);hoverX+=(XS[b]-hoverX)*Math.min(1,dt*12);const dig=T&&T.kind==='dig'?1:0,y=dig?-16:-46+Math.sin(now*3.4)*5;c.save();c.globalAlpha=ghost;c.translate(hoverX,y);const s=dig?.4:.5+(S.picks?0:.06*Math.sin(now*3.4));c.scale(s,s*(dig?.86:1));c.drawImage(pic(S.hand,mine(S,S.hand)&&(S.known[S.hand]||!KIND[S.hand].gen)?'':'shape').c,-56,-56,112,112);c.restore();c.save();c.globalAlpha=ghost*.8;c.strokeStyle=inkOf();c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(hoverX,y+26);c.lineTo(hoverX,8);c.stroke();c.restore()};
const drawFlying=(c,dt)=>{for(const f of FLY){f.t+=dt/f.d;const t=clamp(f.t,0,1);if(t<=0)continue;const e=t*t*(3-2*t),x0=f.wx!==undefined?sx(f.wx):f.x0,y0=f.wx!==undefined?GY+f.wy*Z:f.y0;const [tx,ty]=typeof f.to==='function'?f.to():f.to,x=mix(x0,tx,e),y=mix(y0,ty,e)-Math.sin(t*Math.PI)*(f.arc??90),s=f.s*mix(1,f.end??.5,e);c.save();c.translate(x,y);c.rotate((f.spin??1)*(1-t)*Math.sin(t*9)*.6);c.drawImage(pic(f.k,f.look||'').c,-s/2,-s/2,s,s);c.restore();if(f.t>=1&&f.done){f.done();f.done=null}}FLY=FLY.filter(f=>f.t<1)};
/* hand: which move to show, if any. A picture of a hand, never words */
let idle=0,handK='',handA=0,taught={};
const lesson=()=>{if(sheetOn||cardOn||ending)return null;const vis1=i=>sx(XS[i])>30&&sx(XS[i])<W-30,all=[];for(let i=S.side?BLUE:0;i<(S.side?SPOTS:BLUE);i++)if(vis1(i))all.push(i);
 const py=(i,q)=>GY+q*Z;for(const e in S.pod)if(S.pod[e].f>=1&&!taught.pod){const [x,y]=podXY(e);if(sx(x)>30&&sx(x)<W-30)return{k:'pod',x:sx(x),y:GY+y*Z,m:'tap'}}
 if(S.pest&&S.pest.st==='act'&&!taught.pest&&S.pest.t!=='cat'){const [x,y]=pestXY();if(sx(x)>20&&sx(x)<W-20)return{k:'pest',x:sx(x),y:GY+(y-30)*Z,m:'tap'}}
 if(!taught.pick)for(const i of all)if(S.spot[i]&&S.spot[i].ph==='ripe'&&i!==BOX)return{k:'pick',x:sx(XS[i]),y:py(i,-plantTall(S.spot[i].k)*.72),m:'tap'};
 if(!taught.pour)for(const i of all)if(S.spot[i]&&S.spot[i].ph==='thirst')return{k:'pour',x:sx(XS[i]),y:py(i,-34),m:'hold'};
 if(!taught.buy&&S.own.length<2&&S.cash>=8){const r=$('tray').querySelector('.next');if(r){const b=r.getBoundingClientRect(),f=cv.getBoundingClientRect();return{k:'buy',x:b.left-f.left+b.width/2,y:b.top-f.top+b.height/2,m:'tap'}}}
 if(!taught.dig)for(const i of all)if(canPlant(S,i)&&(i===hoverI))return{k:'dig',x:sx(XS[i]),y:py(i,14),m:'tap'};
 if(S.box===1&&Math.abs(sx(BOXX)-W/2)<W*.4)return{k:'box',x:sx(BOXX),y:py(0,14),m:'tap'};
 if(S.box===2&&S.spot[BOX]&&S.spot[BOX].ph==='ripe'&&Math.abs(sx(BOXX)-W/2)<W*.4)return{k:'boxripe',x:sx(BOXX),y:py(0,-110),m:'tap'};
 if(S.end===2&&!S.side&&!taught.door&&Math.abs(sx(DOORX)-W/2)<W*.5)return{k:'door',x:sx(DOORX),y:py(0,-80),m:'tap'};
 if(!taught.slide&&S.picks>4&&S.spot.some((p,i)=>isOpen(S,i)&&i<BLUE&&!S.side&&(sx(XS[i])<0||sx(XS[i])>W)))return{k:'slide',x:W/2,y:GY+60*Z,m:'slide'};return null};
const drawHand=(c,dt)=>{const l=lesson(),on=l&&idle>(S.picks||l.k!=='dig'?1.8:1.4)&&!T;handA=clamp(handA+(on?dt*4:-dt*6),0,1);if(handA<=0||!l)return;const e=pointer(),f=now%1.7/1.7;let x=l.x,y=l.y,pr=0;if(l.m==='tap')pr=f<.5?Math.sin(f*2*Math.PI):0;if(l.m==='hold')pr=f<.12?f/.12:f<.8?1:Math.max(0,1-(f-.8)/.12);if(l.m==='slide')x+=mix(60,-70,ease(f)),pr=1;c.save();c.globalAlpha=handA*(l.m==='slide'?Math.sin(f*Math.PI):1);if(pr>.5){c.strokeStyle='#cd5741';c.lineWidth=3;c.beginPath();c.arc(x,y,l.m==='hold'?20+f*14:20+pr*6,0,TAU);c.stroke()}c.translate(x+(1-pr)*10,y+(1-pr)*12);c.scale(.72,.72);c.rotate(-.18);c.drawImage(e.c,-34,-8,90,110);c.restore()};

/* SOUND: plucked wood, water and small bells, all made here */
let AC=null,OUT=null,noise=null,pourN=null;
const wake=()=>{if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=S.mute?0:.5;const k=AC.createDynamicsCompressor();OUT.connect(k);k.connect(AC.destination);noise=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}};
const muted=()=>!!S.mute,setMute=m=>{S.mute=!!m;if(OUT)OUT.gain.setTargetAtTime(m?0:.5,AC.currentTime,.02);hud(true);save()};
const tone1=(f,t=0,d=.3,v=.2,type='triangle',to)=>{if(!AC||S.mute)return;const a=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.006);g.gain.exponentialRampToValueAtTime(.0008,a+d);o.connect(g);g.connect(OUT);o.start(a);o.stop(a+d+.03)};
const hiss=(t=0,d=.15,v=.2,f=900,q=1,to)=>{if(!AC||S.mute)return;const a=AC.currentTime+t,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,a);if(to)b.frequency.exponentialRampToValueAtTime(to,a+d);b.Q.value=q;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0008,a+d);s.connect(b);b.connect(g);g.connect(OUT);s.start(a,Math.random()*.5);s.stop(a+d+.03)};
const NOTE=[0,2,4,7,9,12,14,16,19,21,24],hz=n=>196*2**(NOTE[clamp(n,0,10)]/12),ring=(f,t=0,v=.12)=>{tone1(f,t,1.1,v,'sine');tone1(f*2.76,t,.5,v*.35,'sine')},wood=(n,t=0,v=.2)=>{tone1(hz(n),t,.34,v);tone1(hz(n)*3,t,.07,v*.4,'sine')};
const SFX={dig:()=>{hiss(0,.13,.4,380,.8,180);tone1(110,0,.16,.3,'sine',60)},pop:(n=3)=>{tone1(260,0,.09,.3,'sine',760);hiss(0,.06,.18,2400,1);wood(n,.05,.2)},coin:()=>{ring(1175,0,.07);ring(1568,.07,.07)},tap:()=>wood(5,0,.12),good:()=>{wood(4,0,.18);wood(6,.08,.18)},best:()=>{wood(5,0,.2);wood(7,.07,.2);ring(hz(9)*2,.14,.08)},meh:()=>wood(2,0,.18),flood:()=>{hiss(0,.4,.3,500,2,200);tone1(150,0,.3,.2,'sine',90)},under:()=>tone1(180,0,.2,.16,'sine',140),ripe:()=>{ring(hz(6)*2,0,.05)},bell:()=>{ring(1318,0,.1);ring(1318,.18,.07)},pod:()=>{for(let i=0;i<5;i++)wood(3+i*1.4|0,i*.07,.18);hiss(0,.12,.25,1500,1)},buy:()=>{hiss(0,.09,.2,3000,1);ring(1568,.05,.08);ring(2093,.13,.08)},yes:()=>{[4,6,8].forEach((n,i)=>wood(n,i*.09,.2));ring(hz(8)*2,.3,.07)},big:()=>{[2,4,6,8,10].forEach((n,i)=>{wood(n,i*.1,.22);ring(hz(n)*2,i*.1+.03,.05)})},gate:()=>{[0,3,5,7,8,10].forEach((n,i)=>{wood(n,i*.13,.24);tone1(hz(n)/2,i*.13,.7,.12,'sine')})},bolt:()=>{hiss(0,.09,.7,2600,.6);hiss(.05,1.3,.5,160,.7,70)},page:()=>hiss(0,.16,.16,2600,.8,1100),caw:()=>{for(let i=0;i<3;i++)hiss(i*.11,.08,.35,1500,5,1000)},purr:()=>{for(let i=0;i<9;i++)tone1(52,i*.07,.06,.24,'sawtooth')},squeak:()=>tone1(900,0,.14,.12,'sine',1500),sky:()=>hiss(0,1.1,.12,500,.6,1500),no:()=>tone1(150,0,.12,.14,'triangle',120)};
const pourSound=(on,k=0,ok)=>{if(!AC||S.mute&&on)return;if(on&&!pourN){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.Q.value=2.4;g.gain.value=.24;s.connect(b);b.connect(g);g.connect(OUT);s.start();pourN={s,b,g}}if(!pourN)return;if(on){pourN.b.frequency.setTargetAtTime(420*2**(k*2.1),AC.currentTime,.03);pourN.g.gain.setTargetAtTime(ok?.34:.22,AC.currentTime,.02)}else{pourN.g.gain.setTargetAtTime(0,AC.currentTime,.03);pourN.s.stop(AC.currentTime+.2);pourN=null}};
let tuneT=2,tuneN=4;const music=dt=>{if(!AC||S.mute||(tuneT-=dt)>0)return;const slow=S.sky==='fog'||S.sky==='frost'?1.5:1;tuneN=clamp(tuneN+Math.floor(Math.random()*5)-2,0,9);wood(tuneN,0,.055);if(Math.random()<.4)wood(clamp(tuneN+2,0,10),.24*slow,.04);if(Math.random()<.22)tone1(hz(tuneN%3)/2,0,1.4,.05,'sine');tuneT=[.48,.48,.96,1.9,2.8][Math.floor(Math.random()*5)]*slow};
/* KEEPING IT */
const KEY='bury-a-teaspoon-1';let S,saveT=0;
const save=()=>{try{const {ev,...o}=S;localStorage.setItem(KEY,JSON.stringify({v:1,S:o,taught}))}catch{}};
const load=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1){const s=mend(o.S);if(s){taught=o.taught&&typeof o.taught==='object'?o.taught:{};return s}}}catch{}return null};
/* THE EDGES OF THE PAGE */
let sheetOn=null,cardOn=null,ending=0,waitCards=[],pageN=0,pagesN=1;
const trayN=()=>Math.max(4,Math.min(12,Math.floor((Math.min(W,860)-16+6)/64)));
const put=(el,k,look,size=112)=>{el.width=el.height=size;const g=el.getContext('2d');g.drawImage(pic(k,look).c,0,0,size,size)};
const lookOf=k=>S.known[k]||!KIND[k].gen?'':'shape';
const wants=()=>{if(!S.tools.notes)return{};const o={},m=camX,M=camX+W/Z;S.spot.forEach((p,i)=>{if(!p||XS[i]<m||XS[i]>M||(HOME[i]===5)!==!!S.side||pairs(S,i).length)return;if(S.side){if(!S.blue[p.k])o[p.k]=1;return}for(const k in CROSS){const [a,b]=k.split('+');if(b===p.k&&S.known[CROSS[k]])o[a]=1}});return o};
let trayKey='';
const tray=()=>{const n=trayN(),sh=S.side?[]:shelf(S),nx=sh[0],all=(S.side?ORDER.filter(k=>S.known[k]):[...S.own,...Object.keys(S.seeds)]).length,room=n-(nx?1:0)-(all>n-(nx?1:0)?1:0),L=[...new Set([...S.recent,...(S.side?ORDER.filter(k=>S.known[k]):[...S.own].reverse()),...Object.keys(S.seeds)])].filter(k=>mine(S,k)).slice(0,room),w=wants();
 const key=[W,L,S.hand,nx,nx&&S.cash>=KIND[nx].price,nx&&Math.floor(S.cash/KIND[nx].price*20),L.map(k=>S.own.includes(k)?'':S.seeds[k]),L.map(k=>w[k]?1:0),L.map(lookOf),all>room,S.side].join('|');if(key===trayKey)return;trayKey=key;const t=$('tray');t.textContent='';
 const add=(c,a,l)=>{const b=document.createElement('button');b.className=c;b.dataset.a=a;b.setAttribute('aria-label',l);const v=document.createElement('canvas');b.append(v);t.append(b);return[b,v]};
 for(const k of L){const [b,v]=add((k===S.hand?'on ':'')+(w[k]?'hs':''),'hand:'+k,lookOf(k)?'Unknown seed':KIND[k].name);put(v,k,lookOf(k));if(!S.own.includes(k)&&!S.side){const u=document.createElement('u');u.textContent=S.seeds[k];b.append(u)}}
 if(all>room){const [b,v]=add('more','pocket','Everything you can bury');v.width=v.height=112;const g=v.getContext('2d');shape(g,pathOf('M16 30H96V88Q96 100 84 100H28Q16 100 16 88Z'),'#a98f74',{ink:3,box:100});shape(g,pathOf('M12 22H100V46L56 60L12 46Z'),'#c2a688',{ink:3,box:100});shape(g,pathOf('@56,50,5'),'#e2b24c',{ink:2,hatch:false})}
 if(nx){const [b,v]=add('next'+(S.cash>=KIND[nx].price?' can':''),'buy:'+nx,`Buy ${KIND[nx].name} for ${KIND[nx].price}`);put(v,nx);b.style.setProperty('--f',Math.min(100,S.cash/KIND[nx].price*100)+'%');const s=document.createElement('b');s.textContent=KIND[nx].price;b.append(s)}};
let hudKey='',shown=0;
const hud=force=>{const key=[S.picks>0,S.own.length>1,S.mute,S.sky,S.next,S.open,S.tools.vane,Object.keys(S.known).length>1,S.side,canShop()].join('|');if(Math.round(shown)!==S.cash){shown+=(S.cash-shown)*.18;if(Math.abs(S.cash-shown)<.6)shown=S.cash;$('cash').textContent=Math.round(shown).toLocaleString('en-US')}if(key===hudKey&&!force)return;hudKey=key;const see=(i,on)=>$(i).classList.toggle('off',!on);see('purse',S.picks>0);see('sky',S.open>1&&!S.side);see('book',Object.keys(S.known).length>1);see('shop',!S.side&&(S.own.length>1||S.open>1));$('shop').classList.toggle('dot',canShop());
 const G=i=>{const c=$(i).querySelector('canvas'),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,92,92);g.scale(2,2);return g},was=BLUEINK;BLUEINK=false;
 let g=G('sky');skyIcon(g,S.sky,19,21,14);g.globalAlpha=.75;g.save();g.translate(35,35);g.scale(.5,.5);g.fillStyle='#fffaf0';g.beginPath();g.arc(0,0,18,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();skyIcon(g,S.next,0,0,12);g.restore();
 g=G('book');shape(g,pathOf('M7 8H36Q39 8 39 11V38H10Q7 38 7 35Z'),'#8fa86d',{ink:1.8,box:42});shape(g,pathOf('M11 34H39V40H11Q7 40 7 36Q7 34 11 34Z'),'#fbf4e2',{ink:1.5,box:42,hatch:false});pen(g,'M23 28V16M23 22Q16 21 16 15Q22 15 23 21M23 19Q24 13 30 13Q30 18 23 20',1.6);
 g=G('shop');shape(g,pathOf('M8 12H38V39H8Z'),'#e2b24c',{ink:1.8,box:42});shape(g,pathOf('M13 6H33V12H13Z'),'#fbf4e2',{ink:1.5,box:42,hatch:false});g.save();g.translate(12,15);g.scale(.21,.21);drawPic(g,'button',7);g.restore();
 g=G('snd');shape(g,pathOf('M6 17H14L24 8V38L14 29H6Z'),'#7fa3bd',{ink:1.8,box:42,hatch:false});if(S.mute)pen(g,'M29 17L39 29M39 17L29 29',2.6);else pen(g,'M29 17Q33 23 29 29M34 12Q41 23 34 34',2.2);$('snd').setAttribute('aria-label',S.mute?'Sound is off':'Sound is on');
 g=$('coin').getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,44,44);shape(g,pathOf('@22,22,18'),'#d49a5a',{ink:2.6,box:44});pen(g,'@22,22,12',1.4);BLUEINK=was};
const canShop=()=>shelf(S).some(k=>KIND[k].price<=S.cash)||(S.open>1&&TOOL.some(t=>!S.tools[t.id]&&t.price<=S.cash));
let noteT=0;const note=(a,b,c,t=3)=>{const n=$('note');n.textContent='';if(a){const e=document.createElement('b');e.textContent=a;n.append(e)}if(b)n.append(b);if(c){const e=document.createElement('i');e.textContent=' '+c;n.append(e)}n.classList.add('on');noteT=t};
/* SHEETS. Pages are turned with buttons or a slide sideways. Nothing scrolls */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},btn=(c,a,x)=>{const b=el('button',c,x);b.dataset.a=a;return b};
const avail=()=>TRAYY+64-TOPY+44;
const openSheet=(k,p=0)=>{if(ending)return;sheetOn=k;SFX.page();build(p)};
const closeSheet=()=>{/* the empty catalogue spoke of a gate: show it */if(sheetOn==='shop'&&S.open===1&&!shelf(S).length&&!taught.gate){taught.gate=1;camTo=LEFT[1]}sheetOn=null;$('sheet').classList.remove('on');trayKey='';SFX.page();nextCard()};
const build=(p=pageN)=>{BLUEINK=false;const P=$('paper');P.textContent='';$('sheet').classList.add('on');P.style.top=TOPY+'px';P.style.height='';$('purse').style.zIndex=4;const h=H-TOPY-SB-46-4;let pages=[],title='',sub='';
 const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o.length?o:[[]]},rows=(rh)=>Math.max(1,Math.floor((h-56-60-16+7)/(rh+7)));
 if(sheetOn==='pocket'){title='Bury what?';const w=wants(),L=S.side?ORDER.filter(k=>S.known[k]):[...Object.keys(S.seeds),...S.own.slice().reverse()];pages=chunk(L,4*Math.min(5,rows(86))).map(a=>{const g=el('div','grid');for(const k of a){const c=btn('cell'+(k===S.hand?' on':''),'hand:'+k),v=el('canvas');put(v,k,lookOf(k));c.append(v,el('span','',(w[k]?'♥ ':'')+(lookOf(k)?'?':KIND[k].name)));if(!S.own.includes(k)&&!S.side)c.append(el('u','',S.seeds[k]));g.append(c)}return g})}
 if(sheetOn==='book'){const n=ORDER.filter(k=>S.known[k]).length;title='Things that came up';sub=S.end>1?`${n} of ${ORDER.length} grown · ${Object.keys(S.blue).length} blue prints`:`${n} of ${ORDER.length}`;pages=chunk(ORDER,4*Math.min(5,rows(86))).map(a=>{const g=el('div','grid');for(const k of a){const kn=S.known[k],c=btn('cell'+(kn?S.blue[k]?' bp':'':' no'),'plate:'+k),v=el('canvas');if(kn&&S.blue[k]){BLUEINK=true;put(v,k);BLUEINK=false}else put(v,k,kn?'':'shape');c.append(v,el('span','',kn?KIND[k].name:'?'));g.append(c)}return g})}
 if(sheetOn==='shop'){title='Catalogue';sub='Everything is bought once and kept.';const L=[...shelf(S).map(k=>({k,n:KIND[k].name,l:HABIT[KIND[k].hab[0]],p:KIND[k].price,a:'buy:'+k})),...(S.open>1?TOOL.map(t=>({t:t.id,n:t.name,l:t.line,p:t.price,a:'tool:'+t.id,have:S.tools[t.id]})):[])].sort((a,b)=>(a.have?1:0)-(b.have?1:0)||a.p-b.p);pages=chunk(L,Math.min(7,rows(64))).map(a=>{const g=el('div','rows');for(const o of a){const r=btn('row'+(o.have?' have':o.p>S.cash?' poor':''),o.a),v=el('canvas');if(o.k)put(v,o.k);else{v.width=v.height=112;toolPic(v.getContext('2d'),o.t)}const d=el('div');d.append(el('b','',o.n),el('small','',o.l));r.append(v,d,el('span','price',o.have?'Yours':o.p.toLocaleString('en-US')));g.append(r)}return g})}
 if(sheetOn==='shop'&&!shelf(S).length&&S.open===1)pages=[el('p','none','That’s all for now. More comes once the gate is open.')];pagesN=pages.length;pageN=clamp(p,0,pagesN-1);const hd=el('div','head'),h2=el('h2','',title);if(sub)h2.append(el('small','',sub));hd.append(h2,btn('x','close','✕'));const tr=el('div','pages');tr.id='pages';for(const q of pages){const g=el('div','pg');g.append(q);tr.append(g)}P.append(hd,tr);if(pagesN>1){const t=el('div','turn');t.append(btn('','prev','‹'),el('span','',''),btn('','next','›'));P.append(t)}else P.append(el('div','turn one'));turnTo(pageN)};
const turnTo=n=>{const was=pageN;pageN=clamp(n,0,pagesN-1);const t=$('pages');if(!t)return;t.classList.remove('drag');t.style.transform=`translateX(${-pageN*100}%)`;[...t.children].forEach((p,i)=>p.style.visibility=Math.abs(i-pageN)<2?'':'hidden');const u=$('paper').querySelector('.turn');if(u&&u.children.length){u.children[0].disabled=pageN===0;u.children[1].textContent=`${pageN+1} of ${pagesN}`;u.children[2].disabled=pageN===pagesN-1}if(was!==pageN)SFX.page()};
const toolPic=(g,id)=>{g.save();g.translate(6,6);const P=(d,h)=>shape(g,pathOf(d),h,{ink:2.4});({spout:()=>{drawPic(g,'can')},gloves:()=>{drawPic(g,'glove')},notes:()=>{drawPic(g,'seal')},bee:()=>{P('M50 6L92 34H8Z','#cd5741');P('M16 34H84V92H16Z','#d6b483');for(const [x,y] of[[32,50],[50,50],[68,50],[32,72],[50,72],[68,72]])P(`@${x},${y},7`,'#6e4a37')},vane:()=>{P('M47 40H53V96H47Z','#98a3a3');P('M8 62H80V68H8ZM80 56L96 65L80 74Z','#98a3a3');P('M22 40Q20 16 34 22Q44 32 56 20Q54 8 66 8Q76 10 74 24Q72 46 50 48Q28 50 22 40Z','#cd5741');P('M74 14L86 18L74 22Z','#e2b24c')},pocket:()=>{P('M14 22H86V76Q86 92 70 92H30Q14 92 14 76Z','#7fa3bd');pen(g,'M20 28H80M20 28V74Q20 86 32 86H68Q80 86 80 74V28',1.6);P('M34 22V8H46V22Z','#e2b24c')},rose:()=>{P('M8 44L52 18Q64 50 58 78L8 58Z','#8fa86d');P('M52 14Q70 48 58 84Q74 86 78 50Q76 14 52 14Z','#e2b24c');pen(g,'M84 30L96 24M86 44L98 42M86 60L98 62M82 76L94 82',2.4)},fork:()=>{P('M44 44H56V96H44Z','#ad7f56');P('M22 8H30V30H46V6H54V30H70V8H78V40Q78 48 68 48H32Q22 48 22 40Z','#e2b24c');pen(g,'M84 52L74 66H84L76 82',2.6)}})[id]();g.restore()};
/* CARDS: one at a time, any touch goes on */
const plantArt=(k,w,h,blue)=>{const c=canvas(w*2,h*2),g=c.getContext('2d');c.style.width=w+'px';c.style.height=h+'px';g.scale(2,2);BLUEINK=!!blue;if(blue){g.fillStyle='#1f4a78';g.fillRect(0,0,w,h)}const t=plantTall(k)+34,s=Math.min((h-22)/t,w/250);g.translate(w/2,h-16);g.strokeStyle=inkOf();g.lineWidth=1.4;g.beginPath();g.moveTo(-w*.34,0);g.quadraticCurveTo(0,-3,w*.34,1);g.stroke();g.scale(s,s);drawPlant(g,k,7,1,1,{});BLUEINK=false;return c};
const showCard=o=>{if(cardOn||sheetOn||ending){waitCards.push(o);return}cardOn=o;$('purse').style.zIndex='';const P=$('paper');P.textContent='';P.style.height='';$('sheet').classList.add('on');const d=el('div','plate'),h=H-ST-SB-46;
 if(o.plate){const k=o.plate,kn=S.known[k],K=KIND[k],ah=clamp(h-(K.gen?250:226),110,280);if(kn){d.append(plantArt(k,Math.min(300,W-60),ah,S.blue[k]),el('h2','',K.name),el('em','',K.latin),el('p','',K.line),el('p','hab',K.hab.map(q=>HABIT[q]).join(' ')));if(K.of)d.append(el('p','',`${KIND[K.of[0]].name} beside ${KIND[K.of[1]].name.toLowerCase()}`))}else{const v=el('canvas');put(v,k,'shape',240);v.style.width=v.style.height='120px';d.append(v,el('h2','','Not grown yet'),el('p','',K.gen?'“'+K.clue+'”':K.st<S.open?`In the catalogue for ${K.price}.`:`Sold further along: ${PLACE[K.st].name.toLowerCase()}.`))}}
 if(o.label){const w=o.label-1;const v=canvas(560,330),g=v.getContext('2d');v.style.width='280px';v.style.height='165px';g.translate(280,165);tag(g,0,0,6.6);d.append(v,el('p','','“'+WHO[w].bye+'”'),el('em','',WHO[w].name))}
 if(o.ask!==undefined){const w=o.ask,q=S.ask[w];if(!q){cardOn=null;$('sheet').classList.remove('on');return}const e=person(WHO[w].id,0,0),v=canvas(328,280),g=v.getContext('2d');v.style.width='164px';v.style.height='140px';g.scale(2,2);g.drawImage(e.c,0,-2,164,180);d.append(v,el('h2','',WHO[w].name));if(q.say)d.append(el('p','','“'+q.say+'”'));const k=q.k&&KIND[q.k],un=k&&k.gen&&!S.known[q.k];d.append(el('p','hab',[k?(un?'Something new: “'+k.clue+'”':(q.n>1?q.n+' times: ':'')+k.name):q.tag?'Something '+TAG[q.tag]:'Any plant',q.tr?MARK[q.tr].name.toLowerCase()+', so it must open in '+({rain:'rain',wind:'wind',fog:'fog',frost:'frost'}[q.tr]):'',q.pz?'with every drink just right':''].filter(Boolean).join(', ')+(un&&!q.tr&&!q.pz?'':'.')));
  /* an order that has waited a while remembers more: first one parent, then both */if(un&&(q.t||0)>120){const r=el('div','kin');k.of.forEach((z,i)=>{if(i)r.append(el('b','','♥'));if(i&&q.t<270){r.append(el('b','','?'));return}const v=el('canvas');put(v,z,lookOf(z));r.append(v)});d.append(r)}
  d.append(el('p','',`Pays ${q.pay}`));if(!q.story)d.append(btn('big pale','swap:'+w,'Ask for something else'))}
 if(o.print){d.append(plantArt(o.print,Math.min(300,W-60),clamp(h-190,110,280),1),el('h2','',KIND[o.print].name),el('p','',`Blue print ${Object.keys(S.blue).length} of ${ORDER.length}`))}
 if(o.done){d.append(plantArt('spoon',220,150,1),el('h2','','Every page is full'),el('p','',`${ORDER.length} plants, ${ORDER.length} blue prints. The bed is all yours.`))}
 P.append(d);if(o.plate||o.ask!==undefined){const x=btn('x','close','✕');x.style.cssText='position:absolute;right:10px;top:10px;z-index:2';P.append(x)}const ph=P.offsetHeight;P.style.top=Math.max(ST+8,ST+(h-ph)*.42)+'px';o.at=now};
const nextCard=()=>{if(waitCards.length&&!cardOn&&!sheetOn&&!ending)showCard(waitCards.shift())};
const closeCard=()=>{const o=cardOn;cardOn=null;$('sheet').classList.remove('on');SFX.tap();if(o&&o.back){openSheet('book',o.back-1);return}if(o&&o.label&&o.label<5)camTo=LEFT[o.label]+tileW(o.label)*.34;if(o&&o.label===5)camTo=BOXX;nextCard()};
/* WHAT A PRESS ON PAPER DOES */
const act=a=>{const [k,v]=a.split(/:(.*)/s);if(k==='mute'){wake();setMute(!S.mute);if(!S.mute)SFX.good();return}if(ending)return;
 if(k==='hand'){if(hold(S,v)){SFX.tap();trayKey='';if(sheetOn)closeSheet()}}
 else if(k==='buy'){if(buy(S,v)){taught.buy=1;SFX.buy();if(sheetOn)build()}else{SFX.no();const n=KIND[v].price-S.cash;if(!sheetOn)note(KIND[v].name,`${n} more ${n===1?'penny':'pennies'}`,'',2)}}
 else if(k==='tool'){if(getTool(S,v)){SFX.yes();build()}else SFX.no()}
 else if(k==='shop'||k==='book'||k==='pocket')openSheet(k,k==='book'?0:0);
 else if(k==='sky'){if(S.tools.vane){turnSky(S);SFX.squeak()}else note({clear:'Fair',rain:'Rain',wind:'Wind',fog:'Fog',frost:'Frost',storm:'Storm'}[S.sky],MARK[S.sky]?(S.sky==='storm'?`Lightning marks the tallest plant: ${MARK.storm.name.toLowerCase()}, worth ${MARK.storm.m} times`:`What opens now comes up ${MARK[S.sky].name.toLowerCase()}, worth ${MARK[S.sky].m} times`):'Nothing special','',4)}
 else if(k==='close'){if(cardOn)closeCard();else closeSheet()}
 else if(k==='prev')turnTo(pageN-1);else if(k==='next')turnTo(pageN+1);
 else if(k==='plate'){const b=pageN+1;sheetOn=null;showCard({plate:v,back:b});SFX.page()}
 else if(k==='swap'){swapAsk(S,+v);closeCard()}};
/* TOUCH. A tap, a hold, or a slide sideways. The moment a finger goes up or down more than sideways it is not ours */
let T=null;
const spotAt=(x,y)=>{if(y>TRAYY-4||y<TOPY)return-1;const wx=camX+x/Z,[i,d]=near(wx);return d<(i===BOX?90:60)&&y>GY-300*Z?i:-1};
const podAt=(x,y,green)=>{for(const q in S.pod)if((green?S.pod[q].f<1:S.pod[q].f>=1)&&(HOME[ends(q)[0]]===5)===!!S.side){const [a,h]=podXY(q);if(Math.hypot(x-sx(a),y-(GY+h*Z))<(green?Math.max(24,34*Z):Math.max(30,40*Z)))return q}};
const down=e=>{if(T||(e.pointerType==='mouse'&&e.button>0))return;wake();idle=0;resting=false;kb=-1;const b=e.target.closest&&e.target.closest('button'),r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;T={id:e.pointerId,x0:x,y0:y,x,y,t:0,kind:'',b,vx:0,cam:camX};camV=0;if(b){T.kind='btn';return}if(sheetOn||cardOn){T.kind='sheet';T.on=e.target.closest('#paper')?1:0;return}if(e.target!==cv){T.kind='none';return}e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}cv.focus({preventScroll:true});if(ending){T.kind='end';return}camTo=null;
 for(const t of TABS)if(x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h){T.kind='tab';T.to=t.to;return}
 if(!S.side)for(let w=0;w<S.open;w++){const q=bubbleAt(w);if(q&&x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h+8){T.kind='bubble';T.w=w;return}}
 /* a cat asleep in catnip is a friend: what is ready under it comes first */const under=S.pest&&S.pest.soft?S.spot[spotAt(x,y)]:0,shy=S.pest&&S.pest.soft&&(under&&(under.ph==='thirst'||under.ph==='ripe')||podAt(x,y));
 if(S.pest&&S.pest.st!=='go'&&!S.side&&!shy){const [a,q]=pestXY(),px=sx(a),py=GY+(q-34)*Z;if(Math.hypot(x-px,(y-py)*.9)<Math.max(30,46*Z)){T.kind='pest';return}}
 const pd=podAt(x,y);if(pd){T.kind='pod';T.e=pd;return}const pg=podAt(x,y,1);if(pg){T.kind='podwait';T.e=pg;return}
 if(!S.side&&S.end===2&&Math.abs(x-sx(DOORX))<56*Z||S.side&&x<sx(BACKX+44)&&y>GY-230*Z&&y<TRAYY){T.kind='door';return}
 const i=spotAt(x,y);if(!S.side&&S.open<5&&i!==BOX&&camX+x/Z>LEFT[S.open]-34&&y>GY-300*Z&&y<TRAYY-4){T.kind='gate';return}if(i<0)return;T.i=i;const p=S.spot[i];if(!isOpen(S,i)){if(i===BOX)T.kind='locked';return}
 if(!p){if(i===BOX||canPlant(S,i))T.kind='dig'}
 else if(p.ph==='thirst'){T.kind='pour';pour(S,i);vis(i).sv+=2;taught.pourN=1}
 else if(p.ph==='ripe'){T.kind='pull';SFX.squeak()}else{T.kind='poke';vis(i).sv+=3;SFX.tap()}};
const letGo=undo=>{const t=T;if(!t)return;T=null;if(t.kind==='pour'){waitPour(S,t.i,undo||t.t<.25);pourSound(false)}};
const move=e=>{const t=T;if(!t||t.id!==e.pointerId)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,dx=x-t.x0,dy=y-t.y0,ax=Math.abs(dx),ay=Math.abs(dy);if(t.walk){const d=(x-t.x)/Z;if(t.page)leaf1(dx);else{camX-=d;t.vx=mix(t.vx,-d/Math.max(.008,t.dt||.016),.5);t.dt=0;taught.slide=1}t.x=x;t.y=y;return}t.x=x;t.y=y;
 if(ay>=8&&ay>ax&&(t.t<.25||t.kind!=='pour')){letGo(true);if(sheetOn)turnTo(pageN);return}
 if(ax>=9&&ax>ay){if(t.kind==='pour'){if(t.t>=.25)return;waitPour(S,t.i,true);pourSound(false)}if(ending)return;if(t.kind==='btn'&&!sheetOn&&!cardOn&&!t.b.closest('#tray')){T=null;return}t.walk=1;t.kind='walk';if(sheetOn){t.page=1;leaf1(dx)}else if(cardOn)t.page=2}};
const leaf1=dx=>{const t=$('pages');if(!t||!sheetOn)return;t.classList.add('drag');const edge=(pageN===0&&dx>0)||(pageN===pagesN-1&&dx<0);t.style.transform=`translateX(calc(${-pageN*100}% + ${dx*(edge?.25:1)}px))`};
const firstHold=i=>{if(!taught.pour){idle=9;word(XS[i],-78,'hold')}};
const up=e=>{const t=T;if(!t||t.id!==e.pointerId)return;T=null;idle=0;if(e.type!=='pointerup'){T=t;letGo(false);if(sheetOn)turnTo(pageN);return}
 if(t.walk){if(t.page===1){const dx=t.x-t.x0;turnTo(pageN+(dx<-44?1:dx>44?-1:0))}else if(!t.page)camV=clamp(t.vx,-1600,1600);return}
 if(t.kind==='btn'){if(t.b.isConnected&&!t.b.disabled)act(t.b.dataset.a);return}
 if(t.kind==='sheet'){if(cardOn&&now-cardOn.at>.35)closeCard();else if(sheetOn&&!t.on)closeSheet();return}
 if(t.kind==='end'){endTap(t.x,t.y);return}if(t.kind==='tab'){camTo=t.to;SFX.tap();return}
 if(t.kind==='bubble'){showCard({ask:t.w});NB[t.w].talk=.8;SFX.tap();return}
 if(t.kind==='pest'){taught.pest=1;shoo(S);return}if(t.kind==='pod'){taught.pod=1;takePod(S,t.e);return}
 if(t.kind==='door'){taught.door=1;S.beenBlue=1;cross2();return}
 if(t.kind==='podwait'){const [a,b]=podXY(t.e);SFX.tap();word(a,b-34,'not yet');return}
 if(t.kind==='gate'){const w=S.open-1,n=5-S.step[w];note('Locked',`${WHO[w].name} opens it after ${n} more ${n===1?'wish':'wishes'}.`,'',3.5);SFX.no();return}
 if(t.kind==='locked'){note('',S.label?'The label is still in pieces.':'It is locked. The label is torn off.');SFX.no();return}
 if(t.kind==='pour'){const p=S.spot[t.i];pourSound(false);if(p&&p.held){if(t.t<.25&&p.wet<deep(p.k,p.n)-2*width(S,t.i)){waitPour(S,t.i,true);splat(XS[t.i],-6,['#8fc0dd','#b9d6e6'],5,.6);firstHold(t.i)}else if(stop(S,t.i)==='under')firstHold(t.i)}return}
 if(t.kind==='dig'&&plant(S,t.i,t.i===BOX?'box':S.hand)){taught.dig=1;ghost=0;return}
 if(t.kind==='pull'){const p=S.spot[t.i];if(p&&p.ph==='ripe'){taught.pick=1;pick(S,t.i)}}};
const cross2=()=>{S.side=S.side?0:1;document.body.classList.toggle('blue',!!S.side);farKey='';FX=[];SAY=[];FLY=[];VIS={};camX=S.side?0:clamp(DOORX-W/Z/2,0,camMax());camTo=null;camV=0;trayKey='';kb=-1;S.at=near(centre())[0];if(!mine(S,S.hand))hold(S,'spoon');SFX.gate();if(S.side&&!S.blueSeen){S.blueSeen=1;note('The other side','Here, twins cross.','',4)}hud(true)};
/* WHAT HAPPENED, for eyes and ears */
const topOf=i=>-plantTall(S.spot[i]?.k||VIS[i]?.k||'spoon')*.7;
const events=()=>{for(const e of S.ev){const x=e.i!==undefined?XS[e.i]:0;switch(e.e){
 case'plant':SFX.dig();splat(x,4,['#8a6242','#a87b52','#6e4a37'],10,.7);{const v=vis(e.i);v.g=.02;v.sv=9}break;
 case'lean':SFX.bell();break;
 case'under':SFX.under();vis(e.i).sv-=3;break;
 case'drink':{const c=e.m===2?['#ffe27a','#8fc0dd','#fff']:['#8fc0dd','#b9d6e6'];if(e.m===2){SFX.best();word(x,-60,'just right')}else if(e.m)SFX.good();else{SFX.flood();word(x,-60,'puddle')}splat(x,0,c,e.m===2?12:7,.7);vis(e.i).sv+=5;taught.pour=1;break}
 case'ripe':SFX.ripe(e);vis(e.i).sv+=11;splat(x,topOf(e.i),colsOf(e.k),e.big?26:9,e.big?1.4:.7);if(e.big){SFX.big();word(x,topOf(e.i)-40,'A giant!',1);shake=.5}else if(e.tr){word(x,topOf(e.i)-30,MARK[e.tr].name)}else if(e.pz&&KIND[e.k].D>1)word(x,topOf(e.i)-30,'Prize');if(KIND[e.k].has.wake)SFX.bell();break;
 case'pick':{const y=topOf(e.i),K=KIND[e.k],n=Math.min(4,e.n+(K.has.many?2:0));SFX.pop(Math.min(9,1+Math.floor(ORDER.indexOf(e.k)/7)));splat(x,y,[...colsOf(e.k),'#8fa36a'],e.big?30:e.pz?16:10,e.big?1.5:1);if(e.big)shake=.4;const b=$('purse').getBoundingClientRect(),f=cv.getBoundingClientRect(),look=e.tr==='fog'?'ghost':e.tr||'';if(e.to>=0){const w=e.to;FLY.push({k:e.k,look,wx:x,wy:y,to:()=>[sx(NB[w].x),GY-200*Z],t:0,d:.62,s:64*Z,end:.7,done:()=>{SFX.good();NB[w].joy=1.5;splat(NB[w].x,-215,['#cd5741','#e2b24c','#fffaf0'],14)}})}
  if(e.v>0){for(let q=0;q<Math.max(1,n-(e.to>=0?1:0));q++)FLY.push({k:e.k,look,wx:x+(q-1)*22,wy:y,to:[b.left-f.left+20||24,TOPY-34],t:-q*.12,d:.55,s:50*Z,end:.35,done:q?null:()=>{SFX.coin();const p=$('purse');p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}});word(x,y-10,'+'+e.v.toLocaleString('en-US'),e.v>=KIND[e.k].val*6)}
  if(e.isNew){if(K.gen){showCard({plate:e.k});SFX.big()}else note(K.name,K.latin,'',2.4)}break}
 case'spare':vis(e.i).sv+=10;splat(x,-40,['#e2b24c','#fff'],9);ring(1760,.1,.07);break;
 case'ask':NB[e.w].talk=1;if(S.ask[e.w].say&&S.picks>1&&HOME[S.at]===e.w)note('','“'+S.ask[e.w].say+'”',WHO[e.w].name,4);SFX.squeak();break;
 case'served':NB[e.w].joy=1.8;NB[e.w].talk=.6;setTimeout(()=>{SFX.yes();word(NB[e.w].x,-150,'+'+e.pay.toLocaleString('en-US'),1);if(e.gift)FLY.push({k:e.gift,look:'',wx:NB[e.w].x,wy:-200,to:()=>[W/2,TRAYY+20],t:0,d:.8,s:60,end:.8})},still?0:560);break;
 case'label':setTimeout(()=>{SFX.gate();showCard({label:e.w+1})},still?100:1500);save();break;
 case'boxready':break;
 case'bee':break;case'podripe':SFX.bell();splat((XS[e.i]+XS[e.j])/2,-26,['#ffe27a','#9dbf62'],10,.8);break;
 case'pod':{const X=(XS[e.i]+XS[e.j])/2;SFX.pod();splat(X,-30,['#9dbf62','#d7e58d','#ffe27a'],20,1.1);for(let q=0;q<e.n;q++)FLY.push({k:e.k,look:e.isNew?'shape':'',wx:X,wy:-40,to:()=>[W/2-60+q*20,TRAYY+24],t:-q*.12,d:.6,s:46,end:.8,arc:120});if(e.isNew)note('A new seed!','Bury it and see.','',3);trayKey='';break}
 case'print':SFX.big();showCard({print:e.k});if(e.n===ORDER.length)waitCards.push({done:1});break;
 case'buy':trayKey='';note(KIND[e.k].name,KIND[e.k].hab.map(h=>HABIT[h]).join(' '),'',3);break;
 case'sky':SFX.sky();if(e.now!=='clear')note({rain:'Rain',wind:'Wind',fog:'Fog',frost:'Frost',storm:'Storm'}[e.now],'','',1.6);break;
 case'strike':SFX.bolt();bolt=1;shake=.6;boltAt=e.i>=0?[x,-plantTall(S.spot[e.i].k,.9),S.t*10]:[centre()+80,-240,S.t*10];if(e.i>=0){splat(x,topOf(e.i),['#ffd83d','#fff'],22,1.4);vis(e.i).sv+=12;word(x,topOf(e.i)-30,'Struck!',1)}break;
 case'pest':(({magpie:SFX.caw,cat:SFX.purr})[e.t]||SFX.squeak)();break;
 case'shoo':if(e.v){SFX.coin();const [a,b]=pestXY();word(a,b-60,'+'+e.v);splat(a,b-30,['#e2b24c','#fff'],10)}({magpie:SFX.caw,cat:SFX.squeak}[e.t]||SFX.squeak)();break;
 case'purr':SFX.purr();word(XS[S.pest.i]+30,-80,'purr');break;
 case'swap':{SFX.caw();const y=-90;splat(x,y,['#3b3946','#fff'],12);note('The magpie paid',e.k?`with 2 ${lookOf(e.k)?'seeds':KIND[e.k].name.toLowerCase()+' seeds'}`:`with ${e.v} pennies`);break}
 case'dug':SFX.dig();for(const q of[e.a,e.b]){splat(XS[q],0,['#8a6242','#a87b52'],14);const v=vis(q);v.sv=10}note('','The mole has swapped two plants.');break;
 case'boxripe':SFX.gate();shake=1;splat(BOXX,-200,['#e2b24c','#cd5741','#8fa36a'],40,1.6);break;
 case'ending':startEnd();break}}S.ev.length=0};
/* THE ENDING: what was in the box */
const startEnd=()=>{ending=.01;cardOn=null;waitCards=[];sheetOn=null;$('sheet').classList.remove('on');document.body.classList.add('end');$('note').classList.remove('on');noteT=0;SFX.gate();save()};
let endSpoon=0;
const endTap=(x,y)=>{if(ending>5&&!endSpoon){endSpoon=.01;SFX.pop(5);splat2(W/2,H*.8);return}if(endSpoon>3.2){ending=0;endSpoon=0;S.end=2;document.body.classList.remove('end');camTo=DOORX;trayKey='';hud(true);save();SFX.yes()}};
let FX2=[];const splat2=(x,y,n=26)=>{for(let i=0;i<n;i++)FX2.push({x,y,vx:(Math.random()-.5)*420,vy:-80-Math.random()*380,r:3+Math.random()*7,c:['#cd5741','#e2b24c','#7fa3bd','#8fa86d','#e6a59f'][i%5],t:0})};
const drawEnd=dt=>{const c=cx,e=ending,a=ease(clamp(e/1.2,0,1));c.setTransform(DPR,0,0,DPR,0,0);BLUEINK=false;backdrop();c.globalAlpha=a;c.drawImage(paper,0,0,W,H);c.globalAlpha=1;const bot=H-SB-46,h=bot-ST-20,s=Math.min(W/400,h/690)*(W>H*1.15&&W>=800?.93:1),X=W/2,Y=ST+30+h*.60;c.save();c.globalAlpha=a;c.translate(X,Y);c.scale(s,s);
 const g=clamp((e-.6)/2.2,0,1);c.save();c.translate(0,-30);c.scale(1.55,1.55);drawPlant(c,'box',12,.2+.8*ease(g),0,{t:still?0:now,sway:still?0:Math.sin(now)*.15});c.restore();
 /* lanterns in the tree */for(let i=0;i<7;i++){const q=clamp((e-2-i*.16)*3,0,1),x=-150+i*50,y=-250-Math.sin(i/6*Math.PI)*110+(i%2)*56;if(q<=0)continue;c.globalAlpha=.25*q;c.fillStyle='#ffd76a';c.beginPath();c.arc(x,y,40+Math.sin(now*2+i)*3,0,TAU);c.fill();c.globalAlpha=q;c.save();c.translate(x,y);c.rotate(Math.sin(now*1.3+i)*.08);c.scale(q*.48,q*.48);c.drawImage(pic(i%2?'lantern':'bulb').c,-56,-56,112,112);c.restore()}
 /* the neighbours come round to this side of the wall */const seat=[[-128,-84,'crumb'],[-66,-104,'drip'],[2,-110,'twins'],[70,-104,'prof'],[132,-84,'cap']];seat.forEach(([x,y,id],i)=>{const q=ease(clamp((e-3-i*.25)*2,0,1));if(q<=0)return;const cheer=endSpoon>.9?Math.abs(Math.sin(now*7+i))*13:0;c.globalAlpha=q;const p=person(id,cheer&&i%2||Math.sin(now*.8+i*2)>.98?1:0,endSpoon>.9?1+(Math.floor(now*7+i)%2):0);c.drawImage(p.c,x-55,y-62-cheer+(1-q)*60,110,121)});
 c.globalAlpha=ease(clamp((e-1.6)*1.6,0,1));const tb=card('table',420,170,g=>{g.translate(210,20);shape(g,pathOf('M-150 60L-138 146H-124L-126 60ZM150 60L138 146H124L126 60Z'),'#ad7f56',{ink:2.4});shape(g,pathOf('M-196 20Q0 -14 196 20L188 74Q170 84 150 74T112 76T74 78T36 80T0 80T-38 80T-76 78T-114 76T-152 74T-188 74Z'),'#fbf4e2',{ink:2.4,box:200});for(let x=-170;x<180;x+=22)pen(g,`M${x} 40v30`,.7);pen(g,'M-190 42Q0 12 190 42',1.1)});c.drawImage(tb.c,-210,-50,420,170);
 const set=(k,x,y,z)=>c.drawImage(pic(k).c,x-z/2,y-z/2,z,z);set('teapot',-4,-44,62);set('gong',-150,-46,44);set('candle',56,-46,42);set('tin',-62,-30,36);set('dancer',110,-44,40);for(let i=0;i<5;i++){const x=-140+i*70,y=-14-Math.sin(i/4*Math.PI)*8;const cup=card('cup',50,40,g=>{shape(g,pathOf('M8 10H36Q36 30 22 30Q8 30 8 10Z'),'#fffaf0',{ink:1.8,box:40,hatch:false});pen(g,'M36 14Q46 14 42 22Q38 26 33 24M4 33Q22 38 40 33',1.8)});c.drawImage(cup.c,x-22,y,45,36);if(i<4||endSpoon>.8){c.save();c.translate(x+24,y+16);c.rotate(.5);c.scale(.26,.26);c.drawImage(pic('spoon').c,-56,-56,112,112);c.restore()}}
 c.globalAlpha=1;c.restore();
 /* one short */const q=clamp((e-4.4)*1.5,0,1);if(q>0){const gx=X,gy=Math.min(bot-14,Y+190*s);c.save();c.globalAlpha=q;c.translate(gx,gy);c.scale(s*.95,s*.95);shape2(c);if(!endSpoon&&!still)c.rotate(Math.sin(now*6)*.02);drawPlant(c,'spoon',4,ease(q),endSpoon?0:ease(q)*1.25,{t:now});c.restore();
  if(endSpoon>0&&endSpoon<.85){const t=endSpoon/.85,x=mix(gx,X+164*s,t),y=mix(gy-100*s,Y+0*s,t)-Math.sin(t*Math.PI)*110;c.save();c.translate(x,y);c.rotate(t*9);c.drawImage(pic('spoon').c,-28,-28,56,56);c.restore()}
  if(endSpoon>.85&&!endTap.rang){endTap.rang=1;ring(1568,0,.2);ring(2093,.12,.16);SFX.gate();splat2(X+150*s,Y-10,40);splat2(X-100,Y-60,30)}if(!endSpoon)endTap.rang=0;
  const side=W>H*1.15&&W>=800,TX=side?W*.2:W/2,TY=side?H*.38:Math.max(ST+34,Y-430*s);const txt=(t,y,z,col=INK,f=SERIF)=>{c.font=`700 ${z}px ${f}`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#f8efd8';c.strokeText(t,TX,y);c.fillStyle=col;c.fillText(t,TX,y)};
  if(!endSpoon)txt('One teaspoon short!',TY,Math.min(side?W*.032:26,W*.066),'#a8412e');else if(endSpoon>1.4){c.globalAlpha=clamp((endSpoon-1.4)*2,0,1);txt('Bury a Teaspoon',TY,Math.min(side?W*.036:34,W*.085));txt('and there was tea for everyone',TY+(side?W*.036:30),side?Math.max(17,W*.015):17,'#7a5a48');c.globalAlpha=1}
  if((e>6.5&&!endSpoon)||endSpoon>4.5){const f=now%1.7/1.7,pr=f<.5?Math.sin(f*TAU):0,p=pointer();c.save();c.translate(gx+(1-pr)*8+6,gy-90*s+(1-pr)*12);c.rotate(-.18);c.scale(.7,.7);c.drawImage(p.c,-34,-8,90,110);c.restore()}}
 for(const f of FX2){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=520*dt;c.globalAlpha=clamp(1.6-f.t,0,1)*.85;c.fillStyle=f.c;c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.fill()}c.globalAlpha=1;FX2=FX2.filter(f=>f.t<1.6)};
const shape2=c=>{c.fillStyle='rgba(120,84,54,.5)';c.beginPath();c.ellipse(0,3,70,9,0,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=1.6;c.stroke()};
/* SIZE, THE CLOCK, AND PUTTING IT AWAY */
const size=()=>{W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle($('probe'));ST=parseFloat(p.paddingTop)||0;SB=parseFloat(p.paddingBottom)||0;const keep=centre();DPR=Math.min(cap,Math.max(1,window.devicePixelRatio||1));cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);TRAYY=H-SB-46-66;TOPY=ST+62;const h=TRAYY-8-TOPY;const was=Z;Z=clamp(Math.min(h/440,Math.max(W/372,h/620)),.45,1.5);GY=TRAYY-8-118*Z-Math.max(0,h-440*Z)*.3;$('top').style.top=ST+'px';$('note').style.top=(W>=700?ST+7:TOPY+2)+'px';$('tray').style.top=TRAYY+'px';if(was!==Z||!size.did)camX=clamp((size.did?keep:XS[S.at])-W/Z/2,0,camMax());camX=clamp(camX,0,camMax());size.did=1;farKey='';trayKey='';if(sheetOn)build();if(cardOn){const o=cardOn;cardOn=null;showCard(o)}RES=Math.min(2,Math.max(1.2,Z*DPR))};
/* after coming back everything waits for a touch */
let blind=false,resting=false,cap=2,raf=0,last=0,acc=0,slow=0,running=false,frames=0;
const tick=dt=>{now+=dt;idle+=dt;if(T){T.t+=dt;T.dt=(T.dt||0)+dt}const hold1=cardOn||sheetOn||ending||resting;if(!hold1){acc+=dt;let n=0;while(acc>=STEP&&n++<6){step(S);acc-=STEP}if(acc>STEP)acc=0}
 const wi=T&&T.kind==='pour'?T.i:keys.w;if(wi!==undefined){const p=S.spot[wi];if(p&&p.held)pourSound(true,p.wet/deep(p.k,p.n),Math.abs(p.wet-deep(p.k,p.n))<=width(S,wi));else pourSound(false)}
 if(S.ev.length)events();for(const i in VIS){const v=VIS[i],pl=T&&T.kind==='pull'&&T.i==i?1:0;v.pull+=(pl-v.pull)*Math.min(1,dt*18)}
 if(!T||!T.walk){camX+=camV*dt;camV*=Math.exp(-dt*3.6);if(Math.abs(camV)<4)camV=0}if(camTo!==null){const t=clamp(camTo-W/Z/2,0,camMax());camX+=(t-camX)*Math.min(1,dt*(still?30:5));if(Math.abs(t-camX)<1)camTo=null}const m=camMax();camX=clamp(camX,0,m);S.at=kb>=0&&kb<SPOTS?kb:near(centre())[0];
 for(const q of FX){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt}FX=FX.filter(q=>q.t<q.l);for(const q of SAY)q.a+=dt;SAY=SAY.filter(q=>q.a<(q.big?2:1.3));shake=Math.max(0,shake-dt*1.6);bolt=Math.max(0,bolt-dt*2.2);
 if(noteT>0&&(noteT-=dt)<=0)$('note').classList.remove('on');if((saveT+=dt)>4){saveT=0;save()}music(dt);if(frames++%4===0){hud();if(!ending)tray()}if(ending){ending+=dt;if(endSpoon)endSpoon+=dt}if(blind)return;if(ending)drawEnd(dt);else draw(dt)};
const frame=t=>{raf=requestAnimationFrame(frame);const dt=Math.min(.1,(t-last)/1000||.016);last=t;if(dt>.024)slow++;else slow=Math.max(0,slow-.5);if(slow>90&&cap>1){cap=cap>1.5?1.5:1;slow=0;size()}tick(dt)};
const letKey=()=>{if(keys.w!==undefined){waitPour(S,keys.w);keys.w=undefined;pourSound(false)}};
const pause1=()=>{letKey();if(T){letGo(false)}save();if(!running)return;running=false;cancelAnimationFrame(raf);pourSound(false);if(AC)AC.suspend().catch(()=>{})},resume=()=>{if(running)return;running=true;resting=!!resume.did;resume.did=1;last=performance.now();idle=0;if(AC&&!S.mute)AC.resume().catch(()=>{});raf=requestAnimationFrame(frame)};
const keys={w:undefined};
const holes=()=>{const o=[];for(let i=S.side?BLUE:0;i<(S.side?SPOTS:BLUE);i++)if(isOpen(S,i))o.push(i);if(S.side)o.unshift(DOOR);else if(S.end===2)o.push(DOOR);return o};
const step1=d=>{const L=holes(),at=L.indexOf(kb<0?S.at:kb);letKey();kb=L[clamp((at<0?L.length-1:at)+(at<0?0:d),0,L.length-1)];const x=kbX(kb);if(sx(x)<70||sx(x)>W-70)camTo=x;camV=0};
const keydown=e=>{const k=e.key,l=k==='ArrowLeft'||k==='a',r=k==='ArrowRight'||k==='d',go=k===' '||k==='Enter',here=e.target===cv||e.target===document.body;if(e.ctrlKey||e.metaKey||e.altKey)return;resting=false;
 if(k==='Escape'){if(cardOn)closeCard();else if(sheetOn)closeSheet()}else if(k==='m'){if(!e.repeat)act('mute')}
 else if(l||r){if(sheetOn)turnTo(pageN+(r?1:-1));else if(!cardOn&&!ending)step1(r?1:-1)}
 else if(go&&here){e.preventDefault();if(e.repeat)return;wake();idle=0;if(cardOn){closeCard();return}if(sheetOn)return;if(ending){endTap();return}
  if(kb===DOOR){taught.door=1;S.beenBlue=1;cross2();kb=DOOR;return}const i=S.at,p=S.spot[i],c=S.pest;kb=i;
  if(c&&c.i===i&&!c.soft&&!S.side&&(c.st==='act'||c.st==='nap')){taught.pest=1;shoo(S);return}
  for(const q in S.pod)if(S.pod[q].f>=1&&ends(q).includes(i)){taught.pod=1;takePod(S,q);return}
  if(!p){if(plant(S,i,i===BOX?'box':S.hand))taught.dig=1}else if(p.ph==='ripe'){taught.pick=1;pick(S,i)}else if(p.ph==='thirst'){pour(S,i);keys.w=i}return}
 else if(/^[1-9]$/.test(k)){const b=$('tray').children[k-1];if(b&&!sheetOn&&!cardOn&&!ending)act(b.dataset.a)}else return;if(here)e.preventDefault()};
const keyup=e=>{const k=e.key;if((k===' '||k==='Enter')&&keys.w!==undefined){const i=keys.w;keys.w=undefined;pourSound(false);if(stop(S,i)==='under')firstHold(i)}};
const boot=()=>{const old=load();S=old||fresh((Math.random()*2**31)|0);if(!old)S.first=1;else resume.did=1;shown=S.cash;$('cash').textContent=S.cash.toLocaleString('en-US');washT=[0,1,2,3,4].map(k=>k<S.open?1:0);if(S.side)document.body.classList.add('blue');const q=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)');if(q){still=q.matches;q.addEventListener&&q.addEventListener('change',()=>still=q.matches)}size();if(S.end===1)startEnd();
 window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);for(const k of['pointerup','pointercancel'])window.addEventListener(k,up);cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{if(!sheetOn&&!cardOn){camTo=null;camX+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/Z}},{passive:true});
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&e.detail===0&&b.dataset.a){wake();act(b.dataset.a)}});window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('resize',size);window.addEventListener('blur',()=>{letKey();if(T)letGo(false)});window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden?pause1():resume());hud(true);tray();resume()};
const pause=()=>pause1();
boot();


/* own.js */
// Bury a Teaspoon: what the feed needs to know (see shared/page.js). Written by hand.
/* the garden that tends itself until the first press. SHOW: what was there before, and what the gardener is busy with */
let SHOW=null;
const showClear=()=>{T=null;keys.w=undefined;kb=-1;FX=[];FLY=[];SAY=[];VIS={};camV=0;camTo=null;ending=0;endSpoon=0;cardOn=sheetOn=null;waitCards=[];$('sheet').classList.remove('on');document.body.classList.remove('end','blue');$('note').classList.remove('on');noteT=0;trayKey='';idle=0;shake=bolt=0;ghost=0;acc=0};
/* two stretches of bed in full swing, never the same twice */
const showBed=()=>{const s=fresh((Math.random()*2**31)|0),base=ORDER.filter(k=>!KIND[k].gen&&KIND[k].st<2);s.mute=SHOW.S.mute;s.own=base.slice();for(const k of ORDER)s.known[k]=1;Object.assign(s,{open:2,label:3,step:[5,5,0,0,0],gap:[2.5,4,9,9,9],first:0,picks:7,cash:120,tools:{bee:1,spout:1},next:pickOf(s,['rain','wind','fog']),skyT:9,pestT:14});S=s;taught={dig:1,pour:1,pick:1,pod:1,pest:1,buy:1,slide:1,gate:1,door:1};
 [['sock',.6],['bell',2],['spoon',2],['button',.5],['duck',1],['teapot',.4],['kipper',.3],['umbrella',1.2],['boot',.2],['bell',1]].forEach(([k,g],i)=>{const p=S.spot[i]=newPlant(S,k),D=need(S,i);if(g>=D){p.ph='ripe';p.n=D;p.p=1;p.marks=[2,2]}else if(g%1){p.ph='grow';p.n=Math.floor(g);p.p=g%1;p.marks=p.n?[2]:[]}else{p.n=g;p.ph='thirst';p.age=1}});
 S.pod[edge(1,2)]={k:childOf(S,1,2),f:.72};S.ev=[];shown=S.cash;NB=WHO.map((_,w)=>({x:LEFT[w]+300,up:0,joy:0,talk:0}));washT=[1,1,0,0,0];camX=clamp(XS[1]-W/Z/2,0,camMax());SHOW.rest=.5;SHOW.job=null;SHOW.at=0};
/* what goes into bare earth: a seed they made, something that goes with its neighbour, or something not in sight */
const showSeed=i=>{const o=Object.keys(S.seeds);if(o.length&&Math.random()<.6)return pickR1(o);const near=beside(i).map(j=>S.spot[j]&&S.spot[j].k).filter(Boolean),pair=S.own.filter(k=>near.some(q=>CROSS[k+'+'+q]));if(pair.length&&Math.random()<.5)return pickR1(pair);const far=S.own.filter(k=>k!=='spoon'&&!S.spot.some((p,j)=>p&&p.k===k&&Math.abs(j-i)<4));return pickR1(far.length?far:S.own)},pickR1=a=>a[Math.floor(Math.random()*a.length)];
/* the most pressing thing, the nearest first */
const showNext=()=>{const c=S.pest;if(c&&!c.soft&&(c.st==='act'&&c.tm>1||c.st==='nap'&&c.tm>2.5))return{k:'shoo',x:XS[c.i]};for(const e in S.pod)if(S.pod[e].f>=1)return{k:'pod',e,x:podXY(e)[0]};
 /* the emptier the bed, the more they plant and the longer they leave things standing */let b=null,bv=-1e9;const m=centre(),bare=S.spot.filter((p,i)=>!p&&i<10).length,grown=S.spot.filter(p=>p&&p.ph==='ripe').length;for(let i=0;i<10;i++){const p=S.spot[i];let v,k;if(!p){if(!canPlant(S,i)||c&&c.i===i)continue;k='dig';v=4+bare*1.5}else if(p.ph==='thirst'){k='pour';v=2+p.age}else if(p.ph==='ripe'){/* two that could make something new may stand together for a while */const wait=pairs(S,i).some(j=>!p.mate[j]);if(p.age<(wait?16:grown>3?1.2:9))continue;k='pick';v=3+p.age-(wait?14:0)}else continue;v-=Math.abs(XS[i]-m)/45;if(v>bv){bv=v;b={k,i,x:XS[i]}}}return b};
Page.own({
 save,
 back(){/* nothing moves on until they touch it */resting=true},
 button:'#snd',
 muted:()=>!!S.mute,
 mute:()=>setMute(!S.mute),
 still:()=>true, // nothing in it ever uses up or down
 tell:()=>`${Object.keys(S.known).length} of ${ORDER.length} plants grown, ${S.cash} pennies, ${S.open} of 5 stretches of the bed open. ${S.end?'The box has been opened.':S.ask.filter(Boolean).map((o,i)=>o.story&&o.k?`Somebody wants: ${KIND[o.k].name}.`:'').join(' ')}`,
 // the bed tends itself: things are buried, watered to the line, crossed and picked, and the weather comes over
 show:{
  start(){SHOW={S,taught};/* its slips of paper would be blank here: words are hidden before the first press */$('note').style.visibility='hidden';showClear();resting=false;showBed()},
  step(){const o=SHOW;idle=0;if(cardOn||sheetOn||ending||S.side){showClear();showBed();return}
   const j=o.job;if(j){const p=S.spot[j.i];j.t+=.05;
    if(j.k==='pour'){if(!p||!p.held){T=null;o.job=null;o.rest=.3}else if(p.wet>=deep(p.k,p.n)-.02){T=null;stop(S,j.i);o.job=null;o.rest=.25}return}
    if(j.t<j.d)return;T=null;if(j.k==='pick')pick(S,j.i);else if(j.k==='dig')plant(S,j.i,S.hand);else if(j.k==='pod')takePod(S,j.e);else shoo(S);o.job=null;o.rest=.2+Math.random()*.25;return}
   if((o.rest-=.05)>0)return;const n=showNext();if(!n)return;
   /* walk there first */const x=sx(n.x),e=Math.min(W*.24,130*Z),t=clamp(n.x-W/Z/2,0,camMax());if((x<e||x>W-e)&&Math.abs(t-camX)>6){camTo=n.x;return}
   if(n.k==='pour'){if(!pour(S,n.i))return;vis(n.i).sv+=2;T={kind:'pour',i:n.i,t:.3}}else if(n.k==='pick')T={kind:'pull',i:n.i,t:0};else if(n.k==='dig'){hold(S,showSeed(n.i));T={kind:'dig',i:n.i,t:0}}
   o.job={...n,t:0,d:n.k==='dig'?.55:n.k==='pick'?.3:.2}},
  // somebody new stands at the same wall, its bed cleared for their first teaspoon: what is grown there opens the book and pays, so none of it is given away. Anybody else is back where they were
  end(){const o=SHOW,was=S,at=camX;SHOW=null;if(!o)return;letKey();showClear();$('note').style.visibility='';S=o.S;taught=o.taught;
   const first=!S.picks&&!S.cash&&!Object.keys(S.known).length&&!S.spot.some(Boolean);
   if(first){for(let i=0;i<PLACE[0].n;i++){const p=was.spot[i];if(p)splat(XS[i],-40,[...colsOf(p.k),'#8fa36a'],14)}camX=at;if(centre()>LEFT[1])camTo=XS[2];resting=false}
   else{resting=true;camX=clamp(XS[S.at]-W/Z/2,0,camMax());washT=[0,1,2,3,4].map(k=>k<S.open?1:0);document.body.classList.toggle('blue',!!S.side);skyMix.a=0}
   shown=S.cash;$('cash').textContent=S.cash.toLocaleString('en-US');NB=WHO.map((_,w)=>({x:LEFT[w]+300,up:0,joy:0,talk:0}));hud(true);tray();if(S.end===1)startEnd();
   /* a payment that was still on its way */setTimeout(()=>{SAY=SAY.filter(q=>!q.big)},570)}
 }
});

})();
