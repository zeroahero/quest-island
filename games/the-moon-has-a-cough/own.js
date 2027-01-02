// The Moon Has a Cough: what the feed needs to know (see shared/page.js).
let kept=null,going=null,goOn=0;
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps, holds and slides sideways only: a flick up or down changes games at any moment
 rest:()=>busy()?0:48,
 tell:told,
 // it goes from patient to patient: listens, feels and knocks along the row, then gives what helps
 show:{
  start(){kept=B;B=fresh();B.mute=kept.mute;B.seed=kept.seed;going=this.rounds();goOn=0},
  // it waits by the game's own clock, so it stops when the game does
  step(){idle=0;doneAt=Math.min(doneAt,1.45);if(now>=goOn)goOn=now+going.next().value},
  *rounds(){const list=[0,7,2,11,20,6,15,25,3,12,21,30],X=p=>L.pl[p].x,ev=(x,y)=>({pointerId:-1,clientX:x*Z,clientY:y*Z}),
    /* a finger comes down on one of them */touch=p=>{const x=X(p),y=L.pl[p].y-L.pl[p].top*.4;sel=p;dwell=hearT=0;press={id:-1,x,y,sx:x,sy:y,t:0,moved:0,b:null,snap:null,p,slid:0}},lift=()=>{if(press)up(ev(press.x,press.y))};
   for(let n=0;;n++){const i=list[n%list.length];B.cur=null;S=null;visitNow(call(B,i));const s=S,C=S.C,on=()=>S===s&&scr==='case'&&!done,row=[...Array(C.n).keys()];yield .35;
    /* the first pond: whoever sings has a frog */
    if(S.first){const a=S.left[0].p,order=row.filter(p=>p>=a).concat(row.filter(p=>p<a).reverse());for(const p of order){if(!on())break;if(!press)touch(p);else yield*slide(p);yield .55;const sick=S.left.some(q=>q.p===p);if(sick||p===order[order.length-1]){press.moved=99;lift();yield .15;if(sick&&on()){touch(p);yield .1;lift();yield .5}}}}
    else{touch(0);yield .55;for(const p of row.slice(1)){if(!on())break;yield*slide(p);yield .5}if(press)press.moved=99;lift();yield .2;
     if(C.ch[1])for(const p of row.slice().reverse()){if(!on())break;touch(p);yield .07;lift();yield .33}
     if(C.turn&&on()){night();yield .9}
     for(const q of[...C.ill,...(C.imp>=0?[{p:C.imp,id:'hello'}]:[])]){if(!on())break;const c=C.bag.indexOf(q.id);if(c<0)continue;if(held!==c)pickCard(c);yield .65;
      for(let k=0;k<14&&on()&&held===c;k++){touch(q.p);press.give=1;if(!T||T.p!==q.p)START(q.p,q.id);if(T.g==='tap'){dab();yield .12;press=null;yield .14}
       else if(T.g==='hold'){yield 1.15;press=null;yield .25}else{const x=X(q.p);for(let j=1;j<16&&T&&T.pr<1&&press;j++){move(ev(x+Math.sin(j*.9)*36,press.y));yield .06}yield .3;press=null;yield .2}}
      yield .7}}
    press=null;
    /* what came out runs about: three taps, and it is caught. Then a moment to see them all well. The card stays away */
    for(let t=0;t<99&&S===s&&done&&chase;t++){if(chase.t>.35&&!chase.out)chaseTap();yield .5}yield done?2.4:.1;
    yield .05}
   function*slide(p){const a=press.x,b=X(p),m=Math.max(3,Math.round(Math.abs(b-a)/28));for(let k=1;k<=m&&press;k++){move(ev(a+(b-a)*k/m,press.y));yield .04}}},
  // somebody new goes on at the first pond. Anybody else is back where they were
  end(){const k=kept,nobody=!k.cur&&!k.cures&&!Object.keys(k.won).length,here=scr==='case'&&S&&S.first&&!done&&L;B=k;kept=going=null;press=T=null;idle=shake=0;poor='';
   if(nobody&&here){held=-1;return}
   S=L=null;if(B.cur)try{visitNow(B.cur);return}catch(e){B.cur=S=L=null}
   if(!B.won[0])visitNow(call(B,0));else toMap()}
 }
});
