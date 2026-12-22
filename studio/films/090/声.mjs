// 合成声音：球在木道上的滚动声、撞瓶的一串木头脆响加低频闷响、最后一只瓶晃动和倒地、招牌叮一声。时间和 film.js 里的 HIT / LAST / LAND / SIGN 一致
import fs from 'node:fs';
const R = 48000, DUR = 5.5, HIT = 2.45, LAST = 3.72, LAND = 4.08, SIGN = 4.25, N = Math.round(R * DUR);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const out = [new Float32Array(N), new Float32Array(N)];
const put = (t0, sec, fn, pan = 0) => { const a = Math.round(t0 * R), n = Math.round(sec * R); for (let i = 0; i < n && a + i < N; i++) { const v = fn(i / R); out[0][a + i] += v * Math.min(1, 1 - pan); out[1][a + i] += v * Math.min(1, 1 + pan); } };
// 一下木头磕碰：两三个衰减很快的共振加一点噪声头
const clack = (t, f, g, pan) => put(t, 0.25, (x) => g * (Math.sin(2 * Math.PI * f * x) * Math.exp(-x / 0.028) + 0.55 * Math.sin(2 * Math.PI * f * 2.31 * x) * Math.exp(-x / 0.012) + 0.3 * Math.sin(2 * Math.PI * f * 0.47 * x) * Math.exp(-x / 0.05) + (rnd() * 2 - 1) * Math.exp(-x / 0.003) * 0.8) * Math.min(1, x / 0.0006), pan);
// 滚动：低通噪声，跟着球的转速一下一下起伏
let lp = 0, lp2 = 0; put(0, HIT, (x) => { lp += (rnd() * 2 - 1 - lp) * 0.03; lp2 += (lp - lp2) * 0.08; const turn = 0.75 + 0.25 * Math.sin(2 * Math.PI * 3.2 * x); return lp2 * (1.5 + 0.9 * x / HIT) * turn * Math.min(1, x / 0.15); });
// 场馆底噪
let h = 0; put(0, DUR, (x) => { h += (rnd() * 2 - 1 - h) * 0.01; return h * 0.09 * Math.min(1, x / 0.2) * Math.min(1, (DUR - x) / 0.4); });
// 撞击
put(HIT, 0.7, (x) => 0.75 * Math.sin(2 * Math.PI * (48 * x + 2.6 * (1 - Math.exp(-x * 30)))) * Math.exp(-x / 0.13) * Math.min(1, x / 0.002));
clack(HIT, 780, 0.62, 0);
for (const [d, f, g] of [[0.02, 1040, 0.4], [0.045, 910, 0.42], [0.07, 1320, 0.34], [0.1, 690, 0.4], [0.13, 1180, 0.3], [0.19, 860, 0.3], [0.27, 1450, 0.2], [0.36, 750, 0.24], [0.45, 1010, 0.18], [0.55, 640, 0.2], [0.64, 1240, 0.12], [0.72, 820, 0.1]]) clack(HIT + d, f, g, rnd() * 1.2 - 0.6);
// 晃着的瓶子：底沿一下下点地
for (let t = HIT + 0.45, k = 0; t < LAST - 0.05; t += 0.285, k++) clack(t, 520 + (k % 2) * 60, 0.05 + 0.012 * k, -0.35);
clack(LAND, 820, 0.42, -0.35); clack(LAND + 0.11, 960, 0.2, -0.4); clack(LAND + 0.19, 900, 0.1, -0.4);
// 招牌
for (const [d, f] of [[0, 988], [0.14, 1319]]) put(SIGN + d, 1.0, (x) => 0.2 * (Math.sin(2 * Math.PI * f * x) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * x) * Math.exp(-x / 0.1)) * Math.exp(-x / 0.28) * Math.min(1, x / 0.003));
let peak = 0; for (const c of out) for (const v of c) peak = Math.max(peak, Math.abs(v));
const k = 0.89 / peak, b = Buffer.alloc(44 + N * 4);
b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) b.writeInt16LE(Math.round(out[c][i] * k * 32767), 44 + i * 4 + c * 2);
fs.writeFileSync(new URL('./assets/声.wav', import.meta.url), b);
console.log('峰值归一到 -1 dB，系数', k.toFixed(2));
