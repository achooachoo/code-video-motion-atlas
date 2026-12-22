// 155 手势驱动的粒子状态切换：木手张开，六千颗玻璃珠从树变成球壳；捏合，拼出一张山湖相片推到眼前；松开，回到树
import { seg, ease, clamp, lerp, hash, noise, text } from '/kit/lib.js';
import { R3, geo, m4, lin, norm } from './ren.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0, NX = 96, NY = 64, N = NX * NY, TAU = Math.PI * 2;
const CAM = { eye: [0, 0.55, 9.4], at: [0, 0.35, 0], fov: 32 };

// ── 手：三个姿势的关节点（手心坐标） ──
const OPEN = [[[-0.35, 0.25, 0], [-0.78, 0.6, 0.05], [-1.12, 0.92, 0.08], [-1.4, 1.2, 0.1]], [[-0.4, 1.1, 0], [-0.55, 1.65, 0], [-0.67, 2.05, 0], [-0.78, 2.42, 0]], [[-0.08, 1.16, 0], [-0.08, 1.78, 0], [-0.08, 2.22, 0], [-0.08, 2.62, 0]], [[0.24, 1.12, 0], [0.37, 1.68, 0], [0.47, 2.08, 0], [0.57, 2.45, 0]], [[0.5, 0.98, 0], [0.74, 1.38, 0], [0.92, 1.66, 0], [1.1, 1.94, 0]]];
const REST = [[[-0.35, 0.25, 0], [-0.7, 0.62, 0.14], [-0.9, 0.98, 0.3], [-1.0, 1.32, 0.42]], [[-0.38, 1.1, 0], [-0.48, 1.65, 0.1], [-0.52, 1.99, 0.32], [-0.53, 2.2, 0.6]], [[-0.08, 1.16, 0], [-0.08, 1.74, 0.12], [-0.08, 2.07, 0.36], [-0.08, 2.22, 0.66]], [[0.22, 1.12, 0], [0.3, 1.64, 0.12], [0.33, 1.93, 0.35], [0.33, 2.06, 0.64]], [[0.48, 0.98, 0], [0.62, 1.38, 0.1], [0.68, 1.62, 0.3], [0.68, 1.75, 0.54]]];
const PINCH = [[[-0.35, 0.25, 0], [-0.82, 0.66, 0.2], [-1.08, 1.08, 0.42], [-1.06, 1.5, 0.55]], [[-0.4, 1.1, 0], [-0.78, 1.55, 0.15], [-1.05, 1.76, 0.38], [-1.08, 1.56, 0.56]], [[-0.08, 1.16, 0], [-0.1, 1.77, 0.05], [-0.12, 2.18, 0.14], [-0.14, 2.52, 0.28]], [[0.22, 1.12, 0], [0.32, 1.67, 0.05], [0.38, 2.02, 0.16], [0.4, 2.3, 0.34]], [[0.48, 0.98, 0], [0.66, 1.38, 0.05], [0.77, 1.64, 0.17], [0.82, 1.86, 0.32]]];
const T_OPEN = 0.8, T_PINCH = 2.55, T_REL = 4.15;
function pose(t) {
  const a = seg(t, T_OPEN, T_OPEN + 0.38, ease.move), b = seg(t, T_PINCH, T_PINCH + 0.36, ease.move), c = seg(t, T_REL, T_REL + 0.36, ease.move);
  return REST.map((f, i) => f.map((p, j) => p.map((v, k) => lerp(lerp(lerp(v, OPEN[i][j][k], a), PINCH[i][j][k], b), v, c) + (j ? noise(t * 5 + i * 9 + j * 3 + k, 7) * 0.012 : 0))));
}
const HAND = m4.mul(m4.t(2.55, -1.75, 1.3), m4.ry(-0.3), m4.rz(0.2), m4.s(1.08));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ── 输入分析：逐帧量指尖距离和张开度，进出阈值不同、连续 3 帧才切换 ──
const ENTER = 0.25, EXIT = 0.55, SPREAD = 2.45;
const TRACK = [], SWITCH = [{ t: -9, s: 0 }];
{
  let state = 0, want = 0, run = 0;
  for (let f = 0; f <= DUR * FPS; f++) {
    const t = f / FPS, p = pose(t), d = dist(p[0][3], p[1][3]), open = p.slice(1).reduce((s, fg) => s + Math.hypot(...fg[3]), 0) / 4;
    TRACK.push(d);
    const next = state === 2 ? (d > EXIT ? 0 : 2) : d < ENTER ? 2 : open > SPREAD && d > 0.9 ? 1 : state;
    if (next !== state && next === want) run++; else run = next !== state ? 1 : 0;
    want = next;
    if (run >= 3) { state = next; run = 0; SWITCH.push({ t, s: state }); }
  }
}

