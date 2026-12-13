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
  hypot,
  atan2,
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
  trace,
  each,
  tint,
  mix,
  layer,
  save,
  end,
  fade,
  mode,
  grad,
  rect,
  fill,
  paint,
  clip,
  line,
  seg,
  ellipse,
  dot,
  arc,
  polygon,
  glow,
  img,
  texture,
  vignette,
} = require('./ink');
const { dust, plate, brass, wood, reflection, ridge, rays, flick, ground } = require('./art');

function grind({ assets, u, t }) {
  let on = S(0.48, 0.58, t) * S(4.36, 4.24, t),
    power = on * (0.71 + 0.5 * noise(t * 16, 61));
  plate(assets.saw);
  fill('#010b1c3a');
  // Abrasive swirls stay confined to the exposed part of the wheel.
  save();
  clip('M114 318 L178 322 Q235 87 410 114 Q547 118 560 288 L578 288 V510 H468 V602 H146 Z');
  save(361, 351, -t * 8.42, 1, 1);
  each(94, (i) => {
    let r = range(i, 76, 196);
    arc(0, 0, r, i, i + hash(i + 41) * 3.5, i % 3 ? '#ffc77726' : '#31251a49', 1.7);
  });
  paint(polygon(0, 0, 32, 6), brass(-23, -26, 25, 20), '#2f1b13', 3);
  dot(0, 0, 18, '#382416', '#9c6d46', 3);
  end();
  end();
  const X = 458,
    Y = 529;
  dust(t, 48, 0.27);
  mode('lighter', () => {
    glow(X, Y, 221, 190, '#ff6116', power * 0.52);
    glow(X + 116, Y - 1, 342, 13, '#fe7c15', power * 0.74, -0.022);
    each(660, (i) => {
      let age = rem(t + hash(12 + i), 0.9),
        born = t - age;
      if (born < 0.5 || born > 4.33) return;
      const h = range(410 - i, 0.19, 0.64),
        v = age / h;
      if (v > 1 || hash(i + 37) > noise(born * 7) * 0.66 + 0.36) return;
      const dx = range(172 - i, 660, 2370),
        dy = -dx * range(10 - i, 0.04, 0.47),
        g = 1276,
        y = range(83 - i, -3, 4),
        b = (-2 * dy) / g;
      function arcPos(l) {
        let v = l - b;
        return [
          X + dx * l,
          Y + y + (v < 0 ? l * (dy + (g * l) / 2) : min(1, v * (dy * 0.45 + v * g * 0.62))),
        ];
      }
      let a = arcPos(max(0, age - range(i + 76, 0.006, 0.028))),
        p = arcPos(age),
        w = range(11 - i, 1, 3.5);
      if (p[0] > 1364) return;
      let col = v < 0.28 ? '#ffde82' : v < 0.56 ? '#ff9827' : '#ee4910';
      seg(...a, ...p, tint(col, S(1, 0.28, v)), w);
      if (i % 6 === 0) glow(...p, 19, 3.6, '#fc7320', 0.77 * (1 - v), atan2(p[1] - a[1], p[0] - a[0]));
    });
    glow(X, Y, 89, 65, '#ffac42', power);
    glow(X, Y, 40, 24, '#fff6d6', power);
    glow(X, Y, 296, 5, '#ffcb79', power * 0.58, -0.13);
  });
  vignette(0.36);
}
function stellar({ u, t }) {
  img(
    layer('eve', () => {
      fill(grad(410, 32, 620, 700, '#070b2d', '#183568', '#2a6d91', '#ffb670'));
      glow(734, 349, 569, 312, '#663b91', 0.48);
      each(2956, (i) => {
        let x = hash(77 - i) * 1280,
          y = hash(i + 18) * 628;
        dot(x, y, range(i, 0.35, 1.52), tint('#e2f8ff', hash(7 * i) * 0.6));
      });
      ridge(625, 213, 6, 24, '#22335b');
      ridge(670, 195, 4, 183, '#0a152e', 32);
      texture(0.32);
    }),
    0,
    0,
  );
  let lock = S(0.21, 0.42, u) * S(0.84, 0.56, u);
  glow(637, 360, 462, 192, '#69ecff', lock * 0.37);
  mode('lighter', () => {
    each(4100, (i) => {
      let j = i % 17,
        e = hash(i + 79),
        f = hash(323 - i),
        s = i % 2 ? 1 : -1;
      let fil = j < 13;
      let X, Y;
      if (fil) {
        // Each primary plume converges at its own root on the shoulder.
        let k = j / 12;
        let root = 24 + 212 * k,
          tip = 63 + 436 * k;
        X = s * (L(root, tip, e) + (f - 0.5) * (41 - 26 * e));
        Y =
          L(391 - 117 * k + 13 * sin(k * 6), 455 - 336 * k ** 1.66, e) -
          59 * sin(e * PI) * (1 + 0.62 * k) +
          22 * (0.5 - f) * (1 - e);
        Y += sin(t * 3) * k * 10;
      } else if (j === 13) {
        X = s * (19 + e * 77) * f;
        Y = 383 + 151 * e - 13 * f;
      } else if (j === 14) {
        X = s * sqrt(1 - (2 * e - 1) ** 2) * 56 * f;
        Y = 315 + 142 * e;
      } else if (j === 15) {
        X = s * 34 * f + 33 * e * e;
        Y = 261 + 97 * e;
      } else {
        X = s * 38 * sqrt(1 - (2 * e - 1) ** 2) * f + 44 - 37 * e + 33 * (i % 3 === 0 ? 1 - f : 0);
        Y = 232 + 69 * e;
      }
      let d = S(0.079 + 0.1 * hash(i), 0.44 - 0.07 * e, u),
        out = S(0.513 + 0.18 * hash(i) + X * 0.00011, 0.953, u);
      let a = (1 - d) * (2.6 + f * 1.5) + 0.31 * sin(t * 1.5),
        b = hash(i * 19) * 1212 - 607,
        c = hash(i * 13) * 610 - 292;
      let x =
        640 +
        L(b * cos(a) - c * sin(a), X, d) +
        out * (337 + f * 544) +
        9 * sin(t * 3 + i) * (out + 0.15);
      let y =
        302 +
        L(c * cos(a) + b * sin(a) * 0.62, Y - 312, d) -
        out * (319 + c * 1.3) +
        out * 117 * sin(t + f * 7) +
        cos(1.1 * t + X * 0.002) * 8;
      let sz = range(68 - i, 0.52, 2.18),
        op = 0.26 + 0.6 * d + 0.16 * sin(i + t * 6) - out * 0.63;
      if (x < 0 || x > 1280 || y < 0 || y > 720) return;
      let color = i % 7 ? '#8adeff' : '#ffc75e';
      dot(x, y, sz, tint(color, op));
      if (i % 9 === 1) {
        glow(x, y, 10, 9, color, op * 0.45);
        if (sz > 1.9) flick(x, y, sz * 4, tint(color, op), 0.06 * t);
      }
    });
  });
  vignette(0.42);
}
function glider({ u, t, assets }) {
  let q = -0.012 + 0.948 * u,
    camera = 1116 * u;
  plate(assets.lake, 1.23, 130 - u * 257, 10);
  fill('#1025433c');
  const curve = (v) => [
    183 + 2280 * v - camera,
    340 + 172 * sin(T * (v * 1.19 + 0.444)) - 35 * sin(3.6 * v),
  ];
  function plane(v) {
    let p = curve(v),
      z = curve(v + 0.0001),
      a = atan2(z[1] - p[1], z[0] - p[0]);
    return [...p, a, 0.916 + 0.296 * sin(T * (v - 0.44))];
  }
  const [x, y, a, k] = plane(q);
  for (let s of [-1, 1]) {
    function trail(v, side) {
      let [x, y, a, k] = plane(q - 0.262 * v);
      let w = 13 * k * s + side * (7.8 + 2.2 * v) * (1 - v ** 3);
      return [x - cos(a) * 56 * k - sin(a) * w, y - sin(a) * 56 * k + cos(a) * w];
    }
    let col = s > 0 ? '#fff3c1' : '#ff4a19';
    const ribbon = [...trace((v) => trail(v, -1)), ...trace((v) => trail(1 - v, 1))];
    paint(ribbon, grad(x, y, x - 566, y, col, tint(col, 0.92), tint(col, 0)));
    line(
      trace((v) => trail(v, 0)),
      '#ffecbf5a',
      2.25,
    );
  }
  save(x, y, a, k, k);
  const metal = '#fffadc',
    edge = '#2e3a42';
  for (let s of [-1, 1]) {
    let r = 0.68 + 0.28 * cos(q * 10);
    save(0, 0, 0, 1, s * r);
    paint([19, 0, -10, 164, -22, 155, -16, 0], metal, edge, 2);
    paint([-6, 144, -21, 137, -18, 155, -10, 162], '#cd3822');
    paint([-49, 0, -68, 52, -78, 48, -76, 0], metal, edge, 2);
    end();
  }
  paint('M-76 -5 Q-20 -4 16 -14 Q49 -16 66 0 Q44 16 19 14 L-76 6 Z', metal, edge, 2);
  paint([-74, -3, -74, 4, 6, 9, 45, 2, 4, 0], '#e34422');
  ellipse(28, -2, 22, 9, grad(25, -11, 28, 6, '#ccebf8', '#144363', '#082344'), edge, 2);
  paint([-65, -4, -90, -31, -69, -31, -41, -4], '#e64a22', edge, 2);
  flick(32, -8, 17, '#fffad8');
  end();
  vignette(0.25);
}

