// 083 声画错切：堆雪人的孩子先听见汽笛（声音抢在画面前面），切到火车；切回孩子时汽笛和喘气声还在。
import { engine } from '/film/engine.js';
import { hash, seg, ease, keys, rng } from '/kit/lib.js';
import { SCENE } from '/film/scene.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.5, N = 16, TAU = Math.PI * 2;
const CUT1 = 2, CUT2 = 4, SND = [1.15, 6.25];
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const KID = [-0.42, 0, 0.35], MAN = [0.72, 0, 0.05];

// 雪地里的孩子、雪人
function yard(t) {
  const P = { kid: [...KID], yaw: 0.85, hy: -0.15, hp: 0, mouth: 0, eyes: 0, handL: [-0.36, 0.50, 0.10], handR: [0.36, 0.50, 0.10], squash: 0, carrot: [0, 0, 0], stuck: 1, hat: [MAN[0], 1.60, MAN[2], -0.12], hatSpin: 0, hatOnKid: 0 };
  const nose = [MAN[0] - 0.20, 1.37, MAN[2] + 0.13];
  if (t < CUT1) {
    const reach = keys(t, [[0, 0.25], [0.55, 0.0], [0.86, 1, ease.arrive], [1.05, 1], [1.32, 0.2, ease.move]]);
    P.handR = mix([0.20, 0.72, 0.34], [0.20, 1.08, 0.62], reach);
    P.handL = mix([-0.30, 0.55, 0.16], [-0.05, 0.80, 0.40], reach);
    P.yaw = 0.95; P.hy = -0.35; P.hp = 0.18 * reach;
    P.stuck = t > 0.86 ? 1 : 0;
    // 汽笛一响：一愣，扭头看画外
    const a = seg(t, 1.22, 1.45, ease.arrive);
    P.yaw = lerp(0.95, 0.15, seg(t, 1.3, 1.8, ease.move)); P.hy = lerp(-0.35, -0.95, a); P.hp = lerp(P.hp, 0.16, a);
    P.mouth = a; P.kid[1] = 0.10 * Math.sin(seg(t, 1.22, 1.55) * Math.PI);
    P.handL = mix(P.handL, [-0.46, 0.72, 0.05], a); P.handR = mix(P.handR, [0.46, 0.72, 0.05], a);
    P.carrot = P.stuck ? nose : null;
  } else {
    const u = t - CUT2, wave = Math.sin(u * 15);
    P.yaw = -0.15; P.hy = -0.85; P.hp = 0.12; P.mouth = 0.7;
    P.handL = [-0.55 - 0.13 * wave, 1.30 + 0.04 * Math.abs(wave), 0.08];
    P.handR = [0.40, 0.55, 0.12];
    P.kid[1] = 0.10 * Math.abs(Math.sin(u * 9)) * (1 - seg(t, 5.3, 5.6));
    P.carrot = nose;
    // 火车带起的风把雪人的帽子掀起来，翻着跟头扣到孩子头上
    const fly = seg(t, 5.14, 5.66);
    if (fly > 0) {
      const from = [MAN[0], 1.60, MAN[2]], to = [KID[0], 1.47, KID[2]];
      const p = mix(from, to, fly); p[1] += Math.sin(fly * Math.PI) * 0.32;
      P.hat = [...p, -0.12 - fly * TAU + 0.10 * fly]; P.hatOnKid = fly >= 1 ? 1 : 0;
    }
    const got = seg(t, 5.66, 5.82, ease.arrive);
    P.hy = lerp(P.hy, -0.05, got); P.hp = lerp(P.hp, -0.05, got); P.yaw = lerp(P.yaw, 0.05, got);
    P.squash = Math.exp(-Math.max(0, t - 5.66) * 9) * (t > 5.66 ? 1 : 0);
    P.eyes = t > 5.82 ? 1 : 0; P.mouth = lerp(0.7, 1, got);
    P.handL = mix(P.handL, [-0.30, 1.22, 0.22], seg(t, 5.74, 6.04, ease.move));
    P.handR = mix(P.handR, [0.30, 1.22, 0.22], seg(t, 5.74, 6.04, ease.move));
    if (t > 6.04) P.kid[1] = 0.05 * Math.abs(Math.sin((t - 6.04) * 11));
    if (P.hatOnKid) { P.hat = [P.kid[0], 1.47 + P.kid[1] - 0.05 * P.squash, P.kid[2], -0.02 + 0.06 * Math.sin((t - 5.66) * 18) * Math.exp(-(t - 5.66) * 4)]; }
  }
  return P;
}

