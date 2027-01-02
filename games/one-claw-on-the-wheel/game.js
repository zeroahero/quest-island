/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page access; seeded; runs alone in Node. */
const DT=1/60,LOOK=7,CELLS=12,HALF=.065;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t,sgn=v=>v<0?-1:1;
const rngOf=s=>{let a=(s*2654435761)>>>0||7;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};

/* ---- things on the desk ----
 kind: i = bolted on beside the wheel, l = loose on the sill, h = hangs in the window
 how (for i): hold, slide or tap. wedge: seconds it keeps the wheel still. */
const THINGS={
 horn:{k:'i',how:'hold',n:'Horn',s:'Ducks move. Wasps leave. Bears wake.'},
 pump:{k:'i',how:'hold',n:'Pump',s:'Hold it and the water goes back where it lives.'},
 wiper:{k:'i',how:'slide',n:'Wiper',s:'Slide it. It has no motor. You are the motor.'},
 speed:{k:'i',how:'slide',n:'Speed lever',s:'Left is slow, right is brave.'},
 heater:{k:'i',how:'hold',n:'Heater',s:'Blows warm air and one old leaf.'},
 lamp:{k:'i',how:'slide',n:'Lamp',s:'Slide it to point it.'},
 radio:{k:'i',how:'slide',n:'Radio',s:'One station. It moves about.'},
 bell:{k:'i',how:'tap',n:'Bell',s:'A fresh teapot, and everybody calms down.'},
 teapot:{k:'l',n:'Teapot',s:'Full, hot, and not very good at standing still.',slide:1,hot:1,metal:1,drink:1,breaks:1},
 sandwich:{k:'l',n:'Sandwich',s:'Cheese. Fits the wheel exactly.',wedge:10,food:1},
 jam:{k:'l',n:'Jam',s:'Any wasp would rather have this than you.',sweet:1,stop:1},
 paper:{k:'l',n:'Newspaper',s:'Good for wasps, windows and wheels. Bad news.',wedge:5,wipe:1,swat:1},
 fish:{k:'l',n:'Old fish',s:'Cats go where it goes.',food:1,lure:1,cost:60},
 cactus:{k:'l',n:'Cactus',s:'Nobody steals anything next to it.',stop:1,spiky:1,cost:80},
 mat:{k:'l',n:'Rubber mat',s:'What stands on it stays on it.',grip:1,cost:90},
 magnet:{k:'l',n:'Magnet',s:'It has feelings for the teapot.',pull:1,stop:1,cost:110},
 cosy:{k:'l',n:'Tea cosy',s:'Makes the thing beside it quiet and soft.',muff:1,cost:100},
 glow:{k:'l',n:'Glow jar',s:'A small jellyfish with a night job.',light:1,cost:120},
 squeak:{k:'l',n:'Squeaky duck',s:'Real ducks do what it says.',squeak:1,cost:70},
 tin:{k:'l',n:'Biscuit tin',s:'Holds the wheel for ages. Rattles.',wedge:18,metal:1,food:1,stop:1,cost:150},
 brolly:{k:'l',n:'Umbrella',s:'Keeps its bit of window dry.',shield:1,cost:90},
 brick:{k:'l',n:'Doorstop',s:'It never wanted to be anything else.',wedge:40,stop:1,cost:260},
 glass:{k:'h',n:'Weather glass',s:'Rocks and floats show up sooner in fog and dark.',cost:140},
 ring:{k:'h',n:'Spare ring',s:'A bump lets in a quarter less water.',cost:160},
 chime:{k:'h',n:'Shell chime',s:'Nobody holds up less than a 4.',cost:110},
 sponge:{k:'h',n:'Big sponge',s:'Drinks the water, slowly.',cost:200},
 sock:{k:'h',n:'Lucky sock',s:'Parcels hold half as much again.',cost:130},
 star:{k:'h',n:'Starfish',s:'Buoys lean in to be kissed.',cost:90},
 photo:{k:'h',n:'Photo of Mother',s:'The wasp stings once less.',cost:70},
 weight:{k:'h',n:'Plumb line',s:'The ferry leans a third less.',cost:180}
};
const TK=Object.keys(THINGS),THK=k=>TK.filter(i=>THINGS[i].k===k);

/* ---- what people hold up: 1 to 10, worked out from what really happened ---- */
const f10=v=>Math.round(cl(v,1,10));
const CAST={
 quill:{n:'Mrs Quill',a:'pelican',l:'Plays cards. Has your claw.',say:['I would have turned left.','Do you want to know what I use it for?','Your deal, Captain.'],f:s=>7+s.got*3-s.bumps*1.5},
 dot:{n:'Dot',a:'duckling',l:'Likes the horn. Really likes the horn.',say:['Again!','Do the noise!'],f:s=>4+Math.min(6,s.toot*2.2)-s.bumps},
 walt:{n:'Major Walt',a:'walrus',l:'Likes it quiet.',say:['Hrumph.','In my day, boats were silent.'],f:s=>10-s.toot*1.1-s.ring*.5-s.spills*1.5-s.bumps*1.5},
 nan:{n:'Nan Pebble',a:'snail',l:'Likes it slow and level.',say:['Lovely. No hurry.','Is this us going fast?'],f:s=>10-s.fast*.22-s.lean*22-s.bumps*1.5},
 bea:{n:'Aunt Comb',a:'bear',hat:'net',l:'Keeps bees. The wasp behaves for her.',say:['Evening, wasp.','He only wants a hug.'],f:s=>9-s.stings*3-s.bumps*1.5+s.served,help:'wasp'},
 bolt:{n:'Bolt',a:'beaver',hat:'cap',l:'A plumber. Bails a little.',say:['Heard a drip.','That pipe is not a pipe.'],f:s=>9.5-s.wet*9-s.bumps*.7,help:'pump'},
 pim:{n:'Pim and Pam',a:'mouse',l:'Twins. They press things.',say:['What does this do?','It was Pam.'],f:s=>6+s.bumps*1.5+s.got*2,help:'press'},
 wool:{n:'Mr Woolf',a:'sheep',l:'Seasick already.',say:['Is it far?','I am looking at the horizon.'],f:s=>10-s.lean*30-s.bumps*1.5},
 zip:{n:'Zip',a:'tortoise',hat:'band',l:'In a hurry at last.',say:['Faster!','I have waited ninety years for this.'],f:s=>3+s.pace*11-s.bumps*.7},
 post:{n:'Penny Post',a:'gull',hat:'cap',l:'Her parcels are in the water.',say:['That one is mine!','It said this way up.'],f:s=>4+s.box*2.4-s.bumps},
 vera:{n:'Vera',a:'swan',hat:'veil',l:'Getting married. Brought the cake.',say:['Mind the cake.','Is it leaning? It is leaning.'],f:s=>s.cake===0?2:10-s.lean*12-s.bumps*1.3},
 gus:{n:'Gus',a:'goose',hat:'top',l:'Getting married. Brought himself.',say:['I had the rings a minute ago.','Lovely day. Lovely. Oh no.'],f:s=>8+s.got*2-s.bumps*1.7-s.spills},
 hum:{n:'Maestro Hum',a:'frog',l:'Leads the choir on the rocks.',say:['Hear that? Tenor rock.','Do not hit the altos.'],f:s=>9.5-s.bumps*2.4+s.got},
 doz:{n:'Mr Doze',a:'bear',l:'Asleep. Keep him so.',say:['Zzz.'],f:s=>10-s.woke*3.5-s.bumps*.8},
 ollie:{n:'Miss Hoot',a:'owl',l:'Kept a lighthouse. Sees far.',say:['Rock. There. And there.','I see it. Do you?'],f:s=>9.5-s.bumps*1.7+s.got,help:'see'},
 hen:{n:'Mother Crust',a:'hen',l:'A baker. Never short of a sandwich.',say:['Eat something.','You are all shell.'],f:s=>7.5+s.served*1.5-s.bumps-s.spills,help:'bread'},
 spike:{n:'Inspector Spike',a:'hedgehog',l:'Counts every bump.',say:['Noted.','I am writing that down.'],f:s=>10-s.bumps*3-s.spills},
 inka:{n:'Inka',a:'octopus',l:'Eight arms. Does not help.',say:['Looks hard.','You should grow more of those.'],f:s=>7+s.tricks*1.5-s.bumps},
 boo:{n:'Mr Pale',a:'ghost',l:'Has made this crossing before.',say:['It went worse last time.','Boo. Sorry. Habit.'],f:s=>7+s.wet*4+s.got*2-s.woke},
 kit:{n:'Biscuit',a:'cat',l:'A cat. Sits where you work.',say:['Prrp.'],f:s=>6+s.pets*2-s.toot*.4-s.bumps*.6}
};
const CK=Object.keys(CAST);

/* ---- finding out: what a thing can also be used for ---- */
const TRICKS={
 bread:['Cheese lock','The sandwich holds the wheel'],
 sweet:['Sticky feet','The wasp moves into the jam'],
 shove:['Move along','The horn clears the way'],
 puff:['Blown out','The horn blows the wasp away'],
 block:['Not today, teapot','Something solid stops the teapot'],
 news:['Bad news','The newspaper wipes the window'],
 whack:['Read this','The newspaper sees off the wasp'],
 feed:['Lunch for a gull','Feed it, and it pays you back'],
 brew:['Tea with a view','A hot teapot melts the frost'],
 call:['Hello, rocks','The horn makes shapes in the fog'],
 catw:['Cat nap','A fish on the wheel, a cat on the fish'],
 arms:['Many hands','Give the octopus tea and it steers'],
 hush:['Sssh','The tea cosy hushes the phone'],
 love:['Attraction','The magnet keeps the teapot home'],
 prick:['Mind the plant','The cactus guards your lunch'],
 queue:['In a row','The squeaky duck leads real ducks'],
 dry:['Dry spot','The umbrella keeps the spray off'],
 slice:['Let them eat wheel','A slice of cake holds the wheel too'],
 lull:['Lullaby','The radio sends him back to sleep'],
 stay:['Good feet','The mat keeps it all still'],
 rail:['Tin hands','The biscuit tin holds the wheel'],
 flash:['Jelly light','The glow jar shows what is near'],
 tight:['Five crumbs','Pass a rock with a crumb to spare'],
 kiss:['Kissed them all','Ten buoys in a row']
};
const TRK=Object.keys(TRICKS);

/* ---- the crossings and their trips ----
 o: what floats about, with weights. ev: "at-distance what". i: what must be on the desk. c: who comes. g: seconds between rocks. */
const CROSS=[
 {id:'bay',n:'Duck Water',s:'Flat, sunny, full of ducks.'},
 {id:'locks',n:'The Stairs',s:'Gates that want to be asked.'},
 {id:'wind',n:'Blow Sound',s:'The wind has ideas about the wheel.'},
 {id:'wed',n:'Wedding Reach',s:'A cake with three floors.'},
 {id:'ice',n:'Cold Shoulder',s:'Frost inside, ice outside.'},
 {id:'fog',n:'The Hum',s:'You can’t see the rocks, but they sing.'},
 {id:'race',n:'The Straight Mile',s:'The other ferry is on time. Always.'},
 {id:'night',n:'Night Water',s:'Dark, deep, and somebody is asleep.'}
];
const T=(n,len,g,o,ev,i,c,dare,x={})=>({n,len,g,o,ev,i,c,dare,...x});
const TRIPS=[
 /* Duck Water */
 T('Only the wheel',44,4.2,'rock3',"26ducks",'horn','quill dot','got6',{first:1,prize:'horn'}),
 T('One teapot',52,3.9,'rock4 ducks1',"9tea 30ducks",'horn','quill walt dot','nospill',{prize:'teapot'}),
 T('The wasp',58,3.8,'rock4 ducks1',"10wasp 34wasp",'horn','quill hen nan','nosting',{prize:'jam'}),
 T('A small leak',64,3.5,'rock5 ducks2',"6leak 20wasp 36tea2 46leak",'horn pump','quill bolt walt dot','dry',{prize:'pump',big:1}),
 /* The Stairs */
 T('Ask the gate',60,4,'rock2 pair2',"15gate 34gate 50gate",'horn speed pump','quill zip nan','gates',{prize:'speed',wall:.86}),
 T('Slow boats',66,3.7,'boat2 pair2 rock1',"12gate 27wasp 40gate 55hand",'horn speed pump','quill walt bea','nobump',{prize:'sandwich',wall:.86}),
 T('Nothing at all',56,5,'rock1',"14sight 34sight",'horn speed','quill nan','all',{quiet:1,prize:'paper'}),
 T('Seven gates',72,3.4,'pair3 boat2',"8gate 17gate 26gate 35gate 44gate 53gate 62gate 30wasp",'horn speed pump','quill zip bolt spike','gates',{prize:'colour',wall:.82,big:1}),
 /* Blow Sound */
 T('The wind turns it',62,3.9,'rock4',"8wind 26wind 44wind",'horn pump','quill wool post','nobump',{prize:'colour',windy:1}),
 T('Salt on the glass',66,3.7,'rock4 log1',"8spray 22wind 30spray 45spray 52gull",'horn pump wiper','quill hen post','clear',{prize:'wiper',windy:1}),
 T('Gull trouble',68,3.5,'rock4 log2',"9gull 20wind 28spray 38gull 50wind 56tea2",'horn pump wiper','quill post pim','keep',{prize:'colour',windy:1}),
 T('All of the wind',78,3.2,'rock5 log2 boat1',"6wind 14spray 22gull 30wind 38wasp 46spray 52wind 60wave 66tea2",'horn pump wiper','quill wool spike walt','nospill',{prize:'colour',windy:1,big:1}),
 /* Wedding Reach */
 T('The cake',62,4.1,'rock4 buoy2',"6cake 24wave 44wave",'horn pump','quill vera gus','cake',{prize:'colour',cake:1}),
 T('Family photo',68,3.8,'rock4 boat1',"6cake 16hand 30wasp 42hand 54wave",'horn pump bell','quill vera gus hen','serve',{prize:'bell',cake:1}),
 T('Just the two of them',58,5,'rock1',"12sight 30sight 44hand",'horn radio','quill vera gus','all',{quiet:1,prize:'radio'}),
 T('The whole party',80,3.4,'rock5 boat2',"5cake 14wasp 22hand 32wave 38gull 46hand 56wave 62phone 68tea2",'horn pump bell radio','quill vera gus dot pim','cake',{prize:'colour',cake:1,big:1}),
 /* Cold Shoulder */
 T('First frost',64,3.8,'floe5',"6frost",'horn pump heater','quill wool nan','nobump',{prize:'heater',cold:1}),
 T('Seals have the way',70,3.6,'floe4 seal2',"5frost 20tea2 34wasp 48spray",'horn pump heater wiper','quill bolt walt','dry',{prize:'colour',cold:1}),
 T('Biscuit comes along',70,3.6,'floe5',"6frost 14cat 34cat 50tea2",'horn pump heater speed','quill kit hen','pet',{prize:'colour',cold:1}),
 T('The narrow ice',82,3.15,'floe4 pair3 seal1',"5frost 14wave 24cat 34wasp 42frost 52wave 60gull 68leak",'horn pump heater speed','quill kit spike bolt','nobump',{prize:'colour',cold:1,big:1}),
 /* The Hum */
 T('Where did it go',66,4,'sing4',"5fog",'horn pump','quill hum ollie','nobump',{prize:'colour',fog:1}),
 T('A louder verse',72,3.8,'sing4 boat1',"5fog 18phone 34gull 50hand",'horn pump speed','quill hum walt','quiet',{prize:'colour',fog:1}),
 T('The choir on a break',60,5,'sing1',"10sight 28sight 44sight",'horn radio','quill hum nan','all',{quiet:1,prize:'colour',fog:.4}),
 T('Every voice',84,3.4,'sing5 boat1 pair1',"5fog 13wasp 22phone 32wind 42wave 50gull 60tea2 70hand",'horn pump speed radio','quill hum pim ollie dot','got8',{prize:'colour',fog:1,big:1,windy:1}),
 /* The Straight Mile */
 T('The Prompt',70,3.7,'rock4 buoy1',"5rival",'horn pump speed','quill zip post','win',{prize:'colour',rival:1.16}),
 T('Round two',74,3.5,'rock4 log2',"5rival 20spray 36spray 50wasp",'horn pump speed wiper','quill zip dot','win',{prize:'colour',rival:1.22}),
 T('Boxes overboard',72,3.6,'rock3 box3',"5rival 24tea2 40gull 54wave",'horn pump speed','quill post pim','boxes',{prize:'colour',rival:1.2}),
 T('The mile',86,3.1,'rock5 log2 boat1',"4rival 14wasp 24wave 34spray 44phone 54cat 64wind 72wave",'horn pump speed wiper','quill zip kit spike wool','win',{prize:'colour',rival:1.27,big:1,windy:1}),
 /* Night Water */
 T('Lamp',68,3.8,'rock4',"4dark",'horn pump lamp','quill doz boo','asleep',{prize:'lamp',dark:1,sleeper:1}),
 T('Something with arms',74,3.6,'rock4 log1',"4dark 14octo 32phone 46octo 58tea2",'horn pump lamp radio','quill inka doz','asleep',{prize:'colour',dark:1,sleeper:1}),
 T('Stars, both ways up',58,5,'rock1',"8sight 24sight 40sight",'horn lamp','quill boo nan','all',{quiet:1,prize:'colour',dark:.6}),
 T('For the claw',96,3.15,'rock5 log1 boat1 sing1',"4dark 12wasp 20wind 28octo 36gull 44wave 52phone 60cat 68spray 76wave 84tea2",'horn pump lamp wiper','quill doz inka vera dot','bravo',{prize:'claw',dark:1,big:1,windy:1,last:1})
].map((t,i)=>({...t,g:t.quiet?t.g:t.g*(1-Math.floor(i/4)*.013),id:i,cr:Math.floor(i/4)}));
/* small dares: always possible, never needed */
const DARES={
 got6:['Kiss 6 buoys',s=>s.buoys>=6],got8:['Kiss 8 in every 10 buoys',s=>s.got>=.8],all:['Kiss every buoy but one',s=>s.buoys>=s.of-1],
 nospill:['Not a drop of tea',s=>s.spills===0],nosting:['No stings',s=>s.stings===0],dry:['Never half full of water',s=>s.wetMax<.5],
 gates:['Touch no gate',s=>s.gateHit===0],nobump:['Not one bump',s=>s.bumps===0],clear:['A clean window at the end',s=>s.dirt<.12],
 keep:['No lunch stolen',s=>s.stolen===0],cake:['The cake stands',s=>s.cake!==0],serve:['Pass everything that is asked for',s=>s.served>=s.asked&&s.asked>0],
 pet:['Pet the cat',s=>s.pets>0],quiet:['Horn for 2 seconds at most',s=>s.toot<=2],win:['Beat The Prompt',s=>s.won===1],
 boxes:['Fish out 4 parcels',s=>s.box>=4],asleep:['He never wakes',s=>s.woke===0],bravo:['Nobody holds up less than a 7',(s,r)=>r.low>=7]
};

/* ---- making a trip ---- */
const evOf=q=>q.split(' ').filter(Boolean).map(w=>{const a=/^(\d+)([a-z]+)(\d*)$/.exec(w);return{at:+a[1],k:a[2],n:+a[3]||1}});
const weights=q=>q.split(' ').map(w=>{const a=/^([a-z]+)(\d+)$/.exec(w);return[a[1],+a[2]]});
const WIDE={rock:.17,floe:.21,log:.24,sing:.19,ducks:.34,boat:.26,seal:.3,pair:.2,post:.15};
const chart=(q,R)=>{const L=[],W=weights(q.o),tot=W.reduce((n,w)=>n+w[1],0),lim=(q.wall||.95)-.2,evs=evOf(q.ev);let z=q.first?16:7,lane=0,last=0;
 const busy=evs.filter(e=>e.k==='gate').map(e=>e.at);
 const buoys=(z0,z1,a,b)=>{const n=Math.max(1,Math.floor((z1-z0)/1.15));for(let i=1;i<=n;i++){const k=i/(n+1);L.push({k:'buoy',z:z0+(z1-z0)*k,x:cl(mixn(a,b,k*k*(3-2*k)),-lim,lim)})}};
 while(z<q.len-4.5){
  let r=R()*tot,k=W[0][0];for(const[w,n]of W){if((r-=n)<0){k=w;break}}
  const g=q.g*(.85+R()*.35);
  if(busy.some(b=>Math.abs(b-z)<2.1)){const b=busy.find(b=>Math.abs(b-z)<2.1);if(z>=b||b-z<1.2){z=b+2.4;last=b+.6;continue}z=b+2.4;last=b+.6;continue}
  if(k==='buoy'||k==='box'){if(k==='box')L.push({k:'box',z,x:cl((R()*2-1)*lim,-lim,lim)});else buoys(z-1.2,z+1.2,lane,lane);z+=g*.6;continue}
  if(k==='pair'){const nx=cl(lane+(R()<.5?-1:1)*(.25+R()*.4),-lim+.12,lim-.12);L.push({k:'post',z,x:nx-.43,w:.15},{k:'post',z,x:nx+.43,w:.15});buoys(last,z,lane,nx);lane=nx}
  else{/* it lies on the lane you are in, so standing still is not an answer; the free side is always wide enough */
   const w=WIDE[k],x=cl(lane+(R()-.5)*.24,-.72,.72),room=w+.3;let side=x>0?-1:1;if(Math.abs(x)<.3&&R()<.5)side=-side;let nx=x+side*(room+R()*.18);if(Math.abs(nx)>lim)nx=x-side*(room+R()*.1);nx=cl(nx,-lim,lim);
   L.push({k,z,x,w,v:R()});buoys(last,z,lane,nx);lane=nx;
   if(R()<.3&&q.g<3.7){const x2=nx+(nx>x?1:-1)*(w+.36);if(Math.abs(x2)<1.05)L.push({k:k==='ducks'||k==='boat'||k==='seal'?'rock':k,z:z+.25,x:x2,w:WIDE[k==='ducks'||k==='boat'||k==='seal'?'rock':k]*.9,v:R()})}}
  last=z+.5;z+=g}
 for(const e of evs){if(e.k==='gate')L.push({k:'gate',z:e.at,x:0,w:9,open:0,ask:0})}
 if(!q.quiet){const n=q.len>64?3:2;for(let i=0;i<n;i++){const zz=q.len*(.2+.6*(i+R()*.6)/n);L.push({k:'box',z:zz,x:(R()*2-1)*lim})}}
 else for(let i=0;i<3;i++)L.push({k:'box',z:12+i*(q.len-24)/2.4,x:(i%2?-1:1)*lim*.7});
 if(q.first){L.length=0;L.push({k:'buoy',z:5,x:.5,first:1},{k:'buoy',z:9.4,x:-.1},{k:'buoy',z:10.8,x:-.45},{k:'buoy',z:12.2,x:-.5},{k:'rock',z:17,x:-.45,w:.17},{k:'buoy',z:16,x:.2},{k:'buoy',z:17.2,x:.35},{k:'box',z:20,x:.4},{k:'ducks',z:27.5,x:.12,w:.6,v:0},{k:'buoy',z:31,x:0},{k:'buoy',z:32,x:.05},{k:'rock',z:34.5,x:.1,w:.17},{k:'buoy',z:34.4,x:-.45},{k:'buoy',z:35.6,x:-.5},{k:'rock',z:38,x:-.55,w:.17},{k:'buoy',z:37.6,x:.1},{k:'box',z:39,x:.2})}
 /* nothing to collect lies on something hard */
 const hard=L.filter(o=>!['buoy','box'].includes(o.k)&&o.k!=='gate');
 const out=L.filter(o=>!['buoy','box'].includes(o.k)||!hard.some(h=>Math.abs(h.z-o.z)<.7&&Math.abs(h.x-o.x)<h.w+.16));
 return out.sort((a,b)=>a.z-b.z).map((o,i)=>({...o,i,w:o.w||.14,hit:0,x0:o.x}))};

const stats=()=>({bumps:0,spills:0,stings:0,toot:0,ring:0,fast:0,lean:0,leanN:0,buoys:0,of:0,got:0,box:0,shells:0,wet:0,wetMax:0,served:0,asked:0,stolen:0,woke:0,pets:0,tricks:0,gateHit:0,dirt:0,cake:-1,won:-1,pace:0,run:0,best:0,late:0});
/* kit: {loose:[ids],hang:[ids],slots:[4 instrument ids or null]} */
const slotsFor=(q,pos={})=>{const need=q.i.split(' '),s=[null,null,null,null],want=k=>Number.isInteger(pos[k])?pos[k]:{horn:3,pump:2,speed:1,wiper:0,heater:0,lamp:1,radio:0,bell:1}[k];
 for(const k of need){const w=want(k);let j=w;for(const c of [w,w^1,w^2,w^3])if(s[c]===null){j=c;break}s[j]=k}return s};
const board=(q,kit,seed,o={})=>{const R=rngOf(seed+q.id*77+1),need=q.i.split(' '),S={q,R,ph:'go',t:0,dist:0,v:1,thr:.62,x:0,vx:0,w:0,heel:0,hv:0,push:0,water:0,leak:0,wind:0,windT:0,windSoon:0,held:null,num:0,wedge:null,
  slots:kit.slots?kit.slots.slice():slotsFor(q,kit.pos),val:{wiper:0,speed:.62,lamp:.5,radio:.2},on:{horn:0,pump:0,heater:0},loose:[],hang:new Set(kit.hang||[]),
  grime:Array(CELLS).fill(0),frost:Array(CELLS).fill(0),cold:0,fog:0,ping:0,dark:0,wasp:null,thief:null,phone:null,hand:null,cat:null,rival:null,sleep:q.sleeper?{n:0,up:0}:null,station:.7,
  cast:q.c.split(' '),help:new Set(),evs:evOf(q.ev).filter(e=>e.k!=='gate'),ob:chart(q,R),st:stats(),ev:[],known:new Set(o.known||[]),found:[],easy:o.easy||0,mode:o.mode||'',back:[],bells:0,mate:0,over:0};
 for(const c of S.cast)if(CAST[c].help)S.help.add(CAST[c].help);
 S.st.of=S.ob.filter(b=>b.k==='buoy').length;if(q.cake)S.st.cake=1;
 const L=(kit.loose||[]).slice(0,3);const X=[.14,.3,.7];L.forEach((id,i)=>S.loose.push(mk(id,X[i])));
 return S};
const mk=(id,x)=>({id,x,vx:0,hx:x,tilt:0,tv:0,gone:0,pop:0});
const say=(S,k,o={})=>S.ev.push({k,...o});
const trick=(S,id)=>{if(S.known.has(id))return;S.known.add(id);S.found.push(id);S.st.tricks++;say(S,'trick',{id})};
const get=(S,id)=>S.loose.find(l=>l.id===id&&!l.gone);
const free=(S,x,me)=>{/* the nearest place on the sill where a thing can stand */
 const ok=p=>p>=.06&&p<=.94&&!S.loose.some(l=>l!==me&&!l.gone&&!(S.wedge&&S.wedge.id===l.id)&&Math.abs(l.x-p)<HALF*1.9&&!THINGS2(l.id).grip&&!THINGS2(me.id).grip);
 for(let d=0;d<.9;d+=.01){if(ok(x-d))return x-d;if(ok(x+d))return x+d}return cl(x,.06,.94)};
const THINGS2=id=>THINGS[id]||EXTRA[id];
const EXTRA={cake:{n:'The cake',slide:1,heavy:1},slice:{n:'Cake slice',wedge:12,food:1},phone:{n:'Telephone'}};

/* ---- the claw: four things it can do ---- */
const canHold=(S,id)=>{if(S.numb>0||S.ph!=='go')return false;if(id==='wheel')return true;if(S.slots.includes(id))return!(S.cat&&S.cat.st==='lie'&&S.cat.on===id);if(id==='wasp')return!!S.wasp&&S.wasp.st!=='jam';if(id==='thief')return!!S.thief&&S.thief.st!=='off';if(id==='cat')return!!S.cat&&S.cat.st!=='off';return!!get(S,id)};
const grab=(S,id)=>{if(S.held)drop(S);if(!canHold(S,id))return false;S.held=id;S.heldT=0;S.undo={g:S.wedge,w:S.w,val:S.val[id],thr:S.thr,open:(get(S,id)||{}).open||0,cat:S.cat&&S.cat.st,th:S.thief&&S.thief.st};
 if(id==='wheel'){if(S.wedge)unwedge(S,1);S.held='wheel';S.w0=S.w}
 else if(id==='wasp'){S.wasp.st='out';S.wasp.t=0;S.wasp.again=S.wasp.n>0?6:9;S.held=null;say(S,'shoo')}
 else if(id==='thief'){const f=S.thief;f.poke=(f.poke||0)+1;S.held=null;if(f.k==='gull'||f.poke>1){f.st='off';f.t=0;say(S,'shoo',{big:1})}else say(S,'tickle')}
 else if(id==='bell'){if(S.bells<=0){S.bells=16;say(S,'bell');S.st.calm=(S.st.calm||0)+1;const p=S.loose.find(l=>l.id==='teapot');if(p&&p.gone){p.gone=0;p.x=free(S,.3,p);p.vx=0;p.pop=1}if(S.sleep)S.sleep.n+=.12}else say(S,'tink');S.held=null}
 else{const l=get(S,id);if(l){l.from=l.x;if(id==='jam')l.open=7;if(S.wedge&&S.wedge.id===id)unwedge(S,0);const h=THINGS2(id);if(h.spiky&&!S.stab){S.stab=1;say(S,'ouch')}if(h.squeak)squeak(S)}}
 say(S,'grab',{id});return true};
const range=id=>id==='wheel'?[-1,1]:[0,1];
const move=(S,v)=>{const id=S.held;if(!id)return;if(id==='wheel'){S.w=cl(v,-1,1);return}
 if(S.val[id]!==undefined&&S.slots.includes(id)){const a=S.val[id],b=cl(v,0,1);S.val[id]=b;if(id==='wiper')wipe(S,a,b,1);if(id==='speed')S.thr=b;return}
 const l=get(S,id);if(l){const a=l.x;l.x=cl(v,.03,.97);l.vx=0;const h=THINGS2(id);
  if(h.wipe&&Math.abs(a-l.x)>.001){const d=dirt(S);wipe(S,a,l.x,.5);if(d-dirt(S)>.012)trick(S,'news')}
  if(h.swat&&S.wasp&&S.wasp.st!=='jam'&&S.wasp.st!=='out'&&Math.abs(S.wasp.x-l.x)<.13){S.wasp.st='out';S.wasp.t=0;S.wasp.again=14;say(S,'swat');trick(S,'whack')}}};
const drop=S=>{const id=S.held;if(!id)return;S.held=null;say(S,'drop',{id});const l=get(S,id);if(!l)return;const h=THINGS2(id);
 if(S.hand&&S.hand.st==='ask'&&l.x>.84){if(S.hand.want===id||(h.food&&S.hand.want==='food')){S.hand.st='have';S.hand.t=0;S.hand.it=id;l.gone=3.4;l.back=.8;S.st.served++;S.st.shells+=6;say(S,'served',{id});return}}
 if(S.thief&&S.thief.st==='in'){const f=S.thief;if(Math.abs(l.x-f.x)<.13){if(f.k==='gull'&&h.food){give(S,f,l);return}if(f.k==='octo'&&(h.drink||h.food)){l.gone=14;l.back=l.from;f.st='steer';f.t=0;S.wedge={id:'octo',t:13,of:13};say(S,'give');trick(S,'arms');return}}}
 if(Math.abs(l.x-.5)<.1){if(h.wedge&&!S.wedge){S.wedge={id,t:h.wedge*(S.cat?1:1),of:h.wedge};l.x=.5;say(S,'wedge',{id});if(id==='sandwich')trick(S,'bread');if(id==='slice')trick(S,'slice');if(id==='tin')trick(S,'rail');return}
  if(h.lure){l.x=.5;say(S,'put');return}}
 l.x=free(S,l.x,l);l.hx=l.x;say(S,'put')};
