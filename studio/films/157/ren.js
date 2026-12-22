// 本组九条共用的小渲染器：三角网格 + 实例 + 太阳软影 + 环境光遮蔽 + 自定义材质钩子。
// 用前拷进各条文件夹：import { R3, geo, m4 } from './ren.js'
import { gl } from '/kit/gl.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ── 矩阵（列优先） ──
export const m4 = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul: (...ms) => ms.reduce((a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }),
  t: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  s: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx: (a) => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1],
  ry: (a) => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1],
  rz: (a) => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  // 把单位“向上”的部件从 a 摆到 b（用于杆、指节）
  seg: (a, b, r) => { const y = sub(b, a), l = Math.hypot(...y), u = norm(y), x = norm(cross(Math.abs(u[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0], u)), z = cross(x, u); return [x[0] * r, x[1] * r, x[2] * r, 0, y[0], y[1], y[2], 0, z[0] * r, z[1] * r, z[2] * r, 0, a[0], a[1], a[2], 1]; },
  apply: (m, p) => [0, 1, 2].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]),
  look: (eye, at, up = [0, 1, 0]) => { const z = norm(sub(eye, at)), x = norm(cross(up, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; },
  persp: (fov, asp, n, f) => { const t = 1 / Math.tan((fov * Math.PI) / 360); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; },
  ortho: (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1],
};

// ── 几何：都返回 { p: 位置数组, n: 法线数组 }，非索引三角形 ──
function fromGrid(P, nu, nv, wrapU = false) {             // P[j][i]，i 沿 u，j 沿 v
  const N = P.map((row, j) => row.map((_, i) => {
    const a = P[j][wrapU ? (i + 1) % nu : Math.min(nu - 1, i + 1)], b = P[j][wrapU ? (i - 1 + nu) % nu : Math.max(0, i - 1)], c = P[Math.min(nv - 1, j + 1)][i], d = P[Math.max(0, j - 1)][i];
    let n = cross(sub(a, b), sub(c, d));
    if (Math.hypot(...n) < 1e-12) { const jj = j === 0 ? 1 : nv - 2; n = cross(sub(P[jj][(i + 1) % nu], P[jj][(i - 1 + nu) % nu]), sub(c, d)); }
    return norm(n);
  }));
  const p = [], n = [], put = (i, j) => { p.push(...P[j][i]); n.push(...N[j][i]); };
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < (wrapU ? nu : nu - 1); i++) { const k = (i + 1) % nu; put(i, j); put(k, j); put(k, j + 1); put(i, j); put(k, j + 1); put(i, j + 1); }
  return { p, n };
}
export const geo = {
  grid: (nu, nv, fn, wrapU = false) => fromGrid(Array.from({ length: nv }, (_, j) => Array.from({ length: nu }, (_, i) => fn(i / (wrapU ? nu : nu - 1), j / (nv - 1)))), nu, nv, wrapU),
  lathe: (profile, seg = 48) => fromGrid(profile.map(([r, y]) => Array.from({ length: seg }, (_, i) => { const a = (-i / seg) * Math.PI * 2; return [r * Math.cos(a), y, r * Math.sin(a)]; })), seg, profile.length, true),
  sphere: (seg = 24) => geo.lathe(Array.from({ length: seg / 2 + 1 }, (_, j) => { const a = (j / (seg / 2)) * Math.PI; return [Math.sin(a), -Math.cos(a)]; }), seg),
  // 圆角盒子，w h d 是全长
  box: (w, h, d, r = 0.02, k = 6) => {
    const H = [w / 2, h / 2, d / 2], p = [], n = [];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3;
      const line = (half) => { const q = []; for (let i = 0; i <= k; i++) q.push(-half + (r * i) / k); for (let i = 0; i <= k; i++) q.push(half - r + (r * i) / k); return q; };
      const U = line(H[u]), V = line(H[v]), pt = (i, j) => { const q = [0, 0, 0]; q[ax] = s * H[ax]; q[u] = U[i]; q[v] = V[j]; const inner = q.map((x, t) => Math.max(-(H[t] - r), Math.min(H[t] - r, x))), nn = norm(sub(q, inner)); return [inner.map((x, t) => x + nn[t] * r), nn]; };
      for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) {
        const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => pt(a, b));
        for (const t of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { p.push(...Q[t][0]); n.push(...Q[t][1]); }
      }
    }
    return { p, n };
  },
  // 沿路径扫出的管子；rad 可以是数或 (u) => 半径
  tube: (path, rad, seg = 12) => {
    const R = typeof rad === 'function' ? rad : () => rad; let side = null;
    return fromGrid(path.map((q, j) => { const t = norm(sub(path[Math.min(path.length - 1, j + 1)], path[Math.max(0, j - 1)])); side = norm(side ? sub(side, t.map((v) => v * dot(side, t))) : cross(Math.abs(t[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], t)); const b = cross(t, side), r = R(j / (path.length - 1)); return Array.from({ length: seg }, (_, i) => { const a = (i / seg) * Math.PI * 2; return q.map((v, k) => v + (side[k] * Math.cos(a) + b[k] * Math.sin(a)) * r); }); }), seg, path.length, true);
  },
  cyl: (seg = 32) => geo.lathe([[0, 0], [1, 0], [1, 0.0001], [1, 0.9999], [1, 1], [0, 1]], seg),
  merge: (...g) => ({ p: g.flatMap((x) => x.p), n: g.flatMap((x) => x.n) }),
  move: (g, m) => { const p = [], n = [], o = m4.apply(m, [0, 0, 0]); for (let i = 0; i < g.p.length; i += 3) { p.push(...m4.apply(m, [g.p[i], g.p[i + 1], g.p[i + 2]])); n.push(...norm(sub(m4.apply(m, [g.n[i], g.n[i + 1], g.n[i + 2]]), o))); } return { p, n }; },
};

