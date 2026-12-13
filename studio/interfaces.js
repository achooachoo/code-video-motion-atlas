'use strict';
const {
  sin,
  PI,
  min,
  max,
  round,
  T,
  W,
  clamp,
  L,
  ramp,
  S,
  E,
  pulse,
  hash,
  noise,
  each,
  tint,
  mix,
  save,
  end,
  fade,
  shadow,
  grad,
  rect,
  fill,
  paint,
  clip,
  line,
  seg,
  dot,
  arc,
  glow,
  type,
  center,
  img,
} = require('./ink');
const { plate, steel } = require('./art');
const ink = '#122121',
  green = '#005f45',
  foam = '#f6f5e9',
  lime = '#d2ff58',
  yellow = '#ffca48',
  red = '#f45125';
function crop(v, x, y, w, h, s = 1, fx = 0.5, fy = 0.5) {
  let k = max(w / v.width, h / v.height) * s;
  img(v, (v.width - w / k) * fx, (v.height - h / k) * fy, w / k, h / k, x, y, w, h);
}
const right = (s, x, y, size, c, font = 'sans', b = 600) => type(s, x, y, size, c, font, b, 'right');
const bracket = (x, y, c) => line([x - 8, y - 13, x + 6, y, x - 8, y + 13], c, 4);
function trail({ t, u, assets }) {
  fill(grad(65, 15, 892, 723, '#f6f5ec', '#c2d3c0'));
  const k = S(0.213, 0.644, u),
    v = S(0.473, 0.664, u),
    f = S(0.475, 0.73, u);
  type('周末步道', 78, 88, 54, ink, 'bold', 800);
  fade(1 - k, () => type('03  条近郊路线', 365, 83, 24, '#455949'));
  seg(78, 115, 1200, 115, '#1d3f28', 2);
  for (let j of [0, 2]) {
    let y = 144 + j * 175 + k * (j ? 126 : -126);
    fade(1 - S(0.21, 0.48, u), () => {
      rect(79, y, 1121, 155, foam, 8);
      crop(j ? assets.rail : assets.cape, 90, y + 11, 303, 133);
      type(j ? '近郊漫步' : '海岸哨所', 428, y + 68, 41, ink, 'bold', 700);
      type(j ? '铁路步道   /   3.0 km' : '沿崖观景   /   5.2 km', 430, y + 117, 26, '#46564e');
      bracket(1144, y + 75, green);
    });
  }
  const y = 319 - k * 174,
    h = L(155, 517, k),
    press = pulse(0.193, 0.061, u);
  save(640, 389, 0, 1 - 0.016 * press);
  save(-640, -389);
  save();
  shadow('#32411b35', 23, 1, 10);
  rect(79, y, 1121, h, foam, 8, green, 2 + 4 * press);
  end();
  let w = L(303, 1099, k),
    ih = L(133, 260, k);
  crop(assets.lake, 90, y + 11, w, ih, 1 + 0.062 * k, 0.52, 0.54);
  fade(1 - S(0.21, 0.347, u), () => {
    type('松林环线', 428, y + 68, 41, ink, 'bold', 700);
    type('林间环线   /   8.4 km', 430, y + 117, 26, '#46564e');
    dot(1144, y + 75, 33, green);
    bracket(1146, y + 75, foam);
  });
  fade(v, () => {
    let a = y + ih + 87 + (1 - v) * 23;
    type('松林环线', 114, a, 53, ink, 'bold', 800);
    right('8.4  km', 1161, a, 56, green, 'bold', 700);
    seg(116, a + 29, 1166, a + 29, '#a6af95', 2);
  });
  fade(f, () => {
    type('沿湖穿过松林，翻过山脊回到西岸。', 117, y + h - 87, 32, ink);
    type('爬升 320 m      /      约 3 小时', 117, y + h - 35, 27, green, 'bold', 600);
  });
  end();
  end();
}
function standings({ t, u }) {
  fill('#f7f5ea');
  let k = S(0.21, 0.562, u),
    h = S(0.61, 0.79, u);
  paint([0, 0, W, 0, W, 142, 0, 196], '#142327');
  for (let x = 558; x < 1050; x += 27)
    paint([x, 25, x + 13, 25, x - 41, 139, x - 54, 139], x > 945 ? lime : '#2e473e');
  type('越野计时榜', 87, 112, 68, '#fffbe9', 'bold', 800);
  const rows = ['13', '31', '08', '25'],
    names = ['周岩', '方雪', '宋青', '赵林'],
    times = ['26:48', '27:01', u < 0.181 ? '27:16' : '26:31', '27:28'];
  for (let i of [3, 1, 0, 2]) {
    let main = i === 2,
      y =
        202 +
        115 *
          (i + (main ? -2 * k : i === 3 ? 0 : S(0.216 + 0.048 * (1 - i), 0.555 + 0.049 * (1 - i), u)));
    let lift = sin(k * PI),
      x = 97;
    save(main ? x + 42 * lift : x, y + (i === 3 ? (1 - h) * 115 : 0), 0, 1, 1, i === 3 ? h : 1);
    save();
    if (main) shadow('#14232777', 23 * lift, 0, 13 * lift);
    paint([14, 0, 1094, 0, 1074, 100, -6, 100], main ? '#007044' : '#dce2d3');
    end();
    const c = main ? '#fffce8' : ink;
    let rank =
      i +
      1 +
      (i === 2 ? (k > 0.77 ? -2 : k > 0.27 ? -1 : 0) : i === 3 ? 0 : k > (i ? 0.27 : 0.77) ? 1 : 0);
    type('0' + rank, 32, 71, 64, main ? lime : ink, 'bold', 800);
    rect(203, 18, 103, 64, main ? lime : ink, 6);
    center(rows[i], 255, 53, 41, main ? ink : foam, 'mono', 800);
    type(names[i], 390, 69, 49, c, 'bold', 700);
    right(times[i], 1008, 73, 60, c, 'mono', 600);
    if (main) {
      let a = 0.5 + 0.5 * sin(t * 7);
      for (let j = 0; j < 2; j++)
        line(
          [713, 59 + j * 17 - a * 16, 733, 41 + j * 17 - a * 16, 753, 59 + j * 17 - a * 16],
          tint(lime, 0.45 + 0.4 * sin(a * PI)),
          5,
        );
    }
    end();
  }
}
function cursor(x, y, s = 1) {
  save(x, y, -0.11, s);
  shadow('#0007', 9, 3, 3);
  paint([0, 0, 0, 61, 16, 48, 27, 73, 39, 67, 28, 43, 51, 43], '#fff', '#0c1424', 3.2);
  end();
}
function speaker(x, y, s, m, c) {
  save(x, y, 0, s);
  paint([-37, -12, -21, -12, -3, -29, -3, 29, -21, 12, -37, 12], c);
  if (m) {
    seg(9, -13, 34, 13, c, 6);
    seg(34, -13, 9, 13, c, 6);
  } else for (let r of [21, 36]) arc(-2, 0, r, -0.82, 0.82, c, 5);
  end();
}
function silence({ u, t }) {
  const muted = u >= 0.489,
    k = S(0.491, 0.561, u),
    v = ramp(0.489, 0.605, u);
  fill('#101321');
  type('码头雨声', 70, 94, 58, foam, 'bold', 800);
  type('STEREO   /   48 kHz', 372, 90, 26, '#abbcd2', 'mono');
  rect(69, 146, 1142, 324, '#1b2939', 12);
  let head = 145 + 959 * u;
  for (let j = 0; j < 10; j++) {
    const x = 100 + 118 * j;
    seg(x, 198, x, 455, '#80b3c437', 1);
    type('0:' + String(j * 2).padStart(2, '0'), x, 182, 19, '#baced3', 'mono');
  }
  each(187, (i) => {
    let x = 102 + i * 5.82;
    for (let j = 0; j < 2; j++) {
      let y = 263 + j * 124,
        h =
          (5 + 44 * noise(i / 10, 73 + j) + 12 * sin(i * 0.28) ** 2) * (0.38 + 0.72 * hash(i + 137 * j));
      seg(
        x,
        y - h,
        x,
        y + h,
        x > head ? mix('#9be2dd', '#748998', k) : mix('#53e7be', '#89a3ba', k),
        3.8,
      );
    }
  });
  seg(head, 147, head, 470, yellow, 4);
  paint([head - 15, 145, head + 15, 145, head, 168], yellow);
  const click = pulse(0.494, 0.028, u),
    x = 144,
    y = 573;
  save(x, y, 0, 1 - 0.15 * click);
  rect(-66, -58, 132, 116, muted ? '#c64128' : '#9ceacf', 18);
  speaker(0, 0, 1.18, muted, muted ? '#fff' : '#0d2e3d');
  end();
  if (v > 0 && v < 1) dot(x, y, 60 + 83 * E(0, 1, v), null, tint('#ffcf74', 1 - v), 7 * (1 - v));
  type(muted ? '已静音' : '正在试听', 252, 594, 45, foam, 'bold', 700);
  for (let i = 0; i < 27; i++) {
    let count = (1 - k) * (19 + 3 * sin(t * 14) + 3 * sin(t * 6.4));
    rect(669 + 20 * i, 552, 13, 42, i < count ? (i > 20 ? yellow : '#70e4af') : '#334050', 3);
  }
  let a = S(0.069, 0.392, u),
    b = S(0.546, 0.78, u);
  cursor(L(981, 162, a) + 320 * b, L(368, 583, a) + 52 * sin(a * PI) + 61 * b, 0.96 - 0.11 * click);
}
function manual({ u, assets }) {
  fill('#efecdf');
  const k = S(0.115, 0.715, u),
    d = k * 779 + 14 * pulse(0.67, 0.05, u);
  save(0, 158 - d);
  type('01', 83, 76, 30, red, 'mono', 700);
  type('镜头与机身', 174, 79, 56, ink, 'bold', 800);
  type('安装镜头前，请将红色标记对齐。', 85, 148, 29, ink);
  crop(assets.camera, 86, 184, 1074, 226, 1, 0.48, 0.46);
  seg(86, 454, 1164, 454, '#3a433e', 2);
  type('02', 83, 549, 30, red, 'mono', 700);
  type('快门释放', 174, 552, 56, ink, 'bold', 800);
  type('半按快门锁定焦点，全按快门拍摄。', 85, 628, 29, ink);
  seg(86, 718, 1164, 718, '#3a433e', 2);
  save(0, 779);
  type('03', 83, 76, 30, red, 'mono', 700);
  type('对焦距离', 174, 79, 56, ink, 'bold', 800);
  type('从传感器平面到被摄物体的距离。', 85, 148, 30, ink);
  rect(86, 203, 1073, 179, '#1c2127', 9);
  let a = S(0.507, 0.811, u);
  const labels = ['0.3 m', '0.5 m', '1 m', '3 m', '∞'];
  for (let i = 0; i < 41; i++) {
    let x = 170 + 22.5 * i;
    seg(x, 236, x, 236 + (i % 5 ? 17 : i % 10 ? 33 : 52), i === 0 ? red : foam, i % 5 ? 2 : 3.8);
    if (i % 10 === 0)
      center(labels[i / 10], x, 332, i === 40 ? 51 : 34, i === 0 ? '#ff7956' : foam, 'mono', 600);
  }
  let x = 1070 - 900 * a;
  paint([x - 18, 204, x + 18, 204, x, 227], '#ff4f1f');
  type('最近对焦距离', 89, 469, 31, ink);
  right('0.30 m', 1152, 474, 54, red, 'mono', 700);
  end();
  end();
  rect(0, 0, 1280, 146, '#131a1f');
  type('相机使用手册', 78, 91, 51, foam, 'bold', 800);
  type('目录    /    镜头', 781, 87, 25, foam);
  rect(1210, 180, 5, 480, '#aaa69f', 2);
  rect(1207, 184 + 328 * k, 10, 138, ink, 4);
}
module.exports = {
  35: trail,
  36: standings,
  37: silence,
  38: manual,
  crop,
  right,
  cursor,
  speaker,
  bracket,
};

