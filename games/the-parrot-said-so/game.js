/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM */
/* the rules. No page access; runs alone in Node. */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,okNum=v=>typeof v==='number'&&isFinite(v);
const ACTS=['rope','bell','left','right'],FLIP={rope:'bell',bell:'rope',left:'right',right:'left'};
/* a small seeded random; its state lives in the save */
const rnd=M=>{let t=M.seed=(M.seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(M,a)=>a[Math.floor(rnd(M)*a.length)];
const SEAS=[
 {n:'Home Water',t:'He just tries it.'},{n:'The Hat Sea',t:'He finds a hat.'},{n:'Sailcloth Bay',t:'He hides.'},{n:'The Echo Rocks',t:'He says it again.'},
 {n:'Gull Straits',t:'The captain changes the rules.'},{n:'Admiral’s Water',t:'Who is in charge today?'},{n:'Clear Water',t:'He sees something.'}];
/* a watch: s sea, n orders, w seconds for each, a what can be asked, f share of false ones, p the parrot's tricks, c the captain's own odd looks,
   r rules (g gull, m other way round, s sash), e echo, d both at once, g again, o hands off, k crest up, q how often a mate falls for it, b a large scene */
const WATCHES=[
 {n:'Your First Morning',s:0,n2:14,w:3.4,a:['bell','rope'],f:.36},
 {n:'Left Is That Way',s:0,n2:20,w:3.1,a:['left','right','bell','rope'],f:.36},
 {n:'The Soup Is On',s:0,n2:24,w:2.8,a:ACTS,f:.42},
 {n:'Hup, Hup, Hup',s:0,n2:28,w:2.3,a:ACTS,f:.42},
 {n:'The Rock with a Nose',s:0,n2:30,w:2.3,a:['left','right','left','right','rope'],f:.42,b:'rock'},
 {n:'A Very Short Captain',s:1,n2:26,w:2.6,a:ACTS,f:.46,p:['hat']},
 {n:'Nell Believes Him',s:1,n2:26,w:2.6,a:ACTS,f:.46,p:['hat',''],q:.55},
 {n:'Who Took My Hat',s:1,n2:28,w:2.5,a:ACTS,f:.46,p:['hat','beard'],c:['nohat',''],q:.4},
 {n:'Red Paint',s:1,n2:28,w:2.5,a:ACTS,f:.46,p:['paint','hat+paint'],c:['','green'],q:.4},
 {n:'The Floating Hat Shop',s:1,n2:32,w:2.35,a:ACTS,f:.48,p:['hat+paint','beard+paint','coat+hat','swap+hat'],c:['nohat+swap','green','nohat+green','bonnet'],q:.4,b:'hats'},
 {n:'Look at the Feet',s:2,n2:26,w:2.7,a:ACTS,f:.46,p:['sail'],c:['sail',''],q:.3},
 {n:'Somebody in the Barrel',s:2,n2:28,w:2.6,a:ACTS,f:.46,p:['barrel','sail'],c:['barrel','sail',''],q:.4},
 {n:'Hands Off',s:2,n2:25,w:2.5,a:ACTS,f:.4,p:['sail','hat+paint'],c:['','sail','nohat'],o:.2,q:.4},
 {n:'Thick as Soup',s:2,n2:27,w:2.5,a:ACTS,f:.46,p:['barrel+paint','sail+paint','coat+hat'],c:['barrel+green','sail','green'],o:.1,q:.45},
 {n:'The Storm',s:2,n2:29,w:2.5,a:ACTS,f:.46,p:['hat','coat+hat','sail','swap+hat'],c:['','nohat','sail','swap'],o:.08,q:.35,b:'storm'},
 {n:'Somebody Said It Twice',s:3,n2:27,w:2.3,a:ACTS,f:.3,p:['paint','hat+paint'],c:['','green'],e:.5,q:.3},
 {n:'Both at Once',s:3,n2:25,w:2.6,a:ACTS,f:.3,p:['','hat','paint'],c:['','green'],d:.5,q:.3},
 {n:'Again!',s:3,n2:27,w:2.6,a:ACTS,f:.4,p:['hat','paint'],c:[''],g:.32,q:.35},
 {n:'Not Again',s:3,n2:29,w:2.4,a:ACTS,f:.34,p:['sail','barrel','hat+paint'],c:['','sail','barrel'],g:.2,e:.3,d:.2,q:.4},
 {n:'The Whale Who Agreed',s:3,n2:31,w:2.4,a:ACTS,f:.3,p:['paint','hat+paint'],c:['','green','nohat'],g:.12,e:.45,d:.35,q:.3,b:'whale'},
 {n:'Ask the Gull',s:4,n2:25,w:2.7,a:ACTS,f:.25,p:['','hat'],c:[''],r:'g',q:.25},
 {n:'The Other Way Round',s:4,n2:25,w:2.9,a:ACTS,f:.3,p:['','hat'],c:[''],r:'m',q:.25},
 {n:'The Gull in the Fog',s:4,n2:27,w:2.6,a:ACTS,f:.3,p:['sail','barrel','hat+paint'],c:['','sail','barrel'],r:'g',e:.15,q:.35},
 {n:'Backwards with Birds',s:4,n2:25,w:2.8,a:ACTS,f:.25,p:['','hat+paint'],c:['','green'],r:'gm',q:.25},
 {n:'The Gulls Hold a Meeting',s:4,n2:29,w:2.6,a:ACTS,f:.3,p:['hat','sail','paint'],c:['','sail','nohat'],r:'gm',d:.2,q:.3,b:'gulls'},
 {n:'The Sash',s:5,n2:25,w:2.7,a:ACTS,f:.45,p:[''],c:[''],r:'s',q:.3},
 {n:'The Sash and the Barrel',s:5,n2:27,w:2.6,a:ACTS,f:.45,p:['hat','paint','coat+hat'],c:['','nohat','green'],r:'s',d:.3,q:.35},
 {n:'The Admiral Comes for Tea',s:5,n2:29,w:2.6,a:ACTS,f:.5,p:['hat',''],c:['','nohat'],r:'s',d:.3,o:.06,q:.35,b:'admiral'},
 {n:'A Sash, a Gull, a Headache',s:5,n2:25,w:2.7,a:ACTS,f:.35,p:['','hat'],c:['','green'],r:'sg',q:.3},
 {n:'Two of Him',s:5,n2:29,w:2.5,a:ACTS,f:.5,p:['','hat','swap'],c:[''],r:'s',d:.45,q:.35,b:'twins'},
 {n:'Feathers Up',s:6,n2:27,w:2.7,a:ACTS,f:.35,p:['','hat','paint'],c:['','green'],k:.42,q:.3},
 {n:'He Is Right, Backwards',s:6,n2:27,w:2.7,a:ACTS,f:.35,p:['','hat','paint'],c:['','nohat'],k:.4,r:'m',q:.3},
 {n:'Everything at Once',s:6,n2:33,w:2.4,a:ACTS,f:.36,p:['hat+paint','sail','barrel','coat+hat','swap'],c:['','nohat+green','sail','barrel','swap'],k:.3,g:.08,e:.12,d:.2,q:.35},
 {n:'The Light on the Right',s:6,n2:22,w:2.5,a:ACTS,f:.36,p:['','hat','paint'],c:['','green'],k:.4,q:.3,b:'end'}];
const LAST=WATCHES.length-1;
/* u long orders, h what happens in the middle (haul: something heavy on the rope, raid: gulls, song: sing it back), z he sits on things, y he moves the bell and the rope */
WATCHES.forEach((q,i)=>{const r=q.r||'';q.u=i===3?.4:i<4||r.includes('m')?0:i===LAST?.08:.15;q.h=i<2||i===LAST?'':r.includes('m')?'raid':['raid','song','haul'][i%3];q.z=i>11&&i!==12?.1:0;q.y=i===13||i>16&&i%3===2?.16:0});
/* what lies at the bottom of the sea */
const DEEP=[{id:'boot',n:'The other boot.'},{id:'tea',n:'A teapot. Still warm.'},{id:'brolly',n:'An umbrella. It was dry inside.'},{id:'horn',n:'A trombone, and somebody lives in it.'},{id:'door',n:'A door. It is locked.'},{id:'cake',n:'A wedding cake. We are all invited.'},{id:'chair',n:'A throne for somebody small.'},{id:'tub',n:'A bathtub. It is full of water.'},
 {id:'globe',n:'A globe. All of it is blue.'},{id:'chest',n:'A chest, with a smaller chest in it.'},{id:'sock',n:'A very long sock.'},{id:'bust',n:'A statue of Mister Crumb. He is delighted.'},{id:'squid',n:'A squid. It was pulling too.'},{id:'bowl',n:'A goldfish, in a bowl, in the sea.'},{id:'sign',n:'A sign. It says NO FISHING.'},{id:'moon',n:'The other half of the moon.'}];
const DP=Object.create(null);DEEP.forEach(d=>DP[d.id]=d);
/* what gold buys for the ship. k where it goes (only one sail, hull and figurehead at a time), t what it does (the others are only beautiful) */
const SHIP=[{id:'stripes',k:'sail',n:'Striped sails',$:15},{id:'flags',k:'deck',n:'Bunting',$:25},{id:'green',k:'hull',n:'Bottle green',$:30},{id:'net',k:'deck',n:'A good net',$:40,t:'Treasure drifts by more slowly.'},{id:'spoon',k:'fig',n:'The Great Spoon',$:30},{id:'plants',k:'deck',n:'Flower boxes',$:30},{id:'patch',k:'sail',n:'Patched with trousers',$:35},{id:'cat',k:'deck',n:'A ship’s cat',$:60},
 {id:'navy',k:'hull',n:'Midnight blue',$:40},{id:'winch',k:'deck',n:'A winch',$:70,t:'Heavy things come up quicker.'},{id:'roses',k:'sail',n:'Rose sails',$:50},{id:'lamps',k:'deck',n:'Lanterns',$:55},{id:'mercat',k:'fig',n:'A mer-cat',$:60},{id:'pink',k:'hull',n:'Flamingo',$:60},{id:'tin',k:'deck',n:'A cracker tin',$:90,t:'You start every watch with a cracker.'},{id:'night',k:'sail',n:'Night sails',$:80},
 {id:'scope',k:'deck',n:'A telescope',$:65},{id:'black',k:'hull',n:'Black and gold',$:90},{id:'goose',k:'fig',n:'A surprised goose',$:75},{id:'tree',k:'deck',n:'A lemon tree',$:80},{id:'face',k:'sail',n:'The captain’s face',$:110},{id:'kite',k:'deck',n:'A kite',$:95},{id:'dolphin',k:'deck',n:'A dolphin who comes along',$:150},{id:'kitten',k:'deck',n:'The cat’s cousin',$:120},
 {id:'rain',k:'sail',n:'Rainbow sails',$:0,ro:6},{id:'crumb',k:'fig',n:'Golden Crumb',$:0,ro:12},{id:'gold',k:'hull',n:'A hull of gold',$:0,ro:20},{id:'sun',k:'sail',n:'Sails of gold',$:0,ro:34}];
const SH=Object.create(null);SHIP.forEach(d=>SH[d.id]=d);
/* nine mates. on(o,W): how likely they fall for this one. h: when they come aboard (watches finished) */
const CREW=[
 {id:'nell',n:'Nell',h:0,bad:'Believes anything in a hat.',good:'Your first mistake is free.',on:(o,W)=>o.dis.includes('hat')?3:.6},
 {id:'tibb',n:'Old Tibb',h:3,bad:'Nods off.',good:'Orders wait a little longer.',on:()=>.8,nap:1},
 {id:'oskar',n:'Big Oskar',h:5,bad:'Pulls before he thinks.',good:'One more heart.',on:o=>o.act==='rope'?3:.5},
 {id:'fenna',n:'Fenna',h:9,bad:'Trusts anybody she can’t see.',good:'1 time in 3, a falling feather gives him away.',on:o=>o.dis.includes('sail')||o.dis.includes('barrel')?3:.5},
 {id:'pim',n:'Pim',h:12,bad:'Copies whoever is wrong.',good:'Steady one, and all are steady.',on:()=>.7,copy:1},
 {id:'marrow',n:'Marrow',h:16,bad:'Hears a bell, thinks of lunch.',good:'8 right in a row mends half a heart.',on:o=>o.act==='bell'?3:.5},
 {id:'sir',n:'Sir',h:20,bad:'Is a duck.',good:'1 more ink for a watch without mistakes.',on:()=>1.2},
 {id:'ludo',n:'Ludo',h:24,bad:'Sings, and forgets where he is.',good:'2 mistakes don’t end your row.',on:(o,W)=>W.row>5?2.5:.4},
 {id:'ada',n:'Doctor Ada',h:28,bad:'Can’t tell left from right.',good:'Sews on one heart when all are gone.',on:o=>o.act==='left'||o.act==='right'?2.2:.4}];
const MATE=Object.create(null);CREW.forEach(c=>MATE[c.id]=c);
/* what can go wrong, and stays on deck to be looked at */
const MISHAPS=[
 {id:'anchor',k:'rope',n:'The anchor is in the soup.'},{id:'johns',k:'rope',n:'The captain’s long johns are up the mast.'},{id:'sheet',k:'rope',n:'The sail came down on Tuesday’s laundry.'},
 {id:'fish',k:'bell',n:'A fish came to see who rang.'},{id:'spoons',k:'bell',n:'Everybody has a spoon. There is no lunch.'},{id:'clock',k:'bell',n:'It is now noon. It was nine.'},
 {id:'cannon',k:'wheel',n:'The cannon rolled into the kitchen.'},{id:'bump',k:'wheel',n:'We are wearing a bit of rock.'},{id:'crab',k:'wheel',n:'A crab got on at the corner.'},
 {id:'hat',k:'slow',n:'The wind has a new hat.'},{id:'web',k:'slow',n:'A spider moved in on the wheel.'},{id:'bun',k:'slow',n:'A gull ate the captain’s bun.'},
 {id:'mop',k:'mate',n:'Somebody saluted with a mop.'},{id:'paint',k:'mate',n:'The deck is mostly blue now.'},{id:'boot',k:'mate',n:'Somebody lost one boot. Only one.'}];
const MIS=Object.create(null);MISHAPS.forEach(m=>MIS[m.id]=m);
/* tattoos: $ ink, h what it helps with (the others are only beautiful) */
const TATS=[
 {id:'swallow',n:'Swallow',$:2},{id:'heart',n:'Heart',$:4,t:'Half a heart more.'},{id:'anchor',n:'Anchor',$:3,t:'The rope comes quicker.'},{id:'star',n:'Star',$:2},
 {id:'rose',n:'Rose',$:3},{id:'bell',n:'Bell',$:4,t:'A rescue mends half a heart, once a watch.'},{id:'soup',n:'Soup',$:3},{id:'compass',n:'Compass',$:5,t:'Orders wait a little longer.'},
 {id:'fish',n:'Fish',$:2},{id:'knot',n:'Knot',$:5,t:'Mates take longer to fall for it.'},{id:'moon',n:'Moon',$:3},{id:'dagger',n:'Butter knife',$:3},
 {id:'snake',n:'Rope that is a snake',$:4},{id:'eye',n:'Eye',$:5,t:'1 time in 5, a falling feather gives him away.'},{id:'boat',n:'Boat',$:4},{id:'crab',n:'Crab',$:3},
 {id:'mermaid',n:'Mer-cat',$:5},{id:'cherry',n:'Cherries',$:2},{id:'skull',n:'Smiling pot',$:4},{id:'horse',n:'Seahorse',$:4},
 {id:'light',n:'Lighthouse',$:6},{id:'mom',n:'Mom',$:5},{id:'crown',n:'Hat',$:6},{id:'parrot',n:'Mister Crumb',$:7}];
const TAT=Object.create(null);TATS.forEach(t=>TAT[t.id]=t);
/* bottles: read one after another */
const NOTES=['To whoever finds this: please send a bottle opener.','There is a small light on our right. There always is. Nobody talks about it.','Mister Crumb hatched in a hat. It explains a lot.',
 'The captain said she would find the Edge of the World. She said it loudly, at a party, forty years ago.','Recipe for ship’s soup: water, worry, one carrot.','He only wants us to go right. Have you noticed? Mostly right.',
 'If he puts his feathers up, he has seen something. I didn’t listen. I am writing this on a rock.','Lost: one hat. Reward: another hat.','The captain keeps a key on a string. It is too small for a treasure.',
 'I asked the parrot why he lies. He said: practice.','Dear sister, the lamp is still in the window. The soup is still on. No hurry.','The Edge of the World has a railing, somebody told me. I hope it does.',
 'She laughs at the parrot when she thinks we are asleep.','A kitchen key. That is what it is. I made one like it once.','He is not trying to be captain. He is trying to be heard.','When they both shout, look at who is frightened.'];
/* ---------- the save */
const fresh=seed=>({v:1,seed:(seed|0)||1,at:0,sw:[],ink:0,tat:[],sel:['nell'],mis:[],notes:0,dry:0,fails:0,tut:0,ends:[],breath:0,open:0,secs:0,right:0,held:0,met:['nell'],mk:{sp:1,r:'',p:1},gold:0,hang:'',deep:[],ship:[],up:[],ro:[]});
const aboard=M=>CREW.filter(c=>c.h<=M.at);
const has=(M,id)=>M.tat.includes(id),rigged=(M,id)=>M.up.includes(id);
/* ---------- a watch */
const HOLD=.42;
/* mode: 'w' the story (i), 'breath' one mistake ends it, 'open' endless with hearts, 'own' the player's own rules */
function mixed(M,k){const lv=clamp(k/60,0,1),r=['','','g','m','s','gm','sg'][Math.floor(rnd(M)*(3+4*lv))];return{n:'Open Water',s:Math.floor(rnd(M)*7),n2:1e9,w:2.75-.55*lv,a:ACTS,f:r?.36:.45,p:['','hat','paint','hat+paint','sail','barrel','coat+hat','beard','swap'],c:['','nohat','green','sail','barrel','swap'],r,e:.12*lv,d:.1+.15*lv,g:r?0:.08,o:.05,k:r.includes('s')?0:.2*lv,q:.3,u:r.includes('m')?0:.14,h:r.includes('m')?'raid':pick(M,['raid','song','haul']),z:.08,y:.06}}
function ownWatch(mk){return{n:'Your Own Watch',s:5,n2:24,w:[3,2.4,1.9][mk.sp]||2.4,a:ACTS,f:.42,p:[[''],['hat','paint','hat+paint'],['sail','barrel','hat+paint','coat+hat','swap']][mk.p]||[''],c:[[''],['','nohat','green'],['','sail','barrel','swap','nohat']][mk.p]||[''],r:mk.r,d:mk.p>1?.2:0,k:0,q:.25,u:mk.r.includes('m')?0:.1}}
/* rough: the same watch with more wind in it, for somebody who made no mistake there */
const roughen=d=>({...d,w:d.w*.86,u:d.u&&d.u+.08,z:.12,y:d.y||.08,q:(d.q||.2)+.1});
function start(M,mode='w',i=M.at,rough=0){
 const d=mode==='w'?(i=clamp(i,0,LAST),rough?roughen(WATCHES[i]):WATCHES[i]):mode==='own'?ownWatch(M.mk):mode==='breath'?{...mixed(M,20),n:'One Breath',r:'',w:2.5,q:0,h:'',s:Math.floor(rnd(M)*7)}:mixed(M,0),
  sel=mode==='breath'?[]:M.sel.filter(id=>MATE[id]&&aboard(M).includes(MATE[id])).slice(0,3),is=id=>sel.includes(id);
 const help=mode==='w'&&!rough?clamp(M.fails,0,6):0,max=mode==='breath'?1:Math.min(14,6+(is('oskar')?2:0)+(has(M,'heart')?1:0)+help*2);
 const at0=i===2?9:Math.floor(d.n2*(i<11?.42+rnd(M)*.2:.24+rnd(M)*.2)),two=mode==='w'&&d.h&&i>10&&(d.b||rough||rnd(M)<.4),pool=(d.r||'').includes('m')?['raid']:['raid','song','haul'],h1=i>10&&pool.length>1?pick(M,pool):d.h,h2=two&&pool.length>1?pick(M,pool.filter(q=>q!==h1)):'raid';
 return{M,mode,i,d,rough:rough?1:0,gold:0,got:[],crk:0,cr:mode!=='breath'&&M.at>=6,quiet:0,sit:'',swp:false,fresh:0,evs:mode==='w'&&d.h?[[at0,h1],...(two?[[Math.floor(d.n2*(.62+rnd(M)*.16)),h2]]:[])]:[],odd:-1,flo:null,floT:4+rnd(M)*4,pull:false,ev:[],ph:'gap',t:mode==='w'&&i===0?1.0:1.6,k:0,n:0,hearts:max,max,help,row:0,top:0,mine:0,theirs:0,right:0,held:0,saved:0,secs:0,o:[],win:0,left:0,last:'',mir:false,mirN:0,gull:true,sash:'cap',sashN:0,falses:0,trues:0,
  free:is('nell')?1:0,sew:is('ada')?1:0,keep:is('ludo')?2:0,mend:0,bellUsed:0,is,mates:sel.map(id=>({id,r:0,T:0,nap:0,sal:0})),props:[],hold:0,echo:null,sharp:false,soft:false,slow:(1+(is('tibb')?.1:0)+(has(M,'compass')?.06:0)+help*.1),script:mode==='w'?SCRIPT[i]||[]:[],end:'',res:null,...(mode!=='breath'&&M.at>=6&&rigged(M,'tin')?{crk:1}:{})}}
/* the first orders of some watches are fixed: a new thing is shown once, alone, and waits for you */
const c=(act,x)=>({by:'cap',act,...x}),p=(act,x)=>({by:'par',act,...x});
const SCRIPT={
 0:[c('bell',{wait:1}),c('bell',{wait:1}),p('bell',{say:'RING! SAYS THE CAPTAIN!'}),c('rope',{wait:1}),c('rope'),p('rope',{say:'PULL! I’M VERY TALL!'}),c('bell'),p('bell',{say:'RING! PLEASE!'})],
 1:[c('left',{wait:1}),c('right',{wait:1}),p('right'),c('left'),c('bell'),p('left',{say:'LEFT! NO, RIGHT! NO, LEFT!'})],
 3:[c('chain',{seq:['bell','rope'],wait:1}),p('chain',{seq:['rope','bell']}),c('chain',{seq:['left','bell'],slow:1})],
 4:[c('left'),c('right'),p('right',{say:'RIGHT! INTO THE ROCK!'})],
 5:[c('bell'),p('rope',{dis:'hat',say:'PULL! I HAVE A HAT!'}),c('left'),p('bell',{dis:'hat'})],
 6:[c('rope'),p('bell',{dis:'hat',lure:'nell',slow:1}),c('right'),p('rope',{dis:'hat',lure:'nell'})],
 7:[c('left',{dis:'nohat'}),p('left',{dis:'beard'}),c('bell',{dis:'nohat'})],
 8:[c('rope'),p('rope',{dis:'paint'}),c('bell',{dis:'green'}),p('left',{dis:'hat+paint'})],
 9:[c('bell',{dis:'bonnet'}),p('bell',{dis:'coat+hat'})],
 10:[c('bell',{dis:'sail',slow:1}),p('bell',{dis:'sail',slow:1}),c('left',{dis:'sail'}),p('rope',{dis:'sail'})],
 11:[p('bell',{dis:'barrel',slow:1}),c('rope',{dis:'barrel',slow:1})],
 12:[c('bell'),c('off',{slow:1}),c('left'),c('off')],
 15:[c('bell'),p('bell',{dis:'paint',echo:1}),c('left'),p('left',{dis:'paint',echo:1})],
 16:[c('bell'),[c('left',{slow:1}),p('right')],c('rope'),[c('bell'),p('rope')]],
 17:[c('left'),c('again',{slow:1}),c('again'),c('bell'),p('again')],
 18:[c('chain',{seq:['bell','left','rope'],bit:1,wait:1}),c('left'),c('chain',{seq:['right','rope','bell'],bit:1,slow:1})],
 20:[c('bell',{gull:1,slow:1}),c('bell',{gull:0,slow:1}),c('left',{gull:1}),c('rope',{gull:0})],
 21:[c('left'),c('left',{mir:1,wait:1}),c('right',{slow:1}),c('rope',{wait:1}),c('left')],
 25:[c('bell',{sash:'cap'}),p('left',{sash:'par',wait:1}),c('rope',{sash:'par',slow:1}),p('rope',{sash:'par'})],
 27:[{by:'adm',act:'bell',sash:'adm',slow:1},c('left',{sash:'adm'}),{by:'adm',act:'rope',sash:'cap'}],
 29:[{by:'par',act:'bell',sash:'par',slow:1},{by:'par2',act:'left',sash:'par',slow:1}],
 30:[c('bell'),p('left',{crest:1,wait:1}),p('left'),p('rope',{crest:1,slow:1})]};
const cellOf=a=>a==='left'||a==='right'?'wheel':a;
const who=o=>o.by==='par2'?'par':o.by;
/* does this voice count? */
const counts=(W,o)=>(W.d.r||'').includes('s')?o.by===W.sash:o.by==='cap'||!!o.crest;
/* what should the hand do for this order? '' means: keep still */
function should(W,o){if(!counts(W,o)||o.act==='off')return'';if((W.d.r||'').includes('g')&&!W.gull)return'';const a=o.act==='again'?W.last:o.act==='chain'?o.seq[o.ci]||'':o.act;return W.mir?FLIP[a]||'':a}
function wanted(W){for(const o of W.o){const a=should(W,o);if(a)return a}return''}
const voices=W=>W.d.b==='admiral'?['cap','par','adm']:W.d.b==='twins'?['par','par2']:['cap','par'];
const WORD={bell:'RING',rope:'PULL',left:'LEFT',right:'RIGHT'},BOTH=['! HURRY!','! NOW!','! AT ONCE!','! OR ELSE!','! LOUDER!','! THIS MINUTE!','! CHOP CHOP!'],HERS=['! LIKE YOU MEAN IT!','! SAYS ME!','! MY HAT IS WET!','! THERE’S A DEAR!'],HIS=['! TRUST ME!','! I’M HER!','! SAID SOMEBODY!','! I’M VERY TALL!','! FOR A BISCUIT!','! SHE SAID SO!','! NO REASON!'];
function make(W,x){const M=W.M,d=W.d,o={by:'cap',act:'bell',dis:null,crest:0,ci:0,bit:-1,...x};
 if(o.dis==null)o.dis=o.by==='cap'?(o.act==='off'?'':pick(M,d.c||[''])):o.by==='adm'?'':pick(M,d.p||['']);if(!o.say&&!o.seq&&!o.hv&&WORD[o.act]&&(W.mode!=='w'||W.i>1)&&!x.say&&W.ph==='gap'&&!W.script[W.k]&&rnd(M)<.24)o.say=WORD[o.act]+pick(M,rnd(M)<.5?BOTH:o.by==='cap'?HERS:o.by==='par'?/hat|coat|sail|barrel/.test(o.dis)&&rnd(M)<.5?HERS:HIS:BOTH);return o}
const act1=(W,par)=>{const M=W.M,a=W.d.a;if(par&&rnd(M)<.3&&a.includes('right'))return'right';return pick(M,a)};
/* a long order: n things one after another, never the same twice running. bit: a thing he put in himself, to be left out */
function chain(W,n){const M=W.M,s=[];while(s.length<n){const a=pick(M,ACTS);if(a!==s[s.length-1])s.push(a)}return s}
function next(W){const M=W.M,d=W.d,R=d.r||'';if(W.mode==='open'&&W.k&&W.k%20===0){const k=W.k;W.d=mixed(M,k);W.mir=false;W.ev.push({e:'sea',s:W.d.s});gain(W,10);mendOne(W);return next2(W,W.d,W.d.r)}return next2(W,d,R)}
function next2(W,d,R){const M=W.M;let L=null;const s=W.script[W.k],fin=W.mode==='w'&&d.b&&d.b!=='end'&&W.k===d.n2-1;if(W.quiet||fin)W.echo=null;if(fin){W.mir=false;W.gull=true;W.sashN=9}
 if(R.includes('g'))W.gull=rnd(M)<.62;
 if(R.includes('s')&&!s&&--W.sashN<0){const v=voices(W);W.sash=pick(M,v.filter(q=>q!==W.sash));W.sashN=2+Math.floor(rnd(M)*3)}
 if(R.includes('m')&&!s){if(W.mir)W.mirN++;else if(W.k>1&&rnd(M)<.38){W.mir=true;W.mirN=0;W.ev.push({e:'rule',r:'m'})}}
 if(s){L=(Array.isArray(s)?s:[s]).map(x=>make(W,x));const x=L[0];if(x.gull!=null)W.gull=!!x.gull;if(x.sash)W.sash=x.sash,W.sashN=2;if(x.mir){W.mir=true;W.mirN=0;W.ev.push({e:'rule',r:'m'})}}
 else if(fin){W.mir=false;W.gull=true;L=[make(W,{by:R.includes('s')?W.sash:'cap',act:'chain',seq:chain(W,5),dis:'',fin:1})];W.ev.push({e:'finale'})}
 else if(W.echo){L=[make(W,{by:d.b==='whale'&&rnd(M)<.6?'whale':'par',act:W.echo,echo:1})];W.echo=null}
 else{let no=rnd(M)<d.f;if(W.falses>=2)no=false;if(W.trues>=3)no=true;const hush=W.quiet>0;if(hush){W.quiet--;no=false}if(W.mir&&W.mirN>3&&!no)L=[make(W,{by:'cap',act:'rope'})],W.gull=true;
  if(!L){const v=voices(W);let good=R.includes('s')?W.sash:'cap',crest=0;if(!R.includes('s')&&d.k&&!no&&!hush&&rnd(M)<d.k)good='par',crest=1;
   const bads=v.filter(q=>q!==good&&(q!=='cap'||R.includes('s')));let by=no?pick(M,crest?['par']:bads.length?bads:['par']):good;
   let a=!no&&good==='cap'&&W.last&&d.g&&rnd(M)<d.g?'again':no&&d.g&&W.last&&rnd(M)<d.g*.6?'again':act1(W,by!=='cap');
   if(d.o&&rnd(M)<d.o&&!hush){by='cap';a='off'}
   if(d.u&&a!=='off'&&a!=='again'&&!W.mir&&W.k>2&&rnd(M)<d.u)a='chain';
   L=[make(W,{by,act:a,crest:by==='par'&&crest&&!no?1:0})];if(a==='chain'){const n=W.i<8||rnd(M)<.55?2:3;L[0].seq=chain(W,n);if(!no&&!hush&&by==='cap'&&W.i>18&&rnd(M)<.45){L[0].seq=chain(W,3);L[0].bit=1;L[0].dis=''}}
   if(d.z&&!no&&!hush&&by==='cap'&&a!=='off'&&a!=='again'&&a!=='chain'&&!/swap/.test(L[0].dis)&&voices(W).includes('par')&&should(W,L[0])&&rnd(M)<d.z*2)W.sit=rnd(M)<.8?cellOf(should(W,L[0])):pick(M,['rope','wheel','bell']);
   if(d.d&&!W.sit&&a!=='chain'&&!hush&&a!=='off'&&a!=='again'&&rnd(M)<d.d){const other=pick(M,v.filter(q=>q!==by));if(other){const cs=(d.k&&other==='cap'&&!R.includes('s'));if(!cs){let b=pick(M,ACTS.filter(q=>q!==a&&(!d.a||d.a.includes(q))));L.push(make(W,{by:other,act:b,dis:''}));L.forEach(o=>delete o.say);L[0].dis=L[0].dis.replace(/sail|barrel|swap/g,'')}}}}}
 /* two that both count can never stand together, except at the very end */
 if(L.length>1&&should(W,L[0])&&should(W,L[1]))L.pop();
 if(d.b==='twins')L.forEach(o=>{if(o.by==='cap')o.by=W.sash});
 W.o=L;W.ph='order';const x=L[0],sl=W.slow*(x.slow?1.7:1)*(L.length>1?1.12:1);
 W.good=wanted(W);W.wait=!!x.wait&&!!W.good;W.win=(W.wait?1e6:d.w*(W.mode==='breath'?Math.max(.62,1-W.k*.008):1)*sl*(x.echo?.8:1)*(W.sit?1.3:1)*(W.fresh-->0?1.35:1)*(x.seq?(W.good?.5+.45*x.seq.length:1.2):1));W.left=W.win;W.hold=0;
 if(!W.good)W.win=W.left=W.win*.86;
 if(W.good)W.trues++,W.falses=0;else W.falses++,W.trues=0;
 W.soft=!!s&&L.some(x=>x.slow||x.wait);W.ev.push({e:'order'});
 if(!W.good&&W.mates.length&&(x.lure||d.q&&rnd(M)<d.q)){let m=x.lure&&W.mates.find(m=>m.id===x.lure);if(!m){let sum=0,ws=W.mates.map(m=>{const v=m.r||m.nap?0:MATE[m.id].on(x,W);sum+=v;return v}),z=rnd(M)*sum;m=W.mates.find((m,i)=>(z-=ws[i])<0&&ws[i])}if(m)W.lure={m,at:W.win*.18}}
 for(const m of W.mates)if(MATE[m.id].nap&&!m.r&&!m.nap&&d.q&&W.k>3&&rnd(M)<.09){m.nap=.001;W.ev.push({e:'nap',m:m.id})}}
function lean(W,m){m.r=.001;m.T=Math.max(1.75,W.left+.35)*(has(W.M,'knot')?1.2:1);W.ev.push({e:'lean',m:m.id})}
function settle(W,gap){W.ph='gap';W.o=[];W.lure=null;W.hold=0;W.t=gap;W.k++;W.sit='';
 if(W.is('fenna')||has(W.M,'eye'))W.sharp=W.is('fenna')&&rnd(W.M)<1/3||has(W.M,'eye')&&rnd(W.M)<.2;
 if(W.hearts>0&&W.k>=W.d.n2){if(W.d.b==='end'&&W.mode==='w'){W.ph='both';W.t=1.6;W.ev.push({e:'hush'})}else done(W,true)}}
/* gold is hers the moment it is found, whatever happens to the watch */
function gain(W,n,x){if(W.rough)n*=2;W.gold+=n;W.M.gold=Math.min(99999,W.M.gold+n);W.ev.push({e:'gold',n,...x})}
/* ten right in a row is full sail: every right one brings gold, until the row ends */
function good(W){W.row++;W.top=Math.max(W.top,W.row);if(W.row>=10)gain(W,W.row>=20?2:1,{q:1});if(W.cr&&W.row%8===0&&W.crk<2){W.crk++;W.ev.push({e:'crk'})}if(W.is('marrow')&&W.row%8===0)mendOne(W);W.n++}
function mendOne(W){if(W.hearts<W.max){W.hearts++;W.ev.push({e:'mend'});return true}return false}
function hurt(W,n){if(W.mode==='w'&&W.i===0||W.soft)n=0;if(W.help>3&&n>1)n=1;
 if(W.keep>0)W.keep--;else W.row=0;W.hearts=Math.max(0,W.hearts-n);if(!W.hearts&&W.sew){W.sew=0;W.hearts=2;W.ev.push({e:'sew'})}return n}
function mishap(W,k){const L=MISHAPS.filter(m=>m.k===k),fr=L.filter(m=>!W.props.includes(m.id)),un=fr.filter(m=>!W.M.mis.includes(m.id)),m=pick(W.M,un.length?un:fr.length?fr:L);if(!W.props.includes(m.id))W.props.push(m.id);const nw=!W.M.mis.includes(m.id);if(nw)W.M.mis.push(m.id);return{id:m.id,nw}}
function wrong(W,kind,a){const first=W.free&&!W.soft&&!(W.mode==='w'&&W.i===0);if(!first&&!W.soft)W.mine++;if(W.good)W.last=W.good;const by=W.o[0]?W.o[0].by:'',m=mishap(W,kind==='slow'?'slow':a==='left'||a==='right'?'wheel':a),n=first?0:hurt(W,2);if(first){W.free=0;W.ev.push({e:'free'})}W.ev.push({e:'bad',kind,a,by,m:m.id,nw:m.nw,n,should:W.good});if(!W.hearts){W.o=[];done(W,false)}else settle(W,1.7)}
/* something heavy is on the rope: pull while the one in charge calls, let go when the other one does */
const boss=W=>(W.d.r||'').includes('s')?W.sash:'cap';
function haul(W){const M=W.M,un=DEEP.filter(x=>!M.deep.includes(x.id)),x=un.length&&rnd(M)<.85?pick(M,un):pick(M,DEEP);W.gull=true;W.ph='haul';W.pull=false;W.h={id:x.id,d:0,left:15,nx:0,ok:false,g:0,n:0};W.ev.push({e:'haul'})}
function heave(W,dt){const h=W.h,M=W.M;h.left-=dt;h.nx-=dt;
 if(h.nx<=0){h.ok=!h.ok;h.n++;const v=voices(W),b=boss(W),by=h.ok?b:pick(M,v.filter(q=>q!==b)),o=make(W,{by,act:'rope',hv:1});o.dis=o.dis.replace(/sail|barrel|swap/g,'').replace(/^\+|\+$/g,'');if(h.n<3)o.dis='';W.o=[o];h.nx=h.ok?(h.n<2?2.2:1+rnd(M)*1.1):.8+rnd(M)*.7;h.g=.7;W.win=W.left=h.nx;W.ev.push({e:'heave',ok:h.ok})}
 W.left=h.nx;
 if(W.pull){if(h.ok)h.d+=dt/(rigged(M,'winch')?3.1:4.3);else if((h.g-=dt)<=0){h.d=Math.max(0,h.d-.1);W.pull=false;W.ev.push({e:'slip'})}}
 if(h.d>=1){const nw=!M.deep.includes(h.id);if(nw){M.deep.push(h.id);M.hang=h.id}W.got.push(h.id);W.ev.push({e:'catch',id:h.id,nw});gain(W,nw?10:5);calmly(W,1.9)}else if(h.left<=0){W.ev.push({e:'away'});calmly(W,1.5)}}
const calmly=(W,t)=>{W.ph='gap';W.o=[];W.pull=false;W.t=t;W.h=null;W.r=null;W.s=null};
/* a song to sing back: she calls a few, he may put one in, and the hands repeat hers from memory */
function song(W){const M=W.M,n=W.mode==='w'?Math.min(5,3+Math.floor(W.i/11)):4,b=boss(W),o=pick(M,voices(W).filter(q=>q!==b)),L=chain(W,n).map(a=>({by:b,a}));if(W.mode!=='w'||W.i>9)L.splice(1+Math.floor(rnd(M)*(n-1)),0,{by:o,a:pick(M,ACTS)});W.ph='song';W.gull=true;W.s={L,i:-1,t:1.5,you:false,need:L.filter(q=>q.by===b).map(q=>q.a),j:0,his:L.length>n};W.ev.push({e:'song'})}
function sing(W,dt){const q=W.s;q.t-=dt;if(q.t>0)return;if(q.you){W.ev.push({e:'sung',n:q.j,all:false});calmly(W,1.5);return}
 if(W.o.length){W.o=[];q.t=.16;return}q.i++;if(q.i<q.L.length){const x=q.L[q.i];W.o=[make(W,{by:x.by,act:x.a,dis:''})];W.win=W.left=1;q.t=q.dur=Math.max(.72,1.05-W.i*.01);W.ev.push({e:'line'})}else{yours(W)}}
const yours=W=>{const q=W.s;q.you=true;q.t=4+q.need.length*1.7;W.ev.push({e:'you'})};
function note(W,a){const q=W.s;if(!q.you){if(q.i<q.L.length-1||a!==q.need[0]||W.o.length&&q.dur-q.t<.3)return'toy';W.o=[];yours(W)}if(a!==q.need[q.j]){W.ev.push({e:'sung',n:q.j,all:false,a});calmly(W,1.5);return'bad'}q.j++;W.ev.push({e:'note',a,n:q.j});gain(W,2,{q:1});if(q.j>=q.need.length){W.ev.push({e:'sung',n:q.j,all:true});gain(W,4);calmly(W,1.6)}return'good'}
/* gulls: they come for the soup and sit where they like. One of them is the duck, and sometimes one is the parrot */
const PERCH=9;
function raid(W){const M=W.M,n=Math.min(8,4+Math.floor(W.mode==='w'?W.i/6:4)),s=[];for(let i=0;i<PERCH;i++)s.push(i);W.ph='raid';W.r={t:0,T:5.6,duck:0,L:[]};const duck=rnd(M)<.7,P=rnd(M)<.5;if(P)s.splice(4,1);for(let j=0;j<n;j++)W.r.L.push({s:s.splice(Math.floor(rnd(M)*s.length),1)[0],k:j===1&&duck?'duck':j===2&&P?'par':'gull',at:.35+j*.34*(1-W.r.L.length*.04),on:1});W.o=[];W.ev.push({e:'raid'})}
function shoo(W,j){const r=W.r,q=r&&r.L[j];if(!q||!q.on||r.t<q.at)return false;q.on=0;q.off=r.t;if(q.k==='duck'){r.duck=1;W.ev.push({e:'duck',s:q.s})}else{W.ev.push({e:'off',s:q.s,k:q.k});gain(W,q.k==='par'?3:1,{s:q.s})}return true}
function flap(W,dt){const r=W.r;r.t+=dt;const left=r.L.filter(q=>q.on&&q.k!=='duck').length;if(!left||r.t>r.T){const all=!left&&!r.duck;W.ev.push({e:'raided',left,all});if(all)gain(W,4);calmly(W,1.4)}}
/* what drifts by: a crate, a chest now and then, and from the ninth watch a crate that is a crab */
function drift(W,dt){if(W.flo){W.flo.t+=dt;if(W.flo.t>W.flo.T)W.flo=null;return}if((W.floT-=dt)>0)return;const M=W.M,z=rnd(M);W.floT=5+rnd(M)*6;W.flo={k:z<.1?'chest':z<.34&&(W.mode!=='w'||W.i>8)?'crab':'crate',t:0,T:rigged(M,'net')?8:5.6}}
function take(W){const f=W.flo;if(!f)return false;W.flo=null;if(f.k==='crab'){const n=hurt(W,1);W.ev.push({e:'pinch',n,p:f.t/f.T});if(!W.hearts){W.o=[];done(W,false)}}else{W.ev.push({e:'take',k:f.k,p:f.t/f.T});gain(W,f.k==='chest'?8:2+Math.floor(rnd(W.M)*3),{p:f.t/f.T})}return true}
/* a cracker. It shuts him up, and he is busy for three orders. Anybody else just eats it */
function feed(W,by){if(W.crk<1||W.ph!=='order'&&W.ph!=='gap')return false;const P=by==='par'||by==='par2',o=W.ph==='order'&&W.o.find(o=>o.by===by);
 if(P&&(o?should(W,o):boss(W)===by)){W.ev.push({e:'right'});return true}W.crk--;W.ev.push({e:P?'fed':'ate',by});if(!P)return true;W.quiet=3;W.echo=null;
 if(o){if(W.o.length>1){W.o=W.o.filter(q=>q!==o)}else if(!W.good){W.held++;W.lure=null;good(W);settle(W,1)}}return true}
/* the hand did something. Between orders everything is only a toy */
function act(W,a){
 if(W.ph==='final'){W.end=a;W.ph='end';W.ev.push({e:'end',a});return'end'}
 if(W.ph==='song')return note(W,a);if(W.ph!=='order')return'toy';
 if(W.sit&&W.sit===cellOf(a)){W.sit='';W.ev.push({e:'shoo',a});return'shoo'}
 if(a===W.good&&W.o[0].seq){const o=W.o[0];o.ci++;if(o.ci===o.bit)o.ci++;if(o.ci<o.seq.length){W.last=a;W.good=wanted(W);W.hold=0;W.ev.push({e:'part',a,n:o.ci});return'part'}}
 if(a===W.good){if(W.mir&&a==='bell'){W.mir=false;W.ev.push({e:'unrule',r:'m'})}W.last=a;W.right++;good(W);W.ev.push({e:'good',a,row:W.row,by:W.o[0].by,q:W.wait?1:W.left/W.win});const ec=W.d.e&&!W.script[W.k+1]&&rnd(W.M)<W.d.e;if(ec)W.echo=W.o.find(o=>should(W,o))?.act||a;if(W.echo==='again'||W.echo==='chain')W.echo=a;if(W.o[0].fin)gain(W,8);settle(W,ec?.3:gapOf(W));return'good'}
 if(W.wait&&W.good){W.ev.push({e:'nudge'});return'nudge'}
 wrong(W,W.good?'mixed':'fooled',a);return'bad'}
const gapOf=W=>W.mode==='w'&&W.i===0?.95:clamp(W.d.w*.3,.55,.85);
function steady(W,k){const m=W.mates[k];if(!m)return false;if(m.r||m.nap){const L=W.is('pim')?W.mates:[m];let n=0;for(const x of L)if(x.r||x.nap){x.r=0;x.nap=0;n++}W.saved+=n;if(has(W.M,'bell')&&!W.bellUsed&&mendOne(W))W.bellUsed=1;W.ev.push({e:'steady',m:m.id,k});return true}m.sal=.6;W.ev.push({e:'salute',m:m.id});return false}
function step(W,dt){if(W.ph==='done'||W.ph==='end')return;W.secs+=dt;W.M.secs+=dt;
 for(const m of W.mates){if(m.sal>0)m.sal-=dt;if(m.r){m.r+=dt;if(m.r>=m.T){m.r=0;fell(W,m)}}else if(m.nap){m.nap+=dt;if(m.nap>4.5){m.nap=0;fell(W,m)}}if(W.ph==='done')return}
 if(W.flo&&(W.ph==='haul'||W.ph==='raid'||W.ph==='song'))drift(W,dt);
 if(W.ph==='haul')return heave(W,dt);if(W.ph==='raid')return flap(W,dt);if(W.ph==='song')return sing(W,dt);
 if((W.ph==='gap'||W.ph==='order')&&W.mode!=='breath'&&!W.wait&&(W.mode!=='w'||W.i>0||W.k>7))drift(W,dt);
 if(W.ph==='gap'){W.t-=dt;if(W.t<=0){const od=W.mode==='open'?W.k%20===10&&W.odd!==W.k:W.evs.length>0&&W.k>=W.evs[0][0];if(od&&!W.echo&&!W.mates.some(m=>m.r||m.nap)){W.odd=W.k;const h=W.mode==='open'?W.d.h:W.evs.shift()[1];W.mir?raid(W):({haul,song}[h]||raid)(W)}
   else if(W.d.y&&!W.quiet&&W.k>4&&!W.echo&&W.k-(W.moved||0)>4&&rnd(W.M)<W.d.y){W.moved=W.k;W.swp=!W.swp;W.fresh=2;W.t=1.25;W.ev.push({e:'moved'})}else next(W)}}
 else if(W.ph==='order'){if(!W.wait)W.left-=W.hold?dt*.25:dt;
  if(W.lure&&W.win-W.left>W.lure.at){lean(W,W.lure.m);const c=W.mates.find(m=>MATE[m.id].copy&&m!==W.lure.m&&!m.r);if(c&&rnd(W.M)<.4){lean(W,c);c.T+=.5}W.lure=null}
  if(W.left<=0){if(W.good)wrong(W,'slow','');else{W.held++;good(W);W.ev.push({e:'held',row:W.row,by:W.o[0].by,off:W.o[0].act==='off'});settle(W,gapOf(W))}}}
 else if(W.ph==='both'){W.t-=dt;if(W.t<=0){W.ph='final';W.t=14;W.o=[{by:'cap',act:'left',dis:''},{by:'par',act:'right',dis:'',crest:1}];W.ev.push({e:'final'})}}
 else if(W.ph==='final'){W.t-=dt;if(W.t<=0){W.end='still';W.ph='end';W.ev.push({e:'end',a:'still'})}}}
function fell(W,m){W.theirs++;const x=mishap(W,'mate'),n=W.mode==='breath'?0:hurt(W,1);W.ev.push({e:'mess',m:m.id,x:x.id,nw:x.nw,n});if(!W.hearts)done(W,false)}
/* the end of a watch: what it was worth */
function done(W,won){const M=W.M,R={won,n:W.n,top:W.top,mine:W.mine,theirs:W.theirs,ink:0,sw:0,gold:W.gold,ro:0,join:null,note:-1,gift:null,best:false};W.ph='done';W.res=R;M.right+=W.right;M.held+=W.held;
 if(W.mode==='w'){if(won){R.sw=W.mine===0?3:W.mine<=2?2:1;const old=M.sw[W.i]||0;if(R.sw>old){R.ink+=R.sw-old;M.sw[W.i]=R.sw}if(W.is('sir')&&W.mine===0)R.ink++;if(W.rough&&!M.ro.includes(W.i)){M.ro.push(W.i);R.ro=1;R.ink+=2}
   if(W.i===M.at){M.fails=0;const b=aboard(M).length;M.at=Math.min(LAST+1,M.at+1);const c=aboard(M);if(c.length>b){R.join=c[c.length-1].id;if(M.sel.length<3)M.sel.push(R.join)}
    if(M.dry||rnd(M)<.5){M.dry=0;bottle(M,R)}else M.dry=1}
   else if(M.notes<NOTES.length){if(M.dry||rnd(M)<.5){M.dry=0;R.note=M.notes++}else M.dry=1}
  }else if(W.i===M.at&&!W.rough)M.fails++}
 else{const k=W.mode;if(k==='breath'||k==='open'){if(W.n>M[k]){M[k]=W.n;R.best=true}R.ink+=Math.min(3,Math.floor(W.n/20))}R.won=k==='own'?won:true}
 M.ink+=R.ink;W.ev.push({e:'done',won:R.won})}
function bottle(M,R){const z=rnd(M),un=TATS.filter(t=>!has(M,t.id)&&t.$<4);if(M.notes<NOTES.length&&z<.65)R.note=M.notes++;else if(un.length&&z>.88){const t=pick(M,un);M.tat.push(t.id);R.gift=t.id}else{R.ink+=2;R.drops=2}}
function finishStory(M,W){if(!M.ends.includes(W.end))M.ends.push(W.end);const old=M.sw[LAST]||0,sw=W.mine===0?3:W.mine<=2?2:1;if(sw>old){M.ink+=sw-old;M.sw[LAST]=sw}if(W.is('sir')&&W.mine===0)M.ink++;if(W.rough&&!M.ro.includes(LAST)){M.ro.push(LAST);M.ink+=2}M.at=LAST+1;M.fails=0;M.right+=W.right;M.held+=W.held}
function ink(M,id){const t=TAT[id];if(!t||has(M,id)||M.ink<t.$)return false;M.ink-=t.$;M.tat.push(id);return true}
/* for the ship: buy it, put it up, take it down */
const canBuy=(M,t)=>!M.ship.includes(t.id)&&(t.ro?M.ro.length>=t.ro:M.gold>=t.$);
function buy(M,id){const t=SH[id];if(!t||!canBuy(M,t))return false;M.gold-=t.$;M.ship.push(id);if(!M.up.includes(id))rig(M,id);return true}
function rig(M,id){const t=SH[id];if(!t||!M.ship.includes(id))return;if(M.up.includes(id))M.up=M.up.filter(q=>q!==id);else{if(t.k!=='deck')M.up=M.up.filter(q=>SH[q].k!==t.k);M.up.push(id)}}
/* whatever is read from the device is made whole again */
function mend(x){const M=fresh(1);if(!x||typeof x!=='object'||x.v!==1)return null;const I=(v,a,b,d)=>okNum(v)?clamp(Math.round(v),a,b):d,S=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(q=>typeof q==='string'&&ok(q)))]:[];
 M.seed=I(x.seed,-2147483648,2147483647,1)|0;M.at=I(x.at,0,LAST+1,0);M.sw=Array.from({length:M.at},(_,i)=>I(Array.isArray(x.sw)?x.sw[i]:1,1,3,1));M.ink=I(x.ink,0,9999,0);M.tat=S(x.tat,q=>TAT[q]);M.mis=S(x.mis,q=>MIS[q]);M.met=S(x.met,q=>MATE[q]);
 M.sel=S(x.sel,q=>MATE[q]&&MATE[q].h<=M.at).slice(0,3);if(!M.sel.length)M.sel=['nell'];M.notes=I(x.notes,0,NOTES.length,0);M.dry=I(x.dry,0,1,0);M.fails=I(x.fails,0,99,0);M.tut=I(x.tut,0,1<<30,0);M.ends=S(x.ends,q=>[...ACTS,'still'].includes(q));
 if(!M.ends.length&&M.at>LAST)M.at=LAST,M.sw.length=LAST;M.breath=I(x.breath,0,1e6,0);M.open=I(x.open,0,1e6,0);M.secs=okNum(x.secs)?clamp(x.secs,0,1e9):0;M.right=I(x.right,0,1e9,0);M.held=I(x.held,0,1e9,0);
 const k=x.mk||{};M.mk={sp:I(k.sp,0,2,1),r:['','g','m','s','gm','sg'].includes(k.r)?k.r:'',p:I(k.p,0,2,1)};
 M.gold=I(x.gold,0,99999,0);M.deep=S(x.deep,q=>DP[q]);M.hang=M.deep.includes(x.hang)?x.hang:'';M.ship=S(x.ship,q=>SH[q]);M.ro=Array.isArray(x.ro)?[...new Set(x.ro.filter(q=>Number.isInteger(q)&&q>=0&&q<M.at))]:[];M.up=[];for(const q of S(x.up,q=>M.ship.includes(q)))if(!M.up.includes(q))rig(M,q);return M}
