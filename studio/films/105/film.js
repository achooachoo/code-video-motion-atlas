// 105 粒子聚形与散开：阴天窗边的图画纸上撒着黑铁屑。红马蹄磁铁一落下，铁屑先顺着磁力线转身，
// 再一层层聚成一条鼓着帆的船，轮廓先到、帆面后到；磁铁一抽走，铁屑从右到左跟着它散开。
import { clamp, lerp, keys, ease, hash, seg, layer } from '/kit/lib.js';
import { engine, scene, lens, projector, V, hex } from '/film/eng.js';

const W = 1920, H = 1080, FPS = 24, N = 126;
const TAP = 13, GO = 23, OUT = 77; // 磁铁落纸、开始聚、抽走

const CAM = lens([0, 4.0, 1.3], [0, 0, 0.02], 24.8);
const PR = projector(CAM, W, H);
// 屏幕点 → 纸面上的世界坐标
function onPaper(sx, sy) {
  const u = (sx - W / 2) / (H / 2), v = (H / 2 - sy) / (H / 2);
  const d = V.norm([0, 1, 2].map((i) => CAM.cX[i] * u + CAM.cY[i] * v + CAM.cZ[i] * CAM.foc));
  const k = -CAM.cP[1] / d[1];
  return [CAM.cP[0] + d[0] * k, CAM.cP[2] + d[2] * k];
}

// ---------- 帆船的轮廓（屏幕像素） ----------
const bez = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map((k) => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]); });
const SHAPES = [
  // 主帆：右边鼓出去
  { pts: [...bez([900, 150], [1150, 230], [1370, 470], [1350, 690]), ...bez([1350, 690], [1200, 655], [1040, 655], [900, 705])], flow: (x, y) => Math.atan2(1, 0.15 + (x - 900) / 520 + (y - 420) / 900) , n: 'main' },
  // 前帆
  { pts: [...bez([848, 215], [780, 350], [660, 560], [480, 690]), ...bez([480, 690], [610, 660], [740, 660], [848, 705])], flow: (x, y) => Math.atan2(1, -0.35 - (848 - x) / 500), n: 'jib' },
  // 船身
  { pts: [[400, 775], ...bez([400, 775], [760, 800], [1110, 800], [1500, 745]), ...bez([1500, 745], [1420, 850], [1350, 905], [1240, 915]), ...bez([1240, 915], [960, 930], [700, 925], [560, 905]), ...bez([560, 905], [480, 870], [430, 830], [400, 775])], flow: (x) => (x - 960) / -5200, n: 'hull' },
  // 旗
  { pts: [[889, 62], ...bez([889, 62], [950, 55], [1000, 105], [1075, 92]), ...bez([1075, 92], [1010, 120], [950, 145], [889, 132])], flow: () => 0.1, n: 'flag' },
];
const LINES = [
  { pts: [[874, 55], [874, 772]], w: 17, n: 'mast' },
  { pts: bez([430, 968], [520, 935], [600, 1000], [690, 968]), w: 9, n: 'wave' },
  { pts: bez([760, 985], [850, 950], [930, 1016], [1020, 985]), w: 9, n: 'wave' },
  { pts: bez([1090, 968], [1180, 935], [1260, 1000], [1350, 968]), w: 9, n: 'wave' },
  { pts: bez([1400, 935], [1450, 915], [1500, 955], [1550, 938]), w: 7, n: 'wave' },
];
const DY = 26;
for (const s of [...SHAPES, ...LINES]) s.pts = s.pts.map(([x, y]) => [x, y + DY]);
const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const edgeDist = (p, poly) => { let m = 1e9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1; const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l, 0, 1); m = Math.min(m, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t)); } return m; };
function walk(poly, step, closed) { // 沿折线每隔 step 取一点，带切线角
  const out = []; let acc = 0; const n = closed ? poly.length : poly.length - 1;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue;
    while (acc < l) { const t = acc / l; out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])]); acc += step; }
    acc -= l;
  }
  return out;
}

