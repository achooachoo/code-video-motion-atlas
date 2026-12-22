// 167 沿纤维撕纸换景：建筑师的铅笔透视图被沿纹理撕开，下面是同一个角度建好的房子
import { seg, ease, keys, lerp, clamp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.0;
const TAU = Math.PI * 2;

// ---------- 同一套三维房子，两种画法 ----------
const F = 1500, CY = 560, CAMY = 2.3, YAW = -0.52, HX = 0.5, HZ = 15.2;
const C = Math.cos(YAW), S = Math.sin(YAW);
const proj = ([x, y, z]) => [W / 2 + (F * x) / z, CY - (F * (y - CAMY)) / z];
const hw = (x, y, z) => [HX + x * C + z * S, y, HZ - x * S + z * C];      // 房子坐标 → 世界
const P = (x, y, z) => proj(hw(x, y, z));
const SUN = (() => { const v = [0.08, 0.66, -0.75], l = Math.hypot(...v); return v.map((a) => a / l); })();

function painter(c, sketch) {
  let n = 0;
  const jit = () => (hash(++n * 3.17) - 0.5);
  const line = (a, b, w = 2.4, alpha = 0.85, over = 9) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    for (let k = 0; k < 2; k++) {
      const o0 = over * (0.3 + hash(n + k)), o1 = over * (0.3 + hash(n + k + 9));
      c.strokeStyle = `rgba(48,50,70,${alpha * (k ? 0.45 : 1)})`; c.lineWidth = k ? w * 0.6 : w;
      c.beginPath(); c.moveTo(a[0] - ux * o0 + jit() * 2.4, a[1] - uy * o0 + jit() * 2.4);
      c.quadraticCurveTo((a[0] + b[0]) / 2 + jit() * 5, (a[1] + b[1]) / 2 + jit() * 5, b[0] + ux * o1 + jit() * 2.4, b[1] + uy * o1 + jit() * 2.4); c.stroke();
    }
  };
  const path = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const hatch = (pts, gap, alpha, slope = 1) => {
    c.save(); path(pts); c.clip();
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    c.strokeStyle = `rgba(52,56,80,${alpha})`; c.lineWidth = 1.5;
    for (let x = x0 - (y1 - y0); x < x1 + (y1 - y0); x += gap) { c.beginPath(); c.moveTo(x + jit() * 4, y1 + 4); c.lineTo(x + (y1 - y0) * slope + jit() * 4, y0 - 4); c.stroke(); }
    c.restore();
  };
  // 一块面：彩色版按法线受光，铅笔版描边、背光面打排线
  const face = (pts, col, nrm, opt = {}) => {
    const d = nrm ? Math.max(0, nrm[0] * SUN[0] + nrm[1] * SUN[1] + nrm[2] * SUN[2]) : 0.7;
    path(pts);
    if (!sketch) {
      const k = 0.52 + 0.68 * d;
      c.fillStyle = `rgb(${Math.min(255, col[0] * k) | 0},${Math.min(255, col[1] * (k * 0.99)) | 0},${Math.min(255, col[2] * (k * 0.96 + 0.06)) | 0})`; c.fill();
      return;
    }
    c.fillStyle = '#f3ead6'; c.fill();
    if (d < 0.35 && !opt.clean) hatch(pts, 9, 0.34);
    if (opt.hatch) hatch(pts, opt.hatch, 0.3, -1);
    if (!opt.noline) for (let i = 0; i < pts.length; i++) line(pts[i], pts[(i + 1) % pts.length], opt.w || 2.4, 0.82, opt.over ?? 7);
  };
  const blob = (x, y, r, col, seed) => {                          // 一团树冠
    const pts = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, k = 1 + (hash(seed + i) - 0.5) * 0.2 + (i % 2) * 0.05; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * 0.92 * k]); }
    path(pts);
    if (!sketch) {
      const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.15); g.addColorStop(0, `rgb(${col[0] + 70},${col[1] + 66},${col[2] + 20})`); g.addColorStop(0.55, `rgb(${col})`); g.addColorStop(1, `rgb(${col[0] * 0.45 | 0},${col[1] * 0.55 | 0},${col[2] * 0.75 | 0})`);
      c.fillStyle = g; c.fill();
      c.save(); c.clip(); for (let i = 0; i < r * 1.6; i++) { const a = hash(seed + i * 3) * TAU, q = Math.sqrt(hash(seed + i * 3 + 1)) * r; c.fillStyle = hash(seed + i) > 0.5 ? 'rgba(210,235,110,0.34)' : 'rgba(20,66,40,0.3)'; c.beginPath(); c.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, 7, 4, a, 0, TAU); c.fill(); } c.restore();
    } else {
      c.fillStyle = '#f3ead6'; c.fill(); c.strokeStyle = 'rgba(48,50,70,0.75)'; c.lineWidth = 2;
      for (let i = 0; i < 30; i += 1) { const a = pts[i], b = pts[(i + 1) % 30]; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2 + (a[0] - x) * 0.16, (a[1] + b[1]) / 2 + (a[1] - y) * 0.16, ...b); c.stroke(); }
      c.save(); path(pts); c.clip(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(48,50,70,0.38)'; for (let i = 0; i < r * 0.5; i++) { const qx = x + (hash(seed + i * 5) - 0.3) * r * 1.3, qy = y + (hash(seed + i * 5 + 2) - 0.3) * r * 1.3; c.beginPath(); c.arc(qx, qy, 9, 0.2, 2.6); c.stroke(); } c.restore();
    }
  };
  return { line, path, hatch, face, blob };
}

