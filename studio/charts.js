'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  min,
  max,
  floor,
  exp,
  round,
  T,
  W,
  H,
  clamp,
  L,
  ramp,
  S,
  rem,
  hash,
  trace,
  bez,
  resample,
  mix,
  save,
  end,
  fade,
  mode,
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
  arc,
  glow,
  type,
  center,
  texture,
} = require('./ink');
const { steel } = require('./art');
const { right } = require('./interfaces');
const ink = '#132332',
  milk = '#fff5dd',
  melon = '#ff522b',
  mint = '#48efcc',
  gold = '#ffcb53',
  sea = '#005b61';
function series(data, v) {
  let a = data[0];
  for (let i = 1; i < data.length; i++) {
    let b = data[i];
    if (b[0] >= v) return L(a[1], b[1], S(a[0], b[0], v));
    a = b;
  }
  return a[1];
}
function shelves({ u }) {
  fill('#f5ecd8');
  type('书架借阅榜', 71, 100, 59, ink, 'bold', 800);
  type('雾岬图书馆    /    模拟借阅记录', 427, 97, 27, '#505443');
  let s = S(0.064, 0.895, u);
  const values = [61 + 49 * s, 44 + 101 * s, 31 + 101 * s];
  const cols = ['#e74925', '#016b63', '#dc8b10'];
  let a = 246,
    w = 5.51;
  for (let j = 0; j <= 160; j += 20) {
    let x = a + j * w;
    seg(x, 157, x, 586, j ? '#c7c6ac' : ink, j ? 1 : 3);
    if (j % 40 === 0) center(j, x, 630, 28, ink, 'mono', 700);
  }
  type('册', 1185, 640, 26, ink);
  let ranks = values.map((n, i) => values.reduce((r, v, j) => r + (i === j ? 0 : S(-8, 8, v - n)), 0));
  for (let i of [0, 2, 1]) {
    let n = values[i],
      y = 174 + ranks[i] * 144,
      c = cols[i],
      len = n * w;
    save(0, y);
    save();
    if (i !== 0) shadow('#21232245', 9, 2, 7);
    rect(a, 10, len, 90, c, 2);
    end();
    save();
    clip([a, 10, a + len, 10, a + len, 101, a, 101]);
    let x = a;
    for (let j = 0; j < 50; j++) {
      let bw = 15 + 19 * hash(i * 421 + j);
      rect(x, 10, bw - 1, 90, mix(c, ink, (j % 3) * 0.097));
      seg(x, 12, x, 100, '#130f183e', 1.8);
      if (j % 4 !== 2) {
        rect(x + 4, 20, bw - 8, 4, '#fff1af9e', 1);
        rect(x + 4, 83, bw - 8, j % 3 ? 1.8 : 5, '#fff1afc7', 1);
      } else dot(x + bw * 0.5, 59, 3.7, '#ffffdba4');
      x += bw;
    }
    end();
    rect(a, 99, len, 8, '#322929');
    rect(65, 11, 158, 88, '#f5ecd8', 4);
    type(['文学', '科普', '旅行'][i], 94, 75, 46, ink, 'bold', 700);
    type(round(n), a + len + 21, 77, 54, ink, 'bold', 800);
    end();
  }
  texture(0.23);
}
function tide({ u }) {
  fill(grad(0, 0, 1161, 669, '#061833', '#0a3550', '#11182c'));
  type('潮位观测', 72, 95, 56, milk, 'bold', 800);
  type('雾岬沿岸测站    /    模拟数据', 370, 91, 25, '#a8d5e5');
  let X = (a) => 137 + 43.8 * a,
    Y = (d) => 574 - d * 131;
  const index = clamp((u - 0.04) / 0.89) * 24,
    x = X(index);
  let sets = [
    [
      [0, 1.1],
      [1.5, 1.4],
      [3, 2.12],
      [4, 2.36],
      [6.75, 1.83],
      [8.5, 1.39],
      [10.5, 1.57],
    ],
    [
      [14, 1.82],
      [15, 2.22],
      [17.5, 2.54],
      [19.25, 2.15],
      [21.25, 1.4],
      [24, 1.15],
    ],
  ];
  for (let j = 0; j <= 3; j++) {
    seg(X(0), Y(j), X(24), Y(j), '#ccecf43b', 1.7);
    right(j + ' m', 109, Y(j) + 8, 24, '#b9e1ef', 'mono');
  }
  for (let j = 0; j < 7; j++) {
    let x = X(4 * j);
    seg(x, 181, x, 584, '#ccecf438', 1);
    center(String(j * 4).padStart(2, '0') + ':00', x, 626, 24, milk, 'mono');
  }
  const l = X(10.5),
    r = X(14);
  save();
  rect(l, 181, r - l, 393, '#7295ab30');
  clip([l, 181, r, 181, r, 574, l, 574]);
  for (let j = -24; j < 11; j++) seg(l + j * 17, 574, l + 393 + j * 17, 181, '#96abc154', 1.6);
  rect(l, 213, r - l, 107, '#14374b');
  center('缺测', (l + r) / 2, 241, 26, gold, 'bold', 700);
  center('10:30', (l + r) / 2, 274, 19, milk, 'mono');
  center('– 14:00', (l + r) / 2, 298, 19, milk, 'mono');
  end();
  for (let set of sets) {
    let pts = [];
    for (let j = 0; j < set.length; j++) {
      let [hr, z] = set[j];
      if (hr <= index) pts.push([X(hr), Y(z)]);
      else {
        if (j > 0) {
          let a = set[j - 1];
          pts.push([x, Y(L(a[1], z, ramp(a[0], hr, index)))]);
        }
        break;
      }
    }
    if (pts.length) {
      paint(
        [...pts, [pts.at(-1)[0], 574], [pts[0][0], 574]],
        grad(0, 232, 0, 578, '#21ecc183', '#00b4f105'),
      );
      line(pts, mint, 6);
      for (let p of pts) dot(...p, 6.9, milk, ink, 2);
      const [l, y] = pts.at(-1);
      if (abs(x - l) < 0.01) {
        glow(l, y, 48, 48, mint, 0.75);
        dot(l, y, 9, '#fff');
      }
    }
  }
  seg(x, 160, x, 576, '#ffcb539e', 2);
  paint([x, 176, x - 9, 158, x + 9, 158], gold);
}
function power(u) {
  return series(
    [
      [0, 72],
      [0.162, 106],
      [0.361, 267],
      [0.491, 330],
      [0.611, 295],
      [0.839, 192],
      [0.937, 184],
    ],
    u,
  );
}
function gauge({ u }) {
  fill(radial(469, 320, 838, '#293347', '#070f1b', '#030812'));
  let p = power(u),
    a = (v) => PI * (0.765 + (v / 400) * 1.47),
    peak = power(min(0.491, u));
  save(398, 361);
  dot(0, 0, 318, steel(-300, -243, 270, 221), '#0d1829', 6);
  dot(0, 0, 306, radial(9, 6, 310, '#182337', '#080d1b', '#151e2c'), '#020e1c', 4);
  arc(0, 0, 273, a(0), a(400), '#415064', 16);
  arc(0, 0, 273, a(300), a(400), '#a03e35', 17);
  mode('screen', () => {
    glow(243 * cos(a(p)), 243 * sin(a(p)), 105, 111, p > 299 ? melon : mint, 0.44);
  });
  arc(0, 0, 273, a(0), a(p), grad(-211, 0, 252, 12, '#2e91ff', '#57f9c3', gold, '#ff5819'), 17);
  for (let j = 0; j <= 80; j++) {
    const t = a(j * 5),
      r = j % 10 ? (j % 2 ? 245 : 235) : 222;
    seg(r * cos(t), r * sin(t), 258 * cos(t), 258 * sin(t), j >= 60 ? '#ff7950' : milk, j % 10 ? 2 : 5);
    if (j % 10 === 0) center(5 * j, 195 * cos(t), 195 * sin(t), 27, milk, 'bold', 700);
  }
  save(0, 0, a(peak));
  rect(262, -4, 34, 8, '#fff', 2);
  end();
  save(0, 0, a(p));
  paint([-52, -12, 234, -2, 253, 0, 234, 3, -52, 13], '#f84b25', '#ffae66', 2);
  end();
  dot(0, 0, 35, steel(-32, -27, 25, 22));
  dot(0, 0, 22, '#1c2027');
  center(round(p) + ' W', 0, 132, 64, '#fff', 'bold', 800);
  end();
  type('骑行功率', 800, 184, 52, milk, 'bold', 800);
  type('峰值', 803, 269, 29, '#aac2d2');
  right(round(peak) + ' W', 1178, 274, 43, gold, 'mono', 700);
  const q = trace((x) => [805 + 367 * x, 524 - 0.55 * power(x)], 126, 0, u);
  for (let i = 0; i < 4; i++) seg(805, 344 + i * 61, 1172, 344 + i * 61, '#566575', 1);
  paint([...q, [q.at(-1)[0], 533], [805, 533]], grad(0, 336, 0, 543, '#00dbbd80', '#00cdd700'));
  line(q, mint, 4);
  dot(...q.at(-1), 7, mint);
  type('0 s', 804, 587, 24, milk, 'mono');
  right('5.3 s', 1171, 587, 24, milk, 'mono');
}
function egret(x, y, r) {
  save(x, y, 0, r);
  line([-24, 41, -21, 131, -37, 202, -8, 202], ink, 5.2);
  line([8, 32, 28, 124, 19, 192, 49, 193], ink, 5.2);
  paint(
    'M-120 94 Q-79 -24 -3 -24 C50 -16 41 -33 30 -70 C-21 -199 95 -192 104 -146 Q101 -129 78 -130 C28 -137 114 -52 68 15 Q39 65 -62 70Z',
    grad(0, -153, 46, 75, '#fffef2', '#f7f6e4', '#a0c3c2'),
    ink,
    3.6,
  );
  paint('M-107 77 Q-73 -19 40 -6 Q23 55 -107 77Z', '#fcfdef', '#799fa0', 3);
  for (let j = 0; j < 6; j++) line([-83 + 8 * j, 56 - 8 * j, 14 - j * 12, 11 - 3 * j], '#8db1ae', 1.75);
  paint([100, -159, 202, -143, 99, -138], gold, ink, 3);
  dot(83, -153, 7, gold, ink, 3);
  dot(84, -154, 3, ink);
  end();
}
function wings({ t, u }) {
  fill('#f4eed8');
  rect(0, 0, 354, H, grad(27, 0, 132, H, '#123d44', '#399595', '#053845'));
  dot(169, 221, 140, '#ffe2a2');
  egret(144, 244, 0.89);
  type('白鹭', 49, 521, 50, milk, 'bold', 800);
  type('B08', 187, 521, 42, gold, 'mono', 800);
  type('302 mm', 48, 606, 53, milk, 'mono', 700);
  type('翼长记录', 407, 106, 52, ink, 'bold', 800);
  type('湿地调查    /    12 份样本', 708, 104, 25, '#3c554b');
  let k = S(0.134, 0.699, u),
    xs = [167, 182, 198, 215, 232, 242, 263, 302, 280, 289, 326, 352];
  const X = (v) => 456 + (v - 150) * 3.49;
  fade(1 - k, () => {
    for (let j = 0; j < 9; j++)
      line(
        trace((v) => {
          let r = (127 + 20 * j) * (1 + 0.086 * sin(16 * v + 3) + 0.093 * cos(v * 31));
          return [823 + cos(v * T) * r * 1.35, 373 + sin(v * T) * r * 0.71];
        }, 119),
        '#62867277',
        2,
      );
  });
  fade(k, () => {
    seg(431, 493, 1210, 493, ink, 3);
    for (let j = 150; j <= 350; j += 10) {
      let x = X(j);
      seg(x, 490, x, 490 + (j % 50 ? 11 : 22), ink, 2);
      if (j % 50 === 0) center(j, x, 546, 25, ink, 'mono', 700);
    }
    type('翼长  /  mm', 427, 625, 26, ink);
  });
  for (let j of [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 7]) {
    let v = S(0.153 + 0.042 * (j % 3), 0.628 + 0.048 * (j % 3), u);
    let a = j * 2.4,
      b = 117 + j * 14,
      x = L(818 + b * cos(a), X(xs[j]), v);
    let y = L(352 + sin(a) * b * 0.64, 450 - (j % 3) * 82, v) - 66 * sin(PI * v);
    fade(v * 0.73, () => seg(x, y, x, 491, j === 7 ? melon : '#57726d', 2));
    if (j === 7) {
      dot(x, y, 37 + 5 * sin(5 * t), '#ff5e2613', melon, 4);
      dot(x, y, 26, melon);
      rect(x - 41, y - 105, 82, 50, ink, 8);
      center('B08', x, y - 79, 27, milk, 'mono', 800);
      line([x, y - 55, x, y - 45], ink, 3);
    } else {
      dot(x, y, 26, sea, milk, 2);
      center(String(j + 1).padStart(2, '0'), x, y + 1, 21, milk, 'mono', 700);
    }
  }
  texture(0.195);
}
module.exports = { 48: shelves, 49: tide, 50: gauge, 51: wings, egret, series, power };

