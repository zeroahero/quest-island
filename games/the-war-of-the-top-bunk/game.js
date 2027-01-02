/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM  the rules. No page in here: seeded chance, steps of 1/60 s, runs alone in Node. */
const DT=1/60,STEPS=8,NIGHT=125,LATE=170,CAP=20;
// what goes in a hand. aim: what a tap points at (gap, soft = a cushion, row, any, mine = a row with somebody of yours, pull = a cushion to pull away)
const TH={
 cushion:{n:'Cushion',c:2,aim:'gap',say:'One step of the bridge. Anybody may walk on it.',up:'Costs 1 feather when it lands next to your own bed.'},
 fitz:{n:'Fitz',c:3,kid:1,say:'Runs over, takes something, runs back. Has never once walked.',up:'Runs even faster.'},
 blanket:{n:'Blanket',c:3,aim:'soft',say:'A wall for them. Yours crawl under it.',up:'Takes half as long again to pull down.'},
 pillow:{n:'Pillow',c:3,aim:'row',say:'Flies along the row and hits the first thing of theirs.',up:'Hits twice as hard.'},
 dot:{n:'Dot',c:2,kid:1,say:'Very small, very quick. Goes under blankets.',up:'Two Dots for the price of one.'},
 bo:{n:'Big Bo',c:5,kid:1,say:'Slow. Strong. Has eaten the cocoa, the mug and the spoon.',up:'Lasts half as long again.'},
 bolster:{n:'Bolster',c:5,aim:'gap',say:'Three steps of bridge in one go.',up:'Costs 4 feathers.'},
 duck:{n:'Duck',c:2,aim:'any',say:'Squeak! The steps on the stairs come two nearer.',up:'Three nearer.'},
 sock:{n:'Socks',c:2,aim:'any',say:'So quiet that the steps go three back down.',up:'All the way down.'},
 marbles:{n:'Marbles',c:3,aim:'soft',say:'The next one of theirs to step here slips off the bridge.',up:'Enough marbles for two.'},
 otto:{n:'Otto',c:5,kid:1,say:'Brings two cushions of his own and lays them as he goes.',up:'Brings three.'},
 string:{n:'String',c:4,aim:'pull',say:'Pulls any one cushion out of the bridge. Whoever stood there falls.',up:'Costs 3 feathers.'},
 mabel:{n:'Mabel',c:4,kid:1,say:'Jumps over one gap, one blanket or one person.',up:'Jumps twice.'},
 torch:{n:'Torch',c:3,aim:'row',say:'Everyone of theirs in the row stands still, blinking.',up:'Lasts half as long again.'},
 goose:{n:'Goose',c:5,aim:'soft',say:'Sits on the bridge and drops a feather for you now and then.',up:'Drops them faster.'},
 wilf:{n:'Wilf',c:4,kid:1,say:'Sleepwalks. You must never wake one, so the door lets him be.',up:'Walks quicker, still asleep.'},
 cocoa:{n:'Cocoa',c:2,aim:'soft',say:'The next one of yours to pass drinks it: stronger and faster.',up:'Two mugs.'},
 box:{n:'Box',c:5,aim:'soft',say:'A tower. Somebody inside throws socks at them.',up:'Throws faster.'},
 twins:{n:'The twins',c:5,kid:1,say:'Ada and Ida, two for five feathers. They finish each other’s sandwiches.',up:'Both last longer.'},
 spring:{n:'Bedspring',c:3,aim:'soft',say:'Whoever steps on it flies two steps on. It works for both sides.',up:'Only works for yours.'},
 nell:{n:'Nell',c:4,kid:1,say:'Tidy. On her way home she takes the bridge with her.',up:'A feather back for each cushion, twice over.'},
 music:{n:'Music box',c:4,aim:'soft',say:'Near it, all of theirs go slow and droopy.',up:'Plays half as long again.'},
 cat:{n:'Cat',c:4,aim:'row',say:'Walks out, lies down. Nobody gets past a cat.',up:'Yours may step over it.'},
 hugo:{n:'Hugo',c:6,kid:1,say:'Throws small pillows from two steps away.',up:'Throws faster.'},
 rod:{n:'Rod',c:3,aim:'row',say:'Hooks back what they are carrying off, or else a blanket.',up:'Costs 2 feathers.'},
 gus:{n:'Gus',c:4,kid:1,say:'Goes out, lies down in the way and snores.',up:'Snores for even longer.'},
 ghost:{n:'Bedsheet',c:3,aim:'mine',say:'One of yours becomes a ghost. Theirs run home.',up:'Stays a ghost for longer.'},
 quilt:{n:'Quilt',c:4,aim:'row',say:'Hides all of yours in the row when the door opens.',up:'Stays twice as long.'}
};
for(const k in TH){TH[k].id=k;if(TH[k].kid)TH[k].aim='row'}
const KID={fitz:{v:1.2,hp:6,pow:2},dot:{v:2,hp:3,pow:1},bo:{v:.72,hp:15,pow:3},otto:{v:1,hp:7,pow:1.5},mabel:{v:1.15,hp:6,pow:2},wilf:{v:.72,hp:9,pow:1.2},twins:{v:1.1,hp:5,pow:1.6},nell:{v:1.1,hp:7,pow:2},hugo:{v:.85,hp:7,pow:1},gus:{v:.95,hp:18,pow:.8}};
const COUSINS=Object.keys(KID),THINGS=Object.keys(TH);
const ROOMS=[
 {id:'home',n:'The bunk room',R:2,N:5},
 {id:'gran',n:'Grandma’s spare room',R:2,N:5,creak:1},
 {id:'van',n:'The caravan',R:2,N:5,rock:1},
 {id:'tent',n:'The tent, in the rain',R:2,N:5,rain:1},
 {id:'train',n:'The night train',R:2,N:4,train:1},
 {id:'sleep',n:'The big sleepover',R:3,N:5},
 {id:'old',n:'The old nursery',R:2,N:5,old:1}
];
// who sits in the other bed. like: how much more they want a thing than other people do
const LEAD={
 tilda:{n:'Tilda',bag:['fitz','dot','pillow','twins','cocoa','mabel'],like:{kid:1.2,blanket:-2},say:'sends everybody, always'},
 norbert:{n:'Norbert',bag:['blanket','bo','fitz','box','pillow','gus'],like:{blanket:2,box:2,bo:1},say:'builds walls, then sits behind them'},
 cora:{n:'Captain Cora',bag:['fitz','string','pillow','otto','bolster','nell'],like:{string:2.5,otto:1,bolster:1},say:'pulls your bridge away'},
 barney:{n:'Barnaby',bag:['fitz','bo','blanket','pillow','hugo','ghost'],like:{},save:12,say:'saves up, then does everything at once'},
 lotte:{n:'Lotte',bag:['duck','fitz','blanket','wilf','quilt','pillow'],like:{duck:3,wilf:1.5,quilt:1.5},say:'wakes the grown-ups on purpose'},
 finn:{n:'Professor Finn',bag:['marbles','fitz','music','torch','box','pillow'],like:{marbles:2.5,music:2,torch:1},say:'has a trap for that'},
 fern:{n:'Moss and Fern',bag:['fitz','twins','blanket','pillow','spring','cat'],like:{},mirror:1,say:'do whatever you just did'},
 folks:{n:'Mom and Dad',bag:['fitz','bo','blanket','pillow','string','mabel'],like:{kid:.2},say:'were very good at this once'}
};
// 28 nights. sk: how awake they are, 0 to 1. n: how many different things they have
const NIGHTS=[
 ['home','tilda',0.00,1],['home','tilda',0.10,2],['home','norbert',0.16,2],['home','norbert',0.26,3],
 ['gran','lotte',0.21,3],['gran','tilda',0.17,3],['gran','lotte',0.10,4],['gran','norbert',0.51,4],
 ['van','cora',0.00,3],['van','barney',0.34,4],['van','cora',0.40,5],['van','tilda',0.22,5],
 ['tent','finn',0.38,4],['tent','norbert',0.44,5],['tent','cora',0.48,5],['tent','finn',0.66,6],
 ['train','barney',0.42,5],['train','lotte',0.54,5],['train','fern',0.58,5],['train','barney',0.62,6],
 ['sleep','fern',0.56,5],['sleep','finn',0.62,6],['sleep','tilda',0.27,6],['sleep','fern',0.76,6],
 ['old','cora',0.56,6],['old','norbert',0.70,6],['old','finn',0.74,6],['old','folks',0.56,6]
];
const LOOT=['slipper','cap','teddy'];
// small dares, looked at when a night is won
const DARES={
 all:{t:'Lose nothing',ok:S=>S.sd[1].got===0},
 caught:{t:'Get two of them caught at the door',ok:S=>S.sd[1].caught>1},
 safe:{t:'Nobody of yours caught at the door',ok:S=>S.sd[0].caught===0},
 fall:{t:'Make one of them fall off',ok:S=>S.sd[1].fell>0},
 gold:{t:'Catch a gold feather',ok:S=>S.sd[0].gold>0},
 few:{t:'Send no more than six over',ok:S=>S.sd[0].sent<=6},
 back:{t:'Stop one on the way home with your things',ok:S=>S.sd[0].saved>0},
 theirs:{t:'Steal over the bottom row',ok:S=>S.sd[0].low>0},
 calm:{t:'Win before the door has opened twice',ok:S=>S.doors<2},
 behind:{t:'Win after they stole first',ok:S=>S.first===1}
};
const DN=Object.keys(DARES),daresOf=i=>{const a=[];let k=(i*3)%DN.length;while(a.length<2){const d=DN[k%DN.length];if(!(i<2&&(d==='caught'||d==='behind'))&&!a.includes(d))a.push(d);k+=i%2?7:3}return a};