let shoal;
function school(N) {
  let states = [
    Array.from({ length: 77 }, (_, j) => {
      let i = j % 11,
        k = (j / 11) | 0;
      return {
        x: 40 + i * 62 + hash(j + 36) * 34,
        y: 470 + (k - 3) * 44 + 37 * cos(5 * j) + 32 * sin(i * 0.55),
        z: hash(j + 82),
        a: -0.49,
      };
    }),
  ];
  for (let n = 1; n < N; n++) {
    const prev = states.at(-1);
    states.push(
      prev.map(({ x, y, z, a }, j) => {
        let t = n / 24,
          turn = S(1.09 + 0.075 * (10 - (j % 11)), 2.34 + 0.075 * (10 - (j % 11)), t);
        let target = -0.694 + 1.206 * turn + 0.093 * sin(j * 0.45 + t * 2.33),
          vx = cos(target),
          vy = sin(target);
        for (let b of prev) {
          let dx = x - b.x,
            dy = y - b.y,
            dl = hypot(dx, dy * 1.6);
          if (dl === 0 || dl > 122) continue;
          let k = S(64, 17, dl);
          vx += ((0.92 * dx) / dl) * k - 0.00029 * dx + 0.09 * (cos(b.a) - cos(a));
          vy += ((1.99 * dy) / dl) * k - 0.00047 * dy + 0.09 * (sin(b.a) - sin(a));
        }
        vy += 1.4 * (S(124, 71, y) - S(571, 650, y));
        let d = atan2(vy, vx) - a;
        a += clamp(d, -0.065, 0.065);
        let speed = (137 + 13 * z + 7 * sin(j + 2 * t)) / 24;
        return { x: x + cos(a) * speed, y: y + sin(a) * speed, z, a };
      }),
    );
  }
  return states;
}
function fish(x, y, a, v, f) {
  save(x, y, a, v, v);
  const s = sin(f),
    h = 0.79 + 0.21 * cos(2 * f);
  paint([-21, 1, -36, -10 * h, -32, s * 4, -36, 11 * h, -21, 3], '#80dfdd');
  paint([4, -6, -9, -13, -9, -5], '#4e97ac');
  paint(
    [-19, 1, -8, -6, 13, -10, 28, -1, 15, 6, 4, 8, -21, 3, -29, 1 + 2 * s],
    grad(0, -9, 3, 9, '#16497c', '#4ca2bc', '#d2fff0', '#f8ebc6', '#4f99b9'),
  );
  seg(-19, 1, 16, 0, '#fffbda', 1.5);
  dot(18, -2, 2.3, '#071d33');
  arc(15, -3, 7, 2.4, 3.86, '#196773', 1.8);
  end();
}
function current({ n, N, t }) {
  img(
    layer('sea', () => {
      fill(grad(0, 11, 380, 665, '#45c7c8', '#116988', '#062743', '#041632'));
      save(691, 575, -0.22);
      paint([-411, -98, 594, -104, 489, 91, -253, 93], '#041f32');
      for (let i = -226; i < 492; i += 48) rect(i, -84, 19, 32, '#061a28', 7);
      rect(-34, -194, 339, 97, '#072639');
      rect(156, -297, 125, 107, '#082b3e');
      for (let i = -8; i < 269; i += 62) rect(i, -174, 32, 39, '#071e2d', 4);
      seg(2, -121, 2, -443, '#072639', 18);
      seg(-279, -104, 2, -395, '#072639', 7);
      seg(1, -389, 430, -108, '#072639', 5);
      end();
      ridge(670, 163, 6, 58, '#021327');
      texture(0.45);
    }),
    0,
    0,
  );
  rays(213 + 38 * sin(t * 0.7), -254, 1.17, '#89ffea', 0.098);
  rays(847, -261, 1.99, '#a9f3dd', 0.061);
  reflection(t * 0.31, -185, 2120, 640, '#cdfaf5', 0.047);
  dust(t, 238, 0.44, '#e3ffff');
  if (!shoal) shoal = school(N);
  for (let [j, p] of shoal[n].entries()) {
    fade(0.59 + p.z * 0.4, () => fish(p.x, p.y, p.a, 0.64 + p.z * 0.68, 9 * t + j));
    glow(
      p.x,
      p.y,
      42,
      13,
      '#cdfefb',
      0.63 * pulse(2.3 + (10 - (j % 11)) * 0.072 + 0.17 * sin(j), 0.116, t),
      p.a,
    );
  }
  vignette(0.49);
}
function snowfall({ src, t, u }) {
  img(src, 80 + u * 11, 0, 1120 - 22 * u, 630 - 12 * u, 0, 0, W, H);
  let lx = 911 + 5 * u,
    ly = 116;
  glow(lx, ly, 265, 204, '#ffc27a', 0.27);
  glow(lx, ly, 82, 24, '#ffe48c', 0.53);
  paint([881, ly, 940, ly, 1232, 614, 524, 614], grad(lx, ly, 836, 610, '#ffbd641f', '#ffd68800'));
  reflection(t, 494, 506, 791, '#7bf3ef', 0.12);
  for (let j = 0; j < 3; j++) {
    let num = [242, 88, 31][j];
    each(num, (i) => {
      let m = i + j * 715,
        s = range(m + 3, 0.6, 1.32),
        v = [95, 173, 264][j] * s,
        w = range(m - 239, 1.4, 3.71);
      let x =
        rem(hash(m) * 1700 - 0.31 * v * t + sin(t * w + i) * 13 - 24 * sin(t * 0.82) * j, 1640) - 180;
      let y = rem(hash(m + 469) * 870 + v * t + 12 * cos(t * w + i), 862) - 62;
      let a = exp(-(((x - lx) / (81 + y * 0.29)) ** 2 + ((y - 229) / 321) ** 2)),
        r = [1.5, 3.15, 7.1][j] * s,
        alpha = [0.53, 0.76, 0.78][j];
      let col = mix('#c5d9f2', '#fff1c2', a);
      if (j < 2)
        ellipse(
          x,
          y,
          r * 0.81,
          r * (1.19 + 0.28 * sin(w * t)),
          tint(col, alpha + 0.3 * a),
          null,
          0,
          0.34,
        );
      else {
        glow(x, y, r * 1.6, r * 1.9, col, 0.76, 0.31);
        dot(x, y, r * 0.91, tint(col, 0.34));
      }
      if (a > 0.3) glow(x, y, 3.6 * r, 3.9 * r, '#ffedaf', a * 0.54);
    });
  }
  vignette(0.34);
}
function vector(x, y) {
  let vx = 231,
    vy = 0;
  for (let s of [-1, 1]) {
    let dx = x - 640 - s * 210,
      dy = y - 339 - s * 64,
      f = (s * 63573) / (dx * dx + dy * dy + 5711);
    vx += dy * f;
    vy -= dx * f;
  }
  return [vx, vy];
}
function flowPoint(p, dt) {
  const [a, b] = vector(...p),
    [c, d] = vector(p[0] + dt * a * 0.5, p[1] + dt * b * 0.5);
  return [p[0] + c * dt, p[1] + d * dt];
}
let stream;
function currents() {
  return Array.from({ length: 227 }, (_, j) => {
    let p =
      j < 139
        ? [-130, -275 + 9.55 * j]
        : [
            640 + (j % 2 ? -210 : 210) + range(j, -154, 154),
            339 + (j % 2 ? -64 : 64) + range(j + 667, -102, 102),
          ];
    let curve = [];
    for (let k = 0; k < 1000; k++) {
      curve.push(p);
      p = flowPoint(p, 0.01);
      if (p[0] > 1450 || abs(p[1] - 360) > 910) break;
    }
    return curve;
  });
}
function vortex({ t }) {
  if (!stream) stream = currents();
  img(
    layer('swirls', () => {
      fill(grad(320, 0, 910, 718, '#061629', '#063036', '#0a1930'));
      for (let [j, l] of stream.entries()) line(l, j < 139 ? '#42ffe32e' : '#24bdbe0f', 1.38);
      for (let s of [-1, 1]) {
        glow(640 + 210 * s, 339 + 64 * s, 260, 221, '#0faba1', 0.38);
      }
      texture(0.49);
    }),
    0,
    0,
  );
  mode('lighter', () => {
    stream.forEach((l, j) => {
      const color = j % 4 === 1 ? '#ffb84e' : '#4edef0';
      let span = j < 139 ? 156 : 399;
      for (let b = rem(t * 100 + hash(41 - j) * span, span); b < l.length + 30; b += span) {
        let a = round(b);
        for (let k = 0; k < 6; k++, a -= 5) {
          let h = l.slice(max(0, a - 5), max(0, a + 1));
          if (h.length < 2) continue;
          line(h, tint(color, (6 - k) * 0.096), 2.6 - 0.25 * k);
          if (!k && j % 3 === 0) glow(...h.at(-1), 7, 7, color, 0.63);
        }
      }
    });
  });
  vignette(0.45);
}

