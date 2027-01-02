// Please Do Not Fold: what the feed needs to know (see shared/page.js).
let kept=null,showN=0,showAt=0,showDo=null;
// the tables it shows, and two piles that go well together
const SHOW=[0,13,6,21,9,16],PILES=['r1 r1 r2 r2 r3 r8 r8 r4 b1 b1 b2 b2 b3 b4 k2 k3 k5 r9','g1 g1 g2 g2 g4 g3 g3 g7 y1 y1 y3 y4 y4 y2 y8 k3 k2 g9'].map(s=>s.split(' '));
// a table in the middle of things: a few turns are played beforehand, until both sides have animals
const showTable=()=>{const n=SHOW[showN%SHOW.length],deck=PILES[showN++%2];let D;for(let t=0;t<30;t++){D=setup(n,{seed:Math.random()*1e9|0,deck,perks:[],losses:0,free:true});D.noise=Math.max(D.noise,4);
  for(let i=0;i<120&&!D.over&&!(D.turn>3&&D.who===0);i++)act(D,think(D,D.who?D.noise:0));if(!D.over&&D.s[0].f.length>1&&D.s[1].f.length&&D.s[0].life>9&&D.s[1].life>D.s[1].max*.6)break}
 openDuel(D,true);moodT=0;say2(FOES[n][7]);showDo=null;showAt=now+500};
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute,
 still:()=>true, // taps only: a flick anywhere changes games at any moment
 rest:()=>0,
 tell:story,
 // it lifts a card, lets it fold, and sends the animals that lean forward
 show:{
  start(){kept={G,S,over};G=fresh();showN=0;showTable()},
  step(){idle=now;if(scr!=='duel'||!S||over&&now>until-600)return showTable();if(over||!mine()||now<until||now<showAt)return;
   if(showDo){const[k,a,t]=showDo;showDo=null;showAt=now+350;if(k==='play')playHeld(a,t);else if(k==='bin')binHeld();else strike(a,t);if(mine()&&held<0&&!sel)return;held=-1;sel=0;return}
   const m=think(S,0);if(m[0]==='end'){giveTurn();return}showDo=m;showAt=now+520;if(m[0]==='hit'){held=-1;sel=m[1];peek={u:m[1]}}else lift(m[1])},
  // somebody new sits down at the first table, with everything at the start. Anybody else is back at theirs
  end(){const k=kept,first=k.S&&!k.G.won.length&&k.S.turn===1&&!k.S.uid;kept=showDo=null;press=null;G=k.G;talkT=moodT=0;lunge=null;if(k.S&&!k.over)openDuel(k.S,!first);else leave()}
 }
});