const rnd=S=>{S.rs=S.rs+0x6D2B79F5|0;let t=Math.imul(S.rs^S.rs>>>15,1|S.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(S,a)=>a[Math.floor(rnd(S)*a.length)],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const shuffle=(S,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const out=s=>s?-1:1,bedX=(S,s)=>s?S.N:-1,has=(S,s,id)=>S.sd[s].up.includes(id);
const cost=(S,s,id,r,c)=>{let k=TH[id].c;if(has(S,s,id)){if(id==='bolster'||id==='string'||id==='rod')k--;if(id==='cushion'&&c===(s?S.N-1:0))k--}return k};

const side=(S,bag,up)=>({f:6,bag:bag.slice(),q:[],hand:[],up:up||[],got:0,has:[0,0,0],call:0,caught:0,fell:0,gold:0,sent:0,saved:0,low:0,used:0,last:null,took:0});
// o: {room, seed, bag, up, foe:{lead, bag, up, sk}, first}
const start=o=>{
 const rm=ROOMS.find(r=>r.id===o.room)||ROOMS[0],S={v:1,room:rm.id,R:rm.R,N:rm.N,t:0,rs:(o.seed||1)*7919|0,ev:[],kids:[],fly:[],cats:[],fe:[],nid:1,nf:.5,ng:14,par:{p:0,st:'up',t:0},doors:0,first:-1,over:0,win:-1,late:0,sd:[],lit:[],hid:[],cell:[],tilt:0,drip:null,nd:6,creak:rm.creak?2:-1,first0:!!o.first,slow:0};
 for(let r=0;r<S.R;r++){S.cell.push(Array.from({length:S.N},()=>({on:0,by:0,wall:null,it:null,a:9})));S.lit.push([0,0]);S.hid.push([0,0])}
 S.sd.push(side(S,o.bag,o.up),side(S,o.foe.bag,o.foe.up));S.lead=o.foe.lead;S.brain=[null,{sk:o.foe.sk,like:LEAD[o.foe.lead].like,save:LEAD[o.foe.lead].save||0,mirror:LEAD[o.foe.lead].mirror||0,t:2.5}];
 for(const s of[0,1]){const q=S.sd[s];q.q=o.first||q.bag.length<4?q.bag.slice():shuffle(S,q.bag);q.hand=['cushion'];while(q.hand.length<4&&q.q.length)q.hand.push(q.q.shift())}
 const put=(r,c,s)=>{S.cell[r][c].on=1;S.cell[r][c].by=s};
 if(o.first){for(const c of[0,1,3,4])put(0,c,c<2?0:1);S.sd[0].f=4;spawn(S,0,'fitz',0);const k=S.kids[0];k.x=1.32;S.brain[1].t=16;S.par.p=-4}
 else if(rm.old)for(let c=0;c<S.N;c++)put(0,c,c<S.N/2?0:1);
 else for(let r=0;r<S.R;r++){put(r,0,0);put(r,S.N-1,1)}
 return S};
const ev=(S,k,o)=>{S.ev.push({k,...o})};
const spawn=(S,s,k,r,dx=0)=>{const K=KID[k];let hp=K.hp,u=has(S,s,k);if(u&&(k==='bo'||k==='gus'))hp*=1.5;if(u&&k==='twins')hp+=3;
 const q={id:S.nid++,s,k,r,x:bedX(S,s)-dx*out(s),hp,mx:hp,back:0,carry:-1,st:'run',t:0,a:0,laid:k==='otto'?(u?3:2):0,jump:k==='mabel'?(u?2:1):0,fast:0,ghost:0,hit:0,cd:0,face:out(s)};S.kids.push(q);return q};

const cellAt=(S,r,c)=>S.cell[r]&&S.cell[r][c]||null,on=(S,r,c)=>c>=0&&c<S.N&&S.cell[r][c].on;
const open=(S,r,c)=>{const q=cellAt(S,r,c);return q&&!q.on&&(c===0||c===S.N-1||on(S,r,c-1)||on(S,r,c+1))};
// can side s play this there?
const valid=(S,s,id,r,c)=>{const q=cellAt(S,r,c);if(!q)return false;const a=TH[id].aim;
 if(a==='gap'){if(q.on)return false;return c===(s?S.N-1:0)||on(S,r,c-1)||on(S,r,c+1)}
 if(a==='soft')return !S.late&&!!q.on&&!q.wall&&!q.it&&!S.kids.some(k=>k.s!==s&&k.r===r&&Math.abs(k.x-c)<.5);
 if(a==='pull')return !!q.on&&!q.wall;
 if(id==='duck'||id==='sock')return S.par.st==='up';
 if(a==='mine')return S.kids.some(k=>k.s===s&&k.r===r&&!k.ghost&&k.k!=='gus');
 return true};
// the place nearest to a tap in the same row where it can go, or null
const aim=(S,s,id,r,c)=>{let b=null,bd=99;for(let i=0;i<S.N;i++)if(valid(S,s,id,r,i)){const d=Math.abs(i-c)+(s?i<c:i>c)*.1;if(d<bd){bd=d;b=i}}return b};
const land=(S,r,c,s)=>{const q=S.cell[r][c];q.on=1;q.by=s;q.a=0;q.wall=null;q.it=null;ev(S,'land',{r,c,s})};
const drop=(S,r,c,why)=>{const q=S.cell[r][c];if(!q.on)return;q.on=0;q.wall=null;q.it=null;q.a=0;ev(S,'drop',{r,c,why})};
const noise=(S,n)=>{if(S.par.st==='up'&&S.room!=='train')S.par.p=Math.min(STEPS,S.par.p+n)};
const play=(S,s,slot,r,c)=>{const q=S.sd[s],id=q.hand[slot];if(!id||S.over||S.par.st==='open')return false;const at=aim(S,s,id,r,c);if(at===null)return false;c=at;const p=cost(S,s,id,r,c);if(q.f<p)return false;
 q.f-=p;q.used++;q.last=id;const u=has(S,s,id),cell=S.cell[r][c],T=TH[id];ev(S,'play',{s,id,r,c});
 if(T.kid){q.sent++;spawn(S,s,id,r);if(id==='twins'||id==='dot'&&u)spawn(S,s,id,r,.45)}
 else if(id==='cushion')land(S,r,c,s);
 else if(id==='bolster'){for(let i=0,k=c;i<3;i++,k+=out(s))if(cellAt(S,r,k)&&!on(S,r,k))land(S,r,k,s)}
 else if(id==='blanket'){const h=u?15:10;cell.wall={s,hp:h,mx:h}}
 else if(id==='pillow')S.fly.push({s,r,x:bedX(S,s),v:7*out(s),d:u?8:4,k:'pillow'});
 else if(id==='duck'){if(S.par.st==='up'){S.par.p=Math.min(STEPS,Math.max(0,S.par.p)+(u?3:2))}}
 else if(id==='sock'){if(S.par.st==='up')S.par.p=u?0:Math.max(0,S.par.p-3)}
 else if(id==='string')drop(S,r,c,'string');
 else if(id==='torch')S.lit[r][1-s]=u?6:4;
 else if(id==='quilt')S.hid[r][s]=u?50:25;
 else if(id==='cat')S.cats.push({s,r,x:bedX(S,s),t:0,st:'walk',over:u});
 else if(id==='rod'){let b=null;for(const k of S.kids)if(k.s!==s&&k.r===r&&k.carry>=0)b=k;if(b){loose(S,b);b.cd=1.6;ev(S,'hook',{r,x:b.x,s})}else{let w=-1;for(let i=0;i<S.N;i++){const j=s?S.N-1-i:i;if(S.cell[r][j].wall&&S.cell[r][j].wall.s!==s){w=j;break}}if(w>=0){S.cell[r][w].wall=null;ev(S,'hook',{r,x:w,s,wall:1})}else ev(S,'hook',{r,x:S.N/2-.5,s,none:1})}}
 else if(id==='ghost'){let b=null;for(const k of S.kids)if(k.s===s&&k.r===r&&!k.ghost&&k.k!=='gus'&&(!b||(k.x-b.x)*out(s)>0))b=k;if(b){b.ghost=u?9:6;ev(S,'boo',{r,x:b.x})}}
 else cell.it={k:id,s,t:0,n:id==='marbles'&&u||id==='cocoa'&&u?2:id==='spring'?4:1,hp:id==='goose'?4:id==='box'?9:5,mine:u&&id==='spring'?1:0,cd:0};
 if(slot>0){q.q.push(id);q.hand[slot]=q.q.shift()}
 return true};
// everybody back to bed. again: out you go
const call=(S,s,v)=>{const q=S.sd[s];if(S.over)return;q.call=v===undefined?(q.call?0:1):v;ev(S,'call',{s,v:q.call})};
const grab=(S,i,s=0)=>{const f=S.fe[i];if(!f||S.over)return false;S.fe.splice(i,1);const q=S.sd[s];q.f=Math.min(CAP,q.f+f.n);if(f.n>1)q.gold++;q.took++;ev(S,'feather',{s,x:f.x,y:f.y,n:f.n});return true};
const loose=(S,k)=>{if(k.carry<0)return;S.sd[1-k.s].saved++;ev(S,'saved',{s:1-k.s,l:k.carry,r:k.r,x:k.x});k.carry=-1};
const gone=(S,k,why)=>{loose(S,k);k.dead=1;ev(S,'gone',{s:k.s,kid:k.k,r:k.r,x:k.x,why,g:k.ghost>0});if(why==='fall')S.sd[k.s].fell++;if(why==='door')S.sd[k.s].caught++};
const hurt=(S,k,d,push=0)=>{k.hp-=d;k.hit=.25;if(k.hp<=0){gone(S,k,'sleep');return}if(push&&k.k!=='bo'&&k.k!=='gus'){k.x=clamp(k.x+push,-1,S.N);k.st='run'}};
const taken=(S,s)=>{const h=S.sd[s].has.slice();for(const k of S.kids)if(k.s===s&&k.carry>=0&&!k.dead)h[k.carry]=1;const i=h.indexOf(0);return i<0?3:i}; // the first of the other side's things that still lies there, or 3

const kidStep=(S,k)=>{const K=KID[k.k],me=S.sd[k.s],o=out(k.s),N=S.N,home=bedX(S,k.s),far=bedX(S,1-k.s),u=has(S,k.s,k.k);
 k.t+=DT;k.a+=DT;k.hit=Math.max(0,k.hit-DT);k.ghost=Math.max(0,k.ghost-DT);k.cd=Math.max(0,k.cd-DT);k.fast=Math.max(0,k.fast-DT);
 if(k.st==='jump'){k.j+=DT/.62;k.x=k.x0+(k.x1-k.x0)*Math.min(1,k.j);if(k.j>=1){k.st='run';k.x=k.x1;ev(S,'hop',{r:k.r,x:k.x})}return}
 const c=Math.round(k.x),inB=c>=0&&c<N;if(inB&&!S.cell[k.r][c].on){gone(S,k,'fall');return}
 let pow=K.pow,v=K.v;if(u&&k.k==='fitz')v*=1.25;if(u&&k.k==='wilf')v*=1.35;if(k.fast){v*=1.35;pow*=1.5}
 // drooping near a music box or somebody snoring
 for(let i=0;i<N;i++){const it=S.cell[k.r][i].it;if(it&&it.k==='music'&&it.s!==k.s&&Math.abs(i-k.x)<1.7){v*=.42;pow*=.6;k.droop=1;break}}
 if(S.lit[k.r][k.s]>0||k.cd>0&&k.k!=='hugo'&&k.k!=='otto'){k.st='blink';return}
 const called=(me.call||k.scared>0)&&k.k!=='wilf';if(k.scared>0)k.scared-=DT;
 if(called&&Math.abs(k.x-home)<.12&&k.carry<0){k.st='bed';k.x=home;return}
 if(k.k==='gus'&&k.st==='snore'&&!called){for(const e of S.kids)if(e.s!==k.s&&e.r===k.r&&Math.abs(e.x-k.x)<1&&!e.dead)hurt(S,e,.8*DT);return}
 const back=k.carry>=0||called||k.full,d=back?-o:o;k.face=d;
 // somebody of theirs in the way, or at my heels
 let foe=null,fd=9,reach=k.k==='hugo'?2.3:.62;for(const e of S.kids){if(e.s===k.s||e.r!==k.r||e.dead||e.st==='jump'||e.st==='bed')continue;const g=(e.x-k.x)*d;if(g>-.1&&g<reach&&g<fd){foe=e;fd=g}}
 if(foe&&foe.ghost&&!k.ghost){k.scared=2.2;foe=null}
 if(foe&&!called&&k.jump>0&&fd<.6&&hopTo(S,k,d,2)){k.jump--;return}
 if(foe&&!(k.k==='dot'&&k.carry<0&&foe.k==='bo')){ // Bo is too slow to catch a Dot
  if(k.k==='hugo'){k.st='throw';if(k.cd<=0){k.cd=u?.75:1.1;S.fly.push({s:k.s,r:k.r,x:k.x+d*.3,v:5*d,d:2,k:'small'})}if(fd>.62)return}
  if(k.carry<0||fd<.62){k.st='tickle';hurt(S,foe,pow*DT);noise(S,.12*DT);if(foe.dead)ev(S,'giggle',{r:k.r,x:foe.x});return}}
 for(const e of S.cats)if(e.r===k.r&&e.st==='lie'&&!(e.over&&e.s===k.s)){const g=(e.x-k.x)*d;if(g>0&&g<.62){if(k.jump>0&&hopTo(S,k,d,2)){k.jump--;return}k.st='cat';return}}
 const nx=k.x+d*.5,nc=Math.round(nx),q=nc>=0&&nc<N?S.cell[k.r][nc]:null,here=inB?S.cell[k.r][c]:null;
 // their wall, box or goose
 const stop=q&&q.on&&(q.wall&&q.wall.s!==k.s&&(nc-k.x)*d>0?q.wall:q.it&&q.it.s!==k.s&&(q.it.k==='box'||q.it.k==='goose'||q.it.k==='music')&&(nc-k.x)*d>0?q.it:null);
 if(stop){if(k.k==='dot'&&stop===q.wall)v*=.6;else if(k.jump>0&&hopTo(S,k,d,2)){k.jump--;return}else{k.st='pull';stop.hp-=pow*DT;noise(S,.06*DT);if(stop.hp<=0){if(stop===q.wall)q.wall=null;else q.it=null;ev(S,'torn',{r:k.r,c:nc,s:k.s,k:stop.k||'blanket'})}return}}
 if(q&&!q.on){ // the end of the bridge
  if((nc-k.x)*d<=.62){if(k.laid>0&&!back){k.st='lay';if(k.cd<=0&&k.w){k.laid--;k.w=0;land(S,k.r,nc,k.s)}else if(!k.w){k.w=1;k.cd=.7}return}
   if(k.jump>0&&hopTo(S,k,d,2)){k.jump--;return}
   if(k.k==='gus'&&!called){k.st='snore';ev(S,'snore',{r:k.r,x:k.x});return}
   k.st='edge';return}}
 if(k.k==='gus'&&!called&&(k.x-home)*o>N*.5+.5){k.st='snore';ev(S,'snore',{r:k.r,x:k.x});return}
 k.st='run';let w=v*(k.carry===2?.7:k.carry>=0?.88:1)*(called?1.3:1);if(S.tilt)w*=1+.5*S.tilt*d;const was=c;k.x+=d*w*DT;const now=Math.round(k.x);
 if(now!==was){if(k.k==='nell'&&k.carry>=0&&was>=0&&was<N&&!S.kids.some(e=>e!==k&&e.s===k.s&&e.r===k.r&&Math.round(e.x)===was)){drop(S,k.r,was,'tidy');me.f=Math.min(CAP,me.f+(u?2:1))}
  if(now>=0&&now<N&&S.cell[k.r][now].on){const z=S.cell[k.r][now];if(now===S.creak){S.par.st==='up'&&noise(S,.8);ev(S,'creak',{r:k.r,c:now})}
   const it=z.it;if(it){if(it.k==='marbles'&&it.s!==k.s){if(--it.n<1)z.it=null;ev(S,'slip',{r:k.r,c:now});if(k.k==='bo'){k.cd=2.5;loose(S,k)}else{gone(S,k,'fall');return}}
    else if(it.k==='cocoa'&&it.s===k.s&&!k.fast&&k.k!=='gus'){if(--it.n<1)z.it=null;k.mx=Math.max(k.mx,k.hp+5);k.hp=k.mx;k.fast=12;ev(S,'sip',{r:k.r,c:now})}
    else if(it.k==='spring'&&(!it.mine||it.s===k.s)){k.x=now;if(hopTo(S,k,d,2)||hopTo(S,k,d,1)){if(--it.n<1)z.it=null;ev(S,'boing',{r:k.r,c:now});return}}}}}
 if(!back&&(k.x-far)*o>=-.12){k.x=far-.1*o;k.st='rummage';k.rum=(k.rum||0)+DT;if(k.rum>=.7){k.rum=0;const n=taken(S,k.s);if(n<3){k.carry=n;ev(S,'took',{s:k.s,l:n,r:k.r})}else{k.full=1;const f=Math.min(3,Math.floor(S.sd[1-k.s].f));S.sd[1-k.s].f-=f;me.f=Math.min(CAP,me.f+f);ev(S,'stuffed',{s:k.s,r:k.r})}}}
 else if(back&&(k.x-home)*o<=.06){k.x=home;if(k.carry>=0){me.got++;me.has[k.carry]=1;if(S.first<0)S.first=k.s;if(k.r===S.R-1)me.low++;const f=Math.min(CAP,S.sd[1-k.s].f+6);S.sd[1-k.s].f=f;ev(S,'home',{s:k.s,l:k.carry,n:me.got-1,r:k.r,kid:k.k});k.dead=1;k.carry=-1;if(me.got>=3)finish(S,k.s)}else if(k.full)k.dead=1;else k.st='bed'}};
const hopTo=(S,k,d,n)=>{const c=Math.round(k.x),t=c+d*n;if(t>=0&&t<S.N?!S.cell[k.r][t].on:t<-1||t>S.N)return false;k.st='jump';k.j=0;k.x0=k.x;k.x1=clamp(t,-1,S.N);k.len=n;ev(S,'jump',{r:k.r,x:k.x});return true};
const finish=(S,w)=>{if(S.over)return;S.over=1;S.win=w;ev(S,'over',{w})};

const step=S=>{if(S.over){S.over+=DT;return}
 const P=S.par,rm=S.room;
 if(P.st==='open'){P.t+=DT;if(P.t>2.4){P.st='down';P.t=0;for(const q of S.sd)q.call=0;ev(S,'shut')}return} // the whole room holds its breath
 S.t+=DT;
 if(P.st==='down'){P.t+=DT;P.p=STEPS*(1-P.t/3);if(P.t>3){P.st='up';P.p=0}}
 else{const was=Math.floor(P.p);P.p+=DT*(rm==='train'?.33:.2);if(Math.floor(P.p)>was&&P.p>0)ev(S,'step',{p:Math.floor(P.p)});
  if(P.p>=STEPS){P.p=STEPS;P.st='open';P.t=0;S.doors++;ev(S,'door');for(const k of S.kids)if(!k.dead&&k.k!=='wilf'&&k.st!=='bed'&&!S.hid[k.r][k.s]&&(k.x-bedX(S,k.s))*out(k.s)>.25)gone(S,k,'door');S.kids=S.kids.filter(k=>!k.dead);return}}
 if(rm==='van')S.tilt=S.t<5?0:Math.sin((S.t-5)*Math.PI*2/15);
 for(let r=0;r<S.R;r++)for(const s of[0,1]){S.lit[r][s]=Math.max(0,S.lit[r][s]-DT);S.hid[r][s]=Math.max(0,S.hid[r][s]-DT)}
 for(const q of S.sd)q.f=Math.min(CAP,q.f+DT*(S.late?.8:.4));
 // feathers
 S.nf-=DT;if(S.nf<=0){S.nf=.95+rnd(S)*.5;S.half=1-(S.half||0);const g=S.t>S.ng;if(g)S.ng=S.t+24+rnd(S)*14;S.fe.push({x:(S.half?.5:0)+.04+rnd(S)*.42,y:-.05,n:g?5:1,p:rnd(S)*6,t:0,id:S.nid++})}
 for(let i=S.fe.length-1;i>=0;i--){const f=S.fe[i];f.t+=DT;f.y+=DT*(f.n>1?.15:.115);f.sx=Math.sin(f.t*1.7+f.p)*.045+(S.tilt||0)*.03;if(f.y>1.04)S.fe.splice(i,1)}
 // rain comes in
 if(rm==='tent'){if(S.drip){S.drip.t+=DT;if(S.drip.t>3.4){const q=S.drip;S.drip=null;if(on(S,q.r,q.c)){if(S.cell[q.r][q.c].wall)ev(S,'plop',q);else drop(S,q.r,q.c,'rain')}}}else if((S.nd-=DT)<=0){S.nd=5;S.dh=1-(S.dh||0);const a=[];for(let r=0;r<S.R;r++)for(let c=0;c<S.N;c++)if(S.cell[r][c].on&&(S.dh?c>=S.N/2-.6:c<=S.N/2-.4))a.push({r,c,t:0});if(a.length)S.drip=pick(S,a)}}
 for(let r=0;r<S.R;r++)for(let c=0;c<S.N;c++){const q=S.cell[r][c],it=q.it;q.a+=DT;if(q.wall&&(q.wall.hp-=DT*.32)<=0){q.wall=null;ev(S,'torn',{r,c,s:0,k:'blanket'})}if(!it)continue;it.t+=DT;const u=has(S,it.s,it.k);
  if(it.k==='goose'){it.cd+=DT;if(it.cd>(u?1.5:2.2)){it.cd=0;S.sd[it.s].f=Math.min(CAP,S.sd[it.s].f+1);ev(S,'egg',{r,c,s:it.s})}if(it.t>40)q.it=null}
  else if(it.k==='marbles'&&it.t>18)q.it=null;
  else if(it.k==='music'&&it.t>(u?24:16))q.it=null;
  else if(it.k==='box'){it.cd-=DT;if(it.cd<=0){let b=null,bd=2.7;for(const k of S.kids)if(k.s!==it.s&&k.r===r&&!k.dead&&k.st!=='bed'&&Math.abs(k.x-c)<bd){bd=Math.abs(k.x-c);b=k}if(b){it.cd=u?1:1.5;S.fly.push({s:it.s,r,x:c,v:6*(b.x<c?-1:1),d:1.7,k:'sock'})}}if(it.t>45)q.it=null}}
 for(const c of S.cats){c.t+=DT;if(c.st==='walk'){const d=out(c.s),n=Math.round(c.x+d*.55),mid=(c.x-(S.N-1)/2)*d;if(n>=0&&n<S.N&&!on(S,c.r,n)&&c.x>-.6&&c.x<S.N-.4||mid>=0||S.kids.some(k=>k.s!==c.s&&k.r===c.r&&(k.x-c.x)*d>0&&(k.x-c.x)*d<.75)){c.st='lie';c.t=0;ev(S,'purr',{r:c.r,x:c.x})}else if(!(n>=0&&n<S.N&&!on(S,c.r,n)))c.x+=d*1.1*DT;else{c.st='lie';c.t=0}}
  const z=Math.round(c.x);if(z>=0&&z<S.N&&!on(S,c.r,z)||c.st==='lie'&&c.t>11){c.dead=1;ev(S,'catgo',{r:c.r,x:c.x})}}
 S.cats=S.cats.filter(c=>!c.dead);
 for(const f of S.fly){f.x+=f.v*DT;const d=Math.sign(f.v);let hit=null;for(const k of S.kids)if(k.s!==f.s&&k.r===f.r&&!k.dead&&k.st!=='bed'&&k.st!=='jump'&&Math.abs(k.x-f.x)<.3){hit=k;break}
  const c=Math.round(f.x),q=c>=0&&c<S.N?S.cell[f.r][c]:null;
  if(hit){f.dead=1;ev(S,'poof',{r:f.r,x:f.x,n:f.d,k:f.k});hurt(S,hit,f.d,f.k==='pillow'?d*.7:0)}
  else if(q&&f.k!=='sock'&&Math.abs(c-f.x)<.15){const w=q.wall&&q.wall.s!==f.s?q.wall:q.it&&q.it.s!==f.s&&(q.it.k==='box'||q.it.k==='goose'||q.it.k==='music')?q.it:null;if(w){f.dead=1;w.hp-=f.d;ev(S,'poof',{r:f.r,x:f.x,n:f.d,k:f.k});if(w.hp<=0){if(w===q.wall)q.wall=null;else q.it=null;ev(S,'torn',{r:f.r,c,s:f.s,k:w.k||'blanket'})}}}
  if(f.x<-1.2||f.x>S.N+.2)f.dead=1}
 S.fly=S.fly.filter(f=>!f.dead);
 const ord=S.half?S.kids.slice():S.kids.slice().reverse();for(const k of ord)if(!k.dead&&!S.over)kidStep(S,k);S.kids=S.kids.filter(k=>!k.dead);
 for(const s of[1,0])if(S.brain[s])think(S,s,S.brain[s]);
 if(!S.over){const[a,b]=S.sd;if(S.t>NIGHT&&!S.late){if(a.got!==b.got)finish(S,a.got>b.got?0:1);else{S.late=1;for(let r=0;r<S.R;r++)for(let c=0;c<S.N;c++){const q=S.cell[r][c];q.wall=q.it=null;if(!q.on)land(S,r,c,c<S.N/2?0:1)}ev(S,'late')}}
  else if(S.late){if(a.got!==b.got)finish(S,a.got>b.got?0:1);else if(S.t>LATE)finish(S,2)}}};

/* ---------- somebody who plays: the other bed, and the test players too. Same feathers, same prices, same rules. */
const look=(S,s,r)=>{const o=out(s),me=bedX(S,s),v={miss:0,reach:0,theirs:0,thief:null,near:99,mine:0,minePow:0,edge:0,foeEdge:0,first:-1,wall:0};let run=1;
 for(let i=0;i<S.N;i++){const c=s?S.N-1-i:i,q=S.cell[r][c];if(!q.on){v.miss++;if(v.first<0)v.first=c;run=0}else if(run)v.reach++;if(q.wall&&q.wall.s!==s)v.wall++}
 for(const k of S.kids){if(k.r!==r||k.dead)continue;if(k.s===s){v.mine++;v.minePow+=k.hp;if(k.st==='edge')v.edge++}else{v.theirs+=k.hp;const d=(k.x-me)*o;if(k.carry>=0)v.thief=k;else if(k.st!=='bed'&&k.k!=='gus')v.near=Math.min(v.near,d);if(k.st==='edge')v.foeEdge++}}return v};
const think=(S,s,b)=>{const q=S.sd[s],sk=b.sk,P=S.par;
 // gathering: only feathers that anybody could catch, one at a time
 b.g=(b.g===undefined?1:b.g)-DT;if(b.g<=0){b.g=.7+(1-sk)*2+rnd(S)*.6;let bi=-1;S.fe.forEach((f,i)=>{if((s?f.x>.5:f.x<=.5)&&f.y>.12&&(bi<0||f.n>S.fe[bi].n))bi=i});if(bi>=0&&rnd(S)<.5+sk*.5)grab(S,bi,s)}
 // the stairs
 if(P.st==='up'){const lim=8-(.9+sk*1.5);if(b.dz===undefined)b.dz=rnd(S);if(P.p<1)b.dz=rnd(S);
  if(!q.call&&P.p>=lim&&b.dz<.25+sk*.75){let w=0;for(const k of S.kids)if(k.s===s&&k.carry<0&&k.k!=='wilf'&&k.k!=='gus'&&!S.hid[k.r][s])w=1;if(w)call(S,s,1)}}
 b.t-=DT;if(b.t>0)return;b.t=(2.7-1.9*sk)*(.75+rnd(S)*.5);
 if(b.save){if(q.f>=b.save)b.go=1;if(!b.go&&!S.kids.some(k=>k.s!==s&&k.carry>=0)&&q.f<b.save&&S.t>8&&rnd(S)<.8)return;if(q.f<4)b.go=0;if(b.go)b.t*=.45}
 let best=null,bs=1.2+(q.f<6?.6:0)-(q.f>14?1.5:0);const V=[];for(let r=0;r<S.R;r++)V.push(look(S,s,r));
 const near=P.st==='up'&&P.p>5.4,mir=b.mirror&&S.sd[1-s].last;
 for(let slot=0;slot<q.hand.length;slot++){const id=q.hand[slot],T=TH[id];if(!id)continue;for(let r=0;r<S.R;r++){const v=V[r];let sc=0,c=s?S.N-1:0;
  if(id==='cushion'||id==='bolster'){let bc=-1;for(let i=0;i<S.N;i++){const j=s?S.N-1-i:i;if(valid(S,s,id,r,j)){bc=j;break}}if(bc<0)continue;c=bc;sc=2.4+(S.N-v.miss)*.45+v.edge*3-(v.foeEdge&&!v.mine?3.5:0)+(r===(S.t/40|0)%S.R?.6:0);if(id==='bolster')sc+=v.miss>1?1.4:-2;if(v.miss===0)continue}
  else if(T.kid){const K=KID[id];sc=v.miss===0?5:v.miss===1?3.2:.6;if(id==='otto')sc=v.miss===0?4.5:v.miss<=2?5.5:3;if(id==='mabel'&&v.miss===1)sc=5;if(v.wall)sc-=id==='dot'||id==='mabel'?0:1;if(v.near<4&&v.near>.4)sc+=K.hp>5?2.4:.3;if(v.thief)sc+=K.v>1?1.8:.3;sc-=v.theirs*.09;sc+=Math.min(2,v.minePow*.12)*(v.miss?-.6:1);if(near)sc-=id==='wilf'?-1.5:4.5*(.3+sk*.7);if(id==='gus')sc=(v.near<5?4.4:2)-(v.mine?2:0)-(near?4:0)}
  else if(id==='blanket'){let bc=-1;for(let i=S.N>4?1:0;i<S.N-1;i++){const j=s?S.N-1-i:i;if(valid(S,s,id,r,j)){bc=j;break}}if(bc<0)continue;c=bc;sc=(v.miss<2?2.6:.8)+(v.near<5&&v.near>1.4?2.2:0);for(const w of S.cell[r])if(w.wall&&w.wall.s===s)sc-=2.6;if(v.thief){const p=v.thief,j=Math.round(p.x)-out(s)*-1;if(j>=0&&j<S.N&&valid(S,s,id,r,j)){c=j;sc=5.5}}}
  else if(id==='pillow'){sc=v.thief?6:v.near<S.N?2.4+(v.near<2.5?1.6:0):v.wall&&v.mine?3:-2}
  else if(id==='torch')sc=v.thief&&v.mine?5.5:v.near<2.5?3.2:v.mine&&v.theirs?3:-2;
  else if(id==='string'){let bc=-1,bv=-9;for(let i=0;i<S.N;i++){const j=s?S.N-1-i:i;if(!valid(S,s,id,r,j))continue;let w=v.miss===0?2.2:0;for(const k of S.kids)if(k.r===r&&Math.abs(k.x-j)<.55)w+=k.s===s?-6:k.carry>=0?6:3;if(v.mine)w-=2;if(w>bv){bv=w;bc=j}}if(bc<0)continue;c=bc;sc=bv}
  else if(id==='marbles'||id==='music'||id==='box'||id==='goose'||id==='cocoa'||id==='spring'){let bc=-1;for(let i=id==='cocoa'||id==='goose'?0:1;i<S.N;i++){const j=s?S.N-1-i:i;if(valid(S,s,id,r,j)){bc=j;break}}if(bc<0)continue;c=bc;sc=id==='goose'?(v.near>8?3.4:.5):id==='cocoa'?(v.miss<2?2.6:.4):id==='spring'?(v.miss<2?2.2:0):(v.miss<2?2.8:1)+(v.near<5&&v.near>1.6?1.8:0);if(S.cell[r].some(w=>w.it&&w.it.s===s))sc-=1.6}
  else if(id==='duck'){let a=0,m=0;for(const k of S.kids)if(k.st!=='bed'&&k.k!=='wilf'&&!S.hid[k.r][k.s])k.s===s?m+=k.carry>=0?3:1.4:a+=k.carry>=0?3:1.4;sc=P.st!=='up'?-9:P.p>=STEPS-(has(S,s,id)?3:2)?a*2.4-m*2.4:.6+a*.4-m;c=0}
  else if(id==='sock'){let m=0;for(const k of S.kids)if(k.s===s&&k.st!=='bed')m+=k.carry>=0?3:1;sc=P.st==='up'&&P.p>5?m*1.7-.4:-3}
  else if(id==='cat')sc=v.near<S.N-1&&!v.mine?4:v.miss===0&&!v.mine?1.6:-1;
  else if(id==='rod')sc=v.thief?6.5:v.wall&&v.mine?3:-3;
  else if(id==='ghost')sc=v.mine&&v.theirs?3.8:v.mine?1.6:-9;
  else if(id==='quilt')sc=v.mine&&P.p>4&&!S.hid[r][s]?3+v.mine:-1;
  sc+=((b.like[id]||0)+(T.kid?b.like.kid||0:0))*.6;if(mir===id)sc+=2.5;sc+=(rnd(S)-.5)*(1-sk)*6;sc-=T.c*.12;
  if(sc>bs&&valid(S,s,id,r,c)){bs=sc;best=[slot,r,c,id]}}}
 if(best&&q.f>=cost(S,s,best[3],best[1],best[2]))play(S,s,best[0],best[1],best[2])};

/* ---------- the book: what is kept between nights */
const OPENING=['fitz'],POOL=['dot','bo','bolster','duck','marbles','otto','sock','mabel','string','goose','torch','wilf','cocoa','box','twins','spring','nell','music','cat','hugo','rod','gus','ghost','quilt'];
const FINDS=[['One sock','It has been looking for the other one too.'],['A very old raisin','Nobody will say how old.'],['The good scissors','Everybody was blamed for these.'],['A letter to a tooth','It asks for a raise.'],['Half a biscuit','The other half denies it.'],['A button with four holes','Whose shirt is open?'],['The remote','They bought a new television.'],['A marble with a cloud in it','It rains in there on Mondays.'],['A left mitten','It waves back.'],['Someone’s homework','Due when Dad was nine.'],['A paper crown','Worn once, for eleven minutes.'],['The missing jigsaw piece','It is all sky.'],['A spoon','It was a shovel for a while.'],['A map of the bed','Here be crumbs.'],['A bottle cap','Worth a fortune in second grade.'],['A plastic dinosaur','Did not die out. Was under here.'],['A birthday candle','Its wish is still in it.'],['A key','It opens nothing in this house.'],['A tiny chair','Somebody tiny is standing.'],['A photo of a bear','Two children hold it. They look like Mom and Dad.']];
const fresh=()=>({v:1,night:0,won:[],own:OPENING.slice(),bag:OPENING.slice(),up:[],mm:0,dares:{},lost:0,finds:[],dry:0,offer:null,seed:1,end:0,extra:0,best:0,seen:{},mute:0,plays:0,done:{}});
const bagSize=B=>B.night<4?3:B.night<8?4:B.night<14?5:6;
const patchCost=id=>TH[id].c>4?3:2;
// the next night, or one picked from the list
const setup=(B,i,extra)=>{const seed=B.seed*31+B.plays*17+7;
 if(extra){const S0={rs:seed*7919|0};const all=THINGS.filter(k=>k!=='cushion'),kids=shuffle(S0,COUSINS),rest=shuffle(S0,all.filter(k=>!TH[k].kid)),mk=n=>[...kids.slice(n,n+3),...rest.slice(n,n+3)],lead=pick(S0,Object.keys(LEAD)),a=mk(0),b=mk(4);
  return{room:pick(S0,ROOMS).id,seed,bag:a,up:[],extra:1,foe:{lead,bag:b,up:[],sk:clamp(.62+Math.min(.36,(B.extra||0)*.03)-.06*Math.min(4,B.lost),.4,1)}}}
 const[room,lead,sk,n]=NIGHTS[i],L=LEAD[lead],foeUp=['cushion',...L.bag].slice(0,Math.min(i<8?0:i<16?1:i<24?2:3,B.up.length));
 return{room,seed,bag:B.bag.slice(0,6),up:B.up.slice(),first:i===0&&!B.won.includes(0)&&!B.lost,foe:{lead,bag:L.bag.slice(0,n),up:foeUp,sk:Math.max(0,sk-.13*Math.min(7,B.lost))}}};
// what a finished night leaves. Gives back what is new
const settle=(B,S,i,extra)=>{const r={win:S.win===0,draw:S.win===2,mm:0,dares:[],offer:null,find:-1,room:0,end:0};B.plays++;
 if(!r.win){B.lost++;return r}
 B.lost=0;if(extra){B.extra++;B.best=Math.max(B.best,B.extra);r.mm=1;B.mm+=1}
 else{const key=i;const had=B.dares[key]||[];for(const d of daresOf(i))if(DARES[d].ok(S)&&!had.includes(d)){had.push(d);r.dares.push(d)}B.dares[key]=had;r.mm=r.dares.length+(B.won.includes(i)?0:1);B.mm+=r.mm;
  if(!B.won.includes(i)){B.won.push(i);const left=B.fixed||[];if(i===0){give(B,'blanket');r.got='blanket'}else if(i===1){give(B,'pillow');r.got='pillow'}else{const pool=POOL.filter(k=>!B.own.includes(k));if(pool.length){const S0={rs:(B.seed*13+i*101)|0};const ki=pool.filter(k=>TH[k].kid).slice(0,3),th=pool.filter(k=>!TH[k].kid).slice(0,4);let a=pick(S0,ki.length?ki:th),bb=pick(S0,(th.length&&ki.length?th:pool).filter(k=>k!==a));B.offer=bb?[a,bb]:[a];r.offer=B.offer}}
   B.night=Math.max(B.night,Math.min(NIGHTS.length,i+1));r.room=i%4===3&&i<27;if(i===27&&!B.end){B.end=1;r.end=1}}}
 // something from under the bed: four times in ten, and never three nights running without
 const lack=FINDS.map((_,k)=>k).filter(k=>!B.finds.includes(k)&&(k<19||B.night>=24));if(lack.length){const S0={rs:(B.seed*77+B.plays*131)|0};if(B.dry>=2||rnd(S0)<.4){r.find=pick(S0,lack);B.finds.push(r.find);B.dry=0}else B.dry++}
 return r};
const give=(B,id)=>{if(!TH[id]||B.own.includes(id))return;B.own.push(id);if(B.bag.length<bagSize(B))B.bag.push(id)};
const take=(B,id)=>{if(!B.offer||!B.offer.includes(id))return false;B.offer=null;give(B,id);return true};
const toggle=(B,id)=>{if(!B.own.includes(id))return false;const i=B.bag.indexOf(id);if(i>=0){if(B.bag.length<2||TH[id].kid&&!B.bag.some(k=>k!==id&&TH[k].kid))return false;B.bag.splice(i,1);return true}if(B.bag.length>=bagSize(B))return false;B.bag.push(id);return true};
const patch=(B,id)=>{if(B.up.includes(id)||!(id==='cushion'||B.own.includes(id))||B.mm<patchCost(id))return false;B.mm-=patchCost(id);B.up.push(id);return true};
const mend=x=>{const B=fresh();if(!x||typeof x!=='object'||x.v!==1)return B;const num=(v,a,b,d)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):d,list=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
 B.won=list(x.won,i=>Number.isInteger(i)&&i>=0&&i<28);B.night=num(x.night,0,28,0);B.night=Math.min(B.night,B.won.length?Math.max(...B.won)+1:0);B.own=list(x.own,k=>TH[k]&&k!=='cushion');if(!B.own.includes('fitz'))B.own.unshift('fitz');B.bag=list(x.bag,k=>B.own.includes(k)).slice(0,bagSize(B));if(!B.bag.some(k=>TH[k].kid))B.bag=['fitz',...B.bag].slice(0,bagSize(B));
 B.up=list(x.up,k=>k==='cushion'||B.own.includes(k));B.mm=num(x.mm,0,999,0);B.lost=num(x.lost,0,99,0);B.finds=list(x.finds,i=>Number.isInteger(i)&&i>=0&&i<FINDS.length);B.dry=num(x.dry,0,9,0);B.offer=Array.isArray(x.offer)?list(x.offer,k=>TH[k]&&k!=='cushion'&&!B.own.includes(k)):null;if(B.offer&&!B.offer.length)B.offer=null;
 B.seed=num(x.seed,1,1e6,1);B.end=B.won.includes(27)?1:0;B.extra=num(x.extra,0,9999,0);B.best=num(x.best,0,9999,0);B.mute=x.mute?1:0;B.plays=num(x.plays,0,99999,0);if(x.seen&&typeof x.seen==='object')for(const k in x.seen)if(/^[a-z]{1,12}$/.test(k))B.seen[k]=1;
 if(x.dares&&typeof x.dares==='object')for(const k in x.dares)if(/^\d+$/.test(k)&&+k<28)B.dares[k]=list(x.dares[k],d=>DARES[d]);return B};
/* END SIM */

/* ---------- shadow puppets: black card with holes in it, in front of a lit sheet */
const INK='#150a10',RIM='#ffcf85',LIT='#ffe0a0',GEL=[['#ff7a3d','#ffc04d','#ff5a5f'],['#46c9bd','#9fe3ff','#6f9dff']],FONT='"Trebuchet MS","Avenir Next",system-ui,sans-serif';
const P=s=>new Path2D(s),TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<0?0:t>1?1:t*t*(3-2*t),pop=t=>t>=1?1:t<=0?0:1+Math.pow(2,-9*t)*Math.sin((t*9-.75)*2.1);
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p};
const rr=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);const p=new Path2D();p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();return p};
const star=(x,y,r,n=5,k=.45)=>{const p=new Path2D();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;p[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}p.closePath();return p};
// a thing cut from card: solid = shapes, lines = [path, width], holes = [path, colour]
const card=(g,o,rim=1,ink=INK)=>{if(rim){g.strokeStyle=g.fillStyle=rim===1?RIM:rim;g.lineJoin=g.lineCap='round';for(const[p,w]of o.lines||[]){g.lineWidth=w+2.6;g.stroke(p)}g.lineWidth=2.6;for(const p of o.solid||[])g.stroke(p)}
 g.fillStyle=g.strokeStyle=ink;g.lineJoin=g.lineCap='round';for(const[p,w]of o.lines||[]){g.lineWidth=w;g.stroke(p)}for(const p of o.solid||[])g.fill(p);for(const[p,c,w]of o.holes||[]){if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}};