const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 P; layout(location=1) in vec3 N; layout(location=2) in vec4 M0; layout(location=3) in vec4 M1; layout(location=4) in vec4 M2; layout(location=5) in vec4 M3; layout(location=6) in vec4 C; layout(location=7) in vec4 X;
uniform mat4 VP; out vec3 wp, wn, lp; flat out vec4 col, prm;
void main(){ mat4 M=mat4(M0,M1,M2,M3); vec4 w=M*vec4(P,1); wp=w.xyz; mat3 m=mat3(M); wn=normalize(vec3(dot(m[0],N)/max(dot(m[0],m[0]),1e-9)*1.,dot(m[1],N)/max(dot(m[1],m[1]),1e-9),dot(m[2],N)/max(dot(m[2],m[2]),1e-9))); wn=normalize(m*vec3(dot(m[0],m[0])>0.?N.x/dot(m[0],m[0]):0.,dot(m[1],m[1])>0.?N.y/dot(m[1],m[1]):0.,dot(m[2],m[2])>0.?N.z/dot(m[2],m[2]):0.)); lp=P; col=C; prm=X; gl_Position=VP*w; }`;

const COMMON = `
uniform float t; uniform vec3 eye, sunDir, sunCol, skyCol, groundCol; uniform vec4 U0, U1, U2, U3;
float h1(float n){return fract(sin(n*91.3458)*47453.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 e=vec3(k&1,(k>>1)&1,k>>2);vec3 g=mix(1.-f,f,e);r+=g.x*g.y*g.z*h3(i+e);}return r;}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.13+7.)*.3+vn(p*4.3+3.)*.15;}`;

export function R3(W, H, { ss = 2, shadow = 3072, bg = 'vec3 bg(vec3 ro, vec3 rd){return mix(groundCol, skyCol, smoothstep(-.2,.4,rd.y));}', hook = '', env = 'vec3 env(vec3 p, vec3 r, float rough){return mix(groundCol, skyCol, smoothstep(-.25-rough,.25+rough,r.y));}' } = {}) {
  const G = gl(W, H), g = G.g;
  const FS = `${COMMON}
uniform mat4 SM, PM; uniform sampler2D SH, PD, TX; uniform float soft, glassA; uniform int mat;
in vec3 wp, wn, lp; flat in vec4 col, prm; out vec4 o;
${bg}
${env}
float shadowAt(vec3 p, vec3 n){ vec3 q=(SM*vec4(p+n*.012,1)).xyz*.5+.5; if(any(lessThan(q,vec3(0)))||any(greaterThan(q,vec3(1))))return 1.; float s=0.; float a=h2(gl_FragCoord.xy)*6.2832;
 for(int i=0;i<24;i++){float r=sqrt((float(i)+.5)/24.)*soft, th=a+float(i)*2.39996; s+=texture(SH,q.xy+vec2(cos(th),sin(th))*r).r+.0012<q.z?0.:1.;} return s/24.; }
