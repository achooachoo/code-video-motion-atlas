'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  max,
  floor,
  pow,
  T,
  W,
  H,
  clamp,
  S,
  E,
  rem,
  hash,
  range,
  noise,
  pt,
  trace,
  bez,
  resample,
  each,
  tint,
  ctx,
  off,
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
  arc,
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, board, dust, mat, brass } = require('./art');
const milk = '#fff3d9',
  black = '#18202a',
  amber = '#ffb952';
function stamp(x, y, s, col) {
  save(x, y, -0.21, s);
  dot(0, 0, 50, null, col, 2);
  dot(0, 0, 46, null, col, 1);
  arc(0, 0, 28, 0.1, PI - 0.1, col, 2);
  center('POST', 0, -12, 17, col, 'sans', 800);
  center('09', 0, 13, 18, col, 'serif', 800);
  each(4, (i) =>
    line(
      trace((v) => [18 + 114 * v, 14 * i - 21 + 4 * sin(v * 10 + i * 0.42)]),
      col,
      1.4,
    ),
  );
  end();
}
function rain(t) {
  each(170, (i) => {
    let x = range(i, -23, 1314),
      y = rem(hash(i + 1) * 900 + t * range(i + 18, 71, 352), 900) - 80;
    seg(x, y, x - 6, y + range(i * 13, 13, 47), tint('#d3eeff', 0.12 + 0.2 * hash(i + 16)), 1.2);
  });
}
function coil(t, n = 20) {
  each(n, (i) => {
    let q = (i + 1) / (n + 1);
    ellipse(
      640,
      344,
      157 + 496 * q,
      (60 + 210 * q) * (1 + 0.17 * sin(t * 2 + i * 0.38)),
      null,
      tint(i % 2 ? '#54a8fa' : '#ff804c', 0.27 + 0.36 * abs(sin(i * 0.17 + t))),
      1.8,
      -0.17 + q * 0.34 + sin(t + q * 3) * 0.56,
    );
  });
}
function bloom(x, y, r, a, k, q = 0) {
  save(x, y, a, k);
  let stem = trace((v) => [v * 53 + 11 * sin(6 * v), v * r * 8]);
  line(stem, '#365849', 4);
  for (let j = 0; j < 10; j++) {
    save(0, 0, (T * j) / 10 + q, 0.82 + 0.26 * hash(j + r));
    paint(
      'M0 0 Q-37 -42 -32 -83 Q-18 -113 -1 -102 Q19 -110 33 -84 Q34 -53 0 0',
      grad(0, -95, 0, 0, j % 2 ? '#ff7145' : '#f95d40', '#b51221', '#560e27'),
    );
    for (let p of [-1, 0, 1]) line([0, -7, 14 * p, -72], '#ffb48066', 1);
    end();
  }
  dot(0, 0, 22, '#231924');
  each(31, (i) => {
    let z = (i * T) / 31;
    dot((24 + 3 * sin(i * 8)) * cos(z), (24 + 3 * sin(i * 8)) * sin(z), 2, milk);
  });
  end();
}
module.exports = {
  9({ t, assets }) {
    blurred(4, () => plate(assets.shop, 1.09));
    fill('#091c38a6');
    rain(t);
    let lengths = [
      0.48, 0.62, 0.77, 1.05, 1.2, 1.46, 1.72, 1.83, 2.28, 2.48, 2.69, 2.91, 3.38, 3.62, 3.85, 4.09,
    ];
    save(85, 121, -0.017);
    shadow('#150f16a1', 35, 16, 31);
    rect(0, 0, 955, 505, '#121319', 30, '#99867b', 6);
    shadow('#0000', 0, 0, 0);
    rect(26, 22, 903, 456, radial(370, 265, 692, '#17353b', '#091d27', '#090e16'), 20);
    dot(71, 78, 9, '#ff5e31');
    type('夜班记录    /    FM 86.4', 97, 88, 24, '#ff9e6a', 'sans', 700);
    type('23:48', 872, 88, 26, '#ffcf9c', 'mono', 400, 'right');
    seg(71, 128, 875, 128, '#c2f2dd85');
    const n = lengths.filter((v) => v < t).length;
    for (let i of [0, 1]) {
      let cnt = clamp(n - i * 8, 0, 8),
        s = ['再确认一次信号。', '末班车已经过桥。'][i].slice(0, cnt);
      type(s, 75, 245 + 102 * i, 66, i ? milk : '#80f9dd', 'mono', 500);
      if ((i === 1 ? n >= 8 : n < 8) && (sin(t * 9) > 0.05 || t < 4.2))
        rect(81 + ctx().measureText(s).width, 189 + 102 * i, 9, 65, '#ffc571');
    }
    each(95, (i) => rect(32, 32 + i * 4.57, 882, 1, '#00000030'));
    for (let j = 0; j < 54; j++)
      rect(
        75 + j * 11,
        426,
        6,
        -(4 + hash(j) * 32) * (0.52 + 0.37 * sin(t * 8 + j * 0.75)),
        j > 41 ? '#f7804c' : '#a7e2c2',
        1,
      );
    end();
    vignette(0.45);
  },
  10({ t, u, assets }) {
    plate(assets.cape, 1.14 - 0.118 * u, -20 * (1 - u), -8);
    fill(grad(50, 450, 1020, 210, '#110d21e8', '#46172873', '#12091e0b'));
    const p = trace((s) => [96 + s * 461, 161 + 15 * sin(s * 14) - 62 * s + 19 * noise(7 * s)]);
    line(p.slice(0, 2 + floor(78 * S(0, 0.735, t))), '#ffc877', 2.5);
    for (let [i, s] of ['越过', '山口', '看见海'].entries()) {
      let d = 0.43 + i * 0.372,
        q = E(d, d + 0.84, t);
      save(i == 1 ? 349 : 91, i == 2 ? 553 : 325);
      clip([-1, -212, 791, -212, 791, 22, -1, 22]);
      type(s, 0, 244 * (1 - q), i == 2 ? 207 : 123, milk, 'serif', 800);
      end();
    }
    fade(S(1.87, 2.61, t), () =>
      type('BEYOND THE PASS      /      THE COAST', 108, 624, 23, '#ffcc99', 'sans', 600),
    );
    glow(991, 125, 147, 102, '#ffcd74', 0.69 + 0.11 * sin(t * 3));
    vignette(0.36);
  },
  11({ t, u, assets }) {
    board();
    save(63, 119, -0.054);
    mat(0, 0, 1125, 563, grad(15, 28, 1130, 539, '#fff1d0', '#e6d1aa'));
    img(assets.cape, 164, 8, 565, 589, 26, 26, 486, 510);
    stamp(1011, 98, 1.16, '#923129');
    type('CARTE POSTALE', 558, 100, 35, '#372324', 'serif', 700);
    type('来自海角的信', 559, 145, 22, '#755143', 'serif', 500);
    each(3, (i) => seg(551, 270 + i * 101, 1068, 270 + i * 101, '#946844a6', 1));
    // Smooth, distance-sampled pen path. A downstroke presents more of the nib.
    const segments = [
      [0, 58],
      [10, 29, 57, -126, 70, -91],
      [82, -59, 4, 118, 26, 76],
      [61, 7, 111, -135, 127, -95],
      [136, -64, 54, 111, 81, 63],
      [127, -25, 149, -98, 157, -61],
      [165, -33, 107, 99, 158, 51],
      [176, 33, 186, 7, 191, 0],
      [179, 50, 158, 70, 192, 52],
      [207, 44, 215, 19, 222, 5],
      [227, 8, 203, 75, 214, 55],
      [263, -33, 257, 34, 278, 27],
      [296, 23, 334, 8, 321, 7],
      [280, -1, 259, 85, 298, 55],
      [321, 36, 328, 2, 327, 12],
      [323, 51, 320, 70, 353, 52],
      [381, 35, 412, 20, 436, 25],
    ];
    let pts = [segments[0]];
    for (let [x, y, X, Y, a, b] of segments.slice(1)) {
      let start = pts.at(-1);
      pts.push(...trace((v) => bez([start, [x, y], [X, Y], [a, b]], v), 24).slice(1));
    }
    const m = resample(pts, 501),
      k = floor(500 * S(0.28, 3.14, t)),
      dotPt = [202, -29];
    save(583, 334, -0.103, 1.02);
    for (let i = 1; i <= k; i++) {
      const dy = m[i][1] - m[i - 1][1];
      line([m[i - 1], m[i]], '#123563', 3.95 + (2.62 * dy) / 3.4 + 0.31 * sin(i * 0.14));
    }
    if (t > 3.35) ellipse(...dotPt, 5.1, 7.3, '#193561', null, 1, 0.43);
    const underline = (q) => [5 + 437 * q, 103 - 18 * q - 19 * sin(q * PI)];
    const e = E(3.61, 4.16, t);
    if (e > 0) line(trace(underline, 64, 0, e), '#233659', 3);
    if (t > 0.05 && t < 4.55) {
      let p = m[k];
      if (t > 3.14) p = pt(m.at(-1), dotPt, S(3.14, 3.35, t));
      if (t > 3.38) p = pt(dotPt, underline(e), S(3.38, 3.61, t));
      const lift = E(4.16, 4.55, t),
        arrival = 1 - S(0.06, 0.28, t);
      save(
        p[0] + 354 * lift + 82 * arrival,
        p[1] - 67 * lift - 97 * arrival,
        -0.59 + 0.08 * sin(t * 4),
        1,
        1,
        1 - max(lift, arrival),
      );
      shadow('#19071366', 15, 21, 23);
      rect(61, -20, 421, 40, grad(0, -20, 0, 20, '#101c30', '#546a77', '#1c2b40', '#161120'), 11);
      shadow('#0000', 0, 0, 0);
      paint([0, 0, 43, -14, 65, -11, 65, 11, 43, 14], brass(0, -13, 0, 12), '#402e13', 1.2);
      seg(0, 0, 39, 0, black, 1.6);
      dot(39, 0, 3.2, black);
      for (let x of [60, 107, 116]) rect(x, -21, 5, 42, brass(0, -19, 0, 21));
      end();
    }
    end();
    end();
    dust(t);
    texture(0.63);
    vignette(0.29);
  },
  12({ t, u }) {
    fill(radial(659, 355, 680, '#2e1c4b', '#101326', '#070b13'));
    coil(t, 34);
    let k = E(0.08, 1.4, t),
      up = S(1.59, 3.06, t);
    save(640, 355, 0, 0.93 + 0.07 * k);
    center('ECHO', 0, 0, 316, '#080c1f', 'bold', 900, 1140);
    fade(k, () => type('ECHO', 0, 0, 316, '#ffda95', 'bold', 900, 'center', 1140, 'middle', 3.9));
    save();
    rect(-635, 184 - 348 * up, 1270, 360, '#0000');
    clip([-636, 184 - 348 * up, 636, 184 - 348 * up, 636, 222, -636, 222]);
    center('ECHO', 0, 0, 316, grad(0, -164, 0, 144, '#ff9550', '#fff6ce', '#ed842f'), 'bold', 900, 1140);
    end();
    glow(0, 180 - 348 * up, 529, 19, '#ff8834', sin(up * PI) * 0.97);
    end();
    texture(0.31);
    vignette(0.5);
  },
  13({ t }) {
    fill(grad(0, 0, 1130, 621, '#f8f3da', '#fff5d9', '#e4d9b9'));
    let q = S(0.54, 3.53, t);
    each(8, (j) => {
      let v = 0.08 + 0.93 * E(0.64 + j * 0.19, 1.94 + j * 0.24, t),
        x = 147 + j * 144 - 39 * sin(j * 2);
      bloom(
        x,
        629 - 98 * sin(j * 3.36) - v * 90,
        541,
        sin(j) * 0.21 - 0.15 * v,
        v * (0.59 + 0.49 * hash(j + 10)),
        sin(t * 0.84 + j) * 0.095,
      );
    });
    each(5, (i) => {
      let x = 640 + (i - 2) * (248 - 67 * q) + [0, -7, -13, -27, 1][i];
      center('BLOOM'[i], x, 226, 214, black, 'serif', 900, 188);
    });
    type('花  期    |    春  刊', 67, 68, 23, '#545347', 'serif', 600);
    seg(69, 90, 1200, 90, black, 1.45);
    texture(0.62);
    vignette(0.22);
  },
  14({ t, assets }) {
    blurred(3, () => plate(assets.rail, 1.05));
    fill('#120e2499');
    save(111, 161);
    shadow('#000000b0', 34, 3, 24);
    rect(0, 0, 1058, 384, '#1b2834', 27, '#526974', 6);
    shadow('transparent', 0, 0, 0);
    type('东站出发    DEPARTURES', 46, 63, 26, '#faeaca', 'sans', 700);
    type('G  0  5    /    04', 1014, 63, 24, amber, 'mono', 600, 'right');
    for (let j = 0; j < 4; j++) {
      let x = [46, 265, 593, 812][j];
      let k =
        Number('0418'[j]) +
        (Number('0642'[j]) - Number('0418'[j]) + 10) * S(0.31 + j * 0.22, 2.73 + j * 0.37, t);
      rect(x, 90, 198, 258, '#050b0f', 15, '#687278', 2);
      save(x, 90);
      clip([3, 3, 195, 3, 195, 255, 3, 255]);
      for (let r = -1; r < 3; r++)
        center((floor(k) + r + 20) % 10, 99, 145 + (r - rem(k)) * 253, 245, milk, 'cond', 800, 145);
      rect(0, 0, 198, 258, grad(0, 0, 0, 258, '#000e18ee', '#809aa11a', '#00000000', '#000815ee'));
      end();
    }
    dot(528, 181, 14, amber);
    dot(528, 261, 14, amber);
    end();
    vignette();
  },
  15({ t, u, assets }) {
    plate(assets.lake, 1.052 - 0.04 * u);
    const a = S(1.48, 4.27, t),
      s = 1 + 55 * pow(a, 3.34);
    const lens = off(W, H, () => {
      fill('#0b1c2c');
      const runs = [];
      const mask = layer('alps-mask', () => center('ALPS', 640, 377, 397, '#fff', 'bold', 900, 1150));
      const alpha = mask.getContext('2d').getImageData(0, 377, W, 1).data;
      let prev = false;
      for (let x = 0; x < W; x++) {
        let on = alpha[x * 4 + 3] > 128;
        if (on !== prev) {
          runs.push(x);
          prev = on;
        }
      }
      const mid = runs.length >= 6 ? (runs[4] + runs[5]) / 2 : 456;
      save(640, 377, 0, s);
      ctx().translate(-640 + (640 - mid) * S(0, 0.62, a), -377);
      mode('destination-out', () => center('ALPS', 640, 377, 397, '#fff', 'bold', 900, 1150));
      end();
    });
    if (a < 0.998) img(lens, 0, 0);
    fade(S(2.42, 1.67, t), () => {
      center('阿 尔 卑 斯     /     E U R O P E', 640, 118, 21, '#d9dace', 'sans', 600);
      center('46° 31′ N      10° 31′ E', 640, 612, 20, '#e6d8ad', 'mono', 500);
    });
    vignette(0.42);
  },
  16({ t }) {
    fill(grad(0, 0, 646, 836, '#112743', '#131123', '#481831'));
    const width = S(0.27, 2.82, t),
      lean = S(1.67, 3.62, t),
      weight = S(0.78, 3.54, t);
    const y = 493;
    let pen = 6 + 55 * weight;
    for (let h of [y, 243]) seg(73, h, 1209, h, brass(0, 0, 1280, 0), 2);
    for (let i = 0; i <= 56; i++) seg(80 + 20 * i, 508, 80 + 20 * i, i % 4 ? 516 : 525, '#ecd99d83', 1.5);
    const paths = [
      [[0, 0, 49, 250, 111, 65, 173, 250, 222, 0]],
      [
        [0, 250, 85, 0, 178, 250],
        [34, 166, 151, 166],
      ],
      [[0, 0, 90, 250, 186, 0]],
      [
        [157, 0, 0, 0, 0, 250, 157, 250],
        [0, 119, 121, 119],
      ],
    ];
    save(620, y, 0, 0.562 + 0.45 * width, 1);
    ctx().transform(1, 0, -0.225 * lean, 1, 0, 0);
    let col = grad(0, -250, 0, 0, '#ec7d60', '#ffdd9c', '#f1955c');
    paths.forEach((q, i) => {
      save([-494, -212, 11, 273][i], -250 + pen / 2, 0, 1, 1 - pen / 250);
      ctx().lineJoin = 'round';
      ctx().lineCap = 'round';
      for (let curve of q) line(curve, col, pen);
      end();
    });
    end();
    type('可变字形   WAVE', 88, 106, 32, milk, 'sans', 700);
    for (let j = 0; j < 3; j++) {
      let v = [width, weight, lean][j];
      type(['宽度', '字重', '倾角'][j], 89 + 388 * j, 632, 24, milk, 'sans', 600);
      let x = 164 + 388 * j;
      seg(x, 623, x + 205, 623, '#fff3d943', 3);
      seg(x, 623, x + 205 * v, 623, amber, 4);
      dot(x + 205 * v, 623, 9, '#ffe2ab');
    }
    texture(0.46);
  },
};
module.exports.bloom = bloom;
module.exports.rain = rain;
