// 由 kit/stage.js 复制后改：四元数朝向、会动的灯、水面倒影、按视线画天空和星月
// 搭一个从哪边看都成立的三维场景，再放机位去拍。不依赖任何三维库。
// const S = stage(1920, 1080, { radius: 60 });
// S.fixed((a) => { a.box(0, 0, 0, 4, 6, 4, '#c9584a'); a.lamp(5, 6, 0); });          // 不动的东西，在 load() 里摆一次
// S.shoot(ctx, t, { cam: (t) => ({ eye, at, fov, blur }), light: (t) => daylight(0.5), moving: (t, a) => { a.ball(...); } });
// 约定：y 朝上；位置写的是“底面中心”，所以 y = 0 就是站在地上。单位自己定，全片统一，建议一格 1 米。
import { gl, lens } from '/kit/gl.js';
import { hash, keys } from '/kit/lib.js';

const lin = new Map(), color = (c) => { if (!lin.has(c)) lin.set(c, [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2)); return lin.get(c); };
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// 总开关的现成一例：天色。0 清晨，1 黄昏，2 夜；太阳方向和颜色、天光、地面反光、背景、夜灯都从这一个数来
export const daylight = (d) => {
  const k = (...v) => keys(d, v.map((x, i) => [i, x, (p) => p]));
  return { dir: k([0.75, 0.5, 0.45], [-0.85, 0.3, 0.42], [-0.35, 0.75, -0.45]), sun: k([3.1, 2.5, 1.85], [4.2, 2.0, 0.85], [0.1, 0.15, 0.3]), sky: k([0.62, 0.82, 1.1], [0.55, 0.5, 0.78], [0.035, 0.055, 0.13]), ground: k([0.4, 0.36, 0.3], [0.4, 0.26, 0.2], [0.02, 0.022, 0.04]),
    top: k([0.42, 0.66, 0.86], [0.3, 0.3, 0.52], [0.008, 0.014, 0.045]), bottom: k([0.92, 0.86, 0.74], [1.1, 0.58, 0.32], [0.03, 0.045, 0.11]), night: Math.max(0, Math.min(1, (d - 0.9) / 0.9)) };
};

// ---------- 三种形状，都是 1×1×1。盒子的棱是磨圆的，所以每个角先记住“属于哪个角”和“朝哪边” ----------
function shapes() {
  const quad = (o, p) => { for (const i of [0, 1, 2, 0, 2, 3]) o.push(p[i]); }, flat = (tris, at) => { // 统一成从外面看逆时针
    const out = []; for (let i = 0; i < tris.length; i += 3) { let t = tris.slice(i, i + 3); const [a, b, c] = t.map(at), n = cross(b.map((v, k) => v - a[k]), c.map((v, k) => v - a[k])), m = t[0].n.map((v, k) => v + t[1].n[k] + t[2].n[k]); if (Math.hypot(...n) < 1e-9) continue; if (dot(n, m) < 0) t = [t[0], t[2], t[1]]; for (const v of t) out.push(...v.p, ...v.n); } return new Float32Array(out); };
  const box = [], G = [[-1, -1], [0, -1], [0, 1], [1, 1]];
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) quad(box, [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const p = [0, 0, 0], n = [0, 0, 0], u = (ax + 1) % 3, v = (ax + 2) % 3; p[ax] = s / 2; n[ax] = s; p[u] = G[a][1] / 2; n[u] = G[a][0]; p[v] = G[b][1] / 2; n[v] = G[b][0]; return { p, n: norm(n) }; }));
  const ball = [], N = 28, M = 18, sp = (i, j) => { const a = (i / N) * 6.28318, b = (j / M) * 3.14159, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return { p: n.map((v) => v / 2), n }; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) quad(ball, [sp(i, j), sp(i + 1, j), sp(i + 1, j + 1), sp(i, j + 1)]);
  const tube = [], K = 36, ring = (i, y, cap) => { const a = (i / K) * 6.28318, c = Math.cos(a), s = Math.sin(a); return { p: [c / 2, y, s / 2], n: cap ? [0, y * 2, 0] : [c, 0, s] }; };
  for (let i = 0; i < K; i++) { quad(tube, [ring(i, -0.5), ring(i + 1, -0.5), ring(i + 1, 0.5), ring(i, 0.5)]); for (const y of [-0.5, 0.5]) tube.push(ring(i, y, 1), ring(i + 1, y, 1), { p: [0, y, 0], n: [0, y * 2, 0] }); }
  return { box: flat(box, (v) => v.p.map((x, k) => x * 0.8 + v.n[k] * 0.1)), ball: flat(ball, (v) => v.p), tube: flat(tube, (v) => v.p) };
}

