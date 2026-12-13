'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  max,
  hypot,
  atan2,
  T,
  W,
  H,
  clamp,
  ramp,
  sm,
  S,
  pulse,
  rem,
  hash,
  range,
  pt,
  trace,
  bez,
  tint,
  ctx,
  layer,
  save,
  end,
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
  img,
  texture,
  vignette,
} = require('./ink');
const { brass, steel, dust, rays, ground, flick, skyline, lamp } = require('./art');
const { series } = require('./charts');
const { aim, shoe } = require('./timing');
const ink = '#111b30',
  gold = '#ffc061',
  cream = '#fff2cb',
  skin = '#de895c',
  cyan = '#44e4dc';
const rel = (p, a, r) => [p[0] + r * cos(a), p[1] + r * sin(a)];
function profile(x, y, s, hat = true, tilt = 0) {
  save(x, y, tilt, s);
  paint(
    'M-43 -49 C-39 -96 43 -80 44 -42 L43 -7 L60 16 L43 20 Q47 56 20 51 L-9 43 L-27 72 L-57 59 L-35 21Z',
    grad(-42, 28, 49, -34, '#7f332a', '#de8156', '#ffdeb1'),
    ink,
    3,
  );
  paint([-16, 10, 43, 26, 45, 33, 16, 41, -21, 31], '#ad574431');
  line([29, 32, 43, 32], '#803228', 3);
  ellipse(30, -5, 6, 4, '#42232a');
  line('M15 -16 Q32 -23 42 -14', ink, 5);
  paint(
    'M-23 13 Q-52 35 -60 -20 Q-84 -73 -29 -83 Q28 -104 48 -56 L45 -38 Q19 -28 6 -23 L-3 5 L-24 -9Z',
    hat ? ink : '#b6b4af',
  );
  if (!hat) {
    for (let j = 0; j < 6; j++)
      line([38 - j * 7, -61 - j, -12, -54 + j * 4, -46, -22 + j * 7], '#e5d6c2', 3);
    rect(9, -19, 41, 31, null, 12, '#332637', 3);
    seg(-13, -14, 9, -5, '#332637', 3);
    line('M10 24 Q26 15 47 24', '#dbcda9', 6);
  } else {
    paint(
      'M-73 -16 Q-50 -124 20 -89 Q48 -72 55 -41 L87 -31 Q8 -22 -73 -16Z',
      grad(-19, -94, 8, -20, '#3b5b68', ink),
      ink,
      4,
    );
    line([-64, -33, -13, -39, 51, -48], gold, 3);
  }
  ellipse(-20, 2, 13, 19, skin, '#934728', 2);
  line([-26, 3, -21, -8, -14, 1], '#6a3232', 3);
  end();
}
function palm(x, y, a, s = 1) {
  save(x, y, a, s);
  ellipse(-5, 0, 23, 18, skin, ink, 2);
  for (let j = 0; j < 4; j++) {
    let b = -12 + j * 8;
    seg(0, b, 23 - abs(j - 1) * 3, b + 1, '#9a473a', 9);
    seg(0, b - 1, 21 - abs(j - 1) * 3, b, '#ffac7a', 6);
  }
  seg(-11, -10, 14, -18, skin, 11);
  end();
}
function velvet() {
  for (let j = 0; j < 20; j++) {
    let x = j * 68 - 23;
    rect(x, 0, 76, H, grad(x, 0, x + 74, 0, '#170d1b', '#6c1022', '#a92725', '#340d1e', '#130a18'));
  }
  fill(grad(0, 0, 0, 712, '#29051914', '#0c051286', '#020410'));
}
function baton(n) {
  let p = (q) => rem(q, 25) / 25;
  const lift = (q) =>
    series(
      [
        [0, -0.07],
        [0.43, -1.12],
        [0.52, -1.1],
        [0.72, 0.156],
        [0.83, -0.171],
        [1, -0.07],
      ],
      p(q),
    );
  let a = 0.41 + lift(n) * 0.433,
    b = lift(n - 2) * 0.87 - 0.17,
    c = lift(n - 3) * 0.88 - 0.51;
  let shoulder = [461, 391 - 14 * cos(n * 0.13)],
    elbow = rel(shoulder, a, 158),
    wrist = rel(elbow, b, 152);
  const hand = rel(wrist, c * 0.31, 47);
  return { shoulder, elbow, wrist, hand, tip: rel(hand, c, 161) };
}
function conducting({ t, n, u }) {
  img(
    layer('curtain', () => {
      velvet();
      for (let j = 0; j < 26; j++) {
        save(j * 51, 510 + 21 * sin(j * 0.7));
        dot(0, 0, 19, '#2d1c28');
        ellipse(0, 61, 41, 51, '#0b0e21');
        end();
      }
      texture(0.37);
    }),
    0,
    0,
  );
  rays(300, -121, 1.15, '#ffb859', 0.161);
  for (let i = 0; i < 65; i++)
    glow(
      hash(i) * W,
      466 + hash(i * 14) * 198,
      range(81 + i, 4, 17),
      range(81 + i, 4, 17),
      '#ffad4d',
      0.48,
    );
  let { shoulder, elbow, wrist, hand, tip } = baton(n);
  let left = [186 + 43 * sin(n * 0.157), 273 + 59 * sin(n * 0.251 + 0.72)];
  line([[339, 405], [238, 456], left], '#d09067', 72);
  line([[339, 405], [238, 456], left], '#152139', 66);
  palm(...left, -1.66, 0.82);
  paint(
    'M228 730 Q284 596 262 440 Q294 335 401 327 L515 371 L553 724Z',
    grad(266, 327, 502, 599, '#4d5360', '#182336', '#0b0e17'),
    ink,
    4,
  );
  paint([345, 347, 435, 309, 504, 441, 469, 513], cream);
  paint([379, 358, 426, 448, 454, 545, 318, 408, 342, 398, 314, 360], '#050c1b', '#7d6a54', 2);
  paint([389, 359, 420, 368, 451, 348, 456, 385, 423, 375, 397, 397], ink);
  profile(420, 266, 1.22, false, -0.17 + 0.074 * sin(n * 0.253));
  line([shoulder, elbow, wrist], ink, 78);
  line([shoulder, elbow, wrist], '#212c3f', 68);
  line([shoulder, elbow, wrist], '#2e3d51', 25);
  seg(...pt(elbow, wrist, 0.89), ...wrist, cream, 49);
  line([wrist, hand], skin, 28);
  line([hand, tip], cream, 5);
  palm(...hand, -0.4, 0.82);
  mode('screen', () => {
    for (let j = 1; j <= 5; j++)
      line([baton(n - j + 1).tip, baton(n - j).tip], tint('#fff0b1', 0.42 - j * 0.069), 3);
    glow(...tip, 32, 32, '#ffc06c', 0.76);
  });
  line([951, 571, 967, 735], brass(936, 594, 969, 597), 23);
  paint([731, 500, 1098, 454, 1225, 601, 782, 657], '#51311e', ink, 5);
  for (let j = 0; j < 2; j++) {
    save(744 + j * 170, 496 - j * 19, -0.127);
    ctx().transform(1, 0, 0.22, 1, 0, 0);
    rect(0, 0, 169, 142, cream, 4);
    for (let y of [26, 80]) {
      for (let k = 0; k < 5; k++) seg(8, y + k * 7, 160, y + k * 7, ink, 1);
      for (let i = 0; i < 9; i++) {
        let x = 15 + i * 16,
          h = y + 4 + 22 * hash(i * 788 - y + j * 33);
        ellipse(x, h, 5, 3.9, ink, null, 1, -0.47);
        seg(x + 4, h, x + 4, h - 22, ink, 2);
      }
    }
    end();
  }
  dust(t, 120, 0.63);
  vignette(0.46);
}
function walking({ n, t }) {
  img(
    layer('platform', () => {
      fill(grad(0, 0, 0, 540, '#347083', '#ef9464', '#ffeaaa'));
      dot(977, 235, 110, '#fff3b1');
      skyline(456, 1);
      for (let j = 0; j < 6; j++) {
        save(36 + 244 * j, 0);
        rect(-13, 45, 29, 490, steel(-12, 0, 14, 0));
        for (let d of [-1, 1]) seg(0, 175, d * 140, 37, ink, 19);
        lamp(73, 517, 1.3);
        end();
      }
      rect(0, 0, W, 49, ink);
      rect(0, 496, W, 224, grad(0, 496, 0, 720, '#af7c64', '#745552', '#282134'));
      for (let j = 0; j < 21; j++) {
        let x = 64 * j;
        line([x, 497, x + (0.4 * x - 231), 720], '#301b3268', 2);
        rect(x, 574, 43, 9, cream);
      }
      for (let y of [616, 634]) seg(0, y, W, y, '#fac74d', 6);
      texture(0.33);
    }),
    0,
    0,
  );
  let dx = 7.91,
    x = 158 + n * dx;
  const legphase = (z) => rem(n + z, 24);
  const hip = [x, 431 - 9 * cos((n * PI) / 6)];
  const shoulder = [x + 13, 306 - 9 * cos((n * PI) / 6)];
  ground(x, 590, 197, 22);
  for (let j of [0, 12]) {
    let f = legphase(j);
    let arc = ramp(13, 24, f),
      lift = sin(arc * PI);
    let foot = [x + (6.5 - f) * dx + 24 * dx * sm(arc), 578 - 49 * lift];
    let knee = aim(hip, foot, 89, 85, -1);
    line([hip, knee, pt(knee, foot, 0.756)], ink, 43);
    line([hip, knee, pt(knee, foot, 0.756)], j ? '#395060' : '#212737', 34);
    rect(foot[0] - 13, foot[1] - 17, 27, 16, '#c4824f', 3);
    shoe(...foot, -0.26 * lift, 1.33, '#aa4e27');
    if (!j) line([shoulder, [x + 25, 373], [x + 78 * sin((n * PI) / 12), 417]], '#723b2c', 35);
  }
  save(...hip);
  paint('M-48 2 Q-52 -62 -32 -120 Q-13 -161 37 -140 L63 5Z', '#e66a2c', ink, 4);
  rect(-49, -36, 108, 13, gold);
  rect(-31, -130, 23, 112, '#923521', 2);
  rect(26, -112, 18, 32, ink);
  end();
  let a = 1.54 + 0.64 * cos((n * PI) / 12 - 0.414),
    elbow = rel(shoulder, a, 79),
    hand = rel(elbow, a - 0.427, 72);
  line([shoulder, elbow, hand], ink, 46);
  line([shoulder, elbow, pt(elbow, hand, 0.81)], '#c95125', 40);
  palm(...hand, 1.17, 0.65);
  profile(x + 26, hip[1] - 170, 0.76, true, 0.051 * sin(n * 0.269));
  dust(t, 44, 0.48);
  vignette(0.36);
}
function robot({ u, n, t }) {
  fill(grad(0, 0, 0, 720, '#0d2535', '#275567', '#071a2b'));
  for (let j = 0; j < 26; j++) seg(j * 54, 0, j * 54, H, '#a2e1f414', 1.6);
  for (let j = 0; j < 13; j++) seg(0, j * 54, W, j * 54, '#a2e1f414', 1.6);
  rect(0, 583, W, 140, grad(0, 583, 0, 715, '#578396', '#1a2e43', '#0b1f34'));
  let grip = S(29, 35, n) - S(87, 93, n),
    rise = S(35, 51, n),
    move = S(46, 76, n),
    drop = S(73, 84, n);
  const sx = 744 - 185 * S(0, 27, n),
    target = sx + (969 - sx) * move;
  const tool = [target, 441 - 144 * S(27, 11, n) - 134 * rise + 63 * drop - 118 * S(95, 114, n)];
  const root = [207, 490],
    elbow = aim(root, tool, 378, 425, -1);
  const center = n < 35 ? [sx, 522] : n <= 87 ? [tool[0], tool[1] + 81] : [969, 451];
  ground(630, 613, 640, 69);
  rect(355, 559, 478, 49, ink, 8);
  for (let i = 0; i < 11; i++) {
    let x = 381 + i * 42;
    dot(x, 580, 17, steel(x - 12, 571, x + 11, 598));
    dot(x, 580, 7, ink);
  }
  rect(861, 489, 235, 126, steel(861, 0, 1096, 0), 11, ink, 5);
  rect(875, 501, 207, 26, ink, 6);
  rect(900, 509, 152, 10, n > 82 ? cyan : gold, 5);
  rect(104, 486, 232, 111, steel(103, 0, 322, 0), 11, ink, 5);
  function arm(a, b, size) {
    line([a, b], ink, size + 9);
    line([a, b], grad(a[0], a[1], b[0], b[1], '#b55611', '#ffe483', '#f9940b'), size);
    line([pt(a, b, 0.16), pt(a, b, 0.83)], '#97480f', size * 0.48);
    seg(...pt(a, b, 0.2), ...pt(a, b, 0.61), '#f7bf35', 6);
  }
  arm(root, elbow, 79);
  arm(elbow, tool, 59);
  for (let [a, b] of [root, elbow, tool]) {
    let r = a === tool[0] ? 35 : 54;
    dot(a, b, r, steel(a - r, b - r, a + r, b + r), ink, 6);
    dot(a, b, r * 0.57, ink, cyan, 2);
    dot(a, b, r * 0.22, steel(a - 13, b - 7, a + 11, b + 7));
  }
  const [x, y] = tool;
  rect(x - 66, y + 22, 132, 24, steel(x - 65, y, x + 69, y), 5, ink, 3);
  for (let h of [-1, 1]) {
    let dx = 69 - 23 * grip;
    rect(x + h * dx - 9, y + 27, 18, 76, ink, 6);
    rect(x + h * dx - 6, y + 32, 12, 59, h > 0 ? gold : '#f2c346', 6);
  }
  let [X, Y] = center;
  dot(X, Y, 37, brass(X - 28, Y - 9, X + 36, Y + 8), ink, 3);
  dot(X, Y, 24, '#d8531b', '#ffeca6', 4);
  paint(polygon(X, Y, 12, 6, 0.37), '#ffca64');
  glow(X - 19, Y - 21, 27, 17, '#ffe18c', 0.56 + 0.29 * cos(t * 2));
  vignette(0.36);
}
module.exports = { 98: conducting, 99: walking, 100: robot, profile, palm, velvet, baton };

