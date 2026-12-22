// 001 滑入与滑出：一只企鹅肚皮贴冰从左边滑进来，刹停在一条鱼跟前；鱼蹦走了，它缩一下身子，加速滑出右边。
// 全部用片元着色器现画：冰面、雪、海、浮冰山、企鹅、鱼、围巾、飞雪。
import { gl, lens, NOISE } from '/kit/gl.js';
import { seg, ease, clamp, lerp, hash, keys } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.25;

// ── 动作时刻 ───────────────────────────────
const T_IN = 0.35, T_STOP = 1.7;       // 滑入：1.35 秒，越走越慢
const T_JUMP = 3.12;                   // 鱼蹦走
const T_ANT = 3.42, T_GO = 3.9;        // 预备、起步
const X0 = -2.45, XS = -0.66, BACK = 0.21, ACC = 5.4, POW = 2.4;

const xAt = (t) => {
  if (t < T_IN) return X0;
  if (t < T_STOP) { const p = (t - T_IN) / (T_STOP - T_IN); return lerp(X0, XS, 1 - (1 - p) ** 2.6); }
  if (t < T_ANT) return XS;
  if (t < T_GO) return XS - BACK * ease.glide((t - T_ANT) / (T_GO - T_ANT));
  return XS - BACK + ACC * (t - T_GO) ** POW;
};
const zAt = (x) => 0.07 * x;
const vAt = (t) => (xAt(t + 0.004) - xAt(t - 0.004)) / 0.008;
const decay = (a, f, k) => (a > 0 ? Math.exp(-a * k) * Math.sin(a * f) : 0);

// ── 三维小工具 ─────────────────────────────
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ── 企鹅的姿势 ─────────────────────────────
function pose(t) {
  const x = xAt(t), slide = clamp(Math.abs(vAt(t)) / 3.2);
  const brake = seg(t, T_STOP - 0.42, T_STOP - 0.12) * (1 - seg(t, T_STOP + 0.05, T_STOP + 0.5));
  const ant = seg(t, T_ANT, T_GO - 0.04, ease.glide) * (1 - seg(t, T_GO, T_GO + 0.16, ease.arrive));
  const go = seg(t, T_GO, T_GO + 0.2, ease.arrive);
  const knock = decay(t - T_STOP + 0.08, 13, 4.2);                 // 刹住那一下：头往下点、屁股翘起，再弹回
  const look = seg(t, 2.04, 2.34) * (1 - seg(t, 2.76, 3.0));       // 扭头看镜头
  const watch = seg(t, T_JUMP + 0.05, T_JUMP + 0.3) * (1 - seg(t, T_ANT + 0.2, T_GO));

  const deg = Math.PI / 180;
  const pitch = (80 + 9 * knock - 11 * brake - 17 * ant + 5 * go + 1.2 * slide * Math.sin(t * 31)) * deg;
  const yaw = -0.035 + 0.30 * seg(t, T_STOP - 0.3, T_STOP + 0.4) * (1 - seg(t, T_ANT, T_GO)) ;
  const roll = 0.035 * slide * Math.sin(t * 19) + 0.02 * decay(t - T_STOP, 9, 3);
  const headPitch = (70 + 16 * decay(t - T_STOP + 0.02, 12, 4) - 8 * brake - 24 * ant + 6 * go + 17 * watch + 7 * look + 1.5 * Math.sin(t * 2.3)) * deg;
  const headYaw = 0.82 * look - 0.1 * watch - 0.1 * go;
  const blink = Math.max(0, 1 - Math.abs(t - 2.5) / 0.09, 1 - Math.abs(t - 2.74) / 0.07);
  const flipSpread = (38 + 7 * slide * Math.sin(t * 23) + 46 * brake + 26 * ant - 14 * go + 10 * decay(t - 2.42, 22, 5)) * deg;
  const flipSweep = (4 - 14 * slide + 24 * brake - 82 * ant + 16 * go * (1 - seg(t, T_GO + 0.2, T_GO + 0.45))) * deg;   // 正数：翅尖往下撑进冰里
  const footKick = t > T_GO ? Math.sin((t - T_GO) * 34) : 0;
  const footPitch = (82 - 46 * brake - 10 * ant + 14 * footKick) * deg;
  const lift = 0.218 - 0.012 * brake + 0.02 * Math.max(0, knock) + 0.006 * slide * Math.abs(Math.sin(t * 27));
  const squash = 1 - 0.06 * ant;
  return { pos: [x - 0.04 * ant, lift, zAt(x)], yaw, pitch, roll, headPitch, headYaw, blink: clamp(blink), flipSpread, flipSweep, footPitch, squash };
}

function frameOf(p) {                                              // 身体三根轴在世界里的方向
  const cp = Math.cos(p.pitch), sp = Math.sin(p.pitch), cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), cr = Math.cos(p.roll), sr = Math.sin(p.roll);
  const turn = (v) => {                                            // 先滚转（绕前后轴），再前倾，再转向
    const [x, y0, z0] = v, y = y0 * cr - z0 * sr, z = y0 * sr + z0 * cr;
    const X = x * cp + y * sp, Y = -x * sp + y * cp;
    return [X * cy - z * sy, Y, X * sy + z * cy];
  };
  return { X: turn([1, 0, 0]), Y: turn([0, 1, 0]), Z: turn([0, 0, 1]), turn, o: p.pos };
}
const toWorld = (F, v) => add(F.o, F.turn(v));

function parts(p) {
  const ch = Math.cos(p.headPitch), sh = Math.sin(p.headPitch), cy = Math.cos(p.headYaw), sy = Math.sin(p.headYaw);
  const head = (v) => {                                            // 头自己的坐标 → 身体坐标：先左右看，再抬低
    const [x, y, z] = v, X = x * cy - z * sy, Z = x * sy + z * cy;
    return [X * ch - y * sh, X * sh + y * ch, Z];
  };
  const flip = (s) => {
    const a = p.flipSpread, b = p.flipSweep;
    const dir = norm([Math.sin(b), -Math.cos(a) * Math.cos(b), s * Math.sin(a) * Math.cos(b)]);
    const nor = norm(sub([1, 0, 0], mul(dir, dir[0])));
    return { dir, nor, wid: norm(cross(nor, dir)) };
  };
  return { hX: head([1, 0, 0]), hY: head([0, 1, 0]), hZ: head([0, 0, 1]), head, L: flip(1), Rr: flip(-1), fd: [Math.cos(p.footPitch), -Math.sin(p.footPitch), 0], fu: [Math.sin(p.footPitch), Math.cos(p.footPitch), 0] };
}

// ── 鱼 ────────────────────────────────────
function fishAt(t) {
  const flop = (a) => Math.max(0, Math.sin(a)) ** 2;
  if (t < T_JUMP) {
    const k = t < 1.45 ? 1 : t < 2.55 ? 0.12 : 0.55;               // 企鹅刹到跟前时吓得不敢动
    const hop = k * (flop(t * 9.2) * 0.05 + 0.004), crouch = seg(t, T_JUMP - 0.22, T_JUMP);
    return { p: [0.66, 0.062 + hop * (1 - crouch), 0.13], ang: k * 0.14 * Math.sin(t * 9.2 + 0.8) - 0.1 * crouch, curl: 0.55 * k * Math.sin(t * 9.2 + 0.4) * (1 - crouch) + 1.3 * crouch, dir: -1 };
  }
  const a = t - T_JUMP, vx = 1.55, vy = 2.25, g = 7.2, y = 0.062 + vy * a - 0.5 * g * a * a;
  const flip = seg(t, T_JUMP + 0.02, T_JUMP + 0.22);
  return { p: [0.66 + vx * a + 0.1 * a * a * 6, Math.max(0.06, y), 0.13 - 0.1 * a], ang: lerp(-0.1, -Math.atan2(vy - g * a, vx), flip) * (1 - 0) , curl: 1.0 * Math.sin(a * 30), dir: flip < 0.5 ? -1 : 1 };
}

