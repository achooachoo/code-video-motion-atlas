// 156 表面积雪与运动脱落：雪天里一把红油纸伞，静着积雪；手一捻伞柄，边上几块先滑走，露出红纸
import { seg, ease, keys, clamp, lerp, hash, noise } from '/kit/lib.js';
import { R3, geo, m4, lin, norm } from './ren.js';

const W = 1920, H = 1080, DUR = 6.5, TAU = Math.PI * 2, RAD = 1.9, RIBS = 24, G = 7;
const CAM = { eye: [0, 3.55, 7.6], at: [0.05, 1.7, 0], fov: 32.5 };

// ── 伞面（伞的局部坐标，伞顶在原点） ──
const canopy = (a, r) => { const u = r / RAD, sag = 1 - Math.sqrt(Math.abs(Math.cos(a * RIBS / 2))), k = 1 - 0.035 * sag * u ** 3; return [Math.cos(a) * r * k, -0.86 * u ** 1.65 - 0.07 * sag * u ** 2.5, Math.sin(a) * r * k]; };
const normal = (a, r) => { const rr = Math.max(r, 0.02), p = canopy(a, rr), da = canopy(a + 0.01, rr), dr = canopy(a, rr + 0.01), x = da.map((v, i) => v - p[i]), y = dr.map((v, i) => v - p[i]); const n = norm([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]); return n[1] < 0 ? n.map((v) => -v) : n; };

// ── 转伞：2.35 秒起手捻伞柄 ──
const spin = (() => { const tab = [0]; const w = (t) => keys(t, [[0, 0], [2.3, 0], [2.48, 3.2, ease.arrive], [2.72, 1.4], [3.2, 8.2, ease.move], [3.9, 7.4], [4.9, 0, ease.glide]]); for (let i = 1; i <= DUR * 240; i++) tab.push(tab[i - 1] + w((i - 0.5) / 240) / 240); const at = (t) => { const x = clamp(t * 240, 0, tab.length - 1.001), i = Math.floor(x); return lerp(tab[i], tab[i + 1], x - i); }; at.w = w; return at; })();
const BASE = m4.mul(m4.t(0.0, 3.08, 0), m4.rx(0.23), m4.rz(0.17));
const jerk = (t) => [[2.34, 0.06], [2.62, -0.05], [3.0, 0.045]].reduce((s, [t0, a]) => (t > t0 ? s + a * Math.exp(-(t - t0) * 7) * Math.sin((t - t0) * 26) : s), 0);
const umb = (t) => m4.mul(BASE, m4.rz(jerk(t)), m4.ry(spin(t)));

