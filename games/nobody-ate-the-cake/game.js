/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM */
// Everything the mystery needs: who the guests are, how an evening is made, what fits with what, and the proof that there is one answer.
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(r,a)=>a[r()*a.length|0],mix=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const range=n=>Array.from({length:n},(_,i)=>i),bits=m=>{let n=0;for(;m;m&=m-1)n++;return n};
// what can be seen on a guest, and what can be heard of one
const SEEN=['hat','glasses','tache','beads','flower'],HEARD=['sneeze','squeak','jingle','hum','hiccup'];
// name, paper, what is seen on them, what is heard, their secret, the thing it leaves, what they say when it was them, three small remarks
const GUESTS=[
['Aunt Pim','news',['glasses'],'sneeze','I was hiding my sprouts in a vase.','sprout','Five floors! I took the stairs.',['I read about this. In my own sleeve.','That Major Tumble chews with his whole face.','I only sneeze at people I like.']],
['Major Tumble','tartan',['tache'],'hum','I was teaching a coat to salute.','coat','I charged. The cake did not retreat.',['In my day a cake lasted a week!','Pim? Reads other people\'s postcards.','I am not lost. I am patrolling.']],
['Dot Bellweather','dots',['flower'],'hiccup','I was dancing with a mop. He leads.','mop','I just wanted the pink bit. It was all pink bit.',['Do you like my dots? I counted them.','Bo stood on my foot in 1998.','I hiccup when it is going well.']],
['Bo Lumley','kraft',['hat'],'squeak','I was apologizing to a door I bumped.','door','I thought it was a small one. For me it was.',['I used to be a parcel.','Is this chair a chair?','Dot is still cross about her foot.']],
['Madame Oriel','music',['beads'],'hum','I was singing to the soup. It asked.','soup','I hit a high note and it fell in.',['I never whisper. I sing small.','The band is flat. So am I, I am paper.','Quill clapped too early. Twice.']],
['Mr. Quill','cross',['glasses','hat'],'sneeze','I was looking up a word. It was "sorry".','book','Four letters, sweet, now gone. Cake.',['Seven letters: "leave me be".','I have never finished anything. Except lunch.','Oriel sings in the wrong boxes.']],
['Nana Fig','floral',['beads','glasses'],'jingle','I was winning at cards. Against myself.','cards','At my age you start with dessert.',['You are thin. Eat something. Not that.','I matched the wall once. For a whole party.','Captain Sprat owes me a boat.']],
['Captain Sprat','seamap',['tache','hat'],'squeak','I was sailing a spoon in the sink.','spoon','A wave of icing came over the side.',['Land! Oh. Carpet.','I get seasick on rugs.','Nana Fig cheats. Beautifully.']],
['Tilda Vane','stars',['beads','flower'],'jingle','I was asking the moon about my hair.','comb','The stars said "go on". So I did.',['You were born under a table.','Tonight someone will drop a fork.','Otto is a Tuesday sort of person.']],
['Otto Brisk','ticket',['hat'],'hum','I was timing how slowly I can sit.','watch','I was two minutes early. For all of it.',['I am never late. Others are early.','Platform nine, please. Oh, a sofa.','Tilda tells fortunes. Mine had soup in it.']],
['Cousin Wink','gingham',['flower'],'hiccup','I was packing a picnic. Under the table.','basket','I packed it. Then I unpacked it. In here.',['Nobody knows whose cousin I am.','I blink with one eye. It saves time.','Nettle marked my napkin. C plus.']],
['Dr. Nettle','graph',['glasses','tache'],'sneeze','I was weighing a sandwich. For science.','scales','The experiment was a success.',['I have a chart about you.','Statistically, it is always somebody.','Wink is not on my family tree.']],
['Lady Marl','marble',['beads','hat'],'jingle','I was trying on everybody\'s gloves.','gloves','One does not eat a cake. One attends it.',['Do stand somewhere else, dear. Lower.','My hat has its own invitation.','Gus wore that to a funeral. For a fish.']],
['Gus Pickering','receipt',['tache'],'squeak','I was putting my price tag back on.','tag','I kept the receipt. I ate that too.',['This jacket was a bargain. So am I.','Nine shrimps so far. I keep count.','Lady Marl blinked at me. Rude.']],
['Ivy Thrum','pattern',['glasses','flower'],'hum','I was sewing a button on a sausage.','button','I unpicked it. Floor by floor.',['Your left side is longer. Hold still.','I came as a dress. I am a dress.','Puddle leaks on my hem.']],
['Baron Puddle','blue',['tache','hat'],'hiccup','I was practicing being thrown out.','bucket','A Baron must have his ruin.',['My castle is all plan and no castle.','It is only damp on the inside.','Ivy measured me. I said nothing.']],
['Miss Lark','airmail',['flower'],'hum','I was writing a letter to this party.','letter','Dear cake. Sorry. Love, Lark.',['I came by post. Second class.','Do I need a stamp for the garden?','Ember seals envelopes with gravy.']],
['Chef Ember','foil',['hat','tache'],'jingle','I was crying. The onion told me a story.','onion','I made it. I missed it. I ate it.',['I am mostly foil. Do not microwave me.','Who salted the flowers? They are good.','Miss Lark licks stamps. For the taste.']],
['Pip Marrow','stripe',['tache'],'squeak','I was being Pop for a while.','mirror','I had Pop\'s slice. Then all of Pop\'s slices.',['I am the handsome one.','Pop says he is me. He is not. I think.','We share a birthday and a sock.']],
['Pop Marrow','stripe',['tache'],'squeak','I was being Pip for a while.','mirror','I had Pip\'s slice. Then all of Pip\'s slices.',['I am the handsome one.','I am older. By one hiccup.','Pip has my other sock.']],
['Hetty Sloe','lilac',['beads'],'hiccup','I was swapping all the name cards.','namecard','Letty dared me. Letty always dares me.',['Letty talks too much.','We finish each other\'s soup.','I am the quiet one!']],
['Letty Sloe','lilac',['beads'],'hiccup','I was swapping the name cards back.','namecard','Hetty dared me. Hetty always dares me.',['Hetty talks too much.','We finish each other\'s sandwiches.','No, I am the quiet one!']],
['Abel Tansy','leaf',['glasses'],'sneeze','I was watering a plastic plant. It grew.','can','I told Mabel I would save her some. Hm.',['Mabel is the one on the left. No, my left.','We are not identical. I am Abel.','I sneeze, she says bless me.']],
['Mabel Tansy','leaf',['glasses'],'sneeze','I was teaching a fern to wave.','can','Abel would have done it. I was quicker.',['Abel is the one on the right. No, his right.','We came in one coat.','I sneeze, he looks for a tissue.']]
].map((a,i)=>({id:i,n:a[0],paper:a[1],see:a[2],hear:a[3],secret:a[4],left:a[5],line:a[6],small:a[7],twin:i<18?-1:i^1}));
// the places: name as it is said, picture on its sign, wall, floor, the things in it (each can hide something)
const PLACES={
kitchen:['the kitchen','pot'],ballroom:['the ballroom','cake'],garden:['the garden','tree'],musicroom:['the music room','gramo'],cloakroom:['the cloakroom','coats'],
engine:['the engine','boiler'],sleeper:['the sleeping car','bunk'],dining:['the dining car','cake'],luggage:['the luggage van','suitcase'],guard:['the guard\'s van','lantern'],
mirrors:['the hall of mirrors','bigmirror'],grand:['the grand hall','cake'],balcony:['the balcony','moon','on'],cellar:['the cellar','barrel'],library:['the library','books'],
dressing:['the dressing room','bulbs'],stage:['the stage','cake','on'],stalls:['the seats','seat'],under:['the trap door','ladder','under'],booth:['the ticket booth','booth'],
nursery:['the nursery','horse'],parlour:['the parlor','cake'],greenhouse:['the greenhouse','cactus'],bathroom:['the bathroom','tub'],attic:['the attic','trunk'],
roof:['the roof','chimney','on'],clockroom:['the clock room','cake'],pantry:['the pantry','jam'],stairs:['the stairs','steps','on'],boathouse:['the boat house','boat'],
reading:['the reading room','armchair'],trophy:['the trophy room','cake'],bowling:['the bowling alley','pin'],passage:['the secret passage','torch'],pond:['the pond','duck','by']};
// seven parties. cake: which place the cake stands in. kinds: what sorts of sayings and things turn up there
const PARTIES=[
{n:'The Wedding',rooms:['kitchen','ballroom','garden','musicroom','cloakroom'],cake:1,cast:[0,1,2,3,4,6,10],say:['saw','alone','miss'],thing:['scrap','photo','empty','count']},
{n:'The Night Train',rooms:['engine','sleeper','dining','luggage','guard'],cake:2,cast:[9,3,13,16,7,0,17],say:['pass','pass','alone','saw','miss'],thing:['scrap','empty','count','photo']},
{n:'The Masked Ball',rooms:['mirrors','grand','balcony','cellar','library'],cake:1,cast:[12,15,8,5,4,1,14],say:['trait','trait','alone','miss'],thing:['lost','bite','scrap','count'],mask:1},
{n:'Lights Out at the Theater',rooms:['dressing','stage','stalls','under','booth'],cake:1,cast:[4,11,14,17,2,13,9],say:['trait','trait','alone','miss'],thing:['lost','scrap','empty','bite'],hear:1},
{n:'The Double Birthday',rooms:['nursery','parlour','greenhouse','bathroom','attic'],cake:1,cast:[18,19,20,21,22,23,6],say:['saw','saw','alone','miss'],thing:['scrap','photo','count','lost'],twins:1},
{n:'The Party That Happened Twice',rooms:['roof','clockroom','pantry','stairs','boathouse'],cake:1,cast:[8,7,16,10,11,12,15],say:['saw','alone','miss'],thing:['scrap','empty','crumb','count','photo'],twice:1},
{n:'Dinner at the Fib Club',rooms:['reading','trophy','bowling','passage','pond'],cake:1,cast:[15,12,1,5,17,13,7],say:['saw','saw','trait'],thing:['scrap','photo','lost','count','bite'],fibs:1}];
// the evenings: party, name, what is eaten, guests, fibbers, places
const EVENINGS=[
[0,'The Wedding Cake','cake',3,1,2],[0,'The Second Cake','cake',3,1,3],[0,'The Emergency Pudding','jelly',4,1,3],[0,'The Cake for the Horse','carrot',4,2,4],
[1,'A Cake With a Window Seat','cake',4,1,4],[1,'Gingerbread, Second Class','ginger',4,2,4],[1,'The 11:52 Trifle','trifle',5,2,4],[1,'End of the Pie Line','pie',5,2,5],
[2,'A Cake in Disguise','cake',5,1,4],[2,'The Hat That Was Marzipan','hat',5,2,4],[2,'The Swan','swan',5,2,4],[2,'Midnight, Without Pudding','jelly',6,2,5],
[3,'The Cake in Act One','cake',5,2,4],[3,'The Tuba Was Chocolate','tuba',5,2,4],[3,'The Understudy\'s Bun Tower','buns',6,2,4],[3,'A Cheese Takes a Bow','cheese',6,3,5],
[4,'Two Cakes? One Cake','cake',4,1,4],[4,'The Pie They Shared','pie',5,2,4],[4,'Seeing Double Trifle','trifle',6,2,4],[4,'One Swan Too Few','swan',6,3,5],
[5,'Half a Cake, Then None','cake',4,1,4],[5,'Gingerbread, Again','ginger',4,2,4],[5,'The Bun Tower Falls Twice','buns',5,2,4],[5,'Happy New Ear of Corn Cake','carrot',5,2,5],
[6,'Everybody Did It','cake',4,3,4],[6,'I Ate the Cheese, Says Everyone','cheese',5,4,4],[6,'The Hat Again','hat',5,4,5],[6,'The Tallest Tale','tuba',6,5,5],
[0,'Who Invited You?','cake',7,0,5]
].map((a,i)=>({i,p:a[0],n:a[1],food:a[2],g:a[3],k:a[4],r:a[5],last:i===28?1:0}));
const LAST=28;

/* ---- what a card says about who was where ----
 a card: {k, by, g, h, r, s, tr, n, d}   by: who says it (none: a thing, and things never lie)   s: first or second darkness
 cons() turns it into: M, for each guest the places still possible; any: at least one of these was there; cnt: how many were there */
const isThing=c=>c.by===undefined;
function groupOf(E,c){return c.k==='lost'||c.k==='trait'?range(E.n).filter(g=>g!==c.by&&E.has[g].includes(c.tr)):E.party.twins&&GUESTS[E.g[c.g]].twin>=0?range(E.n).filter(g=>g===c.g||E.g[g]===GUESTS[E.g[c.g]].twin):[c.g]}
function cons(E,c,neg,o){const F=(1<<E.R)-1,b=1<<c.r,fc=E.party.fibs,at=(g,m)=>{o.M[g]&=m},any=G=>{if(G.length===1)at(G[0],b);else o.any.push([G,c.r])};
 if(neg){if(c.k==='me')at(c.by,F&~b);else for(const g of groupOf(E,c))at(g,F&~b);return o}
 if(!isThing(c)&&c.k!=='me'&&!fc)at(c.by,b);
 switch(c.k){case'me':at(c.by,b);break;case'saw':case'scrap':any(groupOf(E,c));break;case'so':case'crumb':at(c.g,b);break;
 case'blame':at(c.g,1<<E.cr);break;
 case'alone':for(let g=0;g<E.n;g++)if(g!==c.by)at(g,F&~b);break;case'miss':for(const g of groupOf(E,c))if(g!==c.by)at(g,F&~b);break;
 case'trait':case'lost':any(groupOf(E,c));break;case'pass':at(c.g,c.d>0?F&~((b<<1)-1):b-1);break;
 case'photo':at(c.g,b);at(c.h,b);break;case'empty':for(let g=0;g<E.n;g++)at(g,F&~b);break;case'count':o.cnt.push([c.r,c.n]);break}return o}
const blank=E=>({M:Array(E.n).fill((1<<E.R)-1),any:[],cnt:[]});
// follow it through; false when it cannot all be true
function follow(o){for(let go=1;go;){go=0;for(const[G,r]of o.any){const q=G.filter(g=>o.M[g]>>r&1);if(!q.length)return false;if(q.length===1&&o.M[q[0]]!==1<<r){o.M[q[0]]=1<<r;go=1}}
 for(const[r,n]of o.cnt){const sure=[],may=[];o.M.forEach((m,g)=>{if(m===1<<r)sure.push(g);else if(m>>r&1)may.push(g)});if(sure.length>n||sure.length+may.length<n)return false;if(may.length&&sure.length===n){for(const g of may)o.M[g]&=~(1<<r);go=1}else if(may.length&&sure.length+may.length===n){for(const g of may)o.M[g]=1<<r;go=1}}
 if(o.M.some(m=>!m))return false}return !o.M.some(m=>!m)}
const slotOf=c=>c.s||0;
// is the card true in this world?  P[s][g]: place
function holds(E,c,P,cul){if(c.k==='bite')return E.has[cul].includes(c.tr);const p=P[slotOf(c)],fc=E.party.fibs,at=(g,r)=>p[g]===r;if(!isThing(c)&&!fc&&p[c.by]!==c.r)return false;
 switch(c.k){case'me':return at(c.by,c.r);case'saw':case'scrap':case'trait':case'lost':return groupOf(E,c).some(g=>at(g,c.r));case'so':case'crumb':return at(c.g,c.r);case'blame':return at(c.g,E.cr);
 case'alone':return p.every((q,g)=>g===c.by||q!==c.r);case'miss':return groupOf(E,c).every(g=>g===c.by||p[g]!==c.r);case'pass':return c.d>0?p[c.g]>c.r:p[c.g]<c.r;
 case'photo':return at(c.g,c.r)&&at(c.h,c.r);case'empty':return p.every(q=>q!==c.r);case'count':return p.filter(q=>q===c.r).length===c.n}}
/* ---- the proof: go through every way the night could have been, and see who the culprit can still be ---- */
function suspects(E,cards){const out=new Set(),n=E.n,K=E.k,S=E.slots,fc=E.party.fibs,mine=range(n).map(g=>range(S).map(s=>cards.find(c=>c.k==='me'&&c.by===g&&slotOf(c)===s))),rooms=range(E.R);
 const others=cards.filter(c=>c.k!=='me');
 for(let c=0;c<n&&K;c++)for(let F=0;F<1<<n;F++){if(out.has(c))break;if(bits(F)!==K)continue;if(fc?F>>c&1:!(F>>c&1))continue;
  const opts=[];// for each guest: the nights they could have had
  for(let g=0;g<n;g++){const f=F>>g&1;let L=[];if(g===c)L=[Array(S).fill(E.cr)];else if(S===1)L=rooms.filter(r=>r!==E.cr).map(r=>[r]);else for(const a of rooms)for(const b of rooms)if(!(a===E.cr&&b===E.cr))L.push([a,b]);
   L=L.filter(q=>{const all=q.every((r,s)=>!mine[g][s]||mine[g][s].r===r);if(!f)return all;return fc?q.every((r,s)=>!mine[g][s]||mine[g][s].r!==r):!(all&&mine[g].every(m=>m))});opts.push(L)}
  if(opts.some(L=>!L.length))continue;
  const P=range(S).map(()=>Array(n).fill(0)),need=others.filter(q=>isThing(q)||!(F>>q.by&1)),not=fc?others.filter(q=>!isThing(q)&&F>>q.by&1):[];
  // things that speak of one guest only thin out the choices first
  for(const q of need)if((q.k==='scrap'||q.k==='so'||q.k==='crumb')&&groupOf(E,{...q,k:'scrap'}).length===1)opts[q.g]=opts[q.g].filter(o=>o[slotOf(q)]===q.r);else if(q.k==='photo')for(const g of[q.g,q.h])opts[g]=opts[g].filter(o=>o[slotOf(q)]===q.r);
  const go=g=>{if(g===n)return need.every(q=>holds(E,q,P,c))&&not.every(q=>!holds(E,q,P,c));for(const o of opts[g]){for(let s=0;s<S;s++)P[s][g]=o[s];if(go(g+1))return true}return false};
  if(go(0))out.add(c)}
 return out}

/* ---- what the player knows, and what happens when two cards are held together ---- */
const fresh=E=>({hon:Array(E.n).fill(0),fib:Array(E.n).fill(0),safe:Array(E.n).fill(0),ok:range(E.n).map(()=>[0,0]),ties:[],cards:[],told:Array(E.n).fill(0)});
const isFact=(E,K,c)=>isThing(c)||!!K.hon[c.by]||!!(E.party.fibs&&K.fib[c.by]);
const isNeg=(E,K,c)=>!isThing(c)&&!!(E.party.fibs&&K.fib[c.by]);
// everything that follows by itself. gives the list of what is new
function settle(E,K){const out=[];const put=(w,g)=>{if(K[w][g])return;K[w][g]=1;out.push([w,g])};for(let go=1;go;){const n0=out.length;
 for(let g=0;g<E.n;g++){if(!K.fib[g]&&!K.hon[g]&&range(E.slots).every(s=>K.ok[g][s]))put('hon',g);if(K.hon[g]&&!E.party.fibs||K.fib[g]&&E.party.fibs)put('safe',g);if(E.party.fibs&&K.safe[g]&&!K.fib[g])put('fib',g)}
 for(const[a,b]of K.ties){if(K.hon[a]&&!K.fib[b])put('fib',b);if(K.hon[b]&&!K.fib[a])put('fib',a)}
 const f=K.fib.filter(x=>x).length,h=K.hon.filter(x=>x).length;
 if(f===E.k&&h<E.n-E.k)for(let g=0;g<E.n;g++)if(!K.fib[g])put('hon',g);
 if(h===E.n-E.k&&f<E.k)for(let g=0;g<E.n;g++)if(!K.hon[g])put('fib',g);
 go=out.length>n0}return out}
// what would holding a and b together show?  null: nothing
function test(E,K,a,b){if(a===b)return null;if(a.k==='bite'||b.k==='bite'){const q=a.k==='bite'?a:b,o=q===a?b:a;if(o.k==='bite')return null;const g=isThing(o)?(o.k==='scrap'&&groupOf(E,o).length===1?o.g:-1):o.by;if(g<0)return null;if(E.has[g].includes(q.tr))return{k:'maybe',g};return K.safe[g]?null:{k:'mouth',g}}
 if(slotOf(a)!==slotOf(b))return null;const fa=isFact(E,K,a),fb=isFact(E,K,b),s=slotOf(a),o=blank(E);
 cons(E,a,isNeg(E,K,a),o);cons(E,b,isNeg(E,K,b),o);const good=follow(o);
 if(!good){if(fa&&fb)return null;if(fa||fb){const f=fa?a:b,l=fa?b:a;const q=cons(E,f,isNeg(E,K,f),blank(E));follow(q);if(K.fib[l.by])return null;return{k:'fib',g:l.by,safe:!(q.M[l.by]>>E.cr&1)?1:0}}
  if(a.by===b.by||K.fib[a.by]||K.fib[b.by])return null;return{k:'tie',g:a.by,h:b.by,old:K.ties.some(t=>t[0]===a.by&&t[1]===b.by||t[0]===b.by&&t[1]===a.by)?1:0}}
 if(fa!==fb){const f=fa?a:b,l=fa?b:a;if(!K.hon[l.by]&&!K.fib[l.by]&&!E.party.fibs&&!K.ok[l.by][s]){const q=cons(E,f,isNeg(E,K,f),blank(E));follow(q);if(q.M[l.by]===1<<l.r)return{k:'true',g:l.by,s}}return null}
 if(fa&&fb){const A=cons(E,a,isNeg(E,K,a),blank(E)),B=cons(E,b,isNeg(E,K,b),blank(E));follow(A);follow(B);const so=[];for(let g=0;g<E.n;g++){const m=o.M[g];if(bits(m)===1&&bits(A.M[g])>1&&bits(B.M[g])>1){const r=Math.log2(m);if(!K.cards.some(c=>c.k==='so'&&c.g===g&&c.r===r&&slotOf(c)===s))so.push({k:'so',g,r,s})}}
  return so.length?{k:'so',cards:so}:null}
 // two sayings that agree
 if(a.by!==b.by&&a.r===b.r&&!E.party.fibs&&(a.k==='saw'&&a.g===b.by||b.k==='saw'&&b.g===a.by))return{k:'agree',g:a.by,h:b.by};
 return null}
function apply(E,K,t){if(!t)return[];const out=[];if(t.k==='fib'){if(!K.fib[t.g]){K.fib[t.g]=1;out.push(['fib',t.g])}if(t.safe&&!K.safe[t.g]){K.safe[t.g]=1;out.push(['safe',t.g])}}else if(t.k==='tie'){if(!t.old)K.ties.push([t.g,t.h])}else if(t.k==='true')K.ok[t.g][t.s]=1;else if(t.k==='mouth'){K.safe[t.g]=1;out.push(['safe',t.g])}else if(t.k==='so')K.cards.push(...t.cards);
 return out.concat(settle(E,K))}
const news=t=>t&&t.k!=='maybe'&&t.k!=='agree'&&!t.old;
// play it perfectly with these cards. gives what is known at the end and how many pairs it took
function reason(E,cards,K=fresh(E),press=1){K.cards=cards.slice();settle(E,K);let steps=0;for(let go=1;go&&steps<60;){go=0;for(let i=0;i<K.cards.length&&!go;i++)for(let j=i+1;j<K.cards.length;j++){const t=test(E,K,K.cards[i],K.cards[j]);if(news(t)){apply(E,K,t);steps++;go=1;break}}
 if(press&&!E.party.fibs)for(let g=0;g<E.n;g++)if(K.fib[g]&&!K.safe[g]&&g!==E.cul)K.safe[g]=1}
 K.steps=steps;return K}
const lastOne=(E,K)=>{const L=range(E.n).filter(g=>!K.safe[g]);return L.length===1?L[0]:-1};
const known=(E,K)=>K.fib[E.cul]||lastOne(E,K)===E.cul;

/* ---- making an evening ---- */
function attempt(ev,r,hard){const party=PARTIES[ev.p],E={ev:ev.i,p:ev.p,party,n:ev.g,k:ev.k,R:ev.r,slots:party.twice?2:1,food:ev.food,title:ev.n},n=E.n;
 // places: always in their order, always with the cake
 let rs=mix(r,range(5).filter(i=>i!==party.cake)).slice(0,E.R-1);if(ev.i===0)rs=[2];rs=rs.concat(party.cake).sort((a,b)=>a-b);E.rooms=rs.map(i=>party.rooms[i]);E.cr=rs.indexOf(party.cake);
 if(party.twins){const pairs=mix(r,[[18,19],[20,21],[22,23]]);E.g=n===4?pairs.slice(0,2).flat():n===5?pairs.slice(0,2).flat().concat(6):pairs.flat()}else E.g=ev.i===0?mix(r,[1,2,3]):mix(r,party.cast).slice(0,n);
 E.g=mix(r,E.g);E.has=E.g.map(g=>party.hear?[GUESTS[g].hear]:GUESTS[g].see);
 E.cul=r()*n|0;const inn=mix(r,range(n).filter(g=>g!==E.cul)),free=range(E.R).filter(q=>q!==E.cr);
 E.fibbers=party.fibs?inn.slice():[E.cul,...inn.slice(0,E.k-1)];if(!E.k)E.fibbers=[];const isF=g=>E.fibbers.includes(g);
 E.pos=range(E.slots).map(s=>range(n).map(g=>g===E.cul&&E.k?E.cr:pick(r,free)));
 if(E.slots===2)for(const g of inn.slice(-2))if(r()<.75)E.pos[r()*2|0][g]=E.cr;
 E.say=range(E.slots).map(s=>range(n).map(g=>{const p=E.pos[s][g];if(party.fibs)return E.cr;if(!isF(g))return p;return p===E.cr||g===E.cul||s===0||r()<.5?pick(r,free.filter(q=>q!==p)):p}));
 if(E.slots===2)for(const g of E.fibbers)if(E.say.every((q,s)=>q[g]===E.pos[s][g]))return null;
 const me=[],pool=[],S=range(E.slots);
 for(const s of S)for(let g=0;g<n;g++)me.push({k:'me',by:g,r:E.say[s][g],s});
 const T=party.thing,add=(w,c)=>{for(let i=0;i<w;i++)pool.push(c)};
 for(const s of S){const p=E.pos[s];
  for(let g=0;g<n;g++)if(p[g]!==E.cr&&T.includes('scrap'))add(1,{k:'scrap',g,r:p[g],s});
  for(const q of free){const here=range(n).filter(g=>p[g]===q);if(!here.length){if(T.includes('empty'))add(2,{k:'empty',r:q,s});else if(T.includes('count'))add(1,{k:'count',r:q,n:0,s})}else{if(T.includes('count')&&here.length>1)add(1,{k:'count',r:q,n:here.length,s});if(T.includes('photo')&&here.length>1){const[a,b]=mix(r,here);add(1,{k:'photo',g:a,h:b,r:q,s})}
   if(T.includes('lost'))for(const g of here)add(1,{k:'lost',tr:pick(r,E.has[g]),r:q,s})}}
  if(T.includes('crumb'))for(let g=0;g<n;g++)if(p[g]===E.cr)add(1,{k:'crumb',g,r:E.cr,s});
  for(let g=0;g<n;g++){const q=E.say[s][g],lie=isF(g),W=party.say;
   if(party.fibs){for(const k of W){const h=pick(r,range(n).filter(x=>x!==g));const c=k==='trait'?{k,by:g,tr:pick(r,E.has[h]),r:pick(r,free),s}:{k,by:g,g:h,r:pick(r,free),s};if(holds(E,c,E.pos,E.cul)!==lie)add(1,c)}continue}
   if(lie&&E.say[s][g]===p[g])continue;
   const here=lie?range(n).filter(h=>h!==g&&(E.say[s][h]===q)):range(n).filter(h=>h!==g&&p[h]===q),away=range(n).filter(h=>h!==g&&!here.includes(h)),claim=away.filter(h=>E.say[s][h]===q);
   for(const k of W){let c=null;if(k==='saw'&&here.length)c={k,by:g,g:pick(r,here),r:q,s};else if(k==='alone'&&!here.length)c={k,by:g,r:q,s};else if(k==='miss'&&away.length)c={k,by:g,g:pick(r,claim.length&&r()<.8?claim:away),r:q,s};
    else if(k==='trait'&&here.length)c={k,by:g,tr:pick(r,E.has[pick(r,here)]),r:q,s};else if(k==='pass'&&away.length){const h=pick(r,away),t=lie?pick(r,range(E.R).filter(x=>x!==q)):p[h];if(t!==q)c={k,by:g,g:h,r:q,d:t>q?1:-1,s}}
    if(c&&c.k==='miss'&&groupOf(E,c).some(x=>x!==g&&(lie?E.say[s][x]:p[x])===q&&!(lie&&c.g===x)))c=null;
    if(c)add(c.k==='alone'?2:1,c)}
   if(lie&&g===E.cul&&ev.i>5&&s===0)add(1,{k:'blame',by:g,g:pick(r,inn),r:q,s})}}
 if(T.includes('bite'))add(2,{k:'bite',tr:pick(r,E.has[E.cul])});
 // everything in the pool is either true, or said by somebody who fibs
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);let cards=me.slice();
 if(ev.i===0){cards.unshift({k:'crumb',g:E.cul,r:E.cr,s:0})}else if(E.k){
  const says=Array(n).fill(0),inRoom=Array(E.R).fill(0),maxSay=2,maxRoom=3,cap=me.length+3+n+(hard|0),order=mix(r,pool);let done=false;
  for(const c of order){if(cards.length>=cap)break;if(cards.some(q=>same(q,c)))continue;if(isThing(c)){const q=c.k==='bite'?E.cr:c.r;if(c.k!=='crumb'){if(inRoom[q]>=maxRoom)continue;inRoom[q]++}}else{if(says[c.by]>=maxSay)continue;says[c.by]++}
   cards.push(c);if(cards.length<me.length+3)continue;const K=reason(E,cards);if(known(E,K)&&E.fibbers.every(g=>K.fib[g])&&suspects(E,cards).size===1){done=true;break}}
  if(!done)return null;
  // take out what is not needed, but leave everybody something to say
  const want=me.length+(ev.r<4?2:3)+(n>4?1:0);for(const c of mix(r,cards.filter(c=>c.k!=='me'))){if(cards.length<=want)break;const less=cards.filter(q=>q!==c);const K=reason(E,less);if(known(E,K)&&E.fibbers.every(g=>K.fib[g])&&suspects(E,less).size===1)cards=less}
  const K=reason(E,cards);E.steps=K.steps;if(suspects(E,cards).size!==1)return null;if(E.steps<(ev.i<2?1:ev.i<4?2:3))return null;
  if(ev.i>1&&cards.some(c=>c.k==='crumb'&&c.g===E.cul)&&!party.twice)return null}
 E.cards=cards;hide(E,r);return E}
// where each card is found: said by a guest, on a guest, on the cake or behind one of the four things in its room
function hide(E,r){const used=E.rooms.map(()=>mix(r,[0,1,2,3]));E.cards.forEach((c,i)=>{c.i=i;if(!isThing(c))return;if(c.k==='crumb')c.on=c.g;else if(c.k==='bite'){c.at=E.cr;c.spot=4}else{c.at=c.r;c.spot=used[c.r].pop();if(c.spot===undefined)c.spot=3}});
 const free=[];E.rooms.forEach((q,i)=>{for(const s of used[i])free.push([i,s])});E.gift=pick(r,free)||null}
// a set of cards that is just enough. with few looks there is one look less than there are things to find, unless every one is needed
function enough(E){let L=E.cards.slice();for(const c of E.cards){const T=L.filter(q=>q!==c);if(suspects(E,T).size===1&&known(E,reason(E,T)))L=T}return L.length}
function make(i,seed,dare){const ev=i<EVENINGS.length?EVENINGS[i]:i;for(let t=0;t<900;t++){const r=rng(seed*7919+t*104729+ev.i*131),E=attempt(ev,r,t>300?3:0);if(E){E.seed=seed;E.tries=t;if(dare)E.looks=E.cards.length-(enough(E)<E.cards.length?1:0);return E}}throw new Error('no evening '+ev.i+' '+seed)}
// after the ending: any party, new every time, slowly larger
function another(p,level){const q=PARTIES[p],g=Math.min(q.twins?6:q.twice?5:6,4+(level>>1)),k=q.fibs?g-1:Math.min(g>5?3:2,1+(level>0));return{i:100+p,p,n:'Evening '+(level+1),food:['cake','jelly','carrot','ginger','trifle','pie','hat','swan','buns','cheese','tuba'][(level*7+p)%11],g,k:q.twice?Math.min(2,k):k,r:Math.min(5,4+(level>2))}}
/* END SIM */

