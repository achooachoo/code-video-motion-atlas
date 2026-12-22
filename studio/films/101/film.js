// 101 口型同步：黏土小怪捏着一朵蒲公英念“八、衣、乌”。闭唇爆破震掉几根绒毛，展唇露两排牙，圆唇把整朵吹散，一根飘回来落在鼻尖上。
// 角色是显卡里现算的三维黏土（距离场），嘴形由音素时间表给出的一组数值决定；绒毛、前景草、声音条用画布画。只看 t，不记上一帧。
import { gl, lens, NOISE } from '/kit/gl.js';
import { clamp, lerp, seg, ease, keys, spring, hash, layer, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6;
const BA = 1.25, YI = 2.375, WU = 3.5, LAND = 5.2;            // 三个音节的起音与绒毛落到鼻尖的时刻，和 sound.py 对齐
const CAM = { eye: [0.4, 0.05, 7.0], at: [0.4, 0.05, 0] };

/* ───────── 口型表 ───────── */
// [半宽, 上开口, 下开口, 前突, 唇厚, 上牙, 下牙, 嘴角上翘, 鼓腮, 下巴, 舌头, 圆唇度]
const REST = [0.29, 0, 0, 0.045, 0.054, 0, 0, 0.05, 0, 0, 0, 0.25];
const INH = [0.17, 0.04, 0.055, 0.08, 0.062, 0, 0, 0.0, 0, 0.01, 0, 0.8];
const MBP = [0.235, 0, 0, 0.040, 0.054, 0, 0, -0.012, 1.15, -0.02, 0, 0.45];
const AA = [0.36, 0.11, 0.30, 0.06, 0.062, 0.070, 0, 0.04, 0.12, 0.13, 1, 0.12];
const II = [0.54, 0.096, 0.112, 0.030, 0.050, 0.102, 0.096, 0.115, 0.3, 0, 0, 0.0];
const UU = [0.090, 0.092, 0.098, 0.31, 0.094, 0, 0, 0.0, -0.9, 0.035, 0, 1.0];
const HM = [0.31, 0, 0, 0.035, 0.048, 0, 0, 0.14, 0.25, 0, 0, 0.2];
const mx = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const TRACK = [
  [0, REST], [0.6, REST], [0.8, INH, ease.glide], [1.0, MBP, ease.glide], [BA - 0.035, MBP],                     // 爆破前先合唇、鼓腮，提前六帧
  [BA + 0.05, mx(REST, AA, 1.1), ease.arrive], [BA + 0.14, AA, ease.move], [1.60, mx(REST, AA, 0.92)], [1.93, REST, ease.move],
  [YI - 0.2, REST], [YI - 0.02, mx(REST, II, 1.04), ease.arrive], [YI + 0.1, II], [2.86, mx(REST, II, 0.96)], [3.1, REST, ease.move],
  [3.2, REST], [WU - 0.03, UU, ease.arrive], [4.12, UU], [4.5, REST, ease.move],
  [LAND + 0.05, REST], [LAND + 0.4, HM, ease.move], [DUR, HM],
];
let ENV = [];
const env = (t) => ENV[clamp(Math.floor(t * 96), 0, ENV.length - 1)] || 0;
function mouth(t) {
  const m = keys(t, TRACK).slice();
  const e = env(t), vow = seg(t, BA + 0.08, BA + 0.14) * (1 - seg(t, 1.6, 1.75));        // 元音段里开口跟着响度呼吸
  m[2] *= 1 + vow * 0.22 * (e - 0.6); m[1] *= 1 + vow * 0.18 * (e - 0.6);
  if (t > YI && t < 2.9) m[0] += 0.02 * (e - 0.55);
  return m;
}
// 上、下唇中线各取 8 个点（右半边，从唇中到嘴角），显卡里按左右对称用
function lips(m) {
  const [w, hu, hl, , th, , , smile, , , tongue, round] = m, a = w + th * 0.45, bu = hu + th * 0.78, bl = hl + th * 0.9;
  const eu = lerp(0.78, 1.0, Math.max(round, clamp(tongue))), U = [], L = [];
  for (let i = 0; i < 8; i++) {
    const s = i / 7, th2 = (Math.PI / 2) * (1 - s), x = a * Math.cos(th2), sn = Math.max(0, Math.sin(th2)), cy = smile * (x / a) ** 2;
    const bow = 0.024 * (1 - round) * Math.exp(-((x / 0.085) ** 2));
    U.push(x, cy + bu * sn ** eu - bow); L.push(x, cy - bl * sn ** eu);
  }
  return { U, L, a };
}

/* ───────── 头的姿势 ───────── */
const PIV = [0, -0.5, 0];
function pose(t) {
  const yaw = keys(t, [[0, 0.30], [0.55, 0.27], [1.0, 0.13], [2.0, 0.08], [2.4, -0.03], [3.0, 0.0], [3.3, 0.36, ease.move], [3.52, 0.46, ease.arrive], [4.2, 0.43], [4.75, 0.14, ease.glide], [LAND, 0.0, ease.glide], [DUR, -0.015]]);
  const pitch = keys(t, [[0, 0.05], [0.8, -0.04], [1.0, 0.07], [BA - 0.04, 0.08], [BA + 0.08, -0.10, ease.arrive], [1.8, 0.0, ease.glide], [YI, -0.04], [3.0, 0], [3.3, -0.09], [WU + 0.05, 0.05, ease.arrive], [4.4, 0.0], [LAND - 0.3, -0.06], [LAND + 0.08, 0.07, ease.arrive], [LAND + 0.5, 0.02, ease.glide], [DUR, 0.02]]);
  const roll = keys(t, [[0, -0.05], [1.1, 0.0], [2.2, 0.0], [YI + 0.2, 0.085, ease.glide], [3.0, 0.07], [3.4, -0.02], [4.4, 0.0], [LAND + 0.5, -0.05, ease.glide], [DUR, -0.05]]);
  const off = keys(t, [[0, [0, 0, 0]], [0.8, [0.02, 0.035, -0.02]], [BA - 0.05, [0, 0.01, -0.07], ease.glide], [BA + 0.08, [0.02, 0.02, 0.13], ease.arrive], [1.9, [0, 0, 0], ease.glide], [2.9, [0, 0, 0]], [3.3, [-0.09, 0.05, -0.08], ease.glide], [WU + 0.12, [0.13, -0.01, 0.1], ease.arrive], [4.2, [0.1, 0, 0.07]], [4.8, [0, 0, 0], ease.glide], [DUR, [0, 0, 0]]]);
  const hit = (t0, a) => (t > t0 ? a * Math.exp(-(t - t0) * 5.5) * Math.sin((t - t0) * 19) : 0);
  const sq = 1 + keys(t, [[0, 0], [1.0, -0.035], [BA - 0.04, -0.045], [BA + 0.07, 0.05, ease.arrive], [1.7, 0, ease.glide], [DUR, 0]]) + hit(LAND, -0.012) + 0.006 * Math.sin(t * 2.6);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const rot = ([x, y, z]) => {                       // 先侧倾，再俯仰，最后左右转
    const x1 = x * cr - y * sr, y1 = x * sr + y * cr;
    const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
    return [x1 * cy + z2 * sy, y2, -x1 * sy + z2 * cy];
  };
  const H0 = rot([1, 0, 0]), H1 = rot([0, 1, 0]), H2 = rot([0, 0, 1]);
  const k = 1 / Math.sqrt(sq);
  const world = (q) => { const d = [(q[0] - PIV[0]) * k, (q[1] - PIV[1]) * sq, (q[2] - PIV[2]) * k], r = rot(d); return r.map((v, i) => v + PIV[i] + off[i]); };
  const local = (p) => { const d = p.map((v, i) => v - PIV[i] - off[i]); return [H0, H1, H2].map((h, i) => h[0] * d[0] + h[1] * d[1] + h[2] * d[2] + PIV[i]); };
  return { H0, H1, H2, off, sq, world, local };
}
// 蒲公英的球心：爆破时抖一下，吹气时被压弯再弹回
function puffAt(t) {
  const hit = (t0, a, f, d) => (t > t0 ? a * Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f) : 0);
  const blow = keys(t, [[0, 0], [WU, 0], [WU + 0.22, 0.17, ease.arrive], [4.2, 0.12], [4.55, 0, ease.move], [DUR, 0]]);
  return [1.53 + hit(BA + 0.06, 0.07, 22, 4.5) + blow + hit(4.5, -0.05, 14, 3.2) + 0.008 * Math.sin(t * 2.1), -0.20 - blow * 0.3 + 0.006 * Math.sin(t * 2.7), 0.72];
}

