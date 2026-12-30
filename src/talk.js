// The close-up conversation. TalkScene(id, {who, mood, time, season, lamp, tea, wide}) returns a full <svg> string.
// Everything is drawn in a 430 x 645 space; the scenery carries on to either side so a wide crop still works.
(()=>{
let uid=0;
const S=`stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
const at=(x,y,b,k=1)=>`<g transform="translate(${x} ${y})${k===1?'':` scale(${k})`}">${b}</g>`;
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const band=(y,h,f)=>`<rect x="-420" y="${y}" width="1270" height="${h}" fill="${f}" stroke="none"/>`;
const rule=(y,w=3.6)=>`<path d="M-210 ${y}H640" stroke-width="${w}"/>`;

// ---------- the view outside ----------
const TREES={winter:'#e9eff8',spring:'#f3b6c6',summer:'#5fa868',autumn:'#df8f48'};
const falling=(x,y,w,h,o)=>{
 const spot=i=>[Math.round(x+(i+1)*.7549%1*w),Math.round(y+(i+1)*.5698%1*h)],n=Math.round(w*h/3400)+5;
 if(o.wet)return `<g class="rain" stroke="#b4cdf5" stroke-width="2.6" opacity=".8">${times(n*2,i=>{const [a,b]=spot(i);return `<path d="M${a} ${b}l-5 17"/>`})}</g>`;
 const draw={winter:(a,b,i)=>`<circle cx="${a}" cy="${b}" r="${i%3?2.4:3.6}" fill="#fff"/>`,
  spring:(a,b,i)=>`<ellipse cx="${a}" cy="${b}" rx="4" ry="2.4" fill="#ffc9d6" transform="rotate(${i*50} ${a} ${b})"/>`,
  autumn:(a,b,i)=>`<path d="M${a} ${b}q6 -7 12 0q-6 6 -12 0z" fill="${i%2?'#e8743b':'#f0b93a'}" transform="rotate(${i*47} ${a} ${b})"/>`}[o.season];
 return draw?`<g class="${o.season}" stroke="none">${times(n,i=>draw(...spot(i),i))}</g>`:''};
const view=(x,y,w,h,o,town)=>{
 const sky=SKY[o.time],g='tg'+(++uid),b=y+h,dim=c=>sky.dark?mix(c,o.time==='night'?-.62:-.36):c,tree=dim(TREES[o.season]);
 const stars=o.time==='night'&&!o.wet?`<g fill="#fff" stroke="none">${times(9,i=>`<circle cx="${x+(i*67+20)%w}" cy="${y+(i*37+12)%(h*.6)}" r="${i%2?1.5:2.3}"/>`)}</g>`:'';
 const haze=o.season==='summer'&&!o.wet?`<ellipse cx="${x+w*.3}" cy="${b-46}" rx="${w*.7}" ry="42" fill="#ffd98a" opacity="${o.time==='night'?.16:.5}" stroke="none"/>`:'';
 const land=town?`<g stroke="none" fill="${dim('#8fa3bd')}">${times(Math.ceil(w/44),i=>{const t=46+(i*37)%50;return `<rect x="${x+i*44}" y="${b-t}" width="45" height="${t}"/>`})}</g><g stroke="none" fill="${sky.dark?'#ffd98a':'#e6f1f5'}">${times(Math.ceil(w/22),i=>`<rect x="${x+8+i*22}" y="${b-34-(i*13)%22}" width="9" height="11" opacity="${i%3?.85:.3}"/>`)}</g>`
  :`<path d="M${x-9} ${b}v-34q${w*.3} -34 ${w*.55} -10t${w*.5} -6v60z" fill="${dim(o.season==='winter'?'#dfe8f3':'#8fc08a')}" stroke="none"/>`;
 const woods=`<g stroke="none" fill="${tree}">${times(Math.ceil(w/40),i=>`<circle cx="${x+10+i*40}" cy="${b-16-(i*17)%14}" r="${20+(i*7)%9}"/>`)}</g>`;
 return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.wet?mix(sky.top,-.2):sky.top}"/><stop offset="1" stop-color="${o.wet?mix(sky.low,-.16):sky.low}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})" stroke="none"/>${stars}${haze}${land}${woods}${falling(x,y,w,h,o)}`};
// a window: bars = [upright bars, crossbar height as a share]
const win=(x,y,w,h,o,{arch=0,bars=[1,.42],town=0,frame='#fff8e8'}={})=>{
 const id='tw'+(++uid),d=arch?`M${x} ${y+h}V${y+w/2.4}Q${x} ${y} ${x+w/2} ${y}T${x+w} ${y+w/2.4}V${y+h}Z`:`M${x+8} ${y}H${x+w-8}q8 0 8 8V${y+h}H${x}V${y+8}q0 -8 8 -8Z`;
 let b=`M${x} ${y+h*bars[1]}H${x+w}`;for(let i=1;i<=bars[0];i++)b+=`M${x+w*i/(bars[0]+1)} ${y}V${y+h}`;
 return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="none" stroke-width="17"/><path d="${d}" fill="none" stroke="${frame}" stroke-width="10.5"/><g clip-path="url(#${id})">${view(x,y,w,h,o,town)}<path d="${b}" fill="none" stroke-width="9"/><path d="${b}" fill="none" stroke="${frame}" stroke-width="3.6"/></g><path d="${d}" fill="none" stroke-width="3"/>`};

// ---------- things on the wall and the sill; origin is the bottom centre unless noted ----------
const pic={hills:'<path d="M-14 12l10 -14l8 8l5 -6l8 12z" fill="#58b37c" stroke-width="2"/><circle cx="8" cy="-10" r="4" fill="#ffd04a" stroke-width="2"/>',pair:'<g stroke-width="2"><path d="M-15 14q0 -13 8 -13t8 13zM0 14q0 -13 8 -13t8 13z" fill="#8b7ac0"/><circle cx="-7" cy="-5" r="5.5" fill="#c98d63"/><circle cx="8" cy="-5" r="5.5" fill="#f0c4a4"/></g>',sun:'<circle r="7" fill="#f0b93a" stroke-width="2.4"/><path d="M0 -14v3M0 11v3M-14 0h3M11 0h3M-10 -10l2 2M8 8l2 2M10 -10l-2 2M-8 8l-2 2" stroke-width="2.4"/>',house:'<path d="M-10 13V-2L0 -11L10 -2V13Z" fill="#e8674f" stroke-width="2.4"/><path d="M-3 13V4h6v9" fill="#fff" stroke-width="2"/>',shape:'<circle cx="-4" cy="-3" r="9" fill="#e8674f" stroke="none"/><path d="M-2 14a11 11 0 0 1 16 -14z" fill="#4c8fd6" stroke="none"/>',disc:'<circle r="13" fill="#2b2238"/><circle r="4.5" fill="#ffd04a" stroke="none"/>',none:''};
const frame=(x,y,p,c='#fff8e8',tilt=0,w=48,h=46)=>`<g transform="translate(${x} ${y}) rotate(${tilt})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${-w/2+6}" y="${-h/2+6}" width="${w-12}" height="${h-12}" fill="#e8eef2" stroke-width="2"/>${pic[p]}</g>`;
const paper=(x,y,p,tilt)=>`<g transform="translate(${x} ${y}) rotate(${tilt})"><rect x="-19" y="-20" width="38" height="40" fill="#fffaf0" stroke-width="2.4"/>${pic[p]}<circle cy="-19" r="3.4" fill="#e8674f" stroke-width="2"/></g>`;
const clock=(x,y)=>at(x,y,'<circle r="24" fill="#fff"/><path d="M0 0V-13M0 0L9 5" fill="none"/><circle r="2" fill="#2b2238" stroke="none"/>');
const plant=(x,y,pot='#e8674f',k=1)=>at(x,y,`<path d="M0 -24C-24 -28 -28 -50 -22 -60C-8 -54 -2 -42 0 -24C-4 -50 2 -68 10 -74C18 -58 12 -38 0 -24C10 -44 22 -50 32 -48C30 -34 18 -24 0 -24Z" fill="#58a36c"/><path d="M-16 -26H16L12 0H-12Z" fill="${pot}"/>`,k);
const hanging=(x,y)=>at(x,y,`<path d="M-15 0L0 -260L15 0" fill="none" stroke-width="2.2"/><path d="M-18 6C-34 14 -28 40 -34 52C-18 48 -10 28 -6 14C-8 36 -2 50 2 60C12 46 8 26 6 12C14 28 22 38 34 42C34 24 28 10 16 4Z" fill="#58a36c"/><path d="M-19 -2H19Q16 20 0 20T-19 -2Z" fill="#fff3e0"/>`);
const shelf=(x,y,w,c='#a9653f')=>`<path d="M${x-w/2} ${y}h${w}v9h${-w}z" fill="${c}"/>`;
const jar=(x,y,c)=>at(x,y,`<rect x="-10" y="-26" width="20" height="26" rx="4" fill="#eaf4f4"/><path d="M-10 -15H10V-4q0 4 -4 4H-6q-4 0 -4 -4z" fill="${c}" stroke-width="2.2"/><rect x="-8" y="-33" width="16" height="7" rx="2" fill="#d99a62"/>`);
const cup=(x,y,c)=>at(x,y,`<path d="M-9 -16H9V-4q0 4 -5 4h-8q-5 0 -5 -4z" fill="${c}"/><path d="M9 -13q8 0 6 6q-2 3 -6 2" fill="none"/>`);
const plate=(x,y,c)=>at(x,y-15,`<circle r="15" fill="#fff"/><circle r="8" fill="${c}" stroke-width="2"/>`);
const books=(x,y,a)=>{let p=x,o='';a.forEach(([w,h,c])=>{o+=`<rect x="${p}" y="${y-h}" width="${w}" height="${h}" rx="1.5" fill="${c}" stroke-width="2.6"/>`;p+=w});return o};
const bunting=(x,y,w,n)=>`<path d="M${x} ${y}Q${x+w/2} ${y+26} ${x+w} ${y}" fill="none" stroke-width="2.4"/>${times(n,i=>{const t=(i+.5)/n,a=x+w*t,b=y+52*t*(1-t);return `<path d="M${a-10} ${b-1}h20l-10 19z" fill="${['#e8674f','#ffd04a','#4c8fd6','#58b37c'][i%4]}" stroke-width="2.4"/>`})}`;
const bulbs=(y,sag,n,lit)=>`<path d="M-200 ${y}Q-90 ${y+sag*2} 5 ${y}Q215 ${y+sag*2} 425 ${y}Q520 ${y+sag*2} 630 ${y}" fill="none" stroke-width="2.4"/>${times(n,i=>{const t=(i+.5)/n,a=5+420*t,b=y+sag*4*t*(1-t);return `${lit?`<circle cx="${a}" cy="${b+8}" r="15" fill="#ffd98a" opacity=".32" stroke="none"/>`:''}<circle cx="${a}" cy="${b+8}" r="6" fill="${lit?'#ffe9a8':'#fff3d6'}" stroke-width="2.4"/>`})}`;
const chairs=x=>at(x,486,'<g fill="none" stroke-width="13"><path d="M-22 -6H22M-19 -6V-60M19 -6V-60M-19 -36H19M-19 -6V34M19 -6V34"/></g><g fill="none" stroke="#a9653f" stroke-width="6.5"><path d="M-22 -6H22M-19 -6V-60M19 -6V-60M-19 -36H19M-19 -6V34M19 -6V34"/></g>');
const hook=(x,y,c)=>at(x,y,`<path d="M0 0q14 2 18 20l8 78q-26 10 -52 0l8 -78q4 -18 18 -20z" fill="${c}"/><path d="M0 4v96M-14 30l-3 50M14 30l3 50" fill="none" stroke-width="2.4"/><circle cy="-3" r="5.5" fill="#ffd04a"/>`);
const hat=(x,y)=>at(x,y,'<ellipse rx="29" ry="8" fill="#eac36e"/><path d="M-17 -2q-2 -25 17 -25t17 25q-17 7 -34 0z" fill="#f3d488"/><path d="M-17 -7q17 7 34 0v5q-17 7 -34 0z" fill="#a8568c" stroke-width="2.2"/>');
const boxes=(x,y)=>at(x,y,'<rect x="-34" y="-46" width="68" height="46" fill="#d9a468"/><path d="M-6 -46h12v16h-12z" fill="#f3dcae" stroke-width="2.2"/><rect x="-24" y="-82" width="52" height="36" fill="#c98f55"/><path d="M-4 -82h11v13h-11z" fill="#f3dcae" stroke-width="2.2"/>');
const guitar=(x,y)=>at(x,y,'<path d="M-4 -58h8V-120h-8z" fill="#7a4a30"/><path d="M-7 -120h14l3 -20h-20z" fill="#2b2238"/><path d="M0 0C-30 0 -30 -30 -17 -37C-24 -50 -14 -62 0 -62S24 -50 17 -37C30 -30 30 0 0 0Z" fill="#d98a48"/><circle cy="-38" r="8" fill="#5a3426" stroke-width="2.4"/><path d="M-9 -14h18" stroke-width="4"/>');
const neon=(x,y,c)=>`<g fill="none" transform="translate(${x} ${y})">${[[13,c,.25],[6,c,1],[2,'#fff',.9]].map(([w,k,a])=>`<path d="M0 22C-34 0 -22 -26 0 -8C22 -26 34 0 0 22Z" stroke="${k}" stroke-width="${w}" opacity="${a}"/>`).join('')}</g>`;
const lantern=(x,y,c,lit)=>`${lit?`<circle cx="${x}" cy="${y-13}" r="30" fill="#ffd98a" opacity=".3" stroke="none"/>`:''}${at(x,y,`<path d="M-7 -28q7 -12 14 0" fill="none"/><rect x="-12" y="-28" width="24" height="28" rx="4" fill="${c}"/><rect x="-6" y="-21" width="12" height="15" rx="2" fill="${lit?'#ffe9a8':'#e8eef2'}" stroke-width="2"/>`)}`;
const sunflower=(x,y)=>at(x,y,`<path d="M0 -24V-62M0 -38q14 -12 18 -2q-8 8 -18 2" fill="#58a36c"/><g fill="#ffd04a" stroke-width="2.2">${times(8,i=>`<ellipse cy="-13" rx="5.5" ry="8" transform="translate(0 -70) rotate(${i*45})"/>`)}</g><circle cy="-70" r="8" fill="#7a4a30"/><path d="M-15 -26H15L11 0H-11Z" fill="#4c8fd6"/>`);
const vase=(x,y,c)=>at(x,y,`<path d="M0 -26L-9 -50M0 -26L1 -58M0 -26L11 -48" stroke="#3f7a50"/><g fill="${c}" stroke-width="2.4"><circle cx="-10" cy="-54" r="8"/><circle cx="1" cy="-63" r="8"/><circle cx="12" cy="-52" r="8"/></g><path d="M-8 -28H8Q5 -20 10 -12T0 0T-10 -12T-8 -28Z" fill="#eaf4f4"/>`);
const kettle=(x,y)=>at(x,y,'<path d="M-16 -31Q0 -56 16 -31" fill="none"/><path d="M16 -14q12 -2 14 -16l-8 0q-1 6 -8 6z" fill="#4c8fd6"/><path d="M-20 0q-4 -32 20 -32t20 32z" fill="#4c8fd6"/><circle cy="-34" r="4" fill="#ffd04a"/>');

// ---------- small things on the table, out to the sides ----------
const TABLE={
 biscuits:'<ellipse cy="-4" rx="30" ry="9" fill="#fff"/><g fill="#d99a62" stroke-width="2.4"><ellipse cx="-9" cy="-9" rx="11" ry="6"/><ellipse cx="10" cy="-9" rx="11" ry="6"/><ellipse cy="-15" rx="11" ry="6"/></g>',
 crayons:'<g stroke-width="2.4"><path d="M-10 -18l-6 -26l5 -6l4 6l5 26z" fill="#e8674f"/><path d="M-2 -18v-32l4 -7l4 7v32z" fill="#ffd04a"/><path d="M6 -18l7 -26l6 -4l2 7l-7 24z" fill="#4c8fd6"/></g><path d="M-17 -26H17L14 0H-14Z" fill="#fff"/>',
 toast:'<ellipse cy="-4" rx="29" ry="8" fill="#fff"/><path d="M-19 -6V-24q-5 -12 9 -12h18q14 0 9 12V-6z" fill="#e2a862"/><path d="M-13 -11V-24q-2 -6 5 -6h14q7 0 5 6v13z" fill="#f6dda6" stroke-width="2"/>',
 snacks:'<g fill="#fff3c4" stroke-width="2.2"><circle cx="-14" cy="-26" r="7"/><circle cx="-2" cy="-31" r="8"/><circle cx="11" cy="-27" r="7"/></g><path d="M-27 -24H27Q23 0 0 0T-27 -24Z" fill="#e8674f"/>',
 cakes:'<path d="M-20 -4V-30L20 -22V-4Z" fill="#f6dda6"/><path d="M-20 -30L20 -22V-13L-20 -19Z" fill="#f3a5b4"/><circle cx="-10" cy="-34" r="5.5" fill="#d8443f"/><path d="M-28 -4H28" stroke-width="5"/>',
 salt:'<path d="M-22 0V-20q0 -9 8 -9t8 9V0z" fill="#fff"/><path d="M-22 -20h16" stroke-width="2.4"/><path d="M4 0V-20q0 -9 8 -9t8 9V0z" fill="#7d8796"/><path d="M4 -20h16" stroke-width="2.4"/>',
 sugar:'<path d="M-15 0V-30H15V0Z" fill="#eaf4f4"/><path d="M-15 -14H15V0H-15Z" fill="#fff" stroke-width="2.2"/><path d="M-15 -30q15 -16 30 0z" fill="#b9b4c2"/>',
 tissues:'<path d="M-9 -26q-4 -22 6 -16q6 -14 12 0q8 0 2 16z" fill="#fff"/><path d="M-27 -26H27V0H-27Z" fill="#8fc0e0"/><path d="M-13 -26h26" stroke-width="6"/>',
 paints:'<g stroke-width="2.4"><path d="M-22 0l-10 -38l14 -4l10 38z" fill="#4c8fd6"/><path d="M-9 0v-42h15V0z" fill="#f0b93a"/><path d="M8 -4l10 -38l14 4L22 0z" fill="#e8674f"/></g>',
 letters:'<g transform="rotate(-6)"><path d="M-28 -24h52V8h-52z" fill="#f3dcae" transform="translate(5 -9)"/><path d="M-28 -24h52V8h-52z" fill="#fffaf0"/><path d="M-28 -24l26 18l26 -18" fill="none" stroke-width="2.4"/></g>',
 fruit:'<circle cx="-11" cy="-28" r="12" fill="#d8443f"/><path d="M11 -18c-12 0 -10 -14 -4 -18c2 -12 10 -12 12 0c7 6 4 18 -8 18z" fill="#c4d160"/><path d="M-11 -40q1 -6 5 -7M13 -45v-6" fill="none"/><path d="M-28 -22H28Q23 0 0 0T-28 -22Z" fill="#fff"/>',
 stack:'<g stroke-width="2.8"><rect x="-28" y="-12" width="56" height="12" rx="2" fill="#5d6fc0"/><rect x="-23" y="-23" width="48" height="11" rx="2" fill="#e8674f"/><rect x="-27" y="-34" width="46" height="11" rx="2" fill="#f0b93a"/></g>',
 napkins:'<path d="M-24 0V-28L0 -40V-6Z" fill="#fff"/><path d="M0 -40L22 -30V0L0 -6Z" fill="#dfe8f3"/><path d="M-30 0H28" stroke-width="5"/>'};

// ---------- the six settings: wall, behind (drawn on it), ledge (the band under the sill) ----------
const LEDGE=478;
const sofa=(c)=>`<path d="M-215 680V${LEDGE+16}q0 -18 18 -18H627q18 0 18 18V680Z" fill="${c}"/><path d="M-200 ${LEDGE+12}H630" stroke="${mix(c,.25)}" stroke-width="4"/><path d="M60 ${LEDGE+4}V600M370 ${LEDGE+4}V600M-160 ${LEDGE+4}V600M560 ${LEDGE+4}V600" stroke-width="2.6"/>`;
const SET={
 hall:{wall:'#cdbbec',lamp:'dome',table:'#b77a4e',cat:1,
  back:o=>`${win(92,214,246,LEDGE-216,o,{arch:1,bars:[3,.5]})}${hook(38,300,'#4fa79b')}${frame(396,330,'hills')}`,
  ledge:c=>`${band(LEDGE,190,'#a992d4')}${times(9,i=>`<rect x="${-196+i*92}" y="508" width="70" height="130" rx="4" fill="#b7a2de" stroke-width="2.6"/>`)}<path d="M-420 ${LEDGE}H850v13H-420Z" fill="#fff3e0"/>`,front:()=>plant(100,LEDGE,'#4c8fd6',.72)},
 garden:{wall:'#cfeadb',lamp:'dome',table:'#b98a52',lampC:'#e8674f',cat:1,
  back:()=>`<path d="M-210 330${times(17,()=>'q25 -34 50 0')}V500H-210Z" fill="#79b56c"/><path d="M-210 400${times(17,()=>'q25 -26 50 0')}V500H-210Z" fill="#5f9f5c"/>`,string:[242,9],
  ledge:()=>`${band(LEDGE,190,'#c98f6f')}${times(9,i=>`<rect x="${-204+i*96}" y="506" width="84" height="26" rx="4" fill="#d9a583" stroke-width="2.6"/>`)}<path d="M-420 ${LEDGE}H850v13H-420Z" fill="#fff3e0"/>`,front:()=>sunflower(52,LEDGE)+plant(108,LEDGE,'#e8674f',.72)},
 rel:{wall:'#f0a58c',lamp:'dome',table:'#a9653f',cat:1,lampC:'#fff3e0',
  back:o=>`${win(12,284,118,170,o,{bars:[1,.45]})}${frame(382,336,'shape','#ffd04a')}${frame(394,406,'pair','#fff8e8',0,56,50)}`,string:[246,12],
  ledge:()=>sofa('#8b5a9e'),front:()=>''},
 family:{wall:'#f8dfb4',lamp:'dome',table:'#c98a55',lampC:'#e8674f',
  back:(o,v)=>`${band(410,72,'#d5ebdf')}<path d="M-210 410H640M-210 444H640${times(26,i=>`M${-196+i*33} 410v34M${-180+i*33} 444v34`)}" stroke="#a9cbbb" stroke-width="2.4"/>${rule(410,2.6)}${win(288,274,128,150,o,{bars:[1,.4]})}<path d="M282 272h140v34q-12 9 -23.3 0t-23.3 0t-23.3 0t-23.3 0t-23.3 0t-23.4 0z" fill="${v.cloth||'#e8674f'}"/>`,
  ledge:c=>`${band(LEDGE,190,mix(c,-.32))}${times(8,i=>`<rect x="${-204+i*106}" y="506" width="94" height="130" rx="4" fill="${mix(c,-.22)}" stroke-width="2.6"/>`)}<path d="M-420 ${LEDGE}H850v14H-420Z" fill="#fff8e8"/>`,
  own:o=>`${shelf(66,352,120)}${jar(24,352,'#e8674f')}${jar(52,352,'#f0b93a')}${plate(82,352,'#8fc0e0')}${cup(110,352,'#58b37c')}`,front:()=>kettle(98,LEDGE)},
 dating:{wall:'#55669f',lamp:'dome',table:'#8a5638',
  back:(o,v)=>`${(v.glass||[[-386,386],[22,386],[430,386]]).map(([x,w])=>win(x,214,w,LEDGE-220,o,{bars:[1,.44],town:1,frame:v.frame||'#8a5638'})).join('')}${SKY[o.time].dark?`<g class="bokeh" stroke="none" fill="#ffd98a" opacity=".5">${v.glass?'':'<circle cx="66" cy="336" r="15"/><circle cx="104" cy="368" r="9"/><circle cx="52" cy="408" r="8" fill="#ff9f8a"/>'}<circle cx="352" cy="330" r="12"/><circle cx="380" cy="376" r="17"/><circle cx="324" cy="400" r="8" fill="#ff9f8a"/></g>`:''}`,
  ledge:c=>`${band(LEDGE,190,mix(c,-.35))}${times(16,i=>`<path d="M${-190+i*54} 494V660" stroke="${mix(c,-.5)}"/>`)}<path d="M-420 ${LEDGE}H850v13H-420Z" fill="#a9653f"/>`,
  own:()=>'',front:()=>vase(98,LEDGE,'#e8674f')},
 partner:{wall:'#a9c9e6',lamp:'floor',table:'#c98a55',cat:1,lampC:'#fff3e0',
  back:(o,v)=>`${win(298,268,122,186,o,{bars:[1,.42]})}<rect x="-14" y="236" width="140" height="270" fill="#a9653f"/><path d="M-6 246H118V322H-6ZM-6 332H118V404H-6ZM-6 414H118V480H-6Z" fill="#7c4a33" stroke-width="2.6"/>${v.shelves||books(0,322,[[12,54,'#e8674f'],[10,48,'#f0b93a'],[14,60,'#4c8fd6'],[11,50,'#fff3e0']])+plant(88,322,'#fff3e0',.7)+at(24,378,pic.pair,1.5)+books(58,404,[[13,54,'#58b37c'],[11,46,'#a8568c'],[13,58,'#5d6fc0'],[11,50,'#ffd04a']])+books(0,480,[[14,48,'#3fa7a0'],[12,52,'#fff3e0'],[14,44,'#e8674f']])}`,
  ledge:(c,v)=>sofa(v.sofa||'#4f9a8f'),front:()=>''},
 sex:{wall:'#d08aa6',lamp:'paper',table:'#a9653f',cat:1,
  back:(o,v)=>{const c=v.cloth||'#f7e4ea',m=SKY[o.time].dark,fold=mix(c,-.16),drape=(x,k)=>`<g transform="translate(${x} 0) scale(${k} 1)"><path d="M-46 210H42C44 300 34 400 44 520H-46Z" fill="${c}"/><path d="M-26 216C-24 320 -32 410 -26 516M-4 216C0 320 -8 410 -2 516M20 216C24 320 12 410 20 516" fill="none" stroke="${fold}" stroke-width="4.5"/></g>`;
   return `${win(48,217,334,309,o,{bars:[0,-1]})}${o.wet?'':`<g stroke="none"><circle cx="114" cy="284" r="34" fill="#fff6d8" opacity="${m?.22:.12}"/><circle cx="114" cy="284" r="21" fill="#fff6d8" opacity="${m?1:.7}"/><g fill="#e6d6b0" opacity="${m?1:.45}"><circle cx="107" cy="278" r="4.5"/><circle cx="120" cy="290" r="3.4"/><circle cx="119" cy="275" r="2.2"/></g></g>`}
<path d="M56 424H374M56 ${LEDGE}H374${times(15,i=>`M${72+i*20} 424V${LEDGE}`)}" fill="none" stroke-width="4"/><path d="M56 421H374" stroke-width="10"/><path d="M58 421H372" stroke="#fff3e0" stroke-width="4"/>${drape(42,1)}${drape(388,-1)}<path d="M-210 206H640" stroke-width="9"/><path d="M-210 206H640" stroke="#ffd04a" stroke-width="3.6"/>`},
  ledge:c=>`${band(LEDGE,190,mix(c,-.3))}<path d="M-420 ${LEDGE}H850v14H-420Z" fill="#fff3e0"/>`,front:()=>plant(94,LEDGE,'#a8568c',.7)}};

// ---------- what makes each last room its own ----------
// wall: tint; own: replaces the setting's wall things; more: added in front of the ledge; table: something from TABLE
const ROOM={
 parents:{wall:'#f6cfae',own:()=>clock(38,290)+frame(96,300,'pair')+frame(36,356,'house')+frame(94,362,'hills'),table:'biscuits'},
 kids:{wall:'#fbe28f',cloth:'#4c8fd6',own:()=>bunting(-6,252,140,5)+paper(28,322,'house',-6)+paper(80,316,'sun',5)+paper(48,376,'hills',4)+paper(103,372,'shape',-5),table:'crayons'},
 siblings:{wall:'#b9c8ea',cloth:'#5d6fc0',own:()=>shelf(66,372,120)+cup(26,372,'#e8674f')+cup(56,372,'#4c8fd6')+frame(98,346,'pair','#ffd04a',0,42,44)+hat(40,296)+hat(100,282),table:'toast'},
 friends:{wall:'#a8dcd3',cloth:'#ffd04a',own:()=>shelf(66,326,120)+cup(22,326,'#e8674f')+cup(48,326,'#ffd04a')+cup(74,326,'#fff')+cup(102,326,'#a8568c')+shelf(66,386,120)+plate(22,386,'#58b37c')+plate(56,386,'#f0b93a')+plate(90,386,'#e8674f'),table:'snacks'},
 fresh:{wall:'#c9747a',frame:'#fff3e0',own:()=>hanging(44,284)+hanging(394,322),more:()=>vase(42,LEDGE,'#ffd04a')+vase(388,LEDGE,'#fff'),table:'cakes'},
 exes:{wall:'#414a72',more:()=>chairs(52)+chairs(382),table:'salt'},
 apps:{wall:'#3b8a88',frame:'#2f5f66',lights:()=>neon(82,300,'#ff8fa8')+neon(392,322,'#8ff0dc'),more:()=>plant(44,LEDGE,'#fff3e0',.8),table:'sugar'},
 single:{wall:'#d39b35',glass:[[148,260],[430,260]],own:()=>frame(34,290,'disc','#fff8e8',0,52,52)+frame(100,304,'disc','#e8674f',0,52,52),more:()=>guitar(40,LEDGE+34),table:'napkins'},
 args:{wall:'#eab29d',sofa:'#b5483f',shelves:frame(28,290,'pair','#fff8e8',-11)+books(68,322,[[12,54,'#5d6fc0'],[11,48,'#fff3e0']])+at(104,322,'<rect x="-29" y="-11" width="34" height="11" rx="2" fill="#f0b93a" transform="rotate(-24)"/>')+cup(16,404,'#4c8fd6')+cup(100,404,'#ffd04a')+books(0,480,[[14,48,'#3fa7a0'],[12,52,'#fff3e0']]),table:'tissues'},
 close:{wall:'#cfa3cf',sofa:'#7c5cbf',string:[242,9],shelves:books(0,322,[[12,54,'#e8674f'],[10,48,'#f0b93a'],[14,60,'#4c8fd6']])+frame(84,290,'pair','#ffd04a')+lantern(24,404,'#fff3e0',1)+plant(80,404,'#e8674f',.72),more:()=>`<path d="M-10 ${LEDGE-5}H64L74 590H-14Z" fill="#ffd9a0"/><path d="M6 ${LEDGE-3}L4 588M28 ${LEDGE-3}L30 588M48 ${LEDGE-3}L54 588" stroke="#e8674f" stroke-width="5"/>`,table:'snacks'},
 trust:{wall:'#9dbdea',sofa:'#39598f',shelves:`<path d="M-6 246H55V404H-6ZM57 246H118V404H57Z" fill="#c98a55"/><path d="M4 258H45V392H4ZM67 258H108V392H67Z" fill="none" stroke-width="2.4"/><rect x="44" y="318" width="25" height="22" rx="4" fill="#ffd04a"/><path d="M49 318v-6q7.5 -12 15 0v6" fill="none"/><circle cx="56.5" cy="329" r="2.6" fill="#2b2238"/>`,table:'stack'},
 next:{wall:'#b5d9ba',sofa:'#d98a48',shelves:books(0,322,[[12,54,'#e8674f'],[10,48,'#f0b93a']])+cup(98,322,'#fff'),more:()=>boxes(40,LEDGE+6),table:'paints'},
 talking:{wall:'#e8967c',cloth:'#ffe7cf',more:()=>vase(44,LEDGE,'#e8674f'),table:'letters'},
 different:{wall:'#7fb9b0',cloth:'#eaf6ee',string:[242,9],more:()=>plant(44,LEDGE,'#e8674f',.8)+sunflower(388,LEDGE),table:'fruit'},
 confidence:{wall:'#efc266',cloth:'#fff3c9',more:()=>sunflower(38,LEDGE)+sunflower(392,LEDGE),table:'cakes'},
 changes:{wall:'#7f88c4',cloth:'#cfd6f2',lights:on=>lantern(48,LEDGE,'#fff3e0',on)+lantern(386,LEDGE,'#a8568c',on),table:'stack'}};

// ---------- things to tap ----------
const tap=(name,label,x,y,w,h,b)=>`<g data-touch="${name}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer">${b}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" stroke="none"/></g>`;
const LX=326,LY=272; // the lamp's bulb
const POLE=`<path d="M${LX} ${LY}V${LEDGE}" stroke-width="9"/><path d="M${LX} ${LY}V${LEDGE-2}" stroke="#ffd04a" stroke-width="3.4"/>`; // the floor lamp stands behind the sofa
const lamp=(kind,on,c='#ffd04a')=>{
 const f=on?mix(c,.12):mix(c,-.34),bulb=on?'#fffbe0':'#8d8799';
 const b={
  dome:`<path d="M${LX} 60V244" stroke-width="3.6"/><path d="M${LX-11} ${LY}a11 10 0 0 0 22 0z" fill="${bulb}" stroke-width="2.6"/><path d="M${LX-28} ${LY}Q${LX-25} ${LY-31} ${LX} ${LY-33}Q${LX+25} ${LY-31} ${LX+28} ${LY}Z" fill="${f}"/>`,
  paper:`<path d="M${LX} 60V240" stroke-width="3.6"/><ellipse cx="${LX}" cy="${LY-8}" rx="27" ry="24" fill="${on?'#fff0b8':'#a99fae'}"/><path d="M${LX-25} ${LY-16}q25 8 50 0M${LX-26} ${LY-3}q26 8 52 0" fill="none" stroke="${on?'#e6bd62':'#7d7387'}" stroke-width="2.4"/>`,
  floor:`<path d="M${LX-27} ${LY+4}L${LX-16} ${LY-34}H${LX+16}L${LX+27} ${LY+4}Z" fill="${f}"/>${on?'':`<path d="M${LX+8} ${LY+4}v18" stroke-width="2.4"/>`}`}[kind];
 return tap('lamp',on?'Turn the lamp off':'Turn the lamp on',LX-30,LY-38,60,60,b)};
const CAT=`<path d="M22 -6q16 0 14 -11q-1 -5 -6 -3" fill="none" stroke-width="11"/><path d="M22 -6q16 0 14 -11q-1 -5 -6 -3" fill="none" stroke="#e39a4c" stroke-width="5"/><g class="breathe"><path d="M-24 0Q-30 -30 4 -30Q32 -28 29 0Z" fill="#e39a4c"/><path d="M6 -29l-1 9M15 -27l-2 9M23 -21l-4 7" stroke="#b9692c" stroke-width="3.4" fill="none"/></g><path d="M-33 -11L-34 -29L-24 -23H-14L-4 -29L-5 -11Q-7 1 -19 1T-33 -11Z" fill="#e39a4c"/><path d="M-27 -4q8 -7 16 0q-2 5 -8 5t-8 -5z" fill="#fff3e0" stroke="none"/><path d="M-29 -11q3 3 6 0M-15 -11q3 3 6 0M-19 -6v2" fill="none" stroke-width="2.2"/>`;
const steam=x=>`<g class="steam" fill="none" opacity=".9">${[[INK+'66',8],['#fff',4.2]].map(([c,w])=>`<path d="M${x-7} 564q-7 -8 0 -16t0 -16M${x+7} 566q-7 -8 0 -16t0 -16" stroke="${c}" stroke-width="${w}"/>`).join('')}</g>`;
const mug=(x,y,c,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-1:1} 1)"><ellipse cy="1" rx="21" ry="5" fill="#0003" stroke="none"/><path d="M16 -28q14 0 11 12q-3 7 -12 5" fill="none" stroke-width="8"/><path d="M16 -28q14 0 11 12q-3 7 -12 5" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M-17 -34H17V-14Q15 0 0 0T-17 -14Z" fill="${c}"/><path d="M9 -31H15V-14Q13 -5 6 -3Q10 -12 9 -31Z" fill="#0002" stroke="none"/><ellipse cy="-34" rx="17" ry="4.6" fill="${mix(c,-.12)}"/><ellipse cy="-33.5" rx="12.5" ry="2.6" fill="#8a5638" stroke="none"/></g>`;

// ---------- the person's arms, their notebook and the pen ----------
const arms=(who,cover,write,bare)=>{
 const k=Portrait.look[who]||Portrait.look.robot,flip=b=>`<g transform="translate(430 0) scale(-1 1)">${b}</g>`;
 const arm=k.metal?'<g fill="none"><path d="M124 512C92 530 84 560 98 582Q104 592 158 592" stroke-width="25"/><path d="M124 512C92 530 84 560 98 582Q104 592 158 592" stroke="#b9b4c2" stroke-width="18"/><path d="M90 548l19 5M104 578l-7 17M126 582v19" stroke-width="2.6"/></g><path d="M106 494Q132 482 140 500Q142 522 120 532Q100 528 106 494Z" fill="#f07a5a"/>'
  :`<path d="M88 570L112 566L166 581V602L108 603Q82 600 88 570Z" fill="${k.bare?k.skin:k.sleeve}"/>${k.bare?'':`<path d="M152 577L167 580V603L152 603Z" fill="${k.cuff||mix(k.sleeve,-.18)}"/>`}
<path d="M137 489C104 500 70 552 78 582C84 600 108 602 ${k.bare?'122 590':'124 586'}C122 566 130 542 142 526Z" fill="${k.sleeve}" stroke="none"/><path d="M137 489C104 500 70 552 78 582C84 600 108 602 ${k.bare?'122 590Q124 578 120 566C124 552 132 538 140 526':'114 599'}" fill="none"/>${k.bare?`<path d="M85 591Q106 594 118 574" fill="none" stroke-width="2.4"/>`:'<path d="M122 580C122 562 130 542 142 526" fill="none"/>'}`;
 const hand=k.metal?'<circle cx="164" cy="592" r="11" fill="#8d86a0"/><path d="M168 583Q184 574 194 583L189 589Q180 585 174 591Q182 598 190 594L194 601Q182 609 168 601Z" fill="#d9d5e0"/>'
  :`<path d="M163 582C174 574 190 577 197 587C201 596 193 603 182 603L163 602Z" fill="${k.skin}"/><path d="M197 588l-13 -1M197 595l-13 0M171 580q8 -4 13 2" fill="none" stroke-width="2.2"/>`;
 const holds=k.metal?'<circle cx="164" cy="592" r="11" fill="#8d86a0"/><path d="M166 582Q184 574 192 584T178 602L166 602Z" fill="#d9d5e0"/><path d="M191 588l-12 1" fill="none" stroke-width="2.4"/>'
  :`<path d="M163 581C174 572 189 576 193 585C196 595 188 603 178 603L163 602Z" fill="${k.skin}"/><path d="M193 587q-7 -3 -12 1M191 594q-6 -2 -11 1" fill="none" stroke-width="2.2"/>`;
 const lines=write?'M160 584h34M158 592h38M157 600h20M226 584h26M226 592h16':'M160 584h30M158 592h38M226 584h28';
 if(bare)return arm+hand+flip(arm+hand);
 return `<path d="M150 572H280L291 615H139Z" fill="${cover}"/><path d="M156 570H274L283 609H147Z" fill="#fffaf0" stroke-width="2.6"/><path d="M215 570V609" stroke-width="2.6"/><path d="${lines}" stroke="#a79fb8" stroke-width="2.4" fill="none"/>${[0,1,2,3].map(i=>`<path d="M210 ${576+i*9}h10" stroke-width="4.4"/>`).join('')}
${arm}${hand}${flip(arm)}<g class="pen" style="transform-origin:320px 594px">${`<g transform="translate(${write?-6:0} 0)"><path d="M234 603L262 560" stroke-width="10"/><path d="M237 598L262 560" stroke="#ffd04a" stroke-width="4.6"/>${flip(holds)}</g>`}</g>`};

// ---------- what builds up as you talk ----------
// each stirs now and then (data-w), so you notice it without a label
const stir=(k,b)=>`<g data-w="${k}">${b}</g>`;
// saved talks stand on the ledge behind the host, one spine each: [colour, height]
const SHELF=[-34,LEDGE];
const shelfOf=l=>!l?.length?'':tap('shelf','Your saved talks',SHELF[0]-8,SHELF[1]-74,112,80,`<ellipse cx="${SHELF[0]+l.length*6.5+6}" cy="${SHELF[1]+3}" rx="${l.length*6.5+16}" ry="4" fill="#0002" stroke="none"/><path d="M${SHELF[0]-7} ${SHELF[1]}v-30h6v24h8v6z" fill="#a9653f"/>`+stir('shelf',l.map(([c,h],i)=>`<rect x="${SHELF[0]+i*13}" y="${SHELF[1]-h}" width="13" height="${h}" rx="1.500" fill="${c}"/><path d="M${SHELF[0]+i*13+3.500} ${SHELF[1]-h+9}h6M${SHELF[0]+i*13+3.500} ${SHELF[1]-h+14}h6" stroke="#fff8e8" stroke-width="2"/>`).join(''))+`<path d="M${SHELF[0]+l.length*13+7} ${SHELF[1]}v-30h-6v24h-8v6z" fill="#a9653f"/>`);
const table=(k,cover)=>(k.ribbon?tap('save','Save this talk: they put it on the shelf',216,600,68,72,stir('save',`<path d="M241 604H259V646L250 637L241 646Z" fill="${cover==='#e8674f'?'#ffd04a':'#e8674f'}"/>`)):'')
 +(k.note?`<ellipse class="glow" cx="215" cy="586" rx="76" ry="32" fill="#ffe27a" stroke="none"/>`+tap('note','Read what they wrote',150,544,130,62,stir('note','<path d="M178 600L190 556H240L252 600Z" fill="#fffaf0"/><path d="M190 556L215 582L240 556" fill="#fff"/><circle cx="215" cy="580" r="6" fill="#e8674f"/>')):k.page?tap('note','Read your page so far',150,560,130,46,''):'')
 +(k.loose?tap('loose','Your page from last time',72,614,86,64,stir('loose',`${k.loose>1?'<path d="M92 624L148 630L144 660L84 654Z" fill="#f3ead6"/>':''}<path d="M88 626L146 622L152 654L86 658Z" fill="#fffaf0"/><path d="M97 634l38 -2.600M97 642l42 -3M98 650l24 -1.700" stroke="#8d86a0" stroke-width="2.200"/>`)):'')
 +(k.pad?tap('pad','Sticky notes: one small step',366,556,76,72,`<g class="${k.pad===2?'bring':''}">${stir('pad','<g transform="translate(402 620)"><path d="M-30 -6L-22 -34H28L32 -6Z" fill="#e6b93a"/><path d="M-30 -10L-22 -38H28L32 -10Z" fill="#ffe27a"/><path d="M-14 -29h30M-16 -21h20" stroke-width="2"/><path d="M8 -12L34 -44" stroke-width="8"/><path d="M11 -15L34 -44" stroke="#e8674f" stroke-width="3.500"/></g>')}</g>`):'')
 +(k.candle?tap('candle','The candle: let something go',-50,538,70,82,`<g class="${k.candle===2?'bring':''}">${stir('candle',`<circle cx="-18" cy="556" r="26" fill="#ffd98a" opacity=".3" stroke="none"/><g transform="translate(-16 612) scale(1.55)">${Keepsake('candle')}</g>`)}</g>`):'');
// the book closes, stands up and finds its place between the others
const book=async(svg,n,c,ms)=>{const main=svg.querySelector(':scope>g'),person=svg.querySelector('.person'),g=document.createElementNS('http://www.w3.org/2000/svg','g');main.append(g);const done=a=>a.finished.catch(()=>{});
 g.innerHTML=`<g transform="translate(215 593)"><path d="M-65 -21H65L76 22H-76Z" fill="#fffaf0"/><path d="M0 -21H-65L-76 22H0Z" fill="${c}"/><path class="lid" d="M0 -21H65L76 22H0Z" fill="${mix(c,-.12)}"/></g>`;
 await done(g.querySelector('.lid').animate([{transform:'scaleX(1)'},{transform:'scaleX(-1)'}],{duration:ms*.45,easing:'ease-in',fill:'forwards'}));
 g.innerHTML=`<g><path d="M-30 -40H24q6 0 6 6V34q0 6 -6 6H-30Z" fill="${c}"/><path d="M-21 -40V40" /><path d="M-10 -22h28M-10 -11h18" stroke="#fff8e8" stroke-width="4"/></g>`;
 const x=SHELF[0]+n*13+6.500,y=SHELF[1]-29;
 person.animate([{transform:'translate(53px,222px) scale(1.08)'},{transform:'translate(30px,232px) scale(1.08) rotate(-4deg)',offset:.6},{transform:'translate(53px,222px) scale(1.08)'}],{duration:ms*1.3,easing:'ease-in-out'});
 await done(g.firstChild.animate([{transform:'translate(200px,590px) scale(1.25,.6)'},{transform:'translate(196px,520px) scale(1.15)',offset:.28},{transform:`translate(${x+34}px,${y-34}px) scale(.8)`,offset:.72},{transform:`translate(${x}px,${y}px) scale(.216,.72)`}],{duration:ms,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}))};

window.TalkScene=(id,o={})=>{
 const k=o.desk||{},place=PLACES[id]||PLACES.hall,setId=SET[o.set]?o.set:SET[id]?id:SET[place.up]?place.up:'hall',set=SET[setId],v=ROOM[id]||{};
 o={who:place.who||(PLACES[place.up]||{}).who||'robot',mood:'calm',time:'day',season:'summer',lamp:true,tea:false,...o,wet:!!place.wet};
 const sky=SKY[o.time]||SKY.day,wall=v.wall||set.wall,wood=set.table,g='tl'+(++uid),lit=o.lamp,cover=place.color||'#4c8fd6';
 const keep=place.keep&&typeof Keepsake==='function'?at(98,LEDGE+2,Keepsake(place.keep)):'';
 const shade=(k)=>`<rect x="-420" y="-600" width="1270" height="2200" fill="#17133d" opacity="${k}" stroke="none" pointer-events="none"/>`;
 const own=v.own||set.own,string=v.string||set.string;
 const glow=k=>`<rect x="-420" y="-600" width="1270" height="2200" fill="url(#${g})" opacity="${k}" stroke="none" pointer-events="none"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box||'0 100 430 545'}" preserveAspectRatio="xMidYMax slice" role="group" aria-label="${esc(place.name)}" data-place="${esc(id)}"><defs><radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${LX}" cy="${LY}" r="330"><stop offset="0" stop-color="#ffd98a" stop-opacity="${sky.dark?.72:.42}"/><stop offset=".16" stop-color="#ffcf7a" stop-opacity="${sky.dark?.34:.14}"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs><g ${S}>
${band(-600,1300,wall)}${set.back(o,v)}${own?own(o):''}
${set.ledge(wall,v)}${rule(LEDGE)}${v.more?v.more(o):''}${sky.dark?shade(lit?.2:.36):''}${string?bulbs(...string,9,sky.dark||lit):''}${v.lights?v.lights(sky.dark||lit):''}${lit?glow(1):''}
${set.lamp==='floor'?POLE:''}${keep||set.front(o)}${shelfOf(k.books)}${k.sticky?tap('sticky','Your small step',116,228,68,68,`<g transform="translate(150 262) rotate(-5)"><path d="M-24 -22H24V20H-24Z" fill="#ffe27a"/><path d="M-14 -7h28M-14 2h23M-14 11h14" stroke-width="2.2"/><circle cy="-17" r="4" fill="#e8674f" stroke-width="2"/></g>`):''}${set.cat?tap('cat','Stroke the cat',282,LEDGE-42,72,46,`<g transform="translate(317 ${LEDGE+1}) scale(-.94 .94)">${CAT}</g>`):''}
<g class="person" transform="translate(53 222) scale(1.08)">${Portrait(o.who,o.mood)}</g>
${band(566,1000,wood)}${rule(566)}<path d="M-210 571H640" stroke="${mix(wood,.3)}" stroke-width="4"/><path d="M-210 662q280 14 420 0t430 6M-210 738q200 -12 400 2t450 -4M-210 836q260 14 460 0t390 4" fill="none" stroke="${mix(wood,-.16)}" stroke-width="3"/>
${v.table?at(42,611,TABLE[v.table]):''}${arms(o.who,cover,o.mood==='write',k.closed)}
${table(k,cover)}${mug(108,606,'#ffffff',1)}${o.tea?steam(108):''}${tap('tea','Your mug. Take a quiet minute',294,554,68,72,stir('tea',mug(322,612,'#e8674f')))}${o.tea?steam(322):''}
${sky.dark?shade(lit?.07:.24):''}${lit?glow(.28):''}${lamp(set.lamp,lit,set.lampC)}</g></svg>`};
window.TalkScene.shelve=book;
})();
