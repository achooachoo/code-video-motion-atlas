// 069 方向擦除：一支顶天立地的滚筒从左往右刷过去，水泥毛坯房一路变成午后的芥黄客厅；纸箱上的白猫从滚筒上头跳过去，落在新沙发上，尾巴尖沾了漆。
import { seg, ease, keys, spring, clamp, lerp, hash, noise } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.85, FLOOR = 812, SKIP = 0.4;
const TAU = Math.PI * 2;
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const WIN = { x: 1250, y: 150, w: 420, h: 480 };
const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fill(); };
const soft = (g, x, y, rx, ry, c0, c1 = 'rgba(0,0,0,0)') => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };

// ── 毛坯 ─────
function bare(g) {
  const wall = g.createLinearGradient(0, 0, W, FLOOR); wall.addColorStop(0, '#8b8e90'); wall.addColorStop(0.7, '#a6a8a8'); wall.addColorStop(1, '#94969a'); g.fillStyle = wall; g.fillRect(0, 0, W, FLOOR);
  for (let i = 0; i < 260; i++) soft(g, hash(i, 1) * W, hash(i, 2) * FLOOR, 20 + 130 * hash(i, 3), 14 + 90 * hash(i, 4), hash(i, 5) > 0.5 ? 'rgba(230,230,225,.14)' : 'rgba(55,58,62,.13)');
  for (let i = 0; i < 5200; i++) { g.fillStyle = hash(i, 8) > 0.5 ? 'rgba(40,42,46,.28)' : 'rgba(240,240,235,.3)'; g.beginPath(); g.arc(hash(i, 6) * W, hash(i, 7) * FLOOR, 0.6 + 2 * hash(i, 9) ** 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(60,62,66,.45)'; g.lineWidth = 2; for (const [x, y, n] of [[180, 0, 9], [1780, 812, -8], [1010, 0, 6]]) { g.beginPath(); g.moveTo(x, y); let px = x, py = y; for (let i = 0; i < Math.abs(n); i++) { px += (hash(i, x) - 0.5) * 60; py += (n > 0 ? 1 : -1) * (24 + 20 * hash(i, y + 1)); g.lineTo(px, py); } g.stroke(); }
  for (const [x, y] of [[560, 300], [960, 300], [180, 620], [1100, 640]]) { g.fillStyle = '#5a5d61'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 6, y + 7, 12, 3); }
  g.strokeStyle = 'rgba(58,74,120,.5)'; g.lineWidth = 3; g.setLineDash([22, 14]); g.beginPath(); g.moveTo(520, 352); g.lineTo(1010, 352); g.stroke(); g.setLineDash([]);
  // 地面
  const fl = g.createLinearGradient(0, FLOOR, 0, H); fl.addColorStop(0, '#66696c'); fl.addColorStop(1, '#8a8b8a'); g.fillStyle = fl; g.fillRect(0, FLOOR, W, H - FLOOR);
  for (let i = 0; i < 1600; i++) { g.fillStyle = hash(i, 12) > 0.5 ? 'rgba(30,32,36,.3)' : 'rgba(230,228,220,.25)'; g.fillRect(hash(i, 10) * W, FLOOR + hash(i, 11) * 268, 2 + 5 * hash(i, 13), 2); }
  g.fillStyle = 'rgba(40,42,46,.5)'; g.fillRect(0, FLOOR, W, 5);
  // 裸窗
  const { x, y, w, h } = WIN;
  rr(g, x - 22, y - 22, w + 44, h + 44, 4, '#6f7276'); const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#c3cad0'); sky.addColorStop(1, '#dfe2e2'); g.fillStyle = sky; g.fillRect(x, y, w, h);
  poly(g, [[x, y + h - 90], [x + 110, y + h - 150], [x + 230, y + h - 110], [x + w, y + h - 170], [x + w, y + h], [x, y + h]], '#aab3ba');
  g.fillStyle = '#6f7276'; g.fillRect(x + w / 2 - 9, y, 18, h); g.fillRect(x, y + h * 0.42, w, 14);
  g.strokeStyle = 'rgba(225,200,140,.9)'; g.lineWidth = 26; g.beginPath(); g.moveTo(x + 40, y + 60); g.lineTo(x + 180, y + 190); g.moveTo(x + 180, y + 60); g.lineTo(x + 40, y + 190); g.stroke();
  // 梯子
  soft(g, 330, 930, 260, 40, 'rgba(20,22,26,.45)');
  g.lineCap = 'round'; const leg = (a, b, c, d, wd, col) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  leg(300, 380, 440, 920, 22, '#8a6238'); leg(268, 380, 170, 940, 26, '#b4854d'); leg(316, 380, 312, 936, 26, '#c29458');
  for (let i = 0; i < 5; i++) { const u = (i + 1) / 6, yy = lerp(380, 936, u); leg(lerp(268, 170, u), yy, lerp(316, 312, u), yy - 2, 18, '#d2a66a'); }
  rr(g, 246, 356, 96, 30, 6, '#a5773f');
  // 油漆桶和地布
  poly(g, [[1330, 940], [1760, 920], [1880, 1010], [1450, 1050], [1290, 1000]], '#cfc8b8'); soft(g, 1560, 970, 160, 40, 'rgba(40,42,46,.35)');
  const can = (cx, cy, s, lid) => { soft(g, cx + 14 * s, cy + 2, 90 * s, 22 * s, 'rgba(20,22,26,.5)'); const q = g.createLinearGradient(cx - 56 * s, 0, cx + 56 * s, 0); q.addColorStop(0, '#6c7177'); q.addColorStop(0.35, '#d7dade'); q.addColorStop(1, '#5d6167'); g.fillStyle = q; g.beginPath(); g.ellipse(cx, cy - 8 * s, 56 * s, 16 * s, 0, 0, Math.PI); g.lineTo(cx - 56 * s, cy - 108 * s); g.lineTo(cx + 56 * s, cy - 108 * s); g.fill(); g.fillStyle = '#e8a712'; g.fillRect(cx - 56 * s, cy - 78 * s, 112 * s, 40 * s); g.fillStyle = lid; g.beginPath(); g.ellipse(cx, cy - 108 * s, 56 * s, 16 * s, 0, 0, TAU); g.fill(); g.strokeStyle = '#44484e'; g.lineWidth = 3; g.stroke(); };
  can(1480, 960, 1.1, '#f0b21c'); can(1630, 940, 0.86, '#8e9298');
  g.fillStyle = '#f0b21c'; g.beginPath(); g.moveTo(1436, 842); g.quadraticCurveTo(1442, 890, 1434, 905); g.quadraticCurveTo(1426, 890, 1430, 842); g.fill();
  // 纸箱（猫坐在上面）
  soft(g, 935, 935, 220, 34, 'rgba(20,22,26,.5)');
  poly(g, [[790, 748], [1030, 748], [1030, 930], [790, 930]], '#b98d5c'); poly(g, [[1030, 748], [1086, 722], [1086, 902], [1030, 930]], '#8f6a42'); poly(g, [[790, 748], [846, 722], [1086, 722], [1030, 748]], '#d1a875');
  g.fillStyle = '#d8c49a'; g.fillRect(892, 748, 36, 74); g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 4; g.strokeRect(812, 850, 90, 50); g.beginPath(); g.moveTo(830, 888); g.lineTo(830, 864); g.moveTo(822, 874); g.lineTo(830, 862); g.lineTo(838, 874); g.stroke();
}

// ── 装好的客厅 ─────
function home(g) {
  const wall = g.createLinearGradient(0, 0, W, FLOOR); wall.addColorStop(0, '#dc9a12'); wall.addColorStop(0.65, '#efb01e'); wall.addColorStop(1, '#f6bd30'); g.fillStyle = wall; g.fillRect(0, 0, W, FLOOR);
  for (let i = 0; i < 700; i++) { g.fillStyle = hash(i, 22) > 0.5 ? 'rgba(255,235,160,.07)' : 'rgba(150,90,0,.05)'; g.fillRect(hash(i, 21) * W, hash(i, 23) * FLOOR - 100, 5 + 16 * hash(i, 24), 80 + 220 * hash(i, 25)); }
  // 地板
  const fl = g.createLinearGradient(0, FLOOR, 0, H); fl.addColorStop(0, '#8d5a30'); fl.addColorStop(1, '#bc8049'); g.fillStyle = fl; g.fillRect(0, FLOOR, W, H - FLOOR);
  g.strokeStyle = 'rgba(70,35,10,.5)'; g.lineWidth = 3; for (const yy of [840, 874, 916, 968, 1034]) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
  for (let i = 0; i < 70; i++) { const row = Math.floor(hash(i, 26) * 5), ys = [812, 840, 874, 916, 968, 1034], x = hash(i, 27) * W; g.beginPath(); g.moveTo(x, ys[row]); g.lineTo(x + (x - 960) * 0.03, ys[row + 1]); g.stroke(); }
  g.fillStyle = '#f5efe2'; g.fillRect(0, FLOOR - 30, W, 30); g.fillStyle = 'rgba(120,70,20,.3)'; g.fillRect(0, FLOOR, W, 8);
  // 地毯
  g.save(); g.translate(830, 956); g.scale(1, 0.17); g.fillStyle = '#c4492f'; g.beginPath(); g.arc(0, 0, 640, 0, TAU); g.fill(); g.strokeStyle = '#f2dcb4'; g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 570, 0, TAU); g.stroke(); g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 500, 0, TAU); g.stroke(); g.restore();
  // 窗
  const { x, y, w, h } = WIN;
  rr(g, x - 30, y - 30, w + 60, h + 60, 8, '#fbf6ea'); const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#4b9be0'); sky.addColorStop(1, '#c6e8fa'); g.fillStyle = sky; g.fillRect(x, y, w, h);
  for (const [cx, cy, r] of [[x + 110, y + 100, 44], [x + 150, y + 92, 34], [x + 320, y + 160, 30]]) soft(g, cx, cy, r * 1.6, r, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let i = 0; i < 60; i++) { const px = x + hash(i, 31) * w, py = y + h - 20 - hash(i, 32) * 130 * (0.4 + Math.abs(px - x - w / 2) / w); g.fillStyle = ['#3f8a3a', '#5ba648', '#81c255'][i % 3]; g.beginPath(); g.arc(px, py, 24 + 30 * hash(i, 33), 0, TAU); g.fill(); } g.restore();
  g.fillStyle = '#fbf6ea'; g.fillRect(x + w / 2 - 9, y, 18, h); g.fillRect(x, y + h * 0.42, w, 14); rr(g, x - 44, y + h + 22, w + 88, 22, 6, '#fffaf0');
  // 挂画（示意图形）
  const frame = (fx, fy, fw, fh, k) => { g.fillStyle = 'rgba(110,65,0,.32)'; g.fillRect(fx - 12, fy + 12, fw, fh); rr(g, fx, fy, fw, fh, 4, '#4b2f1d'); g.fillStyle = '#f7efdf'; g.fillRect(fx + 12, fy + 12, fw - 24, fh - 24); g.save(); g.beginPath(); g.rect(fx + 24, fy + 24, fw - 48, fh - 48); g.clip(); if (k === 0) { g.fillStyle = '#2f6f86'; g.fillRect(fx, fy + fh * 0.55, fw, fh); g.fillStyle = '#e5553b'; g.beginPath(); g.arc(fx + fw * 0.6, fy + fh * 0.52, fw * 0.22, 0, TAU); g.fill(); poly(g, [[fx, fy + fh * 0.75], [fx + fw * 0.4, fy + fh * 0.5], [fx + fw, fy + fh * 0.85], [fx + fw, fy + fh], [fx, fy + fh]], '#1f4a5c'); } else { g.strokeStyle = '#2f7a52'; g.lineWidth = 6; g.beginPath(); g.moveTo(fx + fw / 2, fy + fh); g.lineTo(fx + fw / 2, fy + 40); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#3f9466' : '#2f7a52'; g.beginPath(); g.ellipse(fx + fw / 2 + (i % 2 ? 26 : -26), fy + 56 + i * 26, 30, 13, i % 2 ? -0.5 : 0.5, 0, TAU); g.fill(); } } g.restore(); };
  frame(520, 150, 260, 320, 0); frame(830, 190, 190, 250, 1);
  // 龟背竹
  soft(g, 205, 930, 150, 34, 'rgba(70,30,0,.45)');
  const leaf = (lx, ly, r, a, c) => { g.strokeStyle = '#2f6b33'; g.lineWidth = 9; g.beginPath(); g.moveTo(195, 820); g.quadraticCurveTo(195, (ly + 820) / 2, lx, ly); g.stroke(); g.save(); g.translate(lx, ly); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * 1.1, -r * 0.3, -r * 0.8, -r * 1.55, 0, -r * 1.5); g.bezierCurveTo(r * 0.8, -r * 1.55, r * 1.1, -r * 0.3, 0, 0); g.fill(); g.clip(); g.strokeStyle = 'rgba(255,255,220,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 1.35); g.stroke(); g.strokeStyle = '#e8a81c'; g.lineWidth = 7; for (let i = 1; i < 4; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.3, -i * r * 0.32); g.lineTo(s * r * 1.02, -i * r * 0.4 - r * 0.14); g.stroke(); } g.restore(); };
  leaf(120, 520, 92, -0.55, '#2f7a3c'); leaf(290, 470, 100, 0.45, '#3d8f47'); leaf(190, 390, 84, -0.05, '#267033'); leaf(95, 690, 70, -1.1, '#3d8f47'); leaf(305, 660, 76, 1.05, '#2f7a3c');
  poly(g, [[132, 806], [258, 806], [238, 930], [152, 930]], '#c8603c'); poly(g, [[212, 806], [258, 806], [238, 930], [206, 930]], '#a54a2e'); rr(g, 122, 794, 146, 26, 6, '#d9714a');
  // 沙发
  soft(g, 830, 934, 500, 44, 'rgba(60,20,0,.6)');
  for (const lx of [452, 1180]) poly(g, [[lx, 886], [lx + 30, 886], [lx + 18, 940], [lx + 8, 940]], '#5a3018');
  rr(g, 424, 596, 812, 226, 60, '#147a63'); for (let i = 0; i < 2; i++) rr(g, 500 + i * 332, 614, 328, 180, 44, '#1b8c72');
  rr(g, 440, 752, 780, 146, 26, '#11705a'); for (let i = 0; i < 2; i++) rr(g, 500 + i * 332, 742, 328, 78, 30, '#24a184');
  rr(g, 396, 672, 112, 228, 50, '#1d9377'); rr(g, 1156, 672, 112, 228, 50, '#147a63');
  g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, 414, 684, 70, 20, 10, 'rgba(255,255,255,.18)'); rr(g, 1176, 684, 70, 20, 10, 'rgba(255,255,255,.18)');
  g.save(); g.translate(1080, 690); g.rotate(0.18); rr(g, -62, -62, 124, 124, 30, '#e5553b'); g.strokeStyle = '#f7d9a8'; g.lineWidth = 8; g.beginPath(); g.moveTo(-40, -40); g.lineTo(40, 40); g.moveTo(40, -40); g.lineTo(-40, 40); g.stroke(); g.restore();
  // 边几和杯子
  soft(g, 1550, 954, 150, 30, 'rgba(60,20,0,.5)');
  g.strokeStyle = '#3a2418'; g.lineWidth = 12; g.beginPath(); g.moveTo(1490, 838); g.lineTo(1470, 950); g.moveTo(1610, 838); g.lineTo(1630, 950); g.stroke();
  g.fillStyle = '#d29558'; g.beginPath(); g.ellipse(1550, 832, 108, 24, 0, 0, TAU); g.fill(); g.fillStyle = '#a66d38'; g.beginPath(); g.ellipse(1550, 840, 108, 24, 0, 0, Math.PI); g.fill();
  rr(g, 1516, 768, 56, 62, 10, '#f7f1e4'); g.strokeStyle = '#f7f1e4'; g.lineWidth = 9; g.beginPath(); g.arc(1576, 797, 16, -1.4, 1.4); g.stroke(); rr(g, 1592, 804, 54, 14, 3, '#2f6f86'); rr(g, 1588, 818, 62, 12, 3, '#e5553b');
}
// 窗帘和日光：动的部分
function homeLive(g, t) {
  const { x, y, w, h } = WIN;
  // 斜射进来的午后光
  g.save(); g.globalCompositeOperation = 'soft-light';
  poly(g, [[x - 20, y + 20], [x + w, y + 20], [x - 180, 1080], [x - 780, 1080]], 'rgba(255,250,215,.85)'); g.restore();
  g.save(); g.globalCompositeOperation = 'screen';
  for (const [a, b] of [[0, 0.46], [0.54, 1]]) poly(g, [[x - 660 + 420 * a, 880], [x - 660 + 420 * b, 880], [x - 780 + 420 * b, 1040], [x - 780 + 420 * a, 1040]], 'rgba(255,205,120,.3)');
  g.restore();
  g.strokeStyle = '#4b2f1d'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 110, y - 62); g.lineTo(x + w + 110, y - 62); g.stroke();
  for (const s of [-1, 1]) {
    const cx = s < 0 ? x - 40 : x + w + 40, blow = Math.sin(t * 1.7 + s) * 16 + Math.sin(t * 3.1) * 6 + spring(Math.max(0, t - 2.55), 1.2, 0.35) * 0 + (s < 0 ? 22 : 8);
    for (let i = 0; i < 4; i++) { const u0 = cx - 62 + i * 31, k = (yy) => Math.pow((yy - y + 50) / 640, 1.6) * blow; g.fillStyle = i % 2 ? '#f4ecda' : '#fffaef'; g.beginPath(); g.moveTo(u0, y - 56); g.bezierCurveTo(u0 + k(y + 200), y + 200, u0 - 6 + k(y + 420), y + 420, u0 - 10 + i * 3 + k(y + 640) * 1.3, y + 640); g.lineTo(u0 + 30 + i * 3 + k(y + 640) * 1.3, y + 636); g.bezierCurveTo(u0 + 28 + k(y + 420), y + 420, u0 + 34 + k(y + 200), y + 200, u0 + 33, y - 56); g.fill(); }
  }
  // 吊灯
  const lx = 700; g.strokeStyle = '#3a2418'; g.lineWidth = 5; g.beginPath(); g.moveTo(lx, -10); g.lineTo(lx, 56); g.stroke(); soft(g, lx, 130, 240, 150, 'rgba(255,240,190,.55)', 'rgba(255,240,190,0)'); g.fillStyle = '#f7f1e4'; g.beginPath(); g.arc(lx, 112, 66, Math.PI, 0); g.fill(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(lx, 112, 66, 12, 0, 0, TAU); g.fill();
  for (let i = 0; i < 40; i++) { const px = 700 + hash(i, 41) * 760 + Math.sin(t * 0.8 + i) * 20 - t * 6, py = 180 + ((hash(i, 42) * 700 + t * 14) % 700); g.fillStyle = 'rgba(255,248,210,.6)'; g.beginPath(); g.arc(px, py, 1.5 + 2 * hash(i, 43), 0, TAU); g.fill(); }
}
function bareLive(g, t) {
  const lx = 700, a = Math.sin(t * 3.1) * 0.13 + (t > 1.2 ? Math.sin((t - 1.2) * 7) * 0.05 * Math.exp(-(t - 1.2) * 1.5) : 0), bx = lx + Math.sin(a) * 150, by = Math.cos(a) * 150;
  g.strokeStyle = '#2b2d30'; g.lineWidth = 4; g.beginPath(); g.moveTo(lx, -10); g.lineTo(bx, by - 30); g.stroke();
  soft(g, bx, by, 300, 250, 'rgba(255,245,215,.3)', 'rgba(255,245,215,0)'); rr(g, bx - 14, by - 40, 28, 30, 4, '#44474c'); g.fillStyle = '#fff6d2'; g.beginPath(); g.arc(bx, by + 4, 22, 0, TAU); g.fill();
}

