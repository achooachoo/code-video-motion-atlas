#!/usr/bin/env node
// 用代码合成常用音效：node kit/sfx.mjs 片子文件夹 → assets/sfx/*.wav
// lead 是从文件开头到“最响那一下”的秒数，写进 cues 的 lead，声音就会和画面对准
import fs from 'node:fs';
import path from 'node:path';
import { hash } from './lib.js';
const R = 48000, out = path.join(process.argv[2] || '.', 'assets/sfx'); fs.mkdirSync(out, { recursive: true });
const N = (i, s) => hash(i, s) * 2 - 1, env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
function band(x, f, q) {                                    // 会移动的带通：f(t) 赫兹
  let a = 0, b = 0; return x.map((v, i) => { const g = 2 * Math.sin((Math.PI * Math.min(f(i / R), 11000)) / R); a += g * b; const h = v - a - b * q; b += g * h; return b; });
}
const make = (sec, fn) => Float32Array.from({ length: Math.round(sec * R) }, (_, i) => fn(i / R, i));
const mixs = (...a) => make(Math.max(...a.map((x) => x.length)) / R, (_, i) => a.reduce((s, x) => s + (x[i] || 0), 0));
const noiseBand = (sec, f, q, e, s) => band(make(sec, (t, i) => N(i, s)), f, q).map((v, i) => v * e(i / R));
const S = {
  落下: mixs(make(0.5, (t) => Math.sin(2 * Math.PI * (52 * t + 3.2 * (1 - Math.exp(-t * 28)))) * env(t, 0.003, 0.1)), noiseBand(0.12, () => 900, 1.2, (t) => 0.5 * env(t, 0.001, 0.018), 1)),
  轻点: mixs(make(0.12, (t) => 0.7 * Math.sin(2 * Math.PI * 1150 * t) * env(t, 0.001, 0.014)), noiseBand(0.05, () => 3800, 0.6, (t) => 0.6 * env(t, 0.0005, 0.006), 2)),
  纸响: noiseBand(0.5, (t) => 2600 + 1500 * Math.sin(t * 21), 0.9, (t) => env(t, 0.03, 0.12) * (0.35 + 0.65 * hash(Math.floor(t * 130), 3)), 3),
  撕纸: noiseBand(0.7, (t) => 1500 + 3600 * t, 0.7, (t) => Math.min(1, t * 9) * Math.min(1, (0.7 - t) * 7) * (0.25 + 0.75 * hash(Math.floor(t * 260), 4)), 4),
  划过: noiseBand(0.7, (t) => 350 + 2100 * Math.exp(-(((t - 0.36) / 0.14) ** 2)), 0.5, (t) => Math.exp(-(((t - 0.36) / 0.13) ** 2)), 5),
  书写: noiseBand(0.45, () => 4300, 0.6, (t) => 0.6 * Math.min(1, (0.45 - t) * 12) * (0.2 + 0.8 * Math.abs(Math.sin(t * 34))), 6),
  水滴: make(0.35, (t) => Math.sin(2 * Math.PI * (430 * t + 900 * t * t * 2.2)) * env(t, 0.004, 0.055)),
  铃: make(2.2, (t) => [[1, 1, 0.7], [2.76, 0.45, 0.3], [5.4, 0.2, 0.13]].reduce((s, [k, a, d]) => s + a * Math.sin(2 * Math.PI * 660 * k * t) * env(t, 0.002, d), 0)),
  上升: noiseBand(1.4, (t) => 250 * 2 ** (t * 3), 0.35, (t) => (t / 1.4) ** 2.4 * Math.min(1, (1.4 - t) * 25), 7),
};
const lead = {};
for (const [k, x] of Object.entries(S)) {
  const p = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0), b = Buffer.alloc(44 + x.length * 2); let at = 0, top = 0; const w = 240;
  for (let i = 0; i + w < x.length; i += w) { let e = 0; for (let j = 0; j < w; j++) e += x[i + j] ** 2; if (e > top) { top = e; at = i / R; } }
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round((v / p) * 26000), 44 + i * 2)); fs.writeFileSync(path.join(out, k + '.wav'), b); lead[k] = +at.toFixed(3);
}
console.log('音效：' + out + '\nlead（秒）：' + JSON.stringify(lead));
