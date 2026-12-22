// 088 多平面视差：剪纸海底。黄色小潜艇一路穿过七层卡纸，远礁几乎不动，贴镜海带飞快掠过；
// 到宝箱前伸出机械爪掀开箱盖，金币和珍珠涌出来。
import { seg, ease, lerp, clamp, keys, spring, hash, rng, layer, smooth } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.2, END = 1800;
const camAt = (t) => keys(t, [[0, 0], [0.25, 40, ease.linear], [3.85, END, ease.glide]]);

// 一张剪纸：带投影，上沿留一道白边
function cut(g, path, color, { dy = 20, blur = 22, edge = 0.35 } = {}) {
  g.save(); g.shadowColor = 'rgba(2,22,66,.38)'; g.shadowBlur = blur; g.shadowOffsetX = dy * 0.6; g.shadowOffsetY = dy; g.fillStyle = color; g.fill(path); g.restore();
  if (edge) { g.save(); g.clip(path); g.translate(2.5, 3); g.strokeStyle = `rgba(255,255,255,${edge})`; g.lineWidth = 5; g.stroke(path); g.restore(); }
}
const blob = (pts) => smooth(pts, true);
const ell = (x, y, rx, ry, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, 7); return p; };
function ridge(x0, x1, base, amp, step, seed) {                 // 一排起伏的礁石
  const pts = [[x0, H + 60]];
  for (let x = x0, i = 0; x <= x1; x += step, i++) pts.push([x, base - amp * hash(seed, i)]);
  pts.push([x1, H + 60]);
  return smooth(pts, true);
}
function frond(g, x, base, h, w, color, seed, o) {              // 一片海带
  const L = [], R = [], n = 9;
  for (let i = 0; i <= n; i++) {
    const u = i / n, cx = x + Math.sin(u * 5.2 + seed) * w * 0.9 * u, y = base - h * u;
    const hw = w * (1 - u * u) * (0.62 + 0.38 * Math.sin(u * 15 + seed * 2)) + 3;
    L.push([cx - hw, y]); R.push([cx + hw, y]);
  }
  cut(g, blob([...L, ...R.reverse()]), color, o);
}
function branch(g, x, y, s, color, seed) {                      // 鹿角珊瑚
  const r = rng(seed), p = new Path2D();
  const grow = (x, y, a, len, d) => {
    const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len; p.moveTo(x, y); p.quadraticCurveTo((x + nx) / 2 + (r() - 0.5) * len * 0.4, (y + ny) / 2, nx, ny);
    if (d > 0) { grow(nx, ny, a - 0.45 - r() * 0.35, len * 0.76, d - 1); grow(nx, ny, a + 0.45 + r() * 0.35, len * 0.76, d - 1); }
  };
  grow(x, y, -Math.PI / 2, s, 3);
  g.save(); g.lineCap = 'round'; g.lineWidth = s * 0.27; g.strokeStyle = color; g.shadowColor = 'rgba(2,22,66,.38)'; g.shadowBlur = 20; g.shadowOffsetX = 12; g.shadowOffsetY = 18; g.stroke(p);
  g.shadowColor = 'transparent'; g.translate(-3, -3); g.lineWidth = s * 0.06; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(p); g.restore();
}
function fan(g, x, y, r, color, line) {                         // 扇珊瑚
  const pts = [[x, y]];
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.08 + 0.84 * i / 14), k = i % 2 ? 1 : 0.9; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); }
  cut(g, blob(pts), color);
  g.save(); g.strokeStyle = line; g.lineWidth = r * 0.03; g.lineCap = 'round';
  for (let i = 1; i < 9; i++) { const a = Math.PI * (1.08 + 0.84 * i / 9); g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(x + Math.cos(a + 0.12) * r * 0.45, y + Math.sin(a + 0.12) * r * 0.45, x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); g.stroke(); }
  g.restore();
}
function tubes(g, x, y, s, color) {                             // 管海绵
  for (const [dx, h, w] of [[-s * 0.55, s * 1.1, s * 0.4], [s * 0.45, s * 0.85, s * 0.36], [-s * 0.05, s * 1.6, s * 0.46]]) {
    const p = new Path2D(); p.roundRect(x + dx - w / 2, y - h, w, h + 40, w / 2); cut(g, p, color);
    cut(g, ell(x + dx, y - h + w * 0.34, w * 0.3, w * 0.17), 'rgba(90,10,50,.75)', { dy: 0, blur: 0, edge: 0 });
  }
}
function brain(g, x, y, r, color, line) {
  cut(g, ell(x, y, r, r * 0.72), color);
  g.save(); g.clip(ell(x, y, r * 0.93, r * 0.66)); g.strokeStyle = line; g.lineWidth = r * 0.07; g.lineCap = 'round';
  for (let j = -3; j <= 3; j++) { g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20 * 2 - 1; g.lineTo(x + u * r, y + j * r * 0.21 + Math.sin(i * 1.7 + j * 2) * r * 0.07 + u * u * r * 0.2); } g.stroke(); }
  g.restore();
}
function star(g, x, y, r, a) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, k = i % 2 ? 0.46 : 1; pts.push([x + Math.cos(q) * r * k, y + Math.sin(q) * r * k * 0.8]); }
  cut(g, blob(pts), '#ff7a3d', { dy: 8, blur: 8 });
}
function fish(g, x, y, s, color, dir = 1, wag = 0) {
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  const p = new Path2D(); p.moveTo(34, 0); p.quadraticCurveTo(4, -28, -26, -4); p.lineTo(-48, -18 + wag); p.quadraticCurveTo(-40, 0, -48, 18 + wag); p.lineTo(-26, 4); p.quadraticCurveTo(4, 28, 34, 0);
  cut(g, p, color, { dy: 7, blur: 8 });
  g.fillStyle = '#fff'; g.beginPath(); g.arc(18, -5, 6.5, 0, 7); g.fill(); g.fillStyle = '#12233f'; g.beginPath(); g.arc(19.5, -5, 3.4, 0, 7); g.fill();
  g.restore();
}

