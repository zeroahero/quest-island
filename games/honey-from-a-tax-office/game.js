/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM  the rules. No page in here: seeded chance, steps of 1/60 s, runs alone in Node. */
const DT=1/60;
const KN=['sharp','warm','loud','sad','silly'];
// what hums. k: its kind, h: how high it sits, s: drawn how large, m: what its moment is
const THINGS={
 bell:{n:'The doorbell',k:0,h:120,m:'Somebody is leaning on it.'},
 soup:{n:'A pot of soup',k:1,h:88,m:'It has reached the good bit.'},
 clar:{n:'A clarinet',k:3,h:250,m:'It cries.'},
 argue:{n:'An argument',k:2,h:78,m:'It is about the ladder again.'},
 baker:{n:'The oven choir',k:1,h:92,m:'The buns take the high part.'},
 goose:{n:'A goose with hiccups',k:4,h:52,m:'Hic.'},
 horn:{n:'The foghorn',k:2,h:235,m:'It clears its throat.'},
 putt:{n:'A small engine',k:1,h:62,boat:1,m:'It remembers it was once a big engine.'},
 gull:{n:'A gull with opinions',k:0,h:205,m:'It has seen a chip.'},
 squeeze:{n:'An accordion',k:4,h:84,m:'It falls down its own stairs.'},
 buoy:{n:'A lonely buoy',k:3,h:58,boat:1,m:'Nobody has written.'},
 nets:{n:'Gossip over the nets',k:1,h:78,m:'She never! She did.'},
 sbell:{n:'The school bell',k:2,h:265,m:'Out! Out! Out!'},
 recor:{n:'Nine recorders',k:0,h:150,m:'All nine find a different note.'},
 giggle:{n:'A giggle under a desk',k:4,h:62,m:'Do not look at each other.'},
 radi:{n:'The radiator',k:1,h:66,m:'It tells the one about the pipe.'},
 sharp:{n:'A pencil sharpener',k:0,h:84,m:'Nearly a point. Oh. Again.'},
 wheel:{n:'A hamster in its wheel',k:4,h:92,m:'He is going to make it this time.'},
 lunch:{n:'A homesick lunchbox',k:3,h:60,m:'It has found the note from Mum.'},
 fiddle:{n:'A violin being tuned',k:0,h:88,m:'Almost. Almost. Al'+'most.'},
 drum:{n:'The big drum',k:2,h:80,m:'It has waited all evening for this.'},
 snore:{n:'A snore in row C',k:4,h:66,m:'It joins in with the overture.'},
 weep:{n:'The leading lady, weeping',k:3,h:96,m:'It is not in the script.'},
 clap:{n:'Applause in a box',k:1,h:210,m:'It stands up.'},
 corn:{n:'The popcorn machine',k:4,h:86,m:'All of them at once.'},
 lamp:{n:'A lamp with a buzz',k:0,h:240,m:'It thinks it is the star.'},
 beep:{n:'A machine that beeps',k:0,h:98,m:'All is well, all is well.'},
 vend:{n:'The vending machine',k:1,h:92,m:'It dreams of hot chocolate.'},
 ward:{n:'Ward Four, asleep',k:4,h:74,m:'Six snores make a chord.'},
 lull:{n:'A lullaby',k:3,h:215,m:'The second verse, the sad one.'},
 baby:{n:'Somebody very new',k:2,h:84,m:'She has discovered being loud.'},
 urn:{n:'The night tea',k:1,h:84,m:'It comes to the boil.'},
 calc:{n:'An adding machine',k:0,h:84,m:'It carries the one.'},
 stamp:{n:'The rubber stamp',k:2,h:86,m:'Refused! Refused! Granted!'},
 strip:{n:'The strip light',k:3,h:225,m:'It has flickered since March.'},
 radio:{n:'A radio in a drawer',k:1,h:72,m:'They are playing her song.'},
 jam:{n:'A paper jam',k:4,h:80,m:'It eats a form and enjoys it.'},
 staple:{n:'A stapler',k:0,h:76,m:'Click. Click. Clickclickclick.'},
 cabin:{n:'A filing cabinet',k:3,h:88,m:'It remembers everyone.'},
 fridge:{n:'A fridge, alone',k:1,h:88,m:'It hums the only song it knows.'},
 tap:{n:'A dripping tap',k:3,h:92,m:'One for each year.'},
 shut:{n:'A loose shutter',k:2,h:190,m:'Bang. Is anybody. Bang.'},
 chime:{n:'A wind chime',k:0,h:200,m:'The wind has come to visit.'},
 cat:{n:'The cat who stayed',k:4,h:58,m:'It has decided you may.'},
 phone:{n:'A phone nobody answers',k:3,h:92,m:'It rings and rings.'}
};
const QUARTERS=[
 {n:'Doorbell Row',t:['clar','goose','soup','bell','argue','baker'],rule:'',haz:['wasp']},
 {n:'The Harbour',t:['horn','putt','nets','squeeze','buoy','gull'],rule:'tide',haz:['rain']},
 {n:'The School',t:['sharp','sbell','radi','giggle','recor','lunch','wheel'],rule:'break',haz:['wasp','wind']},
 {n:'The Theatre',t:['clap','fiddle','snore','weep','drum','corn','lamp'],rule:'light',haz:['wasp','wind']},
 {n:'The Hospital, at night',t:['lull','urn','beep','ward','vend','baby'],rule:'hush',haz:['rain']},
 {n:'The Tax Office',t:['strip','staple','calc','radio','stamp','jam','cabin'],rule:'queue',haz:['wasp','wind']},
 {n:'The Empty Street',t:['chime','fridge','tap','cat','phone','shut'],rule:'wake',haz:['rain','wasp']}
];
// the honeys: which kinds lie side by side in the comb. Two of one kind, two kinds, or three that all touch
const HONEY={
 '00':['Pins and Needles','You are now extremely awake.'],'11':['Second Helping','Tastes of being asked if you have eaten.'],'22':['Brass Band','It comes with its own trumpet.'],
 '33':['A Good Cry','Better afterwards. Much better.'],'44':['The Giggles','Do not take before a funeral.'],
 '01':['Brave','Warm at first, then you ring the bell.'],'02':['Say It Anyway','The words leave before you can stop them.'],'03':['Honest','Bitter for a second, then clean.'],
 '04':['Cheek','It winks on the way down.'],'12':['Big Hug','Takes your breath away and gives it back.'],'13':['Homesick','Tastes of a kitchen that was sold.'],
 '14':['Silly Uncle','There is a coin behind your ear.'],'23':['Opera','Everything is over! And in Italian!'],'24':['Hullabaloo','A parade in a teaspoon.'],'34':['Smiling Through','A sunny day with one cloud, kept.'],
 '012':['Captain','You know the way. You always did.'],'013':['The Long Letter','Eleven pages, and all of them true.'],'014':['The Proposal','Your knee bends by itself.'],'023':['The Last Word','Then a door, closed softly.'],
 '024':['Prank Call','Is your fridge running?'],'034':['Old Photograph','Look at our hair.'],'123':['Sea Song','Everyone knows the chorus.'],'124':['Wedding Disco','Even your boss is dancing.'],
 '134':['Grandmother\'s Kitchen','You may lick the spoon.'],'234':['Runaway Piano','Down the hill, playing all the way.']
};
// everybody's small story: q where, w what they need (twice), a what happens, act how it is shown
const PEOPLE={
 ellery:{q:0,n:'Ellery',r:'a shy postman',w:['01','14'],a:['He rang the bell. Then he did not run away.','Now every letter comes with a small dance. Nobody asked. Nobody minds.'],act:['tall','dance']},
 obuya:{q:0,n:'Mrs. Obuya',r:'a baker who lost her song',w:['11','12'],a:['She ate her own bun and said, out loud, that it was good.','She hugged a customer. There is a line around the block now.'],act:['glow','hug']},
 pike:{q:0,n:'Mr. Pike',r:'who argues with a wall',w:['03','34'],a:['He told the wall he was sorry. The wall took it well.','He has painted a door on it, in case it wants to visit.'],act:['bow','hearts']},
 loo:{q:1,n:'Captain Loo',r:'afraid of boats',w:['02','01'],a:['"I AM AFRAID OF BOATS," she told everyone. Everyone had guessed.','She sat in a boat. It was tied up. It still counts.'],act:['shout','tall']},
 signe:{q:1,n:'Signe',r:'who minds the lighthouse and never sleeps',w:['11','13'],a:['She sat down for one minute. That was on Thursday.','She wrote home. Home wrote back. It was mostly about soup.'],act:['sleep','letter']},
 barnaby:{q:1,n:'Barnaby',r:'who talks only to fish',w:['24','04'],a:['He laughed so hard that a fish laughed back.','He told a joke to a person. The person was a bit worse than the fish.'],act:['jump','dance']},
 quill:{q:2,n:'Miss Quill',r:'who has never laughed in class',w:['44','124'],a:['It began as a sneeze. It was not a sneeze.','Friday is now dancing. It is on the timetable, in ink.'],act:['jump','dance']},
 juno:{q:2,n:'Juno',r:'the new girl',w:['01','014'],a:['She said her name so that the back row heard it.','She asked six people to be her best friend. All six said yes.'],act:['shout','hearts']},
 crumb:{q:2,n:'Mr. Crumb',r:'keeper of lost gloves',w:['33','134'],a:['He cried for one red glove. Then he felt lighter by a glove.','He knitted partners for all of them. None of them match. Good.'],act:['rain','glow']},
 lucinda:{q:3,n:'Lucinda',r:'a singer missing one high note',w:['23','023'],a:['She found it. It was in a hat, and it was furious.','She sang the last word so softly that the moths sat down.'],act:['shout','bow']},
 whisp:{q:3,n:'Mr. Whisp',r:'who whispers the lines',w:['22','012'],a:['GOOD EVENING, he said. It surprised two pigeons and himself.','The hero fell ill. Mr. Whisp knew all the words. He always had.'],act:['shout','tall']},
 desmond:{q:3,n:'Desmond',r:'the back half of a horse',w:['04','24'],a:['The back half bowed first tonight.','He danced so well that the front half asked to swap.'],act:['bow','dance']},
 ade:{q:4,n:'Nurse Ade',r:'on her feet since Tuesday',w:['12','134'],a:['Somebody hugged her for once. It was the whole of Ward Four.','She took her shoes off and ate toast like a queen.'],act:['hug','sleep']},
 bell:{q:4,n:'Old Mr. Bell',r:'who says he is not scared',w:['03','013'],a:['"I am a little scared," he said. The night got smaller at once.','He wrote it all down for his son. It took eleven pages and one biscuit.'],act:['glow','letter']},
 frost:{q:4,n:'Dr. Frost',r:'with very cold hands',w:['11','034'],a:['His hands are warm. Patients have stopped screaming hello.','He showed everyone a picture of himself with long hair.'],act:['glow','hearts']},
 grey:{q:5,n:'Mr. Grey',r:'Window Seven',w:['44','024'],a:['He stamped a sandwich. Then he stamped his own forehead: GRANTED.','He rang Window Eight and asked if its fridge was running.'],act:['jump','dance']},
 ledger:{q:5,n:'Ms. Ledger',r:'who has counted everything',w:['33','234'],a:['She got to the end of the numbers and had a small, tidy cry.','She does the sums on a piano now. They still come out right.'],act:['rain','dance']},
 umber:{q:5,n:'Umberto',r:'in line since spring',w:['02','012'],a:['"NEXT," he said. And he was.','He left without the form. He says he never needed one. He is right.'],act:['shout','fly']},
 ansel:{q:6,n:'Ansel',r:'who lights lamps nobody sees',w:['13','123'],a:['He lit one just for himself, and sat under it.','He sang while he worked. Three windows sang the chorus.'],act:['glow','shout']},
 posy:{q:6,n:'Posy',r:'who sits on the step and waits',w:['14','234'],a:['She pulled a face at the quiet house. She is sure it blinked.','She pushed an old piano down the hill to wake somebody. It nearly worked.'],act:['jump','fly']}
};
const PQ=q=>Object.keys(PEOPLE).filter(i=>PEOPLE[i].q===q);
// six large visitors. need: how much hum must be carried off before they can go. pat: how they move
const VISITORS=[
 {n:'Aunt Thunder',r:'came for tea and cannot stop rumbling',k:[2,0,2,3,2],pat:'aim',bye:'She drizzled politely, once, and went home by the roofs.'},
 {n:'The Whale',r:'took a wrong turn and is embarrassed',k:[3,1,3,4,3],pat:'mid',bye:'He sang the whole way out. The boats sang the low part.'},
 {n:'The Inspector of Schools',r:'is taller than the school',k:[0,2,0,1,0],pat:'feet',bye:'He gave the school a gold star. It is the size of a bus.'},
 {n:'Madame Chandelier',r:'will not come down until she is adored',k:[4,0,4,2,3],pat:'two',bye:'She took nineteen bows. The twentieth was for the bees.'},
 {n:'The Night Bus',r:'purrs too loudly to park',k:[1,4,1,2,1],pat:'most',bye:'It turned its lights down and purred off, carrying everybody\'s dreams.'},
 {n:'Form 900',r:'was filled in wrong and came to complain',k:[0,3,0,4,2],pat:'most',bye:'It folded itself into a very large bird. Granted.'}
];
// the bees. t: what she does, b: her bad habit. "a handful" is the word that sets others off
const BEES={
 maud:{n:'Maud',t:'Throws in a handful when you land somewhere new.',b:'Small pockets.',cap:-2},
 nell:{n:'Nell',t:'The longer you stay, the faster it goes.',b:'Hates to leave. A bit slower.',spd:-.07},
 gus:{n:'Gus',t:'Carries nearly half as much again.',b:'Flies like a sofa.',spd:-.09,capx:.42},
 olive:{n:'Olive',t:'After every handful, throws half a handful more.',b:'Eats one drop in fourteen.',eat:1},
 fern:{n:'Fern',t:'Everybody flies much faster.',b:'Never brings a bag.',spd:.3,cap:-3},
 percy:{n:'Percy',t:'Throws in a big handful when a moment comes while you are there.',b:'Sleeps for the first ten seconds.',late:10},
 basil:{n:'Basil',t:'A full load is half as big again when it gets home.',b:'Gets grand about it. A bit slower.',spd:-.05},
 ziggy:{n:'Ziggy',t:'Land on a different kind and the next eight drops count twice.',b:'Slower after six seconds in one place.'},
 rex:{n:'Rex',t:'The wasp drops a handful and runs.',b:'Picks fights: the wasp follows you.',lure:1},
 winnie:{n:'Winnie',t:'Every handful makes the moment last longer.',b:'Small pockets.',cap:-3},
 dora:{n:'Dora',t:'Every tenth drop in one place is a handful.',b:'Counts out loud. Slower to take off.',spd:-.04},
 tully:{n:'Tully',t:'Every handful makes everybody quick for a moment.',b:'Eats one drop in fourteen.',eat:1},
 hattie:{n:'Hattie',t:'A heavy load does not slow you down, and everyone works a bit quicker.',b:'Late riser: the first ten seconds.',late:10},
 dew:{n:'Dew',t:'Rain fills the bags with sadness instead of washing them out.',b:'Cries at music. Small pockets.',cap:-2},
 kit:{n:'Kit',t:'Each different kind you carry makes gathering quicker.',b:'Loses the list. A bit slower.',spd:-.04},
 pru:{n:'Pru',t:'Bring home three kinds or more, and she adds a handful of the rarest.',b:'Small pockets.',cap:-2},
 olga:{n:'Olga',t:'When the bags are full, she throws half of the rest straight home.',b:'Bad aim. The other half is gone.'},
 flora:{n:'Flora',t:'A draft throws you a handful, and off you shoot.',b:'Light as a crumb: small pockets.',cap:-2},
 midge:{n:'Midge',t:'Any trouble at all starts a moment right where you are.',b:'Attracts the wasp.',lure:1},
 gil:{n:'Gilbert',t:'Hums along, so nothing rests after its moment and all goes a bit quicker.',b:'Off key for the first ten seconds.',late:10}
};
const HATCH=['nell','fern','gus','olive','percy','ziggy','basil','winnie','rex','dora','tully','hattie','kit','dew','flora','pru','olga','gil','midge'];
const CARDS=['W. Asp, Consultant','W. Asp, Nectar Solutions','W. Asp & Nobody','W. Asp, Life Coach','W. Asp. We should talk.','W. Asp, Picnic Manager','W. Asp, Jam (Retired)','W. Asp, Honey Law','W. Asp, Ideas','W. Asp, Friend of the Family','W. Asp, now also evenings','W. Asp. This is my last card.'];
const SEASONS=[{n:'Spring',k:4,say:'Silly things hum twice as well.'},{n:'Summer',k:2,say:'Loud things hum twice as well.'},{n:'Autumn',k:3,say:'Sad things hum twice as well.'},{n:'Winter',k:1,say:'Warm things hum twice as well.'}];
// how much one cell of the comb holds, and how many cells there are, quarter by quarter
const MEASURE=[46,86,100,130,148,176,184],CELLS=[4,5,6,7,8,9,10],LEADS=[2,3,4,4,5,5,5],NEED=[320,520,680,960,1150,1350],HOUSE=110;
const HEX=[[0,0],[1,0],[0,1],[1,-1],[-1,1],[-1,0],[0,-1],[2,-1],[-1,2],[1,1]];// cells of the comb, in the order they are opened
const near=(a,b)=>{const x=HEX[a][0]-HEX[b][0],y=HEX[a][1]-HEX[b][1];return (Math.abs(x)+Math.abs(y)+Math.abs(x+y))===2};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const isN=(x,a,b)=>typeof x==='number'&&isFinite(x)&&x>=a&&x<=b;
const fresh=()=>({v:1,q:0,d:0,days:0,at:'fly',stock:[0,0,0,0,0],honey:{},jars:{},bees:['maud'],lead:['maud'],next:HATCH.slice(),brood:0,ppl:{},ask:null,vis:-1,house:null,dye:{},cards:0,comb:[],ate:'',done:false,place:0,free:0,gone:[],hints:{},mute:false,seed:1});
// make any stored thing into a book that can be played, or start afresh
function mend(o){const B=fresh();if(!o||typeof o!=='object'||o.v!==1)return B;
 const I=(k,a,b)=>{if(isN(o[k],a,b))B[k]=Math.floor(o[k])};
 I('q',0,6);I('d',0,1e6);I('days',0,1e6);I('brood',0,1e4);I('vis',-1,1e5);I('cards',0,1e6);I('place',0,6);I('free',0,1e6);I('seed',0,2**31);
 for(const k of['done','mute'])B[k]=o[k]===true;
 if(['fly','comb','rest'].includes(o.at))B.at=o.at;
 if(Array.isArray(o.stock))B.stock=B.stock.map((_,i)=>isN(o.stock[i],0,1e6)?o.stock[i]:0);
 const obj=k=>o[k]&&typeof o[k]==='object'?o[k]:{};
 for(const h in HONEY){if(isN(obj('honey')[h],1,1e6))B.honey[h]=Math.floor(o.honey[h]);if(isN(obj('jars')[h],1,99))B.jars[h]=Math.floor(o.jars[h])}
 for(const p in PEOPLE)if(isN(obj('ppl')[p],1,2))B.ppl[p]=Math.floor(o.ppl[p]);
 for(const t in THINGS)if(isN(obj('dye')[t],0,1))B.dye[t]=o.dye[t];
 for(const h in obj('hints'))if(/^[a-z]{1,12}$/.test(h))B.hints[h]=1;
 if(Array.isArray(o.bees)){B.bees=['maud',...HATCH].filter(b=>o.bees.includes(b)||b==='maud')}
 B.next=(Array.isArray(o.next)?o.next.filter((b,i,a)=>HATCH.includes(b)&&a.indexOf(b)===i):[]).filter(b=>!B.bees.includes(b));for(const b of HATCH)if(!B.bees.includes(b)&&!B.next.includes(b))B.next.push(b);
 B.lead=(Array.isArray(o.lead)?o.lead.filter((b,i,a)=>B.bees.includes(b)&&a.indexOf(b)===i):[]).slice(0,LEADS[B.done?6:B.q]);if(!B.lead.length)B.lead=['maud'];
 if(typeof o.ate==='string'&&HONEY[o.ate])B.ate=o.ate;
 if(Array.isArray(o.gone))B.gone=VISITORS.map((_,i)=>i).filter(i=>o.gone.includes(i));
 if(Array.isArray(o.house)&&o.house.length===5&&o.house.every(x=>isN(x,0,HOUSE)))B.house=o.house.slice();
 if(o.ask&&typeof o.ask==='object'){B.ask={};for(const p in PEOPLE)if(HONEY[o.ask[p]])B.ask[p]=o.ask[p]}
 if(Array.isArray(o.comb))B.comb=o.comb.slice(0,cells(B)).map(c=>isN(c,0,4)?Math.floor(c):-1);
 // what must be true wherever they are in the story
 for(const p in PEOPLE){if(B.done||PEOPLE[p].q<B.q)B.ppl[p]=2;else if(PEOPLE[p].q>B.q)delete B.ppl[p]}
 if(!B.done)for(let i=0;i<6;i++){const g=B.gone.includes(i);if(i<B.q&&!g)B.gone.push(i);if(i>=B.q&&g)B.gone.splice(B.gone.indexOf(i),1)}
 return B}
const cells=B=>B.done?10:B.q===0&&B.d<1?3:CELLS[B.q],measure=B=>B.days<2&&B.q===0&&B.d<1?30:MEASURE[B.done?6:B.q],leads=B=>LEADS[B.done?6:B.q],little=B=>9+3*(B.bees.length-1);
const quarter=B=>B.done?B.place:B.q;
// who is waiting, and for what
function waiting(B){if(B.done){return B.ask?Object.keys(B.ask).map(p=>({p,w:B.ask[p]})):[]}
 return PQ(B.q).filter((p,i)=>(B.ppl[p]||0)<2&&(B.q>0||B.d>0||i===0)).map(p=>({p,w:PEOPLE[p].w[B.ppl[p]||0]}))}
const kind=B=>B.done?'street':PQ(B.q).some(p=>(B.ppl[p]||0)<2)?'street':B.q<6?'visitor':'house';
function asks(B){const r=rng(B.seed*7+B.days*131+5),ps=PQ(B.place),hs=Object.keys(HONEY),fresh_=hs.filter(h=>!B.honey[h]);B.ask={};for(const p of ps){const l=fresh_.length&&r()<.6?fresh_:hs;B.ask[p]=l[Math.floor(r()*l.length)]}}
const season=B=>SEASONS[Math.floor(B.free/3)%4];
// ---- one day out ----
function start(B){const q=quarter(B),Q=QUARTERS[q],r=rng(B.seed*977+B.days*31+q),kd=kind(B),has={};for(const b of B.lead)has[b]=1;
 const nb=little(B),ate=[0,0,0,0,0];for(const c of B.ate)ate[+c]++;
 let cap=14+nb*.8,spd=1;for(const b of B.lead){cap+=(BEES[b].cap||0)*(1+q*.35);spd+=BEES[b].spd||0}
 if(has.gus)cap*=1.42;cap*=1+ate[1]*.18;spd*=1+ate[0]*.1;
 const S={q,kd,r,has,nb,ate,rule:kd==='visitor'?'':Q.rule,t:0,len:B.days===0?60:kd==='visitor'?110:105,T:0,x:0,v:0,tx:0,hold:false,load:[0,0,0,0,0],n:0,cap:Math.round(cap),spd,rate:(1.25+nb*.085),
  at:-1,stay:0,last:-1,lastk:-1,cnt:0,dbl:0,quick:0,part:0,home:[0,0,0,0,0],got:[0,0,0,0,0],out:false,dusk:false,over:false,won:false,ev:[],late:[],things:[],eat:0,trouble:0,sk:B.done?season(B).k:-1,
  dir:{tm:3,last:-1,next:[]},wake:0,hush:0,beam:0,beamTo:0,row:0,stats:{hand:0,bump:0,lost:0,trip:0}};
 if(kd==='visitor'){const V=VISITORS[q];V.k.forEach((k,i)=>S.things.push(mk('v'+i,k,(i<2?-1:1)*0+(i-2)*125+ (i-2>=0?210:-210)*0+0,150,1)));
  // the hive hangs in the middle; the visitor stands to one side of it so that every part is a flight away
  S.things.forEach((t,i)=>{t.x=t.x0=170+i*128});S.vis={i:q,left:B.vis>=0?B.vis:NEED[q],need:NEED[q],st:0,tm:7,hit:[],n:0}}
 else{const ids=Q.t,L=Math.floor(ids.length/2);ids.forEach((id,i)=>{const T=THINGS[id],x=i<L?-(L-i)*152+26:(i-L+1)*152-26;const on=q>0||B.done||B.d>0||id==='bell'||id==='soup';
   S.things.push(mk(id,T.k,x,T.h,on,T.boat))});
  if(kd==='house'||q===6&&!B.done||B.done&&q===6){const h=mk('house',-1,-1,120,1);h.x=h.x0=S.things[S.things.length-1].x+175;S.things.push(h);if(kd==='house'){S.house=(B.house||[0,0,0,0,0]).slice()}}}
 const hz=kd==='visitor'?[]:Q.haz;
 S.wasp=hz.includes('wasp')&&(q>0||B.d>0||B.done)?{i:-1,x:900,st:2,tm:9,to:pickw(S,-1),fx:900}:null;
 S.rain=hz.includes('rain')?{x:-900,w:170,d:1}:null;
 if(S.wasp&&S.rain)S.wasp.tm=26;
 S.wind=hz.includes('wind')&&(q!==2||B.d>0||B.done)?{x:0,w:300,st:0,tm:8,d:1}:null;if(S.wind)S.wind.x=S.things[S.r()<.5?1:S.things.length-2].x;
 if(S.rule==='wake')for(const t of S.things)if(t.k>=0)t.st=4;
 if(S.rule==='light'){S.beam=S.things[3].x;S.beamTo=3;S.dir.tm=2;S.dir.next=[3]}
 if(S.rule==='queue')while(S.dir.next.length<4)S.dir.next.push(pick(S));
 if(S.rule==='break')S.dir.tm=9;
 if(B.days===0){const b=S.things.find(t=>t.id==='bell');if(b){b.st=2;b.tm=9}}
 return S}
const mk=(id,k,x,h,on,boat)=>({id,k,x,x0:x,h,on:!!on,boat:!!boat,st:0,tm:0,ext:0,lit:0,done:0});// st: 0 murmurs, 1 is about to, 2 its moment, 3 rests, 4 asleep
function pick(S){const c=S.things.map((t,i)=>i).filter(i=>S.things[i].k>=0&&S.things[i].on&&i!==S.dir.last&&!S.dir.next.includes(i)&&(S.rule==='queue'||S.things[i].st===0));const l=c.length?c:S.things.map((t,i)=>i).filter(i=>S.things[i].k>=0&&S.things[i].on&&S.things[i].st!==2);const p=l.length?l[Math.floor(S.r()*l.length)]:0;S.dir.last=p;return p}
function pickw(S,not){const c=S.things.map((t,i)=>i).filter(i=>S.things[i].k>=0&&i!==not);if((S.has.rex||S.has.midge)&&S.at>=0&&S.r()<.75)return S.at;return c[Math.floor(S.r()*c.length)]}
const awake=(S,b)=>S.has[b]&&(!BEES[b].late||S.t>BEES[b].late);
function put(S,k,n){let g=0,home=0;for(let i=0;i<n;i++){if(S.eat&&++S.eatn%14===0)continue;if(S.n<S.cap){S.load[k]++;S.n++;g++;if(S.n===S.cap)S.ev.push({e:'full'})}else if(awake(S,'olga')&&(S.olg=(S.olg||0)+1)%2===0){S.home[k]++;home++}}
 S.got[k]+=g+home;if(home)S.ev.push({e:'fling',k,n:home,b:'olga'});if(S.vis&&!S.won){S.vis.left-=g+home;if(S.vis.left<=0){S.vis.left=0;S.won=true;S.len=Math.min(S.len,S.t+3.5);S.ev.push({e:'won'})}}return g}
