'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  min,
  max,
  floor,
  hypot,
  atan2,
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
  mix,
  layer,
  save,
  end,
  fade,
  blurred,
  grad,
  rect,
  fill,
  paint,
  clip,
  line,
  seg,
  dot,
  glow,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { board, plate, wood, brass, dust, ground, flick, pine, rays, reflection } = require('./art');
const { mesh } = require('./mesh');
const { lens, plus } = require('./space');

const ink = '#0b1f31',
  pineGreen = '#034854',
  cream = '#ffefcb',
  coral = '#c43c20',
  sun = '#e9a635';
function cover() {
  return layer(
    'tale',
    () => {
      rect(0, 0, 860, 1080, '#00515b');
      for (let j of [24, 38, 67])
        rect(j, j, 860 - 2 * j, 1080 - 2 * j, null, 9, '#edb348', j === 38 ? 2 : 6);
      center('ALPINE', 430, 235, 134, cream, 'serif', 600);
      center('P A P E R    V I L L A G E', 430, 333, 36, '#f9bf43', 'serif', 700);
      dot(430, 636, 222, coral, '#ffdb6f', 6);
      save();
      clip(dot(430, 636, 217, null));
      dot(354, 573, 84, sun);
      paint([179, 661, 485, 440, 719, 712, 695, 890, 144, 890], cream);
      paint([484, 440, 449, 650, 520, 604, 673, 826, 788, 706], ink);
      paint([0, 721, 371, 584, 584, 776, 882, 684, 899, 986, -20, 899], '#21a29c');
      for (let j = 0; j < 29; j++) pine(214 + j * 19, 847 + hash(j) * 91, 159 + hash(712 + j) * 178, ink);
      end();
      for (let x of [139, 721]) flick(x, 591, 74, '#fce796');
      center('Nº   07', 430, 959, 44, cream, 'serif', 500);
      texture(0.59);
    },
    860,
    1080,
  );
}
function leafPage(side) {
  return layer(
    'paper' + side,
    () => {
      rect(
        0,
        0,
        860,
        1080,
        grad(0, 0, 860, 0, side > 0 ? '#b38451' : '#ffeabf', '#ffeabd', side > 0 ? '#fcdea5' : '#b38451'),
      );
      for (let i = 0; i < 2; i++)
        rect(29 + i * 8, 29 + i * 8, 802 - 16 * i, 1022 - 16 * i, null, 5, coral, i ? 1 : 4);
      for (let j = 0; j < 17; j++) {
        let y = 77 + j * 61;
        seg(70, y, 785, y, '#995d3b35', 2);
      }
      for (let j = 0; j < 214; j++)
        dot(range(j, 95, 777), range(j + 818, 92, 953), 1 + hash(21 - j) * 3, '#b979392e');
      center(side < 0 ? '14' : '15', 430, 1002, 44, coral, 'serif', 600);
      texture(0.6);
    },
    860,
    1080,
  );
}
function cutout(kind, side) {
  return layer(
    'cut' + kind + side,
    () => {
      const k = side === 1;
      if (kind === 0) {
        if (k) {
          rect(480, 190, 12, 344, '#ffe198');
          dot(494, 137, 109, '#ffb84f', cream, 6);
        }
        let x = k ? 315 : 427;
        let p = [7, 636, 99, 382, 185, 421, x, k ? 161 : 30, 784, 636];
        paint(p, '#176575', cream, 7);
        paint([x, k ? 161 : 30, x - 24, 338, x + 38, 312, x + 117, 635, 784, 636], ink);
        paint(
          [
            x - 99,
            k ? 337 : 245,
            x,
            k ? 161 : 30,
            x + 131,
            k ? 293 : 239,
            x + 48,
            k ? 244 : 165,
            x + 11,
            258,
            x - 37,
            k ? 267 : 168,
          ],
          cream,
        );
        paint([0, 550, 226, 391, 540, 545, 795, 381, 800, 640, 0, 640], '#31989e');
        for (let j = 0; j < 21; j++) pine(j * 39 + 11, 643, 110 + hash(35 * j + side) * 187, '#09444b');
      } else {
        let count = kind === 1 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          let w = 776 / count,
            x = 13 + i * w,
            y = 184 + hash(i + kind * 44 + side) * 154;
          let c = [cream, '#dc6445', '#ffbe51', '#f4dfb4'][(i + kind + (k ? 1 : 0)) % 4];
          if (i === 1 && kind === 1) y = 148;
          rect(x, y, w, 491, c, 5, '#4e342f', 6);
          rect(x + w * 0.79, y, w * 0.21, 636 - y, '#98352578');
          paint([x - 10, y + 24, x + w * 0.5, y - 127, x + w + 10, y + 22], coral, cream, 6);
          line([x - 10, y + 24, x + w * 0.5, y - 127, x + w + 10, y + 22], ink, 9);
          dot(x + w * 0.51, y - 28, 22, ink, cream, 5);
          for (let j = 0; j < 2; j++)
            for (let l = 0; l < 2; l++) {
              let xx = x + w * (0.17 + j * 0.38),
                yy = y + 56 + l * 94;
              if (yy > 468) continue;
              rect(xx, yy, w * 0.224, 62, ink, 10);
              seg(xx + w * 0.11, yy + 2, xx + w * 0.11, yy + 59, cream, 4);
              seg(xx - 5, yy + 64, xx + w * 0.25, yy + 64, coral, 9);
            }
          rect(x + w * 0.31, 510, w * 0.31, 139, ink, 34);
        }
        for (let x of [29, 745]) pine(x, 645, 310, side < 0 ? pineGreen : '#177869');
      }
    },
    800,
    640,
  );
}
function popUp({ u, t }) {
  board();
  dust(t, 64, 0.42);
  let p = S(0.081, 0.71, u),
    a = PI * p,
    spread = S(0.04, 0.765, u);
  const camera = lens(
    1450,
    1374 - 214 * pulse(0.386, 0.136, u),
    -0.36 + 0.64 * S(0.035, 0.99, u),
    0.737 - 0.343 * spread,
    417 + 224 * spread,
    323 + 1 * spread + 17 * pulse(0.38, 0.126, u),
  );
  const g = mesh(camera, 1.5);
  let floorY = -138;
  ground(639, 508, 558, 160, 0.61);
  for (let side of [1, -1]) {
    let left = side < 0;
    let ca = left ? cos(a) : 1,
      sa = left ? sin(a) : 0;
    const P = (x, y, z) => [
      ca * x + sa * y,
      floorY + sa * x + (left ? -ca : 1) * y + (left ? 13 * (1 - p) : 0),
      z,
    ];
    function page(y, w, h, material, light = 1) {
      let q = [P(0, y, h), P(w, y, h), P(w, y, -h), P(0, y, -h)];
      if (left && y >= 0) q = [q[1], q[0], q[3], q[2]];
      g.face(q, material, light);
    }
    page(-19, 446, 283, left ? cover() : '#09313b');
    for (let i = 0; i < 5; i++) {
      let y = -i * 4,
        c = i === 4 ? '#7c2b1c' : i % 2 ? '#c08244' : '#edd19d';
      g.face([P(0, y, -283), P(446, y, -283), P(446, y - 4, -283), P(0, y - 4, -283)], c);
      g.face([P(446, y, -283), P(446, y, 283), P(446, y - 4, 283), P(446, y - 4, -283)], c);
    }
    page(0, 446, 283, leafPage(side), left ? 0.53 + 0.47 * spread : 1);
    for (let i = 0; i < 3; i++) {
      let phase = S(0.23 + i * 0.07, 0.7 + i * 0.071, u);
      let b = (phase * PI) / 2,
        h = [323, 201, 139][i],
        z = [167, 13, -153][i];
      let l = [7, 33, 68][i],
        r = 432 - l * 0.75;
      let y = 2 + i * 2;
      let upper = [
        P(l, y + sin(b) * h, z + (i === 0 ? -1 : 1) * cos(b) * h),
        P(r, y + sin(b) * h, z + (i === 0 ? -1 : 1) * cos(b) * h),
      ];
      let lower = [P(l, y, z), P(r, y, z)];
      let card = [upper[0], upper[1], lower[1], lower[0]];
      if (left) card = [card[1], card[0], card[3], card[2]];
      if (phase > 0.015) {
        g.face(
          [P(l, y - 0.51, z), P(r, y - 0.51, z), P(r, y - 0.51, z + 15), P(l, y - 0.51, z + 7)],
          '#bb8854',
        );
        for (let x of [l + 36, r - 48]) {
          g.face(
            [
              P(x, y, z + 29 * phase),
              P(x + 23, y, z + 29 * phase),
              P(x + 23, y + h * 0.44 * sin(b), z),
              P(x, y + h * 0.44 * sin(b), z),
            ],
            '#e4c18e',
          );
        }
      }
      g.face(card, cutout(i, side), 0.59 + 0.48 * phase);
    }
  }
  g.draw();
  texture(0.22);
  vignette(0.34);
}
// Rigid folds. The two sides share the keel. Each corner rotates about
// the diagonal from a keel endpoint to the centre of its gunwale.
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
const minus = (a, b) => a.map((v, j) => v - b[j]);
const mul = (a, k) => a.map((v) => v * k);
function rotateTo(a, b, v, w, f) {
  let d = minus(b, a),
    axis = mul(d, 1 / hypot(...d));
  let x = minus(v, a),
    p = plus(a, mul(axis, dot3(axis, x)));
  let U = minus(v, p),
    V = minus(w, p),
    Q = cross(axis, U);
  let angle = atan2(dot3(V, Q), dot3(V, U)) * f;
  return plus(p, plus(mul(U, cos(angle)), mul(Q, sin(angle))));
}
function hullState(u) {
  let angle = 0.013 + 1.209 * S(0.031, 0.431, u) - 0.354 * S(0.711, 0.912, u);
  let K = 265,
    W = 424,
    D = 184,
    h = D * sin(angle),
    z = D * cos(angle);
  let r = W - K - (D * D) / K,
    b = h / K;
  let y = (-r * b + sqrt((r * b) ** 2 + (1 + b * b) * ((W - K) ** 2 + D * D - r * r))) / (1 + b * b);
  let x = r + K + b * y;
  const corners = [];
  for (let side of [-1, 1]) {
    let B = [0, h, side * z];
    for (let end of [-1, 1]) {
      let A = [end * K, 0, 0],
        V = [end * W, h, side * z],
        target = [end * x, y, 0];
      let f = S(end < 0 ? 0.298 : 0.434, end < 0 ? 0.623 : 0.735, u);
      let C = rotateTo(A, B, V, target, f);
      let flap = S(0.038 + (end > 0 ? 0.049 : 0), 0.243 + (end > 0 ? 0.049 : 0), u);
      let axis = minus(V, A);
      axis = mul(axis, 1 / hypot(...axis));
      let R = [end * (W - K), 0, 0],
        parallel = mul(axis, dot3(axis, R));
      let perp = minus(R, parallel),
        w = side * end * PI * flap;
      let initial = plus(A, plus(parallel, plus(mul(perp, cos(w)), mul(cross(axis, perp), sin(w)))));
      let E;
      // Apply the same signed corner rotation to the folded edge.
      let cornerAxis = minus(B, A);
      cornerAxis = mul(cornerAxis, 1 / hypot(...cornerAxis));
      let P = minus(V, A),
        Q = minus(C, A);
      let delta = atan2(
        dot3(cross(cornerAxis, P), Q),
        dot3(P, Q) - dot3(P, cornerAxis) * dot3(Q, cornerAxis),
      );
      let rel = minus(initial, A),
        base = mul(cornerAxis, dot3(cornerAxis, rel)),
        normal = minus(rel, base);
      E = plus(A, plus(base, plus(mul(normal, cos(delta)), mul(cross(cornerAxis, normal), sin(delta)))));
      corners.push({ A, B, C, E, side, end, angle });
    }
  }
  return corners;
}
function boat({ u, t }) {
  let far = S(0.21, 0.991, u);
  fill(grad(51, 0, 944, 714, '#fcdb97', '#ffdfad', '#e59460'));
  let k = S(0.689, 0.943, u);
  fade(k, () => {
    fill(grad(0, 0, 0, 722, '#87cfc3', '#309aa8', '#145075'));
    reflection(t, 27, 1280, 704, '#fff4c9', 0.67);
  });
  let cam = lens(1514, 1608, -0.3 + 0.729 * far, 1.094 - 0.764 * far, 622, 355 + 143 * far);
  let g = mesh(cam, 2, 3e-10);
  ground(644, 399 + 127 * far, 517, 105, 0.34);
  let corners = hullState(u);
  for (let { A, B, C, E, side, end } of corners) {
    g.tri(A, C, E, side === 1 ? '#3476bf' : '#548ada');
    let near = side === -1,
      c = near ? '#1e5797' : '#58a7c9';
    g.tri(A, [0, 0, 0], B, near ? '#1b396b' : '#153d69');
    g.tri(A, B, C, near && end < 0 ? '#397bc3' : c, 0.91 + 0.16 * end);
    let edge = pt3(A, C, 0.972);
    g.face([B, C, edge, pt3(A, B, 0.958)], cream);
    for (let v of [0.164, 0.354, 0.544, 0.734, 0.924]) {
      let P = pt3(B, C, v),
        Q = pt3(B, C, v + 0.031);
      g.tri(pt3(P, A, 0.09), pt3(Q, A, 0.09), pt3(P, A, 0.19), '#88bcda');
    }
  }
  let rise = S(0.468, 0.865, u),
    a = L(corners[0].angle + 0.012, PI / 2, S(0.666, 0.905, u));
  let O = [0, 0, 0],
    V = [0, 182 * sin(a), 182 * cos(a)];
  let b = a + PI * (1 - rise) * 0.998;
  let peak = plus(V, [0, 97 * sin(b), 97 * cos(b)]);
  for (let j of [-1, 1]) {
    let A = [j * 178, 0, 0],
      edge = plus(V, [(j * 178 * 97) / 279, 0, 0]);
    let c = j < 0 ? '#fff0bb' : '#eb7843';
    g.face([V, edge, A, O], c);
    g.tri(V, edge, peak, c, 0.8 + 0.2 * rise);
    g.tri(pt3(peak, V, 0.62), pt3(peak, edge, 0.62), pt3(peak, V, 0.86), '#ca3728');
  }
  g.draw();
  dust(t, 43, 0.36);
  texture(0.53);
  vignette(0.35);
}
function pt3(a, b, t) {
  return a.map((v, i) => L(v, b[i], t));
}
module.exports = { 187: popUp, 188: boat, hullState, rotateTo };

