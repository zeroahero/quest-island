/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{
'use strict';
/* SIM: the rules. No page, no drawing, no clock: runs alone in Node. */
/* families: 0 wet, 1 wood, 2 hum, 3 skitter. Each drowns one and is swallowed by another. */
const DROWNS=[2,0,3,1],FAM=['Wet','Wood','Hum','Skitter'];
const TEAM=3,STRONG=1.5,WEAK=.67,OWN=1.2,BARE=1.5,COVER=.3,MUFF=.65;
/* everything a noise can do: name, family, breath, teeth, what else.
 m muffles, e makes echo, t puts out of tune, s startles, q comes first, u swells, d makes the other shrink, b covers itself, h mends, k takes breath, g gets breath,
 r costs itself teeth, c clears its throat, o slips away after, w lands a turn later, x more on somebody troubled, y more on somebody breathing, z more when just hit, n how many times, v more when nearly quiet */
const THINGS={
plip:['Plip',0,2,3,{q:1}],tin:['Drip on a Tin',0,4,7,{}],plop:['Plop',0,6,10,{}],gurgle:['Gurgle',0,4,4,{t:1}],slosh:['Slosh',0,5,8,{}],flush:['Flush',0,9,15,{}],splut:['Splutter',0,3,3,{n:2}],
soak:['Soak In',0,4,0,{h:8}],bubble:['Bubble Over',0,5,6,{u:1}],puddle:['Puddle',0,2,0,{b:1,g:1}],drain:['Down the Drain',0,4,5,{k:3}],dribble:['Long Dribble',0,4,10,{w:1}],sock:['Wet Sock',0,4,5,{m:1}],
splash:['Cold Splash',0,5,4,{s:1,q:1}],rinse:['Rinse',0,3,4,{c:1}],
creak:['Creak',1,3,5,{}],crack:['Crack',1,5,8,{}],slam:['Slam',1,8,14,{}],groan:['Groan',1,3,3,{d:1}],rattle:['Rattle',1,4,4,{n:2}],knock:['Knock Knock',1,4,6,{q:1}],settle:['Settle',1,4,0,{h:8}],
loose:['Loose Board',1,4,4,{t:1}],splint:['Splinter',1,4,5,{x:1}],hinge:['Stiff Hinge',1,2,0,{b:1,g:1}],long:['Long Creeeak',1,4,10,{w:1}],jam:['Jam',1,5,4,{s:1,q:1}],timber:['Shiver',1,4,0,{u:2}],
tread:['Heavy Tread',1,6,9,{y:1}],oldw:['Old Wood',1,5,7,{z:1}],
mmm:['Mmm',2,3,5,{}],drone:['Drone',2,4,5,{m:1}],buzz:['Buzz',2,5,8,{}],surge:['Power Surge',2,8,16,{r:3}],low:['Low Note',2,3,3,{d:1}],warm:['Warm Up',2,3,0,{u:1,h:3}],stat:['Static',2,3,4,{e:1}],
flick:['Flicker',2,2,3,{q:1}],ring:['Ring Ring',2,5,4,{s:1,q:1}],stand:['Standby',2,2,0,{b:1,g:1}],over:['Overtone',2,5,6,{e:1}],charge:['Recharge',2,1,0,{g:6}],purr:['Purr',2,4,0,{h:6,c:1}],
along:['Hum Along',2,4,5,{x:1}],short:['Short Circuit',2,6,9,{t:1,r:2}],
scritch:['Scritch',3,2,3,{}],scratch:['Scratch',3,4,7,{}],scurry:['Scurry',3,3,4,{q:1}],gnaw:['Gnaw',3,5,5,{n:2}],rustle:['Rustle',3,3,3,{d:1}],flap:['Flap',3,5,8,{}],pounce:['Pounce',3,8,12,{q:1}],
taps:['Tap Tap Tap',3,6,4,{n:3}],tickle:['Tickle',3,4,5,{m:1}],nibble:['Nibble',3,3,4,{k:2}],hide:['Hide',3,2,0,{b:1,g:1}],bolt:['Bolt',3,4,6,{o:1}],boo:['Boo',3,5,4,{s:1,q:1}],whisper:['Whisper',3,4,4,{t:1}],
swarm:['Swarm',3,6,9,{v:1}],eight:['All Eight Legs',3,9,2,{n:8}]};
/* one quirk each: it changes a rule */
const QUIRKS={
stub:['Stubborn','From full, one blow never finishes it'],soaks:['Drinks It Up','Wet things hurt half and give it breath'],grudge:['Grudge','Swells each time it is hit hard'],early:['Light Sleeper','Always first in its first turn'],
lungs:['Long Lungs','A tap of breath gives half, not a third'],thick:['Thick Skin','Not bare in a deep breath'],show:['Show-off','Big things do a quarter more'],murmur:['Murmur','Small things do 40% more'],
contra:['Contrary','What should shrink it makes it swell'],catchy:['Catching','Who hits it goes out of tune'],clear:['Clear Voice','Never in trouble'],copy:['Copycat','Takes the quirk of whoever it meets'],
sip:['Sipper','Every hit takes a breath as well'],last:['Last Word','Hits back as it goes quiet'],hush:['Lullaby','Coming in, it takes 3 breath away'],reck:['Reckless','A third more, but loses a tooth each time'],
home:['Homebody','A fifth more in the part of the house it is from'],leave:['Quick Leaver','Mends a quarter when it slips out'],company:['Good Company','Whoever comes in after it swells'],patient:['Patient','Swells with each deep breath']};
/* the noises: name, family, teeth, breath, quickness, quirk, three things, two more it can learn and by what, part of the house, words */
const NOISES={
stair:['Third Stair',1,27,12,5,'stub',['creak','slam','hinge'],[['wet','knock'],['low','oldw']],0,'Only when nobody is on it.'],
drip:['Tap Drip',0,24,13,6,'lungs',['plip','tin','puddle'],[['wood','drain'],['bare','dribble']],0,'Counting something. Won’t say what.'],
moth:['Moth at the Lamp',3,22,12,9,'early',['scurry','flap','tickle'],[['hum','boo'],['low','swarm']],0,'Has told the lamp how it feels. Twice.'],
bed:['Old Bedframe',1,30,12,3,'thick',['crack','settle','groan'],[['bare','timber'],['skit','tread']],0,'Remembers every bounce.'],
light:['Night Light',2,26,14,7,'clear',['flick','buzz','warm'],[['last','surge'],['skit','over']],0,'Scared of the dark, so it stays on.'],
fridge:['Fridge',2,31,12,2,'patient',['mmm','drone','surge'],[['wet','charge'],['bare','along']],1,'Sings best when full.'],
bag:['Paper Bag',3,23,13,8,'contra',['rustle','scratch','hide'],[['low','boo'],['wood','taps']],1,'Nobody is in it. It just likes the attention.'],
cup:['Cupboard Knock',1,22,12,5,'grudge',['knock','rattle','hinge'],[['skit','splint'],['last','slam']],1,'Wants a cup back.'],
kettle:['Kettle',0,25,12,5,'show',['bubble','flush','plip'],[['hum','sock'],['bare','soak']],1,'Gets worked up, then clicks and is fine.'],
pipe:['Pipe Gurgle',0,26,12,4,'catchy',['gurgle','plop','soak'],[['wood','drain'],['last','flush']],2,'Mid-sentence since 1974.'],
spider:['Spider in the Bath',3,26,13,8,'murmur',['scritch','whisper','hide'],[['wet','nibble'],['last','eight']],2,'Tap dancing. It has the legs for it.'],
brush:['Toothbrush',2,23,13,8,'reck',['mmm','buzz','stat'],[['low','flick'],['wet','short']],2,'Turned itself on in the drawer. Now everyone knows.'],
cist:['Cistern',0,27,12,2,'soaks',['plop','sock','puddle'],[['bare','dribble'],['hum','flush']],2,'Always filling up about something.'],
telly:['Telly Left On',2,25,12,6,'copy',['stat','over','stand'],[['skit','ring'],['wood','drone']],3,'Talks to the sofa.'],
rings:['Curtain Rings',3,23,12,7,'leave',['gnaw','bolt','rustle'],[['hum','taps'],['pair','scurry']],3,'Make an entrance out of everything.'],
chair:['Rocking Chair',1,33,14,6,'company',['creak','timber','long'],[['bare','settle'],['skit','oldw']],3,'Saves you the seat.'],
rad:['Radiator',0,27,12,5,'grudge',['splut','tin','sock'],[['low','splash'],['hum','bubble']],3,'Has swallowed one spoon.'],
boil:['Boiler',2,30,13,3,'show',['low','surge','warm'],[['wet','drone'],['bare','charge']],4,'Has a whole weather down there.'],
wash:['Washing Machine',2,29,12,4,'last',['buzz','along','stat'],[['low','surge'],['pair','over']],4,'Walks a little further every spin.'],
mouse:['Mouse, Probably',3,18,12,9,'sip',['nibble','scurry','hide'],[['wood','gnaw'],['last','pounce']],4,'Says it is not a mouse.'],
door:['Door That Was Shut',1,27,12,5,'hush',['slam','jam','creak'],[['hum','long'],['low','splint']],4,'It was. You checked.'],
raft:['Rafter',1,32,13,3,'home',['crack','groan','oldw'],[['wet','tread'],['last','slam']],5,'Holding up everything. Mentions it.'],
shut:['Shutter',1,25,12,7,'reck',['rattle','knock','loose'],[['skit','slam'],['pair','jam']],5,'Applauds the weather.'],
rain:['Rain on the Skylight',0,24,14,7,'murmur',['splut','plip','rinse'],[['wood','gurgle'],['pair','slosh']],5,'Knows one song. It is a good song.'],
wall:['Something in the Wall',3,26,12,6,'catchy',['scratch','whisper','boo'],[['bare','gnaw'],['hum','swarm']],5,'It would rather not be named.'],
bath:['Bath Drain',0,25,12,3,'sip',['drain','slosh','puddle'],[['low','flush'],['skit','gurgle']],2,'The rudest one. Very proud.'],
clock:['Hall Clock',2,30,14,1,'patient',['mmm','along','stand'],[['last','ring'],['bare','surge']],3,'Right twice a day, and smug about it.'],
wind:['Wind Under the Door',3,24,14,7,'leave',['rustle','flap','bolt'],[['wet','whisper'],['low','pounce']],3,'Just passing. Always just passing.'],
gutter:['Gutter',0,28,12,5,'home',['slosh','splash','dribble'],[['skit','sock'],['last','plop']],5,'Collects leaves. Has a system.'],
leaf:['Leaf on the Roof',3,24,13,10,'early',['scritch','bolt','tickle'],[['wood','scratch'],['pair','boo']],5,'Going places. Well, one place.'],
fuse:['Fuse Box',2,26,13,8,'clear',['short','flick','charge'],[['wet','surge'],['pair','over']],6,'One bad mood from candles.'],
floor:['Floor That Remembers',1,34,14,5,'copy',['tread','loose','settle'],[['last','slam'],['bare','timber']],6,'Every step anybody took. In order.'],
/* these belong to people and animals. They never come along */
cat:['A Purr',2,26,12,5,'thick',['purr','mmm','ring'],[],0,''],sis:['Talking in Her Sleep',3,24,13,7,'contra',['whisper','scratch','boo'],[],0,''],
dog:['A Dream of Running',3,27,12,8,'show',['scurry','pounce','flap'],[],1,''],dad:['Quiet Chewing',1,30,12,3,'stub',['crack','rattle','settle'],[],1,''],
fish:['Glub',0,24,14,6,'soaks',['bubble','plip','drain'],[],2,''],mum:['Shower Song',0,28,13,5,'lungs',['slosh','soak','splash'],[],2,''],
bird:['Hello Hello',3,25,13,9,'copy',['taps','rustle','boo'],[],3,''],gran:['The Snore',2,34,13,1,'patient',['surge','drone','low'],[],3,''],
toad:['A Burp',0,29,12,3,'catchy',['plop','sock','gurgle'],[],4,''],uncle:['Trombone, Badly',2,30,13,4,'show',['buzz','surge','over'],[],4,''],
owl:['Who',3,27,13,6,'hush',['pounce','whisper','rustle'],[],5,''],aunt:['Knitting',1,28,14,7,'murmur',['creak','loose','hinge'],[],5,''],
milk:['Milk Bottles, 5 a.m.',1,27,13,8,'reck',['rattle','slam','jam'],[],6,''],house:['The House Itself',1,38,15,3,'clear',['slam','groan','settle'],[],6,'']};
const MINE=Object.keys(NOISES).filter(k=>NOISES[k][7].length);
/* the parts of the house and what each does to a noise */
const PARTS=[['Bedroom','',''],['Kitchen','lend','The fridge lends everybody a breath'],['Bathroom','tiles','The tiles say every hit again, softer'],['Front Room','carpet','The carpet swallows two teeth of every hit'],
['Cellar','dark','Down here the slowest goes first'],['Attic','draught','A deep breath fills you up. A small one hardly helps'],['The Other Hallway','once','Nobody does the same thing twice running'],['Next Door','','']];
/* who is where: k id, who (w wild, p a person or animal), t their team, a how clever, s how awake, give what comes along, two pairs */
const Wi=(k,t,a,s,o)=>({k,who:'w',give:k,t:[k,...t],a,s,...o}),Pe=(k,name,say,after,t,a,s,o)=>({k,who:'p',name,say,after,t:[k,...t],a,s,...o});
const MEET=[
[Wi('drip',[],0,.5),Wi('moth',[],0,.62),Wi('light',['drip'],0,.6),Wi('bed',['moth'],1,.6),
 Pe('cat','Biscuit the cat','She isn’t asleep. She is ignoring you.','Fine. You may stroke the good ear.',['moth'],1,.68),Pe('sis','Your sister Odette','“No, you put the penguin back.”','“…the penguin is happy now.”',['light','stair'],1,.7,{boss:1})],
[Wi('fridge',['bag'],1,.68),Wi('bag',['cup'],1,.7),Wi('cup',['kettle'],1,.75),Wi('kettle',['fridge'],1,.78),
 Pe('dog','Admiral, a dog, asleep','Chasing something. It’s winning.','He caught it. It was a biscuit.',['bag','cup'],1,.74,{two:1}),Pe('dad','Dad, who isn’t here','He is eating cheese in the dark. You saw nothing.','“We never tell your mother.”',['fridge','cup'],1,.78,{boss:1})],
[Wi('pipe',['drip'],1,.78),Wi('spider',['pipe'],1,.8),Wi('brush',['spider','kettle'],1,.76),Wi('cist',['brush'],2,.8),
 Pe('fish','Gerald the goldfish','Has forgotten why he is cross. Still cross.','Has forgotten he lost.',['cist','pipe'],1,.8),Pe('mum','Mum, in the shower, at 2 a.m.','She only knows the chorus.','She heard you hum along. She pretends she didn’t.',['bath','spider'],2,.82,{boss:1,give:'bath'})],
[Wi('telly',['rings'],2,.8),Wi('rings',['chair','moth'],1,.8,{two:1}),Wi('chair',['rad'],2,.84),Wi('rad',['telly','cup'],2,.78),
 Pe('bird','Mister Pockets, a parrot','He does the doorbell. He does everyone.','He does you, now. It’s quite good.',['rings','telly'],2,.82,{give:'wind'}),Pe('gran','Grandad','The windows lean in when he breathes in.','He says he was only resting his eyes.',['clock','chair'],2,.84,{boss:1,give:'clock'})],
[Wi('boil',['wash'],2,.85),Wi('wash',['mouse','rad'],2,.8,{two:1}),Wi('mouse',['door'],2,.88),Wi('door',['boil','cist'],2,.82),
 Pe('toad','A toad. Nobody’s toad','Has lived here longer than you. Pays nothing.','You are allowed to stay.',['pipe','wash'],2,.86),Pe('uncle','Uncle Bo','“They said practise where nobody can hear.”','“Somebody heard! Was it good? Don’t tell me.”',['boil','door'],2,.88,{boss:1})],
[Wi('raft',['shut'],2,.9),Wi('shut',['rain','leaf'],2,.84,{two:1}),Wi('rain',['wall'],2,.92),Wi('wall',['raft','light'],2,.86),
 Pe('owl','An owl who came in','Who? Who? You explain. Who?','Oh. You.',['leaf','raft'],2,.88,{give:'leaf'}),Pe('aunt','Great-Aunt Ida','She moved into the attic in March. Nobody noticed.','She has knitted you an ear.',['gutter','rain'],2,.92,{boss:1,give:'gutter'})],
[Wi('fuse',['wash','telly'],2,.9),Wi('floor',['clock','stair'],2,.92),Pe('milk','The milk, 5 a.m.','It is nearly morning. It isn’t morning.','Two pints. One is for you.',['shut','brush'],2,.92,{two:1}),
 Pe('house','The house itself','It has been listening to you, too.','It creaks once. That’s its way of saying well done.',['floor','boil'],2,.9,{boss:1}),{k:'hush',who:'s',name:'Nothing at all',t:[],a:0,s:1,end:1}]];
/* the same dice everywhere */
const rnd=s=>{s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const unit=(id,things,s=1)=>{const n=NOISES[id],hp=Math.max(6,Math.round(n[2]*s));return{id,f:n[1],hp,top:hp,mx:Math.max(hp,n[2]),br:n[3],bx:n[3],q:n[4],k:n[5],k0:n[5],mv:(things||n[6]).slice(0,3),am:0,at:0,cov:0,bare:0,new:1,ch:null,used:'',cool:0,took:0,big:0,log:{}}};
/* a meeting: two sides, one or two sounding at once. Every choice of theirs is made before yours and shown */
const begin=({mine,foes,part=0,a=1,two=0,seed=1,rule})=>{const n=two&&mine.length>1&&foes.length>1?2:1,s={r:seed|0,part,rule:rule??PARTS[part][1],a,n,turn:0,side:[{u:mine,on:n>1?[0,1]:[0]},{u:foes,on:n>1?[0,1]:[0]}],plan:[],need:-1,over:0,ev:[]};
 for(const e of [0,1])for(let i=0;i<n;i++)enter(s,e,i,1);s.plan=think(s,1);s.ev=[];return s};
const at=(s,e,i)=>s.side[e].u[s.side[e].on[i]],alive=u=>u&&u.hp>0,ev=(s,o)=>{if(s.a<0)return;o.v=s.side.map(d=>d.u.map(u=>[u.hp,u.br,u.am,u.at,u.cov,u.bare,u.ch?1:0]));o.o=s.side.map(d=>d.on.slice());s.ev.push(o)};
const bench=(s,e)=>s.side[e].u.map((u,i)=>i).filter(i=>s.side[e].u[i].hp>0&&!s.side[e].on.includes(i));
const foeOf=(s,e,i)=>alive(at(s,1-e,i))?i:s.n>1&&alive(at(s,1-e,1-i))?1-i:-1;
function enter(s,e,i,first){const u=at(s,e,i);u.new=1;u.at=0;u.cov=u.bare=0;u.ch=null;u.used='';u.k=u.k0;const j=foeOf(s,e,i),v=j<0?null:at(s,1-e,j);if(u.k==='copy'&&v&&v.k!=='copy'){u.k=v.k;ev(s,{t:'quirk',e,i})}
 if(u.k==='hush'&&v){v.br=Math.max(0,v.br-3);ev(s,{t:'quirk',e,i});ev(s,{t:'sip',e:1-e,i:j})}if(s.side[e].warm&&!first){swell(s,e,i,1);s.side[e].warm=0}}
const swell=(s,e,i,d)=>{const u=at(s,e,i);if(d<0&&u.k==='contra')d=-d;const b=u.at;u.at=Math.max(-2,Math.min(3,u.at+d));if(u.at!==b)ev(s,{t:u.at>b?'up':'down',e,i})};
const cost=(u,id)=>THINGS[id][2]+(u.am===3?2:0);
const can=(s,u,id)=>u.br>=cost(u,id)&&!((s.rule==='once'||THINGS[id][4].b)&&u.used===id)&&!(u.ch&&THINGS[id][4].w);
const fits=(a,b)=>DROWNS[a]===b?STRONG:DROWNS[b]===a?WEAK:1;
/* how many teeth one go of a thing takes. The numbers on the cards come from here too */
/* nobody can mend for ever: from the 18th turn on everything gets louder, for both sides */
const late=s=>1+.07*Math.max(0,(s.turn|0)-(s.mid?1:0)-17);
const teeth=(s,u,v,id)=>{const [,f,c,p,x]=THINGS[id];if(!p)return 0;let m=p*fits(f,v.f)*(f===u.f?OWN:1)*(1+.25*u.at);if(u.am===1)m*=MUFF;if(x.x&&v.am)m*=1.6;if(x.y&&v.bare)m*=1.35;if(x.z&&s.mid&&u.took)m*=1.5;if(x.v&&u.hp<=u.mx/3)m*=1.6;
 if(u.k==='show'&&c>=7)m*=1.25;if(u.k==='murmur'&&c<=3)m*=1.4;if(u.k==='reck')m*=1.33;if(u.k==='home'&&NOISES[u.id][8]===s.part)m*=1.2;if(v.k==='soaks'&&f===0)m*=.5;if(v.bare&&v.k!=='thick')m*=BARE;if(v.cov)m*=COVER;
 m=Math.round(m*late(s));if(s.rule==='carpet')m-=2;return Math.max(v.cov?0:1,m)};
const breath=(s,u,deep)=>s.rule==='draught'?(deep?u.bx:2):Math.round(u.bx*(deep?2/3:u.k==='lungs'?.5:1/3));
const first=(s,u,a)=>a.k==='s'?99:a.k!=='m'?50:(THINGS[a.id][4].q?20:0)+(u.k==='early'&&u.new?40:0)+(s.rule==='dark'?-u.q:u.q)*.5;
function hurt(s,e,i,d,f,soft){const v=at(s,e,i);if(!alive(v))return 0;const full=v.hp>=(v.top??v.mx);if(v.k==='stub'&&full&&d>=v.hp){d=v.hp-1;ev(s,{t:'quirk',e,i})}d=Math.min(d,v.hp);v.hp-=d;if(!soft){v.took+=d;v.log.hit=1}ev(s,{t:'hit',e,i,d,f,soft:soft?1:0,hp:v.hp});
 if(v.hp>0&&v.hp<=6)v.log.low=1;if(v.hp<=0){if(v.k==='company')s.side[e].warm=1;ev(s,{t:'quiet',e,i})}return d}
function trouble(s,e,i,n){const v=at(s,e,i);if(!alive(v)||v.am||v.cov)return;if(v.k==='clear'){ev(s,{t:'quirk',e,i});return}v.am=n;ev(s,{t:'am',e,i,n})}
function strike(s,e,i,id,j,late){const u=at(s,e,i),[,f,c,p,x]=THINGS[id];j=j>=0&&alive(at(s,1-e,j))?j:foeOf(s,e,i);if(j<0)return;const v=at(s,1-e,j);let sum=0;ev(s,{t:'go',e,i,j,id,late:late?1:0});
 for(let n=0;n<(x.n||1)&&v.hp>0;n++)sum+=hurt(s,1-e,j,teeth(s,u,v,id),f);
 if(v.k==='soaks'&&f===0&&p){v.br=Math.min(v.bx,v.br+3);ev(s,{t:'quirk',e:1-e,i:j})}
 if(v.hp>0){if(!v.cov||x.d){if(x.m)trouble(s,1-e,j,1);if(x.e)trouble(s,1-e,j,2);if(x.t)trouble(s,1-e,j,3)}if(x.d&&!v.cov)swell(s,1-e,j,-1);if(v.k==='grudge'&&sum>=6)swell(s,1-e,j,1);if(v.k==='catchy'&&sum)trouble(s,e,i,3);
  if(x.s&&!v.cool&&!v.cov){v.cool=2;v.shy=1;ev(s,{t:'boo',e:1-e,i:j})}}
 else{u.log.won=1;u.log['f'+v.f]=1;if(v.k==='last'){ev(s,{t:'quirk',e:1-e,i:j});hurt(s,e,i,5,v.f)}}
 const k=(x.k||0)+(u.k==='sip'&&sum?1:0);if(k&&v.br){const g=Math.min(k,v.br);v.br-=g;u.br=Math.min(u.bx,u.br+g);ev(s,{t:'sip',e:1-e,i:j})}}
function act(s,e,i,a){const u=at(s,e,i);if(!alive(u))return;if(u.shy){u.shy=0;ev(s,{t:'lost',e,i});return}
 if(a.k==='w'||a.k==='r'){const g=breath(s,u,a.k==='r');u.br=Math.min(u.bx,u.br+g);u.used='';ev(s,{t:a.k==='r'?'deep':'air',e,i});if(a.k==='r'){u.log.bare=(u.log.bare||0)+1;if(u.am){u.am=0;ev(s,{t:'clean',e,i})}if(u.k==='patient')swell(s,e,i,1)}return}
 const id=a.id,[,f,c,p,x]=THINGS[id];if(!can(s,u,id)){u.br=Math.min(u.bx,u.br+breath(s,u,0));u.used='';ev(s,{t:'air',e,i});return}
 u.br-=cost(u,id);u.used=id;if(x.w){u.ch={id,j:a.j??i,n:1};ev(s,{t:'wind',e,i,id});return}
 if(p)strike(s,e,i,id,a.j??i);else ev(s,{t:'self',e,i,id});if(!alive(u))return;
 if(x.b)ev(s,{t:'cov',e,i});if(x.h){const h=Math.min(x.h,u.mx-u.hp);u.hp+=h;ev(s,{t:'mend',e,i,d:h})}if(x.g)u.br=Math.min(u.bx,u.br+x.g);if(x.u)swell(s,e,i,x.u);if(x.c&&u.am){u.am=0;ev(s,{t:'clean',e,i})}
 const r=(x.r||0)+(u.k==='reck'&&p?1:0);if(r&&u.hp>1)hurt(s,e,i,Math.min(r,u.hp-1),f,1);
 if(x.o){const b=bench(s,e);if(b.length)swap(s,e,i,b[0])}}
function swap(s,e,i,k){const u=at(s,e,i);if(alive(u)){if(u.k==='leave'){const h=Math.min(Math.round(u.mx/4),u.mx-u.hp);u.hp+=h}if(u.k==='company')s.side[e].warm=1;u.at=0;u.ch=null}s.side[e].on[i]=k;enter(s,e,i);ev(s,{t:'in',e,i,k})}
/* one turn. acts: what each of yours does. {k:'m',id,j} a thing, {k:'w'} a breath, {k:'r'} a deep one, {k:'s',to} somebody else comes in */
function turn(s,acts){if(s.over||s.need>=0)return s;s.ev=[];s.turn++;s.mid=1;const q=[];for(let i=0;i<s.n;i++){if(alive(at(s,0,i)))q.push([0,i,acts[i]||{k:'w'},at(s,0,i)]);if(alive(at(s,1,i)))q.push([1,i,s.plan[i]||{k:'w'},at(s,1,i)])}
 for(const [e,i,a,u] of q){u.took=0;u.cov=a.k==='m'&&THINGS[a.id][4].b&&can(s,u,a.id)?1:0;u.bare=a.k==='r'?1:0;u.w=first(s,u,a)}
 q.sort((a,b)=>b[3].w-a[3].w||a[0]-b[0]);
 for(const [e,i,a,u] of q){if(at(s,e,i)!==u)continue;if(a.k==='s'){if(alive(u)&&s.side[e].u[a.to]?.hp>0&&!s.side[e].on.includes(a.to))swap(s,e,i,a.to)}else act(s,e,i,a)}
 for(const e of [0,1])for(let i=0;i<s.n;i++){const u=at(s,e,i);if(!alive(u))continue;if(u.ch){if(u.ch.n-->0);else{const c=u.ch;u.ch=null;strike(s,e,i,c.id,c.j,1)}}}
 for(const e of [0,1])for(let i=0;i<s.n;i++){const u=at(s,e,i);if(!alive(u))continue;const m=(u.am===2?1/3:0)+(s.rule==='tiles'?.25:0);if(m&&u.took)hurt(s,e,i,Math.max(1,Math.round(u.took*m)),-1,1);if(!alive(u))continue;if(s.rule==='lend')u.br=Math.min(u.bx,u.br+1);
  u.new=0;u.cov=u.bare=0;u.shy=0;if(u.cool)u.cool--}
 s.mid=0;return settle(s)}
function settle(s){for(let i=0;i<s.n;i++)if(!alive(at(s,1,i))){const b=bench(s,1);if(b.length){let k=b[0];if(s.a>1){const v=at(s,0,i);k=b.slice().sort((x,y)=>fits(s.side[1].u[y].f,v.f)-fits(s.side[1].u[x].f,v.f))[0]}s.side[1].on[i]=k;enter(s,1,i);ev(s,{t:'in',e:1,i,k})}}
 const l=[0,1].map(e=>s.side[e].u.some(alive));if(!l[1])s.over=1;else if(!l[0])s.over=-1;if(s.over){ev(s,{t:'over',w:s.over});return s}
 s.need=-1;for(let i=0;i<s.n;i++)if(!alive(at(s,0,i))){const b=bench(s,0);if(b.length===1){s.side[0].on[i]=b[0];enter(s,0,i);ev(s,{t:'in',e:0,i,k:b[0]})}else if(b.length){s.need=i;break}}
 if(s.need<0)s.plan=think(s,1);return s}
const come=(s,k)=>{if(s.need<0||!bench(s,0).includes(k))return s;s.ev=[];s.side[0].on[s.need]=k;enter(s,0,s.need);ev(s,{t:'in',e:0,i:s.need,k});s.need=-1;return settle(s)};
/* what somebody could do now */
const options=(s,e,i,swaps)=>{const u=at(s,e,i),o=[];if(!alive(u))return[{k:'w'}];for(const id of u.mv)if(can(s,u,id)){const js=s.n>1&&THINGS[id][3]?[0,1].filter(j=>alive(at(s,1-e,j))):[i];for(const j of js)o.push({k:'m',id,j})}if(u.br<u.bx){o.push({k:'w'});o.push({k:'r'})}else if(!o.length)o.push({k:'w'});if(swaps)for(const k of bench(s,e))o.push({k:'s',to:k});return o};
const worth=(s,e)=>{let t=0;for(const d of [0,1]){let v=0;for(const u of s.side[d].u)if(u.hp>0)v+=.35+u.hp/u.mx+u.br/u.bx*.22+u.at*.07-(u.am?.12:0)+(u.ch?.18:0);t+=d===e?v:-v}return t+(s.over?(s.over>0)===(e===0)?3:-3:0)};
const copy=s=>{const c=JSON.parse(JSON.stringify(s));c.a=-1;return c};
const quick=(s,e,i)=>{let b={k:s.side[e].u[s.side[e].on[i]].br<4?'r':'w'},m=0;const u=at(s,e,i),j=foeOf(s,e,i);if(j<0||!alive(u))return b;for(const id of u.mv)if(can(s,u,id)){const d=Math.min(at(s,1-e,j).hp,teeth(s,u,at(s,1-e,j),id)*(THINGS[id][4].n||1));if(d>m){m=d;b={k:'m',id,j}}}return b};
/* the others: 0 half asleep, 1 goes for what looks good, 2 thinks about what you could do. They never see your choice */
function think(s,e){const out=[];for(let i=0;i<s.n;i++){const u=at(s,e,i);if(!alive(u)){out.push({k:'w'});continue}if(s.a<0){out.push(quick(s,e,i));continue}const o=options(s,e,i,s.a>1);
  if(s.a===0){const p=o.filter(x=>x.k==='m'&&THINGS[x.id][3]);out.push(p.length&&rnd(s)<.75?p[Math.floor(rnd(s)*p.length)]:u.br>=6&&p.length?p[0]:{k:rnd(s)<.6?'w':'r'});continue}
  const mine=s.a>1?options(s,1-e,i,0):[quick(s,1-e,i)];let top=[];for(const a of o){let v=0,lo=9;for(const m of mine){const c=copy(s),me=[],th=[];for(let k=0;k<s.n;k++){th[k]=k===i?a:out[k]||quick(s,e,k);me[k]=k===i?m:quick(s,1-e,k)}c.plan=e?th:me;turn(c,e?me:th);const w=worth(c,e);v+=w;lo=Math.min(lo,w)}v=v/mine.length*.6+lo*.4;if(a.k==='s')v-=.12;top.push([v,a])}
  top.sort((a,b)=>b[0]-a[0]);const near=top.filter(t=>t[0]>top[0][0]-(s.a>1?.05:.12));out.push(near[Math.floor(rnd(s)*near.length)][1])}return out}
/* what the best listener would do, knowing what they are about to do. For the bots, and for the hand that shows a first move */
function best(s,deep=1){const out=[];for(let i=0;i<s.n;i++){if(!alive(at(s,0,i))){out.push({k:'w'});continue}let b=null,m=-99;for(const a of options(s,0,i,1)){const c=copy(s);c.plan=s.plan;const acts=[];for(let k=0;k<s.n;k++)acts[k]=k===i?a:out[k]||quick(s,0,k);turn(c,acts);let v=worth(c,0);
   if(deep&&!c.over&&c.need<0){let w=-99;for(const x of options(c,0,i,0)){const d=copy(c);d.plan=c.plan;const ac=[];for(let k=0;k<s.n;k++)ac[k]=k===i?x:quick(c,0,k);turn(d,ac);w=Math.max(w,worth(d,0))}v=v*.4+w*.6}if(v>m){m=v;b=a}}out.push(b)}return out}
/* what a noise picks up from what happened to it */
const LEARN={wet:u=>u.log.f0,wood:u=>u.log.f1,hum:u=>u.log.f2,skit:u=>u.log.f3,low:u=>u.hp>0&&u.log.low,bare:u=>u.log.bare>=2,last:u=>u.log.won&&u.log.alone,pair:u=>u.log.pair};
const WHY={wet:'It outlasted something wet',wood:'It outlasted something wooden',hum:'It outlasted a hum',skit:'It outlasted a skitter',low:'It nearly went quiet, and didn’t',bare:'It took deep breaths',last:'It was the last one sounding',pair:'It sounded together with another'};
const HOW={wet:'outlast something wet',wood:'outlast something wooden',hum:'outlast a hum',skit:'outlast a skitter',low:'nearly go quiet, and win',bare:'two deep breaths in one night',last:'win as the last one left',pair:'win side by side'};
/* END SIM */

/* ---------- drawing: everything is a ballpoint line on dark blue paper */
const $=i=>document.getElementById(i),C=$('c');let g=C.getContext('2d');const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const PAPER='#141c40',DEEP='#0e1533',LIFT='#1c2754',LIFT2='#263369',WHITE='#eef0ff',SOFT='#aab4e6',FAINT='#5b69ab';
const INK=['#6fd3e6','#f2ab52','#f58ab4','#bfe06c'],INK2=['#8fa8ff','#f27a5e','#c79bff','#f4e27a'];
let W=390,H=844,top0=0,bot0=0,TOP=8,BOT=798,DPR=1,Z=1,calm=false,now=0;
const hash=n=>{let t=Math.imul(n^n>>>15,0x2c1b3c6d);t=Math.imul(t^t>>>12,0x297a2d39);return((t^t>>>15)>>>0)/4294967296};
let pr=1;const pj=()=>hash(pr++)-.5;
/* a pen line through points: twice over, never quite the same */
function pen(p,col=SOFT,w=1.2,shut,fill){if(fill){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=fill;g.fill()}
 if(!col)return;g.strokeStyle=col;g.lineJoin=g.lineCap='round';for(let k=0;k<2;k++){g.lineWidth=k?w*.6:w;g.globalAlpha=(k?.45:.95)*penA;g.beginPath();const n=p.length;for(let i=0;i<n+(shut?1:0);i++){const q=p[i%n],x=q[0]+pj()*1.6*w*(k?1.5:.6),y=q[1]+pj()*1.6*w*(k?1.5:.6);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.globalAlpha=1}
let penA=1;
const box=(x,y,w,h,col,lw,fill)=>pen([[x,y],[x+w/2,y+pj()],[x+w,y],[x+w,y+h/2],[x+w,y+h],[x+w/2,y+h+pj()],[x,y+h],[x,y+h/2]],col,lw,1,fill);
const oval=(x,y,a,b,col,lw,fill,f=0,t=TAU)=>{const p=[],n=Math.max(10,Math.min(40,(a+b)*.6|0));for(let i=0;i<=n;i++){const k=f+(t-f)*i/n;p.push([x+a*cos(k),y+b*sin(k)])}pen(p,col,lw,t-f>=TAU-.01,fill)};
const line=(x,y,X,Y,col,lw)=>pen([[x,y],[(x+X)/2+pj()*2,(y+Y)/2+pj()*2],[X,Y]],col,lw);
/* a smooth line through points */
const bend=(p,shut,n=8)=>{const o=[],L=p.length,at=i=>shut?p[(i+L)%L]:p[clamp(i,0,L-1)];for(let i=0;i<(shut?L:L-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*u+(3*b[z]-a[z]-3*c[z]+d[z])*v)))}}if(!shut)o.push(p[L-1]);return o};
const curve=(p,col,lw,shut,fill)=>pen(bend(p,shut),col,lw,shut,fill);
/* shading: slanted strokes inside a shape */
function hatch(p,col=FAINT,gap=5,ang=-.8,al=.5){g.save();g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.clip();let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 const X=(a+c)/2,Y=(b+d)/2,r=Math.hypot(c-a,d-b)/2+4,u=cos(ang),v=sin(ang);g.globalAlpha=al*penA;g.strokeStyle=col;g.lineWidth=.9;g.beginPath();for(let k=-r;k<r;k+=gap){const j=pj()*gap*.6;g.moveTo(X-v*(k+j)-u*r,Y+u*(k+j)-v*r);g.lineTo(X-v*(k-j)+u*r,Y+u*(k-j)+v*r)}g.stroke();g.restore()}
const rc=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const FONT='"Avenir Next","Trebuchet MS","Segoe UI",system-ui,sans-serif',NAMEF='Georgia,"Times New Roman",serif';
const type=(s,x,y,z=15,col=WHITE,al='center',f=FONT,st='600')=>{g.font=`${st} ${z}px ${f}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)};
const wide=(s,z,f=FONT,st='600')=>{g.font=`${st} ${z}px ${f}`;return g.measureText(s).width};
const lines=(s,w,z,f=FONT,st='600')=>{const o=[];let l='';for(const k of s.split(' ')){if(l&&wide(l+' '+k,z,f,st)>w){o.push(l);l=k}else l=l?l+' '+k:k}if(l)o.push(l);return o};
const para=(s,x,y,w,z=16,col=WHITE,al='center',f=FONT,st='600')=>{const L=lines(s,w,z,f,st);L.forEach((l,i)=>type(l,x,y+i*z*1.32,z,col,al,f,st));return L.length*z*1.32};
const fitz=(s,w,z,min=13,f=FONT,st='600')=>{while(z>min&&wide(s,z,f,st)>w)z-=.5;return z};

/* the figures: one endless line drawn with toothed wheels. [turns q, teeth p, how far the pen sits from the middle, a second small wheel: teeth and size, twist] */
const FIG={stair:[3,11,.3,0,0,0],drip:[1,5,.46,10,.05,0],moth:[4,9,.62,0,0,.4],bed:[2,9,.24,18,.05,0],light:[5,36,.13,2,.12,0],fridge:[7,45,.17,3,.06,0],bag:[5,12,.58,24,.06,0],cup:[1,4,.3,12,.07,.78],kettle:[3,10,.52,0,0,0],pipe:[4,11,.44,3,.08,0],
spider:[3,8,.66,16,.05,0],brush:[6,64,.1,6,.12,0],cist:[5,13,.42,0,0,0],telly:[4,30,.15,4,.13,.78],rings:[5,17,.56,0,0,0],chair:[4,13,.25,2,.1,0],rad:[3,7,.4,21,.07,0],boil:[8,37,.22,2,.07,0],wash:[7,24,.26,0,0,0],mouse:[2,7,.64,14,.08,0],
door:[1,4,.2,8,.03,.78],raft:[4,15,.26,3,.05,0],shut:[3,13,.3,26,.06,0],rain:[2,11,.4,22,.06,0],wall:[7,16,.6,3,.08,0],bath:[5,8,.5,0,0,0],clock:[1,12,.14,60,.035,0],wind:[7,10,.55,0,0,0],gutter:[3,14,.44,3,.06,0],leaf:[3,5,.6,0,0,0],
fuse:[5,52,.14,5,.13,0],floor:[7,23,.22,0,0,0],cat:[6,31,.2,2,.12,0],sis:[4,11,.57,5,.08,0],dog:[3,11,.63,4,.06,0],dad:[2,7,.3,28,.05,0],fish:[1,7,.5,3,.1,0],mum:[4,17,.42,5,.08,0],bird:[5,18,.6,5,.06,0],gran:[9,40,.24,1,.14,0],
toad:[2,5,.46,20,.05,0],uncle:[5,28,.22,3,.12,0],owl:[5,9,.6,2,.06,0],aunt:[7,30,.24,0,0,0],milk:[2,13,.32,4,.06,0],house:[5,16,.3,4,.1,.78]};
const PT=new Float32Array(2600);
/* how a noise looks right now: k size, st {puff, slack, jit, sound, part} */
function trace(id,t,o={}){const [q,p,d,p2,a2,tw]=FIG[id],f=NOISES[id][1],n=Math.min(1200,Math.max(160,q*(o.small?46:88)*(p/q>8?1.7:1))|0),live=calm?.35:1,b=t*(.7+NOISES[id][4]*.09)+hash(p*31+q)*9,S=o.sound||0;
 const pulse=sin(b*2)*.045*live+S*.16*sin(t*(16+f*7)),D=clamp(d*(1+pulse*1.6+(o.puff||0)*.12-(o.slack||0)*.45),.02,.9),A=1-D,spin=(o.spin||0)+b*.12*live*(f===3?1.4:1)*(o.slack?.2:1),J=(o.jit||0)*.07+(f===3?.012*live:0);
 for(let i=0;i<=n;i++){const k=i/n*TAU*q;let r=1;if(a2)r+=a2*(f===1?Math.asin(sin(k*p2/ (p2>9?1:q)))*.7:sin(k*p2/(p2>9?1:q)+t*live*1.1));if(J)r+=J*sin(k*7.3+t*23)*cos(k*3.1-t*17);const w=-(k*(p/q-1))+tw;
  let x=(A*cos(k)+D*cos(w))*r,y=(A*sin(k)+D*sin(w))*r;if(f===1&&!o.small)x+=S*.05*Math.sign(sin(k*3+t*40));const c=cos(spin),s=sin(spin);PT[i*2]=x*c-y*s;PT[i*2+1]=x*s+y*c}return n}
function figure(id,x,y,r,t,o={}){const f=NOISES[id][1],n=trace(id,t,o),m=Math.max(2,n*(o.part??1)|0),sy=1-(o.slack||0)*.16,sx=1+(o.slack||0)*.07;g.save();g.translate(x,y+(o.slack||0)*r*.14);g.scale(sx,sy);g.lineJoin='round';
 const go=(k,dx,dy)=>{g.beginPath();for(let i=0;i<=m;i++){const X=PT[i*2]*r*k+dx,Y=PT[i*2+1]*r*k+dy;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()},A=(o.al??1),lw=o.lw||clamp(r/42,.8,1.7);
 if(o.echo)for(let k=2;k;k--){g.globalAlpha=.2*A/k;g.strokeStyle=INK[f];g.lineWidth=lw*.8;go(1,k*r*.13,-k*r*.09)}
 g.globalAlpha=.5*A;g.strokeStyle=o.col2||INK2[(f+(FIG[id][1]&1)*1)%4];g.lineWidth=lw;g.save();g.rotate(o.small?.07:.045);go(.985,0,0);g.restore();g.globalAlpha=.95*A;g.strokeStyle=o.col||INK[f];g.lineWidth=lw*1.1;go(1,0,0);
 if(o.muff){g.globalAlpha=.55;g.strokeStyle='#8d93b8';g.lineWidth=lw*1.3;g.beginPath();for(let k=-4;k<=4;k++){g.moveTo(-r*.95,k*r*.2+r*.12);g.lineTo(r*.95,k*r*.2-r*.12)}g.stroke()}
 if(!o.blind){const e=clamp(r*.085,1.5,7),lx=(o.look||0)*e*.7,bl=!o.awake&&((t*.37+hash(FIG[id][1]))%1)<.03||o.shut;g.globalAlpha=A*.92;g.fillStyle=PAPER;g.beginPath();g.ellipse(0,0,e*4,e*2.5,0,0,TAU);g.fill();g.globalAlpha=A;g.fillStyle=WHITE;for(const s of [-1,1]){g.beginPath();if(bl||o.slack>.5)g.rect(s*e*1.7-e+lx,-e*.18,e*2,e*.4);else g.ellipse(s*e*1.7+lx,(o.lookY||0)*e*.5,e*(1+(o.sound||0)*.35),e*(1.25+(o.sound||0)*.3),0,0,TAU);g.fill()}}
 g.restore();g.globalAlpha=1}
/* the toothed wheel round a noise: every tooth is one it can still lose */
function gear(x,y,r,hp,mx,f,o={}){const w=clamp(r*.1,3,9),st=TAU/mx,z=-PI/2,rot=o.rot||0;g.lineJoin='round';g.lineWidth=clamp(r/50,.9,1.6);const tooth=(i,R)=>{const a=z+rot+i*st;g.moveTo(x+R*cos(a+st*.14),y+R*sin(a+st*.14));g.lineTo(x+(R+w)*cos(a+st*.3),y+(R+w)*sin(a+st*.3));g.lineTo(x+(R+w)*cos(a+st*.62),y+(R+w)*sin(a+st*.62));g.lineTo(x+R*cos(a+st*.8),y+R*sin(a+st*.8))};
 g.strokeStyle=FAINT;g.globalAlpha=.55;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.globalAlpha=.4;g.beginPath();for(let i=hp;i<mx;i++){const a=z+rot+(i+.47)*st;g.moveTo(x+(r+2)*cos(a),y+(r+2)*sin(a));g.lineTo(x+(r+4)*cos(a),y+(r+4)*sin(a))}g.stroke();g.globalAlpha=1;
 const risk=Math.min(hp,o.risk||0),safe=hp-risk;if(safe>0){g.beginPath();for(let i=0;i<safe;i++)tooth(i,r);g.fillStyle=INK[f]+'55';g.fill();g.strokeStyle=INK[f];g.stroke();g.beginPath();g.arc(x,y,r,z+rot,z+rot+safe*st);g.stroke()}
 if(risk){const k=.5+.5*sin(now*6);g.beginPath();for(let i=safe;i<hp;i++)tooth(i,r+1+k*2.5);g.globalAlpha=.55+.45*k;g.fillStyle=WHITE;g.fill();g.globalAlpha=1}}
/* breath: a line with one bump for each */
function wave(x,y,w,n,full,col,o={}){const a=o.a||4,sg=w/n;const run=(i,j)=>{g.beginPath();for(let k=i*8;k<=j*8;k++){const X=x+k/8*sg,Y=y-Math.abs(sin(k/8*PI))*a*(1+(o.live||0)*.25*sin(now*4+k*.3));k===i*8?g.moveTo(X,Y):g.lineTo(X,Y)}g.stroke()};
 g.lineCap='round';g.lineJoin='round';if(full<n){g.lineWidth=1;g.globalAlpha=.5;g.strokeStyle=FAINT;g.setLineDash([2,3]);run(Math.max(0,full),n);g.setLineDash([])}g.globalAlpha=1;if(full>0){g.lineWidth=o.lw||2;g.strokeStyle=col;run(0,full)}}
const FAMS=[(x,y,r)=>{g.moveTo(x,y-r);g.bezierCurveTo(x+r*1.3,y+r*.3,x+r*.6,y+r,x,y+r);g.bezierCurveTo(x-r*.6,y+r,x-r*1.3,y+r*.3,x,y-r)},(x,y,r)=>{g.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);g.moveTo(x-r*.85,y);g.lineTo(x+r*.85,y)},(x,y,r)=>{for(const k of [1,.45]){g.moveTo(x+r*k,y);g.arc(x,y,r*k,0,TAU)}},(x,y,r)=>{for(let i=0;i<4;i++){const a=i*PI/4+.2;g.moveTo(x-r*cos(a),y-r*sin(a));g.lineTo(x+r*cos(a),y+r*sin(a))}}];
const fam=(f,x,y,r,col)=>{g.strokeStyle=col||INK[f];g.lineWidth=clamp(r/4.5,1.2,2.4);g.lineCap=g.lineJoin='round';g.beginPath();FAMS[f](x,y,r);g.stroke()};
/* small signs for what else a thing does */
const SIGN={q:(r)=>{for(const k of [-.5,.3]){g.moveTo(k*r-r*.2,-r*.7);g.lineTo(k*r+r*.4,0);g.lineTo(k*r-r*.2,r*.7)}},m:r=>{g.arc(0,r*.4,r,PI,0);g.closePath();g.moveTo(-r*.5,r*.4);g.lineTo(-r*.1,-r*.55);g.moveTo(r*.1,r*.4);g.lineTo(r*.5,-r*.45)},e:r=>{for(const k of [.35,.7,1.05]){g.moveTo(-r*.6+r*k*cos(-.9),r*k*sin(-.9));g.arc(-r*.6,0,r*k,-.9,.9)}},
t:r=>{g.moveTo(-r,0);for(let i=1;i<=6;i++)g.lineTo(-r+i*r/3,(i&1?-1:1)*r*(.25+i*.12))},s:r=>{g.moveTo(0,-r);g.lineTo(0,r*.3);g.moveTo(0,r*.75);g.lineTo(0,r*.85)},u:r=>{g.arc(0,0,r*.4,0,TAU);for(let i=0;i<6;i++){const a=i*TAU/6;g.moveTo(r*.65*cos(a),r*.65*sin(a));g.lineTo(r*1.05*cos(a),r*1.05*sin(a))}},
d:r=>{g.arc(0,0,r*.3,0,TAU);for(let i=0;i<4;i++){const a=i*TAU/4+.78;g.moveTo(r*1.05*cos(a),r*1.05*sin(a));g.lineTo(r*.6*cos(a),r*.6*sin(a))}},b:r=>{g.arc(0,r*.6,r,PI,0);g.closePath()},h:r=>{g.moveTo(-r*.75,0);g.lineTo(r*.75,0);g.moveTo(0,-r*.75);g.lineTo(0,r*.75)},k:r=>{g.moveTo(r,-r*.4);g.quadraticCurveTo(r*.4,-r,0,-r*.2);g.quadraticCurveTo(-r*.3,r*.4,-r,r*.1);g.moveTo(-r*.45,-r*.35);g.lineTo(-r,r*.1);g.lineTo(-r*.5,r*.6)},
g:r=>{for(let i=0;i<3;i++){g.moveTo(-r+i*r*.67,r*.3);g.quadraticCurveTo(-r+i*r*.67+r*.33,-r*.6,-r+(i+1)*r*.67,r*.3)}},r:r=>{g.moveTo(r*.7,-r*.6);g.lineTo(-r*.6,-r*.6);g.lineTo(-r*.6,r*.5);g.moveTo(-r,r*.1);g.lineTo(-r*.6,r*.6);g.lineTo(-r*.2,r*.1)},c:r=>{g.moveTo(-r*.8,r*.1);g.lineTo(-r*.2,r*.7);g.lineTo(r*.9,-r*.7)},
o:r=>{g.rect(-r*.8,-r*.8,r,r*1.6);g.moveTo(-r*.2,0);g.lineTo(r,0);g.moveTo(r*.6,-r*.4);g.lineTo(r,0);g.lineTo(r*.6,r*.4)},w:r=>{g.moveTo(-r*.6,-r*.8);g.lineTo(r*.6,-r*.8);g.lineTo(-r*.6,r*.8);g.lineTo(r*.6,r*.8);g.closePath()},x:r=>{g.moveTo(-r*.7,-r*.7);g.lineTo(r*.7,r*.7);g.moveTo(r*.7,-r*.7);g.lineTo(-r*.7,r*.7)},y:r=>{g.moveTo(-r,-r*.2);g.quadraticCurveTo(0,r,r,-r*.2);g.moveTo(0,-r);g.lineTo(0,r*.1)},
z:r=>{g.arc(0,0,r*.75,.6,5.4);g.moveTo(r*.2,-r*.9);g.lineTo(r*.6,-r*.45);g.lineTo(r*.1,-r*.2)},n:r=>{for(const k of [-.6,0,.6]){g.moveTo(k*r,-r*.6);g.lineTo(k*r,r*.6)}},v:r=>{g.moveTo(-r*.8,-r*.4);g.lineTo(-r*.2,r*.6);g.lineTo(r*.1,-r*.1);g.lineTo(r*.8,-r*.7)}};
const sign=(k,x,y,r,col=WHITE)=>{g.save();g.translate(x,y);g.strokeStyle=col;g.lineWidth=clamp(r/4,1.3,2.4);g.lineJoin=g.lineCap='round';g.beginPath();SIGN[k](r);g.stroke();g.restore()};
const WORD={q:'goes first',m:'muffles',e:'makes it echo',t:'out of tune',s:'startles',u:'swells',d:'shrinks it',b:'covers up',h:'mends',k:'takes breath',g:'gets breath',r:'hurts itself',c:'clears throat',o:'slips away',w:'comes later',x:'if troubled',y:'if breathing',z:'if just hit',n:'times',v:'if nearly out'};
const says=x=>Object.keys(x).sort((a,b)=>'stmeukdbhgwnroqcxyzv'.indexOf(a)-'stmeukdbhgwnroqcxyzv'.indexOf(b));

/* ---------- people and animals, drawn in white pen. About 100 wide, the middle of the face at 0,0 */
const eyeShut=(x,y,w=7)=>curve([[x-w,y],[x,y+w*.5],[x+w,y]],WHITE,1.4),eyeDot=(x,y,r=2.4)=>{g.fillStyle=WHITE;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const pillow=()=>{curve([[-62,18],[-50,-2],[0,-8],[50,-2],[64,20],[54,44],[0,50],[-54,44]],FAINT,1.2,1,LIFT);hatch([[-60,20],[60,20],[54,44],[-54,44]],FAINT,6)};
const blanket=(y=34,c=INK2[0])=>{curve([[-74,y+30],[-60,y+6],[-20,y-4],[20,y-2],[60,y+6],[76,y+30]],c,1.4,0,LIFT2);hatch([[-70,y+30],[-58,y+7],[-20,y-2],[20,y],[58,y+7],[74,y+30]],c,5,.9,.4)};
const face=(w=30,h=34,c=WHITE)=>curve([[0,-h],[w*.8,-h*.7],[w,0],[w*.75,h*.7],[0,h],[-w*.75,h*.7],[-w,0],[-w*.8,-h*.7]],c,1.5,1,LIFT);
const FOLK={
cat(){curve([[-40,30],[-46,0],[-34,-18],[-32,-40],[-16,-26],[12,-26],[28,-40],[32,-16],[44,4],[40,30],[0,40]],WHITE,1.5,1,LIFT);hatch([[-40,30],[-46,0],[-20,-10],[-10,34]],SOFT,4);eyeShut(-15,-4);eyeDot(15,-4,3);pen([[-3,6],[3,6],[0,10]],INK[2],1.4,1);curve([[0,10],[-5,15],[-10,13]],WHITE,1.1);curve([[0,10],[5,15],[10,13]],WHITE,1.1);for(const s of [-1,1])for(const k of [0,1,2])line(s*16,9+k*3,s*46,4+k*7,SOFT,.8);curve([[40,26],[62,16],[60,-8],[70,-18]],WHITE,1.8)},
sis(){pillow();curve([[-34,10],[-42,-20],[-20,-42],[14,-44],[40,-24],[38,12],[52,34],[30,30],[-30,30],[-52,30]],INK[1],1.5,1,DEEP);hatch([[-42,-20],[-20,-42],[14,-44],[40,-24],[38,30],[-34,30]],INK[1],3.4,1.2,.55);face(24,27);eyeShut(-9,-1,6);eyeShut(10,-1,6);curve([[-2,6],[1,9],[4,6]],WHITE,1);oval(2,16,5,4,INK[2],1.3,DEEP);blanket(36)},
dog(){curve([[-34,-18],[-10,-30],[16,-28],[36,-14],[60,2],[62,14],[36,20],[10,24],[-24,20],[-38,2]],WHITE,1.5,1,LIFT);curve([[-26,-20],[-48,-10],[-54,18],[-38,28],[-24,10]],INK[1],1.5,1,DEEP);hatch([[-26,-20],[-48,-10],[-54,18],[-38,28],[-24,10]],INK[1],3.5);eyeShut(18,-8);oval(60,4,6,5,WHITE,1.6,WHITE);curve([[58,12],[44,18],[30,14]],WHITE,1.2);curve([[44,17],[48,28],[38,30],[36,18]],INK[2],1.3,1);for(const k of [0,1,2])line(70+k*7,-14-k*5,76+k*7,-20-k*5,SOFT,1)},
dad(){face(30,36);curve([[-30,-12],[-32,-34],[-8,-44],[20,-42],[32,-22],[28,-14]],INK2[0],1.5,0,DEEP);hatch([[-30,-14],[-30,-34],[0,-44],[30,-34],[28,-16]],INK2[0],3.4);oval(-12,-4,9,8,SOFT,1.3);oval(12,-4,9,8,SOFT,1.3);line(-3,-4,3,-4,SOFT,1.2);eyeDot(-10,-3);eyeDot(14,-3);curve([[0,0],[5,9],[-1,11]],WHITE,1.2);curve([[-16,18],[-24,22],[-14,27],[6,24]],WHITE,1.3);pen([[14,22],[44,12],[46,28]],INK2[3],1.6,1,LIFT2);oval(36,21,2.5,2.5,INK2[3],1.2);curve([[-46,58],[-30,38],[30,38],[46,58]],INK2[0],1.5)},
fish(){oval(0,0,54,46,SOFT,1.6,LIFT);oval(0,-40,30,6,SOFT,1.3,DEEP);line(-42,-26,42,-26,INK[0],1);curve([[-24,4],[-6,-14],[18,-10],[26,4],[16,18],[-8,20]],INK[1],1.7,1,DEEP);pen([[-22,4],[-42,-10],[-38,6],[-42,20]],INK[1],1.6,1,DEEP);hatch([[-24,4],[-6,-14],[18,-10],[26,4],[16,18],[-8,20]],INK[1],3.5);oval(12,0,5,5,WHITE,1.2,DEEP);eyeDot(12,0,2);line(5,-9,18,-6,WHITE,1.5);curve([[24,8],[20,11],[18,9]],WHITE,1.3);for(const k of [0,1,2])oval(30+k*3,-8-k*9,3-k*.5,3-k*.5,INK[0],1)},
mum(){for(let k=0;k<7;k++){const x=-54+k*18;curve([[x,-60],[x+4,-20],[x-2,20],[x+3,60]],INK2[0],1.1)}g.save();g.globalAlpha=1;face(27,33,SOFT);curve([[-30,-10],[-34,-40],[-10,-56],[22,-54],[36,-34],[28,-10],[10,-22],[-14,-20]],INK[2],1.5,1,DEEP);hatch([[-30,-10],[-34,-40],[0,-56],[36,-34],[28,-10]],INK[2],3.6);eyeShut(-10,-2);eyeShut(11,-2);oval(1,16,8,10,WHITE,1.5,DEEP);g.restore();type('♪',42,-20,22,INK[2]);type('♫',-46,4,20,INK[0]);oval(2,-74,20,5,SOFT,1.5,LIFT);for(let k=-3;k<4;k++)line(2+k*5,-68,2+k*8,-56,INK[0],1)},
bird(){oval(0,8,46,50,FAINT,1.2);for(let k=-3;k<4;k++)curve([[k*13,56-Math.abs(k)*5],[k*15,8],[k*9,-38]],FAINT,1.1);curve([[-20,34],[-26,2],[-14,-24],[8,-28],[22,-14],[20,10],[10,36]],INK[3],1.6,1,LIFT);hatch([[-20,34],[-26,2],[-14,-10],[4,34]],INK[3],3.5);curve([[20,-16],[36,-10],[28,4],[18,-2]],INK[1],1.6,1,DEEP);oval(9,-13,6,6,WHITE,1.3,DEEP);eyeDot(10,-13,2.4);curve([[-8,-27],[-14,-42],[-2,-34],[0,-46],[7,-29]],INK[2],1.5);line(-34,38,34,38,INK[1],2);curve([[-14,36],[-24,58],[-14,60],[-6,36]],INK2[0],1.4)},
gran(){pillow();face(32,36);curve([[-32,-6],[-42,-10],[-36,6]],WHITE,1.3);hatch([[-32,-20],[-20,-34],[0,-38],[-6,-28]],SOFT,3);for(const s of [-1,1]){curve([[s*7,-9],[s*14,-14],[s*24,-8]],WHITE,2.6);eyeShut(s*14,-1)}curve([[-2,-2],[-9,11],[0,15],[9,11],[3,-2]],WHITE,1.4);curve([[0,17],[-14,16],[-28,26],[-12,25],[0,21],[12,25],[28,26],[14,16]],WHITE,1.6,1,SOFT+'55');oval(1,28,6,5,WHITE,1.3,DEEP);blanket(42,INK[2])},
toad(){curve([[-52,28],[-46,0],[-30,-14],[-26,-30],[-12,-30],[-6,-18],[8,-18],[14,-30],[28,-30],[32,-14],[48,0],[54,28],[0,38]],INK[3],1.7,1,LIFT);hatch([[-52,28],[-46,0],[-20,-8],[0,36]],INK[3],4);for(const s of [-19,21]){oval(s,-22,6,6,WHITE,1.3,DEEP);line(s-4,-22,s+4,-22,WHITE,2.4)}curve([[-38,6],[-10,14],[14,14],[40,6]],WHITE,1.5);for(const [a,b] of [[-34,-2],[30,-2],[4,-8],[-12,24],[24,24]])oval(a,b,2.6,2,INK[3],1.1);curve([[-52,28],[-62,38],[-40,38]],INK[3],1.5);curve([[54,28],[62,38],[40,38]],INK[3],1.5)},
uncle(){face(32,34);curve([[-32,8],[-28,34],[0,48],[28,34],[32,8],[16,18],[-16,18]],INK[1],1.5,1,DEEP);hatch([[-32,8],[-28,34],[0,48],[28,34],[32,8]],INK[1],3.2,1.1);eyeShut(-12,-6);eyeShut(12,-6);oval(-14,8,6,5,INK[2],1);oval(14,8,6,5,INK[2],1);pen([[-14,-36],[-6,-48],[14,-46],[20,-33]],SOFT,1.4,0,LIFT2);line(2,20,60,2,INK2[3],2.4);line(6,28,64,10,INK2[3],2.4);oval(64,6,4,5,INK2[3],2);pen([[-6,24],[-44,38],[-62,24],[-58,56],[-40,46]],INK2[3],2,0)},
owl(){curve([[-34,40],[-40,0],[-36,-36],[-18,-24],[18,-24],[36,-36],[40,0],[34,40],[0,50]],WHITE,1.6,1,LIFT);for(let r=0;r<3;r++)for(let k=-2;k<3;k++)curve([[k*11-5,20+r*8],[k*11,25+r*8],[k*11+5,20+r*8]],SOFT,1);for(const s of [-1,1]){oval(s*15,-6,15,15,INK2[3],1.6,DEEP);oval(s*15,-6,8,8,WHITE,1.3);eyeDot(s*15,-6,4);hatch([[s*40,0],[s*34,40],[s*22,44],[s*28,4]],SOFT,3.5)}pen([[-4,2],[4,2],[0,12]],INK[1],1.7,1,DEEP)},
aunt(){face(25,30);oval(2,-40,17,14,SOFT,1.5,LIFT2);hatch([[-14,-46],[18,-46],[16,-30],[-10,-30]],SOFT,3);curve([[-25,-6],[-22,-28],[0,-33],[22,-28],[25,-6]],SOFT,1.6);line(-12,-54,24,-30,INK[2],1.7);oval(-10,-2,8,7,INK2[2],1.3);oval(11,-2,8,7,INK2[2],1.3);eyeDot(-10,0);eyeDot(11,0);curve([[-6,16],[1,19],[8,15]],WHITE,1.4);pen([[-40,40],[-20,34],[24,34],[42,40],[36,62],[-34,62]],INK[1],1.6,1,LIFT2);for(let k=0;k<4;k++)curve(Array.from({length:9},(_,i)=>[-34+i*8.6,40+k*6+(i&1?3:0)]),INK[1],1);line(-52,22,8,44,WHITE,1.8);line(54,20,-4,44,WHITE,1.8)},
milk(){for(const [x,c] of [[-24,WHITE],[14,SOFT]]){curve([[x-14,44],[x-15,0],[x-7,-18],[x-7,-36],[x+7,-36],[x+7,-18],[x+15,0],[x+14,44]],c,1.6,1,LIFT);oval(x,-37,8,3,INK2[3],1.6,DEEP);hatch(rc(x-14,-4,28,48),WHITE,3,.5,.6);eyeDot(x-5,14,2.2);eyeDot(x+5,14,2.2)}pen([[-46,48],[-40,24],[34,24],[42,48]],INK[1],1.6);curve([[-40,24],[-4,-58],[34,24]],INK[1],1.6)},
house(){pen([[-50,46],[-50,-14],[0,-54],[50,-14],[50,46]],WHITE,1.8,1,LIFT);pen([[24,-34],[24,-54],[36,-54],[36,-26]],WHITE,1.5);for(let k=0;k<5;k++)line(-46+k*3,-12-k*8,46-k*3,-12-k*8,FAINT,1);for(const s of [-1,1]){pen(rc(s*24-11,-8,22,20),INK2[3],1.6,1,'#3a3a4c');eyeDot(s*24+3,3,3.4)}curve([[-14,46],[-14,24],[0,16],[14,24],[14,46]],WHITE,1.6,1,DEEP);oval(8,34,1.8,1.8,INK2[3],1.4)}};
/* you: a child who can't sleep, with a glass against the wall */
function child(x,y,u,t,m=0){g.save();g.translate(x,y);g.scale(u,u);const b=sin(t*1.3)*.8;curve([[-22,46],[-20,14+b],[-8,2+b],[8,2+b],[20,14+b],[24,46]],INK2[0],1.6,1,LIFT2);for(let k=0;k<4;k++)curve([[-19,18+k*8],[0,21+k*8+b],[20,18+k*8]],INK2[0],1);
 g.save();g.translate(0,b);g.rotate(m===2?.12:-.08);curve([[0,-36],[16,-30],[21,-14],[14,2],[0,7],[-14,2],[-21,-14],[-16,-30]],WHITE,1.5,1,LIFT);curve([[-21,-12],[-24,-30],[-10,-42],[2,-38],[14,-42],[25,-28],[21,-12],[12,-24],[-6,-22]],INK[1],1.5,1,DEEP);hatch([[-22,-14],[-22,-32],[0,-42],[24,-30],[21,-14],[8,-24]],INK[1],3);
 if(m===2){eyeShut(-7,-10,4);eyeShut(8,-10,4)}else{eyeDot(-6,-10,2);eyeDot(9,-10,2)}curve([[-3,-1],[2,m===2?1:2],[6,-1]],WHITE,1.2);g.restore();if(m<2){pen([[21,-16+b],[37,-20+b],[37,-2+b],[21,-6+b]],INK[0],1.5,1,INK[0]+'33');curve([[18,16],[30,10],[30,-2+b]],INK2[0],2)}g.restore()}
/* ---------- the parts of the house. Things stand at a share of the width; everything is baked once */
const T={/* furniture, standing on 0,0, about 100 high */
window(){box(-34,-150,68,86,SOFT,1.6,'#23306e');oval(8,-122,13,13,INK2[3],1.4,'#f4e27a33');curve([[2,-133],[-5,-122],[2,-111]],INK2[3],1);line(0,-150,0,-64,SOFT,1.4);line(-34,-107,34,-107,SOFT,1.4);curve([[-44,-156],[-40,-100],[-48,-56],[-34,-58],[-30,-154]],INK[2],1.3,1,LIFT2);curve([[44,-156],[40,-100],[48,-56],[34,-58],[30,-154]],INK[2],1.3,1,LIFT2)},
bed(){pen([[-78,0],[-78,-70],[-68,-76],[-60,-70],[-60,0]],INK[1],1.6,1,LIFT);pen([[72,0],[72,-46],[84,-46],[84,0]],INK[1],1.6,1,LIFT);curve([[-60,-34],[-20,-44],[40,-40],[74,-32],[74,-8],[-60,-8]],INK2[0],1.6,1,LIFT2);hatch([[-20,-42],[74,-34],[74,-8],[-20,-8]],INK2[0],5,.9);curve([[-58,-38],[-52,-54],[-28,-54],[-22,-40],[-40,-34]],WHITE,1.4,1,LIFT)},
wash(){box(-26,-62,52,12,SOFT,1.5,LIFT2);curve([[-20,-50],[-12,-34],[12,-34],[20,-50]],SOFT,1.4,0,LIFT);line(-5,-34,-6,0,SOFT,1.6);line(5,-34,6,0,SOFT,1.6);curve([[-2,-62],[-2,-80],[12,-82],[14,-72]],INK[0],2.2);oval(0,-116,20,24,SOFT,1.5,'#23306e');line(-8,-124,6,-132,WHITE,1)},
lamp(){line(0,0,0,-44,INK[1],2);oval(0,0,14,3,INK[1],1.5,LIFT);pen([[-20,-44],[-11,-74],[11,-74],[20,-44]],INK2[3],1.6,1,'#f4e27a40')},table(){box(-26,-44,52,7,INK[1],1.5,LIFT2);line(-22,-37,-24,0,INK[1],1.6);line(22,-37,24,0,INK[1],1.6);box(-20,-37,40,13,INK[1],1.2,LIFT);oval(0,-30,2,2,INK2[3],1.2)},
plug(){box(-13,-40,26,26,SOFT,1.4,LIFT2);curve([[-9,-52],[0,-68],[9,-52],[7,-38],[-7,-38]],INK2[3],1.5,1,'#f4e27a40');eyeDot(-4,-24,1.6);eyeDot(4,-24,1.6)},
door(){pen([[-32,0],[-32,-130],[32,-130],[32,0]],INK[1],1.7,1,LIFT);box(-22,-120,44,46,INK[1],1.1);box(-22,-62,44,50,INK[1],1.1);oval(24,-64,3.4,3.4,INK2[3],1.6,DEEP);hatch(rc(-32,-130,64,130),INK[1],9,1.5,.22)},
fridge(){box(-32,-136,64,136,WHITE,1.7,LIFT2);line(-32,-92,32,-92,WHITE,1.4);line(-24,-86,-24,-56,SOFT,2.4);line(-24,-126,-24,-102,SOFT,2.4);box(2,-80,18,14,INK2[3],1.2,LIFT);oval(8,-114,4,4,INK[2],1.4);hatch(rc(14,-136,18,136),SOFT,5,1.4)},
stove(){box(-34,-60,68,60,SOFT,1.6,LIFT);box(-24,-40,48,30,SOFT,1.3,DEEP);for(let k=0;k<4;k++)oval(-24+k*16,-51,3.4,3.4,WHITE,1.2);curve([[-16,-62],[-19,-82],[0,-92],[19,-82],[16,-62]],INK[0],1.7,1,LIFT2);curve([[17,-78],[30,-90],[32,-86]],INK[0],1.7);curve([[-12,-88],[0,-108],[12,-88]],INK[0],1.5)},
cups(){for(const y of [-150,-116]){line(-44,y,44,y,INK[1],2);for(let k=0;k<4;k++)if((k+y)%3)curve([[-36+k*21,y-2],[-37+k*21,y-17],[-23+k*21,y-17],[-24+k*21,y-2]],INK[(k+(y<-120))%4],1.4,0,LIFT)}},
cupboard(){box(-34,-84,68,84,INK[1],1.6,LIFT);line(0,-84,0,0,INK[1],1.3);oval(-6,-44,2.4,2.4,INK2[3],1.5);oval(6,-44,2.4,2.4,INK2[3],1.5);box(-28,-76,22,68,INK[1],1);box(6,-76,22,68,INK[1],1);hatch(rc(0,-84,34,84),INK[1],6,1.4,.35)},
sack(){pen([[-20,0],[-24,-38],[-17,-46],[-9,-40],[0,-48],[9,-40],[18,-46],[22,-38],[20,0]],INK[1],1.6,1,LIFT2);hatch([[2,0],[4,-44],[22,-38],[20,0]],INK[1],4);line(-10,-36,-12,-6,INK[1],.9)},
basket(){oval(0,-14,36,14,INK[1],1.6,LIFT);for(let k=-3;k<4;k++)line(k*10-3,-8,k*10+3,-20,INK[1],1);curve([[-28,-22],[0,-32],[28,-22]],INK2[0],1.6)},
bath(){curve([[-70,-46],[-62,-10],[-40,-4],[44,-4],[62,-10],[72,-46]],WHITE,1.8,0,LIFT2);line(-76,-47,78,-47,WHITE,2.6);for(const x of [-44,46])curve([[x,-4],[x-6,4],[x+4,6]],INK2[3],2);curve([[66,-47],[66,-72],[52,-74],[50,-64]],SOFT,2.2);hatch([[0,-44],[70,-44],[60,-10],[0,-6]],SOFT,6)},
loo(){curve([[-20,-38],[-18,-16],[-9,-10],[-10,0],[12,0],[12,-12],[22,-20],[22,-38]],WHITE,1.6,1,LIFT2);oval(1,-39,23,5,WHITE,1.6,LIFT);line(8,-42,8,-128,SOFT,2);box(-14,-158,46,30,WHITE,1.6,LIFT2);line(28,-130,29,-96,INK2[3],1.2);oval(29,-92,2.6,4,INK2[3],1.6)},
pipes(){for(const [x,c] of [[-14,INK[0]],[0,SOFT],[13,INK[2]]])curve([[x,-190],[x,-120],[x+10,-90],[x-6,-60],[x,-20],[x,0]],c,3);for(const y of [-150,-40])box(-20,y,40,7,SOFT,1.3,LIFT)},
glass(){line(-34,-54,34,-54,SOFT,2.2);curve([[-24,-56],[-26,-78],[-14,-78],[-15,-56]],INK[0],1.4,0,LIFT);line(-20,-78,-26,-98,INK[2],2.4);line(-19,-78,-14,-99,INK[3],2.4);oval(12,-104,26,32,SOFT,1.6,'#23306e');line(0,-114,18,-126,WHITE,1)},bowl(){box(-22,-40,44,40,INK[1],1.5,LIFT);line(-22,-22,22,-22,INK[1],1.1);oval(0,-40,26,5,INK[1],1.4,LIFT2)},
showr(){for(let k=0;k<9;k++){const x=-44+k*11;curve([[x,-168],[x+3,-110],[x-3,-60],[x+2,-6]],INK2[2],1.2)}line(-50,-168,52,-168,WHITE,2.6);for(let k=0;k<5;k++)oval(-40+k*21,-168,3,4,WHITE,1.2)},
telly(){box(-34,-26,68,26,INK[1],1.5,LIFT);curve([[-36,-30],[-38,-78],[0,-82],[38,-78],[36,-30],[0,-27]],SOFT,1.7,1,LIFT2);curve([[-28,-38],[-29,-70],[0,-74],[22,-70],[21,-38]],INK2[0],1.5,1,'#8fa8ff44');line(-4,-82,-20,-106,SOFT,1.5);line(4,-82,22,-104,SOFT,1.5);oval(29,-62,2.6,2.6,INK[2],1.4);oval(29,-50,2.6,2.6,SOFT,1.4)},
drape(){line(-46,-176,46,-176,INK2[3],3);for(let k=0;k<7;k++)oval(-39+k*13,-174,4.4,5.4,INK2[3],1.3);for(const s of [-1,1]){curve([[s*42,-168],[s*46,-90],[s*40,-6],[s*8,-6],[s*16,-90],[s*4,-168]],INK[2],1.6,1,LIFT2);for(const k of [14,24,34])curve([[s*k,-166],[s*(k+3),-90],[s*(k-1),-10]],INK[2],1)}},
rocker(){curve([[-36,2],[-12,9],[16,9],[42,0]],INK[1],2.2);line(-22,4,-14,-40,INK[1],2);line(24,6,20,-36,INK[1],2);pen([[-20,-40],[24,-38],[24,-32],[-20,-34]],INK[1],1.5,1,LIFT2);curve([[-16,-40],[-28,-84],[-24,-98],[-8,-100],[-4,-88]],INK[1],2);for(const k of [0,1,2])line(-12+k*2,-44,-22+k*7,-94,INK[1],1.2);curve([[-20,-60],[10,-62],[24,-58]],INK[1],2);line(20,-58,20,-38,INK[1],1.7)},
rad(){for(let k=0;k<6;k++)curve([[-32+k*12,-4],[-32+k*12,-52],[-27+k*12,-58],[-22+k*12,-52],[-22+k*12,-4]],WHITE,1.5,0,LIFT2);line(-38,-12,40,-12,SOFT,2);line(40,-12,44,0,SOFT,2.4);oval(-40,-12,4,5,INK2[3],1.6)},
sofa(){curve([[-60,0],[-66,-44],[-50,-50],[-44,-32],[44,-32],[50,-50],[66,-44],[60,0]],INK2[2],1.7,1,LIFT2);curve([[-46,-34],[-42,-80],[0,-86],[42,-80],[46,-34]],INK2[2],1.7,0,LIFT);hatch([[0,-84],[42,-78],[46,-34],[0,-32]],INK2[2],5);line(0,-32,0,-4,INK2[2],1.2)},
tall(){box(-19,-150,38,150,INK[1],1.6,LIFT);curve([[-23,-150],[0,-172],[23,-150]],INK[1],1.6,1,LIFT2);oval(0,-126,14,14,WHITE,1.5,LIFT2);line(0,-126,0,-136,WHITE,1.6);line(0,-126,7,-122,WHITE,1.6);box(-10,-98,20,68,INK[1],1.2,DEEP);line(0,-98,3,-54,INK2[3],1.4);oval(4,-48,6,6,INK2[3],1.6,LIFT)},
cage(){line(0,0,0,-60,SOFT,2.2);oval(0,0,20,4,SOFT,1.6,LIFT);curve([[-26,-60],[-28,-96],[0,-124],[28,-96],[26,-60]],INK2[3],1.6,1,LIFT);for(const k of [-1,0,1])line(k*13,-60,k*8,-114,INK2[3],1);curve([[-34,-72],[-30,-108],[0,-130],[32,-106],[14,-90]],INK2[2],1.6,1,LIFT2)},
boiler(){curve([[-34,0],[-36,-96],[-22,-120],[22,-120],[36,-96],[34,0]],INK[1],1.8,1,LIFT);for(const y of [-94,-22]){line(-35,y,35,y,INK[1],1.4);for(let k=0;k<6;k++)oval(-29+k*11.6,y+6,1.5,1.5,INK[1],1)}oval(0,-70,14,14,WHITE,1.6,LIFT2);line(0,-70,8,-78,INK[2],2);box(-14,-46,28,20,INK2[1],1.7,'#f27a5e44');curve([[14,-120],[16,-150],[46,-156],[50,-196]],SOFT,5);curve([[-14,-120],[-18,-160],[-50,-166]],SOFT,4);hatch([[8,-118],[22,-118],[34,-94],[34,-2],[8,-2]],INK[1],5,1.3)},
washer(){box(-32,-74,64,74,WHITE,1.7,LIFT2);line(-32,-60,32,-60,WHITE,1.3);oval(0,-30,21,21,SOFT,1.8,DEEP);curve([[-16,-26],[-4,-34],[6,-24],[17,-30],[14,-16],[-12,-16]],INK[0],1.4,1,INK[0]+'44');oval(20,-67,3,3,INK[2],1.4);curve([[-38,-20],[-43,-30],[-38,-42]],SOFT,1);curve([[38,-20],[43,-30],[38,-42]],SOFT,1)},
hole(){curve([[-18,0],[-17,-20],[0,-30],[17,-20],[18,0]],SOFT,1.6,0,'#070b1f');line(-54,0,-18,0,SOFT,2);line(18,0,54,0,SOFT,2);line(-54,-14,-18,-14,FAINT,1.3);line(18,-14,54,-14,FAINT,1.3)},
steps(){for(let k=0;k<6;k++){box(-50+k*16,-k*19-19,100-k*16,19,INK[1],1.4,k&1?LIFT:LIFT2)}line(-46,-20,46,-128,INK[1],2)},
crate(){box(-30,-46,60,46,INK[1],1.6,LIFT);line(-30,-30,30,-30,INK[1],1.2);line(-30,-15,30,-15,INK[1],1.2);line(-24,-46,-24,0,INK[1],1.5);line(24,-46,24,0,INK[1],1.5)},puddle(){oval(0,0,42,8,INK[0],1.6,INK[0]+'33');curve([[-20,0],[0,3],[20,-1]],INK[0],1);line(4,-60,4,-50,INK[0],1.6)},
beam(){pen([[-90,-128],[-84,-140],[88,-192],[92,-180]],INK[1],1.9,1,LIFT2);pen([[-6,-164],[6,-167],[6,0],[-6,0]],INK[1],1.8,1,LIFT);line(6,-110,50,-166,INK[1],3);line(-6,-106,-48,-146,INK[1],3);hatch([[-6,-164],[6,-167],[6,0],[-6,0]],INK[1],4,.6)},
sky(){pen([[-36,-160],[24,-178],[40,-118],[-22,-98]],SOFT,2,1,'#2b3a80');line(-6,-169,9,-108,SOFT,1.6);line(-29,-129,32,-148,SOFT,1.4);for(let k=0;k<8;k++){const x=-24+k*8,y=-152+(k*37%40);line(x,y,x-4,y+9,INK[0],1.2)}},
shut(){box(-20,-140,40,62,SOFT,1.6,'#23306e');for(const s of [-1,1]){pen([[s*22,-144],[s*46,-138],[s*46,-72],[s*22,-76]],INK[3],1.6,1,LIFT2);for(let k=0;k<5;k++)line(s*25,-134+k*12,s*43,-129+k*12,INK[3],1.2)}},
trunk(){box(-36,-34,72,34,INK[1],1.7,LIFT);curve([[-37,-34],[-34,-54],[34,-54],[37,-34]],INK[1],1.7,0,LIFT2);box(-6,-40,12,14,INK2[3],1.5,DEEP);line(-24,-52,-24,0,INK[1],1.6);line(24,-52,24,0,INK[1],1.6)},
crack(){pen([[-4,-120],[6,-104],[-6,-86],[4,-66],[-8,-48],[2,-32]],WHITE,1.8);pen([[6,-104],[20,-96],[24,-84]],WHITE,1.2);pen([[4,-66],[-16,-60],[-22,-46]],WHITE,1.2);eyeDot(-1,-94,1.8);eyeDot(5,-92,1.8)},
wool(){oval(-12,-14,14,14,INK[2],1.6,LIFT);for(const k of [-8,-2,4])curve([[-24,-14+k],[-12,-18+k],[0,-10+k]],INK[2],1);curve([[2,-10],[20,-2],[34,-12],[48,-4]],INK[2],1.4);line(-24,-32,6,2,WHITE,1.6)},
fuses(){box(-24,-140,48,60,SOFT,1.7,LIFT2);for(let k=0;k<6;k++)box(-17+k%3*12,-132+(k/3|0)*24,9,16,k===4?INK[2]:INK2[3],1.3,DEEP);curve([[0,-80],[2,-40],[-4,0]],SOFT,2.6);curve([[-12,-140],[-14,-170],[-10,-200]],SOFT,2.6)},
boards(){for(let k=0;k<4;k++){pen([[-58+k*28,0],[-46+k*24,-22],[-24+k*24,-22],[-32+k*28,0]],INK[1],1.4,1,k&1?LIFT:LIFT2)}pen([[-10,-10],[-4,-32],[16,-34],[12,-12]],INK[1],1.6,1,LIFT2)},
crateMilk(){pen([[-26,0],[-28,-18],[28,-18],[26,0]],INK[1],1.6,1,LIFT);for(const k of [-13,11])curve([[k-8,-18],[k-8,-40],[k-4,-52],[k+4,-52],[k+8,-40],[k+8,-18]],WHITE,1.5,0,LIFT2)},
lastDoor(){pen([[-36,0],[-36,-150],[36,-150],[36,0]],WHITE,1.8,1,'#080c22');box(-44,-158,88,8,WHITE,1.5,LIFT);oval(25,-74,3.4,3.4,WHITE,1.6);curve([[-36,2],[0,5],[36,2]],INK2[3],2.2)},
frame(){box(-20,-150,40,48,INK2[3],1.6,LIFT);curve([[-10,-108],[-8,-122],[0,-136],[8,-122],[10,-108]],SOFT,1.3)},
shelf(){line(-30,-90,30,-90,INK[1],2.2);for(let k=0;k<6;k++)box(-26+k*8,-90-(20+k*7%9),7,20+k*7%9,INK[k%4],1.2,LIFT)},
rug(){oval(0,0,110,17,INK[2],1.6,LIFT2);oval(0,0,88,12,INK[1],1.2);oval(0,0,60,7,INK[0],1.1)}};
/* [thing, across, how far down the floor (0 the wall, 1 the front), size] and where the six noises sit [across, down from the floor line in units, up] */
const SCENE=[
{wall:'#17204a',floor:'#111838',pat:0,put:[['window',.5,0,1.05],['wash',.14,0,1],['bed',.3,.42,.95],['table',.83,.1,.95],['lamp',.83,.1,.9,-42],['plug',.655,0,.75],['shelf',.86,0,1,-70],['rug',.62,.62,.8]],at:[[.14,-72],[.83,-122],[.67,-46],[.2,4],[.63,72],[.3,11,20]]},
{wall:'#182347',floor:'#10183a',pat:1,put:[['fridge',.13,0,1.1],['cups',.42,0,.95],['cupboard',.42,.02,.9],['stove',.72,.02,1],['window',.93,0,.85],['sack',.9,.3,1],['basket',.26,.55,1.15],['rug',.6,.8,.7]],at:[[.13,-90],[.9,10],[.42,-46],[.72,-84],[.26,60],[.56,62]]},
{wall:'#152649',floor:'#0f1b3c',pat:2,put:[['pipes',.1,0,1],['showr',.36,0,1],['bath',.36,.1,.95],['loo',.68,.02,.95],['glass',.92,0,.95],['bowl',.66,.66,.9],['rug',.3,.75,.7]],at:[[.1,-96],[.3,-34],[.91,-62],[.7,-138],[.66,29],[.42,-104]]},
{wall:'#221d49',floor:'#171438',pat:3,put:[['drape',.5,0,1],['telly',.14,.04,1.05],['tall',.75,0,1],['rad',.5,.02,.9],['rocker',.86,.42,1.05],['sofa',.29,.45,1.05],['cage',.92,0,1]],at:[[.14,-58],[.5,-168],[.84,6],[.54,-28],[.89,-88],[.26,16]]},
{wall:'#141a36',floor:'#0c1129',pat:4,put:[['boiler',.18,0,1.1],['washer',.5,.02,1],['steps',.88,0,1],['hole',.68,0,.6],['crate',.2,.5,.95],['puddle',.57,.6,1],['door',.99,0,.6]],at:[[.18,-82],[.5,-36],[.7,-16],[.92,-118],[.56,60],[.18,32]]},
{wall:'#1a1c40',floor:'#121432',pat:5,put:[['beam',.24,0,1.15],['sky',.55,0,1],['shut',.84,0,1],['crack',.68,.0,.8],['trunk',.86,.42,1],['wool',.4,.5,1.1],['crate',.1,.35,.9]],at:[[.2,-168],[.84,-106],[.52,-138],[.68,-50],[.1,-26],[.42,44]]},
{wall:'#11163a',floor:'#0b0f2b',pat:6,put:[['door',.1,0,.95],['fuses',.37,0,1],['frame',.9,0,1],['lastDoor',.64,0,1.12],['boards',.26,.5,1.1],['crateMilk',.88,.45,1.1]],at:[[.37,-108],[.24,30],[.88,26],[.08,-66],[.64,-76]]},
{wall:'#1b2050',floor:'#12173c',pat:7,put:[['window',.18,0,1.05],['door',.5,0,1],['frame',.36,0,.9],['tall',.82,0,.95],['sofa',.26,.5,1],['lamp',.95,.05,1.1],['rug',.66,.65,.9]],at:[[.2,8],[.18,-100],[.5,-66],[.82,-110],[.66,66]]}];
/* wallpaper: small wheels' patterns */
function paper(k,x0,y0,w,h,u){const s=(k===4?70:46)*u;g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.strokeStyle=FAINT;g.lineWidth=.8;for(let r=0,y=y0+s*.4;y<y0+h+s;y+=s,r++)for(let x=x0-s*.5+(r&1)*s*.5;x<x0+w+s;x+=s){g.globalAlpha=.2;g.beginPath();
 if(k===4){g.rect(x-s*.5,y-s*.24,s,s*.48)}else if(k===2){g.rect(x-s*.5,y-s*.5,s,s)}else if(k===5){g.moveTo(x,y-s);g.lineTo(x,y+s)}else{const q=[3,4,1,5,1,1,2,3][k],p=[8,9,6,12,6,6,5,7][k],d=[.4,.3,.5,.35,.5,.5,.4,.6][k],R=s*(k===3?.36:.26);for(let i=0;i<=q*30;i++){const a=i/30*TAU,b=-a*(p/q-1),X=x+R*((1-d)*cos(a)+d*cos(b)),Y=y+R*((1-d)*sin(a)+d*sin(b));i?g.lineTo(X,Y):g.moveTo(X,Y)}}g.stroke()}g.restore();g.globalAlpha=1}
const floorY=()=>{const u=BOT-TOP;return TOP+u*(u<460?.55:.56)},unitS=()=>clamp(Math.min((BOT-TOP)/430,W/325),.6,1.85);
let baked={};
function room(k){const key=k+'|'+W+'|'+H+'|'+TOP+'|'+BOT;if(baked[k]?.key===key)return baked[k].c;const c=baked[k]?.c||document.createElement('canvas'),R=Math.min(DPR,2);c.width=W*R;c.height=H*R;const old=g;g=c.getContext('2d');g.setTransform(R,0,0,R,0,0);pr=k*991+7;const S=SCENE[k],fy=floorY(),u=unitS();
 g.fillStyle=S.wall;g.fillRect(0,0,W,H);paper(S.pat,0,0,W,fy,u);const sh=g.createLinearGradient(0,0,0,fy);sh.addColorStop(0,'rgba(6,9,28,.75)');sh.addColorStop(.45,'rgba(6,9,28,.12)');sh.addColorStop(1,'rgba(6,9,28,.3)');g.fillStyle=sh;g.fillRect(0,0,W,fy);
 g.fillStyle=S.floor;g.fillRect(0,fy,W,H-fy);line(0,fy,W,fy,SOFT,1.8);line(0,fy-9*u,W,fy-9*u,FAINT,1.1);g.save();g.beginPath();g.rect(0,fy,W,H-fy);g.clip();for(let i=-9;i<20;i++)line(W/2+(i-5)*46*u,fy,W/2+(i-5)*150*u,H,FAINT+'99',1);for(const q of [.12,.32,.62])line(0,fy+(H-fy)*q,W,fy+(H-fy)*q,FAINT+'66',1);
 const l=g.createRadialGradient(W/2,fy+60*u,10,W/2,fy+60*u,W*.6);l.addColorStop(0,'rgba(110,130,230,.18)');l.addColorStop(1,'rgba(110,130,230,0)');g.fillStyle=l;g.fillRect(0,fy,W,H-fy);g.restore();
 const mo=fy-TOP>230?Math.max(TOP+59,TOP+30*u):TOP+30*u;line(0,mo,W,mo,FAINT,1.4);line(0,mo+6*u,W,mo+6*u,FAINT,.9);if(k<4||k===7){const lx=W*[.32,.6,.55,.3,0,0,0,.65][k],ly=mo+6*u;line(lx,ly,lx,ly+34*u,SOFT,1.4);curve([[lx-24*u,ly+58*u],[lx-12*u,ly+38*u],[lx+12*u,ly+38*u],[lx+24*u,ly+58*u]],INK2[k%4],1.6,0,LIFT2);line(lx-24*u,ly+58*u,lx+24*u,ly+58*u,INK2[k%4],1.6)}
 const fl=floorSpan();for(const [n,x,d,s,up] of S.put.slice().sort((a,b)=>a[2]-b[2])){g.save();g.translate(x*W,fy+d*fl+(up||0)*u);g.scale(u*s,u*s);if(d>0&&n!=='rug'&&n!=='puddle'&&!up){g.fillStyle='rgba(4,7,24,.4)';g.beginPath();g.ellipse(0,2,44,6,0,0,TAU);g.fill()}T[n]();g.restore()}
 g=old;baked[k]={key,c};return c}
const floorSpan=()=>Math.max(40,BOT-floorY()-88*Math.min(1.1,unitS()));
const spot=(k,i)=>{const [x,y,d=0]=SCENE[k].at[i],u=unitS(),fl=floorSpan();return[clamp(x*W+d*u,38,W-38),floorY()+(y>0?y/100*fl*.92:y*u)]};

/* ---------- sound: every noise has a voice, and all the voices fit together */
let AC=null,OUT=null,NB=null,muted=false,beds=null;
const SC=[0,3,5,7,10],hz=n=>146.83*2**((SC[((n%5)+5)%5]+12*Math.floor(n/5))/12),noteOf=id=>{const i=Object.keys(NOISES).indexOf(id),f=NOISES[id][1];return [6,-1,1,9][f]+(i*7+f)%6};
function wake(){try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();OUT=AC.createGain();OUT.gain.value=muted?0:.8;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running'&&!muted&&!asleep)AC.resume()}catch{}}
const ok=()=>AC&&!muted&&AC.state==='running';
function tone(f,t,d,v,type='sine',to){const o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,d*.2));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(OUT);o.start(t);o.stop(t+d+.03);return o}
function hiss(f,t,d,v,q=2,to){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=NB;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(a);a.connect(OUT);s.start(t,Math.random()*.6);s.stop(t+d+.02)}
/* big 0 to 1; w seconds from now */
function voice(id,big=.4,w=0,vol=1){if(!ok())return;const t=AC.currentTime+w,f=NOISES[id][1],n=hz(noteOf(id)),v=vol*(.1+big*.12),h=hash(noteOf(id)*13+f);
 if(f===0){const k=1+Math.round(big*3);for(let i=0;i<k;i++)tone(n*(1+i*.12*(h-.3)),t+i*.09,.16+big*.1,v,'sine',n*(1.5+h*.6)*(1+i*.1));if(big>.6)hiss(500,t,.5,v*.7,.8,1500)}
 else if(f===1){const d=.22+big*.35;let x=0,g=.012+h*.012;while(x<d){hiss(700+h*900+x*900,t+x,.03,v*1.5,5);tone(n*(1+x*.35),t+x,.045,v*.55,'triangle');x+=g*(1+.5*sin(x*20))+.006}if(big>.6){tone(98,t,.2,v*1.6,'triangle',55);hiss(240,t,.12,v*2,.7)}}
 else if(f===2){const d=.4+big*.5;for(const k of [1,1.006,2.003,3])tone(n*k,t,d,v*(k>1.5?.25:.5),k>2.5?'sine':'triangle');if(big>.6)tone(n*.5,t,d*1.2,v*.8,'sawtooth',n*.52)}
 else{const k=3+Math.round(big*6);for(let i=0;i<k;i++){const x=i*(.045+h*.03)+(i%3)*.012;hiss(2200+h*2200+(i%3)*500,t+x,.035,v*1.6,3);tone(n*(1+(i%2)*.06),t+x,.04,v*.5,'square')}}}
const SFX={tap:()=>tone(660,AC.currentTime,.05,.05,'triangle'),no:()=>tone(170,AC.currentTime,.12,.07,'triangle',130),hit:d=>{const t=AC.currentTime;hiss(300+d*40,t,.08+d*.01,.12+d*.012,1);for(let i=0;i<Math.min(6,d);i++)tone(1500-i*110,t+i*.03,.05,.03,'triangle')},
air:()=>hiss(700,AC.currentTime,.4,.12,1.2,1500),deep:()=>{hiss(350,AC.currentTime,.9,.16,1,1300)},up:()=>{const t=AC.currentTime;[0,3,7].forEach((n,i)=>tone(294*2**(n/12),t+i*.06,.14,.07,'triangle'))},down:()=>{const t=AC.currentTime;[7,3,0].forEach((n,i)=>tone(220*2**(n/12),t+i*.06,.14,.07,'triangle'))},
quiet:()=>{const t=AC.currentTime;tone(330,t,.7,.1,'sine',90)},ail:()=>{const t=AC.currentTime;tone(220,t,.25,.07,'triangle',233);tone(236,t+.02,.25,.06,'triangle',214)},win:()=>{const t=AC.currentTime;[0,3,5,7,10,12].forEach((n,i)=>tone(294*2**(n/12),t+i*.085,.35,.075,'triangle'))},join:()=>{const t=AC.currentTime;[0,7,12,15,19,24].forEach((n,i)=>{tone(294*2**(n/12),t+i*.1,.7,.07,'triangle');tone(588*2**(n/12),t+i*.1,.4,.025)})},page:()=>hiss(2500,AC.currentTime,.13,.08,.8,900),door:()=>{const t=AC.currentTime;for(let i=0;i<14;i++)hiss(500+i*40,t+i*.035+i*i*.0008,.03,.09,5);tone(110,t+.62,.2,.12,'triangle',70)}};
const sfx=(n,a)=>{if(ok())try{SFX[n](a)}catch{}};
/* a room's own quiet: a slow tune made of what lives there */
let nextNote=0,noteN=0;function hum(t){if(!ok()||V.s==='hush')return;if(t<nextNote)return;const bar=[0,2,4,3,1,4,2,3],r=V.s==='concert'?0:M.part;nextNote=t+(V.s==='bout'?.5:.85);noteN++;const n=bar[(noteN*3+r)%8]+(noteN%16<8?0:5)-5,T0=AC.currentTime+.02;if(hash(noteN*7+r)<.72)tone(hz(n),T0,1.1,.022,'triangle');if(noteN%8===0)tone(hz([-5,-3,-4,-2][(noteN/8+r)%4|0]),T0,3,.04,'sine')}

/* ---------- what is kept */
const KEY='went-creak-1',OPT='went-creak-sound';let M,V={s:'bout',t:0},B=null,asleep=false,speed=1;
const clean=()=>({v:1,own:['stair'],team:['stair'],kn:{},done:{},lost:{},part:0,q:[],hint:{},fin:0,no:12,plays:0,b:null,nd:{}});
const book=id=>M.kn[id]||(M.kn[id]={mv:NOISES[id][6].slice(),more:[]});
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1){M=clean();for(const k in M)if(s[k]!==undefined&&s[k]!==null&&typeof s[k]===typeof M[k]&&Array.isArray(s[k])===Array.isArray(M[k])||k==='b')M[k]=s[k]??M[k];
 M.own=[...new Set((Array.isArray(M.own)?M.own:[]).filter(k=>MINE.includes(k)))];if(!M.own.includes('stair'))M.own.unshift('stair');M.team=[...new Set((Array.isArray(M.team)?M.team:[]).filter(k=>M.own.includes(k)))].slice(0,TEAM);if(!M.team.length)M.team=[M.own[0]];
 for(const k in M.kn){const b=M.kn[k];if(!NOISES[k]||!b||!Array.isArray(b.mv)||!Array.isArray(b.more)||b.mv.length!==3||b.mv.concat(b.more).some(x=>!THINGS[x]))delete M.kn[k]}
 if(!Array.isArray(M.q))M.q=[];M.q=M.q.filter(e=>e&&(e.t==='listen'||e.t==='gift'?MINE.includes(e.id):e.t==='learn'?NOISES[e.id]&&THINGS[e.th]&&M.own.includes(e.id):e.t==='say'?FOLK[e.k]&&MEET[e.p]?.[e.i]:e.t==='open'?PARTS[e.p]:e.t==='concert'));M.part=clamp(M.part|0,0,7);M.no=Math.max(12,M.no|0);if(!open(M.part))M.part=0;return}}catch{}M=clean()}
let blocked=false;function save(){try{M.b=B?{s:{...B.at0,ev:[]},k:B.k}:null;localStorage.setItem(KEY,JSON.stringify(M))}catch{blocked=true}}
const key=(p,i)=>p===7?`7-${M.no}-${i}`:p+'-'+i,did=(p,i)=>!!M.done[key(p,i)],bossOf=p=>MEET[p].findIndex(m=>m.boss);
const open=p=>p===0||(p===7?!!M.fin:did(p-1,bossOf(p-1)));
/* the neighbours: made from the number on their door, the same every time */
const NEARBY=['Mr. Okafor hums while he irons','The twins, who aren’t asleep either','A piano nobody admits to','Somebody practising a speech','A very small dog with a very big opinion','Mrs. Lund and her second kettle','A baby, tuning up','The man who moves one chair'];
const homes={};function nextDoor(){const n=M.no;if(homes[n])return homes[n];const R={r:n*7919},pick=()=>MINE[Math.floor(rnd(R)*MINE.length)],o=[];for(let i=0;i<5;i++){const t=[];while(t.length<3){const k=pick();if(!t.includes(k))t.push(k)}o.push({k:t[0],who:i===4?'n':'w',name:i===4?NEARBY[n%8]:'',say:'You can hear it through the wall.',after:'They heard you, too.',t,a:2,s:Math.min(1.1,.92+(n-12)*.02+i*.01),two:rnd(R)<.3,rule:PARTS[1+Math.floor(rnd(R)*6)][1],boss:i===4?1:0})}return homes[n]=o}
const meets=p=>p===7?nextDoor():MEET[p];
/* which are awake enough to be met: two at a time, a person after two, the big one after all four */
function ready(p,i){const L=meets(p),m=L[i];if(!m)return false;if(did(p,i))return !m.end;const w=L.map((x,k)=>k).filter(k=>L[k].who==='w'),d=w.filter(k=>did(p,k)).length;if(m.end)return did(p,bossOf(p));if(m.boss)return d>=w.length;if(m.who==='p')return d>=Math.min(2,w.length);return w.indexOf(i)<=d+(p?1:0)}
/* ---------- a meeting */
function meet(p,i){const m=meets(p)[i];if(!m)return;if(m.end){V={s:'hush',t:0,left:null,near:0,air:0};return}M.part=p;M.plays++;const again=did(p,i),l=M.lost[key(p,i)]||0,s=begin({mine:M.team.map(k=>unit(k,book(k).mv)),foes:m.t.map((k,j)=>unit(k,NOISES[k][7].length&&(again||p===7)?swapIn(k,M.plays+j):null,m.s-Math.min(.5,l*.12))),part:p,a:m.a,two:m.two,rule:m.rule,seed:M.plays*131+p*17+i});if(!p&&!i&&!again)s.side[1].u[0].q=1;
 bout(s,p+'-'+i);save()}
const swapIn=(k,n)=>{const a=NOISES[k][6].slice(),x=NOISES[k][7][n%2];if(x)a[2-(n%2)]=x[1];return a};
const theirs=()=>{const [p,i]=B.k.split('-').map(Number);return{p,i,m:meets(p)[i]}};
function bout(s,k){B={s,k,q:[],e:null,et:0,show:snap(s),pick:[],slot:0,aim:s.n>1?[0,1]:[0],fx:[],pops:[],shake:0,idle:0,done:0,born:now,sound:{},at0:JSON.parse(JSON.stringify(s))};V={s:'bout',t:0};freeSlot();const {m,p}=theirs();tell(`${m.name||NOISES[m.k][0]}. ${PARTS[p][0]}.`)}
const snap=s=>({v:s.side.map(d=>d.u.map(u=>[u.hp,u.br,u.am,u.at,u.cov,u.bare,u.ch?1:0])),o:s.side.map(d=>d.on.slice())});
const busy=()=>!!(B.e||B.q.length||B.done);
function freeSlot(){B.slot=0;while(B.slot<B.s.n&&!alive(at(B.s,0,B.slot)))B.slot++;for(let i=0;i<B.s.n;i++)if(!alive(at(B.s,1,B.aim[i])))B.aim[i]=foeOf(B.s,0,i)}
function choose(a){if(busy()||B.s.need>=0)return;if(a.k==='m')a.j=B.aim[B.slot];B.pick[B.slot]=a;B.idle=0;let n=B.slot+1;while(n<B.s.n&&!alive(at(B.s,0,n)))n++;if(n<B.s.n){B.slot=n;return}
 if(B.pick.filter(x=>x&&x.k==='s').length>1&&B.pick[0].to===B.pick[1].to)B.pick[1]={k:'w'};turn(B.s,B.pick);play();B.pick=[];save()}
function play(){B.q=B.s.ev.slice();B.s.ev=[];B.at0=JSON.parse(JSON.stringify(B.s));B.e=null;B.idle=0;freeSlot()}
const LONG={go:.4,hit:.34,self:.45,air:.4,deep:.6,up:.22,down:.22,am:.4,cov:.2,mend:.35,clean:.25,sip:.2,boo:.3,lost:.45,wind:.4,quiet:.6,in:.45,quirk:.35,over:1.1};
const seen=(e,i)=>{const o=B.show.o[e][i];return B.s.side[e].u[o]};
function startEv(o){B.show={v:o.v,o:o.o};B.et=0;B.e=o;const P=o.i===undefined?null:seat(o.e,o.i),u=o.i===undefined?null:B.s.side[o.e].u[o.o[o.e][o.i]],pop=(t,c,z=20)=>B.pops.push({x:P.x,y:P.y-P.r*.5+24*B.pops.filter(q=>q.x===P.x&&q.a<.5).length,t,c,z,a:0});
 if(o.t==='go'){const x=THINGS[o.id],big=clamp((x[3]*(x[4].n||1)-2)/13,.1,1);voice(u.id,big);B.sound[o.e+''+o.i]=1;B.name={t:x[0],e:o.e,i:o.i,f:x[1],a:0}}
 if(o.t==='self'||o.t==='wind'){voice(u.id,.15);B.sound[o.e+''+o.i]=.6;B.name={t:THINGS[o.id][0],e:o.e,i:o.i,f:THINGS[o.id][1],a:0}}
 if(o.t==='hit'){sfx('hit',o.d);B.shake=Math.min(1,o.d/14);if(o.d)pop(o.d,o.soft?SOFT:WHITE,18+o.d);P.hit=1;const n=Math.min(16,o.d),f=NOISES[u.id][1];for(let k=0;k<n;k++){const a=-PI/2+(o.hp+k+.5)/u.mx*TAU,v=60+hash(k*7+now*9|0)*130;B.fx.push({x:P.x+P.r*cos(a),y:P.y+P.r*sin(a),vx:cos(a)*v,vy:sin(a)*v-40,r:hash(k)*6,f,a:0})}B['h'+o.e+o.i]=1}
 if(o.t==='quiet'){sfx('quiet')}if(o.t==='air')sfx('air');if(o.t==='deep')sfx('deep');if(o.t==='up'||o.t==='down')sfx(o.t);if(o.t==='am'){sfx('ail');pop(['','muffled','echoing','out of tune'][o.n],SOFT,16)}
 if(o.t==='boo')pop('!',INK2[3],34);if(o.t==='lost')pop('…startled',SOFT,16);if(o.t==='mend'&&o.d)pop('+'+o.d,INK[3],22);if(o.t==='quirk'){pop(QUIRKS[u.k0][0],INK2[3],17);if(o.e===0)M.hint['k'+u.k0]=1}if(o.t==='in')voice(u.id,.2);if(o.t==='sip')B.sound[o.e+''+o.i]=.2;if(o.t==='over'){B.done=1;if(o.w>0)sfx('win')}}
function boutTick(dt){for(const k in B.sound)B.sound[k]=Math.max(0,B.sound[k]-dt*2.2);for(const k of ['h00','h01','h10','h11'])if(B[k])B[k]=Math.max(0,B[k]-dt*4);B.shake=Math.max(0,B.shake-dt*4);for(const p of B.pops)p.a+=dt;B.pops=B.pops.filter(p=>p.a<1.1);for(const p of B.fx){p.a+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.r+=dt*7}B.fx=B.fx.filter(p=>p.a<.9);if(B.name){B.name.a+=dt;if(B.name.a>1.1)B.name=null}
 if(B.e){B.et+=dt*(B.fast?3:1);if(B.et>=LONG[B.e.t]){const o=B.e;B.e=null;if(o.t==='over'){finish(o.w);return}}}
 if(!B.e){if(B.q.length)startEv(B.q.shift());else{B.fast=0;if(!B.live){B.show=snap(B.s)}B.idle+=dt}}}
/* what comes after: kept in a list and saved, so that closing the page never loses any of it */
function finish(w){const {p,i,m}=theirs(),k=key(p,i),s=B.s,us=s.side[0].u,first=!M.done[k];
 if(w<0){M.lost[k]=(M.lost[k]||0)+1;B=null;V={s:'lost',t:0,m,p,i};save();return}
 delete M.lost[k];const q=[];M.done[k]=1;if(m.after&&first)q.push({t:'say',k:p===7?null:m.k,p,i});if(first&&m.give&&!M.own.includes(m.give))q.push({t:m.who==='w'?'listen':'gift',id:m.give});
 let n=0;for(const u of us){u.log.alone=us.filter(alive).length===1&&us.length>1;u.log.pair=s.n>1;if(!alive(u))continue;const b=book(u.id);for(const [c,th] of NOISES[u.id][7])if(n<2&&!b.mv.includes(th)&&!b.more.includes(th)&&LEARN[c](u)){q.push({t:'learn',id:u.id,th,c});n++;break}}
 if(p===7&&m.boss){const l=M.own.map(id=>[id,Object.keys(THINGS).filter(t=>THINGS[t][1]===NOISES[id][1]&&!book(id).mv.includes(t)&&!book(id).more.includes(t))]).filter(x=>x[1].length);if(l.length){const [id,ts]=l[(M.no*5+M.plays)%l.length];q.push({t:'learn',id,th:ts[M.plays%ts.length],c:'next'})}M.no++;for(const x in M.done)if(x[0]==='7')delete M.done[x]}
 if(first&&m.boss&&p<6)q.push({t:'open',p:p+1});M.q.push(...q.filter(e=>e.t!=='say'||e.k));B=null;save();next()}
function next(){const e=M.q[0];if(!e){V={s:'hub',t:0};save();return}V={s:e.t,t:0,e};if(e.t==='listen')Object.assign(V,{fill:0,ph:0,hold:0,shy:0});if(e.t==='open'){sfx('door')}if(e.t==='gift'){join(e.id);sfx('join');voice(e.id,.5,.7)}if(e.t==='learn'){sfx('up')}if(e.t==='concert')startConcert()}
function done1(){M.q.shift();save();next()}
function join(id){if(!M.own.includes(id))M.own.push(id);book(id);if(M.team.length<TEAM&&!M.team.includes(id))M.team.push(id);save()}
function learn(e,at){const b=book(e.id);if(!b.mv.includes(e.th)&&!b.more.includes(e.th)){if(at===undefined)b.more.push(e.th);else{b.more.push(b.mv[at]);b.mv[at]=e.th}}sfx('win');voice(e.id,.5);done1()}
/* the end: everybody together */
function startConcert(){V={s:'concert',t:0,e:V.e,on:{},n:0,full:0,end:0}}
const tell=t=>{const l=$('live');if(l)l.textContent=t};

/* ---------- the screens. Each one says what can be touched while it draws */
let hits=[],press=null,peekCard=null;
const btn=(x,y,w,h,fn,o={})=>{hits.push({x,y,w,h,fn,...o})},isDown=h=>press&&press.id===h;
const ROMAN=n=>n;
function sheet(){g.fillStyle=PAPER;g.fillRect(0,0,W,H);g.strokeStyle='#22306a';g.lineWidth=1;g.globalAlpha=.5;g.beginPath();for(let y=TOP%26;y<H;y+=26){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();g.globalAlpha=1}
const veil=a=>{g.fillStyle=`rgba(9,13,38,${a})`;g.fillRect(0,0,W,H)};
/* where everybody stands */
function lay(){const u=BOT-TOP,side=W>u*1.05&&W>560,ch=clamp(u*.17,80,124),n=B?B.s.n:1,y0=TOP+(side?50:46),y1=BOT-ch-12;return{u,side,ch,n,y0,y1,r:(n>1?.74:1)*Math.min(side?W*.13:W*.2,(y1-y0)*(side?.29:u<600?.185:.2))}}
function seat(e,i){const L=lay(),{y0,y1,r,n,side}=L,h=y1-y0;if(side){const x=n>1?(e?[.63,.82][i]:[.37,.18][i]):e?.68:.32;return{x:x*W,y:y0+h*(n>1?(i?.6:.42):.5),r}}return n>1?{x:W*(e?[.3,.72][i]:[.27,.68][i]),y:y0+h*(e?.25:.74),r}:{x:W*(e?.6:.37),y:y0+h*(e?.25:.73),r}}
const benchSeat=(e,k)=>{const L=lay(),r=clamp(L.u*(L.side?.045:.032),16,38);if(L.side&&L.n<2){const q=seat(e,0),x=clamp(q.x+(e?1:-1)*(q.r*1.3+r+16),r+14,W-r-14);return{x,y:q.y-(r+13)+k*(r*2+26),r}}return L.side?{x:e?W-52:52,y:L.y0+r+8+k*(r*2+26),r}:{x:W-r-16,y:e?L.y0+r+10+k*(r*2+12):L.y1-r-12-k*(r*2+20),r}};
/* the thread between two noises: as many loops as teeth it takes */
function thread(a,b,col,n,part,al,off=0,w=1.6){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,s=a.r*1.16,L=Math.max(10,d-s-b.r*1.2),R=clamp(L/n*.55,4,13),N=Math.max(24,n*22)|0,m=N*part;g.strokeStyle=col;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.globalAlpha=al;g.beginPath();for(let i=0;i<=m;i++){const k=i/N,t=k*n*TAU+off,am=R*sin(Math.min(1,k*6,(1-k)*6+.1)*PI/2),X=s+k*L+am*sin(t),Y=am*(cos(t)-1)*.9+am*.8;const x=a.x+ux*X-uy*Y,y=a.y+uy*X+ux*Y;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.globalAlpha=1}
const hint=(x,y,hold,t=now)=>{const k=(t%1.5)/1.5,d=hold?(k<.15?k/.15:k<.8?1:1-(k-.8)/.2):sin(clamp(k*2,0,1)*PI);g.save();g.translate(x+12,y+16+(1-d)*12);g.rotate(-.35);if(d>.5){g.strokeStyle=WHITE;g.globalAlpha=.5;g.lineWidth=1.5;g.beginPath();g.arc(-2,-14,10+(hold?k*22:k*14),0,TAU);g.stroke();g.globalAlpha=1}
 const p=bend([[-4,-14],[2,-16],[5,-10],[6,2],[16,4],[20,12],[18,28],[2,30],[-8,18],[-12,10],[-6,8],[-3,10]],1);g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=WHITE;g.fill();g.strokeStyle=DEEP;g.lineWidth=1.6;g.stroke();g.restore()};
const back=(fn)=>{const x=8,y=TOP+(TOP>20?-2:0);sketchBtn(x,y,44,44,()=>{g.strokeStyle=WHITE;g.lineWidth=2;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x+26,y+13);g.lineTo(x+16,y+22);g.lineTo(x+26,y+31);g.stroke()},fn,'back',1)};
function sketchBtn(x,y,w,h,ic,fn,id,bare,o={}){if(!bare){g.fillStyle=isDown(id)?LIFT2:o.fill||LIFT;g.beginPath();g.roundRect(x,y,w,h,12);g.fill();g.strokeStyle=o.col||SOFT;g.lineWidth=1.6;g.stroke();g.globalAlpha=.4;g.beginPath();g.roundRect(x+1.5,y-1.5,w-2,h+2,13);g.stroke();g.globalAlpha=1}ic&&ic();btn(x,y,w,h,fn,{id,...o})}
const label=(s,x,y,w,h,fn,o={})=>sketchBtn(x-w/2,y,w,h,()=>type(s,x,y+h/2+1,fitz(s,w-20,o.z||17),o.ink||WHITE),fn,o.id||s,0,o);
/* one thing on a card */
function card(x,y,w,h,id,o={}){const [name,f,c,p,x4]=THINGS[id],col=INK[f],dn=o.down,lift=dn?3:0;g.save();g.translate(0,lift);if(o.off)g.globalAlpha=.5;
 g.fillStyle=dn?LIFT2:LIFT;g.beginPath();g.roundRect(x,y,w,h,13);g.fill();g.save();g.clip();const st=o.off?1:g.globalAlpha;g.globalAlpha=.13*st;fam(f,x+w-16,y+h*.44,h*.36,col);g.globalAlpha=st;g.restore();
 g.strokeStyle=col;g.lineWidth=o.fit>1?2.8:1.7;if(o.fit&&o.fit<1)g.setLineDash([5,5]);g.beginPath();g.roundRect(x,y,w,h,13);g.stroke();g.setLineDash([]);if(o.fit>1&&!o.off){g.globalAlpha=.35+.3*sin(now*4);g.lineWidth=2;g.beginPath();g.roundRect(x-3.5,y-3.5,w+7,h+7,16);g.stroke();g.globalAlpha=1}
 const z=fitz(name,w-22,w>150?17:15,11.5,NAMEF,'italic 700');type(name,x+w/2,y+h*.17,z,WHITE,'center',NAMEF,'italic 700');
 const S=says(x4),n=o.n??p,my=y+h*(S.length?.42:.5);let L=x+12;if(p){const nz=clamp(h*.29,22,34),t=n+(x4.n>1?'×'+x4.n:'');const tw=wide(t,nz);const X=x+w/2-(tw+16)/2;g.fillStyle=col;g.beginPath();const a=X+5,b=my;g.moveTo(a-7,b+6);g.lineTo(a-4,b-6);g.lineTo(a+4,b-6);g.lineTo(a+7,b+6);g.closePath();g.fill();type(t,X+17+tw/2,my+1,nz);if(o.fit&&o.fit!==1&&!o.glow){g.strokeStyle=o.fit>1?WHITE:SOFT;g.lineWidth=2.2;g.lineCap='round';g.beginPath();const u=o.fit>1?-1:1,q=X+tw+26;for(const k of o.fit>1?[-3,4]:[0]){g.moveTo(q-5,b+k-u*3);g.lineTo(q,b+k+u*3);g.lineTo(q+5,b+k-u*3)}g.stroke()}}
 else sign(S[0],x+w/2,my,clamp(h*.13,10,15),col);
 if(S.length){const s=S.filter(k=>k!=='n'),tx=s.slice(0,2).map(k=>k==='h'?'mends '+x4.h:k==='g'?'+'+x4.g+' breath':WORD[k]);if(h>96&&tx.length>1){type(tx[0],x+w/2,y+h*.62,fitz(tx[0],w-10,13.5,12),SOFT);type(tx[1],x+w/2,y+h*.75,fitz(tx[1],w-10,13.5,12),SOFT)}else if(tx.length){const t=tx.length>1&&wide(tx.join(', '),13)<w-10?tx.join(', '):tx[0];type(t,x+w/2,y+h*(h>96?.66:.67),fitz(t,w-10,13.5,12),SOFT)}}
 const k=o.cost??c,ww=Math.min(w-20,k*11);wave(x+w/2-ww/2,y+h*.93,ww,k,o.have===undefined?k:Math.min(k,o.have),col,{a:4.5,lw:2});g.restore()}
/* one noise with its wheel, as it stands in a meeting */
function stand(e,i,L){const s=B.s,o=B.show.o[e][i],u=s.side[e].u[o],v=B.show.v[e][o],P=seat(e,i),f=NOISES[u.id][1],[hp,br,am,sw,cov,bare,ch]=v,shk=(B['h'+e+i]||0)*7,dying=B.e&&B.e.t==='quiet'&&B.e.e===e&&B.e.i===i?B.et/LONG.quiet:0,inn=B.e&&B.e.t==='in'&&B.e.e===e&&B.e.i===i?ease(B.et/LONG.in):1;
 if(hp<=0&&!dying)return P;const own=e===0&&B.slot===i&&!busy()&&s.need<0,plan=!busy()&&s.need<0?s.plan[i]:null,k=1+sw*.09,X=P.x+sin(now*61)*shk+(1-inn)*(e?W*.4:-W*.4),Y=P.y+cos(now*53)*shk;let risk=0;
 if(!busy()&&s.need<0){if(e===0){for(let j=0;j<s.n;j++){const w=at(s,1,j);if(!alive(w))continue;if(w.ch&&w.ch.n<1&&foeAim(w.ch,j)===i)risk+=teeth(s,w,u,w.ch.id);const a=s.plan[j];if(a&&a.k==='m'&&THINGS[a.id][3]&&!THINGS[a.id][4].w&&(foeAim(a,j)===i)){const c=press&&press.id==='me'+i&&now-press.t>.14?{...u,bare:1}:u;risk+=teeth(s,w,c,a.id)*(THINGS[a.id][4].n||1)}}}
  else if(press&&press.card&&B.aim[B.slot]===i){const me=at(s,0,B.slot);risk=teeth(s,me,lens(u,s.plan[i]),press.card)*(THINGS[press.card][4].n||1)}}
 const soon=e&&plan&&plan.k==='r'&&u.k!=='thick';if(sw>0)for(let q=0;q<sw;q++){g.strokeStyle=INK[f];g.globalAlpha=.25;g.lineWidth=1.4;g.beginPath();g.arc(X,Y,P.r*(1.2+q*.09)+sin(now*3+q)*2,0,TAU);g.stroke();g.globalAlpha=1}
 if(own){g.globalAlpha=.14;g.fillStyle=INK[f];g.beginPath();g.arc(X,Y,P.r*1.2,0,TAU);g.fill();g.globalAlpha=1}
 g.globalAlpha=1-dying;gear(X,Y,P.r,hp,u.mx,f,{risk,rot:now*.05*(e?-1:1)});figure(u.id,X,Y,P.r*.86*k*(1+dying*.5),now,{al:1-dying,sound:B.sound[e+''+i]||0,slack:(bare&&u.k!=='thick')||soon?1:0,muff:am===1,echo:am===2,jit:am===3?1:0,look:e?-1:1,lookY:e?1:-1,shut:dying>0,part:1-dying,puff:sw});g.globalAlpha=1;
 if(cov||(e&&plan&&plan.k==='m'&&THINGS[plan.id][4].b)){g.strokeStyle=WHITE;g.lineWidth=2;g.globalAlpha=cov?.9:.45;g.setLineDash(cov?[]:[6,6]);for(const q of [1.2,1.28]){g.beginPath();g.arc(X,Y,P.r*q,e?.1:-PI+.1,e?PI-.1:-.1);g.stroke()}g.setLineDash([]);g.globalAlpha=1}
 if(ch){sign('w',X-P.r*.95,Y-P.r*.9,9,INK2[3])}if(am){const q=X+P.r*.98,z=Y-P.r*.86;g.fillStyle=DEEP;g.beginPath();g.arc(q,z,14,0,TAU);g.fill();sign(['','m','e','t'][am],q,z,7.5,INK2[3])}
 if(dying<.3){const ww=Math.min(P.r*2.1,u.bx*13),wy=Y+P.r*1.12+15,sh=B.lowT&&e===0&&own?sin(now*40)*3*B.lowT:0;wave(X-ww/2+sh,wy,ww,u.bx,br,e?INK[f]:WHITE,{a:5,lw:e?1.6:2.4,live:1});if(own&&peek()){const c=cost(u,peek());g.globalAlpha=.6+.4*sin(now*8);wave(X-ww/2+(br-c)*ww/u.bx,wy,c*ww/u.bx,c,c,INK2[3],{a:6,lw:3.4});g.globalAlpha=1}}
 return P}
const peek=()=>press&&press.card;const lens=(u,a)=>({...u,bare:a&&a.k==='r'?1:0,cov:a&&a.k==='m'&&THINGS[a.id][4].b?1:0});const foeAim=(a,j)=>{const t=a.j??j;return alive(at(B.s,0,t))?t:foeOf(B.s,1,j)};
/* what they are about to do, drawn between you */
let badges=[];
function omen(j,L){const s=B.s,a=s.plan[j],w=at(s,1,j);if(!a||!alive(w))return;const A=seat(1,j),put=(k,col=WHITE,t)=>{const x=L.side?A.x-A.r*1.45:A.x-A.r*1.32,y=A.y+A.r*(L.side?.9:.5);g.fillStyle=DEEP;g.beginPath();g.arc(x,y,17,0,TAU);g.fill();g.strokeStyle=col;g.lineWidth=1.5;g.stroke();if(t)type(t,x,y+1,15,col);else sign(k,x,y,8,col);const w={g:'a breath',y:'deep breath',o:'swaps',w:'winds up'}[k]||WORD[k]||'',q=wide(w,13)/2;type(w,clamp(x,q+8,W-q-8),y+28,13,col)};
 const ck=w.ch&&w.ch.n<1;if(ck){const u=seat(0,foeAim(w.ch,j));thread(A,u,INK2[3],5,.9,.8,-now*3)}
 if(a.k==='w')return put('g',SOFT);if(a.k==='r')return put('y',INK2[3]);if(a.k==='s')return put('o',SOFT);const [,f,c,p,x]=THINGS[a.id];if(!p)return put(says(x)[0],INK[f]);if(x.w)return put('w',INK2[3]);
 const i=foeAim(a,j),u=at(s,0,i),U=seat(0,i),d=teeth(s,w,u,a.id)*(x.n||1),n=clamp(Math.round(d*.8),2,14);thread(A,U,INK[f],n,.3+.62*ease(Math.min(1,B.idle*1.6)),.75,-now*2.2);let q=.46;/* on a phone held upright the number goes under their breath, not on it */if(!L.side){const a=A.y+A.r*1.12+40,b=U.y-U.r*1.2-20;q=clamp((Math.min(a,Math.max(b,(a+b)/2))-A.y)/(U.y-A.y),.4,.62)}else if(j)q=A.r*1.2/Math.hypot(U.x-A.x,U.y-A.y);const X=mix(A.x,U.x,q),Y=mix(A.y,U.y,q);badges.push(()=>{g.fillStyle=DEEP;g.beginPath();g.arc(X,Y,17,0,TAU);g.fill();g.strokeStyle=INK[f];g.lineWidth=1.6;g.stroke();type(d,X,Y+1,17);
 const S=says(x).filter(k=>'stmedk'.includes(k));if(S.length){const z=X+27;g.fillStyle=DEEP;g.beginPath();g.arc(z+4,Y,14,0,TAU);g.fill();g.strokeStyle=INK2[3];g.stroke();sign(S[0],z+4,Y,7.5,INK2[3])}})}
function drawBout(){const s=B.s,L=lay(),{p,m}=theirs();g.drawImage(room(p),0,0,W,H);veil(.5);const G=g.createRadialGradient(W/2,(L.y0+L.y1)/2,20,W/2,(L.y0+L.y1)/2,Math.max(W,H)*.6);G.addColorStop(0,'rgba(14,20,52,.55)');G.addColorStop(1,'rgba(8,11,32,.8)');g.fillStyle=G;g.fillRect(0,0,W,H);
 g.save();if(B.shake>.05&&!calm)g.translate(sin(now*70)*B.shake*5,0);
 if(FOLK[m.k]){const A=seat(1,0),k=clamp(A.r/72,.55,1.35);g.save();if(L.side)g.translate(W/2,L.y0+62*k);else g.translate(s.n>1?W*.51:Math.max(52*k,A.x-A.r-62*k),L.y0+(s.n>1?26*k:54*k));g.scale(k*(s.n>1?.7:1),k*(s.n>1?.7:1));g.translate(0,sin(now*1.4)*1.5);pr=99;FOLK[m.k]();g.restore()}
 const plans=!busy()&&s.need<0;badges=[];if(plans)for(let j=0;j<s.n;j++)omen(j,L);
 if(B.e&&B.e.t==='go'){const o=B.e,k=clamp(B.et/LONG.go,0,1),x=THINGS[o.id];thread(seat(o.e,o.i),seat(1-o.e,o.j),INK[x[1]],clamp(x[3]*(x[4].n||1)*.8|0,2,14),ease(k*1.2),1,0,3)}
 for(const e of [1,0])for(let i=0;i<s.n;i++){const P=stand(e,i,L),u=at(s,e,i);if(!busy()&&s.need<0&&alive(u)){if(e===0&&B.slot===i){btn(P.x-P.r*1.2,P.y-P.r*1.2,P.r*2.4,P.r*2.4+24,()=>{if(B.k==='0-0'&&!s.turn)voice(u.id,.3);else choose({k:'w'})},{id:'me'+i,hold:()=>{if(B.k==='0-0'&&!s.turn)voice(u.id,.3);else choose({k:'r'})},quiet:1});
    if(press&&press.id==='me'+i){const k=clamp((now-press.t-.12)/.45,0,1);if(k){g.strokeStyle=WHITE;g.lineWidth=4;g.beginPath();g.arc(P.x,P.y,P.r*1.24,-PI/2,-PI/2+TAU*k);g.stroke()}}}
   if(e===1&&s.n>1){btn(P.x-P.r*1.1,P.y-P.r*1.1,P.r*2.2,P.r*2.2,()=>{B.aim[B.slot]=i;sfx('tap')},{id:'foe'+i});if(B.aim[B.slot]===i){g.strokeStyle=WHITE;g.lineWidth=1.6;g.setLineDash([3,7]);g.lineDashOffset=-now*14;g.beginPath();g.arc(P.x,P.y,P.r*1.27,0,TAU);g.stroke();g.setLineDash([])}}
   if(e===0&&s.n>1&&B.pick[i]){sign('c',P.x+P.r*.9,P.y+P.r*.9,9,INK[3])}}}
 for(const e of [0,1]){let k=0;s.side[e].u.forEach((u,j)=>{if(B.show.o[e].includes(j))return;const hp=B.show.v[e][j][0],P=benchSeat(e,k++),f=NOISES[u.id][1];if(hp<=0){g.globalAlpha=.35;g.strokeStyle=FAINT;g.lineWidth=1.3;g.setLineDash([2,4]);g.beginPath();g.arc(P.x,P.y,P.r*.7,0,TAU);g.stroke();g.setLineDash([]);g.globalAlpha=1;return}
   const can1=e===0&&!busy(),pu=s.need>=0&&e===0?1+.12*sin(now*6):1;gear(P.x,P.y,P.r*pu,Math.ceil(hp/u.mx*12),12,f);figure(u.id,P.x,P.y,P.r*.82*pu,now,{small:1,look:e?-1:1});if(can1&&!(B.pick[0]?.k==='s'&&B.pick[0].to===j))btn(P.x-Math.max(24,P.r+6),P.y-Math.max(24,P.r+6),Math.max(48,P.r*2+12),Math.max(48,P.r*2+12),()=>{if(s.need>=0){come(s,j);play();save()}else choose({k:'s',to:j})},{id:'b'+j});if(s.need>=0&&e===0&&k===1&&B.idle>1)hint(P.x,P.y)})}
 for(const f of badges)f();
 for(const q of B.fx){g.save();g.translate(q.x,q.y);g.rotate(q.r);g.globalAlpha=1-q.a/.9;g.fillStyle=INK[q.f];g.beginPath();g.moveTo(-5,4);g.lineTo(-3,-4);g.lineTo(3,-4);g.lineTo(5,4);g.fill();g.restore()}
 for(const q of B.pops){g.globalAlpha=clamp(2.2-q.a*2,0,1);const x=clamp(q.x,50,W-50);g.lineJoin='round';g.font=`700 ${q.z}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.strokeStyle=DEEP;g.lineWidth=5;const y=q.y-ease(q.a*2)*30;g.strokeText(q.t,x,y);g.fillStyle=q.c;g.fillText(q.t,x,y);g.globalAlpha=1}
 if(B.name){const P=seat(B.name.e,B.name.i),a=B.name.a;g.globalAlpha=clamp(3-a*3,0,1);type(B.name.t,clamp(P.x,80,W-80),P.y+(B.name.e?-1:1)*(P.r*1.2+(B.name.e?16:36)),19,INK[B.name.f],'center',NAMEF,'italic 700');g.globalAlpha=1}g.restore();
 /* the top: who, and what this part of the house does */
 const who=at(s,1,0),nm=m.name||(s.n<2&&alive(who)?NOISES[who.id][0]:NOISES[m.k][0]),old=late(s)>1,r=old?'late':s.rule,tx=old?'It is late. Everything gets louder':RULES[r];if(!s.over)back(()=>{const l=M.lost;B=null;V={s:'hub',t:0};save()});const nz=fitz(nm,W-116,W>700?22:18,13,NAMEF,'italic 700');type(nm,W/2,TOP+16,nz,WHITE,'center',NAMEF,'italic 700');
 if(r&&tx){const a=s.turn<2||s.turn%6===5||old?1:.6;g.globalAlpha=a;const two=wide(tx,12.5)>W-116;two?lines(tx,W-116,13).forEach((l,k)=>type(l,W/2,TOP+34+k*15,13,INK2[3])):type(tx,W/2,TOP+(W>700?39:36),fitz(tx,W-116,W>700?15:13.5,12.5),INK2[3]);g.globalAlpha=1}
 /* the cards */
 const cw=Math.min(190,(W-24)/3-8),x0=W/2-(cw*3+16)/2,y=BOT-L.ch;const u=at(s,0,Math.min(B.slot,s.n-1));if(u&&alive(u)&&s.need<0){const bz=busy(),j=B.aim[B.slot]>=0?B.aim[B.slot]:0,v=lens(at(s,1,j)||u,s.plan[j]);u.mv.forEach((id,k)=>{const x=x0+k*(cw+8),c=can(s,u,id),t=THINGS[id];if(bz)g.globalAlpha=.45;card(x,y,cw,L.ch,id,{n:t[3]?teeth(s,u,v,id):0,fit:t[3]?fits(t[1],v.f):0,off:!c||bz,down:isDown('c'+k),cost:cost(u,id),have:c?undefined:u.br});g.globalAlpha=1;if(!bz)btn(x-3,y-4,cw+6,L.ch+10,()=>c?choose({k:'m',id}):(sfx('no'),B.lowT=1,B.pops=B.pops.filter(q=>!q.no),B.pops.push({x:x+cw/2,y:y-6,t:u.br<cost(u,id)?'not enough breath':u.ch?'not while winding up':'not twice running',c:SOFT,z:15,a:0,no:1})),{id:'c'+k,card:c?id:null})});
  if(!bz&&!press){const P=seat(0,B.slot),any=u.mv.some(id=>can(s,u,id)&&THINGS[id][3]);if(!M.hint.tap&&B.idle>1.6){const b=u.mv.findIndex(id=>can(s,u,id)&&THINGS[id][3]);if(b>=0)hint(x0+b*(cw+8)+cw*.74,y+L.ch*.62)}else if(!any&&B.idle>.8){const calmNow=s.plan.every(a=>a.k!=='m'||!THINGS[a.id][3]),h=calmNow||M.hint.air>1&&!M.hint.deep;hint(P.x,P.y+P.r*.2,h)}else if(!M.hint.swap&&s.turn>1&&bench(s,0).length&&B.idle>3&&s.side[1].u.some(alive)&&DROWNS[at(s,1,0)?.f]===u.f){const q=benchSeat(0,0);hint(q.x,q.y)}}}
 B.lowT=Math.max(0,(B.lowT||0)-.03);if(busy())btn(0,TOP+46,W,H,()=>{B.fast=1},{id:'fast',quiet:1})}
