// 162 漏斗涡旋：秋天正午，一股小旋风整堆卷走刚扫好的落叶，拧成一根上宽下窄的叶柱。
// 每片叶子的位置由时间直接算出：被卷起的时刻、高度、离轴半径、角速度都不同，所以看得见“边转、边升、边离轴变远”。
import { seg, keys, ease, hash, layer, lerp, clamp, noise } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6, HT = 5.7;
const SUN = norm([0.42, 0.74, 0.52]);
function norm(a) { const l = Math.hypot(...a); return a.map((v) => v / l); }
const sm = (t, a, b) => seg(t, a, b, ease.glide);
const R = (h) => 0.34 + 2.25 * Math.pow(clamp(h / HT), 1.55);          // 漏斗轮廓：下窄上宽

// ── 镜头 ──
function camAt(t) {
  const pitch = keys(t, [[0, 0.028], [1.2, 0.045], [3.0, 0.125], [4.3, 0.12], [6, 0.04]]);
  const z = keys(t, [[0, 8.6], [2.8, 10.3], [6, 9.0]]);
  const F = H / 2 / Math.tan((40 * Math.PI) / 360);
  return { eye: [0, 1.55, z], c: Math.cos(pitch), s: Math.sin(pitch), F, pitch };
}
function proj(cam, p) {
  const dx = p[0] - cam.eye[0], dy = p[1] - cam.eye[1], dz = p[2] - cam.eye[2];
  const Z = dy * cam.s - dz * cam.c, Y = dy * cam.c + dz * cam.s;
  return [W / 2 + (cam.F * dx) / Z, H / 2 - (cam.F * Y) / Z, Z];
}

// ── 旋风 ──
const centerX = (t) => keys(t, [[0, -5.3], [1.35, -0.15, ease.glide], [2.6, 0.22], [3.6, -0.18], [4.4, 0.05], [6, 0.4]]);
const centerZ = (t) => 0.25 * Math.sin(t * 1.9);
const power = (t) => sm(t, 0.95, 2.0) * (1 - sm(t, 4.25, 4.75));

// ── 叶子 ──
const N = 2300;
const LEAVES = Array.from({ length: N }, (_, i) => {
  const r = (k) => hash(i, k, 7);
  const rr = 1.75 * Math.sqrt(r(1)) * (r(9) < 0.08 ? 1.7 : 1), th = r(2) * Math.PI * 2;
  const y = Math.max(0.015, (1 - Math.min(1, (rr / 1.8) ** 2)) * 0.95 * (0.35 + 0.65 * Math.sqrt(r(3))));
  const hm = HT * Math.pow(r(5), 0.82) * (r(10) < 0.04 ? 1.12 : 1);
  return {
    rr, th, y, hm,
    tau: 1.02 + (rr / 1.8) * 0.3 + (1 - clamp(y / 0.95)) * 0.85 + r(4) * 0.22,
    k: 0.72 + 0.46 * r(6) + (r(11) < 0.05 ? 0.35 : 0),
    w: (2 * Math.PI) / (0.62 + 0.85 * clamp(hm / HT) + 0.2 * r(12)),
    size: 0.075 + 0.07 * r(7) ** 1.4,
    col: Math.floor(r(8) * 7), shape: r(13) < 0.62 ? 0 : 1,
    yaw: r(14) * 6.28, tilt: (r(15) - 0.5) * 0.8, s1: (r(16) - 0.5) * 9, s2: (r(17) - 0.5) * 11,
    ts: 4.22 + 0.25 * r(18), fall: 3.1 + 2.6 * r(19), rest: r(20) * 0.04, ph: r(21) * 6.28,
  };
});

