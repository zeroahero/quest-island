// Peas at Large: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
let kept=null,tour=0,rested=0;
// the first run of every aisle that looks different, and runs with a trolley in them
const TOUR=[0,1,7,12,19,24,31,36];
// where somebody good would steer to now: every place across the floor is weighed by what comes soon
const steer=R=>{const n=R.n,half=Math.min(2.6,R.r*Math.sqrt(n)*.9+.2),v=R.v||R.speed;let best=-1e9,to=R.x;
 for(let x=-4.2;x<4.3;x+=.3){let s=-Math.abs(x-R.x)*.4-Math.abs(x)*.05;
  for(const o of R.T){if(o.gone||o.t==='zone'&&o.k!=='sun')continue;const d=(o.t==='tins'?o.z0:o.z)-R.z,end=(o.z1||o.z)-R.z;if(end<-1.5||d>26)continue;const near=Math.exp(-Math.max(0,d)/11),soon=R.t+Math.max(0,d)/v;
   if(o.t==='gate'){if(d<0||o.used&&o.op==='+')continue;let a=o.x0,b=o.x1,op=o.op,k=o.n;if(o.mv){const c=Math.sin(soon*1.15+o.ph)*o.mv,w=(b-a)/2;a=c-w;b=c+w}
    if(o.fl===1&&(Math.floor((R.t+Math.max(0,d-5.5)/v)/FLIP)&1)!==o.fk){op=o.op2;k=o.n2}
    const in_=clamp((Math.min(b,x+half)-Math.max(a,x-half))/(2*half),0,1);s+=near*(op==='x'?in_*n*(k-1):op==='+'?(in_>.15?k*(.7+.3*in_):0):op==='-'?-in_*Math.min(n,k)*1.5:in_*3)}
   else if(o.t==='foe'){const g=Math.abs(x-o.x)-o.w-half*.7;if(g<0)s-=near*Math.min(n,o.n)*1.3*Math.min(1,-g+.3)}
   else if(o.t==='tins'){if(x>o.x0-half*.8&&x<o.x1+half*.8)s-=near*n*1.6}
   else if(o.t==='box'){if(Math.abs(x-o.x)<o.w)s+=near*(d>7?8:-o.n)}
   else if(o.t==='cart'){if(!o.used&&Math.abs(x-o.x)<o.w)s+=near*(20+n)}
   else if(o.t==='lost'||o.t==='sauce'){if(Math.abs(x-o.x)<.9)s+=near*14}
   else if(o.t==='coin'){if(Math.abs(x-o.x)<.7)s+=near*1.5}
   else if(o.t==='paw'){if(!o.done&&Math.abs(x-o.x)<o.w+half*.6)s-=near*n*.5}
   else if(o.t==='zone'){if(d<4&&x>o.x0&&x<o.x1)s+=6}}
  if(s>best){best=s;to=x}}
 return to};
const tourRun=()=>{const l=TOUR[tour++%TOUR.length];D.lv=l;D.up.start=Math.min(12,Math.round(l*.36));D.up.rate=Math.min(10,Math.round(l*.25));D.have=D.team=l>5?TEAM.slice(0,Math.ceil(l/12)).map(t=>t.id):[];D.up.seat=2;D.runs=0;rested=0;
 $('tale').className='off';$('top').style.visibility='';$('hail').classList.remove('on');hailT=0;slow=shake=0;panel='';fresh(l);go()};
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true,
 back:()=>{if(mode==='run')held=true},
 rest:()=>panel?100:0,
 tell:told,
 show:{
  start(){kept=D;D=blank();D.mute=kept.mute;tour=kept.runs?1+Math.random()*(TOUR.length-1)|0:0;tourRun()},
  step(){if(mode==='run'&&!panel){held=false;idle=0;R.tx+=clamp(steer(R)-R.tx,-.7,.7)}
   // they roll on over the line for a moment, then the next aisle
   else if(mode!=='end'||panel||++rested>(R.over==='home'?17:9))tourRun()},
  // somebody new rolls on from here with no stickers and nothing in the way for two seconds. Anybody else is back where they were
  end(){const here=at===0&&mode==='run'&&R.n>5&&!(R.end-R.z<45);D=kept;kept=null;slow=0;P0=null;
   if(!D.runs&&!D.lv){if(here){R.coins=0;R.found=0;for(const o of R.T)if(o.t==='foe'&&!o.gone&&o.z>R.z-2&&o.z<R.z+18){o.gone=1;R.ev.push({k:'pop',x:o.x,z:o.z,w:o.w,kind:o.k})}held=false;hud()}else{fresh(0);go()}return}
   fresh(D.at==='take'?'take':Math.min(D.lv,LV.length-1));if(D.lv>=LV.length&&!D.end)finale()}
 }
});