/* the feed took the finger away: everything as if the touch had not been */
const cancel=S=>{const id=S.held;if(!id)return;S.held=null;const l=get(S,id),u=S.undo;S.undo=null;
 /* a touch too short to mean it leaves no mark: not on the wheel, a lever or the jam, and what was stuck in the wheel goes back */
 if(u&&S.heldT<.6){if(id==='wheel')S.w=u.w;else if(S.slots.includes(id)&&u.val!==undefined){S.val[id]=u.val;if(id==='speed')S.thr=u.thr}else if(id==='jam'&&l)l.open=u.open}
 if(u&&u.g&&!S.wedge&&S.heldT<.6&&u.g.t>S.heldT){S.wedge=u.g;S.w=u.w;const k=S.loose.find(l=>l.id===u.g.id);if(k){k.x=.5;k.pop=0}if(u.g.id==='cat'&&S.cat)S.cat.st=u.cat;if(u.g.id==='octo'&&S.thief)S.thief.st=u.th;return}
 if(l)l.x=free(S,l.from,l)};
const unwedge=(S,self)=>{const g=S.wedge;S.wedge=null;if(!g)return;const l=S.loose.find(l=>l.id===g.id);if(l){l.x=free(S,S.held===g.id?.5:.5+(l.from>.5?.16:-.16),l);l.pop=1}if(g.id==='octo'&&S.thief){S.thief.st='off';S.thief.t=0}if(g.id==='cat'&&S.cat){S.cat.st='off';S.cat.t=0}say(S,'pop',{self})};
const give=(S,f,l)=>{l.gone=9;l.back=l.from;f.st='off';f.t=0;f.fed=1;S.owe=5;say(S,'give');trick(S,'feed')};
const wipe=(S,a,b,k)=>{const lo=Math.min(a,b)-.05,hi=Math.max(a,b)+.05;let did=0;for(let i=0;i<CELLS;i++){const c=(i+.5)/CELLS;if(c>=lo&&c<=hi&&S.grime[i]>0){did+=S.grime[i]*k;S.grime[i]=Math.max(0,S.grime[i]-k)}}if(did>.05)say(S,'wipe',{did})};
const dirt=S=>S.grime.reduce((a,b)=>a+b,0)/CELLS;
const squeak=S=>{say(S,'squeak');for(const o of S.ob)if(o.k==='ducks'&&!o.go&&o.z-S.dist<LOOK&&o.z>S.dist){o.go=sgn(o.x-S.x||1);o.line=1;trick(S,'queue')}};
const splash=(S,at,n)=>{let kept=0;const br=get(S,'brolly');for(let i=0;i<n;i++){const c=cl(at+i,0,CELLS-1);if(br&&Math.abs((c+.5)/CELLS-br.x)<.15){kept=1;continue}S.grime[c]=Math.min(1,S.grime[c]+.55+S.R()*.35)}if(kept)trick(S,'dry');say(S,'splash')};
const noise=(S,n)=>{if(S.sleep&&!S.sleep.up)S.sleep.n+=n};
const bump=(S,o,k=1)=>{let w=.31*k*(S.easy?.72:1)*(S.hang.has('ring')?.75:1);S.water+=w;if(S.q.first)S.water=Math.min(S.water,.8);else S.leak=Math.max(S.leak,.006);S.st.bumps++;S.st.run=0;S.hv+=(o?sgn(S.x-o.x||1):1)*1.6;S.shock=1;noise(S,.3);say(S,'bump',{o:o&&o.k})};
const lit=S=>cl(1-S.dark,0,1);
/* how far ahead can something at x be seen? The picture and the pretend players use the same answer. */
const sight=(S,o)=>{const d=o.z-S.dist;let v=LOOK;if(S.fog>0){v=mixn(LOOK,S.hang.has('glass')||S.help.has('see')?3:2.1,S.fog);if(S.ping>0)v=Math.max(v,LOOK*cl(S.ping,0,1)+0)}
 if(S.dark>0){const p=1/(1+Math.max(0,d)*.9),sx=.5+(o.x-S.x)*.62*p,b=Math.abs(sx-S.val.lamp)<.17&&S.slots.includes('lamp');let n=S.hang.has('glass')?2.8:1.9;if(get(S,'glow'))n+=1.2;v=Math.min(v,b?LOOK:mixn(LOOK,n,S.dark))}return v};

/* ---- troubles ---- */
const START={
 ducks(){},
 tea(S,e){let p=S.loose.find(l=>l.id==='teapot');if(!p){p=mk('teapot',.36);S.loose.push(p);p.x=free(S,.36,p);p.pop=1;say(S,'tea')}S.hv+=sgn(S.R()-.5)*(e.n>1?.9:.5)},
 wasp(S){S.wasp={st:'in',t:0,x:S.R()<.5?0:1,y:.3,n:S.hang.has('photo')?-1:0,again:0};say(S,'wasp')},
 leak(S){S.leak=.02;S.water+=.12;say(S,'leak')},
 gust(){},
 wind(S){S.windSoon=2.2;S.windDir=S.R()<.5?-1:1;say(S,'gust',{d:S.windDir})},
 spray(S){S.spray={t:1.6,at:Math.floor(S.R()*(CELLS-5))};say(S,'swell')},
 wave(S){S.wave={t:2.6,d:S.R()<.5?-1:1};say(S,'wave')},
 gull(S){const left=S.R()<.5;S.thief={k:'gull',st:'soon',t:0,x:left?.02:.98,d:left?1:-1};say(S,'gull')},
 octo(S){S.thief={k:'octo',st:'soon',t:0,x:.02,d:1};say(S,'octo')},
 phone(S){let p=S.loose.find(l=>l.id==='phone');if(!p){p=mk('phone',.84);S.loose.push(p);p.x=free(S,.84,p);p.pop=1}S.phone={st:'soon',t:0,h:0};say(S,'phone')},
 hand(S){const can=S.loose.filter(l=>!l.gone&&l.id!=='cake'&&l.id!=='phone'&&l.id!=='mat');let w=can.length?can[Math.floor(S.R()*can.length)].id:null;if(!w){START.tea(S,{n:1});w='teapot'}S.hand={st:'ask',t:0,want:w,of:12};S.st.asked++;say(S,'hand')},
 cake(S){const c=mk('cake',.36);S.loose.push(c);c.x=free(S,.36,c);c.pop=1;say(S,'cake')},
 frost(S){S.cold=1;say(S,'frost')},
 cat(S){const on=S.slots.filter(Boolean),fromL=S.R()<.5;S.cat={st:'walk',t:0,x:fromL?0:1,d:fromL?1:-1,on:on[Math.floor(S.R()*on.length)],h:0};say(S,'cat')},
 fog(S){S.fogTo=typeof S.q.fog==='number'?S.q.fog:1;say(S,'fog')},
 dark(S){S.darkTo=typeof S.q.dark==='number'?S.q.dark:1;say(S,'dark')},
 rival(S){S.rival={d:S.dist+1.5,x:.55,to:.55,v:S.q.rival||1.15,t:0};say(S,'rival')},
 sight(S){S.see={t:0,k:Math.floor(S.R()*5)};say(S,'sight')}
};

/* ---- one step ---- */
const step=(S,dt=DT)=>{
 if(S.ph==='done')return;S.t+=dt;
 if(S.ph==='sink'){S.over+=dt;S.v*=1-dt*1.4;S.dist+=S.v*dt;S.held=null;if(S.over>4.6)S.ph='done';return}
 if(S.ph==='dock'){S.over+=dt;S.held=null;S.v=mixn(S.v,.35,dt*1.5);S.dist+=S.v*dt;S.x+=(0-S.x)*dt*1.4;S.w+=(0-S.w)*dt*3;S.heel+=(0-S.heel)*dt*2;if(S.over>2.2)S.ph='done';return}
 const q=S.q,st=S.st,R=S.R;if(S.held)S.heldT+=dt;if(S.numb>0)S.numb-=dt;if(S.bells>0)S.bells-=dt;if(S.shock>0)S.shock-=dt*2;
 /* events by distance, so a slow ferry is a calm one */
 for(const e of S.evs)if(!e.done&&S.dist>=e.at){if((e.k==='wasp'&&S.wasp)||((e.k==='gull'||e.k==='octo')&&S.thief)||(e.k==='cat'&&S.cat)||(e.k==='hand'&&S.hand))continue;e.done=1;START[e.k](S,e)}
 /* speed */
 const vt=S.slots.includes('speed')?.3+S.thr*1.13:1;let vv=vt;if(q.first&&S.dist<5&&st.buoys===0){const b=S.ob[0];vv=Math.abs(b.x-S.x)<.2||b.z-S.dist>2.2?vv:.12}
 if(S.stall>0){S.stall-=dt;vv=.05}S.v+=(vv-S.v)*Math.min(1,dt*2.2);S.dist+=S.v*dt;if(S.v>1.12)st.fast+=dt;
 /* the wheel */
 if(S.wedge){S.wedge.t-=dt;if(S.wedge.t<=0){unwedge(S,0)}}
 const windOn=S.windT>0?S.windDir*Math.min(1,S.windT*2,(S.windOf-S.windT)*2):0;S.wind+=(windOn-S.wind)*Math.min(1,dt*3);
 if(S.windSoon>0){S.windSoon-=dt;if(S.windSoon<=0){S.windOf=S.windT=9;say(S,'wind',{d:S.windDir})}}else if(S.windT>0)S.windT-=dt;
 if(S.held!=='wheel'&&!S.wedge){const two=S.mode==='two'&&S.last2>0;if(two)S.last2-=dt;else S.w+=(S.wind*.42-S.w)*Math.min(1,dt*2.6)}
 if(S.held==='wheel')S.last2=5;
 const vx=S.w*1.22*cl(.35+S.v*.65,.4,1.25)+S.wind*.04;S.vx+=(vx-S.vx)*Math.min(1,dt*5);S.x+=S.vx*dt;
 const lim=q.wall||.98;if(Math.abs(S.x)>lim){const d=sgn(S.x);S.x=d*lim;S.vx=0;if(q.wall){if(!(S.scr>0)){S.scr=1.1;S.water+=.05;S.shock=.4;say(S,'scrape')}}else if(!(S.scr>0)){S.scr=1.4;say(S,'edge')}}if(S.scr>0)S.scr-=dt;
 /* leaning */
 if(S.wave){S.wave.t-=dt;if(S.wave.t<=0){const h=Math.abs(S.w)<.2&&(S.held==='wheel'||S.wedge)?.5:1;S.hv+=S.wave.d*2.7*h;S.hv2={t:.9,d:-S.wave.d*2.1*h};S.wave=null;say(S,'crash')}}
 if(S.hv2){S.hv2.t-=dt;if(S.hv2.t<=0){S.hv+=S.hv2.d;S.hv2=null}}
 const lk=S.hang.has('weight')?.67:1,ht=(S.w*.42*cl(S.v,.4,1.3)+S.wind*.12+Math.sin(S.t*.9)*.03)*lk;S.hv+=((ht-S.heel)*9-S.hv*3.1)*dt*(lk<1?1:1);S.heel=cl(S.heel+S.hv*dt*lk,-.9,.9);st.lean+=Math.abs(S.heel)*dt;st.leanN+=dt;
 /* things on the sill */
 const mat=get(S,'mat'),mag=get(S,'magnet');
 for(const l of S.loose){if(l.open>0&&S.held!==l.id)l.open-=dt;if(l.pop>0)l.pop=Math.max(0,l.pop-dt*2.4);if(l.gone>0){l.gone-=dt*(l.id==='sandwich'&&S.help.has('bread')?2.5:1);if(l.gone<=0){l.gone=0;l.x=free(S,l.back??.3,l);l.vx=0;l.pop=1;say(S,'back',{id:l.id})}continue}
  const h=THINGS2(l.id);if(!h.slide)continue;if(l.id==='cake'){/* it leans before it slides */
   const hold=S.held==='cake';l.tv+=(l.tilt*3.4*(hold?0:1)-(hold?l.tilt*30:0)+S.heel*4.3*(hold?0:1)-l.tv*(hold?9:1.9)-l.tilt*4.6*(Math.abs(l.tilt)<.55?1:.5))*dt;if(mat&&Math.abs(mat.x-l.x)<.12){l.tv*=1-dt*4;if(Math.abs(S.heel)>.25)trick(S,'stay')}l.tilt+=l.tv*dt;
   if(Math.abs(l.tilt)>1){st.cake=0;st.spills++;l.id='slice';l.tilt=0;l.tv=0;splash(S,Math.floor(l.x*CELLS)-1,3);noise(S,.25);S.held=S.held==='cake'?null:S.held;say(S,'cakefall')}continue}
  if(S.held===l.id)continue;const a=S.heel*.95;let fr=.075;if(mat&&Math.abs(mat.x-l.x)<.12){fr=.9;if(Math.abs(a)>.12)trick(S,'stay')}if(mag&&Math.abs(mag.x-l.x)<.2){fr=.9;if(Math.abs(a)>.13)trick(S,'love')}
  if(Math.abs(a)>fr||Math.abs(l.vx)>.01){let ac=a-(Math.abs(l.vx)>.005?sgn(l.vx)*fr*.8:sgn(a)*fr*.8);l.vx+=ac*dt*3;l.vx*=1-dt*.5;if(fr>.5)l.vx*=1-dt*8;if(Math.abs(a)<fr&&Math.abs(l.vx)<.02)l.vx=0}
  const nx=l.x+l.vx*dt;let stop=0;for(const o of S.loose)if(o!==l&&!o.gone&&THINGS2(o.id).stop&&!(S.wedge&&S.wedge.id===o.id)&&S.held!==o.id&&Math.abs(o.x-nx)<HALF*1.7&&sgn(o.x-l.x)===sgn(l.vx)){stop=1;break}
  if(stop){if(Math.abs(l.vx)>.05){say(S,'clunk');trick(S,'block')}l.vx*=-.12}else l.x=nx;
  l.edge=l.x<.12?-1:l.x>.88?1:0;
  if(l.x<.015||l.x>.985){const soft=(()=>{const c=get(S,'cosy');return c&&Math.abs(c.x-l.x)<.2})();l.gone=4.5;l.back=.36;l.vx=0;if(soft)say(S,'soft');else{st.spills++;S.water+=.035;noise(S,.32);say(S,'spill',{x:l.x})}}}
 /* water */
 if(S.on.pump)S.water-=.17*dt;if(S.help.has('pump'))S.water-=.008*dt;if(S.hang.has('sponge'))S.water-=.009*dt;S.water+=S.leak*dt;if(S.water<=0){S.water=0;if(S.on.pump&&S.leak){S.leak=0;say(S,'dry')}}if(S.on.pump&&S.leak>0)S.leak=Math.max(0,S.leak-dt*.012);
 st.wet=Math.max(st.wet*(1-dt*.02),S.water);st.wetMax=Math.max(st.wetMax,S.water);
 if(S.water>=1){S.ph='sink';S.water=1;S.held=null;say(S,'sink');return}
 /* what is held down */
 for(const k of ['horn','pump','heater'])S.on[k]=S.held===k?1:0;
 if(S.on.horn){st.toot+=dt;noise(S,.42*dt);S.blow=(S.blow||0)+dt;
  for(const o of S.ob){const d=o.z-S.dist;if(d<0||d>5.4)continue;if((o.k==='ducks'||o.k==='boat'||o.k==='seal')&&!o.go){o.ear=(o.ear||0)+dt;if(o.ear>.22){o.go=sgn(o.x-S.x||R()-.5);if(Math.abs(o.x+o.go*.6)>1.25)o.go=-o.go;say(S,'moved',{o:o.k});trick(S,'shove')}}if(o.k==='gate'&&!o.ask&&d<5){o.ear=(o.ear||0)+dt;if(o.ear>.3){o.ask=1;say(S,'gate')}}}
  if(S.wasp&&S.wasp.st!=='jam'&&S.wasp.st!=='out'&&S.blow>.35){S.wasp.st='out';S.wasp.t=0;S.wasp.again=8;trick(S,'puff')}
  if(S.thief&&S.thief.k==='gull'&&S.thief.st==='in'&&S.blow>.3){S.thief.st='off';S.thief.t=0}
  if(S.fog>.3&&S.blow>.3){if(S.ping<.5)say(S,'ping');S.ping=1.7;trick(S,'call')}}else S.blow=0;
 if(S.ping>0)S.ping-=dt*.42;
 /* window */
 if(S.spray){S.spray.t-=dt;if(S.spray.t<=0){splash(S,S.spray.at,5);S.spray=null}}
 if(S.cold){const p=get(S,'teapot');let melt=0;for(let i=0;i<CELLS;i++){let g=.016+.01*Math.sin(i*2.3+S.t*.2);if(S.on.heater)g-=.42;if(p&&Math.abs((i+.5)/CELLS-p.x)<.14){if(S.frost[i]>.1)melt=1;g-=.2}S.frost[i]=cl(S.frost[i]+g*dt,0,1)}if(melt)trick(S,'brew')}
 if(S.fogTo)S.fog+=(S.fogTo-S.fog)*dt*.5;if(S.darkTo)S.dark+=(S.darkTo-S.dark)*dt*.5;
 if(S.dark>.5&&get(S,'glow'))trick(S,'flash');
 /* the wasp */
 if(S.wasp){const w=S.wasp;w.t+=dt;const jam=get(S,'jam'),hx=S.held==='wheel'||!S.held?.5:(get(S,S.held)||{x:.5}).x;
  if(w.st==='in'){w.x+=(.5+Math.sin(w.t*1.7)*.36-w.x)*dt*1.6;w.y=.35+Math.sin(w.t*3.1)*.2;if(jam&&jam.open>0&&w.t>.7){w.st='jamgo';w.t=0}else if(w.t>3.4){if(S.help.has('wasp')){w.st='out';w.again=99;w.t=0;say(S,'shoo')}else{w.st='aim';w.t=0;say(S,'aim')}}}
  else if(w.st==='jamgo'){if(!jam){w.st='in';w.t=0}else{w.x+=(jam.x-w.x)*dt*3;w.y+=(.8-w.y)*dt*3;if(w.t>1.1){w.st='jam';w.t=0;say(S,'jam');trick(S,'sweet')}}}
  else if(w.st==='jam'){if(jam)w.x=jam.x;if(w.t>15||!jam){w.st='out';w.again=99;w.t=0}}
  else if(w.st==='aim'){if(jam&&jam.open>0){w.st='jamgo';w.t=0}else{w.x+=(hx-w.x)*dt*4;w.y+=(.62-w.y)*dt*3;if(w.t>1.7){w.n++;if(w.n<=0){say(S,'mother');w.st='out';w.again=9;w.t=0}else{S.numb=1.25;if(S.held)drop(S);S.st.stings++;say(S,'sting');w.st='out';w.again=w.n>(S.hang.has('photo')?0:1)?99:9;w.t=0}}}}
  else if(w.st==='out'){w.y-=dt*1.1;w.x+=(w.x>.5?1:-1)*dt*.6;if(w.t>w.again){if(w.again>50)S.wasp=null;else{w.st='in';w.t=0;w.x=w.x>.5?1:0;w.y=.3;say(S,'wasp')}}else if(w.again>50&&w.t>1.4)S.wasp=null}}
 /* thieves */
 if(S.thief){const f=S.thief;f.t+=dt;if(f.st==='soon'){if(f.t>1.3){f.st='in';f.t=0;say(S,'land',{o:f.k})}}
  else if(f.st==='in'){const wants=l=>!l.gone&&!(S.held===l.id)&&!(S.wedge&&S.wedge.id===l.id&&f.k==='octo')&&(f.k==='gull'?THINGS2(l.id).food:l.id!=='cake'&&l.id!=='mat'&&!THINGS2(l.id).spiky);let b=null;for(const l of S.loose)if(wants(l)&&(!b||Math.abs(l.x-f.x)<Math.abs(b.x-f.x)))b=l;f.b=b?b.id:null;
   const cac=get(S,'cactus');if(b&&cac&&Math.abs(cac.x-b.x)<.17&&Math.abs(cac.x-f.x)<.13){f.st='off';f.t=0;trick(S,'prick');say(S,'ouch',{o:1})}
   else if(b){f.x+=sgn(b.x-f.x)*Math.min(Math.abs(b.x-f.x),dt*(f.k==='gull'?.13:.1));if(Math.abs(b.x-f.x)<.03&&f.t>1.2){if(S.wedge&&S.wedge.id===b.id)S.wedge=null;b.gone=12;b.back=b.x;st.stolen++;f.st='off';f.t=0;f.has=b.id;say(S,'stole',{id:b.id})}}
   else if(f.t>5){f.st='off';f.t=0;if(f.k==='gull')splash(S,Math.floor(cl(f.x,.1,.9)*CELLS)-1,2)}}
  else if(f.st==='steer'){if(!S.wedge||S.wedge.id!=='octo'){f.st='off';f.t=0}}
  else if(f.st==='off'&&f.t>1.2)S.thief=null}
 if(S.owe>0){S.owe-=dt;if(S.owe<=0){st.shells+=8;S.st.box++;say(S,'gift')}}
 /* the phone */
 if(S.phone){const p=S.phone,l=get(S,'phone'),c=get(S,'cosy');p.t+=dt;if(p.st==='soon'){if(p.t>1){p.st='ring';p.t=0}}
  else if(p.st==='ring'){if(c&&l&&Math.abs(c.x-l.x)<.17){trick(S,'hush');S.phone=null;say(S,'hush')}else{st.ring+=dt;noise(S,.07*dt);if(S.held==='phone'){p.h+=dt;if(p.h>.6){S.phone={st:'talk',t:0};st.shells+=3;say(S,'hello')}}else if(l){l.x=cl(l.x+Math.sin(p.t*2)*dt*.05,.06,.94)}if(p.t>11){S.phone=null;st.late++;say(S,'gaveup')}}}
  else if(p.t>2.6)S.phone=null}
 /* a hand through the hatch */
 if(S.hand){const h=S.hand;h.t+=dt;if(h.st==='ask'){if(h.t>h.of){S.hand=null;st.late++;say(S,'sigh')}}else if(h.t>3)S.hand=null}
 /* the cat */
 if(S.cat){const c=S.cat;c.t+=dt;const f=get(S,'fish');if(S.held==='cat'){c.h+=dt;if(c.h>.55){st.pets++;S.held=null;c.st='off';c.t=0;st.shells+=2;say(S,'purr')}}
  else if(c.st==='walk'){const tx=f?f.x:S.slots.indexOf(c.on)%2?.86:.14;c.x+=sgn(tx-c.x)*Math.min(Math.abs(tx-c.x),dt*.2);if(Math.abs(tx-c.x)<.02&&c.t>1.6){if(f&&Math.abs(f.x-.5)<.02){if(S.held!=='wheel'){if(S.wedge)unwedge(S,0);S.wedge={id:'cat',t:15,of:15};c.st='wheel';c.t=0;f.gone=16;f.back=.3;trick(S,'catw');say(S,'wedge',{id:'cat'})}}else if(f){c.st='eat';c.t=0}else{c.st='lie';c.t=0;if(S.held===c.on)drop(S);if(c.on==='speed'){S.thr=S.val.speed=1}say(S,'lie',{id:c.on})}}}
  else if(c.st==='eat'){if(c.t>9||!f){c.st='off';c.t=0}else c.x=f.x}
  else if(c.st==='wheel'){if(!S.wedge||S.wedge.id!=='cat'){c.st='off';c.t=0}}
  else if(c.st==='lie'){if(c.t>14){c.st='off';c.t=0}}
  else if(c.st==='off'&&c.t>1.4)S.cat=null}
 /* the twins press things */
 if(S.help.has('press')&&S.dist>10){S.pr=(S.pr??9)-dt;if(S.pr<=0){S.pr=13+R()*6;const k=S.slots.filter(k=>k==='speed'||k==='radio'||k==='wiper');if(k.length){const w=k[Math.floor(R()*k.length)];if(S.held!==w){S.val[w]=cl(S.val[w]+(R()<.5?-.35:.35),0,1);if(w==='speed')S.thr=S.val[w];say(S,'press',{id:w})}}}}
 /* the radio, the sleeper */
 const tuned=S.slots.includes('radio')&&Math.abs(S.val.radio-S.station)<.09;if(tuned){S.tune=(S.tune||0)+dt;st.song=(st.song||0)+dt;if(S.tune>16){S.tune=0;S.station=(S.station+.3+R()*.4)%1;say(S,'static')}}else S.tune=Math.max(0,(S.tune||0)-dt);S.tuned=tuned;
 if(S.sleep){const z=S.sleep;if(z.up>0){z.up-=dt;if(z.up<=0)z.n=.15}else{if(tuned&&z.n>.3)trick(S,'lull');z.n=Math.max(0,z.n-dt*(tuned?.13:.035));if(z.n>=1){z.up=4;st.woke++;S.hv+=sgn(R()-.5)*2.2;say(S,'woke')}}}
 /* her claw helps, once it has a new job */
 if(S.mode==='mate'){S.mate+=dt;if(S.mate>7){let d=0;if(S.wasp&&(S.wasp.st==='in'||S.wasp.st==='aim')){S.wasp.st='out';S.wasp.t=0;S.wasp.again=99;d=1}else if(S.thief&&S.thief.st==='in'){S.thief.st='off';S.thief.t=0;d=1}else if(S.water>.3){S.water-=.15;d=1}else if(dirt(S)>.3){S.grime.fill(0);d=1}else{const p=get(S,'teapot');if(p&&p.edge&&S.held!=='teapot'){p.x=.36;p.vx=0;d=1}}if(d){S.mate=0;say(S,'mate')}}}
 /* the other ferry */
 if(S.rival){const r=S.rival;r.t+=dt;r.d+=(r.v+Math.sin(S.t*.35)*.07)*dt;const z=r.d-S.dist;if(r.t>5.5){r.t=0;r.to=R()*1.3-.65;r.sig=1;say(S,'horn2')}for(const o of S.ob)if(!['buoy','box'].includes(o.k)&&o.z>r.d&&o.z<r.d+1.6&&Math.abs(o.x-r.to)<o.w+.25)r.to=cl(o.x+(o.x>0?-1:1)*(o.w+.34),-.8,.8);r.x+=cl(r.to-r.x,-dt*.45,dt*.45);
  if(Math.abs(z)<.28&&Math.abs(r.x-S.x)<.33){const d=sgn(S.x-r.x||1);S.x+=d*dt*1.1;r.x-=d*dt*.6;if(!(r.kn>0)){r.kn=1.3;S.shock=.5;S.water+=.05;say(S,'knock')}}if(r.kn>0)r.kn-=dt}
 /* what floats by */
 for(const o of S.ob){if(o.hit)continue;const d=o.z-S.dist;if(d>LOOK+1)break;
  if(o.go){o.x+=o.go*dt*(o.line?.85:.7);if(Math.abs(o.x)>1.7){o.hit=3;continue}}
  if(o.k==='gate'){if(o.ask)o.open=Math.min(1,o.open+dt/2.1);if(d<.12){if(o.open>.75){o.hit=2;say(S,'through')}else if(!o.knock){o.knock=1;o.ask=1;S.stall=1.6;S.v=0;st.gateHit++;bump(S,null,.7)}else if(o.open<=.75)S.dist=o.z-.12}continue}
  if(o.k==='buoy'&&S.hang.has('star')&&d<1.6)o.x+=cl(S.x-o.x,-dt*.22,dt*.22);
  if(o.k==='sing'&&S.dist>o.z-6&&!(o.nt>S.t)){o.nt=S.t+.85;say(S,'note',{i:o.i,x:o.x-S.x,d})}
  if(d<=0){const g=Math.abs(o.x-S.x);if(o.k==='buoy'){if(g<.25){o.hit=1;st.buoys++;st.run++;st.shells++;st.best=Math.max(st.best,st.run);if(st.run>=10)trick(S,'kiss');say(S,'buoy',{n:st.run,x:o.x-S.x})}else{o.hit=2;st.run=0}}
   else if(o.k==='box'){if(g<.26){o.hit=1;st.box++;const n=Math.round((3+Math.floor(R()*R()*13))*(S.hang.has('sock')?1.5:1));st.shells+=n;say(S,'box',{n,x:o.x-S.x})}else o.hit=2}
   else if(g<o.w+.12&&o.go&&o.line)o.hit=2;
   else if(g<o.w+.12){o.hit=1;if(o.k==='ducks'){st.bumps+=.5;st.run=0;S.shock=.3;say(S,'quack')}else bump(S,o,o.k==='floe'||o.k==='log'?.85:o.k==='boat'||o.k==='seal'?.6:1)}
   else{o.hit=2;if(g<o.w+.17&&o.k!=='ducks'){st.shells+=2;say(S,'tight',{x:o.x-S.x});trick(S,'tight')}}}}
 if(S.see){S.see.t+=dt;if(S.see.t>11)S.see=null}
 if(S.dist>=q.len){S.ph='dock';S.over=0;S.held=null;S.on={horn:0,pump:0,heater:0};st.pace=cl(q.len/S.t-.45,0,1);if(S.rival)st.won=S.rival.d<S.dist?1:0;finish(S);say(S,'dock')}};
const finish=S=>{const s=S.st;s.got=s.of?s.buoys/s.of:1;s.lean=s.leanN?Math.max(0,s.lean/s.leanN-.05):0;s.dirt=dirt(S);s.stat=1};
/* the numbers they hold up */
const judge=S=>{const s=S.st;if(!s.stat){finish(S);s.pace=.2}const ok=S.water<1,low=S.hang.has('chime')?4:1,marks=S.cast.map(c=>{let v=CAST[c].f(s)-s.late*.5+(s.calm?.5:0)+(s.song>12?.5:0);if(!ok)v=v*.35;return{c,v:Math.max(low,f10(v))}}),sum=marks.reduce((n,m)=>n+m.v,0),avg=sum/marks.length,r={ok,marks,sum,avg,low:Math.min(...marks.map(m=>m.v))};
 r.rib=!ok?0:avg>=8.4?3:avg>=6.8?2:1;r.dare=ok&&DARES[S.q.dare][1](s,r)?1:0;r.pay=ok?s.shells+sum*(S.mode==='one'?2:1)+(r.dare?10:0):Math.round(s.shells*.6+sum);return r};
/* ---- what is kept between trips ---- */
const COLOURS=[['Lobster red','#e2492f'],['Butter','#f2b632'],['Sea green','#2f9e86'],['Plum','#8a4a9a'],['Sky','#3f8fd2'],['Rose','#ec7f9c'],['Lime','#93b83a'],['Night','#3c4470'],['Tangerine','#f07f28'],['Cream','#ecd9b0'],['Mint stripe','#7fcfb0'],['Coal','#4a4344']];
const LOST={each:.4,by:3};/* lost property: 40 in 100, and never more than three trips without */
const fresh=seed=>({v:1,seed:seed||7,n:0,btn:0,done:{},rib:{},dare:{},own:{sandwich:0},kit:[],hang:[],pos:{},col:[0],use:0,tr:{},met:{quill:1},dry:0,sunk:{},end:'',best:0,deck:0,seen:{},st:{trips:0,sinks:0,buoys:0,bumps:0,sec:0},mute:0});
const mend=o=>{if(!o||typeof o!=='object'||o.v!==1)return null;const m=fresh(7),num=(v,d,a=0,b=1e7)=>typeof v==='number'&&isFinite(v)?cl(v,a,b):d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 m.seed=Math.floor(num(o.seed,7,1,4e9));m.n=Math.floor(num(o.n,0));m.btn=Math.floor(num(o.btn,0));m.dry=Math.floor(num(o.dry,0,0,9));m.best=Math.floor(num(o.best,0));m.deck=Math.floor(num(o.deck,0,0,9999));m.mute=o.mute?1:0;
 for(const k of ['done','rib','dare','sunk'])for(const i in obj(o[k]))if(TRIPS[i])m[k][i]=Math.floor(num(o[k][i],0,0,k==='rib'?3:99));
 for(const k in obj(o.own))if(THINGS[k]&&o.own[k])m.own[k]=1;for(const k in obj(o.tr))if(TRICKS[k])m.tr[k]=1;for(const k in obj(o.met))if(CAST[k])m.met[k]=1;for(const k in obj(o.seen))m.seen[String(k).slice(0,20)]=1;
 for(const k in obj(o.pos))if(THINGS[k]&&THINGS[k].k==='i')m.pos[k]=Math.floor(num(o.pos[k],0,0,3));
 const list=(v,k,n)=>Array.isArray(v)?[...new Set(v)].filter(i=>THINGS[i]&&THINGS[i].k===k&&m.own[i]).slice(0,n):[];m.kit=list(o.kit,'l',3);m.hang=list(o.hang,'h',2);
 m.col=Array.isArray(o.col)?[...new Set([0,...o.col])].filter(i=>COLOURS[i]):[0];m.use=m.col.includes(o.use)?o.use:0;m.end=['on','mate','wall'].includes(o.end)?o.end:'';for(const k in m.st)m.st[k]=num(obj(o.st)[k],0);return m};
