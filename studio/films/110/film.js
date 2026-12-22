// 110 彩纸与片状碎屑：生日蛋糕两边的拉炮同时炸开，长条、方片、三角、圆片和卷丝带翻着面落下来；
// 一颗金箔大星星转了三圈，正正插在蛋糕顶上。
import { stage } from '/kit/stage.js';
import { seg, ease, keys, clamp, lerp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.8;
const BANG = 0.65, LAND = 4.35;                          // 拉炮炸开、星星落定
const COLORS = [['#ff3d6e', '#a92247'], ['#ffc425', '#b07e0c'], ['#22c3a0', '#10735f'], ['#3b7dff', '#1f468f'], ['#9b5cf0', '#56308c']];
const SRC = [[-4.35, 0.86, 0.9], [4.35, 0.86, 0.9]];     // 两个拉炮口
let S, PIECES, RIB;

// —— 旋转：用四元数，搭景工具要的是“转向 + 两个歪角” ——
const axis = (a, th) => { const l = Math.hypot(...a) || 1, s = Math.sin(th / 2) / l; return [a[0] * s, a[1] * s, a[2] * s, Math.cos(th / 2)]; };
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const nlerp = (a, b, k) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, q = a.map((v, i) => v + (s * b[i] - v) * k), l = Math.hypot(...q); return q.map((v) => v / l); };
const q2m = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const euler = (m) => ({ turn: Math.atan2(m[2], m[8]), tilt: [Math.asin(clamp(-m[5], -1, 1)), Math.atan2(m[3], m[4])] });

// —— 纸片的飞行：出膛速度很快被空气吃掉，之后打着摆慢慢飘 ——
function flight(p, u) {
  const e = (1 - Math.exp(-p.k * u)) / p.k, sway = (1 - Math.exp(-u * 1.6));
  return [
    p.o[0] + p.v[0] * e + Math.sin(u * p.f + p.ph) * p.amp * sway,
    p.o[1] + (p.v[1] + p.vt) * e - p.vt * u,
    Math.max(-3.0, p.o[2] + p.v[2] * e + Math.cos(u * p.f * 0.8 + p.ph * 1.7) * p.amp * 0.7 * sway),
  ];
}
const floor = (x, z) => { const r = Math.hypot(x, z); return r < 1.13 ? 2.32 : r < 1.72 ? 1.47 : 0.015; };
function launch(i, side, delay) {
  const h = (k) => hash(i * 17.3 + k, 5), dir = side ? -1 : 1;
  const up = 0.55 + h(1) * 0.75, sp = 4.5 + h(2) ** 0.7 * 9.5;           // 仰角和初速
  const p = {
    o: SRC[side], t0: BANG + delay, k: 1.9 + h(3) * 0.8, vt: 0.62 + h(4) * 0.62,
    v: [dir * Math.cos(up) * sp * (0.7 + h(5) * 0.5), Math.sin(up) * sp * (0.85 + h(6) * 0.45), (h(7) - 0.52) * 5.6],
    f: 2.2 + h(8) * 2.8, ph: h(9) * 6.28, amp: 0.1 + h(10) * 0.28,
    ax: [h(11) - 0.5, h(12) - 0.5, h(13) - 0.5], w: (h(14) > 0.5 ? 1 : -1) * (4.6 + h(15) * 4.4), base: axis([h(16) - 0.5, h(17) - 0.5, h(18) - 0.5], h(19) * 6.28),
    color: Math.floor(h(20) * 5), kind: Math.floor(h(21) * 4), size: 0.85 + h(22) * 0.5, gloss: h(23) > 0.72 ? 0.9 : 0.15,
    land: Infinity,
  };
  for (let u = 0.25; u < 9; u += 1 / 60) { const q = flight(p, u); if (q[1] <= floor(q[0], q[2]) && flight(p, u + 0.02)[1] < q[1]) { p.land = u; break; } }
  if (p.land < Infinity) { const q = flight(p, p.land); p.rest = [q[0], floor(q[0], q[2]) + 0.006 + h(24) * 0.012, q[2]]; p.flat = qm(axis([0, 1, 0], h(25) * 6.28), axis([1, 0, 0], -Math.PI / 2)); }
  return p;
}
const spinQ = (p, u) => qm(axis(p.ax, p.w * u + 9 * (1 - Math.exp(-u * 2.6)) * Math.sign(p.w)), p.base);
function pieceAt(p, t) {
  const u = t - p.t0; if (u < 0) return null;
  if (u >= p.land) return { c: p.rest, q: nlerp(spinQ(p, p.land), p.flat, seg(u, p.land, p.land + 0.14, ease.arrive)) };
  return { c: flight(p, u), q: spinQ(p, u) };
}
// 一张纸：正面亮色、背面暗一半，两层薄片贴在一起
function paper(a, c, q, kind, w, h, color, gloss) {
  const m = q2m(q), [front, back] = COLORS[color];
  if (kind === 3) {                                                                     // 圆片
    const e = euler(q2m(qm(q, axis([1, 0, 0], Math.PI / 2)))), n = [m[2], m[5], m[8]];
    for (const [s, col] of [[1, front], [-1, back]]) a.tube(c[0] + n[0] * 0.004 * s, c[1] + n[1] * 0.004 * s - 0.0035, c[2] + n[2] * 0.004 * s, w, 0.007, w, col, { turn: e.turn, tilt: e.tilt, gloss, vary: 0 });
    return;
  }
  const e = euler(m), n = [m[2], m[5], m[8]], top = kind === 2 ? [0, 1] : 1;
  for (const [s, col] of [[1, front], [-1, back]]) a.box(c[0] + n[0] * 0.004 * s, c[1] + n[1] * 0.004 * s - h / 2, c[2] + n[2] * 0.004 * s, w, h, 0.007, col, { turn: e.turn, tilt: e.tilt, round: 0, top, gloss, vary: 0 });
}