const VERT = `#version 300 es
precision highp float; layout(location=0) in vec3 P; layout(location=1) in vec3 Q; layout(location=2) in vec3 iP; layout(location=3) in vec3 iS; layout(location=4) in vec4 iQ; layout(location=5) in vec4 iC; layout(location=6) in vec4 iM;
uniform mat4 M; uniform vec2 J; uniform float smoothN,still; out vec3 w,n,l; flat out vec4 c,m; flat out float id;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){ float r=min(iM.x,.49*min(iS.x,min(iS.y,iS.z))); vec3 p=P*(iS-2.*r)+Q*r; vec3 seed=iS*7.31; vec3 k=smoothN>.5?normalize(Q/iS):Q; vec2 tp=iM.yz; float y=p.y/iS.y+.5; p.xz*=mix(vec2(1),tp,y); // tp：顶面缩到多少，0 就收成尖或屋脊
 k.y+=(abs(k.x)*(1.-tp.x)*iS.x+abs(k.z)*(1.-tp.y)*iS.z)*.5/iS.y; k=normalize(k); l=p+(still>.5?iP*.37:seed); w=iP+vec3(0,iS.y*.5,0)+rot(iQ,p); n=rot(iQ,k); c=iC; m=iM; id=fract(sin(dot(iP,vec3(12.9898,78.233,37.719)))*43758.5453); gl_Position=M*vec4(w,1); gl_Position.xy+=J*gl_Position.w; }`;
const FRAG = `in vec3 w,n,l; flat in vec4 c,m; flat in float id; out vec4 o; uniform mat4 A,B; uniform sampler2D sA,sB; uniform vec3 S,D,sun,sky,ground,top,bottom,eye; uniform float night,wear,fog,unit,clipY,tm,mirror; uniform sampler2D sR; uniform vec2 R; uniform vec4 lp[48]; uniform vec3 lc[48]; uniform int ln;
float h3(vec3 p){uvec3 q=uvec3(ivec3(p)+8192);q=q*uvec3(1597334677u,3812015801u,2798796415u);return float((q.x^q.y^q.z)*1597334677u)/4294967295.;}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 e=vec3(k&1,(k>>1)&1,k>>2);vec3 g=mix(1.-f,f,e);r+=g.x*g.y*g.z*h3(i+e);}return r;}
float lit(mat4 q,sampler2D s,float b){vec3 p=(q*vec4(w+n*.06*unit,1)).xyz*.5+.5;if(any(lessThan(p,vec3(0)))||any(greaterThan(p,vec3(1))))return 1.;return texture(s,p.xy).r+b<p.z?0.:1.;}
void main(){ if(w.y<clipY)discard; vec3 N=normalize(n),v=normalize(eye-w); float wr=vn(l/unit*1.1)*.5+vn(l/unit*3.7)*.3+vn(l/unit*11.)*.2; vec3 a=c.rgb*(1.+(wr-.5)*2.*wear); float g=m.w;
 float nd=max(dot(N,S),0.),sh=nd>0.?lit(A,sA,.0009):0.; vec3 r=a*sun*nd*sh; float h=max(dot(N,D),0.); r+=a*mix(ground,sky,N.y*.5+.5)*2.*h*(h>0.?lit(B,sB,.0013):0.)+a*ground*.35;
 for(int i=0;i<ln;i++){vec3 d=lp[i].xyz-w;float q=dot(d,d);r+=a*lc[i]*night*lp[i].w/(1.+q/(unit*unit)*.12)*(.35+.65*max(dot(N,normalize(d)),0.));}
 vec3 rf=reflect(-v,N); float fr=.04+.96*pow(1.-max(dot(N,v),0.),5.); r+=g*(sun*sh*pow(max(dot(N,normalize(S+v)),0.),mix(12.,260.,g))*mix(.5,3.,g)+mix(bottom,top,smoothstep(-.1,.7,rf.y))*mix(.12,1.,fr));
 r+=c.a>0.?c.rgb*c.a:vec3(1.,.66,.3)*2.6*-c.a*smoothstep(id*.8,id*.8+.2,night); // 夜灯一盏一盏亮，不会同时
 if(m.w<0.&&N.y>.5){ // 水面：倒影加波纹
   vec2 p=w.xz; float k1=vn(vec3(p*vec2(.55,1.7)+vec2(tm*.25,tm*.9),tm*.35)),k2=vn(vec3(p*vec2(1.6,4.2)-vec2(tm*.6,tm*1.3),tm*.5)),k3=vn(vec3(p*vec2(.21,.5),tm*.2));
   vec2 uv=gl_FragCoord.xy/R; vec2 d=vec2((k2-.5)*.006,(k1-.5)*.028+(k2-.5)*.016+(k3-.5)*.012);
   vec3 acc=vec3(0); for(int i=0;i<4;i++){vec2 q=clamp(uv+d+vec2(0,(float(i)-1.5)*.006),vec2(.001),vec2(.999)); vec4 t=texture(sR,q); acc+=mix(mix(bottom,top,clamp(v.y*1.6,0.,1.)),t.rgb,t.a);} acc*=.25;
   float F=.34+.66*pow(1.-max(v.y,0.),4.); r=c.rgb*(sky*.5+.02)+acc*F*(.82+.36*k2); }
 float fg=1.-exp(-length(eye-w)/unit*fog); o=vec4(mix(r,bottom,c.a>.9||-c.a>.9?fg*.35:fg),1); }`;

