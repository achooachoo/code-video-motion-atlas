// 签名的中心笔迹。坐标是“设计像素”：u 向右，v 向下，基线约在 v=330，小写字母顶约 205，大写顶约 50。
// 每一笔是一串三次贝塞尔：[起点, [控1, 控2, 终点], ...]，书写顺序就是数组顺序。
export const LETTERS = [[292, 128],
  // L：顶上的环（向上、向左、绕下来）→ 斜着下行 → 左下小环 → 沿基线甩出去
  [[318, 92], [304, 48], [264, 48]], [[214, 48], [196, 100], [208, 156]], [[222, 218], [204, 292], [146, 326]],
  [[108, 350], [70, 334], [80, 310]], [[96, 278], [146, 288], [178, 312]], [[222, 346], [262, 344], [292, 318]],
  // i：上挑 → 下行 → 带出
  [[318, 296], [344, 250], [362, 207]], [[356, 244], [318, 312], [342, 328]], [[364, 342], [396, 308], [420, 266]],
  // n：两个拱
  [[432, 244], [446, 218], [454, 210]], [[462, 222], [440, 282], [424, 326]], [[446, 276], [492, 206], [524, 208]],
  [[562, 212], [516, 292], [516, 316]], [[516, 344], [556, 332], [578, 306]],
  // a：先到碗顶，逆时针绕一圈，再落竖，收尾上挑
  [[590, 262], [628, 214], [678, 214]], [[654, 202], [592, 210], [578, 268]], [[566, 318], [590, 340], [618, 328]],
  [[652, 312], [672, 254], [688, 210]], [[678, 246], [648, 314], [668, 328]], [[690, 344], [728, 318], [756, 282]],
];
export const UNDERLINE = [[84, 332],
  [[118, 408], [262, 402], [420, 388]], [[570, 374], [702, 366], [800, 350]], [[842, 342], [846, 308], [818, 310]],
];
export const DOT = [384, 146];                       // i 上的点
export const TAIL = [[384, 146], [[404, 170], [346, 178], [362, 208]]];   // 点落下后带出的一根细丝，把点和字连在一起

// 贝塞尔取点，再按弧长重取样
export function sample(path, step = 2) {
  const fine = [path[0]];
  let p0 = path[0];
  for (const [c1, c2, p3] of path.slice(1)) {
    for (let i = 1; i <= 60; i++) {
      const s = i / 60, r = 1 - s;
      fine.push([0, 1].map((k) => r * r * r * p0[k] + 3 * r * r * s * c1[k] + 3 * r * s * s * c2[k] + s * s * s * p3[k]));
    }
    p0 = p3;
  }
  const out = [fine[0]];
  let left = step;
  for (let i = 1; i < fine.length; i++) {
    let a = fine[i - 1]; const b = fine[i];
    let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (d >= left) {
      a = [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d];
      out.push(a); d -= left; left = step;
    }
    left -= d;
  }
  out.push(fine.at(-1));
  return out;
}

// 给一笔配上时间和笔压：下行（往观众这边拉）粗、上行细；拐弯处走得慢
export function penStroke(path, t0, t1, { thin = 5.2, thick = 11.5, turn = 2.6, taperIn = 30, taperOut = 40 } = {}) {
  const P = sample(path), n = P.length;
  const dir = P.map((_, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(n - 1, i + 2)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); });
  const curv = dir.map((d, i) => { if (!i) return 0; let x = d - dir[i - 1]; x = Math.atan2(Math.sin(x), Math.cos(x)); return Math.abs(x); });
  const blur = (a, w) => a.map((_, i) => { let s = 0, c = 0; for (let k = -w; k <= w; k++) { const j = i + k; if (j >= 0 && j < n) { s += a[j]; c++; } } return s / c; });
  const K = blur(curv, 5), down = blur(dir.map((d) => Math.max(0, Math.sin(d)) ** 1.4), 7);
  const cost = K.map((k) => 1 + turn * Math.min(1, k / 0.09));
  const acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + cost[i]);
  const L = (n - 1) * 2;
  return P.map((p, i) => {
    const s = i * 2, q = acc[i] / acc[n - 1];
    const e = q * 0.86 + (0.5 - Math.cos(Math.PI * q) / 2) * 0.14;      // 起笔收笔略缓
    let r = thin + (thick - thin) * Math.min(1, down[i] * 1.15);
    r *= Math.min(1, 0.55 + (0.45 * s) / taperIn) * Math.min(1, 0.45 + (0.55 * (L - s)) / taperOut);
    return { x: p[0], y: p[1], r, t: t0 + (t1 - t0) * e };
  });
}