function handful(S,k,n,b,echo){n=Math.max(1,Math.round(n*(1+S.q*.42)));S.stats.hand++;put(S,k,n);S.ev.push({e:'hand',k,n,b});
 if(!echo&&awake(S,'olive'))S.late.push({t:.32,f:'echo',k,n:n*.4/(1+S.q*.42)});
 if(awake(S,'winnie')&&S.at>=0){const t=S.things[S.at];if(t.st===2&&t.ext<6){t.tm+=1.2;t.ext+=1.2;S.ev.push({e:'talent',b:'winnie'})}}
 if(awake(S,'tully')){S.quick=1.6;S.ev.push({e:'talent',b:'tully'})}}
function moment(S,i,tm){const t=S.things[i];t.st=2;t.tm=tm*(1+S.ate[2]*.16);t.ext=0;t.done++;S.ev.push({e:'moment',i});if(S.at===i&&awake(S,'percy'))handful(S,t.k,13,'percy')}
function troubled(S){S.stats.bump++;if(awake(S,'midge')&&S.at>=0&&S.things[S.at].k>=0){S.ev.push({e:'talent',b:'midge'});moment(S,S.at,6)}}
function lose(S,n){let l=0;while(n-->0&&S.n>0){let k=0;for(let j=1;j<5;j++)if(S.load[j]>S.load[k])k=j;S.load[k]--;S.n--;l++}S.stats.lost+=l;return l}
function step(S){if(S.over)return;S.T+=DT;const at0=S.at;
 const rests=!S.hold&&Math.abs(S.x)<14&&S.n===0;S.rests=rests&&!S.dusk;
 if(S.rests)return void(S.v=0,S.x*=.9,S.at=-1);// home and untouched: the day waits
 S.t+=DT;S.eat=S.has.olive||S.has.tully?1:0;S.eatn=S.eatn||0;
 for(const l of S.late)l.t-=DT;for(const l of S.late.filter(l=>l.t<=0))handful(S,l.k,l.n,'olive',1);S.late=S.late.filter(l=>l.t>0);
 if(S.t>=S.len&&!S.dusk){S.dusk=true;S.ev.push({e:'dusk'})}
 // the street
 const D=S.dir,on=S.hush<=0;
 for(let i=0;i<S.things.length;i++){const t=S.things[i];if(t.k<0||!t.on)continue;if(t.boat)t.x=t.x0+Math.sin(S.t*.42+i*2)*48;
  if(S.vis&&S.q===1)t.x=t.x0+Math.sin(S.t*.5)*46;
  if(t.st===1||t.st===2||t.st===3){t.tm-=DT;if(t.tm<=0){if(t.st===1){if(on)moment(S,i,S.rule==='break'?6.5:S.rule==='light'?5:S.rule==='queue'?4:4.6);else t.st=0}
    else if(t.st===2){if(S.rule==='wake'){t.st=4;}else if(awake(S,'gil')){t.st=0}else{t.st=3;t.tm=S.rule==='break'?2:3.6}S.ev.push({e:'ends',i})}
    else t.st=S.rule==='wake'?4:0}}}
 if(S.hush>0){S.hush-=DT;if(S.hush<=0)S.ev.push({e:'hushed'})}
 else if(S.rule==='break'){D.tm-=DT;if(D.tm<=0){for(const t of S.things)if(t.k>=0){t.st=1;t.tm=1.8}S.ev.push({e:'break'});D.tm=18.5}}
 else if(S.rule==='light'){D.tm-=DT;if(D.tm<=0){const i=pick(S);S.beamTo=i;D.tm=6.6;S.things[i].st=1;S.things[i].tm=1.6;S.ev.push({e:'beam',i})}S.beam+=(S.things[S.beamTo].x-S.beam)*Math.min(1,DT*3)}
 else if(S.rule==='wake'){for(const w of(S.wave=S.wave||[])){w.t-=DT;if(w.t<=0){const t=S.things[w.i];if(t&&t.k>=0&&t.st===4){t.st=1;t.tm=1.1;S.ev.push({e:'stir',i:w.i})}w.i+=w.d;w.t=2.5;if(!S.things[w.i]||S.things[w.i].k<0)w.end=1}}S.wave=S.wave.filter(w=>!w.end)}
 else{D.tm-=DT;if(D.tm<=0){let i;if(S.rule==='queue'){i=D.next.shift();while(D.next.length<4)D.next.push(pick(S))}else i=pick(S);const t=S.things[i];if(t.st!==2){t.st=1;t.tm=S.vis?1.4:2;S.ev.push({e:'soon',i})}D.tm=S.vis?3.4:S.rule==='queue'?4.2:4.6}}
 // the swarm: it goes to the thumb like smoke, and leans to what hums close by
 let tx=S.hold&&!S.dusk?S.tx:0,best=-1,bd=56;if(S.hold&&!S.dusk)for(let i=0;i<S.things.length;i++){const t=S.things[i],d=Math.abs(t.x-tx);if(d<bd&&t.on){bd=d;best=i}}if(best>=0)tx=S.things[best].x;
 const W=S.wind;let push=0;if(W&&W.st===2&&Math.abs(S.x-W.x)<W.w/2){push=W.d;if(awake(S,'flora')){if(!W.used){W.used=1;const k=S.at>=0&&S.things[S.at].k>=0?S.things[S.at].k:4;handful(S,k,16,'flora');S.quick=2.2;troubled(S)}push=0}else if(!W.used){W.used=1;S.ev.push({e:'blown',d:W.d});troubled(S)}}
 const f=S.n/S.cap,slow=awake(S,'hattie')?0:f*.5;let sp=430*S.spd*(1-slow)*(S.quick>0?1.4:1);S.quick-=DT;if(S.dusk)sp=Math.max(sp,520);
 const dx=tx-S.x,want=Math.max(-sp,Math.min(sp,dx*5.5))+push*620;S.v+=(want-S.v)*Math.min(1,DT*(push?9:7.5));S.x+=S.v*DT;
 // settle
 let at=-1;if(best>=0&&!push&&Math.abs(S.things[best].x-S.x)<40&&Math.abs(S.v)<170)at=best;
 if(at!==S.at){S.at=at;S.stay=0;S.cnt=0;S.part=0;S.sting=0;if(at>=0){const t=S.things[at];S.ev.push({e:'land',i:at});if(t.k>=0){if(awake(S,'maud')&&at!==S.last&&t.st!==3&&t.st!==4)handful(S,t.k,4,'maud');if(awake(S,'ziggy')&&S.lastk>=0&&t.k!==S.lastk){S.dbl=Math.round(8*(1+S.q*.42));S.ev.push({e:'talent',b:'ziggy'})}S.last=at;S.lastk=t.k}}}
 if(at>=0){const t=S.things[at];S.stay+=DT;
  if(t.k<0)pour(S,t);
  else{if(S.rule==='wake'&&t.st===4&&S.stay>.9){moment(S,at,5);S.wave=(S.wave||[]).filter(w=>0);S.wave.push({i:at-1,d:-1,t:2},{i:at+1,d:1,t:2});S.wave=S.wave.filter(w=>S.things[w.i]&&S.things[w.i].k>=0);S.ev.push({e:'woken',i:at})}
   let m=[1,1.15,3.4,.22,0][t.st];if(S.hush>0)m=0;if(S.rule==='break'&&t.st<2)m=.55;if(S.rule==='light'&&t.st<2)m=.7;if(S.rule==='wake'&&t.st===2)m=3.9;if(S.vis&&t.st<2)m=.8;
   if(t.k===S.sk)m*=2;if(awake(S,'gil'))m*=1.25;if(awake(S,'hattie'))m*=1.15;if(awake(S,'nell'))m*=1+Math.min(2,S.stay*.32);if(awake(S,'ziggy')&&S.stay>6)m*=.75;if(awake(S,'kit')){let c=0;for(const l of S.load)if(l)c++;m*=1+Math.max(0,c-1)*.2}
   S.part+=S.rate*m*DT;while(S.part>=1){S.part--;let n=1;if(S.dbl>0){S.dbl--;n=2}if(S.ate[4]&&(S.sil=(S.sil||0)+1)%Math.round(9/S.ate[4])===0)n++;const g=put(S,t.k,n);S.ev.push({e:'drop',k:t.k,n:g,i:at,big:t.st===2});
    if(awake(S,'dora')&&++S.cnt%(10+S.q*3)===0)handful(S,t.k,5,'dora')}}}
 // home
 if(Math.abs(S.x)<30&&(!S.hold||Math.abs(S.tx)<40||S.dusk)&&S.n>0){const full=S.n>=S.cap*.92,ks=S.load.filter(x=>x>0).length;let x=0,xb='';
   if(full&&awake(S,'basil')){let k=0;for(let j=1;j<5;j++)if(S.load[j]>S.load[k])k=j;x=Math.round(S.n*.5);S.home[k]+=x;xb='basil'}
   if(ks>=3&&awake(S,'pru')){let k=-1;for(let j=0;j<5;j++)if(S.load[j]>0&&(k<0||S.load[j]<S.load[k]))k=j;const n=Math.round(17*(1+S.q*.42));S.home[k]+=n;S.ev.push({e:'talent',b:'pru'})}
   for(let j=0;j<5;j++)S.home[j]+=S.load[j];S.stats.trip++;S.ev.push({e:'home',load:S.load.slice(),n:S.n,full,x,b:xb});S.load=[0,0,0,0,0];S.n=0;S.last=-1}
 if(S.dusk&&S.n===0&&Math.abs(S.x)<30){S.over=true;S.ev.push({e:'over'});return}
 if(S.dusk)return;
 // trouble
 const R=S.rain;if(R){R.x+=R.d*34*DT;if(Math.abs(R.x)>1000){R.d*=-1}const under=Math.abs(S.x-R.x)<R.w/2&&Math.abs(S.v)<230;if(under){S.wet=(S.wet||0)+DT;if(S.wet>.35*(1+S.ate[3]*.8)){S.wet=0;
    if(awake(S,'dew')){const g=put(S,3,3+Math.round(S.q*1.1));S.ev.push({e:'drop',k:3,n:g,i:-1,b:'dew'});if(!R.met){R.met=1;troubled(S)}}else if(S.n>0){lose(S,1+Math.round(S.q*.6));S.ev.push({e:'wash'});if(!R.met){R.met=1;troubled(S)}}}}else if(Math.abs(S.x-R.x)>R.w)R.met=0}
 if(W){W.tm-=DT;if(W.tm<=0){W.st=(W.st+1)%3;W.tm=[8,1.3,1.5][W.st];if(W.st===0){W.x=S.things[Math.floor(S.r()*S.things.length)].x0;W.d=S.r()<.5?-1:1}if(W.st===1)S.ev.push({e:'draft'});if(W.st===2)W.used=0}}
 const P=S.wasp;if(P){P.tm-=DT;if(P.st===0){P.x=S.things[P.i].x;if(P.tm<=0){P.to=pickw(S,P.i);P.st=1;P.tm=1}}else if(P.st===1){P.x=S.things[P.i].x;if(P.tm<=0){P.fx=P.x;P.st=2;P.tm=1.3}}
   else if(P.st===2){if(P.tm<1.3){const u=1-Math.max(0,P.tm)/1.3;P.x=P.fx+(S.things[P.to].x-P.fx)*u*u*(3-2*u)}if(P.tm<=0){P.i=P.to;P.st=0;P.tm=S.has.rex||S.has.midge?3.5:5.5}}
   else if(P.tm<=0){P.st=2;P.tm=1.3;P.fx=S.x>0?-900:900;P.to=pickw(S,-1)}
   if(P.st<2&&S.at===P.i&&S.at>=0){S.sting=(S.sting||0)+DT;if(S.sting>.75){S.sting=0;const t=S.things[S.at];
      if(awake(S,'rex')){handful(S,t.k<0?0:t.k,20,'rex');S.ev.push({e:'shoo'});troubled(S);P.st=3;P.tm=8}
      else if(S.n>0){const l=lose(S,Math.min(Math.ceil(S.n*.3),9+S.q*5));S.ev.push({e:'sting',n:l});troubled(S);P.st=3;P.tm=10}}}else S.sting=0}
 if(S.rule==='hush'&&S.hush<=0){const heavy=S.n>S.cap*.68;S.wake=Math.max(0,Math.min(1,S.wake+(heavy&&Math.abs(S.x)>40?DT*.42:-DT*.7)));if(S.wake>=1){S.wake=0;S.hush=4.5;for(const t of S.things)if(t.st===2||t.st===1){t.st=3;t.tm=4.5}S.ev.push({e:'hush'});troubled(S)}}
 const V=S.vis;if(V&&!S.won){V.tm-=DT;if(V.tm<=0){if(V.st===0){V.st=1;V.tm=1.45;V.n++;const a=S.at>=0?S.at:Math.floor(S.r()*5),p=VISITORS[V.i].pat;
      V.hit=p==='aim'?[a]:p==='mid'?[1,2,3]:p==='feet'?(V.n%2?[0,1,2]:[2,3,4]):p==='two'?[a,(a+1+Math.floor(S.r()*4))%5]:[0,1,2,3,4].filter(i=>i!==((a+(S.r()<.5?1:4))%5));S.ev.push({e:'tell'})}
     else if(V.st===1){V.st=2;V.tm=.5;S.ev.push({e:'strike',hit:V.hit});if(V.hit.some(i=>Math.abs(S.things[i].x-S.x)<58)){const l=lose(S,Math.ceil(S.n*.35));S.ev.push({e:'bump',n:l});troubled(S);S.v=(S.x>S.things[2].x?1:-1)*700}}
     else{V.st=0;V.tm=V.i>3?3.6:4.6}}}}
function pour(S,t){if(!S.house){if(S.stay>1.2&&!S.shy){S.shy=1;S.ev.push({e:'nothing'})}return}
 S.part+=S.rate*3.2*DT;while(S.part>=1){S.part--;let k=-1;for(let j=0;j<5;j++)if(S.load[j]>0&&S.house[j]<HOUSE&&(k<0||S.house[j]<S.house[k]))k=j;if(k<0){S.part=0;break}S.load[k]--;S.n--;S.house[k]++;S.ev.push({e:'pour',k,full:S.house[k]===HOUSE});
  if(S.house.every(x=>x>=HOUSE)&&!S.won){S.won=true;S.len=S.t+3;S.ev.push({e:'won'})}}}
// what the day left behind goes into the book
function settle(B,S){for(let i=0;i<5;i++)B.stock[i]=Math.min(9999,B.stock[i]+S.home[i]);B.ate='';for(const t of S.things)if(THINGS[t.id]&&t.on)B.dye[t.id]=Math.max(B.dye[t.id]||0,Math.min(1,t.lit));
 if(S.vis){B.vis=S.won?0:S.vis.left}if(S.house){B.house=S.house.slice();if(S.won)B.house=[HOUSE,HOUSE,HOUSE,HOUSE,HOUSE]}
 B.comb=Array(cells(B)).fill(-1);B.days++;if(B.done)B.free++;B.at='comb'}
// ---- the comb ----
const left=(B,k)=>Math.floor((B.stock[k]+1e-6)/measure(B))-B.comb.filter(c=>c===k).length;
function jars(comb){const o=[];for(let i=0;i<comb.length;i++)if(comb[i]>=0)for(let j=i+1;j<comb.length;j++)if(comb[j]>=0&&near(i,j)){o.push({h:[comb[i],comb[j]].sort().join(''),c:[i,j]});
  for(let k=j+1;k<comb.length;k++)if(comb[k]>=0&&near(i,k)&&near(j,k)){const s=new Set([comb[i],comb[j],comb[k]]);if(s.size===3)o.push({h:[...s].sort().join(''),c:[i,j,k]})}}return o}
// fill the jars and hand them round. Gives back what happened, in order
function serve(B){const J=jars(B.comb),out={given:[],made:J.length,fresh:[]};const used=new Set(J.flatMap(j=>j.c));B.comb.forEach((c,i)=>{if(used.has(i))B.stock[c]-=measure(B)});// a hum with no neighbour stays in store
 for(const j of J){if(!B.honey[j.h])out.fresh.push(j.h);B.honey[j.h]=(B.honey[j.h]||0)+1}
 const pool=J.map(j=>j.h);for(const w of waiting(B)){const i=pool.indexOf(w.w);if(i>=0){pool.splice(i,1);const st=B.done?-1:(B.ppl[w.p]||0);if(!B.done)B.ppl[w.p]=st+1;else delete B.ask[w.p];out.given.push({p:w.p,h:w.w,st})}}
 for(const h of pool)B.jars[h]=Math.min(9,(B.jars[h]||0)+1);
 B.brood+=J.length+out.fresh.length;B.comb=[];B.at='rest';B.d++;
 if(!B.done){if(B.q<6&&B.vis===0){B.gone.push(B.q);out.bye=B.q;B.q++;B.d=0;B.vis=-1}else if(B.house&&B.house.every(x=>x>=HOUSE)){B.done=true;B.place=0;B.free=0;out.end=true;asks(B)}}
 else if(!Object.keys(B.ask||{}).length||B.d%2===0)asks(B);
 return out}
const brood=B=>4+Math.floor((B.bees.length-1)*.55);
const offer=B=>B.next.slice(0,2),ripe=B=>B.next.length>0&&B.brood>=brood(B);
function hatch(B,id){if(!ripe(B)||!offer(B).includes(id))return false;B.brood-=brood(B);const o=offer(B).find(x=>x!==id);B.next=B.next.filter(x=>x!==id&&x!==o);if(o)B.next.splice(Math.min(3,B.next.length),0,o);B.bees.push(id);if(B.lead.length<leads(B))B.lead.push(id);return true}
function lead(B,id){const i=B.lead.indexOf(id);if(i>=0){if(B.lead.length>1)B.lead.splice(i,1);else return false}else{if(B.lead.length>=leads(B))B.lead.shift();B.lead.push(id)}return true}
function eat(B,h){if(B.ate===h){B.jars[h]=(B.jars[h]||0)+1;B.ate='';return}if(!(B.jars[h]>0))return;if(B.ate)B.jars[B.ate]=(B.jars[B.ate]||0)+1;B.jars[h]--;if(!B.jars[h])delete B.jars[h];B.ate=h}
/* END SIM */
// ---- wax and dye: how everything is drawn. g is the canvas being drawn on, DYED says whether the colours have reached it yet
const TAU=Math.PI*2,C={i0:'#0e1836',i1:'#1b2f60',i2:'#2f4f8c',i3:'#7f9cc4',w:'#f4e4bf',g:'#e3a02c',y:'#f3c75a',o:'#cc6a2b',m:'#8c2a2a',r:'#c8452f',t:'#2b7d78',l:'#63b5a4',p:'#63335e',n:'#573021',e:'#83a35c',k:'#df86a4',x:'#141014',
 s1:'#f0c39a',s2:'#c98a5b',s3:'#8a5434',s4:'#5e3826',f:'#cdbb95'};
const KC=['#5cc9b4','#f2a92f','#dd4a30','#76a5ec','#ea8fb9'],KD=['#1c5f5a','#8a4d10','#7a1f1b','#27468c','#7d3560'];
let g=null,DYED=true,PX=2;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hexrgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixc=(a,b,t)=>{const x=hexrgb(a),y=hexrgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const RAMP={};// before the bees come, every colour is one dip of indigo
const col=c=>{c=C[c]||c;if(DYED||c[0]!=='#')return c;if(RAMP[c])return RAMP[c];const [r,v,b]=hexrgb(c),l=(r*.35+v*.5+b*.15)/255;return RAMP[c]=l<.5?mixc('#101b3c','#2a4478',l*2):mixc('#2a4478','#a9bbd2',(l-.5)*1.7>1?1:(l-.5)*1.7)};
const wax=()=>DYED?C.w:'#b9c7d8';
let LW=2.3,sd=7;const jr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5};
// a closed smooth shape through points, filled with dye and edged with a line of wax
function path(p,close=true,j=0){g.beginPath();const n=p.length/2,X=i=>p[(i%n)*2]+(j?jr()*j:0),Y=i=>p[(i%n)*2+1]+(j?jr()*j:0);
 if(close){g.moveTo((p[0]+p[2])/2,(p[1]+p[3])/2);for(let i=1;i<=n;i++){const a=i%n,b=(i+1)%n;g.quadraticCurveTo(X(a),Y(a),(p[a*2]+p[b*2])/2,(p[a*2+1]+p[b*2+1])/2)}g.closePath()}
 else{g.moveTo(p[0],p[1]);for(let i=1;i<n-1;i++)g.quadraticCurveTo(p[i*2],p[i*2+1],(p[i*2]+p[i*2+2])/2,(p[i*2+1]+p[i*2+3])/2);g.lineTo(p[n*2-2],p[n*2-1])}}
function ink(f,pt,lw){if(f){g.fillStyle=col(f);g.fill()}if(pt!=null){g.save();g.clip();pattern(pt);g.restore()}if(lw!==0){g.lineWidth=lw||LW;g.strokeStyle=wax();g.lineJoin='round';g.stroke()}}
const sh=(p,f,pt,lw)=>{path(p);ink(f,pt,lw)};
const poly=(p,f,pt,lw)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](p[i]+jr()*1.6,p[i+1]+jr()*1.6);g.closePath();ink(f,pt,lw)};
const bx=(x,y,w,h,f,pt,lw)=>poly([x,y,x+w,y,x+w,y+h,x,y+h],f,pt,lw);
const rr=(x,y,w,h,r,f,pt,lw)=>{g.beginPath();g.roundRect(x,y,w,h,r);ink(f,pt,lw)};
const el=(x,y,a,b,f,pt,lw,ro)=>{g.beginPath();g.ellipse(x,y,a,b,ro||0,0,TAU);ink(f,pt,lw)};
const ln=(p,w,c)=>{path(p,false);g.lineWidth=w||LW;g.strokeStyle=c?col(c):wax();g.lineCap='round';g.lineJoin='round';g.stroke()};
const limb=(p,w,c)=>{ln(p,w+LW*1.7);ln(p,w,c)};
const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c?col(c):wax();g.fill()};
const dots=(x,y,dx,dy,n,r,c)=>{for(let i=0;i<n;i++)dot(x+dx*i,y+dy*i,r||1.7,c)};
const ring=(x,y,r,n,s,c)=>{for(let i=0;i<n;i++)dot(x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r,s||1.6,c)};
// repeating cloth patterns, drawn once each and then used as a stamp
const TILE={};function pattern(n){const key=n+'|'+DYED+'|'+PX;let t=TILE[key];if(!t){const s=[16,22,26,20,18,30,14,24,20][n],c=cv(s*PX,s*PX),k=c.getContext('2d'),G=g;g=k;k.scale(PX,PX);k.strokeStyle=k.fillStyle=wax();k.lineWidth=1.3;k.lineCap='round';k.globalAlpha=.62;const h=s/2;
  if(n===0){dot(4,4,1.6);dot(12,12,1.6);dot(12,4,.8);dot(4,12,.8)}
  if(n===1)for(const o of[-22,0,22]){k.beginPath();k.moveTo(o-2,24);k.bezierCurveTo(o+12,18,o+8,6,o+24,-2);k.stroke();dot(o+16,14,1.4);dot(o+5,8,1)}
  if(n===2)for(const [x,y] of[[0,0],[26,0],[0,26],[26,26]]){for(let a=0;a<4;a++){k.beginPath();k.ellipse(x+Math.cos(a*TAU/4+TAU/8)*8.6,y+Math.sin(a*TAU/4+TAU/8)*8.6,7,4,a*TAU/4+TAU/8,0,TAU);k.stroke()}}if(n===2)dot(13,13,1.6);
  if(n===3)for(const [x,y] of[[0,0],[20,0],[10,10],[0,20],[20,20]]){k.beginPath();k.arc(x,y,9,0,Math.PI);k.stroke();dot(x,y+4,1.2)}
  if(n===4){k.beginPath();k.moveTo(0,0);k.lineTo(18,18);k.moveTo(18,0);k.lineTo(0,18);k.stroke();dot(9,1,1.2);dot(9,17,1.2);dot(1,9,1.2);dot(17,9,1.2)}
  if(n===5){for(const [x,y,r] of[[8,9,.5],[23,24,2.4]]){k.save();k.translate(x,y);k.rotate(r);k.beginPath();k.moveTo(-7,0);k.quadraticCurveTo(0,-6,7,0);k.quadraticCurveTo(0,6,-7,0);k.moveTo(-9,0);k.lineTo(4,0);k.stroke();k.restore()}dot(23,8,1.5);dot(8,24,1.5)}
  if(n===6){k.beginPath();k.moveTo(3.5,0);k.lineTo(3.5,14);k.stroke();dot(10.5,3.5,1.2);dot(10.5,10.5,1.2)}
  if(n===7){for(const y of[5,17]){k.beginPath();k.moveTo(-2,y);k.bezierCurveTo(6,y-9,10,y+8,14,y);k.bezierCurveTo(18,y-6,22,y+3,26,y);k.stroke()}dot(12,11,1)}
  if(n===8){k.beginPath();k.moveTo(0,.5);k.lineTo(20,.5);k.moveTo(0,10);k.lineTo(20,10);k.moveTo(5,0);k.lineTo(5,10);k.moveTo(15,10);k.lineTo(15,20);k.stroke()}
  g=G;t=TILE[key]=c}
 const p=g.createPattern(t,'repeat');p.setTransform(new DOMMatrix().scale(1/PX));g.fillStyle=p;g.fillRect(-3000,-3000,6000,6000)}
