'use strict';
const {
  sin,
  cos,
  abs,
  min,
  max,
  floor,
  hypot,
  atan2,
  round,
  T,
  H,
  clamp,
  L,
  ramp,
  S,
  E,
  rem,
  hash,
  range,
  fb,
  pt,
  trace,
  resample,
  tint,
  mix,
  ctx,
  layer,
  save,
  end,
  fade,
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
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { bird, reflection, pine, wood, ground } = require('./art');
const { compass } = require('./traces');
const { series } = require('./charts');
const navy = '#102e3b',
  pineInk = '#115349',
  sand = '#f6d693',
  salt = '#fff5dd',
  sun = '#fe5230';
function coast(x) {
  return 616 - 0.375 * x + 28 * sin(x / 90) + 21 * cos(x / 42) + 9 * sin(x / 21);
}
function beacon(x, y, s) {
  save(x, y, 0, s);
  paint([-32, 3, -19, -87, 19, -87, 32, 3], salt, navy, 3);
  paint([-24, -40, 21, -61, 24, -39, -28, -20], sun);
  rect(-29, -94, 58, 9, navy);
  rect(-16, -126, 32, 32, '#ffd85b', 0, navy, 3);
  paint([-29, -127, 0, -154, 29, -127], sun, navy, 3);
  rect(-8, -19, 16, 22, navy, 6);
  glow(0, -110, 36, 36, '#fff2a9', 0.85);
  end();
}
function contour(x, y, w, h, n, c, key = 3) {
  for (let j = 0; j < n; j++) {
    line(
      trace((u) => {
        let a = u * T,
          k =
            (0.16 + (0.84 * j) / (n - 1)) * (0.88 + 0.28 * fb(3 * cos(a) + 4 * sin(a) + 9, key, 3)) +
            0.036 * sin(5 * a + key);
        return [x + w * k * cos(a), y + h * k * sin(a)];
      }, 170),
      c,
      j % 4 ? 0.9 : 1.9,
    );
  }
}
function coastMap() {
  fill(grad(0, 0, 940, H, '#064b46', '#127b60', '#b4c881'));
  const edge = trace((u) => [u * 1290 - 5, coast(u * 1290 - 5)], 309);
  paint(
    [...edge, [1298, 730], [-8, 730]],
    grad(763, 319, 882, 651, '#61ceba', '#078d9d', '#104960'),
    sand,
    14,
  );
  line(edge, salt, 3);
  for (let j of [21, 39, 68, 103])
    line(
      edge.map(([x, y]) => [x, y + j + 7 * sin(x / 158)]),
      '#aff3d873',
      1.77,
    );
  contour(246, 246, 162, 87, 13, '#c3edbd5c');
  contour(668, 73, 214, 105, 15, '#b0d4947a', 29);
  for (let j = 0; j < 83; j++) {
    let x = range(j + 317, 23, 1198),
      y = range(862 - j, 92, 420);
    if (y > coast(x) - 150 || (x < 407 && y < 130)) continue;
    pine(x, y, 23 + 12 * hash(j + 15), '#1b433c');
  }
  type('雾岬海岸步道', 60, 85, 46, salt, 'bold', 800);
  compass(1156, 561, 51, salt);
  texture(0.52);
}
const stops = [103, 422, 756, 1118];
const coastPath = resample(
  trace((v) => {
    let x = L(stops[0], stops[3], v);
    return [x, coast(x) - 55 - 11 * sin(x / 83)];
  }, 564),
  961,
);
const marks = stops.map((x) => coastPath.findIndex((v) => v[0] >= x));
function journey({ t, u }) {
  img(layer('coast', coastMap), 0, 0);
  reflection(t, 537, 1250, 724, '#91fff5', 0.47);
  for (let i = 0; i < 3; i++) bird(832 + i * 59 + 28 * t, 526 + cos(i) * 34, 1.02, t * 4 + i, salt);
  let n = round(
    series(
      [
        [0, 0],
        [0.048, 0],
        [0.294, marks[1]],
        [0.334, marks[1]],
        [0.588, marks[2]],
        [0.64, marks[2]],
        [0.918, 960],
      ],
      u,
    ),
  );
  save();
  ctx().setLineDash([10, 10]);
  line(coastPath, '#effcd796', 4);
  end();
  line(coastPath.slice(0, n + 1), navy, 13);
  line(coastPath.slice(0, n + 1), '#fff5dc', 7);
  marks.forEach((i, j) => {
    let [x, y] = coastPath[i],
      a = E(-0.005, 0.074, u - [0, 0.294, 0.588, 0.917][j]);
    dot(x, y, 9, navy, salt, 3);
    if (!a) return;
    save(x, y, 0, a);
    let Y = j === 3 ? 65 : -62;
    dot(0, 0, 15, sun, salt, 5);
    rect(-86, Y - 28, 172, 54, navy, 7, salt, 1.5);
    center(['旧渔港', '白石阶', '风杉坡', '雾岬灯塔'][j], 0, Y + 3, 31, salt, 'bold', 700);
    if (j === 3) beacon(-75, -14, 0.68);
    if (j === 2) {
      pine(-12, -86, 72, '#052e35');
      pine(22, -84, 94, '#123b2a');
    }
    if (j === 1) for (let m = 0; m < 5; m++) rect(-37 + 13 * m, -95 - m * 8, 38, 8, salt, 1, navy, 1);
    if (j === 0) {
      paint([-39, 70, 47, 70, 20, 92, -25, 92], sun, navy, 3);
      paint([-6, 58, -6, 9, 28, 58], salt);
    }
    end();
  });
  glow(...coastPath[n], 43, 43, '#ffca4c', 0.83);
  dot(...coastPath[n], 8, salt);
  vignette(0.27);
}
function hatch(x, y, w, h) {
  rect(x, y, w, h, '#dcdad3');
  for (let j = -h; j < w; j += 13) seg(x + j, y + h, x + j + h, y, '#6b7380', 3);
}
function yearKey(title, year, sub = '虚构区域   /   年累计') {
  type(title, 62, 107, 51, navy, 'bold', 800);
  type(sub, 63, 156, 24, '#4a665f');
  seg(61, 187, 397, 187, '#769886', 1.5);
  type(year, 57, 294, 102, pineInk, 'bold', 800);
}
function basin({ u }) {
  fill('#f5edd8');
  const y = S(0.236, 0.323, u) + S(0.574, 0.674, u),
    a = floor(y),
    b = min(2, a + 1),
    f = y - a;
  yearKey('流域年降雨', 2018 + 2 * round(y));
  type('降雨量   /   mm', 66, 357, 27, navy, 'bold', 600);
  const palette = ['#f7d96f', '#a5d578', '#4baf96', '#107b99', '#113f70'];
  for (let j = 0; j < 6; j++) {
    let z = 388 + 46 * j;
    if (j === 5) {
      save();
      clip([67, z, 145, z, 145, z + 30, 67, z + 30]);
      hatch(67, z, 78, 30);
      end();
    } else rect(67, z, 78, 30, palette[j]);
    type(
      ['< 400', '400 – 599', '600 – 799', '800 – 999', '≥ 1000', '缺测'][j],
      171,
      z + 25,
      25,
      navy,
      'mono',
      700,
    );
  }
  let points = [
    [
      [521, 157],
      [682, 86],
      [846, 123],
      [1001, 86],
      [1129, 128],
    ],
    [
      [463, 276],
      [642, 253],
      [776, 292],
      [902, 215],
      [1179, 257],
    ],
    [
      [429, 382],
      [585, 416],
      [779, 364],
      [959, 411],
      [1205, 342],
    ],
    [
      [480, 531],
      [615, 533],
      [768, 529],
      [924, 543],
      [1139, 460],
    ],
    [
      [564, 623],
      [661, 658],
      [831, 607],
      [992, 646],
      [1099, 580],
    ],
  ];
  let series = [
    [0, 0, 1, 2, 1, 2, 1, 2, 2, 2, 3, 2, -1, 3, 2, 2],
    [1, 1, 0, 1, 2, 2, 1, 3, 3, 3, 2, 3, -1, 4, 2, 3],
    [1, 2, 0, 1, 2, 2, 1, 2, 3, 3, 3, 2, -1, 3, 4, 3],
  ];
  for (let i = 0; i < 16; i++) {
    let j = i % 4,
      h = i >> 2,
      q = [points[h][j], points[h][j + 1], points[h + 1][j + 1], points[h + 1][j]];
    if (i === 12) {
      save();
      clip(q);
      hatch(458, 516, 225, 167);
      end();
    } else paint(q, mix(palette[series[a][i]], palette[series[b][i]], f));
    line([...q, q[0]], salt, 5);
  }
  compass(1204, 589, 35, navy);
  texture(0.34);
}
const stations = [
  [158, 281],
  [292, 221],
  [333, 459],
  [497, 336],
  [574, 161],
  [734, 121],
  [855, 193],
  [636, 322],
  [775, 346],
  [831, 539],
  [1028, 387],
  [1113, 566],
];
function marsh({ t, u }) {
  img(
    layer('marsh', () => {
      fill(grad(76, 0, 753, 686, '#ebe7b5', '#d7e29e', '#90bf86'));
      contour(210, 198, 226, 85, 10, '#42634853');
      contour(772, 190, 270, 118, 12, '#42634853');
      contour(1127, 588, 139, 110, 12, '#42634853');
      let bank = trace((v) => {
        let x = v * 1410 - 50;
        return [x, 333 + 0.149 * x + 47 * sin(x / 136) + 18 * cos(x / 65)];
      }, 257);
      line(bank, '#789244', 158);
      line(bank, sand, 142);
      line(bank, '#5ab3ad', 116);
      line(bank, '#389491', 92);
      for (let i = 0; i < 194; i++) {
        let x = 1280 * hash(i + 1334),
          y = 716 * hash(i - 884);
        if (y < 120 || abs(y - 333 - 0.149 * x - 47 * sin(x / 136) - 18 * cos(x / 65)) < 91) continue;
        line([x - 7, y - 9, x, y, x + 8, y - 7], '#486d36ad', 2.5);
        seg(x, y, x + 0.5, y - 14, '#548137ad', 2);
      }
      rect(39, 27, 321, 87, '#083e3a', 9);
      type('湿地观鸟站', 72, 87, 47, salt, 'bold', 700);
      texture(0.4);
    }),
    0,
    0,
  );
  let from = [
    [291, 343],
    [727, 226],
    [992, 498],
  ];
  for (let j = 0; j < 3; j++) {
    let v = ramp(0.051 + 0.262 * j, 0.339 + 0.262 * j, u),
      p = S(0, 1, v),
      [x, y] = from[j],
      r = 51 * (1 - 0.57 * p),
      c = ['#006857', '#253f81', '#b43a18'][j];
    save();
    shadow('#08132969', 10, 1, 4);
    stations.forEach((q, i) => {
      if ((i < 4 ? 0 : i < 9 ? 1 : 2) !== j || p < 0.055) return;
      let [a, b] = pt(from[j], q, p);
      dot(a, b, 30, c, salt, 3);
      fade(S(0.59, 0.82, p), () =>
        center(String(i + 1).padStart(2, '0'), a, b + 1, 25, salt, 'mono', 700),
      );
    });
    end();
    fade(1 - S(0.053, 0.26, p), () => {
      dot(x, y, r, c, salt, 5);
      center([4, 5, 3][j], x, y + 2, 47, salt, 'bold', 700);
    });
  }
  for (let j = 0; j < 3; j++)
    bird(927 + j * 58 + 34 * t, 171 + 27 * sin(j * 3 + t * 0.6), 0.84, 4 * t + j);
  compass(1171, 209, 45, navy);
}
module.exports = { 56: journey, 57: basin, 58: marsh, beacon, contour, yearKey, coastMap, hatch };

const channel = (z) => 160 * sin(z / 255) + 64 * cos(z / 171);
function vessel(x, y, r, turn = 0) {
  save(x, y, turn, r);
  ellipse(7, 4, 59, 106, '#1033485f');
  paint('M0 -119 Q75 -44 43 88 Q24 118 -43 88 Q-74 -44 0 -119Z', salt, navy, 5);
  paint('M-7 -104 Q-47 -60 -42 77 M7 -104 Q47 -60 42 77', null, '#d77c35', 4);
  rect(-34, -35, 68, 111, '#dc4720', 9, navy, 3);
  rect(-30, -18, 60, 59, salt, 5);
  rect(-24, -24, 48, 16, navy, 5);
  rect(-18, 51, 36, 13, navy, 2);
  rect(-11, -75, 22, 28, '#ffb859', 3);
  line([-24, 5, 0, 21, 24, 5], navy, 3);
  rect(-24, 4, 48, 28, null, 2, navy, 2);
  end();
}
function crossing({ t, u }) {
  fill(grad(575, 0, 485, H, '#77c6bd', '#178c98', '#064869'));
  const start = 0.797,
    v = u < start ? u : start + 0.203 * (1 - (1 - (u - start) / 0.203) ** 2) * 0.5;
  let s = 3772 * v,
    x0 = channel(s),
    a = atan2(channel(s + 92) - channel(s - 92), 184),
    ca = cos(a),
    sa = sin(a);
  function proj(x, z) {
    const dx = x - x0,
      dz = z - s,
      dy = ca * dz + sa * dx,
      m = 740 / max(111, 740 + dy);
    return [640 + (dx * ca - dz * sa) * m, -75 + 525 * m, m];
  }
  for (let j = 0; j < 280; j++) {
    let z = rem(hash(j + 445) * 3060 - s, 3060) - 360 + s,
      x = range(-j - 21, -821, 838);
    let [a, b, k] = proj(x, z);
    if (b < -4 || b > H + 10) continue;
    seg(
      a,
      b,
      a + (12 + hash(j) * 29) * k,
      b - 4 * sa * k,
      tint('#cbffe6', 0.25 + 0.22 * sin(t * 3 + j)),
      1.7 * k,
    );
  }
  const edge = (z, h) => channel(z) + h * (435 + 75 * sin(z / 120 + h * 42) + 60 * (fb(z / 76, h) - 0.5));
  for (let h of [-1, 1]) {
    let bank = trace((v) => {
      let z = s + L(-572, 5250, v * v);
      return proj(edge(z, h), z).slice(0, 2);
    }, 309);
    let x = h < 0 ? -2700 : 4280;
    line(bank, '#51c7af', 69);
    line(bank, '#ffe7a2', 33);
    paint([...bank, [x, -200], [x, 1800]], grad(0, 0, 113, 720, '#a6bd79', '#246c58'));
    line(bank, '#d1dd89', 5);
    for (let j = 0; j < 152; j++) {
      let z = j * 47.12 - 359;
      if (z < s - 417 || z > s + 2019) continue;
      let [x, y, k] = proj(edge(z, h) + h * range(j + 831, 53, 214), z);
      pine(x, y, range(j + 101, 60, 114) * k, '#134c45', -0.18 * sa);
    }
  }
  for (let z = 4400; z > s - 300; z -= 510) {
    let h = z % 4 === 0 ? 1 : -1;
    let p = proj(channel(z) + h * (277 + 17 * sin(z)), z);
    save(p[0], p[1], -0.45 * sa, p[2]);
    ellipse(0, 0, 95, 39, '#49ada1');
    paint(
      trace(
        (v) => [69 * cos(T * v) * (1 + 0.15 * sin(12 * v)), 27 * sin(T * v) * (1 + 0.22 * sin(21 * v))],
        100,
      ),
      sand,
      '#ffedc5',
      4,
    );
    end();
  }
  let [px, py, m] = proj(channel(3574) + 126, 3574);
  if (py > -30) {
    save(px, py, 0, m);
    rect(-188, -70, 571, 82, '#63361e');
    for (let j = 0; j < 27; j++) rect(-183 + j * 21, -68, 19, 73, wood(0, -65, 0, 41));
    for (let j = 0; j < 6; j++) ellipse(j * 106 - 171, -2, 11, 7, '#211b29', sand, 1.6);
    beacon(160, -53, 0.86);
    end();
  }
  for (let z = 3811; z > s - 496; z -= 258) {
    for (let zt of [-1, 1]) {
      let [x, y, k] = proj(channel(z) + zt * 119, z);
      if (y < -8 || y > 850) continue;
      save(x, y, 0, k);
      ellipse(0, 3, 28, 11, null, '#c6e9d7bc', 2.4);
      ellipse(0, 0, 15, 8, navy);
      let c = zt > 0 ? '#fc4b2b' : '#a7f133';
      paint([-12, 0, -5, -34, 5, -34, 12, 0], c, salt, 2.1);
      rect(-9, -14, 18, 7, salt);
      dot(0, -38, 6, c);
      end();
    }
  }
  const slow = S(0.795, 1, u);
  fade(1 - 0.76 * slow, () => {
    for (let h of [-1, 1])
      for (let j = 0; j < 96; j++) {
        let d = rem(0.89 * t + hash(j * 7)),
          x = 640 + h * (46 + 163 * d + hash(14 - j) * 37 * d) + 18 * sa * d;
        ellipse(
          x,
          472 + 269 * d,
          8 + 19 * hash(7 * j),
          3 + hash(77 - j) * 3,
          tint(salt, 0.63 * (1 - d)),
          null,
          1,
          0.63 * h,
        );
      }
  });
  vessel(640, 449, 1 + 0.022 * sin(4 * t));
  save(112, 123, -a);
  dot(0, 0, 66, '#063549b8');
  compass(0, 0, 42, salt);
  end();
  fade(S(0.855, 0.987, u), () => {
    rect(475, 597, 330, 66, navy, 9);
    center('抵达  ·  北湾码头', 640, 633, 30, salt, 'bold', 700);
  });
  vignette(0.35);
}
function saltpan({ u, t }) {
  fill('#f5ebd3');
  const a = u < 0.31 ? 0 : u < 0.625 ? 1 : 2,
    selected = [1994, 2008, 2022][a],
    q = E([0, 0.31, 0.625][a], [0.15, 0.46, 0.775][a], u);
  let shore = trace(
    (v) => [1182 + 64 * sin(5 * v + 1) + 50 * cos(16 * v) + 33 * (fb(v * 9) - 0.5), v * 740],
    195,
  );
  paint([...shore, [1290, 731], [1290, 0]], '#31859a', sand, 17);
  line(shore, salt, 3);
  line(
    shore.map(([x, y]) => [x + 17, y]),
    '#b8efd4',
    3,
  );
  yearKey('盐田保护档案', selected, '雾岬海岸保护区   /   模拟档案');
  const added = '#005947',
    prev = '#68b993';
  for (let i = 0; i < 2; i++) {
    rect(65, 357 + 69 * i, 67, 44, i ? prev : added);
    type(i ? '已有保护地' : '本期新增', 157, 392 + 69 * i, 32, navy, 'bold', 700);
  }
  const grid = [
    [-1, 2, 2, 2, -1, -1],
    [-1, 1, 0, 0, 1, 2],
    [-1, 1, 0, 0, 1, 2],
    [-1, 2, 1, 1, 2, -1],
  ];
  let count = 0;
  save(423, 178, -0.058);
  ctx().transform(1, 0, 0.124, 1, 0, 0);
  grid.forEach((row, j) =>
    row.forEach((k, i) => {
      let c =
        k >= 0 && k <= a
          ? k === a
            ? mix('#e9bc8f', added, q)
            : prev
          : ['#f1bb9a', '#e7b478', '#e4c4a9', '#d8b995'][(i + 2 * j) % 4];
      let x = i * 106,
        y = j * 103;
      rect(x, y, 99, 96, '#4c564e', 6);
      rect(x + 1, y + 1, 97, 92, c, 5, salt, 2);
      for (let h = 0; h < 6; h++)
        seg(
          x + 17 + 19 * hash(h),
          y + 16 + 12 * h,
          x + 66 + 19 * hash(7 - h),
          y + 16 + 12 * h,
          '#ffffe737',
          1.5,
        );
      if (k >= 0 && k <= a) count++;
      if (k === a) fade(q, () => line([x + 36, y + 47, x + 47, y + 57, x + 67, y + 37], salt, 4));
    }),
  );
  end();
  type('已纳入  ' + count + '  块盐田', 63, 601, 29, navy);
  texture(0.47);
  vignette(0.15);
}
function volcano({ t, u }) {
  fill(radial(612, 349, 877, '#119499', '#06455a', '#081932'));
  let a = -0.52 + 0.97 * u,
    s = sin(a),
    c = cos(a);
  for (let i = -24; i < 25; i++) {
    seg(0, 362 + i * 33 - 290 * s, 1280, 362 + i * 33 + 290 * s, '#b5f2ff21', 1);
    seg(640 + i * 68 + 769 * s, 0, 640 + i * 68 - 769 * s, 720, '#b5f2ff21', 1);
  }
  reflection(t, 53, 1590, 629, '#96ffdf', 0.24);
  const cols = ['#166453', '#2e9769', '#9cbd5a', '#f5cb77', '#e59051', '#c94f30'];
  const q = trace((v) => {
    let b = v * T,
      r =
        1 +
        0.03 * sin(11 * b) +
        0.093 * sin(3 * b) +
        0.05 * cos(7 * b + 3) +
        0.098 * (fb(4 * cos(b) + 5 * sin(b) + 8) - 0.5);
    let x = 449 * r * cos(b),
      y = 383 * r * sin(b);
    return [x * c - y * s, 0.434 * (x * s + y * c)];
  }, 194);
  const heights = cols.map((_, i) => S(0.05 + 0.122 * i, 0.204 + 0.122 * i, u));
  const y0 = 413 + 0.22 * heights.reduce((p, h) => p + 35 * h, 0);
  save(69, 0);
  ground(656, y0 + 62, 618, 235, 0.89);
  let elev = 0;
  for (let j = 0; j < 6; j++) {
    let h = heights[j] * 45 + 2,
      scale = 1 - 0.119 * j;
    let top = q.map(([x, y]) => [640 + x * scale + 3 * j, y0 + y * scale - elev - h]);
    let bot = top.map(([x, y]) => [x, y + h]);
    paint(bot, mix(cols[j], navy, 0.49));
    for (let k = 0; k < top.length - 1; k++) {
      let [x, y] = top[k],
        dx = top[k + 1][0] - x,
        dy = top[k + 1][1] - y;
      if (dx < 0) {
        let m = clamp(0.42 - (0.37 * dy) / (hypot(dx, dy) || 1), 0.22, 0.82);
        let col = mix(cols[j], navy, m);
        paint([top[k], top[k + 1], bot[k + 1], bot[k]], col, col, 1);
      }
    }
    paint(
      top,
      grad(269, 121, 1032, 515, mix(cols[j], salt, 0.28), cols[j], mix(cols[j], navy, 0.24)),
      mix(cols[j], salt, 0.43),
      2.5,
    );
    let small = top.map(([x, y]) => [640 + (x - 640) * 0.96, y0 - elev - h + (y - y0 + elev + h) * 0.95]);
    line(small, tint('#422d24', 0.31), 1.3);
    elev += h;
  }
  const x = 657,
    y = y0 - elev;
  ellipse(x, y, 89, 39, grad(0, y - 42, 0, y + 46, '#250e1e', '#622222', '#ec5d2c'), '#ffb077', 4);
  ellipse(x, y + 15, 59, 21, '#fb5f26');
  glow(x + 2, y + 8, 93, 28, '#ffae23', 0.63 + 0.23 * sin(t * 3));
  for (let j = 0; j < 12; j++) {
    let k = rem(t * 0.175 + hash(j));
    glow(x + 67 * k * sin(k + t + j), y - 134 * k, 27 + 64 * k, 21 + 15 * k, '#ffddb5', 0.24 * (1 - k));
  }
  end();
  for (let j = 0; j < 6; j++) {
    let v = 5 - j;
    rect(63, 226 + j * 49, 36, 43, cols[v]);
    fade(0.34 + 0.66 * heights[v], () =>
      type((v + 1) * 100 + ' m', 116, 257 + j * 49, 22, salt, 'mono', 600),
    );
  }
  type('火山岛', 61, 97, 47, salt, 'bold', 800);
  texture(0.33);
  vignette(0.31);
}
Object.assign(module.exports, { 59: crossing, 60: saltpan, 61: volcano, vessel });
