// 068 交叉溶解：同一棵大树、同一架红秋千。阴天雪地里秋千空着轻轻晃，叠化到盛夏正午，孩子坐在上面越荡越高，跳下来落进草里。
import { seg, ease, keys, spring, clamp, lerp, hash, noise } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 7;
const D0 = 2.6, D1 = 3.35;                       // 叠化 0.75 秒
const TAU = Math.PI * 2;
const PIVOT = [1232, 388], LEN = 462;             // 秋千挂点和绳长
const JUMP = 5.5, LAND = 6.12;

const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ground = (x) => 902 - 26 * Math.exp(-(((x - 860) / 420) ** 2)) + 8 * Math.sin(x * 0.006 + 1);

// ── 树的骨架：两季共用，叠化时不分叉 ─────
const BR = [];                                    // { pts, w0, w1 }
const TIPS = [];
function branch(x, y, ang, len, w, depth, seed, curve = 0) {
  const pts = [[x, y]]; let a = ang;
  for (let i = 1; i <= 6; i++) { a += curve / 6 + (hash(seed, i) - 0.5) * 0.24; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; pts.push([x, y]); }
  BR.push({ pts, w0: w, w1: w * 0.62, depth });
  if (depth >= 4 || w < 7) { TIPS.push([x, y]); return; }
  const n = depth === 0 ? 3 : 2;
  for (let k = 0; k < n; k++) { const s = k - (n - 1) / 2; branch(x, y, a + s * (0.72 + 0.3 * hash(seed, k, 2)) - (a + Math.PI / 2) * 0.1, len * (0.68 + 0.18 * hash(seed, k, 3)), w * 0.6, depth + 1, seed * 3 + k + 1); }
  if (depth > 0) branch(pts[3][0], pts[3][1], a + (hash(seed, 9) > 0.5 ? 1 : -1) * 1.05, len * 0.5, w * 0.34, depth + 2, seed * 7 + 5);
}
function skeleton() {
  BR.length = 0; TIPS.length = 0;
  BR.push({ pts: [[838, 930], [852, 860], [866, 770], [866, 680], [858, 600], [866, 520]], w0: 150, w1: 96, depth: 0 });
  branch(866, 535, -2.45, 270, 78, 1, 11, 0.3);
  branch(866, 520, -1.72, 250, 84, 1, 23, -0.1);
  branch(866, 540, -0.82, 260, 66, 1, 37, -0.25);
  // 挂秋千的那根粗横枝
  BR.push({ pts: [[862, 590], [940, 500], [1040, 428], [1140, 396], [1232, 384], [1330, 372], [1420, 342]], w0: 70, w1: 24, depth: 1 });
  branch(1420, 342, -0.5, 130, 22, 2, 41); branch(1330, 372, -1.15, 140, 24, 2, 43);
  // 板根
  BR.push({ pts: [[858, 840], [810, 900], [740, 926]], w0: 60, w1: 8, depth: 0 }, { pts: [[872, 840], [920, 900], [998, 924]], w0: 60, w1: 8, depth: 0 });
}
function limb(g, b, color, side, dx = 0, dy = 0, k = 1) {
  const n = b.pts.length - 1, L = [], R = [];
  b.pts.forEach(([x, y], i) => { const a = b.pts[Math.max(0, i - 1)], c = b.pts[Math.min(n, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, w = lerp(b.w0, b.w1, i / n) / 2 * k, nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l; L.push([x + nx * w + dx, y + ny * w + dy]); R.push([x - nx * w + dx, y - ny * w + dy]); });
  g.fillStyle = color; g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p); for (let i = n; i >= 0; i--) g.lineTo(...R[i]); g.closePath(); g.fill();
  g.beginPath(); g.arc(b.pts[n][0] + dx, b.pts[n][1] + dy, b.w1 / 2 * k, 0, TAU); g.fill();
}
function wood(g, winter) {
  const base = winter ? '#4c4549' : '#6a4a34', dark = winter ? '#38323a' : '#4a3125', lite = winter ? '#6d666c' : '#96704d';
  for (const b of BR) limb(g, b, base);
  g.save(); g.globalCompositeOperation = 'source-atop';
  for (const b of BR) { limb(g, b, dark, 0, -b.w0 * 0.2, b.w0 * 0.12, 0.55); if (b.w0 > 20) limb(g, b, lite, 0, b.w0 * 0.22, -b.w0 * 0.1, 0.22); }
  g.lineCap = 'round';
  for (let i = 0; i < 900; i++) { const b = BR[Math.floor(hash(i, 1) * Math.min(BR.length, 40))], s = Math.floor(hash(i, 2) * (b.pts.length - 1)), [x0, y0] = b.pts[s], [x1, y1] = b.pts[s + 1], u = hash(i, 3), w = lerp(b.w0, b.w1, s / b.pts.length), off = (hash(i, 4) - 0.5) * w * 0.85, l = Math.hypot(x1 - x0, y1 - y0) || 1, x = lerp(x0, x1, u) - (y1 - y0) / l * off, y = lerp(y0, y1, u) + (x1 - x0) / l * off; g.strokeStyle = hash(i, 5) > 0.5 ? 'rgba(25,14,8,.34)' : 'rgba(255,230,200,.17)'; g.lineWidth = 1 + 3 * hash(i, 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x1 - x0) / l * (10 + 24 * hash(i, 7)), y + (y1 - y0) / l * (10 + 24 * hash(i, 7))); g.stroke(); }
  g.restore();
  if (winter) {                                   // 枝上的积雪：只落在朝上的一面
    for (const b of BR.slice(1)) for (let i = 0; i < b.pts.length - 1; i++) { const [x0, y0] = b.pts[i], [x1, y1] = b.pts[i + 1], flat = Math.abs(x1 - x0) / (Math.hypot(x1 - x0, y1 - y0) || 1); if (flat < 0.35) continue; const w = lerp(b.w0, b.w1, i / b.pts.length), t = Math.max(2.5, w * 0.34 * flat); g.strokeStyle = '#f7f9fd'; g.lineWidth = t; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0 - w * 0.46); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - w * 0.46 - t * 0.35, x1, y1 - w * 0.44); g.stroke(); g.strokeStyle = 'rgba(150,168,200,.55)'; g.lineWidth = t * 0.3; g.beginPath(); g.moveTo(x0, y0 - w * 0.46 + t * 0.4); g.lineTo(x1, y1 - w * 0.44 + t * 0.4); g.stroke(); }
  }
}

