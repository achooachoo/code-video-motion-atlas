// 070 光圈开合：洗衣机里的红条纹袜子，光圈收拢时它扒着边不肯走；光圈再打开，它已经晾在晴空下，旁边是另一只。
import { seg, ease, keys, rng, hash, lerp, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.25, TAU = Math.PI * 2;
const R = (g, x, y, w, h, fill, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
const C = (g, x, y, r, fill, ry = r, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), rot, 0, TAU); g.fillStyle = fill; g.fill(); };
const L = (g, pts, color, width) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const lin = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const rad = (g, x, y, r0, r1, stops, fx = x, fy = y) => { const q = g.createRadialGradient(fx, fy, r0, x, y, r1); stops.forEach(([k, c]) => q.addColorStop(k, c)); return q; };

// ── 袜子：一根带宽度的中线，条纹、袜跟、袜尖按走过的长度画 ──────
function spline(ctrl, n = 90) {
  const P = [ctrl[0], ...ctrl, ctrl.at(-1)], out = [], seg_ = ctrl.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * seg_, k = Math.min(seg_ - 1, Math.floor(u)), f = u - k, [a, b, c, d] = [P[k], P[k + 1], P[k + 2], P[k + 3]];
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)));
  }
  return out;
}
const BASE = [[0, -170], [-4, -60], [0, 40], [26, 108], [100, 122], [180, 110]];
function sock(g, ctrl, o = {}) {
  const P = spline(ctrl), n = P.length - 1;
  const nrm = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const wid = (u) => (u < 0.5 ? lerp(62, 54, u / 0.5) : u < 0.66 ? lerp(54, 66, (u - 0.5) / 0.16) : lerp(66, 50, (u - 0.66) / 0.34)) * (o.w || 1);
  const side = (s, k = 1) => P.map((p, i) => [p[0] + nrm[i][0] * wid(i / n) * s * k, p[1] + nrm[i][1] * wid(i / n) * s * k]);
  const A = side(1), B = side(-1);
  const outline = () => {
    g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    const e = P[n], an = Math.atan2(nrm[n][1], nrm[n][0]); g.arc(e[0], e[1], wid(1), an, an + Math.PI, true);
    for (let i = n; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath();
  };
  g.save();
  g.shadowColor = o.shadow || 'rgba(30,20,40,0.35)'; g.shadowBlur = 26; g.shadowOffsetX = -14; g.shadowOffsetY = 20;
  outline(); g.fillStyle = o.base || '#e0322c'; g.fill(); g.shadowColor = 'transparent';
  outline(); g.clip();
  const band = (i0, i1, color) => { g.beginPath(); for (let i = i0; i <= i1; i++) { const p = [P[i][0] + nrm[i][0] * 90, P[i][1] + nrm[i][1] * 90]; i === i0 ? g.moveTo(...p) : g.lineTo(...p); } for (let i = i1; i >= i0; i--) g.lineTo(P[i][0] - nrm[i][0] * 90, P[i][1] - nrm[i][1] * 90); g.closePath(); g.fillStyle = color; g.fill(); };
  for (let k = 14; k < n - 12; k += 14) band(k, Math.min(n, k + 6), '#fbf3e4');
  band(n - 11, n, '#f2a93b');
  const e = P[n]; C(g, e[0], e[1], wid(1) * 1.5, '#f2a93b');
  const h = P[Math.round(n * 0.6)], hn = nrm[Math.round(n * 0.6)]; C(g, h[0] + hn[0] * 58, h[1] + hn[1] * 58, 52, '#f2a93b');
  band(0, 10, '#c0231f');
  // 针织纹：一行行小人字
  g.strokeStyle = 'rgba(80,0,10,0.20)'; g.lineWidth = 2.4;
  for (let i = 2; i < n; i += 2) for (let j = -5; j <= 5; j++) {
    const off = (j / 5.2) * wid(i / n), cx = P[i][0] + nrm[i][0] * off, cy = P[i][1] + nrm[i][1] * off, tx = nrm[i][1], ty = -nrm[i][0];
    g.beginPath(); g.moveTo(cx - nrm[i][0] * 4 - tx * 3, cy - nrm[i][1] * 4 - ty * 3); g.lineTo(cx + tx * 3, cy + ty * 3); g.lineTo(cx + nrm[i][0] * 4 - tx * 3, cy + nrm[i][1] * 4 - ty * 3); g.stroke();
  }
  for (let j = -4; j <= 4; j++) L(g, [0, 3, 6, 9].map((i) => [P[i][0] + nrm[i][0] * j * 13, P[i][1] + nrm[i][1] * j * 13]), 'rgba(255,220,200,0.45)', 4);
  // 立体：一侧暗、一侧亮
  L(g, side(1, 1.0), 'rgba(60,0,30,0.30)', 44); L(g, side(1, 0.72), 'rgba(60,0,30,0.12)', 30); L(g, side(-1, 0.52), 'rgba(255,255,255,0.28)', 20);
  g.restore();
  outline(); g.strokeStyle = 'rgba(90,10,20,0.55)'; g.lineWidth = 3; g.stroke();
  // 两颗纽扣眼睛长在袜尖上
  if (o.eyes === false) return;
  const i = n - 6, p = P[i], v = nrm[i], t = [v[1], -v[0]], up = o.up || -1;
  const look = o.look || [0, 0], open = 1 - (o.blink || 0);
  for (const s of [-1, 1]) {
    const x = p[0] + v[0] * up * 30 + t[0] * s * 27, y = p[1] + v[1] * up * 30 + t[1] * s * 27;
    C(g, x + 3, y + 4, 27, 'rgba(60,0,20,0.3)', 27 * Math.max(0.12, open));
    C(g, x, y, 26, '#fffdf6', 26 * Math.max(0.1, open));
    if (open > 0.3) { C(g, x + look[0] * 10, y + look[1] * 10, 13.5, '#231018'); C(g, x + look[0] * 10 - 4, y + look[1] * 10 - 5, 4.5, '#fff'); }
    else L(g, [[x - 20, y], [x, y + 6], [x + 20, y]], '#4a0c14', 5);
    if (o.lash) for (const a of [-2.3, -1.75, -1.2]) L(g, [[x + Math.cos(a) * 25, y + Math.sin(a) * 25], [x + Math.cos(a) * 40, y + Math.sin(a) * 40]], '#4a0c14', 5);
  }
}
const place = (pts, x, y, rot = 0, s = 1) => pts.map(([px, py]) => [x + (px * Math.cos(rot) - py * Math.sin(rot)) * s, y + (px * Math.sin(rot) + py * Math.cos(rot)) * s]);

// ── 洗衣房 ────────────────────────────────────
const PC = [960, 615], PR = 285;
function laundry(g) {
  R(g, 0, 0, W, H, '#e9f0ee');
  const r = rng(3);
  for (let y = -10; y < 900; y += 112) for (let x = -30; x < W; x += 112) { R(g, x + 3, y + 3, 106, 106, `rgb(${236 + r() * 14},${243 + r() * 10},${241 + r() * 10})`, 8); R(g, x + 10, y + 9, 60, 5, 'rgba(255,255,255,0.9)', 3); }
  R(g, 0, 890, W, 14, '#8fb3b4');
  R(g, 0, 904, W, H - 904, '#b9c9cc');
  for (let i = -8; i < 14; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { const y0 = 904 + j * j * 22 + j * 30, y1 = 904 + (j + 1) * (j + 1) * 22 + (j + 1) * 30; const k0 = 1 + (y0 - 904) / 320, k1 = 1 + (y1 - 904) / 320; g.beginPath(); g.moveTo(960 + (i * 170 - 80) * k0, y0); g.lineTo(960 + (i * 170 + 90) * k0, y0); g.lineTo(960 + (i * 170 + 90) * k1, y1); g.lineTo(960 + (i * 170 - 80) * k1, y1); g.fillStyle = '#6f9298'; g.fill(); }
  for (const x of [420, 1500]) { g.save(); g.shadowColor = 'rgba(190,255,240,0.95)'; g.shadowBlur = 50; R(g, x - 250, 34, 500, 26, '#ffffff', 13); g.restore(); R(g, x - 270, 28, 24, 38, '#9fb0b3', 4); R(g, x + 246, 28, 24, 38, '#9fb0b3', 4); }
  // 晾衣篮
  C(g, 290, 985, 230, 'rgba(30,50,60,0.25)', 34);
  for (const [x, y, rx, ry, c, a] of [[215, 700, 105, 56, '#2e86c9', -0.35], [330, 690, 120, 62, '#f2c230', 0.3], [280, 650, 90, 48, '#f4f1ea', 0.05], [400, 725, 70, 44, '#5cb58a', 0.5]]) { C(g, x, y, rx, c, ry, a); C(g, x - rx * 0.25, y - ry * 0.3, rx * 0.5, 'rgba(255,255,255,0.22)', ry * 0.35, a); }
  g.beginPath(); g.moveTo(130, 720); g.lineTo(450, 720); g.lineTo(415, 980); g.lineTo(165, 980); g.closePath(); g.fillStyle = lin(g, 130, 0, 450, 0, [[0, '#a9713d'], [0.35, '#d69c5c'], [1, '#93602f']]); g.fill();
  for (let y = 760; y < 970; y += 36) L(g, [[140 + (y - 720) * 0.12, y], [440 - (y - 720) * 0.12, y]], 'rgba(95,55,20,0.55)', 9);
  for (let x = 170; x < 430; x += 40) L(g, [[x, 732], [x + (290 - x) * 0.16, 972]], 'rgba(255,214,150,0.45)', 10);
  R(g, 120, 706, 340, 30, '#c58a4c', 14);
  // 洗衣液瓶
  C(g, 1610, 985, 130, 'rgba(30,50,60,0.25)', 24);
  R(g, 1520, 700, 180, 280, lin(g, 1520, 0, 1700, 0, [[0, '#e08a12'], [0.3, '#ffc33a'], [1, '#d98208']]), [50, 50, 24, 24]);
  R(g, 1560, 640, 76, 66, '#1f7fb8', 14); R(g, 1548, 800, 124, 110, '#fff8e8', 20); C(g, 1610, 855, 30, '#39a0d8'); C(g, 1600, 844, 9, '#d8f2ff');
  R(g, 1537, 735, 16, 210, 'rgba(255,255,255,0.45)', 8);
  // 洗衣机
  C(g, 960, 1012, 470, 'rgba(30,50,60,0.3)', 40);
  R(g, 575, 190, 770, 815, lin(g, 575, 0, 1345, 0, [[0, '#cdd9dd'], [0.12, '#ffffff'], [0.6, '#f4f8f8'], [1, '#b9c8ce']]), 40);
  R(g, 575, 190, 770, 120, lin(g, 0, 190, 0, 310, [[0, '#ffffff'], [1, '#d6e1e4']]), [40, 40, 0, 0]);
  L(g, [[590, 312], [1330, 312]], '#aab9bf', 5);
  R(g, 615, 220, 190, 64, '#e3ecee', 12); R(g, 628, 232, 164, 12, '#b9c8cd', 6);
  C(g, 1215, 252, 44, '#8fa3ab'); C(g, 1210, 247, 40, lin(g, 1180, 215, 1245, 285, [[0, '#f7fbfc'], [1, '#9db0b8']])); R(g, 1205, 210, 10, 30, '#e2554a', 5);
  for (let i = 0; i < 3; i++) C(g, 1040 + i * 44, 252, 13, ['#4cc38a', '#cbd8dc', '#cbd8dc'][i]);
  R(g, 610, 965, 60, 40, '#7f939b', 8); R(g, 1250, 965, 60, 40, '#7f939b', 8);
  // 舱门外圈
  C(g, PC[0] - 8, PC[1] + 12, PR + 62, 'rgba(60,80,95,0.35)');
  C(g, PC[0], PC[1], PR + 58, lin(g, PC[0] - 300, PC[1] - 300, PC[0] + 300, PC[1] + 300, [[0, '#ffffff'], [0.3, '#aebdc6'], [0.55, '#eef4f6'], [0.8, '#70848f'], [1, '#c6d4da']]));
  C(g, PC[0], PC[1], PR + 22, '#56666f'); C(g, PC[0], PC[1], PR + 10, '#2c383f');
}

function drum(g, t) {
  const [x, y] = PC;
  g.save(); g.beginPath(); g.arc(x, y, PR, 0, TAU); g.clip();
  R(g, x - PR, y - PR, PR * 2, PR * 2, rad(g, x, y, 20, PR * 1.1, [[0, '#eef6f8'], [0.55, '#9fb6bf'], [1, '#3b4d57']], x - 60, y - 90));
  const spin = t * 4.2;
  for (const [rr, k] of [[70, 9], [140, 17], [210, 26], [260, 34]]) for (let i = 0; i < k; i++) { const a = spin + (i / k) * TAU; C(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, 9, 'rgba(30,45,55,0.55)'); C(g, x + Math.cos(a) * rr + 2, y + Math.sin(a) * rr + 3, 5, 'rgba(255,255,255,0.35)'); }
  for (let i = 0; i < 3; i++) { const a = spin + (i / 3) * TAU; L(g, [[x + Math.cos(a) * 190, y + Math.sin(a) * 190], [x + Math.cos(a) * PR, y + Math.sin(a) * PR]], '#cfdde2', 34); }
  g.restore();
}
function water(g, t, front) {
  const [x, y] = PC;
  g.save(); g.beginPath(); g.arc(x, y, PR, 0, TAU); g.clip();
  g.beginPath(); g.moveTo(x - PR, y + PR);
  for (let i = -PR; i <= PR; i += 16) g.lineTo(x + i, y + (front ? 150 : 118) - i * 0.20 + Math.sin(i * 0.025 + t * (front ? 7 : 5)) * 20);
  g.lineTo(x + PR, y + PR); g.closePath(); g.fillStyle = front ? 'rgba(70,185,225,0.55)' : 'rgba(40,150,205,0.40)'; g.fill();
  if (front) for (let i = 0; i < 40; i++) {
    const u = (hash(i, 2) + t * (0.18 + 0.25 * hash(i, 3))) % 1, a = hash(i, 4) * TAU + t * 1.6, rr = PR * (0.35 + 0.62 * hash(i, 5));
    const bx = x + Math.cos(a) * rr, by = y + Math.sin(a) * rr * 0.5 + 170 - u * 90, r = 6 + hash(i, 6) * 20;
    C(g, bx, by, r, 'rgba(255,255,255,0.55)'); g.beginPath(); g.arc(bx, by, r, 0, TAU); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.5; g.stroke(); C(g, bx - r * 0.35, by - r * 0.35, r * 0.22, '#fff');
  }
  g.restore();
}
function glass(g) {
  const [x, y] = PC;
  C(g, x, y, PR, rad(g, x, y, PR * 0.6, PR, [[0, 'rgba(200,240,255,0)'], [1, 'rgba(180,230,250,0.28)']]));
  g.lineCap = 'round';
  for (const [r, a, b, w, al] of [[PR - 34, 3.5, 4.55, 30, 0.45], [PR - 34, 4.72, 4.95, 30, 0.45], [PR - 70, 0.45, 1.0, 14, 0.30]]) { g.beginPath(); g.arc(x, y, r, a, b); g.strokeStyle = `rgba(255,255,255,${al})`; g.lineWidth = w; g.stroke(); }
  R(g, x + PR + 26, y - 46, 40, 92, lin(g, x + PR + 26, 0, x + PR + 66, 0, [[0, '#f5f9fa'], [1, '#8fa3ac']]), 14);
}
function washScene(g, t) {
  g.drawImage(layer('laundry', W, H, laundry), 0, 0);
  drum(g, t); water(g, t, false);
  // 袜子在滚筒里翻
  if (t < 2.0 || (t >= 2.9 && t < 3.2)) {
    const slow = seg(t, 1.2, 2.0);
    const a = -1.2 + Math.min(t, 1.3) * 3.6 + slow * 1.0;
    const cx = PC[0] + Math.cos(a) * 80 * (1 - slow * 0.7), cy = PC[1] + Math.sin(a) * 70 * (1 - slow * 0.7);
    const rot = lerp(a + 1.2, TAU - 0.15, seg(t, 0.95, 1.95, ease.glide));
    g.save(); g.beginPath(); g.arc(PC[0], PC[1], PR, 0, TAU); g.clip();
    const wig = Math.sin(t * 9) * 14 * (1 - slow);
    sock(g, place([BASE[0], [BASE[1][0] + wig, BASE[1][1]], BASE[2], BASE[3], BASE[4], [BASE[5][0], BASE[5][1] - wig]], cx, cy, rot, 0.95), { up: -1, look: [Math.sin(t * 6) * 0.6, -0.3], blink: t > 0.62 && t < 0.74 ? 1 : 0 });
    g.restore();
  }
  water(g, t, true); glass(g);
}

// ── 屋顶 ──────────────────────────────────────
const LINE_Y = 250, SA = [600, 440], SB = [1320, 440];
function roof(g) {
  R(g, 0, 0, W, H, lin(g, 0, 0, 0, H, [[0, '#0f6fd6'], [0.55, '#5fb5f2'], [1, '#cdeeff']]));
  C(g, 1700, 90, 330, rad(g, 1700, 90, 20, 330, [[0, 'rgba(255,252,225,1)'], [0.16, 'rgba(255,240,170,0.9)'], [1, 'rgba(255,240,190,0)']]));
  for (const [cx, cy, s] of [[260, 210, 62], [1500, 420, 46], [760, 120, 34]]) { for (const [dx, dy, r] of [[-1.5, 0.2, 0.7], [-0.6, -0.3, 1], [0.5, -0.45, 1.15], [1.45, 0.05, 0.8]]) C(g, cx + dx * s, cy + dy * s, r * s, '#f7fcff'); R(g, cx - 2.2 * s, cy + 0.15 * s, 4.4 * s, 0.75 * s, '#f7fcff', 0.37 * s); R(g, cx - 1.8 * s, cy + 0.62 * s, 3.6 * s, 0.2 * s, '#cbe6fb', 0.1 * s); }
  const r = rng(12);
  for (let x = -40; x < W; ) { const w = 120 + r() * 160, h = 120 + r() * 170, y = 930 - h; const col = ['#f6e3c4', '#f3c9a8', '#cfe0d8', '#f8efdc', '#e9b7a0'][Math.floor(r() * 5)];
    R(g, x, y, w, h + 200, col); R(g, x - 26, y + 8, 26, h + 200, 'rgba(40,80,150,0.28)'); R(g, x - 6, y - 12, w + 12, 16, '#b8684c', 3);
    for (let wy = y + 30; wy < 900; wy += 62) for (let wx = x + 24; wx < x + w - 30; wx += 56) { R(g, wx, wy, 26, 36, '#3b6f9e', 4); R(g, wx - 4, wy + 36, 34, 6, '#fff', 2); }
    if (r() < 0.45) { R(g, x + w * 0.3, y - 62, 62, 50, '#8d5b41', 6); R(g, x + w * 0.3 - 6, y - 74, 74, 16, '#6e4431', 8); L(g, [[x + w * 0.3 + 10, y - 12], [x + w * 0.3 + 4, y - 0]], '#5b4a44', 6); L(g, [[x + w * 0.3 + 52, y - 12], [x + w * 0.3 + 58, y]], '#5b4a44', 6); }
    x += w + 30; }
  // 近处的女儿墙
  R(g, 0, 925, W, 30, '#e79a6c'); for (let x = 0; x < W; x += 86) R(g, x, 925, 4, 30, 'rgba(120,50,30,0.35)');
  R(g, 0, 955, W, 125, lin(g, 0, 955, 0, 1080, [[0, '#f1d9b6'], [1, '#d8b98e']]));
  R(g, 0, 955, W, 12, 'rgba(100,60,40,0.3)');
  for (const x of [120, 1800]) { R(g, x - 16, 170, 32, 760, lin(g, x - 16, 0, x + 16, 0, [[0, '#8a6444'], [0.4, '#c69a6c'], [1, '#6f4d33']]), 8); R(g, x - 46, 228, 92, 20, '#9c7450', 6); }
  // 盆栽
  for (const [x, s] of [[360, 1], [1590, 0.85]]) { g.beginPath(); g.moveTo(x - 62 * s, 845); g.lineTo(x + 62 * s, 845); g.lineTo(x + 44 * s, 930); g.lineTo(x - 44 * s, 930); g.closePath(); g.fillStyle = '#c85a35'; g.fill(); R(g, x - 70 * s, 830, 140 * s, 22, '#e27a4c', 6); const q = rng(x); for (let i = 0; i < 40; i++) C(g, x + (q() - 0.5) * 140 * s, 800 - q() * 80 * s, (14 + q() * 14) * s, ['#2f8a4a', '#47a85a', '#6cc064'][i % 3]); for (let i = 0; i < 8; i++) C(g, x + (q() - 0.5) * 120 * s, 790 - q() * 80 * s, 9 * s, '#ff5f7e'); }
}
const lineY = (x, t) => LINE_Y + 46 * Math.sin((Math.PI * (x - 120)) / 1680) + Math.sin(t * 2.6 + x * 0.004) * 4;
function peg(g, x, y) { R(g, x - 13, y - 30, 26, 74, lin(g, x - 13, 0, x + 13, 0, [[0, '#e6b878'], [1, '#b07c41']]), 7); L(g, [[x, y - 24], [x, y + 40]], 'rgba(110,70,30,0.55)', 4); C(g, x, y + 4, 8, '#8f9aa3'); }
function cloth(g, x0, x1, len, t, color, stripe, seed) {
  const pts = [], n = 16, sway = (u, v) => Math.sin(t * 3.1 + u * 4 + seed) * 16 * v + 30 * v * v * Math.max(0, Math.sin(t * 1.7 + seed));
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u); pts.push([x, lineY(x, t)]); }
  g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  for (let i = n; i >= 0; i--) { const u = i / n, x = lerp(x0, x1, u); g.lineTo(x + sway(u, 1), lineY(x, t) + len + Math.sin(u * 9 + t * 4) * 9); }
  g.closePath(); g.shadowColor = 'rgba(20,50,110,0.3)'; g.shadowBlur = 30; g.shadowOffsetY = 18; g.fillStyle = color; g.fill(); g.shadowColor = 'transparent'; g.clip();
  if (stripe) for (let y = 90; y < len - 40; y += 70) L(g, pts.map((p, i) => [p[0] + sway(i / n, y / len), p[1] + y]), stripe, 22);
  for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, x = lerp(x0, x1, u); L(g, [[x, lineY(x, t)], [x + sway(u, 0.5) + 10, lineY(x, t) + len * 0.55], [x + sway(u, 1), lineY(x, t) + len]], 'rgba(40,70,130,0.13)', 34); }
  g.restore();
  peg(g, x0 + 26, lineY(x0 + 26, t)); peg(g, x1 - 26, lineY(x1 - 26, t));
}
function roofScene(g, t) {
  g.drawImage(layer('roof', W, H, roof), 0, 0);
  L(g, Array.from({ length: 41 }, (_, i) => { const x = 120 + i * 42; return [x, lineY(x, t)]; }), '#fbf6ea', 7);
  cloth(g, 160, 430, 370, t, '#fdfbf4', null, 1);
  cloth(g, 1500, 1760, 430, t, '#ffd35a', '#fff3c8', 4);
  // 两只袜子：风一来荡到一起，碰一下袜尖
  const u = t - 4.55, meet = seg(t, 4.55, 5.0, ease.glide) * (1 - 0.06 * seg(t, 5.35, 5.8));
  const swing = Math.sin(t * 2.6) * 0.07 * (1 - meet);
  const bump = u > 0.45 ? Math.sin((u - 0.45) * 17) * Math.exp(-(u - 0.45) * 5) * 0.07 : 0;
  const hang = (at, mirror, rot) => {
    const top = [at, lineY(at, t) + 6];
    return place(BASE.map(([x, y]) => [x * mirror, y + 170]), top[0], top[1], rot, 1.22);
  };
  const a = -meet * 0.30 - swing + bump, b = meet * 0.30 + swing * 0.8 - bump;
  sock(g, hang(SA[0], 1, a), { up: -1, look: [meet * 0.9, t < 3.9 ? -0.2 : 0], blink: (t > 3.72 && t < 3.86) || t > 5.15 ? 1 : 0, shadow: 'rgba(10,40,100,0.3)' });
  sock(g, hang(SB[0], -1, b), { up: 1, look: [-meet * 0.9 - 0.2, 0], blink: t > 5.15 ? 1 : 0, lash: true, shadow: 'rgba(10,40,100,0.3)' });
  peg(g, SA[0], lineY(SA[0], t)); peg(g, SB[0], lineY(SB[0], t));
  if (meet > 0.5) for (const s of [SA[0], SB[0]]) C(g, s + (s < 960 ? 150 : -150), 655, 17, `rgba(255,110,130,${0.6 * seg(t, 5.0, 5.3)})`, 11);
  // 水珠往下滴
  for (let i = 0; i < 5; i++) { const k = (t * 0.9 + i * 0.37) % 1; C(g, [640, 1280, 250, 380, 1640][i], [650, 650, 660, 650, 710][i] + k * k * 290, 7 * (1 - k * 0.5), 'rgba(225,246,255,0.95)', 11 * (1 - k * 0.5)); }
  // 碰在一起时冒出一颗爱心
  const h = seg(t, 5.02, 5.3, ease.arrive);
  const HX = 960;
  if (h > 0) { const hx = HX, hy = 500 - 60 * seg(t, 5.02, 6.0), s = 44 * h * (1 + 0.08 * Math.sin(t * 12)); g.beginPath(); g.moveTo(hx, hy + s); g.bezierCurveTo(hx - s * 2, hy - s * 0.3, hx - s * 0.8, hy - s * 1.6, hx, hy - s * 0.55); g.bezierCurveTo(hx + s * 0.8, hy - s * 1.6, hx + s * 2, hy - s * 0.3, hx, hy + s); g.fillStyle = '#ff4f6d'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke(); g.fill(); }
}

