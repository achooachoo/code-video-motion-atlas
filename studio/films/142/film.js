// 142 绿幕抠像与去溢色：绿棚里的一朵蒲公英 → 抠出透明度蒙版 → 去掉绿边换进晴天草坡 → 风来了，种子飞走
import { seg, ease, clamp, lerp, hash, noise, fbm, spring, layer, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.3;
const C = [760, 455], R = 355;                 // 绒球中心和半径
const WIND = 4.05;

// ── 绒球：种子在三维球面上，投影后按远近画 ───────
const N = 150;
const SEEDS = Array.from({ length: N }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963 + 0.4;
  const d = [r * Math.cos(a) + (hash(i, 1) - 0.5) * 0.12, y + (hash(i, 2) - 0.5) * 0.12, r * Math.sin(a) + (hash(i, 3) - 0.5) * 0.12];
  const n = Math.hypot(...d);
  return { d: d.map((v) => v / n), len: 0.93 + hash(i, 4) * 0.13, i };
}).filter((s) => !(s.d[1] < -0.86));                    // 底下留给花茎
// 右上方先被吹走
const ORDER = SEEDS.map((s) => ({ s, k: s.d[0] * 0.9 + s.d[1] * 0.55 + (hash(s.i, 9) - 0.5) * 0.7 })).sort((a, b) => b.k - a.k);
ORDER.forEach((o, k) => { o.s.go = k < 58 ? WIND + Math.pow(k / 58, 0.8) * 1.5 + hash(o.s.i, 11) * 0.15 : 99; });

const norm = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function seedShape(s, t) {
  const tau = Math.max(0, t - s.go);
  const sway = noise(t * 0.7, s.i * 0.13, 5) * 0.02 + (t > WIND - 0.35 ? 0.05 * seg(t, WIND - 0.35, WIND + 0.3) * (1 + Math.sin(t * 9 + s.i)) * 0.5 : 0);
  let d = norm([s.d[0] + sway, s.d[1] + sway * 0.4, s.d[2]]);
  let off = [0, 0];
  if (tau > 0) {
    // 飞走：先慢慢脱开，再被风带向右上
    const run = tau * tau / (tau + 0.45);
    off = [run * (640 + hash(s.i, 21) * 420), -run * (90 + hash(s.i, 22) * 230) + Math.sin(tau * 3.1 + s.i) * 34 * Math.min(1, tau) + tau * tau * 26];
    const tilt = Math.min(1, tau * 1.3);
    d = norm([lerp(d[0], -0.35 + hash(s.i, 23) * 0.2, tilt), lerp(d[1], 0.92, tilt), lerp(d[2], (hash(s.i, 24) - 0.5) * 0.8, tilt)]);
  }
  return { d, off, tau };
}
const P = (v, off) => { const f = 1 + v[2] * 0.11; return [C[0] + v[0] * R * f + off[0], C[1] - v[1] * R * f + off[1]]; };

function drawSeed(g, s, t, front) {
  const { d, off, tau } = seedShape(s, t);
  if (front !== (d[2] > -0.15)) return;
  // 种子：从花托到冠毛顶
  const root = tau > 0 ? d.map((x) => x * 0.16 * s.len + x * 0.0) : d.map((x) => x * 0.14);
  const base = tau > 0 ? d.map((x) => x * (s.len - 0.62)) : d.map((x) => x * 0.14);
  const ach = d.map((x, k) => lerp(base[k], x * s.len, 0.3));
  const tip = d.map((x) => x * s.len * 0.8);
  const off2 = tau > 0 ? [off[0], off[1]] : off;
  const depth = 0.55 + 0.45 * clamp(d[2] + 0.75);
  const a = depth;
  const A = P(tau > 0 ? base : root, off2), B = P(ach, off2), T = P(tip, off2);
  g.globalAlpha = a;
  g.lineCap = 'round';
  g.strokeStyle = '#b79a6a'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(...B); g.lineTo(...T); g.stroke();
  g.strokeStyle = '#7a5424'; g.lineWidth = tau > 0 ? 6.5 : 8.5; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke();
  // 冠毛：二十多根细丝围着轴张开
  const u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u);
  for (let k = 0; k < 26; k++) {
    const q = (k / 26) * Math.PI * 2 + hash(s.i, k) * 0.3;
    const spread = 0.25 + hash(s.i, k, 2) * 0.12, up = 0.13 + hash(s.i, k, 3) * 0.12;
    const e = tip.map((x, j) => x + (u[j] * Math.cos(q) + v[j] * Math.sin(q)) * spread + d[j] * up);
    const m = tip.map((x, j) => x + (u[j] * Math.cos(q) + v[j] * Math.sin(q)) * spread * 0.42 + d[j] * up * 0.75);
    const E = P(e, off2), M = P(m, off2);
    g.globalAlpha = a * (0.55 + 0.4 * hash(s.i, k, 4));
    g.strokeStyle = '#fffdf6'; g.lineWidth = tau > 0 ? 2.1 : 1.55;
    g.beginPath(); g.moveTo(...T); g.quadraticCurveTo(...M, ...E); g.stroke();
  }
  g.globalAlpha = a; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(T[0], T[1], 3.2, 0, 7); g.fill();
  g.globalAlpha = 1;
}

