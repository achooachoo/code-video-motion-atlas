// 052 网络与关系传播：地板上一张多米诺的网。弹珠撞响第一块，总馆升旗后分两路，
// 分馆升旗后再各分两路，走到哪倒到哪。连线就是一排排骨牌，节点就是小房子。
import { seg, ease, keys, hash, clamp, spring } from '/kit/lib.js';
import { stage } from '/kit/stage.js';

const W = 1920, H = 1080, DUR = 4.5, GAP = 0.46, DH = 1.04, DT = 0.15, DW = 0.56;
const INK = { trunk: '#f2b418', north: '#e0442f', south: '#1f6fc4' };

// ── 网络：节点是房子，边是骨牌走的曲线 ─────────────────────────
const node = {
  R: [-7.6, 0], N: [-1.9, -2.9], S: [-1.9, 2.9],
  A: [5.8, -4.7], B: [6.6, -1.55], C: [6.6, 1.55], D: [5.8, 4.7],
};
const bez = (p0, p1, p2, p3, u) => { const a = 1 - u; return [0, 1].map((k) => a * a * a * p0[k] + 3 * a * a * u * p1[k] + 3 * a * u * u * p2[k] + u * u * u * p3[k]); };
const edgeDef = [
  ['R', 'N', [-6.5, -0.45], [-4.6, -0.5], [-4.8, -2.9], [-3.05, -2.9], INK.trunk, 0],
  ['R', 'S', [-6.5, 0.45], [-4.6, 0.5], [-4.8, 2.9], [-3.05, 2.9], INK.trunk, 0],
  ['N', 'A', [-0.8, -3.25], [1.4, -3.3], [1.6, -4.7], [4.75, -4.7], INK.north, 1],
  ['N', 'B', [-0.8, -2.55], [1.6, -2.4], [1.8, -1.55], [5.55, -1.55], INK.north, 1],
  ['S', 'C', [-0.8, 2.55], [1.6, 2.4], [1.8, 1.55], [5.55, 1.55], INK.south, 1],
  ['S', 'D', [-0.8, 3.25], [1.4, 3.3], [1.6, 4.7], [4.75, 4.7], INK.south, 1],
];
// 时间：总馆 0.55 秒收到并转发；分馆升旗后停 0.14 秒再转发
const T_HIT = 0.55, SPEED = [5.6, 6.2], arrive = { R: T_HIT };
const edges = edgeDef.map(([from, to, p0, p1, p2, p3, color, tier]) => {
  const pts = Array.from({ length: 201 }, (_, i) => bez(p0, p1, p2, p3, i / 200)), L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = L.at(-1), n = Math.floor(len / GAP) + 1, dom = [];
  for (let j = 0; j < n; j++) {
    const s = j * GAP; let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const a = pts[i - 1], b = pts[i], p = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1)), dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz);
    dom.push({ x: a[0] + dx * p, z: a[1] + dz * p, dir: [dx / d, dz / d], s });
  }
  return { from, to, color, tier, dom, len };
});
for (const tier of [0, 1]) for (const e of edges.filter((q) => q.tier === tier)) {
  const start = arrive[e.from] + (tier ? 0.24 : 0.1) + (e.to === 'D' || e.to === 'S' ? 0.05 : 0) + (e.to === 'B' || e.to === 'C' ? 0.02 : 0);
  e.start = start; e.dom.forEach((d, j) => { d.t = start + d.s / SPEED[tier]; d.last = j === e.dom.length - 1; });
  arrive[e.to] = e.dom.at(-1).t + 0.13;
}
const fall = (d, t) => {
  const u = t - d.t; if (u <= 0) return 0;
  const max = d.last ? 1.45 : 1.2, p = clamp(u / 0.2), b = u > 0.2 ? Math.sin(Math.min(1, (u - 0.2) / 0.16) * Math.PI) * 0.07 * (1 - clamp((u - 0.2) / 0.16)) : 0;
  return max * p * p - b;
};
const domino = (a, d, t, color) => {
  const th = fall(d, t), turn = Math.atan2(d.dir[0], d.dir[1]), c = Math.cos(th), s = Math.sin(th);
  // 绕前面底边倒下：先算中心转到哪里，再反推“底面中心”
  const cz = DT / 2 + (DH / 2) * s - (DT / 2) * c, cy = (DH / 2) * c + (DT / 2) * s;
  const x = d.x + d.dir[0] * cz, z = d.z + d.dir[1] * cz, y = cy - DH / 2;
  const o = { turn, tilt: [th, 0], round: 0.035, vary: 0 };
  a.box(x, y, z, DW, DH, DT, '#fbf5e6', { ...o, gloss: 0.18 });
  // 骨牌腰上一条色带，分得出是哪一路
  const off = (DH / 2 - 0.2 - 0.14 / 2 - 0.05), ny = off * c, nz = off * s;
  a.box(x + d.dir[0] * nz, y + ny + (DH - 0.14) / 2, z + d.dir[1] * nz, DW * 1.015, 0.2, DT * 1.08, color, { ...o, round: 0.02 });
};

