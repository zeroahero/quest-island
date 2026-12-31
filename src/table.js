// The table between the game and the books: puts the desk in the talk picture, turns fingers into books, and shows what Claude wrote.
// desk.js moves things, read.js is one open book, books.js is what is in them. The game calls: init, mount, off, reach, take, pose.
const Table=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,120):ms));
let h,cv,fly,laid='',size='',spread=null,peek=0,shown={},signs='',torn=[],last=null,near=[],steps=Promise.resolve();
const fresh=new Set();                                    // lines nobody has seen yet: they are written in by hand when their page is first open
const S=()=>h.S(),views=()=>{Books.me(S());const o={};for(const p of Object.values(S().people))o[p.id]={...p,name:p.name||'You',look:Books.looks(p)};return o};
const label=id=>id==='me'?'your own book':Desk.books[id].name+'’s book';

/* ---- the picture ---- */
/* what lies in front of the books (arms, cups, light) is lifted out into a picture of its own, over the desk */
const mount=(who,visit)=>{const F=h.frame(),a=$('art'),s=a.querySelector('svg'),f=s.querySelector('.front'),o=document.createElementNS('http://www.w3.org/2000/svg','svg'),g=f.parentNode.cloneNode(false),full=$('scene').clientHeight-F.over+F.under,z=[F.W,full,F.k,F.by].map(Math.round).join();
 if(z!==size){if(Read.on)Read.snap();if(spread)flat()}size=z;
 for(const k of['viewBox','preserveAspectRatio'])o.setAttribute(k,s.getAttribute(k));o.setAttribute('class','over');o.setAttribute('aria-hidden','true');g.append(f);o.append(g);if(!cv){[cv,fly]=['desk','fly'].map(i=>{const c=document.createElement('canvas');c.id=i;c.setAttribute('aria-hidden','true');return c})}a.append(cv,o,fly);if(f.querySelector('[data-touch]'))o.removeAttribute('aria-hidden');
 Desk.look(Portrait.look[who]||Portrait.look.robot);const id=visit+'|'+h.at();if(laid!==id){near=[];if(Read.on)Read.snap();if(spread)flat();laid=id;shown={};Desk.put(views(),{order:Books.order(S(),h.at())})}
 Desk.view({x:F.x,y:F.y,k:F.k,w:F.W/F.k,h:full/F.k},F.W,full,{night:SKY[timeNow()].dark,side:F.wide?Math.min(150,($('scene').clientWidth-F.W)/2):0});hits()};
/* the books that will lie on the desk are painted ahead of time, a little at a time, while somebody stands in a room and nothing moves */
let warmer=0,warming=false;const warm=()=>{const me=++warmer,v=views(),ids=['me',...Books.order(S(),h.at()).reverse().slice(0,8)];let it=null;warming=true;
 const go=()=>{if(me!==warmer)return;if(laid){warming=false;return}if(document.hidden||h.busy())return setTimeout(go,300);const end=performance.now()+3;do{if(it){if(it.next().done)it=null}else{while(ids.length&&!(it=Book.cold(v[ids[0]],ids[0]==='me')))ids.shift();if(!it){warming=false;return}}}while(performance.now()<end);setTimeout(go,40)};setTimeout(go,900)};
const off=()=>{asked++;if(!laid)return;if(Read.on)Read.snap();if(spread)flat();laid='';peek++;$('peek').hidden=true;$('hits').replaceChildren();signs='';Desk.put({me:Books.bare('me')});$('scene').classList.remove('armed','aloft')};
/* the memory changed underneath (another device, a tear, an empty): show what is there now */
const refresh=()=>{if(laid)Read.then(()=>{if(spread)flat();Desk.renew(views());hits()})};