// ── 围巾：一串小球拖在脖子后面，先整段算好 ─────
const DT = 1 / 240, NP = 9, SEG = 0.066, PRE = 0.8;
function simulateScarf() {
  const anchor = (t) => { const p = pose(t), F = frameOf(p); return toWorld(F, [-0.07, 0.66, 0.165]); };
  let a0 = anchor(-PRE);
  let P = Array.from({ length: NP }, (_, i) => [a0[0] - i * SEG, Math.max(0.03, a0[1] - i * SEG * 0.5), a0[2] + i * 0.02]), Q = P.map((v) => v.slice());
  const out = [];
  for (let n = 0; n <= Math.round((DUR + PRE) / DT); n++) {
    const t = n * DT - PRE, A = anchor(t), v = vAt(t), F = frameOf(pose(t));
    const c0 = toWorld(F, [0, 0.12, 0]), c1 = toWorld(F, [0.02, 0.66, 0]), ab = sub(c1, c0), L2 = dot(ab, ab);
    for (let i = 1; i < NP; i++) {
      const cur = P[i], vel = mul(sub(cur, Q[i]), Math.exp(-4.2 * DT));
      Q[i] = cur;
      const sp = Math.min(1, Math.abs(v) / 2.5);
      const acc = [-4.6 - 1.2 * Math.sin(t * 5.3 - i * 0.7), -4.4 + sp * 3.4 * (1 + Math.sin(t * 27 - i * 1.1)) + 1.6 * Math.sin(t * 7.1 - i * 0.9), 0.75 + 1.1 * sp * Math.sin(t * 17 - i * 0.8)];
      P[i] = add(add(cur, vel), mul(acc, DT * DT));
    }
    P[0] = A;
    for (let it = 0; it < 12; it++) {
      for (let i = 1; i < NP; i++) { const d = sub(P[i], P[i - 1]), l = len(d) || 1; const e = (l - SEG) / l; if (i === 1) P[i] = sub(P[i], mul(d, e)); else { P[i] = sub(P[i], mul(d, e * 0.6)); P[i - 1] = add(P[i - 1], mul(d, e * 0.4)); } }
      P[0] = A;
      for (let i = 1; i < NP; i++) {
        const k = clamp(dot(sub(P[i], c0), ab) / L2), c = add(c0, mul(ab, k)), d = sub(P[i], c), l = len(d), r = 0.262;
        if (l < r && i > 1) P[i] = add(c, mul(d, r / (l || 1)));
        if (P[i][1] < 0.022) { P[i][1] = 0.022; Q[i] = [lerp(Q[i][0], P[i][0], 0.08), Q[i][1], lerp(Q[i][2], P[i][2], 0.08)]; }
      }
    }
    out.push(P.map((v2) => v2.slice()));
  }
  return out;
}
let SC;
const scarfAt = (t) => { const f = clamp((t + PRE) / DT, 0, SC.length - 1), i = Math.floor(f), j = Math.min(SC.length - 1, i + 1), k = f - i; return SC[i].map((v, m) => add(v, mul(sub(SC[j][m], v), k))); };

// ── 飞雪 ──────────────────────────────────
// 每一粒：出生时刻、位置、初速、大小、亮度。飞行用公式直接算
let FLAKES;
function makeFlakes() {
  const out = [], r = (i, k) => hash(i, k, 77);
  let id = 0;
  const emit = (born, p, v, size, alpha, life, big = 0) => out.push({ born, p, v, size, alpha, life, big });
  // 滑进来时肚皮底下铲起的雪：速度越快越多
  for (let t = T_IN; t < T_STOP; t += 0.0022) {
    const v = vAt(t); if (v < 0.05) continue;
    const n = Math.ceil(v * 3.0 * hash(t * 1000, 5) + v * 0.6);
    for (let k = 0; k < n; k++) {
      id++; const x = xAt(t), side = r(id, 1) < 0.5 ? -1 : 1;
      emit(t, [x + 0.18 + 0.45 * r(id, 2), 0.012, zAt(x) + side * (0.13 + 0.07 * r(id, 3))], [v * (0.05 + 0.45 * r(id, 4)), 0.15 + 1.15 * r(id, 5) ** 2 * Math.min(1, v), side * (0.15 + 0.9 * r(id, 6))], 0.004 + 0.011 * r(id, 7) ** 3, 0.25 + 0.55 * r(id, 8), 0.35 + 0.5 * r(id, 9));
    }
  }
  // 刹车那一下：胸前往前扬起一大扇
  for (let k = 0; k < 2600; k++) {
    id++; const t = T_STOP - 0.36 + 0.34 * r(id, 1) ** 0.8, x = xAt(t), ang = (r(id, 2) - 0.5) * 2.7, sp = (0.5 + 2.5 * r(id, 3) ** 1.6) * (1.15 - 0.5 * (t - T_STOP + 0.36) / 0.34), up = 0.15 + 1.9 * r(id, 4) ** 1.5;
    const big = r(id, 9) < 0.035 ? 1 : 0;
    emit(t, [x + 0.56 + 0.1 * r(id, 5), 0.02 + 0.06 * r(id, 6), zAt(x) + Math.sin(ang) * 0.17], [Math.cos(ang) * sp * 0.82, up, Math.sin(ang) * sp * 0.9], big ? 0.018 + 0.022 * r(id, 7) : 0.0035 + 0.011 * r(id, 7) ** 2.5, big ? 0.38 : 0.22 + 0.6 * r(id, 8), 0.55 + 0.9 * r(id, 10), big);
  }
  // 起步蹬冰：往后甩
  for (let k = 0; k < 1700; k++) {
    id++; const t = T_GO + 0.34 * r(id, 1) ** 1.3, x = xAt(t), side = r(id, 2) < 0.5 ? -1 : 1;
    emit(t, [x + 0.02 + 0.12 * r(id, 3), 0.015, zAt(x) + side * (0.05 + 0.12 * r(id, 4))], [-(0.3 + 2.6 * r(id, 5) ** 1.5), 0.2 + 1.7 * r(id, 6) ** 1.6, side * (0.1 + 0.9 * r(id, 7))], 0.004 + 0.012 * r(id, 8) ** 2.5, 0.25 + 0.6 * r(id, 9), 0.45 + 0.7 * r(id, 10));
  }
  // 鱼蹦起来带起的冰渣
  for (let k = 0; k < 220; k++) {
    id++; const a = r(id, 1) * 6.283, sp = 0.2 + 0.8 * r(id, 2);
    emit(T_JUMP + 0.04 * r(id, 3), [0.66 + 0.12 * (r(id, 4) - 0.5), 0.015, 0.13], [Math.cos(a) * sp, 0.3 + 1.2 * r(id, 5), Math.sin(a) * sp * 0.6], 0.003 + 0.007 * r(id, 6) ** 2, 0.3 + 0.6 * r(id, 7), 0.3 + 0.45 * r(id, 8));
  }
  return out;
}
const DRAG = 3.1, GRAV = 3.6;
function flakeAt(f, a) {
  const k = (1 - Math.exp(-DRAG * a)) / DRAG, fall = (GRAV / DRAG) * (a - k);
  const y = f.p[1] + f.v[1] * k - fall;
  return [f.p[0] + f.v[0] * k, Math.max(0.006, y), f.p[2] + f.v[2] * k];
}

