// Draws smooth, soft, toy-like shapes with three.js (three.min.js has to be loaded first). The shapes and the look are our own.
//   Clay.start(canvas)                      false when this browser can't draw 3D
//   Clay.add(shape, place, colour, look)    one shape this frame; look is { glow, metal, gloss, clip, sway }
//   Clay.tube(place, points, r0, r1, …)     a bendy limb through a curve of four points
//   Clay.dot(x, y, z, size, colour, …)      a soft light, a puff or a sheet of rays, always facing the camera
//   Clay.draw({ eye, look, fov, night, … }) paints the frame; near and far say how close and how far it can see
//   Clay.renderer                           the three.js renderer, or null while there is none
window.Clay = (() => {
  const { sin, cos, PI, max, min, hypot, tan } = Math, NUM = 20;
  let T, gl, renderer = null, W = 0, H = 0, hdr = false, keeping = false, msaa = 0, soft = false, trouble = '', todo = [];
  // What a slower computer may turn down: edge smoothing, shadow size, how often shadows are drawn again, shape detail, shadow softness
  const FULL_LOOK = { msaa: 4, shade: 2048, every: 1, low: false, fast: false }; let q = FULL_LOOK, made = '', last = null;
  const shapes = {}, live = {}, fixed = {}, dotData = { a: new Float32Array(4096), n: 0 };

  /* ---- Places: x axis, y axis, z axis, position ---- */
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  const mul = (a, b) => { const o = new Array(12); for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2] + (c === 3 ? a[9 + r] : 0); return o; };
  // Moves, then turns (y, then x, then z), then stretches.
  const at = (M, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
    const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), f = sin(rz);
    return mul(M, [(c * e + d * b * f) * sx, a * f * sx, (-d * e + c * b * f) * sx, (-c * f + d * b * e) * sy, a * e * sy, (d * f + c * b * e) * sy, d * a * sz, -b * sz, c * a * sz, x, y, z]);
  };
  const point = (M, [x, y, z]) => [M[0] * x + M[3] * y + M[6] * z + M[9], M[1] * x + M[4] * y + M[7] * z + M[10], M[2] * x + M[5] * y + M[8] * z + M[11]];
  const tints = new Map(), tint = hex => { let c = tints.get(hex); if (!c) tints.set(hex, c = [16, 8, 0].map(s => ((hex >> s & 255) / 255) ** 2.2)); return c; };

  /* ---- Shapes ---- */
  const whole = s => { s.wide = 0; for (let i = 0; i < s.p.length; i += 7) s.wide = max(s.wide, hypot(s.p[i], s.p[i + 1], s.p[i + 2])); return s; }; // wide: how far the shape reaches from its middle
  function shape(name, rows, cols, f, own) { // f(u, v) gives [x, y, z, along]; the way each point faces comes from its neighbours
    const p = [], idx = [], e = 1e-3;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const u = i / cols, v = j / rows, a = f(u, v), v0 = max(0, v - e), v1 = min(1, v + e), q = f(u + e, min(max(v, .004), .996)), s = f(u - e, min(max(v, .004), .996)), t = f(u, v1), w = f(u, v0);
      const du = [q[0] - s[0], q[1] - s[1], q[2] - s[2]], dv = [t[0] - w[0], t[1] - w[1], t[2] - w[2]]; let n = [dv[1] * du[2] - dv[2] * du[1], dv[2] * du[0] - dv[0] * du[2], dv[0] * du[1] - dv[1] * du[0]]; const l = hypot(...n) || 1; n = own ? a.slice(0, 3) : n.map(x => x / l);
      p.push(a[0], a[1], a[2], a[3] || 0, ...n);
      if (j < rows && i < cols) { const k = j * (cols + 1) + i, m = k + cols + 1; idx.push(k, m, k + 1, k + 1, m, m + 1); }
    }
    // The same points joined up two at a time make a shape with a quarter of the triangles, for slower computers
    const full = idx.length; if (rows >= 8 && cols >= 10 && rows % 2 + cols % 2 === 0) for (let j = 0; j < rows; j += 2) for (let i = 0; i < cols; i += 2) { const k = j * (cols + 1) + i, m = k + 2 * (cols + 1); idx.push(k, m, k + 2, k + 2, m, m + 2); }
    shapes[name] = whole({ p: new Float32Array(p), i: new Uint16Array(idx), full, low: idx.length > full ? [full, idx.length - full] : [0, full] });
  }
  // A shape turned on a wheel from a list of [radius, height], rounded off between the points.
  function turned(name, pts, cols = 36, rows = 40, wave) {
    const P = i => pts[max(0, min(pts.length - 1, i))];
    shape(name, rows, cols, (u, v) => { const x = v * (pts.length - 1), i = min(pts.length - 2, Math.floor(x)), t = x - i, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], g = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); let r = max(0, g(0)), y = g(1); const A = u * 2 * PI; if (wave) y += wave(A, r); return [cos(A) * r, y, sin(A) * r]; });
  }
  const ball = (u, v) => { const a = u * 2 * PI, b = v * PI; return [cos(a) * sin(b), -cos(b), sin(a) * sin(b)]; };
  function build() {
    shape('ball', 24, 32, ball); shape('bead', 8, 12, ball);
    shape('ring', 40, 10, (u, v) => { const a = u * 2 * PI, b = -v * 2 * PI, r = 1 + cos(a) * .1; return [cos(b) * r, sin(a) * .1, sin(b) * r]; });
    shape('hoop', 40, 12, (u, v) => { const a = u * 2 * PI, b = -v * 2 * PI, r = 1 + cos(a) * .3; return [cos(b) * r, sin(a) * .3, sin(b) * r]; });
    // A tube: a straight middle with a round cap at each end. "Along" says how far down the curve each ring sits.
    shape('tube', 34, 14, (u, v) => { const a = u * 2 * PI, k = v * 34; let r = 1, off = 0, t; if (k < 4) { const b = k / 4 * PI / 2; r = sin(b); off = -cos(b); t = 0; } else if (k > 30) { const b = (34 - k) / 4 * PI / 2; r = sin(b); off = cos(b); t = 1; } else t = (k - 4) / 26; return [cos(a) * r, off, sin(a) * r, t]; }, true);
    turned('peg', [[0, 0], [.94, 0], [1, .04], [1, .5], [1, .96], [.94, 1], [0, 1]], 24, 24);
    turned('cone', [[0, 0], [.9, .01], [1, .06], [.5, .55], [.1, .97], [0, 1]], 20, 20);
    turned('drop', [[0, 0], [.6, .08], [.95, .3], [.8, .52], [.35, .8], [.08, .97], [0, 1]], 18, 20);
    turned('bulb', [[0, 0], [.5, .02], [.82, .22], [.88, .5], [.72, .86], [.52, 1.15], [.44, 1.42], [.4, 1.68], [.26, 1.88], [0, 1.94]], 48, 48);
    turned('boot', [[0, 0], [.26, 0], [.3, .06], [.25, .16], [.21, .3], [.23, .5], [.28, .56], [.24, .57], [.18, .5], [0, .46]], 28, 32);
    turned('hat', [...[[0, .56], [.2, .57], [.36, .5], [.43, .34], [.45, .14], [.5, .05], [.8, .0], [1.12, -.05], [1.16, -.08], [1.1, -.1], [.7, -.05], [.4, 0], [0, 0]]].reverse(), 64, 48, (a, r) => r > .5 ? (r - .5) * (.28 * sin(a * 2 + .6) + .13 * sin(a * 3)) - (r - .5) ** 2 * .35 : 0);
    turned('funnel', [[.12, 0], [.14, .1], [.18, .3], [.34, .55], [.44, .66], [.47, .68], [.44, .7], [.32, .56], [.14, .3], [0, .2]], 36, 36);
    turned('dish', [[0, 0], [.1, .0], [.14, .1], [.3, .16], [.62, .22], [.98, .46], [1.03, .52], [.95, .52], [.6, .32], [0, .28]], 24, 28);
    turned('dais', [...[[0, .3], [.8, .3], [.9, .3], [.93, .28], [.935, .2], [.99, .17], [1, .14], [1, 0], [0, 0]]].reverse(), 64, 40);
    turned('tassel', [...[[0, 1], [.2, .97], [.36, .8], [.22, .66], [.34, .6], [.42, .3], [.6, 0], [0, .06]]].reverse(), 22, 24);
    // An egg around its own middle, and the two halves it breaks into along a jagged line
    const egg = v => [sin(v * PI) * (.8 + .1 * cos(v * PI)), -cos(v * PI)], jag = u => .06 * (Math.abs((u * 9) % 1 * 2 - 1) - .5), shell = (from, to) => (u, v) => { const [r, y] = egg(from(u) + (to(u) - from(u)) * v), a = u * 2 * PI; return [cos(a) * r, y, sin(a) * r]; };
    shape('egg', 24, 32, shell(() => 0, () => 1)); shape('cup', 14, 72, shell(() => 0, u => .52 + jag(u))); shape('cap', 14, 72, shell(u => .52 + jag(u), () => 1));
    shape('spark', 2, 4, (u, v) => { const a = u * 2 * PI, k = 1 - Math.abs(v * 2 - 1); return [cos(a) * k, v * 2 - 1, sin(a) * k]; });
    // A toy brick: one wide, one tall, one deep, standing on the ground, with flat sides
    const p = [], idx = []; for (const [n, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) { const k = p.length / 7; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push(...[0, 1, 2].map(i => (n[i] + a[i] * u + b[i] * v) / 2 + (i === 1 ? .5 : 0)), 0, ...n); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    // Roofs with flat sides: a pyramid, and a gable with its ridge running along z
    const flat = (name, faces) => { const p = [], idx = []; for (const f of faces) { const k = p.length / 7, [a, b, c] = f, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n); for (const v of f) p.push(...v, 0, ...n.map(x => x / l)); for (let i = 2; i < f.length; i++) idx.push(k, k + i - 1, k + i); } shapes[name] = whole({ p: new Float32Array(p), i: new Uint16Array(idx), full: idx.length, low: [0, idx.length] }); };
    const A = [-.5, 0, .5], B = [.5, 0, .5], C = [.5, 0, -.5], D = [-.5, 0, -.5], T = [0, 1, 0], E = [0, 1, .5], F = [0, 1, -.5]; flat('pyramid', [[A, B, T], [B, C, T], [C, D, T], [D, A, T], [D, C, B, A]]); flat('gable', [[A, B, E], [C, D, F], [B, C, F, E], [D, A, E, F], [D, C, B, A]]);
    shapes.box = whole({ p: new Float32Array(p), i: new Uint16Array(idx), full: idx.length, low: [0, idx.length] });
  }

  /* ---- Shaders: our own, run as they are. three.js adds only the version line on top ---- */
  const SKY = `
  uniform vec3 uSun;uniform vec4 uTint;uniform float uNight,uTime,uBlaze;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*no(p);p=p*2.03+17.;a*=.5;}return s;}
  vec3 low(vec3 d){float y=max(d.y,0.);float s=max(dot(normalize(vec3(d.x,.08,d.z)),normalize(vec3(uSun.x,.08,uSun.z))),0.);
    vec3 day=mix(mix(vec3(.34,.72,1.15),vec3(.6,.86,1.1),s*s),vec3(.015,.17,.78),smoothstep(-.02,.55,y));
    vec3 nite=mix(vec3(.42,.12,.38),mix(vec3(.035,.04,.16),vec3(.02,.02,.09),y),smoothstep(-.02,.42,y));return mix(mix(day,nite,uNight),uTint.rgb*(.3+.9*(1.-smoothstep(-.02,.55,y))),uTint.a);}
  `;
  const HEAD = `precision highp float;precision highp int;bool BAD(vec3 c){uvec3 b=floatBitsToUint(c)&0x7fffffffu;return max(b.x,max(b.y,b.z))>0x7f7fffffu;}`; // BAD: not a real number. Checked by its bits, because graphics drivers may skip isnan
  const PLACE = `layout(location=0)in vec4 p;layout(location=1)in vec3 n;layout(location=2)in vec4 r0;layout(location=3)in vec4 r1;layout(location=4)in vec4 r2;layout(location=5)in vec4 c;layout(location=6)in vec4 k;
  uniform mat4 uCam;uniform bool uTube;uniform float uTime2;
  void put(out vec3 w,out vec3 N){
    if(uTube){vec3 a=vec3(r0.x,r1.x,r2.x),b=vec3(r0.y,r1.y,r2.y),d=vec3(r0.z,r1.z,r2.z),e=vec3(r0.w,r1.w,r2.w);float t=p.w,s=1.-t;
      vec3 m=a*s*s*s+b*3.*s*s*t+d*3.*s*t*t+e*t*t*t,T=normalize((b-a)*s*s+(d-b)*2.*s*t+(e-d)*t*t+vec3(1e-5));
      vec3 B=cross(e-a,b-a);if(dot(B,B)<1e-6)B=cross(e-a,abs(T.y)<.8?vec3(0,1,0):vec3(1,0,0));if(dot(B,B)<1e-14)B=vec3(1,0,0);vec3 X=normalize(B-T*dot(B,T)),Z=cross(X,T);float r=mix(k.z,k.w,t);
      w=m+(X*p.x+T*p.y+Z*p.z)*r;N=normalize(X*n.x+T*n.y+Z*n.z);}
    else{vec4 q=vec4(p.xyz,1.);
      #ifdef PLAIN
      if(k.z>-1.5)q.y=max(q.y,k.z);
      #endif
      w=vec3(dot(r0,q),dot(r1,q),dot(r2,q));vec3 X=vec3(r0.x,r1.x,r2.x),Y=vec3(r0.y,r1.y,r2.y),Z=vec3(r0.z,r1.z,r2.z);
      N=cross(Y,Z)*n.x+cross(Z,X)*n.y+cross(X,Y)*n.z;float nn=dot(N,N);N=nn>1e-20?N/sqrt(nn):vec3(0,1,0);if(k.w>0.)w.xz+=k.w*p.y*vec2(sin(uTime2*1.7+w.x*.6+w.z*.3),cos(uTime2*1.3+w.z*.5))*.5;}
  }`;
  const MAIN_V = HEAD + PLACE + `uniform mat4 uSunCam;out vec3 vW,vN,vP;out vec4 vC,vS;out vec4 vK;void main(){put(vW,vN);vP=p.xyz;vC=c;vK=k;vS=uSunCam*vec4(vW+vN*.04,1.);gl_Position=uCam*vec4(vW,1.);}`;
  const MAIN_F = HEAD + SKY + `in vec3 vW,vN,vP;in vec4 vC,vS,vK;uniform bool uTube;uniform vec3 uEye,uLamp;uniform vec4 uLampC;uniform float uHaze;uniform highp sampler2DShadow uShade;uniform bool uFast;uniform float uFoil;out vec4 o;
  float lit(){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;float a=0.,z=float(textureSize(uShade,0).x),b=.0012*max(1.,1024./z);if(uFast)a=9.*textureLod(uShade,vec3(s.xy,s.z-b),0.);else for(int i=0;i<9;i++)a+=textureLod(uShade,vec3(s.xy+vec2(i%3-1,i/3-1)*1.3/z,s.z-b),0.);float e=max(abs(s.x-.5),abs(s.y-.5))*2.;return mix(a/9.,1.,smoothstep(.85,1.,e));}
  void main(){
    
    #ifndef PLAIN
    if(!uTube&&vK.z>-1.5&&vP.y<vK.z)discard;
    #endif
    
    vec3 N=normalize(vN),V=normalize(uEye-vW),A=vC.rgb;if(dot(N,V)<-.15)N=-N;
    float metal=vK.x,gloss=vK.y,foil=step(1.5,metal);metal-=foil*2.;
    // Toy bricks: chequered tiles with rows of round studs, lined up with the canyon. Gloss says how strong the chequer is.
    if(metal<-.5){vec3 X=vec3(.914,0.,.406),Z=vec3(.406,0.,-.914),q=vec3(dot(vW,X),vW.y,dot(vW,Z))+.013,S,T;vec3 g=abs(vec3(dot(N,X),N.y,dot(N,Z)));vec2 p;if(g.y>.6){p=q.xz;S=X;T=Z;}else if(g.x>.6){p=q.zy;S=Z;T=vec3(0,1,0);}else{p=q.xy;S=X;T=vec3(0,1,0);}
      vec2 tile=p/1.5,w2=fwidth(tile),e2=abs(fract(tile)-.5);float ch=mod(floor(tile.x)+floor(tile.y),2.),away=max(w2.x,w2.y);A*=mix(1.,mix(1.,.62,gloss),mix(ch,.5,smoothstep(.3,.9,away)));A*=1.-.35*smoothstep(.47,.495,max(e2.x,e2.y))*(1.-smoothstep(.02,.12,away));
      #ifdef PLAIN
      if(away<.1125)
      #endif
      {vec2 cell=fract(p/.375)-.5;float r=length(cell),fine=1.-smoothstep(.1,.45,away*4.),rim=smoothstep(.24,.29,r)*(1.-smoothstep(.33,.38,r));N=normalize(N+(S*cell.x+T*cell.y)/max(r,.01)*rim*.8*fine);A*=1.+fine*(.14*(1.-smoothstep(.24,.3,r))-.2*smoothstep(.33,.37,r)*(1.-smoothstep(.37,.47,r)));}
      metal=0.;gloss=.35;}
    vec3 sunC=mix(vec3(2.25,2.05,1.7),vec3(.32,.36,.75),uNight);float nl=dot(N,uSun),sh=nl>-.2?lit():1.,w=smoothstep(-.3,1.,nl);sh=mix(1.,sh,smoothstep(-.2,.15,nl));
    vec3 up=mix(vec3(.5,.62,.8),vec3(.17,.16,.42),uNight),dn=mix(vec3(.36,.36,.42),vec3(.12,.07,.2),uNight),amb=mix(dn,up,N.y*.5+.5);amb=mix(amb,uTint.rgb*(.45+.3*N.y),uTint.a*.8);
    vec3 col=A*(sunC*w*sh*(1.-metal*.7)+amb*(1.-metal*.4));
    col+=A*A*mix(vec3(.7,.22,.1),vec3(.1),uNight)*(1.-metal)*smoothstep(-.45,.1,nl)*(1.-smoothstep(.1,.6,nl))*.6;
    vec3 R=reflect(-V,N),hv=normalize(uSun+V);float fr=pow(1.-clamp(dot(N,V),0.,1.),4.);
    vec3 env=vec3(0);
    #ifdef PLAIN
    if(metal>.05)
    #endif
    {env=low(R)*(R.y>0.?1.:0.)+(R.y>0.?vec3(0):mix(vec3(.24,.26,.28),vec3(.06,.03,.1),uNight));env+=smoothstep(.55,.75,sin(R.y*5.+R.x*2.))*mix(vec3(.55,.45,.35),vec3(.2,.16,.4),uNight);env=mix(env,vec3(dot(env,vec3(.36))),metal*.65);}
    col+=A*env*metal*1.35;col+=env*(fr*.5+.03)*gloss*(1.-metal);
    col+=sunC*sh*pow(max(dot(N,hv),0.),mix(12.,140.,gloss))*gloss*(metal>.5?A*1.6:vec3(.55))*step(0.,nl);
    col+=mix(vec3(.55,.75,1.),vec3(.42,.36,1.),uNight)*fr*mix(.16,.34,uNight)*(.35+.65*max(N.y+.3,0.))*(1.-vC.a*.2);
    vec3 l=uLamp-vW;float d=length(l);l/=d;float at=uLampC.a/(1.+d*d*.16);col+=A*uLampC.rgb*at*smoothstep(-.4,1.,dot(N,l));col+=uLampC.rgb*at*pow(max(dot(N,normalize(l+V)),0.),60.)*gloss*.8;
    // Shiny foil: a rainbow film that slides as the animal turns, a bright rim, and a white gleam that sweeps over it every few seconds
    if(foil>.5){float e=1.-clamp(dot(N,V),0.,1.),q=e*1.1+N.y*.35+vW.y*.16+vW.x*.07-uFoil*.22;vec3 film=.5+.5*cos(6.2832*(q+vec3(0.,.33,.67)));col=mix(col,col*.55+film*film*(.55+sh*.5),.3+.35*e);col+=film*e*e*1.5;
      float g=fract((vW.y*.55+vW.x*.4+vW.z*.2)*.22-uFoil*.36)-.5;col+=vec3(1.,.97,.9)*(exp(-g*g*420.)*1.25+exp(-g*g*60.)*.22);col+=vec3(1.,.96,.85)*pow(max(dot(N,hv),0.),220.)*2.2*step(0.,nl);}
    col+=A*vC.a;
    float D=length(uEye-vW);vec3 dir=-V;float fog=1.-exp(-max(D-mix(30.,16.,uNight),0.)*mix(.0032,.0075,uNight)*uHaze);if(fog>.004)col=mix(col,low(normalize(vec3(dir.x,max(dir.y,.015),dir.z))),fog*clamp(1.-vC.a*.5,0.,1.));
    o=vec4(BAD(col)?vec3(.3):col,1.);}`; // one bad dot would grow into a black patch once it is blurred
  const FULL = HEAD + `out vec2 u;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;u=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;
  const SKY_F = HEAD + SKY + `in vec2 u;uniform mat3 uRay;out vec4 o;void main(){vec3 d=normalize(uRay*vec3(u*2.-1.,1.));vec3 c=low(d);float s=max(dot(d,uSun),0.),y=max(d.y,0.);
    c+=(1.-uNight)*(vec3(1.,.9,.7)*pow(s,40.)*.35+vec3(1.,.95,.8)*smoothstep(.9975,.9985,s)*5.);
    vec2 q=d.xz/(d.y+.16);float cl=fb(q*.9+uTime*.012),band=smoothstep(.02,.2,y)*(1.-smoothstep(.5,.9,y));c=mix(c,mix(vec3(1.25,1.3,1.4),vec3(.26,.13,.4),uNight),mix(smoothstep(.56,.62,cl),smoothstep(.5,.72,cl),uNight)*band*mix(.9,.5,uNight));
    if(uNight>.01){vec2 g=vec2(atan(d.x,d.z)*46.,d.y*52.),i=floor(g),f=fract(g)-.5;float r=h1(i+7.);vec2 of=vec2(h1(i),h1(i+3.))*.6-.3;float st=step(.8,r)*smoothstep(.13*r,0.,length(f-of));c+=st*uNight*smoothstep(.03,.25,y)*(.7+.3*sin(uTime*1.5+r*90.))*vec3(1.2,1.15,1.4)*(1.-smoothstep(.5,.65,cl)*band);
      float a=atan(d.x,-d.z),wv=.30+.07*sin(a*3.+uTime*.12)+.05*sin(a*7.-uTime*.2),v=(y-wv)*7.;float cur=exp(-max(v,0.)*1.4)*smoothstep(-.25,.05,v)*(.55+.45*no(vec2(a*26.+uTime*.35,1.)))*smoothstep(.2,.7,no(vec2(a*2.2+uTime*.05,4.)));
      c+=cur*uNight*mix(vec3(.12,1.,.62),vec3(.85,.25,1.),smoothstep(0.,1.6,v))*(.45+uBlaze*.55);}
    o=vec4(c,1.);}`;
  const DOT_V = HEAD + `layout(location=2)in vec4 a;layout(location=3)in vec4 c;layout(location=4)in vec4 k;uniform mat4 uCam;uniform vec3 uX,uY;out vec2 u;out vec4 vC;out vec2 vK;void main(){vec2 q=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;u=q;vC=c;vK=k.xy;float s=sin(k.z),z=cos(k.z);q.x*=k.w;q=vec2(q.x*z-q.y*s,q.x*s+q.y*z);gl_Position=uCam*vec4(a.xyz+(uX*q.x+uY*q.y)*a.w,1.);}`;
  const DOT_F = HEAD + `in vec2 u;in vec4 vC;in vec2 vK;uniform float uTime;out vec4 o;void main(){float r=length(u);if(r>1.)discard;float a=1.;
    if(vK.x<.5)a=pow(1.-r,2.);                                  // a soft light
    else if(vK.x<1.5)a=smoothstep(1.,.35,r)*.9;                 // a puff
    else if(vK.x<2.5){float t=atan(u.y,u.x);a=(.5+.5*sin(t*9.+uTime*.35))*(.55+.45*sin(t*5.-uTime*.27+1.))*pow(1.-r,1.5)*smoothstep(.02,.2,r);} // rays
    else if(vK.x<3.5)a=smoothstep(.72,.9,r)*smoothstep(1.,.94,r); // a ring
    else if(vK.x>4.5)a=pow(1.-abs(u.x),2.)*pow(1.-abs(u.y),1.3);   // a beam through the middle
    else{vec2 q=abs(u);a=max(0.,1.-(q.x*q.y*60.+r*1.05));a=pow(a,1.3);}                       // a sparkle
    a*=vC.a;o=vec4(vC.rgb*a,min(a*vK.y,1.));}`;
  const BLUR_F = HEAD + `in vec2 u;uniform sampler2D uA;uniform vec2 uD;uniform float uCut;out vec4 o;vec3 g(vec2 p){vec3 c=texture(uA,p).rgb;if(BAD(c))return vec3(0);c=clamp(c,0.,14.);if(uCut>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-uCut)/max(l,1e-4);}return c;}
    void main(){vec3 c=g(u)*.227;c+=(g(u+uD*1.385)+g(u-uD*1.385))*.316;c+=(g(u+uD*3.23)+g(u-uD*3.23))*.0703;o=vec4(c,1.);}`;
  const MIX_F = HEAD + `in vec2 u;uniform sampler2D uA,uB,uC,uD2;uniform float uGain,uBloom,uDim,uSoft;uniform vec2 uPx;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
    vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec3 c=texture(uA,u).rgb;if(BAD(c))c=texture(uB,u).rgb;vec3 b=texture(uB,u).rgb*.5+texture(uC,u).rgb*.6+texture(uD2,u).rgb*.7;c+=b*uBloom;vec2 q=u-.5;float v=dot(q,q);c*=1.-v*uDim;c=film(clamp(c,0.,60.)*.8*uGain);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.18);c=pow(max(c,0.),vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)/160.;o=vec4(c,1.);}`;
  /* ---- three.js: one renderer, two scenes, and flat sheets for the finishing passes ---- */
  // Every shape has three lanes on the graphics card: what moves (live), scenery the sun can see (sun) and scenery the camera can see (cam).
  // Each lane keeps its own copy of its shape, so when one has to grow it can be thrown away whole and nothing is left behind.
  const ROW = ['r0', 'r1', 'r2', 'c', 'k'], DOT = ['a', 'c', 'k'];
  let eyeless, lanes = {}, sunScene, scene, sheet, looks, sunMap, big, mid = [], dotLane, dotMesh;
  function lane(s) {
    const g = new T.InstancedBufferGeometry(); g.instanceCount = 0; g.setIndex(new T.BufferAttribute(s.i, 1));
    if (s.p) { const all = new T.InterleavedBuffer(s.p, 7); g.setAttribute('p', new T.InterleavedBufferAttribute(all, 4, 0)); g.setAttribute('n', new T.InterleavedBufferAttribute(all, 3, 4)); } return g;
  }
  // Hands a lane its list for this frame. Only the part in use is sent.
  function show(g, a, n, names = ROW) {
    g.instanceCount = n; if (!n) return; const wide = names.length * 4;
    if (!g.list || g.list.array !== a) { if (g.list) g.dispose(); g.list = new T.InstancedInterleavedBuffer(a, wide); g.list.setUsage(T.DynamicDrawUsage); names.forEach((name, i) => g.setAttribute(name, new T.InterleavedBufferAttribute(g.list, 4, i * 4))); }
    g.list.clearUpdateRanges(); g.list.addUpdateRange(0, n * wide); g.list.needsUpdate = true;
  }
  const paint = (vertexShader, fragmentShader, uniforms, more) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader, fragmentShader, uniforms, side: T.DoubleSide, forceSinglePass: true, blending: T.NoBlending, ...more });
  // Nothing here is placed by three.js itself: the shaders do that, so it can skip its own sums.
  const still = o => { o.frustumCulled = o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; return o; };
  const values = o => { for (const k in o) o[k] = { value: o[k] }; return o; };
  function stage() {
    renderer.autoClear = false; renderer.sortObjects = false; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setClearColor(0, 0);
    renderer.debug.onShaderError = (g, p, v, f) => { trouble = [g.getShaderInfoLog(v), g.getShaderInfoLog(f), g.getProgramInfoLog(p)].join(' ').trim() || 'a shader did not link'; };
    if (!shapes.ball) build();
    eyeless = still(new T.Camera()); sunScene = still(new T.Scene()); scene = still(new T.Scene()); lanes = {};
    const light = values({ uSun: [0, 1, 0], uNight: 0, uTime: 0, uBlaze: 0, uTint: [0, 0, 0, 0] }), eye = values({ uCam: null, uTime2: 0 }), defines = soft ? { PLAIN: '' } : {}, tubes = u => [{ ...u, uTube: { value: false } }, { ...u, uTube: { value: true } }];
    const inSun = values({ uCam: null }); inSun.uTime2 = eye.uTime2; const inScene = { ...light, ...eye, ...values({ uSunCam: null, uEye: null, uLamp: null, uLampC: [0, 0, 0, 0], uHaze: 1, uShade: null, uFast: false, uFoil: 0 }) };
    const shade = tubes(inSun).map(u => paint(HEAD + PLACE + 'out vec3 vP;out float vCl;void main(){vec3 w,N;put(w,N);vP=p.xyz;vCl=uTube?-2.:k.z;gl_Position=uCam*vec4(w,1.);}', HEAD + 'in vec3 vP;in float vCl;void main(){if(vCl>-1.5&&vP.y<vCl)discard;}', u, { colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 3 }));
    const main = tubes(inScene).map(u => paint(MAIN_V, MAIN_F, u, { defines }));
    for (const k in shapes) { const l = lanes[k] = { live: lane(shapes[k]), sun: lane(shapes[k]), cam: lane(shapes[k]) }, i = k === 'tube' ? 1 : 0; for (const [where, who, paints] of [[sunScene, 'sun', shade], [scene, 'cam', main]]) for (const g of [l[who], l.live]) where.add(still(new T.Mesh(g, paints[i]))); }
    // The sky goes in after the shapes, then the lights and puffs over both
    const full = new T.BufferGeometry(); full.setDrawRange(0, 3);
    const sky = { ...light, uRay: { value: null } }, dots = values({ uCam: null, uX: null, uY: null }); dots.uCam = eye.uCam; dots.uTime = light.uTime;
    scene.add(still(new T.Mesh(full, paint(FULL, SKY_F, sky))));
    dotLane = lane({ i: new Uint16Array([0, 1, 2, 2, 1, 3]) }); scene.add(dotMesh = still(new T.Mesh(dotLane, paint(DOT_V, DOT_F, dots, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }))));
    const flat = { depthTest: false, depthWrite: false }, blur = paint(FULL, BLUR_F, values({ uA: null, uD: [0, 0], uCut: 0 }), flat), mix = paint(FULL, MIX_F, values({ uA: null, uB: null, uC: null, uD2: null, uBloom: 0, uGain: 1, uDim: 0 }), flat);
    sheet = still(new T.Mesh(full, blur)); looks = { light, inSun, inScene, sky, dots, blur, mix };
    // All the shaders are handed over at once and collected when they are ready, so the page never stands still while they are prepared.
    todo = []; for (const what of [sunScene, scene, sheet, new T.Mesh(full, mix)]) for (const m of renderer.compile(what, eyeless)) { const p = renderer.properties.get(m).currentProgram; if (!todo.includes(p)) todo.push(p); }
  }
  // 1 when everything can be drawn, 0 while it is still being prepared, -1 when this computer can't
  function ready() {
    if (!renderer || gl.isContextLost()) return 0;
    try { if (!trouble && todo.length) { if (todo.some(p => !p.isReady())) return 0; todo[0].getUniforms(); todo.shift(); } } catch (e) { trouble = e.message || 'unknown'; }
    if (trouble) { console.warn('3D could not start:', trouble); return -1; } return todo.length ? 0 : 1;
  }
  const target = (w, h, more) => new T.WebGLRenderTarget(w, h, { type: hdr ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: false, ...more });

  // Gives back everything on the graphics card. After a lost picture it is all gone already, and this only forgets it.
  function stop() {
    if (!renderer) return; const r = renderer; renderer = null; gl.canvas.removeEventListener('webglcontextlost', lost);
    for (const s of [sunScene, scene, sheet]) s && s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); if (looks) looks.mix.dispose(); for (const t of [sunMap, big, ...mid.flatMap(b => [b.a, b.b])]) if (t) t.dispose();
    sunMap = big = null; mid = []; lanes = {}; if (!gl.isContextLost()) r.state.reset(); r.dispose();
  }
  const lost = e => { e.preventDefault(); stop(); }; // the page calls start again when the picture is given back
  function start(canvas) {
    try {
      stop(); gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl || gl.isContextLost()) return false;
      T = window.THREE; W = H = 0; made = ''; last = null; trouble = ''; todo = []; for (const k in fixed) fixed[k].n = 0;
      // What can this computer do? Only questions here: all the drawing is left to three.js.
      const card = gl.getExtension('WEBGL_debug_renderer_info'); soft = !!card && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gl.getParameter(card.UNMASKED_RENDERER_WEBGL));
      hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); msaa = min(4, max(0, ...(gl.getInternalformatParameter(gl.RENDERBUFFER, hdr ? gl.RGBA16F : gl.RGBA8, gl.SAMPLES) || [0]))); if (gl.getError()) return false;
      renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: false, alpha: false, powerPreference: 'high-performance' }); canvas.addEventListener('webglcontextlost', lost); stage();
      return true;
    } catch (e) { console.warn('3D could not start:', e.message); return false; }
  }
  function quality(o) { q = { ...FULL_LOOK, ...o }; }
  function shadows() {
    if (sunMap) sunMap.dispose(); const n = q.shade; last = null; const depthTexture = new T.DepthTexture(n, n, T.UnsignedIntType); depthTexture.minFilter = depthTexture.magFilter = T.LinearFilter; depthTexture.compareFunction = T.LessEqualCompare;
    sunMap = target(n, n, { type: T.UnsignedByteType, format: T.RedFormat, depthBuffer: true, depthTexture }); looks.inScene.uShade.value = depthTexture; // three.js wants a colour picture too: the smallest kind, never drawn on
  }
  /* ---- One frame ---- */
  const begin = () => { for (const k in live) live[k].n = 0; dotData.n = 0; };
  function row(name) { const set = keeping ? fixed : live, b = set[name] ||= { a: new Float32Array(NUM * 64), n: 0 }; if ((b.n + 1) * NUM > b.a.length) { const a = new Float32Array(b.a.length * 2); a.set(b.a); b.a = a; } return [b.a, NUM * b.n++]; }
  // Everything added while a wash is on turns towards one colour: for silhouettes, and for the moment between two forms.
  let washed = null; const wash = (hex, amount, glow = 0) => { washed = amount > .004 ? { c: tint(hex), k: min(1, amount), glow } : null; };
  const dye = (c, glow) => washed ? [c.map((v, i) => v + (washed.c[i] - v) * washed.k), glow + (washed.glow - glow) * washed.k] : [c, glow];
  function add(name, M, hex, { glow = 0, metal = 0, gloss = .35, clip = -2, sway = 0 } = {}) { const [a, i] = row(name), [c, shine] = dye(tint(hex), glow); if (washed) { metal = metal > 1.5 && washed.k < .5 ? metal : metal % 2 * (1 - washed.k); gloss *= 1 - washed.k; } for (let r = 0; r < 3; r++) { a[i + r * 4] = M[r]; a[i + r * 4 + 1] = M[3 + r]; a[i + r * 4 + 2] = M[6 + r]; a[i + r * 4 + 3] = M[9 + r]; } a[i + 12] = c[0]; a[i + 13] = c[1]; a[i + 14] = c[2]; a[i + 15] = shine; a[i + 16] = metal; a[i + 17] = gloss; a[i + 18] = clip; a[i + 19] = sway; }
  function tube(M, pts, r0, r1, hex, { glow = 0, metal = 0, gloss = .35 } = {}) { const [a, i] = row('tube'), [c, shine] = dye(tint(hex), glow), s = hypot(M[0], M[1], M[2]); if (pts.length === 2) { const [p, q] = pts; pts = [p, p.map((v, k) => v + (q[k] - v) / 3), p.map((v, k) => v + (q[k] - v) * 2 / 3), q]; } pts.forEach((p, j) => { const w = point(M, p); for (let r = 0; r < 3; r++) a[i + r * 4 + j] = w[r]; }); a[i + 12] = c[0]; a[i + 13] = c[1]; a[i + 14] = c[2]; a[i + 15] = shine; a[i + 16] = metal; a[i + 17] = gloss; a[i + 18] = r0 * s; a[i + 19] = r1 * s; }
  // kind: 0 light, 1 puff, 2 rays, 3 ring, 4 sparkle, 5 beam. solid 0 adds light, 1 covers what is behind.
  function dot(x, y, z, size, hex, power = 1, kind = 0, solid = 0, turn = 0, wide = 1) { const i = dotData.n * 12; if (i + 12 > dotData.a.length) { const a = new Float32Array(dotData.a.length * 2); a.set(dotData.a); dotData.a = a; } const c = tint(hex), boost = solid ? 1 : power, a = dotData.a; a.set([x, y, z, size, c[0] * boost, c[1] * boost, c[2] * boost, solid ? power : 1, kind, solid, turn, wide], i); dotData.n++; }
  function keep(f) { keeping = true; f(); keeping = false; for (const k in fixed) reachOf(k); }
  // How far each piece of the scenery stretches from its middle, so a frame can leave out what can't be in the picture
  function reachOf(k) {
    const b = fixed[k], a = b.a, wide = shapes[k].wide, o = b.ball = new Float32Array(b.n * 4);
    // Two lists of what is in the picture, one for the sun and one for the camera. They are made again only when the scenery has grown.
    if (!b.sun || b.sun.length < b.n * NUM) { b.sun = new Float32Array(b.n * NUM); b.cam = new Float32Array(b.n * NUM); }
    for (let j = 0, i = 0; j < b.n * 4; j += 4, i += NUM) {
      if (k === 'tube') { for (let c = 0; c < 3; c++) o[j + c] = (a[i + c * 4] + a[i + c * 4 + 1] + a[i + c * 4 + 2] + a[i + c * 4 + 3]) / 4; let m = 0; for (let c = 0; c < 4; c++) m = max(m, hypot(a[i + c] - o[j], a[i + 4 + c] - o[j + 1], a[i + 8 + c] - o[j + 2])); o[j + 3] = m + max(a[i + 18], a[i + 19]) * wide; }
      else { o[j] = a[i + 3]; o[j + 1] = a[i + 7]; o[j + 2] = a[i + 11]; o[j + 3] = (hypot(a[i], a[i + 1], a[i + 2], a[i + 4], a[i + 5], a[i + 6], a[i + 8], a[i + 9], a[i + 10]) + Math.abs(a[i + 19])) * wide; }
    }
  }
  // Keeps only the scenery this camera can see, in the same order, so the picture is the same with far less to draw. On slow computers it also drops pieces smaller than a dot.
  const edge = new Float32Array(24);
  const order = [];
  function sift(m, who, dot = 0, near = false) {
    for (let e = 0; e < 6; e++) { const s = e % 2 ? -1 : 1, r = e >> 1; let x = m[3] + s * m[r], y = m[7] + s * m[4 + r], z = m[11] + s * m[8 + r], w = m[15] + s * m[12 + r]; const l = hypot(x, y, z) || 1; edge[e * 4] = x / l; edge[e * 4 + 1] = y / l; edge[e * 4 + 2] = z / l; edge[e * 4 + 3] = w / l; }
    for (const k in fixed) {
      const { a, n, ball: o, [who]: seen } = fixed[k]; let c = 0; order.length = 0;
      next: for (let i = 0; i < n; i++) {
        const j = i * 4, x = o[j], y = o[j + 1], z = o[j + 2], far = -o[j + 3]; for (let e = 0; e < 24; e += 4) if (edge[e] * x + edge[e + 1] * y + edge[e + 2] * z + edge[e + 3] < far) continue next;
        if (dot && -far < dot * (m[3] * x + m[7] * y + m[11] * z + m[15])) continue;
        if (near) { order.push([m[3] * x + m[7] * y + m[11] * z + far, i]); continue; }
        put(i);
      }
      if (near) { order.sort((p, q) => p[0] - q[0]); for (const p of order) put(p[1]); }
      function put(i) { const to = c++ * NUM, from = i * NUM; for (let f = 0; f < NUM; f++) seen[to + f] = a[from + f]; }
      show(lanes[k][who], seen, c);
    }
  }

  const norm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function view(eye, look, roll = 0) { const z = norm(eye.map((v, i) => v - look[i])); let x = norm(cross([0, 1, 0], z)), y = cross(z, x); if (roll) { const c = cos(roll), s = sin(roll), X = x; x = X.map((v, i) => v * c + y[i] * s); y = y.map((v, i) => v * c - X[i] * s); } return { x, y, z, m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dotp(x, eye), -dotp(y, eye), -dotp(z, eye), 1] }; }
  const mul4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  function size(w, h) {
    if (!renderer) return; const smooth = min(msaa, q.msaa), key = `${w} ${h} ${smooth}`; if (key === made) return; made = key; W = w; H = h; renderer.setSize(w, h, false); for (const t of [big, ...mid.flatMap(b => [b.a, b.b])]) if (t) t.dispose();
    big = target(w, h, { depthBuffer: true, resolveDepthBuffer: false, samples: smooth });
    mid = [4, 8, 20].map(d => { const W2 = max(2, w / d | 0), H2 = max(2, h / d | 0); return { w: W2, h: H2, a: target(W2, H2), b: target(W2, H2) }; });
    const u = looks.mix.uniforms; u.uA.value = big.texture; u.uB.value = mid[0].b.texture; u.uC.value = mid[1].b.texture; u.uD2.value = mid[2].b.texture;
  }
  const pass = (what, to) => { renderer.setRenderTarget(to); renderer.render(what, eyeless); };
  function blur(from, to, dx, dy, cut) { const u = looks.blur.uniforms; u.uA.value = from.texture; u.uD.value[0] = dx / to.width; u.uD.value[1] = dy / to.height; u.uCut.value = cut; pass(sheet, to); }
  function draw({ eye, look, fov, roll = 0, time = 0, night = 0, blaze = 0, sun = [-.62, .8, .34], focus = look, reach = 11, lamp = [0, 0, 0], lampColour = [1, .6, .25], lampPower = 0, bloom = .5, dim = .7, haze = 1, tone = [0, 0, 0, 0], near = .1, far = 260, shift = [0, 0], gain = 1 }) {
    if (!renderer || !big) return; const aspect = W / H, f = 1 / tan(fov / 2), S = norm(sun), { light, inSun, inScene, sky, dots, mix } = looks;
    for (const k in lanes) { const l = lanes[k], b = live[k], [from, n] = q.low ? shapes[k].low : [0, shapes[k].full]; show(l.live, b && b.a, b ? b.n : 0); for (const who in l) l[who].setDrawRange(from, n); }
    show(dotLane, dotData.a, dotData.n, DOT); dotMesh.visible = dotData.n > 0;
    const v = view(eye, look, roll), cam = mul4([f / aspect, 0, 0, 0, 0, f, 0, 0, -shift[0], -shift[1], (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0], v.m);
    // Lamplight comes from above at night so the shadows stay soft and readable.
    // A slower computer keeps the last shadows for a frame or two, unless the picture has jumped somewhere else.
    if (!last || last.size !== q.shade) shadows();
    const again = !last || ++last.age >= q.every || last.reach !== reach || hypot(...focus.map((v, i) => v - last.focus[i])) > .6;
    if (again) { const sv = view(focus.map((q, i) => q + S[i] * 40), focus), step = 2 * reach / q.shade, m = sv.m; m[12] = Math.round(m[12] / step) * step; m[13] = Math.round(m[13] / step) * step; last = { size: q.shade, age: 0, reach, focus: [...focus], cam: mul4([1 / reach, 0, 0, 0, 0, 1 / reach, 0, 0, 0, 0, -1 / 40, 0, 0, 0, -1, 1], m) }; }
    light.uSun.value = S; light.uNight.value = night; light.uTime.value = time; light.uBlaze.value = blaze; light.uTint.value = tone;
    inSun.uCam.value = inScene.uSunCam.value = last.cam; inScene.uCam.value = cam; inScene.uTime2.value = inScene.uFoil.value = time; inScene.uEye.value = eye; inScene.uLamp.value = lamp; inScene.uLampC.value = [...lampColour, lampPower]; inScene.uHaze.value = haze; inScene.uFast.value = q.fast;
    const t = 1 / f; sky.uRay.value = [...v.x.map(q => q * t * aspect), ...v.y.map(q => q * t), ...v.z.map((q, i) => -q - shift[0] * t * aspect * v.x[i] - shift[1] * t * v.y[i])]; dots.uX.value = v.x; dots.uY.value = v.y;
    // 1. What the sun sees, for the shadows
    if (again) { sift(last.cam, 'sun'); renderer.setRenderTarget(sunMap); renderer.clear(false, true, false); pass(sunScene, sunMap); }
    // 2. The shapes, the sky behind them, then the lights and puffs
    sift(cam, 'cam', q.low ? 1.2 / (H * f) : 0, soft); renderer.setRenderTarget(big); renderer.clear(true, true, false); pass(scene, big);
    // 3. The glow: the bright parts, smaller and softer three times over
    let from = big, first = true; for (const b of mid) { blur(from, b.a, 1, 0, first ? hdr ? 1.05 : .8 : 0); blur(b.a, b.b, 0, 1, 0); from = b.b; first = false; }
    // 4. All of it together, onto the page
    mix.uniforms.uBloom.value = bloom; mix.uniforms.uDim.value = dim; mix.uniforms.uGain.value = gain; const soften = sheet.material; sheet.material = mix; pass(sheet, null); sheet.material = soften;
  }
  return { start, ready, quality, get soft() { return soft; }, get low() { return !!q.low; }, get msaa() { return msaa; }, get renderer() { return renderer; }, size, begin, wash, tint, add, tube, dot, keep, draw, at, point, ID };
})();
