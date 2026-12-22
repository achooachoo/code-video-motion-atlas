// 材料：让画面像用真东西做的。全部自带固定随机，同一个输入永远同一张图。
// 约定：light 是光来的方向 [x, y]，默认左上；全片只用一个方向。纹理跟着物体走（画在物体自己的坐标里），胶片颗粒才贴在屏幕上。
import { clamp, lerp, hash, noise, fbm, layer, poly, along } from './lib.js';
export const LIGHT = [-0.55, -0.83];
const zoomOf = (ctx) => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b); };
const rgb = (c) => { const h = c.replace('#', ''), v = h.length === 3 ? [...h].map((x) => x + x).join('') : h; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)); };
export const shade = (c, k) => { const t = k > 0 ? 255 : 0, a = Math.abs(k); return `rgb(${rgb(c).map((v) => Math.round(lerp(v, t, a))).join()})`; };   // k 正数变亮，负数变暗
export const rgba = (c, a) => `rgba(${rgb(c).join()},${a})`;
const normals = (pts) => pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
const area = (p) => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0);
// 把点变密，再沿法线推一点：手剪、手撕、手画的边。amp 是像素，step 是疏密；out 正数整体往外
export function rough(pts, amp = 2, seed = 1, step = 9, out = 0) {
  const n = Math.max(12, Math.round(pts.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0) / step)), q = Array.from({ length: n }, (_, i) => along(pts, i / n).slice(0, 2)), N = normals(q), k = area(pts) > 0 ? 1 : -1;
  return q.map((p, i) => { const d = out + amp * (fbm(i * 0.19, seed * 7.3, seed, 3) * 1.6); return [p[0] + N[i][0] * d * k, p[1] + N[i][1] * d * k]; });
}

