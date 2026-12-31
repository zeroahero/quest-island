/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page in here: this part runs alone in Node.
   A patient is a row of places. An illness sits in one place and gives it up to three signs: what you hear (0), how it knocks (1), how warm it is (2).
   Wind carries sound, roots carry the knock, water carries warmth, always one way. So the place that complains is seldom the place that is ill. */
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// sound: g gurgle, r rasp, h hic, q hush, m hum. knock: o hollow, r rattle. warmth: c cold, h hot. '' is healthy
const ILL={
 frog:{s:['g','r',''],n:'had a frog in it'},chill:{s:['','','c'],n:'had caught a chill'},tickle:{s:['r','',''],n:'had a tickle in its throat'},fever:{s:['','','h'],n:'was in a temper'},
 belly:{s:['g','','h'],n:'had eaten a thunderstorm'},snore:{s:['r','o',''],n:'was asleep and snoring'},empty:{s:['','o',''],n:'missed somebody'},loose:{s:['','r',''],n:'had a wobbly bit'},
 hic:{s:['h','','h'],n:'had the hiccups'},shy:{s:['q','','c'],n:'had stage fright'},tune:{s:['m','',''],n:'had a tune stuck in its head'},sulk:{s:['m','o','c'],n:'was sulking'}
};
// what is in the bag: one thing for each illness. g: how it is given
const CURE={
 frog:{n:'Little net',g:'tap',k:3},chill:{n:'Hot tea',g:'hold'},tickle:{n:'Honey',g:'hold'},fever:{n:'Paper fan',g:'rub'},belly:{n:'Peppermint',g:'tap',k:2},snore:{n:'Pillow',g:'tap',k:3},
 empty:{n:'Soup',g:'hold'},loose:{n:'Good string',g:'rub'},hic:{n:'Scary mask',g:'hold'},shy:{n:'Applause',g:'tap',k:6},tune:{n:'Small bell',g:'tap',k:3},sulk:{n:'Feather',g:'rub'},hello:{n:'A polite hello',g:'tap',k:2}
};
const NEW=[['frog','chill','tickle','fever','belly'],['snore','empty','loose','hic'],['shy','tune'],['sulk'],[],[],[]];
const known=v=>NEW.slice(0,v+1).flat();

// signs of every place at one time of day. night turns the winds that turn
const signs=(C,ill,night)=>{const T=[];for(let i=0;i<C.n;i++)T.push(['','','']);
 for(let c=0;c<3;c++){if(!C.ch[c])continue;const from=Array(C.n).fill(-1);for(const l of C.links)if(l.c===c){const r=l.turn&&night;from[r?l.a:l.b]=r?l.b:l.a}
  const get=(i,d)=>{if(i===C.imp||d>C.n)return'';for(const q of ill)if(q.p===i&&ILL[q.id].s[c])return ILL[q.id].s[c];return from[i]<0?'':get(from[i],d+1)};
  for(let i=0;i<C.n;i++)T[i][c]=get(i,0)}
 for(const[a,b]of C.echo){const q=T[a][0];T[a][0]=T[b][0];T[b][0]=q}
 return T};
const times=C=>C.turn?[0,1]:[0];
const print=(C,ill)=>times(C).map(t=>signs(C,ill,t).map((r,i)=>C.veil.includes(i)?'?':r.join(',')).join('|')).join('/');
// everything that could be wrong with this patient, as far as the bag goes
const guesses=C=>{const one=[],out=[];for(let p=0;p<C.n;p++)for(const id of C.bag)if(id!=='hello')one.push({p,id});
 if(C.two){for(let i=0;i<one.length;i++)for(let j=i+1;j<one.length;j++)if(one[i].p!==one[j].p)out.push({ill:[one[i],one[j]],imp:-1})}
 else if(C.imp>=0){for(const q of one)for(let p=0;p<C.n;p++)if(p!==q.p)out.push({ill:[q],imp:p})}
 else for(const q of one)out.push({ill:[q],imp:-1});return out};
const fits=C=>{const want=print(C,C.ill);return guesses(C).filter(h=>print({...C,imp:h.imp},h.ill)===want)};
const same=(row,id,ch)=>ILL[id].s.every((s,c)=>!ch[c]||s===row[c]);
// places that look exactly like an illness they don't have
const leads=C=>{let k=0;const T=signs(C,C.ill,0);T.forEach((r,i)=>{if(!C.veil.includes(i)&&r.join('')&&!C.ill.some(q=>q.p===i)&&C.bag.some(id=>id!=='hello'&&same(r,id,C.ch)))k++});return k};
// how the trouble travels from an ill place to the one that complains
const way=(C,from,to)=>{const T=signs(C,C.ill,0),Tn=C.turn?signs(C,C.ill,1):T,q=[[from,[]]],been=new Set([from]);while(q.length){const[i,path]=q.shift();if(i===to)return path;for(const l of C.links){if(l.a===i&&!been.has(l.b)&&l.b!==C.imp&&(T[i][l.c]||C.echo.length)&&ILL_at(C,from,l.c)){been.add(l.b);q.push([l.b,[...path,l]])}}}return null};
const ILL_at=(C,p,c)=>{const q=C.ill.find(q=>q.p===p);return q&&ILL[q.id].s[c]};

const shuffle=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// makes a patient that has exactly one explanation. o: n places, l [winds, roots, streams], bag, hop (how far the trouble travels), veil, echo, imp, turn, two, lead (false leads)
const make=(o,seed)=>search(o,seed,20000)||search({...o,lead:0},seed,20000)||search({...o,lead:0,hop:Math.min(1,o.hop||0),slack:(o.slack||0)+1},seed,20000)||search({n:4,v:o.v,l:[1,1,1],bag:4},seed,20000);
const search=(o,seed,tries)=>{for(let k=0;k<tries;k++){const R=rng(seed*7907+k*31),pick=a=>a[Math.floor(R()*a.length)],n=o.n,C={n,ch:o.ch||[1,1,1],links:[],echo:[],veil:[],imp:-1,turn:!!o.turn,two:!!o.two,bag:[],ill:[],me:Math.floor(R()*n)},all=known(o.v);
  // links between near places, at most one arriving in each place for each kind
  for(let c=0;c<3;c++)for(let j=0;j<(o.l||[0,0,0])[c];j++){const a=Math.floor(R()*n),d=c===2||R()<.7?1:2,b=a+(R()<.5?-d:d);if(b<0||b>=n||C.links.some(l=>l.c===c&&(l.b===b||(l.a===b&&l.b===a)||(o.turn&&l.a===a))))continue;C.links.push({c,a,b,turn:c===0&&!!o.turn})}
  if(C.links.length<(o.l||[0,0,0]).reduce((a,b)=>a+b)-(o.slack||0))continue;
  const loop=c=>{for(let s=0;s<n;s++){let i=s;for(let d=0;d<=n;d++){const l=C.links.find(l=>l.c===c&&l.b===i);if(!l)break;i=l.a;if(i===s)return true}}return false};if(loop(0)||loop(1)||loop(2))continue;
  const useful=all.filter(id=>ILL[id].s.some((s,c)=>s&&C.ch[c])&&!(o.not||[]).includes(id));C.bag=shuffle(useful.slice(),R).slice(0,o.bag);
  for(const id of o.must||[])if(!C.bag.includes(id))C.bag[Math.floor(R()*C.bag.length)]=id;
  const id=o.must?o.must[0]:pick(C.bag);C.ill=[{p:Math.floor(R()*n),id}];
  if(o.two){const q={p:Math.floor(R()*n),id:pick(C.bag)};if(q.p===C.ill[0].p||q.id===id)continue;C.ill.push(q)}
  if(o.echo){const a=Math.floor(R()*(n-1)),b=Math.min(n-1,a+1+Math.floor(R()*2));C.echo=[[a,b]]}
  if(o.imp){C.imp=Math.floor(R()*n);if(C.ill.some(q=>q.p===C.imp))continue}
  if(o.veil){while(C.veil.length<o.veil){const p=C.veil.length?Math.floor(R()*n):R()<.75?C.ill[0].p:Math.floor(R()*n);if(!C.veil.includes(p))C.veil.push(p)}}
  if(C.veil.includes(C.me)||C.me===C.imp)continue;
  const T=signs(C,C.ill,0);if(!T[C.me].join(''))continue;
  if(o.echo){const[a,b]=C.echo[0];if(T[a][0]===T[b][0])continue}
  const w=C.ill.map(q=>way(C,q.p,C.me)).filter(Boolean).sort((a,b)=>b.length-a.length)[0];if(!w||w.length<(o.hop||0))continue;
  if(o.imp&&o.imp>0){const l=C.links.find(l=>l.b===C.imp&&T[l.a][l.c]);if(!l)continue}
  if(o.turn&&print(C,C.ill).split('/')[0]===print(C,C.ill).split('/')[1])continue;
  // two cards never look alike here
  const face=C.bag.map(id=>ILL[id].s.map((s,c)=>C.ch[c]?s:'').join());if(new Set(face).size<face.length)continue;
  if(leads(C)<(o.lead||0))continue;
  if(fits(C).length!==1)continue;
  if(o.imp)C.bag.push('hello');return C}
 return null};

const same2=(a,b)=>a.p===b.p&&a.id===b.id;
// a visit
const visit=(C,id)=>({id,C,left:C.ill.map(q=>({...q})),met:C.imp<0,seen:times(C).map(()=>Array.from({length:C.n},()=>[0,0,0])),tries:0,wrong:[],night:0,over:false});
const now_=S=>signs(S.C,S.left,S.night);
const give=(S,p,id)=>{const C=S.C;if(S.over)return{k:'over'};
 if(id==='hello'){if(p===C.imp&&!S.met){S.met=true;S.over=!S.left.length;return{k:'hello',p}}S.tries++;S.wrong.push([p,id]);return{k:'odd',p}}
 const i=S.left.findIndex(q=>same2(q,{p,id}));if(i>=0){const before=now_(S);S.left.splice(i,1);S.over=!S.left.length&&S.met;return{k:'cure',p,before}}
 const row=now_(S)[p];S.tries++;S.wrong.push([p,id]);return{k:!C.veil.includes(p)&&ILL[id].s.some((s,c)=>s&&C.ch[c]&&s===row[c])?'quiet':'odd',p,id}};
const stars=(S,gifts)=>{const t=Math.max(0,S.tries-(gifts.includes('opinion')?1:0));return t<1?3:t<2?2:1};

/* the patients. [who, what it is, what it says, how it ends up in the story, what it says afterwards] and how hard it is */
const VAL=[{n:'Low Water',c:[108,143,150]},{n:'The Stone Stairs',c:[150,132,104]},{n:'Mostly Weather',c:[122,138,168]},{n:'The Answering Rocks',c:[142,120,146]},{n:'Lantern Coast',c:[92,140,142]},{n:'The Slow Country',c:[166,138,86]},{n:'Two Villages',c:[158,106,96]}];
// who lives in each valley, to stand beside the patient
const FOLK=[
 [['reeds','the reeds'],['willow','the willow'],['brook','the brook'],['boulder','the wet stone'],['bridge','the little bridge'],['hill','the green bank'],['gate','the water gate']],
 [['pine','the crooked pine'],['boulder','the big stone'],['cave','the cave'],['hill','the round hill'],['mount','the steep one'],['gate','the goat gate'],['fall','the thin waterfall']],
 [['cloud','the low cloud'],['vane','the weathercock'],['hill','the bare hill'],['field','the barley'],['pine','the bent pine'],['pond','the puddle'],['house','the barn']],
 [['cliff','the tall rock'],['cave','the deep cave'],['bell','the bell tower'],['well','the well'],['pine','the old pine'],['bridge','the rope bridge'],['mount','the far peak']],
 [['light','the lighthouse'],['island','the island'],['dune','the dune'],['boulder','the seal rock'],['house','the boat house'],['cliff','the white cliff'],['reeds','the sea grass']],
 [['glacier','the glacier'],['wheel','the mill'],['willow','the late willow'],['field','the stubble'],['volcano','the volcano'],['house','the clock house'],['pond','the frozen pond']],
 [['hill','the east hill'],['mount','the west hill'],['gate','the fence'],['bridge','the bridge'],['house','the upper village'],['bell','the lower bell'],['well','the shared well']]
];
const S2=[1,0,1];
const CASES=[
 {v:0,w:['The pond','pond','I can\'t sleep. Something in me is singing.','couldn\'t sleep','Oh. It was a choir.'],o:{n:3,ch:[1,0,0],bag:1,must:['frog']},first:1},
 {v:0,w:['The brook','brook','I keep running and I don\'t know what from.','couldn\'t stop running','I still run. But now I hum.'],o:{n:3,ch:S2,bag:2,must:['chill','frog']}},
 {v:0,w:['The small pond','pond','My feet are cold. I am all feet.','had cold feet','Warm! All of me is toes.'],o:{n:3,ch:S2,l:[0,0,1],bag:3,must:['chill','frog'],hop:1}},
 {v:0,w:['The waterfall','fall','I fell down. I can\'t stop falling down.','kept falling down','Ah. That\'s the job.'],o:{n:4,ch:S2,l:[0,0,2],bag:4,hop:1,lead:1}},
 {v:0,w:['The lake','pond','Shh. I\'m trying to lie flat.','couldn\'t lie flat','Look. You can see the moon in me. It looks pale.'],night:1,o:{n:4,ch:S2,l:[0,0,3],bag:4,hop:2,lead:2}},

 {v:1,w:['The hill','hill','Somebody has moved into me.','felt lived in','They were very quiet. I may miss them.'],o:{n:3,l:[0,1,0],bag:3,must:['empty','loose']}},
 {v:1,w:['The boulder','boulder','I haven\'t felt right since the ice age.','felt every year of it','I feel ten thousand years younger.'],o:{n:4,l:[0,2,0],bag:4,hop:1,lead:1}},
 {v:1,w:['The volcano','volcano','Hic. Don\'t stand there.','went hic in front of everybody','Thank you. The village thanks you more.'],o:{n:4,l:[0,1,2],bag:5,hop:1,must:['hic','fever']}},
 {v:1,w:['The cave','cave','I feel empty.','felt empty','I\'m a cave. I had forgotten.'],o:{n:4,l:[0,2,1],bag:5,hop:2,lead:2}},
 {v:1,w:['The old mountain','mount','I\'m not old. I\'m tall for my age.','felt its age','Did you hear that? Up there. Somebody coughed.'],night:1,o:{n:5,l:[0,3,2],bag:6,hop:2,lead:2}},

 {v:2,w:['The cloud','cloud','I\'m not crying. I\'m raining.','cried on a wedding','That was rain. Mostly.'],o:{n:4,l:[2,0,0],bag:5,hop:1,lead:1}},
 {v:2,w:['The fog','fog','Please don\'t look at me.','wouldn\'t come out','You looked. It was all right.'],o:{n:4,l:[2,0,1],bag:5,veil:1,hop:1}},
 {v:2,w:['The weathercock','vane','Everybody tells me where to look.','lost its head','North! I have always liked north.'],o:{n:4,l:[2,1,1],bag:6,veil:1,hop:1}},
 {v:2,w:['The scarecrow\'s field','field','The crows say I look tired.','looked tired, even to crows','The crows say well done. They are sitting on me.'],o:{n:5,l:[3,1,1],bag:6,veil:1,hop:2,lead:1}},
 {v:2,w:['The storm','storm','I shouted at a barn. I feel terrible.','shouted at a barn','I said sorry to the barn. It creaked.'],night:1,o:{n:5,l:[2,2,2],bag:7,veil:2,hop:2,slack:1}},

 {v:3,w:['The echo','cliff','Hello? No, YOU hello.','started answering back','Goodbye! Goodbye! ...That one was me.'],o:{n:3,l:[0,0,1],bag:4,echo:1}},
 {v:3,w:['The bell tower','bell','I said twelve. Somebody said thirteen.','miscounted','One. See? Just one.'],o:{n:4,l:[1,1,0],bag:5,echo:1,hop:1}},
 {v:3,w:['The rope bridge','bridge','People keep walking out on me.','felt walked on','They come back too. I never counted that.'],o:{n:4,l:[1,1,1],bag:6,echo:1,hop:1,lead:1}},
 {v:3,w:['The well','well','I\'ve been feeling down.','felt low','Down is where I keep the good water.'],o:{n:5,l:[2,1,1],bag:6,echo:1,hop:1,lead:1}},
 {v:3,w:['The forest','pine','If I fall, will anybody hear it?','worried about falling','You heard me. So that is settled.'],night:1,o:{n:5,l:[2,2,1],bag:7,echo:1,veil:1,hop:2}},

 {v:4,w:['The lighthouse','light','I blink all night. Is that normal?','blinked too much','So it\'s only a job. What a relief.'],o:{n:4,l:[0,0,3],bag:4,imp:1,hop:1,slack:1}},
 {v:4,w:['The island','island','I came to be alone. Now I\'m lonely.','felt cut off','I\'m only land with a long bath around it.'],o:{n:4,l:[1,2,1],bag:5,imp:1,hop:1}},
 {v:4,w:['The dune','dune','I\'m in everybody\'s shoes.','got everywhere','I have pulled myself together.'],o:{n:5,l:[2,1,2],bag:6,imp:1,hop:1,lead:1}},
 {v:4,w:['The pond again','pond','It\'s me. Someone here is pretending.','stopped trusting the neighbors','I had tea with it. It does a very good hill.'],back:1,o:{n:5,l:[2,2,2],bag:7,imp:1,hop:1,lead:2}},
 {v:4,w:['The sea','sea','I go out. I come in. I go out.','couldn\'t settle','Something pulls at me. It has a cold, I think.'],night:1,o:{n:5,l:[2,2,2],bag:7,imp:1,veil:1,hop:2,slack:1}},

 {v:5,w:['The glacier','glacier','I\'m running late. By nine hundred years.','was running late','I moved! Did you see? You will.'],o:{n:4,l:[2,0,1],bag:5,turn:1,hop:1}},
 {v:5,w:['The late willow','willow','Is it autumn, or am I just tired?','dropped its leaves in June','It was June. I put some of them back.'],o:{n:5,l:[3,1,1],bag:6,turn:1,hop:1,lead:2}},
 {v:5,w:['The mill','wheel','I\'ve been round this before.','went round in circles','Round again! But on purpose.'],o:{n:5,l:[3,1,1],bag:6,turn:1,hop:2,veil:1}},
 {v:5,w:['The volcano again','volcano','It\'s back. Hic. But only at night.','went hic in the dark','Quiet nights. The village sent a cake.'],back:1,o:{n:5,l:[3,1,2],bag:7,turn:1,hop:2,must:['hic'],lead:2}},
 {v:5,w:['The whole village','house','We\'re all yawning. It\'s going round.','couldn\'t stop yawning','Who started it? Somebody who is up all night.'],night:1,o:{n:6,l:[3,2,2],bag:7,turn:1,veil:1,hop:2,slack:1}},

 {v:6,w:['The fence','gate','I\'m in the middle of this.','was leaned on from both sides','Now they lean on me to chat.'],o:{n:4,l:[1,0,2],bag:5,two:1,hop:1}},
 {v:6,w:['The east hill','hill','The west hill started it.','stopped speaking to the west','Fine. We both started it.'],o:{n:5,l:[1,1,2],bag:6,two:1,hop:1,lead:1}},
 {v:6,w:['The west hill','mount','The east hill says I started it.','stopped speaking to the east','It sent over a tree. A nice one.'],o:{n:5,l:[2,1,2],bag:7,two:1,hop:1,veil:1}},
 {v:6,w:['The bridge again','bridge','They have both stopped crossing me.','had nobody to carry','Forty people today. And a cow.'],back:1,o:{n:5,l:[2,2,2],bag:7,two:1,hop:1,echo:1,slack:1}},
 {v:6,w:['Everybody at once','bell','We agree on one thing. Listen. Up there.','heard it at last','Go on up. We will hold the ladder.'],night:1,o:{n:6,l:[2,2,2],bag:7,two:1,hop:2,veil:1,slack:1}},
];
// the last patient: three things wrong, one after the other, and then nothing wrong at all
const MOON=[{n:5,l:[2,1,1],bag:6,hop:1},{n:5,l:[2,2,1],bag:7,veil:1,hop:2},{n:5,l:[2,2,2],bag:7,two:1,hop:1,slack:1}];
const DUST=[['crater','the wide crater'],['sea2','the dry sea'],['crater','the small crater'],['ridge','the bright ridge'],['crater','the deep crater'],['sea2','the quiet sea']];
// what comes out of a patient. The last six are rare: one cure in six, and never more than nine cures without one while any are left
const FOUND=[['frog','a frog'],['boot','one boot'],['brolly','somebody\'s umbrella'],['frog2','the other frog'],['key','the key to something'],['kite','a kite, still cross'],['letter','a letter nobody posted'],['snail','a snail in a hurry'],['cup','half a tea party'],['sock','the missing sock'],['comma','a comma'],['whistle','a whistle with no pea'],['goose','a goose. No comment'],['button','a button from a giant'],['moth','a moth with plans'],['hat','a hat, slightly eaten'],['fish','a fish who knows why'],['spoon','the good spoon'],
 ['duet','half of a duet'],['tues','a lost Tuesday'],['summer','last summer'],['sorry','an old "sorry"'],['sea','the sea, but small'],['star','a star that slipped']];
const RARE=18;
// thanks from a whole valley: one of two. Each makes the work go another way
const GIFT={ear:['Long ear','hears the neighbors too'],mitts:['Warm hands','feels the warmth at once'],knock:['Rolling knock','one knock rolls next door'],opinion:['Second opinion','the first mistake is free'],crow:['Honest crow','has looked at two places before you come'],fly:['Firefly','sees through one patch of mist'],light:['Light bag','leaves up to two wrong things at home'],plum:['Deep pockets','brings home two finds, not one']};
const GIFTS=Object.keys(GIFT);