// ── 分块：伞面切成 40 块，每块什么时候脱落 ──
const NU = 264, NV = 68;
const SEEDS = Array.from({ length: 48 }, (_, k) => { const r = RAD * Math.sqrt((k + 0.5) / 48), a = k * 2.39996 + 0.4; return { r, a, x: Math.cos(a) * r, z: Math.sin(a) * r }; });
{
  // 头三块挑伞沿、朝镜头这边的
  const front = SEEDS.map((s, k) => { const p = m4.apply(umb(2.5), canopy(s.a, s.r)); return { k, s, p }; }).filter((q) => q.s.r > RAD * 0.78 && q.p[2] > 0.6).sort((a, b) => a.p[0] - b.p[0]);
  const first = [front[0], front[Math.floor(front.length / 2)], front[front.length - 1]];
  SEEDS.forEach((s, k) => { s.rel = s.r < RAD * 0.34 ? 99 : s.r < RAD * 0.52 && hash(k, 4) > 0.45 ? 99 : 2.98 + (1 - s.r / RAD) * 1.5 + hash(k, 5) * 0.35; });
  first.forEach((q, i) => (SEEDS[q.k].rel = [2.52, 2.66, 2.8][i]));
}
const nearest = (x, z) => { let best = 0, d = 1e9; SEEDS.forEach((s, k) => { const q = (s.x - x) ** 2 + (s.z - z) ** 2; if (q < d) { d = q; best = k; } }); return best; };
const CELL = [], PT = [], NN = [], SHAPE = [], SPECK = [];
// 网格顶点吸到分块的交界线上，再整体扭一扭：裂口是顺滑的折线，不是锯齿
const AR = [], XZ = [];
for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = (i / NU) * TAU, r = 0.02 + (j / (NV - 1)) * (RAD - 0.035), x = Math.cos(a) * r, z = Math.sin(a) * r; AR.push([a, r]); XZ.push([x, z]); CELL.push(nearest(x, z)); }
for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
  const k = j * NU + i, s1 = SEEDS[CELL[k]]; let [x, z] = XZ[k], best = 0.045, move = null;
  for (const q of [j * NU + ((i + 1) % NU), j * NU + ((i + NU - 1) % NU), Math.min(NV - 1, j + 1) * NU + i, Math.max(0, j - 1) * NU + i]) {
    if (CELL[q] === CELL[k]) continue;
    const s2 = SEEDS[CELL[q]], ux = s2.x - s1.x, uz = s2.z - s1.z, l = Math.hypot(ux, uz), d = ((x - (s1.x + s2.x) / 2) * ux + (z - (s1.z + s2.z) / 2) * uz) / l;
    if (Math.abs(d) < best) { best = Math.abs(d); move = [(-d * ux) / l, (-d * uz) / l]; }
  }
  if (move) { x += move[0]; z += move[1]; }
  x += 0.06 * noise(x * 3.1 + z * 2.3, 3) + 0.018 * noise(x * 9 - z * 7, 5); z += 0.06 * noise(z * 3.3 - x * 2.1, 8) + 0.018 * noise(z * 9 + x * 6, 9);
  const a = Math.atan2(z, x), r = j === NV - 1 ? AR[k][1] : Math.min(RAD - 0.02, Math.max(0.01, Math.hypot(x, z)));
  PT[k] = canopy(a, r); NN[k] = normal(a, r);
  SHAPE[k] = (0.86 + 0.22 * noise(x * 2.4 + 9, 11) + 0.17 * noise(z * 2.4, 13) + 0.1 * noise((x + z) * 7, 17)) * (1 - 0.45 * seg(r / RAD, 0.9, 1));
  SPECK[k] = clamp(noise(x * 9, 21) + noise(z * 9, 23));
}
const depthAt = (t) => 0.008 + 0.175 * seg(t, 0, 2.3) ** 0.85;
const lift = (k, d) => [0, 1, 2].map((c) => PT[k][c] + NN[k][c] * d);

// 盖在伞上的雪层；脱落过的地方扣掉，之后再落一层薄雪
function cover(t) {
  const D = new Float32Array(NU * NV), acc = depthAt(t);
  for (let k = 0; k < NU * NV; k++) {
    const rel = SEEDS[CELL[k]].rel - 0.24;
    D[k] = t >= rel ? Math.max(-0.03, (SPECK[k] - 0.25) * 0.05 * clamp((t - rel - 0.7) / 1.8) - 0.004) : acc * SHAPE[k] - 0.03 * (1 - SPECK[k]) * (1 - seg(t, 0.2, 2));
    if (D[k] < 0.006) D[k] = -0.03;
  }
  const V = [], N = [];
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const k = j * NU + i; V[k] = lift(k, D[k]); }
  const p = [], n = [];
  const vn = (i, j) => { const k = j * NU + ((i + NU) % NU), a = V[j * NU + ((i + 1) % NU)], b = V[j * NU + ((i - 1 + NU) % NU)], c = V[Math.min(NV - 1, j + 1) * NU + ((i + NU) % NU)], d = V[Math.max(0, j - 1) * NU + ((i + NU) % NU)], x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; const q = norm([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]); return q[0] * NN[k][0] + q[1] * NN[k][1] + q[2] * NN[k][2] < 0 ? q.map((v) => -v) : q; };
  const NORM = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) NORM[j * NU + i] = vn(i, j);
  for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) {
    const q = [j * NU + i, j * NU + ((i + 1) % NU), (j + 1) * NU + ((i + 1) % NU), (j + 1) * NU + i];
    if (q.every((k) => D[k] < 0)) continue;
    for (const c of [0, 1, 2, 0, 2, 3]) { p.push(...V[q[c]]); n.push(...NORM[q[c]]); }
  }
  // 伞沿的雪唇
  for (let i = 0; i < NU; i++) { const a = (NV - 1) * NU + i, b = (NV - 1) * NU + ((i + 1) % NU); if (D[a] < 0 || D[b] < 0) continue; const q = [V[a], V[b], PT[b], PT[a]]; for (const c of [0, 1, 2, 0, 2, 3]) { p.push(...q[c]); n.push(...norm([PT[a][0], 0.25, PT[a][2]])); } }
  return { p, n };
}
// 每一块雪单独做成一件
function clumpGeom(k) {
  const p = [], n = [], rel = SEEDS[k].rel, acc = depthAt(Math.min(rel, DUR)), mine = (i, j) => j >= 0 && j < NV - 1 && CELL[j * NU + ((i + NU) % NU)] === k;
  for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) {
    if (!mine(i, j)) continue;
    const q = [j * NU + i, j * NU + ((i + 1) % NU), (j + 1) * NU + ((i + 1) % NU), (j + 1) * NU + i], top = q.map((c) => lift(c, acc * SHAPE[c] * 1.08)), bot = q.map((c) => lift(c, 0.012));
    for (const c of [0, 1, 2, 0, 2, 3]) { p.push(...top[c]); n.push(...NN[q[c]]); }
    for (const c of [0, 2, 1, 0, 3, 2]) { p.push(...bot[c]); n.push(...NN[q[c]].map((v) => -v)); }
    for (const [a, b, di, dj] of [[0, 1, 0, -1], [1, 2, 1, 0], [2, 3, 0, 1], [3, 0, -1, 0]]) if (!mine(i + di, j + dj)) { const e = [top[a][0] - top[b][0], top[a][1] - top[b][1], top[a][2] - top[b][2]], nn = norm([-e[2], 0.1, e[0]]); const s = [top[a], top[b], bot[b], bot[a]]; for (const c of [0, 1, 2, 0, 2, 3]) { p.push(...s[c]); n.push(...nn); } }
  }
  return { p, n };
}
const axisRot = (ax, a) => { const [x, y, z] = ax, c = Math.cos(a), s = Math.sin(a), d = 1 - c; return [c + x * x * d, y * x * d + z * s, z * x * d - y * s, 0, x * y * d - z * s, c + y * y * d, z * y * d + x * s, 0, x * z * d + y * s, y * z * d - x * s, c + z * z * d, 0, 0, 0, 0, 1]; };

