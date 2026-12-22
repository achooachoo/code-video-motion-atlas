// 读 assets/原声.wav（播音员三句话：轻一点、响一点、再轻一点），
// 写出 assets/voice.wav（三句调成 轻、响、更轻，再整体放大到峰值 0.89）
// 和 assets/env.json（30 毫秒窗的 RMS，起 40 毫秒、落 150 毫秒，按全片最响处归一，每秒 480 点）。
import fs from 'node:fs';

const at = (f) => new URL('./assets/' + f, import.meta.url);
const buf = fs.readFileSync(at('原声.wav'));
let p = 12, sr = 48000, data;
while (p < buf.length) { const id = buf.toString('ascii', p, p + 4), n = buf.readUInt32LE(p + 4); if (id === 'fmt ') sr = buf.readUInt32LE(p + 12); if (id === 'data') data = buf.subarray(p + 8, Math.min(buf.length, p + 8 + n)); p += 8 + n + (n & 1); }
const x = Float32Array.from({ length: data.length >> 1 }, (_, i) => data.readInt16LE(i * 2) / 32768);
// 让轻重分明：第一句抬一点，第三句压下去（在句间静音处换增益）
for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] *= t < 1.6 ? 1.6 : t < 3.35 ? 1 : 0.3; }

const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0), k = 0.89 / peak;
const out = Buffer.alloc(44 + x.length * 2);
out.write('RIFF', 0); out.writeUInt32LE(36 + x.length * 2, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(sr, 24); out.writeUInt32LE(sr * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(x.length * 2, 40);
x.forEach((v, i) => out.writeInt16LE(Math.round(v * k * 32767), 44 + i * 2));
fs.writeFileSync(at('voice.wav'), out);

const HZ = 480, win = Math.round(sr * 0.03), env = [];
let e = 0;
for (let i = 0; i < Math.ceil((x.length / sr) * HZ); i++) {
  const c = Math.round((i / HZ) * sr); let s = 0;
  for (let j = c - (win >> 1); j < c + (win >> 1); j++) s += (x[j] || 0) ** 2;
  const r = Math.sqrt(s / win), tau = r > e ? 0.04 : 0.15;
  e += (r - e) * (1 - Math.exp(-1 / (HZ * tau)));
  env.push(e);
}
const max = Math.max(...env);
fs.writeFileSync(at('env.json'), JSON.stringify({ hz: HZ, env: env.map((v) => Math.round((v / max) * 1000) / 1000) }));
// 打印三句话的起止，方便配字幕
let on = false, from = 0;
env.forEach((v, i) => { const hi = v / max > (on ? 0.025 : 0.05); if (hi && !on) from = i / HZ; if (!hi && on) console.log(from.toFixed(2), (i / HZ).toFixed(2), Math.max(...env.slice(from * HZ, i)) / max); on = hi; });
