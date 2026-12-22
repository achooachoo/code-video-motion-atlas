// 053 流程与机制推演：马桶水箱剖面。猫爪按下按钮，塞子掀开放水，浮球跟着落下打开进水阀，
// 水涨回来把浮球顶起，阀门关上。每一步都由上一步引发。
import { seg, ease, keys, clamp, lerp, hash, spring, text, layer } from '/kit/lib.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, DUR = 6.4;
const T = { press: 0.6, open: 0.82, fall: 1.25, fill: 1.5, close: 2.45, stop: 4.85 };
const TANK = { x0: 430, x1: 1490, y0: 236, y1: 902 };
const FULL = 436, EMPTY = 846;

// 水面高度：放水快，进水匀速慢一些
const level = (t) => keys(t, [[0, FULL], [T.open + 0.08, FULL], [T.close - 0.1, EMPTY, (p) => p * p * (3 - 2 * p) * 0.45 + p * 0.55], [T.close + 0.1, EMPTY], [T.stop, FULL, (p) => 0.85 * p + 0.15 * ease.glide(p)], [DUR, FULL]]);
const PIVOT = [650, 390], ARM = 320;
const floatAt = (t) => {
  const s = level(t);
  let y = Math.min(s + 4, 668);
  if (t > T.stop) y += Math.sin((t - T.stop) * 14) * 7 * Math.exp(-(t - T.stop) * 3.4);
  else if (t < T.press) y += Math.sin(t * 3) * 1.5;
  const sn = clamp((y - PIVOT[1]) / ARM, -0.2, 0.92);
  return [PIVOT[0] + ARM * Math.sqrt(1 - sn * sn), PIVOT[1] + ARM * sn, Math.asin(sn)];
};
const flap = (t) => {                                     // 塞子张开角度
  if (t < T.open) return 0;
  if (t < T.close) return 1.35 * spring(t - T.open, 2.6, 0.7);
  return 1.35 * Math.max(0, 1 - ((t - T.close) / 0.2) ** 2) - (t > T.close + 0.2 && t < T.close + 0.4 ? -Math.sin((t - T.close - 0.2) * 15.7) * 0.08 : 0);
};
const press = (t) => seg(t, T.press - 0.06, T.press + 0.06, ease.arrive) * (1 - seg(t, 1.02, 1.18));

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const lg = (g, x0, y0, x1, y1, stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => f.addColorStop(o, c)); return f; };
const soft = (g, blur, dx, dy, color = 'rgba(40,60,80,.28)') => { g.shadowColor = color; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy; };

// ── 瓷砖墙 ──────────────────────────────────────────────
const wall = (g) => {
  g.fillStyle = '#b9c3c6'; g.fillRect(0, 0, W, H);
  const S = 190;
  for (let j = -1; j < 7; j++) for (let i = -1; i < 12; i++) {
    const x = i * S + (j % 2 ? 95 : 0), y = j * S + 40, k = hash(i + 20, j + 20);
    const v = 232 + Math.round(k * 12);
    rr(g, x + 3, y + 3, S - 6, S - 6, 8); g.fillStyle = lg(g, x, y, x + S, y + S, [[0, `rgb(${v + 8},${v + 11},${v + 10})`], [1, `rgb(${v - 8},${v - 4},${v - 3})`]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 8, y + S - 12); g.lineTo(x + 8, y + 8); g.lineTo(x + S - 12, y + 8); g.stroke();
  }
  // 左上窗户投进来的斜光
  g.save(); g.globalCompositeOperation = 'soft-light';
  for (const [x, w] of [[-120, 330], [260, 250]]) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(x, -20); g.lineTo(x + w, -20); g.lineTo(x + w + 620, H + 20); g.lineTo(x + 620, H + 20); g.fill(); }
  g.restore();
  const v = g.createRadialGradient(820, 380, 300, 960, 540, 1300); v.addColorStop(0, 'rgba(60,80,100,0)'); v.addColorStop(1, 'rgba(60,80,100,.22)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
};

// ── 水箱壳 ──────────────────────────────────────────────
const shellBack = (g) => {
  const { x0, x1, y0, y1 } = TANK;
  g.save(); soft(g, 60, 34, 40, 'rgba(30,50,70,.34)'); rr(g, x0 - 46, y0 - 8, x1 - x0 + 92, y1 - y0 + 60, 70); g.fillStyle = '#f7f8f6'; g.fill(); g.restore();
  rr(g, x0 - 46, y0 - 8, x1 - x0 + 92, y1 - y0 + 60, 70); g.fillStyle = lg(g, x0, y0, x1, y1, [[0, '#ffffff'], [0.6, '#eef1ef'], [1, '#cfd7d8']]); g.fill();
  // 内腔
  rr(g, x0, y0 + 20, x1 - x0, y1 - y0 - 20, 46); g.fillStyle = lg(g, 0, y0, 0, y1, [[0, '#aebcc2'], [0.15, '#cbd7da'], [1, '#dfe8e8']]); g.fill();
  g.save(); g.clip(); g.fillStyle = lg(g, x0, 0, x0 + 90, 0, [[0, 'rgba(50,70,90,.28)'], [1, 'rgba(50,70,90,0)']]); g.fillRect(x0, y0, 90, y1 - y0); g.restore();
};
const lid = (g) => {
  g.save(); soft(g, 24, 8, 16); rr(g, TANK.x0 - 84, 190, TANK.x1 - TANK.x0 + 168, 68, 30); g.fillStyle = lg(g, 0, 190, 0, 258, [[0, '#ffffff'], [0.55, '#f1f4f2'], [1, '#c8d0d2']]); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.95)'; rr(g, TANK.x0 - 56, 198, 640, 10, 5); g.fill();
};

