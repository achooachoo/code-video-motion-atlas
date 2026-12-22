// 064 水墨与干笔：清晨白灰墙上一笔笔画出一匹马，最后点睛，马活过来，沿着墙奔起来。
import { seg, ease, keys, spring, clamp, lerp, hash, noise, smooth } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7.5;
const CX = 960, CY = 528, K = 1.09, GY = 932;                 // 马身中心
const TG = 4.2, CYC = 0.56, RAMP = 0.55, STRIDE = 600, P0 = 0.32;
const INK = '#171412';
const D2R = Math.PI / 180;

// ── 步态 ─────────────────────────────
const cycles = (t) => { const a = t - TG; if (a <= 0) return 0; return a < RAMP ? (a * a) / (2 * RAMP * CYC) : (a - RAMP / 2) / CYC; };
const timeOfCycles = (c) => (c < RAMP / (2 * CYC) ? Math.sqrt(c * 2 * RAMP * CYC) : c * CYC + RAMP / 2) + TG;
function periodic(K, u) {                  // 周期 Catmull-Rom
  u = ((u % 1) + 1) % 1; const n = K.length; let i = n - 1; while (i > 0 && K[i][0] > u) i--;
  const at = (j) => { const k = Math.floor(j / n), r = K[((j % n) + n) % n]; return [r[0] + k, r[1], r[2]]; };
  const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), h = p2[0] - p1[0], s = (u - p1[0]) / h, s2 = s * s, s3 = s2 * s;
  return [1, 2].map((c) => { const m1 = ((p2[c] - p0[c]) / (p2[0] - p0[0])) * h, m2 = ((p3[c] - p1[c]) / (p3[0] - p1[0])) * h; return (2 * s3 - 3 * s2 + 1) * p1[c] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[c] + (s3 - s2) * m2; });
}
const FRONT = [[0, 36, 0], [0.18, 6, 0], [0.35, -30, 10], [0.52, -22, 100], [0.68, 14, 122], [0.84, 56, 34]];
const HIND = [[0, 24, 8], [0.18, -6, 0], [0.35, -44, 4], [0.52, -28, 62], [0.68, 8, 100], [0.84, 36, 46]];
const OFF = { hn: 0, hf: -0.12, fn: -0.45, ff: -0.57 };

// ── 姿势：给时间，出所有笔画的控制点 ──────
function pose(t) {
  const c = cycles(t), run = clamp((t - TG) / RAMP), ph = P0 + c;
  const wind = seg(t, 3.78, 4.02, ease.arrive) * (1 - seg(t, TG, TG + 0.3, ease.move));   // 起跑前往后一蹲
  const bob = run * -30 * Math.cos(2 * Math.PI * (ph - 0.72)) + wind * 26;
  const pitch = (run * 5.5 * Math.sin(2 * Math.PI * (ph - 0.05)) - wind * 7) * D2R;
  const cs = Math.cos(pitch), sn = Math.sin(pitch);
  const B = ([x, y]) => [CX + wind * 30 + x * cs - y * sn, CY + bob + x * sn + y * cs];       // 身体
  const headUp = seg(t, 3.74, 3.95, ease.arrive) * (1 - seg(t, TG, TG + 0.4)) * 9 + run * 4 * Math.sin(2 * Math.PI * (ph + 0.2));
  const na = headUp * D2R - pitch * 0.5 * run, nc = Math.cos(na), nsn = Math.sin(na), pivot = [-210, -40];
  const N = ([x, y]) => { const dx = x - pivot[0], dy = y - pivot[1]; return B([pivot[0] + dx * nc - dy * nsn, pivot[1] + dx * nsn + dy * nc]); };   // 颈和头
  const dir = (a, l) => [-Math.sin(a * D2R) * l, Math.cos(a * D2R) * l];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const front = (root, off) => { const [a1, bend] = periodic(FRONT, ph + off); const r = B(root), a2 = a1 - bend; const knee = add(r, dir(a1, 158)), fet = add(knee, dir(a2, 148)), hoof = add(fet, dir(a2 - bend * 0.35 + 24, 40)); return { r, knee, fet, hoof }; };
  const hind = (root, off) => { const [a1, fold] = periodic(HIND, ph + off); const r = B(root), sti = add(r, dir(a1 + 34, 128)), hock = add(sti, dir(a1 - 36 - fold * 0.5, 148)), fet = add(hock, dir(a1 + 4 + fold * 0.15, 132)), hoof = add(fet, dir(a1 + 28 - fold * 0.3, 40)); return { r, sti, hock, fet, hoof }; };
  return { B, N, ph, run, wind, legs: { fn: front([-232, 42], OFF.fn), ff: front([-196, 24], OFF.ff), hn: hind([214, -18], OFF.hn), hf: hind([236, -36], OFF.hf) } };
}