// ── 光圈 ──────────────────────────────────────
function iris(g, cx, cy, r) {
  if (r > 1500) return;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, Math.max(0, r), 0, TAU, true); g.fillStyle = '#120d1a'; g.fill('evenodd');
  // 光圈叶片的边
  if (r > 4) {
    g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, r, 0, TAU, true); g.clip('evenodd');
    const turn = r * 0.0016;
    for (let i = 0; i < 9; i++) { const a = turn + (i / 9) * TAU; L(g, [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a + 1.05) * (r + 1300), cy + Math.sin(a + 1.05) * (r + 1300)]], 'rgba(150,130,180,0.30)', 3); }
  }
  g.restore();
  if (r > 4) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.strokeStyle = '#8d7bb0'; g.lineWidth = 7; g.stroke(); }
}

const R1 = (t) => keys(t, [[0, 1600], [1.0, 1200], [1.85, 215, ease.glide], [2.2, 215], [2.45, 148, ease.leave], [2.62, 205, ease.arrive], [2.95, 195], [3.12, 0, ease.leave]]);
const R2 = (t) => keys(t, [[3.25, 0], [3.5, 150, ease.arrive], [3.9, 185], [4.45, 1600, ease.leave], [5.55, 1600], [6.05, 500, ease.glide]]);
const MID = 3.2;

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '光圈开合',
  shots: [{ id: 'A', from: 0, to: 3.2, what: '袜子在滚筒里翻，光圈收拢，它扒着圈沿探出头又缩回去', view: '全场', hero: '红条纹袜子', cam: '停', why: '光圈收住洗衣房' }, { id: 'B', from: 3.2, to: 6.25, what: '光圈在晾衣绳上打开，两只袜子碰到一起', view: '全场', hero: '两只袜子', cam: '停', why: '从圆心打开新场景' }],
  events: [{ t: 1.0, what: '光圈开始收' }, { t: 2.0, what: '袜子探头' }, { t: 2.45, what: '被圈沿夹住' }, { t: 3.12, what: '合拢' }, { t: 3.25, what: '打开屋顶' }, { t: 5.05, what: '两只袜子碰到' }],
  shutter: (t) => ((t > 0 && t < 1.3) || (t > 2.3 && t < 3.3) || (t > 3.9 && t < 4.5) ? 6 : 2),
  draw(g, t) {
    if (t < MID) {
      washScene(g, t);
      const r = R1(t);
      iris(g, PC[0], PC[1], r);
      // 袜子从圆口里探出身子，压在黑幕上面
      if (t >= 2.0 && t < 2.9) {
        const out = seg(t, 2.0, 2.28, ease.arrive) * (1 - seg(t, 2.68, 2.9, ease.leave));
        const pinch = seg(t, 2.3, 2.45) * (1 - seg(t, 2.55, 2.68));
        const wig = Math.sin(t * 38) * 20 * pinch;
        const [x, y] = PC, k = (a, b) => [lerp(a[0], b[0], out), lerp(a[1], b[1], out)];
        const path = [k([x - 130, y + 90], [x - 70, y + 80]), k([x - 90, y + 50], [x + 30, y + 30]), k([x - 50, y + 10], [x + 112, y - 62]), k([x - 30, y - 20], [x + 190, y - 128 + wig * 0.4]), k([x + 10, y - 30], [x + 268, y - 140 + wig]), k([x + 40, y - 30], [x + 330, y - 118 + wig * 1.4])];
        sock(g, path, { up: -1, w: 1 - 0.14 * pinch, look: pinch > 0.3 ? [Math.sin(t * 50) * 0.5, 0.4] : [-0.2, 0.1], blink: t > 2.2 && t < 2.3 ? 1 : 0, shadow: 'rgba(0,0,0,0.5)' });
        if (pinch > 0.2) for (let i = 0; i < 3; i++) L(g, [[x + 300 + i * 34, y - 250 + i * 34], [x + 340 + i * 40, y - 288 + i * 40]], '#fff', 9);
      }
    } else {
      roofScene(g, t);
      iris(g, lerp(SA[0] + 90, 960, seg(t, 3.85, 4.5)), 520, R2(t));
    }
  },
};
