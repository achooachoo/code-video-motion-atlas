// 117 碎裂与坍塌：海边一面画着大蓝鲸的旧砖墙，铁球砸上去，砖一块块翻滚着塌下来；墙后面就是海，真的鲸鱼喷起水柱。
import { stage } from '/kit/stage.js';
import { seg, ease, keys, clamp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.2;
const BW = 1.0, BH = 0.5, BD = 0.55, COLS = 14, ROWS = 12;
const HIT = 1.2, IX = 1.3, IY = 3.3;                     // 撞上的时刻和撞点
const RATE = 240, KEEP = 96, SPAN = 6.4;
const EDGE = -3.4, SEA = -0.7;                           // 岸沿、海面高度
let S, BR, CACHE, CHIPS, DECALS;

// —— 砖 ——
export function layout() {
  const list = [];
  for (let r = 0; r < ROWS; r++) {
    const off = r % 2 ? BW / 2 : 0;
    for (let c = 0; c <= COLS; c++) {
      let a = -COLS / 2 + c * BW - off, b = a + BW;
      a = Math.max(a, -COLS / 2); b = Math.min(b, COLS / 2);
      if (b - a < 0.2) continue;
      list.push({ x: (a + b) / 2, y: (r + 0.5) * BH, w: b - a, r });
    }
  }
  return list;
}
const TONES = ['#a9432c', '#b54d31', '#9c3b28', '#bb5a38', '#a34630', '#8f3726', '#b8623f'];
// 哪些砖留在原地、其余几秒后松开、松开时给多大初速
function plan(b, i) {
  const h = (k) => hash(i * 13.7 + k, 9), dx = b.x - IX, dy = b.y - IY, d = Math.hypot(dx, dy * 1.15);
  const stumpL = b.x < -5.4 && b.r < 7 - Math.floor((b.x + 7) * 2.2) + (h(1) > 0.6 ? 1 : 0);
  const stumpR = b.x > 5.6 && b.r < 2 + Math.floor((b.x - 5.6) * 3.4) + (h(1) > 0.6 ? 1 : 0);
  if (b.r < 1 || (b.r < 2 && Math.abs(dx) > 2.4 + h(2)) || stumpL || stumpR) return { at: Infinity };
  if (d < 1.75) {
    const k = 1 - d / 2.2;
    return { at: HIT + d * 0.025, v: [dx * 2.2 - 1.6 * k + (h(3) - 0.5) * 2, dy * 1.8 + 1.2 + (h(4) - 0.5) * 2, -5.2 * k - 2.2 - h(5) * 2.4], w: [(h(6) - 0.5) * 11, (h(7) - 0.5) * 11, (h(8) - 0.5) * 11] };
  }
  const at = HIT + 0.16 + (d - 1.75) * 0.17 + h(3) * 0.12 - Math.max(0, dy) * 0.02;
  return { at, v: [dx * 0.12 + (h(4) - 0.5) * 0.8, -0.3, -0.4 - h(5) * 1.8 + (h(9) > 0.72 ? 2.2 : 0)], w: [(h(6) - 0.5) * 5, (h(7) - 0.5) * 3, (h(8) - 0.5) * 4] };
}

// —— 铁球的路线 ——
const ballAt = (t) => keys(t, [
  [0, [5.6, 4.6, 5.4]], [0.3, [5.75, 4.7, 5.55]], [HIT, [IX + 0.25, IY, 0.95], (p) => p * p],
  [1.75, [-0.7, IY + 0.25, -1.7], ease.arrive], [2.7, [3.4, 5.0, 1.6], ease.glide], [3.7, [8.4, 9.6, 2.2], ease.move], [SPAN, [11, 13, 2.2]],
]);

// —— 刚体 ——
const q2m = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mtv = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function simulate(bricks) {
  const N = bricks.length, dt = 1 / RATE;
  const B = bricks.map((b, i) => {
    const p = plan(b, i), w = b.w, ix = 12 / (BH * BH + BD * BD), iy = 12 / (w * w + BD * BD), iz = 12 / (w * w + BH * BH);
    const balls = w > 0.7 ? [-w / 2 + 0.26, w / 2 - 0.26] : [0];
    return { c: [b.x, b.y, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], inv: [ix, iy, iz], size: [w, BH, BD], balls, plan: p, live: false, sleep: 0, done: false, m: q2m([0, 0, 0, 1]), s: null };
  });
  const centers = (b) => b.balls.map((x) => { const o = mv(b.m, [x, 0, 0]); return [b.c[0] + o[0], b.c[1] + o[1], b.c[2] + o[2]]; });
  B.forEach((b) => { b.s = centers(b); });
  const spin = (b, r) => mv(b.m, mtv(b.m, r).map((v, k) => v * b.inv[k]));
  const vel = (b, r) => { const o = cr(b.w, r); return [b.v[0] + o[0], b.v[1] + o[1], b.v[2] + o[2]]; };
  const push = (b, r, P) => { b.v[0] += P[0]; b.v[1] += P[1]; b.v[2] += P[2]; const d = spin(b, cr(r, P)); b.w[0] += d[0]; b.w[1] += d[1]; b.w[2] += d[2]; };
  const eff = (b, r, n) => 1 + dt3(cr(spin(b, cr(r, n)), r), n);
  // 一个接触点：other 为空表示固定的东西
  function contact(b, r, n, other, ro, e, mu) {
    let v = vel(b, r); if (other) { const u = vel(other, ro); v = [v[0] - u[0], v[1] - u[1], v[2] - u[2]]; }
    const vn = dt3(v, n); if (vn >= 0) return;
    const k = eff(b, r, n) + (other ? eff(other, ro, n) : 0), j = (-(1 + (vn < -1 ? e : 0)) * vn) / k;
    push(b, r, n.map((x) => x * j)); if (other) push(other, ro, n.map((x) => -x * j));
    const vt = v.map((x, i) => x - n[i] * vn), l = Math.hypot(...vt); if (l < 1e-4) return;
    const tdir = vt.map((x) => x / l), jt = Math.min(mu * j, l / (eff(b, r, tdir) + (other ? eff(other, ro, tdir) : 0)));
    push(b, r, tdir.map((x) => -x * jt)); if (other) push(other, ro, tdir.map((x) => x * jt));
  }
  const frames = Math.round(SPAN * KEEP), cache = new Float32Array(frames * N * 7), splash = [], hits = [];   // hits 给配音用
  const step = RATE / KEEP, R = 0.27;
  for (let f = 0; f < frames; f++) {
    for (let k = 0; k < step; k++) {
      const time = (f * step + k) * dt;
      const ball = ballAt(time), bv = ballAt(time + dt).map((v, i) => (v - ball[i]) / dt);
      for (const b of B) {
        if (!b.live && !b.done && time >= b.plan.at) { b.live = true; b.v = [...b.plan.v]; b.w = [...b.plan.w]; }
        if (!b.live) continue;
        b.v[1] -= 9.8 * dt;
        for (let a = 0; a < 3; a++) b.c[a] += b.v[a] * dt;
        const [x, y, z, w] = b.q, [wx, wy, wz] = b.w, h = dt / 2;
        const q = [x + h * (wx * w + wy * z - wz * y), y + h * (wy * w + wz * x - wx * z), z + h * (wz * w + wx * y - wy * x), w + h * (-wx * x - wy * y - wz * z)];
        const l = Math.hypot(...q); b.q = q.map((v) => v / l); b.m = q2m(b.q); b.s = centers(b);
      }
      const grid = new Map(), key = (x, y, z) => (x + 64) * 16384 + (y + 64) * 128 + (z + 64);
      B.forEach((b, i) => { if (b.plan.at === Infinity || !b.done) b.s.forEach((p, j) => { const kk = key(Math.floor(p[0] / 0.6), Math.floor(p[1] / 0.6), Math.floor(p[2] / 0.6)); (grid.get(kk) || grid.set(kk, []).get(kk)).push([i, j]); }); else b.s.forEach((p, j) => { const kk = key(Math.floor(p[0] / 0.6), Math.floor(p[1] / 0.6), Math.floor(p[2] / 0.6)); (grid.get(kk) || grid.set(kk, []).get(kk)).push([i, j]); }); });
      for (let i = 0; i < N; i++) {
        const b = B[i]; if (!b.live) continue;
        // 砖和砖
        for (let j = 0; j < b.s.length; j++) {
          const p = b.s[j], gx = Math.floor(p[0] / 0.6), gy = Math.floor(p[1] / 0.6), gz = Math.floor(p[2] / 0.6);
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const [oi, oj] of grid.get(key(gx + dx, gy + dy, gz + dz)) || []) {
            if (oi === i) continue;
            const o = B[oi]; if (o.live && oi < i) continue;
            const waiting = !o.live && !o.done && o.plan.at !== Infinity; if (waiting) continue;   // 还没松开的砖不挡路
            const u = o.s[oj], d = [p[0] - u[0], p[1] - u[1], p[2] - u[2]], l = Math.hypot(...d);
            if (l >= 2 * R || l < 1e-5) continue;
            const n = d.map((v) => v / l), r = [p[0] - n[0] * R - b.c[0], p[1] - n[1] * R - b.c[1], p[2] - n[2] * R - b.c[2]];
            const ro = [u[0] + n[0] * R - o.c[0], u[1] + n[1] * R - o.c[1], u[2] + n[2] * R - o.c[2]];
            contact(b, r, n, o.live ? o : null, ro, 0.1, 0.5);
            const fix = (2 * R - l) * (o.live ? 0.1 : 0.2);
            for (let a = 0; a < 3; a++) { b.c[a] += n[a] * fix; if (o.live) o.c[a] -= n[a] * fix; }
          }
          // 铁球
          const d = [p[0] - ball[0], p[1] - ball[1], p[2] - ball[2]], l = Math.hypot(...d);
          if (l < 1.05 + R && time > HIT - 0.05) {
            const n = d.map((v) => v / l), vr = dt3([b.v[0] - bv[0], b.v[1] - bv[1], b.v[2] - bv[2]], n);
            if (vr < 0) for (let a = 0; a < 3; a++) b.v[a] -= n[a] * vr * 0.9;
            for (let a = 0; a < 3; a++) b.c[a] += n[a] * (1.05 + R - l) * 0.3;
          }
        }
        // 砖和地面（八个角）；岸沿以外是海
        let deep = 0, touch = 0;
        for (let cn = 0; cn < 8; cn++) {
          const r = mv(b.m, [(cn & 1 ? 0.5 : -0.5) * b.size[0], (cn & 2 ? 0.5 : -0.5) * b.size[1], (cn & 4 ? 0.5 : -0.5) * b.size[2]]);
          const py = b.c[1] + r[1], pz = b.c[2] + r[2];
          if (py < 0 && pz > EDGE) { const down = -vel(b, r)[1]; if (down > 1.4 && !(b.said > time - 0.09)) { b.said = time; hits.push({ t: time, v: down, i: B.indexOf(b) }); } contact(b, r, [0, 1, 0], null, null, 0.22, 0.7); deep = Math.max(deep, -py); touch++; }
        }
        b.c[1] += deep * 0.35;
        if (b.c[2] <= EDGE && b.c[1] < SEA) {
          if (!b.wet) { b.wet = true; splash.push({ t: time, p: [b.c[0], SEA, b.c[2]], h: hash(i, 21) }); }
          const drag = Math.exp(-6 * dt); b.v = b.v.map((v) => v * drag); b.w = b.w.map((v) => v * drag); b.v[1] += 7.5 * dt;
          if (b.c[1] < SEA - 0.8) { b.live = false; b.done = true; b.gone = true; }
        }
        // 停稳了就不再动，免得发抖
        const still = touch && Math.hypot(...b.v) < 0.35 && Math.hypot(...b.w) < 0.9;
        b.sleep = still ? b.sleep + dt : 0;
        const calm = Math.hypot(...b.v) < 0.12 && Math.hypot(...b.w) < 0.3; b.calm = calm ? (b.calm || 0) + dt : 0;
        if (b.sleep > 0.2 || b.calm > 0.25) { b.live = false; b.done = true; b.v = [0, 0, 0]; b.w = [0, 0, 0]; }
        else { b.v = b.v.map((v) => v * 0.9995); b.w = b.w.map((v) => v * 0.999); }
      }
    }
    B.forEach((b, i) => cache.set(b.gone ? [0, -20, 0, 0, 0, 0, 1] : [...b.c, ...b.q], (f * N + i) * 7));
  }
  return { cache, splash, frames, hits };
}

