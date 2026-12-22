// 024 路径跟随与转向：午后地板上的木头小火车。车头车尾各取路径上两个轮轴点定朝向；过积木桥、钻门洞、进急弯，末了撞倒一摞积木。
import { stage } from '/kit/stage.js';
import { clamp, lerp, ease, seg, keys, hash } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 6.2, PI = Math.PI;

// ───────── 轨道：俯视平面 (x, z) 上的一串点，Catmull-Rom 连起来，按弧长取用 ─────────
const CTRL = [[-30, -4], [-23, -6], [-15, -6.5], [-8, -4], [-2, 0], [4, 2], [11, 0.5], [15, -4], [21, -5.5], [25, -1.5], [24, 4], [19, 7], [12, 7], [5, 7.5], [-1, 9], [-6, 11]];
const P = [], L = [0];
for (let i = 0; i < CTRL.length - 1; i++) {
  const [a, b, c, d] = [CTRL[Math.max(0, i - 1)], CTRL[i], CTRL[i + 1], CTRL[Math.min(CTRL.length - 1, i + 2)]];
  for (let k = i ? 1 : 0; k <= 60; k++) {
    const u = k / 60, u2 = u * u, u3 = u2 * u;
    P.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3)));
  }
}
for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
const LEN = L.at(-1);
const BR = [27, 47], BH = 2.5, DECK = 0.36;          // 桥：弧长范围和高度
const hill = (s) => (s > BR[0] && s < BR[1] ? BH * 0.5 * (1 - Math.cos((s - BR[0]) / (BR[1] - BR[0]) * 2 * PI)) : 0);
function at(s) {                                      // 弧长 → 位置、朝向、坡度
  s = clamp(s, 0, LEN - 0.001);
  let lo = 0, hi = L.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < s) lo = m; else hi = m; }
  const p = (s - L[lo]) / (L[hi] - L[lo] || 1), x = lerp(P[lo][0], P[hi][0], p), z = lerp(P[lo][1], P[hi][1], p);
  const dx = P[hi][0] - P[lo][0], dz = P[hi][1] - P[lo][1], n = Math.hypot(dx, dz) || 1;
  return { x, z, y: hill(s), fx: dx / n, fz: dz / n };
}
const turnOf = (fx, fz) => Math.atan2(-fz, fx);
const curv = (s) => { const a = at(s - 1.5), b = at(s + 1.5); return Math.abs(Math.atan2(a.fx * b.fz - a.fz * b.fx, a.fx * b.fx + a.fz * b.fz)) / 3; };

// ───────── 车速：上坡慢、下坡快、入弯收速；整段算好，撞上积木正好在 T_HIT ─────────
const S0 = 18, S_HIT = 78, T_HIT = 4.95, DT = 1 / 480;
let TRACE, VHIT;
function run(v0) {
  const out = []; let s = S0, v = 0;
  for (let i = 0; i <= Math.round(T_HIT / DT); i++) {
    const t = i * DT, slope = (hill(s + 0.4) - hill(s - 0.4)) / 0.8;
    const want = v0 * (1 - 0.95 * Math.max(0, slope)) * (1 + 0.8 * Math.max(0, -slope)) / (1 + 4.2 * curv(s + 1));
    v += (want * seg(t, 0.22, 0.85) - v) * Math.min(1, DT * 9);
    out.push(s); s += v * DT;
  }
  return [out, v];
}
function solve() {
  let a = 2, b = 60;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (run(m)[0].at(-1) < S_HIT) a = m; else b = m; }
  [TRACE, VHIT] = run(a);
}
function sAt(t) {
  if (t <= 0) return S0;
  if (t < T_HIT) return TRACE[Math.min(TRACE.length - 1, Math.round(t / DT))] - 0.28 * Math.sin(clamp(t / 0.3) * PI);
  const q = t - T_HIT;                              // 撞上以后顶进去一小段，再弹回一点停住
  return S_HIT + VHIT * 0.075 * (1 - Math.exp(-q / 0.075)) - 0.34 * seg(q, 0.14, 0.42, ease.move);
}

// ───────── 颜色 ─────────
const RED = '#d8362a', BLUE = '#2763c8', YEL = '#f4b41c', GRN = '#2c9a58', WHITE = '#f6f0e2', DARK = '#2a2421', BEECH = '#c98b4c', GROOVE = '#8d5a2e';
// 按“中心点”摆一块（stage 里写的是底面中心）
const put = (a, kind, x, y, z, w, h, d, c, o) => a[kind](x, y - h / 2, z, w, h, d, c, o);

