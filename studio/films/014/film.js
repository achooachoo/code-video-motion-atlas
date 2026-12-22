// 014 滚轮换字：黄铜密码锁上发条，四个字轮从 LOCK 滚到 OPEN，依次刹住，锁梁弹开，铁链滑落。
import { clamp, ease, seg, keys } from '/kit/lib.js';
import { gl, lens } from '/kit/gl.js';
import { FS } from '/film/shader.js';

const W = 1920, H = 1080, SW = 2880, SH = 1620;
let G, prog, atlas;

const GO = 0.72;
const STOP = [1.86, 1.96, 2.06, 2.17];
const CELLS = [13, 19, 27, 37];                 // 各滚几格
const FROM = 'LOCK', TO = 'OPEN', FILL = ['SEAKWHRT', 'ARNTISUB', 'MDUTRSAH', 'BEAORTLS'];

const strips = () => CELLS.map((n, i) => {
  const a = FILL[i].split('');
  for (let k = 0; k < 8; k++) while (a[k] === FROM[i] || a[k] === TO[i]) a[k] = 'VXZGJQYF'[(k + i) % 8];
  a[0] = FROM[i]; a[n % 8] = TO[i];
  return a;
});

const makeAtlas = () => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 2048;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 2048);
  g.textAlign = 'center'; g.fillStyle = '#fff';
  strips().forEach((col, i) => col.forEach((ch, r) => {
    g.save(); g.translate(i * 256 + 128, r * 256 + 128);
    g.font = '900 178px "Arial Black", "Segoe UI Black", sans-serif';
    const m = g.measureText(ch), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    // 同样高度的字放进同样宽的格子
    g.scale(Math.min(1, 150 / m.width), 170 / h);
    g.fillText(ch, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    g.restore();
  }));
  return c;
};

const phi = (i, t) => {
  const D = STOP[i] - GO, p = clamp((t - GO) / D, 0, 1);
  const run = 1 - Math.pow(1 - p, 2.3);
  const s = t - STOP[i];
  const click = s > 0 ? Math.sin(s * 34) * 0.085 * Math.exp(-s * 12) : 0;
  return CELLS[i] * run + click;
};
const key = (t) => keys(t, [[0, 0.25], [0.28, 0.25], [0.66, -2.35, ease.move], [0.72, -2.35], [2.17, 10.3, ease.glide]]);
const lift = (t) => { const s = t - 2.40; return s < 0 ? 0 : 0.50 * (1 - Math.exp(-s * 12) * Math.cos(s * 18)); };
const swing = (t) => { const s = t - 2.62; if (s < 0) return 0; const p = clamp(s / 0.42, 0, 1); return 0.95 * ease.move(p) + (s > 0.42 ? Math.sin((s - 0.42) * 14) * 0.07 * Math.exp(-(s - 0.42) * 5) : 0); };
const shake = (t) => {
  const click = STOP.reduce((m, s, i) => m + (t > s ? Math.sin((t - s) * 46) * 0.006 * Math.exp(-(t - s) * 16) * (i === 3 ? 2.4 : 1) : 0), 0);
  const s = t - 2.40;
  return click + (s > 0 ? Math.sin(s * 11) * 0.040 * Math.exp(-s * 2.2) : 0);
};

const camera = (t) => {
  const d = keys(t, [[0, 15.0], [0.65, 14.9], [2.17, 14.1, ease.move], [2.3, 14.1], [3.05, 15.35, ease.move], [4.0, 15.05, ease.linear]]);
  const up = keys(t, [[2.3, 0], [3.0, 0.24, ease.move]]);
  return lens([0.9 * (d / 15), 0.62 + d * 0.085 + up, d], [-0.12, 0.42 + up, 0], 30);
};
const FOC = 1 / 0.315;

export default {
  w: W, h: H, fps: 24, dur: 4.0,
  shots: [0], events: [{ t: 0.72, type: 'spin' }, { t: 1.86, type: 'stop' }, { t: 2.17, type: 'stop' }, { t: 2.4, type: 'open' }],
  async load() {
    await document.fonts.ready;
    G = gl(SW, SH); prog = G.program(FS); atlas = G.image(makeAtlas());
  },
  shutter: (t) => (t > 0.3 && t < 3.3 ? 12 : 1),
  draw(ctx, t) {
    const c = camera(t);
    G.g.bindVertexArray(G.empty);
    G.pass(prog, null, {
      T: t, Atlas: atlas, Key: key(t), Lift: lift(t), Swing: swing(t), Shake: shake(t), Fall: Math.max(0, t - 2.66), Leaf: 1,
      Phi: [0, 1, 2, 3].map((i) => phi(i, t)),
      Eye: c.cP, Fw: c.cZ, Rt: c.cX, Up: c.cY, Foc: FOC, Z0: 0,
    });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(G.canvas, 0, 0, W, H);
  },
};
