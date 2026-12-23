// 《金缮》：一只青瓷碗落下、碎开、倒流拼回，金水沿裂缝长满。10 秒，一镜到底。
// 没有模型、图片、视频素材：碗、裂纹、碎片、金线全部由下面的代码算出来，交给 kit/pt.js 逐条追光线。
// 长度单位：碗口半径 = 1（约 8 厘米）。x 向右，y 向上，z 朝镜头。
import { tracer, look, panel } from '/kit/pt.js';
import { M, V, Geo, sphere, box } from '/kit/geo.js';
const spp = +(new URLSearchParams(location.search).get('spp') || 256), PI2 = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// 三维平滑噪声，-1～1，约每 1 单位起伏一次
const hs = (x, y, z) => { let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = Math.imul(h ^ (h >>> 16), 0x21f0aaad); h = Math.imul(h ^ (h >>> 15), 0xd35a2d97); return ((h ^ (h >>> 15)) >>> 0) / 2147483648 - 1; };
const nz = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), q = (f) => f * f * f * (f * (f * 6 - 15) + 10), u = q(x - i), v = q(y - j), w = q(z - k), l = (a, b) => mix(hs(i, j + a, k + b), hs(i + 1, j + a, k + b), u); return mix(mix(l(0, 0), l(1, 0), v), mix(l(0, 1), l(1, 1), v), w); };

// ───────────── 时间表 ─────────────
const HIT = 1.0, POP = 1.2, STOP = 3.45, BACK = 3.56, GOLD = 5.02, FULL = 7.9;

// ───────────── 碗：旋成体。th 是角度，a 是从碗心沿壁走的弧长，w 从外壁 0 到内壁 1 ─────────────
const HT = 0.87, AM = 1.34, PW = 0.82, CX = 1 / Math.sin(AM) ** PW, YI = 0.135, CY = (HT - YI) / (1 - Math.cos(AM) ** PW), A1 = 0.225, A2 = 0.322, AG = AM - 0.12;
const wallT = (a) => mix(0.08, 0.043, ss(0.2, 1.2, a)), mid = (a) => [CX * Math.sin(a) ** PW + 0.05 * ss(0.84, 1, a / AM) ** 2, YI + CY * (1 - Math.cos(a) ** PW)];   // 内壁曲线：比椭圆更鼓一点的腹，口沿微撇
const shell = (a, k) => { const p = mid(a), T = wallT(a) * k; if (a < 1e-3) return [p[0], p[1] - T]; const u = mid(a - 5e-4), v = mid(a + 5e-4), x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y); return [p[0] + y / l * T, p[1] - x / l * T]; };
const F0 = shell(A1, 1), F3 = shell(A2, 1);
function vol(th, a, w) {
  a = clamp(a, 0, AM); const q = Math.max(0, (a - AM + 0.024) / 0.024), k = Math.sqrt(Math.max(0, 1 - q * q)) / 2;      // 口沿：两壁沿半圆收到一条线
  let [ro, yo] = shell(a, 0.5 + k); const [ri, yi] = shell(a, 0.5 - k), ring = 0.00022 * Math.sin(a * 58 + 2 * nz(a * 3, th, 4)) * ss(0.4, 0.5, a);   // 拉坯留下的极浅的圈
  if (a > A1 && a < A2) { const f = (a - A1) / (A2 - A1), p = ss(0, 0.4, f) * (1 - ss(0.6, 1, f)); ro = mix(F0[0], F3[0], ss(0.28, 0.72, f)) - 0.012 * p; yo = mix(yo, 0, p); }   // 圈足
  ro += ring - 0.0048 * Math.exp(-(((a - AG) / 0.0058) ** 2));                                                             // 口沿下一道弦纹
  const c = Math.cos(th), s = Math.sin(th), hand = 1 + 0.006 * nz(c * 1.1 + 3, a * 1.4, s * 1.1 + 7), r = mix(ro, ri - ring, w) * hand;   // 手工的不圆
  return [r * c, mix(yo, yi, w) + 0.005 * nz(c + 9, a, s + 2) * ss(0.4, 1.2, a), r * s];
}
// 内壁的裂纹和外壁错开一点，断面就不会是笔直切下去的
const slip = (th, a, w) => { if (!w) return [th, a]; const x = a * Math.cos(th), z = a * Math.sin(th), k = w * ss(0.02, 0.3, a) * (1 - ss(AM - 0.18, AM - 0.02, a)); return [th + 0.045 * k * nz(x * 3.3 + 20, 5, z * 3.3) / Math.max(a, 0.3), a + 0.04 * k * nz(x * 3.3, 9, z * 3.3 + 30)]; };
const skin = (th, a, w) => { const [t, b] = slip(th, a, w); return vol(t, b, w); };
const normalAt = (f, th, a, w) => { if (a < 1e-3) return [0, w ? 1 : -1, 0]; const e = 6e-4, da = V.sub(f(th, Math.min(AM, a + e), w), f(th, a - e, w)), dt = V.sub(f(th + e, a, w), f(th - e, a, w)), n = V.norm(V.cross(da, dt)); return w ? V.mul(n, -1) : n; };