const chrome = (g, x, y, w, h, r = 10) => { rr(g, x, y, w, h, r); g.fillStyle = lg(g, x, y, x, y + h, [[0, '#f5f8fa'], [0.35, '#aebac2'], [0.55, '#6d7a84'], [0.75, '#c8d2d9'], [1, '#8b969e']]); g.fill(); };
const plastic = (g, x, y, w, h, c0, c1, r = 14) => { rr(g, x, y, w, h, r); g.fillStyle = lg(g, x, 0, x + w, 0, [[0, c1], [0.25, c0], [0.5, c0], [1, c1]]); g.fill(); };

const chain = (g, a, b, slack) => {
  const mid = [(a[0] + b[0]) / 2 + slack, (a[1] + b[1]) / 2 + Math.abs(slack) * 0.3];
  const P = (u) => [0, 1].map((k) => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * mid[k] + u * u * b[k]);
  g.strokeStyle = '#6b7780'; g.lineWidth = 5;
  for (let i = 0; i < 26; i++) { const p = P((i + 0.5) / 26), q = P((i + 1.5) / 26); g.beginPath(); g.ellipse(p[0], p[1], 5, 13, Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2 + (i % 2) * 0.9, 0, TAU); g.stroke(); }
};

// ── 水 ─────────────────────────────────────────────────
const surfacePath = (g, t, s, amp) => {
  const { x0, x1, y1 } = TANK;
  g.beginPath(); g.moveTo(x0, y1 + 6);
  for (let x = x0; x <= x1; x += 8) {
    const jet = Math.exp(-(((x - 712) / 90) ** 2)) * (t > T.fill && t < T.stop + 0.1 ? 1 : 0);
    const suck = Math.exp(-(((x - 1010) / 130) ** 2)) * (t > T.open && t < T.close ? clamp((t - T.open) * 3) : 0);
    g.lineTo(x, s + amp * (Math.sin(x * 0.022 + t * 7) + 0.6 * Math.sin(x * 0.047 - t * 11)) + jet * (6 * Math.sin(x * 0.1 - t * 26) + 7) + suck * 34);
  }
  g.lineTo(x1, y1 + 6); g.closePath();
};
const water = (g, t, alpha) => {
  const s = level(t), moving = (t > T.open && t < T.stop + 0.6) ? 1 : 0.35;
  const amp = 2 + 5 * moving * (t > T.stop ? Math.exp(-(t - T.stop) * 3) : 1);
  g.save(); rr(g, TANK.x0, TANK.y0 + 20, TANK.x1 - TANK.x0, TANK.y1 - TANK.y0 - 20, 46); g.clip();
  surfacePath(g, t, s, amp); g.fillStyle = lg(g, 0, s, 0, TANK.y1, [[0, `rgba(70,190,226,${alpha})`], [0.5, `rgba(28,140,200,${alpha + 0.04})`], [1, `rgba(12,88,156,${alpha + 0.1})`]]); g.fill();
  g.save(); surfacePath(g, t, s, amp); g.clip();
  g.globalCompositeOperation = 'screen'; g.strokeStyle = 'rgba(190,240,255,.20)'; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const y = s + 36 + i * 38; if (y > TANK.y1) break; g.beginPath(); for (let x = TANK.x0; x <= TANK.x1; x += 24) g.lineTo(x, y + 14 * Math.sin(x * 0.018 + i * 1.7 + t * 2.1) * Math.sin(x * 0.006 - t + i)); g.stroke(); }
  g.restore();
  // 水面高光线
  g.strokeStyle = 'rgba(235,252,255,.95)'; g.lineWidth = 4.5; surfacePath(g, t, s, amp); g.stroke();
  g.restore();
};
const jet = (g, t) => {
  if (t < T.fill || t > T.stop + 0.08) return;
  const s = level(t), grow = clamp((t - T.fill) / 0.16), thin = 1 - clamp((t - (T.stop - 0.16)) / 0.22), end = lerp(428, s + 8, grow);
  if (thin <= 0) return;
  g.save(); g.lineCap = 'round';
  for (const [w, c] of [[40, 'rgba(60,170,215,.82)'], [22, 'rgba(150,226,246,.9)'], [6, 'rgba(255,255,255,.95)']]) {
    g.strokeStyle = c; g.lineWidth = w * thin; g.beginPath();
    for (let y = 420; y <= end; y += 12) { const x = 712 + 4 * Math.sin(y * 0.06 - t * 30) * (w / 40); y === 420 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
  }
  if (grow >= 1) {
    g.fillStyle = 'rgba(235,252,255,.9)';
    for (let i = 0; i < 26; i++) { const p = (t * 2.6 + hash(i, 5)) % 1, dir = hash(i, 6) - 0.5; const x = 712 + dir * 180 * p, y = s - (90 * p - 100 * p * p) * (0.4 + hash(i, 7)); g.beginPath(); g.arc(x, y, (3 + 6 * hash(i, 8)) * (1 - p) * thin, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { const p = (t * 1.3 + hash(i, 11)) % 1; const x = 712 + (hash(i, 12) - 0.5) * 150, y = s + 14 + 130 * Math.sin(p * Math.PI) * hash(i, 13); g.globalAlpha = 0.7 * (1 - p) * thin; g.beginPath(); g.arc(x, y, 3 + 5 * hash(i, 14), 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
  g.restore();
};

// ── 排水管 ──────────────────────────────────────────────
const drainPipe = (g, t) => {
  const x = 1010, y = TANK.y1 + 6, flow = clamp((t - T.open) / 0.12) * (1 - clamp((t - T.close) / 0.25));
  plastic(g, x - 84, y - 4, 168, H - y + 20, '#e6ebeb', '#aab5b8', 8);
  g.save(); g.beginPath(); g.rect(x - 62, y - 8, 124, H); g.clip(); g.fillStyle = '#9fb0b7'; g.fillRect(x - 62, y - 8, 124, H);
  if (flow > 0) {
    g.fillStyle = `rgba(32,148,206,${0.95 * flow})`; g.fillRect(x - 62 * flow, y - 8, 124 * flow, H);
    g.strokeStyle = 'rgba(225,248,255,.85)'; g.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const p = (t * 2.4 + hash(i, 31)) % 1, px = x + (hash(i, 32) - 0.5) * 100 * flow; g.lineWidth = 3 + 4 * hash(i, 33); g.globalAlpha = flow * (0.4 + 0.6 * hash(i, 34)); g.beginPath(); g.moveTo(px, y - 40 + p * 250); g.lineTo(px + 4 * Math.sin(p * 9 + i), y - 40 + p * 250 + 34); g.stroke(); }
    g.globalAlpha = 1;
  }
  g.restore();
  plastic(g, x - 100, y - 14, 200, 34, '#f4f6f5', '#b4bfc2', 10);
};

// ── 猫 ─────────────────────────────────────────────────
const FUR = '#f29a3e', FUR2 = '#d9731f', CREAM = '#ffe6c4';
const paw = (g, t) => {
  const down = keys(t, [[0, -130], [0.2, -84], [T.press - 0.1, -96, ease.glide], [T.press + 0.04, 0, ease.leave], [1.02, 0], [1.35, -90, ease.arrive], [1.9, -100], [2.7, -560, ease.leave]]);
  g.save(); g.translate(1292, 152 + down); soft(g, 18, 10, 14);
  g.strokeStyle = FUR; g.lineWidth = 104; g.lineCap = 'round'; g.beginPath(); g.moveTo(380, -150); g.quadraticCurveTo(140, -150, 0, -44); g.stroke(); g.shadowColor = 'transparent';
  g.strokeStyle = FUR2; g.lineWidth = 15; for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.17, x = 380 * (1 - u) * (1 - u) + 280 * u * (1 - u), y = -150 * (1 - u) * (1 - u) - 300 * u * (1 - u) - 44 * u * u; g.beginPath(); g.moveTo(x - 12, y - 46); g.quadraticCurveTo(x + 10, y - 20, x + 8, y + 40); g.stroke(); }
  g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, -18, 70, 50, 0.1, 0, TAU); g.fill();
  for (const [x, y] of [[-40, 14], [0, 24], [40, 14]]) { g.beginPath(); g.ellipse(x, y, 25, 24, 0, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(150,90,50,.55)'; g.lineWidth = 4; for (const x of [-20, 20]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 34); g.stroke(); }
  g.restore();
};
const peek = (g, t) => {
  const up = spring(t - 4.55, 1.6, 0.65); if (t < 4.55) return;
  const look = seg(t, 5.3, 5.55);
  g.save(); g.beginPath(); g.rect(0, -100, W, 292); g.clip(); g.translate(640, 330 - 190 * up);
  g.fillStyle = FUR;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 34, -62); g.quadraticCurveTo(s * 100, -150, s * 104, -124); g.quadraticCurveTo(s * 112, -70, s * 96, -20); g.fill(); g.fillStyle = '#f7b6a0'; g.beginPath(); g.moveTo(s * 54, -66); g.quadraticCurveTo(s * 94, -122, s * 96, -108); g.lineTo(s * 88, -48); g.fill(); g.fillStyle = FUR; }
  g.beginPath(); g.ellipse(0, 0, 112, 92, 0, 0, TAU); g.fill();
  g.strokeStyle = FUR2; g.lineWidth = 13; g.lineCap = 'round'; for (const x of [-30, 0, 30]) { g.beginPath(); g.moveTo(x, -86); g.lineTo(x * 0.8, -52); g.stroke(); }
  const blink = t > 5.85 && t < 5.97 ? 0.1 : 1;
  for (const s of [-1, 1]) { g.fillStyle = '#fdf6d6'; g.beginPath(); g.ellipse(s * 42, -14, 30, 32 * blink, 0, 0, TAU); g.fill(); g.fillStyle = '#2b2118'; g.beginPath(); g.ellipse(s * 42 + 8 * look, -6, 17, 22 * blink, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 42 + 8 * look - 6, -14, 6 * blink, 0, TAU); g.fill(); }
  g.fillStyle = '#d8756a'; g.beginPath(); g.moveTo(-12, 22); g.lineTo(12, 22); g.lineTo(0, 36); g.fill();
  g.restore();
  // 两只爪子扒在盖子上
  for (const x of [560, 724]) { g.save(); g.globalAlpha = clamp(up * 2 - 0.4); soft(g, 10, 4, 8); g.fillStyle = CREAM; g.beginPath(); g.ellipse(x, 196, 36, 24, 0, 0, TAU); g.fill(); g.restore(); }
};

// ── 步骤牌 ──────────────────────────────────────────────
const steps = [
  { n: '1', s: '按下', at: T.press, x: 1610, y: 200, to: [1345, 222] },
  { n: '2', s: '塞子掀开', at: T.open + 0.05, x: 1570, y: 790, to: [1085, 850] },
  { n: '3', s: '浮球落下', at: T.fall, x: 40, y: 560, to: null },
  { n: '4', s: '开阀进水', at: T.fill, x: 40, y: 330, to: [600, 384] },
  { n: '5', s: '顶住关阀', at: T.stop, x: 1570, y: 430, to: null },
];
const plate = (g, st, t) => {
  if (t < st.at) return;
  const i = steps.indexOf(st), next = steps[i + 1] ? steps[i + 1].at : DUR + 1, hot = t < next;
  const pop = spring(t - st.at, 2.8, 0.6), w = st.s.length * 50 + 116, x = st.x, y = st.y;
  g.save();
  const to = st.to || floatAt(t).slice(0, 2);
  const sx = x < 900 ? x + w : x, ex = lerp(sx, to[0], clamp((t - st.at) / 0.18)), ey = lerp(y, to[1], clamp((t - st.at) / 0.18));
  g.strokeStyle = hot ? '#e8641e' : 'rgba(70,90,105,.55)'; g.lineWidth = hot ? 6 : 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, y); g.lineTo(ex, ey); g.stroke();
  g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(ex, ey, hot ? 12 : 8, 0, TAU); g.fill();
  g.translate(x + w / 2, y); g.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop); g.translate(-w / 2, 0);
  soft(g, 18, 6, 10); rr(g, 0, -46, w, 92, 46); g.fillStyle = hot ? '#e8641e' : '#ffffff'; g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = hot ? '#fff' : '#41566a'; g.beginPath(); g.arc(46, 0, 30, 0, TAU); g.fill();
  text(g, st.n, 46, 15, { size: 42, weight: 900, fill: hot ? '#e8641e' : '#fff', align: 'center', role: 'decor' });
  text(g, st.s, 92, 17, { size: 50, weight: 900, fill: hot ? '#fff' : '#41566a' });
  g.restore();
};

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 1.2, what: '猫爪按下按钮，塞子掀开', view: '主角', hero: '水箱剖面', cam: '停', why: '起因' },
    { id: 'B', from: 1.2, to: 3.0, what: '水放空，浮球落下，进水阀打开', view: '主角', hero: '水箱剖面', cam: '停', why: '一步引发一步', carry: '同一箱水' },
    { id: 'C', from: 3.0, to: DUR, what: '水涨回来顶起浮球，阀门关上，猫探头看', view: '主角', hero: '水箱剖面', cam: '停', why: '闭环', carry: '浮球' },
  ],
  events: steps.map((s) => ({ t: s.at, what: s.s })),
  async load() { layer('wall', W, H, wall); },
  shutter: (t) => (t > 0.4 && t < 1.2 ? 4 : 1),
  draw(ctx, t) {
    ctx.drawImage(layer('wall', W, H, wall), 0, 0);
    drainPipe(ctx, t);
    shellBack(ctx);
    const push = press(t) * 26, [fx, fy, fa] = floatAt(t), fl = flap(t);
    // 溢流管
    plastic(ctx, 1344, 380, 58, 522, '#f1f3f1', '#b2bcbf', 10); plastic(ctx, 1336, 372, 74, 26, '#f6f8f6', '#b9c3c6', 8);
    // 进水阀立柱和阀头
    plastic(ctx, 560, 390, 78, 512, '#5f87a8', '#365a79', 18); chrome(ctx, 548, 842, 102, 62, 10);
    for (let y = 470; y < 840; y += 34) { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(566, y, 66, 7); }
    // 按钮下的推杆和杠杆
    const lever = push * 0.0042, piv = [1180, 330], L = [piv[0] - 150 * Math.cos(lever), piv[1] - 150 * Math.sin(lever) * 1.6], R = [piv[0] + 112 * Math.cos(lever), piv[1] + 112 * Math.sin(lever) * 1.6];
    chrome(ctx, 1280, 236 + push * 0.4, 24, R[1] - 236 - push * 0.4, 8);
    ctx.strokeStyle = '#7d8a93'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...L); ctx.lineTo(...R); ctx.stroke(); ctx.strokeStyle = '#dbe3e8'; ctx.lineWidth = 7; ctx.stroke();
    chrome(ctx, piv[0] - 20, piv[1] - 20, 40, 40, 20); plastic(ctx, piv[0] - 9, 258, 18, 62, '#cfd8dc', '#98a4aa', 6);
    // 塞子与链子
    const hinge = [930, 884], fa2 = -fl * 0.98, rot = (dx, dy) => [hinge[0] + dx * Math.cos(fa2) - dy * Math.sin(fa2), hinge[1] + dx * Math.sin(fa2) + dy * Math.cos(fa2)];
    chrome(ctx, 920, 888, 180, 22, 10);
    ctx.fillStyle = '#1c2b33'; ctx.beginPath(); ctx.ellipse(1010, 894, 66, 11, 0, 0, TAU); ctx.fill();
    chain(ctx, L, rot(80, -34), t > T.open && t < T.close ? 6 : t > T.close ? 24 : 14);
    ctx.save(); ctx.translate(...hinge); ctx.rotate(fa2);
    ctx.fillStyle = lg(ctx, 0, -46, 0, 8, [[0, '#ff7a5c'], [0.6, '#dd4731'], [1, '#a92c1e']]); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(10, -58, 150, -58, 160, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(62, -26, 28, 7, -0.2, 0, TAU); ctx.fill(); chrome(ctx, 70, -48, 22, 18, 6); ctx.restore();

    water(ctx, t, 0.6);
    jet(ctx, t);

    // 阀头、浮球臂和浮球（水上部分清楚，水下部分再罩一层水色）
    plastic(ctx, 536, 344, 142, 92, '#6c97ba', '#3b6283', 20); plastic(ctx, 690, 388, 46, 44, '#6c97ba', '#3b6283', 12);
    ctx.strokeStyle = '#6b757c'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...PIVOT); ctx.lineTo(fx, fy); ctx.stroke(); ctx.strokeStyle = '#e6ecef'; ctx.lineWidth = 6; ctx.stroke();
    chrome(ctx, PIVOT[0] - 22, PIVOT[1] - 22, 44, 44, 22);
    // 阀芯：开着时顶起一小截
    const open = t > T.fill - 0.08 && t < T.stop ? 1 : 0;
    chrome(ctx, 590, 316 - 24 * open, 34, 34 + 24 * open, 8);
    const ball = ctx.createRadialGradient(fx - 30, fy - 34, 10, fx, fy, 86); ball.addColorStop(0, '#ffd08a'); ball.addColorStop(0.35, '#ff9a2e'); ball.addColorStop(1, '#c65a0c');
    ctx.save(); soft(ctx, 16, 8, 12, 'rgba(20,50,80,.35)'); ctx.fillStyle = ball; ctx.beginPath(); ctx.ellipse(fx, fy, 84, 72, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(fx - 34, fy - 34, 22, 12, -0.6, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(fx, fy, 85, 73, 0, 0, TAU); ctx.clip(); const s = level(t); if (s < fy + 74) { ctx.fillStyle = 'rgba(30,140,200,.42)'; ctx.fillRect(fx - 100, s, 200, 200); ctx.fillStyle = 'rgba(240,253,255,.9)'; ctx.fillRect(fx - 100, s - 2, 200, 5); } ctx.restore();

    // 剖开的瓷壁边
    ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = '#dfe6e6'; rr(ctx, TANK.x0 - 4, TANK.y0 + 16, TANK.x1 - TANK.x0 + 8, TANK.y1 - TANK.y0 - 12, 50); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#8fa0a8'; rr(ctx, TANK.x0 + 3, TANK.y0 + 23, TANK.x1 - TANK.x0 - 6, TANK.y1 - TANK.y0 - 26, 44); ctx.stroke(); ctx.restore();
    peek(ctx, t);
    lid(ctx);
    // 按钮
    chrome(ctx, 1238, 176, 108, 24, 8); chrome(ctx, 1248, 150 + push, 88, 42 - push * 0.6, 16);
    if (t > 4.55) { for (const x of [560, 724]) { ctx.save(); ctx.globalAlpha = clamp((t - 4.75) * 5); soft(ctx, 10, 4, 8); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.ellipse(x, 194, 36, 24, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    paw(ctx, t);
    // 当前动作的圈
    for (const [at, x, y] of [[T.press, 1292, 180], [T.open, 1010, 870], [T.fill, 607, 372], [T.stop, fx, fy]]) {
      const u = (t - at) / 0.55; if (u > 0 && u < 1) { ctx.strokeStyle = `rgba(232,100,30,${1 - u})`; ctx.lineWidth = 9 * (1 - u) + 2; ctx.beginPath(); ctx.arc(x, y, 50 + 110 * ease.arrive(u), 0, TAU); ctx.stroke(); }
    }
    for (const st of steps) plate(ctx, st, t);
  },
};
