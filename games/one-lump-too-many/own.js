// One Lump Too Many: what the feed needs to know (see shared/page.js).
let kept=null,foes=[],plan=null;
// another guest sits down, and the cup is already nearly full
const serve=id=>{if(!foes.length)foes=GUESTS.filter(x=>x.h<7).map(x=>x.id).sort(()=>Math.random()-.5);id=id||foes.pop();
 const all=Object.keys(THINGS).filter(k=>k!=='tea').sort(()=>Math.random()-.5),cups=Object.keys(CUPS).filter(k=>k!=='egg');D.pot=Math.floor(Math.random()*9);
 const o=duel({foe:id,tray:id==='damson'?[]:all.slice(0,3),cup:cups[Math.floor(Math.random()*cups.length)],tough:-1.5},(Math.random()*2**31)|0);o.v=o.B-27-(o.env.sway||0);plan=null;start(o);react(room(s))};
Page.own({
 save,button:'#snd',muted:()=>mute,still:()=>true,back:()=>{held=true},tell:told,
 // it pours until there is no room at all, and the guest has to say sorry. Now and then something else goes in first
 show:{
  start(){const c=$('card');kept={D,s,card:c.hidden?null:[...c.childNodes]};D=fresh();D.seed=1;D.seen={hold:1,slide:1,manner:1};gest=null;serve('damson')},
  step(){held=frozen=false;if(mode!=='duel'||!s||panel||!$('card').hidden||s.ph==='over'||s.over&&s.t>2.2){if(mode!=='duel'||panel)shut();mode='duel';serve();return}
   if(s.turn!==0)return;const r=room(s),h=s.hand;
   if(s.ph==='pour'&&h&&h.on){if(THINGS[h.k].flow?Math.abs(h.amt)>=h.max-.01:h.t>.5)release(s);return}
   if(s.ph!=='ready'){plan=null;return}
   if(r<minOf(s,'tea')+4){s.v-=.7;return}/* a quiet sip first: nobody is sorry on our side of the table */
   if(!plan){const has=k=>s.tray.findIndex(t=>t.k===k&&t.n>0),low=['straw','biscuit','leaf','drop','pepper'].find(k=>has(k)>0),odd=s.tray.filter((t,i)=>i&&t.n>0&&t.k!=='straw'&&t.k!=='biscuit'&&t.k!=='pepper'&&r>(THINGS[t.k].add||8)+(THINGS[t.k].wave||0)+6)[0],k=r<minOf(s,'tea')+1.5&&low?low:odd&&r>16&&Math.random()<.45?odd.k:'tea';
    plan={k,at:.55+Math.random()*.35,amt:k!=='tea'?Math.min(THINGS[k].max||0,k==='straw'?15:k==='drop'?2:Math.max(4,Math.min(12,r-9))):r<=JUG+4.2?r-4.2:Math.min(JUG,Math.max(8,r-JUG-4))};const i=has(k);if(i>=0&&i!==s.pick)pickTo(i)}
   if(s.t>plan.at&&press(s)&&THINGS[s.hand.k].flow){s.hand.max=Math.max(s.hand.min,plan.amt)}},
  // somebody new sits on with the first guest and a cup of their own to begin with. Anybody else is back at their own table
  end(){const k=kept,here=s;kept=plan=null;D=k.D;gest=null;held=frozen=false;if(panel)shut();mode='duel';$('card').hidden=true;
   if(!D.plays&&!(D.duel&&(D.duel.st.turns||D.duel.round>1))){const o=duelFor(D,{foe:nextGuest(D).id,first:1,tough:-4}),same=here&&here.foe===o.foe&&here.cup===o.cup&&here.ph!=='spill'&&here.seats[1].hp>1;if(same)o.v=Math.max(0,Math.min(o.v,here.v));start(o);if(same)fx.cloth=0;react(room(s))}
   else if(D.beat.empress&&!D.end){start(duelFor(D,{foe:'empress'}));sipStart()}
   else if(k.card&&k.s){start(k.s);card(...k.card)}
   else if(D.duel&&D.duel.ph!=='over'){start(D.duel);react(room(s))}else goHome()}
 }
});
