// 039 标签与开关切换：饮品店点单屏。选中底板从“冰柠檬茶”伸到长标签“热姜撞奶加蜜红豆”，
// 整个场景跟着同一个方向换页：青瓷砖冰茶滑走，砖红墙热碗滑进来；热牛奶撞进姜汁，凝住，红豆落上去不沉。
import { seg, ease, clamp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 5.25, TAP = 1.1, LEAD = 0.25; // 下面的时刻表比成片时间早 LEAD 秒开始
const lerp = (a, b, p) => a + (b - a) * p;
const rrect = (x, a, b, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const ellipse = (x, a, b, rx, ry, fill, rot = 0) => { x.fillStyle = fill; x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, 6.2832); x.fill(); };
const linear = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };

// 背景：瓷砖墙、左窗斜光、台面
function wall(x, o) {
  x.fillStyle = o.grout; x.fillRect(0, 0, W, H);
  for (let j = 0; j < 12; j++) for (let i = -1; i < 9; i++) {
    const px = i * 260 + (j % 2) * 130, py = j * 82, v = hash(i + 20, j, o.seed);
    rrect(x, px + 3, py + 3, 254, 76, 8, linear(x, px, py, px + 60, py + 80, [[0, o.hi], [0.5, o.tile], [1, o.lo]]));
    x.fillStyle = `rgba(0,0,0,${v * 0.08})`; x.beginPath(); x.roundRect(px + 3, py + 3, 254, 76, 8); x.fill();
    x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(px + 16, py + 9, 70 + 100 * hash(i + 20, j, 3), 4);
  }
  x.save(); x.filter = 'blur(30px)'; x.fillStyle = o.beam;
  for (const [a, b] of [[-260, -40], [30, 180]]) { x.beginPath(); x.moveTo(a, -40); x.lineTo(b, -40); x.lineTo(b + 640, 880); x.lineTo(a + 640, 880); x.fill(); }
  x.restore();
  x.fillStyle = linear(x, 0, 852, 0, H, [[0, o.top], [0.1, o.ctr], [1, o.ctr2]]); x.fillRect(0, 852, W, H - 852);
  x.fillStyle = 'rgba(255,255,255,.65)'; x.fillRect(0, 852, W, 4);
  x.save(); x.strokeStyle = o.vein; x.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const px = hash(i, o.seed, 1) * W, py = 872 + hash(i, o.seed, 2) * 200; x.lineWidth = 1 + 3 * hash(i, 5); x.beginPath(); x.moveTo(px, py); x.bezierCurveTo(px + 90, py + 8 * (hash(i, 6) - 0.5) * 4, px + 170, py - 6, px + 120 + 200 * hash(i, 7), py + 14 * (hash(i, 8) - 0.5)); x.stroke(); }
  x.restore();
}

// 前景虚化的小物
function lemonHalf(x, a, b, r, rot = 0) {
  x.save(); x.translate(a, b); x.rotate(rot);
  ellipse(x, 0, 0, r, r, '#f6c91c'); ellipse(x, 0, 0, r * 0.88, r * 0.88, '#fff6d0');
  for (let i = 0; i < 9; i++) { x.fillStyle = '#ffdc4a'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r * 0.78, i * 0.698 + 0.05, i * 0.698 + 0.65); x.closePath(); x.fill(); }
  ellipse(x, 0, 0, r * 0.09, r * 0.09, '#fff6d0'); x.restore();
}
function ginger(x, a, b) {
  x.save(); x.translate(a, b);
  for (const [dx, dy, rx, ry, r] of [[0, 0, 120, 62, -0.2], [96, -46, 66, 40, -0.8], [-92, 20, 60, 44, 0.3]]) ellipse(x, dx, dy, rx, ry, linear(x, dx - rx, dy - ry, dx + rx, dy + ry, [[0, '#f0d29a'], [0.6, '#cf9f5c'], [1, '#98692f']]), r);
  x.strokeStyle = 'rgba(120,80,30,.35)'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(-60 + i * 24, -6 + 14 * (hash(i, 2) - 0.5), 26, 1.9, 2.9); x.stroke(); }
  x.restore();
}

