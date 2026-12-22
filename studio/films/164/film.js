// 164 傅里叶旋转矢量：一串黄铜转臂带着裱花袋，在奶油蛋糕上一笔画出一把茶壶
import { seg, ease, lerp, clamp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.5;
const T0 = 0.45, T1 = 5.15;                       // 一整圈描迹的起止
const TILT = 0.62, CT = Math.cos(TILT), ST = Math.sin(TILT);
const CAKE_R = 2.62, CAKE_H = 0.95, TOP = CAKE_H;
const RASP = [196, 30, 74];

// ---------- 茶壶轮廓和它的旋转矢量 ----------
const PTS = [[-2.08, -0.8], [-1.82, -0.86], [-1.55, -0.55], [-1.3, -0.3], [-1.02, -0.38], [-0.72, -0.62], [-0.55, -0.74], [-0.34, -0.9], [-0.13, -0.94],
  [-0.2, -1.12], [-0.13, -1.27], [0, -1.31], [0.13, -1.27], [0.2, -1.12], [0.13, -0.94], [0.34, -0.9], [0.55, -0.74], [0.72, -0.62], [0.98, -0.42],
  [1.3, -0.56], [1.7, -0.56], [1.98, -0.3], [1.96, 0.1], [1.7, 0.45], [1.3, 0.63], [1.04, 0.58], [1.12, 0.36], [1.4, 0.28], [1.62, 0.04], [1.64, -0.2],
  [1.48, -0.31], [1.26, -0.29], [1.1, -0.16], [1.16, 0.16], [1.08, 0.55], [0.86, 0.86], [0.62, 1.0], [0.68, 1.14], [0.3, 1.17], [-0.3, 1.17], [-0.68, 1.14], [-0.62, 1.0],
  [-0.88, 0.82], [-1.06, 0.55], [-1.3, 0.42], [-1.56, 0.1], [-1.78, -0.36]];
function contour(n) {
  const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - 3 * c + d - a) * u * u * u);
  const dense = [], m = PTS.length;
  for (let i = 0; i < m; i++) {
    const p = [PTS[(i + m - 1) % m], PTS[i], PTS[(i + 1) % m], PTS[(i + 2) % m]];
    for (let k = 0; k < 16; k++) dense.push([cr(p[0][0], p[1][0], p[2][0], p[3][0], k / 16), cr(p[0][1], p[1][1], p[2][1], p[3][1], k / 16)]);
  }
  const len = [0];
  for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const out = []; let j = 0;
  for (let i = 0; i < n; i++) {
    const s = (i / n) * len[dense.length];
    while (len[j + 1] < s) j++;
    const u = (s - len[j]) / (len[j + 1] - len[j] || 1), a = dense[j], b = dense[(j + 1) % dense.length];
    out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]);
  }
  return out;
}
const SCALE = 1.0;
function terms() {
  const c = contour(512), all = [];
  for (let k = -48; k <= 48; k++) {
    let re = 0, im = 0;
    for (let n = 0; n < c.length; n++) {
      const a = (-2 * Math.PI * k * n) / c.length, cs = Math.cos(a), sn = Math.sin(a);
      re += c[n][0] * cs - c[n][1] * sn; im += c[n][0] * sn + c[n][1] * cs;
    }
    all.push({ k, r: (Math.hypot(re, im) / c.length) * SCALE, ph: Math.atan2(im, re) });
  }
  const dc = all.find((t) => t.k === 0);
  const rest = all.filter((t) => t.k !== 0).sort((a, b) => b.r - a.r).slice(0, 44);
  return { dc: [dc.r * Math.cos(dc.ph), dc.r * Math.sin(dc.ph)], list: rest };
}
let F;
function chain(u) {
  let x = F.dc[0], z = F.dc[1]; const pts = [[x, z]];
  for (const t of F.list) { const a = t.ph + 2 * Math.PI * t.k * u; x += t.r * Math.cos(a); z += t.r * Math.sin(a); pts.push([x, z]); }
  return pts;
}
const end = (u) => { const c = chain(u); return c[c.length - 1]; };
// 时间 → 圈数：起落各缓一下
function uAt(t) {
  const x = clamp((t - T0) / (T1 - T0), 0, 1), e = 0.09;
  const v = 1 / (1 - e);
  return x < e ? (v * x * x) / (2 * e) : x > 1 - e ? 1 - (v * (1 - x) * (1 - x)) / (2 * e) : v * (x - e / 2);
}

