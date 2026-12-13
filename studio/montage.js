'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  floor,
  atan2,
  round,
  W,
  H,
  clamp,
  L,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  pt,
  trace,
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
  glow,
  type,
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, steel, dust, bird, rays, skyline, reflection, ridge, woodland, ground } = require('./art');
const { crop } = require('./interfaces');
const { stampVase } = require('./caption');
const ink = '#112334',
  sand = '#ffde9c',
  ice = '#fff5d7';
function kayak(t, x, y, hue, rate) {
  const phase = t * rate - 0.78,
    turn = sin(phase),
    drive = 0.62 + 0.31 * cos(phase);
  let tilt = 0.032 * turn,
    lean = 11 * turn;
  save(x, y + 4 * drive, tilt, 1.19);
  const spl = (u, index, z) => {
    const a = u * rate - 0.78,
      q = sin(a);
    return [4 + 135 * z * (0.62 + 0.31 * cos(a)), -92 + 137 * z * q];
  };
  let theta = atan2(137 * turn, 135 * drive);
  function blade(side) {
    let x = 134 * drive * side + 5,
      y = -91 + 137 * turn * side;
    seg(5, -91, x, y, '#172032', 7);
    save(x, y, theta + (side < 0 ? PI : 0));
    paint('M-34 -4 Q-11 -17 38 -10 Q51 0 38 10 Q-6 14 -34 4Z', '#ec4d18', ink, 3);
    seg(-24, 0, 36, 0, sand, 2);
    end();
  }
  function spray(side) {
    for (let j = 0; j < 39; j++) {
      let dt = rem(t * 2.7 + j * 0.176),
        c = t - dt * 0.36;
      let [x, y] = spl(c, j, side);
      if (y < -25) continue;
      x -= dt * 55;
      let op = S(-25, 32, y) * (1 - dt);
      ellipse(
        x + dt * range(j + 545, -75, 75),
        28 + 23 * side - 132 * dt * (1 - dt) * hash(178 + j),
        1.7 + hash(j) * 2,
        3.7,
        tint(ice, op),
      );
      if (j % 8 === 0) ellipse(x, 27 + side * 18, 14 + dt * 61, 1 + dt * 9, null, tint(ice, op * 0.8), 2);
    }
  }
  for (let j = 0; j < 13; j++)
    line(
      [-257 + hash(j) * 46, 27 + j * 2, -83 - hash(71 - j) * 21, 14 + j * 2],
      tint(ice, 0.43 * abs(sin(j + 0.9 * t))),
      2,
    );
  blade(-1);
  spray(-1);
  ellipse(-4, 31, 195, 11, '#02213773');
  paint(
    'M-199 -5 Q-89 -12 95 -9 Q153 -10 212 -27 Q189 3 153 17 Q22 46 -158 17Z',
    grad(0, -27, 0, 32, ice, hue, mix(hue, ink, 0.62)),
    ink,
    2,
  );
  line('M-178 0 Q12 17 195 -17', sand, 4);
  ellipse(-6, -11, 60, 12, ink);
  line([-19, -12, 40, -27, 107, -14], ink, 19);
  paint([lean - 21, -88, lean + 15, -101, 21, -22, -37, -16], '#193341');
  const ax = 6 + lean,
    ay = -87;
  for (let s of [-1, 1]) {
    let hx = 5 + 43 * s * drive,
      hy = -91 + 44 * s * turn;
    line([ax, ay, hx * 0.43 - 17 * s, hy * 0.54 - 23, hx, hy], '#462326', 15);
    line([ax, ay, hx * 0.43 - 17 * s, hy * 0.54 - 23, hx, hy], '#d68150', 10);
  }
  save(lean, -90);
  paint('M-37 44 L-24 -9 L8 -18 L20 39 L12 58 L-33 57Z', hue, ink, 3);
  line([-23, -9, -15, 56], ink, 6);
  seg(-30, 33, 18, 29, ink, 6);
  rect(-7, -37, 17, 35, '#99502f', 6);
  ellipse(4, -43, 19, 23, '#c57043', ink, 2);
  paint([19, -48, 28, -39, 18, -36], '#c57043');
  line([3, -48, 21, -48, 17, -42], ink, 5);
  paint('M-20 -41 Q-23 -81 14 -65 Q22 -62 24 -51 L38 -48 L2 -49 L-6 -37Z', ink);
  seg(-9, -59, 12, -60, hue, 4);
  end();
  blade(1);
  spray(1);
  line('M-198 28 Q-74 37 82 30 Q161 23 186 7', '#fff3cfac', 3);
  for (let j = 0; j < 6; j++) {
    let a = rem(t * 2 + j * 0.36);
    dot(168 - 36 * a, 17 - 38 * a * (1 - a) * hash(j - 42), 2 * (1 - a), ice);
  }
  end();
}
function fjords({ t, u }) {
  for (let j = 0; j < 2; j++) {
    save(640 * j, 0);
    clip([0, 0, 640, 0, 640, H, 0, H]);
    img(
      layer(
        'fjord-' + j,
        () => {
          fill(
            grad(
              0,
              0,
              0,
              490,
              ...(j ? ['#cd5242', '#ffab57', '#ffdfa0'] : ['#083967', '#49a2c2', '#ffdb9d']),
            ),
          );
          glow(418, 181, 234, 212, '#ffe291', 0.61);
          dot(418, 181, 66, ice);
          ridge(233, 258, 5, 74 - j * 28, j ? '#b45a43' : '#37718b');
          ridge(305, 330, 6, 9 + j, j ? '#883345' : '#184564', 30);
          ridge(388, 192, 3, 118 - j, j ? '#441c39' : '#052c3f', 75);
          rect(
            0,
            401,
            640,
            321,
            grad(
              0,
              400,
              0,
              720,
              ...(j ? ['#ffcf6e', '#be5846', '#432141'] : ['#2bb7b0', '#177d99', '#0a325e']),
            ),
          );
          texture(0.39);
          vignette(0.29);
        },
        640,
        720,
      ),
      0,
      0,
    );
    reflection(t, 399, 1120, 421, ice, 0.52);
    for (let z = 0; z < 3; z++)
      bird(125 + z * 38 + 23 * t, 128 + sin(z) * 29 + 15 * cos(t + z), 0.76, 3 * t + z);
    kayak(t, 228 + 152 * u, 522 + j * 18, j ? '#ffb535' : '#ff5226', j ? 3.81 : 5.04);
    for (let i = 0; i < 10; i++) {
      let y = 617 + 10 * i;
      line(
        trace((v) => [v * 710, y + 6 * sin(v * 14 + 3 * t + i) + 2 * sin(v * 35 + t)], 71),
        tint(ink, 0.27),
        2,
      );
    }
    end();
  }
  seg(640, 0, 640, H, ice, 4);
}
function ceramics({ src, u, t }) {
  fill('#201813');
  img(src, 3, 8, 894, 626, 0, 0, 1028, 720);
  rect(759, 0, 521, H, grad(765, 0, 1057, 0, '#1a121100', '#211312bc', '#201813'));
  save();
  shadow('#190c0cd6', 28, -5, 16);
  rect(846, 115, 388, 264, ice);
  end();
  img(src, 937, 46, 294, 190, 851, 120, 378, 254);
  let a = E(0.07, 0.283, u);
  fade(a, () => {
    type('林  栖', 882, 467 + 18 * (1 - a), 44, ice, 'serif', 700);
    seg(880, 489, 880 + 302 * a, 489, '#ebab66', 2);
    type('陶艺师   /   拉坯', 881, 542, 26, '#ffcd97', 'serif');
    save(1167, 448, 0, 0.56);
    stampVase(0, 0);
    end();
  });
  mode('screen', () => {
    rays(114, 0, 1.04 + 0.095 * sin(t), sand, 0.081);
    glow(276 + 141 * u, 114, 360, 180, '#ffb24d', 0.121);
  });
  vignette(0.24);
}
function stalls({ u, t, assets }) {
  fill('#171821');
  const colors = ['#db8f45', '#db4e1f', '#b25653', '#358099'];
  for (let j = 0; j < 4; j++) {
    let i = j % 2,
      q = floor(j / 2),
      x = 640 * i,
      y = 360 * q,
      local = u - 0.177 * j;
    let k = E(0.015, 0.218, local),
      push = S(-0.08, 0.995 - 0.16 * j, local);
    save(x, y);
    clip([0, 0, 640, 0, 640, 360, 0, 360]);
    rect(0, 0, 640, 360, mix('#1e141c', colors[j], 0.47));
    if (k > 0) {
      let cx = 320 * (1 - k);
      save();
      if (j === 0) clip([0, 0, 640 * k, 0, 640 * k, 360, 0, 360]);
      if (j === 1) clip([0, 360 - 360 * k, 640, 360 - 360 * k, 640, 360, 0, 360]);
      if (j === 2) clip([0, 0, 640, 0, 640, 360 * k, 0, 360 * k]);
      if (j === 3) clip([2 * cx, 0, 640, 0, 640, 360, 2 * cx, 360]);
      let w = (j === 3 ? 473 : 618) * (1 - 0.115 * push),
        h = (w * 9) / 16;
      let sx = 640 * i + 7 + (625 - w) * (i ? push : 1 - push),
        sy = 360 * q + 6 + (j === 3 ? 267 - h : 348 - h) * (0.5 + 0.4 * cos(j * 8 + 6 * push));
      img(assets.quad, sx, sy, w, h, 0, 0, 640, 360);
      glow(86 + 506 * push, 52, 319, 144, '#ffd890', 0.21, -0.55);
      end();
    }
    end();
  }
  seg(640, 0, 640, 720, ice, 6);
  seg(0, 360, 1280, 360, ice, 6);
}
function chamber({ u, src, t, n }) {
  plate(src);
  // Reserve an unbroken section of the upper stage curtain during the exchange.
  const track = [
    [1056, 57],
    [1058, 57],
    [1058, 57],
    [1060, 55],
    [1060, 51],
    [1060, 47],
    [1062, 43],
    [1062, 39],
    [1060, 35],
    [1056, 31],
    [1050, 27],
    [1042, 27],
    [1032, 27],
    [1022, 29],
    [1012, 31],
    [1004, 35],
    [1000, 37],
    [1000, 41],
    [1004, 43],
    [1010, 45],
    [1020, 49],
    [1030, 51],
    [1038, 53],
    [1046, 55],
    [1052, 55],
    [1058, 57],
  ];
  const [x, y] = pt(track[floor(n / 5)], track[floor(n / 5) + 1], (n % 5) / 5).map(round);
  // Extend the unlettered strips of stage either side of the old moving title.
  const d = src.getContext('2d').getImageData(x - 6, y - 7, 177, 39),
    q = d.data;
  for (let i = 0; i < 177; i++) {
    for (let j = 2; j < 37; j++) {
      const j0 = i * 4,
        idx = j0 + 708 * j;
      let f = S(0, 6, i) * S(176, 170, i) * S(0, 6, j) * S(38, 31, j);
      for (let c = 0; c < 3; c++) {
        let a = q[j0 + c],
          b = q[j0 + 38 * 708 + c];
        let result = L(a, b, j / 38);
        if (n < 44) {
          let v = q[j * 708 + c];
          if (v > 100 || (v > 85 && c === 0)) result = v;
          else if (y + j - 7 < 45 && a > 99) result = b;
        }
        q[idx + c] = L(q[idx + c], result, f);
      }
    }
  }
  ctx().putImageData(d, x - 6, y - 7);
  mode('screen', () => {
    let hit = pulse(0.51, 0.089, u);
    rays(72, -121, 1.1 - 0.25 * u, '#ffbe77', 0.094 + 0.09 * hit);
    glow(219 + 679 * u, 165, 322, 150, '#ffae54', 0.081 + hit * 0.22, 0.6);
    glow(497 + 383 * u, 436, 366, 14, '#ffb957', hit * 0.53, 0.21);
    dust(t, 138, 0.49);
  });
  vignette(0.45);
}
module.exports = { 42: fjords, 43: ceramics, 44: stalls, 45: chamber, kayak };