const RULES={lend:PARTS[1][2],tiles:PARTS[2][2],carpet:PARTS[3][2],dark:PARTS[4][2],draught:PARTS[5][2],once:PARTS[6][2]};
/* a part of the house */
let slide=0;
function drawHub(){const p=M.part,L=meets(p),u=unitS(),r=clamp(25*u,24,42);const off=V.dx||0;g.fillStyle=DEEP;g.fillRect(0,0,W,H);g.save();g.translate(off,0);g.drawImage(room(p),0,0,W,H);let want=-1;
 L.forEach((m,i)=>{const [x,y]=spot(p,i),rd=ready(p,i),dn=did(p,i),f=m.who==='s'?0:NOISES[m.k][1];if(m.end){if(rd){want=i;const k=1+.06*sin(now*1.2);g.fillStyle='#04060f';g.beginPath();g.ellipse(x,y,r*.9*k,r*1.2*k,0,0,TAU);g.fill();btn(x-r*1.4,y-r*1.6,r*2.8,r*3.2,()=>meet(p,i),{id:'m'+i})}return}
  if(FOLK[m.k]){const k=u*(m.k==='house'?.6:.62);g.save();g.translate(x-(m.boss?0:0),y);g.scale(k,k);g.globalAlpha=1;penA=rd?1:.4;pr=i*77+5;if(m.k==='cat'||m.k==='toad'||m.k==='dog')g.translate(0,sin(now*1.2)*1);FOLK[m.k]();penA=1;g.restore()}
  const X=FOLK[m.k]?clamp(x+42*u,30,W-30):x,Y=FOLK[m.k]?y-30*u:y,rr=FOLK[m.k]?r*.72:r;if(!rd){g.globalAlpha=.4;figure(m.k,X,Y,rr*.6,now*.3,{small:1,col:FAINT,col2:FAINT,shut:1,al:.5});g.globalAlpha=1;return}
  if(!dn){if(want<0)want=i;for(let k=0;k<2;k++){const q=(now*.5+k*.5+i*.23)%1;g.strokeStyle=INK[f];g.globalAlpha=(1-q)*.6;g.lineWidth=1.6;g.beginPath();g.arc(X,Y,rr*(1+q*.8),0,TAU);g.stroke()}g.globalAlpha=1}
  g.fillStyle='rgba(9,13,38,.62)';g.beginPath();g.arc(X,Y,rr*1.02,0,TAU);g.fill();figure(m.k,X,Y,rr*(dn?.8:1),now,{small:1,sound:dn?0:Math.max(0,sin(now*2.2+i*2))*.5,al:dn?.6:1,shut:dn});if(dn)sign('c',X+rr*.8,Y+rr*.8,6,INK[3]);else{const t=m.t.length;for(let k=0;k<t;k++)fam(NOISES[m.t[k]][1],X+(k-(t-1)/2)*17,Y+rr+13,6)}
  btn(X-Math.max(26,rr+6),Y-Math.max(26,rr+6),Math.max(52,rr*2+12),Math.max(52,rr*2+18),()=>{voice(m.k,.3);meet(p,i)},{id:'m'+i})});
 g.restore();
 /* you, and those who came along */
 const tz=clamp(u*26,24,36),ty=BOT-tz-8,gap=tz*2.7,n=TEAM,tx=W/2+tz*.9-(n-1)*gap/2;child(tx-gap*.98,ty-6*u*.8,u*.68,now);for(let k=0;k<n;k++){const id=M.team[k],x=tx+k*gap;if(id){gear(x,ty,tz,12,12,NOISES[id][1],{rot:now*.05});figure(id,x,ty,tz*.84,now,{small:1})}else{g.strokeStyle=FAINT;g.lineWidth=1.5;g.setLineDash([3,5]);g.beginPath();g.arc(x,ty,tz,0,TAU);g.stroke();g.setLineDash([])}}
 if(M.own.length>1)btn(tx-tz-8,ty-tz-6,(n-1)*gap+tz*2+(tx+(n-1)*gap+tz+22<W-14?50:16),tz*2+12,()=>{sfx('page');V={s:'book',t:0,pg:0}},{id:'team'});if(M.own.length>1){const bx=tx+(n-1)*gap+tz+22;if(bx<W-14){pen(rc(bx-9,ty-14,22,28),WHITE,1.5,1,LIFT2);line(bx-4,ty-14,bx-4,ty+14,SOFT,1.2);line(bx+1,ty-6,bx+9,ty-6,SOFT,1.2);line(bx+1,ty,bx+9,ty,SOFT,1.2)}}
 const nm=p===7?`At Number ${M.no}`:PARTS[p][0];type(nm,W/2,TOP+20,fitz(nm,170,21,15,NAMEF,'italic 700'),WHITE,'center',NAMEF,'italic 700');
 const N=M.fin?8:7;for(let k=0;k<N;k++){const x=W/2+(k-(N-1)/2)*15,y=TOP+42,o=open(k);g.beginPath();g.arc(x,y,k===p?5:3.6,0,TAU);if(o){g.fillStyle=k===p?WHITE:SOFT;g.fill()}else{g.strokeStyle=FAINT;g.lineWidth=1.3;g.stroke()}}
 const ar=(d)=>{const q=p+d;if(q<0||q>=N)return;const o=open(q),x=W/2+d*104,y=TOP+36,fresh=o&&q<7&&meets(q).some((m,i)=>!did(q,i)&&!m.end)&&want<0;if(!o)return;g.fillStyle='rgba(9,13,38,.7)';g.beginPath();g.arc(x,y,17,0,TAU);g.fill();g.strokeStyle=fresh?INK2[3]:SOFT;g.lineWidth=fresh?2.6:1.8;g.stroke();g.beginPath();g.moveTo(x-d*4,y-8);g.lineTo(x+d*5,y);g.lineTo(x-d*4,y+8);g.lineJoin='round';g.stroke();btn(x-25,y-24,50,48,()=>goPart(q),{id:'ar'+d});if(fresh&&V.t>1.2)hint(x,y)};ar(-1);ar(1);
 if(want>=0&&V.t>2&&(M.plays<4||V.t>9)){const m=L[want],[x,y]=spot(p,want);hint(FOLK[m.k]?x+42*u:x,FOLK[m.k]?y-30*u:y)}}
