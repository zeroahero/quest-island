// The rooms you walk through and the doors between them.
// Exposes Room(id, options), Doors (where each door is, and how it swings) and Roof(options).
(()=>{
// ---------- a tiny isometric kit: x runs along the right wall, y along the left wall, z is up ----------
const C=.866,S=.5,U=36,OX=215,OY=400,WALL=6.1;
const P=(x,y,z=0)=>[+(OX+(x-y)*C*U).toFixed(1),+(OY+(x+y)*S*U-z*U).toFixed(1)];
let dusk=0,uid=0;                       // dusk: how far colours lean towards night blue, set for each room
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const shade=f=>dusk?blend(f,'#232a5e',dusk):f;
const pts=a=>a.map(p=>P(...p)).join(' ');
const poly=(a,f)=>`<polygon points="${pts(a)}" fill="${shade(f)}" ${ST}/>`;
const at=(x,y,z,b)=>`<g transform="translate(${P(x,y,z)})">${b}</g>`;
const onL=(y,z,b)=>`<g transform="matrix(${C} ${-S} 0 1 ${P(0,y,z)})">${b}</g>`;   // flat on the left wall
const onR=(x,z,b)=>`<g transform="matrix(${C} ${S} 0 1 ${P(x,0,z)})">${b}</g>`;    // flat on the right wall
const both=b=>onL(6,0,b)+onR(0,0,b);                                               // the same pattern on both walls (216 x 219)
const box=(x,y,z,w,d,h,f)=>poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],mix(f,-.06))
 +poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],mix(f,-.22))+poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],mix(f,.16));
const each=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const glow=(x,y,r,k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow${uid})" opacity="${k}" pointer-events="none"/>`;
const touch=(what,label,x,y,b,w=44,h=46)=>`<g data-touch="${what}" role="button" tabindex="0" aria-label="${label}"><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" fill="#fff" fill-opacity="0"/>${b}</g>`;
const put=(p,b)=>`<g transform="translate(${p})">${b}</g>`;

const shell=(wall,floor,tile,pattern)=>{
 let f='';
 if(tile)for(let i=0;i<6;i++)for(let j=0;j<6;j++)(i+j)%2&&(f+=`<polygon points="${pts([[i,j],[i+1,j],[i+1,j+1],[i,j+1]])}" fill="${shade(tile)}"/>`);
 else f=each(5,i=>`<path d="M${P(i+1,.05)}L${P(i+1,5.95)}" stroke="${shade(mix(floor,-.12))}" stroke-width="2"/>`);
 return poly([[0,6,-.5],[6,6,-.5],[6,6,0],[0,6,0]],mix(floor,-.28))+poly([[6,0,-.5],[6,6,-.5],[6,6,0],[6,0,0]],mix(floor,-.42))
  +`<polygon points="${pts([[0,0],[6,0],[6,6],[0,6]])}" fill="${shade(floor)}"/>${f}<polygon points="${pts([[0,0],[6,0],[6,6],[0,6]])}" fill="none" ${ST}/>`
  +poly([[0,0,0],[0,6,0],[0,6,WALL],[0,0,WALL]],mix(wall,-.1))+poly([[0,0,0],[6,0,0],[6,0,WALL],[0,0,WALL]],wall)+(pattern?both(pattern(shade(mix(wall,-.2)),shade(mix(wall,.3)))):'')
  +poly([[-.25,-.25,WALL],[6,-.25,WALL],[6,0,WALL],[0,0,WALL],[0,6,WALL],[-.25,6,WALL]],mix(wall,.65))};

// ---------- doors ----------
const DW=82,DH=150,SLOT=[['L',5.72],['L',2.86],['R',.3],['R',3.16]];
const middle=i=>{const [w,v]=SLOT[i],p=w==='L'?P(0,v):P(v,0);return [p[0]+DW/2*C,p[1]+(w==='L'?-1:1)*DW/2*S]};
// one line if short, otherwise the two-line split with the shortest longest line
const split=t=>{const w=t.split(' ');if(w.length<2||t.length<9)return [t];
 return w.slice(1).map((_,i)=>[w.slice(0,i+1).join(' '),w.slice(i+1).join(' ')]).sort((a,b)=>Math.max(...a.map(l=>l.length))-Math.max(...b.map(l=>l.length)))[0]};
// Names hang in front of every door, so an open one never hides them. On a small screen (px is how big one unit is drawn) they
// grow until they can be read, and move apart. A door that has learned a name shows it handwritten.
const signs=(ids,o)=>{
 const K=Math.min(1.95,Math.max(1,12.5/16/(o.px||1))),half=Math.max(205,Math.min(300,(o.wide||0)/2-6)),
 S=ids.map((id,i)=>{const {name,soon}=PLACES[id],my=o.signs?.[id],L=split(name),plate=L.length*19+12+(soon?14:0),pw=Math.max(58,...L.map(l=>l.length*9.3+18)),hand=my&&Math.max(58,[...my.t].length*12.5+22);
  return {id,i,my,soon,L,plate,pw,hand,h:(my&&!my.fresh?33:my?Math.max(33,plate):plate)*K,w:(my&&!my.fresh?hand:my?Math.max(hand,pw):pw)*K,x:middle(i)[0],b:middle(i)[1]-DH-19}});
 const [A,B,C1,D]=S;if(!D)return '';                            // left to right: A B | C D. The outer two hang lower
 B.x=Math.min(B.x,213-B.w/2);C1.x=Math.max(C1.x,217+C1.w/2);
 A.x=Math.max(A.x,215-half+A.w/2);D.x=Math.min(D.x,215+half-D.w/2);
 /* a tall outer sign hangs a little lower, so it clears the inner one without leaving the picture */
 for(const [o,n] of [[A,B],[D,C1]])if(Math.abs(o.x-n.x)<(o.w+n.w)/2+4)o.drop=Math.max(0,Math.min(26*K*K,n.b+3-(o.b-o.h)));
 A.b+=A.drop||0;D.b+=D.drop||0;
 if(A.b-A.h<B.b+3)A.x=Math.min(A.x,B.x-B.w/2-4-A.w/2);if(D.b-D.h<C1.b+3)D.x=Math.max(D.x,C1.x+C1.w/2+4+D.w/2);
 return S.map(s=>{const m=middle(s.i)[0],c=Math.min(Math.max(m,s.x-s.w/2+20),s.x+s.w/2-20)-s.x,at=(y,b)=>`<g transform="translate(0 ${y}) scale(${K})">${b}</g>`;
  const card=(w,h,b)=>`<rect x="${-w/2}" width="${w}" height="${h}" rx="9" fill="${s.soon?'#d9d2df':'#fffaf0'}" ${ST}/>${b}`;
  const print=()=>card(s.pw,s.plate,s.L.map((l,j)=>`<text y="${22+j*19}" text-anchor="middle" font-size="16" font-weight="700" fill="${s.soon?'#5a4f70':INK}">${esc(l)}</text>`).join('')+(s.soon?`<text y="${s.plate-8}" text-anchor="middle" font-size="13" font-weight="600" fill="#8a3a2a">Soon</text>`:''));
  const write=()=>card(s.hand,33,`<text class="hand" y="24" text-anchor="middle" font-size="27" font-weight="700" fill="#33415f">${esc(s.my.t)}</text>`);
  return `<g data-sign="${s.id}" transform="translate(${s.x} ${s.b})"><path d="M${c-15} 0v${Math.max(4,12-(s.drop||0))}M${c+15} 0v${Math.max(4,12-(s.drop||0))}" ${ST}/>${!s.my?at(-s.h,print()):s.my.fresh?`<g class="was">${at(-s.plate*K,print())}</g><g class="new">${at(-33*K,write())}</g>`:at(-s.h,write())}</g>`}).join('')};