// 火车：B 段从右后方开过来，C 段从孩子身后横着开过去
const RUN = norm([-0.80, 0, 0.60]);
const trainB = (t) => { const s = (t - CUT1) * 1.25; return { pos: [1.25 + RUN[0] * s, 0, -1.0 + RUN[2] * s], yaw: Math.atan2(-RUN[2], RUN[0]), dist: s, dir: RUN, speed: 1.25 }; };
const trainC = (t) => { const s = (t - CUT2) * 6.5; return { pos: [-9.75 + s, 0, -5.2], yaw: 0, dist: s, dir: [1, 0, 0], speed: 6.5 }; };
const train = (t) => (t < CUT2 ? trainB : trainC)(t);
const trainPoint = (T, l) => { const c = Math.cos(T.yaw), s = Math.sin(T.yaw); return [T.pos[0] + l[0] * c + l[2] * s, T.pos[1] + l[1], T.pos[2] - l[0] * s + l[2] * c]; };

// 蒸汽团：每一团都能从时间直接算出来
function steam(t) {
  if (t < CUT1) return { data: new Float32Array(160), n: 0, c: [0, -9, 0], r: 0.1 };
  const list = [];
  const emit = (from, step, life, make) => {
    for (let k = Math.floor((t - from) / step); k >= 0; k--) {
      const born = from + k * step, age = t - born; if (age > life) break;
      list.push(make(born, age, k));
    }
  };
  emit(t < CUT2 ? CUT1 - 1.5 : CUT2 - 1.2, t < CUT2 ? 0.13 : 0.075, 1.6, (born, age, k) => {
    const T = (t < CUT2 ? trainB : trainC)(born), c = trainPoint(T, [1.08, 1.98, 0]);
    return [c[0] - T.dir[0] * T.speed * age * 0.28 + 0.10 * (hash(k, 3) - 0.5) * age * 3, c[1] + 0.95 * age - 0.22 * age * age, c[2] - T.dir[2] * T.speed * age * 0.28 + 0.2 * (hash(k, 5) - 0.5) * age, (0.11 + 0.30 * Math.sqrt(age)) * (1 - seg(age, 1.1, 1.6))];
  });
  if (t >= CUT1 && t < 3.15) emit(CUT1 - 0.02, 0.055, 0.7, (born, age, k) => {
    if (born > 3.05) return [0, -9, 0, 0.001];
    const T = train(born), c = trainPoint(T, [-0.02, 1.72, 0.22]);
    return [c[0] + 0.22 * (hash(k, 9) - 0.5) * age * 4 - T.dir[0] * age * 0.3, c[1] + 2.0 * age - 0.8 * age * age, c[2] + 0.2 * (hash(k, 11) - 0.5) * age * 3, (0.05 + 0.24 * Math.sqrt(age)) * (1 - seg(age, 0.45, 0.7))];
  });
  const keep = list.filter((p) => p[3] > 0.01).slice(0, 40), data = new Float32Array(160);
  let lo = [99, 99, 99], hi = [-99, -99, -99];
  keep.forEach((p, i) => { data.set(p, i * 4); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[a] - p[3]); hi[a] = Math.max(hi[a], p[a] + p[3]); } });
  const c = lo.map((v, i) => (v + hi[i]) / 2);
  return { data, n: keep.length, c, r: keep.length ? Math.hypot(...hi.map((v, i) => v - c[i])) : 0.1 };
}

