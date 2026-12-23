// 大殿：一只斗落在柱头上，栱一层咬一层，几千个构件从半空合拢，成一座唐式大殿。单位是米；斗栱按“份”算，1 份 = 2 厘米。
import { tracer, look, panel } from '/kit/pt.js';
import { box, extrude, circle, arc, lathe, cyl, tube, join, M, V, Geo } from '/kit/geo.js';
const Q = new URLSearchParams(location.search), spp = +(Q.get('spp') || 160), DUR = 10, f = 0.02, { PI, sin, cos, abs, min, max, sign, hypot } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
let seedN = 1; const rnd = () => { seedN = (seedN * 1103515245 + 12345) & 0x7fffffff; return seedN / 0x7fffffff; };

// ---------- 尺寸 ----------
const BX = [-16.9, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 16.9], BZ = [-8.8, -4.4, 0, 4.4, 8.8], XC = 16.9, ZC = 8.8, YP = 1.5, YC = YP + 5.2, OUT = 4, XE = XC + OUT, ZE = ZC + OUT, YE = YC + 2.3, KS = 1.15, HX = 12.5;   // HX：开场那根柱子
const rise = (r) => 0.3 * r + 0.0112 * r * r, L = (u) => max(0, 1 - max(0, u) / 8) ** 2;                                        // 屋面是凹的曲线；檐角往上翘
// 屋面上一点：side 0 前 1 右 2 后 3 左；s 沿檐口，r 从檐口往里的水平距离
const roof = (side, s, r) => { const half = side & 1 ? ZE : XE, k = side & 1 ? KS : 1, dc = half - abs(s), up = 0.85 * L(dc) * L(r * k), o = 0.45 * L(dc) * L(r * k), y = YE + rise(r * k) + up, a = s + sign(s) * o * (side & 1 ? 1 : 1) * clamp(abs(s) / half), q = (side & 1 ? XE : ZE) + o - r; return side === 0 ? [a, y, q] : side === 1 ? [q, y, -a] : side === 2 ? [-a, y, -q] : [-q, y, a]; };
const top = (x, z) => { const a = ZE - abs(z), b = XE - abs(x); return YE + rise(min(a, b * KS)) + 0.85 * L(a) * L(b); };                    // 屋面在 (x, z) 处有多高
const rmax = (side, s) => min(side & 1 ? ZE / KS : ZE, side & 1 ? (ZE - abs(s)) / KS : (XE - abs(s)) * KS), RIDGE = XE - ZE / KS;

// ---------- 零件 ----------
const rect = (a, b, c = 0.004) => [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]];
function loft(rings) { const g = new Geo(), n = rings[0][0].length, P = (r, i) => { const [p, y] = rings[r]; return [p[i % n][0], y, -p[i % n][1]]; }; for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) { const a = P(r, i), b = P(r, i + 1), c = P(r + 1, i + 1), d = P(r + 1, i); g.tri(a, b, c); g.tri(a, c, d); } for (let i = 1; i + 1 < n; i++) { g.tri(P(0, 0), P(0, i + 1), P(0, i)); const t = rings.length - 1; g.tri(P(t, 0), P(t, i), P(t, i + 1)); } return g; }
// 斗：下面往里收的弧叫“欹”，上面留耳，中间开槽。cross 开十字槽，不然开一字槽（沿 x）
function dou(w, d, h, cross) {
  const a = w * f / 2, b = d * f / 2, H = h * f, y1 = H * 0.4, y2 = H * 0.6, s = [1, 0.62, 0.34, 0.14, 0], k = 0.24 * a, c = 0.006, g = loft([[rect(a - k - c, b - k - c), 0], ...s.map((v, i) => [rect(a - k * v, b - k * v), c + (y1 - c) * i / 4]), [rect(a, b), y2 - 0.001], [rect(a - 0.001, b - 0.001), y2]]), t = 5 * f + 0.001;
  const ear = (x0, x1, z0, z1) => { const p = rect((x1 - x0) / 2, (z1 - z0) / 2), q = rect((x1 - x0) / 2 - c, (z1 - z0) / 2 - c); g.add(loft([[p, y2], [p, H - c], [q, H]]), M.move((x0 + x1) / 2, 0, (z0 + z1) / 2)); };
  for (const z of [-1, 1]) { const z0 = z > 0 ? t : -b, z1 = z > 0 ? b : -t; cross ? (ear(-a, -t, z0, z1), ear(t, a, z0, z1)) : ear(-a, a, z0, z1); } return g;
}
// 栱：两头下角分四瓣削圆，上边挖出栱眼；notch 是和另一根十字咬合的槽
function gong(len, notch, hh = 15) {
  const l = len / 2, p = [], e = (i) => { const a = i / 4 * PI / 2; return [l - 16 * (1 - cos(a)), 9 * (1 - sin(a))]; }, eye = [[8.5, hh], [10.5, hh - 2.2], [13, hh - 3], [l - 21, hh - 3], [l - 18.5, hh - 2.2], [l - 16.5, hh]];
  if (notch === 'down') p.push([-5.05, 0], [-5.05, 7.5], [5.05, 7.5], [5.05, 0]); for (let i = 4; i >= 0; i--) p.push(e(i)); p.push([l, hh]); if (l > 26) p.push(...[...eye].reverse()); if (notch === 'up') p.push([5.05, hh], [5.05, 7.5], [-5.05, 7.5], [-5.05, hh]); if (l > 26) p.push(...eye.map(([x, y]) => [-x, y])); p.push([-l, hh]); for (let i = 0; i <= 4; i++) { const q = e(i); p.push([-q[0], q[1]]); }
  return extrude(p.map(([x, y]) => [x * f, y * f]), 10 * f, { bevel: 0.007, seg: 2, crease: 20 });
}
const ang = (len) => extrude([[-len, 0], [0, 0], [0.02, 0.012], [-0.02, 0.045], [-0.62, 0.3], [-len, 0.3]], 10 * f, { bevel: 0.006, seg: 2, crease: 20 });              // 下昂：斜着伸出去，尖削成“批竹”
const beam = (l, h, w, b = 0.012) => box(l, h, w, b, 2);
const ren = () => { const g = new Geo(); for (const s of [-1, 1]) { const A = [], B = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = 0.02 + 0.68 * u ** 1.25, y = 0.52 * (1 - u) ** 1.7; A.push([s * (x + 0.075 + 0.05 * u), y + 0.06]); B.push([s * (x - 0.075), max(0, y - 0.09)]); } g.add(extrude([...A, ...B.reverse()], 0.17, { bevel: 0.006, seg: 1, crease: 30 })); } return g; };   // 人字栱，唐代的样子
function chiwei() {                                                                                                                                              // 鸱尾
  const key = [[-0.62, 0], [0.62, 0], [0.86, 0.35], [0.95, 0.8], [0.9, 1.3], [0.7, 1.78], [0.36, 2.15], [-0.06, 2.36], [-0.5, 2.36], [-0.72, 2.2], [-0.5, 2.12], [-0.22, 1.98], [-0.02, 1.74], [0.06, 1.45], [-0.02, 1.18], [-0.22, 0.98], [-0.5, 0.86], [-0.68, 0.7], [-0.72, 0.4]], n = key.length, crv = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => key[(i + k + n) % n]); for (let k = 0; k < 5; k++) { const t = k / 5; crv.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } }
  const g = extrude(crv, 0.42, { bevel: 0.07, seg: 3 }), rib = (q) => crv.slice(6, 38).map(([x, y]) => { const cx = -0.35, cy = 1.0, k = 1 - q; return [cx + (x - cx) * k, cy + (y - cy) * k]; });
  for (const z of [-0.215, 0.215]) { for (const q of [0.16, 0.3]) g.add(tube(rib(q).map(([x, y]) => [x, y, z]), 0.028, { sides: 8 })); const a = rib(0.04), b = rib(0.15); for (let i = 1; i < a.length; i += 1) g.add(tube([[...a[i], z], [...b[max(0, i - 1)], z]], 0.02, { sides: 6 })); g.add(tube(circle(0.13, 20).map(([x, y]) => [x - 0.2, y + 0.42, z]), 0.035, { closed: true, sides: 8 })); g.add(lathe([[0, 0], [0.07, 0.01], [0.05, 0.05], [0, 0.07]], 16), M.mul(M.move(-0.2, 0.42, z), M.rx(z > 0 ? PI / 2 : -PI / 2))); }
  return g;
}
function tile(edge) {                                                                                                                                            // 一片筒瓦＋一片板瓦＋垫在下面的望砖；edge 是檐口那片，带瓦当和滴水
  const g = new Geo(), T = M.mul(M.move(0, 0.018, 0), M.rx(-0.05)); g.add(extrude([...arc(0.092, 0, PI, 12), ...arc(0.074, PI, 0, 10)], 0.44, { bevel: 0.005, seg: 1 }), M.mul(T, M.move(0, 0.03, 0)));
  g.add(extrude([...arc(0.26, -PI / 2 - 0.62, -PI / 2 + 0.62, 8), ...arc(0.24, -PI / 2 + 0.62, -PI / 2 - 0.62, 8)], 0.44, { bevel: 0.004, seg: 1 }), M.mul(T, M.move(0.18, 0.262, 0))); g.add(box(0.352, 0.05, 0.4, 0.004, 1), M.move(0.09, -0.05, 0));
  if (edge) { g.add(lathe([[0, 0], [0.1, 0], [0.102, 0.012], [0.098, 0.03], [0.082, 0.03], [0.076, 0.018], [0.05, 0.018], [0.036, 0.032], [0, 0.036]], 28), M.mul(T, M.move(0, 0.035, 0.215), M.rx(PI / 2))); for (let i = 0; i < 8; i++) g.add(box(0.012, 0.022, 0.012, 0.004, 1), M.mul(T, M.move(0.063 * cos(i * PI / 4), 0.035 + 0.063 * sin(i * PI / 4), 0.24)));
    g.add(extrude([...arc(0.26, -PI / 2 - 0.62, -PI / 2 + 0.62, 8), [0.1, 0.005], [0.05, -0.05], [0, -0.075], [-0.05, -0.05], [-0.1, 0.005]].map(([x, y], i) => (i > 8 ? [x, y - 0.29] : [x, y])).reverse().reverse(), 0.016, { bevel: 0.003, seg: 1 }), M.mul(T, M.move(0.18, 0.262, 0.224))); }
  return g;
}

