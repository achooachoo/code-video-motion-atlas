// 合成配乐：node make_audio.mjs → assets/music.wav。时间全部来自 cues.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cues.js';

const R = 48000, N = Math.round(C.DUR * R), L = new Float32Array(N), Rr = new Float32Array(N), sendL = new Float32Array(N), sendR = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648 - 1);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function add(at, sec, fn, { gain = 1, pan = 0, verb = 0.2 } = {}) {
  const a = Math.round(at * R), l = gain * Math.cos((pan + 1) * Math.PI / 4) * 1.414, r = gain * Math.sin((pan + 1) * Math.PI / 4) * 1.414;
  for (let i = 0; i < sec * R && a + i < N; i++) { if (a + i < 0) continue; const v = fn(i / R, i); L[a + i] += v * l; Rr[a + i] += v * r; sendL[a + i] += v * l * verb; sendR[a + i] += v * r * verb; }
}
const bell = (f) => (t) => Math.min(1, t * 900) * [[1, 1, 0.75], [2.0, 0.28, 0.4], [3.0, 0.3, 0.22], [4.2, 0.18, 0.09], [6.8, 0.08, 0.04]].reduce((s, [k, a, d]) => s + a * Math.sin(2 * Math.PI * f * k * t) * Math.exp(-t / d), 0);
const bass = (f) => (t) => Math.min(1, t * 160) * Math.exp(-t / 0.55) * (Math.sin(2 * Math.PI * f * t) + 0.55 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 5) + 0.3 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 9) + 0.25 * Math.sin(8 * Math.PI * f * t) * Math.exp(-t * 14));
const kick = (t) => Math.sin(2 * Math.PI * (48 * t + 3.4 * (1 - Math.exp(-t * 30)))) * Math.min(1, t * 2000) * Math.exp(-t / 0.16) + (t < 0.008 ? rnd() * 0.5 * (1 - t / 0.008) : 0);
const hp = () => { let p = 0; return (v) => { const o = v - p; p = v; return o; }; };
const snare = () => { const h = hp(); return (t) => h(rnd()) * 0.7 * Math.exp(-t / 0.09) + Math.sin(2 * Math.PI * 190 * t) * 0.6 * Math.exp(-t / 0.06); };
const hat = () => { const h = hp(), h2 = hp(); return (t) => h2(h(rnd())) * 0.35 * Math.exp(-t / 0.035); };
const crash = () => { const h = hp(); return (t) => Math.min(1, t * 700) * h(rnd()) * 0.55 * Math.exp(-t / 0.62) * (0.8 + 0.2 * Math.sin(t * 61)); };
const tom = (f) => (t) => Math.sin(2 * Math.PI * (f * t + 2 * (1 - Math.exp(-t * 22)))) * Math.exp(-t / 0.11) * Math.min(1, t * 1500);
const pad = (m, sec) => (t) => Math.min(1, t * 3) * Math.min(1, (sec - t) * 5) * [-0.08, 0.07].reduce((s, d) => s + [1, 2, 3].reduce((q, k) => q + Math.sin(2 * Math.PI * hz(m + d) * k * t) / (k * k), 0), 0) * 0.5;

