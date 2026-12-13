'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  min,
  max,
  floor,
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
  trace,
  bez,
  ctx,
  off,
  layer,
  save,
  end,
  blurred,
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
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, steel, brass, board, ground, reflection, dust, rays, mat } = require('./art');
const { raster, get } = require('./pixel');
const ink = '#0b1728',
  sun = '#ffcf55',
  cream = '#fff4da',
  orange = '#f05f25';
function perfume({ t, u }) {
  let light = 456 + 355 * S(0.02, 0.96, u);
  fill(grad(210, 0, 867, 692, '#063b3c', '#095045', '#07262b', '#010d1c'));
  glow(519, 243, 440, 361, '#74cb77', 0.59);
  rays(light - 121, -68, 1.2, '#e3ff94', 0.057);
  dust(t, 130, 0.52);
  rect(0, 560, 1280, 160, grad(0, 558, 0, 726, '#214035', '#086561', '#011a29'));
  reflection(t, 561, 1280, light, '#ffd783', 0.66);
  let bottle = layer('essence', () => {
    let shape = paint(
      'M564 195L564 152L716 152L716 196C723 225 813 201 813 328L813 550Q814 600 769 601L510 601Q469 598 469 554L469 320C469 217 548 228 564 195Z',
      grad(
        466,
        0,
        815,
        0,
        '#011720',
        '#4ab78e',
        '#086459',
        '#0c3e38',
        '#06413f',
        '#031822',
        '#207065',
        '#032c33',
      ),
      cream,
      3,
    );
    save();
    clip(shape);
    glow(633, 486, 244, 185, '#43d381', 0.49);
    for (let i = 0; i < 18; i++) {
      let x = 487 + i * 18;
      rect(x, 260, 8, 310, grad(x, 270, x, 546, '#d9ffba53', '#5bffc50a', '#e9e48245'), 4);
    }
    rect(483, 299, 313, 271, '#12332245', 31, '#98eca560', 4);
    ellipse(641, 297, 150, 8, '#7ef39d40', '#f4e89c97', 2);
    line('M484 548L484 325 Q483 247 561 229', '#e6ffd5a6', 8);
    line('M799 532L799 314 Q799 239 718 223', '#e6ffd5b2', 3);
    rect(484, 572, 312, 14, brass(491, 0, 807, 0), 7);
    end();
    rect(542, 85, 195, 94, brass(532, 72, 761, 83), 8, ink, 2);
    for (let j = 0; j < 31; j++) seg(548 + j * 6, 91, 548 + j * 6, 168, '#43180e93', 1.31);
    rect(559, 181, 162, 18, brass(548, 0, 722, 0), 4);
    center('V', 640, 341, 69, cream, 'serif', 600);
    center('EAU  DE  PARFUM', 640, 530, 19, '#fbdfa3', 'serif', 600);
    center('50 ml', 640, 554, 17, cream, 'serif', 600);
  });
  let words = 'VERT   •   CÈDRE   •   NUIT   •   VERT   •   CÈDRE   •   NUIT   •   ';
  ctx().font = '700 72px "Baskerville",serif';
  let widths = [...words].map((q) => ctx().measureText(q).width + 6);
  let sum = widths.reduce((p, q) => p + q, 0);
  let angle = 1.55 - 5.8 * u - 0.21 * sin(4 * PI * u);
  function script(front) {
    let a = angle;
    for (let i = 0; i < words.length; i++) {
      let da = (T * widths[i]) / sum,
        b = a + da / 2;
      a += da;
      let z = cos(b),
        s = sin(b);
      if (front !== z >= 0 || abs(z) < 0.078) continue;
      let k = 1 / (1 - 0.13 * z),
        x = 640 + 438 * k * s,
        y = 353 + 78 * z * k - 47 * s;
      save(x, y, -0.1 - 0.16 * s, z * k * 0.942, k, front ? 0.99 : 0.69);
      shadow('#092024bd', 6, 1, 4);
      center(
        words[i],
        0,
        0,
        72,
        front ? grad(0, -29, 3, 31, '#fff9c7', '#ffd169', '#fff3b1', '#cf882a') : '#bcd884',
        'serif',
        700,
      );
      end();
    }
  }
  script(false);
  ground(640, 594, 365, 43);
  save(0, 1204, 0, 1, -1, 0.21);
  img(bottle, 0, 0);
  end();
  img(bottle, 0, 0);
  glow(light, 259, 89, 11, '#ffeea1', 0.47);
  script(true);
  texture(0.25);
  vignette(0.57);
}
const font = {
  E: [31, 16, 16, 30, 16, 16, 31],
  A: [14, 17, 17, 31, 17, 17, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
};
function boardPattern(s) {
  return Array.from({ length: 7 }, (_, y) =>
    Array.from({ length: 23 }, (_, x) =>
      x % 6 === 5 ? 0 : (font[s[floor(x / 6)]][y] >> (4 - (x % 6))) & 1,
    ),
  );
}
function dots({ n, u, assets }) {
  let before = boardPattern('EAST'),
    after = boardPattern('WEST');
  let back = layer('station', () => {
    fill('#04253a');
    blurred(8, () => plate(assets.rail, 1.08));
    fill('#0623416b');
    for (let x of [246, 980]) rect(x, 0, 27, 184, steel(x, 0, x + 27, 0));
    save();
    shadow('#171521cc', 35, 0, 27);
    rect(68, 101, 1144, 528, ink, 34);
    end();
    rect(68, 97, 1144, 518, grad(0, 94, 1210, 669, '#202d3b', '#615354', '#1b2630'), 34, cream, 3);
    rect(89, 116, 1102, 477, ink, 22, '#060b16', 6);
    rect(122, 145, 1036, 430, '#0a1722', 9, '#3b535d', 2);
    rect(121, 141, 219, 62, sun, 7);
    type('PLATFORM  06', 141, 183, 25, ink, 'mono', 800);
    type('DIRECTION', 1116, 185, 23, cream, 'mono', 700, 'right');
    seg(379, 173, 914, 173, '#9c978264', 2);
    for (let x of [90, 1190])
      for (let y of [121, 587]) {
        dot(x, y, 7, '#b8b79f');
        seg(x - 5, y + 3, x + 5, y - 3, ink, 3);
      }
  });
  img(back, 0, 0);
  for (let i = 0; i < 23; i++)
    for (let j = 0; j < 7; j++) {
      let a = before[j][i],
        b = after[j][i],
        time = n - 36 - i * 1.75 - j * 0.47;
      let angle = a === b ? 0 : PI * S(0, 7, time) + 0.19 * pulse(8, 0.97, time);
      let z = cos(angle),
        h = 17.3 * abs(z),
        lit = z > 0 ? a : b,
        x = 640 + (i - 11) * 43.2,
        y = 391 + (j - 3) * 46;
      dot(x, y, 20, '#02070e', '#233844', 2.5);
      seg(x - 21, y, x + 21, y, '#827967', 3);
      if (h > 0.5) {
        ellipse(x, y + 2.3, 17.3, h, lit ? '#915126' : '#091319');
        ellipse(
          x,
          y,
          17.3,
          h,
          lit
            ? grad(x, y - 16, x + 4, y + 15, '#fff5b4', '#ffda33', '#fc870d')
            : grad(x - 5, y - 16, x, y + 18, '#31444c', '#102128', '#172d31'),
        );
      }
    }
  texture(0.26);
  vignette(0.23);
}
function sorted(a, w, h) {
  let b = new Uint8ClampedArray(a),
    brightness = new Uint16Array(w);
  for (let y = 0; y < h; y++) {
    let row = 4 * w * y;
    for (let x = 0, i = row; x < w; x++, i += 4)
      brightness[x] = (a[i] * 3 + a[i + 1] * 5 + a[i + 2] * 2) / 10;
    let l = 0,
      prior = 0;
    while (l < w) {
      while (l < w && brightness[l] < 115) l++;
      if (l === w) break;
      let k = range(y * 301 + l, 0, 33),
        start = max(prior, l - round(k));
      let r = min(w, start + round(range(y * 109 + l, 72, 194)));
      let v = Array.from({ length: r - start }, (_, i) => i + start);
      v.sort((p, q) => (y % 53 < 41 ? 1 : -1) * (brightness[p] - brightness[q]));
      for (let x = start; x < r; x++) {
        let from = row + 4 * v[x - start],
          to = row + 4 * x;
        b[to] = a[from];
        b[to + 1] = a[from + 1];
        b[to + 2] = a[from + 2];
      }
      prior = r;
      l = r + 5;
    }
  }
  return b;
}
function streak({ u, t, assets }) {
  let view = layer('street', () => plate(assets.shop, 1.019));
  let lines = layer('slices', () => {
    let a = sorted(get(view), W, H);
    img(
      raster('sorted', W, H, (b) => b.set(a)),
      0,
      0,
    );
  });
  let start = 720 * (-0.31 + S(0.091, 0.841, u) * 2.16);
  let a = get(view),
    q = get(lines);
  let visible = raster('mix', 1280, 720, (b, w, h) => {
    for (let y = 0, i = 0; y < h; y++) {
      let d = start - y + range(floor(y / 4) + 79, -59, 53);
      let weight = S(-75, 62, d) * S(478, 244, d);
      for (let x = 0; x < w; x++, i += 4) {
        for (let k = i; k < i + 3; k++) b[k] = L(a[k], q[k] * 1.27, weight);
        b[i + 3] = 255;
      }
    }
  });
  plate(visible, 1 + 0.07 * u);
  glow(965, 411, 176, 3, '#15dfed', 0.11 + 0.17 * sin(t * 6));
  vignette(0.36);
}
function moire({ u, t }) {
  board();
  let theta = 0.026 + 0.123 * S(0.094, 0.68, u) - 0.082 * S(0.67, 0.99, u);
  let a = cos(theta),
    b = sin(theta),
    z = 18 * sin(t * 1.13);
  let sw = 998,
    sh = 474;
  let print = raster('screens', sw, sh, (d, w, h) => {
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        let m = (((x - 502) * 0.42 + (y - 240) * 0.907) * T) / 7;
        let r =
          (((x - 502) * (0.42 * a + 0.907 * b) + (y - 240) * (0.907 * a - 0.42 * b) + z) * T) / 7.247;
        let v = (0.535 + 0.463 * cos(m)) * (0.535 + 0.463 * cos(r));
        d[i] = 17 + 319 * v;
        d[i + 1] = 38 + 305 * v;
        d[i + 2] = 55 + 194 * v;
        d[i + 3] = 255;
      }
  });
  save();
  shadow('#040e16aa', 34, 8, 21);
  rect(96, 74, 1088, 572, '#152328', 22);
  end();
  rect(96, 74, 1088, 572, brass(84, 51, 1155, 619), 22, ink, 3);
  rect(107, 85, 1066, 550, ink, 14, '#fcce71', 1.7);
  img(print, 141, 123);
  for (let x of [122, 1158])
    for (let y of [101, 618]) {
      dot(x, y, 9, steel(x - 7, y - 4, x + 7, y + 8));
      seg(x - 6, y + 3, x + 6, y - 3, ink, 3);
    }
  save(640, 360, theta);
  rect(
    -519,
    -251,
    1038,
    502,
    grad(-401, -189, 360, 179, '#fffbe23d', '#ffffff01', '#3ddaca0e'),
    9,
    cream,
    2,
  );
  for (let i = -15; i <= 15; i++) seg(i * 28, -251, i * 28, i % 5 ? -239 : -225, sun, 2);
  dot(0, -271, 12, orange, ink, 3);
  end();
  vignette(0.42);
}