/* ───────── 眼睛 ───────── */
function eyes(t, P) {
  const cam = P.local(CAM.eye), D = P.local(puffAt(t)), away = P.local([2.3, 0.25, 1.4]), nose = [0, -0.04, 1.55], fly = P.local(landingPos(t, P).tuft);
  const mixp = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
  let g = D;
  g = mixp(g, cam, seg(t, 0.86, 0.96));
  g = mixp(g, D, seg(t, 3.0, 3.1));
  g = mixp(g, away, seg(t, 3.75, 3.95));
  g = mixp(g, fly, seg(t, 4.35, 4.55));
  g = mixp(g, nose, seg(t, LAND - 0.22, LAND + 0.04));
  const blink = Math.max(...[0.48, 2.08, 5.62].map((b) => Math.max(0, 1 - Math.abs(t - b) / 0.085)));
  const smileEye = seg(t, YI - 0.08, YI + 0.08) * (1 - seg(t, 2.85, 3.05)), wide = Math.max(seg(t, BA, BA + 0.08) * (1 - seg(t, 1.6, 1.9)), seg(t, WU - 0.05, WU + 0.1) * (1 - seg(t, 4.1, 4.4)), seg(t, LAND - 0.05, LAND + 0.1));
  let up = 50 + wide * 16 + smileEye * 6, dn = 54 - smileEye * 27 + wide * 6;
  up = lerp(up, -24, blink); dn = lerp(dn, 24, blink);
  const raise = 0.015 + 0.075 * seg(t, BA - 0.02, BA + 0.1) * (1 - seg(t, 1.6, 2.0)) - 0.04 * seg(t, 0.9, 1.05) * (1 - seg(t, BA - 0.03, BA + 0.03)) + 0.065 * smileEye + 0.085 * seg(t, WU - 0.2, WU) * (1 - seg(t, 4.2, 4.6)) + 0.07 * seg(t, LAND, LAND + 0.15);
  const tilt = 0.0 + 0.07 * seg(t, LAND, LAND + 0.2) + 0.012 * smileEye;
  return { gaze: g, lids: [(up * Math.PI) / 180, (dn * Math.PI) / 180], brow: [raise, tilt], cross: seg(t, LAND - 0.22, LAND + 0.04) };
}