/* ---------- torn paper: everything on the screen is cut from these sheets ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
let G,IR=rng(7);const j=a=>(IR()-.5)*2*a,RIM='#fdf9ef',INK='#2b2320',SHADE='rgba(43,28,22,.27)';
const seed=n=>{IR=rng(n)};
const TILE={};// a sheet of paper, 160 across, drawn at twice the size
function sheet(name,bg,f){TILE[name]=()=>{const c=mk(320,320),g=c.getContext('2d'),r=rng(name.length*31+name.charCodeAt(0));g.scale(2,2);g.fillStyle=bg;g.fillRect(0,0,160,160);f(g,r);
 // fibres and a little age
 for(let i=0;i<260;i++){g.fillStyle=r()<.5?'rgba(60,40,20,.055)':'rgba(255,255,255,.1)';g.fillRect(r()*160,r()*160,1+r()*3,.6+r()*.8)}return c}}
const PAT={};const paint=(g,p)=>{if(!TILE[p])return p;let c=PAT[p];if(!c){c=TILE[p]();PAT[p]=c}const q=g.createPattern(c,'repeat');q.setTransform(new DOMMatrix([.5,0,0,.5,0,0]));return q};
const lines=(g,c,w,f)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();f(g);g.stroke()},dots=(g,c,a)=>{g.fillStyle=c;for(const[x,y,r]of a){g.beginPath();g.arc(x,y,r,0,7);g.fill()}};
const words=(g,r,x,y,w,h,c,s=4.6)=>{g.fillStyle=c;for(let q=y;q<y+h;q+=s)for(let p=x;p<x+w-3;){const l=Math.min(3+r()*13,x+w-p);g.fillRect(p,q,l,s*.36);if(r()<.4)g.fillRect(p+r()*l,q-s*.16,s*.18,s*.5);p+=l+2}};
sheet('news','#e9e0c9',(g,r)=>{g.fillStyle='#3a332c';g.font='900 19px Georgia,serif';g.fillText('CAKE GONE',4,20);g.fillText('MOON FINE',44,104);words(g,r,4,29,46,60,'#6d6457');words(g,r,56,29,46,34,'#6d6457');words(g,r,108,29,48,60,'#6d6457');g.fillStyle='#a89d88';g.fillRect(57,64,44,25);dots(g,'#5e554a',[[72,76,7],[86,80,5]]);words(g,r,4,113,46,46,'#6d6457');words(g,r,56,113,46,46,'#6d6457');words(g,r,108,113,48,46,'#6d6457')});
sheet('tartan','#9c3a32',g=>{for(let i=0;i<4;i++){g.fillStyle='rgba(24,54,46,.62)';g.fillRect(i*40+4,0,15,160);g.fillRect(0,i*40+4,160,15);g.fillStyle='rgba(243,205,120,.75)';g.fillRect(i*40+27,0,2,160);g.fillRect(0,i*40+27,160,2);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(i*40+11,0,1.4,160);g.fillRect(0,i*40+11,160,1.4)}});
sheet('dots','#f3c33f',g=>{const a=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)a.push([x*20+(y%2)*10+5,y*20+10,5.4]);dots(g,'#fbf3df',a)});
sheet('kraft','#b98a58',(g,r)=>{for(let i=0;i<160;i+=5){g.fillStyle=i%10?'rgba(80,45,15,.13)':'rgba(255,230,190,.12)';g.fillRect(i,0,2.4,160)}g.save();g.translate(80,60);g.rotate(-.12);g.strokeStyle=g.fillStyle='rgba(150,40,30,.8)';g.lineWidth=2;g.strokeRect(-48,-17,96,30);g.font='900 19px Arial,sans-serif';g.textAlign='center';g.fillText('THIS WAY',0,5);g.restore()});
sheet('music','#f0e6cc',(g,r)=>{for(let k=0;k<4;k++){const y=k*40+8;lines(g,'#5d5144',.8,g=>{for(let i=0;i<5;i++){g.moveTo(0,y+i*5);g.lineTo(160,y+i*5)}});for(let x=8;x<160;x+=13+r()*9){const q=y+r()*20;g.fillStyle='#2f2823';g.beginPath();g.ellipse(x,q,3.4,2.5,-.4,0,7);g.fill();g.fillRect(x+2.4,q-14,1,14);if(r()<.4)g.fillRect(x+2.4,q-14,6,2.2)}}});
sheet('cross','#f6f1e4',(g,r)=>{g.fillStyle='#29231f';for(let y=0;y<10;y++)for(let x=0;x<10;x++)if((x%2&&y%2)||r()<.16)g.fillRect(x*16,y*16,16,16);lines(g,'#29231f',1,g=>{for(let i=0;i<=10;i++){g.moveTo(i*16,0);g.lineTo(i*16,160);g.moveTo(0,i*16);g.lineTo(160,i*16)}});g.fillStyle='#8c3a30';g.font='6px Arial';for(let i=0;i<14;i++)g.fillText(i+1,(r()*10|0)*16+1.5,(r()*5|0)*32+6)});
const blossom=(g,x,y,s,c,m)=>{g.fillStyle=c;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+Math.cos(i*1.257)*s*.62,y+Math.sin(i*1.257)*s*.62,s*.5,s*.42,i*1.257,0,7);g.fill()}dots(g,m,[[x,y,s*.3]])},leafy=(g,x,y,s,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.5,-s*.45,s,0);g.quadraticCurveTo(s*.5,s*.45,0,0);g.fill();g.restore()};
sheet('floral','#3f6f63',(g,r)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const a=x*40+(y%2)*20+8,b=y*40+20;leafy(g,a,b,18,.6,'#8fb08a');leafy(g,a,b,18,2.7,'#8fb08a');leafy(g,a,b,15,-1.4,'#6f9a80');blossom(g,a,b,11,(x+y)%2?'#f2a79a':'#f7dfb4','#c9523f')}});
sheet('seamap','#a9cdd0',(g,r)=>{lines(g,'rgba(40,90,105,.35)',.8,g=>{for(let i=0;i<5;i++){g.moveTo(i*40,0);g.lineTo(i*40,160);g.moveTo(0,i*40);g.lineTo(160,i*40)}});g.fillStyle='#e8d7a4';g.strokeStyle='#8a6c3c';g.lineWidth=1.2;for(const[x,y,s]of[[38,44,24],[118,112,30],[128,24,13]]){g.beginPath();for(let i=0;i<14;i++){const q=s*(.65+r()*.5),a=i*.449;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.8)}g.closePath();g.fill();g.stroke()}g.setLineDash([4,3]);lines(g,'#b0392e',1.8,g=>{g.moveTo(44,52);g.quadraticCurveTo(70,120,112,104)});g.setLineDash([]);g.fillStyle='#b0392e';g.font='900 15px Georgia';g.fillText('x',110,112);g.font='italic 8px Georgia';g.fillStyle='#2d6473';g.fillText('here be ducks',62,28)});
sheet('stars','#26335a',(g,r)=>{const p=[];for(let i=0;i<26;i++)p.push([r()*160,r()*160,.8+r()*2]);lines(g,'rgba(230,214,150,.5)',.9,g=>{for(let i=0;i<20;i+=1){if(i%5===4)continue;g.moveTo(p[i][0],p[i][1]);g.lineTo(p[i+1][0],p[i+1][1])}});dots(g,'#f6e6a6',p);lines(g,'rgba(230,214,150,.35)',.8,g=>{g.arc(80,80,54,0,7);g.moveTo(152,80);g.arc(80,80,72,0,7)})});
sheet('ticket','#e98f5a',(g,r)=>{for(let y=0;y<4;y++)for(let x=0;x<2;x++){const a=x*80+(y%2)*40,b=y*40;for(const q of[a,a-160]){g.fillStyle=(x+y)%2?'#f7e3b8':'#f3b98a';g.fillRect(q+2,b+2,76,36);g.strokeStyle='#8d3b25';g.lineWidth=1;g.strokeRect(q+6,b+6,68,28);g.fillStyle='#8d3b25';g.font='900 11px Georgia';g.fillText('ADMIT 1',q+14,b+20);g.font='7px Arial';g.fillText('No '+(1000+(r()*8999|0)),q+20,b+30)}}});
sheet('gingham','#fbf4e6',g=>{g.fillStyle='rgba(205,60,60,.5)';for(let i=0;i<8;i++){g.fillRect(i*20,0,10,160);g.fillRect(0,i*20,160,10)}});
sheet('graph','#e7f0e2',(g,r)=>{lines(g,'rgba(70,140,110,.5)',.6,g=>{for(let i=0;i<=20;i++){g.moveTo(i*8,0);g.lineTo(i*8,160);g.moveTo(0,i*8);g.lineTo(160,i*8)}});lines(g,'rgba(50,120,90,.6)',1.2,g=>{for(let i=0;i<=4;i++){g.moveTo(i*40,0);g.lineTo(i*40,160);g.moveTo(0,i*40);g.lineTo(160,i*40)}});lines(g,'#c4452f',2.2,g=>{g.moveTo(0,120);for(let i=1;i<=10;i++)g.lineTo(i*16,120-Math.sin(i*1.1)*28-i*3+(i>9?30:0))})});
sheet('marble','#7a4a6b',(g,r)=>{for(let k=0;k<26;k++){const c=['#e9d3c0','#c97b8a','#4d2f4f','#d9a86a'][k%4];lines(g,c,1+r()*3.4,g=>{const y=k*6.2;g.moveTo(0,y);for(let x=0;x<=160;x+=10)g.lineTo(x,y+Math.sin(x*.0785+Math.floor(k/3))*9+Math.sin(x*.157)*4)})}});
sheet('receipt','#faf7f0',(g,r)=>{g.fillStyle='#4a4644';g.font='700 8px Courier New,monospace';const T=['SHRIMP','NAPKIN','CHAIR?','SHRIMP','SMALL HAT','SHRIMP','SPOON','REGRET','SHRIMP','STRING'];for(let y=0;y<16;y++)for(let x=0;x<2;x++){g.fillText(T[(y*3+x*5)%10],x*80+4,y*10+8);g.fillText((1+(r()*8|0))+'.'+(10+(r()*89|0)),x*80+54,y*10+8)}});
sheet('pattern','#e6cfa0',(g,r)=>{g.setLineDash([6,4]);lines(g,'#7b5b34',1.3,g=>{for(let i=0;i<3;i++){g.moveTo(0,20+i*54);g.bezierCurveTo(50,-10+i*54,100,70+i*54,160,20+i*54)}});g.setLineDash([]);lines(g,'#3f6d86',1,g=>{for(let i=0;i<4;i++){g.moveTo(20+i*40,0);g.lineTo(i*40,160)}});g.fillStyle='#7b5b34';g.font='700 8px Arial';g.fillText('CUT HERE',60,40);g.fillText('SLEEVE (LEFT)',22,96);g.fillText('OR HERE',92,146)});
sheet('blue','#2f5f97',(g,r)=>{lines(g,'rgba(220,235,250,.25)',.6,g=>{for(let i=0;i<=16;i++){g.moveTo(i*10,0);g.lineTo(i*10,160);g.moveTo(0,i*10);g.lineTo(160,i*10)}});lines(g,'rgba(235,244,252,.85)',1.4,g=>{for(const[x,y]of[[10,18],[86,92]]){g.rect(x,y+18,56,34);g.rect(x-4,y+4,14,48);g.rect(x+46,y+4,14,48);g.moveTo(x-4,y+4);g.lineTo(x+3,y-8);g.lineTo(x+10,y+4);g.moveTo(x+46,y+4);g.lineTo(x+53,y-8);g.lineTo(x+60,y+4);g.moveTo(x+36,y+52);g.arc(x+28,y+52,8,0,3.14,true)}})});
sheet('airmail','#f7f0e0',(g,r)=>{for(let k=0;k<4;k++)for(let i=0;i<9;i++){g.fillStyle=i%2?'#c9463d':'#3d65a5';g.beginPath();const x=i*20-10,y=k*40;g.moveTo(x,y);g.lineTo(x+11,y);g.lineTo(x+5,y+9);g.lineTo(x-6,y+9);g.fill()}g.fillStyle='#7d6f60';g.font='italic 10px Georgia';g.fillText('Dear party,',14,28);g.fillText('wish I was here',70,68);g.fillText('p.s. I am',20,108);g.fillText('love, me',92,148)});
sheet('foil','#d9b25a',(g,r)=>{for(let i=0;i<46;i++){const x=r()*160,y=r()*160;for(const a of[0,-160])for(const b of[0,-160]){g.fillStyle=['rgba(255,244,190,.42)','rgba(130,85,20,.24)','rgba(255,255,255,.3)'][i%3];g.beginPath();g.moveTo(x+a,y+b);g.lineTo(x+a+18+i%23,y+b+8);g.lineTo(x+a+9,y+b+16+i%19);g.fill()}}});
sheet('stripe','#f4e9d2',g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#d8604a':'#4f8f8b';g.fillRect(i*20,0,11,160)}});
sheet('lilac','#b79bd0',(g,r)=>{for(let y=0;y<5;y++)for(let x=0;x<5;x++)blossom(g,x*32+(y%2)*16+8,y*32+16,8,'#f4eaf6','#8260a8')});
sheet('leaf','#dfe3b4',(g,r)=>{for(let y=0;y<5;y++)for(let x=0;x<5;x++){leafy(g,x*32+6,y*32+(x%2)*16+8,24,.7+(x%2)*.8,(x+y)%2?'#5c8a4c':'#87a94e')}});
// quieter sheets for walls and floors
const stripeW=(n,a,b)=>sheet(n,a,g=>{g.fillStyle=b;for(let i=0;i<5;i++)g.fillRect(i*32,0,16,160)}),motif=(n,a,f)=>sheet(n,a,(g,r)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++)f(g,x*40+(y%2)*20+10,y*40+20,r)});
const damask=(g,x,y,c)=>{leafy(g,x,y+13,26,-1.57,c);leafy(g,x,y+8,15,-.5,c);leafy(g,x,y+8,15,-2.64,c);dots(g,c,[[x,y+15,2.6],[x-20,y-6,1.7]])};
stripeW('w_rose','#e6b9a6','#dfaa97');motif('w_teal','#9dbfb2',(g,x,y)=>damask(g,x,y,'#86ac9f'));motif('w_plum','#8c6a80',(g,x,y)=>damask(g,x,y,'#7a586f'));stripeW('w_mint','#cfdcbc','#c2d1ac');motif('w_sun','#ecd08f',(g,x,y)=>blossom(g,x,y,8,'#e2bd6d','#d3a552'));
motif('w_night','#34466b',(g,x,y)=>dots(g,'#5c7099',[[x,y,1.8],[x+16,y-9,1.1],[x-9,y+14,1.3]]));motif('w_red','#a8483f',(g,x,y)=>damask(g,x,y,'#953a33'));motif('w_green','#5d7f62',(g,x,y)=>damask(g,x,y,'#4f7055'));stripeW('w_sky','#bcd3dd','#aec8d4');motif('w_brown','#a17a58',(g,x,y)=>dots(g,'#8d6848',[[x,y,3],[x+20,y,1.6]]));
sheet('w_tile','#dfe9e4',g=>{lines(g,'#b4c9c1',1.6,g=>{for(let i=0;i<=8;i++){g.moveTo(i*20,0);g.lineTo(i*20,160);g.moveTo(0,i*20);g.lineTo(160,i*20)}})});sheet('w_brick','#9c5e4b',g=>{lines(g,'#c49a82',1.8,g=>{for(let y=0;y<10;y++){g.moveTo(0,y*16);g.lineTo(160,y*16);for(let x=0;x<5;x++){g.moveTo(x*32+(y%2)*16,y*16);g.lineTo(x*32+(y%2)*16,y*16+16)}}})});
sheet('f_wood','#b98d5f',(g,r)=>{for(let y=0;y<8;y++){g.fillStyle=y%2?'rgba(90,50,20,.1)':'rgba(255,230,190,.1)';g.fillRect(0,y*20,160,20);g.fillStyle='rgba(80,45,20,.4)';g.fillRect(0,y*20,160,1.2);g.fillRect((y*57)%160,y*20,1.2,20);lines(g,'rgba(80,45,20,.16)',.8,g=>{for(let k=0;k<3;k++){const q=y*20+5+k*5;g.moveTo(0,q);g.quadraticCurveTo(80,q+3-r()*6,160,q)}})}});
sheet('f_dark','#6d4a3a',g=>{for(let y=0;y<8;y++){g.fillStyle=y%2?'rgba(0,0,0,.1)':'rgba(255,220,180,.06)';g.fillRect(0,y*20,160,20);g.fillStyle='rgba(30,12,8,.5)';g.fillRect(0,y*20,160,1.2);g.fillRect((y*57)%160,y*20,1.2,20)}});
sheet('f_check','#efe6d2',g=>{g.fillStyle='#55504c';for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)g.fillRect(x*40,y*40,40,40)});sheet('f_grass','#7fa05a',(g,r)=>{for(let i=0;i<240;i++)leafy(g,r()*160,r()*160,8,-1.57+(r()-.5),r()<.5?'#95b46c':'#6b8d4b')});sheet('f_stone','#a49c90',(g,r)=>{for(let y=0;y<5;y++)for(let x=0;x<4;x++){g.fillStyle=(x*3+y)%4<2?'#b1a99c':'#989083';g.fillRect(x*40+(y%2)*20-19,y*32+1,38,30);if(x===3)g.fillRect((y%2)*20-19,y*32+1,38,30)}});
sheet('f_carpet','#8e3b3b',(g,r)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.save();g.translate(x*40+20,y*40+20);g.rotate(.785);g.fillStyle='#a8524a';g.fillRect(-10,-10,20,20);g.fillStyle='#dba75e';g.fillRect(-3,-3,6,6);g.restore()}});sheet('f_water','#6fa3b0',g=>{lines(g,'rgba(255,255,255,.4)',1.6,g=>{for(let y=0;y<10;y++)for(let x=0;x<4;x++){const a=x*40+(y%2)*20,b=y*16+8;g.moveTo(a,b);g.quadraticCurveTo(a+9,b-5,a+18,b)}})});

/* ---- tearing ---- */
// a rough outline from a path of points (x,y,x,y…)
function rough(p,step=3.4){const o=[],n=p.length/2;for(let i=0;i<n;i++){const ax=p[i*2],ay=p[i*2+1],k=(i+1)%n,bx=p[k*2],by=p[k*2+1],L=Math.hypot(bx-ax,by-ay),m=Math.max(1,Math.round(L/step));for(let q=0;q<m;q++)o.push([ax+(bx-ax)*q/m,ay+(by-ay)*q/m])}return o}
function edge(o,amp){// moved in and out like a torn edge: slow bends and quick teeth
 const n=o.length;let a=j(1),b=j(1);const w=[];for(let i=0;i<n;i++){if(i%5===0)b=j(1);a+=(b-a)*.35;w.push(a*.65+j(.5))}return o.map((p,i)=>{const q=o[(i+1)%n],r=o[(i+n-1)%n],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1;const k=typeof amp==='function'?amp(-dy/l,dx/l,w[i]):w[i]*amp;return[p[0]+dy/l*k,p[1]-dx/l*k]})}
const trace=o=>{G.beginPath();o.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.closePath()};
const area=o=>{let a=0;for(let i=0;i<o.length;i++){const q=o[(i+1)%o.length];a+=o[i][0]*q[1]-q[0]*o[i][1]}return a};
let RW=1,FLAT=0;// how wide the white edge is; FLAT: no shadow
// tear a shape out of a sheet: paper is a sheet's name or a colour
function tear(paper,p,o={}){let q=rough(p,o.step||3.4);if(area(q)<0)q.reverse();const am=o.a===undefined?1:o.a,inn=edge(q,.8*am),w=(o.w===undefined?1:o.w)*RW,out=edge(q,(x,y,n)=>w*(1.5+n*1.1+1.5*Math.max(0,x*.5+y*.86)));
 if(!FLAT&&!o.flat){G.fillStyle=SHADE;G.save();G.translate(1.6*w+.4,2.6*w+.6);trace(out);G.fill();G.restore()}
 if(w>0){G.fillStyle=o.rim||RIM;trace(out);G.fill()}G.fillStyle=paint(G,paper);trace(inn);if(o.rot||o.ox){G.save();G.clip();G.translate(o.ox||0,o.oy||0);G.rotate(o.rot||0);G.fillRect(-3000,-3000,6000,6000);G.restore()}else G.fill();
 if(o.lit!==0){G.save();trace(inn);G.clip();G.lineWidth=2.2;G.strokeStyle='rgba(60,30,20,.13)';G.stroke();G.restore()}if(o.in){G.save();trace(inn);G.clip();o.in();G.restore()}return inn}
const oval=(x,y,a,b=a,t=0,n)=>{n=n||Math.max(10,Math.min(40,(a+b)/2.4|0));const p=[],c=Math.cos(t),s=Math.sin(t);for(let i=0;i<n;i++){const q=i/n*6.2832,u=Math.cos(q)*a,v=Math.sin(q)*b;p.push(x+u*c-v*s,y+u*s+v*c)}return p};
const T=(paper,...p)=>tear(paper,p),O=(paper,x,y,a,b,t)=>tear(paper,oval(x,y,a,b,t)),R=(paper,x,y,w,h,o)=>tear(paper,[x,y,x+w,y,x+w,y+h,x,y+h],o);
// a soft bend through points
const bend=(p,n=6)=>{const o=[],k=p.length/2,X=i=>p[(i+k)%k*2],Y=i=>p[(i+k)%k*2+1];for(let i=0;i<k;i++)for(let t=0;t<n;t++){const u=t/n,f=(a,b,c,d)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);o.push(f(X(i-1),X(i),X(i+1),X(i+2)),f(Y(i-1),Y(i),Y(i+1),Y(i+2)))}return o};
const S=(paper,...p)=>tear(paper,bend(p)),strip=(paper,x1,y1,x2,y2,w,o)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,a=-dy/l*w/2,b=dx/l*w/2;return tear(paper,[x1+a,y1+b,x2+a,y2+b,x2-a,y2-b,x1-a,y1-b],o)};
const ink=(w,f,c=INK)=>{G.strokeStyle=c;G.lineWidth=w;G.lineCap=G.lineJoin='round';G.beginPath();f(G);G.stroke()},ball=(c,x,y,a,b=a,t=0)=>{G.fillStyle=c;G.beginPath();G.ellipse(x,y,a,b,t,0,7);G.fill()};
// bake a drawing once.  gives {c,w,h}
let D=1;const bake=(w,h,f,z=D)=>{const c=mk(w*z,h*z),g=c.getContext('2d'),o=G;g.scale(z,z);G=g;f(g);G=o;return{c,w,h}};
const put=(g,b,x,y,w=b.w,h=b.h)=>g.drawImage(b.c,x,y,w,h);

/* ---------- the guests: paper puppets ---------- */
// body: shape, width, height; head: width, height; skin card; hair [kind, paper]; legs
const LOOK=[
{b:'bell',w:74,h:66,H:[27,25],sk:'#eab99a',hair:['bun','#b9b3ab'],leg:16,nose:'#d98f74'},
{b:'barrel',w:80,h:80,H:[25,27],sk:'#d99a78',hair:['side','#8c8078'],leg:20,nose:'#b8583f'},
{b:'bell',w:62,h:62,H:[26,24],sk:'#f3cdb0',hair:['puffs','#6b3f2c'],leg:18,nose:'#e59c86'},
{b:'box',w:92,h:104,H:[25,23],sk:'#c98d63',hair:['fringe','#4a332a'],leg:26,nose:'#a76a44'},
{b:'gown',w:86,h:98,H:[25,29],sk:'#a8694a',hair:['swirl','#2e2430'],leg:8,nose:'#8c5036'},
{b:'thin',w:44,h:108,H:[19,30],sk:'#ecd2b4',hair:['fringe','#8d8a86'],leg:34,nose:'#d3a07c'},
{b:'bell',w:84,h:58,H:[28,25],sk:'#c58a66',hair:['curls','#e9e4dc'],leg:14,nose:'#a4664a'},
{b:'barrel',w:72,h:70,H:[26,24],sk:'#e2a27e',hair:['side','#d8d2c6'],leg:18,nose:'#c65f45'},
{b:'gown',w:70,h:92,H:[24,28],sk:'#8a573e',hair:['long','#231d2b'],leg:10,nose:'#6f4230'},
{b:'thin',w:52,h:96,H:[22,26],sk:'#f0c3a0',hair:['fringe','#c2703a'],leg:30,nose:'#dc8f6e'},
{b:'bell',w:58,h:72,H:[24,24],sk:'#deab84',hair:['bob','#d9a441'],leg:24,nose:'#c98562'},
{b:'thin',w:50,h:86,H:[25,29],sk:'#b87c58',hair:['wild','#dcd7cf'],leg:26,nose:'#985f40'},
{b:'gown',w:92,h:90,H:[23,28],sk:'#f3d9c4',hair:['bob','#5b2f3a'],leg:8,nose:'#e2a890'},
{b:'box',w:62,h:72,H:[24,24],sk:'#e5b08c',hair:['bald','#5a4638'],leg:26,nose:'#cf7f5c'},
{b:'gown',w:64,h:88,H:[22,27],sk:'#754832',hair:['puffs','#251c1a'],leg:14,nose:'#5e3827'},
{b:'barrel',w:88,h:84,H:[27,25],sk:'#efc2a4',hair:['side','#a98d6b'],leg:16,nose:'#d9644c'},
{b:'bell',w:60,h:78,H:[24,25],sk:'#f2c9a8',hair:['bun','#b5532e'],leg:26,nose:'#de9474'},
{b:'barrel',w:84,h:76,H:[25,24],sk:'#94603f',hair:['bald','#2c211c'],leg:20,nose:'#774a2f'},
{b:'thin',w:54,h:78,H:[26,24],sk:'#eebb98',hair:['fringe','#7a4a26'],leg:26,nose:'#d88d6d'},0,
{b:'bell',w:66,h:70,H:[26,26],sk:'#d9a27c',hair:['long','#4b2b3c'],leg:20,nose:'#bd7d59'},0,
{b:'box',w:58,h:70,H:[25,25],sk:'#a56f4c',hair:['curls','#5f7a45'],leg:24,nose:'#87553a'},0];
for(const i of[19,21,23])LOOK[i]=LOOK[i-1];
const HATS={3:'cap',5:'top',7:'sea',9:'peak',12:'wide',15:'crown',17:'chef'};
const SOFT='#3a2c28';
function bodyShape(L){const w=L.w/2,h=L.h;return{bell:bend([-w*.34,-h,w*.34,-h,w*.62,-h*.5,w,-2,0,3,-w,-2,-w*.62,-h*.5],4),barrel:bend([-w*.5,-h,w*.5,-h,w,-h*.55,w*.86,-h*.12,w*.4,0,-w*.4,0,-w*.86,-h*.12,-w,-h*.55],4),box:[-w*.8,-h,w*.8,-h,w,-h*.5,w*.92,0,-w*.92,0,-w,-h*.5],
 thin:[-w*.7,-h,w*.7,-h,w,-h*.3,w*.9,0,-w*.9,0,-w,-h*.3],gown:bend([-w*.36,-h,w*.36,-h,w*.3,-h*.62,w*.72,-h*.25,w,0,0,4,-w,0,-w*.72,-h*.25,-w*.3,-h*.62],4)}[L.b]}
const spr=new Map(),memo=(k,f)=>{let v=spr.get(k);if(!v){v=f();spr.set(k,v)}return v};
// every guest is baked in pieces: body, head, arm, leg. ZG: how much finer than a world unit
const PZ=()=>Math.min(3.2,D*1.7);
function pieces(id){return memo('g'+id,()=>{const L=LOOK[id],U=GUESTS[id],z=PZ(),[a,b]=L.H,P={};RW=.8;
 P.body=bake(L.w+24,L.h+22,()=>{seed(id*9+1);G.translate(L.w/2+12,L.h+12);tear(U.paper,bodyShape(L),{ox:-30-id*7,oy:-L.h-id*5,rot:(id%5-2)*.06});
  if(L.b==='box'||L.b==='barrel'||L.b==='thin'){const h=L.h,w=Math.min(15,L.w*.18);T('#f7f0e2',-w,-h+1,w,-h+1,0,-h+w*2.1);for(let i=0;i<3;i++)O('#3a2f2b',0,-h+w*2.7+i*13,2.4,2.4)}else{for(let i=-2;i<3;i++)O(id%2?'#f7f0e2':'#f3dfc0',i*L.w*.075,-L.h+3+(2-Math.abs(i))*2.6,L.w*.062,4.4)}
  if(U.twin>=0){const c=id%2?'#2f6f8f':'#c23b3b';for(const s of[-1,1])T(c,0,-L.h+9,s*13,-L.h+1,s*12,-L.h+18);O(c,0,-L.h+9,3.6,3.6)}});
 P.arm=bake(20,64,()=>{seed(id*9+2);G.translate(10,8);strip(U.paper,0,0,0,40,11);O(L.sk,0,45,6.4,6.6)});
 P.leg=bake(24,L.leg+20,()=>{seed(id*9+3);G.translate(10,4);if(L.leg>10)strip(id%3?'#4a4350':'#5b4335',0,0,0,L.leg+2,7.5);S('#2f2724',-4.5,L.leg-1,4,L.leg-2,10.5,L.leg+5,8,L.leg+8,-5,L.leg+8)});
 P.hw=a*2+64;P.hh=b*2+72;P.hx=a+32;P.hy=b*2+54;// where the neck is
 P.head=bake(P.hw,P.hh,()=>{G.translate(P.hx,P.hy);G.translate(0,-b);headDraw(id)});
 P.top=L.leg+L.h;RW=1;return P})}
