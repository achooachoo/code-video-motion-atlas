// 风、远雷、先导的噼啪、主闪的炸雷和滚雷、复闪、风向标吱呀、雨点；时刻全部读 cues.js
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { synth, sin } from './synth.mjs';
import * as C from './cues.js';
const { add, noise, rnd, write } = synth(C.DUR);
const wind = noise((t) => 500 + 350 * Math.sin(t * 1.7) + 200 * Math.sin(t * 4.1), 90); add(0, C.DUR, (t) => wind(t) * 2.2 * (0.75 + 0.25 * Math.sin(t * 2.3)), { gain: 0.2, pan: -0.3, verb: 0.05 });
const far = noise(170); add(0.12, 1.1, (t) => far(t) * 4 * Math.sin(Math.PI * t / 1.1) ** 2, { gain: 0.16, pan: 0.5, verb: 0.4 });
for (let i = 0; i < 26; i++) { const at = C.LEADER + (i / 26) * (C.STRIKE - C.LEADER) + rnd() * 0.008, n = noise(9000, 3000); add(at, 0.02, (t) => n(t) * 4 * Math.exp(-t / 0.0025), { gain: 0.08 + 0.2 * (i / 26), pan: rnd() * 0.5, verb: 0.2 }); }
const zap = noise(12000, 1500), crack = noise((t) => 9000 * Math.exp(-t * 7) + 250);
add(C.STRIKE, 0.25, (t) => zap(t) * 3.5 * Math.exp(-t / 0.035) * (t < 0.005 ? t / 0.005 : 1), { gain: 0.9, verb: 0.35 });
add(C.STRIKE + 0.015, 2.6, (t) => (crack(t) * 3.4 * Math.exp(-t / 0.2) * (1 + 0.6 * Math.sin(t * 90) * Math.exp(-t * 6)) + sin(1, 34 * t + 2.8 * (1 - Math.exp(-t * 14))) * Math.exp(-t / 0.45)) * Math.min(1, t * 800), { gain: 1.0, verb: 0.55 });
const roll = noise(260); add(C.STRIKE + 0.3, 2.9, (t) => roll(t) * 5 * Math.exp(-t / 0.9) * (0.55 + 0.45 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1))) * Math.min(1, t * 6), { gain: 0.4, verb: 0.4 });
const re = noise(8000, 1000); add(C.RESTRIKE, 0.9, (t) => (re(t) * 2.6 * Math.exp(-t / 0.06) + sin(1, 44 * t) * Math.exp(-t / 0.2)) * Math.min(1, t * 1500), { gain: 0.5, verb: 0.5 });
for (const at of [1.75, 2.12, 2.55, 3.1, 3.8]) add(at, 0.22, (t) => sin(1, 690 * t + 220 * t * t + 0.5 * Math.sin(t * 90) / 6.28) * Math.sin(Math.PI * t / 0.22) ** 2, { gain: 0.05, pan: 0.45, verb: 0.3 });
for (let i = 0; i < 900; i++) { const u = (i / 900) ** 0.6, at = C.RAIN + u * (C.DUR - C.RAIN), n = noise(7000, 2000); add(at, 0.012, (t) => n(t) * 3 * Math.exp(-t / 0.002), { gain: 0.035 + 0.1 * u * Math.abs(rnd()), pan: rnd(), verb: 0.15 }); }
const hiss = noise(6000, 1200); add(C.RAIN, C.DUR - C.RAIN, (t) => hiss(t) * Math.min(1, t / 1.6), { gain: 0.14, verb: 0.05 });
write(path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets/music.wav'), { peak: 0.93, drive: 0.9 });
