// 013 字距聚拢：五只背上刷着红字母的羊散在草地上，牧羊犬一叫，它们挤拢成 FLOCK。
import { clamp, lerp, ease, seg, keys, hash, rng } from '/kit/lib.js';
import { stage } from '/kit/stage.js';

const W = 1920, H = 1080;
const SAMPLES = 48;
let S, sheep;

const WORD = 'FLOCK', GAP = 2.04;
const HOME = [-2, -1, 0, 1, 2].map((k) => k * GAP);
const OFF = [-1.55, -0.85, 0, 0.85, 1.55];     // 起始时离归位点多远（外侧约 0.75 个字宽，内侧一半）
const OZ = [-0.75, 0.55, 0.0, -0.6, 0.45];     // 起始前后错开
const OY = [0.42, -0.30, 0.0, 0.30, -0.40];    // 起始朝向
const GO = [1.18, 1.26, 1.50, 1.30, 1.20];     // 听见叫声后动身
const DUR = [1.30, 1.15, 0.5, 1.12, 1.34];

// 归位进度：起步快、最后半秒慢慢贴上
const prog = (i, t) => ease.arrive(clamp((t - GO[i]) / DUR[i], 0, 1));
const pose = (i, t) => {
  const p = prog(i, t), q = 1 - p;
  const moving = clamp((prog(i, t + 0.05) - prog(i, t - 0.05)) * 6, 0, 1);
  const x = HOME[i] + OFF[i] * q, z = OZ[i] * q;
  const s = t - 0.98;                                   // 吓一跳
  const hop = s > 0 && s < 0.26 ? Math.sin((s / 0.26) * Math.PI) * 0.22 : 0;
  const step = (Math.abs(OFF[i]) * p) * 9 + i;          // 按走过的路迈腿
  const graze = 1 - clamp((t - 0.82 - i * 0.03) / 0.16, 0, 1);
  const baa = i === 2 && t > 3.0 && t < 3.7 ? Math.sin(((t - 3.0) / 0.7) * Math.PI) : 0;
  return { x, z, yaw: OY[i] * q + Math.sin(step * 0.5) * 0.06 * moving, y: hop + Math.abs(Math.sin(step)) * 0.09 * moving, step, moving, graze, baa };
};

// 字母蒙版：背上哪一撮毛刷红漆
const maskOf = (ch) => {
  const c = document.createElement('canvas'); c.width = 130; c.height = 170;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, 130, 170);
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.textAlign = 'center';
  g.font = '900 100px "Arial Black", "Segoe UI Black", sans-serif';
  const m = g.measureText(ch), hh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  g.translate(65, 85); g.scale(Math.min(1.45, 112 / m.width), 150 / hh);
  g.fillText(ch, 0, m.actualBoundingBoxAscent - hh / 2);
  const d = g.getImageData(0, 0, 130, 170).data;
  return (u, v) => u >= 0 && u < 1 && v >= 0 && v < 1 && d[((v * 170) | 0) * 130 * 4 + ((u * 130) | 0) * 4] > 127;
};

const RX = 0.94, RY = 0.60, RZ = 1.16, CY = 0.92;
const WOOL = ['#f2ede0', '#ebe5d4', '#f7f3e8', '#e6dfcd'];
const RED = ['#d32218', '#c11c14', '#e0301f'];

const makeSheep = (i) => {
  const mask = maskOf(WORD[i]), R = rng(100 + i), pts = [];
  // 身体上半：密密的小毛团，字母刷在上面
  const n = 2100;
  for (let k = 0; k < n; k++) {
    const yy = 1 - (k / n) * 1.45, a = k * 2.399963, r = Math.sqrt(Math.max(0, 1 - yy * yy));
    const nx = Math.cos(a) * r, nz = Math.sin(a) * r;
    const x = nx * RX, z = nz * RZ, y = CY + yy * RY;
    const paint = yy > 0.12 && mask(x / 1.62 + 0.5, z / 2.06 + 0.5);
    const lump = 0.035 * Math.sin(x * 9 + i) * Math.sin(z * 8.3) + (R() - 0.5) * 0.035;
    const s = 0.14 + R() * 0.045;
    pts.push({ x: x * (1 + lump), y: y + lump * 0.7 + (paint ? 0.012 : 0), z: z * (1 + lump * 0.6), s, c: paint ? RED[(R() * 3) | 0] : WOOL[(R() * 4) | 0] });
  }
  // 轮廓上几团大卷毛
  for (let k = 0; k < 46; k++) {
    const a = (k / 46) * 6.2832;
    pts.push({ x: Math.cos(a) * RX * 0.93, y: CY - 0.10 + R() * 0.12, z: Math.sin(a) * RZ * 0.93, s: 0.30 + R() * 0.12, c: WOOL[(R() * 4) | 0] });
  }
  return pts;
};

