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
  round,
  T,
  W,
  H,
  clamp,
  L,
  ramp,
  S,
  E,
  pulse,
  rem,
  hash,
  range,
  noise,
  pt,
  trace,
  bez,
  each,
  tint,
  mix,
  ctx,
  layer,
  save,
  end,
  fade,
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
  wood,
  dust,
  reflection,
  brass,
  steel,
  ridge,
  rays,
  skyline,
  ground,
  wheel,
  flick,
} = require('./art');
const { greenhouse, cape, dial } = require('./cuts');
const ink = '#121932',
  red = '#f0421d',
  lemon = '#ffd141',
  pale = '#fff2cf',
  aqua = '#23ddc8';
function aim(a, b, l1, l2, dir) {
  let x = b[0] - a[0],
    y = b[1] - a[1],
    d = hypot(x, y) || 1;
  let e = clamp((d * d + l1 * l1 - l2 * l2) / (2 * d), -l1, l1),
    h = sqrt(max(0, l1 * l1 - e * e)) * dir;
  return [a[0] + (x * e - y * h) / d, a[1] + (y * e + x * h) / d];
}
function shoe(x, y, a, s = 1, shoeColor = pale) {
  save(x, y, a, s);
  paint('M-11 -14 L6 -13 L18 -5 Q37 -4 33 6 L-12 6Z', shoeColor, ink, 3);
  seg(-10, 2, 32, 2, '#8a958e', 2.4);
  line([2, -10, 14, -6, 6, -5], red, 2);
  end();
}
function head(x, y, a, s = 1, helmet = ink, cap = false) {
  save(x, y, a, s);
  paint(
    'M-23 -18 Q-6 -40 21 -22 L26 -7 L35 4 L26 6 Q27 28 10 24 L0 22 L-7 30 L-21 13Z',
    '#ca7342',
    ink,
    3,
  );
  paint('M-14 5 L4 -7 L0 -16 L-26 -13 L-25 12Z', ink);
  ellipse(-7, 3, 6, 8, '#e99656');
  line([3, -6, 30, -9, 26, 0, 18, 3, 10, 1], ink, 6);
  seg(11, -7, 23, -7, '#94d8e0', 2);
  if (cap) {
    paint('M-30 -8 Q-25 -44 5 -38 Q25 -35 31 -13 L48 -6 L25 -8Z', helmet, ink, 3);
    line([-19, -32, -10, -20, -8, -11], lemon, 3);
  } else {
    paint('M-44 -20 Q-16 -49 20 -35 Q37 -30 33 -14 L3 -10 L-6 -3 L-14 -3Z', helmet, ink, 3);
    for (let j = 0; j < 3; j++) seg(-21 + j * 14, -23, -8 + j * 14, -29, ink, 4);
    line([-12, 9, 3, 22, 10, 18], ink, 3);
  }
  end();
}
function boarder(x, y, air, kick, lean) {
  save(x, y);
  save(0, -19, -kick * 0.28);
  let wheels = [-83, 71];
  for (let j of wheels) dot(j, 9, 10, '#dc8b35', ink, 3);
  line('M-120 -13 Q-105 1 -86 0 L78 0 Q99 0 116 -16', ink, 12);
  line('M-120 -13 Q-105 1 -86 0 L78 0 Q99 0 116 -16', aqua, 5);
  end();
  let hip = [-22 - 14 * lean, -178 + 39 * air + 59 * lean];
  let shoulder = [11 + 33 * lean, hip[1] - 104 + 28 * lean],
    hood = [shoulder[0] + 12, shoulder[1] - 24];
  const skin = '#ca7147';
  for (let s of [1, -1]) {
    let p = [s * 58, -33 - 17 * kick * s];
    const knee = aim(hip, p, 83, 83, s === 1 ? -1 : 1);
    line([hip, knee, pt(knee, p, 0.872)], ink, s > 0 ? 46 : 43);
    line([hip, knee, pt(knee, p, 0.87)], s > 0 ? '#293851' : '#50627a', s > 0 ? 37 : 34);
    line([knee, [p[0], p[1] - 7]], '#95b6c5', 4);
    shoe(...p, -0.28 * kick);
  }
  for (let d of [1, -1]) {
    let hand = [shoulder[0] + d * (83 + 82 * air), shoulder[1] + L(114, -41, air) + d * 23 - 47 * lean];
    let elbow = aim(shoulder, hand, 87, 91, d);
    line([shoulder, elbow, hand], ink, 30);
    line([shoulder, elbow, hand], skin, 23);
    dot(...hand, 12, skin, ink, 2);
    line([shoulder, pt(shoulder, elbow, 0.82)], d > 0 ? '#bc2821' : red, 44);
  }
  line([shoulder, hood], skin, 36);
  save(...hip, atan2(shoulder[0] - hip[0], hip[1] - shoulder[1]));
  paint(
    'M-47 6 L-40 -100 Q-1 -153 40 -94 L48 -5 L28 8Z',
    grad(-43, 0, 41, 0, '#981d29', red, '#ff6832'),
    ink,
    3,
  );
  line([-31, -67, 25, -84], pale, 12);
  paint([-26, -20, 30, -31, -30, -1], '#ab2523');
  end();
  head(hood[0] + 16, hood[1] - 13, 0.12 + 0.26 * lean - 0.12 * air, 1.1, lemon, true);
  end();
}
function ollie({ n, N }) {
  let freeze = 24,
    peak = 48,
    b = min(n, peak) + max(n - peak - freeze, 0),
    q = b / 95;
  let v = clamp((b - 16) / 64),
    a = 4 * v * (1 - v),
    x = 159 + 965 * q,
    y = 618 - 66 * S(0, 0.5, v) - 202 * a;
  let kick = sin(T * v) * a + 0.14 * a,
    lean = pulse(14, 6, b) + pulse(81, 6, b);
  fill(grad(0, 0, 180, 560, '#346eac', '#89d6e0', '#ffe38b'));
  dot(956, 177, 123, '#ffedba');
  skyline(423, 0, q * 140);
  skyline(491, 1, q * 233);
  for (let x = 0; x <= W; x += 106) seg(x, 336, x, 591, ink, 6);
  for (let y of [337, 414]) seg(0, y, W, y, ink, 5);
  paint(
    [0, 619, 422, 619, 422, 597, 498, 597, 498, 575, 577, 575, 577, 552, 1280, 552, 1280, 720, 0, 720],
    grad(0, 517, 64, 725, '#fff1c8', '#a48e91'),
    ink,
    3,
  );
  line([4, 653, 468, 653, 468, 634, 550, 634, 550, 612, 637, 612, 637, 590, 1282, 590], '#7b697b', 3);
  ground(x, 613 - 66 * S(405, 610, x), 163, 18, 0.79 - 0.44 * a);
  for (let j = 0; j < 97; j++) {
    let age = (b - (j % 2 ? 78 : 16) - hash(j) * 6) / 14;
    if (age <= 0 || age >= 1) continue;
    dot(
      x - 92 - 196 * age * hash(17 * j),
      598 - (j % 2 ? 53 : 0) - 122 * age * (1 - age) * hash(j - 87),
      range(j, 2, 6),
      tint(pale, 1 - age),
    );
  }
  boarder(x, y, a, kick, lean);
  let name = S(49, 54, n) * S(71, 67, n);
  fade(name, () => {
    save(969, 190 + (1 - name) * 21, -0.116);
    paint([-198, -79, 204, -84, 181, 85, -233, 86], lemon);
    center('OLLIE', -12, 12, 111, ink, 'bold', 900, 350);
    end();
  });
  texture(0.26);
  vignette(0.2);
}
function cyclist(x, y, s, ang, c = red) {
  save(x, y, 0, s);
  for (let j of [-1, 1]) wheel(136 * j, 0, 93, ang, 10, 20);
  let crank = [-4, 23],
    hip = [-49, -113],
    arm = [57, -165],
    handle = [109, -109],
    front = [79, -98];
  function leg(z) {
    const pedal = [-4 + 35 * cos(ang * 0.441 + z), 23 + 35 * sin(ang * 0.441 + z)];
    let ankle = [pedal[0] - 9, pedal[1] - 16];
    const knee = aim(hip, ankle, 85, 85, -1);
    line([hip, knee, ankle], ink, 28);
    line([hip, knee, ankle], z ? '#9e5333' : '#da8850', 21);
    line([ankle, pt(ankle, knee, 0.367)], pale, 24);
    line([hip, pt(hip, knee, 0.68)], ink, 39);
    shoe(...ankle, 0.2, 0.87, z ? '#a59284' : pale);
    seg(...crank, ...pedal, ink, 9);
    seg(pedal[0] - 14, pedal[1], pedal[0] + 14, pedal[1], ink, 5);
  }
  leg(PI);
  const axle = [-136, 0],
    seat = [-43, -69];
  line([axle, seat, front, crank, seat], ink, 14);
  line([axle, seat, front, crank, seat], c, 9);
  line([crank, axle], c, 7);
  line([front, [136, 0]], ink, 11);
  line([front, [136, 0]], c, 6);
  line([seat, [-58, -109]], ink, 9);
  seg(-87, -110, -21, -110, ink, 12);
  line('M79 -98 L65 -123 L110 -123 Q149 -105 109 -91', ink, 10);
  line([-136, -8, -4, 1, -4, 45, -136, 9, -136, -8], ink, 2);
  dot(...crank, 20, null, ink, 7);
  line([hip, arm], ink, 59);
  const elbow = [86, -118];
  line([arm, elbow, handle], ink, 24);
  line([arm, elbow, handle], '#cf7744', 17);
  dot(...handle, 13, ink);
  line(
    [
      [47, -166],
      [86, -190],
    ],
    '#bb653f',
    31,
  );
  paint(
    'M-78 -127 Q-49 -169 45 -197 L73 -178 L61 -130 L-20 -108Z',
    grad(-18, -192, 0, -101, '#ffb333', c, '#b72620'),
    ink,
    3,
  );
  line([-2, -183, 23, -133], pale, 12);
  line([arm, pt(arm, elbow, 0.5)], c, 28);
  head(91, -198, 0.43, 0.95, pale);
  leg(0);
  end();
}
function speed({ u }) {
  // The cumulative distance, wheel rotation, pedal phase and scenery share one time map.
  const d = (v) => v - 0.54 * (Math.atan((v - 0.49) * 8) + Math.atan(0.49 * 8)) * 0.196;
  let k = d(u) / d(1),
    x = -169 + 1642 * k;
  fill(grad(0, 0, 0, 480, '#199aba', '#b6ecdd', '#fbe4bb'));
  ridge(327, 173, 5, 199, '#4d8687');
  paint([0, 348, W, 225, W, 481, 0, 481], '#7c373f');
  img(
    layer('stands', () => {
      each(1800, (j) => {
        let x = hash(44 + j) * 1280,
          y = 353 - x * 0.092 + hash(614 - j) * (45 + x * 0.09);
        dot(x, y, range(j + 4, 2, 6), [pale, '#40263c', red, '#197498', lemon][j % 5]);
      });
    }),
    0,
    0,
  );
  rect(0, 415, W, 95, '#f7cea3');
  for (let j = 0; j < 24; j++)
    paint([60 * j, 425, 60 * j + 29, 425, 60 * j - 27, 479, 60 * j - 56, 479], red);
  rect(0, 488, W, 242, grad(0, 465, 0, 720, '#3e4250', '#151d32'));
  for (let j = 0; j < 16; j++) rect(rem(144 * j - k * 484, 2304) - 151, 662, 95, 9, '#fff6cf');
  for (let x of [492, 1084]) {
    paint([x - 45, 489, x - 21, 128, x + 23, 128, x + 53, 489], red, ink, 5);
    for (let i = 0; i < 14; i++) rect(x - 20, i * 25 + 151, 39, 14, '#ff6936');
  }
  rect(441, 76, 692, 90, red, 13, ink, 5);
  center('RIDGE    /    08', 787, 125, 52, pale, 'bold', 800);
  ground(x, 585, 306, 29, 0.87);
  cyclist(x, 475, 1.208, (x + 169) / 112, lemon);
  texture(0.28);
  vignette(0.17);
}
module.exports = { 77: ollie, 78: speed, aim, shoe, head, boarder, cyclist };