// ── 七层卡纸 ──
const LAYERS = [
  { f: 0.09, blur: 2.5, draw(g, w) {
    cut(g, ridge(-100, w + 100, 780, 420, 170, 11), '#4cb6dc', { dy: 8, edge: 0.25 });
    cut(g, ridge(-100, w + 100, 900, 240, 130, 12), '#35a0d2', { dy: 8, edge: 0.2 });
  } },
  { f: 0.22, blur: 1.5, draw(g, w) {
    for (let i = 0; i < w / 120; i++) frond(g, i * 120 + 90 * hash(1, i), 990, 260 + 420 * hash(2, i), 24 + 20 * hash(3, i), i % 3 ? '#2a86c2' : '#2477b6', i * 1.7, { dy: 10, edge: 0.15 });
    cut(g, ridge(-100, w + 100, 940, 120, 150, 13), '#2170ae');
  } },
  { f: 0.46, blur: 0, draw(g, w) {
    for (let i = 0, x = 60; x < w; i++, x += 260 + 130 * hash(21, i)) {
      const k = i % 4;
      if (k === 0) branch(g, x, 990, 92 + 30 * hash(22, i), '#8d78d6', 30 + i);
      if (k === 1) fan(g, x, 985, 150 + 50 * hash(23, i), '#c873b8', '#99508f');
      if (k === 2) brain(g, x, 950, 120, '#5d8fd0', '#416fb0');
      if (k === 3) tubes(g, x, 980, 110, '#7f6fc8');
    }
    cut(g, ridge(-100, w + 100, 990, 90, 190, 24), '#28589c');
  } },
  { f: 1, blur: 0, draw(g, w) {                                   // 主体层：沙地和亮色珊瑚
    cut(g, ridge(-100, w + 100, 975, 80, 260, 31), '#f5d68e');
    cut(g, ridge(-100, w + 100, 1050, 60, 210, 32), '#e8bd6c');
    const at = [[120, 'fan'], [560, 'tube'], [940, 'branch'], [1430, 'brain'], [1800, 'fan2'], [2180, 'branch2'], [2560, 'tube2'], [3575, 'fan3'], [3760, 'branch'], [2790, 'brain2']];
    for (const [x, k] of at) {
      if (k === 'fan') fan(g, x, 990, 200, '#ff6f91', '#d94a72');
      if (k === 'fan2') fan(g, x, 1000, 170, '#ffb13d', '#df8a17');
      if (k === 'fan3') fan(g, x, 990, 230, '#ff6f91', '#d94a72');
      if (k === 'tube') tubes(g, x, 1000, 135, '#f0556a');
      if (k === 'tube2') tubes(g, x, 1010, 110, '#ff8a3c');
      if (k === 'branch') branch(g, x, 1010, 100, '#ff7b4a', 7 + x);
      if (k === 'branch2') branch(g, x, 1010, 86, '#ef4f86', 9);
      if (k === 'brain') brain(g, x, 975, 125, '#57c59a', '#35a178');
      if (k === 'brain2') brain(g, x, 1000, 105, '#c58be0', '#9d63bc');
    }
    for (let i = 0; i < 16; i++) star(g, 300 + i * 245 + 90 * hash(5, i), 1035 + 30 * hash(6, i), 24 + 14 * hash(7, i), i);
    for (let i = 0; i < 70; i++) cut(g, ell(i * 56 + 30 * hash(8, i), 1030 + 46 * hash(9, i), 8 + 9 * hash(10, i), 6 + 4 * hash(11, i)), i % 2 ? '#d9a457' : '#fbe6b2', { dy: 3, blur: 3, edge: 0 });
  } },
  { f: 1.9, blur: 4, draw(g) {
    for (const [x, h, wd, s] of [[330, 560, 40, 1], [430, 380, 34, 2], [1500, 660, 46, 3], [1610, 420, 36, 4], [2560, 520, 40, 5], [3420, 760, 50, 6], [3545, 430, 34, 7], [5190, 640, 48, 8], [5300, 420, 38, 9]])
      frond(g, x, 1120, h, wd, s % 2 ? '#0f6f6c' : '#14877a', s * 2.3, { dy: 26, blur: 30, edge: 0.18 });
  } },
  { f: 3.2, blur: 11, draw(g) {
    for (const [x, h, wd, s] of [[900, 940, 74, 1], [2780, 820, 66, 2], [5800, 1220, 92, 3], [5990, 640, 60, 4]])
      frond(g, x, 1150, h, wd, s % 2 ? '#063f4e' : '#0a5258', s * 1.9, { dy: 30, blur: 40, edge: 0.1 });
  } },
];
const paint = (ctx, i, cam) => {
  const L = LAYERS[i], w = W + END * L.f + 500;
  const img = layer('p088-' + i, w, H + 40, (g) => {
    const tmp = layer('r088-' + i, w, H + 40, (q) => L.draw(q, w));
    if (L.blur) g.filter = `blur(${L.blur}px)`;
    g.drawImage(tmp, 0, 0);
  });
  ctx.drawImage(img, -cam * L.f, 0);
};