const TARGETS = [];
for (const s of SHAPES) {
  for (const [x, y, a] of walk(s.pts, 5.2, true)) TARGETS.push({ x, y, a, edge: true, part: s.n });
  const xs = s.pts.map((p) => p[0]), ys = s.pts.map((p) => p[1]);
  let k = 0;
  for (let y = Math.min(...ys); y < Math.max(...ys); y += 9.6) for (let x = Math.min(...xs) + (k++ % 2) * 4.8; x < Math.max(...xs); x += 9.6) {
    const p = [x + (hash(x, y, 1) - 0.5) * 5, y + (hash(x, y, 2) - 0.5) * 5];
    if (inside(p, s.pts) && edgeDist(p, s.pts) > 7) TARGETS.push({ x: p[0], y: p[1], a: s.flow(p[0], p[1]) + (hash(x, y, 3) - 0.5) * 0.22, edge: false, part: s.n });
  }
}
for (const l of LINES) for (const [x, y, a] of walk(l.pts, 3.4, false)) for (let j = 0; j < (l.w > 10 ? 2 : 1); j++) TARGETS.push({ x: x + (hash(x, y, j, 4) - 0.5) * l.w, y: y + (hash(x, y, j, 5) - 0.5) * 4, a, edge: true, part: l.n });

// ---------- 磁铁 ----------
const MR = 0.12, ML = 0.21;
const MAG = [[0, 1.95, 0.72], [TAP, 1.2, 0.47, ease.arrive], [GO + 30, 1.16, 0.44], [OUT - 4, 1.19, 0.46], [OUT + 3, 1.13, 0.48], [OUT + 22, 2.4, 0.12, ease.leave]];
const magnet = (f) => {
  const k = MAG.map((m) => [m[0], [m[1], m[2]], m[3]]);
  const [x, z] = keys(f, k);
  const lift = keys(f, [[0, 0.2], [TAP - 4, 0.2], [TAP, 0, ease.leave], [OUT - 3, 0], [OUT + 6, 0.16]]) + (f >= TAP && f < TAP + 8 ? Math.abs(Math.sin((f - TAP) * 1.1)) * 0.025 * Math.exp(-(f - TAP) / 3) : 0);
  const ang = -2.62 + 0.05 * Math.sin(f * 0.11) + 0.5 * seg(f, OUT, OUT + 20); // 两个磁极朝左上
  return { x, z, lift, ang };
};
// 磁极在纸面上的位置
const poles = (m) => [-1, 1].map((s) => { const c = Math.cos(m.ang), n = Math.sin(m.ang), u = ML, v = s * MR; return [m.x + u * c - v * n, m.z + u * n + v * c]; });
const field = (p, P) => { let bx = 0, bz = 0; P.forEach(([x, z], i) => { const dx = p[0] - x, dz = p[1] - z, r2 = dx * dx + dz * dz + 0.01, k = (i ? -1 : 1) / (r2 * Math.sqrt(r2)); bx += dx * k; bz += dz * k; }); return Math.atan2(bz, bx); };

// ---------- 每一粒铁屑 ----------
const P0 = poles(magnet(TAP + 6));
const GRAINS = TARGETS.map((t, i) => {
  const r = (k) => hash(i, k);
  // 开场：撒得满纸都是，不均匀，有疏有密
  let sx, sy;
  if (r(1) < 0.3) { const c = Math.floor(r(2) * 14); sx = 120 + hash(c, 61) * 1680 + (r(3) - 0.5) * 520 * r(5); sy = 90 + hash(c, 62) * 900 + (r(4) - 0.5) * 380 * r(5); }
  else { sx = 40 + r(2) * 1840; sy = 30 + r(3) * 1030; }
  const from = onPaper(sx, sy), to = onPaper(t.x, t.y);
  // 轮廓先到（约 3 帧），帆面随后
  const start = GO + r(6) * (t.edge ? 3 : 6) + (t.edge ? 0 : 8) + Math.hypot(t.x - 1500, t.y - 850) / 320;
  const dur = t.edge ? 14 + r(7) * 3 : 19 + r(7) * 5;
  // 释放顺序：离磁铁近（右边）的先走
  const free = OUT + 1 + clamp((1550 - t.x) / 1150, 0, 1) * 17 + r(8) * 5;
  const stay = r(9) < 0.14;
  const exit = [2.35 + r(10) * 0.9, 0.08 + (hash(i, 16) - 0.5) * 0.75 * (0.3 + hash(i, 17))];
  return { from, to, start, dur, free, stay, exit, a0: r(11) * Math.PI, at: t.a, len: 0.019 + r(12) * 0.02, w: 2.6 + r(13) * 2.2, edge: t.edge, part: t.part, r: r(14), wig: r(15) * 6.28 };
});