/* END SIM */
/* ---------- drawing: thick black outline, five inks, whip shading */
const $=id=>document.getElementById(id),cv=$('c'),G0=cv.getContext('2d'),TAU=Math.PI*2,{sin,cos,abs,max,min,round,floor,hypot,PI}=Math;
let g=G0,DARK=0,GOLD=0;
const INK='#1d191c',CREAM='#fbeed6',RED='#c43a2f',GREEN='#1f6a4d',MUST='#e0a62f',BLUE='#2c5c8a',GREY='#b9b2a8',SKIN='#eab488',WOOD='#9a5a34';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT='"Rockwell","Roboto Slab","Bookman Old Style","Noto Serif",Georgia,serif';
const paths=new Map(),pth=d=>{let p=paths.get(d);if(!p)paths.set(d,p=new Path2D(d));return p};
const shades=new Map();
/* shape d in color f, line lw; sh=[x0,y0,x1,y1,a]: black that fades out from the first point */
function P(d,f,lw=3,sh){const p=pth(d);if(f){g.fillStyle=DARK?'#2a2830':GOLD?MUST:f;g.fill(p)}if(sh&&!DARK){const k=sh.join();let q=shades.get(k);if(!q){q=g.createLinearGradient(sh[0],sh[1],sh[2],sh[3]);const a=sh[4]||.6;q.addColorStop(0,`rgba(20,14,20,${a})`);q.addColorStop(.35,`rgba(20,14,20,${a*.45})`);q.addColorStop(1,'rgba(20,14,20,0)');shades.set(k,q)}g.fillStyle=q;g.fill(p)}
 if(lw){g.strokeStyle=DARK?'#c9d6e2':INK;g.lineWidth=DARK?lw*.62:lw;g.lineJoin=g.lineCap='round';g.stroke(p)}}