/* ───────── 绒毛 ───────── */
const NS = 120, RT = 0.37;
const DIRS = Array.from({ length: NS }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / NS, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const BEST = (d) => DIRS.reduce((b, v, i) => (v[0] * d[0] + v[1] * d[1] + v[2] * d[2] > DIRS[b][0] * d[0] + DIRS[b][1] * d[1] + DIRS[b][2] * d[2] ? i : b), 0);
const LANDER = BEST(norm([-0.55, 0.75, 0.35]));
const EARLY = [BEST([-1, 0.1, 0.1]), BEST(norm([-0.8, 0.6, 0.2])), BEST(norm([-0.8, -0.3, 0.5])), BEST(norm([-0.6, 0.3, 0.75])), BEST(norm([-0.9, 0.2, -0.3]))];
const releaseAt = (i) => {
  if (EARLY.includes(i)) return BA + 0.07 + hash(i, 3) * 0.09;
  const n = DIRS[i];
  if (hash(i, 9) < 0.07 && n[0] > 0.1) return 99;                                  // 背风面留几根没吹掉
  return WU + 0.05 + clamp((n[0] + 1) / 2) * 0.34 + hash(i, 4) * 0.12;              // 迎风的先走
};
function catmull(t, K) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const p = (j) => K[clamp(j, 0, K.length - 1)], [t1, b] = p(i), [t2, c] = p(i + 1), [t0, a] = p(i - 1), [t3, d] = p(i + 2), u = clamp((t - t1) / (t2 - t1)), h = t2 - t1;
  return b.map((v, k) => { const m1 = t2 > t0 ? ((c[k] - a[k]) / (t2 - t0)) * h : 0, m2 = t3 > t1 ? ((d[k] - v) / (t3 - t1)) * h : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[k] + (u3 - u2) * m2; });
}
const LEAVE = WU + 0.2;
function landingPos(t, P) {
  const start = add(puffAt(Math.min(t, LEAVE)), mul(DIRS[LANDER], RT)), tip = P.world([0.015, -0.005, 1.075]);
  const rest = norm([0.10, 0.80, 0.59]), sit = add(tip, mul(rest, 0.27));
  if (t < LEAVE) return { tuft: start, axis: DIRS[LANDER], landed: false };
  if (t < LAND) {
    const tuft = catmull(t, [[LEAVE, start], [4.05, [1.33, 0.50, 1.2]], [4.5, [0.85, 0.86, 1.45]], [4.9, [0.30, 0.55, 1.5]], [LAND, sit]]);
    const sway = [Math.sin(t * 7) * 0.28, 1, 0.15], p = seg(t, LEAVE, LEAVE + 0.45), q = seg(t, LAND - 0.3, LAND);
    return { tuft, axis: norm(mx(mx(DIRS[LANDER], sway, p), rest, q)), landed: false };
  }
  const w = Math.exp(-(t - LAND) * 4) * Math.sin((t - LAND) * 17) * 0.28, axis = norm([rest[0] + w + 0.04 * Math.sin((t - LAND) * 5), rest[1], rest[2]]);
  return { tuft: add(tip, mul(axis, 0.27)), axis, landed: true };
}
function seedState(i, t, P) {
  if (i === LANDER) { const L = landingPos(t, P); return { ...L, free: t > LEAVE, big: seg(t, LEAVE, LEAVE + 0.6) }; }
  const n = DIRS[i], t0 = releaseAt(i), tau = t - t0;
  if (tau <= 0) {
    const shake = (t > BA ? 0.05 * Math.exp(-(t - BA) * 5) * Math.sin(t * 34 + i) : 0) + (t > WU ? 0.035 * Math.exp(-(t - WU) * 2) * Math.sin(t * 29 + i * 1.7) : 0);
    const axis = norm([n[0] + shake + seg(t, WU, WU + 0.15) * 0.35, n[1] + shake * 0.6, n[2]]);
    return { tuft: add(puffAt(t), mul(axis, RT)), axis, free: false };
  }
  const early = EARLY.includes(i), start = add(puffAt(t0), mul(n, RT)), k = early ? 2.4 : 2.1;
  const sp = early ? 0.9 + hash(i, 5) * 0.5 : 0.75 + hash(i, 5) ** 1.3 * 2.6;
  const toCam = !early && hash(i, 6) < 0.09 ? 1.7 + hash(i, 7) * 1.2 : 0;
  const v = [sp * (0.6 + 0.4 * hash(i, 11)) + n[0] * 0.8, sp * (hash(i, 8) * 1.1 - 0.25) + n[1] * 1.5, Math.max(-0.15, n[2] * 0.8 + (hash(i, 12) - 0.4) * 0.7) + toCam];
  const e = (1 - Math.exp(-k * tau)) / k;
  const tuft = add(add(start, mul(v, e)), [0.09 * tau + 0.035 * Math.sin(tau * 5 + i), 0.17 * tau + 0.04 * Math.sin(tau * 4 + i * 2.3), 0]);
  const up = [0.22 + 0.35 * Math.sin(tau * 3.4 + i), 1, 0.2 * Math.cos(tau * 2.8 + i)];
  return { tuft, axis: norm(mx(n, up, 1 - Math.exp(-2.4 * tau))), free: true };
}
function projector(C) {
  return (p) => { const d = [p[0] - C.cP[0], p[1] - C.cP[1], p[2] - C.cP[2]], z = d[0] * C.cZ[0] + d[1] * C.cZ[1] + d[2] * C.cZ[2], x = d[0] * C.cX[0] + d[1] * C.cX[1] + d[2] * C.cX[2], y = d[0] * C.cY[0] + d[1] * C.cY[1] + d[2] * C.cY[2]; return [W / 2 + (x / z) * C.foc * (H / 2), H / 2 - (y / z) * C.foc * (H / 2), z, (C.foc * (H / 2)) / z]; };
}
function drawSeeds(ctx, t, P, C) {
  const pr = projector(C), D = puffAt(t), centre = pr(D);
  const list = DIRS.map((_, i) => ({ i, ...seedState(i, t, P) })).map((s) => ({ ...s, z: pr(s.tuft)[2] })).sort((a, b) => b.z - a.z);
  const attached = list.filter((s) => !s.free).length / NS;
  // 绒球背后的柔光，花托
  const glow = ctx.createRadialGradient(centre[0], centre[1], 0, centre[0], centre[1], centre[3] * 0.52);
  glow.addColorStop(0, `rgba(255,253,236,${0.55 * attached})`); glow.addColorStop(0.62, `rgba(255,250,228,${0.24 * attached})`); glow.addColorStop(1, 'rgba(255,250,228,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(centre[0], centre[1], centre[3] * 0.52, 0, 7); ctx.fill();
  const core = () => {
    const bald = 1 - attached, r = centre[3] * (0.075 - 0.024 * bald), g = ctx.createRadialGradient(centre[0] - r * 0.4, centre[1] - r * 0.4, 1, centre[0], centre[1], r);
    g.addColorStop(0, '#f3e8b0'); g.addColorStop(1, '#8f8a3a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(centre[0], centre[1], r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5c8f24'; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.22;
    for (let k = 0; k < 7; k++) { const a = Math.PI * (0.08 + k * 0.14); ctx.beginPath(); ctx.moveTo(centre[0] + Math.cos(a) * r * 0.7, centre[1] + Math.sin(a) * r * 0.7); ctx.quadraticCurveTo(centre[0] + Math.cos(a) * r * 1.7, centre[1] + Math.sin(a) * r * 1.2, centre[0] + Math.cos(a) * r * 1.6, centre[1] + r * (1.2 + Math.sin(a))); ctx.stroke(); }
    ctx.fillStyle = '#6d6a2a'; for (let k = 0; k < 26; k++) { const a = k * 2.4, q = Math.sqrt(k / 26) * r * 0.85; ctx.beginPath(); ctx.arc(centre[0] + Math.cos(a) * q, centre[1] + Math.sin(a) * q, r * 0.07, 0, 7); ctx.fill(); }
  };
  let done = false;
  ctx.lineCap = 'round';
  for (const s of list) {
    if (!done && s.z < centre[2]) { core(); done = true; }
    const lander = s.i === LANDER, big = lander ? 1 + (s.big || 0) * (0.9 - 0.25 * seg(t, LAND - 0.25, LAND)) : 1;
    const { tuft, axis } = s, T = pr(tuft), foot = pr(add(tuft, mul(axis, lander && s.free ? -0.27 : -0.27)));
    if (T[2] < 1.4) continue;
    const blur = clamp((centre[2] - T[2] - 0.45) / 2.4), front = !s.free ? clamp(0.5 + (centre[2] - T[2]) / RT, 0.25, 1) : 1;
    const al = front * (1 - blur * 0.6), wid = (lander ? 2.4 + 2.2 * (s.big || 0) : 1.55) + blur * 7;
    const u = norm(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(axis, u);
    if (lander && s.free) { ctx.strokeStyle = `rgba(110,42,8,${0.5 * (s.big || 0)})`; ctx.lineWidth = 11; }
    if (lander && s.free) { const R0 = T[3] * 0.19, g = ctx.createRadialGradient(T[0], T[1], 0, T[0], T[1], R0); g.addColorStop(0, `rgba(255,253,240,${0.55 * (s.big || 0)})`); g.addColorStop(1, 'rgba(255,253,240,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(T[0], T[1], R0, 0, 7); ctx.fill(); }
    const tips = [];
    for (let k = 0; k < 15; k++) {
      const a = (k / 15) * 6.283 + s.i, rr = 0.092 * big * (0.75 + 0.35 * hash(s.i, k));
      tips.push(pr(add(tuft, add(mul(u, Math.cos(a) * rr), add(mul(v, Math.sin(a) * rr), mul(axis, 0.045 + 0.025 * hash(k, s.i)))))));
    }
    const rays = () => { ctx.beginPath(); for (const p of tips) { ctx.moveTo(T[0], T[1]); ctx.quadraticCurveTo((T[0] + p[0]) / 2, (T[1] + p[1]) / 2 + 2, p[0], p[1]); } ctx.stroke(); };
    if (lander && s.free) rays();                                                   // 落在脸上的那根衬一圈暗边，在橘色皮肤上也看得清
    ctx.strokeStyle = `rgba(255,253,240,${0.82 * al})`; ctx.lineWidth = wid; rays();
    ctx.fillStyle = `rgba(255,255,250,${al})`; ctx.beginPath(); for (const p of tips) { ctx.moveTo(p[0] + wid, p[1]); ctx.arc(p[0], p[1], wid * 0.85, 0, 7); } ctx.fill();
    ctx.strokeStyle = `rgba(250,244,214,${0.7 * al})`; ctx.lineWidth = wid * 0.8; ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke();
    const back = pr(add(tuft, mul(axis, lander && s.free ? -0.17 : -0.19)));
    ctx.strokeStyle = `rgba(122,82,34,${0.95 * al})`; ctx.lineWidth = (lander ? 8 : 3.6) + blur * 8; ctx.beginPath(); ctx.moveTo(foot[0], foot[1]); ctx.lineTo(back[0], back[1]); ctx.stroke();
  }
  if (!done) core();
}
// 圆唇吹出的气：几缕从嘴边向绒球流过去的细线
function drawBreath(ctx, t, P, C) {
  const a = seg(t, WU + 0.01, WU + 0.1) * (1 - seg(t, WU + 0.45, WU + 0.75)); if (a <= 0) return;
  const pr = projector(C), from = pr(P.world([0.03, -0.41, 1.36])), to = pr(add(puffAt(t), [-0.28, 0, 0]));
  ctx.lineCap = 'round';
  for (let k = 0; k < 9; k++) {
    const off = (hash(k, 21) - 0.5) * 2, ph = (t * 2.6 + hash(k, 22)) % 1, u0 = ph, u1 = Math.min(1, ph + 0.32);
    const pt = (u) => [lerp(from[0], to[0], u) + 6 * Math.sin(u * 9 + k), lerp(from[1], to[1], u) + off * (10 + 85 * u) + 8 * Math.sin(u * 7 + k * 2)];
    ctx.strokeStyle = `rgba(255,255,255,${0.62 * a * Math.sin(Math.PI * ph)})`; ctx.lineWidth = 3 + 3 * hash(k, 23);
    ctx.beginPath(); for (let j = 0; j <= 10; j++) { const p = pt(lerp(u0, u1, j / 10)); j ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
  }
}

/* ───────── 近处的草和雏菊（虚化，只画一次） ───────── */
function clump(name, seed, x0, x1, hmin, hmax, n, blur, flowers) {
  return layer(name, W, 420, (c) => {
    c.filter = `blur(${blur}px)`;
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, hash(seed, i)), h = lerp(hmin, hmax, hash(seed, i, 1) ** 1.3), lean = (hash(seed, i, 2) - 0.5) * 150, wd = 8 + 16 * hash(seed, i, 3);
      const g = c.createLinearGradient(0, 420, 0, 420 - h);
      const light = hash(seed, i, 4);
      g.addColorStop(0, '#1d4a0c'); g.addColorStop(1, light > 0.6 ? '#b9d93a' : light > 0.3 ? '#6fae22' : '#3f7d17');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - wd, 440);
      c.quadraticCurveTo(x - wd * 0.5 + lean * 0.2, 420 - h * 0.6, x + lean, 420 - h);
      c.quadraticCurveTo(x + wd * 0.6 + lean * 0.25, 420 - h * 0.55, x + wd, 440); c.fill();
    }
    for (const [fx, fy, r] of flowers) {
      c.strokeStyle = '#4c8a1c'; c.lineWidth = 9; c.beginPath(); c.moveTo(fx + 14, 440); c.quadraticCurveTo(fx - 10, 420 - fy * 0.5, fx, 420 - fy); c.stroke();
      c.save(); c.translate(fx, 420 - fy); c.scale(1, 0.72);
      for (let k = 0; k < 17; k++) { c.rotate((Math.PI * 2) / 17); c.fillStyle = k % 2 ? '#fffdf2' : '#eeeadb'; c.beginPath(); c.ellipse(r * 0.66, 0, r * 0.45, r * 0.15, 0, 0, 7); c.fill(); }
      c.fillStyle = '#f2b41a'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, 7); c.fill(); c.restore();
    }
  });
}
function drawFront(ctx, t) {
  const layers = [
    [clump('g1', 3, -60, 520, 60, 250, 90, 5, [[150, 190, 62], [330, 108, 40]]), 0.012, 1.3],
    [clump('g2', 11, 1520, 1990, 70, 260, 90, 6, [[1745, 185, 70], [1610, 95, 38]]), 0.014, 1.7],
    [clump('g3', 23, 420, 1560, 25, 100, 120, 3, []), 0.008, 2.0],
    [clump('g4', 41, -100, 330, 130, 390, 24, 15, []), 0.016, 1.1],
    [clump('g5', 57, 1690, 2040, 140, 400, 22, 16, []), 0.018, 1.4],
  ];
  const gust = t > WU ? Math.exp(-((t - WU - 0.3) ** 2) * 3) : 0;
  layers.forEach(([img, amp, sp], i) => {
    ctx.save(); ctx.translate(960, H + 20);
    ctx.transform(1, 0, -(amp * Math.sin(t * sp + i) + gust * amp * (i % 3 === 1 ? 2.6 : 1)), 1, 0, 0);
    ctx.drawImage(img, -960, -420); ctx.restore();
  });
}
/* ───────── 声音条：三个音节和说话的响度对在一起 ───────── */
function drawTrack(ctx, t) {
  const x0 = 400, x1 = 1400, X = (s) => lerp(x0, x1, (s - 0.6) / 4.1), y = 1050;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(8,22,4,0.72)'); g.addColorStop(0.6, 'rgba(8,22,4,0.55)'); g.addColorStop(1, 'rgba(8,22,4,0)');
  ctx.save(); ctx.translate(900, 1010); ctx.scale(690, 130); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
  for (let x = x0; x <= x1; x += 8) {
    const s = 0.6 + ((x - x0) / (x1 - x0)) * 4.1; let v = 0; for (let k = -2; k <= 2; k++) v = Math.max(v, env(s + k * 0.008));
    const h = 2 + 19 * Math.sqrt(v);
    ctx.fillStyle = s <= t && v > 0.04 ? '#ffd45a' : s <= t ? 'rgba(255,246,222,0.75)' : 'rgba(255,246,222,0.34)';
    ctx.beginPath(); ctx.roundRect(x - 2.5, y - h, 5, h * 2, 2.5); ctx.fill();
  }
  ctx.fillStyle = '#fff6de'; ctx.beginPath(); ctx.roundRect(X(clamp(t, 0.6, 4.7)) - 2, y - 24, 4, 48, 2); ctx.fill();
  [['八 bā', BA, 1.66], ['衣 yī', YI, 2.92], ['乌 wū', WU, 4.16]].forEach(([s, a, b]) => {
    const on = seg(t, a - 0.04, a + 0.04), off = seg(t, b, b + 0.2), hot = on * (1 - off), pop = t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 22) : 0;
    const col = hot > 0.5 ? '#ffd45a' : on > 0.5 ? '#fff6de' : 'rgba(255,246,222,0.5)';
    text(ctx, s, X((a + b) / 2), 1008 - pop * 14, { size: 80 + 10 * hot, weight: 900, fill: col, align: 'center', role: 'decor' });
  });
}

/* ───────── 三维黏土 ───────── */
const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,T,sq,cross_; uniform sampler3D N;
uniform vec3 H0,H1,H2,hOff,gaze,DP; uniform vec4 U0,U1,U2,U3,L0,L1,L2,L3; uniform vec4 M1,M2,M3; uniform vec2 lidA,brow,sway;
out vec4 o;
const vec3 PIV=vec3(0.,-.5,0.), SUN=vec3(-.561,.626,.542);
const float MY=-.41;
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float ell(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float zs(vec2 q){ return .95*sqrt(max(1.-q.x*q.x/1.1236-q.y*q.y/.9801,.12)); }
vec3 toHead(vec3 p){ vec3 d=p-PIV-hOff; vec3 q=vec3(dot(d,H0),dot(d,H1),dot(d,H2)); float k=sqrt(sq); return q*vec3(k,1./sq,k)+PIV; }

vec2 PU[8], PL[8];
void load(){ PU=vec2[8](U0.xy,U0.zw,U1.xy,U1.zw,U2.xy,U2.zw,U3.xy,U3.zw); PL=vec2[8](L0.xy,L0.zw,L1.xy,L1.zw,L2.xy,L2.zw,L3.xy,L3.zw); }
// 一片嘴唇：沿中线的折线挤出去一段，越往嘴角越细
float lipArc(vec2 m,float dz,in vec2 P[8],float rad,inout float open){
  float best=1e3; float taper=mix(.42,1.,M3.w);
  for(int i=0;i<7;i++){ vec2 a=P[i], b=P[i+1], pa=m-a, ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.); float s=(float(i)+h)/7.; float r=rad*mix(1.,taper,s*s*s);
    float d2=length(pa-ba*h); best=min(best,length(vec2(d2,dz))-r); open=max(open,r*.93-d2); }
  return best; }
float curveY(float x,in vec2 P[8]){ for(int i=0;i<7;i++){ if(x<=P[i+1].x) return mix(P[i].y,P[i+1].y,clamp((x-P[i].x)/max(P[i+1].x-P[i].x,1e-5),0.,1.)); } return P[7].y; }

struct Mo { float lip, hole, teeth, tongue, zf; };
Mo mouthAt(vec3 q){
  Mo r=Mo(9.,9.,9.,9.,0.);
  vec3 m=q-vec3(0.,MY,0.); float far=length(vec3(m.x*.8,m.y,m.z-.95));
  if(far>.85){ r.lip=far-.65; return r; }
  float x=abs(m.x), th=M2.x, protr=M1.w; float z0=zs(vec2(q.x,q.y));
  float cr=.25-q.x*q.x-(q.y+.55+M3.y*.75)*(q.y+.55+M3.y*.75); z0=-smin(-z0,-(.33+sqrt(max(cr,0.))),.14); r.zf=z0;
  float dz=max(m.z-(z0+protr),0.)+max(z0-.2-m.z,0.);
  vec2 mm=vec2(x,m.y);
  float ring=-1.; r.lip=min(lipArc(mm,dz,PU,th*mix(.94,1.05,M3.w),ring), lipArc(mm,dz,PL,th*mix(1.14,1.05,M3.w),ring));
  float yu=curveY(x,PU)-th*.90, yl=curveY(x,PL)+th*1.08, edge=PU[7].x;
  float h2=max(max(m.y-curveY(x,PU), curveY(x,PL)-m.y), x-(edge-th*.2)); h2=max(h2, ring);
  if(M1.y+M1.z>.008) r.hole=max(h2, z0-.55-m.z);
  float zt=z0+protr*.45-.075;
  if(M2.y>.006){ float sc=.014*pow(abs(fract(x/.15)-.5)*2.,3.); float up=max(max(yu-M2.y+sc-m.y, m.y-(yu+.07)), max(x-edge*.84, abs(m.z-zt+x*x*.12)-.045)); r.teeth=up-.008; }
  if(M2.z>.006){ float sl=.012*pow(abs(fract(x/.13)-.5)*2.,3.); float lo=max(max(yl-.07-m.y, m.y-(yl+M2.z-sl)), max(x-edge*.76, abs(m.z-zt+.012+x*x*.12)-.045)); r.teeth=min(r.teeth,lo-.008); }
  if(M3.z>.02) r.tongue=ell(vec3(m.x, m.y-(-M1.z+.03), m.z-(zs(vec2(0.,q.y))-.2)), vec3(edge*.62,.02+.085*M3.z,.22));
  return r; }

// 返回距离和材质号：1 皮 2 唇 3 口腔 4 牙 5 舌 6 眼球 7 眼皮 8 眉 9 鼻 10 叶 11 茎 12 耳里 13 手
vec2 headMap(vec3 q){
  vec3 a=vec3(abs(q.x),q.y,q.z);
  float d=ell(q,vec3(1.06,.99,.95));
  d=smin(d, length(q-vec3(0.,-.55-M3.y*.75,.33))-.50, .24);                       // 下巴
  float puff=M3.x;
  d=smin(d, length(a-vec3(.69+.04*max(puff,0.),-.20-.04*max(puff,0.),.46+.01*max(puff,0.)))-(.27+.10*max(puff,0.)), .2-.06*clamp(puff,0.,1.));  // 腮
  if(puff<0.){ float dim=length(a-vec3(.66,-.42,.93))-.22*min(-puff,1.); d=-smin(-d,dim,.16); }
  float ear=ell(a-vec3(1.03,.22,-.08),vec3(.17,.23,.13)); d=smin(d,ear,.07);
  float m0=1.;
  if(length(a-vec3(1.09,.22,.05))<.12) m0=12.;
  d=smin(d, length(q-vec3(0.,-.035,.94))-.118, .045);                              // 鼻
  float nose=length(q-vec3(0.,-.035,.94))-.118; if(nose<d+.012) m0=9.;
  Mo mo=mouthAt(q);
  float k=.05+M1.w*.22; float u=smin(d,mo.lip,k);
  if(mo.lip<d+.008 && q.z>mo.zf+M1.w*.5-.035) m0=2.;
  d=u;
  if(mo.hole<.4){ float c=max(d,-mo.hole+.0); if(mo.hole<.012 && q.z<mo.zf+M1.w-.028) m0=3.; d=c; }
  vec2 res=vec2(d,m0);
  if(mo.teeth<res.x) res=vec2(mo.teeth,4.);
  if(mo.tongue<res.x) res=vec2(mo.tongue,5.);
  // 眼睛
  vec3 ec=vec3(.375,.295,.745); vec3 e=a-ec; float le=length(e);
  if(le<.5){
    float ball=le-.232; if(ball<res.x) res=vec2(ball,6.);
    float shell=max(le-.247, .222-le);
    float up=max(shell, -(e.y*cos(lidA.x)-e.z*sin(lidA.x)));
    float dn=max(shell, -(-e.y*cos(lidA.y)-e.z*sin(lidA.y)));
    dn=max(dn, le-.243);
    float lid=min(up,dn); if(lid<res.x) res=vec2(lid,7.);
    res.x=smin(res.x,lid,.035);
  }
  // 眉
  float br=9.;
  if(a.y>.45){ vec3 b0=vec3(.19,.635+brow.x+brow.y,0.), b1=vec3(.39,.70+brow.x*1.25,0.), b2=vec3(.575,.605+brow.x*.8,0.), prev=b0; prev.z=zs(prev.xy)+.035;
    for(int i=1;i<=9;i++){ float s=float(i)/9.; vec3 c=mix(mix(b0,b1,s),mix(b1,b2,s),s); c.z=zs(c.xy)+.038-.016*s; br=smin(br,cap(a,prev,c,.045-.011*s),.008); prev=c; } }
  if(br<res.x) res=vec2(br,8.);
  // 头顶的小芽
  vec3 s1=vec3(.02,1.075,.02)+vec3(sway.x*.4,0.,sway.y*.4), s2=vec3(.09,1.155,.04)+vec3(sway.x,0.,sway.y);
  float st=min(cap(q,vec3(0.,.92,0.),s1,.037),cap(q,s1,s2,.028)); if(st<res.x) res=vec2(smin(res.x,st,.03),11.);
  vec3 l=q-s2;
  if(length(l)<.45){
    vec3 l1=l-vec3(.135,.045,0.); l1.xy=mat2(.88,-.47,.47,.88)*l1.xy; l1.y-=l1.x*l1.x*1.6;
    vec3 l2=l-vec3(-.12,.02,.01); l2.xy=mat2(.92,.39,-.39,.92)*l2.xy; l2.y-=l2.x*l2.x*1.8;
    float lf=min(ell(l1,vec3(.165,.028,.095)),ell(l2,vec3(.135,.026,.08)))*.8; if(lf<res.x) res=vec2(lf,10.);
  }
  return res; }

vec2 map(vec3 p){
  vec3 q=toHead(p); vec2 r=headMap(q); r.x*=.92;
  float body=ell(p-vec3(0.,-1.66,-.22),vec3(1.0,.84,.8));
  r.x=smin(r.x,body,.17);
  if(body<r.x+.02 && r.y!=2. && r.y!=3.) r.y=1.;
  // 捏着蒲公英的手和手臂
  vec3 hc=vec3(1.17,-1.0,.74);
  float arm=cap(p,vec3(.55,-1.38,.1),hc+vec3(-.08,-.07,-.04),.15);
  float palm=length((p-hc-vec3(-.07,-.04,-.02))*vec3(1.,1.1,1.1))-.17;
  float hand=smin(arm,palm,.09);
  for(int i=0;i<3;i++){ float y=float(i)*.085-.085; float f=min(cap(p,hc+vec3(-.08,y,.10),hc+vec3(.055,y+.008,.085),.047), cap(p,hc+vec3(.055,y+.008,.085),hc+vec3(.075,y,-.03),.043)); hand=smin(hand,f,.022); }
  hand=smin(hand, cap(p,hc+vec3(-.10,.12,.03),hc+vec3(.01,.17,.07),.048), .03);
  if(hand<r.x){ r.y=(hand<arm-.001||length(p-hc)<.3)?13.:1.; }
  r.x=smin(r.x,hand,.05);
  // 花茎
  float stem=cap(p,vec3(1.11,-1.42,.72),hc,.026);
  { vec3 ctl=mix(hc,DP,.5)+vec3(.11,-.02,.01), prev=hc; for(int i=1;i<=7;i++){ float s=float(i)/7.; vec3 c=mix(mix(hc,ctl,s),mix(ctl,DP,s),s); stem=min(stem,cap(p,prev,c,.025-.004*s)); prev=c; } }
  if(stem<r.x) r=vec2(stem,11.);
  return r; }

vec3 nrm(vec3 p){ const vec2 k=vec2(1,-1); const float e=.0022;
  return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
float shadow(vec3 p){ float t=.03, r=1.; for(int i=0;i<34;i++){ float h=map(p+SUN*t).x; r=min(r,9.*h/t); t+=clamp(h,.018,.16); if(r<.002||t>2.6) break; } return clamp(r,0.,1.); }
float ao(vec3 p,vec3 n){ float a=0.,w=1.; for(int i=1;i<=5;i++){ float h=.035*float(i); a+=(h-map(p+n*h).x)*w; w*=.72; } return clamp(1.-a*3.2,0.,1.); }

float n3(vec3 p){ return texture(N,p).r; }
float hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 sky(vec3 rd){
  float az=rd.x/max(-rd.z,.2), el=rd.y/max(-rd.z,.2);
  vec3 c=mix(vec3(.62,.76,.86), vec3(.10,.33,.74), smoothstep(-.03,.12,el)); c=mix(c,vec3(.035,.17,.55),smoothstep(.1,.24,el));
  c+=vec3(1.,.72,.35)*.5*exp(-length(vec2(az+.44,el-.21))*7.);
  float cl=texture(N,vec3(az*.9+T*.006, el*2.6, .37)).r*.68+texture(N,vec3(az*2.6+T*.008,el*6.5,.71)).r*.32;
  float cm=smoothstep(.50,.72,cl)*smoothstep(.0,.07,el);
  c=mix(c, mix(vec3(.62,.70,.86),vec3(1.05,.96,.86),smoothstep(.55,.8,cl)), cm*.9);
  // 远山、树、近坡
  float h1=-.012+.024*sin(az*6.3+1.1)+.010*sin(az*15.+.4);
  c=mix(c, vec3(.16,.34,.42)+vec3(.04)*n3(vec3(az*4.,el*9.,.2)), smoothstep(.004,-.004,el-h1));
  for(int i=0;i<9;i++){ float fi=float(i); float tx=-.42+fi*.105+.03*sin(fi*7.3); float ty=-.047+.022*sin(tx*6.+2.); float rr=.012+.011*fract(fi*.618);
    float dd=length(vec2(az-tx,(el-ty-rr*.8)*.85))+ (n3(vec3(az*11.,el*11.,.6))-.5)*.016; vec3 tc=mix(vec3(.035,.13,.05),vec3(.16,.33,.07),smoothstep(-rr,rr,(el-ty-rr)-(az-tx)*.5));
    c=mix(c,tc,smoothstep(rr+.006,rr-.006,dd)*step(.3,fract(fi*.37+.11))); }
  float h2=-.058+.026*sin(az*4.6+3.9)+.006*sin(az*21.);
  vec3 g2=mix(vec3(.10,.25,.035),vec3(.36,.52,.045),smoothstep(h2-.07,h2,el)); g2*=.8+.45*n3(vec3(az*3.,el*10.,.9));
  c=mix(c,g2,smoothstep(.005,-.005,el-h2));
  float h3=-.112+.014*sin(az*8.+1.);
  vec3 g3=mix(vec3(.028,.11,.012),vec3(.22,.40,.03),smoothstep(-.22,h3,el)); g3*=.65+.75*n3(vec3(az*7.,el*16.,.45));
  c=mix(c,g3,smoothstep(.012,-.012,el-h3));
  // 虚化的小花光斑
  if(el<h2){ vec2 g=vec2(az,el*1.7)/.021; vec2 id=floor(g);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 k=id+vec2(i,j); float h=hsh(k); if(h<.82) continue; vec2 p=k+vec2(hsh(k+3.1),hsh(k+7.7));
      float depth=clamp((h2-el)*7.,0.,1.); float rr=.16+.34*depth*hsh(k+1.3); float dd=length(g-p);
      vec3 fc=hsh(k+5.)>.45?vec3(.95,.93,.82):vec3(.98,.62,.04);
      c=mix(c,fc,smoothstep(rr+.12,rr-.12,dd)*(.45+.35*depth)); } }
  return c; }

void main(){
  load();
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y; vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc), ro=cP;
  vec3 bg=sky(rd), col=bg;
  // 只在包住角色的球里步进
  vec3 oc=ro-vec3(.25,-.35,0.); float b=dot(oc,rd), c2=dot(oc,oc)-2.35*2.35, disc=b*b-c2;
  if(disc>0.){
    float t=max(-b-sqrt(disc),0.), tm=-b+sqrt(disc); vec2 h=vec2(1.); bool hit=false; float minC=1e3;
    for(int i=0;i<150;i++){ h=map(ro+rd*t); if(h.x<.0009){ hit=true; break; } t+=h.x*.82; if(t>tm) break; }
    if(hit){
      vec3 p=ro+rd*t, n=nrm(p), q=toHead(p), v=-rd; float id=h.y;
      vec3 tq=(id==13.||id==11.||q.y<-1.05)?p:q;
      vec3 alb=vec3(.82,.235,.028); float spec=.10, sp=18., sss=1.;
      float grain=n3(tq*.9)-.5, fine=n3(tq*3.3)-.5;
      // 黏土的手捏痕：法线跟着低频噪声起伏
      if(id==1.||id==7.||id==9.||id==13.||id==12.||id==2.||id==8.){
        float e=.012; vec3 f=tq*1.55; float b0=n3(f); vec3 g=vec3(n3(f+vec3(e,0,0))-b0, n3(f+vec3(0,e,0))-b0, n3(f+vec3(0,0,e))-b0)/e;
        vec3 f2=tq*5.5; float b1=n3(f2); vec3 g2=vec3(n3(f2+vec3(e,0,0))-b1, n3(f2+vec3(0,e,0))-b1, n3(f2+vec3(0,0,e))-b1)/e;
        float amp=(id==2.||id==8.)?.020:.040; g=g*amp+g2*amp*.35; n=normalize(n-(g-n*dot(g,n))); }
      alb*=1.+grain*.20+fine*.10;
      vec3 a=vec3(abs(q.x),q.y,q.z);
      float blush=smoothstep(.34,.05,length((a-vec3(.69,-.17,.66))*vec3(1.,1.3,1.)));
      if(id==1.||id==13.) { alb=mix(alb,vec3(.86,.09,.06),blush*.62*step(-1.05,q.y)); alb=mix(alb,vec3(.93,.38,.07),smoothstep(.2,.9,q.y)*.25);
        // 鼻梁上几颗雀斑
        vec2 fk=vec2(a.x,a.y)*24.; if(q.z>.55&&hsh(floor(fk))>.86&&length(a.xy-vec2(.53,-.08))<.19) alb*=1.-.20*smoothstep(.34,.12,length(fract(fk)-.5)); }
      if(id==12.) alb=vec3(.80,.10,.075);
      if(id==9.) alb=mix(alb,vec3(.88,.10,.045),.45);
      if(id==2.){ alb=vec3(.46,.040,.040)*(1.+grain*.35+fine*.2); spec=.20; sp=34.;
        float mxq=abs(q.x)/max(PU[7].x,.05); float seam=q.y-MY-M2.w*mxq*mxq+.004; float shut=1.-smoothstep(.004,.03,M1.y+M1.z);
        alb*=1.-.82*shut*smoothstep(.016,.002,abs(seam))*step(mxq,1.02); }
      if(id==3.){ Mo mo=mouthAt(q); float deep=smoothstep(.0,.34,mo.zf+M1.w-q.z); alb=mix(vec3(.17,.012,.022),vec3(.018,.001,.004),deep); spec=.05; sss=0.; }
      if(id==4.){ float tw=(q.y-MY>.0)?.15:.13; float gap=smoothstep(.012,.001,abs(fract(q.x/tw)-.0-floor(fract(q.x/tw)+.5))*tw); alb=vec3(.88,.82,.64)*(1.-.30*gap); spec=.30; sp=40.; sss=.2; }
      if(id==5.){ alb=vec3(.62,.055,.085)*(1.-.35*smoothstep(.022,.0,abs(q.x))); spec=.35; sp=30.; }
      if(id==8.){ alb=vec3(.26,.045,.012); }
      if(id==10.){ alb=mix(vec3(.07,.26,.012),vec3(.30,.55,.03),smoothstep(-.02,.05,fine+grain)); spec=.18; sp=24.; }
      if(id==11.){ alb=vec3(.20,.40,.045); }
      float iris=0.;
      if(id==6.){
        vec3 ec=vec3(.375*sign(q.x),.295,.745); vec3 dir=normalize(q-ec); vec3 gr=gaze-ec; float gz=max(gr.z,.35); vec3 gd=normalize(vec3(clamp(gr.x/gz,-.52,.52), clamp(gr.y/gz,-.42,.42), 1.));
        float ang=acos(clamp(dot(dir,gd),-1.,1.));
        alb=vec3(.82,.80,.76)*(1.-.25*smoothstep(.6,1.5,ang));
        float ir=smoothstep(.60,.575,ang); vec3 ic=mix(vec3(.018,.10,.13),vec3(.09,.32,.30),smoothstep(.3,.52,ang)); ic=mix(ic,vec3(.004,.018,.022),smoothstep(.50,.58,ang));
        ic*=.8+.5*n3(vec3(atan(dir.y-gd.y,dir.x-gd.x)*.6, ang*2.,.3));
        alb=mix(alb,ic,ir); alb=mix(alb,vec3(.001),smoothstep(.34,.31,ang)); iris=ir; spec=.6; sp=220.; sss=0.; }
      if(id==7.){ vec3 ec=vec3(.375,.295,.745); vec3 e=a-ec; float d1=abs(e.y*cos(lidA.x)-e.z*sin(lidA.x)), d2=abs(-e.y*cos(lidA.y)-e.z*sin(lidA.y));
        alb*=mix(.42,1.,smoothstep(.004,.026,d1)); alb*=mix(.88,1.,smoothstep(.003,.014,d2)); }
      float sh=shadow(p+n*.004), oc2=ao(p,n);
      float ndl=dot(n,SUN);
      float wrap=clamp((ndl+.28)/1.28,0.,1.);
      vec3 sun=vec3(1.0,.87,.68)*2.35;
      vec3 lit=alb*sun*wrap*mix(.14,1.,sh);
      lit+=alb*vec3(.36,.52,.90)*.62*(.55+.45*n.y)*oc2;
      lit+=alb*vec3(.42,.40,.09)*.60*(.5-.5*n.y)*oc2;
      lit+=alb*vec3(.55,.45,.35)*.30*max(dot(n,normalize(vec3(.5,.1,.85))),0.)*oc2;
      lit+=alb*vec3(.85,.10,.02)*.55*sss*smoothstep(.55,.0,abs(ndl-.05))*oc2;       // 明暗交界处透一点暖红，像软胶
      float rim=pow(1.-max(dot(n,v),0.),2.6)*smoothstep(-.1,.8,dot(n,normalize(vec3(.85,.35,-.25))));
      float rimOn=(id==3.||id==4.||id==5.)?0.:(id==2.?.3:1.); lit+=vec3(1.0,.66,.24)*rim*2.1*oc2*rimOn;
      float rim2=pow(1.-max(dot(n,v),0.),3.5)*smoothstep(.0,.9,dot(n,normalize(vec3(-.8,.3,-.4))));
      lit+=vec3(.35,.55,1.0)*rim2*.8*rimOn;
      vec3 hv=normalize(SUN+v); lit+=sun*spec*pow(max(dot(n,hv),0.),sp)*sh;
      if(id==6.){ vec3 ec=vec3(.375*sign(q.x),.295,.745); vec3 ne=normalize(p-(H0*(ec.x-PIV.x)+H1*(ec.y-PIV.y)+H2*(ec.z-PIV.z)+PIV+hOff));
        float c1=dot(ne,normalize(vec3(-.30,.36,.88))), c3=dot(ne,normalize(vec3(.26,-.17,.95)));
        lit+=vec3(6.)*smoothstep(.983,.992,c1); lit+=vec3(1.6,2.0,2.2)*smoothstep(.9945,.998,c3);
        lit*=mix(1.,.62,smoothstep(.0,.22,(q.y-.295)-(sin(lidA.x)*.2-.13))); }                  // 上眼皮在眼球上投的暗
      if(id==3.) lit*=.55+.45*oc2;
      if(id==4.) lit*=.82+.18*oc2;
      col=lit;
    }
  }
  o=vec4(col,1.);
}`;

let G, PG, BIG, N3;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一口气', from: 0, to: DUR, what: '黏土小怪念八、衣、乌，蒲公英被吹散，一根落在鼻尖', hero: '小怪的嘴，脸占画面高八成', cam: '停', why: '口型要看清，机位不动' }],
  events: [{ t: BA, what: '八：合唇爆破' }, { t: YI, what: '衣：展唇' }, { t: WU, what: '乌：圆唇吹散' }, { t: LAND, what: '绒毛落鼻尖' }],
  audio: { voice: 'assets/voice.wav' },
  async load() {
    G = gl(W, H); PG = G.program(SCENE); N3 = G.noise3(NOISE, 128); BIG = G.target(W * 2, H * 2);
    ENV = await (await fetch('/film/assets/env.json')).json();
    await document.fonts.load('900 50px "Noto Sans SC"', '八衣乌');
  },
  draw(ctx, t) {
    const push = seg(t, 4.6, 5.45, ease.glide);
    const C = lens([lerp(CAM.eye[0], 0.22, push), lerp(CAM.eye[1], 0.13, push), CAM.eye[2]], [lerp(CAM.at[0], 0.22, push), lerp(CAM.at[1], 0.13, push), 0], lerp(22.0, 20.0, push));
    const P = pose(t), m = mouth(t), L = lips(m), E = eyes(t, P);
    const sway = [keys(t, [[0, 0], [BA - 0.05, 0.02], [BA + 0.1, -0.09, ease.arrive], [BA + 0.6, 0]]) + (t > BA + 0.1 ? 0.09 * Math.exp(-(t - BA - 0.1) * 3) * -Math.cos((t - BA - 0.1) * 15) * (1 - Math.exp(-(t - BA - 0.1) * 20)) : 0) + (t > 3.4 ? -0.11 * Math.exp(-(t - 3.4) * 2.2) * Math.sin((t - 3.4) * 13) : 0) + (t > LAND ? 0.05 * Math.exp(-(t - LAND) * 3) * Math.sin((t - LAND) * 16) : 0) + 0.012 * Math.sin(t * 2.3), 0.01 * Math.sin(t * 1.7)];
    const four = (a, i) => [a[i * 4], a[i * 4 + 1], a[i * 4 + 2], a[i * 4 + 3]];
    const V = { cP: C.cP, cX: C.cX, cY: C.cY, cZ: C.cZ, foc: C.foc, T: t, sq: P.sq, N: N3, H0: P.H0, H1: P.H1, H2: P.H2, hOff: P.off, gaze: E.gaze, DP: puffAt(t),
      U0: four(L.U, 0), U1: four(L.U, 1), U2: four(L.U, 2), U3: four(L.U, 3), L0: four(L.L, 0), L1: four(L.L, 1), L2: four(L.L, 2), L3: four(L.L, 3),
      M1: [m[0], m[1], m[2], m[3]], M2: [m[4], m[5], m[6], m[7]], M3: [m[8], m[9], m[10], m[11]], lidA: E.lids, brow: E.brow, sway };
    G.pass(PG, BIG, V);
    G.finish(BIG, { t, exposure: 0.96, bloom: 0.10, cut: 1.25, vignette: 0.42, grain: 0.014 });
    ctx.drawImage(G.canvas, 0, 0);
    drawBreath(ctx, t, P, C);
    drawSeeds(ctx, t, P, C);
    ctx.save(); ctx.translate(W / 2, H); ctx.scale(1 + 0.18 * push, 1 + 0.18 * push); ctx.translate(-W / 2, -H); drawFront(ctx, t); ctx.restore();
    drawTrack(ctx, t);
  },
};
