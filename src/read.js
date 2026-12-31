// Reading a book: it lifts off the desk, opens, and its pages turn. Pull a line to the right to tear it out.
// h is what the table gives it (see table.js): the frame of the picture, the player's book, and what to do when a line goes or comes back.
const Read=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=i=>document.getElementById(i),day=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'}),seen=new Set(),TITLES={matters:'What matters',laugh:'What makes me laugh',brave:'Brave'};
let h={},on=null,busy=false,cur=0,leaves=[],scrap=null,R={},after=[];
const X='<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M14.500 13.800Q22 21 30.500 30.200M30 14Q23 21.500 14 30.800" fill="none" stroke="#2f2540" stroke-width="3" stroke-linecap="round"/></svg>';
const ln=(k,x,c='')=>`<div class="ln ${c}" tabindex="0" role="listitem" data-k="${k}:${esc(x.i)}"><span>${esc(x.t)}</span></div>`;
/* one person's pages, as blocks that can be measured and shared out. A line with no sketch has only its date and words */
const blocks=b=>{const o=[],B=(h,x={})=>o.push({h,...x}),art=(k,h,mk)=>({sk:{k:b.id+k,h,mk}}),pic=(x,h,W)=>!x.hard&&Compose.any(x.draw,x.feel)?art('l'+x.i,h,(w,q)=>Compose.scene({draw:x.draw,feel:x.feel},{W,H:W*q/w,seed:b.id+x.i})):{},head=(n,is,x)=>B(`<div class="who">${is===null?'':'<i class="pic" data-face></i>'}<div><h2>${esc(n)}</h2>${is?`<p class="is">${esc(is)}</p>`:''}</div></div>`,{first:1,...x});
 if(b.id==='me'){head(b.name,null,art('home',.5,(w,q)=>Compose.scene({draw:'house',feel:'night'},{W:240,H:240*q/w,seed:'me'})));
  if(!b.own.length)B('<p class="print">This book is yours. What matters to you goes in here as you talk.</p>');
  let n=0;for(const k in TITLES){const l=b.own.filter(x=>x.k===k);if(!l.length)continue;B(`<h3>${TITLES[k]}</h3>`,{keep:1,brk:n++>1});l.forEach(x=>B(ln('own',x),{t:x.at,...pic(x,.34,230)}))}return o}
 head(b.name,b.is,{face:1});
 b.facts.forEach(x=>{if(x.was)B(`<p class="old"><s>${esc(x.was)}</s></p>`,{keep:1});B(ln('facts',x),{})});
 if(b.feel||b.how)B('',{...art('feel'+b.feel+b.how,.46,(w,q)=>Compose.scene({feel:b.feel,who:[b.look,h.mine()?.look||''],how:b.how},{W:220,H:220*q/w,seed:b.id+'f'})),grow:1});
 if(b.story.length)B('<h3>So far</h3>',{keep:1,brk:1});
 b.story.forEach(x=>B(ln('story',x),{t:x.at,...pic(x,.42,220)}));
 if(b.loose.length){B('<h3 class="rib">Loose ends</h3>',{keep:1,brk:b.loose.length>1||b.story.length>2});b.loose.forEach(x=>B(ln('loose',x,'loose'),{}))}
 return o};
