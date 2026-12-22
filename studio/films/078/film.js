// 078 速度渐变：贴着球道追一颗孔雀蓝保龄球，撞瓶前速度一路降到 0.22 倍看清瓶子怎么炸开，再提到 1.6 倍，最后那只晃两下才倒。
import { seg, ease, keys, clamp, lerp, text } from '/kit/lib.js';
import { simulate, lastPin, ballPos, qrot, HOME, LAST, DT, S0, S1, BALL_R } from './sim.js';

const W = 1920, H = 1080, FPS = 24, DUR = 4.3, TAU = Math.PI * 2, COM = 0.15;
// ── 播放速度曲线 → 画面时间到动作时间（积分出来，永远往前走）──
const speed = (t) => keys(t, [[0, 1.2], [0.66, 1.2], [1.0, 0.22, ease.glide], [2.7, 0.22], [3.05, 1.6, ease.glide], [DUR, 1.6]]);
const TAB = [0.04];
for (let i = 1; i <= Math.ceil((DUR + 0.1) * 960); i++) TAB.push(TAB[i - 1] + speed((i - 0.5) / 960) / 960);
const src = (t) => { const x = clamp(t * 960, 0, TAB.length - 2), i = Math.floor(x); return lerp(TAB[i], TAB[i + 1], x - i); };

