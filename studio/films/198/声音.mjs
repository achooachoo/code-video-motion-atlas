// 198 的声音：两弓琴音（165 Hz、298 Hz）和砂粒在板上跳动的沙沙声，全部代码合成。  node 声音.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = 48000, DUR = 6.2, out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets');
fs.mkdirSync(out, { recursive: true });
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const x = new Float32Array(Math.round(DUR * R));
const NOTES = [{ a: 0.7, b: 2.95, f: 165 }, { a: 3.35, b: 5.55, f: 298 }];
for (const { a, b, f } of NOTES) {
  let ph = 0, lp = 0, lp2 = 0;
  for (let i = Math.round(a * R); i < x.length; i++) {
    const t = i / R - a, len = b - a;
    const bow = Math.min(1, t / 0.14) * (t < len ? 1 : Math.exp(-(t - len) / 0.05));          // 弓在弦上
    const ring = Math.min(1, t / 0.25) * (t < len ? 1 : Math.exp(-(t - len) / 0.22));         // 板的余音
    if (ring < 0.001 && t > len) break;
    ph += (f * (1 + 0.0035 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, t))) / R;
    let s = 0; for (let k = 1; k <= 14; k++) s += (Math.sin(2 * Math.PI * k * ph) / k) * (k === 3 || k === 4 ? 1.5 : 1) * Math.exp(-k / 11);
    const n = rnd(); lp += 0.25 * (n - lp); lp2 += 0.04 * (lp - lp2);
    x[i] += s * 0.30 * bow * (1 + 0.06 * (lp2 * 6)) + (lp - lp2) * 0.09 * bow + Math.sin(2 * Math.PI * ph) * 0.20 * ring;
  }
  // 砂粒：开头跳得多，聚到节线上就渐渐稀了
  for (let k = 0; k < 2600; k++) {
    const t = a + 0.05 - Math.log(1 - (rnd() + 1) / 2 * 0.95) * 0.55; if (t > b + 0.15) continue;
    const at = Math.round(t * R), g = 0.05 + (rnd() + 1) * 0.05; let prev = 0;
    for (let i = 0; i < 90 && at + i < x.length; i++) { const n = rnd(); x[at + i] += (n - prev) * g * Math.exp(-i / 18); prev = n; }
  }
}
const p = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0), buf = Buffer.alloc(44 + x.length * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + x.length * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(x.length * 2, 40);
x.forEach((v, i) => buf.writeInt16LE(Math.round((v / p) * 23000), 44 + i * 2));
fs.writeFileSync(path.join(out, 'bow.wav'), buf);
console.log('好了：' + path.join(out, 'bow.wav'));