// ── 着色器 ────────────────────────────────
const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,T,depthOnly,weight,focus,ap; uniform vec2 jitter,lensXY; uniform sampler3D N; out vec4 o;
uniform vec3 pO,pX,pY,pZ,hX,hY,hZ,fdL,fnL,fwL,fdR,fnR,fwR,fD,fU; uniform float blink,squash;
uniform vec3 fishP,fishX,fishY,fishZ; uniform float curl;
uniform vec3 s0,s1,s2,s3,s4,s5,s6,s7,s8, sMin,sMax;
uniform float trailX, brakeX, brakeA, launched;
const vec3 LD=normalize(vec3(-.62,.46,.30));           // 主光：左前上方
const vec3 SD=normalize(vec3(-.34,.031,-.94));        // 看得见的那轮低太阳
const vec3 KEY=vec3(1.55,1.12,.78)*2.1;
float n3(vec3 p){ return texture(N,p).r; }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float ell(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 ba=b-a; float l2=dot(ba,ba), rr=r1-r2, a2=l2-rr*rr, il2=1./l2; vec3 pa=p-a; float y=dot(pa,ba), z=y-l2; vec3 q=pa*l2-ba*y; float x2=dot(q,q), y2=y*y*l2, z2=z*z*l2, k=sign(rr)*rr*rr*x2; if(sign(z)*a2*z2>k) return sqrt(x2+z2)*il2-r2; if(sign(y)*a2*y2<k) return sqrt(x2+y2)*il2-r1; return (sqrt(x2*a2*il2)+y*rr)*il2-r1; }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }

// ── 企鹅 ──
const vec3 NK=vec3(0.,.70,0.);
vec3 toBody(vec3 p){ vec3 d=p-pO; vec3 q=vec3(dot(d,pX),dot(d,pY),dot(d,pZ)); q.y/=squash; return q; }
vec3 toHead(vec3 q){ vec3 d=q-NK; return vec3(dot(d,hX),dot(d,hY),dot(d,hZ)); }
float flipper(vec3 q,vec3 piv,vec3 d,vec3 n,vec3 w){ vec3 v=q-piv; vec3 f=vec3(dot(v,d),dot(v,w),dot(v,n)); float u=clamp(f.x/.34,0.,1.);
  vec3 g=f-vec3(.165,.012*sin(u*3.1416),0.); return ell(g,vec3(.20,.078-.030*u,.026-.012*u)); }
vec2 penguin(vec3 p){                                              // 返回 (距离, 材料)
  vec3 q=toBody(p);
  float bd=smin(ell(q-vec3(0.,.33,0.),vec3(.252,.335,.242)), ell(q-vec3(.016,.555,0.),vec3(.188,.235,.180)), .12);
  bd=smin(bd, cone(q,vec3(0.,.58,0.),NK+hX*.03+hY*.13,.158,.112), .07);
  vec3 h=toHead(q);
  float hd=ell(h-vec3(.048,.175,0.),vec3(.150,.136,.135));
  hd=smin(hd, ell(h-vec3(.10,.135,0.),vec3(.095,.072,.090)), .05);
  bd=smin(bd,hd,.055);
  bd=smin(bd, cone(q,vec3(-.16,.13,0.),vec3(-.33,.035,0.),.085,.014), .05);
  float fl=min(flipper(q,vec3(.0,.545,.170),fdL,fnL,fwL), flipper(q,vec3(.0,.545,-.170),fdR,fnR,fwR));
  bd=smin(bd,fl,.028);
  vec2 r=vec2(bd,1.);
  float beak=cone(h,vec3(.165,.166,0.),vec3(.322,.150,0.),.046,.009);
  beak=min(beak, cone(h,vec3(.165,.132,0.),vec3(.290,.133,0.),.028,.008));
  if(beak<r.x) r=vec2(beak,2.);
  vec3 ft=vec3(q.x,q.y,abs(q.z)), fv=ft-vec3(.135,.035,.105); vec3 f=vec3(dot(fv,fD),dot(fv,fU),fv.z);
  float foot=ell(f-vec3(.045,0.,0.),vec3(.085,.028,.055));
  for(int i=-1;i<2;i++) foot=smin(foot, cone(f,vec3(.06,0.,float(i)*.02),vec3(.158-abs(float(i))*.018,-.004,float(i)*.055),.022,.013), .016);
  if(foot<r.x) r=vec2(foot,3.);
  vec3 ha=vec3(h.x,h.y,abs(h.z)); float eye=length(ha-vec3(.134,.206,.083))-.0285;
  if(eye<r.x) r=vec2(eye,4.);
  // 围脖
  vec3 nb=vec3(0.,.595,0.), ax=normalize(NK+hY*.13+hX*.03-nb), c=nb+ax*.072; vec3 v=q-c; float y=dot(v,ax); vec2 tq=vec2(length(v-ax*y)-.176, y);
  float col=length(tq*vec2(1.15,.80))-.033-.0016*sin(atan(v.z,v.x)*30.);
  if(col<r.x) r=vec2(col,5.);
  return r; }
float ribbon(vec3 p,vec3 a,vec3 b,float wa){ vec3 ba=b-a; vec3 pa=p-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); vec3 v=pa-ba*h; vec3 w=cross(ba,vec3(.12,.25,1.)); w=w/max(length(w),1e-4);
  float u=dot(v,w); float n=length(v-w*u); return length(vec2(max(abs(u)-wa,0.),n))-.0135; }
float scarf(vec3 p){ float d=ribbon(p,s0,s1,.016); d=smin(d,ribbon(p,s1,s2,.022),.02); d=smin(d,ribbon(p,s2,s3,.026),.02); d=smin(d,ribbon(p,s3,s4,.028),.02); d=smin(d,ribbon(p,s4,s5,.029),.02); d=smin(d,ribbon(p,s5,s6,.030),.02); d=smin(d,ribbon(p,s6,s7,.030),.02); d=smin(d,ribbon(p,s7,s8,.031),.02); return d; }
// ── 鱼 ──
vec3 toFish(vec3 p){ vec3 d=p-fishP; vec3 q=vec3(dot(d,fishX),dot(d,fishY),dot(d,fishZ)); q.y-=curl*(q.x-.02)*(q.x-.02)*2.6*step(q.x,.02); return q; }
float fish(vec3 p){ vec3 q=toFish(p)/1.16; float d=ell(q,vec3(.148,.056,.032));
  d=smin(d, cone(q,vec3(-.09,0.,0.),vec3(-.16,0.,0.),.03,.014), .03);
  vec3 t=q-vec3(-.19,0.,0.); float fan=ell(vec3(t.x,abs(t.y)-.025+t.x*.55,t.z),vec3(.05,.026,.007)); d=smin(d,fan,.02);
  d=smin(d, ell(q-vec3(-.01,.055,0.),vec3(.05,.022,.006)), .012);
  return d*.8*1.16; }