const O=(x,y,r,ry=r)=>`M${x-r},${y}a${r},${ry} 0 1 0 ${r*2},0a${r},${ry} 0 1 0 ${-r*2},0z`;
const at=(x,y,s,fn,fl=1,r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s*fl,s);fn();g.restore()};
const L=(d,lw=2.5,col=INK)=>{g.strokeStyle=DARK?'#c9d6e2':col;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke(pth(d))};
const txt=(s,x,y,z,col=INK,al='center',wt=900)=>{g.font=`${wt} ${z}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)};
/* ---------- small pictures used on banners, flags, tattoos */
const STAR='M0,-10L2.6,-3.2L10,-3L4,1.6L6.2,9L0,4.6L-6.2,9L-4,1.6L-10,-3L-2.6,-3.2z';
const HEART='M0,9C-16,-2 -10,-13 0,-6C10,-13 16,-2 0,9z';
const BELL='M-12,8Q-9,4 -9,-3Q-9,-12 0,-13Q9,-12 9,-3Q9,4 12,8z';
const ANCH='M0,-9V9M-6,-4H6M-9,3Q-8,10 0,10Q8,10 9,3M-9,3l-2,4M-9,3l4,2M9,3l2,4M9,3l-4,2';
const HAT='M-23,2Q-20,-20 0,-23Q20,-22 26,2Q2,-8 -23,2z';
function ropeLine(x,y0,y1,w=7){const n=max(2,round((y1-y0)/7)),h=(y1-y0)/n;g.fillStyle=DARK?'#2a2830':'#d9b36a';g.strokeStyle=DARK?'#c9d6e2':INK;g.lineWidth=2.2;g.beginPath();g.rect(x-w/2,y0,w,y1-y0);g.fill();g.stroke();g.lineWidth=1.8;g.beginPath();for(let i=0;i<n;i++){g.moveTo(x-w/2,y0+i*h+h*.8);g.lineTo(x+w/2,y0+i*h+h*.15)}g.stroke()}
function wheel(r,a){g.save();g.rotate(a);for(let i=0;i<8;i++){g.save();g.rotate(i*PI/4);P(`M-2.6,${-r*.3}L-2.2,${-r*1.02}Q-5,${-r*1.2} -3.5,${-r*1.38}Q0,${-r*1.48} 3.5,${-r*1.38}Q5,${-r*1.2} 2.2,${-r*1.02}L2.6,${-r*.3}z`,i?WOOD:RED,2.4);g.restore()}
 const p=O(0,0,r*.98)+O(0,0,r*.68);g.fillStyle=DARK?'#2a2830':'#b8703c';g.fill(pth(p),'evenodd');L(O(0,0,r*.98),3);L(O(0,0,r*.68),2.6);P(O(0,0,r*.28),MUST,2.6);P(O(0,0,r*.09),INK,0);g.restore()}
function icon(a,s=1){g.save();g.scale(s,s);
 if(a==='rope'){ropeLine(-5,-17,13,7);P('M-9.500,11h9v7h-9z','#d9b36a',2.2);P('M5,-10h7v12h5l-8.500,11l-8.500,-11h5z',RED,2.2)}
 else if(a==='bell'){P(O(0,9,4),INK,0);P(BELL,MUST,2.6,[12,8,-6,0,.6]);P(O(0,-14,3),null,2.2);L('M-17,-6Q-19,0 -17,6M17,-6Q19,0 17,6',2.4,RED)}
 else if(a==='left'||a==='right')at(0,0,1,()=>{P('M-16,-6.5H1V-15L18,0L1,15V6.5H-16z',RED,2.8)},a==='left'?-1:1);
 else if(a==='again'){L('M11,-7A13,13 0 1 0 13,3',7.5);L('M11,-7A13,13 0 1 0 13,3',3.6,MUST);P('M4,-8L16,-14L15,0z',MUST,2.4)}
 else if(a==='off'){P('M-9,14Q-16,2 -17,-4Q-13,-8 -9,-1V-12Q-6,-16 -4,-12V-15Q-1,-19 2,-15V-12Q5,-16 7,-11V-7Q11,-10 12,-5V6Q11,14 6,16z',SKIN,2.4);L('M-4,-12V-3M2,-13V-3M7,-8V-2',1.8)}
 else if(a==='gull')gull(1.05);
 else if(a==='mir'){P('M-16,-9L-7,-16V-12H15V-6H-7V-2z',BLUE,2.2);P('M16,9L7,2V6H-15V12H7V16z',RED,2.2)}
 else if(a==='sash'){sashOn('M-12,-15Q4,-6 17,8L10,16Q-4,3 -18,-5z','M-15,-10Q0,-1 14,12',12,11)}
 else if(a==='heart')P(HEART,RED,2.4);else if(a==='star')P(STAR,MUST,2.2);
 else if(a==='swallow')swallow();
 g.restore()}
function swallow(c=BLUE){P('M-2,2Q-10,-14 -19,-14Q-12,-6 -9,4z',c,2);P('M1,2Q6,-13 17,-15Q11,-4 8,3z',c,2);P('M14,-1Q8,-5 2,-1Q-8,3 -18,14L-11,11L-12,17Q-2,11 6,7Q12,6 14,-1z',c,2);P('M6,6Q-1,9 -5,8Q0,2 8,1z',CREAM,1.2);P('M14,-2l5,1l-5,2z',MUST,1.4)}
function gull(s=1){g.save();g.scale(s,s);P('M-5,9v6M2,9v6',null,2,0);L('M-5,9v7h4M2,9v7h4',2.2,MUST);P('M-19,-1Q-8,-8 0,-7Q2,-16 9,-15Q15,-13 13,-6Q12,8 -2,10Q-12,9 -19,-1z',CREAM,2.4);P('M-19,-1Q-8,-6 0,-2Q-2,5 -9,5z',GREY,2);P('M13,-11l8,3l-8,2z',MUST,1.8);P(O(9,-10,1.6),INK,0);g.restore()}
const sashOn=(d,l,x,y)=>{P(d,'#fffaf0',2.8);L(l,3.6,RED);at(x,y,.85,()=>P(STAR,MUST,3))};
/* ---------- the captain. Origin at the feet, looks right */
function boots(k=1){for(const x of[-9,6])at(x,0,k,()=>P('M-6,0V-15H4V-7Q12,-7 12,0z','#3a2f35',2.6))}
function hat(kind){if(kind==='bonnet'){P('M-20,3Q-24,-20 0,-22Q22,-21 21,2Q0,-8 -20,3z','#f6d9dc',2.8);L('M-20,3q4,5 7,-1q3,4 7,-2q3,4 7,-1q3,4 7,0q3,4 7,2',2.4);return}P(HAT,'#26344e',3,[26,2,-6,-10,.6]);L('M-20,-1Q-17,-17 0,-19.500Q17,-19 22,-1',2,MUST);at(1,-12,.62,()=>L(ANCH,3.4,CREAM))}
function captain(o){const{t,talk=0,dis='',flip=1,sash=0,mood=0,ill=0}=o,b=sin(t*2.2)*1.2,j=talk?abs(sin(t*13)):0;g.save();g.scale(flip,1);boots();g.translate(0,b*.5);
 L('M-13,-66q-9,6 -9,16q0,9 4,15',8.5);L('M-13,-66q-9,6 -9,16q0,9 4,15',4.6,'#cfc8be');P('M-22,-36l8,0l-2,9z',RED,2);
 P('M-19,-9Q-26,-42 -14,-60Q0,-69 14,-60Q25,-42 21,-9Q0,-3 -19,-9z',BLUE,3,[-24,-20,8,-40,.7]);P('M3,-62Q12,-60 13,-34L12,-7Q7,-5 3,-5Q0,-34 3,-62z',RED,2.4);for(let i=0;i<4;i++)P(O(-1,-50+i*12,2.2),MUST,1.4);
 if(sash)sashOn('M-15,-62Q2,-46 21,-22L15,-10Q-4,-34 -21,-48z','M-17,-55Q0,-40 18,-16',18,-14);
 P('M-20,-59Q-8,-67 -5,-56L-18,-49z',MUST,2.2);
 at(2,-76,1,()=>{P(O(0,0,15,15.500),SKIN,3,[-16,8,2,-2,.35]);P(O(6,5,4,3),'#d98a72',0);
  if(talk)P(`M4,${8}Q11,5 13,8Q12,${11+j*6} 8,${12+j*6}Q4,${11+j*4} 4,8z`,'#5c1f22',2);else L(mood<0?'M5,11Q9,7 13,10':'M4,8Q9,13 13,8',2.4);
  P(O(16,1,7.500,6.500),RED,2.6);P(O(14,-1,1.8),'#f6b7a4',0);P(O(7,-5,2.3,2.900),INK,0);L(talk||mood<0?'M2,-13L11,-9':'M2,-11Q7,-14 11,-11',3,'#8f887f');if(ill)P('M-14,10Q2,20 16,10L15,18Q2,27 -13,19z',GREEN,2.4)});
 if(dis.includes('nohat')){P('M-13,-83Q-12,-97 3,-96Q16,-95 16,-83Q3,-90 -13,-83z','#cfc8be',2.8);P(O(-9,-96,7),'#cfc8be',2.6)}else at(2,-84,1,()=>hat(dis.includes('bonnet')?'bonnet':''),1,-.05);
 if(talk){at(13,-52,1,()=>{P('M-7,-6Q8,-9 24,-7L24,4Q6,6 -6,6z',BLUE,2.8);P('M23,-9h6v15h-6z',MUST,2.2);P('M29,-6Q36,-8 38,-3L49,-3Q51,0 48,2L38,3Q34,7 29,4z',SKIN,2.4)},1,-.25-j*.12)}else P('M10,-56Q21,-50 20,-32L11,-30Q10,-42 5,-50z',BLUE,2.8);
 g.restore()}
/* ---------- the parrot. Looks right too */
function parrot(o){const{t,talk=0,dis='',flip=1,sash=0,mood=0,crest=0,fly=0}=o,j=talk?abs(sin(t*15)):0,big=dis.includes('hat')||dis.includes('coat')?1.12:1,b=sin(t*3.100)*1.2;g.save();g.scale(flip*big,big);if(mood<0)g.scale(1.06,.88);
 if(!fly)L('M-5,-10V0M-9,0H1M6,-9V0M2,0H12M-5,0l-2,-3M6,0l-2,-3',4.4);if(!fly)L('M-5,-10V-1M-8,-1H0M6,-9V-1M3,-1H11',1.9,MUST);
 g.translate(0,b*.5);P('M-10,-20L-37,2L-31,5L-34,11L-22,8L-2,-10z',RED,2.6,[-34,8,-12,-14,.6]);L('M-31,5L-12,-13',2);
 P('M-15,-15Q-22,-40 -6,-54Q14,-58 18,-40Q20,-14 4,-7Q-9,-4 -15,-15z',GREEN,3,[-18,-14,8,-34,.65]);P('M6,-42Q17,-40 14,-24Q11,-12 2,-10Q-1,-26 6,-42z',MUST,2.2);L('M4,-32q4,3 8,0M3,-24q4,3 8,0M2,-17q4,3 6,0',1.7);
 if(dis.includes('coat')){P('M-17,-9Q-23,-38 -8,-49Q2,-52 14,-47Q23,-34 19,-7Q0,-2 -17,-9z',BLUE,3,[-20,-12,8,-30,.7]);for(let i=0;i<3;i++)P(O(7,-38+i*11,2.2),MUST,1.4)}
 const wa=fly?sin(t*22)*.9-.3:talk?-.5-j*.35:0;if(sash)sashOn('M-13,-48Q4,-36 20,-20L13,-8Q-6,-26 -19,-35z','M-16,-42Q0,-30 16,-14',15,-13);
 at(-6,-42,1,()=>P('M-3,-4Q9,-6 9,6Q8,22 -11,31Q-9,24 -13,24Q-10,18 -14,17Q-9,8 -3,-4z',dis.includes('coat')?BLUE:'#357ab0',2.6,[-12,28,2,4,.6]),1,wa+(fly?.4:0));
 at(5,-58,1,()=>{const up=crest;for(let i=0;i<3;i++)at(-7+i*4,-9,1,()=>g.scale(up?1.5:1,up?1.7:1)||P('M-3,2Q-6,-12 0,-20Q6,-12 3,2z',i===1?MUST:RED,2.3),1,(up?-.42+i*.42:-1.850+i*.22)+(up?sin(t*17+i)*.08:0));
  P(O(0,0,14.500,14),GREEN,3,[-14,8,0,-4,.5]);P('M2,-9Q13,-9 13,1Q9,9 2,7Q-4,0 2,-9z',CREAM,2);
  P(`M10,4Q17,${6+j*4} 20,${8+j*9}Q12,${13+j*8} 8,8z`,'#a8741c',2.2);P('M9,-8Q27,-10 27,9Q20,1 10,4Q7,-2 9,-8z',MUST,2.6,[27,8,14,-4,.45]);
  P(O(6,-2,4.2,crest?5:4.2),'#fff',1.8);P(O(crest?7.500:7,-1.5,2),INK,0);if(!crest)L(mood<0?'M1,-9L10,-4':'M1,-5Q6,-8 11,-6',3);
  if(dis.includes('beard')){P('M2,8Q18,6 22,14Q18,32 8,34Q-4,26 -2,10z','#cfc8be',2.6);L('M5,15v10M11,15v12',1.8);L('M-1,9L-13,0',1.8)}
  if(dis.includes('hat'))at(1,-9,.92,()=>hat(''),1,.1);if(o.eat)at(19,9+sin(t*11)*1.5,.9,()=>cracker(1),1,.3);if(o.scarf)P('M-12,9Q0,18 13,10L12,17Q0,24 -11,16z',RED,2.2)});
 g.restore()}
/* ---------- the admiral: long, thin, much gold */
function admiral(o){const{t,talk=0,flip=1,sash=0}=o,j=talk?abs(sin(t*11)):0;g.save();g.scale(flip,1);P('M-9,0V-22H-1V0zM3,0V-22H10V0z',CREAM,2.5);P('M-11,0V-8H0V-4L4,0zM2,0V-8H11V-4L16,0z',INK,2);P('M-13,-14Q-15,-60 -10,-78Q0,-84 11,-78Q17,-50 14,-14L4,-22L-3,-14z',GREEN,3,[-16,-20,6,-40,.7]);for(let i=0;i<4;i++)P(O(4,-68+i*11,2.1),MUST,1.3);
 if(sash)sashOn('M-12,-77Q4,-60 16,-38L12,-24Q-4,-48 -15,-61z','M-13,-69Q1,-53 14,-31',13,-29);P('M-19,-79h12v7l-3,5l-3,-4l-3,4l-3,-5zM8,-79h12v7l-3,5l-3,-4l-3,4l-3,-5z',MUST,2.2);for(let i=0;i<3;i++)P(O(-8+i*5,-52,2.4),i%2?RED:MUST,1.4);
 at(1,-93,1,()=>{P(O(-9,2,7,11),CREAM,2.4);P(O(1,0,10.500,15),'#f3c9a5',2.8);P('M9,-4Q23,-1 21,4Q15,6 10,5z','#f3c9a5',2.4);P(O(6,-5,1.900),INK,0);L('M2,-10Q6,-13 10,-10',2.4);talk?P(`M3,8h8v${2+j*5}h-8z`,'#5c1f22',1.8):L('M4,10H11',2.2);P('M-13,-11Q-12,-24 1,-22Q13,-23 14,-10Q0,-15 -13,-11z',CREAM,2.4);at(1,-17,1.05,()=>{P(HAT,INK,2.6);L('M-20,-1Q-17,-17 0,-19Q17,-19 22,-1',2.6,MUST)});P('M-2,-38Q10,-52 20,-42Q12,-36 2,-34z',RED,2.2)});
 talk?at(12,-66,1,()=>{P('M-5,-5L20,-6V3L-4,5z',GREEN,2.6);P('M20,-6h5v9h-5z',MUST,2);P('M25,-5Q36,-6 38,-2Q35,3 25,3z','#f3c9a5',2.2)},1,-.35-j*.1):P('M9,-72Q19,-66 17,-44L10,-43Z',GREEN,2.6);g.restore()}
/* ---------- the crew */
const LOOK={nell:{s:'#c98557',h:'#5b2c22',c:RED,k:'braids'},tibb:{s:'#f0c49c',h:'#efe9df',c:BLUE,k:'beard'},oskar:{s:'#e9ae84',h:'#b5532b',c:GREEN,k:'big'},fenna:{s:'#8a563a',h:'#1d191c',c:MUST,k:'glass'},pim:{s:'#f3cda6',h:'#e0a62f',c:BLUE,k:'cap'},marrow:{s:'#b0714a',h:'#1d191c',c:'#fff7e6',k:'cook'},ludo:{s:'#7b4a33',h:'#1d191c',c:RED,k:'sing'},ada:{s:'#e9b58c',h:'#8d8a92',c:GREEN,k:'doc'}};
function mate(id,o){const{t,r=0,nap=0,sal=0,joy=0}=o,k=r?1:0,wob=r?sin(t*20)*1.6:0;g.save();if(id==='sir'){if(k)g.rotate(.2);g.translate(wob,joy?-abs(sin(t*9))*5:0);g.scale(1.25,1.25);L('M-3,-6V0H3M4,-6V0H10',2.6,MUST);P('M-20,-16Q-8,-10 -2,-16Q-2,-30 6,-34Q16,-34 15,-24Q14,-18 14,-14Q12,-3 0,-4Q-14,-4 -20,-16z',o.gold?'#f4c430':CREAM,2.6,[-18,-6,6,-18,.35]);P('M-12,-13Q-2,-16 5,-12Q0,-6 -7,-7z',GREY,2);P('M14,-29Q24,-29 25,-25Q20,-22 14,-23z',MUST,2);nap?L('M6,-28h5',2):P(O(9,-28,1.700),INK,0);P('M-1,-34Q6,-43 14,-35Q6,-37 -1,-34z',BLUE,2);P('M1,-19Q8,-15 14,-19L12,-13L7,-16L2,-13z',RED,1.8);if(k)P('M8,-14Q20,-18 24,-12Q16,-8 8,-9z',GREY,2.2);g.restore();return}
 const q=LOOK[id],B=q.k==='big'?1.22:1;g.scale(B,B);if(k)g.rotate(.2);if(nap)g.rotate(-.12+sin(t*1.500)*.04);g.translate(wob,joy?-abs(sin(t*9))*5:0);
 P('M-9,-2V-18H9V-2H1V-12H-1V-2z','#35425e',2.4);P('M-10,0V-4H-1V0zM1,0V-4H11V0z',INK,2);P('M-11,-15Q-13,-34 -7,-37H7Q13,-34 11,-15z',q.c,2.6,[-12,-16,4,-28,.45]);
 if(q.k!=='cook'&&q.k!=='doc')L('M-11,-31H11M-12,-25H12M-11,-19H11',2,CREAM);else if(q.k==='cook')P('M-6,-34H6L7,-10H-7z',CREAM,2);else P('M-2,-37L0,-16L3,-37z',CREAM,2);
 at(0,-47,1,()=>{if(q.k==='braids')L('M-10,2q-7,4 -5,13M8,3q6,5 4,12',6),L('M-10,2q-7,4 -5,13M8,3q6,5 4,12',2.8,q.h);P(O(0,0,11.500,11),q.s,2.7,[-12,6,2,-2,.3]);P(O(11.500,1,3.2),q.s,2.1);
  if(nap)L('M2,-1h5',2.2);else if(k){P(O(4,-2,3.5),'#fff',1.6);P(O(5.5,-2,1.6),INK,0)}else P(O(5,-2,1.7,2.2),INK,0);
  if(q.k==='beard')P('M-9,3Q4,4 11,4Q12,16 2,19Q-9,15 -9,3z',q.h,2.4);else if(k)P(O(6,6,2.5,3),'#5c1f22',1.6);else if(q.k==='sing'&&!nap)P(O(7,6,2.3,1.6+abs(sin(t*4))*1.6),'#5c1f22',1.6);else L('M3,5Q7,8 10,5',2);
  if(q.k==='big'){P('M-3,4Q6,2 12,5Q8,9 4,7Q0,10 -3,4z',q.h,2.2);P('M-11,-5Q-8,-14 2,-13Q11,-12 11,-5Q0,-8 -11,-5z',q.h,2.4)}
  else if(q.k==='cook')P('M-10,-8Q-17,-20 -5,-21Q0,-27 6,-21Q17,-20 10,-8Q0,-11 -10,-8z',CREAM,2.4);
  else if(q.k==='cap'){P('M-11,-5Q-10,-15 1,-15Q11,-14 11,-6Q0,-9 -11,-5z',BLUE,2.4);P('M8,-7Q16,-8 18,-4Q12,-4 8,-5z',INK,1.5)}
  else if(q.k==='glass'){P('M-12,2Q-16,-14 0,-15Q12,-14 10,-6Q0,-11 -4,-3Q-5,6 -12,2z',q.h,2.2);P('M-12,-6L12,-10L12,-6L-12,-2z',RED,1.8)}
  else if(q.k==='doc'){P('M-11,3Q-15,-13 0,-14Q12,-13 11,-5Q0,-9 -5,-2z',q.h,2.4);P(O(-8,-12,5),q.h,2.2);L(O(5,-2,4),1.7)}
  else if(q.k==='sing'){P(O(-6,-9,6)+O(1,-12,6)+O(7,-8,5),q.h,2);P('M-12,-1L12,-7L12,-3L-12,3z',MUST,1.8)}
  else P('M-12,0Q-12,-14 0,-14Q12,-14 11,-4Q2,-9 -4,-7Q-8,-6 -12,0z',q.h,2.4);if(q.k==='braids')P('M-11,-4L11,-9L12,-5L-11,0z',MUST,1.8)});
 if(k){P('M5,-34L22,-33L22,-26L5,-26z',q.c,2.4);P(O(26,-29.500,4.5),q.s,2.2)}else if(sal>0){P('M6,-35L17,-42L12,-51L7,-49L10,-42L3,-32z',q.c,2.2)}else P('M5,-34Q14,-30 12,-19L6,-18Q7,-26 2,-30z',q.c,2.4);
 g.restore()}
/* ---------- things that went wrong and stay */
const PROP={anchor:()=>{},
 johns:()=>{P('M-13,-14H13L15,4L22,18L13,21L3,4L-3,4L-9,22L-18,19L-13,2z',RED,2.6,[-16,18,2,-6,.4]);L('M0,-14V2',1.8);P('M-13,-14L-25,-4L-21,1L-12,-6zM13,-14L25,-6L21,0L12,-6z',RED,2.4)},
 sheet:()=>{P('M-22,0Q-20,-14 -8,-13Q2,-20 12,-11Q24,-10 23,0z',CREAM,2.6);L('M-12,-2Q-8,-8 -8,-12M8,-2Q8,-8 11,-10',1.8);P('M-3,-10h8v5h-8z',RED,1.6)},
 fish:()=>{P('M-20,-14L-12,-7Q-2,-16 12,-10Q20,-6 12,-1Q-2,4 -12,-4L-21,2z','#5b93a8',2.6,[-10,2,4,-10,.5]);P(O(10,-7,1.8),INK,0);L('M4,-11Q1,-6 4,-1',1.8)},
 spoons:()=>{for(let i=-1;i<2;i++)at(i*8,-2,1,()=>{L('M0,0V-14',4.2);L('M0,0V-14',1.8,GREY);P(O(0,-18,4,5.5),GREY,2)},1,i*.3)},
 clock:()=>{P(O(0,-14,14),CREAM,3);L('M0,-14V-24M0,-14V-22',2.6);L('M0,-26v2M12,-14h-2M0,-2v-2M-12,-14h2',2);P('M-5,-30h10v3h-10z',MUST,2)},
 cannon:()=>{P('M-18,-20Q-20,-9 -12,-9L20,-13V-22L-10,-23Q-17,-24 -18,-20z','#4b4a55',2.8);P('M19,-24h5v13h-5z','#4b4a55',2.4);P(O(-6,-6,7),WOOD,2.6);P(O(-6,-6,2),INK,0)},
 bump:()=>{P('M-22,14L-17,-10L-4,-18L10,-12L20,2L17,14z','#8d8078',3,[20,12,-6,-10,.6]);L('M-6,-8L0,0L-3,7',2);P(O(8,-2,3.5),'#cfc8be',1.8)},
 crab:()=>{L('M-10,-3l-6,4M-7,-2l-4,4M10,-3l6,4M7,-2l4,4',2.6);P('M-13,-7Q-10,-15 0,-15Q10,-15 13,-7Q8,-1 0,-1Q-8,-1 -13,-7z',RED,2.6);P('M-12,-10Q-22,-14 -18,-22Q-14,-18 -13,-21Q-9,-16 -12,-10zM12,-10Q22,-14 18,-22Q14,-18 13,-21Q9,-16 12,-10z',RED,2.2);L('M-4,-15v-4M4,-15v-4',2);P(O(-4,-20,2)+O(4,-20,2),INK,0)},
 hat:()=>{},web:()=>{L('M0,-22V22M-22,0H22M-16,-16L16,16M16,-16L-16,16M-9,0L-6,-6L0,-9L6,-6L9,0L6,6L0,9L-6,6zM-17,0L-12,-12L0,-17L12,-12L17,0L12,12L0,17L-12,12z',1.3,CREAM);P(O(5,4,3.5),INK,0);L('M5,4l5,-3M5,4l5,3M5,4l-5,-3M5,4l-5,3',1.4)},
 bun:()=>{at(0,-15,1,()=>gull(1));P(O(17,-18,6,4.5),'#d28f45',2.2);L('M14,-19h6M17,-22v6',1.4,CREAM)},
 mop:()=>{L('M0,0L8,-40',4.8);L('M0,0L8,-40',2.2,WOOD);P('M2,-38Q-4,-54 6,-55Q18,-56 15,-38L11,-43L8,-37L6,-43z',CREAM,2.4)},
 paint:()=>{P('M-26,0Q-18,-6 -6,-4Q6,-8 16,-4Q28,-3 26,1Q10,5 -8,3Q-22,5 -26,0z','#357ab0',2.4);P('M0,-15L16,-9L11,1L-1,-6z',GREY,2.4)},
 boot:()=>at(0,0,1.3,()=>P('M-6,0V-15H4V-7Q12,-7 12,0z',WOOD,2.4))};
function pot(an,t){P('M-17,-20Q-20,-2 -8,0H8Q20,-2 17,-20z','#4b4a55',2.8,[-18,-4,8,-14,.6]);if(an)at(2,-29,1.35,()=>{L(ANCH,6);L(ANCH,2.6,GREY)},1,.35);P('M-19,-23H19V-18H-19z','#6a6975',2.4);L('M-12,-26q4,-3 8,0t8,0t8,0',2.6,'#d98b3a');if(!an)L(`M-5,-32q${3+sin(t*3)*2},-5 0,-9M5,-31q${-3+sin(t*3)*2},-5 0,-10`,2,'rgba(29,25,28,.45)')}
/* ---------- from the deep: 16 finds, each about 44 wide, standing on 0 */
const FIND={boot:()=>at(-2,0,1.8,()=>{P('M-6,0V-15H4V-7Q12,-7 12,0z',WOOD,2);L('M-6,-11H4',1.5)}),
 tea:()=>{P('M14,-14Q28,-18 26,-30L20,-28Q20,-22 12,-20z',BLUE,2.4);L('M-16,-22q-12,0 -10,8q2,7 12,5',5);L('M-16,-22q-12,0 -10,8q2,7 12,5',2,BLUE);P('M-17,-14Q-18,-28 0,-28Q18,-28 17,-14Q16,-1 8,0H-8Q-16,-1 -17,-14z',BLUE,2.8,[-16,0,6,-20,.5]);P('M-10,-27Q0,-35 10,-27z',CREAM,2.2);P(O(0,-34,3),MUST,2);at(0,-13,.6,()=>P(STAR,CREAM,2))},
 brolly:()=>{L('M0,-34V-4q0,5 6,4q5,-2 3,-6',4.6);L('M0,-34V-4q0,5 6,4q5,-2 3,-6',1.8,WOOD);P('M-26,-22Q-22,-46 0,-46Q22,-46 26,-22Q19,-28 13,-22Q7,-28 0,-22Q-7,-28 -13,-22Q-19,-28 -26,-22z',RED,2.6,[-26,-20,4,-40,.5]);L('M0,-46V-50M-13,-22Q-10,-40 0,-46Q10,-40 13,-22',2)},
 horn:()=>{L('M-24,-10H16Q26,-10 26,-16Q26,-22 16,-22H-10',6.5);L('M-24,-10H16Q26,-10 26,-16Q26,-22 16,-22H-10',3,MUST);P('M-8,-27Q-22,-26 -30,-38V-6Q-22,-18 -8,-17z',MUST,2.6,[-30,-8,-14,-26,.5]);P(O(-28,-22,5,14),'#5c1f22',2.2);P(O(-29,-25,2.6)+O(-27,-16,2.6),'#fff',1.6);P(O(-30,-25,1.1)+O(-28,-16,1.1),INK,0);L('M4,-22v12',2)},
 door:()=>{P('M-16,0V-44H16V0z',GREEN,2.8,[-16,0,8,-30,.5]);P('M-10,-39H10V-26H-10zM-10,-21H10V-5H-10z',null,1.8);P(O(11,-22,2.6),MUST,1.8);L('M-19,0H19',4)},
 cake:()=>{P('M-22,0V-14H22V0z',CREAM,2.6);P('M-15,-14V-26H15V-14z','#f6d9dc',2.4);P('M-8,-26V-36H8V-26z',CREAM,2.2);L('M-22,-10q5,6 11,0t11,0t11,0t11,0M-15,-23q4,5 7.5,0t7.5,0t7.5,0t7.5,0',2,RED);at(0,-41,.5,()=>P(HEART,RED,3.4));L('M-26,0H26',4)},
 chair:()=>{P('M-13,-18V-46L-7,-40L0,-50L7,-40L13,-46V-18z',MUST,2.6,[-13,-18,6,-40,.4]);P('M-8,-22V-37H8V-22z',RED,2);P('M-16,-19H16V-12H-16z',RED,2.4);L('M-13,-12V0M13,-12V0',5.5);L('M-13,-12V0M13,-12V0',2.4,MUST)},
 tub:()=>{P('M-28,-22H28Q28,-4 14,-4H-14Q-28,-4 -28,-22z',CREAM,2.8,[-26,-2,4,-20,.35]);P('M-26,-22q6,-5 13,0t13,0t13,0t13,0z','#5b93a8',2.2);L('M-16,-4l-4,4M16,-4l4,4',4);P('M-31,-25H31V-21H-31z',CREAM,2);P(O(6,-31,5)+O(14,-28,3.6),'#fff',1.8);L('M-24,-25v-10h8v4',3.4);L('M-24,-25v-10h8v4',1.3,GREY)},
 globe:()=>{L('M0,-4V0M-12,0H12',4.6);L('M15,-36A21,21 0 0 1 0,-4',5);L('M15,-36A21,21 0 0 1 0,-4',2,MUST);P(O(-2,-25,17),'#3a78a3',2.8,[-16,-10,4,-32,.5]);L('M-18,-27q8,4 16,0t15,0M-16,-17q7,4 14,0t12,0M-2,-42V-8',1.5,CREAM)},
 chest:()=>{P('M-24,0V-20H24V0z',WOOD,2.8,[-24,0,6,-16,.5]);P('M-24,-20Q-26,-44 -14,-44H22Q14,-40 24,-20z',WOOD,2.8);L('M-24,-14H24',2);P('M-9,-20V-31H11V-20z','#c98557',2.2);P('M-9,-31Q1,-38 11,-31z','#c98557',2.2);P('M-2,-28h6v5h-6z',MUST,1.6);P('M-4,-17H4V-8H-4z',MUST,2)},
 sock:()=>{P('M-14,-46H0V-14Q20,-14 24,-6Q24,2 14,1H-6Q-14,0 -14,-10z',RED,2.6,[-14,0,6,-20,.4]);L('M-14,-39H0M-14,-31H0M-14,-23H0M-13,-14L0,-14',2.6,CREAM);P('M14,-12Q24,-10 24,-4Q24,2 14,1Q10,-6 14,-12z',BLUE,2)},
 bust:()=>{P('M-16,0V-9H16V0z',GREY,2.6);P('M-11,-9Q-14,-30 0,-32Q14,-30 11,-9z','#cfc8be',2.6,[-12,-8,4,-26,.45]);P(O(1,-36,12),'#cfc8be',2.6,[-10,-28,2,-42,.35]);P('M9,-42Q25,-44 24,-28Q18,-35 9,-32z',GREY,2.4);P(O(5,-38,3),'#fff',1.6);L('M-6,-46q-6,-8 0,-12M-1,-48q0,-8 6,-10',3.4);L('M-6,-46q-6,-8 0,-12M-1,-48q0,-8 6,-10',1.2,GREY);L('M-5,-24l5,4M4,-22l4,4',1.6)},
 squid:()=>{for(let i=0;i<4;i++)L(`M${-9+i*6},-18q${-8+i*3},8 ${-4+i*2},17q3,3 6,-1`,5);for(let i=0;i<4;i++)L(`M${-9+i*6},-18q${-8+i*3},8 ${-4+i*2},17q3,3 6,-1`,2.2,'#d98a72');P('M-13,-16Q-15,-34 0,-52Q15,-34 13,-16Q0,-11 -13,-16z','#d98a72',2.7,[-12,-14,4,-34,.5]);P('M-8,-40L-19,-34L-13,-30zM8,-40L19,-34L13,-30z','#d98a72',2.2);P(O(-5,-22,4)+O(5,-22,4),'#fff',1.8);P(O(-4,-22,1.8)+O(6,-22,1.8),INK,0)},
 bowl:()=>{P('M-12,-38H12Q24,-28 20,-12Q15,0 0,0Q-15,0 -20,-12Q-24,-28 -12,-38z','#dcebea',2.7);P('M-20,-26Q-10,-30 0,-26T20,-26Q23,-14 15,-5Q8,0 0,0Q-10,0 -16,-6Q-22,-14 -20,-26z','#7fb3c4',1.8);P('M-9,-13L-15,-19V-7zM-10,-13Q-2,-22 9,-13Q-2,-4 -10,-13z','#e07b2f',2);P(O(4,-14,1.5),INK,0);L('M-13,-38H13',4)},
 sign:()=>{L('M0,0V-24',6);L('M0,0V-24',2.6,WOOD);P('M-28,-48H28V-20H-28z',CREAM,2.8);txt('NO',0,-41,11,RED);txt('FISHING',0,-28,11)},
 moon:()=>at(2,-22,1.25,()=>{P('M-4,-16Q16,-13 14,3Q10,18 -8,14Q6,6 4,-4Q3,-12 -4,-16z',MUST,2.3,[14,14,-2,-8,.4]);L('M4,4q3,2 5,0',1.8);P(O(8,-3,1.3),INK,0)})};
const coin=(s=1)=>{g.save();g.scale(s,s);P(O(0,0,10),MUST,2.6,[-8,8,4,-4,.35]);L(O(0,0,6.2),1.3,'#8a5f12');at(0,0,.42,()=>P(STAR,CREAM,0));g.restore()};
const cracker=(s=1)=>{g.save();g.scale(s,s);P('M-10,-8L-7,-11L-3,-9L0,-11L4,-9L8,-11L10,-8V7L7,10L3,8L0,10L-4,8L-8,10L-10,7z','#e5b56b',2.4,[-10,8,4,-4,.35]);for(const[x,y]of[[-4,-4],[4,-4],[0,0],[-4,4],[4,4]])P(O(x,y,1.2),INK,0);g.restore()};
function crate(k){if(k==='chest'){P('M-20,0V-16H20V0z',WOOD,2.8,[-20,0,6,-14,.5]);P('M-21,-16Q-20,-32 0,-32Q20,-32 21,-16z','#b8703c',2.8);L('M-12,-30V0M12,-30V0',4.5);L('M-12,-30V0M12,-30V0',1.8,MUST);P('M-5,-20H5V-9H-5z',MUST,2.2);return}
 if(k==='crab'){P('M-22,-18Q-36,-24 -31,-38Q-25,-32 -23,-37Q-16,-29 -20,-18zM22,-18Q36,-24 31,-38Q25,-32 23,-37Q16,-29 20,-18z',RED,2.4)}
 P('M-18,0V-28H18V0z','#c98a52',2.8,[-18,0,8,-24,.45]);L('M-18,-20H18M-18,-9H18',2);L('M-15,-1L15,-27',5);L('M-15,-1L15,-27',2.2,'#e5b56b');if(k==='crab'){P('M-12,-20H12V-9H-12z',INK,1.4);P(O(-5,-14.5,3.6)+O(5,-14.5,3.6),'#fff',0);P(O(-4,-14,1.7)+O(4,-14,1.7),INK,0)}else at(0,-14,.62,()=>{P(O(0,0,12),CREAM,3);P(STAR,RED,0)})}
/* ---------- what the ship can wear */
const HULL={green:['#1f5a41',MUST],navy:['#22365c','#cfc8be'],pink:['#d9788a',CREAM],black:['#2a262c',MUST],gold:['#c98a1c','#f6d77a']};
const FIGS={spoon:()=>at(8,-6,1,()=>{L('M-16,14L8,-8',7);L('M-16,14L8,-8',3.4,MUST);P(O(0,0,9,13),MUST,2.6,[-6,10,4,-6,.4])},1,.9),mercat:()=>at(6,-4,1.35,()=>tattoo('mermaid')),goose:()=>at(4,8,1,()=>{P('M-18,8Q-6,8 0,-6Q4,-22 14,-24Q24,-24 23,-16Q14,-16 12,-4Q8,12 -14,16z',CREAM,2.6);P('M22,-22L36,-26L34,-19L37,-14L22,-15z',MUST,2);P(O(16,-20,3.4),'#fff',1.6);P(O(17,-20,1.4),INK,0)}),crumb:()=>at(2,14,.72,()=>{GOLD=1;parrot({t:0});GOLD=0})};
/* a sail's pattern, drawn inside the sail: x middle, y top, w half width, h height */
const SAILS={rain:(x,y,W,H)=>{[RED,'#e07b2f',MUST,GREEN,BLUE,'#6b4a7d'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(x-80,y-14+i*(H+28)/6,160,(H+28)/6+1)})},sun:(x,y,W,H)=>{g.fillStyle=MUST;g.fillRect(x-80,y-20,160,H+60);at(x,y+H*.48,min(1.2,H/50),()=>{for(let i=0;i<12;i++)at(0,0,1,()=>P('M-4,-17L0,-26L4,-17z',CREAM,1.6),1,i*PI/6);P(O(0,0,14),CREAM,2.4);L('M-7,-2q2,-3 4,0M3,-2q2,-3 4,0M-4,5q4,4 8,0',2)})},stripes:(x,y,W,H)=>{g.fillStyle=RED;for(let i=-2;i<=2;i++)g.fillRect(x+i*26-6.5,y-20,13,H+50)},patch:(x,y,W,H)=>{[[-30,.2,20,18,BLUE],[12,.1,24,20,MUST],[-8,.52,26,20,RED],[24,.6,18,20,GREEN],[-38,.68,18,16,MUST]].forEach(([a,b,c,d,col])=>P(`M${x+a},${round(y+b*H)}h${c}v${d}h${-c}z`,col,1.8))},
 roses:(x,y,W,H)=>{for(const[a,b]of[[-28,.25],[20,.22],[-4,.6],[-36,.75],[32,.7]])at(x+a,y+b*H,.62,()=>tattoo('rose'))},night:(x,y,W,H)=>{g.fillStyle='#22365c';g.fillRect(x-80,y-20,160,H+60);for(const[a,b,c]of[[-34,.2,.5],[30,.25,.6],[-14,.7,.45],[36,.75,.4],[-40,.6,.35]])at(x+a,y+b*H,c,()=>P(STAR,MUST,0));at(x+2,y+H*.44,min(1.1,H/60),()=>tattoo('moon'))},
 face:(x,y,W,H)=>at(x-2,y+H*.52,min(1.25,H/44),()=>{P(O(0,0,15),SKIN,2.6);P(O(8,2,7),RED,2.4);P(O(2,-5,2.2),INK,0);L('M-4,9Q4,14 10,10',2.4);at(-1,-9,.9,()=>hat(''),1,-.05)})};
/* ---------- tattoos */
function tattoo(id){switch(id){case'swallow':swallow();break;case'heart':P(HEART,RED,2.4,[10,8,-4,-4,.5]);P('M-17,2Q0,-5 17,1L15,8Q0,2 -15,9z',CREAM,2);break;case'anchor':at(0,0,1.35,()=>{L(ANCH,5.4);L(ANCH,2.2,BLUE)});L(O(0,-15,3),2);break;case'star':P(STAR,RED,2.2);at(0,0,1.7,()=>L(STAR,1.2));break;
 case'rose':P('M-3,6Q-16,2 -18,12Q-8,16 -2,9zM4,6Q14,4 17,14Q8,16 2,9z',GREEN,2);P('M-13,-3Q-14,-15 -3,-15Q6,-19 12,-10Q17,1 7,8Q-3,12 -10,6Q-14,2 -13,-3z',RED,2.4,[10,8,-4,-6,.5]);L('M-5,-4Q0,-11 6,-5Q7,2 0,2Q-5,1 -2,-3M-9,-6Q-8,6 3,7',1.8);break;case'bell':at(0,1,1.2,()=>icon('bell'));break;case'soup':at(0,15,.95,()=>pot(0,1));break;
 case'compass':P(O(0,0,16),CREAM,2.4);P('M0,-14L4,0L0,14L-4,0z',RED,1.8);P('M-14,0L0,-3L14,0L0,3z',BLUE,1.6);break;case'fish':at(3,5,.9,PROP.fish);break;case'knot':L('M-17,-6Q2,-14 4,0Q4,11 -6,8Q-13,1 -2,-4Q10,-9 17,6',7);L('M-17,-6Q2,-14 4,0Q4,11 -6,8Q-13,1 -2,-4Q10,-9 17,6',3.2,'#d9b36a');break;
 case'moon':P('M4,-16Q-16,-13 -14,3Q-10,18 8,14Q-6,6 -4,-4Q-3,-12 4,-16z',MUST,2.4);at(9,-4,.45,()=>P(STAR,CREAM,3));L('M-10,4q3,2 5,0',1.8);break;case'dagger':P('M-3,4L-4,-16Q3,-21 5,-12L3,4z',GREY,2.2);P('M-8,3H8V7H-8z',MUST,2);P('M-3,7H3V18H-3z',RED,2);P('M5,-14q8,2 6,8',null,0);P(O(9,-10,4,3),MUST,1.8);break;
 case'snake':L('M-15,12Q-2,16 0,6Q1,-3 -8,-5Q-13,-12 -2,-14Q8,-14 12,-6',7);L('M-15,12Q-2,16 0,6Q1,-3 -8,-5Q-13,-12 -2,-14Q8,-14 12,-6',3.2,GREEN);P(O(13,-4,4.5),GREEN,2);P(O(14,-5,1.2),INK,0);L('M16,-1l4,3',1.6,RED);break;case'eye':P('M-18,0Q0,-17 18,0Q0,17 -18,0z',CREAM,2.4);P(O(0,0,7),BLUE,2);P(O(0,0,3),INK,0);L('M-12,-9l-3,-5M0,-12v-6M12,-9l3,-5',2);break;
 case'boat':P('M-16,5H16L10,14H-10z',RED,2.4);P('M-1,3V-16Q12,-8 12,3z',CREAM,2.2);P('M-4,3V-12Q-12,-6 -12,3z',CREAM,2.2);break;case'crab':at(0,10,.95,PROP.crab);break;case'mermaid':P('M-2,2Q12,6 8,14Q4,18 -4,15L-12,18L-9,11L-14,7Q-6,9 -2,8z',GREEN,2.2);P('M-7,2V-7L-8,-16L-3,-12H4L9,-16L8,-6Q6,3 0,4z','#d28f45',2.2);P(O(-2,-7,1.3)+O(4,-7,1.3),INK,0);L('M-1,-3q2,2 4,0',1.5);break;
 case'cherry':L('M-7,4Q-4,-10 6,-15Q9,-4 8,5',2.2,GREEN);P(O(-7,8,6.5),RED,2.2);P(O(8,9,6.5),RED,2.2);P('M6,-15Q15,-18 17,-9Q9,-8 6,-15z',GREEN,2);break;case'skull':at(0,14,.9,()=>{pot(0,1);P(O(-6,-11,3)+O(6,-11,3),CREAM,0);L('M-6,-5Q0,0 6,-5',2,CREAM)});break;case'horse':P('M-2,-16Q8,-16 7,-9L14,-7L13,-3L6,-3Q9,6 2,11Q-2,18 -7,14Q-3,13 -3,8Q-10,2 -5,-6Q-9,-12 -2,-16z',MUST,2.2);P(O(3,-10,1.3),INK,0);L('M-6,-6l-5,-2M-7,0l-5,0M-5,6l-4,3',2);break;
 case'light':P('M-6,16L-4,-6H4L6,16z',CREAM,2.2);P('M-5.500,9L-5,3H5L5.500,9z',RED,1.8);P('M-5,-6V-13H5V-6z',MUST,2);P('M-7,-13L0,-19L7,-13z',RED,2);L('M8,-10l9,-4M8,-8l9,3M-8,-10l-9,-4M-8,-8l-9,3',2,MUST);break;case'mom':P(HEART,RED,2.4);P('M-18,-3H18V6H-18z',CREAM,2);txt('MOM',0,2,9);break;case'crown':at(-1,10,.85,()=>hat(''));break;case'parrot':at(-2,17,.55,()=>parrot({t:0}));break}}
function swallowsRow(n,ro){for(let i=0;i<3;i++){g.globalAlpha=i<n?1:.2;at(-34+i*34,0,1,()=>swallow(i<n?ro?MUST:BLUE:GREY));g.globalAlpha=1}}
/* ---------- the stage: sizes, paper, sea, ship */
let w=0,h=0,dpr=1,quality=2,sT=0,sB=0,K=1,CX=0,DY=0,HW=181,sTop=0,sBot=0,cT=0,cB=0,cH=0,cW=0,MH=232,U=1,skyC=null,farC=null,farW=0,waves=[],shipC=null,panelC=null,bakedSea=-1;
/* each sea is another skin: paper, water, far land, warm */
const TONE=[{p:'#efcaa6',q:'#e2b088',s:BLUE,l:GREEN},{p:'#e3b07f',q:'#d2935f',s:'#2f6f73',l:RED},{p:'#d9c1a7',q:'#c0a386',s:'#4c6676',l:'#8d8a80'},{p:'#cf9a6c',q:'#b97f50',s:'#245a63',l:'#75503c'},{p:'#f4d9bd',q:'#e8bd97',s:'#3a78a3',l:'#e8dcc6'},{p:'#bb7f56',q:'#a2673f',s:'#234b75',l:RED},{p:'#92603f',q:'#754628',s:'#1f3d63',l:'#4d3a4a'}];
/* a low screen gives what is over to the sea, a tall one to the mast */
const FEED=document.documentElement.dataset.feed!==undefined,MH0=ex=>ex>90*K;
const toX=x=>CX+x*K,toY=y=>DY+y*K;
const mk=(W,H)=>{const c=document.createElement('canvas');c.width=max(1,ceil(W*dpr));c.height=max(1,ceil(H*dpr));const q=c.getContext('2d');q.setTransform(dpr,0,0,dpr,0,0);return[c,q]};
const ceil=Math.ceil;
function size(){w=Page.innerWidth||360;h=Page.innerHeight||640;dpr=min(devicePixelRatio||1,quality);const cs=getComputedStyle($('probe'));U=w>h?clamp(min(w/1280,h/800),1,1.7):1;$('toast').style.transform=U>1?`scale(${U})`:'';$('toast').style.transformOrigin='50% 0';sT=parseFloat(cs.paddingTop)||0;sB=parseFloat(cs.paddingBottom)||0;$('ui').style.setProperty('--t',sT+'px');$('ui').style.setProperty('--b',sB+'px');
 cv.width=round(w*dpr);cv.height=round(h*dpr);const top=sT+10;sTop=top+96;cB=h-sB-(FEED?4:46);cH=clamp(h*.2,104,196);cH=min(cH,(cB-sTop)*.38);cT=cB-cH;sBot=cT-10;const sh=sBot-sTop;K=min(w/390,sh/256,2.1);CX=w/2;const ex=sh-256*K;DY=sBot-70*K-ex*(MH0(ex)?.24:.5);HW=clamp(w/K/2-12,176,330);cW=min(w,cH*4.6,620);MH=clamp((DY-sTop)/K-12,170,430);
 {const tall=toY(-226)-sTop>66;$('toast').style.top=round(tall?sTop:sT+7)+'px';$('toast').style.left=$('toast').style.right=(tall?12:60)+'px'};bakedSea=-1;layCard()}
const sR=n=>{let q=n*9301+49297;return()=>{q=(q*9301+49297)%233280;return q/233280}};
/* the paper with its rays and little filler stars, painted once for each sea */
function bake(s){bakedSea=s;const T=TONE[s],hor=toY(18);let q;[skyC,q]=mk(w,h);const G=g;g=q;g.fillStyle=T.p;g.fillRect(0,0,w,h);const sx=w*(MH>300?.8:.74),sy=MH>300?max(sTop+52*K,hor-318*K):max(sTop+20,hor-190*K),R=hypot(w,h);
 g.fillStyle=T.q;for(let i=0;i<18;i++){const a=i/18*TAU+.1;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+cos(a)*R,sy+sin(a)*R);g.lineTo(sx+cos(a+.17)*R,sy+sin(a+.17)*R);g.fill()}
 const rr=sR(s+3);for(let i=0;i<w*h/1500;i++){g.fillStyle=`rgba(60,25,15,${.05+rr()*.07})`;g.fillRect(rr()*w,rr()*h,1.5,1.5)}
 if(s===6){at(sx,sy,K*1.5,()=>P('M4,-20Q-20,-16 -18,4Q-12,22 10,17Q-8,8 -5,-5Q-4,-15 4,-20z',MUST,2.6))}else if(s===2)at(sx,sy,K*1.4,()=>P(O(0,0,17),CREAM,2.6,[-16,14,6,-6,.4]));else at(sx,sy,K*1.3,()=>{for(let i=0;i<12;i++)at(0,0,1,()=>P('M-4,-20L0,-31L4,-20z',i%2?MUST:RED,2.2),1,i*PI/6);P(O(0,0,18),MUST,3,[-16,14,6,-6,.4]);L('M-8,-2q2,-3 4,0M4,-2q2,-3 4,0M-5,6q5,5 10,0',2.2)});
 for(let i=0;i<10+w/70;i++){const x=rr()*w,y=sTop-40*K+rr()*(hor-sTop-20*K);if(hypot(x-sx,y-sy)<60*K||y<sTop+8&&(x<190||x>w-190))continue;at(x,y,K*(.35+rr()*.35),()=>i%3?P(STAR,s===6?MUST:INK,0):P(O(-6,0,2)+O(0,0,3)+O(6,0,2),INK,0))}
 for(let i=0;i<2+w/300;i++){const x=(i+.3+rr()*.3)*w/(2+floor(w/300)),y=sTop+(20+rr()*50)*K;at(x,y,K*(.7+rr()*.4),()=>{P('M-46,10Q-54,-2 -40,-6Q-40,-20 -24,-18Q-16,-32 0,-24Q14,-34 22,-18Q38,-22 40,-6Q54,-4 46,10z',s===2?'#cfc4b8':CREAM,2.8,[0,14,0,-8,.35]);L('M-28,-4Q-28,-12 -20,-10Q-15,-6 -21,-3M4,-8Q6,-17 15,-13Q19,-6 11,-4',2.2)})}
 farW=max(w,620*K);[farC,q]=mk(farW,130*K);g=q;g.translate(0,118*K);g.scale(K,K);const FW=farW/K;for(let i=0,n=max(3,round(FW/210));i<n;i++){at((i+.5)*FW/n+(rr()-.5)*40,0,.8+rr()*.35,()=>far(s,i),rr()<.5?-1:1)}
 waves=[0,1,2].map(i=>{const W=64,H=60;const[c,q2]=mk(W*K,H*K);g=q2;g.scale(K,K);const col=i===0?mixc(T.s,'#ffffff',.22):i===1?mixc(T.s,'#ffffff',.08):T.s;for(const o of[-64,0,64])at(o,0,1,()=>{P('M-3,60V22Q12,20 20,10Q30,-1 42,5Q51,11 45,18Q40,22 36,17Q34,28 67,22V60z',col,0,[30,60,30,16,.5]);L('M-3,22Q12,20 20,10Q30,-1 42,5Q51,11 45,18Q40,22 36,17Q34,28 67,22',2.8);L('M20,16Q29,6 39,9Q44,12 41,14',2,CREAM);L('M6,30q8,3 14,-2M34,36q9,3 16,-2',2,'rgba(251,238,214,.6)')});return c});
 bakeShip();bakePanel();g=G}
const mixc=(a,b,k)=>{const n=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=n(a),B=n(b);return'#'+A.map((v,i)=>round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
/* the far shore of each sea */
function far(s,i){const T=TONE[s];if(s===0){P('M-80,2Q-70,-26 -40,-30Q-10,-50 20,-34Q60,-34 80,2z',GREEN,2.6,[0,4,0,-26,.5]);for(let k=0;k<3;k++)at(-34+k*28,-30-(k%2)*5,1,()=>{P('M-10,0V-15H10V0z',[CREAM,MUST,CREAM][k],2.2);P('M-13,-14L0,-26L13,-14z',RED,2.2);P('M-3,0V-8H3V0z',INK,0)})}
 else if(s===1){P('M-60,2Q-50,-20 -30,-22Q-30,-66 0,-70Q32,-66 30,-22Q54,-20 60,2z',[RED,BLUE,GREEN][i%3],2.8,[-30,0,10,-40,.55]);L('M-30,-24Q0,-14 30,-24',5);L('M-30,-24Q0,-14 30,-24',2.4,MUST);P('M18,-40Q30,-74 44,-70Q36,-52 24,-34z',CREAM,2.2)}
 else if(s===2){L('M-90,-60Q0,-34 90,-62',2.4);P('M-90,2V-66h6V2zM84,2V-66h6V2z',WOOD,2.2);P('M-62,-52L-30,-46L-32,-12L-60,-16z',CREAM,2.4,[-46,-12,-46,-34,.4]);P('M-16,-44H14L16,-8Q0,-14 -14,-8z','#cbb9a4',2.4);P('M30,-46L62,-54L64,-20L34,-14z',RED,2.4,[48,-14,48,-40,.4])}
 else if(s===3){P('M-70,2L-60,-58Q-20,-92 40,-72Q66,-60 72,2H36Q38,-40 0,-44Q-30,-40 -30,2z','#75503c',2.8,[-60,0,0,-60,.6]);L('M-50,-50q12,6 22,-4M30,-60q14,4 22,14',2)}
 else if(s===4){P('M-80,2V-60Q-60,-72 -40,-62V-44Q-20,-52 0,-44V-70Q30,-80 60,-66L76,2z',CREAM,2.8,[-60,4,0,-40,.4]);L('M-70,-34h22M10,-40h26M-20,-22h20M40,-20h20',2);at(-60,-74,.7,()=>gull(1));at(24,-88,.7,()=>gull(1));at(-20,-60,.6,()=>gull(1),-1)}
 else if(s===5){P('M-54,-14H58L46,2H-46z',INK,2.4);P('M-50,-22H60V-13H-52z',MUST,2.2);L('M-20,-22V-78M22,-22V-70',3);P('M-40,-32Q-20,-28 0,-32L-4,-54Q-20,-50 -36,-54z',CREAM,2.2);P('M-34,-58Q-20,-55 -6,-58L-9,-74Q-20,-71 -31,-74z',CREAM,2.2);P('M6,-30Q22,-26 40,-30L36,-64Q22,-60 10,-64z',CREAM,2.2);P('M-20,-78L-2,-84L-20,-90zM22,-70L40,-76L22,-82z',RED,2)}
 else{P('M-90,2Q-60,-20 -30,-14Q0,-34 30,-16Q60,-22 90,2z','#4d3a4a',2.6,[0,4,0,-20,.5])}}
/* the ship herself, painted once: hull, masts, rail */
function bakeShip(){const W=w,H=(MH+88)*K;let q;[shipC,q]=mk(W,H);g=q;g.translate(CX,(MH+8)*K);g.scale(K,K);const a=-HW,b=HW,hc=HULL[M&&M.up.find(q=>SH[q].k==='hull')]||['#7c2f28',MUST],on=q=>M&&M.up.includes(q),MA=masts();
 for(const x of masts()){P(`M${x-5},4V${-MH}h10V4z`,WOOD,2.8,[x+5,0,x-4,0,.5]);L(`M${x},${6-MH}L${x-90},0M${x},${6-MH}L${x+92},0`,1.8)}
 P(`M${a},-16H${a+88}V2H${b-54}Q${b-20},0 ${b+4},-10Q${b-4},30 ${b-34},56H${a+20}Q${a-2},26 ${a},-16z`,hc[0],3.4,[0,60,0,0,.6]);P(`M${a+1},-4H${a+88}V8H${b-50}Q${b-22},8 ${b-2},2L${b-7},13Q${b-24},19 ${b-50},19H${a+7}z`,hc[1],2.6);
 for(let x=a+40;x<b-60;x+=44){P(O(x,33,7),CREAM,2.6);P(O(x,33,4),BLUE,1.8)}L(`M${a+14},44H${b-30}`,2);
 P(`M${a-2},-20H${a+92}V-13H${a-2}z`,WOOD,2.8);L(`M${b-10},-10L${b+30},-34`,6);L(`M${b-10},-10L${b+30},-34`,2.6,WOOD);at(b-2,6,1,()=>(FIGS[M&&M.up.find(q=>SH[q].k==='fig')]||(()=>at(0,0,.95,()=>swallow(BLUE))))());
 if(on('flags')){const y=max(-206,26-MH)+8,E=[a+4,...MA,b+6];for(let i=0;i<E.length-1;i++){const x0=E[i],x1=E[i+1],ya=i?y:-22,yb=i<E.length-2?y:-26,m=(x0+x1)/2,my=max(ya,yb)*.55+min(ya,yb)*.45+10;L(`M${x0},${ya}Q${m},${my} ${x1},${yb}`,1.8);const n=max(4,round(abs(x1-x0)/24));for(let j=1;j<n;j++){const t=j/n,u=1-t,X=u*u*x0+2*u*t*m+t*t*x1,Y=u*u*ya+2*u*t*my+t*t*yb;P(`M${X-6},${Y}h12l-6,13z`,[RED,MUST,GREEN,BLUE][j%4],1.8)}}}
 if(on('plants'))for(const x of[a+58,(MA[0]+b)/2+6])at(x,x<a+88?-20:2,1,()=>{for(let i=-2;i<3;i++){L(`M${i*7},-8v-8`,2,GREEN);P(O(i*7,-19-(i&1)*3,4.6),[RED,MUST,'#f6d9dc'][(i+2)%3],1.8);P(O(i*7,-19-(i&1)*3,1.5),INK,0)}P('M-19,-9H19L16,0H-16z',WOOD,2.4)});
 if(on('tree'))at(HW>225?a+112:a+123,2,HW>225?1.15:1.45,()=>{P('M-9,-12H9L7,0H-7z',RED,2.4);L('M0,-12V-24',4.4);L('M0,-12V-24',1.8,WOOD);P(O(0,-36,15,14),GREEN,2.6,[-14,-24,4,-42,.5]);for(const[x,y]of[[-7,-38],[4,-44],[7,-32],[-3,-29]])P(O(x,y,3.2),'#f4d04a',1.6)});
 if(on('winch'))at(HW>225?b-120:b-84,2,1.1,()=>{P('M-12,0L-6,-20H6L12,0z',WOOD,2.4);P(O(0,-19,8),MUST,2.4);L('M0,-19L13,-27',4.4);L('M0,-19L13,-27',1.8,WOOD);L('M-6,-21h12M-6,-16h12',1.6)});
 if(on('net'))at(a+30,24,1,()=>{P('M-16,-6Q0,2 16,-6Q20,16 0,22Q-20,16 -16,-6z','rgba(251,238,214,.35)',2.2);L('M-15,2L10,18M-9,-3L16,10M15,2L-10,18M9,-3L-16,10',1.5)});
 if(on('tin'))at(HW>225?-30:58,2,.95,()=>{P('M-10,0V-17H10V0z',BLUE,2.4);P('M-12,-17H12V-21H-12z',CREAM,2.2);at(0,-8,.5,()=>cracker(1))});
 if(on('scope'))at(a+14,-20,1,()=>{L('M0,-20L-8,2M0,-20L8,2M0,-20V2',3.6);L('M0,-20L-8,2M0,-20L8,2M0,-20V2',1.4,WOOD);at(0,-22,1,()=>{P('M-14,-4H4V4H-14zM4,-6H20V6H4z',MUST,2.2)},-1,-.5)});
 if(on('lamps'))for(const x of[a+2,...MA.map(x=>x+17),b-16])at(x,x<a+9?-20:x>b-20?-10:-44,1,()=>{L('M0,-22V-16',2.4);P('M-6,-16H6L8,0H-8z','#f6cd60',2.4);P('M-5,-16L0,-21L5,-16zM-9,0H9V3H-9z',RED,2);P(O(0,-6,2.6),CREAM,0)});
 g=G0}
const masts=()=>HW>270?[-150,18,170]:HW>225?[-96,96]:[-14];
let sailP=1,flagP=0;
function sails(t){at(CX,DY,K,()=>sails2(t))}
function sails2(t){const f=sailP,SL=SAILS[M.up.find(q=>SH[q].k==='sail')];for(const x of masts()){const y0=max(-214,18-MH),y1=y0+(28+(y0>-200?52:66)*f)+sin(t*1.700+x)*2;P(`M${x-54},${y0-5}h108v6h-108z`,WOOD,2.4);const p=(d,c,sh)=>{const q=new Path2D(d);g.fillStyle=c;g.fill(q);if(SL&&sh){g.save();g.clip(q);SL(...sh);g.restore()}if(V.full>.02){g.globalAlpha=V.full*.42;g.fillStyle='#f6cd60';g.fill(q);g.globalAlpha=1}g.strokeStyle=INK;g.lineWidth=2.8;g.stroke(q)};p(`M${x-50},${y0+2}H${x+50}Q${x+62+sin(t*1.3)*2},${(y0+y1)/2} ${x+48},${y1}Q${x},${y1-14} ${x-48},${y1}Q${x-38},${(y0+y1)/2} ${x-50},${y0+2}z`,CREAM,[x,y0,50,y1-y0]);if(f>.5&&!SL)at(x+2,(y0+y1)/2-2,1.5*f,()=>P(HEART,RED,2.4,[10,8,-4,-4,.45]));
  if(MH>300){const a=-MH+22,b=min(a+(MH-246)*(.35+.65*f),-226),W2=40;P(`M${x-W2-5},${a-5}h${W2*2+10}v6h${-W2*2-10}z`,WOOD,2.8);p(`M${x-W2},${a+2}H${x+W2}Q${x+W2+13+sin(t*1.5)*2},${(a+b)/2} ${x+W2+3},${b}Q${x},${b-12} ${x-W2-3},${b}Q${x-W2+7},${(a+b)/2} ${x-W2},${a+2}z`,CREAM,[x,a,W2,b-a]);if(f>.5&&!SL)for(let i=0;i<3;i++)at(x+3,a+(b-a)*(.27+i*.23),.62,()=>i===1?swallow():P(STAR,MUST,3))}}
 for(const x of masts()){const s=sin(t*3+x)*3;const q=new Path2D(`M${x},${-MH}Q${x+14},${-MH-8+s} ${x+30},${-MH+s}L${x+20},${-MH+6+s}L${x+30},${-MH+13-s}Q${x+14},${-MH+8-s} ${x},${-MH+12}z`);g.fillStyle=RED;g.fill(q);g.lineWidth=2.4;g.strokeStyle=INK;g.stroke(q)}}
function rowWaves(i,y,sp,amp,t){const W=64*K,c=waves[i],oy=sin(t*1.300+i*2)*amp*K;let x=-((V.X*sp*K+i*23*K)%W)-W;for(;x<w+W;x+=W)g.drawImage(c,x,y+oy,W,60*K)}
/* the little light on the right. Nobody talks about it */
function light(t){const x=w-26*K,y=toY(16),k=W&&W.d.b==='end'?1.500+min(1,W.k/22)*1.2:1;at(x,y,K*.62*k,()=>{g.fillStyle=`rgba(246,205,96,${.32+.12*sin(t*1.6)})`;g.beginPath();g.arc(0,-31,17,0,TAU);g.fill();P('M-30,3Q-10,-8 0,-8Q12,-8 26,3z',INK,0);P('M-6,-4L-4,-26H4L6,-4z',CREAM,2.6);P('M-5,-26V-35H5V-26z',MUST,2.4);P('M-7,-35L0,-42L7,-35z',RED,2.4)})}
/* where everybody stands, in ship steps from the middle */
const HOME=()=>({cap:[-HW+48,-16],par:[HW-38,-2],hid:[HW>225?96:84,2],pot:[HW>225?48:40,2],gullx:HW>225?40:36});
const mateX=i=>(HW>225?[-150,-84,-18]:[-80,-37,6])[i];
/* ---------- sound: everything is made here */
let AC=null,OUT=null,MUS=null,muted=false,NOISE=null;
try{muted=localStorage.getItem('parrot-said-so-mute')==='1'}catch(_){}
function audio(){if(AC||muted)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=.55;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.34;MUS.connect(OUT);NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(_){AC=null}}
const ok=()=>AC&&!muted&&AC.state==='running';
function tone(f,d,o={}){if(!ok())return;const t=(o.at||AC.currentTime)+(o.w||0),v=o.v||.2,q=AC.createOscillator(),a=AC.createGain();q.type=o.k||'sine';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+(o.a||.006));a.gain.exponentialRampToValueAtTime(.0004,t+d);let e=q;if(o.lp){const l=AC.createBiquadFilter();l.type=o.ft||'lowpass';l.frequency.value=o.lp;l.Q.value=o.Q||1;e.connect(l);e=l}e.connect(a);a.connect(o.bus||OUT);q.start(t);q.stop(t+d+.05)}
function hiss(d,o={}){if(!ok())return;const t=(o.at||AC.currentTime)+(o.w||0),q=AC.createBufferSource(),a=AC.createGain(),l=AC.createBiquadFilter();q.buffer=NOISE;q.loop=true;l.type=o.ft||'bandpass';l.frequency.setValueAtTime(o.f||900,t);if(o.to)l.frequency.exponentialRampToValueAtTime(o.to,t+d);l.Q.value=o.Q||1;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(o.v||.15,t+(o.a||.01));a.gain.exponentialRampToValueAtTime(.0004,t+d);q.connect(l);l.connect(a);a.connect(o.bus||OUT);q.start(t,Math.random()*.5);q.stop(t+d+.05)}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24];
const SND={
 bell(v=1){for(const[r,q,d]of[[1,.2,1.3],[2.01,.12,.9],[2.76,.09,.6],[5.4,.05,.3]])tone(660*r,d,{v:q*v})},
 creak(p){tone(120+p*150,.09,{k:'sawtooth',lp:700+p*500,v:.1})},hoist(){hiss(.5,{f:400,to:2200,v:.2,Q:.8});tone(180,.3,{to:420,k:'triangle',v:.18})},ratchet(){tone(900,.03,{k:'square',v:.05,lp:2500});hiss(.04,{f:2500,v:.12})},turn(d){for(let i=0;i<5;i++)hiss(.035,{f:1700+i*180*d,v:.16,w:i*.045});tone(d>0?260:220,.25,{to:d>0?390:165,k:'triangle',v:.15})},
 good(n){const k=SCALE[min(10,n%11)]+12*min(1,floor(n/22));const f=392*2**(k/12);tone(f,.22,{k:'triangle',v:.2});tone(f*2,.3,{v:.1,w:.05});if(n&&n%5===0)[0,4,7,12].forEach((q,i)=>tone(392*2**(q/12)*2,.3,{k:'triangle',v:.12,w:.08+i*.06}))},
 held(n){tone(196,.32,{to:147,k:'triangle',v:.17});hiss(.35,{f:700,to:260,v:.1,Q:.7});const f=294*2**(SCALE[min(10,n%11)]/12);tone(f,.35,{v:.16,w:.16});tone(f*1.500,.4,{v:.13,w:.24})},
 bad(){tone(330,.6,{to:110,k:'sawtooth',lp:900,v:.17});hiss(.3,{f:300,v:.3,Q:.6});hiss(.5,{f:900,to:300,v:.18,w:.16,Q:.6})},heart(){tone(140,.2,{to:80,v:.3});tone(120,.25,{to:70,v:.3,w:.16})},mendy(){[0,4,7].forEach((q,i)=>tone(523*2**(q/12),.25,{k:'triangle',v:.13,w:i*.07}))},
 cap(n=2){for(let i=0;i<n;i++){const w=i*.13,f=118-i*8;tone(f,.13,{k:'sawtooth',lp:720,ft:'bandpass',Q:3,v:.5,w});tone(f*1.01,.13,{k:'square',lp:430,v:.12,w})}},par(n=2){for(let i=0;i<n;i++){const w=i*.13;tone(520+i*60,.11,{to:760,k:'sawtooth',lp:1900,ft:'bandpass',Q:3,v:.36,w});hiss(.09,{f:2600,v:.09,w,Q:3})}},mock(n=2){for(let i=0;i<n;i++){const w=i*.13;tone(190-i*8,.12,{to:235,k:'sawtooth',lp:1100,ft:'bandpass',Q:3,v:.42,w});hiss(.05,{f:2600,v:.06,w:w+.06,Q:3})}},adm(n=2){for(let i=0;i<n;i++)tone(235+i*25,.16,{k:'sawtooth',lp:900,ft:'bandpass',Q:4,v:.4,w:i*.16})},whale(){tone(150,.8,{to:92,v:.34,a:.1});tone(300,.8,{to:190,v:.12,a:.1})},
 oops(){tone(420,.13,{to:560,k:'triangle',v:.14});tone(420,.13,{to:560,k:'triangle',v:.14,w:.16})},steady(){tone(330,.12,{k:'triangle',v:.2});tone(494,.22,{k:'triangle',v:.2,w:.08});hiss(.06,{f:1500,v:.2})},tick(){hiss(.025,{f:3200,v:.1})},coin(n){for(let i=0;i<min(n,6);i++){tone(1180+i*90,.09,{k:'triangle',v:.07,w:i*.055});tone(1760+i*90,.16,{v:.05,w:i*.055+.05})}},crunch(){for(let i=0;i<4;i++)hiss(.06,{f:1500-i*180,v:.3,w:i*.1,Q:.8})},hint(a){if(a==='bell')tone(880,.3,{v:.12});else if(a==='rope')tone(262,.25,{to:392,k:'triangle',v:.16});else tone(a==='left'?440:587,.2,{to:a==='left'?330:740,k:'triangle',v:.14})},tap(){tone(500,.07,{k:'triangle',v:.12})},flag(){hiss(.35,{f:600,to:1800,v:.2});tone(294,.3,{k:'triangle',v:.14,w:.1});tone(440,.4,{k:'triangle',v:.14,w:.22})},gull(){tone(1250,.16,{to:900,k:'triangle',v:.09});tone(1300,.2,{to:860,k:'triangle',v:.09,w:.2})},
 win(){[0,4,7,12,7,12,16].forEach((q,i)=>tone(392*2**(q/12),.3,{k:'triangle',v:.17,w:i*.11}));hiss(.5,{f:3000,v:.08,w:.6})},lose(){[7,4,2,-1,-5].forEach((q,i)=>tone(294*2**(q/12),.32,{k:'triangle',v:.17,w:i*.16}));hiss(.9,{f:500,to:200,v:.22,w:.5})},drum(p){tone(82,.12,{to:52,v:.12+p*.2})},splash(){hiss(.45,{f:1200,to:400,v:.25,Q:.6})}};
/* a shanty for an accordion, six to the bar. It grows with the row of right answers */
const TUNES=[[[0,'0 4 7 9 7 4'],[5,'9 7 5 4 5 9'],[7,'7 11 9 7 5 2'],[0,'4 2 0 - 0 -']],[[2,'2 5 9 12 9 5'],[0,'4 7 12 11 9 7'],[2,'9 7 5 4 5 2'],[9,'4 1 - -3 1 4']],[[-3,'0 - 4 9 - 4'],[2,'5 - 2 9 - 5'],[4,'8 - 4 11 - 8'],[-3,'9 - - 4 - -']],[[4,'4 7 11 4 7 11'],[2,'2 5 9 2 5 9'],[0,'4 7 12 4 7 12'],[4,'11 8 4 - - -']],[[0,'12 11 9 7 9 11'],[7,'11 9 7 5 7 9'],[5,'9 7 5 4 5 7'],[7,'7 5 4 2 - -']],[[2,'2 2 5 9 9 5'],[-2,'5 5 9 14 14 9'],[0,'4 4 7 12 12 7'],[2,'9 5 2 2 - -']],[[0,'7 - 4 0 - 4'],[-3,'4 - 0 -3 - 0'],[5,'9 - 5 0 - 5'],[7,'7 - 2 -1 - 2']]];
let beat=0,nextAt=0;
function music(){if(!ok())return;const T=TUNES[W?W.d.s:0]||TUNES[0],live=W&&(W.ph==='order'||W.ph==='gap')&&!card,row=live?W.row:0,st=.205-min(.05,(W?W.i:0)*.0013);if(nextAt<AC.currentTime-.3)nextAt=AC.currentTime+.05;while(nextAt<AC.currentTime+.18){const bar=floor(beat/6)%8,i=beat%6,[root,line]=T[bar%4],n=line.split(' ')[i],at=nextAt,B={bus:MUS,at};const f=q=>196*2**(q/12);
  if(i===0)tone(f(root)/2,.34,{...B,k:'triangle',v:.34});if(i===3)tone(f(root+7)/2,.24,{...B,k:'triangle',v:.2});if(i===2||i===5)for(const q of[0,4,7])tone(f(root+(q===4&&(root===2||root===-3||root===4)?3:q)),.12,{...B,k:'sawtooth',lp:1300,v:.055});
  if(n!=='-'&&(bar<4||row>3)){const F=f(+n+(bar>3?12:0));tone(F,.24,{...B,k:'sawtooth',lp:1700,v:.1,a:.02});tone(F*1.006,.24,{...B,k:'square',lp:1500,v:.05,a:.02})}
  if(row>5&&(i===0||i===3))hiss(.07,{...B,f:i?1800:220,v:i?.16:.4,Q:.8});if(row>11&&n!=='-')tone(f(+n+24),.2,{...B,v:.06,a:.02});beat++;nextAt+=st*(card?1.15:1)}}
function drawMute(){$('snd').innerHTML=`<svg viewBox="0 0 26 26" fill="none" stroke="#1d191c" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 10h4l6-5v16l-6-5H4z" fill="${muted?'#fbeed6':'#e0a62f'}"/>${muted?'<path d="M18 10l5 6M23 10l-5 6"/>':'<path d="M18 9q3 4 0 8M21 6q5 7 0 14"/>'}</svg>`;$('snd').setAttribute('aria-label',muted?'Sound is off':'Sound is on')}
/* ---------- what is happening on deck */
const KEY='parrot-said-so-1';
let M=null,W=null,card=null,tick=0,asleep=false,stopped=false;
const V={t:0,X:0,shake:0,roll:0,rollV:0,rope:0,ropeN:0,bell:0,bellV:0,wh:0,whT:0,banner:0,hx:0,hy:0,hr:0,press:0,idle:0,calm:0,mood:0,moodT:0,pop:[],bits:[],props:{},flash:0,hurt:0,gone:0,capX:null,parX:null,gullY:0,line:'',dark:0,sash:null,endT:0,free:0,show:null,web:0,joy:0,rock:0,swp:1,full:0,goldN:0,goldT:0,fly:[],got:null,party:0,hop:0,ate:0};
function save(){if(!M)return;try{localStorage.setItem(KEY,JSON.stringify(M))}catch(_){}}
function load(){try{const s=localStorage.getItem(KEY);if(s){const m=mend(JSON.parse(s));if(m)return m}}catch(_){}return fresh((Date.now()^floor(Math.random()*1e9))|0)}
/* a watch begins (or waits to be touched when they come back) */
function setOff(mode='w',i=M.at,wait=false,rough=0){const dress=!W||W.d.s;W=start(M,mode,i,rough);Object.assign(V,{swp:1,full:0,fly:[],got:null,party:0,hop:0,ate:0,goldN:M.gold,goldT:0});if(mode==='w'&&i===0&&M.at===0)W.t=.8;Object.assign(V,{banner:0,mood:0,moodT:0,pop:[],bits:[],props:{},hurt:0,line:'',endT:0,show:null,capX:null,parX:null,idle:0,dark:W.d.b==='storm'?1:0,rock:0});TC=null;V.sash=W.sash;V.gullY=0;if(dress!==W.d.s||bakedSea<0)bake(W.d.s);asleep=wait;if(!wait&&(mode!=='w'||i>0))say(W.d.n,rough?'Rough water':mode==='w'?SEAS[W.d.s].n:'',2.2);save()}
let toastT=0;
function say(a,b='',s=1.8){const e=document.createElement('div');e.append(a);if(b){const q=document.createElement('small');q.textContent=b;e.append(q)}$('toast').replaceChildren(e);toastT=s}
/* back again: the order that was in the air gets most of its time back */
function awake(){asleep=false;if(W.ph==='order'&&!W.wait)W.left=max(W.left,W.win*.7);if(W.ph==='final')W.t=max(W.t,8);for(const m of W.mates)if(m.r)m.r=min(m.r,m.T*.4);if(W.ph==='song'&&!W.s.you){W.s.i=-1;W.s.t=1;W.o=[]}if(W.ph==='song'&&W.s.you)W.s.t=max(W.s.t,5);if(W.ph==='haul')W.h.left=max(W.h.left,8)}
const hush=()=>{toastT=0;$('toast').replaceChildren()};
/* ---------- where the three things are */
const side=a=>a==='rope'?-1:a==='bell'?1:0,cellX=a=>CX+side(a)*(W&&!card?V.swp:1)*cW/3,cellY=()=>cT+cH*.48,R3=()=>min(cH*.36,cW*.128);
const cellAt=(x,y)=>y<cT-6||y>cB+40?'':x<CX-cW/6?(x>CX-cW/2-20?(W&&W.swp?'bell':'rope'):''):x>CX+cW/6?(x<CX+cW/2+20?(W&&W.swp?'rope':'bell'):''):'wheel';
/* where a gull can sit: heads, hats, the rail, the soup */
const perchAt=i=>{const H=HOME(),m=W.mates[i<3?i:0];return i<3?[mateX(i),m?(m.id==='sir'?-44:-60):0]:i===3?[H.cap[0]+2,H.cap[1]-98]:i===4?[H.par[0]-4,-76]:i===5?[H.pot[0]+2,-22]:i===6?[HW-76,0]:i===7?[-HW+100,0]:[HW>225?-60:(mateX(2)+H.pot[0])/2+2,0]};
const gullAt=(x,y)=>{if(!W||W.ph!=='raid')return-1;let b=-1,bd=max(36,32*K);W.r.L.forEach((q,i)=>{if(!q.on||W.r.t<q.at)return;const[px,py]=perchAt(q.s),d=hypot(x-toX(px),y-toY(py-16));if(d<bd){bd=d;b=i}});return b};
const floX=()=>w+34-(w+68)*W.flo.t/W.flo.T,floY=()=>min(cT-20*K,toY(64));
const floAt=(x,y)=>W&&W.flo&&abs(x-floX())<max(32,30*K)&&y>floY()-52*K&&y<cT-3;
/* somebody on deck who might like a cracker */
const eatAt=(x,y)=>{if(!W||W.crk<1||W.ph!=='order'&&W.ph!=='gap')return'';const X=(x-CX)/K,Y=(y-DY)/K,H=HOME(),O=W.ph==='order'?W.o:[],r=max(30,27/K);for(const o of O)if(o.by!=='whale'){const d=o.dis||'',hid=/sail|barrel/.test(d)||o.by==='adm'||o.by==='par2',sw=O.some(q=>(q.dis||'').includes('swap')),p=hid?H.hid:(o.by==='cap')!==sw?H.cap:H.par;if(abs(X-p[0])<r&&Y<8&&Y>-112)return o.by}if(W.sit||O.some(o=>/sail|barrel|swap/.test(o.dis||'')))return'';return abs(X-H.par[0])<r&&Y<8&&Y>-90?'par':abs(X-H.cap[0])<r&&Y<-12&&Y>-118?'cap':''};
const hidWheel=()=>W&&W.mode==='w'&&W.i===0;
function mateAt(x,y){if(!W)return-1;let b=-1,bd=max(27,24*K);W.mates.forEach((m,i)=>{const dx=abs(x-toX(mateX(i))),Y=(y-DY)/K;if(dx<bd&&Y>-78-(m.r||m.nap?20:0)&&Y<16){bd=dx;b=i}});return b}
/* ---------- touch: tap, hold and sideways. A stroke up or down is never ours */
let TC=null;
function down(e){if(W&&W.ph==='raid'&&!card&&!asleep&&!(e.button>0)){const q=gullAt(e.clientX,e.clientY);if(q>=0){audio();shoo(W,q);events();return}}if(TC||e.button>0||card||!W)return;audio();if(AC&&AC.state==='suspended'&&!muted)AC.resume().catch(()=>{});const x=e.clientX,y=e.clientY;if(W.ph==='end'){TC={pid:e.pointerId,x,y,dx:0,at:performance.now(),k:'end'};return}
 if(asleep){TC={pid:e.pointerId,x,y,dx:0,at:performance.now(),k:'wake'};return}
 const k=cellAt(x,y);TC={pid:e.pointerId,x,y,dx:0,at:performance.now(),k:k||'none'};try{cv.setPointerCapture(e.pointerId)}catch(_){}V.idle=0;
 if(k==='wheel'&&hidWheel()){TC.k='none';return}
 if(k&&W.sit===k&&W.ph==='order'){act(W,k==='wheel'?'left':k);TC.k='none2';events();return}
 if(k==='rope')SND.tick();else if(k==='bell'){V.bellV=9;SND.tick()}else if(k==='wheel')SND.ratchet();
 else{const q=gullAt(x,y),m=mateAt(x,y);if(W.ph==='raid'){if(floAt(x,y))TC.k='flo';return}if(m>=0&&(W.mates[m].r||W.mates[m].nap||!floAt(x,y))){TC.k='mate';TC.m=m}else if(floAt(x,y))TC.k='flo';else{const e=eatAt(x,y);if(e){TC.k='eat';TC.by=e}}}}
function move(e){if(!TC||e.pointerId!==TC.pid)return;const dx=e.clientX-TC.x,dy=e.clientY-TC.y;if(performance.now()-TC.at<250&&abs(dy)>=(W.ph==='haul'&&TC.k==='rope'&&dy>0?20:8)&&abs(dy)>abs(dx)){drop();return}TC.dx=dx;
 if(TC.k==='wheel'){if(floor(abs(dx)/9)!==TC.n){TC.n=floor(abs(dx)/9);SND.ratchet()}if(abs(dx)>=26&&abs(dx)>abs(dy)){const q=dx>0?'right':'left';TC=null;hand(q)}}}
function up(e){if(!TC||e.pointerId!==TC.pid)return;const q=TC,dy=e.clientY-q.y,stroke=abs(dy)>14&&abs(dy)>abs(q.dx);TC=null;if(stroke){W.hold=0;return}
 if(q.k==='wake'){awake();say(W.d.n,W.mode==='w'?SEAS[W.d.s].n:'',1.8);return}if(q.k==='end'){endTap();return}
 if(q.k==='bell'){W.hold=0;hand('bell')}else if(q.k==='wheel'){const o=q.x-CX;if(abs(o)>cW*.035)hand(o>0?'right':'left')}else if(q.k==='mate'){if(steady(W,q.m))M.tut|=2}else if(q.k==='rope')W.hold=0;else if(q.k==='flo'){if(take(W))M.tut|=4}else if(q.k==='eat'){if(feed(W,q.by))M.tut|=16}else if(q.k==='none')SND.tap();events()}
/* the finger was taken away: nothing was done, nothing is lost */
function drop(){if(TC&&W)W.hold=0;TC=null}
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',e=>{if(TC&&e.pointerId===TC.pid){const real=TC.k!=='wake'&&TC.k!=='end';drop();if(real&&W&&W.ph!=='end'&&W.ph!=='done')asleep=true}});window.addEventListener('blur',()=>{drop();KB={}});cv.addEventListener('contextmenu',e=>e.preventDefault());
let KB={};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!W)return;const k=e.key;if(card){if(k==='Escape'&&card.esc)card.esc();return}if(e.target&&e.target.tagName==='BUTTON'&&(k===' '||k==='Enter'))return;audio();if(asleep){if(k.length===1||k==='Enter'||k.startsWith('Arrow')){awake();e.preventDefault()}return}if(W.ph==='end'){endTap();return}
 V.idle=0;if(k==='ArrowLeft'||k==='a')hand('left');else if(k==='ArrowRight'||k==='d')hand('right');else if(k==='b'||k===' '||k==='Enter')V.bellV=9,hand('bell');else if(k==='ArrowDown'||k==='ArrowUp'||k==='r'||k==='s'||k==='w')KB.rope=1;else if('123'.includes(k)&&W.ph!=='raid'){if(steady(W,+k-1))M.tut|=2}else if('123456789'.includes(k)&&W.ph==='raid'){const n=W.r.L.map((q,i)=>i).filter(i=>W.r.L[i].on&&W.r.t>=W.r.L[i].at).sort((a,b)=>perchAt(W.r.L[a].s)[0]-perchAt(W.r.L[b].s)[0])[+k-1];if(n!=null)shoo(W,n)}else if(k==='t'){if(take(W))M.tut|=4}else if(k==='c'){const o=W.ph==='order'&&W.o.find(o=>o.by==='par'||o.by==='par2');if(!W.sit&&feed(W,o?o.by:'par'))M.tut|=16}else return;e.preventDefault();events()});
