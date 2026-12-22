// 059 地图飞行与跟随：清晨小城，纸飞机沿街上的航线从钟楼飞到河湾小学，镜头按航向跟随。
import { seg, ease, lerp, clamp, hash, spring, text } from '/kit/lib.js';
import { stage } from '/kit/stage.js';

const W = 1920, H = 1080, DUR = 6.4, TAU = Math.PI * 2;

// ── 航线：控制点连成曲线，按弧长取点 ───────────────────────
const WAY = [[0, -6], [0, 4], [1, 18], [9, 30], [24, 34], [33, 42], [34, 56], [33, 66], [32, 76], [32, 86]];
const fine = [];
for (let i = 1; i < WAY.length - 2; i++) for (let k = 0; k < 40; k++) {
  const u = k / 40, [a, b, c, d] = [WAY[i - 1], WAY[i], WAY[i + 1], WAY[i + 2]];
  fine.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)));
}
fine.push(WAY[WAY.length - 2]);
const acc = [0];
for (let i = 1; i < fine.length; i++) acc.push(acc[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
const LEN = acc[acc.length - 1];
const atS = (s) => {
  s = clamp(s, 0, LEN - 0.001); let i = 1; while (acc[i] < s) i++;
  const k = (s - acc[i - 1]) / (acc[i] - acc[i - 1]);
  return [lerp(fine[i - 1][0], fine[i][0], k), lerp(fine[i - 1][1], fine[i][1], k)];
};
// 速度：起飞加速，中段匀速，进校园减速
const speed = (t) => Math.min(lerp(0.5, 1, seg(t, 0, 0.7, ease.glide)), lerp(1, 0, seg(t, 3.9, 5.5, ease.glide)));
const dist = [0]; for (let i = 1; i <= Math.ceil(DUR * 240) + 60; i++) dist.push(dist[i - 1] + speed(i / 240) / 240);
const K = LEN / dist[Math.round(5.5 * 240)];
const sOf = (t) => dist[clamp(Math.round(t * 240), 0, dist.length - 1)] * K;
const dirS = (s) => { const a = atS(s - 0.7), b = atS(s + 0.7); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const heading = (t) => { let x = 0, z = 0; for (let i = -6; i <= 6; i++) { const h = dirS(sOf(t + i * 0.05)); x += Math.sin(h); z += Math.cos(h); } return Math.atan2(x, z); }; // 约 0.25 秒平滑，向量平均不会绕远
const height = (t) => lerp(lerp(9.2, 7.2, seg(t, 0, 1.3, ease.glide)), 1.9, seg(t, 3.9, 5.5, ease.glide)) + Math.sin(t * 4.2) * 0.16 * (1 - seg(t, 4.5, 5.5));

// ── 小城 ───────────────────────────────────────────
const riverZ = (x) => 46 + 3 * Math.sin(x * 0.07);
const nearPath = (x, z) => { let d = 1e9; for (let i = 0; i < fine.length; i += 3) d = Math.min(d, Math.hypot(x - fine[i][0], z - fine[i][1])); return d; };
const WALL = ['#fff1d6', '#f7e2bd', '#fdfaf2', '#f6cdb4', '#e9eef0', '#f3d98c'], ROOF = ['#c2532f', '#b4472a', '#cf6438', '#a93f2c', '#d9773f'];
const house = (a, x, z, seed) => {
  const w = 2.9 + hash(seed, 1) * 1.1, d = 2.9 + hash(seed, 2) * 1.1, h = 1.9 + hash(seed, 3) * 2.1, alongX = hash(seed, 4) < 0.5;
  a.box(x, 0, z, w, h, d, WALL[Math.floor(hash(seed, 5) * 6)], { round: 0.05 });
  a.box(x, h, z, w + 0.45, 1.35, d + 0.45, ROOF[Math.floor(hash(seed, 6) * 5)], { top: alongX ? [1, 0] : [0, 1], round: 0.04, vary: 0.06 });
  if (hash(seed, 7) < 0.6) a.box(x + w * 0.26, h + 0.3, z + d * 0.2, 0.42, 1.25, 0.42, '#a65a41');
  for (let f = 0; f < Math.floor(h / 1.3); f++) for (const k of [-0.24, 0.24]) {
    a.box(x + k * w, 0.55 + f * 1.3, z - d / 2 - 0.02, 0.55, 0.7, 0.08, '#4c6478', { gloss: 0.5, round: 0.02 });
    a.box(x - w / 2 - 0.02, 0.55 + f * 1.3, z + k * d, 0.08, 0.7, 0.55, '#4c6478', { gloss: 0.5, round: 0.02 });
    a.box(x + w / 2 + 0.02, 0.55 + f * 1.3, z + k * d, 0.08, 0.7, 0.55, '#4c6478', { gloss: 0.5, round: 0.02 });
  }
};
const tree = (a, x, z, seed) => {
  const s = 1.1 + hash(seed, 9) * 0.9;
  a.tube(x, 0, z, 0.24, 1.2, 0.24, '#7a5236');
  a.ball(x, 0.8, z, s * 1.25, s * 1.45, s * 1.25, ['#5f9a4a', '#77ac4e', '#4f8c54'][seed % 3]);
  a.ball(x + 0.35, 1.4, z - 0.2, s * 0.8, s * 0.85, s * 0.8, '#8dbd56');
};
const person = (a, x, z, shirt, up = 0, turn = 0) => {
  a.box(x - 0.14, 0, z, 0.2, 0.5, 0.22, '#35475e'); a.box(x + 0.14, 0, z, 0.2, 0.5, 0.22, '#35475e');
  a.box(x, 0.45, z, 0.62, 0.7, 0.4, shirt, { round: 0.16 });
  a.ball(x, 1.12, z, 0.52, 0.52, 0.52, '#f1c29a'); a.ball(x, 1.3, z - 0.04, 0.56, 0.4, 0.56, '#3a2a22');
  for (const s of [-1, 1]) a.box(x + s * (0.38 + 0.1 * up), 0.55 + 0.55 * up, z, 0.16, 0.6, 0.18, shirt, { tilt: [0, -s * (0.25 + up * 0.5)], round: 0.07 });
};
const build = (a) => {
  a.box(15, -2, 45, 340, 2, 340, '#b4bf7e', { vary: 0 });
  // 沿航线的石板街
  for (let s = 0; s < LEN - 10; s += 0.8) { const [x, z] = atS(s), [x2, z2] = atS(s + 0.8); a.box(x, 0, z, 3.6, 0.04 + hash(s * 9, 2) * 0.02, 1.0, '#c3ae8e', { turn: Math.atan2(x2 - x, z2 - z), vary: 0.08 }); }
  for (let x = -70; x < 100; x += 2) { const z = riverZ(x), turn = Math.atan2(2, riverZ(x + 2) - z); a.box(x + 1, 0, riverZ(x + 1), 6.4, 0.09, 2.3, '#58b7c9', { turn, gloss: 0.9, vary: 0.02 }); for (const s of [-1, 1]) a.box(x + 1, 0, riverZ(x + 1) + s * 3.3, 0.6, 0.4, 2.4, '#b9a582', { turn }); }
  // 街上漆的航线虚线，一直指到校园
  for (let q = 3; q < LEN - 6; q += 2.2) { const [x, z] = atS(q), [x2, z2] = atS(q + 0.5), over = Math.abs(z - riverZ(x)) < 4.5; a.box(x, over ? 0.82 : 0.08, z, 0.42, 0.08, 1.3, '#ff5a2a', { turn: Math.atan2(x2 - x, z2 - z), glow: 0.25, round: 0.03, vary: 0 }); }
  const bz = riverZ(34);
  for (let i = -5; i <= 5; i++) { a.box(34, 0.25 - i * i * 0.012, bz + i * 0.75, 4, 0.55, 0.8, '#e6dcc4', { round: 0.08 }); for (const s of [-1, 1]) a.box(34 + s * 2, 0.7 - i * i * 0.012, bz + i * 0.75, 0.3, 0.6, 0.78, '#cbbd9c'); }
  // 房子和树
  let n = 0;
  for (let i = 0; i < 46; i++) { const x = -190 + i * 9 + hash(i, 41) * 6, z = 175 + hash(i, 42) * 45, r = 26 + hash(i, 43) * 30; a.ball(x, -r * 0.62, z, r * 1.6, r, r, ['#7f9f78', '#8fab7a', '#6f9480'][i % 3]); }
  for (let gx = -19; gx <= 27; gx++) for (let gz = -3; gz <= 31; gz++) {
    const seed = ++n * 13, x = gx * 4.9 + (hash(seed, 11) - 0.5) * 1.4, z = gz * 4.9 + (hash(seed, 12) - 0.5) * 1.4;
    if (Math.abs(z - riverZ(x)) < 5.4 || nearPath(x, z) < 4.6) continue;
    if (x > 17 && x < 48 && z > 62 && z < 98) continue;                 // 校园
    if (Math.hypot(x + 8, z - 10) < 5.5) continue;                      // 钟楼
    if (hash(seed, 13) < 0.14) { tree(a, x, z, seed); tree(a, x + 1.7, z + 1.4, seed + 1); } else house(a, x, z, seed);
  }
  // 钟楼
  a.box(-8, 0, 10, 4, 12, 4, '#f2d9a8', { round: 0.06 });
  a.box(-8, 12, 10, 4.6, 0.6, 4.6, '#fff4dc'); a.box(-8, 12.6, 10, 4.6, 4, 4.6, '#b4472a', { top: 0 });
  for (const [dx, dz, turn] of [[2.04, 0, Math.PI / 2], [0, -2.04, 0]]) { a.tube(-8 + dx, 9.6, 10 + dz, 2.4, 0.12, 2.4, '#fffdf6', { tilt: dz ? [Math.PI / 2, 0] : [0, Math.PI / 2] }); a.box(-8 + dx * 1.05, 10.3, 10 + dz * 1.05, 0.14, 0.9, 0.14, '#2a2a33'); }
  // 小学：黄墙红顶、操场、旗子、跑道
  a.box(32, 0, 90, 20, 5.4, 6, '#ffd873'); a.box(32, 5.4, 90, 21, 2.4, 7, '#c2532f', { top: [1, 0] });
  for (let f = 0; f < 3; f++) for (let i = -4; i <= 4; i++) if (f || i) a.box(32 + i * 2.1, 0.8 + f * 1.55, 86.95, 1.1, 1, 0.1, '#4c6478', { gloss: 0.6 });
  a.box(32, 0, 86.9, 1.6, 2.2, 0.2, '#8a4a2c'); a.box(32, 5.4, 86.7, 2.6, 2.6, 0.6, '#fff4dc'); a.tube(32, 6.2, 86.35, 1.4, 0.1, 1.4, '#4c6478', { tilt: [Math.PI / 2, 0] });
  a.box(32, 0.02, 74, 24, 0.04, 20, '#e79a6a'); a.box(32, 0.05, 74, 20, 0.04, 16, '#eecf9a');
  a.tube(23, 0, 81, 0.2, 8, 0.2, '#d8dde0'); a.box(24.3, 6.6, 81, 2.4, 1.4, 0.12, '#e0342c');
  for (const [x, z] of [[19, 66], [45, 66], [19, 82], [45, 82], [18, 92], [46, 92], [18, 74], [46, 74]]) tree(a, x, z, x + z);
};

const DEST = [32, 76];
const SHIRTS = ['#e0442f', '#2f7fd0', '#2fa86b', '#f2a516', '#8f5ac8'];
// 纸飞机：两片三角翼由细条拼成，先歪（坡度+上反角）再转向
const plane = (a, p, h, pitch, bank) => {
  const [cy, sy, cp, sp] = [Math.cos(h), Math.sin(h), Math.cos(pitch), Math.sin(pitch)];
  const place = (lx, ly, lz, w, hh, d, col, roll) => {
    const x = lx * Math.cos(bank) - ly * Math.sin(bank), y = lx * Math.sin(bank) + ly * Math.cos(bank);
    const y2 = y * cp - lz * sp, z2 = y * sp + lz * cp;
    a.box(p[0] + x * cy + z2 * sy, p[1] + y2 - hh / 2, p[2] - x * sy + z2 * cy, w, hh, d, col, { turn: h, tilt: [pitch, roll], round: 0.01, vary: 0 });
  };
  const N = 44, A = 2.25, dih = 0.2;
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, q = 0.07 + u * A, front = 2.3 - u * 3.3, back = -1.35, len = front - back;
    const col = i >= N - 4 ? '#e8452f' : s < 0 ? '#ffffff' : '#ecebf2';
    place(s * q * Math.cos(dih), q * Math.sin(dih), (front + back) / 2, A / N * 1.15, 0.035, len, col, bank + s * dih);
  }
  place(-0.08, -0.26, 0.3, 0.035, 0.52, 3.0, '#e3e1ea', bank + 0.14); place(0.08, -0.26, 0.3, 0.035, 0.52, 3.0, '#f6f5fa', bank - 0.14);
};
const state = (t) => {
  const s = sOf(t), [x, z] = atS(s), h = heading(t), y = height(t);
  let dh = heading(t + 0.08) - heading(t - 0.08); dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  return { s, h, p: [x, y, z], bank: clamp(-dh * 2.4, -0.55, 0.55), pitch: (height(t - 0.08) - height(t + 0.08)) * 0.45 };
};
const moving = (t, a) => {
  const S0 = state(t);
  plane(a, S0.p, S0.h, S0.pitch, S0.bank);
  // 操场上的孩子：飞机快到时抬手
  const up = seg(t, 4.2, 4.8, ease.glide), hop = t > 5.45 ? Math.abs(Math.sin((t - 5.45) * 7)) * 0.3 * Math.exp(-(t - 5.45) * 1.4) : 0;
  [[29, 77.5], [35.4, 78.6], [27.6, 75.5], [36.5, 73.5], [32, 81.5]].forEach(([x, z], i) => {
    const b = { box: (xx, yy, ...r) => a.box(xx, yy + hop * (1 + (i % 2)), ...r), ball: (xx, yy, ...r) => a.ball(xx, yy + hop * (1 + (i % 2)), ...r) };
    person(b, x, z, SHIRTS[i], up);
  });
};

const cam = (t) => {
  const S0 = state(t), f = [Math.sin(S0.h), Math.cos(S0.h)], e = seg(t, 4.1, 5.8, ease.glide);
  const back = lerp(11, 12.5, e), upc = lerp(4.7, 7.0, e), ahead = lerp(15, 13, e);
  return { eye: [S0.p[0] - f[0] * back, S0.p[1] + upc, S0.p[2] - f[1] * back], at: [S0.p[0] + f[0] * ahead, S0.p[1] - lerp(2.6, 1.0, e), S0.p[2] + f[1] * ahead], fov: 40, blur: 0.07 };
};
const light = () => ({ dir: [-0.78, 0.4, -0.34], sun: [3.5, 2.45, 1.55], sky: [0.55, 0.7, 1.0], ground: [0.45, 0.34, 0.26], top: [0.22, 0.48, 0.92], bottom: [1.0, 0.84, 0.68], night: 0, fog: 0.0065 });

const tag = (ctx, S, C, p, name, k) => {
  if (k <= 0.02) return;
  const [x, y, ok] = S.where(C, p); if (!ok) return;
  const cx = clamp(x, 220, W - 220), cy = clamp(y, 270, H - 150);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.strokeStyle = '#1d3552'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
  const w = name.length * 64 + 70;
  ctx.shadowColor = 'rgba(30,20,10,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-w / 2, -138, w, 104, 26); ctx.fill(); ctx.shadowColor = 'transparent';
  text(ctx, name, 0, -63, { size: 64, weight: 900, fill: '#1d3552', align: 'center' });
  ctx.restore();
};

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 2.0, what: '纸飞机从钟楼边飞出，镜头跟上', view: '随飞机低空', hero: '纸飞机', cam: '跟', why: '交代出发地' },
    { id: 'B', from: 2.0, to: 3.9, what: '沿航线转弯过石桥', view: '随飞机低空', hero: '纸飞机', cam: '跟', why: '朝向随航向变', carry: '同一架飞机' },
    { id: 'C', from: 3.9, to: DUR, what: '减速降到河湾小学操场', view: '降低靠近', hero: '小学', cam: '停', why: '停住读地名', carry: '航线' },
  ],
  events: [{ t: 0, what: '钟楼' }, { t: 2.9, what: '过桥' }, { t: 4.5, what: '到达' }],
  shutter: () => 0.5,
  async load() {
    S = stage(W, H, { radius: 66, center: [14, 0, 46], fps: 24, samples: 48, wear: 0.05, look: { exposure: 0.9, bloom: 0.06, vignette: 0.26, grain: 0.012 } });
    S.fixed(build);
  },
  draw(ctx, t) {
    S.shoot(ctx, t, { cam, light, moving });
    const C = cam(t);
    tag(ctx, S, C, [-8, 16.4, 10], '钟楼', clamp(spring(t - 0.1, 2.4, 0.65), 0, 1.1) * (1 - seg(t, 1.3, 1.6)));
    tag(ctx, S, C, [32, 8.2, 87], '河湾小学', t > 4.3 ? clamp(spring(t - 4.3, 2.4, 0.65), 0, 1.1) : 0);
  },
};
