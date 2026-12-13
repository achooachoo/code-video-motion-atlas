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
  hypot,
  atan2,
  round,
  T,
  W,
  H,
  clamp,
  L,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  fb,
  pt,
  trace,
  bez,
  resample,
  each,
  tint,
  mix,
  ctx,
  off,
  layer,
  save,
  end,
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
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { brass, steel, dust, bird, rays, reflection, ground, flick, mat } = require('./art');
const gold = '#ffc95c',
  paper = '#ffefca',
  sea = '#10253a',
  persimmon = '#dc381b';
const compass = (x, y, r, c) => {
  save(x, y);
  dot(0, 0, r, null, c, 1.8);
  each(48, (i) => {
    save(0, 0, (T * i) / 48);
    seg(0, -r, 0, -r * (i % 6 ? 0.91 : 0.73), c, i % 6 ? 0.8 : 2);
    end();
  });
  paint([0, -0.84 * r, 0.16 * r, 0, 0, 0.84 * r, -0.16 * r, 0], null, c, 1.7);
  paint([0, -0.84 * r, 0.16 * r, 0, -0.16 * r, 0], c);
  center('N', 0, -r - 19, 18, c, 'serif', 600);
  end();
};
function tower({ t, u }) {
  const chalk = '#e9f9ea';
  img(
    layer('blueprint', () => {
      fill(grad(0, 30, 0, 720, '#07152f', '#0a3e5e', '#39708a', '#0f3049'));
      for (let i = 0; i < 54; i++) {
        let w = i % 5 ? 0.59 : 1.2;
        seg(i * 24 + 3, 0, i * 24 + 3, H, '#c7ecff29', w);
        seg(0, i * 24 + 1, W, i * 24 + 1, '#c7ecff29', w);
      }
      for (let j = 0; j < 65; j++) {
        let x = hash(j - 1) * 1280,
          y = 520 + hash(j * 994) * 209;
        line(
          trace((v) => [x + v * 260 - 130, y + sin(v * 24 + x) * 3.3], 29),
          '#cce5d783',
          0.9,
        );
      }
      each(510, (i) =>
        dot(
          hash(i + 334) * 1280,
          hash(i + 2) * 411,
          0.3 + hash(i) ** 3 * 1.2,
          tint('#ffffff', 0.25 + hash(i)),
        ),
      );
      compass(172, 162, 58, '#ffd891');
      for (let x of [437, 676, 821, 998]) seg(x, 73, x, 633, '#d4f8e56a', 1.2);
      for (let y of [124, 216, 451, 551]) seg(381, y, 1045, y, '#c3e5db60', 1);
      ctx().setLineDash([5, 6]);
      seg(959, 216, 959, 551, chalk);
      ctx().setLineDash([]);
      for (let y of [216, 551]) seg(951, y + 6, 967, y - 6, chalk, 2);
      save(968, 384, -PI / 2);
      center('18.00 m', 0, 0, 17, chalk, 'mono');
      end();
      texture(0.46);
      vignette();
    }),
    0,
    0,
  );
  const routes = [
    [
      [104, 642],
      [216, 615],
      [274, 619],
      [327, 587],
      [392, 582],
      [455, 535],
      [502, 550],
      [569, 504],
      [611, 517],
      [662, 494],
      [754, 510],
      [777, 533],
      [806, 524],
      [891, 580],
      [923, 570],
      [993, 614],
      [1169, 644],
    ],
    [
      [565, 507],
      [605, 220],
      [746, 220],
      [781, 531],
    ],
    [
      [605, 220],
      [574, 207],
      [574, 193],
      [776, 193],
      [776, 207],
      [746, 220],
    ],
    [
      [580, 190],
      [580, 164],
      [773, 164],
      [773, 190],
    ],
    ...Array.from({ length: 11 }, (_, i) => [
      [594 + 16 * i, 164],
      [594 + 16 * i, 192],
    ]),
    [
      [620, 191],
      [620, 122],
      [731, 122],
      [731, 191],
    ],
    [
      [596, 122],
      [675, 75],
      [756, 122],
      [596, 122],
    ],
    [
      [675, 75],
      [675, 47],
    ],
    ...[639, 663, 687, 711].map((x) => [
      [x, 124],
      [x, 190],
    ]),
    [
      [592, 313],
      [751, 264],
    ],
    [
      [582, 397],
      [760, 343],
    ],
    [
      [573, 462],
      [766, 408],
    ],
    [
      [651, 495],
      [651, 455],
      [655, 441],
      [664, 431],
      [686, 431],
      [695, 441],
      [699, 455],
      [699, 498],
    ],
    [
      [661, 334],
      [661, 296],
      [689, 296],
      [689, 334],
      [661, 334],
    ],
  ];
  const v = clamp((u - 0.025) / 0.856);
  const spans = routes.map(
    (q, j) =>
      q.slice(1).reduce((d, e, i) => d + hypot(e[0] - q[i][0], e[1] - q[i][1]), 0) *
        (j === 0 ? 0.8 : j > 3 && j < 15 ? 0.68 : 1) +
      12,
  );
  let left = spans.reduce((a, x) => x + a, 0) * v;
  for (let i = 0; i < routes.length; i++) {
    if (left <= 0) break;
    const k = clamp(left / spans[i]),
      q = resample(routes[i], max(9, round(spans[i] / 3))).slice(
        0,
        1 + round((max(9, round(spans[i] / 3)) - 1) * k),
      );
    line(q, '#07152970', 8);
    line(q, i === 0 ? '#e4eee3' : chalk, i > 3 && i < 15 ? 2.6 : 4.5);
    if (k < 1) {
      const [x, y] = q.at(-1);
      glow(x, y, 41, 41, '#ffbb32', 0.9);
      flick(x, y, 19, paper);
      each(19, (j) => {
        let f = rem(t * 2.2 + j * 0.302);
        dot(x + sin(j * 21) * 42 * f, y + 54 * f * f, 2 * (1 - f), gold);
      });
    }
    left -= spans[i];
  }
  let lit = S(0.84, 0.903, u);
  mode('screen', () => {
    rays(675, 157, L(-0.13, 0.61, S(0.836, 1, u)), gold, 0.64 * lit);
    glow(675, 157, 145, 146, gold, lit);
    glow(675, 157, 53, 58, '#fff8ba', lit);
  });
  reflection(t, 600, 810, 674, gold, lit * 0.55);
  for (let i = 0; i < 3; i++)
    bird(67 + 52 * t + i * 61, 350 + i * 18 - 52 * sin(u * 2 + i), 0.94 + i * 0.3, 4 * t + i, chalk);
}
const road = (() => {
  let p = [
    [-76, 661],
    [255, 577],
    [646, 695],
    [595, 490],
    [560, 355],
    [107, 448],
    [201, 281],
    [265, 166],
    [1046, 514],
    [1064, 280],
    [1091, 78],
    [588, 201],
    [694, 103],
    [755, 47],
    [1043, 127],
    [1329, 123],
  ];
  return resample(
    Array.from({ length: 5 }, (_, i) => trace((v) => bez(p.slice(i * 3, i * 3 + 4), v), 132)).flat(),
    1001,
  );
})();
function pos(f) {
  let q = clamp(f) * 999,
    j = floor(q);
  return pt(road[j], road[j + 1], q - j);
}
function course(f, d = 0.011) {
  let a = pos(f - d),
    b = pos(f + d);
  return atan2(b[1] - a[1], b[0] - a[0]);
}
function route({ t, u }) {
  img(
    layer('map', () => {
      fill('#98c5a7');
      [
        [12, -27, 464, 271],
        [1150, 696, 429, 276],
        [767, 349, 284, 153],
        [110, 681, 247, 153],
        [454, 147, 275, 144],
        [1264, 92, 259, 170],
      ].forEach(([x, y, w, h], i) => {
        for (let j = 0; j < 17; j++) {
          const q = trace((v) => {
            let a = v * T,
              k =
                (1 - j / 17) * (0.75 + 0.42 * fb(5 + cos(a) * 3 + 2 * sin(a), i)) +
                sin(4 * a + 2) * 0.064;
            return [x + w * cos(a) * k, y + h * sin(a) * k];
          }, 188);
          paint(q, mix('#76aa82', '#10483e', j / 16), '#ffeaab69', j % 4 ? 1 : 2);
        }
      });
      const creek = trace(
        (v) => [v * 1350 - 30, 315 + 379 * v + 56 * sin(11 * v) + 126 * (fb(v * 18) - 0.5)],
        281,
      );
      line(creek, '#dce1b3', 38);
      line(creek, '#367e8e', 31);
      line(creek, '#d1ede395', 4);
      line(road, '#2d4043', 80);
      line(road, '#e5c887', 72);
      line(road, '#fdf4d7', 64);
      ctx().setLineDash([18, 18]);
      line(road, '#af7444', 2);
      ctx().setLineDash([]);
      compass(1171, 573, 50, '#fef8d0');
      texture(0.5);
      vignette(0.33);
    }),
    0,
    0,
  );
  // Integrate reciprocal speed along the centreline to brake before a hairpin.
  let times = [0];
  for (let j = 1; j < 1001; j++) {
    let f = j * 0.001;
    times.push(times.at(-1) + 1 + 2.8 * abs(sin(course(f + 0.026) - course(f + 0.001))));
  }
  let i = times.findIndex((v) => v >= (0.052 + 0.868 * u) * times.at(-1));
  const f =
    (i - 1 + (times.at(-1) * (0.052 + 0.868 * u) - times[i - 1]) / (times[i] - times[i - 1])) / 1000;
  line(road.slice(0, i), '#cb4519', 8);
  let [x, y] = pos(f),
    a = course(f, 0.016),
    turn = course(f + 0.015) - a;
  save(x, y, a, 1.02);
  ellipse(3, 6, 85, 32, '#32191446');
  rect(-88, -6, 49, 12, sea, 6);
  save(57, 0, turn);
  rect(-17, -6, 55, 12, sea, 6);
  seg(-19, 0, 3, 0, '#917521', 6);
  end();
  seg(-54, 0, 49, 0, '#ec7d0c', 12);
  save(41, 0, turn);
  seg(0, -29, 0, 29, sea, 6);
  for (let s of [-1, 1]) seg(-7, 29 * s, 7, 29 * s, sea, 7);
  end();
  for (let s of [-1, 1]) {
    let k = sin(i * 0.214) * s;
    line([-22, 7 * s, 3 + 17 * k, 13 * s, 8 + 17 * k, 18 * s], sea, 15);
    seg(11, 15 * s, 41 - s * 22 * sin(turn), s * 24 * cos(turn), '#bc692f', 8);
    dot(41 - s * 22 * sin(turn), s * 24 * cos(turn), 6, sea);
  }
  rect(-36, -12, 28, 24, sea, 12);
  paint('M-20 -11 Q-2 -13 6 -22 Q23 -24 25 -12 V12 Q23 24 6 22 Q-2 13 -20 11Z', '#ffd000', '#b16e00', 2);
  rect(-9, -12, 8, 24, sea);
  ellipse(24, 0, 18, 14, '#ffdd17', sea, 2);
  for (let y of [-6, 0, 6]) seg(17, y, 32, y, sea, 2.7);
  end();
}
function scissor(x, y, a) {
  save(x, y, a);
  for (let z of [-1, 1]) {
    save(0, 0, z * 0.18);
    paint([-1, -6, 166, 0, 32, 8, -61, 5, -64, -3], steel(0, -9, 0, 7), '#394650', 1.6);
    ellipse(-86, z * 6, 35, 19, null, brass(-109, -23, -69, 25), 11);
    end();
  }
  dot(0, 0, 9, '#af813f', '#f6d79d', 3);
  end();
}
function craft({ t, u }) {
  img(
    layer('cutting', () => {
      fill(grad(0, 0, 1200, 506, '#194343', '#0c363d', '#06212d'));
      each(48, (i) => {
        seg(i * 30, 0, i * 30, H, '#b1c9b336');
        seg(0, i * 30, W, i * 30, '#b1c9b336');
      });
      save(619, 358, -0.062);
      mat(-338, -324, 676, 646, '#c78f42', 6, 12);
      rect(-338, -330, 676, 648, grad(-260, -260, 240, 286, '#fffbe4', '#f9dfa7'));
      rect(-320, -312, 640, 612, null, 0, '#c28745', 1);
      each(36, (j) => dot(cos((T * j) / 36) * 292, sin((T * j) / 36) * 292, j % 3 ? 1.9 : 4, '#ae6a36'));
      end();
      for (let j = 0; j < 19; j++) {
        let x = range(j + 82, 40, 235),
          y = hash(j - 866) * 595 + 41;
        save(x, y, j);
        paint([0, 0, 39, 8, 16, 19, 2, 30], j % 4 ? persimmon : gold);
        end();
      }
      scissor(1114, 462, -1.1);
      texture(0.53);
    }),
    0,
    0,
  );
  const k = S(0.206, 0.744, u),
    v = k * k * (3 - 2 * k);
  const shape = (r, b) =>
    trace((a) => {
      const j = floor(a * 10),
        f = a * 10 - j,
        l = (j * T) / 10 - PI / 2;
      let star = pt(
        [cos(l) * (j % 2 ? b : r), sin(l) * (j % 2 ? b : r)],
        [cos(l + T / 10) * (j % 2 ? r : b), sin(l + T / 10) * (j % 2 ? r : b)],
        f,
      );
      let A = T * a - PI / 2,
        flower = L(b * 1.08, r, pow(0.5 + 0.5 * cos(a * T * 5), 0.68));
      return pt([cos(A) * flower, sin(A) * flower], star, v);
    }, 350);
  save(619, 358, 0, 1 - 0.084 * sin(k * PI));
  const cut = off(622, 622, () => {
    save(311, 311);
    paint(shape(272, 118), grad(-200, -203, 140, 200, '#fa6232', '#df301a', '#9f1526'));
    paint(shape(242, 101), null, '#ffe59d', 3.6);
    paint(shape(229, 94), null, '#ac3918', 1.5);
    for (let j = 0; j < 5; j++) {
      save(0, 0, (T * j) / 5);
      let r = 103 + 9 * v;
      paint([0, -210, 16, -r, 0, -71, -16, -r], '#ffcd69');
      dot(0, -132, 6, '#bf2f19');
      for (let z of [-1, 1]) {
        save(0, 0, z * 0.32);
        ellipse(0, -91, 6, 20, '#fdaa56');
        end();
      }
      end();
    }
    dot(0, 0, 56, null, '#ffc56c', 5);
    mode('destination-out', () => dot(0, 0, 39, '#fff'));
    end();
  });
  let s = sin(PI * k);
  shadow('#62200f66', 10 + 15 * s, 5, 10 + 14 * s);
  img(cut, -311, -311);
  end();
  texture(0.34);
  vignette(0.27);
}
module.exports = { 23: tower, 24: route, 25: craft, compass, scissor };