// the fine cracks that dye finds in the wax
function crackle(c,w,h,n,a=.3){const k=c.getContext('2d');k.save();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-atop';k.lineCap='round';for(let i=0;i<n;i++){let x=(jr()+.5)*w,y=(jr()+.5)*h,d=(jr()+.5)*TAU;const pale=i%4===0;k.strokeStyle=pale?C.w:'#0b1230';k.globalAlpha=pale?a*.42:a;k.lineWidth=(.5+(jr()+.5)*.8)*PX*.62;k.beginPath();k.moveTo(x,y);for(let j=0,m=4+Math.floor((jr()+.5)*9);j<m;j++){d+=jr()*1.1;const l=(8+(jr()+.5)*20)*PX;x+=Math.cos(d)*l;y+=Math.sin(d)*l;k.lineTo(x,y);if(jr()>.32){k.lineTo(x+Math.cos(d+1.2)*l*.6,y+Math.sin(d+1.2)*l*.6);k.moveTo(x,y)}}k.stroke()}k.restore()}
// a face. m: 0 calm, 1 full voice, 2 asleep, 3 glad, 4 worried
function face(x,y,s,m=0,ck){const e=s*.34,d='#17101a';g.lineCap='round';
 if(m===2||m===3||m===1){g.strokeStyle=d;g.lineWidth=s*.11;for(const q of[-1,1]){g.beginPath();if(m===2)g.arc(x+q*e,y-s*.1,s*.13,.2,Math.PI-.2);else g.arc(x+q*e,y,s*.14,Math.PI+.2,-.2);g.stroke()}}
 else for(const q of[-1,1]){dot(x+q*e,y-s*.04,s*.15,'#fff6df');g.beginPath();g.arc(x+q*e+s*.02,y-s*.02,s*.09,0,TAU);g.fillStyle=d;g.fill();if(m===4){g.strokeStyle=d;g.lineWidth=s*.07;g.beginPath();g.moveTo(x+q*e-q*s*.13,y-s*.32);g.lineTo(x+q*e+q*s*.13,y-s*.22);g.stroke()}}
 if(ck!==0){g.globalAlpha=.55;dot(x-s*.58,y+s*.22,s*.13,ck||'#d9583f');dot(x+s*.58,y+s*.22,s*.13,ck||'#d9583f');g.globalAlpha=1}
 g.strokeStyle=d;g.fillStyle='#5d1420';g.lineWidth=s*.09;g.beginPath();
 if(m===1){g.ellipse(x,y+s*.38,s*.19,s*.27,0,0,TAU);g.fill();g.fillStyle='#e8806f';g.beginPath();g.ellipse(x,y+s*.54,s*.12,s*.08,0,0,TAU);g.fill()}
 else if(m===3){g.arc(x,y+s*.22,s*.24,.1,Math.PI-.1);g.closePath();g.fill()}else if(m===4){g.arc(x,y+s*.5,s*.15,Math.PI+.4,-.4);g.stroke()}else{g.arc(x,y+s*.22,s*.15,.3,Math.PI-.3);g.stroke()}}
// a person: a bell of patterned cloth, a round head, two long arms. o.a and o.b are where the hands go
function person(o){const w=o.w||44,H=o.H||104,hy=-H,sk=o.s||'s2',lean=o.lean||0,hw=o.hr||17,sx=lean*.5;
 if(o.back)o.back();
 if(o.seat!==1){for(const q of[-1,1]){const st=o.step?o.step*q*8:0;sh([q*9-8+st,-3,q*9+q*5+st,-9,q*9+12+st,0,q*9-8+st,1],'n')}}
 const sho=hy+hw*1.55;const A=[o.a||[-w*.62,sho+44],o.b||[w*.62,sho+44]];
 const arm=(q,h)=>{const x0=q*13+sx,y0=sho+9,ex=(x0+h[0])/2+q*9,ey=(y0+h[1])/2+7;limb([x0,y0,ex,ey,h[0],h[1]],10,o.c);el(h[0],h[1],5.4,5.4,sk)};
 if(o.behind)arm(-1,A[0]);
 sh([sx-9,sho-6,sx+9,sho-6,sx+19,sho+7,w*.42,-H*.36,w*.62,-6,0,-1,-w*.62,-6,-w*.42,-H*.36,sx-19,sho+7],o.c,o.p==null?1:o.p);
 if(o.ap){sh([sx-10,sho+12,sx+10,sho+12,w*.34,-14,0,-9,-w*.34,-14],o.ap,0)}
 if(o.belt)ln([-w*.4,-H*.4,0,-H*.36,w*.4,-H*.4],4,o.belt);
 const hx=lean;if(o.hairb)o.hairb(hx,hy);
 el(hx,hy,hw,hw*1.06,sk);el(hx-hw,hy+2,3.6,4.6,sk);el(hx+hw,hy+2,3.6,4.6,sk);
 const hc=o.hc||'n';
 if(o.h==='bun'){el(hx,hy-hw*1.25,9,8,hc);sh([hx-hw-1,hy-1,hx-hw,hy-hw,hx,hy-hw*1.4,hx+hw,hy-hw,hx+hw+1,hy-1,hx+7,hy-hw*.55,hx-7,hy-hw*.55],hc)}
 if(o.h==='short')sh([hx-hw-2,hy+1,hx-hw,hy-hw*1.1,hx,hy-hw*1.35,hx+hw,hy-hw*1.1,hx+hw+2,hy+1,hx+9,hy-hw*.5,hx-4,hy-hw*.75],hc);
 if(o.h==='curls')for(let i=0;i<9;i++){const a=Math.PI+(i-.5)/8*Math.PI*1.05;el(hx+Math.cos(a)*hw*1.05,hy-3+Math.sin(a)*hw*1.05,7,7,hc,null,1.6)}
 if(o.h==='bald'){ln([hx-hw,hy-4,hx-hw-3,hy+6],4,hc);ln([hx+hw,hy-4,hx+hw+3,hy+6],4,hc)}
 if(o.h==='plaits'){for(const q of[-1,1]){for(let i=0;i<3;i++)el(hx+q*(hw+3+i*2),hy+6+i*9,5.5,5.5,hc,null,1.6);dot(hx+q*(hw+9),hy+34,3,'r')}sh([hx-hw-1,hy,hx-hw,hy-hw,hx,hy-hw*1.4,hx+hw,hy-hw,hx+hw+1,hy,hx,hy-hw*.5],hc)}
 if(o.h==='long')sh([hx-hw-1,hy,hx-hw,hy-hw,hx,hy-hw*1.4,hx+hw,hy-hw,hx+hw+1,hy,hx+5,hy-hw*.6],hc);
 face(hx,hy+1,hw*.92,o.m||0);
 if(o.beard)sh([hx-hw+2,hy+5,hx-6,hy+9,hx+6,hy+9,hx+hw-2,hy+5,hx+9,hy+hw+10,hx-9,hy+hw+10],o.beard);
 if(o.glass){g.strokeStyle='#17101a';g.lineWidth=1.6;for(const q of[-1,1]){g.beginPath();g.arc(hx+q*5.6,hy,5,0,TAU);g.stroke()}}
 const T=o.hat,ty=hy-hw*.72;
 if(T==='cap'){sh([hx-hw-1,ty+1,hx-hw,ty-12,hx,ty-17,hx+hw,ty-12,hx+hw+1,ty+1],o.hcol||'i2',0);sh([hx-3,ty-3,hx+hw+9,ty,hx+hw+7,ty+5,hx,ty+4],o.hcol||'i2')}
 if(T==='bowler'){sh([hx-13,ty,hx-13,ty-17,hx,ty-22,hx+13,ty-17,hx+13,ty],'x');sh([hx-22,ty-1,hx,ty+4,hx+22,ty-1,hx,ty-5],'x')}
 if(T==='chef'){for(const q of[-9,0,9])el(hx+q,ty-15,9,10,'w',null,1.6);bx(hx-13,ty-11,26,13,'w')}
 if(T==='sailor'){sh([hx-21,ty-6,hx-12,ty-17,hx+12,ty-17,hx+21,ty-6,hx,ty-1],'w');bx(hx-14,ty-7,28,7,'i2')}
 if(T==='wool'){sh([hx-hw-1,ty+3,hx-13,ty-15,hx,ty-22,hx+13,ty-15,hx+hw+1,ty+3],o.hcol||'r',4);el(hx,ty-22,6,6,'y')}
 if(T==='nurse'){bx(hx-12,ty-13,24,13,'w');ln([hx-4,ty-7,hx+4,ty-7],2.4,'r');ln([hx,ty-11,hx,ty-3],2.4,'r')}
 if(T==='tall'){bx(hx-12,ty-30,24,31,'p',6);sh([hx-20,ty,hx,ty+4,hx+20,ty,hx,ty-4],'p')}
 if(T==='horse'){ln([hx,ty,hx-14,ty+10,hx-24,ty+34],7,'n')}
 if(!o.behind)arm(-1,A[0]);arm(1,A[1]);if(o.front)o.front(hx,hy,A)}
// signs for the five kinds, the same everywhere: a star, a sun, a burst, a drop, a curl
function sign(k,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c||C.w;g.strokeStyle=c||C.w;g.lineWidth=s*.24;g.lineCap=g.lineJoin='round';g.beginPath();
 if(k===0){for(let i=0;i<8;i++){const a=i/8*TAU-TAU/4,r=i%2?s*.34:s;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()}
 if(k===1){g.arc(0,0,s*.5,0,TAU);g.fill();for(let i=0;i<8;i++)dot(Math.cos(i/8*TAU)*s*.86,Math.sin(i/8*TAU)*s*.86,s*.13,c||C.w)}
 if(k===2){for(let i=0;i<6;i++){const a=i/6*TAU;g.moveTo(Math.cos(a)*s*.42,Math.sin(a)*s*.42);g.lineTo(Math.cos(a)*s*.92,Math.sin(a)*s*.92)}g.stroke();g.beginPath();g.arc(0,0,s*.22,0,TAU);g.fill()}
 if(k===3){g.moveTo(0,-s);g.bezierCurveTo(s*.3,-s*.4,s*.72,0,s*.62,s*.42);g.bezierCurveTo(s*.5,s*1.05,-s*.5,s*1.05,-s*.62,s*.42);g.bezierCurveTo(-s*.72,0,-s*.3,-s*.4,0,-s);g.fill()}
 if(k===4){for(let i=0;i<=26;i++){const a=i/26*TAU*1.7,r=s*(.1+i/26*.8);g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}
 g.restore()}
function hex(x,y,r,k,o={}){g.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+TAU/12;g[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();
 if(k>=0){if(o.fill!=null&&o.fill<1){g.fillStyle='#1a1024';g.fill();g.save();g.clip();g.fillStyle=KC[k];const h=r*2*o.fill;g.fillRect(x-r,y+r-h,r*2,h);g.fillStyle=KD[k];g.globalAlpha=.45;g.fillRect(x-r,y-r,r*2,r*2-h);g.restore()}else{g.fillStyle=KC[k];g.fill()}}else{g.fillStyle=o.bg||'rgba(20,10,20,.45)';g.fill()}
 g.lineWidth=o.lw||r*.13;g.strokeStyle=o.line||C.w;g.lineJoin='round';g.stroke();if(k>=0)sign(k,x,y,r*.46,o.fill!=null&&o.fill<1?C.w:KD[k])}
// a jar of honey: bands of what is in it
function jar(x,y,s,h){g.save();g.translate(x,y);g.scale(s,s);const ks=[...h].map(Number);rr(-13,-14,26,30,8,'#2a1420',null,0);g.save();g.beginPath();g.roundRect(-12,-9,24,24,7);g.clip();ks.forEach((k,i)=>{const n=ks.length,y0=-9+24/n*i;g.fillStyle=KC[k];g.beginPath();g.moveTo(-14,y0+2);g.bezierCurveTo(-5,y0-4,5,y0+6,14,y0+1);g.lineTo(14,18);g.lineTo(-14,18);g.fill()});g.globalAlpha=.5;dot(-7,-2,2,C.w);dot(-7,4,1.3,C.w);g.restore();g.beginPath();g.roundRect(-13,-14,26,30,8);g.strokeStyle=C.w;g.lineWidth=2;g.stroke();rr(-14,-20,28,8,3,'#c8452f',null,1.8);g.restore()}
// a bee. id: who she is (she wears something of her own), f: wings up or down
const WEAR={maud:['r','band'],nell:['t','scarf'],gus:['n','big'],olive:['e','bow'],fern:['l','goggle'],percy:['p','nightcap'],basil:['p','top'],ziggy:['k','zig'],rex:['r','patch'],winnie:['i3','scarf'],dora:['o','glass'],tully:['y','band'],hattie:['o','hat'],dew:['i2','drop'],kit:['g','list'],pru:['p','bow'],olga:['t','big'],flora:['k','flower'],midge:['r','zig'],gil:['m','note']};
function bee(x,y,s,f,id,m){g.save();g.translate(x,y);g.scale(s,s);const W=WEAR[id],big=W&&W[1]==='big',a=C.w;
 g.globalAlpha=.86;for(const q of[-1,1]){el(q*7-1,-9-(f?3:-1),5.2,f?9.5:7,'#dfe9f2',null,1.2,q*(f?.35:1))}g.globalAlpha=1;
 const bw=big?14:12,bh=big?11:9;el(0,0,bw,bh,W&&id==='gus'?'o':'y',null,1.6);g.save();g.beginPath();g.ellipse(0,0,bw-.6,bh-.6,0,0,TAU);g.clip();g.fillStyle='#2a1420';g.fillRect(-bw+3.4,-12,3.6,24);g.fillRect(-bw+10,-12,3.6,24);g.restore();
 if(W){const c=W[0];ln([5,-8,8,-14],1.3,'#2a1420');ln([9,-7,13,-12],1.3,'#2a1420');face(6.5,-.5,6.6,m||0,0);const w=W[1];
  if(w==='band')ln([1,-7,6,-9.5,12,-6],3,c);if(w==='scarf'){ln([0,7,6,9,11,6],3.6,c);ln([1,8,-3,13],3,c)}if(w==='bow'){sh([4,-9,-1,-14,-1,-7],c,null,1);sh([4,-9,9,-14,9,-7],c,null,1)}
  if(w==='goggle'||w==='glass'){g.lineWidth=1.4;g.strokeStyle=col(c);for(const q of[-1,1]){g.beginPath();g.arc(6.5+q*2.3,-.8,2.3,0,TAU);g.stroke()}}
  if(w==='nightcap'){sh([0,-6,6,-18,-7,-17,12,-6],c,null,1.2);dot(-7,-16,2)}if(w==='top'){bx(1,-18,9,10,c,null,1.2);ln([-2,-8,13,-8],2.4,c)}if(w==='hat'){sh([-3,-7,2,-14,10,-14,15,-7],c,null,1.2);dot(6,-14,2,'y')}
  if(w==='zig')ln([0,-8,2,-13,4,-9,7,-14,9,-9,12,-12],1.8,c);if(w==='patch'){el(8.8,-.8,2.6,2.6,'#17101a',null,0);ln([2,-7,12,2],1,'#17101a')}
  if(w==='drop'){g.save();g.translate(14,-8);sign(3,0,0,4,KC[3]);g.restore()}if(w==='flower'){for(let i=0;i<5;i++)dot(3+Math.cos(i/5*TAU)*3,-10+Math.sin(i/5*TAU)*3,2,c);dot(3,-10,1.6,'y')}
  if(w==='list'){bx(-16,1,7,10,'w',null,1);ln([-15,4,-11,4],.8,'n');ln([-15,7,-11,7],.8,'n')}if(w==='note'){ln([14,-14,14,-6],1.6,c);el(12.3,-5.5,2.4,1.8,c,null,0)}}
 g.restore()}
// the drawn hand that shows a move
function hand(x,y,s,down){g.save();g.translate(x,y);g.rotate(-.18);g.scale(s*(down?.94:1),s*(down?.94:1));sh([-7,2,-7,-4,-5,-6,-1,-6,2,-3,3,18,9,17,14,18,18,20,23,22,25,30,24,44,20,56,2,57,-6,46,-15,33,-13,28,-7,30],'#fff4dc',null,0);path([-7,2,-7,-4,-5,-6,-1,-6,2,-3,3,18,9,17,14,18,18,20,23,22,25,30,24,44,20,56,2,57,-6,46,-15,33,-13,28,-7,30]);g.strokeStyle='#2a1420';g.lineWidth=2.6;g.stroke();g.restore()}
// ---- the things that hum. m: 0 murmurs, 1 its moment, 2 rests. Drawn around their own feet, about 120 wide and 110 high
const table=(w=70,h=34,c='n')=>{for(const q of[-1,1])ln([q*w*.36,-h,q*w*.42,0],5,c);sh([-w*.56,-h-2,0,-h-6,w*.56,-h-2,w*.56,-h+6,0,-h+8,-w*.56,-h+6],c)};
const steam=(x,y,n,c)=>{for(let i=0;i<n;i++)ln([x+i*13-6*n,y,x+i*13-6*n-6,y-12,x+i*13-6*n+5,y-22,x+i*13-6*n-1,y-34],2.6,c||'w')};
const A={
 bell(m){bx(-34,-112,68,112,'m',8);rr(-20,-94,40,94,6,'t',5);dot(13,-44,3,'y');el(0,-70,17,17,'g');el(0,-70,11,11,m===1?'r':'w');face(0,-70,10,m===2?2:m);if(m===1){for(const q of[-1,1]){ln([q*24,-88,q*31,-94],3,'y');ln([q*27,-70,q*36,-70],3,'y');ln([q*24,-54,q*31,-48],3,'y')}}limb([44,-4,40,-40,m===1?20:31,m===1?-66:-58],8,'o');bx(-30,-4,60,8,'n')},
 soup(m){table(84,30);el(0,-36,34,7,'x');sh([-34,-72,34,-72,37,-52,28,-36,0,-33,-28,-36,-37,-52],'r',4);el(0,-72,34,8,'g');dots(-20,-73,13,0,4,3,'o');ln([-37,-58,-47,-60,-45,-50,-36,-50],4,'n');ln([37,-58,47,-60,45,-50,36,-50],4,'n');face(0,-54,15,m===2?2:m);if(m!==2)steam(6,-82,m===1?3:2);if(m===1){sh([-22,-88,0,-102,22,-88,0,-84],'r',4);dot(0,-104,4,'y')}},
 clar(m){person({c:'i2',p:7,s:'s3',h:'curls',hc:'x',m:m===1?1:m===2?2:0,H:86,seat:1,lean:m===1?-7:0,a:[-6,-40],b:[8,-28]});limb([-2,m===1?-66:-64,m===1?14:3,-38,m===1?28:8,-12],6,'x');dots(m===1?6:1,-52,m===1?6:2,10,4,1.6,'y');sh(m===1?[20,-16,36,-18,34,-2,24,2]:[2,-14,15,-14,17,0,1,0],'x');if(m===1){for(const q of[-1,1])ln([-7+q*7,-80,-9+q*13,-68,-8+q*13,-58],3,'i3')}},
 argue(m){table(46,34);for(const q of[-1,1]){g.save();g.translate(q*36,0);person({c:q<0?'o':'p',p:q<0?4:6,s:q<0?'s1':'s3',h:q<0?'bald':'bun',hc:q<0?'n':'x',H:88,w:36,m:m===1?1:m===2?2:4,lean:-q*(m===1?8:2),a:q<0?(m===1?[18,-74]:[-10,-30]):(m===1?[-34,-60]:[-22,-34]),b:q<0?(m===1?[32,-60]:[22,-34]):(m===1?[-18,-76]:[10,-30])});g.restore()}bx(-10,-42,20,6,'y');if(m===1){sh([-12,-108,0,-98,12,-108,8,-94,20,-88,6,-84,0,-72,-6,-84,-20,-88,-8,-94],'r');}},
 baker(m){rr(-50,-104,100,104,14,'o',8);bx(-10,-124,20,20,'m',8);sh([-38,-18,-38,-62,-20,-84,20,-84,38,-62,38,-18],'x');el(0,-14,34,8,'y',null,0);[[-22,-34],[0,-40],[22,-34]].forEach(([x,y],i)=>{const u=m===1?-6-(i%2)*7:0;sh([x-13,y+10+u,x-12,y-6+u,x,y-13+u,x+12,y-6+u,x+13,y+10+u,x,y+13+u],'g');face(x,y+u,9,m===2?2:m)});if(m===1)steam(0,-128,2);bx(-54,-4,108,9,'n')},
 goose(m){for(const q of[-6,8])ln([q,-16,q-2,0,q+7,0],4,'o');const j=m===1?-9:0;sh([-36,-34+j,-22,-54+j,8,-52+j,26,-36+j,20,-16+j,-8,-12+j,-28,-20+j],'w',3);limb([18,-42+j,30,-60+j,22,-80+j],11,'w');el(24,-86+j,11,10,'w');sh([33,-90+j,48,-86+j,33,m===1?-86+j:-81+j],'o');if(m===1)sh([33,-83+j,46,-74+j,32,-79+j],'o');if(m===2)ln([21,-88,27,-87],2,'#17101a');else dot(26,-89+j,2.4,'#17101a');sh([-26,-40+j,-6,-46+j,6,-32+j,-14,-24+j],'i3',5);ln([17,-66+j,30,-66+j],5,'r');if(m===1)ring(36,-104,8,6,1.8)},
 horn(m){bx(-9,-34,18,34,'i1');sh([-30,-62,6,-58,6,-30,-30,-26],'r',6);sh([6,-58,36,-78,42,-44,36,-12,6,-30],'g',0);el(39,-45,m===1?12:9,30,'x');face(-13,-45,13,m===2?2:m);if(m===1)for(const r of[1,2])ln([50+r*7,-72,57+r*9,-45,50+r*7,-18],3,'y')},
 putt(m){sh([-62,-28,62,-28,50,-4,0,2,-50,-4],'r',7);bx(-14,-58,42,30,'t',0);sh([-20,-60,34,-60,30,-68,-16,-68],'g');el(7,-44,9,9,'y');face(7,-44,8,m===2?2:m);limb([-34,-28,-34,-46],8,'x');const n=m===1?4:m===2?0:2;for(let i=0;i<n;i++)el(-36-i*9,-58-i*13,6+i*3,5+i*2.5,'w',null,1.8)},
 gull(m){bx(-5,-20,10,20,'n');sh([-26,-34,-8,-50,16,-46,22,-30,2,-19,-18,-22],'w');sh([-30,-36,-4,-44,8,-32,-12,-26],'i3',3);el(16,-54,12,11,'w');const o=m===1;sh([26,-60,o?44:42,-60,27,-53],'y');sh([25,-52,o?40:40,o?-40:-53,24,-48],'o');if(m===2)ln([14,-56,20,-55],2,'#17101a');else{dot(18,-57,2.4,'#17101a');ln([13,-63,21,-61],2,'#17101a')}if(o){sh([-10,-42,-34,-76,-2,-58],'w',3);ring(48,-68,7,5,1.7)}for(const q of[-2,6])ln([q,-22,q,-14],3,'o')},
 squeeze(m){const w=m===1?46:28;person({c:'e',p:2,s:'s1',h:'short',hc:'o',beard:'o',H:104,m:m===1?3:m===2?2:0,a:[-w,-52],b:[w,-52],front(){sh([-w+4,-66,w-4,-66,w-4,-36,-w+4,-36],'r');for(let i=1;i<7;i++)ln([-w+4+i*(w*2-8)/7,-64,-w+4+i*(w*2-8)/7,-38],1.6);bx(-w-4,-68,10,34,'x');bx(w-6,-68,10,34,'x');dots(-w+1,-60,0,8,4,1.5);dots(w-1,-60,0,8,4,1.5)}})},
 buoy(m){sh([-30,-14,30,-14,20,2,0,6,-20,2],'i1',7);sh([-20,-14,-9,-66,9,-66,20,-14],'r',0);bx(-13,-46,26,10,'w');face(0,-28,12,m===2?2:m===1?4:0);sh([-10,-68,0,-86,10,-68],'g');dot(0,-88,5,'y');if(m===1){for(const q of[-1,1])ln([q*7,-24,q*10,-14,q*9,-6],3,'i3');for(const q of[-1,1])ln([q*14,-94,q*22,-100],3,'y')}},
 nets(m){for(const q of[-1,1]){g.save();g.translate(q*34,0);person({c:q<0?'t':'k',p:q<0?3:5,s:q<0?'s2':'s1',h:'bun',hc:q<0?'x':'f',H:80,w:42,m:m===1?(q<0?1:3):m===2?2:0,lean:-q*(m===1?12:5),a:q<0?[-14,-24]:[-20,-26],b:q<0?[20,-26]:[14,-24],ap:'w'});g.restore()}g.save();sh([-34,-28,0,-20,34,-28,42,-4,0,3,-42,-4],'n');g.beginPath();g.rect(-40,-28,80,30);g.clip();for(let i=-5;i<6;i++){ln([i*12-10,-30,i*12+14,4],1.2);ln([i*12+14,-30,i*12-10,4],1.2)}g.restore()},
 sbell(m){for(const q of[-1,1])bx(q*32-5,-96,10,96,'n');sh([-46,-94,0,-122,46,-94],'m',3);g.save();g.translate(0,-88);g.rotate(m===1?.42:0);sh([-8,2,8,2,14,18,24,46,-24,46,-14,18],'g',0);dot(m===1?-9:0,51,7,'o');face(0,27,13,m===2?2:m);g.restore();ln([0,-40,m===1?-12:0,-20,0,-4],2.6,'w')},
 recor(m){for(let i=0;i<3;i++){g.save();g.translate((i-1)*32,i===1?-6:0);person({c:['t','r','g'][i],p:[0,4,3][i],s:['s1','s4','s2'][i],h:['short','curls','plaits'][i],hc:['o','x','n'][i],H:70,w:26,hr:13,m:m===2?2:m===1?3:0,a:[-3,-40],b:[3,-32]});const t=m===1?[-7,0,8][i]:0;limb([0,-60,t,-28],4,'w');dots(t*.4,-50,t*.2,6,3,1,'n');g.restore()}},
 giggle(m){table(100,54);bx(-40,-66,32,8,'r');bx(10,-70,26,12,'t',0);for(const q of[-1,1]){const x=q*19,j=m===1?q*3:0;sh([x-16,0,x-14,-22,x,-30,x+14,-22,x+16,0],q<0?'k':'i2',q<0?0:4);el(x+j,-32,13,13,q<0?'s1':'s3');sh([x-13+j,-33,x-11+j,-45,x+j,-49,x+11+j,-45,x+13+j,-33,x+j,-41],q<0?'o':'x');face(x+j,-30,11,m===1?3:m===2?2:0);if(m===1)limb([x+q*13,-10,x+q*15,-20,x+5*q,-22],5,q<0?'k':'i2')}},
 radi(m){for(let i=0;i<5;i++)rr(-46+i*18.4,-70,17,62,8,'o',null);rr(-50,-62,100,9,4,'m');rr(-50,-22,100,9,4,'m');for(const q of[-34,34])bx(q-4,-10,8,10,'n');face(0,-38,17,m===2?2:m);limb([50,-18,62,-18,62,0],5,'n');el(60,-22,6,6,'r');if(m!==2)steam(4,-74,m===1?4:2,'y')},
 sharp(m){table(74,32);bx(-20,-66,34,30,'t',0);el(-3,-51,11,11,'w');face(-3,-51,10,m===2?2:m);limb([14,-52,26,-52,26,m===1?-70:-38],5,'n');dot(26,m===1?-72:-36,5,'r');sh([-58,-56,-28,-56,-20,-51,-28,-46,-58,-46],'y',6);sh([-28,-56,-19,-51,-28,-46],'s1');if(m===1)for(let i=0;i<5;i++)ln([-8+i*7,-34,-4+i*7,-28,-10+i*7,-22],2.4,'y')},
 wheel(m){sh([-30,0,0,-10,30,0],'n');for(const q of[-1,1])ln([0,-46,q*26,-2],5,'n');el(0,-52,40,40,'i1');for(let i=0;i<10;i++){const a=i/10*TAU+(m===1?.3:0);ln([Math.cos(a)*30,-52+Math.sin(a)*30,Math.cos(a)*39,-52+Math.sin(a)*39],2)}el(0,-52,29,29,'i2',0);const y=m===2?-34:-40;el(-2,y,19,m===1?12:15,'o');el(-14,y-10,4,4,'o');el(6,y-13,5,5,'o');face(5,y-2,11,m===2?2:m===1?3:0);if(m===1){for(const q of[-1,0,1])ln([-24-q*3,y+q*7,-34-q*3,y+q*7],2.4,'y')}el(0,-52,40,40,null,null,3.4)},
 lunch(m){table(76,26);rr(-30,-66,60,38,8,'r',2);bx(-31,-50,62,6,'y');ln([-13,-66,-12,-78,12,-78,13,-66],4,'y');face(0,-40,13,m===2?2:m===1?4:0);if(m===1){sh([-12,-96,16,-100,18,-80,-9,-76],'w');ln([-6,-91,11,-93],1.6,'i2');ln([-5,-85,8,-87],1.6,'i2');for(const q of[-1,1])ln([q*8,-36,q*12,-28,q*11,-20],3,'i3')}else{el(20,-34,0,0)}},
 fiddle(m){person({c:'p',p:1,s:'s3',h:'bun',hc:'x',m:m===1?1:m===2?2:4,lean:-4,a:[-34,-62],b:[m===1?34:22,m===1?-78:-52],front(){g.save();g.translate(-20,-68);g.rotate(-.35);sh([-14,-8,-4,-6,6,-9,14,0,6,9,-4,6,-14,8,-19,0],'o');ln([10,0,-34,0],4,'n');ln([-14,-2,8,-2],1);ln([-14,2,8,2],1);g.restore();ln([m===1?34:22,m===1?-78:-52,-34,m===1?-66:-84],2.6,'w')}})},
 drum(m){for(const q of[-1,1])ln([q*22,-30,q*36,0],5,'n');el(0,-46,42,42,'r',1);el(0,-46,31,31,'w');face(0,-46,20,m===2?2:m);ring(0,-46,36.5,14,2,'y');const y=m===1?-46:-92;limb([58,-60,46,y+(m===1?-10:6),m===1?30:36,y],5,'n');el(m===1?28:34,y,9,8,'y');if(m===1)for(const a of[-2.4,-1.9,3.6])ln([Math.cos(a)*48,-46+Math.sin(a)*48,Math.cos(a)*60,-46+Math.sin(a)*60],3.4,'y')},
 snore(m){sh([-44,-80,44,-80,48,-20,44,0,-44,0,-48,-20],'m',2);g.save();g.translate(0,-2);person({c:'i1',p:0,s:'s1',h:'bald',hc:'f',H:78,w:46,seat:1,m:m===1?1:2,lean:9,a:[-12,-26],b:[12,-26]});g.restore();for(const q of[-1,1])rr(q*42-10,-40,20,40,7,'m',2);bx(-46,-13,92,14,'m',2);if(m!==2){g.strokeStyle=col('y');const n=m===1?3:1;for(let i=0;i<n;i++){const x=28+i*12,y=-94-i*15,s=5+i*2.5;ln([x-s,y-s,x+s,y-s],3,'y');ln([x+s,y-s,x-s,y+s],3,'y');ln([x-s,y+s,x+s,y+s],3,'y')}}},
 weep(m){person({c:'i3',p:3,s:'s2',h:'long',hc:'n',w:62,H:100,m:m===1?1:m===2?2:4,lean:m===1?-8:3,a:m===1?[-40,-96]:[-16,-62],b:m===1?[44,-88]:[12,-74],front(x,y){sh([x-12,y-17,x-6,y-28,x,y-20,x+6,y-28,x+12,y-17],'y');if(m!==2)for(const q of[-1,1])for(let i=0;i<(m===1?4:2);i++)dot(x+q*(9+i*3),y+8+i*9,2.6,'i2');if(m!==1)bx(8,-82,12,12,'w')}})},
 clap(m){sh([-46,-52,46,-52,40,0,-40,0],'m',1);sh([-52,-60,52,-60,48,-48,-48,-48],'g',0);const S=['s1','s3','s2','s4'];for(let i=0;i<4;i++){const x=-31+i*21,y=m===1?-86-(i%2)*8:m===2?-64:-72;for(const q of[-1,1])limb([x+q*4,-56,x+q*(m===1?2:6),y],7,S[i]);dot(x,y-3,2,'y')}bx(-52,-60,104,10,'g',0);if(m===1)ring(0,-116,12,7,2.4,'y')},
 corn(m){el(-24,-6,9,9,'x');el(24,-6,9,9,'x');bx(-32,-44,64,34,'r',6);bx(-28,-88,56,44,'i1');sh([-38,-86,0,-108,38,-86],'r',6);g.save();g.beginPath();g.rect(-26,-86,52,42);g.clip();for(let i=0;i<22;i++)el(-26+(i*17)%54,-48-Math.floor(i/6)*7-(m===1?(i*13)%26:0),5.6,5,'w',null,1);g.restore();face(0,-27,14,m===2?2:m===1?3:0);if(m===1)for(const [x,y] of[[-34,-112],[-10,-122],[16,-118],[38,-108]])el(x,y,6,5,'w',null,1.2)},
 lamp(m){limb([-34,0,-20,-18,-4,-24],5,'x');g.save();g.translate(0,-34);g.rotate(.5);bx(-20,-17,34,34,'x',0);sh([14,-20,30,-26,30,26,14,20],'i1');el(30,0,8,25,m===2?'n':'y');face(-3,0,13,m===2?2:m===1?3:0);g.restore();if(m===1)for(const a of[.1,.5,.9])ln([Math.cos(a)*48,-34+Math.sin(a)*48,Math.cos(a)*62,-34+Math.sin(a)*62],3,'y')},
 beep(m){limb([0,-34,0,0],6,'x');sh([-24,0,0,-9,24,0],'x');rr(-40,-98,80,64,10,'t',null);rr(-32,-90,64,34,5,'x');const s=m===1?15:m===2?1:7;ln([-28,-73,-14,-73],2.6,'l');poly([-14,-73,-8,-73-s,-1,-73+s,5,-73-s*.5,10,-73],null,null,0);g.strokeStyle=col('l');g.lineWidth=2.6;g.beginPath();g.moveTo(-14,-73);g.lineTo(-8,-73-s);g.lineTo(-1,-73+s);g.lineTo(5,-73-s*.6);g.lineTo(10,-73);g.lineTo(28,-73);g.stroke();for(const q of[-26,26])dot(q,-45,4,q<0?'r':'y');face(0,-45,12,m===2?2:m===1?3:0)},
 vend(m){rr(-36,-106,72,106,7,'r',0);rr(-28,-96,40,60,4,'i1');for(let r=0;r<3;r++)for(let c=0;c<3;c++)bx(-24+c*12,-91+r*19,8,13,['y','l','k','o','w'][(r*2+c)%5],null,1.2);dots(22,-88,0,9,4,2.6,'y');rr(-26,-28,44,16,4,'x');face(23,-42,0,0);el(23,-46,8.5,8.5,'w');face(23,-46,8,m===2?2:m===1?3:0,0);if(m===1){sh([-14,-34,-14,-16,2,-16,2,-34],'w');steam(-2,-38,2,'y')}},
 ward(m){rr(-58,-34,116,16,5,'w');for(const q of[-54,54])bx(q-4,-62,8,62,'i1');el(-32,-44,18,9,'w');g.save();g.translate(-30,-52);el(0,0,14,13,'s3');sh([-14,0,-13,-14,2,-20,14,-10,13,-4,0,-9],'i3',6);dot(18,-14,5);face(0,2,12,m===1?1:2);g.restore();const b=m===1?-68:m===2?-46:-54;sh([-14,-34,-8,b+6,16,b,46,b+10,52,-30,50,-10,-12,-10],'k',2);if(m!==2)for(let i=0;i<(m===1?3:2);i++){const x=-6+i*13,y=-84-i*11,s=5+i*2;ln([x-s,y-s,x+s,y-s],2.8,'y');ln([x+s,y-s,x-s,y+s],2.8,'y');ln([x-s,y+s,x+s,y+s],2.8,'y')}},
 lull(m){person({c:'p',p:5,s:'s2',h:'long',hc:'x',H:88,seat:1,m:m===1?1:m===2?2:3,lean:-6,a:[-10,-32],b:[16,-28],front(){sh([-18,-34,6,-46,24,-34,14,-20,-12,-20],'w',0);el(-10,-37,8,8,'s2');face(-10,-37,7,2);}});if(m===1){for(const [x,y] of[[26,-92],[40,-76]]){ln([x,y,x,y-15],2.6,'i3');el(x-3,y,4.6,3.6,'i3',null,1.2)}}},
 baby(m){for(const q of[-1,1])ln([q*32,-36,q*36,0],5,'n');sh([-42,-54,42,-54,34,-24,0,-18,-34,-24],'w',3);el(0,-60,15,15,'s3');dot(0,-76,3,'x');face(0,-59,14,m===2?2:m===1?1:3);if(m===1){for(const q of[-1,1]){limb([q*13,-48,q*26,-66],7,'s3');ln([q*24,-88,q*32,-98],3.4,'y')}ln([0,-86,0,-98],3.4,'y')}sh([-40,-50,0,-42,40,-50,34,-26,0,-20,-34,-26],'y',2)},
 urn(m){table(78,30);rr(-24,-88,48,54,14,'g',0);sh([-20,-86,0,-102,20,-86],'o');dot(0,-104,4,'r');ln([24,-50,36,-50,36,-42],5,'n');rr(29,-42,15,10,3,'w');face(0,-62,15,m===2?2:m);if(m!==2)steam(2,-106,m===1?3:1);for(const x of[-42,-32])rr(x,-42,9,8,2,'k')},
 calc(m){table(80,30);sh([-28,-80,28,-80,34,-36,-34,-36],'t');rr(-22,-76,44,12,3,'x');dots(-15,-70,10,0,4,m===1?3:2,'l');for(let r=0;r<2;r++)for(let c=0;c<5;c++)rr(-23+c*9.6,-60+r*7,7,5,2,m===1&&(r+c)%2?'y':'w',null,1);face(0,-41,0,0);el(0,-42,0,0);sh([-14,-80,-14,m===1?-112:-94,14,m===1?-110:-94,14,-80],'w');face(0,m===1?-97:-88,m===1?11:7,m===2?2:m,0);limb([34,-54,44,-58,44,m===1?-44:-74],4.5,'n');dot(44,m===1?-42:-77,5,'r')},
 stamp(m){table(84,30);bx(-34,-42,56,7,'w');const y=m===1?-46:-68;sh([-20,y,20,y,16,y-13,-16,y-13],'r');limb([0,y-13,0,y-24],9,'n');el(0,y-34,15,14,'n');face(0,y-34,13,m===2?2:m===1?1:4);limb([44,-34,36,y-44,14,y-38],8,'i1');if(m===1)for(const q of[-1,1]){ln([q*26,-50,q*36,-56],3.4,'y');ln([q*28,-42,q*40,-42],3.4,'y')}else ln([-26,-39,-6,-39],2.4,'r')},
 strip(m){for(const q of[-1,1])ln([q*34,-74,q*34,-44],3,'w');rr(-52,-46,104,18,7,m===2?'i1':'w',null);if(m!==2)rr(-46,-42,92,10,5,'i3');face(0,-38,0,0);for(const q of[-1,1])bx(q*52-4,-48,8,22,'x');face(0,-37,13,m===2?2:m===1?4:0,0);if(m===1)for(const x of[-34,-12,12,34])ln([x,-22,x-3,-13,x+3,-5],3,'i3')},
 radio(m){bx(-42,-52,84,52,'n',null);bx(-36,-24,72,18,'o');dot(0,-15,3,'y');bx(-36,-46,72,18,'x');sh([-40,-40,40,-40,44,-26,-44,-26],'o');const j=m===1?-12:0;rr(-28,-76+j,56,36,7,'t',null);el(-12,-58+j,12,12,'w',4);face(13,-60+j,12,m===2?2:m===1?3:0);ln([20,-76+j,32,-98+j],2.6,'y');if(m===1)for(const [x,y] of[[-30,-100],[-10,-112]]){ln([x,y,x,y-15],2.6,'y');el(x-4,y,5,4,'y',null,1.2)}},
 jam(m){rr(-40,-52,80,52,7,'f',null);rr(-32,-68,64,18,6,'i2');dots(20,-44,8,0,2,2.6,'r');sh([-26,-28,26,-28,24,-12,-24,-12],'x');for(let i=0;i<4;i++)sh([-22+i*12,-28,-16+i*12,-20,-10+i*12,-28],'w',null,1);for(const q of[-1,1])dot(q*11,-40,0);face(0,-47,14,m===2?2:m===1?3:0,0);const n=m===1?4:1;for(let i=0;i<n;i++){g.save();g.translate(-18+i*13,-74-(m===1?i%2*18:0));g.rotate((i-1.5)*.35);sh([-10,-14,-2,-10,10,-14,9,8,0,4,-9,8],'w');ln([-5,-6,5,-6],1.4,'i2');g.restore()}},
 staple(m){table(76,30);const a=m===1?-.08:-.42;sh([-38,-36,38,-36,38,-44,-38,-44],'x');g.save();g.translate(-32,-46);g.rotate(a);sh([-6,-8,20,-20,66,-14,72,-2,0,4],'r',null);face(44,-9,11,m===2?2:m===1?1:3,0);g.restore();if(m===1)for(const [x,y] of[[40,-72],[50,-60],[28,-80]])ln([x,y,x+7,y-3,x+10,y+3],2.6,'w')},
 cabin(m){rr(-28,-112,56,112,4,'i2',null);for(let i=0;i<3;i++){const o=i===0&&m===1?-7:0;rr(-23+o,-106+i*36,46,30,3,i===0?'i3':'i1',null,1.8);if(i)rr(-7,-90+i*36,14,5,2,'y',null,1)}face(m===1?-7:0,-92,14,m===2?2:m===1?4:0);if(m===1){for(let i=0;i<4;i++)bx(-24+i*10,-122+i%2*3,9,18,'w',null,1.3);for(const q of[-1,1])ln([-7+q*9,-88,-7+q*13,-78,-7+q*12,-70],3,'w')}},
 fridge(m){rr(-30,-108,60,108,10,'w',null);ln([-29,-70,29,-70],2.2,'i2');ln([20,-94,20,-80],4,'i2');ln([20,-58,20,-36],4,'i2');face(-3,-46,17,m===2?2:m===1?1:0);bx(-20,-98,13,11,'y',null,1.2);dot(-13,-98,2,'r');for(const q of[-20,20])bx(q-4,-2,8,5,'x');if(m===1)for(const q of[-1,1])ln([q*38,-88,q*44,-70,q*38,-52,q*44,-34],3,'g')},
 tap(m){bx(-26,-34,52,34,'i2',8);sh([-32,-44,32,-44,26,-30,-26,-30],'i3');limb([12,-44,12,-86,-10,-88,-10,-74],9,'g');rr(3,-100,18,10,4,'r');face(12,-68,0,0);el(12,-70,10,10,'g');face(12,-70,9,m===2?2:m===1?4:0,0);if(m!==2){for(let i=0;i<(m===1?3:1);i++){g.save();g.translate(-10,-63+i*0-(i*0));g.restore();sign(3,-10,-64+i*8,5,col('i3'))}}},
 shut(m){bx(-26,-80,52,72,'x');dot(-8,-44,3,'y');dot(8,-44,3,'y');g.save();g.translate(-26,0);sh([0,-80,m===1?-34:-22,-86,m===1?-34:-22,-4,0,-8],'t',6);g.restore();g.save();g.translate(26,0);g.rotate(m===1?.22:0);sh([0,-80,m===1?32:20,-84,m===1?32:20,-6,0,-8],'t',6);face(m===1?16:11,-46,m===1?12:9,m===2?2:m,0);g.restore();bx(-32,-8,64,8,'n');if(m===1)for(const y of[-94,-70,0])ln([56,y,68,y-5],3.4,'y')},
 chime(m){ln([0,-104,0,-84],3,'w');sh([-26,-84,0,-92,26,-84,20,-76,-20,-76],'o',0);for(let i=0;i<5;i++){const x=-18+i*9,s=m===1?(i-2)*3+5:0,l=[34,42,48,40,30][i];limb([x,-76,x+s,-76+l],4.5,i%2?'l':'y')}face(0,-84,0,0);el(m===1?6:0,-14,8,8,'r');face(m===1?6:0,-14,8,m===2?2:m===1?3:0,0)},
 cat(m){sh([-34,0,-38,-20,-22,-38,8,-40,26,-24,26,0],'x',null);limb([-32,-6,-52,-14,-50,m===1?-52:-30],8,'x');el(16,-46,17,15,'x');sh([4,-54,5,-72,14,-60],'x');sh([18,-61,28,-72,29,-53],'x');for(const q of[-1,1]){if(m===2||m===1){g.strokeStyle='#f3c75a';g.lineWidth=2.2;g.beginPath();g.arc(16+q*6,m===1?-45:-49,3.6,m===1?Math.PI+.2:.2,m===1?-.2:Math.PI-.2);g.stroke()}else{el(16+q*6,-48,3.6,4,'y',null,0);el(16+q*6,-48,1.2,3.4,'#17101a',null,0)}ln([16+q*8,-40,16+q*22,-42],1.2);}sh([13,-42,19,-42,16,-39],'k',null,0);if(m===1){ln([-20,-50,-14,-56,-8,-50,-2,-56],3,'k');el(0,0,0,0)}ln([2,-34,16,-31,28,-35],4,'r');dot(17,-30,3,'y')},
 phone(m){table(58,46,'n');sh([-24,-50,-18,-72,18,-72,24,-50],'r',null);el(0,-60,10,10,'w');face(0,-60,9,m===2?2:m===1?1:4,0);g.save();g.translate(0,m===1?-86:-77);g.rotate(m===1?-.18:0);limb([-20,3,-14,-4,14,-4,20,3],8,'r');g.restore();ln([22,-54,34,-48,30,-38,38,-30],2.6,'r');if(m===1)for(const q of[-1,1]){ln([q*28,-92,q*36,-98],3.4,'y');ln([q*31,-80,q*41,-80],3.4,'y')}}
};
// everybody in town
const LOOK={
 ellery:{c:'i2',p:0,s:'s1',h:'short',hc:'o',hat:'cap',hcol:'i1',bag:1},obuya:{c:'g',p:2,s:'s4',h:'short',hc:'x',hat:'chef',ap:'w',w:58},pike:{c:'n',p:6,s:'s1',h:'bald',hc:'f',glass:1,H:112},
 loo:{c:'i1',p:0,s:'s2',h:'long',hc:'x',hat:'sailor'},signe:{c:'t',p:7,s:'s1',h:'plaits',hc:'y'},barnaby:{c:'y',p:3,s:'s3',beard:'w',hat:'wool',w:56},
 quill:{c:'p',p:4,s:'s2',h:'bun',hc:'f',glass:1,H:114},juno:{c:'r',p:0,s:'s4',h:'curls',hc:'x',H:80,w:36,hr:15},crumb:{c:'e',p:4,s:'s1',h:'bald',hc:'f',beard:'f'},
 lucinda:{c:'m',p:1,s:'s3',h:'bun',hc:'x',w:70,H:112},whisp:{c:'x',p:6,s:'s1',h:'short',hc:'f',H:92,w:34},desmond:{c:'o',p:8,s:'s2',h:'short',hc:'n',hat:'horse',w:52},
 ade:{c:'i3',p:0,s:'s4',h:'bun',hc:'x',hat:'nurse',ap:'w'},bell:{c:'m',p:6,s:'s1',h:'bald',hc:'w',beard:'w'},frost:{c:'w',p:7,s:'s2',h:'short',hc:'x',glass:1,H:112},
 grey:{c:'i3',p:6,s:'s1',hat:'bowler',h:'short',hc:'f'},ledger:{c:'t',p:8,s:'s3',h:'bun',hc:'x',glass:1},umber:{c:'o',p:3,s:'s2',h:'short',hc:'x',beard:'n',w:50},
 ansel:{c:'i1',p:5,s:'s3',hat:'tall',h:'short',hc:'f',H:112},posy:{c:'k',p:0,s:'s1',h:'plaits',hc:'n',H:74,w:34,hr:14},
 hush:{c:'p',p:2,s:'s2',h:'bun',hc:'w',w:52,H:98}
};
function someone(id,o={}){const L={...LOOK[id],...o};if(L.bag){const f=o.front;L.front=(...a)=>{ln([-12,-68,14,-30],4,'n');rr(8,-40,22,18,4,'n',0);if(f)f(...a)}}person(L)}
// ---- the seven parts of town
const SKY=[['#1d3a72','#c9622a','#e8b04a'],['#123a55','#2b7d78','#a9c9a0'],['#2a5a8a','#6a9a8c','#eccb74'],['#23123a','#63335e','#c0503a'],['#070d26','#13265a','#2f4f8c'],['#2b3350','#6b5a62','#c99a62'],['#1a2450','#5a5a92','#e0a79a']];
const TOWN=[{c:['o','m','t','g','r','i2'],p:[8,1,0,2,3,4]},{c:['i2','t','r','i1','g','t'],p:[7,3,6,7,0,3]},{c:['r','g','r','o','r','g','r'],p:[8,4,8,0,8,4,8]},{c:['p','m','p','m','p','m','p'],p:[2,1,2,1,2,1,2]},{c:['i2','i1','i2','i1','i2','i1'],p:[4,0,4,0,4,0]},{c:['f','i3','f','i3','f','i3','f'],p:[6,8,6,8,6,8,6]},{c:['i3','p','i2','k','i3','p'],p:[1,5,2,0,3,4]}];
const up=t=>{const h=(THINGS[t.id]||t).h;return h>140?h-62:0};
const win=(x,y,w,h,lit,arch)=>{if(arch){g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h*.6);g.quadraticCurveTo(x-w/2,y-h,x,y-h);g.quadraticCurveTo(x+w/2,y-h,x+w/2,y-h*.6);g.lineTo(x+w/2,y);g.closePath();ink(lit?'g':'i0')}else bx(x-w/2,y-h,w,h,lit?'g':'i0');ln([x,y-h+2,x,y-2],1.6);ln([x-w/2+2,y-h*.45,x+w/2-2,y-h*.45],1.6)};
const leafy=(x,y,r,c)=>{const p=[];for(let i=0;i<14;i++){const a=i/14*TAU,q=r*(i%2?.86:1.08);p.push(x+Math.cos(a)*q*1.1,y+Math.sin(a)*q)}sh(p,c,5)};
const bush=(x,c='e')=>{leafy(x,-12,17,c);leafy(x+20,-8,12,c)};
const lampost=x=>{ln([x,0,x,-128],5,'x');ln([x,-124,x+12,-136,x+22,-126],4,'x');el(x+22,-118,8,9,'y')};
function roof(x,w,y,k,c,p){if(k===0)poly([x-w/2-9,y,x,y-w*.42,x+w/2+9,y],c,p);if(k===1){sh([x-w/2-8,y+2,x-w/2+6,y-w*.24,x,y-w*.44,x+w/2-6,y-w*.24,x+w/2+8,y+2,x,y+5],c,p)}if(k===2){bx(x-w/2-6,y-12,w+12,13,c,p);for(let i=0;i<5;i++)bx(x-w/2-4+i*(w+8)/5,y-24,(w+8)/5-7,13,c)}
 if(k===3){poly([x-w/2-6,y,x-w/2-6,y-w*.3,x-w/6,y,x-w/6,y-w*.3,x+w/6,y,x+w/6,y-w*.3,x+w/2+6,y],c,p)}if(k===4){el(x,y-2,w*.36,w*.34,c,p);ln([x,y-w*.34,x,y-w*.5],3);dot(x,y-w*.52,4,'y');bx(x-w/2-6,y-9,w+12,12,c)}if(k===5)bx(x-w/2-7,y-13,w+14,15,c,p)}
// one building behind each thing. Those that hum high up get a balcony
function scenery(q,S){const T=TOWN[q],t0=S.vis?QUARTERS[q].t.map((id,i,a)=>{const L=Math.floor(a.length/2);return {id,x0:i<L?-(L-i)*152+26:(i-L+1)*152-26}}):S.things.filter(t=>t.k>=0);
 // houses further along, so that a wide window never sees the end of the street
 for(const s of[-1,1])for(let i=0;i<14;i++){const e=s<0?t0[0].x0:t0[t0.length-1].x0+(q===6?190:0);const x=e+s*(150+i*138),h=120+((i*37+q*13)%5)*26;if(q===1){bx(x-60,-h*.7,118,h*.7,T.c[(i+2)%6],T.p[i%6]);roof(x,118,-h*.7,(i+1)%2,'i1',3);win(x-26,-26,26,36,i%2);win(x+26,-26,26,36);continue}
  bx(x-64,-h,128,h,T.c[(i+3)%T.c.length],T.p[i%T.p.length]);roof(x,128,-h,(i+q)%3,['i1','m','p'][i%3],3);win(x-30,-h+66,28,42,(i+q)%3===0,1);win(x+30,-h+66,28,42,q===4,1);if(h>150){win(x-30,-h+122,28,38);win(x+30,-h+122,28,38,i%2)}}
 t0.forEach((t,i)=>{const x=t.x0,U=up(t),c=T.c[i%T.c.length],p=T.p[i%T.p.length],h=U?U+128:[226,180,250,205,236,190,214][(i+q*2)%7];
  if(q===2||q===4||q===5){// one long building
   bx(x-77,-262,154,262,q===2?'m':q===4?'i1':'f',q===2?8:q===4?4:0);if(q===5){for(const s of[-1,1]){bx(x+s*70-9,-250,18,250,'w',6);bx(x+s*70-13,-258,26,12,'w')}bx(x-79,-284,158,26,'i3',1)}
   if(q===2)roof(x,140,-262,i===1?5:3,'i1',3);if(q===4){bx(x-79,-276,158,16,'i2',0)}
   if(U){win(x,-U,92,q===5?84:108,q===4,1);bx(x-54,-U-2,108,12,'n',0)}else{win(x-34,-150,40,66,q===4&&i%2===0,1);win(x+34,-150,40,66,q===4&&i%3===0,1)}
   if(q===2&&i===1){bx(x-46,-U-4,92,14,'n',0);bx(x-42,-262-10,84,14,'g',0)}}
  else if(q===3){bx(x-77,-300,154,300,'m',1);const up_=U||0;sh([x-77,-300,x-60,-300,x-44,-190,x-66,-80,x-52,0,x-77,0],'r',6);sh([x+77,-300,x+60,-300,x+44,-190,x+66,-80,x+52,0,x+77,0],'r',6);if(up_){bx(x-58,-U-2,116,46,'g',2);bx(x-60,-U-112,120,112,'i0');bx(x-62,-U-124,124,14,'g',1)}else{el(x,-206,36,30,'g',2);el(x,-206,22,18,'p',0)}for(let k=0;k<6;k++)sh([x-77+k*25.7,-304,x-51+k*25.7,-304,x-54+k*25.7,-282,x-64+k*25.7,-272,x-74+k*25.7,-282],k%2?'g':'r')}
  else{if(q===1&&t.id==='horn'){sh([x-34,0,x-26,-U,x+26,-U,x+34,0],'w',null);for(let k=0;k<3;k++)sh([x-32+k*2,-20-k*56,x+32-k*2,-20-k*56,x+30-k*2,-46-k*56,x-30+k*2,-46-k*56],'r');bx(x-40,-U-4,80,12,'i1',0);win(x,-96,18,28,1,1)}
   else if(q===1&&(THINGS[t.id].boat)){bx(x-70,-128,140,128,'i1',8);for(const s of[-1,1])ln([x+s*44,-120,x+s*20,-186,x+s*2,-120],4,'n');sh([x-50,-128,x,-150,x+50,-128,x,-122],'t',7)}
   else{const w=q===6?118:132;bx(x-w/2,-h,w,h,c,p);roof(x,w,-h,q===6?[5,0,1,0,5,1][i%6]:(i*2+q)%5,[ 'i1','m','p','i2'][(i+q)%4],3);
    if(U){win(x,-U,86,104,0,1);bx(x-56,-U-2,112,12,'n',0);for(let k=0;k<8;k++)ln([x-50+k*14.3,-U+9,x-50+k*14.3,-U+30],3,'x');bx(x-56,-U+28,112,7,'n');win(x-30,-26,28,48,q!==6);win(x+30,-26,28,48)}
    else{win(x-34,-h+78,34,48,q!==6&&i%2===0,1);win(x+34,-h+78,34,48,0,1);if(h>200){el(x,-h+104,0,0)}}
    if(q===6)for(const s of[-34,34]){ln([x+s-16,-h+34,x+s+16,-h+74],3,'n');ln([x+s+16,-h+34,x+s-16,-h+74],3,'n')}}}});
 // small things in between
 t0.forEach((t,i)=>{const x=t.x0+76;if(q===0||q===6)i%2?lampost(x):bush(x-10,q?'i3':'e');if(q===1){bx(x-9,-26,18,26,'n',6);ln([x-9,-20,x-30,-8,x-44,-14],3,'w')}if(q===2&&i%2)bush(x-10);if(q===4&&i%2){bx(x-12,-22,24,22,'t',0);leafy(x,-38,19,'e')}if(q===5&&i%2){for(let k=0;k<4;k++)bx(x-16+(k%2)*3,-9-k*8,32,8,'w')}});
 // the tree the hive hangs from
 limb([-34,0,-22,-60,-34,-150,-14,-236],20,'n');limb([-30,-150,0,-214,22,-262],12,'n');limb([-26,-190,-54,-236,-70,-262],10,'n');for(const [x,y,r] of[[-74,-268,38],[-26,-300,48],[34,-286,42],[-52,-232,26],[60,-262,24]])leafy(x,y,r,q===6?'k':q===4?'t':'e');ln([10,-246,2,-228],4,'n');for(const [x,y] of[[-60,-280],[-20,-318],[36,-300],[8,-276]]){dot(x,y,4,'r');ring(x,y,7,5,1.3)}
 // the ground: pavement, then borders like the edge of a cloth
 g.fillStyle=col(['m','i1','n','p','i0','i1','p'][q]);g.fillRect(-4000,0,8000,900);g.save();g.beginPath();g.rect(-4000,0,8000,34);g.clip();pattern(q===1?7:8);g.restore();
 g.strokeStyle=wax();g.lineWidth=2.6;for(const y of[0,34,41,112,119]){g.beginPath();g.moveTo(-4000,y);g.lineTo(4000,y);g.stroke()}
 const X=2400,cc=[['r','g'],['t','g'],['o','t'],['r','g'],['i2','i3'],['t','r'],['k','i3']][q];for(let x=-X;x<X;x+=40){poly([x,112,x+20,48,x+40,112],cc[0],null,2);poly([x+9,112,x+20,76,x+31,112],cc[1],null,1.6);dot(x+20,101,2.6);dot(x+40,62,3);ring(x+40,62,8,6,1.4)}
 g.save();g.beginPath();g.rect(-4000,119,8000,600);g.clip();g.translate(0,119);pattern(2);g.restore()}
// far roofs, one strip that slides slower than the street
function far(q,w,h){for(let i=0;i<Math.ceil(w/54)+1;i++){const x=i*54,y=h*(.35+((i*29+q*7)%7)/14),d=[ 'i2','i1'][i%2];bx(x-30,h-y,60,y+20,d,q===1?7:i%3===0?0:4,1.6);if(q===1)continue;roof(x,60,h-y,(i+q)%5,d,null)}}
// the large visitors: five places on each of them hum
const giantFace=(x,y,s,m)=>{face(x,y,s,m)};
const GIANT=[
 ()=>{// a thundercloud with a handbag
  sh([-300,-60,-318,-150,-262,-226,-180,-232,-120,-290,-40,-300,40,-300,130,-286,190,-226,270,-220,318,-140,296,-50,200,-20,90,-34,0,-14,-100,-34,-200,-18],'i1',7);sh([-250,-90,-230,-170,-120,-206,0,-214,120,-206,230,-166,254,-90,120,-60,0,-74,-120,-60],'i2',3);
  for(const [x,y,r] of[[-74,-344,46],[74,-344,46],[0,-376,52],[-104,-300,34],[104,-300,34]])el(x,y,r,r*.86,'i3',7);el(0,-322,66,58,'w');face(0,-318,50,4);sh([-60,-384,-20,-404,40,-402,66,-378,0,-372],'p',1);dot(44,-410,9,'r');ln([44,-402,58,-430],3,'y');
  limb([262,-170,322,-210,330,-120],20,'i2');bx(300,-122,62,46,'r',2);ln([308,-122,331,-150,354,-122],5,'y');limb([-262,-170,-330,-200,-326,-280],20,'i2');ln([-326,-276,-326,-400],5,'n');sh([-392,-388,-326,-440,-260,-388,-326,-398],'r',6);for(const x of[-190,-60,70,200])poly([x,-30,x-14,4,x,2,x-8,34,x+20,-8,x+6,-6,x+16,-30],'y')},
 ()=>{// a whale lying along the street
  sh([-330,-96,-312,-196,-220,-262,-60,-276,110,-250,230,-190,300,-168,352,-236,404,-262,392,-190,416,-128,356,-130,300,-110,220,-46,60,-6,-140,-4,-280,-26],'i2',3);sh([-328,-84,-220,-66,-60,-52,120,-62,226,-52,60,-6,-140,-4,-280,-26],'w',6);el(-242,-176,20,20,'w');dot(-239,-172,10,'#17101a');dot(-236,-176,3.4);ln([-326,-92,-270,-70,-214,-92],4,'x');el(-214,-128,13,8,'r',null,0);ln([-262,-208,-238,-216,-222,-206],4,'x');
  sh([-60,-40,0,-30,50,26,-4,22,-52,-6],'i1',7);limb([-96,-272,-98,-330],7,'i3');for(const q of[-1,1])ln([-97,-330,-97+q*24,-372,-97+q*52,-344],6,'i3');sh([-280,-250,-250,-300,-196,-296,-180,-262],'r',4)},
 ()=>{// an inspector taller than the school
  for(const q of[-1,1]){sh([q*70-60,-26,q*140,-52,q*250,-40,q*286,-6,q*170,6,q*70-60,4],'x');}sh([-96,-352,96,-352,176,-220,308,-70,240,-34,0,-22,-240,-34,-308,-70,-176,-220],'i2',4);ln([0,-340,0,-30],4);
  sh([-40,-350,40,-350,26,-306,0,-290,-26,-306],'w');sh([-9,-330,9,-330,14,-262,0,-246,-14,-262],'r',6);el(0,-392,58,58,'s1');face(0,-388,48,0);g.strokeStyle='#17101a';g.lineWidth=5;for(const q of[-1,1]){g.beginPath();g.arc(q*17,-390,15,0,TAU);g.stroke()}sh([-34,-366,0,-374,34,-366,20,-356,0,-364,-20,-356],'n');sh([-78,-430,-50,-436,-46,-496,46,-496,50,-436,78,-430,0,-420],'x',null);bx(-48,-448,96,11,'r');
  limb([-104,-316,-250,-300,-300,-210],26,'i2');el(-302,-204,17,17,'s1');limb([104,-316,240,-330,300,-230],26,'i2');el(302,-224,17,17,'s1');bx(276,-300,66,84,'w');for(let i=0;i<4;i++)ln([286,-282+i*16,330,-282+i*16],3,'i2')},
 ()=>{// a chandelier who sings
  ln([0,-520,0,-420],7,'g');for(const q of[-1,1]){limb([0,-250,q*90,-210,q*128,-262,q*128,-290],12,'g');limb([0,-230,q*170,-150,q*256,-222,q*256,-262],12,'g')}for(const x of[-256,-128,128,256]){sh([x-34,-196,x+34,-196,x+20,-168,x-20,-168],'g',0)}
  for(const x of[-256,-128,0,128,256]){const y=x?(Math.abs(x)>200?-262:-290):-440;bx(x-7,y-34,14,34,'w');sh([x-8,y-38,x,y-62,x+8,y-38,x,y-32],'y')}
  sh([-70,-250,-58,-330,0,-352,58,-330,70,-250,30,-200,-30,-200],'k',2);el(0,-372,52,50,'w');face(0,-366,44,1);sh([-50,-398,-40,-432,-20,-412,0,-440,20,-412,40,-432,50,-398],'g',0);
  for(let i=0;i<17;i++){const x=-256+i*32,y=-120+Math.abs(i-8)*-4+(i%2)*22;ln([x,y-60,x,y-12],1.4);sh([x-7,y,x,y-14,x+7,y,x,y+16],i%3?'i3':'l',null,1.6)}},
 ()=>{// a bus that purrs
  rr(-322,-244,644,210,46,'r',null);rr(-322,-120,644,84,20,'m',2);bx(-300,-232,600,14,'y',0);for(const x of[-200,200]){el(x,-34,42,42,'x');el(x,-34,21,21,'w',4)}sh([-330,-176,-364,-150,-366,-96,-330,-70],'r');for(const y of[-92])el(-340,y,18,18,'y');el(-296,-150,20,22,'w');dot(-300,-148,9,'#17101a');ln([-322,-178,-296,-184,-278,-174],5,'x');ln([-356,-66,-326,-52,-296,-64],6,'x');rr(-120,-292,250,40,9,'i0');g.fillStyle=col('y');g.font='700 25px "Trebuchet MS",sans-serif';g.textAlign='center';g.fillText('HOME, SLOWLY',5,-263);limb([318,-90,374,-110,372,-190,398,-214],14,'n')},
 ()=>{// a form with legs
  sh([-306,-380,-100,-392,120,-376,300,-392,312,-200,296,-34,90,-44,-110,-30,-300,-42,-314,-210],'w',null);poly([216,-388,302,-392,306,-302],'f');for(const q of[-1,1]){limb([q*120,-40,q*136,-16,q*120,0],14,'i1');sh([q*120-26,-8,q*120+26,-8,q*120+30,6,q*120-30,6],'x');limb([q*304,-220,q*366,-260,q*362,-330],14,'i1');el(q*362,-336,15,15,'w')}
  g.fillStyle=col('i1');g.font='700 46px "Trebuchet MS",sans-serif';g.textAlign='center';g.fillText('FORM 900',-24,-322);face(0,-270,46,4);for(let i=0;i<5;i++){const y=-238+i*44;if(i!==2&&i!==1&&i!==3)ln([-270,y,-80,y+2],3,'i3'),ln([80,y+2,270,y],3,'i3')}rr(170,-336,34,34,5,'w',null,4);ln([176,-320,186,-308,206,-342],6,'r');dots(-280,-66,24,1,24,2.4,'i3')}
];
// the house that makes no sound. n: how much of each kind it has been brought
function quiet(n,open){const F=n?n.reduce((a,b)=>a+Math.min(1,b/HOUSE),0)/5:0;bx(-62,-232,124,232,n?'i2':'i1',null,3);if(F>0){g.save();g.globalAlpha=F;bx(-62,-232,124,232,'p',2,3);g.restore()}poly([-76,-230,0,-306,76,-230],'i0',null,3);bx(26,-300,16,34,'i1');
 const W=[[-32,-196],[32,-196],[0,-196],[-34,-128],[34,-128]];W.forEach(([x,y],k)=>{const f=n?Math.min(1,n[k]/HOUSE):0;if(k===2)y=-250;rr(x-15,y-18,30,38,5,'x',null,2.4);if(f>0){g.save();g.beginPath();g.rect(x-14,y+19-37*f,28,37*f);g.clip();rr(x-14,y-17,28,36,4,KC[k],null,0);g.restore()}sign(k,x,y+1,9,f>=1?KD[k]:'rgba(244,228,191,'+(n?.6:.14)+')')});
 rr(-20,-74,40,74,7,open?'y':'x',null,3);if(open){DYED=true;someone('hush',{m:3,H:62,w:32,hr:12})}else dot(11,-36,3);bx(-34,-5,68,7,'i1')}
// the hive: a straw one. j: how much it is squeezed, full: what is stored
function skep(j){g.save();g.scale(1+j*.12,1-j*.1);for(let i=0;i<5;i++){const w=[20,30,35,33,25][i];rr(-w,-32+i*13,w*2,15,7.5,i%2?'g':'y',null,2)}el(0,14,8,9,'x');g.restore()}
function waspArt(x,y,s,f,dir){g.save();g.translate(x,y);g.scale(s*dir,s);for(const q of[-1,1])el(q*6-3,-13-(f?3:0),5,f?11:8,'#dfe9f2',null,1.2,q*.4);sh([-26,3,-14,-7,2,-6,4,5,-12,9],'y',null,1.8);for(const x of[-17,-9,-1])ln([x,-6,x-1,7],3.4,'#17101a');ln([-25,3,-33,5],2,'#17101a');el(11,-3,10,10,'y',null,1.8);face(12,-3,8,0,0);ln([6,-6,11,-4],2,'#17101a');ln([14,-4,19,-7],2,'#17101a');sh([3,-11,5,-22,19,-22,20,-11],'x',null,1.4);ln([0,-11,23,-11],3,'x');bx(9,8,13,8,'w',null,1.2);ln([11,11,19,11],1,'i2');sh([1,5,6,8,1,11],'r',null,1);g.restore()}
// ---- sound: everything keeps to one slow beat and five notes, so the street is always in tune with itself
let AC=null,out=null,buzz=null,beatAt=0,beatN=0,echoN=null;const BEAT=.27,ROOTS=[62,60,64,57,58,62,65],PENTA=[0,2,4,7,9,12,14,16,19,21,24];
const hz=m=>440*Math.pow(2,(m-69)/12);let rootN=62;const nt=i=>rootN+PENTA[((i%11)+11)%11];
function wake(){if(AC){if(AC.state==='suspended'&&!asleep)AC.resume().catch(()=>{});return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K();out=AC.createGain();out.gain.value=B.mute?0:2.2;const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;out.connect(c);c.connect(AC.destination);
  echoN=AC.createDelay(1);echoN.delayTime.value=BEAT*1.5;const f=AC.createGain(),l=AC.createBiquadFilter();f.gain.value=.3;l.type='lowpass';l.frequency.value=1800;echoN.connect(l);l.connect(f);f.connect(echoN);l.connect(out);
  const o=AC.createOscillator(),p=AC.createOscillator(),q=AC.createBiquadFilter(),v=AC.createGain(),w=AC.createOscillator(),wg=AC.createGain();o.type=p.type='sawtooth';q.type='bandpass';q.Q.value=2.2;q.frequency.value=620;v.gain.value=0;w.frequency.value=7;wg.gain.value=5;w.connect(wg);wg.connect(o.detune);wg.connect(p.detune);o.connect(q);p.connect(q);q.connect(v);v.connect(out);o.start();p.start();w.start();buzz={o,p,q,v};beatAt=AC.currentTime+.05}catch(e){AC=null}}
function note(f,o={}){if(!AC||B.mute)return;const t=Math.max(AC.currentTime,o.t||0),d=o.d||.3,v=(o.v||.1),x=AC.createOscillator(),e=AC.createGain();x.type=o.w||'sine';x.frequency.setValueAtTime(f,t);if(o.to)x.frequency.exponentialRampToValueAtTime(o.to,t+(o.td||d));if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=f*.012;l.connect(lg);lg.connect(x.frequency);l.start(t);l.stop(t+d+.1)}
 e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v,t+(o.a||.006));e.gain.exponentialRampToValueAtTime(.0001,t+d);let n=x;if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;x.connect(l);n=l}n.connect(e);e.connect(out);if(o.echo)e.connect(echoN);x.start(t);x.stop(t+d+.05)}