// heads look to the right; 0,0 is the neck
const FACE='M-7-2C-13-6-13-17-6-21C1-25 10-21 11-14L14.5-10.5L11.5-8.5C11.5-4 7-1 2-1Z';
const HEAD={
 fitz:{s:['M4-22C-2-27-10-26-13-29C-13-25-15-24-19-24C-16-21-17-18-21-16C-16-15-15-12-17-8C-13-9-10-8-8-5L-3-14L8-18C12-21 11-25 15-27C10-28 7-26 4-22Z'],e:0},
 dot:{s:['M-10-10C-13-20-4-25 4-23C9-22 12-18 11-15C5-19 0-18-3-13L-6-4Z','M-3-22C-8-29-4-37 3-36C0-33 7-32 5-27C4-24 1-22-3-22Z'],e:1},
 bo:{s:['M-9-13C-10-22-2-25 5-23C10-22 11-18 11-16C4-19-3-19-5-14Z','M1-23C-1-28 3-30 6-28C4-27 5-25 4-23Z'],e:0},
 otto:{s:['M-12-14C-12-25 8-27 12-16L19-15C20-13 18-12 16-12L-11-12Z','M-3-24L1-27L4-24Z'],e:0},
 mabel:{s:['M-9-8C-14-20-4-26 4-23C10-22 12-17 11-15C5-19-1-18-3-13L-5-5Z'],b:1,e:1},
 wilf:{s:['M-10-13C-9-24 7-26 12-15Z','M-9-14C-13-25-24-24-27-13C-29-8-26-6-24-8C-22-16-15-14-6-13Z'],bob:[-25,-7],e:2},
 twins:{s:['M-10-10C-13-20-4-25 4-23C9-22 12-18 11-15C5-19 0-18-3-13L-6-4Z'],o:[[-9,-23,5],[4,-27,5]],e:1},
 nell:{s:['M-11 0C-16-16-8-26 3-24C11-22 13-16 11-14C4-17-1-17-2-12L-2-1C-5 1-8 1-11 0Z'],e:1},
 hugo:{s:[],o:[[-9,-8,5.5],[-12,-15,6],[-8,-22,6],[0,-25,6],[7,-22,5]],e:3},
 gus:{s:['M-10 2C-15-14-9-26 3-25C10-24 12-19 12-17C6-19 2-17 2-11C2-6 4-3 5 1Z'],o:[[-8,-24,4.5],[5,-26,4]],e:2},
 me:{s:['M-12-13C-13-26 11-28 13-14L-12-13Z','M-11-15L-27-19C-29-19-29-16-27-15.6L-11-12Z'],e:0},
 tilda:{s:['M-9-6C-22-4-26-14-20-22C-24-30-12-36-4-29C4-34 14-28 12-18C5-20 0-18-3-13Z'],e:1},norbert:{s:['M-11-15L-11-30L12-30L12-15Z','M-14-14L15-14L15-17L-14-17Z'],e:3},
 cora:{s:['M-14-15C-8-20-6-34 2-34C10-34 9-20 17-15C8-18-4-18-14-15Z'],e:4},barney:{s:['M-10-6C-16-16-9-27 2-26C8-26 14-20 11-15C8-19 2-20-2-15L-5-6Z','M9-4C12-2 11 3 6 2Z'],e:5},
 lotte:{s:['M-10-10C-13-20-4-25 4-23C9-22 12-18 11-15C5-19 0-18-3-13L-6-4Z','M-9-18L-25-27L-22-10Z','M1-23L-2-38L12-32Z'],e:1},finn:{s:['M-8-4C-14-10-12-16-15-19C-10-20-12-26-7-26C-4-32 2-27 6-30C8-26 14-26 11-17L-2-16Z'],e:3},
 fern:{s:['M-10-10C-13-20-4-25 4-23C9-22 12-18 11-15C5-19 0-18-3-13L-6-4Z','M-6-22C-14-34-2-36-1-25C2-38 12-34 5-23Z'],e:1},
 mom:{s:['M-11-4C-16-16-8-26 3-24C11-22 13-16 11-14C4-17-1-17-3-10Z'],o:[[-12,-18,4],[-7,-25,4],[1,-28,4],[8,-25,4]],e:0},dad:{s:['M-10-9C-12-22-3-25 5-23L9-26L11-17C4-20-2-19-5-12Z','M11-8C15-7 17-5 16-3C12-4 9-5 7-7Z'],e:3},
 gran:{s:['M-10-6C-14-18-6-25 3-24C10-23 12-18 11-15C5-19-1-17-3-10Z'],o:[[-7,-28,7]],e:3},guard:{s:['M-11-16L-13-27C-4-31 8-30 14-26L12-16Z','M10-17L20-14L10-14Z'],e:0},camp:{s:['M-20-14C-8-19 8-19 21-14L21-16C15-19 12-20 11-21C10-32-10-32-10-21C-12-20-16-18-20-16Z'],e:0}
};
for(const k in HEAD){const h=HEAD[k];h.p=[P(FACE),...h.s.map(P),...(h.o||[]).map(o=>circ(...o))];if(h.bob)h.p.push(circ(...h.bob,3.4))}
const EYE=[[circ(6,-12.5,1.9)],[circ(6,-12.5,2.1),P('M7.5-15L10.5-16.5L8.6-13.5Z')],[P('M3-12.5Q6-10 9-12.5')],[P('M5.5-16A4 4 0 1 1 5.4-16Z')],[P('M2-15L11-14L9-9L4-9.5Z')],[P('M3-13L9-11L4-10.5Z')]];
const SMILE=P('M6-5.5Q9-4.5 11-7'),OH=circ(9.5,-5.6,1.9),NIGHTCAP=P('M-10-15C-9-27 6-28 12-16Z M-7-19C-14-28-23-22-24-12L-19-13C-17-19-12-17-6-15Z'),NCB=circ(-21.5,-10.5,3.2);
const PAT=(k,s)=>{const c=GEL[s];switch(k){case'fitz':return[[star(0,-31,4),c[0]],[star(-2,-23,2.6),c[1]]];case'dot':return[[circ(0,-30,1.8),c[2]],[circ(-4,-24,1.8),c[1]],[circ(4,-23,1.8),c[0]]];case'bo':return[[P('M-12-30H12V-27H-12Z'),c[1]],[P('M-13-23H13V-20H-13Z'),c[0]]];case'otto':return[[P('M-5-33H5V-24H-5Z'),c[1]],[P('M-3-31H3V-26H-3Z'),INK]];case'mabel':return[[star(0,-29,4,4,.35),c[2]],[star(5,-20,3,4,.35),c[1]],[star(-5,-19,3,4,.35),c[0]]];case'wilf':return[[P('M-3-33A5 5 0 1 0 3-26A6 6 0 0 1-3-33Z'),c[1]],[circ(4,-18,1.6),c[1]],[circ(-4,-15,1.6),c[1]]];case'twins':return[[P('M0-24C-7-29-3-35 0-31C3-35 7-29 0-24Z'),c[2]]];case'nell':return[[P('M-6-29H6L7-16H-7Z'),c[1]],[P('M-3-25H3V-21H-3Z'),INK]];case'hugo':return[[P('M-7-34L-4-34L6-19L3-19Z'),c[0]],[P('M7-34L4-34L-6-19L-3-19Z'),c[1]]];case'gus':return[[P('M0-34C7-34 7-18 0-18C-7-18-7-34 0-34Z'),c[1]]];default:return[[circ(0,-31,1.8),c[1]],[circ(0,-25,1.8),c[1]],[circ(0,-19,1.8),c[1]]]}};
const TORSO={pj:P('M-7-38C-3-40 3-40 6-38C9-32 9-24 8-17L-9-17C-9-25-10-32-7-38Z'),gown:P('M-5-38C-2-40 3-40 5-38C8-28 11-18 13-9L-13-9C-11-18-8-29-5-38Z'),big:P('M-9-39C-3-41 4-41 8-39C17-34 17-20 12-14L-13-14C-18-21-17-34-9-39Z'),robe:P('M-7-38C-2-41 3-41 7-38C12-26 13-12 15-3L-15-3C-13-14-11-28-7-38Z')};
const BODY={fitz:'pj',dot:'gown',bo:'big',otto:'pj',mabel:'gown',wilf:'gown',twins:'gown',nell:'gown',hugo:'big',gus:'big',me:'pj',tilda:'gown',norbert:'pj',cora:'pj',barney:'big',lotte:'gown',finn:'pj',fern:'gown',mom:'robe',dad:'robe',gran:'robe',guard:'pj',camp:'robe'},SIZE={dot:.7,bo:1.16,twins:.86,hugo:1.02,gus:1.05,wilf:1.02,mom:1,dad:1.08,gran:.92};
const _pat={},patOf=(k,s)=>_pat[k+s]||(_pat[k+s]=PAT(k,s));
const joint=(x,y,a,l,b,m)=>{const x1=x+Math.sin(a)*l,y1=y+Math.cos(a)*l,x2=x1+Math.sin(b)*m,y2=y1+Math.cos(b)*m,p=new Path2D();p.moveTo(x,y);p.lineTo(x1,y1);p.lineTo(x2,y2);return[p,x2,y2,x1,y1]};
// o: {st, a: how far along the walk, cap: nightcap, oh, carry, up: arms, lie}
const puppet=(g,k,s,o={})=>{const b=TORSO[BODY[k]||'pj'],z=(SIZE[k]||1)*(o.z||1),st=o.st||'stand',a=o.a||0,w=st==='run'?Math.sin(a):0,w2=st==='run'?Math.cos(a):0;g.save();g.scale(z,z);if(o.lean)g.rotate(o.lean);g.translate(0,st==='run'?-Math.abs(w2)*2.6:st==='tickle'?-Math.abs(Math.sin(a*2))*3:0);
 let L1,L2,A1,A2;const lw=BODY[k]==='big'?7.5:6;
 if(st==='run'){L1=joint(-1,-19,w*.95,10,w*.95-(w2>0?.9:.1),10);L2=joint(1,-19,-w*.95,10,-w*.95-(w2<0?.9:.1),10)}else if(st==='jump'){L1=joint(-1,-19,-1.1,10,-1.5,10);L2=joint(1,-19,1.2,10,.7,10)}else if(st==='sit'){L1=joint(0,-15,1.4,10,.2,10);L2=joint(0,-15,1.2,10,.1,10)}else{const q=st==='edge'?Math.sin(a*1.4)*.12:0;L1=joint(-3,-19,-.08+q,10,-.05,10);L2=joint(3,-19,.12-q,10,.05,10)}
 const sh=-34;if(o.arms){A1=joint(0,sh,o.arms[0],9,o.arms[1],9);A2=joint(1,sh,o.arms[2]===undefined?o.arms[0]:o.arms[2],9,o.arms[3]===undefined?o.arms[1]:o.arms[3],9)}
 else if(k==='wilf'){A1=joint(0,sh,1.5,10,1.55,9);A2=joint(1,sh-1,1.65,10,1.6,9)}else if(o.carry){A1=joint(-1,sh,-2.6,9,2.9,9);A2=joint(1,sh,2.8,9,3.3,9)}else if(st==='run'){A1=joint(0,sh,-w*1.1,9,-w*1.1+1.1,9);A2=joint(1,sh,w*1.1,9,w*1.1+1.1,9)}else if(st==='tickle'||st==='pull'){const q=Math.sin(a*3)*.4;A1=joint(0,sh,1.3+q,9,1.9-q,9);A2=joint(1,sh,1.6-q,9,1.2+q,9)}else if(st==='edge'){const q=Math.sin(a*1.7)*.7;A1=joint(0,sh,-1.9+q,9,-2.3+q,9);A2=joint(1,sh,1.9+q,9,2.3+q,9)}else if(st==='jump'){A1=joint(0,sh,-2.3,9,-2.7,9);A2=joint(1,sh,2.2,9,2.6,9)}else if(st==='blink'){A1=joint(0,sh,2.2,9,2.8,8);A2=joint(1,sh,2.4,9,3,8)}else if(st==='throw'){A1=joint(0,sh,-1.8,9,-2.6,9);A2=joint(1,sh,1.4,9,1.6,9)}else{A1=joint(0,sh,-.25,9,.1,9);A2=joint(1,sh,.3,9,.5,9)}
 const foot=(j,q)=>{const p=new Path2D();p.moveTo(j[1]-1,j[2]);p.lineTo(j[1]+5,j[2]+(q||0));return[p,4.6]};
 const lines=[[L1[0],lw],foot(L1),[L2[0],lw],foot(L2),[A1[0],4.8],[A2[0],4.8]],H=HEAD[k];
 if(H.b){const f=st==='run'?-1:-.2,p=new Path2D();for(const q of[-4,2]){p.moveTo(-7,-42+q);p.quadraticCurveTo(-14+f*4,-42+q,-15+f*9,-34+q-f*-5+Math.sin(a*2+q)*3)}lines.push([p,4.4])}
 const tilt=o.nod||(st==='tickle'?Math.sin(a*3)*.2-.15:0);const hx=1,hy=-37;
 if(o.ghost){const p=P('M-15-2C-17-30-12-60 2-61C16-60 18-30 17-2L12-7L7-2L1-7L-5-2L-10-7Z');card(g,{solid:[p],lines:[foot(L1),foot(L2)],holes:[[circ(2,-46,3.4),LIT],[circ(11,-46,3),LIT],[circ(7,-36,3.4),GEL[s][1]]]},1,'#4a3340');g.restore();return}
 if(o.pack){card(g,{solid:[P('M-9-38C-24-42-27-22-20-15C-14-12-9-16-8-20Z')],holes:[[star(-17,-28,3.6),GEL[s][1]]]},o.rim)}
 // the light round the edge goes on first, then the card, so that arms and head read as one piece
 const rim=o.rim===undefined?RIM:o.rim;if(rim){g.strokeStyle=rim;g.lineJoin=g.lineCap='round';for(const[p,q]of lines){g.lineWidth=q+2.8;g.stroke(p)}g.lineWidth=2.8;g.stroke(b)}
 g.save();g.translate(hx,hy);g.rotate(tilt);if(rim){for(const p of H.p)g.stroke(p);if(o.cap){g.stroke(NIGHTCAP);g.stroke(NCB)}}g.restore();
 g.fillStyle=g.strokeStyle=o.ink||INK;g.lineCap=g.lineJoin='round';for(const[p,q]of lines){g.lineWidth=q;g.stroke(p)}g.fill(b);
 g.save();g.translate(hx,hy);g.rotate(tilt);for(const p of H.p)g.fill(p);if(o.cap){g.fill(NIGHTCAP);g.fill(NCB);g.strokeStyle=GEL[s][1];g.lineWidth=1.8;g.beginPath();g.moveTo(-8,-18.5);g.lineTo(9.5,-19);g.stroke()}
 const e=o.shut?2:H.e;g.fillStyle=g.strokeStyle=LIT;g.lineWidth=1.7;for(const p of EYE[e])e===2?g.stroke(p):g.fill(p);if(e===3){g.fillStyle=INK;g.beginPath();g.arc(6.4,-12,1.4,0,TAU);g.fill()}if(o.oh||st==='tickle')g.fill(OH);else g.stroke(SMILE);g.restore();
 for(const[p,c]of patOf(k,s)){g.fillStyle=c;g.fill(p)}
 g.fillStyle=LIT;for(const j of[A2,L2]){g.beginPath();g.arc(j[3],j[4],1.05,0,TAU);g.fill()}
 if(o.hold)o.hold(g,A2[1],A2[2]);g.restore()};

