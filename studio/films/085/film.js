// 085 光学变焦：机位钉死，焦距从 24 毫米拉到 120 毫米，整座白色海边小镇按同一倍率放大，看清屋顶上甩面饼的厨师。
import { seg, ease, keys, rng, hash, clamp, lerp, text, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6, TAU = Math.PI * 2;

// ── 画笔：水粉色块，边缘略带手切的不齐 ─────────────────
const P = (ctx, pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
const R = (ctx, x, y, w, h, fill, r = 0) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); };
const C = (ctx, x, y, rx, fill, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };
const L = (ctx, pts, color, width) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const grad = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; };

const LIT = ['#fdf8ec', '#fbf1df', '#f6f4ee', '#fff6e2'], SHADE = '#9fb4e0', CAST = 'rgba(56,84,170,0.30)', BLUE = '#1c56b4';

// 一栋白房子：正面受光，左侧面背光（太阳在右上方），平顶女儿墙
function house(ctx, x, y, w, h, seed, o = {}) {
  const r = rng(seed), d = w * 0.22, top = y - h;
  P(ctx, [[x - d, top + d * 0.45], [x, top], [x, y], [x - d, y]], SHADE);
  R(ctx, x, top, w, h, grad(ctx, x, top, x, y, [[0, LIT[seed % 4]], [1, '#ece3d2']]));
  R(ctx, x - 2, top - 5, w + 4, 8, '#ffffff', 3);
  P(ctx, [[x, top + 3], [x + w, top + 3], [x + w, top + 9], [x, top + 12]], 'rgba(90,120,190,0.25)');
  if (o.dome) {
    const cx = x + w * 0.5, rr = w * 0.34;
    R(ctx, cx - rr * 1.05, top - 14, rr * 2.1, 12, '#f4f0e6', 2);
    ctx.beginPath(); ctx.arc(cx, top - 13, rr, Math.PI, TAU); ctx.fillStyle = grad(ctx, cx + rr, top - 13 - rr, cx - rr, top - 13, [[0, '#5aa0ee'], [0.45, BLUE], [1, '#123a80']]); ctx.fill();
    C(ctx, cx, top - 14 - rr, 3.5, '#f2c53d');
  }
  const cols = Math.max(1, Math.floor(w / 42)), rows = Math.max(1, Math.floor(h / 55));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (r() < 0.28) { continue; }
    const ww = Math.min(17, w * 0.2), wh = ww * 1.45, wx = x + ((i + 0.5) * w) / cols - ww / 2, wy = top + 18 + j * 52;
    if (wy + wh > y - 6) continue;
    const door = j === rows - 1 && r() < 0.35;
    const dh = door ? Math.min(y - wy, wh * 1.8) : wh;
    R(ctx, wx - 3, wy - 3, ww + 6, dh + 3, '#dcd3c2', [ww / 2 + 3, ww / 2 + 3, 2, 2]);
    R(ctx, wx, wy, ww, dh, door ? BLUE : '#24406e', [ww / 2, ww / 2, 1, 1]);
    if (!door && r() < 0.6) { R(ctx, wx - ww * 0.55, wy + 2, ww * 0.45, wh - 3, '#2a72c8', 2); R(ctx, wx + ww * 1.1, wy + 2, ww * 0.45, wh - 3, '#2a72c8', 2); }
    R(ctx, wx - 4, wy + dh, ww + 8, 4, '#fff');
    P(ctx, [[wx - 4, wy + dh + 4], [wx + ww + 4, wy + dh + 4], [wx + ww - 2, wy + dh + 11], [wx - 9, wy + dh + 11]], CAST);
  }
}

