// 135 信号撕裂与块状故障：压哨球快进筐的那一刻直播花屏了——画面撕成横条、卡成色块，
// 等信号回来，球已经穿网落地，比分翻了。
import { seg, ease, keys, clamp, hash, layer, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.25, TAU = Math.PI * 2;
const CUT = 1.56, DEEP = 1.82, BACK = 2.75;
const R = 80, RIM = { x: 1190, y: 540, rx: 138, ry: 34 };

// ---- 球 ----
const G0 = 1000, X0 = -60, Y0 = 760, TR = 1.9, VX = (RIM.x - X0) / TR, VY = (RIM.y - Y0 - 0.5 * G0 * TR * TR) / TR;
const path = [];
{ let x = RIM.x, y = RIM.y, vx = 150, vy = 430, ang = 0;
  for (let i = 0; i <= (DUR + 0.2 - TR) * 480; i++) {
    path.push([x, y, ang]);
    vy += 1800 / 480; x += vx / 480; y += vy / 480; ang += vx / R / 480;
    if (y > 1000 - R) { y = 1000 - R; vy = Math.abs(vy) < 90 ? 0 : -vy * 0.68; vx *= 0.93; }
    if (vy === 0) vx *= 0.9992;
  }
}
const ball = (t) => t < TR ? [X0 + VX * t, Y0 + VY * t + 0.5 * G0 * t * t, -7 * t] : (() => { const p = path[Math.min(path.length - 1, Math.round((t - TR) * 480))]; return [p[0], p[1], -7 * TR + p[2]]; })();

// ---- 球网（绳子模拟，逐帧存好）----
const COLS = 14, ROWS = 7;
const nets = [];
function simulate() {
  const P = [], C = [];
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
    const a = TAU * (j + (i % 2) * 0.5) / COLS, r = RIM.rx * (1 - 0.42 * Math.sin((i / (ROWS - 1)) * 1.7));
    const p = [RIM.x + Math.cos(a) * r, RIM.y + i * 38, Math.sin(a) * r];
    P.push({ p, o: p.slice(), rest: p.slice(), fix: i === 0 });
  }
  const link = (a, b) => C.push([a, b, Math.hypot(...P[a].p.map((v, k) => v - P[b].p[k]))]);
  for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < COLS; j++) { const k = i * COLS + j; link(k, k + COLS); link(k, (i + 1) * COLS + (j + (i % 2 ? 1 : COLS - 1)) % COLS); }
  for (let j = 0; j < COLS; j++) link((ROWS - 1) * COLS + j, (ROWS - 1) * COLS + (j + 1) % COLS);
  const SUB = 10, dt = 1 / FPS / SUB;
  for (let f = 0; f <= DUR * FPS + 1; f++) {
    nets.push(P.map((q) => q.p.slice()));
    for (let s = 0; s < SUB; s++) {
      const t = f / FPS + s * dt, [bx, by] = ball(t);
      for (const q of P) if (!q.fix) for (let k = 0; k < 3; k++) { const v = (q.p[k] - q.o[k]) * 0.993; q.o[k] = q.p[k]; q.p[k] += v + (k === 1 ? 700 * dt * dt : 0) + (q.rest[k] - q.p[k]) * 0.0015; }
      for (let it = 0; it < 6; it++) {
        for (const [a, b, L] of C) { const A = P[a], B = P[b], d = B.p.map((v, k) => v - A.p[k]), l = Math.hypot(...d) || 1, e = (l - L) / l * 0.5; for (let k = 0; k < 3; k++) { if (!A.fix) A.p[k] += d[k] * e * (B.fix ? 2 : 1); if (!B.fix) B.p[k] -= d[k] * e * (A.fix ? 2 : 1); } }
        for (const q of P) if (!q.fix) { const d = [q.p[0] - bx, q.p[1] - by, q.p[2]], l = Math.hypot(...d); if (l < R + 3) for (let k = 0; k < 3; k++) q.p[k] += d[k] / (l || 1) * (R + 3 - l); }
      }
    }
  }
}

