// 027 绳线摆动：午后小院的晾衣绳。扫帚往上一磕，一个鼓包沿绳子跑过去，衣服挨个蹦起来，到钉死的那头翻个面弹回来。
import { clamp, lerp, ease, seg, keys, hash, noise, layer, poly } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 4.8, PI = Math.PI, TAU = PI * 2;

// ───────── 绳子：两端钉死；鼓包是一个行波，撞到钉子翻面反射，越跑越小 ─────────
const XA = 110, XB = 1810, L = XB - XA, YA = 268, YB = 292, SAG = 74;
const X0 = XA + 120, HIT = 0.82, SPEED = 1900, PW = 0.24;       // 扫帚磕在 X0
const sag = (x) => { const u = (x - XA) / L; return lerp(YA, YB, u) + SAG * 4 * u * (1 - u); };
const pulse = (q) => (q <= 0 || q >= PW ? 0 : Math.sin(PI * Math.pow(q / PW, 0.8)) ** 2);
const AMP = 168;
function lift(x, t) {                                               // 绳子在 x 处往上抬了多少
  const span = XB - X0, at = (xx) => {
    let d = 0;
    for (let n = 0; n < 5; n++) for (const [dist, sign] of [[xx - X0 + 2 * n * span, 1], [2 * span - (xx - X0) + 2 * n * span, -1]]) d += sign * pulse(t - HIT - dist / SPEED) * Math.exp(-dist / (span * 2.3));
    return d * AMP;
  };
  const e = clamp((x - XA) / 190);                                  // 靠左钉子那一小段顺势收到零
  return at(x) * e * e * (3 - 2 * e);
}
const ropeY = (x, t) => sag(x) - lift(x, t);

// ───────── 晾着的东西 ─────────
const ITEMS = [
  { kind: 'tee', x: 440, w: 290, h: 330, c: '#ffd21f', d: '#e0a500', f: 1.7 },
  { kind: 'dress', x: 748, w: 236, h: 468, c: '#ee4a33', d: '#b92a1c', f: 1.4 },
  { kind: 'towel', x: 1060, w: 268, h: 386, c: '#12a5a0', d: '#08767a', f: 1.5 },
  { kind: 'shorts', x: 1368, w: 232, h: 268, c: '#2b62d9', d: '#1b419a', f: 1.9 },
  { kind: 'sock', x: 1560, w: 76, h: 190, c: '#f2f0ea', d: '#c9c4bb', f: 2.3 },
  { kind: 'sock', x: 1668, w: 76, h: 190, c: '#f2f0ea', d: '#c9c4bb', f: 2.3, fly: true },
];
// 下摆比夹子慢半拍：每件各算一个弹簧，先整段算好
let HEM;
function simulate() {
  const dt = 1 / 240;
  HEM = ITEMS.map((it) => {
    const out = []; let y = 0, v = 0, s = 0, sv = 0;
    for (let i = 0; i <= Math.ceil((DUR + 0.2) * 240); i++) {
      const t = i * dt, top = lift(it.x, t), slope = (lift(it.x + 60, t) - lift(it.x - 60, t)) / 120;
      const w = TAU * it.f * 1.5; v += (w * w * (top - y) - 2 * 0.2 * w * v) * dt; y += v * dt;
      const ws = TAU * it.f * 0.75; sv += (ws * ws * (-slope * 85 - s) - 2 * 0.14 * ws * sv) * dt; s += sv * dt;
      out.push([y - top, s]);
    }
    return out;
  });
}
const hem = (i, t) => HEM[i][clamp(Math.round(t * 240), 0, HEM[i].length - 1)];

