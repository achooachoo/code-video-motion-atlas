// 067 赛璐璐与拖影帧：早晨的白瓷砖厨房，厨师抛煎饼。第一下老实接住；第二下蓄力过猛，两帧拖影，饼糊在天花板上，掉下来盖了一脸，最后滑进锅里。
import { seg, ease, keys, spring, clamp, lerp, hash, noise } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7;
const INK = '#2a1c22';
const TAU = Math.PI * 2;

// ── 赛璐璐画法：平涂 + 一层硬边阴影（光从右上窗户来）+ 墨线 ──
function cel(g, p, base, shade, { off = [20, -14], line = 7 } = {}) {
  if (shade) { g.save(); g.clip(p); g.fillStyle = shade; g.fill(p); g.translate(off[0], off[1]); g.fillStyle = base; g.fill(p); g.restore(); }
  else { g.fillStyle = base; g.fill(p); }
  if (line) { g.lineWidth = line; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); }
}
const P = (d) => new Path2D(d);
const ell = (x, y, rx, ry, rot = 0, a0 = 0, a1 = TAU) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, a0, a1); return p; };
const stroke = (g, d, w = 7, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(typeof d === 'string' ? P(d) : d); };
// 两节手臂：粗细渐变的袖子
function sleeve(g, a, b, c, w0, w1) {
  const pts = [a, b, c], side = [[], []];
  for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u, x = v * v * pts[0][0] + 2 * u * v * pts[1][0] + u * u * pts[2][0], y = v * v * pts[0][1] + 2 * u * v * pts[1][1] + u * u * pts[2][1], dx = v * (pts[1][0] - pts[0][0]) + u * (pts[2][0] - pts[1][0]), dy = v * (pts[1][1] - pts[0][1]) + u * (pts[2][1] - pts[1][1]), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, u) / 2; side[0].push([x - (dy / l) * w, y + (dx / l) * w]); side[1].push([x + (dy / l) * w, y - (dx / l) * w]); }
  const p = new Path2D(); p.moveTo(...side[0][0]); for (const q of side[0]) p.lineTo(...q); for (let i = side[1].length - 1; i >= 0; i--) p.lineTo(...side[1][i]); p.closePath();
  p.moveTo(a[0] + w0 / 2, a[1]); p.arc(a[0], a[1], w0 / 2, 0, TAU, true);
  g.lineWidth = 14; g.strokeStyle = INK; g.stroke(p); cel(g, p, '#fdfbf6', '#c9d2e4', { line: 0 });
}
function hand(g, x, y, ang, thumb = false) {
  g.save(); g.translate(x, y); g.rotate(ang);
  if (thumb) { cel(g, P('M-18 -30 C -22 -88 14 -96 18 -70 L 14 -26 Z'), '#f4bd93', '#d98f6c', { off: [8, -4] }); }
  cel(g, ell(0, 0, 44, 38), '#f4bd93', '#d98f6c', { off: [10, -8] });
  for (let k = -1; k <= 1; k++) stroke(g, `M${8} ${k * 17 - 6} Q 34 ${k * 17} 24 ${k * 17 + 8}`, 4);
  g.restore();
}

// ── 煎饼 ─────────────────────────────
// spin：绕横轴翻了多少；正面焦黄，反面是浅面糊色
function pancake(g, x, y, r, spin, rot = 0, { sx = 1, sy = 1, holes = true } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy);
  const c = Math.cos(spin), ry = Math.max(3, Math.abs(c) * r * 0.36), th = 20;
  const side = new Path2D(); side.ellipse(0, th / 2, r, ry, 0, 0, Math.PI); side.ellipse(0, -th / 2, r, ry, 0, Math.PI, 0, true); side.closePath();
  cel(g, side, '#e9a94c', '#b9702c', { off: [14, -6] });
  const top = ell(0, -th / 2, r, ry);
  if (c >= 0) { cel(g, top, '#f2b95a', '#d98d38', { off: [16, -8] }); if (holes && ry > 16) { g.fillStyle = '#c9772e'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((hash(i, 3) - 0.5) * r * 1.3, -th / 2 + (hash(i, 4) - 0.5) * ry * 1.1, r * (0.05 + 0.07 * hash(i, 5)), ry * (0.07 + 0.08 * hash(i, 6)), 0, 0, TAU); g.fill(); } } }
  else cel(g, top, '#ffe2a0', '#efc270', { off: [16, -8] });
  g.restore();
}
// ── 平底锅 ───────────────────────────
function pan(g, hx, hy, ang, { food = null } = {}) {
  g.save(); g.translate(hx, hy); g.rotate(ang);
  cel(g, P('M-52 -18 L 96 -14 L 100 16 L -52 20 C -76 20 -76 -18 -52 -18 Z'), '#3b3440', '#231e28', { off: [6, -10] });
  stroke(g, 'M-40 -8 L 70 -6', 6, '#6c6474');
  const body = P('M92 -6 C 100 62 146 76 232 76 C 318 76 364 62 372 -6 Z');
  cel(g, body, '#565060', '#332d3c', { off: [34, -8] });
  cel(g, ell(232, -8, 142, 40), '#6d6778', '#48424f', { off: [-22, 8] });
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(300, -18, 40, 8, 0.15, 0, TAU); g.fill();
  if (food) pancake(g, 232, -14 + food.lift, 112, food.spin ?? 0, food.rot ?? 0, food);
  g.restore();
}
const panCenter = (hx, hy, ang, dx = 232, dy = -14) => [hx + dx * Math.cos(ang) - dy * Math.sin(ang), hy + dx * Math.sin(ang) + dy * Math.cos(ang)];

