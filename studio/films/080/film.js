// 080 倒放与往返：弹珠撞倒多米诺，最后一张砸下跷板把糖豆抛起来；抛到最散的一帧原路倒回去。
import { engine } from '/film/engine.js';
import { clamp, hash, lerp } from '/kit/lib.js';
import { SCENE } from '/film/scene.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.25, TURN = DUR / 2, N = 16;
const TH = 0.11, HG = 0.70, PITCH = 0.34, G = 4.5;
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const story = (t) => (t <= TURN ? t : DUR - t); // 倒程用同一套时间，一帧不差地原路取回

// 多米诺沿一条 S 形线排开
const curve = (u) => [-1.85 + 3.0 * u, 0.30 + 0.52 * Math.sin(u * Math.PI * 1.75 + 0.35) * (1 - 0.35 * u)];
const DOM = (() => {
  const out = []; let [px, pz] = curve(0), run = 0;
  for (let i = 1; i <= 900; i++) {
    const u = i / 900, [x, z] = curve(u);
    run += Math.hypot(x - px, z - pz); px = x; pz = z;
    if (run >= PITCH || i === 1) { const [x2, z2] = curve(u + 0.001); out.push({ x, z, yaw: Math.atan2(z2 - z, x2 - x) }); run = 0; }
  }
  return out.slice(0, 24);
})();
const LAST = DOM.at(-1);
const DIR = [Math.cos(LAST.yaw), Math.sin(LAST.yaw)];
const SEE = [LAST.x + DIR[0] * 0.90, LAST.z + DIR[1] * 0.90];

// 倒下：每张碰到下一张时下一张才开始动
const T0 = 0.46;
const free = (u) => (u <= 0 ? 0 : 0.9 * u + 12 * u * u);
const LEAN0 = Math.asin((PITCH - TH) / HG);
const DT = (-0.9 + Math.sqrt(0.81 + 48 * LEAN0)) / 24;
const START = DOM.map((_, i) => T0 + i * DT);
const HIT = START.at(-1) + 0.278; // 最后一张拍到跷板高起的那一头
function tilts(s) {
  const a = DOM.map((_, i) => free(s - START[i]));
  const n = DOM.length;
  a[n - 1] = Math.min(a[n - 1], 1.18 + 0.27 * clamp((s - HIT) / 0.09)); // 跟着板头压下去
  for (let i = n - 2; i >= 0; i--) {
    const b = a[i + 1], lean = b + Math.asin(clamp((PITCH * Math.cos(b) - TH) / HG, -1, 1));
    a[i] = Math.min(a[i], lean);
  }
  return a;
}

// 糖豆：停在跷板远端的小圈里，被弹起后按抛物线飞
const HOME = Array.from({ length: 30 }, (_, i) => {
  const ring = i < 14 ? 0 : i < 24 ? 1 : 2, a = i * 2.4, r = [0.095, 0.055, 0.015][ring] * (0.7 + 0.5 * hash(i, 1));
  return [0.36 + Math.cos(a) * r, 0.19 + 0.085 + ring * 0.055, Math.sin(a) * r];
});
const VEL = HOME.map((_, i) => { const a = i * 2.39996, r = 0.25 + 0.95 * Math.sqrt(hash(i, 3)); return [Math.cos(a) * r * 0.85 - 0.3, 2.6 + 1.45 * hash(i, 4), Math.sin(a) * r * 0.9]; });
const toWorld = (x, y, z) => [SEE[0] + DIR[0] * x - DIR[1] * z, y, SEE[1] + DIR[1] * x + DIR[0] * z];
const leverAt = (s) => { const k = clamp((s - HIT) / 0.09); return lerp(-0.30, 0.34, k) - (s > HIT + 0.09 ? 0.04 * Math.abs(Math.sin((s - HIT - 0.09) * 22)) * Math.exp(-(s - HIT - 0.09) * 6) : 0); };

function beadsAt(s) {
  const data = new Float32Array(120), lo = [99, 99, 99], hi = [-99, -99, -99];
  const lev = leverAt(Math.min(s, HIT));
  HOME.forEach((h, i) => {
    // 板子翘起时豆子跟着抬，HIT+0.06 秒离板
    const rest = (lv) => { const c = Math.cos(lv), sn = Math.sin(lv); return [c * h[0] - sn * (h[1] - 0.19), 0.19 + sn * h[0] + c * (h[1] - 0.19), h[2]]; };
    let p = rest(s < HIT ? lev : leverAt(Math.min(s, HIT + 0.06)));
    const u = s - (HIT + 0.06) - hash(i, 7) * 0.03;
    if (u > 0) p = [p[0] + VEL[i][0] * u, Math.max(0.055, p[1] + VEL[i][1] * u - 0.5 * G * u * u), p[2] + VEL[i][2] * u];
    const w = toWorld(...p);
    data.set([...w, 0.052], i * 4);
    w.forEach((v, k) => { lo[k] = Math.min(lo[k], v - 0.052); hi[k] = Math.max(hi[k], v + 0.052); });
  });
  const c = lo.map((v, k) => (v + hi[k]) / 2);
  return { data, c, r: Math.hypot(...hi.map((v, k) => v - c[k])) };
}