// 形状写在 (u, v) 里：u 从 -0.5 到 0.5 是左右，v 从 0（绳上）到 1（下摆）
const SHAPES = {
  tee: [[-0.5, 0], [-0.3, 0.015], [-0.14, 0.02], [-0.07, 0.085], [0.07, 0.085], [0.14, 0.02], [0.3, 0.015], [0.5, 0], [0.64, 0.27], [0.47, 0.37], [0.36, 0.25], [0.39, 1], [0, 1.02], [-0.39, 1], [-0.36, 0.25], [-0.47, 0.37], [-0.64, 0.27]],
  dress: [[-0.3, 0], [-0.19, 0.01], [-0.1, 0.075], [0.1, 0.075], [0.19, 0.01], [0.3, 0], [0.34, 0.14], [0.22, 0.34], [0.33, 0.55], [0.52, 0.98], [0.22, 1.02], [0, 0.985], [-0.22, 1.02], [-0.52, 0.98], [-0.33, 0.55], [-0.22, 0.34], [-0.34, 0.14]],
  towel: [[-0.5, 0], [-0.17, 0], [0.17, 0], [0.5, 0], [0.505, 0.5], [0.5, 1], [0.17, 1.015], [-0.17, 0.99], [-0.5, 1.01], [-0.505, 0.5]],
  shorts: [[-0.42, 0], [0, 0], [0.42, 0], [0.5, 0.96], [0.3, 1.02], [0.1, 0.98], [0, 0.46], [-0.1, 0.98], [-0.3, 1.02], [-0.5, 0.96]],
  sock: [[-0.42, 0], [0.42, 0], [0.4, 0.62], [0.75, 0.78], [0.82, 0.96], [0.45, 1.03], [-0.1, 0.99], [-0.42, 0.82], [-0.42, 0.4]],
};
function mapper(it, i, t) {
  const [dy, sway] = hem(i, t), half = it.w / 2;
  return (u, v) => {
    const x = it.x + u * it.w, pinned = ropeY(it.x + clamp(u, -0.5, 0.5) * it.w, t) + 4;
    const k = Math.pow(clamp(v), 1.3), flap = dy * k, ripple = 9 * Math.sin(u * 9 + t * 5 + i) * v * Math.min(1, Math.abs(sway) / 14 + 0.12);
    return [x + sway * k * 1.2 + flap * u * 0.35 + 3 * Math.sin(v * 3 + t * 1.6 + i * 2) * v, pinned + v * it.h * (1 - flap * 0.00045) - flap * 0.85 + ripple + (half && 0)];
  };
}
function outline(M, pts) {
  const p = new Path2D();
  pts.forEach(([u, v], i) => {
    const [a, b] = pts[(i + 1) % pts.length];
    for (let k = 0; k < 8; k++) { const q = k / 8, xy = M(lerp(u, a, q), lerp(v, b, q)); i || k ? p.lineTo(...xy) : p.moveTo(...xy); }
  });
  p.closePath(); return p;
}
const line = (ctx, M, pts) => { ctx.beginPath(); pts.forEach(([u, v], i) => (i ? ctx.lineTo(...M(u, v)) : ctx.moveTo(...M(u, v)))); ctx.stroke(); };
function cloth(ctx, it, i, t) {
  const M = mapper(it, i, t), p = outline(M, SHAPES[it.kind]), [, sway] = hem(i, t);
  ctx.fillStyle = it.c; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  // 竖向褶子：左亮右暗，跟着摆动挪
  for (let k = 0; k < 7; k++) {
    const u = -0.55 + k * 0.18 + 0.07 * hash(i, k) + sway * 0.001, w = 0.05 + 0.05 * hash(i, k, 2);
    ctx.fillStyle = k % 2 ? 'rgba(255,255,255,.17)' : 'rgba(30,10,70,.13)';
    ctx.beginPath(); ctx.moveTo(...M(u, 0.06)); for (let v = 0.2; v <= 1.05; v += 0.17) ctx.lineTo(...M(u + w * v * 0.9 + 0.02 * Math.sin(v * 7 + k), v)); for (let v = 1.05; v >= 0.2; v -= 0.17) ctx.lineTo(...M(u - w * v * 0.7, v)); ctx.closePath(); ctx.fill();
  }
  ctx.lineCap = 'round';
  if (it.kind === 'towel') { ctx.strokeStyle = '#f7f3e8'; for (const [v, lw] of [[0.7, 26], [0.78, 8], [0.84, 8]]) { ctx.lineWidth = lw; line(ctx, M, [[-0.56, v], [-0.25, v], [0, v], [0.25, v], [0.56, v]]); } }
  if (it.kind === 'dress') { ctx.fillStyle = '#fff6e8'; for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const u = -0.48 + c * 0.19 + (r % 2) * 0.095, v = 0.1 + r * 0.105; const [x, y] = M(u, v); ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); } }
  if (it.kind === 'sock') { ctx.strokeStyle = '#e23b2e'; ctx.lineWidth = 13; for (const v of [0.14, 0.27]) line(ctx, M, [[-0.6, v], [0, v + 0.008], [0.6, v]]); ctx.fillStyle = '#2b62d9'; ctx.beginPath(); ctx.arc(...M(0.72, 0.93), 24, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(...M(-0.3, 0.82), 20, 0, TAU); ctx.fill(); }
  const g = ctx.createLinearGradient(it.x - it.w * 0.6, 0, it.x + it.w * 0.7, 0); g.addColorStop(0, 'rgba(255,244,200,.28)'); g.addColorStop(0.45, 'rgba(255,244,200,0)'); g.addColorStop(1, 'rgba(20,20,90,.2)'); ctx.fillStyle = g; ctx.fillRect(it.x - it.w, 0, it.w * 2, H);
  ctx.restore();
  ctx.strokeStyle = it.d; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.lineWidth = 4; ctx.strokeStyle = it.d;
  if (it.kind === 'tee') { line(ctx, M, [[-0.07, 0.085], [0, 0.12], [0.07, 0.085]]); line(ctx, M, [[-0.36, 0.25], [-0.33, 0.12]]); line(ctx, M, [[0.36, 0.25], [0.33, 0.12]]); line(ctx, M, [[-0.38, 0.94], [0, 0.96], [0.38, 0.94]]); }
  if (it.kind === 'dress') { ctx.lineWidth = 12; line(ctx, M, [[-0.22, 0.34], [-0.1, 0.355], [0, 0.36], [0.1, 0.355], [0.22, 0.34]]); }
  if (it.kind === 'shorts') { line(ctx, M, [[-0.43, 0.09], [0, 0.1], [0.43, 0.09]]); line(ctx, M, [[0, 0.1], [0, 0.46]]); line(ctx, M, [[-0.3, 0.14], [-0.36, 0.34], [-0.46, 0.36]]); line(ctx, M, [[0.3, 0.14], [0.36, 0.34], [0.46, 0.36]]); }
}
function peg(ctx, x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  for (const s of [-1, 1]) { ctx.fillStyle = s < 0 ? '#e6b877' : '#c58f4e'; ctx.beginPath(); ctx.roundRect(s * 5 - 5, -26, 10, 52, 4); ctx.fill(); }
  ctx.fillStyle = '#8a8d93'; ctx.fillRect(-11, -6, 22, 7); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-9, -24, 3, 46);
  ctx.restore();
}
const pinsOf = (it) => (it.kind === 'sock' ? [0] : it.kind === 'dress' ? [-0.25, 0.25] : it.kind === 'tee' ? [-0.4, 0.4] : [-0.38, 0.38]);

