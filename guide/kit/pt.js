// 光线追踪：用显卡（WebGPU）逐条追光线，反射、折射、软影子、景深、间接光都是真的算出来的。慢，一帧几秒，换电影感。
// 用法见 示例/机芯。大致是：
//   const P = await tracer({ surface: `…WGSL…`, sky: `…WGSL…` });
//   const 齿轮 = P.mesh(geo); P.build();
//   await P.shoot(ctx, t, { spp, subs, shutter, scene: (tt) => ({ cam, items, lights, sun, fog, params }), look })
// 借用的公开算法（只用公式，代码自己写）：Owen 打乱的 Sobol 采样——Brent Burley 2020《Practical Hash-based Owen Scrambling》；GGX 可见法线采样——Dupuy 与 Benyoub 2023；
// 掠射与多次反射补偿——Turquin 2019；à-trous 降噪——Dammertz 等 2010；散列常数——Chris Wellons 的 hash-prospector（公有领域）；调色曲线 aces——Stephen Hill 的拟合（MIT）。

// ---------- 加速结构：把一堆盒子分成二叉树。每个节点 16 个数，装两个孩子的盒子 ----------
function tree(n, lo, hi, leaf) {
  const ord = new Uint32Array(n), cen = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ord[i] = i; for (let k = 0; k < 3; k++) cen[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) * 0.5; }
  let buf = new ArrayBuffer(Math.max(1, n) * 2 * 64), F = new Float32Array(buf), U = new Uint32Array(buf), used = 1; const B = 16, bn = new Uint32Array(B), bb = new Float64Array(B * 6), ra = new Float64Array(B);
  const bound = (a, b) => { const r = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]; for (let i = a; i < b; i++) { const j = ord[i] * 3; for (let k = 0; k < 3; k++) { if (lo[j + k] < r[k]) r[k] = lo[j + k]; if (hi[j + k] > r[3 + k]) r[3 + k] = hi[j + k]; } } return r; };
  const split = (a, b, box) => {
    const N = b - a; if (N <= 1) return -1; let c0 = [1e30, 1e30, 1e30], c1 = [-1e30, -1e30, -1e30]; for (let i = a; i < b; i++) { const j = ord[i] * 3; for (let k = 0; k < 3; k++) { const v = cen[j + k]; if (v < c0[k]) c0[k] = v; if (v > c1[k]) c1[k] = v; } }
    let best = 1e300, ax = -1, cut = 0; const half = (x, y, z) => x * y + y * z + z * x;
    for (let k = 0; k < 3; k++) { const w = c1[k] - c0[k]; if (w < 1e-12) continue; bn.fill(0); for (let i = 0; i < B; i++) { bb[i * 6] = bb[i * 6 + 1] = bb[i * 6 + 2] = 1e30; bb[i * 6 + 3] = bb[i * 6 + 4] = bb[i * 6 + 5] = -1e30; }
      const s = B / w * 0.99999; for (let i = a; i < b; i++) { const j = ord[i] * 3, q = ((cen[j + k] - c0[k]) * s) | 0, o = q * 6; bn[q]++; for (let m = 0; m < 3; m++) { if (lo[j + m] < bb[o + m]) bb[o + m] = lo[j + m]; if (hi[j + m] > bb[o + 3 + m]) bb[o + 3 + m] = hi[j + m]; } }
      let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30, c = 0; const grow = (o) => { if (bb[o] < x0) x0 = bb[o]; if (bb[o + 1] < y0) y0 = bb[o + 1]; if (bb[o + 2] < z0) z0 = bb[o + 2]; if (bb[o + 3] > x1) x1 = bb[o + 3]; if (bb[o + 4] > y1) y1 = bb[o + 4]; if (bb[o + 5] > z1) z1 = bb[o + 5]; };
      for (let i = B - 1; i > 0; i--) { c += bn[i]; grow(i * 6); ra[i] = c ? c * half(x1 - x0, y1 - y0, z1 - z0) : 0; }
      x0 = y0 = z0 = 1e30; x1 = y1 = z1 = -1e30; c = 0; for (let i = 0; i < B - 1; i++) { c += bn[i]; grow(i * 6); if (!c || c === N) continue; const q = c * half(x1 - x0, y1 - y0, z1 - z0) + ra[i + 1]; if (q < best) { best = q; ax = k; cut = i; } } }
    const area = half(box[3] - box[0], box[4] - box[1], box[5] - box[2]); if (N <= leaf && (ax < 0 || best >= area * (N - 0.5))) return -1; if (ax < 0) return a + (N >> 1);
    const s = B / (c1[ax] - c0[ax]) * 0.99999, o = c0[ax]; let i = a, j = b - 1; while (i <= j) { if ((((cen[ord[i] * 3 + ax] - o) * s) | 0) <= cut) i++; else { const t = ord[i]; ord[i] = ord[j]; ord[j--] = t; } } return i === a || i === b ? a + (N >> 1) : i;
  };
  const put = (o, r, idx, cnt) => { F[o] = r[0]; F[o + 1] = r[1]; F[o + 2] = r[2]; U[o + 3] = idx; F[o + 4] = r[3]; F[o + 5] = r[4]; F[o + 6] = r[5]; U[o + 7] = cnt; };
  const none = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30], all = bound(0, n), work = [[0, 0, n, all]];
  while (work.length) { const [node, a, b, box] = work.pop(), m = split(a, b, box), kids = m < 0 ? [[a, b]] : [[a, m], [m, b]]; if (m < 0) put(node * 16 + 8, none, 0, 0);
    kids.forEach(([x, y], i) => { const r = m < 0 ? box : bound(x, y), s = y - x <= leaf && split(x, y, r) < 0; if (s || m < 0) put(node * 16 + i * 8, r, x, y - x); else { const c = used++; put(node * 16 + i * 8, r, c, 0); work.push([c, x, y, r]); } }); }
  return { data: buf.slice(0, used * 64), used, ord, box: all };
}

