// 087 环绕镜头：发条恐龙撞翻牛奶杯，牛奶泼到半空时定住，镜头绕桌子一整圈，绕回来时间继续走。
import { engine } from '/film/engine.js';
import { seg, ease, keys, hash, clamp } from '/kit/lib.js';
import { SCENE } from '/film/scene.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6, N = 16, G = 8.5;
const lerp = (a, b, k) => a + (b - a) * k;
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const HIT = 0.95, FREEZE = 1.52, RESUME = 4.5;
// 片子里的时间：定住的那段故事时间几乎不走
const story = (t) => (t < FREEZE ? t : t < RESUME ? FREEZE + (t - FREEZE) * 0.008 : FREEZE + (RESUME - FREEZE) * 0.008 + (t - RESUME) * 0.85);

// 杯子被撞以后往右倒，绕右下角转
const phiAt = (s) => (s < HIT ? 0 : Math.min(1.62, 3.4 * (s - HIT) ** 2 + 0.55 * (s - HIT)));
const lip = (s) => { const f = phiAt(s); return [0.30 + 0.70 * Math.sin(f), 0.70 * Math.cos(f), 0]; };

// 牛奶是从杯口抛出来的：每一滴的出口时刻、初速固定，位置按抛物线直接算，再连成一股股液体
const STREAM = Array.from({ length: 24 }, (_, i) => ({ born: 1.06 + i * 0.022, v: [3.45 - i * 0.075 + 0.2 * hash(i, 1), 2.75 - i * 0.075 + 0.15 * hash(i, 2), Math.sin(i * 0.42) * 0.34 - 0.08], r: 0.048 + 0.048 * Math.sin((i / 23) * Math.PI) + 0.026 * hash(i, 9) }));
const CROWN = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283 + hash(i, 4) * 0.3; return { born: 1.12 + hash(i, 10) * 0.14, v: [1.05 + Math.cos(a) * (0.7 + 0.5 * hash(i, 11)), 2.5 + 1.5 * hash(i, 5), Math.sin(a) * (0.8 + 0.6 * hash(i, 12))], r: 0.030 + 0.032 * hash(i, 6) }; });
// 有四滴朝恐龙飞，落在脑门上就没了
const HITS = Array.from({ length: 4 }, (_, i) => ({ born: 1.12 + i * 0.03, v: [-1.72 - i * 0.05, 3.15 + i * 0.12, -0.12 + i * 0.09], r: 0.05 }));
const POUR = Array.from({ length: 14 }, (_, i) => ({ born: 1.56 + i * 0.05, v: [0.95 + 0.15 * hash(i, 7), 0.35, (hash(i, 8) - 0.5) * 0.12], r: 0.085 - i * 0.002 }));

const fly = (b, u) => { const from = lip(b.born); return [from[0] + b.v[0] * u, Math.max(0.01, from[1] + b.v[1] * u - 0.5 * G * u * u), from[2] + b.v[2] * u]; };
function milkAt(s) {
  const A = new Float32Array(256), B = new Float32Array(256); let n = 0;
  const lo = [99, 99, 99], hi = [-99, -99, -99];
  const add = (a, ra, b, rb) => {
    if (n >= 64) return;
    A.set([...a, ra], n * 4); B.set([b[0] + 0.001, b[1], b[2], rb], n * 4); n++;
    for (const [p, r] of [[a, ra], [b, rb]]) p.forEach((v, k) => { lo[k] = Math.min(lo[k], v - r); hi[k] = Math.max(hi[k], v + r); });
  };
  const alive = (b) => { const u = s - b.born; if (u <= 0) return null; const p = fly(b, u); return p[1] > 0.012 || u < 0.35 ? p : null; };
  // 主股：相邻两滴连起来，最后一滴连回杯口
  for (const list of [STREAM, POUR]) {
    for (let i = 0; i < list.length; i++) {
      const a = alive(list[i]); if (!a) continue;
      const nx = list[i + 1], b = nx && s > nx.born ? fly(nx, s - nx.born) : list === STREAM && s > 1.56 ? null : lip(s);
      if (b) add(a, list[i].r, b, nx && s > nx.born ? nx.r : 0.11); else add(a, list[i].r, a, list[i].r);
    }
  }
  // 溅起的水珠：带一条细尾巴
  for (const c of CROWN) { const a = alive(c); if (!a) continue; const u = s - c.born; add(a, c.r * Math.min(1, 0.5 + u * 5), fly(c, Math.max(0, u - 0.07)), 0.008); }
  for (const c of HITS) { const a = alive(c); if (!a || a[0] < -0.28) continue; const u = s - c.born; add(a, c.r, fly(c, Math.max(0, u - 0.07)), 0.012); }
  const c = n ? lo.map((v, i) => (v + hi[i]) / 2) : [0, -9, 0];
  return { A, B, n, c, r: n ? Math.hypot(...hi.map((v, i) => v - c[i])) : 0.1 };
}