function library(x, y, r, on, label, t) {
  let c = mix('#497490', '#2cecc7', on);
  save(x, y, 0, r / 60);
  glow(0, 0, 99, 102, c, on * 0.38);
  dot(0, 0, 56, mix('#0d223e', '#116567', on), c, 3);
  let white = mix('#9fb6d2', '#fff8ce', on);
  paint([-36, -12, 0, -36, 36, -12], white);
  rect(-33, -9, 66, 4, white);
  for (let j = 0; j < 4; j++) rect(-28 + j * 16, -4, 7, 24, white);
  rect(-35, 21, 68, 6, white);
  dot(0, -21, 4, ink);
  end();
  center(label, x, y + r + 23, 28, on > 0.5 ? milk : '#b8c8d1', 'bold', 700);
}
function network({ t, u }) {
  fill(grad(0, 0, 520, 720, '#0b172f', '#052039', '#0f3649'));
  for (let j = 0; j < 29; j++) for (let k = 0; k < 16; k++) dot(j * 46 + 7, k * 46 + 1, 1.4, '#bbe7fc40');
  type('馆际调拨通知', 67, 95, 51, milk, 'bold', 800);
  let c = [166, 381],
    s = [
      [557, 211],
      [557, 514],
    ],
    e = [
      [1020, 133],
      [1020, 294],
      [1020, 453],
      [1020, 607],
    ];
  function pathflow(a, b, start, stop) {
    let r = (b[0] - a[0]) * 0.6;
    let q = resample(
      trace((f) => bez([a, [a[0] + r, a[1]], [b[0] - r, b[1]], b], f), 126),
      101,
    );
    line(q, '#385371', 5);
    const k = S(start, stop, u),
      i = round(100 * k);
    if (i > 0) line(q.slice(0, i + 1), mix('#58fce7', '#0b887e', S(stop, stop + 0.12, u)), 5);
    if (k > 0.04 && k < 0.97) {
      let [x, y] = q[i],
        a = S(0.04, 0.22, k) * S(0.975, 0.78, k);
      glow(x, y, 79, 75, mint, 0.53);
      save(x, y, 0, a);
      rect(-25, -15, 50, 32, gold, 3, ink, 2);
      line([-23, -13, 0, 3, 23, -13], ink, 3);
      end();
    }
  }
  for (let i = 0; i < 2; i++) pathflow(c, s[i], 0.057 + i * 0.067, 0.348 + i * 0.069);
  for (let i = 0; i < 4; i++) pathflow(s[i >> 1], e[i], 0.424 + i * 0.054, 0.723 + i * 0.061);
  library(...c, 78, 1, '总馆', t);
  s.forEach((p, i) => library(...p, 63, S(0.322, 0.362, u - i * 0.069), ['北区分馆', '南区分馆'][i], t));
  e.forEach((p, i) =>
    library(...p, 49, S(0.714, 0.742, u - i * 0.061), ['山麓馆', '松林馆', '溪口馆', '海岬馆'][i], t),
  );
}
function rainstore({ u, t }) {
  const h2o = '#038cf8';
  fill(grad(0, 0, 0, H, '#86bdcc', '#e2f3ef', '#f5edd4'));
  for (let j = 0; j < 4; j++) ellipse(150 + j * 52, 87 - sin(j) * 13, 68, 44, '#c5dceb');
  for (let i = 0; i < 60; i++) {
    let x = 68 + 274 * hash(i + 52),
      y = 118 + rem(t * 237 + hash(i - 8) * 215, 169);
    if (y < 191 + abs(x - 190) * 0.55) seg(x, y, x - 3, y + 13, '#368fcc', 2.8);
  }
  rect(0, 554, W, 173, '#e8d1a8');
  seg(0, 555, 1280, 555, ink, 6);
  paint([85, 550, 85, 271, 191, 203, 347, 279, 347, 550], '#fef4d7', ink, 4);
  line([43, 297, 190, 183, 392, 287], '#71301e', 24);
  line([44, 287, 190, 175, 395, 279], '#ef7745', 13);
  rect(121, 348, 98, 115, '#67ccce', 3, ink, 5);
  seg(170, 350, 170, 461, ink, 4);
  seg(122, 404, 216, 404, ink, 4);
  rect(252, 394, 73, 158, '#a46335', 1, ink, 4);
  dot(306, 479, 6, gold);
  const q1 = [
    [190, 165],
    [395, 271],
    [431, 277],
    [442, 277],
    [453, 278],
    [480, 278],
    [524, 278],
  ];
  const q2 = [
    [612, 395],
    [612, 421],
    [719, 421],
    [803, 421],
    [820, 432],
    [1010, 432],
    [1010, 527],
  ];
  function pipe(q, k) {
    let p = resample(q, 154);
    line(q, '#183444', 27);
    line(q, '#eff9e7', 17);
    line(p.slice(0, 1 + floor(153 * k)), h2o, 15);
    for (let j = 0; j < 8; j++) {
      let i = floor(153 * rem(t * 0.54 + j / 8));
      if (i / 153 < k) dot(...p[i], 4, '#c8faff');
    }
  }
  let a = S(0.019, 0.288, u),
    b = ramp(0.265, 0.549, u),
    c = S(0.505, 0.769, u);
  rect(503, 242, 218, 160, '#f3ecdc', 12, ink, 7);
  for (let i = 0; i < 4; i++) {
    rect(510, 273 + 30 * i, 205, 29, ['#dfc691', '#b48d58', '#796e63', '#58615c'][i]);
    for (let j = 0; j < 24; j++)
      ellipse(
        516 + rem(j * 37, 194),
        280 + 30 * i + hash(833 - i * j) * 15,
        4 + i * 2,
        3 + i,
        mix('#7a5545', '#f1d18c', hash(j * 172 + i)),
        ink,
        0.9,
        j * 2,
      );
  }
  pipe(q1, a);
  rect(511, 253, 202, 140 * b, '#007ada70');
  for (let j = 0; j < 9; j++) {
    let z = rem(t * 0.747 + 0.17 * j);
    if (z < b) dot(523 + 22 * j, 268 + 122 * z, 5.3, '#a2f9ff', h2o, 1.6);
  }
  pipe(q2, c);
  let k = S(0.765, 0.979, u);
  rect(935, 350, 254, 197, '#bde5df5b', 31, ink, 7);
  if (k > 0) {
    let y = 535 - 93 * k;
    paint(
      [[945, 535], ...trace((v) => [945 + 234 * v, y + 5 * sin(12 * v + t * 6)], 70), [1179, 535]],
      grad(0, 446, 0, 533, '#29e0e3', '#0280e1'),
    );
  }
  for (let j = 0; j < 5; j++) seg(1137 + (j % 2) * 19, 385 + 31 * j, 1185, 385 + 31 * j, ink, 3);
  for (let [x, n] of [
    [222, '屋面集水'],
    [610, '砂石过滤'],
    [1060, '蓄水罐'],
  ])
    center(n, x, 625, 37, ink, 'bold', 700);
  texture(0.22);
}
function geometry({ u }) {
  fill('#102c35');
  for (let i = 0; i < 42; i++) {
    seg(i * 32, 0, i * 32, 720, '#a6efe718');
    seg(0, i * 32, 1280, i * 32, '#a6efe718');
  }
  let k = S(0.183, 0.606, u),
    a = S(0.136, 0.252, u),
    f = S(0.567, 0.71, u),
    v = S(0.698, 0.794, u),
    m = S(0.789, 0.883, u);
  type('直角三角形的面积', 64, 88, 46, milk, 'bold', 700);
  const x = 396,
    y = 373,
    w = 239,
    h = 145;
  save(x, y);
  const q = [-w, -h, -w, h, w, h];
  paint(q, '#ed482b', milk, 4);
  save(0, 0, k * PI, 1, 1, a * (0.93 + 0.07 * k));
  paint(q, '#008e76', milk, 4);
  line([-w + 28, h, -w + 28, h - 28, -w, h - 28], milk, 2.7);
  end();
  line([-w + 28, h, -w + 28, h - 28, -w, h - 28], milk, 2.7);
  if (k > 0 && k < 1) arc(0, 0, 81, PI * 0.76, PI * 0.76 + PI * k, gold, 4);
  dot(0, 0, 9, gold, ink, 2);
  fade(f, () => rect(-w, -h, w * 2, h * 2, null, 0, gold, 5));
  fade(1 - 0.83 * sin(k * PI), () => {
    for (let i of [-1, 1]) {
      seg(i * w, h + 33, i * w, h + 55, milk, 2);
      seg(-w - 58, i * h, -w - 35, i * h, milk, 2);
    }
    seg(-w - 46, -h, -w - 46, h, milk, 2);
    seg(-w, h + 44, w, h + 44, milk, 2);
    center('h', -w - 81, 0, 49, milk, 'serif', 700);
    center('b', 0, h + 88, 49, milk, 'serif', 700);
  });
  end();
  fade(v, () => {
    type('长方形面积', 777, 251, 31, '#8be6c8', 'bold', 700);
    type('b × h', 774, 336, 75, milk, 'serif', 600);
    seg(775, 376, 1185, 376, '#bbd6c1a1', 2);
  });
  fade(m, () => {
    type('三角形面积', 777, 446, 31, '#ff906d', 'bold', 700);
    type('½ × b × h', 777, 537, 75, gold, 'serif', 600);
  });
  texture(0.31);
}
const heatPalette = ['#1c3155', '#176594', '#10a1a4', '#ffbc43', '#fe523b'];
function density(x, y, i) {
  const [a, b, amp] = [
    [0.84, 3, 1],
    [4.37, 3.31, 0.8],
    [7.6, 2.55, 1],
    [11.5, 1.21, 0.85],
    [13.2, 1.69, 0.95],
  ][i];
  return min(
    24,
    floor(2 + hash(i + x * 17 - y * 82) * 3 + amp * 22 * exp(-((x - a) ** 2 / 11 + (y - b) ** 2 / 2.69))),
  );
}
function thermal({ u }) {
  fill('#091727');
  type('广场人流', 70, 91, 52, milk, 'bold', 800);
  type('每格  5 × 5 m    /    模拟采样', 381, 87, 25, '#adc6d9');
  let f = 4 * clamp((u - 0.066) / 0.868),
    i = floor(f),
    k = S(0.65, 0.96, f - i);
  type(
    '16:' + String(5 * (i + (k > 0.48 ? 1 : 0))).padStart(2, '0'),
    879,
    96,
    58,
    '#ffe389',
    'mono',
    800,
  );
  for (let x = 0; x < 15; x++)
    for (let y = 0; y < 7; y++) {
      const a = density(x, y, i),
        b = density(x, y, min(4, i + 1)),
        col = mix(heatPalette[floor(a / 5)], heatPalette[floor(b / 5)], k);
      rect(157 + x * 63, 141 + y * 60, 59, 56, col, 5);
      if (max(a, b) >= 12)
        fade(S(11, 14, L(a, b, k)), () =>
          center(k > 0.5 ? b : a, 186 + x * 63, 171 + y * 60, 21, ink, 'mono', 700),
        );
    }
  center('西入口', 76, 325, 28, milk, 'bold', 600);
  seg(49, 366, 117, 366, milk, 3);
  line([104, 354, 117, 366, 104, 378], milk, 3);
  rect(1134, 168, 79, 333, null, 9, '#9cb6c6', 3);
  for (let i = 0; i < 3; i++) center('东舞台'[i], 1172, 284 + i * 49, 32, milk, 'bold', 700);
  type('人数', 159, 650, 28, milk);
  heatPalette.forEach((c, j) => {
    rect(275 + 175 * j, 615, 49, 37, c, 5);
    type(j < 4 ? 5 * j + '–' + (5 * j + 4) : '20+', 336 + j * 175, 644, 24, milk, 'mono', 700);
  });
}
Object.assign(module.exports, {
  52: network,
  53: rainstore,
  54: geometry,
  55: thermal,
  density,
  heatPalette,
});