const upto=m=>{let i=0;while(i<TRIPS.length&&m.done[i])i++;return i};
const looseFor=(m,q)=>{const L=m.kit.filter(k=>k!=='teapot').slice(0,3);return L};
const launch=(m,q,mode)=>board(q,{loose:looseFor(m,q),hang:m.hang,pos:m.pos},m.seed+m.n*13,{known:Object.keys(m.tr),easy:(m.sunk[q.id]||0)>=2,mode:mode??({on:'two',mate:'mate',wall:'one'}[m.end]||'')});
const unowned=m=>[...THK('h').filter(k=>!m.own[k]),...COLOURS.map((c,i)=>i).filter(i=>!m.col.includes(i))];
/* everything a finished trip changes; returns what to show */
const settle=(m,S)=>{const r=judge(S),q=S.q,g={r,prize:null,lost:null,tricks:S.found.slice(),first:false,newDare:false};m.n++;m.st.trips++;m.st.sec+=S.t;m.st.buoys+=S.st.buoys;m.st.bumps+=Math.ceil(S.st.bumps);m.btn+=r.pay+g.tricks.length*5;for(const t of g.tricks)m.tr[t]=1;for(const c of S.cast)m.met[c]=1;
 if(!r.ok){m.st.sinks++;if(q.id<TRIPS.length)m.sunk[q.id]=(m.sunk[q.id]||0)+1;return g}
 if(q.drawn){m.best=Math.max(m.best,q.drawn);m.deck=q.drawn}
 else{g.first=!m.done[q.id];if(q.last)m.end='';m.done[q.id]=(m.done[q.id]||0)+1;m.sunk[q.id]=0;m.rib[q.id]=Math.max(m.rib[q.id]||0,r.rib);if(r.dare&&!m.dare[q.id]){m.dare[q.id]=1;g.newDare=true}}
 const R=rngOf(m.seed*3+m.n*101);
 if(g.first){const p=q.prize;if(p==='colour'){const L=COLOURS.map((c,i)=>i).filter(i=>!m.col.includes(i));if(L.length){const i=L[Math.floor(R()*L.length)];m.col.push(i);g.prize={col:i}}else{m.btn+=30;g.prize={btn:30}}}else if(THINGS[p]){m.own[p]=1;g.prize={it:p};if(THINGS[p].k==='l'&&p!=='teapot'&&m.kit.length<3)m.kit.push(p)}else if(p==='claw')g.prize={claw:1}}
 m.dry++;const L=unowned(m);if(L.length&&!q.first&&(R()<LOST.each||m.dry>=LOST.by)){m.dry=0;const p=L[Math.floor(R()*L.length)];if(typeof p==='number'){m.col.push(p);g.lost={col:p}}else{m.own[p]=1;g.lost={it:p};if(m.hang.length<2)m.hang.push(p)}}
 return g};
const buy=(m,k)=>{const c=THINGS[k]?.cost;if(!c||m.own[k]||m.btn<c)return false;m.btn-=c;m.own[k]=1;const L=THINGS[k].k==='l'?[m.kit,3]:[m.hang,2];if(L[0].length<L[1])L[0].push(k);return true};
/* after the ending: trips drawn from a hat, each a little fuller */
const drawn=(m,n)=>{const R=rngOf(m.seed*7+n*31),pick=a=>a[Math.floor(R()*a.length)],base=TRIPS[pick([0,1,2,3,4,5,6,7])*4+pick([1,3])],hard=Math.min(1,n/14);const len=Math.round(62+hard*26),ev=[],pool=['wasp','spray','gull','wave','tea2','phone','hand','cat','wind','octo','leak'];let z=9;if(base.cold)ev.push('5frost');if(base.fog)ev.push('5fog');if(base.dark)ev.push('4dark');if(base.rival)ev.push('5rival');if(base.cake)ev.push('6cake');if(base.cr===1)for(const at of [18,37,55])ev.push(at+'gate');let last='';while(z<len-10){let k=pick(pool);if(k===last)k=pick(pool);last=k;ev.push(Math.round(z)+k);z+=10.5-hard*3+R()*2}
 const ins=new Set(base.i.split(' '));ins.add('horn');ins.add('pump');if(ev.some(e=>/spray/.test(e))&&!ins.has('wiper')){for(const k of ['bell','radio','speed'])if(ins.size>3)ins.delete(k);ins.add('wiper')}const cast=['quill'];while(cast.length<4){const c=pick(CK);if(!cast.includes(c)&&!(c==='vera'&&!base.cake))cast.push(c)}
 return{...base,n:'Trip '+n+' from the hat',len,g:Math.max(2.9,base.g-hard*.4),ev:ev.join(' '),i:[...ins].slice(0,4).join(' '),c:cast.join(' '),dare:pick(['nobump','nospill','got8','dry']),prize:'',first:0,last:0,quiet:0,sleeper:cast.includes('doz')?1:0,windy:1,drawn:n,id:TRIPS.length+n,big:n%5===0?1:0}};
/* END SIM */
/* ---- modelling clay: every picture is pressed once from lumps with a height, then lit ---- */
const TAU=Math.PI*2,hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],mix=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const TX=256,THUMB=(()=>{const a=new Float32Array(TX*TX),r=rngOf(5),G=16,n=[];for(let i=0;i<G*G;i++)n.push(r());const at=(x,y)=>n[((y%G+G)%G)*G+((x%G+G)%G)],sm=t=>t*t*(3-2*t);
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return mixn(mixn(at(i,j),at(i+1,j),u),mixn(at(i,j+1),at(i+1,j+1),u),v)};
 for(let y=0;y<TX;y++)for(let x=0;x<TX;x++)a[y*TX+x]=noise(x/16,y/16)*3.2+noise(x/16*2+3,y/16*2+5)*1.1;
 for(let k=0;k<7;k++){const cx=r()*TX,cy=r()*TX,an=r()*3.1,rx=20+r()*10,ry=rx*1.35;for(let y=-44;y<44;y++)for(let x=-44;x<44;x++){const u=(x*Math.cos(an)+y*Math.sin(an))/rx,v=(-x*Math.sin(an)+y*Math.cos(an))/ry,d=Math.hypot(u,v);if(d<1){const i=(((cy+y)|0)+TX)%TX*TX+(((cx+x)|0)+TX)%TX,m=sm(1-d);a[i]+=m*(-1.5+.3*Math.sin(Math.hypot(u*1.1,v*.8+.35)*26))}}}return a})();
const boxblur=(s,w,h,r)=>{r=Math.max(1,Math.round(r));let a=s,b=new Float32Array(w*h);const k=1/(2*r+1);for(let pass=0;pass<2;pass++){const o=new Float32Array(w*h);for(let y=0;y<h;y++){let t=0,i=y*w;for(let x=0;x<=r&&x<w;x++)t+=a[i+x];for(let x=0;x<w;x++){b[i+x]=t*k;if(x+r+1<w)t+=a[i+x+r+1];if(x-r>=0)t-=a[i+x-r]}}
 for(let x=0;x<w;x++){let t=0;for(let y=0;y<=r&&y<h;y++)t+=b[y*w+x];for(let y=0;y<h;y++){o[y*w+x]=t*k;if(y+r+1<h)t+=b[(y+r+1)*w+x];if(y-r>=0)t-=b[(y-r)*w+x]}}a=o}return a};
let PXS=1.5;
/* clay(w,h,draw,o): draw gets p with p.e (ellipse), p.b (blob through points), p.r (soft box), p.l (roll), p.f (any path). The last number is how round it is. */
const clay=(w,h,draw,o={})=>{const s=o.s||PXS,W=Math.ceil(w*s),H=Math.ceil(h*s),t=mkc(W,H),g=t.getContext('2d',{willReadFrequently:true}),N=W*H,R=new Float32Array(N),G=new Float32Array(N),B=new Float32Array(N),A=new Float32Array(N),Z=new Float32Array(N);
 const f=(c,path,r=8,q={})=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(s,0,0,s,0,0);g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';g.beginPath();path(g);if(!q.line)g.fill(q.rule?'evenodd':'nonzero');const id=g.getImageData(0,0,W,H).data;let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(id[(y*W+x)*4+3]>4){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<x0)return;const m=Math.ceil(r*s)+2;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W-1,x1+m);y1=Math.min(H-1,y1+m);const bw=x1-x0+1,bh=y1-y0+1,a=new Float32Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)a[y*bw+x]=id[((y+y0)*W+x+x0)*4+3]/255;
  /* a border of nothing would round off shapes that run out of the picture, so the edge is copied outwards */
  const b=boxblur(a,bw,bh,r*s*.5),[cr,cg,cb]=hex(c),dig=q.dig?-1:1;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const j=y*bw+x,i=(y+y0)*W+x+x0,al=a[j];if(al<.02){if(b[j]>.02&&A[i]>0&&!q.dig){const k=1-b[j]*.62;R[i]*=k;G[i]*=k;B[i]*=k}continue}let u=cl(b[j]*2-1,0,1);if(q.flat)u=Math.min(1,u*3);const hh=Math.sqrt(1-(1-u)*(1-u))*r*s*(q.h??.8)*dig;const oa=A[i];R[i]=R[i]*(1-al)+cr*al;G[i]=G[i]*(1-al)+cg*al;B[i]=B[i]*(1-al)+cb*al;A[i]=Math.max(oa,al);Z[i]=Z[i]*(1-al)+(Z[i]*(q.on??.55)+hh)*al}};
 const p={f,e:(c,x,y,rx,ry=rx,r,a=0,q)=>f(c,g=>g.ellipse(x,y,rx,ry,a,0,TAU),r??Math.min(rx,ry),q),b:(c,P,r=8,q)=>f(c,g=>blob(g,P),r,q),r:(c,x,y,w,h,k=6,r=6,q)=>f(c,g=>rr(g,x,y,w,h,k),r,q),l:(c,P,wd,q={})=>f(c,g=>{g.lineWidth=wd;g.moveTo(P[0][0],P[0][1]);if(P.length===2)g.lineTo(P[1][0],P[1][1]);else{for(let i=1;i<P.length-1;i++){const e=i===P.length-2;g.quadraticCurveTo(P[i][0],P[i][1],e?P[i+1][0]:(P[i][0]+P[i+1][0])/2,e?P[i+1][1]:(P[i][1]+P[i+1][1])/2)}}g.stroke()},wd*.62,{line:1,...q})};
 draw(p);const im=new ImageData(W,H),D=im.data,off=(o.seed||w*7+h*3)|0,tk=(o.tex??1)*s*.55;
 const zz=(x,y)=>{x=x<0?0:x>=W?W-1:x;y=y<0?0:y>=H?H-1:y;return Z[y*W+x]+THUMB[(((y/s*1.15)|0)+off)%TX*TX+(((x/s*1.15)|0)+off*3)%TX]*tk};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=A[i];if(!a)continue;let nx=(zz(x-1,y)-zz(x+1,y))*.5,ny=(zz(x,y-1)-zz(x,y+1))*.5;const l=1/Math.sqrt(nx*nx+ny*ny+1);nx*=l;ny*=l;const nz=l,L=nx*-.46+ny*-.62+nz*.636,sh=.5+.62*Math.max(0,L)+.1*nz,sp=Math.pow(Math.max(0,nx*-.26+ny*-.36+nz*.9),30)*24,rim=Math.max(0,ny*.5-nz*.2)*20;const j=i*4;D[j]=Math.min(255,R[i]*sh*1.03+sp+rim*.6);D[j+1]=Math.min(255,G[i]*sh+sp*.95+rim*.7);D[j+2]=Math.min(255,B[i]*(sh*.94+.06)+sp*.85+rim);D[j+3]=a*255}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.putImageData(im,0,0);t.w=w;t.h=h;return t};
const rr=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const blob=(g,P)=>{const n=P.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let q=m(P[n-1],P[0]);g.moveTo(q[0],q[1]);for(let i=0;i<n;i++){const e=m(P[i],P[(i+1)%n]);g.quadraticCurveTo(P[i][0],P[i][1],e[0],e[1])}g.closePath()};
/* ---- all the pictures. ART[name] = [w,h,draw,o]; the anchor is the middle of the bottom unless o.ax/o.ay say otherwise ---- */
const INK='#3a2430',WOOD='#c9803f',BRASS='#eab23c',CREAM='#f6e6c4';
const ART={};
/* people: a bust 84 x 92, eyes drawn live at [x,y,size] */
const EYES={};
const folk=(id,c,o,extra)=>{const E=EYES[id]=o.eyes||[[31,40,6],[53,40,6]];ART['p_'+id]=[84,96,p=>{if(o.under)o.under(p);p.b(o.body||c,[[14,98],[12,74],[30,62],[54,62],[72,74],[70,98]],16);(o.ears||(()=>{}))(p);p.b(c,o.head||[[14,44],[16,18],[42,8],[68,18],[70,44],[62,66],[42,72],[22,66]],24);if(extra)extra(p);for(const e of E)p.e(o.white||'#fff6ea',e[0],e[1],e[2]*1.25,e[2]*1.35,5);(HATS[o.hat]||(()=>{}))(p)}]};
const HATS={cap:p=>{p.b('#3f73b8',[[20,20],[22,2],[42,-2],[62,2],[64,20],[42,16]],9);p.b('#2f5a94',[[18,20],[42,13],[68,20],[60,25],[42,21],[24,25]],4);p.e(BRASS,42,9,4)},net:p=>{p.b('#f2dfa2',[[6,20],[26,12],[42,8],[60,12],[78,20],[42,26]],6);p.b('#e8cd7e',[[26,14],[30,0],[54,0],[58,14],[42,18]],8)},band:p=>p.l('#e2492f',[[17,24],[42,15],[67,24]],8),top:p=>{p.b(INK,[[14,18],[42,10],[70,18],[42,24]],4);p.r(INK,26,-8,32,24,4,8);p.r('#e2492f',26,8,32,6,2,3)},veil:p=>{p.b('#ffffff',[[10,60],[12,20],[42,2],[72,20],[74,60],[64,30],[42,16],[20,30]],5);for(const x of [26,42,58])p.e('#f7b6c6',x,13-(x===42?4:0),6)}};
folk('quill','#f7efe2',{head:[[18,44],[20,20],[42,10],[64,20],[66,44],[58,60],[42,64],[26,60]],eyes:[[32,32,5.5],[52,32,5.5]],body:'#e9ddcc'},p=>{p.b('#f0a13a',[[22,44],[42,38],[62,44],[58,72],[42,88],[26,72]],9);p.l('#d98526',[[27,50],[42,46],[57,50]],3);p.l('#7a4b9a',[[22,24],[42,8],[62,24]],7);p.e('#ffd35c',60,18,5)});
folk('dot','#ffd23f',{eyes:[[30,38,7],[54,38,7]],body:'#ffdb63'},p=>{p.b('#f28a2c',[[28,52],[42,46],[56,52],[54,60],[42,64],[30,60]],6);p.l('#ffc21f',[[42,12],[38,2],[46,-2]],5)});
folk('walt','#a5755c',{eyes:[[30,32,4.6],[54,32,4.6]],body:'#4a6b8a'},p=>{p.e('#fff6ea',32,68,4.5,13,4);p.e('#fff6ea',52,68,4.5,13,4);p.e('#c79a82',31,52,14,11,9);p.e('#c79a82',53,52,14,11,9);p.e(INK,42,44,7,5,4);p.e(BRASS,26,86,4);p.e(BRASS,58,86,4)});
folk('nan','#c9b06a',{under:p=>{p.e('#b5563c',56,60,28,28,20);p.l('#d9835f',[[56,40],[76,56],[58,76],[44,62],[56,54]],6)},ears:p=>{p.l('#c9b06a',[[28,30],[22,10]],7);p.l('#c9b06a',[[48,30],[54,10]],7)},head:[[14,50],[18,30],[38,24],[58,30],[60,52],[50,68],[36,72],[22,66]],eyes:[[22,10,6.5],[54,10,6.5]],body:'#c9b06a'},p=>{p.l('#8f5a3a',[[26,56],[38,62],[48,56]],3);p.e('#e89a7a',22,50,4);p.e('#e89a7a',52,50,4)});
folk('bea','#8a5a3a',{hat:'net',ears:p=>{p.e('#8a5a3a',18,20,10);p.e('#8a5a3a',66,20,10)},body:'#f2efe2'},p=>{p.e('#c99a6c',42,54,17,13,10);p.e(INK,42,48,6,4.5,4)});
folk('bolt','#9a6a3c',{hat:'cap',ears:p=>{p.e('#9a6a3c',16,24,7);p.e('#9a6a3c',68,24,7)},body:'#e2622f'},p=>{p.e('#c08f5c',42,52,16,11,9);p.e(INK,42,46,6,4,4);p.r('#fff6ea',35,58,6.5,11,2,3);p.r('#fff6ea',42.5,58,6.5,11,2,3)});
folk('pim','#b9b3bd',{ears:p=>{for(const[x,y]of[[8,22],[36,18],[50,30],[78,30]]){p.e('#b9b3bd',x,y,11);p.e('#f2a9b4',x,y,6)}},head:[[4,44],[10,24],[26,22],[40,30],[60,34],[76,40],[80,58],[66,72],[42,68],[16,64]],eyes:[[15,42,4],[29,42,4],[56,52,4],[70,52,4]],body:'#5aa9a0'},p=>{p.e('#ee7f8c',22,52,4);p.e('#ee7f8c',63,62,4)});
folk('wool','#efe6d6',{under:p=>{for(const[x,y]of[[16,26],[26,12],[42,6],[58,12],[68,26],[14,42],[70,42]])p.e('#fbf4e6',x,y,12)},head:[[24,44],[26,26],[42,20],[58,26],[60,44],[54,66],[42,72],[30,66]],eyes:[[34,38,5],[50,38,5]],body:'#fbf4e6'},p=>{p.b('#cfe0b0',[[30,54],[42,50],[54,54],[50,68],[42,71],[34,68]],8);p.l('#8a7a6a',[[36,62],[42,59],[48,62]],2.6);for(const x of [30,42,54])p.e('#fbf4e6',x,18,9)});
folk('zip','#8fb04e',{hat:'band',under:p=>p.e('#7a5a34',42,84,36,22,16),head:[[22,44],[24,22],[42,12],[60,22],[62,44],[56,62],[42,68],[28,62]],eyes:[[33,38,6.5],[51,38,6.5]],body:'#8fb04e'},p=>{p.l('#4e6a26',[[32,54],[42,59],[52,54]],3)});
folk('post','#f5f1ea',{hat:'cap',eyes:[[31,36,5.5],[53,36,5.5]],body:'#3f73b8'},p=>{p.b('#f2b632',[[30,48],[42,42],[54,48],[52,56],[42,66],[32,56]],6);p.l('#e2492f',[[40,60],[44,60]],4);p.l('#7a4a2c',[[20,66],[44,84],[70,96]],6)});
folk('vera','#fffaf2',{hat:'veil',head:[[24,44],[26,22],[42,14],[58,22],[60,44],[54,58],[42,62],[30,58]],eyes:[[34,34,5.2],[50,34,5.2]],body:'#fffaf2'},p=>{p.b('#ee7a2e',[[32,46],[42,42],[52,46],[48,56],[42,60],[36,56]],5);p.e('#f7b6c6',27,44,4);p.e('#f7b6c6',57,44,4)});
folk('gus','#d9d2c6',{hat:'top',head:[[22,44],[24,24],[42,14],[60,24],[62,44],[56,60],[42,64],[28,60]],eyes:[[33,36,5.4],[51,36,5.4]],body:'#33323f'},p=>{p.b('#f0912c',[[28,48],[42,43],[56,48],[54,57],[42,61],[30,57]],6);p.b('#e2492f',[[30,72],[42,77],[54,72],[54,84],[42,79],[30,84]],4)});
folk('hum','#5fa84e',{ears:p=>{p.e('#5fa84e',24,20,12);p.e('#5fa84e',60,20,12)},head:[[8,48],[12,28],[42,22],[72,28],[76,48],[64,66],[42,70],[20,66]],eyes:[[24,18,7],[60,18,7]],body:'#2f2c3c'},p=>{p.l('#2f6a30',[[18,50],[42,60],[66,50]],3.4);p.b('#fff6ea',[[32,70],[42,74],[52,70],[52,82],[42,77],[32,82]],4)});
folk('doz','#6d5a7a',{ears:p=>{p.e('#6d5a7a',18,20,10);p.e('#6d5a7a',66,20,10)},body:'#8fb3d9'},p=>{p.e('#a08fac',42,54,17,12,10);p.e(INK,42,48,6,4.5,4);p.b('#8fb3d9',[[16,24],[34,2],[66,0],[82,20],[66,16],[58,24],[42,18]],7);p.e('#fff6ea',80,22,7)});
folk('ollie','#a9743f',{ears:p=>{p.b('#a9743f',[[12,28],[10,2],[30,16]],6);p.b('#a9743f',[[72,28],[74,2],[54,16]],6)},eyes:[[29,38,9],[55,38,9]],body:'#7a4f2a'},p=>{p.e('#e8c48c',29,38,15,15,8);p.e('#e8c48c',55,38,15,15,8);p.b('#f2b632',[[37,48],[47,48],[42,60]],5)});
folk('hen','#f3e3cf',{eyes:[[31,38,5.4],[53,38,5.4]],body:'#d9643a'},p=>{for(const[x,y]of[[32,10],[42,5],[52,10]])p.e('#e2392f',x,y,8);p.b('#f2b632',[[34,48],[42,43],[50,48],[42,60]],5);p.e('#e2392f',42,65,6,8);p.r('#fffaf0',24,78,36,20,5,5)});
folk('spike','#caa27c',{under:p=>{for(let i=0;i<11;i++){const a=Math.PI*(1.05+i*.09)+(.0),x=42+Math.cos(a)*32,y=44+Math.sin(a)*32;p.b('#5a4236',[[x-9,y+4],[42+Math.cos(a)*46,44+Math.sin(a)*46],[x+9,y+4],[42,44]],6)}p.e('#5a4236',42,42,34,32,16)},head:[[20,48],[24,32],[42,28],[60,32],[64,48],[56,66],[42,70],[28,66]],eyes:[[33,44,5],[51,44,5]],body:'#5a6b52'},p=>{p.e(INK,42,56,5.5,4.5,4);p.l(INK,[[25,44],[41,44]],2);p.l(INK,[[43,44],[59,44]],2)});
folk('inka','#e0709a',{head:[[10,48],[12,16],[42,0],[72,16],[74,48],[62,68],[42,72],[22,68]],eyes:[[30,40,7.5],[54,40,7.5]],body:'#e0709a',under:p=>{p.l('#d45f8b',[[20,80],[0,70],[4,50]],11);p.l('#d45f8b',[[64,80],[84,70],[80,46]],11)}},p=>{for(const[x,y]of[[26,20],[40,12],[56,18]])p.e('#f093b4',x,y,4.5);p.e('#8f3a60',42,56,5,4,3)});
folk('boo','#e8f0f4',{white:'#e8f0f4',head:[[14,44],[16,18],[42,6],[68,18],[70,44],[70,66],[42,70],[14,66]],eyes:[[31,38,6],[53,38,6]],body:'#e8f0f4'},p=>{p.b('#33323f',[[22,14],[30,0],[54,0],[62,14],[42,18]],7);p.b('#33323f',[[12,17],[42,10],[72,17],[42,22]],4);p.e('#9ab0bc',42,54,4,5.5,3)});
folk('kit','#ee9a3e',{ears:p=>{p.b('#ee9a3e',[[12,34],[10,2],[36,16]],7);p.b('#ee9a3e',[[72,34],[74,2],[48,16]],7);p.b('#f7c4b0',[[17,24],[15,10],[27,17]],4);p.b('#f7c4b0',[[67,24],[69,10],[57,17]],4)},white:'#dfeb9a',body:'#ee9a3e'},p=>{p.e('#fff1dc',34,55,10,8,7);p.e('#fff1dc',50,55,10,8,7);p.e('#e2607a',42,49,4,3,3);for(const y of [14,21])p.l('#c96f1e',[[36,y],[48,y]],3.6)});
/* the claw: a palm with its fixed finger, and the finger that moves. Drawn pointing up. */
const clawArt=(c,stripe)=>{const d=mix(c,'#000000',.22),l=mix(c,'#ffffff',.2);return{A:[108,150,p=>{p.b(c,[[26,140],[8,108],[16,76],[42,62],[72,66],[92,92],[88,122],[66,144],[44,150]],34);p.b(c,[[18,96],[2,60],[10,22],[38,2],[46,10],[34,30],[36,54],[50,76]],20);for(const[x,y]of[[34,30],[33,42],[37,54]])p.e(l,x,y,4.2);if(stripe)p.l(stripe,[[12,104],[46,112],[90,98]],8);for(const[x,y,r]of[[36,96,5],[56,106,4],[48,124,3.4],[68,90,3.4]])p.e(l,x,y,r,r,3,0,{h:.4});p.e(d,50,142,17,9,7)}],B:[70,104,p=>{p.b(c,[[14,92],[10,66],[24,40],[22,12],[34,2],[56,24],[62,60],[48,92],[30,100]],20);for(const[x,y]of[[26,22],[27,34],[23,46]])p.e(l,x,y,3.8)}],S:[52,52,p=>{p.e(c,26,26,24,24,22);p.e(l,20,18,4,3,3,0,{h:.4})}],E:[34,60,p=>{p.l(c,[[17,58],[17,24]],11);p.e('#fff6ea',17,17,15,16,13)}]}};
/* the wheel */
ART.wheel=[240,240,p=>{const c='#d98a3e',d='#a85a26';for(let i=0;i<8;i++){const a=i*TAU/8+.39,x=Math.cos(a),y=Math.sin(a);p.l(i===6?'#e2492f':c,[[120+x*20,120+y*20],[120+x*104,120+y*104]],13);p.e(i===6?'#e2492f':c,120+x*108,120+y*108,9.5,9.5,8);p.l(i===6?'#e2492f':c,[[120+x*92,120+y*92],[120+x*108,120+y*108]],16)}
 p.f(d,g=>{g.lineWidth=25;g.arc(120,120,78,0,TAU);g.stroke()},15,{line:1});p.f(c,g=>{g.lineWidth=12;g.arc(120,120,78,0,TAU);g.stroke()},7,{line:1});for(let i=0;i<8;i++){const a=i*TAU/8+.39;p.e(BRASS,120+Math.cos(a)*78,120+Math.sin(a)*78,4.6,4.6,3)}p.e(d,120,120,31,31,14);p.e(BRASS,120,120,22,22,15);p.e('#f7d27a',120,120,9,9,7)},{ay:.5}];
