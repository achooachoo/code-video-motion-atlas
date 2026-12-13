'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  min,
  max,
  floor,
  exp,
  hypot,
  round,
  T,
  W,
  H,
  clamp,
  L,
  S,
  pulse,
  rem,
  hash,
  range,
  noise,
  fb,
  pt,
  trace,
  each,
  tint,
  mix,
  hex,
  ctx,
  layer,
  save,
  end,
  fade,
  mode,
  shadow,
  grad,
  rect,
  fill,
  paint,
  line,
  seg,
  ellipse,
  dot,
  arc,
  glow,
  type,
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, dust, ground, flick, reflection } = require('./art');
const { get, field, raster } = require('./pixel');
const { mesh } = require('./mesh');
const { lens } = require('./space');
const ink = '#081126',
  gold = '#ffbc49',
  cream = '#fff2bf';
function paletteFall({ assets, n }) {
  fill('#07132b');
  const colors = ['#145094', '#1568ae', '#20aacd', '#66dced', '#c4fffe', '#40b6eb'];
  const src = layer('still', () => img(assets.falls, 0, 0), 602, 614),
    d = get(src);
  let step = floor(n / 3) % colors.length,
    stops = colors.map(hex);
  for (let j = 0; j < 2; j++) {
    const w = 602,
      h = 614,
      p = j * 624 + 28,
      shift = j * step;
    let waterfall = raster('falls' + j, w, h, (b, w, h) => {
      b.set(d);
      for (let y = 220; y < 614; y++)
        for (let x = 289; x < 482; x++) {
          let i = (y * w + x) * 4,
            g = d[i + 1],
            r = d[i],
            blue = d[i + 2];
          if (
            g < 97 ||
            blue < 151 ||
            g - r < 21 ||
            blue - r < 36 ||
            x < 326 - (y - 235) * 0.093 ||
            x > 435 + 0.061 * (y - 235)
          )
            continue;
          let u = floor(
            (y + ((x >> 3) % 2) * 12 + 9 * sin(0.09 * x) + 23 * field(x * 0.06, y * 0.013, 14, 3)) /
              (y < 488 ? 9 : 6),
          );
          let index = rem(u - shift, colors.length),
            c = stops[index];
          let q = y > 487 ? 0.45 : 0.68;
          b[i] = L(r, c[0], q);
          b[i + 1] = L(g, c[1], q);
          b[i + 2] = L(blue, c[2], q);
        }
    });
    img(waterfall, p, 69, 600, 611);
    type(j ? 'CYCLE' : 'STILL', p + 9, 46, 21, cream, 'mono', 600);
    for (let k = 0; k < colors.length; k++)
      rect(p + 108 + k * 43, 27, 39, 20, colors[rem(k - shift, colors.length)], 2);
    rect(p, 69, 600, 611, null, 2, '#6991ac', 2);
  }
}
function compass({ u, t }) {
  const shift = 414 * (1 - S(0.018, 0.489, u) - S(0.52, 0.981, u));
  fill(grad(0, 0, 340, 720, '#092033', '#10454e', '#07182e'));
  for (let j = 0; j < 14; j++)
    seg(j * 123 - 97 + shift * 0.34, 0, j * 123 - 97 + shift * 0.34, 600, '#00112260', 3);
  rect(0, 598, 1280, 122, grad(0, 600, 0, 725, '#31615d', '#112c39'));
  glow(646, 337, 491, 415, '#54c1b0', 0.22);
  glow(642, 609, 411, 51, '#ffbb5e', 0.22);
  ground(640, 624, 338, 61);
  let cam = lens(1100, 1100, 0, 0, 640, 341),
    g = mesh(cam);
  // Back-project pieces onto different planes from one exact registration view.
  function P(x, y, d = 0) {
    let k = 1 + d / 1100;
    return [x * k + shift * (1 - k), y * k, d];
  }
  function at(a, r, z) {
    return P(r * cos(a), r * sin(a), z);
  }
  function arcBand(a, b, z, r, depth, steps) {
    for (let j = 0; j < steps; j++) {
      let p = L(a, b, j / steps),
        q = L(a, b, (j + 1) / steps);
      let light = 0.68 + 0.33 * cos(3 * p - t * 0.751) + 0.14 * cos(p * 5 + t * 0.66);
      g.face([at(p, r, z), at(q, r, z), at(q, r + depth, z), at(p, r + depth, z)], '#ffca6d', light);
      g.face(
        [at(p, r, z), at(q, r, z), at(q, r + depth * 0.29, z - 5), at(p, r + depth * 0.29, z - 5)],
        '#fff0b6',
        0.99 + light * 0.15,
      );
      g.face(
        [at(p, r + depth, z), at(q, r + depth, z), at(q, r + depth, z + 23), at(p, r + depth, z + 23)],
        '#713415',
        light,
      );
    }
  }
  for (let i = 0; i < 16; i++) {
    let a = (i * T) / 16,
      z = range(72 - i, -443, 512);
    arcBand(a, a + T / 16 + 0.002, z, 249, 15, 14);
    arcBand(a, a + T / 16 + 0.002, range(i, -379, 383), 228, 6, 17);
    for (let j = 0; j < 5; j++) {
      let b = a + (j * T) / 80;
      arcBand(b, b + 0.018, z, j ? 211 : 194, j ? 12 : 29, 1);
    }
    if (i % 2 === 0) {
      let depth = range(42 + i, -422, 456),
        R = i % 4 ? 154 : 218,
        c = at(a, 0, depth),
        b = at(a, R, depth);
      g.tri(c, at(a + 0.55, 61, depth), b, '#ffed9d');
      g.tri(c, b, at(a - 0.55, 61, depth), '#c76725');
      g.tri(at(a, R, depth + 13), b, at(a - 0.55, 61, depth), '#823d21');
    }
  }
  arcBand(0, T, -465, 14, 11, 39);
  g.draw();
  let a = pulse(0, 56, shift);
  glow(640, 341, 171, 143, gold, a * 0.22);
  if (a > 0.03) flick(640, 341, a * 51, '#fff3c4', 0.3);
  dust(t, 64, 0.4);
  texture(0.24);
  vignette(0.46);
}
function gestures({ src, n, t, assets }) {
  fill(grad(0, 40, 680, 704, '#061735', '#061f2d', '#081326'));
  paint([0, 612, 1280, 546, 1280, 720, 0, 720], '#113447');
  let s = S(23, 42, n) * S(130, 109, n),
    pick = S(66, 83, n) * S(115, 103, n);
  const x = 553,
    y = 335;
  glow(x, y, 426, 332, mix('#0fa890', '#1853be', s), 0.48);
  ground(x, 627, 343, 41);
  ellipse(x, 619, 237 + 89 * s, 35, null, '#34ccca80', 2);
  mode('lighter', () => {
    each(2374, (i) => {
      let z = hash(413 - i),
        a = i * 2.399963 + t * 0.49,
        f = 2 * z - 1;
      let r = (0.3 + 0.7 * hash(377 + i)) * (34 + 208 * z) * (0.47 + 0.53 * rem(z * 4.22));
      let sx = r * cos(a),
        sy = -247 + 480 * z + (31 * sin(a) * r) / 245;
      let ex = 237 * sqrt(1 - f * f) * cos(a),
        ey = 237 * f;
      let u = clamp(s * (1 + 0.4 * hash(3391 + i)) - 0.21 * hash(i)),
        spiral = sin(u * PI);
      let X = x + L(sx, ex, u) + 82 * spiral * cos(i + t * 3);
      let Y = y + L(sy, ey, u) + 25 * spiral * sin(2 * a);
      let c = i % 7 ? mix('#31ecb3', '#5ba3ff', s) : '#ffcf6e',
        sz = 1.57 + 1.06 * sin(a);
      dot(X, Y, sz, c);
      if (i % 13 === 0) glow(X, Y, 8, 8, c, 0.64);
    });
  });
  glow(x, 85, 44, 44, '#ffed91', 1 - s);
  fade(1 - s, () => flick(x, 85, 26, cream));
  if (pick > 0) {
    save(x, y, -0.43 * (1 - pick) + 0.045 * sin(t * 2), pick, pick, pick);
    shadow('#06122ac0', 34, 0, 19);
    rect(-260, -185, 520, 369, cream, 4);
    shadow('#0000', 0, 0, 0);
    img(assets.lake, -242, -166, 484, 286);
    type('ALPINE   /   01', -221, 161, 23, ink, 'mono', 600);
    end();
  }
  let d = src.getContext('2d').getImageData(852, 304, 428, 416).data;
  let hand = raster('palm', 428, 416, (b, w, h) => {
    b.set(d);
    for (let i = 0; i < d.length; i += 4) b[i + 3] = 255 * S(-1, 26, d[i] - d[i + 2]);
  });
  img(hand, 825, 221, 515, 501);
  dust(t, 71, 0.29);
  vignette(0.37);
}
function rail({ src, t, n }) {
  let k = 720 / 628,
    tx = -24 - S(58, 123, n) * 154,
    ty = -92 * k;
  img(src, 0, 92, 1280, 628, tx, 0, 1280 * k, H);
  let X = 606 + 378 * S(55, 125, n);
  save(tx, ty, 0, k);
  let accum = S(0, 58, n);
  // The visible edge is shortened by the amount already shed from the rear.
  let start = -7 + 57 * S(57, 82, n),
    roof = trace((v) => {
      let x = L(start, 199, v);
      return [X + x, 300 - accum * (23 + 7 * fb(x / 35, 114, 4)) + 3 * sin(x * 0.112)];
    }, 92);
  paint(
    [...roof, [X + 199, 302], [X + start, 302]],
    grad(0, 271, 0, 309, '#ffffff', '#e3f5f4', '#9fb5c9'),
  );
  line(roof, '#fbffff', 3);
  for (let i = 0; i < 4; i++) {
    let q = (n - 58 - 5 * i) / 24;
    if (q < 0 || q > 0.96) continue;
    let x = X + 10 + i * 16 - 147 * q,
      y = 281 - 42 * q + 403 * q * q;
    save(x, y, q * 5.1, 1, 1, S(0.94, 0.71, q));
    let shape = trace((v) => {
      let a = v * T,
        r = 1 + 0.31 * noise(v * 9, i);
      return [r * cos(a) * 16, r * sin(a) * 9];
    }, 32);
    paint(shape, grad(-16, -10, 18, 11, '#fff', '#9cbede'));
    each(32, (j) => {
      let d = q * 119 * hash(457 - j);
      dot(d * cos(j), d * sin(j), range(j, 1, 4), '#f8fffc');
    });
    end();
  }
  glow(X + 268, 421, 112, 57, '#ffe3a1', 0.16 + 0.35 * S(45, 58, n));
  end();
  each(73, (i) => {
    let x = rem(1422 * hash(i) - t * 142, 1422) - 55,
      y = rem(hash(445 - i) * 931 + t * range(211 - i, 164, 342), 928) - 66;
    glow(x, y, 6, 11, '#f0fbff', 0.86, 0.52);
  });
  vignette(0.35);
}

