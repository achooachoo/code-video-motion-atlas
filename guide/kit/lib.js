// 画面工具。所有函数都只由输入决定结果：同一个 t 永远画出同一张图。
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const mixv = (a, b, p) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], p)) : lerp(a, b, p));

// ── 时间 ──────────────────────────────────────────────
export const ease = {
  linear: (p) => p,
  arrive: (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),                     // 东西到达：先快后慢，尾巴长
  move: (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2),       // 镜头、颜色：两头慢中间快
  glide: (p) => 0.5 - Math.cos(Math.PI * p) / 2,                        // 更柔的两头慢
  leave: (p) => p ** 3,                                                 // 东西离开：越走越快
};
// t 从 a 走到 b，返回 0→1
export const seg = (t, a, b, e = ease.move) => e(clamp((t - a) / (b - a)));
// 弹簧：0 时起步，稳定在 1。freq 越大越快；damp 1 不弹，0.75 略过头，0.5 俏皮
export function spring(t, freq = 2.4, damp = 0.8) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * freq;
  if (damp >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const d = w * Math.sqrt(1 - damp * damp);
  return 1 - Math.exp(-damp * w * t) * (Math.cos(d * t) + ((damp * w) / d) * Math.sin(d * t));
}
// 关键帧：keys(t, [[0, 100], [1.2, 400, ease.arrive], [3, 400]])，值可以是数字或数组
export function keys(t, list) {
  if (list.some((k) => Array.isArray(k[1]) && k[1].some((v) => typeof v === 'function'))) throw Error('keys：缓动写在第三个位置，[秒, 值, ease.arrive]，不要写进值的数组里');
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (t < list[i][0]) return mixv(list[i - 1][1], list[i][1], seg(t, list[i - 1][0], list[i][0], list[i][2] || ease.move));
  return list.at(-1)[1];
}
// 拍点：const B = beat(126, 0.42)；B(8) 是第 8 拍的秒数。每次从头算，不会越积越偏
export const beat = (bpm, first = 0) => (n) => first + (n * 60) / bpm;
// 每秒只换 n 次画面（手绘感）。只用在笔触上，镜头仍要逐帧走
export const onTwos = (t, n = 12) => Math.floor(t * n + 1e-6) / n;

// ── 固定随机 ───────────────────────────────────────────
export const hash = (...k) => { let h = 2166136261; for (const v of k) { h ^= Math.floor(v * 1000) | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const rng = (seed = 1) => { let i = 0; return () => hash(seed, ++i); };
export function noise(x, y = 0, seed = 0) {                              // 平滑噪声，返回 -1..1
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j, seed), hash(i + 1, j, seed), u), lerp(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u), v) * 2 - 1;
}
export const fbm = (x, y = 0, seed = 0, n = 4) => { let s = 0, a = 0.5; for (let k = 0; k < n; k++) { s += a * noise(x * 2 ** k, y * 2 ** k, seed + k); a /= 2; } return s; };

// ── 镜头 ──────────────────────────────────────────────
// cam = { x, y, zoom, rot }：x、y 是画面中心对准的世界坐标。depth 1 是主体层，<1 更远，>1 更近
export function view(ctx, cam, W, H, draw, depth = 1) {
  const z = 1 + (cam.zoom - 1) * depth;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(cam.rot || 0); ctx.scale(z, z);
  ctx.translate(-lerp(W / 2, cam.x, depth), -lerp(H / 2, cam.y, depth)); draw(); ctx.restore();
}