function state(s) {
  const d0 = DOM[0], f = [Math.cos(d0.yaw), Math.sin(d0.yaw)];
  const k = clamp(s / T0);
  // 弹珠从左边滚来，撞上第一张后被弹回一点
  const back = s > T0 ? 0.16 * (1 - Math.exp(-(s - T0) * 4)) : 0;
  const dist = TH + 0.14 + (1 - (k * 1.6 - 0.6 * k * k)) * 1.0 + back;
  const marble = [d0.x - f[0] * dist, 0.14, d0.z - f[1] * dist];
  const a = tilts(s);
  const dom = new Float32Array(96);
  DOM.forEach((d, i) => dom.set([d.x, d.z, d.yaw, a[i]], i * 4));
  const b = beadsAt(s);
  return { arrays: { dom, bead: b.data }, vars: { nDom: DOM.length, marble, roll: dist * 7, lever: leverAt(s), see: SEE, seeDir: DIR, bc: b.c, br: b.r } };
}

function camera(s) {
  const k = clamp(s / TURN), e = k * k * (3 - 2 * k);
  const at = [lerp(-0.02, 0.18, e), lerp(0.34, 0.60, e), 0.0];
  return { eye: [at[0] - 0.25, lerp(2.3, 2.15, e), 4.85], at, fov: 34 };
}

let E;
function overlay(g, t) {
  const back = t > TURN, s = story(t);
  g.textBaseline = 'middle';
  g.font = '900 60px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const label = back ? '倒放' : '正放', col = back ? '#4fe3d0' : '#ffd27a';
  g.beginPath(); g.roundRect(825, 34, 270, 100, 50); g.fillStyle = col; g.fill();
  g.fillStyle = '#1a1014';
  const tri = (x, dir) => { g.beginPath(); g.moveTo(x, 62); g.lineTo(x + 34 * dir, 84); g.lineTo(x, 106); g.closePath(); g.fill(); };
  if (back) { tri(899, -1); tri(931, -1); } else tri(873, 1);
  g.fillText(label, 951, 86);
  // 时间条：播放头走到头再原路回来
  const x0 = 360, x1 = 1560, y = 1008, x = lerp(x0, x1, s / TURN);
  g.fillStyle = 'rgba(12,8,14,0.82)'; g.beginPath(); g.roundRect(x0 - 180, y - 40, x1 - x0 + 360, 80, 40); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  g.strokeStyle = col; g.beginPath(); if (back) { g.moveTo(x1, y); } else g.moveTo(x0, y); g.lineTo(x, y); g.stroke();
  for (let i = 0; i <= 24; i++) { const tx = lerp(x0, x1, i / 24); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(tx - 1.5, y + 14, 3, 12); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 20, 0, 6.283); g.fill();
  g.fillStyle = col; g.beginPath(); const d = back ? -1 : 1; g.moveTo(x + d * 30, y - 18); g.lineTo(x + d * 56, y); g.lineTo(x + d * 30, y + 18); g.fill();
  g.font = '700 36px "Noto Sans SC", "Microsoft YaHei", sans-serif'; g.fillStyle = '#fff';
  g.textAlign = 'center'; g.fillText('起点', x0 - 92, y); g.fillText('折返', x1 + 92, y); g.textAlign = 'left';
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '倒放与往返',
  shots: [{ id: 'A', from: 0, to: 6.25, what: '多米诺倒下、糖豆抛起，再原路收回', view: '全场', hero: '多米诺链和糖豆', cam: '正程轻推，倒程原路退回', why: '正反对照看因果' }],
  events: [{ t: T0, what: '弹珠撞第一张' }, { t: HIT, what: '跷板弹起糖豆' }, { t: TURN, what: '折返' }, { t: DUR - HIT, what: '糖豆收回' }, { t: DUR - T0, what: '弹珠退回' }],
  async load() { E = engine(W, H, SCENE, { fps: FPS }); },
  draw(ctx, t) {
    E.shoot(ctx, t, (ts) => {
      const s = story(ts), st = state(s), C = camera(s);
      return { ...C, focus: [C.at[0], 0.4, 0.15], aperture: 0.018, arrays: st.arrays, vars: { ...st.vars, sunD: norm([-0.55, 0.70, 0.46]), sunC: [2.0, 1.55, 1.05], skyC: [0.15, 0.17, 0.28], gndC: [0.09, 0.05, 0.035] } };
    }, { n: N, ex: 1.05, vg: 0.55, sat: 1.08, shutter: 0.4 });
    overlay(ctx, t);
  },
};