window.addEventListener('keyup',e=>{if(['ArrowDown','ArrowUp','r','s','w'].includes(e.key)){KB.rope=0;if(W)W.hold=0}});
/* the hand has done it */
function hand(a){if((a==='left'||a==='right')&&hidWheel())return;V.press=1;V.last=a;if(W.sit&&W.ph==='order'&&W.sit===cellOf(a)){act(W,a);events();return}if(a==='bell'){SND.bell();V.bellV=14}else if(a==='left'||a==='right'){V.whT+=(a==='left'?-1:1)*PI*.75;SND.turn(a==='left'?-1:1)}else SND.hoist();if(W.ph==='final'){SND.win()}act(W,a);events()}
/* ---------- the drawn hand shows a new move once, when nobody does it */
function wish(){if(card||TC||!W)return null;if(asleep)return{x:CX,y:cellY(),k:'bell'};if(W.ph==='order'&&W.wait&&V.idle>1.5)return W.good==='bell'?{x:cellX('bell'),y:cellY(),k:'bell'}:W.good==='rope'?{x:cellX('rope'),y:cellY(),k:'rope'}:{x:CX,y:cellY(),k:W.good};
 if(!(M.tut&2)){const i=W.mates.findIndex(m=>m.r>.5||m.nap>.8);if(i>=0)return{x:toX(mateX(i)+8),y:toY(-22),k:'bell'}}
 if(W.ph==='haul'&&!(M.tut&8)&&W.h.ok&&!W.pull)return{x:cellX('rope'),y:cellY(),k:'haul'};if(W.ph==='raid'&&!(M.tut&32)){const f=q=>q.on&&q.k==='gull'&&W.r.t>q.at+1.3,q=W.r.L.find(q=>f(q)&&q.s<4)||W.r.L.find(f);if(q){const p=perchAt(q.s);return{x:toX(p[0]),y:toY(p[1]-12),k:'bell'}}}
 if(W.flo&&!(M.tut&4)&&W.flo.k!=='crab'&&W.flo.t>.8&&(W.ph==='gap'||!W.good||W.left>W.win*.5))return{x:floX(),y:floY()-14,k:'bell'};if(W.crk&&!(M.tut&16)&&W.ph==='order'&&!W.good&&W.o[0].by==='par'&&!/sail|barrel|swap/.test(W.o[0].dis)&&W.o.length<2)return{x:toX(HOME().par[0]),y:toY(-34),k:'bell'};return null}