// ---------- 投影 ----------
let cam = { x: 0, z: 0, s: 200 };
const P = (x, y, z) => [W / 2 + (x - cam.x) * cam.s, H / 2 + ((z - cam.z) * CT - y * ST) * cam.s];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function ellipse(ctx, x, y, z, r, fill) { const [sx, sy] = P(x, y, z); ctx.beginPath(); ctx.ellipse(sx, sy, r * cam.s, r * cam.s * CT, 0, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } return [sx, sy]; }

// ---------- 静物 ----------
let marble, frost, rasp;
function makeMarble() {
  // 大理石台面按世界坐标画好，之后随镜头缩放
  return layer('marble', 2400, 1600, (c) => {
    const g = c.createLinearGradient(0, 0, 2400, 0); g.addColorStop(0, '#d9d8d5'); g.addColorStop(0.55, '#eceae6'); g.addColorStop(1, '#fbf8f2');
    c.fillStyle = g; c.fillRect(0, 0, 2400, 1600);
    for (let i = 0; i < 900; i++) {                         // 云斑
      const x = hash(i * 3) * 2400, y = hash(i * 3 + 1) * 1600, r = 20 + hash(i * 3 + 2) * 110;
      const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, hash(i) > 0.55 ? 'rgba(150,152,158,0.075)' : 'rgba(255,255,255,0.14)'); q.addColorStop(1, 'rgba(150,152,158,0)');
      c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let v = 0; v < 26; v++) {                          // 纹路
      let x = hash(v * 7) * 2800 - 200, y = hash(v * 7 + 1) * 1600, a = -0.6 + (hash(v * 7 + 2) - 0.5) * 0.7;
      const thick = v < 6;
      c.strokeStyle = `rgba(116,118,128,${thick ? 0.2 : 0.14})`;
      for (let i = 0; i < 150; i++) {
        const nx = x + Math.cos(a) * 9, ny = y + Math.sin(a) * 9;
        c.lineWidth = (thick ? 3.4 : 1.2) * (0.35 + hash(v * 200 + i));
        c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
        x = nx; y = ny; a += (hash(v * 300 + i * 1.7) - 0.5) * 0.75 - (a + 0.6) * 0.05;
      }
    }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(90,92,100,${hash(i + 5) * 0.16})`; c.fillRect(hash(i * 2 + 9) * 2400, hash(i * 2 + 10) * 1600, 2, 2); }
  });
}
function makeFrost() {
  // 蛋糕顶面的奶油抹痕（按顶面坐标画，半径 = 500 像素）
  return layer('frost', 1000, 1000, (c) => {
    c.save(); c.beginPath(); c.arc(500, 500, 500, 0, 7); c.clip();
    const g = c.createLinearGradient(0, 200, 1000, 800); g.addColorStop(0, '#efe3d0'); g.addColorStop(1, '#fffaf0');
    c.fillStyle = g; c.fillRect(0, 0, 1000, 1000);
    for (let i = 0; i < 520; i++) {
      const r = 30 + hash(i * 5) * 470, a0 = hash(i * 5 + 1) * 6.28, len = 0.25 + hash(i * 5 + 2) * 0.9, light = hash(i * 5 + 3) > 0.5;
      c.strokeStyle = light ? 'rgba(255,255,255,0.34)' : 'rgba(196,166,128,0.11)'; c.lineWidth = 2 + hash(i * 5 + 4) * 12; c.lineCap = 'round';
      c.beginPath(); c.arc(500 + (hash(i) - 0.5) * 30, 500 + (hash(i + 2) - 0.5) * 30, r, a0, a0 + len); c.stroke();
    }
    c.restore();
  });
}
function makeRasp() {
  // 一颗覆盆子
  return layer('rasp', 200, 200, (c) => {
    const drupe = (x, y, r, k) => {
      const g = c.createRadialGradient(x + r * 0.35, y - r * 0.4, 1, x, y, r);
      g.addColorStop(0, `rgb(${250},${110 + k},${140 + k})`); g.addColorStop(0.45, `rgb(${206 + k / 2},${28},${74})`); g.addColorStop(1, 'rgb(122,8,44)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    };
    for (const [ring, n, rr] of [[62, 14, 24], [38, 9, 26], [13, 4, 27]]) for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + ring; drupe(100 + Math.cos(a) * ring, 100 + Math.sin(a) * ring * 0.96, rr, hash(i + ring) * 30);
    }
  });
}
const drawRasp = (ctx, x, y, z, r, rot = 0, sq = 1) => {
  const [sx, sy] = P(x, y, z), d = r * 2 * cam.s;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.drawImage(rasp, -d / 2, (-d * sq) / 2, d, d * sq); ctx.restore();
};
function softShadow(ctx, x, y, z, rx, rz, a) {
  const [sx, sy] = P(x, y, z);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(rx * cam.s, rz * cam.s * CT);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(84,74,86,${a})`); g.addColorStop(0.6, `rgba(84,74,86,${a * 0.65})`); g.addColorStop(1, 'rgba(84,74,86,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
}
function cylinder(ctx, x, z, y0, y1, r, side, top) {
  const [ax, ay] = P(x, y0, z), [bx, by] = P(x, y1, z), rx = r * cam.s, ry = rx * CT;
  const g = ctx.createLinearGradient(ax - rx, 0, ax + rx, 0);
  side.forEach((c, i) => g.addColorStop(i / (side.length - 1), c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - rx, by); ctx.lineTo(ax - rx, ay); ctx.ellipse(ax, ay, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(bx + rx, by); ctx.closePath(); ctx.fill();
  if (top) { ctx.fillStyle = top; ctx.beginPath(); ctx.ellipse(bx, by, rx, ry, 0, 0, 7); ctx.fill(); }
}
function drawStandAndCake(ctx) {
  softShadow(ctx, -0.55, -0.55, 0.3, 4.2, 4.0, 0.36);
  cylinder(ctx, 0, 0, -0.62, -0.42, 1.25, ['#8db4c4', '#cfe6ee', '#f2fbfd', '#a9ccd9'], '#d5ecf3');
  cylinder(ctx, 0, 0, -0.45, -0.14, 0.55, ['#85adbe', '#c6e0ea', '#eefafd', '#9fc4d3']);
  cylinder(ctx, 0, 0, -0.14, 0, CAKE_R + 0.34, ['#88b1c2', '#c3dfe9', '#effafd', '#a4cad8'], '#cbe7f0');
  softShadow(ctx, -0.22, 0.01, 0.08, CAKE_R + 0.36, CAKE_R + 0.36, 0.3);
  cylinder(ctx, 0, 0, 0, CAKE_H, CAKE_R, ['#d5c3ab', '#f1e4ce', '#fffaef', '#e8d9c1']);
  // 侧面抹刀纹和夹层
  for (let i = 0; i < 90; i++) {
    const a = 0.06 + hash(i * 11) * 3.0, y = 0.08 + hash(i * 11 + 1) * 0.8, len = 0.06 + hash(i * 11 + 2) * 0.22;
    ctx.strokeStyle = hash(i * 11 + 3) > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(180,150,112,0.16)'; ctx.lineWidth = (0.012 + hash(i) * 0.02) * cam.s; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) { const b = a + (len * k) / 6, q = P(Math.cos(b) * CAKE_R, y, Math.sin(b) * CAKE_R); k ? ctx.lineTo(...q) : ctx.moveTo(...q); }
    ctx.stroke();
  }
  // 顶面
  const [tx, ty] = P(0, TOP, 0), rx = CAKE_R * cam.s;
  ctx.drawImage(frost, tx - rx, ty - rx * CT, rx * 2, rx * 2 * CT);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.035 * cam.s; ctx.beginPath(); ctx.ellipse(tx, ty, rx - 2, rx * CT - 2, 0, -1.6, 2.2); ctx.stroke();
  // 边上一圈奶油小花
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2 - Math.PI, x = Math.cos(a) * (CAKE_R - 0.19), z = Math.sin(a) * (CAKE_R - 0.19);
    softShadow(ctx, x - 0.07, TOP, z + 0.02, 0.17, 0.17, 0.26);
    for (let k = 0; k < 4; k++) {
      const [sx, sy] = P(x, TOP + 0.045 * k, z), r = (0.14 - k * 0.032) * cam.s;
      const g = ctx.createRadialGradient(sx + r * 0.4, sy - r * 0.4, 1, sx, sy, r * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9dac2');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.86, 0, 0, 7); ctx.fill();
    }
  }
}
function drawProps(ctx) {
  // 左下：一小碗覆盆子
  softShadow(ctx, -4.15, -0.55, 2.35, 1.25, 1.1, 0.3);
  cylinder(ctx, -3.95, 2.25, -0.6, -0.12, 0.86, ['#c9bfb4', '#efe9df', '#fffdf8', '#d8cfc2'], '#efe7da');
  ellipse(ctx, -3.95, -0.12, 2.25, 0.74, '#cdbfae');
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i) * 1.5; drawRasp(ctx, -3.95 + Math.cos(a) * r, -0.05 + (i < 4 ? 0.2 : 0), 2.25 + Math.sin(a) * r, 0.2, hash(i) * 6); }
  // 台面上散落两颗
  for (const [x, z, i] of [[-2.85, 2.75, 1], [3.7, 1.75, 2], [4.05, 2.02, 3]]) { softShadow(ctx, x - 0.08, -0.6, z + 0.05, 0.26, 0.24, 0.35); drawRasp(ctx, x, -0.45, z, 0.19, i * 2); }
  // 右边：抹刀
  softShadow(ctx, 3.82, -0.6, 0.2, 0.35, 1.5, 0.22);
  const seg2 = (x0, z0, x1, z1, w, col, y = -0.52) => { ctx.strokeStyle = col; ctx.lineWidth = w * cam.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...P(x0, y, z0)); ctx.lineTo(...P(x1, y, z1)); ctx.stroke(); };
  seg2(4.22, -1.15, 3.88, 0.35, 0.2, '#aab2bc'); seg2(4.24, -1.15, 3.9, 0.35, 0.09, '#eef2f6');
  seg2(3.86, 0.44, 3.6, 1.45, 0.29, '#8a5a32'); seg2(3.9, 0.45, 3.65, 1.42, 0.09, '#c08c58');
}