function bush(ctx, x, y, s, seed, pink = true) {
  const r = rng(seed);
  for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s; C(ctx, x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.75, s * (0.14 + 0.1 * r()), i < 16 ? '#2f6e46' : i < 30 ? (pink ? '#c22672' : '#3f8a52') : pink ? '#ee5c9d' : '#5aa85e'); }
  for (let i = 0; i < 12; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s * 0.8; C(ctx, x + Math.cos(a) * d * 1.2 + s * 0.2, y + Math.sin(a) * d * 0.6 - s * 0.2, s * 0.07, pink ? '#ff9fc6' : '#a5d46a'); }
}
function pot(ctx, x, y, s, seed) {
  P(ctx, [[x - s, y - s * 1.3], [x + s, y - s * 1.3], [x + s * 0.7, y], [x - s * 0.7, y]], '#c4613a');
  R(ctx, x - s * 1.1, y - s * 1.45, s * 2.2, s * 0.3, '#e07d4c', 2);
  bush(ctx, x, y - s * 2, s * 1.1, seed, false);
}
function boat(ctx, x, y, s) {
  P(ctx, [[x - s, y], [x + s, y], [x + s * 0.65, y + s * 0.35], [x - s * 0.65, y + s * 0.35]], '#f7f2e8');
  R(ctx, x - s * 0.75, y + s * 0.12, s * 1.5, s * 0.09, '#d23c2f');
  P(ctx, [[x, y - s * 1.9], [x + s * 0.85, y - s * 0.18], [x, y - s * 0.18]], '#fffaf0');
  P(ctx, [[x - 3, y - s * 1.6], [x - s * 0.7, y - s * 0.18], [x - 3, y - s * 0.18]], '#f2c53d');
  L(ctx, [[x, y - s * 2], [x, y]], '#6b4a30', 2);
  for (let i = 0; i < 3; i++) R(ctx, x - s * (1.1 - i * 0.3), y + s * (0.48 + i * 0.14), s * (1.6 - i * 0.6), 2.5, 'rgba(235,248,255,0.55)', 1);
}
function cloud(ctx, x, y, s) {
  for (const [dx, dy, r] of [[-1.6, 0.2, 0.7], [-0.7, -0.25, 1], [0.35, -0.45, 1.2], [1.35, 0, 0.85], [2.1, 0.3, 0.55]]) C(ctx, x + dx * s, y + dy * s, r * s, '#f6fbff');
  R(ctx, x - 2.3 * s, y + 0.15 * s, 4.9 * s, 0.7 * s, '#f6fbff', 0.35 * s);
  R(ctx, x - 1.9 * s, y + 0.6 * s, 4.1 * s, 0.22 * s, '#cfe4f8', 0.1 * s);
}

// ── 小镇（不动的部分） ──────────────────────────────
const HZ = 318;
function sea(ctx, t) {
  R(ctx, 0, 0, W, HZ, grad(ctx, 0, 0, 0, HZ, [[0, '#2870d4'], [0.75, '#8cc6f0'], [1, '#d5eef8']]));
  const sun = ctx.createRadialGradient(1800, -40, 10, 1800, -40, 420); sun.addColorStop(0, 'rgba(255,250,215,1)'); sun.addColorStop(0.18, 'rgba(255,244,190,0.75)'); sun.addColorStop(1, 'rgba(255,240,190,0)'); R(ctx, 1300, 0, 620, HZ, sun);
  cloud(ctx, 560 + t * 4, 108, 34); cloud(ctx, 1290 + t * 6, 168, 24); cloud(ctx, 990 + t * 3, 62, 16);
  P(ctx, [[1380, HZ], [1470, HZ - 34], [1545, HZ - 24], [1640, HZ - 62], [1760, HZ - 20], [1920, HZ - 44], [1920, HZ]], '#5a86b8');
  R(ctx, 0, HZ, W, H - HZ, grad(ctx, 0, HZ, 0, 640, [[0, '#3f95d8'], [0.25, '#1c66bc'], [1, '#0f3f92']]));
  const r = rng(7);
  for (let i = 0; i < 260; i++) {
    const y = HZ + 4 + r() ** 1.3 * 280, x = r() * W, len = 5 + r() * 22 * ((y - HZ) / 280 + 0.4), ph = r() * TAU;
    const a = 0.25 + 0.6 * Math.max(0, Math.sin(t * 3 + ph));
    R(ctx, x + Math.sin(t + ph) * 4, y, len, 2.2 + (y - HZ) / 140, `rgba(${i % 3 ? '150,208,255' : '238,250,255'},${a})`, 1.5);
  }
  boat(ctx, 700 + t * 7, 372, 26); boat(ctx, 1330 - t * 5, 414, 34); boat(ctx, 1010 + t * 3, 344, 14);
}