// ---------- 装配：每件记下最后的位置、悬着时离开多远、什么时候合上 ----------
let P, A = {}, parts = [], still = [];
const WAVE = 3.55;                                                                    // 第一朵斗栱快合完时，别处从这一刻开始跟上
const HERO = { 1: [0.1, 0.72], 2: [0.45, 1.3], 3: [1.25, 1.78], 4: [1.7, 2.35], 5: [2.1, 2.62], 6: [2.42, 2.95], 7: [2.72, 3.2], 8: [2.98, 3.45], 9: [3.2, 3.66], 10: [3.42, 3.86], 11: [3.62, 4.05], 12: [3.8, 4.25] };   // 每一层：起飞、合上（秒）。间隔越来越短
const far = (p) => hypot(p[0] - HX, (p[2] - ZC) * 0.8);
// lay：1～12 是斗栱的层；其余直接给 when
const add = (mesh, m, mat, { lay, hero, D, rot, when, dur, u, seed, flag } = {}) => {
  const c = [m[3], m[7], m[11]], r = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], o = { mesh, m, mat, seed: seed ?? rnd() * 1000, u, flag, c, D, ax: V.norm([r[0] + 0.01, r[1] * 0.4, r[2]]), rot: rot ?? 0, ph: rnd() * 6.28 };
  if (lay) { const d = far(c); o.hero = hero; if (hero) [o.a, o.b] = HERO[lay]; else { o.a = WAVE + lay * 0.07 + d * 0.062 + rnd() * 0.08; o.b = o.a + 0.62; } o.D = D || [0, 0.42 + lay * (hero ? 0.12 : 0.3) + r[1] * 0.05, 0]; o.rot = rot ?? (hero ? 0.3 : 0.07) * r[1] * 2; }
  else { o.a = when ?? -9; o.b = o.a + (dur ?? 0.6); }
  (o.D ? parts : still).push(o); return o;
};
function bracket(R, x, y, z, { hero = false, mid = false } = {}) {                      // 一朵斗栱：七铺作双杪双下昂。局部 x 顺着墙，z 朝外
  const at = (a, b, c, m) => (m ? M.mul(M.move(x, y, z), R, M.move(a, b, c), m) : M.mul(M.move(x, y, z), R, M.move(a, b, c))), out = M.ry(-PI / 2), o = (lay, D) => ({ lay, hero, D: D && V.sub(M.point(R, D), [0, 0, 0]) }), J = 0.6;
  const cross = (kind, yy, zz, lay) => { const len = { gua: 62, man: 92, ling: 72 }[kind]; add(A['c' + kind], at(0, yy, zz), 0, o(lay)); for (const s of [-1, 0, 1]) add(A.dou2, at(s * (len / 2 - 8) * f, yy + 0.3 - 0.001, zz), 0, o(lay + 1)); };
  if (!mid) { add(A.ludou, at(0, 0, 0), 0, hero ? {} : o(1)); add(A.cgua, at(0, 0.24, 0), 0, o(1)); add(A.hua1, at(0, 0.24, 0, out), 0, o(2)); for (const s of [-1, 1]) { add(A.dou2, at(s * 0.46, 0.539, 0), 0, o(3)); add(A.dou4, at(0, 0.539, s * J), 0, o(3)); } }
  else { add(A.ren, at(0, 0, 0), 0, o(1)); add(A.dou2, at(0, 0.539, 0), 0, o(3)); }
  add(A.hua2, at(0, 0.66, 0, out), 0, o(4)); cross('gua', 0.66, J, 4); add(A.dou4, at(0, 0.959, 2 * J), 0, o(5));
  const sl = -0.36, slide = (d) => [0, -d * sin(sl) * 0.5 + 0.5, -d * 0.6];
  if (!mid) { cross('man', 1.08, J, 6); cross('gua', 1.08, 2 * J, 6); add(A.ang1, at(0, 0.687, 2.42, M.mul(out, M.rz(sl))), 0, o(6, slide(1.6))); add(A.dou4, at(0, 1.2, 3 * J), 0, o(7)); cross('gua', 1.32, 3 * J, 8); cross('man', 1.5, 2 * J, 8); add(A.ang2, at(0, 0.895, 3.05, M.mul(out, M.rz(sl))), 0, o(8, slide(1.9))); add(A.dou4, at(0, 1.42, 4 * J), 0, o(9)); }
  else { add(A.hua3, at(0, 1.08, 0, out), 0, o(6)); cross('man', 1.08, J, 6); cross('gua', 1.08, 2 * J, 6); add(A.hua4, at(0, 1.32, 0.2, out), 0, o(8)); cross('gua', 1.32, 3 * J, 8); add(A.dou4, at(0, 1.42, 4 * J), 0, o(9)); }
  add(A.cling, at(0, 1.54, 4 * J), 0, o(10)); add(A.shua, at(0, 1.55, 2.2, out), 0, o(10)); for (const s of [-1, 0, 1]) add(A.dou2, at(s * 0.56, 1.839, 4 * J), 0, o(11)); cross('man', 1.74, 3 * J, 10);
}
function build() {
  const X = M.ry(PI / 2), id = M.id();
  Object.assign(A, { ludou: dou(32, 32, 20, true), dou4: dou(18, 16, 10, true), dou2: dou(16, 16, 10, false), cgua: gong(62, 'up'), cman: gong(92, 'up'), cling: gong(72, 'up'), hua1: gong(76, 'down'), hua2: gong(136, 'down'), hua3: gong(150, 'down'), hua4: gong(200, 'down'), ang1: ang(3.6), ang2: ang(4.4), shua: extrude([[-0.9, 0], [0.28, 0], [0.48, 0.12], [0.4, 0.3], [-0.9, 0.3]], 0.2, { bevel: 0.006 }), ren: ren(), chiwei: chiwei(), tile: tile(false), eave: tile(true) });
  A.col = lathe([[0.3, 0], [0.31, 0.02], ...Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [0.29 + 0.018 * sin(u * PI) - 0.04 * u ** 3, 0.03 + u * 4.95]; }), [0.235, 5.02], [0.2, 5.05]], 48); A.base = lathe([[0.62, 0], [0.62, 0.05], [0.6, 0.07], ...Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI / 2; return [0.38 + 0.2 * cos(a), 0.07 + 0.11 * sin(a)]; }), [0.33, 0.19], [0.32, 0.2], [0, 0.2]], 48);
  const mesh = (g) => g, bar = (l, h, w, b) => { const k = `b${l.toFixed(3)},${h},${w}`; return (A[k] ||= mesh(beam(l, h, w, b))); };
  // 登记一次性的长构件时先记几何，最后统一编号
  // 柱、柱础、阑额
  const cols = []; BX.forEach((x, i) => BZ.forEach((z, j) => { if (i === 0 || i === 7 || j === 0 || j === 4) cols.push([x, z, i, j]); })); for (const [x, z] of cols) { add(A.base, M.move(x, YP, z), 3); add(A.col, M.move(x, YP + 0.17, z), 1); }
  const spans = []; for (let i = 0; i < 7; i++) for (const s of [0, 1]) spans.push([(BX[i] + BX[i + 1]) / 2, s ? -ZC : ZC, BX[i + 1] - BX[i], s ? 2 : 0, i]); for (let j = 0; j < 4; j++) for (const s of [0, 1]) spans.push([s ? -XC : XC, (BZ[j] + BZ[j + 1]) / 2, 4.4, s ? 3 : 1, j]);
  const face = [id, X, M.ry(PI), M.ry(-PI / 2)];
  for (const [x, z, w, sd, i] of spans) { const R = face[sd], at = (a, b, c) => M.mul(M.move(x, 0, z), R, M.move(a, b, c)), n = M.point(R, [0, 0, 1]);
    add(bar(w - 0.42, 0.42, 0.2), at(0, YC - 0.25, 0), 0); add(bar(w - 0.42, 0.16, 0.16), at(0, YC - 0.72, 0), 0); add(bar(w - 0.4, 0.8, 0.05, 0.004), at(0, YC - 0.5, -0.04), 8);
    for (let k = 0; k < 4; k++) add(bar(w - 0.02, 0.3, 0.2), at(0, YC + 0.66 + 0.15 + k * 0.42, 0), 0, { lay: 5 + k * 2, D: [0, 0.9 + k * 0.75, 0] }); add(bar(w - 0.1, 2.05, 0.06, 0.004), at(0, YC + 1.02, -0.05), 5, { lay: 9, D: [0, -2.4, -0.6] });
    const lo = YP + 0.02, hi = YC - 0.8;                                               // 一间的门窗
    add(bar(w - 0.5, 0.24, 0.22), at(0, lo + 0.12, 0), 8); add(bar(w - 0.5, 0.2, 0.2), at(0, hi - 0.1, 0), 8); for (const s of [-1, 1]) add(bar(0.2, hi - lo, 0.2), at(s * (w / 2 - 0.45), (lo + hi) / 2, 0), 8);
    const iw = w - 1.1, door = sd === 0 && i > 1 && i < 5, win = sd === 0 || sd === 1 || sd === 3;
    if (door) { for (const s of [-1, 1]) { const op = i === 3 ? 1.25 : 0, dw = iw / 2, hin = M.mul(at(s * iw / 2, (lo + hi) / 2, -0.06), M.ry(s * op), M.move(-s * dw / 2, 0, 0)); add(bar(dw - 0.02, hi - lo - 0.38, 0.09), hin, 8); for (let a = 0; a < 5; a++) for (let b = 0; b < 7; b++) add(A.nail, M.mul(hin, M.move((a - 2) * dw / 5.6, (b - 3) * 0.5, 0.045)), 9); add(A.ring, M.mul(hin, M.move(-s * dw * 0.36, -0.12, 0.09)), 9); } }
    else if (win) { const y0 = lo + 1.35, y1 = hi - 0.18; add(bar(iw, 1.15, 0.12, 0.006), at(0, lo + 0.78, -0.02), 5); add(bar(iw + 0.1, 0.16, 0.24), at(0, y0, 0), 8); const n = Math.round(iw / 0.17); for (let k = 0; k < n; k++) add(bar(0.085, y1 - y0, 0.085), M.mul(at((k + 0.5) / n * iw - iw / 2, (y0 + y1) / 2, 0), M.ry(PI / 4)), 8); add(bar(iw, 0.08, 0.05), at(0, y0 + (y1 - y0) * 0.5, -0.03), 8); add(bar(iw, y1 - y0, 0.02, 0.001), at(0, (y0 + y1) / 2, -0.14), 6, { }); }
    else add(bar(iw, hi - lo - 0.3, 0.14, 0.006), at(0, (lo + hi) / 2, -0.02), 5);
    bracket(R, x, YC, z, { mid: true }); }
  for (const [x, z, i, j] of cols) { const ex = i === 0 || i === 7, ez = j === 0 || j === 4; if (ez) bracket(j ? id : face[2], x, YC, z, { hero: x === HX && z === ZC }); if (ex) bracket(i ? X : face[3], x, YC, z, {}); if (ex && ez) { const R = M.mul(M.ry(Math.atan2(sign(x), sign(z))), M.scale(1, 1, 1.3)); add(A.hua1, M.mul(M.move(x, YC + 0.24, z), R, M.ry(-PI / 2)), 0, { lay: 2 }); add(A.hua2, M.mul(M.move(x, YC + 0.66, z), R, M.ry(-PI / 2)), 0, { lay: 4 }); add(A.ang1, M.mul(M.move(x, YC, z), R, M.move(0, 0.687, 2.42), M.ry(-PI / 2), M.rz(-0.36)), 0, { lay: 6 }); add(A.ang2, M.mul(M.move(x, YC, z), R, M.move(0, 0.895, 3.05), M.ry(-PI / 2), M.rz(-0.36)), 0, { lay: 8 }); } }
  // 橑檐枋和里面几道罗汉枋：一间一根接起来，檐角接长
  for (const [x, z, w, sd, i] of spans) { const R = face[sd], n = sd & 1 ? 4 : 7, e = (i === 0 ? -1 : i === n - 1 ? 1 : 0); [[2.4, 2.16, 0.5, 2.4, 12], [1.8, 2.08, 0.28, 1.8, 12], [1.2, 1.85, 0.28, 1.2, 11], [0.6, 1.62, 0.28, 0.6, 10]].forEach(([zz, yy, h, ex, lay]) => { const s = sd === 0 ? 1 : sd === 2 ? -1 : 1, ww = w + (e ? ex : 0), sx = sd === 0 ? e : sd === 2 ? -e : sd === 1 ? -e : e; add(bar(ww - 0.004, h, 0.2), M.mul(M.move(x, YC + yy, z), R, M.move(sx * (e ? ex : 0) / 2, 0, zz)), 0, { lay, D: [0, 1.6 + lay * 0.28, 0], rot: 0 }); }); }
  // 梁架和槫（檩）
  const t1 = (x, z) => 4.75 + hypot(x - HX, z - ZC) * 0.05; for (const x of BX.slice(1, 7)) [[17, 0.55, YC + 1.4], [11.5, 0.5, YC + 2.75], [6, 0.45, YC + 4.1]].forEach(([l, h, y], k) => { add(bar(l, h, 0.36), M.mul(M.move(x, y, 0), X), 0, { D: [0, 4 + k * 1.5, 0], when: t1(x, 0) + k * 0.12 }); if (k < 2) for (const s of [-1, 1]) add(bar(0.9, 0.36, 0.36), M.mul(M.move(x, y + 0.72, s * (l / 2 - 2.9)), M.rz(PI / 2)), 0, { D: [0, 4.8 + k * 1.5, 0], when: t1(x, 0) + 0.06 + k * 0.12 }); });
  for (const s of [-1, 1]) [4.2, 7, 9.8].forEach((r, k) => { const len = 2 * (XE - r / KS) - 1; A['p' + k] ||= tube([[-len / 2, 0, 0], [len / 2, 0, 0]], 0.19, { sides: 20 }); add(A['p' + k], M.move(0, YE + rise(r) - 0.42, s * (ZE - r)), 0, { D: [0, 6.4 + k * 0.7, 0], when: 5.0 + k * 0.08 }); }); A.p9 = tube([[-RIDGE - 0.5, 0, 0], [RIDGE + 0.5, 0, 0]], 0.2, { sides: 20 }); add(A.p9, M.move(0, YE + rise(ZE) - 0.45, 0), 0, { D: [0, 9, 0], when: 5.2 });
  // 椽子两层：圆的檐椽、方的飞子；檐角那几根扇形散开
  const under = (p, q, gap) => { let y = q[1]; for (let i = 1; i <= 12; i++) { const u = i / 12, m = V.mix(p, q, u); y = min(y, p[1] + (top(m[0], m[2]) - gap - p[1]) / u); } return [q[0], y, q[2]]; };
  A.raf = tube([[0, 0, 0], [1, 0, 0]], 0.068, { sides: 14 }); const long = 5.4; for (let sd = 0; sd < 4; sd++) { const half = sd & 1 ? ZE : XE, n = Math.floor(half / 0.3); for (let k = -n; k <= n; k++) { const s = k * 0.3, c = half - long * (sd & 1 ? KS : 1 / KS) - 0.6, si = abs(s) > c ? sign(s) * (c + (abs(s) - c) * 0.1) : s, a = roof(sd, s, 0.62), b0 = roof(sd, si, long), b = abs(s) > c ? [b0[0], b0[1] - 0.06, b0[2]] : b0, dn = [0, -0.2, 0], p = V.add(a, dn), q = under(p, V.add(b, [0, -0.27, 0]), 0.2), ex = V.sub(q, p), le = V.len(ex), x1 = V.mul(ex, 1 / le), z1 = V.norm(V.cross(x1, [0, 1, 0])), y1 = V.cross(z1, x1), w = 5.0 + hypot(p[0] - HX, p[2] - ZC) * 0.05 + rnd() * 0.05;
      add(A.raf, M.basis(V.mul(x1, le), y1, z1, p), 0, { D: [0, 7 + rnd() * 0.3, 0], when: w, dur: 0.55 }); const a2 = V.add(roof(sd, s, 0.06), [0, -0.105, 0]), b2 = under(a2, V.add(roof(sd, s + (si - s) * 0.343, 1.7), [0, -0.12, 0]), 0.11), e2 = V.sub(b2, a2), l2 = V.len(e2), x2 = V.mul(e2, 1 / l2), z2 = V.norm(V.cross(x2, [0, 1, 0])), y2 = V.cross(z2, x2); add(A.fei, M.basis(V.mul(x2, l2), y2, z2, a2), 0, { D: [0, 8.2 + rnd() * 0.3, 0], when: w + 0.22, dur: 0.55 }); } }
  // 瓦：一片一片铺，浪从开场那根柱子的方向往远处、从檐口往屋脊推
  for (let sd = 0; sd < 4; sd++) { const half = sd & 1 ? ZE : XE, n = Math.floor(half / 0.36); for (let k = -n; k <= n; k++) { const s = k * 0.36, R = rmax(sd, s); for (let r = 0.2, q = 0; r < R + 0.12; q++) { const p = roof(sd, s, r), p2 = roof(sd, s, r - 0.05), p3 = roof(sd, s + 0.05, r), z1 = V.norm(V.sub(p2, p)), x0 = V.norm(V.sub(p3, p)), y1 = V.norm(V.cross(z1, x0)), x1 = V.cross(y1, z1), w = 5.75 + hypot(p[0] - HX, (p[2] - ZC) * 0.6) * 0.036 + r * 0.045 + rnd() * 0.015; add(q ? A.tile : A.eave, M.basis(x1, y1, z1, p), 2, { D: [0, 7.5 + r * 0.30 + rnd() * 0.05, 0], rot: (rnd() - 0.5) * 0.1, when: w, dur: 0.7 }); r += 0.4 * abs(z1[1] ? hypot(z1[0], z1[2]) : 1); } } }
  // 脊：正脊、四条垂脊、鸱尾
  A.ridge = extrude([[-0.3, 0], [0.3, 0], [0.3, 0.12], [0.22, 0.16], [0.22, 0.34], [0.27, 0.37], [0.27, 0.43], [0.2, 0.47], [0.2, 0.72], [0.26, 0.76], [0.26, 0.84], [0.12, 0.96], [-0.12, 0.96], [-0.26, 0.84], [-0.26, 0.76], [-0.2, 0.72], [-0.2, 0.47], [-0.27, 0.43], [-0.27, 0.37], [-0.22, 0.34], [-0.22, 0.16], [-0.3, 0.12]], 2 * RIDGE, { bevel: 0.008, seg: 1 }); add(A.ridge, M.mul(M.move(0, YE + rise(ZE) - 0.08, 0), X), 7, { D: [0, 15, 0], when: 6.95, dur: 0.75 });
  for (const s of [-1, 1]) add(A.chiwei, M.mul(M.move(s * (RIDGE - 0.1), YE + rise(ZE) + 0.02, 0), M.scale(s * 1.12, 1.12, 1.12)), 7, { D: [0, 9 + (s < 0 ? 0.6 : 0), 0], when: s > 0 ? 7.4 : 7.62, dur: 0.68 });
  const hip = Array.from({ length: 40 }, (_, i) => { const u = i / 39, r = 0.35 + (ZE - 0.9) * u, p = roof(0, XE - r / KS, r); return [p[0], p[1] + 0.2, p[2]]; }); A.hip = join(tube(hip, 1, { sec: [[-0.02, -0.17], [0.3, -0.17], [0.3, -0.1], [0.36, -0.1], [0.4, 0], [0.36, 0.1], [0.3, 0.1], [0.3, 0.17], [-0.02, 0.17]].map(([a, b]) => [a, b]), up: [0, 1, 0] })); for (const a of [1, -1]) for (const b of [1, -1]) add(A.hip, M.scale(a, 1, b), 7, { D: [0, 13, 0], when: 6.7 + (a < 0 ? 0.25 : 0), dur: 0.7 });
  const beast = join([extrude([[-0.26, 0], [0.24, 0], [0.34, 0.2], [0.24, 0.36], [0.3, 0.55], [0.12, 0.62], [-0.02, 0.5], [-0.1, 0.3], [-0.26, 0.22]], 0.24, { bevel: 0.04 })]); A.beast = beast; for (const a of [1, -1]) for (const b of [1, -1]) { const p = roof(0, a * (XE - 0.5), 0.5); add(A.beast, M.mul(M.move(p[0], p[1] + 0.42, b * p[2]), M.ry(-Math.atan2(b, a))), 7, { D: [0, 12, 0], when: 7.0 + (a < 0 ? 0.25 : 0), dur: 0.6 }); }
  // 檐口的连檐板，沿檐口弯
  for (let sd = 0; sd < 4; sd++) { const h = sd & 1 ? ZE : XE; A['lian' + (sd & 1)] ||= tube(Array.from({ length: 81 }, (_, i) => { const p = roof(sd & 1, (i / 80 * 2 - 1) * (h - 0.02), 0.1); return [p[0], p[1] - 0.045, p[2]]; }), 1, { sec: [[-0.035, -0.05], [0.035, -0.05], [0.035, 0.05], [-0.035, 0.05]], up: [0, 1, 0] }); add(A['lian' + (sd & 1)], sd > 1 ? M.ry(PI) : id, 0, { D: [0, 8.8, 0], when: 5.7, dur: 0.7 }); }
  // 台基、踏道、栏杆、院子
  const PX = XC + 3, PZ = ZC + 3; A.plat = join([box(PX * 2, YP - 0.18, PZ * 2, 0.02), M.move(0, (YP - 0.18) / 2, 0)], [box(PX * 2 + 0.16, 0.18, PZ * 2 + 0.16, 0.02), M.move(0, YP - 0.09, 0)], [box(PX * 2 + 0.3, 0.16, PZ * 2 + 0.3, 0.02), M.move(0, 0.08, 0)]); add(A.plat, id, 3); A.ground = box(900, 1, 900, 0); add(A.ground, M.move(0, -0.5, 0), 4);
  const N = 8, SW = 6.4; A.step = box(SW, YP / N + 0.02, 0.42, 0.012); for (let i = 0; i < N; i++) add(A.step, M.move(0, YP - (i + 0.5) * YP / N - 0.01, PZ + 0.2 + i * 0.36), 3); A.cheek = extrude([[0, 0], [N * 0.36 + 0.3, 0], [N * 0.36 + 0.3, 0.12], [0.1, YP], [0, YP]], 0.42, { bevel: 0.015 }); for (const s of [-1, 1]) add(A.cheek, M.mul(M.move(s * (SW / 2 + 0.2), 0, PZ), M.ry(-PI / 2)), 3);
  A.post = join([box(0.2, 1.12, 0.2, 0.02), M.move(0, 0.56, 0)], [lathe([[0, 0], [0.09, 0], [0.12, 0.03], [0.06, 0.07], [0.115, 0.13], [0.12, 0.2], [0.09, 0.28], [0, 0.36]], 24), M.move(0, 1.12, 0)]); A.rail = tube([[-1, 0, 0], [1, 0, 0]], 0.065, { sides: 14 }); const slab = (w) => (A['s' + w.toFixed(2)] ||= extrude([[-w / 2, 0], [w / 2, 0], [w / 2, 0.6], [-w / 2, 0.6]], 0.1, { bevel: 0.012, holes: [-0.31, 0, 0.31].map((q) => circle(0.1, 20, q * w, 0.36).map(([x, y]) => [q * w + (x - q * w) * 2.0, y])) }));
  const run = (a, b) => { const d = V.sub(b, a), len = V.len(d), n = Math.round(len / 1.9), R = M.ry(Math.atan2(-d[2], d[0])), w = len / n; for (let i = 0; i <= n; i++) add(A.post, M.move(...V.mix(a, b, i / n)), 7.5); for (let i = 0; i < n; i++) { const c = V.mix(a, b, (i + 0.5) / n); add(slab(w - 0.2), M.mul(M.move(c[0], c[1] + 0.04, c[2]), R), 7.5); add(A.rail, M.mul(M.move(c[0], c[1] + 0.92, c[2]), R, M.scale(w / 2 - 0.09, 1, 1)), 7.5); add(bar(0.16, 0.24, 0.12), M.move(c[0], c[1] + 0.75, c[2]), 7.5); } };
  const ez = PZ - 0.12, ex = PX - 0.12; run([-ex, YP, ez], [-SW / 2 - 0.2, YP, ez]); run([SW / 2 + 0.2, YP, ez], [ex, YP, ez]); run([ex, YP, ez], [ex, YP, -ez]); run([-ex, YP, -ez], [-ex, YP, ez]);
  add(bar(24, 4.6, 0.2), M.move(0, YP + 2.3, -3.6), 5); A.dark = box(XC * 2 - 0.8, 0.1, ZC * 2 - 0.8, 0); add(A.dark, M.move(0, YP - 0.02, 0), 3);
  // 石灯一对
  A.lamp = join(lathe([[0, 0], [0.5, 0], [0.5, 0.14], [0.36, 0.2], [0.3, 0.32], [0.15, 0.4], [0.14, 1.25], [0.2, 1.32], [0.42, 1.44], [0.42, 1.54], [0.3, 1.56], [0, 1.56]], 8, { a0: PI / 8, a1: PI / 8 + 2 * PI, crease: 10 }), ...[0, 1, 2, 3].map((i) => [box(0.1, 0.52, 0.1, 0.012), M.mul(M.ry(i * PI / 2 + PI / 4), M.move(0.32, 1.8, 0))]), [lathe([[0, 0], [0.62, 0], [0.64, 0.06], [0.42, 0.16], [0.2, 0.34], [0.12, 0.4], [0.17, 0.5], [0.08, 0.64], [0, 0.72]], 8, { a0: PI / 8, a1: PI / 8 + 2 * PI, crease: 10 }), M.move(0, 2.06, 0)]); A.fire = lathe([[0, 0], [0.13, 0], [0.15, 0.2], [0.1, 0.36], [0, 0.4]], 20); for (const s of [-1, 1]) { add(A.lamp, M.move(s * 8.2, 0, 21), 3); add(A.fire, M.move(s * 8.2, 1.58, 21), 10); }
}