const CORE = /* wgsl */`
struct Uni { v: array<vec4f, 96> }
@group(0) @binding(0) var<uniform> U: Uni;
@group(0) @binding(1) var<storage, read> TP: array<vec4f>;      // 三角形：点、两条边
@group(0) @binding(2) var<storage, read> TA: array<vec4f>;      // 三个法线，w 里依次是 u0 u1 u2；v 在 TP 的 w
@group(0) @binding(3) var<storage, read> BN: array<vec4u>;      // 零件里的树
@group(0) @binding(4) var<storage, read> TN: array<vec4u>;      // 场景的树
@group(0) @binding(5) var<storage, read> IN: array<vec4f>;      // 每件：世界到自身的矩阵三行、(树根, 材料, 种子, 标记)、自定四个数
@group(0) @binding(6) var<storage, read_write> ACC: array<vec4f>;
@group(0) @binding(7) var<storage, read_write> GB: array<vec4f>; // 固有色＋远近、法线＋糙度，降噪用
@group(0) @binding(8) var NT: texture_3d<f32>;
@group(0) @binding(9) var LS: sampler;
@group(0) @binding(10) var PIC: texture_2d<f32>;
const PI = 3.14159265359;
fn P(i: u32) -> vec4f { return U.v[10u + i]; }
fn now() -> f32 { return U.v[4].w; }
fn hash(x0: u32) -> u32 { var x = x0; x ^= x >> 16u; x *= 0x21f0aaadu; x ^= x >> 15u; x *= 0xd35a2d97u; x ^= x >> 15u; return x; }
fn h1(x: u32) -> f32 { return f32(hash(x) >> 8u) / 16777216.0; }
fn h2(p: vec2f) -> f32 { let i = vec2u(vec2i(floor(p)) + 32768); return h1((i.x * 73856093u) ^ (i.y * 19349663u)); }
fn h3(p: vec3f) -> f32 { let i = vec3u(vec3i(floor(p)) + 32768); return h1((i.x * 73856093u) ^ (i.y * 19349663u) ^ (i.z * 83492791u)); }
fn nz(p: vec3f) -> vec4f { return textureSampleLevel(NT, LS, p, 0.0); }   // 噪声，每 1 单位重复一次。r、b 云雾状，g 一团团，a 很细的颗粒；都在 0～1，平均约 0.5
fn pic(uv: vec2f) -> vec4f { return textureSampleLevel(PIC, LS, uv, 0.0); }

// ---- 取样 ----
var<private> sI: u32; var<private> sD: u32; var<private> sS: u32;
fn lk(a: u32, seed: u32) -> u32 { var x = a + seed; x ^= x * 0x6c50b47cu; x ^= x * 0xb82f1e52u; x ^= x * 0xc7afe638u; x ^= x * 0x8d22f6e6u; return x; }
fn owen(x: u32, s: u32) -> u32 { return reverseBits(lk(reverseBits(x), s)); }
fn rnd() -> vec2f { let s = hash(sS ^ (sD * 0x9e3779b9u)); sD++; let i = owen(sI, s); var r = 0u; var v = 0x80000000u; var k = i; loop { if (k == 0u) { break; } if ((k & 1u) != 0u) { r ^= v; } v ^= v >> 1u; k >>= 1u; }
  return min(vec2f(vec2u(owen(reverseBits(i), hash(s ^ 0x51ab3u)), owen(r, hash(s ^ 0x7f4a7u))) >> vec2u(8u)) / 16777216.0, vec2f(0.99999994)); }

// ---- 求交 ----
struct Hit { t: f32, u: f32, v: f32, tri: u32, ins: u32 }
fn slab(lo: vec3f, hi: vec3f, o: vec3f, inv: vec3f, tm: f32) -> f32 { let a = (lo - o) * inv; let b = (hi - o) * inv; let mn = min(a, b); let mx = max(a, b); let n = max(max(mn.x, mn.y), max(mn.z, 0.0)); let f = min(min(mx.x, mx.y), min(mx.z, tm)); return select(1e30, n, n <= f * 1.0000005); }
fn safe(d: vec3f) -> vec3f { return 1.0 / select(d, vec3f(1e-12), abs(d) < vec3f(1e-12)); }
fn tri(k: u32, o: vec3f, d: vec3f, ins: u32, flag: u32, h: ptr<function, Hit>) {
  let p0 = TP[k * 3u]; let e1 = TP[k * 3u + 1u]; let e2 = TP[k * 3u + 2u]; let q = cross(d, e2.xyz); let det = dot(e1.xyz, q); if (abs(det) < 1e-20) { return; } let f = 1.0 / det; let s = o - p0.xyz; let u = f * dot(s, q); if (u < 0.0 || u > 1.0) { return; }
  let r = cross(s, e1.xyz); let v = f * dot(d, r); if (v < 0.0 || u + v > 1.0) { return; } let t = f * dot(e2.xyz, r); if (t <= 0.0 || t >= (*h).t) { return; }
  if ((flag & 1u) != 0u) { let w = 1.0 - u - v; let uv = vec2f(TA[k * 3u].w, p0.w) * w + vec2f(TA[k * 3u + 1u].w, e1.w) * u + vec2f(TA[k * 3u + 2u].w, e2.w) * v; if (!keep(o + d * t, uv, IN[ins * 5u + 4u], u32(IN[ins * 5u + 3u].y))) { return; } }
  (*h).t = t; (*h).u = u; (*h).v = v; (*h).tri = k; (*h).ins = ins;
}
fn part(ins: u32, o0: vec3f, d0: vec3f, any: bool, h: ptr<function, Hit>) {
  let a = IN[ins * 5u]; let b = IN[ins * 5u + 1u]; let c = IN[ins * 5u + 2u]; let m = IN[ins * 5u + 3u]; let flag = u32(m.w); if (any && (flag & 2u) != 0u) { return; }
  let o = vec3f(dot(a.xyz, o0) + a.w, dot(b.xyz, o0) + b.w, dot(c.xyz, o0) + c.w); let d = vec3f(dot(a.xyz, d0), dot(b.xyz, d0), dot(c.xyz, d0)); let inv = safe(d);
  var st: array<u32, 40>; var sp = 0; var nd = u32(m.x);
  loop {
    let A = BN[nd * 4u]; let B = BN[nd * 4u + 1u]; let C = BN[nd * 4u + 2u]; let D = BN[nd * 4u + 3u];
    var t0 = slab(bitcast<vec3f>(A.xyz), bitcast<vec3f>(B.xyz), o, inv, (*h).t); var t1 = slab(bitcast<vec3f>(C.xyz), bitcast<vec3f>(D.xyz), o, inv, (*h).t);
    if (t0 < 1e29 && B.w > 0u) { for (var k = 0u; k < B.w; k++) { tri(A.w + k, o, d, ins, flag, h); } t0 = 1e30; if (any && (*h).tri != 0xffffffffu) { return; } }
    if (t1 < 1e29 && D.w > 0u) { for (var k = 0u; k < D.w; k++) { tri(C.w + k, o, d, ins, flag, h); } t1 = 1e30; if (any && (*h).tri != 0xffffffffu) { return; } }
    if (t0 < 1e29 && t1 < 1e29) { let w = t0 <= t1; if (sp < 40) { st[sp] = select(A.w, C.w, w); sp++; } nd = select(C.w, A.w, w); }
    else if (t0 < 1e29) { nd = A.w; } else if (t1 < 1e29) { nd = C.w; } else { if (sp == 0) { break; } sp--; nd = st[sp]; }
  }
}
fn trace(o: vec3f, d: vec3f, tm: f32, any: bool) -> Hit {
  var h = Hit(tm, 0.0, 0.0, 0xffffffffu, 0u); if (U.v[9].w < 0.5) { return h; } let inv = safe(d); var st: array<u32, 32>; var sp = 0; var nd = 0u;
  loop {
    let A = TN[nd * 4u]; let B = TN[nd * 4u + 1u]; let C = TN[nd * 4u + 2u]; let D = TN[nd * 4u + 3u];
    var t0 = slab(bitcast<vec3f>(A.xyz), bitcast<vec3f>(B.xyz), o, inv, h.t); var t1 = slab(bitcast<vec3f>(C.xyz), bitcast<vec3f>(D.xyz), o, inv, h.t); let first = t0 <= t1;
    for (var z = 0; z < 2; z++) { let zero = (z == 0) == first; if (zero) { if (t0 < 1e29 && B.w > 0u) { if (t0 < h.t) { for (var k = 0u; k < B.w; k++) { part(A.w + k, o, d, any, &h); } } t0 = 1e30; } } else { if (t1 < 1e29 && D.w > 0u) { if (t1 < h.t) { for (var k = 0u; k < D.w; k++) { part(C.w + k, o, d, any, &h); } } t1 = 1e30; } } if (any && h.tri != 0xffffffffu) { return h; } }
    if (t0 >= h.t) { t0 = 1e30; } if (t1 >= h.t) { t1 = 1e30; }
    if (t0 < 1e29 && t1 < 1e29) { let w = t0 <= t1; if (sp < 32) { st[sp] = select(A.w, C.w, w); sp++; } nd = select(C.w, A.w, w); }
    else if (t0 < 1e29) { nd = A.w; } else if (t1 < 1e29) { nd = C.w; } else { if (sp == 0) { break; } sp--; nd = st[sp]; }
  }
  return h;
}

// ---- 表面。surface(h) 由片子自己写，返回 Mat ----
struct Sf { p: vec3f, n: vec3f, ng: vec3f, wo: vec3f, uv: vec2f, op: vec3f, on: vec3f, tu: vec3f, u: vec4f, seed: f32, mat: u32, t: f32, front: bool, r0: vec3f, r1: vec3f, r2: vec3f, depth: i32 }
struct Mat { base: vec3f, rough: f32, metal: f32, spec: f32, emit: vec3f, coat: f32, coatR: f32, trans: f32, ior: f32, absorb: vec3f, an: f32, tg: vec3f, n: vec3f }
fn mat(h: Sf) -> Mat { return Mat(vec3f(0.6), 0.5, 0.0, 1.0, vec3f(0), 0.0, 0.1, 0.0, 1.5, vec3f(0), 0.0, h.tu, h.n); }
fn odir(h: Sf, v: vec3f) -> vec3f { return h.r0 * v.x + h.r1 * v.y + h.r2 * v.z; }                         // 零件自身方向 → 世界方向
fn bump(h: Sf, g: vec3f) -> vec3f { let w = odir(h, g); return normalize(h.n - (w - h.n * dot(w, h.n))); }   // g 是高度在零件自身坐标里的坡度
//@@FILM@@

fn frame(n: vec3f, t0: vec3f) -> mat3x3f { var t = t0 - n * dot(n, t0); if (dot(t, t) < 1e-8) { t = select(vec3f(1, 0, 0), vec3f(0, 1, 0), abs(n.x) > 0.8); t = t - n * dot(n, t); } t = normalize(t); return mat3x3f(t, cross(n, t), n); }
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn p5(x: f32) -> f32 { let a = clamp(1.0 - x, 0.0, 1.0); let b = a * a; return b * b * a; }
fn lam(w: vec3f, a: vec2f) -> f32 { return (-1.0 + sqrt(1.0 + (a.x * a.x * w.x * w.x + a.y * a.y * w.y * w.y) / max(w.z * w.z, 1e-9))) * 0.5; }
fn ggx(h: vec3f, a: vec2f) -> f32 { let e = h.x * h.x / (a.x * a.x) + h.y * h.y / (a.y * a.y) + h.z * h.z; return 1.0 / (PI * a.x * a.y * e * e); }
fn vndf(wo: vec3f, a: vec2f, u: vec2f) -> vec3f { let w = normalize(vec3f(wo.xy * a, wo.z)); let ph = 2.0 * PI * u.x; let z = (1.0 - u.y) * (1.0 + w.z) - w.z; let s = sqrt(clamp(1.0 - z * z, 0.0, 1.0)); let h = vec3f(s * cos(ph), s * sin(ph), z) + w; return normalize(vec3f(h.xy * a, max(h.z, 1e-6))); }
fn alphas(r: f32, an: f32) -> vec2f { let a = max(r * r, 0.0006); let k = sqrt(1.0 - 0.95 * abs(an)); return select(vec2f(a * k, a / k), vec2f(a / k, a * k), an > 0.0); }   // an>0：顺着 tg 方向拉丝
struct Lobe { f: vec3f, pdf: f32 }
struct Mix { kd: vec3f, f0: vec3f, a: vec2f, ca: f32, pc: f32, ps: f32, pd: f32 }
fn blend(m: Mat, wo: vec3f) -> Mix {
  var x: Mix; let keepd = 1.0 - m.trans; x.f0 = mix(vec3f(0.04 * m.spec), m.base, m.metal) * keepd; x.kd = m.base * (1.0 - m.metal) * keepd; x.a = alphas(m.rough, m.an); x.ca = max(m.coatR * m.coatR, 0.0006);
  let fs = x.f0 + (max(vec3f(1.0 - m.rough) * keepd, x.f0) - x.f0) * p5(wo.z); let fc = m.coat * (0.04 + 0.96 * p5(wo.z)); x.pc = fc; x.ps = lum(fs) * (1.0 - fc); x.pd = lum(x.kd) * (1.0 - fc); let s = x.pc + x.ps + x.pd; if (s < 1e-6) { x.pc = 0.0; x.ps = 1.0; x.pd = 0.0; } else { x.pc /= s; x.ps /= s; x.pd /= s; } return x; }
fn eval(m: Mat, x: Mix, wo: vec3f, wi: vec3f) -> Lobe {
  if (wi.z <= 0.0 || wo.z <= 0.0) { return Lobe(vec3f(0), 0.0); } let h = normalize(wo + wi); let c = max(dot(wo, h), 0.0); var f = vec3f(0); var pdf = 0.0; var att = 1.0;
  if (m.coat > 0.0) { let F = m.coat * (0.04 + 0.96 * p5(c)); let a = vec2f(x.ca); let D = ggx(h, a); let lo = lam(wo, a); f += vec3f(F * D / (1.0 + lo + lam(wi, a)) / (4.0 * wo.z)); pdf += x.pc * D / (1.0 + lo) / (4.0 * wo.z); att = (1.0 - m.coat * (0.04 + 0.96 * p5(wo.z))) * (1.0 - m.coat * (0.04 + 0.96 * p5(wi.z))); }
  let F = x.f0 + (max(vec3f(1.0 - m.rough) * (1.0 - m.trans), x.f0) - x.f0) * p5(c); let D = ggx(h, x.a); let lo = lam(wo, x.a); let al = m.rough * m.rough; let Es = 1.0 - 0.42 * al * sqrt(al); f += att * F * (1.0 + x.f0 * (1.0 / Es - 1.0)) * D / (1.0 + lo + lam(wi, x.a)) / (4.0 * wo.z); pdf += x.ps * D / (1.0 + lo) / (4.0 * wo.z);
  f += att * x.kd * (1.0 - lum(F)) * wi.z / PI; pdf += x.pd * wi.z / PI; return Lobe(f, pdf); }
fn fres(c0: f32, eta: f32) -> f32 { let c = abs(c0); let g2 = eta * eta - 1.0 + c * c; if (g2 < 0.0) { return 1.0; } let g = sqrt(g2); let a = (g - c) / (g + c); let b = (c * (g + c) - 1.0) / (c * (g - c) + 1.0); return 0.5 * a * a * (1.0 + b * b); }

// ---- 灯：长方形面光。中心、两条半轴、颜色 ----
struct LH { t: f32, i: i32, uv: vec2f }
fn lightHit(o: vec3f, d: vec3f, tm: f32, cam: bool) -> LH { var r = LH(tm, -1, vec2f(0)); let n = i32(U.v[9].x); for (var i = 0; i < n; i++) { let c = U.v[26 + i * 4]; if (cam && c.w > 0.5) { continue; } let a = U.v[27 + i * 4].xyz; let b = U.v[28 + i * 4].xyz; let nn = cross(a, b); let dn = dot(d, nn); if (dn >= 0.0) { continue; } let t = dot(c.xyz - o, nn) / dn; if (t <= 1e-6 || t >= r.t) { continue; } let q = o + d * t - c.xyz; let u = dot(q, a) / dot(a, a); let v = dot(q, b) / dot(b, b); if (abs(u) < 1.0 && abs(v) < 1.0) { r = LH(t, i, vec2f(u, v)); } } return r; }
fn lightE(i: i32, uv: vec2f) -> vec3f { let e = U.v[29 + i * 4]; let s = max(e.w, 0.001); let k = smoothstep(vec2f(1.0), vec2f(1.0 - s), abs(uv)); return e.xyz * k.x * k.y; }
fn lightW(i: i32, p: vec3f, n: vec3f) -> f32 { let c = U.v[26 + i * 4].xyz; let a = U.v[27 + i * 4].xyz; let b = U.v[28 + i * 4].xyz; let nn = cross(a, b); let ar = length(nn); let d = c - p; let r2 = dot(d, d); let r = sqrt(r2); let ext = length(a) + length(b); if (dot(p - c, nn) <= 0.0) { return 0.0; } if (dot(n, d) < -ext) { return 0.0; } return lum(U.v[29 + i * 4].xyz) * ar / max(r2, ar) * max(dot(-d, nn) / (r * ar), 0.08) * max(dot(n, d) / r, 0.08); }
fn lightPdf(i: i32, p: vec3f, n: vec3f, d: vec3f, t: f32) -> f32 { var s = 0.0; let k = i32(U.v[9].x); for (var j = 0; j < k; j++) { s += lightW(j, p, n); } if (s <= 0.0) { return 0.0; } let nn = cross(U.v[27 + i * 4].xyz, U.v[28 + i * 4].xyz); let ar = length(nn); return lightW(i, p, n) / s * t * t / (4.0 * ar * max(-dot(d, nn) / ar, 1e-6)); }
fn sunPdf() -> f32 { return 1.0 / (2.0 * PI * (1.0 - U.v[5].w)); }
fn fogTr(o: vec3f, d: vec3f, t: f32) -> f32 { let f = U.v[7]; if (f.x <= 0.0) { return 1.0; } let k = f.y; let a = f.x * exp(-k * max(o.y - f.z, -2.0 / max(k, 1e-6))); let q = k * d.y; let od = select(a * (1.0 - exp(-clamp(q * t, -30.0, 30.0))) / q, a * t, abs(q * t) < 1e-3); return exp(-max(od, 0.0)); }
fn hg(c: f32, g: f32) -> f32 { let q = g * g; return (1.0 - q) / (4.0 * PI * pow(1.0 + q - 2.0 * g * c, 1.5)); }

fn path(px: vec2f) -> array<vec4f, 3> {
  let R = U.v[0].xy; let r0 = rnd(); let j = select(1.0 - sqrt(2.0 - 2.0 * r0), sqrt(2.0 * r0) - 1.0, r0 < vec2f(0.5)) * 0.9; let uv = ((px + 0.5 + j) * 2.0 - R) / R.y * vec2f(1, -1);
  let cX = U.v[2].xyz; let cY = U.v[3].xyz; let cZ = U.v[4].xyz; var o = U.v[1].xyz; var d = normalize(cX * uv.x + cY * uv.y + cZ * U.v[1].w);
  if (U.v[2].w > 0.0) { let q = rnd(); let a = 2.0 * PI * q.x; let r = sqrt(q.y) * U.v[2].w; let f = o + d * (U.v[3].w / dot(d, cZ)); o += (cX * cos(a) + cY * sin(a)) * r; d = normalize(f - o); }
  var T = vec3f(1); var L = vec3f(0); var pdf = -1.0; var lastP = o; var lastN = vec3f(0); var ab = vec3f(0); var ga = vec4f(0, 0, 0, 1e4); var gn = vec4f(0); var gb = false; var far = 0.0; var direct = true; let eps = U.v[6].w; let clampL = U.v[9].z; let B = i32(U.v[9].y); var rough = 0.0; let sunOn = dot(U.v[6].xyz, vec3f(1)) > 0.0;
  for (var b = 0; b < B; b++) {
    var h = trace(o, d, 1e8, false); let lh = lightHit(o, d, h.t, direct);   // direct：还是镜头直接看出去的那条光线（隔着表镜也算），hide 的灯对它隐身
    let tEnd = min(h.t, lh.t); var add = vec3f(0);
    if (U.v[7].x > 0.0 && b < 2) {                                    // 雾：在这一段上随机取一点，看太阳照不照得到
      let q = rnd(); let tm = min(tEnd, U.v[8].w); let tt = q.x * tm; let p = o + d * tt; let sg = U.v[7].x * exp(-U.v[7].y * max(p.y - U.v[7].z, -2.0 / max(U.v[7].y, 1e-6))) * fogK(p); let w = fogTr(o, d, tt) * sg * tm; var li = fogAmb(d) ;
      if (sunOn && w > 1e-6) { let z = rnd(); let ct = mix(1.0, U.v[5].w, z.x); let st = sqrt(1.0 - ct * ct); let fr = frame(U.v[5].xyz, vec3f(0, 1, 0.01)); let l = fr * vec3f(st * cos(6.2831853 * z.y), st * sin(6.2831853 * z.y), ct); let s = trace(p, l, 1e8, true); if (s.tri == 0xffffffffu) { li += U.v[6].xyz * hg(dot(d, l), U.v[7].w); } }
      L += T * U.v[8].xyz * li * w; T *= fogTr(o, d, min(tEnd, U.v[8].w)); }
    if (any(ab > vec3f(0))) { T *= exp(-ab * tEnd); }
    if (lh.i >= 0) { var w = 1.0; if (pdf > 0.0) { let q = lightPdf(lh.i, lastP, lastN, d, distance(lastP, o + d * lh.t)); w = pdf * pdf / (pdf * pdf + q * q); } add = T * lightE(lh.i, lh.uv) * w; if (b > 0) { add *= min(1.0, clampL / max(lum(add), 1e-6)); } L += add; break; }
    if (h.tri == 0xffffffffu) { add = T * sky(d, b); if (sunOn && dot(d, U.v[5].xyz) > U.v[5].w) { let q = sunPdf(); var w = 1.0; if (pdf > 0.0) { w = pdf * pdf / (pdf * pdf + q * q); } if (b > 0) { add += T * U.v[6].xyz * q * w; } } if (b > 0) { add *= min(1.0, clampL / max(lum(add), 1e-6)); } L += add; break; }
    var s: Sf; let I = h.ins * 5u; s.r0 = IN[I].xyz; s.r1 = IN[I + 1u].xyz; s.r2 = IN[I + 2u].xyz; let w0 = 1.0 - h.u - h.v; let K = h.tri * 3u; let p0 = TP[K]; let e1 = TP[K + 1u]; let e2 = TP[K + 2u]; let n0 = TA[K]; let n1 = TA[K + 1u]; let n2 = TA[K + 2u];
    s.op = p0.xyz + e1.xyz * h.u + e2.xyz * h.v; s.on = normalize(n0.xyz * w0 + n1.xyz * h.u + n2.xyz * h.v); s.uv = vec2f(n0.w, p0.w) * w0 + vec2f(n1.w, e1.w) * h.u + vec2f(n2.w, e2.w) * h.v; { let q = s.op - vec3f(IN[I].w, IN[I + 1u].w, IN[I + 2u].w); let k0 = cross(s.r1, s.r2); s.p = (k0 * q.x + cross(s.r2, s.r0) * q.y + cross(s.r0, s.r1) * q.z) / dot(s.r0, k0); } s.wo = -d; s.t = h.t; s.depth = b;   // 交点由零件自身坐标反推：狭长三角形上 o + d * t 误差大，会自己挡自己
    s.ng = normalize(odir(s, cross(e1.xyz, e2.xyz))); s.n = normalize(odir(s, s.on)); let im = IN[I + 3u]; s.mat = u32(im.y); s.seed = im.z; s.u = IN[I + 4u];
    { let du1 = n1.w - n0.w; let dv1 = e1.w - p0.w; let du2 = n2.w - n0.w; let dv2 = e2.w - p0.w; let dt = du1 * dv2 - du2 * dv1; var tu = select(e1.xyz, (e1.xyz * dv2 - e2.xyz * dv1) / dt, abs(dt) > 1e-12); let q0 = s.r0; let q1 = s.r1; let q2 = s.r2; let c0 = cross(q1, q2); let c1 = cross(q2, q0); let c2 = cross(q0, q1); tu = (c0 * tu.x + c1 * tu.y + c2 * tu.z); s.tu = tu / max(length(tu), 1e-20); }
    s.front = dot(s.ng, s.wo) > 0.0; if (dot(s.n, s.ng) < 0.0) { s.n = -s.n; } if (!s.front) { s.ng = -s.ng; s.n = -s.n; }
    var m = surface(s); if (dot(m.n, s.wo) < 0.02) { m.n = normalize(m.n + s.wo * (0.02 - dot(m.n, s.wo)) * 1.02); }
    L += min(T * m.emit, vec3f(select(clampL * 4.0, 1e5, b == 0))); far += h.t;
    if (!gb && (m.trans < 0.5 || b > 3)) { gb = true; ga = vec4f(mix(m.base, vec3f(0.5), 0.0) + m.emit * 0.0, far); gn = vec4f(m.n, m.rough); }
    let fr = frame(m.n, m.tg); let wo = s.wo * fr; let off = s.ng * eps * max(1.0, h.t * 0.02);
    // 玻璃
    if (m.trans > 0.0) { let z = rnd(); if (z.x < m.trans) {
      let eta = select(m.ior, 1.0 / m.ior, s.front); let a = vec2f(max(m.rough * m.rough, 0.0001)); let hh = vndf(vec3f(wo.xy, max(wo.z, 1e-4)), a, rnd()); let c = dot(wo, hh); let F = fres(c, 1.0 / eta); var wi: vec3f;
      let pr = select(F, clamp(F, 0.12, 0.88), b < 2 && F < 0.999);   // 头两次碰到玻璃时，反射至少分到一成多的光线，再按真实比例折算亮度：表镜上的灯影不再是稀疏的噪点
      if (z.y < pr) { wi = reflect(-wo, hh); if (wi.z <= 0.0) { break; } o = s.p + off; T *= F / pr; } else { wi = refract(-wo, hh, eta); if (wi.z >= 0.0) { break; } o = s.p - off; ab = select(vec3f(0), m.absorb, s.front); T *= m.base * (1.0 - F) / (1.0 - pr); }
      d = normalize(fr * wi); if (z.y < pr || (u32(im.w) & 2u) == 0u) { pdf = -1.0; direct = false; } if (b > 4) { let q = clamp(max(T.x, max(T.y, T.z)), 0.05, 1.0); if (rnd().x > q) { break; } T /= q; } continue; } }
    let x = blend(m, wo);
    // 直接照到的光
    let nl = i32(U.v[9].x); if (nl > 0) { var sw = 0.0; for (var i = 0; i < nl; i++) { sw += lightW(i, s.p, m.n); } let z = rnd(); let y = rnd(); if (sw > 0.0) { var q = z.x * sw; var pick = -1; for (var i = 0; i < nl; i++) { let w = lightW(i, s.p, m.n); if (w > 0.0) { pick = i; if (q < w) { break; } q -= w; } }
      if (pick >= 0) { let uv2 = y * 2.0 - 1.0; let lp = U.v[26 + pick * 4].xyz + U.v[27 + pick * 4].xyz * uv2.x + U.v[28 + pick * 4].xyz * uv2.y; var l = lp - s.p; let dist = length(l); l /= dist; if (dot(l, s.ng) > 0.0) { let f = eval(m, x, wo, l * fr); let q2 = lightPdf(pick, s.p, m.n, l, dist); let nn = cross(U.v[27 + pick * 4].xyz, U.v[28 + pick * 4].xyz); if (f.pdf > 0.0 && q2 > 0.0 && dot(l, nn) < 0.0) { let sh = trace(s.p + off, l, dist * 0.9999, true); if (sh.tri == 0xffffffffu) { add = T * f.f * lightE(pick, uv2) * q2 / (q2 * q2 + f.pdf * f.pdf); if (b > 0) { add *= min(1.0, clampL / max(lum(add), 1e-6)); } L += add; } } } } } }
    if (sunOn) { let z = rnd(); let ct = mix(1.0, U.v[5].w, z.x); let st = sqrt(max(1.0 - ct * ct, 0.0)); let l = frame(U.v[5].xyz, vec3f(0, 1, 0.01)) * vec3f(st * cos(6.2831853 * z.y), st * sin(6.2831853 * z.y), ct); if (dot(l, s.ng) > 0.0) { let f = eval(m, x, wo, l * fr); let q2 = sunPdf(); if (f.pdf > 0.0) { let sh = trace(s.p + off, l, 1e8, true); if (sh.tri == 0xffffffffu) { add = T * f.f * U.v[6].xyz * fogTr(s.p, l, 1e4) * q2 * q2 / (q2 * q2 + f.pdf * f.pdf); if (b > 0) { add *= min(1.0, clampL / max(lum(add), 1e-6)); } L += add; } } } }
    // 往哪弹
    let z = rnd(); let y = rnd(); var wi: vec3f; if (z.x < x.pc) { wi = reflect(-wo, vndf(wo, vec2f(x.ca), y)); } else if (z.x < x.pc + x.ps) { wi = reflect(-wo, vndf(wo, x.a, y)); } else { let r = sqrt(y.x); wi = vec3f(r * cos(6.2831853 * y.y), r * sin(6.2831853 * y.y), sqrt(max(1.0 - y.x, 0.0))); }
    let f = eval(m, x, wo, wi); if (f.pdf <= 1e-9) { break; } T *= f.f / f.pdf; pdf = f.pdf; d = normalize(fr * wi); if (dot(d, s.ng) <= 0.0) { break; } lastP = s.p; lastN = m.n; o = s.p + off; direct = false;
    if (b > 2) { let q = clamp(max(T.x, max(T.y, T.z)), 0.05, 1.0); if (rnd().x > q) { break; } T /= q; }
  }
  if (any(L != L)) { L = vec3f(0); } return array<vec4f, 3>(vec4f(L, lum(L) * lum(L)), ga, gn);
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = u32(U.v[0].x); let Hh = u32(U.v[0].y); if (g.x >= W || g.y >= Hh) { return; } let i = g.y * W + g.x; let s0 = u32(U.v[0].z); let n = u32(U.v[0].w); var a = vec4f(0); var b = vec4f(0); var c = vec4f(0); if (s0 > 0u) { a = ACC[i]; b = GB[i * 2u]; c = GB[i * 2u + 1u]; }
  if (U.v[95].x > 0.5) { a += nz(vec3f(0)) + pic(vec2f(0)); }   // 让编译器保留这两个绑定
  for (var k = 0u; k < n; k++) { sI = s0 + k; sD = 0u; sS = hash(g.x + g.y * 8192u + 77u); let r = path(vec2f(g.xy)); a += r[0]; b += r[1]; c += r[2]; }
  ACC[i] = a; GB[i * 2u] = b; GB[i * 2u + 1u] = c;
}`;