function drawScene(c, sketch, t) {
  const k = painter(c, sketch);
  const { line, path, face, blob } = k;
  const hz = CY;
  // 天和地
  if (!sketch) {
    let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#2f7fd6'); g.addColorStop(1, '#cbeaff'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, hz + 200);
    for (const [x, y, s] of [[260, 190, 1.2], [1520, 260, 1.0], [1050, 90, 0.7]]) {
      const dx = t * 9 * s;
      for (const [ox, oy, r] of [[0, 0, 70], [70, -26, 86], [150, 4, 62], [-66, 14, 46], [80, 22, 80]]) { const q = c.createRadialGradient(x + dx + ox * s - 14, y + oy * s - 24, 4, x + dx + ox * s, y + oy * s, r * s); q.addColorStop(0, 'rgba(255,255,255,0.98)'); q.addColorStop(0.75, 'rgba(240,248,255,0.92)'); q.addColorStop(1, 'rgba(240,248,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(x + dx + ox * s, y + oy * s, r * s, 0, TAU); c.fill(); }
    }
    g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#9fc46a'); g.addColorStop(1, '#4f8a37'); c.fillStyle = g; c.fillRect(-200, hz, W + 400, H - hz + 200);
    for (let i = 0; i < 3200; i++) { const u = hash(i * 2), v = hash(i * 2 + 1), y = hz + 6 + v * v * (H - hz), x = u * (W + 100) - 50, s = 2 + (y - hz) * 0.028; c.strokeStyle = hash(i) > 0.5 ? 'rgba(196,224,104,0.5)' : 'rgba(40,86,32,0.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i + 5) - 0.5) * s, y - s); c.stroke(); }
  } else {
    c.fillStyle = '#f3ead6'; c.fillRect(-200, -200, W + 400, H + 400);
    line([-100, hz], [W + 100, hz], 1.8, 0.5, 0);
    for (const [x, y, s] of [[260, 190, 1.2], [1520, 260, 1.0], [1050, 90, 0.7]]) { c.strokeStyle = 'rgba(48,50,70,0.42)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 70 * s, 2.6, 5.0); c.arc(x + 70 * s, y - 26 * s, 86 * s, 3.9, 5.9); c.arc(x + 150 * s, y + 4 * s, 62 * s, 4.9, 7.3); c.stroke(); }
    // 透视辅助线
    for (const p of [[-3.5, 0, -2.25], [-3.5, 3, -2.25], [3.5, 0, -2.25], [3.5, 3, -2.25]]) { const a = P(...p); for (const q of [P(p[0] + 7, p[1], p[2]), P(p[0], p[1], p[2] - 6)]) line(a, [a[0] + (q[0] - a[0]) * 1.6, a[1] + (q[1] - a[1]) * 1.6], 1, 0.2, 0); }
  }
  // 后面的树
  const sway = sketch ? 0 : Math.sin(t * 1.9) * 7;
  const tree = (x, z, r, seed) => {
    const base = proj([x, 0, z]), s = F / z;
    face([[base[0] - 0.14 * s, base[1]], [base[0] - 0.09 * s, base[1] - 2.3 * s], [base[0] + 0.09 * s, base[1] - 2.3 * s], [base[0] + 0.14 * s, base[1]]], [122, 82, 52], [0, 0, -1]);
    for (const [dx, dy, rr] of [[-0.9, 2.7, 0.95], [0.9, 2.8, 1.0], [0, 3.7, 1.15], [0.1, 2.7, 1.0]]) blob(base[0] + dx * r * s + sway * (dy - 2), base[1] - dy * r * s, rr * r * s, [70, 142, 62], seed + dy * 31 + dx * 7);
  };
  tree(-8.2, 19.5, 1.25, 3); tree(8.6, 18.5, 1.1, 71); tree(6.9, 21.5, 0.9, 133);
  // 房子投在草地上的影子
  if (!sketch) { path([P(-3.5, 0, -2.25), P(-5.0, 0, -1.3), P(-5.0, 0, 3.0), P(-3.5, 0, 2.25)]); c.fillStyle = 'rgba(22,52,44,0.38)'; c.fill(); }
  // 墙
  const nF = [-S, 0, -C], nL = [-C, 0, S];                        // 正面、左山墙在世界里的法线
  const wall = [246, 226, 184];
  face([P(-3.5, 0, -2.25), P(3.5, 0, -2.25), P(3.5, 3, -2.25), P(-3.5, 3, -2.25)], wall, nF, { clean: true });
  face([P(-3.5, 0, 2.25), P(-3.5, 0, -2.25), P(-3.5, 3, -2.25), P(-3.5, 5, 0), P(-3.5, 3, 2.25)], wall, nL, { hatch: 16 });
  // 墙脚石基
  face([P(-3.5, 0, -2.27), P(3.5, 0, -2.27), P(3.5, 0.42, -2.27), P(-3.5, 0.42, -2.27)], [168, 156, 140], nF, { hatch: 13 });
  face([P(-3.52, 0, 2.25), P(-3.52, 0, -2.25), P(-3.52, 0.42, -2.25), P(-3.52, 0.42, 2.25)], [168, 156, 140], nL);
  // 屋顶
  const roof = (i, j) => { const u = -3.9 + 7.8 * i, z = -2.62 + 2.62 * j, y = 2.74 + 2.34 * j; return P(u, y, z); };
  face([roof(0, 0), roof(1, 0), roof(1, 1), roof(0, 1)], [190, 78, 52], [-S * 0.66, 0.75, -C * 0.66], { clean: true });
  const ROWS = 11, COLS = 34;
  for (let r = 0; r < ROWS; r++) for (let q = -1; q < COLS; q++) {
    const i0 = Math.max(0, (q + (r % 2) * 0.5) / COLS), i1 = Math.min(1, (q + 1 + (r % 2) * 0.5) / COLS);
    if (i1 <= i0) continue;
    const a = roof(i0, r / ROWS), b = roof(i1, r / ROWS), m = roof((i0 + i1) / 2, (r - 0.34) / ROWS), d = roof(i1, (r + 1) / ROWS), e = roof(i0, (r + 1) / ROWS);
    c.beginPath(); c.moveTo(...e); c.lineTo(...a); c.quadraticCurveTo(m[0], m[1] + 3, ...b); c.lineTo(...d);
    if (!sketch) { const v = hash(r * 40 + q + 1); c.closePath(); c.fillStyle = `rgb(${196 + v * 44 | 0},${76 + v * 30 | 0},${50 + v * 16 | 0})`; c.fill(); c.strokeStyle = 'rgba(96,28,20,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(m[0], m[1] + 3, ...b); c.stroke(); }
    else { c.fillStyle = '#f3ead6'; c.strokeStyle = 'rgba(48,50,70,0.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(m[0], m[1] + 3, ...b); c.stroke(); }
  }
  face([P(-3.9, 2.74, -2.62), P(3.9, 2.74, -2.62), P(3.9, 2.52, -2.62), P(-3.9, 2.52, -2.62)], [236, 232, 222], nF, { clean: true });
  // 山墙封檐板和屋脊
  face([P(-3.9, 2.74, -2.62), P(-3.9, 5.08, 0), P(-3.9, 4.84, 0), P(-3.9, 2.52, -2.62)], [244, 240, 230], nL, { clean: true });
  face([P(-3.9, 5.08, 0), P(-3.9, 2.74, 2.62), P(-3.9, 2.52, 2.62), P(-3.9, 4.84, 0)], [244, 240, 230], nL, { clean: true });
  face([P(-3.9, 5.06, 0), P(3.9, 5.06, 0), P(3.9, 5.2, 0), P(-3.9, 5.2, 0)], [152, 56, 40], nF, { clean: true });
  // 烟囱
  const chim = (x0, x1, y0, y1, z) => { face([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], [180, 98, 74], nF, { hatch: 11 }); face([P(x0, y0, z + 0.6), P(x0, y0, z), P(x0, y1, z), P(x0, y1, z + 0.6)], [180, 98, 74], nL); face([P(x0 - 0.1, y1, z - 0.1), P(x1 + 0.1, y1, z - 0.1), P(x1 + 0.1, y1 + 0.2, z - 0.1), P(x0 - 0.1, y1 + 0.2, z - 0.1)], [120, 110, 104], nF, { clean: true }); };
  chim(1.5, 2.3, 4.1, 5.75, -0.9);
  // 窗
  const win = (p0, u, v, nrm) => {                                  // p0 左下角，u 宽向量，v 高向量
    const q = (a, b) => P(p0[0] + u[0] * a + v[0] * b, p0[1] + u[1] * a + v[1] * b, p0[2] + u[2] * a + v[2] * b);
    const rect = (a0, b0, a1, b1) => [q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1)];
    face(rect(-0.09, -0.09, 1.09, 1.09), [255, 252, 244], nrm, { clean: true });
    face(rect(0, 0, 1, 1), [86, 140, 186], nrm, { clean: true, hatch: 22 });
    if (!sketch) { path([q(0.06, 0.1), q(0.42, 0.94), q(0.62, 0.94), q(0.26, 0.1)]); c.fillStyle = 'rgba(214,240,255,0.55)'; c.fill(); }
    for (const [a0, b0, a1, b1] of [[0.48, 0, 0.52, 1], [0, 0.48, 1, 0.53]]) face(rect(a0, b0, a1, b1), [255, 252, 244], nrm, { clean: true, w: 1.6, over: 0 });
    face(rect(-0.14, -0.19, 1.14, -0.09), [214, 204, 186], nrm, { clean: true, over: 4 });
  };
  const shutter2 = (x, y) => { for (const [x0, x1] of [[x - 0.4, x - 0.1], [x + 1.4, x + 1.7]]) face([P(x0, y, -2.3), P(x1, y, -2.3), P(x1, y + 1.2, -2.3), P(x0, y + 1.2, -2.3)], [46, 128, 140], nF, { hatch: 8, clean: true }); };
  for (const x of [-2.6, 1.35]) { shutter2(x, 1.05); win([x, 1.05, -2.29], [1.3, 0, 0], [0, 1.2, 0], nF); }
  win([-3.53, 1.05, 0.75], [0, 0, -1.3], [0, 1.2, 0], nL);
  win([-3.53, 3.2, 0.42], [0, 0, -0.84], [0, 0.8, 0], nL);
  // 门、雨棚、台阶
  face([P(-0.6, 0, -2.3), P(0.6, 0, -2.3), P(0.6, 2.25, -2.3), P(-0.6, 2.25, -2.3)], [255, 252, 244], nF, { clean: true });
  face([P(-0.48, 0.02, -2.31), P(0.48, 0.02, -2.31), P(0.48, 2.12, -2.31), P(-0.48, 2.12, -2.31)], [40, 30, 28], nF, { clean: true });
  const warm = sketch ? 0 : ease.move(clamp((t - 3.55) / 0.8, 0, 1));
  if (warm > 0) { path([P(-0.46, 0.02, -2.31), P(0.46, 0.02, -2.31), P(0.46, 2.1, -2.31), P(-0.46, 2.1, -2.31)]); c.fillStyle = `rgba(255,206,108,${warm})`; c.fill(); }
  const open = sketch ? 0 : ease.move(clamp((t - 3.55) / 0.8, 0, 1)) * 1.25;
  const dx = -0.48 + 0.96 * Math.cos(open), dz = -2.32 + 0.96 * Math.sin(open);
  face([P(-0.48, 0.02, -2.32), P(dx, 0.02, dz), P(dx, 2.12, dz), P(-0.48, 2.12, -2.32)], [190, 56, 46], nF, { clean: true });
  if (!sketch) { c.fillStyle = '#f2c65a'; c.beginPath(); c.arc(...P(lerp(-0.48, dx, 0.82), 1.02, lerp(-2.32, dz, 0.82) - 0.02), 7, 0, TAU); c.fill(); }
  face([P(-0.95, 2.45, -2.25), P(0.95, 2.45, -2.25), P(0.95, 2.28, -3.0), P(-0.95, 2.28, -3.0)], [178, 70, 48], [0, 1, -0.3], { clean: true, hatch: 10 });
  face([P(-0.85, 0, -2.85), P(0.85, 0, -2.85), P(0.85, 0.14, -2.85), P(-0.85, 0.14, -2.85)], [196, 188, 172], nF, { clean: true });
  // 花圃和灌木
  for (let i = 0; i < 34; i++) {
    const side = i < 17 ? -1 : 1, x = side * (0.95 + (i % 17) * 0.155), z = -2.62 - hash(i) * 0.2, p = P(x, 0.16 + hash(i + 3) * 0.1, z), s = F / hw(x, 0, z)[2];
    blob(p[0], p[1], s * (0.15 + hash(i + 8) * 0.07), [66, 132, 56], i * 13 + 7);
    if (!sketch) { c.fillStyle = ['#ff5d6c', '#ffd23e', '#ffffff', '#c76bff'][i % 4]; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(p[0] + (hash(i * 9 + j) - 0.5) * s * 0.26, p[1] - s * 0.04 - hash(i * 7 + j) * s * 0.13, s * 0.032, 0, TAU); c.fill(); } }
  }
  // 石板小路
  for (let i = 0; i < 9; i++) {
    const z0 = -3.15 - i * 0.62, wob = Math.sin(i * 0.8) * 0.16;
    face([P(-0.55 + wob, 0, z0), P(0.55 + wob, 0, z0), P(0.6 + wob, 0, z0 - 0.48), P(-0.6 + wob, 0, z0 - 0.48)], [218, 206, 184], [0, 1, 0], { clean: true });
  }
  // 前景白栅栏
  const fz = 9.0;
  for (const [a, b] of [[-6.6, -1.55], [2.4, 7.4]]) {
    for (const y of [0.34, 0.74]) face([proj([a, y, fz]), proj([b, y, fz]), proj([b, y + 0.1, fz]), proj([a, y + 0.1, fz])], [250, 248, 240], [0, 0, -1], { clean: true, over: 3 });
    for (let x = a; x <= b; x += 0.36) face([proj([x, 0, fz - 0.05]), proj([x + 0.17, 0, fz - 0.05]), proj([x + 0.17, 0.98, fz - 0.05]), proj([x + 0.085, 1.12, fz - 0.05]), proj([x, 0.98, fz - 0.05])], [252, 250, 244], [-0.3, 0.2, -0.93], { clean: true, over: 2, w: 1.8 });
  }
  // 烟
  if (!sketch && t > 2.6) {
    const top = P(1.9, 5.95, -0.6);
    for (let i = 0; i < 16; i++) {
      const age = (t - 2.6 - i * 0.16);
      if (age < 0 || age > 2.2) continue;
      const x = top[0] + age * 55 + Math.sin(age * 3 + i) * 14, y = top[1] - age * 115, r = 16 + age * 34;
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.72 * (1 - age / 2.2)})`); g.addColorStop(1, 'rgba(226,232,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
  }
}

// ---------- 图纸 ----------
const sheet = () => layer('sheet', W, H, (c) => {
  drawScene(c, true, 0);
  // 淡蓝格线和纸纤维
  c.strokeStyle = 'rgba(60,120,180,0.10)'; c.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y <= H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let i = 0; i < 2600; i++) { const x = hash(i * 3) * W, y = hash(i * 3 + 1) * H, a = -1.0 + (hash(i * 3 + 2) - 0.5) * 0.9, l = 5 + hash(i) * 18; c.strokeStyle = hash(i + 9) > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(146,118,78,0.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  // 图框和图签
  c.strokeStyle = 'rgba(48,50,70,0.8)'; c.lineWidth = 3; c.strokeRect(36, 36, W - 72, H - 72);
  c.fillStyle = '#f3ead6'; c.fillRect(66, H - 156, 420, 96); c.strokeRect(66, H - 156, 420, 96);
  c.fillStyle = '#30324a'; c.font = "40px 'Microsoft YaHei', sans-serif"; c.textBaseline = 'middle'; c.fillText('住宅透视图（示意）', 92, H - 108);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,250,235,0.14)'); g.addColorStop(1, 'rgba(150,120,80,0.14)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
});

// ---------- 撕口 ----------
const A = [1430, H + 40], B = [560, -40];                          // 从下边沿撕到上边沿
const TEAR = (() => {
  const out = [], n = 240, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  const vn = (x, s) => { const i = Math.floor(x), f = x - i; return lerp(hash(s + i), hash(s + i + 1), f * f * (3 - 2 * f)) - 0.5; };
  for (let i = 0; i <= n; i++) {
    const u = i / n, o = vn(u * 5, 1) * 74 + vn(u * 19, 40) * 30 + vn(u * 70, 90) * 12 + (hash(i * 7) - 0.5) * 7;
    out.push([A[0] + dx * u + nx * o, A[1] + dy * u + ny * o]);
  }
  return out;
})();
function piece(side) {                                              // side: 1 撕下来的右半张，-1 留下的左半张
  return layer('piece' + side, W + 200, H + 200, (c) => {
    c.translate(100, 100);
    const outline = () => {
      c.beginPath(); TEAR.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (side > 0) { c.lineTo(W + 40, -40); c.lineTo(W + 40, H + 40); } else { c.lineTo(-40, -40); c.lineTo(-40, H + 40); }
      c.closePath();
    };
    c.save(); outline(); c.clip(); c.drawImage(sheet(), 0, 0);
    // 撕口露出的白色纸芯
    const w = side > 0 ? 1 : 0.55;
    c.beginPath(); TEAR.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    for (let i = TEAR.length - 1; i >= 0; i--) { const [x, y] = TEAR[i], q = (8 + 22 * hash(Math.floor(i / 5) + side * 7) + 6 * hash(i + side)) * w; c.lineTo(x + side * q, y + side * q * 0.6); }
    c.closePath(); c.fillStyle = '#fffdf6'; c.fill();
    c.restore();
    // 伸出来的单根纤维
    c.lineCap = 'round';
    for (let i = 0; i < 640; i++) {
      const j = Math.floor(hash(i * 3 + side) * (TEAR.length - 1)), u = hash(i * 3 + 1), x = lerp(TEAR[j][0], TEAR[j + 1][0], u), y = lerp(TEAR[j][1], TEAR[j + 1][1], u);
      const long = hash(i * 3 + 2) > 0.95, len = long ? 22 + hash(i) * 30 : 4 + hash(i + 2) * 11, a = (side > 0 ? Math.PI : 0) + (hash(i + 5) - 0.5) * 1.3 + 0.35;
      c.strokeStyle = `rgba(255,252,242,${0.65 + hash(i + 8) * 0.35})`; c.lineWidth = long ? 1.7 : 1.2;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6 + 3, x + Math.cos(a + 0.3) * len, y + Math.sin(a + 0.3) * len); c.stroke();
    }
  });
}
// 撕裂进度：掀角、拉、卡住、一把扯断
const prog = (t) => keys(t, [[0, 0], [0.42, 0], [1.05, 0.5, ease.move], [1.42, 0.54, ease.linear], [1.82, 1, ease.leave]]);
function tornPiece(c, t) {
  const p = prog(t), from = p >= 1 ? 0 : Math.max(0, Math.floor((lerp(A[1], B[1], p) + 100) / 5) * 5 - 5), tipY = lerp(A[1], B[1], p), open = keys(t, [[0, 0], [0.42, 0], [1.05, 1, ease.move], [1.42, 1.16], [1.82, 1.9, ease.leave]]);
  const fly = seg(t, 1.8, 2.45, ease.leave);
  if (fly >= 1) return;
  const src = piece(1);
  const offX = (y) => (p > 0 && y > tipY ? Math.pow((y - tipY) / H, 1.25) * 300 * open : 0) + fly * (W * 1.1);
  const offY = (y) => (p > 0 && y > tipY ? -Math.pow((y - tipY) / H, 2) * 60 * open : 0) - fly * 120;
  // 投影：纸掀起来越高，影子离得越远
  c.save(); c.globalAlpha = 0.34 * seg(t, 0.2, 0.7); c.filter = 'blur(14px) brightness(0)';
  for (let y = from; y < H + 200; y += 12) c.drawImage(src, 0, y, W + 200, 12, -100 + offX(y - 100) + 26, y - 100 + offY(y - 100) + 30, W + 200, 12.5);
  c.restore();
  for (let y = from; y < H + 200; y += 5) c.drawImage(src, 0, y, W + 200, 5, -100 + offX(y - 100), y - 100 + offY(y - 100), W + 200, 5.8);
}
function corner(c, t) {                                            // 右下角先被夹住掀起来
  const lift = seg(t, 0.12, 0.48, ease.move), fly = seg(t, 1.8, 2.45, ease.leave), p = prog(t);
  if (fly >= 1) return;
  const open = keys(t, [[0, 0], [0.42, 0], [1.05, 1, ease.move], [1.42, 1.16], [1.82, 1.9, ease.leave]]), tipY = lerp(A[1], B[1], p);
  const bx = W + (p > 0 ? Math.pow((H - tipY) / H, 1.25) * 300 * open : 0) + fly * W * 1.1 - 60 * seg(t, 0.2, 0.5);
  const by = H - (p > 0 ? Math.pow((H - tipY) / H, 2) * 60 * open : 0) - fly * 120 - 30 * lift;
  const s = 230 * lift + 40;
  // 卷起来的纸角（背面）
  c.save(); c.translate(bx, by);
  c.fillStyle = 'rgba(60,40,20,0.3)'; c.beginPath(); c.moveTo(-s * 1.5, 20); c.quadraticCurveTo(-s * 0.9, -s * 0.9, 30, -s * 1.3); c.lineTo(20, 20); c.fill();
  const g = c.createLinearGradient(-s, -s, -s * 0.25, -s * 0.25); g.addColorStop(0, '#cbbd9c'); g.addColorStop(0.45, '#fff9ea'); g.addColorStop(1, '#e6d9bb');
  c.fillStyle = g; c.beginPath(); c.moveTo(-s * 1.35, 0); c.quadraticCurveTo(-s * 0.86, -s * 0.84, 0, -s * 1.15); c.quadraticCurveTo(-s * 0.3, -s * 0.34, -s * 1.35, 0); c.fill();
  // 红色长尾夹
  const k = seg(t, 0, 0.14, ease.arrive);
  c.translate(-s * 0.66 + (1 - k) * 320, -s * 0.66 + (1 - k) * 220); c.rotate(-0.72);
  c.strokeStyle = '#c9ced6'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-36, 20); c.lineTo(-58, 128); c.lineTo(58, 128); c.lineTo(36, 20); c.stroke();
  const m = c.createLinearGradient(-80, 0, 80, 0); m.addColorStop(0, '#8e1720'); m.addColorStop(0.35, '#e8404a'); m.addColorStop(0.5, '#ff8a86'); m.addColorStop(1, '#a51d28');
  c.fillStyle = m; c.beginPath(); c.moveTo(-86, -44); c.lineTo(86, -44); c.lineTo(62, 38); c.lineTo(-62, 38); c.closePath(); c.fill();
  c.fillStyle = '#6e1016'; c.fillRect(-90, -54, 180, 14);
  c.restore();
}
function leftPiece(c, t) {
  const go = seg(t, 2.25, 3.25, ease.move);
  if (go >= 1) return;
  const src = piece(-1);
  c.save();
  c.translate(560, -40); c.rotate(go * 0.62); c.translate(-560 - go * go * 1900, 40 + go * 80);
  c.save(); c.globalAlpha = 0.3 * seg(t, 1.8, 2.2); c.filter = 'blur(16px) brightness(0)'; c.drawImage(src, -100 + 20 + go * 46, -100 + 22 + go * 30); c.restore();
  if (prog(t) >= 1) c.drawImage(src, -100, -100);
  else {                                                   // 裂口还没走到的地方纸是整张的
    const tipY = clamp(lerp(A[1], B[1], prog(t)), 0, H);
    c.drawImage(src, 0, tipY + 100, W + 200, H + 100 - tipY, -100, tipY, W + 200, H + 100 - tipY);
    if (tipY > 0) c.drawImage(sheet(), 0, 0, W, tipY, 0, 0, W, tipY + 1);
  }
  c.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '图纸撕开见实景',
  shots: [{ t: 0, name: '夹住纸角撕图纸' }, { t: 3.25, name: '同一角度的房子' }],
  events: [{ t: 0.14, name: '夹子夹住纸角' }, { t: 1.05, name: '撕到一半卡住' }, { t: 1.82, name: '一把扯断' }],
  async load() { sheet(); piece(1); piece(-1); },
  shutter(t) { return t > 1.3 && t < 3.3 ? 4 : 1; },
  draw(c, t) {
    const push = seg(t, 2.6, DUR, ease.glide);
    const z = 1 + 0.15 * push;
    c.save(); c.translate(W / 2, 640); c.scale(z, z); c.translate(-W / 2, -640);
    drawScene(c, false, t);
    c.restore();
    leftPiece(c, t);
    tornPiece(c, t);
    corner(c, t);
  },
};