// ───────────── 裂纹：把碗壁摊平成圆盘，从撞点放射、分叉，再横着断开。返回每一点属于第几片 ─────────────
const TH0 = 2.27, A0 = 0.385, Q0 = [A0 * Math.cos(TH0), A0 * Math.sin(TH0)];
const plan = (() => {
  const R = rng(2), dirs = [-2.45, -1.5, -0.78, -0.16, 0.46, 1.3, 2.3]; let id = 1;
  const grow = (L, Rr, r0, depth) => {
    const wide = (Rr(1) - L(1));
    if (depth < 2 && wide > (depth ? 0.62 : 0.6)) { const rf = r0 + mix(0.12, 0.3, R()), f = mix(0.38, 0.62, R()), left = R() < 0.5, c = mix(0.16, 0.3, R()), m = (r) => { const k = r < rf ? 0 : f * (1 - Math.exp(-(r - rf) / c)); return left ? mix(L(r), Rr(r), k) : mix(Rr(r), L(r), k); }; return { m, a: grow(L, m, rf + 0.15, depth + 1), b: grow(m, Rr, rf + 0.15, depth + 1) }; }
    const cuts = []; let r = r0 + mix(0.1, 0.5, R()); while (r < 1.75) { cuts.push([r, mix(-0.5, 0.5, R())]); r += mix(0.45, 0.95, R()) * (0.75 + r * 0.5); } const leaf = { id, cuts, mid: (r) => (L(r) + Rr(r)) / 2 }; id += cuts.length + 1; return leaf;
  };
  return dirs.map((d, i) => { const e = i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + PI2; return { d, tree: grow(() => d, () => e, 0.03, 0) }; });
})();
function piece(th, a) {
  let x = a * Math.cos(th), y = a * Math.sin(th); const calm = 1 - 0.8 * ss(A1 - 0.03, A1, a) * (1 - ss(A2, A2 + 0.03, a)), n = (s, k, o) => calm * k * nz(x * s + o, y * s, o * 1.7);
  const dx = n(2.1, 0.075, 1) + n(6.5, 0.02, 5) + n(21, 0.0065, 8) + n(60, 0.002, 3), dy = n(2.1, 0.075, 12) + n(6.5, 0.02, 15) + n(21, 0.0065, 18) + n(60, 0.002, 13);
  x += dx - Q0[0]; y += dy - Q0[1]; const r = Math.hypot(x, y); let p = Math.atan2(y, x) - TH0; if (r < 0.045 * (1 + 0.4 * Math.sin(3 * p + 1) + 0.25 * Math.sin(5 * p))) return 0;
  p = ((p - plan[0].d) % PI2 + PI2) % PI2 + plan[0].d; let i = plan.length - 1; while (i > 0 && p < plan[i].d) i--;
  let t = plan[i].tree; while (t.m) t = p < t.m(r) ? t.a : t.b; let c = 0; for (const [rc, k] of t.cuts) if (r + k * (p - t.mid(r)) * r > rc) c++; return t.id + c;
}

