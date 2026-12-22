// 188 连续折痕折纸成形：一张纸在切割垫上连折四步变成纸飞机，一阵风灌进来，它离垫起飞。
import { keys, ease, seg } from '/kit/lib.js';
import { tracer, norm, orbit, add, sub, mul, dot, cross } from './rt.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5, Q = { passes: 28, spp: 5 };
const KEEL = 0.27;

// ── 把纸按折线切成小块。S 是纸上的坐标，F 是压平折叠后的坐标 ──
function split(f, a, b) {
  const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const out = [[[], []], [[], []]];
  const n = f.S.length, d = f.F.map(side);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, k = d[i] > 1e-7 ? 0 : d[i] < -1e-7 ? 1 : -1;
    for (const s of k < 0 ? [0, 1] : [k]) { out[s][0].push(f.S[i]); out[s][1].push(f.F[i]); }
    if (d[i] * d[j] < -1e-12) {
      const u = d[i] / (d[i] - d[j]), m = (P) => P[i].map((v, c) => v + (P[j][c] - v) * u);
      for (const s of [0, 1]) { out[s][0].push(m(f.S)); out[s][1].push(m(f.F)); }
    }
  }
  return out.filter(([S]) => S.length > 2).map(([S, F]) => ({ ...f, S, F }));
}
const mid = (P) => P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
function reflect(p, a, b) {
  const d = [b[0] - a[0], b[1] - a[1]], u = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return [2 * (a[0] + u * d[0]) - p[0], 2 * (a[1] + u * d[1]) - p[1]];
}
const NOSE = [0, 1.4];
const F1 = [[NOSE, [1, 0.4]], [NOSE, [-1, 0.4]]];
const F2 = [[NOSE, [1, 1.4 - 1 / Math.tan(Math.PI / 8)]], [NOSE, [-1, 1.4 - 1 / Math.tan(Math.PI / 8)]]];
function facets() {
  let list = [{ S: [[-1, -1.4], [1, -1.4], [1, 1.4], [-1, 1.4]], F: [[-1, -1.4], [1, -1.4], [1, 1.4], [-1, 1.4]], m1: -1, m2: -1 }];
  list = list.flatMap((f) => split(f, [0, -2], [0, 2]));
  for (const [key, lines] of [['m1', F1], ['m2', F2]]) {
    for (let s = 0; s < 2; s++) {
      const [a, b] = lines[s], sx = s ? -1 : 1;
      list = list.flatMap((f) => (mid(f.F)[0] * sx > 0 ? split(f, a, b) : [f]));
      // 在折线外侧（远离中线）的那些翻过来
      for (const f of list) {
        const c = mid(f.F); if (c[0] * sx <= 0) continue;
        const u = (c[1] - a[1]) / (b[1] - a[1]), lx = a[0] + u * (b[0] - a[0]);
        if (c[0] * sx > lx * sx + 1e-6) { f[key] = s; f.F = f.F.map((p) => reflect(p, a, b)); }
      }
    }
  }
  for (const x of [-KEEL, KEEL]) list = list.flatMap((f) => split(f, [x, -2], [x, 2]));
  for (const f of list) {
    const c = mid(f.F); f.half = c[0] > 0 ? 0 : 1; f.wing = Math.abs(c[0]) > KEEL;
    // 逆时针缠绕：正面朝上
    let A = 0; f.S.forEach((p, i) => { const q = f.S[(i + 1) % f.S.length]; A += p[0] * q[1] - q[0] * p[1]; });
    if (A < 0) { f.S.reverse(); f.F.reverse(); }
  }
  return list;
}
const FACETS = facets();
const TRIS = FACETS.flatMap((f) => f.S.slice(2).map((_, i) => ({ f, S: [f.S[0], f.S[i + 1], f.S[i + 2]] })));
// 折痕：相邻小块折叠状态不同的公共边
const CREASES = [];
{
  const key = (p) => p.map((v) => v.toFixed(3)).join(','), edges = new Map();
  for (const f of FACETS) f.S.forEach((p, i) => { const q = f.S[(i + 1) % f.S.length], k = [key(p), key(q)].sort().join('|'); if (!edges.has(k)) edges.set(k, []); edges.get(k).push({ f, p, q }); });
  for (const e of edges.values()) {
    if (e.length < 2) continue;
    const [a, b] = e.map((x) => x.f);
    const n = a.m1 !== b.m1 ? 0 : a.m2 !== b.m2 ? 1 : a.half !== b.half ? 2 : a.wing !== b.wing ? 3 : -1;
    if (n >= 0) CREASES.push({ p: e[0].p, q: e[0].q, n });
  }
}