// ── 形状 ──────────────────────────────────────────────
export function smooth(pts, closed = false) {                            // 把一串点连成圆滑的线
  const p = new Path2D(), n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  p.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (closed) p.closePath();
  return p;
}
export const poly = (pts, closed = true) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); if (closed) p.closePath(); return p; };
const lens = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
export function along(pts, u) {                                          // 沿折线走到 u（0..1），返回 [x, y, 方向角]
  const L = lens(pts), s = clamp(u) * L.at(-1); let i = 1; while (i < L.length - 1 && L[i] < s) i++;
  const p = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i];
  return [lerp(a[0], b[0], p), lerp(a[1], b[1], p), Math.atan2(b[1] - a[1], b[0] - a[0])];
}
export const resample = (pts, n) => Array.from({ length: n }, (_, i) => along(pts, i / (n - 1)).slice(0, 2));
export const morph = (a, b, p, n = 160) => mixvv(resample(a, n), resample(b, n), p);     // 一个形状变成另一个形状
const mixvv = (a, b, p) => a.map((q, i) => mixv(q, b[i], p));
export const circle = (x, y, r, n = 64, from = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(from + (i / n) * 2 * Math.PI), y + r * Math.sin(from + (i / n) * 2 * Math.PI)]);
export const box = (x, y, w, h) => [[x + w / 2, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y], [x + w / 2, y]];
export const svgPts = (d, n = 160) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const L = e.getTotalLength(); return Array.from({ length: n }, (_, i) => { const q = e.getPointAtLength((i / (n - 1)) * L); return [q.x, q.y]; }); };
export function stroke(ctx, pts, u, { color = '#111', width = 6, cap = 'round' } = {}) {      // 线画到 u 为止
  if (u <= 0) return; const L = lens(pts), s = clamp(u) * L.at(-1), q = pts.filter((_, i) => L[i] < s); q.push(along(pts, u).slice(0, 2));
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke(poly(q, false)); ctx.restore();
}

// ── 文字 ──────────────────────────────────────────────
// 画面上的字都用它画，检查脚本才能查出界、太小、重叠、停留不够。
// role：'main' 要让人读完的字；'caption' 字幕；'flash' 一闪而过的字；'decor' 当图形用的字，不查
export const LOG = [];
export const font = (size, weight = 700, family = '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif') => `${weight} ${size}px ${family}`;
export function text(ctx, s, x, y, { size = 72, weight = 700, family, fill = '#111', align = 'left', track = 0, width = Infinity, lh = 1.3, alpha = 1, role = 'main', upTo = Infinity } = {}) {
  ctx.save(); ctx.font = font(size, weight, family); ctx.letterSpacing = track + 'px'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = fill; ctx.globalAlpha *= clamp(alpha);
  const rows = []; let row = '';
  for (const c of String(s)) { if (c === '\n' || (row && ctx.measureText(row + c).width > width && !'，。、；：？！）”’》'.includes(c))) { rows.push(row); row = c === '\n' ? '' : c; } else row += c; }
  rows.push(row);
  let left = upTo, maxw = 0;
  rows.forEach((r, i) => { const w = ctx.measureText(r).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; maxw = Math.max(maxw, w); ctx.fillText(r.slice(0, left), x0, y + i * size * lh); left = Math.max(0, left - r.length); });
  const m = ctx.getTransform(), x0 = align === 'center' ? x - maxw / 2 : align === 'right' ? x - maxw : x, y0 = y - size * 0.86, y1 = y + (rows.length - 1) * size * lh + size * 0.14;
  const c = [[x0, y0], [x0 + maxw, y0], [x0, y1], [x0 + maxw, y1]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
  LOG.push({ s: String(s).replace(/\n/g, ''), role, alpha: ctx.globalAlpha, px: size * Math.hypot(m.a, m.b), box: [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))] });
  ctx.restore();
  return { width: maxw, height: rows.length * size * lh };
}

// ── 素材与缓存 ─────────────────────────────────────────
export const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('图片打不开：' + src)); i.src = src; });
const cache = new Map();
export function layer(key, w, h, draw) {                                  // 只画一次、反复贴的图（纹理、底图）。key 相同就用缓存
  if (!cache.has(key)) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); draw(c.getContext('2d'), w, h); cache.set(key, c); }
  return cache.get(key);
}
