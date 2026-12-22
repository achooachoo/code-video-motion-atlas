// 011 手写签名：夜市糖画摊。一勺琥珀色糖浆沿笔顺连写 Lina，点上 i，拉出长下划线，竹签一压，整个名字被提起来透光。
import { keys, seg, ease, clamp, lerp, spring } from '/kit/lib.js';
import { gl, lens, NOISE } from '/kit/gl.js';
import { LETTERS, UNDERLINE, DOT, TAIL, penStroke } from '/film/sig.js';
import { FIELD_VS, FIELD_FS, SOFT_FS, SCENE_FS } from '/film/shaders.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7;
// 时刻表（秒）
const T = { drop: 0.08, write: 0.4, writeEnd: 3.12, dot: 3.46, tail: 3.54, tailEnd: 3.7, line: 3.98, lineEnd: 4.38, stick: 4.42, dab: 4.8, lift: 4.98, up: 5.95 };
// 设计像素 → 世界坐标（1 个单位 = 100 设计像素）
const world = (u, v) => [(u - 462) / 100, (v - 226) / 100];
const TEX = { u0: 20, v0: 0, w: 880, h: 460, k: 2.5 };

const letters = penStroke(LETTERS, T.write, T.writeEnd);
const tail = penStroke(TAIL, T.tail, T.tailEnd, { thin: 2.8, thick: 3.4, taperIn: 1, taperOut: 1 });
const line = penStroke(UNDERLINE, T.line, T.lineEnd, { thin: 6.6, thick: 10.5, turn: 1.2 });

// 某一刻笔尖在哪：[x, z, 离开纸面多高]
function penAt(t) {
  const on = (s) => {
    let lo = 0, hi = s.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; (s[m].t <= t ? (lo = m) : (hi = m)); }
    const a = s[lo], b = s[hi], f = clamp((t - a.t) / (b.t - a.t || 1));
    return world(lerp(a.x, b.x, f), lerp(a.y, b.y, f));
  };
  const hop = (p, q, a, b, high) => { const f = seg(t, a, b, ease.glide); return [lerp(p[0], q[0], f), lerp(p[1], q[1], f), Math.sin(Math.PI * f) * high]; };
  const end = (s) => world(s.at(-1).x, s.at(-1).y), start = (s) => world(s[0].x, s[0].y), dot = world(...DOT);
  if (t < T.write) return [...start(letters), 0];
  if (t < T.writeEnd) return [...on(letters), 0];
  if (t < T.dot - 0.08) return hop(end(letters), dot, T.writeEnd, T.dot - 0.08, 0.55);
  if (t < T.tail) return [...dot, 0];
  if (t < T.tailEnd) return [...on(tail), 0];
  if (t < T.line) return hop(end(tail), start(line), T.tailEnd, T.line, 0.45);
  if (t < T.lineEnd) return [...on(line), 0];
  return [...end(line), 0];
}

// ── 糖铺在石板上的形状：每帧按时间把笔迹画进一张浮点图（取最大值，交叉处不会提前冒出来）──
let G, field, soft1, soft2, scene, hdr, texA, texB, texC, noise, vao, count;
function segments() {
  const d = [];
  const add = (a, b, ra, rb, ta, tb, kind = 0) => d.push(a[0], a[1], b[0], b[1], ra, rb, ta, tb, kind);
  for (const s of [letters, tail, line]) for (let i = 1; i < s.length; i++) add([s[i - 1].x, s[i - 1].y], [s[i].x, s[i].y], s[i - 1].r, s[i].r, s[i - 1].t, s[i].t);
  add(DOT, DOT, 16.5, 16.5, T.dot, T.dot + 0.1, 1);
  const q = line.reduce((a, p) => (Math.abs(p.x - 416) < Math.abs(a.x - 416) && p.y > 360 ? p : a), line[0]);
  add([q.x, q.y], [q.x, q.y], 19, 19, T.dab, T.dab + 0.22, 1);
  // 起笔处先积一小滩
  add([letters[0].x, letters[0].y], [letters[0].x, letters[0].y], 8.5, 8.5, T.write - 0.04, T.write + 0.12, 1);
  return new Float32Array(d);
}

