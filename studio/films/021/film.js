// 021 跟随标注与引线：清晨水塘，半水上半水下。两条引线分别咬住翠鸟的眼睛和水里的小鱼，
// 翠鸟扎下去抓鱼，气泡一挡线就收回，鸟叼着鱼冲出水面时两条线重新咬住。
import { gl } from '/kit/gl.js';
import { clamp, lerp, ease, seg, keys, hash, noise, layer, smooth, poly, text, font } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.5;
const T_L = 1.45, T_IN = 1.98, T_GRAB = 2.55, T_OUT = 3.04, T_LAND = 4.45;
const TAU = Math.PI * 2;

// ───────── 时间样条：经过每个关键点，端点速度为零（[秒, 值]） ─────────
function spline(t, K) {
  if (t <= K[0][0]) return K[0][1];
  if (t >= K.at(-1)[0]) return K.at(-1)[1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], p = (t - a[0]) / h;
  const tan = (j) => { if (j <= 0 || j >= K.length - 1) return 0; const s0 = (K[j][1] - K[j - 1][1]) / (K[j][0] - K[j - 1][0]), s1 = (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]); if (s0 * s1 <= 0) return 0; return 2 / (1 / s0 + 1 / s1); };
  const m0 = tan(i) * h, m1 = tan(i + 1) * h, p2 = p * p, p3 = p2 * p;
  return a[1] * (2 * p3 - 3 * p2 + 1) + m0 * (p3 - 2 * p2 + p) + b[1] * (-2 * p3 + 3 * p2) + m1 * (p3 - p2);
}

// ───────── 水面：世界坐标 y = 0 是水面，着色器里是同一个公式 ─────────
const ENTRY = 60, EXIT = 150;
const IMP = [[ENTRY, T_IN, 17, 20], [EXIT, T_OUT, 26, 26]];
function wave(x, t) {
  let y = 3 * Math.sin(x * 0.012 + t * 2.2) + 2 * Math.sin(x * 0.031 - t * 3.1);
  for (const [x0, t0, A, C] of IMP) {
    const a = t - t0; if (a <= 0) continue;
    const d = Math.abs(x - x0), q = d - a * 520;
    y += A * Math.exp(-a * 1.7) * Math.cos(d * 0.05 - a * 17) * Math.exp(-q * q / 24200) * Math.min(1, a * 10);
    y += C * Math.exp(-a * 8) * Math.exp(-d * d / 4000) * Math.min(1, a * 14);
  }
  return y;
}

// ───────── 翠鸟的姿势 ─────────
const FOOT = [-4, 100];                                   // 鸟身坐标里，脚踩的那一点
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const PA = [-352, -397], PB = [538, -299];               // 两根枯枝上的落脚点
const angle = (t) => spline(t, [[0, -0.34], [0.5, -0.34], [0.82, 0.2], [1.18, 0.2], [1.4, -0.16], [1.62, 0.5], [1.86, 1.12], [2.16, 1.14], [2.55, 0.82], [2.74, -0.1], [2.92, -0.98], [3.2, -1.02], [3.55, -0.74], [3.98, -0.12], [4.28, -0.62], [4.45, -0.5], [4.66, -0.12], [4.95, -0.34], [6.5, -0.3]]);
// 枯枝受力：起飞后弹起来，落下时压下去
const dipA = (t) => (t < 1.22 ? 0 : t < T_L ? 16 * seg(t, 1.22, T_L) : 16 * Math.exp(-(t - T_L) * 3.2) * Math.cos((t - T_L) * 19) - 14 * Math.exp(-(t - T_L) * 3.4) * Math.sin((t - T_L) * 9));
const dipB = (t) => { const a = t - T_LAND; return a <= 0 ? 0 : 20 * (1 - Math.exp(-a * 8)) + 34 * Math.exp(-a * 3.4) * Math.sin(a * 15); };
const perchCenter = (P, dip, a) => { const f = rot(FOOT, a); return [P[0] - f[0], P[1] + dip - f[1]]; };

const C0 = perchCenter(PA, 16, angle(T_L)), C1 = perchCenter(PB, 0, angle(T_LAND));
const PX = [[T_L, C0[0]], [1.62, C0[0] + 50], [T_IN, -78], [2.3, -62], [T_GRAB, -36], [2.76, 22], [T_OUT, 108], [3.34, 225], [3.72, 352], [4.1, 448], [T_LAND, C1[0]]];
const PY = [[T_L, C0[1]], [1.62, C0[1] - 30], [T_IN, -186], [2.3, 50], [T_GRAB, 146], [2.76, 180], [T_OUT, -8], [3.34, -262], [3.72, -432], [4.1, -470], [T_LAND, C1[1]]];

function pose(t) {
  const ang = angle(t);
  let x, y;
  if (t <= T_L) [x, y] = perchCenter(PA, dipA(t) + 2 * Math.sin(t * 7), ang);
  else if (t >= T_LAND) { const s = t - T_LAND; [x, y] = perchCenter(PB, dipB(t), ang); x += 16 * Math.exp(-s * 8) * Math.sin(s * 12); }
  else { x = spline(t, PX); y = spline(t, PY); }
  // 翅膀：open 0 收拢，1 张开；flap 1 在上，-1 在下
  let open = 0, flap = 0;
  if (t > 1.34 && t < 1.84) { open = seg(t, 1.34, 1.46) * (1 - seg(t, 1.7, 1.84)); flap = Math.cos((t - 1.46) * 17); }
  if (t > 2.9 && t < 4.82) { open = seg(t, 2.94, 3.08) * (1 - seg(t, 4.6, 4.82)); flap = t < 4.2 ? Math.cos((t - 3.04) * TAU * 4.2) : lerp(Math.cos((4.2 - 3.04) * TAU * 4.2), 0.95, seg(t, 4.2, 4.34)) - 0.5 * seg(t, 4.45, 4.62); }
  // 抖水
  const sh = t > 5.18 && t < 5.62 ? Math.sin((t - 5.18) / 0.44 * Math.PI) : 0;
  if (sh > 0) { open = 0.55 * sh; flap = 0.6 + 0.4 * Math.sin(t * 70); }
  flap = Math.sign(flap) * Math.abs(flap) ** 0.45;
  return { x, y, ang: ang + 0.07 * sh * Math.sin(t * 62), open, flap, shake: sh, fish: t >= T_GRAB, stretch: keys(t, [[T_L, 0], [1.8, 1], [T_GRAB, 1], [2.9, 0.3], [3.3, 0]]) };
}
const local = (P, p) => { const q = rot([p[0] * (1 + 0.06 * P.stretch), p[1] * (1 - 0.06 * P.stretch)], P.ang); return [P.x + q[0], P.y + q[1]]; };
const EYE = [106, -76], TIP = [304, -46], HOLD = [288, -47];

// ───────── 小鱼 ─────────
const GRAB_AT = local(pose(T_GRAB), [290, -46]);
function fishPose(t) {
  if (t < T_GRAB) {
    const k = seg(t, 1.7, T_GRAB, (p) => p * p), x = GRAB_AT[0] + lerp(78 * Math.sin(t * 2.1 + 1.2) * 0.6 + 24, 0, k), y = GRAB_AT[1] + lerp(14 * Math.sin(t * 3.3), 0, k);
    const vx = Math.cos(t * 2.1 + 1.2), face = lerp(vx > 0 ? 1 : 1, 1, k);
    return { x, y, ang: 0.08 * Math.sin(t * 3.3 + 1) - 0.1 * k, wig: 1 + 2 * seg(t, 2.25, T_GRAB), s: 1, face, phase: t * 9 + 6 * seg(t, 2.25, T_GRAB) };
  }
  const P = pose(t), [x, y] = local(P, HOLD), a = t - T_GRAB;
  return { x, y, ang: P.ang + 1.32 + 0.16 * Math.sin(a * 23) * Math.exp(-a * 0.55), wig: 2.4 * Math.exp(-a * 0.5) + 0.5, s: 0.86, face: 1, phase: a * 21 };
}