float bsph(vec3 ro,vec3 rd,vec3 c,float r){ vec3 oc=ro-c; float b=dot(oc,rd), h=b*b-dot(oc,oc)+r*r; return h<0.?-1.:max(-b-sqrt(h),0.); }
float bbox(vec3 ro,vec3 rd,vec3 a,vec3 b){ vec3 i=1./rd, t0=(a-ro)*i, t1=(b-ro)*i, n=min(t0,t1), f=max(t0,t1); float tn=max(max(n.x,n.y),n.z), tf=min(min(f.x,f.y),f.z); return (tf<tn||tf<0.)?-1.:max(tn,0.); }
// 所有“角色”一起走步进：返回 (t, 材料)
vec2 actors(vec3 ro,vec3 rd,float tmax){ vec2 best=vec2(1e5,0.);
  vec3 pc=pO+pY*.5; float t=bsph(ro,rd,pc,.80);
  if(t>=0.&&t<tmax){ for(int i=0;i<110;i++){ vec2 h=penguin(ro+rd*t); if(h.x<.00045*(1.+t)){ best=vec2(t,h.y); break; } t+=h.x*.85; if(t>tmax||length(ro+rd*t-pc)>.86) break; } }
  t=bsph(ro,rd,fishP,.27);
  if(t>=0.&&t<min(tmax,best.x)){ for(int i=0;i<60;i++){ float d=fish(ro+rd*t); if(d<.0004*(1.+t)){ best=vec2(t,6.); break; } t+=d; if(t>min(tmax,best.x)||length(ro+rd*t-fishP)>.3) break; } }
  t=bbox(ro,rd,sMin,sMax);
  if(t>=0.&&t<min(tmax,best.x)){ for(int i=0;i<70;i++){ vec3 p=ro+rd*t; float d=scarf(p); if(d<.0005*(1.+t)){ best=vec2(t,7.); break; } t+=d*.9; if(t>min(tmax,best.x)) break; if(any(greaterThan(p,sMax+.02))||any(lessThan(p,sMin-.02))){ if(i>2) break; } } }
  return best; }
float actorsD(vec3 p){ return min(min(penguin(p).x, fish(p)), scarf(p)); }
float softShadow(vec3 p){ float r=1.; float t=.012;
  for(int i=0;i<48;i++){ vec3 q=p+LD*t; float d=1e3, m=1e3;
    float a=length(q-(pO+pY*.5))-.78; if(a>.06) m=a; else d=penguin(q).x;
    float b=length(q-fishP)-.24; if(b>.06) m=min(m,b); else d=min(d,fish(q));
    vec3 cl=clamp(q,sMin,sMax); float c=length(q-cl); if(c>.06) m=min(m,c); else d=min(d,scarf(q));
    r=min(r,9.*d/t); if(r<.01||t>2.8) break; t+=clamp(min(d,m),.012,.2); }
  return smoothstep(0.,1.,clamp(r,0.,1.)); }

// ── 天、浮冰山 ──
vec3 sky(vec3 d,float sunK){ float y=max(d.y,0.); vec3 c=mix(vec3(1.18,.62,.40), vec3(.55,.36,.47), smoothstep(0.,.075,y)); c=mix(c, vec3(.16,.24,.48), smoothstep(.055,.22,y)); c=mix(c, vec3(.045,.085,.24), smoothstep(.2,.7,y));
  float s=max(dot(d,SD),0.); c+=vec3(1.3,.62,.26)*(pow(s,10.)*.45+pow(s,90.)*1.1); c+=vec3(14.,8.6,3.8)*smoothstep(.99972,.99987,s)*sunK;
  float cl=n3(vec3(d.x*.9/(y+.22), d.y*5.2, d.z*.9/(y+.22))*.62); float band=smoothstep(.50,.72,cl)*smoothstep(.015,.07,y)*smoothstep(.42,.12,y);
  c=mix(c, vec3(1.25,.55,.42)*(.55+.9*pow(s,4.))+vec3(.06,.05,.12), band*.75);
  return c; }
// 凸多面体：一个盒子再切几刀
vec4 berg(vec3 ro,vec3 rd,vec3 c,vec3 s,float seed){ vec3 o_=(ro-c)/s, d_=rd/s; float tn=-1e9, tf=1e9; vec3 nn=vec3(0,1,0);
  for(int i=0;i<13;i++){ vec3 n; float k; float fi=float(i);
    if(i==0){ n=vec3(0,-1,0); k=.05; } else { float a=fi*2.39996+seed*5.1; float el=fract(sin(fi*12.9+seed*31.)*43758.5); el=i<9?mix(-.05,.45,el):mix(.62,1.3,el); n=vec3(cos(a)*cos(el),sin(el),sin(a)*cos(el)); k=.62+.38*fract(sin(fi*7.3+seed*17.)*9631.7); if(i>=9) k*=.92; }
    float nd=dot(n,d_), no=dot(n,o_)-k; if(abs(nd)<1e-6){ if(no>0.) return vec4(-1.); continue; } float t=-no/nd; if(nd<0.){ if(t>tn){ tn=t; nn=n; } } else tf=min(tf,t); if(tn>tf) return vec4(-1.); }
  if(tn<0.) return vec4(-1.); return vec4(tn, normalize(nn/s)); }
vec3 bergShade(vec3 p,vec3 n,vec3 rd,float seed){ vec3 nn=normalize(n+(vec3(n3(p*.11),n3(p*.11+.37),n3(p*.11+.71))-.5)*.9);
  float stri=n3(vec3(p.x*.14,p.y*.035,p.z*.14)); float dif=max(dot(nn,normalize(vec3(-.8,.45,.2))),0.);
  vec3 al=mix(vec3(.50,.66,.82),vec3(.86,.90,.95),smoothstep(.35,.7,stri)); al*=1.-.22*smoothstep(.55,.62,n3(vec3(p.x*.02,p.y*.22,p.z*.02))); vec3 c=al*(vec3(1.7,.90,.55)*dif*1.15+vec3(.08,.17,.42)*(.75+.5*nn.y));
  c+=vec3(.02,.18,.26)*smoothstep(1.6,0.,p.y)*.8; c+=vec3(1.4,.62,.3)*pow(clamp(1.+dot(nn,rd),0.,1.),3.)*.35;
  return c; }
vec3 haze(vec3 c,vec3 rd,float t){ vec3 h=sky(normalize(vec3(rd.x,.012,rd.z)),0.); return mix(c,h*.92,(1.-exp(-t*.0038))*.9); }
const vec3 BC[7]=vec3[7](vec3(-17.,0.,-46.),vec3(-9.5,0.,-52.),vec3(15.,0.,-48.),vec3(21.5,0.,-46.),vec3(3.5,0.,-95.),vec3(-44.,0.,-120.),vec3(48.,0.,-110.));
const vec3 BS[7]=vec3[7](vec3(8.,2.9,6.),vec3(3.5,4.7,3.5),vec3(7.5,5.0,6.),vec3(7.,2.6,5.),vec3(19.,4.6,9.),vec3(30.,6.5,12.),vec3(24.,7.6,12.));
const float BK[7]=float[7](1.3,2.1,4.7,3.2,5.9,7.4,8.8);
const vec3 CC[5]=vec3[5](vec3(-1.16,.03,.30),vec3(-.93,.012,.62),vec3(1.22,.025,.14),vec3(-1.85,.07,-1.7),vec3(2.3,.09,-2.6));
const vec3 CS[5]=vec3[5](vec3(.17,.12,.13),vec3(.075,.06,.065),vec3(.15,.11,.12),vec3(.42,.25,.3),vec3(.55,.33,.4));
float lumpD(vec3 p,int j){ vec3 q=p-CC[j], S=CS[j]; float m=min(S.x,min(S.y,S.z)); vec3 a=abs(q/S);
  float d=(pow(pow(a.x,3.5)+pow(a.y,3.5)+pow(a.z,3.5),1./3.5)-1.)*m;
  vec3 w=q/S.x; return d+(n3(w*.17+float(j)*.21)-.5)*m*.95+(n3(w*.47+float(j)*.37)-.5)*m*.16; }
