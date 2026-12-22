// 038 滚动与吸附：剖开的公寓楼。手指一拨，楼层飞快滚过，吸附到七楼——楼层名牌正好停在固定顶栏下面，
// 左侧电梯面板（固定目录）跟着亮到 7，屋里的生日派对随即开场：拉炮、吹蜡烛。
import { seg, ease, keys, clamp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 5.625;
const FH = 850, BAR = 132, BX = 330, BW = 1430, SNAP = 2.75, POP = 3.15, BLOW = 4.45;

const rrect = (x, a, b, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const circle = (x, a, b, r, fill) => { x.fillStyle = fill; x.beginPath(); x.arc(a, b, r, 0, 6.2832); x.fill(); };
const ellipse = (x, a, b, rx, ry, fill, rot = 0) => { x.fillStyle = fill; x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, 6.2832); x.fill(); };
const poly = (x, pts, fill) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
const line = (x, pts, color, w) => { x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
const txt = (x, s, a, b, size, color, weight = 700, align = 'left') => { x.fillStyle = color; x.font = `${weight} ${size}px "Microsoft YaHei"`; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, a, b); };
const shadowed = (x, fn, blur = 14, dx = -12, dy = 10, a = 0.25) => { x.save(); x.shadowColor = `rgba(40,20,20,${a})`; x.shadowBlur = blur; x.shadowOffsetX = dx; x.shadowOffsetY = dy; fn(); x.restore(); };

const FLOORS = [
  { n: 1, name: '门厅', wall: '#f3b45a', floor: '#a8643c' }, { n: 2, name: '洗衣房', wall: '#8fd3d0', floor: '#d8dde0' },
  { n: 3, name: '书房', wall: '#c9574c', floor: '#7a4a2c' }, { n: 4, name: '琴房', wall: '#8e7bd0', floor: '#8a5a38' },
  { n: 5, name: '画室', wall: '#f6efdf', floor: '#b98a58' }, { n: 6, name: '卧室', wall: '#5f8fd6', floor: '#9a6a44' },
  { n: 7, name: '生日派对', wall: '#ffd45e', floor: '#c27a4a' }, { n: 8, name: '露台', wall: '#a8dca0', floor: '#b08a68' },
];

// 房间外壳：墙、右上来的窗光、天花板和墙角的阴影、地板
function shell(x, f) {
  x.fillStyle = f.wall; x.fillRect(0, 0, BW, FH);
  let g = x.createLinearGradient(BW, 0, 0, FH); g.addColorStop(0, 'rgba(255,255,230,.30)'); g.addColorStop(0.55, 'rgba(255,255,230,0)'); g.addColorStop(1, 'rgba(60,20,60,.16)'); x.fillStyle = g; x.fillRect(0, 0, BW, FH);
  g = x.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, 'rgba(50,20,30,.30)'); g.addColorStop(1, 'rgba(50,20,30,0)'); x.fillStyle = g; x.fillRect(0, 0, BW, 90);
  x.fillStyle = f.floor; x.fillRect(0, 700, BW, 120);
  x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, 700, BW, 8); for (let i = 0; i < 12; i++) x.fillRect(i * 130 + 40, 708, 3, 112);
  // 楼板剖面
  x.fillStyle = '#f4ece0'; x.fillRect(0, 820, BW, 30); x.fillStyle = '#c9bba8'; x.fillRect(0, 844, BW, 6);
}
function win(x, a, b, w, h) {
  shadowed(x, () => rrect(x, a, b, w, h, 12, '#fffaf0'));
  const g = x.createLinearGradient(a, b, a, b + h); g.addColorStop(0, '#5fb4ee'); g.addColorStop(1, '#d4f0ff'); rrect(x, a + 16, b + 16, w - 32, h - 32, 6, g);
  ellipse(x, a + w * 0.38, b + h * 0.7, w * 0.2, h * 0.09, '#fff'); ellipse(x, a + w * 0.5, b + h * 0.63, w * 0.12, h * 0.11, '#fff');
  x.fillStyle = '#fffaf0'; x.fillRect(a + w / 2 - 7, b + 10, 14, h - 20); x.fillRect(a + 10, b + h / 2 - 7, w - 20, 14);
  rrect(x, a - 12, b + h - 4, w + 24, 20, 6, '#e8ddc8');
}
function plant(x, a, b, s = 1) {
  for (let i = 0; i < 11; i++) { const an = -2.9 + i * 0.27, L = (90 + 60 * hash(i, a)) * s; ellipse(x, a + Math.cos(an) * L * 0.55, b - 80 * s + Math.sin(an) * L, L * 0.34, L * 0.13, i % 2 ? '#2f8a4c' : '#48a85a', an); }
  shadowed(x, () => poly(x, [[a - 48 * s, b - 82 * s], [a + 48 * s, b - 82 * s], [a + 34 * s, b], [a - 34 * s, b]], '#d96f3e'));
}

