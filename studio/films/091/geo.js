// 向量、朝向和几种按两点摆件的写法
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => mul(a, 1 / (len(a) || 1));
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mix = (a, b, p) => add(mul(a, 1 - p), mul(b, p));
export const smooth = (a, b, x) => { const p = Math.min(1, Math.max(0, (x - a) / (b - a))); return p * p * (3 - 2 * p); };
export const smoother = (a, b, x) => { const p = Math.min(1, Math.max(0, (x - a) / (b - a))); return p * p * p * (p * (p * 6 - 15) + 10); };
// f、u、r 三个方向上走多远
export const at = (o, F, U, R, f, u = 0, r = 0) => [o[0] + F[0] * f + U[0] * u + R[0] * r, o[1] + F[1] * f + U[1] * u + R[1] * r, o[2] + F[2] * f + U[2] * u + R[2] * r];

// 件的 x 轴朝 X、y 轴尽量朝 Y
export function quat(X, Y) {
  X = norm(X); const Z = norm(cross(X, Y)); Y = cross(Z, X);
  const m00 = X[0], m10 = X[1], m20 = X[2], m01 = Y[0], m11 = Y[1], m21 = Y[2], m02 = Z[0], m12 = Z[1], m22 = Z[2], tr = m00 + m11 + m22;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
}
// 中心在 c 的件
export const put = (a, kind, c, w, h, d, color, o) => a[kind](c[0], c[1] - h / 2, c[2], w, h, d, color, o);
export const orient = (a, kind, c, w, h, d, color, X, Y, o = {}) => put(a, kind, c, w, h, d, color, { ...o, q: quat(X, Y) });
// 从 p 到 q 的一根棍（y 轴沿着它）；top: 0 就是尖锥
export function rod(a, p, q, thick, color, o = {}, kind = 'tube', thick2 = thick) {
  const v = sub(q, p), Y = norm(v), X = norm(cross(Y, Math.abs(Y[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1]));
  put(a, kind, mix(p, q, 0.5), thick, len(v), thick2, color, { ...o, q: quat(X, Y) });
}
