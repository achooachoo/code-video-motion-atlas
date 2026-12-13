'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  hypot,
  round,
  T,
  W,
  H,
  clamp,
  L,
  ramp,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  fb,
  trace,
  tint,
  mix,
  ctx,
  off,
  layer,
  save,
  end,
  fade,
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
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { mesh } = require('./mesh');
const { lens } = require('./space');
const { plate, pine, dust, reflection, ground, wheel, brass, steel, board, flick } = require('./art');
const { series } = require('./charts');
const { field } = require('./pixel');
const ink = '#0b1724',
  gold = '#f6c168',
  cream = '#fff0c5';
function alpine({ u, t, assets }) {
  const lift = S(0.234, 0.873, u);
  plate(assets.lake, 1.181, 101 - 193 * u, -52 + 111 * lift);
  reflection(t, 502, 1142, 614, '#e2eeab', 0.22);
  save(-371 * u, 676 - 323 * lift);
  img(
    layer(
      'village',
      () => {
        paint([0, 101, 636, -9, 1481, 0, 1760, 96, 1760, 511, 0, 511], '#475747');
        for (let j = 0; j < 114; j++) {
          let x = hash(j + 198) * 1650,
            y = range(j * 531, 8, 237);
          pine(x, y, range(j - 543, 40, 126), j % 3 ? '#203b36' : '#1a3835');
        }
        for (let row = 0; row < 4; row++)
          for (let i = 0; i < 17; i++) {
            let x = i * 105 + range(row * 922 + i, -28, 28),
              y = range(i + row * 219, 55, 111) + row * 53;
            save(x, y, 0, range(row * 31 + i, 0.41, 0.89));
            rect(0, -50, 79, 68, '#f9c993');
            rect(79, -49, 64, 69, '#aa6c42');
            paint([-9, -49, 34, -91, 80, -49], '#ffe0b1');
            paint([34, -91, 106, -91, 152, -45, 81, -45], i % 3 ? '#a8321d' : '#1f3444');
            for (let j = 0; j < 5; j++) rect(j * 29 + 9, -32, 11, 25, ink);
            end();
          }
      },
      1760,
      661,
    ),
    0,
    0,
  );
  end();
  let level = 429 + 138 * lift,
    x = 521 + u * 146;
  save(0, level);
  for (let j = 0; j < 9; j++) {
    let x = rem(j * 208 - u * 846, 1872) - 239;
    const step = 208;
    paint([x, 0, x + 32, 0, x + 19, 390, x - 19, 390], ink);
    line([x + 10, 172, x + step, -2, x + step + 2, 170, x + 12, 0], '#27363a', 15);
    seg(x, 8, x + 25, 8, gold, 6);
  }
  rect(0, -9, W, 45, grad(0, -9, 0, 49, '#eab564', '#223445', '#112028'));
  rect(0, -13, W, 10, ink);
  save(x, -17);
  for (let i of [-1, 1]) {
    wheel(i * 132, -23, 27, u * 25, 8, 7);
    wheel(i * 89, -23, 27, u * 25, 8, 7);
  }
  paint([-53, -212, -4, -251, 59, -206], null, ink, 8);
  rect(-207, -213, 415, 180, grad(0, -197, 0, -25, '#ea6230', '#fb2815', '#92251b'), 27, ink, 5);
  rect(-221, -221, 442, 24, '#161f2b', 12);
  for (let i = 0; i < 7; i++) {
    let X = -193 + i * 56;
    rect(X, -182, 50, 78, grad(X, -182, X + 40, -110, '#457ca0', '#bfe8e1', '#19304b'), 7, ink, 3);
    if (i > 0 && i < 6) {
      dot(X + 24, -139, 12, ink);
      ellipse(X + 26, -115, 17, 14, ink);
    }
  }
  rect(-206, -100, 411, 16, cream);
  rect(-35, -81, 73, 39, ink, 5);
  center('M 09', 1, -60, 20, cream, 'mono', 600);
  dot(194, -66, 9, cream);
  glow(199, -65, 71, 43, gold, 0.72);
  end();
  seg(0, -266, 1280, -266, ink, 4);
  end();
  for (let j = 0; j < 8; j++) {
    let X = rem(421 * j - u * 1488, 3368) - 306;
    rect(X, level - 349, 21, 682, steel(X, 0, X + 21, 0));
    seg(X, level - 267, X + 184, level - 267, ink, 6);
  }
  save(0, 376 + 448 * lift);
  rect(0, 0, W, 26, '#101d29');
  for (let j = 0; j < 14; j++) {
    let x = rem(j * 154 - u * 2172, 2156) - 189;
    rect(x, 0, 18, 395, '#111b23');
    for (let k = 0; k < 4; k++) dot(x + 8, 19 + 55 * k, 3.7, '#e2b160');
  }
  end();
  vignette(0.37);
}
function cabinet(back = false) {
  return layer(back ? 'reverse' : 'speaker', () => {
    board();
    rect(30, 36, 1220, 668, null, 20, gold, 6);
    if (back) {
      rect(62, 62, 1156, 594, '#4b261a', 16, '#cf9452', 3);
      for (let i = 0; i < 33; i++) {
        let x = 132 + i * 32;
        rect(x, 119, 19, 282, '#171523', 9, '#90552d', 2);
      }
      rect(347, 454, 584, 143, '#c89753', 6, ink, 4);
      center('MT   92      /      AM  ·  FM', 640, 499, 34, ink, 'mono', 700);
      center('SERIAL    1964   01872', 640, 552, 30, ink, 'mono');
      for (let x of [113, 1167])
        for (let y of [97, 621]) {
          dot(x, y, 13, steel(x - 13, y, x + 11, y));
          seg(x - 7, y + 8, x + 9, y - 8, ink, 4);
        }
      return;
    }
    rect(66, 68, 1148, 585, '#191e21', 26, '#fdde91', 9);
    const basket = off(687, 548, () => {
      fill('#2e1a18');
      for (let y = 0; y < 548; y += 12) {
        for (let x = 0; x < 688; x += 13) {
          const cross = (y / 12 + x / 13) % 2;
          rect(x, y, 12, 11, cross ? '#835134' : '#bb8152', 4);
          if (cross) seg(x + 2, y + 1, x + 2, y + 10, '#f5cc8f', 3);
          else seg(x + 2, y + 2, x + 9, y + 2, '#f2c587', 3);
        }
      }
    });
    img(basket, 87, 85);
    rect(789, 75, 12, 571, brass(787, 0, 801, 0));
    center('SONORA', 999, 172, 57, '#f4cf82', 'serif', 800);
    rect(847, 213, 312, 122, '#2f4e50', 5, '#fac86f', 4);
    for (let j = 0; j <= 40; j++) {
      let x = 861 + j * 7;
      seg(x, 222, x, j % 5 ? 242 : 257, cream, j % 5 ? 1.4 : 3);
      if (j % 10 === 0) center(88 + j / 2, x, 285, 19, cream, 'mono', 700);
    }
    seg(1022, 217, 1022, 325, '#ff5b2f', 6);
    for (let x of [922, 1081]) {
      dot(x, 468, 69, null, cream, 3);
      for (let i = 0; i < 16; i++) {
        let a = 0.75 * PI + (PI * 1.5 * i) / 15;
        seg(x + 84 * cos(a), 468 + 84 * sin(a), x + 95 * cos(a), 468 + 95 * sin(a), gold, 4);
      }
    }
    texture(0.38);
  });
}
function radio({ u, t }) {
  fill(grad(0, 0, 0, H, '#101625', '#275566', '#407780', '#1b3442'));
  glow(817, 209, 541, 448, '#ffcd75', 0.36);
  ground(665, 644, 538, 91, 0.82);
  const a = series(
    [
      [0, -0.245],
      [0.089, -0.245],
      [0.261, 0.758],
      [0.447, PI],
      [0.566, PI],
      [0.876, T - 0.57],
      [1, T - 0.245],
    ],
    u,
  );
  let camera = lens(7.34, 1356, a, 0.149, 640, 323);
  const g = mesh(camera, 1.5);
  g.cylinder([0, -1.257, 0], [0, -1.117, 0], 2.01, 2.01, '#2d4143', 74, '#0b2028');
  g.cylinder([0, -1.116, 0], [0, -1.081, 0], 2, 2.01, '#d49446', 74, '#e89e51');
  g.cylinder([0, -1.081, 0], [0, -1.019, 0], 2, 1.99, '#133043', 74, '#2b3c44');
  const woodSide = layer('side', () => board());
  g.box(
    [0, -0.116, 0],
    [3.013, 1.69, 0.835],
    [cabinet(), cabinet(true), woodSide, woodSide, '#471d1a', woodSide],
  );
  for (let x of [-1.03, 1.03]) {
    g.box([x, -0.987, 0], [0.43, 0.097, 0.526], ink);
    g.box([x, 0.749, 0], [0.234, 0.069, 0.249], '#ffc769');
    g.cylinder([x, 0.76, 0], [x, 1.117, 0], 0.056, 0.056, '#ffbe60');
  }
  g.cylinder([-1.064, 1.118, 0], [1.064, 1.118, 0], 0.058, 0.058, '#ffd386');
  g.cylinder([-0.71, 1.118, 0], [0.71, 1.118, 0], 0.097, 0.097, '#64331f');
  for (let [j, x] of [0.664, 1.041].entries()) {
    g.cylinder(
      [x, -0.37, -0.408],
      [x, -0.37, -0.536],
      0.151,
      0.132,
      (v) => (sin(34 * v) > 0 ? '#d7923c' : '#7a4727'),
      66,
      '#ebba71',
    );
    g.cylinder([x, -0.37, -0.54], [x, -0.37, -0.551], 0.088, 0.091, '#f8d184', 36, '#3f2517');
    g.box([x, -0.32, -0.553], [0.012, 0.063, 0.004], cream, j * 0.17);
  }
  g.draw();
  let p = camera.xy([-0.55, 1.144, 0]);
  glow(...p, 37, 19, '#ffe2a1', pulse(0.163, 0.097, u));
  dust(t, 46, 0.23);
  vignette(0.41);
}
function cylinder(y, r, h, top, side) {
  rect(640 - r, y - h, 2 * r, h, side);
  ellipse(640, y, r, r * 0.196, side);
  ellipse(640, y - h, r, r * 0.196, top, ink, 2);
}
function explode({ t, u }) {
  fill(radial(616, 371, 797, '#1b4a55', '#142135', '#080d1a'));
  for (let i = 0; i < 13; i++) {
    let r = 72 + i * 54;
    ellipse(640, 609, r, r * 0.262, null, '#7ee9da25', 1.22);
  }
  for (let i = 0; i < 22; i++) {
    let a = (i * T) / 22;
    seg(640 + 179 * cos(a), 611 + 57 * sin(a), 640 + 806 * cos(a), 611 + 216 * sin(a), '#79a5b457', 1);
  }
  const phase = (j) =>
    S(0.093 + 0.029 * j, 0.426 + 0.033 * j, u) - S(0.647 - 0.033 * j, 0.916 - 0.029 * j, u);
  let cap = 345 - 211 * phase(0),
    piston = 386 - 120 * phase(1);
  ground(640, 613, 381, 61);
  cylinder(601, 232, 63, '#213e46', steel(408, 0, 872, 0));
  cylinder(537, 193, 21, brass(433, 500, 817, 511), brass(447, 0, 827, 0));
  ellipse(640, 513, 144, 26, '#0a0e14', '#fff4b9', 2);
  for (let x of [494, 788]) dot(x, 510, 13, steel(x - 10, 510, x + 9, 525), ink, 2);
  let a = phase(2),
    height = 64 + 19 * a,
    base = 514 - 55 * a;
  fade(phase(0) * 0.58, () => {
    save();
    ctx().setLineDash([5, 11]);
    seg(640, 61, 640, 500, '#82f7ed', 2);
    end();
  });
  for (let j = 0; j < 7; j++) {
    let q = trace((v) => {
      let k = (v + j) / 7,
        r = 97 - 46 * k,
        b = T * v - 0.66;
      return [640 + r * sin(b), base - height * k + 13.5 * cos(b)];
    }, 61);
    line(q, ink, 13);
    line(q, steel(526, 0, 759, 0), 9);
  }
  cylinder(piston + 66, 49, 86, '#ffdda0', brass(589, 0, 684, 0));
  cylinder(piston + 7, 101, 28, '#d79342', brass(535, 0, 748, 0));
  let y = cap;
  cylinder(y + 39, 145, 39, '#f9a869', brass(496, 0, 787, 0));
  cylinder(
    y + 15,
    186,
    62,
    grad(506, y - 70, 754, y - 19, '#ff5d3f', '#d61116', '#821227'),
    grad(449, 0, 827, 0, '#600625', '#fc321b', '#ff9673', '#ea171c', '#700b21', '#f96327'),
  );
  ellipse(640, y - 45, 167, 28, radial(604, y - 63, 158, '#ff8860', '#db0515', '#95041e'), '#ffd4a2', 2);
  glow(548, y - 62, 91, 18, '#ffcdb8', 0.76);
  glow(650 + 89 * cos(t), y - 59, 42, 6, '#ffedcb', 0.79, -0.1);
  dust(t, 46, 0.29);
  vignette(0.42);
}
module.exports = { 91: alpine, 92: radio, 93: explode, cylinder };

