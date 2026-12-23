// 造零件：给 pt.js（光线追踪）用的网格工具。单位随意，全片统一就行。每个函数返回一个 Geo（一堆三角形，带法线和 uv）
// 法线朝外；三角形正面是逆时针。
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
};
export { V };

// ---------- 矩阵：12 个数，三行四列，行优先；[r00 r01 r02 tx, r10 …] ----------
export const M = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  move: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z],
  scale: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  rx: (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; },
  ry: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; },
  rz: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; },
  axis: (n, a) => { const [x, y, z] = V.norm(n), c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, 0, y * x * k + z * s, c + y * y * k, y * z * k - x * s, 0, z * x * k - y * s, z * y * k + x * s, c + z * z * k, 0]; },
  mul2: (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; },
  mul: (...m) => m.reduce((a, b) => M.mul2(a, b)),                                   // 从右往左作用：mul(移动, 转, 放大)
  inv: (m) => {
    const [a, b, c, x, d, e, f, y, g, h, i, z] = m, A = e * i - f * h, B = c * h - b * i, C = b * f - c * e, D = 1 / (a * A + d * B + g * C);
    const o = [A * D, B * D, C * D, 0, (f * g - d * i) * D, (a * i - c * g) * D, (c * d - a * f) * D, 0, (d * h - e * g) * D, (b * g - a * h) * D, (a * e - b * d) * D, 0];
    o[3] = -(o[0] * x + o[1] * y + o[2] * z); o[7] = -(o[4] * x + o[5] * y + o[6] * z); o[11] = -(o[8] * x + o[9] * y + o[10] * z); return o;
  },
  point: (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]],
  basis: (x, y, z, t = [0, 0, 0]) => [x[0], y[0], z[0], t[0], x[1], y[1], z[1], t[1], x[2], y[2], z[2], t[2]],
};

export class Geo {
  constructor() { this.f = new Float32Array(24 * 64); this.n = 0; }                    // 每个三角形 24 个数：三点位置 9、三点法线 9、三点 uv 6
  tri(a, b, c, na, nb, nc, ua = [0, 0], ub = [0, 0], uc = [0, 0]) {
    if (!na) { na = nb = nc = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); }
    if ((this.n + 1) * 24 > this.f.length) { const g = new Float32Array(this.f.length * 2); g.set(this.f); this.f = g; }
    const o = this.n++ * 24, f = this.f; for (let i = 0; i < 3; i++) { f[o + i] = a[i]; f[o + 3 + i] = b[i]; f[o + 6 + i] = c[i]; f[o + 9 + i] = na[i]; f[o + 12 + i] = nb[i]; f[o + 15 + i] = nc[i]; }
    f[o + 18] = ua[0]; f[o + 19] = ua[1]; f[o + 20] = ub[0]; f[o + 21] = ub[1]; f[o + 22] = uc[0]; f[o + 23] = uc[1]; return this;
  }
  quad(a, b, c, d, na, nb, nc, nd, ua, ub, uc, ud) { this.tri(a, b, c, na, nb, nc, ua, ub, uc); return this.tri(a, c, d, na, nc, nd, ua, uc, ud); }
  add(g, m) {                                                                         // 并进来一个零件，可以带矩阵
    const need = (this.n + g.n) * 24; if (need > this.f.length) { const x = new Float32Array(Math.max(need, this.f.length * 2)); x.set(this.f.subarray(0, this.n * 24)); this.f = x; }
    const o = this.n * 24; this.f.set(g.f.subarray(0, g.n * 24), o); this.n += g.n;
    if (m) { const f = this.f, w = M.inv(m), flip = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]) < 0;
      for (let t = o; t < o + g.n * 24; t += 24) {
        for (let k = 0; k < 9; k += 3) { const x = f[t + k], y = f[t + k + 1], z = f[t + k + 2]; f[t + k] = m[0] * x + m[1] * y + m[2] * z + m[3]; f[t + k + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; f[t + k + 2] = m[8] * x + m[9] * y + m[10] * z + m[11]; }
        for (let k = 9; k < 18; k += 3) { const x = f[t + k], y = f[t + k + 1], z = f[t + k + 2], a = w[0] * x + w[4] * y + w[8] * z, b = w[1] * x + w[5] * y + w[9] * z, c = w[2] * x + w[6] * y + w[10] * z, l = Math.hypot(a, b, c) || 1; f[t + k] = a / l; f[t + k + 1] = b / l; f[t + k + 2] = c / l; }
        if (flip) for (const [i, j, q] of [[3, 6, 3], [12, 15, 3], [20, 22, 2]]) for (let k = 0; k < q; k++) { const s = f[t + i + k]; f[t + i + k] = f[t + j + k]; f[t + j + k] = s; }
      } }
    return this;
  }
}
export const join = (...list) => { const g = new Geo(); for (const x of list) Array.isArray(x) ? g.add(x[0], x[1]) : g.add(x); return g; };

