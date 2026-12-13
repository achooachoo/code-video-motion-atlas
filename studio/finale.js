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
  pow,
  exp,
  round,
  T,
  W,
  H,
  clamp,
  L,
  sm,
  S,
  pulse,
  hash,
  range,
  trace,
  tint,
  off,
  layer,
  save,
  end,
  mode,
  shadow,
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
const { dust, rays, ground, brass, flick, steel } = require('./art');
const { get, raster, rnd, value } = require('./pixel');
const { lens, world } = require('./space');
const ink = '#091932',
  cream = '#fff2cb',
  gold = '#ffd450',
  aqua = '#4af2ec',
  coral = '#ff582b';
let foil;
function membrane() {
  if (foil) return foil;
  const w = 1136,
    h = 484;
  const mask = off(w, h, () => {
    // One continuous film around each counter. The seam remains stationary.
    for (let x of [20, 797]) {
      save(x, 47);
      paint(
        'M0 355 L0 47Q0 0 42 0L179 0C369 0 376 269 194 269L122 269L122 359Q122 399 63 399Q0 400 0 355Z',
        '#ffffff',
      );
      mode('destination-out', () =>
        paint('M120 100L171 100C225 100 227 173 172 173L120 173Z', '#ffffff'),
      );
      end();
    }
    ellipse(558, 243, 188, 209, '#fff');
    mode('destination-out', () => ellipse(558, 243, 73, 103, '#fff'));
  });
  const rgba = get(mask),
    W = w / 2,
    H = h / 2,
    n = W * H;
  let z = new Float32Array(n),
    dist = new Float32Array(n),
    active = [];
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      let i = y * W + x;
      if (rgba[4 * (2 * y * w + x * 2) + 3] > 120) {
        dist[i] = 1024;
        active.push(i);
      }
    }
  for (let k = 0; k < 2; k++) {
    let sign = k ? -1 : 1,
      dx = -sign,
      dy = -W * sign;
    for (let j = 0; j < active.length; j++) {
      let i = active[k ? active.length - j - 1 : j];
      dist[i] = min(
        dist[i],
        dist[i + dx] + 1,
        dist[i + dy] + 1,
        dist[i + dy + dx] + 1.414,
        dist[i + dy - dx] + 1.414,
      );
    }
  }
  // Successive over-relaxation on a grid with Dirichlet boundaries.
  for (let n = 0; n < 194; n++)
    for (let j = 0; j < active.length; j++) {
      let i = active[j];
      z[i] += 1.88 * ((1 + z[i - 1] + z[i + 1] + z[i - W] + z[i + W]) * 0.25 - z[i]);
    }
  let heights = new Float32Array(w * h),
    seam = new Float32Array(w * h);
  for (let y = 2; y < h - 3; y++)
    for (let x = 2; x < w - 3; x++) {
      let i = y * w + x,
        o = (y >> 1) * W + (x >> 1),
        v = (x % 2) * 0.5,
        f = (y % 2) * 0.5;
      let interpolate = (a) => L(L(a[o], a[o + 1], v), L(a[o + W], a[o + W + 1], v), f);
      let d = interpolate(dist);
      seam[i] = d;
      let d0 = sqrt(max(0, interpolate(z)));
      heights[i] =
        d0 * 3.75 +
        S(8, 1, d) * (0.74 * sin(x * 0.47 + y * 0.061) + 0.76 * cos(y * 0.57 + x * 0.244)) +
        0.41 * value(x * 0.111, y * 0.14, 236);
    }
  foil = { heights, seam, w, h, rgba };
  return foil;
}
function balloon({ u, t }) {
  let { heights: Z, seam, w, h, rgba } = membrane();
  let pressure = [0, 1, 2].map(
    (j) =>
      0.032 +
      0.96 * S(0.092 + j * 0.121, 0.518 + j * 0.109, u) +
      0.14 * pulse(0.555 + j * 0.113, 0.063, u),
  );
  fill(grad(0, 0, 640, 772, '#182453', '#523788', '#e2849a'));
  glow(618, 424, 820, 445, '#ffbd85', 0.44);
  let buoyancy = pressure[2] * sin(t * 2) * 6;
  ground(644, 600 + 12 * pressure[1], 554, 75, 0.49);
  let p = raster('pop', w, h, (d) => {
    for (let y = 2; y < h - 2; y++)
      for (let x = 2; x < w - 2; x++) {
        let j = y * w + x,
          i = j * 4;
        if (!rgba[i + 3]) continue;
        let c = x < 348 ? 0 : x < 760 ? 1 : 2;
        let k = pressure[c],
          s = seam[j];
        let nx = (Z[j - 2] - Z[j + 2]) * 0.25 * k,
          ny = (Z[j - w * 2] - Z[j + w * 2]) * 0.25 * k;
        let az = 1 / sqrt(1 + nx * nx + ny * ny),
          X = nx * az,
          Y = ny * az;
        let light = clamp(0.18 + 0.6 * az - 0.33 * X - 0.96 * Y);
        let ridge = pulse(s - 1.33, 0.51);
        let seamLight = s < 2.6 ? 0.48 + 0.26 * cos(0.62 * x - 0.39 * y) : 1;
        let a =
          0.91 * pulse(Y + 0.487 - 0.06 * sin(t), 0.122) * S(0.8, 0.66, abs(X + 0.056)) +
          0.45 * pulse(Y - 0.573, 0.075);
        let spec = 0.66 * pulse(X + 0.66 + 0.06 * cos(t), 0.101) * S(0.27, 0.068, abs(Y + 0.13));
        let curve = 1.36 * pulse(X + 0.436 + 0.09 * cos(t * 2), 0.182) * pulse(Y + 0.463, 0.173);
        let sheen = (a + spec + curve) * k + 0.36 * ridge;
        let col = seamLight * (0.21 + 0.77 * light + 0.47 * (1 - az));
        d[i] = [237, 255, 242][c] * col + 134 * sheen;
        d[i + 1] = [26, 113, 37][c] * col + 226 * sheen + 19 * light;
        d[i + 2] = [91, 22, 105][c] * col + 249 * sheen + 52 * max(0, Y);
        d[i + 3] = rgba[i + 3];
      }
  });
  save(72, 80 + buoyancy);
  shadow('#1b082e88', 11 + 24 * pressure[1], 4 + 15 * pressure[1], 9 + 32 * pressure[1]);
  img(p, 0, 0);
  end();
  for (let i = 0; i < 29; i++) {
    let b = hash(i + 823),
      s = range(i + 31, 6, 22),
      life = u - 0.58 - b * 0.38;
    if (life <= 0) continue;
    let y = 429 + range(i - 479, -430, 278) - life * 331;
    let x = range(i + 781, 26, 1250);
    if (x > 121 && x < 1155 && y > 113 && y < 566) continue;
    save(x, y, t + i, 1, 1, S(0, 0.081, life));
    flick(0, 0, s, i % 2 ? cream : gold);
    end();
  }
  texture(0.32);
  vignette(0.39);
}
function vortices(t) {
  let result = [];
  for (let j = -9; j < 15; j++) {
    let age = t - 0.654 * j;
    if (age <= 0 || age > 4.88) continue;
    let dir = j % 2 === 0 ? 1 : -1;
    let x = 56 + age * 227,
      y = dir * (44 + 9 * S(0.08, 0.86, age));
    let radius = 78 + 10 * S(0.5, 2.5, age);
    let strength = -dir * 5.46 * S(0.027, 0.881, age) * (1 - 0.391 * S(2.1, 4.26, age));
    result.push({ x, y, radius, strength, dir });
  }
  return result;
}
function street({ t, u }) {
  // An explanatory wake model: invert the smooth, opposite rotations in
  // material coordinates, then sample dye along an analytic streamfunction.
  let rings = vortices(t);
  let wake = raster('flow', 1536, 864, (b, w, h) => {
    for (let x = 0; x < w; x++) {
      let xx = x / 1.2 - 286,
        local = rings;
      for (let y = 0; y < h; y++) {
        let X = xx,
          Y = y / 1.2 - 360;
        let r2 = X * X + Y * Y;
        if (r2 < 71 * 71) continue;
        let mix = S(2, 148, X);
        for (let k = 0; k < local.length; k++) {
          let f = local[k],
            p = X - f.x,
            q = Y - f.y;
          let dist = (p * p + q * q) / (f.radius * f.radius);
          if (dist > 3.96) continue;
          let a = f.strength * exp(-dist) * mix * S(3.96, 1.72, dist),
            c = cos(a),
            s = sin(a);
          X = f.x + c * p - s * q;
          Y = f.y + s * p + c * q;
        }
        let m = sqrt(r2) - 71;
        let psi = Y * (1 - (71 * 71) / r2);
        let decay = 1 - 0.45 * S(380, 1172, xx);
        let a = abs(psi),
          f = sin(psi * 0.51 + 0.117 * cos(0.04 * X - 0.34 * t)),
          core = pulse(a - 31, 30);
        let v = max(0, f) ** 2;
        let intensity =
          (0.26 + 0.93 * v + 0.14 * sin(X * 0.031 - t * 7.55 + psi * 0.26)) * exp(-a * 0.0082);
        let strand = 0.61 * pulse(a - 23, 5) + 0.52 * pulse(a - 8, 3.7);
        let dye = (intensity + strand + 0.49 * core) * decay;
        let foam =
          0.45 * pow(max(0, cos((X - t * 241) * 0.121 + psi * 0.56)), 9) * dye + 0.28 * pulse(m, 14);
        let i = (x + y * w) * 4,
          warm = S(-3, 3, psi);
        b[i] = 4 + dye * (18 + 187 * warm) + foam * 204;
        b[i + 1] = 12 + dye * (151 - 70 * warm) + foam * 226;
        b[i + 2] = 29 + dye * (156 - 136 * warm) + foam * 205;
        b[i + 3] = 255;
      }
    }
  });
  fill(ink);
  img(wake, 0, 0, W, H);
  dot(286, 360, 75, radial(263, 332, 112, '#edfaf6', '#7eacb8', '#395366', '#111628'), '#cef8ff', 4);
  dot(286, 360, 64, null, '#577485', 2);
  glow(220, 320, 62, 33, iceBlue, 0.43);
  texture(0.29);
  vignette(0.47);
}
const iceBlue = '#86e4ed';
module.exports = { 196: balloon, 197: street, membrane, vortices };

