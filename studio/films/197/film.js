// 197 卡门涡街。卫星正午俯看：信风推着一层层积云吹过孤岛，下风处云层左一个右一个地卷出旋涡。
// 风场是显卡上现算的格子玻尔兹曼（D2Q9）；云不直接存颜色，而是存“这团空气原来在上游哪里”，放大也不糊。
import { gl, NOISE } from '/kit/gl.js';
import { seg, ease } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.0, FPS = 24;
const NX = 960, NY = 540, U = 0.1, TAU = 0.611, ISL = [214, 272];
const WARM = 22000, DYE = 14000, PER = 32, SUB = 4;

// 岛的轮廓（格子坐标），模拟和画面共用
const ISLAND = `
float islandD(vec2 p){ vec2 q = p - vec2(${ISL[0]}., ${ISL[1]}.); float a = atan(q.y,q.x);
  q = mat2(.94,-.34,.34,.94)*q;
  float r = length(q/vec2(.80,1.12));
  return r - 31. - 3.2*sin(a*3.+1.) - 2.1*sin(a*5.+4.) - 1.1*sin(a*11.+2.) - .6*sin(a*23.); }`;
const LBM = `
uniform sampler2D F0,F1,F2; uniform float init;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
${ISLAND}
const ivec2 C[9] = ivec2[9](ivec2(0,0),ivec2(1,0),ivec2(0,1),ivec2(-1,0),ivec2(0,-1),ivec2(1,1),ivec2(-1,1),ivec2(-1,-1),ivec2(1,-1));
const int OPP[9] = int[9](0,3,4,1,2,7,8,5,6);
const float WT[9] = float[9](.4444444,.1111111,.1111111,.1111111,.1111111,.0277778,.0277778,.0277778,.0277778);
float get(int i, ivec2 p){ return i<4 ? texelFetch(F0,p,0)[i] : (i<8 ? texelFetch(F1,p,0)[i-4] : texelFetch(F2,p,0).x); }
float feq(int i, float rho, vec2 u){ float cu = dot(vec2(C[i]),u); return WT[i]*rho*(1.+3.*cu+4.5*cu*cu-1.5*dot(u,u)); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); vec2 pf = gl_FragCoord.xy; float f[9]; float rho=0.; vec2 u=vec2(0);
  if(init>.5){ vec2 u0 = vec2(${U}, 0.); u0.y += .03*exp(-dot(pf-vec2(${ISL[0] + 80}.,${ISL[1] + 20}.),pf-vec2(${ISL[0] + 80}.,${ISL[1] + 20}.))/1600.);
    for(int i=0;i<9;i++) f[i]=feq(i,1.,u0); u=u0; rho=1.; }
  else {
    bool solid = islandD(pf)<0.;
    if(solid){ for(int i=0;i<9;i++) f[i]=feq(i,1.,vec2(0)); rho=1.; }
    else if(p.x==0 || p.y==0 || p.y==${NY - 1}){ for(int i=0;i<9;i++) f[i]=feq(i,1.,vec2(${U},0)); rho=1.; u=vec2(${U},0); }
    else {
      for(int i=0;i<9;i++){ ivec2 s = p - C[i]; if(p.x==${NX - 1}) s.x = min(s.x, ${NX - 2});
        f[i] = islandD(vec2(s)+.5)<0. ? get(OPP[i], p) : get(i, s); rho+=f[i]; u+=f[i]*vec2(C[i]); }
      u/=rho;
      for(int i=0;i<9;i++) f[i] += (feq(i,rho,u)-f[i])/${TAU};
    }
  }
  o0 = vec4(f[0],f[1],f[2],f[3]); o1 = vec4(f[4],f[5],f[6],f[7]); o2 = vec4(f[8], u, rho);
}`;
// 搬运：D = 这团空气在上游的坐标偏移，q = 从岛上带出来的干空气
const ADV = `
uniform sampler2D A, V; uniform float dt, init; out vec4 o;
${ISLAND}
vec2 vel(vec2 p){ return textureLod(V, p/vec2(${NX}.,${NY}.), 0.).yz; }
void main(){
  vec2 p = gl_FragCoord.xy; if(init>.5){ o=vec4(0); return; }
  vec2 u = vel(p); vec2 pm = p - .5*dt*u; vec2 b = p - dt*vel(pm);
  vec4 a = textureLod(A, b/vec2(${NX}.,${NY}.), 0.);
  vec2 D = a.xy + (b - p) + vec2(${U}*dt, 0.);
  float q = a.z*exp(-dt/5200.);
  float d = islandD(p); if(d<9.) q = max(q, smoothstep(9.,2.,d));
  if(p.x<3. || b.x<1.){ D=vec2(0); q=0.; }
  float w = (vel(p+vec2(2,0)).y - vel(p-vec2(2,0)).y - vel(p+vec2(0,2)).x + vel(p-vec2(0,2)).x)/4.;
  o = vec4(D, q, w);
}`;
const DRAW = `
uniform sampler2D A; uniform sampler3D N; uniform vec2 R; uniform float T, drift, zoom; out vec4 o;
${ISLAND}
float nz(vec2 p, float z){ return textureLod(N, vec3(p, z), 0.).r; }
float wz(vec2 p, float z){ return textureLod(N, vec3(p, z), 0.).g; }
// p：格子坐标。返回云的厚度
float cloud(vec2 p){
  vec4 a = textureLod(A, p/vec2(${NX}.,${NY}.), 0.);
  vec2 s = p + a.xy - vec2(drift, 0.);       // 上游坐标
  // 层积云：一格一格的云胞，被风拉成一行行
  vec2 w = vec2(nz(s/190.,.31), nz(s/190.,.77)) - .5;
  vec2 c = s + w*34.;
  float cell = wz(c*vec2(1.,1.15)/150., .12);
  float fine = wz(c/61., .55), tiny = nz(c/42., .9);
  float big = nz(s/520., .42);
  float d = smoothstep(.30,.72, cell*.72 + fine*.38 + (tiny-.5)*.62 + (big-.5)*.8 - .06);
  d *= .74 + .55*fine;
  float dry = clamp(a.z*1.5,0.,1.);
  d *= 1. - .97*dry*smoothstep(.02,.5, dry + (tiny-.5)*.8);
  // 旋涡芯里坐标拧得太紧，细纹会碎成密圈：拧得越狠，越往一层匀薄云靠
  vec4 ax = textureLod(A, (p+vec2(2,0))/vec2(960.,540.), 0.), ay = textureLod(A, (p+vec2(0,2))/vec2(960.,540.), 0.);
  float st = max(length(vec2(1,0) + (ax.xy-a.xy)/2.), length(vec2(0,1) + (ay.xy-a.xy)/2.));
  d = mix(d, (.16+.62*smoothstep(.35,.75,nz(s/230.,.2)))*(1.-.97*dry), .72*smoothstep(2.2,7.,st));
  d *= 1. - .74*smoothstep(.0012,.0032, abs(a.w) + .0011*(nz(p/37.,.35)-.5));   // 涡心是晴的
  // 迎风面堆高一点
  float id = islandD(p); d += .28*smoothstep(46.,8.,id)*smoothstep(40.,-30., p.x-${ISL[0]}.)*(.6+tiny);
  return clamp(d,0.,1.35);
}
// 岛上的高度
float isle(vec2 p){ float d = islandD(p); if(d>0.) return 0.; float r = wz(p/46.,.2), s = nz(p/24.,.6);
  return smoothstep(0.,-22.,d)*(.45 + .9*r + .5*(s-.5)); }
void main(){
  vec2 frag = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
  vec2 ctr = vec2(${ISL[0] * 2}., ${H - ISL[1] * 2}.) + vec2(360.,0.);
  vec2 s = (frag - ctr)/zoom + ctr;
  vec2 p = vec2(s.x*.5, (R.y - s.y)*.5);                   // 屏幕 → 格子
  vec2 sun = normalize(vec2(.72,.69));
  // 海
  float sw = nz(p/70. + vec2(T*.02,0), .15), sw2 = nz(p/17. - vec2(T*.03, T*.01), .66);
  vec3 sea = mix(vec3(.012,.070,.170), vec3(.022,.135,.270), sw);
  float glint = exp(-dot((p-vec2(830,480))/vec2(330,210), (p-vec2(830,480))/vec2(330,210)));
  sea += vec3(.05,.13,.20)*glint*(.55+1.1*sw2) + vec3(.004,.012,.018)*(sw2-.5);
  float id = islandD(p);
  sea = mix(sea, vec3(.03,.33,.40), smoothstep(14.,2.,id)*.75);       // 浅滩
  vec3 col = sea;
  // 云投在海上的影子
  float shd = cloud(p + sun*15.);
  col *= 1. - .52*smoothstep(.05,.8,shd);
  // 岛投的影子
  float ish = 0.; for(int k=1;k<=6;k++){ ish = max(ish, smoothstep(.05,.35, isle(p + sun*float(k)*5.) - float(k)*.13)); }
  col *= 1. - .45*ish*step(0.,id);
  if(id<1.5){
    float h = isle(p), hx = isle(p+vec2(2,0))-isle(p-vec2(2,0)), hy = isle(p+vec2(0,2))-isle(p-vec2(0,2));
    vec3 n = normalize(vec3(-hx*5.5, -hy*5.5, 1.)); vec3 L = normalize(vec3(sun*.9, .75));
    float veg = smoothstep(.45,.66, nz(p/20.,.33)+.15*(1.-h));
    vec3 land = mix(vec3(.34,.22,.12), vec3(.10,.18,.055), veg);
    land = mix(land, vec3(.52,.40,.26), smoothstep(.85,1.15,h));
    land *= .75 + .5*wz(p/9.,.8);
    land = land*(.30 + 1.15*max(dot(n,L),0.));
    land = mix(vec3(.72,.63,.45), land, smoothstep(-.8,-3.5,id));      // 沙岸
    col = mix(col, land, smoothstep(.6,-.6,id));
  }
  col = mix(col, vec3(.85,.93,.96), smoothstep(2.6,.6,abs(id-1.8))*(.35+.65*smoothstep(.45,.75,nz(p/11.+vec2(T*.06,0),.5))));  // 浪花
  // 云
  float d = cloud(p);
  float dl = cloud(p + sun*3.2), dr = cloud(p - sun*3.2);
  float lit = clamp(.74 + (dr - dl)*-.95, .34, 1.12);
  vec3 cc = mix(vec3(.50,.60,.76), vec3(1.0,.99,.96), smoothstep(.30,1.0,lit));
  cc *= .86 + .18*smoothstep(.2,1.1,d);
  float alpha = smoothstep(.03,.78,d)*.97;
  alpha *= smoothstep(-6.,7., id);                                       // 山顶高过云层
  col = mix(col, cc, alpha);
  col = mix(col, vec3(.30,.50,.75), .05);                                // 高空薄雾
  col *= 1. - .16*dot(frag/R-.5, frag/R-.5);
  o = vec4(pow(max(col*1.04,0.), vec3(.88)) + (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))))-.5)*.008, 1.);
}`;