function sheetAt(t) {
  const lift = spring(t - T.lift, 0.95, 0.74), dip = Math.sin(Math.PI * clamp((t - (T.lift - 0.2)) / 0.24));
  const held = seg(t, T.lift + 0.4, T.up, ease.glide);
  return {
    lift,
    a: lift * 1.52 - dip * 0.015 + held * 0.06 * Math.sin((t - T.up) * 3.0),
    yaw: held * 0.11 * Math.sin((t - T.up) * 2.1 + 0.4),
    C: [0.14, 0.06 + lift * 5.24 - dip * 0.03, 0.05],      // 镜头看向略高处，名字落在画面中间偏下，给灯笼留位置
  };
}

function camAt(t) {
  const pull = seg(t, 0.45, 2.3, ease.glide), up = spring(t - T.lift - 0.02, 0.97, 0.82);
  const atA = keys(t, [[0, [-1.15, 0.85, -0.85]], [0.4, [-1.2, 0.82, -0.82]], [1.05, [-1.95, 0.3, 0.05], ease.glide], [1.45, [-1.75, 0.2, 0.08]], [2.6, [0.15, 0.1, 0.05], ease.glide]]);
  const at = [lerp(atA[0], 0.15, up), lerp(atA[1], 5.46, up), lerp(atA[2], 0, up)];
  const el = lerp(lerp(0.92, 0.98, pull), 0.04, up), dist = lerp(keys(t, [[0, 7.3], [0.4, 7.35], [1.2, 8.7, ease.glide], [2.7, 10.0], [4.5, 10.25]]), 10.7, up) - seg(t, T.up, DUR, ease.glide) * 0.45;
  return lens([at[0], at[1] + dist * Math.sin(el), at[2] + dist * Math.cos(el)], at, 30);
}