/* instruments: 78 x 62 each */
const J='#7b8fa8';
ART.i_horn=[84,66,p=>{p.b(BRASS,[[44,26],[74,4],[82,34],[74,62],[44,42]],10);p.e('#b8801e',74,33,7,22,5);p.l(BRASS,[[48,34],[26,34]],12)},{}];ART.i_bulb=[50,52,p=>{p.e('#d43b2c',24,26,23,24,20);p.e('#f07a5e',16,16,6,4,3)},{ay:.5}];
ART.i_pump=[84,66,p=>{p.r('#4f9e86',22,14,44,44,10,12);p.r('#3a7a66',16,52,56,12,5,6);p.e(CREAM,44,36,14,14,6);p.l('#e2492f',[[44,36],[51,29]],3);p.l('#4f9e86',[[66,28],[78,28],[80,40]],9)}];
ART.i_pumph=[42,26,p=>{p.l('#8a5a34',[[13,13],[29,13]],17);p.l('#c8ccd2',[[29,13],[41,13]],6)},{ay:.5}];
ART.i_wiper=[84,50,p=>{p.b('#cfe6ee',[[10,46],[14,10],[42,2],[70,10],[74,46]],8,{h:.5});p.l(INK,[[42,46],[24,14]],6);p.l('#e2492f',[[14,24],[36,6]],7)}];
ART.i_speed=[84,50,p=>{p.b('#e2492f',[[8,30],[40,26],[76,30],[66,48],[18,48]],8);p.r(CREAM,24,14,30,16,4,6);p.r('#3f73b8',40,2,11,14,3,5);p.e('#ffffff',62,8,6);p.e('#ffffff',72,4,4)}];
ART.i_lamp=[84,50,p=>{p.b('#5a6478',[[12,34],[20,10],[44,6],[48,42],[20,46]],10);p.e('#ffe58a',50,24,12,19,8);p.l('#ffd35c',[[66,12],[78,6]],5);p.l('#ffd35c',[[68,24],[82,24]],5);p.l('#ffd35c',[[66,36],[78,43]],5)}];
ART.i_heater=[84,66,p=>{p.r('#c8573a',10,6,64,56,16,12);p.e('#5a2a22',42,34,25,24,10,0,{dig:1,h:.5});for(const r of [18,10])p.f('#f08a3c',g=>{g.lineWidth=4.5;g.arc(42,34,r,0,TAU);g.stroke()},4,{line:1});p.e('#ffd35c',42,34,4)}];
ART.i_radio=[84,50,p=>{p.l('#8a8f98',[[64,12],[76,0]],3.5);p.r('#8a4a9a',6,8,72,41,10,9);p.e('#5a2a68',25,28,14,14,6,0,{dig:1,h:.4});for(const y of [22,28,34])p.l('#c79ad2',[[17,y],[33,y]],2.6);p.r(CREAM,45,17,27,12,3,4);p.e(BRASS,51,39,4.4);p.e(BRASS,65,39,4.4)}];
ART.i_bell=[84,66,p=>{p.r('#5a3a2c',12,52,60,12,6,7);p.b(BRASS,[[14,54],[18,26],[42,14],[66,26],[70,54]],20);p.e('#c98a20',42,14,7,6,5)}];
ART.track=[84,24,p=>{p.r('#5a4a5c',2,5,80,15,7,7);p.r('#2f2434',8,10,68,5,2.5,3,{dig:1,h:.5})},{ay:.5}];ART.knob=[36,36,p=>{p.e('#e2492f',18,18,16,16,14);p.e('#f59a84',13,12,4,3,3)},{ay:.5}];ART.knob2=[36,36,p=>{p.e('#ffd35c',18,18,16,16,14);p.e('#fff0b8',13,12,4,3,3)},{ay:.5}];
ART.plate=[96,100,p=>{p.r('#e9c48c',3,3,90,94,18,8,{h:.5});for(const[x,y]of[[13,13],[83,13],[13,87],[83,87]])p.e('#b98a52',x,y,3.4)},{ay:.5}];
/* loose things, about 60 x 60, standing on their feet */
ART.teapot=[78,66,p=>{p.l('#3f8fd2',[[58,28],[76,24],[72,48],[56,48]],8);p.b('#3f8fd2',[[24,38],[8,30],[4,18],[12,16],[20,24],[30,28]],7);p.b('#3f8fd2',[[18,52],[18,28],[38,18],[58,28],[60,50],[48,64],[30,64]],22);p.b('#2f73b0',[[24,24],[38,15],[54,24],[38,29]],6);p.e('#ffd35c',39,14,6);for(const[x,y]of[[28,42],[40,48],[50,38],[38,36]])p.e('#fff6ea',x,y,4,4,3)}];
ART.sandwich=[66,50,p=>{p.b('#d9a05a',[[4,46],[8,34],[34,34],[60,34],[64,46],[34,50]],8);p.b('#7fb84a',[[2,38],[14,31],[24,37],[36,31],[48,37],[58,31],[66,38],[34,42]],5);p.b('#f7c53a',[[4,34],[34,26],[62,34],[50,40],[36,34],[20,41]],4);p.b('#e8b672',[[4,32],[8,10],[34,2],[60,10],[64,32],[34,30]],12);for(const[x,y]of[[22,14],[36,9],[48,16]])p.e('#fbe3b0',x,y,2.4,1.8,2)}];
ART.jam=[48,62,p=>{p.b('#c22a44',[[6,56],[4,30],[10,20],[38,20],[44,30],[42,56],[24,62]],14);p.r('#f3e6cf',9,31,30,18,4,4);p.e('#e2492f',24,40,5.5,5,4);p.b('#ffffff',[[4,20],[8,6],[24,2],[40,6],[44,20],[34,17],[24,22],[14,17]],8);for(const[x,y]of[[14,11],[26,9],[35,13]])p.e('#e2492f',x,y,2.8)}];ART.jamopen=[48,62,p=>{p.b('#c22a44',[[6,56],[4,30],[10,20],[38,20],[44,30],[42,56],[24,62]],14);p.r('#f3e6cf',9,31,30,18,4,4);p.e('#e2492f',24,40,5.5,5,4);p.e('#f0647c',24,20,17,6,5);p.l('#e2492f',[[40,24],[45,34]],5)}];
ART.paper=[70,46,p=>{p.l('#e9e2d2',[[12,32],[58,24]],24,{h:.6});p.e('#d2c9b4',59,24,7,11,5);p.e('#a79e8a',59,24,3,6,2);for(const o of [-5,1,7])p.l('#8a8578',[[16,31+o],[46,26+o]],2);p.l('#e2492f',[[31,18],[35,40]],4)}];
ART.fish=[78,44,p=>{p.b('#7f9db0',[[44,24],[60,18],[80,2],[72,24],[80,44],[60,30]],7);p.b('#8fb0c4',[[4,26],[18,8],[42,6],[62,22],[44,40],[18,40]],16);p.b('#6d8ba0',[[28,10],[38,0],[46,10]],5);p.e('#fff6ea',18,20,6);p.l(INK,[[15,17],[21,23]],2);p.l(INK,[[21,17],[15,23]],2);p.l('#5a7488',[[8,30],[14,32]],2.4)}];
ART.cactus=[54,72,p=>{p.b('#5aa04a',[[16,54],[14,18],[27,4],[40,18],[38,54]],15);p.l('#5aa04a',[[14,38],[4,34],[4,22]],9);p.l('#5aa04a',[[40,32],[50,28],[50,16]],9);p.e('#f07ca0',27,6,7,5,4);for(const[x,y]of[[22,20],[32,26],[23,34],[32,42],[4,24],[50,20]])p.l('#f4f0d0',[[x-2,y],[x+2,y]],1.8);p.b('#d9673a',[[8,50],[46,50],[40,72],[14,72]],8);p.r('#e88250',5,46,44,9,4,5)}];
ART.mat=[104,16,p=>{p.r('#3c4048',2,3,100,12,6,6);for(let i=0;i<8;i++)p.e('#5c626c',12+i*11.4,7,3.4,2.4,2)}];
ART.magnet=[56,60,p=>{p.f('#e2392f',g=>{g.lineWidth=17;g.moveTo(13,54);g.lineTo(13,28);g.arc(28,28,15,Math.PI,0);g.lineTo(43,54);g.stroke()},10,{line:1});p.r('#d8dce2',4,42,18,15,3,5);p.r('#d8dce2',34,42,18,15,3,5)}];
ART.cosy=[64,58,p=>{p.b('#f0819c',[[4,58],[4,28],[32,6],[60,28],[60,58],[32,56]],20);for(const y of [24,36,48])p.l('#fbd0d8',[[8,y+4],[20,y-1],[32,y+4],[44,y-1],[56,y+4]],4);p.e('#ffd35c',32,8,8)}];
ART.glow=[48,64,p=>{p.b('#4a5a8a',[[5,58],[4,24],[12,16],[36,16],[44,24],[43,58],[24,63]],13);p.b('#8ff0dc',[[12,36],[24,22],[36,36],[24,40]],9);for(const x of [17,24,31])p.l('#8ff0dc',[[x,38],[x-3,46],[x+1,53]],3);p.r('#8a5a34',10,4,28,13,5,6)}];
ART.squeak=[60,56,p=>{p.b('#ffd23f',[[4,34],[12,26],[30,34],[54,24],[58,40],[44,55],[16,55]],14);p.e('#ffd23f',20,20,16,16,14);p.b('#f28a2c',[[6,22],[-2,26],[8,30],[14,26]],4);p.e('#fff6ea',19,16,4.5);p.e(INK,18,16,2.4,2.4,2);p.l('#f2b21f',[[32,38],[42,42],[50,36]],5)}];
ART.tin=[72,50,p=>{p.r('#3f7a5a',4,14,64,34,8,9);p.r('#4f9670',2,6,68,13,6,6);p.e(CREAM,36,34,17,11,6);p.e('#c98a4a',36,34,9,7,5);for(const[x,y]of[[33,32],[39,33],[36,37]])p.e('#7a4a24',x,y,1.6)}];
ART.brolly=[70,70,p=>{p.l('#8a5a34',[[35,30],[35,62],[28,68],[23,62]],5);p.b('#8a4a9a',[[2,36],[10,10],[35,0],[60,10],[68,36],[57,30],[46,36],[35,30],[24,36],[13,30]],12);p.l('#f2b632',[[35,2],[24,34]],3);p.l('#f2b632',[[35,2],[46,34]],3)}];
ART.brick=[80,48,p=>{p.b('#c8503a',[[0,48],[4,6],[20,8],[84,34],[82,50]],10);p.l('#f6e6c4',[[14,20],[60,38]],5)}];
ART.cake=[78,104,p=>{p.r('#d8b8a0',4,94,70,9,4,4);p.r('#fff2e2',8,64,62,32,7,8);p.r('#f9c3cf',16,38,46,29,7,8);p.r('#fff2e2',24,18,30,23,6,7);for(let i=0;i<5;i++)p.e('#f2819c',14+i*12.4,66,6,6,5);for(let i=0;i<4;i++)p.e('#fffaf2',21+i*11.6,40,5.5,5.5,5);for(let i=0;i<3;i++)p.e('#f2819c',29+i*10,20,5);p.e('#fffaf2',34,10,5,6,4);p.e('#33323f',44,10,5,6,4)}];
ART.slice=[62,46,p=>{p.b('#fff2e2',[[2,44],[4,18],[56,10],[60,44]],9);p.l('#f2819c',[[6,32],[58,28]],5);p.b('#f9c3cf',[[2,20],[10,10],[56,4],[60,14],[30,20]],7);p.e('#e2392f',44,6,6)}];
ART.phone=[70,56,p=>{p.b('#2f9e86',[[8,54],[14,24],[56,24],[62,54]],12);p.e(CREAM,35,40,13,12,6);for(let i=0;i<7;i++){const a=i*.75+.6;p.e('#3a5a54',35+Math.cos(a)*8,40+Math.sin(a)*7.5,1.9)}},{}];ART.phoneh=[74,26,p=>{p.l('#26806c',[[14,16],[37,4],[60,16]],11);p.e('#26806c',12,17,11,8,7);p.e('#26806c',62,17,11,8,7)},{ay:.5}];
/* hanging things, pinned at the top */
const hang=(w,h,d)=>[w,h,p=>{p.l('#8a5a34',[[w/2,0],[w/2,12]],2.6);d(p)},{ay:0}];
ART.glass=hang(46,58,p=>{p.e(WOOD,23,34,21,21,9);p.e(CREAM,23,34,15,15,5);p.l('#e2492f',[[23,34],[32,26]],3);p.e(INK,23,34,2.4)});ART.ring=hang(56,66,p=>{p.f('#fff6ea',g=>{g.lineWidth=14;g.arc(28,37,19,0,TAU);g.stroke()},9,{line:1});for(let i=0;i<4;i++)p.f('#e2492f',g=>{g.lineWidth=14;g.arc(28,37,19,i*TAU/4,i*TAU/4+.7);g.stroke()},9,{line:1})});
ART.chime=hang(50,66,p=>{p.l('#8a5a34',[[8,14],[42,14]],5);[[12,40,'#f7b6c6'],[25,50,'#fff0d8'],[38,38,'#b8dff0']].forEach(([x,y,c])=>{p.l('#d8c8b0',[[x,16],[x,y]],2);p.b(c,[[x-8,y],[x,y-8],[x+8,y],[x+5,y+11],[x-5,y+11]],6)})});ART.sponge=hang(50,58,p=>{p.b('#f5cf4e',[[4,30],[8,12],[42,12],[46,30],[42,56],[8,56]],14);for(const[x,y,r]of[[16,24,4],[32,22,3],[24,36,5],[36,40,4],[14,44,3]])p.e('#c99a20',x,y,r,r,3,0,{dig:1,h:.5})});
ART.sock=hang(44,66,p=>{p.b('#6a9ed8',[[12,12],[32,12],[33,38],[42,50],[36,62],[20,60],[11,42]],10);p.l('#fff6ea',[[13,20],[31,20]],5);p.l('#fff6ea',[[13,30],[31,30]],5);p.e('#e2492f',37,54,6)});ART.star=hang(56,64,p=>{const P=[];for(let i=0;i<10;i++){const a=i*TAU/10-Math.PI/2,r=i%2?11:29;P.push([28+Math.cos(a)*r,38+Math.sin(a)*r])}p.b('#f0793a',P,12);for(const[x,y]of[[28,26],[37,36],[34,47],[22,47],[19,36]])p.e('#ffc08a',x,y,2.6)});
ART.photo=hang(48,60,p=>{p.r(BRASS,4,10,40,48,6,6);p.r('#cfe0ea',10,16,28,36,3,2);p.b('#c8443a',[[14,50],[14,34],[24,28],[34,34],[34,50]],8);p.l('#c8443a',[[19,30],[17,22]],3);p.l('#c8443a',[[29,30],[31,22]],3);p.e('#fff6ea',17,22,3.4);p.e('#fff6ea',31,22,3.4);p.e(INK,17,22,1.4);p.e(INK,31,22,1.4)});ART.weight=hang(34,76,p=>{p.l('#d8c8b0',[[17,8],[17,36]],2.4);p.b(BRASS,[[6,42],[17,32],[28,42],[24,60],[17,76],[10,60]],10)});
/* on the water. Their waterline is a little above the bottom of the picture */
ART.buoy=[76,104,p=>{p.b('#e2492f',[[6,92],[8,58],[24,46],[52,46],[68,58],[70,92],[38,102]],22);p.b('#fff6ea',[[7,76],[38,70],[69,76],[69,86],[38,82],[7,86]],6);p.l('#8a8f98',[[38,48],[38,26]],7);p.e('#ffd35c',38,18,14,14,12);p.e('#fff4c4',33,13,4,3,3)},{eyes:[[27,62,5],[49,62,5]]}];
ART.box=[80,70,p=>{p.r('#d9a55e',6,16,68,50,7,10);p.b('#e8bd7c',[[4,24],[14,8],[66,8],[76,24],[40,27]],6);p.r('#e2492f',34,8,11,58,2,4);p.r('#e2492f',6,38,68,9,2,4);p.e('#e2492f',31,8,9,6,5,.4);p.e('#e2492f',49,8,9,6,5,-.4)}];
const rockArt=(c,d,l)=>p=>{p.b(d,[[4,96],[8,60],[28,30],[48,8],[70,20],[90,44],[112,62],[118,96],[60,104]],22);p.b(c,[[22,92],[22,58],[40,28],[52,10],[66,22],[76,52],[86,92],[52,98]],18);p.b(l,[[34,48],[42,28],[52,14],[60,24],[54,40],[44,52]],8)};
ART.rock=[122,104,rockArt('#8b7f8c','#6a5f70','#aca0ac'),{}];ART.floe=[140,78,p=>{p.b('#9fd0e6',[[4,72],[8,44],[34,36],[104,34],[134,46],[138,72],[70,78]],14);p.b('#f2fbff',[[6,46],[30,24],[60,30],[76,10],[100,22],[132,44],[100,50],[40,52]],12)}];
ART.log=[158,48,p=>{p.l('#8a5a34',[[22,26],[136,28]],34);p.e('#d9a868',136,28,11,16,7);p.e('#a8743c',136,28,6,10,3);p.l('#6f4526',[[36,20],[70,22]],3);p.l('#6f4526',[[64,32],[104,34]],3);p.l('#7fb84a',[[60,12],[66,0]],4);p.e('#7fb84a',70,1,7,4,4)}];
ART.sing=[122,128,p=>{p.b('#58506a',[[4,120],[10,86],[32,64],[88,64],[110,86],[118,120],[60,128]],20);p.b('#756c88',[[24,112],[28,82],[60,72],[90,84],[92,114],[58,120]],14);p.b('#5fa84e',[[36,76],[36,48],[60,40],[84,48],[84,76],[60,80]],16);p.e('#5fa84e',46,40,10);p.e('#5fa84e',74,40,10);p.e('#fff6ea',46,38,6.5);p.e('#fff6ea',74,38,6.5);p.e(INK,46,38,3);p.e(INK,74,38,3);p.e('#7a2a3a',60,60,11,9,5,0,{dig:1,h:.4});p.b('#e2392f',[[50,78],[60,81],[70,78],[70,88],[60,84],[50,88]],4)}];
ART.duck=[78,72,p=>{p.b('#b98a5c',[[4,46],[14,38],[34,46],[62,34],[74,40],[66,62],[40,70],[14,64]],16);p.e('#3f8a5a',24,24,16,17,14);p.l('#fff6ea',[[14,40],[34,40]],5);p.b('#f2a02c',[[10,28],[-2,30],[6,37],[16,34]],4);p.l('#8f6438',[[40,50],[54,52],[62,46]],6)},{eyes:[[22,19,4]]}];ART.duckl=[44,42,p=>{p.b('#ffd23f',[[2,28],[14,22],[40,20],[42,30],[30,40],[10,40]],10);p.e('#ffd23f',14,14,11,11,10);p.b('#f28a2c',[[4,15],[-3,19],[6,22]],3)},{eyes:[[13,12,3]]}];
ART.boat=[150,92,p=>{p.b('#e8c48c',[[52,62],[54,36],[74,28],[96,36],[98,62]],14);p.e('#e8c48c',75,28,17,16,14);p.b('#f2dfa2',[[48,24],[74,8],[104,24],[76,29]],7);p.l('#7a4a2c',[[66,32],[72,34]],2);p.l('#7a4a2c',[[79,34],[85,32]],2);p.b('#3f9e8e',[[2,56],[74,62],[148,54],[134,84],[74,92],[18,86]],14);p.l('#fff6ea',[[8,62],[74,68],[142,60]],5);p.l('#8a5a34',[[104,58],[136,20]],5)}];
ART.seal=[120,84,p=>{p.b('#a8dcec',[[4,80],[12,62],[60,56],[108,62],[116,80],[60,84]],9);p.b('#6d7788',[[14,60],[30,40],[54,34],[62,14],[80,8],[94,22],[90,46],[104,62],[60,70]],18);p.e('#9aa4b4',84,30,11,8,7);p.e(INK,88,26,4,3,3)},{eyes:[[74,20,4.4]]}];
ART.post=[58,150,p=>{p.r('#9a6a44',10,10,38,138,10,16);p.e('#c08a5c',29,14,19,9,7);for(const y of [50,96])p.l('#e8dcc0',[[10,y],[48,y+3]],8);p.b('#5f8a5a',[[10,120],[48,116],[50,148],[8,148]],6)}];
ART.gatep=[70,230,p=>{p.r('#8a7a78',4,24,62,204,8,16);for(let i=0;i<5;i++)p.l('#6d5f60',[[8,60+i*36],[62,62+i*36]],4);p.b('#b9a79c',[[0,28],[8,10],[62,10],[70,28],[35,32]],8);p.e('#5a4f54',35,48,11,11,7)}];ART.gated=[200,170,p=>{for(let i=0;i<5;i++)p.r(i%2?'#a8683a':'#b97844',2+i*39,8,38,160,5,9);p.l('#5a3a2c',[[6,36],[194,30]],14);p.l('#5a3a2c',[[6,132],[194,138]],14);p.l('#5a3a2c',[[12,130],[188,38]],12)}];
ART.rival=[190,170,p=>{p.r('#f2f4f6',46,36,98,62,9,13);p.r('#3f73b8',38,30,114,14,6,7);for(const x of [62,92,122])p.e('#3a4a68',x,66,11,12,6,0,{dig:1,h:.4});p.r('#3f73b8',84,0,24,34,5,9);p.r('#ffd35c',84,8,24,8,2,4);p.b('#3f73b8',[[2,92],[96,100],[188,90],[170,156],[96,168],[22,158]],20);p.l('#f2f4f6',[[10,106],[96,113],[180,104]],8);p.e('#ffd35c',96,136,13)}];
/* things to look at, far out */
ART.s0=[200,90,p=>{p.b('#4f78a8',[[6,86],[14,44],[60,22],[120,26],[166,58],[180,40],[196,20],[194,60],[180,88]],24);p.b('#cfdce8',[[10,86],[24,66],[80,74],[130,88]],9)},{eyes:[[44,54,4]]}];ART.s1=[110,150,p=>{p.e('#e2492f',55,48,45,48,40);p.b('#ffd35c',[[40,4],[55,2],[70,4],[74,48],[70,92],[55,96],[40,92],[36,48]],16);p.l('#8a5a34',[[38,90],[45,122]],2.4);p.l('#8a5a34',[[72,90],[65,122]],2.4);p.r('#b9803f',41,120,28,24,5,8)}];
ART.s2=[90,170,p=>{p.b('#7a6d78',[[2,168],[14,140],[74,140],[88,168]],10);p.b('#fff6ea',[[22,148],[30,40],[60,40],[68,148]],16);p.l('#e2492f',[[27,78],[63,84]],13);p.l('#e2492f',[[25,114],[66,120]],13);p.r('#ffe58a',30,20,30,22,4,8);p.b('#e2492f',[[24,22],[45,2],[66,22]],7)}];ART.s3=[180,100,p=>{p.b('#5a9a5a',[[4,96],[20,60],[60,40],[110,50],[160,70],[176,96]],20);p.l('#9a6a3c',[[80,60],[86,30],[98,14]],7);for(const a of [-2.6,-1.9,-1.1,-.4,.3])p.l('#4a8a4a',[[98,14],[98+Math.cos(a)*18,8+Math.sin(a)*10],[98+Math.cos(a)*32,18+Math.sin(a)*8]],7);p.e('#f2d9b0',130,92,38,8,6)}];ART.s4=[150,80,p=>{for(const[x,y,c]of[[24,58,'#7fb8d8'],[72,40,'#6aa8cc'],[118,58,'#7fb8d8']])p.b(c,[[x-22,y+20],[x-16,y-14],[x+4,y-24],[x+20,y-8],[x+26,y+14],[x+14,y+4],[x,y]],12)}];
/* thieves and visitors */
ART.gull=[82,84,p=>{p.l('#f2a02c',[[34,66],[32,82]],4);p.l('#f2a02c',[[48,66],[50,82]],4);p.b('#fbf7ee',[[14,56],[16,38],[30,22],[34,10],[50,10],[54,28],[72,44],[82,58],[54,72],[28,70]],20);p.b('#aeb8c4',[[40,42],[62,42],[82,58],[56,64],[38,56]],10);p.b('#f2b632',[[34,20],[14,24],[18,31],[36,30]],5);p.e('#e2492f',20,28,2.6)},{eyes:[[40,18,4.4]]}];
ART.octo=[64,150,p=>{p.b('#c8568a',[[14,150],[12,90],[20,44],[8,18],[24,2],[44,8],[42,26],[32,30],[44,60],[50,100],[54,150]],18);for(const[x,y]of[[26,14],[30,48],[32,72],[33,96],[33,120]])p.e('#f3b0cc',x,y,5.4,4.6,4)}];
ART.cat=[92,66,p=>{p.l('#ee9a3e',[[78,52],[92,40],[84,18]],8);p.b('#ee9a3e',[[14,60],[18,36],[50,28],[80,36],[84,62],[50,66]],20);p.b('#ee9a3e',[[6,26],[4,2],[18,10],[34,10],[46,2],[46,26],[38,42],[14,42]],14);p.b('#fff1dc',[[16,30],[26,26],[36,30],[32,40],[20,40]],6);p.e('#e2607a',26,29,3,2.4,2);for(const x of [50,62])p.l('#c96f1e',[[x,34],[x+2,46]],4)},{eyes:[[17,20,3.6],[34,20,3.6]]}];
ART.wasp=[50,42,p=>{p.e('#dff2f8',22,10,13,8,5,-.5,{h:.4});p.e('#dff2f8',34,9,12,7,5,.4,{h:.4});p.e('#ffcf2e',26,26,18,12,11);p.l(INK,[[24,15],[22,37]],4.4);p.l(INK,[[33,17],[32,36]],4.4);p.e(INK,10,24,8,8,7);p.b(INK,[[42,22],[50,27],[42,31]],3)}];
ART.hand=[84,66,p=>{p.r('#7a4b9a',44,18,46,40,8,12);p.b('#f0cfa8',[[48,20],[24,14],[4,22],[6,30],[22,30],[4,38],[8,48],[26,44],[20,56],[50,58]],11);p.r('#fff6ea',40,16,10,44,4,5)}];
ART.bow=[190,140,p=>{p.b('#c8462e',[[95,2],[120,40],[150,140],[40,140],[70,40]],20);p.b('#e8b672',[[95,18],[113,52],[134,142],[56,142],[77,52]],9);for(const x of [78,95,112])p.l('#c58f4c',[[95+(x-95)*.4,50],[x,142]],2.4);p.l('#8a5a34',[[95,34],[95,2]],5);p.e('#ffd35c',95,10,8)},{}];
ART.card=[60,76,p=>{p.r('#fffaf0',3,3,54,70,8,5,{h:.4})},{ay:.5}];ART.shell=[34,32,p=>{p.b('#f9b8a0',[[2,18],[6,4],[17,0],[28,4],[32,18],[21,30],[13,30]],10);for(const x of [8,17,26])p.l('#e8896c',[[17,28],[x,8]],2)},{ay:.5}];
ART.drop=[24,30,p=>p.b('#5ab4e0',[[12,0],[22,18],[12,30],[2,18]],8),{ay:.5}];ART.note=[34,42,p=>{p.l('#ffd35c',[[14,32],[14,6],[28,2],[30,12]],5);p.e('#ffd35c',10,33,8,6,5)},{ay:.5}];ART.foot=[60,44,p=>{p.b('#d8d2c8',[[2,42],[6,20],[30,12],[54,20],[58,42]],10)}];
ART.duckg=[40,36,p=>{p.b('#ffd23f',[[2,22],[14,18],[36,14],[38,24],[28,35],[10,35]],10);p.e('#ffd23f',13,12,10,10,9);p.b('#f28a2c',[[4,13],[-3,17],[6,19]],3);p.e(INK,12,10,1.8)}];
ART.cloud=[180,70,p=>{p.f('#ffffff',c=>{for(const[x,y,r]of[[40,44,24],[76,30,28],[116,34,26],[146,48,20],[90,50,26]]){c.moveTo(x+r,y);c.ellipse(x,y,r,r*.82,0,0,TAU)}},15)},{ay:.5}];ART.sun=[90,90,p=>{for(let i=0;i<10;i++){const a=i*TAU/10;p.l('#ffc93c',[[45+Math.cos(a)*30,45+Math.sin(a)*30],[45+Math.cos(a)*40,45+Math.sin(a)*40]],8)}p.e('#ffd95c',45,45,27,27,20)},{ay:.5}];ART.moon=[80,80,p=>{p.b('#fff1c8',[[46,2],[74,20],[76,56],[48,78],[16,72],[2,50],[26,58],[48,40],[50,18]],16)},{ay:.5}];
const hill=(c,d)=>[360,110,p=>{p.b(d,[[0,112],[20,60],[80,30],[140,60],[200,20],[280,50],[340,40],[362,112]],24);p.b(c,[[30,112],[70,66],[130,80],[190,54],[250,84],[320,70],[352,112]],18)}];
/* sprites are pressed when first asked for, or a few at a time before a trip */
const SPR=new Map();const spr=(k)=>{let s=SPR.get(k);if(!s){const a=ART[k];s=clay(a[0],a[1],a[2],a[3]);s.ax=.5;s.ay=a[3]?.ay??1;s.eyes=a[3]?.eyes;SPR.set(k,s)}return s};
const queue=[];const soon=L=>{for(const k of L)if(!SPR.has(k)&&!queue.includes(k)&&ART[k])queue.push(k)};const press1=()=>{const t=performance.now();while(queue.length&&performance.now()-t<5){spr(queue.shift())}};
/* ---- sound: all of it made here ---- */
let AC=null,mute=false,MG=null,SG=null,NB=null,HO=null;
const wake=()=>{if(mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.connect(AC.destination);MG=AC.createGain();MG.gain.value=.5;MG.connect(c);SG=AC.createGain();SG.gain.value=.8;SG.connect(c);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0),r=rngOf(3);for(let i=0;i<d.length;i++)d[i]=r()*2-1}if(AC.state!=='running'&&live)AC.resume().catch(()=>{})}catch(e){AC=null}};
const can=()=>AC&&!mute&&AC.state==='running';
const tone=(f,len,vol=.2,o={})=>{if(!can())return;const t=(o.t??AC.currentTime)+(o.at||0),a=AC.createOscillator(),v=AC.createGain();a.type=o.w||'sine';a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.tl||len));v.gain.setValueAtTime(0.0001,t);v.gain.linearRampToValueAtTime(vol,t+(o.a||.004));v.gain.exponentialRampToValueAtTime(.0006,t+len);a.connect(v);v.connect(o.m?MG:SG);a.start(t);a.stop(t+len+.03)};
const hiss=(len,vol=.2,o={})=>{if(!can())return;const t=AC.currentTime+(o.at||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();s.buffer=NB;s.loop=true;f.type=o.f||'bandpass';f.frequency.setValueAtTime(o.hz||900,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+len);f.Q.value=o.q||1;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+(o.a||.01));v.gain.exponentialRampToValueAtTime(.0006,t+len);s.connect(f);f.connect(v);v.connect(SG);s.start(t,R1()*.5);s.stop(t+len+.03)};
/* sounds that last as long as the claw holds on */
const LOOPS={};const loop=(k,on,mk)=>{const l=LOOPS[k];if(on&&!l&&can()){LOOPS[k]=mk()}else if(l&&(!on||!can())){delete LOOPS[k];try{l.g.gain.cancelScheduledValues(AC.currentTime);l.g.gain.setTargetAtTime(0,AC.currentTime,.03);l.n.forEach(n=>n.stop(AC.currentTime+.2))}catch(e){}}return LOOPS[k]};
const osc=(fs,w,vol,lfo)=>()=>{const g=AC.createGain();g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(vol,AC.currentTime+.03);g.connect(SG);const n=fs.map(f=>{const o=AC.createOscillator();o.type=w;o.frequency.value=f;o.connect(g);o.start();return o});if(lfo){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=lfo[0];lg.gain.value=lfo[1];l.connect(lg);n.forEach(o=>lg.connect(o.frequency));l.start();n.push(l)}return{g,n}};
const air=(hz,q,vol)=>()=>{const g=AC.createGain(),s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=NB;s.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(vol,AC.currentTime+.08);s.connect(f);f.connect(g);g.connect(SG);s.start();return{g,n:[s],f}};
const hums=S=>{const on=S&&S.ph==='go'&&!stopped();loop('horn',on&&S.on.horn,osc([233,294,349],'sawtooth',.07));loop('pump',on&&S.on.pump,air(420,2,.35));loop('heater',on&&S.on.heater,air(700,.7,.16));const w=on&&S.wasp&&S.wasp.st!=='jam'&&!(S.wasp.st==='out'&&S.wasp.t>1);const l=loop('wasp',w,osc([196,201],'sawtooth',.022,[9,14]));if(l)l.n[0].frequency.value=S.wasp.st==='aim'?262:196;loop('ring',on&&S.phone&&S.phone.st==='ring'&&(clock*2.2)%2<1.1,osc([880,1108],'triangle',.05,[24,60]));loop('wind',on&&Math.abs(S.wind)>.1,air(520,1.4,.13));loop('sea',!!S&&!stopped(),air(260,.6,.05))};
const SND={
 grab:()=>{tone(210,.07,.16,{to:120,w:'triangle'});hiss(.05,.12,{hz:1800})},drop:()=>tone(150,.06,.09,{to:100,w:'triangle'}),tap:()=>tone(520,.05,.08,{w:'triangle',to:420}),
 buoy:n=>{const s=[0,2,4,7,9,12,14,16,19,21,24],f=523*Math.pow(2,s[Math.min(n-1,10)]/12);tone(f,.4,.16);tone(f*2.01,.25,.06);tone(f*3,.1,.03)},box:()=>{hiss(.12,.16,{hz:600});[0,4,7,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),.22,.12,{at:.05+i*.06,w:'triangle'}))},
 bump:()=>{tone(95,.4,.5,{to:38});hiss(.3,.4,{hz:300,to:120});tone(180,.12,.14,{w:'square',to:70})},scrape:()=>hiss(.5,.25,{hz:500,to:260,q:3}),edge:()=>hiss(.3,.1,{hz:300}),knock:()=>{tone(150,.2,.3,{to:70});tone(300,.08,.1,{w:'square'})},
 quack:()=>{for(let i=0;i<4;i++)tone(430-i*20,.1,.1,{at:i*.11,w:'sawtooth',to:290})},moved:()=>{for(let i=0;i<2;i++)tone(480,.09,.07,{at:.05+i*.12,w:'sawtooth',to:340})},squeak:()=>{tone(700,.1,.14,{to:1300});tone(1300,.12,.12,{at:.1,to:720})},
 spill:()=>{hiss(.18,.35,{hz:3200});tone(1900,.1,.1,{w:'square',to:900});tone(1400,.14,.08,{at:.06,w:'square',to:600});hiss(.5,.14,{hz:700,at:.1})},soft:()=>tone(120,.2,.2,{to:80}),clunk:()=>{tone(620,.09,.1,{w:'triangle',to:420});hiss(.04,.12,{hz:2400})},cakefall:()=>{for(let i=0;i<3;i++)hiss(.22,.3,{at:i*.13,hz:380,to:160});tone(130,.3,.25,{at:.2,to:60})},
 sting:()=>{tone(900,.2,.2,{w:'sawtooth',to:180});hiss(.1,.2,{hz:3000})},shoo:()=>hiss(.22,.2,{hz:900,to:2400}),swat:()=>{hiss(.09,.45,{hz:1500});tone(180,.08,.2,{to:90})},aim:()=>{tone(330,.12,.09,{w:'square'});tone(330,.12,.09,{w:'square',at:.18})},jam:()=>{hiss(.2,.12,{hz:400,to:200});[7,4,0].forEach((s,i)=>tone(330*Math.pow(2,s/12),.18,.09,{at:i*.09}))},
 wedge:()=>{tone(240,.12,.2,{w:'triangle',to:150});hiss(.15,.2,{hz:500});tone(660,.2,.08,{at:.1})},pop:()=>tone(260,.1,.2,{to:720}),wipe:()=>hiss(.12,.1,{hz:2400,q:4,to:3200}),splash:()=>{hiss(.5,.35,{hz:900,to:300});hiss(.3,.18,{hz:2600,at:.05})},swell:()=>hiss(1.4,.16,{hz:220,to:700,a:.9}),wave:()=>hiss(2.4,.22,{hz:120,to:500,a:1.6}),crash:()=>{hiss(.9,.4,{hz:500,to:160});tone(70,.5,.3,{to:40})},
 wasp:()=>tone(240,.3,.05,{w:'sawtooth',to:200}),gull:()=>{tone(1100,.18,.1,{to:760,w:'triangle'});tone(1050,.22,.1,{at:.24,to:640,w:'triangle'})},octo:()=>{tone(140,.5,.16,{to:260});tone(210,.4,.1,{at:.2,to:120})},cat:()=>{tone(520,.35,.1,{w:'triangle',to:700,tl:.15})},purr:()=>{for(let i=0;i<9;i++)tone(70,.05,.22,{at:i*.06,w:'triangle'})},stole:()=>{tone(500,.12,.12,{w:'square',to:300});tone(320,.2,.12,{at:.12,w:'square',to:180})},give:()=>[0,5,9].forEach((s,i)=>tone(440*Math.pow(2,s/12),.18,.1,{at:i*.08})),gift:()=>SND.box(),
 leak:()=>{for(let i=0;i<5;i++)tone(900+i*70,.07,.1,{at:i*.11,to:1500})},dry:()=>[0,7].forEach((s,i)=>tone(587*Math.pow(2,s/12),.2,.1,{at:i*.09})),gate:()=>{for(let i=0;i<8;i++)tone(120,.06,.16,{at:i*.2,w:'square',to:80})},through:()=>[0,4,7].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,.1,{at:i*.06})),gust:()=>hiss(1.8,.2,{hz:300,to:900,a:1.2}),ping:()=>{tone(587,1.3,.1);tone(880,1.1,.05,{at:.12})},fog:()=>tone(110,1.6,.12,{a:.5}),dark:()=>tone(147,1.8,.1,{a:.6,to:98}),
 note:(d,p)=>{const f=[196,220,262,294][((clock*1.2)|0)%4],v=cl(.13-d*.017,.02,.13);tone(f,.7,v,{w:'triangle',a:.08});tone(f*1.5,.6,v*.5,{a:.1})},hello:()=>{tone(700,.05,.12,{w:'square'});for(let i=0;i<9;i++)tone(300+R1()*220,.06,.05,{at:.25+i*.09,w:'sawtooth'})},hush:()=>hiss(.4,.1,{hz:4000}),bell:()=>{tone(1568,1.2,.16);tone(3140,.7,.06)},tink:()=>tone(1200,.1,.04),served:()=>[0,4,9].forEach((s,i)=>tone(587*Math.pow(2,s/12),.18,.11,{at:i*.07})),sigh:()=>tone(330,.5,.09,{to:220,w:'triangle'}),woke:()=>{tone(90,.8,.4,{w:'sawtooth',to:60});hiss(.6,.2,{hz:240})},horn2:()=>{tone(311,.35,.06,{w:'sawtooth'});tone(370,.35,.05,{w:'sawtooth'})},
 trick:()=>{[0,4,7,12,16].forEach((s,i)=>tone(523*Math.pow(2,s/12),.35,.12,{at:i*.07,w:'triangle'}));tone(2093,.6,.05,{at:.36})},ouch:()=>tone(800,.12,.14,{to:1200}),tight:()=>hiss(.25,.14,{hz:1400,to:3000}),mother:()=>[7,4,7].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,.1,{at:i*.1})),mate:()=>SND.wedge(),static:()=>hiss(.4,.12,{hz:2000,q:.5}),press:()=>tone(400,.05,.1,{w:'square'}),
 card:v=>{hiss(.05,.14,{hz:2000});tone(294*Math.pow(2,v/8),.25,.14,{w:'triangle'})},ribbon:i=>[0,4,7].forEach((s,j)=>tone(523*Math.pow(2,(s+i*3)/12),.4,.11,{at:j*.04})),win:()=>{const m=[0,0,7,7,9,9,7];[0,4,7,12,7,12,16].forEach((s,i)=>tone(392*Math.pow(2,s/12),.4,.14,{at:i*.11,w:'triangle'}));[0,4,7].forEach(s=>tone(784*Math.pow(2,s/12),1.2,.07,{at:.8}))},sink:()=>{for(let i=0;i<14;i++)tone(180+R1()*300,.14,.12,{at:i*.2+R1()*.1,to:500+R1()*400});[7,5,4,0].forEach((s,i)=>tone(262*Math.pow(2,s/12),.7,.12,{at:.3+i*.55,w:'triangle'}))},buy:()=>{tone(1318,.1,.1);tone(1760,.25,.1,{at:.08})},dock:()=>{tone(233,.7,.08,{w:'sawtooth'});tone(294,.7,.06,{w:'sawtooth'})},quietly:()=>{}
};
/* a small band: bass, squeezebox, and somebody whistling. Every crossing has its own tune and pace; danger adds the shaker */
const TUNES=[{b:104,m:0,s:3,p:[0,5,3,4],k:0},{b:88,m:0,s:3,p:[0,3,0,4],k:-3},{b:120,m:1,s:4,p:[0,6,5,4],k:2},{b:98,m:0,s:3,p:[0,4,5,3],k:5},{b:80,m:1,s:4,p:[0,5,2,6],k:-2},{b:66,m:1,s:3,p:[0,3,5,4],k:-5},{b:138,m:0,s:4,p:[0,3,4,0],k:0},{b:70,m:1,s:4,p:[0,5,3,4],k:-4}];
const SC=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10]];let mu={t:0,i:0,id:-1};
const music=()=>{if(!can()||!SCENE.cr&&SCENE.cr!==0)return;const T=TUNES[SCENE.cr],beat=60/T.b/2;if(mu.id!==SCENE.cr||mu.t<AC.currentTime-.3){mu={t:AC.currentTime+.12,i:0,id:SCENE.cr}}const quiet=scr!=='trip'?0.7:S&&S.sleep?.55:1,busy=scr==='trip'&&S&&(S.wasp||S.thief||S.water>.6||S.spray);
 while(mu.t<AC.currentTime+.22){const bar=T.s*2,i=mu.i%bar,n=Math.floor(mu.i/bar),deg=T.p[n%4],nt=(d,o=0)=>220*Math.pow(2,(T.k+SC[T.m][((d%7)+7)%7]+12*(Math.floor(d/7)+o))/12),t=mu.t,V=.17*quiet;
  if(i===0)tone(nt(deg,-1),beat*2.2,V*1.1,{t,w:'triangle',m:1});if(T.s===4&&i===4)tone(nt(deg+4,-1),beat*1.8,V*.9,{t,w:'triangle',m:1});if(i%2===0&&i>0)for(const d of [0,2,4])tone(nt(deg+d),beat*1.1,V*.26,{t,w:'sawtooth',m:1,a:.02});
  const r=rngOf(SCENE.cr*97+(n%8)*31+i*7+(n%16>11?5:0)),q=r();if((i%2===0?q<.72:q<.26)&&n%8!==7){const d=deg+[0,2,4,7,5,1][Math.floor(r()*6)];tone(nt(d,1),beat*(i%2?1:1.9),V*.62,{t,m:1,a:.02});tone(nt(d,1)*2,beat,V*.12,{t,m:1,a:.02})}
  if(busy){const at=t-AC.currentTime;hiss(.04,.05,{at:Math.max(0,at),hz:5200})}mu.t+=beat;mu.i++}};