let G, PD, noiseT, frames = [];
function simulate() {
  const g = G.g, pl = G.program(LBM), pa = G.program(ADV), pc = G.program('uniform sampler2D A; uniform vec2 R; out vec4 o; void main(){ o = texelFetch(A, ivec2(gl_FragCoord.xy), 0); }');
  const tex = (filter) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, NX, NY);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filter], [g.TEXTURE_MAG_FILTER, filter], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return { tex: t, kind: g.TEXTURE_2D }; };
  const mrt = () => { const t = [tex(g.NEAREST), tex(g.NEAREST), tex(g.LINEAR)], fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb);
    t.forEach((x, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x.tex, 0)); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1, g.COLOR_ATTACHMENT2]); return { t, fb, w: NX, h: NY }; };
  const one = () => { const t = tex(g.LINEAR), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t.tex, 0); return { ...t, fb, w: NX, h: NY }; };
  let a = mrt(), b = mrt(), c = one(), d = one();
  const none = { tex: null };
  G.pass(pl, a, { init: 1 }); G.pass(pa, c, { init: 1, dt: 0 });
  const px = new Float32Array(4);
  const lbm = (n) => { for (let i = 0; i < n; i++) { G.pass(pl, b, { F0: a.t[0], F1: a.t[1], F2: a.t[2], init: 0 }); [a, b] = [b, a]; if (i % 1000 === 999) { g.bindFramebuffer(g.FRAMEBUFFER, c.fb); g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, px); } } };
  const adv = (dt) => { G.pass(pa, d, { A: c, V: a.t[2], dt, init: 0 }); [c, d] = [d, c]; };
  lbm(WARM);
  for (let i = 0; i < DYE / 10; i++) { lbm(10); adv(10); }
  const total = Math.round(DUR * FPS) + 1;
  for (let f = 0; f < total; f++) {
    const keep = G.target(NX, NY); G.pass(pc, keep, { A: c }); frames.push(keep);
    for (let s = 0; s < SUB; s++) { lbm(PER / SUB); adv(PER / SUB); }
  }
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '卫星', from: 0, to: DUR, what: '信风吹云过孤岛，下风处交错卷出旋涡', view: '俯看', hero: '横贯画面的一串旋涡，高占四成、长占八成', cam: '慢推', why: '俯看一个机位才看得出左右交替' }],
  events: [{ t: 0.0, what: '旋涡依次脱落' }],
  async load() { G = gl(W, H); PD = G.program(DRAW); noiseT = G.noise3(NOISE, 128); simulate(); },
  draw(ctx, t) {
    const x = Math.min(frames.length - 1.001, t * FPS), i = Math.floor(x + 1e-4);
    const drift = U * (WARM * 0 + DYE + i * PER);
    G.pass(PD, null, { A: frames[i], N: noiseT, T: t, drift, zoom: 1.0 + 0.07 * seg(t, 0, DUR, ease.glide) });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