${hook || 'void surface(inout vec3 alb, inout float rough, inout float metal, inout vec3 emit, inout vec3 N, vec3 P){}'}
void main(){ vec3 N=normalize(wn); if(!gl_FrontFacing) N=-N; vec3 V=normalize(eye-wp);
 vec3 alb=col.rgb, emit=vec3(0); float rough=prm.x, metal=prm.y; emit=alb*prm.z;
 surface(alb,rough,metal,emit,N,wp);
 vec3 L=normalize(sunDir), Hv=normalize(L+V); float nl=max(dot(N,L),0.), nv=max(dot(N,V),.001), nh=max(dot(N,Hv),0.);
 float sh=nl>0.?shadowAt(wp,N):0.;
 float a2=max(rough*rough,.002); a2*=a2; float d=nh*nh*(a2-1.)+1.; float D=a2/(3.14159*d*d);
 vec3 F0=mix(vec3(.04),alb,metal); vec3 F=F0+(1.-F0)*pow(1.-max(dot(V,Hv),0.),5.);
 vec3 diff=alb*(1.-metal);
 vec3 amb=mix(groundCol, skyCol, N.y*.5+.5);
 vec3 c=diff*(sunCol*nl*sh+amb)+sunCol*F*min(D,60.)*.25*nl*sh/(nv*.75+.25);
 vec3 R=reflect(-V,N); vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
 c+=env(wp,R,rough)*Fe*mix(1.-rough*.85,1.,metal*.5);
 c+=emit; o=vec4(c,glassA); }`;
  const BGF = `${COMMON}
uniform mat4 IVP; uniform vec2 R; out vec4 o;
${bg}
void main(){ vec4 q=IVP*vec4(gl_FragCoord.xy/R*2.-1.,1.,1.); vec3 rd=normalize(q.xyz/q.w-eye); o=vec4(bg(eye,rd),1.); }`;
  const AO = `uniform sampler2D Z; uniform vec2 R; uniform mat4 IP, PR; uniform float rad; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 vp(vec2 u){float z=textureLod(Z,u,0.).r;vec4 q=IP*vec4(u*2.-1.,z*2.-1.,1.);return q.xyz/q.w;}