const { raster } = require('./pixel');
function liquid({ t, u }) {
  img(
    layer('inklab', () => {
      fill('#a05030');
      mat(41, 40, 1198, 643, '#f3dec1', 1, 5);
      for (let j = 0; j < 25; j++) {
        let x = 111 + j * 44,
          c = ['#194464', '#bb4235', '#ffc03f', '#10344f'][j % 4];
        rect(x, 78, 41, 19, c);
        if (j < 24)
          each(8, (i) => seg(x + i * 5.5, 649, x + i * 5.5, 649 - (i ? 9 : 22), '#584e4b', 1.5));
      }
      for (let x of [141, 1140])
        for (let y of [144, 574]) {
          dot(x, y, 15, null, '#422726', 2);
          seg(x - 25, y, x + 25, y, '#422726', 1);
          seg(x, y - 25, x, y + 25, '#422726', 1);
        }
      save(640, 356, 0, 1.29, 0.78);
      shadow('#0b173860', 36, 17, 16);
      dot(0, 0, 482, brass(-327, -265, 292, 301), '#622d18', 6);
      end();
      ellipse(640, 356, 590, 354, grad(40, 10, 1040, 590, '#fffff2', '#fff3dc', '#e6cead'), '#2e2326', 9);
      texture(0.42);
    }),
    0,
    0,
  );
  let k = S(0.088, 0.478, u) - S(0.619, 0.94, u),
    d = 341 * k;
  let r = 101 - 5 * k + 3.3 * cos(t * 8) * pulse(0.875, 0.12, u);
  for (let j of [-1, 0, 1]) ground(643 + j * d, 438 - j * j * 19, 194 - 31 * k, 148 - 46 * k, 0.29);
  let rr = r * r,
    r1 = rr * (1 + 0.085 * sin(t * 5) * k),
    r2 = rr * (1 - 0.085 * sin(t * 5) * k);
  let imgInk = raster('droplets', 976, 432, (dst, w, h) => {
    for (let y = -216, i = 0; y < 216; y++) {
      let py = y * (1 + 0.035 * sin(t * 7) * pulse(0.88, 0.14, u)),
        zz = py * py + 9;
      for (let x = -488; x < 488; x++, i += 4) {
        let a = x + d,
          b = x - d,
          v = 1 / (a * a + zz),
          q = 1 / (x * x + zz),
          g = 1 / (b * b + zz);
        let f = r1 * v + rr * q + r2 * g;
        if (f < 0.979) continue;
        let dx = r1 * a * v * v + rr * x * q * q + r2 * b * g * g,
          dy = py * (r1 * v * v + rr * q * q + r2 * g * g);
        let inv = 1 / sqrt(dx * dx + dy * dy + 1e-13),
          nz = sqrt(max(0, 1 - 1 / f)),
          m = sqrt(1 / f) * inv,
          nx = dx * m,
          ny = dy * m;
        let light = clamp(-0.45 * nx - 0.73 * ny + 0.48 * nz);
        let spec = clamp(-0.29 * nx - 0.52 * ny + 0.801 * min(1, nz)) ** 43;
        let scan = pulse(-0.37, 0.063, ny - 0.25 * nx) * S(0.03, -0.23, nx) * S(-0.76, -0.57, nx);
        let edge = (1 - nz) ** 3;
        let glint =
          spec * 0.82 +
          scan * 0.79 +
          edge * 0.76 +
          max(0, nx * 0.78 + ny * 0.52 + nz * 0.33) ** 32 * 0.73;
        dst[i] = 4 + 7 * light + 184 * glint;
        dst[i + 1] = 7 + 43 * light + 222 * glint;
        dst[i + 2] = 39 + 94 * light + 248 * glint;
        dst[i + 3] = 255 * S(0.981, 1.012, f);
      }
    }
  });
  img(imgInk, 152, 143);
  arc(640, 356, 571, 3.65, 4.04, '#ffffffdc', 9, 340);
  arc(640, 356, 571, 0.36, 1.06, '#ffffffd6', 6, 340);
  vignette();
}
function braid({ t, u }) {
  img(
    layer('studio', () => {
      fill(grad(0, 0, 0, H, '#0d1c30', '#124361', '#346e7b', '#0f3e53'));
      for (let j = 0; j < 12; j++) {
        let x = 112 * j + 8;
        seg(x, 0, x, H, '#12364f', 3);
        seg(x + 3, 0, x + 3, H, '#b5e1db33', 2);
      }
      for (let x of [129, 1151]) {
        save();
        shadow('#13192d9c', 27, 8, 17);
        rect(x - 49, 218, 98, 249, brass(x - 59, 223, x + 72, 241), 27, '#411f10', 4);
        end();
        for (let y of [253, 430]) {
          dot(x, y, 13, brass(x - 7, y - 7, x + 8, y + 9), '#63301d', 3);
          seg(x - 7, y + 5, x + 8, y - 6, '#442a24', 4);
        }
        dot(x, 345, 35, '#603b25', '#ffec90', 4);
      }
      texture(0.43);
      vignette(0.51);
    }),
    0,
    0,
  );
  const points = trace((v) => {
    let h = 0;
    // Odd mirror extension is zero at both hooks for every instant.
    const p = 4.72 * u,
      width = 0.102 + p * 0.014;
    for (let j = -3; j <= 3; j++) {
      let a = p - j * 2;
      h -= 248 * pow(0.55, p) * (pulse(a, width, v) - pulse(a, width, -v));
    }
    return [129 + 1022 * v, 345 + 53 * sin(v * PI) + h];
  }, 241);
  save(6, 29);
  line(points, '#0b122650', 37);
  line(points, '#09162c59', 24);
  end();
  line(points, '#442315', 28);
  line(points, '#d06422', 24);
  line(
    points.map(([x, y]) => [x, y - 6]),
    '#f8ba57',
    8,
  );
  const q = resample(points, 91);
  for (let i = 1; i < q.length; i++) {
    const [x, y] = q[i],
      a = atan2(y - q[i - 1][1], x - q[i - 1][0]);
    save(x, y, a);
    line('M-15 11 Q-4 1 -7 -11', '#652613', 4);
    line('M-13 9 Q-3 1 -4 -9', i % 3 ? '#ffd183' : '#fff3d6', 6);
    end();
  }
  for (let x of [129, 1151]) {
    dot(x, 345, 29, brass(x - 22, 320, x + 29, 354), '#5f3519', 2);
    dot(x, 345, 10, '#402616', '#faecb7', 2);
  }
  dust(t, 46, 0.31);
}
function blockprint({ t, u }) {
  img(
    layer('print', () => {
      fill(grad(24, 41, 1137, H, '#183951', '#091832', '#112d41'));
      for (let i = 0; i < 4600; i++) {
        let x = hash(i) * 1280,
          y = hash(-i - 55) * 720;
        seg(x, y, x + hash(1289 + i) * 15, y + 3 * sin(i * 17), '#bbdfeb1a', 0.67);
      }
      for (let side of [-1, 1]) {
        save(640, 360, 0, side, 1);
        for (let i = 0; i < 10; i++) {
          save(568, -312 + i * 69.5, PI / 4);
          rect(-18, -18, 36, 36, null, 0, '#e7bc6a87', 1.2);
          rect(-10, -10, 20, 20, '#be6b3b');
          end();
        }
        for (let x of [508, 520]) seg(x, -332, x, 332, '#ddbc7b81', 1);
        for (let z of [-1, 1]) {
          save(451, z * 269, z * 0.74);
          paint('M0 0 Q-110 -10 -157 54 Q-49 58 0 0Z', '#cf5f34');
          line('M-1 2 Q-69 36 -149 51', '#ffd978', 3);
          for (let j = 0; j < 11; j++) ellipse(-37 - 9 * j, -10 + 2 * j, 3, 13, '#fac05d', null, 1, -0.7);
          end();
        }
        end();
      }
      texture(0.79, 49);
    }),
    0,
    0,
  );
  save(640, 360, -PI / 2);
  dot(0, 0, 74, '#dd5127', '#ffcb62', 4);
  dot(0, 0, 59, null, '#f6af4d', 8);
  dot(0, 0, 48, '#ffc04c');
  dot(0, 0, 10, '#9c3921');
  each(24, (j) => {
    save(0, 0, (j * T) / 24);
    seg(19, 0, 41, 0, '#ba5520', 2);
    end();
  });
  const sets = [
    [10, 121, 44, 29, '#f5ae45'],
    [20, 202, 54, 29, '#ec6633'],
    [30, 285, 45, 24, '#f7b643'],
  ];
  let n = 0;
  sets.forEach(([steps, r, h, w, c], row) => {
    each(steps, (j) => {
      let d = (u - (0.036 + 0.014 * n++)) / 0.057,
        k = E(0, 0.77, d);
      if (d < 0) return;
      let s = 0.6 + 0.4 * k + 0.13 * pulse(0.49, 0.2, d);
      save(0, 0, ((j + 0.5 * row) * T) / steps);
      save(r, 0, 0, s, s, k);
      paint([-h, 0, 0, -w, h, 0, 0, w], c, '#ffdb7f', 1.8);
      paint([-0.72 * h, 0, 0, -0.69 * w, 0.81 * h, 0, 0, 0.69 * w], '#8c3420');
      ellipse(0, 0, 0.46 * h, 0.42 * w, row % 2 ? '#f9b537' : '#dc5a22');
      dot(3, 0, 5, paper);
      if (row === 2) {
        dot(56, 0, 4.8, c);
        dot(49, 24, 3, '#e26436');
      }
      end();
      end();
    });
  });
  end();
  texture(0.66, 68);
  vignette(0.25);
}
Object.assign(module.exports, { 26: liquid, 27: braid, 28: blockprint });
