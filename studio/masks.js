'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  floor,
  round,
  T,
  W,
  H,
  L,
  ramp,
  S,
  pulse,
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
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, brass, steel, dust, bird } = require('./art');
const { raster, get, rnd, field, map } = require('./pixel');
const paper = '#fce8bc',
  ink = '#083340',
  scarlet = '#d44020',
  honey = '#ffbe57';
const plateCenter = 687;
function shutter({ assets, t, u }) {
  const k = S(0.07, 0.59, u) * 0.45 + S(0.412, 0.874, u) * 0.55;
  const half = 15 + 678 * k,
    light = pulse(0.437, 0.067, u);
  plate(assets.camera, 1.019 + 0.011 * u);
  mode('screen', () => {
    glow(620, 294, 265, 38, '#ffb855', 0.58 * light, -0.6);
    glow(620, 294, 89, 92, '#ffca69', light);
    glow(746, 394, 71, 72, '#a786da', 0.29 * light);
    let x = 141 + 987 * ramp(0.416, 0.874, u);
    glow(x, 102, 41, 169, '#ffdc8a', pulse(0.676, 0.135, u), 0.26);
  });
  for (let s of [-1, 1]) {
    save(plateCenter + s * half, 0, 0, s, 1);
    shadow('#080a0ac9', 19, -9, 0);
    rect(0, 0, 744, H, grad(0, 0, 0, H, '#182431', '#080d16', '#151d2a'));
    shadow('#0000', 0, 0, 0);
    for (let x = 100; x < 700; x += 9) seg(x, 0, x, H, '#f3f6ff0b', 2);
    rect(0, 0, 9, H, brass(2, 0, 9, 0));
    for (let i = 0; i < 121; i++)
      seg(
        12,
        6 * i,
        i % 20 ? (i % 5 ? 23 : 33) : 53,
        6 * i,
        i % 5 ? '#9aafbc' : '#f6bb68',
        i % 20 ? 1 : 2,
      );
    paint([7, 360, 67, 351, 67, 369], honey);
    end();
  }
  dust(t, 30, 0.19);
  vignette(0.36);
}
function woodcut() {
  fill('#fce9c3');
  rect(68, 42, 1144, 636, ink);
  rect(73, 47, 1134, 626, paper);
  rect(82, 56, 1116, 608, '#246777');
  save();
  clip([86, 60, 1194, 60, 1194, 660, 86, 660]);
  for (let i = 0; i < 101; i++) {
    let y = 60 + i * 3.3;
    line(
      trace((a) => [71 + 1150 * a, y - 4 * sin(8 * a) + 5 * noise(a * 18, i)], 105),
      tint('#ffdeb4', 0.15 + i * 0.008),
      2.5,
    );
  }
  dot(879, 251, 156, '#ec5c30');
  for (let i = 0; i < 34; i++) {
    let y = 110 + i * 8;
    seg(909 - (i % 4) * 40, y, 1154, y, '#ffb46661', range(i + 24, 2, 6));
  }
  for (let i = 0; i < 9; i++)
    bird(650 + i * 41, 143 + 30 * sin(i * 2) + i * 3, 1.1 - i * 0.064, i + 2, '#0d3039');
  for (let j = 0; j < 3; j++) {
    let q = trace((a) => [81 + a * 1130, 304 + j * 38 + (fb(5 * a, 34 + j * 137) - 0.5) * 161], 100);
    paint([...q, [1220, 520], [50, 520]], ['#bbb182', '#428085', ink][j]);
    line(q, paper, 3);
  }
  rect(81, 403, 1120, 260, ink);
  for (let i = 0; i < 26; i++) {
    const h = 397 + i * 11;
    let q = trace(
      (v) => [
        80 + v * 1130,
        h + sin(22 * v + i * 0.34) * 10 + sin(v * 42 + i * 0.17) * 3 + 14 * noise(29 * v, 15 + i),
      ],
      240,
    );
    line(q, i % 4 ? '#419196' : '#ffc891', i % 4 ? 6 : 4);
    for (let j = i % 8; j < 235; j += 11)
      line(q.slice(j, j + 5), j < 190 && j > 145 ? '#ffdf96' : paper, 1.9);
  }
  line([551, 514, 551, 103], ink, 12);
  line([554, 507, 554, 103], paper, 2.8);
  line([304, 495, 551, 114, 762, 449], ink, 3.5);
  paint('M536 127 Q399 178 311 419 Q405 381 540 421Z', paper, ink, 6);
  paint('M564 157 Q708 244 758 417 L567 389Z', '#f8d28a', ink, 6);
  each(8, (i) => {
    let r = (i + 1) / 9;
    line([543, 137 + r * 277, 357 + 179 * (1 - r) ** 1.74, 133 + 270 * r], '#ae653b', 3);
    line([566, 165 + r * 222, 569 + r * 167, 171 + 244 * r], '#7d452d', 2);
  });
  paint([547, 101, 455, 95, 474, 111, 438, 117, 548, 128], scarlet);
  paint('M268 479 Q502 511 808 446 L719 528 Q562 551 343 539Z', ink, paper, 5);
  line('M325 502 Q508 532 775 475', scarlet, 13);
  line('M393 531 Q618 547 728 500', paper, 2.3);
  for (let i = 0; i < 41; i++) {
    let y = 552 + i * 2.5,
      x = 450 + sin(i * 3) * 94;
    seg(x, y, x + 218 * hash(i + 112), y, '#fcce88', 2);
  }
  end();
  texture(0.83, 76);
}
function develop({ u }) {
  const w = 1280,
    h = 720;
  let surface = map(
    'handmade',
    w,
    h,
    (x, y) =>
      0.58 * field(x / 134, y / 94, 112, 5) +
      0.185 * field(x / 22 + 0.2 * y, y / 4, 13, 2) +
      0.148 * rnd(x, y) +
      0.27 * (1 - x / W) +
      0.084 * sin(x * 0.015 + y * 0.013),
  );
  const raw = layer('edition', woodcut),
    inked = get(raw);
  const p = 0.1 + 0.995 * ramp(0.052, 0.968, u);
  let im = raster('develop', w, h, (out, w, h) => {
    for (let i = 0, j = 0; i < w * h; i++, j += 4) {
      let l = surface[i],
        f = S(1.055, 1.16, p + l);
      let d = (l - 0.65) * 34 + (rnd(i, 15) - 0.5) * 23;
      out[j] = L(246 + d, inked[j], f);
      out[j + 1] = L(224 + d, inked[j + 1], f);
      out[j + 2] = L(185 + d, inked[j + 2], f);
      out[j + 3] = 255;
    }
  });
  img(im, 0, 0);
  vignette(0.21);
}
function leaf(x, y, a, s = 1) {
  save(x, y, a, s);
  paint('M0 0 Q97 -113 228 -8 Q142 71 0 0Z', grad(0, -56, 10, 42, '#326348', '#074638', '#0d322b'));
  line('M2 0 Q88 -31 221 -9', '#d4d571', 2.6);
  for (let j = 1; j < 12; j++) {
    let x = 17 * j,
      y = -12 * sin((Math.PI * x) / 228) - x * 0.038;
    for (let z of [-1, 1]) line([x, y, x + 18, y + z * 29 * sin((PI * j) / 12)], '#8ea760', 1.1);
  }
  end();
}
function fruit() {
  save(719, 357, -PI / 2);
  dot(0, 0, 307, '#ee5c04', '#af460d', 2);
  for (let j = 0; j < 7541; j++) {
    let a = j * 2.39996,
      r = range(j + 421, 280, 306);
    dot(r * cos(a), r * sin(a), range(622 - j, 0.56, 2.31), j % 2 ? '#ae2f0c82' : '#ffd435c8');
  }
  dot(0, 0, 287, '#fff2b7');
  for (let j = 0; j < 12; j++) {
    save(0, 0, (j * PI) / 6);
    let q = [
      [19, 7],
      ...trace((v) => [278 * cos(0.017 + v * 0.492), 278 * sin(0.017 + v * 0.492)], 32),
      [19, 8],
    ];
    paint(q, grad(0, 0, 274, 42, '#ff9427', '#f16d06', j % 3 ? '#d44708' : '#b02d04'));
    clip(q);
    each(310, (i) => {
      let r = 37 + sqrt(hash(i + j * 321)) * 246,
        a = range(i + 667 * j, 0, PI / 6),
        b = range(j * 231 + i, 3.7, 10);
      save(r * cos(a), r * sin(a), a + 0.22 * sin(j + i));
      ellipse(
        0,
        0,
        2.59 * b,
        b,
        mix('#ed5410', '#ffc22e', hash(i + 424 + j * 55)),
        tint('#ffec9a', 0.5),
        1,
      );
      ellipse(-b * 0.5, -b * 0.5, b * 0.84, b * 0.16, '#fff6bca8');
      end();
    });
    if (j % 4 === 1) {
      ellipse(69, 16, 19, 8, '#fff6ce', '#edbe61', 2, 0.25);
      ellipse(71, 13, 11, 3, '#fff', null, 1, 0.28);
    }
    end();
  }
  paint(
    trace((v) => {
      let r = 21 + 5 * sin(v * T * 12);
      return [r * cos(v * T), r * sin(v * T)];
    }, 260),
    '#fff5d2',
  );
  end();
}
function citrus({ u }) {
  img(
    layer('herbarium', () => {
      fill(grad(119, 15, 1280, H, '#f6efce', '#fce8b4'));
      leaf(1090, 344, 1.42, 0.91);
      leaf(1090, 362, -0.9, 0.93);
      leaf(1091, 363, -0.2, 0.78);
      line('M1124 624 Q1036 351 1151 216', '#3c5628', 5);
      type('Citrus', 72, 218, 92, ink, 'serif', 600);
      type('sinensis', 74, 282, 70, ink, 'serif', 400);
      seg(81, 319, 306, 319, '#c35124', 2);
      type('甜  橙', 81, 374, 34, '#9d3e1b', 'serif', 700);
      type('PL.   XII', 82, 427, 22, ink, 'mono', 500);
      leaf(38, 638, -0.68, 1.33);
      leaf(40, 640, -1.36, 0.86);
      leaf(39, 645, -0.06, 0.82);
      texture(0.48);
    }),
    0,
    0,
  );
  let k = S(0.033, 0.855, u);
  save();
  if (k < 1)
    clip([[719, 357], ...trace((v) => [719 + 361 * sin(v * T * k), 357 - 361 * cos(v * T * k)], 190)]);
  shadow('#77260444', 14, 2, 13);
  img(layer('orange', fruit), 0, 0);
  end();
  if (k > 0.001 && k < 0.997) {
    let x = 719 + 303 * sin(T * k),
      y = 357 - 303 * cos(T * k);
    seg(719, 357, x, y, '#fff6c7', 4);
    glow(x, y, 27, 27, '#fffce9', 0.8);
  }
  vignette(0.2);
}
module.exports = { 29: shutter, 30: develop, 31: citrus, woodcut, fruit, leaf };