function hiss(o={}){if(!AC||B.mute)return;const t=AC.currentTime+(o.in||0),d=o.d||.3,n=AC.createBufferSource(),b=AC.createBuffer(1,Math.ceil(AC.sampleRate*d),AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,o.p||1.5);n.buffer=b;const f=AC.createBiquadFilter(),g=AC.createGain();f.type=o.ty||'bandpass';f.frequency.value=o.f||1200;f.Q.value=o.q||1;if(o.ft)f.frequency.exponentialRampToValueAtTime(o.ft,t+d);g.gain.value=o.v||.15;n.connect(f);f.connect(g);g.connect(out);n.start(t)}
// each kind has its own voice
function voice(k,i,v,t,long){const f=hz(nt(i));if(k===0){note(f*2,{w:'triangle',d:.34,v:v*.8,t,echo:1});note(f*4.02,{d:.12,v:v*.3,t})}
 if(k===1){note(f,{d:long?.7:.42,a:.03,v:v*1.1,t});note(f*2,{d:.3,a:.02,v:v*.22,t})}if(k===2){note(f,{w:'sawtooth',lp:1300,d:long?.5:.26,a:.02,v:v*.6,t});note(f*1.5,{w:'sawtooth',lp:900,d:.24,a:.02,v:v*.3,t})}
 if(k===3)note(f*.944,{w:'square',lp:1150,to:f,td:.12,d:long?1:.6,a:.05,v:v*.55,vib:5.2,t,echo:1});if(k===4){note(f*.75,{w:'triangle',to:f*1.5,td:.09,d:.2,v,t});note(f*1.5,{to:f*1.1,d:.12,v:v*.4,t:(t||AC?.currentTime||0)+.09})}}
