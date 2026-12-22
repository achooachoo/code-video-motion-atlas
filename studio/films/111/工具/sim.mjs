// 三维刚体模拟：凸多面体（罐子用 12 棱柱近似、台板用长方体）+ 球。分离轴定位接触面，裁剪出接触点，逐个冲量求解。
// 固定步长，算完把姿态缓存下来；画面只读缓存。
export const R = 0.052, H = 0.142, BR = 0.064, DT = 1 / 600;
const G = [0, -9.8, 0];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.sqrt(dot(a, a)), norm = (a) => mul(a, 1 / (len(a) || 1));
const mat = ([w, x, y, z]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
const mv = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)], mtv = (M, v) => [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]];

function hull(verts, faces) {
  const normals = faces.map((f, k) => {
    const c = mul(f.reduce((s, i) => add(s, verts[i]), [0, 0, 0]), 1 / f.length);
    let n = norm(cross(sub(verts[f[1]], verts[f[0]]), sub(verts[f[2]], verts[f[0]])));
    if (dot(n, c) < 0) { n = mul(n, -1); faces[k] = [...f].reverse(); }
    return n;
  });
  const dirs = [], edges = [], seen = new Set();
  for (const f of faces) f.forEach((a, i) => {
    const b = f[(i + 1) % f.length], key = a < b ? a + ',' + b : b + ',' + a; if (seen.has(key)) return; seen.add(key);
    const d = norm(sub(verts[b], verts[a])); let k = dirs.findIndex((e) => Math.abs(dot(e, d)) > 0.999);
    if (k < 0) { k = dirs.length; dirs.push(d); }
    edges.push([a, b, k]);
  });
  return { verts, faces, normals, dirs, edges, rad: Math.max(...verts.map(len)) };
}
export function prism(r, h, n = 12) {
  const v = [];
  for (const y of [-h / 2, h / 2]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; v.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const f = [Array.from({ length: n }, (_, i) => i), Array.from({ length: n }, (_, i) => n + i)];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push([i, j, n + j, n + i]); }
  return hull(v, f);
}
export function box(x, y, z) {
  const v = []; for (const a of [-x, x]) for (const b of [-y, y]) for (const c of [-z, z]) v.push([a, b, c]);
  return hull(v, [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]);
}

let nid = 0;
export function body(o) {
  const b = { id: nid++, p: [0, 0, 0], q: [1, 0, 0, 0], v: [0, 0, 0], w: [0, 0, 0], vp: [0, 0, 0], wp: [0, 0, 0], m: 0, I: null, group: -1, asleep: false, ...o };
  b.im0 = b.m ? 1 / b.m : 0; b.ii = b.m ? b.I.map((x) => 1 / x) : [0, 0, 0];
  place(b); return b;
}
function place(b) {
  b.M = mat(b.q);
  if (b.hull) { b.wv = b.hull.verts.map((v) => add(b.p, mv(b.M, v))); b.wn = b.hull.normals.map((n) => mv(b.M, n)); b.wd = b.hull.dirs.map((d) => mv(b.M, d)); }
}
// 世界系下的反惯量乘向量
const inv = (b, v) => { if (!b.im) return [0, 0, 0]; const l = mtv(b.M, v); return mv(b.M, [l[0] * b.ii[0], l[1] * b.ii[1], l[2] * b.ii[2]]); };

