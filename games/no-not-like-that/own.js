// No, Not Like That: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,round_=0,rest_=0;
const ROUNDS=[['h3',5],['k3',5],['l3',5],['d2',6],['h5',5],['k1',5],['a2',6],['r1',6],['h4',5],['d1',6],['r3',6],['l4',6]];
const lesson=()=>{const[id,n]=ROUNDS[round_++%ROUNDS.length];rest_=0;start({...byId(id),n})};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They are teaching ${M.house?'Sterling, a silver butler, in another house':'Tiffin, a tin butler'}, in ${ROOMS[V.room].n}. ${M.shown} examples shown so far, ${spoons(M)} spoons, ${M.jar} biscuits in the jar.`+(M.best?` When he teaches them instead, their best is ${M.best} right.`:''),
 // somebody hands him things and shows him where they go, mostly those he would get wrong. Then the bell, and he does a short row alone. Every row is in another room
 show:{
  start(){kept=M;M=fresh((Math.random()*4294967295)>>>0);M.parts=PARTS.map(p=>p.id);M.tut=127;M.wear={hat:'party'};shutCard();round_=0;size();lesson()},
  step(){asleep=false;V.hint=0;if(card)shutCard();if(!s||V.fit||V.end){lesson();return}const c=s.cur;
   if(s.ph==='done'){later.length=0;V.drag=0;if(++rest_>28)lesson();return}if(s.ph!=='teach'){V.drag=0;return}
   if(!c){V.drag=0;if(++rest_<5)return;rest_=0;if(s.used>=4||s.pips<=0){ring(s);return}const w=q=>q?feel(s.M,s.L,xOf(s,q))*(place(s.L,q)?1:-1):99;give(s,[0,1,2].sort((a,b)=>w(s.hand[a])-w(s.hand[b]))[0]);return}
   if(c.go){V.drag=0;return}const d=place(s.L,c)?1:-1,p=clamp((c.t-.3)/.45,0,1);V.drag=d*100*p*p*(3-2*p);if(p>=1){V.drag=0;teach(s,d>0?1:0)}},
  // his lessons only make sense from the first one, so somebody new begins there. Anybody else is back at the next one
  end(){M=kept;kept=null;V.drag=0;asleep=false;shutCard();size();const n=nextUp(M);if(n)start(n);else if(M.house){newHouse();start(nextUp(M))}else{start(LE[1]);house()}}
 }
});
