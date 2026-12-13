'use strict';
const {
  sin,
  cos,
  PI,
  T,
  clamp,
  ramp,
  S,
  E,
  fb,
  trace,
  each,
  ctx,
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
  arc,
  type,
  center,
  texture,
  vignette,
} = require('./ink');
const { plate, brass, steel, board, dust, mat, wheel, reflection } = require('./art');
const ivory = '#fff7e5',
  lemon = '#ffcd43',
  jade = '#016b64',
  ink = '#14202d',
  flame = '#e04a2d';
function disc(t, x, y, s = 1) {
  save(x, y, t * 1.45, s);
  dot(0, 0, 299, '#101119', '#492925', 4);
  for (let j = 0; j < 12; j++) {
    save(0, 0, (j * PI) / 6);
    paint(
      [0, 0, 294 * cos(0.24), 294 * sin(0.24), 297, 0],
      grad(12, 0, 287, 0, '#181b29', '#4c536266', '#1b1d2952'),
    );
    end();
  }
  for (let i = 0; i < 87; i++)
    dot(0, 0, 96 + i * 2.28, null, i % 15 ? '#9ab2be4a' : '#aaafba77', i % 15 ? 0.65 : 2);
  dot(0, 0, 92, '#e65732');
  dot(0, 0, 83, null, ivory, 1);
  center('SIDE A', 0, -45, 21, ivory, 'sans', 800);
  center('HILLSIDE', 0, 47, 18, ivory);
  dot(0, 0, 11, steel(-6, 0, 6, 0));
  end();
}
function arm(x, y, a = 0) {
  save(x, y, a);
  line([1, 0, -26, 153, -124, 247], '#0008', 21);
  line([0, 0, -24, 146, -125, 243], steel(-72, 0, 28, 50), 16);
  dot(0, 0, 37, brass(-36, -8, 29, 7));
  dot(0, 0, 20, '#19232d');
  save(-124, 241, 0.74);
  rect(-20, -12, 40, 63, '#ebcb81', 5, ink, 3);
  seg(0, 50, 0, 62, '#eedabe', 3);
  end();
  end();
}
function pinion(x, y, r, z, a, metal) {
  save(x, y, a);
  const col = metal || steel(-r, -r, r, r);
  each(z, (i) => {
    save(0, 0, (T * i) / z);
    rect(-r * 0.087, -r - 6, r * 0.174, 14, col, 2);
    end();
  });
  dot(0, 0, r, col, ink, 3);
  each(6, (i) => {
    save(0, 0, (T * i) / 6);
    ellipse(r * 0.62, 0, r * 0.23, r * 0.15, '#142734', '#f8fcfa', 1);
    end();
  });
  dot(0, 0, r * 0.29, ink, '#fff4d5', 3);
  dot(0, 0, r * 0.16, col);
  end();
}
module.exports = {
  17({ t, assets, signal, n }) {
    plate(assets.mic, 1.045 + 0.018 * t, 0, -3);
    fill(grad(0, 300, 0, 720, '#09081400', '#03070aee'));
    let words = ['雨停了，', '我们', '现在', '出发'],
      widths = [202, 101, 101, 101];
    let x = 301;
    const starts = [0.65, 1.78, 2.45, 3.04],
      stops = [1.42, 2.34, 3, 3.75];
    for (let j = 0; j < 4; j++) {
      let k = S(starts[j] - 0.05, starts[j] + 0.028, t) * S(stops[j] + 0.052, stops[j], t);
      fade(k, () => rect(x - 10, 559, widths[j] + 17, 87, lemon, 12));
      type(words[j], x, 623, 50, k > 0.63 ? ink : ivory, 'bold', 800);
      x += widths[j] + 29;
    }
    each(49, (j) => {
      let q = signal.energy[clamp(n + j - 24, 0, signal.energy.length - 1)];
      rect(988, 280, 1, 1, '#ffffff00');
      rect(1006 + j * 4.2, 135 - 37 * q, 2.5, 4 + 74 * q, j === 24 ? lemon : '#fff5d6b8');
    });
    vignette(0.33);
  },
  18({ t }) {
    fill('#1b1a2b');
    rect(0, 0, 615, 720, grad(0, 0, 0, 705, '#f9c882', '#fd8456', '#84374c'));
    dot(314, 253, 147, '#fff0be');
    for (let j = 0; j < 4; j++) {
      let points = trace(
        (x) => [
          x * 616,
          292 + j * 63 + 71 * sin(6 * x + j * 3) + 42 * sin(11 * x + 2 * j) + 19 * fb(26 * x),
        ],
        256,
      );
      paint([...points, [616, 720], [0, 720]], ['#de6339', '#aa3237', '#551f3d', '#1b1a2b'][j]);
    }
    type('Hillside', 57, 112, 84, '#361c31', 'serif', 800);
    type('黑胶现场    /    SIDE A', 65, 158, 24, '#46162a', 'sans', 600);
    disc(t, 907, 362);
    arm(1190, 87, 0.54 * S(0.02, 0.5, t));
    const lyrics = '风吹过山岗',
      units = [
        [0.5, 1.03],
        [1.05, 1.54],
        [1.58, 2.11],
        [2.16, 2.68],
        [2.72, 4.45],
      ];
    for (let [i, [start, stop]] of units.entries()) {
      let x = 56 + i * 100,
        p = ramp(start, stop, t);
      type(lyrics[i], x, 594, 91, ivory, 'serif', 800);
      save();
      clip([x - 2, 470, x - 2 + 98 * p, 470, x - 2 + 98 * p, 633, x - 2, 633]);
      type(lyrics[i], x, 594, 91, lemon, 'serif', 800);
      end();
      rect(x, 630, 90, 4, '#fff6dd55');
      if (p > 0) rect(x, 630, 90 * p, 4, lemon);
    }
    texture(0.34);
    vignette();
  },
  19({ t, u, assets }) {
    plate(assets.lake, 1.03 + 0.16 * u, 0, 24 * u);
    reflection(t, 439, 577, 720, '#ffead2', 0.23);
    fill(grad(0, 243, 0, 720, '#0c112100', '#030d1fdc'));
    let v = S(0.07, 0.33, t) + S(1.81, 2.05, t) + S(3.86, 4.1, t);
    let row = ['天亮了。', '我们沿着溪流上山。', '第一束光落在松针上。'];
    save();
    clip([49, 438, 1025, 438, 1025, 669, 49, 669]);
    row.forEach((s, j) => {
      let dy = v - j - 1,
        y = 604 - dy * 86;
      fade(S(-0.86, -0.08, dy) * (1 - 0.73 * S(0, 1, dy)) * S(1.92, 1, dy), () =>
        type(s, 115, y, 57, ivory, 'serif', 800),
      );
    });
    end();
    rect(72, 551, 9, 65, lemon, 3);
    vignette(0.42);
  },
  20({ t, u, assets }) {
    plate(assets.potter, 1.043 - 0.042 * u, -23 * (1 - u), 10 * (1 - u));
    const a = E(0.47, 0.98, t) * S(4.53, 4.02, t);
    save(68, 448);
    if (a > 0.001) {
      clip([0, 0, a * 504, 0, a * 504, 173, 0, 173]);
      rect(0, 0, 499, 170, '#0c2648f0', 2);
      rect(0, 0, 8, 170, '#eb894e');
      stampVase(94, 86);
      save(175, 0);
      fade(S(0.7, 0.92, t), () =>
        type('林 栖', -31 + 31 * E(0.69, 0.97, t), 86, 62, ivory, 'serif', 800),
      );
      fade(S(0.87, 1.13, t), () =>
        type('陶艺师    /    POTTER', 0, 169 - 35 * E(0.81, 1.1, t), 25, '#efc790', 'sans', 500),
      );
      end();
    }
    end();
    dust(t, 24);
    vignette();
  },
  21({ t }) {
    fill(grad(0, 0, 0, 640, '#101821', '#344859', '#12212e'));
    const move = (t) => -438 + 971 * E(0.06, 3.29, t) - 332 * S(3.5, 5, t);
    save(move(t), 0);
    const a = t * 3.4;
    each(28, (j) => {
      let x = -1200 + 101 * j;
      seg(x, 45, x, 201, '#98aeba29', 24);
      arc(x, 50, 37, 0.45, 2.74, '#adcae345', 22);
    });
    wheel(81, 272, 309, a, 47, 38);
    wheel(1095, 272, 309, a, 47, 38);
    line([81, 272, 411, -99, 534, 272, 81, 272], '#160f21', 47);
    line([81, 272, 411, -99, 534, 272, 81, 272], '#d26233', 35);
    line([412, -59, 973, -58, 534, 272, 412, -59], '#e07739', 44);
    line([976, -71, 1095, 272], '#e07739', 38);
    line(
      [88, 173, 541, 173, 617, 286, 537, 374, 118, 450, 88, 366, 18, 321, 7, 231, 88, 173],
      '#101523',
      20,
    );
    ctx().setLineDash([9, 7]);
    ctx().lineDashOffset = -124 * t;
    line(
      [88, 173, 541, 173, 617, 286, 537, 374, 118, 450, 88, 366, 18, 321, 7, 231, 88, 173],
      '#c6bba6',
      11,
    );
    ctx().setLineDash([]);
    line([114, 449, 37, 349, 75, 285], steel(86, 329, 96, 453), 38);
    pinion(81, 272, 88, 23, a);
    pinion(114, 449, 38, 13, 2 * a);
    pinion(529, 272, 89, 27, a);
    end();
    let x = move(t) + 114,
      lab = move(t - 0.12) + 320,
      show = S(0.57, 0.87, t);
    fade(show, () => {
      dot(x, 449, 54 + 7 * sin(5 * t), null, '#ffc861', 5);
      line([x + 39, 489, lab, 590, lab + 76, 590], ivory, 3);
      rect(lab + 56, 541, 272, 96, '#ffd559', 6);
      type('后拨导轮', lab + 84, 604, 44, ink, 'sans', 800);
    });
    vignette();
  },
  22({ t, u }) {
    board();
    save(189 - 25 * u, 29 - 19 * u, 0.019 - 0.016 * u, 1 + 0.043 * u);
    mat(0, 0, 901, 630, grad(0, 0, 890, 590, '#f4efe1', '#ffe5b5'));
    type('林间营地', 66, 106, 62, ink, 'serif', 800);
    type('预订确认单    /    CAMPING', 68, 159, 25, jade, 'sans', 700);
    ctx().setLineDash([9, 8]);
    seg(47, 211, 848, 211, '#694728', 2);
    ctx().setLineDash([]);
    dot(780, 100, 69, '#27765b');
    paint([718, 136, 769, 60, 813, 136], ivory);
    paint([764, 133, 798, 76, 843, 133], ivory);
    for (let [j, item] of ['入住日期', '营位号码', '预订人数'].entries()) {
      type(item, 69, 309 + 124 * j, 31, '#444834', 'sans', 600);
      type(['06 月 18 日', 'B12', '02'][j], 381, 311 + 124 * j, 60, ink, 'bold', 800);
    }
    let a = E(0.69, 1.52, t),
      b = S(1.91, 2.84, t);
    if (a > 0)
      mode('multiply', () => {
        let x = 369 + 374 * a;
        paint([365, 256, x, 239, x - 14, 314, 363, 326], '#ffe12a');
      });
    if (a > 0 && t < 1.9) {
      const lift = E(1.53, 1.88, t);
      save(369 + 374 * a + 528 * lift, 257 - 97 * lift, -0.58, 1, 1, 1 - lift);
      shadow('#62221770', 16, 13, 29);
      rect(0, -21, 404, 46, grad(0, -20, 0, 21, '#a37813', '#fff86c', '#fac826', '#a36408'), 8);
      shadow('#0000', 0, 0, 0);
      paint([2, -11, -21, -10, -33, 11, 3, 11], '#aa7003');
      rect(-3, -24, 15, 50, ink, 5);
      end();
    }
    if (b > 0) {
      const mark = (v) => [
        459 + 124 * cos(-1.49 + v * 6.82),
        413 + 60 * sin(-1.49 + v * 6.82) - 9 * cos(v * 6.82),
      ];
      line(trace(mark, 112, 0, b), flame, 8);
      if (t < 3.32) {
        const h = E(2.84, 3.32, t),
          [x, y] = mark(b);
        save(x + h * 643, y - h * 151, -0.71 + 0.1 * sin(6 * b), 1, 1, 1 - h);
        shadow('#2e100d63', 19, 14, 35);
        rect(35, -16, 470, 32, grad(0, -14, 0, 17, '#821719', '#fd6551', '#c81a13', '#68111a'), 5);
        shadow('#0000', 0, 0, 0);
        paint([0, 0, 41, -16, 42, 16], brass(0, -12, 0, 14));
        dot(0, 0, 5, flame);
        rect(66, -17, 6, 34, brass(0, -17, 0, 17));
        end();
      }
    }
    end();
    texture(0.47);
    vignette(0.41);
  },
};
function stampVase(x, y) {
  save(x, y);
  dot(0, 0, 57, null, '#e9b370', 2);
  paint('M-19 -31 H19 Q12 -20 17 -13 C38 6 23 23 15 32 H-15 Q-35 11 -17 -13 Q-12 -20 -19 -31', '#f2bb73');
  line('M-21 5 Q-2 -10 20 5 M-20 15 Q-2 0 20 15', '#143950', 4);
  end();
}
Object.assign(module.exports, { pinion, disc, arm, stampVase });
