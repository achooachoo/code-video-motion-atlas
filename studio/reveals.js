'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  min,
  max,
  floor,
  hypot,
  atan2,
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
  range,
  noise,
  fb,
  pt,
  trace,
  each,
  tint,
  mix,
  ctx,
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
const { plate, brass, ground, pine, ridge, dust, rays } = require('./art');
const { raster, get, field } = require('./pixel');
const { mesh } = require('./mesh');
const { lens } = require('./space');
const { profile } = require('./acting');
const { aim } = require('./timing');
const ink = '#0c1930',
  gold = '#ffcd78',
  cream = '#fff6dc',
  scarlet = '#c93921';
function tear({ t, u, assets }) {
  plate(assets.cape);
  let v = S(0.092, 0.346, u) * 0.354 + S(0.383, 0.806, u) * 0.646;
  let x = -321 + 1968 * v;
  const edge = (y) => x - y * 0.569 + 211 + (fb(y * 0.019, 543, 6) - 0.5) * 95 + range(round(y), -4, 4);
  let q = trace((v) => [edge(v * 720), v * 720], 520);
  let poster = layer('poster', () => {
    fill('#e9dfb9');
    img(assets.lake, 0, 0, 1120, 387, 0, 0, 1280, 441);
    rect(106, 68, 1068, 568, null, 5, cream, 3);
    type('ALPINE', 131, 591, 153, ink, 'bold', 800);
    type('FIELD  TRIPS   /   04', 139, 676, 29, scarlet, 'mono', 700);
    save(1034, 546, -0.155);
    dot(0, 0, 98, null, scarlet, 5);
    dot(0, 0, 86, null, scarlet, 2);
    paint([-67, 16, -28, -34, -14, -16, 6, -58, 69, 16], scarlet);
    center('NORTH', 0, 46, 25, scarlet, 'mono', 600);
    end();
    texture(0.76, 54);
  });
  save();
  shadow('#001226c3', 38, -19, 12);
  paint([...q, [1712, 720], [1712, 0]], cream);
  end();
  save();
  clip([...q.map(([x, y]) => [x + 13 + 9 * noise(y / 5), y]), [1770, 720], [1770, 0]]);
  img(poster, 0, 0);
  fill(grad(x - 130, 0, x + 202, 204, '#17071098', '#fff4bf56', '#00000000'));
  end();
  each(531, (i) => {
    let y = 720 * hash(i),
      X = edge(y),
      h = 6 + 23 * hash(53 - i) ** 5;
    seg(X + 9, y, X - h, y + range(7123 - i, -4, 11), '#fffde8c2', range(i + 752, 0.5, 1.9));
    if (i % 8 === 1)
      ellipse(X - 171 * rem(t * 0.78 + hash(i)), y + h, 3.2, 1.1, '#faead0a0', null, 0, t + i);
  });
  if (v > 0 && v < 1)
    line(
      q.map(([x, y]) => [x + 23, y]),
      '#fdf5d69e',
      4,
    );
  vignette(0.23);
}
function audience() {
  return layer('crowd', () => {
    fill(grad(0, 0, 0, 719, '#2b1028', '#a13e27', '#ea9839', '#211029'));
    for (let i = 0; i < 14; i++) {
      let x = i * 103;
      rays(x, -87, PI / 2, '#f8ab48', 0.057);
      glow(x, 97, 37, 76, cream, 0.83);
      dot(x, 96, 10, cream);
    }
    for (let j = 0; j < 6; j++) {
      let r = 11 + 8 * j;
      for (let i = 0; i <= W / r; i++) {
        let x = i * (r * 2.1) + r * sin(i + j),
          y = 261 + j * 71 - 61 * hash(i - 64 * j);
        save(x, y, 0, r);
        let c = mix('#af4529', ink, 0.4 + j * 0.12);
        if (hash(17 * i - j) > 0.77) {
          line([0.87, 1.6, 1.6, -1.7, 2.15, -2.91], c, 0.47);
          ellipse(2.1, -3.18, 0.27, 0.61, c);
        }
        ellipse(0, 0, 0.9, 1.13, c);
        ellipse(0, 2.31, 1.73, 1.57, c);
        arc(0, 0, 0.89, 3.65, 4.7, '#ef8d3f', 0.064, 1.12);
        if (hash(i + j * 52) > 0.86) {
          rect(0.54, -1.47, 0.77, 1.22, '#ffae4c', 0.08);
          rect(0.61, -1.39, 0.63, 0.92, cream);
        }
        end();
      }
    }
    texture(0.46);
  });
}
function burn({ assets, t, u }) {
  const house = layer('blue', () => {
    plate(assets.concert);
    mode('color', () => fill('#1454a1'));
    fill('#09154037');
  });
  let k = S(0.33, 0.709, u);
  if (k < 0.52) plate(house, 1 + 0.142 * u);
  else plate(audience(), 1 + 0.136 * (1 - u));
  dust(t, 68, 0.61, k < 0.52 ? '#b5d5ff' : '#ffcc7e');
  let p = min(k, 1 - k) * 2;
  if (p > 0.0001) {
    let hot = raster('emulsion', 480, 270, (d, w, h) => {
      for (let y = 0, i = 0; y < h; y++)
        for (let x = 0; x < w; x++, i += 4) {
          let r = hypot((x - 426) / 476, (y - 128) / 341);
          let v = field(x * 0.029, t * 0.36 + y * 0.028, 46, 4);
          let z = r + v * 0.371 - p * 1.45;
          let a = S(0.34, -0.14, z) * S(0, 0.27, p);
          d[i] = 255;
          d[i + 1] = 42 + 196 * S(0.027, -0.16, z);
          d[i + 2] = 19 + 182 * S(-0.07, -0.23, z);
          d[i + 3] = 255 * a;
        }
    });
    img(hot, 0, 0, W, H);
    fade(p ** 1.18, () => fill('#fff0ac66'));
    glow(1243, 315, 320 + 661 * p, 732, '#ff6113', p * 0.51);
  }
  vignette(0.32);
}
function blinds({ u, assets }) {
  fill('#081725');
  let g = mesh(lens(1000, 900), 1.5);
  let start = layer('station', () => {
    plate(assets.rail);
    fill(grad(0, 0, 0, 720, '#ff814366', '#ac412126', '#19143c5e'));
    glow(286, 54, 594, 216, '#ffb343', 0.61);
    for (let x of [270, 992]) {
      rect(x, 0, 28, 720, '#171637');
      rect(x + 2, 0, 4, 720, gold);
    }
  });
  let finish = layer('street', () => plate(assets.alley));
  const N = 11,
    w = 1280 / N;
  for (let j = 0; j < N; j++) {
    let x = w * (j + 0.5),
      a = PI * S(0.112 + j * 0.041, 0.44 + j * 0.041, u),
      c = cos(a),
      s = sin(a);
    let B = c < 0,
      tx = B ? finish : start;
    function point(r, y, d) {
      let z = 1330 + s * r + d * c;
      return [x + ((r * c - d * s) * 1330) / z, 360 + ((y - 360) * 1330) / z, z];
    }
    function side(a, b, c, d, f, brightness) {
      let l = j / N,
        r = (j + 1) / N;
      g.triangle(
        a,
        b,
        c,
        f,
        [
          [l, 0],
          [r, 0],
          [r, 1],
        ],
        brightness,
      );
      g.triangle(
        a,
        c,
        d,
        f,
        [
          [l, 0],
          [r, 1],
          [l, 1],
        ],
        brightness,
      );
    }
    let m = (B ? -1 : 1) * (w * 0.5 + 0.36),
      d = B ? 7 : -7;
    side(point(-m, 0, d), point(m, 0, d), point(m, 720, d), point(-m, 720, d), tx, 0.37 + 0.63 * abs(c));
    if (s > 0.001)
      side(
        point(-w / 2, 0, -7),
        point(-w / 2, 0, 7),
        point(-w / 2, 720, 7),
        point(-w / 2, 720, -7),
        '#e7a855',
        s * 0.7,
      );
  }
  g.draw();
  vignette(0.24);
}
function suspended({ u, t, src }) {
  // Warm skin and scarlet fabric are separated from the cold studio wall.
  let a = src.getContext('2d').getImageData(239, 0, 791, 595).data;
  let layerDancer = raster('dancer', 791, 595, (b, w, h) => {
    for (let i = 0; i < b.length; i += 4) {
      let r = a[i],
        g = a[i + 1],
        v = a[i + 2],
        ex = r - v;
      let skin = S(5, 26, ex) * S(63, 115, r);
      let spray = S(85, 161, min(r, g, v));
      b[i] = min(255, r * 1.26);
      b[i + 1] = g * 1.106;
      b[i + 2] = v * 1.19;
      b[i + 3] = 255 * max(skin, spray);
      if (i < 4 * w * 104 && (i / 4) % w > 667) b[i + 3] = 0;
    }
  });
  let az = S(0.218, 0.728, u),
    l = az * 824;
  fill(grad(0, 0, 178, 680, '#120a22', '#693252', '#dd6f40'));
  for (let j = -6; j < 16; j++) {
    let x = j * 152 - l;
    rect(x, 0, 99, 641, grad(x, 0, x + 97, 0, '#180f26', '#280f29', '#39162e'));
    rect(x + 94, 0, 2.8, 642, '#fdbe68');
  }
  glow(607, 346, 631, 425, '#ea632f', 0.44);
  rays(978 - l * 0.74, -95, 1.55, '#ffe8a3', 0.112);
  rect(0, 570, 1280, 151, grad(0, 569, 0, 720, '#732941', '#321431', '#120e23'));
  for (let j = -4; j < 14; j++) seg(j * 165 - l, 571, j * 228 - 199 - 1.37 * l, 724, '#ffbd775f', 1.6);
  ground(640, 586, 276, 34);
  let zoom = 1 + 0.087 * sin(az * PI);
  save(639, 563, 0, 1, -0.3, 0.231);
  clip([-540, -590, 550, -590, 550, -7, -540, -7]);
  img(layerDancer, -400, -562, 791, 595);
  end();
  dust(t, 90, 0.63);
  save(640, 296, 0, zoom * 0.944, zoom * 0.944);
  shadow('#ffe7a747', 14, 0, 3);
  img(layerDancer, -400, -264);
  end();
  let stop = S(0.203, 0.366, u) * S(0.847, 0.726, u);
  for (let j = 0; j < 149; j++) {
    let h = hash(j + 823),
      a = h * T + az * 1.6,
      z = sin(a),
      r = range(44 - j, 276, 445);
    let x = 640 + r * cos(a),
      y = 347 + z * 72 + 54 * sin(h * 7.3) + hash(654 - j) * 99;
    let b = stop * (0.45 + 0.38 * z);
    if (b > 0.014) {
      dot(x, y, 2.7 + z * 1.6, tint('#fff1b1', b));
      if (j % 5 === 0) glow(x, y, 12, 11, gold, b);
    }
  }
  vignette(0.52);
}

