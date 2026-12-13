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
  exp,
  round,
  T,
  W,
  H,
  clamp,
  S,
  pulse,
  hash,
  range,
  fb,
  trace,
  resample,
  each,
  tint,
  mix,
  layer,
  save,
  end,
  fade,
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
  glow,
  type,
  center,
  img,
  texture,
  vignette,
} = require('./ink');
const { board, wood, plate, steel, brass, pine, dust, flick, rays, reflection } = require('./art');
const { bolt } = require('./optics');
const ink = '#0a1629',
  cream = '#fff0cb',
  rust = '#c13916';
function scope({ n, t, signal }) {
  let { wave, energy } = signal;
  img(
    layer('scope', () => {
      fill(grad(0, 0, 1280, 720, '#1c2022', '#111d29', '#030619'));
      rect(75, 73, 1130, 592, grad(158, 50, 417, 736, '#e9dcaf', '#737567', '#1f302b'), 28, ink, 7);
      for (let x of [103, 1176]) for (let y of [102, 634]) bolt(x, y, 0.42, 0.78);
      rect(134, 126, 849, 479, ink, 40, '#e7ddc9', 4);
      rect(159, 148, 801, 437, radial(540, 331, 478, '#0a493e', '#002526', '#031518'), 28);
      for (let j = -5; j <= 5; j++) {
        seg(557 + j * 75, 156, 557 + j * 75, 577, '#5df5af42', 1.7);
        if (abs(j) < 3) seg(168, 366 + j * 75, 945, 366 + j * 75, '#c1ffc34f', 1.5);
      }
      for (let x = 182; x < 945; x += 15) seg(x, 359, x, 373, '#dfff6f6c', 1.8);
      glow(545, 166, 367, 37, '#cdffc7', 0.12);
      for (let j = 0; j < 3; j++) {
        let y = 215 + j * 155;
        dot(1087, y, 62, steel(1037, y - 51, 1124, y + 24), ink, 3);
        dot(1087, y, 48, '#153036', cream, 1);
        seg(1087, y, 1088 + 31 * sin(j * 2), y - 32 * cos(j * 2), cream, 5);
      }
      type('OSCILLOSCOPE', 153, 111, 21, ink, 'mono', 700);
      type('2 ms / div', 186, 551, 24, '#abe5a7', 'mono', 500);
      texture(0.38);
    }),
    0,
    0,
  );
  function zero(a) {
    for (let i = a; i <= a + 196; i++) if ((wave[i - 1] || 0) <= 0 && wave[i] > 0) return i;
    return a;
  }
  let start = zero(n * 1000 + 53),
    peak = 0;
  for (let i = start; i < start + 480; i++) peak = max(peak, abs(wave[i] || 0));
  const pts = trace(
    (v) => [182 + 750 * v, 366 - (114 * (wave[start + round(480 * v)] || 0)) / max(0.26, peak)],
    480,
  );
  let dif = [],
    r = start;
  for (let k = 0; k < 7; k++) {
    let z = zero(r + 26);
    if (z - r > 33) dif.push(z - r);
    r = z;
  }
  let hz = round((dif.length * 24000) / (dif.reduce((x, y) => x + y, 0) || 1));
  type(energy[n] > 0.076 && hz ? hz + ' Hz' : '— Hz', 915, 550, 26, cream, 'mono', 600, 'right');
  save();
  shadow('#a4ff57', 22, 0, 0);
  line(pts, '#a1ff65bd', 10);
  end();
  line(pts, '#e8ff8f', 3.4);
  glow(554, 365, 422, 86, '#89fc42', energy[n] * 0.14);
  vignette(0.33);
}
function harmonics(samples, n) {
  let size = 960,
    row = new Float32Array(size);
  for (let i = 0; i < size; i++)
    row[i] = (samples[n * 1000 + i + 20] || 0) * (0.5 - 0.5 * cos((T * i) / (size - 1)));
  let bands = new Float32Array(30);
  // Hann window, 25 Hz bins pooled into logarithmically spaced columns.
  for (let j = 2; j <= 208; j++) {
    let z = 2 * cos((T * j) / size),
      p = 0,
      q = 0;
    for (let k = 0; k < size; k++) {
      let s = row[k] + z * p - q;
      q = p;
      p = s;
    }
    let a = sqrt(max(0, p * p + q * q - p * q * z)) / 240;
    let bin = clamp((Math.log(j / 2) / Math.log(104)) * 29, 0, 29);
    for (let k = max(0, floor(bin) - 2); k < min(30, floor(bin) + 3); k++) {
      bands[k] = max(bands[k], a * pulse(bin, 1.13, k));
    }
  }
  return bands;
}
let spectrum;
function analyzer({ n, signal, N }) {
  if (!spectrum) {
    let b = Array.from({ length: N }, (_, j) => harmonics(signal.wave, j));
    let peak = max(...b.map((v) => max(...v)));
    spectrum = b.map((r, j) =>
      r.map((v, k) => {
        let energy = 0;
        for (let m = max(0, j - 10); m <= j; m++) energy = max(energy, b[m][k] * exp((m - j) / 2.76));
        return clamp(Math.log(1 + max(0, energy / peak - 0.008) * 27) / Math.log(28));
      }),
    );
  }
  fill(grad(0, 0, 310, 680, '#121c33', '#040911', '#10203a'));
  rect(48, 86, 1184, 547, '#040814', 17, '#3d5269', 2);
  for (let j = 0; j < 30; j++) {
    let x = 76 + j * 37.93,
      level = spectrum[n][j],
      c = j <= 13 ? mix('#ff6031', '#d2ff5e', j / 13) : mix('#73ff91', '#467eff', (j - 13) / 16);
    for (let k = 0; k < 18; k++) {
      let y = 581 - 26 * k,
        p = clamp(level * 18 - k);
      rect(x, y, 31, 21, '#0f1f30', 5, '#233c4b', 1);
      if (p > 0) {
        rect(x, y, 31, 21, mix('#122339', c, 0.4 + 0.6 * p), 4);
        seg(x + 6, y + 3, x + 25, y + 3, tint(cream, 0.61), 2);
      }
    }
    mode('screen', () => {
      glow(x + 15, 582 - 226 * level, 36, 311 * level, c, 0.54 * level);
      glow(x + 15, 613, 31, 81, c, 0.59 * level);
    });
  }
  for (let [x, s] of [
    [82, '50 Hz'],
    [421, '200'],
    [732, '800'],
    [1132, '5 kHz'],
  ])
    type(s, x, 678, 24, '#ddedf3', 'mono');
  vignette(0.29);
}
function envelope(signal, n) {
  let z = 0;
  for (let j = 0; j <= n; j++) {
    let r = clamp(signal.energy[j] ** 0.614);
    z += (r - z) * (r > z ? 0.73 : 0.216);
  }
  return z;
}
function lantern({ t, n, signal }) {
  const z = envelope(signal, n);
  img(
    layer('paper-lantern', () => {
      fill(grad(0, 0, 466, 672, '#153b51', '#062039', '#010e1a'));
      for (let j = 0; j < 216; j++) {
        let r = range(523 - j, 3, 19),
          x = hash(j + 764) * 1280,
          y = hash(143 - j) * 453 + 221;
        dot(x, y, r, tint(j % 3 ? '#ef9745' : '#28c3d8', 0.34 * hash(j + 8)));
      }
      for (let j = 0; j < 10; j++) {
        rect(21 + j * 137, 0, 19, 720, wood(22 + j * 137, 0, 44 + j * 137, 0));
        rect(0, j * 164, 1280, 11, '#180e17');
      }
      fill(grad(0, 0, 0, 710, '#080e267c', '#092d3b00', '#050518a1'));
      texture(0.39);
    }),
    0,
    0,
  );
  let x = 642 + 24 * sin(1.1 * t),
    y = 328;
  glow(x, y, 255 + 448 * z, 279 + 345 * z, '#ff7013', 0.4 + 1.21 * z);
  glow(x, y, 236 + 136 * z, 275 + 205 * z, '#ffcb46', 0.21 + 0.37 * z);
  seg(640, 0, x, 134, '#201516', 7);
  save(x, y, 0.028 * sin(t));
  ellipse(0, 0, 164, 209, radial(0, 0, 212, '#fff2a9', '#ffbd56', '#a72d11'), '#743217', 5);
  for (let j = -10; j <= 10; j++) {
    let y = j * 18,
      r = 164 * sqrt(1 - (y / 209) ** 2);
    line(
      trace((t) => [(2 * t - 1) * r, y + 18 * sin(PI * t)], 36),
      '#5e281c9b',
      2.6,
    );
  }
  for (let j = -2; j <= 2; j++)
    line(
      trace((v) => [j * 54 * sin(PI * v) ** 0.53, 418 * v - 209]),
      '#8a331c63',
      2.5,
    );
  for (let j of [-1, 1]) rect(-86, 191 * j - 17, 172, 34, brass(-85, 0, 89, 0), 11);
  for (let j = 0; j < 16; j++) seg(j * 3 - 22, 208, j * 3 - 19, 291 + 8 * cos(j), '#e43c20', 3);
  dot(0, 227, 24, brass(-19, 211, 21, 238));
  mode('screen', () => glow(0, 0, 127 + 61 * z, 157 + 85 * z, '#fff691', 0.56 + 0.67 * z));
  end();
  dust(t, 98, 0.6);
  vignette(0.47);
}
const events = [0.54, 1.22, 1.85, 2.17, 2.82, 3.52, 3.83, 4.48];
function beats({ t, n, signal }) {
  img(
    layer('drum', () => {
      board();
      fill('#060d2386');
      save(635, 356);
      shadow('#0209108d', 38, 28, 32);
      dot(0, 0, 316, '#5b211f', '#ffcb80', 9);
      shadow('#0000', 0, 0, 0);
      dot(0, 0, 274, radial(-65, -46, 350, '#ffefba', '#e0b16e', '#88552b'), '#21171c', 6);
      for (let i = 0; i < 32; i++) bolt(295 * cos((T * i) / 32), 295 * sin((T * i) / 32), i, 0.59);
      for (let j = 0; j < 3; j++) dot(0, 0, 257 - j * 8, null, '#91341496', 3);
      dot(0, 0, 74, '#833e2561', '#53241845', 5);
      end();
      texture(0.63, 53);
    }),
    0,
    0,
  );
  let stick = [0, 0];
  for (let j = 0; j < events.length; j++) {
    let age = t + 0.016 - events[j],
      rim = [1, 3, 5, 6].includes(j),
      x = rim ? 831 : 639,
      y = rim ? 217 : 361;
    let b = rim ? 1 : 0;
    stick[b] += pulse(0.007, 0.068, age);
    if (age < 0 || age > 0.674) continue;
    save();
    clip(dot(635, 356, 274, null));
    for (let k = 0; k < 3; k++) {
      let v = (age - 0.05 * k) / 0.5;
      if (v < 0 || v > 1) continue;
      dot(
        x,
        y,
        6 + v * (rim ? 224 : 304),
        null,
        tint(rim ? '#ff7231' : '#72371b', (1 - v) * 0.833),
        10 * (1 - v),
      );
      dot(x, y, 11 + v * (rim ? 224 : 304), null, tint('#fff4c2', 1 - v), 4);
    }
    glow(x, y, 142, 142, '#fff8b5', exp(-age * 8));
    end();
  }
  for (let j = 0; j < 2; j++) {
    let p = stick[j],
      s = j ? 1 : -1;
    let x = (j ? 831 : 639) + s * 47 * (1 - p),
      y = (j ? 217 : 361) + 61 * (1 - p);
    save();
    shadow('#240b1ce3', 23 - 19 * p, 9, (1 - p) * 35 + 2);
    seg(x, y, x + 509 * s, 763, brass(x - 8, y + 9, x + 18, y - 6), 22);
    dot(x, y, 22, radial(x - 11, y - 9, 33, '#fff4be', '#ebad59', '#543a21'), '#683814', 2);
    end();
  }
  vignette(0.37);
}

