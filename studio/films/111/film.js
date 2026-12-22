// 夜市打罐摊：皮球砸中第一摞铁皮罐，一摞撞倒下一摞，最顶上的金罐飞出去撞响铜钟，整个摊子的灯亮起来。
// 刚体模拟事先算好存在 assets/sim.json（工具/bake.mjs），这里只按时间取姿态，用显卡逐像素追踪光线画出来。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';
import { FRAG } from './shader.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7;
let G, prog, buf, loc, SIM, SIMT, BELL, SAMPLES = 48;

// 画面时间 → 模拟时间：撞上那一段放慢到一成，之后逐步回到常速
const SPEED = [[0, 0.2], [0.55, 0.18], [0.85, 0.085], [1.15, 0.09], [1.7, 0.135], [2.4, 0.11], [3.4, 0.14], [4.1, 0.42], [4.9, 0.85], [7.2, 0.85]];
function buildTime() {
  const n = Math.ceil((DUR + 0.2) * 600), a = new Float32Array(n + 1);
  const sp = (t) => keys(t, SPEED.map(([x, y]) => [x, y, ease.glide]));
  for (let i = 0; i < n; i++) a[i + 1] = a[i] + sp((i + 0.5) / 600) / 600;
  return (t) => { const x = clamp(t, 0, DUR + 0.19) * 600, i = Math.floor(x); return a[i] + (a[i + 1] - a[i]) * (x - i); };
}
const HIT = 0.7; // 第一下撞击落在画面的这一秒
let T0 = 0;

function pose(st, P, Q) {
  const F = SIM.frames, x = clamp(st / SIM.step, 0, F.length - 1.001), i = Math.floor(x), k = x - i, A = F[i], B = F[i + 1];
  for (let b = 0; b < SIM.bodies; b++) {
    const o = b * 7;
    for (let j = 0; j < 3; j++) P[b * 4 + j] = A[o + j] + (B[o + j] - A[o + j]) * k;
    let dot = 0; for (let j = 3; j < 7; j++) dot += A[o + j] * B[o + j];
    let l = 0; for (let j = 0; j < 4; j++) { const v = A[o + 3 + j] * (1 - k) + B[o + 3 + j] * k * (dot < 0 ? -1 : 1); Q[b * 4 + j] = v; l += v * v; }
    l = Math.sqrt(l); for (let j = 0; j < 4; j++) Q[b * 4 + j] /= l;
  }
}

// 机位：先贴着第一摞等球飞来，跟着连锁向右走，撞钟时靠近铜钟，最后退开看全摊。关键帧之间用平滑样条，镜头不会一顿一顿
function spline(K, t) {
  const n = K.length; let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++;
  const m = (j) => (j <= 0 || j >= n - 1 ? K[0][1].map(() => 0) : K[j][1].map((_, c) => (K[j + 1][1][c] - K[j - 1][1][c]) / (K[j + 1][0] - K[j - 1][0])));
  const [a, A] = K[i], [b, B] = K[i + 1], d = b - a, u = clamp((t - a) / d, 0, 1), m0 = m(i), m1 = m(i + 1), u2 = u * u, u3 = u2 * u;
  return A.map((v, c) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * d * m0[c] + (-2 * u3 + 3 * u2) * B[c] + (u3 - u2) * d * m1[c]);
}
// 每行：秒，机位 x y z，看向 x y，视角
const PATH = [
  [0, -0.86, 0.25, 1.22, -0.6, 0.18, 29], [0.85, -0.75, 0.24, 1.17, -0.53, 0.18, 29], [1.7, -0.36, 0.34, 1.52, -0.08, 0.25, 31],
  [2.6, 0.02, 0.38, 1.66, 0.22, 0.27, 31], [3.3, 0.3, 0.39, 1.64, 0.43, 0.32, 31], [4.0, 0.52, 0.41, 1.68, 0.68, 0.355, 31],
  [5.0, 0.5, 0.43, 1.76, 0.6, 0.33, 31], [6.1, 0.22, 0.43, 1.96, 0.28, 0.265, 32], [7, 0.22, 0.43, 1.99, 0.28, 0.265, 32]];
function camera(t) {
  const [ex, ey, ez, ax, ay, fov] = spline(PATH.map(([s, ...v]) => [s, v]), t);
  return { eye: [ex, ey, ez], at: [ax, ay, 0], fov };
}

