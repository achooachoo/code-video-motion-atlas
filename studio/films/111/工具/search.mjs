// 随机换投掷参数和摆位，挑一场“一环接一环、最后撞响铜铃”的碰撞
import fs from 'node:fs';
import { simulate } from './sim.mjs';
const [from = 0, count = 0] = process.argv.slice(2).map(Number);
const rnd = (s, k) => { const x = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const params = (s) => {
  const l = (k, a, b) => a + (b - a) * rnd(s, k);
  return { seed: s, speed: l(1, 4.2, 7.8), yh: l(2, 0.12, 0.34), y0: l(3, 0.12, 0.55), zoff: l(4, -0.02, 0.02), ballM: l(5, 0.3, 0.75),
    gap1: l(6, 0.32, 0.43), gap2: l(7, 0.36, 0.5), bellX: l(8, 1.0, 1.16), bellY: l(9, 0.22, 0.42), bellL: 0.45 };
};
const out = [];
if (count && process.argv[1].endsWith("search.mjs")) main();
function main() {
for (let s = from; s < from + count; s++) {
  const P = params(s), r = simulate(P, 2.2, { record: false }), e = r.ev;
  let score = 0;
  if (e.by[0] === 'ball') score += 1;
  if (e.by[1] === 0) score += 4; else if (e.by[1] !== null) score += 0.5;
  if (e.by[2] === 1) score += 4; else if (e.by[2] === 0) score += 2; else if (e.by[2] !== null) score += 0.5;
  if (!e.ballHit.has(1)) score += 1.5; if (!e.ballHit.has(2)) score += 1.5;
  const far = [0, 0, 0], tot = [0, 0, 0]; r.cans.forEach((c) => { tot[c.group]++; const up = Math.abs(1 - 2 * (c.q[1] ** 2 + c.q[3] ** 2)); if (up < 0.8 || c.p[1] < c.start[1] - 0.1) far[c.group]++; });
  const moved = far.reduce((a, b) => a + b, 0);
  score += far[0] / tot[0] * 1 + far[1] / tot[1] * 3 + far[2] / tot[2] * 9;
  if (e.bell) score += (typeof e.bell.by === 'number' ? 3 : 0.5) + Math.min(2, e.bell.v / 1.5) + (e.bell.by === 2 ? 1 : 0);
  out.push({ s, score: +score.toFixed(2), by: e.by, wake: e.wake.map((x) => x && +x.toFixed(2)), bell: e.bell && { t: +e.bell.t.toFixed(2), v: +e.bell.v.toFixed(2), by: e.bell.by }, ball: [...e.ballHit], moved, far });
}
out.sort((a, b) => b.score - a.score);
fs.writeFileSync(new URL(`./search-${from}.json`, import.meta.url), JSON.stringify(out));
console.log(out.slice(0, 6).map((x) => JSON.stringify(x)).join('\n'));
}