// 返回 [x, y, z, yaw, tilt, 离地高]
function leafAt(L, t) {
  const rest = [L.rr * Math.cos(L.th), L.y, L.rr * Math.sin(L.th) * 0.75];
  // 起风前：靠左的先抖一下
  if (t <= L.tau) {
    const near = Math.exp(-((centerX(t) - rest[0]) ** 2) / 3) * sm(t, 0.5, 1.0);
    const j = near * Math.max(0, Math.sin(t * 17 + L.ph)) * 0.1 * (L.y > 0.35 ? 1 : 0.2);
    return [rest[0], rest[1] + j, rest[2], L.yaw, L.tilt + j * 6, rest[1]];
  }
  const tt = Math.min(t, L.ts), a = tt - L.tau;
  const h = 0.05 + L.hm * (1 - Math.exp(-a * 1.45)) + 0.07 * Math.sin(a * 5 + L.ph);
  const ang = L.th + L.w * (a - 0.22 * (1 - Math.exp(-a * 4.5)));
  const rad = R(h) * L.k;
  const w = sm(a, 0, 0.55);
  const orb = [centerX(tt) + rad * Math.cos(ang), h, centerZ(tt) + rad * Math.sin(ang) * 0.82];
  let p = [lerp(rest[0], orb[0], w), lerp(rest[1], orb[1], sm(a, 0, 0.35)), lerp(rest[2], orb[2], w)];
  let yaw = L.yaw + (ang - L.th) + L.s1 * a, tilt = L.tilt + L.s2 * a * w;
  if (t > L.ts) {                                                     // 风停：顺着切线甩出去，打着转飘落
    const land = p[1] / L.fall + 0.33, b = Math.min(t - L.ts, land), v = L.w * rad * 0.34;
    const k = (1 - Math.exp(-b * 2.1)) / 2.1;
    const flat = sm(b, land - 0.25, land);
    p = [p[0] - Math.sin(ang) * v * k + 0.16 * Math.sin(b * 7 + L.ph) * (1 - flat),
      Math.max(L.rest, p[1] - L.fall * (b - (1 - Math.exp(-b * 3)) / 3)),
      p[2] + Math.cos(ang) * v * k * 0.8];
    yaw += 1.6 * b; tilt += 3.2 * Math.sin(b * 5 + L.ph) * (1 - flat);
    tilt = lerp(tilt, L.tilt * 0.6 + Math.round((tilt - L.tilt * 0.6) / Math.PI) * Math.PI, flat);
  }
  return [p[0], p[1], p[2], yaw, tilt, p[1]];
}

// ── 叶子贴图：两种叶形 × 七个颜色 × 五档受光 ──
const COLORS = ['#d2361c', '#ea6a17', '#f59a14', '#f8c524', '#b32a1d', '#d98b2b', '#e8501c'];
const LV = [0.56, 0.74, 0.92, 1.08, 1.24];
function mul(hex, k) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const o = c.map((v) => (k <= 1 ? v * k : v + (255 - v) * (k - 1) * 0.9));
  return `rgb(${o.map((v) => Math.round(v)).join(',')})`;
}
function leafPath(g, shape) {
  g.beginPath();
  if (shape === 0) {                                                  // 枫叶
    const P = [[0, -1], [0.14, -0.62], [0.42, -0.74], [0.36, -0.36], [0.72, -0.48], [0.68, -0.2], [0.98, -0.1], [0.66, 0.14], [0.78, 0.44], [0.3, 0.34], [0.34, 0.62], [0.05, 0.48]];
    g.moveTo(0, -1);
    for (const [x, y] of P.slice(1)) g.lineTo(x, y);
    g.lineTo(0, 0.56);
    for (let i = P.length - 1; i > 0; i--) g.lineTo(-P[i][0], P[i][1]);
  } else {                                                            // 椭圆叶
    g.moveTo(0, -1);
    g.bezierCurveTo(0.45, -0.72, 0.66, -0.1, 0.44, 0.34); g.bezierCurveTo(0.3, 0.6, 0.1, 0.66, 0, 0.68);
    g.bezierCurveTo(-0.1, 0.66, -0.3, 0.6, -0.44, 0.34); g.bezierCurveTo(-0.66, -0.1, -0.45, -0.72, 0, -1);
  }
  g.closePath();
}
const sprite = (shape, col, lv) => layer(`leaf${shape}-${col}-${lv}`, 96, 96, (g) => {
  g.translate(48, 48); g.scale(44, 44);
  const base = COLORS[col], k = LV[lv];
  leafPath(g, shape);
  const gr = g.createLinearGradient(-0.8, -0.8, 0.8, 0.8); gr.addColorStop(0, mul(base, k * 1.12)); gr.addColorStop(1, mul(base, k * 0.8));
  g.fillStyle = gr; g.fill();
  g.lineWidth = 0.05; g.strokeStyle = mul(base, k * 0.7); g.stroke();
  g.strokeStyle = mul(base, Math.min(1.5, k * 1.32)); g.lineWidth = 0.055; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 1.02); g.lineTo(0, -0.82);
  for (const [y, dx, dy] of [[0.25, 0.62, -0.12], [-0.1, 0.55, -0.34], [-0.45, 0.28, -0.26]]) { g.moveTo(0, y); g.lineTo(dx, y + dy); g.moveTo(0, y); g.lineTo(-dx, y + dy); }
  g.stroke();
});
const shadowSprite = () => layer('leafsh', 48, 48, (g) => { g.translate(24, 24); g.scale(22, 22); leafPath(g, 0); g.fillStyle = '#132005'; g.fill(); });