function train(x, y, s = 1, painted = '#d53127') {
  save(x, y, 0, s);
  for (let j = 0; j < 5; j++) {
    save(-256 * j, 0);
    rect(-255, 52, 259, 13, '#1b1d25');
    for (let i of [-227, -191, -58, -23]) dot(i, 64, 12, ink, '#969da2', 3);
    rect(-246, -22, 237, 21, '#424553', 9);
    let shape =
      j === 0 ? 'M-251 -9 H-45 Q-11 -9 -2 26 L8 39 Q14 63 -17 63 H-251Z' : 'M-251 -9 H-3 V63 H-251Z';
    paint(shape, grad(0, -9, 0, 63, '#ffc477', painted, painted, '#6c2027'), ink, 1.4);
    rect(-251, 36, 238, 10, '#efe7cd');
    for (let i = 0; i < 6; i++) {
      let x = -240 + 35 * i;
      rect(x, 0, 30, 24, grad(x, 0, x + 24, 22, '#092031', '#5798ae', '#102236'), 4, '#ffd796', 1.3);
      seg(x + 15, 1, x + 15, 23, '#2d3946', 1.4);
    }
    if (j === 0) {
      paint([-32, -4, -11, 0, 0, 24, -18, 24], ink);
      dot(2, 39, 5, '#fff5b6');
      glow(0, 42, 44, 24, '#ffe7ad', 0.82);
    } else rect(-31, -2, 22, 58, '#f8dfa7', 2, ink, 2);
    end();
  }
  end();
}
function strip({ u, t, assets }) {
  fill('#12100e');
  const f = S(0.126, 0.232, u) + S(0.379, 0.491, u) + S(0.627, 0.738, u),
    p = 899;
  for (let j = -1; j < 5; j++) {
    let x = 211 + (j - f) * p;
    if (x > W || x < -p) continue;
    let k = clamp((u - 0.235 * j + 0.088) * 2.58);
    save(x, 113);
    for (let i = 0; i < 15; i++) for (let y of [-48, 519]) rect(9 + 59.94 * i, y, 34, 25, '#ecdcb8', 4);
    let serial = String(106 + j);
    type('RV   50D    ▸    ' + serial, 5, 587, 18, '#f29b55', 'mono', 700);
    type('▸   ' + serial + ' A', 756, -12, 18, '#e39953', 'mono', 700);
    clip([0, 0, 858, 0, 858, 481, 0, 481]);
    if (j === 0) crop(assets.rail, 0, 0, 858, 481, 1.17, 0.18 + 0.72 * k, 0.45);
    else {
      if (j === 1) {
        fill(grad(0, 0, 0, 481, '#d3674c', '#ffd391', '#903e4c'));
        dot(650, 122, 70, '#fff3bf');
        skyline(247, 0, 24 * k, true);
        skyline(324, 1, 65 * k, true);
        skyline(395, 2, 118 * k);
      } else if (j === 2) {
        img(woodland('valley'), -85 - 65 * k, -63, 1077, 608);
        rect(0, 357, 858, 128, grad(0, 357, 0, 483, '#418494', '#112a43'));
        reflection(t, 357, 1280, 448);
      } else crop(assets.lake, 0, 0, 858, 481, 1.17, 0.17 + 0.63 * k, 0.5);
      const y = j === 2 ? 301 : 383;
      for (let i = 0; i < 10; i++) {
        let x = i * 127 - 78;
        rect(x, y, 21, 245, '#342c34');
        rect(x, y, 5, 200, '#c38658');
        paint([x - 32, y, x + 54, y, x + 21, y + 45, x, y + 45], '#433940');
      }
      rect(0, y - 7, 870, 31, '#261f26');
      seg(0, y - 4, 865, y - 4, '#ffba76', 3);
      train(220 + 743 * k, y - 52, 0.6);
      for (let j = 0; j < 7; j++) {
        let x = j * 168 - 89;
        seg(x, y, x, y - 132, ink, 4);
        seg(x, y - 121, x + 84, y - 121, ink, 3);
      }
      seg(0, y - 93, 870, y - 93, ink, 2);
    }
    rect(0, 0, 860, 481, grad(0, 375, 0, 485, '#140e0a00', '#0a0f21ee'));
    type(['站台', '近郊', '河谷', '雪山'][rem(j, 4)], 33, 447, 34, ice, 'serif', 700);
    end();
  }
  texture(0.57, 48);
  vignette(0.31);
}
function cartons(x, y, s = 1, label = false) {
  save(x, y, 0, s);
  paint([0, 0, 180, 0, 180, -149, 0, -149], grad(0, -149, 34, 0, '#ffe1a2', '#c88238'), '#4b2c25', 3);
  paint([0, -148, 24, -172, 198, -172, 180, -148], '#f0bb66', '#744722', 2);
  paint([180, 0, 198, -24, 198, -172, 180, -148], '#b76832', '#673924', 2);
  rect(73, -148, 34, 147, '#ddb573');
  paint([73, -148, 107, -148, 128, -171, 94, -171], '#f9cf85');
  for (let j of [0, 1]) {
    const x = 15 + 21 * j;
    seg(x, -13, x, -40, ink, 4);
    paint([x - 9, -31, x, -45, x + 9, -31], ink);
  }
  if (label) {
    rect(66, -120, 103, 81, '#f64b16', 4);
    for (let j = 0; j < 20; j++) rect(73 + 4.4 * j, -74, hash(j) * 3 + 1, 24, ink);
    type('A 17', 74, -85, 28, ice, 'mono', 800);
  }
  end();
}
function parcel({ u, t }) {
  const pitch = W / 3,
    d = -99 + u * 1298,
    speed = d / 28;
  img(
    layer('depot', () => {
      for (let j = 0; j < 3; j++) {
        let x = j * pitch;
        save(x, 0);
        clip([0, 0, pitch, 0, pitch, H, 0, H]);
        fill(
          grad(0, 0, 0, H, ['#783526', '#172741', '#1a403f'][j], ['#ebb05f', '#53959d', '#80b8a4'][j]),
        );
        for (let a = 0; a < 12; a++) seg(a * 42 + 1, 0, a * 42 + 1, 720, '#0003', 3);
        type(['01', '02', '03'][j], 31, 157, 125, '#ffffff3d', 'bold', 800);
        type(['打包', '核验', '装车'][j], 210, 151, 43, ice, 'bold', 800);
        if (j === 0) {
          for (let a = 0; a < 3; a++)
            for (let b = 0; b < 2 + (a === 0); b++) cartons(129 * a - 33, 496 - b * 106, 0.694);
        } else if (j === 1) {
          for (let a of [55, 339]) {
            rect(a, 241, 27, 242, steel(a, 0, a + 31, 0));
            rect(a - 9, 213, 49, 54, ink, 7);
          }
          rect(56, 214, 315, 39, ink, 9);
          rect(129, 249, 173, 32, '#182a38', 8);
        } else {
          rect(53, 195, 383, 304, '#13242e');
          for (let y = 207; y < 471; y += 28) rect(66, y, 363, 22, '#37626e');
          for (let j = 0; j < 2; j++) rect(42 + j * 352, 178, 19, 328, '#ffb945');
        }
        end();
      }
      texture(0.53);
    }),
    0,
    0,
  );
  for (let x of [pitch, 2 * pitch]) seg(x, 0, x, 720, '#eee3bc', 6);
  rect(0, 499, 1280, 137, grad(0, 498, 0, 632, '#344357', '#101b2a', '#3e5457'));
  for (let j = -1; j < 23; j++) {
    let x = j * 61 + 13;
    dot(x, 552, 28, steel(x - 26, 528, x + 22, 570), ink, 3);
    dot(x, 552, 10, ink);
    seg(x, 552, x + 17 * cos(speed), 552 + 17 * sin(speed), '#32485b', 5);
  }
  for (let j = -2; j < 26; j++) rect(j * 56 + rem(d, 56), 487, 52, 18, ink, 4);
  for (let j = 0; j < 34; j++) {
    let x = j * 43;
    paint([x, 602, x + 22, 602, x + 8, 627, x - 14, 627], '#f6b63f');
  }
  ground(d + 100, 485, 152, 27);
  cartons(d, 485, 1.26, true);
  let k = S(307, 415, d) * S(613, 566, d),
    done = S(561, 625, d);
  fade(k, () => {
    paint([557, 280, 726, 280, 747, 492, 537, 492], grad(0, 280, 0, 480, '#88fff709', '#70fff261'));
    let y = 292 + 166 * S(375, 603, d);
    seg(562, y, 718, y, '#abfff4', 6);
    glow(640, y, 142, 15, '#a0fff8');
  });
  rect(565, 263, 152, 8, mix('#7deee3', '#b8fc37', done), 4);
  fade(done, () => {
    dot(794, 131, 28, '#c6ff48');
    line([779, 130, 791, 142, 811, 119], ink, 6);
  });
  vignette(0.35);
}
Object.assign(module.exports, { 46: strip, 47: parcel, train, cartons });
