'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  max,
  floor,
  exp,
  round,
  T,
  W,
  H,
  clamp,
  S,
  pulse,
  rem,
  hash,
  range,
  noise,
  fb,
  pt,
  trace,
  each,
  tint,
  mix,
  hex,
  off,
  layer,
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
  img,
  texture,
  vignette,
} = require('./ink');
const { wood, plate, steel, brass, board, ground, reflection } = require('./art');
const { raster, rnd, get } = require('./pixel');
const { bolt } = require('./optics');
const { portrait } = require('./acting');
const { series } = require('./charts');
const ink = '#081831',
  cream = '#fff1cc',
  orange = '#f15a28';
function grade({ assets, u }) {
  const a = layer('source', () => plate(assets.rocket)),
    b = layer('grade', () => {
      let lut = get(a);
      img(
        raster('film', 1280, 720, (d, w, h) => {
          for (let i = 0; i < d.length; i += 4) {
            let r = lut[i],
              g = lut[i + 1],
              b = lut[i + 2];
            let l = (0.22 * r + 0.68 * g + 0.1 * b) / 255,
              q = S(0.19, 0.81, l);
            d[i] = r * 0.87 + 62 * q - 19 * (1 - q);
            d[i + 1] = g * 1.02 + 9 * (1 - q) - 24 * q;
            d[i + 2] = b * 0.86 + 17 - 78 * q;
            d[i + 3] = 255;
          }
        }),
        0,
        0,
      );
    });
  let s = S(0.124, 0.792, u);
  img(a, 0, 0);
  fade(s, () => img(b, 0, 0));
  rect(62, 73, 288, 99, '#071521bd', 8);
  type('LUT', 82, 117, 27, cream, 'mono', 700);
  type(round(s * 100) + '%', 322, 117, 27, cream, 'mono', 700, 'right');
  for (let j = 0; j < 18; j++) {
    let x = 84 + j * 13.6;
    rect(x, 134, 11, 16, j < round(18 * s) ? mix('#2bd7da', '#ffc470', j / 17) : '#8198ad');
  }
}
function chroma({ assets, n, t }) {
  const base = layer('sign', () => {
    plate(assets.sign);
    texture(0.14);
  });
  img(base, 0, 0);
  let q = n % 67,
    dt = q - 28,
    p = dt < 0 ? 0 : exp(-dt * 0.286) * cos(dt * 1.17);
  save();
  clip(rect(141, 237, 991, 302, '#08141e', 21, '#8faaaa', 4));
  let letters = layer(
    'sign-type',
    () => {
      rect(8, 8, 950, 257, null, 14, '#96c8b37d', 2);
      center('N 07', 176, 127, 126, cream, 'cond', 700);
      center('N I G H T', 174, 215, 21, '#93d7c1', 'mono', 600);
      seg(319, 41, 319, 231, '#99b6ac', 2.8);
      type('滨江码头', 387, 111, 68, cream, 'sans', 700);
      type('RIVERSIDE  WHARF', 391, 166, 29, cream, 'sans', 600);
      seg(391, 211, 874, 211, cream, 4);
      each(6, (j) => dot(399 + j * 92, 211, 9, j === 5 ? '#ffbc4e' : ink, cream, 3));
      for (let x of [23, 942]) for (let y of [22, 247]) bolt(x, y, 2, 0.52);
    },
    968,
    277,
  );
  const buf = get(letters);
  img(
    raster('channels', 968, 277, (d, w, h) => {
      for (let y = 0, i = 0; y < h; y++) {
        let r = round((16 + sin(y * 0.059 + dt) * 7) * p);
        for (let x = 0; x < w; x++, i += 4) {
          let a = 4 * clamp(x - r, 0, w - 1) + 4 * w * y,
            b = 4 * clamp(x + r, 0, w - 1) + 4 * w * y;
          let alpha = max(buf[a + 3], buf[b + 3], buf[i + 3]);
          d[i] = buf[a];
          d[i + 1] = buf[i + 1];
          d[i + 2] = buf[b + 2];
          d[i + 3] = alpha;
        }
      }
    }),
    151,
    248,
  );
  end();
  reflection(t, 558, 676, 858, '#51e3cc', 0.22);
  vignette(0.37);
}
function cathode({ t, u }) {
  img(
    layer('tv-case', () => {
      board();
      fill('#051228ae');
      shadow('#010a15bd', 33, 12, 24);
      rect(108, 41, 1064, 629, wood(100, 17, 1150, 609), 53, '#f6c385', 5);
      shadow('#0000', 0, 0, 0);
      rect(153, 78, 821, 558, '#151622', 61, '#a06438', 12);
      for (let k = 0; k < 2; k++) {
        let y = 172 + k * 142;
        dot(1067, y, 55, brass(1027, y - 54, 1120, y + 43), ink, 5);
        dot(1067, y, 38, '#1c2a35', '#ddbd84', 2);
        seg(1067, y, 1085, y - 26, cream, 7);
      }
      for (let j = 0; j < 19; j++) rect(1012, 413 + j * 10, 110, 5, ink, 2);
      dot(1063, 630, 8, '#ff4840');
      texture(0.32);
    }),
    0,
    0,
  );
  save(181, 101);
  clip(
    paint(
      'M65 25 Q365 -14 691 23 Q767 31 761 250 Q772 472 694 487 Q384 528 71 489 Q-6 487 1 251 Q-5 47 65 25Z',
      '#022431',
    ),
  );
  rect(0, 0, 766, 519, radial(381, 212, 482, '#146051', '#063134', '#001527'));
  let island = trace((v) => {
    let a = v * T,
      r = 0.74 + 0.41 * fb(2 * cos(a) + 4 * sin(a));
    return [321 + 204 * r * cos(a), 257 + 155 * r * sin(a)];
  }, 155);
  paint(island, '#149166', '#b0f1c1', 2.6);
  for (let i = 0; i < 21; i++) {
    let y = -53 + 32 * i;
    let p = trace((q) => [
      q * 789,
      y + 39 * sin(q * 6.62 + t * 0.927 + i * 0.18) + 8 * cos(q * 14.3 + i * 0.637 - t),
    ]);
    line(p, '#b4ffa4a2', 1.86);
  }
  rect(20, 36, 300, 57, '#062e38d1', 6);
  type('山地气象', 46, 76, 33, cream, 'sans', 700);
  rect(547, 184, 191, 131, '#063442e3', 12);
  center('12°', 647, 237, 73, '#ffffb7', 'mono', 700);
  center('NW  9 m/s', 643, 289, 22, cream, 'mono', 600);
  let Y = rem(578 * t, 792) - 168;
  for (let y = 0; y < 518; y += 6) rect(0, y, 765, 2, '#0013265e');
  glow(381, Y, 903, 76, '#afff83', 0.52);
  glow(186, 36, 326, 42, '#c1ead4', 0.23, -0.1);
  end();
  vignette(0.41);
}
function testcard(t) {
  fill('#172238');
  let colors = ['#f5edcc', '#f4c11e', '#19bbcc', '#38a962', '#c34a86', '#df502f', '#325f9d'];
  for (let j = 0; j < 7; j++) rect(79 + j * 160, 42, 160, 635, colors[j]);
  for (let j = 0; j <= 32; j++) seg(79 + j * 35, 42, 79 + j * 35, 678, '#081627bb', 1.8);
  for (let j = 0; j <= 18; j++) seg(79, 42 + j * 35, 1199, 42 + j * 35, '#061727bb', 1.8);
  save();
  clip(dot(640, 360, 310, cream, ink, 3));
  for (let j = 0; j < 15; j++) rect(325 + 42 * j, 94, 42, 71, j % 2 ? ink : cream);
  for (let j = 0; j < 7; j++) rect(325 + j * 90, 165, 90, 106, colors[6 - j]);
  rect(315, 271, 650, 137, ink);
  center('KANAL 7', 640, 338, 89, cream, 'sans', 800);
  for (let j = 0; j < 75; j++) rect(329 + 8.4 * j, 408, 3 + j * 0.043, 76, '#110f20');
  for (let j = 0; j < 7; j++) rect(325 + j * 90, 484, 90, 68, mix(ink, cream, j / 6));
  seg(640, 554, 640, 671, ink, 2);
  arc(640, 605, 36, 0, T, ink, 2.5);
  seg(640, 605, 640 + 34 * sin(t * 2.7), 605 - 34 * cos(t * 2.7), orange, 7);
  end();
  texture(0.24);
}
function dropout({ t, n }) {
  let card = off(W, H, () => testcard(t)),
    q = n < 42 ? -1 : (n - 42) % 42,
    amp = q >= 0 && q <= 10 ? S(11, 5, q) * S(-0.6, 2, q) : 0;
  img(card, 0, 0);
  if (amp > 0) {
    let history = off(W, H, () => testcard(t - 2 / 24));
    for (let i = 0; i < 17; i++) {
      let y = range(i * 5 + 17, 64, 642) | 0,
        h = range(i * 44, 7, 44) | 0;
      let dx = amp * range(floor(q / 3) * 24 + i + 14, -166, 174);
      img(i % 3 ? card : history, 0, y, W, h, dx, y, W, h);
      if (i % 2) {
        const x = range(i + 58, 73, 894);
        rect(x, y, 281, h, tint(i % 3 ? '#09f5fb' : '#ff1d4d', 0.33 * amp));
      }
    }
    each(450, (i) => {
      let x = hash(i - n) * 1280,
        y = hash(i + n * 31) * 720;
      rect(x, y, hash(i - 121) * 101, range(i, 1.2, 4.1), tint(i % 3 ? cream : ink, 0.64 * amp));
    });
  }
  for (let y = 0; y < 720; y += 5) rect(0, y, 1280, 1, '#0813274d');
  vignette(0.52);
}