const CAM = { yard: { eye: [0.15, 1.50, 5.3], at: [0.12, 0.85, 0], fov: 28 }, rail: { eye: [-3.3, 1.35, 5.3], at: [-0.15, 1.05, -0.2], fov: 34 } };

let E, thumbs;
function scene(ctx, t, n) {
  const c = t < CUT1 ? [0, CUT1 - 1e-4] : t < CUT2 ? [CUT1, CUT2 - 1e-4] : [CUT2, DUR];
  E.shoot(ctx, t, (ts) => {
    const inTrain = ts >= CUT1 && ts < CUT2, P = yard(inTrain ? CUT1 - 0.01 : ts), T = ts < CUT1 ? { pos: [0, -20, 0], yaw: 0, dist: 0 } : train(ts), S = steam(ts);
    const cam = inTrain ? CAM.rail : CAM.yard;
    const push = inTrain ? seg(ts, CUT1, CUT2) : 0;
    return {
      eye: cam.eye, at: cam.at, fov: cam.fov - push * 1.5, focus: inTrain ? trainPoint(T, [1.2, 1.1, 0.3]) : [KID[0], 1.1, KID[2]], aperture: inTrain ? 0.02 : 0.032,
      arrays: { puffs: S.data },
      vars: {
        scn: inTrain ? 1 : 0, kp: P.kid, kyaw: P.yaw, hyaw: P.hy, hpit: P.hp, mouth: P.mouth, eyes: P.eyes, hL: P.handL, hR: P.handR, squash: P.squash,
        carrot: P.carrot || [0, 0, 0], stuck: P.carrot ? 1 : 0, hat: P.hat, hatKid: P.hatOnKid,
        tp: T.pos, tyaw: T.yaw, wh: T.dist / 0.36, trainOn: ts < CUT1 ? 0 : 1, nPuff: S.n, pc: S.c, pr: S.r,
        sunD: norm([-0.45, 0.72, 0.52]), sunC: [1.25, 1.14, 1.0], skyC: [0.62, 0.74, 0.98], gndC: [0.50, 0.54, 0.64],
      },
    };
  }, { n, lo: c[0], hi: c[1], ex: 0.80, vg: 0.28, sat: 1.12, shutter: 0.4 });
}

const FLAKES = rng(11);
const flakes = Array.from({ length: 70 }, () => [FLAKES() * W, FLAKES() * H, 2 + FLAKES() * 4, 40 + FLAKES() * 70, FLAKES() * 7]);
function snowfall(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [x, y, r, v, ph] of flakes) { const yy = (y + v * t) % H, xx = x + Math.sin(t * 1.6 + ph) * 18; ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.fill(); }
}

