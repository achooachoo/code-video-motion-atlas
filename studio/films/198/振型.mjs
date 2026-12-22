// 198 的振型：在小提琴琴面形状上解自由边界的拉普拉斯本征问题（薄板的示意近似，不是实测）。
// node 振型.mjs [预览.ppm]  → assets/modes.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OUTLINE } from './琴形.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
export const NX = 84, NY = 140, X0 = -0.315, X1 = 0.315, Y0 = -0.025, Y1 = 1.025, K = 14;
const dx = (X1 - X0) / NX, dy = (Y1 - Y0) / NY;
const inPoly = (x, y) => { let c = false; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const [a, b] = OUTLINE[i], [p, q] = OUTLINE[j]; if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };
const id = new Int32Array(NX * NY).fill(-1), cells = [];
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (inPoly(X0 + (i + 0.5) * dx, Y0 + (j + 0.5) * dy)) { id[j * NX + i] = cells.length; cells.push([i, j]); }
const n = cells.length, nb = cells.map(([i, j]) => [[i - 1, j, 1 / dx / dx], [i + 1, j, 1 / dx / dx], [i, j - 1, 1 / dy / dy], [i, j + 1, 1 / dy / dy]].filter(([a, b]) => a >= 0 && a < NX && b >= 0 && b < NY && id[b * NX + a] >= 0).map(([a, b, w]) => [id[b * NX + a], w]));
const SHIFT = 2;
const mul = (x, y) => { for (let k = 0; k < n; k++) { let s = SHIFT * x[k]; for (const [m, w] of nb[k]) s += w * (x[k] - x[m]); y[k] = s; } };
const dot = (a, b) => { let s = 0; for (let k = 0; k < n; k++) s += a[k] * b[k]; return s; };
function cg(b, x) {
  const r = new Float64Array(n), p = new Float64Array(n), q = new Float64Array(n); mul(x, q); for (let k = 0; k < n; k++) { r[k] = b[k] - q[k]; p[k] = r[k]; }
  let rr = dot(r, r); for (let it = 0; it < 400 && rr > 1e-14; it++) { mul(p, q); const a = rr / dot(p, q); for (let k = 0; k < n; k++) { x[k] += a * p[k]; r[k] -= a * q[k]; } const r2 = dot(r, r); for (let k = 0; k < n; k++) p[k] = r[k] + (r2 / rr) * p[k]; rr = r2; }
}
const ortho = (V) => { for (let i = 0; i < V.length; i++) { for (let j = 0; j < i; j++) { const d = dot(V[i], V[j]); for (let k = 0; k < n; k++) V[i][k] -= d * V[j][k]; } const l = Math.sqrt(dot(V[i], V[i])); for (let k = 0; k < n; k++) V[i][k] /= l; } };
let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
let V = Array.from({ length: K }, (_, i) => Float64Array.from({ length: n }, () => (i ? rnd() : 1))); ortho(V);
for (let it = 0; it < 30; it++) { V = V.map((v) => { const x = Float64Array.from(v); cg(v, x); return x; }); ortho(V); }
// Rayleigh–Ritz：在子空间里对角化
const AV = V.map((v) => { const y = new Float64Array(n); mul(v, y); return y; });
const M = V.map((v) => AV.map((av) => dot(v, av))), Q = V.map((_, i) => V.map((__, j) => +(i === j)));
for (let sweep = 0; sweep < 60; sweep++) for (let p = 0; p < K; p++) for (let q = p + 1; q < K; q++) {
  if (Math.abs(M[p][q]) < 1e-12) continue;
  const th = 0.5 * Math.atan2(2 * M[p][q], M[q][q] - M[p][p]), c = Math.cos(th), s = Math.sin(th);
  for (let k = 0; k < K; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - s * b; M[k][q] = s * a + c * b; const u = Q[k][p], w = Q[k][q]; Q[k][p] = c * u - s * w; Q[k][q] = s * u + c * w; }
  for (let k = 0; k < K; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - s * b; M[q][k] = s * a + c * b; }
}
const order = [...Array(K).keys()].sort((a, b) => M[a][a] - M[b][b]);
const modes = order.map((c) => { const f = new Float64Array(n); for (let i = 0; i < K; i++) for (let k = 0; k < n; k++) f[k] += Q[i][c] * V[i][k]; const top = f.reduce((a, v) => Math.max(a, Math.abs(v)), 0); return { lam: M[c][c] - SHIFT, f: f.map((v) => v / top) }; });
console.log(modes.map((m, i) => i + ':' + m.lam.toFixed(1)).join('  '));

const grid = (f) => { const g = new Array(NX * NY).fill(null); cells.forEach(([i, j], k) => (g[j * NX + i] = +f[k].toFixed(4))); return g; };
fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
fs.writeFileSync(path.join(dir, 'assets/modes.json'), JSON.stringify({ NX, NY, X0, X1, Y0, Y1, lam: modes.map((m) => m.lam), modes: modes.map((m) => grid(m.f)) }));
if (process.argv[2]) { // 节线预览：7 列 2 行
  const W = NX * 7, H = NY * 2, img = Buffer.alloc(W * H * 3, 40);
  modes.forEach((m, mi) => { const g = grid(m.f); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const v = g[j * NX + i]; if (v === null) continue; const c = Math.abs(v) < 0.07 ? 255 : v > 0 ? 120 : 90; img.fill(c, ((Math.floor(mi / 7) * NY + (NY - 1 - j)) * W + (mi % 7) * NX + i) * 3, ((Math.floor(mi / 7) * NY + (NY - 1 - j)) * W + (mi % 7) * NX + i) * 3 + 3); } });
  fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), img]));
}