function headDraw(id,o={}){const L=LOOK[id],U=GUESTS[id],[a,b]=L.H,[hk,hp]=L.hair,see=U.see;seed(id*9+4);
 if(hk==='long')tear(hp,bend([-a-5,-b*.5,0,-b-7,a+5,-b*.5,a+9,b*1.05,a-3,b*1.2,-a+3,b*1.2,-a-9,b*1.05],4));if(hk==='wild')for(let i=0;i<9;i++){const q=Math.PI+i/8*3.14;O(hp,Math.cos(q)*(a+3),Math.sin(q)*(b+1)-2,9,8)}if(hk==='curls')for(let i=0;i<9;i++){const q=2.7+i/8*4.05;O(hp,Math.cos(q)*(a+1),Math.sin(q)*(b+1),8.6,8.2)}
 if(hk==='bun'){O(hp,0,-b-9,11,10);tear(hp,oval(0,-3,a+4,b+2))}if(hk==='bob')tear(hp,bend([-a-4,-b*.4,0,-b-6,a+4,-b*.4,a+8,b*.62,a-4,b*.7,-a+4,b*.7,-a-8,b*.62],4));if(hk==='puffs')for(const s of[-1,1])O(hp,s*(a+4),-b*.62,12,12);if(hk==='swirl'){S(hp,-a,-b*.5,-a*.4,-b-16,a*.7,-b-24,a+6,-b-6,a,-b*.3);O(hp,a*.5,-b-20,9,8)}
 for(const s of[-1,1])O(L.sk,s*(a-.5),2,5,6);
 tear(L.sk,bend([-a*.72,-b*.78,0,-b,a*.72,-b*.78,a,0,a*.68,b*.76,0,b,-a*.68,b*.76,-a,0],5));
 G.globalAlpha=.5;ball('#e2745e',-a*.58,b*.34,a*.21,a*.15);ball('#e2745e',a*.58,b*.34,a*.21,a*.15);G.globalAlpha=1;
 if(hk==='fringe'||hk==='bun'||hk==='bob'||hk==='long'||hk==='curls'||hk==='puffs'){const k=hk==='fringe'?.3:.42;tear(hp,[-a-1,-b*k,-a*.7,-b*.88,0,-b-3.5,a*.7,-b*.88,a+1,-b*k,a*.5,-b*.6,a*.1,-b*.42,-a*.45,-b*.62],{w:.7})}if(hk==='swirl')tear(hp,[-a-1,-b*.2,-a*.7,-b*.9,0,-b-3,a*.7,-b*.9,a+1,-b*.3,a*.2,-b*.62],{w:.7});if(hk==='side')for(const s of[-1,1])S(hp,s*(a-3),-b*.4,s*(a+6),-b*.2,s*(a+5),b*.3,s*(a-1),b*.25);if(hk==='bald'){ink(1.8,g=>{for(let i=-1;i<2;i++){g.moveTo(i*4,-b+1);g.quadraticCurveTo(i*7+3,-b-8,i*9,-b-5)}},hp)}
 const hat=HATS[id],q=-b*.62;
 if(hat==='cap'){S('#5b6b4a',-a-3,q+3,-a*.8,q-12,0,q-19,a*.8,q-12,a+3,q+3);S('#48573a',a*.1,q+1,a+15,q+3,a+14,q+8,0,q+8)}if(hat==='top'){R('#33303c',-a*.82,q-31,a*1.64,33);R('#b3423a',-a*.84,q-7,a*1.68,7,{w:.5});S('#33303c',-a-9,q,0,q-3,a+9,q,a+8,q+6,0,q+7,-a-8,q+6)}if(hat==='sea'){S('#f6f1e6',-a-5,q-8,0,q-23,a+5,q-8,a,q+2,-a,q+2);R('#27406b',-a-1,q-4,a*2+2,9);O('#e2b64d',0,q-1,4,4)}
 if(hat==='peak'){R('#3f5a4d',-a-1,q-17,a*2+2,18);S('#2a3d34',-a-4,q-2,a+4,q-2,a+7,q+6,-a-7,q+6);R('#e2b64d',-9,q-13,18,8,{w:.5})}if(hat==='wide'){S('#3c2b45',-a-26,q+3,0,q-6,a+26,q+3,0,q+11);S('#3c2b45',-a*.8,q-1,-a*.6,q-18,a*.6,q-18,a*.8,q-1);S('#d9775f',a*.2,q-6,a*.9,q-34,a*1.7,q-30,a*1.1,q-6);O('#f0cf85',a*.4,q-5,5,5)}
 if(hat==='crown')T('#e0b040',-a*.85,q+4,-a*.95,q-21,-a*.45,q-9,0,q-26,a*.45,q-9,a*.95,q-21,a*.85,q+4);if(hat==='chef'){for(const x of[-13,13,0])O('#fbf8f0',x,q-(x?18:25),14,13);R('#fbf8f0',-a*.8,q-15,a*1.6,19)}
 if(see.includes('flower')){const x=-a*.8,y=-b*.72;for(let i=0;i<5;i++)O(id===2?'#df5b67':id===8?'#f4e3a0':id===10?'#5a8fc0':id===14?'#e98a4a':'#f3f0e4',x+Math.cos(i*1.257)*7,y+Math.sin(i*1.257)*7,5.6,5);O(id===16?'#e2b64d':'#fbf6e6',x,y,3.6,3.6)}
 if(see.includes('beads'))for(let i=0;i<8;i++){const t=.35+i/7*2.44;O(id===8?'#e3c35c':id>19?'#f6efe0':id===12?'#e7e2ee':'#c94b3f',Math.cos(t)*a*.86,b*.62+Math.sin(t)*b*.62,3.9,3.9)}
 T(L.nose,-4.6,b*.3,.5,-b*.1,5,b*.28);
 if(see.includes('tache')){const c=[,'#5a463c',,,,,,'#efe9dd',,,,'#cfc9c0',,'#33261f',,'#8f6236',,'#1f1815','#6e431f','#6e431f'][id]||'#4a372e';for(const s of[-1,1])S(c,0,b*.36,s*a*.4,b*.3,s*a*.82,b*(id===7||id===15?.12:.52),s*a*.42,b*.58,0,b*.5)}}
/* mouth: shut, smile, o, open (cake!), sad, grin, chew.  eyes: look [-1..1], wide, shut, angry */
function face(g,id,f){const[a,b]=LOOK[id].H,see=GUESTS[id].see,o=G;G=g;const ex=a*.4,ey=-b*.12,er=a*.24*(f.wide?1.25:1),sh=f.blink||f.shut;
 for(const s of[-1,1]){if(sh){ink(2,g=>{g.moveTo(s*ex-er*.8,ey+1);g.quadraticCurveTo(s*ex,ey+(f.shut>1?-er*.8:er*.8),s*ex+er*.8,ey+1)})}else{ball('rgba(43,28,22,.25)',s*ex+.7,ey+1.4,er+1.4,er*1.12+1.4);ball('#fffdf6',s*ex,ey,er+.6,er*1.12+.6);const lx=(f.lx||0)*er*.42,ly=(f.ly||0)*er*.42;ball('#241c1a',s*ex+lx,ey+ly,er*(f.wide?.36:.5));ball('#fff',s*ex+lx-er*.16,ey+ly-er*.18,er*.15);if(f.angry||f.worry){ink(2.6,g=>{const k=f.angry?1:-1;g.moveTo(s*(ex-er),ey-er*(1.35-.35*k));g.lineTo(s*(ex+er),ey-er*(1.35+.35*k))},SOFT)}}}
 if(see.includes('glasses')){ink(2.3,g=>{for(const s of[-1,1]){g.moveTo(s*ex+er+3.4,ey);g.arc(s*ex,ey,er+3.4,0,6.3)}g.moveTo(-ex+er+3.4,ey-1);g.quadraticCurveTo(0,ey-4,ex-er-3.4,ey-1)},id===6?'#c08a2e':id>21?'#8a3b2c':'#2f2a33');G.globalAlpha=.16;for(const s of[-1,1])ball('#bfe3f0',s*ex,ey,er+2);G.globalAlpha=1}
 const my=b*(see.includes('tache')?.68:.56),m=f.mouth||'shut',w=a*.3;
 if(m==='shut')ink(2.2,g=>{g.moveTo(-w*.8,my);g.lineTo(w*.8,my-.6)});if(m==='smile')ink(2.3,g=>{g.moveTo(-w,my-2);g.quadraticCurveTo(0,my+w*.8,w,my-2)});if(m==='sad')ink(2.3,g=>{g.moveTo(-w,my+3);g.quadraticCurveTo(0,my-w*.6,w,my+3)});
 if(m==='o'){ball('#5c211d',0,my+1,w*.5,w*.62)}if(m==='talk'){ball('#5c211d',0,my+1,w*.8,w*(.15+.5*Math.abs(Math.sin((f.t||0)*13))))}if(m==='chew'){const k=Math.sin((f.t||0)*14);ink(2.3,g=>{g.moveTo(-w,my+k);g.quadraticCurveTo(0,my+3-k*2,w,my-k)});ball(LOOK[id].sk,a*.66,b*.42,a*.25+k,a*.22)}
 if(m==='grin'){G.fillStyle='#5c211d';G.beginPath();G.moveTo(-w*1.3,my-3);G.quadraticCurveTo(0,my+w*1.7,w*1.3,my-3);G.fill();G.fillStyle='#fffdf6';G.fillRect(-w*.95,my-2.6,w*1.9,3.2)}
 if(m==='open'){ball('#5c211d',0,my+3,w*1.25,w*1.5);ball('#f6b7b0',0,my+6,w*1,w*1);ball('#fff6e8',-w*.4,my+1,w*.45,w*.35);ball('#cf3b3b',w*.4,my+2,w*.26)}G=o}
const MASKS=['#c23b4a','#2f7f86','#e2b04a','#7c5aa8','#e98a4a','#4f8f5b','#3c4f86'];
// draw a guest standing at x,y (feet). p: {s:size, t:clock, walk, dance, dir, f:face, arm:[l,r], lean, hop, mask, crumb, blush, dim}
function guest(g,id,x,y,p){const P=pieces(id),L=LOOK[id],t=p.t||0,s=p.s||1,st=p.walk?Math.sin(t*11):0,bob=p.walk?Math.abs(Math.cos(t*11))*4:p.dance?Math.abs(Math.sin(t*5.2))*7:Math.sin(t*2.1)*.9,ln=(p.lean||0)+(p.dance?Math.sin(t*5.2)*.09:p.walk?st*.035:Math.sin(t*1.3)*.012);
 g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(43,28,22,.2)';g.beginPath();g.ellipse(3,1,L.w*.46*(1-(p.hop||0)/90),5.5,0,0,7);g.fill();g.translate(0,-(p.hop||0));
 for(const q of[-1,1]){const lx=q*Math.min(L.w*.2,14);g.save();g.translate(lx,-L.leg-5);g.rotate(p.walk?q*st*.5:p.dance&&q*Math.sin(t*5.2)>0?q*-.3:0);if((p.dir||1)<0)g.scale(-1,1);put(g,P.leg,-10,-4);g.restore()}
 g.translate(0,-L.leg-bob*.6);g.rotate(ln);const sh=-L.h+15,sx=L.b==='gown'?L.w*.2:L.b==='bell'?L.w*.24:L.w*.42;
 const arm=(q,a)=>{g.save();g.translate(q*sx,sh);g.rotate(-q*a);put(g,P.arm,-10,-8);g.restore()},A=p.arm||[.22,.22];
 arm(-1,(p.dance?1.3+Math.sin(t*5.2)*.7:p.walk?.2+st*.4:A[0]+Math.sin(t*1.7)*.03));put(g,P.body,-P.body.w/2,-L.h-12);arm(1,(p.dance?1.3-Math.sin(t*5.2)*.7:p.walk?.2-st*.4:A[1]+Math.sin(t*1.9)*.03));
 if(p.crumb)crumbs(g,sx+4,sh+24,t);
 g.translate(0,-L.h+7);g.rotate((p.tilt||0)+Math.sin(t*1.6+id)*.025-ln*.5);put(g,P.head,-P.hx,-P.hy);const b=L.H[1],a=L.H[0];g.translate(0,-b);
 if(p.blush){g.globalAlpha=.4*p.blush;ball2(g,'#e04a3a',0,b*.2,a*.86,b*.62);g.globalAlpha=1}face(g,id,p.f||{});
 if(p.mask!==undefined&&!p.unmask){put(g,maskPic(p.mask),-a-13,-b*.12-15,a*2+26,30)}
 if(p.sweat){for(let i=0;i<2;i++){const q=(t*1.4+i*.5)%1;g.globalAlpha=1-q;ball2(g,'#7ec3e6',(i?1:-1)*(a+5+q*9),-b*.6+q*16-6,2.6,3.8);g.globalAlpha=1}}
 g.restore()}
