// 闷响、扬粉、木磨磕一下、玻璃瓶叮一声、鸡蛋轻碰；时刻全部读 cues.js
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { synth, sin } from './synth.mjs';
import * as C from './cues.js';
const { add, noise, rnd, write } = synth(C.DUR);
C.SLAMS.forEach((at, i) => {
  const n = noise(1400, 60); add(at, 0.9, (t) => (sin(1, 52 * t + 2.6 * (1 - Math.exp(-t * 24))) * Math.exp(-t / 0.16) + n(t) * 3.2 * Math.exp(-t / 0.035)) * Math.min(1, t * 1500), { gain: i ? 1 : 0.92, verb: 0.2 });
  const puff = noise((t) => 5200 * Math.exp(-t * 2.5) + 600, 500); add(at + 0.02, 1.1, (t) => puff(t) * 1.7 * Math.min(1, t * 14) * Math.exp(-t / 0.3), { gain: 0.32, verb: 0.25 });
  const wood = noise(3500, 700); add(C.hitAt(C.MILL, i), 0.5, (t) => (sin(430, t) * Math.exp(-t / 0.045) + sin(1130, t) * 0.5 * Math.exp(-t / 0.025) + wood(t) * Math.exp(-t / 0.008)) * Math.min(1, t * 2000), { gain: 0.55, pan: 0.45 });
  add(C.hitAt(C.MILL, i) + 0.2, 0.3, (t) => sin(400, t) * Math.exp(-t / 0.03) * Math.min(1, t * 2000), { gain: 0.25, pan: 0.45 });
  add(C.hitAt(C.BOTTLE, i), 1.4, (t) => (sin(1560, t) * Math.exp(-t / 0.3) + sin(2330, t) * 0.55 * Math.exp(-t / 0.2) + sin(3710, t) * 0.3 * Math.exp(-t / 0.1)) * Math.min(1, t * 3000), { gain: 0.42, pan: -0.7, verb: 0.4 });
  add(C.hitAt(C.BOTTLE, i) + 0.23, 0.8, (t) => (sin(1540, t) * Math.exp(-t / 0.14) + sin(2300, t) * 0.4 * Math.exp(-t / 0.08)) * Math.min(1, t * 3000), { gain: 0.2, pan: -0.7, verb: 0.4 });
  for (let k = 0; k < 4; k++) add(C.hitAt(C.SPOONS, i) + k * 0.055, 0.3, (t) => (sin(3100 + 260 * k, t) + sin(4800, t) * 0.4) * Math.exp(-t / 0.05) * Math.min(1, t * 3000), { gain: 0.14, pan: -0.3, verb: 0.3 });
  for (let k = 0; k < 3; k++) add(C.hitAt(C.EGGS, i) + k * 0.11, 0.2, (t) => sin(880 + 90 * k, t) * Math.exp(-t / 0.018) * Math.min(1, t * 2500), { gain: 0.3 - k * 0.07, pan: 0.75 });
});
// 抬手时的衣料声，加清晨窗外的鸟叫
for (const at of [0.1, 2.05]) { const s = noise(2600, 900); add(at, 0.6, (t) => s(t) * Math.sin(Math.PI * t / 0.6), { gain: 0.18 }); }
for (const at of [0.25, 1.95, 4.15, 4.55]) for (let k = 0; k < 3; k++) add(at + k * 0.11, 0.09, (t) => sin(1, 3600 * t + 7000 * t * t) * Math.sin(Math.PI * t / 0.09), { gain: 0.045, pan: -0.8, verb: 0.5 });
const room = noise(300); add(0, C.DUR, (t) => room(t) * 1.5, { gain: 0.04, verb: 0 });
write(path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets/music.wav'), { peak: 0.92, drive: 0.95 });