const NOISE = /* wgsl */`
@group(0) @binding(0) var o: texture_storage_3d<rgba8unorm, write>;
fn hh(x0: u32) -> u32 { var x = x0; x ^= x >> 16u; x *= 0x21f0aaadu; x ^= x >> 15u; x *= 0xd35a2d97u; x ^= x >> 15u; return x; }
fn hv(c: vec3i, m: i32, s: u32) -> vec3f { let q = vec3u((c % m + m) % m); let k = hh(q.x + 131u * q.y + 17161u * q.z + s * 7919u); return vec3f(f32(k & 1023u), f32((k >> 10u) & 1023u), f32((k >> 20u) & 1023u)) / 1023.0; }
fn per(p0: vec3f, m: i32, s: u32) -> f32 { let p = p0 * f32(m); let i = vec3i(floor(p)); let f = fract(p); let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); var r = 0.0; for (var k = 0; k < 8; k++) { let c = vec3i(k & 1, (k >> 1) & 1, k >> 2); let g = normalize(hv(i + c, m, s) * 2.0 - 1.0 + 1e-4); let w = mix(1.0 - u, u, vec3f(c)); r += w.x * w.y * w.z * dot(g, f - vec3f(c)); } return r; }
fn wor(p0: vec3f, m: i32, s: u32) -> f32 { let p = p0 * f32(m); let i = vec3i(floor(p)); let f = fract(p); var d = 9.0; for (var a = -1; a < 2; a++) { for (var b = -1; b < 2; b++) { for (var c = -1; c < 2; c++) { let k = vec3i(a, b, c); let r = vec3f(k) + hv(i + k, m, s) - f; d = min(d, dot(r, r)); } } } return 1.0 - sqrt(d); }
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) g: vec3u) { let n = f32(textureDimensions(o).x); let p = (vec3f(g) + 0.5) / n; var a = 0.0; var c = 0.0; var s = 1.0; var m = 4; for (var k = 0u; k < 5u; k++) { a += s * per(p, m, k); c += s * per(p, m, k + 9u); s *= 0.52; m *= 2; }
  let w = wor(p, 6, 3u) * 0.62 + wor(p, 13, 4u) * 0.27 + wor(p, 27, 5u) * 0.11; let e = per(p, 32, 21u) + per(p, 63, 22u) * 0.6; textureStore(o, g, clamp(vec4f(a * 0.62 + 0.5, w, c * 0.62 + 0.5, e * 0.7 + 0.5), vec4f(0), vec4f(1))); }`;