// 一节车：前后两个轮轴点落在轨道上，车身中心和朝向由这两点连线决定
function car(a, s, kind, dist) {
  const A = at(s + 1.25), B = at(s - 1.25), dx = A.x - B.x, dz = A.z - B.z, dy = A.y - B.y, run2 = Math.hypot(dx, dz);
  const f = [dx / run2, dz / run2], r = [-f[1], f[0]], yaw = turnOf(f[0], f[1]), pitch = Math.atan2(dy, run2);
  const base = (A.y + B.y) / 2 + DECK, cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2;
  const w = (l, u, side) => [cx + f[0] * l * Math.cos(pitch) + r[0] * side - f[0] * u * Math.sin(pitch), base + u * Math.cos(pitch) + l * Math.sin(pitch), cz + f[1] * l * Math.cos(pitch) + r[1] * side - f[1] * u * Math.sin(pitch)];
  const box = (l, u, side, sx, sy, sz, c, o = {}) => put(a, 'box', ...w(l, u, side), sx, sy, sz, c, { turn: yaw, tilt: [0, pitch], round: 0.12, gloss: 0.45, vary: 0, ...o });
  const lie = (l, u, side, dia, len, c, o = {}) => put(a, 'tube', ...w(l, u, side), dia, len, dia, c, { turn: yaw, tilt: [0, pitch - PI / 2], gloss: 0.5, vary: 0, ...o });   // 沿车身横放的圆柱
  const up = (l, u, side, dia, len, c, o = {}) => put(a, 'tube', ...w(l, u, side), dia, len, dia, c, { turn: yaw, tilt: [0, pitch], gloss: 0.5, vary: 0, ...o });
  // 轮子和轮上的一道黄辐条（看得出在滚）
  for (const l of [-1.2, 1.2]) for (const side of [-1, 1]) {
    put(a, 'tube', ...w(l, 0.56, side * 1.12), 1.12, 0.34, 1.12, DARK, { turn: yaw, tilt: [PI / 2, 0], gloss: 0.35, vary: 0 });
    put(a, 'box', ...w(l, 0.56, side * 1.31), 0.74, 0.16, 0.06, YEL, { turn: yaw, tilt: [0, -dist / 0.56], round: 0.02, vary: 0 });
    put(a, 'tube', ...w(l, 0.56, side * 1.33), 0.24, 0.08, 0.24, WHITE, { turn: yaw, tilt: [PI / 2, 0], vary: 0 });
  }
  lie(-2.12, 0.86, 0, 0.42, 0.34, DARK); lie(2.12, 0.86, 0, 0.42, 0.34, DARK);                       // 两头的磁扣
  if (kind === 'engine') {
    box(0, 0.93, 0, 3.9, 0.46, 1.84, DARK);
    lie(0.55, 1.98, 0, 1.68, 2.5, RED);
    lie(1.86, 1.98, 0, 1.74, 0.2, YEL);
    lie(1.99, 1.98, 0, 0.62, 0.1, WHITE);
    up(1.15, 3.22, 0, 0.58, 0.96, DARK); up(1.15, 3.78, 0, 0.86, 0.26, YEL);
    up(0.15, 2.9, 0, 0.66, 0.42, YEL);
    box(-1.2, 2.2, 0, 1.45, 2.14, 1.9, BLUE);
    for (const side of [-1, 1]) box(-1.2, 2.55, side * 0.96, 0.72, 0.72, 0.04, WHITE, { round: 0.02 });
    box(-1.2, 3.44, 0, 1.86, 0.34, 2.24, RED, { round: 0.14 });
    box(2.02, 0.86, 0, 0.3, 0.36, 2.0, YEL);
  } else {
    box(0, 1.02, 0, 3.7, 0.62, 1.96, kind === 'green' ? GRN : YEL);
    if (kind === 'green') {                                   // 装着三块积木
      box(-1.1, 1.92, 0, 0.98, 1.16, 1.5, RED); up(0.05, 1.94, 0, 1.06, 1.2, BLUE); box(1.18, 1.74, 0, 0.94, 0.8, 1.5, YEL);
      up(1.18, 2.34, 0, 0.56, 0.4, GRN);
    } else {                                                  // 装着一个大红球和两道栏板
      put(a, 'ball', ...w(0.05, 2.28, 0), 1.9, 1.9, 1.9, RED, { gloss: 0.7, vary: 0 });
      for (const l of [-1.62, 1.62]) box(l, 1.78, 0, 0.3, 0.92, 1.96, BLUE);
    }
  }
}