const fresh=()=>({v:1,seed:1,won:{},gifts:[],offer:null,finds:[],dry:0,saw:{},mute:0,cur:null,val:0,end:0,extra:0,moon:0,cures:0,first:0});
const mend=b=>{const f=fresh();if(!b||typeof b!=='object'||b.v!==1)return f;for(const k in f)if(typeof b[k]===typeof f[k]&&b[k]!==null||k==='offer'||k==='cur')f[k]=b[k]===undefined?f[k]:b[k];
 const ok={};for(const k in f.won){const n=+k;if(n>=0&&n<=35&&[1,2,3].includes(f.won[k]))ok[n]=f.won[k]}f.won=ok;f.gifts=Array.isArray(f.gifts)?[...new Set(f.gifts.filter(g=>GIFT[g]))]:[];f.finds=Array.isArray(f.finds)?[...new Set(f.finds.filter(i=>FOUND[i]))]:[];
 f.offer=Array.isArray(f.offer)&&f.offer.length&&f.offer.every(g=>GIFT[g]&&!f.gifts.includes(g))?f.offer:null;for(const k of['seed','dry','val','end','extra','moon','cures','mute','first'])if(!Number.isFinite(f[k]))f[k]=fresh()[k];f.val=Math.max(0,Math.min(6,f.val|0));f.moon=Math.max(0,Math.min(4,f.moon|0));if(Array.isArray(f.saw))f.saw={};
 const c=f.cur;if(c){try{if(!c.C||!Array.isArray(c.kinds)||c.kinds.length!==c.C.n||c.left.some(q=>!ILL[q.id]||q.p>=c.C.n)||!c.seen[0][c.C.n-1]||!c.C.bag.every(id=>CURE[id])||!c.who||!Array.isArray(c.wrong)||c.seen.length!==times(c.C).length)throw 0;now_(c);if(!Number.isFinite(c.tries))throw 0}catch(e){f.cur=null}}return f};
const doneIn=(B,v)=>CASES.reduce((n,c,i)=>n+(c.v===v&&B.won[i]?1:0),0);
const openVal=B=>{let v=0;while(v<6&&doneIn(B,v)===5)v++;return v};
const moonOpen=B=>[0,1,2,3,4,5,6].every(v=>doneIn(B,v)===5);
// in a valley two day calls are open at a time; the night call comes when the four are well
const openCase=(B,i)=>{const c=CASES[i],v=c.v;if(B.won[i])return true;if(v>openVal(B))return false;const days=CASES.map((x,j)=>j).filter(j=>CASES[j].v===v&&!CASES[j].night);if(c.night)return days.every(j=>B.won[j]);return days.filter(j=>!B.won[j]).indexOf(i)<(B.won[0]?2:1)&&days.filter(j=>!B.won[j]).includes(i)};
const people=(C,w,pool,R)=>{const p=shuffle(pool.filter(q=>q[0]!==w[1]&&q[1].toLowerCase()!==w[0].toLowerCase()),R),out=[];for(let i=0;i<C.n;i++)out.push(i===C.me?[w[1],w[0].replace(/ again$/,'')]:p.pop()||pool[i%pool.length]);return out};
const helped=(S,B)=>{const C=S.C,R=rng(B.seed+S.id*13+5);
 if(B.gifts.includes('light')&&C.bag.length>3){let k=0;for(const id of shuffle(C.bag.slice(),R)){if(k>1||C.bag.length<=3)break;if(id!=='hello'&&!C.ill.some(q=>q.id===id)){C.bag.splice(C.bag.indexOf(id),1);k++}}}
 if(B.gifts.includes('fly')&&C.veil.length)C.veil.pop();
 if(B.gifts.includes('crow')){for(const p of shuffle([...Array(C.n).keys()].filter(p=>!C.veil.includes(p)),R).slice(0,2))for(let c=0;c<3;c++)if(C.ch[c])S.seen[0][p][c]=1}return S};
const call=(B,i)=>{const c=CASES[i];if(c.first){const m=1+B.seed%3,S=visit({n:4,ch:[1,0,0],links:[],echo:[],veil:[],imp:-1,turn:false,two:false,bag:['frog'],me:1,ill:[0,1,2,3].filter(p=>p!==(m===1?0:m)).map(p=>({p,id:'frog'}))},0);S.first=1;S.kinds=[['reeds','the reeds'],['pond','the pond'],['willow','the willow'],['boulder','the wet stone']];S.who=c.w;S.dark=0;S.v=0;return S}
 const again=B.won[i]?1+(B.cures%50):0,C=make({...c.o,v:c.v},B.seed%97*40+i+1+again*977),S=visit(C,i);S.kinds=people(C,c.w,FOLK[c.v],rng(i*11+again));S.who=c.w;S.dark=c.night?1:0;S.v=c.v;return helped(S,B)};
const moonCall=B=>{const k=Math.min(B.moon,2),C=make({...MOON[k],v:6},B.seed%97*40+900+k),S=visit(C,35);S.kinds=people(C,['The moon','moon'],DUST,rng(k+3)).map((q,i)=>i===C.me?['crater','the coughing crater']:q);S.who=['The moon','crater',['It\'s nothing. Really. You must be busy.','Oh, you\'re still here. It\'s only a small cough.','I didn\'t want to be a bother.'][k],'coughed',['That is better. You can go now, if you like.','I didn\'t know that could come out.','Nobody has ever come up before.'][k]];S.dark=1;S.v=7;S.moon=1;return helped(S,B)};
// after the ending: anybody can have anything
const ANY=[{l:[2,1,1],bag:6,veil:1},{l:[1,1,1],bag:6,echo:1},{l:[1,2,1],bag:6,imp:1},{l:[2,1,1],bag:6,turn:1},{l:[2,1,2],bag:6,two:1},{l:[2,2,1],bag:7,hop:2,lead:1}];
const anyCall=B=>{const R=rng(B.seed*3+B.extra*71),o=ANY[Math.floor(R()*ANY.length)],c=CASES[1+Math.floor(R()*34)],C=make({n:R()<.4?4:5,hop:1,slack:1,...o,v:6},B.seed*5+B.extra*17+7000),S=visit(C,100+B.extra);S.who=[c.w[0].replace(/ again$/,'')+', once more',c.w[1],ONCE[Math.floor(R()*ONCE.length)],c.w[3],c.w[4]];S.kinds=people(C,c.w,FOLK[c.v],R);S.dark=R()<.3?1:0;S.v=c.v;return helped(S,B)};
const ONCE=['It\'s probably nothing. It\'s never nothing.','I looked it up. I have everything.','You again! I mean, me again.','It doesn\'t hurt. It only hums at me.','The moon told me to call. So I called.','I waited one whole day, to be brave.','I feel fine on the left.','Is it bad if it goes plink?'];
const tale=(S)=>{if(S.first)return['The pond had a choir in it.','So it couldn\'t sleep.'];const C=S.C,cap=s=>s[0].toUpperCase()+s.slice(1),nm=i=>i===C.me?(/^(Everybody|The)/.test(S.who[0])?S.kinds[i][1].replace(/^The /,'the ').replace(/^Every/,'every'):S.kinds[i][1]):S.kinds[i][1],out=[];
 const q=C.ill.map(q=>[q,way(C,q.p,C.me)]).sort((a,b)=>(b[1]?b[1].length:-1)-(a[1]?a[1].length:-1)),main=q[0];if(q[1])out.push(cap(nm(q[1][0].p))+' '+ILL[q[1][0].id].n+'.');
 out.push((q[1]?'And ':'')+(q[1]?nm(main[0].p):cap(nm(main[0].p)))+' '+ILL[main[0].id].n+'.');const T={g:'couldn\'t hear for the gurgling',r:'got no sleep for the rasping',h:'jumped at every hic',q:'didn\'t dare make a sound',m:'had to hum along'},K={o:'felt hollow',r:'began to wobble'},W={c:'got cold feet',h:'got hot under the collar'};
 (main[1]||[]).forEach((l,i,a)=>{if(i===a.length-1)return;const s=ILL[main[0].id].s[l.c];out.push('So '+nm(l.b)+' '+[T,K,W][l.c][s]+'.')});out.push('So '+(main[0].p===C.me&&C.ill.length<2?'it':nm(C.me))+' '+S.who[3]+'.');if(C.imp>=0)out.push(cap(S.kinds[C.imp][1])+' was only pretending.');return out};
// what comes out: a new thing every time until there are no more
const find=(B,R)=>{const old=B.finds,com=[],rare=[];FOUND.forEach((f,i)=>{if(!old.includes(i))(i<RARE?com:rare).push(i)});if(!com.length&&!rare.length)return -1;const r=rare.length&&(!com.length||B.dry>=8||R()<1/6);B.dry=r?0:B.dry+1;const a=r?rare:com,i=a[r?0:B.finds.length?Math.floor(R()*a.length):0];B.finds.push(i);return i};
const finish=(B,S)=>{const st=stars(S,B.gifts),R=rng(B.seed*17+B.cures*101),was=B.won[S.id]||0,out={st,finds:[],v:-1,better:st>was};B.cures++;const n=1+(B.gifts.includes('plum')?1:0);for(let i=0;i<n;i++){const f=find(B,R);if(f>=0)out.finds.push(f)}
 if(S.id<35){B.won[S.id]=Math.max(was,st);if(!was&&doneIn(B,S.v)===5){out.v=S.v;const left=shuffle(GIFTS.filter(g=>!B.gifts.includes(g)),R);B.offer=left.slice(0,2)}}else if(S.moon){B.moon++}else B.extra++;B.cur=null;return out};
/* END SIM */

/* ---------- ink: a brush, a wash, and everything drawn with them */
const INK=[29,31,38],TAU=Math.PI*2,rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=t=>t*t*(3-2*t);
const RED=[196,62,44],BLUE=[62,112,152],PLUM=[204,84,104],GREEN=[104,138,96],OCHRE=[196,152,78];
let J=rng(1); // the hand that shakes while drawing; each picture sets its own, so ink and colour agree
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
// a smooth line through points
const along=(p,step=3)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}}o.push(p[p.length-1].slice(0,2));return o};
// one stroke. w: width, o.a: strength, o.dry: how much paper shows, o.c: colour, o.f: how the hand presses, from 0 to 1 along the stroke
const PRESS={full:t=>Math.min(1,t*9)*Math.min(1,(1-t)*5+.25),out:t=>Math.min(1,t*10)*(1-t*.85),in:t=>.2+.8*t,swell:t=>.25+.75*Math.sin(Math.PI*t),even:()=>1};
const brush=(g,p,w,o={})=>{const q=o.raw?p:along(p),n=q.length,f=PRESS[o.f||'full'],c=o.c||INK,a=o.a===undefined?.85:o.a,dry=o.dry===undefined?.25:o.dry,nx=[],ny=[];for(let i=0;i<n;i++){const u=q[Math.max(0,i-1)],v=q[Math.min(n-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;nx.push(-(v[1]-u[1])/l);ny.push((v[0]-u[0])/l)}
 g.fillStyle=rgb(c,a*(1-dry*.6));g.beginPath();const W=[];for(let i=0;i<n;i++)W.push(w*f(i/(n-1))*(.86+J()*.2)/2);for(let i=0;i<n;i++)g.lineTo(q[i][0]+nx[i]*W[i],q[i][1]+ny[i]*W[i]);for(let i=n-1;i>=0;i--)g.lineTo(q[i][0]-nx[i]*W[i],q[i][1]-ny[i]*W[i]);g.closePath();g.fill();
 const b=Math.min(14,Math.max(2,Math.round(w*1.1)));g.lineCap='round';for(let k=0;k<b;k++){const t=(k+J())/b*2-1;let on=0;g.lineWidth=Math.max(.35,w/b*(.4+J()*.7));g.strokeStyle=rgb(c,a*(.2+J()*.5));g.beginPath();const stop=J()<dry?.35+J()*.6:1.1;for(let i=0;i<n;i++){const u=i/(n-1);if(u>stop&&J()<.55){on=0;continue}const x=q[i][0]+nx[i]*W[i]*t*1.12,y=q[i][1]+ny[i]*W[i]*t*1.12;if(on)g.lineTo(x,y);else g.moveTo(x,y);on=1}g.stroke()}};
// a wet patch: thin layers that don't quite agree, and a darker rim where the water stopped. o.fade: [y where full, y where gone]
const wash=(g,p,c,a,o={})=>{const n=o.n||5,j=o.j===undefined?3:o.j;let ys=p.map(q=>q[1]),y0=Math.min(...ys),y1=Math.max(...ys);const F=o.fade||null,paint=k=>{if(!F)return rgb(c,k);const L=g.createLinearGradient(0,F[0],0,F[1]);L.addColorStop(0,rgb(c,k));L.addColorStop(.45,rgb(c,k*.55));L.addColorStop(1,rgb(c,0));return L};
 const path=(d)=>{const q=(o.sharp?p.map(v=>[v[0]+(J()-.5)*d,v[1]+(J()-.5)*d]):along([...p,p[0]].map(v=>[v[0]+(J()-.5)*d,v[1]+(J()-.5)*d]),6));g.beginPath();q.forEach(v=>g.lineTo(v[0],v[1]));g.closePath()};
 for(let k=0;k<n;k++){path(j*(1+k*.6));g.fillStyle=paint(a/n*1.5);g.fill()}if(o.rim!==0){path(j*.5);g.lineWidth=1.6;g.strokeStyle=paint(a*(o.rim||.5));g.stroke();g.lineWidth=.7;g.stroke()}};
const blob=(x,y,rx,ry=rx,n=9,w=.14)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,r=1+(J()-.5)*2*w;return[x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r]});
const dots=(g,x,y,w,h,n,s,c=INK,a=.7)=>{for(let i=0;i<n;i++){g.fillStyle=rgb(c,a*(.4+J()*.6));g.beginPath();g.ellipse(x+(J()-.5)*w*Math.sqrt(J()),y+(J()-.5)*h*Math.sqrt(J()),s*(.5+J()*.8),s*(.4+J()*.6),J()*3,0,TAU);g.fill()}};

/* the places. About 100 wide, standing on y=0. c: with colour. Each gives back where its face goes: x, y, size */
const ridge=(g,p,h,c,col,o={})=>{const r=along(p,4),L=p[0],Z=p[p.length-1];wash(g,[...p,[Z[0],2],[L[0],2]],INK,o.a||.5,{fade:[-h,o.f||-4],sharp:0,rim:.25});if(c)wash(g,[...p,[Z[0],0],[L[0],0]],col,.95,{fade:[-h*1.05,h*.35],rim:0,j:2});brush(g,p,o.w||5.5,{dry:.35,f:'swell',a:.9});
 for(let i=0;i<(o.k||11);i++){const q=r[Math.floor(r.length*(.12+J()*.76))],l=h*(.16+J()*.3),s=q[0]>(o.peak||0)?1:-1;brush(g,[[q[0],q[1]+3],[q[0]+s*(3+J()*5),q[1]+l*.5],[q[0]+s*(5+J()*10),q[1]+l]],2.2+J()*3,{dry:.7,f:'out',a:.2+J()*.35})}};
const tree=(g,x,y,h,c,col,o={})=>{const b=o.b||0;brush(g,[[x,y],[x+b*.3-h*.03,y-h*.4],[x+b*.7+h*.04,y-h*.72],[x+b,y-h]],h*.09,{f:'out',a:.92,dry:.3});for(const[u,s]of[[.45,-1],[.62,1],[.8,-1]])brush(g,[[x+b*u,y-h*u],[x+b*u+s*h*.16,y-h*(u+.06)],[x+b*u+s*h*.3,y-h*(u+.05)]],h*.035,{f:'out'})
 ;for(const[u,s,r]of o.p||[[.5,-.3,.2],[.66,.3,.2],[.84,-.2,.18],[1,.02,.17]]){const px=x+b*u+s*h,py=y-h*u-h*.04;if(o.pine){for(let i=0;i<13;i++){const a=-Math.PI+Math.PI*i/12;brush(g,[[px,py+2],[px+Math.cos(a)*h*r,py+Math.sin(a)*h*r*.5]],1.3,{f:'out',a:.7,dry:.1})}if(c)wash(g,blob(px,py-h*r*.18,h*r*1.05,h*r*.42),col,.65,{rim:.15})}else{wash(g,blob(px,py,h*r,h*r*.7),c?col:INK,c?.7:.26,{rim:.2});dots(g,px,py,h*r*1.8,h*r*1.1,14,h*.022,c?mix(col,INK,.35):INK,.6)}}};
