// Brings a finished one-file game into the feed, and can be run again for every newer copy.
//   node games/bring.mjs 3                      projects/game-3/ on its own branch becomes games/<id>/
//   node games/bring.mjs 3 --new moon-crumbs    the first time, when nobody has written games/<id>/own.json yet: writes a first draft of it and of own.js to finish by hand
//   --trial --to DIR    also when HANDOFF.md doesn't say READY, and into another folder: to look at it   --file PATH   that page on this computer, instead of the one on the branch   --no-peek   keep the old picture
// Written by hand, never touched here: own.json (names, colour, Claude's card), own.js (what the feed needs to know, see shared/page.js) and, if needed, own.css.
// Written here every time, never by hand: game.json, page.html, style.css, game.js, peek.jpg.
// It stops with a plain reason when the page has something in it that can't work inside Claude, or when a name own.js uses is no longer there.
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,copyFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';import {resolve,join} from 'node:path';import vm from 'node:vm';
const HERE=new URL('./',import.meta.url),stop=t=>{throw Error(t)},text=u=>readFileSync(u,'utf8');

/* what can't work in Claude's frame, or would reach outside the game's own box */
const NO=[[/\beval\s*\(|\bnew Function\b/,'eval'],[/\bnew (Shared)?Worker\b|serviceWorker/,'a worker'],[/<iframe|createElement\(['"`]iframe/i,'a frame'],[/https?:\/\/(?!www\.w3\.org\/)/,'an address on the internet'],[/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/,'a call to the internet'],[/\bimport\s*\(|^\s*import\s/m,'import'],[/createObjectURL/,'a blob'],
 [/\b(alert|confirm|prompt)\s*\(/,'a browser dialog'],[/document\.(write|cookie|title\s*=)/,'document.write, a cookie or a title'],[/\b(sessionStorage|indexedDB)\b/,'saving outside localStorage'],[/\blocation\.(href|reload|assign|replace|hash)|\bhistory\.\w/,'leaving or reloading the page'],[/requestFullscreen|requestPointerLock|window\.open\s*\(/,'full screen, pointer lock or a new window'],
 [/little-room/,'the name of the room’s own save'],[/matchMedia\(['"`]\(?(max|min|orientation)/,'matchMedia with a size (use innerWidth and innerHeight)'],[/<\/script/i,'the end of a script inside the script']];

/* one page in, the pieces of a game out */
export const convert=(html,{clear=false}={})=>{
 const title=/<title>([^<]+)<\/title>/.exec(html)?.[1].trim()||stop('the page has no <title>'),style=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n'),scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)],body=/<body([^>]*)>([\s\S]*)/.exec(html);
 if(!style)stop('no <style>');if(/the-page|page-(on|back|says)\b/.test(html))stop('the game uses a name that belongs to shared/page.css');if(!body)stop('no <body>');if(!scripts.length)stop('no <script>');for(const [,a] of scripts)if(/\bsrc\s*=|type\s*=\s*["']?module/.test(a))stop('a script from another file, or a module');
 if(clear&&!['both','bottom'].includes(clear))stop('"clear" in own.json is "both" or "bottom"');const code=scripts.map(m=>m[2]).join('\n;\n'),page=body[2].replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<\/body>[\s\S]*$/,'').trim();
 for(const [re,why] of NO){const m=re.exec(code)||re.exec(style)||re.exec(page);if(m)stop(`the game uses ${why}: “${m[0].trim()}”`)}
 if(/<[^>]+\son[a-z]+\s*=/i.test(page))stop('a tag with onclick= or the like. It can’t find the game from there');if(/\burl\((?!["']?(data:|#))/.test(style)||/<link\b/i.test(html)||/\ssrc\s*=\s*["'](?!data:)/.test(page))stop('a picture, font or style from another file');
 if(!/safe-area-inset-bottom/.test(style+code)||!/safe-area-inset-top/.test(style+code))stop('it doesn’t keep clear of the phone’s own edges: env(safe-area-inset-top) and env(safe-area-inset-bottom) are missing. That is how it stays out from under Claude’s box');
 /* the same words mean the same thing in the style, in the page and in style written by the code */
 const both=s=>s.replace(/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(,[^()]*)?\)/g,(_,k)=>k==='top'||k==='bottom'?`var(--page-${k})`:'0px').replace(/(?<![\w#.-])(-?\d*\.?\d+)[dsl]?v([wh])\b/g,'$1cq$2').replace(/(?<![\w#.-])(-?\d*\.?\d+)v(min|max)\b/g,'$1cq$2');
 const css=both(style).replace(/\/\*[\s\S]*?\*\//g,'').replace(/@media\s*([^{]*)\{/g,(all,q)=>/(width|height|orientation|aspect-ratio)/.test(q)?/\b(and|or|not|,)\b.*prefers|prefers.*\b(and|or)\b|screen|print/.test(q)?stop('an @media rule that mixes size with something else: '+q.trim()):`@container page ${q.trim()}{`:all)
  .replace(/(^|[{};])([^{};@]+)\{/g,(_,a,sel)=>a+sel.replace(/(^|[\s,>+~(])(html|body|:root)(?![\w-])/g,'$1.the-page')+'{');
 if(/(^|[\s,}])(html|body)(?=[\s,.{[:>])/.test(css.replace(/\{[^{}]*\}/g,'{}')))stop('a style for html or body that was not understood');
 const js=both(code).replace(/(?<![\w$.])(?:window\.)?inner(Width|Height)\b/g,'Page.inner$1');if(/\bvisualViewport\b|\bscreen\.(width|height)|\bouter(Width|Height)\b|documentElement\.client(Width|Height)/.test(js))stop('it measures the screen in another way than innerWidth and innerHeight');
 const at=/\bclass\s*=\s*"([^"]*)"/.exec(body[1])?.[1];
 return {title,css,js,page:`<div class="the-page${at?' '+at:''}" id="page-of-the-game"${clear?` data-clear="${clear}"`:''}>\n${page}\n</div>\n`}};
/* a page's code is often one closed function. What own.js needs is inside it, so own.js goes in at the very end */
const OPEN=/^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n|['"]use strict['"]|[;!])*(?:\((?:\(\)\s*=>|function\s*\(\))\s*)?\{/,SHUT=/\}(?:\)?\(\)\)?)?;?\s*$/,runs=c=>{try{new vm.Script(c);return true}catch{return false}};
const closed=js=>OPEN.test(js)&&SHUT.test(js)&&runs(js.replace(OPEN,'').replace(SHUT,'')),inside=js=>closed(js)?js.replace(OPEN,'').replace(SHUT,''):js,together=(js,own)=>closed(js)?js.replace(SHUT,m=>`\n/* own.js */\n${own}\n${m}`):`${js}\n/* own.js */\n${own}`;
/* is this name really there, at the top of the game's code? If it is, it can't be declared a second time */
const has=(js,n)=>{try{new vm.Script(`let ${n};${inside(js)}\n`);return false}catch(e){return e.message===`Identifier '${n}' has already been declared`}};

export const bring=async({n,file,to=HERE,trial=false,peek=true,draft}={})=>{
 const git=(...a)=>execFileSync('git',a,{cwd:fileURLToPath(HERE),encoding:'utf8',maxBuffer:5e7,stdio:['ignore','pipe','pipe']}),from=`game-${n}`;let ref='';
 if(!file){try{git('fetch','-q','origin',`+refs/heads/${from}:refs/remotes/origin/${from}`)}catch{stop(`there is no branch ${from}, or it can’t be reached`)}ref=git('rev-parse','--short',`origin/${from}`).trim()}
 const read=p=>{try{return git('show',`origin/${from}:projects/${from}/${p}`)}catch{return ''}},html=file?text(resolve(file)):read('game/index.html');if(!html)stop(`${from} has no game/index.html`);
 if(draft)return first(draft,from,html,read('README.md'));
 if(!file&&!trial&&!/^\W*READY\b/.test(read('HANDOFF.md')))stop(`${from} isn’t finished: its HANDOFF.md doesn’t start with READY. Add --trial --to DIR to look at it anyway`);if(trial&&String(to)===String(HERE))stop('a trial needs --to DIR, so it can’t end up in the feed');
 const folders=readdirSync(HERE,{withFileTypes:true}).filter(x=>x.isDirectory()&&existsSync(new URL(x.name+'/own.json',HERE))).map(x=>x.name);
 const id=folders.find(x=>JSON.parse(text(new URL(x+'/own.json',HERE))).from===from);if(!id)stop(`no folder in games/ has an own.json that says "from": "${from}". The first time, add --new and a short id`);
 return write({id,mine:new URL(id+'/',HERE),html,to,ref,peek})};
export const write=async({id,mine,html,to,ref='',peek=true})=>{
 const o=JSON.parse(text(new URL('own.json',mine))),own=text(new URL('own.js',mine)),extra=existsSync(new URL('own.css',mine))?text(new URL('own.css',mine)):'',{css,js:raw,page}=convert(html,o),t=`${id}: `,missed=[];
 for(const k of ['name','about','order','color','card','uses'])if(!o[k])stop(`${t}own.json needs "${k}"`);if(/TO DO/.test(own+JSON.stringify(o)))stop(t+'own.json or own.js still says TO DO');if(o.about.length>46)stop(t+'“about” is too long for one line');
 /* small repairs to the game's own words and numbers, until the game does it itself. One that doesn't fit any more is left out and said out loud */
 const js=(o.patches||[]).reduce((s,p)=>{if(!p.find||p.put===undefined||!p.why)stop(t+'a patch needs "find", "put" and "why"');if(s.split(p.find).length===2)return s.replace(p.find,()=>p.put);missed.push(p.why);return s},raw);
 if(!runs(inside(js)))stop(t+(runs(inside(raw))?'a patch in own.json breaks the code':'the code of the game itself doesn’t run'));
 const lost=o.uses.filter(n=>!has(js,n));if(lost.length)stop(`${t}own.js uses ${lost.join(', ')}, and the new copy of the game no longer has ${lost.length>1?'them':'it'} at the top of its code. Look at what changed, then put own.js right`);
 const there=s=>new RegExp(`id\\s*[=:]\\s*\\\\?["'\`]?${s.slice(1)}\\b`).test(page+js);for(const [s] of own.matchAll(/#[a-z][\w-]*/gi))if(!there(s))stop(`${t}nothing in the game has the id ${s} any more, and own.js needs it`);
 for(const s of new Set([...extra.matchAll(/#[a-z][\w-]*(?=[^{}]*\{)/gi)].map(m=>m[0])))if(!there(s))missed.push(`own.css styles ${s}, and nothing in the game has that id any more`);
 const at=new URL(id+'/',to),put=(n,s)=>writeFileSync(new URL(n,at),s),note='Made by games/bring.mjs from the finished game. Change the game or the own files, not this one.';mkdirSync(at,{recursive:true});
 put('page.html',page);put('style.css',`/* ${note} */\n${css}\n${text(new URL('../shared/page.css',HERE))}${extra}`);put('game.js',`/* ${note} */\n${together(js,own)}`);
 const {uses,clear,from,patches,...rest}=o;put('game.json',JSON.stringify({id,...rest,peek:'peek.jpg',page:'page.html',style:'style.css',scripts:['shared/page.js','game.js'],from:from+(ref&&' at '+ref)},null,1)+'\n');
 if(peek||!existsSync(new URL('peek.jpg',at)))await picture(id,at,to);return {id,at,missed,bytes:css.length+js.length+page.length,ref}};

/* the peek picture is the game itself, just before the first play */
const DOT='/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AR//Z';
const picture=async(id,at,to)=>{const {build}=await import('../build.mjs'),{open}=await import('../tests/strict.mjs');if(!existsSync(new URL('peek.jpg',at)))writeFileSync(new URL('peek.jpg',at),Buffer.from(DOT,'base64'));
 const b=build({more:String(to)===String(HERE)?[]:[to],only:[id]}),f=join(fileURLToPath(at),'.look.mjs');writeFileSync(f,b.worker);const {rmSync}=await import('node:fs');let x;
 try{x=await open({worker:await import(pathToFileURL(f).href+'?'+Date.now()),ctx:{deviceScaleFactor:1}});await x.g.evaluate(()=>Feed.step(1));await x.until(()=>x.g.evaluate(id=>!!document.querySelector(`[data-game="${id}"].drawn`),id),'the first picture of '+id,30000);await x.wait(1100);
  await x.g.evaluate(()=>document.querySelectorAll('.fd-over,.fd-grip,.fd-cover').forEach(e=>e.style.visibility='hidden'));await x.p.evaluate(()=>document.querySelector('#c')?.remove());await x.wait(150);
  let q=82,j;do j=await x.p.screenshot({type:'jpeg',quality:q,scale:'css'});while(j.length>26e3&&(q-=8)>20);writeFileSync(new URL('peek.jpg',at),j);const e=x.errs.filter(t=>!/autofocus|not allowed to start/.test(t));if(e.length)console.log(`${id}: it said ${e.slice(0,3).join(' | ')}`)}
 finally{await x?.end().catch(()=>{});rmSync(f,{force:true})}};

/* a first draft of the two files that are written by hand */
const first=(id,from,html,readme)=>{if(!/^[a-z][a-z0-9-]*$/.test(id))stop('an id has small letters, numbers and dashes');const at=new URL(id+'/',HERE);if(existsSync(new URL('own.json',at)))stop(`games/${id}/own.json is there already`);
 const {title,js,page}=convert(html),line=readme.split('\n').find(l=>l&&!l.startsWith('#'))||'',how=/\*\*How it plays:\*\*\s*(.+)/.exec(readme)?.[1]||'TO DO: how it is played',button=['mute','snd','sound'].find(i=>page.includes(`id="${i}"`)),orders=readdirSync(HERE,{withFileTypes:true}).filter(x=>x.isDirectory()).flatMap(x=>['own.json','game.json'].map(f=>new URL(x.name+'/'+f,HERE)).filter(existsSync).map(f=>JSON.parse(text(f)).order||0));
 mkdirSync(at,{recursive:true});writeFileSync(new URL('own.json',at),JSON.stringify({from,name:title,about:line.replace(/\.$/,'').slice(0,46),order:Math.max(...orders)+1,color:/background:\s*(#[0-9a-f]{6})/i.exec(html)?.[1]||'#2b2238',card:`${title}: ${line} How it is played: ${how}`,uses:['save'].filter(n=>has(js,n))},null,1)+'\n');
 writeFileSync(new URL('own.js',at),`// ${title}: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.\nPage.own({\n save,\n button:'${button?'#'+button:'TO DO: the sound button'}',\n muted:()=>TO DO,\n still:'${['sheet','card','panel','menu'].filter(i=>page.includes(`id="${i}"`)).map(i=>'#'+i).join(', ')}',\n tell:()=>\`TO DO: how it is going\`\n});\n`);
 return {id,at,draft:true}};

if(process.argv[1]===fileURLToPath(import.meta.url)){const a=process.argv.slice(2),flag=k=>a.includes(k),val=k=>flag(k)?a[a.indexOf(k)+1]:undefined,t=Date.now();
 try{if(!/^\d+$/.test(a[0]||''))stop('which game? For example: node games/bring.mjs 3');const r=await bring({n:a[0],file:val('--file'),trial:flag('--trial'),peek:!flag('--no-peek'),draft:val('--new'),to:val('--to')?pathToFileURL(resolve(val('--to'))+'/'):HERE});
  console.log(r.draft?`A first draft is in games/${r.id}/. Finish own.json and own.js, then run this again without --new`:`${r.id}${r.ref?' ('+r.ref+')':''}: ${Math.round(r.bytes/1024)} KB, in ${((Date.now()-t)/1000).toFixed(1)} seconds. Now: node build.mjs && npm test`);for(const m of r.missed||[])console.log(`!! ${r.id}: LOOK HERE. A repair from our side found nothing to repair: “${m}”. If the game does it itself now, take the repair out. If not, write it again.`);process.exit(0)}
 catch(e){console.error('Not brought in. '+e.message);process.exit(1)}}