const v2 = (p) => `vec2(${p[0].toFixed(5)},${p[1].toFixed(5)})`;
const decl = `
uniform vec3 ${TRIS.map((_, i) => `A${i},B${i},C${i}`).join(',')};
uniform vec4 uCrease; uniform vec3 uS0, uS1, uS2;
const vec2 SA[${TRIS.length}]=vec2[${TRIS.length}](${TRIS.map((t) => v2(t.S[0])).join(',')});
const vec2 SB[${TRIS.length}]=vec2[${TRIS.length}](${TRIS.map((t) => v2(t.S[1])).join(',')});
const vec2 SC[${TRIS.length}]=vec2[${TRIS.length}](${TRIS.map((t) => v2(t.S[2])).join(',')});
const vec4 CR[${CREASES.length}]=vec4[${CREASES.length}](${CREASES.map((c) => `vec4(${v2(c.p)},${v2(c.q)})`).join(',')});
const int CN[${CREASES.length}]=int[${CREASES.length}](${CREASES.map((c) => c.n).join(',')});
void cone(vec3 ro, vec3 rd, vec3 tip, vec3 ax, float h, float r, int m){
  vec3 o=ro-tip; float k=r/h, k2=1.+k*k, da=dot(rd,ax), oa=dot(o,ax);
  float A=1.-k2*da*da, B=dot(rd,o)-k2*da*oa, C=dot(o,o)-k2*oa*oa, D=B*B-A*C; if(D<0.) return;
  float t=(-B-sqrt(D))/A, y=oa+t*da; if(t<.001||t>HT||y<0.||y>h) return;
  vec3 p=o+rd*t; hit(t,normalize(p-ax*y*k2),m,vec4(y,0,0,0));
}`;

const scene = `
void scene(vec3 ro, vec3 rd){
  if(rd.y<0.){ float t=(-.09-ro.y)/rd.y; if(t<HT) hit(t,vec3(0,1,0),1,vec4(0)); }
  box(ro,rd,vec3(0,-.05,-.3),vec3(2.55,.04,2.3),2,vec4(0));
  ${TRIS.map((_, i) => `tri(ro,rd,A${i},B${i},C${i},3,${i}.);`).join('\n  ')}
  // 铅笔、钢尺、橡皮
  cyl(ro,rd,vec3(-1.62,.05,1.15),vec3(-1.5,.05,-.7),.062,4,0.);
  cone(ro,rd,vec3(-1.485,.05,-.92),normalize(vec3(-.0647,0.,.998)),.22,.062,5);
  cyl(ro,rd,vec3(-1.625,.05,1.23),vec3(-1.62,.05,1.15),.064,6,0.);
  cyl(ro,rd,vec3(-1.64,.05,1.45),vec3(-1.625,.05,1.23),.062,7,0.);
  obox(ro,rd,vec3(1.82,.006,.35),rotY(.12),vec3(.17,.014,1.45),8,0.);
  obox(ro,rd,vec3(1.35,.06,-1.55),rotY(-.6),vec3(.28,.07,.16),7,0.);
  // 裁下来的纸角，起风时先被吹动
  tri(ro,rd,uS0,uS0+vec3(.3,.012,.05),uS0+vec3(.08,.0,.26),9,0.);
  tri(ro,rd,uS1,uS1+vec3(.22,.0,-.1),uS1+vec3(.1,.016,.14),9,1.);
  tri(ro,rd,uS2,uS2+vec3(.2,.014,.12),uS2+vec3(-.06,.0,.22),9,0.);
}`;