function gate({ t, n, assets }) {
  fill('#100d16');
  let jitter = (noise(2.45 * t, 7) - 0.5) * 8;
  save();
  clip(rect(163, 42, 954, 635, '#48382c', 8));
  save(
    643 + jitter + range(n * 92, -2, 2),
    362 + noise(t * 6.66, 41) * 4,
    range(n * 0.77, -0.002, 0.002),
  );
  img(assets.negative, -514, -333, 1028, 666);
  end();
  const p = raster('silver', 540, 348, (d, w, h) => {
    for (let i = 0; i < d.length; i += 4) {
      let r = rnd(i, 914, n) - 0.5,
        c = r > 0 ? 255 : 2;
      d[i] = c;
      d[i + 1] = c;
      d[i + 2] = c;
      d[i + 3] = abs(r) * 51;
    }
  });
  mode('overlay', () => img(p, 158, 37, 968, 648));
  mode('screen', () => {
    glow(1131 - 70 * sin(t), 302, 376, 549, '#d34813', 0.48 * pulse(2.37, 0.37, t));
    glow(162, 177, 111, 661, '#fb653a', 0.67 * pulse(3.92, 0.14, t));
  });
  if (n % 22 < 3) seg(925 + jitter, 32, 920 + 2 * jitter, 662, '#fff7c644', 1.6);
  each(18, (i) =>
    ellipse(
      172 + hash(n * 214 + i) * 940,
      54 + hash(n * 411 + i) * 611,
      range(81 - i, 0.6, 2.2),
      1.7,
      '#ffedd079',
    ),
  );
  end();
  for (let x of [91, 1145])
    for (let j = 0; j < 10; j++) {
      rect(x, 31 + j * 72, 40, 28, grad(x, 20, x + 41, 20, '#ae8756', '#ffda9e', '#856a48'), 6);
    }
  save(54, 502, -PI / 2);
  type('FRAME  ' + String(n + 1).padStart(3, '0'), 0, 0, 19, '#ffd481', 'mono');
  end();
  vignette(0.42);
}
const { aim, shoe } = require('./timing');
function athlete(x, f, shade) {
  const k = (f * T) / 18;
  const hip = [x, 378 + 17 * cos(k * 2)],
    neck = [x + 66, 211 + 16 * cos(k * 2 + 1)];
  let skin = shade || '#cf7850',
    vest = shade || '#ff4a15',
    shorts = shade || '#15233c',
    edge = shade || '#351825';
  function foot(q) {
    let a = rem(f + q, 18);
    let dx =
      a <= 5
        ? 88 - a * 36
        : series(
            [
              [5, -92],
              [7, -165],
              [10, -148],
              [13, 5],
              [16, 146],
              [18, 88],
            ],
            a,
          );
    let y = series(
      [
        [0, 587],
        [5, 587],
        [8, 483],
        [10, 428],
        [13, 435],
        [16, 525],
        [18, 587],
      ],
      a,
    );
    return [
      x + dx,
      y,
      series(
        [
          [0, 0],
          [4, 0.1],
          [7, 1.28],
          [11, 0.86],
          [14, 0.39],
          [17, -0.4],
          [18, 0],
        ],
        a,
      ),
    ];
  }
  function leg(q) {
    let [fx, fy, a] = foot(q);
    const knee = aim(hip, [fx, fy], 119, 116, -1);
    line([hip, knee, [fx, fy]], edge, 37);
    line([hip, knee, [fx, fy]], skin, 29);
    line([hip, pt(hip, knee, 0.81)], skin, 49);
    line([hip, pt(hip, knee, 0.49)], shorts, 66);
    let calf = pt(knee, [fx, fy], 0.36);
    seg(...knee, ...calf, skin, 36);
    if (shade) seg(fx, fy, fx + 39 * cos(a), fy + 39 * sin(a), shade, 21);
    else shoe(fx, fy, a, 1.37);
  }
  function arm(q) {
    let phase = cos(((f + q) * T) / 18 + 0.183),
      a = 1.934 + 1.05 * phase;
    let elbow = [neck[0] + 94 * cos(a), neck[1] + 94 * sin(a)];
    let angle = a - 1.55;
    let wrist = [elbow[0] + 93 * cos(angle), elbow[1] + 93 * sin(angle)];
    line([neck, elbow, wrist], edge, 32);
    line([neck, elbow, wrist], skin, 27);
    seg(...neck, ...pt(neck, elbow, 0.67), skin, 39);
    ellipse(...wrist, 23, 17, skin);
  }
  arm(9);
  leg(9);
  line([hip, neck], edge, 101);
  line([hip, neck], vest, 95);
  if (!shade) {
    line([pt(hip, neck, 0.13), pt(hip, neck, 0.66)], '#be2419', 32);
    line(
      [
        [hip[0] - 30, hip[1] - 4],
        [neck[0] - 26, neck[1]],
      ],
      cream,
      9,
    );
  }
  leg(0);
  save(...neck, -0.039);
  seg(0, 1, 25, -51, skin, 43);
  paint('M4 -62 C-21 -126 78 -135 71 -76 L81 -57 L70 -54 Q66 -26 37 -32 L14 -49Z', skin, edge, 2);
  paint('M0 -61 Q-21 -115 22 -124 Q66 -138 77 -103 L59 -92 L27 -87 L21 -65Z', shade || ink);
  if (!shade) {
    line([29, -79, 70, -84, 65, -72, 47, -68], ink, 9);
    seg(47, -81, 67, -81, '#a5fff0', 4);
    dot(24, -64, 8, '#e18b52');
  }
  end();
  arm(0);
}
function relay({ n, u }) {
  let x = 372 + 449 * u,
    pan = n * 36 - x;
  fill(grad(0, 0, 0, 571, '#042b42', '#096475', '#53958a'));
  for (let i = 0; i < 12; i++) rect(0, 115 + 27 * i, 1280, 13, '#04243b7a');
  for (let i = 0; i < 6; i++) {
    let X = rem(i * 396 - 0.28 * pan, 2376) - 412;
    paint([X, 50, X + 39, 50, X + 125, 424, X + 54, 424], '#052939');
    for (let k = 0; k < 8; k++) glow(X + 112 + k * 31, 55, 22, 21, '#ffe395', 0.91);
  }
  rect(0, 389, 1280, 375, grad(0, 389, 0, 720, '#a82e22', '#f07338', '#812236'));
  for (let j = 0; j < 4; j++) seg(0, 438 + j * 81, 1280, 438 + j * 81, cream, 4);
  for (let i = 0; i < 5; i++) {
    let X = rem(i * 479 - pan, 2395) - 480;
    line([X, 399, X - 135, 720], '#ffdbad97', 5);
  }
  ground(x, 607, 211, 21, 0.63);
  for (let j = 3; j >= 1; j--) {
    let silhouette = off(W, H, () =>
      athlete(x - j * 112, n - j * 3, [null, '#c4fff0', '#5ed9ef', '#42b9e4'][j]),
    );
    fade([0, 0.53, 0.37, 0.21][j] * S(0, 15, n), () => img(silhouette, 0, 0));
  }
  athlete(x, n);
  texture(0.38);
  vignette(0.37);
}
function orbitPlate() {
  return layer(
    'studio',
    () => {
      fill(grad(0, 0, 650, 720, '#1d4c5b', '#6bb4b6', '#ffdc93'));
      each(99, (i) => dot(hash(i) * 720, hash(-i) * 597, range(1 - i, 0.6, 2.9), cream));
      paint(
        'M-27 730 C-36 559 130 470 348 476 Q729 452 753 734Z',
        grad(95, 540, 617, 712, '#ffbd69', '#e45c1f', '#b53415'),
        ink,
        5,
      );
      ellipse(362, 515, 270, 92, steel(252, 447, 388, 583), ink, 7);
      dot(360, 287, 263, steel(149, 101, 451, 546), ink, 8);
      dot(360, 287, 229, '#0b152d', ink, 5);
      save();
      clip(dot(360, 280, 221, null));
      portrait(360, 306, 0.796, { dx: 7, dy: -5, blink: 0, brow: 0.6, smile: 0.35 });
      fill(grad(87, 80, 555, 480, '#89ddff4a', '#1a7bc819', '#9c3a4a12'));
      arc(360, 296, 203, 3.4, 4.53, '#ffeedeae', 24);
      end();
      for (let k of [-1, 1]) {
        save(360 + k * 253, 322);
        rect(-29, -76, 58, 141, steel(-29, 0, 29, 0), 16, ink, 5);
        bolt(1, -32, 0.23);
        bolt(1, 33, -0.54);
        end();
      }
      rect(237, 600, 246, 124, '#22425a', 14, ink, 8);
      for (let i = 0; i < 5; i++)
        rect(266 + 39 * i, 623, 23, 53, steel(266 + 39 * i, 619, 292 + 39 * i, 675), 3);
      dot(112, 651, 51, ink, cream, 4);
      paint([71, 660, 118, 607, 140, 684, 106, 650], cream);
    },
    720,
    720,
  );
}
function archive({ u }) {
  let plane = orbitPlate();
  let poster = layer(
    'poster',
    () => {
      let d = get(plane),
        colors = ['#0b1931', '#325568', '#ce4826', '#e4a958', '#fff0c3'].map(hex);
      img(
        raster('poster', 720, 720, (buf, w, h) => {
          let z = new Float32Array(w * h);
          for (let i = 0; i < z.length; i++)
            z[i] = 0.27 * d[4 * i] + 0.62 * d[4 * i + 1] + 0.11 * d[i * 4 + 2];
          for (let i = 0; i < z.length; i++) {
            let edge = abs(z[i - 1] - z[i + 1]) + abs(z[i + w] - z[i - w]) > 102;
            let col =
              colors[edge ? 0 : z[i] < 55 ? 0 : z[i] < 102 ? 1 : z[i] < 147 ? 2 : z[i] < 193 ? 3 : 4];
            buf[4 * i] = col[0];
            buf[4 * i + 1] = col[1];
            buf[4 * i + 2] = col[2];
            buf[4 * i + 3] = 255;
          }
        }),
        0,
        0,
      );
    },
    720,
    720,
  );
  let s = S(0.116, 0.779, u),
    x = 719 * s;
  fill(cream);
  function film(source) {
    img(source, 67, 42, 636, 636);
    img(source, 184, 184, 359, 161, 746, 114, 468, 209);
    img(source, 54, 289, 348, 174, 746, 342, 468, 234);
  }
  film(plane);
  save();
  clip([0, 0, 67 + x * 0.92, 0, 67 + x * 0.92, H, 0, H]);
  film(poster);
  end();
  save();
  clip([744, 0, 744 + 481 * s, 0, 744 + 481 * s, H, 744, H]);
  film(poster);
  end();
  type('ORBIT   /   05', 746, 83, 37, ink, 'mono', 700);
  for (let j = 0; j < 5; j++)
    rect(
      746 + 94 * j,
      611,
      93,
      67,
      ['#0b1931', '#325568', '#ce4826', '#e4a958', '#fff0c3'][j],
      0,
      ink,
      1.5,
    );
  texture(0.34);
}
module.exports = {
  132: grade,
  133: chroma,
  134: cathode,
  135: dropout,
  136: gate,
  137: relay,
  138: archive,
  athlete,
  orbitPlate,
};