// 画面下方的两条轨：上面是三段画面，下面是火车声。声音比画面早到、晚走，一眼就看出来
const BX = 360, BW = 1200, VY = 940, VH = 64, AY = 1010, AH = 40;
const tx = (t) => BX + (t / DUR) * BW;
function ribbon(ctx, t) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,35,60,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(28,36,52,0.86)'; ctx.beginPath(); ctx.roundRect(BX - 16, VY - 14, BW + 32, AY + AH - VY + 26, 18); ctx.fill();
  ctx.shadowColor = 'transparent';
  [[0, CUT1, 0], [CUT1, CUT2, 1], [CUT2, DUR, 2]].forEach(([a, b, k]) => {
    const x = tx(a) + 3, w = tx(b) - tx(a) - 6, on = t >= a && t < b;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, VY, w, VH, 10); ctx.clip();
    const th = thumbs[k], h = (w * th.height) / th.width; ctx.drawImage(th, x, VY + VH / 2 - h * 0.52, w, h);
    if (!on) { ctx.fillStyle = 'rgba(20,28,44,0.45)'; ctx.fillRect(x, VY, w, VH); }
    ctx.restore();
    ctx.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = on ? 5 : 2; ctx.beginPath(); ctx.roundRect(x, VY, w, VH, 10); ctx.stroke();
  });
  const x0 = tx(SND[0]), x1 = tx(SND[1]);
  ctx.fillStyle = '#8a3b22'; ctx.beginPath(); ctx.roundRect(x0, AY, x1 - x0, AH, 10); ctx.fill();
  // 声波：和合成的汽笛、喘气声对得上
  for (let x = x0 + 8, i = 0; x < x1 - 6; x += 8, i++) {
    const s = ((x - BX) / BW) * DUR;
    const w = s >= 1.15 && s < 1.65 ? 0.8 : s >= 2 && s < 3.6 ? 1 : s >= 3.6 && s < 4.6 ? 0.75 * Math.exp(-(s - 3.6) * 1.2) + 0.25 : s >= 4 ? 0.25 + 0.2 * Math.exp(-(((s - 5.4) / 0.5) ** 2)) : 0.22;
    const a = Math.max(3, (AH - 10) * w * (0.55 + 0.45 * hash(i, 21)));
    ctx.fillStyle = s <= t ? '#ffd27a' : '#d9805a'; ctx.fillRect(x, AY + AH / 2 - a / 2, 4.5, a);
  }
  // 两处“伸出去”的部分描亮
  ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 4;
  for (const [a, b, cut] of [[SND[0], CUT1, CUT1], [CUT2, SND[1], CUT2]]) {
    const hot = t >= a && t <= b;
    ctx.globalAlpha = hot ? 1 : 0.55; ctx.beginPath(); ctx.roundRect(tx(a), AY - 3, tx(b) - tx(a), AH + 6, 10); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.moveTo(tx(cut), VY + VH); ctx.lineTo(tx(cut), AY); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx(t), VY - 8); ctx.lineTo(tx(t), AY + AH + 6); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(tx(t) - 11, VY - 16); ctx.lineTo(tx(t) + 11, VY - 16); ctx.lineTo(tx(t), VY - 2); ctx.fill();
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '声音跨过两个切点',
  shots: [
    { id: 'A', from: 0, to: 2, what: '孩子给雪人插上鼻子，听见画外汽笛，扭头', view: '全场', hero: '孩子，占画面高 62%', cam: '停', why: '声音先到' },
    { id: 'B', from: 2, to: 4, what: '蒸汽火车拉着汽笛开过来', view: '全场', hero: '火车头', cam: '慢推', why: '看见声源', carry: '汽笛声' },
    { id: 'C', from: 4, to: 6.5, what: '只听得见火车，孩子先挥手；火车从身后开过，帽子飞到孩子头上', view: '全场', hero: '孩子', cam: '停', why: '声音留到下一镜', carry: '汽笛和喘气声' },
  ],
  events: [{ t: 0.86, what: '插胡萝卜' }, { t: 1.15, what: '汽笛先响' }, { t: 2, what: '切到火车' }, { t: 4, what: '切回' }, { t: 5.66, what: '帽子扣头上' }],
  audio: { cues: [{ t: 0, file: 'assets/sound.wav', gain: 0 }] },
  async load() {
    E = engine(W, H, SCENE, { fps: FPS });
    thumbs = [1.6, 2.7, 5.95].map((t) => { const c = document.createElement('canvas'); c.width = W; c.height = H; scene(c.getContext('2d'), t, 6); const s = document.createElement('canvas'); s.width = 480; s.height = 270; s.getContext('2d').drawImage(c, 0, 0, 480, 270); return s; });
  },
  draw(ctx, t) {
    scene(ctx, t, N);
    snowfall(ctx, t);
    ribbon(ctx, t);
  },
};