// 硬币：抛起一声轻响，入水一声“叮咚”
add(0.04, 0.25, (t) => Math.sin(2 * Math.PI * 3150 * t) * Math.exp(-t / 0.05) + 0.5 * Math.sin(2 * Math.PI * 4720 * t) * Math.exp(-t / 0.03), { gain: 0.13, pan: -0.5 });
add(C.COIN, 0.3, (t) => Math.sin(2 * Math.PI * (520 * t + 1800 * t * t)) * Math.exp(-t / 0.05) * Math.min(1, t * 600), { gain: 0.3 });
// 独奏
for (const [t, m] of C.SOLO) add(t, 1.6, bell(hz(m)), { gain: 0.24, pan: 0.05, verb: 0.55 });
// 低音：进来时加一层和弦铺底
for (const [t, m] of C.BASS) add(t, 0.95, bass(hz(m)), { gain: t < C.DRUM_IN ? 0.42 : 0.36, verb: 0.04 });
for (const [t, ms, sec] of [[2.5, [50, 57, 66], 1.0], [3.5, [47, 54, 62], 0.72], [4.5, [50, 57, 66, 69], 1.0], [5.5, [43, 55, 62, 71], 1.0]]) for (const [i, m] of ms.entries()) add(t, sec, pad(m, sec), { gain: 0.055, pan: i % 2 ? 0.45 : -0.45, verb: 0.4 });
// 鼓组
for (const t of C.KICK) add(t, 0.6, kick, { gain: 0.78, verb: 0.05 });
for (const t of C.SNARE) add(t, 0.4, snare(), { gain: 0.4, verb: 0.3 });
for (const t of C.HAT) add(t, 0.15, hat(), { gain: 0.45, pan: 0.35 });
C.TOM.forEach((t, i) => add(t, 0.35, tom(i % 2 ? 110 : 150), { gain: 0.3 + 0.05 * i, pan: i % 2 ? 0.3 : -0.3 }));
for (const t of [C.DRUM_IN, C.FINAL]) add(t, 2.2, crash(), { gain: 0.36, verb: 0.3 });
for (const [t, m] of C.LEAD) add(t, 1.2, bell(hz(m)), { gain: 0.14, pan: -0.15, verb: 0.55 });
for (const [i, m] of [62, 66, 69, 74].entries()) add(C.FINAL, 1.0, (t) => Math.min(1, t * 200) * Math.exp(-t / 0.55) * [1, 2, 3, 4].reduce((q, k) => q + Math.sin(2 * Math.PI * hz(m) * k * t * (1 + 0.001 * i)) / (k * k), 0), { gain: 0.13, pan: i / 2 - 0.75, verb: 0.5 });
// 水声：跟着喷水的段落变大
const water = (from, to, g0, g1) => { let a = 0, b = 0; add(from, to - from, (t) => { a += 0.35 * (rnd() - a); b += 0.04 * (a - b); const u = t / (to - from); return (a - b) * Math.min(1, t * 6) * Math.min(1, (to - from - t) * 6) * (g0 + (g1 - g0) * u) * (0.85 + 0.15 * Math.sin(t * 19)); }, { verb: 0.15 }); };
water(0.55, C.BASS_IN + 0.1, 0.05, 0.08); water(C.BASS_IN, C.HUSH + 0.15, 0.13, 0.2); water(C.DRUM_IN, C.FINAL + 0.2, 0.55, 0.7); water(C.FINAL, C.DUR, 0.6, 0.02);

// 混响：几组梳状 + 全通
function reverb(x, combs) {
  const out = new Float32Array(N);
  for (const d of combs) { const b = new Float32Array(d); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const y = b[p]; lp += 0.45 * (y - lp); b[p] = x[i] + lp * 0.8; p = (p + 1) % d; out[i] += y / combs.length; } }
  for (const d of [347, 113]) { const b = new Float32Array(d); let p = 0; for (let i = 0; i < N; i++) { const y = b[p], v = out[i] + y * 0.5; b[p] = v; p = (p + 1) % d; out[i] = y - 0.5 * v; } }
  return out;
}
const wl = reverb(sendL, [1687, 1931, 2203, 2473]), wr = reverb(sendR, [1733, 1999, 2251, 2537]);
// 段落的响度台阶：独奏轻、低音进来大一号、高潮前收住、鼓进来最满。画面一层层加，声音也一层层加
const STEP = [[0, 0.3], [C.BASS_IN - 0.02, 0.3], [C.BASS_IN, 0.5], [C.HUSH, 0.5], [C.HUSH + 0.15, 0.2], [C.DRUM_IN - 0.01, 0.2], [C.DRUM_IN, 0.95], [C.FINAL - 0.01, 0.95], [C.FINAL, 1.12], [C.DUR, 1.12]];
const step = (t) => { let i = 1; while (i < STEP.length - 1 && STEP[i][0] < t) i++; const [a, x] = STEP[i - 1], [b, y] = STEP[i]; return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a))); };
let peak = 0;
for (let i = 0; i < N; i++) { const k = step(i / R); L[i] = (L[i] + wl[i]) * k; Rr[i] = (Rr[i] + wr[i]) * k; const f = Math.min(1, (N - i) / (0.25 * R)); L[i] = Math.tanh(L[i] * 0.85) * f; Rr[i] = Math.tanh(Rr[i] * 0.85) * f; peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i])); }
const b = Buffer.alloc(44 + N * 4);
b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { b.writeInt16LE(Math.round((L[i] / peak) * 29000), 44 + i * 4); b.writeInt16LE(Math.round((Rr[i] / peak) * 29000), 46 + i * 4); }
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'music.wav'), b);
console.log('写好 assets/music.wav，峰值', peak.toFixed(2));