function stem(g) {
  const grad = g.createLinearGradient(C[0] - 30, 0, C[0] + 40, 0);
  grad.addColorStop(0, '#4f6a1f'); grad.addColorStop(0.55, '#9fb04a'); grad.addColorStop(0.8, '#d7d98a'); grad.addColorStop(1, '#8b9a40');
  g.strokeStyle = grad; g.lineCap = 'round'; g.lineWidth = 30;
  g.beginPath(); g.moveTo(C[0] - 90, H + 40); g.bezierCurveTo(C[0] - 90, 880, C[0] + 22, 700, C[0], C[1] + 34); g.stroke();
  // 茎上的细毛
  g.strokeStyle = 'rgba(255,255,240,.7)'; g.lineWidth = 1.1;
  for (let i = 0; i < 260; i++) {
    const u = hash(i, 31), x = bez(C[0] - 90, C[0] - 90, C[0] + 22, C[0], u), y = bez(H + 40, 880, 700, C[1] + 34, u), side = i % 2 ? 1 : -1;
    g.beginPath(); g.moveTo(x + side * 14, y); g.lineTo(x + side * (22 + hash(i, 32) * 9), y - 7 - hash(i, 33) * 8); g.stroke();
  }
  // 两片锯齿叶：沿叶脉给宽度，边上切出倒向的齿
  for (const [dir, len, lift, wid] of [[-1, 540, 250, 92], [1, 470, 185, 80]]) {
    const sx = C[0] - 85 + dir * 10, q = (u) => [sx + dir * len * u, H + 30 - lift * Math.sin(u * 2.05)];
    const edge = (side) => Array.from({ length: 61 }, (_, i) => {
      const u = i / 60, [x, y] = q(u), [x2, y2] = q(u + 0.01), n = Math.hypot(x2 - x, y2 - y);
      const tooth = 0.42 + 0.58 * ((u * 5.2 + (side > 0 ? 0.35 : 0)) % 1);
      const w = wid * Math.sin(Math.PI * Math.min(0.97, 0.06 + u * 0.94)) ** 0.8 * tooth;
      return [x - (y2 - y) / n * w * side, y + (x2 - x) / n * w * side];
    });
    const lg = g.createLinearGradient(sx, H, sx + dir * len, H - lift);
    lg.addColorStop(0, '#355214'); lg.addColorStop(1, '#86a636');
    g.fillStyle = lg; g.beginPath();
    for (const p of edge(1)) g.lineTo(...p);
    for (const p of edge(-1).reverse()) g.lineTo(...p);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(225,238,150,.8)'; g.lineWidth = 5; g.beginPath();
    for (let i = 0; i <= 30; i++) g.lineTo(...q(i / 33));
    g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(225,238,150,.45)';
    for (let i = 1; i < 6; i++) for (const side of [-1, 1]) { const [x, y] = q(i / 6.5), [x2, y2] = q(i / 6.5 + 0.11); g.beginPath(); g.moveTo(x, y); g.lineTo(x2 + side * 6, y2 + side * dir * wid * 0.42); g.stroke(); }
  }
}
const bez = (a, b, c, d, u) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;