// ── 六千颗珠子的三套位置 ──
let R, BEADS, M, PHOTO_C;
function photo() {
  const cv = new OffscreenCanvas(NX, NY), c = cv.getContext('2d');
  const sky = c.createLinearGradient(0, 0, 0, 36); sky.addColorStop(0, '#1463c9'); sky.addColorStop(1, '#bfe4ff'); c.fillStyle = sky; c.fillRect(0, 0, NX, 40);
  c.fillStyle = '#ffd83a'; c.beginPath(); c.arc(76, 11, 6, 0, TAU); c.fill();
  c.fillStyle = '#fff'; for (const [x, y, r] of [[14, 10, 4], [20, 9, 5], [26, 11, 3], [52, 7, 3], [57, 8, 4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  const mount = (flip) => {
    const Y = (y) => (flip ? 76 - y : y), tri = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, Y(y)) : c.moveTo(x, Y(y)))); c.fill(); };
    tri([[0, 38], [22, 14], [36, 30], [52, 10], [78, 34], [96, 24], [96, 38]], flip ? '#41608f' : '#5d77ab');
    tri([[14, 23], [22, 14], [29, 22], [25, 21], [22, 24], [19, 21]], flip ? '#b9cfe6' : '#ffffff');
    tri([[43, 20], [52, 10], [62, 20], [57, 19], [53, 23], [49, 18]], flip ? '#b9cfe6' : '#ffffff');
    for (let x = 0; x < 96; x += 4) { const h = 5 + 6 * hash(x, 3) + (x < 24 || x > 70 ? 5 : 0); tri([[x - 3, 38], [x + 1, 38 - h], [x + 5, 38]], flip ? '#14503f' : hash(x, 4) > 0.5 ? '#146b3a' : '#0f5230'); }
  };
  c.fillStyle = '#2b86c4'; c.fillRect(0, 38, NX, NY - 38);
  mount(false); mount(true);
  c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 26; i++) c.fillRect(Math.floor(hash(i, 5) * 92), 44 + Math.floor(hash(i, 6) * 18), 3 + Math.floor(hash(i, 7) * 6), 1);
  c.fillStyle = '#e3261b'; c.beginPath(); c.moveTo(34, 50); c.quadraticCurveTo(46, 60, 62, 50); c.lineTo(56, 52); c.lineTo(40, 52); c.fill(); c.fillStyle = '#6b3a1c'; c.fillRect(47, 36, 1, 16); c.fillStyle = '#ff8a1e'; c.beginPath(); c.moveTo(49, 36); c.lineTo(59, 49); c.lineTo(49, 49); c.fill(); c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(46, 39); c.lineTo(39, 49); c.lineTo(46, 49); c.fill();
  c.strokeStyle = '#fbf7ee'; c.lineWidth = 6; c.strokeRect(0, 0, NX, NY);
  const d = c.getImageData(0, 0, NX, NY).data, out = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = (y * NX + x) * 4; out.push({ x, y, c: [0, 1, 2].map((k) => (d[i + k] / 255) ** 2.2) }); }
  return out;
}
function beads() {
  const greens = ['#0d7a3c', '#14984a', '#0a5f33', '#3fae3c', '#0f8a62'].map(lin), deco = ['#e0202c', '#ffb300', '#1c6fe0', '#ff5fa2', '#f4f4f4'].map(lin), trunk = lin('#7a3d14');
  const list = [];
  for (let i = 0; i < N; i++) {
    const h = hash(i, 1); let p, c;
    if (i < 260) { const a = hash(i, 2) * TAU; p = [Math.cos(a) * 0.2, -1.95 + hash(i, 3) * 0.6, Math.sin(a) * 0.2]; c = trunk; }
    else if (i < 420) { const a = hash(i, 2) * TAU, r = Math.cbrt(hash(i, 3)) * 0.2, e = Math.acos(2 * hash(i, 4) - 1); p = [Math.sin(e) * Math.cos(a) * r, 2.2 + Math.cos(e) * r, Math.sin(e) * Math.sin(a) * r]; c = lin('#ffc21a'); }
    else {
      const u = Math.sqrt((i - 420 + 0.5) / (N - 420)), y = 2.05 - u * 3.45, tier = (u * 6) % 1, rad = (0.1 + u * 1.5) * (0.62 + 0.45 * tier) * (0.82 + 0.18 * Math.sqrt(h)), a = i * 2.39996;
      p = [Math.cos(a) * rad, y + (tier - 0.5) * 0.06, Math.sin(a) * rad]; c = hash(i, 8) < 0.085 ? deco[Math.floor(hash(i, 9) * 5)] : greens[Math.floor(hash(i, 10) * 5)];
    }
    const k = (i * 2531) % N, sy = 1 - (2 * (k + 0.5)) / N, sr = Math.sqrt(1 - sy * sy), sa = k * 2.39996, rr = 1.78 + (hash(i, 11) - 0.5) * 0.08;
    list.push({ tree: p, ball: [Math.cos(sa) * sr * rr, sy * rr, Math.sin(sa) * sr * rr], c, d: hash(i, 12) });
  }
  // 按明暗和冷暖配对，让绿珠子去拼树林、亮珠子去拼雪和天
  const key = (c) => (c[1] > c[0] && c[1] > c[2] ? 0 : c[2] >= c[0] ? 2 : 1) + (0.2 * c[0] + 0.7 * c[1] + 0.1 * c[2]) * 0.9;
  const a = list.map((b, i) => [key(b.c), i]).sort((x, y) => x[0] - y[0]), b = PHOTO_C.map((q, i) => [key(q.c), i]).sort((x, y) => x[0] - y[0]);
  a.forEach(([, i], n) => { const q = PHOTO_C[b[n][1]]; list[i].pic = [(q.x - (NX - 1) / 2) * 0.047, ((NY - 1) / 2 - q.y) * 0.047, 0]; list[i].pc = q.c; });
  return list;
}