// A door hangs in a deep frame. a runs along the wall from the hinge, o comes out into the room, z is up.
const W=DW/U,H=DH/U,DEEP=.4,OPEN=2.08,WIDE=2.3,thin=b=>b.replaceAll('stroke-width="2.6"','stroke-width="1.9"');
const q=(i,a,o,z)=>{const [w,v]=SLOT[i];return w==='L'?P(o,v-a,z):P(v+W-a,o,z)};
const quad=(i,l)=>l.map(p=>q(i,...p)).join(' ');
const bar=(i,a,b,o,z,h,f,from=0)=>{const [w,v]=SLOT[i];return thin(w==='L'?box(from,v-b,z,o,b-a,h,f):box(v+W-b,from,z,b-a,o,h,f))};
const hole=i=>quad(i,[[0,0,0],[W,0,0],[W,0,H],[0,0,H]]);
// where the leaf's parts are when it has swung t radians out into the room
const leafAt=(i,t)=>{const k=Math.min(1,t/.2),c=Math.cos(t),n=Math.sin(t),back=-.2*(1-k),T=.2*k;
 const f=(a,z)=>q(i,a*c,a*n+back,z),b=(a,z)=>q(i,a*c+T*n,a*n+back-T*c,z),o=f(0,0),e=f(W,0);
 return {m:`matrix(${(e[0]-o[0])/DW} ${(e[1]-o[1])/DW} 0 1 ${o})`,top:[f(0,H),f(W,H),b(W,H),b(0,H)].join(' '),edge:t>.78?[f(W,0),f(W,H),b(W,H),b(W,0)].join(' '):'',dim:Math.min(.34,.3*n*n+(t>1.57?.06:0))}};
