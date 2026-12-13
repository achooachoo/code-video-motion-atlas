'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  max,
  pow,
  hypot,
  atan2,
  round,
  T,
  W,
  clamp,
  L,
  S,
  pulse,
  rem,
  hash,
  range,
  each,
  tint,
  mix,
  layer,
  save,
  end,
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
  polygon,
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { get, value, raster } = require('./pixel');
const { wood, plate, steel, brass, pine, dust, ground, ridge, flick, reflection } = require('./art');
const { velvet } = require('./weather');
const ivory = '#ffffdf',
  ink = '#0a1323';
function bolt(x, y, a, s = 1) {
  save(x, y, a, s);
  dot(0, 0, 15, radial(-7, -7, 21, '#e5edf0', '#758897', '#11232f'), ink, 3);
  seg(-9, 0, 9, 0, '#141f2a', 4);
  end();
}
function highlight({ t, u }) {
  img(
    layer('console', () => {
      fill(grad(111, 23, 1261, 593, '#354753', '#171f28', '#0a1724'));
      for (let x of [56, 1217]) for (let y of [54, 663]) bolt(x, y, x + y);
      for (let i = 0; i < 2; i++) {
        rect(137 + i * 45, 159, 39, 351, '#081423', 4);
        for (let j = 0; j < 19; j++) {
          let col = j < 2 ? '#ef3c28' : j < 6 ? '#efc239' : '#0dd79c';
          rect(141 + i * 45, 165 + j * 18, 31, 13, mix('#112129', col, j < 6 - i ? 0.16 : 0.82), 2);
        }
      }
      type('L', 150, 542, 18, ivory, 'mono');
      type('R', 197, 542, 18, ivory, 'mono');
      for (let a = 0; a <= 60; a++) {
        let A = 2.33 + (a * 4.764) / 60,
          w = a % 6 ? 268 : 282;
        seg(
          724 + 253 * cos(A),
          341 + 253 * sin(A),
          724 + w * cos(A),
          341 + w * sin(A),
          ivory,
          a % 6 ? 1.8 : 4,
        );
        if (a % 6 === 0) center(a / 6, 724 + 307 * cos(A), 341 + 305 * sin(A), 22, ivory, 'mono', 700);
      }
      center('M A S T E R', 722, 640, 27, ivory, 'sans', 600);
      save(724, 341);
      shadow('#000000af', 33, 19, 24);
      dot(0, 0, 247, '#0b1117', '#3f4949', 5);
      end();
      save(724, 341);
      dot(0, 0, 231, brass(-187, -166, 190, 202));
      each(175, (j) => {
        let a = (T * j) / 175;
        seg(
          cos(a) * 198,
          sin(a) * 198,
          cos(a) * 230,
          sin(a) * 230,
          j % 3 ? '#32150696' : '#fff5bf75',
          3.1,
        );
      });
      dot(0, 0, 205, grad(-147, -199, 93, 229, '#eca653', '#a05420', '#ffb457', '#603313'), '#5c341c', 2);
      for (let j = 3; j < 199; j += 2.61) dot(0, 0, j, null, '#5724126e', 1.07);
      for (let a of [0.973, 4.11])
        for (let i = 0; i < 96; i++) {
          let q = a + i * 0.009;
          paint(
            [0, 0, 204 * cos(q), 204 * sin(q), 204 * cos(q + 0.01), 204 * sin(q + 0.01)],
            tint(ivory, pulse(48, 23, i) * 0.33),
          );
        }
      seg(76, -112, 120, -178, '#3e2119', 21);
      seg(76, -112, 120, -178, '#fff8ce', 11);
      end();
      texture(0.5, 37);
    }),
    0,
    0,
  );
  let k = -460 + 955 * S(0.064, 0.923, u);
  save(724, 341);
  clip(dot(0, 0, 232, null));
  mode('screen', () => {
    for (let r of [231, 203]) {
      save(r === 231 ? k + 29 : k, 0, -0.33);
      rect(
        -210,
        -370,
        420,
        740,
        grad(
          -195,
          0,
          195,
          0,
          '#ffd86d00',
          [0.359, '#ffdb8a33'],
          [0.5, r === 231 ? '#ffe17ec4' : '#ffecb7b7'],
          [0.59, '#ffeebe75'],
          '#ffcb7600',
        ),
      );
      end();
      if (r === 231) clip(dot(0, 0, 203, null));
    }
  });
  end();
  if (abs(k) < 287) {
    let x = clamp(k, -235, 235),
      y = sqrt(max(0, 235 ** 2 - x * x)),
      d = S(286, 212, abs(k));
    glow(724 + x, 341 + y, 62, 37, '#ffe8a9', d * 0.7);
    flick(724 + x, 341 + y, d * 33, '#ffffe6');
  }
  vignette(0.48);
}
function contact({ t, u }) {
  let dist = 326 * sin(t * 1.21 - 1.5),
    x = 640 + dist,
    y = 145 - 0.00057 * dist * dist,
    r = 128;
  let lift = 144 * S(0.282, 0.485, u) * S(0.88, 0.675, u),
    cy = 571 - r - lift;
  fill(grad(0, 0, 0, 720, '#1b3751', '#677a80', '#e4bd88'));
  rect(0, 458, 1280, 262, grad(0, 458, 0, 720, '#dcb888', '#b79978', '#f6daa6'));
  glow(x, y + 280, 675, 425, '#ffca72', 0.44);
  save(x, y, atan2(-dist, 571 - y) * -1);
  seg(0, -221, 0, -32, ink, 18);
  rect(-32, -62, 64, 68, ink, 13);
  paint([-32, -28, -81, 25, 81, 25, 32, -28], brass(-74, 12, 77, -5));
  ellipse(0, 26, 80, 13, ivory);
  glow(0, 36, 123, 64, '#ffe1a6', 0.73);
  paint([-76, 34, 76, 34, 431, 589, -431, 589], grad(0, 27, 0, 555, '#ffefb541', '#ffec9c00'));
  end();
  let p = clamp((571 - y) / (cy - y), 1.23, 2.92),
    sx = 640 - dist * (p - 1);
  let blur = 10 + lift * 0.27;
  blurred(blur, () =>
    ellipse(
      sx,
      574,
      r * p * (1 + 0.51 * abs(dist / 346)),
      43 + lift * 0.11,
      tint('#182239', 0.42 - lift * 0.0015),
    ),
  );
  ground(640, 574, r + 5, 32, 0.96 * S(162, 0, lift));
  dot(640, cy, r, radial(640 + dist * 0.216, cy - 78, 244, '#ffdc98', '#d95724', '#621e25', '#371622'));
  arc(640, cy, 123, 0.91, 2.41, '#ffc4717a', 4);
  texture(0.57, 41);
  vignette(0.43);
}
function brick() {
  return layer('brick', () => {
    fill('#050e20');
    for (let j = 0; j < 13; j++)
      for (let k = 0; k < 10; k++) {
        let i = 70 * j + k,
          x = 158 * k - (j % 2) * 79,
          y = j * 61;
        rect(x, y, 154, 56, mix('#161529', '#3a2135', hash(i)), 5);
        seg(x + 5, y + 2, x + 149, y + 3, '#b28c8750', 1.7);
      }
    for (let x of [186, 1092]) {
      seg(x, 0, x, 721, '#08101c', 21);
      for (let j = 0; j < 7; j++) rect(x - 15, 16 + j * 115, 30, 14, steel(x - 11, 0, x + 8, 0), 3);
    }
    texture(0.78, 57);
  });
}
function neon({ t }) {
  img(brick(), 0, 0);
  let tubes = ['#cfff66', '#ff2916', '#0ff5f4', '#ff9f11'];
  let paths = [
    [
      'M527 249 H753 M545 240 V163 H735 V240 M508 154 L640 79 L773 154Z M640 51 V74',
      'M600 211 Q631 157 678 210',
    ],
    ['M560 280 L523 459 M720 280 L757 459 M554 327 L714 280 M548 396 L723 338 M549 452 L735 395'],
    [
      'M439 527 L469 478 H811 L841 527 Z',
      'M326 570 q38 -28 78 0 t78 0 t78 0 t78 0 t78 0 t78 0 t78 0 t78 0 M419 624 q37 -28 74 0 t74 0 t74 0 t74 0 t74 0 t74 0',
    ],
    [
      'M482 175 L341 144 M480 201 L299 201 M482 225 L351 265 M799 175 L940 144 M800 201 L980 201 M801 225 L935 265',
    ],
  ];
  paths.forEach((group, j) => {
    let q = t - [0.32, 1.01, 1.59, 0.61][j],
      g =
        S(0, 0.234, q) *
        (1 - 0.83 * pulse(0.24, 0.042, q) - 0.54 * pulse(0.406, 0.041, q)) *
        (1 - 0.38 * pulse(3.38, 0.082, q));
    for (let p of group) {
      line(p, '#07091a', 24);
      line(p, '#687285', 10);
      if (g > 0.01) {
        mode('lighter', () => {
          for (let [size, k] of [
            [54, 0.28],
            [20, 0.52],
            [7, 0.94],
          ]) {
            save();
            shadow(tint(tubes[j], g), size, 0, 0);
            line(p, tint(tubes[j], k * g), 16);
            end();
          }
        });
        line(p, tint(tubes[j], g), 13);
        line(p, tint('#fffece', g), 5);
      }
    }
  });
  vignette(0.49);
}
function ghosts({ u, t, assets }) {
  plate(assets.coast, 1.17, 99 - u * 196, 28);
  fill('#24081737');
  const x = 239 - u * 57,
    y = 205 - 7 * u,
    tower = 786 - 1002 * u;
  const occ = S(53, 121, abs(tower - x));
  glow(x, y, 251, 214, '#ff8929', 0.71);
  dot(x, y, 31, '#fff6a7');
  reflection(t, 382, 252, x, '#ffbd6a', 0.224);
  save(tower, 0);
  paint([-136, 657, -60, 115, 60, 115, 136, 657], grad(-129, 0, 121, 0, '#793c29', '#251c20', '#0a1021'));
  rect(-78, 103, 156, 26, '#1a131e');
  rect(-67, 22, 134, 84, '#1c1d26');
  for (let j = -3; j <= 3; j++)
    rect(j * 18 - 5, 31, 11, 62, grad(0, 31, 0, 89, '#a18057', '#ffcf66', '#6b3c36'));
  paint([-101, 21, 0, -43, 101, 21], '#0c1420');
  for (let j = 0; j < 4; j++) rect(-10, 182 + 101 * j, 27, 51, '#080c15', 5);
  seg(-132, 617, -63, 136, '#df8e4c', 4);
  end();
  ridge(634, 93, 3, 725, '#101926');
  for (let j = 0; j < 12; j++) {
    let X = rem(j * 177 - 1030 * u, 1718) - 209;
    seg(X, 555, X, 730, '#0b111e', 24);
  }
  seg(0, 576, 1280, 576, '#09121e', 22);
  mode('screen', () => {
    glow(x, y, 373, 312, '#ffb14e', occ * 0.76);
    glow(x, y, 573, 13, '#ffd478', occ * 0.73);
    flick(x, y, 84, tint('#fff591', occ * 0.8), 0.33);
    for (let [k, r, c] of [
      [0.48, 52, '#fa3e24'],
      [0.87, 19, '#ebfc8a'],
      [1.43, 61, '#34c89b'],
      [1.78, 146, '#f25736'],
      [1.86, 86, '#ffb23e'],
    ]) {
      let X = x + (640 - x) * k,
        Y = y + (360 - y) * k;
      paint(polygon(X, Y, r, 6, 0.6 + 0.08 * t), tint(c, 0.106 * occ), tint(c, 0.32 * occ), 3.7);
      glow(X, Y, r * 0.89, r * 0.89, c, 0.168 * occ);
    }
    glow(-15, 368, 234, 646, '#ff582d', occ * 0.51);
  });
  vignette(0.36);
}

