// 灯龙、舞龙的人、龙珠。所有位置只由 t 算出
import { hash, keys, ease } from '/kit/lib.js';
import { project, unproject } from './cam.js';
import { add, sub, mul, len, norm, cross, mix, smooth, smoother, at, orient, rod, put } from './geo.js';

export const V = 4.5, T_THROW = 3.1, D0 = -8 + V * T_THROW, LEN = 17.5;
const TP = T_THROW - 0.25;   // 抛珠比龙昂头早一拍：珠先飞出去，龙才追
// 龙头沿路走了多远：匀速 → 昂首时减速 → 停在半空轻轻顶
export function dist(t) {
  if (t < T_THROW) return -8 + V * t;
  const u = Math.min(1, (t - T_THROW) / 2), m0 = V * 2, m1 = 0.6, L = 6.6;
  return D0 + (u * u * u - 2 * u * u + u) * m0 + (-2 * u * u * u + 3 * u * u) * L + (u * u * u - u * u) * m1 + Math.max(0, t - T_THROW - 2) * 0.22;
}
// 路：先贴着街走，到 D0 以后盘旋向上
const weave = (d) => 0.3 * Math.sin(d * 0.5);
const RISE = [[D0 - 2, 2.75, weave(D0 - 2)], [D0, 2.75, weave(D0)], [D0 + 1.7, 3.0, 0.8], [D0 + 3.0, 4.1, 1.7], [D0 + 3.45, 5.6, 2.3], [D0 + 3.25, 6.9, 2.7], [D0 + 3.85, 7.9, 3.0], [D0 + 4.9, 8.4, 3.1], [D0 + 5.9, 8.6, 3.1]];
const table = [];
{
  let s = D0;
  const cr = (p0, p1, p2, p3, u) => [0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u * u * u));
  let prev = RISE[1];
  table.push([D0, prev]);
  for (let i = 1; i < RISE.length - 2; i++) for (let j = 1; j <= 30; j++) { const p = cr(RISE[i - 1], RISE[i], RISE[i + 1], RISE[i + 2], j / 30); s += len(sub(p, prev)); table.push([s, p]); prev = p; }
}
export function path(d) {
  if (d <= D0) return [d, 2.75, weave(d)];
  let a = 0, b = table.length - 1;
  if (d >= table[b][0]) return add(table[b][1], mul(norm(sub(table[b][1], table[b - 1][1])), d - table[b][0]));
  while (b - a > 1) { const m = (a + b) >> 1; if (table[m][0] < d) a = m; else b = m; }
  return mix(table[a][1], table[b][1], (d - table[a][0]) / (table[b][0] - table[a][0]));
}
// 身上离龙头 s 米处：位置和三个方向。波浪从头往尾传
export function spine(t, s) {
  const d = dist(t) - s, wave = (x) => 0.46 * Math.sin(x * 1.2 - t * 6.2) * smooth(0.2, 2.2, x);
  const pt = (x) => { const p = path(dist(t) - x), q = path(dist(t) - x + 0.1), T = norm(sub(q, p)), U = norm([-T[1], T[0], 0]); return add(p, mul(U, wave(x))); };
  const c = pt(s), F = norm(sub(pt(s - 0.12), pt(s + 0.12))), R = norm(cross(F, norm([-F[1], F[0] + 1e-4, 0]))), U = cross(R, F);
  return { c, F, U, R, d };
}
const radius = (s) => 0.56 * (1 - 0.62 * smooth(7, LEN, s)) * (0.82 + 0.18 * smooth(0, 1.2, s));

const RED = '#c8150f', RED2 = '#9c0f0d', GOLD = '#ffb81f', ORANGE = '#f4560f', CREAM = '#ffe0a0', TEAL = '#14b5a0', DARK = '#2a0708', IVORY = '#fff3d6';
const cone = (a, base, dir, length, w, d, color, o = {}) => rod(a, base, add(base, mul(norm(dir), length)), w, color, { top: 0, ...o }, 'tube', d);