// ---------- 冰柠檬茶 ----------
const CUP = { top: 372, bot: 884, wt: 372, wb: 286 };
const cupPath = (x, inset = 0) => { const { top, bot, wt, wb } = CUP; x.beginPath(); x.moveTo(960 - wt / 2 + inset, top); x.lineTo(960 - wb / 2 + inset, bot - 34); x.quadraticCurveTo(960 - wb / 2 + inset, bot - inset, 960 - wb / 2 + 34 + inset, bot - inset); x.lineTo(960 + wb / 2 - 34 - inset, bot - inset); x.quadraticCurveTo(960 + wb / 2 - inset, bot - inset, 960 + wb / 2 - inset, bot - 34); x.lineTo(960 + wt / 2 - inset, top); };
function iced(x, t) {
  x.save(); x.filter = 'blur(14px)'; ellipse(x, 1060, 884, 250, 26, 'rgba(20,60,70,.35)'); ellipse(x, 1110, 930, 120, 14, 'rgba(255,190,60,.5)'); x.restore();
  // 吸管
  const straw = (from, to) => { x.save(); x.lineCap = 'round'; x.strokeStyle = '#ff5d6c'; x.lineWidth = 30; x.beginPath(); x.moveTo(...from); x.lineTo(...to); x.stroke(); x.setLineDash([22, 34]); x.lineCap = 'butt'; x.strokeStyle = '#ffffff'; x.stroke(); x.restore(); };
  straw([920, 820], [1108, 262]);
  // 玻璃后壁
  cupPath(x); x.fillStyle = 'rgba(255,255,255,.22)'; x.fill();
  // 茶
  x.save(); cupPath(x, 12); x.closePath(); x.clip();
  const level = 436;
  x.fillStyle = linear(x, 0, level, 0, 884, [[0, 'rgba(255,196,58,.93)'], [0.55, 'rgba(240,142,24,.93)'], [1, 'rgba(196,92,10,.95)']]); x.fillRect(700, level, 520, 460);
  lemonHalf(x, 868, 700, 92, 0.3); lemonHalf(x, 1052, 570, 82, -0.5);
  // 冰块
  [[880, 478, 0.3], [1012, 468, -0.25], [950, 556, 0.7], [1045, 700, 0.15], [920, 790, -0.5]].forEach(([a, b, r], i) => {
    const dy = Math.sin(t * 2.4 + i * 1.7) * (i < 2 ? 9 : 4), rr = r + Math.sin(t * 1.6 + i) * 0.06;
    x.save(); x.translate(a, b + dy); x.rotate(rr); rrect(x, -54, -54, 108, 108, 22, 'rgba(255,255,255,.30)'); x.strokeStyle = 'rgba(255,255,255,.80)'; x.lineWidth = 6; x.beginPath(); x.roundRect(-54, -54, 108, 108, 22); x.stroke(); rrect(x, -38, -40, 30, 12, 6, 'rgba(255,255,255,.9)'); x.restore();
  });
  ellipse(x, 960, level, 180, 22, 'rgba(255,226,130,.85)');
  x.fillStyle = linear(x, 780, 0, 1140, 0, [[0, 'rgba(120,50,0,.25)'], [0.25, 'rgba(255,255,255,0)'], [0.75, 'rgba(255,255,255,0)'], [1, 'rgba(120,50,0,.35)']]); x.fillRect(700, level, 520, 460);
  x.restore();
  straw([1052, 428], [1108, 262]);
  // 玻璃壁、高光、杯口
  x.save(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; cupPath(x); x.stroke(); ellipse(x, 960, CUP.top, CUP.wt / 2, 24, 'rgba(255,255,255,.14)'); x.beginPath(); x.ellipse(960, CUP.top, CUP.wt / 2, 24, 0, 0, 7); x.stroke();
  x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.62)'; x.lineWidth = 24; x.beginPath(); x.moveTo(810, 410); x.lineTo(838, 800); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(846, 420); x.lineTo(866, 700); x.stroke(); x.restore();
  // 杯口柠檬片
  lemonHalf(x, 790, 372, 70, -0.3);
  // 冷凝水珠
  for (let i = 0; i < 46; i++) {
    const u = hash(i, 11), v = hash(i, 12), big = hash(i, 13);
    let y = 470 + v * 370; if (big > 0.8) y += ((t * (26 + 50 * hash(i, 14)) + hash(i, 15) * 90) % 130);
    const half = lerp(CUP.wt, CUP.wb, (y - CUP.top) / (CUP.bot - CUP.top)) / 2 - 18, a = 960 + (u * 2 - 1) * half, r = 3 + 8 * big * big;
    if (y > 856) continue;
    ellipse(x, a + 2, y + 3, r, r * 1.25, 'rgba(120,50,0,.28)'); ellipse(x, a, y, r, r * 1.25, 'rgba(255,255,255,.38)'); ellipse(x, a - r * 0.3, y - r * 0.4, r * 0.34, r * 0.34, '#fff');
    if (big > 0.8) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(a - r * 0.45, y - 46, r * 0.9, 42); }
  }
}

