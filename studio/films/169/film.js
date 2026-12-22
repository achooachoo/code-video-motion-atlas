// 169 百叶分片翻转过场：画廊里十二根橡木竖条依次转身，正午沙漠的驼队翻成碧海里跃起的鲸
import { seg, ease, keys, lerp, clamp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.0;
const TAU = Math.PI * 2;
const N = 12, SPAN = 10, SW = SPAN / N - 0.022, TH = 0.17, Y0 = 0.9, Y1 = 6.1;
const T0 = 1.05, STAG = 3 / FPS, TURN = 16 / FPS;       // 起翻、相邻错开 3 帧、每根转 16 帧
const PW = 1500, PH = 780;

// ---------- 两幅画：构图对得上（同一轮太阳、同三道曲线） ----------
const c1 = (x) => 440 + Math.sin(x * 0.0046 + 0.7) * 46 + Math.sin(x * 0.011) * 10;
const c2 = (x) => 545 + Math.sin(x * 0.0038 + 3.4) * 62 + Math.sin(x * 0.013 + 1) * 8;
const c3 = (x) => 668 + Math.sin(x * 0.0051 + 5.1) * 48;
const under = (c, fn, fill) => { c.beginPath(); c.moveTo(0, PH); for (let x = 0; x <= PW; x += 10) c.lineTo(x, fn(x)); c.lineTo(PW, PH); c.closePath(); c.fillStyle = fill; c.fill(); };
const lin = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
const disc = (c, x, y, rx, ry, col, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
function canvasGrain(c) {
  for (let i = 0; i < 9000; i++) { c.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(60,30,10,0.08)'; c.fillRect(hash(i * 2 + 1) * PW, hash(i * 2 + 2) * PH, 3, 2); }
}
function camel(c, x, y, s, phase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const col = '#5a2418';
  c.fillStyle = 'rgba(120,38,14,0.34)'; c.beginPath(); c.moveTo(-60, 2); c.lineTo(-230, 46); c.lineTo(-150, 50); c.lineTo(40, 6); c.fill();
  c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  c.lineWidth = 13;
  for (const [hx, k, fx] of [[-46, -8, 6], [-26, 8, -10], [34, -6, 8], [52, 10, -8]]) { c.beginPath(); c.moveTo(hx, -78); c.lineTo(hx + k + phase * 6, -40); c.lineTo(hx + fx - phase * 8, 0); c.stroke(); }
  c.fillStyle = col; c.beginPath(); c.moveTo(-68, -88); c.bezierCurveTo(-66, -112, -40, -112, -30, -124); c.bezierCurveTo(-16, -160, 14, -162, 26, -122); c.bezierCurveTo(34, -104, 62, -108, 70, -92); c.bezierCurveTo(74, -66, 40, -62, 0, -62); c.bezierCurveTo(-40, -62, -70, -68, -68, -88); c.fill();
  c.lineWidth = 24; c.beginPath(); c.moveTo(58, -90); c.quadraticCurveTo(104, -82, 100, -146); c.stroke();
  disc(c, 112, -152, 24, 13, col, 0.18); disc(c, 93, -167, 5, 10, col, -0.4);
  c.lineWidth = 6; c.beginPath(); c.moveTo(-66, -90); c.quadraticCurveTo(-84, -70, -80, -44); c.stroke();
  // 驮鞍和彩毯
  c.fillStyle = '#1f7f86'; c.beginPath(); c.moveTo(-28, -122); c.lineTo(22, -122); c.lineTo(30, -70); c.lineTo(-36, -70); c.fill();
  c.fillStyle = '#ffd25a'; c.fillRect(-34, -88, 62, 8);
  disc(c, -14, -132, 20, 15, '#c4422c'); disc(c, 16, -132, 17, 13, '#e8903a');
  c.restore();
}
function desert(c) {
  c.fillStyle = lin(c, 0, 520, [[0, '#ff9a5c'], [0.55, '#ffc877'], [1, '#fff0c4']]); c.fillRect(0, 0, PW, PH);
  const g = c.createRadialGradient(1090, 190, 0, 1090, 190, 420); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  disc(c, 1090, 190, 118, 118, '#fffbea');
  under(c, (x) => c1(x) - 26, '#f3a25b');
  under(c, c1, lin(c, 390, 560, [[0, '#ee8a45'], [1, '#d8622f']]));
  // 中间沙丘和向光背光两面
  under(c, c2, lin(c, 480, 700, [[0, '#ffb35a'], [1, '#e8742f']]));
  c.save(); c.beginPath(); c.moveTo(0, PH); for (let x = 0; x <= PW; x += 10) c.lineTo(x, c2(x)); c.lineTo(PW, PH); c.clip();
  for (const x of [330, 1180]) { c.fillStyle = 'rgba(156,58,30,0.55)'; c.beginPath(); c.moveTo(x, c2(x) - 4); c.bezierCurveTo(x - 60, c2(x) + 80, x - 200, c2(x) + 130, x - 320, PH); c.lineTo(x - 40, PH); c.bezierCurveTo(x - 30, c2(x) + 140, x + 60, c2(x) + 70, x, c2(x) - 4); c.fill(); }
  c.restore();
  camel(c, 470, c2(470) + 8, 1.12, 0.4); camel(c, 720, c2(720) + 10, 1.22, -0.5); camel(c, 975, c2(975) + 6, 1.0, 0.2);
  c.strokeStyle = '#6a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(600, c2(600) - 130); c.quadraticCurveTo(620, c2(620) - 80, 660, c2(660) - 112); c.moveTo(850, c2(850) - 134); c.quadraticCurveTo(880, c2(880) - 78, 900, c2(900) - 100); c.stroke();
  under(c, c3, lin(c, 610, 780, [[0, '#d65a2a'], [1, '#a83a20']]));
  c.strokeStyle = 'rgba(255,206,130,0.55)'; c.lineWidth = 4;
  for (let k = 0; k < 6; k++) { c.beginPath(); for (let x = 0; x <= PW; x += 20) { const y = c3(x) + 20 + k * 19 + Math.sin(x * 0.03 + k * 2) * 4; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  // 右边一棵棕榈
  c.strokeStyle = '#6b2f1c'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(1370, 660); c.quadraticCurveTo(1340, 520, 1388, 392); c.stroke();
  for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.08 - i * 0.44; c.strokeStyle = i % 2 ? '#2f6e52' : '#3f8a5e'; c.lineWidth = 16; c.beginPath(); c.moveTo(1388, 392); c.quadraticCurveTo(1388 + Math.cos(a) * 80, 392 + Math.sin(a) * 90 - 26, 1388 + Math.cos(a) * 132, 392 + Math.sin(a) * 70 + 36); c.stroke(); }
  canvasGrain(c);
}
function whale(c) {
  c.save(); c.translate(690, 440);
  const body = () => {
    c.beginPath(); c.moveTo(-250, 190);
    c.bezierCurveTo(-240, 10, -90, -220, 150, -300); c.bezierCurveTo(250, -334, 330, -320, 345, -280);
    c.bezierCurveTo(352, -250, 320, -226, 280, -214); c.bezierCurveTo(230, -90, 130, 80, 30, 195); c.closePath();
  };
  body(); c.fillStyle = lin(c, -330, 200, [[0, '#2f64a8'], [0.6, '#1c3f7a'], [1, '#122a57']]); c.fill();
  c.save(); body(); c.clip();
  c.beginPath(); c.moveTo(348, -274); c.bezierCurveTo(200, -210, 60, -90, -60, 200); c.lineTo(110, 210); c.bezierCurveTo(200, 70, 300, -110, 348, -274); c.fillStyle = '#eef6fa'; c.fill();
  c.strokeStyle = 'rgba(70,120,170,0.75)'; c.lineWidth = 7;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(330 - i * 16, -250 + i * 8); c.bezierCurveTo(250 - i * 36, -170 + i * 12, 130 - i * 34, -30, 20 - i * 16, 190); c.stroke(); }
  c.strokeStyle = 'rgba(170,214,255,0.55)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-216, 80); c.bezierCurveTo(-150, -100, 0, -230, 190, -298); c.stroke();
  c.restore();
  c.strokeStyle = '#12274f'; c.lineWidth = 6; c.beginPath(); c.moveTo(346, -276); c.bezierCurveTo(270, -240, 230, -224, 186, -188); c.stroke();
  disc(c, 182, -228, 17, 14, '#f4fbff'); disc(c, 186, -229, 10, 10, '#0c1730'); disc(c, 190, -233, 3.5, 3.5, '#ffffff');
  // 胸鳍
  c.fillStyle = '#17356a'; c.beginPath(); c.moveTo(-20, -10); c.bezierCurveTo(-110, 20, -190, -20, -262, -86); c.bezierCurveTo(-190, -96, -90, -80, 20, -62); c.fill();
  c.strokeStyle = '#eef6fa'; c.lineWidth = 8; c.beginPath(); c.moveTo(-250, -86); c.bezierCurveTo(-180, -40, -110, -6, -28, -12); c.stroke();
  c.restore();
}
function ocean(c) {
  c.fillStyle = lin(c, 0, 480, [[0, '#59b6ee'], [0.6, '#a9e2f4'], [1, '#e6fbf5']]); c.fillRect(0, 0, PW, PH);
  disc(c, 1090, 190, 118, 118, '#ffffff');
  const g = c.createRadialGradient(1090, 190, 110, 1090, 190, 300); g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  for (const [x, y, s] of [[200, 150, 1], [1350, 300, 0.7], [430, 260, 0.6]]) for (const [dx, dy, r] of [[0, 0, 46], [52, -18, 58], [112, 4, 40], [-42, 10, 30]]) disc(c, x + dx * s, y + dy * s, r * s, r * s * 0.82, '#ffffff');
  for (const [x, y] of [[420, 130], [505, 175], [330, 210]]) { c.strokeStyle = '#24466e'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 30, y - 4); c.quadraticCurveTo(x - 12, y - 22, x, y); c.quadraticCurveTo(x + 12, y - 22, x + 30, y - 4); c.stroke(); }
  under(c, (x) => c1(x) - 26, '#2bb6c4');
  under(c, c1, lin(c, 390, 560, [[0, '#139fb8'], [1, '#0d80a6']]));
  // 远处小红帆
  c.fillStyle = '#ff5a40'; c.beginPath(); c.moveTo(1240, c1(1240) - 96); c.lineTo(1244, c1(1240) - 12); c.lineTo(1302, c1(1240) - 12); c.fill(); c.fillStyle = '#fff6e8'; c.beginPath(); c.moveTo(1234, c1(1240) - 76); c.lineTo(1196, c1(1240) - 12); c.lineTo(1234, c1(1240) - 12); c.fill(); c.fillStyle = '#7a3420'; c.beginPath(); c.moveTo(1188, c1(1240) - 8); c.lineTo(1314, c1(1240) - 8); c.lineTo(1292, c1(1240) + 14); c.lineTo(1214, c1(1240) + 14); c.fill();
  whale(c);
  under(c, c2, lin(c, 480, 700, [[0, '#14a9b4'], [1, '#0a6c96']]));
  const foam = (fn, w, n, seed) => {
    c.strokeStyle = '#eafffb'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let x = 0; x <= PW; x += 10) x ? c.lineTo(x, fn(x)) : c.moveTo(x, fn(x)); c.stroke();
    for (let i = 0; i < n; i++) { const x = hash(seed + i) * PW; disc(c, x, fn(x) + hash(seed + i + 1) * 16 - 4, 4 + hash(seed + i + 2) * 9, 3 + hash(seed + i + 3) * 5, 'rgba(236,255,252,0.9)'); }
  };
  foam(c2, 7, 60, 5);
  // 出水处的浪花
  for (let i = 0; i < 170; i++) {
    const side = i % 2 ? 1 : -1, u = hash(i * 3), x = 560 + side * (60 + u * 260) + (hash(i * 3 + 1) - 0.5) * 60, y = c2(x) - Math.sin(u * 3.0) * 140 * hash(i * 3 + 2) - 4;
    disc(c, x, y, 3 + (1 - u) * 12 * hash(i), 3 + (1 - u) * 12 * hash(i), 'rgba(240,255,255,0.93)');
  }
  for (let i = 0; i < 46; i++) disc(c, 430 + hash(i * 5) * 320, c2(430 + hash(i * 5) * 320) - 4 + hash(i * 5 + 1) * 22, 20 + hash(i * 5 + 2) * 28, 9 + hash(i * 5 + 3) * 12, '#f2fffd');
  under(c, c3, lin(c, 610, 780, [[0, '#0b6390'], [1, '#093a68']]));
  foam(c3, 6, 44, 77);
  c.strokeStyle = 'rgba(150,230,235,0.4)'; c.lineWidth = 4;
  for (let k = 0; k < 5; k++) for (let i = 0; i < 16; i++) { const x = hash(k * 31 + i) * PW, y = c3(x) + 26 + k * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - 9, x + 52, y); c.stroke(); }
  canvasGrain(c);
}
const front = () => layer('desert', PW, PH, desert);
const back = () => layer('ocean', PW, PH, ocean);
const wood = () => layer('wood', 80, 780, (c) => {
  const g = c.createLinearGradient(0, 0, 80, 0); g.addColorStop(0, '#b5834f'); g.addColorStop(0.5, '#d9a96e'); g.addColorStop(1, '#a87543'); c.fillStyle = g; c.fillRect(0, 0, 80, 780);
  for (let i = 0; i < 60; i++) { const x = hash(i * 3) * 80; c.strokeStyle = hash(i) > 0.5 ? 'rgba(110,66,28,0.45)' : 'rgba(255,220,160,0.35)'; c.lineWidth = 1 + hash(i * 3 + 1) * 3; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (hash(i + 2) - 0.5) * 16, 260, x + (hash(i + 5) - 0.5) * 16, 520, x + (hash(i + 7) - 0.5) * 8, 780); c.stroke(); }
});