const ball2=(g,c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const maskPic=i=>memo('mask'+i,()=>bake(90,42,()=>{seed(i+3);RW=.7;const c=MASKS[i%7],k=i%4;G.translate(45,21);if(k===1)for(const s of[-1,1])T('#f3e2b8',s*22,-6,s*42,-19,s*34,4);if(k===2)for(let q=-2;q<3;q++)O(['#e2b04a','#4f8f5b'][q&1],q*9,-15+Math.abs(q)*2,5,9,q*.3);const p=tearHole(c);RW=1},PZ()));
function tearHole(c){G.save();const o=bend([-30,-10,-12,-12,0,-6,12,-12,30,-10,29,6,13,11,0,3,-13,11,-29,6],4);const n=mk(90*3,42*3),g=n.getContext('2d'),keep=G;g.scale(3,3);g.translate(45,21);G=g;tear(c,o);g.globalCompositeOperation='destination-out';for(const s of[-1,1])ball('#000',s*14,-1,8.6,6.6);g.globalCompositeOperation='source-over';for(const s of[-1,1])ink(1.2,q=>q.ellipse(s*14,-1,8.8,6.8,0,0,7),'#fdf9ef');G=keep;G.drawImage(n,-45,-21,90,42);G.restore()}
function crumbs(g,x,y,t){for(const[a,b,r]of[[0,0,4],[7,5,3],[-5,8,3],[3,-8,2.6],[10,-3,2]]){ball2(g,'rgba(43,28,22,.3)',x+a+1,y+b+1.4,r+.6,r+.4);ball2(g,'#fff3dc',x+a,y+b,r+.7,r+.5);ball2(g,'#e79aa4',x+a,y+b-.5,r*.6,r*.5)}const k=(t*.9)%1.6;if(k<.6)twinkle(g,x+2,y-3,k/.6)}
function twinkle(g,x,y,k,c='#fff'){const s=Math.sin(k*3.14)*11;g.save();g.translate(x,y);g.rotate(k*.8);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*.785,r=i%2?s*.18:s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.restore()}
// only the head, for cards and the row at the top. r: about half the height
const headPic=(id,mo='shut',extra='')=>memo('h'+id+mo+extra,()=>{const[a,b]=LOOK[id].H,w=a*2+34,h=b*2+44;return bake(w,h,()=>{G.translate(w/2,h-b-5);RW=.8;headDraw(id);RW=1;face(G,id,{mouth:mo,lx:extra==='l'?-1:0,wide:mo==='o'?1:0,shut:mo==='sad'?1:0});if(GUESTS[id].twin>=0){const c=id%2?'#2f6f8f':'#c23b3b';RW=.7;for(const s of[-1,1])T(c,0,b-2,s*13,b-9,s*12,b+5);RW=1}},PZ())});
function drawHead(g,id,x,y,r,mo,ex){const b=headPic(id,mo,ex),k=r*2/Math.max(b.h,b.w*.92);put(g,b,x-b.w*k/2,y-b.h*k/2,b.w*k,b.h*k)}
// you: a small corner torn from an invitation, with a looking glass
const YOU=m=>memo(m?'uoy':'you',()=>bake(60,70,()=>{seed(77);RW=.8;G.translate(28,64);for(const s of[-1,1])strip('#4a4350',s*6,-14,s*6,-3,4.5);for(const s of[-1,1])S('#2f2724',s*6-3,-4,s*6+4,-5,s*6+8,-1,s*6-3,0);T('#f6ecd2',-16,-12,17,-14,14,-50,-9,-54,-19,-34);ink(1.1,g=>{g.moveTo(-14,-17);g.lineTo(12,-18);g.moveTo(-15,-22);g.lineTo(6,-23)},'#c08a2e');G.font='italic 700 8px Georgia,serif';G.fillStyle='#c08a2e';if(m){G.translate(-3,0);G.scale(-1,1)}G.fillText('you',-8,-43);RW=1},PZ()));
function drawYou(g,x,y,s,p={}){const t=p.t||0;g.save();g.translate(x,y);g.scale(s*(p.dir<0?-1:1),s);ball2(g,'rgba(43,28,22,.2)',1,0,15,3.5);const st=p.walk?Math.sin(t*16):0;g.translate(0,-Math.abs(st)*5-(p.hop||0));g.rotate(st*.08+(p.dance?Math.sin(t*5.2)*.14:0));put(g,YOU(p.dir<0),-28,-64);g.save();if(p.dir<0){g.translate(0,0)}const o=G;G=g;for(const s of[-1,1]){ball('#241c1a',s*5.4+(p.lx||0)*1.6+1,-34,2.5,p.blink?.5:3.1);ball('#fff',s*5.4+(p.lx||0)*1.6+.3,-35,.8)}if(p.o)ball('#5c211d',1,-26,2.6,3);else ink(1.6,g=>{g.moveTo(-3,-27);g.quadraticCurveTo(1,-24,5,-27)});G=o;g.restore();
 if(!p.free){g.save();g.translate(15,-24);g.rotate(-.35+(p.look?Math.sin(t*6)*.15:0));g.strokeStyle='#8a5a2e';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(6,-9);g.stroke();g.fillStyle='rgba(200,232,240,.65)';g.strokeStyle='#d9a63a';g.lineWidth=2.6;g.beginPath();g.arc(11,-17,8.5,0,7);g.fill();g.stroke();g.restore()}g.restore()}
// the little one on top of the cake
const TOPPER=()=>memo('topper',()=>bake(34,46,()=>{seed(5);RW=.55;G.translate(17,43);S('#fffaf0',-9,0,-5,-14,-4,-20,4,-20,5,-14,9,0);O('#f3cdb0',0,-25,6,6);S('#7a4a2e',-7,-24,-5,-32,0,-34,5,-32,7,-24,4,-28,-4,-28);T('#ffffff',-7,-31,0,-37,7,-31,11,-15,8,-13);O('#df5b67',4,-14,2.4,2.4);RW=1},PZ()));
function drawTopper(g,x,y,s,p={}){g.save();g.translate(x,y);g.scale(s*(p.dir<0?-1:1),s);g.rotate(p.rot||0);g.translate(0,-(p.hop||0));put(g,TOPPER(),-17,-43);ball2(g,'#241c1a',-2.2+(p.lx||0),-25,1,p.blink?.3:1.3);ball2(g,'#241c1a',2.4+(p.lx||0),-25,1,p.blink?.3:1.3);g.strokeStyle='#8c3a30';g.lineWidth=.9;g.beginPath();g.moveTo(-1.5,-22);g.quadraticCurveTo(0,p.smile?-20:-22,1.8,-22);g.stroke();g.restore()}

/* ---------- the furniture. Every piece stands on 0,0 (or hangs from it, when the fourth value is 1) ---------- */
const WOOD='#8a5d3b',WOOD2='#6b4530',CREAM='#f4ead3',GOLD='#d9a63a',RED='#b8433a',GREEN='#5c8a4c',DGREEN='#3f6b4a',GREY='#8f949a',DARK='#3a3340',BLUE='#4a7fa0',PINK='#e79aa4';
const legs=(x1,x2,y,c=WOOD2,w=6)=>{strip(c,x1,y,x1,0,w);strip(c,x2,y,x2,0,w)};
const pots=(c=RED)=>{T(c,-17,-26,17,-26,12,0,-12,0);R(c,-20,-32,40,9)};
const PROP={
pot:[96,104,()=>{R(CREAM,-40,-58,80,58);R('#d8ccb0',-32,-42,64,34);ink(2,g=>{g.moveTo(-20,-34);g.lineTo(20,-34)});for(const x of[-24,-8,8,24])O(DARK,x,-51,4,4);S(RED,-26,-86,26,-86,24,-60,0,-57,-24,-60);R('#d2655a',-31,-91,62,8);O(DARK,0,-95,5,5);strip(RED,-26,-80,-38,-80,6);strip(RED,26,-80,38,-80,6)}],
tree:[80,128,()=>{strip(WOOD,0,-28,0,-66,8);O(GREEN,0,-94,29,28);O('leaf',-8,-100,17,15);O(DGREEN,13,-82,12,11);for(const[x,y]of[[-14,-84],[8,-106],[16,-94],[-2,-90]])O('#e8a33c',x,y,4.6,4.6);pots()}],
gramo:[96,120,()=>{legs(-24,24,-38);R(WOOD,-31,-58,62,24);R(WOOD2,-34,-62,68,8);O(DARK,-4,-64,24,6);S(GOLD,8,-64,16,-80,-4,-90,-34,-116,-42,-98,-30,-74,2,-74);O('#a87420',-37,-104,8,15,.5)}],
coats:[90,136,()=>{strip(WOOD,0,0,0,-122,7);T(WOOD2,-22,2,0,-10,22,2,16,5,-16,5);for(const s of[-1,1])strip(WOOD,0,-116,s*22,-126,5);S('tartan',-10,-112,-34,-98,-38,-40,-12,-38,-4,-70);S('blue',8,-112,34,-96,36,-46,14,-42,6,-78);S('gingham',-6,-108,12,-106,12,-56,-8,-54);O(DARK,-22,-124,15,8)}],
boiler:[104,124,()=>{R(DARK,-40,-96,80,92);O('#5a5262',0,-96,40,17);O('#2a2430',0,-46,24,24);O('#e8792f',0,-46,18,18);O('#f7cf5a',0,-42,10,11);strip('#5a5262',22,-104,22,-122,12);O(CREAM,-20,-82,9,9);ink(1.6,g=>{g.moveTo(-20,-82);g.lineTo(-15,-87)},RED);for(const x of[-34,34])O(GOLD,x,-12,3.4,3.4)}],
bunk:[116,124,()=>{strip(WOOD,-48,0,-48,-116,8);strip(WOOD,48,0,48,-116,8);for(const y of[-28,-86]){R(WOOD2,-50,y,100,11);S('#f7f0e2',-44,y-14,-16,-15+y,-14,y,-46,y);S(y<-50?'dots':'gingham',-18,y-12,46,y-9,48,y+2,-20,y+2)}}],
suitcase:[96,98,()=>{R('kraft',-40,-34,80,33);R(RED,-32,-60,64,27);R('seamap',-24,-82,50,23);for(const[x,y]of[[-22,-34],[18,-34],[-16,-60],[14,-60]])R(GOLD,x,y,6,9,{w:.5});ink(3,g=>{g.moveTo(-6,-83);g.quadraticCurveTo(2,-93,10,-83)},WOOD2);O('#f3c33f',22,-47,7,7)}],
lantern:[70,120,()=>{strip(DARK,0,0,0,-54,7);O(DARK,0,-2,20,6);R('#5a5262',-20,-104,40,50);R('#f7d873',-14,-98,28,38);O('#fff3bf',0,-78,8,12);T(DARK,-24,-102,0,-118,24,-102)}],
bigmirror:[88,136,()=>{O(GOLD,0,-68,37,62);O('#bcd9de',0,-68,29,54);T('#dff0f0',-16,-96,2,-112,-10,-52,-22,-58);T('#dff0f0',10,-70,18,-86,12,-36,6,-34);T(GOLD,-26,2,-14,-16,14,-16,26,2);O(RED,0,-128,7,7)}],
barrel:[86,92,()=>{S(WOOD,-26,-78,26,-78,36,-40,27,-1,-27,-1,-36,-40);for(const y of[-64,-18])R(DARK,-33,y,66,7);R(WOOD2,-28,-82,56,8);strip(GOLD,4,-34,18,-34,7);O(GOLD,18,-37,4,7);O('#8f3550',22,-6,4,6)}],
books:[98,140,()=>{R(WOOD2,-42,-132,84,132);R('#4b3022',-36,-126,72,120);for(let k=0;k<4;k++){let x=-34;const y=-100+k*30;while(x<26){const w=6+IR()*7,h=18+IR()*8;R([RED,'news',BLUE,GOLD,GREEN,'marble',CREAM,'#6b4a78'][IR()*8|0],x,y-h,w,h,{w:.5});x+=w+1.4}R(WOOD,-38,y,76,5)}}],
bulbs:[104,122,()=>{legs(-38,38,-44);R(WOOD,-46,-52,92,14);R(PINK,-36,-116,72,64);R('#cfe3e4',-28,-108,56,54);T('#e8f4f2',-18,-60,4,-104,14,-104,-6,-60);for(let i=0;i<4;i++){O('#ffe58a',-32,-108+i*16,4.6,4.6);O('#ffe58a',32,-108+i*16,4.6,4.6)}O('#f7f0e2',22,-57,9,5);strip(RED,-24,-54,-24,-66,5)}],
seat:[112,92,()=>{for(const x of[-32,4]){S(RED,x-8,-80,x+20,-84,x+36,-76,x+34,-34,x-8,-34);S('#c95a4e',x-10,-40,x+36,-40,x+34,-24,x-8,-24);strip(GOLD,x-9,-46,x-9,0,6);strip(GOLD,x+36,-46,x+36,0,6)}O(CREAM,14,-62,7,5)}],
ladder:[84,132,()=>{S('#241c1a',-36,-4,0,-14,36,-4,0,6);strip(WOOD,-20,-2,-14,-124,7);strip(WOOD,20,-2,14,-124,7);for(let i=0;i<6;i++)strip('#a8764b',-20+i,-14-i*19,20-i,-14-i*19,6);}],
booth:[100,146,()=>{R(RED,-40,-124,80,124);R('#f4ead3',-30,-104,60,46);R(DARK,-24,-98,48,36);T('#f3c33f',-46,-120,-30,-140,30,-140,46,-120);R('ticket',-32,-48,64,22);R(GOLD,-44,-58,88,7);for(const x of[-28,28])O('#fff3bf',x,-131,4,4)}],
horse:[108,104,()=>{S(WOOD,-46,-8,-26,3,26,3,46,-8,28,-3,-28,-3);strip('#e8dcc0',-18,-40,-24,-6,8);strip('#e8dcc0',18,-40,24,-6,8);S('#f1e6cc',-30,-56,22,-58,30,-44,18,-32,-24,-32);S('#f1e6cc',14,-54,24,-90,40,-86,48,-72,38,-68,30,-46);S(RED,10,-56,18,-92,28,-94,22,-58);S(RED,-30,-54,-46,-46,-42,-28,-34,-40);S(BLUE,-10,-60,10,-60,8,-44,-8,-44);ball(INK,34,-79,2.2)}],
cactus:[84,124,()=>{S(GREEN,-13,-30,-15,-96,0,-112,15,-96,13,-30);S('#6f9a5a',-12,-58,-34,-62,-34,-84,-25,-86,-24,-72,-12,-70);S('#6f9a5a',12,-48,34,-54,33,-76,25,-76,24,-62,12,-60);O(PINK,0,-113,8,7);O('#f3c33f',0,-114,3,3);ink(1.3,g=>{for(let i=0;i<12;i++){const x=(i%3-1)*8,y=-40-i*5;g.moveTo(x,y);g.lineTo(x+3,y-3)}},CREAM);pots('#c77a4b')}],
tub:[122,92,()=>{for(const x of[-34,34])O(GOLD,x,-5,7,6);S('#f7f3ea',-54,-52,54,-52,44,-14,30,-6,-30,-6,-44,-14);R('#fffdf6',-58,-58,116,9);for(const[x,y,r]of[[-34,-64,10],[-18,-70,12],[2,-66,11],[20,-68,9],[34,-63,8]])O('#e4f1f4',x,y,r,r);strip(GOLD,48,-58,48,-84,6);strip(GOLD,48,-84,34,-84,6)}],
trunk:[102,78,()=>{R('#7a4a35',-44,-40,88,40);S('#8f5a40',-46,-42,-42,-62,42,-62,46,-42);for(const x of[-28,28])R(GOLD,x-4,-62,8,62,{w:.5});R(GOLD,-8,-46,16,14);O(DARK,0,-39,2.4,3);R('airmail',-20,-26,34,16,{w:.6})}],
chimney:[88,124,()=>{R('w_brick',-32,-88,64,90);R('#7d4636',-38,-96,76,13);R('#c77a4b',-22,-116,18,22);R('#c77a4b',4,-112,18,18);O('#e9e6e0',-14,-126,9,7)}],
jam:[98,120,()=>{legs(-42,42,-114,WOOD,6);for(const y of[-14,-52,-90]){R(WOOD,-46,y,92,7);for(let i=0;i<4;i++){const x=-34+i*22;R([RED,'#e8a33c','#7a3f73','#c6d06a'][(i+y)&3],x-7,y-19,15,19,{w:.7});R(i%2?'gingham':CREAM,x-9,y-24,19,7,{w:.5})}}}],
steps:[118,124,()=>{for(let i=0;i<5;i++){R(i%2?'#b98d5f':'#a87b4e',-50+i*20,-20*(i+1),100-i*20,20.5);R(RED,-50+i*20,-20*(i+1)-2,100-i*20,6,{w:.5})}strip(WOOD2,-46,-20,-46,-52,5);strip(WOOD2,42,-98,42,-122,5);strip(WOOD2,-46,-50,42,-120,6)}],
boat:[128,122,()=>{strip(WOOD,0,-30,0,-116,6);T('stripe',5,-112,5,-42,46,-44);T(CREAM,-5,-100,-5,-44,-36,-44);S(RED,-54,-36,54,-36,38,-8,-38,-8);R(CREAM,-56,-40,112,7);S('f_water',-60,-10,0,-14,60,-10,56,3,-56,3)}],
armchair:[104,96,()=>{S('w_green',-32,-88,0,-94,32,-88,36,-30,-36,-30);S(DGREEN,-46,-54,-30,-56,-28,-8,-44,-8);S(DGREEN,46,-54,30,-56,28,-8,44,-8);S('#7fa07c',-30,-36,30,-36,30,-20,-30,-20);R(DGREEN,-30,-20,60,13);for(const x of[-34,34])strip(WOOD2,x,-10,x,0,7);S('floral',-14,-60,12,-62,14,-38,-12,-36)}],
pin:[104,106,()=>{for(const[x,s]of[[-28,.82],[28,.82],[0,1]]){S('#fbf6ea',x-9*s,-2,x-15*s,-34*s,x-6*s,-64*s,x-10*s,-84*s,x,-96*s,x+10*s,-84*s,x+6*s,-64*s,x+15*s,-34*s,x+9*s,-2);R(RED,x-7*s,-66*s,14*s,5,{w:.4});R(RED,x-6*s,-57*s,12*s,4,{w:.4})}O(DARK,38,-14,14,14);for(const[a,b]of[[34,-19],[40,-20],[38,-14]])ball('#cfcad6',a,b,1.7)}],
duck:[116,84,()=>{S('f_water',-54,-8,-20,-18,24,-18,54,-8,30,4,-30,4);S('#f7f3ea',-32,-32,-6,-36,14,-34,28,-46,30,-20,8,-8,-22,-10);O('#f7f3ea',26,-54,14,13);T('#e98a2f',36,-56,52,-50,37,-46);ball(INK,30,-57,2.2);S('#e2dccb',-20,-30,6,-32,4,-18,-12,-16)}],
plant:[84,112,()=>{for(const a of[-2.4,-2,-1.57,-1.1,-.7,-1.8,-1.3])S(IR()<.5?GREEN:DGREEN,0,-30,Math.cos(a)*24-6,-30+Math.sin(a)*40,Math.cos(a)*36,-30+Math.sin(a)*72,Math.cos(a)*24+6,-30+Math.sin(a)*40);pots(BLUE)}],
lamp:[76,140,()=>{O(DARK,0,-3,19,6);strip(GOLD,0,-6,0,-96,5);T('w_sun',-18,-132,18,-132,31,-92,-31,-92);strip(GOLD,14,-92,14,-76,2)}],
chair:[74,100,()=>{for(const x of[-20,20])strip(WOOD2,x,0,x,-44,6);strip(WOOD2,-20,-44,-20,-92,6);strip(WOOD2,20,-44,20,-92,6);S('w_red',-17,-88,17,-88,16,-56,-16,-56);S('w_red',-26,-50,26,-50,24,-38,-24,-38)}],
piano:[126,98,()=>{R('#33303c',-54,-88,108,88);R('#46424f',-48,-80,96,26);R('music',-20,-80,40,22);R('#fdfaf0',-52,-46,104,12);G.fillStyle='#222';for(let i=0;i<14;i++)if(i%7!==2&&i%7!==6)G.fillRect(-48+i*7.2,-46,3.6,7);R('#33303c',-56,-34,112,7);strip(WOOD2,-48,-28,-48,0,7);strip(WOOD2,48,-28,48,0,7)}],
crate:[92,82,()=>{R('#a87b4e',-38,-68,76,68);for(const y of[-66,-45,-24])R('#c1925f',-40,y,80,17);strip(WOOD,-32,-4,32,-62,8);R('#f7f0e2',-14,-44,28,17);G.fillStyle=RED;G.font='900 9px Arial';G.fillText('HMM',-11,-32)}],
curtain:[92,146,()=>{for(let i=0;i<4;i++)S(i%2?'#9c3a42':'#b8505a',-38+i*20,-138,-20+i*20,-138,-18+i*18,-70,-16+i*20,-2,-40+i*20,-2,-36+i*18,-70);R(GOLD,-44,-142,88,8);strip(GOLD,-40,-64,34,-56,6)}],
umbrellas:[66,104,()=>{for(const[x,c]of[[-9,'#c94b3f'],[7,'#3d65a5'],[0,'#e2b04a']]){S(c,x-6,-40,x-4,-88,x+3,-92,x+8,-40);ink(3.4,g=>{g.moveTo(x,-90);g.lineTo(x,-98);g.quadraticCurveTo(x+7,-106,x+9,-96)},WOOD2)}T('#7d8a99',-19,-46,19,-46,15,0,-15,0)}],
bust:[72,126,()=>{R('#d8d0c2',-19,-60,38,60);R('#e8e1d3',-25,-66,50,9);R('#e8e1d3',-25,-6,50,8);S('#f1ebdf',-22,-66,-13,-82,13,-82,22,-66);S('#f1ebdf',-13,-108,0,-120,13,-108,11,-84,0,-78,-11,-84);O('#d8d0c2',0,-116,14,7);ball('#b3aa98',-5,-100,2);ball('#b3aa98',5,-100,2);T('#e0d8c9',-3,-92,1,-100,4,-92);S(DARK,-9,-89,0,-92,9,-89,0,-86)}],
sacks:[104,82,()=>{for(const[x,y,c]of[[-22,0,'#c9ad7c'],[22,0,'#bda072'],[0,-28,'#d6bd8e']]){S(c,x-22,y-4,x-20,y-34,x-7,y-40,x+7,y-40,x+20,y-34,x+22,y-4,x,y);strip(RED,x-8,y-38,x+8,y-38,4)}}],
moon:[96,96,()=>{O(WOOD,0,48,42,45);O('stars',0,48,35,38);O('#f7e6a8',8,42,17,17);O('#26335a',15,37,14,14,0);strip(WOOD,0,6,0,90,4);strip(WOOD,-40,50,40,50,4)},1],
torch:[62,98,()=>{strip(WOOD2,0,92,0,42,9);R(GOLD,-11,38,22,13);S('#e8692f',-13,40,-15,20,-3,4,3,16,14,18,13,40);S('#f7cf5a',-7,40,-6,26,1,16,8,28,7,40)},1],
picture:[92,82,()=>{R(GOLD,-38,4,76,66);R('w_sky',-31,11,62,52);S(GREEN,-31,46,-6,34,31,48,31,63,-31,63);O('#f3c33f',16,22,7,7);R('#f7f0e2',-14,34,12,14,{w:.5});T(RED,-17,35,-8,26,1,35)},1],
portrait:[74,96,()=>{O(WOOD2,0,46,31,40);O('w_plum',0,46,25,33);S(DARK,-18,78,-13,62,13,62,18,78);O('#e2b08c',0,44,12,15);S('#efe9dd',-13,42,-8,26,8,26,13,42,6,34,-6,34);ball(INK,-4,43,1.6);ball(INK,5,43,1.6);S('#efe9dd',-8,51,0,48,8,51,0,60)},1],
clock:[72,96,()=>{S(WOOD,-24,30,0,2,24,30,24,56,-24,56);O(CREAM,0,32,19,19);ink(2.4,g=>{g.moveTo(0,32);g.lineTo(0,19);g.moveTo(0,32);g.lineTo(8,37)});strip(GOLD,0,56,0,80,3);O(GOLD,0,82,8,8)},1],
window:[98,104,()=>{R('#f7f0e2',-34,6,68,82);R('#34466b',-28,12,56,70);dots(G,'#f6e6a6',[[-14,28,1.4],[10,22,1.8],[17,48,1.2],[-18,58,1.3]]);strip('#f7f0e2',0,10,0,84,5);strip('#f7f0e2',-30,46,30,46,5);S('w_red',-44,2,-24,2,-28,44,-44,86);S('w_red',44,2,24,2,28,44,44,86);R(GOLD,-46,-1,92,6)},1],
shelf:[106,76,()=>{R(WOOD,-46,50,92,8);T(WOOD2,-34,58,-26,58,-34,70);T(WOOD2,34,58,26,58,34,70);S(BLUE,-36,50,-40,34,-32,24,-32,14,-22,14,-22,24,-14,34,-18,50);R(CREAM,-6,26,18,24);R('news',-3,31,12,12,{w:.4});O(RED,26,38,12,12);strip(DGREEN,27,27,30,18,3)},1],
bunchmask:[92,78,()=>{for(const[x,y,c,r]of[[-17,28,'#e2b04a',-.2],[18,34,'#7c5aa8',.2]]){G.save();G.translate(x,y);G.rotate(r);S(c,-20,-20,20,-20,18,10,0,28,-18,10);for(const s of[-1,1])O('#2b2320',s*8,-5,5,4);ink(2,g=>{g.moveTo(-7,11);g.quadraticCurveTo(0,x<0?17:7,7,11)});G.restore()}},1],
notice:[84,80,()=>{R(WOOD2,-34,4,68,64);R('#c79a63',-28,10,56,52);R('receipt',-24,14,20,28,{w:.5});R('airmail',0,18,24,17,{w:.5});R('#f3c33f',4,40,16,16,{w:.5});for(const[x,y]of[[-14,15],[12,20],[12,42]])ball(RED,x,y,2.2)},1]};
// each place: wall sheet, floor sheet, and what stands left, hangs left, hangs right, stands right
const SCENE={kitchen:['w_tile','f_check','pot','shelf','window','crate'],ballroom:['w_rose','f_wood','curtain','portrait','window','bust'],garden:['w_sky','f_grass','tree','moon','notice','bust'],musicroom:['w_plum','f_wood','piano','clock','picture','gramo'],cloakroom:['w_brown','f_dark','umbrellas','picture','notice','coats'],
engine:['w_brick','f_dark','boiler','clock','torch','sacks'],sleeper:['w_green','f_carpet','bunk','window','clock','suitcase'],dining:['w_red','f_carpet','lamp','window','window','chair'],luggage:['w_brown','f_dark','suitcase','notice','window','crate'],guard:['w_teal','f_dark','lantern','window','notice','chair'],
mirrors:['w_plum','f_check','bigmirror','bunchmask','portrait','bigmirror'],grand:['w_red','f_check','curtain','bunchmask','portrait','curtain'],balcony:['w_night','f_stone','plant','moon','torch','bust'],cellar:['w_brick','f_stone','barrel','torch','shelf','sacks'],library:['w_green','f_carpet','books','portrait','clock','lamp'],
dressing:['w_rose','f_wood','bulbs','bunchmask','picture','coats'],stage:['w_night','f_wood','curtain','moon','bunchmask','curtain'],stalls:['w_red','f_carpet','seat','torch','torch','seat'],under:['w_brown','f_dark','ladder','torch','bunchmask','trunk'],booth:['w_sun','f_check','booth','notice','clock','plant'],
nursery:['w_sun','f_wood','horse','picture','window','trunk'],parlour:['w_mint','f_carpet','armchair','portrait','clock','piano'],greenhouse:['w_sky','f_stone','cactus','window','shelf','tree'],bathroom:['w_tile','f_check','tub','shelf','window','plant'],attic:['w_brown','f_dark','trunk','moon','portrait','bigmirror'],
roof:['w_night','f_stone','chimney','moon','torch','crate'],clockroom:['w_teal','f_wood','plant','clock','clock','lamp'],pantry:['w_mint','f_check','jam','notice','shelf','sacks'],stairs:['w_rose','f_carpet','steps','portrait','picture','bust'],boathouse:['w_sky','f_wood','boat','lantern2','window','barrel'],
reading:['w_green','f_carpet','armchair','picture','portrait','books'],trophy:['w_brown','f_carpet','bust','portrait','clock','bust'],bowling:['w_sun','f_wood','pin','notice','clock','chair'],passage:['w_brick','f_stone','ladder','torch','portrait','barrel'],pond:['w_night','f_grass','duck','moon','lantern2','tree']};
PROP.lantern2=[54,86,()=>{strip(DARK,0,2,0,20,3);R('#5a5262',-15,24,30,42);R('#f7d873',-10,30,20,30);O('#fff3bf',0,46,6,9);T(DARK,-19,26,0,12,19,26)},1];
const propPic=k=>memo('p'+k,()=>{const q=PROP[k],wall=q[3];return bake(q[0]+16,q[1]+16,()=>{seed(k.length*17+k.charCodeAt(1));G.translate(q[0]/2+8,wall?6:q[1]+8);q[2]()},PZ())});
/* ---- what gets eaten: whole, and what is left ---- */
const FOODS=['cake','jelly','carrot','ginger','trifle','pie','hat','swan','buns','cheese','tuba'],FH={cake:[172,16],jelly:[104,14],carrot:[126,16],ginger:[132,18],trifle:[112,24],pie:[74,16],hat:[112,14],swan:[122,16],buns:[140,16],cheese:[84,18],tuba:[136,18]};
const mess=(c,c2)=>{S(c,-40,0,-34,-9,-18,-6,-8,-13,8,-7,20,-12,38,0);for(let i=0;i<9;i++)O(i%3?c:c2,-50+i*12.5,j(3)-1,2.5+IR()*3,2+IR()*2)};
const FOOD={
cake(){const P=['#f8d3cf','#fdf3df','#f3b9bd','#fdf3df','#f8d3cf'];for(let i=0;i<5;i++){const w=112-i*21,y=-i*33;R(P[i],-w/2,y-34,w,35);for(let k=0,n=6-i;k<n;k++){const x=-w/2+w*(k+.5)/n;S('#fffaf0',x-w/n*.48,y-35,x+w/n*.48,y-35,x+w/n*.3,y-24,x,y-18,x-w/n*.3,y-24)}for(let k=0;k<4-(i>>1);k++)O(i%2?'#df5b67':'#7fa86a',-w/2+w*(k+.5)/(4-(i>>1)),y-8,4,4)}},
jelly(){for(const[w,y,h]of[[92,0,46],[70,-42,34],[46,-72,30]]){S('#d8415a',-w/2,y,-w*.42,y-h,w*.42,y-h,w/2,y);S('#ee7f8c',-w*.32,y-h*.8,-w*.2,y-h*.85,-w*.26,y-5,-w*.38,y-6)}},
carrot(){R('#c98645',-54,-40,108,40);R('#fdf3df',-56,-52,112,14);R('#c98645',-40,-86,80,34);R('#fdf3df',-42,-98,84,14);for(const x of[-34,-12,12,34]){T('#ec8a35',x-6,-60,x+6,-60,x,-44);strip(GREEN,x,-60,x+3,-67,4)}for(const x of[-14,14]){T('#ec8a35',x-7,-116,x+7,-116,x,-96);strip(GREEN,x,-116,x+3,-126,4)}},
ginger(){R('#a9683a',-46,-70,92,70);T('#8d5430',-58,-66,0,-124,58,-66);for(let i=0;i<5;i++)O('#fffaf0',-46+i*23,-66,9,6);R('#6b3f24',-13,-40,26,40);O('#fffaf0',0,-88,10,10);for(const x of[-30,30]){R('#f7d873',x-9,-52,18,18);strip('#fffaf0',x,-52,x,-34,3)}R('#8d5430',22,-122,14,28);for(const[x,c]of[[-40,RED],[40,GREEN]])O(c,x,-10,5,5)},
trifle(){R('#dff0f0',-46,-86,92,72);R('#d8415a',-42,-36,84,20);R('#f3d27a',-42,-54,84,19);R('#fff6e6',-42,-72,84,19);for(const x of[-28,0,28])O('#d8415a',x,-28,7,5);for(const x of[-32,-11,11,32])O('#fffaf0',x,-88,14,12);O('#df2f3f',0,-104,8,8);S('#c5dfe0',-30,-14,30,-14,22,0,-22,0)},
pie(){S('#c98645',-58,-34,58,-34,42,0,-42,0);S('#e2b06a',-62,-32,-40,-56,0,-68,40,-56,62,-32,0,-26);for(let i=-2;i<3;i++)strip('#c98645',i*20-9,-34,i*17+9,-56,6);for(let i=0;i<8;i++)O('#d69a55',-56+i*16,-32,9,6)},
hat(){S('#7c5aa8',-64,-8,0,-20,64,-8,52,2,-52,2);S('#7c5aa8',-36,-12,-31,-82,0,-92,31,-82,36,-12);R('#f3c33f',-36,-28,72,13);S('#df5b67',22,-26,34,-100,50,-96,36,-24);O('#fffaf0',20,-24,9,9);O('#df5b67',20,-24,4,4)},
swan(){S('#fbf8f0',-50,-24,-34,-48,8,-52,40,-40,46,-14,20,0,-26,0);S('#fbf8f0',20,-44,22,-92,40,-114,54,-104,46,-92,38,-90,40,-40);T('#e98a2f',50,-110,66,-101,50,-98);ball(INK,45,-104,2.2);S('#e6e0d2',-40,-28,-14,-52,16,-34,0,-16,-24,-14);S('#e6e0d2',-52,-28,-64,-46,-42,-36)},
buns(){const c=['#c97b3c','#d98f4a'];for(let i=0;i<5;i++)for(let k=0;k<5-i;k++){const x=(k-(4-i)/2)*23,y=-11-i*24;O(c[(i+k)%2],x,y,13,12);S('#fff6e6',x-8,y-6,x,y-12,x+8,y-6,x,y-1)}O('#df2f3f',0,-126,7,7)},
cheese(){S('#efbf4a',-58,-20,0,-38,58,-20,58,-4,0,4,-58,-4);S('#f7d873',-58,-22,0,-42,58,-22,0,-8);for(const[x,y,r]of[[-24,-22,7],[14,-28,6],[30,-19,5],[-2,-15,4]])O('#d49a2c',x,y,r,r*.55);T('#f3c95a',-22,-40,24,-44,12,-78);O('#d49a2c',6,-54,5,5)},
tuba(){S('#7a4a2e',-10,-4,-28,-20,-28,-62,-8,-78,16,-62,18,-18);O('#5b3320',-5,-40,12,24);S('#8f5a38',2,-60,-8,-96,-46,-128,34,-132,18,-94,18,-56);O('#5b3320',-6,-129,39,9);for(let i=0;i<3;i++)strip('#8f5a38',22+i*7,-44+i*3,22+i*7,-66+i*3,6);strip('#8f5a38',18,-30,44,-30,7);O('#8f5a38',46,-34,6,8)}};
const CRUMB={cake:['#f8d3cf','#fffaf0'],jelly:['#d8415a','#ee7f8c'],carrot:['#c98645','#fdf3df'],ginger:['#a9683a','#fffaf0'],trifle:['#f3d27a','#d8415a'],pie:['#c98645','#e2b06a'],hat:['#7c5aa8','#f3c33f'],swan:['#fbf8f0','#e6e0d2'],buns:['#c97b3c','#fff6e6'],cheese:['#efbf4a','#d49a2c'],tuba:['#7a4a2e','#8f5a38']};
const foodPic=(k,left)=>memo('f'+k+left,()=>bake(150,left?50:200,()=>{seed(k.length*5+left);G.translate(75,left?40:190);if(left)mess(...CRUMB[k]);else FOOD[k]()},PZ()));
const tablePic=()=>memo('table',()=>bake(170,70,()=>{seed(12);G.translate(85,60);S('#fbf6ea',-66,-44,66,-44,74,0,46,-5,24,2,0,-4,-24,2,-46,-5,-74,0);R('#fffdf6',-70,-52,140,12);for(let i=-2;i<3;i++)ink(1.2,g=>{g.moveTo(i*24,-38);g.quadraticCurveTo(i*26+2,-20,i*27,-6)},'rgba(90,60,40,.22)');O('#e6dcc4',0,-52,60,7)},PZ()));
/* ---- small pictures, for cards and signs ---- */
const cup=(x,y)=>{S('#4f8f8b',x-7,y-7,x+7,y-7,x+5,y+6,x-5,y+6);ink(2,g=>g.arc(x+8,y-1,4,-1.4,1.6),'#4f8f8b')};
const ICON={
hat(){S('#33303c',-20,8,0,4,20,8,17,14,-17,14);R('#33303c',-12,-16,24,25);R(RED,-12,1,24,6,{w:.5})},glasses(){ink(3.4,g=>{for(const s of[-1,1]){g.moveTo(s*10+8,0);g.arc(s*10,0,8,0,6.3)}g.moveTo(-3,-2);g.quadraticCurveTo(0,-5,3,-2)});for(const s of[-1,1])ball('rgba(150,210,230,.5)',s*10,0,7)},tache(){for(const s of[-1,1])S('#5a3a26',0,-3,s*9,-8,s*20,3,s*18,-6,s*10,8,0,5)},beads(){for(let i=0;i<9;i++){const t=.1+i/8*2.94;O(i%2?'#c94b3f':'#f0d9a0',Math.cos(t)*15,-7+Math.sin(t)*16,4.4,4.4)}},flower(){for(let i=0;i<5;i++)O('#e98a94',Math.cos(i*1.257)*9,Math.sin(i*1.257)*9,7.4,7);O('#f3c33f',0,0,5,5)},
sneeze(){O('#dff0f0',-2,0,12,10);for(const[x,y]of[[13,-8],[17,1],[13,10],[21,-3]])O('#8cc7dc',x,y,3,2.6);S('#e2a88c',-20,-8,-8,-5,-7,5,-20,8)},squeak(){S('#5b3320',-16,-12,-5,-12,-3,0,16,2,18,11,-16,11);ink(2.4,g=>{for(let i=0;i<3;i++){g.moveTo(3+i*6,-6-i*3);g.lineTo(6+i*6,-13-i*2)}},RED)},jingle(){S(GOLD,-13,8,-9,-8,0,-16,9,-8,13,8);R('#a87420',-15,6,30,5,{w:.5});O('#a87420',0,14,4,4)},hum(){ball(INK,-9,9,6,4.6,-.4);ball(INK,9,5,6,4.6,-.4);ink(3,g=>{g.moveTo(-4,8);g.lineTo(-4,-14);g.lineTo(14,-17);g.lineTo(14,4)})},hiccup(){for(const[x,y,r]of[[-8,8,8],[7,0,6],[-2,-11,4.6],[12,-13,3.4]])O('#bfe0ea',x,y,r,r)},
web(){ink(1.7,g=>{for(let i=0;i<8;i++){g.moveTo(0,0);g.lineTo(Math.cos(i*.785)*20,Math.sin(i*.785)*20)}for(const r of[7,13,19])for(let i=0;i<8;i++){const a=i*.785,b=a+.785;g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.quadraticCurveTo(Math.cos(a+.39)*r*.78,Math.sin(a+.39)*r*.78,Math.cos(b)*r,Math.sin(b)*r)}},'#7b7480');O(DARK,8,7,4,3.4)},
fingers(){S('#eab99a',-10,16,-11,-1,10,-1,10,16);strip('#eab99a',-6,2,7,-19,8);strip('#eab99a',6,2,-6,-19,8);S('#d99a78',-12,8,2,4,9,8,0,13)},tick(){tear(DGREEN,[-15,0,-9,-7,-3,1,11,-15,17,-9,-2,14])},bite(){tear('#f8d3cf',[-18,16,-18,-12,-8,-12,-6,-3,0,-2,4,-10,10,-3,18,-5,18,16]);O('#df5b67',-11,6,3,3);O('#7fa86a',8,8,3,3)},
teeth(){tear('#fdf3df',[-17,16,-17,-11,-9,-11,-8,-6,-4,-6,-3,-10,1,-6,5,-10,6,-6,10,-6,11,-11,17,-11,17,16]);ink(1.4,g=>{g.moveTo(-14,4);g.lineTo(14,4)},PINK)},sun(){O('#f3b63c',0,0,11,11);for(let i=0;i<8;i++)O('#f3b63c',Math.cos(i*.785)*16,Math.sin(i*.785)*16,3,3)},night(){O('#5b6fa8',0,0,14,14);O('#f7e6a8',0,0,11,11);O('#5b6fa8',6,-3,9,9)},
bouquet(){strip(GREEN,-5,14,-6,-4,4);strip(GREEN,5,14,7,-4,4);strip(GREEN,0,16,0,-6,4);for(const[x,y,c]of[[-8,-7,RED],[8,-7,'#f3c33f'],[0,-13,'#e98a94']]){O(c,x,y,7.4,7);O('#fffaf0',x,y,2.6,2.6)}T('#f7f0e2',-11,2,11,2,2,19,-2,19)},wilt(){strip('#8a7f63',0,16,3,-2,4);strip('#8a7f63',3,-2,-8,-10,4);O('#b9ac95',-11,-7,6.6,6)},book(){R(RED,-14,-16,28,32);R('#f7f0e2',-9,-11,18,9,{w:.5});strip(GOLD,-10,-16,-10,16,3)},lens(){strip('#8a5a2e',5,5,16,17,6);ball('rgba(200,232,240,.8)',-3,-3,12);ink(3.6,g=>g.arc(-3,-3,12,0,7),GOLD)}};
const icPic=k=>memo('i'+k,()=>k.slice(0,5)==='food_'?foodPic(k.slice(5),0):ICON[k]?bake(54,54,()=>{seed(k.length*3+k.charCodeAt(0));RW=.85;G.translate(27,27);ICON[k]();RW=1},PZ()):k==='cake'?foodPic('cake',0):PROP[k]?propPic(k):bake(4,4,()=>{}));
function icon(g,k,x,y,r){const b=icPic(k),q=r*2/Math.max(b.w*.86,b.h*.9);put(g,b,x-b.w*q/2,y-b.h*q/2,b.w*q,b.h*q)}
const roomIcon=r=>PLACES[r][1];

/* ---------- small things: what secrets leave behind, and what lies about at parties ---------- */
Object.assign(ICON,{
sprout(){O(GREEN,0,1,13,12);S('#8fb46a',-11,3,-4,-9,3,2,-3,11);S('#a9c884',10,4,5,-8,-2,1,3,11)},coat(){S('tartan',-9,-15,9,-15,18,8,11,10,9,17,-9,17,-11,10,-18,8);O(GOLD,0,-2,2,2);O(GOLD,0,6,2,2)},mop(){strip(WOOD,6,-20,-2,6,4);for(let i=-2;i<3;i++)strip('#f0e6d0',-2,4,-3+i*6,18,5)},door(){R(WOOD,-11,-18,22,36);R(WOOD2,-6,-13,12,11,{w:.5});O(GOLD,6,3,2.6,2.6)},
soup(){S(CREAM,-19,-2,19,-2,10,14,-10,14);O('#e8923a',0,-3,18,5);ball(GREEN,-5,-3,2.4,1.5);ball(GREEN,6,-4,2,1.4)},cards(){for(const[a,c]of[[-.3,RED],[.25,INK]]){G.save();G.rotate(a);R('#fffdf6',-9,-14,18,27);O(c,0,-1,4,5);G.restore()}},spoon(){strip('#b9c0c4',-1,-2,8,18,5);O('#ccd3d6',-4,-9,8,10,-.4)},comb(){R('#c97b3c',-18,-9,36,8);for(let i=0;i<7;i++)strip('#c97b3c',-15+i*5,-2,-15+i*5,10,2.8,{w:.5})},
watch(){O(GOLD,0,3,14,14);O(CREAM,0,3,10,10);strip(GOLD,0,-13,0,-18,6);ink(2,g=>{g.moveTo(0,-4);g.lineTo(0,3);g.lineTo(5,6)})},basket(){ink(4,g=>g.arc(0,-2,13,3.2,6.2),WOOD);S('#c79a63',-18,-3,18,-3,13,14,-13,14);R('gingham',-15,-7,20,9)},scales(){strip(GOLD,0,-14,0,14,4);strip(GOLD,-17,-10,17,-14,4);S('#b9c0c4',-24,2,-10,2,-13,9,-21,9);S('#b9c0c4',10,-2,24,-2,21,5,13,5);R(GOLD,-9,12,18,5)},gloves(){for(const s of[-1,1])S('#c9a0b8',s*3,14,s*3,-4,s*4,-16,s*9,-17,s*13,-13,s*14,0,s*19,-3,s*18,5,s*12,14)},
tag(){T('#f3c33f',-16,-2,-6,-13,17,-13,17,11,-6,11);O(RIM,-8,-1,3,3);G.fillStyle=INK;G.font='900 11px Arial';G.fillText('.99',-3,4)},button(){O(RED,0,0,14,14);O('#d2655a',0,0,9,9);for(const x of[-3,3])for(const y of[-3,3])ball('#5c211d',x,y,1.6)},bucket(){ink(2.4,g=>g.arc(0,-6,14,3.3,6.1),DARK);T('#8f9aa6',-15,-7,15,-7,11,15,-11,15);O('#6fa3b0',0,-7,14,4)},letter(){R('airmail',-18,-12,36,25);T(CREAM,-18,-12,18,-12,0,4);O(RED,0,2,4,4)},
onion(){S('#c9825a',0,-17,4,-8,15,3,7,15,-7,15,-15,3,-4,-8);ink(1.3,g=>{g.moveTo(0,-10);g.quadraticCurveTo(-8,3,-3,14);g.moveTo(0,-10);g.quadraticCurveTo(8,3,3,14)},'#8f5536')},mirror(){strip(GOLD,0,6,0,19,5);O(GOLD,0,-5,12,14);O('#cfe3e4',0,-5,8.6,10.6)},namecard(){T('#e2d6bb',-17,12,-13,-10,13,-10,17,12);G.fillStyle=INK;G.font='italic 700 11px Georgia';G.fillText('you?',-12,5)},can(){S(BLUE,-9,-7,9,-7,10,13,-10,13);strip(BLUE,8,6,20,-8,5);ink(3,g=>g.arc(-10,2,7,1.6,4.7),BLUE)},
shoe(){S(RED,-17,-12,-7,-12,-2,0,15,3,18,11,-6,9,-8,14,-13,14,-14,4)},confetti(){for(let i=0;i<13;i++)O([RED,GOLD,BLUE,GREEN][i&3],Math.cos(i*2.4)*i*1.4,Math.sin(i*2.4)*i*1.3,3.6,3)},ring(){ink(4,g=>g.arc(0,5,10,0,7),GOLD);O('#c9825a',0,-10,7,6)},fork(){strip('#b9c0c4',0,0,0,19,5);R('#b9c0c4',-8,-6,16,7);for(const x of[-6,0,6])strip('#b9c0c4',x,-5,x,-18,3.4)},
whistle(){S('#8f9aa6',-16,-8,8,-8,16,0,10,12,-2,11,-6,1,-16,1);O(DARK,6,3,4,4)},lunch(){R('#c79a63',-14,-10,28,24);T('#a87b4e',-14,-10,-9,-17,9,-17,14,-10);G.fillStyle=INK;G.font='900 8px Arial';G.fillText('MINE',-11,6)},pillow(){S('#f7f3ea',-19,-11,0,-9,19,-11,16,2,19,13,0,11,-19,13,-16,2);O(BLUE,0,1,4,4)},timetable(){R('news',-13,-18,26,35);R(RED,-13,-18,26,8,{w:.4})},
feather(){S('#d9775f',-12,17,-14,-2,4,-20,12,-14,2,4);ink(1.4,g=>{g.moveTo(-12,17);g.quadraticCurveTo(-6,0,8,-15)},CREAM)},fan(){for(let i=-3;i<4;i++)strip(i%2?PINK:CREAM,0,14,Math.sin(i*.33)*25,14-Math.cos(i*.33)*29,8,{w:.6})},key(){ink(4,g=>g.arc(-8,-6,7,0,7),GOLD);strip(GOLD,-3,-1,15,14,4.4);strip(GOLD,9,9,14,4,4)},nosemask(){for(const s of[-1,1])ink(3,g=>g.arc(s*10,-5,7.5,0,7));S('#eab99a',-3,-3,3,-3,8,10,0,13,-8,10);for(const s of[-1,1])S(DARK,0,13,s*13,10,s*15,17,0,17)},
skull(){O('#f1e6cc',0,-3,14,13);R('#f1e6cc',-7,6,14,10);for(const s of[-1,1])O(PINK,s*6,-3,4,4);ink(2,g=>{g.moveTo(-4,11);g.quadraticCurveTo(0,14,4,11)})},rope(){for(let i=0;i<3;i++)ink(5,g=>g.ellipse(0,-8+i*8,15,6,0,0,7),i%2?'#c9a56b':'#b08a50')},program(){R(RED,-13,-17,26,34);O(GOLD,0,-3,7,7);R(CREAM,-9,8,18,4,{w:.4})},moustache(){strip(WOOD,0,2,0,20,3.4);for(const s of[-1,1])S(DARK,0,-6,s*9,-10,s*20,0,s*17,-9,s*10,4,0,2)},
sock(){S('stripe',-8,-17,6,-17,6,3,17,9,12,17,-6,14)},candle(){R(PINK,-5,-6,10,24);O('#f7cf5a',0,-13,4.4,7)},rattle(){strip(CREAM,0,4,0,19,5);O(BLUE,0,-5,12,12);O(GOLD,-3,-7,4,4)},balloon(){O('#d8415a',0,-6,13,15);T('#d8415a',-3,8,3,8,0,12);ink(1.4,g=>{g.moveTo(0,12);g.quadraticCurveTo(6,16,0,21)})},
cork(){S('#c79a63',-9,2,-7,16,7,16,9,2);O('#d9b27c',0,-4,12,9)},hourglass(){R(WOOD,-12,-18,24,5);R(WOOD,-12,14,24,5);T('#dff0f0',-10,-13,10,-13,0,1);T('#dff0f0',-10,14,10,14,0,-1);T('#e8c46a',-7,14,7,14,0,5)},radish(){S('#d8415a',-10,-4,0,-10,10,-4,5,8,0,18,-5,8);strip(GREEN,-2,-8,-8,-19,5);strip(GREEN,2,-8,7,-20,5)},year(){T(GOLD,-16,10,0,-19,16,10);O(RED,0,-17,5,5);R(CREAM,-17,8,34,6,{w:.5})},
rosette(){T('#8f2f35',-9,4,-1,6,-4,22,-8,17,-13,20);T('#8f2f35',9,4,1,6,4,22,8,17,13,20);O(RED,0,-4,17,17);O(GOLD,0,-4,11,11);O('#fff3cf',0,-4,5,5)},norosette(){T('#c9bda6',-9,4,-1,6,-4,22,-8,17,-13,20);T('#c9bda6',9,4,1,6,4,22,8,17,13,20);O('#c9bda6',0,-4,17,17);O('#ddd2bd',0,-4,11,11)},medal(){T(RED,-9,-19,9,-19,3,0,-3,0);O(GOLD,0,6,11,11);G.fillStyle='#7a5414';G.font='900 11px Georgia';G.fillText('3',-3,10)},fish(){S(BLUE,-13,0,0,-10,14,0,0,9);T(BLUE,-10,0,-21,-9,-20,9);ball(INK,7,-2,2)},pen(){strip(DARK,-10,-14,8,8,7);T(GOLD,5,10,11,5,15,16)},rubber(){S('#f3c33f',-15,2,-3,0,4,2,14,-3,15,7,5,13,-9,12);O('#f3c33f',6,-7,8,8);T('#e98a2f',12,-8,20,-5,12,-3)},
half(){R('#f8d3cf',-14,-4,28,16);T('#fdf3df',-14,-4,-14,-17,-2,-17,4,-11,2,-4);R('#cfc6b4',-19,12,38,4,{w:.5})},plate(){O('#e4ddce',0,5,20,9);O('#fbf6ea',0,4,13,5);for(const[x,y]of[[-5,3],[3,5],[7,2]])O(PINK,x,y,2,1.6)},horn(){S(GOLD,-19,-3,-4,-5,12,-14,14,13,-4,4,-19,2);O('#a87420',13,0,4,12)}});
// four to find at each party: picture, what it is
const GIFTS=[['shoe','One dancing shoe. The other is still dancing.'],['confetti','Confetti, used once.'],['ring','A ring with an onion. She said yes.'],['fork','The good fork. There is only one.'],
['whistle','A whistle that only cows can hear.'],['lunch','Somebody\'s lunch. It says whose.'],['pillow','A pillow that has seen every station.'],['timetable','A timetable of what might happen.'],
['feather','A feather from a hat from a bird from a hat.'],['fan','A fan. It likes your work.'],['key','A key to a door that is painted on.'],['nosemask','A nose. Not yours.'],
['skull','Practice skull. Knows all the words.'],['rope','The rope that holds up the moon.'],['program','A program, signed by nobody.'],['moustache','A spare moustache, for emergencies.'],
['sock','The shared sock.'],['candle','Candle number 2 of 81.'],['rattle','A rattle. It only says maybe.'],['balloon','A balloon that is tired now.'],
['cork','The cork that hit the clock.'],['hourglass','An hour, slightly used.'],['radish','A radish. It was there both times.'],['year','A hat from next year.'],
['medal','Third prize for modesty.'],['fish','It was THIS big.'],['pen','A pen that only writes "honest".'],['rubber','He says he is a swan.']];

/* ---------- sound ---------- */
let AC=null,OUT=null,MUS=null,NOISE=null,muted=false;
function wake(){if(muted)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=.5;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.5;MUS.connect(OUT);NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended'){const p=AC.resume();p&&p.catch(()=>{})}}catch(e){AC=null}}
const on=()=>AC&&!muted&&AC.state==='running';
function tone(f,t,l,v=.2,type='triangle',to,dest){if(!on())return;const a=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+l);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0008,a+l);o.connect(g);g.connect(dest||OUT);o.start(a);o.stop(a+l+.03)}
function hiss(t,l,v,f,q=1,type='bandpass',to){if(!on())return;const a=AC.currentTime+t,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,a);if(to)b.frequency.exponentialRampToValueAtTime(to,a+l);g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0008,a+l);s.connect(b);b.connect(g);g.connect(OUT);s.start(a,Math.random()*.6);s.stop(a+l+.02)}
const VOICE=id=>180+((id*67)%11)*26;
const snd=(k,p)=>{if(!on())return;switch(k){
 case'press':hiss(0,.05,.25,2400,1);break;case'pick':hiss(0,.09,.4,3200,.8);tone(520,0,.1,.09);break;case'drop':hiss(0,.08,.3,1500,.8);break;
 case'found':hiss(0,.14,.4,3600,.7);[0,4,7,12].forEach((n,i)=>tone(523*2**(n/12),i*.055,.25,.13));break;case'gift':[0,7,12,16,19].forEach((n,i)=>tone(587*2**(n/12),i*.07,.4,.12,'sine'));break;
 case'talk':{const f=VOICE(p);for(let i=0;i<5;i++)tone(f*(1+((i*7+p)%5)*.09),i*.075,.08,.11,p%3?'triangle':'square',f*(.9+((i*3+p)%4)*.12));break}
 case'rip':for(let i=0;i<9;i++)hiss(i*.032,.05,.55-.03*i,1500+i*330,1.6);tone(170,.3,.3,.25,'triangle',80);break;case'stamp':tone(130,0,.14,.5,'sine',60);hiss(0,.06,.4,900,1);break;case'tick':tone(660+(p||0)*70,0,.12,.14);tone(990+(p||0)*105,.05,.2,.12);break;
 case'tie':tone(330,0,.2,.14,'sawtooth',311);tone(349,.03,.3,.12,'sawtooth',340);break;case'no':tone(196,0,.09,.13);tone(174,.1,.13,.12);break;case'nod':tone(330,0,.1,.12);tone(392,.1,.16,.12);break;
 case'dark':tone(420,0,.35,.25,'sine',60);hiss(0,.08,.4,500,1);break;case'chomp':hiss(0,.07,.6,1300,1.4);hiss(.05,.09,.4,700,1);tone(150,.03,.08,.2,'sine',90);break;case'gasp':for(let i=0;i<4;i++)tone(300+i*70,i*.02,.28,.09,'triangle',620+i*90);hiss(0,.28,.16,1800,.6,'bandpass',3600);break;
 case'hush':hiss(0,.25,.5,2600,3,'bandpass',300);tone(440,0,.3,.16,'sawtooth',110);break;case'drum':for(let i=0;i<22;i++)hiss(i*.048,.04,.1+i*.016,260,1.2,'lowpass');break;
 case'win':hiss(0,.7,.5,5000,.5,'highpass');[0,4,7,12,16,19,24].forEach((n,i)=>{tone(392*2**(n/12),i*.085,.5,.17);tone(196*2**(n/12),i*.085,.5,.1,'square')});tone(98,.6,.9,.35,'triangle');break;
 case'wrong':tone(311,0,.3,.17,'sawtooth',294);tone(294,.3,.3,.17,'sawtooth',277);tone(277,.6,.6,.17,'sawtooth',185);break;case'step':hiss(0,.03,.13,700,1.5);break;case'page':hiss(0,.16,.35,1800,.7,'bandpass',4200);break;
 case'sneeze':hiss(0,.12,.16,900,2,'bandpass',1800);hiss(.2,.22,.5,2800,.8,'bandpass',900);break;case'squeak':tone(900,0,.09,.14,'sine',1500);tone(1000,.14,.09,.12,'sine',1700);break;case'jingle':for(let i=0;i<5;i++)tone(2100+(i*577)%900,i*.045,.25,.06,'sine');break;case'hum':[0,4,2].forEach((n,i)=>tone(262*2**(n/12),i*.17,.22,.14,'sine'));break;case'hiccup':tone(300,0,.07,.24,'sine',760);break;
 case'giggle':for(let i=0;i<5;i++)tone(1100+(i%2)*260,i*.08,.09,.07,'sine',1500);break;case'cross':tone(880,0,.12,.07,'sine',1320);break;case'boing':tone(200,0,.3,.2,'sine',520);break}};