const CLEAN = /* wgsl */`
struct Uni { v: array<vec4f, 4> }
@group(0) @binding(0) var<uniform> U: Uni; @group(0) @binding(1) var<storage, read> A: array<vec4f>; @group(0) @binding(2) var<storage, read> G: array<vec4f>; @group(0) @binding(3) var<storage, read_write> O: array<vec4f>; @group(0) @binding(4) var T: texture_storage_2d<rgba16float, write>;
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn alb(i: i32) -> vec3f { return max(G[i * 2].xyz / U.v[0].z, vec3f(0.03)); }
@compute @workgroup_size(8, 8) fn first(@builtin(global_invocation_id) g: vec3u) { let W = i32(U.v[0].x); let H = i32(U.v[0].y); let q = vec2i(g.xy); if (q.x >= W || q.y >= H) { return; } let i = q.y * W + q.x; let n = U.v[0].z; let c = A[i] / n; var v = 0.0; var s = 0.0;
  for (var y = -1; y < 2; y++) { for (var x = -1; x < 2; x++) { let p = clamp(q + vec2i(x, y), vec2i(0), vec2i(W - 1, H - 1)); let e = A[p.y * W + p.x] / n; let w = select(1.0, 2.0, x == 0) * select(1.0, 2.0, y == 0); v += w * max(e.w - lum(e.xyz) * lum(e.xyz), 0.0); s += w; } }
  let a = alb(i); O[i] = vec4f(c.xyz / a, v / s / n / (lum(a) * lum(a))); }
@compute @workgroup_size(8, 8) fn step1(@builtin(global_invocation_id) g: vec3u) { let W = i32(U.v[0].x); let H = i32(U.v[0].y); let q = vec2i(g.xy); if (q.x >= W || q.y >= H) { return; } let i = q.y * W + q.x; let st = i32(U.v[1].x); let kS = U.v[1].y; let c = A[i]; let l0 = lum(c.xyz); let g0 = G[i * 2] / U.v[0].z; let g1 = G[i * 2 + 1] / U.v[0].z; var vv = 0.0; var sv = 0.0;
  for (var y = -1; y < 2; y++) { for (var x = -1; x < 2; x++) { let p = clamp(q + vec2i(x, y), vec2i(0), vec2i(W - 1, H - 1)); let w = select(1.0, 2.0, x == 0) * select(1.0, 2.0, y == 0); vv += w * A[p.y * W + p.x].w; sv += w; } } let sd = kS * sqrt(vv / sv) + 1e-5; var s = c.xyz; var v = c.w; var ws = 1.0; let K = array<f32, 3>(0.375, 0.25, 0.0625);
  for (var y = -2; y < 3; y++) { for (var x = -2; x < 3; x++) { if (x == 0 && y == 0) { continue; } let p = q + vec2i(x, y) * st; if (p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) { continue; } let j = p.y * W + p.x; let e = A[j]; let h0 = G[j * 2] / U.v[0].z; let h1 = G[j * 2 + 1] / U.v[0].z;
    let dn = g1.xyz - h1.xyz; let da = g0.xyz - h0.xyz; let dz = abs(g0.w - h0.w) / (abs(g0.w) * 0.01 * f32(st) + 1e-4); let dr = g1.w - h1.w; let w = K[abs(x)] * K[abs(y)] / 0.140625 * exp(-abs(l0 - lum(e.xyz)) / sd - dot(dn, dn) * 60.0 - dot(da, da) * 80.0 - dz * 0.3 - dr * dr * 100.0); s += e.xyz * w; v += e.w * w * w; ws += w; } }
  O[i] = vec4f(s / ws, v / (ws * ws)); }
@compute @workgroup_size(8, 8) fn last(@builtin(global_invocation_id) g: vec3u) { let W = i32(U.v[0].x); let H = i32(U.v[0].y); let q = vec2i(g.xy); if (q.x >= W || q.y >= H) { return; } let i = q.y * W + q.x; textureStore(T, q, vec4f(min(A[i].xyz * alb(i), vec3f(6e4)), 1.0)); }`;