function cloud(x, y, s) {
  save(x, y, 0, s);
  paint(
    'M-134 15 C-162 -27 -130 -70 -76 -55 C-53 -132 44 -126 68 -61 Q103 -66 116 -27 C166 -23 171 30 120 34 L-110 34 Q-130 35 -134 15Z',
    grad(0, -118, 29, 47, '#fffef0', '#ffe7c3', '#9cc4e9', '#7194cf'),
  );
  end();
}
function forecast({ u, t }) {
  fill(grad(0, 0, 1142, 947, '#12164d', '#384889', '#477eb7', '#ff9456'));
  glow(957, 158, 295, 294, '#ffc188', 0.37);
  dot(945, 150, 94, grad(922, 65, 921, 249, '#fff6b4', '#ff9c37'));
  cloud(819 + 13 * t, 240, 0.89);
  cloud(1070 - 11 * t, 191, 0.49);
  type('雾岬天气', 82, 107, 62, '#fff', 'bold', 800);
  let k = S(0.304, 0.553, u),
    a = S(0.277, 0.479, u),
    v = S(0.35, 0.594, u);
  rect(81, 157, 439, 85, '#111844ac', 43);
  const l = 87 + 159 * k,
    r = 245 + 269 * a;
  rect(l, 163, r - l, 73, '#ffda7a', 37);
  center('今天', 167, 204, 34, mix(ink, '#fff', k), 'bold', 700);
  center('未来七天', 375, 204, 34, mix('#fff', ink, a), 'bold', 700);
  rect(57, 321, 1168, 341, '#07153674', 28, '#dfe9ff5c', 1);
  const values = [17, 19, 22, 26, 25, 22, 19],
    week = [22, 24, 26, 23, 19, 21, 24];
  const labels = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];
  const data = values.map((n, j) => L(n, week[j], v));
  const pts = data.map((n, j) => [140 + 166 * j, 550 - (n - 16) * 15]);
  for (let y = 385; y < 589; y += 66) seg(111, y, 1169, y, '#dbe8f642', 1);
  paint([...pts, [1136, 583], [140, 583]], grad(0, 369, 0, 583, '#ffbb526e', '#ffdec000'));
  line(pts, '#ffdc83', 5.5);
  pts.forEach(([x, y], i) => {
    dot(x, y, 10, '#142455', '#ffda76', 5);
    center(round(data[i]) + '°', x, y - 42, 34, '#fff', 'bold', 700);
    fade(1 - v, () => center(labels[i], x, 613 + 17 * v, 25, foam, 'mono'));
    fade(v, () => center('周' + '一二三四五六日'[i], x, 615 - 17 * (1 - v), 26, foam, 'bold', 600));
  });
}
function tape(x, y, a, r) {
  save(x, y, a, r / 122);
  dot(0, 0, 124, '#14161e', '#bab6a4', 3);
  dot(0, 0, 108, null, steel(-91, -91, 86, 113), 24);
  for (let j = 0; j < 6; j++) {
    save(0, 0, (j * T) / 6);
    paint([12, -24, 102, -13, 102, 13, 12, 24], steel(16, -19, 10, 15));
    dot(73, 0, 7, '#30313b');
    end();
  }
  dot(0, 0, 39, steel(-28, -29, 19, 37));
  dot(0, 0, 19, '#112626', '#f5b962', 2);
  rect(-13, -4, 26, 8, '#d7dec3', 3);
  end();
}
function copy({ u }) {
  fill(grad(85, 84, 1187, 715, '#101a20', '#15262e', '#173f45'));
  const p = S(0.037, 0.896, u),
    mb = round(800 * p) / 10,
    pct = mb === 80 ? 100 : min(99, round((mb / 80) * 100)),
    done = mb === 80;
  const axis = 815;
  type('采风录音归档', 80, 105, 54, foam, 'bold', 700);
  type('FIELD  TAPES   /   04', 765, 95, 23, '#93bfb2', 'mono');
  for (let j = 0; j < 2; j++) tape(axis + 83 + j * 201, 285, (j ? -1 : 1) * 12 * p, 91);
  line([811, 306, 866, 444, 1142, 444, 1183, 327], '#ae987b', 4);
  for (let x of [879, 1123]) dot(x, 431, 22, steel(x - 9, 412, x + 13, 459));
  rect(937, 381, 126, 52, '#0b151d', 6, '#7a9087', 2);
  for (let i = 0; i < 11; i++) rect(952 + 9 * i, 391, 4, 29, i % 3 ? '#adccbe' : '#ed713d', 1);
  let used = 0;
  [12, 28, 16, 24].forEach((size, i) => {
    let k = clamp((mb - used) / size),
      y = 208 + 75 * i,
      active = k > 0 && k < 1;
    let c = k === 1 ? '#81e4b9' : active ? yellow : '#5a777c';
    dot(99, y - 10, 16, k === 1 ? c : null, c, 3);
    if (k === 1) line([91, y - 10, 98, y - 3, 108, y - 17], ink, 4);
    if (active) arc(99, y - 10, 9, -PI / 2, T * k - PI / 2, c, 6);
    type(
      ['清晨鸟鸣', '溪流近景', '松林风声', '渡口人声'][i],
      143,
      y,
      30,
      k === 0 ? '#adc3c0' : foam,
      'bold',
      600,
    );
    right(size + ' MB', 436, y, 28, c, 'mono', 600);
    rect(478, y - 18, 237, 12, '#2d5052', 6);
    if (k) rect(478, y - 18, k * 237, 12, c, 6);
    used += size;
  });
  seg(84, 497, 1195, 497, '#79968d88', 2);
  type(done ? '归档完成' : '正在复制', 83, 579, 36, foam, 'bold', 700);
  type(mb.toFixed(1) + '  /  80.0 MB', 303, 577, 28, '#aed3c0', 'mono');
  right(pct + '%', 1199, 583, 78, done ? '#81e4b9' : yellow, 'bold', 700);
  rect(83, 624, 1114, 25, '#08171b', 13);
  if (mb > 0) rect(83, 624, 1114 * (mb / 80), 25, done ? '#81e4b9' : yellow, 13);
}
function ferry({ t, u, assets }) {
  plate(assets.coast, 1.037 + 0.043 * u);
  let k = E(0.067, 0.26, u),
    r = E(0.221, 0.452, u),
    s = E(0.376, 0.595, u),
    a = E(0.56, 0.737, u),
    v = E(0.702, 0.83, u);
  fill(tint('#092134', k * 0.23));
  save(173, 91 + 736 * (1 - k));
  const c = '#07374a',
    blue = '#0058c6';
  save();
  shadow('#0315208a', 40, 0, 22);
  rect(0, 0, 934, 539, foam, 17);
  end();
  save();
  clip(rect(0, 0, 934, 539, foam, 17));
  rect(0, 0, 934, 88, blue);
  type('海岸渡轮', 51, 60, 40, '#fff', 'bold', 700);
  right('COASTAL   FERRY', 888, 57, 24, '#d2eeff', 'mono', 700);
  fade(r, () => {
    let y = 190 + 42 * (1 - r);
    type('雾岬港', 51, y, 55, c, 'bold', 800);
    right('松岛港', 886, y, 55, c, 'bold', 800);
    seg(276, y - 20, 271 + 373 * r, y - 20, blue, 3);
    bracket(268 + 376 * r, y - 20, blue);
    type('单程航行  45  分钟', 55, y + 53, 25, '#395762');
  });
  fade(s, () => {
    save(0, 24 * (1 - s));
    rect(51, 274, 832, 88, '#d8e7ea', 7);
    type('09:20', 70, 336, 48, c, 'mono', 700);
    type('上午班次', 344, 331, 29, c);
    right('10:05  抵达', 850, 333, 32, c, 'bold', 700);
    end();
  });
  for (let i = 0; i < 44; i++) seg(31 + i * 20, 395, 41 + i * 20, 395, '#7d9295', 2);
  for (let x of [0, 934]) dot(x, 395, 18, c);
  fade(a, () => {
    type('¥ 48', 52, 489, 52, c, 'bold', 800);
    type('余票 18 张', 233, 484, 29, c, 'bold', 600);
  });
  fade(v, () => {
    save(729, 466, 0, 0.87 + 0.13 * v);
    rect(-150, -42, 300, 84, blue, 8);
    center('购买船票', 0, 3, 34, '#fff', 'bold', 700);
    end();
  });
  end();
  end();
}
Object.assign(module.exports, { 39: forecast, 40: copy, 41: ferry, tape, cloud });
