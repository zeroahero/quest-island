// The Odd Sock Cup: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>panel?100:0,
 tell:told,
 // a match is on: it runs under the sock, taps in time and aims where nobody stands. After two points, the next garden
 show:{
  start(){kept=D;D=fresh();D.mute=mute;D.at=1;D.year=2;for(const k of ['sp','hit','leap','low','run','toss','aim'])D.teach[k]=9;FOES.forEach((f,i)=>{D.spot[i]=3});if(tale)tale=null;panel='';$('sheet').classList.remove('on');$('paper').innerHTML='';$('story').classList.remove('on');turnN=0;nextUp()},
  step(){if(scene!=='match'||panel||M.phase==='over')return nextUp();
   if(M.phase==='ready'&&M.S[0].score+M.S[1].score>1)return nextUp();
   if(hintT>0)hint('');keys.l=keys.r=0;const me=M.me;if(M.phase==='ready'){if(M.serve===0&&M.pt>.3)inp.press=1;return}
   if(M.phase==='toss'){if(M.serve===0&&!M.tapped&&M.pt>.37)inp.press=1;return}
   if(M.phase!=='rally')return;if(M.S[0].pluck>=PLUCK&&!M.S[0].arm)inp.sp=1;
   if(me.st==='leap'||M.held)inp.aim=gapOf(M,1);const o=option(M);if(!o)return;const d=o.x-me.x;
   if(!o.near&&M.who===me&&Math.abs(d)>16)keys[d>0?'r':'l']=1;if(o.e>-.03&&o.e<.2&&(o.near||o.e>-.01)){inp.press=1;inp.aim='mid'}},
  // somebody new serves for the first time. Anybody else is back where they were
  end(){D=kept;kept=null;keys.l=keys.r=0;inp.press=inp.sp=0;inp.aim=null;shake=punch=freeze=slow=flash=cheer=swingV=acc=0;rings=[];home();
   if(D.fin&&!D.seen.end1)story(1);else if(D.fin2&&!D.seen.end2)story(2);else if(D.star&&D.star.length)pStar();else if(!D.at&&D.year===1&&!D.st.play)begin()}
 }
});
let kept=null,turnN=0;
const TURNS=[['toad','hedgehog',3],['bee','mole',12],['squirrel','spider',18],['robin','roly',7],['moth','snail',15],['hedgehog','ladybug',10]];
function nextUp(){const[me,mate,i]=TURNS[turnN++%TURNS.length];D.me=me;D.mate=mate;D.sock=SOCKS[turnN*5%SOCKS.length].id;pick={i,D:.36,to:99,year:1};home();pick=null;scene='match';M.S[0].pluck=60;$('card').classList.add('gone');$('tabs').classList.add('gone');hud(true)}
