'use strict';
const { sin, cos, abs, min, max, floor, hypot, T, W, H, clamp, hex, img } = require('./ink');
// Texture-mapped triangle rasterizer for turntables, terrain and architectural models.
// Samples are taken at pixel centres, with reciprocal z for both depth and UV.
const { createCanvas } = require('./ink');
const { get } = require('./pixel');
const { plus, rotation } = require('./space');
const surfaces = new Map(),
  images = new WeakMap();
function surface(m) {
  if (!surfaces.has(m)) {
    let w = W * m,
      h = H * m;
    const canvas = createCanvas(w, h),
      c = canvas.getContext('2d');
    surfaces.set(m, { canvas, w, h, c, out: c.createImageData(w, h), Z: new Float32Array(w * h) });
  }
  let s = surfaces.get(m);
  s.Z.fill(0);
  s.out.data.fill(0);
  return s;
}
function imageData(tex) {
  if (!images.has(tex)) images.set(tex, get(tex));
  return images.get(tex);
}
function mesh(camera, m = 1.5, bias = 0) {
  const { canvas, w, h, c, out, Z } = surface(m),
    dest = out.data;
  function triangle(v1, v2, v3, mat, uv = null, shade = 1) {
    let [x0, y0, z0] = v1,
      [x1, y1, z1] = v2,
      [x2, y2, z2] = v3;
    if (min(z0, z1, z2) < 0.05) return;
    x0 *= m;
    y0 *= m;
    x1 *= m;
    y1 *= m;
    x2 *= m;
    y2 *= m;
    let l = max(floor(min(x0, x1, x2)), 0),
      r = min(floor(max(x0, x1, x2)), w - 1);
    let b = max(floor(min(y0, y1, y2)), 0),
      t = min(floor(max(y0, y1, y2)), h - 1);
    if (l > r || b > t) return;
    let dx1 = x1 - x0,
      dy1 = y1 - y0,
      dx2 = x2 - x0,
      dy2 = y2 - y0,
      det = dx1 * dy2 - dy1 * dx2;
    if (abs(det) < 1e-8) return;
    const fx = dy2 / det,
      gx = -dy1 / det,
      fy = -dx2 / det,
      gy = dx1 / det;
    const f0 = (l + 0.5 - x0) * fx + (b + 0.5 - y0) * fy,
      g0 = (l + 0.5 - x0) * gx + (b + 0.5 - y0) * gy;
    z0 = 1 / z0;
    z1 = 1 / z1;
    z2 = 1 / z2;
    let texture = typeof mat !== 'string',
      pix = texture ? imageData(mat) : null;
    let [R, G, B] = texture ? [0, 0, 0] : hex(mat).map((v) => v * shade);
    let u0 = 0,
      u1 = 0,
      u2 = 0,
      v0 = 0,
      s1 = 0,
      s2 = 0,
      tw = texture ? mat.width : 1,
      th = texture ? mat.height : 1;
    if (texture) {
      const q = uv || [
        [0, 0],
        [1, 0],
        [0, 1],
      ];
      u0 = q[0][0] * z0;
      u1 = q[1][0] * z1;
      u2 = q[2][0] * z2;
      v0 = q[0][1] * z0;
      s1 = q[1][1] * z1;
      s2 = q[2][1] * z2;
    }
    for (let y = b; y <= t; y++) {
      let f = f0 + fy * (y - b),
        g = g0 + gy * (y - b);
      for (let x = l, i = y * w + l; x <= r; x++, i++, f += fx, g += gx) {
        let a = 1 - f - g;
        if (a < -0.000001 || f < -0.000001 || g < -0.000001) continue;
        let iz = a * z0 + f * z1 + g * z2;
        if (iz + bias < Z[i]) continue;
        if (texture) {
          let u = clamp(floor(((a * u0 + f * u1 + g * u2) * tw) / iz), 0, tw - 1);
          let v = clamp(floor(((a * v0 + f * s1 + g * s2) * th) / iz), 0, th - 1);
          let j = (v * tw + u) * 4;
          if (pix[j + 3] < 16) continue;
          R = pix[j] * shade;
          G = pix[j + 1] * shade;
          B = pix[j + 2] * shade;
        }
        Z[i] = iz;
        let j = i * 4;
        dest[j] = R;
        dest[j + 1] = G;
        dest[j + 2] = B;
        dest[j + 3] = 255;
      }
    }
  }
  const tri = (a, b, c, col, brightness = 1) =>
    triangle(camera.view(a), camera.view(b), camera.view(c), col, null, brightness);
  function face(q, col, factor = 1) {
    const v = q.map(camera.view);
    triangle(
      v[0],
      v[1],
      v[2],
      col,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      factor,
    );
    if (v.length === 4)
      triangle(
        v[0],
        v[2],
        v[3],
        col,
        [
          [0, 0],
          [1, 1],
          [0, 1],
        ],
        factor,
      );
  }
  function box(center, delta, materials, rot = 0, shades = [1, 0.92, 0.82, 0.77, 0.51, 1.12]) {
    let [w, h, d] = delta.map((n) => n * 0.5);
    let transform = typeof rot === 'function' ? rot : rotation(0, rot, 0);
    let p = Array.from({ length: 8 }, (_, j) =>
      plus(center, transform([j & 1 ? w : -w, j & 2 ? h : -h, j & 4 ? d : -d])),
    );
    const keys = [
      [2, 3, 1, 0],
      [7, 6, 4, 5],
      [6, 2, 0, 4],
      [3, 7, 5, 1],
      [4, 5, 1, 0],
      [6, 7, 3, 2],
    ];
    keys.forEach((q, j) =>
      face(
        q.map((i) => p[i]),
        Array.isArray(materials) ? materials[j] : materials,
        shades[j],
      ),
    );
  }
  function cylinder(a, b, r1, r2, col, n = 44, mat = null) {
    const d = b.map((v, i) => v - a[i]),
      length = hypot(...d);
    if (length < 1e-6) return;
    const [X, Y, Z] = d.map((x) => x / length);
    let right = abs(Y) > 0.97 ? [1, 0, 0] : [Z / hypot(X, Z), 0, -X / hypot(X, Z)];
    const up = [Y * right[2], Z * right[0] - X * right[2], -Y * right[0]];
    function ray(t) {
      return right.map((k, i) => k * cos(t) + up[i] * sin(t));
    }
    const p = (O, q, r) => O.map((v, i) => v + r * q[i]);
    for (let i = 0; i < n; i++) {
      let q = ray((i * T) / n),
        u = ray(((i + 1) * T) / n),
        light = 0.78 - 0.25 * q[0] + 0.22 * q[1] - 0.09 * q[2];
      let a1 = p(a, q, r1),
        a2 = p(a, u, r1),
        b1 = p(b, q, r2),
        b2 = p(b, u, r2);
      face([a1, a2, b2, b1], typeof col === 'function' ? col((i * T) / n, i) : col, light);
      if (r1 > 0) tri(a, a1, a2, mat || col, 0.9);
      if (r2 > 0) tri(b, b1, b2, mat || col, 1);
    }
  }
  function draw() {
    c.putImageData(out, 0, 0);
    img(canvas, 0, 0, W, H);
  }
  return { tri, face, box, cylinder, draw, triangle };
}
module.exports = { mesh };
