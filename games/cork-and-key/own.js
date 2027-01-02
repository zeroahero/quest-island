// Cork and Key: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>panel&&panel!=='Result'?90:0,
 tell:()=>`${Object.keys(m.beat).length} of ${RIV.length} rivals beaten, ${m.st.wins} duels won. ${scr==='duel'&&M?`In a duel with ${RI[M.o.rid].n} now, ${M.wins[0]} rounds to ${M.wins[1]}.`:'Between duels, at the shelves.'}`,
 // one good round against one rival after another. Whoever holds the gun for you thinks as the rivals do, only better
 show:{
  start(){this.kept=m;this.n=0;this.next()},
  next(){const [id,pop,trick,paint,hat]=[['pip','cork','hop','red','none'],['skittle','marble','hop','teal','cone'],['penny','ping','lid','mustard','bobble'],['quill','cork','hop','leaf','acorn'],['fold','dart','hop','plum','thimble'],['chicks','scatter','drum','sky','bow']][this.n++%6];
   m=fresh(R1()*1e9|0);Object.assign(m,{beat:{pip:1},paint,hat,act:[],kit:{...m.kit,pop,trick},seen:new Proxy({},{get:(o,k)=>k==='toJSON'?undefined:1})});go(RI[id]);BAN=null;M.pt=.25},
  step(){const d=M?.d,me=d?.toys[0];if(!d||scr!=='duel'||panel||M.ph==='done'||M.ph==='end'&&M.pt<.5){this.next();return}
   if(!me.b.p)me.b.p=ai(.84,{linger:0,dawdle:.1});if(d.over==null&&me.hp<34)me.hp=34},
  // back to the shelves, or to the very first duel, which waits for the first touch
  end(){m=this.kept;this.kept=null;$('toast').textContent='';BAN=null;if(m.end===1)finale();else if(m.beat.pip||m.st.duels>0)hub();else go(RI.pip)}
 }
});