function town(ctx) {
  // 左边的山：房子一层层码上去，顶上一座蓝顶钟楼
  P(ctx, [[0, 210], [120, 196], [240, 232], [360, 300], [470, 372], [560, 452], [640, 560], [0, 620]], '#b98a5a');
  P(ctx, [[0, 250], [150, 262], [300, 345], [430, 430], [520, 520], [0, 600]], '#9c7a50');
  house(ctx, 150, 262, 56, 108, 21);
  R(ctx, 160, 118, 36, 40, '#f8f3e6'); R(ctx, 170, 126, 16, 24, '#24406e', [8, 8, 0, 0]); C(ctx, 178, 148, 5, '#d9a63a');
  ctx.beginPath(); ctx.arc(178, 119, 24, Math.PI, TAU); ctx.fillStyle = BLUE; ctx.fill(); L(ctx, [[178, 95], [178, 78]], '#f2c53d', 3); L(ctx, [[171, 84], [185, 84]], '#f2c53d', 3);
  const hill = [[20, 292, 74, 70], [105, 300, 60, 52], [215, 315, 82, 66], [40, 362, 66, 74], [128, 372, 90, 60], [250, 385, 62, 78], [330, 392, 70, 52], [8, 436, 96, 62], [132, 450, 72, 80], [222, 455, 96, 60], [345, 462, 78, 72], [440, 470, 58, 54], [60, 520, 78, 68], [165, 528, 104, 66], [300, 535, 66, 70], [390, 540, 92, 62], [505, 545, 60, 66]];
  hill.forEach(([x, y, w, h], i) => { house(ctx, x, y, w, h, 40 + i, { dome: i === 4 || i === 12 }); if (i % 4 === 1) bush(ctx, x + w + 4, y - 8, 15, 90 + i, i % 8 === 1); });
  // 岸边一排
  const r = rng(3);
  for (let x = 470, i = 0; x < 1980; i++) { const w = 46 + r() * 50, h = 40 + r() * 56; house(ctx, x, 556 + r() * 16, w, h, 120 + i, { dome: i % 7 === 3 }); x += w + 8 + r() * 22; if (i % 5 === 2) bush(ctx, x - 6, 556, 16, 130 + i, false); }
  R(ctx, 0, 566, W, H - 566, '#e3d6bf');
  for (let x = 20, i = 0; x < 2000; i++) { const w = 62 + r() * 56, h = 52 + r() * 46; if (x + w < 800 || x > 1110) house(ctx, x, 648 + r() * 14, w, h, 200 + i, { dome: i % 6 === 1 }); x += w + 12 + r() * 26; }
  // 厨师身后：一面带蓝窗的墙、一座小蓝顶
  house(ctx, 792, 586, 66, 62, 311, { dome: true });
  house(ctx, 868, 590, 56, 44, 317);
  house(ctx, 1096, 584, 74, 72, 318);
  bush(ctx, 1090, 560, 17, 77, true);
}

// 屋顶露台：厨师脚下 y = 610
function terrace(ctx, t) {
  R(ctx, 735, 596, 450, 24, '#d98a5c');
  for (let i = 0; i < 15; i++) R(ctx, 737 + i * 30, 597, 27, 11, i % 2 ? '#e39a68' : '#cd7a4d', 1);
  // 面包窑
  ctx.beginPath(); ctx.arc(1083, 590, 42, Math.PI, TAU); ctx.fillStyle = grad(ctx, 1120, 550, 1045, 590, [[0, '#fffaf0'], [1, '#b9c6e4']]); ctx.fill();
  R(ctx, 1038, 588, 90, 20, '#eee6d6', 2);
  R(ctx, 1076, 530, 14, 24, '#c4613a', 2); R(ctx, 1073, 527, 20, 5, '#e07d4c', 1);
  for (let k = 0; k < 4; k++) { const u = (t * 0.55 + k / 4) % 1; C(ctx, 1083 + u * 26 + Math.sin(u * 9) * 3, 524 - u * 52, 3 + u * 9, `rgba(245,248,255,${0.7 * (1 - u)})`); }
  ctx.beginPath(); ctx.arc(1078, 590, 17, Math.PI, TAU); ctx.lineTo(1095, 601); ctx.lineTo(1061, 601); ctx.fillStyle = '#c4613a'; ctx.fill();
  ctx.beginPath(); ctx.arc(1078, 591, 13, Math.PI, TAU); ctx.lineTo(1091, 601); ctx.lineTo(1065, 601); ctx.fillStyle = '#3a1c14'; ctx.fill();
  for (let i = 0; i < 7; i++) { const fx = 1067 + i * 3.6, fh = 6 + 6 * Math.abs(Math.sin(t * 11 + i * 2.1)); P(ctx, [[fx - 2.4, 600], [fx, 600 - fh], [fx + 2.4, 600]], i % 2 ? '#ffb12e' : '#ff7a1c'); }
  // 小桌：番茄、罗勒、面粉
  R(ctx, 832, 572, 72, 6, '#8a5a36', 2); R(ctx, 838, 578, 4, 28, '#6b4429'); R(ctx, 893, 578, 4, 28, '#6b4429');
  C(ctx, 846, 566, 6.5, '#d8372a'); C(ctx, 857, 567, 5.5, '#ea5236'); C(ctx, 851, 560, 5, '#c92c22'); C(ctx, 847, 564, 1.6, '#ff9a80'); C(ctx, 858, 565, 1.3, '#ff9a80');
  for (const [x, y] of [[870, 569], [875, 566], [879, 570], [873, 571]]) C(ctx, x, y, 4, '#3f8a3e', 2.6, -0.5);
  R(ctx, 884, 558, 13, 14, '#e9dcc0', 3); R(ctx, 884, 558, 13, 4, '#c9b58e', 2);
  C(ctx, 866, 573, 14, 'rgba(255,252,240,0.9)', 2);
  pot(ctx, 1140, 608, 11, 55);
  pot(ctx, 786, 608, 9, 66);
}