const water=(g,x0,x1,y,h,c,col)=>{for(let i=0;i<5;i++){const yy=y-h*.7+i*h*.3,k=.55+J()*.4,m=(x0+x1)/2+(J()-.5)*10,w=(x1-x0)/2*k;brush(g,[[m-w,yy],[m-w*.3,yy-1.6],[m+w*.3,yy+1.2],[m+w,yy]],1.5,{f:'swell',a:.45,dry:.6})}if(c)wash(g,blob((x0+x1)/2,y,(x1-x0)/2,h),col,.5,{rim:.3})};
const roof=(g,x,y,w,h,c,col)=>{const p=[[x-w/2-6,y+1],[x-w*.28,y-h*.45],[x,y-h],[x+w*.28,y-h*.45],[x+w/2+6,y+1]];wash(g,p,c?col:INK,c?.8:.62,{rim:.5});brush(g,[[x-w/2-8,y-1],[x-w*.26,y-h*.5],[x,y-h-1]],3.6,{f:'in'});brush(g,[[x+w/2+8,y-1],[x+w*.26,y-h*.5],[x,y-h-1]],3.6,{f:'in'})};
const PAPER=[238,230,212];
const ART={
 pond(g,c){wash(g,blob(0,-13,49,14,12,.07),c?[96,150,168]:INK,c?.62:.3,{rim:.9});brush(g,[[-49,-14],[-26,-26],[4,-28],[36,-23],[50,-12]],3.6,{dry:.5});brush(g,[[-47,-9],[-20,1],[16,2],[46,-7]],5,{dry:.45,f:'swell'});for(const[x,y]of[[-30,-8],[29,-7]]){wash(g,blob(x,y,8,3.4),c?GREEN:INK,c?.8:.5)}for(let i=0;i<6;i++)brush(g,[[40+i*2,-20],[42+i*2.6,-36-J()*12],[45+i*4,-44-J()*16]],1.6,{f:'out'});if(c){dots(g,29,-11,6,3,5,2.4,PLUM,.95)}return[0,-15,1.05]},
 brook(g,c){const p=[[-20,-62],[-2,-54],[-14,-42],[10,-31],[-8,-18],[4,-2],[42,-1],[20,-17],[32,-32],[6,-45],[12,-55],[-10,-63]];wash(g,p,c?[96,150,168]:INK,c?.6:.26,{rim:.8});brush(g,[[-20,-62],[-2,-54],[-14,-42],[10,-31],[-8,-18],[2,0]],3.4,{dry:.4});brush(g,[[-10,-63],[12,-55],[6,-45],[32,-32],[20,-17],[44,0]],3.4,{dry:.4});for(const[x,y,r]of[[-26,-14,10],[42,-22,9],[-26,-44,7]]){wash(g,blob(x,y,r,r*.7),INK,.5);if(c)wash(g,blob(x,y-r*.4,r*.8,r*.35),GREEN,.7,{rim:0})}for(let i=0;i<5;i++)brush(g,[[-2+i*4,-4-i*10],[8+i*3,-7-i*10],[14+i*2,-6-i*10]],1.2,{f:'out',a:.5});return[11,-24,.8]},
 fall(g,c){ridge(g,[[-50,-6],[-40,-62],[-22,-96],[-10,-88]],94,c,[120,146,112],{peak:-60});ridge(g,[[12,-86],[24,-98],[40,-60],[52,-4]],94,c,[120,146,112],{peak:0});if(c)wash(g,[[-10,-86],[12,-86],[17,-4],[-15,-4]],[110,166,186],.5,{rim:.2});for(let i=0;i<8;i++){const x=-9+i*2.7;brush(g,[[x,-86],[x-1,-50],[x*1.3,-10]],1.5,{dry:.7,a:.45,f:'full'})}wash(g,blob(0,-3,30,7),c?[110,166,186]:INK,.25);dots(g,0,-8,44,10,14,2,[150,160,168],.5);return[0,-48,.8]},
 reeds(g,c){for(let i=0;i<15;i++){const x=-34+i*5,h=44+J()*36,b=(J()-.4)*22;brush(g,[[x,0],[x+b*.2,-h*.5],[x+b,-h]],2.4,{f:'out',dry:.2,c:c&&i%2?mix(GREEN,INK,.3):INK});if(i%3===1)brush(g,[[x+b*.8,-h+6],[x+b,-h-6]],5.4,{f:'swell',dry:.1,c:c?[140,86,54]:INK})}wash(g,blob(0,-3,42,6),INK,.25,{rim:.3});if(c)wash(g,blob(0,-26,36,24),GREEN,.4,{rim:0});return[0,-24,.75]},
 willow(g,c){tree(g,-4,0,80,c,GREEN,{b:10,p:[[1,0,.26],[.9,-.24,.2],[.92,.26,.2]]});for(let i=0;i<20;i++){const x=-36+i*4.2,y=-62-20*Math.cos((x-4)/34)*(.7+J()*.4),l=34+J()*30;brush(g,[[x,y],[x+(x>4?4:-4),y+l*.5],[x+(x>4?3:-3),y+l]],1.5,{f:'out',a:.6,dry:.4,c:c?mix(GREEN,INK,.25):INK})}return[2,-66,.8]},
 hill(g,c){ridge(g,[[-52,0],[-42,-28],[-18,-50],[8,-54],[34,-36],[52,0]],54,c,[136,160,104],{w:6,k:7});for(let i=0;i<7;i++){const x=-34+i*12;brush(g,[[x,-22-J()*12],[x+2,-30-J()*12]],1.5,{f:'out',a:.6})}if(c)dots(g,6,-20,70,26,16,1.8,PLUM,.8);return[-2,-29,1]},
 boulder(g,c){const p=[[-38,0],[-44,-22],[-30,-46],[-4,-56],[24,-48],[42,-24],[36,0]];wash(g,p,INK,.5,{fade:[-56,14],rim:.5});if(c)wash(g,p,[150,140,150],.6,{rim:0});brush(g,[[-38,1],[-44,-22],[-30,-46],[-4,-56],[24,-48]],7,{dry:.4});brush(g,[[24,-48],[42,-24],[37,1]],4.6,{dry:.4});brush(g,[[-22,-44],[-14,-34],[-24,-22]],2.6,{f:'out',a:.6});brush(g,[[26,-38],[20,-26],[28,-16]],2.6,{f:'out',a:.6});if(c){wash(g,blob(-6,-53,28,6),GREEN,.85,{rim:.2});dots(g,26,-42,16,10,9,2,GREEN,.9)}return[1,-24,1]},
 cave(g,c){ridge(g,[[-52,0],[-46,-40],[-24,-66],[6,-70],[36,-52],[52,0]],70,c,[146,138,120],{w:6});const m=[[-25,0],[-25,-22],[-12,-39],[8,-40],[23,-24],[25,0]];wash(g,m,INK,1.1,{n:7,rim:1});wash(g,m,INK,.7);if(c){wash(g,blob(0,-8,14,8),OCHRE,.7,{rim:0})}for(let i=0;i<4;i++)brush(g,[[-14+i*9,-37],[-13+i*9,-29-J()*5]],2.4,{f:'out',c:PAPER,a:.35});return[0,-19,.85,1]},
 mount(g,c){ridge(g,[[-54,0],[-34,-44],[-18,-70],[0,-112],[12,-86],[32,-56],[54,0]],112,c,[128,150,122],{w:7,k:16});if(c)wash(g,[[-10,-88],[0,-110],[9,-88],[3,-82],[-3,-86]],PAPER,1.4,{rim:0,j:1});tree(g,34,-26,24,c,GREEN,{pine:1,b:3});return[-1,-46,1]},
 volcano(g,c){ridge(g,[[-56,0],[-34,-42],[-15,-84],[-6,-80],[6,-81],[15,-85],[36,-40],[56,0]],86,c,[158,128,120],{w:6.5,k:14});wash(g,blob(0,-82,14,4),c?RED:INK,c?.9:.8);for(const[x,l]of[[-5,26],[4,40],[9,20]])brush(g,[[x,-78],[x+(J()-.5)*6,-78+l*.6],[x+(J()-.5)*9,-78+l]],3,{c:c?RED:INK,a:c?.85:.4,f:'out',dry:.2});for(let i=0;i<4;i++)wash(g,blob(3+i*5,-96-i*9,7+i*3,5+i*2),INK,.15,{rim:.4});return[0,-37,1]},
 pine(g,c){tree(g,-8,0,104,c,[92,130,102],{pine:1,b:16,p:[[.48,-.26,.2],[.6,.24,.2],[.76,-.22,.19],[.88,.14,.17],[1.02,-.02,.17]]});brush(g,[[-26,0],[-10,-4],[12,0]],3,{dry:.5});return[-1,-32,.68]},
 cloud(g,c){const p=[[-46,-30],[-38,-50],[-20,-52],[-10,-68],[12,-68],[22,-54],[40,-52],[48,-32],[26,-24],[-24,-24]];wash(g,p,c?[150,172,196]:INK,c?.5:.24,{rim:1.2,n:6,j:5});for(const q of[[[-46,-30],[-40,-50],[-20,-52]],[[-24,-52],[-10,-70],[12,-66]],[[8,-66],[24,-60],[24,-50]],[[22,-52],[42,-54],[48,-32],[30,-25]]])brush(g,q,3.4,{f:'swell',dry:.5,a:.75});for(let i=0;i<9;i++){const x=-32+i*8;brush(g,[[x,-18+J()*4],[x-3,-6+J()*5]],1.4,{f:'out',a:.4,c:c?BLUE:INK})}return[0,-43,1]},
 fog(g,c){for(let i=0;i<7;i++){const y=-6-i*8,w=52-Math.abs(i-2)*6,x=(J()-.5)*14;wash(g,blob(x,y,w,7,11,.1),c?[196,176,196]:INK,c?.42:.15,{rim:.7});if(i%2)brush(g,[[x-w*.8,y+4],[x-w*.2,y+1],[x+w*.4,y+5],[x+w*.86,y+1]],2.2,{f:'swell',a:.45,dry:.7})}return[0,-32,1.05]},
 storm(g,c){wash(g,[[-50,-34],[-40,-62],[-16,-66],[-2,-84],[22,-76],[34,-62],[50,-54],[52,-32],[0,-26]],c?[118,122,158]:INK,c?.75:.62,{rim:.8,n:7,j:6});for(const q of[[[-50,-34],[-42,-62],[-16,-66]],[[-18,-66],[-2,-86],[22,-76]],[[20,-74],[50,-62],[52,-32]]])brush(g,q,6,{f:'swell',dry:.45});brush(g,[[-6,-28],[-14,-14],[-4,-15],[-13,0]],3.4,{c:c?OCHRE:INK,dry:.1,f:'out'});brush(g,[[24,-28],[18,-15],[26,-16],[20,-4]],2.6,{c:c?OCHRE:INK,dry:.1,f:'out'});return[1,-50,1.05,1]},
 vane(g,c){roof(g,0,-34,66,28,c,[164,112,86]);wash(g,[[-28,-34],[28,-34],[27,0],[-27,0]],c?[226,204,170]:INK,c?.6:.14,{sharp:1});brush(g,[[-28,-33],[-27,0]],3);brush(g,[[28,-33],[27,0]],3);brush(g,[[0,-62],[0,-92]],2.4,{f:'even'});brush(g,[[-22,-80],[22,-80]],2,{f:'even'});brush(g,[[14,-85],[23,-80],[14,-75]],2);brush(g,[[-16,-94],[-4,-91],[6,-96],[9,-108]],6,{f:'swell',c:c?RED:INK});brush(g,[[-14,-93],[-22,-106],[-14,-108]],3.6,{f:'out',c:c?RED:INK});return[0,-17,.9]},
 field(g,c){for(let i=0;i<26;i++){const x=-48+i*3.8,h=20+J()*13;brush(g,[[x,0],[x+2,-h*.6],[x+7,-h]],1.7,{f:'out',a:.6,c:c?mix(OCHRE,INK,.15):INK})}if(c)wash(g,blob(0,-12,50,14),OCHRE,.5,{rim:0});brush(g,[[0,0],[0,-66]],3.4,{f:'even'});brush(g,[[-28,-50],[28,-52]],3,{f:'even'});wash(g,[[-22,-54],[22,-55],[15,-22],[-14,-20]],c?[106,130,152]:INK,c?.8:.4,{rim:.6});wash(g,blob(0,-68,13,12),PAPER,1.6,{rim:0});brush(g,[...blob(0,-68,13,12,9,.05),[13,-68]],2,{f:'even',dry:.3});brush(g,[[-20,-78],[20,-79]],3.6,{f:'swell'});wash(g,[[-10,-79],[-7,-93],[8,-92],[11,-79]],INK,.9);return[0,-67,.66]},
 house(g,c){for(const[x,w,h]of[[-24,38,26],[26,32,22],[2,46,34]]){wash(g,[[x-w/2,-h],[x+w/2,-h],[x+w/2,0],[x-w/2,0]],PAPER,1.5,{sharp:1,rim:0,j:1});wash(g,[[x-w/2,-h],[x+w/2,-h],[x+w/2,0],[x-w/2,0]],c?[232,206,166]:INK,c?.55:.14,{sharp:1,rim:1.2});brush(g,[[x-w/2,-h],[x-w/2,0]],2.4);brush(g,[[x+w/2,-h],[x+w/2,0]],2.4);roof(g,x,-h,w,h*.72,c,x===2?[172,98,78]:[116,124,140])}return[2,-17,.85]},
 cliff(g,c){const p=[[-40,0],[-36,-52],[-24,-92],[-2,-98],[18,-88],[14,-56],[30,-44],[42,0]];wash(g,p,INK,.5,{fade:[-98,10],rim:.5});if(c)wash(g,p,[172,150,164],.75,{fade:[-98,40],rim:0});brush(g,p.slice(0,5),7,{dry:.45});brush(g,p.slice(4),6,{dry:.45});for(let i=0;i<9;i++){const x=-26+J()*40,y=-84+J()*50;brush(g,[[x,y],[x+(J()-.5)*6,y+10],[x+(J()-.5)*8,y+24]],3,{dry:.7,f:'out',a:.4})}if(c)dots(g,-8,-94,30,8,12,2.4,GREEN,.9);return[-6,-45,.95]},
 bell(g,c){for(const x of[-21,21])brush(g,[[x*1.12,0],[x,-64]],5,{dry:.3,f:'even'});brush(g,[[-30,-58],[30,-58]],3.6);roof(g,0,-64,58,24,c,[104,122,128]);brush(g,[[0,-58],[0,-50]],2.4);const p=[[-9,-51],[9,-51],[14,-30],[17,-14],[-17,-14],[-14,-30]];wash(g,p,c?[150,142,84]:INK,c?.95:.55,{rim:.8});brush(g,[[-9,-51],[-14,-30],[-18,-13],[0,-11],[18,-13],[14,-30],[9,-51]],2.4,{f:'even'});brush(g,[[0,-11],[0,-4]],4);brush(g,[[-32,0],[32,0]],4,{dry:.4,f:'swell'});return[0,-31,.72]},
 bridge(g,c){if(c)wash(g,[[-50,-22],[0,-46],[50,-22],[50,-12],[0,-36],[-50,-12]],[180,86,66],.85,{rim:.4});brush(g,[[-54,-18],[-28,-36],[0,-42],[28,-36],[54,-18]],6,{dry:.35,f:'even'});brush(g,[[-54,-30],[-28,-50],[0,-56],[28,-50],[54,-30]],3,{f:'even'});for(const x of[-44,-24,0,24,44]){const y=-41+x*x*.0105;brush(g,[[x,y],[x,y-18]],3.4)}for(const x of[-34,34])brush(g,[[x,-32],[x*1.02,0]],4);water(g,-50,50,-4,6,c,[110,160,176]);return[0,-21,.9]},
 well(g,c){for(const x of[-23,23])brush(g,[[x,-26],[x,-62]],3.8,{f:'even'});roof(g,0,-60,60,22,c,[136,104,76]);brush(g,[[0,-60],[0,-40]],1.6,{f:'even'});const p=[[-28,-28],[28,-28],[25,0],[-25,0]];wash(g,p,PAPER,1.3,{sharp:1,rim:0,j:1});wash(g,p,c?[150,158,164]:INK,c?.7:.3,{sharp:1,rim:.6});wash(g,blob(0,-28,29,6),INK,.9);for(const[a,b,w]of[[-14,-20,12],[12,-18,14],[-2,-3,14]])brush(g,[[a-w/2,b],[a+w/2,b]],1.6,{a:.4});return[0,-12,.8]},
 light(g,c){ridge(g,[[-46,0],[-34,-14],[-8,-22],[22,-18],[46,0]],22,c,[142,150,124],{k:4});const p=[[-14,-18],[-9,-82],[9,-82],[14,-18]];wash(g,p,PAPER,1.6,{sharp:1,rim:0,j:1});wash(g,p,INK,.13,{sharp:1,rim:1.6});for(const y of[-32,-60])wash(g,[[-12.5,y],[12.5,y],[11.6,y-13],[-11.6,y-13]],c?RED:INK,c?.9:.6,{sharp:1,j:1});brush(g,[[-14,-18],[-9,-82]],2.8);brush(g,[[14,-18],[9,-82]],2.8);brush(g,[[-13,-83],[13,-83]],3);wash(g,blob(0,-91,7,7),c?[246,196,90]:PAPER,1.3,{rim:.3});brush(g,[[-8,-84],[-8,-98]],2);brush(g,[[8,-84],[8,-98]],2);roof(g,0,-98,16,12,c,RED);return[0,-52,.62]},
 island(g,c){water(g,-54,54,-4,8,c,[98,152,170]);ridge(g,[[-38,-6],[-28,-24],[-6,-36],[18,-30],[38,-6]],36,c,[206,184,130],{k:5,f:4});tree(g,12,-30,46,c,GREEN,{b:14,p:[[1,-.18,.17],[1,.2,.18],[1.04,0,.15]]});return[-6,-18,.85]},
 dune(g,c){for(const[p,h]of[[[[-54,0],[-30,-22],[4,-42],[14,-40],[54,0]],42],[[[-20,0],[14,-14],[38,-22],[56,-4]],22]]){wash(g,[...p,[p[p.length-1][0],1],[p[0][0],1]],c?[222,186,120]:INK,c?.8:.26,{fade:[-h,8],rim:.3});brush(g,p,4,{dry:.55,f:'swell'})}for(let i=0;i<6;i++)brush(g,[[-32+i*7,-6-i*3],[-18+i*8,-10-i*3.6],[-2+i*7,-8-i*3]],1.3,{f:'swell',a:.4});for(let i=0;i<4;i++)brush(g,[[10+i*3,-40],[13+i*4,-54-J()*6]],1.5,{f:'out',c:c?mix(GREEN,INK,.3):INK});return[4,-20,.95]},
 sea(g,c){for(let k=0;k<4;k++){const y=-8-k*13,w=52-k*4;if(c)wash(g,[[-w,y+9],[-w*.5,y-7],[0,y],[w*.5,y-9],[w,y+8]],[72,128,148],.5,{rim:0});brush(g,[[-w,y+4],[-w*.66,y-6],[-w*.34,y+3],[0,y-7],[w*.34,y+3],[w*.66,y-7],[w,y+3]],4-k*.5,{dry:.5,f:'swell'})}brush(g,[[14,-46],[24,-66],[40,-64],[42,-52],[34,-54]],4,{f:'swell'});dots(g,40,-60,22,14,12,1.8,[140,154,166],.7);return[-2,-24,1.05]},
 glacier(g,c){const p=[[-54,0],[-46,-50],[-30,-44],[-18,-78],[-2,-62],[14,-88],[26,-54],[40,-60],[54,0]];wash(g,p,c?[132,184,204]:INK,c?.6:.22,{sharp:1,rim:.8});brush(g,p,3.4,{raw:0,dry:.4,f:'even'});for(const q of[[[-18,-76],[-22,-40],[-14,-6]],[[14,-86],[8,-50],[16,-8]],[[-46,-48],[-38,-24]],[[40,-58],[34,-30]]])brush(g,q,2.4,{f:'out',a:.5,dry:.5});return[-1,-34,1]},
 wheel(g,c){wash(g,[[-42,-52],[2,-52],[2,0],[-42,0]],PAPER,1.3,{sharp:1,rim:0,j:1});wash(g,[[-42,-52],[2,-52],[2,0],[-42,0]],c?[226,204,166]:INK,c?.6:.15,{sharp:1,rim:1});brush(g,[[-42,-52],[-42,0]],3);brush(g,[[2,-52],[2,0]],3);roof(g,-20,-52,50,28,c,[120,112,96]);const o=[...Array(13)].map((_,i)=>[28+Math.cos(i/12*TAU)*25,-26+Math.sin(i/12*TAU)*25]);brush(g,o,4,{f:'even',c:c?[122,84,56]:INK});for(let i=0;i<8;i++){const a=i/8*TAU+.2;brush(g,[[28,-26],[28+Math.cos(a)*24,-26+Math.sin(a)*24]],2,{f:'even'});brush(g,[[28+Math.cos(a)*22,-26+Math.sin(a)*22],[28+Math.cos(a+.12)*30,-26+Math.sin(a+.12)*30]],3.4)}water(g,0,56,-1,5,c,[110,160,176]);return[-20,-26,.85]},
 gate(g,c){for(const x of[-44,-15,15,44]){brush(g,[[x,0],[x+(J()-.5)*3,-46]],6,{dry:.3,f:'even',c:c?[128,88,60]:INK})}for(const y of[-14,-34])brush(g,[[-54,y+2],[-10,y-2],[54,y+1]],5,{dry:.4,f:'even',c:c?[146,102,70]:INK});for(let i=0;i<10;i++){const x=-50+i*11;brush(g,[[x,0],[x+2,-8-J()*7]],1.6,{f:'out',c:c?GREEN:INK})}if(c)for(const x of[-30,2,32]){dots(g,x,-6,12,8,5,2.6,PLUM,.9)}return[0,-24,.8]},
 crater(g,c){wash(g,blob(0,-26,48,25,13,.05),c?[206,196,168]:INK,c?.5:.2,{rim:.9});brush(g,[[-48,-24],[-36,-44],[-6,-52],[30,-46],[48,-26]],6,{dry:.5,f:'swell'});brush(g,[[-46,-20],[-24,-3],[14,-1],[46,-20]],3.6,{dry:.5,f:'swell'});wash(g,blob(2,-24,33,15),INK,c?.12:.26,{rim:.4});dots(g,-40,-4,30,8,6,2.4);return[2,-25,1]},
 sea2(g,c){wash(g,blob(0,-20,50,17,14,.1),c?[164,170,190]:INK,c?.6:.4,{rim:.4,n:7,j:6});for(let i=0;i<4;i++)brush(g,[[-34+i*4,-10-i*6],[0,-13-i*6],[30-i*5,-9-i*6]],1.8,{f:'swell',a:.4,dry:.6});return[0,-20,1]},
 ridge(g,c){ridge(g,[[-54,0],[-38,-30],[-24,-26],[-8,-58],[8,-40],[26,-50],[54,0]],58,c,[212,204,178],{w:5});return[0,-22,.9]}
};
// one sprite with ink and one with colour, the same strokes in both
const SPR={};
const sprite=(kind,s,seed=0)=>{const k=kind+'|'+Math.round(s*40)+'|'+seed;if(SPR[k])return SPR[k];const w=150*s,h=165*s,o={w:150,h:165,face:null,pic:[]};for(let c=0;c<2;c++){const cv=canvas(w,h),g=cv.getContext('2d');g.scale(s,s);g.translate(75,140);J=rng(seed*97+kind.length*7+kind.charCodeAt(1));o.face=ART[kind](g,c);o.pic.push(cv)}return SPR[k]=o};

/* faces are alive, so they are drawn each time. m: ill, well, listen, asleep. dark faces sit on dark ink */
const face=(g,f,m,t,look=0)=>{const[x,y,s,dk]=f,c=dk?rgb(PAPER,.95):rgb(INK,.95);g.save();g.translate(x,y);g.scale(s,s);
 if(!dk){g.fillStyle=rgb(PAPER,.62);g.beginPath();g.ellipse(0,1,20,12,0,0,TAU);g.fill();g.fillStyle=rgb(PAPER,.5);g.beginPath();g.ellipse(0,1,16,9.5,0,0,TAU);g.fill()}
 g.strokeStyle=g.fillStyle=c;g.lineCap='round';g.lineWidth=2.1;const bl=(t%4.3)<.13||m==='asleep',L=(a)=>{g.beginPath();a.forEach((p,i)=>i?g.quadraticCurveTo(p[0],p[1],p[2],p[3]):g.moveTo(p[0],p[1]));g.stroke()};
 for(const e of[-1,1]){const ex=e*8.5+look*2.4;if(m==='well')L([[ex-3.4,-1.2],[ex,-6,ex+3.4,-1.2]]);else if(bl)L([[ex-3,-2],[ex,.4,ex+3,-2]]);else{g.beginPath();g.ellipse(ex,-2,2,m==='listen'?3.1:2.5,0,0,TAU);g.fill()}
  if(m==='ill')L([[ex-e*3.4,-9.4],[ex,-8.2,ex+e*4,-6.2]]);if(m==='listen')L([[ex-3,-8.6],[ex,-10.4,ex+3,-8.6]])}
 if(m==='well'){L([[-5+look,3],[look,8.6,5+look,3]]);g.fillStyle=rgb(PLUM,.5);for(const e of[-1,1]){g.beginPath();g.ellipse(e*14,3,3.6,2.3,0,0,TAU);g.fill()}}else if(m==='listen'){g.beginPath();g.ellipse(look,5,1.8,1.6,0,0,TAU);g.fill()}else if(m==='asleep')L([[-2,5],[0,6.4,2,5]]);else L([[-4+look,6.6],[look,3,4+look,6.6]]);g.restore()};

/* the doctor: a big hat, a bigger bag. a: walking, h: bending to listen */
const doctor=(g,x,y,s,dir,walk,listen)=>{g.save();g.translate(x,y);g.scale(s*dir,s);const st=Math.sin(walk*9)*(walk?3:0);g.lineCap='round';g.strokeStyle=rgb(INK,.95);g.lineWidth=2.4;g.beginPath();g.moveTo(-2,-8);g.lineTo(-3-st,0);g.moveTo(2,-8);g.lineTo(3+st,0);g.stroke();
 g.translate(0,walk?-Math.abs(Math.cos(walk*9))*1.5:0);g.save();g.rotate(listen?.18:0);
 g.fillStyle=rgb(INK,.9);g.beginPath();g.moveTo(-6,-6);g.quadraticCurveTo(-8,-18,-2,-22);g.lineTo(3,-22);g.quadraticCurveTo(8,-16,7,-6);g.closePath();g.fill();
 g.fillStyle='#ece2cc';g.beginPath();g.arc(1.5,-25,5,0,TAU);g.fill();g.lineWidth=1;g.stroke();g.fillStyle=rgb(INK);g.beginPath();g.arc(4,-25.5,.9,0,TAU);g.fill();
 g.fillStyle=rgb(INK,.95);g.beginPath();g.ellipse(1,-28.5,10,2.2,-.06,0,TAU);g.fill();g.beginPath();g.moveTo(-4,-29);g.lineTo(-3.4,-36);g.lineTo(5,-36.4);g.lineTo(6,-29);g.fill();g.fillStyle=rgb(RED);g.fillRect(-3.9,-31.4,9.7,1.9);g.strokeStyle=rgb(RED,.95);g.lineWidth=2;g.beginPath();g.moveTo(-1,-20.6);g.quadraticCurveTo(2,-18.6,5,-20.6);g.stroke();g.restore();
 g.save();g.translate(-11,-9);g.rotate(Math.sin(walk*9)*.1);g.fillStyle='#8c5a3c';g.strokeStyle=rgb(INK,.9);g.lineWidth=1.5;g.beginPath();g.moveTo(-8,8);g.lineTo(-9,-4);g.quadraticCurveTo(0,-9,8,-4);g.lineTo(8,8);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(0,-6,3.6,Math.PI,TAU);g.stroke();g.beginPath();g.moveTo(-9,-1);g.lineTo(8,-1);g.stroke();g.fillStyle='#e8d6a4';g.fillRect(-1.6,-2.6,3,3.6);g.restore();g.restore()};