function chart({ t }) {
  const paper = '#f3e1b6',
    blue = '#0a567b';
  img(
    layer('basin', () => {
      fill(grad(0, 0, 640, 620, '#f6efd3', '#f3dca8'));
      for (let j = 0; j < 49; j++) {
        line(
          trace(
            (v) => [
              v * 1280,
              j * 20 - 93 + 47 * sin(8 * v - 0.081 * j) + 87 * fb(v * 10 + j * 0.05, 71, 4),
            ],
            180,
          ),
          '#81613156',
          1.75,
        );
      }
      let river = trace((v) => [v * 1280, 327 + 35 * sin(T * v - 1.2) + 29 * cos(v * 14.7)], 127);
      line(river, '#467c8d', 42);
      line(river, '#73b9be', 36);
      line(river, '#d4dba1', 2);
      for (let j = 0; j < 148; j++) {
        let x = range(j, 18, 1268),
          y = range(1441 - j, 63, 670);
        if (abs(y - 325) < 91 || (x < 435 && y < 146)) continue;
        pine(x, y, range(j + 136, 8, 33), '#315e4ea5');
      }
      type('山谷双线', 81, 100, 52, ink, 'serif', 700);
      type('VALLEY  /  02', 85, 141, 19, ink, 'mono');
      for (let k = 0; k < 6; k++) rect(89 + k * 43, 657, 43, 11, k % 2 ? paper : ink, 0, ink, 2);
      save(1147, 589);
      dot(0, 0, 44, null, ink, 1.8);
      center('N', 0, -66, 24, ink, 'serif', 700);
      paint([0, -47, 16, 23, 1, 6, -15, 23], rust, ink, 1.4);
      end();
      texture(0.61);
    }),
    0,
    0,
  );
  let endPoint = [990, 363];
  for (let j = 0; j < 2; j++) {
    let beg = j ? [183, 559] : [183, 224],
      path = j
        ? [beg, [325, 519], [486, 555], [641, 483], [754, 462], [890, 380], endPoint]
        : [beg, [348, 173], [464, 222], [614, 157], [732, 204], [833, 301], endPoint];
    let color = j ? rust : blue,
      p = S(0, 1.41, t - [0.47, 2.04][j]),
      track = resample(path, 220);
    line(path, '#29201830', 7);
    let slice = track.slice(0, 1 + round(p * 219));
    if (slice.length > 1) {
      line(slice, paper, 20);
      line(slice, color, 12);
      for (let v of path.slice(0, -1)) {
        if (v[0] <= slice.at(-1)[0]) dot(...v, 10, paper, color, 6);
      }
      dot(...slice.at(-1), 13, color, paper, 3);
    }
    rect(beg[0] - 113, beg[1] - 26, 83, 49, paper, 9);
    center(j ? '南线' : '北线', beg[0] - 72, beg[1] + 1, 30, color, 'sans', 700);
  }
  let p = S(4.128, 4.41, t);
  fade(p, () => {
    dot(...endPoint, 51 + 125 * S(4.17, 4.93, t), null, tint(rust, S(4.94, 4.31, t)), 4);
    save(...endPoint, 0.12 * (1 - p), 0.4 + 0.6 * p);
    dot(0, 0, 41, paper, ink, 7);
    dot(0, 0, 24, rust, ink, 3);
    dot(0, 0, 11, paper);
    rect(62, -35, 139, 73, ink, 9);
    center('汇合', 130, 5, 38, paper, 'sans', 700);
    end();
  });
  vignette(0.26);
}
function concert({ src, u, t, n, signal }) {
  const bass = S(46, 57, n),
    drums = S(78, 88, n),
    q = envelope(signal, n);
  img(src, 80, 0, 1120, 630, 0, 0, W, H);
  mode('screen', () => {
    for (let j = 0; j < 8; j++) {
      let power = [S(6, 16, n), bass, drums, drums, drums, drums, drums, drums][j];
      if (power <= 0) continue;
      let x = 139 + 146 * j,
        y = 68 + 34 * cos(j * 2);
      let col = j % 3 ? '#ff9631' : '#26dacb';
      let axis = 1.4 + 0.314 * sin(t * 2.1 + j * 0.61) * drums;
      rays(x, y, axis, col, power * (0.019 + 0.017 * q));
      glow(x, y, 89, 54, col, power * (0.23 + 0.39 * q));
      glow(x, y, 16, 13, '#fffdc7', power * (0.51 + 0.53 * q));
    }
  });
  dust(t, 123, 0.34 * q);
  for (let k of [80, 88, 96, 104, 112, 120, 128, 136]) {
    let e = pulse(k, 1.71, n);
    glow(1082, 295, 202, 132, '#ffb153', 0.27 * e);
    glow(593, 312, 416, 307, '#3bc3ff', 0.098 * e);
  }
  vignette(0.35);
}
function port({ t, n, u, signal, assets }) {
  plate(assets.port);
  let cx = 638,
    cy = 224,
    q = t - 1.9,
    flare = 0;
  let A = clamp((t - 0.17) / 1.73),
    Y = 609 - 385 * (1 - (1 - A) ** 1.57);
  if (t > 0.17 && q < 0) {
    let x = 581 + 57 * A + 2 * sin(A * 7);
    for (let j = 0; j < 142; j++) {
      let v = hash(j + 784);
      let a = A - v * 0.47;
      if (a < 0) continue;
      let X = 581 + 57 * a + sin(t * 17 + j) * v * 21;
      let y = 610 - 385 * (1 - (1 - a) ** 1.57) + 91 * v * v;
      dot(X, y, 2.7 * (1 - v), tint('#ffbe5b', 1 - v * 0.79));
    }
    glow(x, Y, 46, 53, '#ffbc61', 0.85);
    flick(x, Y, 17, '#fffbcc');
    reflection(t, 664, 83, x, '#ffdf8b', 0.16);
  }
  if (q >= 0) {
    mode('lighter', () => {
      function willow(X, Y, time, i, speed, gravity) {
        let a = i * 2.399963,
          rad = speed * sqrt(hash(i + 492)),
          k = 1.51 * (1 - exp(-1.24 * time));
        return [X + rad * k * cos(a) + time * 19, Y + rad * k * 0.66 * sin(a) + gravity * time * time];
      }
      function sparkle(X, Y, time, speed, i, color, life, g) {
        if (time < 0 || time > life) return;
        let v = time / life,
          opacity = (1 - v ** 2) ** 2,
          r = range(147 - i, 1.4, 3);
        let pos = willow(X, Y, time, i, speed, g);
        if (pos[1] > 537) return;
        opacity *= S(537, 455, pos[1]);
        let k = time;
        for (let j = 0; j < 10 && k > 0; j++, k -= 0.038) {
          let end = willow(X, Y, max(0, k - 0.038), i, speed, g);
          seg(...pos, ...end, tint(color, opacity * (1 - j / 10) ** 1.65), r * (1 - j / 12));
          if (j === 0 && i % 3 === 0) glow(...pos, 9, 9, color, opacity * 0.8);
          if (j > 0 && i % 4 === 0)
            dot(
              pos[0] + 4 * cos(139 * i + k * 36),
              pos[1] + j * 2.7,
              1.77,
              tint('#ffb451', opacity * 0.66),
            );
          pos = end;
        }
      }
      each(29, (i) => {
        let a = range(i, 0, T),
          r = range(i + 641, 38, 136);
        seg(cx, cy, cx + r * cos(a), cy + 0.84 * r * sin(a), tint('#ffdc73', exp(-q * 12)), 2.8);
      });
      glow(cx, cy, 244, 174, '#ff9943', exp(-q * 3.45));
      glow(cx, cy, 108, 81, cream, exp(-q * 8.2));
      flare = exp(-q * 1.27);
      each(306, (i) =>
        sparkle(cx, cy, q, 290, i, i % 4 ? '#ffb22e' : '#fff6cb', range(i - 615, 1.68, 2.86), 44),
      );
      for (let [j, i] of [288, 270, 74, 297, 279, 248, 285].entries()) {
        let trigger = [0.49, 0.65, 0.8][j % 3],
          age = q - trigger;
        if (age < 0) continue;
        let [X, Y] = willow(cx, cy, trigger, i, 290, 44),
          color = ['#58e8ff', '#ff415c', '#ffead1'][j % 3];
        glow(X, Y, 87, 85, color, exp(-4 * age));
        flare += 0.28 * exp(-2 * age);
        each(64, (k) => sparkle(X, Y, age, 116, k + 231 * j, color, range(k + 7 * j, 1.1, 2.13), 51));
      }
    });
  }
  reflection(t, 666, 668, 671, '#ffcb65', clamp(flare) * 0.85);
  reflection(t, 667, 874, 644, '#e582ff', clamp(flare) * 0.41);
  glow(661, 668, 456, 62, '#d79661', clamp(flare) * 0.43);
  vignette(0.17);
}
module.exports = {
  146: scope,
  147: analyzer,
  148: lantern,
  149: beats,
  150: chart,
  151: concert,
  152: port,
  harmonics,
  envelope,
};