const DECOR = {
  1(x) { // 门厅：信箱墙、自行车、单元门
    shadowed(x, () => rrect(x, 90, 250, 400, 300, 10, '#7c4b2a'));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { rrect(x, 106 + i * 96, 266 + j * 70, 84, 58, 6, '#e8c27a'); x.fillStyle = '#5a3418'; x.fillRect(126 + i * 96, 282 + j * 70, 44, 7); }
    shadowed(x, () => rrect(x, 1090, 200, 260, 500, [130, 130, 0, 0], '#2f7f86')); rrect(x, 1122, 250, 196, 230, [98, 98, 6, 6], '#bfe8f2'); circle(x, 1130, 520, 14, '#ffd86a');
    const wheel = (a) => { x.strokeStyle = '#33333b'; x.lineWidth = 16; x.beginPath(); x.arc(a, 610, 82, 0, 7); x.stroke(); x.lineWidth = 3; for (let k = 0; k < 8; k++) line(x, [[a, 610], [a + 78 * Math.cos(k * 0.785), 610 + 78 * Math.sin(k * 0.785)]], '#888', 3); };
    wheel(640); wheel(880); line(x, [[640, 610], [710, 500], [830, 505], [760, 612], [640, 610]], '#e8392f', 15); line(x, [[710, 500], [760, 612]], '#e8392f', 15); line(x, [[880, 610], [818, 470], [858, 462]], '#e8392f', 14); line(x, [[710, 500], [700, 470], [672, 470]], '#33333b', 14);
    plant(x, 1000, 700, 1);
  },
  2(x) { // 洗衣房
    for (let i = 0; i < 3; i++) { const a = 170 + i * 270; shadowed(x, () => rrect(x, a, 390, 240, 310, 24, '#fdfdfb')); rrect(x, a + 24, 408, 120, 36, 8, '#d5dde2'); circle(x, a + 200, 426, 20, '#ff8a5c'); circle(x, a + 120, 565, 92, '#aab4bc'); circle(x, a + 120, 565, 72, '#3f86b8');
      ellipse(x, a + 105, 585, 45, 26, i === 0 ? '#e8577a' : i === 1 ? '#ffd45e' : '#7fc86a', 0.4); line(x, [[a + 75, 535], [a + 100, 515]], 'rgba(255,255,255,.8)', 10); }
    line(x, [[90, 180], [520, 215], [960, 180]], '#66706e', 4);
    const cloth = (a, b, c) => poly(x, [[a, b], [a + 40, b - 8], [a + 90, b], [a + 125, b + 45], [a + 98, b + 60], [a + 90, b + 46], [a + 90, b + 140], [a, b + 140], [a, b + 46], [a - 10, b + 60], [a - 36, b + 45]], c);
    cloth(180, 200, '#ff7b6b'); cloth(420, 215, '#fff'); cloth(690, 200, '#ffd45e');
    win(x, 1060, 160, 270, 260); rrect(x, 1090, 600, 220, 100, 18, '#c9975a'); ellipse(x, 1200, 600, 100, 36, '#8fb8e8'); ellipse(x, 1160, 590, 50, 24, '#fff');
  },
  3(x) { // 书房
    shadowed(x, () => rrect(x, 110, 150, 640, 560, 10, '#8a5530'));
    const cols = ['#e8c14a', '#3f8f7a', '#e05a4a', '#4a6fb8', '#f2ead8', '#9a5ab0', '#e88a3a'];
    for (let j = 0; j < 3; j++) { rrect(x, 130, 172 + j * 176, 600, 156, 4, '#5a331c'); let a = 138; let i = 0; while (a < 700) { const w = 28 + 30 * hash(i, j, 7), h = 100 + 48 * hash(i, j, 8); rrect(x, a, 328 + j * 176 - h, w, h, 3, cols[Math.floor(hash(i, j, 9) * 7)]); x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(a + 4, 328 + j * 176 - h + 16, w - 8, 7); a += w + 3; i++; } }
    shadowed(x, () => rrect(x, 890, 450, 250, 250, [100, 100, 20, 20], '#2f7f6e')); rrect(x, 860, 570, 70, 130, 30, '#38947f'); rrect(x, 1100, 570, 70, 130, 30, '#38947f'); rrect(x, 915, 590, 200, 70, 24, '#46a890');
    line(x, [[1280, 700], [1280, 330]], '#3b2a20', 12); poly(x, [[1210, 340], [1350, 340], [1320, 240], [1240, 240]], '#ffe7a0'); win(x, 880, 150, 260, 230);
  },
  4(x) { // 琴房
    shadowed(x, () => rrect(x, 190, 380, 520, 320, 16, '#2b2530')); rrect(x, 190, 505, 520, 66, 6, '#fbf7ee'); for (let i = 1; i < 16; i++) { x.fillStyle = '#c9c2b4'; x.fillRect(190 + i * 32.5, 505, 3, 66); if (![3, 7, 10, 14].includes(i)) rrect(x, 180 + i * 32.5, 505, 20, 40, 3, '#1c1820'); }
    rrect(x, 210, 400, 480, 70, 10, '#453c4c'); rrect(x, 220, 590, 40, 110, 8, '#1c1820'); rrect(x, 640, 590, 40, 110, 8, '#1c1820');
    shadowed(x, () => ellipse(x, 960, 610, 108, 90, '#e0922f')); ellipse(x, 960, 500, 78, 66, '#e0922f'); circle(x, 960, 560, 36, '#4a2a14'); rrect(x, 942, 210, 36, 280, 8, '#7a4a24'); rrect(x, 928, 170, 64, 70, 12, '#4a2a14'); line(x, [[950, 240], [950, 640]], '#f4ead0', 3); line(x, [[970, 240], [970, 640]], '#f4ead0', 3);
    for (const [a, b, c] of [[310, 250, '#ffe27a'], [520, 170, '#fff'], [760, 290, '#ff9fb8']]) { ellipse(x, a, b + 60, 24, 17, c, -0.4); line(x, [[a + 21, b + 55], [a + 21, b - 14], [a + 48, b + 8]], c, 9); }
    win(x, 1110, 170, 240, 300); plant(x, 1240, 700, 0.9);
  },
  5(x) { // 画室
    const art = (a, b, w, h, c1, c2) => { shadowed(x, () => rrect(x, a, b, w, h, 6, '#fff')); rrect(x, a + 14, b + 14, w - 28, h - 28, 2, c1); circle(x, a + w * 0.62, b + h * 0.42, Math.min(w, h) * 0.2, c2); };
    art(110, 170, 230, 280, '#4aa3d8', '#ffd45e'); art(370, 240, 200, 180, '#e8577a', '#fff'); art(110, 480, 200, 170, '#46a86a', '#f28a3a');
    line(x, [[720, 700], [800, 230], [890, 700]], '#9a6a38', 18); line(x, [[800, 230], [810, 700]], '#9a6a38', 14);
    shadowed(x, () => rrect(x, 660, 290, 290, 250, 8, '#fff')); ellipse(x, 805, 470, 130, 55, '#57b36a'); circle(x, 860, 370, 46, '#ffb03a'); ellipse(x, 750, 440, 60, 90, '#2f7f4c'); rrect(x, 650, 540, 310, 26, 8, '#b98a58');
    shadowed(x, () => rrect(x, 1030, 560, 300, 30, 10, '#c9975a')); line(x, [[1060, 590], [1050, 700]], '#9a6a38', 16); line(x, [[1300, 590], [1310, 700]], '#9a6a38', 16);
    for (const [a, c] of [[1070, '#e8392f'], [1140, '#2a8cd8'], [1210, '#ffd45e'], [1280, '#8a57c9']]) { rrect(x, a - 24, 500, 48, 60, 8, '#dbe4ea'); rrect(x, a - 24, 520, 48, 40, [0, 0, 8, 8], c); line(x, [[a, 520], [a + 20, 440]], '#9a6a38', 9); }
    win(x, 1060, 140, 270, 240);
  },
  6(x) { // 卧室
    win(x, 180, 150, 300, 260); poly(x, [[150, 130], [230, 130], [190, 430], [140, 430]], '#ffd45e'); poly(x, [[430, 130], [510, 130], [520, 430], [470, 430]], '#ffd45e');
    shadowed(x, () => rrect(x, 620, 420, 60, 280, 20, '#7a4a2a')); rrect(x, 650, 570, 640, 80, 20, '#fdf8ee'); rrect(x, 1270, 500, 50, 200, 18, '#7a4a2a'); rrect(x, 660, 650, 620, 30, 6, '#8a5a34');
    ellipse(x, 770, 555, 90, 40, '#fff'); circle(x, 800, 520, 52, '#f2c29a'); ellipse(x, 790, 488, 56, 30, '#4a2c1c', -0.15); line(x, [[800, 522], [818, 522]], '#4a2c1c', 5);
    shadowed(x, () => rrect(x, 840, 510, 440, 130, [90, 30, 16, 16], '#ff8f7a'), 10, -8, 8); for (let i = 0; i < 6; i++) circle(x, 910 + i * 68, 560 + (i % 2) * 36, 14, '#ffe7a0');
    txt(x, 'z', 880, 450, 56, '#fff'); txt(x, 'z', 930, 390, 74, '#fff'); txt(x, 'Z', 995, 315, 90, '#fff');
    rrect(x, 420, 580, 140, 120, 10, '#c9975a'); line(x, [[490, 580], [490, 520]], '#555', 10); poly(x, [[440, 530], [540, 530], [520, 466], [460, 466]], '#ff8f7a');
  },
  7(x) { // 派对：墙上的东西（人和蛋糕每帧画）
    win(x, 90, 210, 250, 290); win(x, 1110, 210, 250, 290);
    line(x, [[380, 130], [720, 210], [1060, 130]], '#8a5a34', 5);
    const colors = ['#e8392f', '#2a8cd8', '#3fae5a', '#8a57c9', '#ff6fa5'];
    '生日快乐'.split('').forEach((c, i) => { const a = [458, 576, 824, 942][i], u = (a - 380) / 680, b = 130 + 160 * u * (1 - u) * 2 + 14; shadowed(x, () => poly(x, [[a - 56, b], [a + 56, b], [a + 56, b + 96], [a, b + 130], [a - 56, b + 96]], colors[i]), 8, -6, 6, 0.2); txt(x, c, a, b + 56, 66, '#fff', 700, 'center'); });
  },
  8(x) { // 露台
    for (let i = 0; i < 14; i++) rrect(x, 80 + i * 96, 520, 20, 190, 6, '#fff'); rrect(x, 60, 500, 1300, 30, 8, '#fff'); plant(x, 300, 700, 1.3); plant(x, 1100, 700, 1.1);
  },
};