/* ---------- news from the rules */
const LIE=['“Worth a try.”','“Drat.”','“I nearly had you.”','“It’s the hat, isn’t it.”','“Rude.”','“I’ll be captain by noon.”','“Nobody ever listens.”','“I said please.”','“Hmf.”','“Next time, a bigger voice.”','“You’re no fun.”','“I was testing you.”'];
const OWN=['“I was testing you.”','“Quite right.”','“Well spotted.”'],ADM=['“Hmph.”','“In my navy they jump.”','“Is this a tea ship?”'],WHA=['“Mmmm.”','“I agree with everybody.”'];
const FOOL=['That was the parrot.','You did what a bird said.','The parrot is very pleased.','That one had a beak.'];
const vname=o=>o.by==='cap'?'cap':o.by==='par2'?'par':o.by;
function voice(){W.o.forEach((o,i)=>{const n=o.act==='off'||o.act==='again'?2:1+(o.say?2:0);setTimeout(()=>{if(stopped||!W)return;const v=vname(o);if(v==='par'&&/hat|paint|coat|beard|sail|barrel/.test(o.dis)&&W.i>5)SND.mock(n);else(SND[v]||SND.par)(n)},i*190)})}
function bits(x,y,n,c,sp=3){if(calm())n=min(n,3);for(let i=0;i<n&&V.bits.length<70;i++){const a=Math.random()*TAU,s=sp*(.4+Math.random());V.bits.push({x,y,vx:cos(a)*s,vy:sin(a)*s-sp*.6,a:Math.random()*6,t:.6+Math.random()*.5,c:c[i%c.length],s:3+Math.random()*4})}}
const spot=o=>{const H=HOME(),d=o.dis||'';if(o.by==='whale')return[HW>225?78:66,0,-88];if(d.includes('sail')||d.includes('barrel'))return[H.hid[0],2,(d.includes('sail')?-62:-58)-(o.crest?(d.includes('sail')?72:42):0)];if(o.by==='adm'||o.by==='par2')return[H.hid[0],2,o.by==='adm'?-112:-74];const sw=W.o.some(q=>(q.dis||'').includes('swap')),L=(o.by==='cap')!==sw;return[(L?H.cap:H.par)[0],(L?H.cap:H.par)[1],o.by==='cap'?-108:-76]};
function events(){if(!W)return;for(const e of W.ev.splice(0)){switch(e.e){
 case'gold':V.goldT=1.6;{const c=e.s!=null?perchAt(e.s):null,x=c?toX(c[0]):e.p!=null?w+34-(w+68)*e.p:e.q?cellX(V.last?cellOf(V.last):'bell'):CX,y=c?toY(c[1]-16):e.p!=null?floY()-16:e.q?cellY():toY(-60);for(let i=0;i<min(e.n,8)&&V.fly.length<24;i++)V.fly.push({x,y,vx:(Math.random()-.5)*5,vy:-3-Math.random()*3,t:-i*.045});SND.coin(e.n)}break;
 case'crk':if(!(M.tut&256)){M.tut|=256;say('A cracker for the parrot!','He can’t talk and chew.',2.6)}SND.mendy();V.crkT=1;pop(crkX(W.crk-1),sT+84,'',0);bits(crkX(W.crk-1),sT+78,8,[MUST,CREAM]);break;
 case'part':SND.good(W.row+e.n);V.calm=.25;bits(cellX(cellOf(e.a)),cellY(),5,[MUST,CREAM]);if(e.a==='rope')sailP=.5;V.idle=0;break;
 case'finale':say('All together!','',1.5);SND.flag();break;
 case'haul':V.got=null;if(TC)TC.used=0;say('Something heavy!',boss(W)==='cap'?'Pull when it is her turn.':'Pull for the sash.',2.4);SND.flag();SND.drum(1);break;
 case'heave':if(e.ok&&TC&&TC.k==='rope'&&TC.used)pop(cellX('rope'),cT-6,'Let go first!',0);V.banner=0;V.o=W.o;(e.ok===(boss(W)==='cap')?SND.cap:SND.par)(2);break;
 case'slip':SND.bad();V.shake=.5;V.slipT=.7;if(TC&&TC.k==='rope')TC.used=1;KB.rope=0;pop(cellX('rope'),cT-6,'Let go!',0);V.mood=1;V.moodT=1;break;
 case'catch':M.tut|=8;V.got={id:e.id,t:0,nw:e.nw};SND.splash();SND.win();V.joy=1.4;V.calm=1;if(TC&&TC.k==='rope')TC.used=1;KB.rope=0;say(DP[e.id].n,e.nw?`From the deep: ${M.deep.length} of ${DEEP.length}`:'Another one.',2.3);bits(toX(haulX()),toY(-20),24,[CREAM,'#7fb3c4',MUST],5);save();break;
 case'away':SND.splash();say('It went home.','',1.6);break;
 case'raid':say('Gulls! Mind the soup!','',1.6);SND.gull();break;
 case'song':say(boss(W)==='cap'?'Sing after her!':'Sing after him!',W.s.his?'Leave out the other one.':'Remember it, then do it.',1.9);SND.flag();break;
 case'line':V.banner=0;V.o=W.o;V.gone=0;(W.o[0].by==='cap'?SND.cap:SND.par)(1);{const a=W.o[0].act;setTimeout(()=>{if(!stopped&&W&&W.ph==='song')SND.hint(a)},110)}break;
 case'you':SND.tick();V.banner=0;V.youT=0;break;
 case'note':SND.good(e.n+2);bits(cellX(cellOf(e.a)),cellY(),6,[MUST,CREAM,RED]);V.joy=.4;V.calm=.3;break;
 case'sung':if(e.all){SND.win();V.joy=1.4;V.calm=1;say('Every word of it!','',1.5)}else{if(e.a)SND.oops();say(e.n?'Nearly a song.':'That was another song.','',1.5)}break;
 case'off':SND.gull();SND.tick();{const p=perchAt(e.s);bits(toX(p[0]),toY(p[1]-16),e.k==='par'?10:5,e.k==='par'?[GREEN,RED]:[CREAM,GREY],3);if(e.k==='par')pop(toX(p[0]),toY(p[1]-40),'You!',0)}if(W.r.L.filter(q=>!q.on).length>2)M.tut|=32;break;
 case'duck':SND.oops();{const p=perchAt(e.s);pop(toX(p[0]),toY(p[1]-40),'That is Sir.',0)}break;
 case'raided':if(e.left){V.props.bun=1;SND.bad();say(e.left===1?'One got a bun.':'They got the buns.','',1.5)}else{SND.win();V.joy=1;say(e.all?'Not one bun lost!':'The soup is safe.','',1.5)}break;
 case'moved':say(W.swp?'He moved the bell!':'He moved it back.','',1.3);SND.par(2);SND.hoist();V.crossT=1;break;
 case'shoo':SND.oops();SND.par(1);V.hop=1;V.hopC=cellOf(e.a);bits(cellX(V.hopC),cellY()-10,8,[GREEN,RED,GREEN],3);break;
 case'take':SND.splash();SND.hoist();bits(w+34-(w+68)*e.p,floY()-10,12,[CREAM,'#7fb3c4','#c98a52'],3.5);break;
 case'pinch':SND.bad();V.shake=.7;V.hurt=.5;if(e.n)SND.heart();pop(w+34-(w+68)*e.p,floY()-30,'Ouch!',0);break;
 case'fed':SND.crunch();V.ate=1.6;V.eatN=3;V.gone=.25;V.goneO=V.o;V.line='“Mmf.”';V.lineX=HOME().par[0];V.lineY=-76;V.lineT=1.2;{const s=V.o&&V.o.find(o=>o.by===e.by),q=s?spot(s):[HOME().par[0],0,-50];bits(toX(q[0]),toY(q[1]-46),12,['#e5b56b',MUST,CREAM],3)}break;
 case'ate':SND.crunch();V.line=e.by==='adm'?'“Crumbs.”':'“Thank you, dear.”';{const s=W.o.find(o=>o.by===e.by),q=s?spot(s):[HOME().cap[0],0,-108];V.lineX=q[0];V.lineY=q[1]+q[2];V.lineT=1.3}break;
 case'right':SND.tap();V.line='“I mean it!”';{const q=spot(W.o.find(o=>o.by==='par'||o.by==='par2')||{by:'par'});V.lineX=q[0];V.lineY=q[1]+q[2];V.lineT=1}break;
 case'order':V.banner=0;V.idle=0;V.line='';V.o=W.o;V.whose=W.o[0].by;voice();if(W.sit)V.hop=0;if(W.sit&&!(M.tut&128)){M.tut|=128;say('He sat on it.','Shoo him off first.',2)}else if(W.o[0].bit>=0&&!(M.tut&64)){M.tut|=64;say('He bit into one.','Leave that one out.',3.5)}if(W.sharp&&!W.good&&(W.o[0].by==='par'||W.o[0].by==='par2')){V.feather=1.4}W.sharp=false;V.boot=1;break;
 case'good':V.calm=.5;SND.good(e.row);V.joy=.5;V.roll+=e.a==='left'?-.05:e.a==='right'?.05:0;pop(cellX(e.a==='left'||e.a==='right'?'wheel':e.a),cT-6,e.row>2?`${e.row}`:'',1);bits(cellX(e.a==='left'||e.a==='right'?'wheel':e.a),cellY(),e.row%10===0?22:6,[MUST,CREAM,RED]);if(e.a==='rope'){sailP=.35;V.gust=1}if(e.a==='left'||e.a==='right'){V.rockT=1;V.rockD=e.a==='left'?1:-1}V.gone=.2;V.goneO=V.o;if(W.d.b&&W.d.b!=='end'&&W.mode==='w'&&W.k>=W.d.n2){V.party=1;V.gone=0;bits(CX,toY(-90),40,[RED,MUST,CREAM,BLUE],7)}else if(e.row===10||e.row===20||e.row===30)say(e.row===10?'Full sail!':e.row===20?'Twenty! Double gold.':'Thirty! The sea is taking notes.','',1.6);break;
 case'held':V.calm=1;V.mood=-1;V.moodT=1.1;SND.held(e.row);pop(V.hx,cT-6,e.row>2?`${e.row}`:'',1);{const s=spot(V.o[0]);if(e.off)V.line='“Good.”';else{const q=V.o[0].by,l=q==='cap'?OWN:q==='adm'?ADM:q==='whale'?WHA:LIE;V.line=l[floor(Math.random()*l.length)]}V.lineX=s[0];V.lineY=s[1]+s[2];V.lineT=1.1;if(V.o[0].by==='par'||V.o[0].by==='par2')bits(toX(s[0]),toY(-50),5,[GREEN,RED,GREEN],2)}V.gone=.35;V.goneO=V.o;break;
 case'bad':SND.bad();V.shake=1;V.hurt=.6;V.gone=.2;V.goneO=V.o;if(e.n)SND.heart();V.props[e.m]=1;SND.splash();{const s=MIS[e.m].n;say(s,e.kind==='fooled'?(e.by==='cap'?V.o[0].act==='off'?'She said hands off.':(W.d.r||'').includes('s')?'No sash, no captain.':'No gull, no order.':e.by==='adm'?'He has no sash.':e.by==='whale'?'That was the whale.':FOOL[floor(Math.random()*FOOL.length)]):e.kind==='slow'?'Too slow.':W.mir?'The other way round!':'Wrong one.',2.3)}V.mood=e.by==='par'?1:0;V.moodT=1;V.roll+=.12;break;
 case'free':say('Nell takes the blame.','One mistake was free.',2);break;case'sew':say('Doctor Ada sews on a heart.','',2);SND.mendy();break;case'mend':SND.mendy();V.mendT=.6;break;
 case'nudge':SND.tap();V.idle=max(V.idle,1.6);break;
 case'lean':SND.oops();break;case'nap':break;case'steady':SND.steady();{const x=toX(mateX(e.k));bits(x,toY(-50),8,[MUST,CREAM],2.4);pop(x,toY(-74),'Steady!',0)}break;case'salute':SND.tap();break;
 case'mess':SND.bad();V.props[e.x]=1;V.shake=.6;if(e.n)SND.heart();V.hurt=.5;say(MIS[e.x].n,MATE[e.m].n+' fell for it.',2.1);break;
 case'rule':SND.flag();V.flag=1;V.ruleT=1.2;break;case'unrule':SND.flag();V.ruleT=.8;break;case'sea':bake(e.s);say('New water',SEAS[e.s].n,1.8);V.dark=0;break;
 case'hush':V.quiet=1;break;case'final':voice();V.banner=0;V.o=W.o;SND.cap(3);SND.par(3);break;
 case'end':finishStory(M,W);save();V.endT=0;hush();break;
 case'done':save();V.done=e.won?1.3:1.9;if(!e.won)V.sink=1;(e.won?SND.win:SND.lose)();break}}}
