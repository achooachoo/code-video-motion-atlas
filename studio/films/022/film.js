// 022 重点圈画与荧光笔：上午窗边的蓝漆木桌，一张车票。荧光笔划亮发车时刻，红笔圈住站台，票被拿起。
import { clamp, lerp, ease, seg, keys, hash, noise, layer, smooth, poly, text, font } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 4.6, TAU = Math.PI * 2;
const CN = '"Noto Sans SC","Microsoft YaHei",sans-serif', NUM = '"Bahnschrift","DIN Alternate","Noto Sans SC",sans-serif';

// 车票在世界里的位置（不缩放时世界坐标就是画面坐标）
const TK = { x: 960, y: 560, w: 1240, h: 660, rot: -0.045 };
const toWorld = (u, v) => [TK.x + u * Math.cos(TK.rot) - v * Math.sin(TK.rot), TK.y + u * Math.sin(TK.rot) + v * Math.cos(TK.rot)];
// 票面上的两个目标（以票中心为原点）
const TIME = { u: -530, v: 42, w: 510, h: 150 };
const PLAT = { u: 250, v: -6 };

const HL0 = 0.82, HL1 = 1.16;            // 荧光笔划过
const C0 = 2.02, C1 = 2.44;              // 红笔画圈
const T_UP = 3.45;                       // 拿起

function camera(t) {
  const v = keys(t, [[0, [960, 540, 1.0]], [0.75, [700, 560, 1.38]], [1.3, [760, 562, 1.42]], [1.9, [1205, 530, 1.46]], [2.55, [1215, 530, 1.5]], [3.25, [955, 548, 1.08]], [T_UP, [958, 546, 1.09]], [4.25, [975, 540, 1.2]], [4.6, [977, 539, 1.215]]]);
  return { x: v[0], y: v[1], z: v[2] };
}
// 两处都标完，票被拿起来凑近：先顿一下往回压，再抬起放大，最后停稳
function lift(t) {
  const pre = seg(t, T_UP - 0.22, T_UP) * (1 - seg(t, T_UP, T_UP + 0.12));
  const h = seg(t, T_UP, T_UP + 0.6, ease.glide);
  return { h: h * 90 - pre * 4, dx: h * 14 - pre * 14 + 4 * seg(t, T_UP + 0.6, DUR), dy: -h * 30 + pre * 8 - 6 * seg(t, T_UP + 0.6, DUR), rot: h * 0.04, s: 1 + h * 0.09 - pre * 0.012 };
}