// ── 笔画 ─────────────────────────────
function spline(pts, n) {
  const out = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * m, k = Math.min(m - 1, Math.floor(s)), u = s - k, p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(m, k + 2)];
    const f = (c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u * u * u);
    out.push([f(0), f(1)]);
  }
  for (let i = 0; i <= n; i++) { const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; out[i].push(-(b[1] - a[1]) / l, (b[0] - a[0]) / l); }
  return out;
}
const v1 = (x, s) => { const i = Math.floor(x), f = x - i; return lerp(hash(i, s), hash(i + 1, s), f * f * (3 - 2 * f)); };
// 笔压：入纸一顿，中段铺开，后三分之一提笔收尖
const PRESS = {
  leaf: (z) => (0.55 + 0.45 * ease.arrive(clamp(z / 0.22))) * (1 - 0.93 * clamp((z - 0.6) / 0.4) ** 1.4),
  mass: (z) => (0.22 + 0.78 * ease.arrive(clamp(z / 0.42))) * (1 - 0.9 * clamp((z - 0.62) / 0.38) ** 1.3),   // 侧锋：尖入、铺开、提起
  bone: (z) => 1 - 0.45 * Math.sin(Math.PI * clamp(z * 1.05)) + 0.15 * clamp((z - 0.85) / 0.15),   // 两头顿、中间收：一节腿
  hair: (z) => Math.min(1, 0.35 + z * 5) * (1 - 0.9 * z ** 1.3),
  flat: (z) => 0.75 + 0.25 * Math.sin(Math.PI * z),
};
function stroke(g, pts, u, { w = 40, load = 1, dry = 0.35, seed = 1, len = 300, press = PRESS.leaf, body = 0.55 } = {}) {
  if (u <= 0) return;
  const n = clamp(Math.round(len / 7), 16, 70), S = spline(pts, n), end = Math.max(1, Math.round(n * Math.min(1, u)));
  g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
  if (body > 0) {                                       // 湿墨底
    g.globalAlpha = load * body; g.beginPath();
    const side = (i, s) => { const [x, y, nx, ny] = S[i], z = i / n, hw = w * 0.5 * press(z) * (0.86 + 0.2 * v1(z * len / 23 + (s > 0 ? 0 : 50), seed)) * (1 - dry * 0.45 * clamp((z - 0.45) / 0.5)); return [x + nx * hw * s, y + ny * hw * s]; };
    for (let i = 0; i <= end; i++) g[i ? 'lineTo' : 'moveTo'](...side(i, 1));
    for (let i = end; i >= 0; i--) g.lineTo(...side(i, -1));
    g.closePath(); g.fill();
  }
  const nb = clamp(Math.round(w / 2.3), 7, 46);
  for (let b = 0; b < nb; b++) {
    const o = (b / (nb - 1)) * 2 - 1, own = hash(b, seed, 2), stop = 1 - 0.2 * hash(b, seed, 5) * (dry + 0.3);
    g.lineWidth = Math.max(1, (w / nb) * (1.2 + 1.1 * own)); g.globalAlpha = load * (0.3 + 0.6 * hash(b, seed, 3));
    g.beginPath(); let down = false;
    for (let i = 0; i <= end; i++) {
      const z = i / n; if (z > stop) break;
      const [x, y, nx, ny] = S[i], off = o * w * 0.52 * press(z) + (v1(z * len / 31 + b * 3.3, seed + 7) - 0.5) * 3;
      const on = v1(z * len / 38 + own * 17, seed + b * 1.7) > dry * (0.25 + 0.95 * z) * (0.6 + 0.7 * Math.abs(o)) - 0.04;
      if (on && down) g.lineTo(x + nx * off, y + ny * off); else g.moveTo(x + nx * off, y + ny * off);
      down = on;
    }
    g.stroke();
  }
  // 落笔处的一点浓墨
  if (w > 26 && w < 90 && body > 0) { g.globalAlpha = load * 0.5; const [x, y] = S[1]; g.beginPath(); g.arc(x, y, w * 0.27 * press(0.05), 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
function washBlob(g, pts, u, { a = 0.2, seed = 1 } = {}) {      // 淡墨块：几层边不齐的叠在一起
  if (u <= 0) return;
  const S = spline([...pts, pts[0], pts[1]], 60).slice(0, 60 * pts.length / (pts.length + 1) + 1);
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  g.fillStyle = INK;
  for (let l = 0; l < 4; l++) {
    const k = (0.72 + l * 0.1) * (0.55 + 0.45 * ease.arrive(u));
    g.globalAlpha = a * 0.34 * clamp(u * 3);
    g.beginPath(); S.forEach(([x, y], i) => { const r = k * (1 + 0.14 * (v1(i * 0.7 + l * 9, seed) - 0.5) + 0.06 * (v1(i * 2.3, seed + l) - 0.5)); g[i ? 'lineTo' : 'moveTo'](cx + (x - cx) * r, cy + (y - cy) * r); }); g.closePath(); g.fill();
  }
  g.globalAlpha = 1;
}
function splat(g, x, y, r, a, seed) {
  g.fillStyle = INK; g.globalAlpha = a;
  g.beginPath(); for (let i = 0; i <= 20; i++) { const an = (i / 20) * 6.2832, rr = r * (0.8 + 0.5 * v1(i * 0.9, seed)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.8); } g.fill();
  for (let k = 0; k < 9; k++) { const an = -Math.PI * hash(k, seed), d = r * (1.4 + 2.6 * hash(k, seed, 1)); g.beginPath(); g.ellipse(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.55, r * 0.2 * hash(k, seed, 2) + 1.2, r * 0.12 + 1, an * 0.55, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}

// ── 整匹马 ───────────────────────────
function horse(g, t) {
  const P = pose(t), { B, N, legs, ph, run } = P;
  const at = (t0, d, fn = ease.glide) => seg(t, t0, t0 + d, fn);
  // 远侧两条腿：淡一点
  const leg = (L, hindLeg, t0, load, seed) => {
    if (hindLeg) {
      stroke(g, [L.r, [(L.r[0] + L.sti[0]) / 2 - 16, (L.r[1] + L.sti[1]) / 2], L.sti], at(t0, 0.09), { w: 104, load, dry: 0.36, seed, len: 130, body: 0.45 });
      stroke(g, [L.sti, [(L.sti[0] + L.hock[0]) / 2 + 6, (L.sti[1] + L.hock[1]) / 2], L.hock], at(t0 + 0.08, 0.09), { w: 50, load, dry: 0.22, seed: seed + 1, len: 150, press: (z) => 1 - 0.6 * z + 0.12 * clamp((z - 0.82) / 0.18) });
      stroke(g, [L.hock, L.fet], at(t0 + 0.18, 0.08), { w: 25, load, dry: 0.18, seed: seed + 2, len: 135, press: PRESS.bone });
      stroke(g, [L.fet, L.hoof], at(t0 + 0.27, 0.06), { w: 37, load: Math.min(1, load * 1.25), dry: 0.08, seed: seed + 3, len: 40, press: (z) => 0.55 + 0.45 * z, body: 0.85 });
    } else {
      stroke(g, [L.r, [(L.r[0] + L.knee[0]) / 2 - 8, (L.r[1] + L.knee[1]) / 2], L.knee], at(t0, 0.1), { w: 68, load, dry: 0.3, seed, len: 160, press: (z) => 1 - 0.62 * z + 0.14 * clamp((z - 0.84) / 0.16) });
      stroke(g, [L.knee, L.fet], at(t0 + 0.11, 0.09), { w: 25, load, dry: 0.2, seed: seed + 1, len: 148, press: PRESS.bone });
      stroke(g, [L.fet, L.hoof], at(t0 + 0.22, 0.06), { w: 37, load: Math.min(1, load * 1.25), dry: 0.08, seed: seed + 2, len: 40, press: (z) => 0.55 + 0.45 * z, body: 0.85 });
    }
  };
  leg(legs.ff, false, 2.05, 0.5, 71);
  leg(legs.hf, true, 2.2, 0.5, 81);
  // 淡墨铺体积
  washBlob(g, [[-290, -40], [-190, -118], [-70, -68], [-90, 66], [-210, 110], [-292, 50]].map(B), at(1.0, 0.5, ease.arrive), { a: 0.34, seed: 3 });
  washBlob(g, [[100, -104], [226, -136], [300, -62], [250, 36], [150, 40], [80, -20]].map(B), at(1.15, 0.5, ease.arrive), { a: 0.4, seed: 5 });
  washBlob(g, [[-120, -66], [30, -78], [150, -40], [70, 58], [-80, 104]].map(B), at(1.5, 0.5, ease.arrive), { a: 0.14, seed: 8 });
  washBlob(g, [N([-215, -130]), N([-300, -230]), N([-385, -280]), N([-420, -215]), N([-370, -110]), N([-305, 20]), B([-220, -20])], at(0.8, 0.5, ease.arrive), { a: 0.2, seed: 9 });
  // 侧锋大笔：臀、肩两块浓墨，顺着肌肉走，不画圈
  stroke(g, [B([120, -104]), B([222, -92]), B([262, -38]), B([232, 28]), B([168, 76])], at(0.44, 0.26), { press: PRESS.mass, w: 138, load: 0.93, dry: 0.44, seed: 153, len: 270, body: 0.55 });
  stroke(g, [B([262, -96]), B([304, -30]), B([290, 46]), B([250, 100])], at(0.68, 0.18), { w: 46, load: 0.9, dry: 0.5, seed: 13, len: 220, body: 0.4 });
  stroke(g, [B([-150, -116]), B([-214, -48]), B([-254, 34]), B([-232, 108])], at(0.86, 0.24), { press: PRESS.mass, w: 122, load: 0.9, dry: 0.46, seed: 151, len: 240, body: 0.5 });
  stroke(g, [B([-290, -44]), B([-318, 30]), B([-286, 82]), B([-214, 112])], at(1.02, 0.18), { w: 38, load: 0.95, dry: 0.4, seed: 17, len: 220, body: 0.5 });
  // 背和肚子：一浓一飞
  stroke(g, [B([-214, -126]), B([-130, -92]), B([-20, -74]), B([80, -88]), B([186, -134])], at(0.12, 0.26), { w: 44, dry: 0.4, seed: 11, len: 420, press: (z) => (0.55 + 0.45 * Math.sin(Math.PI * z)) * (1 - 0.2 * z) });
  stroke(g, [B([-214, 112]), B([-110, 104]), B([10, 64]), B([104, 24]), B([170, 34])], at(1.14, 0.22), { w: 36, load: 0.85, dry: 0.58, seed: 19, len: 400, body: 0.25 });
  // 颈
  stroke(g, [N([-208, -126]), N([-262, -196]), N([-322, -262]), N([-388, -296])], at(1.34, 0.2), { w: 46, dry: 0.36, seed: 23, len: 250, press: PRESS.flat });
  stroke(g, [N([-430, -212]), N([-382, -150]), N([-348, -70]), N([-308, -6]), B([-262, 30])], at(1.52, 0.2), { w: 40, dry: 0.45, seed: 29, len: 270 });
  stroke(g, [N([-374, -268]), N([-316, -214]), N([-262, -142]), B([-196, -104])], at(1.42, 0.2), { w: 76, load: 0.68, dry: 0.58, seed: 155, len: 240, body: 0.3, press: PRESS.flat });
  // 头：额鼻一笔、下颌一笔、鼻端一点、两只耳朵
  stroke(g, [N([-394, -298]), N([-450, -274]), N([-492, -220]), N([-540, -158]), N([-548, -134])], at(1.68, 0.14), { w: 36, dry: 0.16, seed: 31, len: 200, press: PRESS.bone, body: 0.75 });
  stroke(g, [N([-412, -276]), N([-418, -218]), N([-456, -188]), N([-500, -150]), N([-528, -122])], at(1.8, 0.12), { w: 23, dry: 0.3, seed: 37, len: 180, press: PRESS.flat });
  stroke(g, [N([-548, -140]), N([-538, -120]), N([-512, -122])], at(1.9, 0.06), { w: 26, dry: 0.05, seed: 39, len: 40, press: PRESS.flat, body: 0.9 });
  stroke(g, [N([-404, -292]), N([-412, -332]), N([-436, -366])], at(1.92, 0.07), { w: 30, dry: 0.12, seed: 41, len: 85, body: 0.8 });
  stroke(g, [N([-376, -292]), N([-372, -326]), N([-386, -354])], at(1.98, 0.07), { w: 22, load: 0.8, dry: 0.12, seed: 43, len: 70, body: 0.8 });
  // 近侧两条腿
  leg(legs.fn, false, 2.36, 1, 51);
  leg(legs.hn, true, 2.55, 1, 61);
  // 鬃：干笔往后甩
  const flap = (i, k) => Math.sin(2 * Math.PI * (ph * 1 - k * 0.55) + i * 1.3) * run * 34 * k + Math.sin(t * 2.1 + i) * 3 * k;
  for (let i = 0; i < 12; i++) {
    const s = i / 11, base = [lerp(-398, -196, s), lerp(-298, -126, s) - Math.sin(Math.PI * s) * 16];
    const l = 150 + 140 * hash(i, 91) + run * 60, rise = lerp(-70, -34, s) * (0.5 + hash(i, 92)) * (1 - run * 0.45);
    const root = N(base);
    stroke(g, [root, [root[0] + l * 0.33, root[1] + rise * 0.75 + flap(i, 0.33)], [root[0] + l * 0.68, root[1] + rise * 0.8 + flap(i, 0.68) + 16], [root[0] + l, root[1] + rise * 0.3 + 38 * (1 - run) + flap(i, 1)]], at(2.86 + i * 0.028, 0.14, ease.arrive), { w: 17 + 30 * hash(i, 93), load: 0.55 + 0.45 * hash(i, 94), dry: 0.62, seed: 100 + i, len: l, press: PRESS.hair, body: i % 3 ? 0 : 0.3 });
  }
  // 额前一绺
  { const r = N([-398, -296]); stroke(g, [r, [r[0] - 26, r[1] - 26 + flap(2, 0.4)], [r[0] - 6, r[1] - 62 + flap(2, 0.8)], [r[0] + 50 + run * 40, r[1] - 74 + flap(2, 1)]], at(3.1, 0.12), { w: 24, dry: 0.55, seed: 131, len: 130, press: PRESS.hair, body: 0.2 }); }
  // 尾：几笔大干笔
  for (let i = 0; i < 8; i++) {
    const k = i / 7, root = B([262 + hash(i, 61) * 26, -116 + i * 5]);
    const l = 270 + 120 * hash(i, 62) + run * 50, end = lerp(-112, 112, k) * (1 - run * 0.4) + 36 * (1 - run);
    stroke(g, [root, [root[0] + l * 0.3, root[1] - 46 + k * 40 + flap(i + 4, 0.3)], [root[0] + l * 0.66, root[1] - 20 + end * 0.55 + flap(i + 4, 0.66)], [root[0] + l, root[1] + end + flap(i + 4, 1) * 1.4]], at(3.08 + i * 0.03, 0.18, ease.arrive), { w: 30 + 34 * hash(i, 63), load: 0.5 + 0.5 * hash(i, 64), dry: 0.66, seed: 200 + i, len: l, press: PRESS.hair, body: i % 3 === 1 ? 0.35 : 0 });
  }
  // 鼻孔、眼眶
  stroke(g, [N([-532, -146]), N([-522, -140])], at(2.0, 0.05), { w: 12, dry: 0, seed: 5, len: 14, press: PRESS.flat, body: 1 });
  stroke(g, [N([-466, -238]), N([-449, -249]), N([-428, -236])], at(2.04, 0.08), { w: 8, dry: 0.1, seed: 6, len: 46, press: PRESS.flat, body: 0.6 });
  // 点睛
  if (t >= 3.74) {
    const e = N([-447, -228]), k = spring(t - 3.74, 3.5, 0.6), blink = 1 - 0.9 * Math.max(0, 1 - Math.abs(t - 4.1) / 0.07);
    g.fillStyle = INK; g.globalAlpha = 1; g.beginPath(); g.ellipse(e[0], e[1], 13 * k, 11 * k * blink, -0.6, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(e[0] - 3, e[1] - 3.5 * blink, 3.6 * clamp(seg(t, 3.88, 3.96)) * blink, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  }
  return P;
}

// ── 墙、瓦檐、石板 ──────────────────────
function tile(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }
function pnoise(x, y, P, s) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = ((i % P) + P) % P, b = (a + 1) % P; return lerp(lerp(hash(a, j, s), hash(b, j, s), u), lerp(hash(a, j + 1, s), hash(b, j + 1, s), u), v); }
let wall, grainT, roof, floor, shade, inkC, leafShade;
function build() {
  wall = tile(W, H, (g) => {
    const im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const big = pnoise(x / 320, y / 260, 6, 1) - 0.5, mid = pnoise(x / 80, y / 70, 24, 2) - 0.5, fine = pnoise(x / 8, y / 8, 240, 3) - 0.5;
      const bump = (pnoise(x / 8 + 0.3, y / 8 + 0.3, 240, 3) - 0.5) - fine;       // 右上方来的光打在颗粒上
      const v = big * 13 + mid * 6 + fine * 5 - bump * 14 + (hash(x, y) - 0.5) * 6;
      const o = (y * W + x) * 4; d[o] = 236 + v; d[o + 1] = 232 + v; d[o + 2] = 222 + v * 1.1; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // 细裂纹和旧水痕
    g.strokeStyle = 'rgba(120,112,100,.2)'; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) { let x = 100 + hash(i, 11) * 1720, y = 200 + hash(i, 12) * 680, a = hash(i, 13) * 6.28; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 22; k++) { a += (hash(i, k, 14) - 0.5) * 1.3; x += Math.cos(a) * 7; y += Math.sin(a) * 7; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 40; i++) { const x = hash(i, 21) * 1800 + 60, r = g.createLinearGradient(0, 140, 0, 140 + 90 + 220 * hash(i, 22)); r.addColorStop(0, 'rgba(130,135,130,.07)'); r.addColorStop(1, 'rgba(130,135,130,0)'); g.fillStyle = r; g.fillRect(x, 140, 4 + 16 * hash(i, 23), 320); }
  });
  grainT = tile(W, H, (g) => { const im = g.createImageData(W, H), d = im.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = pnoise(x / 5, y / 5, 384, 3) * 0.7 + pnoise(x / 17, y / 17, 113, 5) * 0.3; d[(y * W + x) * 4 + 3] = clamp((v - 0.56) * 4) * 150; } g.putImageData(im, 0, 0); });
  // 瓦檐：周期 96
  roof = tile(W, 190, (g) => {
    g.fillStyle = '#3a3f45'; g.fillRect(0, 0, W, 96);
    for (let x = 0; x < W; x += 80) {
      const q = g.createLinearGradient(x, 0, x + 80, 0); q.addColorStop(0, '#24282d'); q.addColorStop(0.55, '#59616a'); q.addColorStop(0.75, '#7d848a'); q.addColorStop(1, '#2b2f34');
      g.fillStyle = q; g.fillRect(x + 12, 0, 56, 100);
      g.strokeStyle = 'rgba(10,12,15,.5)'; g.lineWidth = 3; for (let y = 18; y < 100; y += 27) { g.beginPath(); g.moveTo(x + 12, y); g.quadraticCurveTo(x + 40, y + 9, x + 68, y); g.stroke(); }
      g.fillStyle = '#4b525a'; g.beginPath(); g.arc(x + 40, 104, 27, 0, 7); g.fill();
      g.strokeStyle = '#828a92'; g.lineWidth = 4; g.beginPath(); g.arc(x + 40, 104, 25, -1.6, 0.5); g.stroke();
      g.strokeStyle = '#23272c'; g.lineWidth = 3; g.beginPath(); g.arc(x + 40, 104, 15, 0, 7); g.stroke();
      g.fillStyle = '#2b2f34'; g.beginPath(); g.moveTo(x + 66, 100); g.quadraticCurveTo(x + 80, 134, x + 94, 100); g.closePath(); g.fill();
    }
    g.fillStyle = '#5b6168'; g.fillRect(0, 138, W, 12); g.fillStyle = '#8a9096'; g.fillRect(0, 138, W, 3);
  });
  floor = tile(W, 190, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 190); q.addColorStop(0, '#96948c'); q.addColorStop(1, '#bcb8ac'); g.fillStyle = q; g.fillRect(0, 0, W, 190);
    let y = 6; for (let r = 0; r < 4; r++) { const h = 26 + r * 16, bw = 320; for (let k = -1; k < 8; k++) { const x = k * bw + (r % 2) * 160 + (hash(((k % 6) + 6) % 6, r, 4) - 0.5) * 40; g.fillStyle = `rgba(${hash(((k % 6) + 6) % 6, r) > 0.5 ? '255,250,235' : '50,55,60'},${0.04 + 0.1 * hash(((k % 6) + 6) % 6, r, 2)})`; g.fillRect(x, y, bw, h); g.fillStyle = 'rgba(50,48,44,.55)'; g.fillRect(x, y, 3, h); g.fillStyle = 'rgba(255,252,240,.45)'; g.fillRect(x + 3, y, 2, h); } g.fillStyle = 'rgba(50,48,44,.55)'; g.fillRect(0, y + h - 2, W, 3); g.fillStyle = 'rgba(255,252,240,.4)'; g.fillRect(0, y + h + 1, W, 2); y += h; }
    for (let i = 0; i < 2600; i++) { g.fillStyle = hash(i, 31) > 0.5 ? 'rgba(40,40,36,.28)' : 'rgba(255,255,245,.3)'; g.fillRect(hash(i, 32) * W, hash(i, 33) * 190, 2.5, 1.5); }
  });
  leafShade = tile(900, 800, (g) => {
    g.filter = 'blur(7px)'; g.fillStyle = 'rgba(92,108,146,.9)'; g.strokeStyle = 'rgba(92,108,146,.9)';
    const branch = (x, y, a, n, s) => { g.lineWidth = s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { a += (hash(k, x | 0, 3) - 0.5) * 0.5; x += Math.cos(a) * 62; y += Math.sin(a) * 62; g.lineTo(x, y); } g.stroke(); };
    branch(900, 40, 2.6, 9, 20); branch(900, 260, 2.9, 7, 11); branch(700, 120, 1.9, 6, 8);
    for (let i = 0; i < 230; i++) { const x = 900 - Math.pow(hash(i, 41), 1.3) * 760, y = hash(i, 42) * (640 - (900 - x) * 0.55); g.save(); g.translate(x, y); g.rotate(hash(i, 43) * 6.28); g.beginPath(); g.ellipse(0, 0, 24 + 14 * hash(i, 44), 9 + 5 * hash(i, 45), 0, 0, 7); g.fill(); g.restore(); }
    g.filter = 'none'; g.globalCompositeOperation = 'destination-in';      // 四边羽化
    g.translate(520, 300); g.scale(1, 0.85); const r = g.createRadialGradient(0, 0, 150, 0, 0, 380); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-900, -900, 1800, 1800);
  });
  inkC = tile(W, H, () => {});
}
const wrap = (x, w) => ((x % w) + w) % w;
const scrollDraw = (g, img, x, y) => { const o = wrap(x, W); g.drawImage(img, o - W, y); g.drawImage(img, o, y); };

function brush(g, x, y, lift) {
  g.save(); g.translate(x, y);
  g.save(); g.globalAlpha = 0.2; g.filter = 'blur(9px)'; g.translate(-30 - lift * 0.7, 26 + lift * 0.5); g.rotate(-0.72); g.fillStyle = '#4a5578'; g.fillRect(0, -20, 640, 40); g.restore();
  g.rotate(-0.72);
  const q = (a, b) => { const l = g.createLinearGradient(0, -24, 0, 24); l.addColorStop(0, a); l.addColorStop(0.35, b); l.addColorStop(1, a); return l; };
  g.fillStyle = q('#0c0a09', '#46403c'); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(16, -18, 50, -24, 92, -18); g.lineTo(92, 18); g.bezierCurveTo(50, 24, 16, 18, 0, 0); g.fill();
  g.fillStyle = q('#43200f', '#a8602e'); g.fillRect(90, -23, 56, 46);
  g.fillStyle = q('#8a6a2c', '#f0d894'); g.fillRect(146, -20, 420, 40);
  g.fillStyle = 'rgba(110,80,30,.7)'; for (const k of [260, 420]) g.fillRect(k, -21, 7, 42);
  g.fillStyle = q('#43200f', '#a8602e'); g.fillRect(566, -22, 40, 44);
  g.restore();
}

function ground(g, t, scroll, P) {
  // 墙根和石板
  g.fillStyle = 'rgba(70,74,88,.22)'; g.fillRect(0, 938, W, 10);
  scrollDraw(g, floor, scroll * 1.12, 946);
  g.fillStyle = 'rgba(255,250,236,.5)'; g.fillRect(0, 946, W, 3);
}

function draw(ctx, t) {
  const scroll = cycles(t) * STRIDE;
  // 镜头：起笔看全景 → 推到马头看点睛 → 随马起跑拉开
  const K0 = [[0, 1.035, 960, 540], [2.95, 1.0, 960, 540], [3.62, 2.05, 570, 335], [4.2, 2.12, 560, 330], [5.0, 1.0, 960, 540], [DUR, 1.015, 960, 540]];
  const cam = (i) => keys(t, K0.map((k, n) => [k[0], k[i], ease.move]));
  const zoom = cam(1), px = cam(2), py = cam(3);
  const look = (c) => { c.translate(960, 540); c.scale(zoom, zoom); c.translate(-px, -py); };
  ctx.save(); look(ctx);
  scrollDraw(ctx, wall, scroll, 0);
  // 墨层
  const g = inkC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.save(); look(g);
  g.save(); g.translate(CX, GY); g.scale(K, K); g.translate(-CX, -900);
  const P = horse(g, t);
  g.restore();
  // 蹄下溅墨，留在墙上跟着往后走
  if (t > TG) {
    let k = 0;
    for (const [name, off] of Object.entries(OFF)) {
      k++;
      for (let n = 0; n < 9; n++) {
        const c = n - off - P0; if (c < 0.02) continue; const tc = timeOfCycles(c); if (tc > t) break;
        const hoof = pose(tc).legs[name].hoof, x = CX + (hoof[0] - CX) * K + (cycles(t) - c) * STRIDE, y = Math.min(928, GY + (hoof[1] - 900) * K + 10); if (x > W + 100) continue;
        splat(g, x, y, (name.endsWith('n') ? 21 : 14) * ease.arrive(clamp((t - tc) / 0.12)), name.endsWith('n') ? 0.8 : 0.45, k * 17 + n * 3 + 1);
        // 扬起的墨点
        const age = t - tc; if (age < 0.5) for (let j = 0; j < 7; j++) { const vx = 180 + 420 * hash(j, n, k), vy = -(180 + 320 * hash(j, k, n + 5)); g.globalAlpha = 0.7 * (1 - age / 0.5); g.fillStyle = INK; g.beginPath(); g.ellipse(x + vx * age, y + vy * age + 900 * age * age, 3 + 5 * hash(j, n), 2.5 + 3 * hash(j, k), Math.atan2(vy + 1800 * age, vx), 0, 7); g.fill(); g.globalAlpha = 1; }
      }
    }
  }
  // 墙面颗粒：墨吃不进凹处
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.24; scrollDraw(g, grainT, scroll, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(inkC, 0, 0); ctx.restore();
  // 晨光：右侧亮、偏暖
  ctx.globalCompositeOperation = 'multiply';
  const lg = ctx.createLinearGradient(1920, 100, 200, 1000); lg.addColorStop(0, '#fffaf0'); lg.addColorStop(0.5, '#fbf3e6'); lg.addColorStop(1, '#d9dbe2'); ctx.fillStyle = lg; ctx.fillRect(-100, -100, W + 200, H + 200);
  // 树影
  ctx.globalAlpha = 0.5;
  const sway = Math.sin(t * 1.7) * 7;
  for (const [x0, y0, s] of [[1220, 60, 1], [-1300, 90, 0.85]]) { const x = x0 + scroll + sway; if (x < W && x + 900 * s > 0) ctx.drawImage(leafShade, x, y0 + sway * 0.4, 900 * s, 800 * s); }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ground(ctx, t, scroll, P);
  // 檐影（光从右上来，影子下沿往左下斜）
  ctx.globalCompositeOperation = 'multiply';
  const eg = ctx.createLinearGradient(0, 90, 0, 184); eg.addColorStop(0, '#7f8aa8'); eg.addColorStop(0.75, '#a9b1c6'); eg.addColorStop(1, '#ffffff'); ctx.fillStyle = eg; ctx.fillRect(-100, 90, W + 200, 94);
  ctx.globalCompositeOperation = 'source-over';
  scrollDraw(ctx, roof, scroll, -58);
  ctx.fillStyle = 'rgba(255,238,205,.10)'; ctx.fillRect(900, 0, 1100, 46);
  // 点睛的笔
  if (t > 3.3 && t < 4.5) {
    const e0 = pose(Math.min(t, 3.74)).N([-447, -228]), e = [CX + (e0[0] - CX) * K, GY + (e0[1] - 900) * K];
    const come = seg(t, 3.3, 3.74, ease.move), go = seg(t, 3.78, 4.5, ease.move);
    const x = lerp(1500, e[0], come) + go * 680, y = lerp(-260, e[1], come) - Math.sin(come * Math.PI) * 60 - go * 470;
    ctx.save(); ctx.translate(x, y); ctx.scale(0.62, 0.62); brush(ctx, 0, 0, (1 - come) * 120 + go * 200); ctx.restore();
  }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 2.95, what: '一笔笔画出一匹马', view: '主角', hero: '墨马', cam: '缓缓拉开', why: '看笔怎么长出来' },
    { id: 'B', from: 2.95, to: TG, what: '笔来点睛', view: '特写', hero: '马眼', cam: '推向马头', why: '起因', carry: '墨马' },
    { id: 'C', from: TG, to: DUR, what: '马活过来，沿墙奔跑', view: '主角', hero: '墨马', cam: '跟着跑', why: '结果', carry: '墨马' },
  ],
  events: [{ t: 0.12, what: '第一笔' }, { t: 2.86, what: '甩鬃' }, { t: 3.74, what: '点睛' }, { t: TG, what: '起跑' }],
  async load() { build(); },
  draw,
};