const minProj = (V, n) => { let m = Infinity; for (const v of V) { const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (d < m) m = d; } return m; };
const maxProj = (V, n) => { let m = -Infinity; for (const v of V) { const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (d > m) m = d; } return m; };
const MARGIN = 0.0015;
function faceQuery(A, B) {
  let best = -Infinity, k = -1;
  for (let i = 0; i < A.wn.length; i++) { const n = A.wn[i], s = minProj(B.wv, n) - dot(n, A.wv[A.hull.faces[i][0]]); if (s > best) { best = s; k = i; if (s > MARGIN) break; } }
  return [best, k];
}
function clip(poly, p0, n) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = dot(sub(a, p0), n), db = dot(sub(b, p0), n);
    if (da <= 0) out.push(a);
    if (da * db < 0) out.push(add(a, mul(sub(b, a), da / (da - db))));
  }
  return out;
}
function hullHull(A, B) {
  const [sa, fa] = faceQuery(A, B); if (sa > MARGIN) return null;
  const [sb, fb] = faceQuery(B, A); if (sb > MARGIN) return null;
  let se = -Infinity, en, ei, ej;
  const c = sub(B.p, A.p);
  for (let i = 0; i < A.wd.length; i++) for (let j = 0; j < B.wd.length; j++) {
    let n = cross(A.wd[i], B.wd[j]); const l = len(n); if (l < 0.05) continue; n = mul(n, 1 / l); if (dot(n, c) < 0) n = mul(n, -1);
    const s = minProj(B.wv, n) - maxProj(A.wv, n); if (s > MARGIN) return null; if (s > se) { se = s; en = n; ei = i; ej = j; }
  }
  const sf = Math.max(sa, sb);
  if (se > sf + 0.0012) { // 棱碰棱：取两条支撑棱的最近点
    const pick = (X, k, n) => { let best = -Infinity, e; for (const [a, b, d] of X.hull.edges) if (d === k) { const s = dot(add(X.wv[a], X.wv[b]), n); if (s > best) { best = s; e = [X.wv[a], X.wv[b]]; } } return e; };
    const [p1, q1] = pick(A, ei, en), [p2, q2] = pick(B, ej, mul(en, -1));
    const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), cc = dot(d1, r), bb = dot(d1, d2), den = a * e - bb * bb;
    const s = den > 1e-12 ? Math.min(1, Math.max(0, (bb * f - cc * e) / den)) : 0.5, t = Math.min(1, Math.max(0, (bb * s + f) / e));
    return [{ p: mul(add(add(p1, mul(d1, s)), add(p2, mul(d2, t))), 0.5), n: en, depth: -se }];
  }
  const onA = sa >= sb - 0.0005, X = onA ? A : B, Y = onA ? B : A, k = onA ? fa : fb, n = X.wn[k], face = X.hull.faces[k].map((i) => X.wv[i]);
  let inc = 0, most = Infinity; Y.wn.forEach((m, i) => { const d = dot(m, n); if (d < most) { most = d; inc = i; } });
  let poly = Y.hull.faces[inc].map((i) => Y.wv[i]);
  for (let i = 0; i < face.length && poly.length; i++) { const v0 = face[i], v1 = face[(i + 1) % face.length]; poly = clip(poly, v0, norm(cross(sub(v1, v0), n))); }
  const out = [];
  for (const p of poly) { const d = dot(sub(p, face[0]), n); if (d <= MARGIN) out.push({ p: sub(p, mul(n, d * 0.5)), n: onA ? n : mul(n, -1), depth: -d }); }
  if (out.length > 6) { const keep = []; for (let i = 0; i < 6; i++) keep.push(out[Math.floor((i * out.length) / 6)]); return keep; }
  return out.length ? out : null;
}
// 球对圆柱 / 长方体：用解析最近点
function ballSolid(S, B) {
  const l = mtv(B.M, sub(S.p, B.p)); let c, inside;
  if (B.kind === 'cyl') {
    const rr = Math.hypot(l[0], l[2]), y = Math.min(B.h / 2, Math.max(-B.h / 2, l[1])), k = rr > B.r ? B.r / rr : 1;
    c = [l[0] * k, y, l[2] * k]; inside = rr <= B.r && Math.abs(l[1]) <= B.h / 2;
    if (inside) c = B.h / 2 - Math.abs(l[1]) < B.r - rr ? [l[0], Math.sign(l[1]) * B.h / 2, l[2]] : [(l[0] / (rr || 1)) * B.r, l[1], (l[2] / (rr || 1)) * B.r];
  } else {
    c = l.map((v, i) => Math.min(B.half[i], Math.max(-B.half[i], v))); inside = c.every((v, i) => v === l[i]);
    if (inside) { let k = 0; for (let i = 1; i < 3; i++) if (B.half[i] - Math.abs(l[i]) < B.half[k] - Math.abs(l[k])) k = i; c = [...l]; c[k] = Math.sign(l[k]) * B.half[k]; }
  }
  const d = sub(l, c), dist = len(d), sep = (inside ? -dist : dist) - S.r; if (sep > MARGIN) return null;
  const nl = norm(inside ? mul(d, -1) : d), n = mv(B.M, nl); // 从物体指向球
  return [{ p: add(B.p, mv(B.M, c)), n: mul(n, -1), depth: -sep }]; // 法线从球指向物体
}