function quake({ src, n, t, signal }) {
  let q = n - 45,
    r = q * 0.041667;
  let impulse = q < 0 ? 0 : exp(-q * 0.143);
  let shake = impulse * 7.6;
  let y = 12 + shake * cos(q * 2.51);
  img(src, 63 + shake * sin(2.19 * q), y, 1120, 630, 0, 0, W, H);
  let x = 647,
    Y = 615;
  dust(t, 64, 0.31);
  if (q < 0) return;
  let d = 31.7 * q;
  glow(x, Y, 304, 52, '#ffba53', impulse * 0.76);
  if (d < 961) {
    let h = d * 0.239;
    for (let k = 0; k < 3; k++) {
      arc(
        x,
        Y,
        max(0, d - 13 * k),
        -0.043,
        PI + 0.13,
        tint('#ffda8b', (0.61 * S(791, 227, d)) / (1 + k)),
        5 - k,
        h,
      );
    }
  }
  each(219, (i) => {
    let dt = r - hash(9 + i) * 0.099;
    if (dt < 0 || dt > 1.36) return;
    let sign = i % 2 ? 1 : -1,
      s = range(41 + i, 190, 636),
      a = hash(689 - i);
    let xx = x + sign * (range(88 - i, 42, 97) + s * dt),
      yy = Y + dt * (-134 - 524 * a + dt * 769);
    if (yy > 651 || xx < 0 || xx > 1280) return;
    let sz = range(91 - i, 1, 8) * (0.76 + 0.61 * a),
      white = i % 3 === 1;
    save(xx, yy, dt * 13 + i, sz, sz, S(645, 588, yy));
    paint(
      [-0.91, -0.26, -0.4, -0.7, 0.38, -0.89, 1, -0.16, 0.23, 0.66, -0.57, 0.84],
      white ? '#b69a6c' : '#60452e',
    );
    paint([-0.8, -0.24, -0.4, -0.7, 0.38, -0.89, 0.75, -0.18], white ? '#f8deaa' : '#95836b');
    end();
  });
  fade(impulse * 0.48, () => fill('#fcbb75'));
  vignette(0.31);
}
function boltline(a, b, depth, key, scale = 0.212) {
  if (depth <= 0) return [a, b];
  let m = pt(a, b, 0.42 + hash(key + 0.53) * 0.16);
  let amp = hypot(b[0] - a[0], b[1] - a[1]) * scale;
  m[0] += range(key, -amp, amp);
  m[1] += range(293 - key, -0.36 * amp, 0.36 * amp);
  return [
    ...boltline(a, m, depth - 1, key * 3 + 8, scale).slice(0, -1),
    ...boltline(m, b, depth - 1, key * 3 + 9, scale),
  ];
}
function tempest({ n, t, assets }) {
  plate(assets.storm);
  let q = n - 43,
    charge = pulse(41, 7, n),
    primary = clamp(pulse(43, 1.64, n) + 0.68 * pulse(50, 1.1, n) + 0.29 * pulse(60, 2.39, n));
  let after = primary + 0.5 * pulse(47, 6.78, n);
  glow(699, 116, 631, 237, '#596dda', charge * 0.54);
  mode('screen', () => {
    fade(0.37 * after, () => img(assets.storm, 0, 0, W, H));
    glow(680, 210, 779, 516, '#698cff', 0.38 * after);
    glow(704, 448, 399, 102, '#a1bcff', 0.39 * after);
    let main = boltline([903, -9], [670, 448], 7, 21, 0.273);
    let head = floor(128 * S(33, 43, n));
    if (q < 0 && head > 0) {
      line(main.slice(0, head), '#c0deff', 1.3);
      glow(...main[head], 51, 49, '#a8bdff', 0.56);
    }
    if (q >= 0 && q < 26) {
      let amplitude = max(primary, 0.37 * exp(-q * 0.147));
      for (let i = 0; i < 26; i++) {
        let j = round(range(i + 189, 4, 102)),
          p = main[j];
        let w = range(231 - i, 72, 297),
          a = range(46 - i, 0.82, 2.59);
        let target = [p[0] + cos(a) * w * 1.78, min(438, p[1] + sin(a) * w)];
        let branch = boltline(p, target, 5, i + 134, 0.22);
        line(branch, tint('#4469ff', 0.33 * amplitude), 5);
        line(branch, tint('#bcdaff', 0.85 * amplitude), range(i + 17, 1, 2.45));
        for (let k = 0; k < 3; k++) {
          let p = branch[round(hash(i + 391 * k) * 24)];
          line(
            boltline(p, [p[0] + 67 * cos(i * k), min(449, p[1] + 62)], 3, k + 51 * i),
            tint('#84a4ff', amplitude * 0.68),
            1,
          );
        }
      }
      for (let k of [46, 23, 13, 7, 4])
        line(main, tint(k > 6 ? '#567afa' : '#e0fbff', (amplitude * 4.33) / k), k);
      line(main, tint(cream, amplitude), 3);
      glow(670, 448, 126, 44, '#ccdfff', amplitude);
    }
    reflection(t, 538, 570, 673, '#7b91fd', after * 0.56);
  });
  for (let i = 0; i < 104; i++) {
    let x = rem(1344 * hash(i) - t * 139, 1399) - 12,
      y = rem(940 * hash(i + 67) + 659 * t, 950) - 71;
    seg(x, y, x - 6.6, y + 28, '#c5d7ff26', 1.38);
  }
  vignette(0.29);
}
function wave({ t }) {
  fill(grad(0, 0, 0, 720, '#060b23', '#081336', '#020818'));
  glow(530, 288, 767, 319, '#1d3a8d', 0.36);
  const cols = Array.from({ length: 72 }, (_, i) => {
    let u = i / 71;
    return u < 0.5 ? mix('#295fe2', '#38f5e5', u * 2) : mix('#38f5e5', '#fff6a6', u * 2 - 1);
  });
  const dots = Array.from({ length: 72 }, () => []);
  for (let z = 0; z < 104; z++) {
    let s = z / 103,
      k = 0.49 + 1.24 * s ** 1.46;
    for (let j = -96; j <= 96; j++) {
      let x = j * 10.7,
        phase = x * 0.0082 + 0.104 * z - 2.22 * t;
      let h =
        67 * sin(phase) +
        41 * cos(x * 0.0043 - z * 0.125 + t * 2.56) +
        23 * sin(0.015 * x + z * 0.152 - t * 1.2);
      let X = 640 + k * (x + 75 * cos(0.49 * t)),
        Y = 203 + s * 362 + k * h;
      if (X < 0 || X > 1280 || Y > 720) continue;
      let idx = round(71 * clamp(0.48 - 0.00374 * h + 0.107 * cos(0.65 * z + phase * 1.25)));
      let r = k * (1.58 + idx / 115);
      dots[idx].push([X, Y, r]);
    }
  }
  const c = ctx();
  for (let j = 0; j < 72; j++) {
    c.beginPath();
    for (let [x, y, r] of dots[j]) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, T);
    }
    c.fillStyle = cols[j];
    c.fill();
  }
  mode('screen', () => {
    for (let j = 64; j < 72; j++)
      for (let [x, y, r] of dots[j]) glow(x, y, r * 3.14, r * 2.6, cols[j], 0.24);
  });
  vignette(0.44);
}
module.exports = {
  153: paletteFall,
  154: compass,
  155: gestures,
  156: rail,
  157: quake,
  158: tempest,
  159: wave,
  boltline,
};
