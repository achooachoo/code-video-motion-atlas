// 055 分布与热力演变：野餐布上的蚂蚁就是数据。橙子滚过来撞翻果酱罐，蚁群从饼干迁到果酱，
// 固定网格按采样时刻数蚂蚁，同一套色阶，热点从左边移到右边。
import { seg, ease, keys, clamp, lerp, hash, noise, spring, text, layer } from '/kit/lib.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, DUR = 6.2;
const CELL = 128, GX = 0, GY = 28, COLS = 15, ROWS = 8;
const COOKIE = [420, 512], JAM = [1310, 570], HIT = 1.2;
const SAMPLES = [0.35, 1.15, 2.0, 2.6, 3.2, 3.8, 4.4, 5.0];
const CLOCK = ['14:00', '14:02', '14:04', '14:06', '14:08', '14:10', '14:12', '14:14'];
const LV = [1, 3, 6, 10], HEAT = ['#ffe94d', '#ffab1f', '#f7551b', '#cc0f36'], LABEL = ['1–2', '3–5', '6–9', '10+'];
const level = (n) => LV.filter((v) => n >= v).length;

// ── 蚂蚁 ────────────────────────────────────────────────
const N = 200;
const ants = Array.from({ length: N }, (_, i) => {
  const a = hash(i, 1) * TAU, r = 52 + 196 * hash(i, 2) ** 0.85;
  const b = hash(i, 3) * TAU, q = 100 + 132 * hash(i, 4) ** 1.2;
  const stay = hash(i, 5) < 0.11;
  return {
    h: [COOKIE[0] + Math.cos(a) * r, COOKIE[1] + Math.sin(a) * r * 0.92],
    e: [JAM[0] - 40 + Math.cos(b) * q * 1.12, JAM[1] + Math.sin(b) * q * 0.82],
    d: stay ? 99 : 1.62 + 2.05 * (r / 230) * 0.55 + 1.25 * hash(i, 6), T: 1.05 + 0.55 * hash(i, 7),
    lane: (hash(i, 8) - 0.5), s: 0.82 + 0.4 * hash(i, 9), ph: hash(i, 10) * TAU,
  };
});
const where = (a, i, t) => {
  const mill = (p, k) => [p[0] + noise(t * 1.6 + i * 3.1, k, 3) * 24, p[1] + noise(t * 1.6 + i * 5.7, k, 9) * 24];
  if (t <= a.d) return mill(a.h, 1);
  const u = clamp((t - a.d) / a.T), v = u * u * (3 - 2 * u) * 0.6 + u * 0.4;
  const c1 = [760, 470 + a.lane * 120], c2 = [990, 660 + a.lane * 120], w = 1 - v;
  const x = w * w * w * a.h[0] + 3 * w * w * v * c1[0] + 3 * w * v * v * c2[0] + v * v * v * a.e[0];
  const y = w * w * w * a.h[1] + 3 * w * w * v * c1[1] + 3 * w * v * v * c2[1] + v * v * v * a.e[1];
  const m0 = mill(a.h, 1), m1 = mill(a.e, 2), j = Math.sin(Math.PI * u) * Math.sin(u * 22 + a.ph) * 7;
  return [x + (m0[0] - a.h[0]) * (1 - v) + (m1[0] - a.e[0]) * v, y + (m0[1] - a.h[1]) * (1 - v) + (m1[1] - a.e[1]) * v + j];
};
const drawAnt = (g, x, y, ang, s, walk) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.strokeStyle = '#2a1509'; g.lineWidth = 2.1; g.lineCap = 'round';
  for (let k = -1; k <= 1; k++) for (const side of [-1, 1]) {
    const swing = Math.sin(walk + (k + side > 0 ? 0 : Math.PI)) * 4;
    g.beginPath(); g.moveTo(k * 3, side * 2); g.lineTo(k * 6 + swing * 0.5, side * 9); g.lineTo(k * 10 + swing, side * 14); g.stroke();
  }
  g.lineWidth = 1.6; for (const side of [-1, 1]) { g.beginPath(); g.moveTo(12, side * 2); g.quadraticCurveTo(19, side * 4, 21, side * 10 + Math.sin(walk * 0.6 + side) * 2); g.stroke(); }
  g.fillStyle = '#33190b';
  g.beginPath(); g.ellipse(-9, 0, 9.5, 6.8, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(2, 0, 5, 3.6, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(10, 0, 5.6, 5, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,220,190,.55)'; g.beginPath(); g.ellipse(-11, -2.4, 3.6, 1.8, -0.3, 0, TAU); g.fill();
  g.restore();
};

// ── 布和吃的 ─────────────────────────────────────────────
const cloth = (g) => {
  g.fillStyle = '#eef6fb'; g.fillRect(0, 0, W, H);
  const s = 84;
  g.fillStyle = 'rgba(96,170,220,.22)';
  for (let x = 10; x < W; x += s * 2) g.fillRect(x, 0, s, H);
  for (let y = 24; y < H; y += s * 2) g.fillRect(0, y, W, s);
  for (let x = 0; x < W; x += 5) { g.fillStyle = `rgba(255,255,255,${0.1 + 0.2 * hash(x, 1)})`; g.fillRect(x, 0, 2, H); }
  for (let y = 0; y < H; y += 5) { g.fillStyle = `rgba(60,100,140,${0.012 + 0.04 * hash(y, 2)})`; g.fillRect(0, y, W, 2); }
  for (const [x, y, a, w] of [[500, 0, 0.5, 150], [1350, 1080, -0.7, 190], [1800, 200, 0.2, 120]]) {
    g.save(); g.translate(x, y); g.rotate(a); const f = g.createLinearGradient(-w, 0, w, 0); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.4, 'rgba(255,255,255,.55)'); f.addColorStop(0.6, 'rgba(60,100,140,.12)'); f.addColorStop(1, 'rgba(60,100,140,0)'); g.fillStyle = f; g.fillRect(-w, -900, 2 * w, 1800); g.restore();
  }
};
const shadow = (g, draw, a = 0.3, dx = 14, dy = 20, blur = 10) => { g.save(); g.shadowColor = `rgba(40,60,90,${a})`; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy; draw(); g.restore(); };
const wobbly = (g, x, y, r, seed, wob, sx = 1, sy = 1) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, k = 1 + wob * noise(Math.cos(a) * 2.4, Math.sin(a) * 2.4, seed); const px = x + Math.cos(a) * r * k * sx, py = y + Math.sin(a) * r * k * sy; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
const cookie = (g) => {
  const [x, y] = COOKIE;
  const body = () => { g.beginPath(); g.arc(x, y, 142, -0.25, TAU - 0.95); g.quadraticCurveTo(x + 76, y - 92, x + 104, y - 70); g.quadraticCurveTo(x + 76, y - 46, x + 112, y - 36); g.quadraticCurveTo(x + 104, y - 10, x + 137, y - 35); g.closePath(); };
  shadow(g, () => { body(); const f = g.createRadialGradient(x - 50, y - 60, 20, x, y, 160); f.addColorStop(0, '#f3c57a'); f.addColorStop(0.65, '#dc9a48'); f.addColorStop(1, '#a9641f'); g.fillStyle = f; g.fill(); });
  g.save(); body(); g.clip();
  for (let i = 0; i < 700; i++) { g.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,225,160,.5)' : 'rgba(130,70,20,.35)'; g.beginPath(); g.arc(x + (hash(i, 2) - 0.5) * 290, y + (hash(i, 3) - 0.5) * 290, 1 + 3 * hash(i, 4), 0, TAU); g.fill(); }
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 24 + 100 * hash(i, 6), cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r, s = 13 + 9 * hash(i, 7); shadow(g, () => { wobbly(g, cx, cy, s, i + 3, 0.35); g.fillStyle = '#4a2410'; g.fill(); }, 0.45, 3, 4, 3); g.fillStyle = 'rgba(255,200,150,.45)'; g.beginPath(); g.ellipse(cx - s * 0.3, cy - s * 0.35, s * 0.35, s * 0.2, -0.5, 0, TAU); g.fill(); }
  g.restore();
  for (let i = 0; i < 26; i++) { const a = hash(i, 11) * TAU, r = 165 + 80 * hash(i, 12); shadow(g, () => { wobbly(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, 4 + 9 * hash(i, 13) ** 2, i + 20, 0.6); g.fillStyle = '#d5913f'; g.fill(); }, 0.35, 4, 6, 3); }
};
const orange = (g, t) => {
  if (t < 0.45) return;
  const p = seg(t, 0.45, HIT, ease.leave), q = seg(t, HIT, HIT + 1.0, ease.arrive);
  const x = lerp(1990, 1600, p) + q * 30, y = lerp(120, 470, p) - q * 190, rot = -(p * 6 + q * 3);
  shadow(g, () => { const f = g.createRadialGradient(x - 26, y - 30, 8, x, y, 82); f.addColorStop(0, '#ffd27a'); f.addColorStop(0.45, '#ff9a1c'); f.addColorStop(1, '#d9660a'); g.fillStyle = f; g.beginPath(); g.arc(x, y, 76, 0, TAU); g.fill(); }, 0.34, 22, 30, 16);
  for (let i = 0; i < 170; i++) { const a = hash(i, 71) * TAU + rot, r = Math.sqrt(hash(i, 72)) * 70; g.fillStyle = i % 2 ? 'rgba(160,70,0,.28)' : 'rgba(255,220,150,.4)'; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 0, TAU); g.fill(); }
  g.fillStyle = '#5a7a22'; g.beginPath(); g.arc(x + Math.cos(rot) * 38, y + Math.sin(rot) * 38, 9, 0, TAU); g.fill();
};
const jar = (g, t) => {
  const fall = seg(t, HIT, HIT + 0.24, ease.leave), bounce = t > HIT + 0.24 ? Math.abs(Math.sin((t - HIT - 0.24) * 18)) * Math.exp(-(t - HIT - 0.24) * 8) * 0.14 : 0;
  const lay = fall - bounce;
  // 果酱摊开
  const u = seg(t, HIT + 0.2, HIT + 2.0, (p) => 1 - (1 - p) ** 2.4);
  if (u > 0) {
    const cx = lerp(1455, JAM[0], u), cy = JAM[1];
    shadow(g, () => { wobbly(g, cx, cy, 24 + 130 * u, 5, 0.34, 1.12, 0.8); const f = g.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, 170); f.addColorStop(0, '#e8213b'); f.addColorStop(0.75, '#b8062a'); f.addColorStop(1, '#860420'); g.fillStyle = f; g.fill(); }, 0.25, 6, 9, 6);
    g.strokeStyle = 'rgba(255,200,200,.8)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.ellipse(cx - 14 * u, cy - 12 * u, 100 * u, 62 * u, 0, 3.5, 4.55); g.stroke(); g.beginPath(); g.ellipse(cx, cy, 118 * u, 80 * u, 0, 0.45, 0.8); g.stroke();
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,214,140,.75)'; g.beginPath(); g.ellipse(cx + (hash(i, 81) - 0.5) * 210 * u, cy + (hash(i, 82) - 0.5) * 130 * u, 3, 2, hash(i, 83) * 3, 0, TAU); g.fill(); }
  }
  // 罐子：立着是一个圆盖子，倒下是一只横着的玻璃罐
  const bx = 1580, by = 570, len = lerp(20, 200, lay), ang = lerp(0, 0.06, lay);
  g.save(); g.translate(bx, by); g.rotate(ang);
  shadow(g, () => { g.beginPath(); g.roundRect(-len / 2 - 4, -82, len + 8, 164, lerp(82, 34, lay)); g.fillStyle = 'rgba(214,240,246,.92)'; g.fill(); }, 0.36, lerp(34, 14, lay), lerp(46, 20, lay), 14);
  g.beginPath(); g.roundRect(-len / 2 + 8, -70, Math.max(4, len - 16), 140, lerp(70, 24, lay)); g.fillStyle = '#b90a2c'; g.fill();
  if (lay > 0.4) {
    g.globalAlpha = seg(lay, 0.4, 1);
    g.fillStyle = '#fff6e2'; g.fillRect(-28, -76, 80, 152); g.fillStyle = '#e0364c'; g.beginPath(); g.arc(12, 0, 24, 0, TAU); g.fill(); g.fillStyle = '#4f9a3b'; g.beginPath(); g.ellipse(12, -24, 14, 6, 0.3, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.roundRect(-len / 2 + 14, -64, len - 34, 15, 8); g.fill();
    g.strokeStyle = 'rgba(120,180,195,.9)'; g.lineWidth = 7; for (const x of [-len / 2 + 4, -len / 2 + 18]) { g.beginPath(); g.moveTo(x, -70); g.lineTo(x, 70); g.stroke(); }
    g.globalAlpha = 1;
  }
  g.restore();
  // 盖子：撞开后滚到下面
  const l = seg(t, HIT + 0.08, HIT + 0.8, ease.arrive), lx = lerp(1580, 1690, l), ly = lerp(570, 800, l);
  shadow(g, () => { g.fillStyle = '#e8364a'; g.beginPath(); g.arc(lx, ly, 74, 0, TAU); g.fill(); }, 0.32, lerp(34, 8, l), lerp(46, 12, l), 8);
  g.save(); g.beginPath(); g.arc(lx, ly, 66, 0, TAU); g.clip(); g.translate(lx, ly); g.rotate(l * 4); g.fillStyle = '#fff'; for (let k = -3; k <= 3; k++) { g.globalAlpha = 0.45; g.fillRect(k * 36 - 9, -80, 18, 160); g.fillRect(-80, k * 36 - 9, 160, 18); } g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.beginPath(); g.arc(lx, ly, 66, 3.5, 4.7); g.stroke();
};