/* ---- the window, the desk and the claw ---- */
const $=i=>document.getElementById(i),R1=Math.random;let cv,g,W=390,H=844,it=0,ib=0,DPR=1,LOW=0,calm=false,clock=0,S=null,scr='trip',m=null,live=true;
let Z=1,bot,A,SW,L,cx,wy0,wy,sy,R,wY,K,sw,sh,hz,yb,mirW,mirH,mirY;
/* the look of each crossing: sky, haze, two seas, two hills */
const PAL=[{s:'#7fc4ea',l:'#d9f0ee',a:'#2f97b8',b:'#49b3c9',h:'#7fb860',k:'#5a9a56',sun:1},{s:'#f2b98a',l:'#ffe2b8',a:'#4a8f7c',b:'#62a88f',h:'#c88a5c',k:'#a56a48',sun:1},{s:'#9db4cc',l:'#dbe2e6',a:'#46708c',b:'#5e8aa4',h:'#8a9a78',k:'#6c7f66'},{s:'#f3a9bf',l:'#ffe0d8',a:'#4a86b8',b:'#6aa0cc',h:'#d98fa8',k:'#b06f92',sun:1},{s:'#b9dcee',l:'#f2f9fb',a:'#3f7f9e',b:'#6fb0c6',h:'#f2f8fb',k:'#bcd8e6',sun:1},{s:'#a8b4b0',l:'#d5dcd4',a:'#5a7a78',b:'#6e908c',h:'#8f9f98',k:'#7a8a86'},{s:'#5fa8e8',l:'#fff0c8',a:'#1f7fae',b:'#36a0c8',h:'#e8b45a',k:'#c98a3c',sun:1},{s:'#232a5a',l:'#4a4a86',a:'#1f2f60',b:'#2c4078',h:'#2c2f5c',k:'#20234a',moon:1}];
const SCENE={cr:0};const BK={};
const size=()=>{W=Page.innerWidth;H=Page.innerHeight;const c=getComputedStyle($('probe'));it=parseFloat(c.paddingTop)||0;ib=parseFloat(c.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1)*(LOW?LOW===1?.75:.55:1);if(DPR<1&&!LOW)DPR=1;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 const wide_=W>H*1.15;Z=wide_&&H>900?1.25:1;bot=H-ib-46-(wide_&&ib<60?H*.085:0);A=bot-it;SW=Math.min(W,Math.max(390,Math.min(1300,A*1.05)));L=(W-SW)/2;cx=W/2;wy0=it+4;K=cl(Math.min(SW/390,A/620),.7,2);R=Math.min(SW*.275,A*.2,240);wy=it+Math.min(A*.54,A-R*2-58*K);sy=wy+26*K;wY=bot-R-2-Math.max(0,(bot-sy-24*K-R*2)*.42);sw=Math.min(112*K,SW/2-R*.86-3);sh=Math.min(R*.98,sw*1.12);hz=wy0+(wy-wy0)*.4;yb=wy+(wy-wy0)*.1;mirH=cl(A*.1,44,A>900&&W>900?96:74);mirW=Math.min(SW-138,W>900?430:340);mirY=it+8;
 BK.key='';document.documentElement.style.setProperty('--it',it+'px');document.documentElement.style.setProperty('--ib',ib+'px');document.documentElement.style.setProperty('--z',Z);document.documentElement.style.setProperty('--half',W/2+'px')};
/* the room is pressed once for each size, the outside once for each crossing */
const room=()=>{const k=W+'x'+H+'x'+ib+'x'+it;if(BK.key===k)return;BK.key=k;const s=W*H>5e5?.75:1,x0=0+9,x1=0+W-9;
 BK.room=clay(W,H,p=>{const w='#4f9a92',w2='#3f827c';p.r('#a85f38',0-6,wy+2,W+12,H-wy+20,4,8,{h:.5});
  p.f(w2,c=>{c.rect(0-12,-12,W+24,wy+16);rr(c,x0,wy0+4,x1-x0,wy-wy0-4,24)},9,{h:.7,rule:1});p.f('#f2dfb4',c=>{c.lineWidth=9;rr(c,x0-1,wy0+3,x1-x0+2,wy-wy0-2,25);c.stroke()},7,{line:1});
  /* the desk */
  const dy=sy+13*K;for(let i=0;i<4;i++)p.r(i%2?'#b56a3e':'#c17646',0-4,dy+i*(bot-dy+30)/4,W+8,(bot-dy+30)/4-1,5,7,{h:.4});p.r('#5a3548',0-10,bot+22,W+20,H-bot+30,4,8,{h:.5});
  /* a wide wheelhouse has a chart on one wall, and rope and boots by the other */
  if(L>120){const u=Math.min(L*.72,(bot-dy)*.62),q=u/100,X=L*.46,Y=dy+(bot-dy)*.47;p.r('#f6e6c4',X-50*q,Y-37*q,100*q,74*q,5*q,4,{h:.5});p.b('#7fb860',[[X-44*q,Y-30*q],[X-12*q,Y-31*q],[X-20*q,Y-12*q],[X-42*q,Y-6*q]].map(v=>v),5,{h:.5});p.b('#7fb860',[[X+14*q,Y+30*q],[X+20*q,Y+10*q],[X+44*q,Y+4*q],[X+44*q,Y+31*q]],5,{h:.5});for(let i=0;i<6;i++){const v=i/5;p.e('#e2492f',X+(-20+v*34)*q,Y+(-8+v*14+Math.sin(v*6)*7)*q,2.3*q)}p.l('#e2492f',[[X+22*q,Y+15*q],[X+31*q,Y+24*q]],3.4*q);p.l('#e2492f',[[X+31*q,Y+15*q],[X+22*q,Y+24*q]],3.4*q);p.e('#4a8fb8',X+27*q,Y-19*q,9*q,9*q,3,0,{h:.4});p.l('#fffaf0',[[X+27*q,Y-26*q],[X+27*q,Y-12*q]],2*q);p.l('#fffaf0',[[X+20*q,Y-19*q],[X+34*q,Y-19*q]],2*q);for(const a of [-1,1])for(const b of [-1,1])p.e('#e9b83c',X+a*45*q,Y+b*32*q,3*q);
   const Z=W-L*.46;p.r('#8a5230',Z-44*q,Y-34*q,88*q,10*q,4*q,4);for(const a of [-26,24])p.e('#e9b83c',Z+a*q,Y-26*q,5*q);for(let i=4;i>=0;i--)p.f(i%2?'#e8cf9a':'#d9b878',c=>{c.lineWidth=5.6*q;c.ellipse(Z-26*q,Y+(2+i*.5)*q,(9+i*3.4)*q,(17+i*3.6)*q,0,0,TAU);c.stroke()},4,{line:1});
   p.b('#ffcf3a',[[Z+10*q,Y-22*q],[Z+38*q,Y-22*q],[Z+44*q,Y+4*q],[Z+46*q,Y+36*q],[Z+4*q,Y+36*q],[Z+6*q,Y+4*q]],9);p.l('#d9a01e',[[Z+25*q,Y-14*q],[Z+25*q,Y+33*q]],2.6*q);for(const b of [-4,10,24])p.e('#7a4a2c',Z+29*q,Y+b*q,2.4*q)}
  p.r('#e2b26e',0-8,sy-7*K,W+16,15*K,6,8);p.r('#c98f4e',0-8,sy+7*K,W+16,15*K,5,6);p.r('#6d4228',0+20,sy+12*K,W-40,5*K,2.5,3,{dig:1,h:.5})},{s,tex:1.3});
 BK.mir=clay(mirW+16,mirH+14,p=>{p.r(BRASS,2,2,mirW+12,mirH+10,18,9);p.r('#cfe4e8',9,9,mirW-2,mirH-4,13,4,{dig:1,h:.4})},{});
 /* salt and frost on the glass */
 const gw=90,gh=wy-wy0;BK.salt=[0,1,2].map(i=>{const c=mkc(gw*1.6,gh),q=c.getContext('2d'),r=rngOf(9+i);for(let j=0;j<34;j++){const x=r()*gw*1.6,y=gh*.1+r()*gh*.85,d=5+r()*17,e=Math.max(0,1-Math.abs(x/(gw*1.6)-.5)*2)*.7+.2,gr=q.createRadialGradient(x,y,0,x,y,d);gr.addColorStop(0,`rgba(236,244,244,${e})`);gr.addColorStop(.75,`rgba(214,230,232,${e*.8})`);gr.addColorStop(1,'rgba(214,230,232,0)');q.fillStyle=gr;q.fillRect(x-d,y-d,d*2,d*2)}for(let j=0;j<7;j++){const x=gw*(.4+r()*.8),y=gh*.3+r()*gh*.4;q.strokeStyle='rgba(225,238,240,.55)';q.lineWidth=3+r()*4;q.lineCap='round';q.beginPath();q.moveTo(x,y);q.lineTo(x+r()*4-2,y+20+r()*50);q.stroke()}return c});
 BK.ice=[0,1].map(i=>{const c=mkc(gw*1.6,gh),q=c.getContext('2d'),r=rngOf(29+i);q.fillStyle='rgba(240,250,255,.5)';const gr=q.createLinearGradient(0,0,gw*1.6,0);gr.addColorStop(0,'rgba(236,248,255,0)');gr.addColorStop(.5,'rgba(236,248,255,.8)');gr.addColorStop(1,'rgba(236,248,255,0)');q.fillStyle=gr;q.fillRect(0,0,gw*1.6,gh);q.lineCap='round';for(let j=0;j<9;j++){let x=gw*(.35+r()*.9),y=r()*gh,a=r()*TAU;for(let n=0;n<9;n++){const nx=x+Math.cos(a)*11,ny=y+Math.sin(a)*11;q.strokeStyle='rgba(255,255,255,.75)';q.lineWidth=2.2;q.beginPath();q.moveTo(x,y);q.lineTo(nx,ny);for(const o of [-1,1]){q.moveTo(x,y);q.lineTo(x+Math.cos(a+o)*7,y+Math.sin(a+o)*7)}q.stroke();x=nx;y=ny;a+=(r()-.5)*.5}}return c})};
const SEAW=1000,outside=()=>{const k=SCENE.cr+BK.key+(SCENE.warm||'');if(BK.out===k)return;BK.out=k;const P=SCENE.p=PAL[SCENE.cr];BK.sky=clay(W,wy-wy0+10,p=>p.f(P.s,c=>c.rect(-30,-30,W+60,wy-wy0+80),10,{h:.2}),{s:.6,tex:1.6});const q=BK.sky.getContext('2d');q.setTransform(1,0,0,1,0,0);const gr=q.createLinearGradient(0,0,0,BK.sky.height*.45);gr.addColorStop(0,P.l+'00');gr.addColorStop(1,P.l+'ee');q.fillStyle=gr;q.fillRect(0,0,BK.sky.width,BK.sky.height);
 const FADE=120,strip=(c,o)=>{const big=clay(SEAW+FADE,96,p=>{p.f(c,g=>{g.moveTo(-60,140);g.lineTo(-60,20);for(let x=-60;x<SEAW+FADE+60;x+=4)g.lineTo(x,20+Math.sin((x+o)/SEAW*TAU*9)*8+Math.sin((x+o)/SEAW*TAU*4+1)*5);g.lineTo(SEAW+FADE+60,140)},16,{h:.55});p.f(mix(c,'#ffffff',.3),g=>{g.lineWidth=5;for(let x=-60;x<SEAW+FADE+60;x+=4){const y=21+Math.sin((x+o)/SEAW*TAU*9)*8+Math.sin((x+o)/SEAW*TAU*4+1)*5;x<-56?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()},4,{line:1,h:.5})},{s:1,seed:o,tex:1.2});
  /* the end runs into the beginning, so two lengths can lie side by side without a seam */
  const out=mkc(SEAW,96),q=out.getContext('2d');q.drawImage(big,-30,0);q.globalCompositeOperation='destination-out';const f=q.createLinearGradient(0,0,60,0);f.addColorStop(0,'#000');f.addColorStop(1,'#0000');q.fillStyle=f;q.fillRect(0,0,60,96);q.globalCompositeOperation='destination-over';q.drawImage(big,SEAW+30,0,60,96,0,0,60,96);return out};
 BK.sea=[strip(P.a,0),strip(P.b,300),strip(mix(P.a,P.b,.5),620)];const h=hill(P.h,P.k);BK.hill=clay(h[0],h[1],h[2],{s:1})};
/* where things in the world land on the glass */
const pOf=d=>1/(1+Math.max(-.55,d)*.9),Xw=(x,p)=>cx+(x-CAM)*SW*.62*p,Yw=p=>hz+(yb-hz)*p;let CAM=0,HEEL=0;
const put=(k,x,y,w,o={})=>{const s=spr(k),h=w*s.h/s.w;g.save();g.translate(x,y);if(o.a)g.rotate(o.a);if(o.sx||o.sy)g.scale(o.sx||1,o.sy||1);if(o.al!=null)g.globalAlpha*=o.al;g.drawImage(s,-w*s.ax,-h*s.ay,w,h);if(s.eyes&&!o.blind)for(const e of s.eyes)eye(-w*s.ax+e[0]*w/s.w,-h*s.ay+e[1]*w/s.w,e[2]*w/s.w,o.lx||0,o.ly||0,o.bl,o.white);g.restore()};
const eye=(x,y,r,lx=0,ly=0,shut=0,wh)=>{if(shut){g.strokeStyle=INK;g.lineWidth=Math.max(1.2,r*.45);g.lineCap='round';g.beginPath();g.arc(x,y-r*.3,r*.9,.3,Math.PI-.3);g.stroke();return}g.fillStyle='#fffaf0';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle=INK;g.beginPath();g.arc(x+lx*r*.4,y+ly*r*.4,r*.56,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+lx*r*.4-r*.18,y+ly*r*.4-r*.2,r*.17,0,TAU);g.fill()};
const blinkOf=i=>((clock+i*1.37)%4.1)<.13;
/* somebody, from the chest up. mood: -1 cross, 0, 1 happy, 2 thrilled */
const who=(id,x,y,w,o={})=>{const s=spr('p_'+id),k=w/s.w,h=w*s.h/s.w,mood=o.mood||0,hop=o.hop?Math.abs(Math.sin(clock*7+(o.i||0)))*5*k:0;g.save();g.translate(x,y-hop);g.rotate(o.a||0);g.scale(1+(o.sq||0),1-(o.sq||0));g.drawImage(s,-w/2,-h,w,h);const shut=o.shut||blinkOf(o.i||0);for(const e of EYES[id]){const ex=-w/2+e[0]*k,ey=-h+e[1]*k,r=e[2]*k*1.05;if(shut){g.fillStyle=id==='boo'?'#cfdde4':mix(ART_COL[id]||'#c9a98a','#000000',.12);g.beginPath();g.ellipse(ex,ey,r*1.25,r*1.3,0,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=Math.max(1.3,r*.35);g.beginPath();g.arc(ex,ey-r*.2,r*.8,.35,Math.PI-.35);g.stroke()}else{g.fillStyle=INK;const px=ex+(o.lx||0)*r*.45,py=ey+(o.ly||0)*r*.45;g.beginPath();g.arc(px,py,r*.62,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-r*.2,py-r*.22,r*.2,0,TAU);g.fill();if(mood<0){g.strokeStyle=INK;g.lineWidth=Math.max(1.6,r*.45);g.lineCap='round';const d=e[0]<42?1:-1;g.beginPath();g.moveTo(ex-r*1.2,ey-r*(1.5-.5*-d));g.lineTo(ex+r*1.2,ey-r*(1.5+.5*-d));g.stroke()}else if(mood>1){g.strokeStyle=INK;g.lineWidth=Math.max(1.4,r*.35);g.lineCap='round';g.beginPath();g.arc(ex,ey-r*1.1,r,Math.PI*1.15,Math.PI*1.85);g.stroke()}}}g.restore()};
const ART_COL={quill:'#f7efe2',dot:'#ffd23f',walt:'#a5755c',nan:'#c9b06a',bea:'#8a5a3a',bolt:'#9a6a3c',pim:'#b9b3bd',wool:'#efe6d6',zip:'#8fb04e',post:'#f5f1ea',vera:'#fffaf2',gus:'#d9d2c6',hum:'#5fa84e',doz:'#6d5a7a',ollie:'#e8c48c',hen:'#f3e3cf',spike:'#caa27c',inka:'#e0709a',boo:'#e8f0f4',kit:'#ee9a3e'};
const txt=(s,x,y,z,c,o={})=>{g.font=`${o.b||900} ${z}px ${FONT}`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.o){g.lineJoin='round';g.strokeStyle=o.o;g.lineWidth=o.ow||z*.24;g.strokeText(s,x,y,o.mw)}g.fillStyle=c;o.mw?g.fillText(s,x,y,o.mw):g.fillText(s,x,y)};const FONT='ui-rounded,"Arial Rounded MT Bold","Varela Round","Trebuchet MS",system-ui,sans-serif';
/* little things that fly about */
const FX=[];const fx=o=>{/* two numbers at one place stand one above the other */if(o.k==='txt')for(const f of FX)if(f.k==='txt'&&f.t<.5&&Math.abs(f.x-o.x)<44&&Math.abs(f.y-o.y)<(f.z+(o.z||16))*.6)o.y=f.y-(f.z+(o.z||16))*.62;if(FX.length<90)FX.push({t:0,l:.8,vx:0,vy:0,gy:0,r:0,vr:0,z:16,...o})};const drawFx=dt=>{for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>f.l){FX.splice(i,1);continue}f.vy+=f.gy*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;const u=f.t/f.l,al=Math.min(1,(1-u)*3);g.save();g.globalAlpha=al;if(f.k==='txt')txt(f.s,f.x,f.y,f.z*(1+Math.max(0,.18-f.t)*3),f.c||'#fff6dc',{o:INK});else if(f.k==='ring'){g.strokeStyle=f.c||'#fff6dc';g.lineWidth=f.z*.2*(1-u)+1;g.beginPath();g.arc(f.x,f.y,f.z*(.4+u*1.6),0,TAU);g.stroke()}else if(f.k==='dot'){g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.z*(1-u*.6),0,TAU);g.fill()}else put(f.k,f.x,f.y,f.z,{a:f.r});g.restore()}};
const burst=(x,y,n,c,v=150)=>{if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=R1()*TAU,q=v*(.4+R1()*.7);fx({k:'dot',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-60,gy:420,c:Array.isArray(c)?c[i%c.length]:c,z:3+R1()*4,l:.5+R1()*.4})}};
/* the desk's own places */
const slotAt=i=>[i%2?L+SW-sw/2-4:L+sw/2+4,wY-R*.51+(i>1?R*1.02:0)],xSill=x=>22+x*(W-44),heldY=()=>sy-16*K;
const wide=id=>({teapot:62,sandwich:54,jam:40,paper:58,fish:62,cactus:46,mat:104,magnet:46,cosy:54,glow:42,squeak:50,tin:60,brolly:58,brick:62,cake:66,slice:52,phone:58}[id]||50)*K;
let vis={x:0,w:0,heel:0,shake:0,claw:{x:200,y:700,g:0,sq:0,to:null},wh:0,arrive:0,wipe:0,note:[],q:null,card:0,num:0};
const world=dt=>{const P=SCENE.p,s=S,x0=0+9,x1=0+W-9,dist=s?s.dist:SCENE.d||0;CAM=s?s.x:0;HEEL=(s?s.heel:Math.sin(clock*.8)*.03)*(calm?.08:.2)*Math.min(1,W/W*1.25);
 g.save();g.beginPath();rr(g,x0,wy0+4,x1-x0,wy-wy0-4,24);g.clip();g.fillStyle=P.a;g.fillRect(0,wy0,W,wy-wy0+10);g.save();g.translate(cx,hz+60);g.rotate(-HEEL);g.scale(1.1,1.1);g.translate(-cx,-hz-60);
 g.drawImage(BK.sky,0-20,wy0-14,W+40,wy-wy0+10);const par=CAM*SW*.03;
 if(P.sun)put('sun',cx+W*.27-par,wy0+(hz-wy0)*.62,58*K,{a:clock*.05});if(P.moon){put('moon',cx+W*.26-par,wy0+(hz-wy0)*.62,50*K);g.fillStyle='#fff6d8';for(let i=0;i<26;i++){const x=0+((i*.618)%1)*W,y=wy0+((i*.377+i*i*.013)%1)*(hz-wy0);g.globalAlpha=.4+.5*Math.abs(Math.sin(clock*.7+i));g.beginPath();g.arc(x-par,y,1+(i%3)*.5,0,TAU);g.fill()}g.globalAlpha=1}
 for(let i=0;i<3;i++){const x=((i*.37+clock*.004*(i+1)+.1)%1.3-.15)*W+0;put('cloud',x-par,wy0+(hz-wy0)*(.3+i*.2),(120-i*26)*K,{al:P.moon?.25:.95})}
 const hw=W*.8,hb=Yw(.112)+6;g.drawImage(BK.hill,cx-W*.72-par*2,hb-SW*.168,hw,SW*.192);g.save();g.translate(cx+W*.75-par*2,0);g.scale(-1,1);g.drawImage(BK.hill,0,hb-SW*.128,hw,SW*.152);g.restore();
 /* sights, for the quiet trips */
 if(s&&s.see){const q=s.see,u=q.t/11,x=cx+(u*1.7-.85)*W*(q.k%2?-1:1),up=Math.min(1,q.t,11-q.t);if(q.k===1)put('s1',x,hz-20*K-Math.sin(clock)*5,62*K);else put('s'+q.k,x,hb+4+(1-up)*50+Math.sin(clock*1.3)*3,[150,60,64,130,110][q.k]*K,{sx:q.k%2?-1:1,lx:-.3});if(q.k===0&&(q.t%2.4)<.5&&!calm)fx({k:'drop',x:x-40*K,y:hz-40*K,vx:(R1()-.5)*60,vy:-90,gy:260,z:9,l:.8})}
 /* the sea, from far to near, with everything between its rolls */
 const step_=.52,off=((dist%step_)+step_)%step_,row=Math.floor(dist/step_),obs=s?s.ob.filter(o=>{const d=o.z-dist;return d<LOOK+.4&&d>-.42&&o.hit!==3&&!(o.hit===1&&(o.k==='buoy'||o.k==='box'))}):[];let oi=obs.length-1;const riv=s&&s.rival?s.rival:null;let rd=riv?riv.d-dist:99,rdone=!(rd<LOOK+3&&rd>-.35);
 for(let i=16;i>=-1;i--){const d=i*step_+(step_-off)-.1,p=pOf(d);while(oi>=0&&obs[oi].z-dist>d){thing(obs[oi],dist);oi--}if(!rdone&&rd>d){rdone=true;rivalAt(rd,riv)}
  const n=((row+i+1)%3+3)%3,k=Math.max(p*1.15,.14),w=Math.max(SEAW*k*1.1,SW*1.4),h=96*k*K*1.25+4,y=Yw(p)-h*.2+Math.sin(clock*1.6+(row+i+1)*1.9)*3.2*p;const sx=((row+i+1)*137%200-100)*p-CAM*SW*.62*p;if(W<SW*1.05)g.drawImage(BK.sea[n],cx-w/2+cl(sx,-(w-SW*1.05)/2,(w-SW*1.05)/2),y,w,h);else{/* a wide window takes several lengths of the same roll */let x=cx-w/2+sx;while(x>-W*.12)x-=w-1;for(;x<W*1.12;x+=w-1)g.drawImage(BK.sea[n],x,y,w,h)}}
 while(oi>=0){thing(obs[oi],dist);oi--}if(!rdone)rivalAt(rd,riv);
 const h0=Yw(.112)-4,hg=g.createLinearGradient(0,h0,0,hz+(wy-hz)*.5);hg.addColorStop(0,P.l+(P.moon?'66':'99'));hg.addColorStop(1,P.l+'00');g.fillStyle=hg;g.fillRect(0-40,h0,W+80,(wy-hz)*.5+hz-h0);
 if(s&&s.wave){const u=1-s.wave.t/2.6,p=pOf((1-u)*5),y=Yw(p),ww=Math.max(SEAW*Math.max(p,.42),W*1.05);g.save();g.globalAlpha=.95;g.translate(cx,y);g.scale(1.15,1.6+u);g.drawImage(BK.sea[1],-ww/2,-46*p-6,ww,96*Math.max(p,.3));g.restore()}
 g.restore();
 /* fog and dark lie over the water */
 if(s&&s.fog>.02){const v=cl(s.ping,0,1),y=Yw(pOf(s.hang.has('glass')||s.help.has('see')?3.2:2.3)),G=g.createLinearGradient(0,wy0,0,y+(wy-y)*.55),c='#d3d9d2',al=s.fog*(1-v*.5);G.addColorStop(0,c+hx2(al));G.addColorStop(cl((y-wy0)/(y+(wy-y)*.55-wy0),0,1)*.86,c+hx2(al*.97));G.addColorStop(1,c+'00');g.fillStyle=G;g.fillRect(0,wy0,W,wy-wy0);if(v>0)for(const o of obs){const d=o.z-dist;if(d>1.2&&!['buoy','box'].includes(o.k)){const p=pOf(d);g.save();g.globalAlpha=v*.8;g.strokeStyle='#4a5a66';g.lineWidth=2.6;g.beginPath();const w=o.w*SW*.7*p;g.ellipse(Xw(o.x,p),Yw(p)-w*.5,w,w*.9,0,0,TAU);g.stroke();g.restore()}}
  for(let i=0;i<4;i++){const x=0+((clock*.03*(i%2?1:-1)+i*.31)%1+1)%1*(W+200)-100;g.save();g.globalAlpha=s.fog*.4;put('cloud',x,hz+(wy-hz)*(.1+i*.17),210*K,{sy:.6});g.restore()}}
 if(s&&s.dark>.02){const mw=Math.round(160*W/SW),mo=(mw-160)/2,c=BK.dk&&BK.dk.width===mw?BK.dk:(BK.dk=mkc(mw,120)),q=c.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,mw,120);q.fillStyle=`rgba(12,14,40,${s.dark*.86})`;q.fillRect(0,0,mw,120);q.globalCompositeOperation='destination-out';const mc=mw/2,lx=mo+160*((xOfLamp(s)-L)/SW),hy=120*(hz-wy0)/(wy-wy0);if(s.slots.includes('lamp')){q.save();q.beginPath();q.moveTo(mc-8,124);q.lineTo(lx-30,hy-4);q.lineTo(lx+30,hy-4);q.lineTo(mc+8,124);q.closePath();const G=q.createLinearGradient(0,120,0,hy-8);G.addColorStop(0,'rgba(0,0,0,.95)');G.addColorStop(1,'rgba(0,0,0,.72)');q.fillStyle=G;q.filter='none';q.fill();const e=q.createRadialGradient(lx,hy+8,4,lx,hy+8,34);e.addColorStop(0,'rgba(0,0,0,.6)');e.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=e;q.fillRect(0,0,mw,120);q.restore()}const rad=48+(get(s,'glow')?30:0)+(s.hang.has('glass')?22:0),e=q.createRadialGradient(mc,130,8,mc,130,rad);e.addColorStop(0,'rgba(0,0,0,.95)');e.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=e;q.fillRect(0,0,mw,120);g.drawImage(c,0,wy0,W,wy-wy0+4);
  for(const o of obs)if(['rock','log','sing','boat','post'].includes(o.k)){const d=o.z-dist,p=pOf(d),v=sight(s,o);if(d<v+.6)continue;g.fillStyle='#ffe58a';/* far things in the dark keep a small shine, so nothing comes from nowhere */g.globalAlpha=.55;const x=Xw(o.x,p),y=Yw(p)-14*p;g.beginPath();g.arc(x-3,y,1.4,0,TAU);g.arc(x+3,y,1.4,0,TAU);g.fill();g.globalAlpha=1}}
 /* the bow */
 g.save();g.translate(cx,wy+30*K);g.rotate(HEEL*.7);put('bow',0,16*K,128*K,{sy:.86+Math.sin(clock*1.6)*.02});g.restore();
 /* on the glass */
 if(s){const cw=(W-18)/CELLS;for(let i=0;i<CELLS;i++){const x=x0+(i+.5)*cw;if(s.frost[i]>.03){g.globalAlpha=cl(s.frost[i]*1.15,0,1);g.drawImage(BK.ice[i%2],x-cw*1.15,wy0,cw*2.3,wy-wy0)}if(s.grime[i]>.03){g.globalAlpha=cl(s.grime[i],0,1);g.drawImage(BK.salt[i%3],x-cw*1.2,wy0,cw*2.4,wy-wy0)}}g.globalAlpha=1;
  if(s.slots.includes('wiper')){const v=s.val.wiper,bx=x0+14+v*(W-46),tx=mixn(bx,cx,.35);vis.wipe+=(Math.abs(v-(vis.wv??v))*30-vis.wipe)*.3;vis.wv=v;g.lineCap='round';g.strokeStyle='#2f2434';g.lineWidth=5*K;g.beginPath();g.moveTo(tx,wy+4);g.lineTo(bx,wy-(wy-wy0)*.42);g.stroke();g.strokeStyle='#e2492f';g.lineWidth=8*K;g.beginPath();g.moveTo(bx-(v-.5)*8,wy-10);g.lineTo(bx+(v-.5)*8,wy0+(wy-wy0)*.24);g.stroke();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2*K;g.beginPath();g.moveTo(bx-2-(v-.5)*8,wy-12);g.lineTo(bx-2+(v-.5)*8,wy0+(wy-wy0)*.25);g.stroke()}
  if(s.spray){const u=1-s.spray.t/1.6,x=x0+(s.spray.at+2.5)*cw;put('drop',x,wy-10-u*(wy-hz)*.4,(26+u*60)*K,{sx:1.8,al:.75})}}
 g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(0+W*.08,wy0);g.lineTo(0+W*.2,wy0);g.lineTo(0+W*.02,wy);g.lineTo(0-W*.1,wy);g.fill();g.restore()};
