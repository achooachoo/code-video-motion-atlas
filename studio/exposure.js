'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  min,
  max,
  floor,
  exp,
  round,
  T,
  W,
  clamp,
  L,
  ramp,
  S,
  pulse,
  rem,
  hash,
  range,
  noise,
  pt,
  trace,
  bez,
  resample,
  each,
  tint,
  off,
  layer,
  save,
  end,
  fade,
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
  arc,
  polygon,
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { plate, steel, wood, brass, dust, flick, ground } = require('./art');
const { raster, get } = require('./pixel');
const { facades, tower } = require('./reveals');
const { aim } = require('./timing');
const ink = '#101a29',
  cream = '#fff3cf',
  gold = '#ffb755',
  coral = '#ef4226',
  teal = '#007e87';
// The locomotive and the trailing coaches share a perspective centre.
function train({ u, assets }) {
  let vanX = 1317,
    vanY = 167;
  const cars = layer(
    'cars',
    () => {
      let hull =
        'M399 337L403 302Q410 261 445 261L494 257L511 261L550 256L551 246L616 239L649 238L727 230L750 226L810 220L834 218L859 213L936 206L987 202Q1003 204 1002 227Z';
      clip(hull);
      img(assets.rail, 0, 0);
    },
    1120,
    630,
  );
  let pop = S(0.04, 0.956, u),
    k = 1 + 0.343 * (u * 0.64 + 0.36 * pop);
  let plane = off(1120, 630, () => {
    img(assets.rail, 0, 0);
    for (let sc of [k * 0.637, k]) {
      save(vanX, vanY, 0, sc);
      img(cars, -vanX, -vanY);
      end();
    }
    for (let y of [173, 184]) seg(73, y + 91, 1106, y - 28, '#15132791', 1.2);
    glow(vanX - 899 * k, vanY + 148 * k, 19, 12, '#ffcf71', 0.77);
  });
  function defocus(size) {
    return get(off(1120, 630, () => blurred(size, () => img(plane, 0, 0))));
  }
  const input = get(plane),
    mid = defocus(6),
    far = defocus(16);
  let f = 298 + 131 * S(0.34, 0.574, u) - 131 * S(0.649, 0.893, u);
  let image = raster('train', 1120, 630, (b, w, h) => {
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        let c = abs(y - f + (x - 405) * 0.137),
          v = S(24, 93, c),
          z = S(79, 207, c);
        for (let j = 0; j < 3; j++) {
          let k = L(L(input[i + j], mid[i + j], v), far[i + j], z);
          b[i + j] = 119 + (k - 121) * 1.115 + (j === 0 ? 7 : 0);
        }
        b[i + 3] = 255;
      }
  });
  plate(image, 1.107 + 0.067 * u, -41 + 100 * u, 27);
  vignette(0.42);
}
const contour = [
  [
    [219, 450],
    [218, 382],
    [231, 292],
    [257, 238],
  ],
  [
    [257, 238],
    [287, 210],
    [316, 250],
    [361, 272],
  ],
  [
    [361, 272],
    [421, 305],
    [500, 224],
    [545, 205],
  ],
  [
    [545, 205],
    [581, 188],
    [588, 240],
    [632, 261],
  ],
  [
    [632, 261],
    [753, 318],
    [775, 366],
    [945, 377],
  ],
  [
    [945, 377],
    [1124, 392],
    [1065, 500],
    [900, 520],
  ],
  [
    [900, 520],
    [682, 535],
    [680, 502],
    [509, 523],
  ],
  [
    [509, 523],
    [246, 558],
    [222, 527],
    [219, 450],
  ],
];
const outline = resample(
  contour.flatMap((q) => trace((v) => bez(q, v), 36)),
  570,
);
function runner() {
  let shoe = paint(
    outline,
    grad(462, 438, 516, 199, '#081930', '#006d85', '#27cad0', '#02223a'),
    cream,
    3,
  );
  save();
  clip(shoe);
  for (let j = 0; j < 32; j++)
    for (let k = 0; k < 83; k++) {
      let x = 204 + k * 10.7 + (j % 2) * 5,
        y = 212 + j * 8.27 + 13 * sin(x * 0.014);
      ellipse(x, y, 3.26, 1.92, '#06172aae', '#b1ebeb9a', 0.86, -0.49);
    }
  paint(
    'M191 246 Q325 294 415 420L345 466L187 425Z',
    grad(237, 302, 369, 459, '#fc6529', '#ffb22b', '#a32919'),
    cream,
    2,
  );
  paint('M192 323L322 407L292 417L198 393Z', ink);
  paint('M358 277Q433 326 558 197L605 237Q455 367 337 297Z', ink);
  paint(
    'M400 446 Q599 364 677 264L598 236 Q545 275 452 301L559 309 Q543 353 400 446Z',
    grad(447, 371, 575, 248, coral, gold),
    cream,
    3,
  );
  paint(
    'M465 431 Q604 321 897 356 Q864 403 795 410Q903 370 994 399 Q1091 409 1088 454L793 452L780 402Q627 354 465 431Z',
    ink,
    '#ffdca4',
    3,
  );
  for (let j = 0; j < 6; j++) {
    let x = 552 + 34 * j,
      y = 285 + 13 * j;
    dot(x, y, 10, ink, '#ffad38', 3.5);
    line([x, y, x + 35, y - 52, x + 67, y - 22], cream, 9);
  }
  paint(
    'M204 417Q339 461 538 429Q659 410 865 441Q993 451 1078 393L1098 577L194 590Z',
    grad(614, 435, 616, 532, '#fcfaf3', '#ead7a4', '#987e49'),
    ink,
    3,
  );
  paint('M192 490Q308 540 542 492Q613 480 761 500Q950 532 1085 432L1078 559L195 577Z', '#091c2a');
  for (let j = 0; j < 29; j++) seg(217 + 31 * j, 546, 239 + 31 * j, 489 + 18 * sin(j * 0.412), coral, 7);
  rect(271, 462, 171, 32, ink, 16);
  rect(276, 466, 161, 19, brass(275, 457, 441, 489), 13);
  end();
}
function lightPen({ u, t }) {
  let pen = S(0.031, 0.628, u),
    finish = S(0.612, 0.81, u),
    k = 1 + 0.048 * u;
  fill(grad(0, 112, 0, 713, '#030818', '#051224', '#0c293a'));
  glow(600, 324, 649, 428, '#0aa399', 0.09 + 0.58 * finish);
  dust(t, 69, 0.35);
  save(640, 362, 0, k);
  save(-640, -362);
  let n = max(2, round(pen * (outline.length - 1))),
    p = outline.slice(0, n + 1);
  const model = layer('sneaker', runner);
  fade(finish, () => {
    rect(0, 504, W, 223, grad(0, 505, 0, 702, '#237684', '#102e42', '#020815'));
    save(0, 1056, 0, 1, -1, 0.29);
    img(model, 0, 0);
    end();
    ground(640, 534, 505, 26, 0.9);
    img(model, 0, 0);
  });
  fade(0.93 - 0.68 * finish, () => {
    for (let j = 0; j < 3; j++) line(p, ['#ff58042f', '#ff983956', '#ff9612'][j], [24, 12, 6][j]);
    line(p, cream, 2.9);
    for (let j = 1; j < p.length; j += 7) glow(...p[j], 38, 28, '#ff8118', 0.32);
  });
  fade(1 - S(0.62, 0.715, u), () => {
    let [x, y] = p.at(-1);
    glow(x, y, 169, 116, '#ff7722', 0.85);
    glow(x, y, 171, 5, gold, 0.87);
    flick(x, y, 33, cream, t);
    for (let j = 0; j < 138; j++) {
      let v = hash(j),
        a = T * hash(j + 909),
        r = 112 * v * noise(74 + 3 * t, j);
      let [X, Y] = p[max(0, n - floor(96 * v))];
      dot(X + r * cos(a), Y + r * sin(a) + 28 * v * v, 1 + 2 * hash(-j), tint(gold, 1 - v));
    }
  });
  end();
  end();
  texture(0.24);
  vignette(0.46);
}
// An exaggerated row interval makes the sign reversal legible on a phone.
function pan(v) {
  return (
    S(0.139, 0.308, v) - 1.76 * S(0.393, 0.575, v) + 1.19 * S(0.651, 0.768, v) - 0.43 * S(0.798, 0.889, v)
  );
}
function shutter({ u, assets }) {
  let scene = layer(
    'set',
    () => {
      img(assets.rail, 0, 0, 1920, 1080);
      rect(0, 0, 1920, 1080, grad(0, 105, 816, 885, '#ffb64686', '#9f3a2514', '#12324f64'));
      glow(501, 139, 401, 415, '#ffebae', 0.47);
    },
    1920,
    1080,
  );
  let d = get(scene),
    picture = raster('rolling', 1280, 720, (p, w, h) => {
      for (let y = 0; y < h; y++) {
        let time = u + 0.057 * (y / h - 0.5),
          x = round(315 + pan(time) * 267);
        let i = 4 * ((y + 146) * 1920 + x);
        p.set(d.subarray(i, i + w * 4), y * w * 4);
      }
    });
  img(picture, 0, 0);
  for (let i = -2; i < 6; i++) {
    const q = trace((v) => [192 + 422 * i - 534 * pan(u + 0.057 * (v - 0.5)), 720 * v], 92);
    for (let [x, w, c] of [
      [4, 43, '#151726be'],
      [-3, 36, '#183042'],
      [12, 6, '#af7b3b'],
      [-21, 5, '#fff3b8'],
    ])
      line(
        q.map(([p, y]) => [p + x, y]),
        c,
        w,
      );
  }
  rect(0, 625, W, 26, steel(0, 625, 0, 651));
  rect(0, 651, W, 72, grad(0, 651, 0, 718, '#213847', '#0a1421'));
  for (let j = 0; j < 5; j++) seg(j * 320, 687, j * 320 + 160, 687, '#c9d0bba4', 2);
  fill(grad(0, 0, 368, 526, '#ffda876a', '#fff8d407', '#42719903'));
  vignette(0.48);
}
function rotationTurns(t) {
  // Integral of angular velocity. A 12-spoke rotor at 2 Hz looks stationary at 24 fps.
  let s = t - 3.06;
  return 2 * t + 0.055 * (min(0, s + 0.57) ** 2 + max(0, s - 0.57) ** 2);
}
function strobed({ t }) {
  fill(grad(0, 0, 68, 730, '#060b12', '#133341', '#dd8044', '#1d3141', '#0b131d'));
  glow(301, 349, 384, 255, '#ffb238', 0.75);
  for (let i = 0; i < 41; i++) {
    let x = rem(1900 * hash(i + 822) - 799 * t, 1900) - 390,
      y = 636 * hash(910 - i);
    seg(x, y, x + 84 + 337 * hash(i - 514), y, '#fff4b643', range(i + 440, 1, 5));
  }
  ground(648, 654, 420, 23);
  let a = rotationTurns(t) * T,
    y = 348 + 2 * sin(12 * t);
  save(641, y);
  dot(0, 0, 298, null, '#080e18', 29);
  dot(0, 0, 309, null, '#51717b', 2);
  dot(0, 0, 279, null, steel(-115, -219, 190, 203), 18);
  dot(0, 0, 269, null, cream, 2);
  for (let j = 0; j < 12; j++) {
    save(0, 0, a + (T * j) / 12);
    seg(16, 8, 274, 0, '#131624', 7);
    seg(17, 8, 274, 0, '#e0e4d1', 4.4);
    rect(242, -4, 25, 8, steel(0, -4, 0, 4), 2);
    end();
  }
  save(0, 0, a);
  for (let j = 0; j < 72; j++) {
    let v = (T * j) / 72;
    arc(0, 0, 305, v, v + 0.041, '#30404a', 5, 305);
  }
  rect(227, -7, 62, 14, '#9e0d17', 3);
  rect(224, -11, 53, 22, '#ff2514', 5, cream, 2.1);
  dot(281, 0, 15, coral, cream, 4);
  glow(274, 0, 39, 39, '#ff3509', 0.81);
  end();
  dot(0, 0, 38, steel(-35, -18, 32, 31), ink, 5);
  seg(-4, 0, -151, -389, ink, 33);
  seg(-4, 0, -151, -389, coral, 22);
  seg(-6, -1, -158, -385, '#ff976b', 4);
  dot(0, 0, 24, ink, gold, 4);
  paint(polygon(0, 0, 15, 6), steel(-16, -9, 14, 6));
  end();
  texture(0.27);
  vignette(0.52);
}
module.exports = { 174: train, 175: lightPen, 176: shutter, 177: strobed, rotationTurns, pan };