// 状态 s 下某颗珠子此刻该在哪
function place(b, s, t) {
  if (s === 2) { const sway = Math.sin(t * 1.3) * 0.05; return [b.pic[0] * Math.cos(sway) - 1.0, b.pic[1] + 0.5, b.pic[0] * Math.sin(sway) + 1.35]; }
  const p = s === 1 ? b.ball : b.tree, a = t * (s === 1 ? 0.75 : 0.5), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
  return [x - 1.15, p[1] + (s === 1 ? 0.45 : 0.1), z];
}
function beadList(t) {
  let i = SWITCH.length - 1; while (i > 0 && SWITCH[i].t > t) i--;
  const cur = SWITCH[i], prev = SWITCH[Math.max(0, i - 1)], dur = cur.s === 2 ? 0.35 : 0.45;
  return BEADS.map((b) => {
    const t0 = cur.t + b.d * 0.16, u = i ? seg(t, t0, t0 + dur, ease.move) : 1;
    let p = place(b, cur.s, t), c = cur.s === 2 ? b.pc : b.c, r = cur.s === 2 ? 0.029 : cur.s === 1 ? 0.034 : 0.036;
    if (u < 1) {
      const q = place(b, prev.s, t), w = Math.sin(u * Math.PI) * (0.35 + 0.5 * b.d), qc = prev.s === 2 ? b.pc : b.c;
      p = p.map((v, k) => lerp(q[k], v, u)); p[0] += Math.cos(b.d * 40 + u * 3) * w * 0.35; p[2] += Math.sin(b.d * 40 + u * 3) * w * 0.35; p[1] += Math.sin(b.d * 23) * w * 0.25;
      c = c.map((v, k) => lerp(qc[k], v, u)); r = lerp(prev.s === 2 ? 0.029 : 0.035, r, u);
    }
    return { m: [r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, p[0], p[1], p[2], 1], c };
  });
}