const xOfLamp=s=>L+SW*(.5+(s.val.lamp-.5)*1);const hx2=a=>Math.round(cl(a,0,1)*255).toString(16).padStart(2,'0');
const OW={rock:1.3,floe:1.3,log:1.2,sing:1.25,boat:1.35,seal:1.25,post:.92};
const thing=(o,dist)=>{const d=o.z-dist,p=pOf(d),x=Xw(o.x,p),y=Yw(p),bob=Math.sin(clock*2+o.i*1.7)*3*p;let al=d<0?cl(1+d*2.4,0,1):cl((LOOK+.4-d)*2,0,1);if(S.fog>.3){const v=sight(S,o);al*=cl((v-d)*1.6+.15,o.k==='sing'?.12:0,1)}if(al<=0)return;g.save();g.globalAlpha=al;const u=SW*.62*Math.pow(p,.76);
 if(o.k==='gate'){const h=230*1.5*p*K,half=SW*.62*p*.98,gp=230*p*K*.42;for(const q of [-1,1]){const px=Xw(q*1.02,p);const dw=half*(1-o.open*.93);if(dw>3){const s=spr('gated');g.save();g.translate(px,y-h*.62);g.scale(-q,1);g.drawImage(s,0,0,dw,h*.6);g.restore()}if(W>SW*1.05&&BK.pier){const wh=h*.42,ww=wh*4,x0=px+q*gp*.3;for(let x=0;x<W;x+=ww-2)g.drawImage(BK.pier,q>0?x0+x:x0-x-ww,y-wh*.8,ww,wh)}put('gatep',px+q*gp*.2,y+8*p,gp,{sy:1})}const on=o.open>.75,lx=Xw(0,p),ly=y-h*.78,r=cl(17*p*K*2,7,26);if(!o.hit){g.fillStyle=INK;g.beginPath();rr(g,lx-r*1.5,ly-r*1.5,r*3,r*3,r*.7);g.fill();g.fillStyle=on?'#7ee07a':o.ask?'#ffd35c':'#ff6a50';if(on){g.beginPath();g.moveTo(lx,ly-r);g.lineTo(lx+r,ly+r*.1);g.lineTo(lx+r*.4,ly+r*.1);g.lineTo(lx+r*.4,ly+r);g.lineTo(lx-r*.4,ly+r);g.lineTo(lx-r*.4,ly+r*.1);g.lineTo(lx-r,ly+r*.1);g.fill()}else if(o.ask){for(let i=0;i<3;i++){g.beginPath();g.arc(lx-r*.8+i*r*.8,ly,r*.26,0,TAU);g.fill()}}else{g.fillRect(lx-r*.9,ly-r*.28,r*1.8,r*.56)}}g.restore();return}
 if(o.k==='buoy'){const s=.14*2*u*.86;put('buoy',x,y+bob+5*p,s,{a:Math.sin(clock*2.2+o.i)*.12,lx:cl((cx-x)/60,-1,1),ly:.2,bl:blinkOf(o.i)});if(o.first&&!calm){g.strokeStyle='#ffe58a';g.lineWidth=3;g.globalAlpha=al*(.5+.4*Math.sin(clock*5));g.beginPath();g.ellipse(x,y,s*.8,s*.22,0,0,TAU);g.stroke()}}
 else if(o.k==='box')put('box',x,y+bob+6*p,.3*u,{a:Math.sin(clock*1.7+o.i)*.14});
 else if(o.k==='ducks'){const n=5,go=o.go||0,w=o.w*u*2;for(let i=n-1;i>=0;i--){const dx=(i/(n-1)-.5)*w*.92*(go<0?1:-1)*1,by=Math.abs(Math.sin(clock*(go?11:4)+i))*4*p;put(i===0?'duck':'duckl',x+dx,y-by+4*p+(i%2)*3*p,(i===0?.34:.2)*u*1.05,{sx:go>0?-1:1,lx:-.4})}}
 else{put(o.k,x,y+(o.k==='rock'||o.k==='sing'||o.k==='post'?9*p:bob+5*p),o.w*2*u*(OW[o.k]||1.2),{sx:o.go>0?-1:1,lx:cl((cx-x)/80,-1,1),bl:o.k==='seal'&&!o.go&&!o.ear});if(o.k==='boat'&&!o.go){txt('z',x+10*p*K,y-u*.3-((clock*14)%14)*p,cl(26*p,9,26),'#fff6dc',{o:INK})}if(o.k!=='floe'&&o.k!=='log'){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3*p;g.beginPath();g.ellipse(x,y+4*p,o.w*u*1.25,o.w*u*.2,0,Math.PI*1.05,Math.PI*1.95,true);g.stroke()}}
 g.restore()};
const rivalAt=(d,r)=>{const p=pOf(d),x=Xw(r.x,p),y=Yw(p);put('rival',x,y+10*p+Math.sin(clock*1.8)*3*p,.62*SW*.62*Math.pow(p,.76),{a:cl(r.to-r.x,-1,1)*.12});if(r.t<1.2&&r.sig){const q=r.to>r.x?1:-1;g.fillStyle='#ffd35c';g.globalAlpha=.6+.4*Math.sin(clock*20);const w=22*p*K+5;g.beginPath();g.moveTo(x+q*w*2.6,y-w*3);g.lineTo(x+q*w*1.6,y-w*3.6);g.lineTo(x+q*w*1.6,y-w*2.4);g.fill();g.globalAlpha=1}};
/* the mirror: who is behind you, and what they think of it */
const mirror=()=>{const c=S?S.cast:SCENE.cast||['quill'],n=c.length,x0=cx-mirW/2,s=BK.mir;g.drawImage(s,x0-8,mirY-7,s.w,s.h);g.save();g.beginPath();rr(g,x0+3,mirY+3,mirW-6,mirH-6,11);g.clip();const w=Math.min(mirW/(n+.35),mirH*.86);for(let i=0;i<n;i++){const id=c[i],x=x0+mirW*(i+.62)/(n+.24),st=S?S.st:null,sleepy=id==='doz'&&S&&(!S.sleep||!(S.sleep.up>0)),sh=S&&S.shock>0?Math.sin(clock*50+i)*2:0;const md=S?(S.shock>0?-1:S.glad>0?2:0):0;who(id,x+sh,mirY+mirH+3,w,{i,shut:sleepy,mood:id==='doz'&&S&&S.sleep&&S.sleep.up>0?-1:md,a:S?-S.heel*.35:0,lx:S?cl(S.vx*1.4,-1,1):0,hop:S&&S.glad>0});
  if(id==='quill')put('clawmini',x+w*.36,mirY+mirH+2,w*.36,{a:Math.sin(clock*1.3)*.2+.1});
  if(sleepy&&S&&S.sleep){const z=S.sleep.n;txt(z>.6?'z?':'Zz',x+w*.36,mirY+13+Math.sin(clock*2)*2,14,z>.6?'#c8301e':INK);g.fillStyle='#ffffffaa';g.fillRect(x-w*.36,mirY+mirH-10,w*.72,5);g.fillStyle=z>.6?'#e2392f':'#3f73b8';g.fillRect(x-w*.36,mirY+mirH-10,w*.72*cl(z,0,1),5)}}
 g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(x0+mirW*.7,mirY);g.lineTo(x0+mirW*.8,mirY);g.lineTo(x0+mirW*.7,mirY+mirH);g.lineTo(x0+mirW*.6,mirY+mirH);g.fill();g.restore();
 if(vis.q){const q=vis.q,i=Math.max(0,c.indexOf(q.id)),x=x0+mirW*(i+.62)/(n+.24);g.font=`800 14px ${FONT}`;const w2=Math.min(g.measureText(q.s).width+22,SW-24),bx=cl(x-w2/2,L+12,L+SW-12-w2),by=mirY+mirH+13;g.globalAlpha=cl(Math.min(q.t*6,(3.2-q.t)*4),0,1);g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(x-6,by+1);g.lineTo(x,by-9);g.lineTo(x+7,by+1);g.fill();g.stroke();g.beginPath();rr(g,bx,by,w2,28,11);g.fill();g.stroke();g.fillRect(x-5,by-1,11,4);txt(q.s,bx+w2/2,by+15,14,INK,{b:800,mw:w2-14});g.globalAlpha=1}};
const gauge=()=>{const s=S,x=17,w=20,y0=wy0+Math.max(mirH+30,(wy-wy0)*.34),y1=wy-14,h=y1-y0,l=s?s.water:0,bad=l>.62;g.save();if(bad&&!calm)g.translate(Math.sin(clock*30)*1.4,0);g.fillStyle='rgba(255,250,240,.75)';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();rr(g,x,y0,w,h,10);g.fill();g.stroke();g.save();g.beginPath();rr(g,x+2,y0+2,w-4,h-4,8);g.clip();const wl=y1-3-(h-16)*l;g.fillStyle=bad?'#e2603f':'#4aa8d8';g.beginPath();g.moveTo(x,y1);for(let i=0;i<=w;i+=4)g.lineTo(x+i,wl+Math.sin(clock*4+i*.4)*1.5);g.lineTo(x+w,y1);g.fill();g.restore();put('duckg',x+w/2+1,wl+6,27,{a:Math.sin(clock*2.4)*.14-(s?s.heel*.4:0)});if(bad)txt('!',x+w+9,y0+10,20,'#ff6a4a',{o:INK});g.restore()};
const line=()=>{const s=S;if(!s)return;const x0=26,x1=W-26,y=sy+14.5*K,u=cl(s.dist/s.q.len,0,1);g.fillStyle='#ffd35c';g.beginPath();rr(g,x0,y-1.6*K,(x1-x0)*u,3.2*K,1.6*K);g.fill();if(s.rival)put('rival',mixn(x0,x1,cl(s.rival.d/s.q.len,0,1)),y+7*K,25*K);put('i_speed',mixn(x0,x1,u),y+6*K,28*K);g.fillStyle='#e2492f';g.fillRect(x1+1,y-15*K,2.5,17*K);g.beginPath();g.moveTo(x1+3,y-15*K);g.lineTo(x1+15*K,y-10.5*K);g.lineTo(x1+3,y-6*K);g.fill()};
const looseAt=l=>{if(S.held===l.id)return[xSill(l.x),heldY()];if(S.wedge&&S.wedge.id===l.id)return[cx,wY-R*.44];return[xSill(l.x),sy]};
const sill=dt=>{const s=S;if(!s)return;const L2=s.loose.filter(l=>!l.gone).sort((a,b)=>(a.id==='mat'?-1:0)-(b.id==='mat'?-1:0));for(const l of L2){if(s.held===l.id||(s.wedge&&s.wedge.id===l.id))continue;item(l)}
 const f=s.thief;if(f&&f.st!=='soon'){const x=xSill(f.x);if(f.k==='gull'){const fly=f.st==='off'?f.t*260:Math.max(0,(.5-f.t)*200),hop=f.st==='in'?Math.abs(Math.sin(clock*8))*4:0;put('gull',x+fly*.4*-f.d,sy-fly-hop+3,64*K,{sx:f.b&&s.loose.find(l=>l.id===f.b)?.x>f.x?-1:1,lx:-.5,a:f.st==='off'?-.2*f.d:0});if(f.st==='in'&&f.b)think(x,sy-78*K,f.b)}
  else{const u=f.st==='off'?1-cl(f.t*1.6,0,1):f.st==='in'?cl(f.t*2,0,1):1;const tx=f.st==='steer'?cx:x,ty=f.st==='steer'?wY-R*.6:sy-24*K,ax=-30,ay=ty+10,len=Math.hypot(tx-ax,ty-ay)*u,a=Math.atan2(ty-ay,tx-ax),sp=spr('octo');g.save();g.translate(ax,ay);g.rotate(a+Math.sin(clock*3)*.03);g.rotate(Math.PI/2);const tw=48*K,th=Math.max(len+20,60);g.drawImage(sp,-tw/2,-th,tw,th);g.restore();if(f.st==='in'&&f.b)think(x+16*K,sy-70*K,f.b)}}
 else if(f){const x=f.k==='gull'?xSill(f.x):24;g.globalAlpha=.5+.5*Math.sin(clock*12);put(f.k==='gull'?'gull':'octo',x+(f.k==='gull'?0:-10),sy-(f.k==='gull'?66*K*(1-f.t/1.3):-60*K*(1-f.t/1.3)),40*K,{al:.8});g.globalAlpha=1}
 const c=s.cat;if(c&&(c.st==='walk'||c.st==='eat'||(c.st==='off'&&c.on==null))){const x=xSill(c.x);put('cat',x,sy+2-Math.abs(Math.sin(clock*6))*(c.st==='walk'?3:0),74*K,{sx:c.d>0?-1:1});if(c.st==='walk')think(x,sy-62*K,get(s,'fish')?'fish':'i_'+c.on)}
 if(s.hand){const h=s.hand,u=h.st==='ask'?cl(h.t*3,0,1):1,x=W+44*K-u*34*K,wob=h.st==='ask'?Math.sin(clock*7)*4:0;put('hand',x+wob,sy-4*K,72*K);if(h.st==='ask'){const bx=W-46*K,by=sy-92*K;bubble(bx,by,30*K);put(h.want,bx,by+17*K,34*K);g.strokeStyle='#e2492f';g.lineWidth=4;g.beginPath();g.arc(bx,by,30*K,-Math.PI/2,-Math.PI/2+TAU*(1-h.t/h.of));g.stroke()}else put(h.it,x-26*K,sy-14*K,40*K,{a:Math.sin(clock*8)*.2})}};
const bubble=(x,y,r)=>{g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x-r*.5,y+r*1.12,r*.17,0,TAU);g.fill();g.stroke()};
const think=(x,y,k)=>{x=cl(x,30*K,W-30*K);bubble(x,y,23*K);const s=spr(k),w=Math.min(34*K,34*K*s.w/s.h);put(k,x,y+(s.ay===1?w*s.h/s.w/2:0),w)};
const item=l=>{const s=S,[x,y]=looseAt(l),h=THINGS2(l.id),held=s.held===l.id,w=wide(l.id)*(1+Math.sin(l.pop*Math.PI)*.28);let k=l.id,a=0,sx=1,yy=y;if(k==='jam'&&(held||l.open>0||(s.wasp&&(s.wasp.st==='jam'||s.wasp.st==='jamgo'))))k='jamopen';if(l.id==='cake')a=l.tilt*.42;else if(l.id==='teapot'&&!held){a=-s.heel*.25+(l.edge&&Math.abs(l.vx)>.02?Math.sin(clock*22)*.09:0)}if(s.wedge&&s.wedge.id===l.id){a=.12+Math.sin(clock*30)*(s.wedge.t<2?.07:0);sx=1.12-.0;yy=y+10*K}
 if(!held&&!(s.wedge&&s.wedge.id===l.id)){g.fillStyle='rgba(60,25,20,.28)';g.beginPath();g.ellipse(x,y,w*.44,4*K,0,0,TAU);g.fill()}else if(held){g.fillStyle='rgba(60,25,20,.2)';g.beginPath();g.ellipse(x,sy+2,w*.36,3.4*K,0,0,TAU);g.fill()}
 if(l.id==='phone'){const rg=s.phone&&s.phone.st==='ring'&&(clock*2.2)%2<1.1,j=rg?Math.sin(clock*60)*2:0;put('phone',x+j,yy,w);const up=held||s.phone?.st==='talk'?26*K:rg?5+Math.abs(Math.sin(clock*30))*4:0;put('phoneh',x+j,yy-w*.63-up,w,{a:up>20?.4:j*.05});if(rg){g.strokeStyle='#ffd35c';g.lineWidth=3;for(const q of [-1,1])for(const r of [.75,.95]){g.beginPath();g.arc(x,yy-w*.45,w*r,q>0?-.45:Math.PI-.45,q>0?.45:Math.PI+.45);g.stroke()}}return}
 put(k,x,yy,w,{a,sx,sy:held?1.06:1});if(l.id==='teapot'&&!calm){g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=2.6;g.lineCap='round';for(const q of [0,1]){const t=(clock*.6+q*.5)%1;g.globalAlpha=1-t;g.beginPath();const bx=x-w*.36,by=yy-w*.66-t*20;g.moveTo(bx,by);g.quadraticCurveTo(bx+5,by-6,bx,by-11);g.stroke()}g.globalAlpha=1}if(l.id==='glow'){g.fillStyle='rgba(143,240,220,.22)';g.beginPath();g.arc(x,yy-w*.6,w*.9,0,TAU);g.fill()}
 if(s.wedge&&s.wedge.id===l.id){ringT(cx+R*.42,wY-R*.8,s.wedge.t/s.wedge.of)}};
const ringT=(x,y,u)=>{g.lineWidth=5;g.strokeStyle='rgba(58,36,48,.5)';g.beginPath();g.arc(x,y,9*K,0,TAU);g.stroke();g.strokeStyle='#ffe58a';g.beginPath();g.arc(x,y,9*K,-Math.PI/2,-Math.PI/2+TAU*cl(u,0,1));g.stroke()};
const desk=dt=>{const s=S,sl=s?s.slots:SCENE.slots||[];for(let i=0;i<4;i++){const id=sl[i];if(!id)continue;const[x,y]=slotAt(i),on=s&&s.held===id,h=THINGS[id],pl=spr('plate');g.drawImage(pl,x-sw/2,y-sh/2,sw,sh);const w=sw*.84;
  if(h.how==='slide'){const v=s?s.val[id]:.5,iw=w*.78;put('i_'+id,x,y+sh*.12,iw,{a:on?Math.sin(clock*20)*.02:0});if(id==='radio'){const st=s?s.station:.5,tx=x-iw*.0+(.02+.31*st)*iw,ty=y+sh*.12-iw*(50-23)/84;g.fillStyle='#e2492f';g.beginPath();g.arc(tx,ty,2.8,0,TAU);g.fill();if(s&&s.tuned&&!calm&&(clock%.7)<dt)fx({k:'note',x:x+(R1()-.5)*40,y:y-sh*.4,vy:-40,vx:(R1()-.5)*30,z:16,l:1})}const ty=y+sh*.3,tw=w*.98;put('track',x,ty,tw);if(id==='radio'){g.fillStyle='#7ee07a';g.beginPath();g.arc(x+(s?s.station-.5:0)*tw*.72,ty,5*K,0,TAU);g.fill()}if(id==='speed'){g.fillStyle='rgba(255,246,220,.8)';for(let q=0;q<3;q++)g.fillRect(x-tw*.38+q*tw*.38-1,ty-9*K,2,4*K)}put(id==='speed'?'knob':'knob2',x+(v-.5)*tw*.72,ty,(on?34:29)*K)}
  else{const sq=on?Math.sin(clock*(id==='pump'?14:26))*.05:0;if(id==='horn'){put('i_horn',x+w*.08,y+sh*.26,w*.86,{sy:1+sq});put('i_bulb',x-w*.28,y-sh*.02,w*.5*(on?.8:1),{sx:on?1.2:1,sy:on?.74:1});if(on&&!calm){g.strokeStyle='#ffd35c';g.lineWidth=3.4;const t=(clock*3)%1;for(const q of [0,.5]){const r=((t+q)%1);g.globalAlpha=1-r;g.beginPath();g.arc(x+w*.3,y-sh*.04,w*(.2+r*.5),-.7,.7);g.stroke()}g.globalAlpha=1}}
   else if(id==='pump'){put('i_pumph',x-w*.44+(on?Math.sin(clock*14)*w*.12:0),y+sh*.03,w*.5);put('i_pump',x+w*.04,y+sh*.32,w*.86,{sx:1+sq,sy:1-sq});if(on&&!calm&&s.water>0&&R1()<.5)fx({k:'drop',x:x+w*.44,y:y-sh*.02,vx:60+R1()*50,vy:-60,gy:420,z:11,l:.5})}
   else{put('i_'+id,x,y+sh*.32,w*.86,{sx:1+sq,sy:1-sq,al:id==='bell'&&s&&s.bells>0?.55:1});if(id==='heater'&&on){g.fillStyle='rgba(255,140,60,.35)';g.beginPath();g.arc(x,y,w*.5,0,TAU);g.fill();if(!calm&&R1()<.4)fx({k:'dot',x:x+(R1()-.5)*30,y:y-sh*.4,vy:-110,c:'#ffd9a0',z:4,l:.7})}if(id==='bell'&&s&&s.bells>0)ringT(x+w*.3,y-sh*.3,1-s.bells/16)}}
  if(s&&s.cat&&s.cat.st==='lie'&&s.cat.on===id)put('cat',x,y+sh*.4,sw*1.08,{sy:.9+Math.sin(clock*2)*.02,bl:s.held!=='cat'})}
 /* the wheel */
 const w=s?s.w:Math.sin(clock*.7)*.05;vis.wh+=(w-vis.wh)*Math.min(1,dt*22);g.fillStyle='rgba(60,25,20,.3)';g.beginPath();g.arc(cx+3,wY+6,R*.72,0,TAU);g.fill();const ws=spr('wheel'),hq=s&&s.held==='wheel'?1.02:1;g.save();g.translate(cx,wY);g.rotate(vis.wh*1.9);g.scale(hq,hq);g.drawImage(ws,-R*1.03,-R*1.03,R*2.06,R*2.06);g.restore();
 if(s&&s.wind&&Math.abs(s.wind)>.1&&!s.wedge&&s.held!=='wheel'){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=3.5;g.lineCap='round';const d=s.wind>0?1:-1;for(const q of [0,1]){const a=-1.57+d*(.3+((clock*1.6+q*.5)%1)*.9);g.beginPath();g.arc(cx,wY,R*(.86+q*.09),a-.16,a+.16);g.stroke()}}
 if(s){for(const l of s.loose)if(!l.gone&&s.wedge&&s.wedge.id===l.id&&s.held!==l.id)item(l);if(s.wedge&&s.wedge.id==='cat'){put('cat',cx,wY-R*.18,R*1.25,{bl:1,sy:1+Math.sin(clock*2)*.02});ringT(cx+R*.5,wY-R*.8,s.wedge.t/s.wedge.of)}
  /* water in the boat */
  if(s.water>.02){const top=bot+30-(bot+30-(wY-R*.25))*cl(s.water,0,1);g.fillStyle='rgba(58,160,214,.62)';g.beginPath();g.moveTo(0,H);for(let i=0;i<=24;i++){const x=i/24*W;g.lineTo(0+x,top+Math.sin(clock*2.4+i*.8)*3-(x/W-.5)*s.heel*50)}g.lineTo(W,H);g.fill();g.strokeStyle='rgba(235,250,255,.7)';g.lineWidth=3;g.beginPath();for(let i=0;i<=24;i++){const x=i/24*W,y=top+Math.sin(clock*2.4+i*.8)*3-(x/W-.5)*s.heel*50;i?g.lineTo(0+x,y):g.moveTo(0+x,y)}g.stroke()}}};
/* the claw */
ART.shell_=[240,190,p=>{p.b('#e2492f',[[10,150],[26,70],[70,24],[120,14],[170,24],[214,70],[230,150],[200,230],[40,230]],46);for(const[x,y,r]of[[70,66,9],[104,48,6],[150,60,8],[178,92,6],[60,104,6],[120,96,10]])p.e('#ee6a4e',x,y,r,r*.8,5,0,{h:.4});p.b('#3f73b8',[[84,30],[88,6],[120,-4],[152,6],[156,30],[120,24]],10);p.b('#2f5a94',[[80,32],[120,22],[160,32],[120,42]],5)},{ay:0}];
const claw=dt=>{const s=S,c=vis.claw;if(!s)return;let tx=cx+R*.34,ty=bot+6*K,gr=0,size=1;const id=s.held;if(s.numb>0){tx=cx+R*.3+Math.sin(clock*40)*3;ty=bot+18}else if(id==='wheel'){const a=c.a+(s.w-c.w0)*1.9;tx=cx+Math.cos(a)*R*.66;ty=wY+Math.sin(a)*R*.66;gr=1}else if(id&&s.slots.includes(id)){const i=s.slots.indexOf(id),q=slotAt(i);tx=q[0];ty=q[1];if(THINGS[id].how==='slide'){tx+=(s.val[id]-.5)*sw*.84*.98*.72;ty+=sh*.3}gr=1}else if(id==='cat'){const q=s.cat&&s.cat.st==='lie'?slotAt(s.slots.indexOf(s.cat.on)):[xSill(s.cat?.x??.5),sy];tx=q[0];ty=q[1]-20;gr=.4}else if(id){const l=get(s,id);if(l){const q=looseAt(l);tx=q[0];ty=q[1]-wide(id)*.3;gr=1}}else if(c.tap>0){tx=c.tx;ty=c.ty;gr=c.tap<.14?1:0;c.tap-=dt}else if(!s.held){tx+=Math.sin(clock*1.1)*5;ty+=Math.sin(clock*1.7)*4;gr=(clock%3.4)<.12?.8:0}
 const f=1-Math.exp(-dt*(id||c.tap>0?34:11));c.x+=(tx-c.x)*f;c.y+=(ty-c.y)*f;c.g+=(gr-c.g)*(1-Math.exp(-dt*30));c.sq=Math.max(0,(c.sq||0)-dt*6);
 const bx=cx+SW*.2,by=H+34,dx=c.x-bx,dy=c.y-by,dl=Math.hypot(dx,dy)||1,a=Math.atan2(dx,-dy)*.75,z=cl(R/118,.62,1.25)*.74,px=c.x-Math.sin(a)*112*z,py=c.y+Math.cos(a)*112*z;
 /* the arm: lumps on a bend */
 const mxx=(bx+px)/2+26*K,myy=(by+py)/2+12,n=Math.max(4,Math.ceil(dl/(34*z)));for(let i=0;i<=n;i++){const u=i/n,x=(1-u)*(1-u)*bx+2*u*(1-u)*mxx+u*u*px,y=(1-u)*(1-u)*by+2*u*(1-u)*myy+u*u*py,w=(50-u*12)*z*1.1;put('clawS',x,y,w)}
 g.save();g.translate(c.x,c.y);g.rotate(a);const q=1+c.sq*.12;g.scale(z*q,z/q);const blue=s.numb>0;g.save();g.translate(19,66);g.rotate(.5*(1-c.g)-.12);g.drawImage(spr('clawB'),-30,-90,70,104);g.restore();g.drawImage(spr('clawA'),-49-(1-c.g)*5,-14,108,150);if(blue){g.fillStyle='rgba(120,150,255,.35)';g.beginPath();g.ellipse(0,92,42,42,0,0,TAU);g.fill();for(let i=0;i<3;i++){const t=clock*5+i*2.1;put('star_',Math.cos(t)*44,20+Math.sin(t)*14,18)}}g.restore();
 /* your own eyes, watching what you do */
 {put('shell_',cx-SW*.2,bot+(ib>60?44:30),Math.max(190*K,(H-bot-30)*1.28));for(const q of [-1,1]){const ex=cx-SW*.2+q*17*K,ey=bot+(ib>60?34:12),r=10*K;put('clawE',ex,ey+34*K,24*K);eye(ex,ey+2*K,r*.72,cl((c.x-ex)/90,-1,1),cl((c.y-ey)/160,-1,1),blinkOf(3))}}};
