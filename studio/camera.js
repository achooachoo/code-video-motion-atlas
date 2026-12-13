'use strict';
const {
  sin,
  cos,
  PI,
  abs,
  max,
  exp,
  T,
  W,
  H,
  L,
  S,
  rem,
  hash,
  range,
  fb,
  trace,
  mix,
  layer,
  save,
  end,
  fade,
  mode,
  blurred,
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
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { lens, world, plus, rotation } = require('./space');
const { brass, plate, reflection, dust, rays, bird, ground, lamp, flick } = require('./art');
const { city } = require('./cuts');
const ink = '#081425',
  gold = '#ffd17a',
  light = '#fff2c6',
  red = '#e63d21';
function colonnade(cam) {
  const { xy, view } = cam;
  fill(grad(0, 0, 0, H, '#0f1422', '#695035', '#151d28'));
  // The back window, flags in the floor, and the capitals have distinct world depths.
  let [x, y, , k] = view([0, 0, 4.9]);
  save(x, y, 0, k / 109);
  const portal = 'M-163 125 L-163 -96 A163 163 0 0 1 163 -96 L163 125Z';
  paint(portal, '#d8a969', '#100f1b', 56);
  line(portal, '#966036', 19);
  save();
  clip(portal);
  rect(-192, -289, 384, 529, grad(0, -265, 0, 145, '#133e68', '#53a2aa', '#ffdea1', '#cf7137'));
  dot(-77, -81, 43, light);
  for (let j = 0; j < 4; j++) {
    let q = trace(
      (v) => [-190 + 380 * v, -15 + j * 45 + 36 * sin(v * 5 + j) + 63 * (fb(v * 4, j * 13) - 0.5)],
      84,
    );
    paint([...q, [188, 188], [-195, 188]], ['#457289', '#324359', '#14344b', '#151d2f'][j]);
  }
  for (let i = -3; i < 4; i++) {
    seg(i * 47, -239, i * 47, 144, '#282434', 7);
    seg(-161, i * 51, 165, i * 51, '#362739', 6);
  }
  for (let i = 0; i < 11; i++)
    seg(0, -108, 193 * cos((PI * i) / 10 + PI), -108 + 193 * sin((PI * i) / 10 + PI), '#212030', 6);
  dot(0, -106, 28, brass(-16, -133, 16, -81));
  end();
  end();
  let fy = xy([0, -0.98, 4.9])[1];
  rect(0, fy, W, H - fy, grad(0, fy, 0, H, '#c69562', '#422d34', '#111827'));
  const tile = (x, z) => xy([x, -0.98, z]);
  for (let j = 9; j >= -4; j--)
    for (let i = -8; i < 8; i++) {
      let X = i * 0.6,
        Z = j * 0.514;
      if (view([0, 0, Z])[2] < 0.061) continue;
      let q = [tile(X, Z), tile(X + 0.6, Z), tile(X + 0.6, Z + 0.514), tile(X, Z + 0.514)];
      paint(q, rem(j + i, 2) ? '#1e202c' : '#524347', '#897054', 1.35);
    }
  for (let h of [-1, 1]) {
    let a = tile(0.67 * h, -1.59),
      b = tile(0.67 * h, 4.9);
    seg(...a, ...b, '#de9d52', 3);
  }
  mode('screen', () => glow(585, fy, 701, 166, '#ffc66f', 0.53));
  for (let z of [4.3, 3.03, 1.7, 0.41, -0.82, -1.74]) {
    let [, Y, D, w] = view([0, 0, z]);
    if (D < 0.06) continue;
    for (let h of [-1, 1]) {
      let x = 640 + h * 1.18 * w;
      if (x < -0.36 * w || x > 1280 + 0.36 * w) continue;
      save(x, Y, 0, w / 150);
      const stone = grad(-32, 0, 32, 0, '#181824', '#634432', '#c39155', '#6b4834', '#181423', '#544039');
      rect(-31, -411, 62, 561, stone);
      for (let j = 0; j < 7; j++) {
        let a = (PI * j) / 6;
        seg(27 * cos(a), -382, 27 * cos(a), 110, '#ffda8e5c', 1.4);
      }
      for (let i = 0; i < 3; i++) {
        let r = 36 + 4 * i;
        rect(-r, 105 + 14 * i, 2 * r, 13, stone, 1, '#100f19', 1.1);
        rect(-r, -196 - 9 * i, 2 * r, 9, stone, 1, '#100f19', 1);
      }
      rect(-44, -193, 88, 6, '#fdcc79');
      end();
    }
  }
  rays(x - (70 * k) / 109, y - (194 * k) / 109, 1.13, '#ffcf82', 0.126);
}
function orrery(cam, t) {
  const { scale: k } = cam;
  save(640, 320, 0, k);
  const c = grad(-0.5, 0, 0.5, 0, '#1d151d', '#565461', '#24202a', '#0f1522');
  rect(-0.44, 0.723, 0.88, 0.295, c);
  for (let j = 0; j < 6; j++) {
    let x = -0.4 + 0.142 * j;
    seg(x, 0.746, x + 0.086, 0.96, '#ffffff2d', 0.0026);
  }
  rect(-0.49, 0.737, 0.98, 0.028, '#a16a32');
  ellipse(0, 0.717, 0.491, 0.07, '#583b28', gold, 0.005);
  ellipse(0, 0.711, 0.36, 0.047, '#170f19');
  paint(
    'M-0.093 0.35 L0.093 0.35 Q0.063 0.665 0.286 0.68 L0.28 0.72 L-0.28 0.72 L-0.286 0.68 Q-0.063 0.665 -0.093 0.35Z',
    brass(-0.11, 0, 0.12, 0),
  );
  ellipse(0, 0.692, 0.281, 0.025, brass(-0.26, 0, 0.32, 0));
  end();
  const g = world(cam);
  const ring = (r, rot, thick, ticks = 0) => {
    const pt = (v, R = r) => rot([R * cos(v), R * sin(v), 0]);
    const steps = 144;
    for (let j = 0; j < steps; j++) {
      let a = (j * T) / steps,
        b = ((j + 1) * T) / steps;
      let p = pt(a),
        q = pt(b);
      let m = 0.41 + 0.23 * sin(3 * a + p[2] * 6) + 0.22 * sin(2 * a + 0.9);
      let tint = mix('#944517', '#ffdc84', m);
      g.rod(p, q, thick + 0.006, '#884615');
      g.rod(p, q, thick, tint, null, -0.032);
      g.rod(pt(a, r + 0.005), pt(b, r + 0.005), 0.0052, light, null, -0.043);
      if (ticks && !(j % (steps / ticks)))
        g.rod(pt(a, r), pt(a, r - (j % 12 ? 0.026 : 0.055)), 0.0066, gold, null, -0.007);
    }
  };
  ring(0.624, rotation(0.02, 0.04, -0.3), 0.031, 72);
  ring(0.571, rotation(0.35, 0.96, -0.48), 0.037, 48);
  ring(0.57, rotation(-0.477, -0.96, -0.44), 0.028);
  ring(0.601, rotation(1.271, 0.05, -0.43), 0.035, 72);
  ring(0.55, rotation(0.97, -0.48, 0.74), 0.018);
  const axis = rotation(0.04, 0, 0.489);
  g.rod(axis([0, -0.71, 0]), axis([0, 0.71, 0]), 0.016, '#bd732c', '#57331b');
  for (let h of [-0.73, 0.73]) g.sphere(axis([0, h, 0]), 0.042, gold);
  g.sphere([0, 0, 0], 0.222, '#f4ac36');
  g.sphere([0.288, 0.3, -0.22], 0.048, '#45c9d2');
  g.draw();
  glow(640 - k * 0.094, 320 - k * 0.081, k * 0.29, k * 0.25, '#ffca48', 0.58);
  for (let i = 0; i < 4; i++) {
    let a = i * 2.91 - 0.95 + sin(t * 0.6) * 0.156,
      x = 640 + k * 0.619 * cos(a),
      y = 320 + k * 0.619 * sin(a);
    let q = 0.5 + 0.48 * cos(3 * t + i);
    glow(x, y, 24, 22, '#ffe897', q);
    flick(x, y, 5 + q * 13, '#fff3bf', a);
  }
}
function gallery({ id, t, u }) {
  const k = id === 84 ? S(0.045, 0.451, u) - S(0.539, 0.974, u) : S(0.11, 0.86, u);
  let d = id === 85 ? 3 : 3 - k;
  let mm = id === 84 ? 43 : id === 85 ? 35 + 25 * k : 48 - 16 * k;
  const cam = lens(d, mm * 18.6, 0, 0, 640, 320);
  colonnade(cam);
  orrery(cam, t);
  dust(t, 89, 0.45);
  vignette(0.52);
  texture(0.21);
}
function island({ u, t }) {
  fill(grad(192, 0, 709, H, '#0c2950', '#2e798e', '#86cdb8'));
  glow(503, 257, 947, 482, '#e0ffb9', 0.41);
  const q = S(0.043, 0.948, u),
    theta = L(-0.94, 2.55, q);
  const cam = lens(7.12, 1096, theta, 0.296, 640, 325);
  const g = world(cam),
    h = -0.77;
  ground(652, 659, 447, 60, 0.69);
  // Quayside plinth and rim.
  g.drum(0, -1.28, 0, 2.14, 2.22, 0.166, '#093348', 84, false);
  g.drum(0, -1.114, 0, 2.22, 2.23, 0.083, '#e3ab4d', 84, false);
  g.drum(0, -1.032, 0, 2.23, 2.07, 0.16, '#14425a', 84, false);
  g.drum(0, -0.873, 0, 2.07, 2.02, 0.1, '#587132', 84, false);
  g.draw();
  const shore = trace((v) => cam.xy([2.02 * cos(T * v), h, 2.02 * sin(T * v)]), 84);
  paint(shore, grad(342, 420, 795, 596, '#bfd679', '#6e9f58'));
  save();
  clip(shore);
  for (let [x, z, w, k] of [
    [0, 0, 0.46, 1.53],
    [1.08, 0.21, 0.57, 0.74],
    [-1.09, 0.05, 0.48, 0.57],
  ]) {
    let pts = trace(
      (v) =>
        cam.xy([
          x + w * cos(T * v) + k * (1 + cos(T * v)) * 0.337,
          h,
          z + w * sin(T * v) + k * 0.263 * (1 + cos(T * v)),
        ]),
      60,
    );
    paint(pts, '#28483a7c');
  }
  end();
  // Battered lighthouse, stripes, lamp room.
  for (let i = 0; i < 4; i++) {
    let R = i * 0.042;
    g.drum(0, h + 0.448 * i, 0, 0.462 - R, 0.422 - R, 0.451, i % 2 ? '#d33122' : '#f4efd4', 48, false);
  }
  g.drum(0, 1.013, 0, 0.46, 0.49, 0.105, ink, 44, '#231d23');
  g.drum(0, 1.119, 0, 0.29, 0.29, 0.297, '#ffcc4d', 18, false);
  g.drum(0, 1.416, 0, 0.415, 0.058, 0.267, '#e94d32', 16);
  g.sphere([0, 1.72, 0], 0.065, '#edb14b');
  for (let j = 0; j < 12; j++) {
    let a = (T * j) / 12,
      p = [0.299 * sin(a), 1.12, 0.299 * cos(a)];
    g.rod(p, plus(p, [0, 0.31, 0]), 0.02, ink);
  }
  for (let j = 0; j < 5; j++) {
    let a = 0.44 + 0.89 * j,
      r = 0.454 - j * 0.031,
      y = -0.53 + 0.331 * j;
    if (cos(a - theta) > 0.243)
      g.rod([r * sin(a), y, -r * cos(a)], [r * sin(a), y + 0.106, -r * cos(a)], 0.055, ink, null, -0.041);
  }
  // A keeper's cottage at the side of the lamp.
  let x = 1.08,
    z = 0.21,
    y = h + 0.315;
  g.box([x, y, z], [0.767, 0.64, 0.928], '#fbe3ab');
  const camX = sin(theta) * 6.7,
    camZ = -cos(theta) * 6.7;
  for (let s of [-1, 1]) {
    let a = [x - 0.383, y + 0.319, z + s * 0.464],
      b = [x + 0.383, y + 0.319, z + s * 0.464],
      c = [x, y + 0.634, z + s * 0.464];
    if ((camZ - z) * s > 0.464) g.face([a, b, c], '#ffd492', null, 0.6, -0.025);
    let xx = x + 0.441 * s;
    g.face(
      [
        [xx, y + 0.279, z - 0.56],
        [xx, y + 0.279, z + 0.56],
        [x, y + 0.678, z + 0.56],
        [x, y + 0.678, z - 0.56],
      ],
      s > 0 ? '#ab2824' : '#f25324',
    );
    if ((camZ - z) * s > 0.464)
      g.face(
        [
          [x - 0.11, h, z + s * 0.477],
          [x + 0.115, h, z + s * 0.477],
          [x + 0.115, y + 0.095, z + s * 0.477],
          [x - 0.11, y + 0.095, z + s * 0.477],
        ],
        ink,
        null,
        1,
        -0.14,
      );
    for (let j of [-1, 1]) {
      let c = x + s * 0.39;
      if ((camX - x) * s > 0.387)
        g.face(
          [
            [c, y - 0.106, z + j * 0.208 - 0.098],
            [c, y + 0.106, z + j * 0.208 - 0.098],
            [c, y + 0.106, z + j * 0.208 + 0.098],
            [c, y - 0.106, z + j * 0.208 + 0.098],
          ],
          '#10454f',
          light,
          2,
          -0.09,
        );
    }
  }
  const rail = (a, r, y) => [r * cos(a), y, r * sin(a)];
  for (let j = 0; j < 34; j++) {
    let a = (j * T) / 34,
      b = a + T / 34;
    g.rod(rail(a, 1.981, h), rail(a, 1.981, h + 0.19), 0.021, ink);
    g.rod(rail(a, 1.981, h + 0.19), rail(b, 1.981, h + 0.19), 0.024, '#233342');
    if (j % 11 === 4) {
      let o = rail(a, 1.71, h);
      g.rod(o, plus(o, [0, 0.75, 0]), 0.053, ink);
      g.sphere(plus(o, [0, 0.81, 0]), 0.096, '#ffd159');
      g.sphere(plus(o, [0, 0.93, 0]), 0.043, ink);
    }
  }
  for (let j = 0; j < 9; j++) {
    let x = -1.23 + 0.39 * hash(j),
      z = -0.67 + j * 0.186;
    let hgt = range(j + 88, 0.4, 1.04);
    g.drum(x, h, z, 0.16, 0.016, hgt, '#116047', 7);
    g.drum(x, h + 0.22, z, 0.15, 0.011, hgt * 0.813, '#176b43', 7);
  }
  g.draw();
  let l = cam.xy([0, 1.236, 0]);
  glow(...l, 94, 68, '#ffcd5f', 0.71);
  dust(t, 41, 0.35);
  vignette(0.28);
  texture(0.27);
}
module.exports = {
  84: gallery,
  85: gallery,
  86: gallery,
  87: island,
  gallery,
  island,
  colonnade,
  orrery,
};

function spruce(x, y, h, shade, key) {
  save(x, y, 0, h / 300);
  rect(-4, -264, 8, 288, shade);
  for (let i = 0; i < 19; i++) {
    let a = i / 19,
      r = 7 + 63 * a,
      b = -284 + 13 * i;
    for (let k of [-1, 1]) {
      save(0, b, 0, k, 1);
      const w = r * range(i + key + 4 * k, 0.75, 1.36);
      paint(
        [
          [0, -15],
          [w * 0.5, 3],
          [w, 28],
          [w * 0.414, 20],
          [3, 22],
        ],
        shade,
      );
      for (let j = 1; j < 11; j++) {
        let x = (w * j) / 11,
          y = (23 * x) / w;
        paint(
          [
            [x - 4, y],
            [x + 7, y + 3],
            [x + 16, y + range(i * 4 + j + key, 12, 24)],
            [x + 3, y + 9],
            [x - 7, y + 17],
          ],
          shade,
        );
      }
      if (k > 0) line([2, -7, w * 0.7, 16, w, 26], '#f6a95078', 1.55);
      end();
    }
  }
  end();
}
function parallax({ u, t, assets }) {
  const k = S(0.062, 0.961, u);
  plate(assets.lake, 1.108, 47 - 108 * k, 0);
  reflection(t, 458, 1174, 614, '#7fe9de', 0.22);
  for (let j = 0; j < 6; j++)
    bird(349 + j * 49 + 66 * t, 297 - 46 * sin(t * 0.55 + j), 0.66 + hash(j) * 0.49, 4 * t + j * 0.61);
  for (let i = 0; i < 2; i++) {
    img(
      layer(
        'canopy' + i,
        () => {
          let w = i ? 2080 : 1690,
            n = i ? 11 : 34;
          for (let j = 0; j < n; j++) {
            let h = range(j + 357, 83, 223) + i * 139;
            let x = (w * j) / (n - 1) + 21 * cos(j);
            if (abs(x - 874) < 320) h *= 0.42;
            spruce(x, 744 - i * 18, h, i ? '#071924' : '#132f32', j + 19);
          }
        },
        i ? 2080 : 1690,
        H,
      ),
      -38 - k * (i ? 648 : 284),
      0,
    );
  }
  for (let j = 0; j < 49; j++) {
    let x = rem(j * 83 - 978 * k, 2343) - 161,
      y = 605 + 71 * sin(j * 17.65);
    save(x, y, -0.12 + 0.32 * sin(j + t * 0.9));
    line('M0 0 Q-4 76 21 191', ink, 4);
    ellipse(0, 0, 6, 46, grad(-6, 0, 6, 0, '#d69341', '#512d20', '#081629'));
    end();
  }
  rays(154, -131, 1.113, '#f8c578', 0.096);
  dust(t, 47, 0.41);
  vignette(0.42);
}
function farOffice() {
  city(0);
  rect(501, 270, 670, 352, '#d2a878');
  for (let i = 0; i < 7; i++) rect(502, 284 + 46 * i, 665, 3, '#996147');
  rect(636, 348, 403, 249, ink);
  for (let j = 0; j < 5; j++)
    rect(657 + 73 * j, 368, 51, 206, grad(0, 328, 0, 584, '#1d4556', '#2b272e', '#f4b94d'));
  for (let x of [525, 597, 1053, 1124]) {
    rect(x, 279, 43, 315, grad(x, 0, x + 43, 0, '#ac7654', '#fff2bb', '#a06c53'));
    rect(x - 7, 557, 58, 28, '#ffe3a8');
  }
  paint([432, 269, 832, 76, 1251, 269], red, ink, 8);
  paint([484, 255, 833, 100, 1201, 255], paleGold(), ink, 3);
  rect(464, 257, 761, 93, ink, 3, '#f7b75b', 3);
  center('POST OFFICE', 840, 305, 67, light, 'serif', 700);
  for (let i = 0; i < 4; i++) rect(483 - i * 18, 585 + 17 * i, 695 + 38 * i, 17, paleGold(), 0, ink, 2);
  lamp(1209, 611, 1.71);
  texture(0.33);
}
function paleGold() {
  return grad(436, 195, 1011, 566, '#e4b272', '#fff5cf', '#bc7958');
}
function mail() {
  const x = 312,
    y = 405;
  ground(x - 9, 691, 319, 37, 0.98);
  save(x, y);
  const finish = grad(-177, -75, 176, -20, '#45101d', '#bd2025', '#ff5336', '#d5221b', '#5a1021');
  rect(-95, 44, 190, 286, finish);
  rect(-137, 267, 274, 48, finish, 12, ink, 6);
  rect(-173, -187, 344, 375, finish, 17, ink, 6);
  paint('M-179 -177 C-173 -338 171 -338 180 -177Z', finish, ink, 6);
  rect(-190, -196, 380, 36, finish, 11, ink, 5);
  for (let v of [-182, 150]) rect(-165, v, 333, 9, brass(-167, 0, 168, 0));
  rect(-123, -127, 246, 69, '#701d17', 10, '#ffb276', 4);
  rect(-108, -111, 217, 32, '#11111b', 5);
  rect(-128, -142, 255, 26, finish, 6, '#511021', 3);
  rect(-105, -7, 210, 117, brass(-125, -6, 99, 138), 9, ink, 3);
  center('POST', 1, 57, 47, ink, 'serif', 800);
  for (let x of [-91, 91]) for (let y of [8, 95]) dot(x, y, 4, ink);
  end();
}
function rack({ t, u }) {
  const k = S(0.255, 0.769, u);
  const bg = layer('office', farOffice),
    fg = layer('pillar', mail);
  img(bg, 0, 0);
  blurred(13 * (1 - k), () => img(bg, -2, -2, W + 4, H + 4));
  fade(0.81 - 0.26 * k, () => glow(1193, 217, 92, 213, '#ffc371', 0.38));
  blurred(k * 16, () => img(fg, 0, 0));
  for (let j = 0; j < 8; j++)
    glow(1193 + 27 * sin(j + t * 0.29), 184 + j * 11, 42, 38, '#fdd58c', 0.083 * (1 - k));
  vignette(0.36);
}
function press({ src, t, n, u }) {
  let age = n - 60,
    w = max(0, age),
    hit = age < 0 ? 0 : exp(-age * 0.158);
  const x = 1.9 * sin(t * 4.8) + 4.9 * hit * cos(3 * age),
    y = 1.5 * sin(t * 2.8) + 12 * hit * cos(1.8 * age);
  save(640 + x, 360 + y, 0.005 * hit * sin(1.79 * age), 1.032);
  save(-640, -360);
  img(src, 80, 0, 1120, 630, 0, 0, W, H);
  let swing = 0.053 + 0.019 * sin(t * 4) + 0.225 * exp(-0.054 * w) * sin(0.57 * w);
  save(1043, 64, swing);
  seg(0, 0, 0, 287, '#16151e', 5);
  seg(2, 0, 2, 287, '#f4c78d', 1.4);
  paint([0, 334, -18, 286, 0, 273, 18, 286], brass(-14, 280, 24, 334), ink, 2);
  end();
  dust(t, 89, 0.47);
  mode('screen', () => {
    glow(604, 628, 277, 49, '#ff7520', 0.83 * hit);
    glow(611, 634, 120, 70, '#ffda37', 0.63 * hit);
    if (age >= 0)
      for (let j = 0; j < 113; j++) {
        let f = (age - hash(72 + j) * 2) / range(470 + j, 8, 29);
        if (f <= 0 || f >= 1) continue;
        let s = j % 2 ? 1 : -1,
          dx = range(j, -64, 343);
        let X = 600 + s * (135 + f * dx),
          Y = 630 - 4 * f * (1 - f) * range(j * 3, 16, 196) + 54 * f;
        let a = (f - 0.5) * 2.7 * s;
        save(X, Y, a, 1, 1, 1 - f);
        rect(-6, -2, 12, 4, j % 2 ? '#fc8d38' : '#fff6bc', 1);
        end();
        if (j % 3 === 0) glow(X, Y, 20, 9, '#ff8b36', 0.58 * (1 - f), a);
      }
  });
  end();
  end();
  vignette(0.37);
}
Object.assign(module.exports, { 88: parallax, 89: rack, 90: press, spruce, mail });