const paginate=(b,pw,ph)=>{const m=$('measure');m.className=ph<300?'wee':'';m.style.width=pw+'px';const list=blocks(b),inner=ph-R.pad*2,pages=[[]],iw=pw-R.side*2;let y=0;m.innerHTML='';
 const size=k=>{if(k.sk&&!k.sh){k.w=Math.round(Math.min(iw,k.grow?iw*.86:iw*.8,(inner*.5)/k.sk.h));k.sh=Math.round(k.w*k.sk.h)}},tall=k=>{const e=document.createElement('div');e.innerHTML=(k.t?'<time>1</time>':'')+k.h;m.append(e);const h=e.offsetHeight;e.remove();size(k);return h+(k.sk?k.sh+4:0)};
 list.forEach((k,i)=>{const e=document.createElement('div');e.className='bl';e.innerHTML=(k.t?`<time>${day(k.t)}</time>`:'')+k.h;m.append(e);let h=e.offsetHeight,s=0;if(k.sk){size(k);s=k.sh+4}
  const nx=list[i+1],room=inner-y,T=k.keep&&nx?tall(nx):0,spill=h+s+T+6-inner;if(T&&spill>0&&nx.sh){nx.sh=Math.max(40,nx.sh-spill-2);nx.w=Math.min(iw*.8,nx.sh/nx.sk.h)|0}const need=h+s+(T?Math.min(T,T-Math.max(0,spill))+6:0);if((k.brk&&y>inner*.42)||need>room+1){if(k.grow&&room>104&&h===0){k.sh=Math.round(room-6);k.w=Math.round(k.sh/k.sk.h);s=room}else{pages.push([]);y=0}}
  if(k.face)k.fw=Math.round(Math.min(150,pw*.36,inner*.38));if(k.face)h=Math.max(h,k.fw*1.06+14);
  pages.at(-1).push(k);y+=h+s+(/data-k/.test(k.h)?R.gap:4);pages.at(-1).y=y});m.innerHTML='';
 /* room to spare goes to the pictures, wider first and then a little taller */
 for(const p of pages){const a=p.filter(k=>k.sk);if(!a.length)continue;const free=Math.max(0,inner-p.y-8)/a.length;for(const k of a){const w=Math.min(iw,k.w*1.25),h=Math.min(k.sh+free,w*.62);if(h>k.sh+6){k.w=Math.round(w);k.sh=Math.round(h)}}}
 return pages.filter(p=>p.length)};
const fill=(el,b,pg,quiet)=>{el.innerHTML='<div class="pp" role="list"></div>';const p=el.firstChild;(pg||[]).forEach(k=>{const e=document.createElement('div');e.className='bl';e.innerHTML=(k.t?`<time>${day(k.t)}</time>`:'')+k.h;p.append(e);
  if(k.face){const f=e.querySelector('.pic'),c=b.id+b.look;lazy(f,()=>Compose.portrait(b.look,b.id,1),k.fw,170/160,'f'+c)}
  if(k.sk){const f=document.createElement('i');f.className='pic scene';f.style.setProperty('--tilt',(Ink.hash(k.sk.k)%5-2)*.5+'deg');e.append(f);lazy(f,()=>k.sk.mk(k.w,k.sh),k.w,k.sh/k.w,k.sk.k)}
  const l=e.querySelector('.ln');if(l&&h.fresh.has(l.dataset.k.split(':')[1]))l.classList.add('fresh')})};
