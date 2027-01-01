// node projects/game-68/test/check.mjs   quick checks of the file, then a few pans washed by the rules alone
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../game/index.html',import.meta.url),'utf8');let bad=0;const ok=(n,b,x='')=>{if(!b)bad++;console.log(b?'ok  ':'BAD ',n,x)};
const js=s.slice(s.indexOf('<script>')+8,s.lastIndexOf('</script>'));
ok('one script, one style',s.split('<script').length===2&&s.split('<style').length===2);
ok('nothing from the internet',!/https?:\/\//.test(s));
ok('no forbidden calls',!/\beval\(|new Worker|sessionStorage|\(\?<[=!]|stopPropagation|visualViewport|location\.|history\./.test(js));
ok('the words the app needs',['save','setMute','told','pause','resume'].every(n=>js.includes('const '+n+'=')));
try{new Function(js);ok('the script can be read',true)}catch(e){ok('the script can be read',false,e.message)}
const R=new Function(js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM'))+';return{makePan,stepPan,knockPan,washed,isGold,KIND,PANS,PLACES,CLAY,ICE,LASTN}')();
const wash=(place,pan,seed,f,amp,knock,o={})=>{const p=R.makePan({place,pan,seed,...o});while(p.t<90&&!R.washed(p)){p.aim=Math.sin(p.t*f)*amp;if(knock&&p.g.some(q=>q.h>0||q.f)&&Math.floor(p.t*2)!==Math.floor((p.t-1/60)*2))R.knockPan(p);R.stepPan(p)}return p};
const many=(...a)=>{let k=0,t=0;for(let i=1;i<7;i++){const p=wash(a[0],a[1],i,...a.slice(2));k+=1-p.lostN/p.gold0;t+=p.t}return{k:k/6,t:t/6}};
const calm=many(0,0,6,.65),wild=many(0,0,7.4,1),fast=many(0,0,15,.8);
ok('gentle waves keep the gold',calm.k>.85&&calm.t<25,JSON.stringify(calm));ok('wild waves lose a lot of it',wild.k<calm.k-.2,JSON.stringify(wild));ok('very fast shaking works too, and costs more',fast.t<25&&fast.k<calm.k-.2,JSON.stringify(fast));
for(let i=0;i<7;i++){const p=wash(Math.min(i,5),i,3,6,.7,1);ok(R.PANS[i].n+' can be washed clean',R.washed(p),p.t.toFixed(0)+' s, lost '+p.lostN+' of '+p.gold0)}
{const p=wash(0,0,2,6,.8,0,{safe:true});ok('the first pan loses nothing',p.lostN===0)}
{const a=wash(1,1,5,6,.7,1),b=wash(1,1,5,6,.7,1);ok('the same hand gives the same pan',a.t===b.t&&a.g.length===b.g.length)}
{const p=R.makePan({place:0,pan:0,seed:4,item:'ring'});ok('a lost thing is really in the pan',p.g.some(q=>q.item==='ring'))}
{const c=[0,1,2,3,4,5].map(i=>{let v=0;for(let j=1;j<7;j++){const p=wash(1,i,j,6,.65);v+=p.g.filter(q=>R.isGold(q.k)).length}return v/6});ok('every pan brings home more than the one before',c.every((v,i)=>!i||v>c[i-1]),c.map(v=>v.toFixed(0)).join(' '))}
{let lost=0;for(let j=1;j<9;j++){const p=wash(0,0,j,8,1,0,{item:'ring'});if(!p.g.some(q=>q.item))lost++}ok('a lost thing never goes over the rim, however wild',lost===0)}
{const stay=a=>{let k=0;for(let j=1;j<9;j++)k+=wash(0,0,j,6,a,0,{odd:'frog'}).frog.on?1:0;return k};ok('the frog stays for a gentle hand and leaves a wild one',stay(.65)>6&&stay(1)<2,stay(.65)+' '+stay(1))}
{const p=R.makePan({place:0,pan:0,seed:3,odd:'frog'});R.knockPan(p);ok('a knock sends the frog off',!p.frog.on)}
{let n=0;const p=R.makePan({place:6,pan:5,seed:5,rich:0,full:.02,rev:true});p.g=[];for(let i=0;i<R.LASTN;i++){const a=i*2.4,r=Math.sqrt(i/R.LASTN)*.8;p.g.push({k:i%9?i%3?7:8:9,x:Math.cos(a)*r,y:Math.sin(a)*r,z:i%4,vx:0,vy:0,a:0,s:1,c:0,d:0,f:0,h:0})}p.light=0;p.mud=0;p.rev=true;while(p.g.length>8&&n<3600){p.aim=Math.sin(n++/10)*.8;R.stepPan(p)}ok('the last pan takes its time, and not too much of it',n>480&&n<1300,(n/60).toFixed(1)+' s')}
{const gifts=[...js.slice(js.indexOf('const GIFTS='),js.indexOf('const GSAY=')).matchAll(/c:(\d+),p:(\d)/g)];ok('two gifts for each of the seven places',gifts.length===14&&[0,1,2,3,4,5,6].every(i=>gifts.filter(g=>+g[2]===i).length===2))}
process.exit(bad?1:0);
