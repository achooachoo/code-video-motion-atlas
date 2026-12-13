'use strict';
const {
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
  round,
  T,
  clamp,
  L,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  trace,
  each,
  tint,
  layer,
  save,
  end,
  grad,
  radial,
  rect,
  fill,
  paint,
  clip,
  line,
  seg,
  ellipse,
  dot,
  arc,
  glow,
  img,
  texture,
  vignette,
} = require('./ink');
const { brass, wood, dust, rays, ground, steel, flick } = require('./art');
const { raster, field, get, rnd, map } = require('./pixel');
const ink = '#091325',
  cream = '#fffbdd',
  ice = '#beecff',
  gold = '#ffc95c';
function bokeh(t, warm = false) {
  let a = warm ? ['#33122d', '#090719', '#281028'] : ['#021123', '#041528', '#090922'];
  let b = warm ? ['#ff4b1d', '#ffa32c', '#9c193a'] : ['#008eae', '#2391ec', '#c64b7d'];
  fill(grad(0, 0, 0, 720, ...a));
  for (let i = 0; i < 43; i++) {
    let x = 1370 * hash(7 * i) - 34 + 29 * sin(t * 0.66 + i),
      y = 820 * hash(i - 558) - 96 + 22 * cos(i + t);
    let r = range(i + 26, 9, 81),
      c = b[i % 3];
    glow(x, y, r * 2.1, r * 2.1, c, 0.21);
    dot(x, y, r, radial(x, y, r, tint(c, 0.1), tint(c, 0.26), tint(c, 0.024)));
  }
  glow(971, 242, 531, 411, b[0], 0.21);
  dust(t, 46, 0.42);
}
function cracks() {
  let tree = layer(
    'snow',
    () => {
      function branch(x, y, a, l, depth, key) {
        let maxLen = depth === 3 ? 27 : depth === 2 ? 11 : 7;
        let X = x + l * cos(a),
          Y = y + l * sin(a);
        seg(x, y, X, Y, depth === 3 ? '#ecfffc' : '#9be2fbc4', 0.49 + depth * 0.83);
        if (!depth) return;
        for (let i = 1; i < maxLen; i++) {
          let f = i / maxLen,
            side = i % 2 === 0 ? 1 : -1;
          let angle = a + side * (1.049 + 0.069 * sin(key + i));
          let d = min(163, l * 0.294) * pow(1 - f, 0.733) * range(key + i, 0.51, 1.39);
          if (d < 3) continue;
          branch(L(x, X, f), L(y, Y, f), angle, d, depth - 1, key + 237 * i);
        }
      }
      for (let i = 0; i < 13; i++)
        branch(104, 318, -1.67 + i * 0.272, i < 4 || i > 9 ? 449 : 987, 3, 41 + 273 * i);
      for (let i = 0; i < 28; i++) {
        let x = range(i + 35, 92, 952),
          y = range(35 - i, 47, 544);
        for (let j = 0; j < 6; j++)
          branch(x, y, 1.047 * j + 0.3, range(45 * i + j, 36, 147), 2, 902 * i + j);
      }
    },
    1040,
    600,
  );
  return get(tree);
}
function crystal({ u, t }) {
  bokeh(t);
  ground(662, 570, 622, 180, 0.76);
  let frost = cracks(),
    f = 1080 * S(0.112, 0.84, u) - 41;
  let delays = map(
    'arrival',
    1040,
    600,
    (x, y) =>
      hypot(x - 104, (y - 318) * 0.86) +
      129 * (field(0.012 * x, 0.012 * y, 17) - 0.5) +
      29 * (field(0.047 * x, 0.047 * y, 36, 3) - 0.5),
  );
  let s = map('ice', 1040, 600, (x, y) => field(0.117 * x, 0.13 * y, 17, 4));
  let drop = raster('frost', 1040, 600, (d, w, h) => {
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        let X = (x - 524) / 476,
          Y = (y - 292) / 262;
        let r = X * X + Y * Y + 0.035 * sin(X * 4 + Y * 3) - 0.057 * cos(X * 2 - Y * 3) + 0.075 * Y;
        if (r > 1) continue;
        let z = sqrt(max(0, 1 - r)),
          k = i >> 2;
        let a = delays[k] - f,
          p = S(2, -4, a),
          spark = pulse(a, 13);
        let l = S(0.71, 1, r);
        let B = pulse(Y + 0.64 + X * 0.5 + 0.44 * (z - 1) + 0.036 * sin(t), 0.055) * S(0.49, -0.23, X);
        let R = pulse(X + 0.67 * Y - 0.7 - 0.05 * sin(t), 0.32);
        let streak = pow(max(0, 0.5 + 0.5 * cos(24 * X + 13 * Y - z * 9 + t * 0.43)), 3);
        let dark = 0.14 + 0.71 * R + 0.18 * Y + 0.2 * l + 0.041 * streak;
        let ice =
          0.09 + 0.36 * s[k] + (0.5 * frost[i + 3]) / 255 + 0.28 * R + 0.39 * spark + 0.13 * streak;
        let rim = S(0.971, 0.995, r) + B * (1 - 0.82 * p);
        d[i] = L(4 + 26 * dark + 65 * R * R, ice * 185, p) + 183 * rim;
        d[i + 1] = L(19 + 121 * dark, 62 + ice * 184, p) + 158 * rim + 51 * spark;
        d[i + 2] = L(51 + 158 * dark, 113 + ice * 152, p) + 146 * rim + 54 * spark;
        d[i + 3] = 255 * S(1, 0.996, r);
      }
  });
  img(drop, 120, 73);
  each(38, (j) => {
    let a = hash(581 - j) * T,
      x = 640 + 556 * cos(a),
      y = 351 + 301 * sin(a),
      r = 2 + hash(68 - j) ** 2 * 13;
    dot(x, y, r, radial(x - r * 0.26, y - r * 0.45, r * 1.5, '#99cce8', '#183152', ink, '#5faccf'));
    dot(x - r * 0.25, y - r * 0.56, r * 0.18, ice);
  });
  let burst = pulse(0.203, 0.061, u);
  glow(224, 391, 141, 115, '#9bfbff', burst);
  flick(224, 391, 55 * burst, ice, 1.06);
  texture(0.27);
  vignette(0.43);
}
// Hexagonal peaks share a single surface. Trace each image column from
// the back of the dish toward the lens and shade from the surface normal.
function ferro({ u, t }) {
  fill(grad(0, 0, 0, 720, '#030613', '#124b6a', '#274f64', '#080b19'));
  glow(977, 133, 556, 228, '#e3307c', 0.48);
  glow(182, 165, 381, 286, '#11cdec', 0.29);
  let force = S(0.096, 0.356, u) - 0.982 * S(0.672, 0.965, u) + 0.11 * pulse(0.392, 0.052, u);
  let focus = 180 * sin(5.15 * u - 0.76);
  let angle = 0.16 + 0.11 * t;
  let c = cos(angle),
    s = sin(angle);
  const W = 1116,
    D = 820;
  let m = new Float32Array(W * D);
  for (let j = -5; j <= 5; j++)
    for (let i = -5; i <= 5; i++) {
      let x = (i + (j % 2) * 0.5) * 103,
        z = j * 89.2;
      let cx = 558 + x * c - z * s,
        cz = 410 + x * s + z * c;
      let r = hypot((cx - 558) / 499, (cz - 410) / 381);
      if (r > 1.04) continue;
      let a = 0.34 + 0.66 * exp(-(((cx - 558 - focus) / 246) ** 2 + ((cz - 410) / 299) ** 2));
      let h = S(1.04, 0.68, r) * a * (6 + 289 * force) * range(i * 901 + j, 0.96, 1.01);
      if (h < 0.2) continue;
      for (let y = max(0, floor(cz - 72)); y <= min(D - 1, cz + 72); y++)
        for (let k = max(0, floor(cx - 72)); k <= min(W - 1, cx + 72); k++) {
          let l2 = ((k - cx) ** 2 + (y - cz) ** 2) / (72 * 72);
          if (l2 > 1) continue;
          let p = 1 - sqrt(l2 + 0.00095);
          m[y * W + k] += h * max(0, p) ** 2.51;
        }
    }
  let level = 427;
  ground(640, 561, 644, 124);
  ellipse(640, level + 32, 514, 177, '#0a0a19', ink, 7);
  ellipse(640, level + 11, 514, 178, steel(132, 432, 1130, 467), '#adc8db', 4);
  ellipse(640, level, 501, 163, ink);
  let liquid = raster('ferro', W, 690, (d, w, h) => {
    for (let x = 56; x < 1060; x++) {
      let xx = (x - 558) / 502,
        lo = sqrt(max(0, 1 - xx * xx)),
        prev = 0;
      for (let y = floor(410 - 379 * lo); y <= 410 + 379 * lo; y++) {
        let i = y * W + x;
        let z = m[i],
          sy = round(level + (y - 410) * 0.423 - z);
        let vx = (m[i - 1] - m[i + 1]) * 0.5,
          vy = (m[i - W] - m[i + W]) * 0.5;
        let n = (2 * (0.427 - vy * 0.904)) / (vx * vx + 1 + vy * vy);
        let X = vx * n,
          Y = n - 0.427,
          Z = vy * n + 0.904;
        let top = pulse(Y - 0.755, 0.076) + 0.48 * pulse(Y - 0.38, 0.068);
        let normalX = vx / sqrt(1 + vx * vx + vy * vy);
        let key = pulse(X + 0.564, 0.113) * S(-0.3, 0.23, Y) + pulse(normalX + 0.564, 0.127) * 0.97;
        let fill = pulse(X - 0.653, 0.101) * S(-0.4, 0.05, Y) + pulse(normalX - 0.839, 0.134) * 0.738;
        let rim = pulse(Z + 0.64, 0.138);
        let center = S(0.92, 1, xx * xx + ((y - 410) / 379) ** 2);
        let light = top * 0.73 + rim * 0.55 + center * 0.42 + 0.42 * pulse(normalX + 0.322, 0.043);
        let l = clamp((0.68 + z * 0.002) * (1 + Y * 0.38), 0.09, 1.31);
        let R = 7 + 145 * light + 29 * key + 253 * fill + 16 * Y * Y;
        let G = 10 + 201 * light + 202 * key + 49 * fill + 21 * Y * Y;
        let B = 22 + 229 * light + 251 * key + 115 * fill + 43 * Y * Y;
        for (let p = prev ? min(sy, prev) : sy; p <= sy; p++) {
          if (p < 0 || p >= h) continue;
          let q = (p * W + x) * 4;
          d[q] = R * l;
          d[q + 1] = G * l;
          d[q + 2] = B * l;
          d[q + 3] = 255;
        }
        prev = sy;
      }
    }
  });
  img(liquid, 82, 0);
  arc(640, level, 506, 0, PI, '#d6f4ff', 3, 165);
  glow(368, level + 156, 196, 12, '#47c9ec', 0.72);
  glow(956, level + 147, 164, 13, '#f86b95', 0.61);
  texture(0.15);
  vignette(0.5);
}
module.exports = { 191: crystal, 192: ferro };

