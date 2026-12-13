'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  max,
  floor,
  exp,
  hypot,
  atan2,
  round,
  T,
  W,
  H,
  clamp,
  ramp,
  S,
  pulse,
  rem,
  hash,
  range,
  trace,
  bez,
  resample,
  each,
  tint,
  mix,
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
  paint,
  clip,
  line,
  seg,
  ellipse,
  dot,
  polygon,
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, brass, flick, reflection } = require('./art');
const { raster, get, field, map } = require('./pixel');
const { drop } = require('./dynamics');
const ink = '#081526',
  gold = '#ffcd78',
  cream = '#fff6dc';
function caustic({ t }) {
  const pool = layer('pool', () => {
    fill(grad(0, 0, 1230, 630, '#1da5aa', '#026b83', '#054759'));
    save(640, 355, 0.277);
    for (let j = -6; j <= 6; j++)
      for (let k = -7; k <= 7; k++) {
        let x = 156 * k,
          y = 156 * j;
        rect(x, y, 156, 156, tint('#9cf8ca', hash(997 * k + j) * 0.181), 5, '#083e49', 5);
        line([x + 3, y + 154, x + 154, y + 154, x + 154, y + 4], '#82d6c6', 2.2);
      }
    end();
    each(10371, (i) => {
      let x = hash(i) * 1280,
        y = hash(i * 99 - 23) * 720;
      let r = range(i - 249, 0.35, 1.97);
      dot(x + 1.7, y + 1.9, r, '#03233970');
      dot(x, y, r, '#fff6bb51');
    });
    texture(0.68);
  });
  img(pool, 0, 0);
  let light = raster('caustic', 704, 396, (d, w, h) => {
    let heat = new Float32Array(w * h);
    // Distribute samples from two crossing swells and a short wind ripple.
    for (let y = -46; y < h + 46; y++)
      for (let x = -46; x < w + 46; x++) {
        let a = x * 0.059 + y * 0.021 - 1.86 * t + 0.84 * sin(y * 0.039 + t);
        let b = y * 0.057 - x * 0.033 + 1.51 * t + sin(0.036 * x - 0.86 * t);
        let c = 0.83 * sin(0.081 * x + 0.071 * y - 1.57 * t) + 0.38 * cos(0.052 * x + 0.121 * y + t);
        let u = x + 16.2 * sin(a) - 10.3 * sin(b) + 5.3 * c,
          v = y + 6.2 * sin(a) + 17.5 * sin(b) + 6.3 * c;
        if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) continue;
        let i = floor(u) + w * floor(v),
          dx = rem(u),
          dy = rem(v);
        heat[i] += (1 - dx) * (1 - dy);
        heat[i + 1] += dx * (1 - dy);
        heat[i + w] += dy * (1 - dx);
        heat[i + 1 + w] += dx * dy;
      }
    for (let i = 0; i < heat.length; i++) {
      let v =
        heat[i] * 0.48 +
        0.13 * ((heat[i + 1] || 0) + (heat[i - 1] || 0) + (heat[i + w] || 0) + (heat[i - w] || 0));
      let f = (1 - exp(-v * 0.139)) ** 0.89,
        j = i * 4;
      d[j] = 210;
      d[j + 1] = 251;
      d[j + 2] = 197;
      d[j + 3] = f * 252;
    }
  });
  mode('screen', () => {
    img(light, 0, 0, W, H);
    fade(0.4, () => blurred(7, () => img(light, 0, 0, W, H)));
  });
  vignette(0.36);
}
function windowPanel() {
  return layer(
    'lacquer',
    () => {
      save(514, 514);
      rect(-515, -515, 1030, 1030, '#6b1816');
      for (let size of [506, 483, 470, 183, 174]) {
        rect(
          -size,
          -size,
          2 * size,
          2 * size,
          null,
          6,
          brass(-size, -size, size, size),
          size === 483 ? 21 : 9,
        );
      }
      for (let j = 0; j < 4; j++) {
        save(0, 0, (j * PI) / 2);
        paint(
          [-462, -462, 462, -462, 183, -184, -183, -184],
          grad(-421, -360, 496, -380, '#be3225', '#671612', '#e14e21', '#741417'),
        );
        line([-461, -460, 461, -460, 182, -185, -182, -185, -461, -460], gold, 6);
        for (let k = -2; k <= 2; k++) {
          let x = 132 * k;
          save(x, -334, PI / 4);
          rect(-44, -44, 88, 88, '#0a3238', 6, gold, 6);
          rect(-31, -31, 62, 62, null, 4, '#ee6b26', 4);
          paint(polygon(0, 0, 26, 4, PI / 4), gold);
          dot(0, 0, 12, '#972b1b');
          end();
        }
        for (let s of [-1, 1]) {
          save(0, 0, 0, s, 1);
          line([15, -429, 349, -429, 349, -387, 384, -387, 384, -425, 428, -425, 428, -402], gold, 9);
          line(
            [
              14, -236, 169, -236, 169, -285, 134, -285, 134, -256, 65, -256, 65, -214, 23, -214, 23,
              -233,
            ],
            '#ffde8a',
            6,
          );
          end();
        }
        end();
      }
      end();
    },
    1028,
    1028,
  );
}
function tunnel({ n, N }) {
  fill(ink);
  let q = 3 ** (n / N);
  for (let j = -1; j < 7; j++) {
    let size = (608 * q) / 3 ** j;
    if (size < 0.42) break;
    img(windowPanel(), 640 - size / 2, 360 - size / 2, size, size);
  }
  glow(640, 360, 65, 66, '#ff9f3a', 0.6);
  texture(0.27);
  vignette(0.49);
}
function twister({ u, t, src }) {
  img(src, 80, 90, 1120, 630, 0, 0, W, H);
  let X = 641 + 115 * u + 28 * sin(PI * u),
    Y = 541,
    alpha = S(0.013, 0.28, u);
  let funnel = raster('weather', 402, 292, (d, w, h) => {
    for (let j = 0, i = 0; j < h; j++) {
      let m = j / h,
        k = 34 + 119 * (1 - m) ** 2.1;
      let center = 199 + 27 * sin(m * 6 + t * 1.8) * (1 - m);
      for (let x = 0; x < w; x++, i += 4) {
        let b = (x - center) / k;
        if (abs(b) > 1.43) continue;
        let v = field(x * 0.022 - t * 1.28, j * 0.074 + t * 1.1, 324, 4);
        let rib = 0.5 + 0.5 * sin(94 * m + 2.6 * b + v * 4 + 4.92 * t);
        let density = S(1.32, 0.15, abs(b) + v - 0.48) * S(0.01, 0.3, m) * S(1, 0.94, m);
        let lum = 37 + 64 * v + 23 * rib + 37 * b;
        d[i] = lum + 85 * m ** 6;
        d[i + 1] = lum + 47 * m ** 6;
        d[i + 2] = lum + 11;
        d[i + 3] = density * (136 + 87 * v) * alpha;
      }
    }
  });
  img(funnel, X - 370, -23, 746, 591);
  glow(X, Y, 206, 63, '#b18b67', 0.57 * alpha);
  each(126, (i) => {
    let m = rem(hash(i) + t * 0.46),
      a = i * 8.42 + t * 5.51;
    glow(
      X + sin(a) * m * 135,
      Y - 94 * m + 21 * cos(a),
      58,
      33,
      i % 3 ? '#b48c64' : '#74553c',
      0.106 * alpha * sin(m * PI),
    );
  });
  each(236, (i) => {
    let v = rem(hash(i) + t * range(17 - i, 0.247, 0.453)),
      a = 5.793 * t + 7 * i,
      r = range(i - 435, 46, 104) * (1 + 2.3 * v ** 3);
    let x = X + r * cos(a),
      y = Y + sin(a) * r * 0.186 - v * 433;
    let opacity = (0.56 + 0.39 * sin(a)) * S(1, 0.44, v) * S(0, 0.084, v);
    let z = range(237 - i, 1.1, 5.6);
    seg(
      x,
      y,
      x + z * sin(a) * 1.76,
      y - z * 0.58,
      tint(i % 4 ? '#2d211e' : '#ba9875', opacity * alpha * 0.72),
      z * 0.48,
    );
  });
  vignette(0.35);
}
function poolBed() {
  return layer('stones', () => {
    fill(grad(46, 43, 850, 706, '#113435', '#1e5055', '#123c47'));
    for (let j = 0; j < 31; j++)
      for (let i = 0; i < 49; i++) {
        let k = i + j * 49,
          x = i * 28 + 13 * sin(38 * k),
          y = j * 26 + sin(317 * k) * 8;
        let s = range(k, 6, 25),
          c = mix('#284445', '#9c885d', hash(16 - k));
        ellipse(
          x,
          y,
          s,
          0.74 * s,
          radial(x - 5, y - 4, s, mix(c, '#d7d99d', 0.43), c, '#163136'),
          '#0b2b36',
          1.72,
          k,
        );
      }
    fill('#064a59a9');
    texture(0.68);
  });
}
function ripples({ t }) {
  let src = get(poolBed());
  let v = raster('ring', 736, 414, (d, w, h) => {
    const r1 = map('left', w, h, (x, y) => hypot(x - 261, y - 179)),
      r2 = map('right', w, h, (x, y) => hypot(x - 462, y - 227));
    function slope(r, q) {
      let a = q - r / 119;
      return a < 0 ? 0 : cos(a * 10.43) * S(0, 0.23, a) * exp(-0.85 * a) * S(469, 94, r);
    }
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i++) {
        let a = slope(r1[i], t - 0.79),
          b = slope(r2[i], t - 1.47);
        let k = (14 * a) / (0.1 + r1[i]),
          l = (14 * b) / (0.1 + r2[i]);
        let dx = k * (x - 261) + l * (x - 462),
          dy = k * (y - 179) + l * (y - 227),
          f = (dx + dy) * 0.061;
        let o =
            4 *
            (1280 * clamp(round((720 * y) / h + dy), 0, 719) +
              clamp(round((1280 * x) / w + dx), 0, 1279)),
          j = i * 4;
        let light = 92 * f + 131 * max(0, f - 0.26) ** 2;
        d[j] = src[o] + light;
        d[j + 1] = src[o + 1] + light;
        d[j + 2] = src[o + 2] + light;
        d[j + 3] = 255;
      }
  });
  img(v, 0, 0, W, H);
  for (let [X, Y, q] of [
    [454, 311, t - 0.79],
    [803, 395, t - 1.47],
  ]) {
    if (q < 0 && q > -0.6) drop(X, Y - 690 * q * q, 13 + 42 * -q, 1.16);
    glow(X, Y, 44, 44, '#cbffff', pulse(0.06, 0.128, q));
  }
  for (let [x, y, r, a] of [
    [213, 180, 0.92, 0.6],
    [1104, 119, 1.3, -0.64],
    [164, 501, 1, -0.12],
    [930, 598, 0.93, -1.2],
  ]) {
    save(x, y, a + 0.08 * sin(t), r);
    shadow('#03132487', 9, 9, 12);
    paint('M-49 0 Q-7 -39 47 -5 Q7 39 -49 0Z', grad(0, -20, -8, 16, '#ffdb66', '#b45a19', '#8a2510'));
    shadow('#0000', 0, 0, 0);
    seg(-61, 2, 36, -4, '#ffefa9', 2);
    for (let i = 0; i < 5; i++) line([-23 + i * 11, 0, -14 + 11 * i, -11], '#ffd581a1', 1.3);
    end();
  }
  vignette(0.44);
}