// ---------- 裱花线 ----------
let TRACE;
function drawIcing(ctx, u) {
  const n = Math.floor(u * (TRACE.length - 1));
  if (n < 1) return;
  const pts = []; for (let i = 0; i <= n; i++) pts.push(TRACE[i]);
  const e = end(u); pts.push(e);
  const path = (dx, y, dz) => { ctx.beginPath(); pts.forEach(([x, z], i) => { const q = P(x + dx, y, z + dz); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(-0.055, TOP, 0.02); ctx.strokeStyle = 'rgba(128,84,84,0.26)'; ctx.lineWidth = 0.15 * cam.s; ctx.stroke();
  const layers = [[0, 0, 0.135, [126, 10, 46]], [0.008, 0.014, 0.11, [176, 20, 64]], [0.014, 0.03, 0.078, RASP], [0.024, 0.044, 0.042, [228, 66, 108]], [0.034, 0.054, 0.014, [255, 196, 206]]];
  for (const [dx, y, w, c] of layers) { path(dx, TOP + y, -dx * 0.3); ctx.strokeStyle = rgb(c); ctx.lineWidth = w * cam.s; ctx.stroke(); }
}

// ---------- 黄铜转臂 ----------
function brass(ctx, x0, y0, x1, y1, w) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = nx > 0 ? 1 : -1;
  const g = ctx.createLinearGradient(x0 - (nx * s * w) / 2, y0 - (ny * s * w) / 2, x0 + (nx * s * w) / 2, y0 + (ny * s * w) / 2);
  g.addColorStop(0, '#7a551c'); g.addColorStop(0.45, '#c99a45'); g.addColorStop(0.72, '#ffe9a8'); g.addColorStop(1, '#a67a2c');
  ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}
function knob(ctx, sx, sy, r) {
  const g = ctx.createRadialGradient(sx + r * 0.35, sy - r * 0.4, 1, sx, sy, r);
  g.addColorStop(0, '#fff0bd'); g.addColorStop(0.5, '#cf9e46'); g.addColorStop(1, '#6e4b16');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.9, 0, 0, 7); ctx.fill();
}
function gear(ctx, sx, sy, r, teeth, ang) {
  ctx.save(); ctx.translate(sx, sy); ctx.scale(1, CT); ctx.rotate(ang);
  const g = ctx.createLinearGradient(-r, r, r, -r); g.addColorStop(0, '#85601f'); g.addColorStop(0.6, '#d8a84c'); g.addColorStop(1, '#ffe5a0');
  ctx.fillStyle = g; ctx.beginPath();
  for (let i = 0; i < teeth * 4; i++) { const a = (i / (teeth * 4)) * 6.283, q = i % 4 < 2 ? r : r * 0.86; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(90,60,16,0.55)'; for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.17, 0, 7); ctx.fill(); }
  ctx.restore(); knob(ctx, sx, sy, r * 0.2);
}
const POST = [-4.0, -1.75];
const ARM_Y = 2.0;
function drawMachine(ctx, u, t, off) {
  const pts = chain(u).map(([x, z]) => [x + off[0], z + off[1]]);
  const hub = pts[0], tip = pts[pts.length - 1];
  const lift = off[2];
  const nozzleY = TOP + 0.13 + 0.6 * (1 - seg(t, 0.05, T0)) + lift;
  // 影子：光从右上方来，落在左边
  ctx.save();
  ctx.strokeStyle = 'rgba(126,98,96,0.17)'; ctx.lineCap = 'round';
  const sh = (x, z) => P(x - 0.55, TOP + 0.01, z + 0.16);
  for (let i = 0; i < 10; i++) { ctx.lineWidth = Math.max(0.035, 0.11 - i * 0.008) * cam.s; ctx.beginPath(); ctx.moveTo(...sh(...pts[i])); ctx.lineTo(...sh(...pts[i + 1])); ctx.stroke(); }
  ctx.restore();
  softShadow(ctx, tip[0] - 0.28, TOP + 0.01, tip[1] + 0.08, 0.36, 0.3, 0.3);
  // 台面上的支座和齿轮
  softShadow(ctx, POST[0] - 0.5, -0.6, POST[1] + 0.25, 1.3, 0.9, 0.34);
  cylinder(ctx, POST[0], POST[1], -0.6, -0.25, 0.78, ['#5e4113', '#b58734', '#ffe09a', '#8a6322'], '#c9983f');
  const ang = u * 6.283 * 4;
  gear(ctx, ...P(POST[0], -0.22, POST[1]), 0.6 * cam.s, 18, ang);
  gear(ctx, ...P(POST[0] + 0.78, -0.3, POST[1] + 0.52), 0.34 * cam.s, 11, -ang * 1.66 + 0.2);
  // 立柱和固定横梁
  const [bx, by] = P(POST[0], -0.22, POST[1]), [px, py] = P(POST[0], ARM_Y + lift, POST[1]);
  brass(ctx, bx, by, px, py, 0.2 * cam.s);
  const [hx, hy] = P(hub[0], ARM_Y + lift, hub[1]);
  brass(ctx, px, py, hx, hy, 0.075 * cam.s); brass(ctx, px, py + 0.2 * cam.s, lerp(px, hx, 0.3), lerp(py, hy, 0.3), 0.05 * cam.s);
  knob(ctx, px, py, 0.17 * cam.s);
  // 手摇柄
  const [cx0, cy0] = P(POST[0], 0.75, POST[1]);
  const cxx = cx0 - Math.cos(ang / 2) * 0.55 * cam.s, cyy = cy0 + Math.sin(ang / 2) * 0.55 * cam.s * CT;
  brass(ctx, cx0, cy0, cxx, cyy, 0.09 * cam.s); knob(ctx, cx0, cy0, 0.13 * cam.s);
  const [kx, ky] = [cxx, cyy - 0.14 * cam.s];
  ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 0.17 * cam.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cxx, cyy); ctx.lineTo(kx, ky - 0.12 * cam.s); ctx.stroke();
  // 轨道圆和转臂
  const sp = pts.map(([x, z], i) => P(x, ARM_Y + lift + Math.min(i, 14) * 0.012, z));
  for (let i = 0; i < 6; i++) {
    const r = F.list[i].r * cam.s;
    ctx.strokeStyle = `rgba(160,118,48,${0.55 - i * 0.05})`; ctx.lineWidth = Math.max(1.5, (0.022 - i * 0.002) * cam.s);
    ctx.beginPath(); ctx.ellipse(sp[i][0], sp[i][1], r, r * CT, 0, 0, 7); ctx.stroke();
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const w = clamp(F.list[i].r * 0.15, 0.042, 0.19) * cam.s;
    brass(ctx, sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], w);
    if (i < 12) knob(ctx, sp[i][0], sp[i][1], w * 0.78 + 3);
  }
  // 吊着的裱花袋：笔嘴正对末端
  const e = sp[sp.length - 1];
  const [nx, ny] = P(tip[0], nozzleY, tip[1]);
  brass(ctx, e[0], e[1], lerp(e[0], nx, 0.25), lerp(e[1], ny, 0.25), 0.05 * cam.s);
  const u0 = cam.s * 0.74;
  if (lift < 0.05 && t > T0 && t < T1) { ctx.strokeStyle = rgb(RASP); ctx.lineWidth = 0.07 * u0; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(...P(tip[0], TOP + 0.04, tip[1])); ctx.stroke(); }
  ctx.save(); ctx.translate(nx, ny); ctx.rotate(0.62);
  // 金属花嘴
  let g = ctx.createLinearGradient(-0.12 * u0, 0, 0.12 * u0, 0); g.addColorStop(0, '#7f8894'); g.addColorStop(0.65, '#f7f9fb'); g.addColorStop(1, '#9aa3ae');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-0.04 * u0, 0); ctx.lineTo(0.04 * u0, 0); ctx.lineTo(0.13 * u0, -0.3 * u0); ctx.lineTo(-0.13 * u0, -0.3 * u0); ctx.fill();
  // 布袋，里面透出果酱色
  g = ctx.createLinearGradient(-0.4 * u0, 0, 0.4 * u0, 0); g.addColorStop(0, '#d9c7b4'); g.addColorStop(0.6, '#fffaf2'); g.addColorStop(1, '#e6d6c2');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-0.13 * u0, -0.28 * u0); ctx.lineTo(0.13 * u0, -0.28 * u0);
  ctx.bezierCurveTo(0.34 * u0, -0.62 * u0, 0.46 * u0, -0.95 * u0, 0.3 * u0, -1.12 * u0); ctx.quadraticCurveTo(0.1 * u0, -1.22 * u0, 0.07 * u0, -1.3 * u0);
  ctx.lineTo(-0.07 * u0, -1.3 * u0); ctx.quadraticCurveTo(-0.1 * u0, -1.22 * u0, -0.3 * u0, -1.12 * u0); ctx.bezierCurveTo(-0.46 * u0, -0.95 * u0, -0.34 * u0, -0.62 * u0, -0.13 * u0, -0.28 * u0); ctx.fill();
  const level = lerp(0.86, 0.66, u);
  ctx.fillStyle = 'rgba(204,44,86,0.34)'; ctx.beginPath(); ctx.moveTo(-0.11 * u0, -0.32 * u0); ctx.lineTo(0.11 * u0, -0.32 * u0); ctx.quadraticCurveTo(0.36 * u0, -0.7 * u0, 0.28 * u0, -level * u0); ctx.quadraticCurveTo(0, -(level + 0.1) * u0, -0.28 * u0, -level * u0); ctx.quadraticCurveTo(-0.36 * u0, -0.7 * u0, -0.11 * u0, -0.32 * u0); ctx.fill();
  ctx.strokeStyle = 'rgba(150,124,100,0.35)'; ctx.lineWidth = 0.012 * u0; for (const k of [-0.16, -0.02, 0.13]) { ctx.beginPath(); ctx.moveTo(k * u0 * 0.4, -1.2 * u0); ctx.quadraticCurveTo(k * u0 * 1.6, -0.9 * u0, k * u0 * 0.8, -0.55 * u0); ctx.stroke(); }
  brass(ctx, -0.09 * u0, -1.22 * u0, 0.09 * u0, -1.22 * u0, 0.07 * u0);
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '器械描迹',
  shots: [{ t: 0, name: '转臂带着裱花袋画茶壶' }],
  events: [{ t: T0, name: '花嘴落下开画' }, { t: T1, name: '一圈画完回到起点' }, { t: 6.05, name: '覆盆子落上壶盖' }],
  async load() {
    F = terms();
    TRACE = []; for (let i = 0; i <= 1440; i++) TRACE.push(end(i / 1440));
    marble = makeMarble(); frost = makeFrost(); rasp = makeRasp();
  },
  shutter(t) { return t > T0 && t < T1 + 0.8 ? 3 : 1; },
  draw(ctx, t) {
    const k = seg(t, 0, T1), k2 = seg(t, T1, T1 + 0.9);
    cam = { x: lerp(lerp(-0.62, -0.25, k), 0.02, k2), z: lerp(lerp(-0.45, -0.3, k), -0.1, k2), s: lerp(lerp(192, 210, k), 232, k2) };
    // 台面
    const [mx, my] = P(-7, -0.62, -5.4), mw = 14 * cam.s, mh = 10 * cam.s * CT * 1.15;
    ctx.fillStyle = '#e4e2de'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(marble, mx, my, mw, mh);
    drawProps(ctx);
    drawStandAndCake(ctx);
    const u = uAt(t);
    drawIcing(ctx, u);
    // 画完后整套转臂抬起、移到左后方
    const go = seg(t, T1 + 0.1, T1 + 0.95);
    const off = [-4.6 * go, -1.9 * go, 0.9 * seg(t, T1, T1 + 0.45)];
    // 一颗覆盆子落到壶盖顶上
    const fall = 6.05, q = t - fall;
    let top = TRACE[0];
    for (const p of TRACE) if (p[1] < top[1]) top = p;
    if (q > -0.32) {
      const y = q < 0 ? TOP + 0.2 + 26 * q * q : TOP + 0.2 + Math.abs(Math.sin(q * 15)) * 0.16 * Math.exp(-q * 8);
      softShadow(ctx, top[0] - 0.1, TOP + 0.02, top[1] + 0.03, 0.3, 0.28, 0.34 * clamp(1 - (y - TOP) / 2.6, 0, 1));
      drawRasp(ctx, top[0], y, top[1] - 0.02, 0.23, 0.3, q > 0 && q < 0.09 ? 0.86 : 1);
    }
    drawMachine(ctx, u, t, off);
    // 右侧窗光和淡淡的暗角
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(60,70,100,0.10)'); g.addColorStop(0.55, 'rgba(255,250,240,0)'); g.addColorStop(1, 'rgba(255,244,218,0.16)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  },
};