// ── 姿势表（帧号: 数值）──────────────────
// c 下蹲，hx hy 持锅的手，pa 锅的角度，tilt 头歪，up 抬头(正=看天)，lx 眼珠左右，brow 眉高
const K = [
  //  f    c    hx    hy    pa    tilt   up    lx   brow
  [0, 0, 1090, 780, 0.02, 0, 0, 0.6, 0], [5, 0, 1090, 780, 0.02, 0, 0, 0.6, 0],
  [9, 26, 1084, 826, 0.12, 0.03, -0.2, 0.7, -4], [12, -14, 1104, 700, -0.3, -0.04, 0.4, 0.6, 8], [17, -10, 1100, 724, -0.16, -0.05, 1, 0.3, 14], [22, -2, 1096, 764, -0.02, 0, 0.4, 0.5, 8], [25, 22, 1092, 808, 0.08, 0.02, -0.3, 0.6, 0], [29, 0, 1090, 778, 0, 0, 0, 0, 6], [33, -4, 1090, 772, 0, 0.07, 0, -0.2, 10],
  [37, 80, 1044, 782, 0.34, 0.1, -0.35, 0.5, -16], [41, 96, 1024, 798, 0.42, 0.12, -0.4, 0.5, -20],
  [44, -54, 1120, 470, -0.8, -0.1, 0.9, 0.2, 22], [48, -40, 1128, 496, -0.66, -0.08, 1, 0.1, 24], [54, -10, 1110, 640, -0.25, -0.06, 1, 0, 18],
  [60, 0, 1094, 776, 0, 0, 1, 0, 10], [64, 0, 1094, 776, 0, 0, 0, 0, 0], [70, 4, 1094, 778, 0, 0.09, 0, 0, -2], [74, -18, 1110, 752, -0.02, 0.11, 0, 0, 16], [79, 0, 1094, 778, 0, 0.02, 0, 0, 0],
  [83, 0, 1094, 778, 0, -0.04, 1, 0, 10], [96, 0, 1094, 778, 0, -0.04, 1, 0, 22], [100, -10, 1094, 770, 0, -0.06, 0.8, 0, 26],
  [103, 56, 1070, 830, 0.12, -0.16, -0.2, 0, 10], [108, 30, 1076, 816, 0.08, -0.1, 0, 0, 0],
  [118, 14, 1040, 828, 0.04, -0.04, 0, 0, 0], [130, 10, 640, 796, 0.0, 0.02, -0.25, 0.2, 2], [134, 16, 624, 806, 0.02, 0.03, -0.5, 0.2, 8],
  [139, 34, 624, 836, 0.08, 0.03, -0.4, 0.2, -4], [144, -12, 624, 786, -0.03, -0.05, 0, 0, 20], [150, 0, 624, 796, 0, -0.06, 0, 0, 18], [167, 0, 624, 796, 0, -0.06, 0, 0, 18],
];
function pose(f) {
  let i = 0; while (i + 2 < K.length && K[i + 1][0] <= f) i++;
  const a = K[i], b = K[i + 1], u = ease.move(clamp((f - a[0]) / (b[0] - a[0])));
  const [, c, hx, hy, pa, tilt, up, lx, brow] = a.map((v, k) => lerp(v, b[k], u));
  return { c, hx, hy, pa, tilt, up, lx, brow };
}
const mouthAt = (f) => f < 9 ? 'smile' : f < 12 ? 'tight' : f < 26 ? 'open' : f < 34 ? 'grin' : f < 42 ? 'tongue' : f < 56 ? 'o' : f < 64 ? 'small' : f < 83 ? 'flat' : f < 101 ? 'o' : f < 132 ? 'flat' : f < 142 ? 'o' : 'grin';
const blinkAt = (f) => [30, 31, 66, 67, 124, 125, 130, 131].includes(f);

