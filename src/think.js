// Someone thinking before they answer. A talk that needs depth gets a pause that looks real: something said or nothing at all,
// a pencil to the temple, a look away, then notes, a look up, more notes. The pieces are mixed fresh each time and remembered on
// the device, so the same words or the same start don't come round again until the others have been used.
// The poses are only names. How each one looks is in style.css, under [data-pose], and in talk.js, so new drawings can keep them.
const Think=(()=>{
const POSES=['think-temple','think-chin','think-lips','look-away','look-up','look-mug','look-book','nod','sip','still','write','cross-out','habit'];
/* they suit any host, and they fit a question or a remark */
const LINES=['Can I think for a moment?','Hmm. Give me a second with that.','Let me sit with that for a second.','Wait. Let me think about that one.','That deserves a real answer. One moment.','Hold on, I want to get this right.','Okay. Let me think.','Let me chew on that.','I have half a thought. Let me find the other half.','There’s something in that. Give me a moment.','Let me write something down first.','One second. I’m putting it together.','I don’t want to rush this one.','Let me look at that from another side.','Hang on, I’m getting there.','Can I take a minute with this?','Hmm. That’s not a quick one.','Let me go back over what you said.','Bear with me. I’m thinking.','Something’s coming. Give it a second.','Let me get this down while I have it.','I want to think before I talk.','Huh. Let me turn that over.','Mind if I think on paper?','Just a moment. My pencil’s catching up.','Let me find the right words.','That one needs a minute.','Give me a second. I’m connecting two things.','A slow answer’s coming. Better than a fast one.','Okay, let me really think about that.','Quiet for a second. Good quiet.','Let me try that thought on first.'];
const GRAVE=['I’m here. Let me think about that with care.','Thank you for telling me. Give me a moment.','Let me take this slowly.','I’m still here. I’m just thinking.','That matters. I want to answer it well.','I want to be careful with this one.','No rush here. Let me think.','I’m staying right here while I think.'];
let mem={lines:[],acts:[]},run=0,timer=0,on=false,kind='',pose='',h={};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=(l,not)=>{const m=l.filter(x=>x!==not);return m[Math.random()*m.length|0]};
/* a line nobody has heard lately. When every one has been used they start again, but never with the last few */
const line=grave=>{const all=grave?GRAVE:LINES,used=()=>all.filter(t=>mem.lines.includes(t));let l=all.filter(t=>!mem.lines.includes(t));
 if(!l.length){const late=used().length>4?mem.lines.filter(t=>all.includes(t)).slice(-4):[];mem.lines=mem.lines.filter(t=>!all.includes(t)||late.includes(t));l=all.filter(t=>!late.includes(t))}
 const t=pick(l);mem.lines=[...mem.lines,t];return t};
/* how it starts: two or three poses and then the first notes. kind is deep, grave (still and gentle) or quiet (just notes, no words) */
const opening=kind=>{const make=()=>{
  if(kind==='quiet')return {says:false,steps:[...Math.random()<.4?[[pick(['nod','look-book']),rnd(900,1500)]]:[],['write',rnd(1600,3200)],[pick(['look-up','think-temple','look-book','think-chin']),rnd(1400,2600)],['write',rnd(900,2600)]]};
  if(kind==='grave')return {says:Math.random()<.6,steps:[[pick(['still','look-book','think-chin']),rnd(3000,4600)],[pick(['nod','look-book','still']),rnd(2200,3600)],['write',rnd(1500,2800)]]};
  const says=!mem.acts.length||Math.random()<.68,a=says?pick(['think-temple','think-temple','think-chin','think-lips','look-up']):pick(['think-temple','think-chin','think-lips','look-away','look-up','look-mug','look-book','sip','nod']),steps=[[a,rnd(2000,3600)]];
  if(Math.random()<.55)steps.push([pick(['look-away','think-lips','look-mug','think-chin','sip','look-up','nod','habit'],a),rnd(1300,2500)]);
  steps.push(['write',rnd(1100,4000)]);return {says,steps}};
 /* the start is what people notice, so it differs from the last few */
 const sign=o=>kind[0]+(o.says?'!':'.')+o.steps.map(([p,ms])=>p+(ms>2600?'+':'')).join('>');let o,s;for(let i=0;i<24;i++){o=make();s=sign(o);if(!mem.acts.includes(s))break}
 mem.acts=[...mem.acts,s].slice(-14);return {...o,line:o.says?line(kind==='grave'):''}};
/* after that: notes, a pause, notes, for as long as it takes */
let sipped=0;const next=()=>{if(pose!=='write'&&pose!=='cross-out'||Math.random()<.12&&pose==='cross-out')return ['write',kind==='grave'?rnd(1500,3200):rnd(800,4400)];
 if(kind==='grave')return [pick(['still','look-book','nod']),rnd(2600,4400)];
 const l=['look-up','look-away','think-lips','think-temple','think-chin','look-book','look-book','nod','habit','habit'];if(pose==='write')l.push('cross-out');if(Date.now()-sipped>25e3)l.push('sip');return [pick(l,pose),rnd(900,2400)]};
const strike=p=>{pose=p;if(p==='sip')sipped=Date.now();h.pose?.(p)};
const step=(q,id)=>{if(id!==run)return;const [p,ms]=q.length?q.shift():next();strike(p);timer=setTimeout(()=>step(q,id),p==='cross-out'?900:ms)};
const stop=()=>{run++;clearTimeout(timer);if(!on)return;on=false;kind=pose='';h.pose?.('')};
return {POSES,LINES,GRAVE,line,opening,stop,get on(){return on},get kind(){return kind},get pose(){return pose},
 remember(m){mem=m},
 start(k,hooks){stop();h=hooks;on=true;kind=k;const id=++run,o=opening(k);step([...o.steps],id);if(o.line)setTimeout(()=>{if(id===run)h.say?.(o.line)},450);return o},
 /* the answer is here: look up from the page, and that is all. Gives back how long to hold it */
 finish(){run++;clearTimeout(timer);const was=pose;strike(kind==='grave'?'still':'look-up');return was==='look-up'||was==='still'?150:600}}})();
