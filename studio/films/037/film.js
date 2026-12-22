// 037 光标点击反馈：糖球机。指针停到按钮上（抬起、描边、变手形），按下（沉下去、涟漪从指尖扩开），
// 按钮变“出糖中”，摇把转一圈，一颗蓝糖球滚出来，按钮停在“请取糖”。
import { seg, ease, keys, clamp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 4.75;
const PRESS = 1.55, TURN = [1.7, 2.75], OUT = 2.8, DONE = 3.0;

const CX = 960, GY = 388, GR = 318, BR = 51;
const COLORS = ['#e8392f', '#ff8a1f', '#ffe14a', '#3fae5a', '#2a8cd8', '#8a57c9', '#ff6fa5', '#fdfaf0'];
const BTN = { x: 760, y: 738, w: 400, h: 118 };
const TIP = [1072, 812];

const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const rrect = (x, a, b, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const circle = (x, a, b, r, fill) => { x.fillStyle = fill; x.beginPath(); x.arc(a, b, r, 0, 6.2832); x.fill(); };

// 糖球精灵：每种颜色画一次
const SPR = [];
function sphere(color) {
  const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d');
  let g = x.createRadialGradient(72, 62, 4, 100, 100, 100);
  g.addColorStop(0, shade(color, 0.45)); g.addColorStop(0.35, color); g.addColorStop(0.82, shade(color, -0.22)); g.addColorStop(1, shade(color, -0.45));
  circle(x, 100, 100, 98, g);
  g = x.createRadialGradient(125, 160, 0, 125, 160, 62); g.addColorStop(0, 'rgba(255,220,150,.45)'); g.addColorStop(1, 'rgba(255,220,150,0)'); circle(x, 100, 100, 98, g);
  x.save(); x.translate(64, 54); x.rotate(-0.75); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(0, 0, 25, 14, 0, 0, 7); x.fill(); x.restore();
  circle(x, 45, 84, 5, 'rgba(255,255,255,.75)');
  return c;
}
const ball = (x, k, cx, cy, r, rot = 0) => { x.save(); x.translate(cx, cy); x.drawImage(SPR[k], -r, -r, r * 2, r * 2);
  if (rot) { x.rotate(rot); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = r * 0.09; x.beginPath(); x.arc(0, 0, r * 0.62, 0.3, 1.5); x.stroke(); } x.restore(); };

// 球仓里的排法：从下往上错位码放
const PILE = [];
function pack() {
  let row = 0;
  for (let y = GY + GR - BR - 14; y > GY - 200; y -= BR * 1.74, row++) {
    for (let i = -4; i <= 4; i++) {
      const px = CX + (i + (row % 2) * 0.5) * BR * 2.02 + (hash(row, i + 9, 1) - 0.5) * 10, py = y + (hash(row, i + 9, 2) - 0.5) * 16 + (row >= 4 ? Math.abs(i) * 12 : 0);
      if (Math.hypot(px - CX, py - GY) > GR - BR + 4) continue;
      let k = Math.floor(hash(row, i + 9, 3) * 8);
      PILE.push({ x: px, y: py, k, row, i });
    }
  }
}

function bg(x) {
  let g = x.createRadialGradient(420, 120, 0, 700, 400, 1600); g.addColorStop(0, '#ffe079'); g.addColorStop(0.5, '#ffc82c'); g.addColorStop(1, '#f2ad0e');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // 窗光斜照在墙上
  x.save(); x.filter = 'blur(26px)'; x.fillStyle = 'rgba(255,246,200,.30)';
  for (const [a, b] of [[60, 250], [300, 440]]) { x.beginPath(); x.moveTo(a, -40); x.lineTo(b, -40); x.lineTo(b + 420, 960); x.lineTo(a + 420, 960); x.fill(); }
  // 机身投在墙上的影子（光从左前来）
  x.fillStyle = 'rgba(176,100,0,.22)'; x.beginPath(); x.arc(CX + 130, GY + 40, GR, 0, 7); x.fill(); x.fillRect(CX - 140, 640, 560, 340);
  x.restore();
  // 台面
  g = x.createLinearGradient(0, 965, 0, H); g.addColorStop(0, '#d98f0a'); g.addColorStop(0.08, '#f0ab17'); g.addColorStop(1, '#ffc02a');
  x.fillStyle = g; x.fillRect(0, 965, W, H - 965);
  x.fillStyle = 'rgba(255,240,180,.8)'; x.fillRect(0, 965, W, 4);
}

function cylinder(x, top, bot, wTop, wBot, stops) {
  const g = x.createLinearGradient(CX - wBot / 2, 0, CX + wBot / 2, 0); stops.forEach(([p, c]) => g.addColorStop(p, c));
  x.fillStyle = g; x.beginPath(); x.moveTo(CX - wTop / 2, top); x.lineTo(CX + wTop / 2, top); x.lineTo(CX + wBot / 2, bot); x.lineTo(CX - wBot / 2, bot); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(CX, bot, wBot / 2, 16, 0, 0, Math.PI); x.fill();
}
const RED = [[0, '#8f1c10'], [0.14, '#d9391f'], [0.27, '#ff7a55'], [0.36, '#e8432a'], [0.75, '#c92f1a'], [1, '#7c160c']];
const CHROME = [[0, '#6f7278'], [0.18, '#dfe3e8'], [0.28, '#ffffff'], [0.45, '#aab0b8'], [0.62, '#e8ecf0'], [1, '#585c64']];

function globe(x, t) {
  // 玻璃后壁
  let g = x.createRadialGradient(CX - 80, GY - 110, 40, CX, GY, GR); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.8, 'rgba(255,248,220,.30)'); g.addColorStop(1, 'rgba(190,120,20,.30)');
  circle(x, CX, GY, GR, g);
  x.save(); x.beginPath(); x.arc(CX, GY, GR - 6, 0, 7); x.clip();
  // 摇把转动时球堆抖动；最底下那颗漏下去，上面的跟着落
  const shake = seg(t, TURN[0], TURN[0] + 0.15) * (1 - seg(t, TURN[1] - 0.15, TURN[1] + 0.2));
  const sink = seg(t, 2.05, 2.55, ease.move);
  for (let n = PILE.length - 1; n >= 0; n--) {
    const b = PILE[n];
    if (b.row === 0 && b.i === 0) continue;
    const near = Math.exp(-((b.x - CX) ** 2) / 9000);
    const dx = shake * 7 * Math.sin(t * 34 + n * 2.1), dy = shake * 6 * Math.sin(t * 41 + n * 1.3) - shake * 4 + sink * near * (b.row === 0 ? 0 : 56);
    ball(x, b.k, b.x + dx, b.y + dy, BR);
  }
  const s = seg(t, 1.95, 2.45, ease.leave);
  if (s < 1) ball(x, 4, CX + shake * 5 * Math.sin(t * 30), GY + GR - BR - 14 + s * 150, BR);
  x.restore();
  // 玻璃高光
  x.save(); x.lineCap = 'round';
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 26; x.beginPath(); x.arc(CX, GY, GR - 44, 3.45, 4.25); x.stroke();
  x.lineWidth = 12; x.beginPath(); x.arc(CX, GY, GR - 44, 4.42, 4.56); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 10; x.beginPath(); x.arc(CX, GY, GR - 30, 0.25, 0.95); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5; x.beginPath(); x.arc(CX, GY, GR - 2, 0, 7); x.stroke();
  x.strokeStyle = 'rgba(150,90,10,.35)'; x.lineWidth = 3; x.beginPath(); x.arc(CX, GY, GR + 2, 0, 7); x.stroke();
  x.restore();
}

function crank(x, t) {
  const a = seg(t, TURN[0], TURN[1], ease.move) * Math.PI * 2;
  x.save(); x.translate(1180, 902);
  circle(x, 4, 7, 52, 'rgba(90,10,0,.35)');
  let g = x.createLinearGradient(-48, -48, 48, 48); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#b7bdc5'); g.addColorStop(1, '#6c7078'); circle(x, 0, 0, 48, g);
  x.rotate(a); rrect(x, -44, -13, 88, 26, 13, '#e9edf1'); x.strokeStyle = '#6c7078'; x.lineWidth = 3; x.stroke(); circle(x, 0, 0, 13, '#6c7078');
  x.restore();
}

function button(x, t) {
  const hover = seg(t, 1.05, 1.22, ease.arrive);
  const down = seg(t, PRESS, PRESS + 0.07) * (1 - seg(t, PRESS + 0.2, PRESS + 0.34, ease.arrive));
  const busy = t >= PRESS + 0.06 && t < DONE, done = t >= DONE;
  const lift = hover * 7 * (1 - down) - down * 13;
  const { x: bx, y: by, w, h } = BTN;
  rrect(x, bx - 14, by - 6, w + 28, h + 34, 70, '#9c2212');
  // 侧壁和面
  const face = done ? '#23995c' : busy ? '#5a2416' : hover > 0.5 ? '#fffdf4' : '#ffeec6';
  const side = done ? '#12603a' : busy ? '#35130b' : '#c99c55';
  rrect(x, bx, by + 14, w, h, 59, side);
  x.save(); x.shadowColor = `rgba(60,0,0,${0.25 + 0.2 * hover})`; x.shadowBlur = 10 + 18 * hover * (1 - down); x.shadowOffsetY = 6 + 8 * hover * (1 - down); rrect(x, bx, by - lift, w, h, 59, face); x.restore();
  x.save(); x.beginPath(); x.roundRect(bx, by - lift, w, h, 59); x.clip();
  // 涟漪：从指尖扩开
  for (const d of [0, 0.11]) {
    const k = seg(t, PRESS + d, PRESS + d + 0.55, (v) => v);
    if (k > 0 && k < 1) { circle(x, TIP[0], TIP[1], 20 + 460 * ease.arrive(k), `rgba(255,120,60,${0.55 * (1 - k)})`); }
  }
  // 出糖中的进度条
  if (busy) { const p = seg(t, PRESS + 0.1, DONE - 0.05, (v) => v); x.fillStyle = '#ff9a2e'; x.fillRect(bx, by - lift + h - 16, w * p, 16); }
  x.restore();
  // 焦点描边
  if (hover > 0 && !done) { x.strokeStyle = `rgba(255,255,255,${hover})`; x.lineWidth = 8; x.beginPath(); x.roundRect(bx - 11, by - lift - 11, w + 22, h + 22, 70); x.stroke(); }
  const ink = done || busy ? '#ffffff' : '#7a1f0c';
  x.fillStyle = ink; x.font = '700 62px "Microsoft YaHei"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const label = done ? '请取糖' : busy ? '出糖中' : '扭一下';
  const pop = done ? 1 + 0.16 * Math.sin(Math.PI * seg(t, DONE, DONE + 0.28)) : 1;
  x.save(); x.translate(bx + w / 2 + (done ? 30 : 0), by - lift + h / 2 + 3); x.scale(pop, pop); x.fillText(label, 0, 0); x.restore();
  if (done) { const k = seg(t, DONE, DONE + 0.25, (v) => v); x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; x.lineJoin = 'round'; const ox = bx + 62, oy = by - lift + h / 2;
    x.beginPath(); x.moveTo(ox, oy); const k1 = clamp(k * 2), k2 = clamp(k * 2 - 1); x.lineTo(ox + 18 * k1, oy + 18 * k1); if (k2 > 0) x.lineTo(ox + 18 + 32 * k2, oy + 18 - 36 * k2); x.stroke(); }
}

function machine(x, t) {
  // 台面接触影
  x.save(); x.filter = 'blur(16px)'; x.fillStyle = 'rgba(120,60,0,.42)'; x.beginPath(); x.ellipse(CX + 70, 1000, 370, 34, 0, 0, 7); x.fill(); x.restore();
  globe(x, t);
  // 顶盖
  cylinder(x, 56, 92, 150, 250, RED); cylinder(x, 26, 56, 40, 70, CHROME); circle(x, CX, 26, 24, '#eef1f4');
  // 颈圈
  cylinder(x, 664, 700, 420, 450, CHROME);
  // 机身
  cylinder(x, 700, 970, 500, 596, RED);
  cylinder(x, 968, 988, 620, 630, CHROME);
  button(x, t);
  // 出糖口
  const open = seg(t, OUT - 0.18, OUT, ease.arrive) * (1 - seg(t, OUT + 0.3, OUT + 0.55, ease.move));
  rrect(x, CX - 92, 884, 184, 96, [80, 80, 14, 14], '#dfe3e8');
  rrect(x, CX - 76, 898, 152, 82, [68, 68, 8, 8], '#2a0b06');
  x.save(); x.beginPath(); x.roundRect(CX - 76, 898, 152, 82, [68, 68, 8, 8]); x.clip();
  const g = x.createLinearGradient(0, 898, 0, 980); g.addColorStop(0, '#f4f6f8'); g.addColorStop(1, '#8d929a');
  x.fillStyle = g; x.fillRect(CX - 76, 898 - open * 78, 152, 84); x.restore();
  crank(x, t);
}

function outBall(x, t) {
  if (t < OUT) return;
  const a = t - OUT;
  const roll = seg(t, OUT + 0.22, OUT + 1.75, (v) => 1 - (1 - v) ** 2.2);
  const r = 48 + 44 * roll;
  const floor = 1012 + 34 * roll;
  let y;
  if (a < 0.22) y = 934 + (floor - r - 934) * (a / 0.22) ** 2;
  else if (a < 0.62) { const k = (a - 0.22) / 0.4; y = floor - r - 70 * 4 * k * (1 - k); }
  else if (a < 0.9) { const k = (a - 0.62) / 0.28; y = floor - r - 24 * 4 * k * (1 - k); }
  else y = floor - r;
  const bx = CX + 500 * roll + (a < 0.22 ? 0 : 0);
  const hgt = floor - r - y;
  x.save(); x.filter = 'blur(7px)'; x.fillStyle = `rgba(110,55,0,${0.45 - hgt / 400})`; x.beginPath(); x.ellipse(bx + 20, floor - 4, r * 0.9, r * 0.2, 0, 0, 7); x.fill(); x.restore();
  ball(x, 4, bx, y, r, (bx - CX) / r);
}

function cursor(x, t) {
  const p = keys(t, [[0, [1700, 1010]], [0.2, [1700, 1010]], [1.15, TIP, ease.move], [2.15, TIP], [2.95, [1470, 700], ease.move], [DUR, [1520, 670], ease.glide]]);
  const down = Math.sin(Math.PI * seg(t, PRESS - 0.05, PRESS + 0.26));
  const hand = t > 1.08 && t < 2.3;
  x.save(); x.translate(p[0], p[1]); const s = 1 - 0.14 * down; x.scale(s, s);
  x.shadowColor = 'rgba(70,20,0,.4)'; x.shadowBlur = 16; x.shadowOffsetX = 12 * (1 - down) + 2; x.shadowOffsetY = 18 * (1 - down) + 3;
  x.lineJoin = 'round'; x.fillStyle = '#ffffff'; x.strokeStyle = '#1c1410'; x.lineWidth = 7;
  const path = new Path2D();
  if (hand) {
    // 手形指针：食指指尖在原点
    path.moveTo(-17, 14); path.arcTo(-17, -4, 0, -4, 17); path.arcTo(17, -4, 17, 20, 17); path.lineTo(17, 56);
    path.arcTo(19, 44, 33, 46, 12); path.arcTo(45, 48, 46, 62, 12); path.arcTo(50, 52, 62, 56, 11); path.arcTo(74, 60, 74, 74, 11); path.arcTo(80, 66, 90, 72, 10); path.arcTo(100, 78, 99, 92, 11);
    path.lineTo(96, 122); path.quadraticCurveTo(90, 150, 72, 162); path.lineTo(70, 180); path.lineTo(6, 180); path.lineTo(2, 160); path.quadraticCurveTo(-30, 128, -46, 100);
    path.arcTo(-52, 82, -34, 80, 12); path.quadraticCurveTo(-24, 82, -17, 96); path.closePath();
  } else {
    path.moveTo(0, 0); path.lineTo(0, 138); path.lineTo(33, 107); path.lineTo(57, 162); path.lineTo(82, 151); path.lineTo(58, 98); path.lineTo(102, 96); path.closePath();
  }
  x.stroke(path); x.shadowColor = 'transparent'; x.fill(path);
  x.restore();
}

function ripples(x, t) {
  for (const d of [0, 0.11]) {
    const k = seg(t, PRESS + d, PRESS + d + 0.6, (v) => v);
    if (k <= 0 || k >= 1) continue;
    x.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.95})`; x.lineWidth = 18 * (1 - k) + 3;
    x.beginPath(); x.arc(TIP[0], TIP[1], 34 + 250 * ease.arrive(k), 0, 7); x.stroke();
  }
}

let back, fore;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '糖球机', from: 0, to: DUR, what: '指针移到按钮上，按下出涟漪，按钮换状态，扭出一颗蓝糖球', hero: '糖球机和按钮', cam: '定机', why: '按一下就出东西，反馈有去处' }],
  events: [{ t: 1.1, what: '指针停上按钮' }, { t: PRESS, what: '按下出涟漪' }, { t: TURN[0], what: '摇把转' }, { t: OUT, what: '糖球出来' }, { t: DONE, what: '按钮变请取糖' }],
  async load() {
    COLORS.forEach((c, i) => { SPR[i] = sphere(c); });
    pack();
    back = document.createElement('canvas'); back.width = W; back.height = H; bg(back.getContext('2d'));
    // 前景两颗虚掉的糖球
    fore = document.createElement('canvas'); fore.width = W; fore.height = H; const f = fore.getContext('2d'); f.filter = 'blur(9px)';
    ball(f, 0, 190, 1050, 105); ball(f, 3, 385, 1082, 74); ball(f, 6, 1810, 1085, 92);
  },
  shutter: (t) => ((t > OUT && t < OUT + 0.7) || (t > TURN[0] && t < TURN[1]) ? 4 : 1),
  draw(x, t) {
    x.imageSmoothingQuality = 'high';
    x.drawImage(back, 0, 0);
    machine(x, t);
    outBall(x, t);
    x.drawImage(fore, 0, 0);
    ripples(x, t);
    cursor(x, t);
  },
};