function front(ctx) {
  // 露台外沿和下面的墙
  R(ctx, 735, 612, 450, 6, '#fff'); R(ctx, 742, 618, 436, 160, grad(ctx, 0, 618, 0, 778, [[0, '#fbf3e2'], [1, '#e9dfcc']]));
  P(ctx, [[716, 626], [742, 618], [742, 778], [716, 778]], SHADE);
  P(ctx, [[742, 618], [1178, 618], [1178, 627], [742, 632]], CAST);
  for (const x of [790, 1100]) { R(ctx, x, 652, 34, 52, '#24406e', [17, 17, 2, 2]); R(ctx, x - 19, 656, 17, 47, '#2a72c8', 2); R(ctx, x + 36, 656, 17, 47, '#2a72c8', 2); R(ctx, x - 5, 704, 44, 6, '#fff'); P(ctx, [[x - 5, 710], [x + 39, 710], [x + 30, 722], [x - 12, 722]], CAST); }
  bush(ctx, 958, 700, 40, 91, true); bush(ctx, 985, 742, 26, 92, true);
  const r = rng(5);
  for (let x = -40, i = 0; x < 1980; i++) { const w = 110 + r() * 80, h = 90 + r() * 70; if (x + w < 730 || x > 1190) house(ctx, x, 790 + r() * 20, w, h, 400 + i, { dome: i % 5 === 2 }); x += w + 16 + r() * 34; if (i % 3 === 1) bush(ctx, x - 14, 790, 30, 420 + i, i % 2 === 1); }
  R(ctx, 0, 806, W, H - 806, '#d9c9ac');
  for (let x = -60, i = 0; x < 2000; i++) { const w = 180 + r() * 120, h = 150 + r() * 80; house(ctx, x, 1030 + r() * 30, w, h, 500 + i, { dome: i % 4 === 1 }); x += w + 20 + r() * 40; bush(ctx, x - 18, 1010, 44, 520 + i, i % 2 === 0); }
  for (let x = -40, i = 0; x < 2000; i++) { const w = 240 + r() * 140; house(ctx, x, 1230, w, 190 + r() * 40, 600 + i); x += w + 30; }
}

