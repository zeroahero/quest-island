// After a change to a game's own.js: puts it into that game's game.js. Run: node games/own.mjs after-you-duck      The game itself stays as it is, where bring.mjs would fetch its newest copy
import {readFileSync,writeFileSync} from 'node:fs';import vm from 'node:vm';
for(const id of process.argv.slice(2)){const at=new URL(`./${id}/`,import.meta.url),f=new URL('game.js',at),s=readFileSync(f,'utf8'),own=readFileSync(new URL('own.js',at),'utf8'),K='\n/* own.js */\n',i=s.lastIndexOf(K);if(i<0)throw Error(id+': no place for own.js in game.js');
 /* most games are wrapped in a function, and own.js goes inside it, before its end */
 let whole=true;try{new vm.Script(s.slice(0,i))}catch{whole=false}const end=/\}(?:\)?\(\)\)?)?;?\s*$/.exec(s),t=s.slice(0,i+K.length)+own+(whole?'':'\n'+s.slice(end.index));new vm.Script(t,{filename:id});writeFileSync(f,t);console.log(id,s===t?'was up to date':'changed')}