function eye(side, dx, dy, blink, brow) {
  save(side * 78, 0, -0.056 * side, side, 1);
  const dark = '#2e1424';
  // The iris and both catchlights stay inside the changing eyelid contour.
  const a = 1 - blink,
    hi = -29 * a,
    lo = 20 * a;
  const q = trace(
    (v) =>
      bez(
        [
          [-44, 3],
          [-28, hi - 4],
          [20, hi - 8],
          [48, -4],
        ],
        v,
      ),
    45,
  );
  let bottom = trace(
    (v) =>
      bez(
        [
          [48, -4],
          [33, lo + 4],
          [-15, lo + 5],
          [-44, 3],
        ],
        v,
      ),
    45,
  );
  save();
  clip([...q, ...bottom]);
  rect(-60, -45, 120, 90, grad(0, -24, 0, 19, '#a77573', '#fff7e6', '#fff9ef'));
  const x = side * dx - 3,
    y = dy - 2;
  dot(x, y, 24, grad(x, -15, x, 17, '#190f22', '#662d1f', '#cf763f'), dark, 3);
  dot(x, y - 2, 12, dark);
  arc(x, y, 18, 0.29, 2.48, '#ffc570', 2.5);
  dot(x - 9 * side, y - 7, 6.8, '#fffde9');
  dot(x + 7 * side, y + 9, 2.8, '#f6dbb3');
  end();
  line(bottom, '#88422f', 1.6);
  line(q, dark, 5);
  paint([29, -14 * a, 56, -12 * a - 2, 45, 1, 26, -11 * a], dark);
  for (let j = 0; j < 3; j++) seg(31 + j * 5, -10 * a, 36 + j * 8, -19 * a - 1, dark, 2.6);
  line(
    [
      [-30, -37 - 14 * brow],
      [0, -49 - 24 * brow],
      [29, -50 - 19 * brow],
      [54, -38 - 16 * brow],
    ],
    '#532531',
    5.3,
  );
  paint(
    [
      [-30, -36 - 14 * brow],
      [18, -45 - 19 * brow],
      [53, -37 - 16 * brow],
      [31, -51 - 19 * brow],
      [4, -53 - 23 * brow],
    ],
    '#532531',
  );
  if (a > 0.3)
    line(
      trace(
        (v) =>
          bez(
            [
              [-32, -20],
              [0, -38],
              [30, -27],
              [35, -23],
            ],
            v,
          ),
        43,
      ),
      '#be6c54',
      2,
    );
  end();
}
function lips(y, open, spread, rounded, smile) {
  let w = 48 + spread * 18 + smile * 17 - rounded * 25;
  let h = 2 + open * 31 + spread * 5 + rounded * 18,
    s = smile * 12 + spread * 6;
  save(0, y);
  let top = trace((v) => [w * (2 * v - 1), -s + sin(v * PI) * (s - 0.43 * h)], 43);
  let bottom = trace((v) => [w * (1 - 2 * v), -s + sin(v * PI) * (s + h)], 43);
  let lip = trace(
    (v) => [w * 1.07 * (2 * v - 1), -s + sin(v * PI) * (s - 0.48 * h - 9 + 4 * sin(5 * v * PI))],
    67,
  );
  let low = trace((v) => [w * 1.07 * (1 - 2 * v), -s + sin(v * PI) * (s + h + 11)], 67);
  paint([...lip, ...low], grad(0, -17, 0, h + 10, '#ae3439', '#c54846', '#f58e71'));
  const hole = [...top, ...bottom];
  save();
  clip(hole);
  rect(-91, -41, 182, 92, '#59192a');
  if (h > 4) {
    ellipse(0, h + 6, w * 0.69, h * 0.56, '#db6260');
    let ht = h * 0.41 * (1 - rounded);
    ellipse(0, -h * 0.492, w * 0.91, ht, '#fff8e3');
  }
  end();
  line(top, '#802d36', 2.5);
  seg(-12, h + 5, 6, h + 5, '#ffd1b8', 2.5);
  end();
}
function portrait(
  x,
  y,
  s,
  { dx, dy, blink, brow, smile, open = 0, spread = 0, rounded = 0, angle = 0, t = 0 },
) {
  save(x, y, 0, s);
  const outline = '#4b2125';
  ellipse(-99, -148, 146, 143, grad(-182, -241, -42, -96, '#994425', '#48212c', '#24172a'));
  paint(
    'M-202 -113 C-285 219 -138 236 -215 319 Q-1 439 225 305 Q189 119 220 -58Z',
    grad(-195, -68, 207, 86, '#602536', '#251a29', '#341a23'),
  );
  paint(
    'M-330 430 Q-348 284 -72 253 L-69 144 L68 141 L75 258 Q333 300 336 430Z',
    grad(0, 202, 0, 302, '#aa4435', '#ffc694'),
    outline,
    3,
  );
  paint(
    'M-417 447 Q-373 311 -132 254 L5 318 L132 255 Q380 296 433 447Z',
    grad(-266, 234, 117, 424, '#389187', '#103d4d', '#092632'),
    ink,
    4,
  );
  paint([-126, 245, 6, 310, -76, 369, -171, 260], cream, outline, 2);
  paint([126, 245, 1, 309, 77, 362, 174, 260], cream, outline, 2);
  dot(1, 355, 18, brass(-14, 349, 19, 367));
  save(0, 0, angle);
  for (let h of [-1, 1]) {
    ellipse(h * 177, 31, 33, 50, '#eb986f', outline, 3);
    ellipse(h * 181, 36, 14, 28, '#d36251');
    dot(h * 182, 71, 11, gold, outline, 2);
    seg(h * 182, 74, h * 182, 113, gold, 3);
    ellipse(h * 182, 120, 8, 17, cream, gold, 1);
  }
  const face =
    'M-169 -115 Q-157 -208 -24 -211 Q155 -210 177 -89 L167 28 Q156 126 47 193 Q0 225 -44 196 Q-163 130 -171 31Z';
  paint(face, radial(-65, -42, 291, '#ffe6c7', '#ffcc9c', '#e88062'), outline, 4);
  for (let z of [-1, 1]) {
    glow(99 * z, 64, 66, 29, '#f56658', 0.4, -0.1 * z);
    for (let j = 0; j < 7; j++)
      dot((92 + hash(j + 27) * 37) * z, 42 + 16 * hash(j + 617), 1.65, '#bc61458b');
    eye(z, dx, dy, blink, brow);
  }
  paint('M-4 10 Q-13 55 -24 66 Q-16 79 8 75Z', '#e582585e');
  line('M-9 51 L-17 65 Q-5 74 7 70', '#ba653f', 2);
  ellipse(0, 62, 9, 4, '#ffe4be');
  lips(117, open, spread, rounded, smile);
  const hair = grad(-167, -206, 172, -44, '#873231', '#643032', '#251526', '#462031');
  paint(
    'M-186 65 Q-257 -61 -199 -184 Q-159 -264 -44 -259 C41 -293 201 -219 218 -99 Q232 34 159 83 Q185 -79 31 -168 Q-18 -87 -172 -63 Q-188 -23 -186 65Z',
    hair,
    outline,
    3.6,
  );
  paint('M31 -169 Q-51 -17 -173 -37 Q-64 -74 31 -169Z', '#4c202b');
  paint('M47 -152 Q153 -11 180 -13 Q157 -49 149 -92Z', '#40222c');
  line(
    'M54 -192 Q-53 -70 -126 -77 M26 -197 Q-52 -111 -123 -107 M-28 -208 Q-91 -146 -143 -133',
    '#d97c4b6f',
    4,
  );
  line('M32 -216 Q180 -174 193 -45 M18 -227 Q139 -214 186 -144', '#bf644154', 3);
  line('M-164 -146 Q-205 -22 -160 119 M163 -110 Q213 -4 156 121', outline, 4.2);
  save(146, -150, 0.52);
  rect(-38, -9, 93, 17, brass(-22, -12, 22, 9), 8);
  flick(15, -1, 22, cream);
  end();
  end();
  end();
}
function goldwing(x, y, r, t) {
  save(x, y, -0.33 + 0.26 * cos(5 * t), r);
  const b = abs(sin(t * 11.2)) * 0.82 + 0.19;
  for (let j of [-1, 1]) {
    save(0, 0, 0.06, j * b, 1);
    paint('M0 6 Q23 -72 100 -70 Q104 -13 44 8 Q88 52 42 56 Q16 57 0 6Z', '#f09b26', ink, 6);
    paint('M8 0 Q31 -51 85 -56 Q71 -21 8 0 M11 8 Q55 13 52 43 Q25 48 11 8', '#ffd33d', ink, 3);
    line([12, 4, 74, -38, 48, -45, 29, -19, 46, 12, 33, 26, 16, 16], ink, 2.5);
    for (let k = 0; k < 6; k++) dot(90 - 6 * k, -54 + 8 * k, 3, cream);
    end();
  }
  ellipse(0, 3, 7, 34, ink);
  line([-18, -53, 1, -20, 14, -53], ink, 2);
  end();
}
function faceSet({ id, u, t, n, signal }) {
  let vo = id === 101;
  img(
    layer('window', () => {
      fill(
        grad(
          0,
          0,
          1082,
          794,
          ...(vo ? ['#1b2c53', '#326b88', '#d98453'] : ['#103e3f', '#89b66c', '#ffe660']),
        ),
      );
      for (let i = 0; i < 276; i++) {
        let x = hash(i + 164) * W,
          y = hash(i + 8230) * H;
        dot(
          x,
          y,
          range(i - 112, 4, 44),
          tint(i % 3 === 0 ? cream : '#ffda61', range(i + 368, 0.05, 0.21)),
        );
      }
      for (let i = 0; i < 7; i++) rect(i * 279 - 39, 0, 31, H, '#11183152');
      rect(0, 525, 1280, 39, '#1018356e');
      texture(0.36);
    }),
    0,
    0,
  );
  let blink = clamp(pulse(39.5, 1.24, n) + pulse(78, 1.32, n));
  if (vo) {
    const k = (f) => S(f - 0.92, f + 2, n) * S(f + 11.72, f + 7.9, n);
    let level = signal.energy[n] || 0;
    portrait(640, 322, 1.073, {
      dx: 2 * sin(1.5 * t),
      dy: 1.32 * cos(2 * t),
      blink,
      brow: 0.19 * level,
      smile: 0,
      open: k(19) * (0.62 + 0.35 * level),
      spread: k(51),
      rounded: k(83),
      angle: 0.014 * sin(t * 2),
    });
  } else {
    function at(q) {
      return bez(
        [
          [-115, 319],
          [707, -212],
          [778, 555],
          [1004, 142],
        ],
        S(0.03, 0.922, q),
      );
    }
    let [x, y] = at(u),
      [a, b] = at((n - 2) / 119);
    let v = clamp((a - 465) / 270, -1, 1),
      w = clamp((b - 341) / 231, -1, 1);
    let follow = S(0.088, 0.315, u);
    portrait(462, 330, 0.978, {
      dx: 16 * v * follow,
      dy: 9 * w * follow,
      blink,
      brow: S(0.173, 0.461, u) * 0.76,
      smile: S(0.268, 0.743, u),
      angle: 0.047 * v * follow,
    });
    glow(x, y, 132, 106, '#ffee7e', 0.46);
    goldwing(x, y, 0.827 + 0.18 * sin(t * 0.9), t);
    dust(t, 63, 0.66);
  }
  rays(131, -27, 1.02, '#ffe699', 0.059);
  vignette(0.31);
}
function retarget({ u, t }) {
  fill(grad(0, 0, 0, 720, '#080f22', '#1a364b', '#143042'));
  seg(640, 105, 640, 638, '#ffe9cc66', 2);
  function pose(time, l) {
    let q = time * 2.09 - 0.09,
      p = 0.5 - 0.5 * cos(T * q),
      bend = 0.16 * sin(q * T),
      h = cos(q * T);
    let base = [l ? 960 : 320, 444];
    let shoulder = rel(base, -PI / 2 + bend, 175),
      head = rel(shoulder, -PI / 2 + bend, 71);
    let limbs = [];
    for (let z of [-1, 1]) {
      let a = plus2(shoulder, z * (53 - 8 * abs(h)), 0),
        b = rel(a, z === 1 ? 0.68 - p * 1.12 : PI - 0.68 + p * 1.12, l ? 107 : 89);
      let wrist = rel(b, z > 0 ? -0.31 - p * 0.963 : PI + 0.31 + p * 0.963, l ? 96 : 77);
      let foot = [base[0] + z * 62, 619],
        knee = aim(base, foot, 98, 95, -z);
      limbs.push({ a, b, wrist, foot, knee });
    }
    return { base, shoulder, head, limbs };
  }
  function plus2(q, x, y) {
    return [q[0] + x, q[1] + y];
  }
  for (let l of [0, 1]) {
    let { base, shoulder, head, limbs } = pose(u, l);
    let col = l ? gold : cyan;
    ground(...[base[0], 630], 252, 45);
    ellipse(base[0], 626, 207, 37, null, tint(col, 0.66), 1.7);
    ellipse(base[0], 626, 216, 44, null, tint(col, 0.38), 1);
    function bone(a, b, w = 26) {
      if (!l) {
        line([a, b], cyan, 6);
        return;
      }
      const angle = atan2(b[1] - a[1], b[0] - a[0]);
      save(...a, angle);
      let d = hypot(b[0] - a[0], b[1] - a[1]);
      ellipse(
        d / 2,
        0,
        d * 0.526,
        w * 0.5,
        grad(0, -w / 2, 0, w / 2, '#d07843', '#ffdb93', '#bc6632', '#77402b'),
        ink,
        2,
      );
      end();
    }
    function joint(p, r = 12) {
      dot(
        ...p,
        l ? r : r * 0.78,
        l ? brass(p[0] - r, p[1] - r, p[0] + r, p[1] + r) : ink,
        l ? ink : cream,
        2.6,
      );
    }
    bone(base, shoulder, 87);
    bone(shoulder, head, 19);
    bone(limbs[0].a, limbs[1].a, 43);
    if (!l) line([limbs[0].a, base, limbs[1].a], '#6deadd88', 3);
    for (let i = 0; i < 2; i++) {
      let { a, b, wrist, foot, knee } = limbs[i];
      let trail = trace((v) => pose(max(0, u - 0.074 * v), l).limbs[i].wrist, 24);
      line(trail, tint(col, 0.63), 7);
      bone(a, b, 37);
      bone(b, wrist);
      bone(base, knee, 46);
      bone(knee, foot, 34);
      for (let p of [a, b, wrist, foot, knee]) joint(p);
      glow(...wrist, 31, 32, col, 0.8);
    }
    joint(base, 24);
    ellipse(
      ...head,
      36,
      48,
      l ? brass(head[0] - 43, head[1] - 12, head[0] + 48, head[1] + 23) : '#0a2233',
      col,
      4,
    );
  }
  vignette(0.42);
}
Object.assign(module.exports, {
  101: faceSet,
  102: faceSet,
  103: retarget,
  goldwing,
  portrait,
  eye,
  lips,
});