// ── 滚筒 ─────
const sweep = (t) => keys(t, [[0, -150], [0.95, -150], [1.35, 130, ease.arrive], [1.72, 62, ease.glide], [2.82, W + 170, ease.move]]);
function roller(g, bx, t) {
  if (bx < -130 || bx > W + 150) return;
  const press = t > 1.2 && t < 1.75 ? Math.sin(clamp((t - 1.2) / 0.5) * Math.PI) : 0, w = 112 - press * 16;
  soft(g, bx + 74, 540, 90, 760, 'rgba(30,20,0,.4)');
  // 长杆
  g.lineCap = 'round'; g.strokeStyle = '#8b9096'; g.lineWidth = 16; g.beginPath(); g.moveTo(bx, -30); g.lineTo(bx - 96, 18); g.moveTo(bx, 1010); g.lineTo(bx - 4, 1040); g.quadraticCurveTo(bx - 20, 1062, bx - 60, 1066); g.stroke();
  g.strokeStyle = '#b06d32'; g.lineWidth = 34; g.beginPath(); g.moveTo(bx - 60, 1066); g.lineTo(bx - 420, 1150); g.stroke();
  const q = g.createLinearGradient(bx - w / 2, 0, bx + w / 2, 0); q.addColorStop(0, '#b97a05'); q.addColorStop(0.28, '#ffc62c'); q.addColorStop(0.5, '#ffd65a'); q.addColorStop(1, '#a86a00');
  g.fillStyle = q; g.beginPath(); g.roundRect(bx - w / 2, -40, w, 1052, 34); g.fill();
  // 绒毛：随滚动往下走
  const roll = bx * 1.3;
  for (let i = 0; i < 1500; i++) { const u = (hash(i, 51) * w + roll) % w, x = bx - w / 2 + u, y = hash(i, 52) * 1040 - 34, edge = Math.abs(u / w - 0.45) * 2; g.strokeStyle = hash(i, 53) > 0.5 ? `rgba(255,235,150,${0.55 - edge * 0.25})` : 'rgba(140,80,0,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 9); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#c8890a' : '#efb01e'; g.beginPath(); g.arc(bx + (hash(i, 54) > 0.5 ? 1 : -1) * w / 2, hash(i, 55) * 1000 - 20, 3 + 4 * hash(i, 56), 0, TAU); g.fill(); }
  rr(g, bx - w / 2 - 4, 996, w + 8, 26, 10, '#d5202a'); rr(g, bx - w / 2 - 4, -46, w + 8, 26, 10, '#d5202a');
}
function drips(g, t, bx) {                        // 滚筒后面挂下来的几道漆和湿反光
  if (t < 1.75) return;
  const fade = 1 - seg(t, 2.9, 3.9);
  if (fade <= 0) return;
  const q = g.createLinearGradient(bx - 260, 0, bx, 0); q.addColorStop(0, 'rgba(255,240,170,0)'); q.addColorStop(1, `rgba(255,240,170,${0.34 * fade})`); g.fillStyle = q; g.fillRect(bx - 260, 0, 260, FLOOR - 30);
  for (const [x, len, d] of [[330, 110, 0], [650, 70, 0.1], [1090, 150, 0.05], [1750, 120, 0]]) { if (bx < x + 60) continue; const tt = t - (1.9 + d), l = len * (1 - Math.exp(-Math.max(0, tt) * 1.8)); g.fillStyle = `rgba(233,166,14,${fade})`; g.beginPath(); g.moveTo(x - 14, 0); g.quadraticCurveTo(x - 5, 14, x - 5, l); g.arc(x, l, 7, Math.PI, 0, true); g.quadraticCurveTo(x + 6, 14, x + 16, 0); g.fill(); }
}