const DOWN = /* wgsl */`
@group(0) @binding(0) var I: texture_2d<f32>; @group(0) @binding(1) var S: sampler; @group(0) @binding(2) var O: texture_storage_2d<rgba16float, write>; @group(0) @binding(3) var J: texture_2d<f32>;
fn s(u: vec2f) -> vec3f { return textureSampleLevel(I, S, u, 0.0).rgb; }
@compute @workgroup_size(8, 8) fn down(@builtin(global_invocation_id) g: vec3u) { let D = vec2f(textureDimensions(O)); if (any(vec2f(g.xy) >= D)) { return; } let u = (vec2f(g.xy) + 0.5) / D; let e = 1.0 / vec2f(textureDimensions(I)); var c = s(u) * 0.125 + (s(u + e * vec2f(-1, -1)) + s(u + e * vec2f(1, -1)) + s(u + e * vec2f(-1, 1)) + s(u + e)) * 0.125 + (s(u + e * vec2f(-2, 0)) + s(u + e * vec2f(2, 0)) + s(u + e * vec2f(0, -2)) + s(u + e * vec2f(0, 2))) * 0.0625 + (s(u + e * vec2f(-2, -2)) + s(u + e * vec2f(2, -2)) + s(u + e * vec2f(-2, 2)) + s(u + e * vec2f(2, 2))) * 0.03125; textureStore(O, g.xy, vec4f(c, 1)); }
@compute @workgroup_size(8, 8) fn up(@builtin(global_invocation_id) g: vec3u) { let D = vec2f(textureDimensions(O)); if (any(vec2f(g.xy) >= D)) { return; } let u = (vec2f(g.xy) + 0.5) / D; let e = 1.0 / vec2f(textureDimensions(I)); var c = vec3f(0); for (var y = -1; y < 2; y++) { for (var x = -1; x < 2; x++) { c += s(u + e * vec2f(f32(x), f32(y))) * select(1.0, 2.0, x == 0) * select(1.0, 2.0, y == 0); } } let a = textureSampleLevel(J, S, u, 0.0).rgb; textureStore(O, g.xy, vec4f(a * 0.42 + c / 16.0 * 0.75, 1)); }`;