// ───────── 镜头 ─────────
function camera(t) {
  const x = spline(t, [[0, -268], [0.5, -258], [1.34, -66], [1.5, -58], [T_IN, -18], [T_GRAB, 34], [3.0, 56], [3.5, 176], [4.45, 396], [5.3, 418], [6.5, 424]]);
  const y = spline(t, [[0, -372], [0.5, -366], [1.34, -138], [1.5, -132], [T_IN, -36], [T_GRAB, 92], [3.0, 66], [3.5, -168], [4.45, -296], [5.3, -312], [6.5, -314]]);
  const zoom = spline(t, [[0, 1.42], [0.5, 1.38], [1.34, 1.0], [1.5, 1.0], [T_IN, 1.06], [T_GRAB, 1.14], [3.0, 1.12], [3.5, 1.02], [4.45, 1.2], [5.3, 1.32], [6.5, 1.35]]);
  let sh = 0;
  for (const [, t0, A] of IMP) { const a = t - t0; if (a > 0) sh += A * 0.55 * Math.exp(-a * 9) * Math.sin(a * 68); }
  return { x, y: y + sh, zoom };
}
const toScreen = (C, p) => [(p[0] - C.x) * C.zoom + W / 2, (p[1] - C.y) * C.zoom + H / 2];
const applyCam = (g, C) => { g.translate(W / 2, H / 2); g.scale(C.zoom, C.zoom); g.translate(-C.x, -C.y); };

// ───────── 标注：引线尖端逐帧对准，标签用弹簧慢半拍跟上 ─────────
const SPRING_F = 1.35, SPRING_Z = 0.78, DT = 1 / 240;
const TRACKS = [
  { name: '翠鸟', ring: 33, w: 250, lock: 0.26, lost: [[T_IN + 0.04, T_OUT + 0.14]], park: [500, 290],   // 丢了以后挪到鸟要出水的左边等
    at: (t) => toScreen(camera(t), local(pose(t), EYE)),
    off: (t) => keys(t, [[0, [400, -92]], [1.0, [360, -96]], [1.45, [300, -112]], [T_OUT, [300, -112]], [T_OUT + 0.1, [-430, -90]], [4.45, [-500, -90]], [6.5, [-500, -90]]]) },
  { name: '小鱼', ring: 32, w: 250, lock: 1.3, lost: [[T_GRAB - 0.18, T_OUT + 0.4]], park: [1520, 440],   // 丢了以后挪到水面上方等
    at: (t) => { const f = fishPose(t), h = rot([50 * f.s, -4 * f.s], f.ang); return toScreen(camera(t), [f.x + h[0], f.y + h[1]]); },
    off: (t) => keys(t, [[0, [310, -6]], [T_OUT, [310, -6]], [T_OUT + 0.35, [210, 170]], [4.45, [130, 250]], [6.5, [130, 250]]]) },
];
const lostAt = (T, t) => T.lost.find(([a, b]) => t >= a && t < b);
function clampLabel(p, w) {
  let x = clamp(p[0], w / 2 + 48, W - w / 2 - 48), y = clamp(p[1], 100, H - 90);
  if (x + w / 2 > 1570 && y - 52 < 140) y = 192;                 // 右上角留给字标
  return [x, y];
}
function simulate() {
  const n = Math.ceil(DUR / DT) + 2, k = (TAU * SPRING_F) ** 2, c = 2 * SPRING_Z * TAU * SPRING_F;
  for (const T of TRACKS) T.path = new Float32Array(n * 2);
  const S = TRACKS.map((T) => { const a = T.at(0), o = T.off(0), g = clampLabel([a[0] + o[0], a[1] + o[1]], T.w); return { p: [...g], v: [0, 0], g }; });
  for (let i = 0; i < n; i++) {
    const t = i * DT;
    TRACKS.forEach((T, j) => {
      const s = S[j];
      const gone = lostAt(T, t);
      if (!gone) { const a = T.at(t), o = T.off(t); s.g = clampLabel([a[0] + o[0], a[1] + o[1]], T.w); }
      else if (T.park && t > gone[0] + 0.14) s.g = T.park;                       // 丢了目标：停在原地等
      for (let d = 0; d < 2; d++) { s.v[d] += (k * (s.g[d] - s.p[d]) - c * s.v[d]) * DT; s.p[d] += s.v[d] * DT; }
    });
    // 两块标签不许叠：靠得太近就上下顶开
    const [a, b] = S, ox = (TRACKS[0].w + TRACKS[1].w) / 2 + 16 - Math.abs(a.p[0] - b.p[0]), oy = 128 - Math.abs(a.p[1] - b.p[1]);
    if (ox > 0 && oy > 0 && t > TRACKS[1].lock) { const dir = a.p[1] <= b.p[1] ? 1 : -1, push = Math.min(oy, ox) * 0.08; a.p[1] -= dir * push; b.p[1] += dir * push; }
    TRACKS.forEach((T, j) => { const q = clampLabel(S[j].p, T.w); T.path[i * 2] = q[0]; T.path[i * 2 + 1] = q[1]; });
  }
}
const labelAt = (T, t) => { const f = clamp(t / DT, 0, DUR / DT), i = Math.floor(f), p = f - i; return [lerp(T.path[i * 2], T.path[i * 2 + 2], p), lerp(T.path[i * 2 + 1], T.path[i * 2 + 3], p)]; };

