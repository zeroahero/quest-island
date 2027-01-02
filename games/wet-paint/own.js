// Wet Paint, Good Morning: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment: nothing in this game goes up or down.
let kept=null,plan=null;
// a clean table, and the job that D says comes next
const clear=()=>{letGo();panel('');visit=null;q=null;pic=null;evening=null;worst=null;plan=null;state='job';fly=[];bits=[];potHop={};shake=0;marksOn=0;firstFrame=true;bake()};
// night n, with the first jobs painted already in the colors they were ordered in
const night=(n,j)=>{clear();D=fresh();D.mute=mute;D.n=n;const N0=nightAt(n),art=D.art[N0.id]={};
 N0.jobs.slice(0,j).forEach((o,i)=>{if(o.mix)art[o.id]=[{l:labOf(mixLin(vec(o.mix))),s:[],u:0,b:0,e:i*7919+5,n:100,g:0,k:''}]});D.j=j;start()};
// which drops to let fall: what was ordered, now and then with one too many. A free job gets two colors that somebody likes
const order=()=>{const o=[],put=(p,n)=>{while(n-->0)o.push(p)};
 if(q.j.free){const a=q.pots.slice().sort(()=>rnd()-.5);put(a[0],3);put(a[1],1+(rnd()*2|0));return o}
 if(!q.parts[part]){let best=null;for(const a of q.pots)for(const b of q.pots)for(let m=0;m<4;m++)for(let n=0;n<3;n++){const c=bowl.c.slice();c[a]+=m;c[b]+=n;const s=judge(q,part,{...bowl,c,t:bowl.t+m+n,u:0},first).n-(m+n)*.3;if(!best||s>best.s)best={s,a,b,m,n}}put(best.a,best.m);put(best.b,best.n);return o}
 const want=q.parts[part].c;want.forEach((n,p)=>put(p,n-Math.round(bowl.c[p])));
 if(!q.few&&!q.rival&&!q.j.low&&!q.j.glit&&rnd()<.35){const p=o[rnd()*o.length|0],c=want.slice();c[p]++;const n=score(far(labBowl({c},q.j.tw==='dry'),q.parts[part].lab));if(n>=86)o.push(p)}
 return o};
const mixer=()=>{
 if(!plan||plan.q!==q||plan.part!==part){if(part&&q.parts[part]&&bowl.t)rinse();plan={q,part,at:clock+.35,side:1,o:order()}}
 if(clock<plan.at)return;
 if(plan.o.length){dropIn(plan.o.shift(),1);plan.at=clock+(plan.o.length?.34:.45);return}
 if(fly.length)return;
 if(bowl.u>.03){if(Math.abs(stick.tx||0)>.6)plan.side=-Math.sign(stick.tx);stirBy(plan.side*G.R*.34);plan.set=0;return}
 if(q.j.glit&&bowl.g<q.j.glit){dropIn(PI.glit,1);plan.at=clock+.5;return}
 if(!plan.set){plan.set=1;plan.at=clock+.4;return}
 serve()};
// the two round buttons are not there until somebody plays
const knobs=v=>{for(const i of['snd','book'])$(i).style.opacity=v};
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,rest:()=>panelOn?100:0,tell:told,
 // it mixes what was ordered, stirs it, paints it, and takes the next job. After the seventh night it begins again: the last morning is not given away
 show:{
  start(){kept=D;knobs(0);night(0,2);dropIn(PI.sun,3,0)},
  step(){if(panelOn||visit||state==='wall'||state==='look'){night(0,2);return}
   if(state==='job')mixer();
   else if(state==='show'){if(stT>2.4)tap({k:'on'})}
   else if(state==='tin'){if(stT>(res.open?res.open+1.8:.9))tap({k:'on'})}
   else if(state==='eve'&&evening.end&&evening.t>2){if(D.n<7)nextNight();else night(0,2)}},
  // somebody new begins with the strawberry on clean paper. Anybody else is back at their own bowl
  end(){D=kept;kept=null;knobs('');clear();start()}
 }
});