// ── 厨师（高 700 的坐标里画，脚底在原点） ─────────────
const T1 = [0.35, 1.0], T2 = [1.45, 2.25], THROW = 3.0, LAND = 4.3;
function pose(t) {
  // 手的位置（右手，左手镜像）、身体下蹲、抬头
  const hand = keys(t, [[0, [112, -470]], [0.2, [108, -420]], [0.35, [128, -545]], [0.7, [134, -560]], [1.0, [112, -485]], [1.2, [106, -410]], [1.45, [134, -575]], [1.9, [142, -585]], [2.25, [112, -490]], [2.55, [104, -400]], [2.9, [96, -330]], [3.02, [138, -610], ease.arrive], [3.5, [150, -590]], [3.9, [128, -370]], [4.3, [130, -340]], [4.45, [150, -420], ease.arrive], [4.9, [140, -360]]]);
  const crouch = keys(t, [[0, 0], [0.2, 14], [0.35, -6], [0.7, 0], [1.0, 16], [1.2, 30], [1.45, -8], [1.9, 0], [2.25, 18], [2.6, 45], [2.9, 70], [3.05, -26, ease.arrive], [3.5, -6], [4.3, 0], [4.42, 62, ease.arrive], [4.75, 8]]);
  const look = keys(t, [[0, 0], [0.3, 0.3], [0.65, 0.8], [1.0, 0.1], [1.45, 0.4], [1.85, 1], [2.25, 0.1], [2.9, -0.2], [3.3, 1], [4.2, 1], [4.3, 0]]);
  const thumb = seg(t, 5.05, 5.3, ease.arrive);
  // 最后笑得一颠一颠
  const laugh = seg(t, 5.25, 5.4) * Math.abs(Math.sin((t - 5.25) * 12));
  return { hand, crouch: crouch + laugh * 22, look, thumb, laugh };
}
function dough(t) {
  const P0 = pose(t), hy = P0.hand[1] - 45;
  const arc = (a, b, h) => { const u = (t - a) / (b - a); return [Math.sin(u * Math.PI) * 30, lerp(pose(a).hand[1] - 45, pose(b).hand[1] - 45, u) - h * 4 * u * (1 - u), u]; };
  if (t > T1[0] && t < T1[1]) { const [x, y, u] = arc(...T1, 190); return { x, y, rx: 150 + 25 * u, spin: u * 9, fly: 1 }; }
  if (t > T2[0] && t < T2[1]) { const [x, y, u] = arc(...T2, 270); return { x, y, rx: 175 + 35 * u, spin: 9 + u * 14, fly: 1 }; }
  if (t >= THROW && t < LAND) {
    const u = (t - THROW) / (LAND - THROW), up = 1 - (2 * u - 1) ** 2;
    return { x: Math.sin(u * 7) * 40 * up, y: lerp(-655, -560, u) - 1350 * up, rx: 210 + 50 * u, spin: 23 + u * 22, fly: 1 };
  }
  if (t >= LAND) return null;
  const rx = t < T1[0] ? 150 : t < T2[0] ? 175 : 210;
  return { x: 0, y: hy + 18, rx, spin: t < T1[0] ? 0 : t < T2[0] ? 9 : 23, fly: 0 };
}

function drawDough(ctx, d) {
  const ry = d.rx * (d.fly ? 0.26 + 0.07 * Math.sin(d.spin * 1.7) : 0.17), tilt = d.fly ? 0.10 * Math.sin(d.spin * 0.9) : 0;
  ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(tilt);
  const wob = (k, s) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU, f = 1 + 0.05 * Math.sin(a * 3 + d.spin) + 0.03 * Math.sin(a * 5 - d.spin * 1.3); return [Math.cos(a) * d.rx * f * s, Math.sin(a) * ry * f * s + k]; });
  P(ctx, wob(12, 1), '#d69a4e'); P(ctx, wob(0, 1), '#f3cd85'); P(ctx, wob(-3, 0.8), '#fce3a8'); P(ctx, wob(-5, 0.52), '#fff0c4');
  for (let i = 0; i < 9; i++) { const a = d.spin + i * 2.4, k = 0.25 + 0.5 * hash(i, 4); C(ctx, Math.cos(a) * d.rx * k, Math.sin(a) * ry * k - 4, 8, '#fffaea', 3.5); }
  if (d.fly) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0, 0, d.rx * 1.16, ry * 1.5 + 8, 0, s * 0.35 + (d.spin % TAU), s * 0.35 + (d.spin % TAU) + 1.1); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}

function arm(ctx, sx, sy, hx, hy, side) {
  const dx = hx - sx, dy = hy - sy, d = Math.min(Math.hypot(dx, dy), 219), a = 115, b = 105, k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k));
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const ex = sx + ux * k + -uy * h * side * (dy < 0 ? 1 : -1), ey = sy + uy * k + ux * h * side * (dy < 0 ? 1 : -1);
  const wx = sx + ux * d, wy = sy + uy * d;
  L(ctx, [[sx, sy], [ex, ey]], side < 0 ? '#cfd9ee' : '#fdfaf2', 62);
  L(ctx, [[ex, ey], [wx, wy]], '#eeaa7c', 42);
  L(ctx, [[ex - (ex - sx) * 0.08, ey - (ey - sy) * 0.08], [ex + (wx - ex) * 0.12, ey + (wy - ey) * 0.12]], '#fdfaf2', 58);
  return [wx, wy];
}
function handShape(ctx, x, y, s, thumb) {
  C(ctx, x, y, 29, '#f4b78a', 27);
  if (thumb > 0) { L(ctx, [[x - s * 8, y - 8], [x - s * 8, y - 8 - 46 * thumb]], '#f4b78a', 22); for (let i = 0; i < 3; i++) L(ctx, [[x - s * 20, y - 6 + i * 13], [x + s * 14, y - 6 + i * 13]], '#d9936a', 3); }
  else for (let i = 0; i < 3; i++) C(ctx, x - 18 + i * 18, y - 22, 9.5, '#f4b78a');
}