function whale(phase) {
  let f = (phase * T) / 6,
    wave = sin(f);
  let y = 212 + 67 * wave;
  fill(grad(81, 24, 208, 431, '#9ce9e1', '#42c5c1', '#0d7b91'));
  for (let j = 0; j < 23; j++) {
    let x = hash(j + 98) * 1300 - 50;
    paint([x, 0, x + hash(78 - j) * 96, 0, x - 283, 441, x - 358, 441], '#fffce71d');
  }
  for (let j = 0; j < 64; j++) {
    let x = hash(477 - j) * 1104;
    dot(x, hash(j) * 420, 1 + 5 * hash(811 - j), '#48c8d2', cream, 1.4);
  }
  save(0, 9 * cos(f));
  let top = trace((v) =>
    bez(
      [
        [121, 201],
        [211, 1],
        [537, 150],
        [661, 166],
      ],
      v,
    ),
  );
  let endOfBack = trace((v) =>
    bez(
      [
        [661, 166],
        [769, 207],
        [807, y + 6],
        [854, y - 14],
      ],
      v,
    ),
  );
  let under = trace((v) =>
    bez(
      [
        [854, y + 14],
        [787, y + 43],
        [656, 272],
        [486, 303],
      ],
      v,
    ),
  );
  let chin = trace((v) =>
    bez(
      [
        [486, 303],
        [213, 364],
        [84, 269],
        [121, 201],
      ],
      v,
    ),
  );
  let shape = paint(
    [...top, ...endOfBack, ...under, ...chin],
    grad(182, 144, 183, 315, '#17223d', '#07476c', '#287ea1'),
    ink,
    4,
  );
  save();
  clip(shape);
  paint('M78 169Q211 330 657 236L629 433L69 361Z', cream);
  for (let j = 0; j < 13; j++)
    line(
      trace((v) =>
        bez(
          [
            [121, 206],
            [219, 311 + j * 5],
            [365, 303 + j * 6],
            [543, 251 + j * 4],
          ],
          v,
        ),
      ),
      '#2277899c',
      2.45,
    );
  for (let j = 0; j < 96; j++)
    dot(140 + hash(456 - j) * 486, 112 + hash(j) * 93, 1 + hash(77 - j) * 3, '#eafff68f');
  end();
  save(849, y, -0.29 + 0.29 * cos(f), 0.832);
  paint('M-27 -2Q42 -21 136 -102Q147 -49 55 -3Q134 42 124 95Q63 32 -21 13Z', '#112640', ink, 4);
  line([3, 0, 51, -12, 106, -73], '#5da8b8', 3);
  end();
  dot(262, 221, 10, cream);
  dot(259, 221, 5, ink);
  save(428, 249, 0.18 * wave);
  paint('M-16 0 Q77 159 212 119 Q114 42 67 -2', '#14324c', ink, 3);
  line('M-2 5Q78 141 202 116', cream, 5);
  end();
  end();
}
function marine({ u, n }) {
  let phase = floor(3 * u + 29 * u * u),
    selected = phase % 6;
  // Capture six exposures at twice the delivery width. Reconstruct the bars
  // using only the registered slits to avoid darkening the entire frame.
  let slit = layer(
    'interlaced',
    () => {
      for (let j = 0; j < 6; j++) {
        let plate = off(2208, 420, (c) => {
          c.scale(2, 1);
          whale(j);
        });
        for (let x = j * 2; x < 2208; x += 12) img(plate, x, 0, 2, 420, x, 0, 2, 420);
      }
    },
    2208,
    420,
  );
  board();
  mat(53, 56, 1174, 605, '#f4eac8');
  type('CETACEA', 87, 130, 58, ink, 'serif', 700);
  type('FIELD  STUDY   /   0' + (selected + 1), 1195, 127, 26, ink, 'mono', 600, 'right');
  rect(84, 153, 1112, 428, ink);
  let unmasked = layer(
    'pose' + selected,
    () => {
      let raw = get(slit);
      img(
        raster('exposure' + selected, 1104, 420, (d, w, h) => {
          for (let y = 0, i = 0; y < h; y++)
            for (let x = 0; x < w; x++, i += 4) {
              let m = rem(x - selected, 6),
                l = clamp(x - m, selected, w - 6 + selected);
              let p = (2 * w * y + 2 * l) * 4,
                q = (2 * w * y + 2 * min(w - 6 + selected, x + (6 - m))) * 4;
              for (let j = 0; j < 3; j++)
                d[i + j] = L(raw[p + 4 + j], raw[q + j], m / 6) * (m ? 0.83 : 1);
              d[i + 3] = 255;
            }
        }),
        0,
        0,
      );
    },
    1104,
    420,
  );
  img(unmasked, 88, 157);
  type('BALAENOPTERA', 91, 629, 22, ink, 'mono', 700);
  seg(421, 615, 1178, 615, ink, 3);
  for (let j = 0; j < 6; j++) dot(426 + j * 150, 615, 7, cream, ink, 3);
  rect(410 + selected * 150, 596, 32, 39, orange, 5, ink, 2);
  texture(0.47);
  vignette(0.42);
}
module.exports = { 182: perfume, 183: dots, 184: streak, 185: moire, 186: marine, sorted, boardPattern };