/* the signs. ch 0 sound, 1 knock, 2 warmth; v '' is healthy. r: half its width */
const SGN_C=[[74,72,124],[128,82,44],INK];
const sign=(g,ch,v,x,y,r,a=1,t=0)=>{g.save();g.translate(x,y);g.scale(r/10,r/10);g.lineCap=g.lineJoin='round';g.globalAlpha*=a;const ln=(w,c)=>{g.lineWidth=w;g.strokeStyle=c},P=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
 if(!v){ln(1.8,rgb(INK,.38));if(ch===0){g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(-3.5,-3,0,0);g.quadraticCurveTo(3.5,3,7,0);g.stroke()}else if(ch===1){g.fillStyle=rgb(INK,.34);g.beginPath();g.arc(0,0,3.6,0,TAU);g.fill()}else{g.beginPath();g.moveTo(-5,4);g.quadraticCurveTo(-4,-5,5,-5);g.quadraticCurveTo(5,4,-5,4);g.stroke()}g.restore();return}
 if(ch===0){const c=rgb(SGN_C[0]);ln(2.5,c);g.fillStyle=c;
  if(v==='g'){for(const[bx,by,q]of[[-6,2,3.2],[0,-3.4,4],[6.2,3,2.7]]){g.beginPath();g.arc(bx,by,q,0,TAU);g.stroke()}}
  else if(v==='r')P([[-9,3],[-6,-5],[-3,5],[0,-5],[3,5],[6,-5],[9,3]]);
  else if(v==='h')P([[-9,4],[-4,4],[-1.6,-8],[1.6,4],[9,4]]);
  else if(v==='q'){for(const q of[-7,0,7]){g.beginPath();g.arc(q,1,1.9,0,TAU);g.fill()}}
  else{g.beginPath();for(let i=0;i<=40;i++){const u=i/40*TAU*2.5,q=.8+i*.2;g.lineTo(Math.cos(u)*q,Math.sin(u)*q)}g.stroke()}}
 else if(ch===1){const c=rgb(SGN_C[1]);ln(2.7,c);g.fillStyle=c;if(v==='o'){g.beginPath();g.arc(0,0,7,0,TAU);g.stroke()}else for(const[bx,by,q]of[[-5,-4,3.2],[5,-3,2.6],[-1,5,3.4]]){g.beginPath();g.arc(bx,by,q,0,TAU);g.fill()}}
 else if(v==='c'){ln(2.3,rgb(BLUE));for(let i=0;i<3;i++){const u=i*Math.PI/3+Math.PI/2,cx=Math.cos(u),sy=Math.sin(u);P([[-cx*8.5,-sy*8.5],[cx*8.5,sy*8.5]]);for(const e of[-1,1])P([[e*cx*5-sy*2.4,e*sy*5+cx*2.4],[e*cx*6.6,e*sy*6.6],[e*cx*5+sy*2.4,e*sy*5-cx*2.4]])}}
 else{g.fillStyle=rgb(RED);g.beginPath();g.moveTo(0,-9.5);g.quadraticCurveTo(8,-1,6,4);g.quadraticCurveTo(4,9,0,9);g.quadraticCurveTo(-6,9,-6.4,3);g.quadraticCurveTo(-6,-1,-3,-3);g.quadraticCurveTo(-1,-5,0,-9.5);g.fill();g.fillStyle='rgba(248,212,140,.95)';g.beginPath();g.ellipse(-.3,5,2.4,3.3,0,0,TAU);g.fill()}
 g.restore()};

/* what is in the bag, about 40 wide */
const TOOL={
 frog(g){brush(g,[[-16,16],[2,-2]],3.6,{f:'even',c:[120,80,50]});wash(g,blob(8,-8,11,10),PAPER,1,{rim:0});brush(g,[...Array(11)].map((_,i)=>[8+Math.cos(i/10*TAU)*11,-8+Math.sin(i/10*TAU)*9]),2.6,{f:'even'});for(let i=-2;i<3;i++){brush(g,[[8+i*4,-15],[8+i*3,0]],.9,{f:'even',a:.6});brush(g,[[-1,-8+i*3],[17,-8+i*3]],.9,{f:'even',a:.6})}},
 chill(g){wash(g,[[-12,-4],[12,-4],[8,13],[-8,13]],PAPER,1.4,{rim:0});wash(g,[[-12,-4],[12,-4],[8,13],[-8,13]],BLUE,.6);brush(g,[[-13,-4],[13,-4]],2.6,{f:'even'});brush(g,[[11,0],[18,2],[9,9]],2.4,{f:'even'});brush(g,[[-10,15],[10,15]],2.6);for(const x of[-5,3])brush(g,[[x,-8],[x+3,-12],[x-1,-16],[x+2,-20]],1.7,{f:'out',a:.6})},
 tickle(g){wash(g,[[-11,-7],[11,-7],[13,4],[10,15],[-10,15],[-13,4]],OCHRE,1.1,{rim:.8});brush(g,[[-12,-8],[12,-8]],4.4,{f:'even',dry:.1});brush(g,[[4,-10],[13,-20]],2.6,{f:'even'});wash(g,[[-7,-1],[7,-1],[7,8],[-7,8]],PAPER,1.6,{sharp:1,rim:0});dots(g,0,3,8,5,3,1.6)},
 fever(g){for(let i=0;i<7;i++){const a=-Math.PI*.92+i*Math.PI*.84/6,b=a+Math.PI*.13;wash(g,[[0,12],[Math.cos(a)*22,12+Math.sin(a)*24],[Math.cos(b)*22,12+Math.sin(b)*24]],i%2?PLUM:PAPER,i%2?.7:1,{sharp:1,j:.6,rim:.4});brush(g,[[0,12],[Math.cos(a)*22,12+Math.sin(a)*24]],1.4,{f:'even'})}brush(g,[[0,10],[0,17]],3)},
 belly(g){wash(g,blob(0,0,10,9),PAPER,1.4,{rim:0});for(let i=0;i<6;i++){const a=i/6*TAU;wash(g,[[0,0],[Math.cos(a)*10,Math.sin(a)*9],[Math.cos(a+.5)*10,Math.sin(a+.5)*9]],GREEN,.9,{sharp:1,j:1,rim:0})}brush(g,[...Array(9)].map((_,i)=>[Math.cos(i/8*TAU)*10,Math.sin(i/8*TAU)*9]),2,{f:'even'});for(const s of[-1,1])wash(g,[[s*10,0],[s*20,-8],[s*18,0],[s*20,8]],GREEN,.7,{sharp:1})},
 snore(g){wash(g,[[-18,-7],[0,-10],[18,-7],[16,2],[18,11],[0,9],[-18,11],[-16,2]],PAPER,1.6,{rim:0});wash(g,[[-18,-7],[0,-10],[18,-7],[16,2],[18,11],[0,9],[-18,11],[-16,2]],[150,140,180],.5,{rim:1});brush(g,[[-18,-7],[0,-10],[18,-7],[16,2],[18,11],[0,9],[-18,11],[-16,2],[-18,-7]],2,{f:'even'});brush(g,[[-6,-3],[0,1],[6,-2]],1.6,{a:.6})},
 empty(g){wash(g,[[-17,-2],[17,-2],[10,13],[-10,13]],[176,110,72],1,{rim:.7});wash(g,blob(0,-2,17,4.6),OCHRE,1.2,{rim:.6});brush(g,[[-18,-2],[0,3],[18,-2]],2.2,{f:'even'});dots(g,0,-2,20,4,5,1.7,GREEN,1);for(const x of[-6,4])brush(g,[[x,-9],[x+3,-13],[x-1,-17],[x+2,-21]],1.7,{f:'out',a:.6});brush(g,[[-8,15],[8,15]],2.4)},
 loose(g){for(let i=0;i<5;i++)brush(g,[[-12,-8+i*5],[0,-5+i*5],[12,-9+i*5]],3.4,{f:'even',c:i%2?[168,120,76]:[146,98,60],dry:.3});brush(g,[[-13,-12],[0,-14],[13,-12]],2.6,{f:'even'});brush(g,[[-13,14],[0,17],[13,13]],2.6,{f:'even'});brush(g,[[12,8],[20,10],[17,17],[22,20]],1.8,{f:'even',c:[146,98,60]})},
 hic(g){wash(g,blob(0,0,16,18,10,.06),PAPER,1.6,{rim:0});wash(g,blob(0,0,16,18,10,.06),RED,.8,{rim:1});for(const s of[-1,1]){brush(g,[[s*11,-13],[s*16,-24]],4,{f:'out'});wash(g,blob(s*6,-3,4,3.4),PAPER,2,{rim:0});g.fillStyle=rgb(INK);g.beginPath();g.arc(s*6,-3,1.8,0,TAU);g.fill();brush(g,[[s*2,-7],[s*11,-12]],2.8)}wash(g,[[-9,7],[9,7],[6,13],[-6,13]],INK,1.3,{sharp:1});for(const x of[-5,0,5])wash(g,[[x-2,7],[x+2,7],[x,11]],PAPER,2.4,{sharp:1,j:0,rim:0})},
 shy(g){for(const s of[-1,1]){g.save();g.scale(s,1);wash(g,[[3,12],[3,-6],[6,-17],[10,-17],[10,-4],[15,-10],[17,-6],[13,8],[10,14]],[232,192,160],1.3,{rim:.3});brush(g,[[3,12],[3,-6],[6,-17],[10,-16],[10,-4],[16,-10],[13,8],[10,14]],1.8,{f:'even'});brush(g,[[14,-18],[19,-23]],1.8,{f:'out'});brush(g,[[18,-12],[24,-15]],1.8,{f:'out'});g.restore()}},
 tune(g){brush(g,[[0,-20],[0,-12]],4,{f:'even',c:[120,80,50]});wash(g,[[-5,-11],[5,-11],[8,0],[14,9],[-14,9],[-8,0]],OCHRE,1.1,{rim:.6});brush(g,[[-14,9],[-8,0],[-5,-11],[5,-11],[8,0],[14,9]],2,{f:'even'});brush(g,[[-15,9],[15,9]],2.6,{f:'even'});g.fillStyle=rgb(INK);g.beginPath();g.arc(0,13,3,0,TAU);g.fill()},
 sulk(g){const p=[[-14,16],[-10,2],[-2,-12],[12,-20],[13,-8],[5,4],[-6,11]];wash(g,p,BLUE,.8,{rim:.7});brush(g,[[-18,20],[-6,6],[4,-6],[12,-20]],2.2,{f:'out'});for(let i=0;i<6;i++){const x=-8+i*3.4,y=8-i*4.6;brush(g,[[x,y],[x+6,y-1]],1,{f:'out',a:.6});brush(g,[[x,y],[x-2,y-6]],1,{f:'out',a:.6})}},
 hello(g){brush(g,[[-14,6],[14,5]],3.8,{f:'swell'});wash(g,[[-9,5],[-8,-13],[8,-14],[9,5]],INK,1.1,{rim:.4});wash(g,[[-9,1],[9,0],[9,-4],[-9,-3]],RED,1.2,{sharp:1,rim:0});for(const[x,y]of[[-17,-8],[-13,-16],[16,-9]])brush(g,[[x*.86,y*.86],[x*1.15,y*1.2]],1.8,{f:'out'})}
};
/* what came out, about 40 wide */
const L_=(g,p,w=2,c=INK,a=.9)=>brush(g,p,w,{f:'even',c,a,dry:.15}),frogArt=(g,c)=>{wash(g,blob(0,4,13,9),c,1,{rim:.6});for(const s of[-1,1]){wash(g,blob(s*7,-6,4,4),c,1.1);g.fillStyle=rgb(INK);g.beginPath();g.arc(s*7,-6.5,1.7,0,TAU);g.fill();L_(g,[[s*8,8],[s*17,6],[s*12,13]],2.6,mix(c,INK,.3))}L_(g,[[-6,3],[0,6],[6,3]],1.6)};
const THING={frog:g=>frogArt(g,GREEN),frog2:g=>{frogArt(g,OCHRE);L_(g,[[-9,-13],[9,-13]],3);L_(g,[[-5,-14],[-5,-20],[5,-20],[5,-14]],2.4)},
 boot(g){const p=[[-9,-17],[4,-17],[5,2],[16,6],[17,14],[-10,14]];wash(g,p,[130,84,54],1.1);L_(g,[...p,p[0]]);L_(g,[[-11,15],[18,15]],3.4);for(const y of[-9,-3])L_(g,[[-3,y],[5,y-2]],1.4)},
 brolly(g){wash(g,[[-19,2],[-14,-10],[0,-17],[14,-10],[19,2],[9,-1],[0,3],[-9,-1]],RED,1);L_(g,[[-19,2],[-14,-10],[0,-17],[14,-10],[19,2]]);L_(g,[[0,-20],[0,15],[5,19],[8,14]],2)},
 key(g){L_(g,[...Array(10)].map((_,i)=>[-9+Math.cos(i/9*TAU)*7,-7+Math.sin(i/9*TAU)*7]),3.4,OCHRE);L_(g,[[-4,-2],[14,14]],3.4,OCHRE);L_(g,[[9,10],[13,5]],3,OCHRE);L_(g,[[13,14],[17,9]],3,OCHRE)},
 kite(g){const p=[[4,-20],[16,-4],[0,12],[-11,-6]];wash(g,p,PLUM,.9,{sharp:1});L_(g,[...p,p[0]]);L_(g,[[4,-20],[0,12]],1.4);L_(g,[[-11,-6],[16,-4]],1.4);L_(g,[[0,12],[-7,16],[-2,20],[-10,23]],1.6);L_(g,[[-2,-6],[2,-4]],1.6);L_(g,[[7,-4],[11,-6]],1.6)},
 letter(g){wash(g,[[-17,-10],[17,-10],[17,12],[-17,12]],PAPER,1.6,{sharp:1});L_(g,[[-17,-10],[17,-10]]);L_(g,[[17,-10],[17,12]]);L_(g,[[17,12],[-17,12]]);L_(g,[[-17,12],[-17,-10]]);L_(g,[[-17,-10],[0,3]],1.6);L_(g,[[0,3],[17,-10]],1.6);wash(g,blob(0,3,4,4),RED,1.6)},
 snail(g){L_(g,[...Array(22)].map((_,i)=>[2+Math.cos(i*.6)*i*.55,-3+Math.sin(i*.6)*i*.55]),2.6,[140,92,64]);L_(g,[[-18,10],[0,11],[14,10]],5,OCHRE);L_(g,[[-15,9],[-18,-2]],3,OCHRE);L_(g,[[-18,-2],[-22,-8]],1.4);L_(g,[[-17,-2],[-16,-9]],1.4);for(const y of[-6,0,6])L_(g,[[16,y],[23,y]],1.2,INK,.5)},
 cup(g){TOOL.chill(g)},sock(g){const p=[[-6,-18],[6,-18],[6,2],[16,9],[12,16],[0,13],[-6,4]];wash(g,p,PLUM,.9);L_(g,[...p,p[0]]);for(const y of[-13,-8])L_(g,[[-6,y],[6,y]],2.4,PAPER)},
 comma(g){wash(g,blob(0,-5,8,8),INK,1.4);brush(g,[[7,-4],[6,6],[-5,17]],7,{f:'out'})},whistle(g){wash(g,blob(4,3,11,10),[150,158,166],1.1);wash(g,[[-19,-7],[4,-7],[4,1],[-19,1]],[150,158,166],1,{sharp:1});L_(g,[[-19,-7],[5,-7],[14,0],[13,9],[4,13],[-5,8],[-6,1],[-19,1],[-19,-7]]);L_(g,[[-7,-7],[-4,-2],[0,-7]],2)},
 goose(g){wash(g,blob(3,6,15,9),PAPER,1.6);L_(g,[[-9,2],[-13,-8],[-9,-17],[-14,-18]],5.4,[226,220,206]);L_(g,[[-9,3],[-10,-8],[-7,-17],[-14,-21],[-22,-16]],1.8);L_(g,[[-14,-16],[-22,-16]],3,OCHRE);g.fillStyle=rgb(INK);g.beginPath();g.arc(-12,-18,1.3,0,TAU);g.fill();L_(g,[[-10,8],[2,15],[17,9],[19,-1],[8,-2]],2);L_(g,[[0,14],[-1,20]],2,OCHRE);L_(g,[[7,14],[7,20]],2,OCHRE)},
 button(g){wash(g,blob(0,0,16,16,12,.03),[106,132,158],1.1,{rim:.9});for(const[x,y]of[[-4,-4],[4,-4],[-4,4],[4,4]]){g.fillStyle=rgb(INK);g.beginPath();g.arc(x,y,2,0,TAU);g.fill()}L_(g,[[-4,-4],[4,4]],1.6,PAPER);L_(g,[[4,-4],[-4,4]],1.6,PAPER)},
 moth(g){for(const s of[-1,1]){wash(g,[[s*2,-3],[s*18,-15],[s*19,-1],[s*4,5]],[190,168,136],1);wash(g,[[s*2,3],[s*14,6],[s*10,15],[s*2,9]],[168,140,110],1);wash(g,blob(s*12,-6,3,3),INK,.9);L_(g,[[s,-9],[s*7,-19]],1.2)}L_(g,[[0,-9],[0,12]],4.4)},
 hat(g){L_(g,[[-19,9],[19,8]],4);wash(g,[[-11,8],[-10,-13],[-2,-13],[1,-7],[5,-12],[10,-14],[11,8]],[92,96,110],1.2);L_(g,[[-11,4],[11,3]],3.4,RED)},fish(g){wash(g,[[-17,0],[-4,-9],[10,-3],[19,-9],[17,0],[19,9],[10,3],[-4,9]],[226,128,84],1);L_(g,[[-17,0],[-4,-9],[10,-3],[19,-9]]);L_(g,[[-17,0],[-4,9],[10,3],[19,9]]);g.fillStyle=rgb(INK);g.beginPath();g.arc(-9,-2,1.7,0,TAU);g.fill();L_(g,[[-12,-6],[-7,-7]],1.4)},
 spoon(g){wash(g,blob(-7,-9,7,9),[176,180,184],1.3,{rim:1});L_(g,[[-3,-2],[13,18]],3.4,[120,124,130])},duet(g){for(const[x,y]of[[-9,10],[8,6]]){wash(g,blob(x,y,5,4),INK,1.4);L_(g,[[x+4,y],[x+4,y-22]],2)}L_(g,[[-5,-12],[12,-16]],4.4)},
 tues(g){wash(g,[[-15,-13],[15,-13],[15,15],[-15,15]],PAPER,1.6,{sharp:1});wash(g,[[-15,-13],[15,-13],[15,-5],[-15,-5]],RED,1.2,{sharp:1});L_(g,[[-15,-13],[15,-13],[15,15],[-15,15],[-15,-13]]);L_(g,[[-6,1],[6,1]],2.8);L_(g,[[0,1],[0,11]],2.8);for(const x of[-8,8])L_(g,[[x,-17],[x,-10]],2.4)},
 summer(g){wash(g,blob(0,0,10,10),[240,178,72],1.3);for(let i=0;i<9;i++){const a=i/9*TAU;L_(g,[[Math.cos(a)*13,Math.sin(a)*13],[Math.cos(a)*20,Math.sin(a)*20]],2.6,OCHRE)}},
 sorry(g){wash(g,[[-18,-13],[18,-13],[18,7],[2,7],[-5,15],[-6,7],[-18,7]],PAPER,1.7,{sharp:1,rim:1.2});L_(g,[[-18,-13],[18,-13],[18,7],[2,7],[-5,15],[-6,7],[-18,7],[-18,-13]],1.8);L_(g,[[-11,-3],[-7,-6],[-3,-1],[1,-5],[5,-1],[11,-4]],2.2)},
 sea(g){wash(g,[[-12,-10],[12,-10],[14,14],[-14,14]],PAPER,1,{rim:.8});wash(g,[[-13,1],[-5,-3],[4,2],[13,-2],[14,14],[-14,14]],BLUE,1);L_(g,[[-13,1],[-5,-4],[4,2],[13,-3]],2);wash(g,[[-9,-19],[9,-19],[9,-11],[-9,-11]],[170,124,84],1.2,{sharp:1});L_(g,[[-12,-10],[-14,14],[14,14],[12,-10]],1.8)},
 star(g){const p=[...Array(10)].map((_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:19;return[Math.cos(a)*r,Math.sin(a)*r]});wash(g,p,[244,196,92],1.4,{sharp:1,rim:.9});L_(g,[...p,p[0]],1.6)}
};
const GIFTART={ear(g){L_(g,[[-6,-12],[4,-17],[12,-8],[8,4],[2,9],[0,17],[-7,13]],3.4);L_(g,[[-1,-7],[5,-9],[5,0],[0,3]],2.4)},mitts(g){wash(g,[[-9,15],[-10,-6],[-3,-17],[7,-14],[8,-2],[15,-8],[17,-2],[9,8],[8,15]],RED,1);L_(g,[[-10,14],[9,14]],5,PAPER)},knock(g){L_(g,[[-14,16],[6,-6]],4.4,[130,88,58]);L_(g,[[-2,-14],[14,2]],9,[90,92,100]);for(const r of[1,1.5])L_(g,[[12*r,-14*r],[17*r,-8*r]],1.6)},opinion(g){for(const x of[-10,8]){wash(g,blob(x,-6,7,7),PAPER,1.6);L_(g,[[x-9,-11],[x+9,-11]],3);L_(g,[[x-4,-13],[x+5,-13]],6);L_(g,[[x-7,15],[x,3],[x+7,15]],4)}},crow(g){wash(g,[[-16,-6],[-6,-15],[4,-8],[19,9],[2,9],[-8,3]],INK,1.4);L_(g,[[-14,-8],[-22,-5]],3,OCHRE);g.fillStyle=rgb(PAPER);g.beginPath();g.arc(-9,-9,1.6,0,TAU);g.fill();L_(g,[[-1,9],[-2,17]],1.8);L_(g,[[4,9],[5,17]],1.8)},
 fly(g){wash(g,blob(0,6,15,13),[246,206,100],.6,{rim:0});wash(g,blob(0,6,7,8),[246,196,80],1.5);L_(g,[[0,-3],[0,-10]],6);for(const s of[-1,1]){L_(g,[[s*2,-4],[s*13,-15]],5,[180,186,190]);L_(g,[[s,-12],[s*5,-19]],1.2)}},light(g){wash(g,[[-14,14],[-15,-4],[0,-10],[14,-4],[14,14]],[150,100,68],1);L_(g,[[-6,-8],[-5,-15],[5,-15],[6,-8]],2.4);L_(g,[[-15,2],[14,2]],2);L_(g,[[14,-14],[20,-20]],4,PAPER);L_(g,[[13,-12],[22,-22]],1.6)},plum(g){wash(g,[[-15,-12],[15,-12],[12,14],[-12,14]],[96,120,140],1,{rim:.8});L_(g,[[-15,-12],[15,-12]],3);for(const x of[-6,6])wash(g,blob(x,-15,5,5),PLUM,1.1)}};