/* things, each about 40 across, standing on 0,0 */
const L=c=>[c,LIT];
const THINGART={
 cushion:(g,s,t=0)=>{const c=GEL[s];card(g,{solid:[P('M-23-15C-12-18 12-18 23-15C20-10 20-6 23-1C12 2-12 2-23-1C-20-6-20-10-23-15Z')],holes:s?[[P('M-13-14H-9V-2H-13Z'),c[0]],[P('M-2-14.5H2V-1.5H-2Z'),c[1]],[P('M9-14H13V-2H9Z'),c[0]]]:[[star(0,-8,5),c[1]],[star(-12,-8,3),c[0]],[star(12,-8,3),c[0]]]})},
 bolster:(g,s)=>{const c=GEL[s];card(g,{solid:[P('M-24-20C-29-20-29-4-24-4H24C29-4 29-20 24-20Z')],holes:[[P('M-19-19H-16V-5H-19Z'),c[0]],[P('M19-19H16V-5H19Z'),c[0]],[star(0,-12,5),c[1]],[star(-9,-12,3),c[1]],[star(9,-12,3),c[1]]]})},
 blanket:(g,s,k=1)=>{const c=GEL[s];card(g,{lines:[[P('M-9 0V-44'),3],[P('M9 0V-44'),3],[P('M-13-43H13'),3.4]],solid:[P('M-11-43H11C13-30 9-22 12-6C6-9 2-3-3-6C-7-8-9-4-12-6C-9-20-13-30-11-43Z')],holes:[[P('M-8-37H-1V-30H-8Z'),c[0]],[P('M1-28H8V-21H1Z'),c[0]],[P('M1-37H8V-30H1Z'),c[1]],[P('M-8-28H-1V-21H-8Z'),c[1]],[P('M-7-19H0V-12H-7Z'),c[2]]].slice(0,Math.ceil(5*k))})},
 pillow:(g,s)=>card(g,{solid:[P('M-19-26C-8-22 8-22 19-26C16-17 16-13 19-4C8-8-8-8-19-4C-16-13-16-17-19-26Z')],holes:[[star(0,-15,5.5,4,.4),GEL[s][1]],L(P('M-14-20L-9-18'),1)]}),
 duck:g=>card(g,{solid:[P('M-19-14C-16-4 16-2 18-14C19-20 13-22 9-20C14-34-3-38-5-25C-6-19-12-17-19-19Z'),P('M10-28L19-26L10-23Z')],holes:[[circ(4,-28,2),LIT],[P('M-6-14C0-9 7-10 10-15Q3-12-6-14Z'),GEL[0][1]]]}),
 sock:(g,s=0)=>card(g,{solid:[P('M-7-36H7V-17C14-14 18-11 17-5C16 0 9 0 3-3C-6-7-8-10-7-20Z')],holes:[[P('M-7-32H7V-29H-7Z'),GEL[s][0]],[P('M-7-26H7V-23H-7Z'),GEL[s][1]]]}),
 marbles:(g,s=0)=>card(g,{solid:[circ(-12,-6,6),circ(1,-6,6),circ(13,-5,5),circ(-5,-15,5)],holes:[[P('M-15-6A3 3 0 0 1-9-6Z'),GEL[s][0]],[P('M-2-6A3 3 0 0 1 4-6Z'),GEL[s][1]],[circ(13,-6,2),GEL[s][2]],[circ(-5,-16,2),LIT]]}),
 string:g=>card(g,{lines:[[P('M8-14C26-10 22-30 10-30'),2.2]],solid:[circ(-3,-16,14)],holes:[[P('M-14-20Q-3-28 8-20'),LIT,1.6],[P('M-16-14Q-3-24 10-13'),LIT,1.6],[P('M-13-7Q-2-18 7-6'),LIT,1.6],[P('M-10-26Q-12-14-3-4'),LIT,1.6]]}),
 torch:g=>{const q=g.createLinearGradient(4,0,26,0);q.addColorStop(0,'rgba(255,250,215,.95)');q.addColorStop(1,'rgba(255,250,215,0)');g.fillStyle=q;g.fill(P('M4-22L28-34V-2L4-14Z'));card(g,{solid:[P('M-20-22H-4L5-26V-10L-4-14H-20Z')],holes:[[circ(-9,-18,1.8),GEL[0][2]]]})},
 goose:(g,s=0,t=0)=>card(g,{lines:[[P('M9-13C15-20 9-28 13-36'),5.5]],solid:[P('M-22-18C-14-10-12-3 0-2C13-2 17-9 12-17C6-24-10-22-22-18Z'),circ(14,-37,4.5),P('M17-39L25-36L17-34Z')],holes:[[circ(15,-38,1.3),LIT],[P('M-12-14C-4-5 6-6 9-14Q-1-11-12-14Z'),GEL[s][1]],[P('M10.5-22L14.5-20.5L13.5-17.5L9.5-19Z'),GEL[s][0]]]}),
 cocoa:g=>card(g,{lines:[[P('M9-18C20-19 20-6 9-7'),3.2]],solid:[P('M-12-22H10L8-1C4 1-6 1-10-1Z')],holes:[[P('M0-7C-6-11-3-16 0-13C3-16 6-11 0-7Z'),GEL[0][2]],[P('M-6-26Q-9-30-6-33T-6-39'),LIT,2],[P('M3-26Q0-30 3-33T3-39'),LIT,2]]}),
 box:(g,s=0)=>card(g,{solid:[P('M-15 0V-38H-15V-44H-9V-39H-3V-44H3V-39H9V-44H15V0Z')],holes:[[P('M-9-34H9V-22H-9Z'),GEL[s][1]],[P('M-3-13H3V0H-3Z'),GEL[s][0]],[circ(-3,-26,4.6),INK],[P('M-8-22C-7-25 2-25 3-22Z'),INK]]}),
 spring:g=>card(g,{lines:[[P('M-12-2H12L-12-8H12L-12-14H12L-12-20H12'),3]],solid:[rr(-16,-27,32,6,3)],holes:[[P('M-8-24H8'),GEL[0][1],2]]}),
 music:(g,s=0,t=0)=>{card(g,{lines:[[P('M15-10H20V-16'),2.4]],solid:[P('M-15-17H15V0H-15Z'),P('M-15-18L-10-32H20L15-18Z')],holes:[[star(0,-8,5.5,8,.6),GEL[s][1]],[circ(-9,-8,1.6),GEL[s][0]],[circ(9,-8,1.6),GEL[s][0]]]});g.save();g.translate(3,-33);g.rotate(Math.sin(t*2)*.2);card(g,{solid:[P('M-1 0L-6-8H6L1 0Z'),circ(0,-12,3)]});g.restore()},
 cat:(g,s=0,t=0,walk)=>{const w=walk?Math.sin(t*7)*3:0;walk?card(g,{lines:[[P(`M-13-10L${-13+w}0`),4],[P(`M-8-10L${-8-w}0`),4],[P(`M8-10L${8+w}0`),4],[P(`M12-10L${12-w}0`),4],[P('M-15-15C-26-18-20-32-26-34'),4]],solid:[P('M-17-12C-17-21 12-21 15-15L14-8C5-6-10-6-17-9Z'),P('M10-14L10-27L14-23H20L24-27V-17C22-11 13-10 10-14Z')],holes:[[circ(19,-18,1.6),LIT]]}):card(g,{lines:[[P(`M-20-4C-30-4-29-14-${23+Math.sin(t*2)*3}-15`),4]],solid:[P('M-22 0C-26-20 4-24 14-12L20 0Z'),P('M6-4L6-19L10-15H17L21-19V-9C20-2 9-1 6-4Z')],holes:[[P('M10-9Q12-7 14-9'),LIT,1.6],[P('M16-9Q18-7 19.5-9'),LIT,1.6],[P('M-12-12Q-6-15 0-12'),LIT,1.4]]})},
 rod:g=>card(g,{lines:[[P('M-18 0L12-38'),3.2],[P('M12-38C20-36 20-20 19-14'),1.5],[P('M19-14C20-7 12-7 13-12'),2.2]],solid:[circ(-9,-9,5)],holes:[[circ(-9,-9,2),GEL[0][1]]]}),
 ghost:(g,s=0)=>card(g,{solid:[P('M-15 0C-18-24-12-40 0-40C12-40 18-24 15 0L10-5L5 0L0-5L-5 0L-10-5Z')],holes:[[circ(-4,-26,3.4),LIT],[circ(6,-26,3.4),LIT],[circ(1,-16,3),GEL[s][1]]]}),
 quilt:(g,s=0)=>{const c=GEL[s],h=[];for(let y=0;y<3;y++)for(let x=0;x<4;x++)h.push([P(`M${-17+x*9}-${31-y*10}h7v7h-7Z`),c[(x+y*2)%3]]);card(g,{solid:[P('M-21-35C-8-32 8-38 21-34C19-22 23-12 21-1C8-4-8 2-21-2C-18-12-23-22-21-35Z')],holes:h})}
};
const thing=(g,k,s=0,t=0,...m)=>{if(KID[k]){g.save();g.translate(0,1);const z=(k==='dot'?1.05:.82);g.scale(z,z);if(k==='twins'){g.save();g.translate(-9,0);puppet(g,k,s,{st:'stand'});g.restore();g.translate(9,0)}puppet(g,k,s,{st:k==='gus'||k==='wilf'?'stand':'run',a:.9,pack:k==='otto'});g.restore()}else THINGART[k](g,s,t,...m)};
// what gets stolen
const LOOTART=[(g,s)=>card(g,{solid:[P('M-15-3C-15-8-6-6-1-10C4-15 14-12 14-4C14-1 12 0 9 0H-12C-14 0-15-1-15-3Z')],holes:[[star(6,-6,3),GEL[s][0]]]}),(g,s)=>card(g,{solid:[P('M-13-2C-12-17 2-24 9-14C13-9 15-5 14-1C10-3 9-8 6-9C9-4 8-2 8-1Z'),circ(14,0,3.4)],holes:[[P('M-11-5H6V-2H-11Z'),GEL[s][1]],[circ(-1,-11,2),GEL[s][0]]]}),
 (g,s)=>card(g,{solid:[P('M-9-1C-13-9-8-16 0-16C8-16 13-9 9-1C5 1-5 1-9-1Z'),circ(0,-21,8.5),circ(-7,-28,3.6),circ(7,-28,3.6),circ(-9,-3,4.2),circ(9,-3,4.2),circ(-11,-12,3.6),circ(11,-12,3.6)],holes:[[circ(-3,-22,1.5),LIT],[circ(3,-22,1.5),LIT],[P('M-2-18.5H2L0-16.5Z'),LIT],[P('M0-5C-5-8-2-12 0-10C2-12 5-8 0-5Z'),GEL[s][2]]]})];
const FEATHER=P('M-9 14C-8 9-7 7-6 4C-11 3-10-3-8-5L-5-3C-8-10-3-14 0-15L1-11C2-17 8-19 14-19C15-12 13-8 10-5L6-6L8-2C6 2 2 4-1 4L-3 2L-3 5C-5 7-7 10-7 14Z'),QUILL=P('M-7 11C-4 2 2-7 10-15');
const feather=(g,gold)=>{g.lineJoin=g.lineCap='round';g.strokeStyle='#3a1820';g.lineWidth=3.4;g.stroke(FEATHER);g.fillStyle=gold?'#ffd23e':'#fffaf0';g.fill(FEATHER);g.strokeStyle=gold?'#a45a00':'#b98f7a';g.lineWidth=1.3;g.stroke(QUILL)};
const MALLOW=(g)=>{g.fillStyle=g.strokeStyle='#3a1820';g.lineWidth=2.6;const a=rr(-9,-7,18,14,5);g.stroke(a);g.fillStyle='#fff4ea';g.fill(a);g.fillStyle='#ffc6c0';g.fill(rr(-9,-7,18,5,3))};

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,nextBeat=0,beat=0,comb=0,combT=0;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.7;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running'&&alive)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type='sine',at=0,to=0,soft=.006)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+soft);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(d,v,f,q=.8,at=0,to=0,type='bandpass')=>{if(!AC||B.mute)return;const t=AC.currentTime+at,n=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;n.loop=true;w.type=type;w.frequency.setValueAtTime(f,t);if(to)w.frequency.exponentialRampToValueAtTime(to,t+d);w.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(w);w.connect(g);g.connect(OUT);n.start(t,Math.random()*.7);n.stop(t+d+.03)};
const hz=n=>261.6*Math.pow(2,n/12),PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28,31];
const bell=(n,v=.12,at=0,d=.9)=>{tone(hz(n),d,v,'sine',at);tone(hz(n)*3.01,d*.35,v*.25,'sine',at)};
const SND={
 land:()=>{puff(.2,.5,420,.7,0,160);tone(150,.16,.35,'sine',0,70);bell(7+(comb%3)*2,.05)},
 feather:n=>{const now=performance.now();comb=now-combT<1600?Math.min(comb+1,13):0;combT=now;bell(PENTA[comb]+12,.13,0,.6);if(n>1)[0,4,7,12,16].forEach((k,i)=>bell(12+k,.12,i*.06,1.1))},
 pick:()=>tone(620,.05,.1,'triangle',0,820),no:()=>{tone(210,.09,.16,'triangle');tone(180,.12,.16,'triangle',.08)},
 go:()=>{for(let i=0;i<3;i++)puff(.05,.22,900+i*160,1.4,i*.08);tone(420,.12,.1,'triangle',0,760)},
 jump:()=>tone(260,.25,.16,'sine',0,620),boing:()=>{tone(180,.4,.22,'triangle',0,520);tone(360,.35,.08,'sine',.03,900)},
 poof:n=>{puff(.22,.6,700,.6,0,200);tone(120,.12,.3,'sine',0,60)},torn:()=>puff(.3,.35,1600,.7,0,500),
 giggle:()=>{const b=420+Math.random()*260;for(let i=0;i<6;i++)tone(b*(1+(i%2)*.16-i*.02),.07,.12,'triangle',i*.085,b*.9)},
 fall:()=>{tone(720,.5,.14,'sine',0,150);puff(.25,.5,300,.6,.45,120)},
 step:p=>{const v=.12+p*.05;tone(78,.18,v*1.6,'sine',0,48);puff(.09,v*.8,260,.8,0,140);tone(74,.16,v,'sine',.13,46)},
 creak:()=>{for(let i=0;i<5;i++)tone(300+i*34,.05,.08,'sawtooth',i*.035,330+i*40)},
 door:()=>{for(let i=0;i<9;i++)tone(170+i*17+(i%2)*20,.07,.09,'sawtooth',i*.06);tone(98,2,.12,'sine',.1);tone(147,2,.08,'sine',.2)},
 shut:()=>{tone(90,.25,.5,'sine',0,50);puff(.12,.35,300,.8)},
 took:()=>{tone(500,.1,.14,'triangle',0,900);bell(12,.08,.08)},saved:()=>{[12,7,12].forEach((n,i)=>bell(n,.13,i*.07,.5))},
 home:(l,us)=>{const a=us?[0,4,7,12,16,19,24]:[12,8,5,3];a.slice(0,us?4+l*2:4).forEach((n,i)=>bell(n+(us?l*2:0),.15,i*.085,1.1))},
 win:()=>{[0,4,7,12,7,12,16,19,24].forEach((n,i)=>{bell(n,.17,i*.13,1.6);tone(hz(n)/2,.5,.08,'triangle',i*.13)})},lose:()=>[7,5,3,0,-5].forEach((n,i)=>bell(n,.12,i*.2,1.3)),
 duck:()=>{tone(520,.12,.2,'square',0,980);tone(900,.16,.16,'square',.14,480)},hush:()=>puff(.7,.25,5200,.7,0,3000),purr:()=>{for(let i=0;i<14;i++)tone(58,.05,.24,'triangle',i*.055)},honk:()=>tone(330,.12,.14,'sawtooth',0,290),
 snore:()=>{puff(.7,.22,240,3,0,420);puff(.6,.12,900,3,.8,500)},boo:()=>{tone(320,.7,.16,'sine',0,540);tone(327,.7,.12,'sine',0,548)},sip:()=>puff(.3,.2,1100,4,0,2600),drip:()=>tone(900,.09,.14,'sine',0,1700),plop:()=>tone(300,.15,.22,'sine',0,120),
 tick:()=>tone(1500,.03,.04,'square'),throw:()=>puff(.2,.25,500,.9,0,1500),call:()=>{tone(1100,.12,.1,'sine',0,1500);tone(1500,.2,.1,'sine',.13,1050)},page:()=>puff(.12,.2,2200,.6,0,900),patch:()=>[7,12,19].forEach((n,i)=>bell(n,.14,i*.07,1))
};
// a very soft lullaby. It gets thinner the nearer the steps are, and stops while the door is open
const SONG=[0,4,7,4,9,7,4,2,0,4,7,12,11,7,9,-9,5,9,12,9,14,12,9,7,4,7,11,7,12,7,4,-9],BASS=[0,0,-3,-3,-7,-7,-5,-5];
const music=()=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime;if(nextBeat<t-.5)nextBeat=t+.1;while(nextBeat<t+.25){const p=S&&!panel&&!waiting?S.par.p:0,op=S&&S.par.st==='open',at=nextBeat-t,i=beat%32,key=S?[0,-2,3,-4,2,5,-5][ROOMS.findIndex(r=>r.id===S.room)]:0;
  if(!op){if(SONG[i]>-9&&(p<5.5||i%2===0))bell(SONG[i]+12+key,p>5.5?.022:.034,at,1.1);if(i%4===0&&p<6)tone(hz(BASS[i>>2]+key)/4,.7,.1,'triangle',at,0,.03);if(S&&S.sd[0].got+S.sd[1].got>2&&i%2)puff(.03,.05,5000,1,at)}
  nextBeat+=p>5.5&&!op?.27:.31;beat++}};

/* ---------- the picture */
const cv=document.getElementById('sheet'),g=cv.getContext('2d'),probe=document.getElementById('probe');
let W=390,H=844,WIDE=false,U=1,PER=12,DPR=1,TOP=0,BOT=0,Lw=null,BG=null,BGkey='',GLOW=null,calm=false,shake=0,fx=[],now=0,shown=null;
const col=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t)));
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const txt=(s,x,y,z,c='#ffe2a8',al='center',w=800,q=g)=>{q.font=w+' '+z+'px '+FONT;q.textAlign=al||'center';q.textBaseline='middle';q.fillStyle=c;q.fillText(s,x,y)};
const fit=(s,x,y,z,mw,c,al,w)=>{g.font=(w||800)+' '+z+'px '+FONT;const m=g.measureText(s).width;txt(s,x,y,m>mw?Math.max(12,z*mw/m):z,c,al,w)};
const wrap=(s,x,y,z,mw,lh,c,al,w=600,max=9)=>{g.font=w+' '+z+'px '+FONT;const a=[];let l='';for(const q of s.split(' ')){if(l&&g.measureText(l+' '+q).width>mw){a.push(l);l=q}else l=l?l+' '+q:q}a.push(l);a.slice(0,max).forEach((t,i)=>txt(t,x,y+i*lh,z,c,al,w));return a.length};
const layout=()=>{W=Page.innerWidth;H=Page.innerHeight;const st=getComputedStyle(probe);TOP=parseFloat(st.paddingTop)||0;BOT=parseFloat(st.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1)*lowres;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);BGkey='';WIDE=W>=640&&W>H*1.05;U=WIDE?clamp(Math.min(W/1000,H/620),1,2.4):1;PER=WIDE?(H-TOP-BOT)/U<530?14:28:12;fitRoom()};
const fitRoom=()=>{if(!S)return;const N=S.N,R=S.R,top=TOP+6,bottom=H-BOT-48,A=bottom-top,sw=WIDE?Math.min(W-44,A*2.4):Math.min(W-8,Math.max(360,A*.98)),x0=(W-sw)/2,hh=WIDE?clamp(A*.15,64,190):clamp(A*.135,72,104),bar=26*U,hud=44*U,bw=WIDE?sw/(N+2)*.94:clamp(sw*.158,54,100),cw=(sw-bw*2)/N,y0=top+hud,stair=clamp(A*.15,48,WIDE?200:130),rowsTop=y0+stair,rowsBot=bottom-hh-bar-12,rh=(rowsBot-rowsTop)/R;
 const z=Math.max(.62,Math.min(cw/44,rh/86,WIDE?3.4:1.9));
 Lw={x0,sw,top,bottom,hh,bar,hud,bw,cw,y0,stair,rh,R,N,rows:Array.from({length:R},(_,r)=>rowsTop+rh*(r+1)-17*z-1),hy:bottom-hh,z,fl:rowsBot+8,n:WIDE?Math.max(1,Math.round(cw/(52*z))):1};BGkey='';bake()};
const X=x=>Lw.x0+Lw.bw+(x+.5)*Lw.cw+(x<-.5?(-.5-x)*(Lw.cw-Lw.bw)*0:0),Y=r=>Lw.rows[r];
const soft=(q,a,fn,n=6,d=3)=>{q.save();q.globalAlpha=a/n;for(let i=0;i<n;i++){q.save();q.translate(Math.cos(i*TAU/n)*d,Math.sin(i*TAU/n)*d);fn(q);q.restore()}q.restore()};
const TINT={home:['#ffe3a3','#f2a546','#a85634','#3d2447'],gran:['#ffe0b0','#eda05a','#9d4b4a','#3a2148'],van:['#fff0ac','#efb347','#97613a','#2c2a50'],tent:['#f6f0b0','#d9a950','#6f6a48','#1d2c4c'],train:['#ffdba0','#e79149','#8a3f3c','#24204c'],sleep:['#ffe2b8','#f39c5c','#a94a55','#40204f'],old:['#fff1c4','#e8b56a','#7c5766','#1f2352']};
const bake=()=>{const key=[W,H,TOP,BOT,DPR,S.room,S.lead].join();if(key===BGkey)return;BGkey=key;const c=canvas(W*DPR,H*DPR),q=c.getContext('2d'),T=TINT[S.room],{x0,sw,bw,rows,rh,fl}=Lw;q.scale(DPR,DPR);let r=7;const rn=()=>{r=Math.imul(r^r>>>15,1|r)+0x6D2B79F5|0;return((r^r>>>14)>>>0)/4294967296};
 const cx=W/2,cy=(rows[0]+rows[S.R-1])/2-rh*.35,R=Math.max(sw*.9,(Lw.bottom-TOP)*.6),gr=q.createRadialGradient(cx,cy,10,cx,cy,R);[[0,T[0]],[.32,T[1]],[.62,T[2]],[.86,T[3]],[1,'#0b0e26']].forEach(a=>gr.addColorStop(...a));q.fillStyle='#0b0e26';q.fillRect(0,0,W,H);q.fillStyle=gr;q.fillRect(0,0,W,H);
 // folds in the sheet, and the weave
 for(let i=0;i<13;i++){const x=(i+.5+rn()*.6-.3)*W/13,w=18+rn()*42,f=q.createLinearGradient(x-w,0,x+w,0),d=i%2;f.addColorStop(0,'rgba(60,20,30,0)');f.addColorStop(.5,d?'rgba(50,14,30,.13)':'rgba(255,240,200,.10)');f.addColorStop(1,'rgba(60,20,30,0)');q.fillStyle=f;q.beginPath();q.moveTo(x-w,0);q.lineTo(x+w,0);q.lineTo(x+w+(cx-x)*.1,H);q.lineTo(x-w+(cx-x)*.1,H);q.fill()}
 q.fillStyle='rgba(70,24,24,.05)';for(let y=0;y<H;y+=3)q.fillRect(0,y,W,1);q.fillStyle='rgba(255,236,190,.04)';for(let x=0;x<W;x+=3)q.fillRect(x,0,1,H);
 // what stands further from the sheet is softer and lighter
 const y0=Lw.y0+Lw.stair,far='#4a1d22';q.fillStyle=q.strokeStyle=far;
 const wx=x0+sw*.19,wy=Lw.y0+Lw.stair*.5,wr=Math.min(Lw.stair*.44,sw*.13);
 soft(q,.5,q=>{q.fillStyle=far;q.strokeStyle=far;q.lineCap='round';const id=S.room,mid=x0+sw/2,b=rows[S.R-1],k=WIDE?clamp(Lw.z*.9,1,2.6):1,rh=Lw.rh/k,y0=b-(b-Lw.y0-Lw.stair)/k;q.translate(mid,b);q.scale(k,k);q.translate(-mid,-b);
  if(id==='home'){q.fillRect(mid-34,b-rh*1.02,68,rh);q.fillRect(mid-40,b-rh*1.07,80,7);q.beginPath();q.arc(mid+4,b-rh*1.2,13,0,TAU);q.fill();q.fillRect(mid+2,b-rh*1.12,4,10)}
  if(id==='gran'){q.fillRect(mid-22,b-rh*1.5,44,rh*1.5);q.beginPath();q.arc(mid,b-rh*1.5,26,0,TAU);q.fill();q.fillRect(mid-28,b-8,56,12)}
  if(id==='van'){q.lineWidth=5;q.beginPath();q.moveTo(mid-60,b-rh*1.4);q.quadraticCurveTo(mid-40,b-rh*.8,mid-66,b-rh*.4);q.moveTo(mid+60,b-rh*1.4);q.quadraticCurveTo(mid+40,b-rh*.8,mid+66,b-rh*.4);q.stroke();q.fillRect(mid-70,b-rh*1.45,140,7);q.fillRect(mid-30,b-rh*.3,60,rh*.36)}
  if(id==='tent'){q.lineWidth=5;q.beginPath();q.moveTo(mid,y0-6);q.lineTo(mid,b+20);q.stroke();for(const s of[-1,1]){q.beginPath();for(let i=0;i<4;i++){const x=mid+s*(46+i*24);q.moveTo(x,b);q.lineTo(x-14,b-rh*.3);q.lineTo(x-7,b-rh*.3);q.lineTo(x-19,b-rh*.62);q.lineTo(x-31,b-rh*.3);q.lineTo(x-24,b-rh*.3);q.lineTo(x-38,b)}q.fill()}}
  if(id==='train'){for(const s of[-1,1]){q.fill(rr(mid+s*48-32,b-rh*1.42,64,rh*.8,14))}q.globalAlpha*=1;q.fillRect(mid-90,b-rh*.4,180,6)}
  if(id==='sleep'){for(let i=0;i<9;i++){const x=mid-88+i*22,y=y0+14+Math.sin(i/8*Math.PI)*16;q.beginPath();q.moveTo(x-9,y);q.lineTo(x+9,y);q.lineTo(x,y+17);q.fill()}q.beginPath();q.arc(mid-26,b-14,22,Math.PI,0);q.arc(mid+30,b-14,16,Math.PI,0);q.fill()}
  if(id==='old'){q.beginPath();q.moveTo(mid-46,b);q.quadraticCurveTo(mid,b+16,mid+46,b);q.lineWidth=5;q.stroke();q.fill(P(`M${mid-30} ${b-6}L${mid-24} ${b-46}H${mid+10}L${mid+18} ${b-76}L${mid+44} ${b-66}L${mid+38} ${b-54}L${mid+28} ${b-52}L${mid+30} ${b-6}H${mid+20}L${mid+16} ${b-28}H${mid-14}L${mid-20} ${b-6}Z`))}
 },8,3.4);
 // the window with the moon in it. The moon itself moves
 soft(q,.72,q=>{q.strokeStyle=far;q.lineWidth=4;q.stroke(rr(wx-wr,wy-wr*.92,wr*2,wr*1.84,6));q.beginPath();q.moveTo(wx,wy-wr*.9);q.lineTo(wx,wy+wr*.9);q.moveTo(wx-wr,wy);q.lineTo(wx+wr,wy);q.stroke();q.fillStyle=far;q.fillRect(wx-wr-6,wy+wr*.92,wr*2+12,5)},5,1.2);Lw.moon=[wx,wy,wr];
 // the stairs: eight of them, up to the door
 const dx=x0+sw*.44,dh=Lw.stair*.9,dw=Math.min(dh*.56,WIDE?110:54),dy=y0-4;Lw.door=[dx,dy,dw,dh];const s0=dx+dw*.7,s1=x0+sw+6,n=STEPS,sd=Lw.stair*.38;Lw.steps=[s0,s1,dy,sd];
 soft(q,.82,q=>{q.fillStyle=far;q.beginPath();q.moveTo(dx-dw*.75,dy);q.lineTo(s0,dy);for(let i=0;i<n;i++){const x=s0+(s1-s0)*(i+1)/n,y=dy+sd*(i+1)/n;q.lineTo(s0+(s1-s0)*i/n,y);q.lineTo(x,y)}q.lineTo(s1,dy+sd+9);q.lineTo(s0,dy+9);q.lineTo(dx-dw*.75,dy+9);q.fill()},5,1);
 soft(q,.9,q=>{q.fillStyle=far;q.fill(rr(dx-dw/2-5,dy-dh-3,dw+10,dh+3,3))},5,1);
 q.strokeStyle='rgba(255,205,130,.5)';q.lineWidth=1.4;for(const k of[0,1])q.stroke(rr(dx-dw/2+5,dy-dh+6+k*dh*.47,dw-10,dh*.38,2));q.fillStyle='#ffd488';q.beginPath();q.arc(dx+dw/2-6,dy-dh*.45,2.4,0,TAU);q.fill();q.fillRect(dx-dw/2,dy-2,dw,1.6);
 // the two beds, close against the sheet: quite black
 const f=fl+4;for(const s of[0,1]){q.save();const k=WIDE?clamp(Lw.z*.8,1,2.2):1,bw=Lw.bw/k,rows=Lw.rows.map(y=>y/k),rh=Lw.rh/k,f=(fl+4)/k,ty=rows[0]-Math.min(rh*.98,84*Lw.z/k);if(s){q.translate(x0+sw,0);q.scale(-1,1)}else q.translate(x0,0);q.scale(k,k);const id=S.room,post=[];q.fillStyle=INK;
  const po=bw-9;if(id==='gran'){for(const x of[5,po]){post.push(rr(x,ty,5,f-ty,2),circ(x+2.5,ty-3,5.4))}post.push(P(`M5 ${ty+12}Q${bw/2} ${ty-16} ${po+4} ${ty+12}V${ty+16}Q${bw/2} ${ty-11} 5 ${ty+16}Z`))}
  else if(id==='tent'){for(let r=0;r<S.R;r++)post.push(P(`M4 ${rows[r]+4}L10 ${rows[r]+4}L${bw-8} ${rows[r]+rh*.36}H${bw-15}Z`),P(`M${bw-4} ${rows[r]+4}H${bw-10}L6 ${rows[r]+rh*.36}H13Z`));post.push(rr(3,ty+20,4,f-ty-20,2))}
  else if(id==='old'){for(const x of[4,po]){post.push(rr(x,ty-2,6,f-ty+2,2),star(x+3,ty-7,8))}post.push(P(`M4 ${ty+4}C${bw*.3} ${ty+20} ${bw*.7} ${ty+20} ${po+6} ${ty+4}V${ty+10}C${bw*.7} ${ty+27} ${bw*.3} ${ty+27} 4 ${ty+10}Z`))}
  else{for(const x of[3,po])post.push(rr(x,ty,id==='van'?5:7,f-ty,3));post.push(rr(1,ty-3,bw-1,6,3));if(id==='train')post.push(P(`M${bw-2} ${ty+3}C${bw-16} ${ty+30} ${bw-4} ${rows[0]-10} ${bw-12} ${rows[0]}H${bw+1}Z`))}
  for(let r=0;r<S.R;r++)post.push(rr(0,rows[r],bw,9,3));
  q.strokeStyle='rgba(255,207,133,.75)';q.lineWidth=2.4;for(const p of post)q.stroke(p);for(const p of post)q.fill(p);
  // the wedge of mattress, a rail with holes cut in it
  for(let r=0;r<S.R;r++){q.fillStyle=GEL[s][r%2];for(let i=0;i<4;i++)q.fill(i%2?circ(bw*(.2+i*.2),rows[r]+4.6,1.9):star(bw*(.2+i*.2),rows[r]+4.6,3))}
  q.restore()}
 // the floor
 q.fillStyle=INK;q.beginPath();q.moveTo(0,H);q.lineTo(0,f);q.quadraticCurveTo(W/2,f-5,W,f);q.lineTo(W,H);q.fill();
 const vg=q.createLinearGradient(0,f,0,H);vg.addColorStop(0,'#170b14');vg.addColorStop(1,'#080a1c');q.fillStyle=vg;q.fillRect(0,f+3,W,H);
 if(W>sw+20&&!(WIDE&&W<sw+90)){for(const s of[0,1]){const f2=q.createLinearGradient(s?W:0,0,s?x0+sw:x0,0);f2.addColorStop(0,'rgba(8,10,30,.85)');f2.addColorStop(1,'rgba(8,10,30,0)');q.fillStyle=f2;q.fillRect(s?x0+sw:0,0,x0,f)}}
 BG=c;if(!GLOW){GLOW=canvas(64,64);const e=GLOW.getContext('2d'),a=e.createRadialGradient(32,32,2,32,32,32);a.addColorStop(0,'rgba(255,250,220,.9)');a.addColorStop(.4,'rgba(255,240,180,.35)');a.addColorStop(1,'rgba(255,230,150,0)');e.fillStyle=a;e.fillRect(0,0,64,64)}};