// ── 热力格 ──────────────────────────────────────────────
let counts;
const heat = (g, t) => {
  let k = 0; while (k < SAMPLES.length - 1 && t >= SAMPLES[k + 1]) k++;
  if (t < SAMPLES[0]) return;
  const x = k ? seg(t, SAMPLES[k], SAMPLES[k] + 0.18, ease.glide) : seg(t, SAMPLES[0], SAMPLES[0] + 0.25);
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const now = level(counts[k][r * COLS + c]), was = k ? level(counts[k - 1][r * COLS + c]) : 0;
    const X = GX + c * CELL + 4, Y = GY + r * CELL + 4;
    for (const [lv, al] of was === now ? [[now, k ? 1 : x]] : [[was, 1 - x], [now, x]]) {
      if (!lv || al <= 0) continue;
      g.globalAlpha = 0.8 * al; g.fillStyle = HEAT[lv - 1]; g.beginPath(); g.roundRect(X, Y, CELL - 8, CELL - 8, 14); g.fill();
    }
    g.globalAlpha = 1;
  }
  // 网格线
  g.strokeStyle = 'rgba(40,100,150,.22)'; g.lineWidth = 2;
  for (let c = 0; c <= COLS; c++) { g.beginPath(); g.moveTo(GX + c * CELL, GY); g.lineTo(GX + c * CELL, GY + ROWS * CELL); g.stroke(); }
  for (let r = 0; r <= ROWS; r++) { g.beginPath(); g.moveTo(0, GY + r * CELL); g.lineTo(W, GY + r * CELL); g.stroke(); }
};
const card = (g, x, y, w, h) => { shadow(g, () => { g.beginPath(); g.roundRect(x, y, w, h, 30); g.fillStyle = '#ffffff'; g.fill(); }, 0.3, 8, 12, 18); };

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 1.2, what: '蚁群围着饼干，第一张热力图', view: '全场', hero: '蚁群和热力格', cam: '停', why: '先认住热点在左边' },
    { id: 'B', from: 1.2, to: 3.2, what: '橙子撞翻果酱罐，蚂蚁开始搬家', view: '全场', hero: '蚁群', cam: '停', why: '热点为什么会动', carry: '同一批蚂蚁' },
    { id: 'C', from: 3.2, to: DUR, what: '热点移到果酱上', view: '全场', hero: '热力格', cam: '停', why: '结果', carry: '同一套色阶' },
  ],
  events: [{ t: HIT, what: '撞翻' }, ...SAMPLES.map((t, i) => ({ t, what: '第' + (i + 1) + '次采样' }))],
  async load() {
    layer('cloth', W, H, cloth);
    counts = SAMPLES.map((t) => { const g = new Array(COLS * ROWS).fill(0); ants.forEach((a, i) => { const [x, y] = where(a, i, t), c = Math.floor((x - GX) / CELL), r = Math.floor((y - GY) / CELL); if (c >= 0 && c < COLS && r >= 0 && r < ROWS) g[r * COLS + c]++; }); return g; });
  },
  draw(ctx, t) {
    ctx.drawImage(layer('cloth', W, H, cloth), 0, 0);
    ctx.save(); ctx.translate(990, 500); ctx.scale(1.15, 1.15); ctx.translate(-960, -540);
    heat(ctx, t);
    cookie(ctx);
    jar(ctx, t);
    // 蚂蚁：先画影子再画身体
    const list = ants.map((a, i) => { const p = where(a, i, t), q = where(a, i, t + 0.04), d = Math.hypot(q[0] - p[0], q[1] - p[1]); return { a, p, ang: Math.atan2(q[1] - p[1], q[0] - p[0]), walk: (t * (14 + Math.min(20, d * 3)) + a.ph) }; });
    ctx.fillStyle = 'rgba(40,40,70,.24)';
    for (const o of list) { ctx.beginPath(); ctx.ellipse(o.p[0] + 6, o.p[1] + 9, 15 * o.a.s, 7 * o.a.s, o.ang, 0, TAU); ctx.fill(); }
    for (const o of list) drawAnt(ctx, o.p[0], o.p[1], o.ang, o.a.s * 1.12, o.walk);
    orange(ctx, t);
    ctx.restore();
    // 图例和时刻
    card(ctx, 516, 938, 910, 116);
    text(ctx, '每格蚂蚁数', 552, 1014, { size: 48, weight: 900, fill: '#21405c' });
    HEAT.forEach((c, i) => { const x = 816 + i * 148; ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, 962, 136, 68, 14); ctx.fill(); text(ctx, LABEL[i], x + 68, 1014, { size: 50, weight: 900, fill: i > 1 ? '#ffffff' : '#2a2a20', align: 'center' }); });
    let k = 0; while (k < SAMPLES.length - 1 && t >= SAMPLES[k + 1]) k++;
    const pop = 1 + 0.1 * Math.sin(Math.PI * clamp((t - SAMPLES[k]) / 0.22));
    card(ctx, 56, 940, 300, 112);
    ctx.save(); ctx.translate(206, 1020); ctx.scale(pop, pop); text(ctx, CLOCK[k], 0, 0, { size: 72, weight: 900, fill: '#c2183c', align: 'center' }); ctx.restore();
  },
};