// ───────── 撞倒的一摞积木 ─────────
const CUBE = 1.62, STACK = [
  { c: BLUE, f: 1.9, r: 0.25, y: DECK, d: 0.34, up: 0.2, k: 0, yaw: 0.2 },
  { c: YEL, f: 3.6, r: -2.3, y: 0, d: 0.48, up: 1.3, k: 1, yaw: -0.5 },
  { c: RED, f: 5.5, r: 1.9, y: 0, d: 0.6, up: 2.0, k: 1, yaw: 0.7 },
  { c: GRN, f: 6.9, r: -0.5, y: DECK, d: 0.72, up: 2.6, k: 2, yaw: -0.3 },
];
const S_STACK = S_HIT + 2.45 + CUBE / 2;
function blocks(a, t) {
  const O = at(S_STACK), f = [O.fx, O.fz], r = [-f[1], f[0]], yaw = turnOf(f[0], f[1]);
  STACK.forEach((b, i) => {
    const y0 = DECK + i * CUBE, q = t - T_HIT - 0.012 * i, p = clamp(q / b.d), after = q - b.d;
    const slide = after > 0 ? 0.35 * (1 - Math.exp(-after / 0.1)) : 0, fw = b.f * p + slide, rt = b.r * p;
    let y = y0 + b.up * p + (b.y - y0 - b.up) * p * p;
    if (after > 0) y = b.y + (after < 0.2 ? (0.16 + i * 0.09) * Math.sin(after / 0.2 * PI) : 0);
    const roll = -p * b.k * PI / 2;
    const x = O.x + f[0] * fw + r[0] * rt, z = O.z + f[1] * fw + r[1] * rt, turn = yaw + b.yaw * p;
    put(a, 'box', x, y + CUBE / 2, z, CUBE, CUBE, CUBE, b.c, { turn, tilt: [0, roll], round: 0.2, gloss: 0.4, vary: 0 });
    // 积木顶面的圆点，跟着一起翻
    const u = [-Math.sin(roll), Math.cos(roll)], k = CUBE / 2 + 0.02;
    put(a, 'tube', x + Math.cos(turn) * u[0] * k, y + CUBE / 2 + u[1] * k, z - Math.sin(turn) * u[0] * k, 0.86, 0.05, 0.86, WHITE, { turn, tilt: [0, roll], vary: 0 });
  });
}