const modes = [
  [4, 2, -1],
  [5, 3, 1],
];
function modeShape(x, y, which) {
  let [m, n, s] = modes[which];
  let a = m * PI,
    b = n * PI;
  let ax = cos(a * x),
    ay = cos(a * y),
    bx = cos(b * x),
    by = cos(b * y);
  let f = ax * by + s * ay * bx;
  let dx = -a * sin(a * x) * by - s * b * sin(b * x) * ay;
  let dy = -b * ax * sin(b * y) - s * a * sin(a * y) * bx;
  return [f, dx, dy];
}
function toneAt(signal, frame) {
  let a = [162, 245].map((f) => {
    let k = 2 * cos((T * f) / signal.rate),
      p = 0,
      q = 0;
    for (let j = 0; j < 1000; j++) {
      let v = k * p - q + (signal.wave[frame * 1000 + j] || 0);
      q = p;
      p = v;
    }
    return p * p + q * q - k * p * q;
  });
  return a[1] > a[0] ? 1 : 0;
}
let snapshots;
function nodalSand(signal, N) {
  if (snapshots) return snapshots;
  let count = 11062,
    p = new Float32Array(count * 2),
    frames = [];
  for (let i = 0; i < p.length; i++) p[i] = hash(i * 1113 + 828);
  let which = 0,
    change = -100;
  for (let n = 0; n < N; n++) {
    let e = signal.energy[n];
    if (e > 0.24 && toneAt(signal, n) === 1 && which === 0) {
      which = 1;
      change = n;
    }
    let scatter = pulse(change + 4, 4.6, n);
    for (let j = 0; j < p.length; j += 2) {
      let x = p[j],
        y = p[j + 1];
      let [f, g, h] = modeShape(x, y, which);
      let amp = clamp(e * 1.8);
      let floor = 0.00093 + 0.0043 * abs(f) + 0.024 * scatter;
      let dx = clamp((f * g) / (g * g + h * h + 0.05), -0.057, 0.057);
      let dy = clamp((f * h) / (g * g + h * h + 0.05), -0.057, 0.057);
      let k = (1 - scatter) * 0.128;
      x += amp * ((rnd(j, n, 4) - 0.5) * floor * 2.28 - k * dx);
      y += amp * ((rnd(j, n, 6) - 0.5) * floor * 2.28 - k * dy);
      p[j] = 1 - abs(1 - abs(x));
      p[j + 1] = 1 - abs(1 - abs(y));
    }
    frames.push({ which, p: p.slice() });
  }
  snapshots = frames;
  return snapshots;
}
function chladni({ n, t, N, signal }) {
  let { which, p } = nodalSand(signal, N)[n];
  let power = signal.energy[n];
  let wall = layer('amp', () => {
    fill(grad(0, 0, 682, 711, '#091426', '#18314c', '#081423'));
    for (let j = 0; j < 182; j++) seg(0, 4 * j, 1280, 4 * j, '#c6cdb416', 1.1);
    rect(51, 44, 630, 630, steel(123, 45, 524, 666), 16, ink, 6);
    rect(64, 57, 604, 604, radial(303, 223, 493, '#194762', '#0b233d', '#03121b'), 7, '#ffdf93', 2);
    rect(731, 125, 476, 468, '#071422', 22, '#2e6478', 3);
    rect(766, 294, 405, 174, '#031325', 8, '#2a7c98', 2);
    for (let j = 0; j < 9; j++) seg(779 + j * 47, 307, 779 + j * 47, 456, '#418caa6b', 1.63);
    for (let j = 0; j < 5; j++) seg(779, 310 + j * 36, 1154, 310 + j * 36, '#418caa6b', 1.63);
    type('振型示意', 773, 182, 32, cream, 'sans', 700);
    type('CHLADNI', 1169, 181, 20, '#94b9be', 'mono', 600, 'right');
    for (let x of [55, 675]) for (let y of [48, 670]) dot(x, y, 5, ink);
    texture(0.52);
  });
  img(wall, 0, 0);
  let c = which ? aqua : gold,
    a = which ? '#31daca' : '#ffba44';
  let grain = raster('plate', 600, 600, (d, w, h) => {
    for (let j = 0; j < p.length; j += 2) {
      let x = round(p[j] * 594 + 2),
        y = round(p[j + 1] * 594 + 2),
        k = 0.59 + hash(j) * 0.4;
      for (let l = -1; l <= 1; l++)
        for (let m = -1; m <= 1; m++) {
          let i = 4 * ((y + m) * w + x + l);
          let v = 1 - 0.14 * (abs(m) + abs(l));
          d[i] = max(d[i], (which ? 101 : 255) * k * v + 26);
          d[i + 1] = max(d[i + 1], (which ? 255 : 208) * k * v + 32);
          d[i + 2] = max(d[i + 2], (which ? 241 : 83) * k * v + 39);
          d[i + 3] = 255;
        }
    }
  });
  img(grain, 66, 59);
  dot(366, 359, 12, brass(356, 351, 374, 363), ink, 2.6);
  type(which ? '245' : '162', 768, 264, 86, c, 'mono', 700);
  type('Hz', 947, 265, 36, cream, 'mono', 500);
  let m = n * 1000;
  for (let j = m; j < m + 201; j++)
    if ((signal.wave[j - 1] || 0) <= 0 && signal.wave[j] > 0) {
      m = j;
      break;
    }
  let wave = trace((v) => [778 + 378 * v, 382 - 128 * (signal.wave[m + floor(v * 550)] || 0)], 238);
  line(wave, tint(c, 0.33), 9);
  line(wave, c, 3);
  for (let j = 0; j < 24; j++) {
    let e = signal.energy[clamp(n - 24 + j, 0, N - 1)];
    rect(773 + j * 16.6, 551, 11, -(4 + 51 * e), e > 0.01 ? a : '#3e5962', 4);
  }
  dot(1151, 229, 8, power > 0.21 ? c : '#384658');
  glow(1151, 229, 39, 39, c, power * 0.58);
  vignette(0.39);
}
const march = [
  [28, 9, 8],
  [6, 23, 6],
  [6, 4, 10],
];
const september = [
  [12, 7, 26],
  [8, 21, 6],
  [7, 5, 8],
];
function commuters(u) {
  let k = S(0.178, 0.786, u);
  const data = march.map((row, j) => row.map((v, i) => L(v, september[j][i], k)));
  let col = data.map((_, j) => data.reduce((s, row) => s + row[j], 0));
  let row = data.map((r) => r.reduce((x, y) => x + y, 0));
  const tenths = col.map((v) => floor(v * 10 + 1e-8));
  let order = [0, 1, 2].sort((i, j) => col[j] * 10 - tenths[j] - (col[i] * 10 - tenths[i]));
  for (let i = 0, l = 1000 - tenths.reduce((s, v) => s + v, 0); i < l; i++) tenths[order[i]]++;
  return { k, data, col, row, labels: tenths.map((v) => (v / 10).toFixed(1)) };
}
function sankey({ u }) {
  let { data, row, col, k, labels } = commuters(u);
  fill('#f7efdf');
  type('城市通勤', 66, 96, 62, ink, 'bold', 800);
  type('早高峰  /  模拟客流占比', 355, 92, 27, '#58635f', 'sans', 600);
  type('三月', 733, 97, 31, ink, 'sans', 700);
  type('九月', 996, 97, 31, ink, 'sans', 700);
  seg(817, 84, 969, 84, '#c7b89e', 6);
  dot(817 + k * 152, 84, 12, coral);
  seg(66, 135, 1214, 135, '#b9b6a6', 2);
  let r = 4.03,
    start = 187,
    gap = 37;
  let stages = (a) => a.map((v, i) => start + i * gap + a.slice(0, i).reduce((v, b) => v + r * b, 0));
  let dest = stages(col),
    src = stages(row),
    x1 = 208,
    x2 = 986;
  let order = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let y1 = src[i],
        y2 = dest[j],
        w = data[i][j] * r;
      let pts = trace((v) => [L(x1, x2, v), L(y1, y2, sm(v))], 90);
      order.push({ i, j, pts, w });
      src[i] += w;
      dest[j] += w;
    }
  }
  let colors = ['#006f73', '#db6c43', '#596a9b'];
  for (let { i, j, pts, w } of order.sort(
    (p, q) => (p.i === 0 && p.j === 2) - (q.i === 0 && q.j === 2),
  )) {
    let focus = i === 0 && j === 2;
    paint(
      [...pts, ...pts.map(([x, y]) => [x, y + w]).reverse()],
      focus ? '#006e6b' : tint(colors[i], 0.53),
      focus ? cream : null,
      2,
    );
    if (focus) {
      let y = pts[45][1] + w * 0.5;
      rect(487, y - 26, 219, 52, '#00504d', 26, cream, 2);
      center('东站 → 码头  ' + data[i][j].toFixed(1) + '%', 596, y + 1, 24, cream, 'sans', 700, 193);
    }
  }
  let right = stages(col),
    left = stages(row);
  for (let i = 0; i < 3; i++) {
    let y1 = left[i] + (row[i] * r) / 2,
      y2 = right[i] + (col[i] * r) / 2;
    rect(x1 - 19, left[i], 21, row[i] * r, colors[i], 4);
    rect(x2 - 1, right[i], 21, col[i] * r, ink, 4);
    type(['东站', '南站', '西站'][i], 166, y1 - 2, 34, ink, 'sans', 800, 'right');
    type(row[i].toFixed(0) + '%', 164, y1 + 37, 31, colors[i], 'mono', 700, 'right');
    type(['园区', '中心', '码头'][i], 1024, y2 + 12, 33, ink, 'sans', 800);
    type(labels[i] + '%', 1215, y2 + 12, 32, i === 2 ? colors[0] : ink, 'mono', 700, 'right');
  }
}
module.exports[198] = chladni;
module.exports[199] = sankey;
Object.assign(module.exports, { commuters, modeShape, nodalSand, toneAt });

