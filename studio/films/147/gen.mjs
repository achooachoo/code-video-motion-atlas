// 147 的配乐：低音 → 中音 → 高音 → 合奏，全部在代码里合成。node gen.mjs → assets/sound.wav
import fs from 'node:fs';
const SR = 48000, DUR = 6.2, N = Math.round(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// 一个音：若干泛音，快起、指数衰减
function tone(t0, parts, gain, decay, attack = 0.006, pan = 0, len = decay * 5) {
  const a = Math.round(t0 * SR), n = Math.min(N - a, Math.round(len * SR));
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = Math.min(1, t / attack) * Math.exp(-t / decay) * Math.min(1, (len - t) / 0.03);
    let v = 0; for (const [f, g, d = 1] of parts) v += g * Math.exp(-t * (d - 1) / decay) * Math.sin(2 * Math.PI * f * t);
    v *= env * gain; L[a + i] += v * (1 - Math.max(0, pan)); R[a + i] += v * (1 + Math.min(0, pan));
  }
}
const bass = (t, f, g = 0.5) => { tone(t, [[f, 1], [f * 2, 0.35, 2], [f * 1.5, 0.18, 2]], g, 0.11, 0.004, -0.25); tone(t, [[f * 0.72, 1]], g * 0.7, 0.05, 0.002, -0.25); };
const mallet = (t, f, g = 0.3) => tone(t, [[f, 1], [f * 2.0, 0.18, 2], [f * 3.9, 0.08, 4]], g, 0.12, 0.004, 0);
const bell = (t, f, g = 0.2) => tone(t, [[f, 1], [f * 1.5, 0.45, 1.4], [f * 2.0, 0.2, 2]], g, 0.10, 0.002, 0.25);
function hat(t0, g = 0.16, d = 0.03) {
  const a = Math.round(t0 * SR); let p = 0, q = 0;
  for (let i = 0; i < SR * d * 5 && a + i < N; i++) { const w = rnd(), h = w - p; p = w; q = q * 0.35 + h * 0.65; const v = q * g * Math.exp(-i / SR / d); L[a + i] += v * 0.75; R[a + i] += v; }
}

// 0.38 低音
[[0.38, 98], [0.62, 98], [0.86, 73.4], [1.10, 98]].forEach(([t, f], i) => bass(t, f, i ? 0.5 : 0.62));
// 1.5 中音
[392, 494, 587, 494, 659, 587, 784].forEach((f, i) => mallet(1.5 + i * 0.14, f, 0.34));
// 2.63 高音
[2093, 2637, 3136, 2637, 3951, 3136, 4186].forEach((f, i) => { bell(2.63 + i * 0.14, f, 0.23); hat(2.63 + i * 0.14 + 0.07, 0.11); });
// 3.94 合奏：四拍齐奏，最后一下长音
for (let i = 0; i < 4; i++) {
  const t = 3.94 + i * 0.3;
  bass(t, i % 2 ? 73.4 : 98, 0.46);
  for (const f of [392, 494, 659]) mallet(t, f, 0.14);
  bell(t, [2093, 2349, 2637, 3136][i], 0.14); hat(t, 0.13); hat(t + 0.15, 0.08);
}
tone(5.14, [[98, 1], [196, 0.4], [392, 0.35], [494, 0.3], [587, 0.3], [784, 0.2], [2093, 0.12], [3136, 0.08]], 0.34, 0.26, 0.004, 0, 1.0);
hat(5.14, 0.2, 0.09);

let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const k = 0.86 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(clamp(L[i] * k, -1, 1) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(clamp(R[i] * k, -1, 1) * 32767), 46 + i * 4); }
fs.mkdirSync(new URL('./assets/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('./assets/sound.wav', import.meta.url), buf);
console.log('assets/sound.wav', DUR, '秒，峰值', peak.toFixed(2));
