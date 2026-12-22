// 机位：原地摇 → 并排跟 → 摇臂升过城墙
import { lens } from '/kit/gl.js';
import { keys, ease } from '/kit/lib.js';
import { mix, smoother, sub, norm, add, mul, dot } from './geo.js';
import { T_THROW, D0, V } from './dragon.js';

const PAN = [-2.2, 2.3, 10.6];   // 摇镜时机位钉在这里

// 跟拍时画面对准哪里：龙头放在画面右数三分之一，前面留给龙珠
const follow = (t) => {
  if (t < T_THROW) return -8 + V * t - 1.05;
  const u = Math.min(1.5, t - T_THROW); return D0 - 1.05 + V * u - (V / 3) * u * u;
};
export function camera(t) {
  const s = smoother(1.0, 2.3, t), x = PAN[0] + (follow(t) - PAN[0]) * s;
  const eye = [x, PAN[1], PAN[2]], look = [follow(t), 2.85, 0];
  const c = smoother(T_THROW + 0.05, 5.55, t);
  const e = mix(eye, [6.7, 10.6, 16.6], c), l = mix(look, [7.2, 3.55, -20], c);
  e[1] = eye[1] + (10.6 - eye[1]) * smoother(T_THROW - 0.05, 5.4, t);
  const dir = norm(sub(l, e)), focus = 10.6 + (17.5 - 10.6) * c;   // 清楚的地方始终在龙身上
  return { eye: e, at: add(e, mul(dir, focus)), fov: 35 + 10 * c, blur: 0.055 - 0.022 * c };
}
// 画面上的位置（0..1）落到 z = 某个值的竖直面上，和反过来
export function unproject(t, sx, sy, z) {
  const C = camera(t), L = lens(C.eye, C.at, C.fov), nx = (sx - 0.5) * (32 / 9), ny = (0.5 - sy) * 2;
  const d = add(add(mul(L.cZ, L.foc), mul(L.cX, nx)), mul(L.cY, ny));
  return add(C.eye, mul(d, (z - C.eye[2]) / d[2]));
}
export function project(t, p) {
  const C = camera(t), L = lens(C.eye, C.at, C.fov), d = sub(p, C.eye), k = L.foc / dot(d, L.cZ);
  return [0.5 + (dot(d, L.cX) * k * 9) / 32, 0.5 - (dot(d, L.cY) * k) / 2];
}