function pendulums(t) {
  let elapsed = clamp(t - 3 / 24, 0, 8);
  return Array.from({ length: 15 }, (_, j) => {
    let x = (j - 7) * 74,
      origin = [x, 282, 0],
      length = 465 - 2 * j;
    let phase = (T * (8 + j) * elapsed) / 8;
    let a = 0.582 * cos(phase);
    return { j, origin, phase, length, ball: [x, 282 - length * cos(a), length * sin(a)] };
  });
}
function orrery({ n, N, t, u }) {
  const cam = lens(2090, 1975, 0.37, 0.31, 633, 374);
  const bob = pendulums(t);
  let casework = layer('alcove', () => {
    fill(grad(0, 0, 1158, 718, '#111736', '#0d454a', '#011d24', '#060a1e'));
    glow(379, 401, 551, 451, '#0d726e', 0.54);
    for (let j = -1; j < 21; j++) {
      let x = j * 84;
      rect(x, 0, 8, 670, '#0c17282b');
      rect(x + 8, 0, 2, 660, '#2dc2ad1a');
    }
    rays(280, -180, 1.13, '#9bfcd4', 0.067);
    rect(0, 559, 1280, 161, grad(0, 560, 0, 727, '#15343f', '#030d20'));
    seg(0, 558, W, 558, '#e8d68555', 2);
    let r = world(cam);
    r.box(
      [0, 306, 0],
      [1178, 33, 51],
      ['#64361f', '#522917', '#503320', '#ffc858', '#211328', '#ae6327'],
    );
    r.rod([-589, 310, -27], [589, 310, -27], 9, '#ffce70');
    r.rod([-589, 319, -27], [589, 319, -27], 3, '#fffacc');
    r.rod([-583, 293, -28], [583, 293, -28], 4, '#d38734');
    for (let x of [-547, 547]) {
      r.rod([x, 301, 0], [x, 622, 0], 15, '#8c6439', ink);
      r.rod([x + 3, 301, -7], [x + 3, 622, -7], 3, '#ffdb82');
    }
    for (let { origin } of bob) r.sphere(origin, 8.7, '#eebd51');
    r.draw();
    texture(0.24);
  });
  img(casework, 0, 0);
  dust(t, 74, 0.57);
  let r = world(cam);
  for (let { origin, ball, length } of bob) {
    let [x, y, d, k] = cam.view(ball),
      R = 27.8 * k,
      z = ball[2];
    ground(x - 16, 624 - 0.19 * z, 97 * k, 21 * k, 0.39);
    let last = origin;
    for (let seg = 1; seg <= 10; seg++) {
      const to = origin.map((v, i) => L(v, ball[i], seg * 0.1 * (1 - 26 / length)));
      r.rod(last, to, 2.71, '#e8c571');
      last = to;
    }
    r.push(d - 1, () => {
      let gold = radial(
        x - R * 0.42,
        y - R * 0.47,
        R * 1.48,
        '#fffcc4',
        '#ffda65',
        '#dc812a',
        '#742a10',
        '#200d14',
        '#d8963b',
      );
      dot(x, y, R, gold, '#5d291b', 1.56);
      save();
      clip(dot(x, y, R));
      let h = (0.046 + z * 0.00078) * R;
      paint(
        trace((v) => [x - 1.1 * R + 2.2 * R * v, y + h + 0.34 * R * (1 - (2 * v - 1) ** 2)]).concat([
          [x + R, y + R],
          [x - R, y + R],
        ]),
        '#46112256',
      );
      ellipse(x - 0.41 * R, y - 0.52 * R, 0.37 * R, 0.128 * R, cream, null, 0, -0.57);
      arc(x, y, 0.91 * R, 0.06, 1.48, '#ffb448', 2.7);
      arc(x, y, 0.968 * R, 2, 2.975, '#b2e3e092', 3);
      end();
      glow(x - 0.51 * R, y - 0.5 * R, 29, 12, '#ffdb5e', 0.39);
    });
  }
  r.draw();
  vignette(0.41);
}
module.exports[200] = orrery;
module.exports.pendulums = pendulums;