function body(a, t) {
  for (let i = 0; i * 0.15 < LEN - 0.5; i++) {
    const s = 0.45 + i * 0.15, P = spine(t, s), r = radius(s), { c, F, U, R } = P;
    orient(a, 'ball', c, 0.52, r * 2, r * 2, i % 2 ? RED : '#b9120e', F, U, { glow: 0.09 });
    orient(a, 'ball', at(c, F, U, R, 0, -r * 0.42), 0.46, r * 1.3, r * 1.55, i % 2 ? CREAM : '#e8a53a', F, U, { glow: 0.1 });
    if (i % 8 === 4) orient(a, 'ball', c, 0.13, r * 2.14, r * 2.14, GOLD, F, U, { glow: 0.45, gloss: 0.6 });   // 灯龙的竹箍
    if (i % 2 === 0) for (let k = -5; k <= 5; k++) {   // 鳞片
      const f = (k + (i % 4 ? 0.5 : 0)) * 0.33, N = add(mul(U, Math.cos(f)), mul(R, Math.sin(f))), p = add(c, mul(N, r * 0.99));
      orient(a, 'ball', p, 0.36, 0.055, r * 0.34, (k + i / 2 + 30) % 3 === 0 ? GOLD : (k + i / 2 + 30) % 3 === 1 ? ORANGE : '#e22a12', add(F, mul(N, -0.22)), N, { glow: 0.14, gloss: 0.65 });
    }
    if (i % 3 === 0) {   // 背鳍：一簇火
      const lean = Math.sin(t * 9 - s * 2.1) * 0.18;
      cone(a, at(c, F, U, R, 0, r * 0.82), add(U, mul(F, -0.75 + lean)), r * 1.35, r * 0.62, 0.09, TEAL, { glow: 0.35 });
      cone(a, at(c, F, U, R, 0.14, r * 0.8), add(U, mul(F, -0.45 + lean)), r * 0.75, r * 0.4, 0.14, GOLD, { glow: 0.45 });
    }
  }
  // 四条腿
  [2.6, 10.5].forEach((s, n) => {
    const P = spine(t, s), r = radius(s), { c, F, U, R } = P;
    for (const side of [-1, 1]) {
      const swing = Math.sin(t * 7 + n * 2 + side) * 0.3, hip = at(c, F, U, R, 0, -r * 0.3, side * r * 0.85), knee = at(hip, F, U, R, -0.25 + swing, -0.42, side * 0.28), foot = at(knee, F, U, R, 0.42 + swing * 0.5, -0.28, side * 0.05);
      rod(a, hip, knee, 0.28, RED, { glow: 0.22, top: 0.7 }); rod(a, knee, foot, 0.19, ORANGE, { glow: 0.3 });
      put(a, 'ball', foot, 0.24, 0.22, 0.24, GOLD, { glow: 0.4 });
      for (const k of [-1, 0, 1]) cone(a, foot, add(add(mul(F, 0.8), mul(U, -0.5)), mul(R, k * 0.55)), 0.3, 0.09, 0.09, IVORY, { glow: 0.4 });
      cone(a, at(hip, F, U, R, -0.1, 0.1, side * 0.1), add(mul(F, -1), mul(U, 0.35)), 0.75, 0.28, 0.07, GOLD, { glow: 0.6 });
    }
  });
  // 尾
  const Tl = spine(t, LEN);
  for (let k = -3; k <= 3; k++) cone(a, Tl.c, add(mul(Tl.F, -1), mul(Tl.U, k * 0.3 + Math.sin(t * 8 + k) * 0.12)), 1.5 - Math.abs(k) * 0.2, 0.36, 0.07, k % 2 ? GOLD : ORANGE, { glow: 0.6 });
}