// ── 厨师 ─────────────────────────────
const SPLAT_CEIL = 52, PEEL = 88, DROP = 93, FACE = 101, SLIP = 133, CATCH = 139;
function head(g, p, f, cx, cy) {
  g.save(); g.translate(cx, cy); g.rotate(p.tilt);
  const up = p.up;                                        // 抬头：五官上移，下巴露出来
  const fy = -up * 34;
  // 帽子
  g.save(); g.translate(0, -up * 26);
  const hat = P('M-108 -92 C -176 -112 -186 -224 -104 -236 C -108 -316 -6 -342 30 -276 C 74 -332 176 -296 156 -216 C 214 -188 186 -96 108 -94 Z');
  cel(g, hat, '#fffdf8', '#c6d0e6', { off: [34, -16] });
  stroke(g, 'M-44 -126 C -54 -166 -52 -196 -40 -218', 5, '#9aa6c2'); stroke(g, 'M52 -126 C 66 -164 66 -196 56 -224', 5, '#9aa6c2');
  cel(g, P('M-112 -112 C -40 -126 44 -126 114 -112 L 108 -62 C 40 -76 -40 -76 -106 -62 Z'), '#fdfbf6', '#c9d2e4');
  g.restore();
  // 耳朵和脸
  cel(g, ell(-126, 14 + fy * 0.3, 24, 32), '#f4bd93', '#d98f6c'); cel(g, ell(126, 14 + fy * 0.3, 24, 32), '#f4bd93', '#d98f6c');
  const face = P('M-122 -62 C -136 40 -100 140 0 144 C 100 140 136 40 122 -62 C 60 -84 -60 -84 -122 -62 Z');
  cel(g, face, '#f8c59a', '#df9674', { off: [30, -18] });
  stroke(g, 'M-112 -58 C -122 -20 -118 4 -108 18', 14, '#6b3f2c'); stroke(g, 'M112 -58 C 122 -20 118 4 108 18', 14, '#6b3f2c');
  g.translate(0, fy);
  // 眼睛和眉毛
  for (const s of [-1, 1]) {
    const ex = s * 48, ey = -8;
    if (blinkAt(f)) stroke(g, `M${ex - 25} ${ey + 4} Q ${ex} ${ey + 14} ${ex + 25} ${ey + 4}`, 8);
    else if (mouthAt(f) === 'grin' && f > 142) stroke(g, `M${ex - 26} ${ey + 10} Q ${ex} ${ey - 20} ${ex + 26} ${ey + 10}`, 10);
    else { const wide = mouthAt(f) === 'o' ? 1.16 : 1; cel(g, ell(ex, ey, 27 * wide, 31 * wide), '#ffffff', null, { line: 6 }); g.fillStyle = INK; g.beginPath(); g.ellipse(ex + p.lx * 11, ey - up * 14, 12.5, 14.5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + p.lx * 11 + 5, ey - up * 14 - 6, 4.5, 0, TAU); g.fill(); }
    const by = ey - 52 - p.brow, sl = p.brow < -8 ? s * -13 : p.brow > 12 ? s * 4 : 0;
    stroke(g, `M${ex - 28} ${by + sl} Q ${ex} ${by - 12} ${ex + 28} ${by - sl}`, 13, '#6b3f2c');
  }
  // 腮红、鼻子、胡子、嘴
  g.fillStyle = 'rgba(232,104,104,.42)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 82, 42, 24, 15, 0, 0, TAU); g.fill(); }
  const m = mouthAt(f), my = 98;
  if (m === 'smile') stroke(g, `M-38 ${my - 4} Q 0 ${my + 26} 38 ${my - 4}`, 8);
  else if (m === 'tight') stroke(g, `M-30 ${my + 6} L 30 ${my + 6}`, 8);
  else if (m === 'flat') stroke(g, `M-32 ${my + 10} Q 0 ${my + 2} 32 ${my + 10}`, 8);
  else if (m === 'small') cel(g, ell(6, my + 8, 13, 10), '#7a2b33', null);
  else if (m === 'open' || m === 'o') cel(g, ell(0, my + 8, m === 'o' ? 26 : 34, m === 'o' ? 32 : 22), '#7a2b33', null);
  else if (m === 'tongue') { stroke(g, `M-36 ${my} Q 0 ${my + 16} 36 ${my}`, 8); cel(g, P(`M10 ${my + 8} C 10 ${my + 40} 46 ${my + 40} 40 ${my + 4} Z`), '#e8697a', null, { line: 6 }); }
  else { const d = P(`M-56 ${my - 8} Q 0 ${my + 6} 56 ${my - 8} Q 40 ${my + 46} 0 ${my + 46} Q -40 ${my + 46} -56 ${my - 8} Z`); cel(g, d, '#7a2b33', null); g.save(); g.clip(d); g.fillStyle = '#fff'; g.fillRect(-60, my - 12, 120, 20); g.restore(); }
  cel(g, P('M0 52 C -18 40 -58 38 -76 66 C -86 82 -100 78 -104 68 C -100 108 -48 108 -20 84 C -12 76 -4 72 0 72 C 4 72 12 76 20 84 C 48 108 100 108 104 68 C 100 78 86 82 76 66 C 58 38 18 40 0 52 Z'), '#7a4a32', '#5a3322', { off: [14, -10], line: 6 });
  cel(g, ell(0, 32 - up * 6, 34, 30), '#f6b189', '#d98466', { off: [9, -8] });
  g.restore();
}
function chef(g, p, f) {
  const c = p.c, cx = 800, breathe = f > 150 ? Math.sin((f - 150) * 0.45) * 5 : 0;
  // 身体
  const torso = P(`M${cx - 190} ${660 + c + breathe} C ${cx - 150} ${566 + c} ${cx - 60} ${548 + c} ${cx} ${548 + c} C ${cx + 70} ${548 + c} ${cx + 164} ${566 + c} ${cx + 196} ${660 + c + breathe} C ${cx + 226} 780 ${cx + 206} 940 ${cx + 200} 1100 L ${cx - 200} 1100 C ${cx - 206} 940 ${cx - 222} 780 ${cx - 190} ${660 + c + breathe} Z`);
  cel(g, torso, '#fdfbf6', '#c9d2e4', { off: [44, -20] });
  stroke(g, `M${cx + 26} ${600 + c} L ${cx + 44} 900`, 6, '#9aa6c2');
  g.fillStyle = INK; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + 30 + i * 6 + s * 44, 660 + c * 0.6 + i * 80, 13, 0, TAU); g.fill(); }
  // 领巾
  cel(g, P(`M${cx - 92} ${556 + c} C ${cx - 30} ${590 + c} ${cx + 30} ${590 + c} ${cx + 92} ${556 + c} L ${cx + 66} ${592 + c} L ${cx + 14} ${606 + c} L ${cx + 40} ${680 + c} L ${cx - 6} ${636 + c} L ${cx - 34} ${672 + c} L ${cx - 18} ${606 + c} L ${cx - 70} ${592 + c} Z`), '#e8453c', '#b3262f');
  head(g, p, f, cx + p.tilt * 70, 440 + c * 1.05 - p.up * 6 + breathe);
}
function arms(g, p, f) {
  const c = p.c, cx = 800;
  // 左手：叉腰 → 最后竖大拇指
  const th = ease.move(clamp((f - 141) / 6)), lh = [lerp(540, 450, th), lerp(870 + c * 0.6, 640, th)];
  if (f >= 141 || true) { sleeve(g, [cx - 170, 650 + c], [lerp(520, 470, th), lerp(720 + c, 830, th)], lh, 110, 76); cel(g, ell(lh[0] + 6, lh[1] + 6, 46, 24, -0.5), '#fdfbf6', '#c9d2e4'); hand(g, lh[0], lh[1] - 4, -0.2 + th * 0.2, th > 0.5); }
}
function panArm(g, p, f, food) {
  const c = p.c, sh = [800 + 172, 646 + c], elbow = p.hx < 800 ? [920, Math.max(p.hy, 820) + 130] : [(sh[0] + p.hx) / 2 + 90, Math.max(sh[1], p.hy) + 60 - (p.hy < 600 ? 40 : 0)];
  const across = p.hx < 800;                              // 横过胸前时，锅在袖子前面
  if (across) { sleeve(g, sh, elbow, [p.hx - 6, p.hy + 8], 116, 74); pan(g, p.hx, p.hy, p.pa, { food }); }
  else { pan(g, p.hx, p.hy, p.pa, { food }); sleeve(g, sh, elbow, [p.hx - 6, p.hy + 8], 116, 74); }
  cel(g, ell(p.hx - 16, p.hy + 14, 24, 46, 0.6), '#fdfbf6', '#c9d2e4');
  hand(g, p.hx + 6, p.hy + 2, p.pa);
}