// ── 纸 ───────────────────────────────────────────────
// 一张大纸。base 底色；grain 细颗粒强弱；blot 大块深浅；fiber 纤维根数
export function paper(key, w, h, { base = '#efe6d2', grain = 9, blot = 5, fiber = 500, seed = 1 } = {}) {
  return layer('paper' + key, w, h, (g) => {
    const s = 8, W = Math.ceil(w / s) + 1, H = Math.ceil(h / s) + 1, low = new Float32Array(W * H), c = rgb(base), d = g.createImageData(w, h);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) low[y * W + x] = fbm(x * 0.03, y * 0.03, seed, 5) * blot * 2;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const X = x / s, Y = y / s, a = X | 0, b = Y | 0, u = X - a, v = Y - b, k = b * W + a, m = lerp(lerp(low[k], low[k + 1], u), lerp(low[k + W], low[k + W + 1], u), v), n = m + (hash(x, y, seed) - 0.5) * grain * 1.4 + (hash(x >> 1, y >> 1, seed + 9) - 0.5) * grain;
      d.data[i] = c[0] + n; d.data[i + 1] = c[1] + n; d.data[i + 2] = c[2] + n; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    for (let i = 0; i < fiber; i++) { const x = hash(i, 1, seed) * w, y = hash(i, 2, seed) * h, a = hash(i, 3, seed) * 6.3, l = 8 + 26 * hash(i, 4, seed); g.strokeStyle = hash(i, 5, seed) > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(60,40,20,.10)'; g.lineWidth = 0.7 + hash(i, 6, seed); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * Math.cos(a + 0.5) * 0.5, y + l * Math.sin(a + 0.5) * 0.5, x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  });
}
// 只有纹理、没有颜色的纸面，用正片叠底盖在任何形状上
const tooth = () => paper('·tooth', 1024, 1024, { base: '#f3f3f3', grain: 13, blot: 7, fiber: 420, seed: 5 });
export function texture(ctx, pts, { a = 1, dx = 0, dy = 0 } = {}) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs) - 9, y0 = Math.min(...ys) - 9, x1 = Math.max(...xs) + 9, y1 = Math.max(...ys) + 9, s = (v, d) => Math.floor((v - d) / 1024) * 1024 + d;
  ctx.save(); ctx.clip(poly(pts)); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= a; const t = tooth();
  for (let y = s(y0, dy); y < y1; y += 1024) for (let x = s(x0, dx); x < x1; x += 1024) { const i = Math.round((x - dx) / 1024) & 1, j = Math.round((y - dy) / 1024) & 1; ctx.save(); ctx.translate(x + i * 1024, y + j * 1024); ctx.scale(i ? -1 : 1, j ? -1 : 1); ctx.drawImage(t, 0, 0); ctx.restore(); } ctx.restore();      // 相邻两块互为镜像，看不出接缝
}
// 剪纸：lift 离底多高，越高影子越远越虚；torn 大于 0 是撕边，露出白色纸芯
export function cut(ctx, pts, { fill = '#d9553f', lift = 9, light = LIGHT, edge = 1.3, wobble = 1.2, torn = 0, seed = 1, tex = 1 } = {}) {
  const z = zoomOf(ctx), body = rough(pts, torn ? torn * 0.45 : wobble, seed, torn ? 5 : 10), P = poly(body);
  ctx.save(); ctx.shadowColor = `rgba(35,22,12,${clamp(0.42 - lift * 0.006, 0.16, 0.42)})`; ctx.shadowBlur = (2 + lift * 1.7) * z; ctx.shadowOffsetX = -light[0] * lift * 1.3 * z; ctx.shadowOffsetY = -light[1] * lift * 1.3 * z; ctx.fillStyle = torn ? '#f4eee2' : fill; ctx.fill(P); ctx.restore();
  const face = torn ? poly(rough(pts, torn * 0.6, seed + 3, 5, -torn)) : P;
  if (torn) { ctx.fillStyle = fill; ctx.fill(face); }
  if (tex) texture(ctx, body, { a: tex, dx: -hash(seed) * 900, dy: -hash(seed, 2) * 900 });
  if (edge) rim(ctx, torn ? rough(pts, torn * 0.6, seed + 3, 5, -torn) : body, { light, color: 'rgba(255,255,255,.75)', dark: 'rgba(40,20,10,.28)', width: edge });
}
// 沿轮廓打边光：只亮朝光的一侧，背光侧压暗。剪影、剪纸、实体都能用
export function rim(ctx, pts, { light = LIGHT, color = 'rgba(255,240,210,.95)', dark = '', width = 3, closed = true } = {}) {
  const q = closed ? [...pts, pts[0], pts[1]] : pts, N = normals(q), k = area(pts) > 0 ? 1 : -1, l = Math.hypot(...light);
  ctx.save(); ctx.clip(poly(pts)); ctx.lineCap = 'round'; ctx.lineWidth = width * 2;
  for (let i = 1; i < q.length; i++) { const d = ((N[i][0] * light[0] + N[i][1] * light[1]) * k) / l, c = d > 0 ? color : dark; if (!c || Math.abs(d) < 0.12) continue; ctx.globalAlpha = clamp(Math.abs(d) * 1.2); ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(...q[i - 1]); ctx.lineTo(...q[i]); ctx.stroke(); }
  ctx.restore();
}