// 榫头咬进去时崩出来的木屑：抛出去、被空气拖慢、往下落
const chips = []; for (const [t0, y, n] of [[0.72, 0.36, 80], [1.3, 0.46, 110], [1.78, 0.6, 50], [2.35, 0.8, 50]]) for (let i = 0; i < n; i++) { const a = rnd() * 2 * PI, v = 0.25 + rnd() ** 2 * 1.5; chips.push({ t0, p: [HX + cos(a) * 0.2, YC + y, ZC + sin(a) * 0.2], v: [cos(a) * v, 0.3 + rnd() * 1.1, sin(a) * v], s: 0.003 + rnd() ** 3 * 0.012, ax: V.norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), w: 6 + rnd() * 22, seed: rnd() * 999 }); }
const chip = (c, t) => { const d = t - c.t0, k = 2.6, e = (1 - Math.exp(-k * d)) / k, g = 9.8 / k * (d - e) * 0.32; return M.mul(M.move(c.p[0] + c.v[0] * e, c.p[1] + c.v[1] * e - g, c.p[2] + c.v[2] * e), M.axis(c.ax, c.w * e * 2), M.scale(c.s * 2.6, c.s * 0.5, c.s)); };
// 收尾飞过的一小群鹤：身子不动，翅膀两节
const CR = [[0, 0, 0], [-3.2, 0.9, 2.5], [-3.6, -1.3, -2.4], [-6.8, 1.9, 4.6], [-7.4, -2.2, -4.2], [-10.4, 0.5, 1.2]].map((o, i) => ({ o, ph: i * 1.7, f: 2.0 + (i % 3) * 0.13 }));
function cranes(t, out) { for (const { o, ph, f: fr } of CR) { const u = t - 7.2, x = -34 + u * 5.2 + o[0], y = 17.2 + u * 0.75 + o[1] + 0.12 * sin(t * fr * 6.28 + ph + 2.2), z = -6 - u * 1.2 + o[2], B = M.mul(M.move(x, y, z), M.ry(0.22), M.rz(0.1), M.scale(1.25)), a = 0.10 + 0.52 * sin(t * fr * 6.28 + ph), b = -0.10 + 0.45 * sin(t * fr * 6.28 + ph - 0.9); out.push({ mesh: A.crane, m: B, mat: 11 }); for (const s of [1, -1]) { const W = M.mul(B, M.scale(1, 1, s), M.move(0.05, 0.05, 0.06), M.rx(-a)); out.push({ mesh: A.wing1, m: W, mat: 11 }, { mesh: A.wing2, m: M.mul(W, M.move(0, 0, 0.55), M.rx(-b)), mat: 12 }); } } }