// ───────────── 切碎片：在细网格上找出归属变化的地方，沿那条线剪开；两边用同一串点，合起来严丝合缝 ─────────────
const NT = 660, rows = (() => { const o = [0]; const to = (b, d) => { const a = o.at(-1), n = Math.max(1, Math.round((b - a) / d)); for (let i = 1; i <= n; i++) o.push(a + (b - a) * i / n); }; to(A1, 0.0125); to(A2, 0.0036); to(AG - 0.02, 0.0095); to(AG + 0.02, 0.0025); to(AM - 0.024, 0.0095); for (let i = 1; i <= 9; i++) o.push(AM - 0.024 * Math.cos(i / 9 * Math.PI / 2)); return o; })();
function shatter() {
  const NR = rows.length, TH = [], AA = [], lab = []; for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) { TH.push(j / NT * PI2); AA.push(rows[i]); lab.push(piece(j / NT * PI2, rows[i])); }
  const cut = new Map(), tris = new Map(), segs = [], put = (l, ...p) => { let a = tris.get(l); if (!a) tris.set(l, (a = [])); a.push(...p); };
  const cross = (p, q) => { if (p > q) [p, q] = [q, p]; const key = p * 1e6 + q; let v = cut.get(key); if (v !== undefined) return v;                // 二分找交界点，存起来给两边共用
    const t0 = AA[p] ? TH[p] : TH[q]; let d = (AA[q] ? TH[q] : t0) - t0; d -= Math.round(d / PI2) * PI2; let lo = 0, hi = 1; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; piece(t0 + d * m, mix(AA[p], AA[q], m)) === lab[p] ? (lo = m) : (hi = m); } const m = clamp((lo + hi) / 2, 0.04, 0.96);
    v = TH.length; TH.push(t0 + d * m); AA.push(mix(AA[p], AA[q], m)); lab.push(-1); cut.set(key, v); return v; };
  const tri = (a, b, c) => { const x = lab[a], y = lab[b], z = lab[c]; if (x === y && y === z) return put(x, a, b, c);
    if (x === y || y === z || z === x) { while (lab[a] !== lab[b]) [a, b, c] = [b, c, a]; const e = cross(b, c), f = cross(c, a); put(lab[a], a, b, e, a, e, f); put(lab[c], f, e, c); return segs.push([e, f, lab[a], lab[c]]); }
    const e = cross(a, b), f = cross(b, c), g = cross(c, a), o = TH.length; let t = 0; for (const k of [e, f, g]) { let d = TH[k] - TH[e]; d -= Math.round(d / PI2) * PI2; t += d; } TH.push(TH[e] + t / 3); AA.push((AA[e] + AA[f] + AA[g]) / 3); lab.push(-1);
    put(x, a, e, o, a, o, g); put(y, b, f, o, b, o, e); put(z, c, g, o, c, o, f); segs.push([e, o, x, y], [f, o, y, z], [g, o, z, x]); };
  for (let i = 0; i + 1 < NR; i++) for (let j = 0; j < NT; j++) { const k = (j + 1) % NT, a = i * NT + j, b = i * NT + NT + j, c = i * NT + NT + k, d = i * NT + k; if (!i) tri(a, b, c); else if ((i + j) & 1) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
  const n = TH.length, po = [], pi = [], no = [], ni = []; for (let i = 0; i < n; i++) { po.push(skin(TH[i], AA[i], 0)); pi.push(skin(TH[i], AA[i], 1)); no.push(normalAt(skin, TH[i], AA[i], 0)); ni.push(normalAt(skin, TH[i], AA[i], 1)); }
  // 沿裂缝网从撞点走到每一点有多远（最短路）。裂纹跑开、金水爬行都用它当时间
  const near = new Map(), link = (a, b, l) => { near.has(a) || near.set(a, []); near.get(a).push([b, l]); }; for (const [a, b] of segs) { const l = V.len(V.sub(po[a], po[b])) + 1e-6; link(a, b, l); link(b, a, l); }
  const src = [...near.keys()].reduce((m, k) => (V.len(V.sub(po[k], vol(TH0, A0, 0))) < V.len(V.sub(po[m], vol(TH0, A0, 0))) ? k : m)), U = new Float64Array(n).fill(1e9), par = new Int32Array(n).fill(-1), far = new Float64Array(n), seq = []; U[src] = 0;
  let open = [src]; const done = new Uint8Array(n); while (open.length) { let b = 0; for (let i = 1; i < open.length; i++) if (U[open[i]] < U[open[b]]) b = i; const k = open[b]; open[b] = open.at(-1); open.pop(); if (done[k]) continue; done[k] = 1; seq.push(k); for (const [m, l] of near.get(k)) if (U[k] + l < U[m]) { U[m] = U[k] + l; par[m] = k; open.push(m); } }
  for (const k of seq.reverse()) { far[k] = Math.max(far[k], U[k]); if (par[k] >= 0) far[par[k]] = Math.max(far[par[k]], far[k]); }                  // 这一支最远能走到哪，金水走到头时好收口
  const line = segs.filter(([a]) => U[a] < 1e8).map(([a, b]) => { if (U[a] > U[b]) [a, b] = [b, a]; return { a, b, ua: U[a], ub: U[b], end: par[b] === a ? far[b] : U[b] }; }), max = Math.max(...line.map((s) => s.ub));
  // 釉面每一点离最近的裂纹多远、那里的裂纹离撞点多远
  const D = [po, pi].map((P) => { const d = new Float32Array(n).fill(0.2), u = new Float32Array(n).fill(50); for (const s of line) { const m = V.mix(P[s.a], P[s.b], 0.5), um = (s.ua + s.ub) / 2, a = AA[s.a], i0 = rows.findIndex((x) => x > a - 0.24), hw = Math.min(NT / 2, Math.ceil(0.24 / Math.max(a - 0.2, 0.03) / PI2 * NT)), j0 = Math.round(TH[s.a] / PI2 * NT); for (let i = i0; i < NR && rows[i] < a + 0.24; i += 1) for (let j = -hw; j < hw; j++) { const k = i * NT + ((j0 + j) % NT + NT) % NT, q = P[k], x = q[0] - m[0], y = q[1] - m[1], z = q[2] - m[2], l = Math.sqrt(x * x + y * y + z * z); if (l < d[k]) { d[k] = l; u[k] = um; } } } for (let i = NR * NT; i < n; i++) { d[i] = 0; u[i] = U[i]; } return [d, u]; });
  // 每片的网格：外壁、内壁、断面（断面分六层，带一点起伏，法线是硬的）
  const L = 6, inner = (i, k) => { if (!k) return po[i]; if (k === L) return pi[i]; const w = k / L, p = skin(TH[i], AA[i], w), g = Math.sin(Math.PI * w) * 0.011 * (1 - ss(AM - 0.06, AM - 0.005, AA[i])); return [p[0] + g * nz(p[0] * 19, p[1] * 19, p[2] * 19), p[1] + g * nz(p[0] * 19 + 9, p[1] * 19, p[2] * 19), p[2] + g * nz(p[0] * 19, p[1] * 19 + 9, p[2] * 19)]; }, layer = new Map(), lay = (i) => { let v = layer.get(i); if (!v) layer.set(i, (v = Array.from({ length: L + 1 }, (_, k) => inner(i, k)))); return v; };
  const out = new Map(); for (const [l, t] of tris) { const g = new Geo(), c = [0, 0, 0]; for (let i = 0; i < t.length; i += 3) { const [a, b, e] = [t[i], t[i + 1], t[i + 2]], uv = (s, k) => [D[s][0][k], D[s][1][k]]; g.tri(po[a], po[b], po[e], no[a], no[b], no[e], uv(0, a), uv(0, b), uv(0, e)); g.tri(pi[a], pi[e], pi[b], ni[a], ni[e], ni[b], uv(1, a), uv(1, e), uv(1, b)); }
    const pts = [...new Set(t)]; for (const i of pts) for (let k = 0; k < 3; k++) c[k] += (po[i][k] + pi[i][k]) / 2 / pts.length; const size = Math.max(...pts.map((i) => V.len(V.sub(po[i], c)))); out.set(l, { id: l, skin: g, wall: new Geo(), c, size, n: pts.length, hull: pts.filter((_, i) => i % Math.max(1, Math.floor(pts.length / 60)) === 0).flatMap((i) => [po[i], pi[i]]) }); }
  for (const [p, q, x, y] of segs) for (const [a, b, l] of [[p, q, x], [q, p, y]]) { const g = out.get(l).wall, A = lay(a), B = lay(b); for (let k = 0; k < L; k++) { const ua = [U[a], k / L], ub = [U[b], k / L], va = [U[a], (k + 1) / L], vb = [U[b], (k + 1) / L]; g.tri(A[k], A[k + 1], B[k + 1], null, null, null, ua, va, vb); g.tri(A[k], B[k + 1], B[k], null, null, null, ua, vb, ub); } }
  return { shards: [...out.values()].sort((a, b) => b.n - a.n), line, max, po, pi, no, ni, TH, AA, U, par, far };
}

