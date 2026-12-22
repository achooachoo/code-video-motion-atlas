// 012 描边转实心：四个空玻璃字落到底座上，扳下汽水龙头，橙汽水从底下涌满，瓶盖依次崩开。
import { clamp, lerp, ease, seg, keys, hash } from '/kit/lib.js';
import { gl, lens } from '/kit/gl.js';
import { FS } from '/film/shader.js';

const W = 1920, H = 1080, SW = 2880, SH = 1620;
let G, prog;

const LX = [-2.66, -1.30, 0.08, 1.58];
const NX = [LX[0], LX[1], LX[2] - 0.22, LX[3]];
const LAND = [0.26, 0.36, 0.46, 0.56];              // 四个字落座
const FILL = (i) => 1.15 + (3 - i) * 0.065;          // 从靠近龙头的 A 开始灌
const POP = [2.02, 1.93, 1.84, 1.75];                // 瓶盖崩开

const drop = (i, t) => {
  const u = (t - (LAND[i] - 0.28)) / 0.28;
  if (u < 1) return 3.3 * (1 - Math.max(0, u) ** 2);
  const s = t - LAND[i];
  return Math.abs(Math.sin(s * 19)) * 0.085 * Math.exp(-s * 10) + (t > FILL(i) ? Math.abs(Math.sin((t - FILL(i)) * 22)) * 0.04 * Math.exp(-(t - FILL(i)) * 7) : 0);
};
const level = (i, t) => {
  const p = clamp((t - FILL(i)) / 0.40, 0, 1);
  if (p <= 0) return -1.3;
  return -1.02 + 1.90 * (1 - (1 - p) ** 2.2) + 0.08 * clamp((t - FILL(i) - 0.4) / 0.25, 0, 1);
};
// 瓶盖：崩开后翻着跟头落到台面上
const V = [[-0.12, 3.1, 1.25], [-0.20, 3.4, 1.7], [0.15, 3.2, 1.45], [0.30, 2.9, 1.15]];
const capAt = (i, t) => {
  const y0 = 2.2, s = t - POP[i];
  if (s < 0) { const near = clamp((t - (POP[i] - 0.22)) / 0.22, 0, 1); return [NX[i] + Math.sin(t * 90) * 0.012 * near, y0 + drop(i, t) + near * 0.018, 0, Math.sin(t * 70) * 0.09 * near]; }
  const [vx, vy, vz] = V[i], g = 9.0, hit = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - 0.055))) / g;
  if (s < hit) return [NX[i] + vx * s, y0 + vy * s - 0.5 * g * s * s, vz * s, (i < 2 ? 1 : -1) * s * 13];
  const r = s - hit, slide = (1 - Math.exp(-r * 6)) / 6;
  const hop = Math.abs(Math.sin(r * 11)) * 0.22 * Math.exp(-r * 5.5);
  return [NX[i] + vx * hit + vx * slide * 0.8, 0.055 + hop, vz * hit + vz * slide * 0.5, Math.sin(r * 24) * 0.5 * Math.exp(-r * 4)];
};
const lever = (t) => keys(t, [[0, -0.52], [0.86, -0.52], [0.99, -0.68, ease.move], [1.15, 0.46, ease.arrive], [2.15, 0.44], [2.6, -0.52, ease.move]]);
const straw = (t) => {
  const s = t - 2.55;
  if (s < 0) return 2.5;
  if (s < 0.3) return 1.7 * (1 - (s / 0.3) ** 2) + 0.0;
  return Math.abs(Math.sin((s - 0.3) * 17)) * 0.09 * Math.exp(-(s - 0.3) * 9);
};
const strawA = (t) => { const s = t - 2.85; return s < 0 ? 0.20 : 0.34 + Math.sin(s * 13 - 0.9) * 0.20 * Math.exp(-s * 3.2); };

const camera = (t) => {
  const d = keys(t, [[0, 10.35], [1.1, 10.2, ease.move], [1.3, 10.08, ease.arrive], [4.5, 9.74, ease.linear]]);
  const eye = [-0.08, 1.06 + d * 0.105, d], at = [-0.08, 1.07, 0];
  return lens(eye, at, 30);
};
const FOC = 1 / 0.335;
const project = (c, p) => {
  const v = p.map((x, i) => x - c.cP[i]), dot = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
  const z = dot(c.cZ);
  return [W / 2 + (dot(c.cX) / z) * FOC * W / 2, H / 2 - (dot(c.cY) / z) * FOC * W / 2, FOC * W / 2 / z];
};

// 瓶口喷出来的汽水沫
const spray = (ctx, c, t) => {
  for (let i = 0; i < 4; i++) {
    const s = t - POP[i];
    if (s < 0 || s > 0.9) continue;
    for (let k = 0; k < 46; k++) {
      const a = hash(i * 71 + k) - 0.5, b = hash(i * 37 + k * 3), d = hash(i * 13 + k * 7);
      const u = s - hash(k * 5 + i) * 0.12;
      if (u < 0) continue;
      const v = 1.1 + 2.3 * b, p = [NX[i] + a * 1.5 * u, 2.2 + v * u - 4.4 * u * u, (d - 0.5) * 0.8 * u + 0.1];
      if (p[1] < 0.02) continue;
      const [x, y, m] = project(c, p);
      const r = m * (0.012 + 0.036 * hash(k + 99) ** 2) * (1 - clamp((u - 0.35) / 0.5, 0, 1));
      if (r < 0.6) continue;
      const foam = k % 3 !== 0;
      const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      if (foam) { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.75, '#fff0cc'); gr.addColorStop(1, 'rgba(255,214,140,0.85)'); }
      else { gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.45, '#ffab1e'); gr.addColorStop(1, 'rgba(232,110,0,0.92)'); }
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
};

export default {
  w: W, h: H, fps: 24, dur: 4.5,
  shots: [0], events: [{ t: 1.15, type: 'fill' }, { t: 1.75, type: 'pop' }, { t: 2.85, type: 'straw' }],
  async load() { G = gl(SW, SH); prog = G.program(FS); },
  shutter: (t) => (t < 0.6 || (t > 1.1 && t < 2.45) || (t > 2.5 && t < 2.9) ? 4 : 1),
  draw(ctx, t) {
    const c = camera(t);
    const fizz = clamp((t - 1.3) / 0.4, 0, 1);
    G.g.bindVertexArray(G.empty);
    G.pass(prog, null, {
      T: t, Lever: lever(t), Fizz: fizz, Dew: clamp((t - 2.15) / 1.8, 0, 1), Straw: straw(t), StrawA: strawA(t),
      Lv: [0, 1, 2, 3].map((i) => level(i, t)), Drop: [0, 1, 2, 3].map((i) => drop(i, t)),
      Cap0: capAt(0, t), Cap1: capAt(1, t), Cap2: capAt(2, t), Cap3: capAt(3, t),
      Eye: c.cP, Fw: c.cZ, Rt: c.cX, Up: c.cY, Foc: FOC, Z0: 0,
    });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(G.canvas, 0, 0, W, H);
    spray(ctx, c, t);
  },
};