// ── 背景：两季同一片地形 ─────
function swingBranch(g) {
  const b = BR.find((x) => x.w0 === 70);
  limb(g, b, '#6a4a34'); limb(g, b, '#4a3125', 0, 0, 14, 0.45); limb(g, b, '#96704d', 0, 0, -12, 0.2);
}
function far(g, winter) {
  const sky = g.createLinearGradient(0, 0, 0, 760);
  if (winter) { sky.addColorStop(0, '#b4bfce'); sky.addColorStop(1, '#e6eaf0'); } else { sky.addColorStop(0, '#2f7fd8'); sky.addColorStop(0.65, '#86c4f2'); sky.addColorStop(1, '#d8f0fb'); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // 云
  const puff = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c.replace('A', a)); q.addColorStop(0.6, c.replace('A', a * 0.8)); q.addColorStop(1, c.replace('A', 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
  if (winter) for (let i = 0; i < 60; i++) puff(hash(i, 1) * W, 40 + hash(i, 2) * 420, 160 + 260 * hash(i, 3), 40 + 60 * hash(i, 4), hash(i, 5) > 0.5 ? 'rgba(245,247,251,A)' : 'rgba(160,171,190,A)', 0.4);
  else for (const [cx, cy, s] of [[260, 270, 1.15], [1640, 200, 1], [1180, 560, 0.6], [330, 620, 0.5]]) { for (let i = 0; i < 26; i++) { const x = cx + (hash(i, cx, 1) - 0.5) * 420 * s, y = cy - Math.abs(hash(i, cx, 2) - 0.5) * 60 * s - (1 - Math.abs(x - cx) / (220 * s)) * 80 * s * hash(i, cx, 3); puff(x, y + 26 * s, 90 * s, 56 * s, 'rgba(184,212,240,A)', 0.9); puff(x, y, 84 * s, 66 * s, 'rgba(255,255,255,A)', 0.96); } }
  // 远山、中丘、小屋、树林
  const ridge = (y0, amp, f, ph, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp + noise(x * 0.01, ph) * amp * 0.5); g.lineTo(W, H); g.fill(); };
  ridge(720, 46, 0.0036, 0.7, winter ? '#c2cbda' : '#86b8a8');
  for (let i = 0; i < 70; i++) { const x = hash(i, 11) * W, y = 752 + Math.sin(x * 0.0036 + 0.7) * 20 + hash(i, 12) * 26, h = 24 + 34 * hash(i, 13); g.fillStyle = winter ? '#99a4b8' : hash(i, 14) > 0.5 ? '#4f9a6a' : '#3f855c'; g.beginPath(); if (i % 3) { g.moveTo(x - h * 0.3, y); g.lineTo(x, y - h); g.lineTo(x + h * 0.3, y); } else g.ellipse(x, y - h * 0.45, h * 0.36, h * 0.5, 0, 0, TAU); g.fill(); }
  ridge(790, 30, 0.0048, 3.4, winter ? '#dde3ee' : '#7cbf58');
  // 小屋（两季同一位置）
  g.save(); g.translate(330, 800);
  g.fillStyle = winter ? '#a0786a' : '#f3e2c4'; g.fillRect(-70, -70, 140, 76); g.fillStyle = winter ? '#735650' : '#d9c09a'; g.fillRect(20, -70, 50, 76);
  g.fillStyle = winter ? '#f4f7fc' : '#d9553f'; g.beginPath(); g.moveTo(-88, -66); g.lineTo(-22, -130); g.lineTo(50, -122); g.lineTo(90, -62); g.closePath(); g.fill();
  g.fillStyle = winter ? '#ffd27a' : '#5b7fa8'; g.fillRect(-48, -48, 30, 30); g.fillRect(30, -46, 24, 26);
  g.fillStyle = winter ? '#7a6a70' : '#a5604a'; g.fillRect(34, -150, 20, 34);
  g.restore();
  ridge(852, 16, 0.0052, 1.2, winter ? '#edf1f8' : '#8fcf4f');
}
function near(g, winter) {
  g.fillStyle = winter ? '#f6f8fc' : '#6fb83c'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, ground(x)); g.lineTo(W, H); g.fill();
  const q = g.createLinearGradient(0, 880, 0, H); if (winter) { q.addColorStop(0, 'rgba(180,196,224,0)'); q.addColorStop(1, 'rgba(165,182,214,.6)'); } else { q.addColorStop(0, 'rgba(40,100,30,0)'); q.addColorStop(1, 'rgba(30,80,24,.6)'); } g.fillStyle = q; g.fill();
  // 树下的影子：阴天淡而散，正午浓而贴脚
  g.save(); g.translate(940, 930); g.scale(1, 0.13); const s = g.createRadialGradient(0, 0, 0, 0, 0, winter ? 300 : 540); s.addColorStop(0, winter ? 'rgba(90,110,150,.4)' : 'rgba(20,60,20,.6)'); s.addColorStop(0.75, winter ? 'rgba(90,110,150,.12)' : 'rgba(20,60,20,.4)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, 540, 0, TAU); g.fill(); g.restore();
  if (winter) { for (let i = 0; i < 240; i++) { const x = hash(i, 21) * W, y = ground(x) + 14 + hash(i, 22) * 150; if (i % 6 === 0) { g.strokeStyle = '#8d8578'; g.lineWidth = 2.5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + k * 6, y - 18, x + k * 13, y - 24 - hash(i, k) * 12); g.stroke(); } } else { g.fillStyle = 'rgba(160,178,212,.35)'; g.beginPath(); g.ellipse(x, y, 10 + 30 * hash(i, 23), 2.5 + 3 * hash(i, 24), 0, 0, TAU); g.fill(); } } }
  else { for (let i = 0; i < 2600; i++) { const x = hash(i, 31) * W, y = ground(x) + hash(i, 32) * 180 - 4, h = 10 + 26 * hash(i, 33) * (0.4 + (y - 880) / 200); g.strokeStyle = ['#4e9a2c', '#8ed24a', '#a9e05c', '#5faa30'][i % 4]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - h * 0.6, x + (hash(i, 34) - 0.5) * 16, y - h); g.stroke(); }
    for (let i = 0; i < 150; i++) { const x = hash(i, 41) * W, y = ground(x) + 18 + hash(i, 42) * 140, r = 3 + 6 * ((y - 890) / 180); g.fillStyle = ['#ffffff', '#ffd83d', '#ff8fb0', '#ffffff'][i % 4]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r * 0.55, r * 0.72, 0, TAU); g.fill(); } g.fillStyle = '#f29a1f'; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill(); } }
}