// ───────────── 金线：把裂缝当成一串小热源，叠出一个平滑的场，按场的高低把釉面鼓起来。岔口自然汇成一洼 ─────────────
const GW = 0.0125, GH = 0.0060, SG = 0.0078;
function goldwork(S) {
  const g = new Geo(), fr = []; for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < 3; k++) fr.push(mix(rows[i], rows[i + 1], k / 3)); fr.push(AM); const NR = fr.length, N = NT * 3;
  const beads = S.line.flatMap((s) => [[S.po, 0], [S.pi, 1]].map(([P]) => ({ m: V.mix(P[s.a], P[s.b], 0.5), l: V.len(V.sub(P[s.a], P[s.b])), u: (s.ua + s.ub) / 2, a: S.AA[s.a], th: S.TH[s.a] })));
  for (let x = -0.08; x < 0.08; x += 0.007) for (let y = -0.08; y < 0.08; y += 0.007) { const th = Math.atan2(Q0[1] + y, Q0[0] + x), a = Math.hypot(Q0[0] + x, Q0[1] + y); if (piece(th, a) === 0) for (const w of [0, 1]) beads.push({ m: skin(th, a, w), l: 0.0025, u: 0.03, a, th: (th + PI2) % PI2 }); }   // 撞点那一小块碎成了粉，整块用金子补平
  for (const w of [0, 1]) {
    const F = new Float32Array(NR * N), W = new Float32Array(NR * N), pos = new Map(), at = (i, j) => { const k = i * N + j; let p = pos.get(k); if (!p) pos.set(k, (p = vol(j / N * PI2, fr[i], w))); return p; }, reach = SG * 3.6;
    for (const b of beads) { const i0 = fr.findIndex((x) => x > b.a - 0.085), hw = Math.min(N / 2, Math.ceil(0.085 / Math.max(b.a - 0.06, 0.02) / PI2 * N)), j0 = Math.round(b.th / PI2 * N); for (let i = i0; i < NR && fr[i] < b.a + 0.085; i++) for (let j = -hw; j < hw; j++) { const J = ((j0 + j) % N + N) % N, p = at(i, J), x = p[0] - b.m[0], y = p[1] - b.m[1], z = p[2] - b.m[2], d = x * x + y * y + z * z; if (d < reach * reach) { const e = (b.a > AM - 0.03 ? 0.6 : 1) * b.l * Math.exp(-d / (2 * SG * SG)); F[i * N + J] += e; W[i * N + J] += e * b.u; } } }
    const vs = new Map(), vert = (i, j) => { const k = i * N + j; let v = vs.get(k); if (v) return v; const p = at(i, j), n = normalAt(vol, j / N * PI2, fr[i], w), d2 = -2 * SG * SG * Math.log(Math.max(F[k], 1e-9) / (SG * 2.5066)), wd = GW * (1 + 0.24 * nz(p[0] * 8, p[1] * 8, p[2] * 8) + 0.12 * nz(p[0] * 27, p[1] * 27 + 5, p[2] * 27)), x = d2 / (wd * wd), h = Math.max(-0.006, GH * (1 + 0.25 * nz(p[0] * 15 + 7, p[1] * 15, p[2] * 15)) * Math.min(1.12, 1 - x)) + 0.004 * Math.exp(-(((fr[i] - A2) / 0.02) ** 2)) * clamp(1 - x); vs.set(k, (v = { p: V.add(p, V.mul(n, h)), n: [0, 0, 0], uv: [F[k] > 1e-9 ? W[k] / F[k] : 50, clamp(x, 0, 4)] })); return v; }, faces = [];
    for (let i = 0; i + 1 < NR; i++) for (let j = 0; j < N; j++) { const k = (j + 1) % N, lim = 1.4e-3; if (Math.max(F[i * N + j], F[i * N + k], F[i * N + N + j], F[i * N + N + k]) < lim) continue; const q = [vert(i, j), vert(i + 1, j), vert(i + 1, k), vert(i, k)]; if (w) q.reverse(); for (const [a, b, c] of i ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]) { const f = [q[a], q[b], q[c]], m = V.cross(V.sub(f[1].p, f[0].p), V.sub(f[2].p, f[0].p)); f.forEach((v) => { v.n = V.add(v.n, m); }); faces.push(f); } }
    for (const v of vs.values()) v.n = V.norm(v.n); for (const [a, b, c] of faces) g.tri(a.p, b.p, c.p, a.n, b.n, c.n, a.uv, b.uv, c.uv);
  }
  return g;
}
// 每一小段裂缝的平滑位置和走向，给金水的头用
function headline(S) {
  const step = (k, up) => { let p = k; for (let i = 0; i < 5; i++) { const q = up ? S.par[p] : -1; if (q < 0) break; p = q; } return p; };
  return S.line.map((s) => { const b = step(s.a, true); return { ...s, tip: [[S.po, S.no], [S.pi, S.ni]].map(([P, N]) => ({ p0: P[s.a], p1: P[s.b], n: N[s.a], d: V.norm(V.sub(P[s.b], P[b === s.b ? s.a : b])) })) }; });
}

// ───────────── 碎渣：不规则的小片，正面带釉，侧面是胎 ─────────────
function crumb(R) { const n = 5 + Math.floor(R() * 3), g = new Geo(), rim = Array.from({ length: n }, (_, i) => { const a = (i + R() * 0.7) / n * PI2, r = mix(0.55, 1, R()); return [r * Math.cos(a), r * Math.sin(a) * 0.75]; }), h = mix(0.18, 0.4, R()), up = rim.map((p) => [p[0], h * mix(0.8, 1.1, R()), p[1]]), dn = rim.map((p) => [p[0] * mix(0.55, 1.05, R()), -h * mix(0.3, 1.1, R()), p[1] * mix(0.55, 1.05, R())]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.tri([0, h, 0], up[j], up[i]); g.tri([0, -h, 0], dn[i], dn[j]); g.tri(up[i], up[j], dn[j]); g.tri(up[i], dn[j], dn[i]); } return g; }