const TUNES=[[0,-1,4,2,-1,4,5,-1],[4,2,-1,0,2,-1,4,-1],[0,0,-1,3,-1,3,4,-1],[5,-1,4,-1,2,-1,1,-1],[2,4,1,-1,5,-1,3,0],[7,-1,5,4,-1,2,4,-1]];
function beats(){if(!AC||B.mute||!D||UI)return;while(beatAt<AC.currentTime+.12){if(beatAt<AC.currentTime-.3)beatAt=AC.currentTime+.02;const n=beatN++;D.things.forEach((t,i)=>{if(t.k<0||!t.on)return;const d=Math.abs(t.x-D.x),near_=Math.max(0,1-d/460);if(near_<=0)return;const u=TUNES[(i*5+D.q)%6][n%8];if(u<0)return;const here=D.at===i?1:.55;if(t.st===2&&!(D.hush>0))voice(t.k,u+(i%3),.085*near_*here+.02,beatAt,n%8===4);else if(t.st<2&&(n+i*3)%16<3)voice(t.k,u,.022*near_*here,beatAt)});
  if(n%16===0)note(hz(rootN-12),{d:3.6,a:.6,v:.03,t:beatAt,w:'triangle'});if(n%16===8)note(hz(rootN-5),{d:3.2,a:.6,v:.022,t:beatAt,w:'triangle'});if(D.vis&&n%4===0)note(hz(rootN-12+[0,3,5,3][(n/4)%4]),{w:'sawtooth',lp:420,d:.5,a:.02,v:.07,t:beatAt});beatAt+=BEAT}}
function buzzing(){if(!buzz)return;const t=AC.currentTime,on=D&&!UI&&!frozen&&!asleep,f=D?D.n/D.cap:0,sp=D?Math.min(1,Math.abs(D.v)/420):0,r=hz(rootN-12)*(1-f*.12+sp*.14);buzz.o.frequency.setTargetAtTime(r,t,.08);buzz.p.frequency.setTargetAtTime(r*1.502,t,.08);buzz.q.frequency.setTargetAtTime(520+sp*620-f*120,t,.08);buzz.v.gain.setTargetAtTime(on?(.035+sp*.06)*(D.rests?.45:1):0,t,.12)}
let plinkN=0;const SFX={
 drop(k,big){plinkN=(plinkN+1)%7;const f=hz(nt([0,2,4,5,7,4,2][plinkN]+(big?3:0)));note(f*2,{d:.13,v:big?.055:.035,w:k===2?'triangle':'sine'});if(big)note(f*4,{d:.07,v:.012})},
 hand(k,n){for(let i=0;i<5;i++)note(hz(nt(i*2+k))*2,{d:.22,v:.06,t:AC?AC.currentTime+i*.035:0,w:'triangle',echo:i===4})},
 full(){note(hz(nt(5)),{d:.4,v:.11,a:.01});note(hz(nt(7)),{d:.5,v:.09,t:AC?AC.currentTime+.09:0,echo:1})},
 home(f){const c=f>.9?7:f>.5?5:3;for(let i=0;i<c;i++)note(hz(nt(i))*(f>.9&&i>4?2:1),{d:.36,v:.1,t:AC?AC.currentTime+i*.065:0,a:.01,w:i%2?'sine':'triangle',echo:i===c-1});hiss({f:300,ft:900,d:.4,v:.05,q:2})},
 land(){note(190,{to:140,d:.09,v:.07});hiss({f:2400,d:.05,v:.03})},moment(k){voice(k,5,.1);voice(k,7,.07,AC?AC.currentTime+.12:0)},
 sting(){note(330,{w:'sawtooth',lp:1500,to:180,d:.28,v:.13});note(640,{w:'square',lp:1200,to:320,d:.16,v:.05});hiss({f:3000,d:.1,v:.06})},wash(){hiss({f:1800,ft:700,d:.18,v:.04,q:3})},
 wind(){hiss({f:500,ft:1500,d:1.3,v:.13,q:2.4,p:.8})},bell(){for(let i=0;i<7;i++)note(1180+(i%2)*260,{d:.16,v:.06,t:AC?AC.currentTime+i*.08:0,w:'triangle'})},hush(){hiss({f:4200,d:.7,v:.1,q:.8});note(240,{to:170,d:.5,v:.07})},
 strike(){hiss({f:220,ty:'lowpass',d:.6,v:.42});note(140,{to:62,d:.5,v:.22,w:'triangle'})},tell(){for(let i=0;i<3;i++)note(300+i*40,{d:.12,v:.05,t:AC?AC.currentTime+i*.2:0,w:'triangle'})},
 tap(){note(620,{to:760,d:.07,v:.07,w:'triangle'})},no(){note(200,{to:160,d:.12,v:.06,w:'triangle'})},pour(k){voice(k,[4,2,0,5,7][k],.12);hiss({f:500,ft:1100,d:.22,v:.05,q:3})},jar(i){note(hz(nt(4+i*2)),{d:.45,v:.1,w:'triangle',echo:1});note(hz(nt(4+i*2))*2.76,{d:.12,v:.03})},
 glad(i){[0,2,4,7,5].forEach((n,j)=>note(hz(nt(n+(i%3))),{d:.42,v:.09,t:AC?AC.currentTime+j*.11:0,w:j%2?'triangle':'sine',echo:j===4}))},hatch(){[0,1,2,4,5,7,9].forEach((n,j)=>note(hz(nt(n))*2,{d:.3,v:.06,t:AC?AC.currentTime+j*.07:0,w:'triangle',echo:1}))},
 big(){[0,2,4,5,7,9,10].forEach((n,j)=>{for(const k of[0,1,2])voice([1,2,0][k],n+(k===2?2:0),.075,AC?AC.currentTime+j*.16:0,1)});hiss({f:900,ft:4000,d:1.4,v:.06})},
 all(){for(let r=0;r<4;r++)for(let k=0;k<=Math.min(4,r+1);k++)TUNES[[0,1,2,3,5][k]].forEach((u,j)=>{if(u>=0)voice([1,3,0,4,2][k],u,.06,AC?AC.currentTime+(r*8+j)*BEAT:0,j===4)})}
};
// ---- the page: sizes, saving, and the picture of a day out
const $=s=>document.querySelector(s),cvs=$('#cloth'),ctx=cvs.getContext('2d'),KEY='humming-honey-1',clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
let W=390,H=844,ST=0,SB=0,DPR=2,Z=1,GY=600,B,D=null,UI=null,asleep=false,frozen=true,time=0,slow=0,lowres=false,cam=0,calm=false,HIT=[],focus=-1,kbd=false;
let fb=null;try{fb=JSON.parse(localStorage.getItem(KEY))}catch(e){}B=mend(fb);if(!fb)B.seed=Math.floor(Math.random()*1e6)+1;
function save(){try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;calm=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',()=>calm=mq.matches);
function size(){W=Math.max(1,Page.innerWidth);H=Math.max(1,Page.innerHeight);const p=getComputedStyle($('#probe'));ST=parseFloat(p.paddingTop)||0;SB=parseFloat(p.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1);if(lowres)DPR=Math.min(DPR,1.25);cvs.width=Math.round(W*DPR);cvs.height=Math.round(H*DPR);
 GY=Math.round(H-Math.max(SB+58,H*.17));Z=clamp((GY-ST-74)/500,.5,.96);if(W>700)Z=clamp((GY-ST-60)/480,.5,1.3);if(D&&D.vis)Z=Math.min(Z,W<700?clamp(W/620,.55,1.1):clamp(W/520,.6,1.1));PX=Z*DPR;const s=$('#snd');s.style.top=(ST+6)+'px';s.style.right='8px';bakeDay()}
// everything still is painted once
let sky=null,skyP=null,town=null,townD=null,farC=null,TX=0,SPR={},GI=null;
const at=(c,s,x,y,f)=>{const G=g;g=c.getContext('2d');g.setTransform(s,0,0,s,x,y);f();g=G};
function sprite(key,w,h,ox,oy,f,cr=1){let s=SPR[key];if(!s){const c=cv(w*PX,h*PX);const S=sd;sd=77;at(c,PX,ox*PX,oy*PX,f);if(cr)crackle(c,c.width,c.height,Math.round(w*h/3400*cr),.24);sd=S;s=SPR[key]={c,w,h,ox,oy}}return s}
const stamp=(s,x,y,sx=1,sy=sx,r=0,a=1)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);if(r)ctx.rotate(r);ctx.scale(sx,sy);ctx.drawImage(s.c,-s.ox,-s.oy,s.w,s.h);ctx.restore()};
function paintSky(q,d){DYED=d;const c=cv(W*DPR,H*DPR);at(c,DPR,0,0,()=>{const S=d?SKY[q]:['#0e1836','#1b2f60','#3b5a92'];const G=g.createLinearGradient(0,0,0,GY);G.addColorStop(0,S[0]);G.addColorStop(.62,S[1]);G.addColorStop(1,S[2]);g.fillStyle=G;g.fillRect(0,0,W,H);
  // bands of cloud, drawn in wax lines one inside the other
  sd=11+q*5;const n=5+Math.round(W/260);g.lineWidth=1.8;for(let i=0;i<n;i++){const x=(jr()+.5)*W,y=ST+50+((i*.618+q*.13)%1)*(GY-ST)*.62,s=(.7+(jr()+.5)*.8)*Math.min(1.2,.7+W/1400);for(let r=0;r<4;r++){const k=s*(1-r*.2);g.beginPath();g.moveTo(x-70*k,y+16*k);g.bezierCurveTo(x-92*k,y-12*k,x-44*k,y-26*k,x-34*k,y-12*k);g.bezierCurveTo(x-24*k,y-44*k,x+26*k,y-42*k,x+30*k,y-14*k);g.bezierCurveTo(x+52*k,y-30*k,x+88*k,y-6*k,x+68*k,y+16*k);g.closePath();g.globalAlpha=.1;g.fillStyle=r%2?S[2]:C.w;g.fill();g.globalAlpha=.42;g.strokeStyle=wax();g.stroke()}}g.globalAlpha=1;
  if(q===4||q===3||!d)for(let i=0;i<W/14;i++){g.globalAlpha=.5;dot((jr()+.5)*W,ST+(jr()+.5)*(GY-ST)*.7,.8+(jr()+.5)*1.2)}g.globalAlpha=1});crackle(c,c.width,c.height,Math.round(W*H/5200),.2);DYED=true;return c}
function bakeDay(){SPR={};for(const k in TILE)delete TILE[k];if(!D){return bakeRoom()}const q=D.q,xs=D.things.map(t=>t.x0),half=Math.max(560,W/Z/2+20);const x0=Math.min(...xs,-470)-Math.max(190,half-440),x1=Math.max(...xs,470)+Math.max(190,D.vis?150:0,half-440);TX=x0;D.x0=x0;D.x1=x1;const w=(x1-x0),top=GY/Z,h=H/Z;
 sky=paintSky(q,true);skyP=paintSky(q,false);
 const one=d=>{DYED=d;sd=99+q;const c=cv(w*PX,h*PX);at(c,PX,-x0*PX,GY*DPR,()=>scenery(q,D));crackle(c,c.width,c.height,Math.round(w*h/1900),.32);DYED=true;return c};
 townD=one(true);town=one(false);const fw=W/Z+240;farC=cv(fw*PX,150*PX);DYED=false;sd=5;at(farC,PX,0,0,()=>far(q,fw,150));DYED=true;
 if(D.vis){GI=[0,1].map(d=>{DYED=!!d;sd=3;const c=cv(860*PX,560*PX);at(c,PX,430*PX,530*PX,()=>GIANT[D.vis.i]());crackle(c,c.width,c.height,140,.3);DYED=true;return c})}else GI=null;
 TREE.was=0;TREE.lit=clamp(D.things.reduce((a,t)=>a+t.lit,0)/D.things.length*1.4,0,1);if(TREE.lit>0)spread(TREE);for(const t of D.things){t.was=0;if(t.lit>0)spread(t)}if(D.vis||D.things.every(t=>t.lit>=.97))town=townD;bakeRoom()}
const TREE={x0:0,h:300,k:0,lit:0,was:0};
// the colour runs into the street where the bees have worked
let blob=null;function spread(t){if(town===townD)return;t.was=t.lit;const R=(70+t.lit*215)*PX,S=Math.ceil(R*2),c=blob&&blob.width>=S?blob:(blob=cv(S,S)),k=c.getContext('2d'),cx=(t.x0-TX)*PX,cy=GY*DPR-(t.k<0?110:lerp(t.h*.8,90+t.h*.2,t.lit))*PX;k.globalCompositeOperation='source-over';k.clearRect(0,0,c.width,c.height);const s0=sd;sd=t.x0*13+9999|0||7;if(sd<0)sd=-sd;
 for(let i=0;i<9;i++){const a=i/9*TAU,r=i?R*.42:0,x=R+Math.cos(a)*r*(1+jr()*.4),y=R+Math.sin(a)*r*(1+jr()*.4),q=R*(.5+jr()*.18),G=k.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(.78,'rgba(0,0,0,.95)');G.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=G;k.fillRect(0,0,S,S)}sd=s0;
 k.globalCompositeOperation='source-in';k.drawImage(townD,-(cx-R),-(cy-R));const o=town.getContext('2d');o.setTransform(1,0,0,1,0,0);o.drawImage(c,0,0,S,S,cx-R,cy-R,S,S)}