// ── 叶团 ─────
let LEAVES, CLUSTERS;
function leaves() {
  LEAVES = [['#1f5c2c', '#2f7a34', '#48923a'], ['#2f7a34', '#4d9c3a', '#7cbb42'], ['#56a238', '#86c445', '#c3e45a']].map((cols, v) => { const c = mk(220, 180), g = c.getContext('2d'); for (let i = 0; i < 190; i++) { const a = hash(i, v, 1) * TAU, r = Math.sqrt(hash(i, v, 2)), x = 110 + Math.cos(a) * r * 92, y = 90 + Math.sin(a) * r * 68, lit = clamp(0.5 - (y - 90) / 110 + (hash(i, v, 3) - 0.5) * 0.7); g.save(); g.translate(x, y); g.rotate(hash(i, v, 4) * TAU); g.fillStyle = cols[Math.min(2, Math.floor(lit * 3))]; g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(0, -10, 15, 0); g.quadraticCurveTo(0, 10, -15, 0); g.fill(); g.restore(); } return c; });
  // 树冠：按枝头撒，外加填满树冠中部；不挡住秋千绳
  CLUSTERS = [];
  TIPS.forEach(([x, y], i) => { for (let k = 0; k < 2; k++) CLUSTERS.push([x + (hash(i, k, 5) - 0.5) * 90, y + (hash(i, k, 6) - 0.5) * 70, 0.8 + 0.5 * hash(i, k, 7)]); });
  for (let i = 0; i < 170; i++) { const a = hash(i, 51) * TAU, r = Math.sqrt(hash(i, 52)), x = 880 + Math.cos(a) * r * 590, y = 270 + Math.sin(a) * r * 225; CLUSTERS.push([x, y, 0.85 + 0.5 * hash(i, 53)]); }
  CLUSTERS = CLUSTERS.filter(([x, y]) => !(x > 1090 && x < 1390 && y > 368) && y < 540).sort((a, b) => b[1] - a[1]);
}
function canopy(g, t, back) {
  CLUSTERS.forEach(([x, y, s], i) => { if ((i % 3 === 0) !== back) return; const tone = back ? 0 : y < 230 ? 2 : y < 400 ? 1 + (i % 2 ? 0 : 1) : i % 2, sw = Math.sin(t * 2.3 + i * 1.7) * 4 + noise(t * 0.9 + x * 0.004, 7) * 9; g.drawImage(LEAVES[tone], x - 110 * s + sw, y - 90 * s + sw * 0.25, 220 * s, 180 * s); });
}

