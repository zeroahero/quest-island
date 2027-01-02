/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{'use strict';
/* SIM: the rules. No page in here: runs alone in Node. */
const COL='krbgyv',MAXS=10,HANDMAX=8;
/* id: [name, kind c=creature a=action p=place, plain sheets, coloured sheets, power, health, words, effects, joke] */
const C={
k1:['Memo Snail','c',1,0,1,3,'','','Has read the memo. Is on the way.'],
k2:['Doorstop Dog','c',2,0,2,3,'','','Stays. It is the whole job.'],
k3:['Envelope Duck','c',2,0,1,2,'','in draw 1','Opened by mistake.'],
k4:['Cardboard Tortoise','c',3,0,2,5,'thick','','Used to be a box. Misses it.'],
k5:['Filing Moose','c',4,0,4,5,'','','Filed under M. Also under Antlers.'],
k6:['Hat Crab','c',2,0,2,2,'','out draw 1','Under the hat, another hat.'],
k7:['Sticky Moth','c',1,0,3,1,'quick brief','','Gone by lunch.'],
k8:['Unsigned Elephant','c',6,0,6,8,'','','Everybody has seen it. Nobody will sign.'],
k9:['Paper Clip','a',1,0,0,0,'','do buff pick 1 2','Holds more together than most people here.'],
k0:['Eraser','a',2,0,0,0,'','do dmg pick 3','It never happened.'],
r1:['Urgent Hare','c',1,0,2,1,'quick','','Marked urgent by itself.'],
r2:['Hot Tip Fox','c',1,1,3,2,'quick','','You did not hear it from him. You did.'],
r3:['Red Pen Rooster','c',1,1,2,3,'','in dmg weak 1','Corrects the sunrise.'],
r4:['Stamp Bull','c',2,2,5,4,'spill','','Approved. Approved. Approved.'],
r5:['Complaint Wasp','c',1,1,1,3,'','turn hurt 1','Would like to speak to someone.'],
r6:['Final Notice','a',1,2,0,0,'','do dmg pick 5','The ninth final notice.'],
r7:['Strongly Worded Letter','a',1,1,0,0,'','do hurt 3','“Dear Sir” was the friendly part.'],
r8:['Shouting Goat','c',2,1,4,3,'spill','','Reply all.'],
r9:['Deadline Dragon','c',3,3,6,6,'quick','','It was always going to be today.',1],
r0:['Fire Drill','p',1,1,0,0,'','','Everybody out. Quickly. No, quicker.'],
b1:['Paper Swift','c',1,0,1,1,'flies','','Folded in a meeting.'],
b2:['Air Mail Gull','c',1,1,2,2,'flies','','Delivers. Then eats it.'],
b3:['Post Pelican','c',2,1,2,3,'flies','in draw 1','Room for one more. And one more.'],
b4:['Carbon Heron','c',2,2,4,3,'flies','','Stands on one leg in case of forms.'],
b5:['Water Cooler Fish','c',1,1,2,5,'','','Knows everything about everybody.'],
b6:['Return to Sender','a',1,1,0,0,'','do back pick','Not known at this table.'],
b7:['Paper Round','a',1,1,0,0,'','do draw 2','Thrown from a bicycle, roughly at the door.'],
b8:['Whale of a File','c',3,2,4,7,'','in back strong','Please allow 28 days.'],
b9:['Grand Albatross','c',3,3,4,6,'flies','turn draw 1','Has not touched the ground since March.',1],
b0:['Open Window','p',1,1,0,0,'','','Somebody is always cold.'],
g1:['Pot Plant Frog','c',1,0,1,3,'','','Came with the plant.'],
g2:['Compost Pig','c',1,1,1,3,'','turn grow 1 1','Everything is going rather well.'],
g3:['Tea Bear','c',2,2,4,7,'','','Two sugars. Bags, not lumps.'],
g4:['Lunchbox Hedgehog','c',1,1,2,3,'thick','','Someone’s name is on it.'],
g5:['Watering Can','a',1,1,0,0,'','do buff pick 2 3','A little every day. All at once.'],
g6:['Herbal Tea','a',1,1,0,0,'','do heal 4;do draw 1','Tastes like a hedge. Helps.'],
g7:['Fern Stag','c',3,1,5,5,'','','Has been told about the ceiling lights.'],
g8:['Recycling Snake','c',2,1,3,3,'','in fetch','Nothing is ever really thrown away.'],
g9:['Mossback','c',4,3,8,9,'thick','','Sat down in 1911. Is thinking about it.',1],
g0:['Potted Jungle','p',1,1,0,0,'','','Nobody waters it. That is the worrying part.'],
y1:['Pencil Mice','c',1,0,1,1,'','in make t1 1','One writes. One rubs out.'],
y2:['Carbon Copycat','c',2,1,2,3,'','in copy','Signed twice. Signed twice.'],
y3:['Team Leader Goose','c',1,1,1,3,'','in cheer 1 0','“We” is doing a lot of work there.'],
y4:['Paper Chain Penguin','c',2,1,3,2,'','out make t2 1','Pull one and there is another.'],
y5:['Tear-Off Worm','c',1,1,1,5,'halves','','Along the dotted line, please.'],
y6:['Staff Meeting','a',1,1,0,0,'','do make t1 3','Could have been a letter.'],
y7:['Pay Rise','a',1,1,0,0,'','do cheer 1 1','Two pence, before tax.'],
y8:['Union Badger','c',2,2,3,5,'','in cheer 1 1','Knows the rules. Wrote the rules.'],
y9:['Queen of Notes','c',3,3,3,7,'','turn make t3 1','She has left you a message. And another.',1],
y0:['Overtime','p',1,1,0,0,'','','The clock is right. That is the problem.'],
v1:['Night Shift Bat','c',1,0,2,1,'shy','','Works best when nobody is looking.'],
v2:['Stapler Crab','c',1,1,2,3,'','in staple strong 1','Click.'],
v3:['Ink Squid','c',2,1,2,4,'','in damp strong 1','There was a leak. It was him.'],
v4:['Fine Print Spider','c',1,1,1,3,'snip','','See clause nine.'],
v5:['Turn It Over','a',0,1,0,0,'','do turn pick','There is something on the back.'],
v6:['Sticky Tape','a',1,1,0,0,'','do staple all 1','Where is the end? There is no end.'],
v7:['Into the Basket','a',2,2,0,0,'','do bin pick','A perfect throw. Nobody saw.'],
v8:['Poaching Owl','c',3,2,2,4,'','in steal weak','“How would you like to work nights?”'],
v9:['The Small Hours','c',3,3,5,5,'shy snip','','Something walked over the desk at 3.14.',1],
v0:['Lights Out','p',1,1,0,0,'','','Nobody hits back at what they can’t see.'],
t1:['Clip Mouse','c',0,0,1,1,'','','Temporary staff.'],
t2:['Next Penguin','c',0,0,2,1,'','','Holding hands with nobody now.'],
t3:['Note Bee','c',0,0,1,1,'flies','','Bzz. Call back.']};
const PLACES={r0:'Every creature may strike at once',b0:'All who fly have +1 power',g0:'Every creature gains +1 health each turn',y0:'Both get one more sheet each turn',v0:'Nobody strikes back',
 post:'Both draw one more card each turn',three:'Only three creatures on each side',echo:'A lost creature costs its person 1 heart',sky:'Everybody flies',draught:'Every other turn the weakest of two or more creatures blows back to its hand'};
const PNAME={post:'The Late Post',three:'Alphabetical Order',echo:'Thin Walls',sky:'The Shaft Is On',draught:'The Draught'};
const WORDS={quick:'Strikes at once',brief:'Gone at the end of the turn',flies:'Flies over everybody',spill:'Extra damage goes on to the person',thick:'Takes 1 less damage',shy:'Hides behind the others',halves:'Tears into two when hurt',snip:'Whatever it wounds is gone'};
const card=id=>{const c=C[id];return c.o||(c.o={id,name:c[0],kind:c[1],a:c[2],m:c[3],p:c[4],h:c[5],words:c[6]?c[6].split(' '):[],fx:c[7]?c[7].split(';').map(s=>s.split(' ')):[],joke:c[8],one:!!c[9],col:id[0]==='t'?'k':id[0],token:id[0]==='t',cost:c[2]+c[3]})};
const ALL=Object.keys(C).filter(i=>i[0]!=='t'),most=id=>card(id).one?1:2;
const FX={draw:n=>`draw ${n==1?'a card':n+' cards'}`,dmg:(w,n)=>w==='pick'?`${n} damage to a creature`:`${n} damage to the weakest opposite`,hurt:n=>`the other person loses ${n}`,heal:n=>`you gain ${n} hearts`,buff:(w,a,b)=>`a creature gets +${a} power and +${b} health`,grow:(a,b)=>`gains +${a} power and +${b} health`,cheer:(a,b)=>`your others get +${a} power${+b?` and +${b} health`:''}`,make:(t,n)=>`${n==1?'a '+card(t).name:n+' '+card(t).name.replace('Mouse','Mice')} ${n==1?'joins':'join'} you`,copy:()=>'copies itself',back:w=>w==='pick'?'a creature goes back to its hand':'the strongest opposite goes back to its hand',staple:(w,n)=>w==='all'?'everybody opposite misses a turn':'the strongest opposite misses a turn',damp:(w,n)=>`the strongest opposite gets damp and loses ${n} each turn`,turn:()=>'a creature swaps power and health',bin:()=>'a creature goes in the basket',steal:()=>'the weakest opposite joins you',fetch:()=>'your last lost creature comes back to your hand'};
const WHEN={in:'Arrives: ',out:'When lost: ',turn:'Each turn: ',do:''};
const says=id=>{const c=card(id),up=s=>s[0].toUpperCase()+s.slice(1);if(c.kind==='p')return PLACES[id];const out=c.words.map(w=>WORDS[w]);let last='';for(const [w,op,...n] of c.fx){const t=FX[op](...n).replace(w==='do'?'your others':'\n','your creatures');if(w==='do'&&last)out[out.length-1]+=', '+t;else out.push(WHEN[w]?WHEN[w]+t:up(t));last=w}return out.join('. ')};

const rnd=S=>{let t=S.rng=(S.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const shuffle=(S,a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const view=S=>({place:S.place,nail:S.nail,who:S.who,turn:S.turn,s:S.s.map(q=>({life:q.life,max:q.max,hand:q.hand.slice(),deck:q.deck.length,sheets:{...q.sheets},bin:q.bin,f:q.f.map(u=>({...u,pow:pow(S,u)}))}))});
const say=(S,e,d)=>{if(S.log)S.log.push({e,...d,v:view(S)})};
const pow=(S,u)=>Math.max(0,u.p+(S.place==='b0'&&flies(S,u)?1:0)),flies=(S,u)=>S.place==='sky'||u.w.includes('flies'),has=(u,w)=>u.w.includes(w);
const total=q=>{let n=0;for(const c of COL)n+=q.sheets[c];return n},room=S=>S.place==='three'?3:5;
const canPay=(S,w,id)=>{const c=card(id),q=S.s[w];return q.sheets[c.col]>=c.m&&total(q)>=c.cost};
const pay=(S,w,id)=>{const c=card(id),s=S.s[w].sheets;s[c.col]-=c.m;let a=c.a;const k=Math.min(a,s.k);s.k-=k;a-=k;while(a-->0){let b='';for(const x of COL)if(x!=='k'&&s[x]>0&&(!b||s[x]>s[b]))b=x;s[b]--}};
const gain=(S,w,col,n)=>{const q=S.s[w];while(n-->0&&total(q)<MAXS)q.sheets[col]++};
const draw=(S,w,n)=>{const q=S.s[w];while(n-->0&&!S.over){if(!q.deck.length){q.tired++;q.life-=q.tired;say(S,'empty',{w,n:q.tired});dead(S);continue}const id=q.deck.pop();if(q.hand.length>=HANDMAX){say(S,'full',{w,id});gain(S,w,card(id).col,1);continue}q.hand.push(id);say(S,'draw',{w,id})}};
const dead=S=>{if(S.over)return;if(S.s[1].life<=0)S.over=1;else if(S.s[0].life<=0)S.over=2;if(S.over)say(S,'over',{won:S.over===1})};
const find=(S,u)=>{for(let w=0;w<2;w++){const i=S.s[w].f.findIndex(x=>x.u===u);if(i>=0)return[w,i,S.s[w].f[i]]}return null};
const enter=(S,w,id,over)=>{const q=S.s[w];if(q.f.length>=room(S))return null;const c=card(id),u={u:++S.uid,c:id,p:c.p,h:c.h,m:c.h,w:c.words.slice(),wait:1,done:0,st:0,wet:0,...over};if(S.place==='r0'||has(u,'quick'))u.wait=0;
 if(q.perk&&!q.first&&!card(id).token){q.first=1;if(q.perk.includes('cup')){u.p++;u.h+=2;u.m+=2}if(q.perk.includes('bell'))u.wait=0}
 if(q.perk?.includes('ruler')&&(c.token||c.cost===1)){u.h++;u.m++}
 q.f.push(u);return u};
const lose=(S,w,i,how)=>{const q=S.s[w],[u]=q.f.splice(i,1);say(S,'gone',{w,u:u.u,c:u.c,how});if(!card(u.c).token){q.lost.push(u.c)}if(q.perk?.includes('shred'))hurt(S,1-w,1);if(S.place==='echo'){q.life--;say(S,'person',{w,n:1});dead(S)}if(how!=='brief')run(S,w,u,'out')};
const wound=(S,un,n,dry)=>{const f=find(S,un);if(!f||n<=0)return 0;const[w,,u]=f;if(has(u,'thick')&&!dry)n=Math.max(0,n-1);const h=u.h;u.h-=n;say(S,'hit',{w,u:un,n});return Math.max(0,n-h)};
/* clear away whoever has no health left, oldest first */
const sweep=S=>{for(let go=1;go;){go=0;for(let w=0;w<2&&!go;w++)for(let i=0;i<S.s[w].f.length;i++)if(S.s[w].f[i].h<=0){lose(S,w,i,'');go=1;break}}
 for(let w=0;w<2;w++)for(const u of S.s[w].f.slice())if(has(u,'halves')&&u.h<u.m&&u.h>1&&S.s[w].f.length<room(S)){const a=Math.ceil(u.h/2),b=Math.floor(u.h/2);u.h=u.m=a;const n=enter(S,w,u.c,{p:u.p,h:b,m:b,w:u.w.slice(),half:1});u.half=1;say(S,'tear',{w,u:u.u,n:n&&n.u})}};
const hurt=(S,w,n)=>{if(n<=0||S.over)return;const q=S.s[w];if(q.perk?.includes('vest')&&!q.vest){q.vest=1;n--}if(n<=0)return;q.life-=n;say(S,'person',{w,n});dead(S)};
const pickable=(S,w)=>{const f=S.s[w].f,o=f.filter(u=>!has(u,'shy'));return o.length?o:f};
const strong=(S,w)=>{let b=null;for(const u of S.s[w].f)if(!b||pow(S,u)*10+u.h>pow(S,b)*10+b.h)b=u;return b},weak=(S,w)=>{let b=null;for(const u of S.s[w].f)if(!b||u.h*10+pow(S,u)<b.h*10+pow(S,b))b=u;return b};
const goHand=(S,w,u)=>{const q=S.s[w],i=q.f.indexOf(u);if(i<0)return;q.f.splice(i,1);const full=!card(u.c).token&&q.hand.length>=HANDMAX;if(full)gain(S,w,card(u.c).col,1);else if(!card(u.c).token)q.hand.push(u.c);say(S,'back',{w,u:u.u,c:u.c});if(full)say(S,'full',{w,id:u.c})};
/* what a card does. u: the creature itself, if any. t: who was picked */
const run=(S,w,u,when,id,t)=>{const c=card(id||u.c),o=1-w;for(const[wh,op,x,y,z] of c.fx){if(wh!==when||S.over)continue;const T=x==='pick'?find(S,t)?.[2]:x==='strong'?strong(S,o):x==='weak'?weak(S,o):null;
 if(op==='draw')draw(S,w,+x);else if(op==='dmg'){if(T){wound(S,T.u,+y);sweep(S)}}else if(op==='hurt'){if(u)say(S,'spark',{w,u:u.u});hurt(S,o,+x)}else if(op==='heal'){const q=S.s[w];q.life=Math.min(q.max,q.life+ +x);say(S,'heal',{w,n:+x})}
 else if(op==='buff'){if(T){T.p+=+y;T.h+=+z;T.m+=+z;say(S,'buff',{u:T.u})}}else if(op==='grow'){u.p+=+x;u.h+=+y;u.m+=+y;say(S,'buff',{u:u.u})}
 else if(op==='cheer'){for(const f of S.s[w].f)if(f!==u){f.p+=+x;f.h+=+y;f.m+=+y}say(S,'cheer',{w,u:u&&u.u})}
 else if(op==='make'){for(let i=0;i<+y;i++){const n=enter(S,w,x);if(n)say(S,'make',{w,u:n.u,c:x})}}
 else if(op==='copy'){const n=enter(S,w,u.c,{p:u.p,h:u.h,m:u.m});if(n)say(S,'make',{w,u:n.u,c:u.c,from:u.u})}
 else if(op==='back'){if(T)goHand(S,find(S,T.u)[0],T)}
 else if(op==='staple'){for(const f of x==='all'?S.s[o].f:T?[T]:[]){f.st=Math.max(f.st,+y);say(S,'staple',{u:f.u})}}
 else if(op==='damp'){if(T){T.wet+=+y;say(S,'wet',{u:T.u})}}
 else if(op==='turn'){if(T){const p=T.p;T.p=T.h;T.h=T.m=p;say(S,'flip',{u:T.u});sweep(S)}}
 else if(op==='bin'){if(T){const f=find(S,T.u);lose(S,f[0],f[1],'bin')}}
 else if(op==='steal'){if(T&&S.s[w].f.length<room(S)){const q=S.s[o];q.f.splice(q.f.indexOf(T),1);T.wait=S.place==='r0'||has(T,'quick')?0:1;T.done=0;S.s[w].f.push(T);say(S,'steal',{w,u:T.u})}}
 else if(op==='fetch'){const q=S.s[w];if(q.lost.length&&q.hand.length<HANDMAX){const b=q.lost.pop();q.hand.push(b);say(S,'draw',{w,id:b,from:'lost'})}}}};
const needs=id=>card(id).fx.some(f=>f[0]==='do'&&f[2]==='pick'),kind=id=>card(id).fx.find(f=>f[0]==='do')?.[1];
/* everything that may be done now. ['play',i,t] ['bin',i] ['hit',u,t] ['end']; t 0 is the person */
const targets=(S,u)=>{const o=1-S.who,f=find(S,u);if(!f||f[0]!==S.who||f[2].wait||f[2].done||f[2].st||pow(S,f[2])<=0)return[];const t=pickable(S,o).map(x=>x.u);if(!S.s[o].f.length||flies(S,f[2]))t.push(0);return t};
const picks=(S,id)=>{const k=kind(id),w=S.who;return k==='buff'?S.s[w].f.map(u=>u.u):k==='back'||k==='turn'?[...pickable(S,1-w),...S.s[w].f].map(u=>u.u):pickable(S,1-w).map(u=>u.u)};
const canPlay=(S,i)=>{const id=S.s[S.who].hand[i];if(!id||!canPay(S,S.who,id))return false;const c=card(id);return c.kind==='c'?S.s[S.who].f.length<room(S):c.kind==='p'?!S.nail&&S.place!==id:!needs(id)||picks(S,id).length>0};
const moves=S=>{const q=S.s[S.who],m=[],seen={};if(S.over)return m;for(let i=0;i<q.hand.length;i++){const id=q.hand[i];if(seen[id])continue;seen[id]=1;if(canPlay(S,i)){if(needs(id))for(const t of picks(S,id))m.push(['play',i,t]);else m.push(['play',i,0])}if(q.bin>0)m.push(['bin',i])}for(const u of q.f)for(const t of targets(S,u.u))m.push(['hit',u.u,t]);m.push(['end']);return m};
const act=(S,m)=>{const w=S.who,q=S.s[w];if(S.over)return false;
 if(m[0]==='play'){const id=q.hand[m[1]];if(!canPlay(S,m[1])||needs(id)&&!picks(S,id).includes(m[2]))return false;pay(S,w,id);q.hand.splice(m[1],1);const c=card(id);
  if(c.kind==='c'){const u=enter(S,w,id);say(S,'play',{w,u:u.u,c:id});run(S,w,u,'in')}else if(c.kind==='p'){S.place=id;if(id==='r0')for(const s of S.s)for(const u of s.f)u.wait=0;say(S,'place',{w,c:id})}else{say(S,'cast',{w,c:id,t:m[2]});run(S,w,null,'do',id,m[2])}sweep(S)}
 else if(m[0]==='bin'){if(q.bin<=0||!q.hand[m[1]])return false;const[id]=q.hand.splice(m[1],1);q.bin--;gain(S,w,card(id).col,q.perk?.includes('index')?3:2);say(S,'bin',{w,c:id})}
 else if(m[0]==='hit'){if(!targets(S,m[1]).includes(m[2]))return false;const[,,a]=find(S,m[1]),p=pow(S,a);a.done=1;say(S,'lunge',{w,u:a.u,t:m[2]});
  if(!m[2])hurt(S,1-w,p);else{const[o,,d]=find(S,m[2]),r=S.place==='v0'?0:pow(S,d),dh=d.h,ah=a.h,ex=wound(S,d.u,p);if(has(a,'snip')&&d.h<dh)d.h=0;if(r)wound(S,a.u,r);if(r&&has(d,'snip')&&a.h<ah)a.h=0;if(has(a,'spill'))hurt(S,o,ex);if(!S.over)sweep(S)}}
 else if(m[0]==='end')endTurn(S);else return false;return true};
const endTurn=S=>{const w=S.who,q=S.s[w];for(let i=q.f.length-1;i>=0;i--){const u=q.f[i];if(u.st)u.st--;if(has(u,'brief'))lose(S,w,i,'brief')}if(S.over)return;S.who=1-w;if(S.who===0)S.turn++;startTurn(S)};
const startTurn=S=>{const w=S.who,q=S.s[w];q.bin=q.perk?.includes('basket')?2:1;q.vest=0;for(const u of q.f){u.wait=0;u.done=0}say(S,'turn',{w});gain(S,w,'k',2+(S.place==='y0'?1:0));for(const u of q.f)gain(S,w,card(u.c).col,1);say(S,'sheets',{w});
 if(S.place==='draught'&&S.turn>1&&q.f.length>1&&S.turn%2){const u=weak(S,w);goHand(S,w,u)}
 for(const u of q.f.slice()){if(u.wet)wound(S,u.u,u.wet,1)}sweep(S);if(S.over)return;if(S.place==='g0'){for(const u of q.f){u.h++;u.m++}if(q.f.length)say(S,'cheer',{w})}
 for(const u of q.f.slice())if(!S.over&&find(S,u.u))run(S,w,u,'turn');if(S.over)return;if(q.perk?.includes('biscuit')&&S.turn>1&&q.life<q.max){q.life++;say(S,'heal',{w,n:1})}
 draw(S,w,1+(S.place==='post'?1:0)+(q.perk?.includes('tray')&&!q.hand.length?1:0))};
/* Two hands are dealt and the one with more cheap cards is kept, for both sides */
const deal=(S,q,n)=>{let best=null,b=-1;for(let k=0;k<2;k++){const d=shuffle(S,q.deck.slice()),h=d.slice(-n),c=Math.min(2,h.filter(i=>card(i).cost<=2&&card(i).kind==='c').length)+(h.some(i=>card(i).cost===1&&card(i).kind==='c')?1:0);if(c>b){b=c;best=d}}q.deck=best;for(let i=0;i<n;i++)q.hand.push(q.deck.pop())};
const side=(deck,life,perk)=>({life,max:life,hand:[],deck:deck.slice(),lost:[],f:[],sheets:{k:0,r:0,b:0,g:0,y:0,v:0},bin:1,tired:0,perk,first:0,vest:0});
const newDuel=o=>{const S={rng:o.seed|0,uid:0,turn:1,who:0,over:0,place:o.place||null,nail:!!o.nail,foe:o.foe,late:!!o.late,noise:o.noise||0,s:[side(o.deck,o.life,o.perks||[]),side(o.foeDeck,o.foeLife,null)],log:null};
 const p=o.perks||[];if(o.fixed)for(let i=0;i<2;i++){const q=S.s[i];q.deck.reverse();for(let k=0;k<3;k++)q.hand.push(q.deck.pop())}else{deal(S,S.s[0],4+(p.includes('sugar')?1:0));deal(S,S.s[1],o.foeHand||4)}
 if(p.includes('weight')){S.s[0].life+=4;S.s[0].max+=4}if(p.includes('horn')){S.s[1].life-=3;S.s[1].max-=3}if(p.includes('inks')){const n=c=>o.deck.filter(i=>card(i).col===c).length;S.s[0].sheets[[...'rbgyv'].sort((a,b)=>n(b)-n(a))[0]]=1}startTurn(S);return S};
const clone=S=>({...S,log:null,s:S.s.map(q=>({...q,hand:q.hand.slice(),deck:q.deck.slice(),lost:q.lost.slice(),sheets:{...q.sheets},f:q.f.map(u=>({...u,w:u.w}))}))});

/* The computer: tries everything it may do, looks at the table afterwards and takes the best. It never looks into the other hand or at the order of its own deck */
const worth=(S,u)=>{const p=pow(S,u);let v=p*1.15+u.h*.85+.6;for(const w of u.w)v+=w==='flies'?p*.55:w==='spill'?p*.25:w==='thick'?1.3:w==='snip'?1.8:w==='shy'?.8:w==='halves'?.8:0;for(const f of card(u.c).fx)if(f[0]==='turn')v+=2;else if(f[0]==='out')v+=.8;if(has(u,'brief'))v=0;if(u.st)v-=p*.5;if(u.wet)v-=1.2*u.wet;return Math.max(.2,v)};
const judge=(S,w,ds)=>{if(S.over)return S.over===w+1?1e4:-1e4;const a=S.s[w],b=S.s[1-w];let v=0,ta=0,tb=0;for(const u of a.f){v+=worth(S,u);if(!b.f.length||flies(S,u))ta+=pow(S,u)}for(const u of b.f){v-=worth(S,u);if(!u.st&&(!a.f.length||flies(S,u)))tb+=pow(S,u)}
 const L=x=>x>0?6*Math.log2(1+x/3)+x*.35:-50;v+=L(a.life)-L(b.life);if(tb>=a.life)v-=60;else v-=tb*.5;v+=ta*.3;v+=Math.min(6,a.hand.length)*1.5+Math.min(7,total(a))*.22;if(ds)v+=(a.deck.length-ds)*1.5;return v};
const think=(S,noise)=>{const w=S.who,ds=S.s[w].deck.length,base=judge(S,w,0);let best=['end'],bv=base+.05,all=moves(S);
 for(const m of all){if(m[0]==='end')continue;const T=clone(S);if(!act(T,m))continue;
  /* cards it drew while trying are counted as unknown cards */
  let v=judge(T,w,0);if(m[0]==='bin'){const id=S.s[w].hand[m[1]],c=card(id);const q=S.s[w],stuck=c.m>0&&!canPay(S,w,id)&&total(q)>=c.cost-1,opens=!S.s[w].hand.some((x,i)=>canPlay(S,i))&&q.hand.some((x,i)=>i!==m[1]&&canPay(T,w,x)&&card(x).cost>2);v=base-1+(opens?1.8:0)+(stuck&&q.hand.length>4?.8:0)+(total(q)>=8?-2:0)}
  if(noise)v+=(rnd(S)-.5)*noise;if(v>bv){bv=v;best=m}}
 return best};
/* the careful one: for each of its best first moves it plays its turn to the end, lets the other answer, and judges then */
/* what it can't know is guessed: the other hand and pile become everyday cards, its own pile is mixed */
const GUESS=['k2','r1','k4','g1','y1','b1','k5','r3','k2','k3'];
const blind=(S,w)=>{const T=clone(S),o=T.s[1-w];o.hand=o.hand.map((_,i)=>GUESS[(i+S.turn)%10]);o.deck=o.deck.map((_,i)=>GUESS[(i*3+S.turn)%10]);T.rng=S.turn*7919+S.uid;shuffle(T,T.s[w].deck);return T};
const plan=S=>{const w=S.who,B=blind(S,w),c=moves(S).map(m=>{const T=clone(B);act(T,m);return[m,judge(T,w)-(m[0]==='bin'?1:0),T]}).sort((a,b)=>b[1]-a[1]),top=c.slice(0,6),e=c.find(x=>x[0][0]==='end');if(!top.includes(e))top.push(e);let best=['end'],bv=-1e9;
 for(const[m,,T]of top){let n=0;while(!T.over&&T.who===w&&n++<14)act(T,think(T,0));while(!T.over&&T.who!==w&&n++<30)act(T,think(T,0));const v=judge(T,w);if(v>bv){bv=v;best=m}}return best};
/* LEVELS: the people, their decks and what they say. Part of the rules. */
const FLOORS=[{n:'The Post Room',c:'k'},{n:'The Tea Kitchen',c:'g'},{n:'Filing',c:'y'},{n:'Complaints',c:'r'},{n:'The Night Desk',c:'v'},{n:'The Air Shaft',c:'b'},{n:'The Top Floor',c:'k'}];
/* name, what they do, hearts, wobble (how often they choose badly), deck (two of each, ! means one), place, look, hello, when beaten, when they win */
const FOES=[
['Wilf','Sorts the post by mood',6,9,'k1 k1 k3 k6 k2','','0 mop k r cap','A new one! Sit, sit.','Oh, you’ve done this before.','Beginner’s luck. Mine, for once.'],
['Bernadette','In charge of string',8,7,'k1 y1 k2 k3 k6 k9 k4','','2 bun r y specs','I have string for this. And for you.','I am at the end of it.','Tied up nicely.'],
['Dennis','Delivers mostly to himself',6,9,'k1 b1 k7 k2 k3 b2 k4 k9 k5','','1 flat y b tash','Special delivery! It’s me.','Return to Dennis.','Signed for!'],
['Mrs. Parcel','Head of Post',9,6,'k1 r1 k2 k3 k6 r3 k4 k5 r7 !k8','post','4 tower r k pearls','Handle me with care, dear.','Well! This side up, I suppose.','Fragile, were you?'],
['Keith','Watches the kettle',9,5,'g1 k1 g2 k2 g4 g6 k5 g3','','3 mop g g mug','It never boils while I look.','It boiled! I looked away for you.','Watched it the whole time.'],
['Auntie Crumb','Not anybody’s aunt',9,5,'g1 k3 g2 g4 g5 g6 g8 g3 k0','','2 curls k y pearls','You’re thin. Fold something.','Have a biscuit. Have the tin.','Eat, then try again.'],
['Nigel','Biscuit audit',8,5.5,'g1 k6 y1 g2 g4 g5 g8 g7 k9 k4','','0 flat v g specs','Two are missing. I have a list.','They were in my pocket.','It adds up. You don’t.'],
['Sir Steep','Head of Tea',9,7,'g1 g1 g2 g4 g5 g8 g3 g7 k0 !g9','g0','5 bald g v monocle','Four minutes. Not three. Four.','Over-brewed. Entirely my fault.','A weak cup, I’m afraid.'],
['Abigail Aabb','Always first',12,3.5,'y1 k1 y3 y4 k2 y6 y7 k9 y5','','1 bun y r bow','Me first. You first, but after me.','I was first to lose, though.','First again!'],
['Mr. Middle','Neither here nor there',11,3.2,'y1 k2 y3 y4 y2 y5 y7 k4 k0 y8','','3 flat k k tash','I could go either way.','That was the other way.','On balance, me.'],
['Zoltan Zz','Always last',12,3,'y1 v1 y3 y2 y4 y6 y7 y8 v2 k5','','4 curls v y cap','Oh. Is it my turn? Already?','Last. As is right.','Last laugh, technically.'],
['The Index','Head of Filing',16,2.6,'y1 y3 y4 y2 y5 y7 y8 k5 k0 v2 !y9','three','0 tower y b specs','See under: you, defeat of.','See under: oh.','Filed.'],
['Gladys Huff','Has written in',12,2.6,'r1 k7 r2 r3 r5 r7 k0 r8','','2 curls r r pearls','I should like it noted that you’re late.','I shall be writing to myself.','Noted!'],
['Roger','Well, actually',13,2.4,'r1 r2 r3 r5 r8 r4 r7 k0 k4','','1 mop r b specs','Well, actually, I go second.','Well. Actually. Yes.','Well, actually, you lost.'],
['Little Tim','Has a list',14,2.2,'r1 r1 r2 r3 r5 r8 r6 r7 y7 r4','','3 spike y r bow','Item one: you.','Item one: crossed out. Item two: well played.','Tick.'],
['Madam Escalation','Head of Complaints',18,1.8,'r1 r2 r3 r5 r8 r4 r6 r7 r0 k0 !r9','echo','5 tower v r earrings','I’ll take this higher. I am higher.','There is nobody above me. Oh. There’s you.','Case closed.'],
['Somebody','Name not on file',14,2,'v1 v2 k1 v4 v3 v5 k2 v7 k6','','6 hood v v none','You can see me? How annoying.','I was never here.','Nobody beat you. Remember that.'],
['Ines','Dream returns',15,1.8,'v1 v2 v4 v3 v6 v5 b1 k5 v8 v7','','4 long b v moon','This one’s yours. You left it on a bus.','I’ll wake up in a minute.','Sleep on it.'],
['Count Overtime','Has not gone home',11,4.5,'v1 v1 v2 v4 v3 v6 v7 v8 k5 k8','','6 slick r v tash','It is only nine. In the morning? Which?','May I go home now?','Stay. Everyone stays.'],
['The Night Clerk','Head of Nothing in Particular',20,1.3,'v1 v2 v4 v3 v6 v7 v8 v5 k0 b4 !v9','v0','6 hood b y moon','Mind the lamp. There isn’t one.','Ah. It gets light.','Good night.'],
['Captain Draft','Has a scarf',16,1.4,'b1 b1 b2 b3 b4 b5 k9 k0 b7','','1 slick b r scarf','Chocks away! What are chocks?','Mayday. Is it May?','Smooth landing. On you.'],
['Pip','Weighs almost nothing',16,1.2,'b1 b2 b3 b4 b6 b5 y7 r1 b7 k0','','2 spike y b none','Hold my ankle, would you?','Wheeee. I mean, oh no.','Light work!'],
['Olga','Of the tubes',18,1,'b1 b2 b5 b3 b6 b4 b8 v2 k0 k4','','0 bun b k earrings','Thoomp. That was your lunch.','Thoomp. That was me.','Thoomp!'],
['Commodore Whoosh','Head of Up',22,.8,'b1 b2 b3 b4 b5 b6 b8 r3 k9 k0 !b9','sky','5 bald b y scarf','Up is not a direction. It’s a career.','Down, then. How novel.','Mind your head.'],
['The Deputy','Speaks for the Minister',17,0.8,'r1 r3 k5 g4 g3 k0 r6 r4 g8 g7','','3 slick k v monocle','The Minister is delighted. I’m told.','I shall have to tell him. Again.','He is still delighted.'],
['The Deputy’s Deputy','Holds the door',20,0.6,'y1 v2 y4 y2 v3 y8 v7 v8 y7 k0 !y9','','1 mop y v bow','He’s out. I’m in. For once.','I’ll hold the door for you.','Door’s shut.'],
['The Minister','Has the second best desk',24,.5,'k1 r1 b2 g2 v2 k5 g3 b4 v7 r6 y8 !g9 !r9 !k8','y0','5 tower k r monocle','I haven’t folded since school.','Take the chair. Mind the window.','I still have it!'],
['The Draught','Under the window since the beginning',25,.3,'b1 b2 v1 b3 v3 b4 b6 b8 v6 v7 v2 !b9 !v9','draught','7 wind b b none','ffffffffffff','ffff. ff. f.','FFFFFFF']];
const START=['r1','r1','k1','k1','k2','k2','k3','k3','k7','y1','y1','r3','r3','r7','k9','k4'];
/* the first table is laid out by hand: a quick one first, nothing that can go wrong */
const FIRST={me:['r1','k1','k2','k3','r1','k9','k2','k7','y1','k4','k1','r3'],foe:['k1','k3','k2','k1','k6','k1','k2','k3','k1','k6','k2']};
const deckOf=n=>{const d=[];for(const x of FOES[n][4].split(' '))x[0]==='!'?d.push(x.slice(1)):d.push(x,x);while(d.length<14)d.push(...d.slice(0,14-d.length));return d};
/* what they put up: cards of theirs you may still have. Shown openly, pick one */
const offers=(n,own)=>{const seen=[...new Set(FOES[n][4].split(' ').map(x=>x.replace('!','')))].filter(i=>(own[i]||0)<most(i));seen.sort((a,b)=>(own[a]||0)-(own[b]||0)||(card(b).one-card(a).one)||(card(b).col!=='k')-(card(a).col!=='k')||(n*7+card(b).cost*3)%5-(n*7+card(a).cost*3)%5||(a<b?-1:1));/* never fewer than three to choose from: small cards in the colours of this floor and the next */
 if(seen.length&&seen.length<3){const f=Math.floor(n/4),c=[FLOORS[f].c,FLOORS[Math.min(6,f+1)].c,'rbgyv'[n%5]],m=ALL.filter(i=>!card(i).one&&card(i).cost<=3+f/2&&(own[i]||0)<most(i)&&!seen.includes(i)).sort((a,b)=>(own[a]||0)-(own[b]||0)||c.includes(card(b).col)-c.includes(card(a).col)||(card(b).kind==='c')-(card(a).kind==='c')||(card(a).cost*3+n)%4-(card(b).cost*3+n)%4||(a<b?-1:1));seen.push(...m.slice(0,3-seen.length))}return seen.slice(0,3)};
const spare=own=>ALL.filter(i=>(own[i]||0)<most(i)).sort((a,b)=>(own[a]||0)-(own[b]||0)||(a<b?-1:1));
const THINGS={weight:['Paperweight','You start with 4 more hearts'],basket:['Second Basket','Throw away two cards a turn'],cup:['Good Cup','Your first creature gets +1 power and +2 health'],sugar:['Sugar Bowl','You start with one more card'],index:['Card Index','A card thrown away gives three sheets, not two'],ruler:['Long Ruler','Creatures that cost one sheet, and all helpers, get +1 health'],horn:['Loudhailer','They start with 3 fewer hearts'],bell:['Desk Bell','Your first creature strikes at once'],inks:['Ink Pot','You start with one more sheet, in the main colour of your pile'],shred:['Paper Shredder','Each creature you lose costs them 1 heart'],biscuit:['Biscuit Tin','You gain a heart each turn'],vest:['Woolly Vest','The first damage to you each turn is 1 less']};
const GIFTS=[['weight','cup'],['sugar','basket'],['index','ruler'],['horn','bell'],['inks','shred'],['biscuit','vest']];
const LIFE=16,DECKMIN=16,DECKMAX=20,LATEPLACE=['r0','b0','g0','y0','v0'];
const setup=(n,o)=>{const F=FOES[n],late=o.late?1:0,help=Math.min(3,o.losses||0)*2;const first=n===0&&!late;let d=deckOf(n),pl=F[5]||null;
 if(late){const f=FLOORS[Math.floor(n/4)].c;for(const u of[...new Set([f+'9',['r9','g9','y9','v9','b9'][n%5]])])if(C[u]&&u!=='k9'&&!d.includes(u))d.push(u);if(!pl)pl=LATEPLACE[(n*3+1)%5]}
 return newDuel({seed:o.seed,deck:first&&!o.free?FIRST.me:o.deck,foeDeck:first?FIRST.foe:d,fixed:first&&!o.free,life:LIFE+help,foeLife:F[2]+(late?8:0),perks:o.perks,place:pl,foeHand:first?3:late?4:3,nail:!!pl&&(n%4===3||n===26||late),foe:n,late,noise:late?.3:F[3]})};
/* END SIM */

/* FIGURES: every animal and thing as folded facets on a sheet of 100 by 100. First sign: how much light falls on it (0 dark to 6 bright),
   with w = the white back of the paper, i = ink. @ is an eye. They stand on 92 and look to the right. */
const FIG={
k1:'2 8 92 22 78 74 78 66 92/4 60 92 66 78 80 56 92 62 88 92/2 80 56 78 40 84 54/3 86 58 92 42 91 62/1 22 80 26 46 50 58/4 26 46 50 26 50 58/5 50 26 74 46 50 58/3 74 46 76 80 50 58/w4 22 80 50 58 76 80/w2 42 66 50 58 58 66 50 72/@84 65',
k2:'3 20 62 62 56 66 78 24 80/4 20 62 40 46 62 56/1 24 80 36 79 34 92 24 92/2 52 78 64 78 64 92 54 92/5 62 56 60 28 82 24 84 46 70 60/2 60 28 50 44 56 52/w4 82 34 96 42 84 48/3 60 28 68 14 74 25/1 20 62 6 48 14 44 28 58/i 92 38 97 42 91 43/@76 36',
k3:'3 14 74 66 70 54 92 26 92/5 14 74 36 52 66 70/2 14 74 4 58 24 63/4 56 72 62 34 76 40 66 71/5 62 34 72 22 84 30 76 40/w5 84 29 98 34 80 39/w4 30 78 50 62 54 80/w2 30 78 50 62 40 58/@75 31',
k4:'2 12 80 24 56 78 56 90 80/4 24 56 50 32 50 56/5 50 32 78 56 50 56/3 24 56 50 56 38 80 12 80/4 50 56 78 56 66 80 38 80/1 18 80 34 80 32 92 20 92/1 66 80 82 80 80 92 70 92/w4 84 66 98 54 100 68 90 78/@94 62',
k5:'2 20 56 64 50 66 74 24 76/4 20 56 44 44 64 50/1 24 75 34 75 32 92 26 92/2 54 74 65 73 64 92 57 92/5 62 52 68 32 84 32 92 48 80 54/3 80 54 92 48 90 58/w4 70 33 58 8 66 16 70 4 74 18 76 32/w3 80 32 82 14 88 4 90 14 98 10 88 33/1 20 56 12 66 20 66/@80 40',
k6:'3 24 64 76 64 66 84 34 84/5 22 64 50 18 50 64/3 50 18 78 64 50 64/w5 14 66 86 66 80 58 20 58/1 34 84 40 84 30 94/1 60 84 66 84 70 94/2 22 72 6 66 8 82 18 80/4 78 72 94 66 92 82 82 80/@43 74/@57 74',
k7:'4 48 40 10 18 18 58/2 48 40 18 58 30 82/5 52 40 90 18 82 58/3 52 40 82 58 70 82/w4 44 32 56 32 54 78 50 88 46 78/1 46 32 34 14 48 30/1 54 32 66 14 52 30/@47 40/@53 40',
k8:'3 8 48 58 40 60 74 10 76/5 8 48 32 26 58 40/1 10 75 26 75 24 92 12 92/2 44 74 60 74 60 92 46 92/4 56 42 62 24 82 28 84 50 70 58/2 60 28 44 30 44 56 60 56/5 82 34 94 50 90 74 82 72 84 52/3 90 74 98 80 82 72/w5 76 56 90 62 78 62/1 8 48 3 64 9 60/@74 38',
k9:'4 26 84 14 70 14 30 24 32 24 66 32 74/5 14 30 34 8 38 18 24 32/3 34 8 62 8 76 24 64 28 57 18 38 18/2 76 24 76 74 66 72 66 30/1 76 74 62 90 46 90 50 80 57 80 66 70/4 46 90 36 78 36 42 46 44 46 74 50 80/5 36 42 46 30 58 42 58 66 49 66 49 46 46 44',
k0:'4 14 66 54 26 80 48 40 88/2 40 88 80 48 86 58 46 96/w4 14 66 28 52 54 76 40 88/w2 40 88 54 76 60 84 46 96/5 54 26 62 22 86 44 80 48',
r1:'2 16 76 34 54 70 60 74 84 30 90/4 34 54 52 44 70 60/5 62 62 66 40 84 40 92 54 80 64/w4 66 42 52 8 64 14 72 38/3 74 40 74 4 84 16 82 40/1 30 88 58 82 66 92 34 93/1 74 78 90 88 78 92/w5 16 76 6 66 12 80/@80 48',
r2:'3 28 56 68 54 70 76 32 78/5 28 56 50 44 68 54/2 28 56 4 38 14 64 32 74/w4 4 38 2 54 14 64/1 32 77 40 77 34 92/1 62 76 70 75 74 92/4 64 54 66 34 82 34 80 56/w5 82 34 98 52 80 56/2 66 34 66 18 76 34/3 76 34 84 18 84 36/i 94 49 98 52 93 54/@80 42',
r3:'3 26 58 62 58 54 82 38 84/5 26 58 46 44 62 58/1 26 58 4 24 16 60/3 26 58 14 14 32 48/w3 26 58 26 12 40 48/4 54 60 56 30 72 28 70 58/5 56 32 54 14 62 22 66 10 70 22 76 16 72 30/w5 72 32 88 38 71 42/2 68 42 74 54 66 52/1 42 83 46 83 44 93 54 93 40 95/@65 34',
r4:'2 12 46 62 38 68 70 18 76/4 12 46 40 28 62 38/1 18 75 32 74 26 92 18 92/2 54 72 68 70 64 92 56 92/5 60 42 66 28 86 34 92 60 76 66/3 76 66 92 60 86 72/w5 66 30 52 14 60 12 74 28/w4 82 32 88 10 94 14 90 36/w3 82 58 94 58 90 66/1 12 46 2 64 12 58/@80 44',
r5:'4 50 46 22 14 40 14/w4 52 46 48 8 66 14/3 54 48 74 44 82 58 70 66/w5 30 52 54 48 58 66 34 70/1 42 50 54 48 58 66 48 68/2 30 52 34 70 10 86/5 74 44 90 42 92 56 82 58/i 10 86 18 76 20 79/1 60 66 64 66 56 86/1 70 66 74 65 74 84/1 88 42 98 30 90 44/@86 49',
r6:'w4 18 10 82 10 82 92 18 92/4 18 10 50 40 82 10/2 18 10 18 30 50 40/3 82 10 82 30 50 40/i 26 56 74 56 74 60 26 60/i 26 66 74 66 74 70 26 70/i 26 76 56 76 56 80 26 80/5 40 34 60 34 60 48 40 48',
r7:'w4 6 28 94 28 94 82 6 82/3 6 28 50 58 94 28/5 6 28 50 14 94 28/2 6 82 40 52 50 58/1 94 82 60 52 50 58/5 42 44 50 36 58 44 50 60',
r8:'3 16 52 60 48 62 74 20 76/5 16 52 40 40 60 48/1 20 75 30 75 26 92/2 52 74 62 74 62 92 56 92/4 58 50 60 28 78 26 80 50/w5 78 28 98 30 82 38/w3 80 42 96 54 78 50/i 82 38 96 31 92 50 80 42/w4 62 28 48 6 56 8 70 27/w2 72 27 66 4 74 8 78 26/w4 66 50 72 70 76 50/1 16 52 8 40 18 46/@70 34',
r9:'2 6 80 30 64 60 66 66 82 28 90/4 30 64 48 52 60 66/5 44 58 8 10 34 32/3 44 58 34 32 58 12/w4 44 58 58 12 66 36/1 6 80 2 58 14 74/4 56 66 62 36 74 38 70 74/5 60 38 64 20 84 22 78 40/3 84 22 100 34 78 40/w5 80 38 96 34 90 40/2 64 22 52 10 72 20/1 34 88 46 86 40 95/1 58 82 68 80 68 95/@75 28',
r0:'3 20 82 80 82 72 30 28 30/5 28 30 50 8 72 30/4 28 30 50 30 46 82 20 82/w4 10 82 90 82 90 92 10 92/w5 46 14 54 14 52 4 48 4/i 46 92 54 92 54 98 46 98/1 4 40 16 46 14 50 2 46/1 96 40 84 46 86 50 98 46',
b1:'4 4 38 60 50 42 62/5 60 50 30 10 50 46/w4 60 50 42 62 56 80/2 60 50 76 40 80 52/w5 80 44 96 48 79 51/3 4 38 14 54 30 56/@76 45',
b2:'5 52 50 20 8 40 14/3 52 50 40 14 66 34/4 18 60 52 48 74 54 50 70/w4 52 52 34 74 24 92 60 66/2 18 60 2 54 8 70/w5 74 46 86 46 86 56 74 56/4 84 48 98 54 84 56/1 50 68 54 68 48 80/@80 50',
b3:'3 12 66 56 58 62 78 30 86/5 12 66 36 48 56 58/4 52 62 54 30 66 30 62 70/w5 54 32 58 18 74 20 70 34/5 72 22 100 40 70 32/w3 70 32 100 40 78 62 66 44/1 36 85 42 84 38 95 48 95 36 97/1 12 66 2 58 6 72/2 20 68 42 58 40 80/@66 26',
b4:'3 16 54 54 46 60 62 34 68/5 16 54 38 38 54 46/2 16 54 4 66 22 62/4 52 50 66 28 58 16 66 12 76 28 60 58/w5 58 18 64 6 76 14 68 22/4 75 13 99 18 74 18/1 42 66 46 66 46 94 40 94/1 46 68 60 78 48 84/w4 22 56 46 50 42 66/@68 13',
b5:'3 22 50 50 24 50 50/5 50 24 82 48 50 50/2 22 50 50 50 48 76/4 50 50 82 48 48 76/w4 22 50 2 28 8 52/w2 22 50 8 52 4 76/w5 82 48 94 44 88 56 80 52/1 44 28 54 10 62 30/@76 45/w3 48 56 60 60 50 66',
b6:'w4 12 40 74 34 80 78 18 84/3 12 40 48 62 74 34/2 18 84 40 58 48 62/5 66 20 90 20 90 10 100 28 90 44 90 34 66 34/4 24 30 38 14 52 30',
b7:'w4 22 26 70 14 82 70 34 82/w2 34 82 82 70 86 80 38 92/i 30 34 66 25 67 30 31 39/i 32 45 50 40 54 56 36 61/i 56 39 71 35 72 38 57 42/i 58 46 73 42 74 45 59 49/i 38 68 76 59 77 62 39 71/3 10 40 26 36 38 88 22 92',
b8:'3 4 52 40 34 80 40 94 60 60 82 22 76/5 40 34 80 40 50 54/4 4 52 40 34 50 54/w5 50 66 94 60 84 76 60 82/w3 22 76 50 66 60 82/2 4 52 2 28 16 40/1 4 52 0 40 -2 60/1 46 68 58 70 48 88/w4 62 34 58 16 66 24 70 12 72 34/@80 54',
b9:'5 50 48 2 16 34 24/3 50 48 34 24 58 30/w4 50 48 98 8 70 14/w2 50 48 70 14 58 30/4 26 60 52 44 74 52 50 66/2 26 60 10 60 16 70/w5 72 44 84 42 86 52 74 54/4 84 43 100 50 84 52/w3 34 62 50 66 40 78/@79 47',
b0:'3 14 10 86 10 86 86 14 86/w5 22 18 47 18 47 48 22 48/w4 53 18 78 18 78 48 53 48/w3 22 54 47 54 47 78 22 78/w5 53 54 78 54 78 78 53 78/5 8 86 92 86 92 94 8 94/w6 78 18 100 28 92 54 78 48',
g1:'3 18 72 48 50 80 62 78 86 24 88/5 48 50 56 30 82 32 88 52 80 62/2 18 72 8 90 30 90 34 74/1 24 88 40 78 48 92/4 70 72 84 92 64 92/w5 56 56 88 52 80 64 60 64/4 58 32 60 18 70 22 70 32/5 74 32 78 20 86 24 82 34/@65 26/@80 28',
g2:'3 14 58 62 50 68 74 22 80/5 14 58 40 38 62 50/1 22 79 34 78 30 92 22 92/2 52 76 66 74 64 92 56 92/4 60 52 66 34 84 38 84 60 70 64/w4 84 42 94 44 94 58 84 58/2 64 38 60 22 74 34/i 88 48 90 48 90 53 88 53/w3 14 58 4 48 8 60/@78 46',
g3:'3 24 48 66 48 74 90 20 90/5 24 48 44 32 66 48/4 40 40 44 14 72 14 76 38 58 46/w5 60 28 82 30 78 42 60 42/2 44 16 40 4 54 12/2 64 13 74 4 74 17/1 20 90 30 66 40 90/w4 58 62 82 62 80 80 62 80/w2 82 66 90 66 88 74 81 74/i 76 29 83 30 79 35/@63 24',
g4:'2 12 86 16 56 40 62/4 16 56 28 30 40 62/3 28 30 46 18 50 60/5 46 18 66 30 58 62/4 12 86 40 62 58 62 66 88/w5 58 60 78 60 96 80 66 88/2 24 86 36 86 32 94/2 58 86 68 86 64 94/i 92 76 98 80 93 83/w3 62 56 70 48 74 60/@78 70',
g5:'3 28 44 70 44 74 90 24 90/5 28 44 49 34 70 44/w4 70 54 92 26 98 32 73 74/4 88 20 100 32 96 36 84 26/2 28 50 8 44 10 74 26 80 26 72 16 68 15 52 27 58/w3 34 56 64 56 62 78 36 78',
g6:'w4 16 40 76 40 66 86 28 86/w2 46 40 76 40 66 86 48 86/w5 16 40 46 32 76 40 46 46/3 76 46 94 48 90 70 70 72 71 64 82 62 84 54 74 54/5 34 28 28 14 36 4 34 16/4 52 26 46 12 54 2 52 14/3 60 40 70 40 74 58 64 58',
g7:'3 20 58 60 50 64 72 24 76/5 20 58 42 46 60 50/1 24 75 31 75 28 93/2 56 73 64 72 62 93/4 56 54 66 28 76 32 66 62/5 66 30 72 22 92 34 74 40/w4 68 26 48 4 50 18 40 12 56 24/w3 72 24 74 2 80 12 90 0 82 18 94 14 78 26/1 20 58 14 48 24 54/@76 29',
g8:'2 6 90 14 70 44 76 40 90/4 14 70 34 56 60 66 44 76/3 40 90 44 76 76 78 70 92/5 34 56 44 38 70 44 60 66/2 44 38 58 24 70 44/4 58 24 78 16 92 26 70 38/w4 92 26 80 34 70 38/i 90 25 100 22 96 27 100 31 91 28/1 6 90 0 78 10 80/@80 23',
g9:'2 4 86 14 50 40 58/4 14 50 36 22 40 58/5 36 22 64 26 60 60/3 64 26 78 52 60 60/3 4 86 40 58 60 60 78 52 82 88/w4 78 56 94 50 100 64 90 76 80 74/1 14 86 32 86 30 95 16 95/1 58 87 76 87 76 95 62 95/w5 34 24 28 8 40 14 46 2 50 24/w3 54 25 60 10 66 28/@91 58',
g0:'3 28 66 72 66 66 94 34 94/5 24 58 76 58 72 66 28 66/w4 50 58 24 32 46 44/2 50 58 10 50 30 42/4 50 58 40 8 54 30/5 50 58 60 6 62 34/3 50 58 88 20 72 46/w3 50 58 92 48 70 58',
y1:'3 6 78 26 60 48 64 50 80/5 26 60 36 52 48 64/w4 46 64 60 74 50 80/2 32 60 34 48 42 56/4 38 90 62 70 82 74 84 92/5 62 70 72 62 82 74/w5 82 74 98 86 84 92/2 66 70 66 56 76 66/1 6 78 -2 66 10 74/1 38 90 28 94 44 92/@86 81/@50 73',
y2:'3 24 56 56 54 60 90 22 90/5 24 56 40 44 56 54/4 46 54 44 30 58 36 70 28 72 52 58 62/w4 52 50 66 50 58 60/2 44 30 44 16 54 34/2 70 28 70 14 60 35/1 22 90 8 78 10 52 14 74 24 82/w5 34 66 50 66 48 90 34 90/i 57 50 61 50 59 53/@52 43/@65 42',
y3:'3 12 70 60 64 56 86 26 88/5 12 70 38 50 60 64/4 52 66 58 24 70 26 66 72/w5 58 26 64 12 78 18 70 28/5 78 17 96 24 74 26/w3 24 72 48 64 44 80/1 34 87 38 87 36 95 46 95 32 97/1 48 86 52 86 50 95 60 95 46 97/w4 12 70 2 60 8 74/i 60 34 69 36 68 41 59 40/@69 19',
y4:'2 34 28 50 20 50 90 30 90/4 50 20 68 30 72 90 50 90/w5 40 40 50 34 62 42 62 84 40 84/3 36 28 44 8 62 8 66 28 50 34/w4 48 16 62 16 60 26 50 28/5 62 17 78 22 61 24/1 34 40 14 58 30 60/2 68 40 90 56 72 60/5 34 90 48 90 44 95 32 95/5 54 90 70 90 70 95 54 95/@57 19',
y5:'4 4 84 14 60 26 84/2 14 60 34 58 26 84/5 26 84 34 58 48 82/3 34 58 54 54 48 82/w4 48 82 54 54 66 80/w2 54 54 72 46 66 80/5 66 80 66 48 84 38 94 54 84 74/3 84 38 80 24 88 38/3 88 40 94 26 92 44/w5 84 60 95 56 88 68/@83 50',
y6:'3 10 58 90 58 80 72 20 72/1 22 72 30 72 26 94/1 70 72 78 72 74 94/w5 14 50 22 26 30 50/w4 40 50 48 22 58 50/w5 68 50 76 26 86 50/2 18 28 22 12 28 28/4 44 24 48 8 54 24/2 72 28 77 12 82 28/5 34 58 50 52 66 58',
y7:'5 18 76 50 66 82 76 50 88/3 18 76 50 88 50 94 18 82/2 82 76 50 88 50 94 82 82/w5 22 60 50 50 78 60 50 72/w3 22 60 50 72 50 78 22 66/w2 78 60 50 72 50 78 78 66/4 50 6 70 28 58 28 58 44 42 44 42 28 30 28',
y8:'2 12 60 58 50 66 78 20 84/4 12 60 38 42 58 50/w4 14 62 58 52 60 60 14 68/1 20 83 36 82 32 93 20 93/1 50 80 66 78 66 93 54 93/5 54 54 62 36 80 38 98 60 74 68/w5 60 42 80 38 98 60 92 62/2 58 40 58 26 70 36/i 94 58 99 60 94 63/@78 47',
y9:'4 46 50 14 16 38 20/w4 50 48 38 8 58 14/3 50 50 72 42 84 58 70 70/w5 24 60 50 50 60 72 34 82/1 36 56 50 50 60 72 48 78/2 24 60 34 82 8 92/5 70 44 86 38 94 52 82 60/5 68 40 66 20 74 30 80 16 84 28 92 20 86 40/1 62 70 66 70 60 90/1 74 68 78 66 80 88/@85 47',
y0:'3 50 6 84 22 94 54 50 50/5 50 6 50 50 16 22/2 16 22 50 50 6 54/3 6 54 50 50 28 90/4 28 90 50 50 72 90/2 72 90 50 50 94 54/w5 50 18 74 30 80 54 66 76 34 76 20 54 26 30/i 48 24 52 24 52 52 48 52/i 50 48 68 54 66 58 49 52',
v1:'4 46 46 8 20 20 50/2 46 46 20 50 14 74/3 46 46 14 74 40 68/5 54 46 92 20 80 50/3 54 46 80 50 86 74/2 54 46 86 74 60 68/w4 40 40 60 40 58 74 50 84 42 74/4 40 42 40 22 47 32 53 32 60 22 60 42/@46 42/@54 42',
v2:'3 26 60 74 60 68 82 32 82/5 26 60 50 44 74 60/2 26 66 8 58 4 34 20 44 22 56/w4 4 34 14 16 22 36 14 34 20 44/4 74 66 92 58 96 34 80 44 78 56/w5 96 34 86 16 78 36 86 34 80 44/1 34 82 40 82 28 94/1 60 82 66 82 72 94/1 46 82 54 82 50 92/w5 42 50 42 40 47 40 47 47/w5 53 47 53 40 58 40 58 50/@44 43/@55 43',
v3:'4 30 48 50 6 50 52/5 50 6 70 48 50 52/2 30 48 50 52 40 66 26 60/3 70 48 50 52 60 66 74 60/w4 30 24 16 34 36 36/w5 70 24 84 34 64 36/3 26 60 34 63 20 92/5 38 65 44 60 38 94/2 47 58 54 58 52 96/5 56 60 62 65 64 94/3 66 63 74 60 82 90/w6 36 50 46 50 46 58 36 58/w6 54 50 64 50 64 58 54 58/@42 54/@60 54',
v4:'4 34 50 50 34 50 58/5 50 34 66 50 50 58/2 34 50 50 58 40 72/3 66 50 50 58 60 72/w4 40 72 50 58 60 72 50 80/1 36 50 10 26 4 54 12 38/1 36 56 14 54 6 84 20 62/1 40 68 22 72 20 94 28 78/1 64 50 90 26 96 54 88 38/1 64 56 86 54 94 84 80 62/1 60 68 78 72 80 94 72 78/@44 54/@56 54/@47 62/@53 62',
v5:'4 14 58 44 22 62 36 32 72/w4 32 72 62 36 86 50 56 88/5 60 14 88 12 90 40 80 32 70 42 60 32 70 22/2 14 58 32 72 32 78 14 64/w2 32 72 56 88 56 94 32 78',
v6:'3 50 12 78 24 88 52 66 52 50 34/5 50 12 50 34 34 52 12 52 22 24/4 12 52 34 52 50 70 50 92 22 80/2 88 52 66 52 50 70 50 92 78 80/w5 50 92 50 84 96 84 90 92/w6 50 34 66 52 50 70 34 52',
v7:'3 24 40 76 40 68 94 32 94/1 24 40 50 32 76 40 50 46/5 24 40 38 44 38 94 32 94/4 50 46 62 43 58 94 48 94/w5 36 30 42 10 58 6 66 22 54 34/w3 42 10 58 6 50 20/w2 50 20 66 22 54 34',
v8:'2 26 40 50 30 50 88 32 86/4 50 30 74 40 68 86 50 88/w4 38 52 50 44 62 52 58 80 42 80/5 26 40 24 12 50 26 76 12 74 40 50 46/w5 32 26 48 26 46 40 34 40/w5 52 26 68 26 66 40 54 40/4 47 36 53 36 50 46/1 26 44 16 70 32 74/3 74 44 84 70 68 74/5 38 87 48 87 42 94/5 54 87 64 87 60 94/@41 33/@59 33',
v9:'2 10 70 32 54 66 56 70 84 24 88/4 32 54 50 42 66 56/1 10 70 4 34 12 20 14 44 22 62/1 24 87 34 86 30 95/1 60 84 70 82 72 95/5 60 60 60 34 84 34 88 56 74 66/3 60 34 62 14 72 34/3 74 34 82 14 84 34/w6 64 44 72 42 72 50/w6 78 42 86 44 78 50/w3 72 56 80 56 76 62/w2 36 58 42 50 48 58 42 66/@70 46/@80 46',
v0:'3 36 62 64 62 60 78 40 78/2 40 78 60 78 56 92 44 92/5 24 42 36 20 50 14 50 62 36 62/4 76 42 64 20 50 14 50 62 64 62/w3 42 50 50 34 58 50 50 44/1 10 14 14 10 92 88 88 92',
t1:'w3 16 88 26 58 62 58 74 88/w5 26 58 44 44 62 58/w4 60 60 90 78 74 88/w2 40 56 40 40 52 50/w1 16 88 2 74 18 82/@74 74',
t2:'2 38 36 50 30 50 90 34 90/4 50 30 64 38 68 90 50 90/w5 44 48 50 44 58 50 58 84 44 84/3 40 36 46 18 60 18 62 36 50 40/5 60 26 74 30 60 32/5 38 90 48 90 46 95 36 95/5 54 90 66 90 66 95 54 95/@56 28',
t3:'w4 46 46 26 16 44 18/5 32 50 64 42 72 58 44 68/1 44 47 52 45 58 63 50 66/4 64 42 82 42 84 56 72 58/i 32 50 44 68 22 66/@77 48'};
const EYEB={k7:1,k6:1,v1:1};

/* ART: paper, folds, people, rooms */
const INK='#2b2433',TAU=Math.PI*2;
const PAPER={k:['#d9b27c','#c4955a','#fff3dc'],r:['#e2492f','#b93422','#ffe9c9'],b:['#2f7fc4','#1e5f9e','#e6f6ff'],g:['#4c9f4a','#357a38','#eff9d9'],y:['#f4b41f','#d99211','#fff6cf'],v:['#7a4fb5','#593691','#f1e3ff']};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hash=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return((n^n>>>16)>>>0)/4294967296};
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const poly=(c,p,s=1,x=0,y=0)=>{c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(x+p[i]*s,y+p[i+1]*s):c.moveTo(x+p[0]*s,y+p[1]*s);c.closePath()};
/* printed paper: one tile for each colour */
const TILE={};const tile=col=>{if(TILE[col])return TILE[col];const n=48,c=mk(n,n),g=c.getContext('2d'),[A,B,W]=PAPER[col];g.fillStyle=A;g.fillRect(0,0,n,n);g.fillStyle=g.strokeStyle=W;g.lineWidth=1.6;
 if(col==='r'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(6+i*12+(j%2)*6,6+j*12,2.5,0,TAU);g.fill();if(j%2&&i===3){g.beginPath();g.arc(0,6+j*12,2.5,0,TAU);g.fill()}}}
 else if(col==='b'){g.globalAlpha=.75;for(let j=-1;j<5;j++)for(let i=-1;i<4;i++){const x=i*16+(j&1)*8,y=48-j*8;for(const r of[10,6.4,2.8]){g.beginPath();g.fillStyle=r===10?A:r<3?W:A;g.arc(x+8,y,r,Math.PI,TAU);g.fill();g.stroke()}}}
 else if(col==='g'){for(let i=0;i<3;i++)for(let j=0;j<3;j++){g.save();g.translate(8+i*16,8+j*16);g.rotate((i+j)%2?.8:-.8);g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(5,0,0,6);g.quadraticCurveTo(-5,0,0,-6);g.fill();g.strokeStyle=A;g.lineWidth=1;g.beginPath();g.moveTo(0,-4);g.lineTo(0,6);g.stroke();g.restore()}}
 else if(col==='y'){g.fillStyle=B;g.globalAlpha=.55;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)g.fillRect(i*12,j*12,12,12);g.globalAlpha=1;g.fillStyle=W;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(!((i+j)%2))g.fillRect(i*12+4.6,j*12+4.6,2.8,2.8)}
 else if(col==='v'){for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=8+i*16+(j%2)*8,y=8+j*16,r=(i+j)%2?5:3;for(const X of[x,x-48]){g.beginPath();for(let k=0;k<8;k++){const a=k/8*TAU,q=k%2?r*.35:r;g.lineTo(X+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}}}
 else{g.strokeStyle=B;g.globalAlpha=.5;g.lineWidth=1.5;for(let j=0;j<6;j++){let x=2;for(let k=0;x<44;k++){const w=4+hash(j*9+k)*9;g.beginPath();g.moveTo(x,5+j*8);g.lineTo(Math.min(46,x+w),5+j*8);g.stroke();x+=w+3}}}
 return TILE[col]=c};
const LIT=[-.42,-.28,-.15,-.03,.1,.22,.34];
/* one folded figure, s wide, with its feet on 92 */
const facets=(c,str,col,s,o={})=>{const pat=c.createPattern(tile(col),'repeat'),eyes=[];for(const f of str.split('/')){if(f[0]==='@'){eyes.push(f.slice(1).split(' ').map(Number));continue}const q=/^([wi]?)(\d?) (.*)$/.exec(f),n=q[3].split(' ').map(Number),L=+q[2];poly(c,n,s/100);
  if(q[1]==='i')c.fillStyle=INK;else if(q[1]==='w')c.fillStyle=mix(PAPER[col][2],'#b9a9c4',Math.max(0,(5-L)*.17));else{c.save();c.clip();c.translate(n[0]*s/100,n[1]*s/100);c.rotate((n[0]*7+n[3]*3)%6);c.scale(s/150,s/150);c.fillStyle=pat;c.fillRect(-300,-300,600,600);c.restore();const a=LIT[L];c.fillStyle=a<0?`rgba(38,14,62,${-a})`:`rgba(255,250,225,${a})`}
  c.fill();if(q[1]!=='i'){c.lineJoin='round';c.lineWidth=Math.max(.5,s*.006);c.strokeStyle='rgba(255,255,255,.55)';c.stroke()}}
 for(const[x,y]of eyes){c.fillStyle='#fff';c.beginPath();c.arc(x*s/100,y*s/100,s*.034,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc((x+.7)*s/100,y*s/100,s*.022,0,TAU);c.fill()}};
/* a dark edge round the whole figure, so it can be read on any table */
const BANK=new Map();const bank=(k,w,h,f)=>{let c=BANK.get(k);if(!c){if(BANK.size>260)for(const x of BANK.keys()){BANK.delete(x);if(BANK.size<200)break}c=mk(w,h);const g=c.getContext('2d');f(g,c);BANK.set(k,c)}return c};
const figure=(id,s)=>{s=Math.ceil(s/32)*32;return bank('f'+id+s,s*1.16,s*1.16,(g,c)=>{const t=mk(c.width,c.height),q=t.getContext('2d');q.translate(s*.08,s*.08);facets(q,FIG[id]||FIG.k1,card(id).col,s);const m=mk(c.width,c.height),n=m.getContext('2d');n.drawImage(t,0,0);n.globalCompositeOperation='source-in';n.fillStyle=INK;n.fillRect(0,0,c.width,c.height);const e=Math.max(1,s*.014);for(let a=0;a<8;a++)g.drawImage(m,Math.cos(a/8*TAU)*e,Math.sin(a/8*TAU)*e);g.drawImage(t,0,0)})};
/* people, folded from office paper. mood: 0 calm 1 pleased 2 cross 3 hit 4 beaten */
const SKIN=['#f7e3c3','#efc99a','#f6c6bd','#c98f63','#bfe0ea','#cfe8c4','#b7a6dc','#eaf6fb'];
const HAIR={mop:'5 24 40 20 24 36 8 50 26/3 36 8 58 4 50 26/4 58 4 78 18 62 28/2 78 18 77 42 62 28/3 50 26 58 4 62 28',bun:'4 26 40 26 22 50 10 50 26/2 74 40 74 22 50 10 50 26/5 38 12 44 -4 56 -6 50 12/3 56 -6 64 6 50 12',flat:'5 25 34 24 16 50 12 50 24/2 75 34 76 16 50 12 50 24/3 24 16 50 12 40 24',tower:'5 27 36 20 6 40 -8 46 24/3 40 -8 56 -14 46 24/4 56 -14 78 4 56 24/2 78 4 74 36 56 24/3 46 24 56 -14 56 24',curls:'5 26 44 14 36 20 22 30 34/3 20 22 24 8 38 10 34 26/4 38 10 52 2 60 12 48 24/5 60 12 76 8 80 24 66 28/2 80 24 86 38 74 46 70 32/3 34 26 38 10 48 24/2 48 24 60 12 66 28',bald:'',spike:'5 26 36 14 10 38 20/3 32 24 34 -6 48 18/5 44 20 54 -12 58 20/3 54 20 74 -4 68 26/2 66 24 90 14 75 38',hood:'1 50 -2 14 34 12 88 28 74 26 34/0 50 -2 86 34 88 88 72 74 74 34/2 50 -2 26 34 50 16/1 50 -2 74 34 50 16',long:'4 50 10 24 24 18 88 30 80 30 36 50 26/2 50 10 76 24 82 88 70 80 70 36 50 26/5 24 24 50 10 40 24',slick:'2 26 34 28 14 60 6 50 22/4 60 6 78 16 74 36 50 22/5 28 14 60 6 40 14'};
const person=(look,mood,s)=>bank('p'+look+mood+Math.round(s),s*1.3,s*1.34,g=>{const[sk,h,hc,cl,ac]=look.split(' '),S=SKIN[sk],k=s/100;g.translate(s*.15,s*.18);g.lineJoin='round';
 const F=(pts,c)=>{poly(g,pts,k);g.fillStyle=c;g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=k*.7;g.stroke()},P=(str,col)=>str&&facets(g,str,col,s),M=a=>a.map((v,i)=>i%2?v:100-v),two=(a,c,d)=>{F(a,c);F(M(a),d)};
 if(h==='wind'){for(let i=0;i<9;i++){const y=8+i*11,a=Math.sin(i*1.3)*14;F([50+a-34+i,y,50+a+30-i*2,y-9,50+a+38-i*2,y+2,50+a-22+i,y+13],mix('#e9f7fd','#6fb4d8',i/11));F([50+a-34+i,y,50+a-22+i,y+13,50+a-44+i,y+12],mix('#bfe2f2','#3f86b4',i/11))}
  g.fillStyle=INK;const q=mood===4?1:mood===3?6:4;for(const x of[40,62]){g.beginPath();g.ellipse(x*k,42*k,5*k,q*k,0,0,TAU);g.fill()}g.beginPath();g.ellipse(51*k,(mood===4?62:60)*k,(mood===2?9:5)*k,(mood===4?2:7)*k,0,0,TAU);g.fill();return}
 P(h==='long'?'1 24 24 76 24 84 90 16 90':'',hc);P('4 50 82 16 90 2 116 50 116/2 50 82 84 90 98 116 50 116/5 16 90 2 116 22 116/1 84 90 98 116 78 116',cl);F([42,68,58,68,61,86,50,92,39,86],mix(S,'#5a2f55',.35));
 F([39,80,50,94,40,101,28,85],'#fffaf0');F([61,80,50,94,60,101,72,85],'#ddd3e2');
 const dark=h==='hood';if(dark)P(HAIR.hood,hc);const A=dark?mix(S,'#1d1838',.55):S;F([50,18,27,30,25,52,50,46],mix(A,'#ffffff',.35));F([50,18,73,30,75,52,50,46],mix(A,'#5a2f55',.1));F([25,52,36,69,50,77,50,46],A);F([75,52,64,69,50,77,50,46],mix(A,'#5a2f55',.2));
 F([25,52,36,69,41,58],mix(A,'#ff7f6b',mood===1?.5:.25));F([75,52,64,69,59,58],mix(A,'#d9546b',mood===1?.5:.3));
 g.strokeStyle=g.fillStyle=INK;g.lineCap='round';const L=(...p)=>{g.beginPath();g.moveTo(p[0]*k,p[1]*k);for(let i=2;i<p.length;i+=2)g.lineTo(p[i]*k,p[i+1]*k);g.stroke()},E=(x,r)=>{g.fillStyle='#fff';g.beginPath();g.arc(x*k,44*k,5.2*k,0,TAU);g.fill();g.fillStyle=INK;g.beginPath();g.arc(x*k,45.4*k,r*k,0,TAU);g.fill()};
 g.lineWidth=2.4*k;if(mood===1){L(34,46,38,41,43,46);L(57,46,62,41,66,46)}else if(mood===4){L(33,43,38,47,43,44);L(57,44,62,47,67,43)}else{E(38,mood===3?1.8:3);E(62,mood===3?1.8:3)}
 g.lineWidth=3*k;if(mood===2){L(31,34,44,39);L(69,34,56,39)}else if(mood===3){L(31,34,43,31);L(69,34,57,31)}else if(mood===4){L(31,38,43,33);L(69,38,57,33)}else{L(31,35,42,34);L(58,34,69,35)}
 F([50,42,43,58,50,62],mix(A,'#ffffff',.5));F([50,42,57,58,50,62],mix(A,'#5a2f55',.32));
 g.strokeStyle=g.fillStyle=INK;g.lineWidth=2.4*k;if(mood===1){poly(g,[41,65,59,65,50,73],k);g.fill()}else if(mood===3){g.beginPath();g.ellipse(50*k,68*k,3.4*k,4*k,0,0,TAU);g.fill()}else if(mood===4)L(43,70,50,67,57,70);else if(mood===2)L(43,69,57,67);else L(43,67,50,69,57,66);
 if(ac==='tash')P('3 50 61 34 68 44 67/1 50 61 66 68 56 67',hc==='k'?'v':hc);if(!dark)P(HAIR[h],hc);
 if(ac==='specs'){g.lineWidth=2*k;g.strokeStyle='#40304f';g.strokeRect(30*k,37*k,16*k,14*k);g.strokeRect(54*k,37*k,16*k,14*k);L(46,43,54,43)}
 if(ac==='monocle'){g.lineWidth=2.4*k;g.strokeStyle='#c8932a';g.beginPath();g.arc(62*k,45*k,8.5*k,0,TAU);g.stroke();L(69,50,74,84)}
 if(ac==='pearls')for(let i=0;i<7;i++){g.fillStyle=i%2?'#fff':'#e8dcf0';g.beginPath();g.arc((35+i*5)*k,(82+Math.sin(i/6*Math.PI)*8)*k,3*k,0,TAU);g.fill()}
 if(ac==='earrings'){two([24,54,19,66,28,66],'#ffd257','#d99a22')}if(ac==='bow')P('5 50 88 36 82 37 96/2 50 88 64 82 63 96',cl==='r'?'y':'r');if(ac==='cap')P('4 24 26 30 8 52 4 52 22/2 52 4 72 8 76 26 52 22/5 52 21 78 25 96 30 74 32 52 27',cl);
 if(ac==='scarf')P('5 30 78 70 78 72 90 28 90/2 62 88 76 86 92 112 74 114',cl==='r'?'y':'r');if(ac==='mug')F([72,92,92,92,90,112,75,112],'#fff');if(ac==='moon'){g.fillStyle='#ffe38a';g.beginPath();g.arc(74*k,100*k,6*k,0,TAU);g.fill()}});
/* rooms: a pleated wall with the things of that floor, and the big desk */
const ROOM=[['#e8b45f','#2f7377','#c8863e'],['#a5d3a4','#b9553d','#5a9c74'],['#f1d58f','#49588f','#c99a45'],['#f29a80','#6a2f55','#c65646'],['#343673','#1c5f6b','#54509b'],['#9fd4ee','#2f6fa3','#5fa5cf'],['#fbe9c6','#8a2f36','#d8a748']];
const wallThing=(g,f,x,y,s,far)=>{const R=(a,c)=>{poly(g,a,s,x,y);g.fillStyle=c;g.fill()},[w,,d]=ROOM[f],lo=mix(d,'#2b1838',.35),hi=mix(w,'#ffffff',.45);
 if(f===0){R([0,0,100,0,100,100,0,100],lo);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=4+i*24,Y=4+j*24;R([X,Y,X+20,Y,X+20,Y+20,X,Y+20],mix(lo,'#160b22',.4));if((i*3+j*5)%4){R([X+2,Y+20,X+5,Y+6,X+17,Y+4,X+18,Y+20],PAPER[COL[(i*2+j)%6]][(i+j)%2?2:0]);R([X+2,Y+20,X+18,Y+20,X+10,Y+12],'rgba(255,255,255,.35)')}}}
 else if(f===1){R([0,40,100,40,100,46,0,46],lo);for(let i=0;i<4;i++){const X=6+i*24;R([X,18,X+16,18,X+13,40,X+3,40],PAPER['grby'[i]][0]);R([X+8,18,X+16,18,X+13,40,X+8,40],'rgba(40,10,50,.2)');R([X+16,22,X+21,24,X+19,33,X+14,34],PAPER['grby'[i]][1])}R([8,60,46,60,50,100,4,100],hi);R([28,60,46,60,50,100,28,100],mix(hi,d,.4));R([60,58,92,66,92,100,60,100],d)}
 else if(f===2){for(let i=0;i<2;i++){const X=i*51;R([X,-10,X+48,-10,X+48,100,X,100],i?mix(d,'#fff',.15):d);for(let j=0;j<4;j++){R([X+4,-6+j*26,X+44,-6+j*26,X+44,16+j*26,X+4,16+j*26],mix(d,'#2b1838',.18));R([X+4,-6+j*26,X+44,-6+j*26,X+24,3+j*26],'rgba(255,255,255,.18)');R([X+17,6+j*26,X+31,6+j*26,X+31,10+j*26,X+17,10+j*26],'#fff6df')}}R([60,-10,70,-34,88,-10],'#fff6df')}
 else if(f===3){R([10,0,90,0,94,80,6,80],hi);R([10,0,50,34,90,0],mix(hi,d,.35));R([44,28,56,28,56,40,44,40],lo);for(let i=0;i<3;i++)R([18,50+i*9,74-i*12,50+i*9,74-i*12,54+i*9,18,54+i*9],mix(d,'#2b1838',.3))}
 else if(f===4){R([16,-6,84,-6,84,76,16,76],lo);R([22,0,48,0,48,34,22,34],'#1a1c4d');R([52,0,78,0,78,34,52,34],'#1a1c4d');R([22,40,48,40,48,70,22,70],'#23266a');R([52,40,78,40,78,70,52,70],'#23266a');R([58,6,70,8,72,20,62,26,66,15],'#ffe38a');for(const[a,b]of[[28,10],[40,22],[30,54],[60,58],[70,46]])R([a,b-2,a+1,b,a,b+2,a-1,b],'#fff')}
 else if(f===5){for(const X of[8,62]){R([X,-60,X+26,-60,X+26,100,X,100],d);R([X+13,-60,X+26,-60,X+26,100,X+13,100],mix(d,'#17335a',.35));for(let j=0;j<3;j++)R([X-4,-20+j*42,X+30,-20+j*42,X+30,-12+j*42,X-4,-12+j*42],hi)}R([34,30,62,36,62,48,34,54],mix(d,'#fff',.3))}
 else if(far){R([22,-6,78,-6,78,66,22,66],d);R([28,0,72,0,72,60,28,60],mix(lo,'#160b22',.3));const p=['b','v','g','r'][far%4];R([50,8,62,20,58,36,42,36,38,20],hi);R([50,38,72,50,72,60,28,60,28,50],PAPER[p][0]);R([50,38,72,50,72,60,50,60],PAPER[p][1])}
 else{R([8,-14,92,-14,92,88,8,88],d);R([14,-8,48,-8,48,82,14,82],'#bfe6fa');R([52,-8,86,-8,86,82,52,82],'#d5f0fc');R([14,-8,48,-8,14,60],'rgba(255,255,255,.6)');R([14,82,30,54,48,82],'#8cc79a');R([52,82,70,48,86,82],'#79b98c');R([0,88,100,88,100,96,0,96],hi)}};
const HALL=[];const hall=(f,w,h,dy)=>{const k=[f,w,h,Math.round(dy)].join();let o=HALL.find(x=>x.k===k);if(!o){if(HALL.length>2)HALL.shift();const c=mk(w,h);paint(c.getContext('2d'),f,w,h,dy);HALL.push(o={k,c})}return o.c};
const paint=(g,f,w,h,dy)=>{const[a,b,d]=ROOM[f],n=Math.max(4,Math.round(w/95));
 for(let i=0;i<n;i++){const x=i*w/n,m=(i+.5)*w/n,e=(i+1)*w/n;g.fillStyle=mix(a,'#ffffff',.14);g.fillRect(x,0,m-x+1,dy);g.fillStyle=mix(a,'#4b2358',.09);g.fillRect(m,0,e-m+1,dy);poly(g,[x,0,e,0,m,dy*.16]);g.fillStyle=mix(a,'#4b2358',.2);g.fill()}
 const s=dy*.0066,step=s*122,c=w/2,k=Math.ceil((w/2)/step);for(let i=-k;i<=k;i++)wallThing(g,f,c+i*step-s*50,dy-s*(f===6?98:101),s,Math.abs(i));
 const L=g.createRadialGradient(c,dy*.4,dy*.2,c,dy*.4,Math.max(w*.6,dy));L.addColorStop(0,f===4?'rgba(150,140,255,.25)':'rgba(255,248,220,.5)');L.addColorStop(1,f===4?'rgba(8,8,40,.35)':'rgba(70,20,80,.22)');g.fillStyle=L;g.fillRect(0,0,w,dy);
 g.fillStyle=b;g.fillRect(0,dy,w,h-dy);const q=Math.max(3,Math.round(w/260)),r=Math.max(2,Math.round((h-dy)/230)),W=w/q,H=(h-dy)/r;for(let i=0;i<q;i++)for(let j=0;j<r;j++){const X=i*W,Y=dy+j*H,z=(i+j)%2;const t=[[X,Y,X+W,Y,X+W/2,Y+H/2],[X+W,Y,X+W,Y+H,X+W/2,Y+H/2],[X,Y+H,X+W,Y+H,X+W/2,Y+H/2],[X,Y,X,Y+H,X+W/2,Y+H/2]];t.forEach((p,l)=>{poly(g,p);const v=[.07,-.03,-.09,.03][(l+z*2)%4];g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(20,5,40,${-v})`;g.fill()})}
 g.fillStyle=mix(b,'#ffffff',.4);g.fillRect(0,dy,w,Math.max(2,h*.004));const v=g.createLinearGradient(0,dy,0,dy+h*.08);v.addColorStop(0,'rgba(20,5,40,.35)');v.addColorStop(1,'rgba(20,5,40,0)');g.fillStyle=v;g.fillRect(0,dy+3,w,h*.08)};

/* SOUND: paper, plucked strings and small bells, all made here */
let AC=null,out=null,mus=null,noiseB=null,muted=false;
const wake=()=>{if(muted)return;if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K()}catch{return}out=AC.createGain();out.gain.value=.8;const l=AC.createDynamicsCompressor();out.connect(l);l.connect(AC.destination);mus=AC.createGain();mus.gain.value=.34;mus.connect(out);noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running')AC.resume?.().catch(()=>{})};
const ready=()=>AC&&!muted&&AC.state==='running';
const rustle=(f,d,v,at=0,q=1.2,to=0)=>{if(!ready())return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.8,d+.05)};
const pluck=(f,d,v,at=0,type='triangle',to)=>{if(!ready())return;const t=AC.currentTime+at,o=AC.createOscillator(),h=AC.createOscillator(),g=AC.createGain(),e=AC.createGain();o.type=type;o.frequency.value=f;h.type='sine';h.frequency.value=f*3.01;e.gain.setValueAtTime(.35,t);e.gain.exponentialRampToValueAtTime(.001,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);h.connect(e);e.connect(g);g.connect(to||out);o.start(t);h.start(t);o.stop(t+d+.05);h.stop(t+.1)};
const N=n=>261.63*2**(n/12);
const SND={lift:()=>{rustle(2600,.12,.35);pluck(N(7),.16,.1)},drop:()=>rustle(1500,.1,.2),crease:()=>rustle(3600,.09,.5,0,2),fold:()=>{for(let i=0;i<4;i++)rustle(2200+i*700,.08,.42,i*.075,2)},land:c=>{pluck(98+30*(5-c),.22,.38,0,'sine');rustle(700,.12,.3)},play:c=>{const b=[0,2,4,7,9,12][Math.min(5,c)];pluck(N(b),.4,.16);pluck(N(b+7),.4,.12,.07);if(c>4)pluck(N(b+12),.8,.14,.14)},
 dash:()=>rustle(900,.18,.32,0,.8,2600),hit:n=>{pluck(130,.16,.32+Math.min(.25,n*.05),0,'square');rustle(500+n*60,.14,.4+Math.min(.4,n*.07))},ouch:n=>{pluck(92,.35,.5,0,'sine');rustle(300,.2,.5);if(n>4)rustle(180,.4,.6)},gone:()=>{rustle(3000,.3,.4,0,1,600);pluck(N(-5),.3,.1,.05)},sheet:i=>pluck(N([0,2,4,7,9,12,14,16,19,21][i%10]+12),.18,.07,i*.05,'sine'),draw:()=>rustle(4200,.09,.28),bin:()=>{rustle(1800,.16,.5);pluck(150,.12,.3,.12,'sine')},
 staple:()=>{rustle(5200,.03,.7);rustle(2400,.05,.6,.05)},wet:()=>{pluck(700,.12,.15,0,'sine');pluck(420,.16,.15,.08,'sine')},buff:()=>{pluck(N(4),.25,.13);pluck(N(9),.3,.13,.08)},heal:()=>{pluck(N(5),.4,.12);pluck(N(12),.5,.12,.1)},no:()=>{pluck(150,.1,.22,0,'square');pluck(120,.14,.2,.09,'square')},end:()=>{pluck(N(-5),.2,.16);pluck(N(0),.25,.16,.09)},mine:()=>{pluck(N(0),.25,.14);pluck(N(7),.35,.14,.09)},place:()=>{for(let i=0;i<5;i++)pluck(N([0,3,7,10,14][i]),.7,.1,i*.07)},
 win:()=>[0,4,7,12,16,19].forEach((n,i)=>pluck(N(n),.6,.17,i*.09)),boss:()=>{[0,4,7,12,7,12,16,19,24].forEach((n,i)=>pluck(N(n),.8,.17,i*.1));rustle(3000,1.2,.25,.5)},lose:()=>[7,3,0,-5].forEach((n,i)=>pluck(N(n),.5,.15,i*.16)),take:()=>{[7,12,19].forEach((n,i)=>pluck(N(n),.5,.15,i*.07));rustle(2600,.2,.3)},step:()=>{pluck(N(0),.12,.12);rustle(1300,.08,.2)}};
const snd=(k,a)=>{try{SND[k]?.(a)}catch{}};
/* each floor its own slow tune: plucked, never twice quite the same, thinner while nothing happens */
const TUNE=[[0,2,4,7,9,.42],[0,2,5,7,9,.5],[0,3,5,7,10,.34],[0,1,5,7,8,.31],[0,3,5,6,10,.56],[0,4,7,9,11,.38],[0,2,4,6,9,.46]];let mAt=0,mI=0,mN=2;
const music=(f,busy)=>{if(!ready())return;const t=AC.currentTime,T=TUNE[f],b=T[5];if(mAt<t-.3)mAt=t+.05;while(mAt<t+.25){const at=mAt-t,s=mI%16,bar=Math.floor(mI/16),root=[-12,-12,-7,-5][bar%4];if(s%8===0)pluck(N(root),.9,.2,at,'sine',mus);if(s===12&&busy)pluck(N(root+7),.5,.13,at,'sine',mus);if(s%4===2&&busy)pluck(N(T[(s>>2)%5]),.18,.07,at,'triangle',mus);
  const r=Math.random();if(r<(busy?.5:.3)&&(s%2===0||r<.12)){mN=Math.max(0,Math.min(9,mN+Math.floor(Math.random()*5)-2));pluck(N(T[mN%5]+(mN>4?12:0)),.45,.12,at,'triangle',mus)}mAt+=b/(s%2?2.2:1.8);mI++}};

/* GAME: the table, the touches and everything between two duels */
const $=q=>document.querySelector(q),cv=$('#cv'),cx=cv.getContext('2d'),pad=$('#pad'),KEY='please-do-not-fold-1';
let W=0,H=0,TOP=0,LOW=0,DPR=1,Lq=1,now=0,running=false,frame=0,last=0,G=null;
const calm=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
const FONT='ui-rounded,"Avenir Next","Trebuchet MS",sans-serif';
const cl=(v,a,b)=>v<a?a:v>b?b:v,ease=p=>1-(1-p)**3,back=p=>{const c=1.9;return 1+(c+1)*(p-1)**3+c*(p-1)**2};

/* ---- what is kept ---- */
const fresh=()=>({v:1,deck:START.slice(),own:START.reduce((o,i)=>(o[i]=(o[i]||0)+1,o),{}),won:[],gold:[],losses:{},perks:[],pend:[],duel:null,seen:{},floor:0,done:0,seed:(Math.random()*1e9)|0,mute:false,duels:0,up:-1,fresh:[]});
const good=g=>{if(!g||g.v!==1||!Array.isArray(g.deck)||!g.own||typeof g.own!=='object')return null;const b=fresh(),o={...b};
 for(const k in b)if(g[k]!=null&&typeof g[k]===typeof b[k]||k==='duel')o[k]=g[k];o.own={};for(const i of ALL){const n=Math.floor(+g.own[i]);if(n>0)o.own[i]=Math.min(most(i),n)}for(const i of START)if(!o.own[i])o.own[i]=1;
 const c={};o.deck=g.deck.filter(i=>{if(!C[i]||i[0]==='t')return false;c[i]=(c[i]||0)+1;return c[i]<=(o.own[i]||0)}).slice(0,DECKMAX);for(const i of ALL)while(o.deck.length<DECKMIN&&(c[i]||0)<(o.own[i]||0)){o.deck.push(i);c[i]=(c[i]||0)+1}if(o.deck.length<DECKMIN)return null;
 const L=a=>Array.isArray(a)?a:[];o.won=L(g.won).filter(n=>Number.isInteger(n)&&n>=0&&n<28).slice(0,28);o.gold=L(g.gold).filter(n=>Number.isInteger(n)&&n>=0&&n<28);o.perks=L(g.perks).filter(p=>THINGS[p]);o.fresh=L(g.fresh).filter(i=>C[i]);o.pend=L(g.pend).filter(p=>p&&(p.t==='end'||p.t==='thing'&&Array.isArray(p.ids)&&p.ids.length&&p.ids.every(i=>THINGS[i])||(p.t==='pick'||p.t==='drawer')&&Array.isArray(p.ids)&&p.ids.length&&p.ids.every(i=>C[i])));
 o.floor=cl(Math.floor(+g.floor)||0,0,6);o.up=Number.isInteger(g.up)&&g.up>=0&&g.up<7?g.up:-1;if(o.duel&&!sound(o.duel))o.duel=null;return o};
/* a duel from an old or damaged save must be playable to its end, or it is laid aside */
const sound=S=>{try{const T=JSON.parse(JSON.stringify(S));if(!FOES[T.foe]||T.place!=null&&!PLACES[T.place]||!T.s||T.s.length!==2||T.over)return false;for(const q of T.s)if(!(q.life>0)||!q.sheets||COL.split('').some(c=>!(q.sheets[c]>=0))||[...q.hand,...q.deck,...q.lost].some(i=>!C[i])||q.f.some(u=>!C[u.c]||!Array.isArray(u.w)||!(u.h>0)))return false;T.log=null;let n=0;while(!T.over&&n++<60)act(T,think(T,0));view(T);return true}catch{return false}};
const save=()=>{if(!G)return;try{localStorage.setItem(KEY,JSON.stringify({...G,duel:S&&!S.over?{...S,log:undefined}:null,mute:muted}))}catch{}};
const load=()=>{try{return good(JSON.parse(localStorage.getItem(KEY)))}catch{return null}};

/* ---- size ---- */
let Y={};
const size=()=>{const c=getComputedStyle(pad);TOP=parseFloat(c.paddingTop)||0;const b=parseFloat(c.paddingBottom)||0;W=Math.max(280,Page.innerWidth);H=Math.max(300,Page.innerHeight);DPR=Math.min(2,window.devicePixelRatio||1)*Lq;const w=Math.round(W*DPR),h=Math.round(H*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 /* the feed's own strip is in b already */const fed=document.body.dataset.feed!==undefined;LOW=H-(b?b+(fed?6:H-TOP-b>500?46:12):12);const top=TOP+6,U=LOW-top,PW=Math.min(W-12,U*1.22),us=Math.min(PW/2.7,U*(W>U*.95?.165:.15),190),rh=us*1.24,mid=cl(U*.105,50,84),bar=cl(U*.07,34,54),rest=U-rh*2-mid-bar,wide=W>U*.95;
 let hh=Math.min(rest*.56,PW*.36,230),head=Math.min(rest-hh,U*.21+34),gap=Math.max(0,(rest-hh-head)/4);
 let y=top;Y={bw:Math.min(PW,bar*13),x:(W-PW)/2,w:PW,us,U,wide,fs:cl(U/50,13,23),head:[y,head]};y+=head+gap;Y.a=y+rh/2;y+=rh+gap*.5;Y.mid=[y,mid];y+=mid+gap*.5;Y.b=y+rh/2;y+=rh+gap;Y.bar=[y,bar];y+=bar+gap;Y.hand=[y,LOW-y];Y.ch=hh;Y.cw=hh/1.4;Y.desk=top+head*.86;Y.mw=Math.min(PW,Y.fs*38+150);Y.mx=(W-Y.mw)/2};

/* ---- little drawing helpers. k is the scale of the device ---- */
const img=(c,x,y,w,h)=>cx.drawImage(c,x,y,w,h);
const text=(t,x,y,s,col=INK,al='center',w=700,max=0)=>{cx.font=`${w} ${s}px ${FONT}`;cx.textAlign=al;cx.textBaseline='middle';cx.fillStyle=col;if(max){const m=cx.measureText(t).width;if(m>max){cx.font=`${w} ${Math.max(12,s*max/m)}px ${FONT}`;cx.fillText(t,x,y,max);return}}cx.fillText(t,x,y)};
const wrap=(t,s,max,w=600)=>{cx.font=`${w} ${s}px ${FONT}`;const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(cx.measureText(n).width>max&&l){o.push(l);l=q}else l=n}if(l)o.push(l);return o};
const slip=(x,y,w,h,c='#fff8e8',f=10)=>{f=Math.min(f,h*.35);cx.fillStyle='rgba(25,8,40,.28)';poly(cx,[x+2,y+4,x+w+2,y+4,x+w+2,y+h+4,x+2,y+h+4]);cx.fill();poly(cx,[x,y,x+w-f,y,x+w,y+f,x+w,y+h,x,y+h]);cx.fillStyle=c;cx.fill();poly(cx,[x+w-f,y,x+w,y+f,x+w-f,y+f]);cx.fillStyle='rgba(43,36,51,.22)';cx.fill()};
const heart=(x,y,s,c='#e2492f',d='#a92b2b')=>{const q=s/2;poly(cx,[x,y+q,x-q,y-q*.1,x-q*.8,y-q*.75,x-q*.3,y-q*.85,x,y-q*.4]);cx.fillStyle=c;cx.fill();poly(cx,[x,y+q,x+q,y-q*.1,x+q*.8,y-q*.75,x+q*.3,y-q*.85,x,y-q*.4]);cx.fillStyle=d;cx.fill()};
const spike=(x,y,s,c='#ffd257',d='#d1902a')=>{const q=s/2;poly(cx,[x,y-q*1.1,x-q,y+q*.75,x,y+q*.45]);cx.fillStyle=c;cx.fill();poly(cx,[x,y-q*1.1,x+q,y+q*.75,x,y+q*.45]);cx.fillStyle=d;cx.fill()};
const num=(t,x,y,s,c='#fff')=>{cx.font=`800 ${s}px ${FONT}`;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=s*.26;cx.strokeStyle=INK;cx.strokeText(t,x,y+s*.05);cx.fillStyle=c;cx.fillText(t,x,y+s*.05)};
const sheet=(x,y,s,col,full=1)=>{if(!full){cx.strokeStyle='rgba(43,36,51,.55)';cx.setLineDash([3,3]);cx.lineWidth=1.5;cx.strokeRect(x+1,y+1,s-2,s-2);cx.setLineDash([]);return}img(bank('s'+col+Math.round(s*DPR),s*DPR,s*DPR,(g,c)=>{const n=c.width;g.save();g.scale(n/26,n/26);g.fillStyle=g.createPattern(tile(col),'repeat');g.fillRect(0,0,26,26);g.restore();poly(g,[n,0,n,n,0,n]);g.fillStyle='rgba(40,10,60,.18)';g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=n*.08;g.strokeRect(n*.04,n*.04,n*.92,n*.92)}),x,y,s,s)};
/* the whole of a card, drawn once for each size. Its price stands top left as sheets */
const face=(id,w)=>{const k=Math.ceil(w*DPR/24)*24;return bank('c'+id+k,k,k*1.4,(g,cc)=>{const n=cc.width,h=cc.height,c=card(id);g.fillStyle='#fffaf0';g.fillRect(0,0,n,h);const m=n*.055;g.save();g.beginPath();g.rect(m,m,n-2*m,h-2*m);g.clip();g.scale(n/110,n/110);g.fillStyle=g.createPattern(tile(c.col),'repeat');g.fillRect(0,0,120,170);g.restore();
  poly(g,[m,m,n-m,m,m,h-m]);g.fillStyle='rgba(255,250,225,.3)';g.fill();poly(g,[n-m,m,n-m,h-m,m,h-m]);g.fillStyle='rgba(40,10,60,.2)';g.fill();
  const big=w>74,fy=h*(big?.38:.42),r=n*.42;poly(g,[n/2,fy-r,n/2+r,fy,n/2,fy+r,n/2-r,fy]);g.fillStyle='rgba(255,250,238,.9)';g.fill();const s=n*.72;g.drawImage(figure(id,s),n/2-s*.58,fy-s*.56,s*1.16,s*1.16);
  if(big){let f=h*.086,L=[c.name];const M=()=>{g.font=`800 ${f}px ${FONT}`;return Math.max(...L.map(t=>g.measureText(t).width))};if(M()>n*1.02){const W=c.name.split(' ');let b=1e9,k=1;for(let i=1;i<W.length;i++){const d=Math.max(W.slice(0,i).join(' ').length,W.slice(i).join(' ').length);if(d<b){b=d;k=i}}if(W.length>1)L=[W.slice(0,k).join(' '),W.slice(k).join(' ')]}const q=M();if(q>n*.87){f*=n*.87/q;M()}const H1=L.length>1?h*.175:h*.115;g.fillStyle='#fffaf0';g.fillRect(m,h*.77-H1,n-2*m,H1);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';L.forEach((t,i)=>g.fillText(t,n/2,h*.775-H1/2+(i-(L.length-1)/2)*f*1.02))}
  if(c.one){g.strokeStyle='#ffd257';g.lineWidth=n*.035;g.strokeRect(m*.9,m*.9,n-1.8*m,h-1.8*m)}g.strokeStyle='rgba(43,36,51,.75)';g.lineWidth=Math.max(1,n*.014);g.strokeRect(.5,.5,n-1,h-1)})};
const cost=(id,x,y,w,have)=>{const c=card(id),n=c.cost,s=w*(n>4?.17:.185),p=[];for(let i=0;i<c.m;i++)p.push(c.col);for(let i=0;i<c.a;i++)p.push('k');let left=have?{...have}:null,any=have?total({sheets:have}):0;if(left)any-=Math.min(c.m,left[c.col]);
 p.forEach((q,i)=>{const X=x+w*.04+(i>3?s*1.12:0),Yy=y+w*.04+(i%4)*s*1.1;let ok=1;if(left){if(i<c.m)ok=left[c.col]>i;else ok=any>i-c.m}cx.fillStyle='#fffaf0';cx.fillRect(X-1.5,Yy-1.5,s+3,s+3);cx.strokeStyle=INK;cx.lineWidth=1;cx.strokeRect(X-1.5,Yy-1.5,s+3,s+3);sheet(X,Yy,s,q,1);if(!ok){cx.fillStyle='rgba(255,250,240,.72)';cx.fillRect(X,Yy,s,s);cx.strokeStyle='rgba(43,36,51,.7)';cx.lineWidth=1.5;cx.strokeRect(X+1,Yy+1,s-2,s-2)}})};
const drawCard=(id,x,y,w,o={})=>{const h=w*1.4;cx.save();cx.translate(x+w/2,y+h/2);if(o.rot)cx.rotate(o.rot);if(o.sx)cx.scale(o.sx,1);cx.fillStyle='rgba(20,5,35,.3)';cx.fillRect(-w/2+2,-h/2+4,w,h);img(face(id,w),-w/2,-h/2,w,h);const c=card(id);cost(id,-w/2,-h/2,w,o.have);if(c.kind==='c'){const s=w*.32;const z=Math.min(s,(o.see||w)*.5),B=h/2-z*.5,X=o.see?-w/2+z*1.5:w/2-s*.5;spike(-w/2+z*.5,B,z);num(c.p,-w/2+z*.5,B+z*.08,Math.max(13,z*.62));heart(X,B,z);num(c.h,X,B,Math.max(13,z*.62))}
 if(o.fold){/* the corner that starts to fold when a card is lifted */const f=w*.34*o.fold;poly(cx,[w/2,-h/2,w/2-f,-h/2,w/2,-h/2+f]);cx.fillStyle=ROOM[fl()][1];cx.fill();poly(cx,[w/2-f,-h/2,w/2,-h/2+f,w/2-f,-h/2+f]);cx.fillStyle=PAPER[c.col][2];cx.fill();cx.strokeStyle=INK;cx.lineWidth=1;cx.stroke()}
 if(o.dim){cx.fillStyle=`rgba(43,30,60,${o.dim})`;cx.fillRect(-w/2,-h/2,w,h)}if(o.glow){cx.strokeStyle='#ffe27a';cx.lineWidth=3;cx.strokeRect(-w/2-2,-h/2-2,w+4,h+4)}cx.restore()};
const cardBack=(x,y,w,r=0)=>{const h=w*1.4;cx.save();cx.translate(x,y);cx.rotate(r);cx.fillStyle='#fffaf0';cx.fillRect(-w/2,-h/2,w,h);poly(cx,[-w/2,-h/2,w/2,-h/2,0,0]);cx.fillStyle='#e6d8c4';cx.fill();poly(cx,[-w/2,h/2,w/2,h/2,0,0]);cx.fillStyle='#cfbfae';cx.fill();cx.strokeStyle=INK;cx.lineWidth=1.2;cx.strokeRect(-w/2,-h/2,w,h);cx.restore()};
const button=(x,y,w,h,t,f,o={})=>{const p=press&&press.id===(o.id||t)?3:0,c=o.hot?'#ffd257':o.c||'#fff8e8';slip(x,y+p,w,h,o.off?'#b9afb9':c,12);const s=o.s||cl(h*.36,14,20);text(t,x+w/2,y+h/2+p,s,INK,'center',800,w-14);if(!o.off)hit(x,y,w,h,{id:o.id||t,up:f})};

/* ---- touches. The lifting of a card shows at once; what can't be taken back waits until the finger leaves without having swiped ---- */
let hits=[],press=null;const hit=(x,y,w,h,o)=>hits.push({x,y,w,h,...o});
const at=(x,y)=>{for(let i=hits.length-1;i>=0;i--){const b=hits[i];if(x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h)return b}return null};
const drop=()=>{if(press){press.hit?.undo?.(press.keep);press=null}};
const onDown=e=>{if(e.button>0||press)return;wake();idle=now;seenTouch=1;const b=at(e.clientX,e.clientY);if(!running)resume();press={hit:b,id:b?.id,x:e.clientX,y:e.clientY,t:performance.now(),p:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch{}if(b?.down)press.keep=b.down()};
const onMove=e=>{mx=e.clientX;my=e.clientY;if(!press||press.p!==e.pointerId)return;const dx=Math.abs(e.clientX-press.x),dy=Math.abs(e.clientY-press.y);if(performance.now()-press.t<250&&dy>8&&dy>dx||Math.max(dx,dy)>70)drop()};
const onUp=e=>{if(!press||press.p!==e.pointerId)return;const b=press.hit;press=null;idle=now;if(b){b.up?.()}else away()};
let mx=-1,my=-1,idle=0,seenTouch=0;
cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',drop);cv.addEventListener('lostpointercapture',e=>{if(press&&press.p===e.pointerId)setTimeout(()=>{if(press&&press.p===e.pointerId)drop()},60)});cv.addEventListener('contextmenu',e=>e.preventDefault());

/* ---- the duel ---- */
let S=null,V=null,Q=[],until=0,vis=new Map(),fxs=[],scr='duel',held=-1,sel=0,peek=null,mood=0,moodT=0,talk='',talkT=0,talkY=0,shake=0,tint=0,wait=0,over=0,sheetT=0,handX=[],lunge=null,meHit=0,flown=[];
const fl=()=>scr==='duel'&&S?Math.floor(S.foe/4):G.floor;
const openDuel=(D,resumed)=>{S=D;S.log=[];V=view(S);Q=[];vis=new Map();fxs=[];held=-1;sel=0;peek=null;over=0;scr='duel';until=now+(resumed?200:500);wait=0;mood=0;G.floor=Math.floor(S.foe/4);handX=[];if(!resumed){say2(FOES[S.foe][7]);save()}tell(`${FOES[S.foe][0]}. ${FOES[S.foe][1]}`)};
const say2=t=>{talk=t;talkT=now+3600};
const start=(n,late)=>{G.duels++;const D=setup(n,{seed:G.seed=(Math.imul(G.seed,1103515245)+12345)&0x7fffffff,deck:G.deck,perks:G.perks,losses:G.losses[n+(late?'g':'')]||0,late,free:G.won.includes(n)});openDuel(D)};
const tell=t=>{$('#tell').textContent=t};
const mine=()=>S&&!S.over&&S.who===0&&!Q.length;
const flush=()=>{while(Q.length)step(true);until=now};
const doAct=m=>{if(!S||S.over||S.who!==0)return false;flush();if(!act(S,m))return false;held=-1;sel=0;peek=null;pull();settle();save();idle=now;return true};
const pull=()=>{Q.push(...S.log);S.log=[]};
const usz=n=>Math.min(Y.us,Y.w/Math.max(1,n)/1.02);
const slot=(w,i,n)=>{const st=Math.min(Y.w/Math.max(1,n),Y.us*1.25);return[W/2+(i-(n-1)/2)*st,w?Y.a:Y.b]};
const where=u=>{const v=vis.get(u);return v?[v.x,v.y]:null},foeAt=()=>[W/2,Y.head[0]+Y.head[1]*.5],meAt=()=>[W/2-Y.bw/2+Y.bar[1]*.6,Y.bar[0]+Y.bar[1]/2];
const fx=(d,f,o={})=>fxs.push({t:now+(o.at||0),d,f,...o});
const pop=(x,y,t,c)=>fx(850,p=>{cx.globalAlpha=1-p**7;num(t,x,y-34*ease(p)-6,cl(Y.us*.34,18,34)*(1+.5*(1-ease(Math.min(1,p*4)))),c);cx.globalAlpha=1});
const bits=(x,y,col,n,r=1)=>{if(calm())n=Math.min(n,3);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(30+Math.random()*60)*r,z=5+Math.random()*7,s=Math.random()*9;fx(500+Math.random()*350,p=>{cx.save();cx.translate(x+Math.cos(a)*v*ease(p),y+Math.sin(a)*v*ease(p)+50*p*p);cx.rotate(s+p*6);cx.scale(1,Math.cos(p*9+s));cx.globalAlpha=1-p;cx.fillStyle=PAPER[col][i%3];poly(cx,[-z,-z,z,-z,0,z]);cx.fill();cx.restore()})}};
/* a sheet that folds itself: square, corner over, corner over again */
const folding=(col,x,y,s,p)=>{const[A,B,L]=PAPER[col],q=s/2;cx.save();cx.translate(x,y);cx.rotate((1-p)*.8);if(p<.4){const k=p/.4;cx.fillStyle=A;poly(cx,[-q,-q,q,-q,q,q,-q,q]);cx.fill();const m=q-2*q*k;poly(cx,[q,-q,m,-q,q,-m]);cx.fillStyle='rgba(0,0,0,.25)';if(k<1)cx.fill();poly(cx,[m,-q,m,-m,q,-m]);cx.fillStyle=L;cx.fill()}else if(p<.75){const k=(p-.4)/.35;poly(cx,[-q,-q,q,q,-q,q]);cx.fillStyle=B;cx.fill();poly(cx,[-q,q,-q,q-2*q*k,-q+2*q*k,q]);cx.fillStyle=L;cx.fill()}else{const k=1-(p-.75)/.25*.4;poly(cx,[-q*k,-q*k,q*k,0,-q*.2,q*k]);cx.fillStyle=A;cx.fill();poly(cx,[-q*k,-q*k,-q*.2,q*k,-q*.6,q*.7]);cx.fillStyle=B;cx.fill()}cx.restore()};
const unfold=(col,x,y,s,how)=>{const d=how==='bin'?700:850,sd=Math.random()<.5?-1:1,[tx,ty]=how==='bin'?[W/2+Y.bw/2-30,Y.bar[0]]:[x+sd*s*.5,y+s*.9];fx(d,p=>{const q=s*.42,e=how==='bin'?p*p:p;cx.save();cx.translate(x+(tx-x)*e+(how==='bin'?0:Math.sin(p*9)*s*.12),y+(ty-y)*e*e-(how==='bin'?Math.sin(p*3.1)*s:0));cx.rotate(p*sd*1.4);cx.scale(.5+Math.min(1,p*4)*.5,Math.cos(p*5)*.5+.6);cx.globalAlpha=p>.6?(1-p)/.4:1;poly(cx,[-q,-q,q,-q,q,q,-q,q]);cx.fillStyle=PAPER[col][2];cx.fill();poly(cx,[-q,-q,q,-q,0,0]);cx.fillStyle=PAPER[col][0];cx.fill();poly(cx,[q,q,-q,q,0,0]);cx.fillStyle=PAPER[col][1];cx.fill();cx.strokeStyle='rgba(43,36,51,.4)';cx.lineWidth=1;cx.beginPath();cx.moveTo(-q,-q);cx.lineTo(q,q);cx.moveTo(q,-q);cx.lineTo(-q,q);cx.moveTo(0,-q);cx.lineTo(0,q);cx.stroke();cx.restore()})};
/* one thing that happened, shown. Returns how long the next one waits */
const step=quick=>{const e=Q.shift(),old=V;V=e.v;const big=e.c?card(e.c).cost:0,sq=k=>{if(!quick)snd(...k)},put=(x,y)=>vis.set(e.u,{x,y,s:1,born:quick?0:now+380,hop:0});
 for(const w of[0,1])V.s[w].f.forEach((u,i)=>{if(!vis.has(u.u)&&u.u!==e.u){const[x,y]=slot(w,i,V.s[w].f.length);vis.set(u.u,{x,y,s:1,born:0,hop:0})}});
 if(quick&&!['play','make'].includes(e.e)){tidy();if(e.e==='over')ended(e.won);return 0}
 let d=0;switch(e.e){
 case'turn':if(e.w===undefined)break;if(e.w===0){sq(['mine'])}else sq(['end']);tint=now;d=e.w?420:260;break;
 case'sheets':{const n=total(V.s[e.w])-total(old.s[e.w]);if(e.w===0)for(let i=0;i<n;i++)sq(['sheet',total(old.s[0])+i]);sheetT=now;for(const u of V.s[e.w].f){const p=vis.get(u.u);if(p){p.hop=now;if(e.w===0){const[tx,ty]=meAt(),x=p.x,y=p.y,c=card(u.c).col;fx(420,q=>{const z=ease(q);sheet(x+(tx+60-x)*z-8,y+(ty-y)*z-Math.sin(q*3.1)*30-8,16,c)})}}}d=n?300:80;break}
 case'draw':sq(['draw']);if(e.w===0){flown.push({i:V.s[0].hand.length-1,t:now})}d=e.w?110:230;break;
 case'play':case'make':{const w=e.w,i=V.s[w].f.findIndex(u=>u.u===e.u),n=V.s[w].f.length,[x,y]=slot(w,Math.max(0,i),n),c=card(e.c).col;let[fx0,fy0]=e.from&&where(e.from)||(w?foeAt():e.e==='play'&&lastCard?lastCard:[x,y+(w?-40:40)]);put(x,y);if(!quick){const s=Y.us;fx(e.e==='play'?400:300,p=>{const z=ease(Math.min(1,p*1.5));folding(c,fx0+(x-fx0)*z,fy0+(y-fy0)*z-Math.sin(p*3.1)*s*.3,s*.62,p)});sq(['fold']);if(e.e==='make')vis.get(e.u).born=now+290;else fx(1,()=>{},{at:370,done:()=>{snd('play',big);snd('land',big);bits(x,y+s*.3,c,big>4?16:5,big>4?1.6:.8);if(big>4)shake=now}});if(w&&e.e==='play')peekFoe(e.c)}d=e.e==='play'?(e.w?760:520):260;break}
 case'cast':{const c=card(e.c),[x0,y0]=e.w?foeAt():lastCard||[W/2,Y.hand[0]],to=e.t&&where(e.t)||(FXME.includes(kind(e.c))?[W/2,e.w?Y.a:Y.b]:[W/2,e.w?Y.b:Y.a]);const s=Y.us;fx(440,p=>{const z=ease(p);img(figure(e.c,s*DPR),x0+(to[0]-x0)*z-s*.55,y0+(to[1]-y0)*z-s*.55-Math.sin(p*3.1)*s*.4,s*1.16,s*1.16)},{done:()=>bits(...to,c.col,8)});sq(['fold']);if(e.w)peekFoe(e.c);d=e.w?800:440;break}
 case'place':sq(['place']);tint=now;fx(600,p=>{const r=Math.max(W,H)*ease(p);cx.globalAlpha=.3*(1-p);cx.fillStyle=PAPER[card(e.c).col][0];poly(cx,[W/2,Y.mid[0]-r,W/2+r,Y.mid[0],W/2,Y.mid[0]+r,W/2-r,Y.mid[0]]);cx.fill();cx.globalAlpha=1});if(e.w)peekFoe(e.c);d=600;break;
 case'bin':{sq(['bin']);const[x,y]=e.w?foeAt():lastCard||[W/2,Y.hand[0]];unfold(card(e.c).col,x,y,Y.us*.8,e.w?'':'bin');sheetT=now;d=e.w?420:260;break}
 case'lunge':{const p=vis.get(e.u),t=e.t?where(e.t):e.w?meAt():foeAt();if(p&&t){lunge={u:e.u,t:now,x:t[0],y:t[1]};sq(['dash'])}d=190;break}
 case'hit':{const p=where(e.u);if(p){pop(p[0],p[1]-Y.us*.2,'-'+e.n,'#ffd0c4');bits(p[0],p[1],card(find2(old,e.u)?.c||'k1').col,3+e.n);vis.get(e.u).hurt=now;sq(['hit',e.n])}d=Q[0]?.e==='hit'?40:210;break}
 case'person':{const[x,y]=e.w?foeAt():meAt();pop(x+(e.w?Y.head[1]*.3:10),y,'-'+e.n,'#ff9c8a');bits(x,y,'r',4+e.n*2,1.2);sq(['ouch',e.n]);if(e.w){mood=3;moodT=now+900}else{meHit=now;mood=1;moodT=now+900}if(e.n>3)shake=now;d=380;break}
 case'gone':{const p=vis.get(e.u);if(p){const c=card(e.c).col;unfold(c,p.x,p.y,Y.us,e.how);vis.delete(e.u);sq(['gone']);if(!e.how&&e.w===1){mood=2;moodT=now+800}}d=300;break}
 case'tear':sq(['crease']);d=260;break;
 case'back':case'steal':{const p=vis.get(e.u);sq(['drop']);if(e.e==='back'&&p){const[tx,ty]=e.w?foeAt():[W/2,Y.hand[0]+30],s=Y.us,x=p.x,y=p.y;vis.delete(e.u);fx(380,q=>{const z=ease(q);folding(card(e.c).col,x+(tx-x)*z,y+(ty-y)*z,s*.6*(1-q*.4),1-q)})}d=360;break}
 case'staple':sq(['staple']);if(vis.get(e.u))vis.get(e.u).hurt=now;d=200;break;case'wet':sq(['wet']);d=240;break;case'flip':{sq(['crease']);const p=where(e.u);if(p){vis.get(e.u).hop=now;pop(p[0],p[1]-Y.us*.2,'↔','#ffe27a')}d=260;break}
 case'buff':{sq(['buff']);const p=where(e.u);if(p){vis.get(e.u).hop=now;pop(p[0],p[1]-Y.us*.2,'+','#c8f7a0')}d=260;break}
 case'cheer':sq(['buff']);for(const u of V.s[e.w].f)if(u.u!==e.u&&vis.get(u.u)){vis.get(u.u).hop=now;pop(...where(u.u),'+','#c8f7a0')}d=300;break;
 case'heal':{const[x,y]=e.w?foeAt():meAt();sq(['heal']);pop(x,y,'+'+e.n,'#c8f7a0');d=260;break}
 case'spark':if(vis.get(e.u))vis.get(e.u).hop=now;d=120;break;
 case'empty':{const[x,y]=e.w?foeAt():meAt();sq(['ouch',e.n]);pop(x,y,'-'+e.n,'#ff9c8a');say2(e.w?'My pile is empty. Paper cuts!':'Your pile is empty. Paper cuts!');d=500;break}
 case'full':sq(['no']);d=200;break;
 case'over':ended(e.won);d=900}
 tidy();return d};
const FXME=['heal','draw','make','cheer','buff'];let lastCard=null,aimAt=-1;
const find2=(v,u)=>{for(const q of v.s)for(const f of q.f)if(f.u===u)return f;return null};
const tidy=()=>{for(const k of vis.keys())if(!find2(V,k))vis.delete(k)};
const peekFoe=c=>{peek={c,t:now+1900,foe:1}};
/* what a finished duel brings, kept at the very moment it is decided */
const settle=()=>{if(!S.over)return;const won=S.over===1,n=S.foe,k=n+(S.late?'g':'');if(!won){G.losses[k]=(G.losses[k]||0)+1;return}
 const L=S.late?G.gold:G.won,first=!L.includes(n);if(first)L.push(n);delete G.losses[k];const ids=offers(n,G.own);if(ids.length)G.pend.push({t:'pick',ids,n});else{const x=spare(G.own).slice(0,3);if(x.length)G.pend.push({t:'drawer',ids:x})}
 if(!first||S.late)return;if(n%4===2&&n<26){const g=drawer(ids);if(g.length)G.pend.push({t:'drawer',ids:g})}if(n%4===3&&n<24)G.pend.push({t:'thing',ids:GIFTS[(n-3)/4]});if(n===27)G.pend.push({t:'end'});if(n%4===3&&n<27)G.up=Math.floor(n/4)+1};
const ended=won=>{if(over)return;overT=performance.now();askT=0;over=won?1:2;mood=won?4:1;moodT=1e15;held=-1;sel=0;peek=null;const n=S.foe;say2(FOES[n][won?8:9]);talkT=1e15;if(won){snd(n%4===3?'boss':'win');const[x,y]=foeAt();for(let i=0;i<(n%4===3?5:2);i++)fx(1,()=>{},{at:i*160,done:()=>bits(x+(Math.random()-.5)*W*.5,y+Math.random()*60,'rbgyv'[i%5],14,2.2)})}else snd('lose')};
/* the lost drawer: three cards from further on, nothing this person had */
const drawer=not=>{const r={rng:G.seed+G.duels*77},f=Math.min(6,G.floor+1),c=FLOORS[f].c,a=ALL.filter(i=>!card(i).one&&(G.own[i]||0)<most(i)&&!not.includes(i)&&!(G.own[i]));shuffle(r,a);a.sort((x,y)=>(card(y).col===c)-(card(x).col===c));return a.slice(0,3)};
const leave=()=>{S=null;V=null;over=0;talkT=0;next()};
const next=()=>{held=-1;sel=0;peek=null;look=-1;scr=G.pend.length?G.pend[0].t:'lift';if(scr==='lift'&&G.up>=0){G.floor=G.up;G.up=-1;slide=now;snd('step')}if(scr==='end')ending=now;if(scr==='lift'&&G.gold.length===28&&!G.seen.gold){G.seen.gold=1;toast='Gold on every desk. There is nobody left to fold against but the wind';toastT=now+7000;snd('boss')}opened=now;idle=now;tell(scr==='lift'?`${FLOORS[G.floor].n}. ${G.won.length} of 28 beaten`:scr==='end'?'The window':'Choose one: '+G.pend[0].ids.map(i=>(THINGS[i]||C[i])[0]).join(', '));save()};
const away=()=>{if(scr==='duel'){if(over)return;if(Q.length&&S.who===1&&Q.length>1){until=Math.min(until,now+40);return}held=-1;sel=0;peek=null}else if(scr!=='end')look=-1;askT=0};

/* the player's hand: tapping lifts, tapping again plays */
/* id: what was seen there. If it has just been played, nothing is lifted in its place */
const lift=(i,id)=>{const was={held,sel,peek};if(Q.length)flush();if(!S||S.over||!S.s[0].hand[i]||id&&S.s[0].hand[i]!==id)return was;sel=0;peek=null;if(held!==i){held=i;press&&(press.first=1);snd('lift');setTimeout(()=>snd('crease'),70);liftT=now;return{...was,first:1}}return{...was,again:1}};let liftT=0;
const tipAt=i=>{const p=cardAt(i);return[p[0],p[1]-Y.ch*.24]};
const cardAt=i=>{const n=S.s[0].hand.length,p=handPos(i,n);return[p[0]+Y.cw/2,p[1]+Y.ch/2]};
const playHeld=(i,t=0)=>{const id=S.s[0].hand[i];if(!id||S.who!==0)return;if(needs(id)&&!t){if(canPlay(S,i)){const p=picks(S,id);nudge=now;if(p.length===1)t=p[0];else return snd('crease')}else return refuse()}lastCard=cardAt(i);if(doAct(['play',i,t])){G.seen.play=(G.seen.play||0)+1;if(t)G.seen.pick=1}else refuse()};let nudge=0,noT=0;const refuse=()=>{snd('no');noT=now};
const binHeld=()=>{const q=S?.s[0];if(!q||S.who!==0||S.over)return;if(held<0||q.bin<=0)return refuse();lastCard=cardAt(held);if(doAct(['bin',held]))G.seen.bin=1};
const tapMine=u=>{if(Q.length)flush();if(!S||S.over||S.who!==0)return;const id=held>=0?S.s[0].hand[held]:null;if(id&&needs(id)&&canPlay(S,held)&&picks(S,id).includes(u))return playHeld(held,u);held=-1;peek=null;const t=targets(S,u);if(sel===u){sel=0;return}if(t.length===1)return strike(u,t[0]);sel=t.length?u:0;peek={u};snd(t.length?'lift':'drop')};
const tapFoe=u=>{if(Q.length)flush();if(!S||S.over)return;const id=held>=0?S.s[0].hand[held]:null;if(id&&needs(id)&&S.who===0){if(canPlay(S,held)&&picks(S,id).includes(u))return playHeld(held,u);return refuse()}if(sel){if(targets(S,sel).includes(u))return strike(sel,u);return refuse()}held=-1;peek={u};snd('drop')};
const strike=(u,t)=>{if(doAct(['hit',u,t]))G.seen.hit=(G.seen.hit||0)+1;else refuse()};
const tapPerson=()=>{if(over||!S)return;if(Q.length)flush();if(sel){if(targets(S,sel).includes(0))strike(sel,0);else{snd('no');say2('Not past my creatures, you don’t.');for(const u of S.s[1].f){const v=vis.get(u.u);if(v)v.hurt=now}}}else if(held<0){snd('drop');askT=askT>now?0:now+4000}};let askT=0,overT=0;
const giveTurn=()=>{if(mine()||S&&S.who===0&&!S.over){flush();if(doAct(['end']))G.seen.end=(G.seen.end||0)+1}};
const handPos=(i,n)=>{const st=Math.min(Y.cw*1.06,(Y.w-Y.cw)/Math.max(1,n-1));return[W/2-Y.cw/2+(i-(n-1)/2)*st,Y.hand[0]+Math.max(0,(Y.hand[1]-Y.ch)*.55)]};
const idleLeft=()=>{const m=moves(S).filter(x=>x[0]!=='end'&&x[0]!=='bin');return !m.length};

const ICON={thick:(x,y,s)=>{cx.fillStyle='#e8d3ac';cx.fillRect(x-s*.42,y-s*.42,s*.84,s*.84);cx.strokeStyle=INK;cx.lineWidth=1.5;cx.strokeRect(x-s*.42,y-s*.42,s*.84,s*.84);cx.beginPath();for(const k of[-.18,.1])cx.moveTo(x-s*.42,y+k*s),cx.lineTo(x+s*.42,y+k*s);cx.stroke()},snip:(x,y,s)=>{cx.strokeStyle='#fff';cx.lineWidth=s*.14;cx.beginPath();cx.moveTo(x-s*.3,y-s*.4);cx.lineTo(x+s*.2,y+s*.2);cx.moveTo(x+s*.3,y-s*.4);cx.lineTo(x-s*.2,y+s*.2);cx.stroke();cx.beginPath();cx.arc(x-s*.27,y+s*.32,s*.15,0,TAU);cx.moveTo(x+s*.42,y+s*.32);cx.arc(x+s*.27,y+s*.32,s*.15,0,TAU);cx.stroke()},spill:(x,y,s)=>{poly(cx,[x-s*.4,y-s*.15,x,y-s*.15,x,y-s*.42,x+s*.45,y,x,y+s*.42,x,y+s*.15,x-s*.4,y+s*.15]);cx.fillStyle='#ffd257';cx.fill()},halves:(x,y,s)=>{cx.strokeStyle='#fff';cx.lineWidth=s*.13;cx.setLineDash([s*.16,s*.13]);cx.beginPath();cx.moveTo(x,y-s*.45);cx.lineTo(x,y+s*.45);cx.stroke();cx.setLineDash([]);cx.strokeRect(x-s*.42,y-s*.3,s*.84,s*.6)},brief:(x,y,s)=>{cx.strokeStyle='#fff';cx.lineWidth=s*.13;cx.beginPath();cx.arc(x,y,s*.38,0,TAU);cx.moveTo(x,y-s*.22);cx.lineTo(x,y);cx.lineTo(x+s*.18,y+s*.08);cx.stroke()}};
const drawUnit=(u,w,mark)=>{const list=V.s[w].f,i=list.findIndex(x=>x.u===u.u),[tx,ty]=slot(w,i,list.length);let v=vis.get(u.u);if(!v)vis.set(u.u,v={x:tx,y:ty,s:1,born:0,hop:0});const zs=usz(list.length);v.sz=v.sz?v.sz+(zs-v.sz)*.2:zs;v.x+=(tx-v.x)*.2;v.y+=(ty-v.y)*.2;if(now<v.born)return;const s=v.sz,p=cl((now-v.born)/260,0,1),grow=v.born?back(p):1;let x=v.x,y=v.y,r=0,sx=1,sy=1;const fly=V.place==='sky'||u.w.includes('flies'),can=w===0&&S.who===0&&V.who===0&&!S.over&&targets(S,u.u).length;
 const air=fly?s*.1+Math.sin(now/420+u.u)*s*.035:0;if(can)y-=s*.05*(1+Math.sin(now/230+u.u));if(sel===u.u)y-=s*.12;if(v.hop){const h=(now-v.hop)/300;if(h<1)y-=Math.sin(h*3.14)*s*.18}if(v.hurt){const h=(now-v.hurt)/260;if(h<1){x+=Math.sin(h*22)*s*.07*(1-h);r=Math.sin(h*15)*.12*(1-h)}}
 if(lunge&&lunge.u===u.u){const q=(now-lunge.t)/430;if(q<1){const k=q<.45?(q/.45)**2:1-ease((q-.45)/.55);x+=(lunge.x-x)*k*.8;y+=(lunge.y-y)*k*.8;r+=(w?-1:1)*k*.25}else lunge=null}
 cx.save();cx.fillStyle='rgba(15,5,30,.3)';cx.beginPath();cx.ellipse(x,v.y+s*.36,s*(fly?.26:.36),s*.07,0,0,TAU);cx.fill();
 if(mark){const g=.5+.5*Math.sin(now/170);cx.strokeStyle=mark===2?'#c8f7a0':'#ffe27a';cx.lineWidth=2.5+g*2;const q=s*((list.length>3?.45:.5)+g*.03);poly(cx,[x,v.y-q*1.05,x+q,v.y,x,v.y+q*1.05,x-q,v.y]);cx.stroke()}else if(sel===u.u||can){cx.strokeStyle=sel===u.u?'#ffe27a':'rgba(255,240,190,.75)';cx.lineWidth=sel===u.u?4:2;cx.beginPath();cx.ellipse(x,v.y+s*.36,s*.44,s*.11,0,0,TAU);cx.stroke()}
 cx.translate(x,y-air+s*.4);cx.rotate(r);cx.scale(grow*sx*(w?-1:1),grow*sy*(1+Math.sin(now/600+u.u*2)*.012));if(u.w.includes('shy'))cx.globalAlpha=.68;if(u.wait&&!u.w.includes('quick')&&w===0||u.st)cx.globalAlpha*=.86;const z=s*.94;img(figure(u.c,z*DPR),-z*.58,-z*1.0,z*1.16,z*1.16);cx.restore();
 const b=s*.34,by=v.y+s*.42;if(grow>.8){spike(v.x-s*.3,by,b);num(u.pow,v.x-s*.3,by+b*.1,Math.max(14,b*.66),u.pow>card(u.c).p?'#d6ff9f':'#fff');heart(v.x+s*.3,by,b);num(Math.max(0,u.h),v.x+s*.3,by,Math.max(14,b*.66),u.h<u.m?'#ffc2b0':u.h>card(u.c).h?'#d6ff9f':'#fff');
  let k=0;const ic=cl(s*.17,12,24);for(const q of u.w)if(ICON[q]){cx.fillStyle='rgba(43,36,51,.75)';cx.beginPath();cx.arc(v.x-s*.4+k*ic*1.35,v.y-s*.46,ic*.68,0,TAU);cx.fill();ICON[q](v.x-s*.4+k*ic*1.35,v.y-s*.46,ic);k++}
  if(u.st){cx.strokeStyle='#d8dbe6';cx.lineWidth=s*.05;cx.lineCap='square';cx.beginPath();cx.moveTo(v.x-s*.18,v.y+s*.1);cx.lineTo(v.x-s*.18,v.y-s*.02);cx.lineTo(v.x+s*.18,v.y-s*.02);cx.lineTo(v.x+s*.18,v.y+s*.1);cx.stroke()}
  if(u.wet&&!(sel&&mark===1))for(let j=0;j<Math.min(3,u.wet);j++){const X=v.x+s*(.28+j*.12-.1),q=v.y-s*.3+((now/9+j*30)%40)/40*s*.12;poly(cx,[X,q-s*.09,X+s*.05,q+s*.02,X,q+s*.06,X-s*.05,q+s*.02]);cx.fillStyle='#8fd8ff';cx.fill();cx.strokeStyle=INK;cx.lineWidth=1;cx.stroke()}}
 if(sel&&mark===1&&find(S,sel)){const a=find(S,sel)[2],n=Math.max(0,pow(S,a)-(has(u,'thick')?1:0)),dies=n>=u.h||n>0&&has(a,'snip');num(n?'-'+n:'0',v.x,v.y-s*.42,cl(s*.26,15,30),'#ffc2b0');if(dies){cx.strokeStyle=INK;cx.lineWidth=s*.09;for(const c of[INK,'#ff6a4d']){cx.strokeStyle=c;cx.lineWidth=c===INK?s*.1:s*.055;cx.beginPath();cx.moveTo(v.x+s*.2,by-s*.1);cx.lineTo(v.x+s*.4,by+s*.1);cx.moveTo(v.x+s*.4,by-s*.1);cx.lineTo(v.x+s*.2,by+s*.1);cx.stroke()}}}
 hit(v.x-s*.5,v.y-s*.55,s,s*1.13,{id:'u'+u.u,up:()=>w?tapFoe(u.u):tapMine(u.u)})};
const info=()=>{if(held>=0&&S.s[0].hand[held])return S.s[0].hand[held];if(peek?.u){const f=find2(V,peek.u);if(f)return f}if(peek?.c&&now<peek.t)return peek.c;return null};
const drawSlip=(x,y,w,h)=>{const q=info(),fs=Y.fs;if(!q){if(V.place){const n=PNAME[V.place]||card(V.place).name;slip(x,y,w,h,V.nail?'#ffe9b0':'#fff8e8');const ic=Math.min(h*.9,54),pic=C[V.place];if(pic)img(figure(V.place,ic*DPR),x+4,y+(h-ic)/2,ic,ic);const tx=x+(pic?ic+10:12),l=wrap(PLACES[V.place],fs,w-(tx-x)-12);const t=Math.min(l.length,Math.floor((h-fs*1.5)/(fs*1.15)));text(n,tx,y+h/2-t*fs*.58,fs+1,INK,'left',800,w-(tx-x)-10);for(let i=0;i<t;i++)text(l[i],tx,y+h/2+(i+.95-t*.5)*fs*1.15,fs,'#5a4a62','left',600)}return}
 const id=typeof q==='string'?q:q.c,c=card(id);let t=says(id);if(typeof q!=='string'){if(q.st)t='Stapled: misses a turn. '+t;if(q.wet)t=`Damp: loses ${q.wet} each turn. `+t}slip(x,y,w,h,peek?.foe?'#ffe1d6':'#fff8e8');let s=fs,l=wrap(t,s,w-20);const room2=()=>Math.floor((h-10)/(s*1.14));while(l.length+1>room2()&&s>13){s=Math.max(13,s-1);l=wrap(t,s,w-20)}
 let joke=[];const left=room2()-1-l.length;if(left>0||!t){joke=wrap(c.joke,s,w-20,500);if(joke.length>left)joke=[]}if(!t)l=[];const n=1+l.length+joke.length,y0=y+h/2-(n-1)*s*.57;if(n>room2()&&l.length+1>room2()){const two=wrap(c.name+'. '+t,13,w-16);const a=Math.max(14,h/ two.length);two.forEach((z,i)=>text(z,x+8,y+a*(i+.5),13,INK,'left',700,w-14));return}
 text(c.name,x+10,y0,s+1,INK,'left',800,w-20);l.forEach((z,i)=>text(z,x+10,y0+(i+1)*s*1.14,s,INK,'left',600));joke.forEach((z,i)=>text(z,x+10,y0+(i+1+l.length)*s*1.14,s,'#8a6f86','left',500))};
const bubble=(t,x,y,w)=>{const fs=Y.fs+1,l=wrap(t,fs,w-20,700),m=Math.max(...l.map(z=>cx.measureText(z).width))+22,h=l.length*fs*1.2+12;x-=m/2;slip(x,y,m,h,'#ffffff',8);poly(cx,[x+m/2-10,y+1,x+m/2,y-11,x+m/2+10,y+1]);cx.fillStyle='#fff';cx.fill();l.forEach((z,i)=>text(z,x+10,y+6+(i+.55)*fs*1.2,fs,INK,'left',700))};
const drawDuel=()=>{const f=Math.floor(S.foe/4),F=FOES[S.foe];img(hall(f,Math.round(W*DPR),Math.round(H*DPR),Y.desk*DPR),0,0,W,H);
 if(shake&&now-shake<240&&!calm()){const k=(1-(now-shake)/240)*5;cx.translate(Math.sin(now/17)*k,Math.cos(now/13)*k)}
 const me=V.s[0],foe=V.s[1],[hy,hh]=Y.head;
 /* them */if(now>moodT&&!over)mood=foe.life<=3?3:0;const ps=hh*.86,px=W/2-ps*.65+(mood===3&&!over?Math.sin(now/40)*2:0),bob=Math.sin(now/900)*1.5;
 for(let i=0;i<foe.hand.length;i++)cardBack(W/2-ps*.62-(foe.hand.length-1-i)*ps*.1,hy+hh*.72-i*1.5,ps*.24,-.25+i*.05);
 const aim=sel&&targets(S,sel).includes(0);if(aim){cx.strokeStyle='#ffe27a';cx.lineWidth=3+Math.sin(now/170)*1.5;const q=ps*.62;poly(cx,[W/2,hy+hh*.45-q,W/2+q,hy+hh*.45,W/2,hy+hh*.45+q,W/2-q,hy+hh*.45]);cx.stroke()}
 cx.save();cx.beginPath();cx.rect(0,0,W,Y.desk+hh*.1);cx.clip();img(person(F[6],mood,ps*DPR),px,hy+hh-ps*1.2+bob,ps*1.3,ps*1.34);cx.restore();
 const hs=cl(hh*.42,30,64),hx=W/2+ps*.62;heart(hx,hy+hh*.68,hs);num(Math.max(0,foe.life),hx,hy+hh*.68-hs*.04,hs*.46);hit(W/2-ps*.62,hy,ps*1.6,hh,{id:'person',up:tapPerson});
 {const mw=Math.min(180,W/2-ps*.62-16),xr=W/2-ps*.62-9,l=wrap(F[1],13,mw-8).slice(0,3);cx.font=`800 ${Y.fs+1}px ${FONT}`;const wd=Math.max(...F[0].split(' ').map(z=>cx.measureText(z).width)),ns=(Y.fs+1)*Math.min(1,(mw-6)/wd),nl=wrap(F[0],ns,mw-5,800),nx=(nl.length-1)*(ns+2);cx.font=`800 ${ns}px ${FONT}`;const nw=Math.min(mw-6,Math.max(...nl.map(z=>cx.measureText(z).width),(cx.font=`700 13px ${FONT}`,Math.max(...l.map(z=>cx.measureText(z).width))))),nh=Y.fs*1.35+nx+l.length*14.5+6;slip(xr-nw-6,hy-1,nw+12,nh,'rgba(255,248,232,.92)',7);nl.forEach((z,i)=>text(z,xr,hy+Y.fs*.78+2+i*(ns+2),ns,INK,'right',800,nw+2));l.forEach((z,i)=>text(z,xr,hy+Y.fs*1.35+nx+9+i*14.5,13,'#4b3a52','right',700,nw))}
 /* the middle: what lies there, and the button */const bw=cl(Y.w*.24,82,150),[my0,mh]=Y.mid;drawSlip(Y.mx,my0,Y.mw-bw-10,mh);
 const turn=S.who===0&&V.who===0&&!S.over,ready2=turn&&!Q.length&&idleLeft();if(!over){const x=Y.mx+Y.mw-bw,p=press?.id==='end'?3:0,g=ready2?1+Math.sin(now/200)*.02:1;cx.save();cx.translate(x+bw/2,my0+mh/2+p);cx.scale(g,g);poly(cx,[-bw/2,-mh/2,bw*.3,-mh/2,bw/2,0,bw*.3,mh/2,-bw/2,mh/2]);cx.fillStyle='rgba(20,5,35,.3)';cx.translate(2,4);cx.fill();cx.translate(-2,-4);cx.fillStyle=ready2?'#ffd257':turn?'#fff8e8':'#a99fb0';poly(cx,[-bw/2,-mh/2,bw*.3,-mh/2,bw/2,0,bw*.3,mh/2,-bw/2,mh/2]);cx.fill();poly(cx,[bw*.3,-mh/2,bw/2,0,bw*.3,mh/2,bw*.18,0]);cx.fillStyle='rgba(43,36,51,.16)';cx.fill();text(turn?'Done':'Wait',-bw*.08,0,cl(Y.fs*1.15,15,22),INK,'center',800,bw*.7);cx.restore();if(S.who===0&&!S.over)hit(x,my0-4,bw,mh+8,{id:'end',up:giveTurn})}
 /* both sides of the table */if(held>=S.s[0].hand.length)held=-1;const hid=held>=0?S.s[0].hand[held]:null,pk=hid&&needs(hid)&&!Q.length&&canPlay(S,held)?picks(S,hid):[],tg=sel?targets(S,sel):[];
 if(hid&&turn&&canPlay(S,held)&&card(hid).kind==='c'){const n=me.f.length+1,[x,y]=slot(0,n-1,n),q=Y.us*.4;cx.setLineDash([6,6]);cx.lineDashOffset=-now/40;cx.strokeStyle='#fff3c4';cx.lineWidth=2.5;poly(cx,[x,y-q,x+q,y,x,y+q,x-q,y]);cx.globalAlpha=me.f.length?.45:1;cx.stroke();cx.globalAlpha=1;cx.setLineDash([]);hit(Y.x,Y.b-Y.us*.6,Y.w,Y.us*1.2,{id:'row',up:()=>held>=0&&playHeld(held)})}
 for(const w of[1,0])for(const u of V.s[w].f)drawUnit(u,w,pk.includes(u.u)?(w?1:2):tg.includes(u.u)?1:0);
 /* hearts, sheets, basket */const[by,bh]=Y.bar,x0=W/2-Y.bw/2,hz=bh*1.05,mq=meHit&&now-meHit<300?Math.sin(now/20)*3:0;slip(x0,by,Y.bw,bh,'rgba(255,248,232,.9)',8);heart(x0+hz*.6+mq,by+bh*.5,hz);num(Math.max(0,me.life),x0+hz*.6+mq,by+bh*.45,hz*.46);
 const bx=x0+Y.bw-bh*1.7,sq=Math.min(bh*.66,(bx-x0-hz*1.3)/10.6),list=[];for(const c of COL)for(let i=0;i<me.sheets[c];i++)list.push(c);const need=hid?missing(hid,me.sheets):[];const np=noT&&now-noT<360?Math.sin(now/18)*4:0;
 for(let i=0;i<10;i++){const x=x0+hz*1.25+i*sq*1.08,y=by+(bh-sq)/2;if(list[i]){const k=sheetT&&now-sheetT<260?Math.sin((now-sheetT)/260*3.14)*3:0;sheet(x,y-k,sq,list[i])}else{const m=need[i-list.length];if(m){cx.globalAlpha=.45+.3*Math.sin(now/160);sheet(x+np,y,sq,m);cx.globalAlpha=1;cx.strokeStyle='#c23a2a';cx.lineWidth=2;cx.setLineDash([3,3]);cx.strokeRect(x+np,y,sq,sq);cx.setLineDash([])}else{cx.fillStyle='rgba(43,36,51,.12)';cx.fillRect(x,y,sq,sq)}}}
 {const bs=bh*1.25,X=bx+bh*.72,on=me.bin>0,g=hid&&on&&turn;cx.save();cx.translate(X,by+bh*.5+(press?.id==='bin'?2:0));if(g)cx.scale(1.06+.03*Math.sin(now/180),1.06+.03*Math.sin(now/180));poly(cx,[-bs*.36,-bs*.3,bs*.36,-bs*.3,bs*.26,bs*.38,-bs*.26,bs*.38]);cx.fillStyle=on?'#7d8fa8':'#b9b2bd';cx.fill();cx.strokeStyle=g?'#ffd257':INK;cx.lineWidth=g?3:1.5;cx.stroke();poly(cx,[0,-bs*.3,bs*.36,-bs*.3,bs*.26,bs*.38,0,bs*.38]);cx.fillStyle='rgba(43,20,60,.22)';cx.fill();if(on){poly(cx,[-bs*.2,-bs*.3,-bs*.05,-bs*.5,bs*.18,-bs*.42,bs*.24,-bs*.3]);cx.fillStyle='#fffaf0';cx.fill();cx.strokeStyle=INK;cx.lineWidth=1;cx.stroke()}cx.restore();if(g){const c=card(hid).col,n=G.perks.includes('index')?3:2;for(let i=0;i<n;i++)sheet(X-bs*.32+i*bs*.24,by+bh*.34,bs*.24,c)}hit(bx-6,by-6,bh*1.7+12,bh+10,{id:'bin',up:binHeld})}
 /* the hand */const n=me.hand.length,step1=n>1?handPos(1,n)[0]-handPos(0,n)[0]:0;flown=flown.filter(z=>now-z.t<340);for(const pass of[0,1])for(let i=0;i<n;i++){const up=held===i;if(up!==!!pass)continue;const id=me.hand[i];let[x,y]=handPos(i,n);if(handX[i]===undefined||n!==handX.n)handX[i]=handX[i]===undefined?x:handX[i];handX[i]+=(x-handX[i])*.25;x=handX[i];const nw=flown.find(z=>z.i===i);let rot=0;if(nw){const p=ease((now-nw.t)/340);x+=(W+40-x)*(1-p);rot=(1-p)*.6}const ok=turn&&S.s[0].hand[i]===id&&canPlay(S,i);let w=Y.cw,k=0;if(up){k=back(cl((now-liftT)/180,0,1));w*=1+.11*k;y=Math.min(y-Y.ch*.05*k,LOW+8-Y.ch*(1+.11*k));x-=(w-Y.cw)/2;if(noT&&now-noT<300)x+=Math.sin(now/16)*4}else if(ok)y-=3+Math.sin(now/400+i)*1.5;
  drawCard(id,x,y,w,{see:!up&&n>1&&step1<Y.cw*.98?step1:0,have:me.sheets,dim:ok||up?0:.2,glow:up&&ok,rot,fold:up?cl((now-liftT)/220,0,1):0});const hx0=handPos(i,n)[0];if(!up)hit(hx0,y,w,Y.ch+(LOW-y-Y.ch)*.6,{id:'c'+i,down:()=>lift(i,id),up:()=>{},undo:z=>{if(z){held=z.held;sel=z.sel;peek=z.peek}}});else hit(hx0-(w-Y.cw)/2,y,w,w*1.4,{id:'c'+i,up:()=>held===i?playHeld(i):0})}handX.length=n;handX.n=n;
 if(!n&&turn)0;
 for(const q of fxs){const p=(now-q.t)/q.d;if(p>=0&&p<=1){cx.save();q.f(p);cx.restore()}}
 
 if(over&&!Q.length&&now>until-500){hits=[];const w=Math.min(Y.w,420),x=W/2-w/2,h=cl(Y.U*.2,96,150),y=Y.mid[0]+Y.mid[1]/2-h/2;cx.fillStyle='rgba(25,10,40,.45)';cx.fillRect(-9,Y.desk+hh*.1,W+18,H);slip(x,y,w,h,over===1?'#ffe9a8':'#efe3ea',18);
  if(over===1){text(S.foe===27&&!S.late?'The air is still.':S.foe%4===3?`${FLOORS[f].n} is yours`:'You win!',W/2,y+h*.27,cl(w*.075,20,30),INK,'center',800,w-30);button(W/2-w*.3,y+h*.47,w*.6,Math.max(46,h*.4),/pick|drawer/.test(G.pend[0]?.t)?'Take a card':'Go on',leave,{hot:1,id:'on'})}
  else{const L=G.losses[S.foe+(S.late?'g':'')]||0;text('Not this time',W/2,y+h*.17,cl(w*.055,17,24),INK,'center',800,w-24);text(L<=3?'The tea lady brings a biscuit: +2 hearts':'The tea lady nods at you',W/2,y+h*.34,cl(w*.042,14,17),'#5a4a62','center',700,w-24);const b=(w-36)/3,bhh=Math.max(46,h*.42),yy=y+h*.46,n2=S.foe,l2=S.late;button(x+12,yy,b*1.2,bhh,'Again',()=>start(n2,l2),{hot:1});button(x+18+b*1.2,yy,b*.95,bhh,'My cards',()=>{S=null;scr='book';book={c:0,from:'lift'};opened=now});button(x+24+b*2.15,yy,b*.85,bhh,'Leave',leave)}}
 if(over&&performance.now()-overT<900)hits=[];if(now<askT&&!over){hit(W/2-90,Y.desk+hh*.1+2,180,60,{id:'stay',up:()=>{}});button(W/2-85,Y.desk+hh*.1+6,170,48,'Leave the table',()=>{askT=0;leave()},{id:'leave'})}else if(now<talkT)bubble(talk,W/2,Y.desk+hh*.1+12,Math.min(W-24,360));hint()};
const missing=(id,s)=>{const c=card(id),o=[];let lack=Math.max(0,c.m-s[c.col]);for(let i=0;i<lack;i++)o.push(c.col);const free=total({sheets:s})-Math.min(c.m,s[c.col]);for(let i=0;i<c.a-free;i++)o.push('k');return o};
/* a drawn hand shows a move, without words, when nobody has touched for a while */
const hand=(x,y)=>{const t=(now-idle)%1300/1300,d=t<.3?(1-t/.3)*16:t<.55?0:(t-.55)/.45*16,s=scr==='duel'&&y>Y.hand[0]?cl(Y.ch*.31,30,70):cl(Y.us*.6,40,70);cx.save();if(t>.3&&t<.6){cx.strokeStyle=`rgba(255,240,170,${1-(t-.3)/.3})`;cx.lineWidth=4;cx.beginPath();cx.arc(x,y,s*(.2+(t-.3)*1.6),0,TAU);cx.stroke()}cx.translate(x+d*.5,y+d);cx.scale(s/60,s/60);cx.rotate(-.3);poly(cx,[-6,0,6,0,8,26,24,30,26,56,-8,58,-20,36,-14,30,-6,36]);cx.fillStyle='#fffaf0';cx.fill();cx.lineWidth=3;cx.lineJoin='round';cx.strokeStyle=INK;cx.stroke();poly(cx,[8,26,24,30,26,56,8,57]);cx.fillStyle='rgba(90,40,110,.2)';cx.fill();cx.restore()};
const hintAt=()=>{if(!S||S.over||S.who!==0||Q.length)return null;const q=S.s[0],s=G.seen,h=held>=0?q.hand[held]:null;if(sel){const t=targets(S,sel);if((s.hit||0)<4&&t.length>1)return t[0]?where(t[0]):foeAt();return null}if(h){if(!canPlay(S,held))return !s.bin&&q.bin>0?[W/2+Y.bw/2-Y.bar[1],Y.bar[0]+Y.bar[1]*.5]:null;if(needs(h))return !s.pick?where(picks(S,h)[0]):null;if((s.play||0)<3){return tipAt(held)}return null}
 const a=q.f.find(u=>targets(S,u.u).length);if(a&&(s.hit||0)<3)return where(a.u);const i=q.hand.findIndex((id,k)=>canPlay(S,k)&&card(id).kind==='c');if(i>=0&&(s.play||0)<3)return tipAt(i);if(a||i>=0)return null;if(!s.bin&&S.turn>2&&q.bin>0&&q.hand.length>2){const k=q.hand.findIndex((id,k)=>!canPlay(S,k));if(k>=0)return tipAt(k)}if(idleLeft()&&(s.end||0)<3)return[Y.mx+Y.mw-60,Y.mid[0]+Y.mid[1]*.55];return null};
const hint=()=>{const l=aimList();if(l.length){const p=aimAt?where(aimAt):foeAt();if(p)hand(p[0],p[1]);return}aimAt=-1;if(now-idle<(seenTouch?2600:1700))return;const p=hintAt();if(p)hand(p[0],p[1])};

const think2=()=>{if(!S||S.over||S.who!==1||Q.length||now<wait)return;const m=S.noise<=.6?plan(S):think(S,S.noise);act(S,m);pull();settle();save();wait=now+(m[0]==='end'?0:140)};
const run2=()=>{if(scr!=='duel'||!S)return;let n=0;while(Q.length&&now>=until&&n++<12)until=now+step()*(S.who===1||Q[0]?.v.who===1?1:.9);if(!Q.length&&now>=until)think2()};

/* REST: the building, choosing cards, the papers, the end */
let look=-1,opened=0,slide=0,book={c:0,from:'lift'},ending=0,endAt=0,toast='',toastT=0;
const back0=(f,desk)=>{img(hall(f,Math.round(W*DPR),Math.round(H*DPR),desk*DPR),0,0,W,H)};
const title=(t,y,s,c=INK)=>{cx.font=`800 ${s}px ${FONT}`;const w=Math.min(W-110,cx.measureText(t).width+36);slip(W/2-w/2,y-s*.85,w,s*1.7,'#fff8e8',10);text(t,W/2,y,s,c,'center',800,w-24)};
const openN=()=>{for(let i=0;i<28;i++)if(!G.won.includes(i))return i;return 28};
const drawLift=()=>{const f=G.floor,top=TOP+6,U=LOW-top,fs=Y.fs,nx=openN(),done=nx>27,bh=cl(U*.12,46,64),th=cl(U*.05,16,26);back0(f,H*.3);title(FLOORS[f].n,top+th,th);
 /* the whole building as a strip of folded floors */const bw=Math.min(Y.w,520),bx=W/2-bw/2,sy=top+th*2.1+6,sh=cl(U*.05,20,30),sw=(bw-100)/7;for(let i=0;i<7;i++){const x=bx+50+i*sw,open=i*4<=nx;cx.fillStyle=open?ROOM[i][0]:'#8d8394';cx.fillRect(x+2,sy,sw-4,sh);poly(cx,[x+2,sy,x+sw-2,sy,x+sw/2,sy+sh*.6]);cx.fillStyle='rgba(43,20,60,.18)';cx.fill();if(i===f){cx.strokeStyle=INK;cx.lineWidth=3;cx.strokeRect(x+2,sy,sw-4,sh)}const w=FOES.slice(i*4,i*4+4).filter((_,j)=>G.won.includes(i*4+j)).length;for(let j=0;j<4;j++){cx.fillStyle=G.gold.includes(i*4+j)?'#ffd257':j<w?INK:'rgba(255,255,255,.75)';cx.fillRect(x+sw/2-14+j*7.4,sy+sh*.62,5,5)}}
 const go=d=>()=>{const n=f+d;if(n>=0&&n<7&&n*4<=nx){G.floor=n;slide=now;snd('step');save()}else snd('no')};const arrow=(x,d)=>{const on=f+d>=0&&f+d<7&&(f+d)*4<=nx,y=sy+sh/2;cx.globalAlpha=on?1:.3;slip(x,y-22,44,44,'#fff8e8',8);poly(cx,[x+22+d*9,y,x+22-d*6,y-10,x+22-d*6,y+10]);cx.fillStyle=INK;cx.fill();cx.globalAlpha=1;hit(x,y-24,44,48,{id:'ar'+d,up:go(d)})};arrow(bx,-1);arrow(bx+bw-44,1);
 /* four desks */const y0=sy+sh+12,yh=LOW-bh-12-y0,cols=W>U*.95?4:2,rows=4/cols,gw=Math.min(Y.w*(cols===4?1.15:1),W-16)/cols,gh=yh/rows,X0=W/2-gw*cols/2,sl=calm()?0:(1-ease(cl((now-slide)/320,0,1)))*60;
 for(let j=0;j<4;j++){const n=f*4+j,F=FOES[n],x=X0+(j%cols)*gw+sl,y=y0+Math.floor(j/cols)*gh,open=n<=nx||done,won=G.won.includes(n),gold=G.gold.includes(n),hot=n===nx,tall=gh>fs*8.5,dh=tall?fs*4.9:fs*3.4+4,ps=Math.min(gw*.8,(gh-dh)*.98,240),px=x+gw/2,py=y+gh-dh,p=press?.id==='p'+n?3:0;
  cx.save();if(!open)cx.globalAlpha=.55;cx.save();cx.beginPath();cx.rect(x-20,y-40,gw+40,gh-dh+40);cx.clip();img(person(F[6],won?4*(hot?0:1)*(gold?1:1)&&(done?0:4):0,ps*DPR),px-ps*.65,py-ps*1.18+(hot?-Math.abs(Math.sin(now/330))*6:0)+p,ps*1.3,ps*1.34);cx.restore();if(!open){cx.globalCompositeOperation='source-atop'}cx.restore();
  slip(x+5,py+p,gw-10,dh-6,hot?'#ffd257':won?'#fff8e8':open?'#fff8e8':'#b9afc0',10);text(open?F[0]:'?',px,py+fs*1.05+p,fs+2,INK,'center',800,gw-24);if(tall)text(open?F[1]:'',px,py+fs*2.3+p,13,'#5a4a62','center',600,gw-22);
  if(open){const left=offers(n,G.own).length,ly=py+dh-6-fs*.95;if(won){for(let i=0;i<left;i++)cardBack(px-(left-1)*8+i*16-(done?24:0),ly+p,11,(i-1)*.12);if(!left&&!done)text('beaten',px,ly+p,13,'#5a4a62','center',700);if(done){heart(px+(left?26:-10),ly+p,17);text(gold?'gold':'+8',px+(left?52:16),ly+p,13,INK,'center',800)}}else{heart(px-12,ly+p,18);text(F[2],px+10,ly+p,fs,INK,'center',800)}
   if(gold){poly(cx,[px+gw*.3,py-26,px+gw*.3+15,py-10,px+gw*.3,py+8,px+gw*.3-15,py-10]);cx.fillStyle='#ffd257';cx.fill();cx.strokeStyle=INK;cx.lineWidth=1.5;cx.stroke()}
   hit(x+4,y,gw-8,gh-4,{id:'p'+n,up:()=>{G.seen.go=1;snd('take');start(n,done&&won)}})}}
 /* what you own: things and papers */const pw=G.perks.length?Math.min(bw*.62,G.perks.length*52+12):0,byy=LOW-bh;const cw=Math.min(bw-(pw?pw+10:0),240),cx0=W/2-(cw+(pw?pw+10:0))/2;button(cx0,byy,cw,bh,G.fresh.length?'My cards ·  new':'My cards',()=>{scr='book';book={c:Math.max(0,G.fresh.length?COL.indexOf(G.fresh[0][0]):0),from:'lift'};look=-1;opened=now;tell('My cards');snd('lift')},{id:'book'});
 if(pw){slip(cx0+cw+10,byy,pw,bh,'rgba(255,248,232,.85)',8);const st=(pw-12)/G.perks.length;G.perks.forEach((k,i)=>{const X=cx0+cw+16+i*st;thing(k,X+st/2,byy+bh/2,Math.min(st,bh)*.8);hit(X,byy,st,bh,{id:'t'+i,up:()=>{toast=`${THINGS[k][0]}: ${THINGS[k][1]}`;toastT=now+3200;snd('drop')}})})}
 if(now<toastT){const l=wrap(toast,fs,Math.min(bw,W-40)-24),h=l.length*fs*1.25+16;slip(W/2-Math.min(bw,W-40)/2,byy-h-8,Math.min(bw,W-40),h,'#ffe9b0');l.forEach((z,i)=>text(z,W/2,byy-h+(i+.6)*fs*1.25,fs))}
 if(!G.seen.go&&now-idle>1500&&!done){const j=nx%4;hand(X0+(j%cols)*gw+gw/2,y0+Math.floor(j/cols)*gh+gh*.28)}};
const TH={weight:['k','2 20 90 32 40 68 40 80 90/5 32 40 50 24 68 40/w4 44 24 44 10 56 10 56 24'],basket:['b','3 14 34 86 34 74 92 26 92/5 14 34 50 26 50 92 26 92/w5 30 34 40 8 66 14 70 34'],cup:['r','4 16 34 72 34 62 88 26 88/2 44 34 72 34 62 88 44 88/3 72 44 92 46 88 70 66 72 68 62 80 60 82 54 70 54'],sugar:['y','4 22 40 78 40 70 90 30 90/5 22 40 50 26 78 40/w5 38 24 54 18 60 34 44 38'],index:['g','3 10 44 90 44 90 90 10 90/w5 18 44 18 18 40 18 40 26 82 26 82 44/5 10 44 90 44 50 64'],ruler:['y','4 8 74 78 10 92 26 22 90/w5 24 66 30 72 26 76 20 70/w5 44 48 50 54 46 58 40 52/w5 64 30 70 36 66 40 60 34'],horn:['r','4 10 42 40 36 40 66 10 62/5 40 36 90 10 90 90 40 66/2 90 10 90 90 78 50/3 20 62 34 64 38 90 24 90'],bell:['y','4 20 76 28 40 50 24 72 40 80 76/2 50 24 72 40 80 76 50 76/w4 12 76 88 76 88 86 12 86/w5 46 24 46 12 54 12 54 24'],inks:['v','4 28 40 72 40 82 92 18 92/2 50 40 72 40 82 92 50 92/w5 38 18 62 18 62 40 38 40'],shred:['k','3 12 40 88 40 88 60 12 60/w5 28 8 72 8 72 40 28 40/w3 22 60 32 60 30 94 24 88/w4 42 60 52 60 50 88 44 94/w3 62 60 74 60 72 94 64 86'],biscuit:['g','4 14 40 86 40 86 90 14 90/2 50 40 86 40 86 90 50 90/5 10 26 90 26 90 42 10 42/w5 34 52 66 52 66 78 34 78'],vest:['v','4 24 14 40 14 50 40 50 92 20 92/2 76 14 60 14 50 40 50 92 80 92/w5 40 14 50 40 60 14 54 14 50 24 46 14']};
const thing=(k,x,y,s)=>{const c=bank('t'+k+Math.round(s*DPR),s*DPR*1.1,s*DPR*1.1,g=>{g.translate(s*DPR*.05,s*DPR*.05);facets(g,TH[k][1],TH[k][0],s*DPR)});cx.fillStyle='rgba(20,5,35,.22)';cx.beginPath();cx.ellipse(x,y+s*.42,s*.4,s*.08,0,0,TAU);cx.fill();img(c,x-s*.55,y-s*.55,s*1.1,s*1.1)};
/* which card rests when the pile is full: the one most like others, and never one they put there today */
const rests=()=>{const n={};for(const i of G.deck)n[i]=(n[i]||0)+1;const cheap=G.deck.filter(i=>card(i).kind==='c'&&card(i).cost<=2).length;return G.deck.map((id,i)=>{const c=card(id);return{i,id,v:c.cost*1+(c.one?9:0)+(c.kind==='p'?-1:0)+(id===G.fresh[0]?99:0)+(c.cost<=2&&c.kind==='c'&&cheap<8?5:0)+(START.includes(id)?0:3)}}).sort((a,b)=>a.v-b.v)[0]};
const take=id=>{const p=G.pend.shift();if(p.t==='thing'){G.perks.push(id);snd('boss')}else{G.own[id]=Math.min(most(id),(G.own[id]||0)+1);G.fresh=[id,...G.fresh.filter(i=>i!==id)].slice(0,12);G.deck.push(id);toast=`${card(id).name} is in your pile`;if(G.deck.length>DECKMAX){const r=rests();G.deck.splice(r.i,1);toast+=`. ${card(r.id).name} takes a rest`}toastT=now+4200;snd('take')}G.seen.take=1;tell(toast);next()};
const drawPick=()=>{const p=G.pend[0];if(!p)return next();const isT=p.t==='thing',ids=p.ids,top=TOP+6,U=LOW-top,fs=Y.fs;back0(G.floor,H*.22);const ts=cl(U*.042,16,26);title(isT?'A present for your desk':p.t==='drawer'?'Behind the drawer was':'Take one with you',top+ts*1.2,ts);
 const n=ids.length,ih=cl(U*.24,96,150),aw=Math.min(W-20,U*1.3),cw=Math.min((aw-(n-1)*12)/n/1.06,(U-ih-ts*3-20)/1.5,270),gap=Math.min(28,(aw-cw*n)/Math.max(1,n-1)),x0=W/2-(cw*n+gap*(n-1))/2,h=isT?cw:cw*1.4,cy=top+ts*2.6+(U-ts*2.6-ih)*(W<U?.6:.5),q=opened;
 ids.forEach((id,i)=>{const k=ease(cl((now-q-i*110)/340,0,1)),up=look===i,x=x0+i*(cw+gap),y=cy-h/2+(1-k)*H*.4-(up?h*.05:Math.sin(now/600+i)*2);if(isT){slip(x,y,cw,h,up?'#ffd257':'#fff8e8',14);thing(id,x+cw/2,y+h*.46,cw*.66);text(THINGS[id][0],x+cw/2,y+h*.88,fs,INK,'center',800,cw-14)}else drawCard(id,x-(up?cw*.03:0),y,cw*(up?1.06:1),{glow:up,fold:up?.7:0});
  hit(x,y,cw,h,{id:'k'+i,down:()=>{const was={look};if(look!==i){look=i;snd('lift');press&&(press.first=1);return{...was,first:1}}return was},undo:z=>{if(z)look=z.look},up:()=>{if(pickUp===i)take(id);pickUp=look}});if(!up&&pickUp===i)pickUp=-1});
 const y=LOW-ih;if(look>=0&&look<n){const id=ids[look],w=Math.min(W-16,520),x=W/2-w/2,t=isT?THINGS[id][1]+'.':says(id)||'No tricks. Just strong for its price.',nm=isT?THINGS[id][0]:card(id).name;slip(x,y,w,ih,'#fff8e8',14);text(nm,x+14,y+fs*1.2,fs+3,INK,'left',800,w-150);let s=fs;const l=wrap(t,s,w-28);l.slice(0,3).forEach((z,i)=>text(z,x+14,y+fs*(2.6+i*1.2),s,INK,'left',600));if(!isT){const j=wrap(card(id).joke,s,w-150,500),free=Math.floor((ih-fs*(2.4+l.length*1.2))/(s*1.2));if(j.length<=free)j.forEach((z,i)=>text(z,x+14,y+fs*(2.7+(l.length+i)*1.2),s,'#8a6f86','left',500));const have=G.own[id]||0;text(have?'You have one':'New!',x+w-20,y+fs*1.2,13,have?'#5a4a62':'#b93422','right',800)}button(x+w-126,y+ih-54,116,46,'Take it',()=>take(id),{hot:1,id:'take'})}
 else if(!G.seen.take&&now-idle>1500)hand(x0+cw/2,cy);if(look<0)pickUp=-1};let pickUp=-1;
/* all sixty papers, a page for each colour. A tap puts one in the pile or takes it out */
const CN={k:'Plain',r:'Fast',b:'Flying',g:'Growing',y:'Many',v:'Sly'};
const owner=id=>FOES.findIndex(f=>f[4].split(' ').some(x=>x.replace('!','')===id));
const drawBook=()=>{const top=TOP+6,U=LOW-top,fs=Y.fs,c=COL[book.c],bh=cl(U*.1,44,60),PWW=Math.min(W-12,U*1.5);back0(G.floor,H*.12);cx.fillStyle='rgba(30,12,45,.35)';cx.fillRect(0,0,W,H);
 const tw=Math.min((PWW-52)/6,130),tx=Math.max(4,Math.min(W/2-tw*3,W-58-tw*6)),thh=cl(U*.085,44,56);for(let i=0;i<6;i++){const q=COL[i],on=i===book.c,x=tx+i*tw;slip(x+2,top+(on?0:5),tw-4,thh,on?'#fff8e8':'#cfc4d2',8);const s=Math.min(20,thh*.4);sheet(x+tw/2-s/2,top+(on?4:9),s,q);text(CN[q],x+tw/2,top+thh*.76+(on?0:3),13,INK,'center',700,tw-8);if(G.fresh.some(z=>z[0]===q)){cx.fillStyle='#e2492f';cx.beginPath();cx.arc(x+tw-12,top+12,5,0,TAU);cx.fill()}hit(x,top,tw,thh+4,{id:'tab'+i,up:()=>{book.c=i;look=-1;snd('step');opened=now}})}
 const ids=ALL.filter(i=>i[0]===c),ih=cl(U*.2,92,130),y0=top+thh+10,yh=LOW-bh-8-ih-8-y0;let best=[1,0];for(let k=2;k<=10;k++){const r=Math.ceil(10/k),w=Math.min((PWW-8*(k-1))/k,(yh-8*(r-1)-r*14)/r/1.4);if(w>best[1])best=[k,w]}const[k,w]=best,r=Math.ceil(10/k),hh=w*1.4,sx=W/2-(k*w+(k-1)*8)/2,sy=y0+Math.max(4,(yh-(r*(hh+20)-6))/2);
 ids.forEach((id,i)=>{const row=Math.floor(i/k),inrow=Math.min(k,10-row*k),x=sx+(i%k)*(w+8)+(k-inrow)*(w+8)/2,y=sy+row*(hh+20),own=G.own[id]||0,inn=G.deck.filter(z=>z===id).length,up=look===i;
  if(own){drawCard(id,x,y,w,{dim:inn?0:.42,glow:up});for(let j=0;j<own;j++){cx.beginPath();cx.arc(x+w/2+(j-(own-1)/2)*13,y+hh+7,4.6,0,TAU);cx.fillStyle=j<inn?'#ffd257':'rgba(255,255,255,.25)';cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.3;cx.stroke()}if(G.fresh.includes(id)){cx.fillStyle='#e2492f';cx.beginPath();cx.arc(x+w-4,y+4,6,0,TAU);cx.fill()}}
  else{cx.fillStyle='rgba(255,250,240,.16)';cx.fillRect(x,y,w,hh);cx.setLineDash([5,5]);cx.strokeStyle='rgba(255,250,240,.6)';cx.lineWidth=1.5;cx.strokeRect(x,y,w,hh);cx.setLineDash([]);cx.globalAlpha=.3;const s=w*.8;img(shade(id,s*DPR),x+w/2-s*.58,y+hh*.46-s*.55,s*1.16,s*1.16);cx.globalAlpha=1;if(up){cx.strokeStyle='#ffe27a';cx.lineWidth=3;cx.strokeRect(x,y,w,hh)}}
  hit(x,y,w,hh+12,{id:'b'+i,up:()=>{look=look===i?-1:i;snd('lift');G.fresh=G.fresh.filter(z=>z!==id)}})});
 const iw=Math.min(W-16,560),ix=W/2-iw/2,iy=LOW-bh-8-ih;const n=G.deck.length;if(look>=0){const id=ids[look],own=G.own[id]||0,inn=G.deck.filter(z=>z===id).length;slip(ix,iy,iw,ih,'#fff8e8',14);const tw2=iw-28-(own?112:0),t=says(id)||'No tricks. Just strong for its price.';text(card(id).name,ix+14,iy+fs*1.1,fs+2,INK,'left',800,tw2);const l=wrap(t,fs,tw2),mx=Math.floor((ih-fs*2)/(fs*1.18));l.slice(0,mx).forEach((z,i)=>text(z,ix+14,iy+fs*(2.4+i*1.18),fs,INK,'left',600));let a=l.length;const j=own?wrap(card(id).joke,fs,tw2,500):[owner(id)<0?'It fell behind a drawer somewhere.':`${G.won.length>=owner(id)-3?FOES[owner(id)][0]:'Somebody further up'} has it.`];if(a+j.length<=mx)j.forEach((z,i)=>text(z,ix+14,iy+fs*(2.4+(a+i)*1.18),fs,'#8a6f86','left',500));
   if(own){const bx=ix+iw-112,by=iy+ih/2-23;button(bx,by,46,46,'−',()=>{if(n<=DECKMIN){toast=`A pile needs ${DECKMIN} cards. Put another in first`;toastT=now+2600;return snd('no')}const z=G.deck.indexOf(id);if(z>=0){G.deck.splice(z,1);snd('drop');save()}},{id:'less',off:!inn,s:24});button(bx+56,by,46,46,'+',()=>{if(n>=DECKMAX){toast=`The pile is full: ${DECKMAX}. Take one out first`;toastT=now+2600;return snd('no')}if(inn<own){G.deck.push(id);snd('take');save()}},{id:'more',off:inn>=own,s:24});text(`${inn} of ${own}`,bx+51,by-10,13,INK,'center',700)}}
 else{slip(ix,iy+ih*.15,iw,ih*.7,'rgba(255,248,232,.92)',12);const ss=W>600?0:1,cv2=[0,0,0,0,0,0,0];for(const i of G.deck)cv2[Math.min(6,card(i).cost)]++;const m=Math.max(4,...cv2),bw=(iw*.5)/6;const yy=iy+ih*(ss?.31:.38);text('Your pile',ix+16,yy,fs+2,INK,'left',800);text(`${n} cards of ${DECKMIN} to ${DECKMAX}`,ix+16,yy+fs*1.4,fs,'#5a4a62','left',600,iw*.42);if(ss)text(`${ALL.filter(i=>G.own[i]).length} of 60 found`,ix+16,yy+fs*2.65,fs,'#5a4a62','left',600,iw*.42);for(let i=1;i<7;i++){const x=ix+iw*.47+(i-1)*bw,h=ih*.36*cv2[i]/m;cx.fillStyle=PAPER.b[0];cx.fillRect(x+4,iy+ih*.64-h,bw-8,h);text(i===6?'6+':i,x+bw/2,iy+ih*.73,13,INK,'center',700)}}
 if(now<toastT&&/pile (needs|is full)/.test(toast)){slip(ix,iy-34,iw,32,'#ffd257',8);text(toast,W/2,iy-18,fs,INK,'center',700,iw-16)}
 button(W/2-110,LOW-bh,220,bh,'Done',()=>{G.fresh=[];if(/pile (needs|is full)/.test(toast))toastT=0;next()},{hot:1,id:'shut'});const tot=ALL.reduce((a,i)=>a+(G.own[i]?1:0),0);if(W>600)text(`${tot} of 60 found`,W/2+130,LOW-bh/2,fs,'#fff','left',700)};
const shade=(id,s)=>{s=Math.round(s);return bank('x'+id+s,s*1.16,s*1.16,(g,c)=>{g.drawImage(figure(id,s),0,0,s*1.16,s*1.16);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)})};
/* the end: the window is opened */
const drawEnd=()=>{const t=(now-ending)/1000,op=G.seen.window,u=op?(now-endAt)/1000:0,k=ease(cl(u/1.6,0,1)),hz=H*.64;const g=cx.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#5fb4e6');g.addColorStop(.6,'#ffd9a0');g.addColorStop(1,'#ff9f7a');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 poly(cx,[W*.7,hz*.5,W*.7+60,hz*.5+60,W*.7,hz*.5+120,W*.7-60,hz*.5+60]);cx.fillStyle='#fff3c4';cx.fill();for(let l=0;l<3;l++){const n=W>H?7:4,c=['#b78bc0','#7f77b8','#4c5c9c'][l];for(let i=-1;i<=n;i++){const x=(i+.5*(l%2))*W/n*1.1,w=W/n*1.4,h=Math.min(H*(.1+.09*hash(i*7+l*31)),w*(.8+.5*hash(i*7+l*31)));const y=hz+l*H*.05+Math.max(0,h-w*.75)*.2;poly(cx,[x,y+H*.3,x+w/2,y-h,x+w,y+H*.3]);cx.fillStyle=c;cx.fill();poly(cx,[x+w/2,y-h,x+w,y+H*.3,x+w/2,y+H*.3]);cx.fillStyle='rgba(43,20,70,.2)';cx.fill()}}
 for(let i=0;i<Math.ceil(W/54)+1;i++){const x=i*54,h=30+hash(i*13)*60,y=H*.86-h;cx.fillStyle=['#f1d58f','#f29a80','#a5d3a4','#e8b45f'][i%4];cx.fillRect(x,y,52,H-y);poly(cx,[x-4,y,x+26,y-26,x+56,y]);cx.fillStyle=['#b9553d','#6a2f55','#49588f'][i%3];cx.fill();cx.fillStyle='#fff3c4';cx.fillRect(x+10,y+12,10,13);cx.fillRect(x+31,y+12,10,13)}
 if(op){const own=ALL.filter(i=>G.own[i]&&card(i).kind==='c');for(let i=0;i<own.length;i++){const a=u-1-i*.2;if(a<0)continue;const q=cl(a/(7+hash(i)*3),0,1),s=Math.min(W,H)*(W<H?.17:.2)*(1.4-q*.85),g1=(i*.618+.3)%1-.5,x=W/2+g1*W*(.8+.15*ease(q))+Math.sin(a*2+i)*8,y=H*1.08-(H*1.08-TOP-150-((i*.382+hash(i)*.12)%1)*(H*.6-TOP))*ease(q)+Math.sin(a*3.1+i)*8;if(q<1||u>12){cx.save();cx.translate(x,y);cx.rotate(Math.sin(a*2.4+i)*.12);cx.scale(hash(i*3+1)<.5?-1:1,1+Math.sin(a*9+i)*.05);img(figure(own[i],Math.round(Math.min(W,H)*.2*DPR)),-s*.58,-s*.58,s*1.16,s*1.16);cx.restore()}}}
 /* the two wings of the window */const fw=Math.min(W*.5,H*.62),oh=H;if(k<1||!op)for(const d of[-1,1]){const w=(W/2+10)*(1-k*.93),x=d<0?0:W-w;cx.fillStyle='rgba(190,225,245,.35)';cx.fillRect(x,0,w,oh);cx.strokeStyle='#d8a748';cx.lineWidth=16;cx.strokeRect(x,-10,w,oh+20);cx.lineWidth=8;for(let i=1;i<3;i++){cx.beginPath();cx.moveTo(x,oh*i/3);cx.lineTo(x+w,oh*i/3);cx.stroke()}poly(cx,[x,0,x+w,0,x,oh*.7]);cx.fillStyle='rgba(255,255,255,.22)';cx.fill()}
 const fs=Y.fs+2,say=(l,y)=>{const w=Math.min(W-24,480),q=wrap(l,fs,w-30),h=q.length*fs*1.3+20;slip(W/2-w/2,y-h/2,w,h);q.forEach((z,i)=>text(z,W/2,y-h/2+10+(i+.5)*fs*1.3,fs))};const ty=TOP+80;
 if(!op){cx.save();cx.translate(W/2,H*.5+(press?.id==='win'?4:0));cx.rotate(Math.sin(now/300)*.08);slip(-20,-54,40,108,'#ffd257',10);cx.restore();say(t<3.2?'The desk by the window is yours. Nobody has opened it for forty years.':'The draught only wanted to come in.',ty);hit(W/2-110,H*.5-130,220,260,{id:'win',up:()=>{G.seen.window=1;endAt=now;snd('boss');rustle(700,2.5,.5,0,.6,2400);save()}});if(t>2.4)hand(W/2+6,H*.5+20)}
 else{if(u>2.5&&u<8)say('Everything anybody ever folded has been waiting for this.',ty);else if(u>=8&&u<13)say('The Ministry is closed until further notice. Nobody has asked why.',ty);else if(u>=13){title('Please Do Not Fold',ty,cl(W*.055,20,34));say(`${G.duels} tables. ${ALL.filter(i=>G.own[i]).length} of 60 papers found.`,ty+60)}if(u>5){const w=230,b=54;button(W/2-w/2,LOW-b,w,b,'Back to my desk',()=>{G.pend=G.pend.filter(p=>p.t!=='end');G.done=1;toast='Overtime: everybody is back, with more hearts and new tricks';toastT=now+5000;snd('take');next()},{hot:1,id:'home'})}}
 for(const q of fxs){const p=(now-q.t)/q.d;if(p>=0&&p<=1){cx.save();q.f(p);cx.restore()}}};

/* ---- the clock ---- */
let slow=0,frames=0;
const draw0=()=>{hits=[];cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1;if(scr==='duel'&&S)drawDuel();else if(scr==='book')drawBook();else if(scr==='end')drawEnd();else if(G.pend.length)drawPick();else drawLift();cv.style.cursor=mx>=0&&at(mx,my)?'pointer':'default'};
const tick=t=>{frame=0;if(!running)return;const dt=Math.min(50,t-last||16);last=t;now+=dt;run2();for(const q of fxs)if(now>q.t+q.d&&q.done){const d=q.done;q.done=null;d()}fxs=fxs.filter(q=>now<=q.t+q.d);frame=requestAnimationFrame(tick);draw0();music(fl(),scr==='duel'&&!over);
 if(dt>30)slow++;if(++frames>=90){if(slow>50&&Lq>.6){Lq=Math.max(.6,Lq-.2);BANK.clear();size()}slow=frames=0}};
const resume=()=>{if(running)return;running=true;last=performance.now();if(AC&&!muted)AC.resume?.().catch(()=>{});if(!frame)frame=requestAnimationFrame(tick)};
const pause=()=>{running=false;drop();save();try{AC?.suspend?.()}catch{}};
const mute=()=>{muted=!muted;$('#mute').setAttribute('aria-pressed',muted);if(muted){try{AC?.suspend()}catch{}}else wake();save()};
$('#mute').addEventListener('click',mute);
addEventListener('resize',()=>{size();handX=[];for(const[,v]of vis)v.born=0;if(S&&V)for(const w of[0,1])V.s[w].f.forEach((u,i)=>{const v=vis.get(u.u);if(v)[v.x,v.y]=slot(w,i,V.s[w].f.length)});if(!running){draw0()}});
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',()=>save());
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='m')return mute();wake();idle=now;seenTouch=1;const tap=id=>{const h=hits.find(x=>x.id===id);if(h){h.down?.();h.up?.();return true}};
 if(scr==='duel'){if(over){if(k==='enter'||k===' '){e.preventDefault();if(e.target===document.body)tap('on')||tap('Again')}return}if(/^[1-8]$/.test(k)&&S.s[0].hand[k-1]){aimAt=-1;if(held===k-1)playKey();else lift(k-1)}else if(k==='b')binHeld();else if(k==='escape'){aimAt=-1;away()}else if(k==='e'||k==='enter'&&e.target===document.body)giveTurn();
  else if((k==='arrowleft'||k==='arrowright')&&aimList().length){const l=aimList();aimAt=l[(Math.max(0,l.indexOf(aimAt))+(k==='arrowright'?1:-1)+l.length)%l.length]}
  else if(k==='arrowleft'||k==='arrowright'){const f=S.s[0].f.filter(u=>targets(S,u.u).length);if(f.length&&mine()){const i=f.findIndex(u=>u.u===sel);sel=f[(i+(k==='arrowright'?1:-1)+f.length)%f.length].u;held=-1;peek={u:sel}}}else if(k===' '){e.preventDefault();if(held>=0)playKey();else if(sel){const t=targets(S,sel);if(t.length===1)strike(sel,t[0]);else if(t.includes(aimAt)){const a=aimAt;aimAt=-1;strike(sel,a)}else if(t.length)aimAt=t.includes(0)?0:t[0]}}}
 else if(k==='enter'||k===' '){if(e.target===document.body){e.preventDefault();tap('take')||tap('shut')||tap('win')||tap('home')||tap('p'+(openN()<28?openN():[0,1,2,3].map(j=>G.floor*4+j).find(n=>!G.gold.includes(n))??G.floor*4))}}else if(k==='escape'&&scr==='book')tap('shut');else if(scr==='book'&&/^[0-9]$/.test(k))tap('b'+(+k+9)%10);else if(scr==='book'&&(k==='+'||k==='='))tap('more');else if(scr==='book'&&k==='-')tap('less');else if(scr==='lift'&&/^[1-4]$/.test(k))tap('p'+(G.floor*4+ +k-1));else if(scr==='lift'&&k==='c')tap('book');else if(k==='arrowleft'||k==='arrowright'){const d=k==='arrowright'?1:-1;if(scr==='book')tap('tab'+((book.c+d+6)%6));else if(scr==='lift')tap('ar'+d);else if(G.pend[0]?.ids){look=(look+d+G.pend[0].ids.length)%G.pend[0].ids.length;pickUp=look}}});
/* by keys: a card that asks for somebody, or a creature that can choose, gets a hand to move with left and right */
const aimList=()=>{if(aimAt<0||!mine())return[];const id=held>=0?S.s[0].hand[held]:null;const l=id?(needs(id)&&canPlay(S,held)?picks(S,id):[]):sel?targets(S,sel):[];return l.includes(aimAt)?l:[]};
const playKey=()=>{const id=S.s[0].hand[held];if(id&&needs(id)&&canPlay(S,held)){const p=picks(S,id);if(p.length>1&&!p.includes(aimAt)){aimAt=p[0];return}const t=p.includes(aimAt)?aimAt:p[0];aimAt=-1;return playHeld(held,t)}playHeld(held)};
/* how it is going, in a line, for whoever asks */
const story=()=>`${G.won.length} of 28 people beaten, floor ${G.floor+1} of 7 (${FLOORS[G.floor].n}). `+(S&&!S.over?`At the table with ${FOES[S.foe][0]}: hearts ${S.s[0].life} against ${S.s[1].life}.`:'Between two tables.');
const saved=load();G=saved||fresh();muted=!!G.mute;$('#mute').setAttribute('aria-pressed',muted);size();
if(G.duel){const d=G.duel;G.duel=null;openDuel(d,true)}else if(!G.duels)start(0);else next();
draw0();if(!document.hidden)resume();


/* own.js */
// Please Do Not Fold: what the feed needs to know (see shared/page.js).
let kept=null,showN=0,showAt=0,showDo=null;
// the tables it shows, and two piles that go well together
const SHOW=[0,13,6,21,9,16],PILES=['r1 r1 r2 r2 r3 r8 r8 r4 b1 b1 b2 b2 b3 b4 k2 k3 k5 r9','g1 g1 g2 g2 g4 g3 g3 g7 y1 y1 y3 y4 y4 y2 y8 k3 k2 g9'].map(s=>s.split(' '));
// a table in the middle of things: a few turns are played beforehand, until both sides have animals
const showTable=()=>{const n=SHOW[showN%SHOW.length],deck=PILES[showN++%2];let D;for(let t=0;t<30;t++){D=setup(n,{seed:Math.random()*1e9|0,deck,perks:[],losses:0,free:true});D.noise=Math.max(D.noise,4);
  for(let i=0;i<120&&!D.over&&!(D.turn>3&&D.who===0);i++)act(D,think(D,D.who?D.noise:0));if(!D.over&&D.s[0].f.length>1&&D.s[1].f.length&&D.s[0].life>9&&D.s[1].life>D.s[1].max*.6)break}
 openDuel(D,true);moodT=0;say2(FOES[n][7]);showDo=null;showAt=now+500};
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute,
 still:()=>true, // taps only: a flick anywhere changes games at any moment
 rest:()=>0,
 tell:story,
 // it lifts a card, lets it fold, and sends the animals that lean forward
 show:{
  start(){kept={G,S,over};G=fresh();showN=0;showTable()},
  step(){idle=now;if(scr!=='duel'||!S||over&&now>until-600)return showTable();if(over||!mine()||now<until||now<showAt)return;
   if(showDo){const[k,a,t]=showDo;showDo=null;showAt=now+350;if(k==='play')playHeld(a,t);else if(k==='bin')binHeld();else strike(a,t);if(mine()&&held<0&&!sel)return;held=-1;sel=0;return}
   const m=think(S,0);if(m[0]==='end'){giveTurn();return}showDo=m;showAt=now+520;if(m[0]==='hit'){held=-1;sel=m[1];peek={u:m[1]}}else lift(m[1])},
  // somebody new sits down at the first table, with everything at the start. Anybody else is back at theirs
  end(){const k=kept,first=k.S&&!k.G.won.length&&k.S.turn===1&&!k.S.uid;kept=showDo=null;press=null;G=k.G;talkT=moodT=0;lunge=null;if(k.S&&!k.over)openDuel(k.S,!first);else leave()}
 }
});

})()