const CACHE = [];
function person(x, a, b, o) {
  const { shirt, hair, skin = '#f6c8a0', s = 1, clap = 0, up = 0, hat, long = false, puff = 0, smile = 1 } = o;
  x.save(); x.translate(a, b); x.scale(s, s);
  if (long) rrect(x, -84, -300, 168, 190, [84, 84, 40, 40], hair);
  shadowed(x, () => rrect(x, -88, -150, 176, 230, [80, 80, 20, 20], shirt), 12, -10, 6, 0.22);
  circle(x, 0, -222, 74, skin); ellipse(x, 0, -268, 76, 40, hair); circle(x, -52, -250, 30, hair); circle(x, 52, -250, 30, hair);
  if (up > 0.5) { line(x, [[-24, -232], [-12, -240], [0, -232]], 'transparent', 1); line(x, [[-38, -222], [-26, -232], [-14, -222]], '#3a2418', 7); line(x, [[14, -222], [26, -232], [38, -222]], '#3a2418', 7); }
  else { circle(x, -26, -224, 8, '#3a2418'); circle(x, 26, -224, 8, '#3a2418'); }
  circle(x, -46, -200, 13, 'rgba(240,110,110,.45)'); circle(x, 46, -200, 13, 'rgba(240,110,110,.45)');
  if (puff) circle(x, 0, -190, 13, '#8a3430'); else if (up > 0.5) { x.fillStyle = '#8a3430'; x.beginPath(); x.arc(0, -198, 22, 0, Math.PI); x.fill(); } else line(x, [[-18 * smile, -192], [0, -182], [18 * smile, -192]], '#8a3430', 7);
  if (hat) { poly(x, [[-46, -284], [46, -284], [6, -390]], hat); line(x, [[-28, -312], [30, -318]], '#fff', 9); circle(x, 6, -394, 15, '#fff'); }
  // 手臂：拍手或举起
  for (const d of [-1, 1]) {
    const sx = d * 70, sy = -110;
    const hx = d * (26 + 34 * (1 - clap)) * (1 - up) + d * 132 * up, hy = -92 * (1 - up) - 270 * up;
    line(x, [[sx, sy], [d * (108 + 20 * up) , -60 - 120 * up], [hx, hy]], shirt, 34); circle(x, hx, hy, 24, skin);
  }
  x.restore();
}