// ---------- 材料 ----------
const surface = /* wgsl */`
fn stoneTile(p: vec2f, s: vec2f) -> vec3f { var q = p / s; let row = floor(q.y); q.x += 0.5 * (row - 2.0 * floor(row / 2.0)); let c = floor(q); let e = abs(fract(q) - 0.5) * s; let d = min(s.x * 0.5 - e.x, s.y * 0.5 - e.y); return vec3f(d, h2(c), h2(c + 71.0)); }
fn surface(h: Sf) -> Mat {
  var m = mat(h); let s1 = h1(u32(h.seed * 97.0) + 11u); let s2 = h1(u32(h.seed * 131.0) + 5u);
  switch h.mat {
    case 0u: {                                                                          // 木：年轮是真的立体花纹，侧面是纹，断头是圈
      let q = h.op * 1.0 + vec3f(h.seed * 0.37, 0.0, 0.0); let wob = nz(vec3f(q.x * 0.22, h.op.yz * 0.5) + s1).rb - 0.5; let c = h.op.yz + vec2f(0.18 + 0.35 * s1, 0.10 - 0.3 * s2) + wob * 0.10; let r = length(c) * (46.0 + 16.0 * s2) + (nz(vec3f(q.x * 0.5, c * 2.0)).r - 0.5) * 2.2; let k = fract(r); let ring = smoothstep(0.0, 0.72, k) * (1.0 - smoothstep(0.86, 1.0, k));
      let fib = nz(vec3f(q.x * 0.35, h.op.yz * 7.0 + s1 * 3.0)); let fine = nz(vec3f(q.x * 0.9, h.op.yz * 23.0)).a; let blot = nz(h.p * 0.23 + s2).b; let endg = smoothstep(0.7, 0.95, abs(h.on.x));
      var a = mix(vec3f(0.54, 0.325, 0.165), vec3f(0.26, 0.125, 0.052), ring * 0.66); a *= 0.78 + 0.44 * fib.r; a *= 0.86 + 0.28 * fine; a = mix(a, a * vec3f(0.72, 0.62, 0.55), endg * 0.6); a = mix(a, a * vec3f(1.16, 0.98, 0.8), s1 * 0.6); a *= 0.84 + 0.32 * s2; a *= 0.85 + 0.3 * blot;
      let pore = smoothstep(0.60, 0.70, nz(vec3f(q.x * 1.4, h.op.yz * 31.0)).a) * (1.0 - endg); a *= 1.0 - 0.35 * pore;
      m.base = clamp(a, vec3f(0.02), vec3f(0.8)); m.rough = 0.52 - 0.14 * ring + 0.12 * fib.b + 0.1 * pore; m.coat = 0.25; m.coatR = 0.34;
      let g = vec3f(0.0, nz(vec3f(q.x * 0.35, h.op.y * 7.0 + 0.012, h.op.z * 7.0)).r - nz(vec3f(q.x * 0.35, h.op.y * 7.0 - 0.012, h.op.z * 7.0)).r, nz(vec3f(q.x * 0.35, h.op.y * 7.0, h.op.z * 7.0 + 0.012)).r - nz(vec3f(q.x * 0.35, h.op.y * 7.0, h.op.z * 7.0 - 0.012)).r); if (h.t < 30.0) { m.n = bump(h, g * 0.9 * (1.0 - endg)); }
    }
    case 1u: { let n = nz(vec3f(h.op.x * 1.3, h.op.y * 0.18, h.op.z * 1.3) + h.seed); m.base = mix(vec3f(0.31, 0.026, 0.014), vec3f(0.19, 0.014, 0.010), n.r) * (0.85 + 0.3 * n.a); m.rough = 0.42; m.coat = 0.7; m.coatR = 0.12 + 0.14 * n.b; }                      // 朱漆柱
    case 2u: { let n = nz(h.p * 0.31); let k = nz(h.op * 2.1 + s1); m.base = mix(vec3f(0.105, 0.128, 0.142), vec3f(0.215, 0.235, 0.24), s1 * 0.75 + 0.25 * k.r) * (0.75 + 0.5 * n.r); m.base = mix(m.base, vec3f(0.13, 0.15, 0.085), smoothstep(0.58, 0.72, n.b) * 0.45); m.rough = 0.34 + 0.3 * k.r; m.coat = 0.35; m.coatR = 0.22; }                                       // 青瓦
    case 3u: {                                                                          // 台基的石头
      let v = abs(h.n.y) > 0.5; let uv = select(select(h.p.xy, h.p.zy, abs(h.n.x) > 0.5), h.p.xz, v); let c = stoneTile(uv, select(vec2f(1.3, 0.45), vec2f(1.2, 0.9), v)); let n = nz(h.p * 0.41); let n2 = nz(h.p * 2.3); m.base = mix(vec3f(0.34, 0.335, 0.31), vec3f(0.47, 0.455, 0.42), c.y) * (0.72 + 0.4 * n.r + 0.2 * n2.a); m.base *= mix(0.35, 1.0, smoothstep(0.0, 0.012, c.x)); m.base *= 0.75 + 0.25 * smoothstep(0.0, 0.8, h.p.y + n.b * 0.6); m.rough = 0.62 - 0.25 * smoothstep(0.45, 0.65, n.b) * f32(v);
    }
    case 4u: {                                                                          // 院子：雨后的石板，低处积着水
      let c = stoneTile(h.p.xz, vec2f(1.5, 0.95)); let n = nz(h.p * vec3f(0.071, 0.0, 0.071)); let n2 = nz(h.p * vec3f(0.33, 0.0, 0.33)); let n3 = nz(h.p * 1.7); let joint = smoothstep(0.004, 0.022, c.x); let lev = n.r * 0.86 + n2.r * 0.12 + c.y * 0.035 + (n3.a - 0.5) * 0.03 - (1.0 - joint) * 0.06; let wet = 1.0 - smoothstep(0.525, 0.57, lev); let damp = 1.0 - smoothstep(0.545, 0.74, lev);
      var a = mix(vec3f(0.26, 0.255, 0.24), vec3f(0.38, 0.37, 0.345), c.y) * (0.65 + 0.5 * n2.b + 0.25 * n3.a); a *= mix(0.4, 1.0, joint); a *= mix(0.8, 0.4, damp); m.base = a; m.rough = mix(0.62, 0.3, damp); m.rough = mix(m.rough, 0.02, wet); m.coat = wet; m.coatR = 0.02;
      if (h.t < 90.0) { let e = 0.02; let g = vec3f(nz((h.p + vec3f(e, 0, 0)) * 1.7).a - n3.a, 0.0, nz((h.p + vec3f(0, 0, e)) * 1.7).a - n3.a); m.n = bump(h, g * 1.2 * (1.0 - wet)); }
      let far = smoothstep(40.0, 150.0, length(h.p.xz)); m.base *= 1.0 - far; m.coat *= 1.0 - far; m.spec = 1.0 - far; m.emit = haze(-h.wo) * far;
    }
    case 5u: { let n = nz(h.p * 0.37); m.base = vec3f(0.74, 0.70, 0.62) * (0.8 + 0.26 * n.r + 0.1 * nz(h.p * 1.9).a); m.rough = 0.85; }              // 白灰墙
    case 6u: { let g = 4.2 * smoothstep(0.0, 0.3, P(0u).x - abs(h.p.x) * 0.03); let n = nz(h.p * vec3f(0.6, 0.25, 0.6)); m.base = vec3f(0.34, 0.27, 0.18); m.rough = 0.9; let y = (h.p.y - 3.9) / 1.1; m.emit = vec3f(1.0, 0.36, 0.075) * g * (0.35 + 1.0 * exp(-y * y * 1.6)) * (0.6 + 0.8 * n.r); }   // 糊了纸的窗，里面点灯
    case 7u: { let n = nz(h.p * 0.5); if (fract(f32(h.mat)) >= 0.0 && h.p.y > 5.0) { m.base = vec3f(0.12, 0.142, 0.155) * (0.7 + 0.6 * n.r); m.rough = 0.38; m.coat = 0.5; m.coatR = 0.2; } else { m.base = vec3f(0.60, 0.585, 0.54) * (0.72 + 0.36 * n.r + 0.16 * nz(h.p * 2.7).a); m.rough = 0.5; m.base *= 0.7 + 0.3 * smoothstep(0.0, 0.35, h.p.y - 1.5 + 0.2 * n.b); } }   // 高处是脊，低处是石栏
    case 8u: { let n = nz(h.op * vec3f(1.9, 0.6, 1.9) + h.seed); m.base = mix(vec3f(0.25, 0.022, 0.013), vec3f(0.16, 0.013, 0.010), n.r) * (0.85 + 0.3 * n.a); m.rough = 0.5; m.coat = 0.4; m.coatR = 0.2; }
    case 9u: { m.base = vec3f(0.86, 0.58, 0.27); m.metal = 1.0; m.rough = 0.3; }
    case 11u: { m.base = select(vec3f(0.78, 0.76, 0.72), vec3f(0.05), h.op.x < -0.62 || h.op.x > 0.52); m.rough = 0.8; }
    case 12u: { m.base = mix(vec3f(0.78, 0.76, 0.72), vec3f(0.04), smoothstep(0.25, 0.5, h.op.z - h.op.x * 0.7)); m.rough = 0.8; }
    case 10u: { m.emit = vec3f(9.0, 4.2, 1.3); }
    default: {}
  }
  return m;
}`;
// 天：晨光、几层远山，越远越淡
const sky = /* wgsl */`
fn ridge(a: f32, f: f32, s: f32) -> f32 { var v = 0.0; var k = 1.0; var x = a * f + s; for (var i = 0; i < 6; i++) { let j = floor(x); let u = fract(x); let w = u * u * (3.0 - 2.0 * u); v += k * mix(h1(u32(i32(j) + 5000) + u32(s * 17.0)), h1(u32(i32(j) + 5001) + u32(s * 17.0)), w); k *= 0.5; x = x * 2.03 + 7.7; } return v * 0.5; }
fn dusk() -> vec3f { return mix(vec3f(1.0), vec3f(0.24, 0.33, 0.52), P(1u).x); }                 // 收尾时天色暗下去多少
fn haze(d: vec3f) -> vec3f { let c = max(dot(d, U.v[5].xyz), 0.0); return vec3f(0.40, 0.48, 0.53) * dusk() + (vec3f(0.72, 0.36, 0.10) * pow(c, 2.5) + vec3f(0.9, 0.5, 0.2) * pow(c, 14.0)) * (1.0 - 0.45 * P(1u).x) + vec3f(0.60, 0.27, 0.07) * P(1u).x * exp(-max(d.y, 0.0) * 9.0) * pow(max(dot(normalize(d.xz + 1e-5), vec2f(-0.90, -0.43)), 0.0), 5.0); }
fn sky(d: vec3f, b: i32) -> vec3f {
  let s = U.v[5].xyz; let c = max(dot(d, s), 0.0); let y = max(d.y, 0.0); let hz = haze(d); var a = mix(hz * vec3f(1.12, 1.02, 0.94), vec3f(0.17, 0.33, 0.49) * dusk(), smoothstep(0.02, 0.40, y)); a = mix(a, vec3f(0.07, 0.17, 0.31) * dusk(), smoothstep(0.30, 0.95, y)); a += vec3f(1.0, 0.62, 0.30) * 0.9 * pow(c, 40.0);
  let az = atan2(d.x, -d.z); let el = d.y / max(length(d.xz), 1e-3); let cl = nz(vec3f(az * 0.35, el * 1.6, 0.3)); a = mix(a, a * 0.55 + vec3f(0.56, 0.40, 0.32) * mix(vec3f(1.0), vec3f(0.36, 0.30, 0.34), P(1u).x), smoothstep(0.46, 0.74, cl.r) * smoothstep(0.03, 0.22, y) * 0.62);
  for (var i = 0; i < 4; i++) { let fi = f32(i); let hgt = (0.30 - fi * 0.062) * ridge(az, 1.5 + fi * 1.3, 3.0 + fi * 11.0) + 0.012; let m = smoothstep(-0.0012, 0.0012, hgt - el); let mist = exp(-max(el, 0.0) * (22.0 - fi * 3.0)); let col = mix(mix(vec3f(0.30, 0.42, 0.47), vec3f(0.12, 0.19, 0.21), fi / 3.0) * dusk(), hz, clamp(0.62 - fi * 0.14 + mist * 0.75, 0.0, 1.0)); a = mix(a, col, m); }
  { let w = (nz(vec3f(az * 2.3, 0.2, 0.5)).r - 0.35) * 0.05 + (nz(vec3f(az * 14.0, el * 4.0, 0.1)).r - 0.5) * 0.02 + 0.012; let m = smoothstep(-0.0015, 0.0015, w - el); a = mix(a, mix(vec3f(0.10, 0.16, 0.16) * dusk(), hz, clamp(0.45 + exp(-max(el, 0.0) * 60.0) * 0.55, 0.0, 1.0)), m); }   // 近处一线树影
  return a * 1.05;
}`;
const fog = `fn fogK(p: vec3f) -> f32 { let n = nz(p * vec3f(0.018, 0.035, 0.018) + vec3f(now() * 0.004, 0.0, now() * 0.002)); return clamp((n.r - 0.30) * 2.6, 0.05, 2.0); }
fn fogAmb(d: vec3f) -> vec3f { return haze(d) * 0.5; }`;