// ── 墨 ───────────────────────────────────────────────
// 一笔墨：由很多根刷毛组成。u 画到哪（0..1）；dry 越大飞白越多；press(z) 决定粗细，z 是笔画上的位置
export function ink(ctx, pts, u = 1, { width = 40, color = '#1d1b1a', dry = 0.45, seed = 1, press = (z) => Math.sin(Math.PI * clamp(z * 0.96 + 0.04)) ** 0.55 * (1.15 - 0.55 * z) } = {}) {
  if (u <= 0) return; const n = 34, L = pts.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0), m = Math.max(8, Math.round(L / 7)), end = Math.ceil(m * clamp(u));
  const S = Array.from({ length: end + 1 }, (_, i) => { const z = Math.min(i / m, u), [x, y, a] = along(pts, z); return [x, y, a, z]; });
  ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let b = 0; b < n; b++) {
    const o = (b / (n - 1)) * 2 - 1, own = hash(b, seed), wet = 1 - dry * (0.35 + 0.65 * own); ctx.lineWidth = (width / n) * (1.5 + 1.6 * own); ctx.globalAlpha = 0.5 + 0.45 * hash(b, seed, 3);
    ctx.beginPath(); let down = false;
    for (const [x, y, a, z] of S) { const w = width * 0.5 * press(z) * (1 + 0.09 * noise(z * L * 0.03, b * 0.3, seed)), full = 1 - Math.abs(o) * 0.12, dryness = noise(z * L * 0.012 + own * 40, b * 0.9, seed + 2) * 0.5 + 0.5; const on = dryness < wet * full + (1 - z) * 0.35, X = x - Math.sin(a) * o * w, Y = y + Math.cos(a) * o * w; if (on && down) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); down = on; }
    ctx.stroke();
  }
  ctx.restore();
}
// 水彩一块：多层半透明、边不齐，边缘积一圈深色。画一次就缓存，返回 { img, x, y }
export function wash(key, pts, { color = '#4b66a8', layers = 11, seed = 1, spread = 9, strong = 0.1 } = {}) {
  const pad = 60, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = Math.min(...xs) - pad, y = Math.min(...ys) - pad, w = Math.max(...xs) - x + pad, h = Math.max(...ys) - y + pad;
  const img = layer('wash' + key, w, h, (g) => {
    g.translate(-x, -y); 
    for (let i = 0; i < layers; i++) { const q = poly(rough(pts, spread * (0.6 + i * 0.12), seed + i * 3, 8, -i * 1.6)); g.fillStyle = rgba(color, i ? strong : 0.3); g.fill(q); if (!i) { g.strokeStyle = shade(color, -0.45); g.lineWidth = 3; g.globalAlpha = 0.3; g.stroke(q); g.lineWidth = 1.2; g.globalAlpha = 0.5; g.stroke(q); g.globalAlpha = 1; } }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++) { const a = xs[0] + (hash(i, seed, 1) - 0.5) * w * 1.4, b = ys[0] + (hash(i, seed, 2)) * h, r = 14 + 60 * hash(i, seed, 3), q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, 'rgba(0,0,0,.22)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(a - r, b - r, 2 * r, 2 * r); }
  });
  return { img, x, y };
}
export function drawWash(ctx, w, u = 1, seed = 1) {                       // u：从中心洇开到哪
  ctx.save(); if (u < 1) { const R = Math.hypot(w.img.width, w.img.height) * 0.6 * u, cx = w.x + w.img.width / 2, cy = w.y + w.img.height / 2; ctx.clip(poly(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * 6.2832, r = R * (1 + 0.22 * noise(Math.cos(a) * 2.2, Math.sin(a) * 2.2, seed)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }))); }
  ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(w.img, w.x, w.y); ctx.restore();
}