// ---------- 热姜撞奶 ----------
const BC = { x: 960, y: 588, rx: 384, ry: 100 };
const BEANS = Array.from({ length: 26 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 26); return { x: 960 + Math.cos(a) * r * 150, y: 628 + Math.sin(a) * r * 36, at: 3.82 + 0.66 * hash(i, 21), rot: hash(i, 22) * 3.1 }; }).sort((p, q) => p.y - q.y);
function bowl(x, t) {
  x.save(); x.filter = 'blur(14px)'; ellipse(x, 1050, 886, 320, 30, 'rgba(40,10,0,.45)'); x.restore();
  // 碗身
  const body = () => { x.beginPath(); x.moveTo(BC.x - BC.rx, BC.y); x.bezierCurveTo(BC.x - BC.rx + 8, BC.y + 200, BC.x - 250, 862, BC.x - 170, 866); x.lineTo(BC.x + 170, 866); x.bezierCurveTo(BC.x + 250, 862, BC.x + BC.rx - 8, BC.y + 200, BC.x + BC.rx, BC.y); x.closePath(); };
  rrect(x, 788, 854, 344, 30, 14, linear(x, 788, 0, 1132, 0, [[0, '#e9dccb'], [0.3, '#fffaf0'], [1, '#a8937c']]));
  body(); x.fillStyle = linear(x, BC.x - BC.rx, 0, BC.x + BC.rx, 0, [[0, '#e8dfd2'], [0.22, '#ffffff'], [0.55, '#f3ece0'], [1, '#a9967f']]); x.fill();
  x.save(); body(); x.clip();
  x.strokeStyle = '#2a58a8'; x.lineWidth = 12; for (const [dy, w] of [[36, 16], [132, 8]]) { x.lineWidth = w; x.beginPath(); x.ellipse(BC.x, BC.y + dy, BC.rx - 4 - dy * 0.14, BC.ry - 6, 0, 0, Math.PI); x.stroke(); }
  x.lineWidth = 8; for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12, px = BC.x + Math.cos(a) * (BC.rx - 24), py = BC.y + 84 + Math.sin(a) * (BC.ry - 6); x.beginPath(); x.arc(px, py, 26 * (0.5 + 0.5 * Math.sin(a)), Math.PI * 1.05, Math.PI * 2.4); x.stroke(); }
  x.restore();
  // 碗口和内壁
  ellipse(x, BC.x, BC.y, BC.rx, BC.ry, '#fffdf7');
  ellipse(x, BC.x, BC.y + 3, BC.rx - 20, BC.ry - 11, linear(x, 0, BC.y - BC.ry, 0, BC.y + BC.ry, [[0, '#b9a58c'], [0.55, '#efe6d6'], [1, '#fffaf0']]));
  x.save(); x.beginPath(); x.ellipse(BC.x, BC.y + 3, BC.rx - 20, BC.ry - 11, 0, 0, 7); x.clip();
  const fill = seg(t, 2.2, 3.4, ease.glide), set = seg(t, 3.4, 3.9);
  const wob = t > 3.42 ? Math.exp(-(t - 3.42) * 3.2) * Math.sin((t - 3.42) * 19) : 0;
  const ys = lerp(668, 620, fill) + wob * 7, rx = lerp(312, 356, fill), ry = lerp(62, 80, fill) * (1 + wob * 0.06);
  const mix = (a, b, p) => a.map((v, i) => Math.round(lerp(v, b[i], p)));
  const col = mix([224, 166, 48], [253, 241, 214], clamp(fill * 1.5));
  ellipse(x, BC.x + wob * 5, ys, rx, ry, `rgb(${col})`);
  x.save(); x.beginPath(); x.ellipse(BC.x + wob * 5, ys, rx, ry, 0, 0, 7); x.clip();
  x.fillStyle = linear(x, BC.x - rx, ys - ry, BC.x + rx, ys + ry, [[0, 'rgba(255,255,255,.55)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(170,100,20,.28)']]); x.fillRect(0, 0, W, H);
  // 冲奶时的旋涡
  const swirl = seg(t, 2.2, 2.4) * (1 - set);
  if (swirl > 0) { x.strokeStyle = `rgba(214,150,40,${0.55 * swirl * (1 - fill * 0.6)})`; x.lineWidth = 13; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.6; x.beginPath(); x.ellipse(BC.x, ys, rx * (0.22 + i * 0.18), ry * (0.22 + i * 0.18), 0, a, a + 2.1); x.stroke(); }
    x.strokeStyle = `rgba(255,255,255,${0.8 * swirl})`; x.lineWidth = 7; for (let i = 0; i < 3; i++) { const k = (t * 2.2 + i / 3) % 1; x.beginPath(); x.ellipse(1000, ys + 4, 20 + 150 * k, 5 + 36 * k, 0, 0, 7); x.stroke(); } }
  // 凝住后的奶皮高光
  if (set > 0) { x.globalAlpha = set; x.filter = 'blur(6px)'; ellipse(x, BC.x - 180 + wob * 12, ys - 24, 90, 16, 'rgba(255,255,255,.95)', -0.14); x.filter = 'none'; x.globalAlpha = 1; }
  x.restore();
  // 红豆落在奶面上
  for (const b of BEANS) {
    const a = t - (b.at - 0.34); if (a < 0) continue;
    const k = clamp(a / 0.34), after = t - b.at;
    const y = k < 1 ? lerp(140, b.y, k * k) : b.y - (after < 0.16 ? Math.sin(after / 0.16 * Math.PI) * 14 : 0) + wob * 4;
    if (k >= 1) ellipse(x, b.x + 8, b.y + 12, 27, 11, 'rgba(150,90,20,.30)');
    if (k >= 1) { x.save(); x.translate(b.x, y); x.rotate(b.rot); bean(x); x.restore(); }
  }
  x.restore();
  // 还在半空的红豆不受碗口裁切
  for (const b of BEANS) { const a = t - (b.at - 0.34); if (a < 0 || a >= 0.34) continue; const k = a / 0.34; x.save(); x.translate(b.x, lerp(140, b.y, k * k)); x.rotate(b.rot + a * 9); bean(x); x.restore(); }
  x.strokeStyle = '#2a58a8'; x.lineWidth = 5; x.beginPath(); x.ellipse(BC.x, BC.y + 1, BC.rx - 10, BC.ry - 5, 0, 0, 7); x.stroke();
}
function bean(x) { ellipse(x, 0, 0, 27, 19, '#7d1f16'); ellipse(x, 0, -2, 23, 14, '#a8301f'); ellipse(x, -8, -8, 8, 4.5, 'rgba(255,220,200,.9)', -0.4); }