function balloon(x, a, b, c, t, i) {
  const dx = Math.sin(t * 1.7 + i * 2) * 9, dy = Math.sin(t * 2.1 + i) * 7;
  line(x, [[a + dx, b + dy + 74], [a + dx * 0.3 + 10, b + 160], [a, b + 250]], 'rgba(90,60,40,.6)', 3);
  shadowed(x, () => ellipse(x, a + dx, b + dy, 62, 76, c), 16, -14, 14, 0.2); ellipse(x, a + dx - 22, b + dy - 30, 13, 22, 'rgba(255,255,255,.65)', 0.5); poly(x, [[a + dx - 9, b + dy + 72], [a + dx + 9, b + dy + 72], [a + dx, b + dy + 86]], c);
}

// 派对层每帧的部分，坐标相对本层左上角
function party(x, t) {
  const cheer = seg(t, BLOW + 0.3, BLOW + 0.45), pop = seg(t, POP, POP + 0.12);
  const alive = t > POP - 0.3;
  const clap = alive && t < BLOW - 0.35 ? 0.5 + 0.5 * Math.sin(t * 15) : 0.3;
  const rise = (d) => seg(t, SNAP + d, SNAP + 0.55 + d, ease.arrive);
  [[150, 440, '#e8392f'], [250, 300, '#2a8cd8'], [1220, 300, '#8a57c9'], [1330, 440, '#3fae5a']].forEach(([a, b, c], i) => balloon(x, a, b + (1 - rise(i * 0.07)) * 420, c, t, i));
  const hop = (k) => -Math.abs(Math.sin((t - BLOW - 0.3) * 8 + k)) * 24 * cheer;
  person(x, 350, 690 + hop(1), { shirt: '#3f8fd0', hair: '#3a2418', s: 0.98, clap, up: cheer, hat: '#e8392f' });
  person(x, 1010, 690 + hop(2), { shirt: '#3fae5a', hair: '#6a3a1c', long: true, s: 0.96, clap, up: cheer, hat: '#8a57c9', skin: '#e8ae80' });
  person(x, 495, 640 + hop(3), { shirt: '#ff6fa5', hair: '#20160f', long: true, s: 0.84, clap, up: cheer });
  // 寿星：吹蜡烛时身子往前凑
  const lean = seg(t, BLOW - 0.35, BLOW - 0.1) * (1 - seg(t, BLOW + 0.2, BLOW + 0.35));
  person(x, 700, 556 + lean * 30 + hop(0), { shirt: '#e8392f', hair: '#4a2c1c', s: 0.98, clap: 0.2, up: cheer * 0.58, hat: '#2a8cd8', puff: lean > 0.6 ? 1 : 0, smile: 1.2 });
  // 长桌
  shadowed(x, () => rrect(x, 210, 610, 1010, 46, 16, '#fff8ec'), 18, -10, 16, 0.3);
  for (let i = 0; i < 17; i++) { x.fillStyle = i % 2 ? '#ff8f7a' : '#fff8ec'; x.beginPath(); x.arc(240 + i * 60, 656, 30, 0, Math.PI); x.fill(); }
  rrect(x, 290, 650, 34, 80, 6, '#9a6438'); rrect(x, 1110, 650, 34, 80, 6, '#9a6438');
  // 蛋糕
  const cx = 700;
  ellipse(x, cx, 612, 176, 24, '#cfd8de');
  shadowed(x, () => rrect(x, cx - 146, 535, 292, 76, 18, '#ff9fb8'), 12, -10, 8); rrect(x, cx - 146, 527, 292, 30, 14, '#fff6f0'); for (let i = 0; i < 9; i++) ellipse(x, cx - 128 + i * 32, 555, 14, 12 + 10 * hash(i, 5), '#fff6f0');
  rrect(x, cx - 96, 478, 192, 56, 16, '#ffd45e'); rrect(x, cx - 96, 470, 192, 24, 12, '#fff6f0'); for (let i = 0; i < 6; i++) ellipse(x, cx - 80 + i * 32, 494, 13, 9 + 8 * hash(i, 6), '#fff6f0');
  for (let i = 0; i < 7; i++) circle(x, cx - 126 + i * 42, 588, 10, '#e8392f');
  for (let i = 0; i < 5; i++) {
    const a = cx - 66 + i * 33; rrect(x, a - 6, 436, 12, 38, 4, i % 2 ? '#2a8cd8' : '#3fae5a');
    const out = BLOW + i * 0.035;
    if (t < out) { const fl = 1 + 0.16 * Math.sin(t * 23 + i * 2.3), lean2 = lean * 12;
      const g = x.createRadialGradient(a, 420, 0, a, 420, 36); g.addColorStop(0, 'rgba(255,230,140,.75)'); g.addColorStop(1, 'rgba(255,200,80,0)'); circle(x, a, 420, 36, g);
      ellipse(x, a + lean2, 421, 8, 15 * fl, '#ff8a1f', lean2 * 0.05); ellipse(x, a + lean2 * 0.6, 425, 4, 8, '#fff3b0'); }
    else { const k = (t - out); for (let j = 0; j < 4; j++) { const kk = k - j * 0.1; if (kk > 0 && kk < 1) circle(x, a + 14 * Math.sin(kk * 6 + i) + kk * 16, 425 - kk * 150, 8 + 14 * kk, `rgba(120,110,130,${0.45 * (1 - kk)})`); } }
  }
  // 拉炮纸花
  const k = t - POP;
  if (k > 0) {
    const cols = ['#e8392f', '#2a8cd8', '#3fae5a', '#8a57c9', '#ff6fa5', '#fff', '#ff8a1f'];
    for (const [ox, dir] of [[250, 1], [1180, -1]]) for (let i = 0; i < 70; i++) {
      const sp = 500 + 900 * hash(i, ox, 1), an = -1.35 + (hash(i, ox, 2) - 0.5) * 1.1 + dir * 0.55;
      const d = (1 - Math.exp(-k * 2.6)) / 2.6, px = ox + Math.cos(an) * sp * d + Math.sin(k * 6 + i) * 12, py = 560 + Math.sin(an) * sp * d + 110 * k * k + 26 * k;
      if (py > 752) { rrect(x, px, 752 - hash(i, 9) * 40, 18, 9, 2, cols[i % 7]); continue; }
      x.save(); x.translate(px, py); x.rotate(k * (3 + 6 * hash(i, 3)) + i); x.scale(1, Math.cos(k * 9 + i)); x.fillStyle = cols[i % 7]; x.fillRect(-10, -7, 20, 14); x.restore();
    }
  }
  for (const [ox, dir] of [[250, 1], [1180, -1]]) { const e = seg(t, SNAP + 0.1, SNAP + 0.3); if (e <= 0) continue; x.save(); x.globalAlpha = e; x.translate(ox - dir * 30, 590 + pop * 6); x.rotate(dir * 0.75); poly(x, [[-10, 60], [10, 60], [34, -30], [-34, -30]], '#ffb03a'); line(x, [[-22, 14], [26, 0]], '#e8392f', 14); ellipse(x, 0, -30, 34, 11, '#8a4a18'); x.restore(); }
}

