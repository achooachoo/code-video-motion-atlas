'use strict';
const {
  sin,
  cos,
  max,
  T,
  W,
  H,
  rem,
  hash,
  range,
  noise,
  fb,
  trace,
  each,
  tint,
  mix,
  layer,
  save,
  end,
  shadow,
  grad,
  rect,
  fill,
  paint,
  line,
  seg,
  dot,
  glow,
  img,
  texture,
  vignette,
} = require('./ink');
// Shared sets. Parallax and transient effects are evaluated after the background is cached.
const brass = (x, y, X, Y) =>
  grad(x, y, X, Y, '#4a230f', '#c78542', '#ffe8ac', '#a6662b', '#482311', '#f2be68');
const steel = (x, y, X, Y) =>
  grad(x, y, X, Y, '#182533', '#889594', '#f4faf0', '#839baa', '#354457', '#c3d2cd');
const wood = (x = 0, y = 0, X = 0, Y = 720) =>
  grad(x, y, X, Y, '#442123', '#b65f31', '#8d452a', '#4f2826');
function board() {
  img(
    layer('walnut', () => {
      fill(wood(0, 450, 1140, 15));
      each(1450, (i) => {
        const y = range(i, -10, 729),
          x = range(i + 13, -450, 1230),
          h = range(i + 71, 260, 1170);
        line(
          trace(
            (u) => [x + h * u, y + 1.65 * sin(7 * u + i) + 0.61 * sin(31 * u) + 5 * noise(u * 4, i >> 3)],
            13,
          ),
          i % 3 ? '#ffc99816' : '#200b1340',
          range(76 * i, 0.3, 2.4),
        );
      });
      for (let y of [215, 517]) {
        seg(0, y, 1280, y, '#401d22', 3);
        seg(0, y + 3, 1280, y + 3, '#ffc99170', 2);
      }
      vignette(0.46);
      texture(0.61);
    }),
    0,
    0,
  );
}
function dust(t, k = 42, alpha = 0.44, col = '#ffe8bc') {
  each(k, (i) => {
    const x = rem(hash(i + 1) * 1450 + t * (14 + hash(i + 7) * 19) + 32 * sin(i + t), 1430) - 60;
    const y = rem(hash(i + 734) * 982 - t * (9 + hash(577 - i) * 13) + 16 * cos(i + t * 1.3), 970) - 128;
    let s = hash(81 - i) ** 3 * 3 + 1;
    dot(x, y, s, tint(col, alpha * (0.5 + 0.48 * sin(i + t * 2))));
  });
}
function pine(x, y, h, col, slant = 0) {
  save(x, y, slant, h / 100);
  let body = [[0, -101]];
  for (let side of [1, -1]) {
    let q = [];
    for (let i = 0; i < 9; i++) {
      let r = i * 1.87 + 4,
        y = i * 9.2 - 91;
      q.push(
        [side * r, y + 8],
        [side * 0.75 * r, y + 5],
        [side * (r + 2), y + 11],
        [side * 0.43 * r, y + 6],
      );
    }
    if (side < 0) q.reverse();
    body.push(...q);
    if (side > 0) body.push([2, -14], [1.9, 2], [-1.9, 2], [-2, -14]);
  }
  paint(body, col);
  end();
}
function ridge(y, amp, freq, key, col, trees = 0, xx = 0, N = 165) {
  let fn = (x) => y + amp * (fb((freq * x) / 1280 + 7, key) - 0.5);
  const points = trace((u) => [u * (1280 + xx * 2) - xx, fn(u * (1280 + xx * 2) - xx)], N);
  paint([...points, [1285 + xx, 730], [-5 - xx, 730]], col);
  if (trees)
    each(134, (j) => {
      let x = (j / 134) * (1280 + xx * 2) - xx;
      pine(x, fn(x) + 13, trees * (0.48 + hash(j + key)), col, 0.09 * sin(j));
    });
}
function woodland(name, d = 0) {
  const forest = ['#0c1930', '#173854', '#437781', '#f7af63', '#fff3be'];
  const dawn = ['#382039', '#883749', '#e87550', '#ffe894', '#fefad9'];
  let p = d ? dawn : forest;
  return layer(name, () => {
    fill(grad(60, 0, 210, 620, ...p));
    each(580, (i) =>
      dot(
        hash(i - 73) * 1280,
        hash(i + 93) * 390,
        0.24 + hash(i + 375) ** 4 * 1.34,
        tint('#effdff', hash(i)),
      ),
    );
    glow(902, 181, 384, 332, p[3], 0.53);
    dot(902, 181, 70, p[4]);
    each(27, (i) =>
      glow(
        hash(i) * 1480,
        hash(i - 449) * 340 + 115,
        range(i * 19, 64, 317),
        range(i * 57, 3, 16),
        '#ffeac9',
        0.135,
        -0.057,
      ),
    );
    ridge(339, 247, 5, 14, d ? '#b3574f' : '#294960');
    ridge(410, 176, 4, 22, d ? '#743240' : '#163552', 45);
    ridge(519, 203, 4, 28, d ? '#502436' : '#112640', 106);
    for (let j = 0; j < 3; j++)
      glow(220 + j * 382, 458 + 52 * sin(j * 2), 620, 67, d ? '#ffb367' : '#739ec4', 0.32);
    ridge(639, 234, 3, 45, d ? '#301832' : '#091933', 126);
    texture(0.3);
  });
}
function bird(x, y, s, phase, color = '#112138') {
  save(x, y, 0, s);
  let q = sin(phase);
  paint('M-16 5L-6 1Q3 -5 9 -3L18 0L10 1L5 3L-3 3L-12 10L-8 4Z', color);
  paint('M4 2Q-3 ' + (-12 * q - 2) + ' -29 ' + (-24 * q - 1) + 'Q-14 ' + (-5 * q - 1) + ' -4 3Z', color);
  paint('M-3 1Q7 ' + (9 * q - 2) + ' 19 ' + (14 * q - 2) + 'L4 3Z', color);
  end();
}
function skyline(level, depth = 0, offset = 0, light = false) {
  let pitch = 59 + depth * 14;
  for (let j = -3; j < 26; j++) {
    let x = rem(j * pitch - offset, 29 * pitch) - 126,
      w = pitch - 3,
      h = 28 + hash(67 * j + depth) * 156;
    let col = light ? ['#d3a18c', '#a0625b', '#743741'][depth] : ['#785374', '#3e3658', '#20213b'][depth];
    rect(x, level - h, w, h + 63, grad(x, level - h, x, level, col, mix(col, '#160e2b', 0.51)));
    rect(x, level - h - 7, w * 0.36, 9, col);
    if (j % 4 == 0) seg(x + w * 0.4, level - h, x + w * 0.4, level - h - 54, col, 2);
    rect(x, level - h, 5, h, '#ffbd776b');
    for (let yy = level - h + 8; yy < level; yy += 14)
      for (let a = 9; a < w - 9; a += 12)
        rect(x + a, yy, 7, 8, hash(yy + a * 17) > 0.73 ? '#ffce82b5' : '#130f2443');
  }
}
function lamp(x, y, s = 1) {
  save(x, y, 0, s);
  rect(-4, -128, 8, 129, '#162438');
  rect(-9, -32, 18, 32, '#172331', 3);
  paint([-15, -128, 16, -128, 8, -90, -8, -90], '#ffc562', '#352a29', 3);
  paint([-22, -128, 0, -154, 22, -128], '#162537');
  glow(0, -111, 63, 64, '#ffc05e', 0.72);
  end();
}
function rays(x, y, angle, col, alpha) {
  save(x, y, angle);
  each(17, (i) => {
    let a = (hash(i * 7) - 0.5) * 0.88;
    save(0, 0, a, 1, 1, alpha * hash(i - 18));
    paint(
      [0, 0, 1100, -range(i + 2, 14, 97), 1100, range(i + 31, 24, 91)],
      grad(0, 0, 1070, 0, col, tint(col, 0.65), tint(col, 0)),
    );
    end();
  });
  end();
}
function reflection(t, y, w = 1280, cx = 706, col = '#ffe5b9', alpha = 0.38) {
  each(562, (i) => {
    let d = hash(i + 52),
      x = cx + (hash(i - 618) - 0.5) * w * (0.32 + d) + 12 * cos(i * 21 + t * 2.35);
    rect(
      x,
      y + (720 - y) * d,
      (6 + hash(i * 66) ** 3 * 55) * (0.6 + 0.63 * d),
      0.5 + d * 1.82,
      tint(col, alpha * (0.49 + 0.48 * sin(t * 3 + i))),
    );
  });
}
function plate(v, k = 1, x = 0, y = 0) {
  let s = max(W / v.width, H / v.height) * k;
  img(v, (W - v.width * s) / 2 + x, (H - v.height * s) / 2 + y, v.width * s, v.height * s);
}
function mat(x, y, w, h, co, dx = 0, dy = 14, size = 26) {
  save();
  shadow('#060c1a64', size, dx, dy);
  rect(x, y, w, h, co);
  end();
}
function wheel(x, y, R, a, thick = 12, spokes = 16) {
  save(x, y, a);
  dot(0, 0, R, null, '#161928', thick);
  dot(0, 0, R - thick * 0.66, null, '#e9dfbc', 3);
  each(spokes, (j) => {
    let q = (T * j) / spokes;
    seg(0, 0, (R - thick) * cos(q), (R - thick) * sin(q), '#adbdc5', 1.7);
  });
  dot(0, 0, 9, '#d0d8ce', '#171e2b', 4);
  rect(R - 24, -3, 13, 6, '#ee582c', 2);
  end();
}
function ground(x, y, r = 245, h = 26, op = 0.58) {
  glow(x, y, r, h, '#0a0819', op);
}
function flick(x, y, r, col, ang = 0) {
  save(x, y, ang, r);
  paint([0, -1, 0.077, -0.18, 0.86, 0, 0.077, 0.18, 0, 1, -0.077, 0.18, -0.86, 0, -0.077, -0.18], col);
  end();
}
module.exports = {
  plate,
  brass,
  steel,
  wood,
  board,
  dust,
  woodland,
  pine,
  ridge,
  bird,
  skyline,
  lamp,
  rays,
  reflection,
  mat,
  wheel,
  ground,
  flick,
};