const PIC={};const stamp=(set,id,s)=>{const k=id+(set===TOOL?'t':set===THING?'f':'g')+Math.round(s*30);if(PIC[k])return PIC[k];const c=canvas(56*s,56*s),g=c.getContext('2d');g.scale(s,s);g.translate(28,28);J=rng(k.length*31+k.charCodeAt(0));(set[id])(g);return PIC[k]=c};

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,nextNote=0,noteN=0;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.7;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running'&&alive)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type='sine',at=0,to=0,soft=.006)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+soft);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(d,v,f,q=.8,at=0,to=0,soft=.008)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,n=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;n.loop=true;w.type='bandpass';w.frequency.setValueAtTime(f,t);if(to)w.frequency.exponentialRampToValueAtTime(to,t+d);w.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+soft);g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(w);w.connect(g);g.connect(OUT);n.start(t,Math.random()*.7);n.stop(t+d+.03)};
const PENTA=[0,2,4,7,9],hz=n=>220*Math.pow(2,(PENTA[((n%5)+5)%5]+12*Math.floor(n/5))/12);
const pluck=(n,v=.12,at=0,d=1.3)=>{const f=hz(n);tone(f,d,v,'triangle',at,0,.003);tone(f*2.005,d*.5,v*.35,'sine',at);tone(f*3.01,d*.2,v*.16,'sine',at)};
// what a place sounds like through the stethoscope
const HEAR={'':()=>{tone(92,.14,.34,'sine',0,60);tone(84,.13,.24,'sine',.2,56)},g:()=>{for(let i=0;i<4;i++)tone(230+Math.random()*320,.1,.18,'sine',i*.11+Math.random()*.03,520+Math.random()*500)},r:()=>{puff(.42,.34,300,2.4,0,560,.12);for(let i=0;i<7;i++)tone(66+i*3,.05,.11,'sawtooth',.03+i*.052)},h:()=>{tone(300,.09,.26,'triangle',.1,820);puff(.05,.14,1500,1,.1)},q:()=>{tone(1900,.03,.012,'sine',.2)},m:()=>{[0,2,1,3].forEach((n,i)=>tone(hz(n+2),.2,.11,'triangle',i*.14,0,.03))}};
const SND={
 knock:v=>{if(v==='o'){tone(150,.6,.4,'sine',0,120);tone(301,.4,.12,'sine',0,250)}else if(v==='r'){tone(420,.05,.2,'square',0,300);for(let i=0;i<5;i++)tone(700+Math.random()*700,.04,.13,'triangle',.06+i*.06)}else{tone(190,.09,.4,'triangle',0,110);puff(.04,.2,900)}},
 warm:v=>{if(v==='h')puff(.5,.2,900,1.2,0,1800,.15);else if(v==='c')[9,11,12].forEach((n,i)=>pluck(n+2,.05,i*.07,.7));else puff(.35,.07,500,.8,0,0,.12)},
 pick:()=>{pluck(7,.08,0,.4);puff(.05,.14,2400)},put:()=>pluck(5,.06,0,.3),dab:k=>{tone(260+k*90,.1,.2,'triangle',0,380+k*110);puff(.05,.12,1600)},pour:()=>puff(.12,.07,1300,2.5,0,1700,.03),rub:()=>puff(.09,.16,2100,1.1,0,2900),
 pop:()=>{tone(210,.16,.4,'sine',0,760);puff(.08,.26,1200)},cure:n=>{const a=[0,2,4,5,7,9,10,12];a.slice(0,4+n).forEach((k,i)=>pluck(k+2,.15,.12+i*.11,1.8));tone(hz(-3),2.4,.1,'sine',.1,0,.4)},
 bloom:i=>pluck(5+i*2,.09,0,1.4),quiet:()=>{tone(330,.5,.1,'sine',0,220);puff(.6,.1,700,.8,0,300,.1)},back:()=>{pluck(1,.12,0,.6);pluck(-1,.12,.14,.8)},odd:()=>{tone(230,.14,.16,'triangle',0,330);tone(330,.3,.16,'triangle',.14,140)},
 frog:()=>{for(let i=0;i<2;i++){tone(150,.12,.2,'sawtooth',i*.17,230);tone(300,.12,.08,'square',i*.17,460)}},hello:()=>[7,9,8,10,12].forEach((n,i)=>pluck(n,.14,i*.1,.9)),
 cough:v=>{puff(.16,.5*v,420,.9,0,200);tone(150,.14,.24*v,'sawtooth',0,90);puff(.2,.42*v,380,.9,.24,170);tone(140,.16,.2*v,'sawtooth',.24,80)},
 page:()=>puff(.14,.16,1900,.6,0,800),turn:()=>{for(let i=0;i<5;i++)pluck(i*2,.06,i*.05,.6)},flower:i=>pluck(8+i*2,.12,0,1.2),gift:()=>[0,4,7,9,12,14].forEach((n,i)=>pluck(n,.14,i*.09,2)),step:()=>puff(.03,.03,600)
};
// a few notes and a lot of nothing between them
const music=()=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime;if(nextNote<t-.5)nextNote=t+.6;while(nextNote<t+.25){const r=rng(noteN*37+(S?S.id*7:3)),q=r(),dark=S&&S.dark,at=nextNote-t;if(q<.62&&!(press&&!press.off&&S&&scr==='case'))pluck(Math.floor(r()*8)+(dark?-4:1),.03+r()*.025,at,2.2);if(noteN%8===0)tone(hz(dark?-7:-5)/1,3.4,.035,'sine',at,0,.7);nextNote+=[.42,.42,.84,1.26][Math.floor(r()*4)];noteN++}};

/* ---------- the paper */
const cv=document.getElementById('scroll'),g2=cv.getContext('2d'),calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
let W=390,H=844,Z=1,dpr=1,it=0,ib=0,Hb=800,wide=false,L=null,now=0,g=g2,buttons=[],bgs={},still_=()=>calm&&calm.matches;
const FONT='Georgia,"Iowan Old Style","Palatino Linotype",serif';
const text=(t,x,y,size,o={})=>{g.font=`${o.i?'italic ':''}${o.b?'700 ':''}${size}px ${FONT}`;g.textAlign=o.al||'center';g.textBaseline=o.base||'middle';if(o.halo){g.lineJoin='round';g.lineWidth=4;g.strokeStyle=o.halo===1?rgb(PAPER,.85):o.halo;g.strokeText(t,x,y)}g.fillStyle=o.c||rgb(INK,.95);g.fillText(t,x,y)};
const wrap=(t,w,size,o={})=>{g.font=`${o.i?'italic ':''}${o.b?'700 ':''}${size}px ${FONT}`;const out=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(l&&g.measureText(n).width>w){out.push(l);l=q}else l=n}out.push(l);return out};
const slip=(x,y,w,h,o={})=>{const r=o.r||9;g.fillStyle=o.sh||'rgba(40,36,30,.16)';g.beginPath();g.roundRect(x+1,y+3,w,h,r);g.fill();g.fillStyle=o.c||'#fbf6ea';g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.lineWidth=o.lw||1.2;g.strokeStyle=o.l||rgb(INK,.35);g.stroke()};
// the empty paper with far hills. col: how it looks when everybody is well
const paper=(v,dark,col,moon)=>{const k=[v,dark,col,moon,W,H,it,ib].join();if(bgs[k])return bgs[k];const ks=Object.keys(bgs);if(ks.length>5)delete bgs[ks[0]];const q=Math.min(dpr,1.5),c=canvas(W*q,H*q),x=c.getContext('2d');x.scale(q,q);J=rng(v*31+7);const base=dark?[176,186,192]:[240,232,216];x.fillStyle=rgb(base);x.fillRect(0,0,W,H);
 if(dark){const G=x.createLinearGradient(0,0,0,H*.8);G.addColorStop(0,rgb([70,84,104],.95));G.addColorStop(.5,rgb([112,126,142],.6));G.addColorStop(1,rgb([190,196,196],0));x.fillStyle=G;x.fillRect(0,0,W,H)}
 for(let i=0;i<26;i++){x.fillStyle=rgb(i%2?[255,250,238]:[214,200,174],dark?.03:.09);x.beginPath();x.ellipse(J()*W,J()*H,60+J()*180,30+J()*90,J()*3,0,TAU);x.fill()}
 x.lineWidth=.7;for(let i=0;i<W*H/2600;i++){const a=J()*W,b=J()*H,l=5+J()*16,t=J()*3;x.strokeStyle=rgb(J()<.5?[150,130,100]:[255,252,244],.05+J()*.1);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(t)*l*.5+2,b+Math.sin(t)*l*.5-2,a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}
 const y0=it+56,h=Hb-y0,tint=v<7?VAL[v].c:[200,190,160];
 if(moon){const r=Math.min(W*.62,h*.66,520),cx=W/2,cy=y0+h*.36;const G=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.5);G.addColorStop(0,'rgba(250,244,222,.5)');G.addColorStop(1,'rgba(250,244,222,0)');x.fillStyle=G;x.fillRect(0,0,W,H);wash(x,blob(cx,cy,Math.max(r,W*.5),r,26,.012),[248,242,224],1.8,{rim:.2,n:6});for(let i=0;i<9;i++)wash(x,blob(cx+(J()-.5)*r*1.5,cy+(J()-.5)*r*1.3,r*(.06+J()*.16),r*(.04+J()*.1)),[168,166,164],.18,{rim:.6});if(col)wash(x,blob(cx,cy,Math.max(r,W*.5),r,26,.012),[250,226,150],.5,{rim:0})}
 else{const n=wide?4:2;for(let z=0;z<3;z++){for(let i=0;i<n+z;i++){const mw=(W/(n+z))*(1.1+J()*.8),cx=(i+.2+J()*.6)*W/(n+z),top=y0+h*(.04+z*.13+J()*.12),bot=top+h*(.2+J()*.16),s=z+1,p=[[cx-mw*.6,bot],[cx-mw*.32,top+(bot-top)*.55],[cx-mw*.12,top+(bot-top)*.14],[cx,top],[cx+mw*.16,top+(bot-top)*.3],[cx+mw*.34,top+(bot-top)*.5],[cx+mw*.62,bot]];const PG=x.createLinearGradient(0,top,0,bot);PG.addColorStop(0,rgb(dark?[128,142,156]:base,.96));PG.addColorStop(.6,rgb(dark?[140,152,164]:base,.8));PG.addColorStop(1,rgb(base,0));x.fillStyle=PG;x.beginPath();along(p,6).forEach(q=>x.lineTo(q[0],q[1]));x.fill();wash(x,p,col?mix(tint,INK,.12):dark?[52,62,80]:INK,(col?.42:.2)+z*.07,{fade:[top,bot],rim:0,j:8});brush(x,p.slice(1,6),7+s*2,{a:.13+z*.06,dry:.85,f:'swell'});for(let j=0;j<5;j++){const t=.3+J()*.4,q=along(p,8),e=q[Math.floor(q.length*t)],sd=t>.5?1:-1,l=(bot-top)*(.12+J()*.22);brush(x,[[e[0],e[1]+4],[e[0]+sd*l*.25,e[1]+l*.5],[e[0]+sd*l*.6,e[1]+l]],4+J()*6,{a:.07+z*.03,dry:.8,f:'out'})}}}
  for(let i=0;i<5;i++){const y=y0+h*(.5+i*.1),w=W*(.5+J()*.5),cx=J()*W;brush(x,[[cx-w/2,y],[cx-w*.2,y-5],[cx+w*.2,y+4],[cx+w/2,y-1]],5+J()*9,{a:.07,dry:.7,f:'swell'});if(col)wash(x,blob(cx,y+8,w*.5,20),tint,.28,{rim:0})}
  if(col)wash(x,[[-20,y0+h*.56],[W*.3,y0+h*.5],[W*.7,y0+h*.58],[W+20,y0+h*.52],[W+20,H+20],[-20,H+20]],tint,.3,{fade:[y0+h*.45,H],rim:0})}
 const G=x.createLinearGradient(0,Hb-90,0,H);G.addColorStop(0,rgb([222,210,186],0));G.addColorStop(1,rgb(dark?[150,152,150]:[214,200,174],.75));x.fillStyle=G;x.fillRect(0,Hb-90,W,H-Hb+90);
 x.strokeStyle=rgb(INK,.07);x.lineWidth=1;return bgs[k]=c};
let MIST=null;const mist=()=>{if(MIST)return MIST;const c=canvas(256,90),x=c.getContext('2d');x.scale(1,.35);const G=x.createRadialGradient(128,128,8,128,128,126);G.addColorStop(0,'rgba(246,240,226,.95)');G.addColorStop(.5,'rgba(246,240,226,.5)');G.addColorStop(1,'rgba(246,240,226,0)');x.fillStyle=G;x.fillRect(0,0,256,256);return MIST=c};

/* where everything goes. Far places are higher on the paper; water always runs downhill */
const lay=()=>{L=null;if(!S)return;const C=S.C,n=C.n,m=S.first?0:C.bag.length,room=Hb-it,tight=room<480,cols=m<5||W>760?m:Math.ceil(m/2),rows=m?Math.ceil(m/cols):0,gap=6,ch=tight?52:72,cw=Math.min(wide?112:120,(W-14-gap*(cols-1))/Math.max(1,cols)),bh=rows*ch+(rows?(rows-1)*gap:0),y0=it+58,y1=Hb-bh-(rows?10:0);
 const R=rng(S.id*17+3),d=Array.from({length:n},(_,i)=>((i+S.id)%2?.62:.12)+R()*.24);for(let k=0;k<n*2;k++)for(const l of C.links)if(l.c===2&&d[l.a]<d[l.b]+.3)d[l.a]=d[l.b]+.3;const mn=Math.min(...d),mx=Math.max(.5,...d.map(q=>q-mn));for(let i=0;i<n;i++)d[i]=(d[i]-mn)/mx;
 const span=Math.min(W-(wide?40:Math.max(10,46-n*7)),Math.max(n*270,W*.84)),cell=span/n,h=y1-y0,s=clamp(Math.min(cell*1.28/100,h*(tight?.4:.35)/100),.5,2.6),up=Math.min(120*s,h*.62),pl=[];for(let i=0;i<n;i++){const y=y1-(wide?46:34)-d[i]*(h-(wide?46:34)-up);pl.push({x:(W-span)/2+cell*(i+.5),y,d:d[i],s:s*(1.04-d[i]*.12),spr:null})}
 for(let i=0;i<n;i++){pl[i].spr=sprite(S.kinds[i][0],Math.round(pl[i].s*dpr*20)/20,i+(S.id%7)*8);pl[i].top=topOf(S.kinds[i][0])*pl[i].s}
 const cards=[];for(let i=0;i<m;i++){const r=Math.floor(i/cols),inr=Math.min(cols,m-r*cols),x=(W-(inr*cw+(inr-1)*gap))/2+(i%cols)*(cw+gap);cards.push({x,y:Hb-bh+r*(ch+gap),w:cw,h:ch,id:C.bag[i]})}
 L={y0,y1,pl,cards,cell,s,tight,order:[...pl.keys()].sort((a,b)=>pl[a].y-pl[b].y)};L.links=C.links.map(l=>path(l))};
const TOPS={pond:42,brook:66,fall:98,reeds:80,willow:92,hill:58,boulder:60,cave:74,mount:112,volcano:100,pine:112,cloud:72,fog:58,storm:86,vane:108,field:94,house:66,cliff:100,bell:92,bridge:60,well:86,light:114,island:80,dune:56,sea:70,glacier:90,wheel:82,gate:50,crater:54,sea2:40,ridge:60},topOf=k=>TOPS[k]||80;
const path=l=>{const a=L_pl(l.a),b=L_pl(l.b),p=[];let c1,c2,A,Z;const dx=b.x-a.x,sg=Math.sign(dx);if(l.c===2){A=[a.x+sg*18*a.s,a.y-3];Z=[b.x-sg*30*b.s,b.y-5];c1=[a.x+dx*.55,a.y+14];c2=[b.x-dx*.5,b.y-24]}else if(l.c===1){A=[a.x+sg*12*a.s,a.y+3];Z=[b.x-sg*14*b.s,b.y+3];const y=Math.max(a.y,b.y)+16;c1=[a.x+dx*.25,y];c2=[b.x-dx*.25,y]}else{A=[a.x+sg*14*a.s,a.y-a.top*.86];Z=[b.x-sg*16*b.s,b.y-b.top*.86];const y=Math.min(A[1],Z[1])-26-Math.abs(l.a-l.b)*9;c1=[a.x+dx*.3,Math.max(it+70,y)];c2=[b.x-dx*.3,Math.max(it+70,y)]}
 for(let i=0;i<=26;i++){const t=i/26,u=1-t;p.push([0,1].map(k=>u*u*u*A[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*Z[k]))}return p},L_pl=i=>L.pl[i];
const at=(p,t)=>{const x=clamp(t)*(p.length-1),i=Math.min(p.length-2,Math.floor(x)),f=x-i;return[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f,Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])]};
const line=(p,w,c,dash,off=0)=>{g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';if(dash){g.setLineDash(dash);g.lineDashOffset=off}g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();if(dash)g.setLineDash([])};
const LC=[SGN_C[0],SGN_C[1],[74,124,150]];
const link=(l,i,heal)=>{const rev=l.turn&&S.night,p0=L.links[i],p=rev?[...p0].reverse():p0,c=LC[l.c],mv=still_()?.5:now;
 if(l.c===2){line(p,11,rgb(PAPER,.55));line(p,9,rgb([120,160,178],.4+heal*.3));line(p.map(q=>[q[0],q[1]-4.4]),1.4,rgb(INK,.5));line(p.map(q=>[q[0],q[1]+4.4]),1.8,rgb(INK,.6));line(p,2,rgb([240,248,250],.85),[7,17],-mv*26)}
 else if(l.c===1){line(p,5,rgb(PAPER,.5));line(p,3.4,rgb(c,.75));for(let k=1;k<6;k++){const q=at(p,k/6);line([[q[0],q[1]],[q[0]+(k%2?5:-4),q[1]+9]],1.6,rgb(c,.55))}for(let k=0;k<3;k++){const q=at(p,(mv*.28+k/3)%1);g.fillStyle=rgb(c);g.beginPath();g.arc(q[0],q[1],3.2,0,TAU);g.fill()}}
 else{for(const o of[-4,0,4]){const q=p.map((v,j)=>[v[0],v[1]+o*(1-Math.abs(j/26-.5)*.9)]);line(q,3.4,rgb(PAPER,.45));line(q,1.7,rgb(c,.72),[26,12],-mv*(38+o*2)+o*9)}const e=at(p,.62),r=5;g.strokeStyle=rgb(c,.72);g.lineWidth=1.7;g.beginPath();for(let k=0;k<12;k++){const a=k*.55;g.lineTo(e[0]+Math.cos(a+e[2])*(r+3-k*.5),e[1]-9+Math.sin(a+e[2])*(r+2-k*.5))}g.stroke()}
 const z=at(p,.97),y=at(p,.88),a=Math.atan2(z[1]-y[1],z[0]-y[0]);g.fillStyle=rgb(c,.95);g.strokeStyle=rgb(PAPER,.9);g.lineWidth=1.6;g.save();g.translate(z[0],z[1]);g.rotate(a);g.beginPath();g.moveTo(7,0);g.lineTo(-6,-6.5);g.lineTo(-3,0);g.lineTo(-6,6.5);g.closePath();g.stroke();g.fill();g.restore()};
const hand=(x,y,down)=>{g.save();g.translate(x,y);const s=down?.92:1;g.scale(s,s);g.rotate(-.25);if(down){g.strokeStyle=rgb(RED,.8);g.lineWidth=2.4;g.beginPath();g.arc(0,0,12+(now*18)%12,0,TAU);g.stroke()}g.fillStyle='#fffaf0';g.strokeStyle=rgb(INK);g.lineWidth=2.2;g.lineJoin='round';g.beginPath();g.moveTo(-5,2);g.quadraticCurveTo(-5,-4,0,-4);g.quadraticCurveTo(5,-4,5,2);g.lineTo(5,17);g.quadraticCurveTo(16,17,22,22);g.quadraticCurveTo(27,30,22,46);g.lineTo(0,46);g.quadraticCurveTo(-10,36,-16,28);g.quadraticCurveTo(-17,21,-10,22);g.lineTo(-5,26);g.closePath();g.fill();g.stroke();for(const q of[10,16]){g.beginPath();g.moveTo(q,20);g.lineTo(q,28);g.stroke()}g.restore()};
const flower=(x,y,r,on,a=1)=>{g.save();g.globalAlpha*=a;for(let i=0;i<5;i++){const u=i/5*TAU-Math.PI/2;g.beginPath();g.arc(x+Math.cos(u)*r*.55,y+Math.sin(u)*r*.55,r*.46,0,TAU);if(on){g.fillStyle=rgb(PLUM,.9);g.fill()}g.lineWidth=1.2;g.strokeStyle=rgb(on?mix(PLUM,INK,.4):INK,on?.8:.35);g.stroke()}if(on){g.fillStyle=rgb([250,226,150]);g.beginPath();g.arc(x,y,r*.28,0,TAU);g.fill()}g.restore()};
const glow=(x,y,r)=>{const G=g.createRadialGradient(x,y,r*.3,x,y,r);G.addColorStop(0,'rgba(252,246,220,.6)');G.addColorStop(1,'rgba(252,246,220,0)');g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)};
const put=(c,x,y,w,a=1,r=0)=>{g.save();g.globalAlpha*=a;g.translate(x,y);if(r)g.rotate(r);g.drawImage(c,-w/2,-w/2,w,w);g.restore()};
const pic=(set,id,x,y,w,a,r)=>put(stamp(set,id,Math.max(1,Math.round(w/56*dpr*2)/2)),x,y,w,a,r);
// a button on the paper
const btn=(x,y,w,h,t,f,o={})=>{slip(x,y,w,h,{c:o.main?'#c4402e':'#fbf6ea',l:o.main?'#8e2a1c':rgb(INK,.4),r:h/2});if(o.draw)o.draw(x+w/2,y+h/2);else text(t,x+w/2,y+h/2+1,o.size||17,{b:1,c:o.main?'#fff8ea':rgb(INK)});buttons.push({x,y,w,h,f,t,main:o.main})};
const SAYS={'':'thump','g':'glub','r':'rrrk','h':'hic!','q':'...','m':'mmm'};
// the sound, in ink, over the place it comes from
const waveInk=(v,x,y,w,a)=>{const c=v?SGN_C[0]:INK,p=[];g.save();g.globalAlpha*=a;for(let i=0;i<=60;i++){const u=i/60,t=now*(still_()?0:5),e=Math.sin(Math.PI*u);let q=0;if(v==='')q=Math.sin(u*14-t)*3.4;else if(v==='r')q=((((u*9-t*.35)%1)+1)%1-.5)*22;else if(v==='h'){const z=(((u*2.2-t*.22)%1)+1)%1;q=z<.1?-z*250:z<.2?-(.2-z)*250:0}else if(v==='m')q=Math.sin(u*26-t*1.4)*9;else if(v==='g')q=Math.sin(u*18-t)*5;p.push([x-w/2+u*w,y+q*e])}
 line(p,v?6:4.5,rgb(PAPER,.7));if(v==='q')line(p,3,rgb(c,.8),[1,11],-now*12);else line(p,v?3:2,rgb(c,v?.95:.45));if(v==='g')for(let i=0;i<5;i++){const u=((now*.5+i*.21)%1);g.lineWidth=2.2;g.strokeStyle=rgb(c,1-u);g.beginPath();g.arc(x+(i-2)*w*.17,y-u*26,3+i%3*2+u*2,0,TAU);g.stroke()}g.restore()};