function stall(x, y, k, c) {
  save(x, y, 0, k);
  ellipse(4, 0, 149, 18, '#36233774');
  seg(0, -320, 0, 1, ink, 12);
  for (let i = -4; i <= 4; i++) {
    let a = i * 46,
      cl = i % 2 ? cream : c;
    paint([0, -313, a - 23, -225, a + 23, -225], cl, ink, 2);
    arc(a, -227, 23, 0, PI, cl, 12);
    ellipse(a, -227, 23, 21, cl);
  }
  dot(0, -320, 6, ink);
  rect(-125, -105, 251, 92, grad(-128, -90, 148, 0, '#944523', '#f79b48', '#74382b'), 5, ink, 4);
  for (let i = 0; i < 6; i++) rect(-115 + i * 40, -97, 33, 80, c, 0.9);
  for (let i = 0; i < 21; i++) {
    let x = hash(i + 12) * 201 - 108,
      y = -136 + hash(i) * 22;
    dot(x, y, 16, [coral, teal, '#f2ba4b'][i % 3], ink, 2);
    ellipse(x + 2, y - 11, 5, 11, ink, null, 0, -0.88);
  }
  seg(-133, -106, 126, -106, cream, 11);
  end();
}
function stereogram({ u, t }) {
  let slide = S(0.09, 0.93, u),
    z = slide * 421;
  function view(eye) {
    return off(1280, 720, () => {
      fill(grad(0, 0, 0, 516, '#345570', '#c3edf0', '#fff4c3'));
      dot(731 - z * 0.08, 157, 72, cream);
      save(-eye * 2, 0);
      facades(423, 101 - z * 0.183);
      tower(514 - z * 0.19, 430, 0.7, 1);
      end();
      rect(0, 420, 1280, 313, grad(0, 422, 0, 720, '#efc573', '#ac512c'));
      for (let j = -10; j < 25; j++) {
        let x = 69 * j - z * 0.42;
        seg(x, 420, 640 + (x - 640) * 2, 720, '#75473985', 2.5);
      }
      for (let i = 0; i < 10; i++) seg(0, 427 + i * i * 4, 1280, 427 + i * i * 4, '#ffcf89', 2.7);
      for (let j = 0; j <= 8; j++) {
        stall(j * 268 - z * 0.52, 465, 0.618, j % 2 ? '#263844' : '#cc492f');
      }
      for (let i = 0; i < 15; i++) {
        let k = 0.66 + hash(446 + i) * 0.68;
        let x =
          rem(1650 * hash(i + 91) + (i % 2 ? -1 : 1) * t * 88 * k - z * 0.87, 1690) - 115 + eye * k * 3.1;
        save(x, 406 + 133 * k, 0, k);
        ellipse(5, 5, 33, 6, '#220a218a');
        let s = 16 * sin(i + t * 7);
        line([-s, 0, 0, -46, s, 0], ink, 9);
        rect(-20, -95, 40, 64, [ink, '#006876', '#982f21'][i % 3], 15);
        dot(0, -107, 14, ink);
        seg(-23, -114, 23, -114, gold, 6);
        seg(-13, -82, s - 10, -48, '#cc7747', 9);
        end();
      }
      stall(211 - z * 1.335 + 8 * eye, 697, 1.72, '#ae382b');
      stall(1663 - z * 1.32 + 8 * eye, 712, 1.87, '#056979');
      stall(-794 - z * 1.3 + 8 * eye, 715, 2, '#812a23');
    });
  }
  let a = get(view(1)),
    b = get(view(-1));
  const c = raster('anaglyph', 1280, 720, (d) => {
    for (let i = 0; i < d.length; i += 4) {
      let L = 0.29 * a[i] + 0.56 * a[i + 1] + 0.15 * a[i + 2];
      let R = 0.29 * b[i] + 0.56 * b[i + 1] + 0.15 * b[i + 2];
      d[i] = 0.55 * L + 0.45 * a[i];
      d[i + 1] = 0.55 * R + 0.45 * b[i + 1];
      d[i + 2] = 0.55 * R + 0.45 * b[i + 2];
      d[i + 3] = 255;
    }
  });
  img(c, 0, 0);
  vignette(0.25);
  texture(0.3);
}

