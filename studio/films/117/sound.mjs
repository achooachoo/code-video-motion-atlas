// 117 的声音：按模拟出来的落地时刻合成一整条音轨。用法：node sound.mjs，再出片
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), kit = pathToFileURL(path.join(here, '../../../guide/kit/')).href;
const tmp = path.join(os.tmpdir(), 'film117-sound.mjs');
fs.writeFileSync(tmp, fs.readFileSync(path.join(here, 'film.js'), 'utf8').replaceAll("from '/kit/", `from '${kit}`));
const F = await import(pathToFileURL(tmp).href);
const { hash } = await import(kit + 'lib.js');
fs.rmSync(tmp);

const sim = F.simulate(F.layout()), DUR = F.default.dur, R = 48000, n = Math.round(DUR * R), out = new Float64Array(n);
// 模拟时间换回画面时间（中间放过慢动作）
const real = (s) => { let a = 0, b = DUR + 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (F.simTime(m) < s) a = m; else b = m; } return a; };
let seed = 0;
const noise = () => hash(++seed, 3) * 2 - 1;
// 一段带通噪声：f、gain 是随时间变的函数
function band(at, len, f, q, gain) {
  let a = 0, b = 0; const s0 = Math.round(at * R);
  for (let i = 0; i < len * R; i++) {
    const t = i / R, g = 2 * Math.sin((Math.PI * Math.min(f(t), 10000)) / R); a += g * b; const h = noise() - a - b * q; b += g * h;
    const k = s0 + i; if (k >= 0 && k < n) out[k] += b * gain(t);
  }
}
function tone(at, len, f, gain) {
  let ph = 0; const s0 = Math.round(at * R);
  for (let i = 0; i < len * R; i++) { const t = i / R; ph += (2 * Math.PI * f(t)) / R; const k = s0 + i; if (k >= 0 && k < n) out[k] += Math.sin(ph) * gain(t); }
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
const HIT = 1.2;
band(0, DUR, (t) => 380 + 120 * Math.sin(t * 1.7), 1.4, (t) => 0.035 * (0.6 + 0.4 * Math.sin(t * 2.3)));       // 海声
band(0.3, 0.95, (t) => 160 + 620 * (t / 0.95) ** 2, 0.45, (t) => 0.22 * (t / 0.95) ** 2);                      // 铁球抡过来
tone(HIT, 1.1, (t) => 42 + 70 * Math.exp(-t * 18), (t) => 0.95 * env(t, 0.004, 0.24));                        // 闷响
band(HIT, 0.5, (t) => 1500 * Math.exp(-t * 5) + 300, 1.1, (t) => 0.8 * env(t, 0.002, 0.09));                   // 砖裂
band(HIT, 2.4, () => 190, 0.9, (t) => 0.3 * env(t, 0.12, 0.7));                                              // 塌下来的隆隆声
// 一块块砖落地：同一瞬间的只留最响的几下
const taken = [];
for (const h of [...sim.hits].sort((a, b) => b.v - a.v)) {
  const t = real(h.t); if (t > DUR - 0.1 || taken.filter((u) => Math.abs(u - t) < 0.03).length >= 2 || taken.length > 150) continue;
  taken.push(t);
  const k = hash(h.i, 5), loud = Math.min(1, h.v / 8), f = 520 + 1100 * k;
  band(t, 0.09, () => f, 0.22, (u) => 0.13 * loud * env(u, 0.001, 0.014));
  band(t, 0.12, () => 260 + 160 * k, 0.6, (u) => 0.22 * loud * env(u, 0.001, 0.03));
}
for (const s of sim.splash) { const t = real(s.t); if (t < DUR - 0.2) band(t, 0.45, (u) => 1800 - 1800 * u, 0.9, (u) => 0.09 * env(u, 0.015, 0.11)); }
band(3.4, 1.2, (t) => 220 + 500 * t, 0.9, (t) => 0.28 * Math.sin(Math.PI * Math.min(1, t / 1.2)) ** 2);         // 鲸鱼出水
band(4.25, 1.7, (t) => 3200 - 900 * t, 1.0, (t) => 0.3 * Math.min(1, t * 14) * Math.min(1, (1.7 - t) * 1.6));   // 喷水
tone(4.55, 1.3, (t) => 190 + 150 * Math.sin((Math.PI * t) / 1.3) + 4 * Math.sin(t * 34), (t) => 0.2 * Math.sin((Math.PI * t) / 1.3) ** 1.5);   // 叫一声
tone(4.55, 1.3, (t) => 2 * (190 + 150 * Math.sin((Math.PI * t) / 1.3)), (t) => 0.05 * Math.sin((Math.PI * t) / 1.3) ** 2);

const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0), buf = Buffer.alloc(44 + n * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
out.forEach((v, i) => buf.writeInt16LE(Math.round((v / peak) * 30000 * Math.min(1, (n - i) / (R * 0.25))), 44 + i * 2));
fs.mkdirSync(path.join(here, 'assets/sfx'), { recursive: true });
fs.writeFileSync(path.join(here, 'assets/sfx/track.wav'), buf);
console.log(`音轨 ${DUR} 秒，落地声 ${taken.length} 下，撞墙在 ${HIT} 秒`);
