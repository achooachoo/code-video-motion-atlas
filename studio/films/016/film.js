// 016 字形变体过渡：打气筒三下，细瘦的气球字 PUFF 先变宽，再变粗、前倾；充足了气嘴喷出彩纸。
import { clamp, lerp, ease, seg, keys, hash, spring } from '/kit/lib.js';
import { gl, lens } from '/kit/gl.js';
import { FS } from '/film/shader.js';

const W = 1920, H = 1080, SW = 2880, SH = 1620;
let G, prog;
const DOWN = [0.78, 1.20, 1.62], DUR = 0.26;          // 三次压气
const POPT = 2.42;

// 把手高度：1 在最上，0 压到底
const handle = (t) => keys(t, [[0, 0.30], [0.30, 0.30], [0.74, 1.05, ease.move], [0.78, 1.05], [1.04, 0.02, ease.arrive], [1.06, 0.02], [1.19, 0.92, ease.move], [1.20, 0.92], [1.46, 0.02, ease.arrive], [1.48, 0.02], [1.61, 1.0, ease.move], [1.62, 1.0], [1.90, 0.0, ease.arrive], [2.5, 0.0], [3.1, 0.55, ease.move], [4.2, 0.55]]);
// 气进到字里比把手晚一点点，带一下过冲
const step = (t, i) => { const u = t - DOWN[i] - 0.07; if (u <= 0) return 0; const p = ease.move(clamp(u / 0.24, 0, 1)); return p + (u > 0.16 ? Math.sin((u - 0.16) * 24) * 0.09 * Math.exp(-(u - 0.16) * 9) : 0); };
const shape = (t) => {
  const a = step(t, 0), b = step(t, 1), c = step(t, 2);
  return {
    wd: lerp(0.56, 1.14, a),                       // 字宽
    rad: 0.062 + 0.092 * b + 0.096 * c,            // 笔重
    sl: 0.215 * c,                                 // 斜度
    adv: 0.93 + 0.40 * a + 0.20 * b + 0.22 * c,
  };
};
const jig = (t) => [1.02, 1.44, 1.86, POPT + 0.15].reduce((m, s, i) => m + (t > s ? 0.022 * (i === 3 ? 1.3 : 1) * Math.exp(-(t - s) * (i > 1 ? 3.2 : 7)) : 0), 0);

const camera = (t) => {
  const d = keys(t, [[0, 11.3], [0.75, 11.2, ease.linear], [2.0, 11.75, ease.move], [2.42, 11.75], [4.2, 11.2, ease.move]]);
  const shake = t > POPT ? Math.sin((t - POPT) * 38) * 0.025 * Math.exp(-(t - POPT) * 9) : 0;
  return lens([0.0, 2.55 + shake, d], [0.0, 1.62 + shake, 0], 27);
};
const FOC = 1 / 0.427;
const project = (c, p) => {
  const v = p.map((x, i) => x - c.cP[i]), dot = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
  const z = dot(c.cZ);
  return [W / 2 + (dot(c.cX) / z) * FOC * W / 2, H / 2 - (dot(c.cY) / z) * FOC * W / 2, FOC * W / 2 / z];
};
// 气充足那一下，四个气嘴依次“噗”地喷出彩纸（PUFF）
const TIPX = [-0.40, -0.46, -0.36, -0.36];
const puffAt = (i) => POPT + i * 0.11;
const confetti = (ctx, c, t) => {
  const cols = ['#ffd21f', '#12a9c4', '#ffffff', '#6a3fd0', '#21b45f', '#ff7a18'];
  const sh = shape(t);
  for (let i = 0; i < 4; i++) {
    const s = t - puffAt(i);
    if (s < 0) continue;
    const ox = 0.55 + (i - 1.5) * sh.adv + TIPX[i] * sh.wd + sh.sl * 2.65, oy = sh.rad + 2.65 + sh.rad * 1.35;
    for (let k = 0; k < 55; k++) {
      const n = i * 100 + k, a = (hash(n) - 0.5) * 2.3, v = 2.0 + 4.5 * hash(n, 2), z0 = (hash(n, 4) - 0.35) * 2.2;
      const drag = (1 - Math.exp(-s * 4)) / 4;
      const x = ox + Math.sin(a) * v * drag + Math.sin(s * 5 + n) * 0.07 * Math.min(1, s);
      const y = oy + Math.cos(a) * v * drag * 1.05 - (0.55 + hash(n, 8) * 1.3) * Math.max(0, s - 0.12) - 0.25 * s * s;
      const z = z0 * drag * 2.4;
      if (y < 0.03) continue;
      const [px, py, m] = project(c, [x, y, z]);
      const w = m * (0.075 + 0.07 * hash(n, 5)) * clamp(s / 0.05, 0.3, 1), h = w * 0.55;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a + s * (hash(n, 6) - 0.5) * 9);
      const flip = Math.cos(s * (6 + 8 * hash(n, 7)) + n);
      ctx.scale(1, Math.max(0.12, Math.abs(flip)));
      ctx.fillStyle = cols[n % cols.length]; ctx.fillRect(-w / 2, -h / 2, w, h);
      if (flip < 0) { ctx.fillStyle = 'rgba(80,0,40,.22)'; ctx.fillRect(-w / 2, -h / 2, w, h); }
      ctx.restore();
    }
  }
};

export default {
  w: W, h: H, fps: 24, dur: 4.2,
  shots: [0], events: [{ t: 0.85, type: 'pump' }, { t: 1.27, type: 'pump' }, { t: 1.69, type: 'pump' }, { t: 2.42, type: 'puff' }],
  async load() { G = gl(SW, SH); prog = G.program(FS); },
  shutter: (t) => (t > 0.75 && t < 2.9 ? 6 : 1),
  draw(ctx, t) {
    const c = camera(t), s = shape(t);
    G.g.bindVertexArray(G.empty);
    G.pass(prog, null, { T: t, Wd: s.wd, Rad: s.rad, Sl: s.sl, Adv: s.adv, Pump: handle(t), Puff: clamp((t - POPT) * 4, 0, 1), Jig: jig(t), Eye: c.cP, Fw: c.cZ, Rt: c.cX, Up: c.cY, Foc: FOC, Z0: 0 });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(G.canvas, 0, 0, W, H);
    confetti(ctx, c, t);
  },
};
