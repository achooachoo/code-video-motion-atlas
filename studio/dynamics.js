'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  min,
  max,
  exp,
  T,
  W,
  H,
  clamp,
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
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { raster, field } = require('./pixel');
const { mesh } = require('./mesh');
const { lens, plus, rotation } = require('./space');
const { dust, plate, brass, steel, wood, board, reflection, rays, ground } = require('./art');
const gold = '#eabe68',
  ivory = '#fff1ca',
  red = '#d72817',
  ink = '#0e1325';
function tile(i) {
  return layer(
    'domino' + (i % 6),
    () => {
      let color = i % 3 === 2 ? red : ivory;
      rect(0, 0, 190, 328, color);
      rect(7, 7, 176, 314, null, 14, '#92421d', 3);
      seg(14, 164, 176, 164, '#794029', 3);
      for (let k of [0, 1]) {
        let n = 1 + ((i + 2 * k) % 6);
        function pip(x, y) {
          dot(95 + x * 44, 87 + y * 43 + k * 154, 14, i % 3 === 2 ? ivory : n === 1 ? red : ink);
        }
        if (n % 2) pip(0, 0);
        if (n >= 2) {
          pip(-1, -1);
          pip(1, 1);
        }
        if (n >= 4) {
          pip(1, -1);
          pip(-1, 1);
        }
        if (n === 6) {
          pip(-1, 0);
          pip(1, 0);
        }
      }
    },
    190,
    328,
  );
}
function domino({ u, t }) {
  let progress = S(0.28, 4.68, t),
    cam = lens(2100, 1674, -0.71 + u * 0.19, 0.44, 787 - 231 * progress, 458 - 35 * progress),
    g = mesh(cam);
  fill(grad(0, 0, 0, 460, '#0a1624', '#0a4b51', '#9da372'));
  for (let i = 0; i < 120; i++) {
    let x = range(128 - i, -20, 1470) - 70 * u,
      y = hash(439 + i) * 338;
    glow(x, y, 19, 26, i % 2 ? '#f7c88c' : '#76ccb3', 0.17);
  }
  const plank = layer('table', () => {
    board();
    rect(0, 0, 1280, 720, '#14052039');
  });
  g.face(
    [
      [-1620, 0, 810],
      [2240, 0, 810],
      [2240, 0, -990],
      [-1620, 0, -990],
    ],
    plank,
  );
  g.draw();
  g = mesh(cam);
  let N = 15,
    h = 167,
    w = 28,
    step = 77;
  // A leading tile can only turn as far as its top corner permits against the neighbour.
  let next = PI / 2;
  for (let i = N - 1; i >= 0; i--) {
    let x = -532 + i * step,
      start = 0.689 + i * 0.171,
      dt = max(0, t - start);
    let stop = i === N - 1 ? PI / 2 : next + Math.asin((step * cos(next) - w) / h);
    let a = min(stop, 1.083 * dt + 6.02 * dt * dt);
    if (i === N - 1 && dt > 0.428) a = PI / 2 - 0.092 * pulse(0.477, 0.038, dt);
    next = a;
    let rot = rotation(0, 0, -a),
      origin = [x, 1, 0],
      center = plus(origin, rot([-w / 2, h / 2, 0]));
    let q = cam.xy([center[0] + 12, 0, 0]);
    ground(...q, (45 + 51 * sin(a)) * cam.view(origin)[3], 19, 0.67);
    let face = tile(i),
      body = i % 3 === 2 ? '#be3314' : '#f6dea9';
    g.box(
      center,
      [w, h, 95],
      [body, body, face, face, body, body],
      rot,
      [0.72, 0.8, 0.96, 0.93, 0.38, 1.06],
    );
  }
  g.draw();
  let radius = 66,
    x = -820 + 197 * min(1, t / 0.689) - 38 * E(0.689, 1.17, t);
  let [X, Y, , k] = cam.view([x, radius, 0]);
  ground(...cam.xy([x, 0, 0]), 119 * k, 23, 0.7);
  save(X, Y, (x + 820) / radius, k, k);
  clip(dot(0, 0, radius, '#d47232'));
  for (let j = -11; j < 12; j++)
    arc(
      76,
      9,
      58 + 5.63 * j + 42,
      1.34,
      4.46,
      j % 2 ? '#fee1946e' : '#54211f70',
      1 + hash(j) * 4,
      112 + j * 8,
    );
  end();
  dot(X, Y, radius * k, radial(X - 33 * k, Y - 27 * k, 113 * k, '#ffda9477', '#a432010d', '#2b0822ef'));
  glow(X - 21 * k, Y - 41 * k, 17, 9, '#fff4af', 0.76);
  rays(326, -339, 1.4, '#ffbe5c', 0.026);
  vignette(0.49);
}
function pedestal(x, y, w) {
  ground(x, y, w * 0.71, 46, 0.91);
  ellipse(x, y, w * 0.48, 21, ink);
  rect(x - w / 2, y - 41, w, 37, brass(x - w / 2, y, x + w / 2, y), 12);
  rect(x - w / 2 + 15, y - 54, w - 30, 25, steel(x - w / 2, y, x + w / 2, y), 9);
}
function spring({ t }) {
  img(
    layer('scale', () => {
      fill(grad(0, 0, 800, 530, '#182939', '#1c564e', '#102430'));
      for (let y = 0; y < 605; y += 47) seg(0, y, 1280, y, '#c1ded411');
      for (let x = 0; x < 1300; x += 47) seg(x, 0, x, 630, '#c1ded411');
      rect(0, 616, W, 104, wood(0, 616, 0, 720));
      rays(221, -41, 1.06, ivory, 0.072);
      pedestal(632, 671, 648);
      rect(373, 83, 32, 546, brass(373, 0, 405, 0), 6);
      rect(353, 64, 358, 37, brass(340, 40, 754, 77), 13);
      rect(604, 89, 72, 20, steel(604, 90, 676, 90), 9);
      dot(388, 85, 11, ink);
      rect(842, 91, 114, 530, '#e8d7a4', 6, '#91653f', 3);
      for (let j = -22; j <= 19; j++) {
        let y = 389 + 12 * j;
        seg(844, y, j % 5 ? 864 : 883, y, ink, j % 5 ? 1.8 : 3);
        if (!(j % 5)) type(-j, 894, y + 9, 27, ink, 'mono', 600);
      }
      seg(423, 389, 941, 389, '#f64b2b', 5);
      texture(0.41);
    }),
    0,
    0,
  );
  let q = max(0, t - 0.342),
    y = 389 - 170 * exp(-0.857 * q) * (cos((T * q) / 0.821) + 0.1119 * sin((T * q) / 0.821)),
    z = y - 68;
  let coil = trace((r) => [640 + 44 * sin(r * 13 * T), 109 + (z - 109) * r + 5 * cos(r * 13 * T)], 572);
  line(coil, ink, 9);
  line(coil, steel(597, 0, 684, 0), 5.6);
  for (let j = 0; j < 13; j++) {
    let off = 44 * j;
    line(coil.slice(off + 11, off + 32), ivory, 1.78);
  }
  ground(640, 619, 147, 13, 0.68 * (y / 545));
  save(640, y);
  paint([44, -6, 178, 0, 44, 6], red);
  rect(-42, -74, 84, 25, brass(-42, 0, 42, 0), 8);
  paint([-61, -56, 61, -56, 85, 47, -85, 47], brass(-80, 0, 85, 0), ink, 1.8);
  rect(-85, 39, 170, 18, brass(-86, 0, 86, 0), 6);
  rect(-27, -28, 79, 45, '#513116', 5);
  center('1 kg', 12, -5, 24, ivory, 'serif', 600);
  end();
  dust(t, 44, 0.33);
  vignette(0.38);
}
function banner({ t, assets }) {
  plate(assets.lake, 1.086, 27 - 11 * t, 0);
  fill('#00121e2d');
  rect(256, 99, 19, 639, brass(256, 0, 275, 0));
  dot(265, 88, 23, radial(259, 79, 31, ivory, gold, '#523517'));
  let tex = layer('weave', () => {
    fill('#b53223');
    for (let x = 0; x < 1340; x += 246) {
      rect(x, 0, 97, H, '#14343e7f');
      rect(x + 134, 0, 25, H, '#ffc663');
      rect(x + 165, 0, 6, H, ivory);
    }
    for (let y = 0; y < 760; y += 201) {
      rect(0, y, W, 72, '#12394183');
      rect(0, y + 120, W, 19, '#fff0b4c5');
      rect(0, y + 150, W, 6, ivory);
    }
    for (let j = 0; j < 1280; j += 12) seg(j, 0, j, 720, '#170e183f', 2);
    for (let j = 0; j < 720; j += 12) seg(0, j, 1280, j, '#fff2b625', 2);
    rect(7, 9, 1264, 701, null, 6, '#e8c27c', 13);
    texture(0.52, 61);
  });
  const m = mesh(lens(1800, 1800), 1.5),
    X = 57,
    Y = 23;
  let p = trace(
    (y) =>
      trace((x) => {
        const q = 10.9 * x - t * 4.61 + 1.42 * y + 0.45 * sin(t * 2.6 + x * 6),
          b = x ** 0.81;
        let gust = 0.83 + 0.21 * sin(t * 2.28 - 2 * x);
        return [
          275 + x * 742 - b * 26 * cos(q) - 19 * x * gust,
          140 + y * 371 + b * (44 * sin(q) + 12 * sin(2 * q + y + t)) * gust + 31 * x * x,
          1800 + 61 * b * sin(q + 1),
        ];
      }, X),
    Y,
  );
  for (let i = 0; i < X; i++)
    for (let j = 0; j < Y; j++) {
      let a = p[j][i],
        b = p[j][i + 1],
        c = p[j + 1][i + 1],
        d = p[j + 1][i],
        v = (b[2] - a[2]) / (b[0] - a[0]);
      let z = 0.86 + (0.26 * v) / sqrt(1 + v * v) + 0.19 * cos(i * 0.216 - t * 4.61 + j * 0.06);
      let u = i / X,
        o = (i + 1) / X,
        r = j / Y,
        s = (j + 1) / Y;
      m.triangle(
        a,
        b,
        c,
        tex,
        [
          [u, r],
          [o, r],
          [o, s],
        ],
        z,
      );
      m.triangle(
        a,
        c,
        d,
        tex,
        [
          [u, r],
          [o, s],
          [u, s],
        ],
        z,
      );
    }
  m.draw();
  for (let y of [149, 499]) {
    rect(246, y - 9, 40, 17, brass(245, 0, 279, 0), 6);
    dot(280, y, 5, ink, gold, 3);
  }
  vignette(0.38);
}

