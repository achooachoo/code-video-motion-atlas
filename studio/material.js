'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  pow,
  exp,
  atan2,
  round,
  T,
  W,
  H,
  clamp,
  L,
  S,
  pulse,
  hash,
  range,
  trace,
  each,
  tint,
  mix,
  ctx,
  layer,
  save,
  end,
  mode,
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
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { get, field, rnd, raster } = require('./pixel');
const { dust, steel, board, mat, rays, ground } = require('./art');
const ink = '#0c1931';
function printPear(name, color) {
  return layer(name, () => {
    fill('#fff');
    let shape =
      'M-22 -161 C-97 -137 -73 -70 -132 -12 C-222 95 -159 212 -17 202 C102 211 230 131 140 12 C81 -74 105 -183 8 -159Z';
    save(640, 381);
    let p = paint(shape, color);
    paint(
      'M-2 -153 Q-94 -255 -165 -208 Q-129 -128 -2 -153 M1 -154 Q8 -233 66 -249 L79 -238 Q21 -203 12 -144Z',
      color,
    );
    line('M-21 -159 L-135 -201 M-42 -166 L-66 -196 M-68 -174 L-95 -153', '#fff', 5);
    save();
    clip(p);
    for (let j = 0; j < 128; j++) {
      let y = -183 + 3.16 * j,
        x = 140 + 29 * sin(0.035 * y);
      line([x - 35 + 40 * sin(y * 0.022), y, x + 53, y - 31], '#fff', 1.9);
    }
    each(421, (i) => {
      let x = range(i, -169, 128),
        y = range(176 - i, -107, 234);
      if (x > -81 && i % 5) return;
      ellipse(x, y, hash(541 - i) * 2.82 + 0.74, 1.86, '#fff', null, 0, -0.54);
    });
    line('M-18 -121 Q-65 -58 -67 -18 M-80 -1 Q-130 59 -104 120 M-100 128 Q-97 141 -83 146', '#fff', 13);
    end();
    end();
    for (let [x, y] of [
      [362, 135],
      [920, 586],
    ]) {
      dot(x, y, 16, null, color, 2.7);
      seg(x - 25, y, x + 25, y, color, 2.5);
      seg(x, y - 25, x, y + 25, color, 2.5);
    }
  });
}
function registration({ u }) {
  img(
    layer('proof', () => {
      board();
      mat(174, 43, 931, 641, '#fff0cf');
      type('P Y R U S', 271, 604, 32, ink, 'serif', 600);
      type('02  /  02', 969, 601, 19, ink, 'mono', 600);
      for (let j = 0; j < 2; j++) rect(971 + 33 * j, 81, 28, 28, j ? '#ed205e' : '#039ba6');
      save(139, -7, 0.101);
      rect(0, 0, 67, 769, steel(2, 23, 80, 23));
      for (let j = 1; j < 87; j++) seg(j % 5 ? 41 : 17, 9 * j, 67, 9 * j, ink, 2);
      end();
      texture(0.74, 49);
    }),
    0,
    0,
  );
  let a = S(0.059, 0.342, u),
    b = S(0.28, 0.723, u);
  mode('multiply', () => {
    save(51 * (1 - a), -32 * (1 - a));
    img(printPear('blue', '#00a8bf'), 0, 0);
    end();
    save(-104 * (1 - b) + 3, 33 * (1 - b) - 2);
    img(printPear('carmine', '#ed2464'), 0, 0);
    end();
  });
  vignette(0.29);
}
function plaster() {
  return layer('plaster', () => {
    fill(grad(320, 38, 970, 564, '#e5eef4', '#a8bbc3', '#4c6067'));
    paint(
      [0, 568, 799, 382, 1280, 506, 1280, 720, 0, 720],
      grad(610, 445, 720, 719, '#79848b', '#e9e8e0'),
    );
    paint([590, 588, 969, 498, 1230, 554, 805, 686], '#485665');
    paint([267, 509, 665, 414, 990, 507, 588, 639], '#edf0e8');
    paint([267, 509, 588, 639, 588, 714, 267, 586], '#a6adb0');
    paint([588, 639, 990, 507, 990, 578, 588, 714], '#404a54');
    ellipse(749, 542, 179, 34, '#212e3e9e', null, 0, -0.095);
    ground(624, 553, 207, 29, 0.8);
    dot(
      625,
      324,
      229,
      radial(
        494,
        189,
        361,
        '#fffef9',
        [0.367, '#e0e2db'],
        [0.59, '#abafb4'],
        [0.821, '#292f3a'],
        [0.915, '#192538'],
        '#3c4751',
      ),
    );
    texture(0.26);
  });
}
function halftone({ u }) {
  let base = plaster(),
    sweep = L(-18, 1302, S(0.097, 0.862, u));
  img(base, 0, 0);
  let screen = layer('ink-screen', () => {
    const d = get(base);
    fill('#ffebbb');
    let angle = PI / 7,
      a = cos(angle),
      b = sin(angle),
      pitch = 13;
    for (let j = -68; j < 89; j++)
      for (let k = -70; k < 74; k++) {
        let x = 640 + pitch * (k * a - j * b),
          y = 360 + pitch * (k * b + j * a);
        if (x < -9 || x > 1289 || y < -9 || y > 729) continue;
        let i = 4 * (clamp(round(y), 0, 719) * 1280 + clamp(round(x), 0, 1279));
        let tone = clamp(1 - (d[i] * 0.68 + d[i + 1] * 0.32) / 258);
        dot(x, y, pitch * sqrt(tone / PI) * (1 + 0.18 * tone), ink);
      }
    texture(0.47);
  });
  save();
  clip([0, 0, sweep, 0, sweep, H, 0, H]);
  img(screen, 0, 0);
  end();
  seg(sweep, 0, sweep, H, '#f84522', 4);
}
function marbling({ t }) {
  let p = raster('veins', 800, 450, (d, w, h) => {
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        let X = (x / w) * 3.68,
          Y = (y / w) * 3.68;
        let dx = field(X + 0.067 * t, Y - 0.098 * t, 520, 5) - 0.5;
        let dy = field(X - 0.039 * t + 1.13 * dx, Y + 0.17 * t, 73, 5) - 0.5;
        let wave = field(X + dx * 1.43, Y + 1.48 * dy, 11, 6) - 0.5;
        let r = wave * 0.36 + 0.65 * dx + 0.89 * dy + (X / 2 + Y - 1.954) * 0.73;
        let depth = exp(-r * r * 6.78),
          v = abs(sin(12 * r + 1.3 * wave)),
          edge = exp(-v * 8.4);
        let copper = depth * (0.46 + pow(0.5 + 0.5 * cos(r * 22), 2) * 0.66 + wave * 0.61);
        let shine = edge * depth * (1.21 + 0.72 * dy + 0.32 * sin(X * 4.3 + t * 0.49));
        let oil = 26 * exp(-((r + 0.52) ** 2) * 52);
        d[i] = 8 + 193 * shine + 148 * copper;
        d[i + 1] = 15 + oil + 154 * shine + 52 * copper;
        d[i + 2] = 27 + oil + 79 * shine + 11 * copper;
        d[i + 3] = 255;
      }
  });
  img(p, 0, 0, W, H);
  mode('screen', () => {
    glow(430 + 160 * t, 469 - 55 * t, 368, 256, '#ffb355', 0.13);
  });
  texture(0.28);
  vignette(0.53);
}
function glass({ u, t }) {
  fill(radial(640, 360, 722, '#17424a', '#09112a', '#070c17'));
  let t0 = t * 1.12;
  glow(640, 360, 512, 511, '#177778', 0.33);
  save(640, 360, t * 0.086);
  let seam = '#170d23',
    gold = '#ebb455';
  const jewel = (q, c, b = 3) => {
    paint(q, c, seam, b + 5);
    line([...q, q[0]], '#ffce70', b * 0.54);
  };
  for (let s = 0; s < 8; s++) {
    save(0, 0, (s * PI) / 4, 1, s % 2 ? -1 : 1);
    // Pair adjacent wedges by reflecting every second sector.
    if (s % 2) ctx().rotate(-PI / 4);
    clip([[0, 0], ...trace((v) => [330 * cos((v * PI) / 4), 330 * sin((v * PI) / 4)], 81)]);
    dot(0, 0, 339, grad(67, 0, 294, 88, '#204559', '#152740', '#6e1626'));
    for (let i = 0; i < 9; i++) {
      let r = 194 + 56 * sin(i * 1.93 + t0 * 0.54);
      save(0, 0, i * 0.192 - 0.3 + 0.213 * sin(t0 + i * 0.21));
      jewel(
        [
          [82, 0],
          [r, -46],
          [301, 0],
          [r, 46],
        ],
        i % 2 ? '#053f49' : '#cb3642',
        2,
      );
      jewel(
        [
          [r - 66, 0],
          [r, -25],
          [r + 69, 0],
          [r, 25],
        ],
        i % 2 ? '#fdb340' : '#48dbc0',
        2,
      );
      end();
    }
    save(0, 0, PI / 8 + 0.17 * sin(t0 * 0.73));
    let r = 108 + 25 * sin(t0);
    jewel(
      [
        [11, 0],
        [64, -49],
        [r + 64, 0],
        [64, 49],
      ],
      '#9f1e46',
    );
    jewel(
      [
        [22, 0],
        [66, -31],
        [r + 14, 0],
        [66, 31],
      ],
      '#ffc84d',
    );
    ellipse(71, 0, 24, 11, '#01454d');
    end();
    for (let j = 0; j < 6; j++) {
      let a = (j * PI) / 24;
      save(0, 0, a);
      jewel(
        [
          [245, 0],
          [295, -32],
          [333, 0],
          [295, 32],
        ],
        j % 2 ? '#006c6f' : '#d64224',
      );
      dot(296, 0, 10, '#ffe752', seam, 3);
      end();
    }
    end();
  }
  for (let r of [324, 333, 345]) dot(0, 0, r, null, gold, 3);
  each(80, (i) => dot(339 * cos((i * T) / 80), 339 * sin((i * T) / 80), 4.26, i % 2 ? gold : '#52c8ab'));
  dot(0, 0, 25, radial(-6, -10, 29, '#fff9b7', '#ea772d', '#600725'), gold, 4);
  end();
  texture(0.34);
  vignette(0.3);
}

