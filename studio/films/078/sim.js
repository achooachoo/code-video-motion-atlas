// 十个球瓶的刚体模拟：装载时一次算完，出片时按时间查表。只依赖时间，每次结果一样。
export const BALL_R = 0.109, SPEED = 8, DT = 1 / 600, S0 = 0.9, S1 = 4.2;
export const HEAD_Z = 9, GAP = 0.305, ROW = 0.264;
export const HOME = [];
for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) HOME.push([(i - r / 2) * GAP, HEAD_Z + r * ROW]);
export const LAST = 9;                                  // 右后角那只：晃几下才倒，单独编动作
const COM = 0.15, M = 1.5, I = 0.016, G = 9.8;
export const LANE_END = 9.98;                              // 球道到这里为止，后面是坑
// 脚下有多高：球道是 0，两边的沟低一点，过了尽头就是深坑（掉下去看不见）
const floorAt = (x, z) => (z > LANE_END ? -0.7 : Math.abs(x) > 0.53 ? -0.055 : 0);
const BALLS = [[0.05, 0.047], [0.115, 0.06], [0.19, 0.042], [0.25, 0.026], [0.32, 0.033]];   // 用几个球近似瓶身（高度，半径）
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function qrot(q, v) { const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2); return add(add(v, mul(t, q[3])), cross(u, t)); }
export const ballPos = (s) => {
  const after = Math.max(0, s - 1.1);
  return [0.085 - 0.012 * s - after * 0.12, BALL_R, -0.05 + SPEED * Math.min(s, 1.1) + SPEED * 0.82 * after];
};
export function simulate() {
  const P = HOME.map(([x, z]) => ({ c: [x, COM, z], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 0, 0], live: false }));
  const at = (p, h) => add(p.c, qrot(p.q, [0, h - COM, 0]));
  const vel = (p, r) => add(p.v, cross(p.w, r));
  const push = (p, r, J) => { p.v = add(p.v, mul(J, 1 / M)); p.w = add(p.w, mul(cross(r, J), 1 / I)); };
  const inv = (r, n) => 1 / M + dot(cross(r, n), cross(r, n)) / I;
  const frames = [], n = Math.round((S1 - S0) / DT);
  for (let k = 0; k <= n; k++) {
    const s = S0 + k * DT, bp = ballPos(s), bv = mul(sub(ballPos(s + DT), bp), 1 / DT);
    P.forEach((p, i) => {
      if (i === LAST) return;
      // 保龄球：又重又快，只推瓶子
      for (const [h, rad] of BALLS) {
        const c = at(p, h), d = sub(c, bp), dist = Math.hypot(...d), min = rad + BALL_R;
        if (dist < min && dist > 1e-6) {
          const nn = mul(d, 1 / dist), r = sub(sub(c, mul(nn, rad)), p.c), rv = dot(sub(vel(p, r), bv), nn);
          p.live = true;
          if (rv < 0) push(p, r, mul(add(nn, [0, 0.16, 0]), (-1.5 * rv) / inv(r, nn) * 0.72));
          p.c = add(p.c, mul(nn, (min - dist) * 0.5));
        }
      }
    });
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) {
      const a = P[i], b = P[j]; if ((!a.live && !b.live) || i === LAST || j === LAST) continue;
      if (Math.hypot(...sub(a.c, b.c)) > 0.5) continue;
      for (const [ha, ra] of BALLS) for (const [hb, rb] of BALLS) {
        const ca = at(a, ha), cb = at(b, hb), d = sub(cb, ca), dist = Math.hypot(...d), min = ra + rb;
        if (dist >= min || dist < 1e-6) continue;
        const nn = mul(d, 1 / dist), pa = sub(add(ca, mul(nn, ra)), a.c), pb = sub(sub(cb, mul(nn, rb)), b.c);
        const rv = dot(sub(vel(b, pb), vel(a, pa)), nn);
        a.live = b.live = true;
        if (rv < 0) { const J = (-1.7 * rv) / (inv(pa, nn) + inv(pb, nn)); push(a, pa, mul(nn, -J)); push(b, pb, mul(nn, J)); }
        const fix = (min - dist) * 0.2; a.c = sub(a.c, mul(nn, fix)); b.c = add(b.c, mul(nn, fix));
      }
    }
    P.forEach((p) => {
      if (!p.live) return;
      p.v[1] -= G * DT;
      p.c = add(p.c, mul(p.v, DT));
      const [wx, wy, wz] = p.w, [x, y, z, w] = p.q, h = DT / 2;
      const q = [x + h * (wx * w + wy * z - wz * y), y + h * (wy * w + wz * x - wx * z), z + h * (wz * w + wx * y - wy * x), w - h * (wx * x + wy * y + wz * z)];
      const len = Math.hypot(...q); p.q = q.map((v) => v / len);
      // 地面：瓶底一圈和瓶身几个球
      const pts = BALLS.map(([hh, rad]) => sub(at(p, hh), [0, rad, 0]));
      for (let a = 0; a < 6; a++) pts.push(add(p.c, qrot(p.q, [Math.cos(a * 1.047) * 0.028, -COM, Math.sin(a * 1.047) * 0.028])));
      let deep = 0;
      for (const c of pts) {
        const fl = floorAt(c[0], c[2]); if (c[1] >= fl || c[1] < fl - 0.08) continue; deep = Math.max(deep, fl - c[1]);
        const r = sub(c, p.c), v = vel(p, r); if (v[1] >= 0) continue;
        const jn = (-1.25 * v[1]) / inv(r, [0, 1, 0]) * 0.6; push(p, r, [0, jn, 0]);
        const vt = [v[0], 0, v[2]], sp = Math.hypot(...vt); if (sp > 1e-4) { const tn = mul(vt, -1 / sp); push(p, r, mul(tn, Math.min(0.35 * jn, sp / inv(r, tn) * 0.5))); }
      }
      p.c[1] += deep * 0.8;
      // 两侧挡板：瓶身任何一段都不许插进去
      for (const [hh, rad] of BALLS) {
        const c = at(p, hh), side = Math.sign(c[0]), over = Math.abs(c[0]) + rad - 0.672; if (over <= 0) continue;
        const r = sub([c[0] + side * rad, c[1], c[2]], p.c), out = vel(p, r)[0] * side;
        if (out > 0) push(p, r, [(-side * 1.2 * out) / inv(r, [1, 0, 0]), 0, 0]);
        p.c[0] -= side * over;
      }
      // 掉进坑里的不许再钻回球道底下
      if (p.c[1] < -0.06 && p.c[2] < LANE_END + 0.06) { p.c[2] = LANE_END + 0.06; p.v[2] = Math.abs(p.v[2]) * 0.2; }
      // 进了瓶坑就停住
      if (p.c[2] > 10.35) { p.v[2] *= -0.2; p.c[2] = 10.35; }
      if (Math.abs(p.c[0]) > 0.62) { p.v[0] *= -0.3; p.c[0] = Math.sign(p.c[0]) * 0.62; }
      p.w = mul(p.w, 1 - 0.5 * DT); p.v = mul(p.v, 1 - 0.15 * DT);
    });
    if (k % 3 === 0) frames.push(P.map((p) => ({ c: [...p.c], q: [...p.q] })));
  }
  return frames;
}
// 最后那只瓶：撞到一点，左右晃两下，才慢慢倒
export function lastPin(s) {
  const τ = s - 1.32, [x, z] = HOME[LAST];
  let a = 0;
  if (τ > 0 && s < 2.55) a = 0.23 * Math.sin(τ * 9.2) * (1 + τ * 0.22);
  else if (s >= 2.55) {
    const u = s - 2.55, tau = 2.55 - 1.32, a0 = -0.23 * Math.sin(tau * 9.2) * (1 + tau * 0.22), flat = Math.PI / 2 - 0.12;
    const hitU = (-0.9 + Math.sqrt(0.81 + 30 * (flat - a0))) / 15;                // 躺平的时刻
    a = -(u < hitU ? a0 + 0.9 * u + 7.5 * u * u : flat - Math.abs(Math.sin((u - hitU) * 15)) * Math.exp(-(u - hitU) * 7) * 0.12);
  }
  // 绕瓶底边缘转
  const q = [0, 0, -Math.sin(a / 2), Math.cos(a / 2)], edge = [Math.sign(a) * 0.028, 0, 0];
  return { c: add(add([x, 0, z], edge), qrot(q, sub([0, COM, 0], edge))), q };
}