export function headFrame(t) {
  const P = spine(t, 0), rear = smooth(T_THROW, T_THROW + 1.2, t);
  let F = norm(mix(P.F, [1, 0.12, 0], 0.35));
  const yaw = 0.34 - 0.08 * rear, c = Math.cos(yaw), s = Math.sin(yaw); F = norm([F[0] * c - F[2] * s, F[1], F[0] * s + F[2] * c]);
  const nod = Math.sin(t * 6.2 + 1.2) * 0.07 * (1 - rear);
  let U = norm([-F[1], F[0], 0]); const R = norm(cross(F, U)); U = cross(R, F);
  F = norm(add(F, mul(U, nod))); U = cross(R, F);
  return { o: add(P.c, mul(F, 0.55)), F, U, R };
}
// 一簇卷起来的火：根粗，尖往上翘
function flame(a, base, d1, d2, length, w, color, glow) {
  const mid = add(base, mul(norm(d1), length * 0.55));
  rod(a, base, mid, w, color, { top: 0.6, glow }, 'tube', w * 0.42);
  rod(a, add(mid, mul(norm(d1), -0.04)), add(mid, mul(norm(d2), length * 0.55)), w * 0.62, color, { top: 0, glow }, 'tube', w * 0.28);
}
function head(a, t) {
  const { o, F, U, R } = headFrame(t), K = 1.2;
  const p = (f, u = 0, r = 0) => at(o, F, U, R, f * K, u * K, r * K), dir = (f, u, r = 0) => norm(at([0, 0, 0], F, U, R, f, u, r));
  const ball = (q, w, h, d, c, opt = {}) => orient(a, 'ball', q, w * K, h * K, d * K, c, F, U, opt);
  const box = (q, w, h, d, c, opt = {}, X = F, Y = U) => orient(a, 'box', q, w * K, h * K, d * K, c, X, Y, opt);
  const HRED = '#d01a10', HDEEP = '#8f0d0c', GREEN = '#0fae7c', HORN = '#f3d9a0';
  // 颅、额、吻
  ball(p(-0.1, 0.08), 1.45, 1.12, 1.14, HRED, { glow: 0.07, gloss: 0.3 });
  ball(p(0.18, 0.42), 0.95, 0.52, 0.94, HDEEP, { glow: 0.07, gloss: 0.3 });
  box(p(0.8, 0.04), 1.3, 0.42, 0.76, HRED, { glow: 0.07, round: 0.22, top: [0.9, 0.72], gloss: 0.3 });
  for (let i = 0; i < 4; i++) ball(p(0.62 + i * 0.2, 0.27 + 0.015 * i), 0.19, 0.17, 0.46 - i * 0.04, GOLD, { glow: 0.3, gloss: 0.6 });   // 鼻梁上一节节金鳞
  box(p(0.82, -0.17), 1.36, 0.12, 0.9, GOLD, { glow: 0.3, round: 0.05, gloss: 0.6 });
  for (const s of [-1, 1]) {
    ball(p(1.42, 0.22, s * 0.21), 0.44, 0.42, 0.42, GOLD, { glow: 0.22, gloss: 0.7 });
    ball(p(1.6, 0.27, s * 0.24), 0.13, 0.15, 0.17, DARK);
    ball(p(0.62, -0.04, s * 0.4), 0.3, 0.24, 0.08, GOLD, { glow: 0.25 });
    // 眼：金眼眶、白眼球、黑瞳
    ball(p(0.42, 0.4, s * 0.46), 0.6, 0.6, 0.26, GOLD, { glow: 0.3, gloss: 0.6 });
    ball(p(0.45, 0.4, s * 0.53), 0.47, 0.47, 0.26, IVORY, { glow: 0.75, gloss: 0.8 });
    ball(p(0.55, 0.39, s * 0.66), 0.23, 0.26, 0.09, '#050203', { gloss: 1 });
    ball(p(0.62, 0.47, s * 0.71), 0.08, 0.08, 0.04, '#ffffff', { glow: 5 });
    // 眉：往后卷的绿火
    for (let k = 0; k < 4; k++) flame(a, p(0.62 - k * 0.2, 0.68 + k * 0.02, s * (0.42 + k * 0.03)), dir(-0.8, 0.45, s * 0.25), dir(-0.5, 0.95 + Math.sin(t * 8 + k) * 0.2, s * 0.2), (0.55 - k * 0.03) * K, 0.22, GREEN, 0.4);
    // 鹿角：两个叉
    const horn = (u) => p(-0.1 - 0.95 * u * u - 0.2 * u, 0.62 + 1.05 * u, s * (0.3 + 0.32 * u));
    for (let i = 0; i < 10; i++) rod(a, horn(i / 10), horn((i + 1.35) / 10), (0.27 - i * 0.017) * K, HORN, { glow: 0.2, gloss: 0.5 });
    for (const [u, f, up, L, w] of [[0.35, 0.55, 0.85, 0.55, 0.19], [0.68, 0.45, 0.9, 0.45, 0.15], [1, -0.75, 0.65, 0.3, 0.11]]) rod(a, horn(u), add(horn(u), mul(dir(f, up, s * 0.2), L * K)), w * K, HORN, { top: 0.15, glow: 0.2 });
    // 耳
    cone(a, p(-0.34, 0.3, s * 0.56), dir(-0.55, 0.4, s * 0.75), 0.66 * K, 0.4, 0.16, HRED, { glow: 0.1 });
    cone(a, p(-0.36, 0.3, s * 0.62), dir(-0.55, 0.4, s * 0.75), 0.44 * K, 0.22, 0.16, GOLD, { glow: 0.35 });
    // 腮边的鳍
    for (let k = 0; k < 3; k++) flame(a, p(-0.05 - k * 0.1, -0.14 - k * 0.14, s * 0.56), dir(-0.75, -0.2 - k * 0.2, s * 0.5), dir(-1, 0.25, s * 0.35), (0.6 - k * 0.07) * K, 0.22, k % 2 ? GOLD : GREEN, 0.38);
    // 须：从鼻边甩到脑后
    let last = p(1.36, 0.06, s * 0.38);
    for (let i = 1; i <= 26; i++) {
      const u = i / 26, q = p(1.36 + 0.62 * Math.sin(u * 2.5) - 1.55 * u * u, 0.06 + 0.3 * u + 0.6 * u * Math.sin(u * 5.2 - t * 8 + s), s * (0.38 + 0.9 * Math.sin(u * 2.2)));
      rod(a, last, q, 0.1 * (1 - u * 0.65), '#ffd35a', { glow: 0.65 }); last = q;
    }
    put(a, 'ball', last, 0.17, 0.17, 0.17, ORANGE, { glow: 1.6 });
    // 上牙
    for (let k = 0; k < 5; k++) cone(a, p(0.46 + k * 0.21, -0.2, s * 0.37), dir(0.05, -1), (k === 4 ? 0.4 : 0.2) * K, k === 4 ? 0.17 : 0.14, 0.12, IVORY, { glow: 0.35 });
  }
  ball(p(0.62, 0.66, 0), 0.25, 0.25, 0.25, '#38e6d0', { glow: 1.8, gloss: 1 });
  // 下颌：抛珠时张大
  const open = 0.42 + 0.28 * smooth(T_THROW + 0.1, T_THROW + 0.8, t) + 0.05 * Math.sin(t * 6.2), Fj = dir(Math.cos(open), -Math.sin(open)), Uj = dir(Math.sin(open), Math.cos(open));
  const hinge = p(-0.2, -0.24), j = (f, u = 0, r = 0) => at(hinge, Fj, Uj, R, f * K, u * K, r * K);
  ball(p(-0.02, -0.28), 0.8, 0.6, 0.86, '#3a0406', { glow: 0.15 });
  box(j(0.72, -0.19), 1.42, 0.26, 0.68, HRED, { glow: 0.07, round: 0.11, gloss: 0.3 }, Fj, Uj);
  box(j(0.74, -0.05), 1.46, 0.08, 0.76, GOLD, { glow: 0.3, round: 0.03, gloss: 0.6 }, Fj, Uj);
  box(j(0.66, -0.0), 1.2, 0.05, 0.54, '#4a070a', { glow: 0.2 }, Fj, Uj);
  for (let i = 0; i < 9; i++) { const u = i / 8; ball(j(0.25 + u * 0.98, 0.06 + 0.24 * u * u + 0.02 * Math.sin(t * 9 + i)), 0.22, 0.1, 0.32 * (1 - u * 0.55), '#ff6a6a', { glow: 0.4 }); }
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) cone(a, j(0.52 + k * 0.21, -0.02, s * 0.33), add(Uj, mul(Fj, 0.05)), (k === 4 ? 0.32 : 0.16) * K, 0.12, 0.1, IVORY, { glow: 0.35 });
  for (let k = 0; k < 8; k++) flame(a, j(1.05 - k * 0.16, -0.3, (hash(k, 5) - 0.5) * 0.45), add(mul(Uj, -1), mul(Fj, -0.5)), add(mul(Uj, -0.3), mul(Fj, -1 + Math.sin(t * 8 + k) * 0.2)), (0.4 + 0.2 * hash(k, 6)) * K, 0.16, k % 2 ? GOLD : GREEN, 0.35);
  // 鬃：绿、金两圈火往后卷，把红脑袋衬出来
  for (let ring = 0; ring < 2; ring++) for (let k = -6; k <= 6; k++) {
    const f = k * 0.4 + ring * 0.2, cu = Math.cos(f), sr = Math.sin(f), flick = Math.sin(t * 10 + k * 1.7 + ring) * 0.14;
    flame(a, p(-0.5 - ring * 0.22, 0.04 + cu * 0.52, sr * 0.55), dir(-0.75, cu * 0.75, sr * 0.75), dir(-1, cu * 0.2 + 0.25 + flick, sr * 0.3), (ring ? 0.82 : 0.74) * (0.85 + 0.3 * hash(k, ring)) * K, 0.32, ring ? (k % 2 ? ORANGE : GOLD) : (k % 2 ? GREEN : '#0c8f8a'), ring ? 0.35 : 0.3);
  }
}

