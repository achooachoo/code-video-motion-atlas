// 合成声音 → assets/sound.wav：松扣轻响、落牌“咔嗒”、瓢虫振翅、停稳收翅。
import fs from 'node:fs';
import { DUR, FLAP, TAKEOFF, LAND, SHUT } from './timing.js';
const SR = 48000, N = Math.round(DUR * SR), a = new Float32Array(N);
let s = 12345; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648) * 2 - 1;
const add = (t0, len, f) => { const i0 = Math.round(t0 * SR); for (let i = 0; i < len * SR && i0 + i < N; i++) a[i0 + i] += f(i / SR); };
// 一声机械落点：一下极短的宽带撞击，加两个木盒子的共振，再跟一下几毫秒后的回弹
function clack(t, g, low) {
  let hp = 0, last = 0;
  const hit = (at, k) => add(at, 0.16, (x) => { const n = rnd(); hp = 0.72 * (hp + n - last); last = n;
    return k * g * (hp * Math.exp(-x * 420) * 0.9 + Math.sin(6.2832 * low * x) * Math.exp(-x * 55) * 0.55 + Math.sin(6.2832 * 2310 * x) * Math.exp(-x * 140) * 0.22 + Math.sin(6.2832 * 910 * x) * Math.exp(-x * 80) * 0.25); });
  hit(t, 1); hit(t + 0.052, 0.22);
}
[3, 2, 1, 0].forEach((c, k) => {
  clack(FLAP[c].start - 0.01, 0.13, 420);                                  // 松扣
  clack(FLAP[c].start + FLAP[c].dur, c === 0 ? 0.82 : 0.6, c === 0 ? 150 : 205 - k * 9);
});
// 振翅：低频脉冲调制的嗡声，起飞时扬起，停稳时收掉；离得近响一点
let lp = 0, ph = 0;
add(TAKEOFF, LAND - TAKEOFF + 0.06, (x) => {
  const t = TAKEOFF + x, env = Math.min(1, x / 0.09) * Math.min(1, Math.max(0, (LAND + 0.05 - t) / 0.18)), f = 118 + 14 * Math.sin(x * 7.3) + 26 * Math.exp(-x * 5);
  ph += f / SR; const saw = 2 * (ph % 1) - 1; lp += 0.11 * (saw + rnd() * 0.35 - lp);
  return lp * env * (0.085 + 0.03 * Math.sin(x * 4.1 + 1)) * (0.55 + 0.45 * Math.abs(Math.sin(3.1416 * ph)));
});
clack(LAND, 0.07, 700); clack(SHUT, 0.09, 950);
// 屋里极轻的底噪，免得静得发死
let r = 0; add(0, DUR, (x) => { r += 0.015 * (rnd() - r); return r * 0.02 * Math.min(1, x / 0.2) * Math.min(1, (DUR - x) / 0.4); });
let peak = 0; for (const v of a) peak = Math.max(peak, Math.abs(v));
const b = Buffer.alloc(44 + N * 2);
b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
a.forEach((v, i) => b.writeInt16LE(Math.round((v / peak) * 0.89 * 32767), 44 + i * 2));
fs.writeFileSync(new URL('./assets/sound.wav', import.meta.url), b);
console.log('assets/sound.wav，原始峰值', peak.toFixed(2));