void main(){ vec2 u=gl_FragCoord.xy/R; float z=textureLod(Z,u,0.).r; if(z>=.9999){o=vec4(1);return;} vec3 p=vp(u); vec2 e=1./R;
 vec3 dx=vp(u+vec2(e.x,0))-p, dx2=p-vp(u-vec2(e.x,0)), dy=vp(u+vec2(0,e.y))-p, dy2=p-vp(u-vec2(0,e.y)); if(abs(dx2.z)<abs(dx.z))dx=dx2; if(abs(dy2.z)<abs(dy.z))dy=dy2; vec3 n=normalize(cross(dx,dy));
 float a=h(gl_FragCoord.xy)*6.2832, occ=0.; vec3 tg=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))), bt=cross(n,tg);
 for(int i=0;i<20;i++){float f=(float(i)+.5)/20.; float th=a+float(i)*2.39996; float r=sqrt(f); vec3 s=(tg*cos(th)*r+bt*sin(th)*r+n*sqrt(1.-f))*rad*(.15+.85*f);
  vec3 q=p+s+n*.004; vec4 c=PR*vec4(q,1.); vec2 su=c.xy/c.w*.5+.5; vec3 sp=vp(su); float dz=sp.z-q.z; if(dz>0.002) occ+=smoothstep(0.,1.,rad/max(abs(p.z-sp.z),1e-4)); }
 o=vec4(vec3(1.-occ/20.),1.); }`;
  const COMP = `uniform sampler2D C, A; uniform vec2 R; uniform float k; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R, e=1./vec2(textureSize(A,0)); float s=0.; for(int i=-2;i<2;i++)for(int j=-2;j<2;j++)s+=textureLod(A,u+(vec2(i,j)+.5)*e,0.).r; o=vec4(textureLod(C,u,0.).rgb*mix(1.,s/16.,k),1.); }`;
  const FINAL = `uniform sampler2D A; uniform vec2 R; uniform float ex, vg, gr, t, sat; out vec4 o; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 u=gl_FragCoord.xy/R, q=u-.5; vec3 c=textureLod(A,u,0.).rgb*ex*(1.-vg*dot(q,q)); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.);
 vec3 k=vec3(.72); vec3 s=mix(c, k+(1.-k)*(1.-exp(-(c-k)/(1.-k))), step(k,c)); s=pow(s,vec3(1./2.2)); o=vec4(s+(h(gl_FragCoord.xy+fract(t)*917.)-.5)*gr,1.); }`;
  const main = G.program(FS, VS), depth = G.program('void main(){}', VS), back = G.program(BGF), aoP = G.program(AO), comp = G.program(COMP), fin = G.program(FINAL);
  const tex = (w, h, fmt, filt = g.LINEAR) => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texStorage2D(g.TEXTURE_2D, 1, fmt, w, h); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filt], [g.TEXTURE_MAG_FILTER, filt], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return x; };
  const target = (w, h, withDepth) => { const c = tex(w, h, g.RGBA16F), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); let z; if (withDepth) { z = tex(w, h, g.DEPTH_COMPONENT32F, g.NEAREST); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, z, 0); } return { tex: c, fb, w, h, kind: g.TEXTURE_2D, z: z && { tex: z, kind: g.TEXTURE_2D } }; };
  const depthOnly = (n) => { const z = tex(n, n, g.DEPTH_COMPONENT32F, g.NEAREST), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, z, 0); g.drawBuffers([g.NONE]); return { tex: z, fb, w: n, h: n, kind: g.TEXTURE_2D }; };
  const scene = target(W * ss, H * ss, true), out = target(W * ss, H * ss), ao = target(W / 2, H / 2), sm = depthOnly(shadow), pm = depthOnly(2048), pre = target(W * ss, H * ss);
  const inst = g.createBuffer();
  const mesh = (geom, dynamic = false) => {
    const vao = g.createVertexArray(), pb = g.createBuffer(), nb = g.createBuffer(), m = { vao, pb, nb, count: 0 };
    g.bindVertexArray(vao);
    for (const [i, b] of [[0, pb], [1, nb]]) { g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 12, 0); }
    g.bindBuffer(g.ARRAY_BUFFER, inst);
    for (let i = 0; i < 6; i++) { g.enableVertexAttribArray(2 + i); g.vertexAttribPointer(2 + i, 4, g.FLOAT, false, 96, i * 16); g.vertexAttribDivisor(2 + i, 1); }
    m.set = (x) => { g.bindBuffer(g.ARRAY_BUFFER, pb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(x.p), dynamic ? g.DYNAMIC_DRAW : g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, nb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(x.n), dynamic ? g.DYNAMIC_DRAW : g.STATIC_DRAW); m.count = x.p.length / 3; };
    if (geom) m.set(geom);
    g.bindVertexArray(null);
    return m;
  };
  // 一条画法：{ mesh, m: 矩阵, c: [r,g,b]（线性）, rough, metal, emit, mat, id, list: [{m,c,...}] }
  const pack = (d) => {
    const L = d.list || [d], a = new Float32Array(L.length * 24);
    L.forEach((x, i) => { a.set(x.m || d.m || m4.id(), i * 24); a.set([...(x.c || d.c || [1, 1, 1]), 1], i * 24 + 16); a.set([x.rough ?? d.rough ?? 0.6, x.metal ?? d.metal ?? 0, x.emit ?? d.emit ?? 0, x.id ?? d.mat ?? 0], i * 24 + 20); });
    return [a, L.length];
  };
  const drawAll = (prog, draws) => {
    for (const d of draws) {
      if (!d || !d.mesh.count) continue;
      const [a, n] = pack(d); if (!n) continue;
      g.bindBuffer(g.ARRAY_BUFFER, inst); g.bufferData(g.ARRAY_BUFFER, a, g.DYNAMIC_DRAW);
      g.bindVertexArray(d.mesh.vao); g.drawArraysInstanced(g.TRIANGLES, 0, d.mesh.count, n);
    }
  };
  const inv = (m) => { const a = m.slice(), b = m4.id(); for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(a[c * 4 + r]) > Math.abs(a[c * 4 + p])) p = r; for (let k = 0; k < 4; k++) { [a[k * 4 + c], a[k * 4 + p]] = [a[k * 4 + p], a[k * 4 + c]]; [b[k * 4 + c], b[k * 4 + p]] = [b[k * 4 + p], b[k * 4 + c]]; } const d = a[c * 4 + c]; for (let k = 0; k < 4; k++) { a[k * 4 + c] /= d; b[k * 4 + c] /= d; } for (let r = 0; r < 4; r++) if (r !== c) { const f = a[c * 4 + r]; for (let k = 0; k < 4; k++) { a[k * 4 + r] -= f * a[k * 4 + c]; b[k * 4 + r] -= f * b[k * 4 + c]; } } } return b; };
  const use = (p, to) => { g.useProgram(p.p); g.bindFramebuffer(g.FRAMEBUFFER, to ? to.fb : null); g.viewport(0, 0, to ? to.w : W, to ? to.h : H); };
  let projM = m4.id();
  // 从一个机位记一张深度图（“投影机”），材质钩子里用 PM、PD 判断某点在那个机位看不看得见
  const projector = (cam, draws) => { projM = m4.mul(m4.persp(cam.fov, W / H, 0.1, 100), m4.look(cam.eye, cam.at)); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, pm.fb); g.viewport(0, 0, pm.w, pm.h); g.clear(g.DEPTH_BUFFER_BIT); G.pass(depth, pm, { VP: projM }, () => drawAll(depth, draws)); };

  function frame(o) {
    const { cam, draws, sun = [0.5, 0.8, 0.3], sunCol = [2, 1.9, 1.7], sky = [0.45, 0.55, 0.75], ground = [0.25, 0.2, 0.16], box = { c: [0, 0, 0], r: 6 }, soft = 0.0022, U = {}, ex = 1, vg = 0.35, grain = 0.012, sat = 1.08, aoR = 0.25, aoK = 0.8, t = 0, after, glass } = o;
    const near = o.near ?? 0.05, far = o.far ?? 200;
    const P = m4.persp(cam.fov, W / H, near, far), V = m4.look(cam.eye, cam.at), VP = m4.mul(P, V);
    const L = norm(sun), S = m4.mul(m4.ortho(box.r, 0.1, box.r * 6), m4.look(box.c.map((v, i) => v + L[i] * box.r * 3), box.c, Math.abs(L[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0]));
    const base = { t, eye: cam.eye, sunDir: L, sunCol, skyCol: sky, groundCol: ground, U0: U.U0 || [0, 0, 0, 0], U1: U.U1 || [0, 0, 0, 0], U2: U.U2 || [0, 0, 0, 0], U3: U.U3 || [0, 0, 0, 0] };
    g.disable(g.BLEND); g.disable(g.CULL_FACE); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true);
    g.bindFramebuffer(g.FRAMEBUFFER, sm.fb); g.viewport(0, 0, sm.w, sm.h); g.clear(g.DEPTH_BUFFER_BIT); G.pass(depth, sm, { VP: S }, () => drawAll(depth, draws.filter((d) => d && !d.noShadow)));
    g.bindFramebuffer(g.FRAMEBUFFER, scene.fb); g.viewport(0, 0, scene.w, scene.h); g.clear(g.DEPTH_BUFFER_BIT);
    g.disable(g.DEPTH_TEST); g.bindVertexArray(G.empty); G.pass(back, scene, { ...base, IVP: inv(VP) }); g.enable(g.DEPTH_TEST);
    const vars = { ...base, VP, SM: S, PM: projM, SH: sm, PD: pm, soft, glassA: 1, ...(o.TX ? { TX: o.TX } : {}) };
    G.pass(main, scene, vars, () => drawAll(main, draws));
    g.disable(g.DEPTH_TEST); g.bindVertexArray(G.empty);
    let col = scene;
    if (aoK > 0) { G.pass(aoP, ao, { Z: scene.z, IP: inv(P), PR: P, rad: aoR }); G.pass(comp, out, { C: scene, A: ao, k: aoK }); col = out; }
    // 透明件、粒子：画在 col 上，仍然用 scene 的深度做遮挡
    if (after || glass) {
      const lay = col === out ? out : pre;
      if (lay === pre) G.pass(comp, pre, { C: scene, A: ao, k: 0 });
      g.bindFramebuffer(g.FRAMEBUFFER, lay.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, scene.z.tex, 0);
      g.enable(g.DEPTH_TEST); g.depthMask(false);
      if (after) after({ g, G, target: lay, VP, view: V, proj: P, eye: cam.eye, sun: L, vars });
      g.depthMask(true); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, null, 0);
      col = lay;
    }
    g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.bindVertexArray(G.empty);
    G.pass(fin, null, { A: col, ex, vg, gr: grain, t, sat });
    return G.canvas;
  }
  // 把世界坐标投到画面上
  const where = (cam, p) => { const M = m4.mul(m4.persp(cam.fov, W / H, 0.05, 200), m4.look(cam.eye, cam.at)), q = [0, 1, 2, 3].map((i) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); return [(q[0] / q[3] * 0.5 + 0.5) * W, (0.5 - q[1] / q[3] * 0.5) * H, q[3]]; };
  return { G, g, mesh, frame, projector, where, canvas: G.canvas };
}
export const lin = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