// ---- 人 ----
const SKIN = '#d99a70', TUNIC = '#f2a41c', SASH = '#c41f1a', PANTS = '#26315c', WOOD = '#8a5a30';
function man(a, x, z, phase, run, hand, k) {
  const bob = Math.abs(Math.sin(phase)) * 0.09 * run, hip = [x, 0.82 + bob, z], chest = [x + 0.14 * run, 1.36 + bob, z];
  for (const s of [-1, 1]) {
    const w = Math.sin(phase + (s > 0 ? 0 : Math.PI)), lift = Math.max(0, Math.cos(phase + (s > 0 ? 0 : Math.PI))) * 0.26 * run;
    const foot = [x + w * 0.46 * run + (1 - run) * s * 0.2, 0.08 + lift, z + s * 0.14], knee = [(hip[0] + foot[0]) / 2 + 0.14, (hip[1] + foot[1]) / 2 + 0.05 + lift * 0.3, z + s * 0.13];
    rod(a, hip, knee, 0.19, PANTS); rod(a, knee, foot, 0.15, PANTS); put(a, 'box', foot, 0.28, 0.11, 0.15, '#17131a');
  }
  rod(a, hip, chest, 0.42, TUNIC, { top: 1.15, gloss: 0.15 }, 'tube', 0.34);
  put(a, 'tube', [hip[0] + 0.02, hip[1] + 0.08, z], 0.44, 0.13, 0.36, SASH, { glow: 0.12 });
  const headP = [chest[0] + 0.04, chest[1] + 0.27, z];
  put(a, 'ball', headP, 0.3, 0.32, 0.3, SKIN); put(a, 'ball', [headP[0] - 0.04, headP[1] + 0.07, z], 0.31, 0.24, 0.31, '#1b1216'); put(a, 'tube', [headP[0], headP[1] + 0.05, z], 0.33, 0.07, 0.33, SASH);
  for (const s of [-1, 1]) {
    const sh = [chest[0], chest[1] - 0.04, z + s * 0.24], h = [hand[0], hand[1] + s * 0.14, hand[2] + s * 0.04], el = [(sh[0] + h[0]) / 2 - 0.08, Math.min(sh[1], h[1]) - 0.16, (sh[2] + h[2]) / 2 + s * 0.14];
    rod(a, sh, el, 0.14, TUNIC); rod(a, el, h, 0.11, SKIN);
  }
}
export function dancers(a, t) {
  const headX = Math.min(dist(t), D0 + 3), run = 1 - smooth(T_THROW + 0.5, T_THROW + 1.7, t);
  for (let k = 0; k < 9; k++) {
    const s = 0.9 + k * 2.0, P = spine(t, s), x = Math.min(P.c[0] + 0.1, headX - 0.3 - k * 1.55, D0 + 2.0 - k * 1.55), z = P.c[2] + 0.55;
    const top = add(P.c, mul(P.U, -radius(s) * 0.8)), hand = [x + 0.38, 1.38, z - 0.12], dirv = norm(sub(top, hand));
    rod(a, add(hand, mul(dirv, -0.55)), top, 0.075, WOOD, { gloss: 0.3 });
    man(a, x, z, dist(t) * 2.5 + k * 1.3, run, hand, k);
  }
}