function drawLeaf(ctx, cam, L, s, scaleK = 1) {
  const [x, y, z, yaw, tilt] = s;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
  const u = [cy, 0, sy], v = [-sy * ct, st, cy * ct];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const c = proj(cam, [x, y, z]); if (c[2] < 0.5) return;
  const sz = L.size * scaleK;
  const a = proj(cam, [x + u[0] * sz, y + u[1] * sz, z + u[2] * sz]), b = proj(cam, [x + v[0] * sz, y + v[1] * sz, z + v[2] * sz]);
  const view = (cam.eye[0] - x) * n[0] + (cam.eye[1] - y) * n[1] + (cam.eye[2] - z) * n[2];
  let d = (n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]) * Math.sign(view);
  // 正面受光越亮；背着太阳时，叶子透光，也不发黑
  const lit = d > 0 ? 0.42 + 0.75 * d : 0.36 - 0.34 * d;
  const lv = clamp(Math.round((lit - 0.34) * 5), 0, 4);
  ctx.setTransform(a[0] - c[0], a[1] - c[1], b[0] - c[0], b[1] - c[1], c[0], c[1]);
  ctx.drawImage(sprite(L.shape, L.col, lv), -1.09, -1.09, 2.18, 2.18);
}

// ── 背景 ──
const skyLayer = () => layer('sky', W, 1500, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#2474cf'); gr.addColorStop(0.55, '#63b0ea'); gr.addColorStop(1, '#d6effb');
  g.fillStyle = gr; g.fillRect(0, 0, W, 1500);
  for (let c = 0; c < 9; c++) {
    const cx = hash(c, 1) * W, cy = 130 + hash(c, 2) * 560, s = 60 + hash(c, 3) * 110;
    for (let k = 0; k < 46; k++) {
      const x = cx + (hash(c, k, 4) - 0.5) * s * 4.4, r = s * (0.22 + 0.5 * hash(c, k, 5)) * (1 - Math.abs(x - cx) / (s * 2.8));
      const y = cy - hash(c, k, 6) * r * 0.9;
      const q = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
      q.addColorStop(0, 'rgba(255,255,255,0.75)'); q.addColorStop(0.6, 'rgba(246,251,255,0.45)'); q.addColorStop(1, 'rgba(235,246,255,0)');
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }
});
// 远处的树林和红屋顶
const farLayer = () => layer('far', W + 200, 460, (g) => {
  const rows = [[250, 70, ['#8fae9c', '#a5b38c', '#b9a983', '#97b0a0'], 1], [305, 92, ['#c9842f', '#8f9a3b', '#d5a12d', '#b4542c', '#6f8a3c'], 2]];
  for (const [base, s, cols, sd] of rows) {
    for (let i = 0; i < 70; i++) {
      const x = i * 31 + (hash(i, sd) - 0.5) * 30, h = s * (0.55 + 0.75 * hash(i, sd, 2)), col = cols[Math.floor(hash(i, sd, 3) * cols.length)];
      for (let k = 0; k < 26; k++) {
        const dx = (hash(i, k, sd) - 0.5) * h * 0.9, dy = -hash(i, k, sd + 1) * h, r = h * (0.13 + 0.14 * hash(i, k, sd + 2));
        g.fillStyle = col; g.beginPath(); g.arc(x + dx * (1 - Math.abs(dy + h * 0.45) / (h * 1.3)), base + dy, r, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,240,180,0.22)'; g.beginPath(); g.arc(x + dx * 0.8 + r * 0.25, base + dy - r * 0.3, r * 0.55, 0, 7); g.fill();
      }
      g.fillStyle = col; g.fillRect(x - h * 0.45, base - h * 0.18, h * 0.9, h * 0.5);
    }
  }
  // 红仓房
  const bx = 1560, by = 318;
  g.fillStyle = '#b8402c'; g.fillRect(bx, by - 112, 190, 112);
  g.fillStyle = '#8f2f22'; for (let i = 0; i < 12; i++) g.fillRect(bx + i * 16, by - 112, 2.5, 112);
  g.fillStyle = '#5d3a34'; g.beginPath(); g.moveTo(bx - 16, by - 108); g.lineTo(bx + 45, by - 172); g.lineTo(bx + 145, by - 172); g.lineTo(bx + 206, by - 108); g.closePath(); g.fill();
  g.fillStyle = '#f4efe2'; g.fillRect(bx + 72, by - 66, 46, 66); g.fillStyle = '#8f2f22'; g.fillRect(bx + 77, by - 61, 36, 61);
  g.strokeStyle = '#f4efe2'; g.lineWidth = 4; g.beginPath(); g.moveTo(bx + 77, by - 61); g.lineTo(bx + 113, by); g.moveTo(bx + 113, by - 61); g.lineTo(bx + 77, by); g.stroke();
});