export function simulate(P, seconds, { record = true } = {}) {
  nid = 0;
  const hc = prism(R, H), I = (m) => [m * (6 * R * R + H * H) / 12, m * R * R * 0.9, m * (6 * R * R + H * H) / 12];
  const cans = [], stacks = [[-0.56, 2], [-0.56 + P.gap1, 3], [-0.56 + P.gap1 + P.gap2, 4]];
  stacks.forEach(([x, n], g) => {
    for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) {
      const j = (k) => Math.sin(P.seed * 91.7 + cans.length * 13.1 + k * 7.3);
      const x0 = x + (i - (n - row - 1) / 2) * (2 * R + 0.004) + j(1) * 0.0015, a = j(2) * Math.PI;
      cans.push(body({ kind: 'cyl', r: R, h: H, hull: hc, m: 0.085, I: I(0.085), p: [x0, H / 2 + row * (H + 0.0008), j(3) * 0.006], q: [Math.cos(a / 2), 0, Math.sin(a / 2), 0], group: g, asleep: true, row, start: [x0, H / 2 + row * (H + 0.0008), j(3) * 0.006] }));
    }
  });
  const gold = cans.length - 1;
  const d = 0.72, x0 = -0.56 - (R + 0.002) - 0.05 - d, T = d / P.speed, vy = (P.yh - P.y0 + 4.9 * T * T) / T;
  const ball = body({ kind: 'ball', r: BR, m: P.ballM, I: [0.4, 0.4, 0.4].map((k) => k * P.ballM * BR * BR), p: [x0, P.y0, P.zoff], v: [P.speed, vy, 0], w: [0, 0, -P.speed / BR * 0.5] });
  const bellL = P.bellL, pivot = [P.bellX, P.bellY + bellL, 0];
  const hb = prism(0.074, 0.12);
  const bell = body({ kind: 'cyl', r: 0.074, h: 0.12, hull: hb, m: 0.35, I: [0.001, 0.0009, 0.001], p: [P.bellX, P.bellY, 0], bell: true });
  const wall = (x, y, z, hx, hy, hz) => body({ kind: 'box', half: [hx, hy, hz], hull: box(hx, hy, hz), p: [x, y, z] });
  const statics = [wall(0.12, -0.035, 0, 1.12, 0.035, 0.17), wall(0.1, -0.78, 0, 3, 0.05, 1.5), wall(0.1, 0, -0.62, 3, 1.5, 0.04)];
  const dyn = [...cans, ball, bell], all = [...dyn, ...statics];
  const cache = new Map(), frames = [], ev = { wake: [null, null, null], by: [null, null, null], bell: null, ballHit: new Set(), first: null, hits: [] };
  const steps = Math.round(seconds / DT);
  for (let s = 0; s <= steps; s++) {
    const t = s * DT;
    if (record && s % 2 === 0) frames.push(dyn.flatMap((b) => [...b.p, ...b.q]));
    for (const b of dyn) if (!b.asleep) b.v = add(b.v, mul(G, DT));
    // 接触检测
    const found = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      let A = all[i], B = all[j];
      if ((!A.m || A.asleep) && (!B.m || B.asleep)) continue;
      const ra = A.kind === 'ball' ? A.r : A.hull.rad, rb = B.kind === 'ball' ? B.r : B.hull.rad;
      if (A.kind !== 'box' && B.kind !== 'box' && len(sub(A.p, B.p)) > ra + rb + MARGIN) continue;
      if (B.kind === 'box') { const l = mtv(B.M, sub(A.p, B.p)); if (l.some((v, k) => Math.abs(v) > B.half[k] + ra + MARGIN)) continue; }
      if (B.kind === 'ball') [A, B] = [B, A];
      const c = A.kind === 'ball' ? ballSolid(A, B) : hullHull(A, B);
      if (c) found.push([A, B, c]);
    }
    // 唤醒
    for (const [A, B, c] of found) for (const [a, b] of [[A, B], [B, A]]) {
      if (a.group >= 0 && !a.asleep && b === ball) continue;
      if (a.group >= 0 && a.asleep && b.m && !b.asleep && Math.max(...c.map((k) => k.depth)) > -0.0008 && len(b.v) > 0.25) {
        ev.wake[a.group] = t; ev.by[a.group] = b === ball ? 'ball' : b.group; for (const q of cans) if (q.group === a.group) q.asleep = false;
      }
    }
    for (const b of dyn) b.im = b.asleep ? 0 : b.im0;
    for (const b of statics) b.im = 0;
    // 准备约束
    const cons = [];
    for (const [A, B, list] of found) {
      if (!A.im && !B.im) continue;
      if (A === ball && B.group >= 0) ev.ballHit.add(B.group);
      const key = A.id * 1000 + B.id, old = cache.get(key) || [], now = [];
      cache.set(key, now);
      for (const c of list) {
        const n = c.n, rA = sub(c.p, A.p), rB = sub(c.p, B.p), t1 = norm(Math.abs(n[0]) > 0.6 ? cross(n, [0, 1, 0]) : cross(n, [1, 0, 0])), t2 = cross(n, t1);
        const mass = (u) => 1 / (A.im + B.im + dot(u, cross(inv(A, cross(rA, u)), rA)) + dot(u, cross(inv(B, cross(rB, u)), rB)));
        const rel = () => sub(add(B.v, cross(B.w, rB)), add(A.v, cross(A.w, rA)));
        const vn = dot(rel(), n), local = mtv(A.M, rA);
        const k = { A, B, n, t1, t2, rA, rB, local, mn: mass(n), m1: mass(t1), m2: mass(t2), Pn: 0, P1: 0, P2: 0, Pp: 0, mu: A === ball || B === ball ? 0.35 : A.bell || B.bell ? 0.2 : (!A.m || !B.m) ? 0.6 : 0.3,
          target: c.depth < 0 ? c.depth / DT : vn < -0.6 ? -vn * (A === ball || B === ball ? 0.42 : A.bell || B.bell ? 0.55 : 0.36) : 0, bias: Math.max(0, c.depth - 0.0007) * 0.18 / DT };
        const prev = old.find((o) => len(sub(o.local, local)) < 0.008);
        if (prev) { k.Pn = prev.Pn * 0.9; k.P1 = dot(prev.Pt, t1) * 0.9; k.P2 = dot(prev.Pt, t2) * 0.9; }
        now.push(k); cons.push(k);
        if (-vn > 0.8 && !prev) ev.hits.push([t, -vn, A.id, B.id]);
        if ((A.bell || B.bell) && ev.bell === null) { const o = A.bell ? B : A; if (o.group >= 0 || o === ball) ev.bell = { t, v: -vn, by: o === ball ? 'ball' : o.group, id: o.id }; }
      }
    }
    const push = (k, J, pseudo) => {
      const { A, B, rA, rB } = k, va = pseudo ? 'vp' : 'v', wa = pseudo ? 'wp' : 'w';
      if (A.im) { A[va] = sub(A[va], mul(J, A.im)); A[wa] = sub(A[wa], inv(A, cross(rA, J))); }
      if (B.im) { B[va] = add(B[va], mul(J, B.im)); B[wa] = add(B[wa], inv(B, cross(rB, J))); }
    };
    for (const k of cons) push(k, add(mul(k.n, k.Pn), add(mul(k.t1, k.P1), mul(k.t2, k.P2))));
    // 吊钟：点约束
    const anchor = () => { const r = mv(bell.M, [0, bellL, 0]); return [r, sub(add(bell.p, r), pivot)]; };
    const solveBell = () => {
      const [r, err] = anchor(), rhs = mul(add(add(bell.v, cross(bell.w, r)), mul(err, 0.2 / DT)), -1);
      const col = (u) => add(mul(u, bell.im), cross(inv(bell, cross(r, u)), r)), c0 = col([1, 0, 0]), c1 = col([0, 1, 0]), c2 = col([0, 0, 1]);
      const det = dot(c0, cross(c1, c2)), J = [dot(rhs, cross(c1, c2)) / det, dot(c0, cross(rhs, c2)) / det, dot(c0, cross(c1, rhs)) / det];
      bell.v = add(bell.v, mul(J, bell.im)); bell.w = add(bell.w, inv(bell, cross(r, J)));
    };
    for (let it = 0; it < 12; it++) {
      solveBell();
      for (const k of cons) {
        const rel = () => sub(add(k.B.v, cross(k.B.w, k.rB)), add(k.A.v, cross(k.A.w, k.rA)));
        let J = k.mn * (k.target - dot(rel(), k.n)), acc = Math.max(0, k.Pn + J); J = acc - k.Pn; k.Pn = acc; if (J) push(k, mul(k.n, J));
        const vr = rel(), max = k.mu * k.Pn;
        let a = k.P1 - k.m1 * dot(vr, k.t1), b = k.P2 - k.m2 * dot(vr, k.t2); const l = Math.hypot(a, b); if (l > max) { a *= max / (l || 1); b *= max / (l || 1); }
        push(k, add(mul(k.t1, a - k.P1), mul(k.t2, b - k.P2))); k.P1 = a; k.P2 = b;
        if (k.bias) {
          const vp = dot(sub(add(k.B.vp, cross(k.B.wp, k.rB)), add(k.A.vp, cross(k.A.wp, k.rA))), k.n);
          const acc2 = Math.max(0, k.Pp + k.mn * (k.bias - vp)), Jp = acc2 - k.Pp; k.Pp = acc2; push(k, mul(k.n, Jp), true);
        }
      }
    }
    for (const k of cons) k.Pt = add(mul(k.t1, k.P1), mul(k.t2, k.P2));
    for (const b of dyn) {
      if (b.asleep) continue;
      if (b.bell) { b.w = mul(b.w, 1 - 0.5 * DT); } else { b.w = mul(b.w, 1 - 0.35 * DT); }
      const v = add(b.v, b.vp), w = add(b.w, b.wp);
      b.p = add(b.p, mul(v, DT));
      const [qw, qx, qy, qz] = b.q, h = DT / 2;
      const q = [qw - h * (w[0] * qx + w[1] * qy + w[2] * qz), qx + h * (w[0] * qw + w[1] * qz - w[2] * qy), qy + h * (w[1] * qw + w[2] * qx - w[0] * qz), qz + h * (w[2] * qw + w[0] * qy - w[1] * qx)];
      const l = Math.hypot(...q); b.q = q.map((x) => x / l); b.vp = [0, 0, 0]; b.wp = [0, 0, 0];
      place(b);
    }
  }
  return { frames, ev, cans, ball, bell, pivot, gold, n: cans.length };
}