function state(s) {
  const walk = clamp(s / HIT);
  const dinoX = lerp(-1.62, -0.66, walk) + (s > HIT ? -0.07 * Math.sin(Math.min(1, (s - HIT) * 4) * Math.PI) : 0);
  // 泼完以后它还在原地踏步，挺得意
  const stepA = Math.min(s, HIT) * 15 + Math.max(0, s - 2.2) * 13, keyA = s * 9;
  const jaw = keys(s, [[0, 0.15], [HIT, 0.15], [HIT + 0.2, 1, ease.arrive], [2.2, 1], [2.6, 0.3]]);
  const m = milkAt(s);
  return { phi: phiAt(s), dinoX, stepA, keyA, jaw, puddle: 0.95 * seg(s, 1.55, 2.6), splat: seg(s, 1.75, 1.95), nMilk: m.n, mc: m.c, mr: m.r, milkA: m.A, milkB: m.B };
}

const AT = [0.28, 0.58, 0.0], AZ0 = 0.12, EL = 0.36;
function camera(t) {
  const k = seg(t, FREEZE + 0.05, RESUME - 0.02, ease.glide);
  const az = AZ0 - k * Math.PI * 2;
  const d = 4.05 - 0.55 * Math.sin(k * Math.PI) - 0.12 * seg(t, 0, FREEZE);
  const el = EL + 0.06 * Math.sin(k * Math.PI);
  return { eye: [AT[0] + d * Math.cos(el) * Math.sin(az), AT[1] + d * Math.sin(el), AT[2] + d * Math.cos(el) * Math.cos(az)], at: AT, fov: 35 };
}

let E;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '环绕镜头',
  shots: [{ id: 'A', from: 0, to: 6, what: '发条恐龙撞翻牛奶，定住后镜头绕一圈，再继续', view: '全场', hero: '泼到半空的牛奶和恐龙', cam: '环绕', why: '定住的瞬间从各个方向看' }],
  events: [{ t: HIT, what: '撞到杯子' }, { t: FREEZE, what: '时间定住' }, { t: RESUME, what: '时间继续' }],
  async load() { E = engine(W, H, SCENE, { fps: FPS }); },
  draw(ctx, t) {
    E.shoot(ctx, t, (ts) => {
      const C = camera(ts), { milkA, milkB, ...vars } = state(story(ts));
      return {
        ...C, focus: AT, aperture: 0.012, arrays: { milkA, milkB },
        vars: { ...vars, sunD: norm([-0.66, 0.62, 0.42]), sunC: [1.55, 1.34, 1.02], skyC: [0.56, 0.60, 0.72], gndC: [0.52, 0.30, 0.16] },
      };
    }, { n: N, ex: 0.84, vg: 0.3, sat: 1.08, shutter: t > FREEZE && t < RESUME ? 0.22 : 0.4 });
  },
};