function ground(ctx, cam, t) {
  const hz = H / 2 + cam.F * Math.tan(cam.pitch);
  const gr = ctx.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, '#b9bd55'); gr.addColorStop(0.25, '#a0ab3a'); gr.addColorStop(1, '#748a22');
  ctx.fillStyle = gr; ctx.fillRect(0, hz, W, H - hz + 2);
  // 草地上一块块深浅
  for (let i = 0; i < 90; i++) {
    const p = proj(cam, [(hash(i, 31) - 0.5) * 34, 0, 6 - hash(i, 32) ** 1.3 * 26]); if (p[2] < 1) continue;
    const r = ((0.6 + hash(i, 33) * 1.5) * cam.F) / p[2];
    ctx.fillStyle = hash(i, 34) < 0.5 ? 'rgba(232,214,90,0.20)' : 'rgba(64,92,20,0.18)';
    ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.16, 0, 0, 7); ctx.fill();
  }
  // 草叶，风来了朝旋风倒
  const cx = centerX(t), pw = sm(t, 0.0, 0.6) * (1 - sm(t, 4.3, 4.9));
  for (let i = 0; i < 4200; i++) {
    const x = (hash(i, 41) - 0.5) * 22, z = 6.6 - hash(i, 42) ** 1.5 * 17;
    const p = proj(cam, [x, 0, z]); if (p[2] < 1.4 || p[0] < -20 || p[0] > W + 20 || p[1] > H + 40) continue;
    const h = 0.08 + 0.16 * hash(i, 43), d = Math.hypot(x - cx, z);
    const bend = pw * Math.exp((-d * d) / 7) * clamp((cx - x) * 0.6, -1, 1) * 0.22 + 0.02 * Math.sin(t * 3 + x * 1.3 + i);
    const q = proj(cam, [x + bend + (hash(i, 44) - 0.5) * 0.06, h, z]);
    ctx.strokeStyle = ['#c6c94e', '#8da52c', '#5f7d1c', '#d9c75a', '#a7b83a'][i % 5];
    ctx.lineWidth = Math.max(1, (0.022 * cam.F) / p[2]);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
}
function fence(ctx, cam) {
  const z = -9.5;
  const rail = (y0, y1) => { const a = proj(cam, [-14, y0, z - 0.06]), b = proj(cam, [14, y0, z - 0.06]), c = proj(cam, [14, y1, z - 0.06]); ctx.fillStyle = '#d9d4c6'; ctx.fillRect(a[0], c[1], b[0] - a[0], a[1] - c[1]); };
  rail(0.35, 0.47); rail(0.85, 0.97);
  for (let i = -40; i <= 40; i++) {
    const x = i * 0.36, p = proj(cam, [x, 0, z]), q = proj(cam, [x, 1.15, z]), w = (0.17 * cam.F) / p[2];
    if (p[0] < -40 || p[0] > W + 40) continue;
    ctx.fillStyle = 'rgba(40,50,10,0.28)'; ctx.fillRect(p[0] - w * 0.9, p[1] - 3, w * 1.5, 7);
    ctx.fillStyle = '#fbf8ee'; ctx.beginPath(); ctx.moveTo(p[0] - w / 2, p[1]); ctx.lineTo(p[0] - w / 2, q[1]); ctx.lineTo(p[0], q[1] - w * 0.7); ctx.lineTo(p[0] + w / 2, q[1]); ctx.lineTo(p[0] + w / 2, p[1]); ctx.fill();
    ctx.fillStyle = '#d5cfbd'; ctx.fillRect(p[0] - w / 2, q[1], w * 0.28, p[1] - q[1]);
  }
}
// 左边压角的大树：树干和垂下来的枝叶
const treeLayer = () => layer('tree', 760, 1180, (g) => {
  const gr = g.createLinearGradient(40, 0, 210, 0); gr.addColorStop(0, '#3c2a1c'); gr.addColorStop(0.55, '#6b4a2e'); gr.addColorStop(0.85, '#b88a55'); gr.addColorStop(1, '#8a6440');
  g.fillStyle = gr; g.beginPath(); g.moveTo(40, 1180); g.bezierCurveTo(90, 900, 70, 500, 50, -20); g.lineTo(175, -20); g.bezierCurveTo(170, 430, 185, 880, 265, 1180); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,26,14,0.5)'; g.lineWidth = 3;
  for (let i = 0; i < 120; i++) { const x = 60 + hash(i, 61) * 130, y = hash(i, 62) * 1150; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + 25, x - 5, y + 45, x + 2, y + 70 + hash(i, 63) * 40); g.stroke(); }
  g.strokeStyle = '#5a3d26'; g.lineCap = 'round';
  for (const [w, pts] of [[30, [[150, 190], [300, 120], [460, 135]]], [18, [[250, 140], [330, 60], [520, 30]]], [12, [[340, 128], [430, 200], [520, 215]]]]) { g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke(); }
  for (let i = 0; i < 520; i++) {
    const a = hash(i, 71), x = 60 + a * 560 + (hash(i, 72) - 0.5) * 90, y = hash(i, 73) * (210 - a * 130) + (hash(i, 74) < 0.07 ? 110 : 0);
    const col = [0, 1, 2, 3, 6, 4][i % 6], s = 22 + hash(i, 75) * 16;
    g.save(); g.translate(x, y); g.rotate(hash(i, 76) * 6.28); g.scale(1, 0.55 + 0.45 * hash(i, 77));
    g.drawImage(sprite(i % 3 ? 0 : 1, col, 1 + (i % 4)), -s, -s, s * 2, s * 2); g.restore();
  }
});