function jelly({ t }) {
  img(
    layer('vitre', () => {
      fill(grad(0, 10, 210, 626, '#052033', '#108294', '#b7eff1'));
      rays(1031, -210, 2.14, '#cafffa', 0.13);
      each(60, (i) => {
        dot(hash(i) * 1280, hash(i + 7) * 510, range(31 - i, 2, 42), '#effffc1b');
      });
      paint(
        [0, 519, 211, 442, 1280, 442, 1280, 748, 0, 748],
        grad(0, 444, 0, 710, '#398399', '#203958', '#0b1a31'),
        '#bbfffc',
        3,
      );
      seg(0, 668, 1279, 668, '#befdfc', 4);
      rect(0, 671, W, 17, grad(0, 670, 0, 688, '#2c9baf', '#00425c', '#56c5d4'));
      texture(0.25);
    }),
    0,
    0,
  );
  let dt = t - 1.46,
    fall = 1 - clamp(t / 1.46) ** 2;
  let offset = dt < 0 ? 263 * fall : 110 * max(0, 1 - ((dt - 0.48) / 0.326) ** 2);
  let osc = dt < 0 ? 0 : -0.322 * exp(-1.63 * dt) * sin(14.5 * dt) - 0.117 * pulse(0.82, 0.072, dt);
  let height = 1 + osc + 0.114 * S(-0.6, 0, dt) * S(0.1, 0, dt),
    width = 1 / sqrt(height);
  let y = 559 - offset,
    spin = dt > 0 ? exp(-dt * 1.65) * sin(dt * 16) : 0;
  let reflectionY = 559 + offset;
  function shape(c) {
    let silhouette = trace((v) => {
      let a = T * v,
        s = cos(a),
        q = sin(a),
        r = 1 + 0.063 * spin * sin(6 * a + t * 7);
      return [176 * s * r * (1 + 0.11 * q), min(-3, -118 + 134 * q * r)];
    }, 176);
    let body = paint(
      silhouette,
      radial(25, -80, 208, '#ceff87', '#27ee94', '#00a86d', '#025152'),
      '#aefff4',
      4,
    );
    clip(body);
    glow(-59, -228, 178, 91, '#eefffe', 0.68, -0.37);
    glow(3, -28, 169, 24, '#dbff7c', 0.93);
    for (let j = 0; j < 62; j++) {
      let x = (hash(137 - j) - 0.5) * 326 + 7 * spin,
        r = hash(573 + j) ** 3 * 11 + 2;
      let Y = -rem(hash(j + 8) * 216 + t * 11, 216) - 3;
      dot(x, Y, r, '#40a26d7f', '#b3ffd3', 1.1);
      dot(x - r * 0.4, Y - r * 0.42, r * 0.28, '#f5ffeb');
    }
    ellipse(-74, -210, 55, 13, '#f3fff4e7', null, 0, -0.465);
    ellipse(-123, -170, 15, 8, '#f2fff1', null, 0, -0.6);
    arc(12, -111, 143, -0.68, 0.55, '#e8ffbcba', 6, 122);
  }
  save(640, reflectionY, 0, width, -height * 0.388, 0.32);
  shape();
  end();
  ground(640, 561, 275 * width, 42, 0.82 - offset / 489);
  save(640, y, 0, width, height);
  shape();
  end();
  glow(640, 553, 171, 18, '#9bff81', 0.48 * S(60, 0, offset));
  dust(t, 97, 0.24, '#c8fffe');
  vignette(0.39);
}

