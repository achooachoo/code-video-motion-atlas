'use strict';
const { sin, cos, min, max, T, clamp, mix, radial, paint, seg, dot } = require('./ink');
// Right-handed screen view: y is elevation, z increases into the frame.
// The origin of an orbit is always projected onto (cx, cy).
function lens(distance, focal, azimuth = 0, tilt = 0, cx = 640, cy = 360) {
  const a = cos(azimuth),
    b = sin(azimuth),
    c = cos(tilt),
    d = sin(tilt);
  function view([x, y, z]) {
    let X = x * a + z * b,
      Z = z * a - x * b;
    let Y = y * c + d * Z,
      D = distance + Z * c - y * d;
    const k = focal / max(0.02, D);
    return [cx + X * k, cy - Y * k, D, k];
  }
  const xy = (p) => view(p).slice(0, 2);
  return { view, xy, scale: focal / distance };
}
function rotation(x = 0, y = 0, z = 0) {
  let a = cos(x),
    b = sin(x),
    c = cos(y),
    d = sin(y),
    e = cos(z),
    f = sin(z);
  return ([i, j, k]) => {
    let Y = a * j - b * k,
      Z = b * j + a * k,
      X = i * c + d * Z;
    return [X * e - Y * f, X * f + Y * e, c * Z - d * i];
  };
}
const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function world(camera) {
  const queue = [];
  function push(depth, paint) {
    queue.push({ depth, paint });
  }
  const { view, xy } = camera;
  function face(q, col, edge = null, thick = 0.9, offset = 0) {
    const v = q.map(view);
    if (v.every((p) => p[2] < 0.04)) return;
    const d = v.reduce((z, p) => z + p[2], 0) / v.length;
    push(d + offset, () =>
      paint(
        v.map((p) => p.slice(0, 2)),
        col,
        edge || col,
        thick,
      ),
    );
  }
  function rod(a, b, w, c, edge = null, offset = 0) {
    const p = view(a),
      q = view(b);
    if (min(p[2], q[2]) <= 0.05) return;
    let size = (p[3] + q[3]) * 0.5 * w;
    push((p[2] + q[2]) * 0.5 + offset, () => {
      if (edge) seg(p[0], p[1], q[0], q[1], edge, size + 2);
      seg(p[0], p[1], q[0], q[1], c, size);
    });
  }
  function sphere(o, r, c, offset = 0) {
    const [x, y, d, k] = view(o);
    if (d < 0.06) return;
    let w = r * k;
    push(d + offset, () => {
      let fill =
        typeof c === 'function'
          ? c(x, y, w)
          : radial(
              x - 0.38 * w,
              y - 0.42 * w,
              w * 1.54,
              mix(c, '#fffbd3', 0.86),
              c,
              mix(c, '#061528', 0.88),
            );
      dot(x, y, w, fill);
    });
  }
  function box(center, delta, colors, rotate = 0) {
    let [w, h, d] = delta.map((x) => x / 2);
    const transform = rotation(0, rotate, 0),
      p = [];
    for (let j = 0; j < 8; j++)
      p.push(plus(center, transform([j & 1 ? w : -w, j & 2 ? h : -h, j & 4 ? d : -d])));
    const keys = [
      [0, 1, 3, 2],
      [4, 5, 7, 6],
      [0, 4, 6, 2],
      [1, 5, 7, 3],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
    ];
    keys.forEach((q, i) =>
      face(
        q.map((j) => p[j]),
        Array.isArray(colors)
          ? colors[i]
          : mix(colors, i === 5 ? '#ffffd9' : '#061229', [0.27, 0.32, 0.05, 0.46, 0.55, 0.29][i]),
      ),
    );
  }
  function drum(x, y, z, r0, r1, h, col, n = 36, top = true, phase = 0) {
    let topRing = [];
    const p = (a, r, w) => [x + cos(a) * r, w, z + sin(a) * r];
    for (let j = 0; j < n; j++) {
      let a = phase + (j * T) / n,
        b = a + T / n,
        m = (a + b) / 2;
      let shade = clamp(0.5 - 0.29 * cos(m) - 0.25 * sin(m));
      let c =
        typeof col === 'function'
          ? col(m, j)
          : shade < 0.6
            ? mix('#101739', col, 0.29 + shade * 1.1)
            : mix(col, '#ffe39d', (shade - 0.6) * 0.94);
      face([p(a, r0, y), p(b, r0, y), p(b, r1, y + h), p(a, r1, y + h)], c);
      topRing.push(p(a, r1, y + h));
    }
    if (top && r1 > 0) {
      const hue =
        typeof top === 'string' ? top : typeof col === 'function' ? col(0, 0) : mix(col, '#fff1ce', 0.16);
      for (let i = 0; i < n; i++) face([[x, y + h, z], topRing[i], topRing[(i + 1) % n]], hue, hue, 1);
    }
  }
  function draw() {
    queue.sort((a, b) => b.depth - a.depth);
    for (let op of queue) op.paint();
    queue.length = 0;
  }
  return { push, view, xy, face, rod, sphere, box, drum, draw };
}
module.exports = { lens, world, plus, rotation };