// ---- a day begins, or is picked up again
let bees=[],bits=[],pops=[],stones=[],say=null,hy=200,shake=0,sunP=0,hintT=0,lastS=null,sack=0,skq=0,cardT=null,people=[];
function newDay(){D=start(B);UI=null;D.things.forEach(t=>t.lit=B.dye[t.id]||0);if(D.vis)D.things.forEach(t=>t.lit=0);rootN=ROOTS[D.q];cam=0;hy=200;bits=[];pops=[];say=null;hintT=0;bees=[];for(let i=0;i<D.nb;i++)bees.push({x:(Math.random()-.5)*50,y:-200+(Math.random()-.5)*40,vx:0,vy:0,a:Math.random()*TAU,s:.7+Math.random()*.8,l:Math.random(),id:B.lead[i]||null});
 // everybody who lives here, out on the street
 people=PQ(D.q).map((p,i)=>({p,x:[-76,76,228,-228][i]*(1)+(i===1?0:0),st:B.done?2:B.ppl[p]||0}));if(!B.done&&B.q===0&&B.d<1)people.length=1;frozen=true;if(D.vis)people=[];size()}
const X=x=>(x-cam)*Z+W/2,Y=y=>GY-y*Z,wx=px=>(px-W/2)/Z+cam;
function bit(o){if(bits.length<(calm?60:170))bits.push({t:0,...o})}
const things=i=>D.things[i],tall=t=>t.id==='house'?160:D.vis?165:up(t)+(up(t)?92:Math.min(t.h+24,132));
function heard(){for(const e of D.ev){const sx=D.x,t=e.i>=0?things(e.i):null;
  if(e.e==='drop'){SFX.drop(e.k,e.big);for(let j=0;j<Math.min(3,e.n);j++)bit({f:'drop',k:e.k,x:t?t.x+(Math.random()-.5)*56:sx+(Math.random()-.5)*60,y:t?tall(t)-50+Math.random()*34:330,d:.34+Math.random()*.12,big:e.big});if(t&&!D.vis&&t.lit<1){t.lit=Math.min(1,t.lit+e.n*(D.q===0?.02:.011));if(t.lit-t.was>.05||t.lit===1&&t.was<1)spread(t)}}
  if(e.e==='hand'){SFX.hand(e.k);pop(e.b);const n=Math.min(14,4+e.n);for(let j=0;j<n;j++){const a=j/n*TAU;bit({f:'drop',k:e.k,x:sx+Math.cos(a)*62,y:hy+Math.sin(a)*46,d:.4+j*.012})}bit({f:'ring',k:e.k,x:sx,y:hy,d:.55,r:80})}
  if(e.e==='talent')pop(e.b);if(e.e==='fling'){pop('olga');for(let j=0;j<Math.min(6,e.n+1);j++)bit({f:'toss',k:e.k,x:sx,y:hy,d:.6+j*.05})}
  if(e.e==='full'){SFX.full();bit({f:'ring',k:1,x:sx,y:hy-26,d:.7,r:60});B.hints.full||(hintT=0)}
  if(e.e==='land'){SFX.land();if(t.k>=0&&!D.vis){for(let j=0;j<4;j++)bit({f:'puff',x:t.x+(j-1.5)*18,y:tall(t)-34,d:.35})}t.sq=1}
  if(e.e==='moment'){t.sq=1.6;t.say=0;const nearby=Math.abs(t.x-sx)<190;if(nearby)SFX.moment(t.k);bit({f:'ring',k:t.k,x:t.x,y:tall(t)-44,d:.9,r:110});if(THINGS[t.id]&&D.at===e.i&&!B.hints['m'+t.id]){B.hints['m'+t.id]=1;say={a:THINGS[t.id].n,b:THINGS[t.id].m,t:3.4}}}
  if(e.e==='home'){SFX.home(e.n/D.cap);skq=1;if(TREE.lit<1&&!D.vis){TREE.lit=Math.min(1,TREE.lit+.13);spread(TREE)}const l=[];for(let k=0;k<5;k++)for(let j=0;j<Math.min(9,Math.ceil(e.load[k]*22/Math.max(1,e.n)));j++)l.push(k);l.forEach((k,j)=>bit({f:'pour',k,x:sx+(Math.random()-.5)*30,y:hy-18,d:.3+j*.018}));if(e.full)bit({f:'ring',k:1,x:0,y:200,d:.8,r:130});if(e.b)pop(e.b)}
  if(e.e==='sting'){SFX.sting();shake=6;for(let j=0;j<Math.min(12,e.n);j++)bit({f:'fall',k:Math.floor(Math.random()*5),x:sx,y:hy,vx:(Math.random()-.5)*260,vy:120+Math.random()*120,d:.8});cardT={s:CARDS[B.cards%CARDS.length],t:3.2};B.cards++}
  if(e.e==='shoo'){SFX.sting();cardT=null}if(e.e==='wash'){SFX.wash();bit({f:'fall',k:3,x:sx+(Math.random()-.5)*40,y:hy-20,vx:0,vy:-60,d:.6})}
  if(e.e==='draft'){hiss({f:900,d:.5,v:.05,q:4})}if(e.e==='blown')SFX.wind();if(e.e==='break'){SFX.bell();D.belln=1.6}if(e.e==='hush'){SFX.hush();shake=3}
  if(e.e==='tell')SFX.tell();if(e.e==='strike'){SFX.strike();shake=8;for(const i of e.hit)for(let j=0;j<7;j++)bit({f:'puff',x:things(i).x+(Math.random()-.5)*90,y:30+Math.random()*120,d:.6})}
  if(e.e==='bump'){SFX.sting();for(let j=0;j<Math.min(12,e.n);j++)bit({f:'fall',k:Math.floor(Math.random()*5),x:sx,y:hy,vx:(Math.random()-.5)*300,vy:160,d:.9})}
  if(e.e==='pour'){SFX.drop(e.k,1);bit({f:'give',k:e.k,x:sx,y:hy-14,d:.36});if(e.full)SFX.glad(e.k)}if(e.e==='nothing')say={a:'The house that makes no sound',b:'The bees listen. Then they listen again.',t:4};
  if(e.e==='won'){SFX.big();shake=5}if(e.e==='woken')SFX.hand(2);
  if(e.e==='over'){for(const t of D.things)t.lit=t.lit||0;settle(B,D);save();endDay();return}}D.ev.length=0}
function pop(b){const o=pops.find(p=>p.b===b);if(o){o.t=Math.min(o.t,.12);return}pops.push({b,t:0});if(pops.length>6)pops.shift()}
const DROP=[];function dropArt(k){return DROP[k]&&DROP[k].px===PX?DROP[k]:(DROP[k]=Object.assign({px:PX},sprite('d'+k,16,18,8,9,()=>{sign(3,0,0,6.4,C.w);sign(3,0,.4,4.8,KC[k])},0)))}
// rings in the air: every kind hums in its own shape
function hum(k,x,y,r,a,w){if(a<=.01)return;ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=KC[k];ctx.lineWidth=w||2.6;ctx.lineCap='round';ctx.beginPath();const n=60;for(let i=0;i<=n;i++){const t=i/n*TAU;let q=r;if(k===0)q+=((i%6)/6-.5)*r*.2;if(k===2)q+=(i%10<5?0:r*.09);if(k===3)q*=1+.12*Math.sin(t)*Math.sin(t)*(Math.sin(t)>0?1.6:-.5);if(k===4)q+=Math.sin(t*7)*r*.09;const px=x+Math.cos(t)*q,py=y+Math.sin(t)*q*.8;if(k===2&&i%10===5)ctx.moveTo(px,py);else i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke();ctx.restore()}
function drawThing(t,i){const x=X(t.x),b=Y(D.vis?0:up(t));t.sq=(t.sq||0)*Math.pow(.02,1/60);
 if(t.id==='house'){const s=sprite('house|'+(D.house?D.house.map(n=>Math.floor(n/HOUSE*12)).join():'')+(D.won?'o':''),180,330,90,316,()=>quiet(D.house,D.won));ctx.save();ctx.globalAlpha=1;stamp(s,x,b,Z*(1+t.sq*.03),Z*(1-t.sq*.03));ctx.restore();return}
 const pk=t.st===2&&D.hush<=0,m=!t.on||t.st===3||t.st===4||D.hush>0?2:pk?1:0,T=time*(pk?9:2.2)+i*1.7,am=calm?.35:1;let sx=1+Math.sin(T)*(pk?.045:.012)*am+t.sq*.07,sy=1-Math.sin(T)*(pk?.05:.014)*am-t.sq*.08,ro=pk?Math.sin(T*.7)*.035*am:0;if(t.st===1){const u=1-clamp(t.tm/2,0,1);sy*=1-.1*u;sx*=1+.08*u;ro=Math.sin(time*26)*.012*u*am}
 const y=t.boat?b+Math.sin(time*1.6+i)*3*Z:b,yc=D.vis?Y(150):y-46*Z,k=t.k;
 // what is going to happen shows before it happens: rings draw in, then burst out
 if(t.on&&D.hush<=0){if(t.st===1){const u=clamp(t.tm/2,0,1);hum(k,x,yc,(44+u*70)*Z,.75*(1-u)+.12,3);hum(k,x,yc,(44+((u*2)%1)*70)*Z,.4*(1-u),2)}if(pk)for(let j=0;j<3;j++){const u=(time*.85+j/3)%1;hum(k,x,yc,(44+u*78)*Z,(1-u)*.95,4.4-u*2.4)}else if(t.st===0){const u=(time*.4+i*.37)%1;hum(k,x,yc,(40+u*34)*Z,(1-u)*.3,2)}}
 if(D.vis){const s=(pk?1.24:t.st===1?1.08:1)*(1+Math.sin(T)*.03+t.sq*.1),o=sprite('spot'+k+(pk?1:0),96,96,48,48,()=>{el(0,0,38,36,KD[k],0,3);el(0,0,28,26,pk?KC[k]:'i0');sign(k,0,-9,10,pk?KD[k]:KC[k]);if(pk){face(0,11,13,1,0)}else ln([-7,12,0,14,7,12],2.4,KC[k])});stamp(o,x,Y(150),Z*s,Z*s,ro);return}
 const mk_=d=>sprite(t.id+m+d,190,200,95,170,()=>{DYED=!!d;A[t.id](m);DYED=true}),a=clamp(t.lit*5,0,1);if(!t.on)ctx.globalAlpha=.62;if(a<1)stamp(mk_(0),x,y,Z*sx,Z*sy,ro);if(a>0)stamp(mk_(1),x,y,Z*sx,Z*sy,ro,a);ctx.globalAlpha=1;
 if(t.on&&t.st!==2&&!D.vis){const p=sprite('sg'+k,34,34,17,17,()=>{el(0,0,13,13,KD[k],null,2);sign(k,0,0,7.5,KC[k])},0);stamp(p,x,y+(up(t)?18:20)*Z,Z*.95)}}
function drawSwarm(dt){const s=D.n/D.cap,T=time;let near_=null,bd=1e9;for(const t of D.things){const d=Math.abs(t.x-D.x);if(d<bd&&t.on){bd=d;near_=t}}
 const hx=Math.abs(D.x),home_=hx<70,sit=D.at>=0;let ty=near_&&bd<90?tall(near_)+30:Math.min(275,215+Math.abs(D.v)*.09);if(home_&&!(sit))ty=205;hy+=(ty-hy)*Math.min(1,dt*(sit?7:4.5));
 const cx=D.x,cy=hy,spd=Math.abs(D.v),R=sit?33:home_?38:26,lagx=D.v*.17;
 sack+=(s-sack)*Math.min(1,dt*9);
 const b0=sprite('bee0',34,30,17,16,()=>bee(0,2,.82,0),0),b1=sprite('bee1',34,30,17,16,()=>bee(0,2,.82,1),0);
 const drw=b=>{b.a+=dt*(2.2+b.s*2.4)*(sit?1.35:1);const w=R*(.55+b.l*.9)*(D.nb>30?1.18:1),gx=cx-lagx*b.l*1.15+Math.cos(b.a*1.1)*w*1.15,gy=cy+Math.sin(b.a*1.7+b.l*6)*w*.72+Math.sin(T*2+b.l*9)*4-(spd*.05*b.l);const k=26+b.s*30;b.vx+=((gx-b.x)*k-b.vx*9)*dt;b.vy+=((gy-b.y)*k-b.vy*9)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.abs(b.x-cx)>500){b.x=gx;b.y=gy}
  const dir=Math.abs(b.vx)>12?Math.sign(b.vx):(b.d||1);b.d=dir;const fl=Math.floor(T*24+b.l*9)%2,sp=b.id?sprite('L'+b.id+fl,46,46,22,26,()=>bee(0,2,1.12,fl,b.id),0):fl?b1:b0,q=(b.id?1.1:.62+b.s*.16)*Z;stamp(sp,X(b.x),Y(b.y),q*dir,q,clamp(b.vy*-.0012,-.4,.4)*dir)};
 for(const b of bees)if(Math.sin(b.a)>0)drw(b);
 // what they carry hangs below them, and swells
 if(D.n>0){const r=(8+sack*15)*(1+(s>=1&&!calm?Math.sin(T*10)*.05:0)),x=X(cx-lagx*.6),y=Y(cy-22)+r*Z*.9;ctx.save();ctx.translate(x,y);ctx.rotate(clamp(D.v*.0011,-.5,.5));ctx.scale(Z,Z);const dp=()=>{ctx.beginPath();ctx.moveTo(0,-r*1.5);ctx.bezierCurveTo(r*.4,-r*.7,r,-r*.3,r,r*.2);ctx.bezierCurveTo(r,r*1.25,-r,r*1.25,-r,r*.2);ctx.bezierCurveTo(-r,-r*.3,-r*.4,-r*.7,0,-r*1.5)};if(s>=1){ctx.fillStyle='rgba(243,199,90,.28)';ctx.beginPath();ctx.arc(0,0,r*1.75,0,TAU);ctx.fill()}dp();ctx.fillStyle='#2a1420';ctx.fill();ctx.save();ctx.clip();let y0=r;for(let k=0;k<5;k++){const h=D.load[k]/D.n*r*2.3;if(!h)continue;ctx.fillStyle=KC[k];ctx.beginPath();ctx.moveTo(-r,y0+2);ctx.lineTo(-r,y0-h);ctx.quadraticCurveTo(-r*.4,y0-h-3*Math.sin(T*4+k),0,y0-h);ctx.quadraticCurveTo(r*.5,y0-h+3*Math.sin(T*4+k),r,y0-h);ctx.lineTo(r,y0+2);ctx.fill();y0-=h}ctx.globalAlpha=.55;ctx.fillStyle=C.w;ctx.beginPath();ctx.ellipse(-r*.42,-r*.02,r*.13,r*.3,.3,0,TAU);ctx.fill();ctx.restore();dp();ctx.strokeStyle=C.w;ctx.lineWidth=2.4;ctx.stroke();ctx.restore()}
 for(const b of bees)if(Math.sin(b.a)<=0)drw(b);
 if(sit&&things(D.at).id==='house'&&!D.house&&Math.sin(T*2)>0)txt('. . .',X(cx),Y(cy+58),24,C.w)}
function drawBits(dt){for(const p of bits){p.t+=dt;const u=clamp(p.t/p.d,0,1);if(p.f==='drop'){const e=u*u,x=lerp(p.x,D.x,e),y=lerp(p.y,hy-26,e)+Math.sin(u*Math.PI)*24;stamp(dropArt(p.k),X(x),Y(y),Z*(p.big?1.25:.9)*(1-u*.3))}
  if(p.f==='pour'||p.f==='toss'){const e=u*u*(3-2*u),x=lerp(p.x,0,e),y=lerp(p.y,196,e)+Math.sin(u*Math.PI)*(p.f==='toss'?110:26);stamp(dropArt(p.k),X(x),Y(y),Z)}
  if(p.f==='give'){const h=D.things[D.things.length-1];stamp(dropArt(p.k),X(lerp(p.x,h.x+[-32,32,0,-34,34][p.k],u)),Y(lerp(p.y,[196,196,250,128,128][p.k],u*u)),Z)}
  if(p.f==='fall'){stamp(dropArt(p.k),X(p.x+p.vx*p.t),Y(p.y+p.vy*p.t-420*p.t*p.t),Z*.9,Z*.9,p.t*4,1-u)}
  if(p.f==='ring')hum(p.k,X(p.x),Y(p.y),(20+ease(u)*p.r)*Z,1-u,6*(1-u)+1);if(p.f==='puff'){ctx.globalAlpha=(1-u)*.6;ctx.strokeStyle=C.w;ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(p.x),Y(p.y+u*16),(3+u*11)*Z,0,TAU);ctx.stroke();ctx.globalAlpha=1}}bits=bits.filter(p=>p.t<p.d)}
function txt(s,x,y,z,c,o={}){ctx.font=(o.b===0?'500 ':'700 ')+z+'px "Trebuchet MS","Avenir Next",system-ui,sans-serif';ctx.textAlign=o.al||'center';ctx.textBaseline='middle';if(o.o){ctx.lineJoin='round';ctx.strokeStyle=o.o;ctx.lineWidth=o.ow||4;ctx.strokeText(s,x,y)}ctx.fillStyle=c;ctx.fillText(s,x,y)}
function wrap(s,x,y,z,w,c,o={}){ctx.font=(o.b===0?'500 ':'700 ')+z+'px "Trebuchet MS","Avenir Next",system-ui,sans-serif';const L=[];let l='';for(const q of s.split(' ')){const n=l?l+' '+q:q;if(ctx.measureText(n).width>w&&l){L.push(l);l=q}else l=n}L.push(l);const lh=z*1.28;if(!o.dry)L.forEach((q,i)=>txt(q,x,y+(i-(o.mid?(L.length-1)/2:0))*lh,z,c,o));return L.length*lh}
const cloth=(x,y,w,h,f,r=10)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=f;ctx.fill();ctx.strokeStyle=C.w;ctx.lineWidth=2.2;ctx.stroke();ctx.strokeStyle='rgba(244,228,191,.4)';ctx.lineWidth=1.2;ctx.setLineDash([1,5]);ctx.lineCap='round';ctx.beginPath();ctx.roundRect(x+5,y+5,w-10,h-10,r-4);ctx.stroke();ctx.setLineDash([])};
const headOf=(p,m)=>sprite('head'+p+m,64,74,32,52,()=>{const L=LOOK[p],Hh=(L.H||104);g.save();g.beginPath();g.rect(-32,-52,64,74);g.clip();g.translate(0,Hh-18);someone(p,{m});g.restore()},.5);
// who is waiting and what for: the cells fill as the hive does
// on a large window what is written over the street grows with it
const big_=()=>W>=820&&W>H*1.1?clamp(H/620,1,1.8):1,grown=(x,y,f)=>{const z=big_();ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.translate(-x,-y);f();ctx.restore()};
function wants(){const L=waiting(B);if(!L.length||D.vis||D.kd==='house')return;const M=measure(B),have=[0,1,2,3,4].map(k=>B.stock[k]+D.home[k]+D.load[k]);let x=8;const n=L.length,w=Math.min(118,(Math.min(W,560)-64)/n);for(const q of L){const ks=[...q.w].map(Number),fs=ks.map(k=>{const f=clamp(have[k]/M,0,1);have[k]-=M;return Math.max(0,f)}),ok=fs.every(f=>f>=1),z=big_(),s=Math.min(1,w/112)*z;ctx.save();ctx.translate(x,ST+8);ctx.scale(s,s);cloth(0,0,106,50,ok?'#1f5a4e':'rgba(26,16,36,.82)',12);stamp(headOf(q.p,ok?3:4),24,33,.62);const G=g;g=ctx;const r=ks.length>2?11.5:14;ks.forEach((k,i)=>{const hx_=ks.length>2?[58,58+r*1.76,58+r*.88][i]:60+i*r*1.76,hy_=ks.length>2?[17,17,17+r*1.52][i]:25;hex(hx_,hy_,r,k,{fill:fs[i],lw:1.8})});g=G;ctx.restore();x+=w*z}}
function soundKey(){const s=$('#snd'),x=W-30,y=ST+28;ctx.save();ctx.globalAlpha=.95;ctx.fillStyle='rgba(26,16,36,.7)';ctx.beginPath();ctx.arc(x,y,19,0,TAU);ctx.fill();ctx.strokeStyle=ctx.fillStyle=C.w;ctx.lineWidth=2.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-9,y-3);ctx.lineTo(x-5,y-3);ctx.lineTo(x,y-8);ctx.lineTo(x,y+8);ctx.lineTo(x-5,y+3);ctx.lineTo(x-9,y+3);ctx.closePath();ctx.fill();ctx.beginPath();if(B.mute){ctx.moveTo(x+4,y-4);ctx.lineTo(x+11,y+4);ctx.moveTo(x+11,y-4);ctx.lineTo(x+4,y+4)}else{ctx.arc(x+1,y,6,-.8,.8);ctx.moveTo(x+8,y-7);ctx.arc(x+1,y,10,-.78,.78)}ctx.stroke();ctx.restore()}
function drawDay(dt){const q=D.q;rootN=ROOTS[q];const lit=D.vis?1:clamp(D.things.reduce((a,t)=>a+t.lit,0)/D.things.length*1.25,0,1);sunP=D.t/D.len;
 // the camera keeps the swarm in the picture, looking a little ahead
 const half=W/Z/2,look=D.hold?clamp((D.tx-D.x)*.4,-70,70):0,c=clamp(D.vis&&W<700?clamp(D.x/170,0,1)*D.things.reduce((a,t)=>a+t.x/5,0):D.x+look,D.x0+half,D.x1-half);cam+=((D.x1-D.x0<half*2?(D.x0+D.x1)/2:c)-cam)*Math.min(1,dt*4.6);
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.drawImage(skyP,0,0,W,H);if(lit>0){ctx.globalAlpha=lit;ctx.drawImage(sky,0,0,W,H);ctx.globalAlpha=1}
 // the sun is the clock
 const night=q===4||q===3,sx=lerp(-20,W+20,.08+sunP*.84),sy=lerp(GY-130*Z,ST+112,Math.sin((.1+sunP*.86)*Math.PI)),su=sprite('sun'+night+(sunP>.86),150,150,75,75,()=>{el(0,0,34,34,night?'w':'g',night?7:4,3);if(!night)for(let i=0;i<16;i++){const a=i/16*TAU;sh([Math.cos(a-.12)*40,Math.sin(a-.12)*40,Math.cos(a)*(i%2?58:66),Math.sin(a)*(i%2?58:66),Math.cos(a+.12)*40,Math.sin(a+.12)*40],i%2?'o':'y',null,1.6)}else ring(0,0,44,22,2);face(0,2,24,sunP>.86?2:0)},.6);stamp(su,sx,sy,.8*Math.max(.8,Z*.9),undefined,calm?0:Math.sin(time*.5)*.06);
 const sh_=shake>0&&!calm?Math.sin(time*70)*shake:0;shake=Math.max(0,shake-dt*22);ctx.save();ctx.translate(sh_,0);
 const fw=farC.width/DPR,fx=-((cam*.35*Z)%(54*2*Z))-120*Z+0;ctx.globalAlpha=.75;ctx.drawImage(farC,fx,GY-150*Z,fw,150*Z);ctx.globalAlpha=1;
 {const vx=(X(D.x0)),s=PX;const sx0=clamp((-vx)*DPR,0,town.width-1),sw=Math.min(W*DPR,town.width-sx0);ctx.drawImage(town,sx0,0,sw,town.height,Math.max(0,vx),0,sw/DPR,town.height/DPR)}
 if(D.rule==='light'){const x=X(D.beam);ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(40,24,70,.62)';ctx.beginPath();ctx.rect(-20,0,W+40,GY);const t=things(D.beamTo),y=Y(tall(t)-52);ctx.moveTo(x+88*Z,y);ctx.ellipse(x,y,88*Z,78*Z,0,0,TAU,true);ctx.fill('evenodd');ctx.restore();ctx.globalAlpha=.2;ctx.fillStyle='#fff1c0';ctx.beginPath();ctx.moveTo(x-10,ST);ctx.lineTo(x+10,ST);ctx.lineTo(x+86*Z,y);ctx.lineTo(x-86*Z,y);ctx.fill();ctx.globalAlpha=1}
 if(D.vis){const v=D.vis,x=X(things(2).x)+(v.st===1&&!calm?Math.sin(time*50)*2:0),f=v.left/v.need,by=GY+(D.won?0:Math.sin(time*1.5)*4*Z),out_=D.won?(1-clamp((D.len-D.t)/3.5,0,1)):0;ctx.save();ctx.translate(x,by-out_*out_*300);ctx.scale(Z,Z);ctx.globalAlpha=1-out_*out_;ctx.drawImage(GI[0],-430,-530,860,560);if(f>0){ctx.save();ctx.beginPath();ctx.rect(-430,-530+560*(1-f)*.92,860,560);ctx.clip();ctx.drawImage(GI[1],-430,-530,860,560);ctx.restore()}ctx.restore();if(!D.won)D.things.forEach(drawThing);
  if(v.st>0)for(const i of v.hit){const px=X(things(i).x),u=v.st===1?1-v.tm/1.45:1;ctx.save();ctx.globalAlpha=v.st===1?.3+u*.45:clamp(v.tm*2,0,.95);ctx.fillStyle=v.st===1?'#e8543a':'#fff1c0';ctx.beginPath();ctx.moveTo(px-20*Z*u-24*Z,0);ctx.lineTo(px+20*Z*u+24*Z,0);ctx.lineTo(px+60*Z,GY);ctx.lineTo(px-60*Z,GY);ctx.fill();ctx.restore();if(v.st===1)txt('!',px,Y(290)-Math.abs(Math.sin(time*9))*8,34*Z,'#fff1c0',{o:'#8c2a2a',ow:7})}}
 else D.things.forEach(drawThing);
 for(const p of people){const m=p.st===0?4:3,j=p.st===2&&!calm?Math.abs(Math.sin(time*3.4+p.x))*7:0,o=sprite('folk'+p.p+p.st,130,190,65,170,()=>{DYED=p.st>0;someone(p.p,{m,a:p.st===2?[-34,-98]:undefined,b:p.st>0?[36,-94]:undefined});DYED=true});stamp(o,X(p.x),GY+8*Z-j*Z,Z*.74,Z*.74*(1+Math.sin(time*2+p.x)*.012))}
 // home
 skq=Math.max(0,skq-dt*3.4);const st=D.home.reduce((a,b)=>a+b,0),gl=D.n>0&&D.n>=D.cap*.9;if(gl&&!D.dusk){const u=(time*.9)%1;hum(1,X(0),Y(198),(46+u*46)*Z,(1-u)*.9,4)}
 const sk=sprite('skep',110,110,55,60,()=>skep(0));stamp(sk,X(0),Y(196),Z*(1+Math.sin(skq*9)*skq*.12),Z*(1-Math.sin(skq*9)*skq*.12),calm?0:Math.sin(time*1.1)*.03);
 if(D.rain){const r=D.rain,x=X(r.x);if(x>-200&&x<W+200){ctx.strokeStyle='#9fc0f2';ctx.lineWidth=2.2;ctx.globalAlpha=.8;ctx.beginPath();for(let i=0;i<24;i++){const px=x+((i*37)%r.w-r.w/2)*Z,py=Y(330)+((time*420+i*53)%(330))*Z;ctx.moveTo(px,py);ctx.lineTo(px-3,py+13*Z)}ctx.stroke();ctx.globalAlpha=1;stamp(sprite('cloud',230,130,115,70,()=>{sh([-98,18,-104,-14,-66,-34,-34,-54,14,-56,48,-38,92,-28,100,12,50,26,-40,28],'i2',7);face(0,-10,24,4)}),x,Y(350)+Math.sin(time*2)*3,Z)}}
 if(D.wind){const w=D.wind,x=X(w.x),hw=w.w/2*Z;if(w.st>0){ctx.strokeStyle=C.w;ctx.lineCap='round';const k=w.st===2?1:.35;for(let i=0;i<9;i++){const u=((time*(w.st===2?1.7:.5)+i*.37)%1),px=x-w.d*hw+w.d*u*hw*2,py=Y(70+((i*61)%250));ctx.globalAlpha=k*Math.sin(u*Math.PI);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px-w.d*46*Z,py);ctx.quadraticCurveTo(px-w.d*14*Z,py-9*Z,px,py);if(w.st===2)ctx.arc(px,py-7*Z,7*Z,Math.PI/2,w.d>0?-Math.PI/2:Math.PI*1.5,w.d>0);ctx.stroke()}ctx.globalAlpha=1}}
 drawSwarm(dt);
 if(D.wasp&&D.wasp.st<3){const p=D.wasp,on=p.st<2;let y=on?tall(things(p.i))+34:0;if(p.st===2){const u=1-clamp(p.tm/1.3,0,1),y0=p.i>=0?tall(things(p.i))+34:330,y1=tall(things(p.to))+34;y=lerp(y0,y1,u)+Math.sin(u*Math.PI)*60}p.y=p.y==null?y:p.y+(y-p.y)*Math.min(1,dt*10);const tx=p.to>=0&&p.st>0?things(p.to):null;
  if(tx&&p.tm<1.35){ctx.setLineDash([2,9]);ctx.lineCap='round';ctx.strokeStyle='#f3c75a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X(p.x),Y(p.y));ctx.quadraticCurveTo(X((p.x+tx.x)/2),Y(Math.max(p.y,tall(tx))+80),X(tx.x),Y(tall(tx)+30));ctx.stroke();ctx.setLineDash([])}
  if(on){const s=clamp((D.sting||0)/.75,0,1);if(s>0){ctx.strokeStyle='#dd4a30';ctx.lineWidth=4;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),30*Z,-TAU/4,-TAU/4+s*TAU);ctx.stroke()}}
  if(p.x>-880&&p.x<880){const f=Math.floor(time*22)%2;stamp(sprite('wasp'+f,90,70,45,38,()=>waspArt(0,0,1.25,f,1),0),X(p.x)+Math.sin(time*5)*4,Y(p.y)+Math.cos(time*7)*4,Z*(D.x<p.x?-1:1),Z)}}
 drawBits(dt);
 if(D.hush>0||D.wake>0){ctx.globalAlpha=D.hush>0?.25:D.wake*.22;ctx.fillStyle='#fff1c0';ctx.fillRect(-20,0,W+40,GY);ctx.globalAlpha=1;const x=X(D.x),y=Y(hy+66);if(D.hush>0)txt('SHHH!',W/2,ST+92,30,'#fff1c0',{o:'#1b2f60',ow:8});else{for(let i=0;i<3;i++){ctx.globalAlpha=D.wake>(i+.4)/3?1:.25;txt('z',x+(i-1)*16,y-i*6,22,'#fff1c0',{o:'#1b2f60',ow:6})}ctx.globalAlpha=1}}
 ctx.restore();
 // what is about to hum just out of sight
 for(let i=0;i<D.things.length;i++){const t=things(i),x=X(t.x);if(t.k<0||!t.on||(x>6&&x<W-6))continue;if(t.st===1||t.st===2){const L=x<=6,px=L?24:W-24,py=clamp(Y(tall(t)-40),ST+96,GY-30),u=(time*(t.st===2?1.3:.7))%1;hum(t.k,px,py,16+u*18,(1-u)*(t.st===2?1:.55),3);const p=sprite('sg'+t.k,34,34,17,17,()=>{el(0,0,13,13,KD[t.k],null,2);sign(t.k,0,0,7.5,KC[t.k])},0);stamp(p,px,py,t.st===2?1.12:.8);ctx.fillStyle=C.w;ctx.beginPath();const q=L?-1:1;ctx.moveTo(px+q*21,py);ctx.lineTo(px+q*15,py-6);ctx.lineTo(px+q*15,py+6);ctx.fill()}}
 if(D.rule==='queue')grown(W/2,ST+62,()=>D.dir.next.slice(0,3).forEach((i,j)=>{const t=things(i),x=W/2+(j-1)*44,y=ST+84;if(j===0)cloth(W/2-72,y-22,144,44,'rgba(26,16,36,.85)');stamp(sprite('sg'+t.k,34,34,17,17,()=>{el(0,0,13,13,KD[t.k],null,2);sign(t.k,0,0,7.5,KC[t.k])},0),x-(t.x<D.x?-4:4),y,j?.8:1.1);txt(t.x<D.x?'‹':'›',x+(t.x<D.x?-17:17),y-1,19,C.w)}));
 if(D.belln>0){D.belln-=dt;txt('RIIING!',W/2,ST+92+Math.sin(time*40)*2,30,'#f3c75a',{o:'#8c2a2a',ow:8})}
 // whose talent just went off
 pops.forEach((p,i)=>{p.t+=dt;const u=clamp(p.t/.16,0,1),a=1-clamp((p.t-1)/.3,0,1),x=X(D.x)+(i-(pops.length-1)/2)*46,y=Y(hy+72)-ease(u)*10;ctx.save();ctx.globalAlpha=a;ctx.translate(clamp(x,30,W-30),Math.max(ST+78,y));ctx.scale(.6+.4*u,.6+.4*u);ctx.fillStyle='#5a1f2c';ctx.beginPath();ctx.arc(0,0,21,0,TAU);ctx.fill();ctx.strokeStyle='#f3c75a';ctx.lineWidth=2.6;ctx.stroke();stamp(sprite('pop'+p.b,46,46,22,26,()=>bee(0,2,1.12,0,p.b,3),0),-2,2,.86);ctx.restore()});pops=pops.filter(p=>p.t<1.3);
 wants();soundKey();
 if(say){say.t-=dt;const a=clamp(say.t*3,0,1);ctx.globalAlpha=a;const w=Math.min(W-24,360),y=GY+14;grown(W/2,y,()=>{ctx.globalAlpha=a;cloth(W/2-w/2,y,w,46,'rgba(26,16,36,.92)');txt(say.a,W/2,y+15,14,'#f3c75a');let z=14;ctx.font='500 14px "Trebuchet MS"';if(ctx.measureText(say.b).width>w-24)z=13;txt(say.b,W/2,y+32,z,C.w,{b:0})});ctx.globalAlpha=1;if(say.t<=0)say=null}
 else if(cardT){cardT.t-=dt;const u=clamp((3.2-cardT.t)*4,0,1),a=clamp(cardT.t*3,0,1);ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,GY+38);ctx.rotate(-.05*u);ctx.scale(u,u);ctx.fillStyle='#fff8e6';ctx.beginPath();ctx.roundRect(-118,-23,236,46,4);ctx.fill();ctx.strokeStyle='#2a1420';ctx.lineWidth=2;ctx.stroke();txt(cardT.s,0,0,15,'#2a1420');ctx.restore();if(cardT.t<=0)cardT=null}
 // an evening comes down over everything at the end
 if(sunP>.88){ctx.globalAlpha=(sunP-.88)*2.4;ctx.fillStyle='#120c2c';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
 // a hand shows the move, without words
 if(!D.hold&&!D.dusk){hintT+=dt;if(hintT>(B.days===0&&!B.hints.go?1.1:B.days<3?5:14)&&(D.rests||frozen)){let t=null,v=-1;for(const q of D.things)if(q.on&&q.k>=0){const s=(q.st===2?3:q.st===1?2:1)-Math.abs(q.x)/600+(X(q.x)>30&&X(q.x)<W-40?2:0);if(s>v){v=s;t=q}}if(t){const u=(hintT*.7)%1.6,d=u>.35&&u<1.35;hum(1,X(t.x),Y(60),(20+(u%1)*22),d?.9:0,3);const G=g;g=ctx;hand(X(t.x),Y(56)+(d?0:14),1.05,d);g=G}}}
 else if(D.hold&&!B.hints.full&&D.n>=D.cap&&!D.dusk){hintT+=dt;if(hintT>.7){const u=(hintT*.8)%1,G=g;g=ctx;const x=clamp(PT?PT.x:X(D.x),50,W-50),y=Math.min(GY-20,(PT?PT.y:Y(60)));ctx.globalAlpha=1-u*.6;hand(x,y-40-u*34,1.05,false);ctx.globalAlpha=1;g=G}}}