const material = `
Mat material(vec3 p){
  int m=HM; Mat r=mat0(vec3(.5));
  if(m==1){ float k=floor(p.x*.9); float g=vn(vec2(p.x*22.+fbm(p.xz*1.7+k)*5.,p.z*1.3+k*7.)); r.alb=mix(vec3(.34,.17,.065),vec3(.62,.37,.16),g)*(.85+.3*h11(k)); if(fract(p.x*.9)<.012) r.alb*=.4; r.spec=.03; r.rough=.07; }
  else if(m==2){
    r.alb=vec3(.018,.055,.36)*(.93+.14*vn(p.xz*90.)); r.spec=.015; r.rough=.25;
    vec2 q=p.xz-vec2(0,-.3);
    if(abs(q.x)<2.35&&abs(q.y)<2.1){
      vec2 a=abs(fract(q/.25+.5)-.5)*.25, b=abs(fract(q+.5)-.5);
      if(min(a.x,a.y)<.0035) r.alb=mix(r.alb,vec3(.35,.55,.85),.45);
      if(min(b.x,b.y)<.008) r.alb=vec3(.55,.72,.95);
    }
    if(max(abs(abs(q.x)-2.38),0.)<.009&&abs(q.y)<2.13||abs(abs(q.y)-2.13)<.009&&abs(q.x)<2.38) r.alb=vec3(.7,.82,.95);
  } else if(m==3){
    int i=int(HU.w+.5);
    vec2 s=SA[i]*(1.-HU.x-HU.y)+SB[i]*HU.x+SC[i]*HU.y;
    bool top=HU.z>0.;
    r.alb=top?vec3(.86,.84,.78):vec3(.95,.27,.012);
    r.alb*=.95+.07*vn(s*130.)+.03*vn(s*31.);
    r.trans=.07; r.spec=.012; r.rough=.2;
    float cr=1.;
    for(int k=0;k<N(${CREASES.length});k++){
      vec2 a=CR[k].xy, b=CR[k].zw, ab=b-a; float u=clamp(dot(s-a,ab)/dot(ab,ab),0.,1.), d=length(s-a-ab*u);
      float on=uCrease[CN[k]];
      if(d<.012) cr=min(cr,1.-on*.34*(1.-d/.012));
    }
    float edge=min(1.-abs(s.x),1.4-abs(s.y)); if(edge<.007) cr*=.86;
    r.alb*=cr;
  }
  else if(m==4){ r.alb=vec3(.96,.62,.01); r.spec=.05; r.rough=.05; }
  else if(m==5){ r.alb=HU.x<.075?vec3(.025):vec3(.72,.48,.27); }
  else if(m==6){ r.alb=vec3(.7,.72,.74); r.metal=1.; r.rough=.1; }
  else if(m==7){ r.alb=vec3(.88,.24,.3); r.spec=.015; r.rough=.3; }
  else if(m==8){
    vec3 q=rotY(.12)*(p-vec3(1.82,.006,.35));
    r.alb=vec3(.72,.73,.74); r.metal=1.; r.rough=.16;
    float f=fract(q.z*16.), L=mod(floor(q.z*16.+.5),5.)<.5?.11:.065;
    if((f<.1||f>.9)&&q.x<-.17+L){ r.alb=vec3(.05); r.metal=0.; }
  } else if(m==9){ r.alb=HU.w<.5?vec3(.95,.27,.012):vec3(.85,.83,.77); }
  return r;
}`;

const env = `
vec3 env(vec3 d){
  vec3 c=mix(vec3(.5,.42,.34),vec3(.66,.72,.84),smoothstep(-.15,.55,d.y));
  if(d.x>.0&&d.z<.3){ vec2 w=vec2(d.z,d.y)/(d.x+.1); float in_=smoothstep(.8,.75,abs(w.x+.5))*smoothstep(.6,.55,abs(w.y-.8)); c=mix(c,vec3(2.,1.95,1.85),in_); }
  return c;
}`;