// ── 厨房 ─────────────────────────────
let bg, front;
function mk() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function buildKitchen() {
  bg = mk(); const g = bg.getContext('2d');
  g.fillStyle = '#e8eef0'; g.fillRect(0, 0, W, H);
  const S = 112;
  for (let y = 70; y < 900; y += S) for (let x = -20 - ((y / S) % 2 | 0) * 0; x < W; x += S) { const v = hash(x, y); g.fillStyle = v > 0.66 ? '#f7fbfb' : v > 0.33 ? '#f1f7f8' : '#ecf3f5'; g.fillRect(x + 3, y + 3, S - 6, S - 6); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x + S - 20, y + 10, 8, S - 44); g.fillStyle = 'rgba(150,180,192,.35)'; g.fillRect(x + 3, y + S - 12, S - 6, 9); }
  g.strokeStyle = '#b9cdd4'; g.lineWidth = 5; for (let y = 70; y <= 900; y += S) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (let x = -20; x <= W; x += S) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 900); g.stroke(); }
  // 天花板和木梁
  cel(g, P(`M-20 -20 L ${W + 20} -20 L ${W + 20} 58 L -20 58 Z`), '#f4ead8', null, { line: 0 }); cel(g, P(`M-20 50 L ${W + 20} 50 L ${W + 20} 84 L -20 84 Z`), '#c58a55', '#9a6338', { off: [0, -14] });
  for (let x = 90; x < W; x += 420) stroke(g, `M${x} 62 L ${x + 220} 62`, 3, '#9a6338');
  // 窗
  const wx = 1500, wy = 160, ww = 340, wh = 470;
  cel(g, P(`M${wx - 24} ${wy - 24} h ${ww + 48} v ${wh + 48} h ${-(ww + 48)} Z`), '#c58a55', '#9a6338', { off: [-10, 8] });
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#7cc3f2'); sk.addColorStop(1, '#fff1c9'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  cel(g, ell(wx + 250, wy + 100, 46, 46), '#fff6c2', null, { line: 0 });
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); for (const [x, y, r, col] of [[wx + 40, wy + 440, 120, '#7fbf6a'], [wx + 170, wy + 480, 130, '#5ea756'], [wx + 320, wy + 430, 110, '#8fcb74']]) cel(g, ell(x, y, r, r * 0.8), col, '#4c8f4b', { off: [22, -18], line: 5 }); g.restore();
  stroke(g, `M${wx + ww / 2} ${wy} v ${wh} M${wx} ${wy + wh / 2} h ${ww}`, 18, '#fdfbf6'); g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(wx, wy, ww, wh);
  cel(g, P(`M${wx - 40} ${wy + wh + 24} h ${ww + 80} v 34 h ${-(ww + 80)} Z`), '#d99c64', '#a9703f', { off: [0, -12] });
  // 窗台上的香草盆
  cel(g, P(`M${wx + 30} ${wy + wh - 40} h 92 l -12 66 h -68 Z`), '#d9704a', '#a94a30', { off: [14, -4] });
  for (let i = 0; i < 9; i++) cel(g, ell(wx + 76 + (hash(i, 1) - 0.5) * 100, wy + wh - 58 - hash(i, 2) * 60, 20, 34, (hash(i, 3) - 0.5) * 2), '#5ea756', '#3f7f42', { off: [8, -6], line: 5 });
  // 左边：搁板、瓶罐、挂着的铜锅
  cel(g, P('M20 330 h 400 v 30 h -400 Z'), '#d99c64', '#a9703f', { off: [0, -12] });
  for (const [x, w, h, col, sh] of [[52, 90, 150, '#f2c14e', '#c9922c'], [166, 70, 110, '#7fc6c0', '#4f9995'], [262, 116, 90, '#e8715c', '#b84a3c']]) { cel(g, P(`M${x} ${330 - h} q ${w / 2} -18 ${w} 0 v ${h} h ${-w} Z`), col, sh, { off: [18, -6] }); cel(g, P(`M${x + 8} ${330 - h - 30} h ${w - 16} v 24 h ${-(w - 16)} Z`), '#c58a55', '#9a6338', { off: [8, -4] }); }
  cel(g, P('M20 440 h 400 v 18 h -400 Z'), '#8a909c', '#676c78', { off: [0, -8] });
  for (const [x, r] of [[100, 70], [262, 56], [382, 44]]) { stroke(g, `M${x} 456 v 40`, 10, '#54505c'); cel(g, ell(x, 496 + r, r, r), '#e58a52', '#b35c32', { off: [16, -12] }); cel(g, ell(x, 496 + r, r * 0.68, r * 0.68), '#f0a066', '#c96f40', { off: [10, -8], line: 4 }); }
  // 晨光：窗子斜打在墙上
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e4e9f4'; g.fillRect(0, 84, W, 820);
  g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,226,160,.34)'; g.fill(P('M1500 170 L 1840 180 L 1040 900 L 520 900 Z')); g.fillStyle = 'rgba(255,240,200,.2)'; g.fill(P('M1500 420 L 1840 430 L 1330 900 L 1140 900 Z')); g.restore();

  // 前景：灶台
  front = mk(); const q = front.getContext('2d');
  cel(q, P(`M-20 932 h ${W + 40} v 40 h ${-(W + 40)} Z`), '#f4f1ea', '#c3c9d6', { off: [0, -14] });
  cel(q, P(`M-20 972 h ${W + 40} v 130 h ${-(W + 40)} Z`), '#3f8f93', '#2c6c73', { off: [0, 18] });
  for (let x = 60; x < W; x += 372) { cel(q, P(`M${x} 1000 h 320 v 100 h -320 Z`), '#4aa0a2', '#35797f', { off: [14, -8], line: 5 }); cel(q, ell(x + 160, 1030, 46, 9), '#f2c14e', '#c9922c', { off: [4, -3], line: 4 }); }
  cel(q, P('M1150 902 h 390 v 34 h -390 Z'), '#5a5562', '#3a3642', { off: [0, -12] });
  for (const x of [1230, 1345, 1460]) cel(q, P(`M${x - 34} 902 l 10 -24 h 48 l 10 24 Z`), '#3a3642', null, { line: 5 });
  // 一碗鸡蛋和一叠盘子
  for (let i = 0; i < 5; i++) cel(q, ell(1760, 926 - i * 16, 100, 20), '#fdfbf6', '#c9d2e4', { off: [14, -6], line: 5 });
  for (const [x, y] of [[176, 868], [236, 858], [290, 872]]) cel(q, ell(x, y, 34, 44), '#fbe3c2', '#e0b890', { off: [10, -8], line: 5 });
  cel(q, P('M110 868 h 250 c -8 58 -60 80 -125 80 s -117 -22 -125 -80 Z'), '#e8715c', '#b84a3c', { off: [30, -8] });
}
function flame(g, f) { for (let i = 0; i < 6; i++) { const x = 1290 + i * 26, h = 16 + 14 * hash(i, Math.floor(f / 2)); cel(g, P(`M${x - 13} 904 C ${x - 12} ${904 - h * 0.7} ${x} ${904 - h} ${x + 2} ${904 - h - 8} C ${x + 4} ${904 - h} ${x + 16} ${904 - h * 0.6} ${x + 13} 904 Z`), '#54b7ff', null, { line: 0 }); cel(g, ell(x, 900, 6, h * 0.35), '#dff4ff', null, { line: 0 }); } }