// 前景整层（透明底）。抠像、蒙版、换底全从这一层来，三种画面对得严丝合缝
let FG, FGG, TMP, TG, LF, LG, T = 0;
// 起风后整株往右一倒再弹回
const lean = (t) => (t < WIND ? 0 : 0.05 * spring(t - WIND, 1.3, 0.32) + 0.006 * noise(t * 3, 4) * seg(t, WIND, WIND + 0.5));
function foreground(t, g = FGG, view = null) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  if (view) g.setTransform(...view);
  const k = lean(t);
  g.translate(C[0] - 90, H + 40); g.rotate(k); g.translate(-(C[0] - 90), -(H + 40));
  stem(g);
  for (const s of SEEDS) drawSeed(g, s, t, false);
  // 花托
  const rg = g.createRadialGradient(C[0] + 14, C[1] - 16, 4, C[0], C[1], 62);
  rg.addColorStop(0, '#e9e3b0'); rg.addColorStop(0.6, '#a9a25a'); rg.addColorStop(1, '#5d6a26');
  g.fillStyle = rg; g.beginPath(); g.arc(C[0], C[1], 56, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const r = Math.sqrt(hash(i, 41)) * 50, a = hash(i, 42) * 7; g.fillStyle = i % 3 ? '#6b5a22' : '#f4eec4'; g.beginPath(); g.arc(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), 3.2, 0, 7); g.fill(); }
  for (const s of SEEDS) drawSeed(g, s, t, true);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

// ── 绿幕棚 ─
const studio = () => layer('studio', W, H, (g) => {
  const lg = g.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, '#12b53c'); lg.addColorStop(0.7, '#17c945'); lg.addColorStop(0.8, '#0fa836'); lg.addColorStop(1, '#19c247');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  for (const [x, y, r, a] of [[1500, 200, 900, 0.32], [200, 800, 700, 0.14]]) { const r0 = g.createRadialGradient(x, y, 0, x, y, r); r0.addColorStop(0, `rgba(210,255,190,${a})`); r0.addColorStop(1, 'rgba(210,255,190,0)'); g.fillStyle = r0; g.fillRect(0, 0, W, H); }
  // 幕布的竖向褶子
  for (let i = 0; i < 16; i++) { const x = hash(i, 51) * W, w = 40 + hash(i, 52) * 130; const lg2 = g.createLinearGradient(x - w, 0, x + w, 0); lg2.addColorStop(0, 'rgba(0,60,10,0)'); lg2.addColorStop(0.5, i % 2 ? 'rgba(0,60,10,.09)' : 'rgba(230,255,200,.07)'); lg2.addColorStop(1, 'rgba(0,60,10,0)'); g.fillStyle = lg2; g.fillRect(x - w, 0, w * 2, 870); }
});

