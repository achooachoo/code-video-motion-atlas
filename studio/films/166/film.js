// 166 拉链开缝转场：清晨从帐篷里拉开门，黄铜拉链一路上行，雪山从齿缝里露出来
import { seg, ease, keys, lerp, clamp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.2;
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;

// ---------- 帐篷外：雪山清晨 ----------
function mountain(c, ax, ay, lw, rw, base, lit, shade, seed, rock) {
  const jag = (x0, y0, x1, y1, n, amp, s) => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n, k = i === 0 || i === n ? 0 : 1; p.push([lerp(x0, x1, u) + (hash(s + i) - 0.5) * amp * k, lerp(y0, y1, u) + (hash(s + i + 50) - 0.5) * amp * k]); } return p; };
  const left = jag(ax - lw, base, ax, ay, 16, 34, seed), right = jag(ax, ay, ax + rw, base, 16, 34, seed + 100), ridge = jag(ax, ay, ax + rw * 0.12, base, 14, 60, seed + 200);
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  poly([...left, ...right.slice(1), [ax - lw, base]], lit);
  poly([...ridge, ...right.slice(1).reverse()], shade);
  c.save(); c.beginPath(); [...left, ...right.slice(1)].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
  for (let i = 0; i < 46; i++) {                   // 裸露的岩脊和雪沟
    const u = hash(seed + i * 7), side = hash(seed + i * 7 + 1) > 0.5 ? 1 : -1, x = ax + side * u * (side > 0 ? rw : lw) * 0.62, y = ay + (base - ay) * (0.08 + u * 0.55 + hash(seed + i * 7 + 2) * 0.28);
    const len = 26 + hash(seed + i * 7 + 3) * 90, dx = side * len * (0.3 + hash(seed + i) * 0.4);
    c.fillStyle = rock; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * 0.5 + 7, y + len * 0.45); c.lineTo(x + dx, y + len); c.lineTo(x + dx * 0.45 - 6, y + len * 0.55); c.closePath(); c.fill();
  }
  c.restore();
}
function pine(c, x, y, h) {
  c.fillStyle = 'rgba(70,104,160,0.28)'; c.beginPath(); c.ellipse(x - h * 0.34, y + 3, h * 0.42, h * 0.06, 0, 0, TAU); c.fill();
  c.fillStyle = '#4a3328'; c.fillRect(x - h * 0.022, y - h * 0.14, h * 0.044, h * 0.16);
  for (let i = 0; i < 6; i++) {
    const u = i / 6, yy = y - h * 0.1 - u * h * 0.82, w = h * 0.25 * (1 - u * 0.8), th = h * 0.24;
    c.fillStyle = '#1f4a48'; c.beginPath(); c.moveTo(x - w, yy); c.quadraticCurveTo(x - w * 0.3, yy - th * 0.35, x, yy - th); c.quadraticCurveTo(x + w * 0.3, yy - th * 0.35, x + w, yy); c.quadraticCurveTo(x, yy - th * 0.18, x - w, yy); c.fill();
    c.fillStyle = '#eef6ff'; c.beginPath(); c.moveTo(x, yy - th); c.quadraticCurveTo(x + w * 0.35, yy - th * 0.42, x + w * 0.86, yy - th * 0.04); c.quadraticCurveTo(x + w * 0.3, yy - th * 0.36, x + w * 0.05, yy - th * 0.3); c.closePath(); c.fill();
  }
}
const outside = () => layer('outside', 2200, 1300, (c) => {
  let g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#1f66c4'); g.addColorStop(0.55, '#5fa8ee'); g.addColorStop(1, '#d9efff'); c.fillStyle = g; c.fillRect(0, 0, 2200, 1300);
  g = c.createRadialGradient(1520, 250, 0, 1520, 250, 520); g.addColorStop(0, 'rgba(255,252,230,1)'); g.addColorStop(0.07, 'rgba(255,246,204,0.95)'); g.addColorStop(0.2, 'rgba(255,230,170,0.35)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(0, 0, 2200, 900);
  for (let i = 0; i < 70; i++) {                   // 几缕卷云
    const x = hash(i * 3) * 2200, y = 70 + hash(i * 3 + 1) * 300;
    c.strokeStyle = `rgba(255,255,255,${0.06 + hash(i) * 0.14})`; c.lineWidth = 3 + hash(i * 3 + 2) * 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 90, y - 24, x + 120 + hash(i + 4) * 200, y - 6); c.stroke();
  }
  mountain(c, 420, 430, 560, 600, 820, '#b9d3f0', '#94b6e2', 11, 'rgba(96,128,184,0.4)');
  mountain(c, 1780, 400, 600, 640, 820, '#b9d3f0', '#94b6e2', 23, 'rgba(96,128,184,0.4)');
  mountain(c, 1060, 185, 720, 760, 880, '#fffaf0', '#7ea2d8', 37, 'rgba(78,86,126,0.62)');
  mountain(c, 620, 540, 520, 480, 900, '#f4f8ff', '#8aaddd', 51, 'rgba(82,96,138,0.5)');
  mountain(c, 1620, 560, 500, 640, 920, '#f7f6f6', '#86a8da', 67, 'rgba(82,96,138,0.5)');
  g = c.createLinearGradient(0, 700, 0, 870); g.addColorStop(0, 'rgba(214,236,255,0)'); g.addColorStop(0.6, 'rgba(222,240,255,0.85)'); g.addColorStop(1, 'rgba(232,244,255,0)'); c.fillStyle = g; c.fillRect(0, 690, 2200, 200);
  for (let i = 0; i < 46; i++) pine(c, 40 + hash(i * 9) * 2120, 830 + hash(i * 9 + 1) * 40, 80 + hash(i * 9 + 2) * 80);
  c.beginPath(); c.moveTo(0, 860); c.bezierCurveTo(420, 800, 800, 920, 1240, 860); c.bezierCurveTo(1600, 815, 1900, 880, 2200, 840); c.lineTo(2200, 1300); c.lineTo(0, 1300); c.closePath();
  g = c.createLinearGradient(0, 830, 0, 1300); g.addColorStop(0, '#fffdf6'); g.addColorStop(0.45, '#e7f1ff'); g.addColorStop(1, '#bcd3f4'); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(120,154,214,0.5)'; c.lineWidth = 5;
  for (const dx of [0, 46]) { c.beginPath(); c.moveTo(830 + dx, 1300); c.bezierCurveTo(900 + dx, 1100, 1230 + dx, 1040, 1150 + dx * 0.4, 880); c.stroke(); }
  for (let i = 0; i < 1400; i++) { c.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.95)' : 'rgba(130,162,218,0.35)'; c.fillRect(hash(i * 2 + 1) * 2200, 880 + hash(i * 2 + 2) * 420, 2.5, 2); }
  for (const [x, y, h] of [[200, 1010, 270], [330, 960, 190], [1930, 990, 250], [1830, 930, 150]]) pine(c, x, y, h);
  // 远处另一顶小帐篷
  c.fillStyle = 'rgba(70,104,160,0.3)'; c.beginPath(); c.ellipse(610, 1004, 120, 16, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffc21f'; c.beginPath(); c.moveTo(540, 1000); c.quadraticCurveTo(580, 900, 640, 900); c.quadraticCurveTo(700, 915, 720, 1000); c.closePath(); c.fill();
  c.fillStyle = '#d98d06'; c.beginPath(); c.moveTo(640, 900); c.quadraticCurveTo(700, 915, 720, 1000); c.lineTo(665, 1000); c.closePath(); c.fill();
  c.fillStyle = '#37445e'; c.beginPath(); c.moveTo(575, 1000); c.lineTo(608, 940); c.lineTo(636, 1000); c.fill();
});

// ---------- 帐篷布 ----------
const FX = -760, FY = -420, FW = 3440, FH = 1920;
const fabric = () => layer('fabric', FW, FH, (c) => {
  c.translate(-FX, -FY);
  let g = c.createRadialGradient(1470, 180, 60, 1150, 420, 1750); g.addColorStop(0, '#ffc247'); g.addColorStop(0.28, '#fb8a1c'); g.addColorStop(0.7, '#d9560f'); g.addColorStop(1, '#8e2d0c'); c.fillStyle = g; c.fillRect(FX, FY, FW, FH);
  // 撑杆和缝线：清晨的光从外面透进来，杆子是影子
  const curve = (p, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); c.stroke(); };
  for (const p of [[-500, 1300, -250, 300, 450, -180, 1400, -300], [2520, 1300, 2300, 380, 1700, -130, 620, -330]]) { curve(p, 58, 'rgba(96,26,6,0.09)'); curve(p, 24, 'rgba(84,20,4,0.17)'); }
  for (const p of [[-700, 560, 100, 470, 500, 620, 900, 1500], [2660, 480, 1800, 430, 1450, 700, 1180, 1500], [300, -420, 420, 40, 320, 280, -760, 330]]) { curve(p, 9, 'rgba(120,36,8,0.34)'); c.setLineDash([16, 12]); curve(p, 2.5, 'rgba(255,214,150,0.75)'); c.setLineDash([]); }
  for (let i = 0; i < 70; i++) {                   // 布褶
    const x = FX + hash(i * 5) * FW, y = FY + hash(i * 5 + 1) * FH, a = Math.atan2(y - 120, x - 960) + (hash(i * 5 + 2) - 0.5) * 0.7, len = 180 + hash(i * 5 + 3) * 420, w = 14 + hash(i * 5 + 4) * 46;
    for (const [off, col] of [[0, 'rgba(255,196,110,0.16)'], [w * 0.8, 'rgba(118,34,6,0.16)']]) {
      c.save(); c.translate(x - Math.sin(a) * off, y + Math.cos(a) * off); c.rotate(a);
      const q = c.createLinearGradient(0, -w, 0, w); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.beginPath(); c.ellipse(0, 0, len / 2, w, 0, 0, TAU); c.fill(); c.restore();
    }
  }
  // 抗撕裂格纹
  c.lineWidth = 1.6;
  for (let x = FX; x < FX + FW; x += 22) { c.strokeStyle = 'rgba(255,205,130,0.17)'; c.beginPath(); c.moveTo(x, FY); c.lineTo(x, FY + FH); c.stroke(); c.strokeStyle = 'rgba(110,30,4,0.13)'; c.beginPath(); c.moveTo(x + 2, FY); c.lineTo(x + 2, FY + FH); c.stroke(); }
  for (let y = FY; y < FY + FH; y += 22) { c.strokeStyle = 'rgba(255,205,130,0.17)'; c.beginPath(); c.moveTo(FX, y); c.lineTo(FX + FW, y); c.stroke(); c.strokeStyle = 'rgba(110,30,4,0.13)'; c.beginPath(); c.moveTo(FX, y + 2); c.lineTo(FX + FW, y + 2); c.stroke(); }
  for (let i = 0; i < 16000; i++) { c.fillStyle = hash(i + 3) > 0.5 ? 'rgba(255,210,140,0.16)' : 'rgba(100,28,4,0.16)'; c.fillRect(FX + hash(i * 2) * FW, FY + hash(i * 2 + 1) * FH, 3, 3); }
});