function pop(x,y,s,k){if(s)V.pop.push({x,y,s,t:1,k})}
/* ---------- one step */
const DT=1/60;
function dust(){for(let i=V.bits.length;i--;){const b=V.bits[i];b.x+=b.vx;b.y+=b.vy;b.vy+=.12;b.a+=.1;if((b.t-=DT)<=0)V.bits.splice(i,1)}}
function once(){tick++;V.t+=DT;if(toastT>0&&(toastT-=DT)<=0)$('toast').replaceChildren();music();if(!W)return;V.goldN+=(M.gold-V.goldN)*.12;if(card){dust();return}
 const rope=(TC&&TC.k==='rope'||KB.rope)&&!asleep;
 if(!asleep){if(W.ph==='end'){V.endT+=DT;return}
  if(W.ph==='done'){V.done-=DT;if(V.done<=0&&!card){V.done=9;openResult()}}else{
   if(W.ph==='haul'){W.pull=rope&&!(TC&&TC.used);W.h.t=W.pull?1:0;if(W.pull&&tick%5===0)SND.creak(W.h.d);V.rope+=((W.pull?.55+sin(V.t*7)*.25:0)-V.rope)*.25;V.rising=(V.rising||0)+(W.h.d-(V.rising||0))*.2}else if(rope&&!(TC&&TC.used)){V.rising=0;const need=has(M,'anchor')?.28:HOLD;W.hold=performance.now()-(TC?TC.at:0)>90?1:0;V.rope=min(1,V.rope+DT/need);if(tick%5===0)SND.creak(V.rope);if(V.rope>=1){if(TC)TC.used=1;else KB.rope=0;W.hold=0;hand('rope')}}
   if(TC&&TC.k==='bell')W.hold=1; /* it counts when the finger comes up; until then the order waits */
   step(W,DT);events();if(W.ph==='order'&&!W.wait){const p=1-W.left/W.win;if(p>.45&&tick%max(9,floor(26-p*18))===0)SND.drum(p)}}
  V.idle+=DT;V.X+=(W.ph==='done'&&!W.res.won?0:.55+min(1,W.row/12)*.5+(V.gust||0)*1.2)}
 else V.idle+=DT;
 if(!rope||TC&&TC.used)V.rope*=.8;
 V.swp+=((W.swp?-1:1)-V.swp)*(calm()?1:.11);V.full+=((W.row>=10&&W.ph!=='done'?1:0)-V.full)*.05;if(V.party&&V.dark&&V.party>.3)V.dark=0;for(const q of['goldT','crkT','slipT','ate','crossT','hop'])if(V[q]>0)V[q]=max(0,V[q]-DT);if(V.party)V.party=min(3,V.party+DT);if(V.got)V.got.t+=DT;
 for(let i=V.fly.length;i--;){const c=V.fly[i];c.t+=DT;if(c.t<0)continue;if(c.t<.3){c.x+=c.vx;c.y+=c.vy;c.vy+=.25}else{const k=min(1,(c.t-.3)*.5+.06);c.x+=(24-c.x)*k;c.y+=(goldY()-c.y)*k;if(c.t>1||abs(c.y-goldY())<8)V.fly.splice(i,1)}}
 const d=k=>{if(V[k]>0)V[k]=max(0,V[k]-DT)};['calm','hurt','gone','moodT','lineT','feather','joy','mendT','ruleT','press'].forEach(d);V.press=max(0,V.press-DT*4);if(!V.moodT)V.mood=0;V.gust=(V.gust||0)*.97;V.shake*=.88;V.banner=min(1,V.banner+DT*6);
 V.bellV+=(-V.bell*190-V.bellV*3.2)*DT;V.bell+=V.bellV*DT;V.wh+=(V.whT+(TC&&TC.k==='wheel'?TC.dx*.022:0)-V.wh)*.2;V.rollV+=(-V.roll*26-V.rollV*2.2)*DT;V.roll+=V.rollV*DT;sailP+=(1-sailP)*.05;
 for(const k in V.props)if(V.props[k]>0)V.props[k]=max(0,V.props[k]-DT*2.2);if(V.rockT)V.rockT=max(0,V.rockT-DT*.8);
 for(let i=V.pop.length;i--;)if((V.pop[i].t-=DT*1.1)<=0)V.pop.splice(i,1);dust();
 V.gullY+=((W.gull?0:1)-V.gullY)*.14;
 /* the hand on the screen: over the last thing, trembling while an order hangs in the air, or showing a move */
 const q=wish(),base=V.last==='bell'?'bell':V.last==='rope'?'rope':'wheel';let hx=cellX(V.last?base:'bell'),hy=cellY()+R3()*.8;V.show=q;
 if(TC&&TC.k!=='wake'&&TC.k!=='none'&&TC.k!=='none2'&&TC.k!=='mate'&&TC.k!=='flo'&&TC.k!=='eat'){hx=TC.x+(TC.dx||0);hy=min(TC.y,cellY()+R3()*.6)+8+V.rope*8}else if(q){const c=(V.t%1.500)/1.500,s=calm()?0:1;hx=q.x;hy=q.y+16;if(q.k==='left'||q.k==='right')hx+=(q.k==='left'?-1:1)*(c<.25?-.35:c<.7?-.35+(c-.25)/.45*1.1:.75)*R3()*1.3*s;V.down=q.k==='haul'?1:q.k==='rope'?c>.2&&c<.8:c>.35&&c<.55;if(q.k==='rope'&&V.down)hy+=(c-.2)*34*s}else V.down=0;
 if(!V.hx)V.hx=CX,V.hy=h;V.hx+=(hx-V.hx)*(TC?.5:.17);V.hy+=(hy-V.hy)*(TC?.5:.17)}
/* ---------- the picture */
const FLAG=()=>{const r=W.d.r||'',a=[];if(r.includes('g'))a.push('g');if(r.includes('s'))a.push('s');if(W.mir)a.push('m');return a};
/* what has been sung so far, and how much is still to come */
function sheet(){const q=W.s,n=q.need.length,st=50,bw=n*st+26,x=CX,y=toY(-164),f=clamp(q.t/(4+n*1.7),0,1);at(x,y,min(K,(w-20)/(bw+6)),()=>{P(`M${-bw/2},-31H${bw/2}V31H${-bw/2}z`,CREAM,3.4);L(`M${-bw/2+6},-25H${bw/2-6}M${-bw/2+6},25H${bw/2-6}`,1.6);for(let i=0;i<n;i++)at((i-(n-1)/2)*st,0,1,()=>{if(i<q.j){icon(q.need[i])}else{P(O(0,0,17),i===q.j?'#f4c95e':'#f0dfc0',2.6);txt('?',0,1,20,i===q.j?INK:'#9a8a78')}});const l=(bw-16)*f;g.lineCap='round';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(-l/2,37);g.lineTo(l/2,37);g.stroke();g.strokeStyle=f<.35?RED:MUST;g.lineWidth=3.6;g.stroke()})}
/* his head over the edge, with somebody's order in his beak: that one is his, leave it out */
function biter(){const t=V.t,j=abs(sin(t*9))*2;g.save();g.rotate(.5);P('M-15,-2Q-20,-22 -6,-27Q10,-28 13,-12Q13,2 0,6Q-12,6 -15,-2z',GREEN,2.8,[-14,2,2,-14,.5]);for(let i=0;i<3;i++)at(-7+i*4,-24,1,()=>P('M-3,2Q-6,-12 0,-16Q6,-12 3,2z',i===1?MUST:RED,2.1),1,-.9+i*.3);P('M1,-20Q11,-20 11,-10Q7,-3 1,-5Q-4,-12 1,-20z',CREAM,1.8);P(O(5,-13,3.8),'#fff',1.7);P(O(6,-12,1.8),INK,0);L('M0,-18L9,-15',2.8);P(`M8,-4Q16,${2+j} 20,${8+j}Q12,${13+j} 6,5z`,'#a8741c',2);P('M8,-18Q26,-18 25,3Q18,-5 9,-3Q6,-10 8,-18z',MUST,2.6,[25,2,12,-12,.45]);g.restore()}
function banner(o,i,n){const s=spot(o),paint=(o.dis||'').includes('paint')||(o.dis||'').includes('coat')&&W.d.s>1,green=o.by==='cap'?(o.dis||'').includes('green'):!paint&&(o.by==='par'||o.by==='par2'),col=o.by==='whale'?(paint?RED:'#5a7d92'):o.by==='adm'?MUST:green?GREEN:RED;
 const e=V.banner,k=e<1?1-(1-e)**3*(1+sin(e*9)*.2):1;let word=o.say||{bell:'RING!',rope:'PULL!',left:'LEFT!',right:'RIGHT!',again:'AGAIN!',off:'HANDS OFF!',chain:''}[o.act]+(o.echo?' ':'');if(o.hv)word='HEAVE!';
 g.font=`900 26px ${FONT}`;let z=26,tw=g.measureText(word).width;const maxW=min(w/K-36,340)-64,two=n>1,sq=o.seq,sw=sq?sq.length*(sq.length>4?45:n>1?44:52):0;if(tw>maxW){z=max(15,26*maxW/tw);tw*=z/26}const bw=sq?sw+34:max(two?128:150,tw+66),bh=sq?60:50;
 let x=toX(s[0]*.45),y=toY(two?(i?-212:-136):o.bit>=0?-156:-164);if(!two)y=max(y,sTop+34*K);else if(toY(-212)<sTop+14*K)y=sTop+(i?14:86)*K;const half=(bw/2+24)*K;x=clamp(x,half+4,w-half-4);
 const tx=(toX(s[0])-x)/K,ty=(toY(s[1]+s[2])-y)/K;
 g.save();g.translate(x+(o.hv&&W.ph==='haul'&&W.h.nx<.35&&!calm()?sin(V.t*60)*3*K:0),y);if(o.hv&&W.ph==='haul'&&W.h.nx<.35)g.globalAlpha=.75;g.scale(K*(.4+.6*k),K*(.4+.6*k));if(V.gone&&V.gone<.2)g.globalAlpha=max(0,V.gone/.2);const H=bw/2,b=bh/2,wv=sin(V.t*3)*1.500;
 const q=(d,f,l=3)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}g.strokeStyle=INK;g.lineWidth=l;g.lineJoin='round';g.stroke(p)};
 const root=clamp(tx,-H+22,H-22);q(`M${root-9},${b-8}L${tx},${ty}L${root+11},${b-8}z`,CREAM);
 for(const f of[-1,1]){q(`M${f*(H-10)},${-b+9+wv}L${f*(H+22)},${-b+13-wv}L${f*(H+11)},${4-wv}L${f*(H+22)},${b+7-wv}L${f*(H-10)},${b+8+wv}z`,col);q(`M${f*(H-10)},${b+8+wv}L${f*(H-10)},${b-3}L${f*H},${b-3}z`,INK,2)}
 q(`M${-H},${-b+2}Q0,${-b-5+wv} ${H},${-b+2}V${b-2}Q0,${b-8+wv} ${-H},${b-2}z`,CREAM,3.4);q(`M${-H+5},${-b+7}Q0,${-b+wv} ${H-5},${-b+7}`,null,2);g.fillStyle=col;const p2=new Path2D(`M${-H+1.500},${-b+3.500}h7v${bh-7}h-7zM${H-8.500},${-b+3.500}h7v${bh-7}h-7z`);g.fill(p2);
 if(sq){const st=sw/sq.length;sq.forEach((a,j)=>{const X=-sw/2+st*(j+.5),on=counts(W,o)&&j===o.ci&&W.ph==='order',dn=j<o.ci&&j!==o.bit;if(on){g.fillStyle='rgba(224,166,47,.55)';g.beginPath();g.arc(X,0,21+sin(V.t*6),0,TAU);g.fill()}g.globalAlpha=dn?.22:1;at(X,j===o.bit?-8:0,j===o.ci&&on?1.12:1,()=>icon(a),1,j===o.bit?.16+sin(V.t*13)*.1:0);g.globalAlpha=1;if(dn)at(X,0,1,()=>{L('M-9,0L-3,7L10,-9',8,CREAM);L('M-9,0L-3,7L10,-9',5,INK);L('M-9,0L-3,7L10,-9',2.6,GREEN)});if(j<sq.length-1)L(`M${X+st/2-3},-4L${X+st/2+2},0L${X+st/2-3},4`,2.6);if(j===o.bit)at(X-20,-b-5,1.25,()=>biter())})}
 else at(-H+30,0,1,()=>icon(o.act));at(H-1,-b+1,.52,()=>{P(O(0,0,17),col,4);o.by==='adm'?P(STAR,CREAM,2):green?P('M-9,11Q-8,-10 9,-13Q10,4 -4,8z',CREAM,2.6):L(ANCH,4,CREAM)});
 if(!sq)txt(word,(-H+50+H-10)/2,1-wv*.5,z);
 if(!W.wait&&W.ph==='order'&&i===n-1){const f=W.left/W.win,l=(H-14)*2*f;g.strokeStyle=INK;g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(-l/2,b+5);g.lineTo(l/2,b+5);g.stroke();g.strokeStyle=f<.35?RED:MUST;g.lineWidth=3.6;g.stroke()}
 g.restore()}
function who2(by,o,x,y,sash,fl){if(by==='par'&&(W.sit||W.ph==='order'&&W.o.some(q=>q.bit>=0)||V.hop>0||V.crossT>0||W.ph==='raid'&&W.r.L.some(q=>q.k==='par'&&q.on)))return;const talk=!!o&&V.gone<=0&&(W.ph==='order'||W.ph==='final'||W.ph==='haul'||W.ph==='song')&&(W.win-W.left<.75||W.wait&&V.t%2<.7||W.ph==='final'&&V.t%1.6<.8),dis=o?o.dis||'':'',t=V.t;at(toX(x),toY(y),K,()=>{if(by==='cap')captain({t,talk,dis:o?dis:W.d.b==='twins'?'nohat':'',flip:fl,sash,mood:V.hurt?-1:0,ill:W.d.b==='twins'});else if(by==='adm')admiral({t,talk,flip:fl,sash});else parrot({eat:by==='par'&&(V.ate>0||W.quiet>0),t:by==='par2'?t+1.3:t,talk,dis,flip:fl,sash,mood:V.mood<0&&V.goneO&&V.goneO.some(q=>q.by===by)?-1:0,crest:o&&o.crest?1:0,fly:V.boot>.3&&dis.includes('swap')?1:0,scarf:0})});if(o&&o.crest&&by!=='cap'){at(toX(x),toY(y-88),K,()=>{const k=1+sin(V.t*10)*.08;g.scale(k,k);L('M-22,2L-32,-6M-10,-8L-15,-20M6,-10L7,-23M20,-3L30,-12',6);L('M-22,2L-32,-6M-10,-8L-15,-20M6,-10L7,-23M20,-3L30,-12',2.8,MUST)})}}
function cast(){const H=HOME(),O=W.o,hid=O.filter(o=>/sail|barrel/.test(o.dis||''))[0],S=(W.d.r||'').includes('s')?W.sash:'',sw=O.some(o=>(o.dis||'').includes('swap')),find=b=>O.find(o=>o.by===b);DARK=V.dark;
 /* the pole for the gull */
 if((W.d.r||'').includes('g')){const x=H.gullx-22;at(toX(x),toY(0),K,()=>{L('M0,0V-88',6);L('M0,0V-88',2.8,WOOD);P('M-15,-92Q0,-82 15,-92L11,-83Q0,-78 -11,-83z','#d9b36a',2.4);if(W.ph==='raid');else if(V.gullY<.5||W.gull)g.save(),g.translate(V.gullY*60,-V.gullY*70),at(0,-108,1.15,()=>gull(1)),g.restore();else L('M-13,-100Q-8,-112 2,-110M8,-104l5,6M-6,-96l3,-5',1.8,'rgba(29,25,28,.45)')})}
 at(toX(H.pot[0]),toY(2),K*.95,()=>pot(V.props.anchor!=null,V.t));
 if(!hid){const a=sw?H.par:H.cap,b=sw?H.cap:H.par;who2('cap',find('cap'),a[0],a[1],S==='cap',sw?-1:1);who2('par',find('par'),b[0],b[1],S==='par',sw?1:-1);if(!sw)perch()}
 else{perch();const o=hid,x=H.hid[0],other=O.find(q=>q!==o);if(other){const c=other.by==='cap';who2(other.by,other,(c?H.cap:H.par)[0],(c?H.cap:H.par)[1],S===other.by,c?1:-1)}}
 if(W.d.b==='admiral')who2('adm',find('adm'),H.hid[0],2,S==='adm',-1);if(W.d.b==='twins')who2('par2',find('par2'),H.hid[0],2,S==='par2',-1);
 if(hid)hidden(hid,H.hid[0]);
 W.mates.forEach((m,i)=>{at(toX(mateX(i)),toY(2),K,()=>{mate(m.id,{t:V.t+i,r:m.r,nap:m.nap,sal:m.sal,joy:V.joy>0&&V.calm>0});if(m.r){at(2,m.id==='sir'?-60:-76,1+sin(V.t*14)*.1,()=>{P('M-9,-12H9V6H3L0,13L-3,6H-9z',RED,2.6);txt('!',0,-3,17,CREAM)});g.strokeStyle=DARK?CREAM:INK;g.lineWidth=4;g.beginPath();g.arc(0,-28,38,-PI/2,-PI/2+TAU*(1-m.r/m.T));g.stroke();g.strokeStyle=RED;g.lineWidth=2;g.stroke()}if(m.nap){txt('z',12+sin(V.t*2)*3,-70,17);txt('z',20,-82,13)}})});
 DARK=0}
const perch=()=>{};
/* a kite from the stern, and a dolphin who keeps up */
function kite(t){if(!W||!M.up.includes('kite'))return;const k=calm()?0:1,X=-HW+30+sin(t*.7)*12*k,Y=-MH*.86+sin(t*1.100)*9*k;g.lineWidth=1.6*K;g.strokeStyle=INK;g.beginPath();g.moveTo(toX(-HW+4),toY(-20));g.quadraticCurveTo(toX(-HW-16),toY(-MH*.4),toX(X),toY(Y));g.stroke();at(toX(X),toY(Y),K*1.1,()=>{P('M0,-24L17,-4L0,22L-17,-4z',RED,2.6);P('M0,-24L17,-4H0zM0,22L-17,-4H0z',MUST,2);L('M0,-24V22M-17,-4H17',1.6);P(O(-5,-9,1.7)+O(5,-9,1.7),INK,0);const s=sin(t*3)*5*k,q=new Path2D(`M0,22q${8+s},10 0,20t0,20`);g.strokeStyle=INK;g.lineWidth=1.8;g.stroke(q);for(const y of[32,46])at(s*.5,y,1,()=>P('M0,0L-7,-4V4zM0,0L7,-4V4z',BLUE,1.6))},1,.25+sin(t*.9)*.12*k)}
function dolphin(t){if(!W||!M.up.includes('dolphin'))return;const k=(t*.19)%1;if(calm()||k>.42){at(toX(-HW*.35+sin(t*.5)*12),toY(50),K,()=>{P('M-10,6Q-2,-14 9,-13Q5,-5 10,6z','#5b93a8',2.5)});return}const p=k/.42,x=toX(-HW*.75+p*HW*.9),y=toY(56-sin(p*PI)*64);at(x,y,K*1.05,()=>{P('M-30,4Q-40,-4 -42,2Q-38,6 -42,13Q-34,13 -28,8Q-4,22 20,8Q34,6 36,2Q30,-1 24,-3Q14,-17 -6,-13Q-22,-9 -30,4z','#5b93a8',2.8,[-20,16,4,-10,.45]);P('M-4,-13Q-6,-25 -16,-25Q-12,-16 -14,-10z','#5b93a8',2.4);P('M24,4Q6,14 -16,8Q0,6 24,4z',CREAM,1.6);P(O(19,-3,1.8),INK,0);L('M25,2q4,2 8,0',1.6)},1,-cos(p*PI)*.75)}
function trophy(t){if(!M.hang||!W||V.got&&V.got.t<2.2&&V.got.id===M.hang)return;const MA=masts(),x=MA[MA.length-1]+80,y=max(-214,18-MH)-2;at(toX(x),toY(y),K,()=>{P('M-34,-3H6V3H-34z',WOOD,2.4);g.rotate(calm()?0:sin(t*1.400)*.09);L('M0,0V46',4);L('M0,0V46',1.8,'#d9b36a');at(0,66,.82,FIND[M.hang])})}
function cat(t){if(M.up.includes('kitten'))puss(t+2.1,-1);if(M.up.includes('cat'))puss(t,1)}
function puss(t,sd){if(!W)return;const MA=masts(),x0=MA[MA.length-1],hi=MH>300,z=W.ph==='raid';at(toX(x0+(sd<0?-30:hi?28:36)),toY(hi?16-MH:max(-214,18-MH)-5),K*(sd<0?.62:.9),()=>{const tl=sin(t*(z?9:1.6))*6;L(`M-9,-5q-15,1 ${-13+tl*.3},${-15-tl}`,6.5);L(`M-9,-5q-15,1 ${-13+tl*.3},${-15-tl}`,2.8,'#e07b2f');P('M-11,0Q-13,-17 1,-19Q11,-14 9,0z','#e07b2f',2.5,[-10,0,4,-12,.4]);P('M-6,-20L-6,-33L0,-28H7L13,-33V-20Q12,-12 3.5,-12Q-5,-12 -6,-20z','#e07b2f',2.5);L('M-9,-12l6,1M-9,-7l6,1',1.8);(t%4<.15&&!z)?L('M-2,-21h4M6,-21h4',1.8):(P(O(0,-21,z?2.8:1.8)+O(8,-21,z?2.8:1.8),CREAM,1.2),P(O(.5,-21,1.2)+O(8.500,-21,1.2),INK,0));P('M3,-18h3l-1.500,2z',RED,1)},1)}
/* somebody behind the laundry, or in the barrel. The feet and the nose never lie */
function hidden(o,x){const cap=o.by==='cap',talk=V.gone<=0&&W.ph==='order'&&(W.win-W.left<.75),j=talk?abs(sin(V.t*14)):0;at(toX(x),toY(2),K,()=>{
 if(o.dis.includes('sail')){for(const s of[-13,13])at(s,0,1.25,()=>{if(cap)P('M-6,0V-22H4V-7Q12,-7 12,0z','#3a2f35',2.6);else{L('M0,-24V-1M-8,0H9M0,-1l-7,-4M0,-1l8,-4',5.4);L('M0,-24V-1M-7,0H8M0,-1l-6,-3M0,-1l7,-3',2.4,MUST)}});L('M-46,-104V2M46,-104V2',5);L('M-46,-104V2M46,-104V2',2.2,WOOD);const s=sin(V.t*2)*2;const q=new Path2D(`M-46,-102Q0,-92 46,-102L${43+s},-24Q24,${-18-s} 0,-23Q-22,${-28+s} ${-43+s},-22z`);g.fillStyle=DARK?'#5a6675':CREAM;g.fill(q);g.strokeStyle=DARK?'#c9d6e2':INK;g.lineWidth=2.8;g.stroke(q);P(`M-16,-28Q-24,-52 -13,-62Q-20,-80 -4,-84Q12,-88 16,-74Q20,-64 13,-60Q24,-48 16,-28z`,'rgba(50,35,45,.3)',0);for(const a of[-34,34])P(`M${a-4},-103h8v9h-8z`,RED,1.8)}
 else{const nose=()=>cap?(P(O(31,-32,10+j*2,9),RED,2.8),P(O(28,-35,2.5),'#f6b7a4',0)):(P('M22,-42Q48,-48 48,-20Q38,-30 22,-29z',MUST,2.8),P(`M22,-29Q32,${-27+j*6} 36,${-22+j*7}Q26,${-18+j*5} 21,-24z`,'#a8741c',2.2));g.save();g.scale(-1,1);P('M-24,0Q-33,-30 -24,-60H24Q33,-30 24,0z',WOOD,3,[-28,-6,8,-34,.55]);L('M-10,-60Q-14,-30 -10,0M10,-60Q14,-30 10,0',2);P('M-29,-20H29V-13H-29zM-28,-49H28V-42H-28z','#6a6975',2.2);P(`M-27,-60H27V-66H-27z`,WOOD,2.6);P('M-2,-41H20V-31H-2z',INK,1.5);for(const a of[5,14])P(O(a,-36,3.2,3.6),'#fff',0),P(O(a+1,-36,1.6),INK,0);nose();g.restore()}
 const top=o.dis.includes('sail')?-98:-64;if(o.crest){for(let i=0;i<3;i++)at(-13+i*13,top+3,1,()=>P('M-5,2Q-11,-18 0,-34Q11,-18 5,2z',i===1?MUST:RED,2.6),1,-.4+i*.4+sin(V.t*17+i)*.06);at(0,top,1,()=>{L('M-30,-14L-42,-22M-17,-32L-23,-45M17,-32L23,-45M30,-14L42,-22',6);L('M-30,-14L-42,-22M-17,-32L-23,-45M17,-32L23,-45M30,-14L42,-22',2.8,MUST)})}
 if((W.d.r||'').includes('s')&&W.sash===o.by)at(o.dis.includes('sail')?-24:15,top,1,()=>{P('M-8,-6H8V34L0,27L-8,34z','#fffaf0',2.8);L('M0,-4V25',3.6,RED);at(0,12,.8,()=>P(STAR,MUST,3))})})}
function propsBack(){for(const k in V.props){const q=V.props[k],y=-q*q*170,D=(x,b,s=1)=>at(toX(x),toY(b+y),K*s,PROP[k]);
 switch(k){case'johns':D(masts()[0]+26,-176,.95);break;case'clock':D(-HW+100,0,.9);break;case'sheet':D(-HW+116,4,.9);break;case'cannon':D(HW-78,3,.85);break;case'mop':D(-HW+16,-16,.95);break;case'bun':D(-HW+88,-18,.75);break}}}
function propsFront(){for(const k in V.props){const q=V.props[k],y=-q*q*170,D=(x,b,s=1)=>at(toX(x),toY(b+y),K*s,PROP[k]);
 switch(k){case'fish':D(-HW+84,8,.9);break;case'spoons':D(mateX(0)+20,4,.9);break;case'crab':D(20,6,.9);break;case'bump':D(HW-20,30,1);break;case'paint':D(-50,7,1);break;case'boot':D(58,6,.9);break;case'hat':at(toX(HW*.62-((V.X*.12)%60)),toY(44+sin(V.t*2)*3+y),K,()=>hat(''),1,.15);break}}}