// ---- inside the hive: the comb, what the honey does, the bees, and the way out again
let room=null,VS=1;const wide=()=>W>=820&&W>H*1.1;const art=(k,s,w,h,ox,oy,f,cr)=>{const p=PX;PX=DPR*s*VS;const r=sprite(k+'@'+s.toFixed(2),w,h,ox,oy,f,cr);PX=p;return r};
const G0=f=>{const G=g;g=ctx;f();g=G},UBOT=()=>H-Math.max(SB+46,26),MIDW=()=>Math.min(W,560);
function bakeRoom(){const a=UI&&UI.m==='comb'||UI&&UI.m==='rest'||UI&&UI.m==='hatch'?0:1;room=cv(W*DPR,H*DPR);const p=PX;PX=DPR;at(room,DPR,0,0,()=>{const G=g.createLinearGradient(0,0,0,H);const c=a?['#2a1a4a','#63335e','#8c2a2a']:['#4a1a26','#7a2a26','#3a1626'];c.forEach((x,i)=>G.addColorStop(i/2,x));g.fillStyle=G;g.fillRect(0,0,W,H);g.save();g.globalAlpha=.16;g.beginPath();g.rect(0,0,W,H);g.clip();pattern(a?3:2);g.restore();
  g.globalAlpha=.9;const y=UBOT()+14;sd=5;for(let x=-20;x<W+40;x+=40){poly([x,y+44,x+20,y,x+40,y+44],a?'r':'g',null,2);poly([x+10,y+44,x+20,y+24,x+30,y+44],a?'g':'m',null,1.4);dot(x+40,y+12,2.6)}g.globalAlpha=1;g.fillStyle='#1c0f22';g.fillRect(0,y+45,W,H);g.save();g.beginPath();g.rect(0,y+48,W,H);g.clip();pattern(2);g.restore();g.strokeStyle=C.w;g.lineWidth=2.4;for(const q of[y+45,y+50]){g.beginPath();g.moveTo(0,q);g.lineTo(W,q);g.stroke()}});crackle(room,room.width,room.height,Math.round(W*H/2600),.3);PX=p}
function show(u){UI={t:0,...u};HIT=[];focus=-1;bakeRoom();const s=UI.m==='scene'?PEOPLE[UI.p].a[UI.st]||'':UI.m==='rest'?QUARTERS[quarter(B)].n:'';if(s)$('#live').textContent=s}
function endDay(){D=null;frozen=true;show({m:'comb',sel:0})}
function next(q){if(!q.length)return show({m:ripe(B)?'hatch':'rest',info:null,pg:0,jp:0});const [a,...r]=q;show({...a,q:r});if(a.m==='scene')SFX.jar(1);if(a.m==='new')SFX.glad(1);if(a.m==='bye')SFX.big();if(a.m==='end'&&a.i===2)SFX.all()}
function hit(x,y,w,h,f,n){HIT.push({x:x*VS,y:y*VS,w:w*VS,h:h*VS,f,n});if(kbd&&focus===HIT.length-1){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-2,y-2,w+4,h+4,12);ctx.stroke()}}
function key(x,y,w,h,s,f,o={}){const p=o.pulse&&!calm?1+Math.sin(time*4)*.018:1;ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(p,p);cloth(-w/2,-h/2,w,h,o.c||'#c8452f',h/2.4);txt(s,o.ic?12:0,1,o.z||18,'#fff3d6');if(o.ic)o.ic(-ctx.measureText(s).width/2-12);ctx.restore();hit(x,y,w,h,f,s)}
const sunIcon=x=>{ctx.save();ctx.translate(x,0);ctx.fillStyle='#f3c75a';ctx.beginPath();ctx.arc(0,0,7,0,TAU);ctx.fill();ctx.strokeStyle='#f3c75a';ctx.lineWidth=2.4;ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU;ctx.moveTo(Math.cos(a)*10,Math.sin(a)*10);ctx.lineTo(Math.cos(a)*14,Math.sin(a)*14)}ctx.stroke();ctx.restore()};
// ---- the comb
function combAt(){const n=cells(B),P=HEX.slice(0,n).map(([a,b])=>[1.76*(a+b/2),1.52*b]),x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));return {P,x0,x1,y0,y1}}
function drawComb(){const T=ST+6,U=UBOT(),h=U-T,wd=wide(),mw=MIDW(),L=(W-mw)/2,ph=clamp(h*.27,92,190),J=jars(B.comb),pool=J.map(j=>j.h),Wt=waiting(B);
 // those who wait, at the top, each with what they long for
 const n=Math.max(1,Wt.length),pw=wd?W*.27:(mw-52)/n;Wt.forEach((q,i)=>{const k=pool.indexOf(q.w),ok=k>=0;if(ok)pool.splice(k,1);const rh=wd?Math.min((h-10)/n,300):ph,x=wd?W*.03:L+6+pw*i,yt=wd?T+(h-rh*n)/2+rh*i:T,rw_=wd?Math.min(26,rh*.11):Math.min(15,pw*.115),s=wd?Math.min((rh-14)/172,2,(pw-rw_*5)/62):Math.min((ph-6)/172,1.3,(pw-rw_*5)/62),im=art('folkc'+q.p+ok,s,140,176,70,168,()=>someone(q.p,ok?{m:3,b:[34,-92]}:{m:4,a:[-10,-52],b:[10,-50]})),two=Math.min(pw,60*s+rw_*5.2),bx_=x+(pw-two)/2+30*s;
  stamp(im,bx_+(!wd&&n>2?5:0),yt+rh-2-(ok&&!calm?Math.abs(Math.sin(time*5+i))*5:0),s);const ks=[...q.w].map(Number),r=rw_,cx=bx_+30*s+r*2.7,cy=wd?yt+r*2.6:T+30;ctx.fillStyle=ok?'#1f5a4e':'rgba(20,10,28,.75)';ctx.strokeStyle=ok?'#f3c75a':C.w;ctx.lineWidth=ok?3:2;ctx.beginPath();ctx.roundRect(cx-r*2.1,cy-r*1.7,r*4.2,ks.length>2?r*4.7:r*3.4,12);ctx.fill();ctx.stroke();for(const [a,b,c] of[[-1.9,2.6,3.5],[-2.6,4,2]]){ctx.beginPath();ctx.arc(cx+a*r,cy+(ks.length>2?b+1.2:b-.3)*r,c,0,TAU);ctx.fill();ctx.stroke()}
  G0(()=>ks.forEach((k,j)=>hex(cx+(ks.length>2?[-.88,.88,0][j]:[-.88,.88][j])*r,cy+(ks.length>2&&j===2?1.52*r:0),r,k,{lw:2})))});
 if(!Wt.length)wrap(B.vis===0?'The visitor is ready to go. What will you make tonight?':B.house?'Nobody asks for anything. They are all listening.':'Nobody is waiting. Make whatever you like.',wd?W*.16:L+(mw-44)/2,wd?(T+U)/2-20:T+ph/2-10,wd?22:17,wd?W*.24:mw-90,C.w);
 // the cells
 const {P,x0,x1,y0,y1}=combAt(),y2=wd?T+10:T+ph+4,ch=wd?h-20:h-ph-150,r=Math.min(wd?96:54,(wd?W*.42:mw-30)/(x1-x0+2),ch/(y1-y0+2.1)),cx=W/2-(x0+x1)/2*r,cy=y2+ch/2-(y0+y1)/2*r;UI.sel=B.comb[UI.sel]===-1?UI.sel:B.comb.indexOf(-1);
 G0(()=>{for(let i=0;i<P.length;i++){const x=cx+P[i][0]*r,y=cy+P[i][1]*r,k=B.comb[i];const lit=i===UI.sel;hex(x,y,r*.965,k,{lw:lit?4:3,line:lit?'#f3c75a':C.w,bg:lit?'rgba(243,199,90,'+(.2+.12*Math.sin(time*4))+')':'rgba(20,8,18,.6)'});hit(x-r*.82,y-r*.82,r*1.64,r*1.64,()=>{if(B.comb[i]>=0){B.comb[i]=-1;UI.sel=i;SFX.no()}else{UI.sel=i;SFX.tap()}},'cell '+(i+1)+' '+(k<0?'empty':KN[k]))}
  const wish=Wt.map(q=>q.w),big=[];for(const j of J){let x=0,y=0;for(const c of j.c){x+=cx+P[c][0]*r;y+=cy+P[c][1]*r}x/=j.c.length;y/=j.c.length;const w=wish.indexOf(j.h);if(w>=0){wish.splice(w,1);ctx.fillStyle='rgba(243,199,90,.5)';ctx.beginPath();ctx.arc(x,y,r*.42*(1+Math.sin(time*5)*.08),0,TAU);ctx.fill();big.push([x,y,j.h])}else jar(x,y,r/80,j.h)}for(const b of big)jar(b[0],b[1],r/68,b[2])});
 // what is in store
 const pw2=wd?Math.min(110,(h-90)/5):Math.min(78,(mw-12)/5),r2=wd?pw2*.42:Math.min(28,pw2*.43),px0=W/2-pw2*2.5,PO=k=>wd?[W*.86+(k%2?1:-1)*r2*.95,T+10+pw2*(k+.5)]:[px0+pw2*(k+.5),U-104];for(let k=0;k<5;k++){const [x,py]=PO(k),l=left(B,k),M=measure(B),fr=clamp((B.stock[k]-B.comb.filter(c=>c===k).length*M)/M,0,1),sk=UI.no===k&&time-UI.nt<.3?Math.sin(time*60)*4:0;G0(()=>{ctx.globalAlpha=l>0?1:.6;hex(x+sk,py,r2,k,{fill:l>0?1:fr});ctx.globalAlpha=1});if(l>0){ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.arc(x+r2*.8,py-r2*.75,11,0,TAU);ctx.fill();txt(String(l>99?99:l),x+r2*.8,py-r2*.75+.5,14,'#3a1626')}
  hit(x-(wd?r2:pw2/2),py-(wd?r2:32),wd?r2*2:pw2,wd?r2*2:64,()=>{if(left(B,k)<1||UI.sel<0){UI.no=k;UI.nt=time;SFX.no();return}B.comb[UI.sel]=k;SFX.pour(k);const m=jars(B.comb);if(m.length>J.length)setTimeout(()=>SFX.jar(m.length%5),110);UI.sel=B.comb.indexOf(-1);save()},KN[k]+' '+l)}
 const any=J.length>0,poss=[0,1,2,3,4].reduce((a,k)=>a+left(B,k),0),full=UI.sel<0||poss===0,met=Wt.length&&Wt.every(q=>J.some(j=>j.h===q.w));const bw=wd?Math.min(280,W*.24):Math.min(250,mw-60),bx0=wd?W*.86-bw/2:W/2-bw/2,hd=k=>{const [x,y]=PO(k);G0(()=>hand(x,y+4+Math.abs(Math.sin(time*3))*10,wd?1.4:1))};
 if(any)key(bx0,U-54,bw,48,'Into the jars',bottle,{pulse:full||met});else if(poss<2||B.hints.comb)key(bx0,U-54,bw,48,'Keep it for tomorrow',bottle,{c:'#4a2a55',z:16});
 // the first evening: a hand shows which two go side by side
 if(!B.hints.comb&&B.comb.every(c=>c<0)&&UI.t>1.2){const k=[...(Wt[0]||{w:'01'}).w].map(Number).find(k=>left(B,k)>0);if(k!=null)hd(k)}else if(!B.hints.comb&&B.comb.filter(c=>c>=0).length===1&&UI.t>1.2){const c=B.comb.find(c=>c>=0),w=(Wt[0]||{w:'01'}).w,k=+w[0]===c?+w[1]:+w[0];if(left(B,k)>0)hd(k)}}
function bottle(){B.hints.comb=1;const o=serve(B),q=o.given.map(x=>({m:'scene',...x,st:x.st<0?1:x.st,again:x.st<0}));for(let i=0;i<o.fresh.length;i+=4)q.push({m:'new',l:o.fresh.slice(i,i+4)});if(o.bye!=null)q.push({m:'bye',i:o.bye});if(o.end)for(let i=0;i<4;i++)q.push({m:'end',i});save();for(let i=0;i<Math.min(5,o.made);i++)setTimeout(()=>SFX.jar(i),i*80);next(q)}
// ---- what the honey does
const heart=(x,y,s,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y+s);ctx.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.7,y-s*1.2,x,y-s*.35);ctx.bezierCurveTo(x+s*.7,y-s*1.2,x+s*1.6,y-s*.2,x,y+s);ctx.fill();ctx.strokeStyle=C.w;ctx.lineWidth=1.8;ctx.stroke()};
function rays(x,y,cs,a){ctx.save();ctx.globalAlpha=a;const n=20;for(let i=0;i<n;i++){const t=i/n*TAU+(calm?0:time*.06);ctx.fillStyle=KC[cs[i%cs.length]];ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(t)*1400,y+Math.sin(t)*1400);ctx.lineTo(x+Math.cos(t+.157)*1400,y+Math.sin(t+.157)*1400);ctx.fill()}ctx.restore()}
function drawScene(){const p=UI.p,P=PEOPLE[p],ks=[...UI.h].map(Number),U=UBOT(),T=ST+10,t=UI.t,th=Math.min(150,(U-T)*.34),fy=U-th-8,s=Math.min((fy-T-20)/165,W/170,2.9),x=W/2,on=t>1,u=clamp((t-1)*2.2,0,1),act=P.act[UI.st]||'jump',hh=(LOOK[p].H||104)*s;
 rays(x,fy-hh*.6,ks,.12+.2*u);let sx=1,sy=1,r=0,dy=0;const w=calm?.25:1;
 if(on){if(act==='tall'){sy=1+.2*ease(u);sx=1+.06*u}if(act==='dance'){r=Math.sin(t*6)*.13*w;dy=-Math.abs(Math.sin(t*6))*16*w}if(act==='jump')dy=-Math.abs(Math.sin(t*5))*34*w;if(act==='bow'){r=Math.sin(Math.min(1,(t-1)*.8)*Math.PI)*.4}if(act==='fly')dy=-ease(clamp((t-1)*.5,0,1))*46-Math.sin(t*2)*6*w;if(act==='sleep')r=.12*u;if(act==='shout'){sx=1+Math.sin(t*20)*.015*w}if(act==='glow'||act==='hug'){sy=1+Math.sin(t*3)*.02*w}}
 ctx.fillStyle='rgba(10,5,20,.35)';ctx.beginPath();ctx.ellipse(x,fy,60*s*.8,9*s*.8,0,0,TAU);ctx.fill();
 if(on&&act==='glow')for(let i=0;i<3;i++)hum(1,x,fy-hh*.55,(60+((time*.4+i/3)%1)*150)*Math.min(1.4,s*.6),1-((time*.4+i/3)%1),5);
 if(on&&act==='hug')for(const q of[-1,1]){const z=art('hug'+q,s*.8,130,150,65,140,()=>person({c:q<0?'g':'t',p:q<0?0:3,s:q<0?'s2':'s4',h:q<0?'short':'curls',hc:q<0?'n':'x',H:78,m:3,a:q>0?[-40,-60]:undefined,b:q<0?[40,-60]:undefined}));stamp(z,x+q*lerp(W*.7,34*s,ease(u)),fy+4,s*.95)}
 const up_=on&&['tall','dance','jump','fly','glow','hearts'].includes(act),mth=on?(act==='shout'?1:act==='sleep'?2:act==='rain'?1:3):(t>.62?1:0),im=art('sc'+p+up_+mth,s,170,204,85,190,()=>someone(p,{m:mth,...(up_?{a:[-38,-(LOOK[p].H||104)*.94],b:[38,-(LOOK[p].H||104)*.94]}:act==='shout'&&on?{a:[-16,-(LOOK[p].H||104)*.8],b:[16,-(LOOK[p].H||104)*.8]}:{})}));stamp(im,x,fy+dy,s*sx,s*sy,r);
 if(!on){const e=ease(clamp(t/.7,0,1));G0(()=>jar(lerp(W+30,x+18*s,e),lerp(fy-60,fy-hh+22*s,e),Math.min(2,s*.75)*(1-clamp((t-.7)*3.5,0,1)*.9),UI.h))}
 else{if(t<1.5){const k=(t-1)*2;for(let i=0;i<ks.length;i++)hum(ks[i],x,fy-hh+8,(20+k*170)+i*22,1-k,8*(1-k)+1)}
  if(act==='shout')for(let i=0;i<3;i++){const k=(time*1.1+i/3)%1;hum(2,x,fy-hh+10,30+k*150,(1-k)*.8,6)}if(act==='hearts')for(let i=0;i<9;i++){const k=(time*.35+i/9)%1;ctx.globalAlpha=1-k;heart(x+Math.sin(i*2.4)*W*.32,fy-40-k*(fy-T-60),9+i%3*4,i%2?'#ea8fb9':'#dd4a30');ctx.globalAlpha=1}
  if(act==='sleep')for(let i=0;i<3;i++){const k=(time*.3+i/3)%1;ctx.globalAlpha=1-k;txt('z',x+40+k*60+i*8,fy-hh-k*80,24+k*20,C.w);ctx.globalAlpha=1}if(act==='rain')G0(()=>{for(let i=0;i<20;i++){const k=(time*.6+i*.37)%1;ctx.globalAlpha=.8*(1-k);sign(3,W/2+Math.sin(i*5.1)*W*.42,T+20+k*(fy-T-20),8,KC[3])}ctx.globalAlpha=1});
  if(act==='letter')for(let i=0;i<11;i++){const k=(time*.22+i/11)%1;ctx.save();ctx.translate(x+Math.sin(i*2+k*5)*W*.36,fy-20-k*(fy-T));ctx.rotate(Math.sin(k*8+i));ctx.globalAlpha=Math.sin(k*Math.PI);ctx.fillStyle='#fff8e6';ctx.fillRect(-11,-14,22,28);ctx.fillStyle='#76a5ec';for(let j=0;j<4;j++)ctx.fillRect(-7,-9+j*6,14-(j===3?6:0),2);ctx.restore()}
  if(act==='fly')for(let i=0;i<10;i++){const a=time*1.6+i*.63;stamp(art('fb'+(i%2),1.4,34,30,17,16,()=>bee(0,2,.9,i%2)),x+Math.cos(a)*70*s*.7,fy+dy-hh*.5+Math.sin(a*1.3)*50*s*.6,1.4*(Math.sin(a)>0?-1:1),1.4)}}
 const ty=fy+22,mw=Math.min(W-28,480);cloth(W/2-mw/2,ty-8,mw,U-ty+6,'rgba(26,16,36,.9)',14);G0(()=>jar(W/2-mw/2+30,ty+24,1.05,UI.h));txt(P.n+', '+P.r,W/2+20,ty+15,Math.min(15,mw/26),'#f3c75a');txt(HONEY[UI.h][0],W/2+20,ty+34,14,KC[ks[0]]);if(on){ctx.globalAlpha=clamp((t-1.1)*3,0,1);const s_=UI.again?'It worked last time. It works again.':P.a[UI.st],hgt=wrap(s_,0,0,17,mw-36,C.w,{dry:1});wrap(s_,W/2,ty+(hgt>46?60:66),hgt>46?15:17,mw-36,C.w);ctx.globalAlpha=1}
 hit(0,0,W,H,()=>{if(UI.t<1.1)UI.t=1.1;else next(UI.q)},'next');if(on&&!UI.snd){UI.snd=1;SFX.glad(UI.st)}}