function velvet(x, s) {
  save(x, 0, 0, s, 1);
  for (let j = 8; j >= -3; j--) {
    const a = j * 31 - 47,
      b = j * 11 - 31;
    let path = [
      [a, -24],
      [a + 64, -24],
    ];
    for (let k of [1, 0]) {
      path.push(
        ...trace((w) => {
          let t = k ? w : 1 - w;
          return [L(a + k * 64, b + k * 38, S(-0.19, 0.635, t)) + (46 + 4 * j) * S(0.63, 1, t), 741 * t];
        }, 56),
      );
    }
    paint(path, grad(a, 0, b + 49, 490, '#b61c25', '#d63837', '#780e21', '#330921'));
    line(path.slice(2, 58), '#3e031e', 13);
    line(
      path.slice(2, 58).map(([x, y]) => [x - 11, y]),
      '#f7694d57',
      7,
    );
  }
  line('M240 -31 Q215 195 69 437 Q159 556 158 750', '#cc7824', 10);
  line('M229 -31 Q201 189 60 435 Q145 556 150 750', '#ffde83', 4);
  rect(-10, 427, 97, 28, brass(-10, 440, 78, 440), 9);
  end();
}
function confetti({ t }) {
  img(
    layer('stage', () => {
      fill(grad(0, 0, 0, 690, '#180b25', '#4e2042', '#a64c42'));
      for (let j = 0; j < 5; j++) {
        let x = 244 + j * 213;
        paint(
          [x - 24, 0, x + 24, 0, 642 + (x - 642) * 1.42 + 241, 620, 642 + (x - 642) * 1.42 - 241, 620],
          grad(x, 0, 607, 607, '#ffecad50', '#ffcf8540'),
        );
        glow(x, 0, 63, 115, '#ffdf8a', 0.55);
      }
      rect(0, 614, 1280, 106, wood(0, 614, 0, 720));
      for (let j = -21; j < 22; j++) seg(640 + 48 * j, 614, 640 + 90 * j, 724, '#3f231d', 2);
      glow(640, 615, 564, 54, '#ffce89', 0.48);
      velvet(0, 1);
      velvet(W, -1);
      texture(0.29);
    }),
    0,
    0,
  );
  dust(t, 146, 0.71);
  const face = ['#ffbf43', '#ff4b47', '#47d8d4', '#fff5ce', '#fb87a5'];
  each(222, (i) => {
    let z = 0.31 + (i / 222) ** 1.12 * 1.21,
      b = range(i + 87, 72, 252),
      f = t * b * 0.031 + 23 * i;
    let x = hash(7 + i) * 1152 + 53 + sin(f * 0.63) * z * 31 + 42 * cos(t * 0.63 + 17 * i);
    let y = rem(hash(99 - i) * 1086 + t * (96 + 0.71 * b) * z + z * cos(f * 0.62) * 19, 1030) - 196;
    let h = cos(f),
      w = i % 5 ? 23 : 42,
      c = face[i % 5],
      glint = pulse(0.81, 0.081, h);
    let p = mix(h > 0 ? c : mix(c, '#572358', 0.51), '#fffbd9', glint * 0.93);
    if (z < 1.05 && y > 627) {
      ground(x, 632, 16, 4);
      save(x, 629, i * 0.16, z, 0.13);
      rect(-w / 2, -8, w, 16, p);
      end();
      return;
    }
    save(x, y, i * 0.6 + t * 1.7 + sin(f * 0.52), z, z * max(0.07, abs(h)), 0.61 + min(1, z) * 0.39);
    if (i % 3) rect(-w / 2, -7, w, 14, p, 0.8);
    else paint([-13, -12, 15, 1, -6, 13], p);
    end();
    if (glint > 0.08) glow(x, y, 26, 21, '#fff296', glint * 0.8 * z);
  });
  vignette(0.42);
}
module.exports = {
  104: grind,
  105: stellar,
  106: glider,
  107: current,
  108: snowfall,
  109: vortex,
  110: confetti,
  velvet,
  fish,
};