/* the band: oom-pah with a tune over it, another for each party */
const TUNES=[{bpm:168,m:3,key:55,ch:[0,5,7,0,9,2,7,0]},{bpm:208,m:2,key:50,ch:[0,0,5,0,7,5,0,7]},{bpm:152,m:3,key:45,min:1,ch:[0,8,5,7,0,3,7,0]},{bpm:132,m:4,key:48,min:1,ch:[0,5,0,7,8,3,7,0]},{bpm:196,m:2,key:57,ch:[0,7,0,5,0,7,5,0]},{bpm:146,m:4,key:53,ch:[0,9,5,7,0,9,2,7]},{bpm:118,m:4,key:43,min:1,ch:[0,0,5,0,8,7,0,7]}];
let beat=0,next=0,mel=0,MR=rng(3);
function band(dt,p,vol){if(!on())return;MUS.gain.setTargetAtTime(vol,AC.currentTime,.12);const T=TUNES[p%7],d=60/T.bpm;if(next<AC.currentTime-.3)next=AC.currentTime+.05;while(next<AC.currentTime+.12){const at=next-AC.currentTime,bar=beat/T.m|0,b=beat%T.m,c=T.ch[bar%8],f=n=>440*2**((T.key+n-69)/12),third=T.min?(c===0||c===5?3:4):(c===9||c===2?3:4);
  if(b===0)tone(f(c-(bar%2&&c?5:0)),at,d*.95,.3,'triangle',0,MUS);else if(T.m===3||b%2)for(const n of[0,third,7])tone(f(c+12+n),at,d*.4,.065,'sawtooth',0,MUS);
  const sc=T.min?[0,2,3,5,7,8,11,12]:[0,2,4,5,7,9,11,12],sec=(bar>>3)%4;if(sec!==3){if(beat%(T.m*8)===0)MR=rng(p*50+(sec%2)*9+1);const q=MR();if(b===0){const ct=[c,c+third,c+7][MR()*3|0]%12;mel=ct+(MR()<.4?12:0)}else mel=sc[Math.max(0,Math.min(7,sc.findIndex(x=>x>=mel%12)+(MR()<.5?-1:1)))]+(mel>11?12:0);if(q<.82||b===0){tone(f(mel+24),at,d*(q<.2?1.5:.8),.1,sec?'square':'triangle',0,MUS);if(q>.68)tone(f(mel+26),at+d/2,d*.4,.06,'triangle',0,MUS)}}
  beat++;next+=d}}