/* fireworks, for somebody who came through a large one */
function burst(t){for(let i=0;i<5;i++){const k=((V.party||0)*.75+i*.23)%1,x=w*(.14+((i*37)%75)/100),y=sTop+((i*53)%90)*K,c=[RED,MUST,CREAM,'#5b93a8',MUST][i];g.globalAlpha=1-k;for(let j=0;j<9;j++){const a=j*TAU/9+i,r=(12+k*52)*K;at(x+cos(a)*r,y+sin(a)*r+k*k*16*K,K*.42,()=>P(STAR,c,3))}g.globalAlpha=1}}
/* the large scenes */
function bossBack(){const b=W.d.b,t=V.t,p=min(1,W.k/W.d.n2),J=V.party&&!calm()?V.party:0,hopY=J?abs(sin(J*5))*26:0;if(V.party&&W.d.b!=='storm')burst(t);if(b==='hats')at(toX(-HW*.1)-((V.X*.12)%8),toY(12),K*1.05,()=>{P('M-130,8H130L112,34H-112z',GREEN,2.8);P('M-108,8V-96H108V8z',MUST,2.8,[-108,0,40,-60,.4]);for(let i=0;i<9;i++)P(`M${-116+i*26},-96h26v15q-13,12 -26,0z`,i%2?CREAM:RED,2.4);for(let i=0;i<4;i++)L(`M${-84+i*56},-84V-66`,2),at(-84+i*56,-52,.8,()=>hat(i%2?'bonnet':''));},1,sin(t*1.2)*.015);
 if(b==='whale')at(toX(HW>225?78:66),toY(6+sin(t*1.300)*4-hopY*2.2),K*1.5,()=>{const o=W.o.find(o=>o.by==='whale'),j=o?abs(sin(t*10))*7:0;P('M-62,20Q-70,-50 -10,-62Q60,-66 78,20z','#5a7d92',3.2,[-60,20,10,-40,.55]);P(`M-62,2Q-20,${-6-j} 20,2Q10,${22+j} -58,20z`,CREAM,2.6);L('M-50,8v10M-38,6v13M-26,5v14M-14,5v14M-2,6v13',1.8);P(O(6,-22,6),'#fff',2.2);P(O(4,-21,3),INK,0);L('M-4,-33Q6,-40 16,-33',3);L(`M10,-62q-2,-14 -14,-16M12,-62q2,-16 14,-18`,3,CREAM)});
 if(b==='gulls'&&W.ph!=='raid')for(let i=0;i<11;i++)at(toX(-HW*.9+i*HW*.18),toY(-222-((i*37)%5)*(MH>300?22:5)+(calm()?0:abs(sin(t*2+i*2))*3)),K*.62,()=>gull(1),i%2?1:-1,0);
 if(b==='admiral')at(toX(HW*.3),toY(14),K*1.1,()=>{P('M-150,0H140L118,44H-124z',INK,2.8);P('M-140,-16H134V2H-138z',MUST,2.4);for(let i=0;i<9;i++)P(O(-116+i*29,-7,5),INK,0);for(const x of[-90,0,86]){L(`M${x},-16V-190`,5);P(`M${x-38},-40Q${x},-34 ${x+38},-40L${x+32},-96Q${x},-90 ${x-32},-96zM${x-30},-104Q${x},-98 ${x+30},-104L${x+24},-152Q${x},-146 ${x-24},-152z`,CREAM,2.4);P(`M${x},-190l22,-7l-22,-8z`,RED,2)}});
 if(b==='storm'&&V.party>.3)burst(t);else if(b==='storm'){g.fillStyle='rgba(22,26,40,.62)';g.fillRect(0,0,w,h);const f=max(0,sin(t*.9)**15)*.5;g.fillStyle=`rgba(190,205,225,${calm()?.08:f*.5})`;g.fillRect(0,0,w,toY(40))}
 if(b==='rock'||b==='end'&&0){const x=toX(HW+34-p*70);at(x,toY(16),K*(.75+p*.75),()=>{P('M-70,10L-58,-46L-86,-56Q-92,-70 -72,-74L-50,-80L-38,-128Q0,-150 34,-122L56,-60L74,10z','#8d8078',3.4,[70,0,-20,-90,.65]);P(O(-28,-92,8,7),CREAM,2.6);P(O(-31,-91,3.2),INK,0);L('M-40,-106L-18,-102',4);L('M-48,-36Q-30,-30 -14,-38',3.4);L('M10,-110l12,30l-8,26M38,-60l-6,30',2)})}
 if(b==='end'){g.fillStyle='rgba(20,22,48,.38)';g.fillRect(0,0,w,toY(60))}}
function bossFront(){if((W.ph==='order'||W.ph==='final')&&W.o.some(o=>o.crest)&&W.ph!=='final'){V.see=min(1,(V.see||0)+.08)}else V.see=max(0,(V.see||0)-.05);if(V.see)at(toX(HW*.8),toY(74+(1-V.see)*60),K*1.1,()=>{P('M-46,14L-34,-20L-14,-46L-2,-28L14,-38L40,14z','#8d8078',3,[40,12,-10,-24,.6]);L('M-12,-30l6,16l-8,12M16,-22l4,14',2)});if(W.d.b==='storm'&&!(V.party>.3)){g.strokeStyle='rgba(215,225,235,.45)';g.lineWidth=1.6*K;g.beginPath();const n=calm()?14:46;for(let i=0;i<n;i++){const x=(i*97+V.t*(calm()?0:260))%(w+60)-30,y=(i*173+V.t*(calm()?0:900))%(cT);g.moveTo(w-x,y);g.lineTo(w-x-7*K,y+20*K)}g.stroke()}}
const haulX=()=>HW>225?104:HW*.5;
function afloat(t){const fy=min(cT-4*K,toY(80));
 if(W.ph==='haul'&&W.h){const d=V.rising||0,x=toX(haulX())+(calm()?0:sin(t*3)*3*K),y0=toY(-12),lo=min(118,max(44,(cT-DY)/K-12)),y=toY(lo-d*(lo-34));g.strokeStyle=INK;g.lineWidth=5*K;g.lineCap='round';g.beginPath();g.moveTo(toX(haulX()),y0);g.lineTo(x,y-40*K);g.stroke();g.strokeStyle='#d9b36a';g.lineWidth=2.2*K;g.stroke();const sh=.9+d*.35;at(x,y,K*sh,()=>{g.fillStyle='rgba(18,24,40,.72)';g.beginPath();g.ellipse(0,-20,30,26,0,0,TAU);g.fill();txt('?',0,-20,26,CREAM)});for(let i=0;i<4;i++){const k=(t*.8+i*.27)%1;g.globalAlpha=1-k;at(x+sin(i*4+t)*18*K,y-20*K-k*46*K,K,()=>{P(O(0,0,2.5+i%3),null,1.6);L(O(0,0,2.5+i%3),1.5,CREAM)});g.globalAlpha=1}}
 if(V.full>.05&&!calm())for(let i=0;i<3;i++){const k=((t*.42+i*.37)%1),x=w*(.95-k*.55)-i*w*.16,y=toY(58)-sin(k*PI)*62*K*V.full;if(k>.02&&k<.98)at(x,y,K*.72,()=>PROP.fish(),-1,cos(k*PI)*.7)}
 if(W.flo){const x=floX(),y=floY(),r=calm()?0:sin(t*2.3)*.1;at(x,y+sin(t*2.1)*3*K,K*1.05,()=>crate(W.flo.k),1,r);at(x,y+7*K,K,()=>{L('M-26,0q6,-5 12,0t12,0t12,0t12,0',5);L('M-26,0q6,-5 12,0t12,0t12,0t12,0',2.4,CREAM)})}}
/* gulls and everybody who looks like one */
function gulls(t){if(W.ph!=='raid')return;const r=W.r;for(const q of r.L){const a=r.t-q.at,[px,py]=perchAt(q.s);let k=clamp(a/.3,0,1),x=px,y=py-(1-k)*120;if(a<0)continue;if(!q.on){const z=(r.t-q.off)*2.2;if(z>1)continue;x+=z*(q.s%2?110:-110);y-=z*130}else if(r.t>r.T-.25)y-=(r.t-r.T+.25)*300;
  const fly=k<1||!q.on,hop=!fly&&!calm()?abs(sin(t*6+q.s*2))*3:0;at(toX(x),toY(y-hop),K*1.5,()=>{g.translate(0,-17);if(q.k==='duck')at(0,17,.66,()=>mate('sir',{t,gold:1}));else if(q.k==='par'){P('M-16,2L-30,14L-25,15L-27,20L-12,8z',RED,2.2);gull(1.05);P('M13,-16Q26,-17 25,-3Q20,-9 13,-8z',MUST,2.2)}else gull(1.05);if(fly)for(const f of[-1,1])P(`M${f*3},-4Q${f*16},${-22-sin(t*30)*8} ${f*30},${-10-sin(t*30)*12}Q${f*16},-4 ${f*3},2z`,q.k==='par'?GREEN:CREAM,2.2)},q.s%2?1:-1)}}
/* the planks are painted once */
function bakePanel(){let q;[panelC,q]=mk(w,h-cT+12);g=q;g.translate(0,12-cT);const y=cT-8;g.fillStyle='#a4643a';g.fillRect(0,y,w,h-y);const ph=max(30,cH*.36);for(let i=0,yy=y+16;yy<h;i++,yy+=ph){g.fillStyle='rgba(30,12,8,.16)';g.fillRect(0,yy+ph-9,w,9);g.fillStyle=INK;g.fillRect(0,yy+ph-1.500,w,2.6);for(let x=(i%2?70:190);x<w;x+=260){g.fillRect(x,yy,2.4,ph);g.beginPath();g.arc(x-9,yy+ph/2,2.2,0,TAU);g.arc(x+11,yy+ph/2,2.2,0,TAU);g.fill()}}
 g.fillStyle=MUST;g.fillRect(0,y,w,14);g.fillStyle=INK;g.fillRect(0,y-1.500,w,3.4);g.fillRect(0,y+13,w,3.4);for(let x=14;x<w;x+=28){g.beginPath();g.arc(x,y+7.500,2.6,0,TAU);g.fill()}g=G0}
function panel(){g.drawImage(panelC,0,cT-12,w,h-cT+12);
 const r=R3(),Y=cellY(),s=r/24;for(const a of['rope','wheel','bell']){const x=cellX(a),on=TC&&TC.k===a;g.fillStyle='#e9bd8f';g.beginPath();g.arc(x,Y,r*1.24,0,TAU);g.fill();g.lineWidth=3.4;g.strokeStyle=INK;g.stroke();g.lineWidth=2;g.strokeStyle=on?RED:'rgba(29,25,28,.55)';g.beginPath();g.arc(x,Y,r*1.12,0,TAU);g.stroke()}
 if(W.ph==='haul'){const x=cellX('rope'),q=W.h.d;g.lineCap='round';g.strokeStyle=INK;g.lineWidth=11;g.beginPath();g.arc(x,Y,r*1.2,-PI/2,-PI/2+TAU);g.stroke();g.strokeStyle='#e9bd8f';g.lineWidth=6;g.stroke();g.strokeStyle=V.slipT>0?RED:GREEN;if(q>.01){g.beginPath();g.arc(x,Y,r*1.2,-PI/2,-PI/2+TAU*q);g.stroke()}}
 at(cellX('rope'),Y,s,()=>{const q=V.rope*17;ropeLine(0,-25,6+q,10);P('M-15,-33H15V-24H-15z',WOOD,2.6);P(O(0,-19,8.5),MUST,2.6);P(O(0,-19,2.6),INK,0);at(0,10+q,1,()=>{L('M-4,8L-6,17M0,8V19M4,8L6,17',5.5);L('M-4,8L-6,17M0,8V19M4,8L6,17',2.2,'#d9b36a');P('M-19,-5H19Q24,0 19,5H-19Q-24,0 -19,-5z',RED,2.8,[0,6,0,-3,.5]);P('M-8,-8Q0,-12 8,-8V8Q0,12 -8,8z','#d9b36a',2.6);L('M-7,-2Q0,2 7,-2M-7,3Q0,7 7,3',1.8)})});
 at(cellX('bell'),Y-r*.95,s,()=>{P('M-16,-6H16V1H-16z',WOOD,2.6);g.rotate(V.bell*.5);L('M0,0V8',4);g.save();g.rotate(-V.bell*.35);L('M0,20V44',3);P(O(0,45,5.5),INK,0);g.restore();P('M-22,42Q-16,34 -16,22Q-15,5 0,4Q15,5 16,22Q16,34 22,42z',MUST,3.2,[20,40,-12,18,.6]);L('M-17,33Q0,38 17,33',2);L('M-9,14Q-10,20 -10,26',2.6,CREAM)});
 if(hidWheel()){g.globalAlpha=.38;at(CX,Y,1,()=>wheel(r*.6,0));g.globalAlpha=1;at(CX-r*.06,Y+r*.66,s*.95,()=>mate('sir',{t:V.t,nap:1}));at(CX-r*.52,Y-r*.28,s,()=>{txt('z',sin(V.t*2)*2,0,14);txt('z',-7,-11,10)})}
 else at(CX,Y,1,()=>{wheel(r*.6,V.wh);if(V.props.web!=null)at(r*.3,-r*.2,s*.5,PROP.web);for(const f of[-1,1])at(f*r*1.02,0,s*.72,()=>P('M-5,-9L8,0L-5,9z',MUST,2.6),f)})}
/* Mister Crumb, sitting on what is needed, or carrying it over */
function sitter(){const r=R3(),s=r/24;if(W.sit&&W.ph==='order')at(cellX(W.sit),cellY()+r*.42+sin(V.t*5),s*.82,()=>parrot({t:V.t,dis:'',talk:0,crest:0}),W.sit==='bell'?-1:1);else if(V.hop>0){const k=1-V.hop;at(cellX(V.hopC)+(toX(HOME().par[0])-cellX(V.hopC))*k,cellY()+(toY(-2)-cellY())*k-sin(k*PI)*60*K,s*.82+(K-s*.82)*k,()=>parrot({t:V.t,fly:1,talk:1}))}else if(V.crossT>0){const k=1-V.crossT;at(w*(W.swp?k*1.2-.1:1.1-k*1.2),cellY()-r*.5-sin(k*PI)*24,s*.8,()=>parrot({t:V.t,fly:1,talk:1}),W.swp?1:-1)}}
/* your own hand, with everything inked on it so far */
function arm(){const s=max(.8,R3()/38),live=W.ph==='order'&&!TC,p=live&&!W.wait?1-W.left/W.win:0,tr=live&&!calm()&&!V.show?(.5+p*2.6)*(W.wait?.3:1):0,x=V.hx+sin(V.t*47)*tr,y=V.hy+cos(V.t*39)*tr*.7+(V.calm>0&&!TC?sin(V.calm*6)*4+7:0)+(V.press||V.down||TC&&TC.k!=='wake'&&TC.k!=='none'?-3:9),lean=clamp((CX-x)/w*.5,-.24,.24);
 if(V.show&&V.down){g.strokeStyle=CREAM;g.lineWidth=4;g.beginPath();g.arc(x,y-6,17+sin(V.t*12)*3,0,TAU);g.stroke();g.strokeStyle=INK;g.lineWidth=1.500;g.stroke()}
 g.save();g.translate(x,y);g.rotate(-lean*.8);g.scale(s,s);const C='#c4835a';P('M-17,74L-26,420H34L25,74z',C,3.2,[-30,200,10,200,.5]);P('M-30,235H38L44,440H-38z',CREAM,3.2);for(let i=0;i<5;i++)P(`M-31,${248+i*34}H39V${262+i*34}H-32z`,BLUE,0);
 P('M-19,34Q-24,18 -13,10L-9,6L-9,-4Q-8,-13 -1,-13Q7,-13 7,-4L8,14Q13,6 18,14Q24,10 27,19Q34,18 34,28Q35,52 25,78Q4,84 -17,78Q-22,56 -19,34z',C,3.2,[-22,60,12,30,.45]);L('M8,14V34M18,15V34M27,20V36M-9,6Q-9,24 -4,33',2.2);P('M-5,-9Q-1,-13 4,-9L3,-3Q-1,-5 -4,-3z','#efc6a5',1.8);
 const t=M.tat.slice(-3);at(4,58,.5,()=>tattoo(t[0]||'swallow'));if(t[1])at(3,112,.95,()=>tattoo(t[1]));if(t[2])at(3,164,1,()=>tattoo(t[2]));g.restore()}
const crkX=i=>(24+ceil(W.max/2)*23+8+i*24)*U,goldY=()=>sT+10+34+64*U;
/* gold on its way, and something just fished up, held high */
function flying(){for(const c of V.fly)if(c.t>=0)at(c.x,c.y,.72,()=>{g.scale(cos(c.t*14)*.4+.6,1);coin(1)})}
function found(){const q=V.got;if(!q||q.t>2.2)return;const k=min(1,q.t*3),e=1-(1-k)**3,o=q.t>1.8?(2.2-q.t)/.4:1,y=toY(-96)+(1-e)*120*K;g.globalAlpha=o;at(CX,y,K*(1+e*.9),()=>{g.save();g.rotate(calm()?0:V.t*.5);g.fillStyle='#f6cd60';for(let i=0;i<10;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,48,i*TAU/10,(i+.5)*TAU/10);g.fill()}g.restore();P(O(0,0,33),CREAM,2.6);at(0,20,.86,FIND[q.id])});g.globalAlpha=1}
/* hearts, the chart line, the flags of today's rules */
function head(){const top=sT+10,L0=66,R0=w-66,y=top+23,p=W.mode==='w'?min(1,W.k/W.d.n2):0;
 if(W.mode==='w'||W.mode==='own'){const pp=min(1,W.k/W.d.n2),x=L0+16+(R0-L0-34)*pp;g.lineCap='round';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(L0+8,y+9);g.lineTo(R0-12,y+9);g.stroke();g.strokeStyle=CREAM;g.lineWidth=2.6;g.setLineDash([5,6]);g.stroke();g.setLineDash([]);at(R0-12,y+8,1,()=>{L('M0,0V-26',3);P('M0,-26L-17,-20L0,-13z',RED,2.2)});at(x,y+6,.8,()=>tattoo('boat'))}
 else{g.fillStyle=CREAM;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.rect(CX-62,y-15,124,31);g.fill();g.stroke();txt(`${W.n}`,CX-26,y+1,22);txt(`best ${M[W.mode]||0}`,CX+24,y+1,13,INK,'center',700)}
 const n=ceil(W.max/2);for(let i=0;i<n;i++){const v=clamp(W.hearts-i*2,0,2),x=(24+i*23)*U,q=V.hurt&&abs(W.hearts/2-i)<1.1?1+V.hurt*.7:V.mendT?1+V.mendT*.4:1;at(x,top+34+36*U,.98*q*U,()=>{P(HEART,v?CREAM:'rgba(29,25,28,.25)',2.8);if(v===2)P(HEART,RED,2.8);else if(v===1){g.save();g.beginPath();g.rect(-14,-14,14,26);g.clip();P(HEART,RED,2.8);g.restore()}})}
 for(let i=0;i<W.crk;i++){const q=V.crkT&&i===W.crk-1?1+V.crkT*.6:1;at(crkX(i)+3*U,top+34+35*U,1.05*q*U,()=>cracker(1))}
 if((M.gold||W.gold)&&!(MH<300&&W.ph==='order'&&(W.o.length>1||W.o[0].seq&&W.o[0].seq.length>4))){const q=V.goldT>1.2?1.2:1;at(24*U,goldY(),.95*q*U,()=>coin(1));g.lineJoin='round';const n=String(round(V.goldN));g.font=`900 ${17*U}px ${FONT}`;g.textAlign='left';g.textBaseline='middle';g.lineWidth=5*U;g.strokeStyle=CREAM;g.strokeText(n,39*U,goldY()+1);txt(n,39*U,goldY()+1,17*U,INK,'left')}
 const F=FLAG();if((W.d.g||W.o.some(o=>o.act==='again'))&&W.last)F.push('last');F.forEach((f,i)=>{const x=w-(34+i*54)*U,y=top+52,sw=sin(V.t*2+i)*1.500,k=V.ruleT&&f==='m'?1+V.ruleT*.5:1;at(x,y,k*U,()=>{const p=new Path2D(`M-22,0H22V${36+sw}L0,${42-sw}L-22,${36+sw}z`);g.fillStyle=f==='last'?'#e9d3b0':CREAM;g.fill(p);g.strokeStyle=INK;g.lineWidth=2.8;g.stroke(p);L('M-26,0H26',4.5);if(f==='g')at(-4,15,.68,()=>icon('gull')),W.gull?at(12,31,.86,()=>{P(O(0,0,9),GREEN,2.6);L('M-4,0L-1,4L5,-4',3,CREAM)}):at(12,31,.86,()=>{P(O(0,0,9),RED,2.6);L('M-4,-4L4,4M4,-4L-4,4',3,CREAM)});else if(f==='s')at(0,19,.95,()=>icon('sash'));else if(f==='m')at(0,19,.95,()=>icon('mir'));else{at(0,16,.72,()=>icon(W.last));L('M-14,33H14',2)}})})}
