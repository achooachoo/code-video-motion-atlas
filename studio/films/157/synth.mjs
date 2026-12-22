// 本组有声条目共用的合成小工具（node 端）
import fs from 'node:fs';
import path from 'node:path';

export const R = 48000;
export function synth(dur) {
  const N = Math.round(dur * R), L = new Float32Array(N), Rr = new Float32Array(N), sl = new Float32Array(N), sr = new Float32Array(N);
  let seed = 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648 - 1);
  const add = (at, sec, fn, { gain = 1, pan = 0, verb = 0.2 } = {}) => {
    const a = Math.round(at * R), l = gain * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414, r = gain * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414;
    for (let i = 0; i < sec * R && a + i < N; i++) { if (a + i < 0) continue; const v = fn(i / R, i); L[a + i] += v * l; Rr[a + i] += v * r; sl[a + i] += v * l * verb; sr[a + i] += v * r * verb; }
  };
  // 一阶低通 / 高通过的噪声，f 可以随时间变
  const noise = (fLow, fHigh = 0) => { let a = 0, b = 0; return (t) => { const lo = typeof fLow === 'function' ? fLow(t) : fLow, k = 1 - Math.exp((-6.2832 * lo) / R); a += k * (rnd() - a); if (!fHigh) return a; const k2 = 1 - Math.exp((-6.2832 * fHigh) / R); b += k2 * (a - b); return a - b; }; };
  const reverb = (x, combs, fb) => {
    const out = new Float32Array(N);
    for (const d of combs) { const b = new Float32Array(d); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const y = b[p]; lp += 0.4 * (y - lp); b[p] = x[i] + lp * fb; p = (p + 1) % d; out[i] += y / combs.length; } }
    for (const d of [347, 113]) { const b = new Float32Array(d); let p = 0; for (let i = 0; i < N; i++) { const y = b[p], v = out[i] + y * 0.5; b[p] = v; p = (p + 1) % d; out[i] = y - 0.5 * v; } }
    return out;
  };
  const write = (file, { fb = 0.8, peak = 0.9, drive = 0.9 } = {}) => {
    const wl = reverb(sl, [1687, 1931, 2203, 2473], fb), wr = reverb(sr, [1733, 1999, 2251, 2537], fb); let top = 0;
    for (let i = 0; i < N; i++) { const f = Math.min(1, (N - i) / (0.2 * R)); L[i] = Math.tanh((L[i] + wl[i]) * drive) * f; Rr[i] = Math.tanh((Rr[i] + wr[i]) * drive) * f; top = Math.max(top, Math.abs(L[i]), Math.abs(Rr[i])); }
    const b = Buffer.alloc(44 + N * 4);
    b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
    for (let i = 0; i < N; i++) { b.writeInt16LE(Math.round((L[i] / top) * peak * 32000), 44 + i * 4); b.writeInt16LE(Math.round((Rr[i] / top) * peak * 32000), 46 + i * 4); }
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, b); console.log('写好 ' + file);
  };
  return { add, noise, rnd, write };
}
export const sin = (f, t) => Math.sin(6.283185307 * f * t);