// 页面滚动量：0 = 停在一楼，6 = 停在七楼
const scroll = (t) => keys(t, [[0, 0], [0.55, 0], [0.82, 0.3, (v) => v * v], [1.5, 3.9, (v) => v], [2.5, 6.13, (v) => 1 - (1 - v) ** 2.6], [SNAP + 0.03, 6, ease.move]]);

function sky(x, s, t) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4fb0f0'); g.addColorStop(1, '#c2ebff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const y = ((i * 310 + s * 240) % 1700) - 250, a = i % 2 ? 1830 + 50 * hash(i, 1) : 80 + 200 * hash(i, 2); ellipse(x, a, y, 130, 40, '#fff'); ellipse(x, a - 30, y - 28, 62, 44, '#fff'); ellipse(x, a + 40, y - 16, 56, 34, '#fff'); }
}

function building(x, t) {
  const s = scroll(t), camY = (7 - s) * FH; // 世界坐标：第 n 层顶 = (8-n)*FH
  for (let n = 1; n <= 8; n++) {
    const y = BAR + (8 - n) * FH - camY; if (y > H || y + FH < BAR - 10) continue;
    x.drawImage(CACHE[n], BX, y);
    if (n === 7) { x.save(); x.translate(BX, y); x.beginPath(); x.rect(0, 0, BW, 848); x.clip(); party(x, t); x.restore(); }
    // 楼层名牌
    const hit = n === 7 ? Math.sin(Math.PI * seg(t, SNAP, SNAP + 0.35)) : 0;
    const label = `${n} 楼 · ${FLOORS[n - 1].name}`; x.font = '700 58px "Microsoft YaHei"'; const w = x.measureText(label).width + 80;
    x.save(); x.translate(BX + 26, y + 22); x.scale(1 + hit * 0.08, 1 + hit * 0.08);
    shadowed(x, () => rrect(x, 0, 0, w, 96, 20, n === 7 && t > SNAP ? '#e8392f' : '#fffaf0'), 14, -6, 8); txt(x, label, 40, 51, 58, n === 7 && t > SNAP ? '#fff' : '#3a2a24'); x.restore();
  }
  // 外墙剖面
  const top = BAR, bottom = Math.min(H, BAR + 8 * FH - camY);
  for (const [a, w] of [[BX - 36, 36], [BX + BW, 36]]) { x.fillStyle = '#f4ece0'; x.fillRect(a, top, w, bottom - top); x.fillStyle = '#c9bba8'; x.fillRect(a + (a < BX ? w - 8 : 0), top, 8, bottom - top); }
  // 地面
  const gy = BAR + 8 * FH - camY;
  if (gy < H) { x.fillStyle = '#6cbf5a'; x.fillRect(0, gy, W, H - gy); x.fillStyle = '#8a6a48'; x.fillRect(0, gy + 26, W, H - gy - 26); }
}