// ── 某一时刻每个顶点在哪 ──
const rad = Math.PI / 180;
const world = (p) => [p[0], 0.004, -p[1]];
function turn(p, a, u, th) {   // 绕过 a、方向 u 的轴转 th
  const r = sub(p, a), c = Math.cos(th), s = Math.sin(th);
  return add(a, add(add(mul(r, c), mul(cross(u, r), s)), mul(u, dot(u, r) * (1 - c))));
}
function fold(p, line, c, th, down) {   // c 是这一块的中心，用它决定往哪边转才是向上
  const a = world(line[0]), u = norm(sub(world(line[1]), a));
  const s = Math.sign(cross(u, sub(c, a))[1]) || 1;
  return turn(p, a, u, th * s * (down ? -1 : 1));
}
const wings = [[[KEEL, -2], [KEEL, 2]], [[-KEEL, -2], [-KEEL, 2]]], spine = [[0, -2], [0, 2]];
function place(t, f) {
  const k = (s, len, to) => keys(t, [[s, 0], [s + len, to, ease.glide]]) * rad;
  const th1 = [k(0.2, 0.42, 179), k(0.34, 0.42, 179)], th2 = [k(0.86, 0.42, 177.6), k(1.0, 0.42, 177.6)];
  const th3 = k(1.55, 0.45, 87.5), th4 = keys(t, [[2.12, 0], [2.52, 93, ease.glide], [2.7, 82, ease.glide], [3.3, 83], [3.5, 74, ease.glide], [3.8, 86, ease.glide], [4.2, 80]]) * rad;
  let V = f.S.map(world), c = world(mid(f.S));
  for (const [m, lines, th] of [[f.m1, F1, th1], [f.m2, F2, th2]]) {
    if (m < 0) continue;
    V = V.map((p) => fold(p, lines[m], c, th[m])); c = fold(c, lines[m], c, th[m]);
  }
  const flatC = [mid(f.F)[0], 0, -mid(f.F)[1]];
  if (f.wing) { V = V.map((p) => fold(p, wings[f.half], flatC, th4, true)); }
  V = V.map((p) => fold(p, spine, flatC, th3));
  // 起飞：抬头、往前冲、向上
  const z = keys(t, [[3.2, 0], [3.55, -0.22, ease.leave], [4.1, -1.7, ease.linear], [DUR, -4.9, ease.linear]]);
  const y = keys(t, [[3.2, 0], [3.55, 0.3, ease.glide], [4.1, 0.95, ease.linear], [DUR, 1.55, ease.arrive]]);
  const nose = keys(t, [[3.0, 0], [3.2, -0.04], [3.5, 0.33, ease.arrive], [4.2, 0.17, ease.glide], [DUR, 0.04]]);
  const roll = 0.13 * Math.sin((t - 3.2) * 4.5) * seg(t, 3.2, 3.6) + 0.05 * Math.sin(t * 17) * seg(t, 2.9, 3.05) * (1 - seg(t, 3.2, 3.4));
  return V.map((p) => {
    let q = turn(p, [0, 0, 0], [0, 0, 1], roll);
    q = turn(q, [0, KEEL, 0], [1, 0, 0], nose);
    return [q[0], q[1] + y, q[2] + z];
  });
}

const L = norm([0.66, 0.62, -0.42]);
function state(t) {
  const pos = new Map(FACETS.map((f) => [f, place(t, f)]));
  const u = {};
  let i = 0;
  for (const f of FACETS) { const V = pos.get(f); for (let k = 2; k < V.length; k++, i++) { u['A' + i] = V[0]; u['B' + i] = V[k - 1]; u['C' + i] = V[k]; } }
  const [h, yaw, pitch, ty, tz] = keys(t, [[0, [3.45, 0.02, 1.12, 0.0, 0.0]], [1.5, [3.25, 0.22, 0.95, 0.0, -0.05]], [2.75, [2.3, 1.0, 0.45, 0.2, -0.05]], [3.3, [2.55, 1.12, 0.37, 0.22, -0.2]], [4.2, [3.1, 1.24, 0.34, 0.65, -1.7]], [DUR, [3.0, 1.3, 0.36, 1.15, -4.0]]]);
  const c = orbit([0, ty, tz], yaw, pitch, h, 26);
  const gust = (s, v) => keys(t, [[2.85 + s, 0], [3.3 + s, 0.35, ease.leave], [DUR, 1.5, ease.linear]]) * v;
  const scrap = (base, v, s) => [base[0] - gust(s, v) * 0.25, base[1] + 0.45 * gust(s, v) * Math.abs(Math.sin(t * 6 + s * 20)), base[2] - gust(s, v) * 1.6];
  return { cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D, apert: 0.02, L, SUN: [3.0, 2.75, 2.35], sunR: 0.012, ...u,
    uCrease: [seg(t, 0.2, 0.5), seg(t, 0.86, 1.15), seg(t, 1.55, 1.85), seg(t, 2.12, 2.4)],
    uS0: scrap([1.22, 0.0, 0.95], 1.2, 0), uS1: scrap([1.3, 0.0, -0.5], 0.9, 0.08), uS2: scrap([-1.05, 0.0, 1.45], 1.4, 0.05) };
}

let R;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '折飞机', from: 0, to: DUR, what: '纸在切割垫上连折四步成纸飞机，风一来起飞', view: '主角', hero: '纸和纸飞机，占画面高八成', cam: '环绕跟随', why: '折和飞一口气看完' }],
  events: [{ t: 0.2, what: '折角' }, { t: 1.55, what: '对折' }, { t: 2.12, what: '展翼' }, { t: 3.2, what: '起飞' }],
  audio: null,
  async load() { R = tracer(W, H, { decl, scene, material, env, far: '80.', shfar: '20.', fps: FPS }); },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.68, vg: 0.32, con: 0.22 }); },
};