function weaving({ u, t, n }) {
  let table = layer('loom', () => {
    board();
    rect(102, 31, 1076, 621, '#241416', 22, '#301b17', 10);
    for (let x of [65, 1112]) {
      rect(x, 12, 104, 690, wood(x, 10, x + 109, 30), 13, ink, 4);
      for (let y of [67, 666]) dot(x + 54, y, 17, brass(x + 40, y - 10, x + 68, y + 9));
    }
    rect(142, 46, 992, 65, wood(149, 46, 149, 111), 19, ink, 4);
    for (let i = 0; i < 51; i++) {
      let x = 190 + 18 * i;
      dot(x, 94, 7, ink);
      rect(
        x - 6,
        94,
        12,
        565,
        grad(x - 6, 0, x + 6, 0, '#6e4024', '#fff9d4', '#f6d699', '#a57243', '#72472e'),
        6,
      );
      for (let j = 0; j < 47; j++) seg(x - 5, 102 + j * 12, x + 4, 95 + j * 12, '#54321f69', 1.4);
    }
  });
  let step = max(0, n - 7);
  let r = min(17, step <= 36 ? step / 12 : 3 + (step - 36) / 6);
  let index = floor(r),
    a = rem(r),
    turn = index % 2 === 0;
  let rise = 18 * index,
    Y = 494 - rise,
    beat = 39 * (1 - S(0.684, 1, a));
  let zoom = 1 + 1.61 * (S(0.119, 0.35, u) - S(0.578, 0.857, u));
  let X = turn ? L(125, 1157, S(0.028, 0.68, a)) : L(1157, 125, S(0.028, 0.68, a));
  save(640, 360, 0, zoom);
  save(-640, -360 - (Y - 361) * S(1, 2, zoom));
  img(table, 0, 0);
  let warp = (x, level) => {
    seg(x, level - 8, x, level + 8, '#4e261fa7', 13);
    rect(
      x - 6,
      level - 10,
      12,
      20,
      grad(x, level - 11, x, level + 8, '#72543b', '#f0c792', '#ffe2ab', '#714623'),
      5,
    );
    for (let i = -1; i < 2; i++)
      seg(x - 5, level + i * 5 + 3, x + 4, level + i * 5 - 3, '#6639196c', 1.36);
  };
  let row = (j, y, start, finish) => {
    let c = ['#c5331a', '#eb632c', '#f6a137', '#113451', '#124e6b', '#222c45', '#df4f23', '#e98639'][
      rem(j, 8)
    ];
    let s = min(start, finish),
      e = max(start, finish);
    rect(
      s,
      y - 8,
      e - s,
      18,
      grad(0, y - 8, 0, y + 9, '#321915', mix(c, cream, 0.45), c, c, '#221929'),
      6,
    );
    for (let l = 0; l < 51; l++) {
      let x = 190 + l * 18;
      if (x < s - 1 || x > e + 1) continue;
      if (rem(l + j, 2) === 0) warp(x, y);
      else {
        for (let k = -1; k < 2; k++) seg(x + 5 * k - 2, y - 5, x + 5 * k + 1, y + 5, '#46171572', 1.3);
        if (abs(rem(l + 1, 10) - 5) === abs(rem(j + 2, 10) - 5))
          seg(x - 4, y - 1, x + 4, y - 1, '#fff2a7', 6);
      }
    }
  };
  for (let j = -9; j < index; j++) row(j, 494 - 18 * j, 182, 1098);
  if (index < 17) {
    let y = Y - beat;
    if (a < 0.9) {
      let xx = X;
      save(xx, y);
      paint(
        [-113, 0, -71, -23, 59, -22, 113, 0, 59, 22, -71, 22],
        brass(-69, -29, -55, 29),
        '#351819',
        3,
      );
      rect(-71, -12, 142, 24, ink, 12);
      rect(-45, -9, 90, 18, turn ? '#e05427' : '#5669bf', 4);
      for (let i = -40; i <= 40; i += 7) seg(i, -8, i + 3, 8, '#fadd877c', 2);
      end();
    }
    row(index, y, turn ? 182 : 1098, clamp(X, 182, 1098));
    for (let i = 0; i < 51; i++) {
      let x = 190 + 18 * i;
      if (abs(x - X) < 92 && rem(i + index, 2) === 0 && a < 0.9) {
        seg(x, y - 27, x, y + 26, '#ffe3ab', 7);
        warp(x, y - 17);
        warp(x, y + 2);
        warp(x, y + 18);
      }
    }
  }
  let head = Y - 89 + 57 * S(0.696, 0.977, a);
  if (index < 17) {
    rect(112, head - 26, 1056, 32, wood(0, head - 26, 0, head + 5), 8, '#381618', 4);
    for (let j = 0; j < 50; j++)
      rect(195 + j * 18, head + 2, 7, 18, brass(193 + j * 18, head, 202 + j * 18, head), 2);
    seg(158, head - 8, 1122, head - 8, '#f4a555', 2);
  }
  rect(83, 630, 1118, 65, wood(0, 629, 0, 695), 21, ink, 5);
  for (let x of [148, 1114]) rect(x, 630, 33, 66, brass(0, 629, 0, 695), 6);
  end();
  end();
  texture(0.47);
  vignette(0.39);
}
function plantLeaf(x, y, a, s) {
  if (s < 0.017) return;
  save(x, y, a, s);
  let p = paint(
    'M0 0Q-18 -26 -34 -36Q-55 -86 -2 -157Q59 -99 41 -39Q23 -11 0 0Z',
    grad(-35, -53, 56, -121, '#0a5935', '#469937', '#e1ea69'),
    '#c8ee65',
    2,
  );
  save();
  clip(p);
  paint([0, 0, 3, -69, -2, -157, -60, -122, -55, -11], '#cdf75747');
  for (let j = 0; j < 10; j++) {
    let y = -13 * j;
    for (let side of [-1, 1]) line([2, y, 22 * side, y - 17, 47 * side, y - 62], '#dbfa8894', 1.8);
  }
  end();
  line([0, 0, 2, -67, -2, -154], '#e1e980', 3);
  end();
}
function coilPoint(turn) {
  let a = PI - T * turn;
  return [790 + 56 * cos(a), 479 - turn * 142, sin(a)];
}
function vine({ u, t }) {
  let room = layer('greenhouse', () => {
    fill(grad(0, 0, 251, 611, '#0f6463', '#2b7460', '#0a252b'));
    for (let j = 0; j < 17; j++) {
      let x = -290 + j * 138;
      seg(x + 296, -1, x - 64, 727, '#042e2b98', 17);
      seg(x + 318, -1, x - 42, 727, '#eee6704d', 7);
    }
    rays(280, -45, 0.978, '#fffd91', 0.14);
    for (let i = 0; i < 79; i++)
      dot(W * hash(i), H * hash(511 + i), 5 + 42 * hash(i + 21), i % 3 ? '#f9ed7f33' : '#fffea44a');
    for (let i = 0; i < 37; i++)
      plantLeaf(
        W * hash(i + 913),
        806 + range(i + 27, -147, 83),
        range(i + 631, -1.4, 1.43),
        range(918 - i, 1.13, 3.3),
      );
    glow(403, 131, 480, 469, '#ffd858', 0.41);
  });
  fill('#032825');
  blurred(9, () => plate(room, 1.165, 56 - 97 * u, 0));
  dust(t, 127, 0.64, '#ffffcd');
  let approach = S(0.015, 0.338, u),
    q = 2.245 * S(0.329, 0.978, u);
  let move = S(0.234, 0.486, u),
    k = 1 + 1.06 * move;
  let camX = L(640, 773, move),
    camY = L(360, 422 - q * 87, move);
  save(640, 360, 0, k);
  save(-camX, -camY);
  let stem = trace((v) => {
    let h = v * approach;
    let p = bez(
      [
        [64, 724],
        [207, 390],
        [579, 592],
        [734, 479],
      ],
      h,
    );
    p[1] += 22 * sin(h * 10 + 7 * t) * h * h * (1 - approach);
    return p;
  }, 142);
  const drawStem = (pts, width) => {
    line(pts, '#143b25', width + 2);
    line(pts, '#6aaa27', width);
    line(
      pts.map(([x, y]) => [x, y - width * 0.23]),
      '#dff565',
      width * 0.294,
    );
  };
  drawStem(stem, 13);
  for (let j of [0.183, 0.382, 0.599, 0.726, 0.818, 0.91]) {
    let [x, y] = bez(
      [
        [64, 724],
        [207, 390],
        [579, 592],
        [734, 479],
      ],
      j,
    );
    plantLeaf(x, y, 0.24 + sin(j * 47) * 1.48, S(j, j + 0.115, approach) * (1.41 - j * 0.69));
  }
  function around(front) {
    for (let j = front ? 0 : 0.5; j < q; j++) {
      let end = min(j + 0.5, q);
      let wave = trace((v) => coilPoint(v).slice(0, 2), 73, j, end);
      if (front) {
        line(
          wave.map(([x, y]) => [x + 2, y + 4]),
          '#481d168f',
          11,
        );
      }
      drawStem(wave, 9.7);
    }
    if (q > 0 && coilPoint(q)[2] >= 0 === front) {
      const [x, y] = coilPoint(q);
      plantLeaf(x, y, 0.8 - 0.93 * sin(T * q), 0.05 + 0.39 * S(1.98, 2.245, q));
    }
  }
  around(false);
  rect(
    742,
    -266,
    96,
    1284,
    grad(742, 0, 838, 0, '#461d12', '#9e4722', '#ee9152', '#ffd699', '#aa5321', '#54241a', '#d78437'),
    29,
  );
  for (let j = 0; j < 65; j++) seg(748 + hash(j) * 81, -10, 748 + hash(j) * 81, 722, '#4e191228', 0.64);
  around(true);
  for (let j of [0.43, 1.01, 1.453, 2.023]) {
    let [x, y] = coilPoint(j);
    plantLeaf(x, y, x > 790 ? 1.273 : -0.919, 0.615 * S(j, j + 0.234, q));
  }
  if (q === 0) plantLeaf(...stem.at(-1), 0.8, 0.33 - 0.28 * S(0.79, 1, approach));
  end();
  end();
  texture(0.34);
  vignette(0.46);
}
module.exports[189] = weaving;
module.exports[190] = vine;
module.exports.coilPoint = coilPoint;