// ── 晴天草坡 ─
const meadow = () => layer('meadow', W, H, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 820);
  sky.addColorStop(0, '#1466cc'); sky.addColorStop(0.5, '#3f98ea'); sky.addColorStop(1, '#cdebff');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // 积云：噪声算密度，绒球背后和种子飞过的地方留给深蓝天
  const cw = 480, ch = 210, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const cg = c.getContext('2d'), im = cg.createImageData(cw, ch);
  const blobs = [[60, 118, 75, 40], [28, 140, 60, 30], [395, 132, 95, 46], [455, 150, 70, 34], [300, 170, 80, 26], [130, 172, 90, 22], [470, 40, 46, 24]];
  const dens = (x, y) => { let d = 0; for (const [bx, by, rx, ry] of blobs) { const dy = (y - by) / (y > by ? ry * 0.45 : ry); d = Math.max(d, 1 - Math.hypot((x - bx) / rx, dy)); } return d * 1.5 + fbm(x / 22, y / 18, 7, 5) * 0.75 - 0.28; };
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const d = dens(x, y), a = clamp(d * 3.2), lit = clamp(0.62 + (d - dens(x + 5, y - 9)) * 1.3);
    im.data.set([lerp(176, 255, lit), lerp(204, 253, lit), lerp(236, 248, lit), a * 255], (y * cw + x) * 4);
  }
  cg.putImageData(im, 0, 0);
  g.filter = 'blur(5px)'; g.drawImage(c, 0, 0, W, ch * 4);
  g.filter = 'blur(9px)';
  const hill = (y0, amp, seed, col0, col1) => { const hg = g.createLinearGradient(0, y0 - amp, 0, H); hg.addColorStop(0, col0); hg.addColorStop(1, col1); g.fillStyle = hg; g.beginPath(); g.moveTo(-40, H + 40); for (let x = -40; x <= W + 40; x += 24) g.lineTo(x, y0 + noise(x / 420, seed) * amp); g.lineTo(W + 40, H + 40); g.fill(); };
  hill(790, 50, 3, '#a7d4a4', '#8cc271'); hill(860, 70, 8, '#b9d957', '#6fa82e'); hill(960, 50, 15, '#9ccb3a', '#4f8a1f');
  for (let i = 0; i < 420; i++) { const x = hash(i, 61) * W, y = 850 + hash(i, 62) * 240, r = 3 + (y - 850) / 26; g.fillStyle = hash(i, 63) > 0.45 ? '#ffd722' : '#ffffff'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, 0, 7); g.fill(); }
  g.filter = 'blur(5px)';
  for (let i = 0; i < 520; i++) { const x = hash(i, 71) * W, h = 40 + hash(i, 72) * 130 * (Math.abs(x - C[0]) > 380 ? 1.3 : 0.7); g.strokeStyle = ['#5f9a1f', '#8cc534', '#b8de56', '#3f7a18'][i % 4]; g.lineWidth = 5 + hash(i, 73) * 6; g.beginPath(); g.moveTo(x, H + 20); g.quadraticCurveTo(x + (hash(i, 74) - 0.3) * 30, H - h * 0.6, x + (hash(i, 75) - 0.3) * 110, H - h); g.stroke(); }
  g.filter = 'none';
});

// 最前面几丛草：风一来朝右倒，看得见是风干的
function grass(ctx, t) {
  const gust = t < WIND - 0.2 ? 0 : 0.8 * spring(t - WIND + 0.2, 1.1, 0.4) + 0.25 * noise(t * 2.5, 9) * seg(t, WIND, WIND + 0.4);
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = i % 2 ? 1180 + hash(i, 81) * 760 : -40 + hash(i, 81) * 420, h = 90 + hash(i, 82) * 190;
    const bend = (hash(i, 83) - 0.45) * 80 + gust * h * (0.55 + 0.15 * Math.sin(t * 7 + x / 90));
    const wd = 8 + hash(i, 84) * 9, tx = x + bend, ty = H - h + Math.abs(bend) * 0.25, mx = x + bend * 0.2, my = H - h * 0.65;
    ctx.fillStyle = ['#4c8a18', '#79b52a', '#a9d445'][i % 3];                 // 草叶根宽尖细
    ctx.beginPath(); ctx.moveTo(x - wd, H + 30); ctx.quadraticCurveTo(mx - wd * 0.55, my, tx, ty); ctx.quadraticCurveTo(mx + wd * 0.55, my + 6, x + wd, H + 30); ctx.fill();
  }
}
const tmp = (draw) => { TG.save(); TG.clearRect(0, 0, W, H); draw(TG); TG.restore(); return TMP; };