ART.star_=[30,30,p=>{const P=[];for(let i=0;i<10;i++){const a=i*TAU/10-Math.PI/2,r=i%2?6:15;P.push([15+Math.cos(a)*r,15+Math.sin(a)*r])}p.b('#ffd35c',P,6)},{ay:.5}];
const waspDraw=dt=>{const s=S,w=s&&s.wasp;if(!w)return;const x=xSill(w.x),y=w.st==='jam'?sy-44*K:mixn(wy0+(wy-wy0)*.5,wY-R*.3,cl((w.y-.2)/.42,-2,1))+Math.sin(clock*9)*4;vis.wx=x;vis.wy=y;if(y<it-40)return;put('wasp',x,y+Math.sin(clock*30)*1.5,40*K,{sx:w.x>(vis.pwx??w.x)?-1:1,sy:1+Math.sin(clock*60)*.05});vis.pwx=mixn(vis.pwx??w.x,w.x,.2);if(w.st==='in'||w.st==='jamgo')think(x,y-52*K,w.st==='jamgo'||get(s,'jam')?'jam':'clawA');if(w.st==='aim'){const c=vis.claw,u=1-w.t/1.7;g.strokeStyle='#ff5a3a';g.lineWidth=4;g.setLineDash([9,6]);g.beginPath();g.arc(c.x,c.y,24+u*50,clock*2,clock*2+TAU);g.stroke();g.setLineDash([]);txt('!',x,y-36*K,26*K,'#ff6a4a',{o:INK})}};
const hangs=()=>{const h=S?[...S.hang]:m.hang;h.forEach((k,i)=>{const s=spr(k),w=s.w*.82*K,x=i?W-34*K:44*K;g.save();g.translate(x,it+(i?56:56));g.rotate((S?-S.heel*.9:0)+Math.sin(clock*1.5+i)*.05);g.drawImage(s,-w/2,0,w,w*s.h/s.w);g.restore()})};
/* a drawn hand shows a move once, and never says a word */
const handArt=()=>{ART.finger=[56,74,p=>{p.b('#fff6ea',[[8,70],[6,44],[14,36],[20,38],[20,8],[28,2],[35,8],[36,32],[50,36],[52,54],[46,72]],10);p.r('#3f73b8',12,60,36,14,5,6);p.l('#e6cfb8',[[36,40],[37,50]],2.4);p.l('#e6cfb8',[[44,42],[44,51]],2.4)},{ay:.08}]};handArt();
/* ---- saving ---- */
const KEY='one-claw-1';const load=()=>{try{const s=localStorage.getItem(KEY);if(s){const v=mend(JSON.parse(s));if(v)return v}}catch(e){}return fresh(1+Math.floor(R1()*1e6))};
const save=()=>{if(!m)return;m.mute=mute?1:0;try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let panel=null,wait=0,acc=0,TQ=[],SPEED=1,res=null,fin=null,hint=null,quip=6;
const stopped=()=>!live||!!panel||wait||scr!=='trip';
const toast=(h,c='',ms=2600)=>{const t=$('toast');while(t.children.length>1)t.firstChild.remove();const d=document.createElement('div');d.className=c;d.innerHTML=h;t.append(d);TQ.push({d,t:ms/1000})};
/* a small picture for a button or a card */
const pic=(k,w=52,h=50)=>`<canvas data-pic="${k}" width="${w*2}" height="${h*2}"></canvas>`;
const paintPics=el=>{for(const c of el.querySelectorAll('canvas[data-pic]')){const q=c.getContext('2d'),k=c.dataset.pic,W2=c.width,H2=c.height;q.clearRect(0,0,W2,H2);if(k.startsWith('col')){const n=+k.slice(3),a=clawArt(COLOURS[n][1]).A,s=clay(a[0],a[1],a[2],{s:.8});const z=H2/150;q.drawImage(s,(W2-108*z)/2,0,108*z,150*z);continue}if(k.startsWith('rib')){const n=+k.slice(3);for(let i=0;i<3;i++){q.fillStyle=i<n?'#e2492f':'#d9c5a0';const x=W2*(.2+i*.3);q.beginPath();q.arc(x,H2*.42,H2*.2,0,TAU);q.fill();q.beginPath();q.moveTo(x-H2*.14,H2*.5);q.lineTo(x-H2*.2,H2*.95);q.lineTo(x,H2*.8);q.lineTo(x+H2*.2,H2*.95);q.lineTo(x+H2*.14,H2*.5);q.fill();if(i<n){q.fillStyle='#ffd35c';q.beginPath();q.arc(x,H2*.42,H2*.1,0,TAU);q.fill()}}continue}
 const id=k.startsWith('p_')?k.slice(2):null,s=spr(THINGS[k]?.k==='i'?'i_'+k:k),z=Math.min(W2*.94/s.w,H2*.96/s.h),w=s.w*z,h=s.h*z,x=(W2-w)/2,y=(H2-h)/2;if(c.dataset.dim){q.globalAlpha=.9;q.drawImage(s,x,y,w,h);q.globalCompositeOperation='source-in';q.fillStyle='#cdb48a';q.fillRect(0,0,W2,H2);q.globalCompositeOperation='source-over';q.globalAlpha=1;continue}q.drawImage(s,x,y,w,h);if(k==='horn')q.drawImage(spr('i_bulb'),x-w*.05,y+h*.1,w*.5,w*.5);if(k==='phone')q.drawImage(spr('phoneh'),x,y-h*.12,w,w*26/74);const E=id?EYES[id]:s.eyes;if(E)for(const e of E){if(!id){q.fillStyle='#fffaf0';q.beginPath();q.arc(x+e[0]*z,y+e[1]*z,e[2]*z,0,TAU);q.fill()}q.fillStyle=INK;q.beginPath();q.arc(x+e[0]*z,y+e[1]*z,e[2]*z*.62,0,TAU);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(x+e[0]*z-e[2]*z*.2,y+e[1]*z-e[2]*z*.22,e[2]*z*.2,0,TAU);q.fill()}}};
/* ---- setting off ---- */
const setClaw=()=>{const a=clawArt(COLOURS[m.use][1],m.use===10?'#fff6ea':null);for(const k in a){ART['claw'+k]=a[k];SPR.delete('claw'+k)}SPR.get('clawA')};
ART.clawmini=[40,56,p=>{const c='#e2492f';p.b(c,[[8,52],[4,36],[10,26],[24,24],[34,34],[32,48],[20,56]],14);p.b(c,[[10,36],[2,20],[8,4],[18,2],[14,14],[18,28]],9);p.b(c,[[22,30],[22,12],[30,2],[38,16],[34,34]],9)}];
const NEED=['clawS','clawB','clawA','clawE','wheel','plate','track','knob','knob2','bow','finger','duckg','i_speed','clawmini','star_','shell_'];
const dress=q=>{SCENE.cr=q.cr;SCENE.cast=q.c.split(' ');SCENE.slots=slotsFor(q,m.pos);const o=new Set();for(const w of weights(q.o))o.add(w[0]==='ducks'?'duck':w[0]==='pair'?'post':w[0]);if(o.has('duck'))o.add('duckl');if(o.has('pair'))o.add('post');for(const e of evOf(q.ev)){if(e.k==='gate'){o.add('gatep');o.add('gated')}if(ART[e.k])o.add(e.k);if(e.k==='tea')o.add('teapot');if(e.k==='rival')o.add('rival');if(e.k==='sight')for(let i=0;i<5;i++)o.add('s'+i);if(e.k==='phone')o.add('phoneh')}soon([...SCENE.cast.map(c=>'p_'+c),...SCENE.slots.filter(Boolean).map(s=>'i_'+s),...(SCENE.slots.includes('pump')?['i_pumph']:[]),...(SCENE.slots.includes('horn')?['i_bulb']:[]),'buoy','box','rock',...looseFor(m,q),...m.hang,...o].filter(k=>ART[k]))};
const go=q=>{dress(q);S=launch(m,q);SCENE.d=0;scr='trip';panel=null;wait=0;acc=0;res=null;FX.length=0;hint=null;quip=8;vis.claw={x:cx+R*.3,y:bot+20,g:0,sq:0,tap:0};vis.q=null;vis.num=0;ui();if(!q.first)toast(`<b style="font-size:18px">${esc(q.n)}</b>${q.drawn?'':'<br><small style="font-size:14px">'+esc(DARES[q.dare][0])+'</small>'}`,'',2600)};
const nextQ=()=>{const i=upto(m);return i<TRIPS.length?TRIPS[i]:drawn(m,m.deck+1)};
const ui=()=>{$('quit').hidden=scr!=='trip';$('money').hidden=scr==='trip'||scr==='fin';$('nav').hidden=scr!=='harbour';$('res').hidden=scr!=='result';$('fin').hidden=scr!=='fin';$('veil').hidden=!panel;$('money').innerHTML=`<span class="sh"></span>${m.btn}`;document.documentElement.style.setProperty('--tt',(scr==='trip'&&A>=560?mirY-it+mirH+14:6)+'px');drawSnd()};
const drawSnd=()=>{$('snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z" fill="currentColor"/>${mute?'<path d="M16 9l5 6M21 9l-5 6"/>':'<path d="M15.5 9q2 3 0 6M18.4 6.5q4 5.500 0 11"/>'}</svg>`;$('snd').setAttribute('aria-label',mute?'Sound is off':'Sound is on')};
/* ---- what the rules report, seen and heard ---- */
const P0=k=>k==='wheel'?[cx,wY]:S.slots.includes(k)?slotAt(S.slots.indexOf(k)):(()=>{const l=S.loose.find(l=>l.id===k);return l?[xSill(l.x),sy-24*K]:[cx,sy]})();
const events=()=>{for(const e of S.ev){const k=e.k;if(k==='note')SND.note(e.d);else if(k==='buoy')SND.buoy(e.n);else if(SND[k])SND[k]();const hx=cx+cl((e.x||0)*SW*.5,-SW*.3,SW*.3),hy=wy-44*K;
 if(k==='grab'){vis.claw.sq=1}else if(k==='buoy'){S.glad=Math.max(S.glad||0,e.n>=5?.7:.3);burst(hx,hy,5+Math.min(e.n,9),['#ffd35c','#fff6dc','#e2492f'],120+e.n*8);fx({k:'ring',x:hx,y:hy,z:22+e.n*2,l:.4});if(e.n>1)fx({k:'txt',s:String(e.n),x:hx,y:hy-20,vy:-46,z:17+Math.min(e.n,10)*1.6,l:.7,c:'#ffe58a'});if(e.n===10)S.glad=1.6}
 else if(k==='box'||k==='gift'){S.glad=1;burst(hx,hy,16,['#ffd35c','#e2492f','#f9b8a0','#fff6dc'],190);for(let i=0;i<Math.min(9,e.n||8);i++)fx({k:'shell',x:hx,y:hy,vx:(R1()-.5)*230,vy:-140-R1()*130,gy:460,vr:5,z:19,l:1});fx({k:'txt',s:'+'+(e.n||8),x:hx,y:hy-26,vy:-40,z:26,l:1})}
 else if(k==='tight'){fx({k:'txt',s:'+2',x:hx,y:hy,vy:-40,z:18,l:.7});S.glad=.4}
 else if(k==='bump'){vis.shake=1;burst(cx,wy-10,14,['#5ab4e0','#dff2f8'],230);for(let i=0;i<5;i++)fx({k:'drop',x:cx+(R1()-.5)*SW*.7,y:wY-R,vx:(R1()-.5)*120,vy:-150,gy:560,z:16,l:.8})}
 else if(k==='scrape'||k==='knock'){vis.shake=.5}else if(k==='quack'){for(let i=0;i<9;i++)fx({k:'dot',x:hx,y:hy,vx:(R1()-.5)*220,vy:-80-R1()*110,gy:180,c:i%2?'#ffd23f':'#fff6dc',z:5,l:1})}
 else if(k==='spill'){vis.shake=Math.max(vis.shake,.35);const x=xSill(e.x);burst(x,sy+20,18,['#3f8fd2','#9a5a2c','#c98a4a','#fff6ea'],190)}else if(k==='cakefall'){vis.shake=.5;burst(xSill(.36),sy,26,['#fff2e2','#f9c3cf','#f2819c'],220)}
 else if(k==='sting'){vis.shake=.5;burst(vis.claw.x,vis.claw.y,10,['#ffd35c','#ff6a4a'],160)}else if(k==='swat'||k==='shoo'){burst(vis.wx||cx,vis.wy||sy,8,['#fff6dc','#ffd35c'],150)}
 else if(k==='wedge'){const p=[cx,wY-R*.6];fx({k:'ring',x:p[0],y:p[1],z:44,l:.5,c:'#ffd35c'});burst(p[0],p[1],8,['#ffd35c','#fff6dc'],120)}else if(k==='served'){S.glad=1;fx({k:'txt',s:'+6',x:W-50,y:sy-60*K,vy:-40,z:24,l:1})}else if(k==='hello'){vis.q={id:'quill',s:['“Hello? No, this is a boat.”','“It’s your mother.”','“Wrong number. Nice chat.”','“Do we want a boat? We have a boat.”','“They hung up. Rude.”'][Math.floor(R1()*5)],t:0}}
 else if(k==='purr'){S.glad=.8;for(let i=0;i<5;i++)fx({k:'txt',s:'♥',x:vis.claw.x+(R1()-.5)*50,y:vis.claw.y-30,vy:-50-R1()*30,z:18,l:1,c:'#ff8a9c'})}else if(k==='trick'){const t=TRICKS[e.id];toast(`<b>${esc(t[0])}</b>${esc(t[1])} <span class="sh"></span>+5`,'t',3200);S.glad=1.4;}else if(k==='mate')fx({k:'clawmini',x:cx,y:sy,vy:-30,z:60,l:.9,r:-.2,vr:.8});
 else if(k==='sink'){vis.shake=1}else if(k==='dock'){S.glad=2.5}else if(k==='woke'){vis.shake=.7}else if(k==='moved'){S.glad=.3}else if(k==='through'){S.glad=.5}else if(k==='crash'){vis.shake=.5;burst(cx,wy-20,16,['#dff2f8','#8fd0ea'],240)}}
 S.ev.length=0};
/* ---- a drawn hand, once for each new move, when it is needed ---- */
const ahead=(k,d)=>S.ob.find(o=>o.k===k&&!o.hit&&!o.go&&o.z-S.dist>.2&&o.z-S.dist<d);
const HINTS=[
 ['wheel',()=>S.dist<8&&S.q.first&&S.held!=='wheel'&&S.st.buoys===0,()=>({at:'wheel',dx:S.ob[0].x>S.x?1:-1}),()=>S.st.buoys>0],
 ['cake',()=>get(S,'cake')&&Math.abs(get(S,'cake').tilt)>.45,()=>({at:'cake',hold:1}),()=>S.held==='cake'],
 ['tea',()=>{const p=get(S,'teapot');return p&&p.edge&&Math.abs(p.vx)>.015},()=>{const p=get(S,'teapot');return{at:'teapot',dx:p.edge>0?-1.6:1.6}},()=>S.held==='teapot'],
 ['gate',()=>S.slots.includes('horn')&&S.ob.some(o=>o.k==='gate'&&!o.ask&&!o.hit&&o.z-S.dist<4.6&&o.z>S.dist),()=>({at:'horn',hold:1}),()=>S.ob.some(o=>o.k==='gate'&&o.ask)],
 ['duck',()=>S.slots.includes('horn')&&(ahead('ducks',4.6)||ahead('boat',4.4)||ahead('seal',4.4)),()=>({at:'horn',hold:1}),()=>S.st.toot>.2],
 ['jam',()=>S.wasp&&S.wasp.st==='in'&&S.wasp.t>.5&&get(S,'jam')&&!(get(S,'jam').open>0),()=>({at:'jam',hold:1}),()=>get(S,'jam')&&get(S,'jam').open>0],
 ['wasp',()=>S.wasp&&S.wasp.st==='aim',()=>({at:'wasp'}),()=>S.wasp&&S.wasp.st==='out'],
 ['pump',()=>S.slots.includes('pump')&&S.water>.24,()=>({at:'pump',hold:1}),()=>S.on.pump&&S.water<.2],
 ['wiper',()=>S.slots.includes('wiper')&&dirt(S)>.16,()=>({at:'wiper',dx:1.2,back:1}),()=>dirt(S)<.12],
 ['frost',()=>S.slots.includes('heater')&&S.frost.reduce((a,b)=>a+b,0)>3.2,()=>({at:'heater',hold:1}),()=>S.on.heater],
 ['thief',()=>S.thief&&S.thief.st==='in'&&S.thief.b&&S.thief.t>.8,()=>({at:'thief'}),()=>!S.thief||S.thief.st==='off'||S.thief.st==='steer'],
 ['hand',()=>S.hand&&S.hand.st==='ask'&&get(S,S.hand.want)&&S.hand.t>.8,()=>({at:S.hand.want,to:.95}),()=>S.hand&&S.hand.st==='have'],
 ['phone',()=>S.phone&&S.phone.st==='ring'&&S.phone.t>.8&&get(S,'phone'),()=>({at:'phone',hold:1}),()=>S.phone&&S.phone.st==='talk'],
 ['cat',()=>S.cat&&S.cat.st==='lie',()=>({at:'cat',hold:1}),()=>S.st.pets>0],
 ['bread',()=>get(S,'sandwich')&&!S.wedge&&(S.windSoon>0||Math.abs(S.wind)>.4)&&!ahead('rock',2.4),()=>({at:'sandwich',to:.5}),()=>S.wedge],
 ['fog',()=>S.fog>.6&&S.ping<=0&&S.slots.includes('horn'),()=>({at:'horn',hold:1}),()=>S.ping>0],
 ['lamp',()=>S.dark>.6&&S.slots.includes('lamp'),()=>({at:'lamp',dx:.8,back:1}),()=>S.held==='lamp'],
 ['speed',()=>S.slots.includes('speed')&&(S.rival?S.rival.d>S.dist+.6&&S.val.speed<.8:S.ob.some(o=>o.k==='gate'&&o.ask&&o.open<.5&&o.z-S.dist<2.2&&o.z>S.dist)&&S.val.speed>.35),()=>({at:'speed',dx:S.rival?.8:-.8}),()=>S.held==='speed'],
 ['radio',()=>S.slots.includes('radio')&&!S.tuned&&S.dist>8&&S.q.quiet,()=>({at:'radio',dx:S.station>S.val.radio?.6:-.6}),()=>S.tuned]
];
const spotOf=k=>k==='wasp'?[vis.wx||cx,vis.wy||sy]:k==='thief'?[S.thief.k==='gull'?xSill(S.thief.x):xSill(S.thief.x)-10,sy-26*K]:k==='cat'?(S.cat&&S.cat.st==='lie'?slotAt(S.slots.indexOf(S.cat.on)):[xSill(S.cat?.x||.5),sy-20*K]):k==='wheel'?[cx,wY-R*.1]:S.slots.includes(k)?(()=>{const p=slotAt(S.slots.indexOf(k));return THINGS[k].how==='slide'?[p[0]+(S.val[k]-.5)*sw*.6,p[1]+sh*.3]:p})():P0(k);
const teach=dt=>{if(S.ph!=='go'){hint=null;return 1}if(hint){hint.t+=dt;const h=hint.h;if(h[3]()){m.seen[h[0]]=1;hint=null;return 1}if(!h[1]()){hint.off=(hint.off||0)+dt;if(hint.off>.25)hint=null;return 1}hint.off=0;if(hint.t>9){m.seen[h[0]]=1;hint=null;return 1}return S.held&&h[2]().at===S.held?1:h[0]==='wheel'?1:.22}
 for(const h of HINTS)if(!m.seen[h[0]]&&h[1]()){hint={h,t:0};break}return 1};
const drawHint=()=>{if(!hint)return;const h=hint.h;if(!h[1]())return;const q=h[2](),wt=h[0]==='wheel'?(S.t>1.6||m.st.sinks?0:1):0;if(wt||S.held===q.at||hint.t<.15)return;const p=spotOf(q.at),u=(clock*.75)%1;let x=p[0],y=p[1],dn=1;if(q.to!=null)x=mixn(p[0],xSill(q.to),cl(u*1.5-.2,0,1));else if(q.dx)x+=q.back?Math.sin(clock*4)*q.dx*42*K:cl(u*1.5-.2,0,1)*q.dx*62*K;else if(q.hold)dn=u<.15?0:1;else dn=u<.4?0:1;g.save();if(dn){g.strokeStyle='#fffaf0';g.lineWidth=4;g.globalAlpha=.9;g.beginPath();g.arc(x,y,(q.hold?16+u*20:20)*K,0,TAU);g.stroke()}g.globalAlpha=1;put('finger',x+3,y+(dn?0:9)*K,54*K,{a:-.12});g.restore()};
/* ---- fingers ---- */
let pr=null;const near=(x,y,p,r)=>Math.hypot(x-p[0],y-p[1])<r;
const hit=(x,y)=>{const s=S,rr2=42*K;if(s.wasp&&s.wasp.st!=='jam'&&s.wasp.st!=='out'&&vis.wx!=null&&near(x,y,[vis.wx,vis.wy],34*K+8))return'wasp';if(s.cat&&s.cat.st==='lie'&&near(x,y,slotAt(s.slots.indexOf(s.cat.on)),sw*.62))return'cat';if(s.cat&&(s.cat.st==='walk'||s.cat.st==='eat')&&near(x,y,[xSill(s.cat.x),sy-24*K],36*K))return'cat';
 if(s.wedge&&(y<wY-R*.3)&&near(x,y,[cx,wY-R*.6],36*K)&&y>sy+16*K&&!['cat','octo'].includes(s.wedge.id))return s.wedge.id;
 if(y>sy-84*K&&y<sy+18*K){let b=null,bd=rr2;for(const l of s.loose){if(l.gone||l.id==='mat')continue;if(s.wedge&&s.wedge.id===l.id)continue;const d=Math.abs(xSill(l.x)-x)-(l.id==='cake'?10:0);if(d<bd){bd=d;b=l.id}}if(s.thief&&s.thief.st==='in'){const d=Math.abs(xSill(s.thief.x)-x)-8;if(d<bd+4&&d<rr2)return'thief'}if(b)return b;const mt=get(s,'mat');if(mt&&Math.abs(xSill(mt.x)-x)<54*K&&y>sy-30*K)return'mat'}
 if(s.thief&&s.thief.st==='in'&&s.thief.k==='octo'&&x<xSill(s.thief.x)+20&&Math.abs(y-sy+24*K)<40*K)return'thief';
 const inW=near(x,y,[cx,wY],R*.78);if(!inW)for(let i=0;i<4;i++){const id=s.slots[i];if(!id)continue;const p=slotAt(i);if(Math.abs(x-p[0])<sw/2+5&&Math.abs(y-p[1])<sh/2+4)return id}
 if(near(x,y,[cx,wY],R*1.12)||(y>sy+16*K&&Math.abs(x-cx)<R*1.05))return'wheel';return null};
const down=e=>{wake();if(scr==='result'){skipCards();return}if(scr==='fin'){return}if(scr!=='trip'||panel||!S)return;if(pr)return;const x=e.clientX,y=e.clientY;wait=0;pr={id:e.pointerId,x,y,t:performance.now(),k:null,moved:0};if(S.ph!=='go')return;const k=hit(x,y);const c=vis.claw;if(!k){c.tap=.26;c.tx=x;c.ty=y;SND.tap();return}if(k==='wheel'){c.a=Math.atan2(y-wY,x-cx);if(!isFinite(c.a))c.a=-1.5}const v0=k==='wheel'?S.w:S.val[k]!==undefined?S.val[k]:(get(S,k)||{x:.5}).x;if(grab(S,k)){pr.k=S.held;pr.v0=v0;if(k==='wheel'){c.w0=S.w;if(near(x,y,[cx,wY],14))c.a=-1.4}if(!S.held){c.tap=.26;c.tx=x;c.ty=y}}else{c.tap=.2;c.tx=x;c.ty=y;SND.tink()}events()};
const gain=k=>k==='wheel'?1/(R*.95):S.slots.includes(k)?1/(sw*.95):1/(W-44);
const drag=e=>{if(!pr||e.pointerId!==pr.id||!S)return;const dx=e.clientX-pr.x,dy=e.clientY-pr.y;if(!pr.gone&&performance.now()-pr.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)&&e.pointerType!=='mouse'){pr.gone=1;if(S.held)cancel(S);return}if(pr.gone||!pr.k||S.held!==pr.k)return;move(S,pr.v0+dx*gain(pr.k))};
const lift=e=>{if(!pr||e.pointerId!==pr.id)return;if(!pr.gone&&S&&S.held&&S.held===pr.k)drop(S);pr=null;if(S&&S.ev.length&&scr==='trip')events()};
/* the feed took the finger: as if it had never come down, and nothing goes on until the next touch */
const taken=e=>{if(!pr||e&&e.pointerId!==pr.id)return;if(S&&S.held)cancel(S);pr=null;if(scr==='trip'&&S&&S.ph==='go')wait=1};
const keys={};const onKey=(e,d)=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;if(d&&k==='Escape'){if(panel)close();else if(scr==='trip')pausePanel();return}if(!d)keys[k]=0;if(scr!=='trip'||panel||!S)return;const map={ArrowLeft:'wheel',ArrowRight:'wheel',a:'wheel',d:'wheel',' ':'horn',h:'horn',p:'pump'},t=map[k];if(!t)return;e.preventDefault();wake();wait=0;keys[k]=d;if(d&&!e.repeat){if(t==='wheel'){if(S.held!=='wheel'&&!pr){vis.claw.a=-1.4;if(grab(S,'wheel')){vis.claw.w0=S.w}}}else if(S.slots.includes(t)&&!pr)grab(S,t)}if(!d&&!pr){if(t==='wheel'){if(!keys.ArrowLeft&&!keys.ArrowRight&&!keys.a&&!keys.d&&S.held==='wheel')drop(S)}else if(S.held===t)drop(S)}};
const steerKeys=dt=>{if(pr||!S||S.held!=='wheel')return;const l=keys.ArrowLeft||keys.a,r=keys.ArrowRight||keys.d;if(l||r)move(S,S.w+((r?1:0)-(l?1:0))*dt*3.4)};
/* ---- the numbers they hold up ---- */
const endTrip=()=>{for(const k in keys)keys[k]=0;const s=S,b0=m.btn,q=s.q;res=settle(m,s);res.b0=b0;res.t=0;res.ok=res.r.ok;res.shown=0;res.q=q;res.ui=0;scr='result';pr=null;hint=null;$('res').innerHTML='';soon(['p_quill','card','ring','shell',...(res.prize?.it?[THINGS[res.prize.it].k==='i'?'i_'+res.prize.it:res.prize.it]:[])]);save();ui()};
const skipCards=()=>{if(res&&!res.ui){res.t=Math.max(res.t,.5+res.r.marks.length*.62);while(res.shown<res.r.marks.length){res.shown++;SND.card(res.r.marks[res.shown-1].v)}}};
/* one length of sea or pier after another, as far as the window goes; a phone needs only one */
const seaRow=(im,dx,y,h)=>{if(W<=900){g.drawImage(im,-200+dx,y,W+400,h);return}for(let x=-200+dx;x<W;x+=SEAW-2)g.drawImage(im,x,y,SEAW,h)};
const pierRow=(y,h)=>{if(W<=SW*1.05){g.drawImage(BK.pier,L-6,y,SW+12,h);return}const w=420*K;for(let x=((cx-w/2)%w)-w;x<W;x+=w-3)g.drawImage(BK.pier,x,y,w,h)};
const drawResult=dt=>{const r=res,M=r.r.marks,n=M.length;r.t+=dt;const y0=it,P=SCENE.p,floor=it+A*.6;g.fillStyle=P.a;g.fillRect(0,0,W,H);g.drawImage(BK.sky,-20,0,W+40,floor*.62);const hy=floor*.52;if(P.sun)put('sun',cx+SW*.4,y0+96*K,64*K,{a:clock*.05});if(P.moon)put('moon',cx+SW*.4,y0+90*K,56*K);for(let i=0;i<3;i++)put('cloud',((i*.37+clock*.006*(i+1)+.1)%1.3-.15)*W,y0+(70+i*46)*K,(130-i*20)*K,{al:P.moon?.25:.95});if(W>SW*1.05){g.drawImage(BK.hill,-W*.06,hy-74*K,W*.52,104*K);g.save();g.translate(W*1.08,0);g.scale(-1,1);g.drawImage(BK.hill,0,hy-52*K,W*.44,80*K);g.restore()}else g.drawImage(BK.hill,cx-SW*.7,hy-60*K,SW*.9,90*K);
 const roll=(i,y,k)=>seaRow(BK.sea[i%3],Math.sin(clock*.6+i*2)*24,y+Math.sin(clock*1.5+i)*3,96*k);for(let i=0;hy+i*22*K<floor+20*K;i++)roll(i,hy+i*22*K,.6+i*.09);
 if(r.ok){/* a pier */put('rival_me',cx-SW*.3,hy+52*K+Math.sin(clock*1.6)*2,150*K);g.fillStyle='#6d4228';{const n=Math.ceil(W/SW*2)+1;for(let i=-n;i<=n;i++)g.fillRect(cx+i*SW*.23-6*K,floor,12*K,H)}pierRow(floor-9*K,40*K)}
 const w=Math.min((SW-16)/n,96*K);for(let i=0;i<n;i++){const q=M[i],x=cx+(i-(n-1)/2)*Math.min((SW-10)/n,118*K),up=cl((r.t-.45-i*.62)*5,0,1),bob=r.ok?0:Math.sin(clock*1.8+i*1.4)*6*K,yy=(r.ok?floor-3*K:floor+18*K)+bob;const md=up<1?0:q.v>=8?2:q.v<=4?-1:0;
  if(up>0){const cw=54*K*cl(w/84,.75,1.2),cy=yy-w*1.18-26*K*up,s=spr('card');g.save();g.translate(x,mixn(yy-w*.6,cy-cw*.35,up));g.rotate(Math.sin(clock*2+i)*.05);g.scale(1,1);g.fillStyle='#b9803f';g.fillRect(-3,0,6,cw*1.3);g.drawImage(s,-cw/2,-cw*.63,cw,cw*1.27);txt(String(q.v),0,2,cw*.62,q.v>=8?'#2f8a4a':q.v<=4?'#c8301e':INK);g.restore();if(r.shown<=i){r.shown=i+1;SND.card(q.v);burst(x,cy-20,q.v>=9?16:q.v>=6?7:2,['#ffd35c','#e2492f','#fff6dc'],160)}}
  who(q.c,x,yy+(r.ok?4*K:8*K),w,{i,mood:md,hop:r.ok&&md>1,shut:q.c==='doz'&&q.v>3});if(!r.ok){const rs=spr('ring'),rw=w*1.02;g.drawImage(rs,0,14*1.5,rs.width,rs.height-21,x-rw/2,yy-w*.34,rw,rw*.62)}}
 if(!r.ok){for(let i=0;floor+(4+i*30)*K<H;i++)roll(i+1,floor+(4+i*30)*K,1);put('duckg',cx+SW*.33+Math.sin(clock)*8,floor+50*K+Math.sin(clock*1.7)*5,44*K)}else for(let i=0;floor+(34+i*30)*K<H;i++)roll(i,floor+(34+i*30)*K,1);
 const t1=.6+n*.62,rb=r.r.rib;if(r.t>t1){if(r.ok){const top=y0+Math.max(66,A*.1);for(let i=0;i<3;i++){const u=cl((r.t-t1-i*.22)*5,0,1);if(u<=0)continue;if(i<rb&&!(r.rs>i)){r.rs=i+1;SND.ribbon(i);burst(cx+(i-1)*62*K,top,14,['#ffd35c','#fff6dc','#e2492f'],180)}const z=24*K*(i<rb?u+Math.sin(u*Math.PI)*.4:.85),x=cx+(i-1)*62*K,on=i<rb;g.fillStyle=on?'#b9301c':'#8d858b';g.beginPath();g.moveTo(x-z*.5,top);g.lineTo(x-z*.75,top+z*1.8);g.lineTo(x,top+z*1.3);g.lineTo(x+z*.75,top+z*1.8);g.lineTo(x+z*.5,top);g.fill();g.fillStyle=on?'#e2492f':'#a9a0a4';g.beginPath();for(let j=0;j<24;j++){const a=j*TAU/24,q=z*(j%2?.88:1);g.lineTo(x+Math.cos(a)*q,top+Math.sin(a)*q)}g.fill();if(on){g.fillStyle='#ffd35c';g.beginPath();g.arc(x,top,z*.55,0,TAU);g.fill()}}}
  if(!r.ui&&r.t>t1+(r.ok?.7:.1)){r.ui=1;if(rb===3)SND.win();resUi()}}
 drawFx(dt)};
const resUi=()=>{const r=res,g1=[];const card=(k,b,s)=>`<div class="got">${k?pic(k,50,48):''}<span><b>${b}</b><small>${s}</small></span></div>`;const tail=r.q.drawn?'':r.newDare?` <br>Dare done: ${esc(DARES[r.q.dare][0])}`:'';
 if(r.ok){g1.push(card('shell',`+${r.r.pay+r.tricks.length*5} shells`,r.q.drawn?`Trip ${r.q.drawn} from the hat. ${r.r.sum} points.`:(r.newDare?'':'Numbers, buoys and parcels.')+(tail?tail.replace(/^ <br>/,''):'')));if(r.prize?.it)g1.push(card(r.prize.it,esc(THINGS[r.prize.it].n),esc(THINGS[r.prize.it].s)));if(r.prize?.col!=null)g1.push(card('col'+r.prize.col,COLOURS[r.prize.col][0],'A new colour for your claw.'));if(r.lost?.it)g1.push(card(r.lost.it,esc(THINGS[r.lost.it].n),'Left behind on a seat. '+esc(THINGS[r.lost.it].s)));if(r.lost?.col!=null)g1.push(card('col'+r.lost.col,COLOURS[r.lost.col][0],'Somebody left a pot of colour behind.'));if(r.prize?.btn)g1.push(card('shell','+'+r.prize.btn,'You have every colour already.'))}
 else g1.push(card('duckg','Everybody can swim',`It happens. +${r.r.pay} shells for style.`+((m.sunk[r.q.id]||0)>=2?' The boat has been patched: bumps let in less.':'')));
 /* a small phone has room for two cards, so the rest take turns */
 const room_=Math.max(1,Math.floor((A*.4/Z-58)/82));res.cards=g1;res.ci=0;res.cn=room_;resShow()};
const resShow=()=>{const r=res,L2=r.cards.slice(r.ci,r.ci+r.cn),more=r.ci+r.cn<r.cards.length;$('res').innerHTML=L2.join('')+(more?`<button class="big" data-a="more">Next</button>`:r.ok?`<button class="big" data-a="on">${m.done[31]&&!m.end?'She stands up':'Go on'}</button>`:`<div class="two"><button class="big" data-a="again">Once more</button><button class="big alt" style="flex:.8;width:auto;min-height:56px" data-a="on">Harbour</button></div>`);paintPics($('res'));ui()};
ART.rival_me=[190,150,p=>{p.r('#f6e6c4',46,26,98,58,9,13);p.r('#e2492f',38,20,114,14,6,7);for(const x of [62,92,122])p.e('#3a4a68',x,56,11,12,6,0,{dig:1,h:.4});p.r('#ffd35c',84,0,20,24,5,8);p.b('#e2492f',[[2,80],[96,88],[188,78],[170,140],[96,150],[22,142]],20);p.l('#f6e6c4',[[10,94],[96,101],[180,92]],8)}];
/* ---- the harbour ---- */
const harbour=()=>{if(m.done[31]&&!m.end){finale();return}const q=nextQ();dress(q);S=null;SCENE.d=2;scr='harbour';res=null;FX.length=0;save();const can1=TK.some(k=>THINGS[k].cost&&!m.own[k]&&THINGS[k].cost<=m.btn);
 $('nav').innerHTML=`<button class="big" data-a="go">${q.drawn?'Pull a trip from the hat':'Cast off'}<small>${esc(q.drawn?q.n+' · best '+m.best:CROSS[q.cr].n+' · '+q.n)}</small></button><div class="row"><button class="sb" data-a="desk">${pic('sandwich',40,36)}Desk</button><button class="sb" data-a="stall">${pic('jam',40,36)}Stall${can1?'<i>!</i>':''}</button><button class="sb" data-a="map">${pic('rival_me',40,36)}Trips</button><button class="sb" data-a="log">${pic('p_quill',40,36)}Log</button></div>`;paintPics($('nav'));ui()};
const drawHarbour=dt=>{world(dt);g.drawImage(BK.room,0,0,W,H);
 /* the next passengers wait outside the window */
 g.save();g.beginPath();rr(g,9,wy0+4,W-18,wy-wy0-4,24);g.clip();const c=SCENE.cast,n=c.length,f=wy-6*K,w=Math.min((SW-40)/n,(wy-wy0)*.42,92*K);pierRow(f-10*K,44*K);for(let i=0;i<n;i++)who(c[i],cx+(i-(n-1)/2)*Math.min((SW-30)/n,110*K),f-4*K,w,{i,shut:c[i]==='doz',lx:Math.sin(clock*.6+i)*.8,ly:.3,a:Math.sin(clock*1.2+i*2)*.03});const qi=c.indexOf('quill');if(qi>=0){const x=cx+(qi-(n-1)/2)*Math.min((SW-30)/n,110*K);if(!m.end||m.end==='mate')put('clawmini',x+w*.42,f-4*K,w*.42,{a:Math.sin(clock*1.3)*.25})}g.restore();
 if(m.end==='wall')put('clawmini',cx,wy0+42*K,44*K,{a:.2});hangs();const it2=m.kit.filter(k=>k!=='teapot');it2.forEach((k,i)=>put(k,xSill([.14,.4,.7][i]),sy,wide(k)));drawFx(dt)};
/* ---- cards that lie over everything; long ones are pages ---- */
const PG={n:0,of:1};let sheetF=null,pick=null;
const sheet=(name,f)=>{panel=name;sheetF=f;PG.n=0;pick=null;redraw()};
const redraw=()=>{const h=sheetF();$('sheet').className=(H-it-ib-46)/Z<560?'slim':'';$('sheet').innerHTML=h+(PG.of>1?`<div class="pg"><button data-a="pg" data-n="-1" aria-label="Page before"${PG.n?'':' disabled'}>‹</button><span>${PG.n+1} of ${PG.of}</span><button data-a="pg" data-n="1" aria-label="Next page"${PG.n<PG.of-1?'':' disabled'}>›</button></div>`:'');$('veil').hidden=false;paintPics($('sheet'));ui()};
const close=()=>{panel=null;$('veil').hidden=true;$('sheet').innerHTML='';if(scr==='harbour')harbour();else if(scr==='trip')wait=S&&S.ph==='go'?1:0;ui()};
const X='<button class="x" data-a="close" aria-label="Close">✕</button>';
const rows=()=>{const a=(H-it-ib-46)/Z;return Math.max(2,Math.floor((a-(a<560?206:222))/(a<560?60:74)))};
const pages=(L2,n)=>{PG.of=Math.max(1,Math.ceil(L2.length/n));PG.n=cl(PG.n,0,PG.of-1);return L2.slice(PG.n*n,PG.n*n+n)};
const pausePanel=()=>{if(!S||S.ph!=='go')return;for(const k in keys)keys[k]=0;if(S.held)cancel(S);pr=null;sheet('pause',()=>{PG.of=1;return`<h2>${esc(S.q.n)}</h2><p>${S.q.drawn?'From the hat.':'Dare: '+esc(DARES[S.q.dare][0])+(m.dare[S.q.id]?' (done)':'')}</p><button class="big" data-a="close">Go on</button><div style="height:10px"></div><button class="big alt" data-a="leave">Back to the harbour</button>`})};
const deskPanel=()=>sheet('desk',()=>{const q=nextQ(),sl=slotsFor(q,m.pos),tab=PG.n;PG.of=3;const L2=THK('l').filter(k=>k!=='teapot'&&(m.own[k]||THINGS[k].cost||['sandwich','jam','paper'].includes(k))),H2=THK('h');
 if(tab===0){const n=L2.filter(k=>m.own[k]);return`${X}<h2>On the sill</h2><p>${pick?esc(THINGS[pick].s):'Take up to three.'}</p><div class="gr">${n.map(k=>`<button data-a="kit" data-k="${k}" class="${m.kit.includes(k)?'on':''}">${pic(k,48,44)}${esc(THINGS[k].n)}</button>`).join('')}${n.length?'':'<div style="grid-column:1/-1">Nothing yet. Trips and the stall fill it.</div>'}</div>`}
 if(tab===1){const n=H2.filter(k=>m.own[k]);return`${X}<h2>In the window</h2><p>${pick&&THINGS[pick].k==='h'?esc(THINGS[pick].s):'Hang up to two.'}</p><div class="gr">${n.map(k=>`<button data-a="hang" data-k="${k}" class="${m.hang.includes(k)?'on':''}">${pic(k,48,44)}${esc(THINGS[k].n)}</button>`).join('')}${n.length?'':'<div style="grid-column:1/-1">Nothing hangs here yet.</div>'}</div><h3>Your claw</h3><div class="gr" style="grid-template-columns:repeat(6,1fr)">${m.col.map(i=>`<button style="min-height:46px;background:${COLOURS[i][1]}" data-a="col" data-n="${i}" class="${m.use===i?'sel':''}" aria-label="${COLOURS[i][0]}">${m.use===i?'✓':''}</button>`).join('')}</div>`}
 return`${X}<h2>Around the wheel</h2><p>Tap two to swap them.</p><div class="gr two">${sl.map((k,i)=>`<button data-a="slot" data-n="${i}" class="${pick===i?'sel':''}">${k?pic(k,60,48)+esc(THINGS[k].n):'empty'}</button>`).join('')}</div>`});
const stallPanel=()=>sheet('stall',()=>{const L2=[...THK('l'),...THK('h')].filter(k=>THINGS[k].cost).sort((a,b)=>!!m.own[a]-!!m.own[b]||THINGS[a].cost-THINGS[b].cost),v=pages(L2,rows());return`${X}<h2>The stall</h2><p>4 trips in 10 leave a lost thing behind. Never 3 without.</p>${v.map(k=>{const t=THINGS[k],o=m.own[k];return`<button class="it ${o?'on':m.btn>=t.cost?'buy':'no'}" data-a="buy" data-k="${k}">${pic(k)}<span><b>${esc(t.n)}</b><small>${esc(t.s)}</small></span><em>${o?'Yours':`<span class="sh"></span> ${t.cost}`}</em></button>`}).join('')}`});
const mapPanel=()=>{const at=Math.min(7,Math.floor(Math.min(31,upto(m))/4));sheet('map',()=>{PG.of=8;const c=CROSS[PG.n],u=upto(m);return`${X}<h2>${esc(c.n)}</h2><p>${esc(c.s)}</p>${TRIPS.slice(PG.n*4,PG.n*4+4).map(q=>{const o=q.id<=u;return`<button class="it ${o?(m.done[q.id]?'':'on'):'no'}" data-a="trip" data-n="${q.id}"${o?'':' disabled'}>${pic(m.done[q.id]?'rib'+(m.rib[q.id]||0):o?'rival_me':'ring')}<span><b>${o?esc(q.n):'Later'}</b><small>${o?(m.dare[q.id]?'✓ ':'Dare: ')+esc(DARES[q.dare][0]):'After the trip before it'}</small></span><em>${o?'Sail':'…'}</em></button>`}).join('')}`});PG.n=at;redraw()};
const ICON={bread:'sandwich',sweet:'jam',shove:'duck',puff:'horn',block:'cactus',news:'paper',whack:'wasp',feed:'gull',brew:'teapot',call:'sing',catw:'cat',arms:'octo',hush:'cosy',love:'magnet',prick:'cactus',queue:'squeak',dry:'brolly',slice:'slice',lull:'radio',stay:'mat',rail:'tin',flash:'glow',tight:'rock',kiss:'buoy'};
const logPanel=()=>sheet('log',()=>{const n=Math.max(2,Math.floor(((H-it-ib-46)/Z-58-168)/((H-it-ib-46)/Z<560?74:88)))*3,tp=Math.ceil(TRK.length/n),pp=Math.ceil(CK.length/n);PG.of=tp+pp;PG.n=cl(PG.n,0,PG.of-1);const isT=PG.n<tp,v=isT?TRK.slice(PG.n*n,PG.n*n+n):CK.slice((PG.n-tp)*n,(PG.n-tp)*n+n),has=k=>isT?m.tr[k]:m.met[k];
 const line2=pick&&v.includes(pick)?(has(pick)?(isT?TRICKS[pick][1]:CAST[pick].l):isT?'Not found out yet.':'Still on land.'):isT?`${Object.keys(m.tr).length} of ${TRK.length}. Most things have a second job.`:`${Object.keys(m.met).length} of ${CK.length} met.`;
 return`${X}<h2>${isT?'Found out':'Passengers'}</h2><p>${esc(line2)}</p><div class="gr three">${v.map(k=>{const pc=pic(isT?ICON[k]:'p_'+k,48,44);return`<button data-a="tell" data-k="${k}" class="${pick===k?'sel ':''}${has(k)?'on':''}">${has(k)?pc:pc.replace('data-pic','data-dim="1" data-pic')}${has(k)?esc(isT?TRICKS[k][0]:CAST[k].n):'?'}</button>`}).join('')}</div>`});
/* ---- the ending ---- */
const FIN=[['Mrs Quill is the last to leave. She puts something on the table.','Go on'],['“Best game I ever won. Worst thing I ever owned. It pinches.”','Go on'],['“A captain who gets that boat across with one of these… It’s yours. What will you do with it?”',''],
 {on:['It still fits. The wheel stays where you leave it now, for a while.','Wave with both'],mate:['“Me? Crew?” She holds it like a tool, not a prize. She will see to what you can’t reach.','Welcome aboard'],wall:['You hang it over the window. One claw got you here. Points count double from now on.','Admire it']}];
const finale=()=>{S=null;scr='fin';fin={i:0,t:0,ch:''};SCENE.cr=7;outside();soon(CK.map(c=>'p_'+c));finUi();save()};
const finUi=()=>{const f=fin,q=f.ch?FIN[3][f.ch]:FIN[f.i];$('fin').innerHTML=`<p>${esc(q[0])}</p>`+(f.ch||q[1]?`<button class="big" data-a="fin">${esc(q[1])}</button>`:`<button class="big" data-a="end" data-k="on">Put it on</button><div class="two"><button class="big alt" data-a="end" data-k="mate">“Keep it. Be my crew.”</button><button class="big alt" data-a="end" data-k="wall">Hang it on the wall</button></div>`);ui()};
const drawFin=dt=>{const f=fin;f.t+=dt;const P=PAL[7],fl=it+A*(A<520?.44:.52),day=f.ch?cl((f.t)*.35,0,1):0;const G=g.createLinearGradient(0,0,0,fl);G.addColorStop(0,mix('#232a5a','#7fc4ea',day));G.addColorStop(1,mix('#6a4a80','#ffe2b8',cl(day+.3,0,1)));g.fillStyle=G;g.fillRect(0,0,W,H);put(day>.5?'sun':'moon',cx+SW*.28,it+80*K+(day<.5?day:1-day)*120*K,66*K);for(let i=0;i<3;i++)put('cloud',((i*.4+clock*.005*(i+1))%1.3-.15)*W,it+(70+i*40)*K,120*K,{al:.25+day*.7});for(let i=0;i<4;i++)seaRow(BK.sea[i%3],Math.sin(clock*.6+i*2)*24,fl-64*K+i*18*K+Math.sin(clock*1.5+i)*3,70);pierRow(fl-6*K,44*K);if(W>SW*1.05){g.fillStyle='#22356f';g.fillRect(0,fl+32*K,W,H)}for(let i=0;fl+(34+i*40)*K<H;i++)seaRow(BK.sea[i%3],Math.sin(clock*.6+i)*24,fl+(34+i*40)*K-Math.max(0,K-1)*22-(W>SW*1.05?12:0),100*Math.max(1,K));
 if(f.ch){const c=CK.filter(k=>k!=='quill'),n=c.length;c.forEach((k,i)=>{const row=i<10?0:1,nn=row?n-10:10,j=row?i-10:i,u=cl(f.t*4-i*.22,0,1);if(u<=0)return;const w=SW/(nn+.6)*1.12,x=cx+(j-(nn-1)/2)*SW/(nn+.5),y=fl-(row?64:112)*K+(1-u)*60;g.save();g.globalAlpha=u;who(k,x,y,w,{i,mood:2,hop:1,shut:k==='doz'});if(u>=1){const cw=w*.52;g.drawImage(spr('card'),x-cw/2,y-w*1.75,cw,cw*1.2);txt('10',x,y-w*1.75+cw*.6,cw*.55,'#2f8a4a')}g.restore()})}
 const w=108*K,qx=cx+SW*.2;who('quill',qx,fl,w,{mood:f.ch?2:0,hop:!!f.ch,lx:-.8});const me=cx-SW*.2;put('crab',me,fl+2,150*K,{sy:1+Math.sin(clock*2)*.015});for(const q of [-1,1])eye(me+q*17*K,fl-104*K,11*K,.7,f.i<3&&!f.ch?.5:-.2,blinkOf(2));
 const cy=f.i===0?mixn(fl-140*K,fl-6*K,cl(f.t*1.4,0,1)):fl-6*K;if(!f.ch)put('clawmini',cx,cy,58*K,{a:.2});else if(f.ch==='on')put('clawmini',me+66*K,fl-44*K-Math.abs(Math.sin(clock*5))*16*K,62*K,{a:.4+Math.sin(clock*5)*.4,sx:-1});else if(f.ch==='mate')put('clawmini',qx+50*K,fl-30*K-Math.abs(Math.sin(clock*5))*12*K,56*K,{a:Math.sin(clock*5)*.4});else{put('rival_me',cx,fl-24*K,150*K);put('clawmini',cx,fl-104*K,46*K,{a:.15})}
 put('clawmini',me-66*K,fl-40*K-(f.ch?Math.abs(Math.sin(clock*5+1))*16*K:0),62*K,{a:-.3});if(f.ch&&!calm&&R1()<dt*14)fx({k:'dot',x:R1()*W,y:it-5,vy:90,vx:(R1()-.5)*40,c:['#ffd35c','#e2492f','#7fcfb0','#f9b8a0','#fff6dc'][Math.floor(R1()*5)],z:6,l:4});drawFx(dt)};
ART.crab=[150,110,p=>{for(const q of [-1,1]){for(let i=0;i<3;i++)p.l('#c93d26',[[75+q*(30+i*8),80],[75+q*(56+i*8),84+i*4],[75+q*(50+i*12),108]],8);p.l('#e2492f',[[75+q*17,40],[75+q*17,12]],9);p.e('#fff6ea',75+q*17,10,12)}p.b('#e2492f',[[22,78],[32,42],[75,28],[118,42],[128,78],[110,102],[75,108],[40,102]],30);p.l('#7a1c10',[[58,82],[75,90],[92,82]],4);p.b('#3f73b8',[[50,34],[54,18],[75,12],[96,18],[100,34],[75,30]],8);p.e(BRASS,75,24,5)}];
/* ---- presses on cards and buttons ---- */
const act=(a,k,n)=>{if(a==='pg'){PG.n+=n;pick=null;SND.tap();redraw();return}if(a==='close'){SND.tap();close();return}if(a==='leave'){panel=null;S=null;SND.tap();$('veil').hidden=true;harbour();return}
 if(a==='go'){SND.dock();go(nextQ());return}if(a==='trip'){SND.dock();$('veil').hidden=true;go(TRIPS[n]);return}if(a==='again'){SND.dock();go(res.q);return}if(a==='on'){SND.tap();harbour();return}if(a==='more'){SND.tap();res.ci+=res.cn;resShow();return}
 if(a==='desk'){SND.tap();deskPanel();return}if(a==='stall'){SND.tap();stallPanel();return}if(a==='map'){SND.tap();mapPanel();return}if(a==='log'){SND.tap();logPanel();return}
 if(a==='kit'||a==='hang'){const L2=a==='kit'?m.kit:m.hang,mx=a==='kit'?3:2,i=L2.indexOf(k);if(i>=0)L2.splice(i,1);else{if(L2.length>=mx)L2.shift();L2.push(k)}pick=k;SND.drop();SND.grab();save();redraw();return}if(a==='tell'){pick=pick===k?null:k;SND.tap();redraw();return}if(a==='col'){m.use=n;setClaw();SND.wedge();save();redraw();return}
 if(a==='slot'){if(pick===null){pick=n;SND.tap()}else{const s=slotsFor(nextQ(),m.pos),t=s[pick];s[pick]=s[n];s[n]=t;s.forEach((x,i)=>{if(x)m.pos[x]=i});pick=null;SND.wedge();save()}redraw();return}
 if(a==='buy'){if(m.own[k])return;if(buy(m,k)){SND.buy();save();redraw()}else SND.tink();return}
 if(a==='fin'){SND.tap();if(fin.ch){scr='harbour';harbour();return}fin.i++;fin.t=0;finUi();return}if(a==='end'){m.end=k;fin.ch=k;fin.t=0;if(k==='on')m.btn+=0;SND.win();save();finUi()}};
/* ---- the loop ---- */
let raf=0,lastT=0,slowN=0;
const tick=dt=>{clock+=dt;for(let i=TQ.length-1;i>=0;i--)if((TQ[i].t-=dt)<0){TQ[i].d.remove();TQ.splice(i,1)}vis.shake=Math.max(0,vis.shake-dt*2.6);if(scr!=='trip'||!S||panel||wait)return;const k=teach(dt);acc+=dt*k;let n=0;steerKeys(dt);const cap=SPEED>1?400:8;while(acc>=DT&&n<cap){acc-=DT;n++;step(S);if(S.glad>0)S.glad-=DT;if(S.ph==='done')break}if(n>=cap)acc=0;events();if(pr&&pr.k&&S.held!==pr.k)pr.k=null;
 if(vis.q){vis.q.t+=dt;if(vis.q.t>3.2)vis.q=null}else if(S.ph==='go'){quip-=dt;if(quip<0){quip=11+R1()*8;if(!S.wasp&&!S.thief&&!hint&&S.dist>6){const c=S.cast[Math.floor(R1()*S.cast.length)],w=CAST[c].say.filter(x=>x!==vis.ql),x=w[Math.floor(R1()*w.length)];if(x){vis.ql=x;vis.q={id:c,s:x,t:0}}}}}
 if(S.ph==='done')endTrip()};
const paint=dt=>{room();outside();if(!BK.pier)BK.pier=clay(420,44,p=>{for(let i=0;i<9;i++)p.r(i%2?'#b97844':'#c98a54',i*47-1,4,45,34,5,8)});g.setTransform(DPR,0,0,DPR,0,0);if(scr==='result'&&res){drawResult(dt);return}if(scr==='fin'&&fin){drawFin(dt);return}if(scr==='harbour'){drawHarbour(dt);return}if(!S)return;
 const sh2=vis.shake*(calm?.15:1);g.save();if(sh2>0)g.translate(Math.sin(clock*70)*7*sh2,Math.cos(clock*61)*5*sh2);world(dt);g.drawImage(BK.room,0,0,W,H);hangs();mirror();gauge();sill(dt);line();desk(dt);waspDraw(dt);
 if(S.held&&S.held!=='wheel'&&!S.slots.includes(S.held)){const l=get(S,S.held);if(l)item(l)}claw(dt);drawFx(dt);drawHint();
 if(S.ph==='sink'){const u=cl(S.over/4.2,0,1),y=H-(H-wy0)*u*1.1;g.fillStyle='rgba(74,168,216,.6)';g.beginPath();g.moveTo(-20,H+20);for(let i=0;i<=30;i++)g.lineTo(-20+i/30*(W+40),y+Math.sin(clock*2.4+i*.7)*7);g.lineTo(W+20,H+20);g.fill();for(let i=0;i<9;i++){const yy=H-((clock*70+i*97)%(H-y+1));g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.arc(((i*.618)%1)*W,yy,4+i%4*2,0,TAU);g.stroke()}}
 if(wait&&(clock%1.6)<1.3){put('finger',cx+4,wY-6,58*K,{a:-.12});g.strokeStyle='#fffaf0';g.lineWidth=4;g.beginPath();g.arc(cx,wY-8,(18+(clock%1.6)*14)*K,0,TAU);g.stroke()}g.restore()};
const frame=now=>{raf=requestAnimationFrame(frame);let dt=(now-lastT)/1000;lastT=now;if(!(dt>0))return;if(dt>.027&&dt<.2)slowN++;else if(slowN>0)slowN-=.5;if(slowN>80&&LOW<2&&SPEED===1){LOW++;slowN=0;size()}dt=Math.min(dt,.1)*SPEED;press1();tick(dt);paint(Math.min(dt,.1));hums(S);if(!panel||scr!=='trip')music()};
const back=()=>{if(scr==='trip'&&S&&S.ph==='go'&&S.t>.4)wait=1};
const pause=()=>{live=false;cancelAnimationFrame(raf);raf=0;if(S&&S.held)cancel(S);pr=null;if(scr==='trip'&&S&&S.ph==='go'&&S.t>.4)wait=1;for(const k in keys)keys[k]=0;save();hums(null);if(AC)AC.suspend().catch(()=>{})};
const resume=()=>{live=true;if(!raf){lastT=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!mute)AC.resume().catch(()=>{})};
const setMute=v=>{mute=!!v;drawSnd();save();if(mute){if(AC)AC.suspend().catch(()=>{})}else wake()};
const told=()=>scr==='trip'&&S?`On the trip "${S.q.n}", ${Math.round(cl(S.dist/S.q.len,0,1)*100)} percent across. ${upto(m)} of ${TRIPS.length} trips done.`:`${upto(m)} of ${TRIPS.length} trips done, ${Object.keys(m.tr).length} of ${TRK.length} odd uses found out.${m.end?' The ending has been seen.':''}`;
m=load();mute=!!m.mute;cv=$('c');g=cv.getContext('2d');const RM=matchMedia('(prefers-reduced-motion: reduce)');calm=RM.matches;RM.addEventListener('change',()=>{calm=RM.matches});size();setClaw();soon(NEED);
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}down(e)});cv.addEventListener('pointermove',drag);cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',taken);cv.addEventListener('lostpointercapture',taken);$('app').addEventListener('contextmenu',e=>e.preventDefault());
/* cards: a slide sideways turns the page */
let sw2=null,swiped=0;$('veil').addEventListener('pointerdown',e=>{sw2=[e.clientX,e.clientY]});$('veil').addEventListener('pointermove',e=>{if(!sw2||PG.of<2)return;const dx=e.clientX-sw2[0];if(Math.abs(dx)>42&&Math.abs(dx)>1.4*Math.abs(e.clientY-sw2[1])){sw2=null;swiped=performance.now();const n=PG.n+(dx<0?1:-1);if(n>=0&&n<PG.of)act('pg','',dx<0?1:-1)}});for(const k of ['pointerup','pointercancel'])$('veil').addEventListener(k,()=>{sw2=null});
$('app').addEventListener('click',e=>{if(performance.now()-swiped<500)return;const b=e.target.closest('[data-a]');if(!b||b.disabled)return;wake();act(b.dataset.a,b.dataset.k,b.dataset.n!=null?+b.dataset.n:0)});
$('snd').addEventListener('click',()=>{setMute(!mute);SND.tap()});$('quit').addEventListener('click',()=>{wake();SND.tap();if(S&&S.ph==='go')pausePanel()});
addEventListener('keydown',e=>onKey(e,1));addEventListener('keyup',e=>onKey(e,0));addEventListener('blur',()=>{for(const k in keys)keys[k]=0;if(S&&S.held&&!pr)drop(S)});
addEventListener('resize',()=>{size();if(panel&&sheetF)redraw();else if(scr==='result'&&res&&res.ui)resUi();ui()});document.addEventListener('visibilitychange',()=>document.visibilityState==='hidden'?pause():resume());addEventListener('pagehide',()=>save());
if(!m.done[0])go(TRIPS[0]);else harbour();
resume();

