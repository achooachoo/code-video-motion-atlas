// 056 路线推进：路线就是一道针脚。针带着黄线沿海岸缝过去，缝到哪，那个地方才绣出来、挂上名字。
import { seg, ease, keys, clamp, lerp, hash, noise, spring, text, layer, smooth } from '/kit/lib.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, DUR = 6.4;
const HOOP = { x: 960, y: 548, rx: 860, ry: 492 };

// ── 路线：按长度取点 ─────────────────────────────────────
const CTRL = [[345, 760], [455, 706], [540, 748], [640, 700], [690, 600], [800, 575], [890, 640], [990, 628], [1060, 540], [1110, 445], [1220, 420], [1290, 490], [1400, 505], [1470, 440], [1490, 340], [1545, 296]];
const cr = (p, i, u) => { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };
const PTS = []; for (let i = 0; i < CTRL.length - 1; i++) for (let j = 0; j < 40; j++) PTS.push(cr(CTRL, i, j / 40)); PTS.push(CTRL.at(-1));
const LEN = [0]; for (let i = 1; i < PTS.length; i++) LEN.push(LEN[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1]));
const TOTAL = LEN.at(-1);
const at = (s) => { s = clamp(s, 0, TOTAL); let lo = 1, hi = LEN.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (LEN[m] < s) lo = m + 1; else hi = m; } const a = PTS[lo - 1], b = PTS[lo], p = (s - LEN[lo - 1]) / (LEN[lo] - LEN[lo - 1] || 1); return [lerp(a[0], b[0], p), lerp(a[1], b[1], p), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const sOf = (idx) => LEN[idx * 40] ?? TOTAL;
const STOPS = [{ name: '旧渔港', s: 0 }, { name: '白石阶', s: sOf(5) }, { name: '风杉坡', s: sOf(9) }, { name: '雾岬灯塔', s: TOTAL }];
// 时间表：匀速缝，到一处停 0.3 秒
const SPEED = TOTAL / 3.7, PLAN = []; let clock = 0.55;
STOPS.forEach((p, i) => { if (i) clock += (p.s - STOPS[i - 1].s) / SPEED; p.t = clock; PLAN.push([clock, p.s]); clock += i ? 0.3 : 0.25; PLAN.push([clock, p.s]); });
const dist = (t) => { if (t <= PLAN[1][0]) return 0; for (let i = 2; i < PLAN.length; i++) if (t < PLAN[i][0]) return lerp(PLAN[i - 1][1], PLAN[i][1], (t - PLAN[i - 1][0]) / (PLAN[i][0] - PLAN[i - 1][0])); return TOTAL; };

// ── 线：一针就是一段有光泽的线，压出影子 ───────────────────────
const stitch = (g, x0, y0, x1, y1, w, color, hi = 'rgba(255,255,255,.55)') => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(5,10,30,.42)'; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + 3, y0 + 5); g.lineTo(x1 + 3, y1 + 5); g.stroke();
  g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(x0 + nx * w * 0.28, y0 + ny * w * 0.28); g.lineTo(x1 + nx * w * 0.28, y1 + ny * w * 0.28); g.stroke();
  g.strokeStyle = hi; g.lineWidth = w * 0.22; g.beginPath(); g.moveTo(x0 - nx * w * 0.2, y0 - ny * w * 0.2); g.lineTo(x1 - nx * w * 0.2, y1 - ny * w * 0.2); g.stroke();
};
// 缎面绣：在形状里排满斜线，u 是绣了多少
const satin = (g, path, box, color, ang, u = 1, step = 9, hi) => {
  if (u <= 0) return;
  const [x, y, w, h] = box, cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) / 2 + 6, c = Math.cos(ang), s = Math.sin(ang), n = Math.ceil((2 * R) / step);
  g.save(); g.shadowColor = 'rgba(5,10,30,.5)'; g.shadowBlur = 5; g.shadowOffsetX = 4; g.shadowOffsetY = 6; g.globalAlpha = u; g.fillStyle = color; g.fill(path); g.restore();
  g.save(); g.clip(path);
  for (let i = 0; i < Math.ceil(n * u); i++) { const o = -R + i * step; stitch(g, cx + c * -R - s * o, cy + s * -R + c * o, cx + c * R - s * o, cy + s * R + c * o, step * 1.02, color, hi); }
  g.restore();
};
const P = (pts, close = true) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); if (close) p.closePath(); return p; };
const dashed = (g, pts, dash, gap, w, color) => { let acc = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = -acc; while (s < d) { const s0 = Math.max(0, s), s1 = Math.min(d, s + dash); if (s1 - s0 > 3) stitch(g, a[0] + ((b[0] - a[0]) * s0) / d, a[1] + ((b[1] - a[1]) * s0) / d, a[0] + ((b[0] - a[0]) * s1) / d, a[1] + ((b[1] - a[1]) * s1) / d, w, color); s += dash + gap; } acc = (acc + d) % (dash + gap); } };