function chrome({ u, t }) {
  img(
    layer('ceramic', () => {
      fill(grad(10, 0, 1280, 604, '#0d1b34', '#164652', '#8b9d92'));
      rays(944, -241, 1.94, '#fff7d9', 0.12);
      rect(0, 545, 1280, 175, grad(0, 545, 0, 694, '#455b60', '#132937'));
      glow(858, 601, 351, 53, '#edffde', 0.22);
      ground(620, 618, 400, 48, 0.8);
      rect(
        416,
        544,
        448,
        68,
        grad(414, 0, 863, 0, '#53626b', '#abb5bc', '#fef9db', '#cce1e4', '#76868e'),
        24,
      );
      ellipse(640, 606, 223, 29, grad(416, 0, 850, 0, '#617078', '#c2cfce', '#fcfff4', '#91a3a1'));
      rect(417, 550, 446, 52, grad(416, 0, 850, 0, '#617078', '#c2cfce', '#fcfff4', '#91a3a1'));
      ellipse(640, 548, 224, 46, grad(419, 0, 857, 0, '#cad9d7', '#f6fae2', '#e2efe8'), '#f7ebc9', 3);
      ground(624, 549, 182, 38, 0.92);
      texture(0.31);
    }),
    0,
    0,
  );
  const metal = S(0.201, 0.823, u),
    az = t * 0.464,
    ca = cos(az),
    sa = sin(az);
  const globe = raster('lathe', 520, 520, (d, w, h) => {
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        let X = (x - 259.5) / 257,
          Y = (y - 259.5) / 257,
          f = 1 - X * X - Y * Y;
        if (f < 0) continue;
        let Z = sqrt(f),
          v = 2 * Z * Y,
          a = 2 * Z * X,
          b = 2 * Z * Z - 1;
        let r = X * ca + Z * sa,
          v0 = -X * sa + Z * ca;
        let scale = atan2(v0, r);
        let raw = sin(
          77 * (Y + 0.114 * r + 0.07 * sin(scale * 3 + Y * 6) + 0.13 * r * r) + 0.39 * sin(Y * 181),
        );
        let lambert = clamp((0.89 * Z - 0.52 * X - 0.47 * Y) * 0.83);
        let m = S(-0.183, 0.19, metal - 0.086 * raw - 0.58 * exp(-f * 2.57) - 0.196 - 0.05 * Y);
        let rough = L(0.38, 0.017, metal);
        let A = atan2(a, b) + 0.48 * sin(az);
        let sky = S(rough + 0.009, -rough - 0.009, v);
        let glint = pulse(-0.62, 0.25, A) * pulse(-0.38, 0.24, v);
        let stripe = S(0.19 + rough, 0.16 - rough, abs(A - 1.23)) * 0.91 * S(0.55, 0.43, abs(v + 0.1));
        let window =
          S(0.65 + rough, 0.59 - rough, abs(A + 0.98)) *
          S(0.791, 0.73, abs(v + 0.26)) *
          (1 - 0.35 * pulse(-0.87, 0.04, A)) *
          (1 - 0.61 * pulse(-0.36, 0.031, v));
        let amb = 19 + sky * (132 - v * 64) + 0.29 * (1 - f) * 175 + 98 * pulse(0.83, 0.126, v);
        let beam =
          glint * 163 + stripe * 172 + window * (104 - 51 * sky) + 0.55 * pulse(0.045, 0.032, v) * 114;
        let C = (1 + 0.177 * raw + 0.07 * rnd(x, y)) * (0.29 + lambert * 0.829);
        d[i] = L(201 * C + glint * 36, amb * 0.91 + beam, m);
        d[i + 1] = L(97 * C + raw * 16 + glint * 32, amb + beam, m);
        d[i + 2] = L(42 * C + raw * 9 + glint * 21, amb * 1.064 + beam + 6, m);
        d[i + 3] = 255;
      }
  });
  img(globe, 380, 35, 520, 520);
  glow(639, 553, 122, 21, ink, 0.69);
  vignette(0.43);
}
let dish;
function seed(n) {
  let a = new Float32Array(n * n).fill(1),
    b = new Float32Array(n * n);
  for (let j = 0; j < 23; j++) {
    let theta = hash(j + 781) * T,
      r = range(j + 738, 0.042, 0.353) * n,
      cx = round(n / 2 + r * cos(theta)),
      cy = round(n / 2 + r * sin(theta));
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        let i = (y + cy) * n + x + cx;
        if (x * x + y * y > 17) continue;
        a[i] = 0.49;
        b[i] = 0.38 + 0.16 * rnd(x, y, j);
      }
  }
  return { a, b, A: new Float32Array(n * n), B: new Float32Array(n * n), steps: 0, n };
}
// A deterministic reaction–diffusion pattern. The four buffers form two time slices.
function evolve(state) {
  let { n, a, b, A, B } = state;
  A.set(a);
  B.set(b);
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1, i = n * y + 1; x < n - 1; x++, i++) {
      let s = a[i],
        v = b[i],
        k = s * v * v;
      A[i] = s + 0.165 * (a[i + 1] + a[i - 1] + a[i + n] + a[i - n] - 4 * s) - k + 0.037 * (1 - s);
      B[i] = v + 0.079 * (b[i + 1] + b[i - 1] + b[i + n] + b[i - n] - 4 * v) + k - 0.0974 * v;
    }
  }
  state.a = A;
  state.b = B;
  state.A = a;
  state.B = b;
  state.steps++;
}
function labyrinth({ n, t, u }) {
  let N = 164,
    goal = round(2.4 * n + 7.8 * n ** 1.042);
  if (!dish || goal < dish.steps) dish = seed(N);
  while (dish.steps < goal) evolve(dish);
  img(
    layer('bench', () => {
      fill(grad(0, 0, W, H, '#022a2d', '#305965', '#102533'));
      for (let j = 0; j < 18; j++) seg(j * 110 - 436, 0, j * 110 - 144, H, '#a6d8e316', 2.2);
      rays(176, -123, 0.96, '#9de2da', 0.092);
      texture(0.44);
      dot(661, 377, 331, '#0512226d');
      glow(648, 398, 391, 391, '#06131d', 0.83);
      dot(640, 360, 323, grad(466, 74, 807, 723, '#0e4049', '#011e31', '#006065'), '#7fabb0', 8);
    }),
    0,
    0,
  );
  let screen = raster('cells', N, N, (d, w, h) => {
    let q = dish.b;
    for (let i = N; i < N * (N - 1); i++) {
      let e = q[i],
        v = e * 2.91,
        l = clamp(0.56 + 1.91 * (q[i + 1] + q[i + N] - q[i - 1] - q[i - N]));
      if (v < 0.01) continue;
      let edge = pulse(0.145, 0.061, e),
        k = i * 4;
      d[k] = 11 + 49 * v * l + 134 * edge * l;
      d[k + 1] = 115 + 122 * l + 54 * v + 26 * edge;
      d[k + 2] = 148 + 106 * l - 39 * v;
      d[k + 3] = 253 * S(0.012, 0.179, e);
    }
  });
  save();
  clip(dot(640, 360, 294, null));
  img(screen, 339, 59, 602, 602);
  glow(587 + 60 * sin(t), 137, 318, 184, '#baf8f7', 0.18);
  end();
  for (let r of [299, 303, 317, 323, 329])
    dot(
      640,
      360,
      r,
      null,
      grad(320, 49, 938, 686, '#eeffff', '#6a8c94', '#3b656f', '#f4ffd7'),
      r === 323 ? 4.9 : 2,
    );
  arc(640, 360, 310, 3.49, 4.32, '#d8fff8', 6);
  arc(640, 360, 310, 0.537, 1.044, '#d8fff8', 3.6);
  glow(467, 102, 49, 33, '#d3feff', 0.36);
  vignette(0.39);
}
function lunar({ assets, u, t }) {
  let base = layer('moonface', () => {
    fill('#08142a');
    img(assets.moon, 0, -46, 1280, 720);
  });
  let sky = layer('stars', () => {
    fill(radial(629, 374, 729, '#234480', '#0b2246', '#040a1c'));
    each(1854, (i) =>
      dot(
        1280 * hash(i + 746),
        720 * hash(i + 71),
        range(i, 0.36, 1.48),
        tint('#bfe3f7', hash(12 - i) * 0.69),
      ),
    );
    texture(0.26);
  });
  img(sky, 0, 0);
  let l = L(301, 989, S(0.09, 0.849, u));
  glow(463, 342, 406, 401, '#58c1ec', 0.17);
  save();
  clip(dot(640, 363, 294, null));
  img(base, 0, 0);
  let glyph = layer('moonglyph', () => {
    fill('#071222');
    const ramp = ' .:-+*=ox#%8@',
      buf = get(base);
    for (let y = 61; y < 669; y += 13)
      for (let x = 340; x < 960; x += 9) {
        let z = 0;
        for (let j = -6; j <= 6; j++)
          for (let i = -4; i <= 4; i++) z += buf[4 * ((y + j) * 1280 + x + i) + 1];
        let q = clamp(z / (117 * 209)) ** 0.83;
        let c = mix('#26629b', '#fff0b9', q);
        center(ramp[clamp(round(q * 12), 1, 12)], x, y, 14, c, 'mono', q > 0.47 ? 700 : 500);
      }
  });
  save();
  clip([0, 0, l, 0, l, H, 0, H]);
  img(glyph, 0, 0);
  end();
  glow(l, 361, 23, 411, '#ffcf6a', 0.48);
  seg(l, 0, l, H, '#ffe49e', 2);
  end();
  dot(640, 363, 294, null, '#a0e6ff81', 1.7);
  dust(t, 54, 0.61, '#bcf6ff');
  vignette(0.26);
}
module.exports = {
  118: registration,
  119: halftone,
  120: marbling,
  121: glass,
  122: chrome,
  123: labyrinth,
  124: lunar,
};