const mixA = (a, b, k) => { let d = (((b - a) % Math.PI) + Math.PI * 1.5) % Math.PI - Math.PI / 2; return a + d * k; }; // 铁屑没有头尾，转半圈就够
function grain(g, f) {
  // 磁铁落下后，取向从近到远一圈圈转到磁力线上
  const near = Math.hypot(g.from[0] - P0[0][0], g.from[1] - P0[0][1]);
  const align = ease.move(clamp((f - TAP - near * 4.2) / 5, 0, 1));
  const fa = field(g.from, P0);
  let [x, z] = g.from, a = mixA(g.a0, fa, align), y = 0;
  if (align > 0 && f < g.start) { x += Math.cos(fa) * 0.012 * align; z += Math.sin(fa) * 0.012 * align; }
  const u = clamp((f - g.start) / g.dur, 0, 1);
  if (u > 0) {
    const e = ease.move(u);
    // 沿磁力线方向拐一个弯再落位
    const bend = (g.r - 0.3) * 0.34;
    const dx = g.to[0] - x, dz = g.to[1] - z, L = Math.hypot(dx, dz) || 1;
    const mx = x + dx * 0.5 - (dz / L) * bend + 0.12 * L * (g.from[0] > g.to[0] ? 1 : -0.2), mz = z + dz * 0.5 + (dx / L) * bend;
    const s = 1 - e;
    const nx = s * s * x + 2 * s * e * mx + e * e * g.to[0], nz = s * s * z + 2 * s * e * mz + e * e * g.to[1];
    const va = Math.atan2(s * (mz - z) + e * (g.to[1] - mz), s * (mx - x) + e * (g.to[0] - mx));
    a = mixA(mixA(a, va, clamp(u * 4, 0, 1)), g.at, ease.move(clamp((u - 0.6) / 0.4, 0, 1)));
    x = nx; z = nz; y = Math.sin(u * Math.PI) * 0.045 * (0.3 + g.r);
    if (u >= 1) { // 定住时还在微微发颤
      const k = Math.exp(-(f - g.start - g.dur) / 7);
      a += Math.sin(f * 1.7 + g.wig) * 0.14 * k; x += Math.sin(f * 1.3 + g.wig) * 0.004 * k;
      if (g.part === 'flag') z += Math.sin(f * 0.55 - g.to[0] * 16) * 0.012 * clamp((g.to[0] + 0.1) * 6, 0, 1);
      if (g.part === 'wave') x += Math.sin(f * 0.22 + g.to[0] * 3) * 0.014;
    }
  }
  if (f > g.free) {
    const t = (f - g.free) / FPS;
    const k = g.stay ? (1 - Math.exp(-t * 3)) * (0.08 + 0.2 * g.r) : Math.min(1, t * t * 1.25 + t * 0.12);
    const [ex, ez] = g.exit, x0 = x, z0 = z;
    x = lerp(x0, ex, k); z = lerp(z0, ez, ease.move(Math.min(1, k * 1.25))) + Math.sin(t * 8 + g.wig) * 0.03 * Math.sin(Math.min(1, k) * Math.PI);
    y += Math.sin(clamp(k, 0, 1) * Math.PI) * 0.06 * g.r;
    a = mixA(a, Math.atan2(ez - z0, ex - x0) + Math.sin(t * 7 + g.wig) * 0.4 * Math.exp(-t * 2), clamp(t * 4, 0, 1));
  }
  return { x, y, z, a };
}

