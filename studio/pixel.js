'use strict';
const { floor, L, sm, layer } = require('./ink');
// A persistent scratch surface per scene. RGBA is unpremultiplied inside the callback.
function raster(name, w, h, fn) {
  const c = layer('raster-' + name, () => {}, w, h);
  const p = c.getContext('2d'),
    out = p.createImageData(w, h);
  fn(out.data, w, h);
  p.putImageData(out, 0, 0);
  return c;
}
function get(c, w = c.width, h = c.height) {
  return c.getContext('2d').getImageData(0, 0, w, h).data;
}
function rnd(i, j, k = 0) {
  let x = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
function value(x, y, k = 0) {
  let i = floor(x),
    j = floor(y),
    u = sm(x - i),
    v = sm(y - j);
  return L(L(rnd(i, j, k), rnd(i + 1, j, k), u), L(rnd(i, j + 1, k), rnd(i + 1, j + 1, k), u), v);
}
function field(x, y, k = 0, n = 5) {
  let f = 0,
    a = 0.52;
  for (let j = 0; j < n; j++) {
    f += value(x, y, k + j * 139) * a;
    a *= 0.507;
    let t = x * 1.77 + y * 0.98;
    y = y * 1.77 - x * 0.98;
    x = t;
  }
  return f;
}
const tables = new Map();
function map(name, w, h, fn) {
  if (!tables.has(name)) {
    const a = new Float32Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) a[i] = fn(x, y, i);
    tables.set(name, a);
  }
  return tables.get(name);
}
module.exports = { raster, get, rnd, value, field, map };