function ladleAt(t) {
  // 勺子走在落点前面一点，糖丝往后拖：手先到，糖后到，勺身也就不会盖住刚写出的笔画
  let x = 0, z = 0, n = 0;
  for (let k = -4; k < 2; k++) { const p = penAt(t - k * 0.022); x += p[0]; z += p[1]; n++; }
  const P = penAt(t), Q = [x / n, z / n];
  const pour = Math.max(seg(t, 0, 0.3) * (1 - seg(t, T.writeEnd, T.writeEnd + 0.12)), seg(t, T.dot - 0.3, T.dot - 0.16) * (1 - seg(t, T.tailEnd, T.tailEnd + 0.1)), seg(t, T.line - 0.12, T.line) * (1 - seg(t, T.lineEnd, T.lineEnd + 0.12)));
  const enter = 1 - seg(t, -0.2, 0.3, ease.arrive), leave = seg(t, T.lineEnd + 0.02, T.lineEnd + 0.72, ease.move);
  // 写字时勺身偏向观众这一侧（下面还是空板），点 i 时转到里侧，都不挡已经写好的笔画
  const yaw = keys(t, [[0, -0.42], [0.58, -0.42], [0.92, 0.3], [1.35, 0.3], [1.8, 0.55], [T.writeEnd, 0.6], [T.dot - 0.08, -0.55], [T.tailEnd, -0.55], [T.line, 0.62], [DUR, 0.6]]);
  const high = keys(t, [[0, 1.15], [0.6, 1.1], [0.95, 0.9], [1.4, 0.95], [1.9, 1.08], [T.tailEnd, 1.08], [T.line, 0.85]]);
  const S = [Q[0] + 0.12 + enter * 1.2 + leave * 4.6, high + P[2] + enter * 0.5 + leave * 2.4, Q[1] - 0.05 - leave * 0.8];
  const tilt = 0.06 + pour * 0.30 - leave * 0.12 + 0.02 * Math.sin(t * 7);
  // 糖丝：k0..k1 是看得见的一段
  let k0 = 0, k1 = 0;
  if (t < T.writeEnd) { k1 = seg(t, T.drop, T.write, ease.leave); }
  else if (t < T.writeEnd + 0.16) { k0 = seg(t, T.writeEnd, T.writeEnd + 0.16, ease.leave); k1 = 1; }
  else if (t >= T.dot - 0.17 && t < T.dot) { const f = seg(t, T.dot - 0.17, T.dot, ease.leave); k1 = f; k0 = Math.max(0, f - 0.3); }
  else if (t >= T.dot && t < T.tailEnd) { k1 = 1; }
  else if (t >= T.tailEnd && t < T.tailEnd + 0.1) { k0 = seg(t, T.tailEnd, T.tailEnd + 0.1); k1 = 1; }
  else if (t >= T.line - 0.1 && t < T.lineEnd) { k1 = seg(t, T.line - 0.1, T.line, ease.leave); }
  else if (t >= T.lineEnd && t < T.lineEnd + 0.24) { k0 = seg(t, T.lineEnd, T.lineEnd + 0.24, ease.leave); k1 = 1; }
  const lag = [(Q[0] - P[0]) * 0.3, 0, (Q[1] - P[1]) * 0.3];
  return { S, yaw, tilt, P: [P[0], 0.1, P[1]], lag, k0, k1, pour };
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一镜到底',
  shots: [
    { id: 'A', from: 0, to: T.writeEnd, what: '糖浆从勺嘴落下，沿笔顺连写 Lina，镜头从起笔处拉开', view: '细节、全场', hero: '糖丝和正在长出的名字，占画面宽七成', cam: '拉远', why: '先看清笔尖，再看清整个字' },
    { id: 'B', from: T.writeEnd, to: T.lift, what: '点上 i 的圆点，从左到右带出下划线，竹签压上去', view: '全场', hero: '整个签名', cam: '停', why: '收势要看得清', carry: '同一勺糖' },
    { id: 'C', from: T.lift, to: DUR, what: '整块糖画连着竹签提起来，对着灯市透出金光', view: '主角', hero: '签名糖画，占画面高六成', cam: '跟随', why: '写好的名字变成能拿起来的东西', carry: '签名本身' },
  ],
  events: [{ t: T.write, what: '糖丝落板' }, { t: 2, what: '连写' }, { t: T.dot, what: '点 i' }, { t: T.line, what: '下划线' }, { t: T.dab, what: '压签' }, { t: T.lift + 0.5, what: '提起' }],
  audio: null,
  async load() {
    G = gl(W, H); const g = G.g;
    field = G.program(FIELD_FS, FIELD_VS); soft1 = G.program(SOFT_FS); scene = G.program(SCENE_FS);
    const tw = TEX.w * TEX.k, th = TEX.h * TEX.k;
    texA = G.target(tw, th); texB = G.target(tw, th); texC = G.target(tw, th); hdr = G.target(W, H);
    noise = G.noise3(NOISE, 96);
    const data = segments(); count = data.length / 9;
    vao = g.createVertexArray(); g.bindVertexArray(vao);
    const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
    [[0, 4, 0], [1, 4, 16], [2, 1, 32]].forEach(([loc, n, off]) => { g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, n, g.FLOAT, false, 36, off); g.vertexAttribDivisor(loc, 1); });
    g.bindVertexArray(G.empty);
  },
  shutter: (t) => ((t > T.writeEnd - 0.05 && t < T.lineEnd + 0.7) || (t > T.lift - 0.05 && t < T.up) ? 16 : t < T.writeEnd ? 9 : 4),
  draw(ctx, t) {
    const g = G.g, L = ladleAt(t), S = sheetAt(t), tex = [TEX.u0, TEX.v0, TEX.w, TEX.h];
    // 1 笔迹高度场
    g.bindVertexArray(vao); g.enable(g.BLEND); g.blendEquation(g.MAX);
    G.pass(field, texA, { TEX: tex, T: t }, () => { g.clearColor(-100, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, count); });
    g.disable(g.BLEND); g.blendEquation(g.FUNC_ADD); g.bindVertexArray(G.empty);
    // 落点处糖还没摊开，鼓一小包
    const pouring = L.k1 >= 0.999 && L.k0 < 0.3 && t < T.lineEnd && !(t > T.dot - 0.1 && t < T.tail);
    const pool = [L.P[0] * 100 + 462, L.P[2] * 100 + 226, pouring ? 11.5 + Math.sin(t * 31) * 0.8 : -50];
    G.pass(soft1, texB, { A: texA, D: [1, 0], pool, TEX: tex });
    G.pass(soft1, texC, { A: texB, D: [0, 1], pool: [0, 0, -50], TEX: tex });
    // 2 整个场景
    const c = camAt(t);
    G.pass(scene, hdr, { ...c, SH: texC, RAW: texA, N: noise, TEX: tex, T: t, SC: S.C, SA: S.a, SY: S.yaw, LIFT: S.lift,
      Z0: 0, LS: L.S, LT: L.tilt, LY: L.yaw, TP: L.P, LAG: L.lag, K0: L.k0, K1: L.k1,
      STK: [1 - seg(t, T.stick, T.dab - 0.02, ease.arrive), t >= T.stick ? 1 : 0] });
    G.finish(hdr, { t, exposure: 1.05, bloom: 0.16, cut: 1.1, vignette: 0.55, grain: 0.014 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