const glow=(x,y,r,a=1)=>{g.globalAlpha=a;g.drawImage(GLOW,x-r,y-r,r*2,r*2);g.globalAlpha=1};
const at=(x,y,z,fn,flip,rot)=>{g.save();g.translate(x,y);g.scale(flip?-z:z,z);if(rot)g.rotate(rot);fn();g.restore()};
const PARENT={home:'mom',gran:'gran',van:'dad',tent:'camp',train:'guard',sleep:'dad',old:'mom'},whoOf=()=>S.lead==='folks'?'gran':PARENT[S.room];
const rope=(r,x)=>{const t=clamp((x+1)/(S.N+1),0,1);return Math.sin(t*Math.PI)*3*Lw.z+(S.tilt||0)*(x-(S.N-1)/2)*3};
const cushY=(r,c)=>{const q=S.cell[r][c];let y=rope(r,c);if(q.on&&q.a<.5&&!calm)y+=Math.sin(q.a*18)*7*Math.exp(-q.a*8);for(const k of S.kids)if(k.r===r&&Math.abs(k.x-c)<.5&&k.st!=='jump')y+=2;return y};
const kidY=k=>{const c=Math.round(k.x);let y=k.x>-.6&&k.x<S.N-.4?rope(k.r,k.x)-(c>=0&&c<S.N?1:0):0;if(k.st==='jump')y-=Math.sin(Math.min(1,k.j)*Math.PI)*Lw.rh*.42;return y};
const drawKid=(k)=>{const z=Lw.z,x=X(k.x)-(k.x<-.5||k.x>S.N-.5?0:0),y=Y(k.r)+kidY(k),s=k.s;let st=k.st;const a=k.a*(KID[k.k].v*(k.fast?1.3:1))*8.4*(WIDE?clamp(Lw.cw/(52*z),1,1.8):1);if(k.st==='bed'){at(x,y,z,()=>{puppet(g,k.k,s,{st:'sit',shut:1,cap:s&&k.k!=='wilf'})},s);return}
 if(S.par.st==='open')st='blink';if(st==='snore'){at(x,y-5*z,z,()=>{g.rotate(-1.45);g.translate(4,12);puppet(g,k.k,s,{st:'stand',shut:1,cap:s})},s);if(!calm)for(let i=0;i<2;i++){const t=(now*.5+i*.5)%1;txt('z',x+10+t*14,y-26*z-t*26,13+t*8,`rgba(40,14,20,${1-t})`)}return}
 const face=k.face<0;if(k.fast)glow(x,y-24*z,34*z,.7);
 at(x+(k.hit>0?Math.sin(now*70)*1.6:0),y,z,()=>puppet(g,k.k,s,{st:st==='rummage'?'pull':st==='lay'?'pull':st==='cat'?'stand':st,a:st==='run'?a:now*5+k.id,cap:s&&k.k!=='wilf',carry:k.carry>=0,ghost:k.ghost>0,pack:k.k==='otto'&&k.laid>0,oh:S.par.st==='open',lean:st==='edge'?Math.sin(now*6+k.id)*.1:0}),face);
 if(k.carry>=0){at(x,y-66*z*(SIZE[k.k]||1)*(k.k==='dot'?1.05:1)+Math.sin(a)*1.5*z,z*(k.carry===2?1.25:1.1),()=>LOOTART[k.carry](g,1-s),face)}
 if(k.hp<k.mx-.05&&k.hp>0){const w=26*z,q=k.hp/k.mx,yy=y-(k.carry>=0?98:72)*z*(SIZE[k.k]||1);g.fillStyle=INK;g.fill(rr(x-w/2-2,yy,w+4,9,4.5));g.fillStyle=GEL[s][1];g.fill(rr(x-w/2,yy+2,Math.max(4,w*q),5,2.5))}};
const drawStairs=()=>{const[s0,s1,dy,sd]=Lw.steps,[dx,,dw,dh]=Lw.door,P0=S.par,p=clamp(P0.p,0,STEPS),open=P0.st==='open';let q=p/STEPS;const x=s1-(s1-s0)*q-4,y=dy+sd*(1-Math.floor(p)/STEPS)-(p>0?Math.abs(Math.sin(p*Math.PI))*2:0),z=Math.min(WIDE?2.2:1.15,Lw.stair/78),far='#35131c';
 if(open){const t=P0.t,o=ease(t/.35)*(1-ease((t-2.1)/.3));g.save();g.globalAlpha=o;const gr=g.createLinearGradient(dx,dy-dh,dx,Lw.fl);gr.addColorStop(0,'rgba(255,252,230,.98)');gr.addColorStop(.35,'rgba(255,240,196,.62)');gr.addColorStop(1,'rgba(255,232,170,.34)');g.fillStyle=gr;g.beginPath();g.moveTo(dx-dw/2,dy-dh);g.lineTo(dx+dw/2,dy-dh);g.lineTo(dx+dw/2,dy-dh*.4);g.lineTo(Lw.x0+Lw.sw+40,Lw.fl);g.lineTo(Lw.x0-40,Lw.fl);g.lineTo(dx-dw/2,dy-dh*.4);g.fill();g.fillStyle='#fffbe6';g.fillRect(dx-dw/2,dy-dh,dw,dh);g.restore();
  at(dx,dy,Math.min(z*.92,dh/62),()=>puppet(g,whoOf(),1,{st:'stand',ink:'#2a1018',arms:[.5,1.6,-.6,-1.8],rim:'#fff3c8'}));return}
 if(P0.st==='down'||p<=.02)return;const near=p>5.5;glow(x-14*z,y-26*z,(26+p*3)*z,.55+.1*Math.sin(now*9));
 at(x,y,z*(.8+.05*Math.min(4,p)),()=>puppet(g,whoOf(),1,{st:'run',a:p*Math.PI,ink:near?INK:far,rim:near?RIM:'rgba(255,207,133,.5)',arms:[-.4,.1,1.3,1.7],hold:(g,x,y)=>{g.fillStyle='#fff6d0';g.beginPath();g.arc(x+2,y-6,3.6,0,TAU);g.fill();g.fillStyle=INK;g.fillRect(x,y-3,4,6)}}),1);
 if(near){const e=.5+.5*Math.sin(now*10);g.strokeStyle=`rgba(255,246,210,${.35+.5*e})`;g.lineWidth=3;g.stroke(rr(dx-dw/2-3,dy-dh-1,dw+6,dh+2,4))}};
const drawMoon=()=>{const[x,y,r]=Lw.moon,t=clamp(S.t/NIGHT,0,1.15);g.save();g.beginPath();g.rect(x-r+2,y-r*.9,r*2-4,r*1.8);g.clip();const dawn=clamp((t-.75)*4,0,1);g.fillStyle=`rgba(${Math.round(lerp(40,255,dawn))},${Math.round(lerp(44,190,dawn))},${Math.round(lerp(98,150,dawn))},.5)`;g.fillRect(x-r,y-r,r*2,r*2);g.fillStyle='#fff6da';const mx=x-r*.75+t*r*1.5,my=y-r*.35+Math.pow(t-.45,2)*r*2.4;g.beginPath();g.arc(mx,my,r*.27,0,TAU);g.fill();g.fillStyle='rgba(200,160,130,.45)';g.beginPath();g.arc(mx-r*.07,my-r*.05,r*.06,0,TAU);g.arc(mx+r*.09,my+r*.08,r*.045,0,TAU);g.fill();if(S.room==='tent'&&!calm){g.strokeStyle='rgba(230,240,255,.5)';g.lineWidth=1.2;g.beginPath();for(let i=0;i<9;i++){const u=(now*1.6+i*.37)%1,a=x-r+((i*.23)%1)*r*2;g.moveTo(a,y-r+u*r*2);g.lineTo(a-3,y-r+u*r*2+8)}g.stroke()}g.restore();
 g.strokeStyle='#4a1d22';g.lineWidth=3;g.beginPath();g.moveTo(x,y-r*.9);g.lineTo(x,y+r*.9);g.moveTo(x-r,y);g.lineTo(x+r,y);g.stroke()};
const ghostly=(x,y,w,h,a)=>{g.setLineDash([6,5]);g.lineDashOffset=-now*14;g.strokeStyle=`rgba(255,252,226,${a})`;g.lineWidth=2.4;g.stroke(rr(x-w/2,y-h,w,h,7));g.setLineDash([]);g.fillStyle=`rgba(255,250,215,${a*.28})`;g.fill(rr(x-w/2,y-h,w,h,7))};
// what a card costs now, from and to: a patch can make it cheaper, and the cushion only next to my bed
const price=id=>{if(id!=='cushion'||!has(S,0,id)){const c=cost(S,0,id,0,9);return[c,c]}const near=S.cell.some(r=>!r[0].on),far=S.cell.some((_,r)=>S.cell[r].some((_,c)=>c>0&&valid(S,0,id,r,c)));return[near?1:2,far||!near?2:1]};
const drawTargets=()=>{const id=S.sd[0].hand[sel];if(!id||panel||S.over||S.par.st==='open')return;const T=TH[id],al=c=>(S.sd[0].f>=c?.62:.24)+.22*Math.sin(now*5),a=al(price(id)[0]);for(let r=0;r<S.R;r++){if(T.aim==='gap'||T.aim==='soft'||T.aim==='pull'){for(let c=0;c<S.N;c++)if(valid(S,0,id,r,c)){const y=Y(r)+rope(r,c);if(T.aim==='gap')ghostly(X(c),y+15*Lw.z,Lw.cw*.86,16*Lw.z,al(cost(S,0,id,r,c)));else if(T.aim==='pull')ghostly(X(c),y+16*Lw.z,Lw.cw*.9,20*Lw.z,a);else ghostly(X(c),y-3,Math.min(Lw.cw,62*Lw.z)*.6,Math.min(Lw.cw,62*Lw.z)*.62,a*.8)}}
  else if(T.aim!=='mine'||valid(S,0,id,r,0)){const y=Y(r)-Lw.rh*.38,x0=X(-.42);g.fillStyle=`rgba(255,252,226,${a})`;for(let i=0;i<3;i++){const x=x0+i*13*Lw.z+((now*26)%13)*Lw.z*(calm?0:1);g.globalAlpha=1-i*.28;g.beginPath();g.moveTo(x,y-8*Lw.z);g.lineTo(x+9*Lw.z,y);g.lineTo(x,y+8*Lw.z);g.lineTo(x+4*Lw.z,y);g.fill()}g.globalAlpha=1}}};
const drawField=()=>{const z=Lw.z,N=S.N;for(let r=0;r<S.R;r++){const y=Y(r);g.strokeStyle='#2a1018';g.lineWidth=2;g.beginPath();for(let i=0;i<=12;i++){const x=-.5+i*N/12;g[i?'lineTo':'moveTo'](X(x),y+rope(r,x)+9*z)}g.stroke();
  for(const s of[0,1])if(S.hid[r][s]>0){const x=s?Lw.x0+Lw.sw/2:Lw.x0+Lw.bw,w=Lw.sw/2-Lw.bw;g.globalAlpha=.5*Math.min(1,S.hid[r][s]);const hs=.5/Math.max(1,Lw.n*.8);for(let i=0;i<Math.ceil(N*.5/hs);i++){at(X(s?N-1-i*hs:i*hs),y-6*z,z*.8,()=>THINGART.quilt(g,s))}g.globalAlpha=1}
  for(let c=0;c<N;c++){const q=S.cell[r][c];if(!q.on)continue;const yy=y+cushY(r,c)+15*z,k=Lw.cw/Lw.n/53*1.07,sq=q.a<.35&&!calm?1+Math.sin(q.a*20)*.22*Math.exp(-q.a*9):1;if(c===S.creak){g.strokeStyle='#fff2c4';g.lineWidth=2;g.beginPath();for(const d of[-9,0,9]){g.moveTo(X(c)+d*z,yy+7*z);g.lineTo(X(c)+d*1.4*z,yy+12*z)}g.stroke()}
   g.save();g.translate(X(c),yy);if(S.drip&&S.drip.r===r&&S.drip.c===c)g.rotate(Math.sin(now*22)*.03*S.drip.t);g.scale(k*(2-sq),z*sq);if(Lw.n<2)THINGART.cushion(g,q.by);else{const d=Lw.cw/Lw.n/k;for(let i=0;i<Lw.n;i++){g.save();g.translate((i-(Lw.n-1)/2)*d,0);THINGART.cushion(g,q.by);g.restore()}}g.restore();
   if(q.it){const it=q.it;at(X(c),y+cushY(r,c)-1,z*(it.k==='box'?1.12:.9),()=>thing(g,it.k,it.s,now+it.t),it.s);if(it.k==='music'&&!calm)for(let i=0;i<2;i++){const t=(now*.6+i*.5)%1;txt('♪',X(c)+Math.sin(t*6+i*3)*13,y-38*z-t*22,15,`rgba(50,16,24,${1-t})`)}if(it.hp&&it.hp<4&&(it.k==='box'||it.k==='goose')){g.fillStyle=GEL[it.s][1];g.fillRect(X(c)-12,y+4,24*it.hp/9,3)}}
   if(q.wall)at(X(c)+Math.sin(now*3+c)*.8,y+cushY(r,c)+1,z*1.18,()=>THINGART.blanket(g,q.wall.s,q.wall.hp/q.wall.mx),q.wall.s)}
  if(S.drip&&S.drip.r===r){const q=S.drip,x=X(q.c),u=(q.t*1.5)%1;g.fillStyle='#dff0ff';g.strokeStyle='#1c2748';g.lineWidth=2;const yd=y-Lw.rh*.85+u*(Lw.rh*.8);const p=P(`M${x} ${yd-9}C${x+8} ${yd+2} ${x+4} ${yd+7} ${x} ${yd+7}C${x-4} ${yd+7} ${x-8} ${yd+2} ${x} ${yd-9}Z`);g.stroke(p);g.fill(p)}
  for(const s of[0,1])if(S.lit[r][s]>0){const o=1-s,x=X(o?N:-1),dir=o?-1:1,L0=Lw.sw*.8,gr=g.createLinearGradient(x,0,x+dir*L0,0);gr.addColorStop(0,'rgba(255,255,230,.85)');gr.addColorStop(1,'rgba(255,250,210,.05)');g.globalAlpha=Math.min(1,S.lit[r][s]*2);g.fillStyle=gr;g.beginPath();g.moveTo(x,y-34*z);g.lineTo(x+dir*L0,y-Lw.rh*.8);g.lineTo(x+dir*L0,y+6);g.lineTo(x,y-26*z);g.fill();g.globalAlpha=1}}
 for(const c of S.cats)at(X(c.x),Y(c.r)+rope(c.r,c.x),z*1.12,()=>THINGART.cat(g,c.s,now,c.st==='walk'),c.s)};
const drawLeaders=()=>{for(const s of[0,1]){const x=s?Lw.x0+Lw.sw-Lw.bw*.62:Lw.x0+Lw.bw*.62,y=Y(0),z=Lw.z*.86,sleep=S.par.st==='open',mood=S.over?(S.win===s?'yay':'no'):'',k=s?S.lead:'me';const act=lead[s];const draw1=(k,x)=>at(x,y+2,z,()=>{puppet(g,k,s,{st:'sit',shut:sleep||mood==='no',arms:sleep?[.2,.4]:mood==='yay'?[2.7+Math.sin(now*12)*.3,3,2.9-Math.sin(now*12)*.3,3.1]:act>0?[1.3,1.6,-.4,.2]:[.3,.8],nod:sleep?.35:mood==='no'?.4:Math.sin(now*2+s*2)*.05});g.save();g.translate(0,2);card(g,{solid:[P('M-17-13C-8-19 10-19 20-11L22 0H-17Z')],holes:[[P('M-11-9H-6V-3H-11Z'),GEL[s][0]],[P('M-2-10H3V-4H-2Z'),GEL[s][1]],[P('M8-9H13V-3H8Z'),GEL[s][2]]]});g.restore()},s);
  if(k==='folks'){draw1('dad',x+9*Lw.z);draw1('mom',x-8*Lw.z)}else if(k==='fern'){draw1('fern',x+8*Lw.z);draw1('fern',x-8*Lw.z)}else draw1(k,x);
  if(sleep)txt('z',x+(s?-14:14),y-60*z-(now*12)%14,15,'#40131c')}
 // what is still theirs lies on the lowest bed, so that everybody sees what there is to take
 for(const s of[0,1]){const gone=[0,0,0];S.sd[1-s].has.forEach((v,i)=>{if(v)gone[i]=1});for(const k of S.kids)if(k.s!==s&&k.carry>=0)gone[k.carry]=1;const y=Y(S.R-1),b=s?Lw.x0+Lw.sw-Lw.bw*.5:Lw.x0+Lw.bw*.5,z=Lw.z*.86;if(!gone[2])at(b+(s?4:-4)*z,y,z,()=>LOOTART[2](g,s),s);if(!gone[0])at(b+(s?-14:14)*z,y,z*.72,()=>LOOTART[0](g,s),s);if(!gone[1])at(b+(s?4:-4)*z,y-31*z,z*.72,()=>LOOTART[1](g,s),s)}};
const FY=y=>Lw.y0-6+y*(Lw.fl-Lw.y0),FX=f=>Lw.x0+Lw.bw*.5+(Lw.sw-Lw.bw)*(f.x+(f.sx||0));
const drawFeathers=()=>{for(const f of S.fe){const x=FX(f),y=FY(f.y),z=(f.n>1?1.35:1)*Math.max(1,Lw.z*.95);glow(x,y,(f.n>1?34:24)*z,f.n>1?.95:.75);if(f.n>1)for(let i=0;i<4;i++){const a=now*1.6+i*TAU/4;g.fillStyle='#fff6cf';g.fill(star(x+Math.cos(a)*22,y+Math.sin(a)*22,4,4,.3))}at(x,y,z,()=>feather(g,f.n>1),0,Math.sin(f.t*1.7+f.p)*.7)}
 for(const f of S.fly){const x=X(f.x),y=Y(f.r)-30*Lw.z;at(x,y+10*Lw.z,Lw.z*(f.k==='pillow'?1.05:.55),()=>f.k==='sock'?THINGART.sock(g,f.s):THINGART.pillow(g,f.s),0,f.x*3)}};