// ── 拖影帧 ───────────────────────────
function smearPath(g, poses) {                              // 锅走过的那一片，连成一个拉长的形状
  const outer = poses.map((p) => panCenter(p.hx, p.hy, p.pa, 372, -6)), inner = poses.map((p) => panCenter(p.hx, p.hy, p.pa, 96, -6));
  const s = new Path2D(); s.moveTo(...inner[0]); for (const q of inner) s.lineTo(...q); for (let i = outer.length - 1; i >= 0; i--) s.lineTo(...outer[i]); s.closePath();
  cel(g, s, '#6d6778', '#48424f', { off: [16, -10] });
  for (const d of [150, 232, 318]) { g.beginPath(); poses.forEach((p, i) => { const q = panCenter(p.hx, p.hy, p.pa, d, -10); i ? g.lineTo(...q) : g.moveTo(...q); }); g.lineWidth = d === 232 ? 34 : 8; g.strokeStyle = d === 232 ? '#f2b95a' : 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.stroke(); }
}
function smearFrame(g, n) {
  const A = pose(41), B = pose(44), mix = (u) => Object.fromEntries(Object.keys(A).map((k) => [k, lerp(A[k], B[k], u)]));
  const u0 = n === 0 ? 0.04 : 0.3, u1 = n === 0 ? 0.55 : 0.98, P1 = mix(u1);
  const trail = Array.from({ length: 14 }, (_, i) => { const u = lerp(u0, u1, i / 13); const q = mix(u); q.hx += Math.sin(u * Math.PI) * 90; return q; });
  const f = 42 + n;
  g.drawImage(bg, 0, 0); chef(g, { ...P1, brow: -18, up: n * 0.6, lx: 0.4 }, 41); arms(g, P1, f);
  smearPath(g, trail);
  panArm(g, { ...P1, hx: trail[13].hx }, f, null);
  // 饼：从锅里扯成一长条
  const a = panCenter(trail[2].hx, trail[2].hy, trail[2].pa), b = n === 0 ? panCenter(trail[13].hx, trail[13].hy, trail[13].pa, 250, -90) : [1330, 190];
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  const s = P(`M${a[0]} ${a[1]} C ${a[0] + dx * 0.4 + nx * 30} ${a[1] + dy * 0.4 + ny * 30} ${b[0] + nx * 118} ${b[1] + ny * 118} ${b[0] + (dx / l) * 50} ${b[1] + (dy / l) * 50} C ${b[0] - nx * 118} ${b[1] - ny * 118} ${a[0] + dx * 0.4 - nx * 30} ${a[1] + dy * 0.4 - ny * 30} ${a[0]} ${a[1]} Z`);
  cel(g, s, '#f2b95a', '#d98d38', { off: [18, -8] });
  g.drawImage(front, 0, 0); flame(g, f);
}