// ───────── 票面 ─────────
let BASE;
function ticketShape(g, w, h) {
  const r = 26, sx = w / 2 - 270, p = new Path2D();
  p.moveTo(-w / 2 + r, -h / 2); p.lineTo(sx - 30, -h / 2); p.arc(sx, -h / 2, 30, Math.PI, 0, true); p.lineTo(w / 2 - r, -h / 2);
  p.arcTo(w / 2, -h / 2, w / 2, -h / 2 + r, r); p.lineTo(w / 2, h / 2 - r); p.arcTo(w / 2, h / 2, w / 2 - r, h / 2, r);
  p.lineTo(sx + 30, h / 2); p.arc(sx, h / 2, 30, 0, Math.PI, true); p.lineTo(-w / 2 + r, h / 2);
  p.arcTo(-w / 2, h / 2, -w / 2, h / 2 - r, r); p.lineTo(-w / 2, -h / 2 + r); p.arcTo(-w / 2, -h / 2, -w / 2 + r, -h / 2, r);
  return p;
}
function paperGrain(g, w, h, n, seed, dark, light) {
  for (let i = 0; i < n; i++) {
    const x = hash(seed, i, 1) * w, y = hash(seed, i, 2) * h, a = hash(seed, i, 3) * TAU, L = 2 + 9 * hash(seed, i, 4);
    g.strokeStyle = hash(seed, i, 5) < 0.5 ? dark : light; g.lineWidth = 0.7 + hash(seed, i, 6);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
}
function drawTicketFace(ctx) {
  const { w, h } = TK, sx = w / 2 - 270, P = ticketShape(ctx, w, h);
  ctx.save();
  ctx.fillStyle = '#fbf6ea'; ctx.fill(P); ctx.save(); ctx.clip(P);
  ctx.drawImage(BASE.paper, -w / 2, -h / 2);
  // 顶上的蓝色抬头带
  ctx.fillStyle = '#1f4f9e'; ctx.fillRect(-w / 2, -h / 2, w, 128);
  ctx.fillStyle = '#f2b41c'; ctx.fillRect(-w / 2, -h / 2 + 128, w, 12);
  text(ctx, '城际列车', -w / 2 + 70, -h / 2 + 86, { size: 56, weight: 900, fill: '#fff', family: CN, track: 8, role: 'decor' });
  text(ctx, '6 月 18 日  周四', sx - 70, -h / 2 + 84, { size: 40, weight: 500, fill: '#dfe9ff', family: CN, align: 'right', role: 'decor' });
  // 起止站
  text(ctx, '青川', -w / 2 + 70, -92, { size: 92, weight: 900, fill: '#152238', family: CN });
  text(ctx, '白沙湾', -w / 2 + 500, -92, { size: 92, weight: 900, fill: '#152238', family: CN });
  ctx.strokeStyle = '#1f4f9e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const ax = -w / 2 + 300; ctx.beginPath(); ctx.moveTo(ax, -124); ctx.lineTo(ax + 140, -124); ctx.moveTo(ax + 112, -148); ctx.lineTo(ax + 140, -124); ctx.lineTo(ax + 112, -100); ctx.stroke();
  // 发车时刻
  text(ctx, '发车', TIME.u + 4, TIME.v - 66, { size: 40, weight: 500, fill: '#7c7a70', family: CN, role: 'decor' });
  text(ctx, '07:40', TIME.u, TIME.v + 108, { size: 190, weight: 700, fill: '#141b2b', family: NUM });
  // 站台与座位
  text(ctx, '站台', PLAT.u - 62, PLAT.v - 70, { size: 40, weight: 500, fill: '#7c7a70', family: CN, role: 'decor' });
  text(ctx, '3', PLAT.u, PLAT.v + 116, { size: 170, weight: 700, fill: '#141b2b', family: NUM, align: 'center' });
  text(ctx, '车厢', -w / 2 + 70, 246, { size: 40, weight: 500, fill: '#7c7a70', family: CN, role: 'decor' });
  text(ctx, '05', -w / 2 + 180, 250, { size: 60, weight: 700, fill: '#141b2b', family: NUM, role: 'decor' });
  text(ctx, '座位', -w / 2 + 340, 246, { size: 40, weight: 500, fill: '#7c7a70', family: CN, role: 'decor' });
  text(ctx, '12A  靠窗', -w / 2 + 450, 250, { size: 60, weight: 700, fill: '#141b2b', family: NUM, role: 'decor' });
  // 撕票虚线和副券
  ctx.strokeStyle = 'rgba(30,50,90,.45)'; ctx.lineWidth = 4; ctx.setLineDash([3, 18]); ctx.beginPath(); ctx.moveTo(sx, -h / 2 + 40); ctx.lineTo(sx, h / 2 - 40); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, '07:40', sx + 135, -40, { size: 66, weight: 700, fill: '#141b2b', family: NUM, align: 'center', role: 'decor' });
  text(ctx, '白沙湾', sx + 135, 34, { size: 46, weight: 700, fill: '#141b2b', family: CN, align: 'center', role: 'decor' });
  let x = sx + 56; ctx.fillStyle = '#141b2b';
  for (let i = 0; x < sx + 212; i++) { const bw = 3 + Math.floor(hash(i, 9) * 4) * 2; ctx.fillRect(x, 120, bw, 130); x += bw + 4 + Math.floor(hash(i, 10) * 3) * 2; }
  ctx.restore(); ctx.restore();
}