// ── 牛仔布、海和陆 ──────────────────────────────────────
const denim = (g, base, light) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.lineCap = 'butt';
  for (let k = -H; k < W; k += 7) { g.strokeStyle = `rgba(150,180,230,${0.1 + 0.16 * hash(k, 3)})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(k, 0); g.lineTo(k + H * 0.62, H); g.stroke(); g.strokeStyle = 'rgba(8,16,46,.24)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(k + 3.5, 0); g.lineTo(k + 3.5 + H * 0.62, H); g.stroke(); }
  for (let i = 0; i < 9000; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; g.fillStyle = hash(i, 4) > 0.55 ? `rgba(${light},${0.12 + 0.3 * hash(i, 5)})` : 'rgba(6,12,40,.3)'; g.fillRect(x, y, 2 + 9 * hash(i, 6) ** 3, 2); }
};
const coast = [[60, 960], [300, 872], [420, 838], [520, 868], [660, 815], [760, 720], [880, 742], [1000, 730], [1100, 672], [1190, 560], [1280, 582], [1420, 598], [1540, 520], [1610, 420], [1700, 330], [1900, 280]];
const COAST = []; for (let i = 0; i < coast.length - 1; i++) for (let j = 0; j < 14; j++) COAST.push(cr(coast, i, j / 14));
const base = (g) => {
  denim(g, '#2b4a86', '190,212,250');
  const hoop = () => { g.beginPath(); g.ellipse(HOOP.x, HOOP.y, HOOP.rx, HOOP.ry, 0, 0, TAU); };
  g.save(); g.fillStyle = 'rgba(3,8,30,.3)'; g.fillRect(0, 0, W, H); g.restore();
  g.save(); hoop(); g.clip();
  denim(g, '#35599c', '205,224,255');
  // 海：右下方一片浅色的绣面
  const sea = new Path2D(); COAST.forEach((q, i) => (i ? sea.lineTo(...q) : sea.moveTo(...q))); sea.lineTo(1900, 1100); sea.lineTo(60, 1100); sea.closePath();
  g.fillStyle = 'rgba(56,168,196,.62)'; g.fill(sea);
  g.save(); g.clip(sea);
  for (let row = 0; row < 26; row++) { const y = 300 + row * 34; for (let x = -40 + (row % 2) * 60; x < W; x += 128) { const xx = x + 40 * hash(x, row); stitch(g, xx, y, xx + 25, y - 9, 7, '#9fe0ea'); stitch(g, xx + 30, y - 9, xx + 56, y, 7, '#9fe0ea'); } }
  g.restore();
  // 海岸线：两道白色链绣
  dashed(g, COAST, 24, 7, 12, '#f6f1e4');
  dashed(g, COAST.map(([x, y]) => [x + 6, y + 30]), 12, 16, 7, '#d9f2f2');
  // 陆地上的草结和山
  for (let i = 0; i < 260; i++) { const x = 120 + hash(i, 21) * 1500, y = 80 + hash(i, 22) * 660; let ok = true; for (let k = 0; k < PTS.length; k += 8) if (Math.hypot(PTS[k][0] - x, PTS[k][1] - y) < 85) ok = false; for (let k = 0; k < COAST.length; k += 3) if (Math.hypot(COAST[k][0] - x, COAST[k][1] - y) < 40 || (Math.abs(COAST[k][0] - x) < 30 && y > COAST[k][1])) ok = false; if (!ok) continue; const c = hash(i, 23) > 0.5 ? '#8fce6a' : '#5faa5a'; for (const dx of [-9, 0, 9]) stitch(g, x + dx * 0.4, y, x + dx, y - 16 - (dx ? 0 : 6), 5, c); }
  for (const [x, y, s] of [[620, 330, 1.25], [820, 300, 0.9], [360, 440, 1]]) { for (let k = 0; k < 3; k++) { const q = []; for (let i = 0; i <= 20; i++) { const u = i / 20; q.push([x + (u - 0.5) * (300 - k * 76) * s, y - Math.sin(u * Math.PI) ** 1.4 * (130 - k * 40) * s + k * 6]); } dashed(g, q, 18, 8, 7, ['#c9d8f2', '#e8eefb', '#ffffff'][k]); } }
  g.restore();
  // 绣绷
  g.save(); g.shadowColor = 'rgba(0,5,25,.6)'; g.shadowBlur = 36; g.shadowOffsetX = -18; g.shadowOffsetY = 24;
  g.lineWidth = 46; g.strokeStyle = '#d9a05b'; hoop(); g.stroke(); g.restore();
  for (let k = -3; k <= 3; k++) { g.lineWidth = 2 + 2 * hash(k + 5, 8); g.strokeStyle = `rgba(122,70,26,${0.3 + 0.3 * hash(k + 5, 9)})`; g.beginPath(); g.ellipse(HOOP.x, HOOP.y, HOOP.rx + k * 6, HOOP.ry + k * 6, 0, 0, TAU); g.stroke(); }
  g.lineWidth = 7; g.strokeStyle = 'rgba(255,236,196,.85)'; g.beginPath(); g.ellipse(HOOP.x, HOOP.y, HOOP.rx + 15, HOOP.ry + 15, 0, -1.45, -0.1); g.stroke();
  g.fillStyle = '#c99250'; g.beginPath(); g.roundRect(900, 30, 120, 44, 10); g.fill(); g.fillStyle = '#b9c2cc'; g.beginPath(); g.roundRect(938, 6, 44, 30, 8); g.fill();
};

// ── 四处地点的小绣样 ─────────────────────────────────────
const art = [
  // 旧渔港：一条红船
  (g, u) => { const x = 300, y = 850; satin(g, P([[x - 100, y], [x + 100, y], [x + 64, y + 50], [x - 68, y + 50]]), [x - 100, y, 200, 50], '#e0442f', 0.12, clamp(u * 2)); satin(g, P([[x + 6, y - 110], [x + 82, y - 10], [x + 6, y - 10]]), [x, y - 110, 90, 100], '#fbf6e8', -0.9, clamp(u * 2 - 0.5)); satin(g, P([[x - 6, y - 92], [x - 64, y - 10], [x - 6, y - 10]]), [x - 70, y - 92, 70, 82], '#ffd34a', 0.9, clamp(u * 2 - 0.7)); if (u > 0.3) stitch(g, x, y, x, y - 116, 9, '#7a4a2a'); },
  // 白石阶
  (g, u) => { for (let i = 0; i < 5; i++) { const x = 696 + i * 27, y = 560 - i * 25; if (u * 5 > i) satin(g, P([[x, y], [x + 78, y], [x + 78, y + 24], [x, y + 24]]), [x, y, 78, 24], i % 2 ? '#f4f1e8' : '#dfe4ea', 1.2, clamp(u * 5 - i), 7); } },
  // 风杉坡：三棵被风吹斜的杉树
  (g, u) => { [[1038, 378, 1], [1102, 352, 1.3], [1170, 376, 0.9]].forEach(([x, y, k], i) => { const v = clamp(u * 2.2 - i * 0.4); if (v <= 0) return; stitch(g, x, y + 8, x + 3, y - 30 * k, 11, '#7a4a2a'); for (let j = 0; j < 3; j++) { const yy = y - 18 * k - j * 30 * k, w = (48 - j * 11) * k; satin(g, P([[x - w, yy], [x + w * 0.8, yy - 6], [x + 20 * k + j * 5, yy - 48 * k]]), [x - w, yy - 50 * k, w * 2 + 30, 56 * k], j % 2 ? '#3f9b4f' : '#2f7f45', -1.1, clamp(v * 3 - j * 0.7), 7); } }); },
  // 灯塔
  (g, u) => { const x = 1545, y = 282; const body = P([[x - 42, y], [x - 26, y - 150], [x + 26, y - 150], [x + 42, y]]); satin(g, body, [x - 42, y - 150, 84, 150], '#f7f3e8', 0.02, clamp(u * 2.2), 8); g.save(); g.clip(body); for (const yy of [y - 112, y - 50]) satin(g, P([[x - 50, yy], [x + 50, yy], [x + 50, yy + 30], [x - 50, yy + 30]]), [x - 50, yy, 100, 30], '#e0442f', 1.45, clamp(u * 2.2 - 0.5), 7); g.restore(); satin(g, P([[x - 24, y - 150], [x + 24, y - 150], [x + 24, y - 188], [x - 24, y - 188]]), [x - 24, y - 188, 48, 38], '#ffd94a', 0.8, clamp(u * 2.2 - 0.9), 7); satin(g, P([[x - 36, y - 186], [x + 36, y - 186], [x, y - 222]]), [x - 36, y - 222, 72, 36], '#c2321f', -0.4, clamp(u * 2.2 - 1.1), 7); },
];
const LABEL = [[505, 930], [838, 700], [968, 268], [1282, 180]];
const patch = (g, name, x, y, t, t0) => {
  const k = spring(t - t0, 2.6, 0.6); if (t < t0) return;
  const w = name.length * 58 + 70;
  g.save(); g.translate(x, y); g.rotate((hash(x, y) - 0.5) * 0.09); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
  g.save(); g.shadowColor = 'rgba(3,8,30,.55)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 10; g.fillStyle = '#fbf3df'; g.beginPath(); g.roundRect(-w / 2, -50, w, 100, 14); g.fill(); g.restore();
  g.strokeStyle = '#c2321f'; g.lineWidth = 4.5; g.setLineDash([15, 10]); g.beginPath(); g.roundRect(-w / 2 + 10, -40, w - 20, 80, 8); g.stroke(); g.setLineDash([]);
  text(g, name, 0, 20, { size: 56, weight: 900, fill: '#1f3566', align: 'center' });
  g.restore();
};

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 2.0, what: '针从旧渔港起缝', view: '全场', hero: '绣布上的地图', cam: '停', why: '先认出海陆和起点' },
    { id: 'B', from: 2.0, to: 4.0, what: '黄线沿海岸前进，经过白石阶、风杉坡', view: '全场', hero: '线头和针', cam: '停', why: '缝到哪认到哪', carry: '同一根线' },
    { id: 'C', from: 4.0, to: DUR, what: '缝到灯塔，灯塔亮起', view: '全场', hero: '灯塔', cam: '停', why: '到达', carry: '整条针脚' },
  ],
  events: STOPS.map((p) => ({ t: p.t, what: p.name })),
  async load() { layer('cloth', W, H, base); },
  draw(ctx, t) {
    ctx.drawImage(layer('cloth', W, H, base), 0, 0);
    const d = dist(t);
    // 还没缝的路：用划粉点出来
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    for (let s = d + 26; s < TOTAL; s += 30) { const [x, y] = at(s); ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); }
    // 缝好的线
    const DASH = 34, GAP = 11;
    for (let s = 0; s < d; s += DASH + GAP) { const a = at(s), b = at(Math.min(d, s + DASH)); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 4) stitch(ctx, a[0], a[1], b[0], b[1], 17, '#ffc928', 'rgba(255,250,200,.85)'); }
    // 地点
    STOPS.forEach((p, i) => {
      const u = seg(t, p.t - 0.02, p.t + 0.5, ease.linear);
      if (i === 0 || u > 0) art[i](ctx, i === 0 ? seg(t, 0.05, 0.55, ease.linear) : u);
      const [x, y] = at(p.s);
      if (t >= p.t) {
        const r = 23 * spring(t - p.t, 3, 0.55);
        const dot = new Path2D(); dot.arc(x, y, r, 0, TAU);
        satin(ctx, dot, [x - r, y - r, r * 2, r * 2], '#e0442f', 0.7, 1, 7);
        const w = (t - p.t) / 0.55; if (w < 1) { ctx.strokeStyle = `rgba(255,244,190,${1 - w})`; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.arc(x, y, 30 + 80 * ease.arrive(w), 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      }
      patch(ctx, p.name, ...LABEL[i], t, i === 0 ? 0.15 : p.t + 0.05);
    });
    // 灯塔亮灯：绣出一圈金线
    const lit = seg(t, STOPS[3].t + 0.35, STOPS[3].t + 0.85, ease.linear);
    if (lit > 0) for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (i - 6.5) * 0.36, r0 = 62, r1 = 62 + (i % 2 ? 70 : 108) * clamp(lit * 1.6 - (i % 5) * 0.1) * (1 + 0.05 * Math.sin(t * 8 + i));
      if (r1 > r0 + 6) stitch(ctx, 1545 + Math.cos(a) * r0, 112 + Math.sin(a) * r0, 1545 + Math.cos(a) * r1, 112 + Math.sin(a) * r1, 10, '#ffe55c', 'rgba(255,255,230,.9)');
    }
    // 针和拖着的线
    const gone = seg(t, STOPS[3].t + 0.1, STOPS[3].t + 0.75, ease.leave);
    const [x, y] = at(d), moving = t > PLAN[1][0] && dist(t + 0.02) !== d;
    const hop = moving ? Math.abs(Math.sin((d / (DASH + GAP)) * Math.PI)) : 0.15 + 0.1 * Math.sin(t * 5);
    const nx = x + gone * 560, ny = y - hop * 40 - gone * 200;
    const tilt = -0.95 + 0.12 * Math.sin(t * 9) * (moving ? 1 : 0.3);
    const eye = [nx + Math.cos(tilt) * 214, ny + Math.sin(tilt) * 214];
    const sway = Math.sin(t * 4.2) * 40;
    const tail = () => { ctx.beginPath(); ctx.moveTo(...eye); ctx.bezierCurveTo(eye[0] + 90, eye[1] - 110 + sway * 0.4, eye[0] - 170 - sway, eye[1] - 160, eye[0] - 90 + sway, eye[1] - 280); ctx.bezierCurveTo(eye[0] - 40 + sway, eye[1] - 380, eye[0] + 180, eye[1] - 420, eye[0] + 120 + sway, -80); };
    ctx.lineCap = 'round'; ctx.save(); ctx.translate(14, 22); ctx.strokeStyle = 'rgba(3,8,30,.28)'; ctx.lineWidth = 10; tail(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#ffc928'; ctx.lineWidth = 10; tail(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,250,200,.85)'; ctx.lineWidth = 2.5; tail(); ctx.stroke();
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(tilt);
    ctx.save(); ctx.shadowColor = 'rgba(3,8,30,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 18; ctx.shadowOffsetY = 28 + hop * 30;
    const f = ctx.createLinearGradient(0, -11, 0, 11); f.addColorStop(0, '#ffffff'); f.addColorStop(0.45, '#c9d2dc'); f.addColorStop(1, '#6b7784'); ctx.fillStyle = f;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, -10, 210, -11); ctx.arc(220, 0, 11, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(60, 10, 0, 0); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#35599c'; ctx.beginPath(); ctx.ellipse(208, 0, 15, 3.6, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
};
