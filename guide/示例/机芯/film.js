// 《机芯》：散开的零件自己合成一只会走的表。10 秒，一镜到底。
// 全部零件用代码造（毫米为单位），光线追踪渲染；没有模型、贴图、视频素材，没有第三方库。
//
// 坐标：y 轴穿过表盘中心朝表镜；平面图按“正对表盘看”来画：x 向 3 点，y 向 12 点，落到空间里是 (x, 高, -y)。
// 齿轮：渐开线齿形（教科书公式），每一对的相位由 mesh() 算出，齿一定落在对方的槽里。
// 擒纵：瑞士杠杆式。摆轮推叉、叉放轮、轮推叉，齿和红宝石叉瓦不相交，是开场前按碰撞一步步推出来的一张表。
import { tracer, panel } from '/kit/pt.js';
import { lathe, sheet, tube, cutup, inset, ccw, area, circle, join, M, V, Geo } from '/kit/geo.js';

const Q = new URLSearchParams(location.search), SPP = +(Q.get('spp') || 256), RAD = Math.PI / 180, TAU = 2 * Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ════════ 一、平面形状：用距离函数拼（里面为负），再描出轮廓 ════════
const C = (x, y, r) => (p) => Math.hypot(p[0] - x, p[1] - y) - r;                                                   // 圆
const Cap = (a, b, ra, rb = ra) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; return (p) => { const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t) - mix(ra, rb, t); }; };   // 两头粗细不同的胶囊
const Arc = (c, r, a0, a1, w) => { const m = (a0 + a1) / 2 * RAD, h = (a1 - a0) / 2 * RAD; return (p) => { const x = p[0] - c[0], y = p[1] - c[1]; let a = Math.atan2(y, x) - m; a -= TAU * Math.round(a / TAU); a = clamp(a, -h, h) + m; return Math.hypot(x - r * Math.cos(a), y - r * Math.sin(a)) - w; }; };   // 弧形长孔
const Poly = (q) => (p) => { let d = 1e9, s = 1; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const e = [q[j][0] - q[i][0], q[j][1] - q[i][1]], w = [p[0] - q[i][0], p[1] - q[i][1]], t = clamp((w[0] * e[0] + w[1] * e[1]) / (e[0] * e[0] + e[1] * e[1])); d = Math.min(d, (w[0] - e[0] * t) ** 2 + (w[1] - e[1] * t) ** 2); const A = p[1] >= q[i][1], B = p[1] < q[j][1], c = e[0] * w[1] > e[1] * w[0]; if ((A && B && c) || (!A && !B && !c)) s = -s; } return s * Math.sqrt(d); };
const smin = (a, b, k) => { const h = k > 0 ? Math.max(k - Math.abs(a - b), 0) / k : 0; return Math.min(a, b) - h * h * k / 4; };
const Or = (k, ...f) => (p) => f.reduce((a, g) => smin(a, g(p), k), 1e9), Cut = (k, f, ...g) => (p) => g.reduce((a, q) => -smin(-a, q(p), k), f(p)), And = (k, ...f) => (p) => f.reduce((a, g) => -smin(-a, -g(p), k), -1e9);
const inside = (p, q) => { let s = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; };
// 去掉几乎在一条直线上的点
function thin(p, tol) { const N = p.length, keep = new Uint8Array(N); let far = 0; p.forEach((q, i) => { if (Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > Math.hypot(p[far][0] - p[0][0], p[far][1] - p[0][1])) far = i; }); keep[0] = keep[far] = 1; const go = [[0, far], [far, N]]; while (go.length) { const [a, b] = go.pop(), A = p[a], B = p[b % N], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1e-9; let m = tol, k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((B[0] - A[0]) * (p[i][1] - A[1]) - (B[1] - A[1]) * (p[i][0] - A[0])) / l; if (d > m) { m = d; k = i; } } if (k > 0) { keep[k] = 1; go.push([a, k], [k, b]); } } return p.filter((_, i) => keep[i]); }
// 描轮廓：格子四角一正一负的地方有边，首尾相接成圈。返回 [{ o: 外圈, h: [洞…] }]
function contour(f, R, st, tol = 0.0015) {
  const n = Math.ceil(2 * R / st) + 2, X = (i) => -R - st * 0.37 + i * st, F = new Float32Array(n * n), next = new Map(), pt = new Map();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) F[j * n + i] = f([X(i), X(j)]) || 1e-7;
  const vert = (id) => { let v = pt.get(id); if (v) return v; const k = id >> 1, i = k % n, j = (k / n) | 0, up = id & 1, a = F[k], b = F[k + (up ? n : 1)], t = a / (a - b); let p = up ? [X(i), X(j) + t * st] : [X(i) + t * st, X(j)]; for (let q = 0; q < 2; q++) { const e = 1e-3, d = f(p), gx = (f([p[0] + e, p[1]]) - f([p[0] - e, p[1]])) / (2 * e), gy = (f([p[0], p[1] + e]) - f([p[0], p[1] - e])) / (2 * e), g = gx * gx + gy * gy; if (g > 0.05) p = [p[0] - clamp(d * gx / g, -st, st), p[1] - clamp(d * gy / g, -st, st)]; } pt.set(id, p); return p; };
  for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) { const k = j * n + i, v = [F[k] < 0, F[k + 1] < 0, F[k + n + 1] < 0, F[k + n] < 0]; if (v[0] === v[1] && v[1] === v[2] && v[2] === v[3]) continue;
    const E = [2 * k, 2 * (k + 1) + 1, 2 * (k + n), 2 * k + 1], out = [], inn = []; for (let q = 0; q < 4; q++) { const a = v[q], b = v[(q + 1) & 3]; if (a && !b) out.push(q); if (!a && b) inn.push(q); }
    if (out.length === 1) next.set(E[out[0]], E[inn[0]]); else { const mid = f([X(i) + st / 2, X(j) + st / 2]) < 0; for (const q of out) next.set(E[q], E[(q + (mid ? 1 : 3)) & 3]); } }
  const loops = []; while (next.size) { const s = next.keys().next().value, p = []; let k = s; do { p.push(vert(k)); const m = next.get(k); next.delete(k); k = m; } while (k !== s && k !== undefined); if (p.length > 5) loops.push(thin(p, tol)); }
  const outs = loops.filter((p) => area(p) > 1e-3).map((o) => ({ o, h: [] })); for (const h of loops.filter((p) => area(p) < -1e-3)) { const home = outs.filter((q) => inside(h[0], q.o)).sort((a, b) => area(a.o) - area(b.o))[0]; home?.h.push(h); } return outs;
}
// 把洞用一条缝接到外圈上，变成没有洞的一圈点，再交给 cutup 切三角形。缝不能碰到外圈、自己、还没接的洞；缝两边的点各让开十万分之一毫米，
// 免得切耳法碰上重合的点。真正的位置记在 src 里，出三角形时换回来，不留缝
function stitch(outer, holes) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), cross = (a, b, h) => h.some((c, i) => { const d = h[(i + 1) % h.length]; return o(a, b, c) * o(a, b, d) < -1e-18 && o(c, d, a) * o(c, d, b) < -1e-18; });
  let ring = outer; const rest = [...holes].sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])));
  while (rest.length) { const h = rest.shift(), k = h.reduce((m, p, i) => (p[0] > h[m][0] ? i : m), 0), q = h[k], near = ring.map((p, i) => [(p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, i]).sort((a, b) => a[0] - b[0]);
    const best = near.find(([, i]) => { const p = ring[i], a = ring[(i + ring.length - 1) % ring.length], c = ring[(i + 1) % ring.length], A = o(a, p, q) >= 0, B = o(p, c, q) >= 0; return (o(a, p, c) >= 0 ? A && B : A || B) && !cross(p, q, ring) && !cross(p, q, h) && !rest.some((r) => cross(p, q, r)); })?.[1] ?? near[0][1];
    const N = ring.length, H = h.length, nudge = (p, to) => { const l = Math.hypot(to[0] - p[0], to[1] - p[1]) || 1, r = [p[0] + (to[0] - p[0]) * 1e-5 / l, p[1] + (to[1] - p[1]) * 1e-5 / l]; r.src = p.src || p; return r; }, b = ring[best];
    ring = [...ring.slice(0, best), nudge(b, ring[(best + N - 1) % N]), nudge(q, h[(k + 1) % H]), ...h.slice(k + 1), ...h.slice(0, k), nudge(q, h[(k + H - 1) % H]), nudge(b, ring[(best + 1) % N]), ...ring.slice(best + 1)]; }
  return ring;
}
// 拉成板：y0 到 y1，上下边都切 45 度的平倒角（c 上、cb 下），倒角两头再磨圆一点点（e）
function slab(outer, holes, y0, y1, { c = 0.05, cb = c, e = c * 0.22, crease = 32 } = {}) {
  const g = new Geo(), s = Math.SQRT1_2, edge = (c) => (c ? [[c + e, 0, 0, 1], [c - e * 0.7, e * 0.7, s, s], [e * 0.7, c - e * 0.7, s, s], [0, c + e, 1, 0]] : [[0, 0, 1, 0]]), P = (p, h) => [p[0], h, -p[1]], cosC = Math.cos(crease * RAD);
  outer = ccw(outer); holes = holes.map((h) => ccw(h).reverse()); const rows = [...edge(c).map(([d, z, a, b]) => ({ d, h: y1 - z, a, b })), ...edge(cb).reverse().map(([d, z, a, b]) => ({ d, h: y0 + z, a, b: -b }))];
  const cap = (d, h, up) => { const [p, t] = cutup(stitch(d ? inset(outer, d) : outer, holes.map((q) => (d ? inset(q, d) : q)))), n = [0, up, 0]; for (let i = 0; i < t.length; i += 3) { const a = p[t[i]], b = p[t[i + (up > 0 ? 1 : 2)]], k = p[t[i + (up > 0 ? 2 : 1)]]; g.tri(P(a.src || a, h), P(b.src || b, h), P(k.src || k, h), n, n, n, a, b, k); } };
  cap(rows[0].d, y1, 1); cap(rows.at(-1).d, y0, -1);
  for (const r of [outer, ...holes]) { const N = r.length, en = r.map((a, i) => { const b = r[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; }), lay = rows.map((w) => (w.d ? inset(r, w.d) : r)); let run = 0;
    const vn = (i, k) => { const a = en[(i + N - 1) % N], b = en[i]; if (a[0] * b[0] + a[1] * b[1] < cosC) return en[k]; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, nn = (w, m) => [m[0] * w.a, w.b, -m[1] * w.a];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, m0 = vn(i, i), m1 = vn(j, i), l = Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1]);
      for (let k = 0; k + 1 < rows.length; k++) { const A = rows[k], B = rows[k + 1]; g.quad(P(lay[k][i], A.h), P(lay[k + 1][i], B.h), P(lay[k + 1][j], B.h), P(lay[k][j], A.h), nn(A, m0), nn(B, m0), nn(B, m1), nn(A, m1), [run, A.h], [run, B.h], [run + l, B.h], [run + l, A.h]); } run += l; } }
  return g;
}
const plate = (f, R, st, y0, y1, o) => join(...contour(f, R, st).map((q) => slab(q.o, q.h, y0, y1, o)));