// 固定不动的部分：顶栏和电梯面板
function chrome(x, t) {
  const s = scroll(t), floor = Math.round(clamp(s, 0, 7)) + 1;
  x.save(); x.shadowColor = 'rgba(30,40,70,.3)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, BAR); x.restore();
  txt(x, '幸福里 8 号楼', 60, 68, 54, '#27344a');
  txt(x, `当前楼层  ${floor} 楼`, 1500, 68, 44, '#e8392f', 700, 'right');
  // 电梯面板
  shadowed(x, () => rrect(x, 70, 176, 190, 868, 95, '#39445c'), 26, -8, 14, 0.35);
  const by = (n) => 966 - (n - 1) * 102;
  const lit = by(clamp(s, 0, 7) + 1);
  circle(x, 165, lit, 49, '#ffd45e');
  for (let n = 1; n <= 8; n++) { const on = Math.abs(by(n) - lit) < 50; x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.beginPath(); x.arc(165, by(n), 43, 0, 7); x.stroke(); txt(x, String(n), 165, by(n) + 3, 52, on ? '#3a2a10' : '#fff', 700, 'center'); }
  // 到站提示圈
  const k = seg(t, SNAP, SNAP + 0.5, (v) => v);
  if (k > 0 && k < 1) { x.strokeStyle = `rgba(255,212,94,${1 - k})`; x.lineWidth = 10 * (1 - k) + 2; x.beginPath(); x.arc(165, by(7), 49 + 70 * ease.arrive(k), 0, 7); x.stroke(); }
  // 拨动的手指：按住往下一甩
  const a = seg(t, 0.3, 0.5) * (1 - seg(t, 0.82, 1.05));
  if (a > 0) { const fy = keys(t, [[0.3, 420], [0.55, 420], [0.82, 760, (v) => v * v], [1.05, 930, (v) => v]]);
    x.save(); x.globalAlpha = a; const g = x.createLinearGradient(0, fy - 220, 0, fy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.7)'); if (t > 0.55) line(x, [[1500, fy - 220], [1500, fy]], g, 54);
    circle(x, 1500, fy, 52, 'rgba(255,255,255,.75)'); x.strokeStyle = '#27344a'; x.lineWidth = 6; x.beginPath(); x.arc(1500, fy, 52, 0, 7); x.stroke(); x.restore(); }
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '滚到七楼', from: 0, to: DUR, what: '剖面楼从一楼飞快滚到七楼吸附，生日派对开场', hero: '七楼派对', cam: '定机（页面滚动）', why: '楼层就是长页面的章节，电梯面板就是固定目录' }],
  events: [{ t: 0.55, what: '手指一甩' }, { t: SNAP, what: '吸附到七楼' }, { t: POP, what: '拉炮' }, { t: BLOW, what: '吹蜡烛' }],
  async load() {
    for (const f of FLOORS) { const c = document.createElement('canvas'); c.width = BW; c.height = FH; const g = c.getContext('2d'); shell(g, f); DECOR[f.n](g); CACHE[f.n] = c; }
  },
  shutter: (t) => (t > 0.6 && t < 2.6 ? 8 : 1),
  draw(x, t) {
    x.imageSmoothingQuality = 'high';
    const s = scroll(t);
    sky(x, s, t);
    building(x, t);
    chrome(x, t);
  },
};