function view(){g=G0;g.setTransform(dpr,0,0,dpr,0,0);if(!W)return;if(bakedSea!==W.d.s)bake(W.d.s);if(W.ph==='end'){drawEnd();return}
 const t=V.t,sh=calm()?0:V.shake*5;g.save();g.translate(sin(t*61)*sh,cos(t*53)*sh);g.drawImage(skyC,0,0,w,h);let fx=-((V.X*.16*K)%farW);if(fx>-farW)g.drawImage(farC,fx,toY(18)-118*K,farW,130*K);if(fx+farW<w)g.drawImage(farC,fx+farW,toY(18)-118*K,farW,130*K);bossBack();light(t);rowWaves(0,toY(12),.5,2.5,t);
 const r=(calm()?0:sin(t*1.1)*.008+V.roll*.35)/(HW>225?1.7:1),bob=calm()?0:sin(t*1.500)*2*K;g.save();g.translate(CX,DY+40*K+bob);g.rotate(r);g.translate(-CX,-DY-40*K);
 if(V.sink&&W.ph==='done'){V.sinkK=min(1,(V.sinkK||0)+.02);g.translate(CX,DY);g.rotate(V.sinkK*.09);g.translate(-CX,-DY+V.sinkK*10*K)}else V.sinkK=0;
 g.drawImage(shipC,0,DY-(MH+8)*K,w,(MH+88)*K);sails(t);kite(t);propsBack();cast();propsFront();trophy(t);cat(t);gulls(t);g.restore();
 if(V.rockT){const p=1-V.rockT,x=w*1.15-p*w*1.4;at(x,toY(70+V.rockD*10),K*(V.rockD>0?1.05:.8),()=>{P('M-40,14L-30,-24L-8,-40L14,-28L34,14z','#8d8078',3,[34,12,-10,-24,.6]);L('M-6,-26l8,14l-6,12',2)})}
 rowWaves(1,toY(34),.9,3,t);dolphin(t);afloat(t);for(let i=0,y=toY(56);y<cT-6;i++,y+=24*K)rowWaves(2,y,1.35+i*.4,3,t+1+i);bossFront();
 const show=V.gone>0?V.goneO:W.ph==='order'||W.ph==='final'||W.ph==='haul'||W.ph==='song'&&W.o.length?W.o:null;if(W.ph==='song'&&W.s.you)sheet();if(show){const a=show.length>1&&show[0].by==='adm';[...show].reverse().forEach((o,i,q)=>banner(o,a?i:q.length-1-i,q.length))};
 if(V.feather>0){const o=V.o&&V.o[0];if(o){const s=spot(o);at(toX(s[0])+sin(V.feather*6)*12*K,toY(-104+(1.4-V.feather)*52),K*.95,()=>P('M-4,16Q-12,-6 6,-18Q14,0 -1,10z',GREEN,2.6),1,sin(V.feather*5)*.5)}}
 if(V.lineT>0&&V.line&&V.gone<.1){g.globalAlpha=min(1,V.lineT*3);g.font=`800 ${max(14,14*min(K,1.5))}px ${FONT}`;const z=max(14,14*min(K,1.5)),tw=g.measureText(V.line).width+18,x=clamp(toX(V.lineX),tw/2+6,w-tw/2-6),y=max(sTop+z,toY(V.lineY-20));g.fillStyle=CREAM;g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();g.rect(x-tw/2,y-z,tw,z*2);g.fill();g.stroke();txt(V.line,x,y+1,z,INK,'center',800);g.globalAlpha=1}
 g.restore();panel();head();sitter();arm();flying();found();
 if(asleep&&!card){at(w/2,toY(-160),K,()=>{P('M-104,-24H104V24H-104z',CREAM,3.4);txt(W.d.n,0,0,min(20,340/W.d.n.length*1.02))})}
 for(const b of V.bits)at(b.x,b.y,b.s/10,()=>P(STAR,b.c,2.5),1,b.a);for(const p of V.pop){g.globalAlpha=min(1,p.t*2);const z=p.k?26:20;g.font=`900 ${z}px ${FONT}`;g.lineWidth=6;g.strokeStyle=CREAM;g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';const y=p.y-(1-p.t)*30;g.strokeText(p.s,clamp(p.x,40,w-40),y);txt(p.s,clamp(p.x,40,w-40),y,z);g.globalAlpha=1}}
/* ---------- the endings. Every answer is one, keeping still too */
const ENDS={right:['You turned right.','There is a kitchen behind the light. Somebody kept the soup warm for forty years.','“You could have said,” says the captain. “I did,” says Mister Crumb.'],
 left:['You turned left.','The Edge of the World has a railing, a bench and a very good view.','“Well, that’s that,” says the captain. “Right?” says Mister Crumb. “Right,” she says.'],
 still:['You kept still.','So the ship went straight on, between the two of them, onto a small warm beach.','They stopped shouting. Somebody made a fire. Nobody gave an order until noon.'],
 bell:['You rang the bell.','Everybody woke up and voted. Even the duck. It was nine for the light, and one for lunch.','“That’s the first good order all day,” says the captain.'],
 rope:['You took down the sail.','The ship stood still. And then the light came to them, in a hundred little boats.','“You waited long enough,” says somebody with the captain’s nose.']};
function drawEnd(){const e=W.end,t=V.endT,T=TONE[6],hy=h*(w>h?.58:.52),k=min(w/390,h/(w>h?760:640))*1.05;g.drawImage(skyC,0,0,w,h);g.fillStyle=e==='left'?'rgba(230,170,90,.35)':'rgba(16,20,52,.5)';g.fillRect(0,0,w,h);const inK=clamp(t/1.4,0,1),E2=1-(1-inK)**3;
 const glow=(x,y,r)=>{const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'rgba(250,212,110,.85)');q.addColorStop(1,'rgba(250,212,110,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
 const sea=y=>{g.fillStyle=T.s;g.fillRect(0,y+30*K,w,h-y);for(let i=0,Y=y-8*K;Y<h;i++,Y+=24*K)rowWaves(i?2:1,Y,0,3,t+i*1.3)};
 const crew=(x,y,s,n=5)=>{const L=[...new Set([...M.sel,'nell','tibb','oskar','sir','ada'])].slice(0,n);L.forEach((id,i)=>at(x+i*36*s*k,y+(i%2)*7*k,s*k,()=>mate(id,{t:t+i,joy:e!=='still'&&sin(t*.8+i*2)>.4})))};
 g.save();g.translate(0,(1-E2)*40);
 if(e==='right'){glow(w*.5,hy-56*k,200*k);at(w/2,hy+40*k,k*1.25,()=>{P('M-210,60Q-190,-6 -90,-12H90Q190,-6 210,60z','#4d3a4a',3.2);P('M-74,-10V-92H74V-10z',CREAM,3.2,[-74,-10,20,-60,.45]);P('M-90,-88L0,-140L90,-88z',RED,3.2,[-90,-88,10,-116,.5]);P('M34,-114V-146H50V-104z','#8d8078',2.8);L(`M42,-150q${6+sin(t)*4},-12 0,-22q-8,-10 2,-20`,3,CREAM);P('M-60,-74H-14V-36H-60z','#f6cd60',3);L('M-37,-74V-36M-60,-55H-14',2.6);P('M12,-10V-70Q30,-82 48,-70V-10z','#f6cd60',3);at(-38,-36,.62,()=>pot(0,t))});sea(hy+78*k);crew(w/2-150*k,hy+60*k,.95,3);at(w/2+44*k,hy+52*k,k*1.05,()=>captain({t,flip:-1,dis:'nohat'}));at(w/2+122*k,hy+58*k,k*.95,()=>parrot({t,flip:-1,dis:'hat',crest:t%3<1.500}));}
 else if(e==='left'){const y=hy+52*k;g.fillStyle='#8a5638';g.fillRect(0,y,w,h-y);g.fillStyle=INK;g.fillRect(0,y-2,w,4);for(let x=10;x<w;x+=46*k)L2(x,y,x,y-46*k,6);L2(0,y-44*k,w,y-44*k,8);L2(0,y-24*k,w,y-24*k,5);for(let i=0;i<14;i++)at(w>h?(i*.618+.03)%1*w:(i*83+20)%w,sTop+((i*57)%130)*k,.5*k,()=>P(STAR,CREAM,2));at(w*.5,y+34*k,k*1.2,()=>{P('M-78,-26H78V-17H-78zM-78,-50H78V-41H-78z',WOOD,2.8);L('M-60,-50V6M60,-50V6',6);L('M-60,-50V6M60,-50V6',2.6,WOOD)});at(w*.5-30*k,y+22*k,k*1.05,()=>captain({t}));at(w*.5+42*k,y+22*k,k,()=>parrot({t,flip:-1}));at(w*.17,y+46*k,k,()=>{L('M0,0V-60',6);P('M-34,-88H34V-56H-34z',CREAM,3);txt('YOU ARE',0,-78,12);txt('HERE',0,-65,12)});at(w*.84,y+52*k,k,()=>mate('sir',{t},-1))}
 else if(e==='still'){sea(hy,'#1f3d63');g.fillStyle='#d9a56a';g.beginPath();g.ellipse(w/2,hy+104*k,min(w*.7+60,520*k),72*k,0,0,TAU);g.fill();g.lineWidth=3.4;g.strokeStyle=INK;g.stroke();glow(w/2,hy+60*k,150*k);at(w/2,hy+82*k,k*1.2,()=>{L('M-20,0L18,-8M-18,-8L20,0',7);L('M-20,0L18,-8M-18,-8L20,0',3,WOOD);const f=sin(t*9)*3;const q=new Path2D(`M-14,-6Q-18,-26 ${-4+f},-44Q0,-30 8,-34Q20,-18 12,-6z`);g.fillStyle=RED;g.fill(q);g.strokeStyle=INK;g.lineWidth=2.8;g.stroke(q);P('M-7,-6Q-8,-18 0,-26Q9,-16 6,-6z',MUST,2)});at(w/2-70*k,hy+86*k,k*1.05,()=>captain({t,dis:'nohat'}));at(w/2+70*k,hy+88*k,k,()=>parrot({t,flip:-1}));crew(w/2-66*k,hy+148*k,.9,5)}
 else if(e==='bell'){sea(hy+40*k,'#1f3d63');at(w/2,hy+44*k,k*1.2,()=>{P('M-160,0H160L136,60H-136z','#7c2f28',3.4,[0,60,0,6,.6]);P('M-158,4H158L155,16H-153z',MUST,2.6)});at(w/2-128*k,hy+42*k,k*1.05,()=>captain({t,talk:t%3<1}));crew(w/2-70*k,hy+40*k,.95,5);at(w/2+142*k,hy+42*k,k,()=>parrot({t,flip:-1,crest:1}));at(w/2,hy-110*k,k*2.2,()=>icon('bell'),1,sin(t*5)*.16);glow(w-30,hy+20*k,80*k)}
 else{sea(hy+20*k,'#1f3d63');const wide=w>h,N=wide?26:16;for(let i=0;i<N;i++){const d=wide?i*118/N:(i*43)%120,x=wide?(i*.618+.09)%1*(w-60)+30:((i*71+((i*i*13)%40))%(w+40))-20,y=hy+30*k+d*k,s=.5+d/260;glow(x,y-14*k*s,34*k*s*(1+.1*sin(t*3+i)));at(x,y,k*s,()=>tattoo('boat'))}at(w/2,hy+46*k,k,()=>{P('M-120,0H120L100,46H-100z','#7c2f28',3.4,[0,46,0,6,.6]);L('M0,0V-150',7);L('M0,0V-150',3,WOOD);P('M-50,-26H50V-12H-50z',CREAM,2.6)});at(w/2-70*k,hy+46*k,k,()=>captain({t}));at(w/2+72*k,hy+46*k,k,()=>parrot({t,flip:-1,crest:1}))}
 g.restore();
 const X=ENDS[e]||ENDS.still,y0=sT+66,bw=min(w-24,460*U),show=(s,z,y,at0,wt)=>{if(t<at0)return y;g.globalAlpha=clamp((t-at0)*2,0,1);g.font=`${wt} ${z}px ${FONT}`;const Ls=wrap(s,bw-28),H=Ls.length*z*1.25+16;g.fillStyle=CREAM;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.rect(CX-bw/2,y,bw,H);g.fill();g.stroke();Ls.forEach((l,i)=>txt(l,CX,y+8+z*.65+i*z*1.25,z,INK,'center',wt));g.globalAlpha=1;return y+H+8};
 let y=show(X[0],22*U,y0,.6,900);y=show(X[1],16*U,y,2,700);show(X[2],16*U,y,4.4,700);
 if(t>7){const q=.5+.5*sin(t*4),yy=min(cB-30,h-sB-80);g.globalAlpha=min(1,(t-7)*2);at(CX,yy,U,()=>{P('M-79,-29H79V29H-79z',CREAM,3);P('M-74,-24H74V24H-74z',RED,3.4);txt('Sail on',0,1,20,CREAM)});g.globalAlpha=1}}
function L2(a,b,c,d,wd){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=wd+3;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.strokeStyle=WOOD;g.lineWidth=wd-2;g.stroke()}
function wrap(s,mw){const o=[];let l='';for(const q of s.split(' ')){const n=l?l+' '+q:q;if(g.measureText(n).width>mw&&l){o.push(l);l=q}else l=n}o.push(l);return o}
function endTap(){if(V.endT<7){V.endT=max(V.endT,V.endT<2?2:V.endT<4.4?4.4:7);return}SND.tap();openHub('chart',true)}
/* ---------- cards: they always fit, nothing scrolls */
const el=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;for(const k of kids)if(k!=null)e.append(k);return e};
const btn=(cls,fn,...kids)=>{const b=el('button',cls,...kids);b.type='button';b.addEventListener('click',()=>{SND.tap();fn()});return b};
const pic=(W0,H0,fn)=>{const c=document.createElement('canvas'),r=2;c.width=W0*r;c.height=H0*r;c.style.width=W0+'px';c.style.height=H0+'px';const o=g;g=c.getContext('2d');g.scale(r,r);g.translate(W0/2,H0/2);fn();g=o;return c};
const inkTag=n=>el('span','ink',String(n)),goldTag=n=>el('span','gold',String(n)),rowOf=(M,i)=>M.ro.includes(i);
function layCard(){const c=$('card');if(c.hidden)return;const t=sT+58,b=h-sB-(FEED?6:50),H=c.offsetHeight,s=min(U,(b-t)/H);c.style.transform=`translateX(-50%) scale(${s})`;c.style.transformOrigin='50% 0';c.style.top=round(t+max(0,(b-t-H*s)/2))+'px'}
function show(kids,esc){card={esc};hush();$('veil').hidden=false;const c=$('card');c.replaceChildren(...kids.filter(Boolean));c.hidden=false;$('book').hidden=true;layCard()}
function shut(){clearTimeout(admT);$('card').style.visibility=$('veil').style.visibility='';card=null;$('card').hidden=true;$('veil').hidden=true;$('book').hidden=false;$('card').replaceChildren()}
const go=(mode,i,ro=0)=>{shut();setOff(mode,i,false,ro);audio()};
/* after a watch */
function openResult(){const R=W.res,w0=W,i=W.i,kids=[],story=W.mode==='w';V.sink=0;save();
 if(story&&R.won){kids.push(el('h2','',W.d.n),pic(150,46,()=>swallowsRow(R.sw,W.rough)));kids.push(el('p','',R.mine===0&&R.theirs===0?'Not one mistake. The parrot wants a word.':R.mine===0?'No mistake of yours.':R.mine===1?'1 mistake, and it is still on deck.':`${R.mine} mistakes, and all of them on deck.`))}
 else if(story){kids.push(el('h2','','We have stopped, rather suddenly'),pic(120,58,()=>at(0,20,1.2,PROP.bump)));kids.push(el('p','',W.max<14?'Nothing is lost. The crew ties on another heart, and the orders wait a little longer.':'Nothing is lost. The orders wait a little longer.'))}
 else{kids.push(el('h2','',W.d.n),el('p','',R.best?`${R.n} right. Your best yet!`:`${R.n} right. Your best is ${M[W.mode]||R.n}.`));if(W.mode==='own'){kids.pop();kids.push(el('p','',`${W.n} of ${W.d.n2} right, ${R.mine} mistake${R.mine===1?'':'s'}.`),el('p','s','Now hand it to somebody else.'))}}
 if(R.ro)kids.push(el('p','',`Golden swallows: ${M.ro.length}`));if(R.ink||R.gold)kids.push(el('p','',...(R.ink?['Ink ',inkTag('+'+R.ink)]:[]),R.ink&&R.gold?'   ':'',...(R.gold?['Gold ',goldTag('+'+R.gold)]:[])));
 if(w0.got.length&&!R.join&&!(R.note>=0))kids.push(el('div','row',...w0.got.slice(-3).map(id=>pic(58,54,()=>at(0,24,.9,FIND[id])))));
 if(R.join){const c=MATE[R.join];kids.push(el('div','row',pic(64,72,()=>at(0,32,1,()=>mate(c.id,{t:0,sal:1}))),el('div','say',el('b','',c.n+' comes aboard'),c.good)))}
 if(R.note>=0)kids.push(el('div','it say',el('b','','A bottle'),NOTES[R.note]));if(R.gift)kids.push(el('div','row',pic(52,46,()=>tattoo(R.gift)),el('div','say',el('b','','A bottle'),`With a drawing in it: ${TAT[R.gift].n}. It is on your arm now.`)));if(R.drops)kids.push(el('div','it say',el('b','','A bottle'),'Full of ink. 2 drops.'));
 const cheap=TATS.some(t=>!has(M,t.id)&&t.$<=M.ink)&&story,rich=M.at>1&&SHIP.some(t=>canBuy(M,t));
 kids.push(el('div','row',btn('go soft',()=>openHub(rich?'ship':cheap?'arm':'chart'),rich?'Your ship':cheap?'Your arm':'Chart'),btn('go',()=>story?go('w',R.won?(w0.rough?min(M.at,LAST):min(LAST,i===M.at-1?M.at:i+1)):i,R.won?0:w0.rough):go(w0.mode),story&&R.won?'Next watch':'Again')));show(kids)}
let hub={t:'chart',sea:0,sel:0,arm:0,pick:'',log:0,own:0};
function openHub(t,fresh0){hub.t=t||hub.t;if(fresh0||t){hub.sel=min(M.at,LAST);hub.sea=WATCHES[hub.sel].s;hub.own=0}drawHub()}
const back=()=>{shut();if(!W||W.ph==='done'||W.ph==='end')setOff('w',min(M.at,LAST),true);else asleep=true};
const turn=(a,n,f)=>el('div','row',btn('go soft sm',()=>{f(-1);drawHub()},'‹'),el('div','say',a),btn('go soft sm',()=>{f(1);drawHub()},'›'));
function drawHub(){const K0=[],tab=(id,lab,fn)=>{const b=btn('tab'+(hub.t===id?' on':''),()=>{hub.t=id;hub.own=0;hub.pick='';drawHub()},pic(34,34,fn));b.setAttribute('aria-label',lab);return b};
 K0.push(el('div','tabs six',tab('chart','Chart',()=>{P('M-15,-10L-5,-13L5,-10L15,-13V10L5,13L-5,10L-15,13z',MUST,2.2);L('M-5,-13V10M5,-10V13',1.8);L('M-11,5Q-7,-2 -1,3T10,-4',2,RED)}),tab('crew','Crew',()=>at(0,30,.75,()=>mate('nell',{t:0}))),tab('arm','Tattoos',()=>at(0,0,.85,()=>tattoo('rose'))),tab('ship','Ship',()=>at(0,2,.85,()=>tattoo('boat'))),tab('log','Log',()=>at(0,8,.8,()=>pot(1,0))),tab('more','More ways to play',()=>P(STAR,MUST,2.4))));
 ({chart:hubChart,crew:hubCrew,arm:hubArm,ship:hubShip,log:hubLog,more:hubMore})[hub.t](K0);show(K0,back)}
function hubChart(K0){const s=hub.sea,open=WATCHES[min(M.at,LAST)].s;K0.push(turn(el('b','',s<=open?SEAS[s].n:'Farther on'),0,d=>{hub.sea=(s+d+7)%7;const f=WATCHES.findIndex(q=>q.s===hub.sea);hub.sel=min(M.at,LAST)>=f?clamp(min(M.at,LAST),f,f+WATCHES.filter(q=>q.s===hub.sea).length-1):-1}));
 const grid=el('div','g g5');WATCHES.forEach((q,i)=>{if(q.s!==s)return;const can=i<=M.at,b=btn('it'+(hub.sel===i?' on':'')+(can?'':' no'),()=>{if(can){hub.sel=i;drawHub()}},pic(48,40,()=>{if(q.b)at(0,-6,.9,()=>P(STAR,MUST,2.4));txt(String(i+1),0,-5,q.b?14:21);for(let k=0;k<3;k++)at(-13+k*13,13,.32,()=>swallow(can&&k<(M.sw[i]||0)?rowOf(M,i)?MUST:BLUE:GREY))}));b.setAttribute('aria-label','Watch '+(i+1));grid.append(b)});K0.push(grid);
 const q=WATCHES[hub.sel];K0.push(el('div','say',el('b','',q?q.n:'Nobody has been here yet'),q?M.sw[hub.sel]===3&&!rowOf(M,hub.sel)?'No mistakes! Now try it rough, for twice the gold.':(q.b?'A large one. ':'')+SEAS[s].t:'The chart is blank, apart from a small light.'));
 K0.push(el('div','row',btn('go soft',back,'Back'),q&&M.sw[hub.sel]===3?btn('go soft',()=>go('w',hub.sel,1),'Rough'):null,q?btn('go',()=>go('w',hub.sel),M.sw[hub.sel]?'Again':'Set sail'):null))}
function hubCrew(K0){const on=aboard(M),p=MATE[hub.pick]||MATE[M.sel[0]]||CREW[0];K0.push(el('div','say',el('b','','Who is on watch with you?'),`${M.sel.length} of 3. They help, and they fall for things.`));const grid=el('div','g g5');CREW.forEach(c=>{const h0=on.includes(c);const b=btn('it'+(M.sel.includes(c.id)?' on':'')+(h0?'':' no'),()=>{hub.pick=c.id;if(h0){if(M.sel.includes(c.id))M.sel=M.sel.filter(q=>q!==c.id);else{if(M.sel.length>2)M.sel.shift();M.sel.push(c.id)}save();again=true}drawHub()},pic(54,58,()=>at(0,26,c.id==='oskar'||c.id==='marrow'?.76:.84,()=>mate(c.id,{t:0}))));b.setAttribute('aria-label',h0?c.n:'Somebody not aboard yet');grid.append(b)});K0.push(grid);
 const h1=on.includes(p);K0.push(el('div','say',el('b','',h1?p.n:'Not aboard yet'),h1?p.bad+' '+p.good:`Comes after watch ${p.h}.`),el('div','row',btn('go',crewBack,'Back to the ropes')))}
let again=false;
function crewBack(){if(again&&W&&W.ph!=='done'&&W.ph!=='end'){again=false;const m=W.mode,i=W.i,ro=W.rough;shut();setOff(m,i,true,ro)}else back()}
function hubArm(K0){const pg=hub.arm,p=TAT[hub.pick];K0.push(turn(el('b','','Your arm ',inkTag(M.ink)),0,d=>{hub.arm=(pg+d+3)%3;hub.pick=''}));const grid=el('div','g g4');TATS.slice(pg*8,pg*8+8).forEach(t=>{const o=has(M,t.id);const b=btn('it'+(o?'':' no')+(hub.pick===t.id?' on':''),()=>{hub.pick=t.id;drawHub()},pic(56,46,()=>tattoo(t.id)),o?'inked':inkTag(t.$));b.setAttribute('aria-label',t.n);grid.append(b)});K0.push(grid);
 K0.push(el('div','say',el('b','',p?p.n:`${M.tat.length} of ${TATS.length} inked`),p?(p.t||'It is only beautiful.'):'Ink comes from swallows and bottles.'));const can=p&&!has(M,p.id);K0.push(el('div','row',btn('go soft',back,'Back'),(()=>{const b=btn('go',()=>{if(ink(M,p.id)){SND.win();save();drawHub()}},can?'Ink it':p?'Yours':'Pick one');b.disabled=!can||M.ink<p.$;return b})()))}
/* the ship: what gold buys. Everything can be put up and taken down again */
const CATFACE=()=>{P('M-12,-8L-12,-22L-4,-16H6L14,-22V-8Q13,8 1,8Q-11,8 -12,-8z','#e07b2f',2.5);P(O(-4,-6,3)+O(6,-6,3),CREAM,1.4);P(O(-3.500,-6,1.4)+O(6.500,-6,1.4),INK,0);P('M0,-1h4l-2,3z',RED,1.2);L('M-10,0l-9,-2M-10,3l-9,2M12,0l9,-2M12,3l9,2',1.5)};
function shipPic(t){if(t.k==='sail'){g.save();const q=new Path2D('M-22,-17H22Q27,0 21,17Q0,11 -21,17Q-17,0 -22,-17z');g.fillStyle=CREAM;g.fill(q);g.clip(q);g.scale(.5,.5);SAILS[t.id](0,-34,44,66);g.restore();g.lineWidth=2.6;g.strokeStyle=INK;g.stroke(q);return}
 if(t.k==='hull'){P('M-25,-8H25Q24,8 14,14H-17Q-25,8 -25,-8z',HULL[t.id][0],2.6);P('M-25,-8H25L23,-1H-24z',HULL[t.id][1],2.2);for(const x of[-12,0,12])P(O(x,6,2.8),CREAM,1.5);return}
 if(t.k==='fig'){at(t.id==='goose'?-13:-4,t.id==='crumb'?16:t.id==='goose'?4:2,t.id==='mercat'?.8:.95,FIGS[t.id]);return}
 ({flags:()=>{L('M-25,-8Q0,8 25,-8',1.8);[-16,-5,6,17].forEach((x,i)=>P(`M${x-6},${-4+(i%3?4:0)}h11l-5.500,13z`,[RED,MUST,GREEN,BLUE][i],1.8))},net:()=>{P('M-16,-14Q0,-6 16,-14Q20,8 0,15Q-20,8 -16,-14z','#fff7e6',2.2);L('M-15,-6L10,11M-9,-11L16,3M15,-6L-10,11M9,-11L-16,3',1.5)},plants:()=>{for(let i=-2;i<3;i++){L(`M${i*8},8v-10`,2,GREEN);P(O(i*8,-6-(i&1)*3,5),[RED,MUST,'#f6d9dc'][(i+2)%3],1.8)}P('M-22,6H22L18,16H-18z',WOOD,2.4)},kitten:()=>at(0,4,.66,()=>CATFACE()),cat:()=>CATFACE(),winch:()=>{P('M-14,16L-7,-6H7L14,16z',WOOD,2.4);P(O(0,-4,9),MUST,2.4);L('M0,-4L15,-14',5);L('M0,-4L15,-14',2,WOOD)},lamps:()=>at(0,12,1.25,()=>{L('M0,-24V-16',2.2);P('M-6,-16H6L8,0H-8z','#f6cd60',2.2);P('M-5,-16L0,-21L5,-16zM-9,0H9V3H-9z',RED,1.8)}),tin:()=>{P('M-16,16V-6H16V16z',BLUE,2.5);P('M-18,-6H18V-12H-18z',CREAM,2.3);at(0,5,.8,()=>cracker(1))},kite:()=>at(0,-2,.72,()=>{P('M0,-24L17,-4L0,22L-17,-4z',RED,3);P('M0,-24L17,-4H0zM0,22L-17,-4H0z',MUST,2.4)},1,.3),dolphin:()=>at(2,3,.62,()=>{P('M-30,4Q-40,-4 -42,2Q-38,6 -42,13Q-34,13 -28,8Q-4,22 20,8Q34,6 36,2Q30,-1 24,-3Q14,-17 -6,-13Q-22,-9 -30,4z','#5b93a8',3.2);P('M-4,-13Q-6,-25 -16,-25Q-12,-16 -14,-10z','#5b93a8',3);P(O(19,-3,2.4),INK,0)},1,-.2),scope:()=>at(0,8,1.1,()=>{L('M0,-10L-8,8M0,-10L8,8',3.4);at(0,-12,1,()=>P('M-16,-4H4V4H-16zM4,-6H20V6H4z',MUST,2.2),1,-.4)}),tree:()=>at(0,17,.85,()=>{P('M-9,-12H9L7,0H-7z',RED,2.4);L('M0,-12V-20',4.4);P(O(0,-30,14,12),GREEN,2.6);for(const[x,y]of[[-7,-32],[4,-36],[7,-26]])P(O(x,y,3.2),'#f4d04a',1.5)})})[t.id]()}
/* the card steps aside for a moment */
let admT=0;function admire(n){const c=$('card'),v=$('veil');c.style.visibility=v.style.visibility='hidden';say(n,'',1.7);bits(CX,toY(-90),30,[MUST,RED,CREAM],6);clearTimeout(admT);admT=setTimeout(()=>{c.style.visibility=v.style.visibility='';if(card&&hub.t==='ship')drawHub()},1700)}
function hubShip(K0){const pg=hub.ship||0,N=ceil(SHIP.length/8),p=SH[hub.pick],own=p&&M.ship.includes(p.id),on=p&&M.up.includes(p.id);K0.push(turn(el('b','','Your ship ',goldTag(M.gold)),0,d=>{hub.ship=(pg+d+N)%N;hub.pick=''}));const grid=el('div','g g4');
 SHIP.slice(pg*8,pg*8+8).forEach(t=>{const o=M.ship.includes(t.id),b=btn('it'+(o?'':' no')+(hub.pick===t.id?' on':''),()=>{hub.pick=t.id;drawHub()},pic(56,46,()=>shipPic(t)),o?M.up.includes(t.id)?'on board':'stowed':t.ro?`${min(M.ro.length,t.ro)} of ${t.ro}`:goldTag(t.$));b.setAttribute('aria-label',t.n);grid.append(b)});K0.push(grid);
 K0.push(el('div','say',el('b','',p?p.n:`${M.ship.length} of ${SHIP.length} on board`),p?p.ro?`For ${p.ro} golden swallows. Sail the rough watches.`:p.t||'It is only beautiful.':'Gold drifts by, sits in gulls, and comes with a full sail.'));
 const b=btn('go',()=>{if(own)rig(M,p.id);else if(buy(M,p.id)){SND.win();save();bake(W.d.s);admire(p.n);return}else return;save();bake(W.d.s);drawHub()},!p?'Pick one':own?on?'Take it down':'Put it up':p.ro&&!canBuy(M,p)?'Not yet':'Buy it');b.disabled=!p||!own&&!canBuy(M,p);K0.push(el('div','row',btn('go soft',back,'Back'),b))}
function hubLog(K0){const p=MIS[hub.pick];if(hub.log===2){const q=DP[hub.pick];K0.push(el('div','say',el('b','',`From the deep: ${M.deep.length} of ${DEEP.length}`),q?M.deep.includes(q.id)?q.n:'Still down there.':M.deep.length?'Tap one to hang it from the yard.':'Heavy things, pulled up on the rope.'));const grid=el('div','g g4');DEEP.forEach(m=>{const o=M.deep.includes(m.id),b=btn('it'+(o?'':' no')+(M.hang===m.id?' on':''),()=>{hub.pick=m.id;if(o){M.hang=M.hang===m.id?'':m.id;save()}drawHub()},pic(60,44,()=>o?at(0,20,.78,FIND[m.id]):txt('?',0,0,22)));b.setAttribute('aria-label',o?m.n:'Still down there');grid.append(b)});K0.push(grid)}
 else if(hub.log){const n=hub.note||0;K0.push(turn(el('b','',M.notes?`Bottle ${n+1} of ${NOTES.length}`:'No bottles yet'),0,d=>{hub.note=M.notes?(n+d+M.notes)%M.notes:0}),el('div','it say',M.notes?NOTES[n]:'They wash up after a watch, every second one at the latest.'));if(M.ends.length)K0.push(el('p','',`Endings: ${M.ends.length} of 5`))}
 else{K0.push(el('div','say',el('b','',`Things that went wrong: ${M.mis.length} of ${MISHAPS.length}`),p?M.mis.includes(p.id)?p.n:'Not yet. Keep at it.':'Every mistake is worth a drawing.'));const grid=el('div','g g5');MISHAPS.forEach(m=>{const o=M.mis.includes(m.id),b=btn('it'+(o?'':' no')+(hub.pick===m.id?' on':''),()=>{hub.pick=m.id;drawHub()},pic(50,42,()=>{if(!o){txt('?',0,0,24);return}if(m.id==='anchor')at(0,17,.72,()=>pot(1,0));else if(m.id==='hat')at(0,8,.85,()=>hat(''));else if(m.id==='web'){at(0,0,.7,()=>{wheel(24,0);PROP.web()})}else at(0,m.id==='johns'?0:15,m.id==='mop'||m.id==='johns'?.7:.85,PROP[m.id])}));b.setAttribute('aria-label',o?m.n:'Not seen yet');grid.append(b)});K0.push(grid)}
 K0.push(el('div','row',btn('go soft',()=>{hub.log=((hub.log||0)+1)%3;hub.pick='';drawHub()},['Bottles','The deep','Mishaps'][hub.log||0]),btn('go',back,'Back')))}
function hubMore(K0){if(hub.own){const k=M.mk,opt=(L,get,set)=>{const r=el('div','row');L.forEach(([v,n])=>r.append(btn('it'+(get()===v?' on':''),()=>{set(v);save();drawHub()},n)));[...r.children].forEach(b=>{b.style.flex='1';b.style.fontSize='14px'});return r},can=[['g','Gull'],['m','Other way'],['s','Sash']];
   K0.push(el('div','say',el('b','','Make a watch for somebody'),'Pick, then hand it over.'),opt([[0,'Slow'],[1,'Brisk'],[2,'Mean']],()=>k.sp,v=>k.sp=v),opt([[0,'Plain'],[1,'Hats'],[2,'Hiding']],()=>k.p,v=>k.p=v));const r=el('div','row');can.forEach(([v,n])=>r.append(Object.assign(btn('it'+(k.r.includes(v)?' on':''),()=>{let q=k.r.includes(v)?k.r.replace(v,''):k.r+v;if(q.includes('m')&&q.includes('s'))q=q.replace(v==='m'?'s':'m','');k.r=q==='mg'?'gm':q==='gs'?'sg':q;save();drawHub()},n))));[...r.children].forEach(b=>{b.style.flex='1';b.style.fontSize='14px'});K0.push(r,el('div','row',btn('go soft',()=>{hub.own=0;drawHub()},'Back'),btn('go',()=>go('own'),'Hand it over')));return}
 const m=(n,t,at0,fn,s)=>{const can=M.at>=at0,b=btn('it'+(can?'':' no'),()=>{if(can)fn()},el('div','say',el('b','',n),can?t:`After watch ${at0}.`));b.style.width='100%';b.style.marginBottom='7px';return b};
 K0.push(m('One Breath',`One mistake ends it. Best: ${M.breath}`,6,()=>go('breath')),m('Your Own Watch','Make up the rules for somebody else.',15,()=>{hub.own=1;drawHub()}),m('Open Water',`New rules every 20 orders. Best: ${M.open}`,LAST+1,()=>go('open')),el('div','row',btn('go',back,'Back')))}
$('book').addEventListener('click',()=>{if(card)return;audio();SND.tap();if(W&&W.ph==='end'){openHub('chart',true);return}drop();openHub('chart',true)});
$('snd').addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('parrot-said-so-mute',muted?'1':'0')}catch(_){}drawMute();if(muted){if(AC)AC.suspend().catch(()=>{})}else{audio();if(AC)AC.resume().catch(()=>{});SND.tap()}});
/* ---------- the loop. After being away nothing moves until they touch it */
let raf=0,last=0,acc=0,bad=0;
function frame(n){raf=requestAnimationFrame(frame);let d=min(.05,(n-last)/1000||0);last=n;if(d>.028){if(++bad>100&&quality>1){quality=quality>1.5?1.5:1;bad=0;size()}}else if(bad>0)bad-=.5;acc+=d;let k=0;while(acc>=DT&&k<4){acc-=DT;k++;once()}if(k===4)acc=0;view()}
function pause(){if(stopped)return;drop();KB={};if(W&&W.ph!=='done'&&W.ph!=='end')asleep=true;save();stopped=true;cancelAnimationFrame(raf);if(AC)AC.suspend().catch(()=>{})}
function resume(){if(!stopped)return;stopped=false;last=performance.now();acc=0;if(AC&&!muted)AC.resume().catch(()=>{});raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',save);window.addEventListener('resize',()=>{size();view()});
function begin(){M=load();size();drawMute();setOff('w',min(M.at,LAST),M.at>0);raf=requestAnimationFrame(frame)}
begin();

/* own.js */
// The Parrot Said So: what the feed needs to know (see shared/page.js).
/* before the first press: somebody with a good ear is on watch. Hers are done, his are left alone, a mate who falls for it is steadied, and gulls,
   something heavy and a song come early. i: the watch, p: how he is dressed, e: what comes, and after how many orders */
let kept=null,turnOf=0,rested=0;
const ROTA=[{i:4,p:['','hat','hat'],e:['raid','haul','song'],sel:['nell','tibb','oskar']},{i:9,e:['haul','song','raid'],sel:['nell','fenna','pim']},{i:22,p:['hat','sail','barrel'],e:['song','raid','haul'],sel:['marrow','oskar','sir']},{i:19,e:['haul','raid','song'],sel:['ludo','nell','ada']},{i:27,e:['raid','song','haul'],sel:['tibb','sir','nell']}];
const SHOWN=[['swallow','bell'],['mermaid','rose'],['anchor','heart'],['moon','fish'],['eye','snake']];
const nextWatch=()=>{const R=ROTA[turnOf%ROTA.length];if(card)shut();TC=null;KB={};M.sel=R.sel;M.tat=['star',...SHOWN[turnOf%5]];M.hang=turnOf?DEEP[turnOf*3%16].id:'';
 if(turnOf)M.up=[['stripes','flags','cat'],['roses','navy','lamps','kite'],['night','black','goose','dolphin'],['patch','pink','plants','cat'],['stripes','green','lamps']][turnOf%5];
 if(turnOf)bakedSea=-1;setOff('w',R.i,false);hush();W.d={...W.d,q:.5,y:0,...R.p?{p:R.p}:{}};W.script=[];W.k=W.d.n2-17;W.row=turnOf?4:7;W.hearts=W.max;W.t=.25;W.evs=R.e.map((h,n)=>[W.k+3+n*5,h]);W.floT=2.5;rested=V.t;turnOf++};
const grab=(k,x,y)=>{TC={pid:-7,x,y,dx:0,at:performance.now(),k,n0:0,show:1}};
/* what the hand does now, held or slid like a real one */
const reachFor=a=>{const k=cellOf(a),x=cellX(k),y=cellY();if(k==='bell')V.bellV=9;grab(k,k==='wheel'?CX-(a==='left'?-1:1)*R3()*.35:x,y);TC.a=a};
const DEMO={
 start(){kept=M;M=Object.assign(fresh(77),{at:34,tut:1023,sw:Array(34).fill(2),gold:20,ship:SHIP.map(t=>t.id),met:CREW.map(c=>c.id),seed:(Math.random()*1e9)|0});turnOf=0;nextWatch()},
 step(){if(!W||card||W.ph==='end'||W.ph==='done'&&V.done<.3){nextWatch();return}if(W.ph==='done')return;if(asleep)awake();V.idle=0;const free=!TC&&V.t-rested>.28,done=()=>{rested=V.t};
  for(const[i,m]of W.mates.entries())if(m.r>.75||m.nap>.9){steady(W,i);events();break}
  if(W.flo&&W.flo.k!=='crab'&&W.flo.t>1.7){take(W);events()}
  if(TC){const q=TC;q.n0++;
   if(q.k==='bell'){if(q.n0>3){TC=null;W.hold=0;hand('bell');done()}}
   else if(q.k==='wheel'){q.dx+=(q.a==='left'?-1:1)*12;if(q.n0>3){TC=null;hand(q.a);done()}}
   else if(q.k==='rope'){if(W.ph==='haul'?!W.h.ok||W.h.nx<.14||q.used:q.used||q.n0>30||W.ph==='raid'){TC=null;W.hold=0;done()}}
   else TC=null;return}
  if(!free)return;
  if(W.ph==='haul'){if(W.h.ok&&W.h.nx>.3)reachFor('rope')}
  else if(W.ph==='raid'){const i=W.r.L.findIndex(q=>q.on&&q.k!=='duck'&&W.r.t>q.at+.5);if(i>=0){shoo(W,i);events();done()}}
  else if(W.ph==='song'){if(W.s.you)reachFor(W.s.need[W.s.j])}
  else if(W.ph==='order'){const t=W.win-W.left;if(W.good&&(W.wait||t>.6)){if(W.sit&&W.sit===cellOf(W.good)){hand(W.good);done()}else reachFor(W.good)}
   else if(!W.good&&W.crk&&W.o.length<2&&W.o[0].by==='par'&&t>.8&&W.row%3===0){feed(W,'par');events();done()}}},
 /* somebody new is on her first watch, on the same water, and the first order waits for them. Anybody else is where they were, as when the game opens */
 end(){if(!kept)return;M=kept;kept=null;TC=null;KB={};if(card)shut();hush();V.last='';V.press=V.rope=V.calm=V.joy=V.gone=V.lineT=V.feather=V.hop=V.crossT=V.shake=V.roll=V.rollV=V.sink=0;if(turnOf>1)bakedSea=-1;const at=min(M.at,LAST);W=null;setOff('w',at,M.at>0)}
};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // only taps, holds and slides sideways: a flick anywhere changes games at any moment
 rest:()=>card?48:0,
 tell:()=>`Watch ${W.i+1} of 34, "${W.d.n}"${W.rough?', the rough one':''}, order ${W.k}, ${W.hearts} half hearts left, ${W.mine} mistakes. ${M.gold} gold, ${M.ship.length} things on the ship, ${M.deep.length} of 16 pulled up from the deep. ${{haul:'Something heavy is on the rope.',raid:'Gulls are after the soup.',song:'They are singing a song back.',end:'They are at the ending.'}[W.ph]||(card?'A card is open.':'')}`,
 show:DEMO
});

})();