let R, M, CLUMPS, STATIC;
function fly(k, t) {
  const s = SEEDS[k], t0 = s.rel, local = canopy(s.a, s.r), out = [Math.cos(s.a), -0.35 - 0.3 * s.r / RAD, Math.sin(s.a)];
  if (t < t0 - 0.24) return null;
  if (t < t0) { const u = ((t - t0 + 0.24) / 0.24) ** 2; return { m: m4.mul(umb(t), m4.t(...out.map((v) => v * 0.2 * u)), m4.t(0, 0.03 * u, 0)) }; }
  const M0 = m4.mul(umb(t0), m4.t(...out.map((v) => v * 0.2))), c = m4.apply(M0, local), ax = m4.apply(umb(t0), [0, 1, 0]), o = m4.apply(umb(t0), [0, 0, 0]), up = norm(ax.map((v, i) => v - o[i])), r = c.map((v, i) => v - o[i]);
  const w = spin.w(t0) * 0.55 + 0.7, tang = [up[1] * r[2] - up[2] * r[1], up[2] * r[0] - up[0] * r[2], up[0] * r[1] - up[1] * r[0]].map((v) => v * w), rad = norm([r[0], 0, r[2]]);
  const v = [tang[0] + rad[0] * 0.9, 0.5 + 0.4 * hash(k, 8), tang[2] + rad[2] * 0.9];
  const y = (tau) => c[1] + v[1] * tau - 0.5 * G * tau * tau;
  const land = (v[1] + Math.sqrt(v[1] * v[1] + 2 * G * Math.max(0, c[1] - 0.08))) / G, tau = Math.min(t - t0, land);
  const pos = [c[0] + v[0] * tau, y(tau), c[2] + v[2] * tau];
  if (t - t0 < land) return { m: m4.mul(m4.t(...pos), axisRot(norm([hash(k, 1) - 0.5, hash(k, 2) - 0.5, hash(k, 3) - 0.5]), tau * (3 + 4 * hash(k, 6))), m4.t(-c[0], -c[1], -c[2]), M0) };
  return { land: pos, age: t - t0 - land, v };
}