// ───────── 画鸟（预先画好几张部件） ─────────
const SS = 2.4;
const sprite = (name, x0, y0, w, h, draw) => ({ x0, y0, w, h, img: layer(name, w * SS, h * SS, (g) => { g.scale(SS, SS); g.translate(-x0, -y0); draw(g); }) });
const put = (g, s) => g.drawImage(s.img, s.x0, s.y0, s.w, s.h);
const pathOf = (pts) => smooth(pts, true);
function grad(g, x0, y0, x1, y1, stops) { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; }
function rad(g, x, y, r0, r1, stops) { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; }
function feather(g, x0, y0, x1, y1, w, c0, c1, edge) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  g.beginPath(); g.moveTo(x0, y0);
  g.bezierCurveTo(x0 + dx * 0.25 + nx * w * 0.7, y0 + dy * 0.25 + ny * w * 0.7, x0 + dx * 0.85 + nx * w * 0.62, y0 + dy * 0.85 + ny * w * 0.62, x1, y1);
  g.bezierCurveTo(x0 + dx * 0.85 - nx * w * 0.35, y0 + dy * 0.85 - ny * w * 0.35, x0 + dx * 0.25 - nx * w * 0.5, y0 + dy * 0.25 - ny * w * 0.5, x0, y0);
  g.fillStyle = grad(g, x0, y0, x1, y1, [[0, c0], [1, c1]]); g.fill();
  if (edge) { g.strokeStyle = edge; g.lineWidth = 1; g.stroke(); }
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + dx * 0.5 + nx * w * 0.1, y0 + dy * 0.5 + ny * w * 0.1, x1 - dx * 0.08, y1 - dy * 0.08);
  g.strokeStyle = 'rgba(2,14,30,.45)'; g.lineWidth = 0.9; g.stroke();
}
// 一片区域里按方向铺细羽丝
function barbs(g, path, box, n, seed, dirAt, colors, len, wid) {
  g.save(); g.clip(path); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = box[0] + hash(seed, i, 1) * box[2], y = box[1] + hash(seed, i, 2) * box[3], a = dirAt(x, y) + (hash(seed, i, 3) - 0.5) * 0.35, L = len * (0.6 + 0.8 * hash(seed, i, 4));
    g.strokeStyle = colors[Math.floor(hash(seed, i, 5) * colors.length)]; g.lineWidth = wid * (0.6 + 0.8 * hash(seed, i, 6));
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5 - 1.2, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  g.restore();
}
const BODY = [[152, -80], [134, -106], [100, -124], [60, -122], [28, -104], [2, -88], [-42, -68], [-96, -40], [-146, -10], [-176, 12], [-160, 30], [-118, 50], [-62, 70], [-8, 80], [44, 72], [86, 46], [108, 12], [120, -20], [146, -44]];
let BIRD;
function buildBird() {
  const tail = sprite('tail', -280, -30, 160, 110, (g) => {
    for (let i = 0; i < 6; i++) feather(g, -140 + i * 3, 4 + i * 5, -262 + i * 12, 22 + i * 9, 28, '#0d4f8f', i < 2 ? '#1f8fd0' : '#08264a', 'rgba(120,210,255,.35)');
    for (let i = 0; i < 4; i++) feather(g, -138, 6 + i * 4, -212 + i * 7, 16 + i * 7, 22, '#149ac4', '#0b4577');
  });
  const body = sprite('body', -200, -150, 540, 260, (g) => {
    const P = pathOf(BODY);
    // 底色：上蓝下橙
    g.save(); g.clip(P);
    g.fillStyle = grad(g, 0, -130, 0, 90, [[0, '#0f6f9e'], [0.45, '#0b5d93'], [1, '#08395f']]); g.fillRect(-200, -150, 420, 260);
    // 橙色胸腹
    const belly = pathOf([[128, -12], [100, -6], [62, -8], [22, 4], [-20, 22], [-70, 36], [-132, 36], [-170, 24], [-150, 60], [-60, 100], [50, 96], [120, 40]]);
    g.fillStyle = grad(g, 60, -20, -10, 95, [[0, '#ffa23c'], [0.45, '#ec7420'], [1, '#a93a0c']]); g.fill(belly);
    g.restore();
    g.save(); g.clip(P); barbs(g, belly, [-175, -10, 300, 110], 1500, 3, (x, y) => 2.55 + (y - 40) * 0.004, ['rgba(255,190,100,.55)', 'rgba(255,140,40,.6)', 'rgba(150,50,8,.45)', 'rgba(255,214,150,.35)'], 17, 1.7); g.restore();
    g.save(); g.clip(P);
    // 头顶
    const crown = pathOf([[156, -86], [134, -112], [98, -132], [52, -130], [12, -104], [-6, -80], [30, -70], [70, -86], [108, -96], [142, -82]]);
    g.fillStyle = grad(g, 40, -128, 90, -70, [[0, '#1a8fb8'], [1, '#0a4f7c']]); g.fill(crown);
    // 头顶和脸颊下的浅蓝横斑
    for (let i = 0; i < 90; i++) {
      const u = hash(i, 41), v = hash(i, 42), x = 8 + u * 132, y = -120 + v * 40 + Math.abs(x - 80) * 0.18;
      g.fillStyle = `rgba(${110 + 70 * hash(i, 43)},${225 + 25 * hash(i, 44)},255,${0.55 + 0.4 * hash(i, 45)})`;
      g.save(); g.translate(x, y); g.rotate(-0.35 + (x < 60 ? -0.3 : 0.15)); g.beginPath(); g.ellipse(0, 0, 4.6, 1.9, 0, 0, TAU); g.fill(); g.restore();
    }
    // 背上那道最亮的青色
    const back = pathOf([[12, -96], [-30, -82], [-90, -48], [-148, -14], [-184, 10], [-150, 14], [-96, -8], [-40, -38], [4, -62], [22, -80]]);
    g.fillStyle = grad(g, 10, -90, -170, 10, [[0, '#2ad8ea'], [0.55, '#22c4f0'], [1, '#1178c4']]); g.fill(back);
    g.restore();
    barbs(g, back, [-185, -100, 210, 120], 700, 5, () => 2.55, ['rgba(160,255,255,.7)', 'rgba(20,170,230,.8)', 'rgba(5,100,170,.5)', 'rgba(220,255,255,.55)'], 20, 1.5);
    barbs(g, crown, [-10, -135, 170, 70], 500, 7, () => 2.75, ['rgba(20,150,190,.6)', 'rgba(6,60,100,.55)', 'rgba(70,200,220,.35)'], 11, 1.3);
    g.save(); g.clip(P);
    // 颊纹（蓝）、眼先与耳羽（橙）、颈侧白斑、白喉
    g.fillStyle = grad(g, 150, -50, 20, -12, [[0, '#0a4670'], [1, '#1391bd']]);
    g.fill(pathOf([[152, -54], [118, -50], [80, -36], [40, -22], [6, -12], [24, -2], [66, -8], [110, -30], [150, -44]]));
    const ear = pathOf([[152, -74], [130, -68], [104, -60], [76, -66], [52, -60], [46, -46], [66, -38], [96, -44], [124, -54], [150, -60]]);
    g.fillStyle = grad(g, 60, -66, 130, -44, [[0, '#d9601a'], [1, '#ff9b34']]); g.fill(ear);
    g.fillStyle = grad(g, 10, -60, 50, -20, [[0, '#fffaf0'], [1, '#d9d2c4']]);
    g.fill(pathOf([[54, -54], [36, -58], [14, -48], [-6, -30], [10, -26], [30, -32], [48, -38]]));
    g.fillStyle = grad(g, 120, -46, 100, -6, [[0, '#fffdf6'], [1, '#cfc8bd']]);
    g.fill(pathOf([[154, -46], [130, -40], [104, -26], [72, -12], [60, -2], [88, -2], [116, -10], [132, -24], [152, -38]]));
    g.restore();
    barbs(g, ear, [44, -76, 110, 40], 130, 9, () => 2.9, ['rgba(255,200,110,.7)', 'rgba(170,70,10,.45)'], 12, 1.2);
    // 体积：左上受光，右下压暗，水面反上来一点冷光
    g.save(); g.clip(P);
    g.globalCompositeOperation = 'soft-light';
    g.fillStyle = rad(g, 0, -120, 10, 240, [[0, 'rgba(255,244,214,.95)'], [1, 'rgba(255,244,214,0)']]); g.fillRect(-200, -150, 420, 260);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = grad(g, -20, -40, 40, 95, [[0, 'rgba(255,255,255,0)'], [0.55, 'rgba(255,255,255,0)'], [1, 'rgba(60,40,90,.55)']]); g.fillRect(-200, -150, 420, 260);
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(120,205,255,.38)'; g.lineWidth = 12; g.filter = 'blur(5px)';
    g.beginPath(); g.moveTo(-130, 48); g.bezierCurveTo(-60, 78, 20, 90, 84, 46); g.stroke(); g.filter = 'none';
    g.restore();
    // 晨光勾边
    g.save(); g.clip(P); g.strokeStyle = 'rgba(255,226,170,.85)'; g.lineWidth = 7; g.filter = 'blur(2px)';
    g.beginPath(); g.moveTo(146, -88); g.bezierCurveTo(128, -126, 70, -138, 28, -104); g.bezierCurveTo(-30, -74, -90, -46, -176, 12); g.stroke(); g.filter = 'none'; g.restore();
    // 毛边：轮廓上挑出几根细羽
    for (let i = 0; i < BODY.length; i++) {
      const a = BODY[i], b = BODY[(i + 1) % BODY.length];
      if (a[0] > 118) continue;
      for (let k = 0; k < 9; k++) {
        const u = hash(i, k, 51), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), orange = y > 6 && x > -150;
        g.strokeStyle = orange ? 'rgba(236,122,32,.75)' : 'rgba(16,120,175,.75)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9 - 8 * hash(i, k, 52), y + (y > -20 ? 4 : -2) * hash(i, k, 53)); g.stroke();
      }
    }
    // 喙：上下两片
    const up = new Path2D('M140,-90 C170,-84 232,-64 308,-47 C264,-49 200,-52 150,-58 C144,-68 142,-80 140,-90 Z');
    const lo = new Path2D('M148,-58 C200,-52 258,-49 308,-46 C250,-38 188,-36 140,-38 C142,-46 145,-52 148,-58 Z');
    g.fillStyle = grad(g, 200, -86, 200, -50, [[0, '#4b4548'], [0.4, '#1b1618'], [1, '#0d0a0c']]); g.fill(up);
    g.fillStyle = grad(g, 150, -46, 290, -46, [[0, '#d8622a'], [0.45, '#5a241a'], [1, '#140d0d']]); g.fill(lo);
    g.strokeStyle = 'rgba(255,240,225,.75)'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(152, -83); g.quadraticCurveTo(208, -68, 272, -54); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(146, -58); g.quadraticCurveTo(220, -50, 306, -46.5); g.stroke();
    // 眼
    g.fillStyle = '#05202f'; g.beginPath(); g.ellipse(106, -76, 21, 18, 0, 0, TAU); g.fill();
    g.fillStyle = rad(g, 108, -76, 2, 15, [[0, '#050303'], [0.55, '#140a07'], [1, '#4a2412']]); g.beginPath(); g.arc(108, -76, 14.5, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(103.5, -81, 4.6, 0, TAU); g.fill();
    g.fillStyle = 'rgba(190,225,255,.7)'; g.beginPath(); g.arc(113, -71, 2.2, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,180,90,.9)'; g.beginPath(); g.ellipse(131, -76, 8, 4.6, -0.2, 0, TAU); g.fill();
  });
  const fold = sprite('fold', -220, -90, 300, 170, (g) => {
    // 初级飞羽、次级飞羽、覆羽三层
    for (let i = 0; i < 5; i++) feather(g, -50 - i * 6, -6 + i * 9, -206 + i * 17, 24 + i * 9, 25, '#0b3b70', '#06162e', 'rgba(70,170,235,.55)');
    for (let i = 0; i < 7; i++) feather(g, 6 - i * 9, -46 + i * 8, -126 - i * 4, -4 + i * 9.5, 30, '#1274b4', '#08305c', 'rgba(110,220,250,.5)');
    for (let i = 0; i < 9; i++) feather(g, 36 - i * 5, -50 + i * 6.4, -62 - i * 8, -28 + i * 8.6, 25, '#14a3c0', '#0b5590', 'rgba(150,240,250,.55)');
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) {
      const x = 50 - i * 12 - r * 9, y = -48 + i * 5.2 + r * 14;
      feather(g, x, y, x - 34, y + 13, 17, r < 2 ? '#1698bd' : '#106f9e', '#0b4a7c');
    }
    for (let i = 0; i < 44; i++) {
      const u = hash(i, 61), v = hash(i, 62), x = 40 - u * 110 - v * 26, y = -46 + u * 48 + v * 40;
      g.fillStyle = `rgba(${120 + 80 * hash(i, 63)},245,255,${0.6 + 0.35 * hash(i, 64)})`;
      g.save(); g.translate(x, y); g.rotate(2.75); g.beginPath(); g.ellipse(0, 0, 4.4, 1.8, 0, 0, TAU); g.fill(); g.restore();
    }
    feather(g, 56, -40, -46, -38, 20, '#1ec0d8', '#0e78b0', 'rgba(255,230,180,.6)');
  });
  const wingSprite = (name, far) => sprite(name, -270, -270, 320, 310, (g) => {
    const dim = far ? 0.72 : 1, C = (r, gg, b) => `rgb(${r * dim},${gg * dim},${b * dim})`, arm = (u) => [8 - 46 * u + 30 * Math.sin(u * 3.14) * 0.5, -6 - 96 * u];
    // 初级飞羽：从腕部扇开
    const wr = arm(1);
    for (let i = 9; i >= 0; i--) {
      const u = i / 9, a = (-86 - 68 * u) * Math.PI / 180, L = 168 - 56 * u * u + (i < 2 ? i * 8 - 16 : 0);
      feather(g, wr[0] - 6 * u, wr[1] + 12 * u, wr[0] + Math.cos(a) * L, wr[1] + Math.sin(a) * L, 27, C(18, 104, 178), C(5, 24, 52), 'rgba(80,190,245,.6)');
    }
    for (let i = 9; i >= 0; i--) {
      const u = i / 9, p = arm(u), a = (-176 + 18 * u) * Math.PI / 180, L = 108 + 16 * u;
      feather(g, p[0], p[1], p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L, 30, C(20, 122, 184), C(8, 44, 90), 'rgba(130,225,250,.45)');
    }
    for (let i = 10; i >= 0; i--) {
      const u = i / 10, p = arm(u), a = (-168 + 22 * u) * Math.PI / 180, L = 66;
      feather(g, p[0] + 4, p[1], p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L, 24, C(28, 190, 214), C(14, 100, 160), 'rgba(200,250,255,.35)');
    }
    for (let i = 0; i < 12; i++) { const u = i / 11, p = arm(u); feather(g, p[0] + 10, p[1] - 2, p[0] - 24, p[1] + 2 - 12 * u, 17, C(48, 215, 230), C(16, 130, 180)); }
  });
  BIRD = { tail, body, fold, wing: wingSprite('wing', false), wingFar: wingSprite('wingFar', true) };
}
function drawBird(g, P) {
  g.save();
  g.translate(P.x, P.y); g.rotate(P.ang); g.scale(1 + 0.06 * P.stretch, 1 - 0.06 * P.stretch);
  const wing = (s, dx, dy, k, tilt) => { g.save(); g.translate(dx, dy); const f = P.flap; g.rotate(tilt - 0.22 * f); g.scale(1.18 * k * P.open, 1.18 * k * (f >= 0 ? 0.3 + 0.82 * f : -0.28 + 0.68 * f)); put(g, s); g.restore(); };
  if (P.open > 0.02) wing(BIRD.wingFar, 34, -52, 0.98, 0.16);
  put(g, BIRD.tail);
  put(g, BIRD.body);
  if (P.open < 0.98) { g.save(); g.globalAlpha = 1 - clamp(P.open * 1.6); put(g, BIRD.fold); g.restore(); }
  if (P.open > 0.02) wing(BIRD.wing, 8, -36, 1.04, -0.04);
  g.restore();
}
function drawFeet(g, t) {
  const at = t <= T_L ? [PA[0], PA[1] + dipA(t)] : t >= T_LAND ? [PB[0], PB[1] + dipB(t)] : null;
  if (!at) return;
  g.save(); g.translate(...at); g.lineCap = 'round';
  for (const [dx, k] of [[-16, 0.85], [18, 1]]) {
    g.strokeStyle = k < 1 ? '#a8341c' : '#e4532c'; g.lineWidth = 9 * k; g.beginPath(); g.moveTo(dx - 2, -16); g.lineTo(dx + 1, -2); g.stroke();
    g.lineWidth = 6.5 * k;
    for (const [ex, ey] of [[20, 6], [12, 12], [-15, 8]]) { g.beginPath(); g.moveTo(dx, -3); g.quadraticCurveTo(dx + ex * 0.8, -5, dx + ex, ey); g.stroke(); }
    g.strokeStyle = 'rgba(255,200,160,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(dx - 2, -14); g.lineTo(dx, -5); g.stroke();
  }
  g.restore();
}