// ── 白猫 ─────
const FUR = '#fbf8f2', SHADE = '#d8d2c8', PATCH = '#8d8a92';
function tail(g, pts, paint) {
  g.lineCap = 'round'; g.strokeStyle = SHADE; g.lineWidth = 36; g.beginPath(); g.moveTo(...pts[0]); g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); g.stroke(); g.strokeStyle = PATCH; g.lineWidth = 28; g.stroke();
  if (paint > 0) { const P = (u) => [0, 1].map((k) => (1 - u) ** 3 * pts[0][k] + 3 * (1 - u) ** 2 * u * pts[1][k] + 3 * (1 - u) * u * u * pts[2][k] + u ** 3 * pts[3][k]); g.strokeStyle = '#ffb600'; g.lineWidth = 32; g.beginPath(); g.moveTo(...P(1 - 0.28 * paint)); for (let u = 1 - 0.28 * paint; u <= 1.001; u += 0.03) g.lineTo(...P(Math.min(1, u))); g.stroke(); }
}
function head(g, x, y, { look = 0, eyes = 1, ears = 0, mouth = 0 } = {}) {
  g.save(); g.translate(x, y);
  for (const s of [-1, 1]) { g.save(); g.translate(s * 34, -30); g.rotate(s * (0.28 + ears * 0.9)); poly(g, [[-24, 8], [0, -44], [24, 8]], s < 0 ? PATCH : FUR); poly(g, [[-11, 2], [0, -26], [11, 2]], '#f0a0a0'); g.restore(); }
  g.fillStyle = FUR; g.beginPath(); g.ellipse(0, 0, 62, 52, 0, 0, TAU); g.fill();
  g.fillStyle = PATCH; g.beginPath(); g.ellipse(-30, -24, 30, 22, -0.5, 0, TAU); g.fill();
  const dx = look * 9;
  for (const s of [-1, 1]) { const ex = s * 24 + dx, ey = -4; if (eyes > 0.15) { g.fillStyle = '#d9e65c'; g.beginPath(); g.ellipse(ex, ey, 13, 14 * eyes, 0, 0, TAU); g.fill(); g.fillStyle = '#201a22'; g.beginPath(); g.ellipse(ex + look * 4, ey, 6, 11 * eyes, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look * 4 + 3, ey - 5 * eyes, 3, 0, TAU); g.fill(); } else { g.strokeStyle = '#4a4048'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey - 4, 11, 0.5, Math.PI - 0.5); g.stroke(); } }
  poly(g, [[dx - 8, 14], [dx + 8, 14], [dx, 23]], '#e87f8a');
  if (mouth > 0.1) { g.fillStyle = '#7d2f3a'; g.beginPath(); g.ellipse(dx, 32 + mouth * 4, 10, 12 * mouth, 0, 0, TAU); g.fill(); } else { g.strokeStyle = '#8a7a7c'; g.lineWidth = 3; g.beginPath(); g.arc(dx - 7, 23, 7, 0.2, 2.5); g.stroke(); g.beginPath(); g.arc(dx + 7, 23, 7, 0.6, 2.9); g.stroke(); }
  g.strokeStyle = 'rgba(120,110,115,.7)'; g.lineWidth = 2; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 34 + dx, 20 + k * 5); g.lineTo(s * 86 + dx, 18 + k * 13); g.stroke(); }
  g.restore();
}
// 坐姿：原点在屁股下面
function sitting(g, t, o) {
  const { crouch = 0, paint = 0, lift = 0 } = o, br = Math.sin(t * 3) * 2;
  tail(g, lift > 0 ? [[-40, -24], [-170, -30], [lerp(-150, -70, lift), lerp(-60, -240, lift)], [lerp(-100, -96, lift) + Math.sin(t * 9) * 8, lerp(-6, -190, lift)]] : [[-40, -24], [-160, -10], [-130, 40], [-40 + Math.sin(t * 2.6) * 14, 26]], paint);
  g.save(); g.scale(1 + crouch * 0.18, 1 - crouch * 0.26);
  g.fillStyle = SHADE; g.beginPath(); g.ellipse(-30, -46, 60, 50, 0, 0, TAU); g.fill();
  g.fillStyle = FUR; g.beginPath(); g.moveTo(-72, -20); g.bezierCurveTo(-78, -110, -20, -158 - br, 22, -150 - br); g.bezierCurveTo(66, -140, 62, -60, 52, -4); g.lineTo(-40, -4); g.fill();
  g.fillStyle = PATCH; g.beginPath(); g.ellipse(-42, -66, 26, 34, 0.4, 0, TAU); g.fill();
  for (const x of [8, 44]) { rr(g, x - 13, -84, 26, 84, 13, x > 20 ? SHADE : FUR); g.fillStyle = FUR; g.beginPath(); g.ellipse(x + 3, -6, 20, 12, 0, 0, TAU); g.fill(); }
  g.restore();
  head(g, 24 + (o.hx || 0), -176 - br + crouch * 52 + (o.hy || 0), o);
}
function leaping(g, t, o) {
  const { stretch = 1, paint = 0 } = o;           // 面朝左
  tail(g, [[70, -6], [160, -20], [180, 40], [215 + Math.sin(t * 20) * 8, 30]], paint);
  for (const [x, dx, c] of [[60, 58, SHADE], [-52, -60, SHADE], [42, 46, FUR], [-72, -46, FUR]]) { g.strokeStyle = c; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 6); g.quadraticCurveTo(x + dx * 0.5 * stretch, 30, x + dx * stretch, 56 - 20 * stretch); g.stroke(); }
  g.fillStyle = FUR; g.beginPath(); g.ellipse(0, 0, 104, 48 - stretch * 6, 0, 0, TAU); g.fill();
  g.fillStyle = PATCH; g.beginPath(); g.ellipse(34, -20, 40, 24, 0.2, 0, TAU); g.fill();
  head(g, -112, -28, { look: -0.8, ears: 0.5, eyes: 1 });
}
function curled(g, t, paint) {
  const br = Math.sin(t * 2.6) * 3;
  g.fillStyle = FUR; g.beginPath(); g.ellipse(0, -54, 122, 62 + br, 0, 0, TAU); g.fill();
  g.fillStyle = SHADE; g.beginPath(); g.ellipse(30, -34, 78, 34, 0, 0, TAU); g.fill();
  g.fillStyle = PATCH; g.beginPath(); g.ellipse(26, -88 - br, 56, 26, 0.1, 0, TAU); g.fill();
  g.save(); g.translate(-60, -52); g.rotate(-0.2); head(g, 0, 0, { eyes: 0 }); g.restore();
  tail(g, [[100, -40], [150, 20], [40, 14], [-44, -2]], paint);
}
function cat(g, t) {
  const BOX = [938, 736], SOFA = [700, 772], J0 = 2.02, J1 = 2.62;
  if (t < J0) {
    const turn = seg(t, 1.05, 1.3, ease.move), crouch = seg(t, 1.6, 1.98, ease.move);
    g.save(); g.translate(...BOX); g.scale(1.36, 1.36);
    sitting(g, t, { look: -turn, ears: seg(t, 1.3, 1.5) * 0.8, crouch, eyes: (t > 0.55 && t < 0.68) ? 0 : 1 + turn * 0.15, hx: -turn * 12, mouth: t > 1.3 && t < 1.62 ? 0.6 : 0 });
    g.restore();
  } else if (t < J1) {
    const u = (t - J0) / (J1 - J0), x = lerp(BOX[0], SOFA[0], u), y = lerp(BOX[1] - 108, SOFA[1] - 95, u) - Math.sin(Math.PI * u) * 340;
    g.save(); g.translate(x, y); g.rotate(lerp(0.55, -0.55, u)); g.scale(1.36, 1.36); leaping(g, t, { stretch: Math.sin(Math.PI * clamp(u * 1.15)), paint: seg(u, 0.35, 0.6) }); g.restore();
  } else if (t < 4.75) {
    const b = t - J1, sq = b < 0.28 ? Math.sin((b / 0.28) * Math.PI) * 0.6 : -Math.sin((b - 0.28) * 15) * 0.12 * Math.exp(-(b - 0.28) * 7);
    const see = seg(t, 3.25, 3.55, ease.move), lift = seg(t, 3.05, 3.5, ease.move), back = seg(t, 4.2, 4.5, ease.move);
    soft(g, SOFA[0], SOFA[1] + 8, 176, 28, 'rgba(0,40,30,.5)');
    g.save(); g.translate(...SOFA); g.scale(1.36, 1.36);
    sitting(g, t, { paint: 1, crouch: sq + seg(t, 4.55, 4.75, ease.move) * 1.3, lift: lift * (1 - seg(t, 4.5, 4.72, ease.move)), look: -see * (1 - back), hx: -see * 26 * (1 - back), hy: see * 18 * (1 - back), eyes: t > 3.95 && t < 4.08 ? 0 : 1 + see * 0.25 * (1 - back), ears: see * 0.35 * (1 - back), mouth: clamp(keys(t, [[3.5, 0], [3.66, 0.8], [3.95, 0.8], [4.1, 0]])) + clamp(keys(t, [[4.42, 0], [4.58, 1], [4.74, 0.3]])) });
    g.restore();
  } else {
    const k = seg(t, 4.75, 5.15, ease.arrive);
    soft(g, SOFA[0], SOFA[1] + 8, 215, 28, 'rgba(0,40,30,.5)');
    g.save(); g.translate(...SOFA); g.scale(lerp(0.86, 1, k) * 1.36, lerp(1.3, 1, k) * 1.36); curled(g, t, 1); g.restore();
    for (let i = 0; i < 3; i++) { const a = t - 5.2 - i * 0.42; if (a < 0 || a > 1.3) continue; g.save(); g.globalAlpha = Math.sin((a / 1.3) * Math.PI); g.translate(SOFA[0] - 100 - a * 44 + Math.sin(a * 5) * 10, SOFA[1] - 224 - a * 110); const z = 30 + a * 28; g.strokeStyle = '#4b2f1d'; g.lineWidth = 10; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-z / 2, -z / 2); g.lineTo(z / 2, -z / 2); g.lineTo(-z / 2, z / 2); g.lineTo(z / 2, z / 2); g.stroke(); g.restore(); }
  }
}