// ── 矩阵 ──
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const persp = (fov, asp) => { const f = 1 / Math.tan(fov / 2), n = 0.05, far = 60; return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + n) / (n - far), -1, 0, 0, (2 * far * n) / (n - far), 0]); };
function look(e, at) {
  const n = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = n(at.map((v, i) => v - e[i])), r = n(cr(f, [0, 1, 0])), u = cr(r, f);
  return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -d(r, e), -d(u, e), d(f, e), 1]);
}
function model(c, q, s = [1, 1, 1], mirror = 1) {
  const X = qrot(q, [s[0], 0, 0]), Y = qrot(q, [0, s[1], 0]), Z = qrot(q, [0, 0, s[2]]);
  return new Float32Array([X[0], X[1] * mirror, X[2], 0, Y[0], Y[1] * mirror, Y[2], 0, Z[0], Z[1] * mirror, Z[2], 0, c[0], c[1] * mirror, c[2], 1]);
}

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat4 VP, M; out vec3 wp, wn, op;
void main(){ vec4 w=M*vec4(p,1.); wp=w.xyz; wn=mat3(M)*n; op=p; gl_Position=VP*w; }`;
const FS = `
in vec3 wp, wn, op; uniform vec3 eye; uniform float mat, alpha, mirror, side; out vec4 o;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
// 球馆里能被亮漆反出来的东西：暗红的墙、一排暖灯
vec3 env(vec3 r){
  vec3 c=mix(vec3(.16,.02,.05),vec3(.42,.09,.13),smoothstep(-.1,.6,r.y));
  if(r.y>.05){ vec2 q=r.xz/r.y; vec2 f=fract(q*vec2(.9,.7)+.5)-.5; c+=vec3(2.4,1.9,1.3)*smoothstep(.2,.06,length(f*vec2(1.,2.2)))*smoothstep(.1,.35,r.y); }
  return c;
}
vec3 shade(vec3 base, vec3 N, float gloss, float spec){
  vec3 V=normalize(eye-wp), R=reflect(-V,N);
  vec3 L1=normalize(vec3(.35,1.,-.45)), L2=normalize(vec3(-.8,.45,-.3)), L3=normalize(vec3(.2,.5,1.));
  float d1=max(dot(N,L1),0.), d2=max(dot(N,L2),0.);
  vec3 c=base*(vec3(.30,.24,.25)+d1*vec3(1.,.92,.80)*.82+d2*vec3(.75,.55,.6)*.28+max(-N.y,0.)*vec3(.35,.18,.08));
  c+=spec*(pow(max(dot(R,L1),0.),gloss)*vec3(1.3,1.2,1.)+pow(max(dot(R,L2),0.),gloss*.6)*vec3(.6,.45,.4));
  float fr=pow(1.-max(dot(N,V),0.),3.);
  c+=env(R)*(.07+.6*fr)*spec + pow(max(dot(N,L3),0.),2.)*vec3(.5,.22,.2)*fr;
  return c;
}
void main(){
  vec3 N=normalize(wn); vec3 c; float a=alpha;
  if(mirror<0.){                                // 倒影只该出现在球道面上：沟里和尽头外面的一律不画
    if(wp.y>0.) discard;
    vec2 hit=eye.xz+(wp.xz-eye.xz)*(eye.y/(eye.y-wp.y));
    if(abs(hit.x)<1.03&&(abs(hit.x)>.53||hit.y>9.975)) discard;
  }
  if(mat<.5){                                   // 球瓶
    float h=op.y+.15; vec3 base=vec3(.97,.95,.90);
    float aa=max(fwidth(h),.0006);
    float red=smoothstep(.226-aa,.226+aa,h)*smoothstep(.248+aa,.248-aa,h)+smoothstep(.262-aa,.262+aa,h)*smoothstep(.278+aa,.278-aa,h);
    base=mix(base,vec3(.86,.05,.08),red);
    base*=1.-.12*vn(vec2(atan(op.z,op.x)*9.,h*140.))*smoothstep(.14,.04,h);
    c=shade(base,N,70.,.75);
  } else if(mat<1.5){                           // 球：孔雀蓝，带流动花纹和三个指孔
    vec3 u=normalize(op);
    float s=vn(u.xy*3.2+vn(u.yz*4.)*1.8)*.6+vn(u.zx*6.+vn(u.xy*5.)*2.)*.4;
    vec3 base=mix(vec3(.00,.16,.30),vec3(.0,.55,.62),smoothstep(.3,.68,s)); base=mix(base,vec3(.45,.95,.85),smoothstep(.72,.9,s));
    float hole=0.; vec3 H[3]=vec3[3](normalize(vec3(.55,.62,.30)),normalize(vec3(.72,.34,.02)),normalize(vec3(.50,.40,-.42)));
    for(int i=0;i<3;i++) hole=max(hole,smoothstep(.978,.983,dot(u,H[i])));
    c=shade(base,N,140.,1.); c=mix(c,vec3(.01,.02,.03),hole);
  } else if(mat<2.5){                           // 球道木板
    float bw=1.06/39., i=floor((wp.x+.53)/bw);
    float g=vn(vec2(wp.x*220.+i*7.,wp.z*3.+i*3.1))*.6+vn(vec2(wp.x*700.,wp.z*11.))*.4;
    vec3 base=mix(vec3(.70,.40,.16),vec3(.90,.61,.30),h21(vec2(i,3.)))*(.86+.28*g);
    float fx=fract((wp.x+.53)/bw), px=fwidth(wp.x)/bw; base*=1.-.3*smoothstep(px*1.5,0.,min(fx,1.-fx))*clamp(1.-px,0.,1.);
    // 瞄准箭头
    if(abs(side)<.5) for(int k=-3;k<=3;k++){ vec2 q=wp.xz-vec2(float(k)*.135,4.4-abs(float(k))*.2); if(q.y>-.16&&q.y<.16&&abs(q.x)<(.16-q.y)*.13) base=vec3(.34,.03,.07); }
    vec3 V=normalize(eye-wp); float fr=.03+.6*pow(1.-max(V.y,0.),5.);
    float lamp=0.; for(int k=0;k<6;k++){ vec2 q=(wp.xz-vec2(0.,float(k)*2.1-1.))*vec2(1.6,.8); lamp+=exp(-dot(q,q)*1.3); }
    c=base*(.55+lamp*.55)*(abs(side)<.5?1.:.45);
    c=mix(c,c*vec3(1.1,.9,.8),.3);
    a=1.-fr*.75-.08;
  } else if(mat<3.5){                           // 边沟和瓶坑侧板
    c=mix(vec3(.07,.035,.045),vec3(.2,.1,.11),smoothstep(-.06,.04,wp.y))+vec3(.25,.16,.1)*pow(max(dot(reflect(-normalize(eye-wp),N),normalize(vec3(.3,1.,-.3))),0.),12.);
    if(wp.y>.44&&wp.y<.47) c=vec3(.95,.66,.2);
  } else if(mat<4.5){                           // 瓶上方的挡板
    vec2 q=wp.xy; float band=abs(fract((q.x*1.0+q.y*1.6)*1.4)-.5);
    c=vec3(.30,.02,.07); c=mix(c,vec3(.52,.05,.11),smoothstep(.27,.25,band));
    float d=length((q-vec2(0.,.98))*vec2(1.,1.)); c=mix(c,vec3(.98,.70,.18),smoothstep(.245,.235,d)); c=mix(c,vec3(.30,.02,.07),smoothstep(.195,.185,d)); c=mix(c,vec3(.02,.44,.52),smoothstep(.15,.14,d)); c=mix(c,vec3(1.,.95,.85),smoothstep(.052,.045,length(q-vec2(-.04,1.02))));
    c+=vec3(1.6,1.05,.5)*exp(-abs(q.y-.62)*38.); c=mix(c,vec3(.85,.62,.3),smoothstep(.012,.0,abs(q.y-1.36)-.012));
  } else if(mat<5.5){                           // 瓶坑
    c=vec3(.018,.008,.014)+vec3(.12,.06,.04)*smoothstep(.1,.6,wp.y);
  } else if(mat<6.5){                           // 远墙
    c=mix(vec3(.20,.020,.055),vec3(.34,.045,.095),smoothstep(0.,2.6,wp.y));
    vec2 q=vec2(fract(wp.x*.55+.5)-.5, wp.y-1.85); c+=vec3(1.,.66,.36)*exp(-dot(q*vec2(5.,3.2),q*vec2(5.,3.2)))*1.1+vec3(.5,.2,.1)*exp(-abs(q.x)*9.)*smoothstep(1.85,.6,wp.y)*.3;
    c*=1.-.3*smoothstep(.02,0.,abs(fract(wp.x*.55)-.5)-.008);
  } else {                                      // 影子
    float r=length(op.xz); o=vec4(.02,0.,.01,alpha*smoothstep(1.,.25,r)); return;
  }
  if(mirror<0.) c*=.9;
  else if(mat<1.5&&wp.z>9.98) c*=smoothstep(-.26,.05,wp.y);   // 掉进坑里就没进黑暗
  c=c*(1.+c*.12)/(1.+c*.42);
  o=vec4(pow(c,vec3(.92)),a);
}`;

let gl, prog, U, MESH, FR, cvs;
function mesh(pos, nor, idx) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  [pos, nor].forEach((d, i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); });
  const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  return { vao, n: idx.length };
}
function lathe(pts, seg_) {                                  // pts: [高度, 半径]
  const fine = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 5; k++) {
    const u = k / 5, p = (j) => pts[clamp(i + j, 0, pts.length - 1)];
    fine.push([0, 1].map((c) => { const a = p(-1)[c], b = p(0)[c], d = p(1)[c], e = p(2)[c]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }));
  }
  fine.push(pts[pts.length - 1]);
  const pos = [], nor = [], idx = [];
  fine.forEach(([h, r], i) => {
    const a = fine[Math.max(0, i - 1)], b = fine[Math.min(fine.length - 1, i + 1)], dh = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dh, dr) || 1;
    for (let j = 0; j <= seg_; j++) { const t = (j / seg_) * TAU; pos.push(Math.cos(t) * Math.max(0, r), h - COM, Math.sin(t) * Math.max(0, r)); nor.push((Math.cos(t) * dh) / l, -dr / l, (Math.sin(t) * dh) / l); }
  });
  for (let i = 0; i < fine.length - 1; i++) for (let j = 0; j < seg_; j++) { const a = i * (seg_ + 1) + j, b = a + seg_ + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return mesh(pos, nor, idx);
}
function sphere(r, m, n) {
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const a = (i / m) * Math.PI, b = (j / n) * TAU, v = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; pos.push(v[0] * r, v[1] * r, v[2] * r); nor.push(...v); }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return mesh(pos, nor, idx);
}
const quad = (a, b, c, d, n) => mesh([...a, ...b, ...c, ...d], [...n, ...n, ...n, ...n], [0, 1, 2, 0, 2, 3]);
const I4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), MIR = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function draw1(m, M, mat, { alpha = 1, mirror = 1, side = 0 } = {}) { gl.uniformMatrix4fv(U.M, false, M); gl.uniform1f(U.mat, mat); gl.uniform1f(U.alpha, alpha); gl.uniform1f(U.mirror, mirror); gl.uniform1f(U.side, side); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }

function pins(s) {
  const x = clamp((s - S0) / (DT * 3), 0, FR.length - 1.001), i = Math.floor(x), f = x - i;
  return HOME.map(([hx, hz], k) => {
    if (k === LAST) return lastPin(s);
    if (s <= S0) return { c: [hx, COM, hz], q: [0, 0, 0, 1] };
    const a = FR[i][k], b = FR[i + 1][k], sign = a.q.reduce((m, v, j) => m + v * b.q[j], 0) < 0 ? -1 : 1, q = a.q.map((v, j) => lerp(v, b.q[j] * sign, f)), l = Math.hypot(...q);
    return { c: a.c.map((v, j) => lerp(v, b.c[j], f)), q: q.map((v) => v / l) };
  });
}
function cam(t, s) {
  const bz = ballPos(s)[2];
  const follow = { e: [0.36, 0.36, bz - 0.92], a: [0.02, 0.12, bz + 2.2] };
  const orbit = seg(t, 1.0, 2.9, ease.linear);
  const close = { e: [lerp(0.9, 0.42, orbit), lerp(0.46, 0.6, orbit), lerp(7.45, 7.5, orbit)], a: [0.0, 0.17, lerp(9.34, 9.42, orbit)] };
  const wide = { e: [0.02, 0.62, 7.7], a: [0.2, 0.16, 9.65] };
  const u = seg(t, 0.62, 1.12, ease.move), v = seg(t, 2.75, 3.4, ease.move);
  const mix3 = (p, q, k) => p.map((c, i) => lerp(c, q[i], k));
  return { e: mix3(mix3(follow.e, close.e, u), wide.e, v), a: mix3(mix3(follow.a, close.a, u), wide.a, v) };
}
function scene(t, s) {
  const c = cam(t, s), VP = mul(persp(0.66, W / H), look(c.e, c.a)), P = pins(s), bp = ballPos(s);
  const roll = bp[2] / BALL_R, bq = [Math.sin(roll / 2), 0, 0, Math.cos(roll / 2)], ballOn = bp[2] < 10.45;
  gl.viewport(0, 0, W, H); gl.useProgram(prog); gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform3fv(U.eye, c.e);
  gl.clearColor(0.09, 0.035, 0.05, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  const things = (mirror) => {
    P.forEach((p) => draw1(MESH.pin, model(p.c, p.q, [1, 1, 1], mirror), 0, { mirror }));
    if (ballOn) draw1(MESH.ball, model(bp, bq, [1, 1, 1], mirror), 1, { mirror });
    draw1(MESH.panel, mirror < 0 ? MIR : I4, 4, { mirror });
  };
  // 先画倒影，再盖一层半透明的球道
  things(-1);
  draw1(MESH.wall, MIR, 6, { mirror: -1 });
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  draw1(MESH.lane, I4, 2);
  for (const k of [-1, 1]) draw1(MESH.lane, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, k * 1.56, 0, 0, 1]), 2, { side: k });
  // 影子
  gl.depthMask(false);
  P.forEach((p) => {
    const ax = qrot(p.q, [0, 1, 0]), flat = Math.hypot(ax[0], ax[2]), yaw = Math.atan2(ax[0], ax[2]);
    const q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], air = clamp(1 - (p.c[1] - 0.06) * 1.6);
    if (p.c[2] < 9.96 && Math.abs(p.c[0]) < 0.53) draw1(MESH.disc, model([p.c[0], 0.002, p.c[2]], q, [0.085, 1, 0.085 + flat * 0.14]), 7, { alpha: 0.72 * air });
  });
  if (ballOn) draw1(MESH.disc, model([bp[0], 0.003, bp[2]], [0, 0, 0, 1], [0.14, 1, 0.14]), 7, { alpha: 0.85 });
  gl.depthMask(true); gl.disable(gl.BLEND);
  for (const m of MESH.gutters) draw1(m, I4, 3);
  draw1(MESH.pit, I4, 5); draw1(MESH.wall, I4, 6);
  things(1);
}
// 速度曲线小牌
function hud(ctx, t) {
  const x = 84, y = 800, w = 590, h = 214, px = (u) => x + 30 + (u / DUR) * (w - 60), py = (v) => y + h - 28 - (v / 1.7) * 92;
  ctx.save();
  ctx.fillStyle = 'rgba(20,4,10,0.72)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  text(ctx, '播放速度（示意）', x + 30, y + 52, { size: 36, weight: 700, fill: '#ffe2bd' });
  const v = speed(t), slow = v < 0.5;
  text(ctx, `${v.toFixed(v < 1 ? 2 : 1)}×`, x + w - 30, y + 58, { size: 50, weight: 900, fill: slow ? '#5fe8e0' : '#ffd23c', align: 'right' });
  ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,226,189,0.35)';
  const path = (to) => { ctx.beginPath(); for (let i = 0; i <= 160; i++) { const u = (i / 160) * to; i ? ctx.lineTo(px(u), py(speed(u))) : ctx.moveTo(px(u), py(speed(u))); } };
  path(DUR); ctx.stroke(); ctx.strokeStyle = slow ? '#5fe8e0' : '#ffd23c'; path(t); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px(t), py(v), 10, 0, TAU); ctx.fill();
  ctx.restore();
}
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个场景',
  shots: [{ id: 'A', from: 0, to: DUR, what: '追球、降速看瓶子炸开、提速看最后一只倒下', view: '主角、全场', hero: '孔雀蓝球和十只瓶', cam: '跟、绕、拉', why: '高潮处慢下来', carry: '一条连续的动作时间' }],
  events: [{ t: 0.66, what: '开始降速' }, { t: 1.0, what: '撞瓶' }, { t: 2.7, what: '提速' }, { t: 4.1, what: '最后一只倒下' }],
  audio: null,
  async load() {
    cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H;
    gl = cvs.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    const sh = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;\n' + FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    U = Object.fromEntries(['VP', 'M', 'eye', 'mat', 'alpha', 'mirror', 'side'].map((k) => [k, gl.getUniformLocation(prog, k)]));
    const disc = [], dn = [], di = [];
    disc.push(0, 0, 0); dn.push(0, 1, 0); for (let i = 0; i <= 40; i++) { disc.push(Math.cos((i / 40) * TAU), 0, Math.sin((i / 40) * TAU)); dn.push(0, 1, 0); if (i < 40) di.push(0, i + 1, i + 2); }
    const up = [0, 1, 0], front = [0, 0, -1];
    MESH = {
      pin: lathe([[0, 0], [0.001, 0.026], [0.02, 0.033], [0.06, 0.052], [0.11, 0.061], [0.15, 0.055], [0.2, 0.036], [0.235, 0.024], [0.26, 0.023], [0.29, 0.028], [0.32, 0.034], [0.347, 0.032], [0.367, 0.023], [0.378, 0.012], [0.382, 0]], 56),
      ball: sphere(BALL_R, 56, 80),
      lane: quad([-0.53, 0, -3], [0.53, 0, -3], [0.53, 0, 9.98], [-0.53, 0, 9.98], up),
      disc: mesh(disc, dn, di),
      gutters: [],
      panel: quad([-0.9, 0.6, 10.0], [0.9, 0.6, 10.0], [0.9, 1.42, 10.0], [-0.9, 1.42, 10.0], front),
      pit: quad([-0.78, -0.3, 10.55], [0.78, -0.3, 10.55], [0.78, 0.66, 10.55], [-0.78, 0.66, 10.55], front),
      wall: quad([-9, -0.06, 11.4], [9, -0.06, 11.4], [9, 5, 11.4], [-9, 5, 11.4], front),
    };
    for (const k of [-1, 1]) {
      MESH.gutters.push(quad([k * 0.53, -0.001, -3], [k * 0.66, -0.055, -3], [k * 0.66, -0.055, 9.98], [k * 0.53, -0.001, 9.98], up));
      MESH.gutters.push(quad([k * 0.66, -0.055, -3], [k * 1.03, -0.001, -3], [k * 1.03, -0.001, 8.7], [k * 0.66, -0.055, 8.7], up));
      MESH.gutters.push(quad([k * 0.68, -0.06, 8.7], [k * 0.68, 0.47, 9.0], [k * 0.68, 0.62, 10.55], [k * 0.68, -0.06, 10.55], [-k, 0, 0]));
      MESH.gutters.push(quad([k * 0.68, -0.06, 8.7], [k * 1.03, -0.06, 8.7], [k * 1.03, 0.47, 9.0], [k * 0.68, 0.47, 9.0], front));
    }
    FR = simulate();
  },
  shutter: (t) => (t < 1.0 || t > 2.75 ? 12 : 4),
  draw(ctx, t) {
    scene(t, src(t));
    ctx.drawImage(cvs, 0, 0);
    const v = ctx.createRadialGradient(960, 560, 500, 960, 560, 1250); v.addColorStop(0, 'rgba(20,0,8,0)'); v.addColorStop(1, 'rgba(20,0,8,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    hud(ctx, t);
  },
};