function chef(ctx, t) {
  const p = pose(t), c = p.crouch, d = dough(t);
  const draped = t >= LAND, k = draped ? seg(t, LAND, LAND + 0.22, ease.arrive) : 0;
  // 影子落向左下
  C(ctx, -55, 4, 170, CAST, 24);
  for (const s of [-1, 1]) {
    L(ctx, [[s * 46, -190 + c], [s * 66 + s * c * 0.35, -100 + c * 0.5], [s * 58, -26]], s < 0 ? '#22355e' : '#2e467a', 66);
    C(ctx, s * 68, -18, 52, '#4a2a1c', 25); C(ctx, s * 78, -26, 22, '#6d4330', 9);
  }
  ctx.save(); ctx.translate(0, c);
  // 上衣
  P(ctx, [[-108, -372], [-60, -402], [60, -402], [108, -372], [118, -170], [-118, -170]], '#fdfaf2');
  P(ctx, [[-108, -372], [-60, -402], [-38, -400], [-50, -170], [-118, -170]], '#cfd9ee');
  for (const y of [-362, -322]) { C(ctx, -30, y, 8, '#1c56b4'); C(ctx, 30, y, 8, '#1c56b4'); }
  // 红围裙
  P(ctx, [[-74, -300], [74, -300], [112, -100], [-112, -100]], '#d9362b');
  P(ctx, [[-74, -300], [-34, -300], [-52, -100], [-112, -100]], '#a92220');
  R(ctx, -96, -262, 192, 16, '#f0604a', 6);
  R(ctx, -42, -225, 84, 66, '#f0604a', [4, 4, 30, 30]); R(ctx, -42, -225, 84, 10, '#a92220', 3);
  L(ctx, [[-60, -298], [-46, -385]], '#d9362b', 16); L(ctx, [[60, -298], [46, -385]], '#d9362b', 16);
  // 脖子和领巾
  R(ctx, -30, -430, 60, 46, '#e59a6e', 14);
  P(ctx, [[-58, -402], [58, -402], [22, -372], [0, -338], [-14, -372]], '#e23a2e'); C(ctx, 0, -388, 15, '#b9261f');
  ctx.restore();

  const hy = -478 + c * 1.05 - p.look * 12;
  // 头
  ctx.save(); ctx.translate(0, hy); ctx.rotate(-0.05 * p.look + 0.05 * Math.sin(t * 2.3));
  C(ctx, -84, 4, 20, '#e8996f', 26); C(ctx, 84, 4, 20, '#f6b98c', 26);
  C(ctx, 0, 0, 86, '#f6b98c', 90);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 86, 90, 0, 0, TAU); ctx.clip(); C(ctx, -78, 10, 56, '#e59a6e', 110); ctx.restore();
  for (const s of [-1, 1]) { L(ctx, [[s * 80, -40], [s * 76, -2]], '#3a2318', 20); }
  C(ctx, -46, 22, 18, 'rgba(226,86,66,0.55)', 13); C(ctx, 46, 22, 18, 'rgba(226,86,66,0.55)', 13);
  const up = p.look * 15;
  for (const s of [-1, 1]) {
    C(ctx, s * 30, -14 - up * 0.5, 15, '#fff', 17); C(ctx, s * 30, -14 - up * 1.2, 8.5, '#2a170f'); C(ctx, s * 33, -17 - up * 1.2, 2.8, '#fff');
    L(ctx, [[s * 14, -40 - up], [s * 46, -46 - up * 1.3]], '#3a2318', 9);
  }
  const open = draped ? 0 : p.look > 0.8 && t > THROW ? 1 : 0;
  if (open) C(ctx, 0, 60, 15, '#6e241c', 20); else { ctx.beginPath(); ctx.arc(0, 40, 30, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#8c2f22'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); }
  C(ctx, 4, 12, 20, '#e8916a', 24); C(ctx, 10, 6, 7, '#ffd0ae', 9);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 32); ctx.bezierCurveTo(s * 22, 18, s * 52, 28, s * 58, 40); ctx.bezierCurveTo(s * 80, 46, s * 84, 22, s * 76, 18); ctx.bezierCurveTo(s * 72, 34, s * 58, 58, s * 30, 52); ctx.bezierCurveTo(s * 14, 50, s * 6, 46, 0, 40); ctx.fillStyle = '#3a2318'; ctx.fill(); }
  // 厨师帽
  const squash = draped ? 1 - 0.75 * k : 1;
  if (!draped) {
    for (const [x, y, r, col] of [[-62, -142, 50, '#dbe4f6'], [0, -166, 62, '#fdfbf6'], [62, -144, 50, '#fdfbf6'], [20, -128, 52, '#ffffff'], [-24, -126, 48, '#f1f3fa']]) C(ctx, x, y, r, col, r * squash);
    R(ctx, -76, -128, 152, 56, '#fdfbf6', 8); R(ctx, -76, -128, 44, 56, '#dbe4f6', [8, 0, 0, 8]);
    for (const x of [-34, 2, 38]) L(ctx, [[x, -122], [x + 2, -82]], '#d5ddf0', 5);
  }
  if (draped) {
    // 面饼盖在头上：从圆盘垂成一顶软帽，右眼从破洞里露出来
    const drop = k, sway = Math.sin((t - LAND) * 16) * Math.exp(-(t - LAND) * 4) * 14 + p.laugh * 16 - seg(t, 5.25, 5.4) * 8;
    const shape = [[-200 - 10 * (1 - drop), -40 + 96 * drop + sway], [-168, -60], [-120, -118], [-50, -158 + 30 * k], [30, -164 + 30 * k], [110, -122], [168, -56], [196, -30 + 92 * drop - sway], [158, 44 * drop], [130, 14 * drop], [104, -40 + 34 * drop], [62, -44 + 46 * drop], [16, -36 + 42 * drop], [-30, -46 + 56 * drop], [-82, -34 + 44 * drop], [-124, 4 + 34 * drop], [-152, 66 * drop + sway]];
    const blob = (dx, dy, color) => { ctx.beginPath(); ctx.moveTo((shape[0][0] + shape.at(-1)[0]) / 2 + dx, (shape[0][1] + shape.at(-1)[1]) / 2 + dy); shape.forEach((q, i) => { const n = shape[(i + 1) % shape.length]; ctx.quadraticCurveTo(q[0] + dx, q[1] + dy, (q[0] + n[0]) / 2 + dx, (q[1] + n[1]) / 2 + dy); }); ctx.fillStyle = color; ctx.fill(); };
    blob(-6, 12, '#d69a4e'); blob(0, 0, '#f3cd85');
    C(ctx, 20, -108, 92, '#fce3a8', 42); C(ctx, 46, -122, 44, '#fff0c4', 18);
    for (let i = 0; i < 10; i++) C(ctx, -120 + hash(i, 8) * 240, -120 + hash(i, 9) * 66, 7, '#fffaea', 4);
    const hole = seg(t, 4.85, 5.05, ease.arrive);
    if (hole > 0) { C(ctx, 31, -16, 31 * hole, '#d69a4e', 32 * hole); C(ctx, 31, -15, 26 * hole, '#b7773c', 27 * hole); if (hole > 0.5) { C(ctx, 31, -14, 19 * hole, '#f6b98c', 21 * hole); C(ctx, 31, -14, 14 * hole, '#fff', 16 * hole); C(ctx, 33, -14, 8, '#2a170f'); C(ctx, 36, -18, 2.8, '#fff'); } }
    C(ctx, 0, -168 + 30 * k, 30, '#fdfbf6', 16);
  }
  ctx.restore();

  if (d && d.y > hy - 60 && d.fly === 0) drawDough(ctx, d);
  // 胳膊和手
  const [hx, hand_y] = p.hand;
  const rightT = p.thumb > 0 ? [lerp(hx, 190, p.thumb), lerp(hand_y, -420, p.thumb) - p.laugh * 46] : p.hand;
  for (const s of [-1, 1]) {
    const tgt = s > 0 ? rightT : [hx, hand_y];
    const [wx, wy] = arm(ctx, s * 98, -360 + c, s * tgt[0], tgt[1] + c * 0.35, s);
    handShape(ctx, wx, wy, s, s > 0 ? p.thumb : 0);
  }
  if (d && !(d.y > hy - 60 && d.fly === 0)) drawDough(ctx, { ...d, y: d.y + (d.fly ? 0 : c * 0.35) });
  // 抬头等的时候，头顶先掉下来几点面粉
  for (let i = 0; i < 14; i++) { const u = (t - 3.45 - i * 0.06) / 0.55; if (u > 0 && u < 1) C(ctx, -170 + hash(i, 31) * 340, lerp(-980, -560, u * u) + c, 7 + hash(i, 32) * 7, '#fffcee'); }
  // 面粉：抛起和砸下的那一下
  for (const [at, x, y, n] of [[T1[0], 0, -540, 10], [T2[0], 0, -570, 14], [THROW, 0, -640, 30], [LAND, 0, -600, 40]]) {
    const u = t - at; if (u < 0 || u > 0.7) continue;
    for (let i = 0; i < n; i++) { const a = hash(i, at) * TAU, v = 140 + hash(i, at, 2) * 330; C(ctx, x + Math.cos(a) * v * u * 1.3, y + Math.sin(a) * v * u * 0.7 + 300 * u * u, (6 + hash(i, at, 3) * 11) * (1 - u / 0.7), `rgba(255,252,238,${0.95 * (1 - u / 0.7)})`); }
  }
}

