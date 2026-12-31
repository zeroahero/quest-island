// node projects/game-54/test/check.mjs   quick checks of the file, then every order blown by the rules alone
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../game/index.html',import.meta.url),'utf8');let bad=0;const ok=(n,b,x='')=>{if(!b)bad++;console.log(b?'ok  ':'BAD ',n,x)};
const js=s.slice(s.indexOf('<script>')+8,s.lastIndexOf('</script>'));
ok('one script, one style',s.split('<script').length===2&&s.split('<style').length===2);
ok('nothing from the internet',!/https?:\/\//.test(s.replace(/http:\/\/www\.w3\.org/g,'')));
ok('no forbidden calls',!/\beval\(|new Worker|sessionStorage|\(\?<[=!]|stopPropagation|visualViewport|location\.|history\./.test(js));
ok('the words the app needs',['save','setMute','told','pause','resume'].every(n=>js.includes('const '+n+'=')));
try{new Function(js);ok('the script can be read',true)}catch(e){ok('the script can be read',false,e.message)}
const sim=js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM'));
const R=new Function(sim+';return {ORDERS,LAST,strange,bake,startBlow,step,spinBy,fire,useTool,knock,judge,heat,volume,radiusAt,rodY,palOf,beatOf,serve,freshBook,mend,waiting,rings,SANDS,N,keep}')();
const all=[...R.ORDERS.flat(),R.LAST];ok('41 orders',all.length===41);
/* a steady hand that sees the shadow */
const blow=(o,sand='beach')=>{const G=R.startBlow(o,sand),A=G.aim,M=R;let done=0;for(let k=0;k<60*90&&!G.out;k++){if(k%8===0){const inn=A.inner&&!G.inner,I=inn?A.inner:A,gv=inn?M.volume(I.r,I.y):A.V,vol=G.V/gv,asp=(G.y[M.N]/Math.max(...G.r))/(I.y[M.N]/Math.max(...I.r)),size=vol>.97||G.mould&&vol>.9,j=M.judge(G);
  if(j.s>.94&&!G.mould&&G.t>3||done>9&&!G.mould){M.knock(G);break}
  if(A.mould&&!G.mould&&!done&&G.V>6e4)M.useTool(G,'mould');if(M.heat(G)<.57&&G.dip<=0)M.fire(G);
  G.blow=!size&&G.lung>.1&&(!G.sing||M.beatOf(G)>-.1)&&(!G.need||M.palOf(G)>.25)?1:0;
  if(!G.pin){const w=G.mould?3:asp>1.02?8.5:asp<.98?1:5;M.spinBy(G,Math.max(-1,Math.min(1,w-G.w)))}
  if(inn&&size&&Math.abs(asp-1)<.07)M.useTool(G,'dip');
  if(!inn&&size){if(A.jack){const q=M.radiusAt(G.r,G.y,A.neck+j.sh),t=Math.max(4,M.radiusAt(A.r,A.y,A.neck));if(!G.jack&&q>t+4||G.jack&&q<=t+2)M.useTool(G,'jack')}
   if(A.pin&&(G.pin||Math.abs(asp-1)<.06&&!G.jack)){const l=A.pin-Math.abs(G.tw);if(l>.4){if(!G.pin)M.useTool(G,'pin');if(Math.abs(G.w)<7)M.spinBy(G,4)}else if(G.pin)M.useTool(G,'pin')}
   if(A.pot&&!G.pot&&!G.c.some(c=>c)&&Math.abs(asp-1)<.1)M.useTool(G,'pot');
   if(A.hand.length>G.hy.length&&Math.abs(asp-1)<.07&&Math.abs(M.rodY(G)-A.hand[G.hy.length][0]-j.sh)<7)M.useTool(G,'hand')}
  if(G.mould&&size&&++done>9)M.useTool(G,'mould')}
  if(G.pot&&G.potY<A.pot)M.useTool(G,'pot');M.step(G)}
 if(!G.out)M.knock(G);return G};
let low=[];for(const o of all){let b=0;for(const s of['beach','honey'])b=Math.max(b,b>=.86?0:blow(o,s).score);if(b<.72)low.push(o.n+':'+b.toFixed(2))}ok('a steady hand can fill every order',!low.length,low.join(' '));
const B=R.freshBook();let n=0;while(!B.end&&n++<200){const o=R.waiting(B)[0];R.serve(B,blow(o))}ok('the ending is reached',B.end===1&&R.rings(B)===8,n+' glasses, '+B.own.length+' sands');
ok('a damaged save is repaired',(m=>m.v===1&&m.shelf.length===0&&m.own.join()==='beach'&&!('x' in m.done))(R.mend({v:1,done:{0:9,x:1},own:['zzz'],shelf:[1,null]})));
ok('strange orders can all be made',Array.from({length:600},(_,i)=>R.bake(R.strange(i))).every(a=>a.L>20&&a.L<240&&isFinite(a.V)));
/* faults found in review */
{const o=Array.from({length:1500},(_,i)=>R.bake(R.strange(i)));ok('colour and handles always fit on the glass',o.every(a=>(!a.pot||a.pot<a.L*.8)&&a.hand.every(h=>h[0]<a.L*.7)))}
{const G=R.startBlow(R.ORDERS[0][0],'beach');G.blow=1;let p=0;for(let i=0;i<900;i++){R.step(G);p+=G.ev.filter(e=>e.k==='puffed').length;G.ev.length=0}const held=G.puff;G.blow=0;R.step(G);G.blow=1;R.step(G);ok('out of breath once, until the finger lets go',p===1&&!held&&G.puff===1,p+' puffs')}
{const G=R.startBlow(R.ORDERS[1][4],'beach');R.useTool(G,'hand');R.useTool(G,'hand');G.T.fill(.1);R.useTool(G,'hand');ok('a cold glass keeps its handles',G.hy.length===2)}
{const G=R.startBlow(R.ORDERS[0][0],'beach');R.knock(G);const k=R.keep(G,{n:0}),n=o=>R.mend({v:1,own:['toString'],shelf:[{...k,...o}]}),z=k.p.map(()=>0);ok('a damaged shelf cannot stop the game',n({}).shelf.length===1&&n({}).own.join()==='beach'&&[{n:41},{n:1.5},{n:-1},{q:z},{p:z},{s:'toString'},{h:[[1.5,1]]},{e:99},{w:'x'}].every(o=>!n(o).shelf.length))}
process.exit(bad?1:0);