function gear(x, y, r, z, a, material = 0) {
  const f = material ? steel : brass;
  save(x, y, a);
  const border = [];
  for (let j = 0; j < z; j++) {
    for (let [k, d] of [
      [-0.5, -5],
      [-0.32, -5],
      [-0.19, 6],
      [0.19, 6],
      [0.32, -5],
      [0.5, -5],
    ]) {
      let b = ((j + k) * T) / z;
      border.push([(r + d) * cos(b), (r + d) * sin(b)]);
    }
  }
  paint(border, f(-r, -r, 0.6 * r, 0.9 * r), '#231618', 2);
  dot(0, 0, r - 12, '#1a1a24', '#fff7c2', 1.8);
  for (let i = 0; i < 6; i++) {
    save(0, 0, (T * i) / 6);
    paint(
      [0, -r * 0.14, r - 13, -r * 0.064, r - 13, r * 0.064, 0, r * 0.14],
      f(0, -0.12 * r, 2, 0.12 * r),
    );
    end();
  }
  dot(0, 0, 0.31 * r, f(-r * 0.2, 0, 0.28 * r, 0));
  dot(0, 0, 0.18 * r, '#481a2b', '#fff8b7', 2);
  dot(-4, -4, 0.074 * r, '#ec6149');
  dot(-3, -6, 2.6, '#fff8dd');
  end();
}
function screw(x, y, r, a) {
  save(x, y, a);
  dot(0, 0, r + 4, '#090d12', '#ffefba', 1);
  dot(0, 0, r, steel(-r, -r, r * 0.36, r), '#c1aea1', 3);
  for (let j = 0; j < 11; j++) dot(0, 0, r * (1 - j * 0.059), null, '#18223062', 0.58);
  rect(-r + 1, -r * 0.096, 2 * r - 2, r * 0.203, '#161723', 2);
  seg(-r + 4, r * 0.11, r - 4, r * 0.11, '#fbf0ce', 2);
  end();
}
function clockwork(t) {
  fill(grad(0, 0, W, H, '#122031', '#0a101b', '#5e301c'));
  dot(614, 354, 507, brass(31, -32, 1098, 252), '#efe2b4', 4);
  dot(614, 354, 474, '#101521', '#191416', 14);
  each(120, (j) => {
    save(614, 354, (j * PI) / 60);
    seg(443, 0, j % 5 ? 454 : 470, 0, '#e8c991', j % 5 ? 2 : 5);
    end();
  });
  dot(614, 354, 424, steel(173, 62, 926, 447));
  dot(614, 354, 392, '#252633', '#efb462', 9);
  gear(563, 210, 121, 40, -t * 0.62);
  gear(349, 324, 123, 41, (t * 0.62 * 40) / 41 + 0.06);
  gear(493, 501, 108, 36, (-t * 0.62 * 40) / 36, 1);
  gear(666, 486, 65, 22, (t * 0.62 * 40) / 22);
  gear(687, 344, 77, 26, (-t * 0.62 * 40) / 26 + 0.05, 1);
  gear(814, 178, 82, 27, (t * 0.62 * 40) / 27 + 0.06);
  gear(860, 565, 113, 38, (t * 0.62 * 40) / 38);
  for (let [x, y, a] of [
    [212, 267, -0.33],
    [553, 291, 0.21],
    [756, 376, -0.23],
    [303, 560, -0.29],
  ]) {
    save(x, y, a);
    paint('M-11 -52 H141 Q195 0 142 56 H-7 Q-61 2 -11 -52Z', brass(0, -70, 18, 83), '#ffeca7', 1);
    screw(4, 2, 22, 0.36);
    end();
  }
  screw(891, 346, 42, -0.61);
}
function loupe({ t, u }) {
  const raw = off(W, H, () => clockwork(t));
  img(raw, 0, 0);
  fill('#03102794');
  let a = S(0.114, 0.393, u),
    b = S(0.419, 0.696, u),
    x = 348 + 218 * a + 325 * b,
    y = 321 - 111 * a + 136 * b,
    r = 158 + 12 * b;
  const m = 1.74;
  save(x, y);
  save(0, 0, 0.73);
  rect(r, -22, 375, 44, brass(0, -22, 0, 24), 11, '#622b19', 3);
  rect(r + 54, -28, 316, 56, grad(0, -30, 0, 30, '#271517', '#a65d2d', '#431f1d', '#120a19'), 12);
  for (let i = 1; i < 5; i++) rect(r + 44 + i * 12, -31, 5, 62, '#efbb68', 1);
  end();
  save();
  shadow('#08020d9f', 30, 8, 14);
  dot(0, 0, r + 25, brass(-r, -0.4 * r, r, 0.7 * r), '#ffeebb', 2);
  end();
  ctx().clip(dot(0, 0, r, '#123', '#171015', 9));
  img(raw, x - r / m, y - r / m, (2 * r) / m, (2 * r) / m, -r, -r, r * 2, r * 2);
  dot(0, 0, r, radial(0, 0, r, '#d9ffff00', [0.7, '#d9ffff00'], '#12172b9a'));
  arc(0, 0, r - 9, 3.84, 4.74, '#f3fbffaf', 5);
  arc(0, 0, r - 7, 0.35, 0.86, '#ffe4afde', 3);
  end();
  vignette(0.41);
}
function slide({ assets, u }) {
  const k = 0.16 + 0.693 * (S(0.073, 0.467, u) - S(0.552, 0.946, u)),
    x = round(k * 1280);
  let room = layer('ungraded', () => plate(assets.room, 1.014));
  function grade(warm) {
    return layer(warm ? 'warm' : 'cool', (c) => {
      let data = c.createImageData(W, H),
        out = data.data,
        d = get(room);
      for (let i = 0; i < d.length; i += 4) {
        let r = d[i],
          g = d[i + 1],
          b = d[i + 2],
          l = r * 0.28 + g * 0.61 + b * 0.11;
        if (warm) {
          out[i] = r * 1.095 + 10;
          out[i + 1] = g * 1.027 + 1;
          out[i + 2] = b * 0.86 + 6;
        } else {
          out[i] = 0.56 * r + 0.125 * l;
          out[i + 1] = g * 0.81 + l * 0.22 + 6;
          out[i + 2] = b * 0.75 + l * 0.59 + 13;
        }
        out[i + 3] = 255;
      }
      c.putImageData(data, 0, 0);
    });
  }
  img(grade(true), 0, 0);
  img(grade(false), 0, 0, x, H, 0, 0, x, H);
  vignette(0.28);
  save();
  shadow('#080d19c4', 9, 1, 2);
  seg(x, 0, x, H, '#ffffef', 4);
  dot(x, 351, 37, '#fffae9');
  end();
  for (let z of [-1, 1]) line([x + z * 7, 338, x + z * 19, 351, x + z * 7, 364], ink, 4);
}
function moth() {
  save(640, 346);
  const copper = () =>
    grad(-43, -93, 338, 124, '#913920', '#fed382', '#a54c23', '#ffd387', '#b2441d', '#ec9b46');
  for (let z of [-1, 1]) {
    save(0, 0, 0, z, 1);
    const lower =
      'M21 -14 C171 -40 276 11 301 122 C338 242 380 257 345 293 C302 237 251 234 157 215 Q50 196 21 -14Z';
    paint(lower, copper(), '#f9c66c', 3);
    save();
    clip(lower);
    for (let j = 0; j < 15; j++) {
      let p = trace(
        (v) =>
          bez(
            [
              [8, 8],
              [55 + j * 11, 70],
              [307 - 10 * j, 57 + j * 15],
              [358 - j * 18, 305 - j * 2],
            ],
            v,
          ),
        55,
      );
      line(p, '#4f1f24', 2.6);
    }
    ellipse(161, 129, 48, 31, '#5a1e24', '#ef9c54', 7, 0.75);
    ellipse(155, 125, 24, 15, '#ffd27e', null, 1, 0.66);
    end();
    const upper = 'M18 21 Q26 -133 445 -267 C402 -139 454 -15 174 46 Q94 70 18 21Z';
    paint(upper, copper(), '#ffdf9f', 3);
    save();
    clip(upper);
    for (let j = 0; j < 19; j++) {
      let q = [
        [8, 27],
        [95, -117 + j * 10],
        [315, -185 + j * 18],
        [464, -269 + j * 28],
      ];
      line(
        trace((v) => bez(q, v), 81),
        '#692720',
        j % 4 ? 1.6 : 6,
      );
    }
    line('M32 13 Q186 -128 439 -254 M30 24 Q338 -9 427 -211', '#ffeaaa', 3);
    ellipse(258, -83, 91, 49, '#782522', '#ffce7a', 7, -0.58);
    ellipse(258, -83, 67, 32, '#241928', '#de7943', 8, -0.58);
    ellipse(257, -82, 34, 18, '#fcce71', null, 1, -0.58);
    dot(240, -94, 9, '#ffefa4');
    for (let j = 0; j < 16; j++) dot(79 + 20 * j, 36 - 184 * (j / 15) ** 3, 6, '#ffeba0');
    end();
    line('M0 -68 Q9 -181 129 -202', '#e8a55f', 3);
    for (let j = 0; j < 28; j++) {
      let a = 2 + j * 4;
      seg(a, -73 - sqrt(a) * 11, a + 5, -65 - sqrt(a) * 11, '#ffb754', 1.5);
    }
    end();
  }
  ellipse(0, 39, 24, 132, brass(-19, -10, 24, -6));
  for (let j = 0; j < 10; j++) arc(0, -9 + j * 16, 20 - j * 0.36, 0.1, PI, '#8c4429', 4, 6);
  ellipse(0, -35, 39, 63, brass(-43, -38, 29, -23));
  dot(0, -92, 21, '#eba657');
  end();
}
function ash({ t, u }) {
  fill(radial(648, 359, 725, '#172535', '#030919'));
  let raw = layer('moth', moth),
    d = get(raw),
    f = map(
      'etch',
      W,
      H,
      (x, y) =>
        (0.556 * x) / W + 0.336 * (1 - y / H) + 0.291 * field(x / 84, y / 86, 33) + 0.057 * rnd(x, y),
    );
  const cut = 0.189 + 0.927 * ramp(0.04, 0.974, u);
  let edge = [];
  let v = raster('etched', W, H, (dst, w, h) => {
    for (let i = 0, j = 0; i < w * h; i++, j += 4) {
      if (!d[j + 3]) continue;
      let b = f[i] - cut;
      if (b < -0.002) {
        if (b > -0.076 && rnd(i, 781) < 0.019) edge.push(i);
        continue;
      }
      let p = S(0.052, 0.011, b);
      dst[j] = d[j] + 148 * p;
      dst[j + 1] = d[j + 1] + 123 * p;
      dst[j + 2] = d[j + 2] + 31 * p;
      dst[j + 3] = d[j + 3];
    }
  });
  img(v, 0, 0);
  mode('screen', () => {
    for (let i of edge) {
      let age = (cut - f[i]) / 0.076,
        dx = age * (32 + hash(i) * 118);
      let x = (i % W) - dx * 0.63 + 11 * sin(t * 5 + i),
        y = floor(i / W) - dx * 0.81;
      let c = i % 3 ? '#ffb538' : '#ff4622';
      if (i % 3 === 0) glow(x, y, 27, 24, c, 0.22 * (1 - age));
      seg(x, y, x + 2 + 5 * hash(i), y + 5, tint(c, 1 - age), 1 + hash(i * 3) * 2);
    }
  });
  dust(t, 97, 0.4, '#ffa04c');
  texture(0.37);
  vignette(0.45);
}
Object.assign(module.exports, { 32: loupe, 33: slide, 34: ash, moth, gear, screw, clockwork });
