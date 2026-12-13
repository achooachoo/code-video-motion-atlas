// Drawing primitives shared by the 1280 × 720 plates. All motion uses explicit frame time.
const { createCanvas, Path2D, loadImage, ImageData } = require('@napi-rs/canvas');
const { sin, cos, PI, sqrt, abs, min, max, floor, pow, exp, hypot, atan2, round } = Math;
const T = PI * 2,
  W = 1280,
  H = 720;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  L = (a, b, t) => a + (b - a) * t;
const ramp = (a, b, t) => clamp((t - a) / (b - a)),
  sm = (v) => v * v * (3 - 2 * v),
  S = (a, b, t) => sm(ramp(a, b, t));
const E = (a, b, t) => 1 - (1 - ramp(a, b, t)) ** 3;
const pulse = (a, b, t = 0) => exp(-(((t - a) / b) ** 2));
const rem = (n, k = 1) => ((n % k) + k) % k;
function hash(n) {
  let x = (n * 10027 + 217389) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
const range = (i, a, b) => L(a, b, hash(i)),
  each = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  };
function noise(x, k = 11) {
  let i = floor(x);
  return L(hash(k + 31 * i), hash(k + 31 * i + 31), sm(x - i));
}
function fb(x, k = 81, n = 5) {
  let v = 0,
    f = 0.52;
  for (let j = 0; j < n; j++) {
    v += noise(x, k + 17 * j) * f;
    x *= 2.13;
    f *= 0.51;
  }
  return v;
}
const pt = (a, b, u) => [L(a[0], b[0], u), L(a[1], b[1], u)];
function bez(points, v) {
  const [a, b, c, d] = points,
    m = 1 - v;
  return [0, 1].map(
    (k) => m * m * m * a[k] + 3 * m * m * v * b[k] + 3 * m * v * v * c[k] + v ** 3 * d[k],
  );
}
function trace(fn, n = 80, a = 0, b = 1) {
  return Array.from({ length: n + 1 }, (_, i) => fn(L(a, b, i / n), i));
}
function resample(points, n = 201) {
  let A = [0];
  for (let j = 1; j < points.length; j++) {
    let q = points[j],
      p = points[j - 1];
    A.push(A[j - 1] + hypot(q[0] - p[0], q[1] - p[1]));
  }
  let i = 1;
  return trace((t) => {
    let d = t * A.at(-1);
    while (i < A.length - 1 && A[i] < d) i++;
    return pt(points[i - 1], points[i], (d - A[i - 1]) / (A[i] - A[i - 1] || 1));
  }, n - 1);
}
function hex(s) {
  if (s.length === 4) s = '#' + [...s.slice(1)].map((k) => k + k).join('');
  return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
}
function tint(col, op) {
  return 'rgba(' + hex(col).join(',') + ',' + clamp(op) + ')';
}
function mix(a, b, u) {
  let c = hex(a),
    d = hex(b);
  return (
    '#' +
    c
      .map((v, j) =>
        round(L(v, d[j], clamp(u)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
const palette = { ink: '#101c29', gold: '#f9be61', white: '#fff5d9', red: '#d74529' };
const families = {
  sans: '"Avenir Next","Heiti SC","Noto Sans CJK SC",sans-serif',
  serif: '"Baskerville","Songti SC","Noto Serif CJK SC",serif',
  mono: '"Menlo","DejaVu Sans Mono","Heiti SC",monospace',
  cond: '"DIN Condensed","D-DIN Condensed","Arial Narrow","Heiti SC",sans-serif',
  bold: '"Helvetica Neue","Heiti SC","Noto Sans CJK SC",sans-serif',
};
let C;
const ctx = () => C,
  cache = new Map(),
  paths = new Map();
function begin(canvas) {
  C = canvas.getContext('2d');
  C.resetTransform();
  C.globalAlpha = 1;
  C.globalCompositeOperation = 'source-over';
  C.clearRect(0, 0, canvas.width, canvas.height);
  C.scale(canvas.width / W, canvas.height / H);
  C.lineCap = 'round';
  C.lineJoin = 'round';
  C.imageSmoothingQuality = 'high';
}
function reset() {
  cache.clear();
  paths.clear();
}
function off(w, h, fn) {
  const prev = C,
    v = createCanvas(w, h);
  C = v.getContext('2d');
  C.lineCap = 'round';
  C.lineJoin = 'round';
  C.imageSmoothingQuality = 'high';
  try {
    fn(C);
  } finally {
    C = prev;
  }
  return v;
}
function layer(key, fn, w = W, h = H) {
  if (!cache.has(key)) cache.set(key, off(w, h, fn));
  return cache.get(key);
}
function save(x = 0, y = 0, a = 0, s = 1, v = s, alpha = 1) {
  C.save();
  C.translate(x, y);
  if (a) C.rotate(a);
  if (s !== 1 || v !== 1) C.scale(s, v);
  if (alpha !== 1) C.globalAlpha *= clamp(alpha);
}
function end() {
  C.restore();
}
function fade(op, fn) {
  if (op > 0.001) {
    C.save();
    C.globalAlpha *= clamp(op);
    fn();
    C.restore();
  }
}
function mode(m, fn) {
  C.save();
  C.globalCompositeOperation = m;
  fn();
  C.restore();
}
function blurred(b, fn) {
  if (b <= 0.12) {
    fn();
    return;
  }
  C.save();
  C.filter = 'blur(' + b + 'px)';
  fn();
  C.restore();
}
function shadow(col, w, x, y) {
  C.shadowColor = col;
  C.shadowBlur = w;
  C.shadowOffsetX = x;
  C.shadowOffsetY = y;
}
function stops(g, cols) {
  cols.forEach((v, i) => {
    if (Array.isArray(v)) g.addColorStop(v[0], v[1]);
    else g.addColorStop(i / (cols.length - 1), v);
  });
  return g;
}
const grad = (x, y, u, v, ...cols) => stops(C.createLinearGradient(x, y, u, v), cols);
const radial = (x, y, r, ...cols) => stops(C.createRadialGradient(x, y, 0, x, y, r), cols);
function rect(x, y, w, h, f, r = 0, b = null, lw = 1) {
  if (!r && !b) {
    C.fillStyle = f;
    C.fillRect(x, y, w, h);
    return;
  }
  const p = new Path2D();
  p.roundRect(x, y, w, h, Math.min(abs(w) * 0.5, abs(h) * 0.5, r));
  return paint(p, f, b, lw);
}
function fill(f) {
  rect(0, 0, W, H, f);
}
function path(q, close = false) {
  if (typeof q === 'string') {
    if (!paths.has(q) && paths.size < 1000) paths.set(q, new Path2D(q));
    return paths.get(q) || new Path2D(q);
  }
  if (!Array.isArray(q)) return q;
  let p = new Path2D();
  if (q.length === 0) return p;
  if (typeof q[0] === 'number') {
    p.moveTo(q[0], q[1]);
    for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]);
  } else {
    p.moveTo(...q[0]);
    for (let i = 1; i < q.length; i++) p.lineTo(...q[i]);
  }
  if (close) p.closePath();
  return p;
}
function paint(q, f, b, w = 1) {
  let p = path(q, !!f);
  if (f) {
    C.fillStyle = f;
    C.fill(p);
  }
  if (b && w > 0) {
    C.strokeStyle = b;
    C.lineWidth = w;
    C.stroke(p);
  }
  return p;
}
function clip(q) {
  C.clip(path(q, true));
}
function line(q, b, w = 1) {
  return paint(q, null, b, w);
}
function seg(x, y, u, v, b, w = 1) {
  C.beginPath();
  C.moveTo(x, y);
  C.lineTo(u, v);
  C.strokeStyle = b;
  C.lineWidth = w;
  C.stroke();
}
function ellipse(x, y, rx, ry, f, b, w = 1, a = 0) {
  let p = new Path2D();
  p.ellipse(x, y, abs(rx), abs(ry), a, 0, T);
  return paint(p, f, b, w);
}
function dot(x, y, r, f, b, w = 1) {
  return ellipse(x, y, r, r, f, b, w);
}
function arc(x, y, r, a, b, col, w = 1, ry = r, rotation = 0) {
  let p = new Path2D();
  p.ellipse(x, y, abs(r), abs(ry), rotation, a, b, b < a);
  paint(p, null, col, w);
}
function polygon(x, y, r, n, rot = 0, k = 1) {
  return trace((u) => [x + cos(rot + u * T) * r, y + sin(rot + u * T) * r * k], n);
}
function glow(x, y, r, h, col, op = 1, a = 0) {
  if (op <= 0.001 || r < 0.03 || h < 0.03) return;
  save(x, y, a, 1, h / r, op);
  rect(-r, -r, r * 2, r * 2, radial(0, 0, r, col, tint(col, 0.37), tint(col, 0)));
  end();
}
function type(
  s,
  x,
  y,
  size,
  color,
  font = 'sans',
  weight = 500,
  align = 'left',
  width = null,
  base = 'alphabetic',
  stroke = 0,
) {
  C.font = weight + ' ' + size + 'px ' + (families[font] || font);
  C.textAlign = align;
  C.textBaseline = base;
  if (stroke) {
    C.strokeStyle = color;
    C.lineWidth = stroke;
    C.strokeText(String(s), x, y, width ?? 10000);
  } else {
    C.fillStyle = color;
    C.fillText(String(s), x, y, width ?? 10000);
  }
}
const center = (s, x, y, px, col, font = 'sans', w = 500, maxwidth) =>
  type(s, x, y, px, col, font, w, 'center', maxwidth, 'middle');
function img(image, ...v) {
  C.drawImage(image, ...v);
}
function grain(key = 'paper', s = 9) {
  return layer('grain-' + key + s, () => {
    let d = C.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      let p = 4 * i,
        v = 127 + (hash(i * 773) + hash(i * 3 + 54637) - 1) * s;
      d.data[p] = d.data[p + 1] = d.data[p + 2] = v;
      d.data[p + 3] = 255;
    }
    C.putImageData(d, 0, 0);
  });
}
function texture(strength = 0.47, sz = 36) {
  mode('overlay', () => fade(strength, () => img(grain('paper', sz), 0, 0)));
}
function vignette(op = 0.29) {
  fill(radial(650, 307, 831, '#05092000', [0.54, '#03072000'], tint('#020716', op)));
}
module.exports = {
  createCanvas,
  Path2D,
  ImageData,
  loadImage,
  sin,
  cos,
  PI,
  sqrt,
  abs,
  min,
  max,
  floor,
  pow,
  exp,
  hypot,
  atan2,
  round,
  T,
  W,
  H,
  clamp,
  L,
  ramp,
  sm,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  noise,
  fb,
  pt,
  trace,
  bez,
  resample,
  each,
  tint,
  mix,
  hex,
  palette,
  families,
  ctx,
  cache,
  begin,
  reset,
  off,
  layer,
  save,
  end,
  fade,
  mode,
  blurred,
  shadow,
  grad,
  radial,
  rect,
  fill,
  path,
  paint,
  clip,
  line,
  seg,
  ellipse,
  dot,
  arc,
  polygon,
  glow,
  type,
  center,
  img,
  grain,
  texture,
  vignette,
};
