// 062 剪纸拼贴：正午，一层层纸片叠出山谷；红色小火车开来，一块缺掉的桥面从上面落下，影子收紧贴实，火车正好驶过。
import { seg, ease, keys, spring, clamp, lerp, hash, noise, layer, poly, circle, smooth } from '/kit/lib.js';
import { paper, texture, rough, rim, grain, rgba } from '/kit/materials.js';

const W = 1920, H = 1080, DUR = 6.75;
const LX = -0.6, LY = -0.8;                        // 光从左上

// 一片剪纸：影子离得越远越虚。torn：撕边露白纸芯
function piece(c, pts, { fill, lift = 8, torn = 0, seed = 1, wob = 1.1, tex = 1, shadow = 0.36, core = '#fbf5e8', edge = 1.2 } = {}) {
  const z = Math.hypot(c.getTransform().a, c.getTransform().b);
  const body = rough(pts, torn ? torn * 0.5 : wob, seed, torn ? 6 : 14);
  c.save();
  if (lift > 0) { c.shadowColor = `rgba(20,22,48,${shadow})`; c.shadowBlur = (2 + lift * 0.75) * z; c.shadowOffsetX = -LX * lift * 1.35 * z; c.shadowOffsetY = -LY * lift * 1.35 * z; }
  c.fillStyle = torn ? core : fill; c.fill(poly(body)); c.restore();
  const face = torn ? rough(pts, torn * 0.55, seed + 3, 6, -torn * 0.9) : body;
  if (torn) { c.fillStyle = fill; c.fill(poly(face)); }
  if (tex) texture(c, face, { a: tex, dx: -hash(seed) * 900, dy: -hash(seed, 2) * 900 });
  if (edge) rim(c, face, { light: [LX, LY], color: 'rgba(255,255,255,.6)', dark: 'rgba(30,12,10,.25)', width: edge });
}
const rect = (x, y, w, h) => [[x, y], [x + w / 2, y], [x + w, y], [x + w, y + h / 2], [x + w, y + h], [x + w / 2, y + h], [x, y + h], [x, y + h / 2], [x, y]];
const rrect = (x, y, w, h, r) => { const o = [], arc = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * Math.PI / 2; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }; arc(x + w - r, y + r, -Math.PI / 2); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, Math.PI / 2); arc(x + r, y + r, Math.PI); o.push(o[0]); return o; };
const disc = (x, y, r) => circle(x, y, r, Math.max(16, Math.round(r / 3)));

// 起伏的山：top(x) 给出山脊
const ridge = (x0, x1, base, top, step = 60) => { const o = [[x0, base]]; for (let x = x0; x <= x1; x += step) o.push([x, top(x)]); o.push([x1, top(x1)], [x1, base]); return o; };

// ── 时间 ─────────────────────────────
const front = (t) => -260 + 540 * Math.max(0, t - 0.95) - 55 * Math.max(0, 1 - Math.max(0, t - 0.95)) ** 2;
const camX = (t) => keys(t, [[0, 0], [1.9, 0], [3.7, 300, ease.glide], [6.75, 720, ease.glide]]);
const GAP = [1300, 1720], DECK = 772, LAND = 3.55;