const putSheep = (a, i, t) => {
  const P = pose(i, t), c = Math.cos(P.yaw), s = Math.sin(P.yaw);
  const at = (x, y, z) => [P.x + x * c + z * s, y + P.y, P.z - x * s + z * c];
  const ball = (x, y, z, w, h, d, col, o) => { const [X, Y, Z] = at(x, y, z); a.ball(X, Y - h / 2, Z, w, h, d, col, { turn: P.yaw, vary: 0.03, ...o }); };
  ball(0, CY - 0.05, 0, RX * 1.82, RY * 1.82, RZ * 1.82, '#e9e3d2');
  for (const p of sheep[i]) ball(p.x, p.y, p.z, p.s, p.s * 0.9, p.s, p.c);
  ball(0, CY + 0.12, -RZ - 0.06, 0.42, 0.38, 0.42, '#efe9da');              // 尾巴
  // 头
  const gz = P.graze, hy = CY + 0.30 - gz * 0.55 + P.baa * 0.22, hz = RZ + 0.24 + gz * 0.14;
  ball(0, hy, hz, 0.66, 0.56, 0.74, '#3b322c');
  ball(0, hy - 0.08, hz + 0.34, 0.40, 0.34, 0.36, '#4a3f37');
  ball(0, hy - 0.04, hz + 0.515, 0.16, 0.07, 0.06, '#c58a86');
  if (P.baa > 0.2) ball(0, hy - 0.17, hz + 0.47, 0.18, 0.12 * P.baa, 0.10, '#7a2a28');
  for (const d of [-1, 1]) {
    ball(d * 0.43, hy + 0.06 - Math.abs(Math.sin(t * 2.1 + i * 2)) * 0.03, hz - 0.1, 0.40, 0.10, 0.20, '#3b322c', { tilt: [0, -d * 0.35] });
    ball(d * 0.17, hy + 0.22, hz + 0.24, 0.17, 0.15, 0.14, '#f6f3ea');
    ball(d * 0.175, hy + 0.245, hz + 0.305, 0.085, 0.09, 0.07, '#141210', { gloss: 0.9 });
  }
  for (let k = 0; k < 16; k++) { const u = hash(i * 31 + k), v = hash(i * 17 + k * 5); ball((u - 0.5) * 0.46, hy + 0.27 + hash(k + i) * 0.08, hz - 0.14 + (v - 0.5) * 0.24, 0.17, 0.15, 0.17, WOOL[k % 4]); }
  // 腿
  for (const [lx, lz, ph] of [[-0.52, 0.72, 0], [0.52, 0.72, Math.PI], [-0.52, -0.72, Math.PI], [0.52, -0.72, 0]]) {
    const sw = Math.sin(P.step + ph) * 0.45 * P.moving;
    const [X, , Z] = at(lx * 1.02, 0, lz + Math.sin(sw) * 0.25);
    a.tube(X, Math.max(0, Math.sin(P.step + ph + 1.57)) * 0.12 * P.moving, Z, 0.17, 0.62, 0.17, '#342c27', { turn: P.yaw, tilt: [-sw, 0] });
    ball(lx * 1.02, 0.08 - P.y, lz + Math.sin(sw) * 0.38, 0.22, 0.14, 0.26, '#211c19');
  }
};