// 静音片里让人看出钟响了：从钟身两侧荡开几道弧形声纹
function ring(ctx, t, age) {
  const P = new Float32Array(SIM.bodies * 4), Q = new Float32Array(SIM.bodies * 4); pose(SIMT(t) + T0, P, Q);
  const c = camera(t), L = lens(c.eye, c.at, c.fov), d = [0, 1, 2].map((i) => P[80 + i] - c.eye[i]), dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
  const x = (W + (dot(L.cX) / dot(L.cZ)) * L.foc * H) / 2, y = (H - (dot(L.cY) / dot(L.cZ)) * L.foc * H) / 2;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = age - k * 0.17; if (a <= 0 || a > 0.9) continue;
    const r = 92 + 190 * (1 - Math.exp(-a * 2.6)), alpha = Math.min(1, a / 0.05) * Math.pow(1 - a / 0.9, 1.6);
    ctx.strokeStyle = `rgba(255,214,130,${0.85 * alpha})`; ctx.lineWidth = 9 - 5 * (a / 0.9);
    for (const side of [0, Math.PI]) { ctx.beginPath(); ctx.arc(x, y, r, side - 0.6, side + 0.6); ctx.stroke(); }
  }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一投', from: 0, to: DUR, what: '皮球砸中第一摞罐子，一摞撞倒下一摞，最后一只撞响铜钟，摊上的灯亮起', view: '全场、主角、细节', hero: '铁皮罐阵，占画面高六成以上', cam: '跟随', why: '让每一环撞击依次进画' }],
  events: [{ t: 0.3, what: '球飞来' }, { t: HIT, what: '撞上第一摞' }, { t: 1.2, what: '传到第二摞' }, { t: 2.2, what: '第三摞垮下' }, { t: 4.0, what: '钟响灯亮' }, { t: 6.1, what: '落定' }],
  async load() {
    SIM = await (await fetch('/film/assets/sim.json')).json();
    SIMT = buildTime();
    T0 = SIM.hit - SIMT(HIT);
    G = gl(W, H); prog = G.program(FRAG); buf = G.target();
    const g = G.g; loc = { P: g.getUniformLocation(prog.p, 'uPos[0]'), Q: g.getUniformLocation(prog.p, 'uQ[0]') };
    BELL = 99; if (SIM.bellT != null) for (let x = 0; x < DUR; x += 1 / 240) if (SIMT(x) + T0 >= SIM.bellT) { BELL = x; break; }
  },
  draw(ctx, t) {
    const g = G.g, P = new Float32Array(SIM.bodies * 4), Q = new Float32Array(SIM.bodies * 4), N = SAMPLES;
    for (let k = 0; k < N; k++) {
      const tt = Math.max(0, t + ((k + 0.5) / N - 0.5) * 0.55 / FPS), st = SIMT(tt) + T0;
      pose(st, P, Q);
      const c = camera(tt), L = lens(c.eye, c.at, c.fov);
      G.pass(prog, buf, { ...L, focus: Math.hypot(...c.at.map((v, i) => v - c.eye[i])), aper: keys(tt, [[0, 0.0085], [1.8, 0.009], [2.8, 0.007], [5, 0.008]]), k, N, since: tt - BELL, T: tt, pivot: SIM.pivot }, (gg) => {
        gg.uniform4fv(loc.P, P); gg.uniform4fv(loc.Q, Q);
        if (k === 0) { gg.clearColor(0, 0, 0, 0); gg.clear(gg.COLOR_BUFFER_BIT); }
        gg.enable(gg.BLEND); gg.blendFunc(gg.ONE, gg.ONE); gg.drawArrays(gg.TRIANGLES, 0, 3); gg.disable(gg.BLEND);
      });
    }
    const age = t - BELL, flash = age > 0 ? Math.min(1, age / 0.06) * Math.exp(-age * 5) : 0; // 撞钟那一下整个摊子亮一次
    G.finish(buf, { t, exposure: 1.05 + 0.28 * flash, bloom: 0.22, cut: 1.15, vignette: 0.55, grain: 0.014 });
    ctx.drawImage(G.canvas, 0, 0);
    if (age > 0 && age < 1.3) ring(ctx, t, age);
  },
};