function ball(x, y, r, a, scale = 1) {
  save(x, y, 0, r / 90 / scale, (r / 90) * scale);
  dot(0, 0, 89, radial(-42, -48, 148, '#ffce56', '#f47322', '#c1310e', '#451223'), ink, 4);
  save(0, 0, a);
  ctx().clip(dot(0, 0, 87, null, '#491826', 1));
  line('M-90 8 Q0 -15 90 8 M4 -90 Q-19 0 4 90 M-62 -68 Q0 0 -62 68 M62 -68 Q0 0 62 68', '#371725', 6);
  for (let j = 0; j < 19; j++)
    for (let i = 0; i < 16; i++) dot(-99 + i * 13 + (j % 2) * 6, -99 + j * 11, 1.5, '#4f181f55');
  end();
  arc(0, 0, 81, 3.65, 4.17, '#ffdfa7a1', 3);
  end();
}
function sampling({ n, N }) {
  fill('#11142c');
  for (let i = 0; i < 2; i++) {
    let z = i ? n : floor(n / 6) * 6,
      t = z / 118,
      b = ramp(0, 0.5, rem(t, 0.5)),
      alt = 4 * b * (1 - b),
      x = 204 + 961 * t,
      y = 262 - 177 * alt;
    save(0, 360 * i);
    clip([0, 0, 1280, 0, 1280, 357, 0, 357]);
    fill(grad(0, 0, 1310, 361, ...(i ? ['#113756', '#148f92'] : ['#261744', '#7d4381'])));
    rect(0, 308, W, 50, i ? '#0a334d' : '#351a39');
    seg(0, 308, W, 308, pale, 4);
    for (let x of [257, 641, 1025]) seg(x, 12, x, 308, '#e3f7f71b', 2);
    arc(640, 162, 297, 0, T, '#ffe9ff2e', 4);
    type(i ? '24 fps' : '4 fps', 44, 79, 38, pale, 'mono', 700);
    rect(45, 104, 106, 6, i ? aqua : lemon, 3);
    for (let j = 0; j < 20; j++) {
      let a = 6 * j;
      rect(71 + 58 * j, 329, 48, 9, a === floor(n / 6) * 6 ? (i ? aqua : lemon) : '#ffffff3d', 2);
    }
    ground(x, 306, 96 - 44 * alt, 17, 0.7 - 0.47 * alt);
    ball(x, y + 6 * (1 - S(0, 0.142, alt)), 46, t * PI * 5, 0.859 + 0.141 * S(0, 0.142, alt));
    end();
  }
}
function pebble({ n, N }) {
  // At the join of the ping-pong, sample the apex exactly once.
  let frame = min(n, N - 2 - n);
  let v = clamp(frame / 59),
    flight = ramp(0, 0.537, v),
    age = ramp(0.491, 1, v);
  const x = 673,
    y = 411;
  img(
    layer('creek', () => {
      fill(grad(64, 0, 1254, 764, '#053443', '#1a6669', '#62ba9d', '#133e4e'));
      for (let j = 0; j < 241; j++) {
        let x = range(j + 423, -147, 1347),
          y = range(j - 25, 0, 720);
        ellipse(
          x,
          y,
          range(j * 6, 21, 115),
          range(j * 18, 3, 23),
          tint(j % 3 ? '#aef2ab' : '#08364f', hash(133 - j) * 0.16),
          null,
          1,
          -0.1,
        );
      }
      for (let j = 0; j < 71; j++) {
        let x = hash(j + 221) * 1280,
          y = 703 - 83 * hash(j + 65),
          r = range(j + 173, 18, 88);
        ellipse(
          x,
          y,
          r,
          r * 0.65,
          radial(x - r * 0.33, y - r * 0.5, r, '#86b2a1', '#245469', '#0a2133'),
          null,
          1,
          j,
        );
      }
      rays(1004, -42, 2.21, '#efffd9', 0.19);
      texture(0.49);
    }),
    0,
    0,
  );
  reflection(v * 3.5, 12, 1721, 582, '#d7fff3', 0.51);
  if (v < 0.544) {
    let X = L(263, x, flight),
      Y = 274 + 136 * flight - 4 * 273 * flight * (1 - flight);
    ground(X, 419, 76 - 27 * sin(flight * PI), 24, 0.59);
    save(X, Y, flight * 7);
    ellipse(0, 0, 53, 32, radial(-19, -15, 79, '#a0ccbd', '#285965', '#092738'), ink, 2);
    line('M-27 -24 Q-8 -9 -12 29 M6 -28 Q25 1 5 31', '#c5e2c88c', 3);
    end();
  }
  if (age > 0) {
    for (let j = 0; j < 6; j++) {
      let k = clamp((age - 0.084 * j) / 1.01),
        r = 463 * k ** 0.66;
      if (r < 1) continue;
      ellipse(x, y, r, 0.27 * r, null, tint('#074862', 0.8 * (1 - k)), 8 * (1 - k));
      ellipse(x, y - 5, r, 0.27 * r, null, tint('#c5fff5', 0.87 * (1 - k)), 4 * (1 - k) + 1);
    }
    let w = E(0, 0.46, age),
      a = S(0.77, 0.311, age);
    fade(a, () => {
      // The annular sheet rolls out, then breaks at the peaks of its rim.
      for (let side of [-1, 1]) {
        let rim = trace((k, i) => {
          let b = k * PI,
            r = (73 + 115 * w) * (1 + 0.089 * sin(11 * b + age));
          let height =
            (side > 0 ? 80 : 173) + 103 * noise(11 * k, 16 + side) + 74 * noise(25 * k, 993 + side) - 97;
          return [x + r * cos(b), y + 54 * side * sin(b) - height * (4 * age * (1 - age)) * a];
        }, 135);
        const base = trace((v) => [x - 87 * cos(v * PI), y + 35 * side * sin(v * PI)], 91);
        paint([...rim, ...base], grad(0, y - 165, 0, y + 35, '#ddfffa', '#48ebf898', '#277da855'));
        line(rim, '#c5fffbcd', 3.3);
        for (let j = 1; j < 16; j++) {
          let b = (PI * j) / 16,
            z = cos(b);
          let start = [x + 74 * z, y + 27 * sin(b) * side],
            p = rim[round((135 * j) / 16)];
          let end = [p[0] + z * range(j + 1, 4, 81), p[1] - range(j + 128, 11, 129) * a];
          let stem = trace((v) => bez([start, [x + 117 * z, y - 38], p, end], v), 36);
          line(stem, '#a5eff9a1', range(j, 1.8, 6));
          dot(...end, range(j + 6, 2.5, 7), '#c5fff9');
        }
      }
    });
    for (let j = 0; j < 143; j++) {
      let k = age / range(j + 22, 0.33, 0.999);
      if (k > 1) continue;
      let dx = range(j - 861, -360, 360);
      let X = x + dx * k,
        Y = y + range(j, 8, 57) * k - 4 * k * (1 - k) * range(j * 36, 53, 294);
      let r = 1 + 4 * hash(662 - j);
      ellipse(X, Y, r, r * 1.5, '#e3fff8', '#35bcce', 1.1, k * 2);
    }
  }
  vignette(0.37);
}
function vesselForm(index, angle, x = 0, y = 0, s = 1) {
  const shapes = [
    [
      [0, 96],
      [7, 137],
      [32, 121],
      [51, 83],
      [60, 25],
    ],
    [
      [0, 109],
      [49, 144],
      [101, 117],
      [134, 73],
      [139, 64],
    ],
    [
      [0, 96],
      [53, 136],
      [154, 143],
      [238, 103],
      [252, 87],
    ],
    [
      [0, 85],
      [64, 142],
      [183, 132],
      [276, 68],
      [315, 57],
    ],
    [
      [0, 91],
      [58, 134],
      [203, 137],
      [295, 57],
      [356, 49],
    ],
    [
      [0, 82],
      [86, 132],
      [167, 136],
      [286, 60],
      [350, 51],
      [384, 68],
      [395, 68],
    ],
  ][index];
  save(x, y, 0, s);
  let [height, r] = shapes.at(-1);
  const R = (v) => {
    for (let k = 1; k < shapes.length; k++) {
      let [h, w] = shapes[k],
        [Y, X] = shapes[k - 1];
      if (v <= h) return L(X, w, S(Y, h, v));
    }
    return r;
  };
  for (let j = 0; j < height; j += 2) {
    let z = R(j) + 1.5 * noise(j * 0.36),
      f = (R(j + 2) - R(j)) * 0.65;
    rect(
      -z,
      -j - 2,
      2 * z,
      2.2,
      grad(-z, 0, z, 0, '#44201a', '#dc7c49', '#ffbe7c', '#b44e29', '#733025', '#2d1927'),
    );
    rect(
      -z,
      -j - 1,
      2 * z,
      1.3,
      tint(f > 0 ? '#51181b' : '#ffe39f', 0.11 + 0.094 * abs(f) + 0.087 * sin(j * 11 + angle)),
    );
    let a = cos(angle + j * 0.007);
    if (a > 0) rect(z * sin(angle + j * 0.007) - 2, -j - 3, 5, 3, tint('#f9bb7e', 0.32 * a));
  }
  ellipse(0, -height, r, 12, '#6d3224', '#ffd193', 3.6);
  ellipse(0, -height + 1, max(6, r - 8), 8, '#2f1820');
  end();
}
function kiln({ t, u }) {
  img(
    layer('shop', () => {
      fill(grad(0, 0, 1100, 516, '#261829', '#764032', '#251a22'));
      for (let i = 0; i < 6; i++) {
        let x = 74 + 211 * i;
        vesselForm(2 + (i % 4), i, x, 190, 0.37);
      }
      rect(0, 191, W, 23, wood(0, 193, 0, 212));
      rect(0, 216, W, 12, '#1e1316');
      for (let i = 0; i < 8; i++) {
        let x = 1056 + range(i, -32, 88),
          v = range(i * 68, -114, 174);
        seg(x, 555, x + v, 318, wood(x, 325, x + v, 634), 11);
        ellipse(x + v, 311, 13, 40, '#341c1f', '#edb574', 2, v * 0.003);
      }
      rect(0, 478, W, 246, wood(0, 412, 66, 735));
      for (let j = 0; j < 150; j++) {
        let y = hash(j) * 250 + 470;
        seg(0, y, 1280, y - 8, '#e1855a38', 1);
      }
      rect(986, 439, 176, 153, brass(976, 447, 1173, 491), 13);
      texture(0.56);
    }),
    0,
    0,
  );
  ground(626, 681, 479, 62, 0.84);
  ellipse(602, 637, 343, 59, '#36232a', ink, 3);
  rect(259, 590, 686, 49, steel(258, 592, 922, 630));
  ellipse(602, 591, 343, 63, '#876449', '#f6bc84', 4);
  for (let i = 0; i < 8; i++) ellipse(602, 591, 331 - 29 * i, 58 - 5 * i, null, '#ffebce5e', 2.2);
  for (let i = 0; i < 8; i++)
    dot(602 + 308 * cos(2.29 * t + (i * PI) / 4), 591 + 56 * sin(2.29 * t + (i * PI) / 4), 4, '#ffd489');
  ground(602, 593, 221, 41);
  let stage = [0.132, 0.279, 0.438, 0.612, 0.774].filter((v) => u >= v).length;
  vesselForm(stage, 2.29 * t, 602, 594, 1.16);
  rays(57, -40, 1.14, '#ffdb94', 0.146);
  dust(t, 62, 0.49);
  vignette(0.38);
}
function wheelLoop({ n, N }) {
  const a = (T * n) / N;
  img(
    layer('park', () => {
      fill(grad(0, 0, 97, H, '#131740', '#84297b', '#ff635d', '#ffcf80'));
      each(745, (i) => dot(hash(i + 951) * 1280, hash(-i + 22) * 409, hash(i + 78) * 1.5, '#fff7db9c'));
      glow(966, 199, 208, 214, '#ffd36e', 0.48);
      dot(966, 199, 78, '#ffebae');
      ridge(428, 166, 6, 222, '#ab4758');
      skyline(503, 1);
      skyline(551, 2);
      rect(0, 546, W, 172, grad(0, 548, 0, H, '#932b62', '#391a56', '#101737'));
      texture(0.34);
    }),
    0,
    0,
  );
  for (let j = 0; j < 625; j++) {
    let y = hash(j + 178),
      x = hash(j - 69) * 1280;
    let k = 0.5 + 0.5 * sin(a * 2 + j);
    rect(
      x + 14 * sin(j + 3 * a),
      552 + 169 * y,
      5 + 23 * hash(75 + j),
      1 + 2 * y,
      tint(j % 2 ? '#ff9a66' : '#f079bb', k * 0.79),
    );
  }
  const x = 550,
    y = 303,
    R = 247;
  for (let h of [-1, 1]) {
    seg(x, y, x + h * 183, 581, ink, 29);
    seg(x, y, x + h * 183, 581, '#a75c84', 6);
  }
  save(x, y, a);
  for (let r of [231, 244, 257]) dot(0, 0, r, null, ink, r === 244 ? 12 : 4);
  for (let j = 0; j < 36; j++) {
    let b = (j * T) / 36;
    seg(0, 0, R * cos(b), R * sin(b), ink, j % 6 ? 2.5 : 9);
    let z = 244;
    line(
      [
        222 * cos(b - 0.174),
        222 * sin(b - 0.174),
        z * cos(b),
        z * sin(b),
        222 * cos(b + 0.174),
        222 * sin(b + 0.174),
      ],
      ink,
      3,
    );
    for (let h = 0; h < 3; h++) {
      let r = b + (h * T) / 108,
        k = 0.4 + 0.57 * abs(cos(j * 1.45 + 3 * a));
      glow(z * cos(r), z * sin(r), 15, 15, lemon, k);
      dot(z * cos(r), z * sin(r), 4, pale);
    }
  }
  end();
  dot(x, y, 42, red, ink, 7);
  for (let i = 0; i < 6; i++) {
    let b = a + (i * PI) / 3;
    let X = x + R * cos(b),
      Y = y + R * sin(b);
    save(X, Y);
    dot(0, 0, 7, ink);
    seg(0, 0, 0, 17, ink, 5);
    let c = [red, aqua, lemon][i % 3];
    rect(-41, 13, 82, 63, c, 14, ink, 5);
    rect(-35, 22, 70, 27, '#ffd886', 8, ink, 3);
    seg(0, 23, 0, 48, ink, 3);
    rect(-46, 10, 92, 12, c, 5, ink, 3);
    glow(0, 40, 77, 45, '#ffd07a', 0.3 + 0.18 * sin(a * 3 + i));
    end();
  }
  glow(x, y, 68, 68, lemon, 0.74);
  flick(x, y, 29, pale, a);
  for (let j = 0; j < 11; j++) {
    let x = 112 * j + 55;
    rect(x - 43, 575, 87, 42, '#18213c');
    paint([x - 53, 579, x, 527, x + 53, 579], j % 2 ? '#d53d55' : '#44528e', ink, 3);
    for (let q = -2; q <= 2; q++)
      rect(x + q * 15 - 5, 587, 10, 18, mix('#e97657', pale, 0.5 + 0.5 * sin(iAngle(j, q, a))));
  }
  rect(0, 614, W, 13, ink);
  vignette(0.35);
}
function iAngle(j, q, a) {
  return j * 0.68 + q * 0.31 + 2 * a;
}
function chime({ n, t, u, signal }) {
  let level = signal.energy[n];
  if (n < 42) {
    greenhouse(t);
    glow(881, 171, 162, 143, '#fffdb2', level * 0.28);
  } else if (n < 81) {
    fill('#172136');
    for (let j = 0; j < 18; j++) rect(j * 80, 0, 71, 720, wood(j * 80, 0, j * 80 + 71, 40));
    dial(635, 357, 314, t + level * 0.008);
    glow(426, 197, 232, 65, '#ffdd97', 0.12 + level * 0.31, -0.74);
    rays(44, -13, 0.84, pale, 0.15);
  } else cape(t, true);
  vignette(0.31);
}
Object.assign(module.exports, {
  79: sampling,
  80: pebble,
  81: kiln,
  82: wheelLoop,
  83: chime,
  ball,
  vesselForm,
});