// ---------- 画廊和相机 ----------
const F = 1770, CX = 920, CY = 622, CAMH = 3.0, DIST = 13;
let cam = { yaw: 0, d: DIST };
const toCam = (x, y, z) => { const cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw); return [x * cs + z * sn, y - CAMH, -x * sn + z * cs + cam.d]; };
const P = (x, y, z) => { const p = toCam(x, y, z), k = F / p[2]; return [CX + p[0] * k, CY - p[1] * k]; };
const poly = (c, pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
const q = (c, a, b, cc, d, fill) => poly(c, [P(...a), P(...b), P(...cc), P(...d)], fill);
function box(c, x0, x1, y0, y1, z0, z1, cf, cs, ct) {
  const eye = [Math.sin(cam.yaw) * cam.d, CAMH, -Math.cos(cam.yaw) * cam.d];
  if (eye[0] < x0) q(c, [x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], cs);
  if (eye[0] > x1) q(c, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], cs);
  if (CAMH > y1) q(c, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], ct);
  q(c, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], cf);
}
// 竖直的矩形面贴图：按列切开，每列单独算透视
function texFace(c, a, b, y0, y1, tex, sx0, sw, shade) {
  const A = P(a[0], y0, a[1]), B = P(b[0], y0, b[1]);
  const n = Math.max(1, Math.ceil(Math.abs(B[0] - A[0]) / 2));
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) / 2;
    const x0 = P(lerp(a[0], b[0], u0), y0, lerp(a[1], b[1], u0))[0], x1 = P(lerp(a[0], b[0], u1), y0, lerp(a[1], b[1], u1))[0];
    const bot = P(lerp(a[0], b[0], um), y0, lerp(a[1], b[1], um))[1], top = P(lerp(a[0], b[0], um), y1, lerp(a[1], b[1], um))[1];
    c.drawImage(tex, sx0 + u0 * sw, 0, Math.max(0.5, sw / n), tex.height, Math.min(x0, x1), top, Math.abs(x1 - x0) + 0.7, bot - top);
  }
  const quad = [P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(b[0], y1, b[1]), P(a[0], y1, a[1])];
  if (shade < 0) poly(c, quad, `rgba(38,20,44,${-shade})`); else if (shade > 0) poly(c, quad, `rgba(255,240,206,${shade})`);
}
const turnOf = (i, t) => {
  const u = (t - T0 - i * STAG) / TURN;
  let a = Math.PI * ease.move(clamp(u, 0, 1));
  if (u > 1) a += Math.sin((u - 1) * TURN * 19) * 0.11 * Math.exp(-(u - 1) * TURN * 7);    // 到位后弹一下
  const thud = t - 3.55;                                                                   // 配重落到底，整排一震
  if (thud > 0) a += Math.sin(thud * 17 - i * 0.55) * 0.13 * Math.exp(-thud * 3.6);
  return a;
};
function slat(c, i, t) {
  const cx = -SPAN / 2 + (i + 0.5) * (SPAN / N), a = turnOf(i, t), cs = Math.cos(a), sn = Math.sin(a);
  const R = (x, z) => [cx + x * cs - z * sn, x * sn + z * cs];
  const h = SW / 2, d = TH / 2;
  const faces = [
    { p: [R(-h, -d), R(h, -d)], n: [sn, -cs], tex: front(), sx: (i * PW) / N, sw: PW / N },
    { p: [R(h, d), R(-h, d)], n: [-sn, cs], tex: back(), sx: (i * PW) / N, sw: PW / N },
    { p: [R(h, -d), R(h, d)], n: [cs, sn], tex: wood(), sx: 0, sw: 80 },
    { p: [R(-h, d), R(-h, -d)], n: [-cs, -sn], tex: wood(), sx: 0, sw: 80 },
  ];
  const ex = Math.sin(cam.yaw) * cam.d, ez = -Math.cos(cam.yaw) * cam.d;
  for (const f of faces) {
    const mx = (f.p[0][0] + f.p[1][0]) / 2, mz = (f.p[0][1] + f.p[1][1]) / 2;
    if (f.n[0] * (ex - mx) + f.n[1] * (ez - mz) <= 0) continue;
    const lit = Math.max(0, f.n[0] * 0.62 - f.n[1] * 0.62);                                // 暖光从右上方来
    const shade = clamp((lit - 0.62) * 0.62, -0.42, 0.14);
    texFace(c, f.p[0], f.p[1], Y0, Y1, f.tex, f.sx, f.sw, shade);
  }
  // 条片顶端的铜轴
  const [px, py] = P(cx, Y1 + 0.09, 0); disc(c, px, py, 9, 9, '#c99b45'); disc(c, px + 3, py - 3, 3, 3, '#fff0b8');
}
function gallery(c, t) {
  // 墙
  const g = c.createLinearGradient(W, 0, 0, H); g.addColorStop(0, '#fbf5ea'); g.addColorStop(0.55, '#ebe5da'); g.addColorStop(1, '#cfcac4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // 天窗投在墙上的暖光斑
  c.save(); c.filter = 'blur(26px)';
  for (const x of [3.3, 6.4]) q(c, [x, 8.4, 1.5], [x + 2.2, 8.4, 1.5], [x - 1.0, 0.2, 1.5], [x - 3.2, 0.2, 1.5], 'rgba(255,226,170,0.34)');
  // 装置落在墙上的影子
  q(c, [-5.75, 0.45, 1.5], [4.55, 0.45, 1.5], [4.55, 5.75, 1.5], [-5.75, 5.75, 1.5], 'rgba(92,74,84,0.30)');
  c.restore();
  // 地面
  const floor = [P(-30, 0, 1.5), P(30, 0, 1.5), P(30, 0, -7), P(-30, 0, -7)];
  const fy = floor[0][1];
  const fg = c.createLinearGradient(0, fy - 10, 0, H); fg.addColorStop(0, '#b9a48c'); fg.addColorStop(1, '#d9c6ab'); poly(c, floor, fg);
  c.strokeStyle = 'rgba(122,96,70,0.3)'; c.lineWidth = 2;
  for (let x = -14; x <= 14; x += 0.9) { c.beginPath(); c.moveTo(...P(x, 0, 1.5)); c.lineTo(...P(x, 0, -6)); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(...P(-20, 0.02, 1.5)); c.lineTo(...P(20, 0.02, 1.5)); c.stroke();
  c.save(); c.filter = 'blur(14px)'; q(c, [-5.8, 0.01, 0.5], [4.8, 0.01, 0.5], [4.8, 0.01, -0.7], [-5.8, 0.01, -0.7], 'rgba(80,56,40,0.3)'); c.restore();
}
function frame(c) {
  const oak = '#c4905a', side = '#8f6034', top = '#e0b27c';
  box(c, -5.45, -5.1, 0, 6.55, -0.22, 0.22, oak, side, top);
  box(c, 5.1, 5.45, 0, 6.55, -0.22, 0.22, oak, side, top);
  box(c, -5.45, 5.45, 6.22, 6.55, -0.24, 0.24, oak, side, top);
  box(c, -5.45, 5.45, 0.5, 0.82, -0.24, 0.24, oak, side, top);
}
function counterweight(c, t) {
  // 配重顺着右边柱子下落，拉绳带着竖条一根根转
  const k = seg(t, T0 - 0.1, 3.55, ease.move), y = lerp(5.1, 0.82, k) + (t > 3.55 ? Math.abs(Math.sin((t - 3.55) * 16)) * 0.09 * Math.exp(-(t - 3.55) * 6) : 0);
  const x = 5.85, z = -0.1;
  c.strokeStyle = '#7b4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(...P(5.3, 6.62, z)); c.quadraticCurveTo(...P(x, 6.85, z), ...P(x, 6.45, z)); c.lineTo(...P(x, y + 0.72, z)); c.stroke();
  const [px, py] = P(5.55, 6.55, z); disc(c, px, py, 30, 30, '#8a6427'); disc(c, px, py, 23, 23, '#e6b957'); disc(c, px, py, 7, 7, '#6e4c18');
  const ang = k * 17; c.strokeStyle = '#8a6427'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = ang + (i * Math.PI) / 3; c.beginPath(); c.moveTo(px - Math.cos(a) * 22, py - Math.sin(a) * 22); c.lineTo(px + Math.cos(a) * 22, py + Math.sin(a) * 22); c.stroke(); }
  const [bx, by] = P(x, y, z), [, ty] = P(x, y + 0.72, z), w = 62;
  const g = c.createLinearGradient(bx - w / 2, 0, bx + w / 2, 0); g.addColorStop(0, '#6e4c18'); g.addColorStop(0.45, '#c9973f'); g.addColorStop(0.72, '#ffeaa8'); g.addColorStop(1, '#8a6427');
  c.fillStyle = g; c.beginPath(); c.roundRect(bx - w / 2, ty, w, by - ty, 10); c.fill(); disc(c, bx, ty + 2, w / 2, 7, '#f1cf80');
}
function foreground(c) {
  // 左边一盆橄榄树：镜头一动就有前后
  const [x, y] = P(-6.45, 0, 0.5), s = F / toCam(-6.45, 0, 0.5)[2];
  c.fillStyle = 'rgba(80,56,40,0.28)'; c.beginPath(); c.ellipse(x - 30, y, 0.8 * s, 0.14 * s, 0, 0, TAU); c.fill();
  c.strokeStyle = '#7a5c3e'; c.lineWidth = 0.09 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 0.8 * s); c.quadraticCurveTo(x - 0.14 * s, y - 1.9 * s, x + 0.04 * s, y - 2.8 * s); c.stroke();
  for (let i = 0; i < 260; i++) { const a = hash(i * 3) * TAU, r = Math.sqrt(hash(i * 3 + 1)), lx = x + Math.cos(a) * r * 0.82 * s, ly = y - 2.95 * s + Math.sin(a) * r * 0.95 * s; disc(c, lx, ly, 0.13 * s, 0.045 * s, hash(i) > 0.6 ? '#93a86e' : hash(i) > 0.3 ? '#6f8a54' : '#51703f', hash(i * 3 + 2) * TAU); }
  const pg = c.createLinearGradient(x - 0.5 * s, 0, x + 0.5 * s, 0); pg.addColorStop(0, '#b4603c'); pg.addColorStop(0.68, '#e6946a'); pg.addColorStop(1, '#bd6844');
  poly(c, [[x - 0.5 * s, y - 0.92 * s], [x + 0.5 * s, y - 0.92 * s], [x + 0.37 * s, y], [x - 0.37 * s, y]], pg);
  poly(c, [[x - 0.55 * s, y - 1.03 * s], [x + 0.55 * s, y - 1.03 * s], [x + 0.53 * s, y - 0.87 * s], [x - 0.53 * s, y - 0.87 * s]], '#d8825a');
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '画廊装置',
  shots: [{ t: 0, name: '沙漠驼队翻成碧海鲸跃' }],
  events: [{ t: T0, name: '配重松开，第一根起翻' }, { t: T0 + 11 * STAG + TURN, name: '最后一根到位' }, { t: 3.55, name: '配重落底，整排一震' }],
  async load() { front(); back(); wood(); },
  shutter(t) { return t > 1 && t < 4.1 ? 4 : 1; },
  draw(c, t) {
    cam = { yaw: keys(t, [[0, -0.15], [1.0, -0.12], [3.4, 0.1], [DUR, 0.14]]), d: keys(t, [[0, DIST + 0.45], [3.2, DIST + 0.1], [DUR, DIST - 0.55]]) };
    gallery(c, t);
    const order = [...Array(N).keys()].sort((a, b) => toCam(-SPAN / 2 + (b + 0.5) * (SPAN / N), CAMH, 0)[2] - toCam(-SPAN / 2 + (a + 0.5) * (SPAN / N), CAMH, 0)[2]);
    frame(c);
    for (const i of order) slat(c, i, t);
    counterweight(c, t);
    foreground(c);
  },
};