// —— 主角：金箔星星 ——
const starPos = (t) => keys(t, [
  [BANG, SRC[0]], [1.45, [-2.3, 4.35, 1.7], ease.arrive], [2.35, [-0.35, 4.9, 1.9], ease.glide], [3.3, [0.75, 4.3, 1.4], ease.glide],
  [LAND, [0, 3.12, 0.15], (p) => p * p * (3 - 2 * p)], [DUR, [0, 3.12, 0.15]],
]);
function star(a, t) {
  if (t < BANG) return;
  const c = starPos(t), left = 1 - seg(t, BANG, LAND + 0.05, ease.arrive);
  const bounce = t > LAND ? Math.exp(-(t - LAND) * 7) * Math.sin((t - LAND) * 26) : 0;
  const q = qm(qm(axis([0, 1, 0], left * Math.PI * 6), axis([1, 0, 0], Math.sin(t * 3.1) * 0.5 * left)), axis([0, 0, 1], Math.sin(t * 2.3) * 0.55 * left + bounce * 0.3));
  const m = q2m(q), R = 0.68 * seg(t, BANG, BANG + 0.3, ease.arrive);
  if (R < 0.02) return;
  const part = (lx, ly, w, h, d, lz, col, rot, top) => {
    const o = mv(m, [lx, ly, lz]), e = euler(q2m(qm(q, axis([0, 0, 1], rot))));
    a.box(c[0] + o[0], c[1] + o[1] - h / 2, c[2] + o[2], w, h, d, col, { turn: e.turn, tilt: e.tilt, round: 0, top, gloss: 1, vary: 0 });
  };
  for (const [s, col, mid] of [[1, '#f2ac0c', '#ffc62e'], [-1, '#8f5f06', '#a87208']]) {
    for (let i = 0; i < 5; i++) { const an = (i * Math.PI * 2) / 5, r = R * 0.62; part(-Math.sin(an) * r, Math.cos(an) * r, R * 0.63, R * 0.82, 0.03, s * 0.017, i % 2 ? col : mid, an, [0, 1]); }
    const e = euler(q2m(qm(q, axis([1, 0, 0], Math.PI / 2)))), o = mv(m, [0, 0, s * 0.019]);
    a.tube(c[0] + o[0], c[1] + o[1] - 0.017, c[2] + o[2], R * 0.66, 0.034, R * 0.66, mid, { turn: e.turn, tilt: e.tilt, gloss: 1, vary: 0 });
  }
}