// ── 宝箱 ──（世界坐标，主体层）
const CX = END + 1330, CY = 1000;
const lidAt = (t) => 1.75 * spring(t - 4.45, 1.7, 0.55);
const latch = (a) => { const hx = CX - 175, hy = CY - 190, dx = 330, dy = -20; return [hx + dx * Math.cos(-a) - dy * Math.sin(-a), hy + dx * Math.sin(-a) + dy * Math.cos(-a)]; };
function chest(g, t) {
  const a = lidAt(t), open = clamp(a / 1.6);
  cut(g, ell(CX, CY + 6, 240, 30), 'rgba(120,80,20,.28)', { dy: 0, blur: 0, edge: 0 });
  // 盖子
  g.save(); g.translate(CX - 175, CY - 190); g.rotate(-a);
  const lid = new Path2D(); lid.moveTo(0, 0); lid.bezierCurveTo(10, -150, 340, -150, 350, 0); lid.closePath();
  cut(g, lid, '#a3562c');
  for (const x of [60, 265]) { const b = new Path2D(); b.roundRect(x, -100, 26, 100, 6); g.save(); g.clip(lid); cut(g, b, '#ffc83a', { dy: 4, blur: 4 }); g.restore(); }
  g.restore();
  if (open > 0.02) {
    cut(g, ell(CX, CY - 190, 165, 34), '#4a2412', { dy: 0, blur: 0, edge: 0 });
    const glow = g.createRadialGradient(CX, CY - 200, 10, CX, CY - 260, 430);
    glow.addColorStop(0, `rgba(255,236,140,${0.95 * open})`); glow.addColorStop(0.35, `rgba(255,214,90,${0.38 * open})`); glow.addColorStop(1, 'rgba(255,214,90,0)');
    g.fillStyle = glow; g.fillRect(CX - 460, CY - 700, 920, 700);
    g.save(); g.globalAlpha = 0.34 * open; const ray = g.createRadialGradient(CX, CY - 200, 60, CX, CY - 200, 620); ray.addColorStop(0, '#fff3b0'); ray.addColorStop(1, 'rgba(255,243,176,0)'); g.fillStyle = ray; g.filter = 'blur(7px)';
    for (let i = 0; i < 7; i++) { const q = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(t * 1.3 + i) * 0.04; g.beginPath(); g.moveTo(CX - 40, CY - 200); g.lineTo(CX + 40, CY - 200); g.lineTo(CX + Math.cos(q + 0.07) * 620, CY - 200 + Math.sin(q + 0.07) * 620); g.lineTo(CX + Math.cos(q - 0.07) * 620, CY - 200 + Math.sin(q - 0.07) * 620); g.fill(); }
    g.restore();
    for (let i = 0; i < 16; i++) cut(g, ell(CX - 140 + i * 19 + 8 * hash(41, i), CY - 196 - 34 * Math.sin((i + 0.5) / 16 * Math.PI) * open - 8 * hash(42, i), 26, 15, hash(43, i) - 0.5), i % 3 ? '#ffcf3f' : '#ffe27a', { dy: 4, blur: 4 });
    const py = CY - 220 - 150 * spring(t - 4.7, 1.2, 0.6);
    if (t > 4.7) { cut(g, ell(CX + 10, py, 52, 52), '#fbf4ff'); cut(g, ell(CX - 8, py - 18, 16, 12, -0.6), '#ffffff', { dy: 0, blur: 0, edge: 0 }); cut(g, ell(CX + 26, py + 20, 14, 9, -0.6), '#d9c6f4', { dy: 0, blur: 0, edge: 0 }); }
  }
  const body = new Path2D(); body.roundRect(CX - 175, CY - 190, 350, 190, [8, 8, 30, 30]); cut(g, body, '#b9652f');
  for (const x of [CX - 115, CX + 90]) { const b = new Path2D(); b.roundRect(x, CY - 190, 26, 190, 4); cut(g, b, '#ffc83a', { dy: 6, blur: 6 }); }
  const rim = new Path2D(); rim.roundRect(CX - 184, CY - 198, 368, 30, 10); cut(g, rim, '#ffc83a', { dy: 8, blur: 8 });
  const lock = new Path2D(); lock.roundRect(CX - 30, CY - 170, 60, 66, 14); cut(g, lock, '#ffd964', { dy: 6, blur: 6 });
  g.fillStyle = '#5a3210'; g.beginPath(); g.arc(CX, CY - 142, 9, 0, 7); g.fill(); g.fillRect(CX - 4, CY - 142, 8, 22);
  // 涌出来的金币
  for (let i = 0; i < 22; i++) {
    const s = t - 4.55 - hash(44, i) * 0.55; if (s <= 0) continue;
    const vx = (hash(45, i) - 0.5) * 520, vy = -620 - 340 * hash(46, i);
    let x = CX + vx * s, y = CY - 210 + vy * s + 800 * s * s;            // 水里落得慢
    const floor = CY - 6 + 44 * hash(47, i); if (y > floor && vy * s + 800 * s * s > 0) { y = floor; x = CX + vx * 1.05; }
    const spin = Math.abs(Math.cos(s * 7 + i));
    cut(g, ell(x, y, 24, y === floor ? 11 : 8 + 16 * spin), '#ffd03c', { dy: 5, blur: 5 });
  }
}