// 牧羊犬的路线：左下跑进来，伏下叫一声，再横穿前景跑到右下趴好
const DOG = [[0, [-9.4, 4.0]], [0.72, [-5.3, 2.75], ease.arrive], [1.18, [-5.0, 2.65], ease.linear], [1.95, [-0.6, 3.05], ease.move], [2.7, [3.2, 2.66], ease.arrive], [4.6, [3.2, 2.66], ease.linear]];
const dogAt = (t) => keys(t, DOG);
const putDog = (a, t) => {
  const [x, z] = dogAt(t), [x1, z1] = dogAt(t + 0.04), [x0, z0] = dogAt(t - 0.04);
  const speed = Math.hypot(x1 - x0, z1 - z0) / 0.08;
  const run = clamp(speed / 4, 0, 1);
  const face = run > 0.12 ? Math.atan2(x1 - x0, z1 - z0) : keys(t, [[0.6, [1.1]], [1.0, [2.05]], [1.9, [2.0]], [2.7, [-2.35]], [4.6, [-2.35]]])[0];
  const lie = clamp((t - 2.72) / 0.3, 0, 1);
  const bark = [0.92, 1.12].reduce((m, b) => Math.max(m, t > b && t < b + 0.16 ? Math.sin(((t - b) / 0.16) * Math.PI) : 0), 0);
  const ph = t * 17, c = Math.cos(face), s = Math.sin(face), lift = Math.abs(Math.sin(ph)) * 0.16 * run - lie * 0.24 + bark * 0.07;
  const at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const ball = (lx, y, lz, w, h, d, col, o) => { const [X, Z] = at(lx, lz); a.ball(X, y + lift - h / 2, Z, w, h, d, col, { turn: face, vary: 0.02, ...o }); };
  const K = '#1c1b1d', Wt = '#f4f1ea';
  ball(0, 0.72, -0.15, 0.74, 0.66, 1.30, K);
  ball(0, 0.70, 0.36, 0.66, 0.66, 0.66, Wt);
  for (let k = 0; k < 60; k++) { const u = hash(k, 3) * 6.28, v = hash(k, 5); ball(Math.cos(u) * 0.34, 0.75 + v * 0.26, -0.15 + Math.sin(u) * 0.60, 0.22, 0.18, 0.28, K); }
  const hd = 1.14 + bark * 0.16;
  ball(0, hd, 0.72, 0.56, 0.52, 0.56, K);
  ball(0, hd + 0.08, 0.93, 0.13, 0.36, 0.20, Wt);
  ball(0, hd - 0.10, 1.00, 0.30, 0.24, 0.44, Wt);
  ball(0, hd - 0.04, 1.23, 0.14, 0.11, 0.10, '#0d0c0d', { gloss: 0.8 });
  if (bark > 0.15) ball(0, hd - 0.24, 1.02, 0.18, 0.09 * bark, 0.26, '#8a2b2a');
  for (const d of [-1, 1]) {
    ball(d * 0.23, hd + 0.31, 0.64, 0.17, 0.34, 0.11, K, { tilt: [0, -d * 0.35] });
    ball(d * 0.15, hd + 0.11, 0.97, 0.085, 0.085, 0.07, '#6a3b14', { gloss: 1 });
  }
  for (const [lx, lz, o] of [[-0.24, 0.40, 0], [0.24, 0.40, 0.6], [-0.26, -0.55, 3.1], [0.26, -0.55, 3.7]]) {
    const sw = Math.sin(ph + o) * 0.7 * run;
    const [X, Z] = at(lx, lz + Math.sin(sw) * 0.3 + lie * (lz > 0 ? 0.35 : 0.1));
    if (lie < 0.5) a.tube(X, Math.max(0, lift * 0.6), Z, 0.14, 0.62, 0.14, lz > 0 ? Wt : K, { turn: face, tilt: [-sw, 0] });
    ball(lx, 0.09 - lift, lz + Math.sin(sw) * 0.5 + lie * (lz > 0 ? 0.55 : 0.15), 0.19, 0.15, lz > 0 && lie > 0.5 ? 0.6 : 0.27, Wt);
  }
  const wag = Math.sin(t * (run > 0.2 ? 8 : 15)) * (run > 0.2 ? 0.2 : lie > 0.6 ? 0.8 : 0.1);
  for (let k = 1; k < 8; k++) { const u = k / 7; ball(wag * u * u * 0.55, 0.80 + u * 0.55 * (1 - lie * 0.55), -0.78 - u * 0.42, 0.27 - u * 0.08, 0.25 - u * 0.07, 0.27 - u * 0.08, k > 5 ? Wt : K); }
};