const door=(id,i,lit,t,halo,sign)=>{
 const pl=PLACES[id],base=pl.soon?blend(mix(pl.color,-.25),'#77718c',.5):pl.color,col=shade(base),wood=shade('#fff3dc'),[w]=SLOT[i],[mx,my]=middle(i),g=`door${uid}_${i}`,L=leafAt(i,t),clip=`url(#${g}c)`;
 const hi=mix(col,.38),lo=mix(col,-.34),deep=pl.soon?mix(pl.color,-.5):pl.color;
 // a raised panel: light catches the top and hinge side, shadow falls on the other two
 const raised=(x,y,a,b)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="2" fill="${mix(col,.1)}"/><path d="M${x} ${y+b}V${y}H${x+a}" fill="none" stroke="${hi}" stroke-width="3"/><path d="M${x} ${y+b}H${x+a}V${y}" fill="none" stroke="${lo}" stroke-width="3"/>`;
 const face=`<rect y="${-DH}" width="${DW}" height="${DH}" fill="url(#${g}f)" ${ST}/><path d="M3 -3V${-DH+3}H${DW-3}" fill="none" stroke="${hi}" stroke-width="2.4"/>
  <rect x="14" y="${-DH+14}" width="54" height="52" rx="5" fill="${lo}"/><rect x="18" y="${-DH+18}" width="46" height="44" rx="3" fill="${pl.soon?mix(col,-.35):lit?'#ffe58f':dusk?mix(col,-.3):'#d8effa'}" stroke="${INK}" stroke-width="2"/><path d="M22 ${-DH+50}L46 ${-DH+20}M32 ${-DH+58}L60 ${-DH+24}" stroke="#fff" stroke-width="4" opacity="${pl.soon?.12:.55}"/><path d="M41 ${-DH+18}v44M18 ${-DH+40}h46" stroke="${INK}" stroke-width="2.2"/>
  ${raised(14,-70,24,56)}${raised(44,-70,24,56)}${[-DH+16,-26].map(y=>`<rect x="-3" y="${y}" width="9" height="15" rx="2" fill="#d9a441" stroke="${INK}" stroke-width="1.8"/>`).join('')}
  <rect x="${DW-13}" y="-88" width="9" height="24" rx="4" fill="#d9a441" stroke="${INK}" stroke-width="1.6"/><circle cx="${DW-8.5}" cy="-76" r="6" fill="#ffd04a" ${ST}/><circle cx="${DW-10.5}" cy="-78" r="1.8" fill="#fff"/><rect class="dim" y="${-DH}" width="${DW}" height="${DH}" fill="${INK}" opacity="${L.dim}"/>`;
 const leaf=`<g class="slab" data-t="${t}" data-clip="${clip}" ${t<.02?`clip-path="${clip}"`:''}><polygon class="top" points="${L.top}" fill="${mix(col,.45)}" ${ST}/><polygon class="edge" points="${L.edge}" fill="${lo}" ${ST}/><g class="face" transform="${L.m}">${face}</g></g>`;
 const ends=[q(i,0,0,0),q(i,W,0,0)];
 const defs=`<defs><clipPath id="${g}c"><polygon points="${hole(i)}"/></clipPath><linearGradient id="${g}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(col,.16)}"/><stop offset="1" stop-color="${mix(col,-.12)}"/></linearGradient><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(deep,-.6)}"/><stop offset=".55" stop-color="${mix(deep,-.1)}"/><stop offset="1" stop-color="#ffe9a8"/></linearGradient><linearGradient id="${g}s" gradientUnits="userSpaceOnUse" x1="${mx}" y1="${my}" x2="${mx+(w==='L'?38:-38)}" y2="${my+30}"><stop offset="0" stop-color="#fff1b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff1b8" stop-opacity="0"/></linearGradient></defs>`;
 const cast=`<polygon points="${quad(i,[[-.42,0,0],[W+.5,0,0],[W+.5,0,H+.3],[-.42,0,H+.3]])}" fill="${INK}" opacity=".13"/>`;
 const inside=`<g clip-path="url(#${g}c)"><g class="inside"><polygon points="${hole(i)}" fill="url(#${g})"/></g><polygon points="${quad(i,[[W,0,0],[W,-DEEP,0],[W,-DEEP,H],[W,0,H]])}" fill="${mix(wood,-.3)}" stroke="${INK}" stroke-width="1.8"/><polygon points="${quad(i,[[0,0,0],[W,0,0],[W,-DEEP,0],[0,-DEEP,0]])}" fill="${mix(wood,-.12)}" stroke="${INK}" stroke-width="1.8"/></g>`;
 const frame=bar(i,W,W+.2,.17,0,H,wood)+bar(i,-.2,0,.17,0,H,wood)+bar(i,-.3,W+.3,.26,H,.24,wood);
 const spill=`<polygon class="spill" opacity="${t?1:0}" points="${quad(i,[[.15,.1,0],[W,.1,0],[W+.35,1.5,0],[.7,1.5,0]])}" fill="url(#${g}s)" fill-opacity="${(dusk?.95:.75)}"/>`;
 return `<g data-door="${id}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(pl.name)}${sign?', '+esc(sign.t):''}${pl.soon?', opening soon':''}">${defs}${cast}${spill}${inside}${bar(i,-.12,W+.12,.3,0,.09,mix(wood,-.1))}${frame}${lit?glow(mx-2,my-104,34,.5):''}${halo?glow(mx,my-70,96,.5):''}${leaf}</g>`};