// ── 钉耙和草帽 ──
function rake(ctx, cam, t) {
  const base = [1.75, 0.05, 0.75];
  const fall = keys(t, [[0, 0.16], [1.3, 0.16], [1.55, 0.02], [2.15, 1.5, ease.leave], [2.28, 1.36], [2.42, 1.5]]);
  const axis = [Math.sin(fall), Math.cos(fall), 0.06], side = [0.12, 0, 0.99];
  const P = (l, s = 0) => [base[0] + axis[0] * l + side[0] * s, Math.max(0.05, base[1] + axis[1] * l), base[2] + axis[2] * l + side[2] * s];
  const line = (a, b, w, col) => { const p = proj(cam, a), q = proj(cam, b); ctx.strokeStyle = col; ctx.lineWidth = (w * cam.F) / p[2]; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
  // 影子
  const s0 = proj(cam, [base[0], 0, base[2]]), tip = P(2.45), s1 = proj(cam, [tip[0] - SUN[0] * tip[1] / SUN[1], 0, tip[2] - SUN[2] * tip[1] / SUN[1]]);
  ctx.strokeStyle = 'rgba(30,44,6,0.35)'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.stroke();
  line(P(0.16), P(2.45), 0.085, '#8a5a2c'); line(P(0.16, 0.018), P(2.45, 0.018), 0.03, '#e2b277');
  line(P(0.14, -0.36), P(0.14, 0.36), 0.085, '#c2452f');
  for (let i = -4; i <= 4; i++) line(P(0.13, i * 0.085), P(-0.06, i * 0.095), 0.028, '#5d6670');
  return P(2.45);
}
function hatAt(t) {
  const onRake = [1.75 + Math.sin(0.16) * 2.45, 0.05 + Math.cos(0.16) * 2.45 + 0.04, 0.75 + 0.15];
  if (t < 1.45) return { p: [onRake[0], onRake[1] + 0.015 * Math.sin(t * 23) * sm(t, 0.9, 1.4), onRake[2]], roll: -0.16, spin: 0 };
  const orbit = (tt) => {
    const a = tt - 1.45, h = lerp(onRake[1], 4.15, sm(a, 0, 1.6)) + 0.18 * Math.sin(a * 3.4);
    const ang = 0.5 + 3.6 * (a - 0.3 * (1 - Math.exp(-a * 3))), r = R(h) * 1.08;
    const w = sm(a, 0, 0.6);
    return [lerp(onRake[0], centerX(tt) + r * Math.cos(ang), w), h, lerp(onRake[2], centerZ(tt) + r * Math.sin(ang) * 0.9, w)];
  };
  if (t < 4.35) return { p: orbit(t), roll: 0.35 * Math.sin((t - 1.45) * 5), spin: (t - 1.45) * 6 };
  const p0 = orbit(4.35), land = 5.5, k = sm(t, 4.35, land), end = [-0.55, 0.3, 2.2];
  const fy = Math.max(0, 1 - ((t - 4.35) / (land - 4.35)) ** 1.6);
  const bounce = t > land ? 0.22 * Math.abs(Math.sin((t - land) * 11)) * Math.exp(-(t - land) * 6) : 0;
  return { p: [lerp(p0[0], end[0], k) + 0.35 * Math.sin((t - 4.35) * 7) * fy, end[1] + (p0[1] - end[1]) * fy + bounce, lerp(p0[2], end[2], k)], roll: 0.5 * Math.sin((t - 4.35) * 9) * fy + (t > land ? 0.12 * Math.exp(-(t - land) * 5) * Math.sin((t - land) * 16) : 0) - 0.05, spin: 17 - 4 * fy };
}
function hat(ctx, cam, t) {
  const { p, roll, spin } = hatAt(t);
  // 帽子自己的影子
  const g = proj(cam, [p[0] - SUN[0] * p[1] / SUN[1], 0, p[2] - SUN[2] * p[1] / SUN[1]]);
  ctx.fillStyle = `rgba(30,44,6,${0.36 - clamp(p[1] / 6) * 0.2})`; ctx.beginPath(); ctx.ellipse(g[0], g[1], (0.55 * cam.F) / g[2], (0.15 * cam.F) / g[2], 0, 0, 7); ctx.fill();
  const c = proj(cam, p), u = (cam.F / c[2]);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(roll); ctx.scale(u, u);
  const tiltY = clamp(0.3 - (p[1] - 1.55) * 0.05, 0.14, 0.42);         // 从下往上看时能看见帽檐底
  const brim = (r, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, 7); ctx.fill(); };
  brim(0.56, 0.56 * tiltY, '#b3873f'); ctx.translate(0, -0.025); brim(0.55, 0.55 * tiltY, '#f0cd78');
  ctx.strokeStyle = 'rgba(150,108,44,0.55)'; ctx.lineWidth = 0.012;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 0.34 + i * 0.058, (0.34 + i * 0.058) * tiltY, 0, 0, 7); ctx.stroke(); }
  const gr = ctx.createLinearGradient(-0.3, 0, 0.3, 0); gr.addColorStop(0, '#c99b4c'); gr.addColorStop(0.62, '#ffe29a'); gr.addColorStop(1, '#e8bd66');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-0.29, -0.01); ctx.bezierCurveTo(-0.29, -0.36, -0.17, -0.38, 0, -0.38); ctx.bezierCurveTo(0.17, -0.38, 0.29, -0.36, 0.29, -0.01); ctx.ellipse(0, -0.01, 0.29, 0.29 * tiltY, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#c8341f'; ctx.lineWidth = 0.085; ctx.beginPath(); ctx.ellipse(0, -0.065, 0.288, 0.29 * tiltY, 0, 0.02, Math.PI - 0.02); ctx.stroke();
  // 飘带随着转
  ctx.strokeStyle = '#c8341f'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
  const bx = 0.27 * Math.cos(spin), lag = t > 1.45 && t < 5.5 ? 0.34 : 0.06;
  for (const d of [0, 1]) { ctx.beginPath(); ctx.moveTo(bx, -0.05); ctx.quadraticCurveTo(bx + lag * 0.7, 0.05 + 0.07 * Math.sin(t * 19 + d * 2), bx + lag + d * 0.05, 0.08 + d * 0.07 + 0.08 * Math.sin(t * 15 + d)); ctx.stroke(); }
  ctx.restore();
}

