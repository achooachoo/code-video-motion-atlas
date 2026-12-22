// 195 的声音：泡泡破的“啪”，后面几粒水珠落下的细响。全部代码合成。  node 声音.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = 48000, out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets');
fs.mkdirSync(out, { recursive: true });
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function wav(name, x, peak = 26000) {
  const p = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0), b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round((v / p) * peak), 44 + i * 2)); fs.writeFileSync(path.join(out, name), b);
}
// 啪：很短的气流噪声（膜一下子收走）+ 一记快速下滑的空腔音
const pop = new Float32Array(Math.round(0.6 * R));
let lp = 0, hp = 0;
for (let i = 0; i < pop.length; i++) {
  const t = i / R, n = rnd();
  lp += 0.45 * (n - lp); hp = lp - (hp * 0.2);
  const burst = hp * Math.min(1, t / 0.0006) * Math.exp(-t / 0.014);
  const body = Math.sin(2 * Math.PI * (180 * t + 620 * 0.022 * (1 - Math.exp(-t / 0.022)))) * Math.min(1, t / 0.001) * Math.exp(-t / 0.035);
  const tail = n * 0.08 * Math.exp(-t / 0.12) * Math.min(1, t / 0.02);
  pop[i] = burst * 1.4 + body * 0.9 + tail;
}
wav('pop.wav', pop);
// 细小水珠打在台面上
const drip = new Float32Array(Math.round(1.6 * R));
for (let k = 0; k < 16; k++) {
  const at = Math.round((0.05 + Math.pow((rnd() + 1) / 2, 1.4) * 1.25) * R), f = 1800 + (rnd() + 1) * 1400, a = 0.3 + (rnd() + 1) * 0.35;
  for (let i = 0; i < 0.04 * R && at + i < drip.length; i++) { const t = i / R; drip[at + i] += a * Math.sin(2 * Math.PI * (f * t + f * 6 * t * t)) * Math.min(1, t / 0.0008) * Math.exp(-t / 0.006); }
}
wav('drips.wav', drip, 14000);
console.log('好了：' + out);