// ---- 场景 ----
function wall(x) {
  x.fillStyle = '#e8ae1c'; x.fillRect(0, 0, W, 1000);
  for (let row = 0; row < 18; row++) for (let i = -1; i < 14; i++) {
    const bx = i * 160 + (row % 2) * 80, by = row * 58;
    x.fillStyle = `hsl(${42 + 5 * hash(row, i, 1)} ${82 + 8 * hash(row, i, 2)}% ${50 + 7 * hash(row, i, 3)}%)`; x.fillRect(bx + 4, by + 4, 153, 51);
    x.fillStyle = 'rgba(255,240,170,0.55)'; x.fillRect(bx + 4, by + 4, 153, 3);
    x.fillStyle = 'rgba(130,70,0,0.35)'; x.fillRect(bx + 4, by + 52, 153, 3);
  }
  for (let i = 0; i < 6000; i++) { x.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,235,150,0.35)' : 'rgba(140,80,0,0.18)'; x.fillRect(hash(i, 5) * W, hash(i, 6) * 1000, 2 + 3 * hash(i, 7), 2 + 2 * hash(i, 8)); }
  // 一道刷上去的青绿色腰线
  x.fillStyle = 'rgba(18,128,122,0.92)'; x.fillRect(0, 812, W, 104); x.fillStyle = 'rgba(255,246,224,0.95)'; x.fillRect(0, 792, W, 20);
  for (let i = 0; i < 2200; i++) { x.fillStyle = 'rgba(232,174,28,0.35)'; x.fillRect(hash(i, 9) * W, 792 + hash(i, 10) * 126, 3 + 8 * hash(i, 11) ** 3, 2); }
  // 地面
  const g = x.createLinearGradient(0, 1000, 0, H); g.addColorStop(0, '#a8432c'); g.addColorStop(1, '#cf5a38'); x.fillStyle = g; x.fillRect(0, 966, W, H - 966);
  x.fillStyle = 'rgba(60,20,10,0.4)'; x.fillRect(0, 966, W, 8);
  x.fillStyle = '#f6ead2'; x.fillRect(0, 1030, W, 12);
  for (let i = 0; i < 3000; i++) { x.fillStyle = hash(i, 12) > 0.5 ? 'rgba(255,190,150,0.35)' : 'rgba(70,20,10,0.3)'; x.fillRect(hash(i, 13) * W, 974 + hash(i, 14) * 106, 3, 2); }
}
const BOARD = { x: 870, y: 120, w: 640, h: 450 };
function shadows(t) {
  const c = layer('sh135', W, H, () => {}), x = c.getContext('2d');
  x.clearRect(0, 0, W, H); x.fillStyle = x.strokeStyle = '#000';
  x.save(); x.beginPath(); x.rect(0, 0, W, 966); x.clip();
  const dx = -130, dy = 92;
  x.fillRect(BOARD.x + dx, BOARD.y + dy, BOARD.w, BOARD.h);
  x.lineWidth = 16; x.beginPath(); x.ellipse(RIM.x + dx - 20, RIM.y + dy + 20, RIM.rx, RIM.ry, 0, 0, TAU); x.stroke();
  const net = nets[Math.round(t * FPS)]; x.lineWidth = 5;
  netLines(x, net, () => true, dx - 20, dy + 20);
  const [bx, by] = ball(t); x.beginPath(); x.arc(bx - 150, by + 100 - Math.max(0, by - 800) * 0.3, R * 1.03, 0, TAU); x.fill(); x.restore();
  return c;
}
function netLines(x, net, pick, ox = 0, oy = 0) {
  const prj = (p) => [p[0] + ox, p[1] + p[2] * 0.245 + oy];
  x.beginPath();
  for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < COLS; j++) {
    const k = i * COLS + j;
    for (const m of [k + COLS, (i + 1) * COLS + (j + (i % 2 ? 1 : COLS - 1)) % COLS]) {
      if (!pick((net[k][2] + net[m][2]) / 2)) continue;
      x.moveTo(...prj(net[k])); x.lineTo(...prj(net[m]));
    }
  }
  for (let j = 0; j < COLS; j++) { const a = (ROWS - 1) * COLS + j, b = (ROWS - 1) * COLS + (j + 1) % COLS; if (pick((net[a][2] + net[b][2]) / 2)) { x.moveTo(...prj(net[a])); x.lineTo(...prj(net[b])); } }
  x.stroke();
}
function hoop(x, front) {
  const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : TAU;
  x.lineCap = 'round';
  x.strokeStyle = '#8e2408'; x.lineWidth = 20; x.beginPath(); x.ellipse(RIM.x, RIM.y + 4, RIM.rx, RIM.ry, 0, a0, a1); x.stroke();
  x.strokeStyle = '#ff5316'; x.lineWidth = 14; x.beginPath(); x.ellipse(RIM.x, RIM.y, RIM.rx, RIM.ry, 0, a0, a1); x.stroke();
  x.strokeStyle = '#ffb27a'; x.lineWidth = 3.5; x.beginPath(); x.ellipse(RIM.x + 2, RIM.y - 4, RIM.rx - 1, RIM.ry, 0, a0, a1); x.stroke();
}
function board(x) {
  const { x: bx, y: by, w, h } = BOARD;
  x.fillStyle = '#4a4f57'; x.fillRect(bx + w, by + 26, 16, h - 18);
  x.fillStyle = '#656c76'; x.beginPath(); x.roundRect(bx - 4, by - 4, w + 8, h + 8, 16); x.fill();
  const g = x.createLinearGradient(bx + w, by, bx, by + h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d9dfe4');
  x.fillStyle = g; x.beginPath(); x.roundRect(bx + 16, by + 16, w - 32, h - 32, 8); x.fill();
  x.strokeStyle = '#e4321b'; x.lineWidth = 18; x.strokeRect(RIM.x - 126, RIM.y - 208, 252, 186);
  for (const [sx, sy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) { x.fillStyle = '#8d949d'; x.beginPath(); x.arc(bx + sx, by + sy, 9, 0, TAU); x.fill(); x.fillStyle = '#e8ecef'; x.beginPath(); x.arc(bx + sx + 2, by + sy - 2, 3.5, 0, TAU); x.fill(); }
  x.fillStyle = '#d8450f'; x.beginPath(); x.roundRect(RIM.x - 54, RIM.y - 26, 108, 36, 8); x.fill();
  x.fillStyle = '#ff7a35'; x.fillRect(RIM.x - 54, RIM.y - 26, 108, 8);
}
function drawBall(x, t) {
  const [bx, by, ang] = ball(t);
  x.save(); x.translate(bx, by);
  const g = x.createRadialGradient(R * 0.4, -R * 0.42, 4, 0, 0, R * 1.12); g.addColorStop(0, '#ffb45c'); g.addColorStop(0.45, '#ee6f17'); g.addColorStop(1, '#8c3206');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  x.save(); x.clip(); x.rotate(ang);
  x.fillStyle = 'rgba(90,30,0,0.28)'; for (let i = 0; i < 420; i++) { const a = hash(i, 31) * TAU, r = Math.sqrt(hash(i, 32)) * R; x.fillRect(Math.cos(a) * r, Math.sin(a) * r, 3, 3); }
  x.strokeStyle = '#2c1408'; x.lineWidth = 6;
  x.beginPath(); x.moveTo(-R, 0); x.lineTo(R, 0); x.moveTo(0, -R); x.lineTo(0, R); x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * R * 1.22, 0, R * 0.78, R * 1.02, 0, 0, TAU); x.stroke(); }
  x.restore(); x.restore();
}
function front(x) {
  // 前景：长椅一角、水瓶、探进来的叶子，虚一点
  x.save(); x.filter = 'blur(6px)';
  for (let i = 0; i < 46; i++) { const u = hash(i, 41), v = hash(i, 42); x.fillStyle = ['#1f6b3a', '#2f8a47', '#4aa556'][i % 3]; x.save(); x.translate(-30 + 250 * u * (1 - v * 0.6), 1110 - 300 * v); x.rotate(-1.1 + 2.2 * hash(i, 43)); x.beginPath(); x.ellipse(0, 0, 64, 26, 0, 0, TAU); x.fill(); x.restore(); }
  x.fillStyle = '#17666f'; x.beginPath(); x.roundRect(1760, 846, 96, 250, 34); x.fill(); x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(1826, 872, 12, 200); x.fillStyle = '#f4f1e8'; x.fillRect(1762, 940, 92, 60); x.fillStyle = '#e4321b'; x.beginPath(); x.roundRect(1782, 808, 52, 46, 10); x.fill();
  x.restore();
}
const clockAt = (t) => Math.max(0, 1.9 - t);
function overlay(x, t) {
  const panel = (px, py, w, h, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(px, py, w, h, 12); x.fill(); };
  panel(56, 46, 508, 76, 'rgba(22,24,30,0.86)');
  x.fillStyle = Math.floor(t * 2) % 2 ? '#ff6a5a' : '#ff2d20'; x.beginPath(); x.arc(96, 84, 15, 0, TAU); x.fill();
  text(x, '直播', 124, 99, { size: 40, weight: 700, fill: '#ffffff', role: 'decor' });
  const f = Math.floor(t * 24);
  text(x, `14:02:${String(7 + Math.floor(f / 24)).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`, 236, 99, { size: 40, weight: 700, family: 'Consolas, monospace', fill: '#ffffff', role: 'decor' });
  const got = t >= 2.95, flash = got ? Math.max(0, 1 - (t - 2.95) / 0.7) : 0, pop = 1 + 0.45 * Math.sin(Math.PI * seg(t, 2.95, 3.3));
  panel(410, 966 - 20, 250, 92, 'rgba(22,24,30,0.9)'); panel(56, 946, 354, 92, '#c92a1d'); panel(660, 946, 354, 92, flash > 0 ? `rgb(${Math.round(20 + 235 * flash)},${Math.round(92 + 110 * flash)},${Math.round(196 - 150 * flash)})` : '#145cc4');
  text(x, '红队', 90, 1008, { size: 44, weight: 700, fill: '#ffffff', role: 'decor' }); text(x, '42', 376, 1012, { size: 60, weight: 800, fill: '#ffffff', align: 'right', role: 'main' });
  text(x, '蓝队', 694, 1008, { size: 44, weight: 700, fill: '#ffffff', role: 'decor' });
  x.save(); x.translate(938, 992); x.scale(pop, pop); text(x, got ? '43' : '41', 0, 20, { size: 60, weight: 800, fill: '#ffffff', align: 'center', role: 'main' }); x.restore();
  panel(1076, 946, 232, 92, 'rgba(22,24,30,0.86)'); text(x, '比分示意', 1192, 1006, { size: 40, weight: 700, fill: '#ffffff', align: 'center', role: 'decor' });
  const c = clockAt(t);
  text(x, `0:0${c.toFixed(1)}`, 535, 1012, { size: 56, weight: 700, family: 'Consolas, monospace', fill: c <= 0 ? '#ff5340' : '#ffd23a', align: 'center', role: 'main' });
}

