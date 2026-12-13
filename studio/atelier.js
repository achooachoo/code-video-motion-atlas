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
  ramp,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  noise,
  fb,
  trace,
  bez,
  each,
  tint,
  mix,
  ctx,
  off,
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
const { ridge, ground, dust } = require('./art');
const { raster, field, map, rnd } = require('./pixel');
const red = '#d53426',
  ink = '#101b29',
  ivory = '#ffefd1';
function crane(x, y, q, s) {
  save(x, y, -0.062, s);
  line([-29, 5, -152, 16, -192, 10], '#1a222b', 3.5);
  line([-29, 12, -162, 23, -188, 29], '#1a222b', 3.5);
  function wing(a, z) {
    save(-17, -9, a, 0.99, 0.89 + 0.1 * sin(a));
    save();
    shadow('#370f1464', 11, 5, 7 + 14 * abs(a));
    paint([30, 2, -39, -54, -203, -92, -136, -22, -76, 8, -21, 32], z ? '#fff6e3' : '#c9c4b1');
    end();
    paint([-30, -41, -204, -93, -112, -45, -71, 4], z ? '#d8d0b8' : '#938876');
    paint([-68, -8, -202, -93, -161, -35, -99, 5], ink);
    paint([-63, -25, -161, -40, -143, -13, -90, 15], z ? '#303343' : '#3f3940');
    paint([-23, -30, -188, -85, -97, -33, -29, -4], z ? '#fff8ec' : '#f4ca98');
    paint([-1, 4, -90, -12, -48, 21, 17, 19], z ? '#f7ead1' : '#93867e');
    end();
  }
  wing(0.34 + 0.56 * q, 0);
  save();
  shadow('#37172285', 8, 4, 9);
  paint(
    'M-129 -10 Q-23 -43 52 -17 Q99 -14 123 -37 Q154 -62 176 -51 L174 -37 Q148 -40 115 -11 Q55 30 -48 24Z',
    ivory,
  );
  end();
  paint([-120, -13, -43, -19, -64, 20, -87, 9, -129, 14, -107, 1, -144, 0], ink);
  paint([52, -12, 92, -16, 138, -44, 156, -40, 101, -4, 66, 4], ink);
  paint([162, -50, 215, -42, 170, -40], ink);
  paint([137, -46, 153, -57, 172, -54, 181, -47, 159, -46], red);
  dot(163, -43, 2.4, ink);
  paint([-69, 2, -12, 25, 75, 10, 5, 9], '#dbcda9');
  wing(0.21 + 0.91 * q, 1);
  end();
}
function reeds({ t, u, n }) {
  fill(grad(0, 0, 0, 531, '#f5c689', '#f7e6c4', '#f6c997'));
  save();
  shadow('#6935164d', 18, 7, 15);
  dot(886, 199, 137, '#e73f25');
  end();
  for (let j = 0; j < 3; j++) {
    let p = trace(
      (v) => [
        v * 1480 - 67 - j * 13 * t,
        322 + j * 54 + 56 * sin(7 * v + j * 0.74) + 22 * cos(v * 19 + j * 2),
      ],
      154,
    );
    save();
    shadow('#3b192445', 15, 3, -6);
    paint([...p, [1480, 744], [-470, 744]], ['#c48666', '#955452', '#6b3e43'][j]);
    end();
  }
  for (let j = 0; j < 9; j++) {
    let x = -49 - 37 * t * (0.3 + j * 0.084),
      y = 423 + 42 * j;
    let q = trace((v) => [1703 * v + x, y + 14 * sin(5.6 * v + j * 0.7) + 5 * sin(18 * v)], 122);
    save();
    shadow('#09212870', 8, 2, -4);
    paint([...q, [1399, 800], [-400, 800]], mix('#5f9b91', '#113641', j / 8));
    end();
    line(q, '#fff0b781', 2);
  }
  for (let j = 0; j < 3; j++)
    crane(
      686 + u * 235 + j * 118,
      278 + j * 19 + 16 * sin(4 * t + j),
      sin(floor(n / 2) * 0.57 + j * 0.5),
      0.18 + j * 0.026,
    );
  let a = (floor(n / 2) * PI) / 7;
  crane(288 + 658 * u, 307 + 33 * sin(6 * u) + 7 * sin(a - 0.9), cos(a), 1.16);
  for (let i = 0; i < 57; i++) {
    let x = rem(1643 * hash(i + 22) - 71 * t, 1643) - 142;
    let y = range(i + 427, 148, 329),
      k = sin(t * 1.69 + i) * 0.043;
    save(x, 731, range(i * 12, -0.48, 0.48) + k, 1, 1);
    let c = i % 3 ? '#15272c' : '#224644';
    save();
    shadow('#1c12237a', 7, 5, 2);
    seg(0, 18, 0, -y, c, 4);
    ellipse(0, -y, 9, 47, i % 3 ? '#553429' : '#d98845');
    end();
    paint([0, -y * 0.28, -38, -y * 0.64, -85, -y * 0.94, -36, -y * 0.53, 0, -y * 0.16], c);
    paint([0, -y * 0.48, 38, -y * 0.82, 45, -y * 0.93, 31, -y * 0.68, 0, -y * 0.34], c);
    end();
  }
  texture(0.7, 57);
  vignette(0.22);
}
function blade(q, r, k, c, seed = 3, dry = false) {
  if (k <= 0.003) return;
  let p = trace((u) => bez(q, u), max(6, round(k * 58)), 0, k);
  const edge = (m, jitter = 0) =>
    p.map(([x, y], j) => {
      let [a, b] = p[max(0, j - 1)],
        [d, e] = p[min(p.length - 1, j + 1)];
      let w = hypot(a - d, b - e) || 1;
      let z = (j * k) / (p.length - 1),
        f =
          (m + jitter * (hash(seed + j * 123 + m) - 0.5)) *
          r *
          pow(max(0.0001, sin(PI * z)), 0.69) *
          (1.32 - 0.8 * z);
      return [x + ((b - e) * f) / w, y + ((d - a) * f) / w];
    });
  paint([...edge(1, 0.21), ...edge(-1, 0.22).reverse()], c);
  if (dry) {
    for (let j = 0; j < 21; j++) {
      let m = range(seed + j * 14, -1.19, 1.2),
        a = edge(m, 0.12);
      let i = floor(hash(72 - j) * 29);
      if (i < a.length - 1)
        line(
          a.slice(i, min(a.length, i + floor(3 + 24 * hash(seed + j)))),
          j % 5 ? c : '#f6ecd997',
          range(j + seed, 0.3, 2),
        );
    }
  }
}
function petals(x, y, r, rot, k, key) {
  if (k <= 0) return;
  save(x, y, rot, r);
  for (let j = 0; j < 6; j++) {
    let s = E(0.061 * j, 0.509 + 0.067 * j, k);
    if (!s) continue;
    save(0, 0, (j * T) / 6 + 0.19, 0.6 + 0.4 * s, 0.33 + 0.67 * s, S(0, 0.49, s));
    let h = j % 2 === 0 ? 136 : 88,
      w = j % 2 === 0 ? 56 : 39;
    for (let i = 0; i < 12; i++) {
      let q = trace((u) => {
        let a = u * T,
          z = 0.5 - 0.5 * cos(a),
          l = 1 + 0.15 * (noise(a * 3 + 1, key + j) - 0.46) + 0.061 * sin(a * 11 + j),
          f = 1 - i * 0.018;
        return [
          w * sin(a) * (0.47 + 0.99 * z) * l * f + 2 * sin(a * 3 + i),
          -h * z * l * f + 3.2 * noise(a * 27, key + i),
        ];
      }, 133);
      paint(
        q,
        tint(i % 4 === 0 ? '#68287b' : j % 2 ? '#283d90' : '#223db0', i === 0 ? 0.34 : 0.068),
        tint('#241966', i === 0 ? 0.35 : 0.079),
        1.15,
      );
    }
    let lines = 6;
    for (let i = 0; i < lines; i++) {
      let a = (i - 2.5) * 11;
      let p = [
        [0, 0],
        [a * 0.31, -39],
        [a * 1.3, -58],
        [a * 0.92, -h * range(i + 8, 0.54, 0.88)],
      ];
      line(
        trace((v) => bez(p, v), 36),
        '#12155078',
        1,
      );
    }
    glow(0, -h * 0.73, w * 0.74, h * 0.26, '#fdccee', 0.21, 0.4);
    fade(S(0.38, 0.79, k), () => {
      paint([0, 0, -9, -38, -0.5, -57, 9, -32], j % 2 ? '#fff9d7' : '#ffbe1f');
      for (let n = 0; n < 15; n++)
        dot(range(key * 48 + n, -5, 6), range(n + 84, -36, -5), range(n, 1, 3.25), '#efa737');
    });
    end();
  }
  end();
}
function iris({ u }) {
  fill(grad(0, 0, 1200, 740, '#efe4c7', '#faf4de', '#f6ecd9'));
  const stems = [
    [
      [493, 726],
      [500, 539],
      [390, 400],
      [340, 306],
    ],
    [
      [548, 742],
      [590, 569],
      [661, 320],
      [680, 207],
    ],
    [
      [532, 680],
      [643, 586],
      [831, 459],
      [943, 389],
    ],
  ];

  for (let [j, points] of stems.entries()) {
    let k = S(0.025 * j, 0.346 + j * 0.045, u);
    if (k)
      line(
        trace((v) => bez(points, v), 94, 0, k),
        ['#385c3b', '#36513f', '#617843'][j],
        8 - j,
      );
  }
  for (let j = 0; j < 10; j++) {
    let h = range(j + 83, 190, 519),
      w = range(61 - j, -344, 432),
      x = 521 + j * 7;
    let pts = [
      [x, 762],
      [x + w * 0.18, 621],
      [x + w * 0.61, 828 - h],
      [x + w, 739 - h],
    ];
    blade(
      pts,
      range(j + 45, 9, 28),
      S(0.021 * j, 0.259 + 0.022 * j, u),
      tint(['#1b6756', '#769331', '#3e6852'][j % 3], 0.71),
      j + 623,
    );
  }
  petals(340, 306, 1.05, -0.43, ramp(0.311, 0.66, u), 13);
  petals(680, 207, 1.19, 0.12, ramp(0.396, 0.812, u), 31);
  petals(943, 389, 0.878, 0.26, ramp(0.589, 0.937, u), 91);
  for (let j = 0; j < 182; j++) {
    let d = j % 3,
      p = stems[d][3],
      x = p[0] + range(j, -186, 181),
      y = p[1] + range(153 - j, -133, 137);
    dot(
      x,
      y,
      range(49 + j, 0.53, 3.4),
      tint('#40369a', 0.43 * S([0.36, 0.45, 0.61][d], [0.6, 0.73, 0.87][d], u) * hash(j + 14)),
    );
  }
  mode('multiply', () => {
    let pigment = map('wash', W, H, (x, y) => field(x / 34, y / 40, 27, 4));
    let d = layer('deckle', () => {
      img(
        raster('wash', W, H, (out, w, h) => {
          for (let i = 0, j = 0; i < w * h; i++, j += 4) {
            out[j] = out[j + 1] = out[j + 2] = 194 + pigment[i] * 74 + rnd(i, 83) * 24;
            out[j + 3] = 125;
          }
        }),
        0,
        0,
      );
    });
    img(d, 0, 0);
  });
  texture(0.63, 56);
}
function bamboo({ t, u }) {
  fill(grad(0, 0, 1280, 720, '#ece1c6', '#fff8df', '#ebe0c0'));
  save();
  ctx().globalAlpha = 0.12;
  dot(365, 242, 155, '#ec4836');
  end();
  // Stalks are articulated sections. Neighbouring halves leave a break at each node.
  const stalks = [
    [410, -164, 13, '#576754'],
    [756, 173, 22, '#112b29'],
    [552, -377, 17, '#1c3230'],
  ];
  const start = [0.018, 0.139, 0.288];
  for (let [x, d, r, c] of stalks) {
    let j = stalks.findIndex((a) => a[0] === x);
    save(x, 759, atan2(d, 790));
    for (let k = 0; k < 7; k++) {
      let p = S(0, 0.084, u - start[j] - 0.067 * k);
      if (p < 0.002) continue;
      let y = -129 * k,
        h = 122 * p;
      paint(
        [
          -r,
          y,
          -r * 0.86,
          y - 43 * p,
          -r * 0.79,
          y - h + 0.4,
          r * 0.89,
          y - h,
          r * 0.8,
          y - 37 * p,
          r,
          y,
        ],
        grad(-r, 0, r, 0, c, mix(c, ivory, 0.27), c),
      );
      for (let l = 0; l < 12; l++) {
        let z = range(k * 3 - l, -r, r);
        line([z, y, z * 0.78, y - h], tint(ivory, range(l + 87, 0.076, 0.31)), hash(l) * 2);
      }
      line([-r * 1.41, y - 9, -r * 1.04, y - 3, r * 0.89, y - 1, r * 1.41, y - 6], c, 5);
    }
    end();
  }
  const groups = [
    [332, 378, -1, 0.296],
    [278, 127, 1, 0.429],
    [811, 506, -1, 0.396],
    [866, 256, 1, 0.586],
    [386, 411, 1, 0.634],
    [838, 381, -1, 0.717],
    [894, 129, -1, 0.764],
  ];
  for (let [x, y, d, a] of groups) {
    let p = S(a, a + 0.091, u);
    if (p <= 0) continue;
    save(x, y, range(x, -0.32, 0.46), d * range(y, 0.74, 0.99), range(x + y, 0.63, 0.93));
    let limb = [
      [0, 0],
      [58, -64],
      [116, -129],
      [236, -127],
    ];
    line(
      trace((v) => bez(limb, v), 43, 0, p),
      '#273d35',
      5,
    );
    for (let i = 0; i < 9; i++) {
      let [X, Y] = bez(limb, 0.14 + i * 0.103 + range(x + i, -0.058, 0.058));
      let side = i % 2 ? -1 : 1,
        l = range(x + 15 + i, 58, 174);
      let q = [
        [X, Y],
        [X + 23, Y + side * 12],
        [X + 0.56 * l, Y + side * l * 0.085],
        [X + l, Y + side * range(i + x + 70, 36, 150)],
      ];
      blade(
        q,
        range(x + i, 6, 15),
        S(a + 0.024 + i * 0.009, a + 0.097 + i * 0.009, u),
        i % 3 ? '#112620e7' : '#375742dc',
        i + 2,
        true,
      );
    }
    end();
  }
  fade(S(0.857, 0.973, u), () => {
    rect(1100, 541, 67, 96, '#ac331e', 7);
    rect(1106, 547, 55, 83, null, 4, '#ffe8c2', 1);
    center('竹', 1134, 569, 32, ivory, 'serif', 700);
    center('影', 1134, 608, 32, ivory, 'serif', 700);
  });
  texture(0.7, 57);
  vignette(0.12);
}
module.exports = { 62: reeds, 63: iris, 64: bamboo, crane, blade, petals };