// —— 不动的布景 ——
function scenery(a) {
  a.box(0, -1.2, 0.4, 16, 1.2, 7.4, '#f7e6d6', { round: 0.05 });                                 // 桌子
  for (let x = -7.5; x <= 7.5; x += 1.25) a.box(x, -0.001, 0.4, 0.42, 0.003, 7.35, '#f2b7b9', { round: 0, vary: 0 });
  a.box(0, -3, -3.75, 24, 13, 0.4, '#f4a9bb', { round: 0, vary: 0 });                           // 樱花粉墙
  a.box(0, 1.3, -3.52, 24, 0.14, 0.06, '#fbdbe2', { round: 0.03 });
  // 窗棂（在画面外，只为在墙上投出窗影）
  for (let i = -1; i <= 1; i++) a.box(-9.7 + i * 1.3, 6.0, 3.0 + i * 1.55, 0.2, 6.2, 0.2, '#ffffff', { round: 0 });
  for (let j = 0; j < 3; j++) a.box(-9.7, 7.2 + j * 1.9, 3.0, 4.2, 0.18, 0.18, '#ffffff', { round: 0, turn: -0.876 });
  for (const s of [-1, 1]) { a.tube(s * 4.9, 0, 0.9, 0.62, 0.5, 0.62, '#ffffff', { gloss: 0.7, vary: 0 }); a.tube(s * 4.9, 0.2, 0.9, 0.64, 0.09, 0.64, COLORS[s > 0 ? 3 : 0][0], { gloss: 0.7, vary: 0 }); }   // 插拉炮的小瓷杯
  // 气球
  for (const [x, y, z, col] of [[-5.3, 3.9, -2.6, '#7fd6c2'], [-4.4, 4.9, -2.9, '#ffd45c'], [5.0, 4.3, -2.7, '#8fb4ff'], [5.75, 3.3, -2.5, '#c59bf5'], [4.25, 5.3, -3.0, '#ff7d9c']]) {
    a.ball(x, y - 0.55, z, 1.12, 1.34, 1.12, col, { gloss: 0.85 }); a.ball(x, y - 0.66, z, 0.16, 0.14, 0.16, col);
    for (let k = 0; k < 24; k++) a.box(x + Math.sin(k * 0.45) * 0.05, y - 0.66 - (k + 1) * 0.11, z, 0.016, 0.12, 0.016, '#b97a86', { round: 0 });
  }
  // 蛋糕架
  a.tube(0, 0, 0, 1.5, 0.08, 1.5, '#ffffff', { gloss: 0.8 }); a.tube(0, 0.08, 0, 0.5, 0.3, 0.5, '#ffffff', { gloss: 0.8 }); a.tube(0, 0.38, 0, 3.75, 0.09, 3.75, '#ffffff', { gloss: 0.8 });
  // 两层蛋糕
  a.tube(0, 0.47, 0, 3.3, 0.96, 3.3, '#ffe8c2'); a.tube(0, 0.86, 0, 3.32, 0.14, 3.32, '#ff7f9f'); a.tube(0, 1.34, 0, 3.4, 0.12, 3.4, '#fffaf0', { gloss: 0.35 });
  a.tube(0, 1.46, 0, 2.18, 0.76, 2.18, '#ffe8c2'); a.tube(0, 1.76, 0, 2.2, 0.12, 2.2, '#ff7f9f'); a.tube(0, 2.19, 0, 2.28, 0.12, 2.28, '#ff5c86', { gloss: 0.6 });
  // 奶油淋边
  const drips = (r, y, n, col, len) => { for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, l = len * (0.25 + hash(i, 33 + n) ** 2); a.tube(Math.cos(an) * r, y - l, Math.sin(an) * r, 0.13, l, 0.13, col, { gloss: 0.5, vary: 0 }); a.ball(Math.cos(an) * r, y - l - 0.07, Math.sin(an) * r, 0.15, 0.15, 0.15, col, { gloss: 0.5, vary: 0 }); a.ball(Math.cos(an) * r, y - 0.08, Math.sin(an) * r, 0.2, 0.16, 0.2, col, { gloss: 0.5, vary: 0 }); } };
  drips(1.66, 1.4, 40, '#fffaf0', 0.34); drips(1.1, 2.25, 28, '#ff5c86', 0.3);
  // 裱花和草莓
  for (let i = 0; i < 22; i++) { const an = (i / 22) * 6.2832; a.ball(Math.cos(an) * 1.02, 2.27, Math.sin(an) * 1.02, 0.25, 0.17, 0.25, '#fffdf6'); a.ball(Math.cos(an) * 1.02, 2.38, Math.sin(an) * 1.02, 0.12, 0.13, 0.12, '#fffdf6'); }
  for (let i = 0; i < 12; i++) {
    const an = (i / 12) * 6.2832 + 0.13, x = Math.cos(an) * 1.42, z = Math.sin(an) * 1.42;
    a.ball(x, 1.45, z, 0.34, 0.4, 0.34, '#e81f3c', { gloss: 0.75 });
    for (let k = 0; k < 5; k++) a.ball(x + Math.cos(k * 1.26) * 0.08, 1.8, z + Math.sin(k * 1.26) * 0.08, 0.13, 0.05, 0.13, '#3f9d4a');
  }
  for (let i = 0; i < 70; i++) { const h = (k) => hash(i * 5.1 + k, 39), an = h(1) * 6.2832; a.box(Math.cos(an) * 1.665, 0.55 + h(2) * 0.25, Math.sin(an) * 1.665, 0.035, 0.13, 0.035, COLORS[i % 5][0], { turn: -an, tilt: [0, (h(3) - 0.5) * 1.6], round: 0.015, vary: 0 }); }
}