// 干净的直播信号
function live(x, t) {
  x.drawImage(layer('wall135', W, H, wall), 0, 0);
  x.save(); x.globalAlpha = 0.34; x.drawImage(shadows(t), 0, 0); x.restore();
  const [bx, by] = ball(t);
  x.fillStyle = `rgba(60,16,6,${0.5 * clamp(1 - (1000 - R - by) / 500)})`; x.beginPath(); x.ellipse(bx - 30, 1002, R * 0.95, 16, 0, 0, TAU); x.fill();
  board(x);
  const net = nets[Math.round(t * FPS)];
  hoop(x, false);
  x.lineCap = 'round';
  x.strokeStyle = '#8d9aa8'; x.lineWidth = 6; netLines(x, net, (z) => z < 0);
  drawBall(x, t);
  x.strokeStyle = 'rgba(40,50,70,0.45)'; x.lineWidth = 9; netLines(x, net, (z) => z >= 0, -2, 3);
  x.strokeStyle = '#ffffff'; x.lineWidth = 6; netLines(x, net, (z) => z >= 0);
  hoop(x, true);
  x.drawImage(layer('front135', W, H, front), 0, 0);
  overlay(x, t);
}

// ---- 信号坏掉 ----
let cur, old, small, cx, ox, sx;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function band(ctx, src, y, h, dx, mode) {
  ctx.save(); if (mode === 1) ctx.filter = 'hue-rotate(150deg) saturate(2.2)'; if (mode === 2) ctx.filter = 'brightness(1.5) saturate(0.2)';
  ctx.drawImage(src, 0, y, W, h, dx, y, W, h);
  ctx.drawImage(src, 0, y, W, h, dx - Math.sign(dx) * W, y, W, h); ctx.restore();
  ctx.fillStyle = 'rgba(0,255,230,0.75)'; ctx.fillRect(0, y - 2, W, 3); ctx.fillStyle = 'rgba(255,0,140,0.75)'; ctx.fillRect(0, y + h - 1, W, 3);
}
// 把一块画面缩小再放大：解码出错时那种大马赛克
function mosaic(ctx, src, x, y, w, h, n) {
  const sw = Math.max(1, Math.round(w / n)), sh = Math.max(1, Math.round(h / n));
  sx.clearRect(0, 0, sw, sh); sx.drawImage(src, x, y, w, h, 0, 0, sw, sh);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(small, 0, 0, sw, sh, x, y, w, h); ctx.imageSmoothingEnabled = true;
}
function tears(ctx, src, tick, count, power) {
  for (let i = 0; i < count; i++) {
    const y = Math.floor(hash(tick, i, 1) * (H - 80)), h = 12 + Math.floor(hash(tick, i, 2) ** 2 * 110), dx = Math.round((hash(tick, i, 3) - 0.5) * 2 * power) || 1;
    band(ctx, src, y, h, dx, hash(tick, i, 4) > 0.78 ? 1 : hash(tick, i, 4) > 0.7 ? 2 : 0);
  }
}
const BS = 96;
function broken(ctx, t) {
  const tick = Math.floor(t * 12), age = t - DEEP;
  ctx.drawImage(old, 0, 0);
  // 运动矢量错了：旧画面里的球被一块块往前拖
  const [ax, ay] = ball(CUT), vx = VX, vy = VY + G0 * CUT;
  const drag = Math.min(1, age / 0.55);
  for (let k = 1; k <= 9; k++) {
    const d = drag * k * 0.036, px = ax + vx * d, py = ay + vy * d + 0.5 * G0 * d * d;
    const gx = Math.floor((px - R) / 48) * 48, gy = Math.floor((py - R) / 48) * 48;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hash(k, i, j, tick >> 1) > 0.3) ctx.drawImage(old, ax - R - (px - R - gx) + i * 48, ay - R - (py - R - gy) + j * 48, 48, 48, gx + i * 48, gy + j * 48, 48, 48);
  }
  // 宏块：有的马赛克、有的串色、有的漏进了新画面
  for (let j = 0; j < 12; j++) for (let i = 0; i < 20; i++) {
    const x = i * BS, y = j * BS, clump = hash(i >> 2, j >> 1, tick >> 1), r = hash(i, j, tick);
    if (clump < 0.62) continue;
    if (r < 0.24) mosaic(ctx, cur, x, y, BS, BS, 24);
    else if (r < 0.56) mosaic(ctx, old, x, y, BS, BS, hash(i, j, 3) > 0.5 ? 32 : 16);
    else if (r < 0.7) ctx.drawImage(old, x, y, BS, BS, x + (hash(i, j, tick, 1) - 0.5) * 190, y, BS, BS);
    else if (r < 0.735) { ctx.fillStyle = ['#2ee84a', '#ff2fb0', '#10d8e8', '#0a0a12'][Math.floor(hash(i, j, tick, 2) * 4)]; ctx.fillRect(x, y, BS, BS / (hash(i, j, 5) > 0.5 ? 1 : 2)); }
    else if (r < 0.79) for (let s = 0; s < BS; s += 8) ctx.drawImage(old, x, y, BS, 8, x, y + s, BS, 8);
  }
  const snap = sx && ctx.canvas; tears(ctx, snap, tick + 500, 4, 240);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '压哨球进筐瞬间直播花屏，恢复时球已进、比分翻了', hero: '篮筐篮板和球', cam: '停', why: '观众在意球进没进，故障正好卡在这一下' }],
  events: [{ t: 0.1, what: '球飞出' }, { t: CUT, what: '信号撕裂' }, { t: DEEP, what: '卡成色块' }, { t: BACK, what: '信号恢复' }, { t: 2.95, what: '比分翻' }],
  async load() {
    simulate(); cur = mk(W, H); old = mk(W, H); small = mk(64, 64); cx = cur.getContext('2d'); ox = old.getContext('2d'); sx = small.getContext('2d');
    live(ox, CUT);
  },
  draw(ctx, t) {
    live(cx, t);
    if (t < CUT) { ctx.drawImage(cur, 0, 0); return; }
    if (t < DEEP) {                                  // 先是几条横带错行
      ctx.drawImage(cur, 0, 0);
      const u = (t - CUT) / (DEEP - CUT);
      tears(ctx, cur, Math.floor(t * 24), 3 + Math.floor(u * 9), 60 + 300 * u);
      return;
    }
    if (t < BACK - 0.125) { broken(ctx, t); return; }
    if (t < BACK) {                                  // 整幅往上滚，露出黑条
      const u = (t - (BACK - 0.125)) / 0.125, dy = Math.round(H * (0.15 + 0.7 * u));
      ctx.drawImage(cur, 0, dy - H - 60); ctx.drawImage(cur, 0, dy); ctx.fillStyle = '#05060a'; ctx.fillRect(0, dy - 60, W, 60);
      tears(ctx, cur, Math.floor(t * 24), 5, 200);
      return;
    }
    ctx.drawImage(cur, 0, 0);
    const u = t - BACK;
    if (u < 0.17) tears(ctx, cur, Math.floor(t * 24), 4 - Math.floor(u * 20), 90 * (1 - u / 0.17) + 4);
    if (t >= 4.2 && t < 4.37) tears(ctx, cur, Math.floor(t * 24), 6, 130);
  },
};