/* a door that isn't open yet only rattles */
const rattle=g=>g.animate([0,-2,2,-1.6,1.2,0].map(x=>({transform:`translate(${x}px,0)`})),{duration:300});
const setDoor=(g,t)=>{const l=g.querySelector(':scope>.slab'),L=leafAt(+g.dataset.i,t),s=(k,a,v)=>l.querySelector(k).setAttribute(a,v);l.dataset.t=t;if(t<.02)l.setAttribute('clip-path',l.dataset.clip);else l.removeAttribute('clip-path');g.querySelector(':scope>.spill').setAttribute('opacity',Math.min(1,t/1.4));s('.top','points',L.top);s('.edge','points',L.edge);s('.face','transform',L.m);s('.dim','opacity',L.dim)};
// swing a door to an angle; a little overshoot gives it weight
const swing=(g,to,ms=260)=>{const from=+g.querySelector(':scope>.slab').dataset.t,t0=performance.now(),id=g.swing=(g.swing||0)+1;
 if(!ms)return setDoor(g,to);
 const step=()=>{if(g.swing!==id||!g.isConnected)return;const p=Math.min(1,(performance.now()-t0)/ms),e=1+2.1*(p-1)**3+1.1*(p-1)**2;setDoor(g,Math.max(0,from+(to-from)*e));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
// bang it shut: slow to leave, fast at the end, and the frame shakes
const slam=(g,ms=150)=>{const from=+g.querySelector(':scope>.slab').dataset.t,t0=performance.now(),id=g.swing=(g.swing||0)+1;
 return new Promise(done=>{const step=()=>{if(g.swing!==id||!g.isConnected)return done();const p=Math.min(1,(performance.now()-t0)/ms);setDoor(g,from*(1-p*p));if(p<1)return requestAnimationFrame(step);
  g.animate([0,-2.5,2,-1.2,0].map(x=>({transform:`translate(${x}px,${Math.abs(x)*.4}px)`})),{duration:190});done()};requestAnimationFrame(step)})};
window.Doors={set:setDoor,swing,slam,rattle,OPEN,WIDE,at:(room,id)=>{const i=PLACES[room]?.doors?.indexOf(id)??-1;if(i<0)return null;const [x,y]=middle(i);return {i,side:SLOT[i][0],foot:[x,y],mid:[x,y-DH/2],hole:hole(i)}}};

// ---------- people and animals ----------
let hand='';                                                                  // the arm that pats the seat is drawn with the sofa, not with the chair
const host=(who,book,waits)=>{const s=Portrait.sit(who,{book,pose:waits?'wait':'pat'});hand=s.arm&&`<g pointer-events="none">${at(2.9,2.6,1.02,s.arm)}</g>`;
 return `<g data-host data-cover="${book}" role="button" tabindex="0" aria-label="Sit and talk with ${esc(PEOPLE[who]?.name||who)}">${at(2.9,2.6,1.02,s.body)}</g>`};
const you=`<g ${ST}><path d="M-27 6C-30 -36 -16 -46 0 -46S30 -36 27 6Z" fill="#ffd04a"/><path d="M-18 -66C-20 -88 -10 -98 2 -98S23 -88 21 -66C20 -50 12 -44 1 -44S-17 -50 -18 -66Z" fill="#5a3426"/></g>`;
const FUR='#9a94b5';
const catSits=`<g ${ST}><path class="tail" d="M10 -4q12 1 9 -11" fill="none" stroke-width="8"/><path d="M10 -4q12 1 9 -11" fill="none" stroke="${FUR}" stroke-width="3.4"/><path d="M-11 0Q-13 -18 0 -20T11 0Z" fill="${FUR}"/><path d="M-4 0q-2 -11 4 -11t4 11z" fill="#fff" stroke-width="1.8"/><path d="M-12 -24L-12 -38L-5 -33H5L12 -38V-24Q10 -15 0 -15T-12 -24Z" fill="${FUR}"/><path d="M-6 -26h.1M6 -26h.1" stroke-width="4.4"/><path d="M-2 -21.500L0 -20L2 -21.500" fill="none" stroke-width="2"/></g>`;
const catSleeps=`<g ${ST}><path d="M-20 0Q-24 -17 -4 -18T20 -3Q20 0 16 0Z" fill="${FUR}"/><path d="M19 -4Q8 -9 -2 -3" fill="none" stroke-width="7"/><path d="M19 -4Q8 -9 -2 -3" fill="none" stroke="${mix(FUR,.25)}" stroke-width="3"/><path d="M-23 -8L-22 -21L-15 -17H-9L-3 -21V-8Q-5 0 -13 0T-23 -8Z" fill="${FUR}"/><path d="M-19 -9q2 2 4 0M-11 -9q2 2 4 0" fill="none" stroke-width="2"/></g>`;
const cat=(p,b=catSits)=>touch('cat','The cat',p[0],p[1]+2,put(p,b));

// ---------- furniture ----------
const chair=(col,person)=>box(1.9,1.6,0,2,.5,2.3,col)+box(1.9,2.1,0,2,1.3,.9,mix(col,.18))+box(1.6,1.6,0,.4,1.8,1.45,col)+person+`<g pointer-events="none">${box(3.85,1.6,0,.4,1.8,1.45,col)}</g>`;
// the seat: your cushion, and the free one that gives way when it is patted
const pad=c=>{const q=(...a)=>P(...a).map(n=>n.toFixed(1)).join(' '),z=.85,[x,y]=P(3.5,4.64,z+.26),X=x.toFixed(1),Y=y.toFixed(1),
  cush=(a,b,k)=>`<g${k?' class="plump"':''} style="transform-origin:${P((a+b)/2,5.2,z).map(n=>n.toFixed(1)+'px').join(' ')}"><path d="M${q(a,5.5,z)}L${q(a,4.34,z+.2)}Q${q(a,4.28,z+.3)} ${q(a+.1,4.28,z+.3)}Q${q((a+b)/2,4.26,z+.38)} ${q(b-.08,4.28,z+.3)}Q${q(b,4.28,z+.28)} ${q(b,4.4,z+.28)}L${q(b,5.5,z+.28)}Z" fill="${shade(c)}"/><path d="M${q(a+.2,4.46,z+.3)}Q${q((a+b)/2,4.42,z+.36)} ${q(b-.2,4.46,z+.3)}" fill="none" stroke="${shade(mix(c,.4))}" stroke-width="2.6"/></g>`;
 return `<g class="pad" ${ST}>${cush(2.04,3.1)}${cush(3.1,4.28,1)}<g class="flat"><ellipse cx="${X}" cy="${Y}" rx="12.5" ry="6" fill="${shade(mix(c,-.32))}" stroke="none"/></g><path class="puff" style="transform-origin:${X}px ${Y}px" d="M${x-15} ${y-4}l-6 -4M${x+13} ${y-7}l5 -5M${x+17} ${y}l7 -1M${x+13} ${y+6}l5 4" fill="none" stroke-width="3"/></g>`};
const sofa=col=>box(2,4.3,0,2.3,1.1,.85,col)+box(1.65,4.3,0,.4,1.5,1.25,mix(col,-.15))+pad(mix(col,.12))+hand+`<g data-you>${at(2.62,5.15,.92,Walker.seated())}</g>`+box(2,5.4,0,2.3,.4,1.5,col)+box(4.3,4.3,0,.4,1.5,1.25,mix(col,-.15));
// the furniture in named groups, so the walk (together.js) can put people behind it and in front of it. Any room gets this by itself
const pc=(n,b)=>b?`<g data-p="${n}">${b}</g>`:'';
const rug=(f,l)=>{const [x,y]=P(3.5,3.7);return `<ellipse cx="${x}" cy="${y}" rx="106" ry="58" fill="${shade(f)}" ${ST}/><ellipse cx="${x}" cy="${y}" rx="86" ry="46" fill="none" stroke="${shade(l)}" stroke-width="4"/>`};
const mug=(f='#fff')=>`<g ${ST}><path d="M9 -13q10 0 7 7q-3 4 -9 2" fill="none"/><path d="M-10 -16H10V-4Q8 3 0 3T-10 -4Z" fill="${f}"/></g>`;
const pot=(leaf,f,k=1)=>`<g transform="scale(${k})" ${ST}><g fill="${shade(leaf)}"><path d="M0 -14Q-24 -20 -22 -40Q-4 -36 0 -14ZM0 -14Q24 -22 23 -42Q3 -38 0 -14ZM0 -14Q-10 -38 1 -56Q11 -38 0 -14Z"/></g><path d="M-12 -17H12L9 0H-9Z" fill="${shade(f)}"/></g>`;
const flame=`<g ${ST}><path d="M-5 0v-15h10v15z" fill="#fffaf0"/><path d="M0 -16q-6 -8 0 -15q6 7 0 15z" fill="#ffb13b"/></g>`;
const bulb=(on,c='#ffd04a')=>on?c:shade('#b9b2c4');

// lamps: each gives [svg, x, y of the light]
const tableLamp=(x,y,z,on)=>{const p=P(x,y,z);return [touch('lamp','Lamp',p[0],p[1]+2,put(p,`<g ${ST}><path d="M-9 0h18M0 0v-20" stroke-width="4.4"/><circle cy="-10" r="6.500" fill="#4fa79b"/><path d="M-10 -44H10L17 -20H-17Z" fill="${bulb(on)}"/></g>`),44,50),p[0],p[1]-28]};
const floorLamp=on=>{const [x,y]=P(.9,.9);return [touch('lamp','Lamp',x,y-90,`<g ${ST}><path d="M${x} ${y}V${y-110}" stroke-width="4.6"/><path d="M${x-11} ${y-132}h22l10 27h-42z" fill="${bulb(on)}"/></g>`,46,48),x,y-112]};
const lantern=on=>[touch('lamp','Paper lantern',215,336,`<g ${ST}><path d="M215 182V284"/><ellipse cx="215" cy="306" rx="19" ry="21" fill="${bulb(on,'#ffe1a0')}"/><path d="M200 294q15 5 30 0M196 306q19 6 38 0M200 318q15 5 30 0" fill="none" stroke-width="1.8" stroke="#a8568c"/><path d="M208 285h14M208 327h14" stroke-width="4"/></g>`,44,56),215,306];
const shadeLamp=(x,y,on,k=1,c='#ffd04a')=>`<g transform="translate(${x} ${y}) scale(${k})" ${ST}><path d="M-6 0q6 9 12 0" fill="${on?'#fff3c4':'#8d88a6'}"/><path d="M-17 0Q-14 -21 0 -22Q14 -21 17 0Z" fill="${bulb(on,c)}"/></g>`;
const cafeLamps=on=>[touch('lamp','Hanging lamps',215,336,`<path d="M215 182V276M200 284L215 276L231 292" fill="none" ${ST}/>${shadeLamp(200,304,on,.85)}${shadeLamp(231,312,on,.85,'#ff9f6b')}${shadeLamp(215,334,on,.85)}<path d="M215 276V315" ${ST}/>`,56,66),215,316];
const pan=(x,l,f)=>`<path d="M${x} 286v${l}" stroke-width="4"/><circle cx="${x}" cy="${290+l+8}" r="9.500" fill="${shade(f)}"/><circle cx="${x}" cy="${290+l+8}" r="5.500" fill="none" stroke-width="1.600"/>`;
const potRack=on=>[touch('lamp','Kitchen lamp',215,336,`<g ${ST}><path d="M215 182V286M186 286H244" stroke-width="4"/>${pan(190,12,'#5f6680')}${pan(241,16,'#e08a5a')}</g>${shadeLamp(215,314,on,.9,'#ff8f73')}`,40,60),215,316];

const bulbs=on=>{ // two drooping strings along the wall tops
 const line=(u,v)=>{const m=[(u[0]+v[0])/2,(u[1]+v[1])/2+22],q=(t,k)=>(1-t)**2*u[k]+2*t*(1-t)*m[k]+t*t*v[k];
  return `<path d="M${u}Q${m} ${v}" fill="none" stroke="${INK}" stroke-width="2.4"/>`+[.1,.26,.42,.58,.74,.9].map(t=>`${on?`<circle cx="${q(t,0)}" cy="${q(t,1)+6}" r="11" fill="#ffd98a" opacity=".4"/>`:''}<circle cx="${q(t,0)}" cy="${q(t,1)+6}" r="4.6" fill="${bulb(on,'#ffe9a8')}" stroke="${INK}" stroke-width="2"/>`).join('')};
 return line(P(0,6,5.9),P(0,0,5.9))+line(P(0,0,5.9),P(6,0,5.9))};
const stove=()=>box(4.7,1.6,0,.9,.9,1.05,'#f4efe4')+`<g transform="matrix(${C} ${S} 0 1 ${P(4.7,2.5,0)})"><rect x="5" y="-26" width="22" height="19" rx="2" fill="#ffb13b" ${ST}/><path d="M7 -32h.1M16 -32h.1M25 -32h.1" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`
 +at(5.15,2.05,1.05,`<g ${ST}><path d="M-17 -10h34" stroke-width="5"/><path d="M-13 -16H13V-3Q11 3 0 3T-13 -3Z" fill="#e8674f"/><path d="M-14 -16Q0 -25 14 -16Z" fill="#f08a72"/><circle cy="-22" r="2.600" fill="#ffd04a"/><path class="steam" d="M-5 -29q-4 -5 0 -9t0 -8M6 -29q-4 -4 0 -8" fill="none" stroke="#fff" opacity=".85"/></g>`);
const shelves=()=>{ // a low bookcase, books facing the front
 const books=(z,cols)=>`<g transform="matrix(${C} ${-S} 0 1 ${P(5.6,2.6,z)})">${cols.map((c,i)=>`<rect x="${3+i*7}" y="${-17+(i%3)*2}" width="6.500" height="${17-(i%3)*2}" fill="${shade(c)}" stroke="${INK}" stroke-width="1.800"/>`).join('')}</g>`;
 const f='#a9653f',back=z=>poly([[5.6,1.5,z],[5.6,2.6,z],[5.6,2.6,z+.56],[5.6,1.5,z+.56]],'#6e3f2a');
 return box(4.8,1.4,0,.8,1.25,1.4,f)+back(.1)+books(.1,['#e8674f','#ffd04a','#4fa79b','#5d6fc0','#e08ab0'])+back(.76)+books(.76,['#5d6fc0','#58b37c','#fffaf0','#e8674f','#ffd04a'])+at(5.2,2,1.4,pot('#58b37c','#fffaf0',.6))};
const cafeTable=()=>{const [x,y]=P(5.15,2.05);
 return `<g ${ST}><path d="M${x} ${y}V${y-28}" stroke-width="6"/><ellipse cx="${x}" cy="${y}" rx="11" ry="5.500" fill="#5a3b46"/><ellipse cx="${x}" cy="${y-28}" rx="25" ry="13" fill="${shade('#fffaf0')}"/><path d="M${x-25} ${y-28}q25 28 50 0" fill="${shade('#e8674f')}"/><ellipse cx="${x}" cy="${y-29}" rx="25" ry="13" fill="${shade('#f08a72')}"/></g>${put([x-3,y-28],flame)}${put([x+13,y-28],`<g transform="scale(.6)">${mug()}</g>`)}${glow(x-3,y-52,34,.6)}`};
const curtains=()=>{const c=shade('#e3a6cf'),d=mix(c,-.18);
 return `<g ${ST}><path class="curtain" d="M29 284Q34 380 9 512Q22 520 36 508Q40 380 37 282Z" fill="${c}"/><path d="M33 296Q34 400 22 512" fill="none" stroke="${d}"/><path class="curtain" d="M401 284Q396 380 421 512Q408 520 394 508Q390 380 393 282Z" fill="${c}"/><path d="M397 296Q396 400 408 512" fill="none" stroke="${d}"/>
 <path d="M198 194Q202 300 196 420H214V184Z" fill="${c}"/><path d="M232 194Q228 300 234 420H216V184Z" fill="${mix(c,.15)}"/><path d="M206 192V410M224 192V410" stroke="${d}"/></g>`};
const railing=()=>{const a=x=>P(x,6,0),b=x=>P(x,6,.72),col=shade('#f3d3e6');let o='';
 for(let x=1.95;x<5.2;x+=.4)o+=`<path d="M${a(x)}L${b(x)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${a(x)}L${b(x)}" stroke="${col}" stroke-width="2.4"/>`;
 return `<g pointer-events="none">${o}<path d="M${b(1.85)}L${b(5.25)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${b(1.85)}L${b(5.25)}" stroke="${col}" stroke-width="4" stroke-linecap="round"/></g>`};
const sideTable=(x,y,h,col)=>box(x,y,0,.8,.8,h,col);

// ---------- wall patterns: d is a darker wall, l a lighter one ----------
const WALLS={
 dado:(d,l)=>`<path d="M1.500 -72H214.500V-1H1.500Z" fill="${d}" opacity=".6"/><path d="M0 -72H216" stroke="${l}" stroke-width="5"/>`,
 tiles:(d,l)=>`<path d="M1.500 -90H214.500V-1H1.500Z" fill="${l}" opacity=".8"/><path d="${each(11,i=>`M${18*i+18} -90V-1`)}${each(5,i=>`M1 ${-18*i-18}H215`)}" stroke="${d}" stroke-width="1.600"/>`,
 bricks:(d)=>`<path d="${[[10,-205],[92,-200],[180,-206],[4,-150],[96,-182],[190,-60],[98,-40],[97,-110],[200,-150],[60,-208],[150,-190]].map(([x,y])=>`M${x} ${y}h17v9h-17z`).join('')}" fill="${d}" opacity=".75"/>`,
 stripes:(d,l)=>`<path d="${each(12,i=>`M${18*i+9} -218V-1`)}" stroke="${l}" stroke-width="6" opacity=".55"/>`,
 dusk:(d,l)=>`<path d="M1.500 -218H214.500V-120Q108 -165 1.500 -120Z" fill="${d}" opacity=".6"/>`};

const leafy=(d,l)=>each(34,i=>{const x=8+(i*53)%204,y=-10-(i*37)%200;return `<path d="M${x-9} ${y}q4 -11 9 -3q6 -8 10 3" fill="none" stroke="${i%3?d:l}" stroke-width="3.4" stroke-linecap="round"/>`})+each(9,i=>{const x=12+(i*71)%196,y=-24-(i*59)%176;return `<circle cx="${x}" cy="${y}" r="4.4" fill="${['#ffc4da','#fffaf0','#ffd04a'][i%3]}" stroke="${INK}" stroke-width="1.500"/>`});
// ---------- what makes each room its own place ----------
const LOOK={
 hall:{wall:'#cdbbec',floor:'#e2ad7c',pattern:WALLS.dado,rug:['#f3d9ef','#d9a9d2'],chair:'#7c5cbf',sofa:'#4fa79b',book:'#4c8fd6',lamp:on=>tableLamp(5.4,4.4,.8,on),cat:()=>cat(P(5.5,2.75)),
  side:o=>sideTable(4.75,1.65,.95,'#d99a62')+at(5.15,2.05,.95,mug()),
  front:()=>sideTable(5,4,.8,'#d99a62')},
 kitchen:{wall:'#a9d3e6',floor:'#fdf6e6',tile:'#8fb9d6',pattern:WALLS.tiles,rug:['#ffd9cf','#e8674f'],chair:'#e8a13f',sofa:'#d9604a',book:'#58b37c',lamp:potRack,cat:()=>cat(P(5.75,3.05)),
  side:o=>stove()+sideTable(5,4,.8,'#c98a4f')+at(5.4,4.4,.8,mug('#ffd04a'))},
 garden:{wall:'#79b56c',floor:'#b5d97f',pattern:leafy,rug:['#fff3dc','#e8674f'],chair:'#b98a52',sofa:'#4f8f88',book:'#f0b93a',lamp:floorLamp,top:bulbs,cat:()=>cat(P(5.5,5.4)),
  side:o=>at(4.3,1.35,0,pot('#4f9a6b','#e8674f',1))+at(4.75,1.9,0,pot('#6bb37c','#ffd04a',.8))+at(5.5,2.5,0,pot('#3f8f68','#fffaf0',.75))+sideTable(5,4,.8,'#c98a4f')+at(5.4,4.4,.8,mug('#fff'))},
 rel:{wall:'#f0a58c',floor:'#c98256',pattern:WALLS.dado,rug:['#ffe3cf','#e8a98f'],chair:'#b5483f',sofa:'#8b5a9e',book:'#e8674f',lamp:floorLamp,top:bulbs,cat:()=>cat(P(5.45,4.4)),
  side:()=>at(4.05,1.3,0,pot('#4f9a6b','#fffaf0',1))+sideTable(4.8,1.75,.8,'#a9653f')+at(5.2,2.15,.8,mug('#ffd04a'))},
 family:{wall:'#a9d8bd',floor:'#fbf1dc',tile:'#e9b48a',pattern:WALLS.tiles,rug:['#ffe08a','#e8674f'],chair:'#d9604a',sofa:'#c98a4f',book:'#58b37c',lamp:potRack,side:stove},
 dating:{wall:'#4f62a3',floor:'#e9e2ee',tile:'#8d86ad',pattern:WALLS.bricks,rug:['#2f3d74','#7f8fd0'],chair:'#8a4a3a',sofa:'#b5483f',book:'#5d6fc0',lamp:cafeLamps,side:cafeTable},
 partner:{wall:'#f1c27a',floor:'#b9703f',pattern:WALLS.stripes,rug:['#fff0cf','#d98a4f'],chair:'#4f7f7a',sofa:'#c9604a',book:'#f0b93a',lamp:floorLamp,side:shelves,sofaCat:1},
 sex:{wall:'#7d4a80',floor:'#c59ab0',pattern:WALLS.dusk,rug:['#f0cfe2','#a8568c'],chair:'#3f7f7a',sofa:'#5b4a8c',book:'#a8568c',lamp:lantern,behind:curtains,side:()=>at(4.8,1.75,0,pot('#3f8f68','#e8a05f',1.05))+at(5.35,2.3,0,pot('#6bb37c','#fffaf0',.75)),chairCat:1,end:railing}};

// ---------- the season, resting lightly on the walls ----------
const season=(s,dark)=>{
 const top=(t,side)=>side?P(6*t,-.12,WALL):P(-.12,6*t,WALL),spots=(n,f)=>[0,1].map(w=>each(n,i=>f(...top((i+.5)/n,w),i+w*n))).join('');
 const leaf=(x,y,r,c)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M-7 0Q0 -8 8 0Q0 8 -7 0Z" fill="${c}" stroke="${INK}" stroke-width="1.8"/>`;
 let o='';
 if(s==='winter'){const l=P(-.25,6,WALL),m=P(-.25,-.25,WALL),r=P(6,-.25,WALL);let d=`M${l}Q${l[0]-3} ${l[1]-10} ${l[0]+9} ${l[1]-12}Q120 ${(l[1]+m[1])/2-17} ${m[0]} ${m[1]-11}Q310 ${(r[1]+m[1])/2-17} ${r[0]-9} ${r[1]-12}Q${r[0]+3} ${r[1]-10} ${r}`;
  for(const [a,b] of [[r,m],[m,l]])for(let i=0;i<4;i++){const x=(b[0]-a[0])/4,y=(b[1]-a[1])/4;d+=`q${x/2} ${y/2+(i%2?9:5)} ${x} ${y}`}
  o=`<path d="${d}Z" fill="#fff" ${ST}/>`+[[20,240],[60,210],[110,184],[330,196],[380,226],[412,262],[14,420],[416,430],[40,580],[388,574]].map(([x,y],i)=>`<circle class="flake" cx="${x}" cy="${y}" r="${i%2?3:4}" fill="#fff" stroke="#b9c6e6" stroke-width="1"/>`).join('')}
 if(s==='spring')o=`<path d="M${P(-.12,6,WALL)}Q70 238 128 ${P(-.12,2.8,WALL)[1]-4}M70 250q4 -14 16 -18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`+[[36,276],[56,256],[72,250],[88,231],[100,234],[126,226]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?.85:1.1})"><path d="${each(5,k=>{const a=k*1.257-1.57,X=5*Math.cos(a),Y=5*Math.sin(a);return `M${X-3.6} ${Y}a3.600 3.600 0 1 0 7.200 0a3.600 3.600 0 1 0 -7.200 0`})}" fill="#ffc4da" stroke="${INK}" stroke-width="1.500"/><circle r="2.600" fill="#ffd04a"/></g>`).join('')+[[14,330],[22,440],[60,570],[360,212],[408,420],[372,590]].map(([x,y],i)=>`<ellipse class="petal" transform="translate(${x} ${y}) rotate(${i*40})" rx="5" ry="3" fill="#ffc4da" stroke="${INK}" stroke-width="1.200"/>`).join('');
 if(s==='summer')o=spots(7,(x,y,i)=>i>3&&i<10?'':leaf(x,y+2,i*50,i%2?'#6bb37c':'#4f9a6b')+leaf(x+(i<7?-6:6),y+12,80,'#58b37c'))+(dark?[[18,350],[40,240],[96,196],[330,190],[392,232],[414,380],[24,470],[60,586],[380,570],[404,500],[300,628]].map(([x,y])=>`<g class="firefly"><circle cx="${x}" cy="${y}" r="9" fill="#ffe98a" opacity=".3"/><circle cx="${x}" cy="${y}" r="3" fill="#fff3a8"/></g>`).join(''):'');
 if(s==='autumn'){const c=['#e8674f','#f0b93a','#d9824a'];o=spots(7,(x,y,i)=>i%3===1?'':leaf(x,y,i*47,c[i%3])+leaf(x+7,y+3,i*80+30,c[(i+1)%3]))+[[16,360],[30,470],[70,590],[120,628],[404,350],[412,470],[360,600],[310,626]].map(([x,y],i)=>`<g class="leaf">${leaf(x,y,i*55,c[i%3])}</g>`).join('')}
 return `<g pointer-events="none">${o}</g>`};

// ---------- your own room ----------
const mine=(o,on)=>{
 // one notebook for each topic, standing on two shelves round the corner. Its little picture is the thing on that person's shelf when you talk
 const spots=[];for(const z of [4.45,2.8])for(const w of [0,1])for(const k of w?[1.35,2.6,3.85,5.1]:[5.1,3.85,2.6,1.35])spots.push([w,k,z]);
 const board=(z,w)=>w?box(.5,0,z-.14,5.3,.6,.14,'#c98a4f'):box(0,.5,z-.14,.6,5.3,.14,'#c98a4f');
 const note=(id,i)=>{const [w,k,z]=spots[i],q=PLACES[id],/* the one from the last talk leans out of the shelf a little */out=id===o.last,p=(a,h,o=0)=>{const y=.3+o+(out?.12+h*.24:0);return w?P(k+a,y,z+h):P(y,k+a,z+h)},c=q.color||'#a58fd0',f=(a,b,d,e,col)=>`<path d="M${p(a,d)}L${p(b,d)}L${p(b,e)}L${p(a,e)}Z" fill="${col}" ${ST}/>`,m=p(0,.3,.02),
   /* its little picture lies on the cover, so it leans with it */[o0,ox,oy]=[p(0,0),p(w?1:-1,0),p(0,1)],lie=out?`matrix(1 ${(ox[1]-o0[1])/(ox[0]-o0[0])} ${(o0[0]-oy[0])/U} ${(o0[1]-oy[1])/U} ${m})`:`translate(${m}) skewY(${w?30:-30})`,
   side=out?`<path d="M${p(.47,0)}L${p(.47,0,-.22)}L${p(.47,1.33,-.22)}L${p(.47,1.33)}Z" fill="#f0dfbd" ${ST}/>`:'';
  return `<g data-book="${id}"${out?' data-out="1"':''} role="button" tabindex="0" aria-label="${esc(q.name)} notebook">${side}<path d="M${p(-.47,1.33)}L${p(-.47,1.33,-.22)}L${p(.47,1.33,-.22)}L${p(.47,1.33)}Z" fill="#fffaf0" ${ST}/>${f(-.47,.47,0,1.33,c)}${f(-.47,-.32,0,1.33,mix(c,-.2))}<g transform="${lie} scale(.62)"><circle cy="-21" r="25" fill="#fffaf0" opacity=".9"/>${Keepsake(q.keep||PLACES[q.doors[0]].keep)}</g></g>`};
 const row=z=>[0,1].map(w=>board(z,w)).join('')+o.books.filter(id=>id!=='hall').map((id,i)=>spots[i][2]===z?note(id,i):'').join('');
 const lamp=tableLamp(5.35,.8,.85,on),rugAt=`cx="186" cy="534"`;
 const bed=box(2.3,.25,0,2.2,.3,1.75,'#a9714b')+box(2.3,.55,0,2.2,3,.7,'#fff3dc')+box(2.55,.7,.7,1.7,.7,.28,'#ffffff')+box(2.3,1.6,.7,2.2,1.95,.22,'#7fb6e8')+box(2.3,1.6,.92,2.2,.4,.06,'#fff3dc')+box(2.3,3.55,0,2.2,.18,1.05,'#a9714b');
 return {lamp,body:row(4.45)+row(2.8)+`<ellipse ${rugAt} rx="90" ry="44" fill="${shade('#ffe3cf')}" ${ST}/><ellipse ${rugAt} rx="73" ry="34" fill="none" stroke="${shade('#e8674f')}" stroke-width="4"/>`
  +at(.75,3.6,0,pot('#4f9a6b','#e8674f',.95))+bed+cat(P(3.4,2.75,1),catSleeps)+box(4.95,.4,0,.8,.8,.85,'#d99a62')+lamp[0]
  +box(1.6,4.55,0,1.3,1.1,.4,'#8b5a9e')+at(2.25,5.1,.42,you)+(o.books.includes('hall')?`<g data-book="hall" role="button" tabindex="0" aria-label="Just talking notebook">${box(3.35,4.75,0,1,.75,.13,'#fffaf0')}${box(3.3,4.7,.13,1.1,.85,.05,'#a58fd0')}</g>`:'')+at(5.3,3.6,0,mug('#ffd04a'))}};

window.Room=(id,opts={})=>{
 const o={who:PLACES[id]?.who,time:'day',season:'summer',lit:{},books:[],lamp:true,...opts},on=o.lamp!==false;
 const dark=o.time==='evening'||o.time==='night',L=LOOK[o.scene]||LOOK[id];
 uid++;dusk=dark?(o.time==='night'?.24:.13)+(on?0:.12):0;
 const warm=l=>on?glow(l[1],l[2],dark?112:58,dark?.5:.36):'';
 const trim=season(o.season,dark);                        // behind the signs, so names stay readable
 let body;
 if(!L){const m=mine(o,on);body=shell('#cdbbec','#d9a06a')+trim+m.body+warm(m.lamp)}
 else{
  const some=PLACES[id].doors.some(d=>PLACES[d].soon),lamp=L.lamp(on),corner=L.front?'':lamp[0];       // the hall lamp stands on its own table at the front
  // the doors in the corner are drawn last, so they swing out in front of the others
  body='<g class="far">'+shell(L.wall,L.floor,L.tile,L.pattern)+(L.behind?.()||'')+(L.top?.(on)||'')+trim+[0,3,1,2].map(i=>door(PLACES[id].doors[i],i,o.lit[PLACES[id].doors[i]],o.open&&!PLACES[PLACES[id].doors[i]].soon?OPEN:0,o.open&&some&&!PLACES[PLACES[id].doors[i]].soon,o.signs?.[PLACES[id].doors[i]])).join('')+(o.bare?'':signs(PLACES[id].doors,o))
   +pc('corner',corner&&corner+warm(lamp))+rug(...L.rug)+'</g><g class="near">'+pc('seat',(L.seat||chair)(L.chair,host(o.who,o.book||L.book,!!o.book)))
   +pc('mid',L.chairCat?cat(P(4.05,2.7,1.45)):'')+pc('side',L.side(o))+pc('sofa',sofa(L.sofa))+pc('rest',(L.sofaCat?cat(P(4.5,5,1.25)):'')+(L.front?L.front()+lamp[0]+warm(lamp):'')+(L.cat?.()||'')+(L.end?.()||''))+'</g>'}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 158 414 496"><defs><radialGradient id="glow${uid}"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc56b" stop-opacity=".38"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="215" cy="634" rx="172" ry="18" fill="${dark?'#0d0f2b':INK}" opacity="${dark?.4:.17}"/>${body}</svg>`};

/* the same tools, for the rooms in rooms-more.js */
Room.kit={LOOK,WALLS,P,C,S,poly,box,at,onL,onR,put,each,glow,touch,shade,pot,mug,flame,bulb,bulbs,cat,catSleeps,shadeLamp,floorLamp,tableLamp,sideTable,night:()=>dusk>0};
})();