const outline = [
  [-366, 54],
  [-110, 4],
  [-203, -149],
  [-286, -255],
  [-166, -205],
  [-47, -114],
  [58, -43],
  [153, -55],
  [193, -86],
  [247, -78],
  [280, -49],
  [363, -37],
  [275, -14],
  [207, 34],
  [110, 46],
  [28, 65],
  [-12, 168],
  [-81, 226],
  [-191, 259],
  [-107, 172],
  [-79, 86],
  [-135, 78],
  [-345, 211],
  [-207, 79],
  [-366, 54],
];
function dft() {
  let pts = resample(outline, 513).slice(0, -1);
  let components = Array.from({ length: 65 }, (_, j) => {
    let k = j - 32,
      x = 0,
      y = 0;
    for (let i = 0; i < pts.length; i++) {
      let a = (-T * k * i) / pts.length;
      x += pts[i][0] * cos(a) - pts[i][1] * sin(a);
      y += pts[i][0] * sin(a) + pts[i][1] * cos(a);
    }
    return { k, amplitude: hypot(x, y) / 512, phase: atan2(y, x) };
  });
  return components.sort((a, b) => b.amplitude - a.amplitude).slice(0, 38);
}
const spectrum = dft();
function locate(u, draw = false, alpha = 1) {
  let x = 641,
    y = 359;
  for (let [j, p] of spectrum.entries()) {
    let q = u * T * p.k + p.phase,
      X = x + p.amplitude * cos(q),
      Y = y + p.amplitude * sin(q);
    if (draw) {
      if (j < 11) dot(x, y, p.amplitude, null, tint('#2f6e76', alpha * (0.53 - j * 0.035)), 1.7);
      line([x, y, X, Y], tint('#082a41', alpha), j < 5 ? 4 : 2);
      if (j < 8) fade(alpha, () => dot(x, y, 5.3, '#ffcf73', '#151e33', 1.9));
    }
    x = X;
    y = Y;
  }
  return [x, y];
}
function fourier({ u }) {
  img(
    layer('paper', () => {
      fill('#f8ecce');
      for (let x = 0; x < 1280; x += 27) seg(x, 0, x, 720, x % 135 ? '#1f59661f' : '#1f596653', 1.2);
      for (let y = 0; y < 720; y += 27) seg(0, y, 1280, y, y % 135 ? '#1f59661f' : '#1f596653', 1.2);
      for (let x = 44; x < 1240; x += 10) {
        let k = x % 100 === 44;
        seg(x, 691, x, k ? 657 : 675, ink, k ? 3 : 1.5);
      }
      type('Σ', 60, 115, 78, ink, 'serif');
      type('k = 38', 132, 109, 26, ink, 'mono');
      texture(0.43);
    }),
    0,
    0,
  );
  let f = ramp(0.048, 0.934, u),
    p = locate(f, true, S(0.99, 0.93, u));
  let l = trace((v) => locate(v * f), max(2, round(f * 702)));
  paint(l, f >= 1 ? tint('#ca4623', 0.14 * S(0.94, 1, u)) : null, '#c13215', 6.1);
  dot(...p, 9, '#dd4015', cream, 3);
  type((100 * f).toFixed(1) + '%', 1061, 624, 32, ink, 'mono', 600);
  vignette(0.19);
}
function brooch({ t }) {
  img(
    layer('moth', () => {
      fill(radial(602, 241, 752, '#174160', '#101a32', '#050919'));
      each(36, (i) => {
        let x = hash(i) * 1280;
        glow(x, 344, 507, 19, '#7782ac', 0.047, 1.23);
      });
      save(646, 359, -0.116);
      for (let s of [-1, 1]) {
        save(0, 0, 0, s, 1);
        let f = 'M0 16 C82 -101 309 -278 441 -242 C513 -195 428 25 253 44 Q125 65 0 16Z';
        let b = 'M16 27 Q159 60 268 128 C412 215 271 309 132 223 Q72 181 16 27Z';
        shadow('#00091ac4', 23, 13, 31);
        paint(f, radial(269, -77, 248, '#39d0a2', '#197d80', '#062343'), brass(85, -41, 368, -193), 11);
        paint(b, radial(219, 134, 176, '#1ea999', '#11636d', '#152448'), brass(56, 91, 329, 211), 11);
        shadow('#0000', 0, 0, 0);
        for (let j = 0; j < 7; j++) {
          let end = bez(
            [
              [441, -242],
              [491, -169],
              [416, 24],
              [253, 44],
            ],
            j / 7,
          );
          line(
            trace((v) => bez([[26, 15], [136 + 9 * j, 3 - 5 * j], [268, -50 + j * 15], end], v)),
            tint(gold, 0.77),
            2.4,
          );
        }
        for (let [x, y, w, h, a] of [
          [332, -105, 60, 81, 0.685],
          [224, 153, 57, 39, 0.51],
        ]) {
          save(x, y, a);
          ellipse(0, 0, w, h, brass(-w, -h, w, h), '#ffecb4', 4);
          ellipse(0, 0, w * 0.83, h * 0.86, '#0d2330', '#14212b', 2);
          ellipse(
            0,
            -5,
            w * 0.63,
            h * 0.68,
            radial(-16, -27, 61, '#fff8c5', '#3cb8f1', '#14216b'),
            gold,
            3,
          );
          ellipse(-12, -19, 8, 12, cream);
          end();
        }
        line('M0 -78 Q25 -155 74 -186', gold, 3);
        dot(74, -186, 6, cream);
        end();
      }
      for (let i = 0; i < 10; i++) {
        let r = 26 - i * 1.79,
          y = -46 + i * 21;
        ellipse(0, y, r, r * 0.83, brass(-r, y - 9, r, y + 9), '#542617', 2);
      }
      dot(0, -87, 26, radial(-12, -98, 33, cream, '#eda33a', '#9c6316'), gold, 3);
      end();
      texture(0.46);
    }),
    0,
    0,
  );
  save(646, 359, -0.116);
  for (let s of [-1, 1]) {
    save(0, 0, 0, s, 1);
    save();
    clip(
      'M14 12 C82 -101 309 -269 435 -237 C504 -185 423 18 253 39 Q125 61 14 12Z M27 34 Q159 66 264 132 C396 209 267 302 135 217 Q77 181 27 34Z',
    );
    each(1314, (i) => {
      let x = range(56 - i, 0, 465),
        y = range(i - 813, -251, 258);
      let flash = pulse(
        x * s * 0.00168 + y * 0.0014 + range(3 * i, -0.27, 0.27),
        0.052,
        sin(t * 1.09) * 0.91,
      );
      if (hypot(x - 332, y + 105) < 62 || hypot(x - 224, y - 153) < 47) return;
      let r = range(i + 81, 1.5, 5);
      ellipse(x, y, r, r * 0.41, tint(i % 2 ? cream : gold, 0.17 + 0.78 * flash), null, 0, i);
      if (flash > 0.2 && i % 3 === 0) {
        glow(x, y, r * 5, r * 4, '#ffdd77', flash * 0.69);
        flick(x, y, flash * r * 3.6, cream, 0.23 + t * 0.14);
      }
    });
    end();
    end();
  }
  end();
  vignette(0.39);
}
function zipper({ t, u, assets }) {
  plate(assets.alley);
  reflection(t, 478, 570, 834, '#41eeee', 0.12);
  let p = S(0.124, 0.793, u),
    x = -16 + 1391 * p + 582 * S(0.78, 0.934, u),
    wide = S(0.46, 0.913, u);
  const cloth = layer('fabric', () => {
    fill(grad(171, 50, 649, 711, '#204c67', '#0e3953', '#072036'));
    for (let j = 0; j < 1440; j += 5) seg(j, 0, j - 163, 720, '#aedbff1a', 1.74);
    for (let j = 0; j < 720; j += 5) seg(0, j, 1280, j + 71, '#0921374d', 2);
    texture(0.66, 42);
  });
  let baseline = (x) => 371 + 69 * sin(x * 0.005 - 0.82);
  for (let s of [-1, 1]) {
    let edge = (X) => baseline(X) + s * (769 * wide ** 2 + 386) * S(-8, 580, x - X);
    let border = trace((v) => [v * 1310 - 15, edge(v * 1310 - 15)], 243);
    save();
    clip([...border, [1299, 361 + s * 1222], [-15, 361 + s * 1222]]);
    let shift = s * 247 * p;
    img(cloth, 0, s < 0 ? shift : 0, 1280, 720 + abs(shift));
    line(border, ink, 68);
    line(border, '#607b89', 46);
    line(border, '#19324b', 38);
    if (s === -1) {
      rect(173, 146 + shift, 284, 109, '#9c5a2b', 11, '#d49651', 3);
      center('RANGE', 315, 199 + shift, 48, cream, 'sans', 700);
    }
    end();
    for (let j = 0; j < 94; j++) {
      let a = j * 14 + (s > 0 ? 6 : 0),
        b = edge(a),
        angle = atan2(edge(a + 2) - b, 2);
      save(a, b, angle, 1, s);
      rect(-5, -1, 11, 17, brass(-5, -4, 6, 17), 3, '#341e17', 1.4);
      end();
    }
  }
  let y = baseline(x);
  save(x, y, atan2(baseline(x + 3) - y, 3));
  rect(-33, -31, 71, 64, brass(-12, -33, 3, 37), 13, '#532c12', 3);
  save(5, 0, -0.52 - 0.14 * cos(17 * u));
  rect(0, -15, 134, 33, brass(9, -15, 22, 15), 13, '#613a21', 2);
  rect(47, -6, 66, 13, ink, 6);
  end();
  boltCap();
  end();
  function boltCap() {
    dot(0, 0, 15, brass(-11, -8, 12, 7), ink, 2);
  }
  vignette(0.28);
}
module.exports = {
  160: caustic,
  161: tunnel,
  162: twister,
  163: ripples,
  164: fourier,
  165: brooch,
  166: zipper,
  dft,
  locate,
};
