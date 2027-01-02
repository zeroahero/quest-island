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