/* ---------- what is going on */
let B=fresh(),S=null,scr='case',press=null,sel=-1,held=-1,T=null,fx=[],tint=[],goal=[],idle=0,alive=true,raf=0,last=0,speed=1,done=null,doneAt=0,msg=null,docX=0,docY=0,docDir=1,walk=0,squash=[],mute3=[],shake=0,page=0,mapV=0,mapT=0,endT=0,endN=0,hush=0,told0='',slow=0,low=1,nCough=6,resAt=0,hearT=0,heardP=-1,dwell=0,bulge=0;
const KEY='moon-cough-1',snd=document.getElementById('snd'),live=document.getElementById('live');
const save=()=>{try{if(S&&scr==='case'&&!S.over)B.cur=S;localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){B=fresh()}
if(!B.cures&&B.seed===1&&!B.cur)B.seed=1+Math.floor(Math.random()*9e5);
const say=t=>{if(t!==told0){told0=t;live.textContent=t}},add=f=>{f.t=0;fx.push(f);if(fx.length>70)fx.shift()},cap=s=>s[0].toUpperCase()+s.slice(1),name=i=>S.kinds[i][1].replace(/^The /,'the ');
const tell=(who,t,d=4.2)=>{msg={who,t,d};say(who+': '+t)};
const visitNow=s=>{buttons=[];S=s;S.wear=S.wear||{};S.met0=S.met0===undefined?S.met:S.met0;scr='case';sel=-1;held=-1;T=null;fx=[];press=null;done=null;msg=null;resAt=0;idle=0;tint=S.kinds.map(()=>0);goal=tint.slice();squash=tint.slice();mute3=tint.map(()=>null);if(S.left.length<S.C.ill.length||S.met!==S.met0)calmOnes();tint=goal.slice();lay();const a=L.pl[S.C.me];docX=Math.max(24,a.x-L.cell*.5);docY=a.y+4;say(S.who[0]+' says: '+S.who[2])};
// what looks well again: places with no sign left, but never the one that only pretends
const calmOnes=()=>{const a=signs(S.C,S.left,0),b=S.C.turn?signs(S.C,S.left,1):a;for(let i=0;i<S.C.n;i++)if(!a[i].join('')&&!b[i].join('')&&!(i===S.C.imp&&!S.met)&&!S.left.some(q=>q.p===i))goal[i]=1};
const toMap=()=>{buttons=[];if(S&&!S.over)B.cur=S;else B.cur=null;S=null;L=null;if(B.end&&!B.offer){const l=GIFTS.filter(g=>!B.gifts.includes(g));if(l.length)B.offer=[l[0]]}scr=B.offer?'gift':'map';mapV=B.val;fx=[];press=null;T=null;held=-1;msg=null;mapT=0;idle=0;save()};
const openSite=i=>{SND.page();if(B.cur&&B.cur.id===i&&!B.won[i])visitNow(B.cur);else{B.cur=null;visitNow(call(B,i))}save()};
const T0=()=>signs(S.C,S.left,S.night);
const ownSeen=(p,c)=>{const q=S.seen[S.night];if(!q[p][c]){q[p][c]=1;return true}return false};

/* ---------- looking after somebody */
const near=x=>{let b=0;L.pl.forEach((q,i)=>{if(Math.abs(q.x-x)<Math.abs(L.pl[b].x-x))b=i});return b};
const hear=(p,quietly)=>{if(S.C.veil.includes(p)){if(!S.mist){S.mist=1;tell(cap(name(p)),'Too misty to tell. Its neighbors may know.',5)}return}if(ownSeen(p,0)){const v=T0()[p][0];if(!quietly){say(name(p)+' sounds: '+(v?SAYS[v]:'well'));squash[p]=1}}if(B.gifts.includes('ear'))for(const q of[p-1,p+1])if(q>=0&&q<S.C.n&&!S.C.veil.includes(q))ownSeen(q,0);B.saw.hear=1};
const feel=p=>{if(!S.C.ch[2]||S.C.veil.includes(p))return;const v=T0()[p][2],nw=ownSeen(p,2);if(nw)say(name(p)+' feels '+(v==='c'?'cold':v==='h'?'hot':'just right'));SND.warm(v);add({k:'warm',p,v,d:1.1});B.saw.feel=1};
const rap=p=>{const v=S.C.veil.includes(p)?'':T0()[p][1];squash[p]=1.6;B.saw.any=1;if(S.C.veil.includes(p)){SND.pour();add({k:'word',p,w:'fff',d:.8});return}if(!S.C.ch[1]){SND.knock('');add({k:'knock',p,v:'',d:.6});return}SND.knock(v);add({k:'knock',p,v,d:.9});add({k:'word',p,w:v==='o'?'bonnng':v==='r'?'clatter':'tok',d:.9});B.saw.knock=1;if(ownSeen(p,1))say(name(p)+' knocks '+(v==='o'?'hollow':v==='r'?'loose':'solid'));if(B.gifts.includes('knock'))for(const q of[p-1,p+1])if(q>=0&&q<S.C.n&&!S.C.veil.includes(q)){ownSeen(q,1);squash[q]=.8}};
const ODD={frog:'Nothing to catch. It feels searched.',chill:'It had already had tea.',tickle:'Now it is sticky, and still ill.',fever:'A nice breeze. Nothing else.',belly:'Fresh breath. That was not the trouble.',snore:'Very comfortable. Not better.',empty:'It says thank you. It wasn\'t hungry.',loose:'Neatly tied. Nothing was loose.',hic:'It laughed at you. Kindly.',shy:'It bowed. It is still ill.',tune:'Ding. Not even slightly.',sulk:'It giggled, and stopped, and sighed.',hello:'It said hello back. It lives here.'},HUSH=['Quieter. But not better.','That helped, for one breath.','Gone! No. There it is again.'];
const finishT=()=>{const p=T.p,id=T.id,had=L.pl[p],r=give(S,p,id);T=null;held=-1;resAt=0;idle=0;if(r.k==='cure'||r.k==='hello'){delete S.wear[p];if(r.k==='hello'){SND.hello();add({k:'guest',p,d:3});tell(cap(name(p)),'You noticed! I was only pretending.',5)}else{if(S.over){done=finish(B,S);done.tale=tale(S);doneAt=0}SND.pop();SND.cure(S.over?3:1);const q=find0(p);add({k:'pop',p,id:q,d:1.7});add({k:'ring',p,d:1.2,big:1});if(!S.over&&!S.first)tell(cap(name(p)),S.C.imp>=0?'Much better. But one of us is still grey.':'Much better. But that was not all.',5)}goal[p]=1;
  const was=goal.slice();calmOnes();let i=0;const O=[...Array(S.C.n).keys()].sort((a,b)=>Math.abs(a-p)-Math.abs(b-p));for(const q of O)if(goal[q]&&!tint[q]){goal[q]=0;add({k:'later',p:q,at:q===p?.05:.5+i++*.32,d:9})}
  if(S.over){for(let k=0;k<S.C.n;k++)S.seen.forEach(z=>{z[k]=[1,1,1]});if(!done){done=finish(B,S);done.tale=tale(S);doneAt=0}mutter();save()}else save()}
 else{S.wear[p]=id;if(r.k==='quiet'){SND.quiet();const row=T0()[p];mute3[p]={t:0,c:[0,1,2].filter(c=>row[c]&&ILL[id].s[c]===row[c])};tell(cap(name(p)),HUSH[S.tries%3])}else{SND.odd();add({k:'puffs',p,d:.9});tell(cap(name(p)),ODD[id])}save()}};
const mutter=()=>{msg=null;say(S.who[0]+' is well. '+done.tale.join(' '))};
const find0=p=>S.first?'frog':done&&done.finds.length?FOUND[done.finds[0]][0]:null;
const START=(p,id)=>{const c=CURE[id];T={p,id,g:c.g,k:c.k||1,n:0,a:0,pr:0};B.saw.give=1};
const dab=()=>{T.n++;T.a=1;T.pr=Math.max(T.pr,T.n/T.k);SND.dab(T.n);squash[T.p]=1.2;if(T.id==='tune')pluck(T.n*2+4,.16)};
const snap=()=>({seen:JSON.stringify(S.seen),T:T?{...T}:null,held});
const undo=q=>{if(!q||!S||S.over)return;S.seen=JSON.parse(q.seen);T=q.T;held=q.held};

const setMute=m=>{B.mute=m?1:0;if(B.mute){if(AC)AC.suspend()}else wake();save()};
snd.addEventListener('click',()=>setMute(!B.mute));
const hit=(x,y)=>{for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];if(x>=b.x-2&&x<=b.x+b.w+2&&y>=b.y-2&&y<=b.y+b.h+2)return b}return null};
const inStage=y=>L&&y>it+56&&y<L.y1+4;
const pickCard=i=>{if(held===i&&!T){held=-1;SND.put()}else{held=i;T=null;SND.pick();B.saw.pick=1;say(CURE[S.C.bag[i]].n)}};
const down=e=>{if(e.button)return;wake();if(press&&press.id!==e.pointerId&&!e.isPrimary)return;const x=e.clientX/Z,y=e.clientY/Z;idle=0;kf=null;press={id:e.pointerId,x,y,sx:x,sy:y,t:0,moved:0,b:hit(x,y),snap:null,p:-1,slid:0};if(e.pointerId!==undefined)try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(press.b)return;if(scr==='case'&&S&&!done&&L){press.snap=snap();const ci=L.cards.findIndex(c=>x>=c.x-3&&x<=c.x+c.w+3&&y>=c.y-3&&y<=c.y+c.h+3);if(ci>=0){press.card=1;pickCard(ci);return}
  if(inStage(y)){const p=near(x);press.p=p;sel=p;dwell=0;hearT=0;if(held>=0){const id=S.C.bag[held];if(!T||T.p!==p)START(p,id);press.give=1;if(T.g==='tap')dab()}}}
 else if(scr==='end')press.end=1};
const move=e=>{if(!press||e.pointerId!==press.id||press.off)return;const x=e.clientX/Z,y=e.clientY/Z,dx=x-press.sx,dy=y-press.sy;if(press.t<.25&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx)){letGo();return}
 press.moved=Math.max(press.moved,Math.abs(dx));if(press.give&&T&&T.g==='rub'){const d=Math.abs(x-press.x);T.pr+=d/300;T.a=1;T.rx=clamp((x-L.pl[T.p].x)/40,-1,1);if(d>5&&!(Math.floor(now*9)%2))SND.rub()}
 else if(press.p>=0&&!press.give){const p=near(x);if(p!==press.p){press.p=p;sel=p;dwell=0;hearT=0;SND.step();B.saw.slide=1}if(Math.abs(x-press.x)>3)press.slid=1}
 press.x=x;idle=0};
const letGo=()=>{if(!press)return;if(press.t<.25)undo(press.snap);press.off=1};
const up=e=>{if(!press||e.pointerId!==press.id)return;const q=press;press=null;if(q.off)return;if(Math.abs(q.x-q.sx)>50&&!q.card&&(scr==='map'||scr==='book')){turn(q.x<q.sx?1:-1);return}if(q.b){if(hit(e.clientX/Z,e.clientY/Z)===q.b||q.moved<12){SND.page();q.b.f();return}}
 if(scr==='case'&&S&&!done&&q.p>=0&&!q.give&&q.t<.3&&q.moved<12){const p=q.p;hear(p,1);if(S.first){const i=S.left.findIndex(z=>z.p===p);if(i>=0){T={p,id:'frog',pr:1};finishT();SND.frog();B.saw.free=1;return}}rap(p)}save()};
const cancel=e=>{if(!press||e.pointerId!==press.id)return;if(!press.off)letGo();press=null};
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const turn=d=>{if(scr==='map'){const n=clamp(mapV+d,0,openVal(B));if(n!==mapV){mapV=n;B.val=n;SND.page();mapT=0}}else if(scr==='book'){page=(page+d+6)%6;SND.page()}};
const night=()=>{S.night=1-S.night;B.saw.turn=1;SND.turn();say(S.night?'Night. The wind turns.':'Day.');idle=0};
window.addEventListener('keydown',e=>{const k=e.key;if(e.ctrlKey||e.metaKey||e.altKey||document.activeElement===snd&&(k===' '||k==='Enter'))return;let u=1;if(k==='m'||k==='M')setMute(!B.mute);else if(scr==='case'&&S&&L){const n=S.C.n;if(done){if(k==='Enter'||k===' '){const b=buttons.find(b=>b.main);if(b&&doneAt>1){wake();b.f()}}else u=0}
  else if(k==='ArrowLeft'||k==='ArrowRight'){wake();sel=sel<0?S.C.me:(sel+(k==='ArrowLeft'?n-1:1))%n;keyHear=1.1;dwell=0;hearT=0;B.saw.slide=1}else if(k===' '&&!e.repeat){wake();if(sel<0)sel=S.C.me;if(S.first&&S.left.some(q=>q.p===sel)){T={p:sel,id:'frog',pr:1};finishT();SND.frog()}else if(held>=0)keyGive();else{rap(sel);hear(sel,1)}}
  else if(k==='Enter'&&!e.repeat){wake();if(sel<0)sel=S.C.me;if(held>=0)keyGive();else feel(sel)}else if(/^[1-9]$/.test(k)&&!S.first){if(+k<=S.C.bag.length){wake();pickCard(+k-1)}}else if((k==='n'||k==='N')&&S.C.turn)night();else if(k==='Escape'&&!S.first)toMap();else u=0}
 else if((k==='ArrowLeft'||k==='ArrowRight')&&scr==='book')turn(k==='ArrowLeft'?-1:1);else if((k==='ArrowLeft'||k==='ArrowRight')&&buttons.length){const o=buttons.slice().sort((a,b)=>a.x+a.w/2-b.x-b.w/2||a.y-b.y),n=o.length,i=o.indexOf(picked());kf=o[(i+(k==='ArrowLeft'?n-1:1))%n].t;say(kf)}else if(k==='Enter'||k===' '){const b=picked();if(b&&!e.repeat){wake();b.f()}else if(scr==='end')keyHold=.5}else if(k==='Escape'&&scr==='book'){scr='map'}else u=0;if(u){e.preventDefault();idle=0}});
// with keys: the button that Enter presses. Until an arrow moves it, the most useful one
let kf=null;const picked=()=>kf&&buttons.find(b=>b.t===kf)||buttons.find(b=>b.todo)||buttons.find(b=>b.main)||buttons[0];
let keyHear=0,keyHold=0;const keyGive=()=>{const id=S.C.bag[held];if(!T||T.p!==sel)START(sel,id);if(T.g==='tap')dab();else{T.pr+=.4;T.a=1}};

/* ---------- time */
const tick=dt=>{now+=dt;idle+=dt;if(press&&!press.off)press.t+=dt;shake=Math.max(0,shake-dt*2);if(msg&&(msg.d-=dt)<0)msg=null;bulge=Math.max(0,bulge-dt*1.5);keyHear=Math.max(0,keyHear-dt);keyHold=Math.max(0,keyHold-dt);
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;if(f.k==='later'&&f.t>=f.at){goal[f.p]=1;SND.bloom(f.p);squash[f.p]=1;add({k:'ring',p:f.p,d:.9});f.t=99}if(f.t>=f.d)fx.splice(i,1)}
 if(scr==='case'&&S&&L){for(let i=0;i<S.C.n;i++){tint[i]+=(goal[i]-tint[i])*Math.min(1,dt*2.2);squash[i]=Math.max(0,squash[i]-dt*2.6);const m=mute3[i];if(m){m.t+=dt;if(m.t>2.5&&!m.b){m.b=1;SND.back();for(const c of m.c){const e=c===0&&S.C.echo.find(e=>e.includes(i));if(e){add({k:'over',a:e[0]===i?e[1]:e[0],b:i,v:T0()[i][0],d:1.3});continue}const l=S.C.links.findIndex(l=>l.c===c&&(l.turn&&S.night?l.a:l.b)===i);if(l>=0)add({k:'back',l,c,v:T0()[i][c],d:1.3})}}if(m.t>3.8)mute3[i]=null}}
  const on=press&&!press.off&&press.p>=0&&!press.give||keyHear>0;if(on&&!done&&sel>=0){dwell+=dt;if(dwell>.1){hear(sel);hearT-=dt;if(hearT<=0){hearT=.62;if(!S.C.veil.includes(sel)&&S.C.ch[0])HEAR[T0()[sel][0]]();else puff(.4,.04,400)}}if(press&&dwell>(B.gifts.includes('mitts')?.12:.45)&&!press.felt){press.felt=1;press.fp=sel;feel(sel)}if(press&&press.felt&&press.fp!==sel)press.felt=0}
  if(T&&T.g==='hold'&&press&&press.give&&!press.off){T.pr+=dt/1.05;T.a=1;if(Math.floor(now*8)!==Math.floor((now-dt)*8))SND.pour()}if(T){T.a=Math.max(0,T.a-dt*4);if(T.pr>=1&&(!press||press.off||press.t>.26)){resAt+=dt;if(resAt>.12)finishT()}}
  const p=sel>=0?L.pl[sel]:L.pl[S.C.me],tx=Math.max(24,p.x-(sel>=0?Math.min(L.cell*.46,46*p.s):L.cell*.46)),ty=p.y+4,dx=tx-docX;walk=Math.abs(dx)>1.5?walk+dt:0;docX+=dx*Math.min(1,dt*9);docY+=(ty-docY)*Math.min(1,dt*9);docDir=dx<-2?-1:1;
  if(done){const a=doneAt;doneAt+=dt;for(let i=0;i<done.st;i++){const w=1.9+i*.28;if(a<w&&doneAt>=w)SND.flower(i)}}
  if((S.dark||S.moon)&&!done&&!B.end){nCough-=dt;if(nCough<0){nCough=9+Math.random()*7;if(!press){SND.cough(S.moon?.5:.22);shake=S.moon?.5:.2;add({k:'dust',d:2.6})}}}}
 else if(scr==='map'){mapT+=dt;if(!B.end)nCough-=dt;if(nCough<0){nCough=8+Math.random()*8;SND.cough(.12);add({k:'cof',d:1.6})}}
 else if(scr==='end')endTick(dt);
 music()};
// the last patient has nothing wrong with it any more, and coughs all the same. Stay with it
const LAST=['Everything is well. It coughs all the same.','"I didn\'t want to be a bother."','"You were all asleep. So I held it in."','"I have held it in since the first night."'];
const endTick=dt=>{endT+=dt;const h=press&&!press.off&&press.end||keyHold>0;if(endN<4){if(h){B.saw.end=1;const a=hush;hush=Math.min(1,hush+dt/(endN===3?2.4:1.3));if(Math.floor(a*5)!==Math.floor(hush*5))pluck(endN*2+Math.floor(hush*5),.08);if(hush>=1){endN++;hush=0;idle=0;if(press)press.end=0;if(endN===4){endT=0;shake=1.4;SND.cough(1.1);SND.gift();for(let i=0;i<60;i++)add({k:'star',a:Math.random()*TAU,r:.5+Math.random(),d:2.5+Math.random()*2.5});B.end=1;B.moon=4;save()}else{SND.bloom(endN);say(LAST[endN])}}}else hush=Math.max(0,hush-dt*.6)}};
const frame=t=>{raf=requestAnimationFrame(frame);if(!last)last=t;const ms=t-last;last=t;const dt=Math.min(.05,ms/1000)*speed;tick(dt);const a=performance.now();draw();const c=performance.now()-a;slow=c>15?slow+1:Math.max(0,slow-1);if(slow>50&&low>.7){low-=.25;slow=0;size()}};

const pause=()=>{alive=false;save();if(press){letGo();press=null}if(raf)cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{if(alive&&raf)return;alive=true;last=0;if(AC&&!B.mute)AC.resume();if(!raf)raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resume()});window.addEventListener('pagehide',save);
const size=()=>{const e=getComputedStyle(document.getElementById('probe'));Z=clamp(Math.min(Page.innerWidth/1280,Page.innerHeight/760),1,2.6);it=(parseFloat(e.paddingTop)||0)/Z;ib=(parseFloat(e.paddingBottom)||0)/Z;W=Page.innerWidth/Z;H=Page.innerHeight/Z;const pr=Math.min(2,window.devicePixelRatio||1)*low;dpr=pr*Z;cv.width=Math.round(Page.innerWidth*pr);cv.height=Math.round(Page.innerHeight*pr);wide=W>700;Hb=H-ib-46;for(const k in bgs)delete bgs[k];for(const k in SPR)delete SPR[k];snd.style.left=(W-50)*Z+'px';snd.style.top=(it+6)*Z+'px';snd.style.width=snd.style.height=44*Z+'px';lay()};
window.addEventListener('resize',size);
const told=()=>scr==='case'&&S?`Visiting ${S.who[0]}: ${S.left.length+(S.met?0:1)} thing(s) still wrong, ${S.tries} wrong remedies, ${S.seen.flat(2).reduce((a,b)=>a+b,0)} signs found.${done?' Cured.':''}`:`${scr==='map'?'Map of '+VAL[mapV].n:scr==='book'?'Casebook':scr==='gift'?'Choosing a gift':'The moon'}: ${Object.keys(B.won).length} of 35 patients well, ${B.finds.length} finds.`;

