'use strict';
const {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  max,
  exp,
  hypot,
  atan2,
  T,
  clamp,
  ramp,
  S,
  E,
  pulse,
  hash,
  range,
  trace,
  bez,
  each,
  tint,
  mix,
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
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const {
  plate,
  dust,
  rays,
  bird,
  woodland,
  reflection,
  skyline,
  ground,
  wheel,
  brass,
  steel,
  ridge,
  flick,
} = require('./art');
module.exports = {
  1({ t, u, assets: { lake } }) {
    plate(lake, 1.017 + 0.055 * u, 0, 11 * u);
    fill(grad(0, 0, 0, 720, '#f4784340', '#47174416', '#08172bc9'));
    glow(421, 128, 471, 132, '#ffa668', 0.24 + 0.08 * cos(t));
    reflection(t, 398, 555, 720, '#c3f5f6', 0.23);
    each(9, (i) => {
      let q = ramp(0.58, 0.03, hash(i));
      bird(
        -251 + 386 * t - 84 * i,
        259 - 104 * sin(t * 0.78 + i * 0.35) + 38 * q,
        range(i, 0.56, 1.14),
        11 * t + i,
        '#1a1824',
      );
    });
    let k = E(0.32, 1.18, t) * (1 - ramp(3.85, 4.5, t) ** 2.45);
    save(-491 + 554 * k, 483);
    rect(0, 0, 441, 145, '#071824eb', 2);
    rect(0, 0, 6, 145, '#ffc576');
    type('暮色湖', 31, 75, 58, '#fff8e8', 'serif', 800);
    type('DUSK LAKE', 35, 113, 20, '#f6c580', 'sans', 600);
    seg(259, 27, 259, 118, '#d6d5b975');
    each(4, (i) =>
      line(
        [281, 86 + i * 6, 317, 52 + i * 6, 335, 71 + i * 6, 365, 33 + i * 6, 417, 86 + i * 6],
        '#edcc8c',
        1.35,
      ),
    );
    end();
    vignette(0.37);
  },
  2({ t, assets: { bag } }) {
    let zoom = 1.015 + 0.132 * S(0.14, 4.6, t) + 0.011 * pulse(0.81, 0.071, t);
    save(640 * (1 - zoom), 390 * (1 - zoom) + 4 * pulse(0.8, 0.061, t), 0, zoom);
    plate(bag);
    const j = t - 0.66,
      k = S(0.59, 0.795, t) * (1 + 0.22 * pulse(0.798, 0.091, t) - 0.028 * pulse(0.951, 0.12, t));
    if (k > 0.003) {
      save(643, 390, -0.078 + 0.23 * (1 - S(0, 0.245, j)), k, k * 0.98);
      mode('multiply', () => {
        const red = '#bd2518';
        dot(0, 0, 117, null, red, 8);
        dot(0, 0, 104, null, red, 2);
        center('BAKERY', 0, 35, 39, red, 'serif', 800);
        each(3, (i) => {
          save((i - 1) * 23, -11, (i - 1) * 0.46);
          seg(0, 10, 0, -57, red, 3);
          each(4, (h) => {
            for (let s of [-1, 1]) ellipse(7 * s, -6 - 12 * h, 5, 10, red, null, 1, s * 0.62);
          });
          ellipse(0, -56, 5, 10, red);
          end();
        });
        arc(0, 0, 68, 0.72, 2.42, red, 2);
        center('DAILY', 0, 60, 13, red, 'sans', 800);
        for (let j of [-1, 1]) flick(84 * j, -13, 10, red);
        each(950, (i) => {
          let a = hash(i) * T,
            r = range(i + 311, 99, 124);
          dot(r * cos(a), r * sin(a), 0.8, '#9c1c1260');
        });
      });
      end();
    }
    let q = t - 0.772;
    if (q > 0 && q < 1.39)
      each(128, (i) => {
        let a = range(i, -PI, PI),
          r = 117 + range(i * 43, 56, 158) * E(0, 0.8, q);
        dot(
          643 + r * cos(a),
          390 + r * sin(a) + 213 * q * q,
          range(i + 7, 1, 4),
          tint('#ffd792', S(1.35, 0.37, q) * (0.2 + 0.64 * hash(i))),
        );
      });
    end();
    dust(t, 41, 0.4);
    rays(100, -290, 1.07, '#ffdba1', 0.069);
    vignette(0.47);
  },
  3({ t, u }) {
    const q = S(1.05, 1.58, t),
      jump = ramp(1.72, 3.07, t),
      touch = pulse(3.12, 0.121, t);
    const x = 365 - 29 * q + 578 * S(1.66, 3.22, t) + 51 * E(3.04, 3.43, t);
    const y = 480 + 39 * q * (1 - S(1.6, 1.9, t)) - 255 * 4 * jump * (1 - jump) + 36 * touch;
    img(
      layer('grove', () => {
        fill(grad(40, 0, 280, 706, '#0b2d33', '#bb8240', '#ffda7a', '#644527'));
        glow(944, 111, 460, 450, '#ffed9e', 1);
        for (let j = 0; j < 4; j++) {
          each(29 - 4 * j, (i) => {
            let k = i + 512 * j,
              x = hash(k) * 1390,
              y = 412 + j * 48,
              w = range(k + 72, 8, 16 + j * 17);
            let c = ['#6d594894', '#534137bd', '#213031ea', '#13202bf8'][j];
            save(x, y, 0.17 * (hash(k) - 0.5));
            paint([-w * 0.7, 41, -w * 0.25, -700, w * 0.5, -700, w * 0.66, 14], c);
            paint([2, -290, -w * 2.6, -455, 3, -321, 87, -491, w * 0.4, -304], c);
            end();
          });
          ridge(420 + j * 61, 84, 5, 15 + j * 17, ['#958141', '#71582f', '#424126', '#202420'][j]);
        }
        rays(962, -130, 2.22, '#ffe896', 0.29);
        each(5700, (i) => {
          let x = hash(i) * 1280,
            y = 516 + hash(i + 999) * 207;
          ellipse(
            x,
            y,
            range(i * 9, 2, 11),
            2,
            ['#522b20', '#df8227', '#ffc55f', '#7f3e1f', '#303321'][i % 5],
            null,
            1,
            hash(i) * 0.76,
          );
        });
        texture(0.75);
        vignette(0.52);
      }),
      0,
      0,
    );
    let bend = q * (1 - S(1.58, 1.95, t)) + 0.69 * touch,
      extension = sin(jump * PI);
    ground(x, 568, 222 - extension * 101, 23, 0.8 - 0.58 * extension);
    save(x, y, 0.22 * jump * (1 - jump) * 7 * (2 * jump - 1) - 0.07 * bend, 1.09);
    let orange = grad(-75, -51, -26, 48, '#ffbc43', '#eb5b17', '#9d2a1a');
    function foot(ax, k, near) {
      const r = k * (46 + 59 * extension),
        f = 77 - 54 * extension - 32 * bend;
      paint(
        [
          ax - 25,
          1,
          ax + 21,
          3,
          ax + r * 0.45 + 13,
          f * 0.6,
          ax + r + 5,
          f,
          ax + r - 12,
          f,
          ax + r * 0.42 - 14,
          f * 0.72,
        ],
        near ? '#a73418' : '#702123',
      );
      line(
        [ax + r * 0.45, f * 0.59, ax + r * 0.76, f * 0.78 + 7, ax + r, f, ax + r + 16, f],
        '#1c1923',
        13,
      );
    }
    foot(-68, -0.63, false);
    foot(60, 0.52, false);
    save(-83, -4, 0.19 + 0.18 * sin(4 * t) + 0.4 * bend);
    paint('M8 -26 Q-80 -63 -129 3 Q-175 53 -197 18 Q-198 73 -113 57 Q-76 55 21 1Z', orange);
    paint('M-158 26 Q-215 52 -197 18 Q-196 75 -124 59 L-155 46 L-124 43Z', '#f9dfae');
    end();
    save(0, 0, 0, 1 + 0.17 * extension, 1 - 0.26 * bend);
    paint(
      'M-119 -25 Q-93 -80 -23 -56 Q78 -37 103 -69 L116 -23 Q98 56 26 32 Q-59 8 -101 48 Q-131 1 -119 -25',
      orange,
    );
    paint('M-84 -48 Q-48 -55 11 -45 L-49 -41 L-25 -35 L-96 -30Z', '#ffb841');
    paint('M-58 12 Q41 40 80 -9 L126 -46 L105 18 Q89 66 14 34Z', '#f4dab4');
    end();
    foot(73, 1.16, true);
    foot(-75, -0.9, true);
    save(88, -42 + bend * 22, 0.14 * sin(t * 4) + 0.13 * bend);
    paint(
      [
        -13, 11, -58, -73, -18, -51, 11, -21, 29, -75, 50, -47, 60, -5, 101, 6, 56, 28, 18, 44, -35, 29,
        -44, 33, -26, 10,
      ],
      orange,
    );
    paint([-33, 11, -10, 22, 54, 7, 87, 5, 41, 31, 12, 48, -16, 32, -29, 36], '#fff3ca');
    paint([-44, -56, -17, -39, -9, -12], '#3c1925');
    paint([31, -61, 42, -34, 23, -28], '#401923');
    line([21, -12, 35, -6, 54, -9], '#241724', 3);
    dot(42, -7, 5.3, '#140e15');
    dot(43, -8, 2, '#ffd767');
    ellipse(94, 5, 9, 6, '#211722');
    end();
    end();
    each(93, (i) => {
      let v = t - (i % 2 ? 1.76 : 3.05) - hash(i) * 0.22;
      if (v < 0 || v > 0.72) return;
      let x = (i % 2 ? 336 : 957) - range(i, 15, 290) * v;
      ellipse(
        x,
        555 - range(i + 86, 108, 525) * v + 730 * v * v,
        8,
        3,
        i % 3 ? '#fcaf41' : '#b64819',
        null,
        1,
        v * 13 + i,
      );
    });
    dust(t, 78, 0.8);
    vignette(0.27);
  },
  4({ t, u }) {
    img(
      layer('city', () => {
        fill(grad(0, 0, 0, 564, '#265775', '#fa8d60', '#ffe5a0'));
        glow(888, 225, 372, 257, '#ffce7f', 0.8);
        dot(888, 225, 117, '#fff0ad');
        each(28, (i) =>
          ellipse(hash(i) * 1278, 80 + hash(i + 903) * 194, range(i + 1, 43, 211), 4, '#ffe5be4a'),
        );
        skyline(444, 0);
        skyline(509, 1);
        skyline(621, 2);
        rect(0, 643, 1280, 77, '#171936');
        paint([0, 447, 296, 447, 389, 496, 0, 496], grad(0, 445, 0, 502, '#ffbd65', '#b5452e'));
        rect(0, 496, 389, 28, '#47212d');
        rect(1040, 410, 34, 237, steel(1040, 0, 1077, 0));
        rect(967, 296, 194, 222, grad(946, 310, 1156, 420, '#ff9662', '#d42c30', '#660f26'), 58);
        rect(955, 365, 190, 143, '#c2332a', 12);
        rect(966, 372, 149, 19, '#32102a', 5);
        center('POST', 1045, 451, 33, '#ffe1a5', 'serif', 900);
        texture(0.73);
      }),
      0,
      0,
    );
    let p = S(0.41, 4.31, t);
    const pathF = (s) =>
      bez(
        [
          [181, 416],
          [448, -31],
          [860, 86],
          [1088, 455],
        ],
        s,
      );
    if (p > 0.02) {
      save();
      ctx().setLineDash([10, 16]);
      line(trace(pathF, 80, max(0, p - 0.62), p - 0.018), '#fff8cca9', 3);
      end();
    }
    let [x, y] = pathF(p),
      [X, Y] = pathF(p + 0.001);
    save();
    clip([0, 0, 1280, 0, 1280, 381, 964, 381, 964, 720, 0, 720]);
    save(x, y, atan2(Y - y, X - x) * 0.92, 1.08 - 0.49 * S(0.81, 1, p));
    paint([-76, -41, 82, 0, -47, 1, -71, 29, -25, 3], '#fffeef');
    paint([-75, -41, 83, 0, -32, 6], '#ebccae');
    paint([-48, 5, 81, 0, -41, 38], '#fbfcfc');
    paint([-49, 3, -56, 42, -30, 35, 80, 0], '#9a99ad');
    paint([-72, 11, 82, 0, -29, 31], '#fffdea');
    end();
    end();
    if (p > 0.986) rect(961, 382, 160, 45, '#c33a2d', 5);
    bird(83 + t * 76, 103 + 35 * sin(t), 0.49, 12 * t);
    vignette();
  },
  5({ t, u }) {
    fill(grad(0, 0, 0, 720, '#071226', '#344558', '#0c1c2e'));
    for (let j = 0; j < 14; j++) {
      let y = 79 + j * 43;
      rect(0, y - 3, 1280, 5, '#0c1325');
      each(34, (i) => {
        let x = 43 + 36 * i,
          k = i + 73 * j;
        let v = S(
          0.38 + 0.082 * i + 0.009 * j + hash(k) * 0.08,
          1.036 + 0.082 * i + 0.009 * j + hash(k) * 0.08,
          t,
        );
        let a = cos(PI * v);
        let radius = hypot(x - 723, y - 333);
        let hue = j > 7 ? mix('#257189', '#0b254b', (j - 7) / 7) : mix('#ba354d', '#ffa455', j / 8);
        if (radius < 184 && y < 437) hue = '#ffe888';
        if (y > 420 && abs(x - 730) < 65 + hash(k + 58) * 143 && j % 2)
          hue = hash(k) > 0.44 ? '#ffab43' : '#fa6652';
        let c = hash(k * 4) > 0.5 ? '#d79164' : '#995e4d';
        dot(x, y + 16, 10, c);
        ellipse(x, y + 11, 10, 6, '#211727');
        for (let s of [-1, 1])
          line([x + 6 * s, y + 28, x + 17 * s, y + 28 - 15 * v, x + 16 * s, y + 20 - 28 * v], c, 5);
        let h = max(1, abs(a) * 15.5);
        rect(
          x - 17,
          y + 29 - 29 * v - h,
          34,
          2 * h,
          a > 0 ? mix('#283653', '#7986a7', hash(k)) : mix(hue, '#fff9dc', hash(k) * 0.13),
          1,
        );
        if (h > 4) rect(x - 17, y + 29 - 29 * v - h, 34, 1.7, '#ffffff94');
      });
    }
    glow(721, 322, 454, 251, '#ff8635', 0.21 * S(1, 3, t));
    vignette(0.66);
  },
  6({ t, assets: { stone } }) {
    plate(stone);
    let hit = [1.24, 2.28, 2.93, 3.31, 3.48],
      h = 0,
      d = 0;
    if (t < hit[0]) h = 545 * (1 - (t / 1.24) ** 2);
    for (let [i, a] of hit.entries()) {
      if (i > 0 && t >= hit[i - 1] && t < a) {
        let q = ramp(hit[i - 1], a, t);
        h = [0, 228, 81, 27, 7][i] * 4 * q * (1 - q);
      }
      d += pulse(a, 0.087, t) * 0.32 * Math.pow(0.56, i);
    }
    const x = 455 + 310 * E(0, 4.38, t),
      scaleY = 1 - d + 0.075 * clamp(h / 130),
      y = 578 - h - 112 * scaleY;
    ground(x + 103, 578, 214 + h * 0.2, 35 + h * 0.12, 0.58 - h * 0.0011);
    ground(x, 579, 116 + 120 * d, 14, 0.88 * S(231, 4, h));
    save(x, y, 0, 1 / scaleY, scaleY);
    img(
      layer(
        'orange',
        () => {
          dot(122, 122, 112, radial(74, 54, 185, '#ffd258', '#fa8911', '#e34706', '#6b1e0b'));
          each(2850, (i) => {
            let a = hash(i) * T,
              r = sqrt(hash(i - 713)) * 110,
              x = 122 + cos(a) * r,
              y = 122 + sin(a) * r;
            ellipse(x, y, 1, 0.41, hash(i + 9) > 0.3 ? '#85270768' : '#ffffb295');
          });
          glow(65, 52, 51, 27, '#ffedc5', 0.41, -0.57);
        },
        244,
        244,
      ),
      -122,
      -122,
    );
    save(0, -108, 0.29 + 0.43 * sin(16 * t) * (0.18 + 3 * d) - (0.18 * h) / 248);
    seg(0, 7, 2, -29, '#573813', 9);
    paint('M1 -17 Q64 -74 117 -34 Q55 9 1 -17', grad(0, -47, 0, -3, '#d2e662', '#486224', '#122819'));
    line('M0 -18 Q61 -41 108 -35', '#d2d569', 1.5);
    end();
    end();
    dust(t, 28, 0.42);
    vignette();
  },
  7({ t }) {
    let q = E(0.125, 2.04, t),
      x = -219 + 1072 * q;
    fill(grad(0, 0, 0, 600, '#46a8ca', '#f8f2d0', '#337e89'));
    dot(293, 178, 98, '#ffefad');
    ridge(326, 177, 3, 16, '#497384');
    rect(0, 337, 1280, 256, grad(0, 340, 0, 546, '#2c8192', '#85d5c2'));
    reflection(t, 353, 1420, 450, '#fff1ba', 0.49);
    rect(0, 563, 1280, 157, '#ecbc8c');
    rect(0, 614, 1280, 106, '#273846');
    each(13, (i) => {
      let z = i * 152 - 410 * q;
      seg(z, 417, z, 566, '#1a4a59', 10);
      rect(z - 13, 403, 26, 26, '#ea814c', 5);
      rect(z, 661, 93, 7, '#f6dac2');
    });
    seg(0, 423, 1280, 423, '#183848', 11);
    seg(0, 450, 1280, 450, '#fffcc8', 4);
    save(x, 0);
    ground(-71, 621, 351, 29);
    for (let p of [-243, 137]) wheel(p, 550, 58, x / 58, 22, 8);
    line([-243, 546, -183, 489, 46, 489, 128, 435, 137, 554], '#182131', 28);
    line([139, 524, 72, 193, 24, 191], '#13c2ac', 32);
    line([-252, 489, -219, 462, 64, 462, 120, 391], '#008478', 34);
    line([-256, 480, -213, 451, 60, 451, 112, 392], '#80f1cd', 15);
    seg(22, 187, 126, 187, '#153244', 30);
    rect(106, 245, 40, 64, '#e86c25', 9);
    ellipse(143, 277, 16, 32, '#fffad9');
    arc(-243, 550, 79, 3.2, 5.9, '#18a895', 14);
    line([-178, 457, -194, 337, -246, 331], '#126b68', 26);
    rect(-256, 307, 180, 35, '#5c312c', 16);
    seg(-248, 316, -98, 316, '#ce704a', 9);
    let v = t - 1.47,
      fn = (u) => {
        let s = max(0, v - 0.67 * u),
          a =
            -0.12 +
            1.32 * E(0, 1.14, s) +
            0.91 * sin(s * 6.45) * exp(-1.76 * s) +
            0.129 * sin(u * 10 - 7 * t) * u;
        return [-244 - 216 * u * cos(a), 331 + 216 * u * sin(a)];
      };
    line(trace(fn, 67), '#9c242c', 26);
    line(trace(fn, 67), '#ee3627', 21);
    each(7, (i) => line(trace(fn, 7, (i + 0.05) / 7, (i + 0.339) / 7), '#ffead0', 17));
    dot(-244, 331, 10, '#f3b848');
    end();
    texture(0.42);
    vignette();
  },
  8({ t, u }) {
    img(woodland('woods'), 0, 0);
    let a = sin(t * PI) * 0.203;
    const warmth = 0.71 + 0.21 * cos(PI * t * 2) + 0.065 * sin(PI * 6 * t);
    let x = 581 - 409 * sin(a),
      y = 355 + 410 * (cos(a) - 1);
    glow(x, y, 446, 445, '#ffa13c', 0.45 * warmth);
    glow(x, 663, 353, 87, '#ff9829', 0.59 * warmth);
    each(370, (i) => {
      let z = hash(i) * 1280;
      line(
        [z, 720, z + range(i, -35, 35), 675 - 98 * hash(i + 543)],
        abs(z - x) < 210 ? '#ae7333' : '#06101f',
        1 + 4 * hash(i + 86),
      );
    });
    save(581, -52, a);
    seg(0, 0, 0, 223, '#201f28', 6);
    arc(0, 296, 80, PI, T, brass(-80, 0, 80, 0), 6);
    rect(-82, 277, 164, 275, '#bec8ca40', 78, '#fff1baae', 4);
    for (let side of [-1, 1]) {
      let m = brass(side * 101, 0, side * 101 + 16, 0);
      line([side * 42, 305, side * 94, 348, side * 92, 491, side * 63, 526], m, 17);
    }
    const m = brass(-95, 0, 108, 0);
    paint([-90, 337, -53, 311, -38, 266, 38, 266, 54, 311, 92, 337], m);
    for (let j = 0; j < 10; j++) rect(j * 8.5 - 42, 291, 4, 15, '#391e1c', 2);
    rect(-96, 334, 192, 14, m, 5);
    rect(-92, 508, 184, 61, m, 23);
    rect(-104, 557, 208, 18, m, 5);
    rect(-38, 468, 76, 45, m, 5);
    rect(-14, 449, 28, 27, '#1a1523');
    glow(0, 429, 211, 202, '#ff7e0d', warmth);
    glow(0, 429, 95, 98, '#ffca36', warmth);
    save(0, 453, -a * 0.85, 1, warmth);
    paint('M0 0Q-44 -4 -4 -77 Q0 -49 11 -42 Q40 -7 0 0', '#ffffb9');
    end();
    line('M-59 362 Q-80 421 -58 469', '#fff5b8ba', 5);
    end();
    dust(t, 56, 0.56);
    vignette(0.65);
  },
};