function jug(x, t) {
  const come = seg(t, 1.85, 2.25, ease.arrive), go = seg(t, 3.45, 3.95, ease.leave);
  if (come <= 0 || go >= 1) return;
  const tilt = -0.72 * seg(t, 2.05, 2.3, ease.move) * (1 - seg(t, 3.3, 3.55, ease.move));
  const tipX = 1092 + (1 - come) * 700 + go * 560, tipY = 346 - go * 300;
  // 奶柱
  const fill = seg(t, 2.2, 3.4, ease.glide), ys = lerp(668, 620, fill);
  const a = seg(t, 2.2, 2.36, ease.leave), b = seg(t, 3.28, 3.46, ease.leave);
  if (a > 0 && b < 1) {
    x.save(); x.lineCap = 'round';
    const pt = (u) => [(1 - u) * (1 - u) * tipX + 2 * u * (1 - u) * (tipX - 92) + u * u * 1000, (1 - u) * (1 - u) * tipY + 2 * u * (1 - u) * (tipY + 4) + u * u * (ys + 6)];
    for (const [w, c] of [[34, '#f3e2bd'], [16, '#fffaf0']]) { x.strokeStyle = c; x.lineWidth = w * (1 - b * 0.5); x.beginPath(); for (let i = 0; i <= 24; i++) { const u = lerp(b, a, i / 24), [px, py] = pt(u); const wx = Math.sin(u * 15 - t * 30) * 3 * u; i ? x.lineTo(px + wx, py) : x.moveTo(px + wx, py); } x.stroke(); }
    x.restore();
  }
  x.save(); x.translate(tipX, tipY); x.rotate(tilt); x.shadowColor = 'rgba(40,10,0,.35)'; x.shadowBlur = 26; x.shadowOffsetX = 18; x.shadowOffsetY = 18;
  x.strokeStyle = '#8b3f1f'; x.lineWidth = 30; x.beginPath(); x.arc(258, 108, 66, -1.5, 1.5); x.stroke();
  const g = linear(x, 20, 0, 270, 0, [[0, '#d98a5a'], [0.25, '#ffc79c'], [0.55, '#c56a3c'], [1, '#7a331a']]);
  x.fillStyle = g; x.beginPath(); x.moveTo(-6, -4); x.lineTo(62, 4); x.lineTo(238, 4); x.quadraticCurveTo(292, 130, 236, 228); x.quadraticCurveTo(152, 250, 68, 228); x.quadraticCurveTo(26, 160, 40, 46); x.closePath(); x.fill();
  x.shadowColor = 'transparent'; ellipse(x, 150, 5, 90, 15, '#6a2a14'); ellipse(x, 150, 8, 78, 10, '#fbefd4');
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(78, 46); x.quadraticCurveTo(62, 130, 90, 198); x.stroke();
  x.restore();
}