/* ---------- the picture */
const head=(who,t,o={})=>{const bl=o.left?52:8,w=W-bl-54-(o.right||0),cx=bl+w/2,sz=W<400?14.5:16,ls=wrap(t,w-6,sz,{i:1}),y=it+8+(ls.length>1?2:8);const c=S&&S.dark&&!S.moon?'#fbf6ea':rgb(INK),halo=S&&S.dark&&!S.moon?'rgba(66,79,99,.5)':1;text(who,cx,y+6,sz,{b:1,c,halo});ls.slice(0,3).forEach((l,i)=>text(l,cx,y+24+i*(sz+2),sz,{i:1,c,halo}))};
const sndIcon=()=>{const x=W-28,y=it+28;g.fillStyle='rgba(251,246,234,.8)';g.beginPath();g.arc(x,y,17,0,TAU);g.fill();g.fillStyle=g.strokeStyle=rgb(INK);g.lineWidth=2;g.beginPath();g.moveTo(x-9,y-3);g.lineTo(x-5,y-3);g.lineTo(x,y-8);g.lineTo(x,y+8);g.lineTo(x-5,y+3);g.lineTo(x-9,y+3);g.closePath();g.fill();if(B.mute)line([[x+4,y-4],[x+11,y+4]],2,rgb(RED)),line([[x+11,y-4],[x+4,y+4]],2,rgb(RED));else for(const r of[5,9]){g.beginPath();g.arc(x+1,y,r,-.8,.8);g.stroke()}};
const round=(x,y,f,d,t)=>{g.fillStyle='rgba(251,246,234,.86)';g.beginPath();g.arc(x,y,19,0,TAU);g.fill();g.lineWidth=1.2;g.strokeStyle=rgb(INK,.35);g.stroke();d(x,y);buttons.push({x:x-22,y:y-22,w:44,h:44,f,t})};
const tag=(i,p,row)=>{const C=S.C,z=wide?1.4:1;if(z>1){g.save();g.translate(p.x,p.y+7);g.scale(z,z);g.translate(-p.x,-p.y-7)}const ch=[0,1,2].filter(c=>C.ch[c]),w=ch.length*19+8,x=p.x-w/2,y=p.y+7,v=C.veil.includes(i),sn=S.seen[S.night][i],m=mute3[i],id=held>=0?S.C.bag[held]:null;
 g.save();g.globalAlpha=v?.9:1;slip(x,y,w,22,{r:7,c:sel===i&&!done?'#fffdf4':'#f8f2e2',l:sel===i&&!done?rgb(INK,.8):rgb(INK,.3),lw:sel===i&&!done?1.8:1});ch.forEach((c,k)=>{const cx=x+4+k*19+9.5,cy=y+11;if(v){g.fillStyle=rgb(INK,.3);text('?',cx,cy+1,14,{b:1,c:rgb(INK,.72)});return}if(!sn[c]){g.fillStyle=rgb(LC[c],.32);g.beginPath();g.arc(cx,cy,2.2,0,TAU);g.fill();return}
  const hid=m&&m.c.includes(c)&&m.t<3;if(id&&id!=='hello'&&row[c]&&ILL[id].s[c]===row[c]){g.fillStyle='rgba(246,200,96,.6)';g.beginPath();g.arc(cx,cy,9.6,0,TAU);g.fill()}sign(g,c,hid?'':row[c],cx,cy,8.4,1)});
 const tried=S.wrong.filter(q=>q[0]===i&&(id?q[1]===id:0));if(tried.length&&id){line([[x+w-3,y-4],[x+w+7,y+6]],2.6,rgb(RED));line([[x+w+7,y-4],[x+w-3,y+6]],2.6,rgb(RED))}g.restore();if(z>1)g.restore();
 if(S.tries>=4&&!done&&S.left.some(q=>q.p===i)){g.fillStyle=rgb(RED,.45+.35*Math.sin(now*4));g.beginPath();g.arc(p.x,p.y+(wide?47:36),3.6,0,TAU);g.fill()}};
const drawCase=()=>{const C=S.C,row=T0(),avg=tint.reduce((a,b)=>a+b,0)/tint.length;g.drawImage(paper(S.v,S.dark,0,S.moon),0,0,W,H);if(avg>.02){g.globalAlpha=ease(clamp(avg*(done?1:.6)));g.drawImage(paper(S.v,S.dark,1,S.moon),0,0,W,H);g.globalAlpha=1}
 if(C.turn){const a=S.nf=(S.nf||0)+((S.night?1:0)-(S.nf||0))*.12;if(a>.01){g.fillStyle=`rgba(44,58,92,${a*.42})`;g.fillRect(0,0,W,H)}}
 if(S.dark&&!S.moon){const mx=W*.78,my=L.y0+30,r=26;glow(mx,my,r*2.6);g.fillStyle='#fbf5df';g.beginPath();g.arc(mx,my,r,0,TAU);g.fill();g.save();const cf=fx.find(f=>f.k==='dust'&&f.t<.5);face(g,[mx,my+3,.62],cf?'listen':'asleep',now);g.restore()}
 g.save();if(shake>0&&!still_())g.translate(Math.sin(now*70)*shake*5,Math.cos(now*57)*shake*3);
 const ms=mist();for(let i=0;i<3;i++){const x=((i*.37+now*.006*(i+1))%1.4-.2)*W;g.globalAlpha=.6;g.drawImage(ms,x-W*.4,L.y0+(L.y1-L.y0)*(.16+i*.24),W*.8,54)}g.globalAlpha=1;
 C.links.forEach((l,i)=>l.c!==0&&link(l,i,avg));
 for(const i of L.order){const p=L.pl[i],s=p.s,sick=row[i],v=C.veil.includes(i)&&!(done||tint[i]>.5),own=S.left.some(q=>q.p===i),b=still_()?0:Math.sin(now*1.7+i)*.012,sq=squash[i]*.09*Math.sin(squash[i]*14);let jx=0,jy=0;const m=mute3[i],q=m&&m.t<2.6;if(!still_()&&!q&&!v&&S.seen[S.night][i].some((z,c)=>z&&sick[c])){if(sick[2]==='c')jx=Math.sin(now*46)*.9;if(sick[0]==='h'&&(now*1.1+i)%1<.12)jy=-5*s}
  g.save();g.translate(p.x+jx,p.y+jy);g.fillStyle=rgb(INK,.1);g.beginPath();g.ellipse(0,1,46*s,5*s,0,0,TAU);g.fill();g.scale(1+b*.5+sq,1-b-sq);const X=-75*s,Y=-140*s,w=150*s,h=165*s,a=v?.3:1;g.globalAlpha=a*(1-tint[i]*.96);g.drawImage(p.spr.pic[0],X,Y,w,h);if(tint[i]>.02){g.globalAlpha=a*tint[i];g.drawImage(p.spr.pic[1],X,Y,w,h)}g.globalAlpha=v?.5:1;
  g.scale(s,s);const f=p.spr.face,lk=sel>=0&&sel!==i?clamp((L.pl[sel].x-p.x)/120,-1,1):0;const mood=tint[i]>.6||q?'well':press&&press.p===i&&!press.off?'listen':C.imp===i&&!S.met&&(S.id===20||S.id===21||S.tries>1)?'asleep':'ill';face(g,f,mood,now+i*1.7,lk);g.globalAlpha=1;
  if(S.wear[i]&&!done){const f2=S.wear[i];pic(TOOL,f2,f[0]+20*f[2],f[1]-16*f[2]-4,30,.95,.2)}
  if(C.imp===i&&!S.met&&!done&&(S.id===20||S.id===21||S.tries>1)){const u=(now+i)%3.6,k=sel===i&&press?0:still_()?.8:clamp(Math.sin(Math.PI*clamp((u-1.6)/1.5))*1.6),ty=-p.top/p.s;if(k>.02)for(const e of[-1,1]){g.save();g.beginPath();g.rect(-60,ty-40,120,44);g.clip();g.fillStyle=rgb([110,76,54]);g.beginPath();g.ellipse(e*9,ty+14-k*19,5.5,11,e*.25,0,TAU);g.fill();g.fillStyle=rgb([206,160,130]);g.beginPath();g.ellipse(e*9,ty+15-k*19,2.6,7,e*.25,0,TAU);g.fill();g.restore()}}
  if(C.imp===i&&S.met){g.fillStyle=rgb([110,76,54]);for(const e of[-1,1]){g.beginPath();g.ellipse(f[0]+e*15*f[2],f[1]-15*f[2],5,7,e*.4,0,TAU);g.fill();g.beginPath();g.ellipse(e*13,2,8,4,0,0,TAU);g.fill()}}
  g.restore();
  if(v){for(let k=0;k<3;k++){g.globalAlpha=.9;g.drawImage(ms,p.x-(68-k*6)*s+Math.sin(now*.6+k*2+i)*7,p.y-(88-k*28)*s,(136-k*12)*s,58*s)}g.globalAlpha=1}}
 for(const[a,b]of C.echo){const A=L.pl[a],Z=L.pl[b],ya=A.y-A.top*.62,yz=Z.y-Z.top*.62;for(const[p,y,d]of[[A,ya,Math.sign(Z.x-A.x)],[Z,yz,Math.sign(A.x-Z.x)]])for(let k=0;k<3;k++){g.lineWidth=2.4;g.strokeStyle=rgb(LC[0],.35+.4*(.5+.5*Math.sin(now*4-k)));g.beginPath();g.arc(p.x+d*(24*p.s),y,6+k*6,d>0?-.8:Math.PI-.8,d>0?.8:Math.PI+.8);g.stroke()}const sg=Math.sign(Z.x-A.x),q=along([[A.x+sg*44*A.s,ya],[(A.x+Z.x)/2,Math.min(ya,yz)-20],[Z.x-sg*44*Z.s,yz]],6),hot=sel===a||sel===b,mv=still_()?.3:now*.45;line(q,6,rgb(PAPER,.75));line(q,hot?3.4:2.6,rgb(LC[0],.95),[1,8]);for(const k of[mv%1,1-mv%1]){const z=at(q,k);g.fillStyle=rgb(PAPER);g.beginPath();g.arc(z[0],z[1],6.5,0,TAU);g.fill();g.fillStyle=rgb(LC[0]);g.beginPath();g.arc(z[0],z[1],4,0,TAU);g.fill()}if(hot&&!done&&press)for(const p of[A,Z]){g.lineWidth=2.4;g.strokeStyle=rgb(LC[0],.5+.4*Math.sin(now*7));g.beginPath();g.ellipse(p.x,p.y-p.top*.42,48*p.s,p.top*.6,0,0,TAU);g.stroke()}}
 C.links.forEach((l,i)=>l.c===0&&link(l,i,avg));
 L.pl.forEach((p,i)=>{if(!done||doneAt<1.4)if(!S.first||S.seen[0][i][0]&&tint[i]<.5)tag(i,p,row[i])});
 // the red dot: here is who complains
 if(!done){const p=L.pl[C.me],f=p.spr.face,x=p.x+Math.min(30*p.s,L.cell*.4),y=p.y-p.top*.5-14+Math.sin(now*2.4)*2;if(!S.first||tint[C.me]<.5){g.fillStyle=rgb(RED,.2);g.beginPath();g.arc(x,y,9+Math.sin(now*2.4)*2,0,TAU);g.fill();g.fillStyle=rgb(RED);g.beginPath();g.arc(x,y,5,0,TAU);g.fill()}}
 // the doctor, and what the doctor hears
 const on=(press&&!press.off&&press.p>=0&&!press.give||keyHear>0)&&sel>=0&&!done,bs=clamp(L.s*.72,.62,1.25);if(sel>=0&&!done&&held<0){const p=L.pl[sel],f=p.spr.face,fx1=p.x+f[0]*p.s+(on&&press?clamp(press.x-p.x,-16,16):0),fy=p.y+(f[1]+15*f[2])*p.s,hx=docX+docDir*3*bs,hy=docY-24*bs;g.lineWidth=2.6;g.strokeStyle=rgb(INK,.85);g.beginPath();g.moveTo(hx,hy);g.bezierCurveTo(hx+docDir*6,hy+22*bs,fx1-10,fy+22,fx1,fy);g.stroke();g.fillStyle=rgb([176,180,184]);g.beginPath();g.arc(fx1,fy,6.5,0,TAU);g.fill();g.lineWidth=2;g.stroke()}
 doctor(g,docX,docY,bs,docDir,walk,on?1:0);
 if(on&&!C.veil.includes(sel)&&C.ch[0]){const p=L.pl[sel],v=row[sel][0],y=Math.max(L.y0+20,p.y-p.top-16),a=clamp(dwell*7),w=Math.min(L.cell*1.25,170),e=C.echo.find(e=>e.includes(sel)),x=clamp(p.x,w/2+4,W-w/2-4);waveInk(v,x,y,w,a);text(SAYS[v],x,y-20,v?19:14,{i:1,b:v?1:0,halo:1,c:rgb(v?SGN_C[0]:INK,v?1:.6)});if(e){const o=L.pl[e[0]===sel?e[1]:e[0]],t=(now*1.1)%1,x0=o.x+(x-o.x)*t,y0=o.y-o.top*.62+(y-o.y+o.top*.62)*t-Math.sin(t*Math.PI)*24;sign(g,0,v,x0,y0,11,Math.sin(t*Math.PI))}}
 drawFx();if(T)drawGive();g.restore();
 if(!done)drawBag(row);
 // the words above
 const right=C.turn?46:0;if(msg)head(msg.who,msg.t,{left:!S.first,right});else head(S.who[0],done?S.who[4]:S.who[2],{left:!S.first,right});
 const goals=C.ill.length+(C.imp>=0?1:0);if(goals>1&&!done&&!S.first)for(let i=0;i<goals;i++){const x=W/2+(i-(goals-1)/2)*30,y=L.y0+12,ok=i<goals-S.left.length-(S.met?0:1);if(!i)slip(W/2-goals*15-4,y-14,goals*30+8,28,{r:14,c:'rgba(251,246,234,.9)'});flower(x,y,9.5,ok);if(!ok){g.fillStyle=rgb(RED);g.beginPath();g.arc(x,y,4+(still_()?0:Math.sin(now*3+i)*.7),0,TAU);g.fill()}}
 if(!S.first&&!done)round(28,it+28,toMap,(x,y)=>{line([[x-8,y+6],[x-3,y-5],[x+1,y+1],[x+4,y-3],[x+9,y+6]],2.2,rgb(INK));line([[x-9,y+9],[x+9,y+9]],1.6,rgb(INK,.5))},'Map');
 if(C.turn&&!done&&!B.saw.turn){const u=still_()?.4:(now*.8)%1;g.lineWidth=3;g.strokeStyle=rgb([226,152,52],1-u);g.beginPath();g.arc(W-76,it+28,19+u*13,0,TAU);g.stroke()}
 if(C.turn&&!done)round(W-76,it+28,night,(x,y)=>{if(S.night){g.fillStyle=rgb([88,104,140]);g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.fillStyle='#fbf6ea';g.beginPath();g.arc(x+4,y-3,7.6,0,TAU);g.fill()}else{g.fillStyle=rgb([226,152,52]);g.beginPath();g.arc(x,y,6,0,TAU);g.fill();for(let i=0;i<8;i++){const a=i/8*TAU;line([[x+Math.cos(a)*9,y+Math.sin(a)*9],[x+Math.cos(a)*13,y+Math.sin(a)*13]],2,rgb([226,152,52]))}}},'Day and night');
 if(done&&doneAt>1.5)drawDone();else hint()};
const drawBag=row=>{const C=S.C;L.cards.forEach((c,i)=>{const on=held===i,ill=ILL[c.id],y=c.y-(on?7:0),sm=c.h<60;slip(c.x,y,c.w,c.h,{c:on?'#fffdf4':'#f7f0df',l:on?rgb(RED,.9):rgb(INK,.32),lw:on?2.4:1.1,r:10});const q=ill?[0,1,2].filter(k=>C.ch[k]&&ill.s[k]):[];const sn=sel>=0&&!C.veil.includes(sel)?S.seen[S.night][sel]:null,gl=k=>sn&&sn[k]&&row[sel][k]===ill.s[k];
  if(sm){pic(TOOL,c.id,c.x+c.w*.33,y+c.h/2,44);q.forEach((k,j)=>{const x=c.x+c.w-14,yy=y+c.h/2+(j-(q.length-1)/2)*15.5;if(gl(k)){g.fillStyle='rgba(246,200,96,.55)';g.beginPath();g.arc(x,yy,8.6,0,TAU);g.fill()}sign(g,k,ill.s[k],x,yy,7.4)})}
  else{pic(TOOL,c.id,c.x+c.w/2,y+25,48);q.forEach((k,j)=>{const x=c.x+c.w/2+(j-(q.length-1)/2)*22,yy=y+c.h-14;if(gl(k)){g.fillStyle='rgba(246,200,96,.55)';g.beginPath();g.arc(x,yy,10.5,0,TAU);g.fill()}sign(g,k,ill.s[k],x,yy,8.6)})}
  if(!ill){const x=sm?c.x+c.w-15:c.x+c.w/2,yy=sm?y+c.h/2:y+c.h-14;for(const e of[-1,1]){g.fillStyle=rgb([110,76,54]);g.beginPath();g.ellipse(x+e*5,yy-3,2.6,4.4,e*.3,0,TAU);g.fill()}g.beginPath();g.arc(x,yy+3,5.4,0,TAU);g.fill()}});
 if(held>=0){const c=L.cards[held],t=CURE[c.id].n;g.font=`700 14px ${FONT}`;const w=g.measureText(t).width+18,x=clamp(c.x+c.w/2-w/2,4,W-w-4);slip(x,c.y-31,w,22,{r:8});text(t,x+w/2,c.y-19.5,14,{b:1})}};
const drawGive=()=>{const p=L.pl[T.p],f=p.spr.face,x=p.x+f[0]*p.s,y=p.y+f[1]*p.s,sz=clamp(70*p.s,54,110),a=T.a||0;let dx=0,dy=-20*p.s,r=0;if(T.g==='tap'){dy-=(1-a)*16;r=-.2+a*.35}else if(T.g==='hold'){dy-=14;r=clamp(T.pr)*.5}else{dx=(T.rx||0)*30;r=(T.rx||0)*.3}pic(TOOL,T.id,x+dx+20*p.s*(T.g==='hold'?1:.3),y+dy,sz,1,r);if(T.pr>0){g.lineCap='round';g.lineWidth=6;g.strokeStyle=rgb(PAPER,.9);g.beginPath();g.arc(x,y,30*p.s,0,TAU);g.stroke();g.lineWidth=4;g.strokeStyle=rgb(RED,.85);g.beginPath();g.arc(x,y,30*p.s,-Math.PI/2,-Math.PI/2+TAU*clamp(T.pr));g.stroke()}};
const drawFx=()=>{for(const f of fx){const u=clamp(f.t/f.d),p=f.p!==undefined&&L?L.pl[f.p]:null;if(f.k==='ring'){g.lineWidth=(1-u)*(f.big?9:4)+.5;g.strokeStyle=rgb(S.v<7?VAL[S.v].c:OCHRE,.7*(1-u));g.beginPath();g.ellipse(p.x,p.y-p.top*.35,p.s*(20+u*(f.big?190:70)),p.s*(14+u*(f.big?110:46)),0,0,TAU);g.stroke()}
  else if(f.k==='knock'){const y=p.y-p.top*.4;for(let i=0;i<(f.v==='o'?3:1);i++){const q=clamp(u*1.4-i*.2);if(q<=0)continue;g.lineWidth=3*(1-q)+.4;g.strokeStyle=rgb(SGN_C[1],1-q);g.beginPath();g.arc(p.x,y,p.s*(10+q*(f.v==='o'?52:26)),0,TAU);g.stroke()}if(f.v==='r')for(let i=0;i<6;i++){const a=i-2.5;g.fillStyle=rgb(SGN_C[1],1-u*u);g.beginPath();g.arc(p.x+a*13*p.s*(.4+u),y+20*p.s-Math.abs(Math.sin(u*7+i))*26*(1-u)*p.s,3.4+i%3,0,TAU);g.fill()}}
  else if(f.k==='word')text(f.w,p.x,Math.max(L.y0+14,p.y-p.top-12-u*10),17,{i:1,b:1,halo:1,c:rgb(SGN_C[1],1-u*u)});
  else if(f.k==='warm'){const x=p.x,y=p.y-p.top*.4,r=p.s*52,a=Math.sin(Math.PI*u)*.6,c=f.v==='c'?BLUE:f.v==='h'?RED:OCHRE,G=g.createRadialGradient(x,y,2,x,y,r);G.addColorStop(0,rgb(c,a*(f.v?1:.35)));G.addColorStop(1,rgb(c,0));g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2);sign(g,2,f.v,x+p.s*30,y-p.s*26-u*8,f.v?14:10,Math.sin(Math.PI*u))}
  else if(f.k==='pop'){const y=p.y-p.top*.4-Math.sin(u*2.3)*90*Math.min(1.2,p.s),x=clamp(p.x+(p.x>W/2?-1:1)*u*60,30,W-30);if(f.id)pic(THING,f.id,x,y,64*Math.min(1,u*6),u>.8?(1-u)*5:1,Math.sin(u*9)*.3)}
  else if(f.k==='puffs')for(let i=0;i<5;i++){g.fillStyle=rgb(INK,.14*(1-u));g.beginPath();g.arc(p.x+(i-2)*14*(1+u),p.y-p.top*.4-u*20-i%2*8,(7+i%3*3)*(1+u),0,TAU);g.fill()}
  else if(f.k==='back'){const q=S.C.links[f.l],pp=q.turn&&S.night?[...L.links[f.l]].reverse():L.links[f.l],z=at(pp,ease(u));g.fillStyle='rgba(251,246,234,.92)';g.beginPath();g.arc(z[0],z[1],14,0,TAU);g.fill();sign(g,f.c,f.v,z[0],z[1],11)}
  else if(f.k==='over'){const A=L.pl[f.a],q=L.pl[f.b],e=ease(u),ya=A.y-A.top*.62,yb=q.y-q.top*.4,x=A.x+(q.x-A.x)*e,y=ya+(yb-ya)*e-Math.sin(Math.PI*e)*34;g.fillStyle='rgba(251,246,234,.92)';g.beginPath();g.arc(x,y,14,0,TAU);g.fill();sign(g,0,f.v,x,y,11)}
  else if(f.k==='dust')for(let i=0;i<16;i++){const x=((i*.618)%1)*W,y=L.y0+20+((i*.37)%1)*60+u*170;g.fillStyle=`rgba(252,246,222,${.9*Math.sin(Math.PI*u)})`;g.beginPath();g.arc(x+Math.sin(u*5+i)*9,y,1.4+i%3*.7,0,TAU);g.fill()}}};
