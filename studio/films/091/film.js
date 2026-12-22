// 091 平摇、跟拍与摇臂：元宵夜的舞龙。镜头先原地摇着接住龙头，再并排跟拍，龙珠抛起时摇臂升过城墙，墙外满河灯火
import { stage } from './stage2.js';
import { norm } from './geo.js';
import { camera } from './cam.js';
import { dragon, T_THROW } from './dragon.js';
import { town, festival, fireworks, BURSTS, WATER } from './town.js';

const W = 1920, H = 1080, DUR = 7;
const DIR = norm([-0.45, 0.62, 0.66]);
export function light(t) {
  let flash = [0, 0, 0];
  for (const b of BURSTS) {
    const age = t - b.t; if (age < 0) continue;
    const k = 0.1 * Math.min(1, age * 14) * Math.exp(-age * 3.2), c = [1, 3, 5].map((i) => parseInt(b.col[0].slice(i, i + 2), 16) / 255);
    flash = flash.map((v, i) => v + c[i] * k);
  }
  return {
    dir: DIR, sun: [1.12, 0.78, 0.6], sky: [0.11, 0.15, 0.34].map((v, i) => v + flash[i] * 0.9), ground: [0.07, 0.045, 0.06],
    top: [0.006, 0.014, 0.055], bottom: [0.13, 0.085, 0.2], night: 1, fog: 0.0042, flash,
  };
}

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底',
  shots: [
    { id: '摇', from: 0, to: 1.5, what: '龙头从左边冲进来，机位不动，只转过去接住它', cam: '横移', why: '平摇', view: '主角', hero: '龙头和舞龙队' },
    { id: '跟', from: 1.5, to: T_THROW, what: '和龙并排走，龙头前面留着龙珠', cam: '跟随', why: '跟拍', view: '主角', hero: '灯龙', carry: '同一条龙' },
    { id: '升', from: T_THROW, to: DUR, what: '龙珠抛起，龙昂首去追，镜头跟着升过城墙，墙外是灯河和烟花', cam: '拉远', why: '摇臂揭景', view: '全场', hero: '昂起的龙和墙外的城', carry: '同一条龙、同一颗珠' },
  ],
  events: [{ t: 0.6, what: '龙头进画' }, { t: T_THROW, what: '龙珠抛起' }, { t: 4.35, what: '越过墙头，第一朵烟花' }],
  audio: null,
  async load() {
    S = stage(W, H, { radius: 28, center: [3, 1, -3], unit: 1, fps: 24, samples: 48, water: WATER, moon: [-0.34, 0.1, -1], wear: 0.1 });
    S.fixed(town); console.log('件数', S.count());
  },
  draw(ctx, t) {
    S.shoot(ctx, t, {
      cam: camera, light,
      moving: (t, a) => { dragon(t, a); festival(t, a); fireworks(t, a); },
      finish: { exposure: 1.04, bloom: 0.36, cut: 1.15, vignette: 0.55, grain: 0.012 },
    });
  },
};