function drop(x, y, r, k = 1) {
  save(x, y, 0, 1, k);
  dot(
    0,
    0,
    r,
    radial(-0.31 * r, -0.4 * r, r * 1.45, '#f9feff', '#60cce4', '#063557', '#33bddc', '#f2ffed'),
    '#bdffff',
    max(0.97, r * 0.061),
  );
  dot(-r * 0.28, -r * 0.37, r * 0.21, '#f9faff');
  arc(0, 0, r * 0.81, 0.3, 1.8, '#a9f8fa', r * 0.121);
  end();
}
function splash({ t }) {
  const x = 640,
    y = 491,
    blue = '#8efdf6';
  img(
    layer('water', () => {
      fill(grad(0, 0, 0, 720, '#03132f', '#055381', '#84d1db', '#033557', '#020f23'));
      glow(640, 331, 552, 326, '#72e0ee', 0.56);
      each(134, (i) => {
        let X = hash(i) * 1280,
          Y = hash(29 - i) * 349,
          r = range(77 + i, 2, 36);
        dot(X, Y, r, tint(i % 2 ? '#99ffff' : '#e5ffd5', hash(33 + i) * 0.11));
      });
      texture(0.37);
    }),
    0,
    0,
  );
  reflection(t, 341, 1560, x, blue, 0.24);
  let q = t - 1.87,
    v = clamp(q / 1.47),
    h = S(0, 0.31, q) * S(1.58, 0.54, q),
    radius = 29 + 254 * E(0, 1.47, q);
  for (let k = 0; k < 6; k++) {
    let r = (q - 0.2 * k) * 253 + 36;
    if (r < 0 || r > 882) continue;
    let amp = (1 - r / 891) * S(-0.1, 0.21, q);
    ellipse(x, y + 7, r, r * 0.224, null, tint('#0e3c60', amp * 0.87), 13 * amp);
    ellipse(x, y, r, r * 0.224, null, tint('#a1fcff', amp), 6 * amp);
    arc(x, y, r + 13, 0.52, 2.23, tint('#d4fff9', amp), 2.7, r * 0.224 + 7);
  }
  if (q < 0.023) {
    let Y = 64 + 430 * clamp(t / 1.87) ** 2.16;
    drop(x, Y, 34, 1.29);
    fade(0.44, () => drop(x, y + (y - Y) * 0.518, 31, 0.57));
  }
  if (q > 0 && q < 1.66) {
    for (let half of [-1, 1]) {
      let last;
      for (let j = 0; j <= 243; j++) {
        let a = (PI * j) / 243,
          f = sin(a) * half,
          d = 0.232;
        let z = (0.5 + 0.5 * cos(a * 15 + 0.42 * half + v)) ** 2.2;
        let R = radius * (1 - 0.29 * h),
          b = radius * (1 + 0.082 * h * z + 0.064 * sin(5 * a));
        let Y = y - (130 + 73 * z + 24 * sin(9 * a + half) + 35 * sin(a * 3)) * h;
        let U = x + b * cos(a),
          V = Y + b * f * d,
          X = x + R * cos(a),
          D = y + R * f * d;
        if (last) {
          const [u, w, A, B] = last;
          let white = clamp(0.37 + 0.43 * cos(17 * a + 0.6) + 0.18 * sin(81 * a));
          paint(
            [A, B, u, w, U, V, X, D],
            grad(
              U,
              V,
              X,
              D,
              tint('#b3edff', 0.81 * h),
              tint('#1b8ba9', 0.58 * h),
              tint('#55dae7', 0.1 * h),
            ),
          );
          seg(u, w, U, V, tint('#e5fff8', h * 0.88), 1.8 + 2.4 * z);
          seg(X, D, U, V, tint(blue, white * 0.59 * h), 2.9);
        }
        last = [U, V, X, D];
      }
      if (half < 0) {
        let rise = 94 * pulse(1.18, 0.34, q);
        paint(
          'M527 491 Q607 487 640 ' + (y - rise) + ' Q665 475 766 491Z',
          grad(x, y - rise, x, y, '#cdfff7', '#33abc600'),
        );
      }
    }
  }
  each(94, (i) => {
    let a = range(i, T, 0),
      w = q - range(486 - i, 0.135, 0.41),
      m = range(32 - i, 0.81, 1.78),
      s = w / m;
    if (s <= 0 || s >= 1) return;
    let R = 94 + range(i + 7, 133, 412) * s;
    let Y = y + sin(a) * R * 0.234 - 22 * (1 - s) - range(i - 617, 465, 1281) * s * (1 - s);
    let size = range(i * 17, 1.62, 7.6) * (sin(a) * 0.29 + 1);
    drop(x + cos(a) * R, Y, size, 1.09 + 0.41 * abs(1 - 2 * s));
  });
  glow(x, 490, 289, 34, blue, 0.41 * h);
  vignette(0.37);
}
function burner() {
  img(
    layer('brass-vase', () => {
      fill(grad(0, 0, 900, 516, '#503528', '#2c2028', '#0d1421', '#0a1019'));
      for (let i = 0; i < 6; i++) {
        rect(21 + i * 35, 0, 15, 628, grad(0, 0, 0, 652, '#ffe899ad', '#ed80221a', '#39253900'));
      }
      rays(163, -165, 1.02, '#edb180', 0.075);
      rect(0, 609, 1280, 111, wood(0, 589, 160, 780));
      glow(529, 603, 487, 62, '#c28145', 0.43);
      save(640, 529);
      ground(18, 108, 326, 32, 0.99);
      for (let s of [-1, 1]) {
        save(0, 0, 0, s, 1);
        rect(92, 69, 35, 30, brass(91, 0, 119, 0), 9);
        line('M130 13 C186 2 211 -53 224 -8 C244 34 188 58 129 42', brass(140, -28, 207, 25), 18);
        end();
      }
      paint('M-173 -3 Q-155 96 -4 91 Q155 96 173 -3Z', brass(-167, 0, 185, 37), '#421d14', 2);
      ellipse(0, 2, 176, 18, brass(-158, 0, 188, 4), '#c48c53', 4);
      ellipse(0, 1, 144, 9, '#2b0e11');
      for (let y = 19; y <= 61; y += 21) arc(0, y, 171 - y * 0.51, 0.16, 2.99, '#6f3720', 3, 11);
      for (let j = 0; j < 24; j++) {
        let a = ((j + 0.5) / 24) * PI;
        ellipse(cos(a) * 147, 42 + sin(a) * 14, 7 * sin(a), 8, '#6b3725', gold, 1.3);
      }
      end();
      texture(0.31);
    }),
    0,
    0,
  );
}
function smoke({ t }) {
  burner();
  dust(t, 87, 0.31);
  glow(641, 527, 71, 11, '#ef691e', 0.68 + 0.22 * sin(t * 3));
  const smoke = raster('plumes', 410, 271, (data, W, H) => {
    for (let y = 0, i = 0; y < H; y++) {
      let h = (H - y) / H,
        r = 6 + 66 * h ** 1.43,
        advect = h * 6.12 - 2.32 * t;
      let core =
        204 +
        r * (0.83 * sin(advect) - 0.56 * cos(advect * 2.48 + h * 7)) +
        0.48 * r * sin(11 * h + 2.28 * t);
      for (let x = 0; x < W; x++, i += 4) {
        let mx = (x - core) / r;
        if (abs(mx) > 3) continue;
        let p = x * 0.027,
          b = y * 0.024 + t * 2.41;
        let a = field(p + 0.19 * t, b, 9, 4) - 0.5,
          f = field(p + 0.51 * a, b + 0.86 * a, 71, 4);
        let swirl = mx + a * (1.16 + 2.1 * h) + 0.54 * sin(a * 6.2 + h * 36 + t * 0.4) * h;
        let w = (0.41 + f * 0.59) * exp(-3.4 * swirl ** 2);
        let e =
          w +
          S(0.06, 0.57, h) *
            (0.42 * exp(-18 * (swirl - 0.68) ** 2) + 0.37 * exp(-15 * (swirl + 0.73) ** 2));
        let d = clamp(e * (0.28 + f * 1.9) * (1 - 0.82 * h)) * S(1, 0.76, h);
        data[i] = 199 + 49 * f;
        data[i + 1] = 179 + 71 * f;
        data[i + 2] = 157 + 104 * f;
        data[i + 3] = 239 * d;
      }
    }
  });
  img(smoke, 230, -11, 820, 542);
  vignette(0.33);
}
function ceramic({ src, n, t }) {
  let q = n - 45,
    zoom = 1.018 + 0.018 * S(0, 42, n) - 0.031 * S(45, 72, n),
    shock = q >= 0 ? exp(-q * 0.22) : 0;
  let w = 1130 / zoom,
    h = (w * 9) / 16,
    x = (1280 - w) / 2 + 5 * shock * sin(q * 1.3),
    y = 80 + 3 * shock * cos(q * 2);
  img(src, x, y, w, h, 0, 0, W, H);
  fill('#1e15240a');
  let X = ((449 - x) * W) / w,
    Y = ((300 - y) * H) / h;
  rays(-24, -280, 0.931, '#ffca77', 0.048);
  dust(t, 72, 0.35);
  if (q >= 0) {
    glow(X, Y, 132, 91, '#fff4ce', shock * 0.73);
    for (let i = 0; i < 103; i++) {
      let age = (q - hash(i + 132) * 4) / 24;
      if (age < 0 || age > 1.19) continue;
      let s = range(i - 76, -232, 483),
        x = X + s * age,
        y = Y + age * (range(i + 241, -391, 161) + 648 * age);
      if (y > 604) continue;
      let r = hash(i + 583) * 2.6 + 1;
      ellipse(
        x,
        y,
        r,
        r * 0.58,
        tint(i % 5 ? '#fff5d2' : '#16406f', 1 - age * 0.71),
        null,
        0,
        i + age * 7,
      );
      if (i % 5 === 0) glow(x, y, 12, 7, '#ffe59d', pulse(0.23, 0.15, age));
    }
  }
  vignette(0.21);
}
module.exports = {
  111: domino,
  112: spring,
  113: banner,
  114: jelly,
  115: splash,
  116: smoke,
  117: ceramic,
  burner,
  drop,
};