function clumpDraws(t) {
  const draws = [], bits = [];
  SEEDS.forEach((s, k) => {
    if (s.rel > DUR) return;
    const f = fly(k, t); if (!f) return;
    if (f.m) draws.push({ mesh: CLUMPS[k], m: f.m, c: lin('#f3f7fd'), rough: 0.9, mat: 1 });
    else for (let i = 0; i < 16; i++) { const a = hash(k, i) * TAU, sp = 0.15 + 0.75 * hash(k, i, 2), e = 1 - Math.exp(-f.age * 5), rr = (i < 3 ? 0.11 : 0.035 + 0.045 * hash(k, i, 3)); bits.push({ m: m4.mul(m4.t(f.land[0] + Math.cos(a) * sp * e * 0.55 + f.v[0] * 0.08 * e, rr * 0.55 + Math.max(0, Math.sin(clamp(f.age / 0.3) * Math.PI)) * 0.2 * hash(k, i, 4), f.land[2] + Math.sin(a) * sp * e * 0.55 + f.v[2] * 0.08 * e), m4.s(rr, rr * 0.7, rr)) }); }
  });
  if (bits.length) draws.push({ mesh: M.ball, list: bits, c: lin('#eef3fb'), rough: 0.9, mat: 1 });
  return draws;
}

const hook = `void surface(inout vec3 alb, inout float rough, inout float metal, inout vec3 emit, inout vec3 N, vec3 P){
  if(prm.w==1.){ N=normalize(N+.22*(vec3(vn(P*22.),vn(P*22.+5.),vn(P*22.+9.))-.5)); alb*=.95+.08*fbm(P*7.); emit=alb*vec3(.01,.02,.05); }
  if(prm.w==2.){ float a=atan(lp.z,lp.x), r=length(lp.xz)/${RAD.toFixed(2)};
    float rib=abs(fract(a*${RIBS}./6.28318+.5)-.5); alb*=.9+.18*fbm(lp*11.);
    alb*=1.-.3*smoothstep(.06,.0,rib)*step(.09,r); alb*=1.+.12*smoothstep(.25,.5,rib);
    if(abs(r-.86)<.012||abs(r-.62)<.006) alb=vec3(.85,.56,.09);
    if(r>.975) alb=vec3(.05,.006,.006);
    emit=alb*.07; }
  if(prm.w==3.){ float g=vn(vec3(lp.x*3.,P.y*16.,lp.z*3.)); alb*=.85+.25*g; }
  if(prm.w==4.){ alb*=.8+.35*vn(P*38.); N=normalize(N+.35*(vec3(vn(P*45.),vn(P*45.+3.),vn(P*45.+7.))-.5)); }
  if(prm.w==5.){ alb*=.75+.45*fbm(P*9.); float cap=smoothstep(.45,.75,N.y+.25*fbm(P*14.)-.1); alb=mix(alb,vec3(.86,.9,.95),cap); }
  if(prm.w==6.){ N=normalize(N+.1*(vec3(vn(P*14.),vn(P*14.+5.),vn(P*14.+9.))-.5)); alb*=.94+.09*fbm(P*1.7); }
}`;
const bg = `vec3 bg(vec3 ro, vec3 rd){ float c=fbm(vec3(rd.x*3.,rd.y*7.,rd.z*3.)); return mix(vec3(.56,.62,.71), vec3(.33,.41,.54), smoothstep(-.05,.35,rd.y))*(.9+.2*c); }`;

