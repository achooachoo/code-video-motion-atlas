// Four short interactive examples for the rendering guide.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const cv = $('demo'),
    c = cv.getContext('2d'),
    W = cv.width,
    H = cv.height;
  const green = '#a1e1cc',
    yellow = '#ffd27a',
    white = '#eef4e9',
    muted = '#83a29c',
    ink = '#192830',
    line = '#3b5658';
  let active = false,
    raf = 0;
  function dot(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }
  function stroke(pts, col, l = 2) {
    c.strokeStyle = col;
    c.lineWidth = l;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  function txt(s, x, y, col = muted, size = 14) {
    c.font = size + 'px Consolas, sans-serif';
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  const series = [
    [0, 38],
    [0.09, 52],
    [0.23, 40],
    [0.37, 67],
    [0.57, 50],
    [0.68, 77],
    [0.8, 65],
    [1, 92],
  ];
  function chart(u) {
    const X = (t) => 45 + 555 * t,
      Y = (v) => 203 - 1.55 * v;
    for (let y of [25, 50, 75, 100]) {
      stroke(
        [
          [45, Y(y)],
          [609, Y(y)],
        ],
        line,
        1,
      );
      txt(y, 10, Y(y) + 4);
    }
    let pts = series.filter((p) => p[0] <= u);
    let next = series.find((p) => p[0] > u);
    let [t, v] = pts[pts.length - 1];
    if (next) {
      v += ((next[1] - v) * (u - t)) / (next[0] - t);
      pts.push([u, v]);
    }
    let arr = pts.map(([x, y]) => [X(x), Y(y)]);
    stroke(arr, green, 5);
    dot(X(u), Y(v), 6, yellow);
    txt('f ' + Math.round(u * 60), Math.min(X(u) + 12, 556), Y(v) - 10, white, 15);
    txt('t / s', 566, 225);
  }
  function wipe(u) {
    function sourceA() {
      c.fillStyle = '#edba62';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 13; i++) {
        c.strokeStyle = ink;
        c.lineWidth = 4;
        c.beginPath();
        c.arc(100, 130, 10 + i * 18, 0, 7);
        c.stroke();
      }
    }
    function sourceB() {
      c.fillStyle = '#315658';
      c.fillRect(0, 0, W, H);
      for (let j = -1; j < 9; j++)
        for (let i = 0; i < 20; i++) dot(8 + 36 * i, 12 + 31 * j + (i % 2) * 7, 4, green);
      dot(430, 125, 58, white);
      dot(430, 125, 40, '#315658');
    }
    sourceA();
    let x = -100 + u * (W + 200);
    c.save();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(x + 90, 0);
    c.lineTo(x - 90, H);
    c.lineTo(0, H);
    c.clip();
    sourceB();
    c.restore();
  }
  function simulate() {
    let poses = [],
      y = 35,
      v = 0;
    for (let n = 0; n <= 120; n++) {
      if (n % 2 === 0) poses.push(y);
      v += 620 / 60;
      y += v / 60;
      if (y > 179) {
        y = 179;
        v = -Math.abs(v) * 0.73;
      }
    }
    return poses;
  }
  const poses = simulate();
  function sim(u) {
    let n = Math.round(u * 60),
      xx = (i) => 45 + 9.2 * i;
    stroke(
      [
        [22, 196],
        [630, 196],
      ],
      line,
      2,
    );
    for (let i = 0; i < n; i += 3) dot(xx(i), poses[i], 2.2, muted);
    dot(xx(n), poses[n], 16, yellow);
    dot(xx(n) - 5, poses[n] - 5, 3.5, white);
    txt('cache[' + n + ']', 28, 27);
  }
  const sr = 2000,
    N = 2 * sr,
    signal = Float32Array.from({ length: N }, (_, i) => {
      let t = i / sr;
      return Math.sin(t * 2 * Math.PI * 33) * (0.08 + 0.8 * Math.pow(Math.sin(Math.PI * t * 1.5), 6));
    });
  function audio(u) {
    let f = Math.round(u * 60),
      env = [];
    for (let k = 0; k <= 60; k++) {
      let mid = Math.min(N - 1, Math.round((k * sr) / 30)),
        s = 0,
        num = 0;
      for (let j = Math.max(0, mid - 30); j <= Math.min(mid + 30, N - 1); j++) {
        s += signal[j] * signal[j];
        num++;
      }
      env.push(Math.sqrt(s / num));
    }
    let ap = [];
    for (let x = 0; x < 440; x++) {
      let k = Math.floor((x / 440) * (N - 1));
      ap.push([26 + x, 120 + signal[k] * 65]);
    }
    stroke(ap, line, 1);
    stroke(
      env.map((v, k) => [26 + k * 7.25, 166 - v * 155]),
      green,
      3,
    );
    let x = 26 + f * 7.25;
    stroke(
      [
        [x, 38],
        [x, 195],
      ],
      yellow,
      1,
    );
    dot(x, 166 - env[f] * 155, 4, yellow);
    dot(553, 115, 18 + 70 * env[f], green);
    txt('RMS ' + env[f].toFixed(2), 509, 211, white, 14);
  }
  const samples = en
    ? {
        chart: [
          chart,
          'Sample data. The endpoint follows elapsed time and the readout updates at the reveal boundary.',
        ],
        wipe: [wipe, 'Two drawn scenes share one moving wipe boundary.'],
        sim: [
          sim,
          'Fixed-step simulation. Run 60 steps per second and sample the cached bounce at 30 fps.',
        ],
        audio: [
          audio,
          'Silent synthetic signal. The short-window RMS of the waveform controls the circle radius.',
        ],
      }
    : {
        chart: [chart, '示例数据 · 端点按真实时间间隔移动，读数随裁切位置更新。'],
        wipe: [wipe, '自绘双画面 · 同一条方向边界控制两幅画面的显隐。'],
        sim: [sim, '固定步长模拟 · 每秒推演 60 步，以 30 fps 读取缓存的弹跳高度。'],
        audio: [audio, '合成信号，无声演示 · 波形短窗的 RMS 控制圆的半径。'],
      };
  function show(n) {
    n = Math.max(0, Math.min(60, n));
    $('frame').value = n;
    $('counter').value = n + ' / 60';
    c.fillStyle = ink;
    c.fillRect(0, 0, W, H);
    let [fn, desc] = samples[$('example').value];
    fn(n / 60);
    $('caption').textContent = desc;
  }
  function stop() {
    active = false;
    cancelAnimationFrame(raf);
    $('play').textContent = en ? 'Play' : '播放';
  }
  $('frame').oninput = () => {
    stop();
    show(+$('frame').value);
  };
  $('example').onchange = () => {
    stop();
    show(34);
  };
  $('play').onclick = () => {
    if (active) {
      stop();
      return;
    }
    let t0 = performance.now();
    active = true;
    $('play').textContent = en ? 'Pause' : '暂停';
    show(0);
    function go(now) {
      let n = Math.min(60, Math.floor(((now - t0) * 30) / 1000));
      show(n);
      if (n < 60) raf = requestAnimationFrame(go);
      else stop();
    }
    raf = requestAnimationFrame(go);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  for (const node of cv.closest('section').querySelectorAll('details'))
    node.addEventListener('toggle', () => {
      if (!node.open) stop();
    });
  show(34);
})();
