// The nine people. Portrait(id, mood) returns an SVG <g> in a 300 x 340 box, face centre about 150,131.
// Portrait.look[id] gives {skin, sleeve, bare, cuff} so the close-up scene can draw matching arms.
(()=>{
let uid=0;
const SOFT='M101 126C101 84 124 64 150 64S199 84 199 126C199 160 182 194 150 200C118 194 101 160 101 126Z';
const JAW='M101 126C101 84 124 64 150 64S199 84 199 126C199 156 194 178 174 194Q150 208 126 194C106 178 101 156 101 126Z';
const OUT=`stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
// Turning points are set here, so CSS only needs to add rotate() or scaleY().
const HEAD='class="head" style="transform-origin:150px 205px"',EYES='class="eyes" style="transform-origin:150px 131px"';

// lid: how high the upper lid goes; under: how low the lower lid goes; drop: tilt of the outer corner
const EYE={calm:{lid:-11,under:9,drop:0},smile:{lid:-10,under:1,drop:0},care:{lid:-9,under:9,drop:7},listen:{lid:-17,under:12,drop:0}};
const BROW={calm:[110,'M-14 3Q0 -7 15 1'],smile:[106,'M-14 3Q0 -9 15 2'],care:[107,'M-14 -7Q0 -5 15 6'],listen:[100,'M-14 3Q0 -10 15 2'],write:[113,'M-14 3Q0 -3 15 0']};

const eye=(o,m,x,f)=>{
 const id='pe'+(++uid),lash=o.man?'':'L18 -5',thick=o.man?3.6:4.4;
 const old=o.old?'<path d="M15 6l6 2M14 10l5 4" fill="none" stroke-width="2"/>':'';
 if(m==='write')return `<g transform="translate(${x} 133) scale(${f} 1)"><path d="M-12 1Q0 -13 13 0Q1 11 -12 1Z" fill="${mix(o.skin,-.13)}" stroke="none"/><path d="M-11 -4Q0 -11 12 -4" fill="none" stroke-width="2"/><path d="M-13 0Q0 12 13 0${o.man?'':'L18 3'}" fill="none" stroke-width="${thick+.4}"/>${old}</g>`;
 const e=EYE[m],open=`M-12 2Q-1 ${e.lid} 12 1Q2 ${e.under} -12 2Z`,r=m==='listen'?7:6.4;
 return `<g transform="translate(${x} 131) scale(${f} 1) rotate(${e.drop})"><clipPath id="${id}"><path d="M-14 3Q-1 ${e.lid-3} 14 1Q2 ${e.under+1} -14 3Z"/></clipPath><path d="${open}" fill="#fff" stroke="none"/><g clip-path="url(#${id})" stroke="none"><g class="pupil" style="--f:${f}"><circle r="${r}" fill="${o.eye||'#4a3022'}"/><circle r="3.1" fill="${INK}"/><circle cx="${2.4*f}" cy="-2.6" r="2.1" fill="#fff"/></g></g><path d="M-13 2Q-1 ${e.lid-1} 13 0${lash}" fill="none" stroke-width="${thick}"/>${m==='smile'?'<path d="M-9 7Q1 3 10 6" fill="none" stroke-width="2.4"/>':''}${old}</g>`};
const brow=(o,m,x,f)=>`<path transform="translate(${x} ${BROW[m][0]}) scale(${f} 1)" d="${BROW[m][1]}" fill="none" stroke="${o.brow||o.hair}" stroke-width="${o.man?6.5:4.8}"/>`;

const grin=(y,w=20,h=20)=>`<path d="M${150-w} ${y}Q150 ${y+7} ${150+w} ${y}Q${148+w} ${y+h} 150 ${y+h}Q${152-w} ${y+h} ${150-w} ${y}Z" fill="#74283a" stroke-width="2.8"/><path d="M${153-w} ${y+2.4}Q150 ${y+7.5} ${147+w} ${y+2.4}Q${145+w} ${y+8.500} 150 ${y+10}Q${155-w} ${y+8.500} ${153-w} ${y+2.4}Z" fill="#fff" stroke="none"/>`;
const mouth=(o,m)=>{
 const line=o.beardMouth||INK,lip=o.lip||mix(o.skin,-.4);
 if(o.tache){ // Odell: the mouth sits under the moustache
  if(m==='smile')return grin(175,15,18);
  return `<path d="${{calm:'M138 183Q150 190 162 183',care:'M140 184Q150 190 160 184',listen:'M144 185q6 3 12 0',write:'M142 186q8 2 15 -2'}[m]}" fill="none" stroke-width="3"/>`}
 if(m==='smile')return grin(168);
 if(m==='calm')return `<path d="M133 172Q150 187 168 171Q150 178 133 172Z" fill="${lip}" stroke-width="2.6" stroke="${line}"/>`;
 if(o.man)return `<path d="${{care:'M137 174Q150 182 163 174',listen:'M141 175Q150 179 159 175',write:'M139 175q12 6 21 -2'}[m]}" fill="none" stroke-width="3.2" stroke="${line}"/>`;
 const w={care:13,listen:9,write:11}[m],up={care:-4,listen:-2.5,write:-3}[m]; // corners lift a little for "care"
 return `<path d="M${150-w} ${175+up}Q${150-w/2} 172 150 173Q${150+w/2} 172 ${150+w} ${175+up}Q150 ${m==='care'?189:187} ${150-w} ${175+up}Z" fill="${lip}" stroke-width="2"/><path d="M${152-w} ${175.500+up}Q150 ${m==='care'?180:178} ${148+w} ${175.500+up}" fill="none" stroke-width="1.8"/>`};

const person=(o,m)=>{
 const id='p'+(++uid),s=o.skin,sh=mix(s,-.16),face=o.man?JAW:SOFT,nod=m==='write'?'<g transform="translate(0 5)">':'<g>',blush=m==='smile'?.44:.28;
 return `<g ${OUT}><defs><clipPath id="${id}"><path d="${face}"/></clipPath><clipPath id="${id}b"><path d="M126 222C92 232 58 240 46 340H254C242 240 208 232 174 222Q150 250 126 222Z"/></clipPath></defs>
<g ${HEAD}>${nod}${o.back||''}</g></g>
<path d="M128 180V230Q150 250 172 230V180Z" fill="${s}"/><path d="M129.5 196Q150 222 170.5 196V210Q150 236 129.5 212Z" fill="${sh}" stroke="none"/>
<path d="M126 222C92 232 58 240 46 340H254C242 240 208 232 174 222Q150 250 126 222Z" fill="${o.top}"/><g clip-path="url(#${id}b)"><path d="M206 226C222 262 222 300 214 344H262V230Z" fill="#0002" stroke="none"/></g>${o.wear||''}
<g ${HEAD}>${nod}<path d="M101 122C90 116 88 146 104 150M199 122C210 116 212 146 196 150" fill="${s}"/>${o.lobe||''}
<path d="${face}" fill="${s}"/><g clip-path="url(#${id})" stroke="none"><path d="M176 60C190 110 188 160 160 204H210V60Z" fill="${sh}" opacity=".55"/><ellipse cx="117" cy="157" rx="13" ry="8" fill="#e8674f" opacity="${blush}"/><ellipse cx="183" cy="157" rx="13" ry="8" fill="#e8674f" opacity="${blush}"/>${o.mark||''}</g>
<path d="M151 134Q156 150 153 155Q149 159 144 156" fill="none" stroke-width="2.8"/>
${o.beard||''}<g class="mouth">${mouth(o,m)}</g>${o.tache?`<g transform="translate(0 ${m==='smile'?-3:0})">${o.tache}</g>`:''}
<g ${EYES}>${eye(o,m,126,-1)}${eye(o,m,174,1)}</g>${o.front||''}${brow(o,m,126,-1)}${brow(o,m,174,1)}${o.acc||''}</g></g></g>`};

const hoop=(c,r)=>[99,201].map(x=>`<circle cx="${x}" cy="${152+r}" r="${r}" fill="none" stroke-width="7"/><circle cx="${x}" cy="${152+r}" r="${r}" fill="none" stroke="${c}" stroke-width="3.6"/>`).join('');
const rims='<circle cx="126" cy="133" r="20"/><circle cx="174" cy="133" r="20"/>';
const specs=c=>`<g fill="#ffffff14" stroke-width="6.5">${rims}</g><g fill="none" stroke="${c}" stroke-width="3">${rims}<path d="M146 130q4 -4 8 0"/></g>`;
const puffs=(a,r)=>a.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');

const CAST={
mara:{skin:'#c98d63',hair:'#3d2620',top:'#c9553d',lip:'#a83c3c',
 back:'<path d="M150 42C94 38 78 88 82 138C84 176 58 196 68 244C82 270 122 262 128 226H172C178 262 218 270 232 244C242 196 216 176 218 138C222 88 206 38 150 42Z" fill="#3d2620"/><path d="M84 170C76 196 78 222 88 244M216 170C224 196 222 222 212 244" fill="none" stroke="#6b463a" stroke-width="4"/>',
 front:'<path d="M156 46C112 42 90 78 93 144C104 130 112 104 142 74C168 88 196 104 207 144C212 84 194 48 156 46Z" fill="#3d2620"/><path d="M104 108C108 90 116 76 128 66M196 102C190 86 182 74 168 66" fill="none" stroke="#6b463a" stroke-width="4"/>',
 lobe:hoop('#ffd04a',9),wear:'<path d="M126 222L150 276L174 222L190 230L152 312L110 230Z" fill="#fff3e0"/><path d="M110 228L150 316L190 228" fill="none"/>'},
bea:{skin:'#f0c4a4',hair:'#d9d6e0',brow:'#8d86a0',top:'#4f9a78',old:1,lip:'#c2605a',
 back:'<circle cx="150" cy="38" r="25" fill="#d9d6e0"/><path d="M136 32q14 -12 28 2M138 44q12 8 24 0" fill="none" stroke="#a9a3b5"/><path d="M150 52C108 52 92 88 94 140H206C208 88 192 52 150 52Z" fill="#d9d6e0"/>',
 front:'<path d="M150 52C110 50 90 86 94 140C106 122 114 100 150 86C186 100 194 122 206 140C210 86 190 50 150 52Z" fill="#d9d6e0"/><path d="M110 98q12 -18 34 -28M190 98q-12 -18 -34 -28" fill="none" stroke="#a9a3b5" stroke-width="3"/>',
 acc:specs('#e8674f')+'<path d="M124 168q-5 6 -3 12M176 168q5 6 3 12" fill="none" stroke-width="2"/>',wear:'<path d="M108 262L118 228M192 262L182 228" stroke-width="13"/><path d="M108 262L118 228M192 262L182 228" stroke-width="7.5" stroke="#fff3e0"/><path d="M108 340V262H192V340Z" fill="#fff3e0"/><path d="M150 292c-14 -8 -8 -20 0 -14c8 -6 14 6 0 14z" fill="#e8674f" stroke-width="2.4"/>'},
jules:{skin:'#dba37a',hair:'#2a2130',top:'#fbf6ee',man:1,eye:'#5b3a22',lip:'#b0604c',bare:1,
 back:'<path d="M98 130C86 78 112 40 154 42C204 44 214 92 202 134Z" fill="#2a2130"/>',
 front:'<path d="M97 122C92 86 100 70 112 62C106 40 146 28 172 38C204 42 214 82 203 122C198 108 194 98 190 90C168 94 138 88 122 76C112 90 104 104 97 122Z" fill="#2a2130"/><path d="M122 64C140 78 166 80 184 74M126 52C146 62 170 62 188 60" fill="none" stroke="#5a4a66" stroke-width="3.6"/>',
 beard:'<path d="M103 156C110 184 128 199 150 200C172 199 190 184 197 156C188 168 176 164 166 163Q150 158 134 163C124 164 112 168 103 156Z" fill="#2a2130" opacity=".2" stroke="none"/>',
 wear:'<path d="M126 222L150 262L174 222L190 232L164 268L150 256L136 268L110 232Z" fill="#fff"/><path d="M96 294L112 236M204 294L188 236" stroke-width="14"/><path d="M96 294L112 236M204 294L188 236" stroke="#33507e" stroke-width="8"/><path d="M94 340V292Q150 276 206 292V340Z" fill="#33507e"/>'},
ines:{skin:'#e3b08a',hair:'#5b3a2c',top:'#5f8fc7',lip:'#b5524e',cuff:'#7fabdb',
 back:'<path d="M150 46C98 44 82 90 86 150C88 184 90 198 100 208C116 214 128 206 130 190H170C172 206 184 214 200 208C210 198 212 184 214 150C218 90 202 44 150 46Z" fill="#5b3a2c"/>',
 front:'<path d="M136 48C102 56 88 92 92 162C104 150 106 118 116 96C142 98 170 92 182 78C194 100 198 146 208 162C212 96 196 38 136 48Z" fill="#5b3a2c"/><path d="M134 52C116 68 105 96 100 134" fill="none" stroke="#c9b9b6" stroke-width="5"/><path d="M150 60C164 62 176 69 183 78" fill="none" stroke="#8a6250" stroke-width="3.4"/>',
 wear:'<path d="M126 222L150 270L174 222L194 232L166 284L150 270L134 284L106 232Z" fill="#7fabdb"/><path d="M150 270V340"/><circle cx="150" cy="300" r="2.4" fill="#2b2238"/><circle cx="150" cy="322" r="2.4" fill="#2b2238"/>'},
cleo:{skin:'#7d4a32',hair:'#231a1f',top:'#6d3b78',lip:'#b8475c',eye:'#3a2016',cuff:'#7f4a8b',
 back:`<g fill="#231a1f">${puffs([[104,92],[92,122],[118,62],[150,46],[182,62],[196,92],[208,122],[98,146],[202,146]],25)}</g><path d="M96 100h108v50h-108z" fill="#231a1f" stroke="none"/>`,
 front:`<g fill="#231a1f" stroke="none">${puffs([[108,92],[120,76],[138,68],[160,68],[180,78],[193,94]],15)}</g><path d="M112 72q8 -10 18 -12M150 52q12 0 18 6M190 76q6 8 7 16" fill="none" stroke="#5a4450" stroke-width="3.4"/>`,
 lobe:hoop('#ff9f6b',13),wear:'<path d="M124 204Q150 226 176 204L180 236Q150 254 120 236Z" fill="#7f4a8b"/><path d="M122 220Q150 240 178 220" fill="none" stroke-width="2.4"/>'},
theo:{skin:'#9c6442',hair:'#3a3036',brow:'#2f262b',top:'#f3ede2',man:1,old:1,cuff:'#fff',beardMouth:'#1f181c',lip:'#c98576',
 back:'<path d="M99 122C94 76 118 50 150 50S206 76 201 122Z" fill="#3a3036"/>',
 front:'<path d="M98 122C94 78 116 52 150 52S206 78 202 122C196 104 186 88 170 84C152 86 132 84 122 88C108 96 102 110 98 122Z" fill="#3a3036"/><path d="M104 104q2 -14 8 -22M196 104q-2 -14 -8 -22" stroke="#b5adb5" stroke-width="5" fill="none"/>',
 beard:'<path d="M101 142C104 188 126 208 150 209C174 208 196 188 199 142C192 162 180 162 168 162Q150 156 132 162C120 162 108 162 101 142Z" fill="#4a3f46"/><path d="M135 172Q150 162 165 172Q168 184 150 187Q132 184 135 172Z" fill="#a86f50" stroke="none"/><path d="M121 187q5 8 12 12M150 196v7M179 187q-5 8 -12 12" stroke="#b5adb5" fill="none" stroke-width="4"/>',
 acc:specs('#ffd04a'),
 wear:'<path d="M126 222L150 258L174 222L192 232L166 276L150 258L134 276L108 232Z" fill="#fff"/><path d="M143 262h14l6 14l-8 64h-12l-6 -64z" fill="#e0a526"/>'},
wren:{skin:'#f3cfb0',hair:'#b8542c',brow:'#a04522',top:'#f6e3b8',lip:'#c25a4c',eye:'#4f7a4a',bare:1,
 back:'<path d="M150 60C108 58 92 96 94 146H206C208 96 192 58 150 60Z" fill="#b8542c"/><path d="M194 150C214 166 218 184 210 200C222 214 220 232 210 244C216 260 208 276 200 284C190 274 186 260 192 246C180 234 180 216 190 204C180 190 180 168 194 150Z" fill="#b8542c"/><path d="M190 204q10 6 20 -4M192 246q10 6 18 -2" fill="none"/>',
 front:'<path d="M94 146C92 100 112 78 150 78C188 78 208 100 206 146C200 122 190 104 160 94C136 98 106 108 94 146Z" fill="#b8542c"/><ellipse cx="150" cy="76" rx="98" ry="18" fill="#eac36e"/><path d="M100 74C102 36 124 18 150 18S198 36 200 74Q150 90 100 74Z" fill="#f3d488"/><path d="M100 66Q150 84 200 66L200 75Q150 92 100 75Z" fill="#4f9a78"/>',
 mark:`<g fill="#b8542c" opacity=".7">${puffs([[112,150],[120,154],[127,149],[173,149],[180,154],[188,150]],1.9)}</g>`,
 wear:'<path d="M106 276L112 234M194 276L188 234" stroke-width="16"/><path d="M106 276L112 234M194 276L188 234" stroke="#4f7f5e" stroke-width="10"/><path d="M100 340V274H200V340Z" fill="#4f7f5e"/><circle cx="108" cy="282" r="5" fill="#ffd04a"/><circle cx="192" cy="282" r="5" fill="#ffd04a"/>'},
odell:{skin:'#b87a52',hair:'#ece8ee',brow:'#f4f1f5',top:'#7a3f3a',man:1,old:1,cuff:'#5e2e2a',
 back:'<path d="M98 146C90 120 98 100 106 96L194 96C202 100 210 120 202 146Z" fill="#ece8ee"/>',
 tache:'<path d="M150 164C138 156 122 162 114 176C128 180 142 178 150 172C158 178 172 180 186 176C178 162 162 156 150 164Z" fill="#ece8ee"/>',
 acc:'<g fill="#bfe3f266"><circle cx="130" cy="76" r="15"/><circle cx="170" cy="76" r="15"/><path d="M145 74q5 -4 10 0M115 78L102 90M185 78L198 90" fill="none"/></g>',
 wear:'<path d="M126 222L150 290L174 222Q150 250 126 222Z" fill="#f3ede2"/><path d="M122 224L150 296L178 224" fill="none" stroke-width="9" stroke="#5e2e2a"/><path d="M150 296V340"/><circle cx="150" cy="318" r="3.4" fill="#ffd04a"/><path d="M138 243l12 6l12 -6v16l-12 -6l-12 6z" fill="#4c8fd6" stroke-width="2.6"/>'}};

// The robot shows its mood with eye shapes, brows on its forehead and the light on top.
const robot=m=>{
 const id='pr'+(++uid);
 const g='#8ff0dc',eyes={
  calm:'<circle r="11"/>',
  smile:`<path d="M-12 6Q0 -14 12 6" fill="none" stroke="${g}" stroke-width="7"/>`,
  care:'<path d="M-10 -9Q0 -7 11 1Q10 11 0 11Q-11 11 -11 0Z"/>',
  listen:`<circle r="14.5"/><circle cx="4" cy="-5" r="4" fill="#fff"/>`,
  write:'<path d="M-12 4H12Q9 15 0 15T-12 4Z"/>'}[m];
 const brow={care:'M-14 -3Q0 -3 14 8',listen:'M-13 -2Q0 -11 13 -2'}[m];
 const pair=(b,y)=>`<g transform="translate(126 ${y}) scale(-1 1)">${b}</g><g transform="translate(174 ${y})">${b}</g>`;
 const lips={calm:'M138 176q12 9 24 0',care:'M141 177q9 5 18 0',listen:'M143 177q7 4 14 0',write:'M142 178q8 3 15 -2'}[m];
 return `<g ${OUT} stroke-width="4"><rect x="134" y="186" width="32" height="40" fill="#b9b4c2"/><rect x="66" y="220" width="168" height="160" rx="46" fill="#f07a5a"/><path d="M206 224C222 262 222 300 216 340H232V262Q230 232 206 224Z" fill="#0002" stroke="none"/><g fill="#ffd04a" stroke-width="3"><circle cx="138" cy="262" r="6"/><circle cx="162" cy="262" r="6" fill="#8ff0dc"/></g>
<g ${HEAD}><g transform="translate(0 ${m==='write'?6:0})"><path d="M150 56V34"/><circle cx="150" cy="26" r="${m==='listen'?12:10}" fill="${m==='smile'||m==='listen'?'#fff0a8':'#ffd04a'}"/><path d="M74 112h-7q-7 0 -7 9v16q0 9 7 9h7zM226 112h7q7 0 7 9v16q0 9 -7 9h-7z" fill="#b9b4c2"/><rect x="74" y="56" width="152" height="142" rx="50" fill="#fff"/><clipPath id="${id}"><rect x="75.5" y="57.5" width="149" height="139" rx="49"/></clipPath><path d="M196 50Q211 78 211 106V148Q211 176 196 204H240V50Z" fill="#d9d3e6" stroke="none" clip-path="url(#${id})"/><rect x="92" y="88" width="116" height="72" rx="32" fill="${INK}" stroke="none"/>
<g ${EYES} fill="${g}" stroke="none"><g class="pupil" style="--f:1">${pair(eyes,m==='smile'?125:124)}</g></g><g fill="none" stroke="#ffd04a" stroke-width="5"><circle cx="126" cy="124" r="21"/><circle cx="174" cy="124" r="21"/><path d="M147 122h6"/></g>
${brow?`<g fill="none" stroke-width="5">${pair(`<path d="${brow}"/>`,m==='listen'?79:75)}</g>`:''}<g class="mouth">${m==='smile'?'<path d="M134 171Q150 176 166 171Q164 188 150 188T134 171Z" fill="#74283a" stroke-width="3"/><g fill="#ff9f8a" stroke="none"><ellipse cx="108" cy="172" rx="10" ry="6"/><ellipse cx="192" cy="172" rx="10" ry="6"/></g>':`<path d="${lips}" fill="none"/>`}</g></g></g></g>`};

/* stand-ins, until these seven have a picture of their own */
for(const [k,like,top] of [['theo','ines','#3f7f8c'],['kofi','jules','#d9824a'],['yasmin','mara','#4fa79b'],['charlie','wren','#4c6fb8'],['marisol','mara','#58b37c'],['freya','ines','#c94f7c']])CAST[k]={...CAST[like],top};
window.Portrait=(id,mood='calm')=>{const m=BROW[mood]?mood:'calm';return CAST[id]?person(CAST[id],m):robot(m)};
Portrait.look={robot:{metal:1}};
for(const k in CAST)Portrait.look[k]={skin:CAST[k].skin,sleeve:CAST[k].top,bare:!!CAST[k].bare,cuff:CAST[k].cuff};
})();