function drawFish(g, F) {
  const L = 156, N = 22;
  g.save(); g.translate(F.x, F.y); g.rotate(F.ang); g.scale(F.s * F.face, F.s);
  const mid = (u) => Math.sin(F.phase - u * 4.2) * (2 + 12 * u * u) * F.wig * 0.6;
  const half = (u) => 27 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.07)) ** 0.9 * (1 - 0.66 * u * u) + 1.5;
  const top = [], bot = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = L / 2 - u * L, y = mid(u); top.push([x, y - half(u)]); bot.push([x, y + half(u) * 0.92]); }
  // 尾鳍、背鳍、腹鳍
  const ty = mid(1), tx = -L / 2;
  g.fillStyle = '#f0873a';
  g.beginPath(); g.moveTo(tx + 8, ty); g.quadraticCurveTo(tx - 16, ty - 8, tx - 38, ty - 27 + mid(1.2) * 0.3); g.quadraticCurveTo(tx - 22, ty, tx - 38, ty + 27 + mid(1.2) * 0.3); g.quadraticCurveTo(tx - 14, ty + 8, tx + 8, ty); g.fill();
  g.beginPath(); g.moveTo(14, mid(0.4) - 24); g.quadraticCurveTo(-6, mid(0.5) - 52, -30, mid(0.62) - 18); g.fill();
  g.beginPath(); g.moveTo(8, mid(0.43) + 22); g.quadraticCurveTo(-12, mid(0.52) + 42, -18, mid(0.6) + 17); g.fill();
  const body = smooth([...top, ...bot.reverse()], true);
  g.fillStyle = grad(g, 0, -28, 0, 26, [[0, '#1c4258'], [0.34, '#5d8ea0'], [0.52, '#eaf6f7'], [0.75, '#cfdfe0'], [1, '#f7e3c8']]); g.fill(body);
  g.save(); g.clip(body);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.3;
  for (let r = -2; r <= 2; r++) for (let i = 1; i < 15; i++) { const u = i / 17 + (r & 1) * 0.02, x = L / 2 - u * L - 6, y = mid(u) + r * 8; g.beginPath(); g.arc(x, y, 5.5, 1.9, 4.4); g.stroke(); }
  g.strokeStyle = 'rgba(236,120,90,.8)'; g.lineWidth = 3.5; g.beginPath();
  for (let i = 3; i <= N - 2; i++) { const u = i / N; g[i === 3 ? 'moveTo' : 'lineTo'](L / 2 - u * L, mid(u) + 1); } g.stroke();
  g.strokeStyle = 'rgba(20,60,80,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(L / 2 - 22, mid(0.14), 20, -1.1, 1.1); g.stroke();
  g.restore();
  g.fillStyle = '#f6e7b0'; g.beginPath(); g.arc(L / 2 - 17, mid(0.1) - 6, 8.2, 0, TAU); g.fill();
  g.fillStyle = '#0a1418'; g.beginPath(); g.arc(L / 2 - 16, mid(0.1) - 6, 5, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(L / 2 - 18, mid(0.1) - 8, 1.8, 0, TAU); g.fill();
  g.restore();
}

