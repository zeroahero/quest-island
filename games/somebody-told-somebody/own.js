// Somebody Told Somebody: what the feed needs to know (see shared/page.js).
let kept=null,wait=0,turn=0,plan=0;
/* papers that look good while they are dug: one season after another */
const PAPERS=[4,16,9,14,7,27,10];
/* how often round is best with the mill as it is, and how many people hear of it then */
const best=()=>{let b=0,l=0;for(let L=0;L<=(S.E.loop?4:0);L++){let q=0;for(const k of S.E.kinds)q+=trace(S,L,k);q/=S.E.kinds.length;if(q>b*1.05){b=q;l=L}if(b>=S.T*1.3)break}return[b,l]};
const choice=i=>{let c=null,b=-1;for(const id of offers(S,i)){if(MACH[id].hold)continue;S.mill[i]={id,k:S.k,p:0};const q=best()[0]*(S.mill.some((m,j)=>m&&j!==i&&m.id===id)?.8:1);S.mill[i]=null;if(q>b){b=q;c=id}}return c||offers(S,i)[0]};
/* the switch, and wings for a tale that the next machine would burst */
const mind=quiet=>{const l=loopOf(S.E);for(const r of S.run){if(r.quiet||r.q<0)continue;const m=S.mill[r.to],d=m&&MACH[m.id];
 if(l&&r.to===l[1]&&r.q>.35&&S.sw!==(r.loops<plan&&r.t<S.T*2)){if(quiet)S.sw=!S.sw;else flip();return}
 if(d&&!r.wing&&!r.hush&&!m.soot&&r.q>.1&&r.at>=0&&(r.u[m.k]||0)<d.u+(m.p||0)&&(!d.ok||d.ok(r,S,m))&&r.h+d.h>r.lim){if(quiet)wing(S,r);else act2({t:'gossip',r});return}}};
const empty=()=>S.open.map((o,i)=>o&&!S.mill[i]?i:-1).filter(i=>i>=0);
/* a new paper, with the mill already turning and a story about to be printed */
const dig=()=>{const n=PAPERS[turn++%PAPERS.length];B.ed=n;B.done={};for(let i=0;i<n+9&&i<31;i++)B.done[i]=1;start('ed',n,null);BAN=null;intro=0;S.quiet=true;
 for(let i=0;i<2;i++)S.open[S.open.indexOf(false)]=true;
 for(let t=0;t<2400;t++){const e=empty();if(e.length>1){put(S,e[0],choice(e[0]));plan=best()[1]}mind(true);step(S,1/60);S.ev.length=0;if(S.cols.length||t>600&&S.run.some(r=>r.to>=S.mill.length-1&&r.t>=S.T))break}
 wait=.9;birdIn=5};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps, and sideways on one switch: a flick anywhere changes games at any moment
 rest:()=>view?48:0,
 tell:told,
 // a drawn hand puts the machines in, the switch is worked for each tale, birds are caught, and then comes the next paper
 show:{
  start(){kept={B,S,mode,N,END,intro};END=null;B={...structuredClone(B),done:{},dare:{1:1,2:1,4:1,5:1,8:1},who:{},did:{},keep:null,cur:null,park:{},fin:0,cell:0,seen:{put:1,sw:1,swap:1,wing:1},mk:{},won:{},first:{},top:{},kin:{},signs:[],birds:0,flew:0,old:-1};
   for(const k of ['mill','wheel','loon','fount'])if(LAND[k])B.won[k]=1;IDS.forEach((id,i)=>B.mk[id]=[0,4,12][i%3]);dig()},
  step(){frozen=false;if(view)shut();if(!S||S.over>3){dig();return}if(S.over)return;wait-=.05;mind();
   if(BIRD&&BIRD.t>1.2&&BIRD.x>W*.3&&BIRD.x<W*.7)act2({t:'bird'});
   if(wait>0)return;
   if(choose>=0){const id=choice(choose),q=cards().list.find(c=>c.id===id);if(!hand&&q){idle=.1;hand={t:0,x:()=>q.x+q.w/2,y:()=>q.y+q.h*.45};wait=.85;return}act2({t:'card',id});choose=-1;hand=null;plan=best()[1];wait=1.6;return}
   const i=empty()[0];if(i===undefined)return;if(!hand){idle=.1;hand={t:0,x:()=>G.P[i].x,y:()=>G.P[i].y-G.rh*.38};wait=.85;return}hand=null;tapPlace(i);wait=.5},
  // the real mill, just as it was. Somebody new has the first paper in front of them, with nothing in it yet
  end(){TO.forEach(clearTimeout);TO=[];view=null;$('over').classList.remove('on');down=null;frozen=false;idle=0;({B,S,mode,N,END}=kept);after();intro=kept.intro;kept=null}
 }
});