const SHOW = /* wgsl */`
struct Uni { v: array<vec4f, 6> }
@group(0) @binding(0) var<uniform> U: Uni; @group(0) @binding(1) var C: texture_2d<f32>; @group(0) @binding(2) var B: texture_2d<f32>; @group(0) @binding(3) var S: sampler;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0, 1); }
fn aces(x: vec3f) -> vec3f { let a = mat3x3f(vec3f(.59719, .076, .0284), vec3f(.35458, .90834, .13383), vec3f(.04823, .01566, .83777)); let b = mat3x3f(vec3f(1.60475, -.10208, -.00327), vec3f(-.53108, 1.10813, -.07276), vec3f(-.07367, -.00605, 1.07602)); var v = a * x; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081); return clamp(b * v, vec3f(0), vec3f(1)); }
fn hh(p: vec2f) -> f32 { var x = (u32(p.x) * 73856093u) ^ (u32(p.y) * 19349663u); x ^= x >> 16u; x *= 0x21f0aaadu; x ^= x >> 15u; x *= 0xd35a2d97u; x ^= x >> 15u; return f32(x >> 8u) / 16777216.0; }
@fragment fn fs(@builtin(position) q: vec4f) -> @location(0) vec4f { let R = U.v[0].xy; let u = q.xy / R; let k = u - 0.5; let ca = U.v[1].w * k * dot(k, k); let bl = U.v[0].w; let g = textureSampleLevel(C, S, u, 0.0).rgb; var c = vec3f(textureSampleLevel(C, S, u + ca, 0.0).r, g.g, textureSampleLevel(C, S, u - ca, 0.0).b);
  c = mix(c, textureSampleLevel(B, S, u, 0.0).rgb * 0.42, bl); c *= U.v[0].z * (1.0 - U.v[1].x * dot(k, k)); c = c * U.v[2].xyz; let l = dot(c, vec3f(0.2126, 0.7152, 0.0722)); c = max(mix(vec3f(l), c, U.v[1].z), vec3f(0)); c = 0.18 * pow(c / 0.18, vec3f(U.v[2].w));
  c = pow(aces(c), vec3f(1.0 / 2.2)); let y = dot(c, vec3f(0.299, 0.587, 0.114)); c += U.v[3].xyz * (1.0 - y) * (1.0 - y) + U.v[4].xyz * y * y; let t = U.v[3].w; let n = hh(q.xy + vec2f(fract(t * 7.13) * 4096.0, fract(t * 3.71) * 4096.0)) + hh(q.xy + vec2f(fract(t * 5.77) * 4096.0 + 9000.0, 77.0)) - 1.0; c += n * U.v[1].y * (0.35 + 0.65 * (1.0 - y)); return vec4f(c * U.v[4].w, 1.0); }`;