// ───────── 景物 ─────────
// 枯枝：沿折线由粗到细，带树皮纹和一撮青苔
function branch(g, pts, w0, w1, seed) {
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 14; k++) {
    const u = k / 14, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    const cr = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u);
    P.push([cr(0), cr(1)]);
  }
  P.push(pts.at(-1));
  const n = P.length, L = [], R = [];
  P.forEach((p, i) => {
    const q = P[Math.min(n - 1, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, u = i / (n - 1);
    const w = lerp(w0, w1, u) / 2 * (1 + 0.16 * noise(i * 0.35, seed) + (noise(i * 0.11, seed + 3) > 0.45 ? 0.22 : 0));
    L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]);
  });
  const shape = poly([...L, ...R.reverse()]);
  g.fillStyle = '#43282a'; g.fill(shape);
  g.save(); g.clip(shape); g.lineCap = 'round';
  R.reverse();
  for (let k = 0; k < 9; k++) {
    const f = (k + 0.5) / 9;
    g.strokeStyle = k < 3 ? 'rgba(255,196,140,.55)' : k < 5 ? 'rgba(150,92,72,.6)' : 'rgba(24,12,18,.6)';
    g.lineWidth = 2.4; g.beginPath();
    const topSide = L[0][1] > R[0][1] ? R : L, botSide = topSide === R ? L : R;
    topSide.forEach((p, i) => { const q = botSide[i], v = f + 0.06 * noise(i * 0.22, seed + k), x = lerp(p[0], q[0], v), y = lerp(p[1], q[1], v); (i && hash(seed, k, i >> 3) > 0.22) ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
  }
  g.restore();
}
function branchA(g, t) {
  const d = dipA(t), bend = (p) => [p[0], p[1] + d * clamp((p[0] + 1100) / 750) ** 2];
  branch(g, [[-1120, -190], [-860, -262], [-640, -330], [-470, -366], [-352, -376], [-262, -386], [-205, -404]].map(bend), 74, 14, 2);
  branch(g, [[-560, -346], [-520, -300], [-460, -282], [-420, -250]].map(bend), 20, 5, 8);
  branch(g, [[-700, -310], [-690, -390], [-650, -430], [-640, -500]].map(bend), 18, 4, 12);
  for (const [x, y, s, a] of [[-642, -502, 1, -1.2], [-420, -248, 0.8, 0.7], [-206, -406, 0.55, -0.6]]) {
    const q = bend([x, y]);
    g.save(); g.translate(...q); g.rotate(a + 0.06 * Math.sin(t * 2 + x)); g.scale(s, s);
    feather(g, 0, 0, 66, 6, 36, '#d9892a', '#a8431c', 'rgba(255,214,140,.6)'); g.restore();
  }
}
function branchB(g, t) {
  const d = dipB(t), bend = (p) => [p[0], p[1] + d * clamp((300 - p[1]) / 590) ** 2];
  branch(g, [[860, 640], [800, 300], [716, 20], [640, -170], [566, -264], [496, -300], [430, -318]].map(bend), 62, 13, 21);
  branch(g, [[668, -112], [742, -190], [760, -262], [806, -320]].map(bend), 17, 4, 25);
}
// 香蒲：叶和棒
function reeds(g, x0, baseY, n, spread, hgt, seed, colors, t, sway) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (hash(seed, i, 1) - 0.5) * spread, h = hgt * (0.55 + 0.5 * hash(seed, i, 2)), lean = (hash(seed, i, 3) - 0.5) * 0.55 * h + sway * Math.sin(t * 1.5 + i * 1.7) * h * 0.02, w = 9 + 9 * hash(seed, i, 4);
    g.fillStyle = colors[i % colors.length];
    g.beginPath(); g.moveTo(x - w / 2, baseY); g.quadraticCurveTo(x - w / 2 + lean * 0.1, baseY - h * 0.6, x + lean, baseY - h); g.quadraticCurveTo(x + w / 2 + lean * 0.25, baseY - h * 0.55, x + w / 2, baseY); g.fill();
    if (i % 3 === 0) {
      const tx = x + lean * 0.45, ty = baseY - h * 1.04, a = Math.atan2(h, lean * 0.7) - Math.PI / 2;
      g.strokeStyle = colors[i % colors.length]; g.lineWidth = 6; g.beginPath(); g.moveTo(x, baseY); g.quadraticCurveTo(x, baseY - h * 0.6, tx, ty); g.stroke();
      g.save(); g.translate(tx, ty); g.rotate(a * 0.9);
      g.fillStyle = grad(g, -15, 0, 15, 0, [[0, '#a85e30'], [0.35, '#7a3d20'], [1, '#3a1c16']]); g.beginPath(); g.roundRect(-14, -8, 28, 108, 14); g.fill();
      g.strokeStyle = '#c99a52'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, -54); g.stroke(); g.restore();
    }
  }
}
let SPR;
function buildScenery() {
  const blurred = (name, w, h, blur, draw) => layer(name, w, h, (g) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); g.filter = `blur(${blur}px)`; g.drawImage(c, 0, 0); });
  SPR = {
    mid: blurred('midReeds', 700, 760, 5, (g) => reeds(g, 350, 740, 30, 430, 620, 71, ['#b4774a', '#8d5540', '#c99456', '#76453f'], 0, 0)),
    mid2: blurred('midReeds2', 560, 600, 7, (g) => reeds(g, 280, 590, 22, 330, 470, 77, ['#9a6350', '#7b4c4a', '#b58258'], 0, 0)),
    nearL: blurred('nearL', 700, 900, 13, (g) => reeds(g, 230, 900, 16, 320, 700, 91, ['#3a1f2c', '#4d2a26', '#2a1622'], 0, 0)),
    nearR: blurred('nearR', 620, 800, 14, (g) => reeds(g, 390, 800, 13, 280, 620, 97, ['#3a1f2c', '#54302a', '#2a1622'], 0, 0)),
    bed: layer('bed', 2800, 620, (g) => {
      const cols = [['#c99a62', '#5f4330'], ['#8d97a0', '#343f4d'], ['#b0664a', '#4e2a28'], ['#d6c09a', '#6d5a46'], ['#6f7f86', '#25323c']];
      for (let row = 0; row < 7; row++) for (let i = 0; i < 46 - row * 3; i++) {
        const k = row * 100 + i, r = (20 + row * 10) * (0.55 + 0.9 * hash(k, 1)), x = (i + hash(k, 2)) * (2800 / (46 - row * 3)), y = 170 + row * 66 + hash(k, 3) * 40 + 34 * noise(x * 0.004, 5), c = cols[Math.floor(hash(k, 4) * cols.length)];
        g.fillStyle = 'rgba(2,14,24,.5)'; g.beginPath(); g.ellipse(x + 6, y + r * 0.34, r * 1.14, r * 0.55, 0, 0, TAU); g.fill();
        g.fillStyle = rad(g, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.5, [[0, c[0]], [1, c[1]]]);
        g.beginPath(); g.ellipse(x, y, r * 1.12, r * 0.68, (hash(k, 5) - 0.5) * 0.5, 0, TAU); g.fill();
        for (let s = 0; s < 14; s++) { g.fillStyle = s & 1 ? 'rgba(255,240,210,.22)' : 'rgba(20,12,10,.25)'; g.beginPath(); g.arc(x + (hash(k, s, 6) - 0.5) * r * 1.6, y + (hash(k, s, 7) - 0.5) * r * 0.8, 1.5 + 2 * hash(k, s, 8), 0, TAU); g.fill(); }
      }
    }),
  };
}
function weeds(g, t, x0, n, spread, hgt, seed, colors) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (hash(seed, i, 1) - 0.5) * spread, h = hgt * (0.45 + 0.7 * hash(seed, i, 2)), w = 14 + 16 * hash(seed, i, 3), base = 640 + 60 * hash(seed, i, 4);
    const P = [], Q = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10, sx = x + Math.sin(t * 1.3 + i + u * 2.6) * 26 * u + (hash(seed, i, 5) - 0.5) * 90 * u * u, y = base - h * u, ww = w * (1 - u * 0.9) * (0.7 + 0.3 * Math.sin(u * 9 + i));
      P.push([sx - ww / 2, y]); Q.push([sx + ww / 2, y]);
    }
    g.fillStyle = colors[i % colors.length]; g.fill(smooth([...P, ...Q.reverse()], true));
  }
}