function goPart(q){if(!open(q)||q<0||q>7||q===7&&!M.fin)return;M.part=q;sfx('door');V={s:'hub',t:0};save();tell(PARTS[q][0])}
function drawLost(){g.drawImage(room(M.part),0,0,W,H);veil(.7);const r=Math.min(W*.24,(BOT-TOP)*.17),y=TOP+(BOT-TOP)*.32;figure(V.m.k,W/2,y,r*(1+.03*sin(now*3)),now,{sound:.3});if(BOT-TOP>500)child(W/2,y+r+70,clamp(r/70,.8,1.3),now);const t='It was louder. This once.';type(t,W/2,TOP+38,fitz(t,W-110,23,16,NAMEF,'italic 700'),WHITE,'center',NAMEF,'italic 700');
 const w=Math.min(300,W-48);let by=BOT-118;type('But you tired it out a little.',W/2,by-20,15,SOFT);label('Again',W/2,by,w,52,()=>meet(V.p,V.i),{fill:LIFT2,col:INK2[3],z:19});label('Choose who comes along',W/2,by+62,w,48,()=>{V={s:'book',t:0,pg:0}})}
/* listening: hold while it sounds, let go while it is still */
function drawListen(dt){const id=V.e.id,f=NOISES[id][1],cx=W/2,wd=W>700,cy=TOP+(BOT-TOP)*(wd?.47:.4),r=Math.min(W*.27,(BOT-TOP)*.21),P=2.7;V.ph+=dt;const q=(V.ph%P)/P,on=q<.6,a=on?sin(q/.6*PI):0;if(on&&!V.was)voice(id,.35);V.was=on;const h=press&&press.id==='ear'&&!V.end;
 if(h){if(on||q<.68){V.fill+=dt/2.4;V.shy=Math.max(0,V.shy-dt*2)}else{V.shy=Math.min(1,V.shy+dt*2.4);V.fill=Math.max(0,V.fill-dt*.05)}}else V.shy=Math.max(0,V.shy-dt*1.5);if(V.h1&&!h&&!V.end)V.lift=now;if(h&&!V.h1)V.h0=now;V.h1=h;if(V.fill>=1&&!V.end){V.end=now;join(id);sfx('join');voice(id,.6,.3);tell(NOISES[id][0]+' comes along')}
 g.drawImage(room(M.part),0,0,W,H);veil(V.end?.84:.72);const k=V.end?ease((now-V.end)/.7):0,R=r*(.8+a*.3);if(!V.end){g.fillStyle=INK[f];g.globalAlpha=.08+a*.14;g.beginPath();g.arc(cx,cy,R*1.35,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle=h&&on?WHITE:INK[f];g.lineWidth=h&&on?4:2;g.beginPath();g.arc(cx,cy,R*1.35,0,TAU);g.stroke();
  const n=36;g.lineWidth=2;gear(cx,cy,r*1.62,Math.floor(V.fill*n),n,f);child(cx-(W>700?r*2.6:0),W>700?cy+r*.6:Math.min(BOT-60,cy+r*1.75+66),clamp(r/80,.7,1.4),now,h?0:1)}
 const er=Math.min(r,(BOT-TOP)*.17),ey=TOP+(BOT-TOP>560?70:14)+er*1.1;figure(id,cx+sin(now*50)*V.shy*3,mix(cy,ey,k),(V.end?mix(r,er,k)*(.95+.15*sin(Math.min(1,(now-V.end)*1.5)*PI)):R*.95)*(1-V.shy*.25),now,{sound:a*.8,puff:k*2,look:0,shut:V.shy>.6});
 if(!V.end){btn(0,TOP+46,W,H,()=>{if(!V.end&&(!V.h1||now-V.h0<.35)){V.fill=Math.min(1,V.fill+.09);voice(id,.2)}},{id:'ear',quiet:1});if(h&&on){g.strokeStyle=WHITE;g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(cx,cy,R*1.35,-PI/2,-PI/2+TAU*V.fill);g.stroke()}if(!h&&V.t>.5&&((M.hint.ear|0)<4||V.t>6)){const z=((now-(V.lift||0))%2.4)/2.4,hx=cx+r*.1,hy=cy+r*.72;hint(hx,hy,1,z*1.5);if(z>.15&&z<.8){g.strokeStyle=WHITE;g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(hx+4,hy+2,30,-PI/2,-PI/2+TAU*(z-.15)/.65);g.stroke()}};if(M.own.length>2)back(()=>{join(id);done1()})}else card3(id,ey+er*1.12,k)}
/* who has come along: name, words and three things */
function card3(id,y,k,go=done1){const N=NOISES[id];g.globalAlpha=k;const u=BOT-y;let z=y+4;type(N[0],W/2,z+10,fitz(N[0],W-40,25,18,NAMEF,'italic 700'),INK[N[1]],'center',NAMEF,'italic 700');z+=32;z+=para(N[9],W/2,z,Math.min(420,W-48),15,WHITE);const h=clamp(BOT-z-70,70,112),w=Math.min(170,(W-24)/3-8);z=Math.max(z,BOT-h-66);book(id).mv.forEach((m,i)=>card(W/2-(w*3+16)/2+i*(w+8),z-4,w,h,m));g.globalAlpha=1;if(k>.9)label(M.team.includes(id)?'Come along':'Into the notebook',W/2,BOT-50,Math.min(280,W-60),48,go,{fill:LIFT2,col:INK[N[1]],id:'go'});btn(0,TOP+46,W,BOT-TOP-100,()=>{},{id:'none',quiet:1,low:1})}
function drawGift(){const id=V.e.id,r=Math.min(W*.24,(BOT-TOP)*.15),cy=TOP+(BOT-TOP>560?60:6)+r*1.4,k=ease(V.t/.7);sheet();for(let i=0;i<12;i++){const a=i*TAU/12+now*.1;line(W/2+cos(a)*r*1.35,cy+sin(a)*r*1.35,W/2+cos(a)*r*(1.5+.1*sin(now*3+i)),cy+sin(a)*r*(1.5+.1*sin(now*3+i)),INK[NOISES[id][1]],1.4)}figure(id,W/2,cy,r*k,now,{sound:Math.max(0,1-V.t),part:k});card3(id,cy+r*1.55,ease(V.t*1.4-.6))}
function drawSay(){const {k,p,i}=V.e,m=MEET[p][i];g.drawImage(room(p),0,0,W,H);veil(.68);const u=Math.min(W/190,(BOT-TOP)/330,2.4),y=TOP+(BOT-TOP)*.36;g.save();g.translate(W/2,y);g.scale(u,u);pr=99;FOLK[k]();g.restore();const w=Math.min(520,W-56);type(m.name,W/2,y+84*u,fitz(m.name,W-40,20,14,NAMEF,'italic 700'),INK2[3],'center',NAMEF,'italic 700');para(m.after,W/2,y+84*u+34,w,18,WHITE);label('Good night',W/2,BOT-54,Math.min(260,W-60),48,done1,{id:'go'})}
function drawLearn(){const {id,th,c}=V.e,f=NOISES[id][1],b=book(id),u=BOT-TOP,big=W>700&&u>600,r=Math.min(W*.17,u*(u<500?.085:big?.14:.12)),cy=TOP+(u<500?6:big?u*.05:44)+r*1.15,k=ease(V.t*1.6);sheet();figure(id,W/2,cy+(u>560?14:0),r,now,{sound:Math.max(0,1-V.t)});let y=cy+r*1.2+12;const kh=clamp(u*(big?.18:.165),66,big?150:120),sp=u>560?Math.max(0,(BOT-62)-(y+66+2*kh))*.3:0;y+=sp*.5;const t=c==='next'?'It heard this through the wall':WHY[c];y+=para(t,W/2,y,W-50,16,SOFT)+4;const w=Math.min(big?220:190,(W-24)/3-8),h=clamp(u*(big?.18:.165),66,big?150:120);g.save();g.translate(W/2,y+h/2);g.scale(.6+.4*k,.6+.4*k);g.translate(-W/2,-y-h/2);card(W/2-w*.55,y,w*1.1,h,th,{fit:1.5,glow:1});g.restore();y+=h+18;type('Instead of which one?',W/2,y+4,15,SOFT);y=Math.min(y+22+sp*.4,BOT-h-62);b.mv.forEach((m,i)=>{const x=W/2-(w*3+16)/2+i*(w+8);card(x,y-Math.max(0,sin(now*2.4-i*.7))*(calm?0:4),w,h,m,{down:isDown('l'+i)});btn(x,y,w,h,()=>learn(V.e,i),{id:'l'+i})});label('Keep it in the notebook',W/2,BOT-48,Math.min(290,W-50),46,()=>learn(V.e),{z:16})}
function drawOpen(){const p=V.e.p,k=ease((V.t-.25)/1.1);g.fillStyle='#070a1c';g.fillRect(0,0,W,H);const w=Math.min(W*.56,(BOT-TOP)*.42),h=w*1.75,x=W/2-w/2,y=TOP+(BOT-TOP-h)*.42;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const z=Math.max(w/W,h/H)*1.02;g.translate(W/2,y+h/2);g.scale(z,z);g.drawImage(room(p),-W/2,-H/2,W,H);g.restore();
 const d=1-k*.86;g.save();g.translate(x,0);g.transform(d,(1-d)*.12,0,1,0,0);pen(rc(0,y,w,h),INK[1],2,1,LIFT);for(const [a,b] of [[.08,.4],[.54,.4]])box(w*.13,y+h*a,w*.74,h*b,INK[1],1.3);oval(w*.9,y+h*.52,5,5,INK2[3],2,DEEP);g.restore();box(x-5,y-5,w+10,h+5,WHITE,2);if(k>.8){const a=clamp((k-.8)*5,0,1);g.globalAlpha=a;type(PARTS[p][0],W/2,y+h+30,26,WHITE,'center',NAMEF,'italic 700');if(PARTS[p][2])para(PARTS[p][2],W/2,y+h+58,W-50,15,INK2[3]);g.globalAlpha=1;btn(0,TOP,W,H,()=>{M.part=p;done1()},{id:'go'});if(V.t>3)hint(W/2,y+h*.6)}}
/* the notebook */
const grid=()=>{const w=W>1100?8:W>700?6:W>520?4:3,u=BOT-TOP-112,r=Math.min(Math.ceil(MINE.length/w),Math.max(2,Math.floor(u/118)));return{w,r,n:w*r}};
function drawBook(){sheet();const G=grid(),P=Math.ceil(MINE.length/G.n);V.pg=clamp(V.pg,0,P-1);back(()=>{sfx('page');V={s:'hub',t:0}});type(`${M.own.length} of ${MINE.length} noises`,W/2,TOP+22,19,WHITE,'center',NAMEF,'italic 700');const y0=TOP+48,ch=(BOT-60-y0)/G.r,cw=Math.min(170,(W-16)/G.w),x0=W/2-cw*G.w/2;
 for(let i=0;i<G.n;i++){const id=MINE[V.pg*G.n+i];if(!id)break;const x=x0+(i%G.w+.5)*cw,y=y0+((i/G.w|0)+.5)*ch-10,r=Math.min(cw*.36,ch*.34),h=M.own.includes(id),N=NOISES[id];if(h){if(M.team.includes(id)){g.fillStyle=INK[N[1]];g.globalAlpha=.13;g.beginPath();g.arc(x,y,r*1.22,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle=WHITE;g.lineWidth=2;g.beginPath();g.arc(x,y,r*1.22,0,TAU);g.stroke()}figure(id,x,y,r,now,{small:1});btn(x-cw/2+2,y-r*1.25,cw-4,ch-2,()=>{voice(id,.3);V={s:'page',t:0,id,pg:V.pg}},{id:'n'+id})}
  else{g.setLineDash([3,6]);g.strokeStyle=FAINT;g.lineWidth=1.3;g.beginPath();g.arc(x,y,r*.8,0,TAU);g.stroke();g.setLineDash([]);fam(N[1],x,y,r*.26,FAINT)}const t=h?N[0]:open(N[8])?PARTS[N[8]][0]:'?',z=fitz(t,cw-6,14,11.5);type(t,x,y+r*1.22+11,z,h?WHITE:SOFT)}
 for(const d of [-1,1]){const q=V.pg+d;if(q<0||q>=P)continue;const x=W/2+d*62;sketchBtn(x-26,BOT-50,52,46,()=>{g.strokeStyle=WHITE;g.lineWidth=2.2;g.beginPath();g.moveTo(x-d*4,BOT-36);g.lineTo(x+d*5,BOT-27);g.lineTo(x-d*4,BOT-18);g.stroke()},()=>{sfx('page');V.pg=q},'p'+d)}if(P>1)type(`${V.pg+1} / ${P}`,W/2,BOT-27,15,SOFT)}
function drawPage(){const id=V.id,N=NOISES[id],b=book(id),u=BOT-TOP;sheet();back(()=>{sfx('page');V={s:'book',t:0,pg:V.pg}});const two=W>720,cx=two?W*.27:W/2,cw=two?W*.5:W,ox=two?W*.7:W/2,r=two?Math.min(W*.12,u*.18):Math.min(W*.17,u*.105),cy=TOP+(two?u*.3:40+r);gear(cx,cy,r,N[2],N[2],N[1],{rot:now*.05});figure(id,cx,cy,r*.86,now,{sound:Math.max(0,1-V.t*1.2)});btn(cx-r,cy-r,r*2,r*2,()=>{voice(id,.5);V.t=0},{id:'v'});
 let y=cy+r*1.12+20;type(N[0],cx,y,fitz(N[0],cw-50,23,16,NAMEF,'italic 700'),INK[N[1]],'center',NAMEF,'italic 700');y+=22;y+=para(N[9],cx,y,Math.min(400,cw-50),u<500?13.5:15,WHITE);const Q=QUIRKS[N[5]];y+=2;const qt=Q[0]+': '+Q[1].charAt(0).toLowerCase()+Q[1].slice(1);y+=para(qt,cx,y,Math.min(420,cw-40),u<500?13:14.5,INK2[3]);if(two){y+=8;wave(cx-N[3]*8,y+14,N[3]*16,N[3],N[3],WHITE,{a:6})}
 const locks=N[7].filter(([c,th])=>!b.mv.includes(th)&&!b.more.includes(th)).map(([c])=>'?'+c),more=b.more.concat(locks),all=b.mv.concat(more),h=clamp(two?u*.19:u*.135,62,two?140:112),w=Math.min(two?200:170,((two?W*.54:W)-24)/3-8),tz=clamp(u*.035,18,28),ty=BOT-tz-4;let cy2=two?TOP+Math.max(60,u*.14):Math.max(y+4,TOP);const per=3,rows=Math.ceil(all.length/3),room1=ty-tz-22-cy2,fit=Math.min(2,Math.floor((room1+8)/(h+8)))||1,pgs=rows<=fit?1:fit===1?1+Math.ceil(more.length/3):Math.ceil(more.length/3);V.row=clamp(V.row||0,0,pgs-1);const list=pgs>1&&fit===1?(V.row?more.slice((V.row-1)*3,V.row*3):b.mv):fit>1&&pgs>1?b.mv.concat(more.slice(V.row*3,V.row*3+3)):all;
 list.forEach((m,k)=>{const x=ox-(w*3+16)/2+(k%3)*(w+8),yy=cy2+(k/3|0)*(h+8),i=b.mv.indexOf(m),sel=V.sel===m;if(m[0]==='?'){g.strokeStyle=INK[N[1]];g.globalAlpha=.55;g.setLineDash([2,5]);g.lineWidth=1.4;g.beginPath();g.roundRect(x,yy,w,h,13);g.stroke();g.setLineDash([]);g.globalAlpha=1;type('?',x+w/2,yy+h*.24,20,INK[N[1]],'center',NAMEF);const L=lines(HOW[m.slice(1)],w-12,13);L.slice(0,3).forEach((l,z)=>type(l,x+w/2,yy+h*.48+z*15,13,SOFT));return}card(x,yy,w,h,m,{glow:1,fit:sel?1.5:0,off:i<0&&!sel,down:isDown('k'+m)});btn(x,yy,w,h,()=>{sfx('tap');if(V.sel&&V.sel!==m){const a=b.mv.indexOf(V.sel),c=b.mv.indexOf(m);if((a<0)!==(c<0)){const inn=a<0?V.sel:m,out=a<0?m:V.sel;b.mv[b.mv.indexOf(out)]=inn;b.more[b.more.indexOf(inn)]=out;save();sfx('up');V.sel=null;return}}V.sel=V.sel===m?null:m},{id:'k'+m})});
 if(pgs>1){const x=W-30,yy=cy2+h/2;label('more',ox,cy2+fit*(h+8)-4,90,34,()=>{V.row=(V.row+1)%pgs},{z:14})}
 /* tap a place below, and it comes along there */
 const n=Math.min(TEAM,M.own.length),gp=tz*3,x0=ox-(n-1)*gp/2,inT=M.team.indexOf(id);type(inT>=0?'comes along':'tap a place for it',ox,ty-tz-13,13.5,SOFT);for(let k=0;k<n;k++){const q=M.team[k],x=x0+k*gp;g.strokeStyle=q===id?WHITE:FAINT;g.lineWidth=q===id?2.4:1.4;g.beginPath();g.arc(x,ty,tz*1.08,0,TAU);g.stroke();if(q)figure(q,x,ty,tz*.88,now,{small:1});btn(x-gp/2,ty-tz-4,gp,tz*2+10,()=>{if(q===id)return;const o=M.team.indexOf(id);if(o>=0)M.team[o]=q;M.team[k]=id;M.team=M.team.filter(Boolean);sfx('up');voice(id,.3);save()},{id:'t'+k});if(inT<0&&V.t>2&&!M.hint.place&&k===n-1)hint(x,ty)}}
/* behind the last door */
function drawHush(dt){const t=V.t,cx=W/2,u=BOT-TOP,h=press&&press.id==='still';if(!V.left)V.left=M.team.flatMap(id=>[[id,book(id).mv[0]]]).slice(0,3);if(V.eat){V.eat.a+=dt;if(V.eat.a>1.1)V.eat=null}const can2=!V.eat;if(h&&can2){V.air+=dt;V.near=Math.min(1,V.near+dt/7);if(V.air>1.1){V.air=0;sfx('air')}}const k=ease(V.near),R=mix(Math.min(W*.17,u*.14),Math.min(W*.12,u*.1),k),y=mix(TOP+u*.27,TOP+u*.56,k),br=1+.03*sin(now*.9);
 g.fillStyle='#0a0f28';g.fillRect(0,0,W,H);g.globalAlpha=.5*(1-k*.3);g.drawImage(room(6),0,0,W,H);g.globalAlpha=1;veil(.55);const G=g.createRadialGradient(cx,y,R*.7,cx,y,R*3.4);G.addColorStop(0,'rgba(3,4,12,.95)');G.addColorStop(1,'rgba(3,4,12,0)');g.fillStyle=G;g.fillRect(0,0,W,H);
 const cy=TOP+u*.66;if(V.eat){const a=V.eat.a,q=ease(a);voiceOnce();thread({x:cx,y:cy,r:26},{x:cx,y,r:R*.2},INK[THINGS[V.eat.id][1]],9,Math.min(1,q*1.4),1-clamp((a-.6)*2,0,1),0,2.6)}function voiceOnce(){if(!V.eat.v){V.eat.v=1;voice(V.eat.n,.4)}}
 g.fillStyle='#03050d';g.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,q=R*br*(1+.05*sin(a*3+now*.7)+.03*sin(a*5-now)+(V.eat?.12*sin(V.eat.a*PI):0));i?g.lineTo(cx+q*cos(a),y+q*1.12*sin(a)):g.moveTo(cx+q*cos(a),y+q*1.12*sin(a))}g.fill();if(k>.35){g.globalAlpha=clamp((k-.35)*3,0,1);const e=R*.08,b2=h||(now%4)<.15;g.fillStyle=WHITE;for(const s of [-1,1]){g.beginPath();b2?g.rect(cx+s*e*2-e,y-e*.2,e*2,e*.4):g.ellipse(cx+s*e*2,y,e,e*1.3,0,0,TAU);g.fill()}g.globalAlpha=1}
 child(cx+(k>.05?-R*1.6*k:0),cy+22,clamp(u/600,.7,1.25),now,h?2:1);
 const L=['There is no noise in here at all.','It goes in. Nothing comes out.','It would like you to stop.','Only you left. And it.'],used=3-V.left.filter(Boolean).length,line1=k>.97?'It only wanted somebody to be quiet with.':k>.6?'It has come to sit down.':k>.25?'It is listening to you breathe.':k>.04?'Oh.':L[Math.min(3,used)];g.globalAlpha=.95;para(line1,cx,TOP+30,W-120,18,WHITE,'center',NAMEF,'italic 600');g.globalAlpha=1;
 const ch=clamp(u*.15,72,110),w=Math.min(170,(W-24)/3-8),yy=BOT-ch;V.left.forEach((q,i)=>{if(!q)return;const x=cx-(w*3+16)/2+i*(w+8);g.globalAlpha=1-k*2>0?1-k*2:0;if(k<.4){card(x,yy,w,ch,q[1],{n:0,down:isDown('h'+i)});if(can2&&k<.1)btn(x,yy,w,ch,()=>{V.eat={id:q[1],n:q[0],a:0};V.left[i]=null;V.quietT=0},{id:'h'+i})}g.globalAlpha=1});
 btn(0,TOP+70,W,V.left.some(Boolean)&&k<.1?yy-TOP-76:H,null,{id:'still',quiet:1,low:1});if(h){g.strokeStyle=SOFT;g.globalAlpha=.4;g.lineWidth=1.5;g.beginPath();g.arc(cx,y,R*(1.5+.12*sin(now*2)),0,TAU);g.stroke();g.globalAlpha=1}
 if(!h&&can2&&V.t>2&&k<.95){if(used>=1||V.t>7||k>0)hint(cx+(k>.05?R*1.5:0),TOP+u*(k>.05?.6:.48),1);else hint(cx-(w*3+16)/2+w/2,yy+ch*.5)}
 if(k<.02)back(()=>{V={s:'hub',t:0}});if(V.near>=1){V.done=(V.done||0)+dt;if(V.done>2.6&&!M.q.some(q=>q.t==='concert')){M.done['6-4']=1;M.q.push({t:'concert'});save();next()}}}
/* everybody, all together */
function drawConcert(dt){const L=M.own,n=L.length,u=BOT-TOP,cx=W/2,A=Math.min(W*.42,(u-128)/2.3,360),cy=TOP+Math.max(44+A*1.12,u*.45),on=L.filter(id=>V.on[id]).length,full=on>=n;sheet();const G=g.createRadialGradient(cx,cy,10,cx,cy,A*1.6);G.addColorStop(0,'rgba(90,110,220,.28)');G.addColorStop(1,'rgba(90,110,220,0)');g.fillStyle=G;g.fillRect(0,0,W,H);
 V.beat=(V.beat||0)+dt;if(V.beat>.42){V.beat=0;V.n++;const a=L.filter(id=>V.on[id]);if(a.length&&!V.end||a.length&&V.end&&V.n%2===0)for(let k=0;k<Math.min(3,1+a.length/9|0);k++){const id=a[(V.n*5+k*7)%a.length];voice(id,.12,k*.07,V.end?.35:.7);V.on[id]=now}}
 if(full&&!V.full){V.full=now;sfx('join')}const F=V.full?ease((now-V.full)/2.5):0,rr=A*(n>20?.115:n>12?.14:.17);if(on){g.save();g.translate(cx,cy);for(let k=0;k<Math.min(on,14);k++){const id=L.filter(i=>V.on[i])[k*Math.max(1,on/14|0)];if(id)figure(id,0,0,A*(.2+.045*k)*(1+F*.12),now*.5+k,{blind:1,small:1,al:.22+F*.25,lw:1})}g.restore()}
 L.forEach((id,i)=>{const o=n>16&&i>=n*.6,m=n>16?(o?n-Math.ceil(n*.6):Math.ceil(n*.6)):n,j=o?i-Math.ceil(n*.6):i,a=j/m*TAU-PI/2+(o?.2:0)+(V.full?(now-V.full)*.05*(o?-1:1):0),R=A*(o?.62:.95),x=cx+R*cos(a),y=cy+R*sin(a)*(W>u?1:1.02),v=V.on[id],s=v?Math.max(0,1-(now-v)*2.4):0;figure(id,x,y,rr*(1+s*.18),now,v?{small:1,sound:s*.7}:{small:1,al:.35,shut:1,col:SOFT,col2:FAINT});if(!v)btn(x-Math.max(22,rr),y-Math.max(22,rr),Math.max(44,rr*2),Math.max(44,rr*2),()=>{V.on[id]=now;voice(id,.4)},{id:'o'+id,quiet:1})});
 const pk=A*.17;g.fillStyle='#03050d';g.beginPath();g.ellipse(cx+pk*.9,cy+pk*.35,pk*.62,pk*.7,0,0,TAU);g.fill();g.fillStyle=WHITE;for(const s of [-1,1])g.fillRect(cx+pk*.9+s*pk*.2-3,cy+pk*.3,6,1.6);child(cx-pk*.35,cy+pk*.1,pk/46,now,V.full?2:1);
 if(!V.full){btn(0,TOP+46,W,BOT-TOP,()=>{const id=L.find(i=>!V.on[i]);if(id){V.on[id]=now;voice(id,.4)}},{id:'any',low:1,quiet:1});if(V.t>1.2&&on<2){const id=L.find(i=>!V.on[i]);hint(cx,cy-A*.95)}if(V.t>9){V.auto=(V.auto||0)+dt;if(V.auto>.3){V.auto=0;const id=L.find(i=>!V.on[i]);if(id)V.on[id]=now}}}
 else{V.end=1;const t=now-V.full;g.globalAlpha=clamp((t-1.5)/1.2,0,1);type('The house went quiet, all together.',cx,TOP+26,fitz('The house went quiet, all together.',W-116,22,14,NAMEF,'italic 700'),WHITE,'center',NAMEF,'italic 700');g.globalAlpha=clamp((t-3)/1,0,1);if(t>3){type('You were asleep before the clock was right.',cx,BOT-74,fitz('You were asleep before the clock was right.',W-40,16,13),SOFT);label('Good night',cx,BOT-54,Math.min(260,W-60),50,()=>{M.fin=1;M.part=7;done1()},{id:'go',fill:LIFT2,col:INK2[3]})}g.globalAlpha=1}}

/* ---------- size, fingers, keys, the clock */
let slow=0,nice=2;
/* Z: on a window bigger than a laptop's everything is drawn larger, not further apart */
function size(){Z=Math.max(1,Math.min(Page.innerWidth/1280,Page.innerHeight/720));W=Math.max(200,Page.innerWidth)/Z;H=Math.max(200,Page.innerHeight)/Z;$('snd').style.zoom=Z;const s=getComputedStyle($('probe'));top0=(parseFloat(s.paddingTop)||0)/Z;bot0=(parseFloat(s.paddingBottom)||0)/Z;TOP=top0+8;BOT=H-bot0-('feed' in document.body.dataset?6:46);/* the feed's own bottom edge already leaves the 46 free */DPR=Math.min(nice,window.devicePixelRatio||1)*Z;C.width=Math.round(W*DPR);C.height=Math.round(H*DPR);g=C.getContext('2d');press=null}
const wantIn=()=>meets(M.part).findIndex((m,i)=>!did(M.part,i)&&ready(M.part,i));
const find=(x,y)=>{let b=null,near=1e9;for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h){if(h.low){if(near===1e9)b=b||h;continue}const d=Math.hypot(x-h.x-h.w/2,y-h.y-h.h/2);if(near===1e9||d<near){near=d;b=h}}}return b};
function down(e){if(e.button)return;foc=null;wake();if(press){if(!e.isPrimary)return;dropP()}const h=find(e.clientX/Z,e.clientY/Z);if(h?.id==='fast'&&B)B.fast=1;press={pid:e.pointerId,x:e.clientX/Z,y:e.clientY/Z,dx:0,dy:0,t:now,wall:performance.now(),id:h?h.id:null,h,card:h?.card};try{C.setPointerCapture(e.pointerId)}catch{}if(h&&!h.quiet)sfx('tap');if(e.pointerType==='mouse')e.preventDefault()}
function moveP(e){if(!press||e.pointerId!==press.pid)return;press.dx=e.clientX/Z-press.x;press.dy=e.clientY/Z-press.y;const ax=Math.abs(press.dx),ay=Math.abs(press.dy);if((performance.now()-press.wall<250?ay>8:ay>36&&press.id!=='ear'&&press.id!=='still')&&ay>ax){dropP();return}
 if(ax>12&&ax>ay&&(V.s==='hub'||V.s==='book')&&press.id!=='me0'){press.side=1}if(press.side&&V.s==='hub'){const q=M.part+(press.dx<0?1:-1);V.dx=press.dx*(q>=0&&q<=7&&open(q)?.6:.15)}
 if(!press.side&&ax>22&&press.h&&press.h.id!=='ear'&&press.h.id!=='still'&&!press.h.hold){const h=press.h;if(e.clientX/Z<h.x-8||e.clientX/Z>h.x+h.w+8)press.h=press.id=press.card=null}}