// ───────── 屋子：地板、轨道、桥、门洞、摆设 ─────────
function build(a) {
  a.box(5, -2.2, 0, 110, 2, 70, '#8a6a48', { vary: 0 });
  const WOOD = ['#e6c99c', '#dfc091', '#ebd1a6', '#d9b886'];
  for (let j = -9; j <= 9; j++) {
    const z = j * 3.6; let x = -52 + hash(j, 1) * 14, n = 0;
    while (x < 62) {
      const len = 14 + 10 * hash(j, n, 2), c = WOOD[Math.floor(hash(j, n, 3) * 4)];
      a.box(x + len / 2, -0.4, z, len - 0.07, 0.4, 3.53, c, { round: 0.05, gloss: 0.3, vary: 0.02 });
      for (let g = 0; g < 9; g++) {                           // 木纹
        const gl = 2 + 7 * hash(j, n, g, 5), gx = x + gl / 2 + (len - gl) * hash(j, n, g, 6);
        a.box(gx, -0.02, z - 1.6 + 3.2 * hash(j, n, g, 7), gl, 0.022, 0.035 + 0.07 * hash(j, n, g, 8), '#c49d6c', { round: 0, vary: 0.04 });
      }
      x += len; n++;
    }
  }
  // 轨道：一小段一小段的木条，两道走轮的槽
  for (let i = 0, s = 0.3; s < LEN - 0.3; i++, s += 0.42) {
    const A = at(s - 0.3), B = at(s + 0.3), M = at(s), yaw = turnOf(M.fx, M.fz), pitch = Math.atan2(B.y - A.y, 0.6), y = M.y + DECK / 2 + (i % 3) * 0.004, r = [-M.fz, M.fx];
    put(a, 'box', M.x, y, M.z, 0.64, DECK, 3.1, BEECH, { turn: yaw, tilt: [0, pitch], round: 0.02, gloss: 0.3, vary: 0 });
    for (const side of [-1.12, 1.12]) put(a, 'box', M.x + r[0] * side, y + DECK / 2, M.z + r[1] * side, 0.64, 0.03, 0.36, GROOVE, { turn: yaw, tilt: [0, pitch], round: 0, vary: 0 });
  }
  for (let s = 8; s < LEN; s += 9.5) { const M = at(s); put(a, 'box', M.x, M.y + DECK + 0.012, M.z, 0.09, 0.02, 3.06, '#7a4a24', { turn: turnOf(M.fx, M.fz), round: 0, vary: 0 }); }
  // 桥墩：叠起来的彩色积木和圆柱
  [[31.5, [BLUE]], [37, [RED, YEL]], [42.5, [GRN]]].forEach(([s, cs], k) => {
    const M = at(s), h = M.y, yaw = turnOf(M.fx, M.fz), n = cs.length, each = h / n;
    cs.forEach((c, i) => put(a, k === 1 && i ? 'tube' : 'box', M.x, each * (i + 0.5) - 0.02, M.z, 2.3, each - 0.04, 2.5, c, { turn: yaw, round: 0.14, gloss: 0.4 }));
  });
  // 门洞
  { const M = at(23.5), yaw = turnOf(M.fx, M.fz), r = [-M.fz, M.fx];
    for (const side of [-1, 1]) { const x = M.x + r[0] * side * 2.45, z = M.z + r[1] * side * 2.45; put(a, 'box', x, 2.5, z, 1.5, 5, 1.3, RED, { turn: yaw, round: 0.14, gloss: 0.4 }); put(a, 'tube', x, 5.35, z, 1.2, 0.7, 1.2, YEL, { gloss: 0.4 }); }
    put(a, 'box', M.x, 5.05, M.z, 1.3, 1.0, 6.0, BLUE, { turn: yaw, round: 0.14, gloss: 0.4 });
    put(a, 'box', M.x, 6.2, M.z, 1.3, 1.3, 3.4, GRN, { turn: yaw, top: [1, 0], round: 0.06, gloss: 0.3 }); }
  // 小房子
  const house = (x, z, turn, wall, roof, k = 1) => {
    put(a, 'box', x, 1.4 * k, z, 3.2 * k, 2.8 * k, 2.6 * k, wall, { turn, round: 0.14, gloss: 0.2 });
    put(a, 'box', x, 3.6 * k, z, 3.6 * k, 1.7 * k, 2.9 * k, roof, { turn, top: [1, 0], round: 0.06, gloss: 0.3 });
    for (const dx of [-0.75, 0.75]) put(a, 'box', x + Math.cos(turn) * dx * k + Math.sin(turn) * 1.31 * k, 1.5 * k, z - Math.sin(turn) * dx * k + Math.cos(turn) * 1.31 * k, 0.7 * k, 0.8 * k, 0.05, '#4a5f86', { turn, round: 0.02, gloss: 0.6 });
  };
  house(-13, -12.5, 0.25, WHITE, RED); house(-4.5, -12, -0.2, '#f0c9b4', BLUE, 0.85); house(9.5, -11, 0.15, WHITE, RED, 1.05); house(6.5, 1.0 - 9.5, -0.35, YEL, GRN, 0.6); house(17, 1.2, 0.4, WHITE, BLUE, 0.9);
  // 木头树
  const tree = (x, z, k, c) => { put(a, 'tube', x, 0.6 * k, z, 0.6 * k, 1.2 * k, 0.6 * k, GROOVE); put(a, 'box', x, 2.6 * k, z, 2.4 * k, 3 * k, 2.4 * k, c, { top: [0.06, 0.06], round: 0.1, gloss: 0.25 }); };
  [[-18, 1.5, 1.1, GRN], [-15, 3.2, 0.75, '#3fae62'], [-9, -12.5, 0.9, GRN], [2.2, -10.5, 1.2, '#3fae62'], [15, -11.5, 1.0, GRN], [29.5, -6, 1.15, GRN], [30, 3, 0.85, '#3fae62'], [18.5, 2.8, 0.65, GRN], [20.5, 12.5, 1.0, GRN], [-3, 4.6, 0.7, '#3fae62'], [13.5, 12.8, 0.7, '#3fae62']].forEach(([x, z, k, c]) => tree(x, z, k, c));
  // 圆地毯、皮球、套圈塔、散落的积木
  [[13, '#f2e6cf'], [10.8, '#e4604a'], [9, '#f2e6cf'], [7, '#3b86c4'], [5, '#f2e6cf']].forEach(([d, c], i) => put(a, 'tube', -11.5, 0.02 + i * 0.012, 8.5, d, 0.04, d, c, { vary: 0 }));
  put(a, 'ball', -10, 2.0, 8.2, 3.9, 3.9, 3.9, BLUE, { gloss: 0.7 }); put(a, 'tube', -10, 2.0, 8.2, 3.93, 0.5, 3.93, WHITE, { gloss: 0.6 });
  [[3.4, RED], [2.9, YEL], [2.4, GRN], [1.9, BLUE]].forEach(([d, c], i) => put(a, 'tube', 1.2, 0.34 + i * 0.66, 14.4, d, 0.66, d, c, { gloss: 0.5 })); put(a, 'ball', 1.2, 3.1, 14.4, 1.1, 1.1, 1.1, RED, { gloss: 0.6 });
  [[-17, -3, 0.4, YEL], [8.2, 12.6, 0.9, BLUE], [28.5, 10, -0.3, RED], [-1.5, -5.6, 0.5, RED], [13.5, 2.9, -0.6, YEL]].forEach(([x, z, turn, c]) => put(a, 'box', x, 0.75, z, 1.5, 1.5, 1.5, c, { turn, round: 0.2, gloss: 0.35 }));
  // 右边画外的窗框：只为了在地板上投下格子影
  const S = [0.74, 0.55, 0.39], C = [12 + S[0] * 46, S[1] * 46, 0 + S[2] * 46];
  for (const dz of [-27, -9, 9, 27]) a.box(C[0], C[1] - 24, C[2] + dz, 0.6, 48, 1.3, WHITE, { round: 0 });
  for (const dy of [-9.5, 4.5]) a.box(C[0], C[1] + dy, C[2], 0.6, 1.2, 70, WHITE, { round: 0 });
}