// ───────────── 材料 ─────────────
const SURFACE = /* wgsl */`
fn cell3(p: vec3f) -> vec3f { let i = vec3u(vec3i(p) + 32768); let k = hash((i.x * 73856093u) ^ (i.y * 19349663u) ^ (i.z * 83492791u)); return vec3f(f32(k & 1023u), f32((k >> 10u) & 1023u), f32((k >> 20u) & 1023u)) / 1023.0; }
fn craze(p: vec3f) -> f32 { let i = floor(p); let f = p - i; var a = 9.0; var b = 9.0; for (var k = 0; k < 27; k++) { let c = vec3f(f32(k % 3), f32((k / 3) % 3), f32(k / 9)) - 1.0; let r = c + cell3(i + c) - f; let d = dot(r, r); if (d < a) { b = a; a = d; } else { b = min(b, d); } } return sqrt(b) - sqrt(a); }   // 离最近的开片线多远
fn hot(u: f32) -> vec3f { let a = P(0u).z - u; if (a < 0.0) { return vec3f(0); } let k = exp(-a / 0.10); return vec3f(1.0, 0.20 + 0.36 * k, 0.012 + 0.15 * k * k) * k * sqrt(k); }   // 金水冷下来：白金、橙、暗红、没有
const BODY = vec3f(0.77, 0.75, 0.71);
fn glazeCol(t: f32) -> vec3f { return mix(mix(vec3f(0.66, 0.655, 0.58), vec3f(0.335, 0.49, 0.435), smoothstep(0.0, 0.5, t)), vec3f(0.155, 0.32, 0.29), smoothstep(0.5, 1.0, t)); }   // 釉从薄到厚
fn surface(h: Sf) -> Mat { var m = mat(h); let p = h.op;
  switch h.mat {
    case 0u: {                                                             // 青釉
      let r = length(p.xz); let outer = dot(h.on.xz, p.xz) / max(r, 1e-3) - h.on.y * (1.0 - smoothstep(0.3, 0.5, r)) > 0.0; let n = nz(p * 0.55);
      var t = 0.52 + 0.34 * (n.x - 0.5) + 0.10 * (nz(p * 2.3).b - 0.5) + 0.07 * (nz(p * 9.0).a - 0.5); t -= 0.5 * smoothstep(0.045, 0.0, 0.87 - 0.005 - p.y) + 0.10 * smoothstep(0.4, 0.82, p.y);
      if (outer) { t += 0.40 * smoothstep(0.17, 0.09, p.y) * smoothstep(0.02, 0.06, p.y) * step(0.33, r) - 0.45 * smoothstep(0.03, 0.006, p.y); t += 0.38 * exp(-pow((p.y - P(1u).x) / 0.0075, 2.0)) - 0.22 * exp(-pow((p.y - P(1u).x - 0.017) / 0.007, 2.0)); } else { t += 0.36 * smoothstep(0.55, 0.12, r); }
      m.base = glazeCol(t); m.rough = 0.55; m.coat = 1.0; m.coatR = 0.05;
      if (h.depth < 2) { let c = craze(p * 5.5 + nz(p * 0.6).xyz * 0.8); let c2 = craze(p * 13.0 + nz(p * 1.1).xyz * 0.8); m.base *= 1.0 - vec3f(0.14, 0.17, 0.20) * smoothstep(0.012, 0.003, c) - 0.10 * smoothstep(0.020, 0.004, c2); }
      if (outer && p.y < 0.006 && h.on.y < -0.6) { m.base = BODY * vec3f(0.93, 0.86, 0.78); m.coat = 0.0; m.rough = 0.8; }                 // 足底露胎
      let d = h.uv.x; if (h.uv.y < P(0u).x) { let w = 0.0036 + 0.0038 * smoothstep(0.35, 0.75, nz(p * 5.0).g); if (P(0u).y > 0.5 && d < w) { m.base = BODY * 0.97; m.coat = 0.0; m.rough = 0.8; } m.base *= mix(0.10, 1.0, smoothstep(0.0012, 0.0026, d)); }   // 裂纹，和崩掉一线釉的碎边
      var g = hot(h.uv.y) * 0.9 * exp(-d / 0.014); for (var i = 2u; i < 16u; i++) { let q = P(i); let e = q.xyz - h.p; g += vec3f(1.0, 0.36, 0.075) * q.w * 0.0075 / (dot(e, e) + 0.0009) * exp(-length(e) / 0.16); } m.emit = m.base * g;                                                  // 热金的光渗进旁边的釉
    }
    case 1u: {                                                             // 断面：两层釉夹着灰白的胎
      let v = h.uv.y; let g = nz(p * 7.0); let e = 0.085 + 0.05 * nz(p * 3.0).x; let fine = nz(p * 23.0);
      m.base = BODY * (0.90 + 0.12 * (g.x - 0.5) + 0.12 * (fine.a - 0.5)); m.base *= 1.0 - 0.25 * smoothstep(0.72, 0.80, fine.g); m.rough = 0.9; m.spec = 0.5;
      let s = 0.004; m.n = bump(h, (vec3f(nz((p + vec3f(s, 0, 0)) * 11.0).x, nz((p + vec3f(0, s, 0)) * 11.0).x, nz((p + vec3f(0, 0, s)) * 11.0).x) - nz(p * 11.0).x) / s * 0.007);
      if (v < e || v > 1.0 - e) { m.base = vec3f(0.24, 0.40, 0.35); m.coat = 1.0; m.coatR = 0.12; m.rough = 0.5; }
      m.emit = m.base * hot(h.uv.x) * 3.0;
    }
    case 2u: {                                                             // 漆金：头上炽热，后面冷成抛光的金
      let g = nz(p * 6.0); m.base = mix(vec3f(0.95, 0.60, 0.20), vec3f(0.88, 0.49, 0.13), g.x); m.metal = 1.0; m.rough = 0.13 + 0.15 * smoothstep(0.35, 0.8, nz(p * 3.1).b);
      let s = 0.003; m.n = bump(h, (vec3f(nz((p + vec3f(s, 0, 0)) * 9.0).x, nz((p + vec3f(0, s, 0)) * 9.0).x, nz((p + vec3f(0, 0, s)) * 9.0).x) - nz(p * 9.0).x) / s * 0.0007);
      let nook = exp(-pow(h.uv.x / 0.085, 2.0)); m.base = mix(m.base, vec3f(0.95, 0.36, 0.05), 0.85 * nook);   // 撞点夹在碗腹和圈足的凹角里，只照得见青釉，会发绿：底色压深，再补一点暖光
      m.emit = hot(h.uv.x) * 5.5 + vec3f(0.24, 0.10, 0.018) * nook * smoothstep(0.0, 0.3, P(0u).z - h.uv.x);
    }
    case 3u: {                                                             // 石台：打磨过的浅色石灰石，有细孔和云状的纹
      let q = vec3f(h.p.x * 0.8 + h.p.z * 0.6, h.p.y, h.p.z * 0.8 - h.p.x * 0.6); let a = nz(q * vec3f(0.23, 0.9, 0.31)); let b = nz(q * 1.37 + 0.3); let f = nz(q * 5.3); m.base = vec3f(0.83, 0.795, 0.74) * (0.96 + 0.045 * (a.x - 0.5) + 0.04 * (b.b - 0.5) + 0.05 * (f.a - 0.5)); if (h.on.z > 0.6) { m.base *= 0.62; }
      m.base *= 1.0 - 0.30 * smoothstep(0.76, 0.86, nz(q * 3.3).g) * smoothstep(0.45, 0.62, a.b); m.rough = 0.35 + 0.08 * (b.x - 0.5);
      if (h.depth > 0) { m.base *= 1.0 - 0.86 * smoothstep(0.50, 0.62, h.p.z) * smoothstep(-0.75, -0.6, h.p.x); }       // 黑旗：碗前的台面在反射里是一块暗板，镜头直接看不见它。金子的暗边靠它
    }
    case 4u: { m.base = BODY; m.rough = 0.85; if (h.on.y > 0.85) { m.base = glazeCol(0.35 + 0.4 * h1(u32(h.seed * 997.0))); m.coat = 1.0; m.coatR = 0.06; } }
    case 5u: { m.base = vec3f(0.80, 0.78, 0.74); m.rough = 1.0; m.spec = 0.3; }
    case 6u: { m.base = vec3f(1.0, 0.7, 0.35); m.metal = 1.0; m.rough = 0.2; m.emit = vec3f(1.0, 0.45, 0.10) * h.u.x * 3.6; }
    default: {} }
  return m; }`;