/* a sketch draws itself the first time its page is open in front of you */
const lazy=(f,mk,w,q,key)=>{f.style.width=w+'px';f.style.height=w*q+'px';f._up=()=>{f._up=null;const s=mk(),was=seen.has(key),m=Ink.mount(f,s,w,was?'done':'wait');f._go=was?null:d=>{if(seen.has(key))return;seen.add(key);m.play(Math.min(2100,700+s.total*.55),d)}}};
/* pictures are only made when their page is about to be seen, so a tap never waits for a whole book */
const ready=(...l)=>l.forEach(e=>e?.querySelectorAll('.pic').forEach(f=>f._up?.())),ahead=()=>{const me=on,n=cur;setTimeout(()=>{if(on===me&&me&&cur===n)ready(leaves[n+1]?.back,leaves[n+2]?.front)},700)};
const wakePage=()=>{let d=80;ready(...openFaces());ahead();for(const el of openFaces())el.querySelectorAll('.pic,.ln.fresh').forEach(f=>{if(f._go){f._go(d);f._go=null;d+=420}else if(f.classList.contains('fresh')){f.classList.remove('fresh');if(!calm)f.firstChild.animate([{clipPath:'inset(-10% 100% -10% 0)'},{clipPath:'inset(-10% -2% -10% 0)'}],{duration:900,delay:d,fill:'backwards',easing:'linear'});h.fresh.delete(f.dataset.k.split(':')[1])}})};
const openFaces=()=>R.wide?[leaves[cur]?.back,leaves[cur+1]?.front].filter(Boolean):[leaves[cur+1]?.front].filter(Boolean);
const last=()=>leaves.length-2;
const stack=()=>leaves.forEach((l,i)=>{const t=i<=cur&&(cur>=0);l.el.style.zIndex=l.moving?90:Math.max(1,t?50+i-cur:50-i+cur);l.el.style.visibility=Math.abs(i-cur-.5)<1.8||l.moving||i===0?'visible':'hidden';l.el.classList.toggle('turned',t);l.el.inert=!(i===cur+1||(R.wide&&i===cur))});
const flip=(i,t,ms=620)=>{const l=leaves[i];l.moving=1;l.el.classList.add('moving');stack();snd();const a=l.el.animate([{transform:`rotateY(${t?0:-180}deg)`},{transform:`rotateY(${t?-96:-84}deg) skewY(${t?-1.6:1.6}deg)`,offset:.5},{transform:`rotateY(${t?-180:0}deg)`}],{duration:calm?1:ms,easing:'cubic-bezier(.45,.05,.3,1)'});return a.finished.catch(()=>{}).then(()=>{l.moving=0;l.el.classList.remove('moving');stack()})};
const go=async n=>{if(!on||busy)return;const to=cur+n;if(to<0)return close();if(to>last())return leaves[cur+1].el.animate([{transform:'rotateY(0)'},{transform:'rotateY(-9deg)'},{transform:'rotateY(0)'}],{duration:calm?1:320,easing:'ease-out'});const i=n>0?to:cur;cur=to;edges();ready(leaves[cur]?.back,leaves[cur+1]?.front);if(!R.wide&&!calm)setTimeout(()=>on&&wakePage(),330);await flip(i,n>0);wakePage()};
const edges=()=>{$('bk').classList.toggle('end',cur>=last());$('bk').classList.toggle('start',cur<=0);$('nx').hidden=cur>=last()};
/* the open book lies under the face: the words are pinned to the top, the head is right below them, and the mouth is never covered */
const rect=()=>{const f=h.frame(),w=$('scene').clientWidth,wide=w>=680,b=$('bubble'),bh=b.hidden?0:b.offsetHeight,face=Math.max(Math.min(212*f.k,192),197*f.k),y0=f.top+(wide?34:0)+bh+(bh?14:6),top=Math.round(y0+face),low=f.top+f.H-6,ph=Math.round(Math.min(low-top,560)),pw=wide?Math.min(330,(w-90)/2,ph*.86):Math.min(w-40,430),x=wide?w/2:Math.round((w-pw)/2)+5;
 return{wide,x,y:top,w:Math.round(pw),h:ph,dy:f.by-y0,pad:ph<300?12:18,side:ph<300?15:19,gap:ph<300?5:8}};
const build=b=>{const bk=$('bk'),pw=R.w,ph=R.h,pages=paginate(b,pw,ph),n=pages.length;bk.style.cssText=`left:${R.x}px;top:${R.y}px;width:${pw}px;height:${ph}px;--c:${b.cover[0]};--cd:${mix(b.cover[0],-.3)}`;bk.className=(R.wide?'two ':'')+(ph<300?'wee ':'')+(b.id==='me'?'mineb':'');bk.setAttribute('aria-label',b.id==='me'?'Your own book':b.name+'’s book');
 bk.querySelectorAll('.lf').forEach(e=>e.remove());leaves=[];const count=R.wide?Math.ceil((n+1)/2)+1:n+1;
 for(let i=0;i<count;i++){const el=document.createElement('div');el.className='lf'+(i?'':' cov');el.innerHTML='<div class="fc fr"></div><div class="fc bk"></div>';const l={el,front:el.children[0],back:el.children[1]};
  if(!i){const c=Book.mk(1,1),src=Book.cover(b,88,88*ph/pw,Math.min(8,pw*2/88));c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);l.front.append(c)}
  if(R.wide){if(i)fill(l.front,b,pages[(i-1)*2]);if(i<count-1||n%2===0)fill(l.back,b,pages[i*2-1]||[])}else if(i)fill(l.front,b,pages[i-1]);
  leaves.push(l);bk.append(el)}
 ready(leaves[0].back,leaves[1]?.front);cur=-1;stack()};