/* own.js */
// One Claw on the Wheel: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
// how the crab looks after a ferry by itself: one thing at a time, and the wheel whenever nothing else calls
let kept=null,sail_=0,job_=null,busy_=0;
const SAILED=[[2,7],[12,4],[4,9],[9,4],[1,26],[18,3],[28,3],[13,11],[25,3],[6,8],[17,16]];
const hard_=o=>!['buoy','box','gate'].includes(o.k)&&!o.hit&&!o.go;
const lane_=()=>{const L=S.ob.filter(o=>!o.hit&&o.z-S.dist>.05&&o.z-S.dist<3.4),lim=(S.q.wall||.95)-.08,n=L.find(o=>(o.k==='buoy'||o.k==='box')&&Math.abs(o.x-S.x)<(o.z-S.dist)*.8+.2);let x=n?n.x:S.x*.9;
 const B=L.filter(o=>hard_(o)&&o.z-S.dist<2.3),ok=x=>Math.abs(x)<lim&&B.every(o=>Math.abs(o.x-x)>o.w+.21);if(!ok(x))for(let d=.04;d<2;d+=.04){const a=S.x>x?1:-1;if(ok(x+a*d)){x+=a*d;break}if(ok(x-a*d)){x-=a*d;break}}return x};
const soon_=d=>S.ob.some(o=>hard_(o)&&o.z>S.dist-.05&&o.z-S.dist<d&&Math.abs(o.x-S.x)<o.w+.24);
// what calls loudest: [what to hold, is it done, where it goes]
const calls_=()=>{const has=k=>S.slots.includes(k),near=(k,d)=>S.ob.some(o=>o.k===k&&!o.hit&&!o.go&&o.z>S.dist&&o.z-S.dist<d),pot=get(S,'teapot'),cake=get(S,'cake'),jam=get(S,'jam');
 if(has('horn')&&S.ob.some(o=>o.k==='gate'&&!o.ask&&!o.hit&&o.z>S.dist&&o.z-S.dist<4.6))return['horn',()=>!S.ob.some(o=>o.k==='gate'&&!o.ask&&!o.hit&&o.z>S.dist&&o.z-S.dist<4.6)];
 const shy=()=>near('ducks',4)||near('boat',4)||near('seal',4);if(has('horn')&&shy())return['horn',()=>!shy()];
 if(cake&&Math.abs(cake.tilt)>.42)return['cake',()=>!get(S,'cake')||Math.abs(get(S,'cake').tilt)<.08];
 if(pot&&(pot.x<.1||pot.x>.84))return['teapot',()=>Math.abs(get(S,'teapot')?.x-.42)<.04,()=>.42];
 if(S.wasp&&S.wasp.st==='in'&&S.wasp.t>.8&&jam&&!(jam.open>0))return['jam',()=>S.heldT>.35];
 if(S.wasp&&S.wasp.st==='aim'&&S.wasp.t>.5&&!(jam&&jam.open>0))return['wasp',()=>1];
 if(S.thief&&S.thief.st==='in'&&S.thief.t>1)return['thief',()=>1];
 if(S.hand&&S.hand.st==='ask'&&S.hand.t>1&&get(S,S.hand.want))return[S.hand.want,()=>!S.hand||(get(S,S.held)?.x??1)>.9,()=>.95];
 if(S.water>.22&&has('pump'))return['pump',()=>S.water<.03];
 if(has('wiper')&&dirt(S)>.14)return['wiper',()=>dirt(S)<.02||S.heldT>3,()=>.5+Math.sin(S.heldT*7)*.55];
 if(has('heater')&&S.frost.reduce((a,b)=>a+b,0)>3)return['heater',()=>S.frost.reduce((a,b)=>a+b,0)<.4];
 if(S.phone&&S.phone.st==='ring'&&get(S,'phone'))return['phone',()=>!S.phone||S.phone.st!=='ring'];
 if(S.cat&&S.cat.st==='lie')return['cat',()=>!S.cat||S.cat.st!=='lie'];
 if(has('lamp')&&S.dark>.6&&S.dist-(S.lit_||0)>3.5){S.lit_=S.dist;const o=S.ob.find(o=>!o.hit&&o.z-S.dist>1.2)||{x:0};return['lamp',()=>S.heldT>.7,()=>cl(.5+(o.x-S.x)*.25,.1,.9)]}
 return null};
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 back,           // a trip under way stands still until the next touch
 rest:()=>panel?100:scr==='harbour'?32:0,
 tell:told,
 // one crossing after another, each with its own trouble. Water that gets in never gets far
 show:{
  start(){kept=m;m=fresh(11);m.use=kept.use;m.col=kept.col.slice();m.mute=kept.mute;for(const h of HINTS)m.seen[h[0]]=1;for(const k of TRK)m.tr[k]=1;m.kit=['sandwich','jam'];m.own={sandwich:1,jam:1};sail_=0;this.next()},
  next(){const [n,at]=SAILED[sail_++%SAILED.length];job_=null;busy_=0;go(TRIPS[n]);S.dist=at;for(const o of S.ob)if(o.z<at)o.hit=2;else if(hard_(o)&&o.z<at+1.9)o.hit=3;for(const e of S.evs)if(e.at>at+3&&e.at<at+40)e.at-=Math.min(6,(e.at-at)*.3)},
  step(){if(scr!=='trip'||!S||S.ph!=='go'||S.dist>SAILED[(sail_-1)%SAILED.length][1]+19){this.next();return}wait=0;S.water=Math.min(S.water,.62);S.leak=Math.min(S.leak,.01);if(S.numb>0)return;busy_-=.05;
   if(job_&&(S.held!==job_[0]||job_[1]()||soon_(1.3)&&S.heldT>.3&&job_[0]!=='horn')){if(S.held===job_[0])drop(S);job_=null;busy_=.45}
   if(!job_&&busy_<=0&&!soon_(1.5)){const c=calls_();if(c){job_=c;if(!grab(S,c[0])||!S.held){vis.claw.tap=.26;[vis.claw.tx,vis.claw.ty]=spotOf(c[0]);job_=null;busy_=.5}}}
   if(job_){if(job_[2]){const a=S.val[S.held]??get(S,S.held)?.x??.5;move(S,a+cl(job_[2]()-a,-.07,.07))}return}
   if(S.held!=='wheel'){if(S.held)drop(S);vis.claw.a=-1.4;if(grab(S,'wheel'))vis.claw.w0=S.w}
   if(S.held==='wheel'){const w=cl((lane_()-S.x)*2.6-S.vx*.45-S.wind*.1,-.95,.95);move(S,S.w+cl(w-S.w,-.14,.14))}},
  // somebody new sets off on the first crossing at once. Anybody else is back at the harbour
  end(){if(S)S.held=null;m=kept;kept=job_=null;pr=null;vis.shake=0;vis.heel=0;for(const q of TQ)q.d.remove();TQ.length=0;if(!m.done[0])go(TRIPS[0]);else harbour()}
 }
});

})();
