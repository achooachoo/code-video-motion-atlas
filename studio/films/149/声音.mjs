// 两步：① 合成一段框鼓（鼓心 8 下里低音与边击交错，尾音自然拖长）→ assets/drum.wav
// ② 只看这段波形，用频谱通量找起音、按高低频分出鼓心和鼓边 → assets/onsets.json。画面只认第 ② 步的结果。
import fs from 'node:fs';

const SR = 48000, DUR = 5.5, x = new Float32Array(Math.round(SR * DUR));
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
const HITS = [[0.5, 'D', 0.8], [1.12, 'D', 0.7], [1.72, 'T', 0.75], [2.34, 'D', 0.85], [2.8, 'T', 0.6], [3.06, 'T', 0.72], [3.68, 'D', 0.8], [4.34, 'D', 1.0]];
for (const [t0, kind, amp] of HITS) {
  const i0 = Math.round(t0 * SR), low = kind === 'D';
  const modes = low ? [[92, 1, 0.34], [146, 0.55, 0.22], [197, 0.34, 0.16], [212, 0.25, 0.13], [268, 0.18, 0.1]] : [[410, 0.5, 0.07], [655, 0.45, 0.055], [1130, 0.3, 0.04], [1760, 0.22, 0.03]];
  let lp = 0;
  for (let i = i0; i < x.length; i++) {
    const s = (i - i0) / SR; if (s > 2) break;
    let v = 0;
    for (const [f, a, d] of modes) v += a * Math.exp(-s / d) * Math.sin(2 * Math.PI * f * (s + (low ? 0.0012 * (1 - Math.exp(-s / 0.02)) : 0)));
    const n = rnd(); lp += (n - lp) * (low ? 0.25 : 0.7);
    v += (low ? 0.9 : 1.1) * lp * Math.exp(-s / (low ? 0.012 : 0.022));   // 鼓棒打在湿颜料上的一声
    v += 0.22 * (n - lp) * Math.exp(-s / 0.07) * (s > 0.004 ? 1 : 0);
    x[i] += v * amp * Math.min(1, s / 0.001);
  }
}
const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
for (let i = 0; i < x.length; i++) x[i] *= 0.89 / peak;
fs.mkdirSync(new URL('./assets/', import.meta.url), { recursive: true });
const w = Buffer.alloc(44 + x.length * 2);
w.write('RIFF', 0); w.writeUInt32LE(36 + x.length * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(x.length * 2, 40);
x.forEach((v, i) => w.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
fs.writeFileSync(new URL('./assets/drum.wav', import.meta.url), w);

// ── 起音分析 ──
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j |= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = (-2 * Math.PI) / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len >> 1; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + (len >> 1), tr = re[q] * c - im[q] * s, ti = re[q] * s + im[q] * c; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } }
}
const N = 1024, HOP = 240, mags = [];
for (let c = 0; c < x.length; c += HOP) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let k = 0; k < N; k++) re[k] = (x[c - N + HOP + k] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / N));
  fft(re, im);
  mags.push(Array.from({ length: N / 2 }, (_, k) => Math.log1p(20 * Math.hypot(re[k], im[k]))));
}
const flux = mags.map((m, i) => (i ? m.reduce((s, v, k) => s + Math.max(0, v - mags[i - 1][k]), 0) : 0));
const top = Math.max(...flux), onsets = [];
for (let i = 0; i < flux.length; i++) {
  const near = flux.slice(Math.max(0, i - 20), i + 20).sort((a, b) => a - b), med = near[near.length >> 1];
  if (flux[i] < med + 0.16 * top || flux[i] < Math.max(...flux.slice(Math.max(0, i - 6), i + 7))) continue;
  if (onsets.length && (i * HOP) / SR - onsets[onsets.length - 1].t < 0.06) continue;
  // 在峰值附近找第一个明显抬头的样点
  const c = i * HOP; let a = Math.max(0, c - 960), base = 0;
  for (let k = a - 480; k < a; k++) base = Math.max(base, Math.abs(x[k] || 0));
  while (a < c + HOP && Math.abs(x[a]) < base * 1.5 + 0.03) a++;
  let lo = 0, hi = 0, prev = 0, l = 0;
  for (let k = a; k < a + 1920; k++) { l += (x[k] - l) * 0.05; lo += l * l; hi += (x[k] - l) ** 2; }
  onsets.push({ t: Math.round((a / SR) * 1000) / 1000, low: lo > hi, strength: Math.round((flux[i] / top) * 100) / 100 });
}
fs.writeFileSync(new URL('./assets/onsets.json', import.meta.url), JSON.stringify(onsets));
console.log('合成', HITS.map((h) => h[0] + h[1]).join(' '));
console.log('检出', onsets.map((o) => o.t + (o.low ? 'D' : 'T')).join(' '));