// 背景是亮的。但反射里要有暗的地方：左右两块黑旗、镜头这边偏暗，不然釉和金都会白成一片
const SKY = /* wgsl */`fn sky(d: vec3f, b: i32) -> vec3f {
  let g = exp(-d.x * d.x / 0.20 - (d.y - 0.03) * (d.y - 0.03) / 0.10); let c = mix(vec3f(0.98, 0.94, 0.88), vec3f(1.85, 1.79, 1.69), g); if (b == 0) { return c * P(1u).y; }
  let front = smoothstep(-0.3, 0.3, d.z); let flag = smoothstep(0.60, 0.78, abs(d.x)) * smoothstep(0.85, 0.5, d.y); var e = mix(c * 0.6, mix(vec3f(0.12, 0.117, 0.113), vec3f(0.24, 0.235, 0.228), smoothstep(-0.2, 0.3, d.y)), front); e = mix(e, vec3f(0.035), flag); return mix(e, vec3f(0.62, 0.61, 0.59), smoothstep(0.75, 0.95, d.y)) * P(1u).y; }`;
const KEEP = /* wgsl */`fn keep(p: vec3f, uv: vec2f, u: vec4f, m: u32) -> bool { return uv.x + 0.016 * min(uv.y, 1.3) < P(0u).z; }`;

// ───────────── 动作 ─────────────
let P, A, S, HEAD, SH, CH, DU, I0, POSE0;
const down = [Math.cos(TH0), 0, Math.sin(TH0)], tiltAxis = V.cross(down, [0, -1, 0]);
const pose = (tilt, yaw, y) => M.mul(M.move(0, y, 0), M.axis(tiltAxis, tilt), M.ry(yaw));
const rest = (tilt) => -Math.min(...Array.from({ length: 200 }, (_, i) => { const p = vol(i / 200 * PI2, (A1 + A2) / 2 + 0.018, 0), q = vol(i / 200 * PI2, (A1 + A2) / 2 - 0.018, 0), T = M.axis(tiltAxis, tilt); return Math.min(M.point(T, p)[1], M.point(T, q)[1]); }));
const TILT = 0.26, YAW = 0;
// 碎开的进度：前三帧猛地弹开，后面极慢；停住；然后各片按先后吸回去
const spread = (t, back) => { if (t < HIT) return 0; if (t < POP) return 0.008 * ss(HIT, POP, t); if (t < BACK) { const b = t - POP; return 0.008 + 0.44 * (1 - Math.exp(-b / 0.05)) + 0.552 * (1 - (1 - clamp(b / (STOP - POP))) ** 1.4); } const x = clamp((t - BACK) / (back - BACK)); return 1 - x ** 2.5; };
const bowlPose = (t) => { if (t < HIT) { const u = t / HIT, y = 0.98 * (1 - 0.42 * u - 0.58 * u ** 8); return pose(mix(0.62, TILT, u), mix(-0.75, YAW, u), y + rest(TILT)); } const k = ss(2.9, 4.15, t), a = TILT * (1 - k); return pose(a, YAW + spin(t), rest(a)); };
const spin = (t) => { const k = clamp((t - 7.35) / 2.1); return 1.05 * (k * k * (3 - 2 * k)); };
const front = (t) => { const k = (t - GOLD) / (FULL - GOLD); return k <= 0 ? -1 : S.max * (k < 1 ? 0.42 * k + 0.58 * k ** 4 : 1 + 2.7 * (k - 1)) * 1.02; };