/* ---- fingers ---- */
const hit=(z,name,fn,min=44)=>{const b=document.createElement('button'),w=Math.max(min,z.r-z.x),t=Math.max(z.least??min,z.b-z.y);b.className='hit';b.setAttribute('aria-label',name);b.style.cssText=`left:${(z.x+z.r)/2-w/2}px;top:${z.up?z.b-t:z.y}px;width:${w}px;height:${t}px`;b.onclick=e=>{e.stopPropagation();if(!h.busy())fn()};return b};
const hits=()=>{const el=$('hits');if(!laid){el.replaceChildren();signs='';return}if(Read.on||spread){if(Read.on){el.replaceChildren();signs=''}return}const z=Desk.zones(),o=[],k=Desk.V.k,add=(z,n,f)=>o.push([z,n,f]);
 if(z.pile.length){const t=z.pile.at(-1),all={x:Math.min(...z.pile.map(p=>p.x)),r:Math.max(...z.pile.map(p=>p.r)),y:t.y,b:Math.max(...z.pile.map(p=>p.b))},/* the edges under the top cover, and a little of the table: the thoughts keep off it (GAP in game.js). What is too small grows upwards, never under them */low=all.b+12,one=z.pile.length<2&&!z.shelf,cut=one?all.b:Math.max(t.y+(t.b-t.y)*.6,Math.min(t.b-2*k,low-44));if(!one)add({x:all.x-10,r:all.r+6,y:cut,b:low,least:0},'All the books',()=>gather());add({...all,b:cut,up:1},'Open '+label(t.id),()=>open(t.id))}
 z.front.forEach(f=>add({...f,up:1},'Open '+label(f.id),()=>open(f.id)));if(z.shelf)add({...z.shelf,up:1},'The books on the shelf',()=>gather());
 const key=o.map(([z,n])=>[n,...['x','y','r','b'].map(q=>Math.round(z[q]/3))].join()).join('|');if(key!==signs){signs=key;el.replaceChildren(...o.map(a=>hit(...a)))}};
/* a book asked for while the hand is still moving opens when it is done, unless something else happened since */
let asked=0;const open=id=>{if(Read.on||Read.busy)return;const me=++asked;peek++;$('peek').hidden=true;Desk.still();const go=()=>me===asked&&laid&&Desk.books[id]&&Read.open(id);Desk.busy?Desk.finish().then(go):go()};

