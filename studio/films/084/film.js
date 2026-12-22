// 084 推轨与拉轨：定焦镜头沿木轨走进染坊院子，看白花布出缸变蓝，再退出来。
import { engine } from '/film/engine.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';
import { SCENE } from '/film/scene.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6, N = 18;
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const smooth = (x) => x * x * (3 - 2 * x);
const Y0 = 0.56, Y1 = 2.42, T0 = 0.9, T1 = 2.9, FOV = 34, FAR = 7.3, NEAR = 4.55;

// 机位离缸的距离：只走这一条直线，焦距不动
const dist = (t) => keys(t, [[0, FAR], [0.3, FAR], [2.6, NEAR, ease.move], [4.7, NEAR - 0.08], [5.9, FAR, ease.move]]);

// 橘猫。pawT 是猫身坐标里够到拴绳木橛的位置
const PEG = [1.47, 0.57, 0.21], CAT = [1.16, 0, 0.66], CS = 1.3;
const toCat = (w) => { const q = w.map((v, i) => (v - CAT[i]) / CS), c = Math.cos(-0.55), s = Math.sin(-0.55); return [c * q[0] - s * q[2], q[1], s * q[0] + c * q[2]]; };
const HIT = 0.9, NOSE_T = 4.0;
function state(t) {
  const k = smooth(seg(t, T0, T1)), poleY = lerp(Y0, Y1, k);
  const stoneY = 2.55 - (poleY - Y0) * 1.02;
  const paw = keys(t, [[0, 0], [0.45, 0], [0.7, 0.35, ease.move], [HIT, 1, ease.arrive], [1.02, 1], [1.4, 0, ease.move]]);
  // 猫先盯着木橛，再跟着布抬头，鼻子挨了一滴以后甩头
  const look = seg(t, 1.25, 2.6, ease.move);
  const shake = t > NOSE_T ? Math.sin((t - NOSE_T) * 34) * Math.exp(-(t - NOSE_T) * 4.5) : 0;
  const turn = seg(t, 4.18, 4.55, ease.move);
  const chead = lerp(0.0, 0.3, look) * (1 - turn) + 1.6 * turn + shake * 0.5;
  const cpitch = lerp(0.05, 0.42, look) * (1 - turn) + 0.05 * turn - (t > NOSE_T ? Math.exp(-(t - NOSE_T) * 6) * 0.22 : 0);
  // 甩出去的那一滴：从布的右下角飞到猫鼻子
  const fly = seg(t, 3.45, NOSE_T);
  const from = [0.57, 1.25, 0.05], to = [1.03, 0.66, 0.60];
  const drop = mix(from, to, fly); drop[1] += Math.sin(fly * Math.PI) * 0.55;
  const dropR = t > 3.45 && t < NOSE_T ? 0.045 : 0;
  const swing = 0.02 + 0.16 * Math.exp(-Math.pow((t - 3.15) / 0.6, 2));
  const liqAmp = keys(t, [[0, 0.15], [T0, 0.15], [1.4, 1.6], [3.2, 1.2], [5.5, 0.4]]);
  return { poleY, stoneY, tied: t < HIT ? 1 : 0, paw, pawT: toCat(PEG), chead, cpitch, nose: t >= NOSE_T ? 1 : 0, drop: dropR ? drop : [0, -5, 0], dropR: dropR || 0.001, swing, liqAmp };
}

let E;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '推轨与拉轨',
  shots: [{ id: 'A', from: 0, to: 6, what: '猫拍开绳结，花布出缸变蓝，镜头推近再拉远', view: '全场到中景', hero: '出缸的花布', cam: '推轨', why: '前景布从两边掠过' }],
  events: [{ t: HIT, what: '猫拍开绳头' }, { t: T1, what: '布升到顶' }, { t: NOSE_T, what: '靛水滴到猫鼻子' }],
  async load() { E = engine(W, H, SCENE, { fps: FPS }); },
  draw(ctx, t) {
    E.shoot(ctx, t, (ts) => {
      const d = dist(ts), k = (FAR - d) / (FAR - NEAR), eye = [0, 1.52 - 0.04 * k, d];
      return {
        eye, at: [0, 1.42 - 0.23 * k, 0], fov: FOV, focus: [0, 1.4, 0], aperture: 0.012,
        vars: { ...state(ts), sunD: norm([-0.52, 0.74, 0.43]), sunC: [1.62, 1.40, 1.08], skyC: [0.40, 0.52, 0.86], gndC: [0.50, 0.28, 0.14] },
      };
    }, { n: N, ex: 0.86, vg: 0.3, sat: 1.1, shutter: 0.42 });
  },
};
