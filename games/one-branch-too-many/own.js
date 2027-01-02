// One Branch Too Many: what the feed needs to know (see shared/page.js).
let kept=null,mornings=[],made=[],growingUp=null,does=null,stepped=-1e9;
/* the mornings it shows, [place, number]: the first by hand, the others grown while it plays */
const SHOW=[[0,0],[2,1],[1,1],[3,1],[5,1],[0,2],[4,1],[6,1],[2,2],[3,3]];
/* the phone doesn't buzz while nobody is playing */
if(navigator.vibrate)try{const buzzing=navigator.vibrate.bind(navigator);navigator.vibrate=n=>performance.now()-stepped<200||buzzing(n)}catch(e){}
const showBook=(pl,n)=>{const b=freshBook();b.mute=kept.mute;b.days[pl]=n;if(pl)b.days[0]=Math.max(b.days[0],2);b.seen={cut:9,snap:9,bend:9,shake:9,graft:9};return b};
/* one more morning in small pieces, so that the picture never stops for it */
const showGrow=ms=>{if(made.length>=SHOW.length)return;const t=performance.now();if(!growingUp){const[pl,n]=SHOW[made.length],b=showBook(pl,n);growingUp={b,g:morningG(b,pl)}}
 while(performance.now()-t<ms){const r=growingUp.g.next();if(r.done){made.push({b:growingUp.b,m:JSON.stringify(r.value)});growingUp=null;return}}};
const showDay=()=>{if(!mornings.length)mornings=made.slice();const d=mornings.shift();B=d.b;B.days=B.days.slice();B.cur=null;P=null;rub(0);does=null;after=[];start(JSON.parse(d.m),1)};
/* nothing it knows pleases everybody here: the cut that helps most */
const showBest=()=>{let best=null,v=-1;for(const m of moves(M.T,M.pl)){const T=copy(M.T);act(T,m,M.pl);const r=rate(stand(M,T));if(r>v){v=r;best=m}}return best};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>0,
 tell:told,
 // a gardener who knows: looks where the branch would come down, saws, lets go in the gold, ties a shoot, and on to the next morning
 show:{
  start(){kept=B;made=[];mornings=[];growingUp=null;while(!made.length)showGrow(50);showDay()},
  step(){stepped=performance.now();idle=0;hint=null;
   /* all those still to come, a little at a time, and sooner while nothing else is going on */if(made.length<SHOW.length){const had=made.length;showGrow(P?4:8);if(made.length>had)mornings.push(made[had])}
   if(mode!=='day'||!M||panel){showDay();return}
   if(doneT>=0){const long=M.cast.some(c=>c.w==='firm')&&M.kind!=='last'?4.9:M.kind==='fest'?3.1:1.5;if(doneT>long){if(mornings.length||made.length>=SHOW.length)showDay();else doneT=long-.2}return}
   if(growing){does=null;return}
   if(!does){if(!SOL&&(solG||!solKey))return;const m=SOL&&SOL[0]||M.cuts<M.par+2&&showBest();if(!m){finish(0);return}does={m,t:clock}}
   const m=does.m,b=find(M.T,m[0]),t=clock-does.t;if(!b){does=null;return}
   if(b.dead){if(t>.5){does=null;doCut(b,0,true)}return}
   if(m[1]==='shake'){if(t>.4){does=null;shakeOff(b)}return}
   if(m[1]==='bend'){if(t<.45)return;if(!does.p){does.p=P={id:-2,x:0,y:0,t:now(),at:clock,b,b0:b.b,bend:1};does.b=clock}if(P!==does.p){does=null;return}const u=smooth((clock-does.b)/.8);b.b=mix(P.b0,m[2],u);if(clock-does.b>1){b.b=P.b0;P=null;does=null;keepStep();b.b=m[2];b.rb=m[2]?1:0;GH=null;idle=0;save()}return}
   /* first it shows what would fall and what would grow, then it saws */
   if(!does.p){look={b,ci:m[2],t:0};if(t>.8){if(b.nci!==m[2]){b.nk=0;b.nci=m[2]}does.p=P={id:-2,x:0,y:0,t:now(),at:clock,b,ci:m[2],b0:b.b,nk0:b.nk};look=null}return}
   if(P!==does.p){does=null;return}if(b.nk>=goldAt(B)+.04){P=null;does=null;rub(0);doCut(b,m[2],true)}},
  // the real book comes back, and the tree stands as it does when the game opens
  end(){B=kept;kept=null;P=null;rub(0);does=null;made=[];mornings=[];growingUp=null;READY=[];GEN=[];TH=[];TAKE=null;after=[];res=null;MB=null;hint=null;hintA=0;falls=[];bits=[];rings=[];speech=null;gale=0;shine=0;doneT=-1;tray=0;armed=-1;panel='';cardEl.hidden=true;
   if(B.cur)start(B.cur,1);else if(total(B)===0)start(morning(B,0),1);else if(B.end&&!B.saw){M=null;mode='end';endT=0}else if(B.end&&!B.mine){M=null;seedCard()}else toMap()}
 }
});