function handDraws(p) {
  const at = (q) => m4.apply(HAND, q), seg3 = [], balls = [], rad = [[0.2, 0.175, 0.145], [0.155, 0.135, 0.12], [0.16, 0.14, 0.125], [0.15, 0.132, 0.118], [0.132, 0.115, 0.102]];
  p.forEach((f, i) => { for (let j = 0; j < 3; j++) { seg3.push({ m: m4.seg(at(f[j]), at(f[j + 1]), rad[i][j] * 1.08) }); if (j) balls.push({ m: m4.mul(m4.t(...at(f[j])), m4.s(rad[i][j] * 0.9)) }); } balls.push({ m: m4.mul(m4.t(...at(f[0])), m4.s(rad[i][0] * 1.05)) }); });
  return [
    { mesh: M.limb, list: seg3, c: lin('#e8b374'), rough: 0.38, mat: 1 },
    { mesh: M.ball, list: balls, c: lin('#8a4f24'), rough: 0.3, mat: 1 },
    { mesh: M.palm, m: m4.mul(HAND, m4.t(0.02, 0.62, -0.02)), c: lin('#e8b374'), rough: 0.38, mat: 1 },
    { mesh: M.ball, m: m4.mul(HAND, m4.t(0, -0.02, 0), m4.s(0.34, 0.26, 0.24)), c: lin('#8a4f24'), rough: 0.3, mat: 1 },
    { mesh: M.limb, m: m4.seg(at([0, -0.08, 0]), at([0.16, -1.9, -0.05]), 0.46), c: lin('#e8b374'), rough: 0.38, mat: 1 },
  ];
}

const hook = `void surface(inout vec3 alb, inout float rough, inout float metal, inout vec3 emit, inout vec3 N, vec3 P){
  if(prm.w==1.){ float g=vn(vec3(lp.x*22.,lp.y*2.2,lp.z*22.)); float ring=fract(vn(vec3(lp.x*5.,lp.y*.7,lp.z*5.))*9.); alb*=.86+.22*g-.16*smoothstep(.75,.95,ring); }
  if(prm.w==2.){ vec3 V=normalize(eye-P); float back=pow(clamp(dot(N,normalize(vec3(.45,-.6,.5))),0.,1.),4.); emit=alb*(.08+.55*back)+vec3(1.)*pow(max(dot(reflect(-V,N),normalize(vec3(-.55,.6,.55))),0.),60.)*1.3; }
  if(prm.w==3.) alb*=.97+.06*fbm(P*14.);
}`;
const env = `vec3 env(vec3 p, vec3 r, float rough){ vec3 c=mix(vec3(.3,.17,.02), vec3(.8,.78,.74), smoothstep(-.3,.8,r.y));
  c+=vec3(2.6)*smoothstep(.86-rough,.95,dot(r,normalize(vec3(-.6,.55,.6)))); c+=vec3(1.2,1.15,1.05)*smoothstep(.93-rough,.98,dot(r,normalize(vec3(.8,.2,.5)))); return c; }`;
const bg = `vec3 bg(vec3 ro, vec3 rd){ return vec3(.72,.37,.012); }`;