// 天空按视线方向画：地平线到天顶的渐变、星星、月亮和月晕
const SKY = `out vec4 o; uniform vec2 R; uniform vec3 top,bottom,cX,cY,cZ,moon,flash; uniform float foc,tm;
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){ vec2 q=(gl_FragCoord.xy-.5*R)/(R.y*.5); vec3 d=normalize(cZ*foc+cX*q.x+cY*q.y);
 vec3 c=mix(bottom,top,pow(smoothstep(-.02,.30,d.y),.7));
 vec2 s=vec2(atan(d.x,-d.z),asin(d.y))*150.; vec2 id=floor(s); float h=h2(id); if(h>.955&&d.y>.04){vec2 f=fract(s)-.5-(vec2(h2(id+7.),h2(id+13.))-.5)*.6; c+=vec3(.7,.8,1.)*smoothstep(.16,0.,length(f))*(.3+2.*h2(id+3.))*(.8+.2*sin(tm*3.+h*90.));}
 vec3 M=normalize(moon); float a=acos(clamp(dot(d,M),-1.,1.)); if(a<.028){vec3 e=normalize(cross(M,vec3(0,1,0))),f=cross(e,M); vec2 u=vec2(dot(d,e),dot(d,f))/.028; float mr=.82+.18*h2(floor(u*5.))*.4+.12*sin(u.x*7.+u.y*3.)*sin(u.y*9.-u.x*2.); c=mix(c,vec3(1.,.93,.78)*2.6*mr,smoothstep(1.,.92,length(u)));}
 c+=vec3(.55,.5,.55)*exp(-a*22.)*.22+flash*(.4+.6*smoothstep(.0,.25,d.y)); o=vec4(c,1);}`;

const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const view = (L) => { const x = L.cX, y = L.cY, z = L.cZ, e = L.cP; return [x[0], y[0], -z[0], 0, x[1], y[1], -z[1], 0, x[2], y[2], -z[2], 0, -dot(x, e), -dot(y, e), dot(z, e), 1]; };