// small passing things: puffs, somebody falling, somebody carried to bed
const addFx=o=>{fx.push({t:0,...o});if(fx.length>70)fx.shift()};
const drawFx=dt=>{for(const e of fx){const t=e.t/e.d;if(t>=1){e.dead=1;continue}const z=Lw.z;
 if(e.k==='puff'){for(let i=0;i<e.n;i++){const a=i*2.4+e.s,r=(8+i%4*7)*ease(t*1.6)*z*e.z,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r*.7+t*t*26;at(x,y,z*.42*(1-t*.5),()=>{g.globalAlpha=1-t;feather(g,e.gold)},0,a+t*3)}g.globalAlpha=1}
 else if(e.k==='fall'){const y=lerp(e.y,Lw.fl+4,Math.min(1,t*1.7)**2);if(t<.6)at(e.x,y-14*z,z,()=>{g.translate(0,-20);g.rotate(e.t*7*(e.s?-1:1));g.translate(0,22);puppet(g,e.kid,e.s,{st:'jump',oh:1,cap:e.s&&e.kid!=='wilf'})},e.s);else at(e.x,Lw.fl+4,z*.9,()=>{g.globalAlpha=1-(t-.6)*2.4;g.rotate(-1.5);g.translate(6,10);puppet(g,e.kid,e.s,{st:'stand',shut:1})});g.globalAlpha=1}
 else if(e.k==='nap'){const o=t<.75?1:1-(t-.75)*4;g.globalAlpha=o;at(e.x,e.y-2*z,z*.92,()=>{g.rotate(-1.5*ease(t*4));g.translate(4*ease(t*4),10*ease(t*4));puppet(g,e.kid,e.s,{st:'stand',shut:1,cap:e.s&&e.kid!=='wilf'})},e.s);if(t>.2)at(e.x,e.y+lerp(-60,1,ease((t-.2)*3.4))*z,z*.8,()=>{g.scale(1.25,.5);THINGART.quilt(g,e.s)});for(let i=0;i<2;i++)txt('z',e.x+16+i*9,e.y-(24+i*13+t*24)*z,14+i*4,'#35111a');g.globalAlpha=1}
 else if(e.k==='carry'){const q=ease((t-.12)/.75),x=lerp(e.x,e.tx,q),y=e.y-Math.sin(q*Math.PI)*34*z-12*z*Math.min(1,t*6);at(x,y,z,()=>{puppet(g,e.kid,e.s,{st:'jump',oh:1,arms:[.2,.1],cap:e.s&&e.kid!=='wilf'})},e.s);g.strokeStyle='rgba(46,16,24,.72)';g.lineCap='round';g.lineWidth=17*z;g.beginPath();g.moveTo(Lw.door[0],Lw.door[1]-20);g.quadraticCurveTo(lerp(Lw.door[0],x,.5),y-110*z,x,y-54*z);g.stroke();g.lineWidth=6*z;for(const d of[-9,-3,3,9]){g.beginPath();g.moveTo(x+d*z*.6,y-52*z);g.lineTo(x+d*z,y-38*z);g.stroke()}}
 else if(e.k==='fly'){const q=ease(t),x=lerp(e.x,e.tx,q),y=lerp(e.y,e.ty,q)-Math.sin(q*Math.PI)*(e.h||40);at(x,y,e.z*(1-.35*q),()=>e.draw(g),0,(1-q)*2);}
 else if(e.k==='ring'){g.strokeStyle=`rgba(255,250,220,${1-t})`;g.lineWidth=5*(1-t);g.beginPath();g.arc(e.x,e.y,e.r*U*ease(t),0,TAU);g.stroke()}
 else if(e.k==='say'){txt(e.t0,e.x,e.y-t*22*U,e.z*U,`rgba(30,8,14,${1-Math.max(0,t-.6)*2.5})`)}
 else if(e.k==='star'){for(let i=0;i<e.n;i++){const a=i*TAU/e.n+e.s,r=e.r*U*ease(t*1.2);g.globalAlpha=1-t;g.fillStyle=i%2?'#fff6cf':GEL[e.side||0][i%3];g.fill(star(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r+t*t*40,(6-i%3)*U*(1-t*.5)));g.globalAlpha=1}}
 }fx=fx.filter(e=>!e.dead)};