function dropP(){press=null;if(V.dx)V.dx=0}
function upP(e){if(!press||e.pointerId!==press.pid)return;const p=press;press=null;V.dx=0;if(p.side){if(Math.abs(p.dx)>46){const d=p.dx<0?1:-1;if(V.s==='hub')goPart(M.part+d);else if(V.s==='book'){V.pg=Math.max(0,V.pg+d);sfx('page')}}return}
 const h=p.h&&hits.find(k=>k.id===p.h.id);if(!h||p.fired||Math.abs(p.dy)>60)return;note(h);if(h.fn)h.fn()}
function note(h){if(V.s==='bout'){if(h.card)M.hint.tap=1;if(String(h.id).startsWith('me'))M.hint.air=(M.hint.air||0)+1;if(String(h.id)[0]==='b'&&h.id!=='back')M.hint.swap=1}if(V.s==='page'&&/^t\d/.test(h.id))M.hint.place=1}
C.addEventListener('pointerdown',down);C.addEventListener('pointermove',moveP);C.addEventListener('pointerup',upP);C.addEventListener('pointercancel',e=>{if(press&&e.pointerId===press.pid)dropP()});C.addEventListener('lostpointercapture',e=>{if(press&&e.pointerId===press.pid)dropP()});C.addEventListener('contextmenu',e=>e.preventDefault());
let keyHeld=null;
let foc=null;/* Tab goes round everything that can be touched, a ring shows where it is */
function keyDown(e){if(asleep||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;if(e.target&&e.target.id==='snd'&&(k===' '||k==='Enter'))return;wake();const f=id=>hits.find(h=>h.id===id);if(k==='Tab'){const L=hits.filter(h=>!h.low&&h.id!=='none'&&h.id!=='fast'),i=L.findIndex(h=>h.id===foc)+(e.shiftKey?-1:1);if(foc===null&&e.shiftKey||i<0||i>=L.length){foc=null;return}e.preventDefault();foc=L[i].id;return}if(k===' '||k==='Enter'){const h=foc&&f(foc)||(V.s==='bout'?f('me'+(B?B.slot:0)):V.s==='listen'?f('ear')||f('go'):V.s==='hush'?f('still'):V.s==='hub'?f('m'+wantIn()):f('go')||f('Again')||f('Keep it in the notebook')||f('any'));if(!h)return;e.preventDefault();if(e.repeat)return;if(h.hold||h.id==='ear'||h.id==='still'){press={pid:'key',x:0,y:0,dx:0,dy:0,t:now,wall:0,id:h.id,h};keyHeld=k}else h.fn&&h.fn();return}
 if(e.repeat)return;if(k>='1'&&k<='3'){const h=V.s==='bout'&&B&&B.s.need>=0?hits.filter(h=>/^b\d/.test(h.id))[k-1]:f(['c','l','h'].map(x=>x+(k-1)).find(f));if(h){note(h);h.fn()}}else if(k==='ArrowLeft'||k==='ArrowRight'){const d=k==='ArrowLeft'?-1:1;const h=f((V.s==='book'?'p':'ar')+d);if(h){e.preventDefault();h.fn()}}else if(k==='Escape'||k==='Backspace'){const h=f('back');if(h)h.fn()}}
function keyUp(e){if(keyHeld===e.key&&press&&press.pid==='key'){keyHeld=null;const p=press;press=null;if(!p.fired&&p.h.fn&&hits.find(h=>h.id===p.id)){note(p.h);p.h.fn()}}}
window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',dropP);
function setMute(v){muted=v;const b=$('snd');b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'Sound is off':'Sound is on');try{localStorage.setItem(OPT,v?'1':'0')}catch{}if(!v)wake();if(OUT)OUT.gain.value=v?0:.8}
$('snd').addEventListener('click',()=>setMute(!muted));
function step(dt){now+=dt;V.t+=dt;if(V.s==='bout'&&B){if(!press)boutTick(dt);else{const id=B.idle;boutTick(dt);B.idle=Math.min(id,1)}}
 if(press&&press.h&&press.h.hold&&!press.fired&&now-press.t>.57){press.fired=1;const h=hits.find(k=>k.id===press.id);if(h&&h.hold){M.hint.deep=1;note(h);h.hold()}}if(press&&press.id==='ear'&&!press.ck){press.ck=1;M.hint.ear=(M.hint.ear||0)+1}hum(now)}