// ════════ 二、零件：齿轮、螺丝、宝石、轴 ════════
// 渐开线齿轮的轮廓。N 齿数，m 模数；back 是留给对方的齿侧空隙
function gear(N, m, { add = 0.95, ded = 1.25, back = 0.06, pa = 20 } = {}) {
  const r = N * m / 2, a = pa * RAD, rb = r * Math.cos(a), ra = r + add * m, rf = r - ded * m, inv = (x) => Math.tan(x) - x, half = Math.PI / (2 * N) * (1 - back), th = (q) => half + inv(a) - inv(Math.acos(Math.min(1, rb / q))), p = [], lo = Math.max(rb, rf + 0.1 * m), K = 4;
  for (let i = 0; i < N; i++) { const c = i * TAU / N, put = (q, d) => p.push([q * Math.cos(c + d), q * Math.sin(c + d)]); put(rf, -th(lo) - 0.12 / N); for (let k = 0; k <= K; k++) { const q = mix(lo, ra, k / K); put(q, -th(q)); } for (let k = K; k >= 0; k--) { const q = mix(lo, ra, k / K); put(q, th(q)); } put(rf, th(lo) + 0.12 / N); }
  return p;
}
// 两轮相位：1 号轮（N1 齿，转角 a1）朝 psi 方向咬住 2 号轮（N2 齿），求 2 号轮的转角
const mesh = (N1, a1, psi, N2) => psi + Math.PI - TAU / N2 * (0.5 - (psi - a1) * N1 / TAU);
const spin = (p, a) => p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
// 带轮辐的齿轮：k 根轮辐，窗口从 ri 到 ro，轮辐半宽 w0（近轴）到 w1（近边）
function windows(k, ri, ro, w0, w1, round = 0.5, st = 0.05) {
  const h = Math.PI / k, f = And(round, (p) => Math.hypot(...p) - ro, (p) => ri - Math.hypot(...p), ...[1, -1].map((s) => (p) => { const x = p[0] * Math.cos(h) + s * p[1] * Math.sin(h), y = s * p[1] * Math.cos(h) - p[0] * Math.sin(h); return y + mix(w0, w1, clamp((x - ri) / (ro - ri))); }));
  const w = contour(f, ro + 0.1, st, 0.001)[0].o; return Array.from({ length: k }, (_, i) => spin(w, i * TAU / k));
}
const wheel = (N, m, y0, y1, { k = 5, ri, ro, w0 = 0.3, w1 = 0.2, hole = 0.3, c = 0.045 }) => slab(gear(N, m), [circle(hole, 32), ...windows(k, ri, ro, w0, w1)], y0, y1, { c, e: c * 0.25 });
const ring = (r0, r1, y0, y1, c, n = 128) => lathe([[r0 + c, y0], [r1 - c, y0], [r1, y0 + c], [r1, y1 - c], [r1 - c, y1], [r0 + c, y1], [r0, y1 - c], [r0, y0 + c]], n, { closed: true });
const disc = (r, y0, y1, c, n = 64) => lathe([[0, y0], [r - c, y0], [r, y0 + c], [r, y1 - c], [r - c, y1], [0, y1]], n);
const turn = (list, n = 40) => lathe([[0, list[0][1]], ...list, [0, list.at(-1)[1]]], n);                             // 车出来的轴：[半径, 高度]…
const jewel = (R, y0, y1) => lathe([[R * 0.2, y0], [R - 0.05, y0], [R, y0 + 0.05], [R, y1 - 0.06], [R - 0.06, y1], [R * 0.62, y1], [R * 0.5, y1 - 0.03], [R * 0.32, y1 - R * 0.28], [R * 0.2, y1 - R * 0.34]], 48, { closed: true, crease: 30 });   // 中间有油槽和孔的宝石轴承
// 螺丝：头底在 y=0；头上一道槽，边缘倒角；杆上是真的螺纹
function screw(r, h, L = 1.6) {
  const w = r * 0.13, d = h * 0.55, g = join(plate(And(0.01, C(0, 0, r), (p) => w - Math.abs(p[1])), r * 1.1, r / 26, h - d, h, { c: r * 0.13, cb: 0, e: r * 0.04 }), disc(r, 0, h - d, 0.01, 48));
  const rs = r * 0.55, pitch = 0.28; return g.add(sheet((u, v) => { const q = (v * L / pitch + u) % 1, k = rs * (1 - 0.2 * Math.abs(q * 2 - 1)) * (v > 0.96 ? 0.8 : 1); return [k * Math.cos(u * TAU), -v * L, -k * Math.sin(u * TAU)]; }, 28, Math.ceil(L / pitch * 6), { flip: true }));
}