/* ---------- where things are ---------- */
const $=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d');const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<0?0:t>1?1:1-(1-t)**3,back=t=>t<=0?0:t>=1?1:1+2.7*(t-1)**3+1.7*(t-1)**2;
let W=390,H=844,ST=0,SB=0,U=1,RX=390,OX=0,FY=560,TT=600,ROWS=2,GS=1,AIR=400,CW=60,CH=74,capD=2,KC=1,HK=1,WIDE=0;
const calm=window.matchMedia('(prefers-reduced-motion: reduce)');
const TOP=()=>ST+6;
function size(){W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle($('probe'));ST=parseFloat(p.paddingTop)||0;SB=parseFloat(p.paddingBottom)||0;const d=Math.min(capD,window.devicePixelRatio||1);if(d!==D||cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){D=d;spr.clear();cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
 document.documentElement.style.setProperty('--st',ST+'px');document.documentElement.style.setProperty('--sb',SB+'px');const room=H-SB-ST;WIDE=W>=760&&W>H*1.05?1:0;KC=WIDE?clamp(room/620,1,1.6):W>=600?1.3:1;HK=WIDE?clamp(room/600,1,1.7):W>=600?1.3:1;CW=60*KC;CH=74*KC;RX=Math.min(W,Math.max(560,W/(Z?Z.E.R:3)));ROWS=!WIDE&&room>600?2:1;TT=H-SB-52-ROWS*(CH+7);
 U=RX/390;FY=TT-16;AIR=(FY-ST-84*HK)/U;if(AIR<215){U*=Math.max(.5,AIR/215);AIR=(FY-ST-84*HK)/U}RX=390*U;GS=clamp(AIR/265,.72,1.32);OX=W/2;spr.forEach((v,k)=>{if(k[0]==='R')spr.delete(k)})}
const RW2=390;// a room is this wide, in its own units
/* ---- letters cut from newspapers ---- */
const FONTS=['900 S Georgia,serif','900 S Arial Black,Arial,sans-serif','italic 700 S Georgia,serif','700 S Courier New,monospace','900 S Impact,Arial Narrow,sans-serif'],CHIP=[['#f6efdc','#2b2320'],['#2b2320','#f6efdc'],['#c23b3b','#fff6e2'],['#f3c33f','#2b2320'],['#a9cdd0','#1f3a44'],['#f8d3cf','#7a2430'],['news2','#2b2320']];
sheet('news2','#e4dbc4',(g,r)=>words(g,r,0,3,160,156,'rgba(90,80,66,.35)'));
function cutText(s,px,maxW){return memo('t'+s+px+'|'+(maxW|0),()=>{const g0=ctx;const r=rng(s.length*13+s.charCodeAt(0)),L=[];let lines=[[]],x=0;const wordsL=s.split(' ');g0.save();const M=(ch,f)=>{g0.font=f;return g0.measureText(ch).width};
 for(const w of wordsL){const cs=[...w].map(ch=>{const f=FONTS[r()*5|0].replace('S',px*(.88+r()*.22)+'px');return{ch,f,w:M(ch,f)+px*.3,c:CHIP[r()*7|0],a:(r()-.5)*.16,y:(r()-.5)*px*.12}}),ww=cs.reduce((a,c)=>a+c.w,0);if(x&&x+ww>maxW){lines.push([]);x=0}lines[lines.length-1].push(cs);x+=ww+px*.36}g0.restore();
 const lh=px*1.36,wid=l=>l.reduce((a,cs)=>a+cs.reduce((q,c)=>q+c.w,0),0)+(l.length-1)*px*.36,w=Math.max(...lines.map(wid));return bake(w+12,lines.length*lh+10,()=>{seed(s.length+9);RW=.62;lines.forEach((l,i)=>{let x=6+(w-wid(l))/2;const y=5+i*lh+lh/2;for(const cs of l){for(const c of cs){G.save();G.translate(x+c.w/2,y+c.y);G.rotate(c.a);R(c.c[0],-c.w/2+.6,-px*.58,c.w-1.2,px*1.16);G.fillStyle=c.c[1];G.font=c.f;G.textAlign='center';G.textBaseline='middle';G.fillText(c.ch,0,px*.05);G.restore();x+=c.w}x+=px*.36}});RW=1},D)})}
function cutAt(g,s,px,x,y,maxW,k=1){const b=cutText(s,px,maxW||W-30);put(g,b,x-b.w*k/2,y-b.h*k/2,b.w*k,b.h*k);return b}
/* plain words, on several lines */
const SERIF='Georgia,"Times New Roman",serif';
function wrap(g,s,font,w){g.font=font;const o=[];let l='';for(const q of s.split(' ')){const n=l?l+' '+q:q;if(g.measureText(n).width>w&&l){o.push(l);l=q}else l=n}o.push(l);return o}
function para(g,s,x,y,w,px,c=INK,o={}){const font=(o.it?'italic ':'')+(o.b?'700 ':'')+px+'px '+SERIF,L=wrap(g,s,font,w);g.fillStyle=c;g.textAlign=o.left?'left':'center';g.textBaseline='middle';L.forEach((l,i)=>g.fillText(l,x,y+i*px*1.25));return L.length*px*1.25}
// one line, as large as fits
function cutFit(g,s,px,x,y,maxW,k){let b;while((b=cutText(s,px,9999)).w>maxW&&px>12)px--;return cutAt(g,s,px,x,y,9999,k)}
// a torn sheet of a given size
const slip=(w,h,p='#f7f0e2',k='')=>memo('s'+Math.round(w)+'x'+Math.round(h)+p+k,()=>bake(w+16,h+16,()=>{seed(Math.round(w*3+h));G.translate(8,7);if(k==='bub')tear(p,bend([4,0,w-4,0,w,h*.3,w-1,h-4,w*.5,h,4,h-2,0,h*.4],5));else R(p,0,0,w,h)},D));
const slipAt=(g,x,y,w,h,p,k)=>{const b=slip(w,h,p,k);put(g,b,x-8,y-7)};

/* ---- cards ---- */
const who=(E,g)=>E.g[g];
function cardPic(E,K,c){const said=!isThing(c),neg=isNeg(E,K,c),sure=said&&isFact(E,K,c)&&!neg,key='c'+E.seed+E.p+'.'+E.ev+(c.i===undefined?[c.k,c.g,c.r,c.s||0,c.parts].join('_'):c.i)+(neg?'n':'')+(sure?'y':'');return memo(key,()=>bake(70,84,()=>{seed((c.i||0)*5+3);RW=.75;const w=60,h=74;G.translate(5,4);
 if(c.k==='tooth'){R('#fffdf6',2,4,w-4,h-10);const n=c.parts.length;G.save();G.translate(w/2,h/2-2);if(n<7){for(let i=0;i<n;i++){const a=i*2.4,r=n>1?4+i*2.6:0;icon(G,'tiny',Math.cos(a)*r,Math.sin(a)*r,n>1?11:17)}}else icon(G,'tiny',0,0,24);G.restore();RW=1;return}
 if(said)tear(sure?'#e3efd2':neg?'#ecd9d2':'#fbf6ea',bend([3,2,w-3,1,w,h*.3,w-1,h-14,w*.6,h-10,w*.42,h-10,6,h-1,14,h-12,1,h-16,0,h*.3],4));else if(c.k==='photo'){R('#fffdf6',1,2,w-2,h-8);R('#cfdcd8',5,6,w-10,h-30,{w:.3})}else if(c.k==='so')R('#f3d98a',1,2,w-2,h-6);else{tear('#cfae7e',[2,12,13,1,w-2,1,w-2,h-6,2,h-6]);O(RIM,12,11,2.6,2.6)}
 const gx=w/2,gy=c.k==='photo'?26:25;const face=(g,x,y,r,mo)=>drawHead(G,E.g[g],x,y,r,mo||'shut'),twin=g=>E.party.twins&&GUESTS[E.g[g]].twin>=0&&c.k!=='me'&&c.k!=='so';
 switch(c.k){case'me':face(c.by,gx,gy,22,'smile');break;case'so':case'crumb':face(c.g,gx-(c.k==='crumb'?5:0),gy,20);if(c.k==='crumb')crumbs(G,gx+15,gy+8,9);break;
 case'saw':case'blame':if(twin(c.g)&&GUESTS[E.g[c.g]].twin>=0){const id=E.g[c.g]&~1;drawHead(G,id,gx-9,gy,16,'shut');drawHead(G,id^1,gx+11,gy+1,16,'shut');G.fillStyle=RED;G.font='900 15px Georgia';G.textAlign='center';G.fillText('?',gx+1,gy-10)}else face(c.g,gx,gy,20,c.k==='blame'?'chew':0);break;
 case'miss':{const t=twin(c.g);if(t){const id=E.g[c.g]&~1;drawHead(G,id,gx-9,gy,16,'shut');drawHead(G,id^1,gx+11,gy+1,16,'shut')}else face(c.g,gx,gy,20);cross(gx,gy,17);break}
 case'alone':for(const x of[-12,12])ghost(gx+x,gy+2,10);ghost(gx,gy-3,12);cross(gx,gy,17);break;
 case'trait':case'lost':icon(G,c.tr,gx,gy,c.k==='lost'?17:19);break;case'pass':face(c.g,gx,gy-1,17);arrow(gx,gy+17,c.d);break;
 case'scrap':scrap(G,GUESTS[E.g[c.g]].paper,gx,gy+1,17,c.i||0);break;case'photo':face(c.g,gx-12,gy,15,'smile');face(c.h,gx+12,gy+1,15,'smile');break;case'empty':icon(G,'web',gx,gy,19);break;
 case'count':{const n=c.n;if(!n)icon(G,'web',gx,gy,19);for(let i=0;i<n;i++)cup(gx+(i-(n-1)/2)*(n>3?13:17)-2,gy+(i%2)*3);G.fillStyle=INK;G.font='900 13px Georgia';G.textAlign='center';G.fillText('= '+n,gx,gy+20);break}
 case'bite':icon(G,'bite',gx-9,gy-6,14);icon(G,c.tr,gx+10,gy+9,12);break}
 // where
 const r=c.k==='blame'?E.cr:c.r;if(r!==undefined){O(c.k==='crumb'||c.k==='blame'?'#f8d3cf':'#fffaf0',w-17,h-20,14.5,14.5);icon(G,roomIcon(E.rooms[r]),w-17,h-20.5,12.5)}if(c.k==='bite')icon(G,'cake',w-17,h-20,12);
 if(said&&c.k!=='me'){O('#fffaf0',14,h-19,12,12);drawHead(G,E.g[c.by],14,h-19.5,11.5,'talk0')}
 if(E.slots>1&&c.s!==undefined&&c.k!=='bite'){O(c.s?'#34466b':'#f3c33f',11,11,10.5,10.5);G.fillStyle=c.s?'#fffaf0':INK;G.font='900 15px Georgia';G.textAlign='center';G.textBaseline='middle';G.fillText(c.s?'2':'1',11,11.5);G.textBaseline='alphabetic'}
 if(neg){ink(3.4,g=>{g.moveTo(8,8);g.lineTo(w-8,42);g.moveTo(w-8,8);g.lineTo(8,42)},'rgba(184,50,42,.85)')}if(sure){icon(G,'tick',w-9,8,8)}RW=1},Math.min(4,D*2)))}
const cross=(x,y,r)=>ink(4,g=>{g.moveTo(x-r,y+r*.8);g.lineTo(x+r,y-r*.8)},'rgba(184,50,42,.9)'),ghost=(x,y,r)=>{ball('#b9b0a2',x,y-r*.35,r*.52,r*.6);S('#b9b0a2',x-r*.8,y+r,x-r*.6,y+r*.3,x+r*.6,y+r*.3,x+r*.8,y+r)},arrow=(x,y,d)=>{const s=d>0?1:-1;tear(RED,[x-s*14,y-3,x+s*3,y-3,x+s*3,y-8,x+s*15,y,x+s*3,y+8,x+s*3,y+3,x-s*14,y+3])};
const scrap=(g,p,x,y,r,n)=>{const o=G;G=g;seed(n+31);tear(p,[x-r,y-r*.5,x-r*.3,y-r,x+r*.6,y-r*.8,x+r,y,x+r*.5,y+r*.9,x-r*.4,y+r*.7,x-r*.9,y+r*.4],{ox:x-40-n*9,oy:y-30});G=o};
ICON.tiny=()=>{// small teeth: far too small for any guest
 tear('#f8d3cf',[-19,15,-19,-13,-9,-14,-7,-8,-4,-11,-1,-7,2,-11,5,-7,8,-12,10,-14,19,-13,19,15]);ink(1.2,g=>{g.moveTo(-8,-1);for(let i=0;i<5;i++)g.lineTo(-6+i*3.4,i%2?-1:2)},'#a5525c')};
/* ---- a room: wall, floor, sign and paper chains, baked once ---- */
function roomPic(E,i){const id=E.rooms[i];return memo('R'+id+Math.round(AIR)+(i===0?'a':'')+(i===E.R-1?'z':''),()=>{const up=Math.ceil(FY/U)+4,dn=Math.ceil((H-FY)/U)+4,s=SCENE[id],b=bake(RW2+8,up+dn,()=>{seed(id.length*7+id.charCodeAt(2));G.translate(4,up);RW=1.2;
  G.fillStyle=paint(G,s[0]);G.fillRect(-4,-up,RW2+8,up);let q=G.createLinearGradient(0,-up,0,0);q.addColorStop(0,'rgba(40,25,30,.34)');q.addColorStop(.35,'rgba(40,25,30,0)');q.addColorStop(1,'rgba(255,240,210,.12)');G.fillStyle=q;G.fillRect(-4,-up,RW2+8,up);
  const out=/w_night|w_sky/.test(s[0])&&!/bath|green/.test(id);if(out){for(let k=0;k<3;k++){const y=-70-k*16,p=[-10,-20];for(let x=-10;x<=RW2+10;x+=26)p.push(x,y-Math.abs(j(26))-8);p.push(RW2+10,-20);tear(k?'#7f9b86':'#93ada0',p,{w:.9})}}
  else{R('#efe2c6',-14,-56,RW2+28,24,{w:.8});R(WOOD,-14,-60,RW2+28,6,{w:.6})}
  tear(s[1],[-14,-34,RW2+14,-36,RW2+14,dn+10,-14,dn+10]);q=G.createLinearGradient(0,-36,0,60);q.addColorStop(0,'rgba(40,20,15,.3)');q.addColorStop(.4,'rgba(40,20,15,0)');G.fillStyle=q;G.fillRect(-4,-36,RW2+8,100);
  // paper chain or bunting, high up
  const y0=-AIR+4;for(let x=6,n=0;x<RW2-4;x+=19,n++){const y=y0+Math.sin((x%130)/130*3.14)*17,c=[RED,GOLD,'#4f8f8b',PINK,CREAM][n%5];T(c,x-8,y,x+8,y+1,x,y+18)}
  // the sign of the place
  const sy=y0+44;strip(WOOD2,RW2/2-24,y0+8,RW2/2-24,sy-18,2.6,{w:.5});strip(WOOD2,RW2/2+24,y0+8,RW2/2+24,sy-18,2.6,{w:.5});R('#f7ecd0',RW2/2-36,sy-25,72,54);R('#fffaf0',RW2/2-31,sy-20,62,44,{w:.4});icon(G,roomIcon(id),RW2/2,sy+2,21);
  // torn at both ends, so a room is a sheet of its own
  for(const e of[0,1]){const p=[];for(let y=-up;y<=dn;y+=9)p.push((e?RW2+4:-4)+(e?-1:1)*(3+Math.abs(j(3))),y);p.push(e?RW2+20:-20,dn,e?RW2+20:-20,-up);tear(RIM,p,{w:.7})}RW=1},Math.min(D*U,2.4));b.up=up;return b})}
const SPOT=[[50,-30],[118,0],[272,0],[340,-30]];
// where a thing stands: x, y (its foot, or its nail), size
function spotAt(room,i){const k=SCENE[room][2+i],q=PROP[k],[x]=SPOT[i],z=clamp(GS*.92,.78,1.12);return{k,x,y:q[3]?-AIR+(AIR>330?96:58)+(AIR>400?20:0):-30,z,w:q[0]*z,h:q[1]*z,wall:q[3]}}

/* ---------- an evening ---------- */
const KEY='nobody-ate-the-cake-1',OKEY='nobody-ate-the-cake-options';
let m=null,Z=null,cam=1,camTo=1,drag=0,clock=0,SPEED=1,asleep=false,held=false,page=null,hits=[],press=null,later=[],fx=[],bub=null,hand=null,still0=0,flash=0,shake=0,tray0=0,NOSAVE=false;
const after=(t,f)=>later.push({t,f});
const store=(k,v)=>{try{if(v===undefined){const s=localStorage.getItem(k);return s?JSON.parse(s):null}localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
const born=()=>({v:1,seed:Math.random()*1e6|0,done:Array(EVENINGS.length).fill(0),gifts:[],secrets:[],met:[],ate:[],teeth:0,fin:0,dares:Array(7).fill(0),more:Array(7).fill(0),plays:0,know:{},cur:null});
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,ints=(a,n)=>Array.isArray(a)?[...new Set(a.filter(v=>int(v,0,n-1)))]:[];
function repair(o){const b=born();if(!o||typeof o!=='object'||Array.isArray(o))return b;if(int(o.seed,0,1e6))b.seed=o.seed;const L=(k,n,max)=>{if(Array.isArray(o[k]))for(let i=0;i<n;i++)if(int(o[k][i],0,max))b[k][i]=o[k][i]};L('done',EVENINGS.length,3);L('dares',7,3);L('more',7,99999);
 b.gifts=ints(o.gifts,GIFTS.length);b.secrets=ints(o.secrets,24);b.met=ints(o.met,24);b.ate=ints(o.ate,24);b.fin=int(o.fin,0,2)?o.fin:0;b.plays=int(o.plays,0,1e9)?o.plays:0;if(o.know&&typeof o.know==='object')for(const k of['talk','pair','slide','press','accuse','prop'])if(o.know[k])b.know[k]=1;
 // an evening is open when the one before it is done
 for(let i=0,ok=true;i<b.done.length;i++){if(!ok)b.done[i]=0;if(!b.done[i])ok=false}b.teeth=range(7).filter(p=>b.done[p*4+3]).length;if(!b.done[LAST]&&b.fin)b.fin=0;for(let p=0;p<7;p++){if(!b.done[p*4+3])b.dares[p]=0;if(!b.fin)b.more[p]=0}b.cur=o.cur&&typeof o.cur==='object'?o.cur:null;return b}
function save(){if(!m||NOSAVE)return;m.cur=Z&&Z.ph==='play'&&!Z.over?{e:Z.free?{p:Z.E.p,l:Z.free-1}:Z.E.ev,dare:Z.dare?1:0,seed:Z.E.seed,found:Z.order,gone:Z.K.cards.filter(c=>c.gone&&c.i!==undefined).map(c=>c.i),so:Z.K.cards.filter(c=>c.k==='so').map(c=>[c.g,c.r,c.s||0,c.gone?1:0]),hon:Z.K.hon,fib:Z.K.fib,safe:Z.K.safe,ok:Z.K.ok,ties:Z.K.ties,conf:Z.conf,small:Z.small,fl:Z.flowers,looks:Z.looks===undefined?-1:Z.looks,gift:Z.gift?1:0,tooth:Z.tooth||0,cam:camTo}:null;store(KEY,m)}
const nextEvening=()=>{const i=m.done.findIndex(x=>!x);return i<0?LAST:i};
const ME=['I was AT.','AT. All along.','Me? AT.','AT, minding my own business.','AT, bumping into things.'],cap=s=>s[0].toUpperCase()+s.slice(1);
const nm=g=>GUESTS[Z.E.g[g]].n,first=g=>nm(g).replace(/^(Aunt|Major|Madame|Mr\.|Nana|Captain|Cousin|Dr\.|Lady|Baron|Miss|Chef) /,'').split(' ')[0];
const TRAITW={hat:'a hat',glasses:'glasses',tache:'a mustache',beads:'beads',flower:'a flower',sneeze:'a sneeze',squeak:'squeaky shoes',jingle:'jingling',hum:'humming',hiccup:'a hiccup'};
function sayText(c){const E=Z.E,P0=PLACES[E.rooms[c.r]],pl=(P0[2]||'in')+' '+P0[0],when=E.slots>1?(c.s?' The second time.':' The first time.'):'',fc=E.party.fibs,tw=c.g!==undefined&&E.party.twins&&GUESTS[E.g[c.g]].twin>=0,h=c.g===undefined?'':tw?(['a Marrow','a Sloe','a Tansy'][(E.g[c.g]-18)>>1]):first(c.g);
 switch(c.k){case'me':if(fc)return['I ate it. All of it!','It was me. Obviously.','Me! I did it. With a spoon.','I ate it twice.','Guilty! Ask anybody.'][(c.by+E.seed)%5];return cap(ME[(c.by+E.seed+(c.s||0)*2)%5].replace('AT',pl)).replace('Me? '+pl,'Me? '+cap(pl))+when;case'saw':return fc?`I saw ${h} ${pl}.`:tw?`${cap(h)} was with me. One of the two.`:`${h} was with me ${pl}.`+when;case'alone':return'Nobody else was there.'+when;case'miss':return tw?`${cap(pl)}? No ${['Marrows','Sloes','Tansys'][(E.g[c.g]-18)>>1]} there.`:`${h}? Not ${pl}. I was there.`+when;
 case'trait':return E.party.hear?`In the dark I heard ${TRAITW[c.tr]}.`:fc?`Somebody with ${TRAITW[c.tr]} was ${pl}.`:`Somebody with ${TRAITW[c.tr]} was there.`;case'pass':return`${h} squeezed past me. That way!`;case'blame':return`It was ${h}! At the cake! Ask anybody!`}return''}
const SQUIRM=['I would like to leave now.','Those are not crumbs. That is my skin.','Hic. Excuse me. Hic.','What cake? Which cake? It was dry anyway.','My lawyer is also a coat.','I never. Not all of it. I never.'],HURT=['Me?! I brought a salad!','I have never been so insulted. Today.','Well! I am telling the band.','I do not even like cake. Much.','You are very small and very wrong.','My mother is at this party!'];

function start(e,o={}){const dare=o.dare,free=o.free;for(const k of spr.keys())if(k[0]==='c'||k[0]==='t'&&k!=='table'&&k!=='topper')spr.delete(k);fx=[];later=[];bub=null;hand=null;press=null;const seed=o.seed===undefined?(m.seed+m.plays*37+(typeof e==='number'?e:e.p)*11)%1000003:o.seed;const E=make(e,seed,dare),n=E.n;E.last=E.ev===LAST;
 Z={E,K:fresh(E),ph:'before',t:0,dare:dare?1:0,free:free||0,order:[],conf:Array(n).fill(0),small:range(n).map(g=>g*7%3),flowers:3,looks:E.looks,gift:0,page:0,pick:null,pair:null,sel:-1,mood:Array(n).fill(0),pop:Array(n).fill(9),hush:null,tell:null,tellT:16,sneak:0,over:0,since:0,spots:{},you:{x:60,r:E.cr,tx:60,hop:0},tooth:0,A:range(n).map(g=>({r:E.cr,x:0,y:0,tr:E.cr,tx:0,ty:0,act:'dance',t:g*1.7,wait:0,dir:1}))};
 cam=camTo=E.cr;size();crowd(1);for(const g of E.g)if(!m.met.includes(g))m.met.push(g);page=null;clock=Math.max(clock,1);return Z}
// everybody round the cake
function crowd(now){const n=Z.E.n;Z.A.forEach((a,g)=>{const k=n<2?.5:g/(n-1);let x=36+k*318;if(n<=4)x=(n===3?[54,258,336]:[46,122,266,340])[g];const y=Z.fin||g%2||n>4&&Math.abs(x-195)<80?-24:-3;if(now){a.r=a.tr=Z.E.cr;a.x=a.tx=x;a.y=a.ty=y}else{if(a.r!==Z.E.cr){a.x=a.r<Z.E.cr?-30:420;a.r=Z.E.cr}a.tr=Z.E.cr;a.tx=x;a.ty=y}a.home=x})}
const SEATS=[[196,-3],[118,-20],[274,-20],[72,-4],[320,-4]],CAKESEATS=[[58,-3],[196,-27],[330,-3]];
// does somebody standing at x hide a thing that is still to be found?
const hides=(r,x)=>range(4).filter(i=>Math.abs(SPOT[i][0]-x)<(i%3?66:60)&&(Z.E.cards.some(c=>c.at===r&&c.spot===i&&!Z.order.includes(c.i))||Z.E.gift&&Z.E.gift[0]===r&&Z.E.gift[1]===i&&!Z.gift)).length;
function seatIn(r,g){if(Z.A.filter((a,h)=>h!==g&&a.tr===r).length>2)return null;const L=mix(Math.random,r===Z.E.cr?CAKESEATS:SEATS).filter(q=>!Z.A.some((a,h)=>h!==g&&a.tr===r&&Math.abs(a.tx-q[0])<62));L.sort((a,b)=>hides(r,a[0])-hides(r,b[0]));return L[0]||null}
// a polite guest steps aside
function aside(){for(let g=0;g<Z.E.n;g++){const a=Z.A[g];if(a.r!==camTo||a.walk||a.act==='sneak'||bub&&bub.g===g||!hides(a.r,a.x))continue;const q=seatIn(a.r,g);if(q&&hides(a.r,q[0])<hides(a.r,a.x)){a.tx=q[0];a.ty=q[1];a.act='idle';return}for(const d of[1,-1]){const r=a.r+d;if(r>=0&&r<Z.E.R&&seatIn(r,g)){send(g,r);return}}}}
function send(g,r){const q=seatIn(r,g),a=Z.A[g];if(!q)return false;a.tr=r;a.tx=q[0]+(Math.random()-.5)*14;a.ty=q[1];a.act='idle';return true}
function disperse(){const E=Z.E;if(E.ev<2){Z.A.forEach((a,g)=>{a.act='idle'});return}for(const a of Z.A)a.tr=-9;const o=mix(rng(E.seed+5),range(E.n));o.forEach((g,i)=>{for(let k=0;k<E.R*2;k++)if(send(g,(i+k+E.cr)%E.R))return;Z.A[g].tr=E.cr;Z.A[g].tx=196})}
function resumeEvening(c){try{let e,o={seed:c.seed,dare:c.dare};if(!int(c.seed,0,2e6))return false;if(c.e&&typeof c.e==='object'){if(!int(c.e.p,0,6)||!int(c.e.l,0,99999)||!m.fin)return false;e=another(c.e.p,c.e.l);o.free=c.e.l+1}else{if(!int(c.e,0,LAST)||c.e>nextEvening())return false;e=c.e}
 start(e,o);const E=Z.E,n=E.n,B=(a)=>Array.isArray(a)&&a.length===n&&a.every(v=>v===0||v===1);if(!B(c.hon)||!B(c.fib)||!B(c.safe)||!B(c.conf)||!Array.isArray(c.ok)||c.ok.length!==n||!Array.isArray(c.ties))return start(e,{...o,seed:undefined})&&true;
 // what it says must agree with the night itself
 for(let g=0;g<n;g++)if(c.fib[g]&&!E.fibbers.includes(g)||c.hon[g]&&E.fibbers.includes(g)||c.safe[g]&&g===E.cul&&E.k)return start(e,o)&&true;
 for(const i of ints(c.found,E.cards.length)){Z.order.push(i);Z.K.cards.push(E.cards[i])}for(const i of ints(c.gone,E.cards.length))E.cards[i].gone=1;if(Array.isArray(c.so))for(const q of c.so)if(Array.isArray(q)&&int(q[0],0,n-1)&&int(q[1],0,E.R-1)&&int(q[2],0,1)&&E.pos[q[2]]&&E.pos[q[2]][q[0]]===q[1])Z.K.cards.push({k:'so',g:q[0],r:q[1],s:q[2],gone:q[3]?1:0});
 Z.K.hon=c.hon.slice();Z.K.fib=c.fib.slice();Z.K.safe=c.safe.slice();Z.K.ok=c.ok.map(q=>[q&&q[0]?1:0,q&&q[1]?1:0]);Z.K.ties=c.ties.filter(t=>Array.isArray(t)&&int(t[0],0,n-1)&&int(t[1],0,n-1)).map(t=>[t[0],t[1]]);Z.conf=c.conf.slice();if(Array.isArray(c.small))c.small.forEach((v,g)=>{if(g<n&&int(v,0,1e6))Z.small[g]=v});Z.flowers=int(c.fl,0,3)?c.fl:3;if(Z.dare)Z.looks=int(c.looks,0,E.looks)?c.looks:E.looks;Z.gift=c.gift?1:0;Z.ate=2;
 Z.ph='play';Z.t=9;disperse();for(const a of Z.A){a.r=a.tr;a.x=a.tx;a.y=a.ty}if(E.last){Z.tooth=0;teethIn()}if(int(c.cam,0,E.R-1))cam=camTo=c.cam;Z.you.r=camTo;return true}catch(e){Z=null;return false}}

/* ---- what is worth doing now: for the drawn hand, for a glint, and when you tap yourself ---- */
const live=()=>Z.K.cards.filter(c=>!c.gone);
// with more than one page, whatever could belong to the lifted card comes and stands beside it
const inTray=()=>{const L=live(),k=Z.pick;if(!k||L.length<=perPage()||!L.includes(k))return L;const a=L.filter(c=>c!==k&&kin(k,c));return[k,...a,...L.filter(c=>c!==k&&!a.includes(c))]};
const left=()=>Z.E.cards.filter(c=>!Z.order.includes(c.i)&&!(!isThing(c)&&c.k!=='me'&&Z.K.fib[c.by]&&!Z.E.party.fibs));
const out=()=>!!Z.dare&&Z.looks<=0,gotMe=g=>Z.conf[g]||out()||Z.K.cards.some(c=>c.k==='me'&&c.by===g);
function usefulPair(){const L=live();if(Z.E.last){const t=L.filter(c=>c.k==='tooth');return t.length>1?[t[0],t[1]]:null}for(let i=0;i<L.length;i++)for(let k=i+1;k<L.length;k++)if(news(test(Z.E,Z.K,L[i],L[k])))return[L[i],L[k]];return null}
function nextMove(){const E=Z.E,K=Z.K;if(Z.ph==='before')return{t:'cake'};if(Z.ph!=='play')return null;if(E.last){const p=usefulPair();if(p)return{t:'pair',p};return Z.tooth?{t:'top'}:null}
 if(known(E,K)&&(Z.conf[E.cul]||lastOne(E,K)===E.cul)&&gotMe(E.cul))return{t:'accuse',g:E.cul};for(let g=0;g<E.n;g++)if(!E.party.fibs&&K.fib[g]&&!Z.conf[g])return{t:'press',g};
 const p=usefulPair();if(p)return{t:'pair',p};if(out())return null;const L=left().filter(c=>!isThing(c)||c.on!==undefined||c.at!==undefined).sort((a,b)=>(roomOf(a)===camTo?0:1)-(roomOf(b)===camTo?0:1)||((a.k==='crumb'?0:1)-(b.k==='crumb'?0:1)));
 if(L.length){const c=L[0],g=isThing(c)?c.on:c.by;return g!==undefined?{t:'talk',g}:{t:'prop',r:c.at,spot:c.spot}}
 return{t:'accuse',g:E.cul}}
const roomOf=c=>isThing(c)&&c.on===undefined?c.at:Z.A[c.on===undefined?c.by:c.on].tr;

/* ---- finding ---- */
function gain(c,x,y){Z.order.push(c.i);Z.K.cards.push(c);toTray(c,x,y);snd('found');Z.since=0;if(isThing(c)&&c.k!=='crumb')burst(x,y,7);const n=settle(Z.E,Z.K);n.length&&after(.5,()=>marks(n));tidy();save()}
function toTray(c,x,y){c.fly={x,y,t:0};const i=live().indexOf(c),P=perPage();if(i>=0)Z.page=i/P|0}
function burst(x,y,n,col){for(let i=0;i<n;i++)fx.push({k:'bit',x,y,vx:(Math.random()-.5)*260,vy:-Math.random()*220-40,t:0,l:.7+Math.random()*.5,c:col||[RED,GOLD,'#4f8f8b',CREAM,PINK][i%5],r:3+Math.random()*5,a:Math.random()*6,w:(Math.random()-.5)*12})}
function look(){if(!Z.dare)return true;if(Z.looks<=0){snd('no');shake=.3;return false}Z.looks--;if(!Z.looks)Z.since=20;return true}
function say(g,text,l){bub={g,text,t:0,l:l||Math.max(2.4,1.3+text.length*.052)}}
// on a wide window several places are in view, and the ends never leave a gap
const eye=()=>{const R=Z.E.R,v=W/RX;return v>=R?(R-1)/2:clamp(cam-drag/RX,v>1.02?v/2-.5:-9,v>1.02?R-.5-v/2:99)};
const px=(r,x)=>OX+(r-eye())*RX+(x-195)*U,py=y=>FY+y*U;
const headY=g=>{const P=pieces(Z.E.g[g]);return py(Z.A[g].y)-(P.top+LOOK[Z.E.g[g]].H[1])*GS*U};
function tapGuest(g){const E=Z.E,K=Z.K,a=Z.A[g],c0=!out()&&E.cards.find(c=>c.on===g&&!Z.order.includes(c.i)),x=px(a.r,a.x),y=headY(g);Z.sel=g;a.t=0;a.hop=1;m.know.talk=1;Z.you.r=a.r;Z.you.tx=clamp(a.x+(a.x>195?-46:46),24,366);if(a.r!==camTo)go(a.r);a.wait=Math.max(a.wait,4);
 if(Z.tell&&Z.tell.g===g&&Z.tell.t<2.3){// fingers crossed, and seen
  Z.tell=null;if(!K.fib[g]){caught(g,['It is a cramp! In both fingers!','That is how I hold a cup.'][g&1]);return}}
 if(Z.sneakG===g&&Z.sneakC){const c=Z.sneakC;Z.sneakC=null;Z.sneakG=-1;a.act='idle';c.held=0;gain(c,x,y);if(!K.fib[g])after(.4,()=>caught(g,'I was only tidying up!'));return}
 if(c0){if(!look())return;gain(c0,x+16,y+60);say(g,'Crumbs? What crumbs?');snd('talk',E.g[g]);return}
 if(E.party.hear){a.noise=1.4;snd(GUESTS[E.g[g]].hear)}
 if(!E.party.fibs&&K.fib[g]&&!Z.conf[g]&&!E.last){Z.conf[g]=1;m.know.press=1;if(g===E.cul){Z.mood[g]=1;say(g,SQUIRM[(E.g[g]+E.seed)%6],3);snd('hiccup');shake=.25;save()}else confess(g);return}
 const c=!out()&&E.cards.find(c=>c.by===g&&!Z.order.includes(c.i)&&!(K.fib[g]&&!E.party.fibs&&c.k!=='me'));
 if(c){if(!look())return;say(g,sayText(c));snd('talk',E.g[g]);gain(c,x,y+20);return}
 snd('talk',E.g[g]);const L=GUESTS[E.g[g]].small;say(g,E.last&&Z.tooth>5?['Too small for my mouth.','Whose teeth are those?','Look up, small one.'][g%3]:Z.mood[g]===2?'I have forgiven you. Nearly.':L[Z.small[g]++%3])}
function caught(g,t){Z.K.fib[g]=1;fx.push({k:'word',s:'FINGERS CROSSED!',x:W/2,y:FY-AIR*U*.62,t:0,l:1.3});snd('rip');burst(px(Z.A[g].r,Z.A[g].x),headY(g)+50,9);shake=.3;say(g,t);const n=[['fib',g]].concat(settle(Z.E,Z.K));marks(n);tidy();save()}
function confess(g){const E=Z.E,U0=GUESTS[E.g[g]];Z.K.safe[g]=1;Z.mood[g]=3;say(g,U0.secret,4.2);snd('gift');const isNew=!m.secrets.includes(E.g[g]);if(isNew)m.secrets.push(E.g[g]);fx.push({k:'item',i:U0.left,x:px(Z.A[g].r,Z.A[g].x),y:headY(g)-10,t:0,l:2.6});burst(px(Z.A[g].r,Z.A[g].x),headY(g)+20,isNew?16:8);marks([['safe',g]].concat(settle(E,Z.K)));tidy();save()}
// marks land on the row of heads one after the other
function marks(n){n.forEach(([w,g],i)=>after(i*.16,()=>{Z.pop[g]=0;snd(w==='fib'?'stamp':'tick',i);if(w==='hon'&&Z.mood[g]!==1)Z.mood[g]=2.5}))}
// what is of no more use leaves the tray: the words of somebody who fibs
function tidy(){const E=Z.E,K=Z.K;for(const c of K.cards)if(!c.gone&&!isThing(c)&&K.fib[c.by]&&!E.party.fibs){c.gone=1;if(!c.torn)c.torn=.001}else if(!c.gone&&E.party.fibs&&c.k==='me'&&K.fib[c.by]){c.gone=1;if(!c.torn)c.torn=.001}Z.page=Math.min(Z.page,pages()-1)}
function tapProp(r,i){const E=Z.E,k=r+'.'+i,s=Z.spots[k]||(Z.spots[k]={});m.know.prop=1;s.t=0;Z.sel=-1;if(r!==camTo)go(r);Z.you.r=r;const q=spotAt(E.rooms[r],i),x=px(r,q.x),y=py(q.y)+(q.wall?q.h*.5:-q.h*.5)*U;Z.you.tx=q.x;snd('press');const c=E.cards.find(c=>c.at===r&&c.spot===i&&!Z.order.includes(c.i)&&!c.held);
 if(c){if(!look())return;gain(c,x,y);return}
 if(E.gift&&E.gift[0]===r&&E.gift[1]===i&&!Z.gift){Z.gift=1;const P=E.p*4,open=range(4).map(a=>P+a).filter(a=>!m.gifts.includes(a));const id=open.length?open[0]:P+(E.seed%4);if(open.length)m.gifts.push(id);snd('gift');burst(x,y,14);fx.push({k:'gift',i:id,x,y,t:0,l:3.2,neu:open.length>0});save();return}
 s.empty=(s.empty||0)+1;hiss(0,.1,.25,900,1)}
function go(r){const q=clamp(r,0,Z.E.R-1);if(q!==camTo)snd('page');camTo=q;Z.you.r=q;m.know.slide=m.know.slide||(q!==Z.E.cr?1:0)}

/* ---- two cards together ---- */
const speaksOf=c=>{const s=[];if(c.by!==undefined)s.push(c.by);if(c.g!==undefined)s.push(c.g);if(c.h!==undefined)s.push(c.h);return s};
function kin(a,b){if(a===b||(a.s||0)!==(b.s||0)&&a.k!=='bite'&&b.k!=='bite')return false;if(a.k==='tooth')return b.k==='tooth';if(a.k==='bite'||b.k==='bite')return a.k==='me'||b.k==='me';return a.r===b.r||speaksOf(a).some(g=>speaksOf(b).includes(g))}
function tapCard(c){if(Z.pair){endPair();return}if(!Z.pick||!live().includes(Z.pick)){Z.home=Z.page;Z.pick=c;if(live().length>perPage())Z.page=0;snd('pick');return}if(Z.pick===c){Z.pick=null;Z.page=Math.min(Z.home||0,pages()-1);snd('drop');return}const a=Z.pick,pa=cardAt(a),pb=cardAt(c);Z.pick=null;Z.pair={a,b:c,pa,pb,t:0,done:0,r:null};snd('pick');m.know.pair=m.know.pair||0;Z.since=0;bub=null}
function meet(){const E=Z.E,K=Z.K,p=Z.pair;p.done=1;if(p.a.k==='tooth'||p.b.k==='tooth'){if(p.a.k===p.b.k){joinTeeth(p.a,p.b);p.r={k:'so'}}else{p.r=null;snd('no')}return}
 const t=p.r=test(E,K,p.a,p.b);if(!t){snd('no');return}m.know.pair=(m.know.pair||0)+(news(t)?1:0);
 if(t.k==='maybe'||t.k==='agree'||t.old){snd(t.old?'no':'nod');return}const n=apply(E,K,t);
 if(t.k==='fib'){const l=isFact(E,{...K,fib:K.fib.map(()=>0)},p.a)?p.b:p.a;p.torn=!isThing(p.b)&&p.b.by===t.g?p.b:p.a;p.torn.torn=1;snd('rip');shake=.35;flash=.25;burst(W/2,pairY(),12);const a=Z.A[t.g];if(a)Z.mood[t.g]=1;p.word=E.party.fibs?'DID NOT!':'FIB!'}
 else if(t.k==='tie'){snd('tie');p.word='ONE FIBS'}else if(t.k==='true'){snd('stamp');p.word='TRUE!'}else if(t.k==='mouth'){snd('stamp');p.word='NOT THIS MOUTH'}else if(t.k==='so'){snd('found');p.word='SO!';for(const c of t.cards)toTray(c,W/2,pairY())}
 after(.35,()=>marks(n));tidy();save()}
const pairY=()=>FY-AIR*U*.42;
function endPair(){const p=Z.pair;if(!p)return;if(!p.done)meet();Z.pair=null}
/* ---- pointing at somebody ---- */
function accuse(g){Z.hush={g,t:0,st:0};Z.sel=g;Z.pick=null;bub=null;later=[];snd('hush');Z.tell=null;if(Z.sneakC){Z.sneakC.held=0;Z.sneakC=null;Z.sneakG=-1}crowd(0);const a=Z.A[g];a.tx=Z.E.n>4?120:a.tx;for(const[h,b]of Z.A.entries()){b.act='stare';if(h!==g&&Math.abs(b.tx-a.tx)<44&&Z.E.n>4)b.tx+=b.tx<a.tx?-34:44}Z.you.r=Z.E.cr;Z.you.tx=195;camTo=Z.E.cr;m.know.accuse=1}
function neverMind(){Z.hush=null;snd('drop');disperse()}
function verdict(){const h=Z.hush;if(h.st)return;h.st=1;h.t=0;snd('drum');after(1.15,()=>{const E=Z.E;if(h.g===E.cul){h.st=2;h.t=0;snd('win');shake=.5;flash=.6;for(let i=0;i<5;i++)after(i*.12,()=>burst(W*(.1+Math.random()*.8),FY-AIR*U*(.3+Math.random()*.5),16));for(let i=0;i<26;i++)after(.1+i*.035,()=>fx.push({k:'cake',c:CRUMB[E.food][i%2],x:px(E.cr,Z.A[h.g].x),y:headY(h.g)+24,vx:(Math.random()-.4)*330,vy:-120-Math.random()*260,t:0,l:1.5,r:4+Math.random()*9,a:0,w:(Math.random()-.5)*9}));say(h.g,GUESTS[E.g[h.g]].line,4);after(3.4,won)}
 else{h.st=3;h.t=0;snd('wrong');Z.K.safe[h.g]=1;Z.mood[h.g]=2;const had=Z.dare?0:Z.flowers;if(had)Z.flowers=had-1;say(h.g,HURT[(E.g[h.g]+E.seed)%6],3);if(had)fx.push({k:'flower',x:px(E.cr,195),y:FY-40,x1:px(E.cr,Z.A[h.g].x),y1:headY(h.g)+50,t:0,l:2.2});after(2.7,()=>{Z.hush=null;marks([['safe',h.g]].concat(settle(E,Z.K)));tidy();disperse();if(Z.dare)lost();save()})}})}
function won(){if(!Z||Z.over)return;const E=Z.E,all=Z.K.fib.filter(x=>x).length+(Z.K.fib[E.cul]||E.party.fibs?0:1)>=E.k,stars=1+(Z.flowers===3?1:0)+(all?1:0);Z.over=1;const cul=E.g[E.cul];if(!m.ate.includes(cul))m.ate.push(cul);m.plays++;let first=false,bite=-1;
 if(Z.free)m.more[E.p]=Math.max(m.more[E.p],Z.free);else if(Z.dare)m.dares[E.p]=Math.max(m.dares[E.p],stars);else{first=!m.done[E.ev];m.done[E.ev]=Math.max(m.done[E.ev],stars);if(first&&E.ev%4===3&&E.ev<LAST){bite=E.p;m.teeth=E.p+1}}
 later=[];page={k:'won',t:0,stars,flowers:Z.flowers,all,bite,first,cul,E,free:Z.free,dare:Z.dare};save()}
function lost(){Z.over=1;later=[];m.plays++;page={k:'lost',t:0,E:Z.E};save()}

/* ---- the last evening: nobody fibs, and seven small bites ---- */
function teethIn(){for(let i=0;i<7;i++){const c={k:'tooth',parts:[i],i:900+i};Z.K.cards.push(c);if(Z.ph==='play'&&Z.t<8)toTray(c,W*(.2+.1*i),FY-AIR*U*.6)}Z.tooth=1}
function joinTeeth(a,b){const c={k:'tooth',parts:a.parts.concat(b.parts),i:900+100*(a.parts.length+b.parts.length)+a.parts[0]*7+b.parts[0]};a.gone=b.gone=1;Z.K.cards.push(c);toTray(c,W/2,pairY());Z.tooth=c.parts.length;snd('found');burst(W/2,pairY(),8);if(c.parts.length===7)after(.8,()=>{if(Z.fin)return;snd('giggle');const g=0;fx.push({k:'word',s:'SO SMALL!',x:W/2,y:FY-AIR*U*.62,t:0,l:1.6})})}
const TALK=[['T','Oh. You looked up.'],['T','Nobody ever looks up.'],['Y','You ate the cakes?'],['T','Only small bites. I live on them.'],['T','Every cake has two on top. Mine only had me.'],['T','So I tore a corner off an invitation. And I wrote on it.'],['Y','You.'],['T','It worked.']];
function tapTop(){if(!Z.E.last||Z.tooth<7||Z.ph!=='play'){const w=Z.ph==='play'?Z.A.findIndex(a=>a.r===Z.E.cr&&Math.abs(a.x-195)<40):-1;if(w>=0){tapGuest(w);return}Z.top={t:0};snd('giggle');if(!Z.E.last&&Z.ph==='play')fx.push({k:'note',s:'Only sugar.',x:px(Z.E.cr,195),y:topY()-54,t:0,l:1.3});return}if(!Z.fin){Z.fin={i:0,t:0};bub=null;fx=fx.filter(f=>f.k!=='word');crowd(0);camTo=Z.E.cr;Z.you.r=Z.E.cr;Z.you.tx=250;Z.sel=-1;snd('gift');save()}}
function finTap(){const f=Z.fin;if(f.i<TALK.length-1){f.i++;f.t=0;snd(TALK[f.i][0]==='T'?'giggle':'talk',3)}else if(!f.dance){f.dance=1;f.t=0;m.done[LAST]=3;m.fin=1;m.plays++;save();snd('win');for(let i=0;i<9;i++)after(i*.25,()=>burst(Math.random()*W,FY-AIR*U*Math.random(),14));after(5.5,()=>{if(Z&&Z.fin&&!page){Z.over=1;page={k:'end',t:0}}})}}
const topY=()=>py(-14)-(52+(Z.ate>=2?FH[Z.E.food][1]:Z.ate===1?FH[Z.E.food][0]*.5:FH[Z.E.food][0]))*foodK()*U,foodK=()=>clamp(GS*.86,.66,1.08);
/* ---- the lights go out ---- */
function dark(){if(Z.ph!=='before')return;Z.ph='dark';Z.t=0;snd('dark');hand=null;const two=Z.E.slots>1;for(const t of two?[.35,.6,.85,2.25,2.5,2.75]:[.4,.65,.9,1.15])after(t,()=>snd('chomp'))}
function lights(){Z.ph='gasp';Z.t=0;Z.ate=2;snd('gasp');flash=.5;shake=.25;const E=Z.E;after(.45,()=>{say(0,'Nobody ate the cake.',1.6);snd('talk',E.g[0])});after(1.2,()=>{say(E.n-1,E.party.fibs?'I did! It was me!':'Nobody.',1.3);snd('talk',E.g[E.n-1])});after(E.ev<1?1.9:2.3,()=>{if(Z.ph!=='gasp')return;Z.ph='play';Z.t=0;disperse();if(E.last){after(.3,()=>marks(settle(E,Z.K)));after(2,()=>{if(!Z.tooth)teethIn();save()})}save()})}

/* ---- time ---- */
function stepEvening(dt){const E=Z.E;Z.t+=dt;for(let g=0;g<E.n;g++)Z.pop[g]+=dt;if(Z.ph==='before'){if(Z.t>(E.ev===0?40:3.4))dark()}else if(Z.ph==='dark'){const two=E.slots>1;if(two&&Z.t>1.1&&!Z.ate){Z.ate=1;flash=.3}if(Z.t>(two?3:1.5))lights()}
 if(Z.ph==='play'&&!Z.hush&&!Z.fin)Z.since+=dt;if(Z.hush)Z.hush.t+=dt;if(Z.fin)Z.fin.t+=dt;if(Z.top&&(Z.top.t+=dt)>1.2)Z.top=null;
 for(let g=0;g<E.n;g++){const a=Z.A[g];a.t+=dt;if(a.hop&&(a.hop-=dt*2.6)<0)a.hop=0;if(a.noise)a.noise=Math.max(0,a.noise-dt);const X=a.tx+(a.tr-a.r)*390,d=X-a.x,fast=Z.hush?430:a.act==='sneak'?46:105;a.walk=Math.abs(d)>2;if(a.walk){a.dir=d>0?1:-1;a.x+=clamp(d,-fast*dt,fast*dt);if(a.x<-12&&a.r>0&&a.tr<a.r){a.r--;a.x+=390}else if(a.x>402&&a.r<E.R-1&&a.tr>a.r){a.r++;a.x-=390}}a.y+=clamp(a.ty-a.y,-40*dt,40*dt);
  if(Z.ph==='play'&&!Z.hush&&!a.walk&&(a.wait-=dt)<0&&a.act!=='sneak'){a.wait=5+Math.random()*7;const q=Math.random();if(Z.fin||E.ev<2)a.act=q<.4?'drink':q<.6?'dance':'idle';else if(q<.3&&g!==Z.sel){const r=a.r+(Math.random()<.5?-1:1);if(r>=0&&r<E.R&&!(bub&&bub.g===g))send(g,r)}else a.act=q<.5?'drink':q<.66?'dance':q<.8?'chat':'idle';if(E.party.hear&&a.r===camTo&&Math.random()<.6){a.noise=1.3;snd(GUESTS[E.g[g]].hear)}}}
 if(Z.ph==='play'&&!Z.hush&&!Z.fin&&(Z.asideT=(Z.asideT||0)+dt)>2.6&&Z.E.ev>1){Z.asideT=0;aside()}
 // fingers crossed behind a back
 if(Z.ph==='play'&&!Z.hush&&!E.party.fibs&&E.k&&E.ev>0){if(Z.tell){if((Z.tell.t+=dt)>2.3)Z.tell=null}else if((Z.tellT-=dt)<0){Z.tellT=17+Math.random()*9;const L=E.fibbers.filter(g=>!Z.K.fib[g]&&!Z.A[g].walk&&Z.A[g].r===camTo);if(L.length){Z.tell={g:L[Math.random()*L.length|0],t:0};snd('cross')}}
  // the one who did it gets nervous, and moves something
  if(!Z.sneak&&E.ev>5&&Z.order.length>E.cards.length*.4){const c=left().find(c=>c.at!==undefined&&c.spot<4);if(c&&!Z.A[E.cul].walk&&!Z.K.fib[E.cul]&&Z.sel!==E.cul){Z.sneak=1;const a=Z.A[E.cul],q=SPOT[c.spot];Z.sneakG=E.cul;Z.sneakC=c;a.act='sneak';a.tr=c.at;a.tx=q[0];a.ty=-26;c.held=0;Z.sneakT=0}}
  if(Z.sneakC){const c=Z.sneakC,a=Z.A[Z.sneakG];if(Z.order.includes(c.i)){Z.sneakC=null;Z.sneakG=-1;a.act='idle'}else if(!a.walk){Z.sneakT+=dt;if(!c.held&&Z.sneakT>.8){c.held=1;const free=[0,1,2,3].filter(i=>i!==c.spot&&!E.cards.some(q=>q.at===c.at&&q.spot===i)&&!(E.gift&&E.gift[0]===c.at&&E.gift[1]===i));if(!free.length){c.held=0;Z.sneakC=null;Z.sneakG=-1;a.act='idle'}else{c.spot=free[Math.random()*free.length|0];a.tx=SPOT[c.spot][0];Z.sneakT=0}}else if(c.held&&Z.sneakT>.7){c.held=0;Z.spots[c.at+'.'+c.spot]={t:0};Z.sneakC=null;Z.sneakG=-1;a.act='idle';a.wait=1}}}}
 for(const k in Z.spots)Z.spots[k].t+=dt;const y=Z.you;if(y.r!==y.at){y.x=y.at===undefined?y.tx:y.r>y.at?-14:404;y.at=y.r}const yd=y.tx-y.x;y.walk=Math.abs(yd)>2;if(y.walk){y.dir=yd>0?1:-1;y.x+=clamp(yd,-330*dt,330*dt)}
 if(Z.pair){Z.pair.t+=dt;if(!Z.pair.done&&Z.pair.t>.36)meet();if(Z.pair&&Z.pair.t>(Z.pair.r&&news(Z.pair.r)?1.5:.95))Z.pair=null}for(const c of Z.K.cards){if(c.fly&&(c.fly.t+=dt)>.62)c.fly=null;if(c.torn&&c.torn<2)c.torn+=dt}
 guide(dt)}
// the drawn hand: shows each new move once, or helps after a long wait
function guide(dt){const E=Z.E;if(hand){hand.t+=dt;if(hand.l&&hand.t>hand.l)hand=null}if(Z.hush||Z.fin||Z.pair||page)return;const N=nextMove();if(!N)return;const need=N.t==='cake'?!m.done[0]&&Z.t>1.6:N.t==='pair'?(m.know.pair||0)<2&&Z.since>(E.ev?2.2:1.2):N.t==='talk'?!m.know.talk||E.ev===0&&Z.since>1.6:N.t==='accuse'?!m.know.accuse&&Z.since>.9:N.t==='press'?!m.know.press&&Z.since>1.1:N.t==='prop'?!m.know.prop&&Z.since>1.4:N.t==='top'?Z.since>4:false;
 if((need||Z.since>45)&&!hand)hand={t:0,n:N,l:need?0:3.4};if(hand&&hand.n.t!==N.t||hand&&hand.n.t==='pair'&&(hand.n.p[0]!==N.p[0]||hand.n.p[1]!==N.p[1]))hand=null;else if(hand)hand.n=N}
const askSelf=()=>{hand={t:0,n:nextMove(),l:3.6};if(!hand.n)hand=null;Z.since=0;Z.you.hop=1;snd('nod')};

/* ---------- drawing an evening ---------- */
let hk=1;const hit=(x,y,w,h,f,o={})=>{hits.push({x:x*hk,y:y*hk,w:w*hk,h:h*hk,f,...o})},isDown=q=>press&&!press.moved&&press.k===q;
const plain=g=>g.setTransform(D,0,0,D,0,0);
let sx=0,sy=0;const world=(g,r)=>{const x=px(r,0);g.setTransform(D*U,0,0,D*U,(x+sx)*D,(FY+sy)*D)};
function btn(g,s,x,y,w,h,f,c=RED,ink2='#fff8ea',o={}){const k='b'+s+x,dn=isDown(k);g.save();g.translate(x+w/2,y+h/2+(dn?2:0));const q=(dn?.96:1)*(o.pulse?1+Math.sin(clock*5)*.035:1);g.scale(q,q);g.rotate(o.tilt||0);slipAt(g,-w/2,-h/2,w,h,c);g.fillStyle=ink2;let z=o.px||17;g.font='900 '+z+'px '+SERIF;while(g.measureText(s).width>w-12&&z>13)g.font='900 '+(--z)+'px '+SERIF;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,1);g.restore();hit(x-3,y-3,w+6,h+6,f,{k,label:s})}
function faceOf(g){const E=Z.E,a=Z.A[g],mood=Z.mood[g],t=clock+g*3.3,f={t:a.t,blink:(t%3.7)<.12},h=Z.hush;let look=0;if(bub&&bub.g>=0&&bub.g!==g&&Z.A[bub.g].r===a.r)look=Z.A[bub.g].x>a.x?1:-1;else if(h&&h.g!==g)look=Z.A[h.g].x>a.x?1:-1;else look=Math.sin(t*.5)>.6?1:Math.sin(t*.5)<-.6?-1:0;if(Z.sel===g&&!h)look=Z.you.x>a.x?.7:-.7;f.lx=look;f.ly=Z.sel===g?.4:0;f.mouth='smile';
 if(Z.ph==='gasp'){f.wide=1;f.mouth='o';f.lx=0}if(mood===1){f.worry=1;f.mouth='chew';f.lx=Math.sin(t*3)>0?1:-1}if(mood===2){f.angry=1;f.mouth='sad'}if(mood===3){f.mouth='sad';f.shut=1}if(mood===2.5)f.mouth='grin';if(a.act==='sneak'){f.lx=Math.sin(t*4)>0?1:-1;f.mouth='shut'}
 if(bub&&bub.g===g&&bub.t<bub.l-.6)f.mouth='talk';if(h){if(h.g===g){f.wide=1;f.lx=0;f.mouth=h.st===2?'open':h.st===3?'sad':h.st===1?'chew':'o';if(h.st===3){f.wide=0;f.angry=1}}else f.mouth=h.st===2?'o':'shut'}if(Z.fin&&Z.fin.dance){f.mouth='grin';f.lx=0}else if(Z.fin){f.mouth='o';f.lx=a.x<195?.7:-.7;f.ly=-.8}return f}
function drawGuest(g,i){const E=Z.E,a=Z.A[i],id=E.g[i],h=Z.hush,dn=isDown('g'+i),t=clock*1.0+i*2.1,p={s:GS*(dn?1.04:1),t:a.walk?a.t:t,walk:a.walk,dir:a.dir,f:faceOf(i),hop:Math.sin((a.hop||0)*3.14)*14};if((a.act==='dance'||Z.fin&&Z.fin.dance)&&!a.walk&&!h&&(Z.ph==='before'||Z.ph==='play'))p.dance=1;
 if(E.party.mask)p.mask=id,p.unmask=Z.sel===i||h||Z.mood[i];if(E.cards.some(c=>c.k==='crumb'&&c.on===i&&!Z.order.includes(c.i))&&Z.ate)p.crumb=1;if(Z.mood[i]===1||h&&h.g===i&&h.st<2)p.sweat=1;if(Z.mood[i]===3)p.blush=1;if(a.act==='drink'&&!a.walk)p.arm=[.2,2.1];if(Z.ph==='gasp')p.arm=[2.2,2.2],p.lean=(a.x<195?-1:1)*.06;if(h&&h.g!==i){const d=Z.A[h.g].x>a.x?1:-1;if(h.st<2&&!a.walk)p.arm=d>0?[.2,1.5]:[1.5,.2];p.lean=d*.03}
 if(h&&h.g===i&&h.st===2)p.hop=Math.abs(Math.sin(h.t*7))*10*Math.max(0,1-h.t/2);if(calm.matches){p.dance=0;p.hop=0}
 guest(g,id,a.x,a.y,p);const P=pieces(id),top=a.y-(P.top+LOOK[id].H[1]*2)*GS;
 if(a.act==='drink'&&!a.walk&&!h){g.save();g.translate(a.x+LOOK[id].w*.62*GS+9,a.y-P.top*.86*GS);g.scale(GS*.8,GS*.8);put(g,icPic('glass'),-27,-27);g.restore()}
 if(Z.tell&&Z.tell.g===i){const k=back(Z.tell.t*4)*clamp((2.3-Z.tell.t)*4,0,1);g.save();g.translate(a.x-(LOOK[id].w*.5+10)*GS,a.y-LOOK[id].leg-26*GS);g.scale(k*GS*1.1,k*GS*1.1);g.rotate(-.5+Math.sin(clock*9)*.12);put(g,icPic('fingers'),-27,-27);g.restore();twinkle(g,a.x-(LOOK[id].w*.5+20)*GS,a.y-LOOK[id].leg-48*GS,(clock*1.3)%1,'#fff6cf')}
 if(Z.sneakG===i&&Z.sneakC&&Z.sneakC.held){g.save();g.translate(a.x+a.dir*22*GS,a.y-50*GS);g.scale(.75,.75);peek(g,Z.sneakC,0,0);g.restore()}
 if(a.noise){const k=clamp(a.noise*3,0,1);g.save();g.translate(a.x+(px(a.r,a.x)>W-100?-30:30)*GS,top+16-(1.4-a.noise)*8);g.scale(k*GS,k*GS);ball2(g,'rgba(255,250,240,.92)',0,0,21,20);put(g,icPic(GUESTS[id].hear),-22,-22,44,44);g.restore()}
 // something still to say: three dots
 if(Z.ph==='play'&&!h&&!Z.fin&&!(bub&&bub.g===i)&&!a.noise&&(Z.K.fib[i]&&!E.party.fibs?!Z.conf[i]&&!E.last:!out()&&E.cards.some(c=>(c.by===i||c.on===i)&&!Z.order.includes(c.i)))){const y=top-9*GS+Math.sin(clock*3+i)*1.6;ball2(g,'rgba(43,28,22,.25)',a.x+1,y+2,15,9);ball2(g,'#fffaf0',a.x,y,15,9);for(let k=-1;k<2;k++)ball2(g,INK,a.x+k*7,y+Math.sin(clock*5+k)*1.4,2,2)}
 const x=px(a.r,a.x)+sx,w=Math.max(50,Math.min(LOOK[id].w,78)*GS*U),yy=py(top);if(x>-w&&x<W+w&&Z.ph!=='dark')hit(x-w/2,yy,w,py(a.y)-yy+4,()=>h||Z.fin?0:Z.ph==='before'?dark():Z.ph==='play'?tapGuest(i):0,{k:'g'+i,label:GUESTS[id].n})}
function peek(g,c,x,y){const E=Z.E,o=G;g.save();g.translate(x,y);g.rotate(Math.sin(clock*2+c.i)*.12);if(c.k==='scrap')put(g,memo('pk'+GUESTS[E.g[c.g]].paper,()=>bake(44,44,()=>scrap(G,GUESTS[E.g[c.g]].paper,22,22,16,2),PZ())),-22,-22);else if(c.k==='photo')put(g,memo('pkphoto',()=>bake(44,44,()=>{G.translate(22,22);G.rotate(.15);R('#fffdf6',-14,-16,28,32);R(DARK,-10,-12,20,19,{w:.3})},PZ())),-22,-22);else put(g,icPic({lost:c.tr,empty:'web',count:'cups',bite:'bite'}[c.k]||'lens'),-20,-20,40,40);g.restore();G=o}
ICON.cups=()=>{cup(-9,6);cup(8,2)};ICON.glass=()=>{T('#dff0f0',-8,-14,8,-14,3,2,-3,2);T('#e9a94a',-6,-8,6,-8,2,1,-2,1);strip('#dff0f0',0,2,0,13,3);O('#dff0f0',0,14,7,3)};
function drawRoom(g,r){const E=Z.E,room=E.rooms[r];world(g,r);const b=roomPic(E,r);put(g,b,-4,-b.up);
 const clues=[];for(let i=0;i<4;i++){const q=spotAt(room,i),s=Z.spots[r+'.'+i],b=propPic(q.k),c=E.cards.find(c=>c.at===r&&c.spot===i&&!Z.order.includes(c.i)&&!c.held),gift=E.gift&&E.gift[0]===r&&E.gift[1]===i&&!Z.gift,k=s&&s.t<.7?Math.sin(s.t*22)*.09*(1-s.t/.7):0,sq=s&&s.t<.3?1-Math.sin(s.t/.3*3.14)*.07:1,dn=isDown('p'+r+'.'+i);
  // what is hidden sticks out a little
  const seen=(c||gift)&&Z.ate>1;const side=i===0||i===2?1:-1;if(seen&&c){const y=q.wall?q.y+q.h*.86:q.y-q.h*.62;const nerve=Math.sin(clock*.9+i*2)>.3?1:0;g.save();g.translate(q.x+side*(q.w*.46+1+nerve*2.5),y);g.scale(q.z*.95,q.z*.95);peek(g,c,0,0);g.restore();clues.push([px(r,q.x+side*(q.w*.46+1))+sx,py(y),i])}
  g.save();g.translate(q.x,q.y);g.rotate(k);g.scale(q.z*(dn?1.05:1),q.z*sq*(dn?1.05:1));put(g,b,-b.w/2,q.wall?-6:-b.h+8);g.restore();
  if(seen){const kk=((clock*.42+i*.37+r*.21)%1)*3;if(kk<1&&(c||kk<.8))twinkle(g,q.x+side*q.w*.4,q.wall?q.y+q.h*.7:q.y-q.h*.7,kk,gift&&!c?'#ffe58a':'#fff')}
  const X=px(r,q.x)+sx,w=Math.max(48,(q.w+(seen&&c?16:0))*U),h=Math.max(48,q.h*U),Y=py(q.wall?q.y:q.y-q.h);hit(X-w/2+(seen&&c?side*8*U:0),Y-4,w,h+8,()=>Z.hush||Z.fin?0:Z.ph==='before'?dark():Z.ph==='play'?tapProp(r,i):0,{k:'p'+r+'.'+i,label:q.k})}
 const G1=range(E.n).filter(i=>Z.A[i].r===r).sort((a,b)=>Z.A[a].y-Z.A[b].y),late=G1.filter(i=>Z.A[i].y>-12||Z.hush&&Z.hush.g===i&&Z.hush.st);for(const i of G1)if(!late.includes(i))drawGuest(g,i);if(r===E.cr)drawCake(g,r);for(const i of late)drawGuest(g,i);
 // a thing that peeks out can always be tapped, also when somebody stands before it
 if(Z.ph==='play'&&!Z.hush&&!Z.fin)for(const[x,y,i]of clues)hit(x-19,y-19,38,38,()=>tapProp(r,i),{k:'p'+r+'.'+i,label:'Something'});
 if(Z.you.at===r){const y=Z.you;if(y.hop>0)y.hop=Math.max(0,y.hop-.05);if(!(Z.fin&&Z.fin.dance)){drawYou(g,y.x,9,GS*.92,{t:clock,walk:y.walk,dir:y.dir||1,hop:Math.sin((y.hop||0)*3.14)*16,look:1,blink:clock%4.1<.12,o:Z.ph==='gasp'||Z.hush});const X=px(r,y.x)+sx;if(Z.ph==='play'&&!Z.hush&&!Z.fin)hit(X-22,py(9)-50*GS*U,44,52*GS*U,askSelf,{k:'you',label:'You'})}}
}
function drawCake(g,r){const E=Z.E,k=foodK(),x=195,y=-14;const t=tablePic();g.save();g.translate(x,y);g.scale(k,k);put(g,t,-85,-60);g.translate(0,-54);const ate=Z.ate||0,sq=1+Math.sin(clock*2.4)*.006,F=FH[E.food];const w=foodPic(E.food,0),l=foodPic(E.food,1);
 if(!ate){g.save();const dn=isDown('cake');g.scale(dn?1.04:1,(dn?.95:1)*sq);put(g,w,-75,-190);g.restore()}else if(ate===1){g.save();g.beginPath();g.rect(-80,-F[0]*.52,160,300);g.clip();put(g,w,-75,-190);g.restore();g.save();g.translate(0,-F[0]*.5);g.scale(.6,.5);put(g,l,-75,-40);g.restore()}else{put(g,l,-75,-40);
  const bt=E.cards.find(c=>c.k==='bite'&&!Z.order.includes(c.i));if(bt){g.save();g.translate(36,-20);g.scale(.9,.9);peek(g,bt,0,0);g.restore();const kk=(clock*.5%1)*2.4;if(kk<1)twinkle(g,44,-32,kk)}}
 const ty=-(ate>1?F[1]:ate?F[0]*.5+4:F[0]),f=Z.fin,tp=Z.top;if(!(f&&f.dance))drawTopper(g,ate>1?-14:0,ty+3,1.05,{hop:f?Math.abs(Math.sin(f.t*3))*4:0,rot:tp?Math.sin(tp.t*18)*.14*(1.2-tp.t):0,smile:tp||f,lx:f?1:Math.sin(clock*.7)>.8?1:0,blink:clock%5<.12});
 else{const q=Math.min(1,f.t*1.4),d=clock*5.2;drawTopper(g,-15,ty+2,1.5,{hop:Math.abs(Math.sin(d*.5))*7,rot:Math.sin(d*.5)*.16,smile:1,lx:1});g.save();g.translate(lerp(60,14,q),ty+3-Math.sin(q*3.14)*50-Math.abs(Math.cos(d*.5))*7*(q>=1));drawYou(g,0,0,.92,{t:clock,dance:1,free:1,dir:-1});g.restore()}
 if(E.last&&Z.tooth>6&&!f){const kk=clock*.9%1;twinkle(g,-4,ty-34,kk,'#fff');}g.restore();
 const X=px(r,x)+sx,tw=(ate>1?90:110)*k*U,top=py(y+(-54+ty)*k),nx=ate>1?-14*k*U:0;hit(X-tw/2,top,tw,py(y)-top-8*U,()=>{if(Z.hush||Z.fin)return;if(Z.ph==='before'){dark();return}if(Z.ph!=='play')return;const c=E.cards.find(c=>c.k==='bite'&&!Z.order.includes(c.i));Z.you.r=r;Z.you.tx=150;if(c){if(look())gain(c,X,top+20)}else{snd('press');burst(X,py(y-56*k),5,CRUMB[E.food][0])}},{k:'cake',label:'Cake'});if(ate>1||E.last)hit(X+nx-24,top-44*k*U,48,Math.max(46,46*k*U),()=>Z.hush||Z.fin?0:Z.ph==='before'?dark():tapTop(),{k:'top',label:'The figure on top'});else hit(X-26,top-44*k*U,52,48*k*U,()=>Z.ph==='before'?dark():0,{k:'cake'})}
/* ---- the tray of cards ---- */
const cols=()=>Math.max(3,Math.min(WIDE?14:7,(W-10)/(CW+6)|0)),perPage=()=>cols()*ROWS,pages=()=>Math.max(1,Math.ceil(live().length/perPage()));
function cardAt(c){const i=inTray().indexOf(c);if(i<0)return[W/2,TT+CH/2];const n=cols(),P=perPage(),pg=i/P|0,k=i-pg*P,row=k/n|0,cnt=Math.min(n,live().length-pg*P-row*n);const w=CW+6,full=pages()>1?n:cnt;return[W/2+(k%n-(full-1)/2)*w+(pg-Z.page)*W+(press&&press.tray?drag2:0),TT+CH/2+(WIDE?4:0)+row*(CH+7)]}
let drag2=0,trayX=0;
function drawTray(g){plain(g);const b=memo('Rtray'+W+'x'+H+TT,()=>bake(W+20,H-TT+30,()=>{seed(4);RW=1.3;tear('#4b3a3f',[-12,20,W*.3,16,W*.6,21,W+32,17,W+32,H-TT+60,-12,H-TT+60],{});G.fillStyle='rgba(255,240,220,.05)';for(let i=0;i<W/14;i++)G.fillRect(i*14,24,5,H);RW=1},D));put(g,b,-10,TT-25);
 const L=live(),E=Z.E,K=Z.K;if(Z.pick&&!L.includes(Z.pick))Z.pick=null;const inP=c=>Z.pair&&(Z.pair.a===c||Z.pair.b===c);
 for(const pass of[0,1])for(const c of L){const up=Z.pick===c;if((pass===1)!==up||inP(c)||c.fly)continue;let[x,y]=cardAt(c);const hx=x,hy=y;if(c.px===undefined){c.px=x;c.py=y}c.px+=(x-c.px)*.3;c.py+=(y-c.py)*.3;if(press&&press.tray){c.px=x;c.py=y}x=c.px;y=c.py;if(x<-CW||x>W+CW)continue;const dn=isDown('c'+c.i+c.k+c.g+c.r),k=Z.pick&&!up&&kin(Z.pick,c);const b=cardPic(E,K,c);g.save();g.translate(x,y+(up?-13:k?-4+Math.sin(clock*7+c.px)*1.6:0));g.rotate(up?-.05:k?Math.sin(clock*6+x)*.05:((c.i||0)%3-1)*.025);const s=(up?1.14:dn?.95:1)*KC;g.scale(s,s);if(Z.pick&&!up&&!k)g.globalAlpha=.62;if(up){g.fillStyle='#ffd95a';g.fillRect(-33,-40,66,77)}put(g,b,-b.w/2,-b.h/2);g.restore();
  if(Z.ph==='play'&&!Z.hush&&!Z.fin)hit(hx-CW/2-2,hy-CH/2-2,CW+4,CH+5,()=>tapCard(c),{k:'c'+c.i+c.k+c.g+c.r,label:'Card'})}
 const n=pages();if(n>1&&!Z.hush){for(let i=0;i<n;i++)ball2(g,i===Z.page?'#ffd95a':'rgba(255,245,225,.45)',W/2+(i-(n-1)/2)*14,H-SB-50,4,4);for(const s of[-1,1]){const p=Z.page+s;if(p<0||p>=n)continue;const x=s<0?16:W-16;g.fillStyle='#ffd95a';g.beginPath();g.moveTo(x+s*8,H-SB-50);g.lineTo(x-s*5,H-SB-58);g.lineTo(x-s*5,H-SB-42);g.fill();hit(x-24,H-SB-70,48,44,()=>{Z.page=p;snd('page')},{k:'pg'+s,label:'More cards'})}}
 // torn ones fall
 for(const c of K.cards)if(c.torn&&c.torn<1.1&&!(Z.pair&&Z.pair.torn===c)){const b=cardPic(E,{...K,fib:K.fib.map(()=>0),hon:K.hon.map(()=>0)},c),x=c.px||W/2,y=c.py||TT+30,t=c.torn;halves(g,b,x,y,t,KC)}
 for(const c of K.cards)if(c.fly&&!c.gone){const t=ease(c.fly.t/.6),[x1,y1]=cardAt(c),x=lerp(c.fly.x,x1,t),y=lerp(c.fly.y,y1,t)-Math.sin(t*3.14)*60,b=cardPic(E,K,c),s=(lerp(.4,1,t)+Math.sin(t*3.14)*.75)*KC;g.save();g.translate(x,y);g.rotate((1-t)*-.5);g.scale(s,s);put(g,b,-b.w/2,-b.h/2);g.restore();c.px=x1;c.py=y1}}
function halves(g,b,x,y,t,s){for(const q of[-1,1]){g.save();g.globalAlpha=clamp(1.6-t*1.6,0,1);g.translate(x+q*(6+t*46)*s,y+t*t*190);g.rotate(q*(t*.9));g.scale(s,s);g.beginPath();g.moveTo(q*-2,-b.h/2-4);for(let i=0;i<=8;i++)g.lineTo((i%2?3:-3),-b.h/2+b.h*i/8);g.lineTo(q*b.w,b.h/2+6);g.lineTo(q*b.w,-b.h/2-6);g.closePath();g.clip();put(g,b,-b.w/2,-b.h/2);g.restore()}}
function drawPair(g){const p=Z.pair;if(!p)return;plain(g);const E=Z.E,t=ease(p.t/.36),y=pairY(),s=lerp(1.1*KC,Math.min(WIDE?3:1.9,AIR*U/150),t),gap=30*s,r=p.r,after0=p.t-.36,K0=p.done?{...Z.K,hon:Z.K.hon.map(()=>0),fib:Z.K.fib.map((v,i)=>E.party.fibs&&!(r&&r.k==='fib'&&r.g===i)?v:0)}:Z.K;
 g.fillStyle='rgba(38,24,26,'+.42*t*clamp((1.6-p.t)*3,0,1)+')';g.fillRect(0,0,W,TT-8);
 const bad=r&&(r.k==='fib'||r.k==='tie'),none=p.done&&!r,sep=none?Math.sin(after0*30)*6*Math.max(0,1-after0*2)+after0*26:bad?Math.min(1,after0*8)*9:0;
 [[p.a,p.pa,-1],[p.b,p.pb,1]].forEach(([c,q,d])=>{const x=lerp(q[0],W/2+d*(gap+(p.done?sep:-5*(p.t>.3))),t),yy=lerp(q[1],y,t)-Math.sin(t*3.14)*24,b=cardPic(E,K0,c);if(p.torn===c&&p.done){halves(g,b,x,yy,Math.max(0,after0-.05)*1.1,s);return}g.save();g.translate(x,yy);g.rotate(d*.05*t);g.scale(s,s);put(g,b,-b.w/2,-b.h/2);g.restore()});
 if(p.done&&r){if(r.k==='agree'||r.k==='maybe'){ink3(g,W/2,y-74*s*.4,s)}if(r.k==='true')stampAt(g,'tick',W/2+(!isThing(p.b)&&p.b.by===r.g?gap:-gap),y,s*1.2,after0);if(r.k==='tie'){g.strokeStyle=RED;g.lineWidth=5;g.beginPath();for(let i=0;i<=10;i++)g.lineTo(W/2+(i%2?7:-7),y-74*s*.5+i*74*s*.1);g.stroke();stampAt(g,'fingers',W/2,y,s*1.1,after0)}if(p.word){const k=back(after0*5);cutAt(g,p.word,WIDE?44:30,W/2,y-37*s-(WIDE?38:26),W-30,k)}}}
const ink3=(g,x,y,s)=>{g.strokeStyle='#8f9aa6';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-5*s,y+14*s);g.lineTo(x-5*s,y-6*s);g.arc(x,y-6*s,5*s,3.14,0);g.lineTo(x+5*s,y+10*s);g.stroke()},stampAt=(g,k,x,y,s,t)=>{const q=lerp(2.4,1,ease(t*6));g.save();g.globalAlpha=clamp(t*9,0,1);g.translate(x,y);g.rotate(-.2);g.scale(q*s,q*s);put(g,icPic(k),-27,-27);g.restore()};
/* ---- the row of heads, the fibs, the flowers ---- */
function drawHud(g){if(Z.fin)return;const W1=W;hk=HK;hudIn(g,W1/HK);hk=1;arrows(g)}
function hudIn(g,W){plain(g);g.scale(HK,HK);const E=Z.E,K=Z.K,n=E.n,y=TOP()+20;if(Z.ph==='before'||Z.ph==='dark'){const a=Z.ph==='dark'?0:clamp((3.4-Z.t)*2,0,1)*(E.ev===0?0:1);if(a&&Z.t>.2){const k=back((Z.t-.2)*2.4);plain(g);W*=HK;cutAt(g,Z.free?PARTIES[E.p].n:E.title,Math.min(WIDE?44:25,W/15),W/2,y*HK+46*HK,W-40,k)}return}
 const w=Math.min(46,(W-(HK>1?50:66))/n),x0=10;for(let g0=0;g0<n;g0++){const x=x0+w*(g0+.5),here=Z.A[g0].r===Math.round(cam),pop=Z.pop[g0]<.4?1+Math.sin(Z.pop[g0]/.4*3.14)*.35:1,s=(isDown('h'+g0)?.92:1)*pop,yy=y-(Z.sel===g0?3:0);g.save();g.translate(x,yy);g.scale(s,s);ball2(g,here?'#fff3cf':'rgba(255,248,232,.62)',0,0,w/2-2,20);if(Z.sel===g0){g.strokeStyle=GOLD;g.lineWidth=3;g.beginPath();g.ellipse(0,0,w/2-2,20,0,0,7);g.stroke()}drawHead(g,E.g[g0],0,-1,17,Z.K.fib[g0]&&!E.party.fibs?'sad':'shut');const mk1=E.party.fibs?(K.fib[g0]?'tick':0):K.hon[g0]?'tick':K.fib[g0]?(K.safe[g0]?'both':'fingers'):K.safe[g0]?'nocake':0;
  if(mk1){const bx=w/2-9,by=11;if(mk1==='nocake'||mk1==='both'){icon(g,'cake',bx,by-1,10);g.strokeStyle='rgba(184,50,42,.95)';g.lineWidth=3;g.beginPath();g.moveTo(bx-8,by+8);g.lineTo(bx+8,by-9);g.stroke();if(mk1==='both')icon(g,'fingers',-bx,by,9)}else icon(g,mk1,bx,by,11)}g.restore();if(!Z.hush&&!Z.fin)hit(x-w/2,TOP()-4,w,46,()=>{const a=Z.A[g0];if(Z.ph!=='play')return;go(a.tr);a.hop=1;Z.sel=g0;a.wait=Math.max(a.wait,5);snd('pick')},{k:'h'+g0,label:GUESTS[E.g[g0]].n})}
 // fibs tonight: one crossed pair of fingers for each fibber
 const f=K.fib.filter(v=>v).length,fy=y+37;if(E.k){slipAt(g,10,fy-15,E.k*27+10,30,'#ecdcb6');for(let i=0;i<E.k;i++){g.globalAlpha=i<f?1:.72;icon(g,'fingers',28.5+i*27,fy,i<f?14:12);g.globalAlpha=1}}
 if(Z.dare){const s=String(Z.looks);slipAt(g,W-68,fy-14,58,28,'#f3c33f');icon(g,'lens',W-52,fy,11);g.fillStyle=INK;g.font='900 17px '+SERIF;g.textAlign='center';g.textBaseline='middle';g.fillText(s,W-27,fy+1)}else if(E.k){for(let i=0;i<3;i++)icon(g,i<Z.flowers?'bouquet':'wilt',W-22-i*27,fy,14)}
}
function arrows(g){plain(g);const E=Z.E;if(Z.ph==='before'||Z.ph==='dark'||W/RX>=E.R-.02)return;
 // places: a dot for each, and an arrow where more is
 if(E.R>1&&!Z.hush&&!Z.fin){for(const s of[-1,1]){const r=camTo+s;if(r<0||r>=E.R)continue;const x=s<0?19:W-19,yy=FY-AIR*U*.5,want=left().some(c=>s<0?roomOf(c)<camTo:roomOf(c)>camTo),b=want&&!left().some(c=>roomOf(c)===camTo)?Math.sin(clock*5)*3*s:0;ball2(g,'rgba(43,28,22,.3)',x+1+b,yy+2,17,17);ball2(g,'#fbf3df',x+b,yy,17,17);icon(g,roomIcon(E.rooms[r]),x+b,yy-1,11);g.fillStyle=RED;g.beginPath();g.moveTo(x+s*15+b,yy+14);g.lineTo(x+s*5+b,yy+8);g.lineTo(x+s*5+b,yy+20);g.fill();hit(x-24,yy-26,48,52,()=>Z.ph==='play'&&go(camTo+s),{k:'go'+s,label:PLACES[E.rooms[r]][0]})}}}
function drawAccuse(g){const E=Z.E,s=Z.sel;plain(g);if(Z.hush){const h=Z.hush;if(!h.st){const y=FY-32,bw=Math.min(190,W*.5),cx=clamp(px(E.cr,195),170,W-170);if(h.t>.35){btn(g,'It was you!',cx-bw/2+Math.min(60,W*.11),y-8,bw,50,verdict,RED,'#fff8ea',{px:21,pulse:!calm.matches,tilt:-.02});btn(g,'Sorry',cx-bw/2-Math.min(60,W*.11)-26,y-4,72,44,neverMind,'#f7f0e2',INK,{px:16})}}return}
 if(Z.ph!=='play'||s<0||Z.pair||Z.fin||E.last)return;const a=Z.A[s];if(a.r!==Math.round(cam)||Z.K.hon[s]&&!E.party.fibs||Z.K.safe[s]||!gotMe(s)||a.walk)return;if(E.ev===0&&!Z.K.fib[s])return;const x=clamp(px(a.r,a.x),64,W-64),fib=Z.K.fib[s]&&!E.party.fibs,hot=Z.conf[s]&&s===E.cul||lastOne(E,Z.K)===s;if(fib&&!hot&&E.k>1)return;if(fib||hot)btn(g,'It was you!',x-54*HK,FY-34*HK,108*HK,44*HK,()=>accuse(s),RED,'#fff8ea',{px:16*HK,pulse:hot&&!calm.matches,tilt:-.03});else btn(g,'You?',x-30*HK,FY-32*HK,60*HK,42*HK,()=>accuse(s),'#f7ecd0',RED,{px:16*HK,tilt:-.04})}
function drawBubble(g){if(!bub)return;const a=Z.A[bub.g],x0=px(a.r,a.x);if(x0<-20||x0>W+20)return;plain(g);const k=back(bub.t*7)*clamp((bub.l-bub.t)*6,0,1);if(k<=0)return;const fs=W<370?15:WIDE?20:16,w=Math.min(W-24,(bub.text.length>30?250:215)*fs/16),L=wrap(g,bub.text,fs+'px '+SERIF,w-24),tw=Math.max(60,...L.map(l=>g.measureText(l).width))+26,h=L.length*fs*1.25+18,hy=headY(bub.g)-LOOK[Z.E.g[bub.g]].H[1]*GS*U-4,y=Math.max(TOP()+70*HK+h/2-(Z.hush?60:0),hy-h/2-12),by=Math.abs(y-(FY-AIR*U*.5))<h/2+24&&!Z.hush&&Z.ph==='play'&&W/RX<Z.E.R-.02,lo=by&&camTo>0?44:12,hi=by&&camTo<Z.E.R-1?44:12,x=clamp(x0,tw/2+lo,W-tw/2-hi),xb=clamp(x0,x-tw/2+14,x+tw/2-14);g.save();g.translate(x0,y+h/2);g.scale(k,k);g.translate(-x0,-y-h/2);g.fillStyle='#fdf9ef';g.beginPath();g.moveTo(xb-9,y+h/2-3);g.lineTo(x0+(x-x0)*.1+1,y+h/2+13);g.lineTo(xb+9,y+h/2-3);g.fill();slipAt(g,x-tw/2,y-h/2,tw,h,'#fdf9ef','bub');g.font=fs+'px '+SERIF;g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';L.forEach((l,i)=>g.fillText(l,x,y+(i-(L.length-1)/2)*fs*1.25));g.restore()}
function drawHandAt(g,x,y,t,slide){const p=(t*1.05)%1,d=slide?0:p<.35?1-p/.35:p<.55?0:(p-.55)/.45,dx=slide?(.5-ease(p))*120*slide:0;g.save();g.translate(x+dx+10+d*9,y+8+d*13);g.globalAlpha=clamp(t*5,0,1)*(slide?Math.sin(p*3.14):1);if(!slide&&p>.35&&p<.75){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.beginPath();g.arc(-10,-8,8+(p-.35)*60,0,7);g.stroke()}g.rotate(-.35);put(g,memo('hand',()=>bake(60,76,()=>{seed(8);G.translate(24,8);S('#fffaf0',-6,0,6,0,7,24,14,20,20,24,27,24,31,30,28,50,20,62,-2,62,-14,44,-20,34,-14,29,-6,36);ink(1.5,g=>{for(const x of[8,16,23]){g.moveTo(x,26);g.lineTo(x,37)}},'#b9a78f');R(RED,-4,58,26,9)},PZ())),-24,-8);g.restore()}
function drawHand(g){if(!hand||Z.pair||Z.hush)return;const n=hand.n,E=Z.E;if(!n)return;plain(g);const room=r=>{if(r===camTo)return false;drawHandAt(g,W/2,FY-AIR*U*.36,hand.t,r>camTo?1:-1);return true};
 if(n.t==='cake'){if(!room(E.cr))drawHandAt(g,px(E.cr,195),py(-90*foodK()),hand.t)}else if(n.t==='talk'||n.t==='press'){const a=Z.A[n.g];if(!room(a.tr))drawHandAt(g,px(a.r,a.x),headY(n.g)+44*GS*U,hand.t)}else if(n.t==='prop'){if(!room(n.r)){if(n.spot===4)drawHandAt(g,px(E.cr,215),py(-70*foodK()),hand.t);else{const q=spotAt(E.rooms[n.r],n.spot);drawHandAt(g,px(n.r,q.x),py(q.y)+(q.wall?.5:-.5)*q.h*U,hand.t)}}}
 else if(n.t==='pair'){const c=Z.pick===n.p[0]?n.p[1]:Z.pick===n.p[1]?n.p[0]:n.p[0],pg=inTray().indexOf(c)/perPage()|0;if(pg!==Z.page)drawHandAt(g,pg>Z.page?W-20:20,H-SB-54,hand.t);else{const[x,y]=cardAt(c);drawHandAt(g,x,y,hand.t)}}
 else if(n.t==='accuse'){const a=Z.A[n.g];if(!room(a.tr))drawHandAt(g,clamp(px(a.r,a.x),64,W-64),Z.sel===n.g&&!a.walk?FY-14:headY(n.g)+40,hand.t)}else if(n.t==='top'){if(!room(E.cr))drawHandAt(g,px(E.cr,195)-14*foodK()*U,topY()-16,hand.t)}}
function drawFx(g){plain(g);for(const f of fx){const k=f.t/f.l;if(f.k==='bit'||f.k==='cake'){g.save();g.translate(f.x,f.y);g.rotate(f.a+f.w*f.t);g.globalAlpha=clamp((1-k)*3,0,1);const r=f.r;if(f.k==='cake'){g.fillStyle='#fffaf0';g.beginPath();g.ellipse(0,0,r+1.5,r*.8+1.5,0,0,7);g.fill();g.fillStyle=f.c;g.beginPath();g.ellipse(0,0,r,r*.8,0,0,7);g.fill()}else{g.fillStyle='#fffaf0';g.fillRect(-r-1,-r*.7-1,r*2+2,r*1.4+2);g.fillStyle=f.c;g.fillRect(-r,-r*.7,r*2,r*1.4)}g.restore()}
  else if(f.k==='word'){const q=back(f.t*5)*clamp((f.l-f.t)*6,0,1);if(q>0)cutAt(g,f.s,27,f.x,f.y,W-30,q)}else if(f.k==='item'||f.k==='gift'){const q=back(f.t*4)*clamp((f.l-f.t)*4,0,1),x=clamp(f.x,60,W-60),y=Math.max(TOP()+118,f.y-ease(f.t)*34),z=f.k==='gift'?1.5:1.35;g.save();g.translate(x,y);g.scale(q,q);twinkle(g,-30,-18,f.t*1.2%1,'#fff6cf');twinkle(g,28,12,(f.t*1.2+.5)%1,'#fff6cf');ball2(g,'rgba(255,248,230,.93)',0,0,34*z*.8,32*z*.8);icon(g,f.k==='gift'?GIFTS[f.i][0]:f.i,0,0,20*z);g.restore();if(f.k==='gift'){const s=GIFTS[f.i][1],L=wrap(g,s,'15px '+SERIF,220),w=236,h=L.length*19+14,yy=y+36*z*.8+h/2+4,xx=clamp(x,w/2+6,W-w/2-6);if(q>.6){slipAt(g,xx-w/2,yy-h/2,w,h,'#fdf9ef');para(g,s,xx,yy-(L.length-1)*9.4,220,15)}}}
  else if(f.k==='note'){const q=clamp((f.l-f.t)*5,0,1)*back(f.t*6),w=106;if(q>0){g.save();g.translate(clamp(f.x,60,W-60),f.y);g.scale(q,q);slipAt(g,-w/2,-14,w,28,'#fdf9ef');para(g,f.s,0,1,150,15,INK,{it:1});g.restore()}}
  else if(f.k==='flower'){const t=ease(clamp(f.t/.8,0,1));g.save();g.globalAlpha=clamp((f.l-f.t)*3,0,1);g.translate(lerp(f.x,f.x1,t),lerp(f.y,f.y1,t)-Math.sin(t*3.14)*70);g.rotate((1-t)*2);put(g,icPic('bouquet'),-32,-32,64,64);g.restore()}}}
function drawEvening(g){const E=Z.E;sx=sy=0;if(shake>0&&!calm.matches){sx=Math.sin(clock*70)*shake*14;sy=Math.cos(clock*83)*shake*9}
 g.setTransform(D,0,0,D,0,0);g.fillStyle='#4b3a3f';g.fillRect(0,0,W,H);const v=W/RX;if(v>E.R)for(const e of[0,1]){const q=SCENE[E.rooms[e?E.R-1:0]];world(g,e?E.R-1:0);const x=e?390:-900;g.fillStyle=paint(g,q[0]);g.fillRect(x,-FY/U-9,900,FY/U+9);g.fillStyle=paint(g,q[1]);g.fillRect(x,-35,900,200);g.fillStyle='rgba(40,26,30,.3)';g.fillRect(x,-FY/U-9,900,FY/U+200)}
 for(let r=0;r<E.R;r++){const x=px(r,0);if(x<W+RX*.1&&x+RX>-RX*.1){drawRoom(g,r);if(v>1.15&&r!==Math.round(cam)){plain(g);g.fillStyle='rgba(40,26,30,.2)';g.fillRect(px(r,0),0,RX,TT)}}}
 plain(g);const h=Z.hush;if(h){const a=clamp(h.t*3,0,1),X=px(Z.A[h.g].r,Z.A[h.g].x)+sx,Y=headY(h.g)+40;if(h.st!==3){const q=g.createRadialGradient(X,Y,60*U,X,Y,230*U);q.addColorStop(0,'rgba(24,14,26,0)');q.addColorStop(1,'rgba(24,14,26,'+(h.st===2?.45:.78)*(h.st?1:a)+')');g.fillStyle=q;g.fillRect(0,0,W,TT)}}
 drawTray(g);
 if(Z.ph==='dark'){const two=E.slots>1,on=two&&Z.t>1.05&&Z.t<1.75;if(!on){g.fillStyle='rgba(14,9,20,.93)';g.fillRect(0,0,W,H);for(let i=0;i<E.n;i++){const a=Z.A[i],x=px(a.r,a.x),y=headY(i);if((clock*1.3+i*.7)%1.7<.14)continue;for(const s of[-1,1]){ball2(g,'#fff',x+s*8*U,y,5.4*U,6*U);const cx=px(E.cr,195)-x;ball2(g,'#1a1220',x+s*8*U+Math.sign(cx)*2*U,y,2.6*U,3*U)}}const c=Math.sin(Z.t*20)>0;const n=Math.floor(Z.t*4)%3;if(Z.t>.35)cutAt(g,'CHOMP',26+n*5,px(E.cr,195)+(n-1)*36,py(-120)-n*22,W,back(((Z.t*4)%1)*4));if(two)cutAt(g,Z.t<1.4?'1':'2',46,W/2,TOP()+90,W,back((Z.t<1.4?Z.t:Z.t-1.75)*4))}}
 drawHud(g);drawPair(g);drawBubble(g);drawAccuse(g);drawFx(g);if(Z.fin)drawFin(g);drawHand(g);
 if(flash>0&&!calm.matches){plain(g);g.fillStyle='rgba(255,248,225,'+Math.min(.7,flash)+')';g.fillRect(0,0,W,H)}}
function drawFin(g){const f=Z.fin;plain(g);if(!f.dance){const l=TALK[f.i],T1=l[0]==='T',fs=WIDE?24:17,w=Math.min(W-40,280*fs/17),L=wrap(g,l[1],fs+'px '+SERIF,w-30),h=L.length*fs*1.3+22,x=clamp(px(Z.E.cr,195),w/2+8,W-w/2-8),y=Math.max(TOP()+90,topY()-70-h/2);g.fillStyle='#fdf9ef';const tx=T1?px(Z.E.cr,195)-14*foodK()*U:px(Z.E.cr,Z.you.x);const ty=T1?topY()-40:py(9)-62*GS*U,yy=T1?y:ty-h/2-16,xx=T1?x:clamp(tx,w/2+8,W-w/2-8);g.beginPath();g.moveTo(tx-9,yy+h/2-3);g.lineTo(tx,ty);g.lineTo(tx+9,yy+h/2-3);g.fill();slipAt(g,xx-w/2,yy-h/2,w,h,T1?'#fdf9ef':'#f6ecd2','bub');para(g,l[1],xx,yy-(L.length-1)*fs*.624,w-30,fs);if(f.t>.9){const b=Math.sin(clock*5)*2;g.fillStyle=RED;g.beginPath();g.moveTo(xx+w/2-20,yy+h/2-12+b);g.lineTo(xx+w/2-8,yy+h/2-12+b);g.lineTo(xx+w/2-14,yy+h/2-4+b);g.fill()}hits=[];hit(0,0,W,H,finTap,{k:'fin',label:'Go on'})}else{if(f.t>1&&f.t<5.4)cutAt(g,'Nobody ate the cake.',Math.min(26,W/15),W/2,TOP()+64,W-30,back((f.t-1)*2));hits=[]}}

/* ---------- pages: how it ended, the invitations, the guest book ---------- */
function sheetPage(g){plain(g);const b=memo('Rpage'+W+'x'+H,()=>bake(W,H,()=>{G.fillStyle='#4b3a3f';G.fillRect(0,0,W,H);seed(21);for(let i=0;i<9;i++){const p=['news','floral','seamap','ticket','music','dots','leaf','marble','lilac'][i];tear(p,oval((i%3+.5)*W/3+j(20),(i/3|0)*H/3+H/6+j(20),W*.29,H*.21,j(.4),14),{ox:i*30})}G.fillStyle='rgba(60,42,48,.62)';G.fillRect(0,0,W,H)},D));put(g,b,0,0)}
const box=()=>{const w=WIDE?Math.min(W-40,1500):Math.min(W-16,520),t=ST+8,b=H-SB-48;return{x:(W-w)/2,y:t,w,h:b-t}};
const stars=(g,n,x,y,r=13,of=3)=>{for(let i=0;i<of;i++)icon(g,i<n?'rosette':'norosette',x+(i-(of-1)/2)*r*2.1,y,r)};
function drawPage(g){const p=page;p.t+=0;sheetPage(g);const b=box();({won:pWon,lost:pLost,home:pHome,book:pBook,guest:pGuest,end:pEnd})[p.k](g,b,p)}
function nextUp(){const i=nextEvening();start(i)}
// on a wide window the picture stands left and the words right
function split(b,h,y,sm,top,part){return WIDE?{px:b.x+24,py:y+24,pw:b.w*.54,ph:h-48,c:b.x+b.w*.54+24+(b.w*.46-24)/2,tw:b.w*.46-50}:{px:b.x+20,py:y+top,pw:b.w-40,ph:h*part,c:W/2,tw:b.w-(sm?96:40)}}
function pWon(g,b,p){const E=p.E,U0=GUESTS[p.cul],h=WIDE?b.h:Math.min(b.h,560),y=b.y+(b.h-h)/2+(1-back(p.t*2.6))*60,sm=h<430;slipAt(g,b.x,y,b.w,h,'#f7f0e2');const Q=split(b,h,y,sm,sm?52:78,sm?.4:.46),c=Q.c;cutFit(g,'It was '+U0.n,WIDE?38:sm?19:24,c,WIDE?y+h*.2:y+(sm?30:42),Q.tw);const L=LOOK[p.cul],top=L.leg+L.h+L.H[1]*2+34,s=Math.min(3.4,(Q.ph*(WIDE?.86:1)+(WIDE?0:30))/top),gx=Q.px+Q.pw/2-(p.bite>=0?34*(WIDE?2.4:1):0),bot=Q.py+Q.ph;g.save();g.beginPath();g.rect(Q.px,Q.py,Q.pw,Q.ph);g.fillStyle=paint(g,SCENE[E.rooms[E.cr]][0]);g.fill();g.clip();guest(g,p.cul,gx,bot+(WIDE?-14:22),{s,t:clock,f:{mouth:p.t<1.2?'open':'chew',t:clock,wide:p.t<1.2,lx:Math.sin(clock)},crumb:1,sweat:1,arm:[.3,.3]});const f=foodPic(E.food,1),z=WIDE?1.8:1;for(let x=Q.px-20*z,i=0;x<Q.px+Q.pw;x+=130*z,i++)if(Math.abs(x+75*z-gx)>70*z)put(g,f,x,bot-44*z,f.w*z,f.h*z);g.restore();g.strokeStyle='#fffdf6';g.lineWidth=5;g.strokeRect(Q.px,Q.py,Q.pw,Q.ph);
 if(p.bite>=0&&p.t>.8){const k=back((p.t-.8)*3)*(WIDE?1.7:1);g.save();g.translate(Q.px+Q.pw-54*(WIDE?1.8:1),Q.py+Q.ph*.42);g.scale(k,k);g.rotate(.1);slipAt(g,-46,-42,92,84,'#fffdf6');icon(g,'tiny',0,-10,22);para(g,'Not mine. Too small.',0,17,86,13,INK,{it:1});g.restore()}
 let yy=WIDE?y+h*.42:bot+(sm?22:34);const sp=WIDE?84:46;for(let i=0;i<3;i++){const on=i<p.stars,t=p.t-.35-i*.28;if(t>0){g.save();g.translate(c+(i-1)*sp,yy);const k=back(t*3.4);g.scale(k,k);icon(g,on?'rosette':'norosette',0,0,WIDE?38:sm?17:21);g.restore();if(!p['s'+i]&&on){p['s'+i]=1;snd('tick',i*2);burst(c+(i-1)*sp,yy,8)}}}yy+=WIDE?72:sm?28:36;
 const why=p.stars===3?'Nobody insulted. Every fib found.':p.flowers<3?'You had to give flowers away.':'A fib got away.';para(g,why,c,yy,Q.tw,WIDE?21:15,'#5b4a44',{it:1});
 const bh=WIDE?56:46,by=y+h-bh-(WIDE?34:14),x0=WIDE?c-Q.tw/2:b.x+16,tw=WIDE?Q.tw:b.w-32,bw=(tw-12)/2;btn(g,'Parties',x0,by,bw-20,bh,()=>{page={k:'home',i:Math.min(6,E.p),t:0}},'#e9ddc4',INK);const lab=p.free||p.dare||m.done[LAST]?'Another':'Next evening';btn(g,lab,x0+bw-8,by,bw+20,bh,()=>{if(p.dare)start(p.E.ev,{dare:1});else if(p.free||m.done[LAST])start(another(p.E.p,m.more[p.E.p]),{free:m.more[p.E.p]+1});else nextUp()},RED)}
function pLost(g,b,p){if(WIDE)b={x:W/2-300,y:b.y,w:600,h:b.h};const h=Math.min(b.h,360),y=b.y+(b.h-h)/2;slipAt(g,b.x,y,b.w,h,'#f7f0e2');cutAt(g,'Not them',25,W/2,y+44,b.w-30);drawYou(g,W/2,y+h*.62,1.7,{t:clock});para(g,'It was somebody else. A dare has no flowers to spare.',W/2,y+h*.7,b.w-50,16);btn(g,'Parties',b.x+16,y+h-60,b.w*.42,46,()=>{page={k:'home',i:p.E.p,t:0}},'#e9ddc4',INK);btn(g,'Again',b.x+b.w*.52,y+h-60,b.w*.43,46,()=>start(p.E.ev,{dare:1}),RED)}
const openParty=p=>p===0||m.done[p*4-1]>0;
function pager(g,b,i,n,f){const y=b.y+b.h-50;for(const s of[-1,1]){const q=i+s;if(q<0||q>=n)continue;btn(g,s<0?'‹':'›',s<0?b.x+10:b.x+b.w-54,y,44,44,()=>{f(q);snd('page')},'#e9ddc4',INK,{px:26})}}
function pHome(g,b0,p){const n=m.done[27]?8:7,C=WIDE?clamp(b0.w/330|0,2,4):1,last=n-C,i0=p.i=clamp(p.i,0,last),w=C>1?(b0.w-(C-1)*14)/C:b0.w;p.turn=d=>{const q=clamp(i0+d*C,0,last);if(q!==i0){p.i=q;p.t=0;snd('page')}};for(let k=0;k<C;k++)invite(g,{x:b0.x+k*(w+14),y:b0.y,w,h:b0.h},p,i0+k);pager(g,b0,i0,last+1,q=>{p.i=clamp(i0+(q-i0)*C,0,last);p.note=null});btn(g,'Guests',W/2-60,b0.y+b0.h-50,120,44,()=>{page={k:'book',i:0,from:i0,t:0};snd('page')},'#c9d9b4',INK)}
function invite(g,b,p,i){const dx=drag3;slipAt(g,b.x+dx,b.y,b.w,b.h,'#f7f0e2');g.save();g.translate(dx,0);const sm=b.h<470,c=b.x+b.w/2;
 if(i===7){cutFit(g,'Who Invited You?',sm?19:23,c,b.y+(sm?28:42),b.w-98);drawYou(g,c,b.y+b.h*.45,sm?1.6:2.3,{t:clock,free:0});para(g,m.fin?'You both did.':'Seven parties. Seven bites, all too small.',c,b.y+b.h*.52,b.w-60,16,INK,{it:1});btn(g,m.fin?'Once more':'Go and see',c-85,b.y+b.h*.62,170,50,()=>start(LAST),RED)}
 else{const P=PARTIES[i],op=openParty(i);cutFit(g,op?P.n:'Not invited yet',sm?19:23,c,b.y+(sm?26:42),WIDE?b.w-30:b.w-(sm?98:92));let y=b.y+(sm?50:82);const rh=sm?46:clamp((b.h-250)/5,48,WIDE?120:96);
  if(op){for(let k=0;k<4;k++){const e=i*4+k,d=m.done[e],can=e===0||m.done[e-1]>0;const kk='e'+e,x=b.x+14,w=b.w-28;slipAt(g,x,y+(isDown(kk)?2:0),w,rh-7,can?d?'#e3efd2':'#f3d98a':'#ddd2bd');if(can){ball2(g,'rgba(110,74,60,.2)',x+24,y+rh/2-3,20,19);icon(g,'food_'+EVENINGS[e].food,x+24,y+rh/2-4,17)}g.globalAlpha=can?1:.55;g.font='700 '+(W<370?14:15)+'px '+SERIF;g.fillStyle=INK;g.textAlign='left';g.textBaseline='middle';let s=can?EVENINGS[e].n:'. . .';const mw=w-(d?142:62);while(g.measureText(s).width>mw&&s.length>4)s=s.slice(0,-2).trimEnd()+'…';g.fillText(s,x+48,y+rh/2-3);g.globalAlpha=1;if(d)stars(g,d,x+w-46,y+rh/2-4,12);if(can)hit(x,y,w,rh-4,()=>start(e),{k:kk,label:EVENINGS[e].n});y+=rh}
   const all=m.done[i*4+3];const x=b.x+14,w=(b.w-28);if(all){const f=m.fin;btn(g,'Few looks',x,y,f?w/2-5:w,rh-7,()=>start(i*4+2,{dare:1}),m.dares[i]?'#e3efd2':'#f3c33f',INK,{px:16});if(f)btn(g,'New evening '+(m.more[i]+1),x+w/2+5,y,w/2-5,rh-7,()=>start(another(i,m.more[i]),{free:m.more[i]+1}),'#4f8f8b','#fffaf0',{px:16})}y+=rh+(sm?0:6);
   const sw=(b.w-28)/5,sy=y+(sm?16:28),r=sm?15:21;if(sy+r<b.y+b.h-52)for(let k=0;k<5;k++){const xx=x+sw*(k+.5),id=i*4+k,on=k<4?m.gifts.includes(id):m.teeth>i;ball2(g,on?'#fffaf0':'#ddd2bd',xx,sy,r+4,r+3);if(on)icon(g,k<4?GIFTS[id][0]:'tiny',xx,sy,r-1);else{g.fillStyle='#9a8c78';g.font='900 18px '+SERIF;g.textAlign='center';g.fillText('?',xx,sy+1)}hit(xx-sw/2,sy-23,sw,46,()=>{p.note=k<4?(on?GIFTS[id][1]:'Something shiny is still at this party.'):on?'A very small bite. None of the guests fit.':'?';p.noteT=clock;p.noteI=i;snd('pick')},{k:'f'+k,label:'Find'})}
   if(p.note&&clock-p.noteT<3.5&&p.noteI===i){const L=wrap(g,p.note,'15px '+SERIF,b.w-70),hh=L.length*19+16;slipAt(g,b.x+24,sy-34-hh,b.w-48,hh,'#fdf9ef');para(g,p.note,c,sy-34-hh/2-(L.length-1)*9.4,b.w-70,15)}}
  else{icon(g,'letter',c,b.y+b.h*.4,56);para(g,'Finish '+PARTIES[i-1].n+' first.',c,b.y+b.h*.6,b.w-60,17,'#5b4a44',{it:1})}}
 g.restore()}
function pBook(g,b,p){const C=WIDE?8:3,Rw=WIDE?3:b.h>=560?4:2,per=C*Rw,n=24/per;p.i=clamp(p.i,0,n-1);p.turn=d=>{const q=clamp(p.i+d,0,n-1);if(q!==p.i){p.i=q;snd('page')}};const sm=b.h<470;slipAt(g,b.x+drag3,b.y,b.w,b.h,'#f7f0e2');g.save();g.translate(drag3,0);cutAt(g,'Guests',WIDE?30:sm?18:22,W/2,b.y+(sm?24:36),b.w);const y0=b.y+(sm?46:70),h=(b.h-(y0-b.y)-58)/Rw,w=(b.w-20)/C;for(let k=0;k<per;k++){const id=p.i*per+k,on=m.met.includes(id),x=b.x+10+(k%C)*w,y=y0+(k/C|0)*h,kk='u'+id;slipAt(g,x+3,y+3,w-6,h-8,on?'#fffaf0':'#ddd2bd');if(on){drawHead(g,id,x+w/2,y+h*.43,Math.min(w*.38,h*.33)*(isDown(kk)?.94:1),'smile');g.font='700 '+(WIDE?14:13)+'px '+SERIF;g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';const s=GUESTS[id].n;for(let q=WIDE?14:13;g.measureText(s).width>w-22&&q>10;)g.font='700 '+--q+'px '+SERIF;g.fillText(s,x+w/2,y+h-20);if(m.secrets.includes(id))icon(g,GUESTS[id].left,x+w-20,y+20,13);if(m.ate.includes(id))icon(g,'cake',x+18,y+20,13);hit(x,y,w,h,()=>{page={k:'guest',id,back:p,t:0};snd('pick')},{k:kk,label:s})}else{g.fillStyle='#9a8c78';g.font='900 30px '+SERIF;g.textAlign='center';g.textBaseline='middle';g.fillText('?',x+w/2,y+h/2)}}g.restore();pager(g,b,p.i,n,q=>{p.i=q});btn(g,'Parties',W/2-60,b.y+b.h-50,120,44,()=>{page={k:'home',i:p.from||0,t:0};snd('page')},'#f3d98a',INK)}
function pGuest(g,b,p){const id=p.id,U0=GUESTS[id],h=WIDE?b.h:Math.min(b.h,540),y=b.y+(b.h-h)/2,sm=h<430;slipAt(g,b.x,y,b.w,h,'#f7f0e2');const Q=split(b,h,y,sm,sm?46:70,sm?.46:.54),c=Q.c;cutFit(g,U0.n,WIDE?38:sm?19:24,c,WIDE?y+h*.2:y+(sm?26:40),WIDE?Q.tw:b.w-98);g.save();g.beginPath();g.rect(Q.px,Q.py,Q.pw,Q.ph);g.fillStyle=paint(g,'w_teal');g.fill();g.clip();const L=LOOK[id],s=Math.min(3.4,(Q.ph-14)*(WIDE?.88:1)/(L.leg+L.h+L.H[1]*2+34));guest(g,id,Q.px+Q.pw/2,Q.py+Q.ph-(WIDE?18:8),{s,t:clock,dance:!calm.matches&&p.t%6>4,f:{mouth:'smile',t:clock,blink:clock%3.4<.12}});g.restore();const fs=WIDE?22:sm?15:17,tx=c-Q.tw/2,r=WIDE?24:15;let yy=WIDE?y+h*.36:Q.py+Q.ph+(sm?18:28);const S0=m.secrets.includes(id),A=m.ate.includes(id);const row=(ic,t,c1,it)=>{if(ic)icon(g,ic,tx+r-(WIDE?0:12),yy+fs*.4,r);yy+=Math.max(ic?r*1.7:0,para(g,t,c+(ic?r:0),yy,Q.tw-(ic?r*3:0),fs,c1,{it}))+(WIDE?26:sm?4:10)};row(S0?U0.left:0,S0?U0.secret:'Has a secret. Not found yet.',S0?INK:'#7a6b60',!S0);row(A?'cake':0,A?U0.line:'Never caught with cake. So far.',A?INK:'#7a6b60',!A);btn(g,'Back',c-60,y+h-(WIDE?90:56),120,WIDE?56:44,()=>{page=p.back;snd('drop')},'#e9ddc4',INK)}
function pEnd(g,b,p){if(WIDE)b={x:W/2-Math.min(W-40,900)/2,y:b.y,w:Math.min(W-40,900),h:b.h};const h=WIDE?b.h:Math.min(b.h,540),y=b.y+(b.h-h)/2,sm=h<430;slipAt(g,b.x,y,b.w,h,'#f7f0e2');cutFit(g,'Nobody ate the cake.',WIDE?38:sm?18:22,W/2,y+(sm?26:40),b.w-(sm?98:40));para(g,'You two did.',W/2,y+(sm?54:80),b.w,19,INK,{it:1});const k=(h*.66-(WIDE?215:sm?126:175))/172,cy=y+h*.68;g.save();g.translate(W/2,cy);g.scale(k,k);put(g,foodPic('cake',0),-75,-190+0,150,200);g.restore();const ty=cy-FH.cake[0]*k,d=clock*5.2;drawTopper(g,W/2-14,ty+3,1.3*k,{hop:Math.abs(Math.sin(d*.5))*5,smile:1,lx:1,rot:Math.sin(d*.5)*.14});drawYou(g,W/2+17,ty+3,.8*k,{t:clock,dance:1,free:1,dir:-1});
 para(g,`${m.secrets.length} of 24 secrets, ${m.gifts.length} of 28 finds. The invitations keep coming, and every evening is new.`,W/2,y+h*.73,b.w-50,WIDE?19:15);btn(g,'Parties',W/2-80,y+h-62,160,48,()=>{page={k:'home',i:0,t:0}},RED)}

/* ---------- touch. Only taps and slides to the side. Up and down are never ours ---------- */
let drag3=0;
const over=(x,y)=>{for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)return h}return null};
cv.addEventListener('pointerdown',e=>{if(press||e.button>0)return;wake();held=false;focus=-1;const x=e.clientX,y=e.clientY,h=over(x,y);press={id:e.pointerId,x,y,t:performance.now(),h,k:h&&h.k,moved:0,lx:x,lt:performance.now(),v:0,tray:0};try{cv.setPointerCapture(e.pointerId)}catch(q){}});
cv.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId||press.dead)return;const dx=e.clientX-press.x,dy=e.clientY-press.y;if(!press.moved){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)&&performance.now()-press.t<250){press.dead=1;press.k=null;return}if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){press.moved=1;press.k=null;press.x0=e.clientX;if(!page&&Z&&press.y>TT&&pages()>1)press.tray=1}else if(Math.abs(dy)>16){press.dead=1;press.k=null;return}}
 if(press.moved){const q=e.clientX-press.x0,n=performance.now();press.v=(e.clientX-press.lx)/Math.max(8,n-press.lt);press.lx=e.clientX;press.lt=n;if(page)drag3=page.turn?q*.9:0;else if(press.tray)drag2=(Z.page===0&&q>0||Z.page===pages()-1&&q<0)?q*.3:q;else if(Z&&Z.ph==='play'&&!Z.hush&&!Z.fin)drag=(camTo===0&&q>0||camTo===Z.E.R-1&&q<0)?q*.25:q}});