// ---------- 拉链 ----------
const zx = (y) => 930 + 62 * Math.sin((y / 1080) * Math.PI * 1.55 - 0.35);
const sliderY = (t) => keys(t, [[0, 850], [0.55, 862, ease.leave], [1.75, 500], [2.05, 488], [3.05, 70], [3.6, -330, ease.leave], [DUR, -330]]);
const extra = (t) => 1250 * seg(t, 3.15, 4.85);
function halfW(y, t) {
  const d = y - sliderY(t);
  if (d <= 0) return 0;
  const grow = smooth(d / 430);
  const sway = Math.sin(t * 2.3 + y * 0.006) * 6 * grow;
  return grow * (170 + d * 0.3) + sway + extra(t) * smooth(d / 560 + seg(t, 3.15, 4.0) * 0.6);
}
const edge = (y, t, side) => [zx(y) + side * halfW(y, t), y];
function edgePts(t, side) { const p = []; for (let y = -420; y <= 1500; y += 12) p.push(edge(y, t, side)); return p; }
const trace = (c, pts) => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
function flap(c, t, side, tex) {
  const pts = edgePts(t, side), far = side < 0 ? FX - 1400 : FX + FW + 1400;
  const ys = sliderY(t);
  c.save(); c.beginPath(); trace(c, pts); c.lineTo(far, 1500); c.lineTo(far, -420); c.closePath(); c.clip();
  if (ys > -300) { c.beginPath(); c.rect(side < 0 ? -3000 : -3000, -1000, 8000, 4000); }
  c.drawImage(tex, FX + side * extra(t) * 0.78, FY);
  // 从拉头往两边拽出来的受力褶
  const sx = zx(ys);
  for (let i = 0; i < 7; i++) {
    const a = side < 0 ? Math.PI - 0.12 - i * 0.19 : 0.12 + i * 0.19, len = 420 + hash(i + side * 9) * 340;
    const ex = sx + Math.cos(a) * len, ey = ys + Math.sin(a) * len * 0.9 + 40;
    for (const [o, col, w] of [[0, 'rgba(255,205,120,0.30)', 15], [20, 'rgba(112,30,4,0.26)', 24]]) {
      const g = c.createLinearGradient(sx, ys, ex, ey); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx + side * 16, ys + o); c.quadraticCurveTo((sx + ex) / 2, (ys + ey) / 2 + 30 + o, ex, ey + o); c.stroke();
    }
  }
  // 开口处的布向里翻卷：一条背着光的里子，边上透亮
  const roll = pts.map(([x, y]) => [x + side * Math.min(halfW(y, t) * 0.24, 92), y]);
  if (halfW(1100, t) > 4) {
    c.beginPath(); trace(c, pts); trace(c, roll.slice().reverse()); c.closePath();
    c.fillStyle = 'rgba(126,38,8,0.62)'; c.fill();
    c.strokeStyle = 'rgba(255,190,100,0.55)'; c.lineWidth = 5; c.beginPath(); trace(c, roll); c.stroke();
    c.strokeStyle = 'rgba(92,24,4,0.35)'; c.lineWidth = 16; c.beginPath(); trace(c, roll.map(([x, y]) => [x + side * 11, y])); c.stroke();
  }
  c.restore();
  // 布带
  const band = pts.map(([x, y]) => [x + side * 24, y]);
  c.strokeStyle = 'rgba(70,18,4,0.34)'; c.lineWidth = 62; c.lineCap = 'butt'; c.beginPath(); trace(c, pts.map(([x, y]) => [x + side * 30, y + 6])); c.stroke();
  c.strokeStyle = '#27405e'; c.lineWidth = 42; c.beginPath(); trace(c, band); c.stroke();
  c.strokeStyle = '#3d5c82'; c.lineWidth = 3; c.setLineDash([13, 9]); c.beginPath(); trace(c, pts.map(([x, y]) => [x + side * 36, y])); c.stroke(); c.setLineDash([]);
}
function tooth(c, x, y, ang, side) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(side < 0 ? 1 : -1, 1);
  c.fillStyle = 'rgba(40,14,0,0.34)'; c.beginPath(); c.roundRect(-9, -9, 40, 24, 8); c.fill();
  const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#fff2b8'); g.addColorStop(0.35, '#e6b54a'); g.addColorStop(0.8, '#a9751f'); g.addColorStop(1, '#6e4a12');
  c.fillStyle = g; c.beginPath(); c.roundRect(-16, -10.5, 30, 21, 5); c.fill();
  c.beginPath(); c.ellipse(16, 0, 9.5, 8, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(14, -3.5, 4.5, 2.2, 0, 0, TAU); c.fill();
  c.restore();
}
function teeth(c, t) {
  const ys = sliderY(t), STEP = 27;
  // 按弧长排齿：左右错开半格，拉头前面咬在一起
  for (const side of [-1, 1]) {
    let [px, py] = edge(-420, t, side), acc = side < 0 ? 0 : STEP / 2;
    for (let y = -420; y <= 1500; y += 3) {
      const [x, yy] = edge(y, t, side), d = Math.hypot(x - px, yy - py);
      acc += d;
      if (acc >= STEP) {
        acc -= STEP;
        const ang = Math.atan2(yy - py, x - px) - Math.PI / 2, open = halfW(y, t) > 1;
        const inset = open ? 8 : 11;
        tooth(c, x + side * inset, yy, ang, side);
      }
      px = x; py = yy;
    }
  }
}
function slider(c, t) {
  const y = sliderY(t), x = zx(y);
  if (y < -260) return;
  const ang = Math.atan2(zx(y + 30) - zx(y - 30), 60) * -1;
  c.save(); c.translate(x, y); c.rotate(ang);
  const metal = (x0, x1) => { const g = c.createLinearGradient(x0, -40, x1, 40); g.addColorStop(0, '#fff6c9'); g.addColorStop(0.3, '#eebd4e'); g.addColorStop(0.62, '#b67d1d'); g.addColorStop(0.82, '#f3cd69'); g.addColorStop(1, '#7a5212'); return g; };
  c.fillStyle = 'rgba(50,14,0,0.4)'; c.beginPath(); c.roundRect(-58, -64, 130, 172, 36); c.fill();
  c.fillStyle = metal(-60, 60); c.beginPath(); c.moveTo(-70, -74); c.quadraticCurveTo(0, -96, 70, -74); c.lineTo(46, 70); c.quadraticCurveTo(0, 90, -46, 70); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,248,206,0.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-62, -70); c.lineTo(-40, 66); c.stroke();
  c.fillStyle = metal(-20, 20); c.beginPath(); c.roundRect(-17, -54, 34, 86, 14); c.fill(); c.strokeStyle = 'rgba(96,62,10,0.8)'; c.lineWidth = 3; c.stroke();
  c.restore();
}
function pullAndMitten(c, t) {
  const y = sliderY(t), x = zx(y);
  if (y < -300) return;
  // 拉片朝下后方甩：拉得快时拖得更斜
  const v = (sliderY(t - 0.08) - sliderY(t + 0.08)) / 0.16, lag = clamp(v / 900, 0, 1);
  const ang = 0.5 + lag * 0.32 + Math.sin(t * 9) * 0.03 * (1 - lag);
  c.save(); c.translate(x, y - 10); c.rotate(-ang);
  const g = c.createLinearGradient(-30, 0, 30, 140); g.addColorStop(0, '#ffeeb0'); g.addColorStop(0.4, '#d9a53a'); g.addColorStop(1, '#8a5c14');
  c.fillStyle = 'rgba(50,14,0,0.3)'; c.beginPath(); c.roundRect(-14, 8, 52, 140, 24); c.fill();
  c.fillStyle = g; c.beginPath(); c.roundRect(-26, -10, 52, 142, 24); c.roundRect(-10, 8, 20, 34, 10); c.fill('evenodd');
  c.restore();
  // 拉绳结
  const tipx = x + Math.sin(ang) * 112, tipy = y - 10 + Math.cos(ang) * 112;
  const hx = tipx + 92, hy = tipy + 86;
  c.strokeStyle = '#1e3552'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(tipx, tipy); c.bezierCurveTo(tipx + 10, tipy + 50, hx - 70, hy - 20, hx, hy); c.stroke();
  c.strokeStyle = '#f4efe2'; c.lineWidth = 3; c.setLineDash([9, 9]); c.stroke(); c.setLineDash([]);
  // 红色毛线手套
  c.save(); c.translate(hx, hy); c.rotate(-0.62);
  // 袖子
  const sg = c.createLinearGradient(-90, 0, 110, 0); sg.addColorStop(0, '#16294a'); sg.addColorStop(0.5, '#2c4a7c'); sg.addColorStop(1, '#101e38');
  c.fillStyle = sg; c.beginPath(); c.moveTo(-84, 258); c.lineTo(104, 258); c.lineTo(230, 1300); c.lineTo(-190, 1300); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(8,14,30,0.5)'; c.lineWidth = 12; for (const yy of [330, 420, 545]) { c.beginPath(); c.moveTo(-88, yy); c.quadraticCurveTo(10, yy + 42, 118, yy - 8); c.stroke(); }
  const body = () => {
    c.beginPath(); c.moveTo(-62, 200); c.bezierCurveTo(-92, 130, -90, 30, -56, -18); c.bezierCurveTo(-30, -56, 34, -52, 62, -10); c.bezierCurveTo(96, 40, 92, 120, 74, 200); c.closePath();
  };
  const knit = () => {
    const g2 = c.createRadialGradient(20, 20, 10, 0, 90, 190); g2.addColorStop(0, '#f0414a'); g2.addColorStop(0.6, '#c81f31'); g2.addColorStop(1, '#7c0d20'); c.fillStyle = g2; c.fill();
    c.save(); c.clip(); c.lineWidth = 3.4;
    for (let cx = -120; cx < 120; cx += 17) for (let cy = -90; cy < 260; cy += 13) { c.strokeStyle = 'rgba(96,4,18,0.45)'; c.beginPath(); c.moveTo(cx - 6, cy - 7); c.lineTo(cx, cy + 3); c.lineTo(cx + 6, cy - 7); c.stroke(); c.strokeStyle = 'rgba(255,150,140,0.3)'; c.beginPath(); c.moveTo(cx - 6, cy - 11); c.lineTo(cx, cy - 1); c.lineTo(cx + 6, cy - 11); c.stroke(); }
    c.restore();
  };
  body(); knit();
  // 拇指压在绳结上
  c.beginPath(); c.moveTo(-58, 130); c.bezierCurveTo(-130, 96, -108, -2, -40, -30); c.bezierCurveTo(-4, -44, 18, -12, -8, 8); c.bezierCurveTo(-44, 30, -54, 58, -30, 96); c.closePath();
  c.fillStyle = 'rgba(90,6,16,0.45)'; c.save(); c.translate(7, 8); c.fill(); c.restore(); knit();
  // 白色花纹袖口
  c.fillStyle = '#f6f0e4'; c.beginPath(); c.roundRect(-80, 190, 168, 76, 18); c.fill();
  c.strokeStyle = '#b9ad96'; c.lineWidth = 5; for (let i = -66; i < 82; i += 17) { c.beginPath(); c.moveTo(i, 196); c.lineTo(i, 260); c.stroke(); }
  c.fillStyle = '#c81f31'; for (let i = -68; i < 80; i += 34) { c.beginPath(); c.moveTo(i, 228); c.lineTo(i + 13, 214); c.lineTo(i + 26, 228); c.lineTo(i + 13, 242); c.closePath(); c.fill(); }
  c.restore();
}
function inside(c, t) {
  // 门边的保温壶和搪瓷杯
  const x = 215 - extra(t) * 0.7;
  c.fillStyle = 'rgba(60,14,0,0.35)'; c.beginPath(); c.ellipse(x + 30, 1076, 220, 30, 0, 0, TAU); c.fill();
  let g = c.createLinearGradient(x - 76, 0, x + 76, 0); g.addColorStop(0, '#244b52'); g.addColorStop(0.62, '#62a7ab'); g.addColorStop(0.75, '#cdeceb'); g.addColorStop(1, '#2b5a62');
  c.fillStyle = g; c.beginPath(); c.roundRect(x - 76, 760, 152, 320, 30); c.fill();
  c.fillStyle = '#20343c'; c.beginPath(); c.roundRect(x - 54, 706, 108, 66, 16); c.fill();
  g = c.createLinearGradient(x + 90, 0, x + 230, 0); g.addColorStop(0, '#cfc8ba'); g.addColorStop(0.65, '#fffaf0'); g.addColorStop(1, '#c9c0ae');
  c.strokeStyle = '#e8e1d2'; c.lineWidth = 20; c.beginPath(); c.arc(x + 236, 978, 40, -1.2, 1.5); c.stroke();
  c.fillStyle = g; c.beginPath(); c.roundRect(x + 94, 920, 140, 156, 20); c.fill();
  c.fillStyle = '#27405e'; c.fillRect(x + 94, 920, 140, 14);
  for (let i = 0; i < 3; i++) {                    // 热气
    c.strokeStyle = 'rgba(255,240,220,0.34)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
    for (let k = 0; k <= 12; k++) { const yy = 905 - k * 14, xx = x + 130 + i * 34 + Math.sin(k * 0.55 - t * 3.2 + i * 2) * (5 + k * 1.5); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
    c.stroke();
  }
}

// 峰顶被风扯起的雪烟
function spindrift(c, t, ox, oy) {
  for (let i = 0; i < 90; i++) {
    const age = (t * (0.32 + hash(i) * 0.3) + hash(i * 3 + 1)) % 1;
    const x = ox - 40 + 1060 - age * (260 + hash(i + 7) * 200), y = oy + 192 + age * (22 + hash(i + 2) * 60) - Math.sin(age * 3.14) * 24 + (hash(i + 5) - 0.5) * 24;
    const r = 6 + age * 34 * (0.5 + hash(i + 9));
    const g = c.createRadialGradient(x + 40, y, 0, x + 40, y, r); g.addColorStop(0, `rgba(255,255,255,${0.34 * (1 - age)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x + 40 - r, y - r, r * 2, r * 2);
  }
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '开门见雪山',
  shots: [{ t: 0, name: '帐篷里拉开拉链' }, { t: 3.2, name: '门帘让开，雪山满幅' }],
  events: [{ t: 0.55, name: '拉头起步' }, { t: 1.9, name: '中途卡一下' }, { t: 3.15, name: '门帘向两边让开' }],
  async load() { outside(); fabric(); },
  shutter(t) { return t > 0.5 && t < 5 ? 3 : 1; },
  draw(c, t) {
    const open = seg(t, 3.15, 5.0);
    // 外景比帐篷远，推进时动得慢
    const os = lerp(1.0, 1.13, seg(t, 0, DUR, ease.linear || ((x) => x)));
    const off = keys(t, [[0, 430], [1.4, 400], [4.3, -10], [DUR, -34]]);       // 门开得越大，视线抬得越高，雪峰整座露出来
    c.fillStyle = '#1f66c4'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(960, 560); c.scale(os, os); c.drawImage(outside(), -1100 - 20, -690 + off); spindrift(c, t, -20, -690 + off); c.restore();
    const z = keys(t, [[0, 1.24], [0.55, 1.24], [3.0, 1.02], [5.0, 1.12]]);
    const fy = keys(t, [[0, 700], [0.55, 700], [3.0, 530], [5.0, 540]]);
    c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-960, -fy);
    const tex = fabric();
    flap(c, t, -1, tex); flap(c, t, 1, tex);
    inside(c, t);
    teeth(c, t);
    slider(c, t);
    pullAndMitten(c, t);
    c.restore();
    // 门一开，雪地的冷光涌进来
    const g = c.createRadialGradient(960, 620, 100, 960, 620, 1300); g.addColorStop(0, `rgba(235,246,255,${0.16 * open * (1 - seg(t, 4.6, DUR))})`); g.addColorStop(1, 'rgba(235,246,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
};