/* ---- open and close ---- */
const lift=dy=>{$('art').style.transform=dy?`translateY(${-dy}px)`:'';$('bubble').style.translate=dy?`0 ${-dy}px`:''};
const open=async id=>{if(on||busy||!Desk.books[id]||rect().h<150)return;/* no room for a page: the book stays where it is */busy=true;const b=Desk.books[id];on={id,b};h.start(b);R=rect();document.body.classList.add('reading');lift(R.dy);
 build(b);const f=h.frame(),V=Desk.V,k=V.k,p=Desk.pose[id]||Desk.rest(0),a={...p,open:p.open||0,yaw:p.yaw||0},s=R.w/88/k,sc=$('scene').clientWidth,ax=(sc-f.W)/2,z={x:V.x+(R.x+R.w/2-ax)/k,y:V.y+(R.y+R.h/2+R.dy-f.over)/k,s,yaw:0,pitch:65,l:88*R.h/R.w};if(!Desk.pose[id])Desk.set(id,p);const v=Desk.pose[id],me=on;v.l=128;Desk.fly([id]);Desk.hide.add(id);snd();
 if(a.open)await Desk.tw(150,t=>v.open=Math.max(0,a.open*(1-t)));v.open=0;if(on!==me)return;
 await Desk.tw(430,t=>{for(const q of['x','y','s','yaw','pitch'])v[q]=Desk.lerp(a[q]||0,z[q],t);v.y-=Math.sin(Math.PI*t)*22;v.l=Desk.lerp(128,z.l,t);v.live=Book.live(b,v.l);v.lw=Desk.lerp(3,3/k*1,t)});if(on!==me)return;
 const bk=$('bk');bk.hidden=false;edges();$('nx').hidden=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(on!==me)return;Desk.fly([]);bk.classList.add('open');cur=0;if(!R.wide&&!calm)setTimeout(()=>on===me&&wakePage(),400);await flip(0,true,680);if(on!==me)return;edges();busy=false;wakePage();bk.focus({preventScroll:true})};
const close=async(quick)=>{if(!on||busy)return;busy=true;drop();const me=on,b=on.b,id=on.id,bk=$('bk');$('nx').hidden=true;const up=[];for(let i=cur;i>=0;i--)up.push(i);cur=-1;bk.classList.remove('open');await Promise.all(up.map((i,j)=>new Promise(r=>setTimeout(r,calm?0:j*50)).then(()=>flip(i,false,quick?240:420))));if(on!==me)return;
 const v=Desk.pose[id],n={...v};if(b.dirty){Book.forget(id);b.dirty=0}Desk.fly([id]);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(on!==me)return;bk.hidden=true;document.body.classList.remove('reading');lift(0);
 const f=Desk.front.indexOf(id),t0=f>=0?{...Desk.slot(Desk.front,f),open:0}:Desk.rest(Math.max(0,Desk.pile.indexOf(id)));
 await Desk.tw(380,t=>{for(const q of['x','y','s','yaw','pitch'])v[q]=Desk.lerp(n[q],t0[q],t);v.y-=Math.sin(Math.PI*t)*24;v.l=Desk.lerp(n.l,128,t);v.live=Book.live(b,v.l);v.lw=Desk.lerp(n.lw,3,t)});if(on!==me)return;
 delete v.l;delete v.live;delete v.lw;if(f>=0)await Desk.tw(150,t=>v.open=Math.max(.001,t));if(on!==me)return;done(id)};