const ground = (a) => {
  const R = rng(7);
  a.box(0, -1.0, 0, 60, 1.0, 40, '#79ab34', { round: 0.02, vary: 0 });
  const greens = ['#86bd3a', '#6fa62f', '#9ccc46', '#5f972b', '#8fc23f'];
  for (let k = 0; k < 15000; k++) {
    const x = (R() - 0.5) * 22, z = (R() - 0.5) * 13 - 0.3;
    const patch = Math.sin(x * 0.9 + 1) * Math.sin(z * 1.1) * 0.5 + 0.5;
    a.box(x, -0.03, z, 0.035, 0.10 + R() * 0.14 + patch * 0.06, 0.035, greens[(R() * 3 + patch * 2) | 0], { turn: R() * 6.28, tilt: [(R() - 0.5) * 0.9, (R() - 0.5) * 0.9], round: 0.01, top: 0.25, vary: 0.1 });
  }
  for (let k = 0; k < 190; k++) {
    const x = (R() - 0.5) * 19, z = (R() - 0.5) * 10.5 - 0.2, y = 0.10 + R() * 0.1, big = 0.7 + R() * 0.5;
    const col = R() < 0.62 ? '#fdfcf4' : R() < 0.6 ? '#ffd21f' : '#ff86a8';
    for (let p = 0; p < 6; p++) { const an = (p / 6) * 6.2832 + k; a.ball(x + Math.cos(an) * 0.075 * big, y, z + Math.sin(an) * 0.075 * big, 0.11 * big, 0.045, 0.11 * big, col, { vary: 0.02 }); }
    a.ball(x, y + 0.01, z, 0.08 * big, 0.06, 0.08 * big, col === '#ffd21f' ? '#e8930c' : '#ffcf1a');
  }
  // 木栅栏和几丛灌木
  for (let x = -12; x <= 12; x += 1.7) {
    a.box(x, 0, -4.35, 0.24, 1.05, 0.24, '#a9713d', { round: 0.05, turn: (hash(x * 7) - 0.5) * 0.2, vary: 0.12 });
    for (const y of [0.42, 0.78]) a.box(x + 0.85, y, -4.35, 1.75, 0.14, 0.10, '#b9804a', { round: 0.03, tilt: [0, (hash(x * 3 + y) - 0.5) * 0.05], vary: 0.12 });
  }
  for (let k = 0; k < 260; k++) { const x = (R() - 0.5) * 24, s = 0.45 + R() * 0.6; a.ball(x, R() * 0.35 - 0.1, -5.3 - R() * 0.9, s, s, s, ['#3f7d2c', '#4d8f31', '#356e27', '#5a9c36'][(R() * 4) | 0]); }
  for (const [x, z, s] of [[-7.0, -1.8, 0.7], [6.6, -2.6, 0.55], [-3.6, 3.6, 0.35], [7.4, 1.4, 0.45]]) a.ball(x, -s * 0.25, z, s * 1.3, s * 0.8, s, '#b9b4a8');
};

const cam = (t) => {
  const d = keys(t, [[0, 18.6], [1.2, 18.1, ease.move], [2.7, 16.6, ease.move], [4.3, 16.1, ease.linear]]);
  const at = [0, 0.55, 0.15], p = 1.02;
  return { eye: [0, at[1] + Math.sin(p) * d, at[2] + Math.cos(p) * d], at, fov: 24, blur: 0.035 };
};
const light = () => ({ dir: [0.62, 0.74, -0.34], sun: [3.0, 2.75, 2.35], sky: [0.55, 0.70, 0.95], ground: [0.34, 0.42, 0.18], top: [0.4, 0.66, 0.9], bottom: [0.9, 0.9, 0.8], night: 0 });

export default {
  w: W, h: H, fps: 24, dur: 4.3,
  shots: [0], events: [{ t: 0.92, type: 'bark' }, { t: 1.18, type: 'go' }, { t: 2.65, type: 'lock' }, { t: 3.05, type: 'baa' }],
  async load() {
    await document.fonts.ready;
    sheep = [0, 1, 2, 3, 4].map(makeSheep);
    S = stage(W, H, { radius: 13, center: [0, 0, 0], samples: SAMPLES, wear: 0.05, fps: 24, fog: 0, look: { exposure: 0.92, bloom: 0.04, cut: 1.6, vignette: 0.35, grain: 0.008 } });
    S.fixed(ground);
  },
  draw(ctx, t) {
    S.shoot(ctx, t, { cam, light, moving: (u, a) => { for (let i = 0; i < 5; i++) putSheep(a, i, u); putDog(a, u); } });
    // 中间那只应一声
    { const s = t - 3.08; if (s > 0 && s < 0.85) {
      const [x, y] = S.where(cam(t), [0.95, 1.2, 2.25]);
      ctx.save(); ctx.translate(x + Math.sin(s * 14) * 4, y - s * 40); ctx.globalAlpha = clamp(s / 0.06, 0, 1) * (1 - clamp((s - 0.65) / 0.2, 0, 1));
      const k = 0.6 + 0.4 * ease.arrive(clamp(s / 0.12, 0, 1)); ctx.scale(k, k);
      ctx.font = '900 70px "Noto Sans SC", "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = '#1d2a12'; ctx.strokeText('咩～', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('咩～', 0, 0);
      ctx.restore(); } }
    // 狗叫
    for (const b of [0.92, 1.12]) {
      const s = t - b; if (s < 0 || s > 0.3) continue;
      const [dx, dz] = dogAt(t), [x, y] = S.where(cam(t), [dx + 0.75, 1.5, dz - 0.45]);
      ctx.save(); ctx.translate(x + s * 90, y - s * 130); ctx.rotate(0.12 - (b > 1 ? 0.3 : 0));
      ctx.globalAlpha = 1 - clamp((s - 0.18) / 0.12, 0, 1);
      const k = ease.arrive(clamp(s / 0.1, 0, 1));
      ctx.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      ctx.font = '900 76px "Noto Sans SC", "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#1d2a12'; ctx.strokeText('汪！', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('汪！', 0, 0);
      ctx.restore();
    }
  },
};