// 抛出去以后按“画面上该在哪”来定位置：始终在龙嘴前上方，龙永远差一口
export function pearlPos(t) {
  const lead = path(Math.min(dist(t), D0) + 3.75), held = [lead[0], 3.2 + 0.25 * Math.sin(t * 5), 1.0];
  if (t < TP - 0.3) return held;
  const low = (t) => add(held, [0, -0.45 * smooth(TP - 0.3, TP, t), 0]);   // 先往下一沉
  if (t < TP) return low(t);
  const from = [path(dist(TP) + 3.75)[0], 2.75 + 0.25 * Math.sin(TP * 5), 1.0], A = project(TP, from), B = project(5.6, [D0 + 6.0, 8.6, 3.2]);
  const [sx, sy, z] = keys(t, [[TP, [A[0], A[1], 1.0]], [TP + 0.5, [0.875, 0.17, 1.3], ease.arrive], [TP + 1.35, [0.86, 0.14, 2.2], ease.move], [5.6, [B[0], B[1], 3.2], ease.move]]);
  const p = unproject(t, sx, sy, z); p[1] += 0.1 * Math.sin((t - TP) * 3) * smooth(5, 6, t);
  return p;
}
function pearl(a, t) {
  const c = pearlPos(t);
  put(a, 'ball', c, 0.62, 0.62, 0.62, '#ffc44a', { glow: 3.0, gloss: 1 });
  for (let i = 0; i < 26; i++) { const f = (i / 26) * 6.2832 + t * 2.4; orient(a, 'box', add(c, [Math.cos(f) * 0.52, Math.sin(f) * 0.52, 0]), 0.14, 0.07, 0.07, GOLD, [-Math.sin(f), Math.cos(f), 0], [0, 0, 1], { glow: 1.6 }); }
  for (let i = 0; i < 11; i++) { const f = (i / 11) * 6.2832 - t * 1.6, d = [Math.cos(f), Math.sin(f), 0]; cone(a, add(c, mul(d, 0.52)), add(d, [-0.35 - 0.3 * Math.sin(t * 11 + i), 0, 0]), 0.3 + 0.2 * hash(i, 3) + 0.08 * Math.sin(t * 13 + i * 2), 0.17, 0.07, i % 2 ? ORANGE : RED, { glow: 2.4 }); }
  // 抛出去以后往下掉的金粉
  if (t > TP) for (let i = 0; i < 90; i++) {
    const born = TP + (i / 90) * 2.8, age = t - born; if (age < 0 || age > 1.1) continue;
    const q = add(pearlPos(born), [(hash(i, 8) - 0.5) * 0.5, (hash(i, 9) - 0.5) * 0.5, 0]), v = [(hash(i, 1) - 0.5) * 3.2, (hash(i, 2) - 0.3) * 2.4 - 1.4 * age, (hash(i, 4) - 0.5) * 1.2];
    put(a, 'ball', add(q, mul(v, age)), 0.09 * (1.1 - age), 0.12 * (1.1 - age), 0.09 * (1.1 - age), GOLD, { glow: 5 * (1.1 - age) });
  }
}
export function bearer(a, t) {
  const lead = path(Math.min(dist(t), D0) + 3.75), x = lead[0] - 0.2, z = 0.95, thrown = smooth(TP - 0.05, TP + 0.22, t);
  const dip = smooth(TP - 0.35, TP - 0.05, t) * (1 - thrown), hand = [x + 0.36, 1.34 - 0.3 * dip + 0.5 * thrown, z - 0.14], c = pearlPos(Math.min(t, TP));
  const tip = mix(add(c, [0, -0.4, 0]), [x + 1.0, 3.6, 0.6], thrown);
  rod(a, add(hand, mul(norm(sub(tip, hand)), -0.5)), tip, 0.085, SASH, { gloss: 0.4 });
  man(a, x, z, dist(t) * 2.5 + 0.6, 1 - smooth(TP - 0.1, TP + 0.5, t), hand, 9);
}

export function dragon(t, a) {
  body(a, t); head(a, t); dancers(a, t); bearer(a, t); pearl(a, t);
  const H = headFrame(t).o, m = spine(t, 5.5).c, n = spine(t, 11).c, c = pearlPos(t);
  a.lamp(c[0], c[1], c[2] + 0.6, '#ffb84a', 0.9);
  a.lamp(H[0] + 0.6, H[1] - 0.2, H[2] + 1.3, '#ff8a4a', 0.25);
  a.lamp(m[0], m[1] - 0.9, m[2] - 0.6, '#ff6a30', 0.5);
  a.lamp(n[0], n[1] - 0.9, n[2] - 0.6, '#ff6a30', 0.45);
}