const done=id=>{Desk.fly([]);Desk.hide.delete(id);on=null;busy=false;h.end(id);after.splice(0).forEach(f=>f())};
/* shut at once, with nothing moving: the picture is about to change size, or something can't wait */
const snap=()=>{if(!on)return;const{id,b}=on,v=Desk.pose[id];if(scrap){clearTimeout(scrap.timer);scrap.s.box.remove();scrap=null}document.querySelectorAll('.strip').forEach(e=>e.remove());g=null;if(b.dirty){Book.forget(id);b.dirty=0}if(v){delete v.l;delete v.live;delete v.lw;const f=Desk.front.indexOf(id);Object.assign(v,f>=0?Desk.slot(Desk.front,f):Desk.rest(Math.max(0,Desk.pile.indexOf(id))))}$('bk').hidden=true;$('bk').classList.remove('open');document.body.classList.remove('reading');lift(0);cur=-1;done(id)};
/* ---- tearing ---- */
const jag=(w,h,seed)=>{const r=Ink.rng(seed),t=[],u=[];for(let x=0;x<=w;x+=7){t.push(`${x}px ${(r()*4).toFixed(1)}px`);u.unshift(`${x}px ${(h-r()*4).toFixed(1)}px`)}return`polygon(${[...t,`${w}px 2px`,`${w}px ${h-2}px`,...u].join()})`};
const strip=el=>{const pg=el.closest('.fc'),r=el.getBoundingClientRect(),o=$('scene').getBoundingClientRect(),w=r.width,h=r.height,N=14,sw=w/N,box=document.createElement('div');box.className='strip'+(R.h<300?' small':'');box.style.cssText=`left:${r.left-o.left}px;top:${r.top-o.top}px;width:${w}px;height:${h}px`;const poly=jag(w,h,el.dataset.k),segs=[];let par=box;
 /* a chain from the outer edge to the spine side: each piece is hinged on the one before, so the paper really curls */
 for(let i=N-1;i>=0;i--){const s=document.createElement('div');s.className='sg';s.style.cssText=`width:${sw+.6}px;height:${h}px;${i===N-1?`left:${w-sw}px`:`left:${-sw}px`}`;s.innerHTML=`<div class="sc"><div style="left:${-i*sw}px;width:${w}px;height:${h}px;clip-path:${poly}"><span>${el.firstChild.innerHTML}</span></div></div><div class="sb"><div style="left:${-(N-1-i)*sw}px;width:${w}px;height:${h}px;clip-path:${poly}"></div></div>`;par.append(s);par=s;segs[i]=s}
 $('scene').append(box);return{box,segs,w,h,N,poly,bend:p=>{const f=p*N*1.15;segs.forEach((s,i)=>{const a=Math.max(0,Math.min(1,f-i)),b=i<f?34*a*(1-.45*Math.min(1,(f-i)/N)):0;s.style.transform=`rotateY(${b}deg)`})}}};
let g=null;
const down=e=>{if(!on||busy)return;const l=e.target.closest?.('.ln');g={x:e.clientX,y:e.clientY,l,id:e.pointerId,m:''}};
const move=e=>{if(!g||!on||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.m){if(Math.hypot(dx,dy)<9)return;if(Math.abs(dy)>Math.abs(dx)*1.2){g=null;return}if(dx>0&&g.l?.classList.contains('gap')){g=null;return}g.m=dx>0&&g.l?'tear':'turn';if(g.m==='tear'){if(scrap)drop();g.s=strip(g.l);g.l.classList.add('gap');snd(1);try{$('scene').setPointerCapture(e.pointerId)}catch{}}}
 if(g.m==='tear'){g.p=Math.max(0,Math.min(1,(dx-6)/(Math.max(150,g.s.w)*.62)));g.s.bend(g.p);g.s.box.style.transform=`translate(${g.p*10}px,${-g.p*7+Math.max(-8,Math.min(8,dy*.2))}px) rotate(${g.p*-1.8}deg)`}e.preventDefault?.()};