// 蜡烛火苗被气浪吹歪
function candles(a, t) {
  const blast = t > BANG ? Math.exp(-(t - BANG) * 2.2) : 0;
  [2.45, 3.55, 4.75, 5.9, 0.7, 1.9].slice(0, 5).forEach((an, i) => {
    const x = Math.cos(an) * 0.72, z = Math.sin(an) * 0.72;
    for (let k = 0; k < 7; k++) a.tube(x, 2.31 + k * 0.09, z, 0.12, 0.09, 0.12, k % 2 ? '#ffffff' : COLORS[[3, 2, 4, 1, 0][i]][0], { vary: 0 });
    a.box(x, 2.94, z, 0.018, 0.08, 0.018, '#3a2b22', { round: 0 });
    const lean = (x < 0 ? 1 : -1) * blast * (0.9 + Math.sin(t * 31 + i * 2) * 0.35), flick = 1 + Math.sin(t * 17 + i * 2.1) * 0.12 + Math.sin(t * 29 + i) * 0.07;
    a.ball(x + lean * 0.11, 2.99, z, 0.13, 0.24 * flick * (1 - blast * 0.35), 0.13, '#ffb21f', { glow: 1.5, tilt: [0, -lean * 0.8], vary: 0 });
    a.ball(x + lean * 0.07, 3.02, z + 0.035, 0.07, 0.12 * flick, 0.07, '#fff0a0', { glow: 2.2, tilt: [0, -lean * 0.8], vary: 0 });
  });
}
// 拉炮：一节节变粗的纸筒，炸开时往后一顿
function popper(a, side, t) {
  const dir = side ? -1 : 1, kick = t > BANG ? Math.exp(-(t - BANG) * 9) * Math.sin((t - BANG) * 20) * 0.28 : -0.1 * seg(t, 0.2, BANG);
  const ang = 0.72, ax = [dir * Math.cos(ang), Math.sin(ang), 0];
  for (let k = 0; k < 8; k++) {
    const d = -0.16 - k * 0.14 - Math.max(0, kick), r = 0.56 - k * 0.055;
    a.tube(SRC[side][0] + ax[0] * d, SRC[side][1] + ax[1] * d - 0.075, SRC[side][2], r, 0.15, r, k % 2 ? '#fff3d9' : COLORS[side ? 3 : 0][0], { tilt: [0, -dir * (Math.PI / 2 - ang)], gloss: 0.5, vary: 0 });
  }
}

