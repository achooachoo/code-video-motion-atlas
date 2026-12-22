// 076 马赛克重构：看台上三千多人举牌拼出“鲤鱼跳龙门”，指挥一挥旗，翻牌的波从左下扫到右上，鲤鱼变成金龙。
import { seg, ease, keys, clamp, lerp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.3, TAU = Math.PI * 2;
const NX = 96, NY = 40, S = 20, Y0 = 156;                 // 牌阵：96 列 40 排，每格 20
const WAVE = 3.0, SPREAD = 1.85, FLIP = 0.25;             // 起翻时刻、整阵扫过的时间、单块翻面时间
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
function line(g, pts, w, color) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };

// 只有这几种颜色的硬纸牌
const PAL = ['#f8f5ea', '#123a86', '#1f74d8', '#69cdf0', '#d9232c', '#8e1022', '#ff7614', '#ffcc14', '#17141b', '#159a58', '#ffa9ac'];
const [WHITE, NAVY, BLUE, SKY, RED, DARK, ORANGE, GOLD, BLACK, GREEN, PINK] = PAL;
const bez = (p, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };

// ── 两张画（画在 96×40 的格子坐标里）──
function carp(g) {
  g.fillStyle = SKY; g.fillRect(0, 0, 96, 40);
  g.fillStyle = GOLD; ell(g, 9, 9, 5.6, 5.6); g.fillStyle = ORANGE; ell(g, 9, 9, 3.4, 3.4);
  for (const [x, y] of [[24, 6], [60, 4]]) { g.fillStyle = WHITE; ell(g, x, y, 7, 2.6); ell(g, x - 2, y - 1.6, 3.4, 2.6); ell(g, x + 3, y - 1, 3, 2); }
  // 龙门牌坊
  g.fillStyle = RED; g.fillRect(70, 11, 4.4, 24); g.fillRect(88, 11, 4.4, 24); g.fillRect(68, 12, 27, 3.6); g.fillRect(68, 18.4, 27, 2);
  poly(g, [[64, 5], [70, 8], [93, 8], [96, 5.4], [96, 11.6], [66, 11.6]], GOLD); g.fillStyle = DARK; g.fillRect(70, 4.6, 22, 3); g.fillStyle = WHITE; g.fillRect(77, 13, 9, 5); g.fillStyle = RED; g.fillRect(79, 14.6, 5, 1.8);
  // 浪
  g.fillStyle = NAVY; g.fillRect(0, 31, 96, 9);
  for (let r = 0; r < 3; r++) for (let x = (r % 2) * 5 - 5; x < 100; x += 10) { const y = 32 + r * 3.6; for (const [rad, c] of [[5.6, WHITE], [4.2, BLUE], [2.4, NAVY]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, rad, Math.PI, TAU); g.fill(); } }
  // 鲤鱼：身子是一条弯的粗线
  const P = [[20, 33], [20, 16], [34, 9], [55, 14]];
  const body = []; for (let i = 0; i <= 40; i++) body.push(bez(P, i / 40));
  poly(g, [[21, 29], [8, 25], [13, 32], [6, 39], [18, 36], [26, 39]], RED); line(g, [[20, 33], [12, 28]], 1.4, GOLD); line(g, [[20, 34], [11, 36]], 1.4, GOLD);
  poly(g, [[28, 14], [31, 4], [37, 6], [44, 3], [48, 12]], RED); poly(g, [[37, 19], [34, 29], [42, 27], [46, 20]], RED);
  for (const [grow, color] of [[1.3, DARK], [0, ORANGE]]) for (let i = 0; i <= 40; i++) { const u = i / 40, r = 2.6 + Math.sin(Math.min(1, u * 1.12) * Math.PI * 0.62) * 6.4 + grow; g.fillStyle = color; ell(g, ...body[i], r, r); }
  for (const [u, dx, dy, rx, ry] of [[0.3, -1, -1, 3.4, 4], [0.62, 0, 1.5, 4.6, 3.6], [0.9, -1, -3.4, 3.4, 2.4]]) { const [x, y] = bez(P, u); g.fillStyle = WHITE; ell(g, x + dx, y + dy, rx, ry, 0.5); }
  for (let u = 0.2; u < 0.72; u += 0.115) for (const off of [-3, 2.2]) { const [x, y] = bez(P, u); g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y + off, 2.6, -1.3, 1.3); g.stroke(); }
  g.fillStyle = WHITE; ell(g, 52, 11.6, 3.6, 3.6); g.fillStyle = BLACK; ell(g, 53, 11.4, 1.8, 1.8);
  line(g, [[60, 14], [64, 18], [63, 23]], 1.3, DARK); line(g, [[58, 17], [59, 22], [56, 26]], 1.3, DARK); line(g, [[57.5, 16.4], [62, 15]], 1.6, RED);
  for (const [x, y, r] of [[30, 33, 2], [15, 31, 1.6], [37, 29, 1.2], [9, 34, 1], [44, 33, 1.4]]) { g.fillStyle = WHITE; ell(g, x, y, r, r); }
}
function cloud(g, x, y, s) { g.fillStyle = GOLD; for (const [dx, dy, r] of [[0, 0, 3], [3.6, 0.6, 2.4], [-3.6, 0.8, 2.3], [1, -2, 2.2]]) ell(g, x + dx * s, y + dy * s, r * s, r * s * 0.82); g.fillStyle = WHITE; for (const [dx, dy, r] of [[0, 0.2, 2], [3.6, 0.8, 1.4], [-3.6, 1, 1.3]]) ell(g, x + dx * s, y + dy * s, r * s, r * s * 0.8); }
function dragon(g) {
  g.fillStyle = RED; g.fillRect(0, 0, 96, 40);
  cloud(g, 9, 6, 1.15); cloud(g, 44, 5, 0.9); cloud(g, 52, 35, 1.3); cloud(g, 87, 34, 1.1); cloud(g, 12, 36, 0.8);
  const segs = [[[3, 33], [8, 40], [20, 38], [23, 27]], [[23, 27], [26, 14], [28, 9], [37, 11]], [[37, 11], [48, 14], [42, 30], [53, 29]], [[53, 29], [63, 28], [62, 17], [70, 16]]];
  const pts = []; segs.forEach((s) => { for (let i = 0; i < 22; i++) pts.push(bez(s, i / 22)); });
  const rad = (k) => 1 + Math.min(1, k / 30) * 3.3;
  for (let k = 3; k < pts.length - 6; k += 5) { const [x, y] = pts[k], [x2, y2] = pts[k + 2], a = Math.atan2(y2 - y, x2 - x) - Math.PI / 2, r = rad(k); poly(g, [[x + Math.cos(a - 0.6) * r, y + Math.sin(a - 0.6) * r], [x + Math.cos(a) * (r + 3.4), y + Math.sin(a) * (r + 3.4)], [x + Math.cos(a + 0.6) * r, y + Math.sin(a + 0.6) * r]], GREEN); }
  for (const [grow, color] of [[1.1, BLACK], [0, GOLD]]) pts.forEach((p, k) => { g.fillStyle = color; ell(g, ...p, rad(k) + grow, rad(k) + grow); });
  for (let k = 8; k < pts.length - 4; k += 4) { const [x, y] = pts[k], [x2, y2] = pts[k + 2], a = Math.atan2(y2 - y, x2 - x); g.strokeStyle = ORANGE; g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, rad(k) * 0.66, a + 1.7, a + 4.5); g.stroke(); }
  for (let k = 2; k < pts.length - 3; k++) { const [x, y] = pts[k], [x2, y2] = pts[k + 2], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, r = rad(k) * 0.66; g.fillStyle = WHITE; ell(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 0.75, 0.75); }
  // 爪
  for (const [x0, y0, x1, y1] of [[25, 24, 33, 31], [47, 23, 39, 25], [61, 24, 66, 33]]) { line(g, [[x0, y0], [(x0 + x1) / 2 + 1, (y0 + y1) / 2 - 2], [x1, y1]], 3.4, BLACK); line(g, [[x0, y0], [(x0 + x1) / 2 + 1, (y0 + y1) / 2 - 2], [x1, y1]], 1.9, GOLD); for (const d of [-0.9, 0, 0.9]) { const a = Math.atan2(y1 - y0, x1 - x0) + d; line(g, [[x1, y1], [x1 + Math.cos(a) * 3.2, y1 + Math.sin(a) * 3.2]], 1.2, WHITE); } }
  // 龙头
  for (const [a, b] of [[[71, 10], [64, 2]], [[75, 9], [72, 1]]]) { line(g, [a, b], 2.8, BLACK); line(g, [a, b], 1.5, WHITE); line(g, [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - 2.4, (a[1] + b[1]) / 2 - 0.6]], 1.3, WHITE); }
  for (const [x, y] of [[66, 12], [65, 17], [67, 22], [71, 25]]) poly(g, [[72, y - 3], [x - 5, y], [72, y + 3]], GREEN);
  poly(g, [[68, 10], [76, 7], [84, 10], [92, 13], [93, 17], [84, 18], [70, 22], [67, 16]], BLACK); poly(g, [[69, 11], [76, 8.4], [83, 11], [91, 13.6], [91.6, 16], [83, 16.6], [71, 20.6], [68.6, 16]], GOLD);
  poly(g, [[73, 20], [86, 19], [91, 24], [82, 26], [74, 25]], BLACK); poly(g, [[75, 20.6], [85, 20], [89, 23.4], [81, 24.8], [75, 24]], GOLD); poly(g, [[76, 18], [90, 17], [85, 21], [77, 21.6]], DARK);
  for (const x of [80, 83.4, 86.8]) { poly(g, [[x, 17], [x + 2.2, 17], [x + 1.1, 19.6]], WHITE); poly(g, [[x, 21], [x + 2.2, 21], [x + 1.1, 18.8]], WHITE); }
  g.fillStyle = ORANGE; ell(g, 91, 13.6, 2.2, 1.8); g.fillStyle = BLACK; ell(g, 77.4, 12, 3.1, 2.7); g.fillStyle = WHITE; ell(g, 77.4, 12, 2.4, 2); g.fillStyle = BLACK; ell(g, 78.2, 12, 1.1, 1.4);
  line(g, [[72, 9.4], [77, 8.6], [81, 10]], 1.5, RED);
  line(g, [[91, 15], [95, 20], [92, 28], [95, 33]], 1.2, GOLD); line(g, [[89, 12], [93, 7], [89, 3], [83, 3]], 1.2, GOLD);
  // 龙珠
  for (let i = 0; i < 6; i++) { const a = i * 1.05 - 0.4; poly(g, [[91 + Math.cos(a - 0.45) * 2, 27.5 + Math.sin(a - 0.45) * 2], [91 + Math.cos(a + 0.2) * 5.4, 27.5 + Math.sin(a + 0.2) * 5.4], [91 + Math.cos(a + 0.5) * 2, 27.5 + Math.sin(a + 0.5) * 2]], ORANGE); }
  g.fillStyle = WHITE; ell(g, 91, 27.5, 3, 3); g.fillStyle = SKY; ell(g, 91.6, 28, 1.3, 1.3);
}
function mosaic(art) {                                      // 每格取占面积最大的那种纸牌色
  const K = 6, c = cv(NX * K, NY * K), g = c.getContext('2d', { willReadFrequently: true }); g.scale(K, K); art(g);
  const d = g.getImageData(0, 0, NX * K, NY * K).data, rgb = PAL.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const out = new Uint8Array(NX * NY), n = new Array(PAL.length);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    n.fill(0);
    for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const o = ((j * K + y) * NX * K + i * K + x) * 4; let best = 0, bd = 1e9; for (let p = 0; p < PAL.length; p++) { const v = (d[o] - rgb[p][0]) ** 2 + (d[o + 1] - rgb[p][1]) ** 2 + (d[o + 2] - rgb[p][2]) ** 2; if (v < bd) { bd = v; best = p; } } n[best] += best === 8 ? 1.15 : 1; }
    out[j * NX + i] = n.indexOf(Math.max(...n));
  }
  return out;
}
let A;
const SHIRTS = ['#eef1f4', '#dfe6ee', '#f4efe4', '#cdd9e8'], SKIN = ['#f2c09a', '#e6ab80', '#f7cfae', '#c98d63'], HAIR = ['#221a1e', '#3a2418', '#14141a', '#5a3620'];
const shade = (hex, k) => { const r = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return `rgb(${r.map((v) => Math.min(255, v * k + Math.max(0, k - 1) * 120) | 0).join(',')})`; };
const flipStart = (i, j) => WAVE + SPREAD * (i + (NY - 1 - j)) / (NX + NY - 2) + (hash(i, j, 9) - 0.5) * 0.02;
// 一块牌此刻的角度和颜色
function state(i, j, t) {
  const k = j * NX + i; let a = A.carp[k], b = A.dragon[k], u = seg(t, flipStart(i, j), flipStart(i, j) + FLIP, ease.glide);
  const tryu = seg(t, 0.34, 0.6, ease.glide) - seg(t, 0.82, 1.08, ease.glide);   // 开场：镜头里这个人先试翻一下
  if (i === 51 && j === 12 && tryu > 0) { u = tryu; b = 7; }
  if (t > 5.2) {                                             // 龙眨一下眼，龙珠再亮一圈
    const eye = Math.hypot(i - 77, j - 11.6) < 3, pearl = Math.hypot(i - 91, j - 27.5);
    if (eye) { const v = seg(t, 5.55, 5.68) - seg(t, 5.8, 5.93); if (v > 0) return { u: v, a: b, b: 7 }; }
    if (pearl > 3 && pearl < 11) { const d = 5.3 + pearl * 0.06, v = seg(t, d, d + 0.08) - seg(t, d + 0.1, d + 0.2); if (v > 0) return { u: v, a: b, b: 7 }; }
  }
  return { u, a, b };
}
function crowd(g, t, view) {
  const [x0, y0, x1, y1, z] = view;
  const i0 = clamp(Math.floor(x0 / S) - 1, 0, NX), i1 = clamp(Math.ceil(x1 / S) + 1, 0, NX);
  const j0 = clamp(Math.floor((y0 - Y0) / S) - 1, 0, NY), j1 = clamp(Math.ceil((y1 - Y0) / S) + 1, 0, NY);
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const h = hash(i, j, 1), x = i * S + 10, y = Y0 + j * S;
    const { u, a, b } = state(i, j, t), th = u * Math.PI, face = Math.abs(Math.cos(th)), front = u < 0.5;
    const bob = Math.sin(t * 3.1 + h * 20) * 0.35;
    // 人
    g.fillStyle = SHIRTS[(h * 97 | 0) % 4]; g.beginPath(); g.roundRect(x - 8.6, y + 9 + bob, 17.2, 13, 5); g.fill();
    g.fillStyle = SKIN[(h * 53 | 0) % 4]; ell(g, x, y + 6.4 + bob, 4.6, 5);
    g.fillStyle = HAIR[(h * 31 | 0) % 4]; g.beginPath(); g.ellipse(x, y + 4.4 + bob, 5.1, 4, 0, Math.PI, TAU); g.fill();
    if (z > 2.2) { g.fillStyle = '#2a1c1c'; ell(g, x - 1.7, y + 6.6 + bob, 0.6, 0.75); ell(g, x + 1.7, y + 6.6 + bob, 0.6, 0.75); line(g, [[x - 1.6, y + 8.8 + bob], [x, y + 9.6 + bob], [x + 1.6, y + 8.8 + bob]], 0.55, '#8e3a34'); g.fillStyle = 'rgba(255,110,110,0.4)'; ell(g, x - 3, y + 8 + bob, 1.1, 0.8); ell(g, x + 3, y + 8 + bob, 1.1, 0.8); }
    // 牌：上下翻面，越立起来越薄
    const up = seg(t, 1.0 + (i - 51) * 0.006 + (j - 12) * 0.008, 1.32 + (i - 51) * 0.006 + (j - 12) * 0.008, ease.arrive);
    const hh = 15.8 * Math.max(0.05, face), cy = y + lerp(18.6, 12.6, up) + bob + Math.sin(th) * -1.6, w = 18.8 + Math.sin(th) * 0.9, tilt = (hash(i, j, 3) - 0.5) * 0.035;
    const lit = (0.95 + hash(i, j, 4) * 0.08) * (front ? 1 - Math.sin(th) * 0.42 : 1 + Math.sin(th) * 0.22);
    g.save(); g.translate(x, cy); g.rotate(tilt);
    if (face < 0.95) { g.fillStyle = 'rgba(30,30,60,0.28)'; g.fillRect(-w / 2 + 1.2, -hh / 2 + 2.4, w, hh); }
    g.fillStyle = shade(PAL[front ? a : b], lit); g.fillRect(-w / 2, -hh / 2, w, hh);
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(-w / 2, -hh / 2, w, 0.8); g.fillStyle = 'rgba(20,20,50,0.2)'; g.fillRect(-w / 2, hh / 2 - 0.8, w, 0.8);
    g.restore();
    if (z > 1.6) { g.fillStyle = SKIN[(h * 53 | 0) % 4]; for (const sx of [-1, 1]) { ell(g, x + sx * 8.6, cy + 1.4, 1.7, 2.2, sx * 0.3); if (z > 2.6) for (let f = 0; f < 3; f++) ell(g, x + sx * 7.3, cy - 0.2 + f * 1.3, 1.2, 0.62); } }
  }
}
function flag(g, x, y, w, h, t, ph, color) {
  g.fillStyle = color; g.beginPath(); for (let k = 0; k <= 10; k++) { const u = k / 10, py = y + Math.sin(u * 6 - t * 7 + ph) * h * 0.16 * u; k ? g.lineTo(x + u * w, py) : g.moveTo(x, py); }
  for (let k = 10; k >= 0; k--) { const u = k / 10; g.lineTo(x + u * w, y + h * (1 - u * 0.12) + Math.sin(u * 6 - t * 7 + ph) * h * 0.16 * u); } g.fill();
}
function surround(g, t) {
  const sky = g.createLinearGradient(0, -20, 0, Y0); sky.addColorStop(0, '#0f55c9'); sky.addColorStop(1, '#63b4f4'); g.fillStyle = sky; g.fillRect(-40, -40, W + 80, Y0 + 40);
  for (const [x, y, s] of [[380, 46, 1], [1300, 32, 0.8]]) { g.fillStyle = 'rgba(255,255,255,0.94)'; const dx = t * 9; ell(g, x + dx, y, 74 * s, 22 * s); ell(g, x + dx - 30 * s, y - 12 * s, 34 * s, 24 * s); ell(g, x + dx + 24 * s, y - 16 * s, 40 * s, 28 * s); }
  // 顶棚沿和旗子
  g.fillStyle = '#eef2f7'; g.fillRect(-40, Y0 - 40, W + 80, 18); g.fillStyle = '#9aa6b6'; g.fillRect(-40, Y0 - 22, W + 80, 26);
  for (let k = 0; k < 13; k++) { const x = 60 + k * 150; line(g, [[x, Y0 - 36], [x, Y0 - 128]], 6, '#f4f6fa'); g.fillStyle = '#ffd23c'; ell(g, x, Y0 - 130, 6, 6); flag(g, x + 3, Y0 - 122, 86, 46, t, k * 1.9, ['#e8323c', '#ffc919', '#f8f5ea'][k % 3]); }
  g.fillStyle = '#5b6377'; g.fillRect(-40, Y0, W + 80, NY * S + 8);
  for (let j = 0; j <= NY; j++) { g.fillStyle = j % 2 ? '#6d7589' : '#7b8397'; g.fillRect(-40, Y0 + j * S, W + 80, 9); }
}
function field(g, t) {
  const y = Y0 + NY * S;
  g.fillStyle = '#dfe4ea'; g.fillRect(-40, y + 6, W + 80, 14); g.fillStyle = '#8c96a6'; g.fillRect(-40, y + 20, W + 80, 7);
  g.fillStyle = '#c8502f'; g.fillRect(-40, y + 27, W + 80, H - y);
  for (const k of [52, 92]) line(g, [[-40, y + k], [W + 40, y + k]], 4, '#fbe9df');
  // 指挥：先举旗，再猛地挥下
  const a = keys(t, [[0, -1.25], [2.45, -1.25], [2.85, -2.35, ease.glide], [3.02, -0.25, ease.leave], [3.4, -0.55, ease.arrive], [5.1, -0.9], [5.4, -1.9, ease.arrive], [DUR, -1.75]]);
  const cx = 150, cy = y + 62;
  g.fillStyle = 'rgba(70,20,10,0.35)'; ell(g, cx + 18, y + 112, 74, 12);
  g.fillStyle = '#f4f6fa'; g.beginPath(); g.roundRect(cx - 52, y + 90, 104, 30, 6); g.fill();
  line(g, [[cx - 10, cy + 6], [cx - 16, cy + 32]], 13, '#22305e'); line(g, [[cx + 10, cy + 6], [cx + 17, cy + 32]], 13, '#22305e');
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(cx - 19, cy - 34, 38, 46, 13); g.fill();
  g.fillStyle = '#f2c09a'; ell(g, cx, cy - 48, 14, 15); g.fillStyle = '#e8323c'; g.beginPath(); g.ellipse(cx, cy - 53, 16, 12, 0, Math.PI, TAU); g.fill(); g.fillRect(cx, cy - 57, 24, 5);
  const hx = cx + 16 + Math.cos(a) * 34, hy = cy - 24 + Math.sin(a) * 34;
  line(g, [[cx + 14, cy - 24], [hx, hy]], 11, '#ffffff'); g.fillStyle = '#f2c09a'; ell(g, hx, hy, 7, 7);
  const tx = hx + Math.cos(a) * 92, ty = hy + Math.sin(a) * 92; line(g, [[hx, hy], [tx, ty]], 6, '#f4e4c0');
  g.save(); g.translate(tx, ty); g.rotate(a + Math.PI / 2); flag(g, 0, 0, 96, 62, t * 1.7, 0, '#ffd019'); g.restore();
  line(g, [[cx - 14, cy - 24], [cx - 34, cy - 2]], 11, '#ffffff');
  // 跑道边的一排啦啦队旗
  for (let k = 0; k < 11; k++) { const x = 380 + k * 152, sw = Math.sin(t * 5 + k * 0.8) * 0.28; g.save(); g.translate(x, y + 104); g.rotate(sw); line(g, [[0, 0], [0, -62]], 5, '#f4f6fa'); flag(g, 2, -64, 46, 30, t, k, k % 2 ? '#f8f5ea' : '#69cdf0'); g.restore(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 14, y + 98, 28, 30, 10); g.fill(); g.fillStyle = '#f2c09a'; ell(g, x, y + 92, 10, 11); g.fillStyle = '#2a1c1c'; g.beginPath(); g.ellipse(x, y + 89, 11, 9, 0, Math.PI, TAU); g.fill(); }
}
// 开场贴在鲤鱼眼睛旁的那个人身上，一口气拉到全场
const EYE = [51 * S + 10, Y0 + 12 * S + 11];
function camera(t) {
  const u = seg(t, 1.02, 2.45, ease.move), z = Math.exp(Math.log(8.5) * (1 - u)) * (1 + seg(t, 0, 1.02) * 0) * (1 - seg(t, 0, 1.02, ease.linear) * 0.0);
  const zz = z * (t < 1.02 ? 1 + (1.02 - t) * 0.1 : 1) * (1 + seg(t, 5.0, DUR, ease.glide) * 0.035);
  const k = clamp((1 - 1 / Math.max(1, z)) / (1 - 1 / 8.5));
  return [zz, lerp(960, EYE[0], k), lerp(540, EYE[1], k)];
}
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个场景',
  shots: [{ id: 'A', from: 0, to: DUR, what: '一张牌后面的人，拉远成鲤鱼跳龙门，挥旗翻成金龙', view: '全场', hero: '看台牌阵', cam: '拉远', why: '先看见机关，再看见整幅画', carry: '同一片看台' }],
  events: [{ t: 0.34, what: '试翻一张' }, { t: 2.45, what: '整幅鲤鱼' }, { t: WAVE, what: '挥旗起翻' }, { t: WAVE + SPREAD + FLIP, what: '金龙拼齐' }, { t: 5.55, what: '龙眨眼' }],
  audio: null,
  async load() { A = { carp: mosaic(carp), dragon: mosaic(dragon) }; },
  shutter: (t) => (t > 1.0 && t < 2.5 ? 10 : 4),
  draw(ctx, t) {
    const [z, fx, fy] = camera(t);
    ctx.fillStyle = '#5b6377'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-fx, -fy);
    surround(ctx, t);
    crowd(ctx, t, [fx - 960 / z, fy - 540 / z, fx + 960 / z, fy + 540 / z, z]);
    field(ctx, t);
    ctx.restore();
    const sun = ctx.createRadialGradient(1500, -80, 0, 1500, -80, 1500); sun.addColorStop(0, 'rgba(255,244,200,0.26)'); sun.addColorStop(0.5, 'rgba(255,240,200,0.05)'); sun.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);
  },
};
