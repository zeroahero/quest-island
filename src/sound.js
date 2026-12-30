// Every sound is made here in code, so there are no recordings to license. Silent until the player turns it on.
const Sound=(()=>{let x,out,on=false,bed=[],timer,now='';
 const noise=()=>{const b=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=x.createBufferSource();s.buffer=b;s.loop=true;return s};
 const hush=(type,f,q,v)=>{const s=noise(),l=x.createBiquadFilter(),g=x.createGain();l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.value=0;g.gain.linearRampToValueAtTime(v,x.currentTime+1.2);s.connect(l).connect(g).connect(out);s.start();bed.push([s,g])};
 const tone=(f,to,len,v,type='sine',wait=0)=>{const o=x.createOscillator(),g=x.createGain(),t=x.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.03,len/3));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.05)};
 const puff=(f,len,v,wait=0)=>{const s=noise(),l=x.createBiquadFilter(),g=x.createGain(),t=x.currentTime+wait;l.type='bandpass';l.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(l).connect(g).connect(out);s.start(t);s.stop(t+len)};
 const EV={bird:()=>{const f=2200+Math.random()*900;for(let i=0;i<3;i++)tone(f,f*1.35,.09,.035,'sine',i*.13)},clink:()=>{tone(2600,2500,.25,.02);tone(3900,3800,.18,.012)},crackle:()=>puff(1800+Math.random()*2000,.05,.12),tick:()=>puff(3200,.03,.05),cricket:()=>{for(let i=0;i<4;i++)tone(4300,4300,.04,.012,'triangle',i*.07)}};
 const SET={hall:[['lowpass',260,.5,.05],['tick']],rel:[['lowpass',420,.5,.05],['crackle','crackle','tick']],family:[['lowpass',500,.5,.03],['bird','bird','clink']],dating:[['bandpass',420,.6,.09],['clink','clink','tick']],partner:[['lowpass',300,.5,.04],['tick','crackle']],sex:[['lowpass',240,.5,.05],['cricket','cricket']],mine:[['lowpass',240,.5,.04],['tick']]};
 const stop=()=>{clearInterval(timer);if(!x)return;for(const [s,g] of bed){g.gain.cancelScheduledValues(x.currentTime);g.gain.linearRampToValueAtTime(0,x.currentTime+.5);s.stop(x.currentTime+.6)}bed=[]};
 const place=(k,wet)=>{const id=k+(wet?'+':'');if(!on||id===now)return;now=id;stop();const [b,ev]=SET[k]||SET.hall;hush(...b);if(wet)hush('highpass',1400,.3,.05);timer=setInterval(()=>{if(!document.hidden&&Math.random()<.55)EV[ev[Math.random()*ev.length|0]]()},900)};
 return{get on(){return on},toggle(v,k,wet){on=v;now='';if(on){x??=new (window.AudioContext||window.webkitAudioContext)();out??=(()=>{const g=x.createGain();g.gain.value=1.6;g.connect(x.destination);return g})();x.resume();place(k,wet)}else stop()},place,
  /* a soft murmur, one blip for every few letters, for devices that can't read aloud */
  mutter(f,c){if(!on)return;const n=f*2**(((c.charCodeAt(0)*7)%5-2)/12);tone(n,n*.93,.075,.06,'triangle');tone(n*2,n*1.9,.05,.012)},
  fx(k){if(!on)return;({slam:()=>{tone(120,48,.16,.16);puff(320,.13,.2);puff(1500,.04,.07)},creak:()=>tone(170+Math.random()*60,260,.2,.02,'sawtooth'),door:()=>{tone(150,95,.38,.05,'sawtooth');puff(700,.12,.12,.36)},page:()=>puff(2600,.22,.1),jump:()=>tone(240,560,.16,.05,'triangle'),whoosh:()=>puff(1100,.22,.09),land:()=>{tone(150,60,.12,.12);puff(400,.08,.12)},cat:()=>{for(let i=0;i<14;i++)tone(58,52,.06,.09,'triangle',i*.07)},lamp:()=>puff(2400,.03,.2),ding:()=>{tone(660,660,.35,.05,'triangle');tone(990,990,.5,.04,'triangle',.11)}})[k]?.()}}})();

/* Out loud, with the voices already on the device. Voices that would send the words to another company are left out. */
const Voice=(()=>{const s=window.speechSynthesis,ok=typeof SpeechSynthesisUtterance==='function';let list=[],broken=false,now=null,held;
 const look=()=>{try{list=s.getVoices().filter(v=>v.localService&&/^en/i.test(v.lang))}catch{}};if(s&&ok){look();s.addEventListener?.('voiceschanged',look)}
 /* pitch, speed, murmur note, and voices that suit them where the device has them */
 const WHO={robot:[1.5,1.05,330,/Samantha|Google/],mara:[1.12,1,262,/Samantha|Ava|Zira/],bea:[.88,.9,208,/Moira|Fiona|Kate|Hazel/],jules:[.98,1.03,156,/Aaron|Alex|David|Tom/],ines:[1,.94,233,/Karen|Serena|Susan/],cleo:[1.05,1.06,247,/Tessa|Allison|Zira/],theo:[.88,1,139,/Daniel|Oliver|George|Mark/],wren:[1.18,.95,277,/Karen|Nicky|Hazel/],odell:[.72,.9,117,/Fred|Rishi|Gordon|David/]};
 const stop=()=>{clearTimeout(held);const n=now;now=null;if(s&&ok&&n){try{s.cancel()}catch{}n.end()}};
 return {can:()=>!!s&&ok&&!broken&&list.length>0,note:w=>WHO[w][2],stop,get on(){return !!now},
  say(t,w,{fail,end}){stop();const [p,r,,like]=WHO[w],u=new SpeechSynthesisUtterance(t),me=now={end},v=list.find(v=>like.test(v.name))||list.find(v=>v.default)||list[0];u.voice=v;u.lang=v.lang;u.pitch=p;u.rate=r;
   const bad=()=>{if(now!==me)return;now=null;broken=true;clearTimeout(held);try{s.cancel()}catch{}fail()};
   u.onstart=()=>clearTimeout(held);u.onend=()=>{if(now===me){now=null;end()}};u.onerror=bad;held=setTimeout(bad,2500);try{s.speak(u)}catch{bad()}}}})();
document.addEventListener('visibilitychange',()=>{if(document.hidden)Voice.stop()});