// ════════ 三、擒纵：先在平面里推一遍，得到“摆到哪、叉在哪、轮在哪” ════════
// 平面里摆轮轴在原点，叉轴和擒纵轮轴在 +x 上。算的时候轮子逆时针转，摆进表里时镜像成顺时针。
const ESC = (() => {
  const Re = 1.5, D = 4, NT = 15, rho = 0.378, F = D - Re / Math.cos(30 * RAD), PH = 4.75 * RAD, AMP = 128 * RAD, rp = Re * Math.tan(30 * RAD), h0 = -0.035 + rp * PH, wp = 0.17, po = (r, a) => [r * Math.cos(a * RAD), r * Math.sin(a * RAD)];
  const tooth = [[Re - 0.4, -13.5], [Re - 0.17, -7.4], [Re * 1.02, -4.2], [Re, 0], [Re - 0.4, -5.5]], stone = [150, 210].map((b) => { const u = po(1, b), t = po(1, b + 90), at = (s, h) => [D + Re * u[0] + s * t[0] + h * u[0], Re * u[1] + s * t[1] + h * u[1]]; return { quad: [at(0, h0), at(wp, h0 - 0.06), at(wp, 0.62), at(0, 0.62)], tip: at(wp / 2, 0.3), far: at(wp / 2, 0.55) }; });
  const fork = (th) => { const x = Math.cos(th) < 0 ? PH : Math.min(PH, Math.abs(Math.atan(rho * Math.sin(th) / (F - rho * Math.cos(th))))); return -Math.sign(Math.sin(th)) * x; }, swing = (u) => AMP * Math.sin(TAU * u);
  const turnF = (p, a) => [F + (p[0] - F) * Math.cos(a) - p[1] * Math.sin(a), (p[0] - F) * Math.sin(a) + p[1] * Math.cos(a)], X = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const hit = (w, f) => stone.some((s, i) => { const q = s.quad.map((p) => turnF(p, f)), k = Math.round(((i ? 210 : 150) - w) / 24); for (let j = k - 1; j <= k + 1; j++) { const T = tooth.map(([r, a]) => { const p = po(r, a + w + j * 24); return [p[0] + D, p[1]]; }); if (T.some((p) => inside(p, q)) || q.some((p) => inside(p, T))) return true; for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) if (X(T[a], T[(a + 1) % 5], q[b], q[(b + 1) % 4])) return true; } return false; });
  const n = 960, tab = new Float32Array(n + 1); let w = 0; for (let i = 0; i <= n * 3; i++) { const f = fork(swing(i / n)); w += 0.7; for (let k = 0; k < 80 && hit(w, f); k++) w -= 0.05; if (i >= n * 2) tab[i - n * 2] = w; }
  const base = tab[0]; for (let i = 0; i <= n; i++) tab[i] -= base;
  const wheelAt = (u) => { const k = Math.floor(u), x = (u - k) * n, i = Math.min(n - 1, x | 0); return base + k * 24 + mix(tab[i], tab[i + 1], x - i); };            // 单位：度
  return { Re, D, F, NT, rho, AMP, tooth, stone, fork, swing, wheelAt, hit, po, turn: tab[n] };
})();

// ════════ 四、排布：轴心位置和传动比 ════════
// 发条盒 80 齿 → 中心轮轴 16；中心轮 60 → 三轮轴 20；三轮 60 → 四轮轴 20；四轮 60 → 陀飞轮框架外齿圈 120。左右对称两套
const O = [0, 0], T = [0, -7.4], mB = 0.13, mC = 0.125, mD = 0.107, mE = 0.09, flip = (p) => [-p[0], p[1]], dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const meet = (a, ra, b, rb, s) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(ra * ra - x * x) * s, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [a[0] + u[0] * x - u[1] * h, a[1] + u[1] * x + u[0] * h]; };
const W3 = [-5 * Math.cos(20 * RAD), -5 * Math.sin(20 * RAD)], W4 = meet(W3, 40 * mD, T, 90 * mE, -1), B = [-5.6, Math.sqrt((48 * mB) ** 2 - 5.6 ** 2)], IW = [0, B[1] + Math.sqrt((57 * 0.11) ** 2 - 5.6 ** 2)], KW = [0, IW[1] + 42.5 * 0.11], both = (p) => [p, flip(p)];

// ════════ 五、材料 ════════
const ST = 0, AU = 1, RB = 2, BL = 3, GL = 4, DK = 5;                                                               // 冷钢、玫瑰金、红宝石、烧蓝、蓝宝石镜、暗钢（表盘圈）
const POL = 0, PERL = 1, GEN = 2, CIRC = 3, SNAIL = 4, LINE = 5, FROST = 6, SWEEP = 7;                               // 顶面打磨：镜面、鱼鳞纹、日内瓦纹、圈纹、蜗形纹、直纹、喷砂、扫掠件按棱面分
const SURFACE = /* wgsl */`
fn scr(a: f32, b: f32, s: f32) -> f32 { return nz(vec3f(a, b, s)).a * 0.62 + nz(vec3f(a * 0.37 + 0.3, b * 0.6, s + 0.41)).a * 0.38 - 0.5; }   // 一道道的细划痕：a 横着丝，b 顺着丝
fn surface(h: Sf) -> Mat {
  var m = mat(h); let p = h.op; let fin = u32(h.u.x + 0.5); let r = max(length(p.xz), 1e-4); let cloud = nz(p * 0.11 + h.seed * 0.37);
  if (h.mat == 2u) { m.base = vec3f(0.92, 0.09, 0.13); m.trans = 0.86; m.ior = 1.76; m.rough = 0.0; m.absorb = vec3f(0.12, 2.3, 1.7); m.emit = vec3f(0.10, 0.002, 0.006); return m; }
  if (h.mat == 4u) { m.base = vec3f(1.0); m.trans = 1.0; m.ior = 1.13 - 0.06 * h.u.y; m.rough = 0.0; m.absorb = vec3f(0.004, 0.002, 0.002); return m; }
  m.metal = 1.0; m.rough = 0.075 + 0.05 * cloud.x;
  switch h.mat { case 1u: { m.base = vec3f(0.90, 0.535, 0.375); } case 3u: { m.base = mix(vec3f(0.016, 0.075, 0.26), vec3f(0.028, 0.062, 0.235), cloud.z) * (1.0 + h.u.y); } case 5u: { m.base = vec3f(0.085, 0.09, 0.10); } default: { m.base = vec3f(0.575, 0.595, 0.63); } }
  let up = abs(h.on.y); let tangent = vec3f(-p.z, 0.0, p.x) / r; let radial = vec3f(p.x, 0.0, p.z) / r;
  if (fin == 7u) {                                                       // 扫掠件（表耳、表链）：宽面拉丝，窄棱抛光
    let k = fract(h.uv.y) * 8.0; if ((u32(k) & 1u) == 0u) { let s = scr(k * 1.9, h.uv.x * 0.02, h.seed); m.rough = 0.27; m.an = 0.85; m.tg = h.tu; m.n = normalize(h.n + cross(h.n, h.tu) * s * 0.16); } return m; }
  if (up > 0.985 && fin > 0u) {                                          // 顶面、底面
    var tg = tangent; var g = vec3f(0.0); m.an = 0.8; m.rough = 0.23;
    if (fin == 1u) {                                                     // 鱼鳞纹：一个个小圆互相压着，后磨的压住先磨的
      let s = h.u.y; let q = p.xz / vec2f(s, s * 0.87); let c0 = floor(q); var best = -1e9; var d = vec2f(0); var id = 0.0;
      for (var j = -2; j < 3; j++) { for (var i = -2; i < 3; i++) { let c = c0 + vec2f(f32(i), f32(j)); let o = vec2f((c.x + 0.5 * abs(c.y % 2.0) + 0.5) * s, (c.y + 0.5) * s * 0.87); let e = p.xz - o; let k = c.y * 97.0 + c.x; if (length(e) < s * 0.74 && k > best) { best = k; d = e; id = h2(c); } } }
      let l = max(length(d), 1e-4); let w = vec3f(d.x, 0.0, d.y) / l; tg = vec3f(-w.z, 0.0, w.x); g = w * (l / s * 0.045 + scr(l * 2.0, id, id) * 0.12); m.rough = 0.24; m.an = 0.82; }
    else if (fin == 2u) {                                                // 日内瓦纹：一条条并排，每条里的丝是弯的，断面微微凹
      let a = h.u.z; let u = vec3f(cos(a), 0.0, -sin(a)); let v = vec3f(sin(a), 0.0, cos(a)); let x = dot(p, u) / h.u.y; let q = fract(x) - 0.5; let b = q * 1.5; tg = u * cos(b) + v * sin(b); let w = v * cos(b) - u * sin(b);
      let along = dot(p, v) - 0.45 * h.u.y * cos(q * 2.6); g = u * q * 0.105 + w * scr(along * 2.3, q * 0.1, floor(x) * 0.173) * 0.08; m.rough = 0.25; m.an = 0.8; }
    else if (fin == 3u) { g = radial * scr(r * 1.3, dot(radial, vec3f(0.09, 0.0, 0.05)), h.seed) * 0.17; }
    else if (fin == 4u) { let a = 0.95; tg = radial * cos(a) + tangent * sin(a); let w = tangent * cos(a) - radial * sin(a); let f = (atan2(p.z, p.x) - 1.4 * log(r)) / 6.2831853; g = w * (nz(vec3f(f * 14.0, r * 0.03, h.seed)).a * 0.62 + nz(vec3f(f * 5.0, r * 0.02, h.seed + 0.4)).a * 0.38 - 0.5) * 0.26; m.rough = 0.2; m.an = 0.85; }
    else if (fin == 5u) { let a = h.u.z; let u = vec3f(cos(a), 0.0, -sin(a)); let v = vec3f(sin(a), 0.0, cos(a)); tg = u; g = v * scr(dot(p, v) * 1.5, dot(p, u) * 0.02, h.seed) * 0.17 - vec3f(p.x, 0.0, p.z) * h.u.y; }   // u.y：面微微鼓起，反光才有深浅
    else { let q = nz(p * 0.9).xyz - 0.5; g = vec3f(q.x, 0.0, q.z) * 0.5; m.rough = 0.42; m.an = 0.0; }
    m.tg = odir(h, tg); m.n = bump(h, g);
  } else if (up < 0.2 && h.u.w > 0.5) {                                  // 侧面：横着拉丝；倒角留给镜面
    m.rough = 0.24; m.an = 0.8; let t = normalize(cross(h.on, vec3f(0.0, 1.0, 0.0))); m.tg = odir(h, t); m.n = bump(h, vec3f(0.0, 1.0, 0.0) * scr(p.y * 1.7, dot(p, t) * 0.02, h.seed) * 0.16); }
  return m; }`;