function ticketExchange(u) {
  let give = S(0.15, 0.411, u),
    take = S(0.564, 0.848, u);
  let ticket = 403 + 238 * give + 226 * take;
  return {
    give,
    take,
    ticket,
    left: ticket - 62 - 261 * S(0.427, 0.605, u) - 226 * take,
    right: 913 - 210 * S(0.42, 0.532, u) + 226 * take,
  };
}
function twinFace(lean, blink) {
  save(0, 0, -0.06 + lean * 0.34);
  paint(
    'M-47 39 Q-99 -38 -34 -76 Q38 -116 53 -36 L52 -11L75 18L54 27 Q59 70 18 65L-18 51 L-38 94L-82 66Z',
    grad(-39, 38, 33, -26, '#9d4433', '#ee9160', '#ffd393'),
    ink,
    4,
  );
  let hair = '#381c26';
  for (let j = 0; j < 18; j++) {
    let a = 2.51 + j * 0.185,
      x = -13 + 72 * cos(a),
      y = -34 + 58 * sin(a);
    dot(x, y, 29 + hash(j + 49) * 12, hair);
    arc(x - 4, y - 3, 27, 3.63, 5.8, '#7e3d32', 3);
  }
  ellipse(-4, -58, 66, 31, hair);
  dot(-46, -24, 39, hair);
  dot(35, -9, 26, '#ffd18e34', ink, 4);
  seg(9, -9, -30, -3, ink, 3);
  seg(60, -4, 65, 2, ink, 4);
  ellipse(42, -4 + lean * 3, 5.5, 7.5 * (1 - blink) + 1, ink);
  line([24, -22, 44, -23], '#843e2d', 5);
  ellipse(-24, 6, 17, 22, '#eb895d', '#873326', 3.5);
  arc(-25, 4, 8, 3.17, 6.44, '#873326', 3);
  line('M31 37 Q39 44 54 37', '#802623', 4);
  line([26, -3, 32, -15], '#fffce796', 4);
  for (let j = 0; j < 8; j++) dot(-12 + j * 6, 45 + 9 * sin(j * 0.37), 1.8, '#823c2a');
  end();
}
function twins({ assets, t, u }) {
  let { give, take, ticket, left, right } = ticketExchange(u);
  plate(assets.rail, 1.096, -40 + 75 * u, -18);
  fill('#05304747');
  for (let j of [74, 582, 1155]) rect(j, 0, 28, 445, brass(j, 0, j + 28, 0));
  rect(0, 387, W, 99, ink);
  rect(0, 399, W, 17, brass(0, 399, 0, 416));
  for (let j of [0, 1]) {
    save(j * 1280, 0, 0, j ? -1 : 1, 1);
    let a = j ? S(0.396, 0.55, u) : give - S(0.432, 0.66, u);
    let tilt = j ? S(0.637, 0.926, u) : S(0.08, 0.19, u) - S(0.36, 0.63, u);
    rect(-60, 309, 318, 512, grad(0, 212, 38, 661, '#b4332f', '#41192a'), 96, ink, 5);
    for (let i = 1; i < 5; i++) seg(38 * i, 347, 38 * i, 688, '#ffdcae60', 3);
    save(255 + 69 * a, 269 + 21 * a + 9 * tilt);
    paint(
      'M-151 316Q-132 77 -66 61L-22 73Q56 115 68 299Z',
      grad(-120, 81, 44, 246, '#ffd970', '#e25721', '#852e21'),
      ink,
      4,
    );
    twinFace(tilt, pulse(j ? 0.54 : 0.26, 0.019, u) + pulse(0.785 - j * 0.62, 0.016, u));
    line([-84, 72, -3, 101, 22, 161], ink, 43);
    line([-83, 62, 6, 94, 22, 148], teal, 25);
    end();
    end();
  }
  paint([236, 456, 1044, 456, 1473, 733, -163, 733], wood(0, 444, 0, 814), ink, 6);
  for (let i = 0; i < 17; i++) {
    let y = 480 + 14 * i;
    seg(226 - (y - 473) * 1.31, y, 1054 + (y - 473) * 1.29, y + 1, '#ffcb7561', 1.7);
  }
  save(ticket, 526, 0.056 * (give - take));
  ground(9, 13, 136, 44);
  rect(-91, -36, 182, 72, '#ffe193', 7, ink, 4);
  rect(30, -36, 55, 71, coral, 5);
  center('18', 58, 1, 35, cream, 'bold', 900);
  type('TICKET', -77, -5, 18, ink, 'mono', 800);
  for (let j = 0; j < 29; j++) rect(-77 + j * 3.25, 6, 1 + hash(j) * 1.77, 18, ink);
  end();
  for (let j of [0, 1]) {
    let hand = j ? 1280 - right : left;
    save(j * 1280, 0, 0, j ? -1 : 1, 1);
    let y = 513 - 14 * pulse(j ? 0.523 : 0.444, 0.061, u),
      shoulder = [161 + max(0, hand - 320) * 0.29, 397];
    let wrist = [hand - 46, y + 11];
    let el = aim(shoulder, wrist, 159, 162, 1);
    el[1] = min(558, max(478, el[1]));
    line([shoulder, el, wrist], ink, 77);
    line([shoulder, el, wrist], '#dc5828', 67);
    line([pt(shoulder, el, 0.39), el, pt(el, wrist, 0.57)], '#ff9e4e', 14);
    line([pt(el, wrist, 0.81), wrist], teal, 71);
    ellipse(hand - 6, y + 8, 42, 23, '#faa168', '#6e3128', 3);
    for (let i = 0; i < 3; i++)
      seg(hand - 8, y - 4 + i * 11, hand + 36 - i * 3, y - 4 + i * 13, i ? '#e88656' : '#ffd289', 9);
    end();
  }
  for (let x of [458, 822]) {
    seg(x, 0, x, 66, ink, 4);
    dot(x, 96, 23, cream);
    paint([x - 65, 95, x - 37, 61, x - 8, 49, x + 7, 49, x + 37, 61, x + 65, 95], ink);
    glow(x, 114, 92, 66, '#ffbf73', 0.57);
  }
  texture(0.34);
  vignette(0.46);
}
module.exports[178] = stereogram;
module.exports[179] = twins;
module.exports.ticketExchange = ticketExchange;

