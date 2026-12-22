// 017 逐词高亮：念到哪个词，红雨靴就跳到哪块石头上，石头上的字变黄。起音时间照着录音量的。
import { clamp, lerp, ease, seg, keys, hash } from '/kit/lib.js';
import { gl, lens } from '/kit/gl.js';
import { FS } from '/film/shader.js';

const W = 1920, H = 1080, SW = 2880, SH = 1620;
let G, prog, atlas;

const WORDS = ['雨停了，', '我们', '现在', '出发'];
const ON = [0.64, 1.76, 2.44, 3.12];          // 起音
const OFF = [1.34, 2.20, 2.90, 3.68];         // 收音（停顿里回到白色）
const SPOT = [[-4.02, 0.22, -0.34], [-1.00, 0.22, -0.66], [1.56, 0.22, -0.36], [4.22, 0.22, -0.60]];
const START = [-6.45, 0.0, 0.65], END = [3.25, 0.0, 3.1];
const PTS = [START, ...SPOT, END];
const LAND = [...ON, 4.22], TAKE = [ON[0] - 0.30, ON[1] - 0.34, ON[2] - 0.34, ON[3] - 0.34, 3.78];
const ARC = [1.25, 1.35, 1.15, 1.15, 1.7];

// 一只靴子：dz 是两只脚前后错开，lag 是后脚慢半拍
const boot = (t, dx, dz, lag) => {
  let p = PTS[0], y = 0, pitch = 0, sq = 1;
  for (let i = 0; i < 5; i++) {
    const t0 = TAKE[i] + lag, t1 = LAND[i] + lag;
    if (t < t0) { const c = seg(t, t0 - 0.14, t0); if (c > 0) sq = 1 - 0.13 * Math.sin(c * Math.PI / 2); break; }
    const u = clamp((t - t0) / (t1 - t0), 0, 1);
    const a = PTS[i], b = PTS[i + 1];
    if (u < 1) {
      p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
      y = Math.sin(u * Math.PI) * ARC[i];
      pitch = -Math.sin(u * Math.PI * 2) * 0.30;
      sq = 1 + 0.08 * Math.sin(u * Math.PI);
      break;
    }
    p = b;
    const s = t - t1;
    sq = 1 - 0.20 * Math.exp(-s * 14) * Math.cos(s * 22);
  }
  return [[p[0] + dx, p[1] + y, p[2] + dz, pitch], sq];
};
// 两只靴子：a 在后，b 在前
const boots = (t) => [boot(t, -0.16, -0.26, 0), boot(t, 0.22, 0.30, 0.045)];

const ripples = () => [
  [SPOT[0][0], SPOT[0][2], ON[0], 0.030], [SPOT[1][0], SPOT[1][2], ON[1], 0.030], [SPOT[2][0], SPOT[2][2], ON[2], 0.030],
  [SPOT[3][0], SPOT[3][2], ON[3], 0.030], [END[0], END[2], LAND[4], 0.085],
];

const makeAtlas = () => {
  const c = document.createElement('canvas'); c.width = 768; c.height = 1024;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 768, 1024);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 205px "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif';
  WORDS.forEach((w, i) => {
    // 图集第 i 行对应石面第 i 个字，上下方向按石面的 z 轴摆
    g.save(); g.translate(384, i * 256 + 128);
    const word = w.replace('，', '');
    const m = g.measureText(word).width;
    g.fillText(word, w.endsWith('，') ? -34 : 0, 8, 690);
    if (w.endsWith('，')) g.fillText('，', m / 2 + 60 - 34, 8);
    g.restore();
  });
  return c;
};