function mackerel(k = 1, bg = ivory) {
  const dark = '#0e3037';
  paint(
    'M-178 -82 L-120 -220 L45 -132 L194 -181 L235 -89 M-92 119 L78 189 L104 101 M182 74 L316 111 L273 33Z',
    dark,
  );
  const q =
    'M-497 36 Q-419 -84 -195 -129 C-1 -164 128 -116 310 -32 L462 -152 L412 0 L472 124 L315 9 Q53 159 -206 128 Q-439 105 -497 36Z';
  paint(q, dark, dark, 5);
  line('M-491 41 Q-420 30 -386 63', bg, 4);
  dot(-379, -8, 34, bg);
  dot(-383, -7, 23, dark);
  dot(-391, -17, 6, bg);
  line('M-305 -79 Q-211 -4 -290 81', bg, 4);
  line('M-291 -74 Q-200 -4 -274 91', bg, 2);
  const f = S(0.014, 0.454, k),
    s = S(0.243, 0.799, k);
  save();
  clip(q);
  save();
  clip([-502, 0, -502 + 897 * f, 0, -502 + 897 * f, 168, -502, 168]);
  paint('M-456 64 Q-319 45 -239 57 C-68 89 188 34 328 -1 Q145 134 -64 120 Q-321 133 -456 64Z', bg);
  for (let i = 0; i < 61; i++) {
    let x = -308 + 11 * i;
    line([x, 143, x + 49, 61 + 24 * cos(x * 0.013)], dark, 3.7);
  }
  end();
  save();
  clip([-258, -180, -258 + 721 * s, -180, -258 + 721 * s, 171, -258, 171]);
  for (let j = 0; j < 23; j++) {
    let x = -265 + 25 * j;
    let p = trace((v) => [x + 5 * sin(7 * v + j) + 30 * v, -142 + 188 * v], 49);
    line(p, bg, 2 + 4 * hash(j - 3));
    line(
      p.slice(8, 32).map(([x, y]) => [x + 9, y]),
      bg,
      2,
    );
  }
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 32; i++) {
      let x = -213 + i * 17,
        y = 5 + 10 * j - 10 * cos(x * 0.02) - x * 0.04;
      arc(x, y, 10, 0.16, 2.77, bg, 2, 5);
    }
  end();
  end();
  let a = S(0.47, 0.995, k);
  fade(S(0.05, 0.22, a), () => {
    paint('M-239 19 Q-170 100 -40 73 Q-132 9 -239 19Z', dark, bg, 3);
    for (let i = 0; i < 18 * a; i++) {
      line([-231, 27, -190 + i * 7.8, 19 + 2.58 * i], bg, 2.1);
      save();
      clip(q);
      line([307, -7, 427 + i * 2, -102 + i * 12], bg, 2.1);
      end();
      if (i < 14) line([-164 + 12 * i, -125, -119 + 9 * i, -210 + 5 * i], bg, 2.75);
    }
  });
}
function carving({ u }) {
  fill('#f3e4c3');
  const bg = layer('stock', () => {
    fill('#f3e6c8');
    each(730, (j) => {
      let y = j * 1.02;
      line(
        trace((v) => [v * 1280, y + 8 * sin(v * 7 + j * 0.072) + 3 * noise(v * 16, j >> 3)], 83),
        '#9057252c',
        range(j, 0.25, 1.64),
      );
    });
    dot(881, 259, 148, '#cd4429');
    for (let j = 0; j < 12; j++) {
      let y = 572 + j * 13;
      for (let i = -1; i < 16; i++) {
        let x = i * 98 + (j % 2) * 49;
        arc(x, y, 57, PI * 1.13, PI * 1.87, '#317572', 2.4, 29);
      }
    }
    type('鯖', 94, 131, 69, '#12393b', 'serif', 700);
    rect(198, 67, 18, 66, '#bf351c');
    texture(0.25, 45);
  });
  img(bg, 0, 0);
  save(651, 358, -0.146, 1.071);
  mackerel(u * 1.04, '#f4e2b5');
  end();
  texture(0.45, 48);
  vignette(0.23);
}
const foxInk = '#1b162d',
  fur = '#f76425',
  foxGold = '#ffa331',
  foxWhite = '#fff3d7';
