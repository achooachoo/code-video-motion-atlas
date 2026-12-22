// 086 推拉变焦：企鹅走到跳板尖往下一看，机位推近、焦距同步变短，企鹅大小不变，泳池一下子深不见底。
import { engine } from '/film/engine.js';
import { seg, ease, keys, hash, clamp } from '/kit/lib.js';
import { SCENE } from '/film/scene.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.5, N = 16;
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

// 主体所在平面上画面高 SPAN 米：机距怎么变，焦距就跟着怎么变
const SPAN = 2.05, FARD = 6.6, NEARD = 1.85;
const camDist = (t) => keys(t, [[0, FARD], [1.55, FARD], [3.55, NEARD, ease.glide]]);
const fovOf = (d) => (2 * Math.atan(SPAN / 2 / d) * 180) / Math.PI;
const AZ = 0.34, EL = 0.86, DIR = [Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)];
const AT = [0, 4.50, 0.0];
const BOARD = 4.0, SPLASH = [-1.88, 0, -1.75], FALL = 4.45, HIT = 5.33;

function state(t) {
  // 摇摇摆摆走到板尖
  const walk = seg(t, 0.1, 1.25, ease.glide), stepping = t < 1.25 ? Math.sin(walk * Math.PI * 7) * (1 - seg(t, 1.1, 1.25)) : 0;
  let pp = [0, BOARD + Math.abs(stepping) * 0.035, lerp(-1.05, 0.0, walk)];
  const peek = seg(t, 1.3, 1.6) * (1 - seg(t, 3.55, 3.85)), fear = seg(t, 2.0, 3.0, ease.move);
  const shiver = fear * (t < FALL ? Math.sin(t * 55) * 0.5 + Math.sin(t * 37) * 0.5 : 0);
  let lean = -0.16 * peek, roll = stepping * 0.13 + shiver * 0.018;
  let hnod = -0.20 * peek, hturn = 0, flap = 0.1 + Math.abs(stepping) * 0.3, wide = fear, beak = 0;
  // 看完扭头看镜头，再往后缩，脚下一滑
  const look = seg(t, 3.6, 3.95, ease.arrive);
  hturn = lerp(0, -0.42, look) * (1 - seg(t, 4.3, 4.45));
  hnod = lerp(hnod, 0.18, look);
  beak = keys(t, [[0, 0], [3.95, 0], [4.1, 0.7], [4.3, 0.3], [4.5, 1]]);
  const tip = seg(t, 4.12, FALL, ease.leave);
  lean = lerp(lean, -0.85, tip);
  pp[2] += 0.20 * tip; pp[1] -= 0.02 * tip;
  if (t > 4.1) flap = 0.9 + Math.sin(t * 38) * 0.75;
  let show = 1;
  if (t >= FALL) {
    // 掉下去：头朝下翻半圈，正好坐进泳圈
    const u = clamp((t - FALL) / (HIT - FALL));
    const y0 = BOARD - 0.02;
    pp = [lerp(0, SPLASH[0], Math.sin((u * Math.PI) / 2)), y0 + 0.9 * u - (y0 + 1.45) * u * u, lerp(0.2, SPLASH[2], u)];
    lean = lerp(-0.85, -6.283, ease.move(u)); roll = Math.sin(u * 6) * 0.25; hnod = 0; wide = 1; beak = 1;
  }
  if (t >= HIT) {
    // 从水里弹出来，套在泳圈里
    const up = seg(t, HIT + 0.22, HIT + 0.55, ease.arrive);
    const bob = Math.sin((t - HIT) * 9) * Math.exp(-(t - HIT) * 2.2);
    pp = [SPLASH[0], t < HIT + 0.22 ? -1.3 : lerp(-1.0, -0.30, up) + bob * 0.12, SPLASH[2]];
    lean = 0.08; roll = bob * 0.22; hturn = -0.3 * up; hnod = 0.55 * up; wide = 0; beak = t > HIT + 0.55 ? 0.6 + 0.3 * Math.sin((t - HIT) * 20) : 0.2;
    flap = 1.5 + Math.sin((t - HIT) * 16) * 0.35 * up;
    show = t < HIT + 0.22 ? 0 : 1;
  }
  const since = t - HIT;
  const rbob = since > 0 ? -Math.sin(since * 11) * 0.22 * Math.exp(-since * 3) : Math.sin(t * 1.7) * 0.012;
  const ring = [SPLASH[0] + (since > 0 ? 0 : Math.sin(t * 0.8) * 0.03), 0.07 + rbob, SPLASH[2]];
  const drops = new Float32Array(96); let n = 0;
  if (since > 0 && since < 0.95) {
    for (let i = 0; i < 24; i++) {
      const a = hash(i, 1) * 6.283, out = 0.35 + hash(i, 2) * 1.15, vy = 2.0 + hash(i, 3) * 3.6;
      const x = SPLASH[0] + Math.cos(a) * (0.45 + out * since), y = vy * since - 4.9 * since * since, z = SPLASH[2] + Math.sin(a) * (0.45 + out * since);
      const r = (0.055 + 0.09 * hash(i, 4)) * (1 - since / 0.95);
      if (y > -0.05 && r > 0.008) { drops.set([x, y, z, r], n * 4); n++; }
    }
  }
  return { pp: show ? pp : [0, -9, 0], yaw: 0, lean, roll, hturn, hnod, flap, wide, beak, ring, ringTilt: since > 0 ? Math.sin(since * 8) * 0.18 * Math.exp(-since * 2.5) : 0, rip: since > 0 ? 0.20 * Math.exp(-since * 1.1) : 0, ripT: Math.max(0, since), pShow: show, nDrop: n, drops };
}

let E;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '推拉变焦',
  shots: [{ id: 'A', from: 0, to: 6.5, what: '企鹅走到跳板尖一看，泳池突然变深；脚下一滑掉进泳圈', view: '全场', hero: '企鹅', cam: '推拉变焦', why: '主体不变，背景退远' }],
  events: [{ t: 1.55, what: '开始推拉变焦' }, { t: 3.55, what: '停在最深' }, { t: FALL, what: '掉下去' }, { t: HIT, what: '落进泳圈' }],
  async load() { E = engine(W, H, SCENE, { fps: FPS }); },
  draw(ctx, t) {
    E.shoot(ctx, t, (ts) => {
      const S = state(ts), { drops, ...vars } = S;
      // 掉下去时镜头跟着摆向泳圈，落定后再反向推拉回来：泳池收平，企鹅放大
      const follow = seg(ts, 4.5, 5.35), back = seg(ts, 5.55, 6.3, ease.glide);
      const d = lerp(camDist(ts), 4.3, back);
      // 落水那一下镜头轻震
      const q = ts > HIT ? Math.exp(-(ts - HIT) * 7) * 0.02 : 0;
      const base = mix(mix(AT, [-1.5, 3.7, -1.1], follow), [SPLASH[0], 0.42, SPLASH[2]], back);
      const at = [base[0] + Math.sin(ts * 57) * q, base[1] + Math.cos(ts * 71) * q, base[2]];
      const eye = at.map((v, i) => v + DIR[i] * d);
      return {
        eye, at, fov: fovOf(d), focus: at, aperture: 0.004, arrays: { drops },
        vars: { ...vars, sunD: norm([0.30, 0.86, 0.36]), sunC: [1.12, 1.08, 1.0], skyC: [0.60, 0.72, 0.84], gndC: [0.36, 0.52, 0.55] },
      };
    }, { n: N, ex: 0.86, vg: 0.32, sat: 1.1, shutter: 0.45 });
  },
};