function setMotion() {
  POSE0 = pose(TILT, YAW, rest(TILT)); I0 = M.point(POSE0, vol(TH0, A0, 0)); const R = rng(1), r2 = () => R() * 2 - 1;
  SH = S.shards.map((s, i) => { const c = M.point(POSE0, s.c), v = V.sub(c, [I0[0], I0[1] - 0.1, I0[2]]), far = V.len(v), out = V.norm([c[0], 0, c[2]]), small = clamp(1 - s.size / 0.5);
    let vel = V.add(V.mul(v, 0.95), V.mul(V.norm(v), 0.35 + 0.8 * small * Math.exp(-far))); vel = V.add(vel, V.add(V.mul(out, 0.25), [0.16 * r2(), 0.28 + 0.25 * R(), 0.16 * r2()]));
    const o = { ...s, vel, g: -0.42, axis: V.norm([r2(), r2() * 0.7, r2()]), ang: mix(0.7, 1.5, R()) * (1 + 1.6 * small), back: 4.2 + 0.62 * clamp(far / 1.5) + 0.05 * R(), lift: 0 };
    for (let k = 1; k <= 24; k++) { const q = k / 24, T = shardAt(o, q, POSE0), low = Math.min(...s.hull.map((p) => T[4] * p[0] + T[5] * p[1] + T[6] * p[2] + T[7])); if (low < 0.035) o.lift = Math.max(o.lift, o.lift + (0.035 - low) / (1 - Math.exp(-7 * q))); } return o; });   // 会穿过台面的往上抬
  const small = SH.filter((s) => s.size > 0.13 && s.size < 0.3); [[1.62, 0.95, 0.30, -0.13], [2.30, 0.95, -0.52, 0.17], [3.05, 0.80, 0.37, 0.14]].forEach(([at, d, x, y], i) => { const o = small[Math.floor((i + 0.5) / 3 * small.length)], cam = camera(at), q = spread(at, 9), c = M.point(POSE0, o.c); o.vel = [0, 1, 2].map((k) => (cam.eye[k] + cam.Z[k] * d + cam.X[k] * x + cam.Y[k] * y - c[k]) / q); o.vel[1] -= o.g * q; o.lift = 0; o.back = 4.25 + i * 0.1; });   // 三片从镜头前虚着掠过
  const L = S.line.filter((s) => S.AA[s.a] > 0.05), pickNear = () => { for (;;) { const s = L[Math.floor(R() * L.length)]; if (R() < Math.exp(-s.ua * 1.7)) return V.mix(S.po[s.a], S.pi[s.b], R()); } };
  CH = Array.from({ length: 340 }, () => { const o = M.point(POSE0, pickNear()), d = V.norm(V.add(V.norm(V.sub(o, [I0[0], I0[1] - 0.06, I0[2]])), [0.9 * r2(), 0.15 + 0.6 * R(), 0.9 * r2()])), z = R(); return { o, vel: V.mul(d, mix(0.5, 2.3, R() ** 1.4)), r: mix(0.0045, 0.034, z ** 4), axis: V.norm([r2(), r2(), r2()]), ang: mix(2, 9, R()), kind: Math.floor(R() * 8), seed: R(), back: 4.1 + 0.6 * R() }; });
  DU = Array.from({ length: 2200 }, () => { const o = M.point(POSE0, pickNear()), d = V.norm(V.add(V.norm(V.sub(o, [I0[0], I0[1] - 0.05, I0[2]])), [1.1 * r2(), 0.1 + 0.8 * R(), 1.1 * r2()])); return { o, vel: V.mul(d, mix(0.15, 1.9, R() ** 2)), r: mix(0.0010, 0.0036, R() ** 3), back: 4.05 + 0.6 * R() }; });
}
const shardAt = (s, q, B) => { const c = M.point(B, s.c), k = [0, 1, 2].map((i) => c[i] + s.vel[i] * q); k[1] += s.g * q * q + s.lift * (1 - Math.exp(-7 * q)); return M.mul(M.move(...k), M.axis(s.axis, s.ang * q), [...B.slice(0, 3), 0, ...B.slice(4, 7), 0, ...B.slice(8, 11), 0], M.move(...V.mul(s.c, -1))); };

// ───────────── 镜头：一条连续的路。每行 [秒, 眼睛, 看哪, 视角, 对焦距离(0 按目标), 光圈] ─────────────
const CAM = [
  [0.0, [0.0, 0.62, 6.5], [0.03, 0.86, 0], 25, 0, 0.026], [0.95, [0.0, 0.50, 6.0], [0.03, 0.62, 0], 24, 0, 0.026], [1.25, [0.03, 0.50, 5.7], [0.02, 0.62, 0], 24.5, 0, 0.026],
  [2.4, [0.70, 0.78, 3.9], [-0.05, 0.70, 0], 33, 0, 0.016], [3.45, [0.15, 1.05, 3.35], [0.0, 0.72, 0], 36, 0, 0.016], [4.35, [-0.45, 0.92, 4.7], [0.0, 0.50, 0], 28, 0, 0.022], [4.92, [-0.72, 0.68, 4.3], [-0.03, 0.42, 0], 24, 0, 0.02],
  [5.75, [-1.15, 0.42, 2.15], [-0.27, 0.18, 0.45], 18.5, 0, 0.010], [6.8, [-1.08, 0.74, 2.55], [-0.24, 0.50, 0.6], 20.5, 0, 0.012], [7.7, [-0.35, 1.35, 4.9], [-0.05, 0.42, 0.1], 22, 0, 0.018], [8.5, [-0.08, 1.66, 6.2], [0, 0.37, 0], 19.6, 0, 0.018], [9.5, [0.0, 1.60, 6.1], [0, 0.37, 0], 19.3, 0, 0.018], [10.0, [0.0, 1.595, 6.09], [0, 0.37, 0], 19.3, 0, 0.018]];
const flat = CAM.map(([t, e, a, f, d, r]) => [t, ...e, ...a, f, d || V.len(V.sub(e, a)), r]);
function camera(t) {
  let i = 0; while (i + 2 < flat.length && t >= flat[i + 1][0]) i++; const a = flat[i], b = flat[i + 1], p = flat[i - 1] || a, n = flat[i + 2] || b, h = b[0] - a[0], x = clamp((t - a[0]) / h);
  const v = a.map((_, k) => { const s = (u, w) => (w[0] - u[0] ? (w[k] - u[k]) / (w[0] - u[0]) : 0), m = (l, r) => (l * r <= 0 ? 0 : 2 * l * r / (l + r)), d = s(a, b), m0 = m(s(p, a), d), m1 = m(d, s(b, n)); return a[k] * (1 + 2 * x) * (1 - x) ** 2 + b[k] * x * x * (3 - 2 * x) + h * (m0 * x * (1 - x) ** 2 - m1 * x * x * (1 - x)); });   // 不过冲的三次曲线
  const kick = (t0, k) => (t < t0 ? 0 : k * Math.exp(-(t - t0) * 11) * Math.sin((t - t0) * 62)); const j = kick(HIT, 0.02) + kick(POP, 0.028); v[2] += j; v[5] += j * 1.4; v[4] += j * 0.5;      // 撞上、炸开时机器跟着一震
  return { ...look(v.slice(1, 4), v.slice(4, 7), v[7]), focus: v[8], aperture: v[9] };
}