// ── 潜水艇 ──
const subPos = (t) => {
  const x = keys(t, [[0, -120], [1.25, 640, ease.arrive], [2.5, 780], [3.75, 690], [4.5, 690], [5.2, 640, ease.glide]]);
  const y = keys(t, [[0, 420], [1.25, 520], [2.5, 380], [3.75, 560], [4.5, 560], [5.3, 470, ease.glide]]);
  return [x, y + 12 * Math.sin(t * 2.6)];
};
const HAND = [215, 110];                                          // 机械臂根部（艇身坐标）
function claw(g, t, sx, sy) {
  const out = seg(t, 3.7, 4.4, ease.move) * (1 - seg(t, 5.0, 5.55, ease.move));
  if (out <= 0.001) return;
  const bx = sx + HAND[0], by = sy + HAND[1];
  const [lx, ly] = latch(lidAt(Math.min(t, 4.85))), tx = lx - END + 12, ty = ly + 8;    // 屏幕坐标（此时镜头已停）
  const x = lerp(bx + 20, tx, out), y = lerp(by + 20, ty, out);
  const mx = (bx + x) / 2 + 40, my = (by + y) / 2 + 130 * (1 - out * 0.5);
  g.save(); g.lineCap = 'round'; g.shadowColor = 'rgba(2,22,66,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 14;
  g.strokeStyle = '#8fa3b8'; g.lineWidth = 24; g.beginPath(); g.moveTo(bx, by); g.lineTo(mx, my); g.lineTo(x, y); g.stroke();
  g.shadowColor = 'transparent';
  for (const [px, py, r] of [[bx, by, 22], [mx, my, 20], [x, y, 16]]) { g.fillStyle = '#cfdbe8'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.fillStyle = '#58708c'; g.beginPath(); g.arc(px, py, r * 0.4, 0, 7); g.fill(); }
  const a = Math.atan2(y - my, x - mx), grip = 0.75 - 0.5 * seg(t, 4.3, 4.45);
  g.strokeStyle = '#cfdbe8'; g.lineWidth = 16;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + s * grip) * 46, y + Math.sin(a + s * grip) * 46, x + Math.cos(a + s * grip * 0.25) * 66, y + Math.sin(a + s * grip * 0.25) * 66); g.stroke(); }
  g.restore();
}
function sub(g, t, sx, sy) {
  const [, y1] = subPos(t + 0.06), tilt = clamp((y1 - sy) / 90, -0.16, 0.16);
  g.save(); g.translate(sx, sy); g.rotate(tilt);
  // 螺旋桨
  const spin = Math.sin(t * 26);
  cut(g, ell(-268, -34 * spin, 20, 30 + 26 * Math.abs(spin)), '#ff8a3c', { dy: 8, blur: 8 }); cut(g, ell(-268, 34 * spin, 20, 30 + 26 * Math.abs(spin)), '#e8701f', { dy: 8, blur: 8 });
  const shaft = new Path2D(); shaft.roundRect(-268, -16, 60, 32, 12); cut(g, shaft, '#c96a1c', { dy: 6, blur: 6 });
  cut(g, blob([[-150, -60], [-250, -130], [-236, -10]]), '#ef9f12'); cut(g, blob([[-150, 60], [-245, 130], [-225, 20]]), '#ef9f12');
  const peri = new Path2D(); peri.moveTo(-4, -170); peri.lineTo(-4, -238); peri.quadraticCurveTo(-4, -262, 24, -262); peri.lineTo(58, -262);
  g.save(); g.strokeStyle = '#e8950c'; g.lineWidth = 26; g.lineCap = 'round'; g.shadowColor = 'rgba(2,22,66,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 14; g.stroke(peri); g.restore();
  cut(g, ell(64, -262, 13, 20), '#bfe9ff', { dy: 4, blur: 4 });
  const tower = new Path2D(); tower.roundRect(-80, -185, 170, 110, [52, 52, 8, 8]); cut(g, tower, '#ffb91a');
  cut(g, ell(0, 0, 245, 138), '#ffd024', { dy: 30, blur: 34, edge: 0.55 });
  g.save(); g.clip(ell(0, 0, 245, 138)); cut(g, blob([[-260, 62], [-80, 82], [120, 80], [262, 50], [262, 170], [-260, 170]]), '#f2a413', { dy: -4, blur: 8 }); g.restore();
  const stripe = new Path2D(); stripe.roundRect(-205, 66, 410, 22, 11); cut(g, stripe, '#ff5a3d', { dy: 5, blur: 5 });
  // 舷窗
  const wow = seg(t, 4.6, 4.8);
  for (const [px, r] of [[-130, 40], [8, 66], [148, 50]]) {
    cut(g, ell(px, -14, r + 14, r + 14), '#ff9d1e', { dy: 8, blur: 8 });
    const gl = g.createLinearGradient(px - r, -14 - r, px + r, -14 + r); gl.addColorStop(0, '#d9f6ff'); gl.addColorStop(1, '#4fb3e8');
    cut(g, ell(px, -14, r, r), gl, { dy: 0, blur: 0, edge: 0 });
    if (r > 60) {                                                   // 艇长
      g.save(); g.clip(ell(px, -14, r, r));
      cut(g, ell(px + 4, 12, 40, 42), '#ffd2b0', { dy: 5, blur: 5 });
      cut(g, blob([[px - 42, -8], [px - 30, -48], [px + 10, -58], [px + 44, -40], [px + 48, -12], [px + 4, -24]]), '#2b4fa8', { dy: 5, blur: 5 });
      g.fillStyle = '#fff'; for (const e of [-10, 22]) { g.beginPath(); g.arc(px + e, 6, 9 + 3 * wow, 0, 7); g.fill(); }
      g.fillStyle = '#1b2a44'; for (const e of [-10, 22]) { g.beginPath(); g.arc(px + e + 3, 7, 5, 0, 7); g.fill(); }
      g.strokeStyle = '#b4502e'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); if (wow > 0.5) { g.fillStyle = '#b4502e'; g.ellipse(px + 8, 32, 9, 11, 0, 0, 7); g.fill(); } else { g.arc(px + 8, 24, 13, 0.3, 2.6); g.stroke(); }
      g.restore();
    }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = r * 0.13; g.lineCap = 'round'; g.beginPath(); g.arc(px, -14, r * 0.74, 3.5, 4.5); g.stroke();
  }
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(150,90,0,.45)'; g.beginPath(); g.arc(-180 + i * 45, -96 + Math.pow((i - 4) / 4, 2) * 34, 6, 0, 7); g.fill(); }
  cut(g, ell(238, 6, 20, 30), '#fff6c8', { dy: 4, blur: 4 });
  g.restore();
}
function bubble(g, x, y, r, a) {
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(220,250,255,.28)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(2.5, r * 0.14);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.55, 3.5, 4.6); g.stroke(); g.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 3.85, what: '潜艇进场，镜头跟着横移', view: '侧面', hero: '黄色潜水艇', cam: '横移', why: '各层速度不同带出纵深' },
    { id: 'B', from: 3.85, to: DUR, what: '机械爪掀开宝箱，金币涌出', view: '侧面', hero: '宝箱', cam: '停', why: '到达后的结果', carry: '同一艘潜艇' },
  ],
  events: [{ t: 0.3, what: '进场' }, { t: 4.45, what: '掀盖' }, { t: 4.7, what: '珍珠升起' }],
  shutter: (t) => (t < 3.85 || (t > 4.4 && t < 5.6) ? 5 : 1),
  async load() {},
  draw(ctx, t) {
    const cam = camAt(t);
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#b7f6ea'); bg.addColorStop(0.28, '#5fd6e2'); bg.addColorStop(0.66, '#2596d4'); bg.addColorStop(1, '#14539f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.fillStyle = '#eafff8';
    for (let i = 0; i < 9; i++) {
      const x = ((i * 290 + 80 - cam * 0.05 + 2600) % 2600) - 340, w = 50 + 80 * hash(61, i), s = 26 * Math.sin(t * 0.9 + i);
      ctx.globalAlpha = 0.10 + 0.07 * hash(62, i); ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x + w, -20); ctx.lineTo(x + w * 2.4 - 300 + s, H); ctx.lineTo(x - 300 + s, H); ctx.fill();
    }
    ctx.restore();
    // 水面
    for (const [yy, col, sp, f] of [[58, 'rgba(255,255,255,.55)', 1.6, 0.06], [30, '#f4fffc', -1.1, 0.1]]) {
      const pts = [[-60, -60]]; for (let x = -60; x <= W + 140; x += 100) pts.push([x, yy + 20 * Math.sin((x + cam * f) / 87 + t * sp) + 12 * Math.sin((x + cam * f) / 41 - t * sp)]);
      pts.push([W + 160, -60]); cut(ctx, smooth(pts, true), col, { dy: 8, blur: 12, edge: 0 });
    }
    paint(ctx, 0, cam);
    for (let i = 0; i < 26; i++) { const x = ((hash(63, i) * 2600 - cam * 0.16 - t * 40) % 2600 + 2600) % 2600 - 200; fish(ctx, x, 250 + 260 * hash(64, i) + 10 * Math.sin(t * 3 + i), 0.5, '#1f7fbe', -1, 7 * Math.sin(t * 14 + i)); }
    paint(ctx, 1, cam);
    paint(ctx, 2, cam);
    for (let i = 0; i < 7; i++) { const x = 1700 - cam * 0.7 + i * 210 + 60 * Math.sin(i * 3) + t * 30, y = 300 + 190 * hash(65, i) + 16 * Math.sin(t * 2.4 + i); fish(ctx, x, y, 1.05, ['#ff8f3d', '#ffd23f', '#ff6f91'][i % 3], i % 2 ? -1 : 1, 9 * Math.sin(t * 11 + i)); }
    paint(ctx, 3, cam);
    ctx.save(); ctx.translate(-cam, 0); chest(ctx, t); ctx.restore();
    // 开箱时被惊起的鱼
    if (t > 4.5) for (let i = 0; i < 9; i++) { const s = seg(t, 4.5 + 0.04 * i, 6.3, ease.arrive), q = -2.9 + i * 0.34, x = CX - END + Math.cos(q) * 720 * s, y = CY - 260 + Math.sin(q) * 520 * s + 12 * Math.sin(t * 5 + i); fish(ctx, x, y, 0.95, i % 2 ? '#ffd23f' : '#ff6f91', Math.cos(q) > 0 ? 1 : -1, 9 * Math.sin(t * 16 + i)); }
    const [sx, sy] = subPos(t);
    // 气泡尾迹
    for (let i = 0; i < 26; i++) {
      const born = i * 0.2 - 0.3, s = t - born; if (s <= 0 || s > 2) continue;
      const [bx, by] = subPos(Math.max(0, born));
      const x = bx - 290 - (cam - camAt(Math.max(0, born))) * 0.9 - 30 * s + 14 * Math.sin(s * 6 + i), y = by - 150 * s - 40 * s * s;
      bubble(ctx, x, y, 9 + 16 * hash(66, i) + 6 * s, clamp((2 - s) / 0.6));
    }
    sub(ctx, t, sx, sy);
    claw(ctx, t, sx, sy);
    paint(ctx, 4, cam);
    paint(ctx, 5, cam);
    // 纸纹
    const grain = layer('grain088', 512, 512, (g) => { const im = g.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = 128 + (hash(71, i) - 0.5) * 90 + (hash(72, i >> 3) - 0.5) * 40; im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0); });
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.28; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  },
};