// ── 静态层（画一次缓存） ────────────────────
function sky() {
  return layer('sky', W, H, (c) => {
    c.drawImage(paper('sky', W, H, { base: '#3f86dd', grain: 12, blot: 9, fiber: 900 }), 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,50,140,.22)'); g.addColorStop(0.62, 'rgba(255,255,255,.14)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
}
function sun(c, t) {
  const x = 330, y = 210;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t * 0.12, w = 0.11;
    piece(c, [[x + Math.cos(a - w) * 130, y + Math.sin(a - w) * 130], [x + Math.cos(a) * (200 + (i % 2) * 26), y + Math.sin(a) * (200 + (i % 2) * 26)], [x + Math.cos(a + w) * 130, y + Math.sin(a + w) * 130], [x + Math.cos(a - w) * 130, y + Math.sin(a - w) * 130]], { fill: '#ffb627', lift: 6, seed: 30 + i, edge: 0.8 });
  }
  piece(c, disc(x, y, 118), { fill: '#ffd43b', lift: 14, seed: 2, torn: 9 });
}
const WA = 3900; // 世界宽
function farLayer() {
  return layer('far', 2600, H, (c) => {
    const top = (x) => 500 - 190 * Math.abs(Math.sin(x * 0.0041 + 0.6)) - 60 * Math.abs(Math.sin(x * 0.0113)) + 14 * noise(x * 0.03, 3);
    piece(c, ridge(-60, 2660, H, top, 34), { fill: '#8cc4ea', lift: 14, seed: 11, torn: 13 });
    // 雪顶
    for (const px of [280, 1010, 1780]) { let best = px, m = 1e9; for (let x = px - 240; x <= px + 240; x += 6) if (top(x) < m) { m = top(x); best = x; }
      const s = [[best - 82, m + 82], [best, m + 6], [best + 82, m + 78], [best + 46, m + 66], [best + 16, m + 92], [best - 22, m + 62], [best - 50, m + 90], [best - 82, m + 82]]; piece(c, s, { fill: '#fdfaf2', lift: 3, seed: px, wob: 2.5 }); }
  });
}
function tree(c, x, y, r, col, seed) {
  piece(c, rect(x - 7, y - r * 0.6, 14, r * 1.1), { fill: '#7a4a2b', lift: 5, seed: seed + 1, edge: 0.8 });
  piece(c, circle(x, y - r * 1.15, r, 24), { fill: col, lift: 9, seed, wob: 3.2 });
  piece(c, [[x, y - r * 1.9], [x + 3, y - r * 0.5], [x - 3, y - r * 0.5], [x, y - r * 1.9]], { fill: 'rgba(255,255,255,.35)', lift: 0, edge: 0, tex: 0, seed });
}
function hillLayer() {
  return layer('hill', 3200, H, (c) => {
    piece(c, ridge(-60, 3260, H, (x) => 640 - 95 * Math.sin(x * 0.0037 + 2) - 40 * Math.sin(x * 0.0092), 50), { fill: '#f6bd38', lift: 16, seed: 21, torn: 14 });
    for (let i = 0; i < 26; i++) { const x = 80 + i * 122 + hash(i, 4) * 60, y = 640 - 95 * Math.sin(x * 0.0037 + 2) - 40 * Math.sin(x * 0.0092) + 34 + hash(i, 5) * 40; tree(c, x, y, 26 + hash(i, 6) * 24, ['#2f7d4f', '#ef6b32', '#3b9a5b', '#d94b36'][i % 4], 100 + i * 3); }
    piece(c, ridge(-60, 3260, H, (x) => 765 - 60 * Math.sin(x * 0.0058 + 0.7) - 26 * Math.sin(x * 0.0151), 50), { fill: '#e9822f', lift: 18, seed: 23, torn: 14 });
    // 小房子
    for (const [x, col, i] of [[620, '#e4432f', 0], [1540, '#2f6fc4', 1], [2420, '#e4432f', 2]]) {
      const y = 765 - 60 * Math.sin(x * 0.0058 + 0.7) - 26 * Math.sin(x * 0.0151) + 46;
      piece(c, rect(x, y - 80, 112, 84), { fill: '#fdf3dc', lift: 9, seed: 140 + i });
      piece(c, [[x - 18, y - 76], [x + 56, y - 140], [x + 130, y - 76], [x + 56, y - 76], [x - 18, y - 76]], { fill: col, lift: 13, seed: 150 + i });
      piece(c, rect(x + 20, y - 52, 26, 30), { fill: '#3a78b8', lift: 3, seed: 160 + i }); piece(c, rect(x + 66, y - 46, 28, 50), { fill: '#8a5230', lift: 3, seed: 170 + i });
    }
  });
}
function bridgeLayer() {
  return layer('bridge', WA, H, (c) => {
    // 断口两边的桥，一段接一段，正好留出中间那一段的空
    for (let k = 1; k <= 4; k++) section(c, GAP[0] - 420 * k, 10, 40 + k);
    for (let k = 0; k <= 4; k++) section(c, GAP[1] + 420 * k, 10, 50 + k);
  });
}
// 一段桥：桥面、枕木、拱
function section(c, x, lift, seed, w = 420) {
  const top = DECK + 30, o = [[x, top], [x + w, top], [x + w, DECK + 330], [x + w - 46, DECK + 330]];
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; o.push([x + w / 2 + Math.cos(a) * (w / 2 - 46), DECK + 232 - Math.sin(a) * 150]); }
  o.push([x + 46, DECK + 330], [x, DECK + 330], [x, top]);
  piece(c, o, { fill: '#b9804d', lift, seed, edge: 1.4 });
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI, px = x + w / 2 + Math.cos(a) * (w / 2 - 30), py = DECK + 232 - Math.sin(a) * 168; piece(c, rect(px - 13, py - 11, 26, 20), { fill: '#d9a26a', lift: 2, seed: seed + i * 7, edge: 0.6 }); }
  piece(c, rect(x - 2, DECK + 18, w + 4, 30), { fill: '#8d5a34', lift: 6, seed: seed + 2, edge: 1 });
  for (let i = 0; i < w / 42; i++) piece(c, rect(x + 6 + i * 42, DECK + 4, 24, 22), { fill: '#5e3b25', lift: 3, seed: seed + 100 + i, edge: 0.6, tex: 0.6 });
  piece(c, rect(x - 2, DECK - 2, w + 4, 10), { fill: '#2f2a30', lift: 3, seed: seed + 3, edge: 0.6, tex: 0.5 });
}
function river(c, t, cx) {
  const cols = ['#2a9bd0', '#1f86bd', '#1a70a8'];
  for (let k = 0; k < 3; k++) {
    const off = -((cx * (0.55 + 0.2 * k) - t * (26 + 14 * k)) % 320);
    piece(c, ridge(off - 640, off + W + 660, H + 80, (x) => 935 + k * 48 + 13 * Math.sin((x - off) * (Math.PI / 80)), 20), { fill: cols[k], lift: 10, seed: 60 + k, torn: 8, core: '#e6f6ff' });
  }
}
function frontLayer() {
  return layer('front', 4600, H, (c) => {
    for (let i = 0; i < 44; i++) {
      const x = i * 106 + hash(i, 9) * 60, base = 1100, h = 80 + hash(i, 10) * 75;
      for (let k = 0; k < 4; k++) { const dx = (k - 1.5) * 24; piece(c, [[x + dx - 13, base], [x + dx * 2.1, base - h * (0.55 + 0.45 * hash(i, k))], [x + dx + 13, base], [x + dx - 13, base]], { fill: ['#2e8b4c', '#1f6e3f', '#45a558'][(i + k) % 3], lift: 12, seed: i * 11 + k, edge: 0.8 }); }
      if (i % 3 === 0) { const fy = base - h - 24, col = ['#ff5a5f', '#fff4e0', '#ff9bc0'][(i / 3) % 3 | 0];
        piece(c, rect(x - 4, fy + 8, 8, h), { fill: '#2e7a45', lift: 8, seed: i, edge: 0 });
        for (let p = 0; p < 6; p++) { const a = (p / 6) * 6.283; piece(c, disc(x + Math.cos(a) * 24, fy + Math.sin(a) * 24, 20), { fill: col, lift: 12, seed: i * 7 + p, wob: 2 }); }
        piece(c, disc(x, fy, 15), { fill: '#ffc727', lift: 15, seed: i }); }
    }
  });
}
function cloud(c, x, y, s, seed) {
  const o = [];
  const P = [[-130, 30], [-110, -10], [-62, -16], [-46, -56], [8, -68], [44, -34], [92, -42], [130, -4], [146, 30]];
  for (const p of P) o.push([x + p[0] * s, y + p[1] * s]);
  o.push([x + 146 * s, y + 34 * s], [x - 130 * s, y + 34 * s], o[0]);
  piece(c, o, { fill: '#fbf7ee', lift: 22, seed, torn: 7, shadow: 0.25 });
}