// 返回 (距离, 编号)
vec2 lumps(vec3 ro,vec3 rd){ vec2 best=vec2(1e5,-1.);
  for(int j=0;j<5;j++){ float t=bsph(ro,rd,CC[j],CS[j].x*1.55); if(t<0.||t>best.x) continue;
    for(int i=0;i<40;i++){ float d=lumpD(ro+rd*t,j); if(d<.0006*t){ if(t<best.x) best=vec2(t,float(j)); break; } t+=d*.6; if(length(ro+rd*t-CC[j])>CS[j].x*1.7&&i>3) break; } }
  return best; }
vec4 solids(vec3 ro,vec3 rd,out float sd){ vec4 best=vec4(-1.); float b=1e5; sd=0.;
  if(rd.y<.3) for(int i=0;i<7;i++){ vec4 h=berg(ro,rd,BC[i],BS[i],BK[i]); if(h.x>0.&&h.x<b){ b=h.x; best=h; sd=BK[i]; } }
  return best; }

float zPath(float x){ return .07*x; }
float edgeZ(float x){ return -8.5-2.6*(n3(vec3(x*.045,.3,.1))-.5)*2.-.9*(n3(vec3(x*.21,.7,.2))-.5); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5453); return mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y); }
float snowH(vec2 p){ float h=vn(p*vec2(1.6,2.6))*.62+vn(p*vec2(5.1,7.3)+7.)*.2+vn(p*vec2(19.,23.)+3.)*.045;
  float dz=abs(p.y-zPath(p.x)); float w=.245+.05*(n3(vec3(p.x*3.3,.4,.5))-.5);
  float in_=smoothstep(w+.015,w-.03,dz)*smoothstep(trailX+.04,trailX-.06,p.x+dz*dz*2.+(vn(p*17.)-.5)*.06);
  float berm=exp(-pow((dz-w-.028)/.026,2.))*smoothstep(trailX+.04,trailX-.16,p.x)*(.6+.8*n3(vec3(p.x*8.,.1,p.y*5.)));
  float bz=p.y-zPath(p.x); float bp=brakeA*exp(-pow((p.x-brakeX-.07+bz*bz*1.6+(vn(p*13.)-.5)*.07)/.045,2.)-pow(bz/.21,2.))*(1.-launched);
  return h*.045*(1.-in_*.9) - .026*in_ + .050*berm + .052*bp*(.45+vn(p*31.)*.8+vn(p*12.)*.6); }

vec3 shadeActor(vec3 p,vec3 rd,float id,vec3 n,float ao,float sh){
  vec3 alb=vec3(.5); float rough=.6, spec=.04, sss=0.; vec3 emit=vec3(0);
  vec3 q=toBody(p), h=toHead(q);
  if(id<5.5 && id>.5){
    float fz=n3(q*5.3)-.5, fz2=n3(q*11.)-.5;
    if(id<1.5){
      n=normalize(n+(vec3(n3(q*9.),n3(q*9.+.3),n3(q*9.+.6))-.5)*.16);
      vec3 black=vec3(.014,.019,.031)*(1.+fz2*.8), white=vec3(.83,.82,.80)*(1.+fz*.10);
      float ang=atan(abs(q.z),q.x+.0001);
      float lim=mix(1.92,1.55,smoothstep(.26,.50,q.y)); lim=mix(lim,.72,smoothstep(.54,.66,q.y)); lim=mix(lim,0.,smoothstep(.66,.74,q.y));
      float w=smoothstep(lim+.05,lim-.05,ang+fz*.09)*smoothstep(.055,.085,q.y+fz*.02);
      // 翅膀：背面黑，下面白边
      float fl=min(flipper(q,vec3(0.,.545,.170),fdL,fnL,fwL), flipper(q,vec3(0.,.545,-.170),fdR,fnR,fwR));
      if(fl<.004){ vec3 nl=vec3(dot(n,pX),dot(n,pY),dot(n,pZ)); w=smoothstep(.55,.8,nl.x)*.9; }
      // 头上的白眉斑（巴布亚企鹅）
      vec3 ha=vec3(h.x,h.y,abs(h.z));
      float patch_=smoothstep(.062,.050,length((ha-vec3(.108,.268,.096))*vec3(1.,1.3,.8))+fz2*.012);
      float crown=smoothstep(.028,.016,abs(h.x-.072+(h.y-.29)*.25)+fz2*.012)*smoothstep(.270,.292,h.y);
      float headZone=smoothstep(.035,.075,h.y);
      w*=1.-headZone*step(length(h-vec3(.05,.175,0.)),.19);
      w=max(w,max(patch_,crown)*headZone);
      float ring=smoothstep(.050,.040,length(ha-vec3(.128,.206,.084))); w=max(w,ring);
      alb=mix(black,white,w); rough=mix(.42,.8,w); spec=mix(.026,.02,w); sss=w*.6;
    } else if(id<2.5){
      alb=mix(vec3(.93,.20,.018),vec3(1.,.42,.04),smoothstep(.19,.14,h.y));
      alb=mix(alb,vec3(.016,.016,.024),max(smoothstep(.166,.188,h.y), smoothstep(.29,.315,h.x))); rough=.3; spec=.06; sss=.35;
    } else if(id<3.5){ alb=vec3(.93,.36,.07)*(1.+.3*(n3(q*14.)-.5)); rough=.42; spec=.04; sss=.4;
    } else if(id<4.5){
      vec3 ha=vec3(h.x,h.y,abs(h.z)); vec3 v=ha-vec3(.134,.206,.083);
      alb=vec3(.012,.007,.006); rough=.04; spec=.06;
      float lid=smoothstep(-.003,.003, v.y-(.030-.062*blink));
      alb=mix(alb,vec3(.018,.022,.034),lid); if(lid>.5) rough=.6;
      vec3 vn=normalize(v); float gl1=smoothstep(.945,.975,dot(vn,normalize(vec3(.62,.50,.55)))); float gl2=smoothstep(.975,.99,dot(vn,normalize(vec3(.45,-.35,.8))));
      emit=vec3(2.4)*(gl1+gl2*.3)*(1.-lid);
    } else { float a=atan(q.z,q.x); float st=smoothstep(.2,.3,abs(fract(q.y*31.+a*.35)-.5)); alb=vec3(.62,.012,.016)*(.8+.3*st+.5*(n3(q*40.)-.5)); rough=.85; spec=.015; sss=.25; }
  } else if(id<6.5){
    vec3 f=toFish(p)/1.16;
    float back=smoothstep(.000,.038,f.y+.004*sin(f.x*90.));
    alb=mix(vec3(.55,.62,.70),vec3(.035,.10,.22),back); rough=.18; spec=.32;
    alb*=1.+.07*sin(f.x*230.+f.y*120.)*sin(f.y*230.);
    float eye=length(vec2(f.x-.095,f.y-.012)); if(eye<.02){ alb=eye<.011?vec3(.005):vec3(.95,.72,.15); rough=.05; spec=.08; }
    if(eye<.004&&f.z>0.) emit=vec3(1.5);
    alb=mix(alb,vec3(.5,.32,.12),smoothstep(-.13,-.18,f.x));
  } else { vec3 a=p-s0; float along=length(a); float st=step(.5,fract(along*9.5)); float tip=smoothstep(.07,.03,length(p-s8));
    alb=mix(vec3(.66,.012,.015),vec3(.78,.66,.52),tip*st)*(.85+.4*(n3(p*23.)-.5)); rough=.85; spec=.015; sss=.3; }
  float dif=max(dot(n,LD),0.);
  float wrap=max((dot(n,LD)+.45)/1.45,0.);
  vec3 c=alb*KEY*mix(dif,wrap,sss)*mix(.0+sh,1.,0.)*1.0;
  c+=alb*vec3(.20,.31,.62)*(.55+.45*n.y)*ao*1.15;                     // 天光
  c+=alb*vec3(.55,.52,.62)*max(.35-n.y*.65,0.)*ao;                    // 雪地反上来的光
  c+=alb*vec3(1.1,.66,.48)*max(dot(n,normalize(vec3(.35,.15,.92))),0.)*.34*ao;  // 正面补一点暖光
  c+=alb*vec3(1.,.35,.18)*sss*pow(1.-max(dot(n,-rd),0.),2.)*.5;
  float fr=pow(1.-max(dot(n,-rd),0.),3.);
  float rim=max(dot(n,normalize(vec3(SD.x*.9,.55,SD.z))),0.);
  c+=vec3(2.6,1.25,.55)*rim*fr*ao*1.25*(id>3.5&&id<4.5?0.:1.);          // 逆光勾边
  c+=vec3(.30,.46,.85)*fr*ao*.34;
  vec3 hv=normalize(LD-rd); float pw=mix(400.,8.,rough);
  c+=KEY*spec*pow(max(dot(n,hv),0.),pw)*(pw+8.)/24.*sh*(dif>0.?1.:0.);
  if(id>3.5&&id<4.5||id>5.5&&id<6.5){ vec3 rf=reflect(rd,n); rf.y=abs(rf.y); c+=sky(rf,0.)*(.04+.55*fr)*(id<4.5?.35:1.); }
  return c+emit; }