const DRAW={bout:()=>drawBout(),hub:()=>drawHub(),lost:()=>drawLost(),listen:d=>drawListen(d),gift:()=>drawGift(),say:()=>drawSay(),learn:()=>drawLearn(),open:()=>drawOpen(),book:()=>drawBook(),page:()=>drawPage(),hush:d=>drawHush(d),concert:d=>drawConcert(d)};
let was='';function draw(dt){g=C.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);hits=[];pr=(now*7|0)*131+1;const f=DRAW[V.s]||DRAW.hub;f(dt);if(V.s!==was){was=V.s;fade=1;foc=null}if(foc!==null){const h=hits.find(h=>h.id===foc);if(!h)foc=null;else{g.strokeStyle=WHITE;g.lineWidth=2.5;g.setLineDash([]);g.beginPath();g.roundRect(h.x-3,h.y-3,h.w+6,h.h+6,14);g.stroke()}}if(fade>0){fade=Math.max(0,fade-dt*4);g.fillStyle=`rgba(9,13,38,${fade})`;g.fillRect(0,0,W,H)}}
let fade=0,raf=0,last=0;
function frame(t){raf=0;if(asleep)return;const ms=t-last,dt=Math.min(.05,Math.max(0,ms/1000))*speed;last=t;slow=slow*.95+(ms>34&&ms<200?1:0)*.05;if(slow>.6&&nice>1){nice=nice>1.5?1.5:1;slow=0;size()}try{for(let k=0;k<Math.ceil(speed);k++)step(dt/Math.ceil(speed));draw(dt)}catch(e){if(!frame.bad){frame.bad=1;setTimeout(()=>{throw e})}B=null;V={s:'hub',t:0}}raf=requestAnimationFrame(frame)}
function pause(){if(asleep)return;save();dropP();asleep=true;if(raf)cancelAnimationFrame(raf);raf=0;if(AC)AC.suspend().catch(()=>{})}
function resume(){if(!asleep&&raf)return;asleep=false;last=performance.now();if(!raf)raf=requestAnimationFrame(frame);if(AC&&!muted)AC.resume().catch(()=>{})}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',()=>save());window.addEventListener('resize',()=>{size();draw(0)});
try{muted=localStorage.getItem(OPT)==='1'}catch{}setMute(muted);const mq=window.matchMedia('(prefers-reduced-motion: reduce)');calm=mq.matches;mq.addEventListener?.('change',()=>{calm=mq.matches});
/* begin: straight into the first meeting, or exactly where it was left */
function start(){load();const b=M.b;if(b&&b.s&&!M.q.length)try{const [p,i]=String(b.k).split('-').map(Number);if(!meets(p)?.[i]||!open(p)||b.s.side.some(d=>!d.u.length||d.u.some(u=>!NOISES[u.id]||!(u.hp<=u.mx)||u.mv.some(m=>!THINGS[m]))))throw 0;if(b.s.over){B={s:b.s,k:b.k};finish(b.s.over)}else bout(b.s,b.k);draw(0);return}catch{B=null;M.b=null}
 if(M.q.length)next();else if(!Object.keys(M.done).length&&!M.plays)meet(0,0);else V={s:'hub',t:0}}