const eye2=()=>clamp(cam-drag/RX,-.3,Z.E.R-.7);
const letGo=take=>{const p=press;press=null;const d=page?drag3:p&&p.tray?drag2:drag,d3=drag3,d2=drag2;if(!p)return;if(p.moved&&take){const far=(w)=>Math.abs(d)>w*.22||Math.abs(p.v)>.45&&Math.sign(p.v)===Math.sign(d)&&Math.abs(d)>14,s=d<0?1:-1;if(page){drag3=0;if(page.turn&&far(W))page.turn(s)}else if(p.tray){drag2=0;for(const c of live())if(c.px!==undefined)c.px+=0;if(far(W)){Z.page=clamp(Z.page+s,0,pages()-1);snd('page')}}else if(Z){cam=eye2();drag=0;if(far(RX)&&Z.ph==='play'&&!Z.hush&&!Z.fin)go(camTo+s)}}else{if(Z&&drag)cam=eye2();drag=drag2=drag3=0}
 if(take&&!p.moved&&!p.dead&&p.h&&p.h.f){p.h.f()}else if(take&&!p.moved&&!p.dead&&!page&&Z){if(Z.pair)endPair();else if(Z.pick){Z.pick=null;snd('drop')}else if(Z.ph==='before')dark()}};
cv.addEventListener('pointerup',e=>{if(press&&press.id===e.pointerId){if(!press.moved&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>16)press.dead=1;letGo(1)}});cv.addEventListener('pointercancel',e=>{if(press&&press.id===e.pointerId)letGo(0)});cv.addEventListener('lostpointercapture',e=>{if(press&&press.id===e.pointerId)letGo(0)});
let focus=-1;
addEventListener('keydown',e=>{if(e.target!==document.body&&e.target!==cv)return;const k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){const s=k==='ArrowRight'?1:-1;held=false;if(page){if(page.turn)page.turn(s)}else if(Z&&Z.ph==='play'&&!Z.hush&&!Z.fin)go(camTo+s);e.preventDefault()}else if(k==='Tab'&&hits.length){focus=(focus+(e.shiftKey?-1:1)+hits.length)%hits.length;e.preventDefault()}else if((k==='Enter'||k===' ')&&!e.repeat){wake();held=false;const h=hits[focus]||(Z&&Z.ph==='before'&&!page?{f:dark}:null);if(h)h.f();e.preventDefault()}else if(k==='Escape'&&Z&&!page){if(Z.hush&&!Z.hush.st)neverMind();Z.pick=null}});
/* ---------- the clock ---------- */
function tick(dt){clock+=dt;for(let i=0;i<later.length;i++){const q=later[i];q.t-=dt}const due=later.filter(q=>q.t<=0);if(due.length){later=later.filter(q=>q.t>0);for(const q of due)q.f()}for(const f of fx){f.t+=dt;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=620*dt}}fx=fx.filter(f=>f.t<f.l);if(fx.length>220)fx.splice(0,fx.length-220);if(shake>0)shake=Math.max(0,shake-dt);if(flash>0)flash=Math.max(0,flash-dt*1.6);
 if(page)page.t+=dt;else if(Z){if(bub&&(bub.t+=dt)>bub.l)bub=null;stepEvening(dt)}cam+=(camTo-cam)*(1-Math.exp(-dt*(calm.matches?40:11)));if(Math.abs(camTo-cam)<.002)cam=camTo;
 const quiet=Z&&!page&&(Z.hush&&Z.hush.st!==2||Z.ph==='dark'||Z.ph==='gasp');band(dt,Z?Z.E.p:0,quiet?0:page?.3:Z&&Z.ph==='before'?.62:.4)}