// radius、center：装得下整个场景的一个球，影子只在这个范围里算。samples：每帧画几次再平均，影子、景深、抗锯齿都靠它；试看用 12，成片 48
export function stage(W, H, { radius = 60, center = [0, 0, 0], samples = 48, wear = 0.12, fog = 0.0011, shutter = 0.5, fps = 30, look = {}, water = null, unit: U, moon = [-0.3, 0.2, -1] } = {}) {
  const G = gl(W, H), g = G.g, unit = U || radius / 60, SH = shapes(), sets = {}, lamps = [], movingLamps = [], F = 18;
  const make = () => Object.fromEntries(Object.entries(SH).map(([k, d]) => {
    const vao = g.createVertexArray(), vb = g.createBuffer(), ib = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW);
    for (const i of [0, 1]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 24, i * 12); }
    g.bindBuffer(g.ARRAY_BUFFER, ib); [[2, 3, 0], [3, 3, 3], [4, 4, 6], [5, 4, 10], [6, 4, 14]].forEach(([i, n, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, F * 4, o * 4); g.vertexAttribDivisor(i, 1); });
    return [k, { vao, ib, n: 0, verts: d.length / 6 }];
  }));
  sets.fixed = make(); sets.moving = make();
  function fill(set, fn) {
    if (set === 'moving') movingLamps.length = 0; else lamps.length = 0;
    const bag = { box: [], ball: [], tube: [] }, put = (k) => (x, y, z, w, h, d, c, { turn = 0, tilt = [0, 0], round = 0.06, top = 1, glow = 0, lit = 0, gloss = 0, vary = 0, q: quat } = {}) => {
      const [cy, sy, cx, sx, cz, sz] = [turn, tilt[0], tilt[1]].flatMap((a) => [Math.cos(a / 2), Math.sin(a / 2)]), q = quat || [cy * sx * cz + sy * cx * sz, sy * cx * cz - cy * sx * sz, cy * cx * sz - sy * sx * cz, cy * cx * cz + sy * sx * sz]; // 先歪再转向
      const j = 1 + (hash(x * 7.3 + z * 131.7 + y * 17.9, 3) - 0.5) * 2 * vary, [r, gg, b] = color(c), t = Array.isArray(top) ? top : [top, top];
      bag[k].push(x, y, z, w, h, d, ...q, r * j, gg * j, b * j, lit ? -lit : glow, k === 'box' ? round : 0, t[0], t[1], gloss);
    };
    fn({ box: put('box'), ball: put('ball'), tube: put('tube'), lamp: (x, y, z, c = '#ffc98a', power = 1) => { const L = set === 'fixed' ? lamps : movingLamps; if (lamps.length + movingLamps.length < 48) L.push([x, y, z, power, ...color(c)]); else throw Error('灯最多 48 盏'); } });
    for (const k in bag) { const s = sets[set][k]; s.n = bag[k].length / F; g.bindBuffer(g.ARRAY_BUFFER, s.ib); g.bufferData(g.ARRAY_BUFFER, new Float32Array(bag[k]), g.DYNAMIC_DRAW); }
  }
  const depth = (n) => { const tex = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT32F, n, n); for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, tex, 0); g.drawBuffers([g.NONE]); return { tex, fb, w: n, h: n, kind: g.TEXTURE_2D }; };
  const buf = { sA: depth(2048), sB: depth(1024), one: G.target(), sum: G.target() }, rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT32F, W, H); g.bindFramebuffer(g.FRAMEBUFFER, buf.one.fb); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
  buf.ref = G.target(); g.bindFramebuffer(g.FRAMEBUFFER, buf.ref.fb); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
  const prog = { main: G.program(FRAG, VERT), depth: G.program('in vec3 w; void main(){}', VERT), back: G.program(SKY), add: G.program('out vec4 o; uniform sampler2D X; uniform float k; void main(){o=texelFetch(X,ivec2(gl_FragCoord.xy),0)*k;}') };
  const all = (p) => () => { for (const s of [sets.fixed, sets.moving]) for (const k in s) if (s[k].n) { if (p.u.still) g.uniform1f(p.u.still.at, s === sets.fixed ? 1 : 0); if (p.u.smoothN) g.uniform1f(p.u.smoothN.at, k === 'box' ? 0 : 1); g.bindVertexArray(s[k].vao); g.drawArraysInstanced(g.TRIANGLES, 0, s[k].verts, s[k].n); } };
  const from = (d) => { const e = center.map((v, i) => v + d[i] * radius * 1.6), s = 1 / (radius * 1.02); return mul([s, 0, 0, 0, 0, s, 0, 0, 0, 0, -1 / (radius * 1.55), 0, 0, 0, -1.03, 1], view(lens(e, center))); };
  function shoot(ctx, t, { cam, light = () => daylight(0), moving, finish = {} }) {
    g.bindFramebuffer(g.FRAMEBUFFER, buf.sum.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); const L0 = light(t), C0 = cam(t), V0 = lens(C0.eye, C0.at, C0.fov), every = Math.max(1, Math.ceil(samples / 8)), dt = (i) => t + ((i + 0.5) / samples - 0.5) * (shutter / fps);
    for (let i = 0; i < samples; i++) { // 每次：太阳偏一点＝影子边缘变软；天光换个方向＝角落变暗；镜头挪一点＝景深和抗锯齿；时间错一点＝运动模糊
      const r = (k) => (hash(k, 77) + i * [0.7549, 0.5698, 0.8192, 0.6711, 0.5497, 0.4302][k % 6]) % 1, C = cam(dt(i)), L = light(dt(i)), S = norm(norm(L.dir).map((v, k) => v + (r(k + 2) - 0.5) * 0.07)), up = Math.sqrt(1 - r(0)), az = r(1) * 6.2832, D = [Math.cos(az) * Math.sqrt(1 - up * up), up, Math.sin(az) * Math.sqrt(1 - up * up)];
      if (i % every === 0) fill('moving', (a) => moving?.(dt(i + (every - 1) / 2), a));
      const A = from(S), B = from(D), V = lens(C.eye, C.at, C.fov), a = r(4) * 6.2832, q = Math.sqrt(r(5)) * (C.blur || 0), E = lens(C.eye.map((v, k) => v + (V.cX[k] * Math.cos(a) + V.cY[k] * Math.sin(a)) * q), C.at, C.fov), near = 0.02 * unit, far = 12 * radius + Math.hypot(...C.eye);
      const M = mul([(E.foc * H) / W, 0, 0, 0, 0, E.foc, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0], view(E));
      g.enable(g.CULL_FACE); g.enable(g.DEPTH_TEST); g.disable(g.BLEND);
      for (const [s, m] of [[buf.sA, A], [buf.sB, B]]) { g.bindFramebuffer(g.FRAMEBUFFER, s.fb); g.clear(g.DEPTH_BUFFER_BIT); G.pass(prog.depth, s, { M: m, J: [0, 0] }, all(prog.depth)); }
      g.bindFramebuffer(g.FRAMEBUFFER, buf.one.fb); g.clear(g.DEPTH_BUFFER_BIT); g.disable(g.DEPTH_TEST); g.bindVertexArray(G.empty); G.pass(prog.back, buf.one, { top: L.top, bottom: L.bottom, cX: V0.cX, cY: V0.cY, cZ: V0.cZ, foc: V0.foc, tm: dt(i), moon, flash: L.flash || [0, 0, 0] }); g.enable(g.DEPTH_TEST);
      const uni = { clipY: -1e4, tm: dt(i), sR: buf.ref, M, J: [((r(2) - 0.5) * 2) / W, ((r(3) - 0.5) * 2) / H], A, B, sA: buf.sA, sB: buf.sB, S, D, sun: L.sun, sky: L.sky, ground: L.ground, top: L.top, bottom: L.bottom, eye: E.cP, night: L.night || 0, wear, fog: L.fog ?? fog, unit };
      const draw = () => {
        const u = prog.main.u, all2 = lamps.concat(movingLamps); g.uniform1i(u.ln.at, all2.length); if (all2.length) { g.uniform4fv(u['lp[0]'].at, all2.flatMap((x) => x.slice(0, 4))); g.uniform3fv(u['lc[0]'].at, all2.flatMap((x) => x.slice(4))); } all(prog.main)();
      };
      if (water != null) { // 先画倒影：整个场景沿水面翻过来画一遍
        g.bindFramebuffer(g.FRAMEBUFFER, buf.ref.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.frontFace(g.CW);
        G.pass(prog.main, buf.ref, { ...uni, sR: buf.one, clipY: water + 0.02, M: mul(M, [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * water, 0, 1]), eye: [E.cP[0], 2 * water - E.cP[1], E.cP[2]] }, draw); g.frontFace(g.CCW);
        g.bindFramebuffer(g.FRAMEBUFFER, buf.one.fb);
      }
      G.pass(prog.main, buf.one, uni, draw);
      g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(G.empty); G.pass(prog.add, buf.sum, { X: buf.one, k: 1 / samples });
    }
    G.finish(buf.sum, { t, ...look, ...finish, ...(L0.finish || {}) }); ctx.drawImage(G.canvas, 0, 0);
  }
  // 三维里的一点落在画面哪里，用来贴标签：const [x, y, 看得见吗] = S.where(cam, [10, 6, 0])
  const where = (C, p) => { const L = lens(C.eye, C.at, C.fov), d = p.map((v, i) => v - C.eye[i]), z = dot(d, L.cZ); return [W / 2 + ((dot(d, L.cX) * L.foc) / z) * H / 2, H / 2 - ((dot(d, L.cY) * L.foc) / z) * H / 2, z > 0]; };
  return { lamps, fixed: (fn) => fill('fixed', fn), shoot, where, G, count: () => Object.values(sets.fixed).reduce((s, x) => s + x.n, 0) };
}