function steam(x, t) {
  const k = seg(t, 2.35, 3.0); if (k <= 0) return;
  x.save(); x.filter = 'blur(13px)'; x.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.42 + i / 6 + hash(i, 31) * 0.3) % 1, bx = 700 + i * 104 + 40 * hash(i, 32), top = 590 - u * 250;
    x.strokeStyle = `rgba(255,250,240,${k * 0.72 * Math.sin(Math.PI * u)})`; x.lineWidth = 18 + 26 * u;
    x.beginPath(); for (let j = 0; j <= 10; j++) { const v = j / 10, y = top + v * 110, px = bx + Math.sin(v * 5 + t * 2.6 + i * 2) * (14 + 30 * u); j ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke();
  }
  x.restore();
}

// ---------- 固定在顶上的切换条 ----------
const A = { l: 514, r: 850 }, B = { l: 850, r: 1426 };
function tabs(x, t) {
  x.save(); x.shadowColor = 'rgba(20,20,30,.30)'; x.shadowBlur = 30; x.shadowOffsetX = 10; x.shadowOffsetY = 12; rrect(x, 500, 62, 940, 138, 69, '#fffaf0'); x.restore();
  const lead = seg(t, TAP + 0.06, TAP + 0.48, ease.move), trail = seg(t, TAP + 0.26, TAP + 0.78, ease.move);
  const land = t > TAP + 0.78 ? Math.exp(-(t - TAP - 0.78) * 11) * Math.sin((t - TAP - 0.78) * 30) : 0;
  const l = lerp(A.l, B.l, trail), r = lerp(A.r, B.r, lead) + land * 16;
  const hot = seg(t, TAP + 0.2, TAP + 0.7);
  const fill = `rgb(${[lerp(13, 176, hot), lerp(128, 58, hot), lerp(138, 32, hot)].map(Math.round)})`;
  rrect(x, l, 76, r - l, 110, 55, fill);
  const labels = (color) => { x.fillStyle = color; x.font = '700 56px "Microsoft YaHei"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('冰柠檬茶', (A.l + A.r) / 2, 134); x.fillText('热姜撞奶加蜜红豆', (B.l + B.r) / 2, 134); };
  labels('#6a5348');
  x.save(); x.beginPath(); x.roundRect(l, 76, r - l, 110, 55); x.clip(); labels('#ffffff'); x.restore();
  // 指尖
  const come = seg(t, 0.5, TAP - 0.05, ease.arrive), go = seg(t, TAP + 0.25, TAP + 0.7, ease.leave);
  if (come > 0 && go < 1) {
    const px = lerp(1640, 1376, come) + go * 260, py = lerp(520, 166, come) + go * 260;
    const press = 1 - 0.2 * Math.sin(Math.PI * seg(t, TAP - 0.06, TAP + 0.14));
    x.save(); x.globalAlpha = Math.min(1, come * 2) * (1 - go); x.shadowColor = 'rgba(30,20,20,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 12 * press; ellipse(x, px, py, 40 * press, 40 * press, 'rgba(255,255,255,.82)'); x.shadowColor = 'transparent'; x.strokeStyle = '#3d2b25'; x.lineWidth = 6; x.beginPath(); x.arc(px, py, 40 * press, 0, 7); x.stroke(); x.restore();
    const w = seg(t, TAP, TAP + 0.4, (v) => v); if (w > 0 && w < 1) { x.strokeStyle = `rgba(61,43,37,${1 - w})`; x.lineWidth = 8 * (1 - w) + 2; x.beginPath(); x.arc(1376, 166, 40 + 90 * ease.arrive(w), 0, 7); x.stroke(); }
  }
}

let SA, SB;
const layer = (fn) => { const c = document.createElement('canvas'); c.width = W; c.height = H; fn(c.getContext('2d')); return c; };
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '换一杯', from: 0, to: DUR, what: '点长标签，选中底板伸过去，整页滑到热饮：冲奶、凝住、落红豆', hero: '冰茶和姜撞奶', cam: '定机（内容滑页）', why: '选项换了，整页内容跟着同一个方向换' }],
  events: [{ t: TAP - LEAD, what: '点第二个选项' }, { t: 2.2 - LEAD, what: '热奶撞进姜汁' }, { t: 3.45 - LEAD, what: '凝住' }, { t: 3.85 - LEAD, what: '红豆落上去' }],
  async load() {
    SA = layer((x) => { wall(x, { seed: 1, grout: '#e4f4f1', hi: '#8fdcd8', tile: '#4bbdc0', lo: '#2f9ca6', beam: 'rgba(255,255,240,.26)', top: '#d5dcdd', ctr: '#f4f5f3', ctr2: '#d8dcda', vein: 'rgba(120,130,140,.20)' });
      x.save(); x.filter = 'blur(6px)'; lemonHalf(x, 230, 1010, 120, 0.4); lemonHalf(x, 1680, 1052, 100, -0.7); x.restore(); });
    SB = layer((x) => { wall(x, { seed: 7, grout: '#f0d6bd', hi: '#d9785a', tile: '#b4472f', lo: '#8d301f', beam: 'rgba(255,214,150,.22)', top: '#6a3d22', ctr: '#8a5430', ctr2: '#4e2c17', vein: 'rgba(40,18,6,.35)' });
      x.save(); x.filter = 'blur(6px)'; ginger(x, 260, 990); ginger(x, 1700, 1040); x.restore(); });
  },
  shutter: (t) => (t + LEAD > TAP && t + LEAD < TAP + 1.0 ? 8 : 1),
  draw(x, time) {
    const t = time + LEAD;
    x.imageSmoothingQuality = 'high';
    const p = seg(t, TAP + 0.14, TAP + 0.94, ease.move), off = p * W;
    if (p < 1) { x.save(); x.translate(-off, 0); x.drawImage(SA, 0, 0); x.translate(960, 884); x.scale(1.08, 1.08); x.translate(-960, -884); iced(x, t); x.restore(); }
    if (p > 0) { x.save(); x.translate(W - off, 0); x.drawImage(SB, 0, 0); bowl(x, t); steam(x, t); jug(x, t); x.restore(); }
    if (p > 0 && p < 1) { x.fillStyle = linear(x, W - off - 46, 0, W - off, 0, [[0, 'rgba(30,10,0,0)'], [1, 'rgba(30,10,0,.35)']]); x.fillRect(W - off - 46, 0, 46, H); }
    tabs(x, t);
  },
};
