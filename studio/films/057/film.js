// 057 地区分级着色：积木拼的虚构流域。玩具云飘过哪里，哪里的积木翻面换成新一年的颜色；
// 分区、色阶和图例三年不变，西南缺测区一直是斜条纹。
import { seg, ease, keys, clamp, lerp, hash, noise, spring, text } from '/kit/lib.js';
import { stage } from '/kit/stage.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, DUR = 5.8;
const BLUE = ['#c2e8fa', '#80c6ee', '#43a3e0', '#1a6bb8', '#0b3a75'];
const LABEL = ['< 400', '400–599', '600–799', '800–999', '≥ 1000'];
const YEARS = [2018, 2020, 2022];
const SWEEP = [[1.05, 2.15], [3.0, 4.1]];                       // 两次云扫过的时段

// ── 流域：分区与数据 ─────────────────────────────────────
const SEEDS = [[-12, -6], [-4, -8.5], [5, -8], [13, -5], [-14, 1], [-6, -1.5], [2, -2], [10, 0.5], [15.5, 4.5], [-10, 8], [-2, 5.5], [6, 7], [0, 11]];
const NODATA = 9;
const DATA = [ // 2018, 2020, 2022 的档位
  [0, 1, 1], [0, 2, 1], [1, 1, 0], [2, 0, 1], [1, 3, 2], [2, 3, 2], [1, 2, 1], [2, 1, 2], [2, 2, 3], [-1, -1, -1], [2, 3, 3], [3, 2, 4], [1, 3, 4]];
const cells = [];
const regionAt = (i, j) => {
  const x = i - 18, z = j - 12.5, a = Math.atan2(z / 12.6, x / 18.4);
  if (Math.hypot(x / 18.4, z / 12.6) > 0.93 + 0.2 * noise(Math.cos(a) * 2.7, Math.sin(a) * 2.7, 4)) return -1;
  const wx = x + 2.4 * noise(x * 0.23, z * 0.23, 7), wz = z + 2.4 * noise(x * 0.23, z * 0.23, 8);
  let best = 0, bd = 1e9; SEEDS.forEach(([sx, sz], k) => { const d = (wx - sx) ** 2 + (wz - sz) ** 2 * 1.25; if (d < bd) { bd = d; best = k; } }); return best;
};
const grid = [];
for (let i = 0; i < 37; i++) for (let j = 0; j < 26; j++) { const r = regionAt(i, j); grid[i * 100 + j] = r; if (r >= 0) cells.push({ i, j, x: i - 18, z: j - 12.5, r }); }

const cloudX = (t, k) => lerp(-27, 27, seg(t, SWEEP[k][0], SWEEP[k][1], (p) => p));
const flipStart = (c, k) => SWEEP[k][0] + ((c.x + 27) / 54) * (SWEEP[k][1] - SWEEP[k][0]) + hash(c.i, c.j, k) * 0.06 - 0.08;
const FLIP = 0.34;

const brick = (a, c, t) => {
  let year = 0, th = 0;
  for (let k = 0; k < 2; k++) {
    const u = (t - flipStart(c, k)) / FLIP;
    if (u <= 0) break;
    if (u >= 1) { year = k + 1; continue; }
    const p = ease.glide(u);
    if (p < 0.5) { year = k; th = p * Math.PI; } else { year = k + 1; th = (p - 1) * Math.PI; }
  }
  const h = 0.62, lift = Math.abs(Math.sin(th)) * 0.9;
  let col;
  if (c.r === NODATA) col = (((c.i + c.j) % 4) + 4) % 4 < 2 ? '#3c4250' : '#f4f1ea';
  else col = BLUE[DATA[c.r][year]];
  const o = { tilt: [th, 0], gloss: 0.34, vary: 0.02 };
  a.box(c.x, lift, c.z, 0.96, h, 0.96, col, { ...o, round: 0.07 });
  // 凸点跟着砖一起翻
  const d = h / 2 + 0.09, cy = lift + h / 2 + Math.cos(th) * d, cz = c.z + Math.sin(th) * d;
  a.tube(c.x, cy - 0.09, cz, 0.56, 0.18, 0.56, col, o);
};
const build = (a) => {
  a.box(0, -2.2, 0, 220, 2.0, 160, '#e8704f');
  // 底座和固定不动的分区界线
  for (const c of cells) {
    a.box(c.x, -0.2, c.z, 1.1, 0.2, 1.1, '#6b7688', { round: 0.02 });
    for (const [di, dj] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const n = grid[(c.i + di) * 100 + (c.j + dj)];
      if (n === c.r || (n > c.r)) continue;
      a.box(c.x + di * 0.5, 0, c.z + dj * 0.5, di ? 0.16 : 1.1, 0.92, dj ? 0.16 : 1.1, '#fffaf0', { round: 0.04, gloss: 0.2, vary: 0 });
    }
  }
  // 几块散落的积木，给尺度
  for (const [x, z, col, turn] of [[-23, 12, '#ffd23f', 0.5], [-24.5, 9.5, '#e0442f', -0.4], [22, -10.5, '#2fa86b', 0.3], [23.5, 11, '#ffd23f', -0.7]]) {
    a.box(x, -0.2, z, 3.2, 1.2, 1.6, col, { turn, round: 0.14, gloss: 0.35 });
    for (const s of [-0.8, 0.8]) a.tube(x + Math.cos(turn) * s, 1.0, z - Math.sin(turn) * s, 0.9, 0.3, 0.9, col, { gloss: 0.35 });
  }
};
const cloud = (a, x, t) => {
  for (let i = 0; i < 16; i++) {
    const dx = (hash(i, 61) - 0.5) * 6.6, dz = (hash(i, 62) - 0.5) * 9, s = 2.4 + 2.2 * hash(i, 63) - Math.abs(dz) * 0.14;
    a.ball(x + dx, 6.2 + hash(i, 64) * 0.8 + Math.sin(t * 3 + i) * 0.12, dz, s, s * 0.78, s, '#ffffff', { vary: 0.01 });
  }
  for (let i = 0; i < 46; i++) {
    const p = (t * 2.1 + hash(i, 71)) % 1;
    a.box(x + (hash(i, 72) - 0.5) * 6.4 + 0.5, 6.2 - p * 5.2, (hash(i, 73) - 0.5) * 8.4, 0.13, 0.62, 0.13, '#3f9be8', { round: 0.06, glow: 0.25 });
  }
};
const moving = (t, a) => {
  for (const c of cells) brick(a, c, t);
  for (let k = 0; k < 2; k++) if (t > SWEEP[k][0] - 0.05 && t < SWEEP[k][1] + 0.05) cloud(a, cloudX(t, k), t);
};