// ───────── 飞出去的那只袜子 ─────────
const LAUNCH = HIT + (1668 - X0) / SPEED + 0.09, LAND = LAUNCH + 1.02, BASKET = [1650, 938];
function flying(ctx, t) {
  const it = ITEMS[5], q = clamp((t - LAUNCH) / (LAND - LAUNCH)); if (t >= LAND + 0.12) return;
  const x0 = it.x, y0 = ropeY(it.x, LAUNCH) + 90, x = lerp(x0, BASKET[0], q) + 120 * Math.sin(q * PI), y = y0 + (BASKET[1] - y0) * q * q - 480 * q * (1 - q) + (t > LAND ? (t - LAND) * 500 : 0);
  ctx.save(); ctx.translate(x, y); ctx.rotate(TAU * 1.75 * q + 0.4 * Math.sin(q * 9));
  const p = poly(SHAPES.sock.map(([u, v]) => [u * it.w, (v - 0.5) * it.h]));
  ctx.fillStyle = it.c; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.fillStyle = '#e23b2e'; ctx.fillRect(-60, -76, 120, 13); ctx.fillRect(-60, -51, 120, 13); ctx.fillStyle = '#2b62d9'; ctx.beginPath(); ctx.arc(55, 82, 24, 0, TAU); ctx.arc(-23, 61, 20, 0, TAU); ctx.fill(); ctx.restore();
  ctx.strokeStyle = it.d; ctx.lineWidth = 3; ctx.stroke(p); ctx.restore();
}
function basket(ctx, t) {
  const q = t - LAND, j = q > 0 ? Math.exp(-q * 7) * Math.sin(q * 30) : 0;
  ctx.save(); ctx.translate(BASKET[0], BASKET[1] + 118); ctx.rotate(0.05 * j); ctx.scale(1 + 0.05 * j, 1 - 0.07 * j); ctx.translate(0, -118);
  const body = poly([[-135, -6], [135, -6], [106, 116], [-106, 116]]);
  ctx.fillStyle = '#b97a34'; ctx.fill(body); ctx.save(); ctx.clip(body);
  for (let r = 0; r < 7; r++) for (let c = -8; c < 9; c++) { ctx.fillStyle = (r + c) % 2 ? '#d89a4c' : '#9a6126'; ctx.beginPath(); ctx.roundRect(c * 30 + (r % 2) * 15 - 16, r * 19 - 4, 32, 15, 7); ctx.fill(); }
  const g = ctx.createLinearGradient(-135, 0, 135, 0); g.addColorStop(0, 'rgba(255,230,160,.3)'); g.addColorStop(1, 'rgba(60,30,40,.38)'); ctx.fillStyle = g; ctx.fillRect(-140, -10, 280, 140); ctx.restore();
  ctx.strokeStyle = '#7e4a1a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-138, -6); ctx.lineTo(138, -6); ctx.stroke(); ctx.strokeStyle = '#e0a85c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-134, -11); ctx.lineTo(134, -11); ctx.stroke();
  if (t > LAND) { ctx.fillStyle = '#f2f0ea'; ctx.beginPath(); ctx.moveTo(-46, -14); ctx.quadraticCurveTo(-20, -52, 22, -40); ctx.quadraticCurveTo(62, -30, 66, 14); ctx.quadraticCurveTo(40, 30, 28, -8); ctx.quadraticCurveTo(0, -22, -20, -12); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e23b2e'; ctx.fillRect(-24, -40, 10, 26); ctx.fillRect(-4, -45, 10, 26); }
  ctx.restore();
}

// ───────── 扫帚：从左下伸进来，先往下压，再往上一磕 ─────────
function broom(ctx, t) {
  const yHit = sag(X0) + 16;
  const y = keys(t, [[0, 760], [0.34, 640, ease.arrive], [0.62, 712, ease.move], [HIT, yHit, ease.leave], [HIT + 0.09, yHit - 128, ease.arrive], [HIT + 0.3, yHit - 96, ease.move], [HIT + 1.0, 900, ease.move], [DUR, 920]]);
  const x = keys(t, [[0, -60], [0.34, 190, ease.arrive], [0.62, 170], [HIT, X0 - 4, ease.leave], [HIT + 0.3, X0 + 6], [HIT + 1.0, 120, ease.move], [DUR, 105]]);
  const a = keys(t, [[0, 0.9], [0.34, 0.66], [0.62, 0.78], [HIT, 0.5, ease.leave], [HIT + 0.15, 0.3], [HIT + 1.0, 0.62], [DUR, 0.64]]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);                  // 原点是扫帚头顶端，帚柄朝左下
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#8a5426'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(0, 900); ctx.stroke();
  ctx.strokeStyle = '#d29a55'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-8, 150); ctx.lineTo(-8, 900); ctx.stroke();
  for (let i = 0; i < 120; i++) {
    const u = hash(i, 21) - 0.5, len = 0.82 + 0.25 * hash(i, 22);
    ctx.strokeStyle = ['#e9b84a', '#d79a2e', '#f4cf6e', '#b9801f'][i % 4]; ctx.lineWidth = 3 + 3 * hash(i, 23);
    ctx.beginPath(); ctx.moveTo(u * 46, 150); ctx.quadraticCurveTo(u * 130, 90, u * 190 + 6 * Math.sin(i), 150 - 160 * len + Math.abs(u) * 40); ctx.stroke();
  }
  ctx.fillStyle = '#c8362a'; ctx.beginPath(); ctx.roundRect(-34, 118, 68, 40, 10); ctx.fill();
  ctx.strokeStyle = '#f2d9a0'; ctx.lineWidth = 4; for (const yy of [128, 148]) { ctx.beginPath(); ctx.moveTo(-32, yy); ctx.lineTo(32, yy); ctx.stroke(); }
  ctx.restore();
}
function dust(ctx, t) {
  const q = t - HIT - 0.02; if (q < 0 || q > 0.6) return;
  for (let i = 0; i < 34; i++) {
    const a = -PI / 2 + (hash(i, 31) - 0.5) * 3.4, d = (60 + 190 * hash(i, 32)) * (1 - Math.exp(-q * 7));
    ctx.fillStyle = `rgba(214,190,150,${0.75 * (1 - q / 0.6)})`; ctx.beginPath(); ctx.arc(X0 + Math.cos(a) * d, sag(X0) - 20 + Math.sin(a) * d * 0.8 + 90 * q * q, 3 + 9 * hash(i, 33) * (1 - q), 0, TAU); ctx.fill();
  }
}