const SKY = 'fn sky(d: vec3f, b: i32) -> vec3f { if (b == 0) { return P(0u).xyz * (0.35 + 0.65 * smoothstep(0.72, 1.0, dot(d, P(1u).xyz))); } return vec3f(0.0075, 0.0085, 0.0105) * (0.6 + 0.8 * smoothstep(-0.5, 1.0, d.y)); }';

// ════════ 六、造出全部零件，登记“哪一层、什么材料、怎么放” ════════
const SPRINGS = 72, parts = []; let P, hair = [];
const at = (p, a = 0, h = 0) => M.mul2(M.move(p[0], h, -p[1]), M.ry(a));
const put = (layer, geo, mat, m = M.id(), u = [0, 0, 0, 0], x = {}) => { const id = typeof geo === 'number' ? geo : P.mesh(geo); parts.push({ layer, mesh: id, mat, m, u, seed: (parts.length * 0.618) % 1, ...x }); return id; };

function build() {
  // —— 主夹板：底板打鱼鳞纹，上面高出一层“地台”拉日内瓦纹，轮子各有各的凹坑 ——
  const spokes = [90, 210, 330].map((a) => Cap(T, [T[0] + 6.4 * Math.cos(a * RAD), T[1] + 6.4 * Math.sin(a * RAD)], 0.75, 0.6)), pins = [29, 90, 151, 198, 236, 304, 342].map((a) => [14 * Math.cos(a * RAD), 14 * Math.sin(a * RAD)]);
  const base = Or(0.7, Cut(0.02, C(0, 0, 15.8), C(...T, 5.9), ...both(B).map((b) => C(...b, 5.15))), C(...T, 2.5), ...spokes);
  put('plate', plate(Cut(0.02, base, C(...T, 0.5), ...pins.map((p) => C(...p, 0.32))), 16, 0.13, -1.6, -0.5, { c: 0.12 }), ST, undefined, [PERL, 0.78, 0, 1]);
  const land = Cut(0.7, C(0, 0, 15.45), C(...T, 6.2), ...both(B).map((b) => C(...b, 5.75)), C(0, 0, 4.4), ...both(W3).map((w) => C(...w, 3.75)), ...both(W4).map((w) => C(...w, 3.2)));
  put('plate', plate(Cut(0.02, land, ...pins.map((p) => C(...p, 0.72))), 16, 0.13, -0.5, 0, { c: 0.16, cb: 0 }), ST, undefined, [GEN, 1.3, 0.5, 1]);
  put('plate', disc(15.6, -2.0, -1.72, 0.08, 160), DK, undefined, [CIRC, 0, 0, 1]);
  const small = P.mesh(screw(0.6, 0.34, 1.4)), big = P.mesh(screw(0.95, 0.46, 2.0)), tiny = P.mesh(screw(0.3, 0.17, 0.7));
  pins.forEach((p, i) => put('plate', small, BL, at(p, i * 1.7, -0.36)));

  // —— 两个发条盒：齿圈、盒身、开窗的盖子、里面一圈圈发条 ——
  const bar = P.mesh(join(slab(gear(80, mB), [circle(4.75, 96)], 0.08, 0.5, { c: 0.05 }), lathe([[4.85, -0.9], [4.98, -0.77], [4.98, 0.07], [4.7, 0.07], [4.7, -0.62], [0.9, -0.62], [0.9, -0.9]], 128, { closed: true })));
  const lid = P.mesh(slab(circle(4.72, 128), [circle(0.75, 40), ...windows(6, 1.55, 4.1, 0.34, 0.26, 0.7)], 0.5, 0.74, { c: 0.09 }));
  const coil = (r0, r1, n, w, h, y) => tube(Array.from({ length: n * 40 + 1 }, (_, i) => { const a = i / 40 * TAU, r = mix(r0, r1, i / (n * 40)); return [r * Math.cos(a), y, -r * Math.sin(a)]; }), 1, { up: [0, 1, 0], sec: [[-h / 2, -w / 2], [h / 2, -w / 2], [h / 2, w / 2], [-h / 2, w / 2]] });
  const main = P.mesh(join(coil(2.7, 4.55, 9, 0.11, 0.85, -0.05), coil(0.95, 1.6, 4, 0.11, 0.85, -0.05), coil(1.6, 2.7, 1, 0.11, 0.85, -0.05))), arb = P.mesh(turn([[0.45, -1.3], [0.45, -0.95], [0.8, -0.9], [0.8, 0.78], [0.52, 0.82], [0.52, 2.2]]));
  both(B).forEach((b, i) => { const k = (s) => at(b, s.barrel[i]); put('barrel', bar, AU, k, [CIRC, 0, 0, 1]); put('barrel', lid, AU, k, [CIRC, 0, 0, 0]); put('barrel', main, ST, k); put('barrel', arb, ST, at(b)); });

  // —— 轮系：中心轮、左右各一个三轮和四轮，都带自己的齿轴 ——
  const leaf = (N, m, y0, y1) => slab(gear(N, m, { add: 0.8, back: 0.1 }), [], y0, y1, { c: 0.05 });
  put('train', wheel(60, mC, 1.55, 1.82, { ri: 1.25, ro: 3.2, w0: 0.24, w1: 0.17 }), AU, (s) => at(O, s.center), [CIRC, 0, 0, 0]);
  put('train', join(leaf(16, mB, -0.05, 0.75), turn([[0.2, -1.2], [0.2, -0.4], [0.55, -0.38], [0.55, 1.5], [0.85, 1.52], [0.85, 2.0], [0.5, 2.02], [0.5, 2.1], [0.24, 2.12], [0.24, 3.1]])), ST, (s) => at(O, s.center));
  const w3 = P.mesh(wheel(60, mD, 0.84, 1.03, { ri: 1.2, ro: 2.75, w0: 0.22, w1: 0.16 })), p3 = P.mesh(join(leaf(20, mC, 1.38, 1.98), turn([[0.14, -0.45], [0.14, 0.4], [0.4, 0.42], [0.4, 0.8], [0.75, 0.82], [0.75, 1.36], [0.5, 1.38], [0.5, 2.02], [0.16, 2.06], [0.16, 2.8]])));
  const w4 = P.mesh(wheel(60, mE, 1.52, 1.72, { ri: 0.95, ro: 2.28, w0: 0.2, w1: 0.14 })), p4 = P.mesh(join(leaf(20, mD, 0.76, 1.3), turn([[0.14, -0.45], [0.14, 0.3], [0.4, 0.32], [0.4, 0.74], [0.6, 0.76], [0.6, 1.5], [0.7, 1.52], [0.7, 1.86], [0.4, 1.9], [0.15, 1.94], [0.15, 2.8]])));
  both(W3).forEach((w, i) => { put('train', w3, AU, (s) => at(w, s.third[i]), [CIRC, 0, 0, 0]); put('train', p3, ST, (s) => at(w, s.third[i])); });
  both(W4).forEach((w, i) => { put('train', w4, AU, (s) => at(w, s.fourth[i]), [CIRC, 0, 0, 0]); put('train', p4, ST, (s) => at(w, s.pinion[i])); });

  // —— 桥板：上面一块压住发条盒，下面一块“人”字形压住轮系。每个轴孔镶宝石、金套筒 ——
  const foot = [-10.95, -5.3], ear = [-10.6, 1.25], ear2 = [-4.2, 10.6];
  const arch = Cut(0.8, C(0, 0, 13.05), C(0, 0, 4.35), ...both(W3).map((w) => C(...w, 3.42)), ...both(W4).map((w) => C(...w, 3.05)), C(0, -26, 25.4), ...both(foot).map((w) => C(...w, 2.0)));
  const holes1 = [...both(ear), ...both(ear2)], win = [Arc(B, 4.4, 84, 158, 0.5), Arc(flip(B), 4.4, 22, 96, 0.5)];
  put('bridge', plate(Cut(0.02, arch, ...holes1.map((p) => C(...p, 0.98)), ...win, ...both(B).map((b) => C(...b, 0.62))), 13.4, 0.11, 1.08, 2.12, { c: 0.15, cb: 0.06 }), ST, undefined, [GEN, 1.3, 0.5, 1]);
  const vee = Cut(0.5, Or(1.6, ...both(W3).map((w) => Cap(O, w, 1.45, 1.25)), ...both(W3).map((w) => Cap(w, w === W3 ? W4 : flip(W4), 1.25, 1.2)), ...both(foot).map((f, i) => Cap(i ? flip(W4) : W4, f, 1.2, 1.4))), C(...T, 5.75), ...both(B).map((b) => C(...b, 3.6)));
  put('bridge', plate(Cut(0.02, vee, ...both(foot).map((p) => C(...p, 0.98)), C(0, 0, 0.62), ...both(W3).map((p) => C(...p, 0.62)), ...both(W4).map((p) => C(...p, 0.62))), 13.4, 0.1, 2.2, 3.0, { c: 0.17, cb: 0.06 }), ST, undefined, [GEN, 1.3, 0.5, 1]);
  const plug = P.mesh(ring(0.56, 1.0, 1.08, 1.7, 0.03, 48)), post = P.mesh(ring(0.56, 0.9, 0.0, 2.62, 0.05, 48)), jw = P.mesh(jewel(0.46, 2.5, 2.98)), cup = P.mesh(ring(0.45, 0.76, 2.45, 3.07, 0.06, 64));
  holes1.forEach((p, i) => { put('bridge', plug, ST, at(p), [CIRC, 0, 0, 1]); put('screw', big, BL, at(p, 0.6 + i * 1.3, 1.7), undefined, { n: i }); });
  both(foot).forEach((p, i) => { put('bridge', post, ST, at(p), [CIRC, 0, 0, 1]); put('screw', big, BL, at(p, 2 + i, 2.62), undefined, { n: 4 + i }); });
  [O, ...both(W3), ...both(W4)].forEach((w, i) => { put('bridge', jw, RB, at(w)); put('bridge', cup, AU, at(w), [POL, 0, 0, 0]); for (let k = 0; k < 3; k++) { const a = (i ? 0.5 : 1.2) + k * TAU / 3; put('screw', tiny, BL, at([w[0] + 0.98 * Math.cos(a), w[1] + 0.98 * Math.sin(a)], a * 3, 2.93), undefined, { n: 6 + i + k * 0.3 }); } });

  // —— 上条轮：两个大棘轮、一个过轮、一个小冠轮，蜗形纹 ——
  const rat = P.mesh(slab(gear(60, 0.11, { add: 0.8 }), [circle(0.5, 4, 0, 0, 0.4)], 2.22, 2.6, { c: 0.1 })), idl = slab(gear(54, 0.11, { add: 0.8 }), [circle(1.15, 64)], 2.22, 2.6, { c: 0.1 }), crw = slab(gear(31, 0.11, { add: 0.8 }), [circle(0.6, 48)], 2.22, 2.6, { c: 0.09 });
  const aR = both(B).map((b, i) => (i ? 0.3 : 0.1)), aI = mesh(60, aR[0], dir(B, IW), 54), aK = mesh(54, aI, Math.PI / 2, 31); aR[1] = mesh(54, aI, dir(IW, flip(B)), 60);
  both(B).forEach((b, i) => { put('wind', rat, ST, at(b, aR[i]), [SNAIL, 0, 0, 0]); put('screw', big, BL, at(b, 0.9 + i, 2.6), undefined, { n: 9 + i }); put('wind', ring(0.62, 1.25, 2.6, 2.72, 0.05, 64), AU, at(b), [CIRC, 0, 0, 0]); });
  put('wind', idl, ST, at(IW, aI), [SNAIL, 0, 0, 0]); put('wind', disc(1.12, 2.1, 2.7, 0.1, 64), AU, at(IW), [CIRC, 0, 0, 0]); for (let k = 0; k < 3; k++) put('screw', tiny, BL, at([IW[0] + 0.62 * Math.cos(k * TAU / 3 + 0.5), IW[1] + 0.62 * Math.sin(k * TAU / 3 + 0.5)], k, 2.66), undefined, { n: 10 + k * 0.3 });
  put('wind', crw, ST, at(KW, aK), [SNAIL, 0, 0, 0]); put('screw', small, BL, at(KW, 0.4, 2.56), undefined, { n: 11 });

  // —— 走时轮：分轮套、跨轮、时轮 ——
  const MW = [0, 24 * 0.13];
  put('motion', join(slab(gear(12, 0.13, { add: 0.8, back: 0.1 }), [], 3.12, 3.42, { c: 0.04 }), turn([[0.55, 3.0], [0.55, 4.6], [0.42, 4.65], [0.42, 5.6]])), ST, (s) => at(O, s.min)); put('motion', wheel(36, 0.13, 3.14, 3.34, { k: 4, ri: 0.85, ro: 1.9, w0: 0.2, w1: 0.15 }), AU, (s) => at(MW, mesh(12, s.min, Math.PI / 2, 36)), [CIRC, 0, 0, 0]);
  put('motion', join(slab(gear(12, 0.104, { add: 0.8, back: 0.1 }), [], 3.34, 3.78, { c: 0.03 }), turn([[0.2, 2.9], [0.2, 4.0]])), ST, (s) => at(MW, mesh(12, s.min, Math.PI / 2, 36))); put('motion', wheel(48, 0.104, 3.54, 3.74, { k: 5, ri: 1.1, ro: 2.05, w0: 0.18, w1: 0.13, hole: 0.6 }), AU, (s) => at(O, mesh(12, mesh(12, s.min, Math.PI / 2, 36), -Math.PI / 2, 48)), [CIRC, 0, 0, 0]);
  put('motion', ring(0.6, 0.95, 3.45, 4.75, 0.05, 48), AU, at(O));

  // —— 陀飞轮：固定轮不动，框架带着擒纵轮、叉、摆轮、游丝一起绕它走。下面全是框架自己的坐标 ——
  const { Re, D, F, tooth, stone: st, po, rho } = ESC, mir = (p) => [p[0], -p[1]], cage = (p, a) => (s) => M.mul2(at(T, s.cage), at(p, typeof a === 'function' ? a(s) : a || 0)), pil = [60, 180, 300].map((a) => po(4.86, a));
  put('tourb', join(slab(gear(72, 8 / 84, { add: 0.8 }), [circle(2.55, 64)], 1.12, 1.33, { c: 0.04 }), ring(1.9, 2.7, -0.45, 1.13, 0.08, 96)), AU, at(T), [CIRC, 0, 0, 0]);
  put('tourb', slab(gear(120, mE), contour(Cut(0.5, C(0, 0, 4.62), C(0, 0, 0.95), ...pil.map((p) => Cap(O, p, 0.42, 0.3))), 4.8, 0.07).map((q) => q.o), 1.5, 1.75, { c: 0.07 }), ST, cage(O), [CIRC, 0, 0, 0]);
  const spider = Cut(0.25, Or(1.0, C(0, 0, 1.0), ...pil.map((p) => Cap(O, p, 0.52, 0.3)), ...pil.map((p) => C(...p, 0.55))), ...pil.map((p) => Cap([p[0] * 0.3, p[1] * 0.3], [p[0] * 0.76, p[1] * 0.76], 0.17, 0.1)));
  put('tourb', plate(Cut(0.01, spider, C(0, 0, 0.6), ...pil.map((p) => C(...p, 0.36))), 5.6, 0.06, 4.2, 4.5, { c: 0.1, e: 0.02 }), ST, cage(O), [POL, 0, 0, 0]);
  const post2 = P.mesh(turn([[0.42, 1.74], [0.42, 2.0], [0.27, 2.15], [0.2, 2.6], [0.2, 3.4], [0.27, 3.85], [0.42, 4.0], [0.42, 4.2]])), pscr = P.mesh(screw(0.34, 0.2, 0.6)); pil.forEach((p, i) => { put('tourb', post2, ST, cage(p)); put('tourb', pscr, BL, cage(p, i * 1.1), undefined, { up: 4.36 }); });
  put('tourb', jewel(0.42, 4.2, 4.56), RB, cage(O)); put('tourb', ring(0.41, 0.62, 4.16, 4.64, 0.05, 64), AU, cage(O));
  // 擒纵轮、它的齿轴和小夹板
  const ew = Array.from({ length: 15 }, (_, i) => tooth.map(([r, a]) => mir(po(r, a + i * 24)))).flat();
  put('tourb', slab(ew, [circle(0.2, 24), ...Array.from({ length: 5 }, (_, i) => contour(And(0.2, C(0, 0, 0.86), (p) => 0.36 - Math.hypot(...p), ...[1, -1].map((s) => (p) => s * p[1] * Math.cos(36 * RAD) - p[0] * Math.sin(36 * RAD) + 0.075)), 1, 0.03, 0.0008)[0].o).map((w, i) => spin(w, i * TAU / 5))], 2.24, 2.4, { c: 0.025 }), ST, cage([D, 0], (s) => -s.esc), [CIRC, 0, 0, 0]);
  put('tourb', join(slab(gear(12, 8 / 84, { add: 0.8, back: 0.1 }), [], 1.08, 1.45, { c: 0.03 }), turn([[0.09, 0.9], [0.09, 1.05], [0.3, 1.07], [0.3, 1.5], [0.22, 1.55], [0.22, 2.15], [0.3, 2.18], [0.3, 2.5], [0.1, 2.54], [0.1, 2.9]])), ST, cage([D, 0], (s) => mesh(72, -s.cage, 0, 12)));
  const ck = [[D, 0], pil[0]], cock = Cut(0.01, Or(0.6, Cap(ck[0], ck[1], 0.42, 0.34), C(...ck[0], 0.5)), C(D, 0, 0.27), C(...pil[0], 0.3)); put('tourb', plate(cock, 5.6, 0.05, 2.66, 2.88, { c: 0.06 }), ST, cage(O), [LINE, 0, 1.2, 0]);
  const jt = P.mesh(jewel(0.27, 2.66, 2.92)); put('tourb', jt, RB, cage([D, 0])); put('tourb', ring(0.26, 0.37, 2.64, 2.95, 0.03, 48), AU, cage([D, 0]));
  // 叉：叉头有口、两边有角，另一头夹着两块红宝石叉瓦
  const L = F - rho, forkF = Cut(0.02, Or(0.22, C(0, 0, 0.3), Cap([0, 0], [-L + 0.32, 0], 0.17, 0.12), Cap([-L + 0.35, 0], [-L + 0.02, 0.2], 0.1, 0.055), Cap([-L + 0.35, 0], [-L + 0.02, -0.2], 0.1, 0.055), ...st.map((s) => Cap([0, 0], mir([s.far[0] - F, s.far[1]]), 0.17, 0.19))), Cap([-L - 0.3, 0], [-L + 0.22, 0], 0.078), ...st.map((s) => Poly(s.quad.map((p) => mir([p[0] - F, p[1]])))));
  put('tourb', plate(forkF, 2.4, 0.03, 2.22, 2.42, { c: 0.035 }), ST, cage([F, 0], (s) => -s.fork), [LINE, 0, 0, 0]);
  st.forEach((s) => put('tourb', slab(s.quad.map((p) => mir([p[0] - F, p[1]])), [], 2.16, 2.48, { c: 0.02 }), RB, cage([F, 0], (s) => -s.fork))); put('tourb', turn([[0.07, 1.8], [0.07, 2.1], [0.16, 2.12], [0.16, 2.5], [0.07, 2.54], [0.07, 2.75]]), ST, cage([F, 0]));
  // 摆轮：金圈、三根辐、一圈调速砝码；轴、圆盘、红宝石冲击钉
  const bal = Or(0.25, (p) => Math.abs(Math.hypot(...p) - 2.93) - 0.2, C(0, 0, 0.55), ...[90, 210, 330].map((a) => Cap(O, po(2.9, a), 0.2, 0.14)));
  put('tourb', plate(Cut(0.01, bal, C(0, 0, 0.2)), 3.3, 0.05, 2.98, 3.2, { c: 0.05 }), AU, cage(O, (s) => -s.bal), [CIRC, 0, 0, 0]); put('tourb', ring(2.72, 3.14, 2.86, 3.36, 0.06, 160), AU, cage(O, (s) => -s.bal), [CIRC, 0, 0, 1]);
  const wt = P.mesh(join([lathe([[0, 0], [0.09, 0], [0.09, 0.1], [0.17, 0.11], [0.19, 0.13], [0.19, 0.3], [0.17, 0.32], [0, 0.32]], 28), M.rz(-Math.PI / 2)])); for (let k = 0; k < 12; k++) if (k % 4) put('tourb', wt, AU, (s) => M.mul(at(T, s.cage), M.ry(-s.bal + (k * 30 + 30) * RAD), M.move(3.1, 3.11, 0)));
  put('tourb', turn([[0.08, 1.75], [0.08, 2.0], [0.2, 2.05], [0.2, 2.5], [0.52, 2.52], [0.52, 2.64], [0.25, 2.66], [0.25, 2.96], [0.32, 2.98], [0.32, 3.5], [0.44, 3.52], [0.44, 3.86], [0.2, 3.9], [0.08, 3.95], [0.08, 4.4]]), ST, cage(O, (s) => -s.bal)); put('tourb', slab(contour(And(0.02, C(rho, 0, 0.07), (p) => p[0] - rho - 0.03), 0.6, 0.012, 0.0005)[0].o, [], 2.2, 2.54, { c: 0.012 }), RB, cage(O, (s) => -s.bal));
  // 游丝：里端跟着轴转，外端钉死；转多少，圈就松紧多少。预先造好一组形状，按摆角挑
  const turns = 10.6, end = turns * TAU, r0 = 0.45, r1 = 2.12; for (let k = 0; k < SPRINGS; k++) { const th = mix(-1, 1, k / (SPRINGS - 1)) * ESC.AMP, b = (r0 + r1) / 2 * (end / (end - th) - 1) * Math.PI / (2 * (r1 - r0)) * 2.0, n = 420;
    hair.push(P.mesh(tube(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = mix(th, end, u), r = r0 + (r1 - r0) * (u + b * Math.sin(Math.PI * u)); return [r * Math.cos(a), 3.68, r * Math.sin(a)]; }), 1, { up: [0, 1, 0], sec: [[-0.115, -0.02], [0.115, -0.02], [0.115, 0.02], [-0.115, 0.02]] }))); }
  put('tourb', 0, BL, cage(O), [CIRC, 1.2, 0, 0], { hair: true });
  const se = mir(po(r1, turns * 360)); put('tourb', slab(contour(Poly([[-0.2, -0.16], [0.2, -0.16], [0.2, 0.16], [-0.2, 0.16]]), 0.4, 0.03)[0].o, [], 3.5, 4.25, { c: 0.04 }), ST, cage([se[0] * 1.02, se[1] * 1.02], Math.atan2(se[1], se[0])));

  // —— 表盘圈：暗钢圈纹，十二根金时标，六十道分刻度，四根立柱 ——
  put('dial', ring(13.3, 16.35, 3.62, 4.05, 0.13, 240), DK, undefined, [CIRC, 0, 0, 1]); put('dial', ring(13.12, 13.42, 3.7, 4.16, 0.07, 240), AU, undefined, [CIRC, 0, 0, 0]);
  const bat = (w, l, h, c) => slab([[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], [], 4.03, 4.05 + h, { c, cb: 0.01, e: c * 0.1 }), b1 = P.mesh(bat(0.62, 1.9, 0.45, 0.19)), b2 = P.mesh(bat(0.13, 0.62, 0.05, 0.015)), leg = P.mesh(turn([[0.55, 0], [0.55, 0.3], [0.42, 0.4], [0.42, 3.3], [0.55, 3.4], [0.55, 3.64]]));
  for (let k = 0; k < 60; k++) { const a = -k * 6 * RAD, R = (r, x = 0) => M.mul(M.ry(a), M.move(x, 0, -r)); if (k % 5 === 0) (k ? [0] : [-0.5, 0.5]).forEach((x) => put('dial', b1, AU, R(14.75, x))); else put('dial', b2, ST, R(15.6), [LINE, 0, Math.PI / 2, 0]); }
  [48, 132, 222, 318].forEach((a) => { const p = po(14.35, a); put('dial', leg, ST, at(p)); });

  // —— 指针：镂空剑形，宽倒角 ——
  const hand = (len, w, y, hub, r) => plate(Cut(0.02, Or(0.5, C(0, 0, r), Poly([[-w * 0.42, 0], [w * 0.42, 0], [w / 2, len * 0.66], [0, len], [-w / 2, len * 0.66]]), Poly([[-w * 0.3, 0], [w * 0.3, 0], [w * 0.36, -len * 0.17], [-w * 0.36, -len * 0.17]])), C(0, 0, hub), Poly([[-w * 0.13, len * 0.2], [w * 0.13, len * 0.2], [w * 0.19, len * 0.6], [0, len * 0.72], [-w * 0.19, len * 0.6]])), len + 0.3, 0.045, y, y + 0.28, { c: 0.14, cb: 0.02, e: 0.02 });
  put('hour', hand(9.8, 1.5, 4.8, 0.5, 1.3), AU, (s) => at(O, s.hourA), [LINE, 0, Math.PI / 2, 0]); put('minute', hand(15.1, 1.25, 5.2, 0.4, 1.1), AU, (s) => at(O, s.minA), [LINE, 0, Math.PI / 2, 0]); put('minute', turn([[0.62, 5.35], [0.66, 5.4], [0.66, 5.62], [0.55, 5.72], [0.3, 5.76]], 48), AU, at(O));

  // —— 表壳：中壳、四个表耳、表冠；表圈；蓝宝石镜 ——
  put('case', lathe([[17.0, -2.7], [18.6, -3.1], [19.8, -2.2], [20.3, -1.7], [20.3, 4.02], [19.72, 4.6], [17.0, 4.6]], 240, { closed: true, crease: 20 }), ST, undefined, [CIRC, 0, 0, 1]); put('case', disc(18.2, -3.4, -2.6, 0.3, 200), ST, undefined, [CIRC, 0, 0, 1]);
  const lugP = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [0, 1.7 - 5.6 * u ** 2.2, mix(14.2, 24.4, u)]; }), lug = P.mesh(tube(lugP, (u) => (u > 0.97 ? mix(0.7, 0.58, (u - 0.97) / 0.03) : mix(1, 0.7, u)), { up: [1, 0, 0], sec: [[-1.7, -2.6], [1.7, -2.6], [2.2, -2.1], [2.2, 1.5], [1.15, 2.6], [-1.15, 2.6], [-2.2, 1.5], [-2.2, -2.1]] }));
  const link = (w, l) => P.mesh(slab([[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], [], -1.5, 1.5, { c: 0.42, e: 0.06 })), l1 = link(8.6, 5.9), l2 = link(5.35, 5.9);
  for (const z of [0, Math.PI]) { for (const x of [-1, 1]) put('case', lug, ST, M.mul(M.ry(z), M.move(12.5 * x, 0, 0)), [SWEEP, 0, 0, 0]);
    let a = 0.42, y = 0.1, d = 21.2; for (let i = 0; i < 9; i++) { const K = (x) => M.mul(M.ry(z), M.move(x, y, d), M.rx(a)); put('case', l1, ST, K(0), [LINE, 0.05, Math.PI / 2, 0]); for (const x of [-1, 1]) put('case', l2, ST, K(x * 7.15), [LINE, 0.05, Math.PI / 2, 0]); y -= Math.sin(a + 0.09) * 6.15; d += Math.cos(a + 0.09) * 6.15; a += 0.18; } }
  const flute = Array.from({ length: 26 * 10 }, (_, i) => { const a = i / 260 * TAU, r = 2.72 + 0.17 * Math.tanh(1.6 * Math.cos(a * 26) + 0.5); return [r * Math.cos(a), r * Math.sin(a)]; }), side = (h) => M.mul(M.move(h, 0.8, 0), M.rz(-Math.PI / 2));
  put('case', slab(flute, [], 0, 2.7, { c: 0.28 }), AU, side(21.0), [CIRC, 0, 0, 0]); put('case', turn([[1.6, 0], [1.6, 1.2]]), ST, side(20.0)); put('case', lathe([[0, 0], [1.25, 0], [1.25, 0.1], [0.9, 0.42], [0.45, 0.58], [0, 0.62]], 48, { crease: 60 }), RB, side(23.7));
  put('bezel', lathe([[17.35, 4.62], [19.2, 4.62], [19.3, 4.72], [19.3, 5.2], [19.12, 5.42], [18.2, 6.28], [17.9, 6.42], [17.55, 6.42], [17.35, 6.22]], 240, { closed: true, crease: 24 }), AU, undefined, [CIRC, 0, 0, 1]);
  put('bezel', lathe([[16.42, 4.12], [17.34, 4.12], [17.34, 6.1], [17.05, 6.1]], 240, { closed: true, crease: 20 }), DK);
  put('glass', lathe([[0, 6.15], [17.0, 6.15], [17.3, 6.3], [17.3, 6.72], [17.0, 7.0], [12, 7.16], [6, 7.25], [0, 7.28]], 240, { crease: 18 }), GL, undefined, undefined, { flag: 2 });
}

