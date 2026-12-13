'use strict';
const {
  sin,
  cos,
  abs,
  min,
  max,
  floor,
  atan2,
  T,
  W,
  H,
  S,
  pulse,
  hash,
  noise,
  trace,
  mix,
  off,
  layer,
  save,
  end,
  fade,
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
  dot,
  arc,
  glow,
  type,
  center,
  img,
  vignette,
} = require('./ink');
const { brass, dust, ground, rays } = require('./art');
const { raster, get } = require('./pixel');
const { mesh } = require('./mesh');
const { lens } = require('./space');
const { bolt } = require('./optics');
const ink = '#0c1e2e',
  gold = '#ffba55',
  ivory = '#fffcdd',
  red = '#ec4326',
  blue = '#0adaca';
function panel({ u, t, assets }) {
  const src = layer('plant', () => img(assets.switch, 0, 0), 1280, 624);
  let p = S(0.023, 0.967, u),
    k = 1.184 + 0.094 * p,
    tx = -230 + 72 * p,
    ty = -9 - 10 * p + 5 * sin(t * 3);
  let v = off(W, H, () => img(src, tx, ty, src.width * k, 624 * k));
  img(v, 0, 0);
  const d = get(v);
  let xs = 0,
    ys = 0,
    weight = 0;
  for (let y = 41; y < 244; y += 2)
    for (let x = 836; x < 1279; x += 2) {
      let i = (y * W + x) * 4,
        a = max(0, d[i] - max(d[i + 1], d[i + 2]) - 77);
      xs += x * a;
      ys += y * a;
      weight += a;
    }
  let X = xs / max(1, weight),
    Y = ys / max(1, weight);
  let alpha = S(0.092, 0.204, u);
  glow(X, Y, 104, 104, '#ff2e15', 0.22 + 0.17 * sin(t * 5));
  fade(alpha, () => {
    dot(X, Y, 46 + 2 * sin(t * 5), null, '#fffbc5', 2.7);
    arc(X, Y, 55, t * 1.8, t * 1.8 + 3.6, gold, 3);
    let a = X - 148,
      b = Y + 127;
    line([X - 34, Y + 34, a, b, a - 286, b], '#06162962', 9);
    line([X - 34, Y + 34, a, b, a - 286, b], ivory, 3.6);
    save(a - 574, b);
    rect(-2, -58, 320, 116, ink, 11, ivory, 2.5);
    rect(13, -39, 8, 78, red, 3);
    type('泵压报警', 45, -1, 42, ivory, 'sans', 700);
    type('PRESSURE   /   P-04', 47, 34, 20, gold, 'mono', 500);
    dot(274, 0, 12, red);
    end();
  });
  vignette(0.21);
}
function guideMap() {
  return layer(
    'tour',
    () => {
      fill('#fbedd2');
      rect(0, 0, 1040, 118, '#0b454a');
      type('铁 道 博 物 馆', 49, 81, 48, ivory, 'sans', 700);
      type('VISITOR MAP', 773, 80, 29, ivory, 'mono', 700, 'right');
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 11; i++) {
          let x = 39 + 90 * i,
            y = 144 + j * 97;
          rect(x, y, 71, 79, ['#cfdbc6', '#eedbb5', '#dcd6bd'][floor(hash(52 * i - j) * 3)], 4);
          if ((i + j) % 5 === 0) rect(x + 9, y + 12, 52, 47, '#fff4d783', 3);
        }
      let pts = [
        [123, 528],
        [222, 432],
        [406, 432],
        [509, 332],
        [670, 332],
        [762, 235],
        [916, 235],
      ];
      line(pts, ivory, 38);
      line(pts, '#d53822', 20);
      for (let j = 0; j < pts.length; j++) dot(...pts[j], 16, ivory, '#ae2715', 7);
      for (let [x, y, w, label] of [
        [42, 552, 137, '入口'],
        [178, 339, 179, '老站台'],
        [474, 374, 182, '主展厅'],
        [766, 143, 198, '机车馆'],
      ]) {
        rect(x, y, w, 67, ink, 8);
        center(label, x + w * 0.5, y + 35, 36, ivory, 'sans', 600);
      }
    },
    1040,
    660,
  );
}
function perspective({ u, t, assets }) {
  let original = layer(
    'museum',
    () => {
      img(assets.museum, 0, 0);
      // Extend the brass strip along its grain above the map.
      img(assets.museum, 1051, 96, 127, 35, 1051, 45, 127, 47);
    },
    1178,
    720,
  );
  let p = S(0.01, 0.97, u),
    scale = 1.194 + 0.014 * sin(t * 0.68),
    x = -66 - 25 * p,
    y = -21 + 4 * p;
  // Both planes use the camera transform. A separate stanchion passes in front.
  function wall(X, Y) {
    let d = 1 + ((X - 640) * (0.062 - 0.104 * p)) / 1180;
    return [640 + (x - 640 + X * scale) / d, 360 + (y + Y * scale - 360) / d, d];
  }
  fill('#201f1e');
  let g = mesh(lens(1000, 1000));
  function quad(tex, points) {
    let [a, b, c, d] = points;
    g.triangle(a, b, c, tex, [
      [0, 0],
      [1, 0],
      [1, 1],
    ]);
    g.triangle(a, c, d, tex, [
      [0, 0],
      [1, 1],
      [0, 1],
    ]);
  }
  quad(
    original,
    [
      [0, -21],
      [1178, -21],
      [1178, 720],
      [0, 720],
    ].map(([x, y]) => wall(x, y)),
  );
  function corner(X, Y, q) {
    let v = wall(X, Y - ((720 - Y) * 21) / 720);
    v[2] *= q;
    return v;
  }
  quad(guideMap(), [
    corner(325, 76, 0.95),
    corner(1067, 21, 0.758),
    corner(1067, 547, 0.758),
    corner(325, 497, 0.95),
  ]);
  g.draw();
  let post = 1224 - 968 * u,
    Y = 443;
  for (let i = 0; i < 2; i++) {
    let X = post + i * 953;
    line(
      trace((v) => [X + v * 953, Y + 87 * 4 * v * (1 - v)]),
      '#311b1e',
      14,
    );
    line(
      trace((v) => [X + v * 953, Y + 87 * 4 * v * (1 - v) - 4]),
      '#b2724e',
      4,
    );
    rect(X - 13, Y, 26, 339, brass(X - 13, 0, X + 13, 0));
    dot(X, Y, 27, radial(X - 9, Y - 12, 42, '#fff6d7', '#c28c51', '#311b11'), ink, 2);
  }
  vignette(0.24);
}
function match({ u, t, src }) {
  fill(ink);
  let bare = off(617, 664, () => {
    img(src, 16, 28, 617, 664, 0, 0, 617, 664);
    img(src, 647, 28, 617, 149, 0, 0, 617, 149);
  });
  for (let x of [10, 649]) {
    img(bare, x, 29, 621, 665);
  }
  let p = S(0.01, 0.96, u),
    X = 997 - 59 * p,
    Y = 501;
  let cam = lens(924, 891, -0.16 + 0.218 * p, 0.19, X, Y),
    m = mesh(cam, 1.5);
  ground(X + 35, Y + 2, 153, 23, 0.7);
  glow(X + 58, Y - 4, 144, 27, '#271318', 0.37, 0.14);
  m.box([0, 6, 0], [163, 12, 94], ['#715943', '#94784d', '#5c4b42', '#746451', '#624732', '#d4bf95']);
  const sample = (v, a) => {
    let x = 67 * sin(2 * v),
      y = 138 - 107 * cos(v),
      z = 49 * sin(v),
      w = 22 + 6 * sin(v * 2 - 0.83);
    let ang = atan2(107 * sin(v), 134 * cos(2 * v));
    return [x + w * cos(a) * sin(ang), y - w * cos(a) * cos(ang), z + w * sin(a)];
  };
  let radial = 46,
    steps = 197;
  for (let i = 0; i < steps; i++) {
    let a = (i * T) / steps,
      b = ((i + 1) * T) / steps;
    for (let j = 0; j < radial; j++) {
      let u = (j * T) / radial,
        v = ((j + 1) * T) / radial;
      let color = mix('#5b231a', '#f78942', 0.5 + 0.5 * cos(2 * a + u + 1));
      let flash = pulse(0.74, 0.236, cos(u + 2.4 * a + 0.84));
      let c = mix(color, '#fff2ae', flash * 0.83);
      m.face(
        [sample(a, u), sample(b, u), sample(b, v), sample(a, v)],
        c,
        0.81 + 0.21 * sin(a) + 0.14 * cos(u),
      );
    }
  }
  m.draw();
  for (let j = 0; j < 2; j++) {
    let x = j * 639 + 32;
    rect(x, 52, 168, 54, '#061a27c7', 4);
    center(j ? 'MATCH' : 'PLATE', x + 84, 79, 24, ivory, 'mono', 600);
  }
  vignette(0.22);
}