// ── 火车 ─────────────────────────────
function wheel(c, x, y, r, a, big) {
  piece(c, disc(x, y, r), { fill: '#23222c', lift: 7, seed: 300 + (r | 0), edge: 1.2 });
  piece(c, disc(x, y, r * 0.78), { fill: '#e8e1d2', lift: 0, seed: 301, edge: 0, tex: 0.6 });
  piece(c, disc(x, y, r * 0.68), { fill: big ? '#d8352a' : '#2c2a35', lift: 0, seed: 302, edge: 0 });
  c.save(); c.translate(x, y); c.rotate(a);
  for (let i = 0; i < (big ? 4 : 3); i++) { c.rotate(Math.PI / (big ? 4 : 3)); c.fillStyle = '#f4ede0'; c.fillRect(-r * 0.66, -r * 0.055, r * 1.32, r * 0.11); }
  c.restore();
  piece(c, disc(x, y, r * 0.2), { fill: '#f7c23c', lift: 3, seed: 303, edge: 1 });
}
function loco(c, x, y, roll) {                   // x 是车头前端，y 是轨面
  const L = x - 500;
  piece(c, rect(L + 20, y - 92, 470, 34), { fill: '#2b2933', lift: 12, seed: 201 });
  // 驾驶室
  piece(c, rect(L + 10, y - 318, 176, 228), { fill: '#e2382c', lift: 16, seed: 202 });
  piece(c, [[L - 14, y - 310], [L + 96, y - 356], [L + 210, y - 310], [L + 96, y - 318], [L - 14, y - 310]], { fill: '#2b2933', lift: 20, seed: 203 });
  piece(c, rrect(L + 36, y - 288, 120, 108, 16), { fill: '#fff1d0', lift: 2, seed: 204 });
  piece(c, rrect(L + 46, y - 278, 100, 88, 10), { fill: '#3b76c4', lift: 0, seed: 205 });
  // 司机
  piece(c, disc(L + 100, y - 230, 28), { fill: '#f2b98a', lift: 4, seed: 206 });
  piece(c, [[L + 62, y - 190], [L + 70, y - 212], [L + 100, y - 204], [L + 132, y - 212], [L + 140, y - 190], [L + 62, y - 190]], { fill: '#24406e', lift: 4, seed: 207 });
  piece(c, [[L + 70, y - 248], [L + 74, y - 268], [L + 122, y - 268], [L + 132, y - 246], [L + 70, y - 248]], { fill: '#24406e', lift: 5, seed: 208 });
  piece(c, disc(L + 112, y - 232, 4), { fill: '#27202a', lift: 0, edge: 0, tex: 0, seed: 1 });
  piece(c, rect(L + 10, y - 158, 176, 18), { fill: '#f7c23c', lift: 3, seed: 209 });
  // 锅炉
  piece(c, rrect(L + 176, y - 236, 270, 148, 46), { fill: '#e2382c', lift: 18, seed: 210 });
  piece(c, rect(L + 184, y - 214, 250, 20), { fill: 'rgba(255,255,255,.35)', lift: 0, seed: 211, edge: 0, tex: 0 });
  for (const bx of [232, 322, 408]) piece(c, rect(L + bx, y - 236, 16, 146), { fill: '#f7c23c', lift: 4, seed: 212 + bx });
  piece(c, rrect(L + 420, y - 248, 72, 170, 32), { fill: '#2b2933', lift: 14, seed: 213 });
  piece(c, disc(L + 478, y - 196, 26), { fill: '#ffd94a', lift: 8, seed: 214 });
  piece(c, disc(L + 478, y - 196, 14), { fill: '#fff7d8', lift: 0, seed: 215, edge: 0 });
  // 烟囱与气包
  piece(c, [[L + 368, y - 232], [L + 356, y - 334], [L + 436, y - 334], [L + 424, y - 232], [L + 368, y - 232]], { fill: '#2b2933', lift: 16, seed: 216 });
  piece(c, rect(L + 346, y - 354, 100, 24), { fill: '#f7c23c', lift: 20, seed: 217 });
  piece(c, [[L + 230, y - 232], [L + 238, y - 278], [L + 270, y - 292], [L + 302, y - 278], [L + 310, y - 232], [L + 230, y - 232]], { fill: '#f7c23c', lift: 10, seed: 218 });
  // 排障器
  piece(c, [[L + 468, y - 92], [L + 540, y - 8], [L + 460, y - 8], [L + 468, y - 92]], { fill: '#2b2933', lift: 14, seed: 219 });
  for (let i = 0; i < 3; i++) piece(c, [[L + 478 + i * 16, y - 72 + i * 20], [L + 484 + i * 16, y - 10], [L + 476 + i * 16, y - 10], [L + 478 + i * 16, y - 72 + i * 20]], { fill: '#f7c23c', lift: 1, seed: 220 + i, edge: 0 });
  // 轮子与连杆
  const a = roll / 66, a2 = roll / 42;
  wheel(c, L + 86, y - 66, 66, a, true); wheel(c, L + 232, y - 66, 66, a, true); wheel(c, L + 360, y - 42, 42, a2); wheel(c, L + 448, y - 42, 42, a2);
  const cr = 30, ax = Math.cos(a) * cr, ay = Math.sin(a) * cr;
  piece(c, [[L + 86 + ax - 8, y - 66 + ay - 9], [L + 232 + ax + 8, y - 66 + ay - 9], [L + 232 + ax + 8, y - 66 + ay + 9], [L + 86 + ax - 8, y - 66 + ay + 9], [L + 86 + ax - 8, y - 66 + ay - 9]], { fill: '#d9d5cc', lift: 9, seed: 240, wob: 0.5 });
  for (const wx of [86, 232]) piece(c, disc(L + wx + ax, y - 66 + ay, 9), { fill: '#2b2933', lift: 2, seed: 241, edge: 0 });
}
function car(c, x, y, roll, kind, hop) {          // x 是车尾左端
  const col = kind ? '#2f8f8a' : '#f7b733';
  piece(c, rect(x + 320, y - 82, 44, 14), { fill: '#2b2933', lift: 4, seed: 400 });
  piece(c, rect(x + 6, y - 80, 318, 30), { fill: '#2b2933', lift: 10, seed: 401 });
  if (!kind) {
    piece(c, rrect(x + 4, y - 270, 322, 196, 14), { fill: col, lift: 16, seed: 402 });
    piece(c, rrect(x - 8, y - 292, 346, 36, 16), { fill: '#d8352a', lift: 19, seed: 403 });
    for (let i = 0; i < 3; i++) {
      const wx = x + 30 + i * 98;
      piece(c, rrect(wx, y - 236, 76, 82, 12), { fill: '#fff1d0', lift: 2, seed: 404 + i });
      piece(c, rrect(wx + 7, y - 229, 62, 68, 8), { fill: '#3b76c4', lift: 0, seed: 408 + i, edge: 0 });
      const bob = 3 * Math.sin(roll / 90 + i * 1.7);
      c.save(); c.beginPath(); c.rect(wx + 7, y - 229, 62, 68); c.clip();
      piece(c, disc(wx + 38, y - 193 + bob, 18), { fill: ['#f2b98a', '#a86b48', '#f6cda4'][i], lift: 3, seed: 420 + i });
      piece(c, rrect(wx + 16, y - 176 + bob, 44, 40, 14), { fill: ['#e2382c', '#f7c23c', '#4aa85c'][i], lift: 3, seed: 430 + i });
      piece(c, disc(wx + 45, y - 195 + bob, 3), { fill: '#27202a', lift: 0, edge: 0, tex: 0, seed: 1 });
      c.restore();
    }
    piece(c, rect(x + 4, y - 132, 322, 20), { fill: '#d8352a', lift: 2, seed: 440 });
  } else {
    // 装满橙子的敞车
    for (let i = 0; i < 17; i++) { const row = i < 8 ? 0 : i < 14 ? 1 : 2, n = i - (row === 0 ? 0 : row === 1 ? 8 : 14), ox = x + 48 + n * 36 + row * 32 + hash(i, 3) * 6, oy = y - 178 - row * 30 - Math.abs(Math.sin(hop * Math.PI * 3)) * (1 - hop) * (10 + 22 * hash(i, 4)) - (i === 15 ? 260 * Math.sin(hop * Math.PI) : 0);
      piece(c, disc(ox, oy, 24), { fill: '#ff8c24', lift: 9, seed: 450 + i, wob: 1 }); piece(c, disc(ox - 8, oy - 8, 6), { fill: 'rgba(255,236,190,.85)', lift: 0, edge: 0, tex: 0, seed: i }); if (i % 4 === 1) piece(c, [[ox, oy - 22], [ox + 18, oy - 32], [ox + 8, oy - 18], [ox, oy - 22]], { fill: '#3c8d46', lift: 3, seed: i }); }
    piece(c, [[x + 4, y - 180], [x + 326, y - 180], [x + 308, y - 74], [x + 22, y - 74], [x + 4, y - 180]], { fill: col, lift: 16, seed: 470 });
    for (let i = 0; i < 4; i++) piece(c, rect(x + 40 + i * 72, y - 172, 16, 92), { fill: '#f4ead2', lift: 3, seed: 471 + i });
    piece(c, rect(x - 2, y - 188, 334, 18), { fill: '#1f6663', lift: 7, seed: 480 });
  }
  wheel(c, x + 76, y - 42, 42, roll / 42); wheel(c, x + 256, y - 42, 42, roll / 42);
}
function smoke(c, t, cx) {
  // 每隔一小段时间从烟囱里吐出一团撕出来的白纸
  for (let i = 0; i < 24; i++) {
    const t0 = 1.0 + i * 0.27, age = t - t0;
    if (age <= 0 || age > 2.4) continue;
    const x0 = front(t0) - 104, y0 = DECK - 356;
    const x = x0 - cx + 70 * age - 20 * Math.sin(age * 3 + i), y = y0 - 190 * (1 - Math.exp(-age * 1.5)) - 14 * age;
    const s = 0.86 * (0.38 + 0.82 * ease.arrive(clamp(age / 1.3))) * (1 - 0.95 * seg(age, 1.7, 2.4)) * (i % 2 ? 0.88 : 1.05);
    if (s <= 0.05) continue;
    const o = [], n = 9; for (let k = 0; k <= n * 3; k++) { const a = (k / (n * 3)) * 6.283 + age * 0.5 + i, r = 54 * s * (1 + 0.2 * Math.abs(Math.sin(a * 3.5))); o.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86]); }
    piece(c, o, { fill: '#fdfbf4', lift: 16 + 18 * clamp(age), seed: 500 + i, torn: 5, shadow: 0.24 });
  }
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 2.3, what: '纸层一片片贴上来，火车开进来', view: '全场', hero: '小火车', cam: '停', why: '先看清一层层的纸' },
    { id: 'B', from: 2.3, to: 4.0, what: '缺口上方落下一段纸桥，影子收紧', view: '主角', hero: '落下的桥和火车', cam: '跟随', why: '影子说明高度', carry: '火车' },
    { id: 'C', from: 4.0, to: 7, what: '火车驶过新桥，橙子跳起', view: '主角', hero: '小火车', cam: '跟随', why: '结果', carry: '桥和火车' },
  ],
  events: [{ t: 0.3, what: '远山贴上' }, { t: 1.3, what: '火车进场' }, { t: 2.6, what: '桥片出现' }, { t: 3.55, what: '桥片落定' }, { t: 4.6, what: '过桥' }, { t: 6, what: '驶远' }],
  async load() { sky(); farLayer(); hillLayer(); bridgeLayer(); frontLayer(); },
  draw(ctx, t) {
    const cx = camX(t);
    ctx.drawImage(sky(), 0, 0);
    // 贴上来的动作：从下面滑上来，越滑越贴近纸面
    const rise = (a, d = 700) => (1 - spring(t - a, 1.2, 0.7)) * d;
    const paste = (a) => 1 - clamp(spring(t - a, 1.2, 0.7));
    const put = (img, x, a, d) => {
      const dy = rise(a, d), up = paste(a);
      ctx.save();
      if (up > 0.02) { ctx.shadowColor = 'rgba(15,18,45,.35)'; ctx.shadowBlur = 40 * up; ctx.shadowOffsetX = 70 * up; ctx.shadowOffsetY = 90 * up; }
      ctx.drawImage(img, x, dy); ctx.restore();
    };
    ctx.save(); ctx.translate(0, 0);
    sun(ctx, t);
    cloud(ctx, 840 - cx * 0.08 + t * 14, 160, 1.15, 71); cloud(ctx, 1450 - cx * 0.11 + t * 20, 300, 0.82, 72); cloud(ctx, 2150 - cx * 0.11 + t * 15, 190, 1, 73);
    ctx.restore();
    put(farLayer(), -40 - cx * 0.16, 0.06, 760);
    put(hillLayer(), -60 - cx * 0.42, 0.36, 700);
    ctx.save(); ctx.translate(0, rise(0.6, 260)); river(ctx, t, cx); ctx.restore();
    put(bridgeLayer(), -cx, 0.74, 620);
    // 缺的那段桥：从上面放下来，越近影子越实
    const show = t > 2.15;
    if (show) {
      const p = seg(t, 2.45, LAND, ease.leave), a = t - LAND;
      let y = lerp(-520, 0, p) - 260 * (1 - seg(t, 2.15, 2.55, ease.arrive)) , lift = lerp(95, 10, p);
      let rot = lerp(-0.11, 0, seg(t, 2.6, LAND, ease.move)) + 0.025 * Math.sin(t * 6) * (1 - p);
      if (a > 0) { y = -20 * Math.abs(Math.sin(a * 14)) * Math.exp(-a * 9); lift = 10; rot = 0.01 * Math.sin(a * 22) * Math.exp(-a * 7); }
      // 车从上面压过时桥面微微沉一下
      const over = [0, 366, 732].reduce((s, d) => s + Math.exp(-(((front(t) - 200 - d - (GAP[0] + GAP[1]) / 2) / 150) ** 2)), 0);
      y += 9 * Math.min(1.2, over);
      const mx = (GAP[0] + GAP[1]) / 2 - cx;
      ctx.save(); ctx.translate(mx, DECK + 160 + y); ctx.rotate(rot); ctx.translate(-mx, -(DECK + 160));
      ctx.save(); ctx.shadowColor = 'rgba(20,22,48,.42)'; ctx.shadowBlur = lift * 0.55; ctx.shadowOffsetX = lift * 1.6; ctx.shadowOffsetY = lift * 2.1;
      const img = layer('seg', 460, 420, (c) => { c.translate(20 - GAP[0], -DECK + 40); section(c, GAP[0], 4, 900, GAP[1] - GAP[0]); });
      ctx.drawImage(img, GAP[0] - cx - 20, DECK - 40); ctx.restore();
      ctx.restore();
    }
    // 落定那一下扬起的纸屑
    const da = t - LAND;
    if (da > 0 && da < 0.9) for (let i = 0; i < 22; i++) {
      const side = i % 2 ? 1 : -1, x = (side > 0 ? GAP[1] : GAP[0]) - cx + side * 180 * hash(i, 1) * ease.arrive(clamp(da / 0.6)), y = DECK - 10 - (90 + 120 * hash(i, 2)) * da + 260 * da * da;
      const s = 9 + 11 * hash(i, 3), r = da * 9 * (hash(i, 4) - 0.5);
      ctx.globalAlpha = 1 - seg(da, 0.5, 0.9);
      piece(ctx, [[x + Math.cos(r) * s, y + Math.sin(r) * s], [x + Math.cos(r + 2.2) * s, y + Math.sin(r + 2.2) * s], [x + Math.cos(r + 4.3) * s, y + Math.sin(r + 4.3) * s], [x + Math.cos(r) * s, y + Math.sin(r) * s]], { fill: ['#f7b733', '#b9804d', '#fbf5e8'][i % 3], lift: 8, seed: i });
      ctx.globalAlpha = 1;
    }
    // 火车
    const f = front(t), roll = f, bob = (d) => 2.2 * Math.sin((f - d) / 34);
        const hop2 = clamp((f - 2440) / 420);      // 装橙子的车碾过接缝，一颗橙子蹦起来又落回去
    ctx.save(); ctx.translate(-cx, 0);
    car(ctx, f - 1232, DECK + bob(900), roll, 1, hop2);
    car(ctx, f - 866, DECK + bob(550), roll, 0, 0);
    loco(ctx, f, DECK + bob(0), roll);
    ctx.restore();
    smoke(ctx, t, cx);
    put(frontLayer(), -200 - cx * 1.3, 0.96, 340);
    grain(ctx, t, W, H, { a: 0.028 });
  },
};