// ───────── 水花、气泡、水滴 ─────────
function splash(g, t, x0, t0, k) {
  const a = t - t0; if (a <= 0 || a > 1.9) return;
  g.save(); g.lineCap = 'round';
  // 皇冠状水舌
  const up = Math.sin(clamp(a / 0.5) * Math.PI);
  if (up > 0.01) for (let i = 0; i < 17; i++) {
    const u = i / 16 - 0.5, bx = x0 + u * (90 + 250 * Math.sqrt(a)) * k, h = (60 + 110 * hash(t0, i, 1)) * up * k * (1 - Math.abs(u) * 0.7), lean = u * 130 * (0.4 + a * 2), w = (12 + 9 * hash(t0, i, 2)) * k;
    const tip = [bx + lean, wave(bx, t) - h];
    g.fillStyle = grad(g, bx, wave(bx, t), tip[0], tip[1], [[0, 'rgba(214,240,255,.9)'], [0.7, 'rgba(236,250,255,.55)'], [1, 'rgba(255,255,255,.9)']]);
    g.beginPath(); g.moveTo(bx - w, wave(bx, t) + 3); g.quadraticCurveTo(bx + lean * 0.1, wave(bx, t) - h * 0.55, tip[0] - 2, tip[1]); g.quadraticCurveTo(bx + lean * 0.5 + 3, wave(bx, t) - h * 0.45, bx + w, wave(bx, t) + 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(tip[0], tip[1], 3.2 * k * up, 0, TAU); g.fill();
  }
  // 抛出去的水滴：画成顺着速度的短线
  for (let i = 0; i < 150; i++) {
    const d = a - 0.06 * hash(t0, i, 3); if (d <= 0) continue;
    const ang = -Math.PI / 2 + (hash(t0, i, 4) - 0.5) * 2.1, v = (170 + 720 * hash(t0, i, 5) ** 1.6) * k, vx = Math.cos(ang) * v * 0.85, vy = Math.sin(ang) * v;
    const at = (s) => [x0 + (hash(t0, i, 6) - 0.5) * 70 * k + vx * s, -4 + vy * s + 800 * s * s];
    const p = at(d), q = at(Math.max(0, d - 0.022)); if (p[1] > 8) continue;
    const r = (1.2 + 4.2 * hash(t0, i, 7) ** 2) * k;
    g.strokeStyle = `rgba(232,248,255,${0.9 * clamp(1.4 - d)})`; g.lineWidth = r; g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke();
    if (r > 3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] - r * 0.15, p[1] - r * 0.15, r * 0.3, 0, TAU); g.fill(); }
  }
  // 水面白沫
  const f = Math.exp(-a * 2.6);
  for (let i = 0; i < 46; i++) { const x = x0 + (hash(t0, i, 8) - 0.5) * (130 + 320 * a) * k; g.fillStyle = `rgba(255,255,255,${0.75 * f * hash(t0, i, 9)})`; g.beginPath(); g.ellipse(x, wave(x, t) - 2, 4 + 12 * hash(t0, i, 10), 2 + 4 * hash(t0, i, 11) * f, 0, 0, TAU); g.fill(); }
  g.restore();
}
// 鸟身上滴下来的水：每一滴从“生出那一刻”鸟的位置往下落
function drips(g, t) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 170; i++) {
    const born = i < 110 ? T_OUT + 0.02 + (i / 110) ** 1.5 * 2.4 : 5.2 + ((i - 110) / 60) * 0.4;
    const a = t - born; if (a <= 0 || a > 0.9) continue;
    const P = pose(born), P2 = pose(born - 0.02), o = local(P, [-150 + 250 * hash(i, 71), 20 + 55 * hash(i, 72)]);
    let vx = (P.x - P2.x) / 0.02 * 0.45, vy = (P.y - P2.y) / 0.02 * 0.45;
    if (i >= 110) { const d = -Math.PI * hash(i, 73) * 1.3 + 0.2, v = 240 + 300 * hash(i, 74); vx = Math.cos(d) * v; vy = Math.sin(d) * v; o[1] -= 70; }
    const at = (s) => [o[0] + vx * s, o[1] + vy * s + 800 * s * s], p = at(a), q = at(Math.max(0, a - 0.02));
    if (p[1] > 0) continue;
    g.strokeStyle = `rgba(228,246,255,${0.85 * clamp((0.9 - a) * 3)})`; g.lineWidth = 2 + 3.6 * hash(i, 75) ** 2; g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke();
  }
  g.restore();
}
function bubble(g, x, y, r, al) {
  g.fillStyle = `rgba(190,232,250,${0.3 * al})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = `rgba(228,250,255,${0.85 * al})`; g.lineWidth = Math.max(1, r * 0.14); g.stroke();
  g.fillStyle = `rgba(255,255,255,${0.95 * al})`; g.beginPath(); g.arc(x - r * 0.33, y - r * 0.36, r * 0.24, 0, TAU); g.fill();
}
function bubbles(g, t) {
  // 入水后拖出的气泡柱
  for (let i = 0; i < 440; i++) {
    const born = T_IN - 0.02 + (i / 440) ** 1.15 * (T_OUT - T_IN), a = t - born; if (a <= 0 || a > 2.2) continue;
    const P = pose(born), o = local(P, [-200 + 300 * hash(i, 81), -70 + 120 * hash(i, 82)]); if (o[1] < 6) continue;
    const r = 2.5 + 17 * hash(i, 83) ** 2.4, spread = 1 - Math.exp(-a * 6);
    const x = o[0] + (hash(i, 84) - 0.5) * 120 * spread + 7 * Math.sin(a * 9 + i), y = o[1] + (hash(i, 85) - 0.5) * 80 * spread - (70 + r * 9) * a * a * 0.7 - 24 * a;
    if (y < wave(x, t) + r) continue;
    bubble(g, x, y, r * (0.7 + 0.3 * Math.min(1, a * 5)), clamp((2.2 - a) * 1.6) * clamp(a * 14));
  }
  // 裹在身上的气泡团：引线就是被它挡丢的
  const cover = seg(t, T_IN - 0.02, T_IN + 0.14) * (1 - seg(t, T_OUT - 0.14, T_OUT + 0.02));
  if (cover > 0) {
    const P = pose(t);
    for (let i = 0; i < 190; i++) {
      const u = hash(i, 91), front = i < 34, o = local(P, front ? [40 + 190 * u, -76 + (hash(i, 92) - 0.5) * 150 * (1 - u * 0.5)] : [-200 + 250 * u, (hash(i, 92) - 0.5) * 210]);
      const x = o[0] + 12 * Math.sin(t * 17 + i * 2.3), y = o[1] + 12 * Math.cos(t * 13 + i * 1.7);
      if (y < wave(x, t) + 6) continue;
      bubble(g, x, y, 3 + 15 * hash(i, 93) ** 2.2, cover * (0.4 + 0.4 * hash(i, 94)));
    }
  }
  // 水里一直有的几串小泡
  for (let i = 0; i < 46; i++) { const x = -700 + 1700 * hash(i, 95), y = 640 - ((t * (26 + 30 * hash(i, 96)) + 700 * hash(i, 97)) % 620); bubble(g, x + 6 * Math.sin(t * 3 + i), y, 1.8 + 3.5 * hash(i, 98), 0.7); }
}

// ───────── 天、远岸、水：着色器 ─────────
const SHADER = `
uniform vec2 R; uniform vec3 cam; uniform float T; uniform sampler2D U; uniform vec4 imp0,imp1; out vec4 o;
float h2(vec2 p){ uvec2 q=uvec2(ivec2(p)+32768)*uvec2(1597334677u,3812015801u); uint n=(q.x^q.y)*1597334677u; return float(n)/4294967295.; }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.13)*.28+vn(p*4.41)*.17; }
float ring(vec4 I,float x){ float a=T-I.y; if(a<=0.) return 0.; float d=abs(x-I.x), q=d-a*520.;
  return I.z*exp(-a*1.7)*cos(d*.05-a*17.)*exp(-q*q/24200.)*min(1.,a*10.) + I.w*exp(-a*8.)*exp(-d*d/4000.)*min(1.,a*14.); }