function ventilation({ t }) {
  img(
    layer('panel', () => {
      fill('#1a2536');
      rect(
        39,
        53,
        1202,
        614,
        grad(70, 20, 1183, 710, '#798d93', '#404f67', '#1c293b', '#596478'),
        34,
        '#b0c2c6',
        4,
      );
      for (let x of [86, 1194]) for (let y of [98, 623]) bolt(x, y, x + y);
      for (let x of [355, 925]) {
        dot(x, 337, 246, steel(x - 185, 150, x + 162, 558));
        dot(x, 337, 226, ink, '#000413', 6);
        for (let i = 0; i < 8; i++) {
          let a = (T * i) / 8;
          bolt(x + 236 * cos(a), 337 + 236 * sin(a), 2 * i, 0.56);
        }
      }
      for (let j = 0; j < 2; j++) {
        let x = 355 + j * 570;
        rect(x - 147, 596, 294, 52, ink, 7, '#809397', 2);
        center(j ? '180°   /   1⁄48 s' : '8°  /  1⁄1080 s', x, 623, 23, ivory, 'mono', 600);
      }
      texture(0.47);
    }),
    0,
    0,
  );
  let rotor = layer(
    'blades',
    () => {
      fill('#09131e');
      save(222, 222);
      for (let j = 0; j < 6; j++) {
        save(0, 0, (T * j) / 6);
        paint(
          'M-26 -14 C-78 -151 -14 -196 81 -183 Q133 -160 143 -134 C52 -121 11 -72 21 -13Z',
          grad(-24, -141, 126, -74, '#73899b', '#e2e7de', '#778fa1', '#3c5d76'),
          '#e2f7ff',
          2,
        );
        line('M-2 -23 Q-47 -152 77 -181', '#8c9da2', 4);
        line('M24 -109 Q65 -149 120 -153', '#d9571a', 11);
        line('M31 -94 Q65 -124 134 -140', '#ffbe51', 4);
        end();
      }
      end();
    },
    444,
    444,
  );
  let omega = 16.62;
  for (let j = 0; j < 2; j++) {
    let x = 355 + j * 570,
      samples = j ? 19 : 3;
    save(x, 337);
    clip(dot(0, 0, 217, null));
    for (let i = 0; i < samples; i++) {
      let time = t + ((i + 0.5) / samples - 0.5) / (j ? 48 : 1080);
      save(0, 0, time * omega, 1, 1, 1 / (i + 1));
      img(rotor, -222, -222);
      end();
    }
    dot(0, 0, 53, steel(-28, -68, 44, 57), ink, 4);
    bolt(0, 0, 1.9, 1.5);
    end();
  }
  vignette(0.29);
}
function footlights({ u, t }) {
  img(
    layer('footlights', () => {
      fill(grad(0, 0, 0, 720, '#0c1227', '#200e24', '#59263c'));
      rect(0, 581, 1280, 139, wood(0, 568, 0, 728));
      for (let j = -15; j < 16; j++) seg(640 + j * 51, 581, 640 + j * 124, 720, '#2d1526', 2);
      fill('#0f0b285e');
      velvet(0, 1);
      velvet(W, -1);
      rect(571, 0, 139, 39, steel(573, 0, 715, 0), 9);
      texture(0.41);
    }),
    0,
    0,
  );
  let x = 1048 - 815 * S(0.14, 0.83, u),
    y = 204 + 147 * S(0.17, 0.68, u) + 9 * cos(t * 1.63),
    r = 92;
  let mask = raster('volume', 640, 360, (d, w, h) => {
    for (let j = 17; j < h; j++)
      for (let i = 86; i < 559; i++) {
        let X = 2 * i - 640,
          Y = 2 * j - 35;
        let w = 19 + Y * 0.557,
          k = abs(X) / w;
        if (k > 1.1) continue;
        let dx = x - 640,
          dy = y - 35,
          s = hypot(X, Y),
          along = (dx * X + dy * Y) / s;
        let distance = abs(dx * Y - dy * X) / s;
        let block = S(r + 15, r - 12, distance) * S(along - 5, along + 10, s);
        let a = value(X / 51 + t * 0.7, Y / 37 + t * 0.4, 81);
        let density =
          (0.165 + 0.38 * (1 - Y / 700)) *
          (0.88 + 0.31 * a + 0.087 * sin((46 * X) / w)) *
          S(1.06, 0.85, k);
        let floor = 1 - ((Y - 583) / 38) ** 2 - (X / 351) ** 2;
        if (Y > 583 && floor < 0) continue;
        let q = 4 * (j * 640 + i);
        d[q] = 255;
        d[q + 1] = 211;
        d[q + 2] = 118;
        d[q + 3] = 255 * (density + (floor > 0 ? 0.41 : 0)) * (1 - 0.931 * block);
      }
  });
  mode('screen', () => img(mask, 0, 0, 1280, 720));
  glow(640, 39, 101, 66, ivory, 0.79);
  dust(t, 154, 0.69, ivory);
  seg(x, 0, x, y - r, '#f9e6c1a1', 2);
  save(x, y, t * 0.07);
  dot(0, 0, r, radial(-28, -52, 160, '#e5ac53', '#a25e2e', '#502939'), '#ffc55e', 3);
  for (let i = 0; i < 37; i++) {
    let a = hash(i + 452) * T,
      h = hash(i) * 76;
    dot(h * cos(a), h * sin(a), range(121 + i, 1, 9), '#6f382d80', '#fbc96072', 1);
  }
  paint('M-17 -80 A82 82 0 1 0 74 33 A71 71 0 0 1 -17 -80Z', '#ffe992');
  end();
  vignette(0.38);
}
function alpineVillage(assets) {
  return layer('alps', () => {
    plate(assets.lake);
    ridge(521, 103, 4, 667, '#325348', 72);
    ridge(602, 71, 9, 98, '#3d6551');
    for (let j = 0; j < 18; j++) {
      let x = hash(j + 56) * 1280,
        y = range(j - 99, 484, 627);
      pine(x, y, range(101 - j, 68, 181), '#0f3539');
    }
    for (let j = 0; j < 11; j++) {
      let x = 46 + 118 * j,
        y = 542 + hash(j * 799) * 87;
      save(x, y, 0, range(445 - j, 0.57, 1.062));
      rect(-67, -73, 95, 84, '#ffe1ab');
      rect(28, -73, 83, 84, '#925130');
      paint([-67, -73, -20, -118, 31, -73], '#fff1ce');
      paint([-20, -118, 58, -118, 128, -69, 29, -69], '#61271d');
      line([-79, -70, -21, -122, 37, -71], '#a3411b', 10);
      for (let k = 0; k < 5; k++) {
        rect(-56 + 33 * k, -57, 17, 22, ink);
        if (k !== 1) rect(-56 + 33 * k, -19, 17, 17, ink);
      }
      rect(-32, -27, 25, 38, '#64402b');
      end();
    }
    ridge(661, 53, 4, 17, '#2a493f', 28);
    texture(0.23);
  });
}
function refraction({ t, u, assets }) {
  const source = alpineVillage(assets);
  let x = 255 + 778 * S(0.041, 0.935, u),
    y = 360 - 13 * sin(u * PI),
    r = 238;
  img(source, 0, 0);
  ground(x + 63, 628, 291, 59, 0.81);
  glow(x - 83, 635, 154, 19, '#e3ffb9', 0.62);
  let data = get(source);
  let glass = raster('lens', 480, 480, (d, w, h) => {
    for (let j = 0, i = 0; j < h; j++)
      for (let k = 0; k < w; k++, i += 4) {
        let X = k - 240,
          Y = j - 240,
          z = hypot(X, Y) / r;
        if (z > 1) continue;
        let theta = Math.asin(z),
          deflection = 2 * (theta - Math.asin(z / 1.5));
        let q = (-1.37 * sin(deflection)) / max(z, 0.0001);
        let sx = clamp(round(x + X * q), 0, 1279),
          sy = clamp(round(y + Y * q), 0, 719),
          o = (sy * 1280 + sx) * 4;
        let edge = 0.045 + 0.89 * pow(1 - sqrt(max(0, 1 - z * z)), 3);
        d[i] = L(data[o], 185, edge);
        d[i + 1] = L(data[o + 1], 227, edge);
        d[i + 2] = L(data[o + 2] + 14, 243, edge);
        d[i + 3] = 255;
      }
  });
  img(glass, x - 240, y - 240);
  dot(x, y, r, null, '#d2fcffdf', 3);
  arc(x, y, r - 14, 3.67, 4.24, '#ffffffc3', 6);
  glow(x - 114, y - 143, 93, 46, '#ffffff', 0.41, -0.612);
  for (let i = 0; i < 3; i++)
    ellipse(x - 138 + 24 * i, y - 142 - 13 * i, 10, 21, '#f7ffff8c', null, 0, -0.59);
  arc(x, y, r - 9, 0.47, 1.166, '#fff4bbb6', 6);
  vignette(0.29);
}
module.exports = {
  125: highlight,
  126: contact,
  127: neon,
  128: ghosts,
  129: ventilation,
  130: footlights,
  131: refraction,
  brick,
  bolt,
  alpineVillage,
};