const goOn=()=>{if(UI.t>1.4&&Math.sin(time*4)>-.4){ctx.fillStyle='#f3c75a';const x=W/2+Math.min(W-28,480)/2-18,y=UBOT()-14;ctx.beginPath();ctx.moveTo(x-5,y-7);ctx.lineTo(x+6,y);ctx.lineTo(x-5,y+7);ctx.fill()}};
function drawNew(){const T=ST+16,U=UBOT(),mw=Math.min(W-28,440),n=UI.l.length,rh=Math.min(104,(U-T-54)/n),y0=(T+U)/2-(n*rh)/2+18;rays(W/2,(T+U)/2,[1,0,4],.13);txt(n>1?'Never tasted before':'Never tasted before',W/2,y0-24,21,'#f3c75a');UI.l.forEach((h,i)=>{const u=ease(clamp((UI.t-i*.16)*3,0,1)),y=y0+i*rh;ctx.save();ctx.globalAlpha=u;ctx.translate((1-u)*60,0);cloth(W/2-mw/2,y+3,mw,rh-7,'rgba(26,16,36,.88)',14);G0(()=>jar(W/2-mw/2+36,y+rh/2+2,Math.min(1.5,rh/62),h));txt(HONEY[h][0],W/2-mw/2+72,y+rh/2-13,18,'#fff3d6',{al:'left'});wrap(HONEY[h][1],W/2-mw/2+72,y+rh/2+9,14,mw-86,C.w,{al:'left',b:0});ctx.restore()});hit(0,0,W,H,()=>UI.t<.5?UI.t=2:next(UI.q),'next')}
function drawBye(){const i=UI.i,U=UBOT(),T=ST+8,t=UI.t,mw=Math.min(W-28,480),th=160,fy=U-th-10,s=Math.min((W-6)/860,(fy-T)/560),q=i+1;rays(W/2,fy-120,VISITORS[i].k,.2);const im=art('bye'+i,s,860,560,430,530,()=>GIANT[i]());stamp(im,W/2+(calm?0:Math.sin(t*2)*6),fy+16-Math.abs(calm?0:Math.sin(t*2.4))*8,s);
 cloth(W/2-mw/2,fy+22,mw,th-18,'rgba(26,16,36,.92)',14);txt(VISITORS[i].n+' goes home',W/2,fy+44,17,'#f3c75a');wrap(VISITORS[i].bye,W/2,fy+66,15,mw-34,C.w,{b:0});txt('The way is open: '+QUARTERS[q].n,W/2,fy+122,15,'#f3c75a');G0(()=>{const x=W/2-(LEADS[q]>LEADS[i]?34:0);ctx.save();ctx.translate(0,0);hex(x,fy+146-2,11,-1,{lw:2.4,line:'#f3c75a'});txt('+1',x+24,fy+145,14,C.w);if(LEADS[q]>LEADS[i]){bee(x+62,fy+146,.8,1);txt('+1',x+86,fy+145,14,C.w)}ctx.restore()});hit(0,0,W,H,()=>{if(UI.t>.6)next(UI.q)},'next')}
function beeCard(id,x,y,w,h,f){const u=ease(clamp(UI.t*3,0,1)),s=Math.min(3.2,h/92,w/62);ctx.save();ctx.globalAlpha=u;cloth(x,y,w,h,'rgba(26,16,36,.9)',16);const hv=Math.sin(time*3+x)*4*(calm?.2:1);stamp(art('bc'+id+(Math.floor(time*16)%2),s,60,56,28,32,()=>bee(0,2,1.25,Math.floor(time*16)%2,id,3)),x+w/2,y+h*.235+hv,s*.92);txt(BEES[id].n,x+w/2,y+h*.43,20,'#f3c75a');const a=wrap(BEES[id].t,x+w/2,y+h*.43+26,15,w-22,'#fff3d6');wrap(BEES[id].b,x+w/2,y+h*.43+34+a,13.5,w-22,'#e8b4a0',{b:0});ctx.restore();hit(x,y,w,h,f,BEES[id].n)}
function drawHatch(){const T=ST+12,U=UBOT(),o=offer(B),mw=Math.min(W-20,520),w=(mw-10)/o.length,h=Math.min(330,U-T-70),y=(T+U)/2-h/2+14;rays(W/2,y+h/2,[1,1,4],.12);txt('Somebody is about to hatch',W/2,y-34,W<380?17:20,'#f3c75a');txt('Who?',W/2,y-13,16,C.w);o.forEach((id,i)=>beeCard(id,W/2-mw/2+i*(w+10),y,w,h,()=>{if(UI.t<.3)return;hatch(B,id);SFX.hatch();save();show({m:ripe(B)?'hatch':'rest',info:id,pg:0,jp:0})}));if(o.length>1)txt('The other one will hatch later.',W/2,y+h+18,14,C.w,{b:0})}
// ---- the doorstep of the hive: who flies out, what they eat, and when
const DOES=['quicker wings','bigger bags','longer moments','','two drops for one'];
function mealSay(h){const c=[0,0,0,0,0];for(const x of h)c[+x]++;const d=['fly faster','carry more','moments last longer','the rain holds back','now and then two drops for one'];return c.map((n,k)=>n?(n>1?'much: ':'')+d[k]:'').filter(Boolean).join(', ')}
// a window over the doorstep: who is out there, and what they long for
function drawWindow(x,y,w,h){const Q=quarter(B),L=waiting(B),c=SKY[Q],kd=kind(B),s=Math.min((h-26)/128,1.7);ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,14);ctx.clip();const G=ctx.createLinearGradient(0,y,0,y+h);c.forEach((k,i)=>G.addColorStop(i/2,k));ctx.fillStyle=G;ctx.fillRect(x,y,w,h);
 const st=art('street'+Q,s*.8,1100,340,550,330,()=>scenery(Q,{things:QUARTERS[Q].t.map((id,i,a)=>({id,k:0,x0:i<3?-(3-i)*152+26:(i-2)*152-26}))}),.6);ctx.globalAlpha=.6;stamp(st,x+w/2,y+h-14,s*.8);ctx.globalAlpha=1;ctx.fillStyle='rgba(26,16,36,.35)';ctx.fillRect(x,y,w,h);
 if(kd==='visitor'){const z=Math.min(w/900,(h-8)/520);stamp(art('wv'+Q,z,860,560,430,530,()=>GIANT[Q]()),x+w/2+(calm?0:Math.sin(time*1.5)*4),y+h-6,z)}
 else if(kd==='house'){const z=(h-12)/330;stamp(art('wh'+(B.house||[]).join(),z,200,340,100,322,()=>quiet(B.house||[0,0,0,0,0])),x+w/2,y+h-8,z)}
 else{const n=Math.max(1,L.length),pw=w/n;L.forEach((q,i)=>{const cx=x+pw*(i+.5),z=Math.min(s*.92,pw/92),ks=[...q.w].map(Number),r=Math.min(13,pw*.11);stamp(art('w'+q.p,z,140,176,70,168,()=>someone(q.p,{m:4,a:[-10,-52],b:[10,-50]})),cx-r*1.4,y+h-8,z);ctx.fillStyle='rgba(20,10,28,.85)';ctx.strokeStyle=C.w;ctx.lineWidth=2;const bx_=cx+pw*.5-r*2.4-3,by=y+10+r*1.4;ctx.beginPath();ctx.roundRect(bx_-r*2.1,by-r*1.5,r*4.2,ks.length>2?r*4.5:r*3,10);ctx.fill();ctx.stroke();G0(()=>ks.forEach((k,j)=>hex(bx_+(ks.length>2?[-.88,.88,0][j]:[-.88,.88][j])*r,by+(ks.length>2&&j===2?1.52*r:0),r,k,{lw:1.8})))})}
 ctx.restore();ctx.strokeStyle=C.w;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x,y,w,h,14);ctx.stroke()}
function drawRest(){const wd=wide();if(wd){VS=clamp((UBOT()-ST)/530,1,2);ctx.save();ctx.scale(VS,VS)}const T=(ST+8)/VS,U=UBOT()/VS,FW=W/VS,FH=H/VS,mw=wd?Math.min(FW*.46,560):MIDW(),L=wd?FW*.02:(W-mw)/2,M=L+mw/2,h=U-T,tall_=h>470,q=quarter(B),nl=leads(B);let y=T+13;
 txt(QUARTERS[q].n,M-(B.done?0:18),y,Math.min(20,mw/17),'#f3c75a');if(B.done)txt(season(B).n+'. '+season(B).say,M,y+20,13,C.w,{b:0});y+=B.done?42:28;
 G0(()=>{for(let i=0;i<7;i++){const x=M+(i-3)*30,dn=B.done||i<B.q;hex(x,y,12,-1,{lw:i===q?3.4:1.8,line:i===q?'#f3c75a':'rgba(244,228,191,.6)',bg:dn?'#c8452f':'rgba(20,8,18,.6)'});if(dn)dot(x,y,3.4,'y');if(!B.done&&i===q){const F=PQ(q).reduce((a,p)=>a+(B.ppl[p]||0),0);txt(String(PQ(q).length*2-F||'!'),x,y+.5,13,C.w)}}});if(B.done){for(const d of[-1,1])key(M+d*(mw/2-34)-24,y-22,48,44,d<0?'‹':'›',()=>{B.place=(B.place+d+7)%7;asks(B);save();SFX.tap()},{c:'#4a2a55',z:24})}
 y+=tall_?44:36;
 // who leads
 const bs=B.bees,ss=Math.min(54,(mw-20)/Math.max(5,nl)),x0=M-ss*nl/2;for(let i=0;i<nl;i++){const id=B.lead[i],x=x0+ss*(i+.5);G0(()=>hex(x,y,ss*.49,-1,{lw:2.8,line:id?'#f3c75a':'rgba(244,228,191,.45)',bg:id?'rgba(140,42,42,.9)':'rgba(20,8,18,.5)'}));if(id){stamp(art('rb'+id,1,46,46,22,26,()=>bee(0,2,1.05,0,id)),x-1,y+(calm?0:Math.sin(time*3+i)*1.6),1);hit(x-ss/2,y-ss/2,ss,ss,()=>{UI.info=id;if(lead(B,id))SFX.no();save()},BEES[id].n+' leads')}}
 y+=ss*.5+8;
 // what she is like
 const inf=UI.info||B.lead[0],ih=62;cloth(M-mw/2+10,y,mw-20,ih,'rgba(26,16,36,.85)',12);txt(BEES[inf].n,M-mw/2+24,y+16,15,'#f3c75a',{al:'left'});ctx.font='500 13.5px "Trebuchet MS"';txt(BEES[inf].b,M+mw/2-24,y+16,13,'#e8b4a0',{al:'right',b:0});wrap(BEES[inf].t,M-mw/2+24,y+34,13.5,mw-48,'#fff3d6',{al:'left'});y+=ih+8;
 // the others, and whoever is next
 const bench=bs.filter(b=>!B.lead.includes(b)),bh=46,rows=clamp(Math.floor((U-(wd?0:62)-y-(tall_?76:60))/bh),1,3),per=Math.floor((mw-20)/48),cap=rows*per,pages=Math.max(1,Math.ceil((bench.length+(B.next.length?1:0))/cap));UI.pg=Math.min(UI.pg||0,pages-1);const arrows=pages>1,list=bench.concat(B.next.length?['?']:[]);const cp=arrows?rows*(per-2):cap,pgs=Math.ceil(list.length/cp)||1;UI.pg=Math.min(UI.pg,pgs-1);const v=list.slice(UI.pg*cp,UI.pg*cp+cp),pr=arrows?per-2:per;
 v.forEach((id,i)=>{const c=i%pr,rw=Math.floor(i/pr),nr=Math.min(pr,v.length-rw*pr),x=M+(c-(nr-1)/2)*48,yy=y+bh/2+rw*bh;if(id==='?'){const F=clamp(B.brood/brood(B),0,1);G0(()=>{ctx.save();hex(x,yy,21,-1,{lw:2.4,bg:'#1a1024'});ctx.beginPath();ctx.arc(x,yy,17,0,TAU);ctx.clip();ctx.fillStyle='#e3a02c';ctx.fillRect(x-20,yy+17-34*F,40,40);ctx.restore();ctx.globalAlpha=.9;txt('?',x,yy+1,19,'#fff3d6',{o:'#3a1626'});ctx.globalAlpha=1});hit(x-24,yy-23,48,46,()=>{UI.nx=!UI.nx;SFX.tap()},'next bee');return}
  G0(()=>hex(x,yy,21,-1,{lw:1.6,line:inf===id?'#f3c75a':'rgba(244,228,191,.5)',bg:'rgba(20,8,18,.55)'}));stamp(art('rb'+id,1,46,46,22,26,()=>bee(0,2,1.05,0,id)),x-1,yy,.86);hit(x-24,yy-23,48,46,()=>{UI.info=id;lead(B,id);SFX.tap();save()},BEES[id].n)});
 if(arrows)for(const d of[-1,1])key(M+d*(mw/2-32)-22,y+rows*bh/2-22,44,44,d<0?'‹':'›',()=>{UI.pg=(UI.pg+d+pgs)%pgs;SFX.tap()},{c:'#4a2a55',z:24});
 y+=Math.min(rows,Math.ceil(v.length/pr)||1)*bh+4;
 // breakfast
 const js=Object.keys(B.jars).filter(h=>B.jars[h]>0),all=B.ate&&!js.includes(B.ate)?[B.ate,...js]:js,jw=46,jr_=Math.max(1,Math.floor((mw-120)/jw)),jp=Math.max(1,Math.ceil(all.length/jr_)),jy=Math.min(U-(wd?44:62+34),y+(tall_?34:26));UI.jp=Math.min(UI.jp||0,jp-1);if(all.length){const l=all.slice(UI.jp*jr_,UI.jp*jr_+jr_);l.forEach((h,i)=>{const x=M+(i-(l.length-1)/2)*jw,on=B.ate===h;if(on){ctx.fillStyle='rgba(243,199,90,.4)';ctx.beginPath();ctx.arc(x,jy,23,0,TAU);ctx.fill()}G0(()=>jar(x,jy+2-(on?4:0),on?1.12:.9,h));hit(x-jw/2,jy-24,jw,46,()=>{eat(B,h);SFX.jar(i);UI.meal=B.ate?1:0;save()},HONEY[h][0])});if(jp>1)for(const d of[-1,1])key(M+d*(mw/2-32)-22,jy-22,44,44,d<0?'‹':'›',()=>{UI.jp=(UI.jp+d+jp)%jp;SFX.tap()},{c:'#4a2a55',z:24});
  const my=jy+33;if(my<U-(wd?4:58))txt(B.ate?'Breakfast: '+mealSay(B.ate):'A jar for breakfast?',M,my,13,B.ate?'#f3c75a':C.w,{b:0})}
 const wy=jy+46,wh=U-64-wy,rx=L+mw+14,rw=FW-rx-FW*.02,rt=T+46;if(wd)drawWindow(rx,rt,rw,U-66-rt);else if(wh>104)drawWindow(L+10,wy,mw-20,wh);const bw=Math.min(230,mw-60),bm=wd?rx+rw/2:M;key(bm-bw/2,U-52,bw,48,'Fly out',()=>{B.at='fly';save();newDay()},{pulse:1,ic:sunIcon,z:20});
 if(UI.nx){const o=offer(B),bw2=Math.min(FW-20,520),hh=Math.min(300,U-T-20),yy=(T+U)/2-hh/2;ctx.fillStyle='rgba(16,8,20,.8)';ctx.fillRect(0,0,FW,FH);HIT=[];txt('Next to hatch: one of these two',FW/2,yy-2,17,'#f3c75a');const w=(bw2-10)/o.length;o.forEach((id,i)=>beeCard(id,FW/2-bw2/2+i*(w+10),yy+16,w,hh-16,()=>{UI.nx=false}));hit(0,0,FW,FH,()=>{UI.nx=false},'close')}
 if(B.days===1&&UI.t>2)G0(()=>hand(bm+bw/2-26,U-30+Math.abs(Math.sin(time*3))*8,.9));if(wd){ctx.restore();VS=1}}
// ---- the end, and what comes after
const ENDS=[['The door was never locked.','Nobody had ever tried it. They thought the house was cross.'],['"I was only listening," said Mrs. Hush.','To the doorbell. To the soup. To the tax office. "You are all in tune, you know. Has nobody told you?"'],['So they told everybody.','That night the whole town hummed on purpose.'],['Honey from a Tax Office','The town goes on humming, a little different each season. Go anywhere you like.']];
function drawEnd(){const i=UI.i,U=UBOT(),T=ST+10,mw=Math.min(W-28,480),th=136,fy=U-th-8,t=UI.t;rays(W/2,fy-140,[0,1,2,3,4],i>1?.3:.14);
 if(i<2){const s=Math.min((fy-T)/330,W/210,2.3);stamp(art('endh'+i,s,200,340,100,322,()=>{if(i===0)quiet([HOUSE,HOUSE,HOUSE,HOUSE,HOUSE],1);else{bx(-84,-300,168,300,'p',2,3);bx(-60,-232,120,232,'o',3,3);bx(-50,-222,100,222,'#3a1626',null,3);el(0,-196,11,13,'y');ln([0,-222,0,-208],2.5);ring(0,-196,20,12,1.6,'y');bx(-50,-26,100,26,'n',8,2);g.save();g.translate(0,-4);g.scale(1.35,1.35);someone('hush',{m:3,a:[-31,-84],b:[31,-84]});g.restore()}}),W/2,fy+6,s)}
 else{const ids=Object.keys(PEOPLE),wide=W>700,per=wide?10:5,rs=Math.ceil(20/per),s=Math.min((fy-T-50)/(rs*78+60),W/(per*66+(wide?60:26)));for(let r=0;r<rs;r++)for(let c=0;c<per;c++){const k=r*per+c,p=ids[k];if(!p)continue;const im=art('ef'+p,s,130,190,65,170,()=>someone(p,{m:k%3?3:1,a:[-34,-96],b:[34,-96]}));stamp(im,W/2+(c-(per-1)/2)*66*s,fy-(rs-1-r)*78*s-(calm?0:Math.abs(Math.sin(time*3.7+c*.8+r))*8),s)}
  for(let k=0;k<16;k++){const a=time*.8+k*.4;stamp(art('fb'+(k%2),1.4,34,30,17,16,()=>bee(0,2,.9,k%2)),W/2+Math.cos(a)*W*.42,T+60+Math.sin(a*2.1+k)*36,1.2*(Math.sin(a)>0?-1:1),1.2)}}
 cloth(W/2-mw/2,fy+20,mw,th-14,'rgba(26,16,36,.92)',14);const a=wrap(ENDS[i][0],W/2,fy+44,18,mw-30,'#f3c75a');wrap(ENDS[i][1],W/2,fy+46+a,15,mw-34,C.w,{b:0});hit(0,0,W,H,()=>{if(UI.t>.7)next(UI.q)},'next')}
function drawRoom(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.drawImage(room,0,0,W,H);HIT=[];const big=wide()&&UI.m!=='rest',o=[W,H,ST,SB];ctx.save();if(big){VS=UI.m==='comb'?clamp((H-ST-SB)/740,1,2):clamp((H-ST-SB)/540,1,1.8);W/=VS;H/=VS;ST/=VS;SB/=VS;ctx.scale(VS,VS)}({comb:drawComb,scene:drawScene,new:drawNew,bye:drawBye,hatch:drawHatch,rest:drawRest,end:drawEnd})[UI.m]();if(UI&&['scene','new','bye','end'].includes(UI.m))goOn();[W,H,ST,SB]=o;VS=1;ctx.restore();soundKey()}
// ---- touch: a hold and a slide sideways, or a tap. Up and down belong to whoever shows this page
let PT=null;const snap=()=>({b:JSON.stringify(B),ui:UI?{...UI}:null,d:D,h:D?D.hold:false});
function undo(){const s=PT&&PT.s;PT=null;if(!s)return;if(s.ui||!s.d){const m=B.mute;B=JSON.parse(s.b);B.mute=m;D=null;UI=s.ui;bakeRoom();save()}else if(D){D.hold=false;frozen=true;B.hints=JSON.parse(s.b).hints}hintT=0}
const span=()=>{const x=D.things.filter(t=>t.on).map(t=>t.x);return [Math.min(...x)-24,Math.max(...x)+24]};
function press(x,y){B.hints.go=1;frozen=false;let b=null,d=95/Math.min(1,Z);for(const t of D.things){const e=Math.abs(X(t.x)-x)/Z;if(t.on&&e<d){d=e;b=t}}const r=b?b.x:Math.abs(x-X(0))<50*Z?0:clamp(wx(x),...span());D.hold=true;D.tx=r;PT.base=r;hintT=0}
cvs.addEventListener('pointerdown',e=>{if(PT||e.button>0)return;wake();kbd=false;PT={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),s:snap()};try{cvs.setPointerCapture(e.pointerId)}catch(_){}
 if(UI){const x=e.clientX,y=e.clientY,h=HIT.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(h)h.f()}else if(D)press(e.clientX,e.clientY)});
addEventListener('pointermove',e=>{if(!PT||e.pointerId!==PT.id)return;const dx=e.clientX-PT.x0,dy=e.clientY-PT.y0;PT.x=e.clientX;PT.y=e.clientY;if(performance.now()-PT.t<250&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx))return undo();
 if(D&&!UI&&PT.s.d&&Math.abs(dx)>7)PT.go=1;if(PT.go&&D){D.tx=clamp(PT.base+dx*2.3/Z*Math.min(1.25,Math.max(.8,390/W+.2)),...span())}});
const lift=e=>{if(!PT||e.pointerId!==PT.id)return;PT=null;if(D){if(D.hold&&D.n>=D.cap)B.hints.full=1;D.hold=false}};
addEventListener('pointerup',lift);addEventListener('pointercancel',e=>{if(PT&&e.pointerId===PT.id)undo()});
$('#snd').addEventListener('pointerdown',()=>{setMute(!B.mute)});$('#snd').addEventListener('click',e=>{if(e.detail===0)setMute(!B.mute)});$('#snd').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){setMute(!B.mute);e.preventDefault()}});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target===$('#snd')&&e.key!=='m')return;const k=e.key,l=k==='ArrowLeft'||k==='a',r=k==='ArrowRight'||k==='d',go=k==='Enter'||k===' ';if(!(l||r||go||k==='m'||k==='ArrowDown'||k==='ArrowUp'||k==='Escape'))return;e.preventDefault();wake();if(k==='m')return setMute(!B.mute);
 if(UI){kbd=true;if(l||k==='ArrowUp')focus=(focus-1+HIT.length)%Math.max(1,HIT.length);else if(r||k==='ArrowDown')focus=(focus+1)%Math.max(1,HIT.length);else if(go&&!e.repeat){const h=HIT[focus]||(HIT.length===1?HIT[0]:null);if(h)h.f()}$('#live').textContent=HIT[focus]?HIT[focus].n:''}
 else if(D){if(k==='Escape'){D.hold=false;frozen=true;return}if(l||r){if(e.repeat)return;frozen=false;B.hints.go=1;const c=D.hold?D.tx:0,o=D.things.filter(t=>t.on).map(t=>t.x).sort((a,b)=>a-b),n=l?o.filter(x=>x<c-20).pop():o.find(x=>x>c+20);if(n!=null){D.hold=true;D.tx=n;D.key=1}}else{if(D.hold&&D.n>=D.cap)B.hints.full=1;D.hold=false;frozen=false}}});
function setMute(m){B.mute=!!m;if(out)out.gain.setTargetAtTime(B.mute?0:2.2,AC.currentTime,.02);if(!B.mute)wake();$('#snd').setAttribute('aria-pressed',String(!B.mute));save()}
// ---- time
let raf=0,last=0,acc=0,ft=16;
function tick(n){raf=requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;ft+=((dt*1000)-ft)*.03;if(ft>27&&!lowres&&time>4){lowres=true;size()}time+=dt;
 if(UI){UI.t+=dt;drawRoom()}else if(D){if(!frozen){acc+=dt;if(PT&&D.hold&&performance.now()-PT.t>250&&!UI){const e=PT.x<24?-1:PT.x>W-24?1:0;if(e){PT.base=clamp(PT.base+e*330*dt,span()[0]-600,span()[1]+600);D.tx=clamp(D.tx+e*330*dt,...span())}}
   while(acc>=DT&&D&&!UI){acc-=DT;const a=D.at,x0=a>=0?D.things[a].x:0;step(D);/* a boat takes along whoever sits on it */if(a>=0&&D.at===a&&D.hold){const m=D.things[a].x-x0;D.tx+=m;if(PT)PT.base+=m}if(D.ev.length)heard()}}if(D&&!UI)drawDay(dt)}
 beats();buzzing()}
function pause(){save();asleep=true;if(PT)undo();if(D){D.hold=false;frozen=true}cancelAnimationFrame(raf);raf=0;if(AC)AC.suspend().catch(()=>{})}
function resume(){if(raf)return;asleep=false;last=performance.now();raf=requestAnimationFrame(tick);if(AC)AC.resume().catch(()=>{})}
addEventListener('blur',()=>{if(PT)undo();if(D){D.hold=false;frozen=true}});document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,90)});
// a line about where they are, for whoever is told
function told(){const q=QUARTERS[quarter(B)].n;return 'Honey from a Tax Office: '+(D?'the bees are out in ':'inside the hive, ')+q+'. '+waiting(B).map(w=>PEOPLE[w.p].n+' needs '+HONEY[w.w][0]).join('; ')+'. Honeys found: '+Object.keys(B.honey).length+' of 25. Bees: '+B.bees.length+' of 20.'}
if(B.done&&!B.ask)asks(B);size();if(B.at==='comb'){B.comb=B.comb.length===cells(B)?B.comb:Array(cells(B)).fill(-1);show({m:'comb',sel:0})}else if(B.at==='rest')show({m:ripe(B)?'hatch':'rest',info:null,pg:0,jp:0});else newDay();setMute(B.mute);resume();

/* own.js */
// Honey from a Tax Office: what the feed needs to know (see shared/page.js).
// kept: their own book while the game plays itself. goal: the thing the bees are on their way to, seen: where they have been on this trip
let kept=null,goal=-1,seen=[];
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // holds, sideways slides and taps only: a flick up or down changes games at any moment
 tell:told,
 // a quiet day in Doorbell Row: the swarm goes where it hums best, keeps clear of the wasp and brings each full load home, and the street takes on its colours
 show:{
  start(){kept=B;B=fresh();Object.assign(B,{mute:kept.mute,seed:Math.floor(Math.random()*1e6)+1,d:1,days:3,bees:['maud','fern','olive','ziggy'],lead:['maud','fern'],hints:{go:1,full:1,comb:1}});goal=-1;seen=[];cardT=null;for(const k in THINGS)B.hints['m'+k]=1;newDay()},
  step(){if(UI||!D||D.dusk||D.t>D.len*.84){B=kept;this.start();return}
   frozen=false;hintT=0;cardT=null;const P=D.wasp,bad=i=>!!P&&P.st<3&&(P.i===i&&P.st<2||P.to===i&&P.st>0&&P.tm<1.4),full=D.n>=D.cap*.95||D.n>D.cap*.5&&seen.length>3;
   if(full||goal<0&&D.n>0&&!D.hold){D.hold=false;goal=-1;seen=[];return}
   const t=goal<0?null:D.things[goal];if(t&&!bad(goal)&&(D.at!==goal||D.stay<1.7||t.st===2)){D.hold=true;D.tx=t.x;return}
   let best=-9;const was=goal;D.things.forEach((o,i)=>{if(!o.on||i===was||bad(i))return;const v=(o.st===2?1.6:o.st===1?1.3:o.st===3?-.6:0)-Math.abs(o.x-D.x)/420-(seen.includes(i)?1.2:0);if(v>best){best=v;goal=i}});
   if(goal!==was){seen.push(goal);D.hold=true;D.tx=D.things[goal].x}},
  // somebody new: the first morning begins in the same street, and the bees on the picture fly home. Anybody else is back where they were
  end(){B=kept;kept=null;say=cardT=null;bits=[];pops=[];hintT=0;const o=D;
   if(!B.days&&B.at==='fly'&&o&&!UI){D=start(B);D.x=o.x;D.v=o.v;D.x0=o.x0;D.x1=o.x1;D.things.forEach((t,i)=>{t.lit=o.things[i].lit;t.was=o.things[i].was});bees.length=Math.min(bees.length,D.nb);bees.forEach((b,i)=>{b.id=B.lead[i]||null});people.length=Math.min(people.length,1);frozen=false;return}
   D=null;UI=null;if(B.at==='comb')endDay();else if(B.at==='rest')next([]);else newDay()}
 }
});

})();
