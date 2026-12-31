// node projects/game-66/test/check.mjs   the page has what the feed needs, and the rules play a whole journey by themselves
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const html=readFileSync(new URL('../game/index.html',import.meta.url),'utf8'),js=html.match(/<script>([\s\S]*)<\/script>/)[1];new vm.Script(js);let bad=0;const ok=(b,t)=>{if(!b){bad++;console.log('BAD',t)}};
for(const w of ['<title>','safe-area-inset-top','safe-area-inset-bottom','pointercancel','localStorage','visibilitychange'])ok(html.includes(w),'missing '+w);
for(const r of [/\beval\s*\(/,/\bfetch\s*\(/,/https?:\/\/(?!www\.w3\.org)/,/\b(alert|confirm|prompt)\s*\(/,/sessionStorage/,/visualViewport/,/stopPropagation/])ok(!r.test(html),'has '+r);
const sim=js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM */')),X=vm.runInNewContext(sim+';({C,card,ALL,FOES,START,setup,think,plan,act,moves,offers,says,most})',{Math});
ok(X.ALL.length===60,'60 cards');ok(X.FOES.length===28,'28 people');for(const i of X.ALL){ok(X.card(i).name&&X.card(i).joke,i);const t=X.says(i);ok(!/undefined|NaN/.test(t),i+' says '+t);ok(X.FOES.some(f=>f[4].split(' ').some(x=>x.replace('!','')===i))||/0$/.test(i),i+' is with nobody')}
const deck=X.START.slice(),own={};for(const i of deck)own[i]=(own[i]||0)+1;let tries=0;
for(let n=0;n<28;n++){let won=0;for(let k=0;k<20&&!won;k++){tries++;const S=X.setup(n,{seed:n*97+k*13+1,deck,perks:['cup','sugar'].slice(0,n>>3),losses:k});let m=0;while(!S.over&&m++<900){ok(S.s.every(q=>q.f.length<=5&&q.hand.length<=8),'too many');X.act(S,S.who?X.think(S,S.noise):X.plan(S))}ok(S.over,'no end at '+n);won=S.over===1}ok(won,'never won '+n);const o=X.offers(n,own);if(o.length){own[o[0]]=(own[o[0]]||0)+1;deck.push(o[0]);if(deck.length>20)deck.splice(deck.reduce((b,id,i)=>X.card(id).cost<X.card(deck[b]).cost?i:b,0),1)}}
console.log(bad?bad+' things are wrong':`ok: 60 cards, 28 people, the ending reached after ${tries} duels`);process.exit(bad?1:0);