// the rooms next door are painted a little ahead, one at a time
let warmT=0;function warm(){if(!Z||page||++warmT%14)return;for(let i=0;i<Z.E.R;i++){const n=spr.size;roomPic(Z.E,i);if(spr.size>n)return}for(let i=0;i<Z.E.R;i++)for(let k=2;k<6;k++){const n=spr.size;propPic(SCENE[Z.E.rooms[i]][k]);if(spr.size>n)return}}
function draw(){warm();const g=ctx;hits=[];g.globalAlpha=1;if(page){drawPage(g);drawFx(g)}else if(Z){if(Z.top)Z.top.t=Z.top.t;drawEvening(g)}
 plain(g);if(focus>=0&&hits[focus]){const h=hits[focus];g.strokeStyle='#ffd95a';g.lineWidth=4;g.strokeRect(h.x,h.y,h.w,h.h)}if(held){g.fillStyle='rgba(30,18,24,.35)';g.fillRect(0,0,W,H);drawHandAt(g,W/2,FY-AIR*U*.45,1+performance.now()/1000%1,0)}}
let raf=0,prev=0,acc=0,slow=0;
function loop(now){raf=requestAnimationFrame(loop);if(asleep)return;const d=Math.min(.05,(now-prev)/1000||0);slow=now-prev>26&&now-prev<200?slow+1:Math.max(0,slow-.5);prev=now;if(slow>100&&capD>1){capD=capD>1.5?1.5:1;slow=0;size()}if(held){draw();return}acc+=d*SPEED;let n=0;while(acc>=1/60&&n++<240){acc-=1/60;tick(1/60)}if(n>=240)acc=0;draw()}
function pause(){save();asleep=true;letGo(0);cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running'){const p=AC.suspend();p&&p.catch(()=>{})}held=true}
function resume(){if(!asleep)return;asleep=false;prev=performance.now();if(AC&&!muted){const p=AC.resume();p&&p.catch(()=>{})}if(!raf)raf=requestAnimationFrame(loop)}
function setMute(v){muted=!!v;$('mute').classList.toggle('off',muted);$('mute').setAttribute('aria-pressed',muted);store(OKEY,{mute:muted});if(muted){if(AC){const p=AC.suspend();p&&p.catch(()=>{})}}else wake()}
function told(){return `${m.done.filter(x=>x).length} of 29 evenings solved, ${m.secrets.length} of 24 secrets, ${m.gifts.length} of 28 finds${m.fin?', the ending seen':''}.`}
$('mute').addEventListener('click',()=>setMute(!muted));
{const o=store(OKEY);muted=!!(o&&o.mute);$('mute').classList.toggle('off',muted)}
m=repair(store(KEY));size();
if(!(m.cur&&resumeEvening(m.cur))){if(m.done[LAST])page={k:'home',i:0,t:0};else start(nextEvening())}
addEventListener('resize',()=>{letGo(0);size();if(Z)Z.page=clamp(Z.page,0,pages()-1)});addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resume()});
raf=requestAnimationFrame(t=>{prev=t;raf=requestAnimationFrame(loop)});


/* own.js */
// Nobody Ate the Cake: what the feed needs to know (see shared/page.js).
let kept=null,wait_=0,evening_=0,second=null;
const NIGHTS=[4,8,5,13,2,17,9,20,6,24,12,16];
const party=()=>{start(NIGHTS[evening_++%NIGHTS.length]);wait_=18;second=null};
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute:()=>setMute(!muted),
 still:()=>true, // taps and sideways slides only: a flick anywhere changes games at any moment
 play:()=>{held=false},back:()=>{held=false}, // nothing is lost while nobody touches it, so it goes straight on
 rest:()=>page?48:0,
 tell:told,
 // somebody small goes round the party: lights out, a word with everybody, two cards together, and then the finger. Every evening is another one
 show:{
  start(){save();kept=m;m=born();m.know={talk:1,pair:2,slide:1,press:1,accuse:1,prop:1};evening_=0;party()},
  step(){held=false;hand=null;if(page||!Z||Z.over){party();return}if(Z.ph==='before'){Z.t=.1;if(--wait_<0){dark();wait_=14}return}
   if(Z.ph!=='play'||Z.pair)return;if(--wait_>0)return;if(Z.hush){if(Z.hush.st===2&&Z.hush.t>3){party();return}if(!Z.hush.st&&Z.hush.t>1)verdict();return}
   if(second){const c=second;second=null;if(Z.pick&&live().includes(c)){tapCard(c);wait_=10}return}
   const n=nextMove();if(!n){party();return}wait_=26;if(n.t==='pair'){Z.pick=null;second=n.p[1];tapCard(n.p[0]);wait_=11}else if(n.t==='accuse')accuse(n.g);else if(n.t==='talk'||n.t==='press'){tapGuest(n.g);wait_=n.t==='press'?44:30}
   else if(n.t==='prop'){const c=left().find(c=>c.at===n.r&&c.spot===n.spot);if(c&&c.held){wait_=6;return}if(n.spot<4)tapProp(n.r,n.spot);else{go(n.r);gain(c,px(n.r,195),topY())}}},
  // a mystery only makes sense from its first card, so somebody new begins the first evening. Anybody else is back in theirs
  end(){m=kept;kept=null;second=null;held=false;Z=page=bub=hand=press=null;later=[];fx=[];drag=drag2=drag3=0;if(!(m.cur&&resumeEvening(m.cur))){if(m.done[LAST])page={k:'home',i:0,t:0};else start(nextEvening())}}
 }
});

})();