// ───────── 机位：跟着车走，末了停在积木那儿 ─────────
let AIM;
function aims() {
  AIM = []; let p = null;
  for (let i = 0; i <= Math.ceil(DUR * 120) + 8; i++) {
    const t = i / 120, A = at(sAt(t) - 1.5), E = at(S_STACK + 1.2), w = seg(t, 3.9, 5.5, ease.glide);
    const want = [lerp(A.x + A.fx * 1.6, E.x, w), lerp(A.y * 0.6, 0, w), lerp(A.z + A.fz * 1.6, E.z - 0.8, w)];
    p = p ? p.map((v, k) => v + (want[k] - v) * (1 - Math.exp(-(1 / 120) / 0.22))) : want;
    AIM.push(p);
  }
}
const cam = (t) => {
  const f = clamp(t * 120, 0, AIM.length - 1.001), i = Math.floor(f), m = AIM[i].map((v, k) => lerp(v, AIM[i + 1][k], f - i));
  const z = keys(t, [[0, 0.93], [1.6, 1.02], [3.4, 1.0], [5.0, 0.93], [6.2, 0.88]]);
  return { eye: [m[0] - 5.5 * z, m[1] + 22.5 * z, m[2] + 22 * z], at: [m[0], m[1] + 1.1, m[2]], fov: 28, blur: 0.17 };
};
const LIGHT = () => ({ dir: [0.74, 0.55, 0.39], sun: [3.3, 2.62, 1.85], sky: [0.6, 0.72, 0.98], ground: [0.56, 0.4, 0.26], top: [0.75, 0.82, 0.92], bottom: [0.95, 0.85, 0.68], night: 0, fog: 0 });

let ST;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '小火车', from: 0, to: DUR, what: '木头火车沿弯轨过桥、钻门洞、进急弯，撞倒积木塔', view: '全场、主角', hero: '小火车', cam: '跟随', why: '跟着车看它一节节顺着弯道转向' }],
  events: [{ t: 0.22, what: '开车' }, { t: 1.6, what: '上桥' }, { t: T_HIT, what: '撞上积木' }, { t: 5.7, what: '落定' }],
  async load() {
    solve(); aims();
    ST = stage(W, H, { radius: 66, center: [8, 0, 0], fps: FPS, wear: 0.035, fog: 0 });
    ST.fixed(build);
  },
  draw(ctx, t) {
    ST.shoot(ctx, t, {
      cam, light: LIGHT, finish: { exposure: 0.9, bloom: 0.06, vignette: 0.36, grain: 0.012 },
      moving: (u, a) => {
        const s = sAt(u), bump = u > T_HIT ? 0.24 * Math.sin(clamp((u - T_HIT) / 0.3) * PI) : 0;
        car(a, s, 'engine', s - S0); car(a, s - 4.55 + bump * 0.6, 'green', s - S0); car(a, s - 9.1 + bump, 'yellow', s - S0);
        blocks(a, u);
      },
    });
  },
};