// 磨了圆角的盒子，中心在原点。w h d 是全长，b 是圆角半径，s 是圆角分几段
export function box(w, h, d, b = 0, s = 2) {
  const g = new Geo(), H = [w / 2, h / 2, d / 2]; b = Math.min(b, ...H.map((x) => x * 0.999));
  const line = (e) => { if (!b) return [-e, e]; const a = []; for (let i = 0; i <= s; i++) a.push(-e + b * (1 - Math.tan((1 - i / s) * Math.PI / 4))); return [...a, ...a.map((x) => -x).reverse()]; };
  const at = (q) => { if (!b) return null; const c = q.map((v, i) => Math.max(-H[i] + b, Math.min(H[i] - b, v))), n = V.norm(V.sub(q, c)); return [V.add(c, V.mul(n, b)), n]; };
  for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3, U = line(H[u]), W = line(H[v]);
    for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < W.length; j++) {
      const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => { const q = [0, 0, 0]; q[ax] = sg * H[ax]; q[u] = U[x]; q[v] = W[y]; const r = at(q), n = [0, 0, 0]; n[ax] = sg; return { p: r ? r[0] : q, n: r ? r[1] : n, t: [U[x], W[y]] }; });
      const [A, B, C, D] = sg > 0 ? P : [P[0], P[3], P[2], P[1]]; g.quad(A.p, B.p, C.p, D.p, A.n, B.n, C.n, D.n, A.t, B.t, C.t, D.t);
    }
  }
  return g;
}

// ---------- 平面图形：一圈点 [[x, y]…]，逆时针 ----------
export const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export const ccw = (p) => (area(p) < 0 ? [...p].reverse() : p);
export const circle = (r, n = 48, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * Math.PI; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
export const arc = (r, a, b, n = 16, x = 0, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [x + r * Math.cos(q), y + r * Math.sin(q)]; });
// 每个角倒圆。r 是半径，可以是函数 (i)=>半径
export function fillet(p, r, n = 5) {
  const o = [], N = p.length; for (let i = 0; i < N; i++) {
    const a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N], R = typeof r === 'function' ? r(i) : r; let u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; const lu = Math.hypot(...u), lv = Math.hypot(...v); u = u.map((x) => x / lu); v = v.map((x) => x / lv);
    const th = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), d = Math.min(R / Math.tan(th / 2), lu * 0.48, lv * 0.48); if (!(R > 0) || th > 3.1) { o.push(b); continue; }
    const s = [b[0] + u[0] * d, b[1] + u[1] * d], e = [b[0] + v[0] * d, b[1] + v[1] * d]; for (let k = 0; k <= n; k++) { const t = k / n, w = 1 - t, q = Math.tan(th / 2) * 0 + 1; o.push([w * w * s[0] + 2 * w * t * q * b[0] + t * t * e[0], w * w * s[1] + 2 * w * t * q * b[1] + t * t * e[1]]); }
  } return o;
}
// 整圈往里收 d（d 为负往外放）。只适合小距离
export const inset = (p, d) => p.map((b, i) => { const N = p.length, a = p[(i + N - 1) % N], c = p[(i + 1) % N]; let u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; const lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; const n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], m = [n1[0] + n2[0], n1[1] + n2[1]], k = d / Math.max(0.35, (m[0] * m[0] + m[1] * m[1]) / 2); return [b[0] + m[0] * k, b[1] + m[1] * k]; });