// 从旋转矩阵反推搭景工具要的“转向 + 两个歪角”
const euler = (m) => ({ turn: Math.atan2(m[2], m[8]), tilt: [Math.asin(clamp(-m[5], -1, 1)), Math.atan2(m[3], m[4])] });
function pose(sim, i, N) {
  const s = clamp(sim * KEEP, 0, CACHE.frames - 1.001), f = Math.floor(s), k = s - f, a = (f * N + i) * 7, b = a + N * 7, C = CACHE.cache;
  const v = [0, 1, 2, 3, 4, 5, 6].map((j) => C[a + j] + (C[b + j] - C[a + j]) * k);
  const q = v.slice(3), l = Math.hypot(...q);
  return { c: v.slice(0, 3), m: q2m(q.map((x) => x / l)) };
}

// —— 墙上的画：先在小画布上画一张，再按砖切成小色块，跟着砖走 ——
const PX = 1 / 12, MW = 10.4, MH = 4.6, MX = -5.2, MY = 0.85;
function mural(bricks) {
  const cv = document.createElement('canvas'); cv.width = Math.round(MW / PX); cv.height = Math.round(MH / PX);
  const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  g.fillStyle = '#9fd8e8'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(w - 17, 13, 8, 0, 7); g.fill();
  g.fillStyle = '#1c4f9c';                                     // 身子
  g.beginPath(); g.moveTo(16, 31); g.bezierCurveTo(22, 8, 70, 4, 90, 22); g.bezierCurveTo(96, 27, 102, 26, 106, 20);
  g.bezierCurveTo(104, 12, 107, 8, 112, 8); g.bezierCurveTo(113, 13, 115, 15, 122, 12); g.bezierCurveTo(123, 20, 118, 24, 113, 23);
  g.bezierCurveTo(108, 38, 88, 49, 58, 48); g.bezierCurveTo(32, 48, 17, 42, 16, 31); g.fill();
  g.fillStyle = '#f4f7fb'; g.beginPath(); g.moveTo(17, 34); g.bezierCurveTo(34, 38, 60, 37, 84, 36); g.bezierCurveTo(74, 46, 58, 48, 46, 47); g.bezierCurveTo(30, 46, 19, 41, 17, 34); g.fill();
  g.strokeStyle = '#1c4f9c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(19, 36); g.quadraticCurveTo(34, 43, 58, 40); g.stroke();
  g.fillStyle = '#f4f7fb'; g.beginPath(); g.arc(32, 25, 4.2, 0, 7); g.fill(); g.fillStyle = '#10142a'; g.beginPath(); g.arc(31, 25.5, 2.4, 0, 7); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.lineCap = 'round';
  for (const [ex, ey] of [[30, 3], [48, 2], [58, 8]]) { g.beginPath(); g.moveTo(45, 13); g.quadraticCurveTo((45 + ex) / 2, 0, ex, ey + 2); g.stroke(); }
  g.strokeStyle = '#2f86c9'; g.lineWidth = 4; for (const y of [52, 56]) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x * 0.22 + y) * 1.8); g.stroke(); }
  const data = g.getImageData(0, 0, w, h).data, out = bricks.map(() => []);
  const hex = (r, gg, b) => '#' + [r, gg, b].map((v) => Math.min(255, Math.round(v / 6) * 6).toString(16).padStart(2, '0')).join('');
  bricks.forEach((b, i) => {
    const x0 = b.x - b.w / 2 + 0.018, x1 = b.x + b.w / 2 - 0.018, y0 = b.y - BH / 2 + 0.018, y1 = b.y + BH / 2 - 0.018;
    for (let py = 0; py < h; py++) {
      const top = MY + MH - py * PX, bot = top - PX, ya = Math.max(y0, bot), yb = Math.min(y1, top); if (yb - ya < 0.004) continue;
      let run = null;
      const flush = () => { if (run) out[i].push({ o: [(run.a + run.b) / 2 - b.x, (ya + yb) / 2 - b.y, BD / 2], w: run.b - run.a, h: yb - ya, c: run.c }); run = null; };
      for (let px = 0; px < w; px++) {
        const a = Math.max(x0, MX + px * PX), e = Math.min(x1, MX + (px + 1) * PX), o = (py * w + px) * 4;
        if (e - a < 0.004 || data[o + 3] < 128) { flush(); continue; }
        const c = hex(data[o], data[o + 1], data[o + 2]);
        if (run && run.c === c) run.b = e; else { flush(); run = { a, b: e, c }; }
      }
      flush();
    }
  });
  return out;
}