const slots=()=>{const z=Math.min(1,Lw.sw/390),w=27*z;return{l:i=>[Lw.x0+(20+i*(w+5))*U,Lw.top+34*U],r:i=>[Lw.x0+Lw.sw-(69+i*(w+5))*U,Lw.top+34*U],z:.82*z}};
// draws in units of U: on a wide window everything you read or press is that much bigger
const big=(x,y,fn)=>{g.save();g.translate(x,y);g.scale(U,U);g.translate(-x,-y);fn();g.restore()};
const barW=()=>WIDE?Math.min(Lw.sw/U-20,560):Math.min(Lw.sw,430),barX=d=>W/2-(barW()/2-d)*U;
const _emp=[];const emptyLoot=i=>{if(_emp[i])return _emp[i];const c=canvas(96,96),q=c.getContext('2d');q.translate(48,80);q.scale(2,2);LOOTART[i](q,0);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#ffdca4';q.fillRect(0,0,96,96);return _emp[i]=c};
const drawHud=()=>{const q=slots();for(const s of[0,1]){const[xa]=s?q.r(2):q.l(0),[xb]=s?q.r(0):q.l(2);g.fillStyle='rgba(16,8,18,.62)';g.fill(rr(xa-18*U,Lw.top+2*U,xb-xa+36*U,40*U,12*U));for(let i=0;i<3;i++){const[x,y]=s?q.r(i):q.l(i),have=S.sd[s].has[i]&&hold!==s*3+i;if(have){glow(x,y-10*U,20*U,.95);at(x,y+U,q.z*1.05*U,()=>LOOTART[i](g,1-s))}else{g.globalAlpha=.3;g.drawImage(emptyLoot(i),x-24*q.z*U,y-40*q.z*U,48*q.z*U,48*q.z*U);g.globalAlpha=1}}}};
const tile=(x,y,w,h,{lit=1,on=0,fill=1,edge}={})=>{const p=rr(x,y,w,h,11);g.fillStyle='#0c0a1c';g.fill(rr(x-3,y-3,w+6,h+6,13));if(fill<1){g.fillStyle='#3b2b4a';g.fill(p);if(fill>0){g.save();g.beginPath();g.rect(x,y+h*(1-fill),w,h*fill);g.clip();g.fillStyle='#8a5548';g.fill(p);g.restore()}}else{const q=g.createRadialGradient(x+w/2,y+h*.42,3,x+w/2,y+h*.45,Math.max(w,h)*.72);if(lit){q.addColorStop(0,'#fff0c0');q.addColorStop(.5,'#f6ae52');q.addColorStop(1,'#a9542f')}else{q.addColorStop(0,'#5d4a68');q.addColorStop(1,'#2a2340')}g.fillStyle=q;g.fill(p)}if(on||edge){g.strokeStyle=edge||'#fff8dc';g.lineWidth=3.4;g.stroke(p)}};
const cards=()=>{const n=S.sd[0].hand.length,m=WIDE?12*U:9,w=WIDE?Math.min(barW()*U/4-m,Lw.hh*1.3):Math.min(104,(Lw.sw-20-3*9)/4),tot=n*w+(n-1)*m,x=W/2-tot/2;return S.sd[0].hand.map((id,i)=>({id,i,x:x+i*(w+m),y:Lw.hy,w,h:Lw.hh}))};
const drawHand=()=>{g.save();g.scale(U,U);const f=S.sd[0].f,by=(Lw.hy-Lw.bar)/U+4;const n=CAP,x0=W/U/2-barW()/2+12,w=barW()-24,fw=(w-46)/n,nope=no>0?Math.sin(no*50)*4:0;
 at(x0+11+nope,by+5,.8+bump*.25,()=>feather(g,0),0,.3);txt(Math.floor(f)+'',x0+34+nope,by+6,20+bump*5,no>0?'#ff9a8a':'#fff2cf');for(let i=0;i<n;i++){const p=rr(x0+50+i*fw,by+1,fw-3,9,3);g.fillStyle='rgba(255,226,168,.17)';g.fill(p);const k=clamp(f-i,0,1);if(k>0){g.fillStyle=k<1?'rgba(255,214,140,.45)':'#ffdf9c';g.fill(rr(x0+50+i*fw,by+1,Math.max(2,(fw-3)*k),9,3))}}
 for(const c of cards()){if(!c.id)continue;for(const k of['x','y','w','h'])c[k]/=U;const T=TH[c.id],pr=price(c.id),k=clamp(f/pr[0],0,1),on=sel===c.i,y=c.y-(on?7:0)+(c.i===sel&&nope?Math.abs(nope):0),born=clamp((now-(dealt[c.i]||0))/.3,0,1);g.save();if(born<1){g.translate(c.x+c.w/2,y+c.h/2);g.scale(.6+.4*pop(born),.6+.4*pop(born));g.translate(-c.x-c.w/2,-y-c.h/2)}tile(c.x,y,c.w,c.h,{fill:k<1?k:1,on});
  at(c.x+c.w/2,y+c.h*.7,Math.min(WIDE?1.4:1.1,c.h/86)*(c.id==='cushion'?1.15:1)*(T.kid?.98:1),()=>thing(g,c.id,0,1));g.fillStyle='rgba(18,8,18,.86)';g.fill(rr(c.x+2,y+c.h-19,c.w-4,17,8));fit(T.n,c.x+c.w/2,y+c.h-10,13,c.w-12,'#ffe9bd');
  const cx=c.x+15,cy=y+15;g.fillStyle='#170b14';g.beginPath();g.arc(cx,cy,12,0,TAU);g.fill();txt(pr[0]===pr[1]?pr[0]+'':pr[0]+'–'+pr[1],cx,cy+.5,pr[0]===pr[1]?16:13,k<1?'#ff9f8a':'#fff2cf');if(S.sd[0].up.includes(c.id)){g.fillStyle='#fff4ea';g.fill(star(c.x+c.w-13,y+13,7))}g.restore()}g.restore()};
const HAND=P('M-6 26C-13 20-17 12-15 9C-12 6-8 10-6 13V-12C-6-17 1-17 1-12V0C2-4 8-3 8 1C9-2 14-1 14 3C16 1 20 2 20 6V16C20 22 17 26 15 30H-3Z');
const drawHint=()=>{const h0=hint;if(!h0)return;g.save();g.scale(U,U);const h={t0:h0.t0,x:h0.x/U,y:h0.y/U};const t=(now-h.t0)%1.5,d=t<.4?ease(t/.4):t<.7?1:1-ease((t-.7)/.4),x=h.x+10,y=h.y+22-d*8;if(t>.4&&t<1.1){const q=(t-.4)/.7;g.strokeStyle=`rgba(255,252,230,${1-q})`;g.lineWidth=4;g.beginPath();g.arc(h.x,h.y,8+q*30,0,TAU);g.stroke()}g.save();g.translate(x,y);g.rotate(-.25);g.scale(1.35-d*.12,1.35-d*.12);g.translate(3,14);g.lineJoin='round';g.strokeStyle='#170b14';g.lineWidth=5;g.stroke(HAND);g.fillStyle='#fffaf0';g.fill(HAND);g.restore();g.restore()};
const plaque=(x,y,w,h,r=12)=>{const p=rr(x,y,w,h,r);g.strokeStyle='rgba(255,207,133,.75)';g.lineWidth=2.4;g.stroke(p);g.fillStyle='#180c18';g.fill(p)};
const sheetOnly=(T,cy=.3)=>{const q=g.createRadialGradient(W/2,TOP+(H-TOP-BOT)*cy,10,W/2,TOP+(H-TOP-BOT)*cy,Math.max(WIDE?W*.72:Lw.sw,(H-TOP-BOT)*.8));[[0,T[0]],[.3,T[1]],[.6,T[2]],[.88,T[3]],[1,'#0b0e26']].forEach(a=>q.addColorStop(...a));g.fillStyle='#0b0e26';g.fillRect(0,0,W,H);g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='rgba(70,24,24,.05)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1)};
const drawPlay=dt=>{bake();g.setTransform(DPR,0,0,DPR,0,0);const sx=shake>0&&!calm?Math.sin(now*60)*shake*5:0;shake=Math.max(0,shake-dt*3);g.save();if(S.tilt&&!calm){g.translate(W/2,H/2);g.rotate(S.tilt*.022);g.scale(1.03,1.03);g.translate(-W/2,-H/2)}g.translate(sx,0);g.drawImage(BG,0,0,W,H);drawMoon();drawStairs();
 // my bed says so when the steps are near
 const near=S.par.st==='up'&&S.par.p>5.4&&!S.over&&S.kids.some(k=>k.s===0&&k.st!=='bed'&&k.k!=='wilf');if(near||S.sd[0].call){const a=S.sd[0].call?.5:.35+.35*Math.sin(now*9);g.strokeStyle=`rgba(255,250,220,${a})`;g.lineWidth=5;g.stroke(rr(Lw.x0+2,Lw.rows[0]-Lw.rh*.8,Lw.bw,Lw.fl-Lw.rows[0]+Lw.rh*.8-4,9))}
 drawLeaders();drawTargets();drawField();for(const k of S.kids)if(k.st==='bed')drawKid(k);for(const k of S.kids)if(k.st!=='bed')drawKid(k);drawFeathers();g.restore();drawFx(dt);
 drawHud();drawHand();if(waiting&&!S.first0)drawCall();if(still){g.fillStyle='rgba(8,6,22,.5)';g.fillRect(0,0,W,H)}drawHint()};
// who is over there tonight
const drawCall=()=>{const w=WIDE?Math.min(Lw.cw*Lw.N/U-6,400):Math.min(Lw.cw*Lw.N-6,360),h=66,x=W/2-w/2,y=Lw.rows[0]-Lw.rh*.5-h/2-6;big(W/2,y+h/2,()=>{plaque(x,y,w,h);const L0=LEAD[S.lead],i=extra?-1:nightI;fit((i<0?'Any night':'Night '+(i+1))+' · '+ROOMS.find(r=>r.id===S.room).n,x+w/2,y+15,13,w-16,'#ffc982',0,700);fit(L0.n,x+w/2,y+33,18,w-16,'#fff2cf');fit(L0.say,x+w/2,y+52,14,w-14,'#ffe0a8',0,600)})};

/* ---------- what is going on */
let B=fresh(),S=null,panel=null,waiting=true,still=false,sel=0,hint=null,lead=[0,0],hold=-1,no=0,bump=0,dealt=[],idle=0,alive=true,raf=0,last=0,speed=1,slowmo=0,lowres=1,slowN=0,extra=false,nightI=0,only=0,buttons=[],keysKey='',lastHand='',after=0,told0='';
const KEY='top-bunk-1',keys=document.getElementById('keys'),snd=document.getElementById('snd'),live=document.getElementById('live');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){B=fresh()}
if(!B.plays&&B.seed===1)B.seed=1+Math.floor(Math.random()*9e5);
const say=t=>{if(t!==told0){told0=t;live.textContent=t}};
const began=(i,x)=>{extra=!!x;nightI=x?-1:i;S=start(setup(B,i,x));waiting=true;still=false;sel=0;fx=[];hold=-1;lead=[0,0];panel=null;after=0;hint=null;idle=0;slowmo=0;dealt=S.sd[0].hand.map((_,k)=>now+k*.07);fitRoom();lastHand=S.sd[0].hand.join();buttons=[]};
const nextNight=()=>began(Math.min(27,B.night),B.end&&B.night>27);
const told=()=>panel?`Between nights: ${B.won.length} of 28 nights won.`:`${extra?'Any night':'Night '+(nightI+1)}, against ${LEAD[S.lead].n}. Taken ${S.sd[0].got} of 3, lost ${S.sd[1].got} of 3, ${Math.floor(S.sd[0].f)} feathers, ${Math.round(S.t)} seconds in.${waiting?' Waiting to start.':''}`;

/* ---------- what the rules say happened */
const heard=()=>{for(const e of S.ev){const x=e.x!==undefined?X(e.x):e.c!==undefined?X(e.c):W/2,y=e.r!==undefined?Y(e.r):0,z=Lw.z;switch(e.k){
 case'land':SND.land();comb++;addFx({k:'puff',x,y:y+4,n:5,s:e.c,z:.8,d:.6});break;
 case'play':lead[e.s]=.5;if(TH[e.id].kid)SND.go();else if(e.id==='duck'){SND.duck();addFx({k:'fly',x:X(e.s?S.N-1:0),y:y-30,tx:Lw.steps[1]-30,ty:Lw.steps[2],z:1.2,h:60,d:.9,draw:g=>THINGART.duck(g)});addFx({k:'say',t0:'Squeak!',x:W/2,y:Lw.steps[2]+30,z:20,d:1.1})}else if(e.id==='sock'){SND.hush();addFx({k:'fly',x:X(e.s?S.N-1:0),y:y-30,tx:Lw.steps[1]-30,ty:Lw.steps[2],z:1.2,h:60,d:.9,draw:g=>THINGART.sock(g,e.s)});addFx({k:'say',t0:'Shhh',x:W/2,y:Lw.steps[2]+30,z:20,d:1.1})}else if(e.id==='pillow')SND.throw();else if(e.id==='torch')SND.tick();else if(e.id==='cat')SND.purr();else if(e.id!=='cushion'&&e.id!=='bolster'){SND.torn();if(e.id==='goose')SND.honk()}break;
 case'drop':if(e.why==='rain')SND.plop();else SND.torn();addFx({k:'puff',x,y,n:7,s:1,z:1,d:.7});addFx({k:'fly',x,y,tx:x+8,ty:Lw.fl,z:Lw.z,h:10,d:.5,draw:g=>THINGART.cushion(g,0)});break;
 case'plop':SND.plop();break;
 case'feather':if(e.s===0){SND.feather(e.n);bump=1;const fx0=FX({x:e.x}),fy=FY(e.y);addFx({k:'fly',x:fx0,y:fy,tx:barX(24),ty:Lw.hy-Lw.bar+8,z:1,h:30,d:.45,draw:g=>feather(g,e.n>1)});addFx({k:'ring',x:fx0,y:fy,r:e.n>1?46:24,d:.35});if(e.n>1){addFx({k:'star',x:fx0,y:fy,n:10,s:0,r:70,d:.8})}B.seen.feather=1}else addFx({k:'fly',x:FX({x:e.x}),y:FY(e.y),tx:Lw.x0+Lw.sw-20,ty:Y(0)-20,z:.9,h:20,d:.5,draw:g=>feather(g,e.n>1)});break;
 case'gone':if(e.why==='fall'){SND.fall();addFx({k:'fall',kid:e.kid,s:e.s,x,y,d:1.3})}else if(e.why==='door')addFx({k:'carry',kid:e.kid,s:e.s,x,y,tx:e.s?Lw.x0+Lw.sw-(WIDE?Lw.bw*.45:18):Lw.x0+(WIDE?Lw.bw*.45:18),d:2.3});else{SND.giggle();addFx({k:'nap',kid:e.kid,s:e.s,x,y,d:1.9})}break;
 case'giggle':break;case'poof':SND.poof();addFx({k:'puff',x,y:y-26*z,n:e.k&&e.n>2?11:4,s:e.x,z:e.n>2?1.3:.7,d:.7});if(e.n>2)shake=Math.max(shake,.35);break;
 case'torn':SND.torn();addFx({k:'puff',x,y:y-20*z,n:8,s:2,z:1,d:.7});break;
 case'took':SND.took();addFx({k:'ring',x:X(e.s?-1:S.N),y:Y(e.r)-30*z,r:40,d:.4});lead[1-e.s]=.8;break;
 case'saved':SND.saved();addFx({k:'fly',x,y:y-50*z,tx:e.s?Lw.x0+Lw.sw-30:Lw.x0+30,ty:Y(S.R-1),z:Lw.z,h:50,d:.6,draw:g=>LOOTART[e.l](g,e.s)});break;
 case'home':{const us=e.s===0,q=slots(),[tx,ty]=us?q.l(e.l):q.r(e.l),hx=X(us?-1:S.N);SND.home(e.n,us);hold=e.s*3+e.l;addFx({k:'fly',x:hx,y:y-56*z,tx,ty,z:Lw.z*1.1,h:50,d:.65,draw:g=>LOOTART[e.l](g,1-e.s)});addFx({k:'star',x:hx,y:y-50*z,n:us?8+e.n*7:5,s:0,r:us?60+e.n*45:36,side:e.s,d:us?.8+e.n*.3:.6});holdT=.6;if(us&&e.n===2){slowmo=1.1;shake=.6}
  const vx=X(us?S.N:-1);addFx({k:'puff',x:vx,y:Y(S.R-1)-30*z,n:12,s:0,z:1.3,d:.9});say(us?['Their slipper is yours.','Their nightcap is yours.','Their teddy is yours!'][e.l]:['They have your slipper.','They have your nightcap.','They have your teddy.'][e.l]);B.seen.home=1;break}
 case'stuffed':SND.feather(1);break;case'step':SND.step(e.p);break;case'door':SND.door();say('The door opens. Everybody pretends to sleep.');break;case'shut':SND.shut();break;case'creak':SND.creak();addFx({k:'say',t0:'creak',x,y:y+4,z:15,d:.7});break;
 case'jump':SND.jump();break;case'boing':SND.boing();break;case'snore':SND.snore();break;case'boo':SND.boo();addFx({k:'say',t0:'Boo!',x,y:y-60*z,z:22,d:1});break;case'sip':SND.sip();addFx({k:'ring',x,y:y-24*z,r:36,d:.5});break;case'slip':addFx({k:'say',t0:'whoops',x,y:y-40*z,z:17,d:.8});break;
 case'hook':SND.jump();addFx({k:'ring',x,y:y-40*z,r:34,d:.5});break;case'egg':if(e.s===0){SND.pick();bump=.6;}addFx({k:'fly',x,y:y-20,tx:e.s?Lw.x0+Lw.sw-20:barX(24),ty:e.s?Y(0):Lw.hy-Lw.bar+8,z:.8,h:40,d:.6,draw:g=>feather(g,0)});break;
 case'call':if(e.s===0){SND.call()}lead[e.s]=.6;break;case'late':addFx({k:'say',t0:'Next one wins!',x:W/2,y:Y(0)-Lw.rh*.5,z:26,d:2.4});break;
 case'over':for(const s of[0,1])lead[s]=0;idle=0;after=1.7;finishNight(e.w);break}}
 S.ev.length=0};
let holdT=0,res=null;
const finishNight=w=>{res=settle(B,S,extra?0:nightI,extra);save();if(w===0){SND.win();for(let i=0;i<5;i++)addFx({k:'star',x:Lw.x0+Lw.sw*(.2+i*.15),y:Y(0)-Lw.rh*(.3+(i%2)*.4),n:9,s:i,r:80,d:1.2+i*.15})}else SND.lose();say(w===0?'You won the night.':w===2?'Nobody won. Morning came.':'They won this one.')};

/* ---------- the screens between nights */
const btn=(x,y,w,h,label,act,o={})=>{buttons.push({x,y,w,h,label,act});if(o.bare)return;const on=pressed===label,p=rr(x,y,w,h,Math.min(16,h/2));g.fillStyle='#0c0a1c';g.fill(rr(x-3,y-1,w+6,h+6,18));g.fillStyle=o.dim?'#4a3a55':on?'#fff6d8':o.main?'#ffc65e':'#eaa66a';g.fill(p);fit(o.text||label,x+w/2,y+h/2+.5,o.z||(o.main?20:16),w-16,o.dim?'#d9c5c9':'#1c0c14')};
const tickMark=(x,y,ok)=>{g.fillStyle=ok?'#ffd35e':'rgba(255,226,168,.22)';g.fill(star(x,y,9))};
let pressed='',pageN=0,pickd=null,mapP=0;
const go=k=>{if(k!=="end"&&panel&&panel.k==="truce")from="truce";panel={k,t:now};pageN=k==='map'?Math.min(6,Math.floor(Math.min(27,B.night)/4)):0;pickd=k==='bag'?B.bag[0]:null;SND.page();hint=null;still=false};
const cocoa=(cx,y,z,s,k,sad)=>{at(cx,y,z,()=>{const two=k==='folks'?['dad','mom']:k==='fern'?['fern','fern']:[k];two.forEach((q,i)=>{g.save();g.translate(two.length>1?-10+i*20:0,0);puppet(g,q,s,{st:'sit',arms:[.7,1.7],shut:sad&&Math.sin(now*.9)>.6,nod:Math.sin(now*1.3+cx)*.05+(sad?.18:0)});g.restore()});g.save();g.translate(17,-17);g.scale(.55,.55);THINGART.cocoa(g);g.restore()},s);at(cx,y+9*z,z*1.25,()=>THINGART.cushion(g,s))};
const area=()=>{if(WIDE){const w=Math.min(W-48,1120);return{x:W/2-w/2,w,t:TOP+8,b:H-BOT-48/U}}const x=W/2-Math.min(Lw.sw,460)/2+12,w=Math.min(Lw.sw,460)-24;return{x,w,t:TOP+6,b:H-BOT-48}};
const TITLE=['Teddy is yours tonight','You had more by morning','They have Teddy','They had more by morning','Morning came. Nobody won'];
const CARD={
 truce(){if(WIDE)return BROAD.truce();const a=area(),h=a.b-a.t,r=res,sm=h<470,sh=sm?h*(B.offer?.17:.23):h*.27;sheetOnly(TINT[S.room],.2);const y0=a.t+sh+8,z=Math.min(1.5,sh/74);const us=r.win;cocoa(a.x+a.w*.22,y0,z,0,'me',!us);cocoa(a.x+a.w*.78,y0,z,1,S.lead,us);glow(W/2,y0-24*z,46*z,1);at(W/2,y0+4,z*1.35,()=>LOOTART[2](g,us?1:0));if(us)at(a.x+a.w*.22,y0-70*z,z*.6,()=>{});g.fillStyle=INK;g.fill(rr(a.x-4,y0+14*z,a.w+8,6,3));
  let y=y0+14*z+22;const t=us?(S.sd[0].got>2?0:1):r.draw?4:S.sd[1].got>2?2:3;plaque(a.x,y-6,a.w,sm?34:40);fit(TITLE[t],W/2,y+(sm?11:14),sm?19:22,a.w-20,'#fff2cf');y+=sm?38:48;
  if(us&&!extra){plaque(a.x,y-6,a.w,sm?46:54);y+=sm?1:2;const had=B.dares[nightI]||[];for(const d of daresOf(nightI)){const ok=had.includes(d);tickMark(a.x+20,y+6,ok);fit(DARES[d].t,a.x+38,y+7,15,a.w-118,ok?'#fff2cf':'#cdb0a8','left',700);if(r.dares.includes(d)){at(a.x+a.w-26,y+6,.8,()=>MALLOW(g));txt('+1',a.x+a.w-42,y+7,15,'#fff2cf','right')}y+=sm?21:25}y+=6}
  if(!us){plaque(a.x,y-6,a.w,54);wrap(extra?'Another night, another hand. Nobody is counting.':S.lead==='folks'?'“Again?” says Mom. “We have all night. We are grown-ups.”':LEAD[S.lead].n+(S.lead==='fern'?' yawn':' yawns')+'. Next time '+'they'+' will be a little sleepier.',W/2,y+10,16,a.w-20,21,'#fff2cf');y+=54}
  if(r.find>=0&&(!B.offer||h>430)){const F=FINDS[r.find];plaque(a.x,y,a.w,46);fit('Under the bed: '+F[0].toLowerCase(),W/2,y+15,15,a.w-20,'#ffd488');fit(F[1],W/2,y+33,14,a.w-20,'#ffe9c8',0,600);y+=54}
  if(B.offer){const n=B.offer.length,gap=12,w=(a.w-gap*(n-1))/n,hh=Math.min(210,a.b-y-4);B.offer.forEach((id,i)=>{const x=a.x+i*(w+gap),bob=Math.sin(now*2.4+i*2)*2;tile(x,y,w,hh,{edge:'#fff2cf'});const pic=hh-(sm?72:74);at(x+w/2,y+pic*.95+bob,Math.min(1.7,pic/56),()=>thing(g,id,0,now));g.fillStyle='rgba(18,8,18,.9)';const ty=y+pic+2;g.fill(rr(x+3,ty,w-6,hh-pic-5,9));txt(TH[id].n,x+w/2,ty+12,16,'#fff2cf');wrap(TH[id].say,x+w/2,ty+29,13,w-16,sm?14:15,'#ffe0b0','center',600,sm?3:3);btn(x,y,w,hh,TH[id].n,()=>{take(B,id);save();SND.patch();res.got=id;res.gt=now},{bare:1})});return}
  if(r.got){const u=clamp((now-(r.gt||panel.t))/.5,0,1),hh=Math.min(120,a.b-y-124);if(hh>56){glow(W/2,y+hh*.55,hh*.8*pop(u),1);at(W/2,y+hh*.86,Math.min(1.7,hh/62)*pop(u),()=>thing(g,r.got,0,now));}}
  const by=a.b-118;if(us&&r.room&&nightI<27){plaque(a.x,by-42,a.w,32);fit('A new room: '+ROOMS[Math.floor(nightI/4)+1].n,W/2,by-26,15,a.w-20,'#ffd488')}
  if(r.end){btn(a.x,by,a.w,56,'Who is at the door?',()=>{go('end');SND.win()},{main:1});return}
  btn(a.x,by,a.w,56,us?(B.end&&B.night>27?'Any night':'Next night'):extra?'Another night':'Try again',()=>us?nextNight():began(nightI,extra),{main:1});foot(a)},
 bag(){if(WIDE)return BROAD.bag();const a=area(),h=a.b-a.t;sheetOnly(TINT.home,.4);const all=THINGS,per=12,pages=Math.ceil(all.length/per),n=bagSize(B);const cols=4,gap=7,w=(a.w-gap*3)/4,det=h<470?96:118,th=Math.min(104,(h-49-det-58-gap*3)/3);plaque(a.x,a.t+1,a.w-50,34);txt('In your hand: '+B.bag.length+' of '+n,a.x+12,a.t+18,17,'#fff2cf','left');at(a.x+a.w-108,a.t+18,.95,()=>MALLOW(g));txt(B.mm+'',a.x+a.w-92,a.t+19,18,'#fff2cf','left');
  all.slice(pageN*per,pageN*per+per).forEach((id,i)=>{const x=a.x+(i%4)*(w+gap),y=a.t+47+Math.floor(i/4)*(th+gap),own=id==='cushion'||B.own.includes(id),inn=id==='cushion'||B.bag.includes(id);tile(x,y,w,th,{lit:own,edge:pickd===id?'#ffffff':null});g.globalAlpha=own?1:.5;at(x+w/2,y+th*(own?.72:.8),Math.min(1.05,th/84),()=>thing(g,id,0,1));g.globalAlpha=1;if(own){g.fillStyle='rgba(18,8,18,.86)';g.fill(rr(x+2,y+th-18,w-4,16,8));fit(TH[id].n,x+w/2,y+th-9.5,13,w-10,'#ffe9bd')}if(inn){g.fillStyle='#170b14';g.beginPath();g.arc(x+w-13,y+13,11,0,TAU);g.fill();g.strokeStyle='#ffe08a';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x+w-18,y+13);g.lineTo(x+w-14,y+17);g.lineTo(x+w-8,y+9);g.stroke()}if(B.up.includes(id)){g.fillStyle='#fff4ea';g.strokeStyle=INK;g.lineWidth=3;const q=star(x+13,y+13,8);g.stroke(q);g.fill(q)}
   btn(x,y,w,th,own?TH[id].n:'Not yet '+(pageN*per+i+1),()=>{pickd=id;SND.pick()},{bare:1})});
  const y=a.t+47+3*(th+gap)+2,id=pickd,own=id&&(id==='cushion'||B.own.includes(id));plaque(a.x,y,a.w,det-8);if(own){const T=TH[id],up=B.up.includes(id),c=patchCost(id);const pc=T.c-(up&&(id==='bolster'||id==='string'||id==='rod')?1:0),nm=T.n+' · '+(up&&id==='cushion'?'1–2':pc);txt(nm,a.x+12,y+17,17,'#fff2cf','left');at(a.x+22+(g.font='800 17px '+FONT,g.measureText(nm).width),y+17,.5,()=>feather(g,0));wrap(up?T.say+' '+T.up:T.say,a.x+12,y+36,13.5,a.w-24,16,'#ffe0b0','left',600,h<470?2:4);
    const byy=y+det-8-(h<470?0:0);if(!up){g.fillStyle='#ffd488'}}
  else{txt('You don’t have this yet',a.x+12,y+17,16,'#fff2cf','left');wrap('Win a night and pick it over cocoa.',a.x+12,y+38,14,a.w-24,17,'#ffe0b0','left')}
  const by=a.b-48;const q=(a.w-3*8);if(own){const up=B.up.includes(id),c=patchCost(id),inn=B.bag.includes(id);const bw=q*.36;if(id!=='cushion')btn(a.x+52,by,(a.w-104-8)/2,46,inn?'Take out':'Put in',()=>{if(toggle(B,id)){SND.land();save()}else{no=.4;SND.no();full=now}},{dim:!inn&&B.bag.length>=n});btn(id==='cushion'?a.x+52:a.x+52+(a.w-104+8)/2,by,id==='cushion'?a.w-104:(a.w-104-8)/2,46,up?'Patched':'Patch',()=>{if(up)return;if(asked!==id&&B.mm>=c){asked=id;SND.pick();return}if(patch(B,id)){asked=null;SND.patch();save()}else{SND.no();no=.4}},{dim:up||B.mm<c,text:up?'Patched':asked===id?'Yes, sew it':'Patch: '+c});if(!up){plaque(a.x+4,y+det-34,a.w-8,24,8);fit('Patch: '+TH[id].up,W/2,y+det-21.5,13,a.w-24,'#ffd488',0,600)}}
  btn(a.x,by,44,46,pageN?'Page back':'Back',()=>{if(pageN){pageN--;SND.page()}else leave()},{text:'‹',z:26});if(pageN<pages-1)btn(a.x+a.w-44,by,44,46,'Next page',()=>{pageN++;SND.page()},{text:'›',z:26});else btn(a.x+a.w-44,by,44,46,'Done',leave,{text:'✓',z:20,main:1})},
 map(){if(WIDE)return BROAD.map();const a=area(),h=a.b-a.t,rm=ROOMS[pageN],open=B.night>=pageN*4;sheetOnly(TINT[rm.id],.35);plaque(a.x,a.t+1,a.w-50,42);fit(open?rm.n:'Not yet',a.x+(a.w-50)/2,a.t+23,19,a.w-70,'#fff2cf');const rh=Math.min(96,(h-52-58)/4);for(let i=0;i<4;i++){const n=pageN*4+i,[,ld]=NIGHTS[n],y=a.t+52+i*rh,ok=n<=B.night&&n<28,had=B.dares[n]||[];tile(a.x,y,a.w,rh-8,{lit:ok});g.save();g.beginPath();g.rect(a.x,y,a.w,rh-8);g.clip();g.globalAlpha=ok?1:.55;at(a.x+44,y+rh+2,Math.min(1.35,rh/64),()=>puppet(g,ld==='folks'?'mom':ld,1,{st:'sit'}));g.restore();g.fillStyle='rgba(18,8,18,.88)';g.fill(rr(a.x+86,y+5,a.w-92,rh-18,9));fit((n+1)+'. '+(ok?LEAD[ld].n:'?'),a.x+98,y+(rh-8)*.32,17,a.w-160,ok?'#fff2cf':'#cbb3b8','left');daresOf(n).forEach((d,k)=>{tickMark(a.x+a.w-22-k*22,y+(rh-8)*.32,had.includes(d))});if(ok){const left=daresOf(n).filter(d=>!had.includes(d));fit(B.won.includes(n)?(left.length?DARES[left[0]].t:'All done'):'Not won yet',a.x+98,y+(rh-8)*.7,14,a.w-116,'#ffd9a0','left',600)}
   if(ok)btn(a.x,y,a.w,rh-8,'Night '+(n+1),()=>{began(n);SND.page()},{bare:1})}
  const by=a.b-48;btn(a.x,by,60,46,'Room back',()=>{if(pageN){pageN--;SND.page()}},{text:'‹',z:26,dim:!pageN});btn(a.x+68,by,a.w-136,46,'Close',leave);btn(a.x+a.w-60,by,60,46,'Next room',()=>{if(pageN<6){pageN++;SND.page()}},{text:'›',z:26,dim:pageN>5})},
 end(){if(WIDE)return BROAD.end();const a=area(),h=a.b-a.t,t=now-panel.t,sm=h<470;sheetOnly(TINT.old,.32);const y=a.t+h*(sm?.42:.46),z=Math.min(1.5,a.w/300,h/420);glow(W/2,y-50*z,150*z,.9);
  // everybody in one bed
  const all=['norbert','lotte','fitz','tilda','bo','me','cora','dot','finn','barney'];all.forEach((k,i)=>{const x=a.x+a.w*(.07+i*.095),u=clamp(t*1.4-i*.12,0,1);at(x,y+lerp(70,13*z,ease(u))+(i%2?-7*z:0),z*.86,()=>puppet(g,k,i%2,{st:'sit',shut:t>4&&i%3!==1||t>9,nod:Math.sin(now*1.2+i)*.05+(t>9?.2:0)}),i>4)});
  at(W/2,y-2,z*1.5,()=>LOOTART[2](g,0));g.fillStyle=INK;g.fill(rr(a.x-6,y,a.w+12,30*z,8));for(let i=0;i<12;i++){g.fillStyle=GEL[i%2][i%3];g.fill(rr(a.x+4+i*(a.w-8)/12,y+7*z,(a.w-8)/12-6,15*z,3))}
  at(a.x+a.w*.5,y-88*z,z*1.05,()=>puppet(g,'gran',0,{st:'stand',arms:[.8,1.9]}));
  const L0=['Mom had Teddy when she was small. Dad had stolen him from her, twice.','But before that he was Grandma’s. It says so inside his ear.','“One bed,” she says. “All of you. And the cocoa stays up here.”'];let yy=y+30*z+30;{const u=clamp(t-1,0,1);g.globalAlpha=u;plaque(a.x-2,y+30*z+10,a.w+4,(sm?18:22)*6+30);g.globalAlpha=1}L0.forEach((s,i)=>{const u=clamp(t-1.5-i*1.6,0,1);if(u>0){g.globalAlpha=u;yy+=wrap(s,W/2,yy,sm?14:17,a.w-20,sm?18:22,'#fff2cf','center',700)*(sm?18:22)+7;g.globalAlpha=1}});
  if(t>1)btn(a.x,a.b-54,a.w,52,'Any night',()=>{B.night=28;B.seen.fin=1;save();nextNight()},{main:1})}
};
/* the same screens for a wide window: side by side, so that they fill it */
const roomy=fn=>{if(!WIDE)return fn();const k=[W,H,TOP,BOT],n=buttons.length;W/=U;H/=U;TOP/=U;BOT/=U;g.save();g.scale(U,U);fn();g.restore();[W,H,TOP,BOT]=k;for(const b of buttons.slice(n)){b.x*=U;b.y*=U;b.w*=U;b.h*=U}};
const BROAD={
 truce(){const a=area(),h=a.b-a.t,r=res,us=r.win,sm=h<470,gap=28,lw=a.w*.5-gap/2,cx=a.x+lw/2,rx=a.x+lw+gap,rw=a.w-lw-gap-(sm?56:0),mx=rx+rw/2;sheetOnly(TINT[S.room],.42);
  const z=Math.min(lw/215,(h-90)/125),y0=a.t+(h-60)*.5+44*z;cocoa(cx-lw*.3,y0,z,0,'me',!us);cocoa(cx+lw*.3,y0,z,1,S.lead,us);glow(cx,y0-24*z,50*z,1);at(cx,y0+4,z*1.35,()=>LOOTART[2](g,us?1:0));g.fillStyle=INK;g.fill(rr(a.x,y0+14*z,lw,8,4));
  const t=us?(S.sd[0].got>2?0:1):r.draw?4:S.sd[1].got>2?2:3,ty=Math.min(a.b-52,y0+14*z+24);plaque(a.x,ty,lw,50);fit(TITLE[t],cx,ty+26,27,lw-24,'#fff2cf');
  const by=a.b-(sm?110:126),end=B.offer?a.b:by-14,blocks=[];
  if(us&&!extra)blocks.push([daresOf(nightI).length*30+14,y=>{plaque(rx,y,rw,daresOf(nightI).length*30+14);y+=22;const had=B.dares[nightI]||[];for(const d of daresOf(nightI)){const ok=had.includes(d);tickMark(rx+24,y,ok);fit(DARES[d].t,rx+44,y+1,18,rw-130,ok?'#fff2cf':'#cdb0a8','left',700);if(r.dares.includes(d)){at(rx+rw-28,y,.9,()=>MALLOW(g));txt('+1',rx+rw-46,y+1,17,'#fff2cf','right')}y+=30}}]);
  if(!us)blocks.push([72,y=>{plaque(rx,y,rw,72);const s=extra?'Another night, another hand. Nobody is counting.':S.lead==='folks'?'“Again?” says Mom. “We have all night. We are grown-ups.”':LEAD[S.lead].n+(S.lead==='fern'?' yawn':' yawns')+'. Next time they will be a little sleepier.';g.font='600 19px '+FONT;wrap(s,mx,y+(g.measureText(s).width>rw-28?24:37),19,rw-28,25,'#fff2cf')}]);
  if(r.find>=0&&(!B.offer||!sm)){const F=FINDS[r.find];blocks.push([62,y=>{plaque(rx,y,rw,62);fit('Under the bed: '+F[0].toLowerCase(),mx,y+21,18,rw-24,'#ffd488');fit(F[1],mx,y+44,16,rw-24,'#ffe9c8',0,600)}])}
  if(us&&r.room&&nightI<27&&!B.offer)blocks.push([42,y=>{plaque(rx,y,rw,42);fit('A new room: '+ROOMS[Math.floor(nightI/4)+1].n,mx,y+22,18,rw-24,'#ffd488')}]);
  const top=a.t+(sm?0:52),sum=blocks.reduce((s,b)=>s+b[0]+12,0);
  if(B.offer){const n=B.offer.length,g2=16,w=(rw-g2*(n-1))/n,hh=Math.min(330,end-top-sum);let y=top+Math.max(0,(end-top-sum-hh)/2);for(const b of blocks){b[1](y);y+=b[0]+12}B.offer.forEach((id,i)=>{const x=rx+i*(w+g2),bob=Math.sin(now*2.4+i*2)*2,tx=sm?76:104,pic=hh-tx;tile(x,y,w,hh,{edge:'#fff2cf'});at(x+w/2,y+pic*.9+bob,Math.min(2.8,pic/66,w/80),()=>thing(g,id,0,now));g.fillStyle='rgba(18,8,18,.9)';g.fill(rr(x+4,y+pic,w-8,tx-4,9));txt(TH[id].n,x+w/2,y+pic+(sm?14:20),sm?17:20,'#fff2cf');wrap(TH[id].say,x+w/2,y+pic+(sm?33:43),sm?13:15.5,w-20,sm?15:18,'#ffe0b0','center',600,3);btn(x,y,w,hh,TH[id].n,()=>{take(B,id);save();SND.patch();res.got=id;res.gt=now},{bare:1})});return}
  let y=top;const free=end-top-sum,hh=r.got?Math.min(230,free):0;y+=Math.max(0,(free-Math.max(0,hh))/2);for(const b of blocks){b[1](y);y+=b[0]+12}
  if(hh>56){const u=clamp((now-(r.gt||panel.t))/.5,0,1);glow(mx,y+hh*.5,hh*.7*pop(u),1);at(mx,y+hh*.88,Math.min(3,hh/72)*pop(u),()=>thing(g,r.got,0,now))}
  if(r.end){btn(rx,by,rw,64,'Who is at the door?',()=>{go('end');SND.win()},{main:1,z:23});return}
  btn(rx,by,rw,sm?48:64,us?(B.end&&B.night>27?'Any night':'Next night'):extra?'Another night':'Try again',()=>us?nextNight():began(nightI,extra),{main:1,z:23});foot({x:rx,w:rw,b:a.b})},
 bag(){const a=area(),h=a.b-a.t,sm=h<470;sheetOnly(TINT.home,.45);const per=PER,n=bagSize(B),cols=7,rows=Math.ceil(per/cols),gap=9,dw=Math.min(340,a.w*.34),gw=a.w-dw-24,w=(gw-gap*(cols-1))/cols,t0=a.t+52,th=(a.b-t0-gap*(rows-1))/rows,dx=a.x+gw+24;
  plaque(a.x,a.t+1,gw,40);txt('In your hand: '+B.bag.length+' of '+n,a.x+16,a.t+22,20,'#fff2cf','left');at(a.x+gw-62,a.t+22,1.1,()=>MALLOW(g));txt(B.mm+'',a.x+gw-42,a.t+23,21,'#fff2cf','left');
  THINGS.slice(pageN*per,pageN*per+per).forEach((id,i)=>{const x=a.x+(i%cols)*(w+gap),y=t0+Math.floor(i/cols)*(th+gap),own=id==='cushion'||B.own.includes(id),inn=id==='cushion'||B.bag.includes(id),zz=Math.min(1.5,(th-20)/68,w/72);tile(x,y,w,th,{lit:own,edge:pickd===id?'#ffffff':null});g.globalAlpha=own?1:.5;at(x+w/2,y+(own?th-27:th*.8),zz,()=>thing(g,id,0,1));g.globalAlpha=1;if(own){g.fillStyle='rgba(18,8,18,.86)';g.fill(rr(x+3,y+th-23,w-6,20,8));fit(TH[id].n,x+w/2,y+th-12.5,15,w-12,'#ffe9bd')}
   if(inn){g.fillStyle='#170b14';g.beginPath();g.arc(x+w-14,y+14,11,0,TAU);g.fill();g.strokeStyle='#ffe08a';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x+w-19,y+14);g.lineTo(x+w-15,y+18);g.lineTo(x+w-9,y+10);g.stroke()}if(B.up.includes(id)){g.fillStyle='#fff4ea';g.strokeStyle=INK;g.lineWidth=3;const q=star(x+15,y+15,9);g.stroke(q);g.fill(q)}
   btn(x,y,w,th,own?TH[id].n:'Not yet '+(pageN*per+i+1),()=>{pickd=id;SND.pick()},{bare:1})});
  const id=pickd,own=id&&(id==='cushion'||B.own.includes(id)),by=a.b-50,bh=sm?44:50,y1=a.b-bh*2-14,ih=y1-12-t0,ph=sm?0:Math.max(0,ih-172);
  if(ph>60){tile(dx,t0,dw,ph,{lit:own});g.globalAlpha=own?1:.5;if(id)at(dx+dw/2,t0+ph*.86,Math.min(3,ph/72),()=>thing(g,id,0,now));g.globalAlpha=1}
  const y=t0+(ph>60?ph+10:0),bx=y1-12-y;plaque(dx,y,dw,bx);
  if(own){const T=TH[id],up=B.up.includes(id),c=patchCost(id),pc=T.c-(up&&(id==='bolster'||id==='string'||id==='rod')?1:0),nm=T.n+' · '+(up&&id==='cushion'?'1–2':pc),fs=sm?14:17,lh=sm?17:21;txt(nm,dx+16,y+22,21,'#fff2cf','left');at(dx+28+(g.font='800 21px '+FONT,g.measureText(nm).width),y+22,.6,()=>feather(g,0));const k=wrap(T.say,dx+16,y+48,fs,dw-32,lh,'#ffe0b0','left',600,4);wrap(up?T.up:'Patch: '+T.up,dx+16,y+48+k*lh+6,fs,dw-32,lh,'#ffd488','left',600,3);
   const inn=B.bag.includes(id),half=(dw-10)/2;if(id!=='cushion')btn(dx,y1,half,bh,inn?'Take out':'Put in',()=>{if(toggle(B,id)){SND.land();save()}else{no=.4;SND.no();full=now}},{dim:!inn&&B.bag.length>=n,z:18});btn(id==='cushion'?dx:dx+half+10,y1,id==='cushion'?dw:half,bh,up?'Patched':'Patch',()=>{if(up)return;if(asked!==id&&B.mm>=c){asked=id;SND.pick();return}if(patch(B,id)){asked=null;SND.patch();save()}else{SND.no();no=.4}},{dim:up||B.mm<c,z:18,text:up?'Patched':asked===id?'Yes, sew it':'Patch: '+c})}
  else{txt('You don’t have this yet',dx+16,y+24,sm?16:19,'#fff2cf','left');wrap('Win a night and pick it over cocoa.',dx+16,y+52,16,dw-32,21,'#ffe0b0','left')}
  const pages=Math.ceil(THINGS.length/per);if(pages>1){btn(dx,a.b-bh,60,bh,pageN?'Page back':'Back',()=>{if(pageN){pageN--;SND.page()}else leave()},{text:'‹',z:26});if(pageN<pages-1)btn(dx+70,a.b-bh,dw-70,bh,'Next page',()=>{pageN++;SND.page()},{text:'›',z:26});else btn(dx+70,a.b-bh,dw-70,bh,'Done',leave,{main:1})}else btn(dx,a.b-bh,dw,bh,'Done',leave,{main:1})},
 map(){const a=area(),h=a.b-a.t,rm=ROOMS[pageN],open=B.night>=pageN*4,gap=16,w=(a.w-gap*3)/4,y=a.t+56,ch=a.b-60-14-y,sm=h<470,pw=Math.min(460,a.w-140);sheetOnly(TINT[rm.id],.4);plaque(W/2-pw/2,a.t+1,pw,44);fit(open?rm.n:'Not yet',W/2,a.t+24,24,pw-30,'#fff2cf');
  for(let i=0;i<4;i++){const n=pageN*4+i,[,ld]=NIGHTS[n],x=a.x+i*(w+gap),ok=n<=B.night&&n<28,had=B.dares[n]||[],tx=sm?70:112,pic=ch-tx;tile(x,y,w,ch,{lit:ok});g.save();g.beginPath();g.rect(x,y,w,pic);g.clip();g.globalAlpha=ok?1:.55;at(x+w/2,y+pic+4,Math.min(4,pic/72,w/62),()=>puppet(g,ld==='folks'?'mom':ld,1,{st:'sit'}));g.restore();g.fillStyle='rgba(18,8,18,.88)';g.fill(rr(x+5,y+pic,w-10,tx-5,9));
   fit((n+1)+'. '+(ok?LEAD[ld].n:'?'),x+18,y+pic+(sm?20:24),20,w-88,ok?'#fff2cf':'#cbb3b8','left');daresOf(n).forEach((d,k)=>tickMark(x+w-24-k*24,y+pic+(sm?20:24),had.includes(d)));if(ok){const left=daresOf(n).filter(d=>!had.includes(d));wrap(B.won.includes(n)?(left.length?DARES[left[0]].t:'All done'):'Not won yet',x+18,y+pic+(sm?42:54),sm?14:17,w-34,sm?16:22,'#ffd9a0','left',600,2)}
   if(ok)btn(x,y,w,ch,'Night '+(n+1),()=>{began(n);SND.page()},{bare:1})}
  const by=a.b-54;btn(a.x,by,w,52,'Room back',()=>{if(pageN){pageN--;SND.page()}},{text:'‹',z:28,dim:!pageN});btn(a.x+w+gap,by,w*2+gap,52,'Close',leave,{z:20});btn(a.x+a.w-w,by,w,52,'Next room',()=>{if(pageN<6){pageN++;SND.page()}},{text:'›',z:28,dim:pageN>5})},
 end(){const a=area(),h=a.b-a.t,t=now-panel.t,sm=h<470;sheetOnly(TINT.old,.34);const lh=sm?22:32,bh=sm?48:60,by=a.b-bh,py=by-14-lh*3-22,z=Math.min(2.6,a.w/330,(py-14-a.t)/206),y=py-14-30*z;glow(W/2,y-50*z,190*z,.9);
  const bw=Math.min(a.w,z*380),x0=W/2-bw/2,all=['norbert','lotte','fitz','tilda','bo','me','cora','dot','finn','barney'];all.forEach((k,i)=>{const x=x0+bw*(.07+i*.095),u=clamp(t*1.4-i*.12,0,1);at(x,y+lerp(70,13*z,ease(u))+(i%2?-7*z:0),z*.92,()=>puppet(g,k,i%2,{st:'sit',shut:t>4&&i%3!==1||t>9,nod:Math.sin(now*1.2+i)*.05+(t>9?.2:0)}),i>4)});
  at(W/2,y-2,z*1.5,()=>LOOTART[2](g,0));g.fillStyle=INK;g.fill(rr(x0-6,y,bw+12,30*z,8));for(let i=0;i<12;i++){g.fillStyle=GEL[i%2][i%3];g.fill(rr(x0+4+i*(bw-8)/12,y+7*z,(bw-8)/12-6,15*z,3))}
  at(W/2,y-88*z,z*1.05,()=>puppet(g,'gran',0,{st:'stand',arms:[.8,1.9]}));
  const L0=['Mom had Teddy when she was small. Dad had stolen him from her, twice.','But before that he was Grandma’s. It says so inside his ear.','“One bed,” she says. “All of you. And the cocoa stays up here.”'],pw=Math.min(a.w,820);g.globalAlpha=clamp(t-1,0,1);plaque(W/2-pw/2,py,pw,lh*3+22);L0.forEach((s,i)=>{g.globalAlpha=clamp(t-1.5-i*1.6,0,1);fit(s,W/2,py+11+lh*(i+.5),sm?17:22,pw-30,'#fff2cf','center',700)});g.globalAlpha=1;
  if(t>1)btn(W/2-pw/2,by,pw,bh,'Any night',()=>{B.night=28;B.seen.fin=1;save();nextNight()},{main:1,z:23})}
};