// ---------- 机位：一镜到底，从一掌远退到整座殿 ----------
const KEY = [ // 秒、看哪 x y z、距离、水平角（度，0 是正前方，正数在右）、仰俯（度）、视角、光圈
  [0.0, HX, YC + 0.34, ZC + 0.1, 2.5, -34, 13, 32, 0.03], [1.3, HX, YC + 0.4, ZC + 0.12, 2.35, -22, 7, 32, 0.028], [2.6, HX, YC + 0.75, ZC + 0.4, 3.6, -6, -8, 34, 0.026], [4.0, HX - 0.2, YC + 1.1, ZC + 0.9, 7.2, 12, -17, 36, 0.06], [5.2, 9.5, YC + 1.7, 8, 15, 24, -14, 38, 0.075], [6.6, 4.5, 8.3, 5, 33, 30, -6.5, 38, 0.04], [8.1, 0.8, 7.7, 2, 50, 31, -3.0, 36, 0.02], [10, 0.2, 7.6, 2, 53, 29.5, -2.6, 36, 0.02], [11, 0.2, 7.6, 2, 53.2, 29.2, -2.6, 36, 0.02]];
function keyed(t, c) { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const g = (k) => (c === 4 ? Math.log(KEY[k][c]) : KEY[k][c]), a = KEY[i], b = KEY[i + 1], d = b[0] - a[0], sl = (k) => (k <= 0 || k >= KEY.length - 1 ? 0 : (() => { const h0 = KEY[k][0] - KEY[k - 1][0], h1 = KEY[k + 1][0] - KEY[k][0], d0 = (g(k) - g(k - 1)) / h0, d1 = (g(k + 1) - g(k)) / h1; return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); })()), u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u, v = (2 * u3 - 3 * u2 + 1) * g(i) + (u3 - 2 * u2 + u) * d * sl(i) + (3 * u2 - 2 * u3) * g(i + 1) + (u3 - u2) * d * sl(i + 1); return c === 4 ? Math.exp(v) : v; }
const HITS = [0.72, 1.3, 8.08];                                                          // 重的几下，镜头跟着一沉
const land = (u, hero) => (hero ? (u < 0.7 ? 0.955 * sm(u / 0.7) : u < 0.86 ? 0.955 : 0.955 + 0.045 * ((u - 0.86) / 0.14) ** 2) : u ** 2.3);   // 主角：飞近、悬一下、咔地落进槽
function scene(t) {
  const at = [1, 2, 3].map((c) => keyed(t, c)), dist = keyed(t, 4), az = keyed(t, 5) * PI / 180, el = keyed(t, 6) * PI / 180; let dy = 0; for (const h of HITS) if (t > h) dy -= 0.0035 * dist * sin((t - h) * 46) * Math.exp(-(t - h) * 13) * (h > 5 ? 0.6 : 1);
  const eye = [at[0] + dist * sin(az) * cos(el), max(0.9, at[1] + dist * sin(el)) + dy, at[2] + dist * cos(az) * cos(el)], items = still.slice();
  for (const p of parts) { if (t >= p.b) { items.push(p); continue; } const u = clamp((t - p.a) / (p.b - p.a)), k = 1 - land(u, p.hero), bob = (1 - sm(u * 3)) * 0.03 * sin(t * 1.3 + p.ph), m = p.rot ? M.mul(M.move(p.c[0] + p.D[0] * k, p.c[1] + p.D[1] * k + bob, p.c[2] + p.D[2] * k), M.axis(p.ax, p.rot * min(1, k * 1.05)), M.move(-p.c[0], -p.c[1], -p.c[2]), p.m) : M.mul(M.move(p.D[0] * k, p.D[1] * k + bob, p.D[2] * k), p.m); items.push({ ...p, m }); }
  for (const c of chips) if (t > c.t0 && t < c.t0 + 1.6) items.push({ mesh: A.chip, m: chip(c, t), mat: 0, seed: c.seed }); if (t > 7.2) cranes(t, items);
  const T0 = 8.3, dusk = sm((t - 7.95) / 1.2), lit = (x) => sm((t - T0 - abs(x) * 0.03) / 0.3), lamp = (k, x) => [9.0, 3.9, 1.1].map((v) => v * k * lit(x));                                   // 鸱尾落定，天暗下来，灯从当心间往两边亮
  const lights = t > T0 ? [panel([0, 3.6, 7.2], [0, 3.2, 20], 3.6, 3.2, lamp(2.6, 0), { hide: true }), panel([0, 5.2, 1.5], [0, 3.2, -3.6], 6, 1.5, lamp(2.4, 0), { hide: true }), ...[-10, -14.7, 10, 14.7].map((x) => panel([x, 4.1, ZC + 0.16], [x, 3.2, 20], 3.4, 1.8, lamp(1.0, x), { hide: true }))] : [];
  return { cam: { ...look(eye, at, keyed(t, 7)), aperture: keyed(t, 8), focus: dist * (dist < 9 ? 0.98 : 1) }, items, lights, sun: { dir: [-0.80, 0.25, 0.54], size: 0.8, color: [15 - 11.6 * dusk, 8.4 - 7.05 * dusk, 3.7 - 3.35 * dusk] }, fog: { density: 0.0075, fall: 0.10, y: 0, g: 0.75, color: [1, 1, 1], far: 240 }, params: [[t - T0, 0, 0, 0], [dusk, 0, 0, 0]] };
}
export default {
  w: 1920, h: 1080, fps: 24, dur: DUR, audio: { music: 'assets/声音.wav', musicGain: 0 }, async load() {
    A.fei = beam(1, 0.1, 0.1, 0.008); A.fei = join([A.fei, M.move(0.5, 0, 0)]); A.nail = lathe([[0.045, 0], [0.043, 0.02], [0.03, 0.038], [0, 0.046]], 14); A.nail = join([A.nail, M.rx(PI / 2)]); A.ring = join(tube(circle(0.11, 24).map(([x, y]) => [x, y - 0.1, 0]), 0.014, { closed: true, sides: 8 }), [cyl(0.06, 0.03, 0.006, 20), M.rx(PI / 2)]);
    A.chip = box(1, 1, 1, 0.1, 1); A.crane = join([lathe([[0, -0.42], [0.06, -0.34], [0.12, -0.1], [0.115, 0.1], [0.05, 0.3], [0, 0.36]], 16), M.rz(-PI / 2)], tube([[0.3, 0.01, 0], [0.5, 0.05, 0], [0.66, 0.07, 0], [0.86, 0.06, 0]], (u) => 0.042 * (1 - u * 0.75), { sides: 8 }), tube([[-0.36, 0, 0.025], [-0.95, -0.03, 0.025]], 0.013, { sides: 6 }), tube([[-0.36, 0, -0.025], [-0.95, -0.03, -0.025]], 0.013, { sides: 6 }));
    A.wing1 = extrude([[-0.24, 0], [0.16, 0], [0.2, 0.3], [0.14, 0.56], [-0.22, 0.56]], 0.018, { bevel: 0.004 }); A.wing1 = join([A.wing1, M.rx(PI / 2)]); A.wing2 = extrude([[-0.24, 0], [0.14, 0], [0.04, 0.34], [-0.2, 0.66], [-0.26, 0.62], [-0.3, 0.4], [-0.3, 0.2]], 0.014, { bevel: 0.003 }); A.wing2 = join([A.wing2, M.rx(PI / 2)]);
    build(); P = await tracer({ surface, sky, fog }); const no = new Map(); for (const p of [...parts, ...still]) { if (!no.has(p.mesh)) no.set(p.mesh, P.mesh(p.mesh)); p.mesh = no.get(p.mesh); } for (const k of ['chip', 'crane', 'wing1', 'wing2']) A[k] = P.mesh(A[k]); P.build(); console.log(`构件 ${parts.length + still.length} 件`);
  },
  async draw(ctx, t) { await P.shoot(ctx, t, { spp, subs: +(Q.get('subs') || 16), shutter: 0.5 / 24, bounce: 7, clamp: 8, scene, look: { exposure: mix(0.85, 1.05, sm((t - 3) / 4)) * mix(1, 1.3, sm((t - 7.95) / 1.2)), bloom: 0.08, vignette: 0.6, grain: 0.016, contrast: 1.12, sat: 1.06, shadow: [0.0, 0.006, 0.012] } }); },
};