// ── 印刷 ──────────────────────────────────────────────
// 一团火。x, y 是火根的中点，w、h 是火的宽和高，heat 0→1 是旺不旺。每一帧按时间算，火舌往上窜、边上会撕开脱落；用加亮叠上去，背景越暗越好
const fires = new Map();
export function flame(ctx, x, y, w, h, t, { heat = 1, seed = 1, colors = ['#5a0f06', '#d8400c', '#ff9a1f', '#ffe9a8'], speed = 1.5, lean = 0 } = {}) {
  if (heat <= 0) return; const N = 96, M = 144; if (!fires.has('c')) { const c = document.createElement('canvas'); c.width = N; c.height = M; fires.set('c', c); }
  const c = fires.get('c'), g = c.getContext('2d'), im = g.createImageData(N, M), C = colors.map(rgb), k = h / w;
  for (let j = 0; j < M; j++) { const v = 1 - (j + 0.5) / M; for (let i = 0; i < N; i++) {              // v：0 火根，1 火尖
    const sway = (fbm(v * 1.6 - t * speed * 0.8, seed * 3.7, seed, 2)) * 0.55 * v, u = ((i + 0.5) / N - 0.5) * 2 - sway - lean * v * v;
    const big = fbm(u * 1.5, v * k * 1.5 - t * speed, seed + 5, 3), small = fbm(u * 4, v * k * 3.6 - t * speed * 1.9, seed + 9, 3);
    const wide = 0.6 * Math.pow(Math.min(1, v * 3.2 + 0.3), 0.7) * Math.pow(1 - v, 0.7) + 0.03, body = 1 - (Math.abs(u) / wide) ** 2;
    let e = body * (0.95 - 0.45 * v) + (big * 1.1 + small * 1.0) * (0.12 + v * 1.15) - v * (1.15 - heat * 0.75) + 0.12; e = clamp(e * (0.55 + heat * 0.6)) * clamp(v * 16) * clamp((1 - v) * 9);
    if (e <= 0.02) continue; const q = Math.min(2.999, e * (3.1 - v * 1.3)), n = q | 0, r = q - n, o = (j * N + i) * 4;
    for (let z = 0; z < 3; z++) im.data[o + z] = lerp(C[n][z], C[n + 1][z], r); im.data[o + 3] = 255 * clamp(e * 2.4); } }
  g.putImageData(im, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, x - w, y - h, 2 * w, h);
  const q = ctx.createRadialGradient(x, y - h * 0.3, 0, x, y - h * 0.3, h); q.addColorStop(0, rgba(colors[1], 0.32 * heat)); q.addColorStop(1, rgba(colors[1], 0)); ctx.fillStyle = q; ctx.fillRect(x - h, y - h * 1.3, 2 * h, 2 * h); ctx.restore();
}
// 一团墨在湿纸上洇开。r 是洇满时的半径，u 是洇到哪（0→1）。边缘有长有短，外圈淡、湿边略深，没有一圈圈的硬边
const bleeds = new Map();
export function bleed(ctx, x, y, r, u = 1, { color = '#1b1a19', dense = 0.92, seed = 1, rough = 0.5, wet = 0.22 } = {}) {
  if (u <= 0) return; const N = 300, k = seed + '|' + rough;
  if (!bleeds.has(k)) { const T = new Float32Array(N * N), G = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = (i / N - 0.5) * 2, b = (j / N - 0.5) * 2, w = fbm(a * 2.2 + 9, b * 2.2, seed, 3) * 0.5, d = Math.hypot(a, b); T[j * N + i] = d * (1.32 + rough * (0.9 * fbm(a * 2.4 + w, b * 2.4 - w, seed + 3, 3) + 0.55 * fbm(a * 9 + w * 3, b * 9, seed + 7, 3))); G[j * N + i] = 0.86 + 0.28 * fbm(a * 5, b * 5, seed + 11, 4); } const c = document.createElement('canvas'); c.width = c.height = N; bleeds.set(k, { T, G, c }); }
  const { T, G, c } = bleeds.get(k), g = c.getContext('2d'), im = g.createImageData(N, N), [R, Gn, B] = rgb(color), q = clamp(u);
  for (let i = 0; i < T.length; i++) { const z = T[i] / q; if (z < 1) { const e = (1 - z) / 0.16, soft = e < 1 ? e * e * (3 - 2 * e) : 1, body = 0.24 + 0.8 * (1 - z) ** 0.6 * (1.25 - 0.25 * q), rim = wet * Math.exp(-(((z - 0.9) / 0.045) ** 2)); im.data[i * 4] = R; im.data[i * 4 + 1] = Gn; im.data[i * 4 + 2] = B; im.data[i * 4 + 3] = 255 * clamp(dense * soft * (body + rim) * G[i]); } }
  g.putImageData(im, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
// 一块网点版：tone(g) 在白底上用灰度画出要印的浓淡（黑＝满墨）。几块颜色叠在一起、各错开两三像素，就是套色印刷
export function plate(ctx, W, H, tone, { color = '#e2432f', pitch = 9, angle = 25, dx = 0, dy = 0, seed = 1 } = {}) {
  const k = 0.5, c = plate.c ||= document.createElement('canvas'); c.width = W * k; c.height = H * k; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.save(); g.scale(k, k); tone(g); g.restore();
  const D = g.getImageData(0, 0, c.width, c.height).data, a = (angle * Math.PI) / 180, C = Math.cos(a), S = Math.sin(a), R = Math.hypot(W, H) / 2 / pitch + 1, p = new Path2D();
  for (let i = -R | 0; i < R; i++) for (let j = -R | 0; j < R; j++) { const x = W / 2 + (i * C - j * S) * pitch, y = H / 2 + (i * S + j * C) * pitch; if (x < 0 || y < 0 || x >= W || y >= H) continue; const d = 1 - D[(((y * k) | 0) * c.width + ((x * k) | 0)) * 4] / 255; if (d < 0.03) continue; const r = pitch * Math.sqrt(d / Math.PI) * (1 + 0.22 * d) * (0.96 + 0.08 * hash(i, j, seed)); p.moveTo(x + dx + r, y + dy); p.arc(x + dx, y + dy, r, 0, 6.2832); }
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = color; ctx.fill(p); ctx.restore();
}

// ── 粉笔 / 铅笔 ─────────────────────────────────────────
// 颗粒钉在板面上：笔重复经过同一处，露出的还是那些坑。u 画到哪
export function chalk(ctx, pts, u = 1, { color = '#f3f0e4', width = 9, hard = 0.55, seed = 1 } = {}) {
  if (u <= 0) return; const L = pts.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0), n = Math.round((L * clamp(u)) / 1.6), p = new Path2D(), soft = new Path2D();
  for (let i = 0; i < n; i++) { const z = (i * 1.6) / L, [x, y, a] = along(pts, z), w = width * (0.8 + 0.25 * noise(z * L * 0.02, seed)); for (let k = 0; k < 5; k++) { const o = (hash(i, k, seed) - 0.5) * w, X = x - Math.sin(a) * o, Y = y + Math.cos(a) * o, gx = Math.round(X / 2), gy = Math.round(Y / 2), g = hash(gx, gy, 77) * 0.75 + (noise(gx * 0.12, gy * 0.12, 5) * 0.5 + 0.5) * 0.4; (g < hard * (1.15 - Math.abs(o / w)) + 0.08 ? p : g < hard + 0.22 ? soft : null)?.rect(gx * 2, gy * 2, 2.1, 2.1); } }
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha *= 0.95; ctx.fill(p); ctx.globalAlpha *= 0.35; ctx.fill(soft); ctx.restore();
}