const cam = (t) => ({
  eye: keys(t, [[0, [0, 3.5, 11.5]], [BANG, [0, 3.5, 11.35]], [1.5, [-0.25, 3.7, 12.3], ease.arrive], [DUR, [0.3, 3.5, 10.0], ease.glide]]),
  at: keys(t, [[0, [0, 2.3, 0]], [BANG, [0, 2.3, 0]], [1.6, [0, 2.7, 0], ease.glide], [3.4, [0, 2.55, 0], ease.glide], [DUR, [0, 2.05, 0], ease.glide]]),
  fov: 31, blur: 0.085,
});
const LIGHT = { dir: [-0.66, 0.52, 0.55], sun: [2.05, 1.82, 1.6], sky: [0.56, 0.56, 0.7], ground: [0.44, 0.33, 0.3], top: [0.8, 0.5, 0.58], bottom: [0.95, 0.75, 0.72], night: 0 };

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '开炮', from: 0, to: DUR, what: '拉炮炸出彩纸，金星翻着面落到蛋糕顶上', view: '全场', hero: '金箔星星和蛋糕', cam: '慢推', why: '最后推近看星星落定' }],
  events: [{ t: BANG, what: '拉炮炸开' }, { t: LAND, what: '星星落到蛋糕顶' }],
  async load() {
    PIECES = [];
    for (let i = 0; i < 430; i++) PIECES.push(launch(i, i % 2, hash(i, 3) ** 2 * 0.16));
    RIB = []; for (let i = 0; i < 14; i++) RIB.push({ ...launch(900 + i, i % 2, hash(i, 8) * 0.1), land: Infinity });
    S = stage(W, H, { radius: 11, center: [0, 2, -0.5], samples: 48, wear: 0, fog: 0, fps: 24 });
    S.fixed(scenery);
  },
  draw(ctx, t) {
    S.shoot(ctx, t, {
      cam, light: () => LIGHT,
      moving: (tm, a) => {
        candles(a, tm); popper(a, 0, tm); popper(a, 1, tm); star(a, tm);
        for (const p of PIECES) {
          const s = pieceAt(p, tm); if (!s) continue;
          const [w, h] = [[0.085, 0.36], [0.17, 0.17], [0.21, 0.23], [0.17, 0.17]][p.kind];
          paper(a, s.c, s.q, p.kind, w * p.size * 1.18, h * p.size * 1.18, p.color, p.gloss);
        }
        // 卷丝带：一串小纸片排成螺旋，边飘边自转
        RIB.forEach((p, i) => {
          const u = tm - p.t0; if (u < 0) return;
          const c = flight({ ...p, vt: p.vt * 1.15, amp: p.amp * 0.7 }, u), q = qm(axis(p.ax, u * p.w * 0.22), p.base), m = q2m(q), grow = seg(u, 0, 0.5);
          for (let k = 0; k < 34; k++) {
            const an = k * 0.56 + u * 3.5, o = mv(m, [Math.cos(an) * 0.13, (k - 17) * 0.036 * grow, Math.sin(an) * 0.13]);
            const e = euler(q2m(qm(q, axis([0, 1, 0], -an + Math.PI / 2))));
            a.box(c[0] + o[0], c[1] + o[1] - 0.035, c[2] + o[2], 0.095, 0.07, 0.008, COLORS[i % 5][Math.floor(k / 4) % 2], { turn: e.turn, tilt: e.tilt, round: 0, gloss: 0.6, vary: 0 });
          }
        });
        // 炸开那一下的火光和烟圈
        const b = tm - BANG;
        if (b >= 0 && b < 0.16) for (let side = 0; side < 2; side++) a.ball(SRC[side][0], SRC[side][1] - 0.3 - b * 1.2, SRC[side][2], 0.6 + b * 3, 0.6 + b * 3, 0.6 + b * 3, '#fff2b0', { glow: 2.5 * (1 - b / 0.16), vary: 0 });
        // 贴着镜头飘过的几片大的
        for (let i = 0; i < 9; i++) {
          const h = (k) => hash(i * 7.7 + k, 67), u = tm - BANG - 0.5 - h(1) * 2.6; if (u < 0) continue;
          const c = [(h(2) - 0.5) * 6.4 + Math.sin(u * 2 + i) * 0.3, 5.6 - u * (1.1 + h(3) * 0.7), 5.4 + h(4) * 2.2];
          if (c[1] < -0.5) continue;
          paper(a, c, qm(axis([h(5) - 0.5, h(6) - 0.5, h(7) - 0.5], u * (4 + h(8) * 4)), axis([1, 1, 0], h(9) * 6)), i % 3, i % 3 ? 0.24 : 0.11, i % 3 ? 0.26 : 0.46, i % 5, 0.9);
        }
      },
    });
  },
};
