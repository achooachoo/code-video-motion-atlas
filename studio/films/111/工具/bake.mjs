// 用选中的那组参数重算一遍，把每个姿态存进 assets/sim.json。本片用的是：node 工具/bake.mjs 2603 1.0049 0.3405
import fs from 'node:fs';
import { simulate } from './sim.mjs';
import { params } from './search.mjs';
const [seed, bx, by] = process.argv.slice(2).map(Number), P = { ...params(seed), ...(bx ? { bellX: bx, bellY: by } : {}) }, r = simulate(P, 3.2), e = r.ev;
const hit = e.wake[0];
fs.writeFileSync(new URL('../assets/sim.json', import.meta.url), JSON.stringify({ seed, params: P, step: 1 / 300, bodies: r.n + 2, hit, wake: e.wake, bellT: e.bell && e.bell.t, pivot: r.pivot,
  frames: r.frames.map((f) => f.map((x) => Math.round(x * 1e5) / 1e5)) }));
console.log('seed', seed, 'wake', e.wake, 'bell', e.bell);
for (const c of r.cans) process.stdout.write(`${c.group}:${c.p.map((v) => v.toFixed(2)).join(',')}  `);