vec3 sea(vec3 p,vec3 rd,float ez,out vec3 r,out float fr){
  vec2 w=p.xz; float a=n3(vec3(w.x*.11,T*.05,w.y*.22))-.5, b=n3(vec3(w.x*.47+T*.03,.3,w.y*.83))-.5, c2=n3(vec3(w.x*1.7,.5+T*.09,w.y*2.3))-.5;
  vec3 n=normalize(vec3(a*.10+b*.09+c2*.05, 1., b*.13+a*.09+c2*.08));
  r=reflect(rd,n); r.y=abs(r.y)+.004; fr=clamp((.03+.97*pow(1.-max(dot(-rd,n),0.),4.))*1.15,0.,1.);
  return vec3(.006,.032,.070); }

// 冰面和雪地：返回雪色、冰底色、冰占多少、反光强度和反射方向
void ground(vec3 p,vec3 rd,float t,float sh,float near_,out vec3 snow,out vec3 ice_c,out float ice,out float refl,out vec3 r){
  float e=.006+t*.0012;
  float h0=snowH(p.xz), hx=snowH(p.xz+vec2(e,0)), hz=snowH(p.xz+vec2(0,e));
  vec3 n=normalize(vec3(-(hx-h0)/e, 1., -(hz-h0)/e));
  float zz=p.z-zPath(p.x), dz=abs(zz); float w=.245+.05*(n3(vec3(p.x*3.3,.4,.5))-.5);
  float endx=p.x+dz*dz*2.+(vn(p.xz*17.)-.5)*.06; float trail=smoothstep(w+.012,w-.022,dz)*smoothstep(trailX+.04,trailX-.06,endx);
  float patch_=smoothstep(.565,.625,n3(vec3(p.x*.34+.13,.8,p.z*.55+.41))+.09*(n3(vec3(p.x*2.3,.2,p.z*2.6))-.5));
  patch_*=smoothstep(.45,.95,dz);
  ice=max(trail,patch_);
  float bp=brakeA*exp(-pow((p.x-brakeX-.07+zz*zz*1.6)/.055,2.)-pow(zz/.21,2.))*(1.-launched);
  ice*=1.-clamp(bp*1.6,0.,1.);
  float ao=mix(.30,1.,clamp(near_/.17,0.,1.));
  for(int j=0;j<5;j++){ vec2 d=(p.xz-CC[j].xz)/CS[j].xz; ao*=1.-.55*exp(-dot(d,d)*1.1); }
  // 雪
  vec3 snowAl=vec3(.82,.85,.92)*(.93+.14*n3(vec3(p.x*6.,.5,p.z*6.)));
  float dif=max(dot(n,LD),0.);
  snow=snowAl*(KEY*dif*.50*(.15+.85*sh)+vec3(.13,.24,.54)*.95*ao+vec3(.32,.18,.18)*.25);
  float berm=exp(-pow((dz-w-.030)/.032,2.))*smoothstep(trailX+.04,trailX-.16,p.x);
  snow*=1.+.28*berm;
  { vec3 g=vec3(p.x*140.,0.,p.z*140.); vec3 id_=floor(g); float rn=fract(sin(dot(id_,vec3(12.99,78.2,37.7)))*43758.5); float tw=fract(rn*91.7+dot(rd,vec3(31.,17.,23.)));
    snow+=vec3(2.4,2.,1.7)*step(.985,rn)*smoothstep(.75,1.,tw)*sh*smoothstep(6.,2.,t)*smoothstep(.45,.1,length(fract(g.xz)-.5)); }
  float fr=.02+.98*pow(1.-max(dot(-rd,n),0.),5.);
  snow+=vec3(1.2,.6,.4)*pow(1.-max(dot(-rd,vec3(0,1,0)),0.),6.)*.16*pow(max(dot(normalize(rd.xz),normalize(SD.xz)),0.),3.);
  // 冰：深蓝，有裂纹，能照出东西
  vec2 ip=p.xz; float deep=n3(vec3(ip.x*.8,.35,ip.y*1.1));
  vec3 base=mix(vec3(.008,.060,.130),vec3(.040,.180,.30),smoothstep(.3,.75,deep));
  float c1=texture(N,vec3(ip*.47+.21,.15)+vec3(n3(vec3(ip*2.,.3))*.05)).g; float crack=smoothstep(.030,.0,abs(c1-.47))*.55;
  float c3=texture(N,vec3(ip*1.3+.71,.55)).g; crack+=smoothstep(.016,.0,abs(c3-.5))*.2;
  base=mix(base,vec3(.34,.56,.70),crack*(1.-trail*.65));
  // 滑过的地方：两道脚趾划痕、顺着走的细丝
  float scr=trail*(smoothstep(.018,.0,abs(dz-.12+.012*(vn(p.xz*9.)-.5)))*(.35+.65*vn(vec2(p.x*7.,zz*20.)))*.8+smoothstep(.60,.82,n3(vec3(p.x*.35,.2,p.z*30.)))*.45);
  base=mix(base,vec3(.62,.80,.95),scr*.75);
  ice_c=base*(KEY*max(LD.y,0.)*.55*(.25+.75*sh)+vec3(.30,.45,.8)*.8)*(.6+.4*ao);
  vec3 nr=normalize(mix(vec3(0,1,0),n,.10)+vec3((n3(vec3(ip*4.,.1))-.5)*.035,0.,(n3(vec3(ip*4.,.6))-.5)*.035));
  refl=ice*clamp(.07+fr*1.5,0.,.72)*(1.-.35*trail);
  r=reflect(rd,nr); r.y=abs(r.y); }