const cam = (t) => {
  const k = seg(t, 0, DUR, ease.glide), yaw = lerp(-0.09, 0.07, k), pitch = 0.98, d = 62, at = [-4.6, 0, 0.6];
  return { eye: [at[0] + Math.sin(yaw) * Math.cos(pitch) * d, at[1] + Math.sin(pitch) * d, at[2] + Math.cos(yaw) * Math.cos(pitch) * d], at, fov: 26, blur: 0.16 };
};
const light = () => ({ dir: [-0.45, 0.82, 0.36], sun: [2.5, 2.3, 2.05], sky: [0.68, 0.74, 0.88], ground: [0.55, 0.38, 0.3], top: [1.0, 0.45, 0.32], bottom: [1.0, 0.45, 0.32], night: 0, fog: 0 });

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 2.1, what: '2018 年的流域，云扫过换成 2020', view: '全场', hero: '积木地图', cam: '停', why: '先读第一年' },
    { id: 'B', from: 2.1, to: 4.1, what: '读 2020，第二朵云换成 2022', view: '全场', hero: '积木地图', cam: '停', why: '同一套色阶比较', carry: '同一张地图' },
    { id: 'C', from: 4.1, to: DUR, what: '停在 2022，缺测区仍是条纹', view: '全场', hero: '积木地图', cam: '停', why: '缺测不是零', carry: '图例' },
  ],
  events: [{ t: 0.2, what: '2018' }, { t: SWEEP[0][0], what: '云一' }, { t: 2.2, what: '2020' }, { t: SWEEP[1][0], what: '云二' }, { t: 4.2, what: '2022' }],
  async load() {
    S = stage(W, H, { radius: 34, center: [0, 0, 0], fps: 24, samples: 48, wear: 0.02, look: { exposure: 0.88, bloom: 0.04, vignette: 0.24, grain: 0.01 } });
    S.fixed(build);
  },
  draw(ctx, t) {
    S.shoot(ctx, t, { cam, light, moving });
    // 年份牌：数字在云扫到一半时翻过去
    let y = 0; for (let k = 0; k < 2; k++) if (t >= (SWEEP[k][0] + SWEEP[k][1]) / 2) y = k + 1;
    const flipT = y ? t - (SWEEP[y - 1][0] + SWEEP[y - 1][1]) / 2 : t, k = y ? clamp(spring(flipT, 2.6, 0.6), 0, 1.2) : 1;
    const card = (x, yy, w, h, r = 34) => { ctx.save(); ctx.shadowColor = 'rgba(90,30,15,.35)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 14; ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.roundRect(x, yy, w, h, r); ctx.fill(); ctx.restore(); };
    card(70, 92, 360, 170);
    ctx.save(); ctx.translate(250, 177); ctx.scale(1, 0.15 + 0.85 * k); text(ctx, String(YEARS[y]), 0, 40, { size: 122, weight: 900, fill: '#0b3a75', align: 'center' }); ctx.restore();
    card(70, 300, 360, 640);
    text(ctx, '年降雨示意 毫米', 250, 376, { size: 44, weight: 900, fill: '#0b3a75', align: 'center' });
    for (let i = 0; i < 6; i++) {
      const yy = 412 + i * 82;
      ctx.save(); ctx.beginPath(); ctx.roundRect(104, yy, 90, 62, 12); ctx.clip();
      if (i < 5) { ctx.fillStyle = BLUE[4 - i]; ctx.fillRect(104, yy, 90, 62); }
      else { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(104, yy, 90, 62); ctx.strokeStyle = '#3c4250'; ctx.lineWidth = 15; for (let q = -60; q < 160; q += 34) { ctx.beginPath(); ctx.moveTo(104 + q, yy + 70); ctx.lineTo(104 + q + 70, yy - 6); ctx.stroke(); } }
      ctx.restore();
      ctx.strokeStyle = 'rgba(11,58,117,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(104, yy, 90, 62, 12); ctx.stroke();
      text(ctx, i < 5 ? LABEL[4 - i] : '缺测', 218, yy + 49, { size: 50, weight: 700, fill: '#26344a' });
    }
  },
};