function pixelFox(frame) {
  const step = frame % 4,
    k = [0, -2, -1, 1][step];
  const legPos = [
    [
      [3, 3],
      [-2, 4],
      [5, 6],
      [8, 4],
    ],
    [
      [2, 7],
      [4, 4],
      [-5, 5],
      [-1, 7],
    ],
    [
      [5, 5],
      [2, 7],
      [-5, 7],
      [-9, 5],
    ],
    [
      [-2, 6],
      [-7, 5],
      [0, 5],
      [6, 5],
    ],
  ][step];
  save(0, k);
  function leg(id, fore, back) {
    let x = (fore ? 9 : -9) + (back ? -1 : 1),
      [dx, dy] = legPos[id],
      r = fore ? -2 : 2,
      y = 3;
    let col = back ? '#87253a' : fur;
    for (let j = 0; j < dy; j++) {
      let a = round(x + (dx * j) / dy + r * sin((j * PI) / dy));
      rect(a - 2, y + j, 5, 2, foxInk);
      rect(a - 1, y + j, 3, 1, j < 4 ? col : foxInk);
    }
    rect(x + dx - 2, y + dy, 6, 2, foxInk);
  }
  leg(0, false, true);
  leg(2, true, true);
  // Tail, brush tip, body and head are drawn at the sprite's native resolution.
  const h = [0, 1, -3, -1][step];
  for (let j = 0; j < 30; j++) {
    let y = round(-2 - 6 * sin(j / 18) ** 2 + (j * h) / 20),
      w = round(sin((j * PI) / 30) * 6) + 1;
    rect(-10 - j, y - w - 1, 1, 2 * w + 3, foxInk);
    rect(-10 - j, y - w, 1, 2 * w + 1, j > 20 ? foxWhite : fur);
    if (j > 2 && j < 20) rect(-10 - j, y - w, 1, 2, foxGold);
  }
  rect(-12, -7, 24, 13, foxInk);
  rect(-15, -5, 30, 9, foxInk);
  rect(-12, -6, 26, 10, fur);
  rect(-14, -4, 28, 6, fur);
  rect(-10, 2, 20, 3, foxWhite);
  rect(-12, -6, 21, 2, foxGold);
  leg(1, false, false);
  leg(3, true, false);
  rect(7, -14, 15, 16, foxInk);
  rect(10, -10, 15, 10, foxInk);
  for (let x of [7, 17]) {
    rect(x, -20, 4, 8, foxInk);
    rect(x + 2, -17, 4, 5, foxInk);
    rect(x + 1, -16, 2, 5, fur);
  }
  rect(8, -13, 13, 10, fur);
  rect(13, -9, 10, 7, fur);
  rect(10, -11, 11, 2, foxGold);
  rect(18, -9, 3, 3, foxInk);
  rect(19, -9, 1, 1, foxWhite);
  rect(22, -6, 6, 5, foxInk);
  rect(21, -5, 5, 3, foxWhite);
  rect(13, -4, 9, 4, foxWhite);
  rect(8, -2, 8, 4, foxWhite);
  rect(7, 0, 6, 3, foxWhite);
  end();
}
function pixelTrail({ n }) {
  let scene = off(256, 144, () => {
    for (let y = 0; y < 22; y++) rect(0, y * 5, 256, 5, mix('#161345', '#f37868', y / 21));
    for (let j = 0; j < 127; j++)
      rect(
        rem(floor(hash(j + 46) * 256) - floor(n / 8), 256),
        floor(54 * hash(j)),
        j % 7 ? 1 : 2,
        1,
        j % 3 ? '#ffdba7' : '#fff',
      );
    let x = 198 - floor(n / 7);
    for (let h = -22; h <= 22; h++) {
      let d = floor(sqrt(22 ** 2 - h ** 2));
      rect(x - d, 39 + h, d * 2 + 1, 1, h < 4 ? '#ffefbd' : '#ffce82');
    }
    for (let j = 0; j < 3; j++) {
      let dx = floor(n * (j + 1) * 0.49);
      for (let k = 0; k < 256; k++) {
        let y = round(73 + 13 * j + 7 * sin((k + dx) * 0.076 + j) - 16 * fb((k + dx) * 0.041, j));
        rect(k, y, 1, 115 - y, ['#70436d', '#48305e', '#162047'][j]);
      }
      for (let i = 0; i < 28; i++) {
        let x = rem(i * 14 - dx, 392) - 11,
          y = round(56 + 12 * j + hash(j * 9 + i) * 21);
        let c = ['#644670', '#392d59', '#161b3a'][j];
        for (let k = 0; k < 8; k++) {
          let w = floor((k + 1) * 0.72);
          rect(x - w, y + 3 * k, 1 + w * 2, 4, c);
        }
        rect(x - 1, y + 14, 3, 21, c);
      }
    }
    rect(0, 116, 256, 33, foxInk);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 18; i++) {
        let x = rem(i * 18 - 2 * n + j * 9, 324) - 20;
        rect(x, 117 + j * 7, 17, 6, j % 2 ? '#593550' : '#734459');
        rect(x, 117 + j * 7, 16, 1, j ? '#976158' : '#ff9953');
      }
    rect(0, 114, 256, 2, '#ffb75b');
    let a = 103 + floor(n * 0.39);
    for (let j = 0; j < 8; j++) {
      let d = rem(n + j * 4, 26);
      rect(a - 17 - d * 2, 111 - round(4 * sin(d * 0.26)) + (j % 2), 4, 1, j % 2 ? '#c17b48' : '#fca350');
    }
    save(a, 102);
    pixelFox(floor(n / 3));
    end();
    for (let i = 0; i < 142; i++) {
      let x = rem(i * 3 - 3 * n, 426) - 4,
        y = round(122 + 25 * hash(i));
      rect(x, y, 3, 32, '#101427');
      rect(x - 1, y - 3, 2, 4, '#351c3d');
    }
  });
  ctx().imageSmoothingEnabled = false;
  img(scene, 0, 0, W, H);
  ctx().imageSmoothingEnabled = true;
}
function hare(x, y, stretch, squash, force, ear, bob = 0) {
  save(x, y, 0, stretch, squash);
  const cream = '#fff3d0',
    shade = '#d8a386',
    edge = '#301933';
  const limb = (a, b, c, w, col) => {
    line([a, b, c], edge, w + 4);
    line([a, b, c], col, w);
    ellipse(...c, 26, w * 0.51, col, edge, 2, -0.03);
  };
  limb([-36, -63], [-51 - 41 * force, -26], [-23 - 103 * force, -9 - 22 * force], 17, shade);
  limb([33, -65], [44 + 17 * force, -44], [46 + 55 * force, -11 - 27 * force], 15, shade);
  dot(-87, -70 + bob, 22, cream, edge, 3);
  paint('M-84 -40 Q-100 -96 -49 -110 Q4 -130 54 -89 L63 -60 Q31 -14 -39 -24Z', cream, edge, 4);
  paint('M-60 -35 Q-4 -23 41 -57 Q29 -12 -41 -26Z', shade);
  ellipse(-43, -54, 43, 43, cream, edge, 3);
  limb([-39, -41], [-58 - 43 * force, -25], [-7 - 115 * force, -10 - 18 * force], 19, cream);
  limb([34, -58], [38 + 26 * force, -32], [54 + 73 * force, -9 - 27 * force], 16, cream);
  save(56, -100 + bob, -0.07 * force);
  for (let i of [1, 0]) {
    save(-2, -7, -0.27 - 0.33 * i - ear);
    ellipse(-4, -44, 14, 57, i ? shade : cream, edge, 3);
    ellipse(-4, -41, 7, 42, '#ec8b74');
    end();
  }
  paint('M-25 19 Q-36 -41 12 -36 Q34 -35 46 -9 L62 1 Q69 18 26 26 Q-2 36 -25 19Z', cream, edge, 3);
  dot(29, -8, 7, edge);
  dot(31, -10, 2.7, '#fff');
  dot(59, 1, 4, edge);
  line([57, 6, 49, 11, 39, 10], edge, 2);
  ellipse(13, 7, 10, 5, '#ecad8a');
  end();
  end();
}
function hop({ n, t, u }) {
  img(
    layer('gulch', () => {
      fill(grad(0, 0, 518, 619, '#151342', '#503269', '#de7567', '#ffcb84'));
      each(437, (i) => dot(hash(i + 17) * 1280, hash(-i * 5) * 335, range(i, 0.27, 1.57), '#fff3ccad'));
      glow(933, 196, 277, 277, '#ffe892', 0.47);
      dot(933, 196, 107, '#fff0b6');
      ridge(319, 137, 4, 45, '#875274');
      ridge(377, 214, 6, 65, '#472d63', 58);
      ridge(492, 225, 4, 71, '#241f4b', 89);
      paint([-5, 540, 424, 540, 458, 568, 487, 652, 570, 728, -5, 728], '#151432');
      paint([701, 728, 747, 642, 769, 557, 816, 540, 1290, 540, 1290, 730], '#151432');
      for (let j = 0; j < 2; j++) {
        save(j ? 814 : -34, 540);
        rect(0, 0, 461, 15, '#d37552');
        each(90, (i) => {
          let x = hash(i + 61) * 444;
          paint([x, 0, x - 8, -16 * hash(i + 7), x + 5, 0], '#ffae69');
          ellipse(x, 21 + hash(i + 30) * 84, hash(33 - i) * 19, hash(i + 47) * 7, '#32254a');
        });
        end();
      }
      texture(0.43);
      vignette(0.35);
    }),
    0,
    0,
  );
  const f = floor(n / 2) * 2,
    p = clamp((f - 45) / 32),
    fly = sin(PI * p),
    pre = pulse(38, 6, f),
    land = pulse(78, 4, f),
    idle = sin(f * 0.184);
  const step = ramp(6, 29, f),
    small = sin(step * PI);
  let x = 225 + 108 * step + 602 * p + 13 * E(77, 82, f),
    y = 540 - 238 * 4 * p * (1 - p) - 54 * small;
  ground(x, 541, 174, 19, 0.82 * (1 - fly));
  if (n === 46 || n === 47) {
    for (let i = 0; i < 7; i++)
      seg(
        x - 236 + hash(i) * 110,
        y - 32 - 17 * i,
        x + 32,
        y - 51 - 17 * i,
        tint('#ffd590', 0.87 - i * 0.08),
        5,
      );
    hare(x + 26, y - 25, 1.68, 0.65, 1, 1.03);
  } else
    hare(
      x,
      y,
      1 + fly * 0.16 + 0.12 * pre + 0.11 * land,
      1 - 0.32 * pre - 0.26 * land - 0.16 * fly + 0.017 * idle,
      fly + 0.3 * small,
      0.24 + 0.2 * pre + 0.72 * fly + 0.29 * land + 0.032 * idle,
    );
  for (let j = 0; j < 57; j++) {
    let a = (n - 77 - hash(81 + j) * 3) / (16 + hash(7 * j) * 19);
    if (a > 0 && a < 1) {
      let x = 913 - a * range(j, -42, 134),
        y = 539 - 4 * a * (1 - a) * range(91 - j, 16, 126);
      ellipse(x, y, 4 * (1 - a) + 2, 3, tint(j % 3 ? '#ffbf6f' : '#cd6751', 1 - a), null, 1, j + a * 4);
    }
  }
  dust(t, 74, 0.51, '#ffd798');
}
Object.assign(module.exports, { 65: carving, 66: pixelTrail, 67: hop, mackerel, hare, pixelFox });