// ── 合成 ──────────────────────────────────────────
const CX = 960, CY = 540;
// 放大以后要重新画线条，才不发虚：小倍率用缓存图，大倍率直接画
function scene(ctx, t, z) {
  sea(ctx, t);
  if (z < 1.9) ctx.drawImage(layer('town', W * 2, H * 2, (g) => { g.scale(2, 2); town(g); }), 0, 0, W, H); else town(ctx);
  terrace(ctx, t);
  ctx.save(); ctx.translate(CX, 610); ctx.scale(0.2, 0.2); chef(ctx, t); ctx.restore();
  if (z < 1.9) ctx.drawImage(layer('front', W * 2, H * 2, (g) => { g.scale(2, 2); front(g); }), 0, 0, W, H); else front(ctx);
}

// 焦距：24 毫米停半秒，按等比推到 120 毫米
const focal = (t) => 24 * 5 ** keys(t, [[0, 0], [0.55, 0], [2.75, 1, ease.glide]]);

function paper(ctx) {
  const tex = layer('grain', 960, 540, (g) => { const im = g.createImageData(960, 540), r = rng(99); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.16; ctx.drawImage(tex, 0, 0, W, H); ctx.restore();
}

// 左下角：整幅广角画面，白框是现在镜头里看到的那一块
function finder(ctx, t, f) {
  const z = f / 24, x = 48, y = 800, w = 416, h = 234;
  ctx.save(); ctx.shadowColor = 'rgba(10,30,80,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  R(ctx, x - 12, y - 12, w + 254, h + 24, 'rgba(16,30,62,0.90)', 16); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip(); ctx.translate(x, y); ctx.scale(w / W, h / H); scene(ctx, t, 1); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.rect(x + w / 2 - w / z / 2, y + h / 2 - h / z / 2, w / z, h / z); ctx.fillStyle = 'rgba(8,16,40,0.48)'; ctx.fill('evenodd'); ctx.restore();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.strokeRect(x + w / 2 - w / z / 2, y + h / 2 - h / z / 2, w / z, h / z);
  const tx = x + w + 26;
  text(ctx, `${Math.round(f)}`, tx, y + 82, { size: 76, weight: 800, fill: '#fff' });
  text(ctx, 'mm', tx + (f < 99.5 ? 96 : 142), y + 82, { size: 36, fill: '#ffd23f' });
  // 焦距尺
  R(ctx, tx, y + 118, 188, 8, 'rgba(255,255,255,0.28)', 4);
  const k = Math.log(z) / Math.log(5);
  R(ctx, tx, y + 118, 188 * k, 8, '#ffd23f', 4); C(ctx, tx + 188 * k, y + 122, 12, '#fff');
  text(ctx, '机位不动', tx, y + 190, { size: 40, fill: '#cfe0ff' });
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '光学变焦',
  shots: [{ id: 'A', from: 0, to: 6, what: '焦距从 24 拉到 120 毫米，看清屋顶厨师把面饼甩上天又盖在头上', view: '全场到中景', hero: '甩面饼的厨师', cam: '光学变焦', why: '机位不动，只放大' }],
  events: [{ t: 1.45, what: '第二次抛面' }, { t: THROW, what: '用力甩上天' }, { t: LAND, what: '面饼盖在头上' }, { t: 5.15, what: '竖大拇指' }],
  shutter: (t) => (t > 0.3 && t < 4.5 ? 5 : 2),
  draw(ctx, t) {
    const f = focal(t), z = f / 24;
    ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY); scene(ctx, t, z); ctx.restore();
    finder(ctx, t, f);
    paper(ctx);
  },
};