size();start();was=V.s;last=performance.now();raf=requestAnimationFrame(frame);
/* for the feed: a line or two on how it is going */
const told=()=>{const n=`${M.own.length} of ${MINE.length} noises have come along`,p=M.part===7?`At Number ${M.no}`:PARTS[M.part][0],w=V.s==='bout'&&B?`${NOISES[at(B.s,0,B.slot<B.s.n?B.slot:0).id][0]} is answering ${theirs().m.name||NOISES[theirs().m.k][0]}, turn ${B.s.turn}`:{hub:'choosing who to listen to',listen:'listening to '+(V.e?NOISES[V.e.id]?.[0]:''),book:'in the notebook',page:'in the notebook',hush:'behind the last door, where there is no noise',concert:'everybody sounds together',lost:'it was louder, this once'}[V.s]||'between meetings';return `${p}: ${w}. ${n}.${M.fin?' The house has gone quiet, and the neighbours are next.':''}`};



/* own.js */
// Something Went Creak: what the feed needs to know (see shared/page.js).
let night=0,wait=0,does=null;
// who meets whom while it plays itself: [part of the house, which meeting, yours, theirs, two at once]. The first is where somebody new begins
const NIGHTS=[[0,0,['stair','moth'],['drip'],0],[1,4,['stair','drip','moth'],['bag','cup'],1],[2,1,['kettle','stair'],['spider'],0],[3,5,['moth','pipe'],['clock'],0],[4,2,['bed','spider'],['mouse'],0],[5,4,['light','rings','stair'],['leaf','raft'],1]];
const nextNight=()=>{const [p,i,mine,foes,two]=NIGHTS[night++%NIGHTS.length];press=does=null;M.q=[];M.done={};M.own=mine.slice();M.team=mine.slice();M.part=p;wait=.5;if(night>1)fade=1;
 bout(begin({mine:mine.map(k=>unit(k)),foes:foes.map(k=>unit(k,null,.62)),part:p,a:0,two,seed:night*131+(Math.random()*999|0)}),p+'-'+i)};