// ---------- 场景 ----------
const GLSL = `
float sdRBox(vec3 p,vec3 b,float r){ vec3 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r; }
vec3 toM(vec3 p){ vec3 v=p-vec3(K[0].x,K[0].w,K[0].y); float c=cos(K[0].z), s=sin(K[0].z); return vec3(c*v.x+s*v.z, v.y, -s*v.x+c*v.z); }
float magD(vec3 p, out int m){
  vec3 q=toM(p); float bd=length(q)-.3; m=1; if(bd>.35) return bd;
  float R=${MR}, L=${ML};
  float d2 = q.x<0. ? abs(length(q.xz)-R) : abs(abs(q.z)-R);
  vec2 w=vec2(d2-.047, abs(q.y-.044)-.044)+.012;
  float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.012;
  d=max(d, q.x-L);
  if(q.x>L-.085) m=2;
  return d*.95; }
float world(vec3 p, out int mm){
  float d=p.y+.012; mm=12;
  vec3 q=p; float c=cos(.02), s=sin(.02); q.xz=mat2(c,s,-s,c)*q.xz;
  float paper=sdRBox(q-vec3(.02,-.008,.04),vec3(1.55,.008,.93),.004); if(paper<d){ d=paper; mm=10; }
  int m; float mg=magD(p,m); if(mg<d){ d=mg; mm=m; }
  return d; }
vec3 bg(vec3 ro, vec3 rd){ return vec3(.5); }
vec3 env(vec3 d, float rough){
  vec3 c=mix(vec3(.45,.40,.32), vec3(.78,.80,.84), clamp(d.y,0.,1.));
  // 后上方的一扇窗
  float win=smoothstep(.80,.90,dot(d,normalize(vec3(-.25,.7,-.65))));
  c+=vec3(2.2,2.3,2.5)*win*(1.-rough*.5);
  c+=vec3(.9)*smoothstep(.93,.99,dot(d,normalize(vec3(.6,.55,.55))))*(1.-rough);
  return c; }
void surf(int mat, vec3 p, vec3 q, inout vec3 n, inout vec3 alb, inout float rough, inout float metal, inout float emit){
  if(mat==10){ float g=fbm(p*vec3(34.,34.,34.));
    alb=vec3(.80,.755,.655)*(.95+.07*g)*(.975+.05*vnoise(p*vec3(420.,400.,130.)));
    n=normalize(n+(vec3(vnoise(p*170.),0.,vnoise(p*170.+9.))-vec3(.5,0.,.5))*.09); rough=.95;
    // 窗格投下来的一片亮和一道淡影
    vec2 u=p.xz; float a=u.x*.83+u.y*.56, b=-u.x*.42+u.y*.9;
    float bar=smoothstep(.10,.02,abs(a+.35))+smoothstep(.10,.02,abs(b-.28));
    float lit=smoothstep(1.55,.55,length((u-vec2(-.45,-.25))*vec2(.62,1.)));
    alb*=(.9+.2*lit)*(1.-.075*clamp(bar,0.,1.)); }
  else if(mat==12){ float g=fbm(vec3(p.x*2.,0.,p.z*26.)); alb=mix(vec3(.25,.12,.045),vec3(.42,.23,.09),g); rough=.45; }
  else if(mat==1){ alb=vec3(.62,.028,.018); rough=.2; if(vnoise(toM(p)*48.)>.8) alb*=.78; }
  else if(mat==2){ alb=vec3(.72,.74,.77); metal=1.; rough=.26; }
}
void finish(int mat, vec3 p, vec3 rd, vec3 n, inout vec3 col){}`;

function pencil(S) {
  const a = [-1.5, 0.028, 0.62], b = [-1.07, 0.028, -0.2], d = V.norm(V.sub(b, a)), L = V.len(V.sub(b, a));
  const at = (k) => V.add(a, V.mul(d, k * L));
  S.cap(at(0.05), at(0.86), 0.027, 0.027, hex('#f2b213'), { rough: 0.28 });
  S.cap(at(0.0), at(0.07), 0.029, 0.029, hex('#d96a6a'), { rough: 0.7 });
  S.cap(at(0.07), at(0.11), 0.03, 0.03, hex('#c8ccd2'), { metal: 1, rough: 0.3 });
  S.cap(at(0.87), at(0.97), 0.027, 0.008, hex('#d9a870'), { rough: 0.7 });
  S.cap(at(0.968), at(1.0), 0.008, 0.001, hex('#26262a'), { metal: 0.6, rough: 0.35 });
}