// ════════ 七、运动：全部只由时间算出 ════════
const BEAT = 1.0, LAND = 7.25;                                                                                      // 摆轮一来一回 1 秒；陀飞轮落座的时刻
// 每一层：开场时悬在哪、拉开后散到哪、什么时候开始合、什么时候到位
const MOVE = { plate: [8, -3, 5.3, 5.8], barrel: [10, 3, 5.45, 6.05], train: [12, 8.5, 5.6, 6.3], bridge: [26, 15, 5.75, 6.55], wind: [29.5, 19.5, 5.9, 6.75], screw: [33, 24, 6.0, 6.85], tourb: [40, 30, 6.3, LAND], motion: [56, 36.5, 6.4, 7.38], dial: [52.6, 40, 6.5, 7.5], hour: [58, 44.5, 6.7, 7.75], minute: [61, 47, 6.75, 7.88], case: [-14, -11, 7.35, 8.25], bezel: [72, 52, 7.45, 8.5], glass: [79, 57, 7.45, 8.5] };
const LOW = { bridge: 5, wind: 5, screw: 4 };                                                                       // 镜头往下钻之前，桥板低一点；钻过去的时候往上让开
const go = (x) => { const k = clamp(x); return k < 0.86 ? 0.965 * (1 - (1 - k / 0.86) ** 2.6) * sm(-0.05, 0.42, k) ** 0.7 : 0.965 + 0.035 * ((k - 0.86) / 0.14) ** 2; };   // 靠近时慢下来顶住，最后一下按到底
const lift = (name, t, n = 0) => { const [d0, d1, a, b] = MOVE[name], d = mix(d0, d1, sm(3.9, 5.3, t)) - (LOW[name] || 0) * (1 - sm(2.7, 3.25, t)), q = name === 'screw' ? n * 0.022 : 0; return (d + (name === 'screw' ? (n % 3) * 1.3 : 0)) * (1 - go((t - a - q) / (b - a))); };
function state(t) {
  const u = t / BEAT, th = ESC.swing(u), esc = ESC.wheelAt(u), cage = (-esc / 6 - 14) * RAD, free = Math.max(0, LAND - t), run = cage + (free < 0.8 ? 30 * free * free / 0.8 * RAD : (30 * free - 12) * RAD);   // 陀飞轮没落座之前，轮系没有东西管着，自己空转；咬上以后跟着擒纵一格一格走
  const fourth = both(W4).map((w) => mesh(120, run, dir(T, w), 60)), third = both(W3).map((w, i) => mesh(20, fourth[i], dir(i ? flip(W4) : W4, w), 60)), center = mesh(20, third[0], dir(W3, O), 60); third[1] = mesh(60, center, dir(O, flip(W3)), 20); const pinion = [fourth[0], mesh(60, third[1], dir(flip(W3), flip(W4)), 20)];   // 右边这一路绕了一圈回来，四轮的轮片和齿轴各按自己咬的那一对定相位
  const k = sm(7.9, 9.35, t), minA = -(60 + 360 * 1.35 * (k - 1)) * RAD, hourA = -(305 + 360 * 1.35 / 12 * (k - 1)) * RAD;
  return { bal: th, esc: esc * RAD, fork: ESC.fork(th), cage, fourth, pinion, third, center, barrel: both(B).map((b) => mesh(16, center, dir(O, b), 80)), min: minA, minA, hourA };
}