const camera = (t) => {
  const x = keys(t, [[0, -0.75], [0.64, -0.7], [3.3, 0.42, ease.glide], [4.2, 0.55, ease.move], [5, 0.55]]);
  const d = keys(t, [[0, 15.9], [3.6, 15.4, ease.move], [4.22, 15.4], [4.5, 15.9, ease.arrive], [5, 16.0]]);
  const at = [x * 0.55, 0.25, 0.25], pitch = 0.70;
  const shake = t > 4.22 ? Math.sin((t - 4.22) * 40) * 0.035 * Math.exp(-(t - 4.22) * 8) : 0;
  return lens([at[0], at[1] + Math.sin(pitch) * d + shake, at[2] + Math.cos(pitch) * d], [at[0], at[1] + shake, at[2]], 26);
};
const FOC = 1 / 0.405;
const project = (c, p) => {
  const v = p.map((x, i) => x - c.cP[i]), dot = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
  const z = dot(c.cZ);
  return [W / 2 + (dot(c.cX) / z) * FOC * W / 2, H / 2 - (dot(c.cY) / z) * FOC * W / 2, FOC * W / 2 / z];
};

// 落脚溅起的水珠
const splash = (ctx, c, t) => {
  const list = [...SPOT.map((p, i) => ({ t0: ON[i], p, n: 34, v: 2.2, r: 0.9 })), { t0: LAND[4], p: END, n: 190, v: 4.6, r: 0.45 }];
  list.forEach((S, i) => {
    const s = t - S.t0; if (s < 0 || s > 0.85) return;
    for (let k = 0; k < S.n; k++) {
      const m0 = i * 300 + k, a = hash(m0) * 6.283, out = S.r * (0.5 + 0.6 * hash(m0, 2)), sp = (0.35 + 0.65 * hash(m0, 3)) * S.v;
      const x = S.p[0] + Math.cos(a) * (out * 0.45 + sp * 0.45 * s), z = S.p[2] + Math.sin(a) * (out * 0.35 + sp * 0.32 * s);
      const y = S.p[1] + sp * (0.45 + hash(m0, 4) * 0.6) * s - 6.5 * s * s;
      if (y < 0) continue;
      const [px, py, m] = project(c, [x, y, z]);
      const [qx, qy] = project(c, [x - Math.cos(a) * sp * 0.45 * 0.022, y - (sp * (0.45 + hash(m0, 4) * 0.6) - 13 * s) * 0.022, z - Math.sin(a) * sp * 0.32 * 0.022]);
      const r = m * (0.012 + 0.030 * hash(m0, 5) ** 2);
      ctx.strokeStyle = 'rgba(214,236,255,0.85)'; ctx.lineWidth = r * 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(px - r * 0.2, py - r * 0.2, r * 0.45, 0, 7); ctx.fill();
    }
  });
};

export default {
  w: W, h: H, fps: 24, dur: 5.0, kind: 'sound',
  shots: [0], events: [...ON.map((t, i) => ({ t, type: 'word', text: WORDS[i] })), { t: 4.22, type: 'splash' }],
  audio: { voice: 'sound.wav', voiceGain: 0 },   // assets/mix.py 合好的：原声加落脚水声
  async load() {
    await document.fonts.load('900 100px "Noto Sans SC"');
    await document.fonts.ready;
    G = gl(SW, SH); prog = G.program(FS); atlas = G.image(makeAtlas());
  },
  shutter: (t) => (LAND.some((l, i) => t > TAKE[i] - 0.05 && t < l + 0.08) ? 10 : LAND.some((l) => t > l && t < l + 0.3) ? 4 : 1),
  draw(ctx, t) {
    const c = camera(t), [[ba, sa], [bb, sb]] = boots(t), rp = ripples();
    const hi = ON.map((s, i) => clamp((t - s) / 0.055, 0, 1) * (1 - clamp((t - OFF[i]) / 0.12, 0, 1)));
    G.g.bindVertexArray(G.empty);
    G.pass(prog, null, { T: t, Atlas: atlas, Hi: hi, BA: ba, BB: bb, Sq: [sa, sb], Sp0: rp[0], Sp1: rp[1], Sp2: rp[2], Sp3: rp[3], Sp4: rp[4], Eye: c.cP, Fw: c.cZ, Rt: c.cX, Up: c.cY, Foc: FOC, Z0: 0 });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(G.canvas, 0, 0, W, H);
    splash(ctx, c, t);
  },
};