let A, B;
function draw(ctx, time) {
  const t = time + SKIP, bx = sweep(t);      // 内部时间轴整体提前 0.4 秒开场

  ctx.save();
  const z = keys(t, [[0, 1], [2.8, 1.0], [DUR + SKIP, 1.05, ease.glide]]); ctx.translate(820, 700); ctx.scale(z, z); ctx.translate(-820, -700);
  if (bx < W + 60) { ctx.drawImage(A, 0, 0); bareLive(ctx, t); }
  if (bx > -40) {
    ctx.save(); ctx.beginPath(); ctx.rect(-80, -80, Math.min(bx, W + 200) + 80, H + 160); ctx.clip(); ctx.drawImage(B, 0, 0); homeLive(ctx, t); ctx.restore();
    drips(ctx, t, bx);
  }
  roller(ctx, bx, t);
  cat(ctx, t);
  ctx.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 2.42, what: '滚筒从左刷到右，毛坯换成客厅', view: '主角', hero: '滚筒和白猫', cam: '定', why: '擦除边界要看清' },
    { id: 'B', from: 2.42, to: DUR, what: '猫落在新沙发上，发现尾巴沾漆，蜷起来睡', view: '主角', hero: '白猫', cam: '慢推', why: '收尾', carry: '白猫' },
  ],
  events: [{ t: 0.55, what: '滚筒进画' }, { t: 1.32, what: '刷过全屏' }, { t: 1.62, what: '猫起跳' }, { t: 2.22, what: '落到沙发' }, { t: 2.85, what: '发现尾巴沾漆' }, { t: 4.35, what: '蜷起睡觉' }],
  async load() { A = mk(); bare(A.getContext('2d')); B = mk(); home(B.getContext('2d')); },
  draw,
};
