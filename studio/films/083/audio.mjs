// 合成声音：雪地风声、汽笛、蒸汽机车的喘气声、帽子落下。写成 assets/sound.wav。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SR = 48000, DUR = 6.5, N = SR * DUR, L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
const clamp = (x) => Math.max(0, Math.min(1, x));
const add = (i, v, pan = 0) => { if (i >= 0 && i < N) { L[i] += v * (1 - pan * 0.6); R[i] += v * (1 + pan * 0.6); } };
// 风
let w1 = 0, w2 = 0;
for (let i = 0; i < N; i++) { const t = i / SR; w1 += 0.02 * (rnd() - w1); w2 += 0.02 * (w1 - w2); add(i, w2 * (0.35 + 0.12 * Math.sin(t * 2.1)) * (t > 2 && t < 4 ? 0.5 : 1)); }
// 汽笛：三个音叠成和弦，带一点气声；一短一长，长的那声拖到切回雪地以后
const toot = (a, len, rel, g, pan) => {
  let n1 = 0;
  for (let i = 0; i < (len + rel) * SR; i++) {
    const t = i / SR, env = clamp(t / 0.07) * (t < len ? 1 : Math.exp(-(t - len) / (rel * 0.3)));
    const bend = 1 - 0.035 * Math.exp(-t * 14), vib = 1 + 0.0025 * Math.sin(t * 34);
    let s = 0;
    for (const [f, k] of [[349, 1], [440, 0.85], [523, 0.7]]) { const p = 2 * Math.PI * f * bend * vib * t; s += k * (Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.14 * Math.sin(3 * p)); }
    n1 += 0.25 * (rnd() - n1);
    add(Math.round((a + t) * SR), (s * 0.09 + n1 * 0.10) * env * g, pan);
  }
};
toot(1.15, 0.38, 0.35, 1.25, -0.6);
toot(2.0, 1.6, 1.5, 1.55, 0.1);
// 喘气声：一下一下的低通噪声，越走越密；切回雪地以后变远变闷
for (let t = 1.55; t < 6.3; ) {
  const far = t < 2 ? 0.35 : t < 4 ? 1 : 0.45 + 0.5 * Math.exp(-(((t - 5.4) / 0.5) ** 2)), k = t < 2 ? 0.05 : t < 4 ? 0.20 : 0.10;
  let y = 0, y2 = 0;
  for (let i = 0; i < 0.19 * SR; i++) { const u = i / SR; y += k * (rnd() - y); y2 += k * 1.4 * (y - y2); add(Math.round((t + u) * SR), y2 * 2.2 * clamp(u / 0.012) * Math.exp(-u / 0.055) * far, t < 4 ? 0.2 : -0.6 + (t - 4) * 0.5); }
  t += t < 2.6 ? 0.27 : 0.215;
}
// 轮轨声
for (const t of [2.35, 2.52, 3.05, 3.22, 3.75, 3.92, 4.45, 4.62, 5.15, 5.32, 5.85, 6.02]) for (let i = 0; i < 0.08 * SR; i++) { const u = i / SR; add(Math.round((t + u) * SR), (Math.sin(2 * Math.PI * 190 * u) * 0.5 + rnd() * 0.35) * Math.exp(-u / 0.018) * (t < 4 ? 0.22 : 0.1)); }
// 胡萝卜插进雪里、帽子扣到头上
const thud = (t, f, g) => { for (let i = 0; i < 0.2 * SR; i++) { const u = i / SR; add(Math.round((t + u) * SR), (Math.sin(2 * Math.PI * f * u * (1 - u * 1.5)) + rnd() * 0.3 * Math.exp(-u / 0.008)) * Math.exp(-u / 0.04) * g); } };
thud(0.86, 150, 0.45); thud(5.66, 120, 0.6);
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const k = 0.8 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const f = Math.min(1, (N - i) / (0.15 * SR)); buf.writeInt16LE(Math.round(L[i] * k * f * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * k * f * 32767), 46 + i * 4); }
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'sound.wav'), buf);
console.log('ok');