// ── 抠像器：对着绿幕画面和空景底板逐像素算，蒙版不是从素材里偷来的 ──
const LO = 0.5;                                          // 低于这个“绿超出量”一律算实心，保住绿叶
function chroma(F, plate, n, out) {
  const { raw, fg, soft, mat } = out;                      // 绿幕画面、去溢色前景、未去溢色前景、蒙版
  for (let i = 0; i < n; i += 4) {
    const j = i % plate.length, Br = plate[j], Bg = plate[j + 1], Bb = plate[j + 2];
    const a = F[i + 3] / 255;
    let r = Br, g = Bg, b = Bb;
    if (a > 0) {                                           // 拍摄这一步：浅色细丝被绿幕反光染绿
      const s = 0.24 * Math.min(F[i], F[i + 1], F[i + 2]) / 255;
      r = a * (F[i] + (40 - F[i]) * s) + (1 - a) * Br; g = a * (F[i + 1] + (225 - F[i + 1]) * s) + (1 - a) * Bg; b = a * (F[i + 2] + (60 - F[i + 2]) * s) + (1 - a) * Bb;
    }
    if (raw) { raw[i] = r; raw[i + 1] = g; raw[i + 2] = b; raw[i + 3] = 255; }
    const x = clamp((g - Math.max(r, b)) / (Bg - Math.max(Br, Bb)));      // 绿超出量：和空景比
    let al = clamp((1 - x) / (1 - LO)); if (al < 0.03) al = 0;
    if (mat) { const m = 5 + al * 250; mat[i] = m; mat[i + 1] = m; mat[i + 2] = m; mat[i + 3] = 255; }
    const au = Math.max(1 - x, 0.08), w = ease.move(clamp((x - 0.4) / 0.18));
    const pr = r, pg = g, pb = b;                          // 没处理过的颜色，留给放大镜对照
    if (w > 0) {                                           // 半透明的边：把混进来的底色减掉
      r += (clamp((r - (1 - au) * Br) / au, 0, 255) - r) * w; g += (clamp((g - (1 - au) * Bg) / au, 0, 255) - g) * w; b += (clamp((b - (1 - au) * Bb) / au, 0, 255) - b) * w;
    }
    if (soft) { soft[i] = pr; soft[i + 1] = pg; soft[i + 2] = pb; soft[i + 3] = al * 255; }
    if (w > 0 || Math.min(r, b) > 0.55 * g) {              // 去溢色：绿不许高过红蓝，丢掉的亮度补回来
      const m = Math.max(r, b); if (g > m) { const d = 0.6 * (g - m); g = m + d; r += d; b += d; }
    }
    fg[i] = r; fg[i + 1] = g; fg[i + 2] = b; fg[i + 3] = al * 255;
  }
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const buf = (w, h) => { const c = canvas(w, h), g = c.getContext('2d'); return { c, g, im: g.createImageData(w, h) }; };
let RAW, KEY, MAT, LFG, LSOFT, PLATE, LPLATE;
function keyFrame() {
  chroma(FGG.getImageData(0, 0, W, H).data, PLATE, W * H * 4, { raw: RAW.im.data, fg: KEY.im.data, mat: MAT.im.data });
  for (const b of [RAW, KEY, MAT]) b.g.putImageData(b.im, 0, 0);
}
const raw = (ctx) => ctx.drawImage(RAW.c, 0, 0);
const matte = (ctx) => ctx.drawImage(MAT.c, 0, 0);
function comp(ctx) {
  ctx.drawImage(meadow(), 0, 0);
  ctx.save(); ctx.shadowColor = 'rgba(30,70,120,.28)'; ctx.shadowBlur = 26; ctx.drawImage(KEY.c, 0, 0); ctx.restore();
  grass(ctx, T);
}

const wipe = (t) => ({ a: lerp(-30, W + 30, seg(t, 0.6, 1.5, ease.glide)), b: lerp(-30, W + 30, seg(t, 2.05, 2.95, ease.glide)) });
function bar(ctx, x) {
  if (x < 0 || x > W) return;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x - 9, 0, 18, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, 0, 8, H);
  ctx.beginPath(); ctx.arc(x, 110 + 850 * 0.5, 34, 0, 7); ctx.fill();
  ctx.fillStyle = '#111'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 23, 535); ctx.lineTo(x + d * 8, 522); ctx.lineTo(x + d * 8, 548); ctx.fill(); }
}
function tag(ctx, s, x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '700 46px "HarmonyOS Sans SC","Microsoft YaHei"';
  const w = ctx.measureText(s).width + 56;
  ctx.fillStyle = 'rgba(12,16,22,.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, 78, 39); ctx.fill();
  text(ctx, s, x + 28, y + 56, { size: 46, weight: 700, family: '"HarmonyOS Sans SC","Microsoft YaHei"', fill: '#fff' });
  ctx.restore();
}