// Cross section of a granular pile. Height is stored at three-pixel
// intervals. The relaxation step only transfers mass between neighbours.
let piles;
function pileFrames() {
  if (piles) return piles;
  let output = [],
    h = new Float64Array(361),
    fall = [],
    released = 0;
  for (let n = 0; n < 144; n++) {
    let flow = new Float64Array(h.length),
      land = 0;
    if (n >= 6 && n <= 103) {
      let a = 394 + 84 * sin(n * 0.131);
      fall.push({ birth: n, area: a });
      released += a;
    }
    let surface = 603 - h[180];
    fall = fall.filter((p) => {
      let y = 122 + 2.48 * (n - p.birth) ** 2;
      if (y < surface) return true;
      land += p.area;
      for (let j = -5; j <= 5; j++) h[180 + j] += (p.area * (6 - abs(j))) / 36;
      return false;
    });
    let slide = max(pulse(43, 2.34, n), pulse(77, 2.76, n), pulse(116, 3.52, n));
    let threshold = 0.729 - 0.186 * slide;
    for (let j = 0; j < (n < 19 ? 0 : 462 + floor(slide * 1445)); j++) {
      let inverse = j % 2 === 1;
      for (let s = 0; s < 180; s++) {
        let a = inverse ? 359 - s * 2 : 2 * s;
        let diff = h[a] - h[a + 1],
          limit = 3 * (threshold + 0.018 * sin(a * 0.73));
        if (abs(diff) <= limit) continue;
        let amount = (diff - Math.sign(diff) * (limit - 0.13)) * 0.959;
        h[a] -= amount;
        h[a + 1] += amount;
        flow[a] += amount;
      }
    }
    output.push({ h: h.slice(), fall: fall.slice(), released, land, flow, slide });
  }
  piles = output;
  return output;
}
function sand({ u, t, n }) {
  const { h, fall, land, flow, slide } = pileFrames()[n];
  fill(grad(0, 0, 0, 720, '#040e1c', '#0d3947', '#20404a', '#04141d'));
  glow(639, 354, 432, 312, '#53b598', 0.36);
  dust(t, 119, 0.28);
  let chamber = layer('glass', () => {
    paint(
      'M64 642C68 436 456 283 541 79L724 79C825 302 1215 370 1216 642Z',
      grad(67, 0, 1201, 0, '#65d2f553', '#3d92ba24', '#dcebe804', '#e5fdb61c', '#fffbea76'),
      '#ffe8bf99',
      3.3,
    );
    for (let i of [1, -1]) {
      save(640, 0, 0, i, 1);
      line('M535 592Q507 500 354 393', '#f0ffef76', 15);
      line('M554 590Q543 531 451 455', '#ffffedb7', 3);
      line('M430 441Q317 338 174 248', '#fffeee72', 5);
      end();
    }
    rect(48, 601, 1184, 42, brass(0, 602, 0, 644), 20);
    rect(36, 649, 1208, 48, wood(0, 649, 0, 694), 19);
    rect(311, 693, 655, 11, brass(333, 0, 978, 0), 5);
    paint([394, -1, 889, -1, 697, 103, 580, 103], brass(413, 0, 836, 0), '#401d16', 6);
    rect(576, 81, 128, 34, brass(576, 0, 704, 0), 8);
    rect(606, 115, 68, 15, brass(603, 0, 674, 0), 5);
  });
  img(chamber, 0, 0);
  const level = (v) => {
    let x = clamp((v - 100) / 3, 0, 359.99),
      i = floor(x);
    return L(h[i], h[i + 1], x - i);
  };
  let pigment = raster('sand', 1080, 406, (b, w, H) => {
    for (let x = 0; x < w; x++) {
      let y0 = 405 - level(x + 100),
        s = level(x + 107) - level(x + 93),
        shadow = 0.58 + 0.047 * s;
      for (let y = max(0, round(y0)); y < 406; y++) {
        let i = 4 * (y * w + x),
          v = rnd(x, y, 27),
          f = rnd(x >> 1, y >> 1, 11);
        let layer = sin(0.095 * (y + 43 * cos(x * 0.009) + x * 0.19));
        let shine = pulse(y - y0, 10);
        let val =
          0.63 +
          0.34 * shadow +
          0.073 * layer +
          0.4 * (v - 0.5) +
          0.22 * (f - 0.5) +
          0.34 * shine +
          0.47 * v ** 17;
        b[i] = 238 * val;
        b[i + 1] = (117 + 58 * shadow + 46 * shine) * val;
        b[i + 2] = (40 + 29 * shadow + 63 * shine) * val;
        b[i + 3] = 255;
      }
    }
  });
  img(pigment, 100, 197);
  const palette = ['#ffb146', '#ffd88a', '#fff3c7', '#efa637', '#e48426'];
  for (let packet of fall) {
    let age = n - packet.birth;
    for (let j = 0; j < 96; j++) {
      let k = j + 115 * packet.birth,
        v = age + hash(67 - k);
      let x = 640 + (hash(k) + hash(725 + k) - 1) * (8 + 1.02 * v),
        y = 125 + 2.48 * v * v;
      if (y > 602 - level(x)) continue;
      ellipse(x, y, 0.71 + hash(88 - k) * 1.51, 1.72 + v * 0.073, palette[k % 5], null, 0, 0.07 * sin(k));
    }
  }
  if (h[180] > 0) {
    for (let i = 0; i < 967; i++) {
      let s = i % 2 ? 1 : -1,
        f = rem(hash(i) + n * 0.013 * (0.66 + hash(33 * i)));
      let x = 640 + s * 491 * f,
        y = 602 - level(x),
        j = round((x - 100) / 3);
      if (y > 601 || abs(flow[j]) < 0.38) continue;
      let r = range(47 * i, 0.72, 2.43),
        offset = (5 + 21 * slide) * sin(9 * t + i) ** 8;
      dot(x, y - 1 - offset * hash(40 - i), r, palette[i % 5]);
    }
    each(177, (j) => {
      let k = rem(t * 4.5 + hash(721 - j)),
        s = j % 2 ? 1 : -1;
      let x = 640 + s * (2 + 56 * k * hash(66 + j));
      let h = 17 + 41 * hash(j);
      if (land > 1) dot(x, 601 - level(x) - h * 4 * k * (1 - k), 1 + hash(7 * j) * 1.44, palette[j % 5]);
    });
  }
  glow(634, 602 - level(640), 91, 40, '#ffe381', 0.28 * (h[180] > 0));
  texture(0.23);
  vignette(0.42);
}
function dipper(x, y, a) {
  save(x, y, a);
  rect(
    -6,
    -15,
    587,
    30,
    grad(0, -15, 0, 15, '#844124', '#fac481', '#ac602c', '#562616'),
    15,
    '#53200e',
    3,
  );
  rect(-97, -36, 226, 72, wood(0, -42, 0, 38), 36, ink, 3);
  for (let j = -3; j <= 3; j++) {
    let x = j * 36,
      r = 74 - j * j * 2.28;
    ellipse(
      x,
      0,
      24,
      r,
      grad(x, -r, x + 24, r, '#4a1b0d', '#d16e25', '#fdc365', '#9c390b', '#49170c'),
      '#5c220d',
      3,
    );
    arc(x, 1, 21, -1.48, 0.94, '#ffa21e', 2.5, r - 4);
    arc(x, 0, 22, 3.57, 4.28, '#fff1ae', 4, r - 7);
  }
  glow(8, 42, 116, 66, '#f78816', 0.48);
  end();
}
function honey({ t, u, n }) {
  bokeh(t, true);
  rays(211, -108, 1.15, '#ffbc37', 0.067);
  let k = S(0.072, 0.684, u),
    x = 615 + 46 * k,
    y = 444 - 307 * k;
  rect(0, 548, 1280, 172, grad(0, 549, 0, 721, '#911f07', '#d65409', '#59231c', '#1e1213'));
  ellipse(
    633,
    563,
    727,
    117,
    radial(712, 585, 743, '#fff072', '#ffa119', '#b12d06', '#370d12'),
    '#fc9c32',
    4,
  );
  for (let i = 0; i < 15; i++) {
    let a = range(i + 71, 129, 764);
    arc(633, 573, a, range(21 * i, -1, 0.3), 0.88, '#ffca565f', 1.5, a * 0.148);
  }
  let breakAt = 86,
    b = n - breakAt;
  for (let j = 0; j < 3; j++) {
    let f = S(1 + j * 4, 32 + j * 5, b);
    if (f > 0) ellipse(638, 566, 533 * f, 80 * f, null, tint(cream, (1 - f) ** 0.6), 5.4 * (1 - f) + 1.1);
  }
  let stop = 561,
    start = y + 12,
    total = stop - start;
  function column(p, factor = 1) {
    let h = pow(1 - p, 7) * 76 + pow(p, 11) * 108;
    let neck = (1 - S(0.28, 0.619, u)) * (27 - 11 * k) + 1.6;
    let width = (neck + h + 11 * abs(p - 0.577)) * factor;
    return [L(x, 639, p) + 6 * sin(p * PI) * sin(t), start + p * total, width];
  }
  function syrup(a, b, top) {
    let points = trace((f) => {
      let p = L(a, b, f),
        m = 1;
      if (n >= breakAt) m = top ? S(1.001, 0.73, f) : S(-0.02, 0.19, f);
      return column(p, m);
    }, 144);
    let edge = (v) => points.map(([x, y, r]) => [x + v * r, y]);
    let q = [...edge(-1), ...edge(1).reverse()];
    let path = paint(
      q,
      grad(542, 0, 730, 0, '#7b1d00', '#f57608', '#ffca26', '#bc3202', '#681c06'),
      '#ffbe4b',
      2,
    );
    save();
    clip(path);
    for (let [pos, width, color] of [
      [-0.71, 13, '#e66401'],
      [-0.48, 11, '#ffea66'],
      [-0.49, 4, cream],
      [0.43, 12, '#a63200'],
      [0.814, 3, '#ffe398'],
    ]) {
      line(edge(pos), color, width);
    }
    end();
  }
  if (b < 0) syrup(0, 1, true);
  else {
    let a = 0.577 - 0.365 * E(0, 13, b) - 0.012 * S(26, 53, b);
    syrup(0, a, true);
    let [X, Y] = column(a);
    dot(X, Y - 1, 4 + 13 * S(0, 15, b), radial(X - 5, Y - 5, 21, cream, '#ffba13', '#b23c0b'));
    if (b < 14) syrup(0.588 + 0.409 * (b / 14) ** 1.55, 1, false);
    for (let i = 0; i < 33; i++) {
      let v = (b - 12) / 24;
      if (v <= 0 || v >= 1) continue;
      let x = 632 + (i % 2 ? -1 : 1) * (133 + hash(i) * 267) * v;
      let y = 565 - (57 + 126 * hash(143 - i)) * 4 * v * (1 - v);
      dot(x, y, (1 - v) * (2 + hash(61 - i) * 7), gold, cream, 1.2);
    }
  }
  dipper(x, y, -0.133 - 0.119 * k);
  glow(640, 568, 224, 35, '#ffce2a', 0.35 + 0.5 * pulse(b - 14, 7));
  texture(0.3);
  vignette(0.42);
}
module.exports[193] = sand;
module.exports[194] = honey;
module.exports.pileFrames = pileFrames;