// 有洞的多边形切成三角形（耳切法）。返回 [所有点, 每三个下标一片]
export function cutup(outer, holes = []) {
  let ring = ccw(outer).map((p) => p); const pts = [];
  for (const h of holes.map((h) => ccw(h).reverse()).sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])))) {        // 从最靠右的洞开始，拉一条缝接到外圈
    let k = 0; h.forEach((p, i) => { if (p[0] > h[k][0]) k = i; }); const q = h[k]; let best = -1, bd = 1e30;
    const seg = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < -1e-18 && o(c, d, a) * o(c, d, b) < -1e-18; };
    const order = ring.map((p, i) => [(p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, i]).sort((a, b) => a[0] - b[0]);
    for (const [d, i] of order) { const p = ring[i]; let ok = true; for (let j = 0; j < ring.length && ok; j++) if (seg(p, q, ring[j], ring[(j + 1) % ring.length])) ok = false; for (let j = 0; j < h.length && ok; j++) if (seg(p, q, h[j], h[(j + 1) % h.length])) ok = false; if (ok) { const a = ring[(i + ring.length - 1) % ring.length], c = ring[(i + 1) % ring.length], o = (x, y, z) => (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]); const convex = o(a, p, c) >= 0, inA = o(a, p, q) >= 0, inC = o(p, c, q) >= 0; if (convex ? inA && inC : inA || inC) { best = i; bd = d; break; } } }
    if (best < 0) best = order[0][1];
    ring = [...ring.slice(0, best + 1), ...h.slice(k), ...h.slice(0, k + 1), ...ring.slice(best)];
  }
  const n = ring.length, idx = ring.map((_, i) => i), out = []; ring.forEach((p) => pts.push(p));
  const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 0, i = 0;
  while (idx.length > 3 && guard < idx.length * 2 + 10) {
    const L = idx.length, ia = idx[(i + L - 1) % L], ib = idx[i % L], ic = idx[(i + 1) % L], a = pts[ia], b = pts[ib], c = pts[ic]; let ear = o(a, b, c) > 1e-14;
    if (ear) for (let j = 0; j < L; j++) { const k = idx[j]; if (k === ia || k === ib || k === ic) continue; const p = pts[k]; if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; if (o(a, b, p) >= 0 && o(b, c, p) >= 0 && o(c, a, p) >= 0) { ear = false; break; } }
    if (ear) { out.push(ia, ib, ic); idx.splice(i % L, 1); guard = 0; if (i > 0) i--; } else { i = (i + 1) % L; guard++; }
    if (guard >= idx.length * 2) { let k = 0, m = -1; for (let j = 0; j < idx.length; j++) { const Q = Math.abs(o(pts[idx[(j + idx.length - 1) % idx.length]], pts[idx[j]], pts[idx[(j + 1) % idx.length]])); if (m < 0 || Q < m) { m = Q; k = j; } } if (m > 1e-9) { const L2 = idx.length; if (o(pts[idx[(k + L2 - 1) % L2]], pts[idx[k]], pts[idx[(k + 1) % L2]]) > 0) out.push(idx[(k + L2 - 1) % L2], idx[k], idx[(k + 1) % L2]); } idx.splice(k, 1); guard = 0; i = 0; }
  }
  if (idx.length === 3) out.push(...idx); return [pts, out, n];
}
// 平面图形拉厚：图形在 xy 平面，沿 z 从 -厚/2 到 +厚/2。bevel 倒角宽，seg 倒角分几段。crease 度以内的折角磨平
export function extrude(outer, depth, { holes = [], bevel = 0, seg = 2, crease = 38 } = {}) {
  const g = new Geo(), z = depth / 2; outer = ccw(outer); holes = holes.map((h) => ccw(h).reverse()); const cosC = Math.cos(crease * Math.PI / 180);
  const rows = bevel ? Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI / 2; return { d: bevel * (1 - Math.sin(a)), z: z - bevel + bevel * Math.cos(a), nz: Math.cos(a), nr: Math.sin(a) }; }) : [{ d: 0, z, nz: 0, nr: 1 }];   // 从顶面往外
  const all = [...rows, ...rows.map((r) => ({ d: r.d, z: -r.z, nz: -r.nz, nr: r.nr })).reverse()];
  const cap = [bevel ? inset(outer, bevel) : outer, ...holes.map((h) => (bevel ? inset(h, bevel) : h))], [P, T] = cutup(cap[0], cap.slice(1));
  for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [P[T[i]], P[T[i + 1]], P[T[i + 2]]]; g.tri([a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], [0, 0, 1], [0, 0, 1], [0, 0, 1], a, b, c); g.tri([a[0], a[1], -z], [c[0], c[1], -z], [b[0], b[1], -z], [0, 0, -1], [0, 0, -1], [0, 0, -1], a, c, b); }
  for (const ring of [outer, ...holes]) {
    const N = ring.length, en = ring.map((a, i) => { const b = ring[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), lay = all.map((r) => (r.d ? inset(ring, r.d) : ring)); let run = 0;
    const vn = (i, e) => { const a = en[(i + N - 1) % N], b = en[i]; if (a[0] * b[0] + a[1] * b[1] < cosC) return en[e]; const m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m) || 1; return [m[0] / l, m[1] / l]; };
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, n0 = vn(i, i), n1 = vn(j, i), l = Math.hypot(ring[j][0] - ring[i][0], ring[j][1] - ring[i][1]);
      for (let k = 0; k + 1 < all.length; k++) { const A = all[k], B = all[k + 1], v = (R, q, p) => [q[0], q[1], R.z], nn = (R, n) => [n[0] * R.nr, n[1] * R.nr, R.nz]; g.quad(v(A, lay[k][i]), v(B, lay[k + 1][i]), v(B, lay[k + 1][j]), v(A, lay[k][j]), nn(A, n0), nn(B, n0), nn(B, n1), nn(A, n1), [run, A.z], [run, B.z], [run + l, B.z], [run + l, A.z]); }
      run += l; }
  }
  return g;
}
// 车出来的东西：截面 [[半径, 高度]…] 从下往上绕 y 轴转一圈，外侧在右手边。closed 表示截面首尾相接
export function lathe(prof, n = 96, { closed = false, crease = 35, a0 = 0, a1 = Math.PI * 2 } = {}) {
  const g = new Geo(), K = prof.length, S = closed ? K : K - 1, cosC = Math.cos(crease * Math.PI / 180), en = Array.from({ length: S }, (_, i) => { const a = prof[i], b = prof[(i + 1) % K], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const vn = (i, e) => { const a = closed ? en[(i + S - 1) % S] : en[Math.max(0, i - 1)], b = closed ? en[i % S] : en[Math.min(S - 1, i)]; if (a[0] * b[0] + a[1] * b[1] < cosC) return en[e]; const m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m) || 1; return [m[0] / l, m[1] / l]; };
  let run = 0; for (let i = 0; i < S; i++) { const a = prof[i], b = prof[(i + 1) % K], na = vn(i, i), nb = vn((i + 1) % K, i), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let j = 0; j < n; j++) { const t0 = a0 + (a1 - a0) * j / n, t1 = a0 + (a1 - a0) * (j + 1) / n, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1), P = (p, c, s) => [p[0] * c, p[1], -p[0] * s], Q = (m, c, s) => [m[0] * c, m[1], -m[0] * s];
      const A = P(a, c0, s0), B = P(a, c1, s1), C = P(b, c1, s1), D = P(b, c0, s0), u0 = j / n, u1 = (j + 1) / n; if (a[0] > 1e-9) g.tri(A, B, C, Q(na, c0, s0), Q(na, c1, s1), Q(nb, c1, s1), [u0, run], [u1, run], [u1, run + l]); if (b[0] > 1e-9) g.tri(A, C, D, Q(na, c0, s0), Q(nb, c1, s1), Q(nb, c0, s0), [u0, run], [u1, run + l], [u0, run + l]); }
    run += l; }
  return g;
}
export const cyl = (r, h, b = 0, n = 64) => lathe(b ? [[0, -h / 2], [r - b, -h / 2], ...[1, 2, 3].map((k) => [r - b + b * Math.sin(k / 3 * Math.PI / 2), -h / 2 + b * (1 - Math.cos(k / 3 * Math.PI / 2))]), ...[0, 1, 2, 3].map((k) => [r - b + b * Math.cos(k / 3 * Math.PI / 2), h / 2 - b + b * Math.sin(k / 3 * Math.PI / 2)]), [0, h / 2]] : [[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], n);   // 立着的圆柱，轴是 y
export function sphere(r = 1, n = 48) { return lathe(Array.from({ length: (n >> 1) + 1 }, (_, i) => { const a = -Math.PI / 2 + i / (n >> 1) * Math.PI; return [Math.max(0, r * Math.cos(a)), r * Math.sin(a)]; }), n, { crease: 180 }); }
// 沿一串三维点扫一根管。r 可以是数，也可以是 (0..1)=>半径；sec 给截面形状 [[x, y]…]（单位 1），默认圆
export function tube(pts, r, { sides = 10, closed = false, sec, up, crease = 40 } = {}) {
  const g = new Geo(), N = pts.length, R = typeof r === 'function' ? r : () => r, S = sec || circle(1, sides), K = S.length, T = pts.map((p, i) => V.norm(V.sub(pts[closed ? (i + 1) % N : Math.min(N - 1, i + 1)], pts[closed ? (i + N - 1) % N : Math.max(0, i - 1)]))), fr = [];
  let n = up ? V.norm(V.sub(up, V.mul(T[0], V.dot(up, T[0])))) : V.norm(V.cross(T[0], Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  for (let i = 0; i < N; i++) { const base = up || n; n = V.norm(V.sub(base, V.mul(T[i], V.dot(base, T[i])))); fr.push([n, V.cross(T[i], n)]); }
  if (closed && !up) { const a = fr[0][0], b = fr[N - 1], c = V.norm(V.sub(b[0], V.mul(T[0], V.dot(b[0], T[0])))), w = Math.atan2(V.dot(V.cross(c, a), T[0]), V.dot(c, a)); fr.forEach((f, i) => { const q = w * i / N, x = Math.cos(q), y = Math.sin(q), [p, s] = f; f[0] = V.add(V.mul(p, x), V.mul(s, y)); f[1] = V.sub(V.mul(s, x), V.mul(p, y)); }); }
  const en = S.map((a, i) => { const b = S[(i + 1) % K], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), cosC = Math.cos(crease * Math.PI / 180), vn = (i, e) => { const a = en[(i + K - 1) % K], b = en[i]; if (a[0] * b[0] + a[1] * b[1] < cosC) return en[e]; const m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m); return [m[0] / l, m[1] / l]; };
  const L = [0]; for (let i = 1; i <= N; i++) L.push(L[i - 1] + V.len(V.sub(pts[i % N], pts[i - 1])));
  const at = (i, k) => { const q = R(i / (closed ? N : N - 1)), [a, b] = fr[i % N], s = S[k % K]; return V.add(pts[i % N], V.add(V.mul(a, s[0] * q), V.mul(b, s[1] * q))); }, nn = (i, m) => V.add(V.mul(fr[i % N][0], m[0]), V.mul(fr[i % N][1], m[1]));
  for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < K; k++) { const a = vn(k, k), b = vn((k + 1) % K, k); g.quad(at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), nn(i, a), nn(i, b), nn(i + 1, b), nn(i + 1, a), [L[i], k / K], [L[i], (k + 1) / K], [L[i + 1], (k + 1) / K], [L[i + 1], k / K]); }
  if (!closed) for (const [i, s] of [[0, -1], [N - 1, 1]]) if (R(i / (N - 1)) > 1e-6) { const m = V.mul(T[i], s), [, C] = cutup(S); for (let q = 0; q < C.length; q += 3) { const [a, b, c] = [at(i, C[q]), at(i, C[q + 1]), at(i, C[q + 2])]; s > 0 ? g.tri(a, b, c, m, m, m) : g.tri(a, c, b, m, m, m); } }
  return g;
}
// 任意曲面：f(u, v) → 点，u v 从 0 到 1。法线自己求；flip 翻面
export function sheet(f, nu, nv, { flip = false, normal } = {}) {
  const g = new Geo(), P = [], Q = [], e = 1e-4; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = f(u, v); P.push(p); if (normal) Q.push(normal(u, v)); else { const a = V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), b = V.sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))); Q.push(V.mul(V.norm(V.cross(a, b)), flip ? -1 : 1)); } }
  const k = (i, j) => i * (nv + 1) + j; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = flip ? [k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j)] : [k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)], t = flip ? [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]] : [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; g.quad(...q.map((x) => P[x]), ...q.map((x) => Q[x]), ...t.map(([a, b]) => [a / nu, b / nv])); }
  return g;
}
// 距离函数变网格：f([x,y,z]) 里面为负。圆润、有机、互相融合的形状用它。step 是格子大小
export function solid(f, lo, hi, step) {
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / step) + 1), [X, Y, Z] = n, F = new Float32Array(X * Y * Z), id = (x, y, z) => x + X * (y + Y * z), at = (x, y, z) => [lo[0] + x * step, lo[1] + y * step, lo[2] + z * step];
  for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) F[id(x, y, z)] = f(at(x, y, z));
  const W = new Map(), g = new Geo(), e = step * 0.2, grad = (p) => V.norm([0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return f(a) - f(b); }));
  const vert = (x, y, z) => { const k = id(x, y, z); let v = W.get(k); if (v) return v; let s = [0, 0, 0], c = 0; for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) { if (a >> b & 1) continue; const q = [x + (a & 1), y + (a >> 1 & 1), z + (a >> 2 & 1)], r = [...q]; r[b]++; const u = F[id(...q)], w = F[id(...r)]; if ((u < 0) !== (w < 0)) { const t = u / (u - w), p = at(...q); p[b] += t * step; s = V.add(s, p); c++; } }
    let p = V.mul(s, 1 / c); for (let i = 0; i < 2; i++) { const m = grad(p); p = V.sub(p, V.mul(m, Math.max(-step / 2, Math.min(step / 2, f(p))))); } W.set(k, (v = [p, grad(p)])); return v; };
  for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) { const a = F[id(x, y, z)] < 0; for (let b = 0; b < 3; b++) { const q = [x, y, z]; q[b]++; if (a === F[id(...q)] < 0) continue; const u = (b + 1) % 3, w = (b + 2) % 3, c = [[0, 0], [-1, 0], [-1, -1], [0, -1]].map(([i, j]) => { const r = [x, y, z]; r[u] += i; r[w] += j; return vert(...r); }); const [A, B, C, D] = a ? c : [c[0], c[3], c[2], c[1]]; g.quad(A[0], B[0], C[0], D[0], A[1], B[1], C[1], D[1]); } }
  return g;
}