const up=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(q.m==='turn')return void go(e.clientX<q.x?1:-1);if(q.m==='tear'){if(q.p>.45&&e.type!=='pointercancel')rip(q.l,q.s,q.p);else unrip(q)}else if(!q.m&&!q.l&&e.clientX&&!e.target.closest('button')){const r=$('bk').getBoundingClientRect();if(e.target.closest('#bk')){if(R.wide?e.clientX<r.left:e.clientX<r.left+14)go(-1)}else if(!e.target.closest('.scrap,#bubble'))close()}};
const unrip=q=>{const p=q.p||0;Desk.tw(260,t=>{q.s.bend(p*(1-t));q.s.box.style.transform=''},Desk.out).then(()=>{q.s.box.remove();q.l.classList.remove('gap')})};
/* it is torn out and saved at once, whatever the paper is still doing. Taping it back puts it in again */
const rip=async(l,s,p=0)=>{const b=on.b,[k,i]=l.dataset.k.split(':'),x=h.tear(b.id,k,i),me={l,s,b,k,x};scrap=me;/* a tap before the paper has settled counts too */s.box.onclick=()=>{me.early=1};snd(1);b.dirty=1;
 await Desk.tw(320*(1-p)+90,t=>s.bend(p+(1-p)*t),t=>t);if(!on)return;
 const o=$('scene').getBoundingClientRect(),r=l.getBoundingClientRect(),bx=$('bk').getBoundingClientRect(),y0=r.top-o.top,x0=r.left-o.left,cx=Math.max(8,Math.min(bx.right-o.left-s.w*.86-64,R.wide?x0:bx.left-o.left+22)),z={x:cx-x0,y:R.y-s.h*.62-y0};s.box.classList.add('scrap');s.box.setAttribute('role','button');s.box.tabIndex=0;s.box.setAttribute('aria-label','Put it back');
 await Desk.tw(420,t=>{s.bend(1-t*.97);s.box.style.transform=`translate(${Desk.lerp(10,z.x,t)}px,${Desk.lerp(-7,z.y,t)-Math.sin(Math.PI*t)*26}px) rotate(${Desk.lerp(-1.8,-3.5,t)}deg) scale(${Desk.lerp(1,.86,t)})`});
 if(scrap!==me)return;s.box.onclick=()=>mend();s.box.onkeydown=e=>{if(/Enter| /.test(e.key))mend()};s.box.insertAdjacentHTML('beforeend','<i class="tape"></i>');me.z=z;me.timer=setTimeout(()=>drop(),7500);if(me.early)mend()};
const mend=async()=>{const m=scrap;if(!m||!m.z)return;scrap=null;clearTimeout(m.timer);const x=m.x&&h.mend(m.b.id,m.k,m.x);if(x)m.l.dataset.k=m.k+':'+x.i;const s=m.s,z=m.z;s.box.querySelector('.tape')?.remove();if(m.l.isConnected){await Desk.tw(380,t=>{s.box.style.transform=`translate(${z.x*(1-t)}px,${z.y*(1-t)-Math.sin(Math.PI*t)*16}px) rotate(${-3.5*(1-t)}deg) scale(${.86+.14*t})`});m.l.classList.remove('gap');m.l.classList.add('mended')}s.box.remove();snd()};
const drop=()=>{const m=scrap;if(!m)return;scrap=null;clearTimeout(m.timer);const z=m.z||{x:0,y:0},s=m.s;s.box.style.pointerEvents='none';snd(1);s.box.animate([{transform:s.box.style.transform,opacity:1,borderRadius:0},{transform:`translate(${z.x}px,${z.y-18}px) rotate(20deg) scale(.3,.42)`,opacity:1,offset:.45},{transform:`translate(${z.x+90}px,${z.y+150}px) rotate(220deg) scale(.12)`,opacity:0}],{duration:calm?1:620,easing:'ease-in'}).finished.catch(()=>{}).then(()=>s.box.remove());
 if(m.l.isConnected){const e=m.l.closest('.bl'),q=e.offsetHeight,up=e.previousElementSibling;if(up?.querySelector('.old'))up.remove();m.l.classList.remove('gap');e.style.overflow='hidden';e.inert=true;e.animate([{height:q+'px',opacity:0},{height:0,opacity:0,margin:0}],{duration:calm?1:300,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{}).then(()=>e.remove())}};
const snd=rough=>h.fx?.(rough?'tear':'page');
const keys=e=>{if(!on)return;if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowRight'){e.stopImmediatePropagation();go(1)}else if(e.key==='ArrowLeft'){e.stopImmediatePropagation();go(-1)}else if((e.key==='Delete'||e.key==='Backspace')&&document.activeElement?.classList.contains('ln')&&!busy){const l=document.activeElement;if(scrap)drop();const s=strip(l);l.classList.add('gap');rip(l,s,0)}};
const init=o=>{h=o;$('scene').addEventListener('pointerdown',down);$('scene').addEventListener('pointermove',move);$('scene').addEventListener('pointerup',up);$('scene').addEventListener('pointercancel',up);$('cl').innerHTML=X;$('cl').onclick=()=>close();$('nx').onclick=()=>go(1);addEventListener('keydown',keys,true)};
return{open,close,snap,go,init,get on(){return on},get busy(){return busy},get cur(){return cur},get scrap(){return scrap},then:f=>on||busy?after.push(f):f(),seen,mend,drop}})();