// 放大镜：同一撮冠毛，左半带绿边，右半去掉之后
const LP = [C[0] + 252, C[1] - 222], LC = [1500, 520], LR = 290, Z = 3.4;
function loupe(ctx, t) {
  const k = spring(t - 3.05, 2.6, 0.72) * (1 - seg(t, 4.1, 4.35, ease.leave));
  if (k <= 0.01) return;
  const r = LR * k;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(LP[0], LP[1], r / Z, 0, 7); ctx.stroke();
  const ang = Math.atan2(LC[1] - LP[1], LC[0] - LP[0]);
  ctx.beginPath(); ctx.moveTo(LP[0] + Math.cos(ang) * r / Z, LP[1] + Math.sin(ang) * r / Z); ctx.lineTo(LC[0] - Math.cos(ang) * r, LC[1] - Math.sin(ang) * r); ctx.stroke();
  ctx.beginPath(); ctx.arc(LC[0], LC[1], r, 0, 7); ctx.clip();
  // 分界从右扫到左：扫过的地方绿边没了
  const split = lerp(LC[0] + r, LC[0] - r, seg(t, 3.35, 3.95, ease.glide));
  const zk = Z * k, view = [zk, 0, 0, zk, LC[0] - LP[0] * zk, LC[1] - LP[1] * zk];
  foreground(t, LG, view);                                  // 按放大倍数重画一遍细丝，放大了也是实线
  const D = LR * 2;
  chroma(LG.getImageData(LC[0] - LR, LC[1] - LR, D, D).data, LPLATE, D * D * 4, { fg: LFG.im.data, soft: LSOFT.im.data });
  for (const b of [LFG, LSOFT]) b.g.putImageData(b.im, 0, 0);
  const paint = (b, x0, x1) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, LC[1] - r, x1 - x0, r * 2); ctx.clip();
    ctx.fillStyle = '#2b6fb8'; ctx.fillRect(LC[0] - r, LC[1] - r, r * 2, r * 2);
    ctx.drawImage(b.c, LC[0] - LR, LC[1] - LR);
    ctx.restore();
  };
  paint(LSOFT, LC[0] - r, split);                          // 左边：按蒙版抠出来直接叠，边上带着绿
  paint(LFG, split, LC[0] + r);
  ctx.fillStyle = '#fff'; ctx.fillRect(split - 3, LC[1] - r, 6, r * 2);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(LC[0], LC[1], r + 4, 0, 7); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(LC[0], LC[1], r, 0, 7); ctx.stroke(); ctx.restore();
  tag(ctx, t < 3.65 ? '绿边' : '去绿后', LC[0] - (t < 3.65 ? 72 : 95), LC[1] + LR - 20, k);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '绿幕抠出蒲公英，换进草坡，风吹走种子', cam: '固定机位', why: '固定机位才能对照同一根细丝', hero: '蒲公英绒球，占画面高七成', view: '主角、细节' }],
  events: [{ t: 0.6, what: '划出蒙版' }, { t: 2.05, what: '换底' }, { t: 3.05, what: '放大看绿边' }, { t: WIND, what: '起风' }],
  load() {
    [FG, TMP, LF] = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
    FGG = FG.getContext('2d', { willReadFrequently: true }); TG = TMP.getContext('2d'); LG = LF.getContext('2d', { willReadFrequently: true });
    [RAW, KEY, MAT] = [0, 1, 2].map(() => buf(W, H)); [LFG, LSOFT] = [0, 1].map(() => buf(LR * 2, LR * 2));
    PLATE = studio().getContext('2d').getImageData(0, 0, W, H).data;
    LPLATE = studio().getContext('2d').getImageData(LP[0], LP[1], 1, 1).data;
    studio(); meadow();
  },
  draw(ctx, t) {
    T = t;
    foreground(t);
    keyFrame();
    const w = wipe(t);
    const part = (x0, x1, f) => { if (x1 <= Math.max(0, x0)) return; ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip(); f(); ctx.restore(); };
    part(Math.max(w.a, w.b), W, () => raw(ctx));
    part(w.b, w.a, () => matte(ctx));
    part(-40, w.b, () => comp(ctx));
    bar(ctx, w.a); bar(ctx, w.b);
    tag(ctx, '绿幕原片', 70, 60, 1 - seg(t, 0.8, 1.0));
    tag(ctx, '透明度蒙版', 70, 60, seg(t, 1.3, 1.5) * (1 - seg(t, 2.25, 2.45)));
    tag(ctx, '换底合成', 70, 60, seg(t, 2.75, 2.95) * (1 - seg(t, 4.2, 4.45)));
    loupe(ctx, t);
  },
};