function height(x, z) {
  let h1 = 1.266 * pulse(-0.46 + 0.26 * z, 0.79, x),
    h2 = 0.81 * pulse(1.13 - 0.23 * z, 0.61, x);
  return (
    -0.05 +
    (h1 + h2) * (0.54 + 0.43 * pulse(0, 0.77, z)) +
    0.66 * (field(2.78 * x, z * 2.21, 47, 5) - 0.4) +
    0.23 * sin(4 * x + z)
  );
}
function normal(a, b, c) {
  let [x, y, z] = b.map((v, i) => v - a[i]),
    [u, v, w] = c.map((v, i) => v - a[i]);
  let i = y * w - z * v,
    j = z * u - x * w,
    k = x * v - y * u,
    s = (j < 0 ? -1 : 1) / (hypot(i, j, k) || 1);
  return [i * s, j * s, k * s];
}
function stoneTone(a, b, c) {
  const n = normal(a, b, c);
  return clamp(0.62 + (-0.7 * n[0] + 0.76 * n[1] - 0.51 * n[2]) * 0.47, 0.44, 1.31);
}
function quarry({ u, t }) {
  fill(grad(0, 50, 1279, 676, '#19364a', '#63858b', '#c8a469'));
  ground(655, 574, 573, 82);
  const cam = lens(7.84, 1356, -0.522, 0.36, 664, 335),
    g = mesh(cam);
  let depth = -1.16 + 1.504 * S(0.094, 0.872, u),
    show = S(0.32, 0.685, u),
    w = 2.05;
  let N = 71,
    M = 36;
  let q = Array.from({ length: M + 1 }, (_, j) =>
    trace((v) => {
      let x = w * (2 * v - 1),
        z = L(depth, 1.16, j / M);
      return [x, height(x, z), z];
    }, N),
  );
  function rock(a, b, c) {
    let m = (a[1] + b[1] + c[1]) / 3;
    let color =
      m > 0.894
        ? mix('#867762', '#f6ebd7', S(0.894, 1.38, m))
        : mix('#6a7e42', '#b88b60', S(-0.22, 0.79, m));
    g.tri(a, b, c, color, stoneTone(a, b, c));
  }
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      let a = q[j][i],
        b = q[j][i + 1],
        c = q[j + 1][i + 1],
        d = q[j + 1][i];
      rock(a, b, c);
      rock(a, c, d);
    }
  const palette = [
    '#3d3043',
    '#88503b',
    '#df8f50',
    '#ffd39b',
    '#823a29',
    '#cf6139',
    '#5e3431',
    '#efad68',
    '#805437',
    '#e9c791',
    '#704036',
    '#b37545',
    '#5b693a',
  ];
  function section(top, side) {
    let points = top.map(([x, y, z]) => {
      let wave = 0.18 * sin(3.7 * x + z) + 0.096 * cos(5.39 * x - z * 2.41) + 0.11 * z;
      return Array.from({ length: 14 }, (_, j) => {
        let h = j / 13,
          m = sin(PI * h);
        return [x, L(-1.06, y, h) + wave * m * 0.56, z];
      });
    });
    for (let j = 0; j < points.length - 1; j++) {
      for (let k = 0; k < 13; k++) {
        let dx = points[j],
          e = points[j + 1];
        g.face([dx[k], e[k], e[k + 1], dx[k + 1]], palette[k], side * (0.966 + 0.065 * hash(j)));
      }
    }
  }
  section(q[0], 1);
  section(
    q.map((p) => p[0]),
    0.647,
  );
  section(
    q.map((p) => p[N]),
    0.72,
  );
  g.draw();
  // Trace the vein in section coordinates so the endpoints stay on both surfaces.
  const vein = (k, offset) => {
    let x =
      0.12 + 0.19 * sin(5 * k + depth) + 0.092 * sin(k * 14) + 0.167 * (fb(k * 19, 331) - 0.5) + offset;
    return cam.xy([x, L(-1.043, height(x, depth) - 0.06, k), depth - 0.001]);
  };
  const main = trace((v) => vein(v, 0), 100);
  fade(show, () => {
    line(main, '#7a4214', 19);
    line(main, '#ffc72e', 13);
    line(main, '#fff0af', 3.6);
    for (let j = 0; j < 3; j++) {
      let q = trace(
        (v) => vein(0.257 * j + 0.177 + 0.202 * v, (j % 2 ? 1 : -1) * (0.32 * v + 0.052 * sin(v * 10))),
        30,
      );
      line(q, '#ffc424', 5);
      line(q, '#fffbe3', 1);
    }
    let f = round(rem(0.57 * t) * 100);
    glow(...main[f], 58, 56, '#ffcb32', 0.92);
    flick(...main[f], 18, '#fffbe0');
  });
  texture(0.33);
  vignette(0.38);
}
function radius(y) {
  return series(
    [
      [0, 97],
      [0.044, 108],
      [0.086, 103],
      [0.179, 123],
      [0.318, 171],
      [0.425, 184],
      [0.506, 176],
      [0.702, 89],
      [0.785, 74],
      [0.925, 69],
      [0.974, 87],
      [1, 87],
    ],
    y,
  );
}
function ceramic({ t, u }) {
  fill(radial(629, 330, 712, '#416376', '#1b344c', '#071325'));
  for (let j = 0; j < 17; j++) {
    ellipse(640, 629, 165 + 29 * j, 24 + j * 6, null, '#86d5ef24', 1);
  }
  ground(640, 643, 361, 62, 0.98);
  const f = 657 - 650 * S(0.111, 0.872, u);
  const shape = layer('ceramic', () => {
    for (let j = 0; j < 526; j++) {
      let y = 623 - j,
        v = j / 525,
        r = radius(v),
        s = radius((j + 2) / 525) - r;
      rect(
        640 - r,
        y,
        2 * r,
        1.45,
        grad(
          640 - r,
          0,
          640 + r,
          0,
          '#094b59',
          '#038c8e',
          '#0dc7a3',
          '#008583',
          '#015770',
          '#08243c',
          '#096578',
        ),
      );
      rect(640 - r, y, 2 * r, 1.2, tint(s > 0 ? '#03132f' : '#82fff9', 0.16 * abs(s)));
      let X = 640 - r * 0.48 + 8 * s;
      rect(
        X - r * 0.137,
        y,
        r * 0.346,
        1.6,
        grad(X - r * 0.137, 0, X + r * 0.209, 0, '#d5fff800', '#aaffed97', '#ffffffbf', '#cbfff900'),
      );
      let a = range(j, -1.1, 1.1);
      rect(640 + r * 0.86 + a, y, 6, 1.6, '#8cebc894');
      if (j % 4 === 0) rect(640 - r, y, r * 2, 1, '#17616932');
    }
    ellipse(640, 623, 97, 18, '#075059');
    for (let [h, r] of [
      [0.028, 103],
      [0.968, 85],
      [0.914, 69],
      [0.1, 106],
    ]) {
      let y = 623 - 525 * h;
      arc(640, y, r, 0, PI, '#dec67c', 4, 13);
    }
    ellipse(640, 99, 89, 16, brass(557, 78, 732, 87));
    ellipse(640, 99, 79, 11, '#062c37', '#0ce4bb', 3);
  });
  save();
  clip([0, 0, 1280, 0, 1280, f + 3, 0, f + 3]);
  for (let j = 0; j < 27; j++) {
    let a = (j * T) / 27 + t * 0.17;
    let p = trace((v) => [640 + cos(a) * radius(v), 623 - v * 525 + sin(a) * 14], 153);
    line(p, sin(a) > 0 ? '#b1feef' : '#47c2dc75', sin(a) > 0 ? 2 : 1.37);
  }
  for (let j = 0; j <= 30; j++) ellipse(640, 623 - j * 17.5, radius(j / 30), 14, null, '#5ad6e6', 1.74);
  end();
  save();
  clip([0, f, W, f, W, H, 0, H]);
  // The glaze inherits the very same profile as the grid.
  img(shape, 0, 0);
  end();
  if (f < 639 && f > 82) {
    let r = radius((623 - f) / 525) + 4;
    glow(640, f, 2.2 * r, 26, '#5afff2', 0.78);
    seg(640 - r, f, 640 + r, f, cream, 4);
    flick(628 + r, f, 22, cream);
  }
  dust(t, 73, 0.34);
  texture(0.19);
  vignette(0.3);
}
function theatre({ u, t }) {
  fill(grad(0, 0, 831, 704, '#24425b', '#436874', '#17283b'));
  const cam = lens(7.28, 1266, -0.098 + 0.185 * u, 0.663, 640, 426);
  const g = mesh(cam);
  ground(620, 524, 579, 148);
  g.cylinder([0, -0.91, 0.22], [0, -0.794, 0.22], 1.18, 1.18, '#a46444', 72, '#f6c47c');
  g.cylinder([0, -0.796, 0.22], [0, -0.779, 0.22], 1.015, 1.015, '#986048', 66, '#ffe5a7');
  const r = (a, b, y) => [sin(a) * b, y, cos(a) * b + 0.22];
  for (let i = 0; i < 7; i++) {
    const R = 1.19 + i * 0.277;
    const count = 16 + i * 4;
    for (let j = 0; j < count; j++) {
      const v = ramp(0.016 + i * 0.108 + j * 0.002, 0.103 + i * 0.108 + j * 0.002, u);
      if (v <= 0) continue;
      let a = -1.749 + (j * 3.498) / count,
        b = a + 3.498 / count;
      let step = j / (count / 4),
        cut = step === 1 || step === 2 || step === 3;
      let h = -0.751 + (i + 1) * 0.158 + 0.316 * (1 - E(0, 1, v)) - 0.038 * pulse(0.716, 0.111, v);
      let S = R + 0.265,
        lo = -0.931;
      a += 0.0037;
      b -= 0.0037;
      if (cut) h -= 0.081;
      let q = [r(a, R, h), r(b, R, h), r(b, S, h), r(a, S, h)];
      let p = [r(a, R, lo), r(b, R, lo), r(b, S, lo), r(a, S, lo)];
      let col = cut ? '#855646' : mix('#eab06b', '#ffefc2', 0.36 + 0.58 * hash(i * 32 + j));
      if (cut) {
        let m = R + 0.119,
          o = [r(a, R, h - 0.067), r(b, R, h - 0.067), r(b, m, h - 0.067), r(a, m, h - 0.067)];
        g.face(o, col);
        g.face([o[2], o[3], r(a, m, h), r(b, m, h)], ink);
        q[0] = r(a, m, h);
        q[1] = r(b, m, h);
      }
      g.face(q, col);
      for (let k = 0; k < 4; k++) {
        let m = (k + 1) % 4;
        g.face(
          [q[k], q[m], p[m], p[k]],
          cut ? '#4b3036' : ['#a4593b', '#754334', '#893920', '#d8935a'][k],
          0.86 + 0.17 * cos(a),
        );
      }
    }
  }
  g.draw();
  dust(t, 41, 0.27);
  vignette(0.34);
}
function terrain({ u, t }) {
  fill(radial(624, 339, 823, '#113749', '#031125', '#050917'));
  const cam = lens(7.8, 1334, 0.57 - 0.31 * u, 0.546, 652, 336);
  const xy = (x, z, y = -0.648) => cam.xy([x, y, z]);
  for (let i = 0; i < 25; i++) {
    let x = -3 + i * 0.25;
    line([xy(x, -2), xy(x, 2)], '#76a9c959', 1);
    if (abs(x) <= 2) line([xy(-3, x), xy(3, x)], '#76a9c935', 1);
  }
  const n = 50,
    m = 36;
  let p = Array.from({ length: m + 1 }, (_, j) =>
    trace((v) => {
      const x = -2.16 + v * 4.32,
        z = -1.52 + (3.04 * j) / m;
      const base = 0.49 + 0.73 * pulse(-0.36, 0.76, x) + 0.62 * pulse(1, 0.64, x);
      let y =
        -0.58 +
        1.48 * base * pulse(0.38 * sin(x * 2), 0.98, z) +
        0.79 * (field(x * 1.85, z * 2.1, 28) - 0.44);
      return [x, y, z];
    }, n),
  );
  const g = mesh(cam, 1);
  const ph = ramp(0.13, 0.917, u) * (m + 1);
  function tr(a, b, c) {
    let l = stoneTone(a, b, c),
      y = a[1];
    g.tri(a, b, c, mix('#094353', '#87ffd5', clamp(0.25 + 0.55 * y)), l);
  }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      if (j > ph - 1) continue;
      let a = p[j][i],
        b = p[j + 1][i],
        c = p[j + 1][i + 1],
        d = p[j][i + 1];
      tr(a, b, c);
      tr(a, c, d);
    }
  g.draw();
  for (let j = m; j >= 0; j--) {
    let age = ph - j;
    const q = p[j].map(cam.xy);
    if (age > 0 && age < 6) line(q, tint('#fff1a7', S(6, 0, age)), 2.4);
    for (let i = 0; i <= n; i++) {
      let a = hash(j * 403 + i),
        k = S(-0.1, 0.14, u - 0.057 * a);
      let x = q[i][0] + (1 - k) * (a - 0.5) * 155,
        y = q[i][1] + (1 - k) * (hash(i * 34 + j) - 0.5) * 141;
      let c = age >= 0 && age < 2 ? cream : '#51edfd';
      if (age < 5)
        dot(x, y, (1.07 + a * 1.4) * (age > 0 ? 1.25 : 1), tint(c, age > 0 ? S(5, 1, age) : 0.83));
      if (abs(age) < 0.98 && i % 6 === 0) glow(x, y, 29, 27, '#8ff9cd', 0.43);
    }
  }
  vignette(0.37);
}
Object.assign(module.exports, {
  94: quarry,
  95: ceramic,
  96: theatre,
  97: terrain,
  height,
  normal,
  stoneTone,
});