// ── 天花板上的饼 ─────────────────────
const CEIL = [1280, 82];
function stuck(g, f) {
  const a = f - SPLAT_CEIL, sq = a < 6 ? [1.5, 0.8, 1.22, 0.93, 1.05, 1][a] : 1;
  const sag = clamp((f - 66) / (PEEL - 66)), peel = ease.leave(clamp((f - PEEL) / (DROP - PEEL)));
  g.save(); g.translate(CEIL[0], CEIL[1]);
  if (peel > 0) { g.translate(-110, 0); g.rotate(peel * 1.15); g.translate(110, 0); }
  const d = 92 + sag * 84 + Math.sin(f * 0.6) * 6 * sag;
  const p = P(`M${-168 * sq} -4 C ${-182 * sq} 48 ${-130 * sq} ${70 / sq} ${-72} ${60 / sq} C ${-40} ${54 / sq} ${-26} ${d / sq} 8 ${d / sq} C ${44} ${d / sq} ${36} ${56 / sq} ${74} ${66 / sq} C ${134 * sq} ${82 / sq} ${182 * sq} ${46} ${168 * sq} -4 Z`);
  cel(g, p, '#f2b95a', '#d98d38', { off: [26, -16] });
  g.fillStyle = '#c9772e'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse((hash(i, 21) - 0.5) * 250 * sq, 12 + hash(i, 22) * 40, 8 + 10 * hash(i, 23), 5 + 6 * hash(i, 24), 0, 0, TAU); g.fill(); }
  g.restore();
  if (a >= 0 && a < 8) for (let i = 0; i < 9; i++) { const an = Math.PI * (0.08 + (0.84 * i) / 8), r0 = 130 + a * 14, r1 = r0 + 44 - a * 4; stroke(g, `M${CEIL[0] + Math.cos(an) * r0 * 1.2} ${CEIL[1] + Math.sin(an) * r0 * 0.7} L ${CEIL[0] + Math.cos(an) * r1 * 1.2} ${CEIL[1] + Math.sin(an) * r1 * 0.7}`, 9); }
}
// 盖在脸上的饼
function onFace(g, p, f) {
  const hx = 800 + p.tilt * 70, hy = 440 + p.c * 1.05 - p.up * 6, a = f - FACE;
  const sq = a < 6 ? [[1.35, 0.6], [0.86, 1.18], [1.14, 0.9], [0.95, 1.05], [1.03, 0.98], [1, 1]][a] : [1, 1];
  const slide = ease.leave(clamp((f - 110) / (SLIP - 110))) * 178;
  g.save(); g.translate(hx + 6, hy - 6 + slide); g.rotate(p.tilt + clamp((f - 114) / 20) * 0.2); g.scale(sq[0], sq[1]);
  const drip = clamp((f - 104) / 26) * 46;
  const s = P(`M-138 -20 C -150 -100 -60 -122 0 -112 C 70 -124 152 -86 138 -6 C 152 46 112 ${70 + drip * 0.3} 84 66 C 66 64 70 ${96 + drip} 46 ${96 + drip} C 24 ${96 + drip} 30 74 4 80 C -40 92 -56 ${64 + drip * 0.5} -84 ${78 + drip * 0.5} C -130 82 -128 30 -138 -20 Z`);
  cel(g, s, '#f2b95a', '#d98d38', { off: [24, -14] });
  g.fillStyle = '#c9772e'; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse((hash(i, 31) - 0.5) * 210, (hash(i, 32) - 0.55) * 130, 7 + 12 * hash(i, 33), 5 + 8 * hash(i, 34), 0, 0, TAU); g.fill(); }
  g.restore();
  if (a >= 0 && a < 7) for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU, r0 = 170 + a * 18, r1 = r0 + 56 - a * 6; stroke(g, `M${hx + Math.cos(an) * r0} ${hy + Math.sin(an) * r0 * 0.8} L ${hx + Math.cos(an) * r1} ${hy + Math.sin(an) * r1 * 0.8}`, 10); }
}