function scenery() {
  const D = [];
  D.push({ mesh: R.mesh(geo.grid(120, 120, (u, v) => { const x = (u - 0.5) * 34, z = 9 - v * 30; return [x, 0.16 * noise(x * 0.9, 1) * noise(z * 0.9, 2) + 0.06 * noise(x * 2.3 + z, 3) - 0.02 + seg(-z, 6, 16) * (0.9 + 0.5 * noise(x * 0.5, 7)), z]; })), c: lin('#e6edf8'), rough: 0.95, mat: 6, noShadow: true });
  // 竹篱
  const post = R.mesh(geo.cyl(14));
  const posts = []; for (let i = 0; i < 46; i++) posts.push({ m: m4.mul(m4.t(-9 + i * 0.4, 0, -6.2 + 0.05 * hash(i, 2)), m4.s(0.085, 1.55 + 0.12 * hash(i, 1), 0.085)) });
  D.push({ mesh: post, list: posts, c: lin('#7b6a3c'), rough: 0.6, mat: 3 });
  for (const y of [0.45, 1.25]) D.push({ mesh: post, m: m4.seg([-9.2, y, -6.08], [9.2, y, -6.08], 0.06), c: lin('#4c3b22'), rough: 0.7, mat: 3 });
  D.push({ mesh: M.ball, list: posts.map((q, i) => ({ m: m4.mul(m4.t(-9 + i * 0.4, 1.57 + 0.12 * hash(i, 1), -6.2), m4.s(0.15, 0.08, 0.15)) })), c: lin('#eef3fb'), rough: 0.9, mat: 1 });
  // 石灯笼
  const stone = lin('#5f666d'), L = (g, y, x = -3.45, z = -1.9) => D.push({ mesh: R.mesh(g), m: m4.t(x, y, z), c: stone, rough: 0.9, mat: 5 });
  L(geo.lathe([[0, 0], [0.55, 0], [0.55, 0.16], [0.26, 0.26], [0.2, 1.05], [0.3, 1.15], [0.52, 1.2], [0.52, 1.34], [0, 1.34]], 6), 0); L(geo.box(0.52, 0.5, 0.52, 0.04), 1.6); L(geo.lathe([[0, 0], [0.9, 0], [0.55, 0.22], [0.16, 0.42], [0.1, 0.52], [0.18, 0.62], [0, 0.74]], 6), 1.84);
  // 枯树
  const branch = (a, b, r, depth, seed) => { D.push({ mesh: post, m: m4.seg(a, b, r), c: lin('#2e2622'), rough: 0.9, mat: 5 }); if (depth > 0) for (let i = 0; i < 3; i++) { const d = b.map((v, k) => v - a[k]), len = Math.hypot(...d) * (0.62 + 0.15 * hash(seed, i)), dir = norm([d[0] + (hash(seed, i, 1) - 0.5) * 2.4, d[1] * 0.75 + hash(seed, i, 2) * 0.5, d[2] + (hash(seed, i, 3) - 0.5) * 1.2]), s = a.map((v, k) => v + d[k] * (0.55 + 0.45 * (i / 2))); branch(s, s.map((v, k) => v + dir[k] * len), r * 0.55, depth - 1, seed * 3 + i + 1); } };
  branch([5.2, 0, -6.8], [4.9, 1.7, -6.9], 0.13, 4, 5); branch([-6.5, 0, -9], [-6.1, 2.0, -9], 0.15, 4, 9); branch([1.9, 0, -11], [2.0, 1.8, -11], 0.13, 4, 2);
  return D;
}