let E;
export default {
  w: W, h: H, fps: FPS, dur: N / FPS, kind: 'film',
  shots: [{ id: 's1', from: 0, to: N / FPS, what: '图画纸上的铁屑聚成帆船又散开', hero: '铁屑组成的帆船', cam: '固定俯拍略带倾角', why: '俯拍让轮廓完整，倾角让磁铁看得出厚度' }],
  events: [
    { t: TAP / FPS, what: '磁铁落纸，铁屑从近到远转向' }, { t: GO / FPS, what: '铁屑开始聚拢，轮廓先到' }, { t: 56 / FPS, what: '帆船定形' },
    { t: OUT / FPS, what: '磁铁抽走' }, { t: 100 / FPS, what: '铁屑从右到左散开' },
  ],
  async load() { E = engine(W, H, { glsl: GLSL, max: 12 }); },
  draw(ctx, t) {
    const f = t * FPS, m = magnet(f);
    const S = scene(); pencil(S);
    E.draw(ctx, S, CAM, {
      sunDir: [-0.3, 0.78, -0.55], sunCol: [1.2, 1.17, 1.1], skyCol: [0.6, 0.63, 0.7], gndCol: [0.3, 0.24, 0.16], filDir: [0.6, 0.5, 0.6], filCol: [0.22, 0.2, 0.18],
      shK: 4.5, vignette: 0.24, grain: 0.012, K: [[m.x, m.z, m.ang, m.lift]],
    }, f);
    // 磁铁盖住的地方不画铁屑
    const c = Math.cos(m.ang), s = Math.sin(m.ang);
    const hidden = (x, z) => { const vx = x - m.x, vz = z + m.lift * 0.33 - m.z, u = c * vx + s * vz, v = -s * vx + c * vz; const d = u < 0 ? Math.abs(Math.hypot(u, v) - MR) : Math.abs(Math.abs(v) - MR); return u < ML && d < 0.052; }; // 磁铁总在铁屑上面，抬起来时按视线错开
    const shade = new Path2D(), lifted = new Path2D(), body = [new Path2D(), new Path2D(), new Path2D()], shine = new Path2D();
    const line = (p, a, b) => { p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); };
    for (let i = 0; i < GRAINS.length; i++) {
      const g = GRAINS[i], q = grain(g, f);
      if (hidden(q.x, q.z)) continue;
      const dx = Math.cos(q.a) * g.len * 0.5, dz = Math.sin(q.a) * g.len * 0.5;
      const a = PR([q.x - dx, q.y + 0.003, q.z - dz]), b = PR([q.x + dx, q.y + 0.003, q.z + dz]);
      const o = 2.6 + q.y * 260;
      line(q.y > 0.02 ? lifted : shade, [a[0] + o * 0.55, a[1] + o], [b[0] + o * 0.55, b[1] + o]);
      line(body[g.w < 3.3 ? 0 : g.w < 4.1 ? 1 : 2], a, b);
      if (g.r > 0.62) line(shine, [a[0] - 0.8, a[1] - 1.2], [(a[0] + b[0]) / 2 - 0.8, (a[1] + b[1]) / 2 - 1.2]);
    }
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(84,62,30,0.30)'; ctx.lineWidth = 4.6; ctx.stroke(shade);
    ctx.strokeStyle = 'rgba(84,62,30,0.16)'; ctx.lineWidth = 6.5; ctx.stroke(lifted);
    ctx.strokeStyle = '#2b2826'; [3.0, 3.9, 4.8].forEach((w, i) => { ctx.lineWidth = w; ctx.stroke(body[i]); });
    ctx.strokeStyle = 'rgba(205,210,222,0.55)'; ctx.lineWidth = 1.3; ctx.stroke(shine);
    ctx.restore();
  },
};
