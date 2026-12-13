'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  max,
  floor,
  pow,
  round,
  T,
  W,
  H,
  clamp,
  L,
  ramp,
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
  ctx,
  off,
  layer,
  save,
  end,
  fade,
  mode,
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
const {
  ridge,
  board,
  brass,
  steel,
  bird,
  dust,
  rays,
  reflection,
  skyline,
  lamp,
  ground,
  plate,
  flick,
} = require('./art');
const { beacon } = require('./cartography');
const { leaf } = require('./masks');
const { disc, arm } = require('./caption');
const { mackerel } = require('./atelier');

const ink = '#0a1c2d',
  paper = '#fff3d5',
  stripe = '#ce4022';
function stars(key = 'firmament') {
  return layer(key, () => {
    fill(grad(302, -22, 562, 552, '#050e20', '#16376f', '#4b5d92', '#faa97c'));
    for (let j = 0; j < 1635; j++) {
      let x = hash(j + 918) * W,
        y = hash(23 - j) * 567,
        r = range(2 * j, 0.12, 1.19);
      dot(x, y, r, tint('#ebfaff', 0.28 + 0.69 * hash(183 - j)));
      if (j % 161 === 0) flick(x, y, 7 + r, '#fff3db', 0.14);
    }
    for (let j = 0; j < 320; j++) {
      let x = range(j + 461, 0, 1275),
        y = 542 - 0.51 * x + range(j + 6, -138, 147);
      glow(
        x,
        y,
        range(j + 255, 32, 116),
        range(18 * j, 23, 71),
        j % 3 ? '#a45c89' : '#add6fd',
        0.073,
        -0.42,
      );
    }
    texture(0.28);
  });
}
function cape(t, night = false) {
  const k = night ? 'blue' : 'pink';
  img(
    layer('cliffs' + k, () => {
      if (night) img(stars(), 0, 0);
      else fill(grad(18, -51, 479, 494, '#452351', '#cd4a49', '#ff9d52', '#ffd995'));
      const x = 283,
        y = 224;
      glow(x, y, 292, 275, night ? '#c6edff' : '#ffbd38', night ? 0.32 : 0.84);
      dot(x, y, night ? 52 : 106, night ? '#ebfcff' : '#ffecaa');
      for (let i = 0; i < 33; i++) {
        let a = hash(i - 1) * 1476 - 143,
          b = range(i * 19, 38, 342);
        glow(
          a,
          b,
          range(i * 613, 101, 331),
          range(i + 875, 4, 13),
          night ? '#9eacd7' : '#ffd689',
          night ? 0.09 : 0.34,
          -0.075,
        );
      }
      ridge(356, 113, 4, 54, night ? '#253655' : '#a44752');
      ridge(403, 97, 5, 892, night ? '#111c34' : '#693549');
      rect(
        0,
        418,
        W,
        302,
        grad(
          0,
          418,
          0,
          720,
          ...(night ? ['#394c7c', '#122845', '#05112a'] : ['#f29155', '#94434c', '#3d2950']),
        ),
      );
    }),
    0,
    0,
  );
  reflection(t, 419, 1180, 303, night ? '#a7e5ff' : '#ffe38c', 0.64);
  for (let i = 0; i < 6; i++) {
    let x = 103 + 105 * t + 93 * i,
      y = 212 + 24 * cos(i) + 48 * sin(i * 0.81 + t * 0.52);
    if (!night) bird(x, y, 0.65 + 0.52 * hash(i), t * 3.5 + i);
    if (night) glow(x, 89 + 31 * i, 4, 4, '#eee8ff', 0.62 + 0.31 * sin(6 * t + i));
  }
  img(
    layer('light-house' + k, () => {
      const ledge = [
        [0, 719],
        [0, 655],
        [155, 668],
        [235, 615],
        [316, 621],
        [417, 583],
        [489, 608],
        [564, 504],
        [632, 496],
        [667, 443],
        [740, 443],
        [768, 414],
        [900, 414],
        [975, 451],
        [997, 488],
        [1112, 531],
        [1189, 517],
        [1280, 569],
        [1280, 720],
      ];
      paint(ledge, night ? '#061225' : '#291929');
      save();
      clip(ledge);
      each(340, (j) => {
        let x = hash(j + 113) * 1280,
          y = 408 + hash(j * 912) * 392;
        paint(
          [x, y, x + 66, y - 11, x + 82, y + 38, x - 11, y + 26],
          tint(night ? '#274268' : '#8d4842', hash(j) * 0.29),
        );
      });
      end();
      paint([716, 431, 716, 363, 758, 325, 817, 354, 817, 423], night ? '#899caa' : '#ffdea2', ink, 4);
      paint([694, 366, 758, 310, 811, 348, 819, 372, 758, 334], stripe, ink, 4);
      rect(738, 376, 31, 46, ink);
      rect(748, 390, 9, 13, night ? '#ffc761' : '#612d28');
      beacon(854, 413, 1.85);
      if (night) {
        save();
        mode('multiply', () => rect(705, 126, 246, 310, '#60699b85'));
        end();
      }
      texture(0.31);
    }),
    0,
    0,
  );
  if (night) {
    const a = PI - 0.26 + 0.38 * sin(t * 1.24);
    mode('screen', () => {
      for (let j = 0; j < 2; j++) {
        save(854, 209, a + j * PI);
        paint([0, 0, 1152, -143, 1152, 139], grad(0, 0, 1140, 0, '#fff0ad9c', '#ffc65850', '#ffcd4f00'));
        end();
      }
      glow(854, 209, 136, 102, '#ffd56b', 0.91);
      glow(854, 209, 56, 34, '#fffae4');
    });
  }
}
function dusk({ t, u }) {
  let v = S(0.147, 0.781, u);
  cape(t, false);
  if (v > 0) {
    const night = off(W, H, () => cape(t, true));
    fade(v, () => img(night, 0, 0));
  }
  vignette(0.36);
}
function city(t) {
  img(
    layer('ochre', () => {
      fill(grad(0, 0, 260, 475, '#567aae', '#ffdf9f'));
      dot(307, 143, 91, '#fff4cb');
      skyline(304, 0, 0, true);
      for (let i = 0; i < 9; i++) {
        let x = i * 169 - 76,
          y = range(i + 792, 123, 225);
        let c = ['#962f23', '#d1562c', '#ed9b53', '#e6be84'][i % 4];
        rect(x, y, 170, 653 - y, grad(x, y, x + 176, 582, c, mix(c, '#512134', 0.55)));
        rect(x + 21, y - 63, 22, 67, '#743635');
        paint([x - 7, y + 6, x + 86, y - 79, x + 180, y + 6], ink);
        paint([x + 8, y + 5, x + 87, y - 60, x + 162, y + 5], c);
        dot(x + 85, y - 18, 16, ink, paper, 3);
        for (let j = 0; j < 4; j++) {
          let z = y + 33 + j * 77;
          if (z > 465) break;
          for (let k = 0; k < 3; k++) {
            let a = x + 15 + k * 51;
            rect(a, z, 35, 52, '#ffe6bb');
            rect(a + 4, z + 3, 28, 47, hash(89 * j + 67 * i + k) > 0.77 ? '#ffc57d' : '#18324b');
            seg(a + 17, z, a + 17, z + 50, paper, 2);
            seg(a, z + 19, a + 30, z + 19, paper, 2);
          }
          seg(x, z + 58, x + 169, z + 58, '#783c31', 3);
        }
        rect(x + 12, 498, 145, 104, ink);
        for (let h = 0; h < 8; h++) rect(x + 14 + 18 * h, 475, 18, 40, h % 2 ? '#f2d793' : stripe, 3);
      }
      rect(0, 583, W, 137, grad(0, 583, 0, 720, '#584459', '#242437'));
      seg(0, 589, W, 589, paper, 5);
      for (let y of [608, 665]) seg(0, y, 1280, y, '#f5c087', 4);
      for (let x of [98, 621, 995]) lamp(x, 595, 1.62);
      for (let j = 0; j < 2; j++)
        line(
          trace((v) => [v * 1280, 4 + j * 45 + 105 * sin(PI * v)], 95),
          ink,
          3,
        );
      texture(0.46);
    }),
    0,
    0,
  );
  for (let i = 0; i < 7; i++) bird(164 + 87 * i + 78 * t, 78 + 26 * cos(i), 0.7, 3 * t + i);
}
function greenhouse(t) {
  img(
    layer('glass', () => {
      fill(grad(100, 0, 360, 650, '#225b53', '#78b992', '#fff3b0'));
      glow(895, 157, 361, 377, '#ffe698', 0.85);
      dot(895, 157, 83, '#fff9cf');
      for (let i = -3; i < 9; i++) {
        let x = i * 212;
        line([x - 165, 720, x, 124, x + 228, -38], '#103e3c', 12);
        line([x - 158, 720, x + 7, 124, x + 235, -38], '#e4efb7', 3);
      }
      for (let y of [119, 362, 579]) seg(0, y, 1280, y, '#184842', 8);
      for (let i = 0; i < 20; i++) {
        let x = 72 * i,
          y = range(i + 336, 420, 601);
        leaf(x, y, -1.34 + sin(i * 8), range(i, 1, 1.62));
      }
      texture(0.44);
    }),
    0,
    0,
  );
  rays(884, 143, 2.2 + 0.076 * sin(t), '#ffec91', 0.21);
  for (let j = 0; j < 12; j++) {
    let x = j * 127 - 37,
      p = -1.59 + sin(j * 8) * 0.56 + 0.051 * sin(2 * t + j);
    save(x, 851, p);
    let h = 343 + 147 * hash(j + 18);
    line([0, 0, h, 0], '#072e2a', 8);
    for (let k = 0; k < 7; k++) {
      let a = h - 61 * k;
      for (let z of [1, -1]) {
        save(a, 0, z * 0.81, 0.88 - k * 0.052, z * (0.66 - k * 0.033));
        leaf(0, 0, 0.035 * sin(k + t), 1);
        end();
      }
    }
    leaf(h - 44, 0, 0.07, 0.69);
    end();
  }
  dust(t, 92, 0.79);
  vignette(0.22);
}
function slash({ u, t }) {
  const k = S(0.256, 0.721, u),
    x = L(-290, 1520, k);
  city(t);
  save();
  clip([0, 0, x + 190, 0, x - 157, 720, 0, 720]);
  greenhouse(t);
  end();
  const w = grad(x - 9, 352, x + 37, 374, '#fffeca00', '#ffdf99ad', '#fffbd000');
  paint([x + 164, 0, x + 213, 0, x - 133, 720, x - 182, 720], w);
}
function observatory(t) {
  img(stars(), 0, 0);
  img(
    layer('observatory', () => {
      ridge(455, 206, 6, 122, '#31385b');
      ridge(537, 154, 5, 431, '#151d3b', 71);
      ridge(626, 147, 4, 351, '#070f22', 99);
      rect(410, 417, 460, 213, grad(411, 0, 866, 0, '#333554', '#a9bad3', '#1b2035', '#060f29'));
      for (let j = 0; j < 12; j++) rect(423 + j * 38, 504, 14, 45, j === 4 ? '#ffcc77' : '#06122e');
      paint(
        'M400 421 A240 240 0 0 1 880 421Z',
        grad(432, 261, 814, 381, '#e9f1e7', '#8897b2', '#344267', '#0b1936'),
        ink,
        6,
      );
      paint('M511 417 Q551 176 676 183 Q770 274 730 417Z', ink);
      for (let i = 0; i < 7; i++) arc(640, 424, 240, PI, 2 * PI, '#bbc9df63', 1.8, 23 + 21 * i);
      rect(378, 414, 521, 31, steel(0, 414, 0, 450), 6);
      texture(0.28);
    }),
    0,
    0,
  );
  save(631, 364, -0.74 - 0.16 * sin(0.97 * t));
  rect(-26, -30, 252, 60, steel(0, -33, 0, 26));
  rect(164, -38, 71, 76, brass(0, -39, 0, 37), 5);
  ellipse(237, 0, 13, 37, '#0a1937', '#ebc483', 3);
  end();
}
function orchard(t) {
  fill(grad(0, 0, 0, 510, '#c4533e', '#ffc863', '#ffdc9d'));
  dot(640, 328, 175, paper);
  ridge(455, 195, 4, 64, '#a97c35');
  ridge(531, 124, 8, 21, '#645733');
  for (let z of [-1, 1]) {
    save(640, 641, 0, z, 1);
    line([533, 170, 461, -145, 310, -344, 153, -474], '#552e20', 58);
    for (let j = 0; j < 35; j++) {
      let x = 222 + 374 * hash(j + 163),
        y = -713 + 527 * hash(343 + j);
      if (x < 360 && y > -390) continue;
      leaf(x, y, sin(j * 2) * 1.8 + 0.051 * sin(2 * t + j), range(j, 0.56, 1.08));
      if (j % 2) {
        let v = range(j + 49, 19, 45);
        dot(x, y, v, radial(x - v * 0.31, y - v * 0.45, v * 1.49, '#ffe14e', '#f08313', '#ad3b1d'));
      }
    }
    end();
  }
  rays(640, 324, 1.6, '#fff8c6', 0.24);
  dust(t, 104, 0.6);
  vignette();
}
function irisCut({ u, t }) {
  if (u < 0.5) orchard(t);
  else observatory(t);
  let v = S(0.188, 0.491, u) - S(0.516, 0.86, u);
  if (v <= 0) return;
  let r = 884 * (1 - v),
    n = 10;
  let ring = polygon(0, 0, max(0.1, r), 10, -PI / 10);
  // Under-fill any seams between adjacent blades while preserving the opening.
  const safe = off(W, H, () => {
    fill('#080c16');
    save(640, 333, v * 1.4);
    mode('destination-out', () => paint(ring, '#fff'));
    end();
  });
  img(safe, 0, 0);
  save(640, 333, v * 1.4);
  for (let j = 0; j < n; j++) {
    save(0, 0, (j * T) / n);
    const x = r * cos(PI / n),
      y = r * sin(PI / n);
    paint(
      [x, -y, x, y, x + 1111, y + 828, x + 1069, -y + 62],
      grad(x, 0, x + 781, 420, '#273744', '#090d15', '#171923'),
      '#7195a8',
      1,
    );
    end();
  }
  end();
}
module.exports = {
  68: dusk,
  69: slash,
  70: irisCut,
  stars,
  cape,
  greenhouse,
  city,
  orchard,
  observatory,
};