void main(){
  vec2 u=((gl_FragCoord.xy+jitter)*2.-R)/R.y;
  vec3 ro=cP, rd=normalize(cX*u.x+cY*u.y+cZ*foc);
  if(depthOnly<.5){ vec3 F=ro+rd*(focus/dot(rd,cZ)); ro+=cX*lensXY.x*ap+cY*lensXY.y*ap; rd=normalize(F-ro); }
  vec3 c=vec3(0), snow=vec3(0), ice_c=vec3(0); float ice=0., refl=0., gt=0., seaFr=0.; int kind=0; // 1 地面要等反射 2 海面要等倒影
  for(int bounce=0;bounce<2;bounce++){
    bool first=bounce==0;
    float tg=rd.y<0.?-ro.y/rd.y:1e5; if(tg>130.||!first) tg=1e5;
    vec2 lp=first?lumps(ro,rd):vec2(1e5,-1.); bool front=lp.x<tg;
    float sd=0.; vec4 hs=vec4(-1.); if(!front&&tg>1e4) hs=solids(ro,rd,sd);
    float ts=front?lp.x:hs.x>0.?hs.x:1e5;
    bool actorsOn=first||kind==1;
    vec2 a=actorsOn?actors(ro,rd,first?min(tg,ts):6.):vec2(1e5,0.);
    if(depthOnly>.5){ o=vec4(min(min(a.y>.5?a.x:1e4,front?ts:1e4),min(tg,1e4)),0,0,1); return; }
    bool isA=a.y>.5, isC=!isA&&front, isG=!isA&&!isC&&tg<1e5;
    vec3 p=ro+rd*(isA?a.x:isC?ts:isG?tg:0.), n=vec3(0,1,0); float ao=1., near_=1., sh=1.; bool isSea=isG&&p.z<edgeZ(p.x);
    // 一处调用算完：法线（4 次）、遮蔽（4 次）、脚下离角色多远（1 次）
    if(isA||(isG&&!isSea)){ vec3 ns=vec3(0); float occ=1., sc=1.;
      int i0=isA?0:8, i1=isA?8:9;
      for(int i=i0;i<i1;i++){ vec3 off=vec3(0); float d=0.;
        if(i<4){ off=vec3((i==0||i==3)?1.:-1., (i==2||i==3)?1.:-1., (i==1||i==3)?1.:-1.); off*=.0012; }
        else if(i<8){ float k=float(i-3); d=.022*k*k*.55+.008; off=n*d; }
        else off=vec3(0,.02,0);
        vec3 pp=p+off; float m=actorsD(pp);
        if(i<4){ ns+=sign(off)*m; if(i==3) n=normalize(ns); }
        else if(i<8){ occ-=max(d-min(m,pp.y+.004),0.)/d*.2*sc; sc*=.82; }
        else near_=m; }
      ao=clamp(occ,.15,1.); }
    if(isC){ int j=int(lp.y+.5); vec2 k=vec2(1,-1)*.004; n=normalize(k.xyy*lumpD(p+k.xyy,j)+k.yyx*lumpD(p+k.yyx,j)+k.yxy*lumpD(p+k.yxy,j)+k.xxx*lumpD(p+k.xxx,j)); n=normalize(n+(vec3(n3(p*9.),n3(p*9.+.3),n3(p*9.+.6))-.5)*.35); }
    if(isA||isC||(isG&&!isSea)) sh=softShadow(p+(isG?vec3(0,.006,0):n*.005));
    vec3 col=vec3(0);
    if(isA) col=shadeActor(p,rd,a.y,n,ao,sh);
    else if(isC){ float dif=max(dot(n,LD),0.); float fr=pow(1.-max(dot(n,-rd),0.),3.);
      float cap_=smoothstep(.02,.55,n.y+.5*(n3(p*5.)-.5));
      vec3 al=mix(vec3(.46,.68,.82),vec3(.86,.89,.95),cap_);
      col=al*(KEY*dif*.45*(.3+.7*sh)+vec3(.19,.29,.55)*.95)+vec3(.04,.22,.30)*.18*smoothstep(.10,0.,p.y);
      col+=vec3(2.2,1.15,.55)*fr*max(dot(n,normalize(vec3(SD.x,.5,SD.z))),0.)*.9;
      col+=sky(reflect(rd,n),0.)*(.02+.2*fr)*(1.-cap_*.7); vec3 hv=normalize(LD-rd); col+=KEY*pow(max(dot(n,hv),0.),90.)*.35*sh*(1.-cap_); }
    else if(isSea){ vec3 r; float fr; col=sea(p,rd,edgeZ(p.x),r,fr); c=col; seaFr=fr; gt=tg; kind=2; ro=p; rd=r; continue; }
    else if(isG){ vec3 r; ground(p,rd,tg,sh,near_,snow,ice_c,ice,refl,r); gt=tg; if(ice>.002){ kind=1; ro=p+vec3(0,.002,0); rd=r; continue; } col=haze(snow,rd,max(tg-5.,0.)*.35); }
    else { float sunK=first?1.:kind==2?.5:.35; col=sky(rd,sunK); if(ts<1e5){ vec3 q=ro+rd*ts; col=haze(bergShade(q,hs.yzw,rd,sd),rd,ts); } }
    // 收尾
    if(first) c=col;
    else if(kind==1) c=haze(mix(snow,mix(ice_c,col,refl),ice),rd,max(gt-5.,0.)*.35);
    else { float ez=edgeZ(ro.x); vec3 s=mix(c,col*.92,seaFr);
      float foam=smoothstep(.5,0.,ez-ro.z)*smoothstep(.45,.7,n3(vec3(ro.x*2.,.2,ro.z*2.)));
      c=haze(mix(s,vec3(.55,.60,.75),foam*.7),rd,gt*.8); }
    break; }
  o=vec4(min(c,vec3(30.))*weight,weight); }`;

// 雪粒：每颗画成一条顺着速度方向的短椭圆
const PVERT = `#version 300 es
precision highp float; layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; // a: 现在位置+大小  b: 稍早位置+透明度  c: 颜色类别
uniform vec3 cP,cX,cY,cZ; uniform float foc; uniform vec2 R; out vec2 uv; out float al; out float len_; out float dist; out float kind;
void main(){ vec3 q=a.xyz-cP, q0=b.xyz-cP; float z=dot(q,cZ), z0=dot(q0,cZ); if(z<.3||z0<.3){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec2 s=vec2(dot(q,cX),dot(q,cY))*foc/z*R.y*.5, s0=vec2(dot(q0,cX),dot(q0,cY))*foc/z0*R.y*.5; vec2 d=s-s0; float l=length(d); vec2 dir=l>.01?d/l:vec2(1,0), nor=vec2(-dir.y,dir.x);
  float blur=abs(z-2.82)*3.2; float r=a.w*foc/z*R.y*.5+1.1+blur*.6;
  vec2 k=vec2((gl_VertexID&1)*2-1,(gl_VertexID&2)-1); vec2 pos=(s+s0)*.5+dir*k.x*(l*.5+r)+nor*k.y*r;
  uv=vec2(k.x*(l*.5+r),k.y*r)/r; len_=l*.5/r; al=b.w*min(1.,1.6*r/(r+l*.5))*clamp((a.w*foc/z*R.y*.5+1.)/(r*.8),.25,1.); dist=length(q); kind=c.x;
  gl_Position=vec4(pos/(R*.5),0.,1.); }`;
const PFRAG = `in vec2 uv; in float al; in float len_; in float dist; in float kind; uniform sampler2D D; uniform vec2 R; uniform vec3 tint; out vec4 o;
void main(){ float x=max(abs(uv.x)-len_,0.); float r=length(vec2(x,uv.y)); if(r>1.) discard; float depth=texture(D,gl_FragCoord.xy/R).r; if(dist>depth+.03) discard;
  float a=al*smoothstep(1.,.35,r); vec3 c=mix(vec3(.62,.72,1.02),vec3(1.9,1.38,.98),kind); o=vec4(c*a,a); }`;

let G, P, buf, depth, N3, vao, vbo;
const CAM = (t) => {
  const k = ease.glide(clamp(t / DUR)), shake = decay(t - T_STOP + 0.16, 62, 9) * 0.006;
  return lens([0.18 - 0.06 * k, 0.95 + shake, 2.84 - 0.08 * k], [0.02 + 0.02 * k, 0.505 + shake, 0], 26.4 - 1.0 * k);
};
const R2 = (i) => [((0.5 + i * 0.7548776662) % 1) - 0.5, ((0.5 + i * 0.5698402909) % 1) - 0.5];

function actorVars(t) {
  const p = pose(t), F = frameOf(p), q = parts(p), f = fishAt(t);
  const ca = Math.cos(f.ang), sa = Math.sin(f.ang);
  const fx = [f.dir * ca, -sa * 1, 0.05 * f.dir], X = norm(fx), Y = norm(sub([0, 1, 0.18], mul(X, dot([0, 1, 0.18], X)))), Z = norm(cross(X, Y));
  const sc = scarfAt(t);
  const mn = [0, 1, 2].map((k) => Math.min(...sc.map((v) => v[k])) - 0.06), mx = [0, 1, 2].map((k) => Math.max(...sc.map((v) => v[k])) + 0.06);
  const brakeA = seg(t, T_STOP - 0.3, T_STOP - 0.02);
  const xx = xAt(t);
  return {
    pO: p.pos, pX: F.X, pY: F.Y, pZ: F.Z, hX: q.hX, hY: q.hY, hZ: q.hZ, fdL: q.L.dir, fnL: q.L.nor, fwL: q.L.wid, fdR: q.Rr.dir, fnR: q.Rr.nor, fwR: q.Rr.wid, fD: q.fd, fU: q.fu,
    blink: p.blink, squash: p.squash, fishP: f.p, fishX: X, fishY: Y, fishZ: Z, curl: f.curl,
    s0: sc[0], s1: sc[1], s2: sc[2], s3: sc[3], s4: sc[4], s5: sc[5], s6: sc[6], s7: sc[7], s8: sc[8], sMin: mn, sMax: mx,
    trailX: Math.max(t < T_ANT ? xx : XS, xx) + 0.56, brakeX: XS + 0.63, brakeA, launched: seg(t, T_GO, T_GO + 0.25),
  };
}

function drawFlakes(t, cam) {
  const g = G.g, data = [], sh = 0.5 / FPS;
  const push = (p, size, q, a, kind) => data.push(p[0], p[1], p[2], size, q[0], q[1], q[2], a, kind, 0, 0, 0);
  for (const f of FLAKES) {
    const a = t - f.born; if (a <= 0 || a > f.life + 0.6) continue;
    const p = flakeAt(f, a), q = flakeAt(f, Math.max(0, a - sh * 0.9));
    const fade = a < f.life ? 1 : 1 - (a - f.life) / 0.6, land = p[1] < 0.008 ? 0.6 : 1;
    // 扬得高的雪逆着光，发金；贴地的偏蓝
    push(p, f.size, q, f.alpha * fade * land * Math.min(1, a * 30), clamp(0.3 + p[1] * 3.2 - (f.big ? 0.15 : 0)));
  }
  // 空气里慢慢飘的细雪
  for (let i = 0; i < 260; i++) {
    const h = (k) => hash(i, k, 9);
    const z = -1.6 + 3.4 * h(3) , x = ((h(1) * 4.4 + t * (0.1 + 0.1 * h(4)) + 0.05 * Math.sin(t * 2 + i)) % 4.4) - 2.2, y = ((h(2) * 1.6 - t * (0.05 + 0.08 * h(5))) % 1.6 + 1.6) % 1.6;
    push([x, y, z], 0.0028 + 0.004 * h(6) ** 3, [x - 0.002, y + 0.001, z], 0.18 + 0.4 * h(7), h(8) * 0.7);
  }
  const arr = new Float32Array(data);
  g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vbo); g.bufferData(g.ARRAY_BUFFER, arr, g.DYNAMIC_DRAW);
  G.pass(P.flake, buf, { ...cam, D: depth, tint: [1, 1, 1] }, () => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, arr.length / 12); g.disable(g.BLEND); });
  g.bindVertexArray(G.empty);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个机位的三维小戏',
  shots: [{ id: '冰面', from: 0, to: DUR, what: '企鹅肚皮滑进来刹停在鱼跟前；鱼蹦走，企鹅缩身蓄力加速滑出', hero: '企鹅，占画面宽一半', cam: '固定机位，极慢推近', why: '镜头不动，进出的快慢才看得清' }],
  events: [{ t: T_IN, what: '企鹅从左边滑入' }, { t: T_STOP, what: '刹停，雪扇扬起' }, { t: 2.5, what: '扭头眨眼' }, { t: T_JUMP, what: '鱼蹦走' }, { t: T_GO, what: '起步加速滑出' }],
  async load() {
    G = gl(W, H); const g = G.g;
    P = { scene: G.program(SCENE), flake: G.program(PFRAG, PVERT) };
    N3 = G.noise3(NOISE, 128); buf = G.target(); depth = G.target();
    vao = g.createVertexArray(); vbo = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vbo);
    for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(i, 1); }
    g.bindVertexArray(G.empty);
    SC = simulateScarf(); FLAKES = makeFlakes();
  },
  draw(ctx, t) {
    const g = G.g, fast = Math.abs(vAt(t)) > 0.25 || (t > T_JUMP && t < T_JUMP + 0.4), SAMPLES = fast ? 28 : 20;
    g.bindVertexArray(G.empty);
    g.bindFramebuffer(g.FRAMEBUFFER, buf.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (let s = 0; s < SAMPLES; s++) {
      // 快门开半帧：每个子样本取不同时刻、不同像素内位置、不同镜头位置
      const ts = t + ((s + 0.5) / SAMPLES - 0.5) * (0.5 / FPS), cam = CAM(ts);
      const a = s * 2.39996, r = Math.sqrt((((s * 7) % SAMPLES) + 0.5) / SAMPLES);
      G.pass(P.scene, buf, { ...cam, ...actorVars(ts), T: ts, depthOnly: 0, weight: 1 / SAMPLES, focus: 2.82, ap: 0.011, jitter: R2(s), lensXY: [r * Math.cos(a), r * Math.sin(a)], N: N3 },
        (gg) => { gg.enable(gg.BLEND); gg.blendFunc(gg.ONE, gg.ONE); gg.drawArrays(gg.TRIANGLES, 0, 3); gg.disable(gg.BLEND); });
      g.flush();
    }
    const cam = CAM(t);
    G.pass(P.scene, depth, { ...cam, ...actorVars(t), T: t, depthOnly: 1, weight: 1, focus: 2.82, ap: 0, jitter: [0, 0], lensXY: [0, 0], N: N3 });
    drawFlakes(t, cam);
    G.finish(buf, { t, exposure: 0.92, bloom: 0.16, cut: 1.25, vignette: 0.34, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