const drawDone=()=>{const u=ease(clamp((doneAt-1.5)*2.4)),w=Math.min(W-16,520),sz=W<400?15:16.5,ls=done.tale.flatMap(t=>wrap(t,w-30,sz,{i:1})),room=Hb-it-60,fs=done.finds.length?1:0,lh=Math.min(sz+4,(room-60-(fs?46:0)-46)/ls.length),h=ls.length*lh+(fs?(wide?60:50):22)+30+58,me=L.pl[S.C.me],x0=wide?(me.x>W/2?Math.max(12,me.x-90*me.s-w-20):Math.min(W-w-12,me.x+90*me.s+20)):(W-w)/2,
 // on a wide window the card goes where it hides the fewest faces, the patient's above all
 hid=X=>L.pl.reduce((a,p,i)=>{const fx=p.x+p.spr.face[0]*p.s,fy=p.y+p.spr.face[1]*p.s,r=30*p.s;return a+(fy+r>Hb-h?Math.max(0,Math.min(fx+r,X+w)-Math.max(fx-r,X))*(i===S.C.me?3:1):0)},0),x=wide?[x0,...Array.from({length:25},(_,i)=>12+(W-w-24)*i/24)].reduce((a,b)=>hid(b)<hid(a)-1?b:a):x0,y=Hb-h+(1-u)*60;g.save();g.globalAlpha=u;slip(x,y,w,h,{r:14,c:'rgba(253,249,239,.96)'});let yy=y+14;for(let i=0;i<3;i++){const k=clamp((doneAt-1.9-i*.28)*5);flower(x+w/2+(i-1)*34,yy+8,11,0);if(i<done.st&&k>0)flower(x+w/2+(i-1)*34,yy+8,11*(1.5-k*.5),1,k)}yy+=30;ls.forEach((l,i)=>text(l,x+w/2,yy+lh*(i+.5),sz,{i:1}));yy+=ls.length*lh+4;
 if(fs){const n=done.finds.length,t='Out came '+done.finds.map(i=>FOUND[i][1]).join(', and ')+'.';g.font=`400 ${sz}px ${FONT}`;const lines=wrap(t,w-60-n*46,sz),mw=Math.max(...lines.map(l=>g.measureText(l).width)),x0=x+(w-mw-n*46-6)/2;done.finds.forEach((f,i)=>pic(THING,FOUND[f][0],x0+22+i*46,yy+21,46));lines.slice(0,2).forEach((l,i)=>text(l,x0+n*46+6,yy+21+(i-(Math.min(2,lines.length)-1)/2)*18,sz,{al:'left'}));yy+=46}
 btn(x+w/2-80,y+h-54,160,46,S.moon?(B.moon<3?'Listen again':'Listen once more'):'Next',next,{main:1});buttons[buttons.length-1].main=1;g.restore()};
const next=()=>{const moon=S.moon;if(moon){if(B.moon<3)visitNow(moonCall(B));else{S=null;L=null;scr='end';endN=0;endT=0;hush=0;fx=[]}save();return}const v=done.v;toMap();if(v>=0&&v<6){B.val=v+1;mapV=scr==='gift'?v:v+1}save()};
// a hand shows the next move, without words, when nothing happens
const hint=()=>{if(idle<(S.first&&!B.saw.slide?1.4:2.4)||press||done||resAt)return;const C=S.C,P=L.pl,mid=i=>[P[i].x+P[i].spr.face[0]*P[i].s,P[i].y+P[i].spr.face[1]*P[i].s+8],u=(now*.55)%1,tap=(x,y)=>hand(x,y+Math.abs(Math.sin(now*3))*-12,Math.sin(now*3)**2<.15);
 if(T){const m=mid(T.p);if(T.g==='tap')tap(...m);else if(T.g==='hold')hand(m[0],m[1],1);else hand(m[0]+Math.sin(now*6)*34,m[1],1);return}
 if(S.first){const f=S.left.find(q=>S.seen[0][q.p][0]);if(f&&(B.saw.slide||idle>3))return tap(...mid(f.p));const per=2*(C.n-1),fold=k=>k%per>C.n-1?per-k%per:k%per,z=Math.max(0,idle-1.4)/1.5,k0=Math.floor(z)+C.me,i=fold(k0),i2=fold(k0+1),e=ease(clamp((z%1-.68)/.32)),a=mid(i),b=mid(i2),j=e<.5?i:i2,p=P[j],v=T0()[j][0],o=clamp((Math.abs(e-.5)-.3)*8);if(o>0){waveInk(v,clamp(p.x,60,W-60),p.y-p.top-16,Math.min(L.cell*1.2,150),o*.8);text(SAYS[v],clamp(p.x,40,W-40),p.y-p.top-36,17,{i:1,b:v?1:0,halo:1,c:rgb(v?SGN_C[0]:INK,o)})}return hand(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,1)}
 if(held>=0&&!B.saw.give)return tap(...mid(S.id<3?S.C.ill[0].p:C.me));
 if(C.ch[2]&&!B.saw.feel)return hand(...mid(C.me),1);if(C.ch[1]&&!B.saw.knock)return tap(...mid(C.me));if(C.turn&&!B.saw.turn)return tap(W-76,it+34);
 if(!B.saw.pick&&held<0){const r=S.seen[0][C.ill[0].p];if(r[0]&&r[2]){const c=L.cards.find(c=>c.id===C.ill[0].id);return tap(c.x+c.w/2,c.y+c.h/2)}const i=S.seen[0].findIndex(r=>!r[2]||!r[0]);if(i>=0)return hand(...mid(i),1)}};

/* ---------- the map: one valley, like a hanging picture */
const siteAt=(j,y0,h)=>{const n=j;return wide?[W*(.1+n*.17),y0+h*[.8,.56,.84,.6,.4][n]]:[W*[.27,.73,.25,.72,.42][n],y0+h*[.97,.83,.66,.51,.33][n]]};
const drawMoon=(x,y,r,k)=>{glow(x,y,r*2);g.fillStyle='rgba(180,184,190,.65)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();g.fillStyle='#fdf6dc';g.fillRect(x-r,y+r-2*r*k,2*r,2*r*k);g.restore();g.lineWidth=1.6;g.strokeStyle=rgb(INK,.6);g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
const drawMap=()=>{const v=mapV,dn=doneIn(B,v),y0=it+62,yb=Hb-54,h=yb-y0-26,pre=S;S=null;g.drawImage(paper(v,0,0,0),0,0,W,H);if(dn){g.globalAlpha=dn/5;g.drawImage(paper(v,0,1,0),0,0,W,H);g.globalAlpha=1}
 const ids=CASES.map((c,i)=>i).filter(i=>CASES[i].v===v),s=clamp(Math.min(wide?W*.17/110:W*.44/110,h*(wide?.4:.24)/100),.5,1.9),mo=moonOpen(B);
 const mr=clamp(h*.075,18,38),mx=wide?W*.93:W*.84,my=y0+mr+4,vals=[0,1,2,3,4,5,6].filter(k=>doneIn(B,k)===5).length,cf=fx.find(f=>f.k==='cof');drawMoon(mx+(cf&&cf.t<.5?Math.sin(now*60)*2:0),my,mr,B.end?1:vals/7);face(g,[mx,my+2,mr/27],B.end?'well':cf&&cf.t<.5?'listen':mo?'ill':'asleep',now);if(cf)for(let i=0;i<4;i++){const u=cf.t/cf.d;g.fillStyle=rgb([255,250,232],.8*(1-u));g.beginPath();g.arc(mx-mr-u*22-i*5,my+6+i*5+u*16,2+i%2,0,TAU);g.fill()}
 const pts=ids.map((_,j)=>siteAt(j,y0+8,h)),lp=along([[pts[0][0]-W*.12,yb],...pts],9);lp.forEach((p,i)=>{if(i%3===0){g.fillStyle=rgb(INK,.3);g.beginPath();g.ellipse(p[0],p[1]+4,3,1.8,0,0,TAU);g.fill()}});
 const O=ids.map((id,j)=>j).sort((a,b)=>pts[a][1]-pts[b][1]);let first=null;for(const j of O){const id=ids[j],c=CASES[id],[x,y]=pts[j],k=Math.round(s*(c.night?1.12:1)*dpr*20)/20,ss=s*(c.night?1.12:1),sp=sprite(c.w[1],k,id),won=B.won[id],op=openCase(B,id),b=still_()?0:Math.sin(now*1.8+j*2)*.012;g.save();g.translate(x,y);if(!op)g.globalAlpha=.3;g.save();g.scale(1,1-b);g.drawImage(sp.pic[won?1:0],-75*ss,-140*ss,150*ss,165*ss);g.scale(ss,ss);if(op)face(g,sp.face,won?'well':'ill',now+j*1.3);g.restore();g.globalAlpha=1;
  if(op){const nm=c.w[0];g.font=`700 14px ${FONT}`;const w=g.measureText(nm).width/2;text(nm,clamp(0,w+4-x,W-w-4-x),12,14,{b:1,halo:1});if(won)for(let i=0;i<3;i++)flower(clamp(0,w+4-x,W-w-4-x)+(i-1)*15,27,5.4,i<won);else{const bx=30*ss,by=-topOf(c.w[1])*ss*.8-10+Math.sin(now*3+j)*3;g.fillStyle=rgb(RED,.22);g.beginPath();g.arc(bx,by,15,0,TAU);g.fill();g.fillStyle=rgb(RED);g.beginPath();g.arc(bx,by,10,0,TAU);g.fill();text('!',bx,by+1,15,{b:1,c:'#fff8ea'});if(first===null)first=[x,y-26*ss]}
   buttons.push({x:x-Math.min(56*ss,W*.22),y:y-Math.min(80*ss,topOf(c.w[1])*ss),w:Math.min(112*ss,W*.44),h:Math.min(80*ss,topOf(c.w[1])*ss)+32,f:()=>openSite(id),t:nm,todo:!won})}g.restore()}
 const dj=ids.findIndex(id=>!B.won[id]),dp=pts[dj<0?4:dj];doctor(g,Math.max(24,dp[0]-46*s),dp[1]+5,clamp(s*.8,.6,1.2),1,0,0);
 text(VAL[v].n,W/2-(wide?0:20),it+22,wide?24:21,{b:1,halo:1});text(mo&&!B.end?'Everybody is well. Almost everybody.':`${dn} of 5 are well`,W/2-(wide?0:20),it+43,14.5,{i:1,halo:1});
 if(mo){first=[mx,my+8];const lx=mx-mr*.2;for(const e of[-6,6])line([[lx+e-12,my+mr+Math.min(120,h*.22)],[lx+e,my+mr-4]],2.6,rgb([128,88,58]));for(let i=0;i<7;i++){const t=i/7,yy=my+mr+Math.min(120,h*.22)*(1-t),q=lx-12*(1-t);line([[q-6,yy],[q+6,yy]],2.2,rgb([128,88,58]))}buttons.push({x:mx-mr-12,y:my-mr-6,w:mr*2+20,h:mr*2+Math.min(120,h*.22),f:()=>{if(B.end){scr='end';endN=4;endT=9;return}if(B.moon>=3){scr='end';endN=0;endT=0;hush=0;fx=[];return}visitNow(B.cur&&B.cur.moon?B.cur:moonCall(B));save()},t:'The moon',todo:!B.end})}
 const ov=openVal(B),by=Hb-46;if(v>0)round(30,by+22,()=>turn(-1),(x,y)=>line([[x+4,y-7],[x-4,y],[x+4,y+7]],3,rgb(INK)),'Back');if(v<ov)round(W-30,by+22,()=>turn(1),(x,y)=>line([[x-4,y-7],[x+4,y],[x-4,y+7]],3,rgb(INK)),'On');
 if(B.end){btn(W/2-142,by,136,44,'Casebook',()=>{scr='book';page=0});btn(W/2+6,by,136,44,'New patient',()=>{visitNow(anyCall(B));save()},{main:1})}else btn(W/2-70,by,140,44,'Casebook',()=>{scr='book';page=0});
 if(idle>2.4&&!press&&first&&(Object.keys(B.won).length<3||mo&&!B.end))hand(first[0],first[1]-Math.abs(Math.sin(now*3))*10,0);S=pre};
const drawBook=()=>{g.drawImage(paper(0,0,0,0),0,0,W,H);g.fillStyle='rgba(250,245,232,.8)';g.fillRect(0,0,W,H);const y0=it+58,y1=Hb-56,ti=['What came out','What came out','Patients','Patients','Patients','Gifts'][page],n=page<2?12:page===5?8:12,cols=wide?(page===5?4:6):page===5?2:3,rows=Math.ceil(n/cols),w=Math.min(W-12,980),cw=w/cols,ch=(y1-y0)/rows,x0=(W-w)/2;
 text(ti,W/2,it+22,21,{b:1});text(page<2?`${B.finds.length} of 24${B.finds.length<24&&B.finds.length>2?'. Rare ones: 1 cure in 6':''}`:page<5?`${Object.keys(B.won).length+(B.end?1:0)} of 36 are well`:`${B.gifts.length} of 8`,W/2,it+43,14.5,{i:1});
 for(let i=0;i<n;i++){const x=x0+(i%cols+.5)*cw,y=y0+Math.floor(i/cols)*ch,sz=Math.min(ch-24,cw*.7,74);
  if(page<2){const k=page*12+i,on=B.finds.includes(k);if(on){pic(THING,FOUND[k][0],x,y+sz/2,sz);const l=wrap(FOUND[k][1],cw-6,13.5);l.slice(0,2).forEach((t,j)=>text(t,x,y+sz+7+j*14,13.5))}else{g.fillStyle=rgb(INK,.07);g.beginPath();g.arc(x,y+sz/2,sz*.3,0,TAU);g.fill();text(k<RARE?'?':'✽',x,y+sz/2,18,{c:rgb(INK,.35)})}}
  else if(page<5){const k=(page-2)*12+i,c=CASES[k],won=k<35?B.won[k]:B.end?3:0,s=sz/125;if(won){if(k<35){const sp=sprite(c.w[1],Math.round(s*dpr*20)/20,k);g.drawImage(sp.pic[1],x-75*s,y+sz-143*s,150*s,165*s);g.save();g.translate(x,y+sz-3*s);g.scale(s,s);face(g,sp.face,'well',now+i);g.restore()}else{drawMoon(x,y+sz/2,sz*.4,1);face(g,[x,y+sz/2,.8],'well',now)}text(k<35?c.w[0]:'The moon',x,y+sz+13,W<400?13:14,{b:1});}else{text('?',x,y+sz/2,20,{c:rgb(INK,.3)})}if(won&&ch>86)for(let j=0;j<3;j++)flower(x+(j-1)*13,y+sz+27,4.6,j<won)}
  else{const id=GIFTS[i],on=B.gifts.includes(id);if(on){pic(GIFTART,id,x,y+sz/2,sz);text(GIFT[id][0],x,y+sz+6,14.5,{b:1});wrap(GIFT[id][1],cw-8,13).slice(0,2).forEach((t,j)=>text(t,x,y+sz+20+j*13,13,{i:1}))}else text('?',x,y+sz/2,20,{c:rgb(INK,.3)})}}
 const by=Hb-46;round(30,by+22,()=>turn(-1),(x,y)=>line([[x+4,y-7],[x-4,y],[x+4,y+7]],3,rgb(INK)),'Page back');round(W-30,by+22,()=>turn(1),(x,y)=>line([[x-4,y-7],[x+4,y],[x-4,y+7]],3,rgb(INK)),'Next page');btn(W/2-60,by,120,44,'Close',()=>{scr='map'},{main:1});buttons[buttons.length-1].main=1};
const drawGift=()=>{const o=B.offer||[];g.drawImage(paper(mapV,0,1,0),0,0,W,H);text(B.end?'The moon says thank you':'The valley says thank you',W/2,it+24,20,{b:1,halo:1});text(o.length>1?'Take one. The other may come back.':'This is for you.',W/2,it+46,15,{i:1,halo:1});const w=Math.min((W-30)/2,250),h=Math.min(250,Hb-it-90),y=(it+66+Hb)/2-h/2;o.forEach((id,i)=>{const x=W/2+(o.length>1?(i?6:-w-6):-w/2),b=still_()?0:Math.sin(now*2+i*2)*3;slip(x,y+b,w,h,{r:16,c:'#fdf9ee'});const sz=Math.min(w*.62,h*.45,110);pic(GIFTART,id,x+w/2,y+b+sz*.62,sz);text(GIFT[id][0],x+w/2,y+b+h*.6,18,{b:1});wrap(GIFT[id][1],w-20,15.5).forEach((l,j)=>text(l,x+w/2,y+b+h*.6+24+j*19,15.5,{i:1}));buttons.push({x,y,w,h,t:GIFT[id][0],f:()=>{B.gifts.push(id);B.offer=null;SND.gift();const v=openVal(B);mapV=B.val=v;scr='map';mapT=0;save()}})})};
const drawEnd=()=>{const f=endN>=4,u=f?clamp(endT/2.5):0;g.drawImage(paper(6,1,0,0),0,0,W,H);g.save();if(shake>0&&!still_())g.translate(Math.sin(now*70)*shake*9,Math.cos(now*57)*shake*6);const y0=it+56,h=Hb-y0,r=Math.min(W*.4,h*(f?.23:.3)),cx=W/2,cy=y0+h*(f?.27:.4),z=1+hush*(endN===3?.16:.05)+Math.sin(now*1.6)*.006;if(f){g.globalAlpha=u;g.fillStyle='rgba(58,74,102,.75)';g.fillRect(-20,-20,W+40,H+40);g.globalAlpha=1}
 const G=g.createRadialGradient(cx,cy,r*.8,cx,cy,r*1.7);G.addColorStop(0,f?'rgba(255,238,180,.75)':'rgba(255,248,224,.5)');G.addColorStop(1,'rgba(255,244,210,0)');g.fillStyle=G;g.fillRect(0,0,W,H);g.save();g.translate(cx,cy);g.scale(z,z);g.fillStyle=f?'#fff3c8':'#fbf5e0';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.lineWidth=3;g.strokeStyle=rgb(INK,.55);g.stroke();for(const[a,b,q]of[[-.55,-.45,.16],[.5,-.5,.11],[.62,.3,.17],[-.6,.42,.1],[.05,.7,.13]]){g.fillStyle='rgba(150,146,140,.22)';g.beginPath();g.ellipse(a*r,b*r,q*r,q*r*.8,0,0,TAU);g.fill()}face(g,[0,0,r/34],f?'well':hush>.05?'listen':'ill',now);g.restore();
 for(const q of fx)if(q.k==='star'){const k=clamp(q.t/q.d),d=r*(.6+q.r*2.6*ease(k)),x=cx+Math.cos(q.a)*d,y=cy+Math.sin(q.a)*d+k*k*80;put(stamp(THING,'star',1),x,y,20,1-k,k*3)}
 // everybody who was ever helped, in colour, looking up
 const all=[1,6,7,14,11,20,21,25,30].slice(0,wide?9:5),yy=Hb-(f?62:8);all.forEach((k,i)=>{const s=clamp(h/820,.4,wide?.95:.62),x=W*(i+.5)/all.length,sp=sprite(CASES[k].w[1],Math.round(s*dpr*20)/20,k),q=f?ease(clamp(endT-1-i*.25)):0;g.drawImage(sp.pic[0],x-75*s,yy-140*s,150*s,165*s);if(q){g.globalAlpha=q;g.drawImage(sp.pic[1],x-75*s,yy-140*s,150*s,165*s);g.globalAlpha=1}g.save();g.translate(x,yy);g.scale(s,s);face(g,sp.face,q>.5?'well':'asleep',now+i);g.restore()});
 if(!f&&!fx.length)doctor(g,cx-r*.9-14,cy+r*.92,1.1,1,0,hush>.05?1:0);g.restore();const c='#fdf8ea',hl='rgba(40,50,68,.8)';if(!f){wrap(LAST[endN],W-60,18,{i:1}).forEach((l,i)=>text(l,W/2,it+30+i*22,18,{i:1,c,halo:hl}));if(hush>0){g.lineWidth=5;g.lineCap='round';g.strokeStyle=rgb(PLUM,.9);g.beginPath();g.arc(cx,cy,r*z+9,-Math.PI/2,-Math.PI/2+TAU*hush);g.stroke()}if(idle>1.8&&!press)hand(cx,cy+r*.45,1)}
 else{const t=endT>7?['"It wasn\'t a bother at all, was it?"']:endT>1.6?['"Oh. Oh, that is SO much better."']:['KOFF!'];t.forEach(l=>wrap(l,W-60,20,{i:1}).forEach((q,i)=>text(q,W/2,it+30+i*24,endT>1.6?19:30,{i:1,b:endT<=1.6,c,halo:hl})));if(endT>3.4)wrap('The moon didn\'t want to be a bother. So it held its cough in. So the wind changed. So the hill snored. So the pond couldn\'t sleep.',Math.min(W-40,560),15.5).forEach((l,i)=>text(l,W/2,cy+r+30+i*20,15.5,{c,halo:hl}));if(endT>5){btn(W/2-80,Hb-46,160,44,'Good night',()=>{toMap()},{main:1});buttons[buttons.length-1].main=1}}};
const draw=()=>{g=g2;g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;buttons=[];if(scr==='case'&&S&&L)drawCase();else if(scr==='map')drawMap();else if(scr==='book')drawBook();else if(scr==='gift')drawGift();else drawEnd();if(kf){const b=picked();if(b&&b.t===kf){g.lineWidth=3;g.strokeStyle=rgb(RED,.9);g.beginPath();g.roundRect(b.x-4,b.y-4,b.w+8,b.h+8,14);g.stroke()}}sndIcon()};

size();let back=0;if(B.cur)try{visitNow(B.cur);draw();back=1}catch(e){B.cur=null;S=null;L=null}
if(back);else if(!B.won[0])visitNow(call(B,0));else toMap();
raf=requestAnimationFrame(frame);


/* own.js */
// The Moon Has a Cough: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps, holds and slides sideways only: a flick up or down changes games at any moment
 rest:()=>scr==='case'?0:48,
 tell:told
});

})();