function draw(ctx, t) {
  const f = Math.min(167, Math.round(t * FPS));
  if (f === 42 || f === 43) return smearFrame(ctx, f - 42);
  // 赛璐璐拍二：人物两帧换一张；掉落和拍到脸上的几帧一张一画
  const ones = (f >= 44 && f < 58) || (f >= DROP && f < 112) || (f >= SLIP && f < CATCH + 6);
  const d = ones ? f : f - (f % 2), p = pose(d);
  if (d >= 37 && d < 42) { p.hx += (d % 4 < 2 ? 3 : -3); p.c += d % 4 < 2 ? 2 : -1; }     // 蓄力时抖一下
  const hit = f - FACE, shake = f >= SPLAT_CEIL && f < SPLAT_CEIL + 6 ? (f % 2 ? 5 : -5) : hit >= 0 && hit < 6 ? (hit % 2 ? 9 : -9) * (1 - hit / 6) : 0;
  ctx.save(); ctx.translate(0, shake);
  ctx.drawImage(bg, 0, 0);
  chef(ctx, p, d);
  if (f >= FACE && f < SLIP) onFace(ctx, p, f);
  arms(ctx, p, d);
  // 锅里的饼
  let food = null;
  if (d < 12) food = { lift: 0 };
  else if (d >= 24 && d < 42) food = { lift: 0, sy: d < 27 ? 0.8 : 1, sx: d < 27 ? 1.08 : 1 };
  else if (f >= CATCH) { const a = f - CATCH, sq = a < 6 ? [[1.3, 0.66], [0.9, 1.14], [1.1, 0.92], [0.97, 1.04], [1.02, 0.99], [1, 1]][a] : [1, 1]; food = { lift: -6, sx: sq[0], sy: sq[1], holes: true }; }
  panArm(ctx, p, d, food);
  // 第一下：小抛，翻一个面
  if (d >= 12 && d < 24) { const u = (d - 12) / 12, a = panCenter(1104, 700, -0.3), b = panCenter(1096, 764, -0.02); pancake(ctx, lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 400, 112, u * TAU, -0.1 * Math.sin(u * Math.PI)); }
  // 第二下：飞上天花板
  if (f >= 44 && f < SPLAT_CEIL) { const u = (f - 44) / (SPLAT_CEIL - 44), x = lerp(1330, CEIL[0], u), y = lerp(230, CEIL[1] + 30, ease.arrive(u)); pancake(ctx, x, y, 116, u * TAU * 2.5, 0.2 * Math.sin(u * 7), { sy: 1 + (1 - u) * 0.3 }); }
  if (f >= SPLAT_CEIL && f < DROP) stuck(ctx, f);
  // 掉下来，冲着脸
  if (f >= DROP && f < FACE) { const u = (f - DROP) / (FACE - DROP), x = lerp(CEIL[0] - 90, 820, ease.glide(u)), y = lerp(CEIL[1] + 90, 430, u * u); pancake(ctx, x, y, 122, 0.9 + u * TAU * 1.0, -0.5 * (1 - u), { sy: 1 + u * 0.35, sx: 1 - u * 0.08 }); if (u > 0.45) for (const k of [-70, 0, 70]) stroke(ctx, `M${x + k + (1 - u) * 60} ${y - 130 - Math.abs(k) * 0.2} l ${40 * (1 - u) + 6} ${-90 * u}`, 8); }
  // 从下巴滑落，掉进锅里
  if (f >= SLIP && f < CATCH) { const u = (f - SLIP) / (CATCH - SLIP), end = panCenter(p.hx, p.hy, p.pa); pancake(ctx, lerp(808, end[0], u), lerp(600, end[1] - 6, u * u), 112, lerp(1.2, 0, u), 0.25 * (1 - u), { sy: 1 + u * 0.2 }); }
  ctx.drawImage(front, 0, 0); flame(ctx, f);
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 1.5, what: '轻轻一抛，稳稳接住', view: '主角', hero: '厨师', cam: '固定', why: '先给正常节奏' },
    { id: 'B', from: 1.5, to: 3.4, what: '蓄力、两帧拖影、饼糊上天花板', view: '主角', hero: '厨师', cam: '固定', why: '爆发', carry: '厨师' },
    { id: 'C', from: 3.4, to: DUR, what: '饼掉下来盖脸，滑进锅里', view: '主角', hero: '厨师', cam: '固定', why: '结果', carry: '厨师' },
  ],
  events: [{ t: 0.5, what: '小抛' }, { t: 1.75, what: '拖影出手' }, { t: 2.17, what: '糊上天花板' }, { t: 4.2, what: '盖脸' }, { t: 5.8, what: '接住' }],
  async load() { buildKitchen(); },
  draw,
};