// ── 房子：总馆、分馆、基层馆 ────────────────────────────────
const house = (a, key, t) => {
  const [x, z] = node[key], tier = key === 'R' ? 0 : key === 'N' || key === 'S' ? 1 : 2;
  const k = [1.3, 1.08, 0.9][tier], roof = tier === 0 ? INK.trunk : key === 'N' || key === 'A' || key === 'B' ? INK.north : INK.south;
  const on = t - arrive[key], bump = on > 0 ? Math.sin(clamp(on / 0.3) * Math.PI) * 0.14 : 0;
  a.tube(x, 0, z, 2.0 * k, 0.1, 2.0 * k, '#d8b47c', { gloss: 0.1 });
  a.box(x, 0.1 + bump, z, 1.25 * k, 0.82 * k, 1.0 * k, '#fdf3df', { round: 0.07 });
  a.box(x, 0.1 + 0.82 * k + bump, z, 1.5 * k, 0.72 * k, 1.22 * k, roof, { top: [1, 0], round: 0.05 });
  a.box(x, 0.1 + bump, z + 0.5 * k, 0.3 * k, 0.45 * k, 0.05, '#7a4a2a');
  for (const s of [-1, 1]) a.box(x + s * 0.38 * k, 0.42 * k + bump, z + 0.5 * k, 0.24 * k, 0.24 * k, 0.04, on > 0 ? '#ffd14d' : '#5d7486', { glow: on > 0 ? 0.55 : 0, gloss: 0.4 });
  // 收到了才升旗：旗子沿杆往上蹿，到顶弹一下
  const px = x + 0.78 * k, pz = z - 0.25 * k, top = 2.55 * k;
  a.tube(px, 0.1, pz, 0.08, top, 0.08, '#8d9aa5', { gloss: 0.6 }); a.ball(px, top + 0.08, pz, 0.15, 0.15, 0.15, '#e8c34a', { gloss: 0.8 });
  if (on > 0) {
    const up = clamp(spring(on, 2.2, 0.62), 0, 1.15), y = lerpY(0.4, top - 0.55 * k, up);
    for (let i = 0; i < 6; i++) {
      const u = i / 6, wave = Math.sin(t * 9 - u * 5.5) * 0.07 * u * k;
      a.box(px + 0.06 + u * 0.82 * k + 0.07 * k, y + wave * 0.6, pz + wave, 0.15 * k, 0.52 * k * (1 - u * 0.12), 0.05, roof, { glow: 0.12, round: 0.01 });
    }
  }
};
const lerpY = (a, b, p) => a + (b - a) * p;