/* everyone at once: the pile and the shelf spread out as covers. A lot of books come a page at a time */
const pause=p=>document.body.classList.toggle('paused',p);
const flat=()=>{const s=spread;spread=null;if(!s)return;s.forEach(id=>{Desk.hide.delete(id);if(Desk.shelf.includes(id))delete Desk.pose[id]});Desk.fly([]);Desk.settle();done()},done=()=>{$('hits').replaceChildren();signs='';document.body.classList.remove('spreading');$('veil').hidden=true;pause(false)};
const gather=async(shut,from=0)=>{if(shut&&!spread)return;if(spread){const s=spread;spread=null;done();const a=s.map(id=>({...Desk.pose[id]}));await Desk.tw(300,t=>s.forEach((id,i)=>{if(!Desk.pose[id])return;const z=Desk.shelf.includes(id)?{x:s.x,y:460,s:.5,yaw:60,pitch:40}:Desk.rest(Math.max(0,Desk.pile.indexOf(id)));for(const q of['x','y','s','yaw','pitch'])Desk.pose[id][q]=Desk.lerp(a[i][q],z[q],t)}));s.forEach(id=>{Desk.hide.delete(id);if(Desk.shelf.includes(id))delete Desk.pose[id]});if(!spread)Desk.fly([]);hits();return}
 if(Desk.busy||Read.on)return;Desk.still();peek++;$('peek').hidden=true;const all=[...[...Desk.pile].reverse(),...Desk.shelf],F=h.frame(),sc=$('scene'),W=Math.min(F.W,sc.clientWidth)-24,b=$('bubble'),y=F.by-F.over,low=F.top+F.H-F.over-4,/* never over the face: they lie from the chin down */top=Math.max(y+209*F.k,b.hidden?0:b.offsetTop+b.offsetHeight+16-F.over);let Ht=low-top;
 const plan=n=>{let best={w:0};for(let c=1;c<=n;c++){const r=Math.ceil(n/c),w=Math.min(104,(W-(c-1)*9)/c,(Ht-(r-1)*9)/r*88/128);if(w>=best.w)best={c,r,w}}return best};
 let n=all.length;const least=Math.min(58,plan(6).w);if(plan(n).w<least&&n>6){Ht-=52;while(n>6&&plan(n).w<least)n--}const some=all.length>n,ids=all.slice(from,from+n);if(some)n=ids.length;const{c,r,w}=plan(n),q=w*128/88,x0=F.W/2,tall=r*q+(r-1)*9,y0=top+(Ht-tall)/2,s=ids;s.x=Desk.zones().shelf?F.x+(Desk.zones().shelf.x+20)/F.k:400;spread=s;pause(true);document.body.classList.add('spreading');$('veil').hidden=false;$('hits').replaceChildren();signs='';
 const go=s.map((id,i)=>{const row=Math.floor(i/c),m=Math.min(c,s.length-row*c),px=x0+((i%c)-(m-1)/2)*(w+9),py=y0+row*(q+9)+q/2;Desk.hide.add(id);if(!Desk.pose[id])Desk.set(id,{x:s.x,y:460,s:.5,yaw:60,pitch:40,open:0});return{id,a:{...Desk.pose[id]},z:{x:F.x+px/F.k,y:F.y+py/F.k,s:w/88/F.k,yaw:0,pitch:65},px,py}});Desk.fly([...ids]);h.fx('page');
 await Desk.tw(460,t=>go.forEach(({id,a,z},i)=>{if(!Desk.pose[id])return;const e=Desk.out(Math.max(0,Math.min(1,t*1.5-i/go.length*.5)));for(const k of['x','y','s','yaw','pitch'])Desk.pose[id][k]=Desk.lerp(a[k],z[k],e)}),t=>t);if(spread!==s)return;
 const l=go.map(({id,px,py})=>hit({x:px-w/2,r:px+w/2,y:py-q/2,b:py+q/2},'Open '+label(id),async()=>{if(Desk.shelf.includes(id)){Desk.shelf.splice(Desk.shelf.indexOf(id),1);Desk.pile.push(id);const o=Desk.pile.findIndex(i=>i!=='me');if(Desk.pile.length>5)Desk.shelf.unshift(Desk.pile.splice(o,1)[0])}s.splice(s.indexOf(id),1);const z=gather();Desk.hide.delete(id);open(id);await z}));
 if(some){const m=document.createElement('button');m.className='others';m.textContent=from+n<all.length?`${all.length-from-n} more`:'Back to the first';m.style.top=y0+tall+8+'px';m.onclick=async e=>{e.stopPropagation();await gather(true);gather(false,from+n<all.length?from+n:0)};l.push(m)}$('hits').replaceChildren(...l)};

/* ---- what Claude wrote ---- */
/* a tap says at once who it is about, so the hand is already moving while they think */
const reach=(ids,n=0)=>{if(ids.length)near=ids;if(laid&&!Read.on&&ids.length)Desk.fetch(ids,n)};
/* an answer came with lines for the books */
const take=ev=>{if(ev.ids.length)near=ev.ids;for(const id in ev.lines)S().people[id]&&Books.lines(S().people[id]).filter(x=>x.at===ev.at).forEach(x=>fresh.add(x.i));if(!laid)return;
 steps=steps.then(()=>new Promise(r=>Read.then(r))).then(async()=>{const me=laid;if(spread)flat();await Desk.finish();if(me!==laid)return;const v=views();for(const id in v){const l=v[id].look;if(shown[id]!=null&&shown[id]!==l)Book.forget(id);shown[id]=l}Desk.renew(v,calm?[]:ev.born);
  if(ev.born.length&&!calm){h.fx('page');await Desk.arrive(ev.born.filter(i=>v[i]).slice(0,3));Desk.renew(views())}if(me!==laid)return;const n=Object.values(ev.lines).reduce((a,b)=>a+b,0);await Desk.fetch(ev.ids,n?Math.min(5,2+n):0);if(ev.fixed.length&&me===laid)await amend(ev.fixed.at(-1));hits()}).catch(e=>console.error(e))};