// ───────── 院墙、天、地 ─────────
let BG, SH, SHG;
const SUN = [96, 128];                                              // 影子往右下偏这么多
function build() {
  BG = layer('yard', W, H, (g) => {
    let q = g.createLinearGradient(0, 0, 0, 190); q.addColorStop(0, '#0f55c4'); q.addColorStop(1, '#4f9ae8'); g.fillStyle = q; g.fillRect(0, 0, W, 190);
    // 白灰墙
    g.fillStyle = '#f4ecdd'; g.fillRect(0, 138, W, 860);
    for (let i = 0; i < 9000; i++) { const x = hash(i, 1) * W, y = 138 + hash(i, 2) * 850, r = 2 + 9 * hash(i, 3) ** 3; g.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,.32)' : 'rgba(150,125,95,.075)'; g.beginPath(); g.ellipse(x, y, r * 1.6, r, hash(i, 5) * 3, 0, TAU); g.fill(); }
    q = g.createLinearGradient(0, 138, W, 998); q.addColorStop(0, 'rgba(255,226,160,.28)'); q.addColorStop(1, 'rgba(120,130,190,.2)'); g.fillStyle = q; g.fillRect(0, 138, W, 860);
    // 墙头瓦
    for (let x = -20; x < W + 40; x += 74) { g.fillStyle = '#b4502e'; g.beginPath(); g.roundRect(x, 108, 72, 44, [30, 30, 6, 6]); g.fill(); g.fillStyle = '#d9754a'; g.beginPath(); g.roundRect(x + 10, 112, 22, 34, 11); g.fill(); g.fillStyle = 'rgba(80,30,20,.35)'; g.fillRect(x + 62, 122, 10, 30); }
    q = g.createLinearGradient(0, 152, 0, 196); q.addColorStop(0, 'rgba(90,75,120,.38)'); q.addColorStop(1, 'rgba(90,75,120,0)'); g.fillStyle = q; g.fillRect(0, 152, W, 44);
    // 地砖
    g.fillStyle = '#c4653c'; g.fillRect(0, 990, W, 90);
    for (let r = 0; r < 2; r++) for (let x = -100 + r * 80; x < W; x += 160) { g.fillStyle = ['#cf7045', '#bd5d35', '#d67c4e'][Math.floor(hash(r, x) * 3)]; g.fillRect(x + 3, 993 + r * 44, 154, 40); }
    g.fillStyle = 'rgba(70,35,40,.3)'; g.fillRect(0, 990, W, 9);
    // 右边的蓝窗和天竺葵
    const pot = (x, y, s) => { for (let i = 0; i < 26; i++) { const a = hash(i, x) * TAU, d = hash(i, x, 2) * 46 * s; g.fillStyle = i % 3 ? '#2f8a45' : '#46a857'; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y - 36 * s + Math.sin(a) * d * 0.7, 20 * s, 14 * s, a, 0, TAU); g.fill(); }
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#e8344b' : '#ff5d6c'; g.beginPath(); g.arc(x + (hash(i, x, 3) - 0.5) * 92 * s, y - 62 * s + (hash(i, x, 4) - 0.5) * 50 * s, 10 * s, 0, TAU); g.fill(); }
      g.fillStyle = '#c65f34'; g.fill(poly([[x - 46 * s, y - 18 * s], [x + 46 * s, y - 18 * s], [x + 32 * s, y + 52 * s], [x - 32 * s, y + 52 * s]])); g.fillStyle = '#e0814f'; g.fillRect(x - 52 * s, y - 28 * s, 104 * s, 18 * s); };
    pot(560, 940, 1.0); pot(690, 958, 0.72);
    // 钉绳子的铁钩
    for (const [x, y] of [[XA, YA], [XB, YB]]) { g.fillStyle = 'rgba(70,60,100,.3)'; g.beginPath(); g.arc(x + 26, y + 34, 22, 0, TAU); g.fill(); g.fillStyle = '#3b3f48'; g.beginPath(); g.arc(x, y, 23, 0, TAU); g.fill(); g.strokeStyle = '#23262d'; g.lineWidth = 11; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.stroke(); g.fillStyle = '#8f949e'; g.beginPath(); g.arc(x - 7, y - 8, 6, 0, TAU); g.fill(); }
  });
  SH = document.createElement('canvas'); SH.width = W / 4; SH.height = H / 4; SHG = SH.getContext('2d');
}
function ropePath(t) { const p = new Path2D(); p.moveTo(XA, ropeY(XA, t)); for (let x = XA + 10; x <= XB; x += 10) p.lineTo(x, ropeY(x, t)); p.lineTo(XB, ropeY(XB, t)); return p; }

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '晾衣绳', from: 0, to: DUR, what: '扫帚磕绳子，鼓包跑过去、反射回来，一只袜子飞进篮子', view: '全场、主角', hero: '晾衣绳和衣服', cam: '固定', why: '固定机位才看得清波跑到哪' }],
  events: [{ t: HIT, what: '磕绳' }, { t: LAUNCH, what: '袜子飞出' }, { t: LAND, what: '落进篮子' }, { t: 2.45, what: '波弹回来' }],
  async load() { simulate(); build(); },
  shutter: (t) => (t > 0.6 && t < 2.6 ? 10 : t > 0.5 && t < 3.6 ? 6 : 2),
  draw(ctx, t) {
    ctx.drawImage(BG, 0, 0);
    const rope = ropePath(t);
    // 墙上的影子：画在四分之一大小的画布上再放大，边缘自然发虚
    SHG.setTransform(0.25, 0, 0, 0.25, 0, 0); SHG.clearRect(0, 0, W, H); SHG.translate(...SUN);
    SHG.fillStyle = SHG.strokeStyle = '#4a4f8c'; SHG.lineWidth = 9; SHG.stroke(rope);
    ITEMS.forEach((it, i) => { if (it.fly && t > LAUNCH) return; SHG.fill(outline(mapper(it, i, t), SHAPES[it.kind])); });
    ctx.save(); ctx.globalAlpha = 0.3; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(SH, 0, 0, W, H); ctx.restore();
    ctx.fillStyle = 'rgba(90,40,50,.3)'; ctx.beginPath(); ctx.ellipse(BASKET[0] + 90, BASKET[1] + 118, 190, 20, 0, 0, TAU); ctx.fill();
    broom(ctx, t);
    ctx.strokeStyle = '#7d6a4f'; ctx.lineWidth = 9; ctx.stroke(rope); ctx.strokeStyle = '#efe0bd'; ctx.lineWidth = 4; ctx.save(); ctx.translate(0, -2); ctx.stroke(rope); ctx.restore();
    ITEMS.forEach((it, i) => {
      if (it.fly && t > LAUNCH) return;
      cloth(ctx, it, i, t);
      for (const u of pinsOf(it)) { const x = it.x + u * it.w; peg(ctx, x, ropeY(x, t) + 5, Math.atan2(ropeY(x + 14, t) - ropeY(x - 14, t), 28)); }
    });
    if (t > LAUNCH) { const q = t - LAUNCH; peg(ctx, ITEMS[5].x, ropeY(ITEMS[5].x, t) + 5, 0.9 * Math.exp(-q * 2) * Math.sin(q * 16) + 0.3); flying(ctx, t); }
    basket(ctx, t);
    dust(ctx, t);
  },
};