function covered({ t, u, assets }) {
  const x = round(L(1340, -2244, ramp(0.246, 0.769, u)));
  if (x > -447) plate(assets.rail, 1.02 + 0.073 * u);
  else cape(t, false);
  if (x > 1280 || x < -2184) return;
  save(x, 0);
  img(
    layer(
      'train-front',
      () => {
        rect(0, 0, 2180, 720, grad(0, 0, 0, 720, '#063639', '#125c5c', '#104144', '#073437', '#04262d'));
        for (let j = 0; j < 9; j++) seg(0, 518 + j * 17, 2180, 518 + j * 17, '#000a132e', 3);
        for (let i = 0; i < 8; i++) {
          let x = 31 + 268 * i;
          if (i === 2 || i === 5) rect(x - 7, 0, 248, 735, null, 3, '#012329', 9);
          rect(x, 118, 231, 259, '#041d24', 25, '#a8bc99', 5);
          rect(x + 11, 128, 210, 235, grad(x, 125, x + 195, 387, '#b3c4bd', '#425977', '#152734'), 13);
          save();
          clip([x + 16, 132, x + 217, 132, x + 217, 360, x + 16, 360]);
          for (let j = 0; j < 3; j++)
            paint(
              [x - 138 + j * 81, 403, x + 36 + j * 81, 105, x + 89 + j * 81, 105, x - 85 + j * 81, 403],
              '#c6e0ec31',
            );
          end();
          if (i === 2 || i === 5) rect(x + 195, 486, 21, 95, brass(x + 190, 0, x + 219, 0), 8);
          for (let j = 0; j < 10; j++) dot(x + j * 26, 80, 3.5, '#9cb29c');
        }
        for (let y of [430, 470]) rect(0, y, 2180, y === 430 ? 24 : 6, '#f1bc65');
        texture(0.3);
      },
      2180,
      H,
    ),
    0,
    0,
  );
  end();
}
function ginkgo(x, y, a, s, c) {
  save(x, y, a, s);
  let p = trace((f) => {
    let b = -2.63 + 2.12 * f,
      r = 147 + 4 * sin(f * 28) + 5 * noise(f * 59) - 24 * pulse(0.5, 0.031, f);
    return [r * cos(b), r * sin(b)];
  }, 156);
  line([0, 121, 0, -10], '#766026', 4);
  paint([[0, 0], ...p], c, '#8e5427', 2);
  for (let i = 0; i < 38; i++) line([[0, 0], p[2 + i * 4]], '#75401d9b', 1);
  end();
}
function page(k) {
  return layer(
    'paper' + k,
    () => {
      fill(grad(0, 0, 490, 681, '#fff7dc', '#ebd49c'));
      rect(33, 34, 944, 522, null, 1, '#885732', 2);
      rect(47, 48, 916, 494, null, 1, '#885732', 0.6);
      if (!k) {
        ginkgo(382, 308, -0.78, 1.04, '#dfa027');
        ginkgo(623, 310, 0.823, 1.26, '#e9b637');
        ginkgo(479, 248, -0.05, 1.32, '#f2d04c');
        type('银杏', 97, 479, 53, ink, 'serif', 600);
        type('Ginkgo biloba', 97, 516, 25, ink, 'serif');
      } else {
        save(521, 297, -0.187, 0.77);
        mackerel(1, '#ffefca');
        end();
        type('溪鱼', 94, 480, 48, ink, 'serif', 600);
        type('PL.  XII', 99, 518, 22, ink, 'mono');
      }
      texture(0.51, 48);
    },
    1010,
    590,
  );
}
function folio({ t, u }) {
  board();
  save(134, 69);
  save();
  ctx().shadowColor = '#150710ba';
  ctx().shadowBlur = 27;
  ctx().shadowOffsetY = 15;
  rect(-16, -16, 1045, 628, '#5c291e', 9);
  end();
  for (let i = 11; i > 0; i--) rect(i * 1.18, i * 1.07, 1010, 590, i % 3 ? '#dfb977' : '#865331', 2);
  img(page(1), 0, 0);
  let p = S(0.198, 0.781, u),
    fold = sin(p * PI),
    edge = 1010 - 1015 * p;
  save();
  clip([0, 0, edge + 5, 0, edge + 5, 590, 0, 590]);
  img(page(0), 0, 0);
  end();
  if (p > 0 && p < 1) {
    let w = 182 * fold;
    rect(
      edge - 2,
      0,
      w + 44,
      590,
      grad(edge, 0, edge + w + 44, 0, '#4223009c', '#442d114d', '#341e0600'),
    );
    const face = page(0);
    for (let i = 0; i < 136; i++) {
      const a = i / 136,
        b = (i + 1) / 136,
        X = edge - w * sin(a * 1.57),
        X2 = edge - w * sin(b * 1.57);
      let h = 101 * fold * sin(a * 2.42),
        sx = L(1001, 0, a);
      rect(X2, -h / 2, X - X2 + 1.1, 590 + h, mix('#a88152', '#fff9e2', pow(sin(a * PI), 0.38)));
      fade(0.151, () => img(face, sx, 0, 6, 590, X2, -h / 2, X - X2 + 1.1, 590 + h));
    }
    rect(
      edge - w - 35,
      -33 * fold,
      36,
      590 + 66 * fold,
      grad(edge - w - 35, 0, edge - w, 0, '#36251200', '#4c1c1077'),
    );
  }
  rect(0, 0, 37, 590, grad(0, 0, 37, 0, '#352212bc', '#aa803f00'));
  each(8, (i) => {
    let y = 44 + 71 * i;
    dot(16, y, 8, ink);
    seg(-21, y, 14, y, '#926b3d', 7);
  });
  end();
  vignette(0.29);
}
function dial(x, y, r, t) {
  save(x, y, 0, r / 300);
  dot(0, 0, 301, steel(-278, -31, 260, 216), ink, 5);
  dot(0, 0, 279, '#faf3dc', ink, 9);
  for (let j = 0; j < 60; j++) {
    const a = (j * PI) / 30;
    save(0, 0, a);
    seg(0, -258, 0, j % 5 ? -247 : -225, ink, j % 5 ? 2.5 : 8);
    end();
    if (j % 5 === 0) center(j / 5 || 12, 193 * sin(a), -193 * cos(a) + 2, 43, ink, 'bold', 700);
  }
  for (let [a, l, w, c] of [
    [-1.007, 128, 20, ink],
    [0.92, 176, 13, ink],
    [1.16 + t * 0.57, 222, 5, stripe],
  ]) {
    save(0, 0, a);
    seg(0, w === 5 ? 51 : 24, 0, -l, c, w);
    end();
  }
  dot(0, 0, 22, stripe, ink, 4);
  dot(0, 0, 7, paper);
  end();
}
function match({ u, n, N, t }) {
  if (n < floor(N * 0.5)) {
    board();
    rect(225, 14, 856, 693, grad(230, 50, 1012, 555, '#c68540', '#7a411e', '#9c5a2a'), 22, ink, 6);
    rect(246, 35, 815, 650, null, 11, '#ffcc7c', 2);
    disc(t, 640, 360, 1);
    arm(995, 151, 0.235);
    mode('screen', () => glow(238 + 823 * u, 322, 88, 675, '#fffac4', 0.31, 0.62));
  } else {
    fill('#18445a');
    for (let i = 0; i < 17; i++)
      for (let j = 0; j < 11; j++) {
        let x = -94 + 92 * i + 46 * (j % 2),
          y = 73 * j;
        rect(x, y, 88, 69, mix('#174454', '#78acab', hash(j * 53 + i) * 0.51), 3);
      }
    rect(581, 0, 119, 123, steel(581, 46, 719, 61));
    rect(209, 336, 854, 48, steel(0, 339, 0, 382));
    save();
    ctx().shadowColor = '#06172982';
    ctx().shadowBlur = 21;
    ctx().shadowOffsetY = 14;
    dot(640, 360, 299, ink);
    end();
    dial(640, 360, 299, t - 2.5);
    glow(478, 139, 187, 62, '#fff', 0.17, -0.6);
  }
  vignette(0.38);
}
function bus(x, y, s = 1) {
  save(x, y, 0, s);
  ground(0, 26, 335, 37);
  rect(-280, -201, 552, 203, '#c4352b', 24, ink, 5);
  rect(-273, -184, 538, 105, ink, 12);
  for (let j = 0; j < 8; j++) {
    let x = -263 + j * 66;
    rect(x, -178, 58, 92, grad(x, -178, x + 20, -86, '#91cec9', '#35516e'), 5);
    paint([x, -178, x + 20, -178, x + 58, -106, x + 58, -89], '#f6efc657');
  }
  rect(-261, -61, 529, 15, '#ffdaa1');
  rect(167, -183, 39, 183, ink, 3);
  for (let h of [-143, -73]) rect(173, h, 24, 52, '#4e6a7c');
  for (let x of [-183, 115]) {
    dot(x, 0, 47, ink);
    dot(x, 0, 29, steel(x - 22, -13, x + 23, 24));
    dot(x, 0, 11, ink);
  }
  rect(246, -42, 26, 21, '#fff3bc', 5);
  glow(273, -32, 58, 39, '#ffec98', 0.72);
  end();
}
function pan({ u, t, assets }) {
  let pre = u < 0.5,
    m = pre ? 1 : -1;
  const view = off(W, H, () => {
    if (pre) {
      city(t);
      bus(378 + u * 567, 588, 1.16);
    } else {
      plate(assets.cape, 1.136 - 0.11 * (u - 0.5), -23 * u, 0);
      reflection(t, 495, 928, 310, '#f6b55c', 0.175);
    }
  });
  let r = clamp((0.219 - abs(0.5 - u)) / 0.219),
    z = r ** 3;
  if (z < 0.003) img(view, 0, 0);
  else {
    // Integrate along the direction of the camera during a simulated shutter interval.
    let n = round(9 + 114 * z);
    for (let j = 0; j < n; j++) {
      let dx = round(-m * 894 * z - (j / (n - 1) - 0.5) * 1378 * z);
      fade(1 / (j + 1), () => {
        img(view, dx, 0);
        if (dx < 0) img(view, dx + 1280, 0);
        if (dx > 0) img(view, dx - 1280, 0);
        if (dx < -1280) img(view, dx + 2560, 0);
        if (dx > 1280) img(view, dx - 2560, 0);
      });
    }
    glow(517, 261, 1331, 127, '#ffb657', 0.47 * z);
  }
  vignette(0.31);
}
Object.assign(module.exports, { 71: covered, 72: folio, 73: match, 74: pan, dial, bus, ginkgo });