// ───────── 墨迹 ─────────
// 荧光笔：斜头笔刷出的带子，正片叠底，字还是黑的
function highlight(ctx, u) {
  if (u <= 0) return;
  const x0 = TIME.u - 24, x1 = TIME.u + TIME.w + 12, x = lerp(x0, x1, u), top = TIME.v - 26, bot = TIME.v + 118;
  const P = new Path2D(); P.moveTo(x0 + 22, top);
  for (let k = 0; k <= 30; k++) { const q = k / 30; P.lineTo(x0 + 22 + (x - x0) * q, top + 3 * noise(q * 9, 1) - q * 6); }
  P.lineTo(x - 26, bot - 4);
  for (let k = 30; k >= 0; k--) { const q = k / 30; P.lineTo(x0 - 4 + (x - 26 - (x0 - 4)) * q, bot + 3.5 * noise(q * 8, 2) - q * 5); }
  P.closePath();
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgba(206,255,46,.92)'; ctx.fill(P);
  ctx.clip(P);
  for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(150,232,0,${0.1 + 0.16 * hash(i, 3)})`; ctx.fillRect(x0 - 20, top + hash(i, 4) * (bot - top), x - x0 + 40, 2 + 5 * hash(i, 5)); }
  ctx.fillStyle = 'rgba(170,238,0,.35)'; ctx.fillRect(x0 - 10, top - 12, 46, bot - top + 24);      // 起笔停顿处积墨
  ctx.restore();
}
// 红圈：开口的手画椭圆，收笔甩出去
const LOOP = (() => {
  const P = [], cx = PLAT.u + 2, cy = PLAT.v + 62;
  for (let i = 0; i <= 90; i++) {
    const q = i / 90, a = -1.2 - q * 7.0, rx = 122 + 8 * Math.sin(q * 5) + q * 14, ry = 94 + 6 * Math.cos(q * 7) + q * 8;
    P.push([cx + Math.cos(a) * rx + q * 6, cy + Math.sin(a) * ry - q * 10]);
  }
  return P;
})();
const loopAt = (u) => { const f = clamp(u) * (LOOP.length - 1), i = Math.min(LOOP.length - 2, Math.floor(f)), p = f - i; return [lerp(LOOP[i][0], LOOP[i + 1][0], p), lerp(LOOP[i][1], LOOP[i + 1][1], p)]; };
function redLoop(ctx, u) {
  if (u <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.lineCap = 'round'; ctx.strokeStyle = '#e8202a';
  const n = Math.ceil(u * 120);
  for (let k = 0; k < n; k++) {
    const a = loopAt(k / 120), b = loopAt(Math.min(u, (k + 1) / 120)), q = k / 120;
    ctx.lineWidth = 15 - 7 * Math.max(0, q - 0.82) / 0.18 + 2 * noise(k * 0.21, 4);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  }
  ctx.restore();
}

// ───────── 两支笔 ─────────
// 在世界坐标里：tip 是笔尖落点，h 是离纸高度，ang 是笔杆指向
function pen(ctx, tip, h, ang, kind) {
  const R = kind === 'hl' ? 50 : 27, L = kind === 'hl' ? 470 : 600, s = 1 + h * 0.0016;
  // 影子：离得越高越偏、越虚
  ctx.save(); ctx.translate(tip[0] + 8 + h * 0.9, tip[1] + 6 + h * 0.85); ctx.rotate(ang + 0.03);
  ctx.shadowColor = `rgba(16,40,70,${0.46 - Math.min(0.2, h * 0.001)})`; ctx.shadowBlur = 14 + h * 0.35; ctx.shadowOffsetX = 4000; ctx.shadowColor = `rgba(16,40,70,${0.45 - Math.min(0.2, h * 0.001)})`;
  const cam = ctx.getTransform(); ctx.shadowOffsetX = 4000 * cam.a; ctx.shadowOffsetY = 4000 * cam.b;
  ctx.translate(-4000, 0); ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(70, -R * 0.7); ctx.lineTo(L, -R * 0.9); ctx.arc(L, 0, R * 0.9, -Math.PI / 2, Math.PI / 2); ctx.lineTo(70, R * 0.7); ctx.lineTo(0, 5); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(tip[0], tip[1] - h * 0.55); ctx.rotate(ang); ctx.scale(s, s);
  const cyl = (stops, r) => { const g = ctx.createLinearGradient(0, -r, 0, r); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const seg4 = (x0, r0, x1, r1, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x0, -r0); ctx.lineTo(x1, -r1); ctx.lineTo(x1, r1); ctx.lineTo(x0, r0); ctx.closePath(); ctx.fill(); };
  if (kind === 'hl') {
    ctx.fillStyle = '#c3f52a'; ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(8, -28); ctx.lineTo(40, -22); ctx.lineTo(40, 22); ctx.lineTo(10, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(70,100,0,.4)'; ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(10, 18); ctx.lineTo(40, 22); ctx.lineTo(40, 4); ctx.lineTo(4, -6); ctx.fill();
    seg4(40, 26, 96, 40, cyl([[0, '#4a5058'], [0.3, '#aab2bb'], [0.55, '#6b737d'], [1, '#2b3037']], 40));
    seg4(96, 44, 122, R, cyl([[0, '#3b424b'], [0.3, '#8d96a1'], [1, '#20252b']], R));
    seg4(122, R, L, R, cyl([[0, '#8fb80a'], [0.16, '#d2f52f'], [0.3, '#f7ffc4'], [0.4, '#d8fa38'], [0.72, '#b7e014'], [1, '#62800a']], R));
    seg4(150, R, 166, R, 'rgba(40,60,0,.22)'); seg4(L - 96, R + 3, L, R + 3, cyl([[0, '#56606a'], [0.28, '#c6ced6'], [0.5, '#6e7781'], [1, '#262b31']], R));
    ctx.fillStyle = '#4a525b'; ctx.beginPath(); ctx.ellipse(L, 0, 13, R + 3, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.save(); ctx.translate(250, 0); ctx.fillStyle = 'rgba(30,48,0,.75)'; ctx.font = `700 34px ${CN}`; ctx.textAlign = 'center'; ctx.fillText('荧 光 笔', 0, 16); ctx.restore();
  } else {
    seg4(0, 2.5, 34, 7, '#a3121c'); seg4(34, 9, 92, R * 0.7, cyl([[0, '#5d656f'], [0.3, '#e9eef2'], [0.55, '#9aa3ad'], [1, '#3a4048']], R * 0.7));
    seg4(92, R * 0.8, 210, R, cyl([[0, '#22262d'], [0.3, '#737b86'], [0.55, '#2b3038'], [1, '#0f1115']], R));
    for (let k = 0; k < 8; k++) seg4(108 + k * 12, R * 0.82 + k * 0.6, 113 + k * 12, R * 0.82 + k * 0.6, 'rgba(0,0,0,.45)');
    seg4(210, R, L, R * 0.94, cyl([[0, '#8d0f17'], [0.2, '#e0252f'], [0.32, '#ffb0ac'], [0.44, '#e8303a'], [0.75, '#c0141f'], [1, '#640a10']], R));
    seg4(226, R + 1, 246, R + 1, cyl([[0, '#8a6d2a'], [0.3, '#ffe9a6'], [0.6, '#c99b3c'], [1, '#5c4515']], R));
    ctx.fillStyle = '#a3121c'; ctx.beginPath(); ctx.ellipse(L, 0, 10, R * 0.94, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
  }
  ctx.restore();
}
function hlPen(t) {
  if (t < 0.18 || t > 1.75) return null;
  const start = toWorld(TIME.u - 18, TIME.v + 62), end = toWorld(TIME.u + TIME.w - 2, TIME.v + 56);
  if (t < HL0) { const q = seg(t, 0.18, HL0 - 0.04, ease.glide); return { tip: [lerp(2050, start[0], q), lerp(1130, start[1], q)], h: 200 * (1 - seg(t, 0.4, HL0 - 0.02, ease.move)) + 2, ang: lerp(0.3, 0.68, q) }; }
  if (t < HL1) { const q = seg(t, HL0, HL1, ease.glide); return { tip: [lerp(start[0], end[0], q), lerp(start[1], end[1], q)], h: 0, ang: 0.68 + 0.05 * Math.sin(q * 3.14) }; }
  const q = seg(t, HL1 + 0.05, 1.75, (p) => p * p);
  return { tip: [end[0] + q * 900, end[1] + q * 620], h: 190 * seg(t, HL1, HL1 + 0.3, ease.arrive), ang: 0.68 - q * 0.3 };
}
const uRed = (t) => seg(t, C0, C1, ease.move);
function redPen(t) {
  if (t < 1.45 || t > 3.2) return null;
  const a = toWorld(...loopAt(0)), b = toWorld(...loopAt(1));
  if (t < C0) { const q = seg(t, 1.45, C0 - 0.06, ease.glide); return { tip: [lerp(2150, a[0], q), lerp(200, a[1], q)], h: 190 * (1 - seg(t, 1.65, C0 - 0.02, ease.move)) + 1, ang: lerp(0.2, 0.55, q) }; }
  if (t <= C1) { const p = toWorld(...loopAt(uRed(t))); return { tip: p, h: 0, ang: 0.55 + 0.12 * Math.sin(uRed(t) * TAU) }; }
  // 抬笔，在圈外点两下，再走
  const tap = t < C1 + 0.42 ? Math.abs(Math.sin((t - C1) / 0.42 * TAU)) : 1, q = seg(t, C1 + 0.45, 3.2, (p) => p * p);
  return { tip: [b[0] + 40 * seg(t, C1, C1 + 0.2) + q * 900, b[1] + 20 * seg(t, C1, C1 + 0.2) - q * 300], h: 46 * tap + q * 120, ang: 0.55 - q * 0.4 };
}

// ───────── 桌面和桌上的东西 ─────────
function build() {
  const paper = layer('paper', TK.w, TK.h, (g, w, h) => paperGrain(g, w, h, 5200, 5, 'rgba(120,96,50,.16)', 'rgba(255,255,255,.75)'));
  const table = layer('table', 2600, 1600, (g) => {
    const PL = 250;
    for (let i = 0; i < 7; i++) {
      const y = i * PL, base = ['#4f9fd0', '#58a8d6', '#4a98ca', '#56a5d4', '#4d9ccd', '#5aaad8', '#4896c8'][i];
      g.fillStyle = base; g.fillRect(0, y, 2600, PL);
      // 顺纹的刷痕和木纹
      for (let k = 0; k < 190; k++) {
        const yy = y + hash(i, k, 1) * PL, x = hash(i, k, 2) * 2600 - 200, L = 120 + 620 * hash(i, k, 3);
        g.strokeStyle = hash(i, k, 4) < 0.5 ? 'rgba(18,70,112,.17)' : 'rgba(196,234,252,.15)'; g.lineWidth = 0.8 + 2.4 * hash(i, k, 5);
        g.beginPath(); g.moveTo(x, yy); for (let s = 1; s <= 8; s++) g.lineTo(x + L * s / 8, yy + 5 * noise((x + L * s / 8) * 0.008, i + k * 0.01)); g.stroke();
      }
      // 掉漆露出的木头
      for (let k = 0; k < 7; k++) {
        const cx = hash(i, k, 7) * 2600, edge = hash(i, k, 8) < 0.5 ? y + 3 : y + PL - 3, rw = 14 + 70 * hash(i, k, 9), rh = 3 + 12 * hash(i, k, 10);
        const pts = []; for (let s = 0; s < 14; s++) { const a = s / 14 * TAU, r = 0.6 + 0.7 * hash(i, k, s, 11); pts.push([cx + Math.cos(a) * rw * r, edge + Math.sin(a) * rh * r]); }
        g.fillStyle = 'rgba(20,70,110,.45)'; g.save(); g.translate(0, 2.5); g.fill(poly(pts)); g.restore();
        g.fillStyle = '#c29a6c'; g.fill(poly(pts));
      }
      g.fillStyle = 'rgba(10,45,80,.55)'; g.fillRect(0, y + PL - 5, 2600, 5);
      g.fillStyle = 'rgba(200,238,255,.4)'; g.fillRect(0, y, 2600, 3);
    }
  });
  // 光：整桌偏冷的阴影，窗格漏进来的暖光斜着铺过去
  const light = layer('light', 2600, 1600, (g) => {
    g.fillStyle = '#aebfdc'; g.fillRect(0, 0, 2600, 1600);
    g.filter = 'blur(20px)'; g.fillStyle = '#fffaf0';
    const sk = 0.55, pane = (x, y, w, h) => g.fill(poly([[x, y], [x + w, y], [x + w + h * sk, y + h], [x + h * sk, y + h]]));
    for (let i = 0; i < 3; i++) { pane(150 + i * 610, 110, 560, 520); pane(150 + i * 610 + 0.55 * 560, 670, 560, 640); }
    g.filter = 'none';
  });
  BASE = { paper, table, light };
}
function shadowed(ctx, path, color, blur, dx, dy, fill) {
  const m = ctx.getTransform(); ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur * m.a; ctx.shadowOffsetX = dx * m.a; ctx.shadowOffsetY = dy * m.a; ctx.fillStyle = fill; ctx.fill(path); ctx.restore();
}
function watch(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
  const strap = (s) => { const p = new Path2D(); p.roundRect(-52, s > 0 ? 100 : -400, 104, 300, 30); shadowed(ctx, p, 'rgba(10,35,60,.45)', 16, 14, 16, '#c8642c');
    ctx.strokeStyle = 'rgba(255,226,190,.7)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.roundRect(-40, s > 0 ? 100 : -388, 80, 288, 22); ctx.stroke(); ctx.setLineDash([]); };
  strap(1); strap(-1);
  const c = new Path2D(); c.arc(0, 0, 132, 0, TAU);
  const rim = ctx.createLinearGradient(-130, -130, 130, 130); rim.addColorStop(0, '#fff6dc'); rim.addColorStop(0.35, '#d5a94e'); rim.addColorStop(0.62, '#8a6420'); rim.addColorStop(1, '#e8c677');
  shadowed(ctx, c, 'rgba(10,35,60,.5)', 24, 20, 24, rim);
  ctx.fillStyle = '#3a2a10'; ctx.beginPath(); ctx.arc(0, 0, 112, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fdfbf4'; ctx.beginPath(); ctx.arc(0, 0, 106, 0, TAU); ctx.fill();
  ctx.rotate(0.5);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; ctx.strokeStyle = '#2a2f3a'; ctx.lineWidth = i % 5 ? 2 : 6; ctx.beginPath(); ctx.moveTo(Math.sin(a) * (i % 5 ? 96 : 84), -Math.cos(a) * (i % 5 ? 96 : 84)); ctx.lineTo(Math.sin(a) * 101, -Math.cos(a) * 101); ctx.stroke(); }
  ctx.fillStyle = '#2a2f3a'; ctx.font = `700 36px ${NUM}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [s, a] of [['12', 0], ['3', 0.25], ['6', 0.5], ['9', 0.75]]) ctx.fillText(s, Math.sin(a * TAU) * 62, -Math.cos(a * TAU) * 62);
  const hand = (a, len, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-Math.sin(a) * 16, Math.cos(a) * 16); ctx.lineTo(Math.sin(a) * len, -Math.cos(a) * len); ctx.stroke(); };
  const min = 33;
  hand((7 + min / 60) / 12 * TAU, 54, 10, '#141b2b'); hand(min / 60 * TAU, 86, 7, '#141b2b');
  const sec = 20 + Math.floor(t) + ease.arrive(clamp((t % 1) * 5)); hand(sec / 60 * TAU, 92, 3.5, '#e8202a');
  ctx.fillStyle = '#d5a94e'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-34, -46, 56, 22, -0.7, 0, TAU); ctx.fill();
  ctx.restore();
}
function coffee(ctx, x, y, t) {
  const c = (r, dx = 0, dy = 0) => { const p = new Path2D(); p.arc(dx, dy, r, 0, TAU); return p; };
  ctx.save(); ctx.translate(x, y);
  shadowed(ctx, c(215), 'rgba(10,35,60,.45)', 30, 30, 34, '#f4f1ea');
  ctx.strokeStyle = '#e2452f'; ctx.lineWidth = 9; ctx.stroke(c(196));
  const sg = ctx.createRadialGradient(-40, -50, 20, 0, 0, 200); sg.addColorStop(0, '#fff'); sg.addColorStop(1, '#d8d6d2'); ctx.fillStyle = sg; ctx.fill(c(170));
  // 把手
  ctx.save(); ctx.rotate(-0.65); const h = new Path2D(); h.roundRect(108, -30, 130, 60, 30); shadowed(ctx, h, 'rgba(10,35,60,.35)', 14, 12, 16, '#f6f3ee'); ctx.restore();
  shadowed(ctx, c(138), 'rgba(10,35,60,.4)', 22, 18, 22, '#fbf9f4');
  ctx.fillStyle = '#d9d4cc'; ctx.fill(c(116));
  const cf = ctx.createRadialGradient(-20, -25, 8, 0, 0, 108); cf.addColorStop(0, '#c58a4e'); cf.addColorStop(0.55, '#7a4420'); cf.addColorStop(1, '#46230f'); ctx.fillStyle = cf; ctx.fill(c(106));
  ctx.strokeStyle = 'rgba(240,206,160,.8)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60, a = q * 9.5 + t * 0.35, r = 70 * (1 - q) + 6; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.92); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-60, -58, 26, 9, -0.75, 0, TAU); ctx.fill();
  ctx.restore();
}
function clip(ctx, x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round';
  const p = new Path2D('M-50,18 L52,18 A18,18 0 0 0 52,-18 L-62,-18 A28,28 0 0 0 -62,38 L40,38 A11,11 0 0 0 40,4 L-40,4');
  ctx.strokeStyle = 'rgba(10,35,60,.3)'; ctx.lineWidth = 9; ctx.save(); ctx.translate(7, 8); ctx.stroke(p); ctx.restore();
  ctx.strokeStyle = '#8e98a4'; ctx.lineWidth = 8; ctx.stroke(p); ctx.strokeStyle = '#f2f6fa'; ctx.lineWidth = 3; ctx.save(); ctx.translate(-1.5, -1.5); ctx.stroke(p); ctx.restore();
  ctx.restore();
}
function cap(ctx, t) {
  // 荧光笔帽：开场弹开，落在桌上滚半圈
  const q = seg(t, 0, 0.5, ease.arrive), x = lerp(1900, 1668, q), y = lerp(760, 938, q), a = lerp(-1.9, 0.42, q);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const p = new Path2D(); p.roundRect(-92, -52, 184, 104, 22); shadowed(ctx, p, 'rgba(10,35,60,.45)', 18, 14, 18, '#b7e014');
  const g = ctx.createLinearGradient(0, -52, 0, 52); g.addColorStop(0, '#8fb80a'); g.addColorStop(0.28, '#f2ffb0'); g.addColorStop(0.5, '#cdf22c'); g.addColorStop(1, '#5f7d08'); ctx.fillStyle = g; ctx.fill(p);
  ctx.fillStyle = 'rgba(40,60,0,.25)'; ctx.fillRect(40, -52, 12, 104);
  const c = ctx.createLinearGradient(0, -14, 0, 14); c.addColorStop(0, '#e9ffb0'); c.addColorStop(1, '#7ea30a'); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-70, -64, 130, 20, 8); ctx.fill();
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一张票', from: 0, to: DUR, what: '荧光笔划亮发车时刻，红笔圈住站台，票被拿起', view: '全场、细节、主角', hero: '车票，占画面宽六成以上', cam: '跟随', why: '眼睛先到时刻再到站台' }],
  events: [{ t: HL0, what: '落笔' }, { t: HL1, what: '划完' }, { t: C0, what: '红笔落' }, { t: C1, what: '圈合' }, { t: T_UP, what: '拿起' }, { t: 4.3, what: '停稳' }],
  async load() { await document.fonts.load(font(56, 900), '城际列车青川白沙湾'); build(); },
  shutter: (t) => (t > 0.15 && t < 3.2 ? 4 : 1),
  draw(ctx, t) {
    const C = camera(t), L = lift(t);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-C.x, -C.y);
    ctx.drawImage(BASE.table, -340, -260);
    coffee(ctx, 1812, 148, t); watch(ctx, 150, 930, t); clip(ctx, 210, 190, 0.7); clip(ctx, 300, 135, -0.4);
    // 票的影子和票
    ctx.save(); ctx.translate(TK.x + L.dx, TK.y + L.dy); ctx.rotate(TK.rot + L.rot); ctx.scale(L.s, L.s);
    const P = ticketShape(ctx, TK.w, TK.h);
    shadowed(ctx, P, `rgba(8,34,62,${0.5 - L.h * 0.0016})`, 22 + L.h * 0.8, 14 + L.h * 0.9, 18 + L.h * 1.1, '#fbf6ea');
    drawTicketFace(ctx);
    highlight(ctx, seg(t, HL0, HL1, ease.glide));
    redLoop(ctx, uRed(t));
    ctx.restore();
    cap(ctx, t);
    const a = hlPen(t); if (a) pen(ctx, a.tip, a.h, a.ang, 'hl');
    const b = redPen(t); if (b) pen(ctx, b.tip, b.h, b.ang, 'red');
    // 窗光
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(BASE.light, -340 + 10 * Math.sin(t * 0.5), -260); ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    // 阳光里的一点暖气
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; const g = ctx.createRadialGradient(260, 60, 100, 500, 200, 1500); g.addColorStop(0, 'rgba(255,238,190,.75)'); g.addColorStop(1, 'rgba(255,238,190,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
};