// ── 尘土：贴地的一团，加上勾出漏斗轮廓的几缕气流 ──
const puffSprite = () => layer('puff', 128, 128, (g) => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(226,196,138,0.9)'); q.addColorStop(0.55, 'rgba(214,182,122,0.42)'); q.addColorStop(1, 'rgba(205,170,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
function streaks(ctx, cam, t, front) {
  const k = power(t) * 0.9 + sm(t, 0.0, 0.7) * (1 - sm(t, 1.0, 1.6)) * 0.55; if (k <= 0.01) return;
  const cx = centerX(t), cz = centerZ(t), top = lerp(1.1, HT + 0.2, sm(t, 1.45, 3.1));
  ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const h = (i / 150) ** 1.05 * top + 0.05 + ((hash(i, 81) + t * 0.55) % 1) * 0.3;
    const a0 = hash(i, 82) * 6.28 + t * (10.5 - 5.5 * (h / HT)), len = 0.5 + 1.3 * hash(i, 83), rr = R(h) * (0.82 + 0.28 * hash(i, 84));
    const isFront = Math.sin(a0 + len / 2) > 0; if (isFront !== front) continue;
    ctx.beginPath();
    for (let j = 0; j <= 8; j++) {
      const a = a0 + (len * j) / 8, p = proj(cam, [cx + rr * Math.cos(a), h + j * 0.028, cz + rr * Math.sin(a) * 0.82]);
      j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
    }
    const warm = i % 3 === 0;
    ctx.strokeStyle = warm ? `rgba(178,138,84,${(front ? 0.17 : 0.24) * k})` : `rgba(255,246,220,${(front ? 0.13 : 0.22) * k})`;
    ctx.lineWidth = ((0.05 + 0.13 * hash(i, 85)) * cam.F) / cam.eye[2];
    ctx.stroke();
  }
}
function puffs(ctx, cam, t, front) {
  const k = power(t) + sm(t, 0.0, 0.5) * (1 - sm(t, 1.0, 1.8)) * 0.8 + sm(t, 4.3, 4.6) * (1 - sm(t, 4.8, 5.8)) * 0.5; if (k <= 0.01) return;
  const cx = centerX(Math.min(t, 4.5)), cz = centerZ(Math.min(t, 4.5)), spread = 1 + sm(t, 4.3, 5.6) * 2.2;
  for (let i = 0; i < 60; i++) {
    const a = hash(i, 91) * 6.28 + Math.min(t, 4.5) * (7 - 2 * hash(i, 92)), rr = (0.25 + 1.35 * hash(i, 93) ** 1.5) * spread;
    if (Math.sin(a) > 0 !== front) continue;
    const h = 0.05 + 0.75 * hash(i, 94) ** 2 + 0.15 * Math.sin(t * 4 + i);
    const p = proj(cam, [cx + rr * Math.cos(a), h, cz + rr * Math.sin(a) * 0.82]), r = ((0.28 + 0.42 * hash(i, 95)) * cam.F) / p[2];
    ctx.globalAlpha = clamp(k) * (front ? 0.3 : 0.5);
    ctx.drawImage(puffSprite(), p[0] - r, p[1] - r * 0.72, r * 2, r * 1.44);
  }
  ctx.globalAlpha = 1;
}

let shadowCv;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '后院', from: 0, to: DUR, what: '小旋风从左边过来，卷起整堆落叶和草帽拧成漏斗，风一停叶子落满草地', hero: '叶子拧成的漏斗，占画面高八成', cam: '固定机位，跟着漏斗抬头再低头', why: '看清下窄上宽和向上爬' }],
  events: [{ t: 0.5, what: '尘旋靠近' }, { t: 1.4, what: '草帽被掀起' }, { t: 2.2, what: '钉耙倒下，漏斗立起来' }, { t: 4.3, what: '风停' }, { t: 5.5, what: '草帽落地' }],
  load() { shadowCv = document.createElement('canvas'); shadowCv.width = W / 2; shadowCv.height = H / 2; },
  shutter: (t) => (t > 0.9 && t < 5.6 ? 5 : 1),
  draw(ctx, t) {
    const cam = camAt(t), hz = H / 2 + cam.F * Math.tan(cam.pitch);
    const base = ctx.getTransform();
    ctx.drawImage(skyLayer(), 0, hz - 1080);
    ctx.drawImage(farLayer(), -100, hz - 318);
    ground(ctx, cam, t);
    fence(ctx, cam);
    // 地上本来就落着的叶子
    for (let i = 0; i < 300; i++) {
      const x = (hash(i, 51) - 0.5) * 18, z = 5.5 - hash(i, 52) ** 1.3 * 13;
      drawLeaf(ctx, cam, { size: 0.07 + 0.05 * hash(i, 53), shape: i % 3 ? 0 : 1, col: (i * 5) % 7 }, [x, 0.02, z, hash(i, 54) * 6.28, (hash(i, 55) - 0.5) * 0.5]);
      ctx.setTransform(base);
    }
    const S = LEAVES.map((L) => leafAt(L, t));
    // 影子单独画在一层上，再整层压到草地上
    const sg = shadowCv.getContext('2d');
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W / 2, H / 2);
    const ss = shadowSprite();
    for (let i = 0; i < N; i += 1) {
      const [x, y, z, yaw] = S[i], L = LEAVES[i];
      const p = proj(cam, [x - (SUN[0] * y) / SUN[1], 0, z - (SUN[2] * y) / SUN[1]]); if (p[2] < 1) continue;
      const r = (L.size * cam.F * (1 + y * 0.12)) / p[2] / 2;
      sg.setTransform(Math.cos(yaw) * r, Math.sin(yaw) * r * 0.3, -Math.sin(yaw) * r, Math.cos(yaw) * r * 0.3, p[0] / 2, p[1] / 2);
      sg.globalAlpha = clamp(0.95 - y * 0.11, 0.25, 0.95); sg.drawImage(ss, -1.2, -1.2, 2.4, 2.4);
    }
    ctx.globalAlpha = 0.46; ctx.filter = 'blur(2.5px)'; ctx.drawImage(shadowCv, 0, 0, W, H); ctx.filter = 'none'; ctx.globalAlpha = 1;
    puffs(ctx, cam, t, false); streaks(ctx, cam, t, false);
    // 钉耙、草帽和叶子一起按远近排序
    const items = S.map((s, i) => [(cam.eye[2] - s[2]), i]);
    const hp = hatAt(t).p;
    items.push([cam.eye[2] - hp[2], -1], [cam.eye[2] - 0.75, -2]);
    items.sort((a, b) => b[0] - a[0]);
    for (const [, i] of items) {
      if (i === -1) hat(ctx, cam, t);
      else if (i === -2) rake(ctx, cam, t);
      else drawLeaf(ctx, cam, LEAVES[i], S[i], 1.12);
      ctx.setTransform(base);
    }
    streaks(ctx, cam, t, true); puffs(ctx, cam, t, true);
    ctx.drawImage(treeLayer(), -40 - (cam.eye[2] - 9.4) * 25, -110 + (cam.pitch - 0.04) * 700);
    // 正午的太阳：右上角一层暖光
    const q = ctx.createRadialGradient(W + 80, -80, 50, W + 80, -80, 1300); q.addColorStop(0, 'rgba(255,238,170,0.55)'); q.addColorStop(1, 'rgba(255,238,170,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  },
};