// Match individual photo crops to the luminance of a 54 × 32 field.
function wall(assets) {
  const X = 54,
    Y = 32,
    w = 96,
    h = 54;
  const target = get(off(X, Y, () => img(assets.alps, 0, 0, X, Y)));
  let choices = [],
    plates = Object.values(assets);
  for (let i = 0; i < 238; i++) {
    let v = plates[i % plates.length],
      k = range(165 - i, 0.33, 1);
    let crop = [
      v,
      (1 - k) * v.width * hash(i + 34),
      (1 - k) * v.height * hash(i + 151),
      v.width * k,
      v.height * k,
    ];
    let a = get(off(1, 1, () => img(...crop, 0, 0, 1, 1)));
    choices.push({ crop, lum: 0.28 * a[0] + 0.61 * a[1] + 0.11 * a[2] });
  }
  choices.sort((a, b) => a.lum - b.lum);
  return layer(
    'tiles',
    () => {
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++) {
          let i = y * X + x,
            [r, g, b] = target.subarray(i * 4, i * 4 + 3),
            l = 0.28 * r + 0.61 * g + 0.11 * b;
          let m = choices.findIndex((v) => v.lum >= l);
          let item = choices[clamp((m < 0 ? 237 : m) + floor(range(i + 276, -14, 15)), 0, 237)];
          let focus = x === 27 && y === 15;
          if (focus) img(assets.rail, x * w, y * h, w, h);
          else {
            img(...item.crop, x * w, y * h, w, h);
            rect(x * w, y * h, w, h, 'rgba(' + r + ',' + g + ',' + b + ',' + (l < 60 ? 0.7 : 0.53) + ')');
          }
          rect(x * w, y * h, 1.6, h, '#06162590');
          rect(x * w, y * h, w, 1, '#fff7df77');
        }
    },
    w * X,
    h * Y,
  );
}
function mosaic({ assets, u }) {
  let wallImage = layer('mosaic', () => img(wall(assets), 0, 0), 5184, 1728);
  let pull = S(0.098, 0.848, u),
    zoom = exp(Math.log(55.14) * (1 - pull));
  let w = 1280 * zoom,
    h = 720 * zoom * L(32 / 54, 1, pull);
  let x = 640 - w * (0.5 + (0.5 * (1 - pull)) / 54),
    y = 360 - h * (0.5 - (0.5 * (1 - pull)) / 32);
  fill(ink);
  img(wallImage, x, y, w, h);
  if (zoom > 3) {
    let hx = x + (27 * w) / 54,
      hy = y + (15 * h) / 32;
    img(assets.rail, hx, hy, w / 54, h / 32);
  }
  fade(0.41 * S(0.59, 0.87, u), () => img(assets.alps, x, y, w, h));
  vignette(0.29);
}
const flapHits = [76, 69, 62, 54];
function flapNumber(digit) {
  return layer(
    'flap-' + digit,
    () => {
      rect(0, 0, 206, 300, grad(0, 0, 0, 302, '#202934', '#384552', '#28303c'), 15, '#566268', 2);
      center(digit, 103, 153, 278, cream, 'bold', 700, 182);
      rect(0, 151, 206, 142, '#0a10254b', 6);
      seg(10, 2, 195, 2, '#95a6a0', 2);
    },
    206,
    300,
  );
}
function leaf(x, before, after, pos) {
  let c = cos(PI * pos),
    k = abs(c);
  save(x - 103, 227);
  rect(-8, -8, 222, 316, '#030912', 11);
  img(flapNumber(after), 0, 0, 206, 150, 0, 0, 206, 150);
  img(flapNumber(before), 0, 150, 206, 150, 0, 150, 206, 150);
  if (k > 0.012) {
    let face = flapNumber(c > 0 ? before : after);
    let top = c > 0 ? 0 : 150;
    let y = c > 0 ? 150 * (1 - k) : 150;
    img(face, 0, top, 206, 150, 0, y, 206, 150 * k);
    rect(
      0,
      y,
      206,
      150 * k,
      tint(c < 0 ? '#ffeac6' : '#0c1423', (1 - k) * (c < 0 ? 0.24 : 0.62)),
      min(12, 23 * k),
    );
  }
  rect(-3, 147, 212, 6, '#060c19');
  for (let j of [-8, 199]) rect(j, 136, 15, 27, brass(j, 135, j, 162), 4);
  end();
}
function airport({ n, assets, u, t, signal }) {
  let back = layer('blur-terminal', () => {
    fill('#191d25');
    blurred(9, () => plate(assets.rail, 1.08));
    fill('#080b1780');
    each(29, (j) => dot(hash(j + 267) * 1290, 60 + hash(54 - j) * 580, 4 + hash(j) * 9, '#ffd59190'));
  });
  img(back, 0, 0);
  let k = 1 + 0.061 * u;
  save(640, 360, 0, k);
  save(-640, -360);
  for (let x of [216, 1035]) rect(x, -5, 31, 243, steel(x, 0, x + 29, 0));
  save();
  shadow('#020716e6', 42, 0, 27);
  rect(97, 117, 1086, 496, ink, 38);
  end();
  rect(
    97,
    114,
    1086,
    492,
    grad(98, 111, 1190, 621, '#ffdb87', '#bd542b', '#f9af46', '#963924'),
    38,
    '#201626',
    5,
  );
  rect(112, 131, 1056, 459, '#0b1522', 26, cream, 2);
  type('DEPARTURES', 166, 193, 38, gold, 'mono', 800);
  type('LOCAL  TIME', 1104, 193, 27, cream, 'mono', 600, 'right');
  for (let j = 0; j < 4; j++) {
    let hit = flapHits[j],
      v = ramp(hit - 10, hit, n);
    leaf([260, 488, 792, 1020][j], '0959'[j], '1000'[j], v);
    if (n >= hit && n <= hit + 4)
      glow([260, 488, 792, 1020][j], 536, 113, 21, '#ffba36', signal.energy[n]);
  }
  for (let y of [328, 419]) dot(640, y, 13, rem(t, 1) > 0.57 ? '#765134' : gold);
  for (let j = 0; j < 59; j++) rect(169 + 16 * j, 551, 11, 9, '#525b64', 3);
  end();
  end();
  texture(0.4);
  vignette(0.36);
}
module.exports[180] = mosaic;
module.exports[181] = airport;
module.exports.flapHits = flapHits;