function wavePerson(f) {
  const shoulder = [528, 450];
  const wrist = [382 + 663 * S(0.08, 0.76, f), 191 + 299 * S(0.07, 0.72, f)];
  const elbow = aim(shoulder, wrist, 271, 255, 1);
  let skin = '#db7144';
  paint(
    'M277 732 Q241 444 356 417 Q460 394 553 451 Q621 503 619 750Z',
    grad(262, 423, 651, 729, '#247f8d', '#0d3349'),
    ink,
    3.6,
  );
  seg(420, 414, 423, 372, skin, 81);
  profile(429, 323, 1.05, true, -0.13);
  line([shoulder, elbow, wrist], ink, 67);
  line([shoulder, elbow, wrist], skin, 60);
  line([pt(elbow, wrist, 0.12), wrist], '#ffac73', 31);
  seg(...shoulder, ...pt(shoulder, elbow, 0.45), '#135161', 88);
  seg(...pt(shoulder, elbow, 0.4), ...pt(shoulder, elbow, 0.47), cream, 86);
  save(...wrist, -0.137 + 0.33 * f);
  ellipse(0, -38, 57, 73, grad(-69, -88, 54, 3, '#c64823', '#ffb77c', '#ec7945'), ink, 3);
  for (let j = 0; j < 5; j++) {
    let a = PI * (-0.851 + 0.145 * j),
      h = [87, 118, 131, 119, 95][j],
      x = (j - 2) * 19;
    let p = [x, -54],
      q = [x + h * 0.44 * cos(a), -36 + h * sin(a)];
    seg(...p, ...q, '#663223', 20);
    seg(...p, ...q, '#ffab71', 17);
    seg(...pt(p, q, 0.67), ...pt(p, q, 0.76), '#b8552d', 8);
  }
  rect(-44, -3, 88, 32, brass(-49, 0, 45, 0), 6);
  dot(0, 10, 23, ink, gold, 4);
  end();
}
function scanline({ u }) {
  let p = ramp(0.126, 0.854, u),
    Y = round(720 * p);
  let grid = layer('check', () => {
    fill(grad(0, 0, 0, 720, '#07213c', '#117387', '#26868c'));
    for (let j = 0; j < 20; j++) seg(j * 72, 0, j * 72, 720, '#b0f5da73', 2.2);
    for (let j = 0; j < 11; j++) seg(0, j * 72, 1280, j * 72, '#b0f5da73', 2.2);
    texture(0.31);
  });
  img(grid, 0, 0);
  let frozen = layer('freeze', () => {
    for (let y = 0; y < 720; y += 3) {
      save();
      clip([0, y, W, y, W, y + 3, 0, y + 3]);
      wavePerson((y + 1) / 720);
      end();
    }
  });
  img(frozen, 0, 0);
  save();
  clip([0, Y, W, Y, W, H, 0, H]);
  ctx().clearRect(0, 0, W, H);
  img(grid, 0, 0);
  wavePerson(p);
  end();
  if (Y > 0 && Y < 720) {
    glow(640, Y, 1132, 57, '#21f6e3', 0.58);
    seg(0, Y, 1280, Y, '#9afffb', 5);
    seg(0, Y, 1280, Y, cream, 1.5);
  }
  vignette(0.32);
}
function tower(x, y, k, t) {
  save(x, y, 0, k);
  rect(-74, -382, 148, 386, grad(-54, 0, 67, 0, '#f4b369', '#cf6533', '#944328'));
  rect(54, -378, 21, 381, '#793626');
  for (let j = 0; j < 6; j++) rect(-76, -j * 41 - 32, 139, 3, '#ffcd7b60');
  rect(-89, -380, 175, 24, '#542c2c');
  rect(-79, -379, 8, 370, '#ffe9a1');
  paint([-101, -381, 0, -512, 98, -381], '#183544');
  paint([-101, -381, 0, -512, 42, -381], '#27636a');
  seg(0, -534, 0, -498, gold, 4);
  dot(0, -534, 6, gold);
  rect(-80, -246, 159, 14, '#63252b');
  dot(-5, -304, 48, cream, ink, 5);
  each(12, (i) => {
    let a = (T * i) / 12;
    seg(-5 + 36 * cos(a), -304 + 36 * sin(a), -5 + 42 * cos(a), -304 + 42 * sin(a), ink, 3);
  });
  for (let a of [t * 0.28, t * 3.36]) seg(-5, -304, -5 + 26 * sin(a), -304 - 26 * cos(a), ink, 5);
  for (let j = 0; j < 3; j++) rect(-50 + 34 * j, -203, 22, 59, ink, 10);
  rect(-35, -105, 63, 135, '#4c2331', 31);
  end();
}
function facades(y, dx, repeat = 14) {
  for (let i = 0; i < repeat; i++) {
    let x = rem(i * 151 + dx, repeat * 151) - 151;
    let h = range(884 - i, 113, 202),
      c = ['#d87648', '#f7c677', '#eba96a', '#b8422b', '#ffdf9a'][i % 5];
    rect(x, y - h, 153, h + 2, c);
    rect(x + 124, y - h, 31, h, '#642b315c');
    rect(x, y - h - 18, 154, 21, '#83312b');
    paint([x - 2, y - h - 16, x + 37, y - h - 61, x + 112, y - h - 61, x + 154, y - h - 15], '#81332a');
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < floor(h / 47); k++) {
        let xx = x + 12 + 32 * j,
          yy = y - h + 11 + 43 * k;
        rect(xx, yy, 17, 28, '#20323f', 4);
        rect(xx, yy + 13, 15, 2, c);
        rect(xx + 7, yy, 1.6, 24, c);
        seg(xx - 2, yy + 29, xx + 20, yy + 29, cream, 2.1);
      }
  }
}
function piazza({ t, u }) {
  let travel = 2348 * u,
    xx = 643 + 9 * sin(t * 0.7);
  fill(grad(0, 0, 0, 416, '#397d95', '#ffd29c', '#ffdb8d'));
  dot(841 - 344 * u, 183, 83, '#ffedce');
  for (let j = 0; j < 41; j++) {
    let x = rem(hash(j + 238) * 1481 - 384 * u, 1600) - 157;
    glow(x, 72 + hash(631 - j) * 208, 129, 11, '#fff9d0', 0.51);
  }
  ridge(349, 125, 5, 83, '#bd6f56');
  facades(477, -travel * 0.173);
  tower(xx, 477, 0.806, t);
  rect(0, 471, W, 249, grad(0, 471, 0, 732, '#fdbe83', '#98503e'));
  for (let j = -21; j < 20; j++) {
    let x = rem(j * 111 - travel * 0.74, 42 * 111) - 1831;
    seg(x, 472, 640 + (x - 640) * 2, 729, '#81413196', 2);
  }
  for (let y of [498, 534, 584, 644, 718]) seg(0, y, 1280, y, '#ffc584', 3);
  for (let j = 0; j < 37; j++) {
    let h = hash(7 + j),
      s = 0.45 + h * 0.99;
    let x = rem(hash(21 - j) * 1550 + travel * 0.42 * (j % 2 ? -1 : 1) - travel * h * 0.37, 1520) - 104;
    save(x, 485 + h * 145, 0, s);
    ellipse(8, 0, 23, 4, '#341a2969');
    dot(0, -71, 10, '#2d2232');
    line([-8 * sin(j + 27 * t), 0, 1, -28, 10 * sin(j + 27 * t), -2], ink, 6);
    rect(-11, -62, 22, 37, [ink, '#873327', '#c7341a', '#2b6567'][j % 4], 9);
    end();
  }
  for (let i = 0; i < 6; i++) {
    let x = rem(i * 806 - 1.48 * travel, 4836) - 310;
    rect(x, 0, 84, 720, grad(x, 0, x + 84, 0, '#2e1627', '#7b3a29', '#bd6235'));
    rect(x - 9, 144, 103, 24, '#442028');
    arc(x + 448, 178, 407, PI, T, '#412029', 71, 338);
  }
  seg(0, 662, 1280, 662, ink, 20);
  for (let j = 0; j < 10; j++) {
    let x = rem(j * 196 - 2.55 * travel, 1960) - 214;
    seg(x, 659, x, 722, ink, 14);
  }
  texture(0.38);
  vignette(0.42);
}
function globe({ u, t }) {
  const pano = layer(
    'pano',
    () => {
      rect(0, 0, 3072, 1536, grad(0, 171, 0, 978, '#16658c', '#81cbd0', '#ffdf9b'));
      for (let j = 0; j < 116; j++)
        glow(3072 * hash(116 + j), 246 + 411 * hash(j - 98), 172, 28, '#ffe7b1', 0.49);
      rect(0, 789, 3072, 783, grad(0, 789, 0, 1550, '#6d9c4c', '#0b5255', '#143332'));
      facades(797, 68, 23);
      tower(1536, 796, 0.621, 0.57);
      for (let i = 0; i < 98; i++) {
        let x = rem(i * 51, 3072);
        if (abs(x - 1536) < 140 || i % 5 < 2) continue;
        pine(x, 811 + 52 * hash(i - 112), range(i + 441, 52, 161), '#194642');
      }
      for (let j = 0; j < 8; j++) rect(0, 906 + j * 51, 3072, 3, '#d1ee8c49');
    },
    3072,
    1536,
  );
  let d = get(pano);
  let a = S(0.173, 0.844, u),
    angle = (a * PI) / 2,
    cosA = cos(angle),
    sinA = sin(angle);
  let az = (1 - a) * (1.236 - t * 0.73) + a * 0.12 * (1 - u);
  let field = L(144, 799, a);
  const buf = raster('stereographic', 960, 540, (b, w, h) => {
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        let U = (x - 480) / field,
          V = (y - 270) / field,
          r = U * U + V * V + 1;
        let X = (2 * U) / r,
          Y = (2 * V) / r,
          Z = 2 / r - 1;
        let lat = clamp(Z * cosA + Y * sinA, -1, 1),
          lng = atan2(X, -Y * cosA + Z * sinA) + az;
        let f = floor(3072 * rem(0.5 + lng / T)),
          g = clamp(floor(1536 * (0.5 + Math.asin(lat) / PI)), 0, 1535);
        let j = 4 * (3072 * g + f);
        b[i] = d[j];
        b[i + 1] = d[j + 1];
        b[i + 2] = d[j + 2];
        b[i + 3] = 255;
      }
  });
  img(buf, 0, 0, W, H);
  texture(0.24);
  vignette(0.27);
}
module.exports = {
  167: tear,
  168: burn,
  169: blinds,
  170: suspended,
  171: scanline,
  172: piazza,
  173: globe,
  tower,
  facades,
};