export const look = (eye, at, fov = 35, roll = 0) => { const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const z = n(at.map((v, i) => v - eye[i])); let X = n(x(z, [0, 1, 1e-6])), Y = x(X, z); if (roll) { const c = Math.cos(roll), s = Math.sin(roll), a = X, b = Y; X = a.map((v, i) => v * c + b[i] * s); Y = b.map((v, i) => v * c - a[i] * s); } return { eye, X, Y, Z: z, foc: 1 / Math.tan(fov * Math.PI / 360), dist: Math.hypot(...at.map((v, i) => v - eye[i])) }; };

// 柔光箱：放在 at，正对着 to，宽 w 高 h（全长）。o 里可以给 soft（边缘虚化 0～1）、hide（镜头直接看不见，反射里仍看得见）、up
export const panel = (at, to, w, h, color, o = {}) => { const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const z = n(to.map((v, i) => v - at[i])), X = n(x(o.up || (Math.abs(z[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0]), z)), Y = x(z, X); return { at, u: X.map((v) => v * w / 2), v: Y.map((v) => v * h / 2), color, ...o }; };

export async function tracer({ surface, sky = 'fn sky(d: vec3f, b: i32) -> vec3f { return vec3f(0.02); }', keep = 'fn keep(p: vec3f, uv: vec2f, u: vec4f, mat: u32) -> bool { return true; }', fog = 'fn fogK(p: vec3f) -> f32 { return 1.0; } fn fogAmb(d: vec3f) -> vec3f { return sky(vec3f(d.x, abs(d.y) + 0.2, d.z), 1) * 0.5; }', picture = null }) {
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); if (!ad) throw Error('这台机器的浏览器不能用 WebGPU，光线追踪画不了'); const lim = {}; for (const k of ['maxBufferSize', 'maxStorageBufferBindingSize', 'maxStorageBuffersPerShaderStage', 'maxComputeInvocationsPerWorkgroup']) lim[k] = ad.limits[k];
  const D = await ad.requestDevice({ requiredLimits: lim, requiredFeatures: ['float32-filterable'].filter((f) => ad.features.has(f)) }), Q = D.queue; D.addEventListener('uncapturederror', (e) => console.error('显卡报错：' + e.error.message)); D.lost.then((i) => console.error('显卡断开：' + i.message));
  const BU = GPUBufferUsage, make = (code) => { const m = D.createShaderModule({ code }); m.getCompilationInfo().then((r) => { const e = r.messages.filter((x) => x.type === 'error'); if (e.length) { const L = code.split('\n'); console.error('着色器写错了：' + e.slice(0, 6).map((x) => `${x.message}\n→ ${(L[x.lineNum - 1] || '').slice(Math.max(0, x.linePos - 90), x.linePos + 90)}`).join('\n')); } }); return m; };
  const buf = (data, usage = BU.STORAGE) => { const b = D.createBuffer({ size: Math.max(64, data.byteLength), usage: usage | BU.COPY_DST }); Q.writeBuffer(b, 0, data.buffer || data, data.byteOffset || 0, data.byteLength); return b; };
  const comp = (m, entryPoint) => D.createComputePipelineAsync({ layout: 'auto', compute: { module: m, entryPoint } });
  const noise = D.createTexture({ size: [128, 128, 128], dimension: '3d', format: 'rgba8unorm', usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }); { const p = await comp(make(NOISE), 'main'), e = D.createCommandEncoder(), c = e.beginComputePass(); c.setPipeline(p); c.setBindGroup(0, D.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [{ binding: 0, resource: noise.createView() }] })); c.dispatchWorkgroups(32, 32, 32); c.end(); Q.submit([e.finish()]); }
  const wrap = D.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat' }), clampS = D.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const img = D.createTexture({ size: picture ? [picture.width, picture.height] : [1, 1], format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT }); if (picture) Q.copyExternalImageToTexture({ source: picture }, { texture: img }, [picture.width, picture.height]);
  const main = await comp(make(CORE.replace('//@@FILM@@', () => [keep, sky, fog, surface].join('\n'))), 'main'), cm = make(CLEAN), dm = make(DOWN), sm = make(SHOW), [cf, cs, cl, bd, bu] = await Promise.all([comp(cm, 'first'), comp(cm, 'step1'), comp(cm, 'last'), comp(dm, 'down'), comp(dm, 'up')]);
  const fmt = navigator.gpu.getPreferredCanvasFormat(), show = await D.createRenderPipelineAsync({ layout: 'auto', vertex: { module: sm, entryPoint: 'vs' }, fragment: { module: sm, entryPoint: 'fs', targets: [{ format: fmt }] }, primitive: { topology: 'triangle-list' } });
  const meshes = []; let G = null, S = null;
  const uni = D.createBuffer({ size: 96 * 16, usage: BU.UNIFORM | BU.COPY_DST }), U = new Float32Array(96 * 4);
  // 尺寸变了才重开画布
  const screen = (w, h) => { if (S && S.w === w && S.h === h) return S; S?.old.forEach((x) => x.destroy()); const n = w * h, sb = (k) => D.createBuffer({ size: n * 16 * k, usage: BU.STORAGE | BU.COPY_SRC }), tx = (a, b) => D.createTexture({ size: [Math.max(1, a), Math.max(1, b)], format: 'rgba16float', usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }); const canvas = new OffscreenCanvas(w, h), gc = canvas.getContext('webgpu'); gc.configure({ device: D, format: fmt, alphaMode: 'opaque' });
    const L = Math.max(3, Math.floor(Math.log2(h)) - 3); S = { w, h, acc: sb(1), gb: sb(2), a: sb(1), b: sb(1), hdr: tx(w, h), dn: Array.from({ length: L }, (_, i) => tx(w >> (i + 1), h >> (i + 1))), up: Array.from({ length: L - 1 }, (_, i) => tx(w >> (i + 1), h >> (i + 1))), canvas, gc }; S.old = [S.acc, S.gb, S.a, S.b, S.hdr, ...S.dn, ...S.up]; return S; };
  const bind = (p, list) => D.createBindGroup({ layout: p.getBindGroupLayout(0), entries: list.map((r, i) => r && { binding: i, resource: r instanceof GPUBuffer ? { buffer: r } : r instanceof GPUTexture ? r.createView() : r }).filter(Boolean) });
  const cu = Array.from({ length: 8 }, () => D.createBuffer({ size: 64, usage: BU.UNIFORM | BU.COPY_DST })), su = D.createBuffer({ size: 96, usage: BU.UNIFORM | BU.COPY_DST });

  const api = {
    device: D,
    mesh(geo) { meshes.push(geo); return meshes.length - 1; },                         // 返回零件编号
    build() {                                                                        // 所有零件登记完，调一次
      const tot = meshes.reduce((a, g) => a + g.n, 0), tp = new Float32Array(tot * 12), ta = new Float32Array(tot * 12), nodes = [], info = []; let nt = 0, nn = 0;
      for (const g of meshes) { const lo = new Float32Array(g.n * 3), hi = new Float32Array(g.n * 3), f = g.f; for (let i = 0; i < g.n; i++) for (let k = 0; k < 3; k++) { const a = f[i * 24 + k], b = f[i * 24 + 3 + k], c = f[i * 24 + 6 + k]; lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); }
        const t = tree(g.n, lo, hi, 4), u = new Uint32Array(t.data); for (let i = 0; i < t.used * 2; i++) u[i * 8 + 3] += u[i * 8 + 7] ? nt : nn; nodes.push(u);
        for (let i = 0; i < g.n; i++) { const o = t.ord[i] * 24, q = (nt + i) * 12; for (let k = 0; k < 3; k++) { tp[q + k] = f[o + k]; tp[q + 4 + k] = f[o + 3 + k] - f[o + k]; tp[q + 8 + k] = f[o + 6 + k] - f[o + k]; ta[q + k] = f[o + 9 + k]; ta[q + 4 + k] = f[o + 12 + k]; ta[q + 8 + k] = f[o + 15 + k]; } for (let j = 0; j < 3; j++) { ta[q + j * 4 + 3] = f[o + 18 + j * 2]; tp[q + j * 4 + 3] = f[o + 19 + j * 2]; } }
        info.push({ root: nn, box: t.box, tris: g.n }); nt += g.n; nn += t.used; }
      const all = new Uint32Array(nn * 16); let o = 0; for (const n of nodes) { all.set(n, o); o += n.length; } G = { tp: buf(tp), ta: buf(ta), bn: buf(all), info }; console.log(`零件 ${meshes.length} 种，三角形 ${(tot / 1e4).toFixed(1)} 万`); meshes.length = 0; return info;
    },
    // items: [{ mesh, m: 矩阵 12 个数, mat, seed, u: [4 个数], flag }]。flag：1 有镂空要问 keep，2 不挡光（表镜这类）
    async shoot(ctx, t, { spp = 64, subs = 1, shutter = 0, scene, look: K = {}, bounce = 8, clamp = 12, eps = 1e-4, clean = 1, chunk }) {
      const w = ctx.canvas.width, h = ctx.canvas.height, s = screen(w, h); subs = Math.min(subs, spp); let done = 0, waiting = 0; const step = chunk || (w * h > 1e6 ? 2 : 8);
      for (let q = 0; q < subs; q++) {
        const tt = t + ((q + 0.5) / subs - 0.5) * shutter, X = scene(tt), c = X.cam, I = X.items, n = I.length, lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), row = new Float32Array(n * 20);
        for (let i = 0; i < n; i++) { const m = I[i].m, b = G.info[I[i].mesh].box; for (let r = 0; r < 3; r++) { let a = m[r * 4 + 3], z = a; for (let k = 0; k < 3; k++) { const v = m[r * 4 + k], x = v * b[k], y = v * b[3 + k]; if (x < y) { a += x; z += y; } else { a += y; z += x; } } lo[i * 3 + r] = a; hi[i * 3 + r] = z; } }
        const T = n ? tree(n, lo, hi, 1) : { data: new ArrayBuffer(64), ord: [] };
        for (let i = 0; i < n; i++) { const it = I[T.ord[i]], m = it.m, o = i * 20; const A = m[5] * m[10] - m[6] * m[9], B = m[2] * m[9] - m[1] * m[10], C = m[1] * m[6] - m[2] * m[5], d = 1 / (m[0] * A + m[4] * B + m[8] * C); row[o] = A * d; row[o + 1] = B * d; row[o + 2] = C * d; row[o + 4] = (m[6] * m[8] - m[4] * m[10]) * d; row[o + 5] = (m[0] * m[10] - m[2] * m[8]) * d; row[o + 6] = (m[2] * m[4] - m[0] * m[6]) * d; row[o + 8] = (m[4] * m[9] - m[5] * m[8]) * d; row[o + 9] = (m[1] * m[8] - m[0] * m[9]) * d; row[o + 10] = (m[0] * m[5] - m[1] * m[4]) * d; for (let r = 0; r < 3; r++) row[o + r * 4 + 3] = -(row[o + r * 4] * m[3] + row[o + r * 4 + 1] * m[7] + row[o + r * 4 + 2] * m[11]);
          row[o + 12] = G.info[it.mesh].root; row[o + 13] = it.mat || 0; row[o + 14] = it.seed || 0; row[o + 15] = it.flag || 0; if (it.u) for (let k = 0; k < 4; k++) row[o + 16 + k] = it.u[k] || 0; }
        const tn = buf(new Uint8Array(T.data)), inb = buf(row); U.fill(0);
        U.set([w, h, 0, 0, ...c.eye, c.foc, ...c.X, c.aperture || 0, ...c.Y, c.focus || c.dist, ...c.Z, tt]); const sun = X.sun; U.set(sun ? [...sun.dir.map((v) => v / Math.hypot(...sun.dir)), Math.cos((sun.size ?? 0.5) * Math.PI / 180), ...sun.color, eps] : [0, 1, 0, 0.999, 0, 0, 0, eps], 20); const f = X.fog; U.set(f ? [f.density, f.fall ?? 0, f.y ?? 0, f.g ?? 0.6, ...(f.color || [1, 1, 1]), f.far ?? 1e3] : [0, 0, 0, 0, 0, 0, 0, 0], 28); const Ls = X.lights || []; U.set([Ls.length, bounce, clamp, n], 36); (X.params || []).slice(0, 16).forEach((p, i) => U.set(p, 40 + i * 4)); Ls.slice(0, 12).forEach((l, i) => U.set([...l.at, l.hide ? 1 : 0, ...l.u, 0, ...l.v, 0, ...l.color, l.soft ?? 0.15], 104 + i * 16));
        const g = bind(main, [uni, G.tp, G.ta, G.bn, tn, inb, s.acc, s.gb, noise.createView(), wrap, img.createView()]), end = Math.round(spp * (q + 1) / subs);
        while (done < end) { const k = Math.min(step, end - done); U[2] = done; U[3] = k; Q.writeBuffer(uni, 0, U); const e = D.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(main); p.setBindGroup(0, g); p.dispatchWorkgroups(Math.ceil(w / 8), Math.ceil(h / 8)); p.end(); Q.submit([e.finish()]); done += k; if (++waiting >= 3) { waiting = 0; await Q.onSubmittedWorkDone(); } }
        await Q.onSubmittedWorkDone(); tn.destroy(); inb.destroy();
      }
      // 降噪、发光、调色
      const N = clean > 0 ? 5 : 0; for (let i = 0; i < 6; i++) Q.writeBuffer(cu[i], 0, new Float32Array([w, h, done, 0, 1 << i, clean * 2.2, 0, 0])); Q.writeBuffer(su, 0, new Float32Array([w, h, K.exposure ?? 1, K.bloom ?? 0.08, K.vignette ?? 0.5, K.grain ?? 0.02, K.sat ?? 1, K.fringe ?? 0.004, ...(K.tint || [1, 1, 1]), K.contrast ?? 1, ...(K.shadow || [0, 0, 0]), t, ...(K.high || [0, 0, 0]), K.fade ?? 1]));
      const e = D.createCommandEncoder(), run = (p, b, a, z) => { const c = e.beginComputePass(); c.setPipeline(p); c.setBindGroup(0, b); c.dispatchWorkgroups(Math.ceil(a / 8), Math.ceil(z / 8)); c.end(); }; run(cf, bind(cf, [cu[0], s.acc, s.gb, s.a]), w, h); for (let i = 0; i < N; i++) run(cs, bind(cs, [cu[i], i & 1 ? s.b : s.a, s.gb, i & 1 ? s.a : s.b]), w, h); run(cl, bind(cl, [cu[0], N & 1 ? s.b : s.a, s.gb, null, s.hdr]), w, h);
      const L = s.dn.length; for (let i = 0; i < L; i++) run(bd, bind(bd, [i ? s.dn[i - 1] : s.hdr, clampS, s.dn[i]]), s.dn[i].width, s.dn[i].height); for (let i = L - 2; i >= 0; i--) run(bu, bind(bu, [i === L - 2 ? s.dn[L - 1] : s.up[i + 1], clampS, s.up[i], s.dn[i]]), s.up[i].width, s.up[i].height);
      const r = e.beginRenderPass({ colorAttachments: [{ view: s.gc.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }] }); r.setPipeline(show); r.setBindGroup(0, bind(show, [su, s.hdr, s.up[0], clampS])); r.draw(3); r.end(); Q.submit([e.finish()]);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(s.canvas, 0, 0); ctx.restore();
    },
  };
  return api;
}