const cam = (t) => ({
  eye: keys(t, [[0, [-5.6, 3.7, 15.6]], [HIT, [-5.2, 3.8, 14.9], ease.glide], [2.8, [-4.2, 4.0, 15.0], ease.glide], [DUR, [-1.9, 4.3, 12.4], ease.move]]),
  at: keys(t, [[0, [0.7, 2.9, 0]], [HIT, [0.6, 2.9, 0], ease.glide], [2.8, [0.3, 2.4, -0.8], ease.glide], [DUR, [0.4, 2.2, -6], ease.move]]),
  fov: 35, blur: 0.05,
});
const LIGHT = { dir: [-0.42, 0.78, 0.55], sun: [2.9, 2.65, 2.3], sky: [0.5, 0.68, 0.98], ground: [0.42, 0.34, 0.24], top: [0.09, 0.30, 0.72], bottom: [0.62, 0.80, 0.93], night: 0 };
// 慢放：撞上以后的一秒放到一半速度
export const simTime = (t) => keys(t, [[0, 0], [HIT, HIT, (p) => p], [2.5, HIT + 0.78, (p) => p], [3.3, HIT + 1.48, (p) => p], [DUR, HIT + 4.38, (p) => p]]);

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '拆墙', from: 0, to: DUR, what: '铁球砸开画着鲸鱼的砖墙，露出大海和真的鲸鱼', view: '全场', hero: '砖墙', cam: '慢推', why: '墙塌完镜头往海里推' }],
  events: [{ t: HIT, what: '铁球撞墙' }, { t: 4.4, what: '鲸鱼喷水' }],
  audio: { cues: [{ file: 'assets/sfx/track.wav', t: 0, gain: 0 }] },
  async load() {
    BR = layout(); CACHE = simulate(BR); DECALS = mural(BR);
    S = stage(W, H, { radius: 17, center: [0, 2.5, -2], samples: 48, wear: 0, fog: 0.00035, fps: 24 });
    S.fixed((a) => {
      a.box(0, -3, 6.0, 70, 3, 18.8, '#b4925f', { round: 0 });                       // 工地
      for (let x = -22; x < 22; x += 1.6) a.box(x + 0.8, -0.6, EDGE + 0.12, 1.55, 0.66, 0.5, '#b9a98c', { round: 0.09 });   // 岸沿石
      for (let i = 0; i < 520; i++) { const h = (k) => hash(i * 3.1 + k, 41), x = (h(1) - 0.5) * 30, z = -2.6 + h(2) * 16; a.box(x, 0, z, 0.04 + h(3) * 0.12, 0.02 + h(4) * 0.05, 0.04 + h(5) * 0.1, h(6) > 0.7 ? '#a8593c' : '#93825f', { turn: h(7) * 6 }); }
      a.box(0, SEA - 3, -101.5, 420, 3, 196, '#0f66a3', { gloss: 0.55, round: 0, vary: 0 });      // 海
      for (let i = 0; i < 900; i++) { const h = (k) => hash(i * 7.7 + k, 43), z = -4.5 - h(1) ** 2 * 120, x = (h(2) - 0.5) * (30 - z * 1.6); a.box(x, SEA - 0.02, z, 0.5 + h(3) * 1.7, 0.035, 0.07 + h(4) * 0.12, h(5) > 0.8 ? '#bfe6f3' : '#3f9bc9', { gloss: 0.4 }); }
      // 远处的小岛、帆船和云
      for (let i = 0; i < 26; i++) { const h = (k) => hash(i * 5.3 + k, 47); a.ball(-44 + h(1) * 17, SEA - 2 + h(2), -92 + h(3) * 6, 7 + h(4) * 7, 4 + h(5) * 5, 7, i % 3 ? '#3d7a52' : '#4d8a58'); }
      for (const [x, z] of [[17, -46], [-12, -70], [27, -78]]) { a.box(x, SEA, z, 2.6, 0.45, 0.8, '#f2efe6', { round: 0.2 }); a.tube(x, SEA + 0.4, z, 0.08, 2.9, 0.08, '#6a5a48'); a.box(x + 0.62, SEA + 0.75, z, 1.2, 2.3, 0.06, '#fbfaf4', { top: [0, 1], round: 0 }); }
      for (const [x, y, z, s] of [[-34, 15, -130, 1], [20, 21, -150, 1.3], [50, 12, -140, 0.8], [-70, 24, -150, 1]]) for (let i = 0; i < 16; i++) { const h = (k) => hash(i * 2.3 + x + k, 51), m = 1 - Math.abs(i - 7.5) / 9; a.ball(x + (i - 7.5) * 1.7 * s, y - m * 1.2 * s + h(1) * 1.6 * s, z + h(2) * 4, (3 + h(3) * 3 + m * 4) * s, (1.8 + h(4) * 2 + m * 4) * s, 5 * s, '#ffffff', { glow: 0.14 }); }
      // 工地小物：锥桶和一堆旧砖
      for (const [x, z] of [[-7.6, 2.6], [-6.4, 4.6], [8.3, 2.2]]) { a.box(x, 0, z, 0.62, 0.07, 0.62, '#2b2a2c'); a.tube(x, 0.07, z, 0.42, 0.38, 0.42, '#e8641f'); a.tube(x, 0.45, z, 0.31, 0.2, 0.31, '#f3efe6'); a.tube(x, 0.65, z, 0.21, 0.25, 0.21, '#e8641f'); }
    });
  },
  draw(ctx, t) {
    const N = BR.length;
    S.shoot(ctx, t, {
      cam, light: () => LIGHT,
      moving: (tm, a) => {
        const sim = simTime(tm);
        BR.forEach((br, i) => {
          const P = pose(sim, i, N), e = euler(P.m), rot = { turn: e.turn, tilt: e.tilt };
          a.box(P.c[0], P.c[1] - BH / 2, P.c[2], br.w * 0.985, BH * 0.965, BD, TONES[Math.floor(hash(i, 3) * TONES.length)], { ...rot, round: 0.035, vary: 0 });
          for (const d of DECALS[i]) { const o = mv(P.m, [d.o[0], d.o[1], d.o[2] + 0.004]); a.box(P.c[0] + o[0], P.c[1] + o[1] - d.h / 2, P.c[2] + o[2], d.w + 0.003, d.h + 0.003, 0.014, d.c, { ...rot, round: 0, vary: 0 }); }
        });
        // 碎渣：撞点喷出来，落地就停住
        const k = sim - HIT;
        if (k > 0) for (let i = 0; i < 420; i++) {
          const h = (j) => hash(i * 9.1 + j, 61), an = h(1) * 6.28, sp = 0.6 + h(2) * 3.4;
          const born = h(3) * 0.35, a0 = k - born; if (a0 < 0) continue;
          const v = [Math.cos(an) * sp, Math.abs(Math.sin(an)) * sp * 0.9 + h(4) * 1.5, -h(5) * 5.5 + (h(6) > 0.75 ? 4 : 0)];
          const y0 = IY + (h(7) - 0.5) * 2.2, x0 = IX + (h(8) - 0.5) * 2.4, fall = (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * y0)) / 9.8, u = Math.min(a0, fall);
          let x = x0 + v[0] * u, y = y0 + v[1] * u - 4.9 * u * u, z = v[2] * u + 0.3;
          if (z < EDGE && y < 0.05) continue;
          const s = 0.03 + h(9) ** 2 * 0.13;
          a.box(x, Math.max(0, y), z, s * 1.4, s, s, h(10) > 0.65 ? '#d8cbb4' : TONES[i % 7], { turn: h(11) * 6 + u * 7, tilt: [u * 9 * h(12), u * 5], vary: 0 });
        }
        // 铁球、钢缆、吊臂
        const p = ballAt(sim), hub = [5.6, 14.5, 1.4];
        a.ball(p[0], p[1] - 1.05, p[2], 2.1, 2.1, 2.1, '#3a3d44', { gloss: 0.6 });
        a.ball(p[0], p[1] + 0.86, p[2], 0.45, 0.34, 0.45, '#f2b517', { gloss: 0.4 });
        const top = [p[0], p[1] + 1.1, p[2]];
        for (let j = 0; j < 130; j++) { const u = (j + 0.5) / 130; a.ball(...top.map((v, m) => v + (hub[m] - v) * u - (m === 1 ? 0.08 : 0)), 0.11, 0.16, 0.11, '#26272b'); }
        for (let j = 0; j < 60; j++) { const u = j / 60; a.box(hub[0] + u * 9, hub[1] - u * 1.5, hub[2], 0.34, 0.2, 0.2, '#f2b517', { tilt: [0, -0.16] }); }
        // 落水的水花
        for (const s of CACHE.splash) {
          const age = sim - s.t; if (age < 0 || age > 1.1) continue;
          for (let j = 0; j < 22; j++) { const h = (m) => hash(j * 4.1 + m + s.h * 100, 71), an = h(1) * 6.28, sp = 0.3 + h(2) * 1.5, vy = 2 + h(3) * 3.4; const y = SEA + vy * age - 4.9 * age * age; if (y < SEA - 0.1) continue; const d = 0.07 + 0.1 * h(4) * (1 - age / 1.1); a.ball(s.p[0] + Math.cos(an) * sp * age, y, s.p[2] + Math.sin(an) * sp * age, d, d * 1.5, d, '#e8f7fc', { glow: 0.12 }); }
        }
        // 真的鲸鱼：从海里拱起来，喷一道水
        const up = seg(tm, 3.35, 4.25, ease.arrive);
        if (up > 0) {
          const wx = 0.6, wz = -17, y = SEA - 4.2 + 5.3 * up + Math.sin((tm - 4.25) * 2.4) * 0.1, blue = '#1c4f9c', g = { gloss: 0.55 };
          a.ball(wx, y - 2.2, wz, 7.8, 5.0, 4.4, blue, g);                                    // 头和背
          a.ball(wx + 2.3, y - 2.0, wz - 0.1, 6.2, 3.6, 3.4, blue, g);
          a.ball(wx - 0.5, y - 2.75, wz + 0.5, 6.9, 3.4, 4.2, '#eef4fa', g);                  // 白肚皮
          a.ball(wx - 2.45, y - 0.55, wz + 1.93, 0.82, 0.82, 0.4, '#f7fafd'); a.ball(wx - 2.52, y - 0.55, wz + 2.14, 0.46, 0.46, 0.22, '#10142a'); a.ball(wx - 2.62, y - 0.42, wz + 2.26, 0.13, 0.13, 0.08, '#ffffff', { glow: 0.5 });
          a.ball(wx + 5.0, y - 1.1, wz - 0.1, 3.6, 1.5, 1.6, blue, g);                        // 尾巴翘起来
          a.tube(wx + 6.5, y - 0.9, wz - 0.1, 0.62, 2.2, 0.62, blue, { tilt: [0, -0.55] });
          for (const sd of [-1, 1]) a.ball(wx + 7.15 + sd * 0.85, y + 0.85 + (sd > 0 ? 0.2 : 0), wz - 0.1, 2.0, 0.62, 1.0, blue, { tilt: [0, sd * 0.4], gloss: 0.55 });
          for (let j = 0; j < 60; j++) { const h = (m) => hash(j * 3.3 + m, 83), an = h(1) * 6.28; const d = 0.14 + h(2) * 0.3; a.ball(wx + Math.cos(an) * (3.6 + h(3)), SEA - 0.1, wz + Math.sin(an) * (2.0 + h(3) * 0.5), d * 2.2, d * 0.7, d, '#d6f0fa', { glow: 0.12 }); }
          const sp = tm - 4.25;
          if (sp > 0) for (let j = 0; j < 900; j++) {
            const h = (m) => hash(j * 6.7 + m, 81), born = h(1) * Math.min(1.5, sp), age = sp - born; if (age > 1.3) continue;
            const side = h(6) > 0.5 ? 1 : -1, out = side * (0.04 + h(3) * h(3) * 1.6) * Math.min(1, age * age * age * 1.4), vy = 4.6 + h(4) * 4.6;
            const py = y + 0.2 + vy * age - 5.2 * age * age; if (py < SEA) continue;
            const d = (0.06 + h(5) * 0.12) * (0.8 + age * 0.9);
            a.ball(wx - 1.2 + out * age * 1.3 + (h(7) - 0.5) * 0.35, py, wz + (h(2) - 0.5) * (0.3 + age), d, d * (1 + 0.8 * Math.max(0, 1 - age * 1.5)), d, '#f2fbff', { glow: 0.2 });
          }
        }
      },
    });
    // 尘土：几团半透明的软圆，跟着撞点往外散
    const k = simTime(t) - HIT;
    if (k > 0 && k < 2.6) {
      const C = cam(t);
      for (let i = 0; i < 46; i++) {
        const h = (j) => hash(i * 8.9 + j, 91), born = h(1) * 0.9, a = k - born; if (a < 0) continue;
        const low = i > 22;
        const p = low ? [-5 + h(2) * 11 + (h(3) - 0.5) * a, 0.15 + a * 0.3, -0.6 + h(4) * 2 + a * 0.6] : [IX + (h(2) - 0.5) * 3 + (h(3) - 0.5) * 2.6 * a, IY + (h(4) - 0.6) * 2.4 - a * 0.25, 0.4 + h(5) * 0.8 + a * 0.7];
        const [sx, sy, ok] = S.where(C, p); if (!ok) continue;
        const rad = 40 + 120 * (1 - Math.exp(-a * 1.8)) * (0.6 + h(6)), alpha = 0.2 * Math.min(1, a * 8) * Math.exp(-a * 1.5) * (low ? clamp((k - 0.4) * 2, 0, 1) : 1);
        if (alpha < 0.004) continue;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        g.addColorStop(0, `rgba(214,192,164,${alpha})`); g.addColorStop(0.55, `rgba(214,192,164,${alpha * 0.7})`); g.addColorStop(1, 'rgba(214,192,164,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
      }
    }
  },
};
