// 合成 146 的声音：左声道 = 金鱼轮廓的横坐标，右声道 = 纵坐标。示波器 XY 模式画出来的就是这条鱼。
// node gen.mjs → assets/sound.wav
import fs from 'node:fs';
const SR = 48000, DUR = 6.4;
export const NOTES = [
  { a: 0.36, b: 1.6, f: 100 }, { a: 1.8, b: 3.02, f: 150 }, { a: 3.2, b: 4.3, f: 250 }, { a: 4.46, b: 5.7, f: 150 },
];
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ── 金鱼的笔画（朝右，坐标约 -1..1） ─
const bez = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map((k) => v ** 3 * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u ** 3 * p[3][k]); });
const chain = (...c) => c.flatMap((p, i) => bez(p, 24).slice(i ? 1 : 0));
const circle = (x, y, r, n = 20) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2)]);
const BODY = chain(
  [[0.72, 0.02], [0.60, 0.34], [0.18, 0.46], [-0.26, 0.17]],
  [[-0.26, 0.17], [-0.50, 0.52], [-0.82, 0.62], [-0.95, 0.46]],
  [[-0.95, 0.46], [-0.72, 0.24], [-0.68, 0.10], [-0.62, 0.0]],
  [[-0.62, 0.0], [-0.68, -0.12], [-0.74, -0.30], [-0.96, -0.46]],
  [[-0.96, -0.46], [-0.78, -0.62], [-0.46, -0.46], [-0.26, -0.17]],
  [[-0.26, -0.17], [0.16, -0.44], [0.58, -0.32], [0.72, 0.02]],
);
const FIN = bez([[0.20, 0.36], [0.06, 0.62], [-0.20, 0.62], [-0.16, 0.25]], 20);
const GILL = bez([[0.32, 0.27], [0.17, 0.13], [0.17, -0.10], [0.31, -0.23]], 16);
const EYE = circle(0.47, 0.09, 0.075);
const STROKES = [BODY, FIN, GILL, EYE];

// 每一笔按长度分时间；笔画之间飞过去只给很短一段，所以屏上几乎看不见
function path(strokes) {
  const seg = []; let total = 0;
  const push = (a, b, w) => { if (w > 0) { seg.push([a, b, total, w]); total += w; } };
  strokes.forEach((s, i) => {
    for (let k = 1; k < s.length; k++) push(s[k - 1], s[k], Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]));
    push(s.at(-1), strokes[(i + 1) % strokes.length][0], 0.035);
  });
  return (u) => {
    const x = u * total; let lo = 0, hi = seg.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (seg[m][2] <= x) lo = m; else hi = m - 1; }
    const [a, b, at, w] = seg[lo], k = clamp((x - at) / w);
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  };
}
const FISH = path(STROKES);

// 鱼在屏里的位置、朝向、尾巴摆动，全部随时间走
function pose(t) {
  const turn = ease((t - 1.8) / 0.45);                                   // 第二个音：掉头
  const back = ease((t - 4.46) / 0.45);                                  // 第四个音：再转回来
  const face = Math.cos(Math.PI * (turn - back));
  const jump = t > 3.2 ? Math.sin(Math.PI * clamp((t - 3.2) / 1.1)) : 0;  // 第三个音：往上一蹿
  const x = -0.14 + 0.2 * ease((t - 0.36) / 1.3) - 0.22 * ease((t - 1.8) / 1.2) + 0.16 * ease((t - 4.46) / 1.2);
  const y = 0.02 * Math.sin(t * 3) + 0.3 * jump - 0.04;
  const tilt = t > 3.2 && t < 4.3 ? 0.45 * Math.cos(Math.PI * clamp((t - 3.2) / 1.1)) : 0;
  const rate = t < 1.8 ? 7 : t < 3.2 ? 11 : t < 4.46 ? 17 : 10;
  return { face, x, y, tilt, wig: t * rate };
}
export function point(u, t, bubbles) {
  const P = pose(t);
  // 吐泡泡时，一部分时间分给泡泡
  let q;
  if (bubbles.length && u > 1 - 0.07 * bubbles.length) {
    const i = Math.min(bubbles.length - 1, Math.floor((u - (1 - 0.07 * bubbles.length)) / 0.07)), b = bubbles[i];
    const k = ((u - (1 - 0.07 * bubbles.length)) / 0.07) % 1;
    return [b[0] + b[2] * Math.cos(k * Math.PI * 2), b[1] + b[2] * Math.sin(k * Math.PI * 2)];
  }
  q = FISH(bubbles.length ? u / (1 - 0.07 * bubbles.length) : u);
  let [x, y] = q;
  const tail = clamp((0.05 - x) / 1.0);
  y += 0.13 * tail * tail * Math.sin(P.wig - x * 3.2);
  x *= 0.82; y *= 0.82;
  const c = Math.cos(P.tilt), s = Math.sin(P.tilt);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x * (Math.abs(P.face) < 0.06 ? 0.06 * Math.sign(P.face || 1) : P.face) + P.x, y + P.y];
}
export function bubblesAt(t) {
  const out = [];
  for (const [born, k] of [[1.86, 0], [2.3, 1], [3.3, 2], [4.55, 3], [4.95, 4]]) {
    const a = t - born; if (a < 0 || a > 1.0) continue;
    const P = pose(born);
    out.push([P.x + 0.66 * Math.sign(P.face || 1) + 0.05 * Math.sin(a * 9 + k), P.y + 0.12 + a * 0.5, 0.035 + a * 0.035]);
  }
  return out.slice(-2);
}

const N = Math.round(SR * DUR), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
let phase = 0;
for (let n = 0; n < N; n++) {
  const t = n / SR, note = NOTES.find((m) => t >= m.a && t < m.b);
  let L = 0, R = 0;
  if (note) {
    const env = Math.min(1, (t - note.a) / 0.02, (note.b - t) / 0.06);
    phase = (phase + note.f / SR) % 1;
    const [x, y] = point(phase, t, bubblesAt(t));
    L = x * env * 0.52; R = y * env * 0.52;
  } else phase = 0;
  buf.writeInt16LE(Math.round(clamp(L, -1, 1) * 32767), 44 + n * 4);
  buf.writeInt16LE(Math.round(clamp(R, -1, 1) * 32767), 46 + n * 4);
}
fs.mkdirSync(new URL('./assets/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('./assets/sound.wav', import.meta.url), buf);
console.log('assets/sound.wav', DUR, '秒');