float wave(float x){ return 3.*sin(x*.012+T*2.2)+2.*sin(x*.031-T*3.1)+ring(imp0,x)+ring(imp1,x); }
vec3 bokeh(vec2 p,float cell,float seed,float rad){ vec2 g=floor(p/cell); vec3 c=vec3(0);
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 k=g+vec2(i,j); float a=h2(k+seed); if(a<.66) continue; vec2 m=(k+vec2(h2(k+seed+7.),h2(k+seed+13.)))*cell; float r=rad*(.4+h2(k+seed+19.)); float d=length(p-m);
    c+=vec3(1.,.78,.48)*(smoothstep(r,r*.8,d)*(.7+.5*smoothstep(r*.55,r*.95,d)))*(a-.66)*(.75+.25*sin(T*1.7+a*40.)); } return c; }
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec2 w=cam.xy+(px-R*.5)/cam.z; float z=cam.z;
  float yl=wave(w.x), ys=(yl-cam.y)*z+R.y*.5, up=ys-px.y, dd=(w.y-yl);
  float fz=1.+(z-1.)*.35, fx=(px.x-R.x*.5)/fz+cam.x*.22;
  vec3 col;
  if(up>0.){
    float k=up/(900.*fz);
    col=mix(vec3(1.,.80,.56),vec3(.91,.62,.58),smoothstep(.02,.28,k)); col=mix(col,vec3(.52,.50,.70),smoothstep(.24,.62,k)); col=mix(col,vec3(.24,.34,.55),smoothstep(.55,1.15,k));
    vec2 sp=vec2(fx*fz+R.x*.5-cam.x*.0,px.y); float sun=length((px-vec2(420.-cam.x*.08,ys-250.*fz))*vec2(1.,1.15));
    col+=vec3(1.,.74,.42)*(.55*exp(-sun*sun/90000.)+.22*exp(-sun/520.)) + vec3(1.,.94,.78)*.55*smoothstep(70.,48.,sun);
    float cl=fbm(vec2(fx*.0022+T*.012,up*.009)); col=mix(col,vec3(1.,.78,.66),smoothstep(.55,.8,cl)*.45*smoothstep(.12,.3,k));
    // 远岸两层树影，虚焦
    float u1=up/fz-62.;
    float h1=92.+150.*fbm(vec2(fx*.0042+3.,1.))+26.*vn(vec2(fx*.035,2.));
    col=mix(col,mix(vec3(.60,.40,.52),vec3(.93,.62,.52),smoothstep(70.,0.,u1)),smoothstep(16.,-16.,u1-h1));
    float h3=30.+150.*pow(fbm(vec2(fx*.0066+11.,4.)),1.6)+18.*vn(vec2(fx*.06,7.));
    vec3 tree=mix(vec3(.24,.14,.27),vec3(.52,.27,.30),fbm(vec2(fx*.02,u1*.03)));
    tree+=vec3(.55,.25,.08)*smoothstep(22.,2.,abs(u1-h3+9.))*.5;
    col=mix(col,tree,smoothstep(11.,-11.,u1-h3+14.*(vn(vec2(fx*.05,u1*.05))-.5)));
    col+=bokeh(vec2(fx,up/fz),104.,5.,21.)*.55*smoothstep(420.,120.,up/fz)*smoothstep(30.,90.,up/fz);
    // 远处水面：岸下的一条，倒着树影，闪碎光
    if(u1<0.){ float d=-u1/62.; float rf=fbm(vec2(fx*.01+sin(u1*.32+T*2.)*.25,u1*.16-T*.5));
      col=mix(vec3(.50,.32,.40),vec3(.98,.66,.46),smoothstep(.35,.72,rf)); col=mix(col,vec3(.25,.38,.52),smoothstep(.45,1.,d));
      float gl=smoothstep(.80,.95,vn(vec2(fx*.05+T*.7,u1*.45))); col+=vec3(1.,.84,.6)*gl*.75*(1.-d*.6); }
    col+=vec3(1.,.72,.55)*.2*exp(-abs(u1)/26.);
  } else {
    col=mix(vec3(.10,.56,.64),vec3(.03,.27,.43),smoothstep(10.,300.,dd)); col=mix(col,vec3(.012,.09,.18),smoothstep(260.,780.,dd));
    float sx=w.x+w.y*.42; float ray=pow(fbm(vec2(sx*.011+T*.16,T*.11)),3.)*2.2+pow(fbm(vec2(sx*.031-T*.22,3.)),4.)*1.4;
    col+=vec3(.42,.86,.82)*ray*.55*exp(-max(dd,0.)/360.);
    col+=vec3(.05,.12,.14)*fbm(vec2(w.x*.006+T*.05,w.y*.006));
    vec2 wob=vec2(sin(w.y*.034+T*2.6)+.6*sin(w.x*.021+w.y*.05-T*1.9), .5*sin(w.x*.027+T*2.2))*3.4*z*smoothstep(0.,40.,dd);
    vec4 t=texture(U,(px+wob)/R);
    vec2 cw=w*vec2(.021,.034)+vec2(fbm(w*.012+T*.23),fbm(w*.012-T*.19))*2.4;
    float ca=pow(1.-abs(vn(cw)-.5)*2.,7.);
    vec3 obj=mix(t.rgb,col,.10+.34*smoothstep(40.,720.,dd));
    obj+=vec3(.55,.95,.85)*ca*.34*exp(-max(dd,0.)/560.)*(.35+dot(t.rgb,vec3(.33)));
    col=mix(col,obj,t.a);
    col+=vec3(.35,.75,.75)*ray*.10*exp(-max(dd,0.)/300.);
    // 从水下看到的水面：一条晃动的亮带
    float s=(1.-smoothstep(0.,58.,dd))*step(0.,dd); float rip=fbm(vec2(w.x*.018+sin(dd*.2+T*3.)*.35,dd*.11-T*1.3));
    col=mix(col,mix(vec3(.05,.33,.42),vec3(.80,.95,.90),smoothstep(.46,.76,rip)),s*.72);
    // 打在石头上的光斑
    col+=vec3(.5,.9,.8)*ca*.07*smoothstep(380.,560.,w.y);
  }
  float e=px.y-ys;
  col=mix(col,vec3(.015,.15,.22),smoothstep(3.,6.,e)*smoothstep(17.,6.,e)*.72);
  col=mix(col,vec3(1.,.95,.86),smoothstep(4.2,1.2,abs(e-.5))*.92);
  vec2 q=px/R-.5; col*=1.-.42*dot(q,q);
  col+=(h2(px+fract(T)*913.)-.5)*.018;
  o=vec4(col,1.);
}`;
let G, PROG, UNDER, UG, TEX;

// ───────── 引线和标签 ─────────
const INK = 'rgba(8,22,34,.55)';
function line2(g, pts, w = 5) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = w + 5; g.stroke(poly(pts, false));
  g.strokeStyle = '#fffdf6'; g.lineWidth = w; g.stroke(poly(pts, false));
}
const cut = (pts, u) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const s = u * L.at(-1), q = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (L[i] <= s) q.push(pts[i]); else { const p = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); q.push([lerp(pts[i - 1][0], pts[i][0], p), lerp(pts[i - 1][1], pts[i][1], p)]); break; } } return q; };
function leader(T, box, tip) {
  const [x, y] = box, hw = T.w / 2;
  let a, b;
  if (tip[0] > x + hw + 30) { a = [x + hw, y]; b = [Math.min(x + hw + 46, (x + hw + tip[0]) / 2), y]; }
  else if (tip[0] < x - hw - 30) { a = [x - hw, y]; b = [Math.max(x - hw - 46, (x - hw + tip[0]) / 2), y]; }
  else { const s = tip[1] > y ? 1 : -1; a = [x, y + s * 48]; b = [x, y + s * 74]; }
  const d = Math.hypot(tip[0] - b[0], tip[1] - b[1]) || 1, k = Math.max(0, d - T.ring) / d;
  return [a, b, [b[0] + (tip[0] - b[0]) * k, b[1] + (tip[1] - b[1]) * k]];
}
function reticle(g, p, r, t, al) {
  g.save(); g.globalAlpha *= al; g.translate(...p);
  g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
  g.strokeStyle = '#fffdf6'; g.lineWidth = 5; g.stroke();
  for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); line2(g, [[r + 7, 0], [r + 17, 0]], 4); g.restore(); }
  g.restore();
}
function hud(ctx, time) {
  const t = Math.round(time * FPS) / FPS;                    // 同一帧里的几次曝光都画在同一处，字不拖影
  for (const T of TRACKS) {
    if (t < T.lock - 0.16) continue;
    const box = labelAt(T, t), lost = lostAt(T, t), appear = seg(t, T.lock - 0.16, T.lock, ease.arrive);
    // 丢失前最后一眼的位置
    const tip = T.at(lost ? lost[0] : t);
    // 尖端走过的点迹
    if (!lost && T === TRACKS[0] && ((t > T_L && t < T_IN + 0.04) || (t > T_OUT + 0.3 && t < 3.72))) for (let k = 1; k <= 16; k++) {
      const s = t - k * 0.026; if (s < T.lock || lostAt(T, s)) break;
      const p = T.at(s), d = Math.hypot(p[0] - tip[0], p[1] - tip[1]); if (d < T.ring + 14) continue;
      const al = 1 - k / 17, r = 9 * (1 - k / 24); ctx.fillStyle = `rgba(8,22,34,${0.5 * al})`; ctx.beginPath(); ctx.arc(p[0], p[1], r + 2.5, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,253,246,${al})`; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
    }
    const pts = leader(T, box, tip);
    let u = 1, ring = 1, big = 1, flash = 0;
    const re = T.lost.find(([, b]) => t >= b), from = re ? re[1] : T.lock;
    if (lost) { u = 1 - seg(t, lost[0], lost[0] + 0.14, ease.leave); ring = 0; }
    else { u = seg(t, from, from + 0.13, ease.glide); const q = seg(t, from + 0.08, from + 0.3, ease.arrive); ring = clamp((t - from - 0.08) * 12); big = lerp(2.4, 1, q); flash = t > from + 0.08 ? Math.exp(-((t - from - 0.14) ** 2) * 260) : 0; }
    if (u > 0.01) { line2(ctx, cut(pts, u)); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 7, 0, TAU); ctx.fill(); }
    if (ring > 0) reticle(ctx, tip, T.ring * big, t, ring);
    if (flash > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rad(ctx, tip[0], tip[1], 0, T.ring * 2.4, [[0, `rgba(255,240,200,${0.6 * flash})`], [1, 'rgba(255,240,200,0)']]); ctx.beginPath(); ctx.arc(tip[0], tip[1], T.ring * 2.4, 0, TAU); ctx.fill(); ctx.restore(); }
    // 丢失：四个角张开淡掉
    if (lost) {
      const a = t - lost[0], al = 1 - seg(t, lost[0] + 0.08, lost[0] + 0.45);
      if (al > 0) { ctx.save(); ctx.globalAlpha = al; ctx.translate(...tip); const r = T.ring * (1 + 1.6 * ease.arrive(clamp(a / 0.4))); for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); line2(ctx, [[r - 20, -r], [r, -r], [r, -r + 20]], 4); ctx.restore(); } ctx.restore(); }
    }
    // 标签本体
    const w = T.w, hh = 96, pop = from !== T.lock && !lost ? 1 + 0.07 * Math.exp(-((t - from - 0.14) ** 2) * 180) : 1;
    ctx.save(); ctx.globalAlpha = appear; ctx.translate(box[0], box[1]); ctx.scale(lerp(0.7, 1, appear) * pop, lerp(0.7, 1, appear) * pop);
    ctx.shadowColor = 'rgba(6,16,28,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = lost ? '#e7e1d6' : '#fffaf0'; ctx.beginPath(); ctx.roundRect(-w / 2, -hh / 2, w, hh, 18); ctx.fill();
    ctx.shadowColor = 'transparent';
    const blink = lost ? 0.35 + 0.65 * (0.5 + 0.5 * Math.cos((t - lost[0]) * TAU * 2.2)) : 1, dot = lost ? '#e88a12' : '#12a56a';
    ctx.globalAlpha = appear * blink; ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(-w / 2 + 48, 0, 15, 0, TAU); ctx.fill();
    ctx.globalAlpha = appear;
    if (lost) { ctx.strokeStyle = '#e88a12'; ctx.lineWidth = 4; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.roundRect(-w / 2 - 9, -hh / 2 - 9, w + 18, hh + 18, 24); ctx.stroke(); ctx.setLineDash([]); }
    text(ctx, T.name, -w / 2 + 88, 22, { size: 62, weight: 800, fill: lost ? '#6b6a70' : '#13283a', track: 6 });
    ctx.restore();
  }
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '盯', from: 0, to: 1.45, what: '引线咬住翠鸟的眼睛，镜头拉开露出水里的小鱼，第二条线咬上去', view: '主角、全场', hero: '翠鸟', cam: '拉远', why: '先认清两个目标' },
    { id: '扎', from: 1.45, to: 3.04, what: '翠鸟扎进水里叼住鱼，气泡挡住，两条线收回', view: '全场', hero: '翠鸟和小鱼', cam: '跟随', why: '遮挡', carry: '同一只鸟' },
    { id: '叼', from: 3.04, to: DUR, what: '鸟叼着鱼冲出水面，两条线重新咬住，落枝抖水', view: '主角', hero: '翠鸟', cam: '跟随', why: '确认是同一个目标', carry: '同一只鸟和同一条鱼' },
  ],
  events: [{ t: 0.26, what: '锁定鸟' }, { t: 1.3, what: '锁定鱼' }, { t: T_L, what: '起跳' }, { t: T_IN, what: '入水' }, { t: T_GRAB, what: '叼住' }, { t: T_OUT, what: '出水' }, { t: T_LAND, what: '落枝' }, { t: 5.2, what: '抖水' }],
  async load() {
    await document.fonts.load(font(62, 800), '翠鸟小鱼');
    buildBird(); buildScenery();
    G = gl(W, H); PROG = G.program(SHADER);
    UNDER = document.createElement('canvas'); UNDER.width = W; UNDER.height = H; UG = UNDER.getContext('2d');
    const g = G.g; TEX = g.createTexture(); g.bindTexture(g.TEXTURE_2D, TEX);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    simulate();
  },
  shutter: (t) => (t > 1.36 && t < 4.7 ? 10 : t > 5.15 && t < 5.65 ? 8 : 1),
  draw(ctx, t) {
    const C = camera(t), P = pose(t), F = fishPose(t);
    // 水面线在屏幕上的样子
    const line = []; for (let sx = -20; sx <= W + 20; sx += 12) { const wx = C.x + (sx - W / 2) / C.zoom; line.push([sx, (wave(wx, t) - C.y) * C.zoom + H / 2]); }
    const above = poly([[-20, -20], [W + 20, -20], ...line.slice().reverse()]), below = poly([...line, [W + 20, H + 20], [-20, H + 20]]);

    // 1 水下的东西
    const u = UG; u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, W, H); u.save(); u.clip(below);
    applyCam(u, C);
    u.drawImage(SPR.bed, -1200, 330);
    weeds(u, t, -430, 26, 480, 390, 31, ['#1f6b4a', '#2e8a52', '#155040']);
    weeds(u, t, 660, 20, 380, 330, 33, ['#7a5a2a', '#2e8a52', '#1f6b4a']);
    u.save(); u.translate(16, 4); branchB(u, t); u.restore();
    reeds(u, -760, 620, 12, 280, 700, 45, ['#5a4a30', '#3f3a2a'], t, 1);
    u.save(); u.translate(12, 2); drawBird(u, P); if (t >= T_GRAB) drawFish(u, F); u.restore();
    if (t < T_GRAB) drawFish(u, F);
    bubbles(u, t);
    weeds(u, t, 40, 12, 1500, 170, 37, ['#0d3a34', '#134a3a']);
    u.restore();

    // 2 天、远岸、水
    const g = G.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, TEX); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, UNDER);
    G.pass(PROG, null, { cam: [C.x, C.y, C.zoom], T: t, U: { tex: TEX, kind: g.TEXTURE_2D }, imp0: [IMP[0][0], IMP[0][1], IMP[0][2], IMP[0][3]], imp1: [IMP[1][0], IMP[1][1], IMP[1][2], IMP[1][3]] });
    ctx.drawImage(G.canvas, 0, 0);

    // 3 水面以上：中景香蒲（慢半拍视差）、枯枝、鸟
    const par = (d, draw) => { const z = 1 + (C.zoom - 1) * d; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-C.x * d, -C.y * d); draw(); ctx.restore(); };
    ctx.save(); ctx.clip(above);
    const base = (d) => { const z = 1 + (C.zoom - 1) * d; return (-C.y * C.zoom) / z + C.y * d; };   // 让这一层的根正好落在水面上
    par(0.55, () => { ctx.drawImage(SPR.mid2, -760, base(0.55) - 580); ctx.drawImage(SPR.mid, 430, base(0.55) - 730); });
    ctx.restore();
    ctx.save(); ctx.clip(above); applyCam(ctx, C);
    branchA(ctx, t); branchB(ctx, t);
    ctx.restore();
    ctx.save(); ctx.clip(above); applyCam(ctx, C);
    drawBird(ctx, P); drawFeet(ctx, t); if (t >= T_GRAB) drawFish(ctx, F);
    ctx.restore();
    ctx.save(); applyCam(ctx, C);
    splash(ctx, t, ENTRY, T_IN, 0.95); splash(ctx, t, EXIT, T_OUT, 1.2); drips(ctx, t);
    // 水滴落回水面的圈
    for (let i = 0; i < 12; i++) {
      const born = 3.4 + i * 0.24, a = t - born; if (a <= 0 || a > 0.7) continue;
      const x = pose(born).x + 80 * (hash(i, 99) - 0.5);
      ctx.strokeStyle = `rgba(255,246,230,${0.8 * (1 - a / 0.7)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, wave(x, t) - 5, 8 + 90 * a, 2 + 9 * a, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    // 近景虚掉的香蒲压住两角
    par(1.45, () => {
      const sway = 6 * Math.sin(t * 1.3);
      ctx.drawImage(SPR.nearL, -1180 + sway, base(1.45) - 560);
      ctx.drawImage(SPR.nearR, 930 - sway, base(1.45) - 450);
    });
    // 4 引线和标签（屏幕坐标）
    hud(ctx, t);
  },
};