// ── 圆润实体（黏土、软塑） ─────────────────────────────────
// 任何形状都能变厚：亮面、暗面、反光都从轮廓往里压。depth 是厚度感
export function clay(ctx, pts, { color = '#e8876a', depth = 60, light = LIGHT, gloss = 0.35, bump = 1 } = {}) {
  const z = zoomOf(ctx), P = poly(pts), out = new Path2D(); out.rect(-9000, -9000, 20000, 20000); out.addPath(P);
  const inner = (c, x, y, b) => { ctx.save(); ctx.clip(P); ctx.shadowColor = c; ctx.shadowBlur = b * z; ctx.shadowOffsetX = x * z; ctx.shadowOffsetY = y * z; ctx.fillStyle = '#000'; ctx.fill(out, 'evenodd'); ctx.restore(); };
  ctx.fillStyle = color; ctx.fill(P);
  inner(shade(color, -0.55), light[0] * depth * 0.75, light[1] * depth * 0.75, depth * 1.5);
  inner(rgba(color, 0.55), light[0] * depth * 0.08, light[1] * depth * 0.08, depth * 0.25);        // 背光边缘的一圈反光
  inner(shade(color, 0.35), -light[0] * depth * 0.4, -light[1] * depth * 0.4, depth * 0.9);
  if (bump) texture(ctx, pts, { a: 0.55 * bump });
  if (gloss) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, x = x0 + w * (0.5 + light[0] * 0.38), y = y0 + h * (0.5 + light[1] * 0.34), r = Math.min(w, h) * 0.3, g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${gloss})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.save(); ctx.clip(P); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
}

// ── 光、影、颗粒 ─────────────────────────────────────────
// 接触阴影：东西站在地上才有重量。离地越高，调用时让 w 变大、a 变小
export function contact(ctx, x, y, w, h = w * 0.16, a = 0.5, color = '#1a120c') { ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, rgba(color, a)); g.addColorStop(0.55, rgba(color, a * 0.45)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(-w / 2, -w / 2, w, w); ctx.restore(); }
// 一团光（mode：'screen' 加亮，'soft-light' 柔，'multiply' 压暗）
export function glow(ctx, x, y, r, color = '#ffd9a0', a = 0.6, mode = 'screen') { ctx.save(); ctx.globalCompositeOperation = mode; const g = ctx.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, rgba(color, a * (1 - i / 8) ** 2.2)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
// 胶片颗粒：贴在屏幕上，每秒换 12 次。浅底 a 用 0.05 左右，深底 0.08 左右；顺带盖住深色渐变的色带
export function grain(ctx, t, W, H, { a = 0.06, fps = 12 } = {}) {
  const i = Math.floor(t * fps + 1e-6), n = layer('grain' + (i % 5), 640, 640, (g) => { const d = g.createImageData(640, 640); for (let k = 0; k < d.data.length; k += 4) { const v = 128 + (hash(k, i % 5, 3) - 0.5) * 230; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } g.putImageData(d, 0, 0); });
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a * 2.2; const ox = hash(i, 1) * 640, oy = hash(i, 2) * 640; for (let y = -oy; y < H; y += 640) for (let x = -ox; x < W; x += 640) ctx.drawImage(n, x, y); ctx.restore();
}