function umbrella(t) {
  const U = umb(t), H0 = m4.mul(BASE, m4.rz(jerk(t))), D = [];
  D.push({ mesh: M.canopy, m: U, c: lin('#d5141c'), rough: 0.5, mat: 2 });
  D.push({ mesh: M.cap, m: m4.mul(U, m4.t(0, 0.0, 0)), c: lin('#1c0d08'), rough: 0.3 });
  const ribs = []; for (let i = 0; i < RIBS; i++) { const a = (i / RIBS) * TAU, tip = canopy(a, RAD + 0.06); ribs.push({ m: m4.mul(U, m4.seg(tip, canopy(a, RAD * 0.55), 0.016)) }); ribs.push({ m: m4.mul(U, m4.seg(canopy(a, RAD * 0.55).map((v, k) => v - (k === 1 ? 0.03 : 0)), [0, -0.95, 0], 0.012)) }); }
  D.push({ mesh: M.rod, list: ribs, c: lin('#c99a52'), rough: 0.45, mat: 3 });
  D.push({ mesh: M.rod, m: m4.mul(U, m4.seg([0, 0.1, 0], [0, -3.1, 0], 0.062)), c: lin('#b8823a'), rough: 0.35, mat: 3 });
  D.push({ mesh: M.rod, list: [-0.95, -2.0, -2.85].map((y) => ({ m: m4.mul(U, m4.seg([0, y, 0], [0, y - 0.09, 0], 0.085)) })), c: lin('#3a1a0c'), rough: 0.4 });
  // 握柄的毛线手套和袖子；拇指跟着捻动
  const HH = m4.mul(H0, m4.t(0, -0.45, 0)), at = (p) => m4.apply(HH, p), tw = Math.sin(spin(t) * 0.0 + jerk(t) * 8), wool = lin('#1f5f8b');
  D.push({ mesh: M.ball, m: m4.mul(HH, m4.t(0.1, -2.02, 0.03), m4.s(0.25, 0.3, 0.23)), c: wool, rough: 0.95, mat: 4 });
  D.push({ mesh: M.limb, m: m4.seg(at([0.12, -1.86, 0.08]), at([-0.13, -1.84 + tw * 0.08, 0.12]), 0.075), c: wool, rough: 0.95, mat: 4 });
  for (let i = 0; i < 3; i++) D.push({ mesh: M.limb, m: m4.seg(at([0.15, -2.0 - i * 0.105, 0.1]), at([-0.1, -2.02 - i * 0.105, 0.12]), 0.062), c: wool, rough: 0.95, mat: 4 });
  D.push({ mesh: M.limb, m: m4.seg(at([0.2, -2.1, 0]), at([1.0, -2.75, 0.2]), 0.21), c: wool, rough: 0.95, mat: 4 });
  D.push({ mesh: M.limb, m: m4.seg(at([0.34, -2.22, 0.035]), at([0.55, -2.39, 0.09]), 0.225), c: lin('#f1ece2'), rough: 0.95, mat: 4 });
  const q0 = at([0.72, -2.52, 0.14]), q1 = at([2.7, -3.15, 2.3]);   // 厚棉衣袖子，几道绗缝
  for (let i = 0; i < 5; i++) D.push({ mesh: M.limb, m: m4.seg(q0.map((v, k) => lerp(v, q1[k], i / 5)), q0.map((v, k) => lerp(v, q1[k], (i + 1.12) / 5)), 0.3 + i * 0.035), c: lin('#2c3f63'), rough: 0.95, mat: 4 });
  return D;
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '伞上积雪变厚，手一捻伞柄，雪一块块甩出去', view: '全场', hero: '红伞占画面高八成', cam: '不动', why: '积和落都要看清位置' }],
  events: [{ t: 2.35, what: '捻伞' }, { t: 2.52, what: '第一块脱落' }],
  load() {
    R = R3(W, H, { bg, hook });
    M = { ball: R.mesh(geo.sphere(16)), rod: R.mesh(geo.cyl(10)), limb: R.mesh(geo.lathe([[0, -0.12], [0.6, -0.09], [0.93, 0.02], [1, 0.15], [1, 0.85], [0.93, 0.98], [0.6, 1.09], [0, 1.12]], 20)), canopy: R.mesh(geo.grid(192, 30, (u, v) => canopy(u * TAU, 0.001 + v * (RAD - 0.001)), true)), cap: R.mesh(geo.lathe([[0, -0.03], [0.14, -0.03], [0.11, 0.05], [0.05, 0.1], [0.06, 0.17], [0, 0.2]], 24)), snow: R.mesh(null, true) };
    CLUMPS = SEEDS.map((s, k) => (s.rel <= DUR ? R.mesh(clumpGeom(k)) : null));
    STATIC = scenery();
  },
  draw(ctx, t) {
    M.snow.set(cover(t));
    const flakes = [];
    for (let i = 0; i < 900; i++) {
      const sp = 0.45 + 0.35 * hash(i, 2), y = 6 - ((hash(i, 3) * 6.3 + t * sp) % 6.3), x = (hash(i, 4) - 0.5) * 12 + Math.sin(t * 1.3 + i) * 0.14 + t * 0.1, z = -7 + hash(i, 5) * 11.5, r = 0.011 + 0.014 * hash(i, 6);
      flakes.push({ m: [r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, x, y, z, 1] });
    }
    ctx.drawImage(R.frame({
      cam: CAM, t,
      draws: [...STATIC, ...umbrella(t), { mesh: M.snow, m: umb(t), c: lin('#f3f7fd'), rough: 0.9, mat: 1 }, ...clumpDraws(t), { mesh: M.ball, list: flakes, c: lin('#ffffff'), rough: 1, emit: 0.35, noShadow: true }],
      sun: [-0.5, 0.85, 0.35], sunCol: [0.62, 0.63, 0.66], sky: [0.62, 0.69, 0.82], ground: [0.33, 0.35, 0.4],
      box: { c: [0, 1, -0.5], r: 5.5 }, soft: 0.01, ex: 0.96, vg: 0.3, sat: 1.1, aoR: 0.3, aoK: 0.95,
    }), 0, 0);
  },
};