function scene(t) {
  const B = bowlPose(t), items = [{ mesh: A.floor, m: M.move(0, -0.55, -0.27), mat: 3 }], gf = front(t), crack = t < HIT ? -1 : 9 * clamp((t - HIT) / 0.17) ** 1.3, cam = camera(t), tips = [];
  for (const s of SH) { const q = spread(t, s.back), T = q > 0 ? shardAt(s, q, B) : B; if (!s.id && q > 0.02) continue;                        // 撞点那一小块碎成了粉，飞散时不画
    if (t > HIT && q === 0) { const o = M.point([...B.slice(0, 3), 0, ...B.slice(4, 7), 0, ...B.slice(8, 11), 0], V.mul(V.sub(s.c, [0, 0.3, 0]), 0.0045)); T[3] += o[0]; T[7] += Math.max(0, o[1]); T[11] += o[2]; } items.push({ mesh: s.skinId, m: T, mat: 0 }, { mesh: s.wallId, m: T, mat: 1 }); }
  if (t > POP && t < 4.8) {
    for (const c of CH) { const q = spread(t, c.back); if (q < 0.012) continue; const e = (1 - Math.exp(-1.6 * q)) / 1.1, z = ss(0.01, 0.05, q) * c.r, y = Math.max(z * 0.5, c.o[1] + c.vel[1] * e - 0.5 * q * q); items.push({ mesh: A.crumb[c.kind], m: M.mul(M.move(c.o[0] + c.vel[0] * e, y, c.o[2] + c.vel[2] * e), M.axis(c.axis, c.ang * q), M.scale(z)), mat: 4, seed: c.seed }); }
    for (const c of DU) { const q = spread(t, c.back); if (q < 0.012) continue; const e = (1 - Math.exp(-2.6 * q)) / 1.7, y = Math.max(0.002, c.o[1] + c.vel[1] * e - 0.18 * q * q); items.push({ mesh: A.dot, m: M.mul(M.move(c.o[0] + c.vel[0] * e, y, c.o[2] + c.vel[2] * e), M.scale(c.r)), mat: 5 }); }
  }
  if (gf > 0) { items.push({ mesh: A.gold, m: B, mat: 2, flag: 1 });
    for (const s of HEAD) if (s.ua <= gf && gf < s.ub) { const k = (gf - s.ua) / (s.ub - s.ua), z = ss(0, 0.05, s.end - gf) * ss(0, 0.05, gf); if (z > 0.03) for (const p of s.tip) { const n = p.n, d = V.norm(V.sub(p.d, V.mul(n, V.dot(p.d, n)))), c = V.sub(V.mix(p.p0, p.p1, k), V.mul(d, 0.008)); items.push({ mesh: A.ball, m: M.mul(B, M.basis(V.mul(d, 0.022 * z), V.mul(n, 0.0105 * z), V.mul(V.cross(d, n), 0.0135 * z), c)), mat: 6, u: [z, 0, 0, 0] }); const w = M.point(B, V.add(c, V.mul(n, 0.02))); tips.push({ v: [...w, z], d: V.len(V.sub(w, V.add(cam.eye, V.mul(cam.Z, cam.focus || cam.dist)))) }); } } }
  // 灯：左上大柔光管石台和影子；左前一条长窗，下沿远低过台面，向下斜的外壁才映得到；右后勾边；头顶一条细灯落在碗里；碎片在空中时右前补一点光
  // 收尾：别的灯暗下去一截，一条长灯从右滑到左，停在长窗旁边
  const k = clamp((t - 8.05) / 1.4), go = k * k * (3 - 2 * k), so = ss(7.85, 8.15, t), dim = 1 - 0.46 * so * (1 - ss(8.75, 9.45, t)), sx = mix(3.6, -1.75, go), hi = 1 + 0.9 * Math.sin(Math.PI * k), air = mix(0.35, 1, ss(-1, 0, t) * (1 - ss(3.9, 4.9, t)));
  const lights = [panel([mix(-0.4, sx * 0.4, so), 4.4, 1.9], [0, 0.5, -0.4], 0.24, 3.4, [16 * hi, 15.6 * hi, 14.9 * hi], { soft: 0.2, hide: true, up: [0, 0, 1] }), panel([-2.5, 4.3, 0.1], [0, 0, 0], 3.4, 2.6, [14.0 * dim, 13.6 * dim, 13.0 * dim], { soft: 0.2, hide: true }), panel([-2.9, -2.6, 3.3], [0, -2.4, 0], 0.62, 12, [21 * dim, 20.4 * dim, 19.4 * dim], { soft: 0.05, hide: true }), panel([3.5, 1.2, -1.6], [0, 0.45, 0], 0.5, 3.4, [11, 10.7, 10.1], { soft: 0.2, hide: true }), panel([3.4, 1.4, 4.2], [0, 0.6, 0], 2.6, 3.2, [2.6 * air, 2.55 * air, 2.45 * air], { soft: 0.6, hide: true })];
  if (so > 0) lights.push(panel([sx, -2.6, 3.2], [0, -2.4, 0], 0.16, 12, [34 * so * hi, 33.2 * so * hi, 31.8 * so * hi], { soft: 0.12, hide: true }));
  return { cam, items, lights, params: [[crack, t >= POP ? 1 : 0, gf, 0], [A.groove, 1, 0, 0], ...tips.sort((a, b) => a.d - b.d).slice(0, 14).map((x) => x.v)] };
}

export default {
  w: 1920, h: 1080, fps: 24, dur: 10, audio: { music: 'assets/声音.wav', musicGain: 0 },
  async load() {
    P = await tracer({ surface: SURFACE, sky: SKY, keep: KEEP }); S = shatter(); HEAD = headline(S); const R = rng(3);
    A = { floor: P.mesh(box(30, 1.1, 2.8, 0.018, 3)), ball: P.mesh(sphere(1, 24)), dot: P.mesh(sphere(1, 8)), crumb: Array.from({ length: 8 }, () => P.mesh(crumb(R))), gold: P.mesh(goldwork(S)), groove: vol(0, AG, 0)[1] };
    for (const s of S.shards) { s.skinId = P.mesh(s.skin); s.wallId = P.mesh(s.wall); } setMotion(); P.build(); console.log(`碎片 ${S.shards.length}，裂缝全长 ${S.line.reduce((a, s) => a + s.ub - s.ua, 0).toFixed(1)}，最远 ${S.max.toFixed(2)}`);
  },
  async draw(ctx, t) {
    const fast = (t > 0.6 && t < 1.7) || (t > 3.5 && t < 4.95), subs = Math.min(spp, fast ? 32 : t < 5.2 ? 16 : 12);
    await P.shoot(ctx, t, { spp, subs, shutter: 0.5 / 24, bounce: 7, scene, look: { exposure: 1.02, bloom: 0.06, vignette: 0.22, grain: 0.012, fringe: 0.002, contrast: 1.1 } });
  },
};