function panel(ctx, t) {
  const x = 50, y = 862, w = 420, h = 172, f = Math.floor(t * FPS), v = (d) => y + h - 14 - clamp(d / 1.5) * 92;
  ctx.save();
  ctx.fillStyle = 'rgba(255,248,232,0.94)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  text(ctx, '指尖距离', x + 24, y + 48, { size: 36, color: '#2b2140', align: 'left', baseline: 'middle' });
  let i = SWITCH.length - 1; while (i > 0 && SWITCH[i].t > t) i--;
  const s = SWITCH[i].s;
  ctx.fillStyle = ['#0e7c46', '#2453c9', '#c92f2a'][s]; ctx.beginPath(); ctx.roundRect(x + w - 134, y + 10, 118, 50, 25); ctx.fill();
  text(ctx, ['树形', '球壳', '相片'][s], x + w - 75, y + 48, { size: 34, color: '#fff', align: 'center', baseline: 'middle' });
  ctx.setLineDash([10, 8]); ctx.lineWidth = 2.5; for (const [d, c] of [[ENTER, '#c92f2a'], [EXIT, '#2453c9']]) { ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x + 22, v(d)); ctx.lineTo(x + w - 22, v(d)); ctx.stroke(); }
  ctx.setLineDash([]); ctx.strokeStyle = '#2b2140'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let k = 0; k <= f && k < TRACK.length; k++) { const px = x + 22 + (k / (DUR * FPS)) * (w - 44); k ? ctx.lineTo(px, v(TRACK[k])) : ctx.moveTo(px, v(TRACK[k])); }
  ctx.stroke();
  for (const sw of SWITCH.slice(1)) if (sw.t <= t) { const k = Math.round(sw.t * FPS), px = x + 22 + (k / (DUR * FPS)) * (w - 44); ctx.fillStyle = ['#0e7c46', '#2453c9', '#c92f2a'][sw.s]; ctx.beginPath(); ctx.arc(px, v(TRACK[k]), 9, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// 手上的关键点连线
function skeleton(ctx, p, t) {
  const at = (q) => R.where(CAM, m4.apply(HAND, [q[0], q[1], q[2] + 0.24]));
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(30,24,70,0.7)'; ctx.lineWidth = 4;
  for (const f of p) { ctx.beginPath(); [[0, 0, 0], ...f].forEach((q, j) => { const [x, y] = at(q); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
  for (const q of [[0, 0, 0], ...p.flat()]) { const [x, y] = at(q); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1e1846'; ctx.lineWidth = 3; ctx.stroke(); }
  const a = at(p[0][3]), b = at(p[1][3]), d = dist(p[0][3], p[1][3]);
  if (d < 0.9) { ctx.strokeStyle = d < ENTER ? '#d5261e' : '#1e1846'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); if (d < ENTER) { ctx.beginPath(); ctx.arc((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 26, 0, TAU); ctx.stroke(); } }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '手张开成球壳，捏合出相片，松开回到树', view: '全场', hero: '珠子占画面高八成', cam: '不动', why: '手和结果要同时看得见' }],
  events: SWITCH.slice(1).map((s) => ({ t: s.t, what: '切换' })),
  load() {
    R = R3(W, H, { bg, hook, env });
    M = { bead: R.mesh(geo.sphere(14)), ball: R.mesh(geo.sphere(28)), limb: R.mesh(geo.lathe([[0, 0], [0.55, 0.015], [0.82, 0.06], [0.98, 0.16], [0.86, 0.5], [0.9, 0.86], [0.78, 0.95], [0.5, 0.99], [0, 1]], 28)), palm: R.mesh(geo.box(1.14, 1.12, 0.34, 0.16, 5)) };
    // 摄影棚的弧形纸背景
    M.sweep = R.mesh(geo.grid(30, 80, (u, v) => { const s = v * 22; const z = s < 9 ? 6 - s : s < 9 + 1.5 * Math.PI / 2 ? -3 - 1.5 * Math.sin((s - 9) / 1.5) : -4.5; const y = s < 9 ? -2.3 : s < 9 + 1.5 * Math.PI / 2 ? -2.3 + 1.5 * (1 - Math.cos((s - 9) / 1.5)) : -0.8 + (s - 9 - 1.5 * Math.PI / 2); return [(u - 0.5) * 24, y, z]; }));
    M.stand = R.mesh(geo.lathe([[0, 0], [1.15, 0], [1.15, 0.13], [1.05, 0.2], [0, 0.2]], 64));
    PHOTO_C = photo(); BEADS = beads();
  },
  shutter: (t) => (SWITCH.slice(1).some((s) => t > s.t && t < s.t + 0.6) ? 3 : 1),
  draw(ctx, t) {
    const p = pose(t);
    ctx.drawImage(R.frame({
      cam: CAM, t,
      draws: [
        { mesh: M.sweep, c: lin('#eca91c'), rough: 0.95, mat: 3, noShadow: true },
        { mesh: M.stand, m: m4.t(-1.15, -2.3, 0), c: lin('#f4ead6'), rough: 0.5 },
        { mesh: M.bead, list: beadList(t), rough: 0.12, mat: 2 },
        ...handDraws(p),
      ],
      sun: [-0.45, 0.72, 0.55], sunCol: [1.05, 1.0, 0.92], sky: [0.56, 0.56, 0.6], ground: [0.36, 0.26, 0.12],
      box: { c: [0, 0, 0], r: 5 }, soft: 0.006, ex: 1.0, vg: 0.28, sat: 1.1, aoR: 0.22, aoK: 0.75,
    }), 0, 0);
    skeleton(ctx, p, t);
    panel(ctx, t);
  },
};