const puncture = 60,
  travel = 14;
const pole = [0.692, -0.631, sqrt(1 - 0.692 ** 2 - 0.631 ** 2)];
function rupturePhase(x, y, z) {
  return Math.acos(clamp(x * pole[0] + y * pole[1] + z * pole[2], -1, 1)) / PI;
}
function film({ n, t, u }) {
  bokeh(t);
  let age = n - puncture,
    phase = age / travel;
  let x = 629 + 41 * sin(0.96 * t),
    y = 354 + 20 * cos(t * 1.37);
  let r = 278 + 11 * sin(0.73 * t);
  glow(x + 210, y - 110, 329, 257, '#e466c3', 0.22);
  glow(x - 180, y + 112, 378, 279, '#34b4b8', 0.18);
  if (phase < 1) {
    let film = raster('bubble', 600, 600, (p, w, h) => {
      for (let row = 0, i = 0; row < h; row++)
        for (let col = 0; col < w; col++, i += 4) {
          let X = (col - 300) / r,
            Y = (row - 300) / r,
            D = X * X + Y * Y;
          if (D >= 1) continue;
          let Z = sqrt(1 - D);
          let f = rupturePhase(X, Y, Z) - phase;
          if (f < 0) continue;
          let a =
            sin(4.5 * X + 3 * Y * Y + 3 * t) +
            0.6 * sin(9 * X - 5 * Z + t * 2.43) +
            0.26 * cos(13 * X + 6 * Y + t * 0.844);
          let b = 0.34 + 1.97 * (1 - Y) + 0.15 * a + 1.67 * Z + 0.12 * t;
          let contour = 3 * b + 2 * Z;
          let R = 87 + 162 * (0.5 + 0.5 * sin(4.31 * contour)),
            G = 106 + 142 * (0.5 + 0.5 * sin(5.11 * contour + 1.8)),
            B = 138 + 117 * (0.5 + 0.5 * sin(6.09 * contour + 0.73));
          let edge = (1 - Z) ** 2,
            tear = pulse(f, 0.006) + 0.27 * pulse(f - 0.013, 0.014);
          let reflection =
            pulse(X * 0.48 + Y * 0.87 + 0.8, 0.042) * S(0.35, 0.17, abs(0.891 * X - 0.45 * Y + 0.25));
          let pin = pulse(X + 0.543, 0.054) * pulse(Y + 0.645, 0.052);
          let glint = pulse(X - 0.669, 0.21) * pulse(Y - 0.579, 0.049);
          let sheen = 255 * (0.48 * tear + reflection + 0.8 * pin + 0.55 * glint + 0.45 * edge);
          p[i] = R + sheen;
          p[i + 1] = G + sheen;
          p[i + 2] = B + sheen;
          p[i + 3] = 53 + 186 * edge + sheen + 33 * sin(contour * 3) + 27 * Y;
        }
    });
    img(film, x - 300, y - 300);
  }
  let burst = pulse(60, 1.95, n);
  glow(x + pole[0] * r, y + pole[1] * r, 131, 132, '#f8f2e1', burst);
  if (age >= 0) {
    for (let j = 0; j < 1260; j++) {
      let theta = T * hash(j + 26),
        sx = cos(theta),
        sy = sin(theta);
      let d = sqrt(hash(8321 - j)),
        sz = sqrt(1 - d * d);
      let start = travel * rupturePhase(sx * d, sy * d, sz),
        life = (age - start) / 24;
      if (life < 0) continue;
      let v = range(j + 45, 84, 617),
        a = theta + range(174 - j, -0.51, 0.51),
        s = range(j + 7, 0.8, 4.5);
      let seconds = (60 + start) / 24;
      let R = (278 + 11 * sin(0.73 * seconds)) * d;
      let X = 629 + 41 * sin(0.96 * seconds) + R * sx + life * v * cos(a);
      let Y = 354 + 20 * cos(seconds * 1.37) + R * sy + v * life * sin(a) + 133 * life * life;
      if (X < 0 || X > 1280 || Y < 0 || Y > 720) continue;
      let q = 1 - S(0.4, 2.16 + hash(j + 5173) * 0.55, life);
      if (q < 0.03) continue;
      let col = ['#ff9ed4', '#c0ffe3', '#addffd', '#fff3a3'][j % 4];
      ellipse(X, Y, s * q * (1 + 0.003 * v), s * q, tint(col, 0.88), null, 0, a);
      if (s > 3) {
        glow(X, Y, s * q * 5, s * q * 5, col, 0.51 * q);
        dot(X - 1, Y - 1, s * 0.5 * q, cream);
      }
    }
  }
  texture(0.21);
  vignette(0.55);
}
module.exports[195] = film;
module.exports.rupturePhase = rupturePhase;
module.exports.puncture = puncture;