function sprat(x, y, s, a, phase) {
  save(x, y, a, s);
  const flip = 0.5 + 0.46 * cos(phase);
  paint([-35, 0, -54, -13 * flip, -50, 1, -54, 14 * flip], paper);
  paint(
    'M-42 0 Q-5 -20 27 -9 L45 -2 Q22 15 -12 11 Z',
    grad(0, -13, 0, 13, '#0b3949', '#8ed4d6', '#fffbda', '#438fac'),
  );
  paint([-1, -9, -12, -18, 16, -10], '#c2e1d3');
  line([-37, 0, 24, 2], '#329e9e', 1);
  dot(30, -4, 2.9, ink);
  end();
}
function hull() {
  fill(grad(22, 104, 1111, 717, '#0d262d', '#1d5155', '#102b34', '#08202a'));
  save(640, 360);
  for (let i = -4; i < 5; i++) {
    let x = 224 * i;
    seg(x, -410, x, 385, '#0a131d', 9);
    seg(x + 4, -410, x + 4, 385, '#6b9087', 3);
    for (let j = -6; j <= 5; j++) dot(x + 15, j * 75, 5.9, steel(x + 9, j * 75 - 5, x + 23, j * 75 + 5));
  }
  for (let h of [-1, 1]) {
    save(439 * h, 0, 0, h, 1);
    let q = [66, -441, 66, -150, 0, -62, 0, 410];
    line(q, '#081f28', 52);
    line(q, brass(-21, 0, 42, 0), 39);
    for (let y of [53, 254]) {
      rect(-37, y, 74, 34, steel(-35, y, 32, y + 5), 6);
      dot(-25, y + 16, 7, ink);
      dot(25, y + 16, 7, ink);
    }
    end();
  }
  save(-439, 154, 0.37);
  dot(0, 0, 97, null, '#5b1715', 23);
  dot(-2, -4, 97, null, '#b63517', 15);
  for (let j = 0; j < 5; j++) {
    save(0, 0, (j * T) / 5);
    seg(0, 0, 0, 91, '#bb3c21', 14);
    seg(-3, 6, -3, 87, '#f8833e', 3);
    end();
  }
  dot(0, 0, 27, brass(-21, -11, 30, 12), ink, 4);
  end();
  dot(0, 0, 321, '#031927', '#477079', 4);
  dot(0, 0, 304, brass(-201, -278, 172, 262), '#ffdd91', 3);
  dot(0, 0, 282, null, '#633117', 2);
  for (let j = 0; j < 26; j++) {
    save(0, 0, (j * T) / 26);
    paint(polygon(0, -279, 11, 6, 0.13), steel(-10, -291, 4, -269), '#241a12', 2);
    dot(0, -279, 4, '#341d13');
    end();
  }
  dot(0, 0, 254, '#081523', '#ecad5a', 4);
  mode('destination-out', () => dot(0, 0, 243, '#fff'));
  end();
  texture(0.29, 32);
  mode('destination-out', () => dot(640, 360, 242, '#fff'));
}
function depth({ u, t, assets }) {
  const travel = S(0.124, 0.762, u),
    lens = 1 / (1 - 0.955 * travel);
  fill(grad(0, 0, 0, H, '#05789b', '#00596c', '#051724'));
  let k = 0.923 + 0.105 * travel + 0.018 * u;
  save(640, 360, 0, k);
  save(-640, -360);
  let v = assets.whale;
  img(v, 0, 0, 1280, 43, 0, -63, 1280, 163);
  img(v, 0, 43, 1280, 558, 0, 100, 1280, 558);
  img(v, 0, 601, 1280, 35, 0, 658, 1280, 147);
  rect(0, 635, 1280, 169, grad(0, 635, 0, 771, '#02152200', '#061936b0'));
  end();
  end();
  mode('screen', () => {
    rays(1082, -33, 2.13 + 0.094 * sin(t), '#8fe5ff', 0.137);
    rays(669, -103, 1.86 - 0.06 * cos(t), '#acf7ff', 0.068);
    for (let j = 0; j < 28; j++) {
      let x = range(j, -214, 1096) + 37 * sin(1.5 * t + j),
        y = range(j - 187, 90, 338);
      glow(
        x,
        y,
        range(j + 883, 24, 104),
        3 + 2 * sin(j + t),
        '#88eeff',
        0.14 * abs(cos(t * 0.7 + j)),
        -0.15,
      );
    }
  });
  for (let j = 0; j < 17; j++) {
    let z = 0.28 + 1.31 * hash(j + 148),
      x = rem(hash(j + 168) * 1610 + t * 139 * z, 1610) - 163;
    let y = 505 + hash(799 - j) * 193 - 94 * travel + 12 * sin(2 * t + j);
    fade(0.69, () => sprat(x, y, z * (0.38 + 0.51 * travel), -0.16 + sin(3 * t + j) * 0.071, j + t * 11));
  }
  for (let j = 0; j < 173; j++) {
    let r = range(661 - j, 0.72, 4.8),
      x = hash(j + 492) * 1280,
      y = rem(hash(616 - j) * 820 - 13 * t * r, 820) - 51;
    let z = 1 + travel * r * 0.91;
    x = 640 + (x - 640) * z + 18 * sin(t + j);
    y = 360 + (y - 360) * z;
    dot(x, y, r * z * 0.66, null, '#b1fbfe5e', 1.36);
    dot(x - r * 0.3, y - r * 0.3, r * 0.3, '#defcffa8');
  }
  if (lens < 3.19) {
    save(640, 360, 0, lens);
    save(-640, -360);
    img(layer('hull', hull), 0, 0);
    arc(640, 360, 232, 3.52, 4.74, '#fff2bf52', 4);
    arc(640, 360, 236, 0.56, 1.47, '#abdef55f', 2);
    end();
    end();
  }
  vignette(0.39);
}
function mosaic({ t, u }) {
  const w = 80,
    h = 80;
  const a = off(W, H, () => greenhouse(t)),
    b = off(W, H, () => {
      img(stars(), 0, 0);
      ridge(483, 234, 5, 258, '#425182');
      ridge(549, 268, 5, 924, '#192b56', 49);
      ridge(659, 199, 5, 492, '#0e1836', 116);
      glow(937, 203, 125, 111, '#d5f3ff', 0.5);
      dot(937, 203, 52, '#d3f8ff');
      for (let i = 0; i < 3; i++) {
        let k = rem(0.26 * t + 0.39 * i);
        let x = 1227 - k * 931,
          y = 19 + 437 * k;
        let l = sin(PI * k);
        seg(x, y, x + 224 * l, y - 106 * l, grad(x, y, x + 241, y - 112, '#fff4c2', '#d0ecff00'), 3);
        glow(x, y, 31, 26, '#bbdfff', 0.75);
      }
    });
  fill('#060d1b');
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 16; x++) {
      let p = S(0, 0.179, u - 0.118 - 0.024 * (x + 8 - y));
      let z = cos(PI * p),
        v = sin(PI * p);
      let sx = x * w,
        sy = y * h;
      if (v < 0.0001) {
        img(p > 0.5 ? b : a, sx, sy, w, h, sx, sy, w, h);
        continue;
      }
      save(sx + w * 0.5, sy + h * 0.5);
      for (let j = 0; j < 10; j++) {
        let k = j / 10,
          h1 = h * (1 + 0.16 * sin(T * p) * (k - 0.5)),
          x = abs(z) * (j * 8 - 40);
        img(z > 0 ? a : b, sx + j * 8, sy, 8, h, x, -h1 / 2, abs(z) * 8 + 0.24, h1);
        rect(
          x,
          -h1 / 2,
          abs(z) * 8 + 0.24,
          h1,
          tint(z > 0 ? '#e8fde8' : '#0b0f25', v * (z > 0 ? 0.32 : 0.58)),
        );
      }
      rect(z * 40 - 1, -40.5, 2.2, 81, tint('#ddbc7c', v));
      end();
    }
  vignette(0.22);
}
Object.assign(module.exports, { 75: depth, 76: mosaic, sprat, hull });