// ── 秋千和孩子 ─────
const angleAt = (t) => {                          // 冬天被风轻推；夏天孩子越荡越高
  const amp = keys(t, [[0, 0.075], [D0, 0.085], [D1, 0.16, ease.glide], [4.4, 0.36, ease.glide], [JUMP, 0.62, ease.glide], [DUR, 0.42, ease.glide]]);
  return amp * Math.sin((t - JUMP) * TAU / 2.0 + 1.25);
};
function swing(g, a, { snow = false, rider = false, pump = 0 } = {}) {
  g.save(); g.translate(...PIVOT); g.rotate(-a);
  for (const dx of [-58, 58]) { g.strokeStyle = '#5a4330'; g.lineWidth = 9; g.beginPath(); g.moveTo(dx * 0.82, -4); g.lineTo(dx, LEN); g.stroke(); g.strokeStyle = 'rgba(255,225,180,.55)'; g.lineWidth = 2.5; g.setLineDash([7, 9]); g.beginPath(); g.moveTo(dx * 0.82 - 2, -4); g.lineTo(dx - 2, LEN); g.stroke(); g.setLineDash([]); g.fillStyle = '#4a3426'; g.beginPath(); g.ellipse(dx * 0.82, 0, 13, 20, 0, 0, TAU); g.fill(); }
  if (rider) { g.save(); g.translate(0, LEN - 4); child(g, { pump, sit: true }); g.restore(); }
  g.fillStyle = '#a51f22'; g.beginPath(); g.roundRect(-86, LEN - 2, 172, 34, 9); g.fill(); g.fillStyle = '#e5383b'; g.beginPath(); g.roundRect(-86, LEN - 8, 172, 24, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-76, LEN - 4, 152, 4);
  if (snow) { g.fillStyle = '#f8fafe'; g.beginPath(); g.moveTo(-84, LEN - 8); g.quadraticCurveTo(-52, LEN - 34, -6, LEN - 28); g.quadraticCurveTo(46, LEN - 36, 84, LEN - 8); g.closePath(); g.fill(); }
  if (rider) for (const dx of [-58, 58]) { g.fillStyle = '#f2b58c'; g.beginPath(); g.arc(dx * 0.94, LEN - 112, 18, 0, TAU); g.fill(); }
  g.restore();
}
// 面朝右的孩子。原点在座板（坐姿）或脚底（站姿）
function child(g, { pump = 0, sit = false, stretch = 0, happy = true }) {
  const limbc = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  const lean = sit ? -pump * 0.22 : 0.06;
  g.save(); g.scale(1.24, 1.24);
  if (!sit) g.translate(0, -112 + stretch * -8);
  // 腿：往前荡时伸直，往回荡时收起
  const knee = sit ? [62, -10] : [16, 50 - stretch * 20], foot = sit ? [62 + Math.cos(1.25 - pump * 1.15) * 74, -10 + Math.sin(1.25 - pump * 1.15) * 74] : [6 - stretch * 26, 106 - stretch * 34];
  for (const [o, c, sh] of [[-12, '#d99a75', '#b23a2e'], [6, '#f2b58c', '#e0493a']]) { limbc([[o * 0.5, -4], [knee[0] + o, knee[1]]], 34, '#2f5fa8'); limbc([[knee[0] + o, knee[1]], [foot[0] + o, foot[1]]], 24, c); g.fillStyle = sh; g.beginPath(); g.ellipse(foot[0] + o + 10, foot[1] + 4, 24, 14, sit ? 0.3 - pump * 0.8 : 0, 0, TAU); g.fill(); }
  g.rotate(lean);
  // 身子和头
  g.fillStyle = '#ffc62e'; g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-42, -86, -8, -102); g.quadraticCurveTo(34, -104, 34, -60); g.lineTo(30, 2); g.closePath(); g.fill();
  g.fillStyle = 'rgba(205,120,0,.35)'; g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-42, -86, -8, -102); g.quadraticCurveTo(-20, -60, -8, 0); g.fill();
  const arm = sit ? [[0, -82], [30, -60], [52, -90]] : [[0, -82], [34 + stretch * 10, -92 - stretch * 30], [58 + stretch * 6, -122 - stretch * 46]];
  limbc(arm, 20, '#f2b58c'); limbc([arm[0], [lerp(arm[0][0], arm[1][0], 0.6), lerp(arm[0][1], arm[1][1], 0.6)]], 28, '#ffb400');
  g.fillStyle = '#f7c29a'; g.beginPath(); g.arc(8, -142, 42, 0, TAU); g.fill();
  const flow = sit ? pump * 1 : -stretch;          // 头发跟着速度甩
  g.fillStyle = '#5a3320'; g.beginPath(); g.moveTo(48, -160); g.quadraticCurveTo(28, -200, -14, -186); g.quadraticCurveTo(-52, -170, -40, -124); g.quadraticCurveTo(-70 - 22 * flow, -112 - 12 * flow, -96 - 30 * flow, -132 - 26 * flow); g.quadraticCurveTo(-70, -150, -34, -150); g.quadraticCurveTo(-10, -172, 48, -160); g.fill();
  g.fillStyle = '#e5383b'; g.beginPath(); g.arc(-42, -140, 10, 0, TAU); g.fill();
  g.strokeStyle = '#3a2418'; g.lineWidth = 5; g.lineCap = 'round'; if (happy) { g.beginPath(); g.moveTo(20, -142); g.quadraticCurveTo(27, -152, 34, -142); g.stroke(); } else { g.fillStyle = '#3a2418'; g.beginPath(); g.arc(28, -144, 5, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(232,100,90,.45)'; g.beginPath(); g.ellipse(26, -128, 10, 7, 0, 0, TAU); g.fill();
  g.fillStyle = '#9c3b36'; g.beginPath(); g.arc(34, -122, 10, 0, Math.PI); g.fill();
  g.restore();
}

// ── 两个镜头 ─────
let layers;
function build() {
  skeleton(); leaves();
  layers = {};
  for (const season of ['winter', 'summer']) { const w = season === 'winter'; const bg = mk(); const g = bg.getContext('2d'); far(g, w); near(g, w); const tr = mk(); wood(tr.getContext('2d'), w); layers[season] = { bg, tree: tr }; }
}
function winterShot(g, t) {
  g.drawImage(layers.winter.bg, 0, 0); g.drawImage(layers.winter.tree, 0, 0);
  swing(g, angleAt(t), { snow: true });
  // 一阵风：枝上一团雪抖下来
  const puff = (t0, x0, y0, n) => { const a = t - t0; if (a <= 0 || a > 1.5) return; for (let i = 0; i < n; i++) { const x = x0 + (hash(i, 71) - 0.5) * 110 + (30 + 90 * hash(i, 72)) * a, y = y0 + (hash(i, 73) - 0.5) * 30 + 300 * a * a * (0.5 + 0.7 * hash(i, 74)), r = (3 + 9 * hash(i, 75)) * (1 - a / 1.7); g.fillStyle = `rgba(255,255,255,${0.95 * (1 - a / 1.5)})`; g.beginPath(); g.arc(x, Math.min(y, ground(x) + 10), r, 0, TAU); g.fill(); g.fillStyle = `rgba(140,160,196,${0.4 * (1 - a / 1.5)})`; g.beginPath(); g.arc(x + 1, Math.min(y, ground(x) + 10) + r * 0.5, r * 0.5, 0, TAU); g.fill(); } };
  puff(0.55, 1120, 370, 60); puff(1.35, 560, 360, 46);
  for (let i = 0; i < 340; i++) { const d = hash(i, 81), x = ((hash(i, 82) * 2100 + t * (30 + 60 * d) + Math.sin(t * 1.4 + i) * 16) % 2040) - 60, y = ((hash(i, 83) * 1150 + t * (60 + 130 * d)) % 1120) - 20; g.fillStyle = `rgba(255,255,255,${0.55 + 0.4 * d})`; g.beginPath(); g.arc(x, y, 1.6 + 4.2 * d * d, 0, TAU); g.fill(); g.fillStyle = 'rgba(110,128,165,.22)'; g.beginPath(); g.arc(x + 1.4, y + 1.6, (1.6 + 4.2 * d * d) * 0.6, 0, TAU); g.fill(); }
}
function summerShot(g, t) {
  g.drawImage(layers.summer.bg, 0, 0);
  canopy(g, t, true);
  g.drawImage(layers.summer.tree, 0, 0);
  canopy(g, t, false);
  swingBranch(g);
  const a = angleAt(t), da = (angleAt(t + 0.02) - angleAt(t - 0.02)) / 0.04, pump = clamp(a / 0.5, -1, 1) * 0.5 + clamp(da / 1.6, -1, 1) * 0.5;
  swing(g, a, { rider: t < JUMP, pump });
  if (t >= JUMP) {
    const aj = angleAt(JUMP), x0 = PIVOT[0] + Math.sin(aj) * LEN + 20, y0 = PIVOT[1] + Math.cos(aj) * LEN - 6, x1 = 1610, y1 = ground(1610) + 40;
    if (t < LAND) { const u = (t - JUMP) / (LAND - JUMP), x = lerp(x0, x1, u), y = lerp(y0 + 90, y1, u * u) - Math.sin(Math.PI * u) * 250; g.save(); g.translate(x, y); g.rotate(Math.sin(u * Math.PI) * -0.18); child(g, { stretch: Math.sin(Math.PI * Math.min(1, u * 1.1)) }); g.restore(); }
    else { const b = t - LAND, sq = b < 0.3 ? 0.24 * Math.sin((b / 0.3) * Math.PI) : -0.05 * Math.sin((b - 0.3) * 14) * Math.exp(-(b - 0.3) * 6); g.save(); g.translate(x1, y1); g.scale(1 + sq * 0.7, 1 - sq); child(g, { stretch: clamp((b - 0.24) / 0.2) }); g.restore();
      for (let i = 0; i < 46; i++) { const an = -Math.PI * (0.08 + 0.84 * hash(i, 91)), v = 180 + 380 * hash(i, 92), x = x1 + Math.cos(an) * v * b * 1.2, y = y1 - 6 + Math.sin(an) * v * b + 700 * b * b; if (b > 0.75) break; g.save(); g.translate(x, y); g.rotate(i + b * 9); g.fillStyle = i % 4 === 0 ? '#ffffff' : i % 4 === 1 ? '#ffd83d' : '#8ed24a'; g.beginPath(); g.ellipse(0, 0, 9, 3.5, 0, 0, TAU); g.fill(); g.restore(); } }
  }
  // 前景草叶盖住脚
  for (let i = 0; i < 130; i++) { const x = hash(i, 95) * W, y = H + 10, h = 60 + 90 * hash(i, 96), s = Math.sin(t * 2 + i) * 8; g.strokeStyle = i % 2 ? '#3f8a25' : '#56a232'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - h * 0.6, x + (hash(i, 97) - 0.5) * 60 + s, y - h); g.stroke(); }
  // 漂着的绒絮
  for (let i = 0; i < 30; i++) { const x = ((hash(i, 98) * W + t * (18 + 20 * hash(i, 99))) % W), y = 420 + hash(i, 100) * 540 + Math.sin(t * 1.6 + i) * 22; g.fillStyle = 'rgba(255,252,220,.75)'; g.beginPath(); g.arc(x, y, 2 + 2.5 * hash(i, 101), 0, TAU); g.fill(); }
}
let second;
function draw(ctx, t) {
  const p = seg(t, D0, D1, ease.glide);
  const zoom = keys(t, [[0, 1.0], [DUR, 1.055, ease.linear]]);
  ctx.save(); ctx.translate(1000, 620); ctx.scale(zoom, zoom); ctx.translate(-1000, -620);
  if (p < 1) winterShot(ctx, t);
  if (p > 0) {
    if (p < 1) { const g = second.getContext('2d'); g.clearRect(0, 0, W, H); summerShot(g, t); ctx.globalAlpha = p; ctx.drawImage(second, 0, 0); ctx.globalAlpha = 1; }
    else summerShot(ctx, t);
  }
  ctx.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: D0, what: '阴天雪地，秋千空着晃', view: '主角', hero: '大树和红秋千', cam: '慢推', why: '先立住构图' },
    { id: 'B', from: D0, to: DUR, what: '叠化到盛夏，孩子荡高后跳下', view: '主角', hero: '秋千上的孩子', cam: '慢推', why: '时间过去了', carry: '大树和红秋千' },
  ],
  events: [{ t: 0.55, what: '枝头落雪' }, { t: D0, what: '开始叠化' }, { t: JUMP, what: '跳下' }, { t: LAND, what: '落地' }],
  async load() { build(); second = mk(); },
  draw,
};