/* the old line is crossed out and the new one written under it, where it can be seen */
const amend=async({id,was,now})=>{const b=Desk.books[id];if(!b||Read.on)return;const me=++peek,p=$('peek'),F=h.frame();p.style.setProperty('--c',b.cover[0]);p.innerHTML=`<p><span class="o">${esc(was)}</span></p><p class="n"><span>${esc(now)}</span></p>`;p.style.top=F.by+(600-228)*F.k+(F.H<450?-34:14)+'px';p.hidden=false;h.fx('strike');const s=p.querySelector('.o'),n=p.querySelector('.n span');
 const box=s.getBoundingClientRect(),st=[...s.getClientRects()].map((r,i)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg'),w=r.width;e.setAttribute('class','st');e.setAttribute('viewBox',`0 0 ${w} 20`);e.style.cssText=`width:${w}px;top:${r.top-box.top+4}px;left:${r.left-box.left}px`;e.innerHTML=`<path pathLength="1" d="M-2 11Q${w*.3} 6 ${w*.55} 11T${w+3} 8${i?'':`M${w*.9} 13Q${w*.5} 15 ${w*.1} 12`}"/>`;return e});s.append(...st);
 if(!calm){p.animate([{transform:'translate(-50%,-26px) scale(.35,.2)',opacity:0},{transform:'translate(-50%,0) scale(1)',opacity:1}],{duration:300,easing:'cubic-bezier(.2,1.2,.4,1)'});st.forEach((e,i)=>e.firstChild.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:520,delay:330+i*300,fill:'backwards',easing:'ease-in-out'}));n.animate([{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% -3% -20% 0)'}],{duration:800,delay:950+st.length*100,fill:'backwards',easing:'linear'})}
 p.onclick=()=>{p.hidden=true;open(id)};await new Promise(r=>setTimeout(r,3900));if(me!==peek)return;if(!p.hidden&&!calm)await p.animate([{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-24px) scale(.35,.2)',opacity:0}],{duration:240,easing:'ease-in'}).finished.catch(()=>{});if(me===peek)p.hidden=true};

/* the pen really writes while they think with it */
const pose=(p,grave)=>{if(!laid||Read.on||spread)return;p==='write'&&!grave?Desk.scribble(9):Desk.still()};
const init=o=>{h=o;Read.init({frame:h.frame,fresh,fx:h.fx,mine:()=>S().people.me,start:b=>{last={id:b.id,t:Date.now(),torn:[]};pause(true);hits();h.opened(b)},end:()=>{if(last)last.t=Date.now();pause(false);refresh();hits();h.closed()},
  tear:(id,k,i)=>{const p=S().people[id],x=p&&Books.cutLine(p,k,i,Date.now());if(x){torn=[...torn.filter(t=>t.x!==x),{x,t:x.t}].slice(-6);h.save()}return x},
  mend:(id,k,x)=>{const p=S().people[id];if(!p)return null;torn=torn.filter(t=>t.x!==x);const n=Books.mend(p,k,x,Date.now());h.save();return n}});
 $('veil').onclick=()=>gather(true);Desk.onarms=v=>$('scene').classList.toggle('armed',v);Desk.onfly=v=>$('scene').classList.toggle('aloft',v);let w=0;Desk.onmove=()=>{const n=performance.now();if(n-w>160&&!Desk.busy){w=n;hits()}};
 document.fonts?.load('700 20px Caveat').then(()=>{Book.forget('');Desk.wake()}).catch(()=>{})};
/* for the quiet note: what is open in front of them, and what the player was just reading. */
const front=()=>{/* whoever was just talked about counts at once, even while the hand is still on its way */
const l=laid?[...near,...Desk.front.filter(i=>i!=='me'||!last)].filter(i=>S().people[i]):[];if(last&&S().people[last.id]&&(Read.on||Date.now()-last.t<3e5))l.unshift(last.id);return [...new Set(l)].slice(0,2)};
return{warm,get warming(){return warming},init,mount,off,refresh,reach,take,pose,gather,hits,front,open,close:q=>(asked++,spread)?gather(true):Read.close(q),snap:()=>{asked++;if(Read.on)Read.snap();if(spread)flat();peek++;$('peek').hidden=true},get on(){return !!Read.on},get held(){return !!(Read.on||Read.busy||spread||!$('peek').hidden)},get spread(){return !!spread},get reading(){return Read.on?.id||''},get torn(){return torn.map(t=>t.t)},forgive:()=>{torn=[]}}})();