// ════════ 八、镜头和灯 ════════
// 每行：时刻｜看哪 x、高、y｜方位、仰角、距离、视角、侧倾｜光圈｜主条灯：左右位置、宽、亮｜辅光｜轮廓光
const CAM = [
  [0.0, 0.3, 43.9, -7.5, 66, 42, 40, 8.8, -10, 1.4, -0.42, 0.12, 9, 1.4, 6],
  [1.4, 1.7, 42.8, -8.4, 48, 32, 40, 9.2, -8, 1.05, -0.08, 0.12, 8, 1.4, 6],
  [2.12, 2.5, 42.3, -8.8, 36, 27, 40, 8.7, -5, 1.0, 0.18, 0.12, 6, 1.3, 6],
  [2.64, -1.6, 26, -6.5, 8, 32, 54, 19, 2, 0.75, -0.45, 0.1, 5, 1.1, 5.5],
  [3.12, -5.6, 14.0, -4.8, -18, 36, 47, 13.5, 5, 0.8, -0.6, 0.09, 8, 1.3, 6],
  [4.0, -4.4, 13.4, -1.7, -48, 34, 45, 12, 8, 0.85, -0.12, 0.07, 6, 1.0, 5.5],
  [4.5, -2.4, 13.8, 0.2, -58, 31, 54, 14, 2, 0.9, 0.4, 0.1, 7, 0.9, 5],
  [4.85, 0, 17, 0, -51, 26, 112, 18, -30, 0.8, 0.1, 0.14, 9, 1.2, 6],
  [5.25, 0, 22, 0, -41, 24, 175, 20, -61, 0.8, -0.1, 0.14, 9, 1.4, 6.5],
  [5.85, 0, 19.5, 0, -36, 26, 168, 19.6, -57, 0.8, -0.14, 0.15, 9, 1.4, 6.5],
  [6.7, 0, 10.5, 0, -27, 37, 158, 18, -38, 0.8, -0.2, 0.16, 9, 1.4, 6.5],
  [7.4, 0, 4.5, 0, -19, 51, 160, 15.8, -20, 0.8, -0.2, 0.16, 9, 1.4, 6],
  [8.3, 0, 1.6, 0, -16, 63, 168, 14.8, -12, 0.9, -0.2, 0.15, 10, 1.3, 5.5],
  [9.33, 0, 0.8, 0, -14, 67, 170, 14.6, -10, 0.9, 0.0, 0.1, 12, 1.2, 6],
  [10, 0, 0.8, 0, -14, 67, 170, 14.6, -10, 0.9, 0.0, 0.1, 12, 1.2, 6],
];
// 沿轨道取值：两点之间用不会冲过头的三次曲线，再在前后 0.16 秒里取平均，拐弯处就没有顿挫
const curve = (t, k) => { const n = CAM.length, T = (i) => CAM[i][0], Y = (i) => (k === 6 ? Math.log(CAM[i][k]) : CAM[i][k]); if (t <= T(0)) return Y(0); if (t >= T(n - 1)) return Y(n - 1); let i = 0; while (t > T(i + 1)) i++; const h = T(i + 1) - T(i), s = (j) => (Y(j + 1) - Y(j)) / (T(j + 1) - T(j)), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }, x = (t - T(i)) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * Y(i) + (x3 - 2 * x2 + x) * h * m(i) + (3 * x2 - 2 * x3) * Y(i + 1) + (x3 - x2) * h * m(i + 1); };
const track = (t, k) => { let s = 0; for (let i = -4; i <= 4; i++) s += curve(t + i * 0.04, k); return k === 6 ? Math.exp(s / 9) : s / 9; };
const camera = (t) => { const [ax, ay, az3, az, el, dist, fov, roll, ap, ...li] = CAM[0].slice(1).map((_, i) => track(t, i + 1)), at3 = [ax, ay, az3], a = az * RAD, e = el * RAD, tg = [at3[0], at3[1], -at3[2]], Z = [-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)], eye = tg.map((v, i) => v - Z[i] * dist); let X = V.norm(V.cross(Z, [0, 1, 0])), Y = V.cross(X, Z); const cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD); [X, Y] = [V.add(V.mul(X, cr), V.mul(Y, sr)), V.sub(V.mul(Y, cr), V.mul(X, sr))]; return { eye, X, Y, Z, foc: 1 / Math.tan(fov * RAD / 2), dist, aperture: ap, at: tg, li }; };
// 灯跟着镜头：先算“平放的金属面会照见哪个方向”，灯摆在那个方向附近，才有干净的亮带和暗带
function lights(c, t) {
  const R = [c.Z[0], -c.Z[1], c.Z[2]], side = V.norm(V.cross(R, [0, 1, 0])), up = V.cross(side, R), D = 120, [ka, kw, ki, fi, ri] = c.li, spot = (a, b, w, h, k, o = {}) => { const d = V.norm(V.add(V.add(R, V.mul(side, a)), V.mul(up, b))); return panel(V.add(c.at, V.mul(d, D)), c.at, w * D, h * D, k, { hide: true, soft: 0.3, up: o.v || up, ...o }); };
  const w = [1, 1.02, 1.07], L = (k) => w.map((v) => v * k);
  const g = (t - 8.55) / 0.85;                                           // 表镜合上以后，一条很窄很亮的灯从左滑到右，只在镜面和棱边上留一道光
  return [...(g > 0 && g < 1 ? [spot(mix(-0.62, 0.62, g), 0, 0.018, 2.2, L(130 * Math.sin(Math.PI * g)), { soft: 0.6 })] : []), spot(ka, 0.1, kw, 1.5, L(ki), { soft: 0.85 }), spot(ka + 0.8, 0.25, 0.7, 1.1, L(fi), { soft: 1 }), spot(-1.7, 0.2, 0.3, 1.6, L(ri)), spot(2.3, -0.1, 0.25, 1.5, L(ri * 1.15)), spot(-0.4, 2.6, 1.8, 0.3, L(ri * 0.7))];
}
const scene = (t) => { const s = state(t), items = [], k = clamp(Math.round((s.bal / ESC.AMP + 1) / 2 * (SPRINGS - 1)), 0, SPRINGS - 1), lay = {}; for (const n in MOVE) lay[n] = M.move(0, lift(n, t), 0);
  for (const p of parts) { let m = typeof p.m === 'function' ? p.m(s) : p.m; if (p.up) m = M.mul2(M.move(0, p.up, 0), m); if (p.layer === 'screw') { const y = lift('screw', t, p.n); m = M.mul(M.move(0, y, 0), m, M.ry(-Math.min(y, 1.6) * 9)); } else m = M.mul2(lay[p.layer], m); items.push({ mesh: p.hair ? hair[k] : p.mesh, m, mat: p.mat, seed: p.seed, u: p.mat === GL ? [0, Math.min(1, lift('glass', t) / 20), 0, 0] : p.u, flag: p.flag || 0 });   // 表镜镀了膜：散开时反光弱、透得过去，合上后留得住那道光
    }
  const c = camera(t); return { cam: c, items, lights: lights(c, t), params: [[0.010, 0.0115, 0.0145, 0], [...c.Z, 0]] }; };

export default { w: 1920, h: 1080, fps: 24, dur: 10, audio: { music: 'assets/声音.wav', musicGain: 0 },
  async load() { const t0 = performance.now(); P = await tracer({ surface: SURFACE, sky: SKY }); build(); P.build(); console.log(`零件实例 ${parts.length}，造好用了 ${((performance.now() - t0) / 1000).toFixed(1)} 秒`); },
  async draw(ctx, t) { await P.shoot(ctx, t, { spp: SPP, subs: +(Q.get('subs') || 32), shutter: 0.5 / 24, bounce: 9, clean: 0.7, scene, look: { exposure: 1, bloom: 0.07, vignette: 0.35, grain: 0.012, fringe: 0.002 } }); } };