function keyplate({ assets, u, t }) {
  const subject = layer('robin', () => {
    img(assets.bird, 0, 0);
    rect(904, 0, 376, 141, grad(910, 0, 1278, 41, '#01c516', '#01b514'));
  });
  const clean = layer('feathers', () => {
    let buf = get(subject);
    const v = raster('matte', 1280, 720, (d, w, h) => {
      for (let i = 0; i < d.length; i += 4) {
        let r = buf[i],
          g = buf[i + 1],
          b = buf[i + 2];
        let excess = g - max(r, b),
          a = S(141, 5, excess);
        d[i] = r;
        d[i + 1] = g - min(max(excess, 0), 179) * S(2, 87, excess);
        d[i + 2] = b;
        d[i + 3] = 255 * a;
      }
    });
    img(v, 0, 0);
  });
  let sweep = -97 + 1432 * S(0.107, 0.81, u);
  img(subject, 0, 0);
  save();
  clip([0, 0, sweep, 0, sweep, H, 0, H]);
  img(
    layer('mist', () => {
      save(-20, -20);
      blurred(7, () => img(assets.lake, 0, 0, 1331, 775));
      end();
      glow(323, 104, 517, 383, '#fee0a3', 0.52);
      fill('#03636620');
    }),
    0,
    0,
  );
  streaks(t);
  img(clean, 0, 0);
  end();
  seg(sweep, 0, sweep, H, ivory, 2.8);
  if (sweep > 0 && sweep < 1280) glow(sweep, 352, 19, 549, '#ffffa9', 0.53);
  vignette(0.22);
  function streaks(t) {
    dust(t, 58, 0.46);
    rays(-14, -47, 1, '#ffe8b1', 0.063);
  }
}
function roto({ src, t, assets }) {
  img(src, 0, 0);
  let sign = layer(
    'guide',
    () => {
      rect(0, 0, 298, 94, '#063844');
      rect(3, 3, 291, 88, null, 12, ivory, 3);
      type('湖畔步道', 20, 41, 31, ivory, 'sans', 700);
      type('4.8 km', 20, 76, 28, ivory, 'mono', 700);
      line([197, 45, 258, 45, 238, 25], gold, 9);
      seg(257, 46, 237, 66, gold, 9);
    },
    298,
    94,
  );
  let a = get(sign),
    ref = layer('before', () => img(assets.trail, 0, 0), 298, 94),
    reference = get(ref);
  let d0 = src.getContext('2d').getImageData(584, 364, 298, 94).data;
  let v = raster('roto', 298, 94, (d, w, h) => {
    for (let i = 0; i < d.length; i += 4) {
      let diff = 0;
      for (let j of [i, i - 4, i + 4, i - 1192, i + 1192]) {
        if (j < 0 || j >= d.length) continue;
        diff = max(
          diff,
          abs(reference[j] - d0[j]),
          abs(reference[j + 1] - d0[j + 1]),
          abs(reference[j + 2] - d0[j + 2]),
        );
      }
      d[i] = a[i];
      d[i + 1] = a[i + 1];
      d[i + 2] = a[i + 2];
      d[i + 3] = 255 * S(38, 13, diff);
    }
  });
  img(v, 584, 364);
  let matte = src.getContext('2d').getImageData(0, 210, 258, 311).data;
  let k = raster('hiker', 258, 311, (d, w, h) => {
    for (let i = 0; i < d.length; i += 4) {
      let z = S(43, 211, matte[i + 1]);
      d[i] = 210;
      d[i + 1] = 255;
      d[i + 2] = 228;
      d[i + 3] = 255 * z;
    }
  });
  rect(0, 0, 259, H, '#0a1a2c');
  for (let j = 0; j < 8; j++) seg(6 + j * 35, 130, 6 + j * 35, 554, '#b1fff61d', 1);
  for (let j = 0; j < 13; j++) seg(0, 131 + j * 35, 259, 131 + j * 35, '#b1fff61d', 1);
  center('MATTE', 129, 83, 27, blue, 'mono', 700);
  save();
  shadow('#57fcd4', 16, 0, 0);
  img(k, 0, 210);
  end();
  seg(259, 0, 259, 720, ivory, 3);
  center('01   /   α', 131, 615, 24, ivory, 'mono', 600);
  vignette(0.17);
}
function cleanup({ assets, u }) {
  let zoom = 1.11 + 0.42 * S(0, 1, u);
  save(640, 360, 0, zoom);
  img(assets.rocket, -614, -343, 1260, 710);
  let x = -18 + 428 * S(0.164, 0.755, u);
  save(-211, -66, -0.026);
  save();
  clip([x - 190, -20, 412, -20, 412, 108, x - 190, 108]);
  shadow('#0d1d2f8f', 9, 6, 7);
  rect(-172, 0, 352, 83, '#f78528', 7);
  shadow('#0000', 0, 0, 0);
  for (let j = 0; j < 5; j++) {
    let a = -164 + j * 63;
    paint([a, 79, a + 36, 3, a + 64, 3, a + 29, 79], '#482321');
  }
  for (let x of [-152, 159]) bolt(x, 41, 2, 0.83);
  end();
  let edge = x - 190;
  if (edge > -180 && edge < 184) {
    seg(edge, -22, edge, 102, ivory, 2.7);
    glow(edge, 39, 18, 99, '#7cfbfa', 0.51);
  }
  end();
  end();
  vignette(0.17);
}
function stabilizer({ assets, t, u }) {
  fill(ink);
  let X = 46 * (noise(t * 6.14, 44) - 0.5) + 13 * sin(t * 21),
    Y = 61 * (noise(t * 5.78, 79) - 0.5) + 9 * sin(t * 26),
    R = 0.106 * (noise(t * 6.7, 11) - 0.5);
  for (let j of [0, 1]) {
    let x = 321 + j * 638,
      y = 373;
    save(x, y);
    clip(rect(-309, -273, 618, 575, '#041b26', 5));
    let power = j ? 0.055 : 1;
    save(X * power, Y * power, R * power, 1.221);
    img(assets.negative, -424 - 15 * u, -285, 890, 575);
    end();
    let color = j ? blue : gold;

    for (let h of [-1, 1])
      for (let v of [-1, 1]) {
        let x = 52 + h * 92,
          y = -65 + v * 61;
        line([x - h * 26, y, x, y, x, y - v * 22], color, 3.8);
      }
    end();
    rect(x - 302, 39, 14, 14, color, 7);
    type(j ? 'STABILIZED' : 'HANDHELD', x - 271, 55, 24, color, 'mono', 700);
    seg(x - 297, 681, x + 287, 681, '#73b7bf46', 3);
    line(
      trace((v) => {
        let q = max(0, t - (1 - v) * 1.21);
        return [
          x - 296 + 588 * v,
          692 + (j ? 1.51 : 17) * (0.67 * sin(q * 21) + noise(q * 6.14, 44) - 0.5),
        ];
      }, 92),
      color,
      2.6,
    );
  }
  vignette(0.18);
}
module.exports = {
  139: panel,
  140: perspective,
  141: match,
  142: keyplate,
  143: roto,
  144: cleanup,
  145: stabilizer,
};