const finger=(id,card)=>{press={pid:'show',x:0,y:0,dx:0,dy:0,t:now,wall:0,id,card}};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 mute:()=>setMute(!muted),
 still:()=>true, // taps, holds and slides sideways only: a flick anywhere changes games at any moment
 rest:()=>V.s==='book'||V.s==='page'?40:0,
 tell:told,
 // it answers as a good listener would, with a finger on the card first, and then listens until the noise comes along
 show:{
  start(){M=clean();M.hint={tap:1,air:2,deep:1,swap:1,ear:9};night=0;nextNight()},
  step(){
   if(V.s==='listen'){if(V.end){press=null;if(now-V.end>1.9)nextNight();return}if(!V.fill)V.fill=.3;const q=(V.ph%2.7)/2.7;if(q>.04&&q<.6){if(!press)finger('ear')}else press=null;return}
   if(V.s!=='bout'||!B){nextNight();return}
   const s=B.s;if(busy()){press=does=null;wait=.55;return}
   if((wait-=.05)>0)return;
   if(does){const a=does;press=does=null;wait=.25;if(s.need>=0){come(s,a.to);play()}else choose(a);return}
   if(s.need>=0)does={k:'s',to:bench(s,0)[0]};
   else{const i=B.slot,u=at(s,0,i),a=best(s)[i];does=a;if(a.k==='m'&&s.n>1&&a.j>=0)B.aim[i]=a.j;if(a.k==='m'){finger('c'+u.mv.indexOf(a.id),a.id);wait=.4;return}}
   finger(does.k==='s'?'b'+does.to:'me'+B.slot);wait=does.k==='r'?.6:.3},
  // back to where it was, as when the game opens. Somebody new gets the very first meeting, which is the one on screen at the start
  end(){const first=night===1&&V.s==='bout';press=does=null;B=null;V={s:'hub',t:0};start();if(!(first&&B&&B.k==='0-0'))fade=1}
 }
});

})();