// ── 房间：橡木地板和几件玩具 ─────────────────────────────────
const build = (a) => {
  a.box(0, -0.7, 0, 60, 0.6, 40, '#5e3a1f');
  const tones = ['#b47b45', '#a9713d', '#bd8550', '#a26a38', '#b98049'];
  for (let i = -16; i <= 16; i++) {
    let x = -26 + hash(i, 1) * 5;
    while (x < 26) { const L = 4 + hash(i, Math.round(x * 3)) * 5; a.box(x + L / 2, -0.1, i * 0.82, L - 0.04, 0.1, 0.79, tones[Math.floor(hash(i, Math.round(x * 7), 2) * 5)], { round: 0.012, vary: 0.07, gloss: 0.06 }); x += L; }
  }
  // 画面边上几块积木和一只陶杯，给大小做参照
  for (const [x, z, c, t] of [[-10.4, 4.4, '#2fa86b', 0.5], [-9.4, 5.5, '#e0442f', -0.3], [9.8, -5.6, '#f2b418', 0.2], [10.6, -4.4, '#1f6fc4', 0.9], [-9.8, -5.2, '#f08a3c', 0.4]]) a.box(x, 0, z, 1.0, 1.0, 1.0, c, { turn: t, round: 0.14, gloss: 0.25 });
  a.box(-9.7, 1.0, 4.9, 0.9, 0.9, 0.9, '#fdf3df', { turn: 0.3, round: 0.14 });
  a.tube(10, 0, 4.6, 1.8, 1.9, 1.8, '#2e7f86', { gloss: 0.55 }); a.tube(10, 1.75, 4.6, 1.5, 0.2, 1.5, '#5a3520', { gloss: 0.6 });
  for (let i = 0; i < 9; i++) { const q = -1.2 + (i / 8) * 2.4; a.ball(10.9 + Math.cos(q) * 0.55, 0.95 + Math.sin(q) * 0.55, 4.6, 0.28, 0.28, 0.28, '#2e7f86', { gloss: 0.55 }); }
};
const moving = (t, a) => {
  for (const e of edges) for (const d of e.dom) domino(a, d, t, e.color);
  for (const k of Object.keys(node)) house(a, k, t);
  // 触发：一颗红弹珠滚过来撞上总馆
  const u = seg(t, 0.0, T_HIT, (p) => p * (0.5 + 0.5 * p)), back = seg(t, T_HIT, T_HIT + 0.5, ease.arrive);
  const x = -11.6 + u * 2.9 - back * 0.45;
  a.ball(x, 0.0, 0.3, 0.72, 0.72, 0.72, '#d8321f', { gloss: 0.85 });
  a.ball(x + 0.2 * Math.cos(x * 2.8), 0.34 + 0.2 * Math.sin(-x * 2.8), 0.62, 0.14, 0.14, 0.14, '#fff2e0', { gloss: 0.9 });
};

// 镜头：先贴近总馆看弹珠撞上，随传递拉开看见整张网
const cam = (t) => {
  const k = seg(t, 0.5, 2.6, ease.glide);
  const at = [lerpY(-6.2, -0.35, k), lerpY(0.4, 0, k), lerpY(0.3, 0.45, k)];
  const d = lerpY(16, 29.5, k), pitch = lerpY(0.72, 0.9, k), yaw = lerpY(-0.3, -0.06, k);
  return { eye: [at[0] + Math.sin(yaw) * Math.cos(pitch) * d, at[1] + Math.sin(pitch) * d, at[2] + Math.cos(yaw) * Math.cos(pitch) * d], at, fov: 27, blur: lerpY(0.2, 0.28, k) };
};
const light = () => ({ dir: [-0.78, 0.55, 0.32], sun: [3.3, 2.8, 2.15], sky: [0.52, 0.63, 0.86], ground: [0.46, 0.33, 0.2], top: [0.6, 0.68, 0.8], bottom: [0.85, 0.72, 0.55], night: 0, fog: 0 });

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 1.6, what: '弹珠撞上总馆，总馆升旗，两路骨牌开始倒', view: '主角', cam: '停', why: '看清起点', hero: '总馆和弹珠' },
    { id: 'B', from: 1.6, to: 3.6, what: '两个分馆先后升旗，各自再分两路', view: '全场', cam: '拉远', why: '网慢慢露出来', hero: '整张网', carry: '同一排骨牌' },
    { id: 'C', from: 3.6, to: DUR, what: '四个基层馆依次升旗', view: '全场', cam: '停', why: '全部收到', hero: '整张网' },
  ],
  events: [{ t: T_HIT, what: '撞上' }, { t: arrive.N, what: '分馆收到' }, { t: arrive.B, what: '基层馆收到' }, { t: arrive.D, what: '最后一家' }],
  async load() {
    S = stage(W, H, { radius: 17, center: [0, 0, 0], fps: 24, samples: 48, wear: 0.05, look: { exposure: 0.92, bloom: 0.08, vignette: 0.28, grain: 0.012 } });
    S.fixed(build);
  },
  draw(ctx, t) { S.shoot(ctx, t, { cam, light, moving }); },
};
