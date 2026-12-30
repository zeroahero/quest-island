// The zoo: where every animal you have caught lives. Seven toy-brick islands round a plaza, one a rarity,
// each grander than the last. Everything is our own design. Where an animal is at any moment comes only
// from the clock and its own seed, so nothing has to be remembered between frames.
window.Zoo=(()=>{
 const{sin,cos,PI,max,min,abs,atan2,hypot,floor,sqrt,tan,atan,round,ceil}=Math,{add,tube,dot,at,point,ID,keep,wash}=Clay;
 const TAU=PI*2,hold=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,k)=>a+(b-a)*k,mixp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 const ease=(a,b,x)=>{const k=hold((x-a)/(b-a));return k*k*(3-2*k);},turnTo=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
 const rnd=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s);};
 const AT=[600,0,0],YAW=-.418,ZM=at(ID,...AT,0,YAW);// turned like the canyon,so the brick studs line up
 const SHINY={gloss:1},SOFT={gloss:.12},GOLD={metal:1,gloss:.85},STUD=q=>({metal:-1,gloss:q});
 const RAD=[7.5,7.8,8.4,9,10.5,12.5,13],TINT=[0xc9a06a,0x4fd34a,0x2f8cff,0xb04cff,0xffb51f,0xff4f8a,0x40f0ff];
 const SPOTS=[0,1,2,3,4,5,6].map(i=>{const a=PI+(i-6)*TAU/7,R=[27,27,28,29,32,37,40][i];return{tier:i,a,r:RAD[i],x:sin(a)*R,y:i===6?6:0,z:cos(a)*R,f:a+PI};});
 for(const p of SPOTS){p.M=at(ZM,p.x,p.y,p.z,0,p.f);p.p=point(ZM,[p.x,p.y,p.z]);p.sign=point(p.M,[3.6,3.2,p.r+.6]);}
 const pens=SPOTS;
  // A spot inside a pen (x to the side, z towards the plaza) as a spot on the zoo's own grid
 const inPen=(p,x,z)=>[p.x+x*cos(p.f)+z*sin(p.f),p.z-x*sin(p.f)+z*cos(p.f)];

 /* ---- Scenery,drawn once and kept ---- */
 const box=(x,y,z,w,h,d,hex,look,ry=0,M=ZM)=>add('box',at(M,x,y,z,0,ry,0,w,h,d),hex,look);
 const put=(shape,M,x,y,z,sx,sy,sz,hex,look,rx=0,ry=0,rz=0)=>add(shape,at(M,x,y,z,rx,ry,rz,sx,sy,sz),hex,look);
 const ball=(M,x,y,z,r,hex,look)=>put('ball',M,x,y,z,r,r,r,hex,look);
 // The measuring post: a stripe for every half metre, so you can see how big or small everyone is
 const post=(M,x,z)=>{put('peg',M,x,0,z,.55,.2,.55,0x3a2468,SOFT);for(let k=0;k<8;k++)put('peg',M,x,.2+k*.5,z,.17,.5,.17,k%2?0xfff6e6:0xff5a8a,SHINY);for(let k=1;k<5;k++)box(x+.3,k+.16,z,.5,.08,.12,0xffc83a,SHINY,0,M);ball(M,x,4.45,z,.32,0xffc83a,SHINY);};
 // A round island made of rows of bricks
 const disc=(x,z,rad,y0,y1,hex,q)=>{for(let v=-rad;v<rad-.1;v+=1.5){const m=v+.75,half=max(.75,round(sqrt(max(0,rad*rad-m*m))/.75)*.75);box(x,y0,z+m,half*2,y1-y0,1.5,hex,STUD(q));}};
 const tree=(x,y,z,k,trunk,leaf)=>{const b=(dx,dy,dz,w,h,d,hex)=>box(x+dx*k,y+dy*k,z+dz*k,w*k,h*k,d*k,hex,STUD(.3));b(0,0,0,.75,2.2,.75,trunk);b(0,2.2,0,3,.8,3,leaf);b(0,3,0,2.2,.8,2.2,leaf);b(0,3.8,0,1.2,.6,1.2,leaf);};
 const flower=(M,x,z,hex)=>{tube(M,[[x,0,z],[x,.5,z]],.05,.05,0x2f9c1a);ball(M,x,.6,z,.19,hex,SOFT);ball(M,x,.72,z,.09,0xffe04a,SOFT);};
 const palm=(M,x,z,h,lean)=>{const top=[x+lean,h,z];tube(M,[[x,0,z],[x,h*.4,z],[x+lean*.4,h*.8,z],top],.34,.2,0x8a5a30,SOFT);for(let i=0;i<7;i++){const a=i/7*TAU,c=cos(a),s=sin(a);tube(M,[top,[top[0]+c,h+.8,z+s],[top[0]+c*2,h+.5,z+s*2],[top[0]+c*2.7,h-.9,z+s*2.7]],.28,.03,i % 2?0x2bbf2a:0x48d93a,SOFT);}ball(M,top[0]+.2,h-.3,z+.2,.26,0x6b4020);ball(M,top[0]-.2,h-.25,z-.1,.26,0x6b4020);};
 const crystal=(M,x,z,h,hex,tilt=0)=>{put('cone',M,x,0,z,h*.2,h,h*.2,hex,{gloss:1,glow:.22},0,0,tilt);put('cone',M,x+h*.15,0,z+.1,h*.11,h*.55,h*.11,hex,{gloss:1,glow:.35},0,0,tilt-.4);};
 const column=(M,x,z,h)=>{put('peg',M,x,0,z,.75,.35,.75,0xf2c14a,GOLD);put('peg',M,x,.3,z,.48,h,.48,0xfff4dc,SHINY);put('peg',M,x,h+.2,z,.75,.4,.75,0xf2c14a,GOLD);};
 const dome=(M,x,y,z,k)=>{put('bulb',M,x,y,z,k,k*.9,k,0xffc22e,GOLD);put('cone',M,x,y+k*1.65,z,k*.09,k*.8,k*.09,0xffdf70,GOLD);ball(M,x,y+k*2.5,z,k*.14,0xffdf70,GOLD);};

 function fence(p,soft){
 const M=p.M,r=p.r,i=p.tier,gate=2/r,n=ceil((TAU-gate*2)*r/(soft?2.4:i===1?1:1.6)),where=k=>{const a=gate+(TAU-gate*2)*k/n;return[sin(a)*r,cos(a)*r,a];};
 for(let k=0;k<=n;k++){
 const[x,z,a]=where(k),q=k<n&&where(k+1),rail=(y,rad,hex,look)=>q&&tube(M,[[x,y,z],[q[0],y,q[1]]],rad,rad,hex,look);
 if(i===0){put('box',M,x,-.05,z,.22,.9+rnd(k)*.6,.18,k % 3?0xa06a34:0x7d4f26,SOFT,(rnd(k+3)-.5)*.35,a,(rnd(k+9)-.5)*.4);if(rnd(k+5)>.2)tube(M,[[x,.55+rnd(k)*.25,z],[q?q[0]:x,.55+rnd(k+1)*.25,q?q[1]:z]],.07,.07,0x8a5a2c,SOFT);}
 else if(i===1){put('box',M,x,0,z,.34,.95,.14,0xfff8ea,SHINY,0,a);put('cone',M,x,.93,z,.2,.3,.09,0xfff8ea,SHINY,0,a);rail(.45,.07,0x2fb6e8);}
 else if(i===2){put('peg',M,x,0,z,.17,1.5+rnd(k)*.3,.17,0xd8b23c,SHINY);ball(M,x,.8,z,.2,0x9a7a20);rail(1.15,.09,0xc79a2c);rail(.5,.09,0xc79a2c);}
 else if(i===3){put('peg',M,x,0,z,.16,1.2,.16,0x241050,SHINY);const hex=[0xff3ad0,0x30e8ff,0xffe43a][k % 3];ball(M,x,1.35,z,.24,hex,{glow:.9});rail(.95,.07,hex,{glow:.8});rail(.45,.06,0x6a2ae0,{glow:.5});}
 else if(i===4){put('peg',M,x,0,z,.14,1.35,.14,0xf2b82c,GOLD);ball(M,x,1.5,z,.23,0xffd860,GOLD);rail(1.15,.08,0xf2b82c,GOLD);if(q)tube(M,[[x,.95,z],[mix(x,q[0],.3),.4,mix(z,q[1],.3)],[mix(x,q[0],.7),.4,mix(z,q[1],.7)],[q[0],.95,q[1]]],.08,.08,0xc4173f,SOFT);}
 else if(i===5){const hex=k % 2?0xff8ad8:0x9ad8ff;put('cone',M,x,0,z,.3,1.7+(k % 2)*.5,.3,hex,{gloss:1,glow:.3});rail(.55,.07,0xeadcff,{glow:.4,gloss:1});}
 else{ball(M,x,1.15+sin(k*1.3)*.25,z,.3,k % 2?0x46f4ff:0xd66aff,{glow:1.1});rail(.55,.05,0x8fe8ff,{glow:.9});}
 }
    // The sign: two posts and a board in the rarity's colour, with one stud for each step of rarity
 const hex=tint(i);
 for(const e of[-1.25,1.25])put('peg',M,3.6+e,0,r+.6,.16,2.4,.16,0x6b4020,SOFT);
 put('box',M,3.6,1.55,r+.6,3.2,1.3,.24,i>3?0xffd860:0xfff2d0,i>3?GOLD:SHINY);put('box',M,3.6,1.68,r+.68,2.9,1.04,.16,hex,SHINY);
 for(let k=0;k<=i;k++)put('spark',M,3.6+(k-i/2)*.38,2.2,r+.8,.17,.22,.1,0xffffff,{glow:.7});
 }
 const tint=i=>{const h=window.Herd&&Herd.TIERS&&Herd.TIERS[i]&&Herd.TIERS[i].hex;return typeof h==='number'?h:typeof h==='string'?parseInt(h.replace('#',''),16):TINT[i];};

  // What makes each island its own little world. Tall things stand outside the fence at the back.
 const WORLDS=[
 {top:0x9a6a3a,side:0x6e4524,q:.3,deco(p,M,r,many){// a muddy patch
 for(const[x,z,k]of[[-2.5,-1,2.4],[2.8,2,1.7],[1,-4,1.3],[-3,3.6,1]])put('dais',M,x,-.22,z,k,1,k*.8,0x4e2e16,{gloss:.95});
 for(const[x,z,y]of[[-3.4,-r-.8,0],[-1.9,-r-1.1,0],[-2.7,-r-.9,1],[4.5,-r-.2,0]]){put('box',M,x,y,z,1.4,1,1,0xf0c43c,SOFT,0,.2);put('box',M,x,y+.3,z,1.44,.14,1.04,0xb4542c,SOFT,0,.2);}
 tube(M,[[2,0,-r-1],[2.2,2,-r-1],[1.6,3,-r-1],[2.6,4.2,-r-1]],.4,.12,0x7a4c28,SOFT);tube(M,[[2,2,-r-1],[3,2.6,-r-1],[3.4,2.7,-r-.8],[3.9,3.5,-r-.8]],.17,.07,0x7a4c28,SOFT);
 for(let k=0;k<many(40);k++){const a=rnd(k)*TAU,d=sqrt(rnd(k+40))*(r+1);for(const e of[-1,1])tube(M,[[sin(a)*d,0,cos(a)*d],[sin(a)*d+e*.2,.3+rnd(k)*.25,cos(a)*d]],.07,.01,0x8fae2e,SOFT);}
 put('peg',M,-r+2.4,0,2.5,.6,.85,.6,0x8c98a8,GOLD);put('hoop',M,-r+2.4,.85,2.5,.62,.3,.62,0x596270,GOLD);}},
 {top:0x4cc92e,side:0x9c5f33,q:.4,deco(p,M,r,many){// a pond
 put('dais',M,0,-.24,-1.8,r*.62,1,r*.48,0xf2dca0,SOFT);put('dais',M,0,-.2,-1.8,r*.55,1,r*.41,0x1f8fe8,{gloss:1,glow:.12});
 for(let k=0;k<many(9);k++){const x=(rnd(k+2)-.5)*r*.8,z=-1.8+(rnd(k+12)-.5)*r*.5;put('dais',M,x,-.04,z,.55,.35,.55,0x35b83a,SHINY);if(k % 3===0){ball(M,x,.2,z,.18,0xff86c0);ball(M,x,.36,z,.08,0xfff08a);}}
 for(let k=0;k<many(34);k++){const a=PI+(rnd(k)-.5)*2.6,d=r+.5+rnd(k+7)*1.1,x=sin(a)*d,z=cos(a)*d,h=1.4+rnd(k+3)*1.5;tube(M,[[x,0,z],[x+.15,h,z]],.06,.04,0x2f9c1a);if(k % 2)put('peg',M,x+.15,h,z,.14,.55,.14,0x7a4320,SOFT);}
 for(let k=0;k<many(14);k++){const a=.5+rnd(k+90)*5.3;flower(M,sin(a)*(r+.9),cos(a)*(r+.9),[0xff6aa8,0xffffff,0xff9a3a][k % 3]);}
 for(const[x,z]of[[-r-.2,-3],[r+.1,-3.6]]){const[u,v]=inPen(p,x,z);tree(u,p.y,v,1.1,0x8a5230,0x37b51c);}}},
 {top:0x1f9a3c,side:0x5a3c20,q:.5,deco(p,M,r,many){// a jungle
 for(const[a,h,l]of[[2.4,6.5,1],[3,5,-.6],[3.5,7,-1.2],[4,4.6,1],[1.9,4.4,.8]].slice(0,many(5)))palm(M,sin(a)*(r+.9),cos(a)*(r+.9),h,l);
 tube(M,[[-4,0,-r-.6],[-4,6.5,-r-.6],[4,6.5,-r-.6],[4,0,-r-.6]],.3,.3,0x3f7a22,SOFT);for(let k=0;k<many(12);k++){const x=-3.4+k*.62,y=4.6-abs(x)*abs(x)*.12;tube(M,[[x,y,-r-.6],[x+.2,y-1-rnd(k),-r-.5]],.05,.03,0x57b32a);ball(M,x+.2,y-1-rnd(k),-r-.5,.17,k % 3?0x57d030:0xff3a5a);}
 for(let k=0;k<many(30);k++){const a=.45+k/30*5.4,d=r+.8+rnd(k)*.8,x=sin(a)*d,z=cos(a)*d;for(let j=0;j<3;j++)tube(M,[[x,0,z],[x+(j-1)*.5,1.2,z],[x+(j-1)*1.1,1.1+rnd(k+j),z+.2],[x+(j-1)*1.6,.4,z+.3]],.22,.02,j % 2?0x45c93a:0x17822e,SOFT);if(k % 4===0)flower(M,x,z+.8,0xff2f5e);}
 for(const[x,z,k]of[[-r+2,-2.5,1],[r-2.2,-1.5,.8]]){put('ball',M,x,.15,z,1.1*k,.7*k,.9*k,0x7d8a78,SOFT);put('ball',M,x+.1,.6*k,z,.8*k,.25*k,.7*k,0x4fae34,SOFT);}}},
 {top:0x2a1466,side:0x1c0d46,q:.5,deco(p,M,r,many){// a disco
 for(let k=0;k<5;k++){const x=(k-2)*2.3;put('box',M,x,0,-r-1,2.1,4+(2-abs(k-2))*.9,.5,[0x6a22d8,0x8a2ae8,0xb03af0][2-abs(k-2)],SHINY);}
 for(const e of[-1,1]){const x=e*(r-.4),z=-r*.55-1;for(let j=0;j<3;j++){put('box',M,x,j*1.5,z,1.7,1.45,1.3,0x1a1a2c,SHINY,0,-e*.5);put('hoop',M,x-e*.34,j*1.5+.72,z+.62,.5,.25,.5,0xd8e0f0,GOLD,PI/2,-e*.5);ball(M,x-e*.34,j*1.5+.72,z+.64,.16,0x30e8ff,{glow:.8});}}
 tube(M,[[0,0,-r-.4],[0,7,-r-.4],[0,8,-r+1],[0,7.6,-r+2]],.14,.1,0xb8c0d8,GOLD);
 for(let k=0;k<many(13);k++){const a=PI*.12*(k-6);put('spark',M,sin(a)*6,4+cos(a)*3,-r-.66,.35,.5,.2,[0xffe43a,0x30e8ff,0xff3ad0][k % 3],{glow:.9});}}},
 {top:0xf2cf78,side:0xc98f1c,q:.28,deco(p,M,r,many){// a golden palace
 const z=-r-1.4;put('box',M,0,0,z,8.4,3.6,1.8,0xfff2d4,SHINY);put('box',M,0,3.6,z,9,.45,2.2,0xf2b82c,GOLD);
 for(let k=-4;k<=4;k++)put('box',M,k,4.05,z,.5,.5,1.8,0xfff2d4,SHINY);
 dome(M,0,4.1,z,1.7);for(const e of[-1,1]){put('peg',M,e*5,0,z,1,5.4,1,0xfff2d4,SHINY);put('hoop',M,e*5,5.4,z,1.1,.5,1.1,0xf2b82c,GOLD);dome(M,e*5,5.4,z,1.05);put('box',M,e*2.6,1.2,z+.95,.8,1.5,.1,0x3a2a8a,SHINY);}
 put('box',M,0,0,z+.95,2,2.4,.1,0x8a1438,SOFT);put('dish',M,0,2.3,z+.95,1,1,.2,0xf2b82c,GOLD);
 put('box',M,0,-.02,0,2.4,.08,r*2+2,0xc4173f,SOFT);for(const e of[-1.3,1.3])put('box',M,e,-.02,0,.2,.11,r*2+2,0xf2b82c,GOLD);
 for(const e of[-1,1])for(const a of[2.15,1.55].slice(0,many(2)))column(M,e*sin(a)*(r+.8),cos(a)*(r+.8),3.2);
 for(let k=0;k<many(30);k++){const a=rnd(k)*TAU,d=sqrt(rnd(k+30))*(r-.5);put('peg',M,sin(a)*d,.02,cos(a)*d,.22,.06,.22,0xffc22e,GOLD);}}},
 {top:0x9a78ea,side:0x6a4ad0,q:.3,deco(p,M,r,many){// a crystal castle
 const z=-r-1.5,tower=(x,z,w,h)=>{put('peg',M,x,0,z,w,h,w,0x86b8f4,SHINY);put('hoop',M,x,h,z,w*1.1,.6,w*1.1,0xf0c8ff,SHINY);put('cone',M,x,h,z,w*1.35,w*3,w*1.35,0xff4fb4,SHINY);ball(M,x,h+w*3.1,z,.22,0xffe04a,{glow:1});for(let j=0;j<3;j++)put('box',M,x,h*(.3+j*.22),z+w*.92,w*.36,h*.11,.12,0x3a1a8a,{glow:.3});};
 tower(0,z-.6,1.5,8);for(const e of[-1,1]){tower(e*3.2,z,1,5.6);tower(e*6,z+1.8,.75,3.8);put('box',M,e*1.8,0,z,2.4,3,.9,0xb49af4,SHINY);for(let k=0;k<3;k++)put('box',M,e*(1.1+k*.8),3,z,.45,.45,.9,0xb49af4,SHINY);}
 put('box',M,0,0,z+.5,1.8,2.6,.9,0x3a1a7a,SHINY);put('ball',M,0,2.6,z+.5,.9,.9,.45,0x3a1a7a,SHINY);
 for(let k=0;k<many(20);k++){const a=.6+k/20*5.1,d=r+.9+rnd(k)*.7;if(abs(a-PI)>.8)crystal(M,sin(a)*d,cos(a)*d,1.3+rnd(k+9)*2.6,[0xff7ad8,0x6ad0ff,0xb48aff,0x7affd8][k % 4],(rnd(k+4)-.5)*.5);}
 put('dais',M,0,-.22,0,r*.6,1,r*.6,0x4a9ae8,SHINY);put('dais',M,0,-.2,0,r*.45,1,r*.45,0xb8a0f6,SHINY);}},
 {top:0x6a36c8,side:0x3a1a80,q:.6,deco(p,M,r,many){// a little planet in the sky
 put('ball',M,0,-r*.72,0,r+.9,r*.66,r+.9,0x8a3ce0,{gloss:.5});put('ball',M,0,-r*.9,0,r*.97,r*.25,r*.97,0xff5fc0,{gloss:.5});
 put('ring',M,0,-r*.5,0,r+4.5,3,r+4.5,0xffd45a,{glow:.55,gloss:1},.16,0,.08);put('ring',M,0,-r*.5,0,r+6,1.6,r+6,0x46f4ff,{glow:.8},.16,0,.08);
 for(let k=0;k<many(22);k++){const a=rnd(k)*TAU,d=sqrt(rnd(k+22))*(r-.8),w=.25+rnd(k+5)*.6;put('hoop',M,sin(a)*d,-.02,cos(a)*d,w,.25,w,0xb27cff,SOFT);}
 for(const[x,z,h]of[[-4,-r-.2,5],[3,-r-.7,7],[6.5,-r+2.4,3.6]]){tube(M,[[x,0,z],[x,h*.5,z],[x+.8,h*.8,z],[x+.5,h,z]],.24,.12,0x46f4ff,{glow:.35});ball(M,x+.5,h+.4,z,.75,0xfff06a,{glow:1});put('ring',M,x+.5,h+.4,z,1.35,.6,1.35,0xff8ae8,{glow:.8},.4);}
 for(let k=0;k<many(10);k++){const a=.8+k*.52;if(abs(a-PI)>.5)crystal(M,sin(a)*(r+.5),cos(a)*(r+.5),1+rnd(k)*1.6,k % 2?0x46f4ff:0xff8ae8);}}},
 ];

 let built=false,thin=false;
 function land(soft=Clay.soft){
 built=true;thin=!!soft;const many=n=>ceil(n*(thin?.35:1));
 keep(()=>{
 box(0,-3.4,0,620,1,620,0x1f7fe0,STUD(.22));// a toy-brick sea
      // The plaza and a path out to every pen
 disc(0,0,14.25,-2.4,-.6,0xc9822c,.25);disc(0,0,15,-.6,0,0xffd048,.5);disc(0,0,7.5,-.55,.03,0xfff2c4,.45);
 put('dais',ZM,0,0,0,4.2,2.4,4.2,0xf2f6ff,SHINY);put('dais',ZM,0,.55,0,3.6,.7,3.6,0x1fa8ff,{gloss:1,glow:.2});put('peg',ZM,0,.5,0,.6,2.6,.6,0xf2f6ff,SHINY);put('dish',ZM,0,2.6,0,1.9,1.4,1.9,0xf2b82c,GOLD);ball(ZM,0,3.5,0,.5,0xffd860,GOLD);
 for(const p of SPOTS){
 const W=WORLDS[p.tier],r=p.r;
 for(let k=0,d=13.5;d<hypot(p.x,p.z)-r-.5;k++,d+=1.9){const high=p.y*ease(12,hypot(p.x,p.z)-r,d);box(sin(p.a)*d,high-.7,cos(p.a)*d,2.6,.7,2.6,p.tier===6?[0xff4a5a,0xffa53a,0xffe43a,0x4ae05a,0x3aa8ff,0xa45aff][k % 6]:k % 2?0xffe7a8:0xf0b860,STUD(.2));}
 disc(p.x,p.z,r+2.25,p.y-.6,p.y,W.top,W.q);disc(p.x,p.z,r+1.5,p.y-(p.tier===6?1.6:2.4),p.y-.6,W.side,.35);
 fence(p,thin);W.deco(p,p.M,r,many);post(p.M,1.7,r-1.2);
 for(const e of[-1,1]){const x=e*2.2-2.6,z=r-2.1;put('dish',p.M,x,0,z,.8,1.1,.8,e<0?0xff5a6a:0x3aa8ff,SHINY);for(let k=0;k<many(9);k++)ball(p.M,x+(rnd(k)-.5)*.8,.5+rnd(k+9)*.15,z+(rnd(k+18)-.5)*.8,.17,[0xff8a2a,0x8ad02a,0xd83a7a,0xffd83a][(p.tier+k % 2)% 4],SOFT);}
 }
 // The board for your luckiest catch, at the front of the plaza
 for(const e of[-1,1])box(e*1.9,0,7.2,.3,3.6,.3,0x8a5a2c,SOFT);box(0,.6,7.1,3.8,3,.18,0x6a2ae0,SHINY);box(0,3.6,7.1,4.2,.35,.4,0xffd23a,GOLD);put('dais',ZM,0,0,8.3,1.6,.9,1.6,0xffd860,GOLD);
      // Trees round the plaza and little islands out at sea
 for(let k=0;k<7;k++){const a=PI+(k-5.5)*TAU/7,x=sin(a)*12.6,z=cos(a)*12.6;tree(x,0,z,.7,0x8a5230,k % 2?0x37b51c:0xff5fc8);}
 for(let k=0;k<many(16);k++){const a=k/16*TAU+rnd(k)*.2,d=66+rnd(k+4)*22,x=sin(a)*d,z=cos(a)*d;disc(x,z,3+rnd(k+8)*2,-3,-1.6,k % 3?0x5ad22c:0xf2d27a,.4);tree(x,-1.6,z,1.1+rnd(k+2)*.8,0x8a5230,[0x37b51c,0xff5fc8,0x25b8d8,0xffc22e][k % 4]);}
 });
 }

 /* ---- Who lives where ---- */
 let at_=-1,drop=null,move=null,from=null,last=null,userYaw=0,userPitch=0,wantYaw=0,wantPitch=0,poke=null,taps=0,intro=false,cached=null,shown=[],lens=null;
 const caughtList=()=>(window.Luck&&Luck.zoo&&Luck.zoo.all)||[];
 const kindsOf=all=>{const k=window.Luck&&Luck.zoo&&Luck.zoo.kinds;return k&&k.has?k:new Set(all.map(c=>c.id));};
 const same=(a,b)=>a===b||a.id===b.id&&a.seed===b.seed&&a.trait===b.trait;
  // For each pen: its catches in the order they get picked to be seen (the newest of each kind, then the special ones, then newest)
 function census(){
 const all=caughtList(),newest=all[all.length-1];if(cached&&cached.n===all.length&&cached.last===newest&&cached.drop===(drop&&drop.c))return cached;
 const list=drop&&!all.some(c=>same(c,drop.c))?[...all,drop.c]:all,kinds=kindsOf(list),H=window.Herd;
 const by=SPOTS.map(p=>{
 const mine=[];for(let i=list.length-1;i>=0;i--){const c=list[i];if(H.by[c.id]&&H.by[c.id].tier===p.tier)mine.push({c,i});}
 const seen=new Set(),score=new Map();for(const m of mine){score.set(m,drop&&same(m.c,drop.c)?5:!seen.has(m.c.id)?4:m.c.shiny?3:m.c.bulk?2:m.c.trait?1:0);seen.add(m.c.id);}
 mine.sort((a,b)=>score.get(b)-score.get(a)||b.i-a.i);
 return{all:mine,missing:H.list.filter(a=>a.tier===p.tier&&!kinds.has(a.id)&&!(drop&&drop.c.id===a.id))};
 });
 return cached={n:all.length,last:newest,drop:drop&&drop.c,by};
 }

  // Where one animal is and what it is up to, from the clock and its seed. It stays inside its own little circle.
 function live(c,slot,t,eyeAt,speed){
 const seed=((c.seed||0)% 9973)+1,P=7+rnd(seed)*5,T=t+rnd(seed+1)*P,k=floor(T/P),u=T-k*P;
 const way=n=>{const a=rnd(seed*3.1+n*17.3)*TAU,d=sqrt(rnd(seed*7.7+n*5.9))*slot.w;return[slot.x+sin(a)*d,slot.z+cos(a)*d];};
 const mood=n=>{const v=rnd(seed*1.7+n*3.3);if(rnd(seed+n*5.7)<.14)return 'win';return c.trait==='sleepy'?v<.8?'sleep':'stare':v<.36?'stare':v<.54?'hop':v<.66?'sleep':'look';};
 const bearing=n=>{const a=way(n-1),b=way(n);return atan2(b[0]-a[0],b[1]-a[1]);},settle=n=>{const m=mood(n);return m==='stare'||m==='hop'||m==='win'?atan2(eyeAt[0]-way(n)[0],eyeAt[1]-way(n)[1]):bearing(n)+(rnd(seed+n*11)-.5)*2;};
 const a=way(k-1),b=way(k),far=hypot(b[0]-a[0],b[1]-a[1]),dur=hold(far/hold(speed,.5,2.2),.6,P*.6),q=ease(0,dur,u),walking=u<dur;
 const o={x:mix(a[0],b[0],q),z:mix(a[1],b[1],q),y:0,h:0,s:{walk:walking?ease(0,.4,u)*(1-ease(dur-.4,dur,u)):0,step:far*q+(k % 50)*3,look:0,shock:0,squash:0,sway:0,proud:0,float:0,lit:9,foam:0,idle:0,caught:0},mood:walking?'walk':mood(k),deep:0};
 o.h=walking?turnTo(settle(k-1),bearing(k),ease(0,.7,u)):turnTo(bearing(k),settle(k),ease(0,.9,u-dur));
 if(!walking){
 const v=u-dur,e=ease(0,.7,v)*(1-ease(P-.7,P,u)),m=o.mood;
 o.s.idle=m==='sleep'?0:e;
 if(m==='win'){if(v<5)o.s.caught=v;}
 else if(m==='stare'){o.s.proud=e;o.s.sway=sin(t*2.4+seed)*.12*e;o.s.look=sin(t*1.1+seed)*.15*e;}
 else if(m==='hop'){const n=v*1.5;if(n<3&&P-u>.7){o.y=abs(sin(n*PI))*.75;o.s.squash=max(0,.25-abs(sin(n*PI)))*.9;}}
 else if(m==='sleep'){o.deep=e;o.s.squash=e*(.3+sin(t*1.7+seed)*.05);}
 else{o.s.look=sin(v*1.6+seed)*e;o.s.sway=sin(t*1.3+seed)*.08*e;}
 }else o.s.sway=sin(o.s.step*2.2)*.05*o.s.walk;
 return o;
 }
  // Twelve places to live: the first ones are spread furthest apart
 const SLOTS=[0,4,2,6,1,5,3,7].map(k=>[sin(k/8*TAU+.4)*.72,cos(k/8*TAU+.4)*.72]).concat([[0,.08],[-.3,-.22],[.3,-.22],[0,.4]]);
 [SLOTS[0],SLOTS[1],SLOTS[2],SLOTS[8]]=[SLOTS[8],SLOTS[0],SLOTS[1],SLOTS[2]];
  // How big one really is here: its own true size, held only to what its pen can take
 const sized=(a,c,p)=>min(a.size*(c.size||1),min(14.5,p.r*1.2)/(a.tall||3));
 // Who fits: the big ones take the back, and nobody is given a place inside somebody else
 function house(mine,p,count,forward,walk){
  if(mine.key===count+'/'+forward)return mine.home;
  const got=mine.all.slice(0,count).map(m=>{const a=Herd.by[m.c.id],K=sized(a,m.c,p);return{c:m.c,a,K,h:K*(a.tall||3)};}).sort((a,b)=>b.h-a.h),home=[];
  for(const g of got){
   const f=g.h*.34,spot=(g.h>4?[[0,-.35],...SLOTS].sort((a,b)=>a[1]-b[1]):SLOTS).find(s=>home.every(o=>hypot(o.x-s[0]*walk,o.z-forward-s[1]*walk)>(o.f+f)*.85));
   if(!spot)continue;
   const x=spot[0]*walk,z=spot[1]*walk+forward,free=home.reduce((v,o)=>min(v,hypot(o.x-x,o.z-z)-o.f-f),walk-hypot(x,z-forward));
   home.push({...g,f,x,z,w:hold(free*.6,.15,walk*.22)});
  }
  mine.key=count+'/'+forward;return mine.home=home;
 }
 const flames=(out,size)=>{for(const f of(out&&out.flames)||[]){dot(f[0],f[1],f[2],.5*size,0xff9a3a,.5);dot(f[0],f[1],f[2],1.3*size,0xff7a2a,.09);}};

 /* ---- The crane that brings a new one in ---- */
 const FALL=2.3,DROP_END=FALL+1.6;
 function crane(p,spot,u,high,top){
 const M=p.M,r=p.r,bx=spot.x>0?r+1.2:-r-1.2,bz=-2,away=ease(FALL,DROP_END+.6,u),ax=mix(spot.x,bx*.4,away),az=mix(spot.z,bz,away);
 for(let y=0;y<top;y+=1.5)add('box',at(M,bx,y,bz,0,0,0,.7,1.45,.7),y % 3?0xffb81f:0xffd43a,SHINY);
 tube(M,[[bx,top,bz],[ax,top,az]],.24,.2,0xffc22e,SHINY);tube(M,[[bx,top+1.5,bz],[mix(bx,ax,.7),top,mix(bz,az,.7)]],.06,.06,0x333a50);tube(M,[[bx,top,bz],[bx,top+1.5,bz]],.2,.15,0xffc22e);
 add('box',at(M,bx,top-1.5,bz,0,0,0,1.5,1.3,1.5),0xff5a3a,SHINY);
 const hook=u<FALL-.5?high:mix(high,top-1.5,ease(FALL-.5,DROP_END,u));tube(M,[[ax,top,az],[ax,hook,az]],.05,.05,0x222838);add('hoop',at(M,ax,hook,az,PI/2,0,0,.35,.6,.35),0x8c98a8,GOLD);
 }
 function confetti(p,spot,u,much){
 for(let i=0;i<ceil(70*much);i++){const a=rnd(i)*TAU,v=2+rnd(i+70)*4.5,up=5+rnd(i+140)*7,x=spot.x+sin(a)*v*min(u,1.2),z=spot.z+cos(a)*v*min(u,1.2),y=max(.05,1+up*u-6*u*u);add('box',at(p.M,x,y,z,u*(3+i % 5),a+u*2,0,.26,.05,.16),[0xff3a6a,0xffd43a,0x3ae0ff,0x6ae04a,0xc05aff,0xffffff][i % 6],{glow:.35});}
 for(let i=0;i<10;i++){const q=i/10*TAU,c=point(p.M,[spot.x+sin(q)*(1+u*3),.35,spot.z+cos(q)*(1+u*3)]);if(u<.9)dot(c[0],c[1],c[2],.5+u,0xf6e6cc,.7*(1-u/.9),1,1);}
 }

 /* ---- The camera ---- */
 function seat(n,wide,t,calm,high){
 const tv=wide<1?.56:.37,low=wide<1.2;   // low: a phone, where the label takes the top
 if(n<0){const pitch=wide<1?1.08:.68,R=wide<1?39:51,d=max(R/(tv*wide),(R*sin(pitch)+6)/tv)*(low?1.22:1);return{to:[0,low?11:0,-5],yaw:calm?0:sin(t*.05)*.7+sin(t*.021)*.35,pitch,d:min(d,230),tv,reach:48,out:1};}
 const p=SPOTS[n],r=p.r,d=max((r+1)/(tv*wide),max(r*.62+3.6,high*.8+2)/tv),back=wide<1?0:1.6;
 return{to:[p.x+sin(p.a)*back,p.y+max(wide<1?.5:1.3,high*.34)+(low?1.4:0),p.z+cos(p.a)*back],yaw:p.f,pitch:wide<1?.72:.5,d:d*(low?1.08:1),tv,reach:r+7,out:0};
 }
 const project=(cam,w)=>{const v=w.map((q,i)=>q-cam.eye[i]),f=cam.look.map((q,i)=>q-cam.eye[i]),l=hypot(...f),F=f.map(q=>q/l),rl=hypot(F[0],F[2])||1,R=[-F[2]/rl,0,F[0]/rl],U=[-F[1]*R[2],F[0]*R[2]-F[2]*R[0],F[1]*R[0]],d=v[0]*F[0]+v[1]*F[1]+v[2]*F[2],tall=tan(cam.fov/2);return[.5+(v[0]*R[0]+v[2]*R[2])/d/tall/cam.wide/2,.5-(v[0]*U[0]+v[1]*U[1]+v[2]*U[2])/d/tall/2,d,1/d/tall/2];};
 const visible=(cam,p)=>{const[x,y,d,k]=project(cam,p.p);return d>-p.r&&x>-(p.r+8)*k/cam.wide&&x<1+(p.r+8)*k/cam.wide&&y>-(p.r+8)*k&&y<1+(p.r+8)*k;};

 /* ---- One frame ---- */
 function paint(t,dt,{calm=false,soft=false,much=1,wide=1.6}={}){
 if(!built)land(soft);
 const time=calm?4:t;much=hold(much,.2,1);
 if(move){move.t??=t;if(calm||t-move.t>1.6)move=null;}
 if(drop){drop.t??=calm?t-99:t+(move?1:.3);if(calm||t-drop.t>DROP_END+1){drop=null;cached=null;}}
    // The camera: where it is going, and part of the way from where it was
 const H=window.Herd,c=census(),tallest=at_<0?0:c.by[at_].all.slice(0,12).reduce((v,m)=>{const a=H.by[m.c.id];return max(v,sized(a,m.c,SPOTS[at_])*(a.tall||3));},0);
 const g=calm?1:min(1,(dt||.016)*12);userYaw+=(wantYaw-userYaw)*g;userPitch+=(wantPitch-userPitch)*g;
 if(poke){poke.t??=t;if(!calm&&t-poke.t>2)poke=null;}
 let s=seat(at_,wide,t,calm,tallest);s.yaw+=userYaw;s.pitch=hold(s.pitch+userPitch,.2,1.35);
 if(intro){intro=false;if(!calm){from={...s,d:s.d*1.25,yaw:s.yaw-.45};move={t};}}
 if(move&&from){const k=ease(0,1.5,t-move.t),a=from,b=s,apart=hypot(a.to[0]-b.to[0],a.to[2]-b.to[2]);s={...b,to:mixp(a.to,b.to,k),yaw:turnTo(a.yaw,b.yaw,k),pitch:mix(a.pitch,b.pitch,k)+sin(PI*k)*.12,d:mix(a.d,b.d,k)+sin(PI*k)*apart*.35,tv:mix(a.tv,b.tv,k),reach:round(mix(a.reach,b.reach,k)),out:mix(a.out,b.out,k)};}
 last=s;
 const eye=point(ZM,[s.to[0]+sin(s.yaw)*cos(s.pitch)*s.d,s.to[1]+sin(s.pitch)*s.d,s.to[2]+cos(s.yaw)*cos(s.pitch)*s.d]),look=point(ZM,s.to),cam={eye,look,fov:2*atan(s.tv),wide};
 lens=cam;shown=[];
 const eyeZoo=[s.to[0]+sin(s.yaw)*s.d,s.to[2]+cos(s.yaw)*s.d];

    // How many each pen gets to show: the one you are in first, then a share each for the rest you can see
 const seen=SPOTS.map(p=>visible(cam,p)),count=SPOTS.map(()=>0),most=at_<0?(soft?14:ceil(34*much)):(soft?12:ceil(36*much));
 let total=0;if(at_>=0)total=count[at_]=min(c.by[at_].all.length,soft?8:max(6,ceil(12*much)));
 for(let k=0;k<12&&total<most;k++)for(let i=6;i>=0&&total<most;i--)if(i!==at_&&seen[i]&&c.by[i].all.length>k&&count[i]===k){count[i]++;total++;}

 for(const p of SPOTS){
 const i=p.tier;if(!seen[i]&&i!==at_)continue;
 const mine=c.by[i],here=i===at_,dx=eyeZoo[0]-p.x,dz=eyeZoo[1]-p.z,eyeAt=[dx*cos(p.f)-dz*sin(p.f),dx*sin(p.f)+dz*cos(p.f)];
 const crowd=count[i],gaps=mine.missing.length,forward=crowd&&gaps?1.1:0,walk=p.r-(forward?3.1:2);
      // The ones still to catch: dark shapes on plinths, waiting
 const ghosts=mine.missing.slice(0,soft?3:at_<0?4:8);
 ghosts.forEach((a,k)=>{
 const n=ghosts.length,spread=crowd?min(2.3,n*.48):min(3.6,n*.9),q=PI+(n>1?(k/(n-1)-.5)*spread:0),d=crowd?p.r-1.5:n>1?p.r*.56:0;
 const x=sin(q)*d,z=cos(q)*d+(crowd?0:1),size=min(a.tall*a.size*(crowd?.65:.85),p.r*(n>1?.42:.65))/a.tall;
 put('dais',p.M,x,-.05,z,1.15,1.9,1.15,0xf6f0ff,SHINY);put('hoop',p.M,x,.5,z,1,.2,1,tint(i),{glow:.8});
 const toEye=atan2(eyeAt[0]-x,eyeAt[1]-z),hy=size*(a.tall||3)+.7+(calm?0:sin(time*2+k)*.15),Q=at(p.M,x,hy,z,0,toEye,0,here?.9:2),back=point(p.M,[x-sin(toEye)*.8,1.4,z-cos(toEye)*.8]),low=point(Q,[0,0,0]);
 dot(back[0],back[1],back[2],here?2:2.4,tint(i),.3);
 tube(Q,[[-.34,.75,0],[-.34,1.35,0],[.6,1.2,0],[0,.55,0]],.14,.14,tint(i),{glow:.9});tube(Q,[[0,.55,0],[0,.36,0]],.14,.14,tint(i),{glow:.9});dot(low[0],low[1],low[2],here?.18:.4,tint(i),1.6);
 wash(0x1c1250,.96,.02);const M=at(p.M,x,.55,z,0,atan2(eyeAt[0]-x,eyeAt[1]-z)*.7+.35,0,size);
 a.draw(M,{walk:0,step:0,look:0,shock:0,squash:0,sway:0,proud:0,float:0,lit:0,foam:0,trait:'',low:true},0);wash(0,0);
 });
      // The ones that live here, oldest taking the first places
 const home=house(mine,p,crowd,forward,walk),rare=home.find(g=>drop&&same(g.c,drop.c))||home.find(g=>g.c.shiny)||home.find(g=>g.c.bulk);
 home.forEach((g,k)=>{
 const one=g.c,a=g.a,size=g.K,high=g.h,bulk=(window.Luck&&Luck.SIZES&&Luck.SIZES[one.bulk]||[0,0,1])[2],dropping=drop&&same(one,drop.c)&&!calm?t-drop.t:null;
 const o=live(one,g,dropping!=null&&dropping<DROP_END?drop.t+DROP_END:time,eyeAt,(a.speed||1.2)*.8/sqrt(max(1,bulk)));
 o.s.shiny=one.shiny?1:0;o.s.bulk=bulk;
 if(rare&&g!==rare&&!one.shiny){o.h=turnTo(o.h,atan2(rare.x-o.x,rare.z-o.z),o.s.idle);o.s.look*=.3;}
 const u=poke&&same(one,poke.c)?(calm?.5:t-poke.t):-1;
 if(u>=0){const fade=max(0,1-u/1.5);o.h=turnTo(o.h,atan2(eyeAt[0]-o.x,eyeAt[1]-o.z),calm?1:ease(0,.25,u));o.deep=0;o.s.squash=0;
 if(!calm){o.y+=abs(sin(u*5.6))*1.1*fade;o.s.shock=max(0,1-u*3);o.s.caught=max(0,u-.3);o.s.proud=1;}}
 if(calm){o.s.walk=0;o.y=0;o.s.squash=o.mood==='sleep'?.3:0;}
 if(dropping!=null){
 if(dropping<DROP_END){const u=dropping,tau=u-FALL;o.h=atan2(eyeAt[0]-o.x,eyeAt[1]-o.z);o.deep=0;o.s.walk=0;o.s.look=0;o.s.proud=tau>.8?1:0;
 o.y=u<0?30:u<FALL-.5?mix(max(4.6,12-high),4.5,ease(0,FALL-.5,u)):u<FALL?4.5*(1-((u-FALL+.5)*2)**2):abs(sin(tau*5.5))*2*max(0,1-tau/1.5)**2;
 o.s.float=u<FALL?.8:0;o.s.caught=tau>.6?tau-.6:0;o.s.shock=u<FALL?1:1-ease(0,.7,tau);o.s.squash=tau>0?max(0,cos(tau*11))*.45*max(0,1-tau/1.1):0;o.s.sway=u<FALL-.5?sin(u*4)*.18:0;}
 if(dropping>=0&&dropping<DROP_END+.6)crane(p,o,dropping,(dropping<FALL-.5?o.y:4.5)+high,max(13,high+8));
 if(dropping>FALL&&dropping<FALL+2.2)confetti(p,o,dropping-FALL,soft?.35:much);
 if(dropping<0)return;
 }
 const M=at(p.M,o.x,o.y,o.z,0,o.h,0,size);o.s.trait=one.trait||'';o.s.low=!here||soft&&k>3;
 const out=a.draw(M,o.s,time)||{},feet=point(p.M,[o.x,o.y,o.z]),tall=high,top=out.crown||[feet[0],feet[1]+tall,feet[2]];
 flames(out,size);
 if(one.shiny){const q=calm?0:sin(time*1.3+k);dot(top[0],top[1]+.7,top[2],.5+q*.07,0xfff0a0,1.7,4,0,q*.3);dot(top[0],top[1]+.7,top[2],1.1,0xffd040,.25);}
 for(let j=0,n=bulk>2.5?3:bulk>1.7?2:bulk>1?1:0;j<n;j++)dot(top[0]+(j-(n-1)/2)*.55,top[1]+(one.shiny?1.55:.55),top[2],.3,0xbff4ff,1.8,4);
 if(u>=0){const n=calm?5:ceil(14*much),q=calm?.5:min(1,u/1.6);for(let j=0;j<n;j++){const a=j/n*TAU,d=g.f*(.6+q)+.3;dot(feet[0]+sin(a)*d,feet[1]+tall*.5+q*(1.2+j%3*.5),feet[2]+cos(a)*d,.3*(1-q*.7),j%2?tint(i):0xffffff,1.5*(1-q*q),4);}}
if(H.aura&&(here||i>1))H.aura(feet,i,size,time,much*(soft?.3:here?1:.4));
 if(o.deep>.5&&here)for(let z=0;z<3;z++){const q=calm?(z+.5)/3:(time*.4+z/3)% 1;dot(top[0]+.3+q*.7,top[1]+.2+q*1.3,top[2],.1+q*.2,0xcfe4ff,.8*o.deep*(1-q),1,1);}
 shown.push({catch:one,here,top,mid:[feet[0],feet[1]+tall*.5,feet[2]],rad:tall*.55});
 });
 if(i>2)grand(p,time,soft?0:here?much:much*.5);
 if(seen[i]&&!soft)stir(p,time,here?much:much*.5);
 }
 // The luckiest catch so far stands in front of its board
 const best=Luck.zoo.best,star=best&&H.by[best.id];
 if(star){const q=2.6/(star.tall||3),yaw=calm?0:sin(time*.6)*.5,M=at(ZM,0,.45,8.3,0,yaw,0,q);
 star.draw(M,{walk:0,step:0,look:0,shock:0,squash:0,sway:0,proud:calm?0:.5,float:0,lit:0,foam:0,trait:best.trait||'',shiny:best.shiny?1:0,bulk:1,idle:calm?0:(time*.2)%1,low:at_>=0},time);
 if(at_<0){const mid=point(ZM,[0,1.7,8.3]);shown.push({catch:best,best:true,top:point(ZM,[0,3.6,8.3]),mid,rad:1.5});}}
    // The fountain, and balloons over the plaza
 if(!soft)for(let i=0;i<ceil(26*much);i++){const q=(time*.7+rnd(i))% 1,a=i*2.4,w=point(ZM,[sin(a)*q*3,3.6+q*3-q*q*5.6,cos(a)*q*3]);dot(w[0],w[1],w[2],.17,0xcdf2ff,.85,1,1);}
 for(let i=0;i<(soft?3:7);i++){const a=PI+(i-2.2)*TAU/7,x=sin(a)*10.5,z=cos(a)*10.5,y=5.5+sin(time*.9+i*2)*.4;tube(ZM,[[x,0,z],[x+.2,y*.4,z],[x-.2,y*.7,z],[x,y-1,z]],.025,.025,0xffffff);put('ball',ZM,x,y,z,.8,1,.8,TINT[(i+1)% 7],SHINY);}
 return{time,eye,look,fov:cam.fov,focus:look,reach:s.reach,night:0,haze:mix(.15,.08,s.out),bloom:.18,blaze:0};
 }
  // The rarer the world, the more it glows
 function grand(p,t,much){
 const i=p.tier,r=p.r,c=tint(i),w=(x,y,z)=>point(p.M,[x,y,z]),a=w(0,r*.55,-r*.6);
 dot(a[0],a[1],a[2],r*1.25,c,.05*(i-2));
 if(i>3)for(const e of[-1,1]){const b=w(e*r*.8,3.5+i*.5,-r*.55);dot(b[0],b[1],b[2],3.5+i*.6,c,.16*(i-3),5,0,0,.13);}
 for(let k=0;k<(i-2)*5*much;k++){const q=(t*.16+rnd(k+i))%1,n=k*2.4+t*.05,v=w(sin(n)*r*.9,.3+q*(3+i*.4),cos(n)*r*.9);dot(v[0],v[1],v[2],.24*sin(q*PI),c,1.5,4);}
 }
  // Small things that move in each world
 function stir(p,t,much){
 const M=p.M,r=p.r,i=p.tier,spark=(x,y,z,size,hex,power=1)=>{const w=point(M,[x,y,z]);dot(w[0],w[1],w[2],size,hex,power,4);};
 if(i===1)for(let k=0;k<3;k++){const q=(t*.25+k/3)% 1;add('ring',at(M,(k-1)*1.9,-.03,-1.8+(k % 2)*1.2,0,0,0,.3+q*1.3,.25,.3+q*1.3),0xbfeaff,{glow:.3*(1-q)});}
 else if(i===2)for(let k=0;k<6*much;k++){const x=sin(t*.5+k*2)*r*.7,z=cos(t*.37+k*3)*r*.7,y=2.5+sin(t*1.3+k)*.8,f=.2+abs(sin(t*9+k))*.25;for(const e of[-1,1])add('ball',at(M,x+e*f*.7,y,z,0,0,e*.5,f,.04,.2),[0xffd43a,0x3ae0ff,0xff6ab8][k % 3],{glow:.4});}
 else if(i===3){
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(x*x+z*z>11)continue;const n=x*7+z+40,k=floor(t*.6+rnd(n)*3);add('box',at(M,x*r*.24,-.14,z*r*.24,0,0,0,r*.23,.18,r*.23),[0xff2ac0,0x20d8ff,0xffd820,0x7a2aff,0x30e070][floor(rnd(n*3+k*13)*5)],{glow:.3,gloss:.9});}
 add('ball',at(M,0,6.4,-r+2,0,t*.5,0,1.15),0xdfe8ff,{metal:1,gloss:1});tube(M,[[0,7.6,-r+2],[0,7.4,-r+2]],.1,.1,0x8890a8);
 for(let k=0;k<14*much;k++){const a=t*.5+k*2.4;spark(sin(a)*(1.5+k % 3),6.4+cos(k*1.7)*2.2,-r+2+cos(a)*1.5,.2,[0xff6ad8,0x6ae8ff,0xffe46a][k % 3],1.2);}
 }else if(i===4){for(let k=0;k<16*much;k++){const q=(t*.22+rnd(k))% 1;spark((rnd(k+3)-.5)*r*2,.5+q*6,(rnd(k+9)-.5)*r*2-1,.22*sin(q*PI),0xffd860,1.4);}}
 else if(i===5){for(let k=0;k<18*much;k++){const a=rnd(k)*TAU;spark(sin(a)*(r+.8),1+rnd(k+2)*5,cos(a)*(r+.8),.1+max(0,sin(t*1.6+k*2))*.3,k % 2?0xffb8ee:0xb8e8ff,1.3);}}
 else if(i===6){
 for(let k=0;k<4;k++){const a=t*(.22+k*.03)+k*1.6,d=r+4+k*.7,x=sin(a)*d,z=cos(a)*d,y=-1+sin(a*2+k)*2.5;add('ball',at(M,x,y,z,0,0,0,.75+(k % 2)*.5),[0xff8a3a,0x3ae0a0,0xff4a8a,0x5a9aff][k],{gloss:.6,glow:.12});if(k % 2)add('ring',at(M,x,y,z,.4,0,.3,1.8,.8,1.8),0xffe49a,{glow:.6});}
 for(let k=0;k<40*much;k++)spark((rnd(k)-.5)*(r+8)*2,1+rnd(k+40)*11,(rnd(k+80)-.5)*(r+8)*2,.1+max(0,sin(t*1.4+k))*.2,k % 3?0xffffff:0xffe46a,1.3);
 }else for(let k=0;k<7*much;k++)spark(sin(t*.8+k*2.2)*(1+k % 3),1+sin(t*1.9+k)*.6,cos(t*.7+k)*(2+k % 2),.07,0x3a2a1a,.3);
 }

 /* ---- Getting about ---- */
 function to(n){if(n!==at_||wantYaw||wantPitch){from=last;move=from?{t:null}:null;}at_=n;userYaw=userPitch=wantYaw=wantPitch=0;poke=null;}
  // open(): the whole zoo. open(a kind's id): its pen. open(a catch): its pen, with the crane bringing it in.
 function open(what){
 last=from=move=drop=null;cached=poke=null;userYaw=userPitch=wantYaw=wantPitch=0;at_=-1;intro=true;
 if(what==null)return;const id=typeof what==='string'?what:what.id,kind=window.Herd&&Herd.by[id];if(!kind)return;
 at_=kind.tier;if(typeof what!=='string')drop={c:what,t:null};
 }
 function close(){drop=move=from=last=lens=cached=null;at_=-1;shown=[];poke=null;userYaw=userPitch=wantYaw=wantPitch=0;}
  // dx and dy are parts of the screen (pixels work too)
 function turn(dx,dy){const k=max(abs(dx),abs(dy))>=1?1/700:1;wantYaw-=dx*k*3.5;wantPitch=hold(wantPitch+dy*k*1.6,-.4,.55);move=null;}
 const go=step=>to((at_+1+(step<0?-1:1)+8)% 8-1);
 function pick(x,y){
 if(!lens)return null;let best=null,score=1;
 for(const a of shown){const[u,v,d,k]=project(lens,a.mid);if(d<=0)continue;const r=max(a.rad*k,.035),q=hypot((u-x)*lens.wide,v-y)/r;if(q<score){score=q;best=a.catch;}}
 if(best){poke={c:best,t:null};taps++;}
 return best;
 }
  // Plain counts for the page to write: kinds found out of kinds there are, and animals caught
 function count(){const z=Luck.zoo,list=window.Herd.list,pens=SPOTS.map((p,i)=>{const kinds=list.filter(a=>a.tier===i);return{found:kinds.filter(a=>z.kinds.has(a.id)).length,of:kinds.length,caught:z.all.reduce((n,c)=>n+(c.tier===i?1:0),0)};});return{found:pens.reduce((n,p)=>n+p.found,0),of:list.length,caught:z.all.length,pens};}
 const tags=()=>at_<0?[]:shown.filter(a=>a.here).map(a=>({p:[a.top[0],a.top[1]+.4,a.top[2]],catch:a.catch}));

 return{AT,pens,land,open,close,turn,go,paint,pick,tags,count,get at(){return at_;},get seen(){return taps;}};
})();
