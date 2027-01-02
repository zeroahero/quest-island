// node projects/game-70/test/check.mjs   the page has what the feed needs, and every pile can be finished
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const html=readFileSync(new URL('../game/index.html',import.meta.url),'utf8'),js=html.match(/<script>([\s\S]*)<\/script>/)[1];new vm.Script(js);let bad=0;const ok=(b,t)=>{if(!b){bad++;console.log('BAD',t)}};
for(const w of ['<title>','safe-area-inset-top','safe-area-inset-bottom','pointercancel','localStorage','visibilitychange'])ok(html.includes(w),'missing '+w);
for(const r of [/\beval\s*\(/,/\bfetch\s*\(/,/https?:\/\/(?!www\.w3\.org)/,/\b(alert|confirm|prompt)\s*\(/,/sessionStorage/,/visualViewport/,/stopPropagation/])ok(!r.test(html),'has '+r);
const X=vm.runInNewContext(js.slice(js.indexOf('/* SIM'),js.indexOf('/* END SIM */'))+';({PARTY,LADDER,TITLES,pileSpec,freshSpec,makePile,moves,take,undo,stuck,shake,hint,left,rnd})',{Math,Object});
ok(X.TITLES.length===80&&new Set(X.TITLES).size===80,'80 piles with their own names');ok(X.PARTY.every(p=>p.pocket.length===4&&p.say.length>=10),'pockets and words');let coats=0,seen=new Set();
/* with the lamp alone every pile comes to its end; and so it does after blind play, with the bed shaken whenever nothing fits */
const ends=(P,t)=>{const J=JSON.stringify({...P,map:null}),A=JSON.parse(J),B=JSON.parse(J),C=JSON.parse(J),R=X.rnd(P.seed);let n=0;while(X.left(A)&&n++<99){const h=X.hint(A);if(!h||!X.take(A,h)){ok(0,t+': the lamp finds no way');break}}ok(!X.left(A),t+' not finished');
 n=0;while(X.left(B)&&n++<300){const m=X.moves(B);if(m.length)X.take(B,m[R()*m.length|0]);else{ok(X.stuck(B),t+': the cat is in the way');if(!X.shake(B,n)){ok(0,t+': shaking failed');break}ok(X.hint(B),t+': no way after shaking')}}ok(!X.left(B),t+' not finished blind');
 /* undo gives back exactly what was there */const pos=Q=>JSON.stringify([Q.cat,Q.n,Q.c.map(c=>[c.x,c.y,!!c.out,c.up])]),was=pos(C);for(let i=0;i<9;i++){const m=X.moves(C);if(!m.length)break;X.take(C,m[R()*m.length|0])}while(X.undo(C));ok(pos(C)===was,t+': undo is not exact')};
for(let p=0;p<80;p++)for(const r of [p%2?.8:1.7]){const o=X.pileSpec(p),P=X.makePile(o,r,p*977+5);ok(P,'pile '+p);if(!P)continue;coats+=P.c.length;P.c.forEach(c=>c.l&&seen.add(c.l));ok(P.c.filter(c=>c.k==='c').length===o.n,'pile '+p+' has '+P.c.length);ends(P,'pile '+(p+1))}
for(let s=0;s<20;s++){const P=X.makePile(X.freshSpec(s%2,s%10,s*31+1),1,s*31+1);ok(P,'fresh '+s);if(P)ends(P,'fresh '+s)}ok(seen.size===X.LADDER.length,'every lining turns up: '+seen.size);
console.log(bad?bad+' things are wrong':`ok: 80 piles, for phone or computer, and 20 fresh ones, each finished twice, about ${coats/80|0} coats a pile`);process.exit(bad?1:0);