let asked=null,full=0;
const foot=a=>{const by=a.b-52,w=(a.w-10)/2;btn(a.x,by,w,48,'Your hand',()=>go('bag'));btn(a.x+w+10,by,w,48,'Nights',()=>go('map'));const c=THINGS.some(k=>(k==='cushion'||B.bag.includes(k))&&!B.up.includes(k)&&B.mm>=patchCost(k))||B.bag.length<bagSize(B)&&B.own.length>B.bag.length;if(c){g.fillStyle='#ff5a5f';g.strokeStyle='#170b14';g.lineWidth=3;g.beginPath();g.arc(a.x+w-9,by+5,7,0,TAU);g.stroke();g.fill()}};
// out of the hand or the list of nights, back to where they were opened
const leave=()=>{asked=null;SND.page();if(from==='truce'&&res&&S.over){panel={k:'truce',t:now-9}}else{const i=nightI,x=extra;began(x?0:i,x)}};
let from='';
const visit=k=>{from=panel?panel.k:'wait';go(k)};

/* ---------- the drawn hand that shows a move, once */
const showHint=()=>{let h=null;const f=S.sd[0].f,cs=cards(),hand=S.sd[0].hand,pt=(x,y)=>({x,y});const target=id=>{const T=TH[id];for(let r=0;r<S.R;r++){for(let c=0;c<S.N;c++)if(valid(S,0,id,r,c)){const full=S.cell[r].every(q=>q.on);if(T.aim==='row'&&!full&&r<S.R-1&&S.cell[r+1].every(q=>q.on))break;return T.aim==='gap'||T.aim==='soft'||T.aim==='pull'?pt(X(c),Y(r)+6-(T.aim==='soft'?20:0)):pt(X(S.first0?.6:1),Y(r)-Lw.rh*.36)}}return null};
 if(panel){if(panel.k==='truce'&&B.offer&&buttons.length&&idle>2.6){const b=buttons[0];h=pt(b.x+b.w/2,b.y+b.h*.45)}}
 else if(still)h=pt(W/2,Y(0)-Lw.rh*.3);else if(panel||S.over||S.par.st==='open')h=null;
 else if(waiting){if(idle>(S.first0?1.1:2.6)){const id=hand[sel];h=target(id)||target('cushion')}}
 else if(!B.seen.bed&&S.par.st==='up'&&S.par.p>5&&S.kids.some(k=>k.s===0&&k.st!=='bed'&&k.carry<0&&k.k!=='wilf')&&!S.sd[0].call)h=pt(Lw.x0+Lw.bw*.5,Y(0)-10);
 else if(idle>1.4){const nw=hand.findIndex((id,i)=>i>0&&id&&!B.seen['c'+id]&&f>=TH[id].c&&(target(id)||i===sel));
  if(!B.seen.feather&&S.fe.some(q=>q.y>.15&&q.y<.8)){const q=S.fe.find(q=>q.y>.15&&q.y<.8);h={...pt(FX(q),FY(q.y)),k:'f'}}
  else if(nw>0&&B.seen.home&&idle>1.8){h=sel===nw?target(hand[nw]):pt(cs[nw].x+cs[nw].w/2,cs[nw].y+cs[nw].h/2);if(h)h.k='c'+nw+(sel===nw)}
  else if(S.first0&&idle>3.5&&f>=2)h=target('cushion')||null}
 if(!h){hint=null;return}const same=hint&&(hint.k||'')===(h.k||'')&&(h.k==='f'||Math.hypot(hint.x-h.x,hint.y-h.y)<6);h.t0=same?hint.t0:now;hint=h};

/* ---------- touch */
let press=null;
const tap=(x,y)=>{idle=0;hint=null;if(waiting){waiting=false;for(const f of S.sd)f.f=Math.max(f.f,4)}
 if(S.over||S.par.st==='open')return;
 const cs=cards();if(y>Lw.hy-Lw.bar*.35){let b=null,bd=1e9;for(const c of cs)if(c.id){const d=Math.abs(x-c.x-c.w/2);if(d<bd){bd=d;b=c}}if(b&&bd<b.w*.75){sel=sel===b.i?(b.i?0:0):b.i;SND.pick()}return}
 let bi=-1,bd=34*Math.max(1,Lw.z*.9);S.fe.forEach((f,i)=>{const d=Math.hypot(FX(f)-x,FY(f.y)-y);if(d<bd){bd=d;bi=i}});if(bi>=0){grab(S,bi,0);return}
 const y0=Lw.rows[0]-Lw.rh*.9;if(y<y0)return;
 if(x<Lw.x0+Lw.bw+2){call(S,0);B.seen.bed=1;return}
 const r=clamp(Math.floor((y-y0)/Lw.rh),0,S.R-1),c=clamp(Math.round((x-Lw.x0-Lw.bw)/Lw.cw-.5),0,S.N-1),id=S.sd[0].hand[sel];
 if(play(S,0,sel,r,c)){B.seen['c'+id]=1;if(sel>0){dealt[sel]=now;sel=0}}else{SND.no();no=.35}};
const undo=()=>{if(press&&press.snap&&performance.now()-press.t<1500){const o=JSON.parse(press.snap);if(S.over&&!o.S.over)return;S=o.S;sel=o.sel;waiting=o.waiting;B.seen=o.seen;fx=[]}};
let swiped=-1e4;
// a slide sideways may also begin on a drawn button
keys.addEventListener('pointerdown',e=>{if(panel&&!e.button&&(e.isPrimary||!press))press={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),snap:null}});
const down=e=>{if(e.button)return;kcOn=0;wake();try{cv.setPointerCapture(e.pointerId)}catch(_){}if(press&&press.id!==e.pointerId&&!e.isPrimary)return;press={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),snap:null};if(panel)return;if(still){still=false;idle=0;press.woke=1;return}
 press.snap=JSON.stringify({S,sel,waiting,seen:B.seen});tap(e.clientX,e.clientY)};
const move=e=>{if(!press||e.pointerId!==press.id||press.off)return;const dx=e.clientX-press.x,dy=e.clientY-press.y;if(performance.now()-press.t<250&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx)){undo();press.off=1;swiped=performance.now()}
 else if(!press.off&&panel&&(panel.k==='bag'||panel.k==='map')&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5){press.off=1;swiped=performance.now();const n=pageN+(dx<0?1:-1),mx=panel.k==='map'?6:Math.ceil(THINGS.length/PER)-1;if(n>=0&&n<=mx){pageN=n;SND.page()}}};
const up=e=>{if(press&&e.pointerId===press.id)press=null};
const cancel=e=>{if(!press||e.pointerId!==press.id)return;if(!press.off)undo();press=null;if(!panel&&!waiting&&!S.over)still=true};
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);
const setMute=v=>{B.mute=v?1:0;save();if(!v)wake();else if(AC)AC.suspend();snd.setAttribute('aria-label',v?'Sound is off':'Sound is on')};
snd.addEventListener('click',()=>setMute(!B.mute));
let kc=[0,0],kcOn=0;
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='m'||k==='M'){setMute(!B.mute);return}if(panel){if(k==='Enter'&&!(document.activeElement&&document.activeElement.parentNode===keys)){const b=buttons.find(b=>/^(Next night|Try again|Another night|Any night|Who is at the door\?|Close|Done)$/.test(b.label));if(b)b.act()}if(k==='Escape'&&(panel.k==='bag'||panel.k==='map'))leave();return}
 wake();if(still){still=false;return}if(/^[1-4]$/.test(k)&&S.sd[0].hand[k-1]){sel=k-1;idle=0;SND.pick()}
 else if(/^[bBfF]$/.test(k)&&(S.over||S.par.st==='open'));
 else if(k==='b'||k==='B'){waiting=false;call(S,0)}else if(k==='f'||k==='F'){waiting=false;if(S.fe.length)grab(S,0,0)}
 else if(k==='ArrowDown'||k==='ArrowUp'){kcOn=1;kc[0]=clamp(kc[0]+(k==='ArrowDown'?1:-1),0,S.R-1);e.preventDefault()}else if(k==='ArrowLeft'||k==='ArrowRight'){kcOn=1;kc[1]=clamp(kc[1]+(k==='ArrowRight'?1:-1),0,S.N-1);e.preventDefault()}
 else if(k===' '||k==='Enter'){if(document.activeElement===snd||document.activeElement&&document.activeElement.parentNode===keys)return;e.preventDefault();if(e.repeat)return;kc[0]=Math.min(kc[0],S.R-1);const x=X(kc[1]),y=Y(kc[0])-8,keep=S.fe;S.fe=[];tap(x,y);S.fe=keep}});

/* real buttons lie over the drawn ones, for fingers, keys and screen readers */
const layKeys=()=>{const k=buttons.map(b=>[b.label,b.x|0,b.y|0,b.w|0,b.h|0].join()).join('|');if(k===keysKey)return;keysKey=k;const foc=document.activeElement&&document.activeElement.parentNode===keys?document.activeElement.textContent:'';while(keys.children.length>buttons.length)keys.lastChild.remove();buttons.forEach((b,i)=>{let e=keys.children[i];if(!e){e=document.createElement('button');e.addEventListener('click',()=>{const b=buttons[i];wake();if(b&&performance.now()-swiped>450){b.act();idle=0}});e.addEventListener('pointerdown',()=>{pressed=buttons[i]?buttons[i].label:''});for(const t of['pointerup','pointercancel','pointerleave'])e.addEventListener(t,()=>{pressed=''});keys.appendChild(e)}e.textContent=b.label;e.style.cssText=`left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;if(foc&&b.label===foc)e.focus()})};
const drawSound=()=>{const x=Lw.x0+Lw.sw-24*U,y=Lw.top+22*U;snd.style.cssText=`left:${x-22*U}px;top:${y-22*U}px;width:${44*U}px;height:${44*U}px`;big(x,y,()=>{g.fillStyle='rgba(16,8,18,.62)';g.beginPath();g.arc(x,y,20,0,TAU);g.fill();g.fillStyle=g.strokeStyle='#ffe2a8';g.fill(P(`M${x-10} ${y-4}H${x-5}L${x+1} ${y-9}V${y+9}L${x-5} ${y+4}H${x-10}Z`));g.lineWidth=2.4;g.lineCap='round';g.beginPath();if(B.mute){g.moveTo(x+5,y-5);g.lineTo(x+12,y+5);g.moveTo(x+12,y-5);g.lineTo(x+5,y+5)}else{g.arc(x+2,y,5,-.9,.9);g.moveTo(x+2+9*Math.cos(-.9),y+9*Math.sin(-.9));g.arc(x+2,y,9,-.9,.9)}g.stroke()})};
const draw=(dt=0)=>{buttons=[];g.setTransform(DPR,0,0,DPR,0,0);if(panel){roomy(CARD[panel.k]);if(B.offer&&panel.k==='truce')drawHint()}else{drawPlay(dt);if(kcOn)ghostly(X(Math.min(kc[1],S.N-1)),Y(Math.min(kc[0],S.R-1))+18*Lw.z,Lw.cw*.98,56*Lw.z,1);if(waiting&&!S.first0){const y=Lw.top,q=slots(),mid=(q.l(2)[0]+q.r(2)[0])/2;for(const[k,dx]of[['bag',-25],['map',25]]){const x=mid+dx*U,cy=y+22*U;big(x,cy,()=>{g.fillStyle='#ffc65e';g.strokeStyle='#170b14';g.lineWidth=3;g.beginPath();g.arc(x,cy,20,0,TAU);g.stroke();g.fill();if(k==='bag'){for(const a of[-.35,0,.35]){g.save();g.translate(x,cy+9);g.rotate(a);const p=rr(-5,-20,10,15,2.5);g.fillStyle='#170b14';g.strokeStyle='#ffc65e';g.lineWidth=1.6;g.fill(p);g.stroke(p);g.restore()}}else{g.fillStyle='#170b14';g.fill(P(`M${x-2} ${cy-11}A11 11 0 1 0 ${x+10} ${cy+5}A10 10 0 0 1 ${x-2} ${cy-11}Z`))}});btn(x-22*U,cy-22*U,44*U,44*U,k==='bag'?'Your hand':'Nights',()=>visit(k),{bare:1})}}}
 if(!panel||panel.k==='truce'&&0)drawSound();else drawSound();layKeys()};
const tick=dt=>{now+=dt;for(const e of fx)e.t+=dt;no=Math.max(0,no-dt);bump=Math.max(0,bump-dt*5);for(const s of[0,1])lead[s]=Math.max(0,lead[s]-dt);if(holdT>0&&(holdT-=dt)<=0)hold=-1;
 idle+=dt;if(panel)showHint();else{if(!still&&!waiting){let d=dt*speed*(slowmo>0?.35:1);slowmo=Math.max(0,slowmo-dt);acc+=d;let n=0;while(acc>=DT&&n++<8*speed){acc-=DT;step(S);if(S.ev.length)heard()}if(acc>DT*8)acc=0;
   const h=S.sd[0].hand.join();if(h!==lastHand)lastHand=h;if(S.over&&after>0&&(after-=dt)<=0){from='';panel={k:'truce',t:now}}}
  else if(waiting)for(const k of S.kids)k.a+=dt;
  showHint()}};
let acc=0;
const frame=t=>{raf=0;if(!alive)return;const dt=Math.min(.05,Math.max(0,(t-last)/1000));if(last&&t-last>30&&t-last<200){if(++slowN>70&&lowres>.55){lowres*=.8;slowN=0;layout()}}else slowN=Math.max(0,slowN-1);last=t;if(!only){tick(dt);draw(dt);music()}raf=requestAnimationFrame(frame)};
const pause=()=>{alive=false;save();if(raf)cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{if(alive&&raf)return;alive=true;last=0;if(AC&&!B.mute)AC.resume();if(!raf)raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!panel&&!waiting&&S&&!S.over)still=true;pause()}else resume()});
window.addEventListener('pagehide',save);window.addEventListener('resize',()=>{layout();if(panel&&panel.k==='bag')pageN=Math.min(pageN,Math.ceil(THINGS.length/PER)-1);if(!raf)draw()});window.addEventListener('blur',()=>{if(press){press=null}});
const mq=window.matchMedia('(prefers-reduced-motion: reduce)');calm=mq.matches;mq.addEventListener&&mq.addEventListener('change',()=>{calm=mq.matches});
if(B.offer){S=start(setup(B,Math.max(0,B.night-1)));S.over=1;S.win=0;S.sd[0].got=3;nightI=Math.max(0,B.night-1);res={win:true,dares:[],find:-1,mm:0};layout();panel={k:'truce',t:0}}else{nextNight();if(B.end&&!B.seen.fin)go('end')}
layout();raf=requestAnimationFrame(frame);


/* own.js */
// The War of the Top Bunk: what the feed needs to know (see shared/page.js).
let kept=null,round=0;
const SHOWN=['fitz','pillow','dot','blanket','bo','mabel'];
// a night that is already going well: the bridge is there and somebody is nearly across
const lively=()=>{began(0);S=start({room:'home',seed:11+round++*13,bag:SHOWN,up:[],foe:{lead:'tilda',bag:['fitz','dot','blanket'],up:[],sk:.12}});
 for(let c=0;c<S.N;c++){S.cell[0][c].on=1;S.cell[0][c].by=c<3?0:1}S.cell[1][1].on=1;S.brain[0]={sk:.92,like:{kid:1},save:0,mirror:0,t:.8};S.brain[1].t=3;S.sd[0].f=9;S.par.p=2;
 spawn(S,0,'fitz',0);S.kids[0].x=3.5;spawn(S,0,'dot',0);S.kids[1].x=1;spawn(S,1,'fitz',0);S.kids[2].x=5;
 // and somebody is on the way home with a slipper
 const k=spawn(S,0,'fitz',0);k.x=1.4;k.carry=0;fitRoom();lastHand=S.sd[0].hand.join();waiting=false};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // the same head that plays the other bed plays this one too, only wide awake
 show:{
  start(){kept={B,S,panel,nightI,extra,res,waiting,still,sel};B=fresh();B.mute=kept.B.mute;B.seen={bed:1,feather:1,home:1};round=0;lively()},
  step(){if(panel||S.over>1.2){lively();return}idle=0;hint=null;still=false;if(S.over){after=9;return}
   const a=S.sd[0].hand,was=lastHand.split(',');a.forEach((id,i)=>{if(was[i]!==id)dealt[i]=now});
   // they may have one thing. The next thief is tickled until they drop it
   if(S.sd[1].got)for(const k of S.kids)if(k.s&&k.carry>=0&&!k.dead)hurt(S,k,99)},
  end(){const k=kept;kept=null;B=k.B;hint=null;press=null;idle=0;
   if(B.plays||B.won.length||B.offer||S.over||panel){({S,panel,nightI,extra,res,waiting,still,sel}=k);fx=[];hold=-1;lead=[0,0];after=slowmo=0;dealt=S.sd[0].hand.map(()=>now-9);lastHand=S.sd[0].hand.join();fitRoom();return}
   // somebody new goes on in this very bed: nothing stolen yet, the first night's hand, and nobody coming for a while
   const n=start(setup(B,0));for(const s of[0,1])n.sd[s].f=Math.max(6,Math.floor(S.sd[s].f));S.sd=n.sd;S.brain=n.brain;S.first0=true;S.t=0;S.ng=14;S.first=-1;S.doors=S.late=0;S.par=n.par;S.fly=S.fly.filter(f=>!f.s);S.cats=[];S.hid=n.hid;S.lit=n.lit;S.ev.length=0;
   S.kids=S.kids.filter(q=>!q.s).sort((a,b)=>b.x-a.x).slice(0,2);for(const q of S.kids)if(q.carry>=0)q.carry=0;
   // the first thing they learn is to lay a cushion, so there has to be a gap for one
   const free=[1,0].find(r=>!S.kids.some(q=>q.r===r));if(S.cell.every(r=>r.every(c=>c.on)))drop(S,free??1,2,'gap');nightI=0;extra=false;sel=0;hold=-1;slowmo=0;dealt=S.sd[0].hand.map((_,i)=>now+i*.07);lastHand=S.sd[0].hand.join()}
 }
});

})();
