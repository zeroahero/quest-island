// Wrong Side of the Light: what the feed needs to know (see shared/page.js).
let kept=null,town=false,going=null,goOn=0;
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps and slides sideways only: a flick anywhere changes games at any moment
 rest:()=>calm||mode==='card'&&cardT>4?48:0,
 tell:told,
 // it mends one window after another: puts panes in, turns them, finds the cut that is needed, and lets the sun in
 show:{
  start(){kept=B;town=mode==='town';B=fresh();B.mute=kept.mute;B.seed=kept.seed;going=this.mend();goOn=0},
  // it waits by the game's own clock, so it stops when the game does. Nothing buzzes meanwhile
  step(){idle=0;try{navigator.vibrate=()=>false}catch(e){}try{for(const[id,f]of[...flying])if(f.t>.75){flying.delete(id);landed(f)}if(clock>=goOn)goOn=clock+going.next().value}finally{delete navigator.vibrate}},
  *mend(){const list=[[0,0],[0,2],[2,0],[0,4],[7,1],[1,5],[0,5],[2,4],[4,4],[0,6],[5,1],[0,7]],wait=function*(ok){while(!ok())yield .05};
   for(let n=0;;n++){const[h,i]=list[n%list.length];enter(h,i,{quiet:1,anew:1});const g0=G,same=()=>G===g0&&mode==='play'&&!G.won,q=G.q.map(t=>placed(G.W,t)),todo=(stepsNow?stepsNow.steps:[]).slice(),like=(p,s)=>p.s===s.s&&!!p.crack===s.crack&&p.c.join()===s.c.join();
    /* how a pane has to be turned to fill this place, or -1 */const fit=(p,a)=>p.s!==a.s?-1:[p.ang>>1,0,1,2,3].findIndex((r,j)=>(j||!(p.ang&1))&&turned(p.c,r&3,G.W.back).join()===settle(a.c).join()),open=()=>q.filter(a=>placeToShow(G,[a]));
    /* the first window is half done already, so the sun comes in soon */if(!n)for(const a of q.slice(0,-2)){const p=spares(G).find(p=>fit(p,a)>=0),[x,y]=midOf(a.c),b=p&&placeFor(G,p,x,y,2);if(b){p.at=b;panesC=null}}layBench(true);
    yield n?.5:.3;
    while(same()){const s=todo[0],c=s&&spares(G).find(p=>like(p,s));
     if(c){choose(c);yield .45;for(let k=0;k<8&&(c.ang&3)!==s.d;k++){doTurn(c);yield .3}
      const L=linesOf(c),to=L.findIndex(l=>l.k===s.k);todo.shift();if(to<0)continue;let j=to>L.length/2?0:L.length-1;for(;;){if(!same())break;line={p:c,i:j,L};SND.tick();if(j===to)break;yield .16;j+=Math.sign(to-j)}yield .5;if(!same())break;doCut();if(foundA)foundA.t=.05;yield .6;continue}
     /* whatever fits somewhere. A pane that is still to be cut stays where it is */let hit=null;for(const p of(sel?[sel]:[]).concat(spares(G))){if(todo.some(s=>like(p,s)))continue;for(const a of open()){const f=fit(p,a);if(f>=0&&(!hit||f<hit.f))hit={p,a,f}}if(hit&&p===sel)break}
     if(!hit){if(flying.size){yield .1;continue}break}
     const{p,a}=hit,[x,y]=midOf(a.c);if(sel!==p){choose(p);yield .4}const r=[p.ang>>1,0,1,2,3][fit(p,a)]&3;for(let k=0;k<8&&p.ang!==r*2;k++){doTurn(p);yield .24}
     if(!same())break;if(!tryPut(p,x,y,.9)&&!tryPut(p,x,y,2))break;yield .42}
    yield*wait(()=>G!==g0||mode!=='play'||!G.won||wonT>2.5);yield .05}},
  // somebody new goes on with the first window, or one of the same house, with nothing cut yet. Anybody else is back where they were
  end(){const k=kept,now_=k.now,nobody=!now_&&!k.rose.length&&!k.mine.length&&!k.lit.flat().some(v=>v!==null),here=home===0&&mode==='play'&&G&&!G.won&&!G.extra&&!flying.size;B=k;kept=going=null;P=hint=ghost=lampA=foundA=null;sel=line=spot=null;turnedOne=false;hintA=idle=shut=shake=0;thumbs.clear();townC=null;
   if(nobody){if(here&&!G.cuts){B.at=[0,cur];G.back=[];room=panesC=null;layBench();cardButtons()}else enter(0,here?cur:0,{quiet:1,anew:1});return}
   let[h,i]=B.at;if(town||h>7&&B.rose.length>7){enter(7,0,{quiet:1});showDone();mode='town';townT=9;cardButtons();return}
   if(h<8&&!openTo(h))h=i=0;if(h>7&&!canRose(B.rose.length)){h=Math.min(B.rose.length,7);i=0}const again=h<8&&B.lit[h][i]!==null&&!(now_&&now_.h===h&&now_.i===i);enter(h,i,{quiet:1});if(again)showDone()}
 }
});
