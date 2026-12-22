// 065 版画排线：台灯下的黑墨版子上，刻刀一区一区刻出浪里的灯塔；刻完覆纸、按压、揭起来，一张版画翻到眼前。
import { seg, ease, keys, spring, clamp, lerp, hash, noise, smooth } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 8;
const BX = 240, BY = 112, AW = 1440, AH = 862;          // 版面在画面里的位置和大小
const PRESS_T = 5.65, FLIP_T = 6.72;

// ── 区域 ─────────────────────────────
function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function curve(pts, n = 40) {
  const out = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) { const s = (i / n) * m, k = Math.min(m - 1, Math.floor(s)), u = s - k, p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(m, k + 2)];
    out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u * u * u))); }
  return out;
}
const WAVE = curve([[-20, 530], [130, 360], [300, 235], [450, 195], [590, 232], [690, 320], [700, 420], [648, 452], [620, 372], [532, 326], [440, 338], [378, 420], [392, 530], [500, 640], [660, 706], [860, 760], [940, 880], [-20, 880], [-20, 530]], 160);
const ROCK = [[790, 760], [860, 672], [925, 650], [950, 600], [1010, 586], [1140, 590], [1185, 628], [1260, 640], [1310, 706], [1400, 752], [1420, 790], [1230, 812], [1010, 792], [880, 800]];
const towerHalf = (y) => lerp(58, 96, clamp((y - 245) / 355));
const TCX = 1062;
const TOWER = [[TCX - 58, 245], [TCX + 58, 245], [TCX + 96, 600], [TCX - 96, 600]];
const LANT = [TCX, 186];
const inBeam = (x, y) => { const dx = x - LANT[0], dy = y - LANT[1], r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (r < 92) return 0; const A = Math.abs(Math.atan2(Math.sin(a - 3.3), Math.cos(a - 3.3))), B = Math.abs(Math.atan2(Math.sin(a + 0.13), Math.cos(a + 0.13))); const d = Math.min(A / 0.19, B / 0.21); return d < 1 ? (1 - d * d) * clamp(1.15 - r / 1150) : 0; };

// ── 刻线 ─────────────────────────────
const LINES = [];
function line(pts, w, t0, dur, group, taper = 0.55) { LINES.push({ pts, w, t0, dur, group, taper }); }
// 按区域和亮度把一条线切成几段
function clipped(pts, inside, wfn, t0, dur, group, taper) {
  let run = [], ws = [];
  const flush = () => { if (run.length > 2) { const w = ws.reduce((a, b) => a + b, 0) / ws.length; if (w > 0.9) LINES.push({ pts: run, ws, w, t0: t0 + dur * 0.25 * (run[0][0] / AW), dur: dur * 0.75, group, taper: taper ?? 0.5 }); } run = []; ws = []; };
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 7));
    for (let k = 0; k < n; k++) { const x = lerp(ax, bx, k / n), y = lerp(ay, by, k / n), w = inside(x, y) ? wfn(x, y) : 0; if (w > 0.7) { run.push([x, y]); ws.push(w); } else flush(); }
  }
  flush();
}
const path = (pts, n) => curve(pts, n);

function build() {
  LINES.length = 0;
  // ① 轮廓：先单独亮出来
  line(path([[TCX - 98, 602], [TCX - 76, 420], [TCX - 58, 245]], 30), 9, 0.30, 0.28, 'edge', 0.25);
  line(path([[TCX - 86, 244], [TCX, 250], [TCX + 86, 244]], 24), 10, 0.55, 0.14, 'edge', 0.25);
  line(path([[TCX - 80, 222], [TCX, 228], [TCX + 80, 222]], 24), 7, 0.62, 0.12, 'edge', 0.25);
  for (const x of [-46, -16, 16, 46]) line([[TCX + x, 152], [TCX + x, 221]], 6, 0.68 + (x + 46) * 0.0012, 0.1, 'edge', 0.2);
  line(path([[TCX - 60, 150], [TCX - 34, 112], [TCX, 100], [TCX + 34, 112], [TCX + 60, 150]], 30), 8, 0.8, 0.18, 'edge', 0.25);
  line([[TCX, 100], [TCX, 66]], 7, 0.95, 0.08, 'edge', 0.2);
  line(path([[TCX + 58, 245], [TCX + 77, 420], [TCX + 97, 602]], 30), 3.5, 0.98, 0.2, 'edge', 0.25);
  line([...ROCK.slice(0, 8)], 7, 1.02, 0.3, 'edge', 0.2);
  line(path([[-10, 528], [130, 360], [300, 235], [450, 195], [590, 232], [690, 320], [702, 418], [650, 450]], 90), 14, 1.1, 0.45, 'edge', 0.45);
  // ② 塔身：沿圆柱走的弧线，亮面宽、暗面细到消失
  for (let k = 0, y = 262; y < 598; k++, y += 11.5) {
    const h = towerHalf(y), band = Math.floor((y - 262) / 84) % 2;
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; pts.push([TCX + u * h * 0.99, y + Math.sqrt(Math.max(0, 1 - u * u)) * 9]); }
    clipped(pts, (x, yy) => Math.abs(x - TCX) < towerHalf(yy) - 5, (x) => { const u = (x - TCX) / h, lit = clamp(0.62 - u * 0.72); return (band ? 3.4 : 10.5) * Math.pow(lit, 1.3); }, 1.5 + k * 0.028, 0.3, 'tower');
  }
  // 门窗：暗洞外刻一圈
  for (const [x, y, hh] of [[TCX - 12, 330, 36], [TCX - 20, 430, 40], [TCX - 26, 552, 52]]) line(path([[x - 14, y + hh], [x - 14, y + 6], [x, y - 8], [x + 14, y + 6], [x + 14, y + hh]], 30), 5.5, 2.3 + (y - 330) * 0.0008, 0.18, 'tower', 0.2);
  // ③ 礁石：一个面一个方向
  const FACETS = [[[[790, 760], [860, 672], [925, 650], [950, 700], [900, 800], [880, 800]], -1.0, 1.0], [[[925, 650], [950, 600], [1010, 586], [1040, 690], [950, 700]], 0.35, 0.85],
    [[[1010, 586], [1140, 590], [1185, 628], [1120, 700], [1040, 690]], 1.3, 0.5], [[[950, 700], [1040, 690], [1120, 700], [1010, 792], [900, 800]], -0.45, 0.6], [[[1185, 628], [1260, 640], [1310, 706], [1230, 812], [1120, 700]], 0.9, 0.34], [[[1310, 706], [1400, 752], [1420, 790], [1230, 812]], 1.45, 0.22]];
  FACETS.forEach(([P, ang, lit], f) => {
    const cs = Math.cos(ang), sn = Math.sin(ang), cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length;
    for (let j = -16; j <= 16; j++) { const off = j * (lit > 0.6 ? 10 : 15), pts = []; for (let i = 0; i <= 24; i++) { const s = -180 + i * 15; pts.push([cx + cs * s - sn * off + noise(i * 0.3, j + f * 9) * 5, cy + sn * s + cs * off]); } clipped(pts, (x, y) => inPoly(P, x, y) && inPoly(P, x + 5, y + 5) && inPoly(P, x - 4, y - 4), () => 1.6 + 6.4 * lit, 2.05 + f * 0.09 + (j + 16) * 0.006, 0.22, 'rock'); }
  });
  // ④ 大浪：顺着浪脊一层层往里刻
  const spine = curve([[-40, 560], [130, 385], [300, 262], [450, 222], [575, 255], [665, 330], [675, 415]], 90);
  const nrm = spine.map((p, i) => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  for (let k = 0; k < 17; k++) {
    const d = 2 + k * 13 + k * k * 0.5;
    const pts = spine.map(([x, y], i) => { const z = i / (spine.length - 1), dd = d * (0.25 + 0.75 * Math.sin(Math.PI * clamp(0.98 - z * 0.72))); return [x + nrm[i][0] * dd, y + nrm[i][1] * dd + Math.sin(z * 9 + k * 0.7) * 5 * (k / 24)]; });
    clipped(pts, (x, y) => inPoly(WAVE, x, y), (x, y) => { const face = clamp(1 - (k - 2) / 17); return (k % 5 === 4 ? 1.2 : 1.6 + 10 * Math.pow(face, 1.3)) * clamp(1.2 - Math.abs(x - 250) / 640); }, 2.6 + k * 0.042, 0.42, 'wave', 0.65);
  }
  // 浪腹下面的水纹
  for (let k = 0; k < 13; k++) { const y = 610 + k * 21; const pts = []; for (let i = 0; i <= 60; i++) { const x = -20 + i * 16; pts.push([x, y + Math.sin(x * 0.012 + k * 1.3) * 16 + (x - 200) * 0.12]); } clipped(pts, (x, y) => inPoly(WAVE, x, y) && y > 600 && x < 330 + (y - 600) * 1.7, (x, y) => (1.5 + 4.5 * clamp((y - 560) / 300)) * (0.5 + 0.5 * Math.sin(x * 0.028 + k * 2.1)), 3.5 + k * 0.02, 0.3, 'wave'); }
  // 浪花：一爪一爪
  const crest = curve([[240, 258], [360, 204], [470, 190], [580, 222], [668, 296], [704, 372], [694, 436]], 100);
  for (let c = 0; c < 17; c++) {
    const i = Math.round((c / 16) * 100), [x, y] = crest[i], a = crest[Math.max(0, i - 2)], b = crest[Math.min(100, i + 2)], an = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, s = 22 + 30 * Math.sin((c / 16) * Math.PI) + 34 * hash(c, 3);
    for (let f = -1; f <= 1; f++) { const d = an + f * 0.42 + 0.3 + (hash(c, f + 2) - 0.5) * 0.35, m = s * (0.55 + 0.75 * hash(f + 2, c, 9)), p1 = [x + Math.cos(d) * m * 0.55, y + Math.sin(d) * m * 0.55], p2 = [x + Math.cos(d + 0.35) * m, y + Math.sin(d + 0.35) * m], p3 = [x + Math.cos(d + 0.78) * m * 1.08, y + Math.sin(d + 0.78) * m * 1.08]; line(curve([[x, y], p1, p2, p3], 18), 13 - Math.abs(f) * 4, 3.7 + c * 0.026 + (f + 1) * 0.015, 0.14, 'foam', 0.96); }
    if (c % 2) for (let j = 0; j < 4; j++) { const d = an + (hash(c, j) - 0.3) * 1.4, r = s * (1.4 + 1.3 * hash(j, c, 2)), px = x + Math.cos(d) * r, py = y + Math.sin(d) * r; line([[px, py], [px + 3, py + 2]], 8 + 6 * hash(c, j, 5), 4.05 + c * 0.02, 0.05, 'foam', 0.05); }
  }
  // ⑤ 海面：越近行距越宽
  for (let k = 0, y = 566; y < 862; k++, y += 9 + k * 0.85) {
    const pts = []; for (let i = 0; i <= 100; i++) { const x = -20 + i * 15; pts.push([x, y + Math.sin(x * (0.045 - k * 0.0014) + k * 2.4) * (1.5 + k * 0.55)]); }
    clipped(pts, (x, y) => !inPoly(WAVE, x, y) && !inPoly(WAVE, x + 14, y + 10) && !inPoly(ROCK, x, y) && !inPoly(ROCK, x, y - 9) && !inPoly(TOWER, x, y), (x, y) => { const g = 0.5 + 0.5 * Math.sin(x * (0.031 - k * 0.0008) + k * 4.7), moon = Math.exp(-(((x - 800) / 190) ** 2)); return (1.2 + k * 0.42) * clamp(g * 1.5 - 0.35 + moon); }, 4.0 + k * 0.035, 0.36, 'sea');
  }
  // ⑥ 天上的风纹，只占左上一角
  for (let k = 0; k < 11; k++) { const y = 34 + k * 27; const pts = curve([[-20, y + 40], [160, y - 10], [380, y + 6], [560, y + 30], [760, y - 4], [900, y + 8]], 90); clipped(pts, (x, y) => !inPoly(WAVE, x, y + 26) && !inPoly(WAVE, x, y) && inBeam(x, y - 14) <= 0 && inBeam(x, y + 14) <= 0, (x, y) => (1 + 3.6 * clamp(y / 320)) * clamp(1 - x / 960) * (0.6 + 0.4 * Math.sin(x * 0.02 + k)), 4.35 + k * 0.022, 0.34, 'wind', 0.6); }
  // ⑦ 最后一批：从灯室放射出去的光
  for (let i = 0; i < 150; i++) {
    const a = (i / 150) * Math.PI * 2, pts = []; for (let r = 78; r < 1200; r += 9) pts.push([LANT[0] + Math.cos(a) * r, LANT[1] + Math.sin(a) * r]);
    clipped(pts, (x, y) => x > 4 && x < AW - 4 && y > 4 && y < 640 && !inPoly(WAVE, x, y) && !inPoly(TOWER, x, y) && !(Math.abs(x - TCX) < 92 && y > 60 && y < 250), (x, y) => { const b = inBeam(x, y); return b > 0 ? b * 13 * (0.65 + 0.35 * Math.sin(Math.hypot(x - LANT[0], y - LANT[1]) * 0.045 + i)) : 0; }, 4.6 + hash(i, 8) * 0.07, 0.36, 'beam', 0.35);
  }
  // 灯室里最亮
  for (let y = 156; y < 220; y += 9) for (const [x0, x1] of [[-41, -21], [-11, 11], [21, 41]]) line([[TCX + x0, y], [TCX + x1, y]], 7, 4.56 + (y - 156) * 0.001, 0.06, 'beam', 0.15);
  // 版框
  for (const [a, b, t0] of [[[14, 16], [AW - 14, 14], 0.2], [[AW - 14, 14], [AW - 16, AH - 14], 0.32], [[AW - 16, AH - 14], [16, AH - 16], 0.44], [[16, AH - 16], [14, 16], 0.56]]) line(curve([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 30), 6, t0, 0.14, 'frame', 0.12);
  for (const l of LINES) { l.len = 0; l.cum = [0]; for (let i = 1; i < l.pts.length; i++) { l.len += Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]); l.cum.push(l.len); } }
}

// 一条刻线露出到 u：两头尖、中间鼓
function cut(g, l, u) {
  const n = l.pts.length, stop = l.len * u; if (stop <= 0) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    let [x, y] = l.pts[i], s = l.cum[i], last = false;
    if (s > stop) { const [ax, ay] = l.pts[i - 1], f = (stop - l.cum[i - 1]) / (s - l.cum[i - 1]); x = lerp(ax, x, f); y = lerp(ay, y, f); s = stop; last = true; }
    const a = l.pts[Math.max(0, i - 1)], b = l.pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, z = s / l.len;
    const w = ((l.ws ? l.ws[i] : l.w) / 2) * (1 - l.taper + l.taper * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(z * 0.96 + 0.02))), 0.7)) * (u < 1 ? clamp((stop - s) / 14 + 0.35) : 1);
    L.push([x - ((b[1] - a[1]) / d) * w, y + ((b[0] - a[0]) / d) * w]); R.push([x + ((b[1] - a[1]) / d) * w, y - ((b[0] - a[0]) / d) * w]);
    if (last) break;
  }
  g.moveTo(L[0][0], L[0][1]); for (const p of L) g.lineTo(p[0], p[1]); for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath();
}
const headAt = (l, u) => { const s = l.len * clamp(u); let i = 1; while (i < l.pts.length - 1 && l.cum[i] < s) i++; const f = clamp((s - l.cum[i - 1]) / (l.cum[i] - l.cum[i - 1] || 1)); return [lerp(l.pts[i - 1][0], l.pts[i][0], f), lerp(l.pts[i - 1][1], l.pts[i][1], f)]; };

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let wood, mask, carved, rim, bench, print, back, ROUTE, CHIPS;
function textures() {
  wood = mk(AW, AH); { const g = wood.getContext('2d'), im = g.createImageData(AW, AH), d = im.data;
    for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { const r = noise(x * 0.004, y * 0.021, 3) * 18 + noise(x * 0.01, y * 0.09, 4) * 9, ring = Math.sin((y + r * 3 + noise(x * 0.002, y * 0.004, 9) * 90) * 0.16), v = ring * 9 + r + (hash(x, y) - 0.5) * 16, o = (y * AW + x) * 4; d[o] = 232 + v; d[o + 1] = 192 + v; d[o + 2] = 134 + v * 0.8; d[o + 3] = 255; }
    g.putImageData(im, 0, 0); }
  bench = mk(W, H); { const g = bench.getContext('2d'); g.fillStyle = '#4a2f1d'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const y = i * 132 - 30; g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '255,210,160' : '0,0,0'},${0.04 + 0.08 * hash(i, 2)})`; g.fillRect(0, y, W, 132); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y, W, 4); g.fillStyle = 'rgba(255,200,140,.15)'; g.fillRect(0, y + 4, W, 2); }
    for (let i = 0; i < 1400; i++) { g.strokeStyle = `rgba(${hash(i, 3) > 0.5 ? '255,205,150' : '10,4,0'},${0.05 + 0.12 * hash(i, 4)})`; g.lineWidth = 1 + 2 * hash(i, 5); const x = hash(i, 6) * W, y = hash(i, 7) * H; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y + noise(i, 1) * 8, x + 120, y + noise(i, 2) * 8, x + 200 * hash(i, 8), y + noise(i, 3) * 6); g.stroke(); } }
  mask = mk(AW, AH); carved = mk(AW, AH); rim = mk(AW, AH);
  // 成品版画：纸白底，没刻的地方吃墨
  print = mk(AW + 110, AH + 110); { const g = print.getContext('2d');
    g.fillStyle = '#f3eee2'; g.fillRect(0, 0, print.width, print.height);
    const ink = mk(AW, AH), k = ink.getContext('2d'); k.fillStyle = '#17120f'; k.fillRect(0, 0, AW, AH); k.globalCompositeOperation = 'destination-out'; k.translate(AW, 0); k.scale(-1, 1); k.beginPath(); for (const l of LINES) cut(k, l, 1); k.fill(); k.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 9000; i++) { k.fillStyle = `rgba(0,0,0,${0.15 + 0.5 * hash(i, 71)})`; const r = 0.6 + 1.8 * hash(i, 72) ** 2; k.beginPath(); k.arc(hash(i, 73) * AW, hash(i, 74) * AH, r, 0, 7); k.fill(); }
    g.drawImage(ink, 55, 55);
    for (let i = 0; i < 5000; i++) { g.strokeStyle = `rgba(120,100,70,${0.05 + 0.1 * hash(i, 81)})`; g.lineWidth = 0.8; const x = hash(i, 82) * print.width, y = hash(i, 83) * print.height, a = hash(i, 84) * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); } }
  back = mk(AW + 110, AH + 110); { const g = back.getContext('2d'); g.fillStyle = '#eee7d6'; g.fillRect(0, 0, back.width, back.height);
    g.globalAlpha = 0.09; g.translate(back.width, 0); g.scale(-1, 1); g.drawImage(print, 0, 0); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 6000; i++) { g.strokeStyle = `rgba(140,120,90,${0.08 + 0.14 * hash(i, 91)})`; g.lineWidth = 0.9; const x = hash(i, 92) * back.width, y = hash(i, 93) * back.height, a = hash(i, 94) * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); g.stroke(); } }
  // 刻刀走的路：每隔一小会儿跟住一条新线
  const sorted = [...LINES].sort((a, b) => a.t0 - b.t0); ROUTE = []; let next = 0;
  for (const l of sorted) if (l.t0 >= next && l.len > 24) { ROUTE.push(l); next = l.t0 + 0.13; }
  CHIPS = ROUTE.flatMap((l, i) => [0, 1].map((k) => { const [x, y] = headAt(l, 0.35 + 0.45 * k); return { t: l.t0 + l.dur * (0.3 + 0.4 * k), x: BX + x, y: BY + y, i: i * 2 + k }; })).filter((c) => hash(c.i, 17) < 0.6);
}

function tool(g, x, y, lift, rock) {
  const draw = (shadow) => {
    g.save(); g.translate(x + (shadow ? 24 + lift : 0), y + (shadow ? 18 + lift * 0.8 : -lift * 0.3)); g.rotate(0.62 + rock);
    const bar = (a, b, c) => { if (shadow) return '#000'; const q = g.createLinearGradient(0, -c, 0, c); q.addColorStop(0, a); q.addColorStop(0.3, b); q.addColorStop(1, a); return q; };
    g.fillStyle = bar('#5a6066', '#eef3f7', 11); g.beginPath(); g.moveTo(0, 0); g.lineTo(34, -11); g.lineTo(190, -11); g.lineTo(190, 11); g.lineTo(34, 9); g.closePath(); g.fill();
    g.fillStyle = bar('#6b4f16', '#e9c56a', 23); g.fillRect(188, -22, 44, 44);
    g.fillStyle = bar('#4a1c10', '#c2673a', 56); g.beginPath(); g.moveTo(232, -22); g.bezierCurveTo(300, -26, 330, -62, 388, -54); g.bezierCurveTo(452, -44, 452, 44, 388, 54); g.bezierCurveTo(330, 62, 300, 26, 232, 22); g.closePath(); g.fill();
    g.restore();
  };
  g.save(); g.globalAlpha = 0.4; g.filter = 'blur(8px)'; draw(true); g.restore(); draw(false);
}
// 刨花：一片卷起来的薄木片，挑起后飞到版子外面的桌上
function chip(g, c, t) {
  const a = t - c.t; if (a <= 0) return;
  const u = ease.glide(clamp(a / 0.6)), left = c.x < 1000, low = hash(c.i, 8) < 0.3;
  const tx = low ? BX + 60 + hash(c.i, 1) * (AW - 120) : left ? 24 + hash(c.i, 1) * 150 : 1746 + hash(c.i, 1) * 150, ty = low ? 1032 + 36 * hash(c.i, 2) : 150 + 850 * hash(c.i, 2);
  const lift = Math.sin(Math.PI * u) * (170 + 120 * hash(c.i, 9)), x = lerp(c.x, tx, u), y = lerp(c.y, ty, u) - lift;
  const r = 15 + 13 * hash(c.i, 3), sweep = 3.4 + 2.2 * hash(c.i, 7), rot = hash(c.i, 4) * 6.28 + u * (7 + 6 * hash(c.i, 5));
  const curl = (w, inset) => { g.beginPath(); for (let k = 0; k <= 24; k++) { const s = k / 24, an = s * sweep, rr = r * (1 - 0.34 * s) - inset; g[k ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } for (let k = 24; k >= 0; k--) { const s = k / 24, an = s * sweep, rr = r * (1 - 0.34 * s) - inset - w * Math.sin(Math.PI * (0.08 + 0.84 * s)); g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); };
  g.save(); g.translate(x + 7 + lift * 0.35, y + 9 + lift * 0.5); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,.42)'; curl(11, 0); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#c4935a'; curl(12, 0); g.fill(); g.fillStyle = '#ecc88c'; curl(7, 1); g.fill(); g.fillStyle = '#ffeec6'; curl(2.4, 2); g.fill(); g.restore();
}

function carveLayer(t) {
  const m = mask.getContext('2d'); m.clearRect(0, 0, AW, AH); m.fillStyle = '#fff'; m.beginPath();
  for (const l of LINES) if (t > l.t0) cut(m, l, ease.glide(clamp((t - l.t0) / l.dur)));
  m.fill();
  const c = carved.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, AW, AH); c.drawImage(wood, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(mask, 0, 0);
  // 凹槽：朝灯的那一侧壁在阴影里
  const r = rim.getContext('2d'); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, AW, AH); r.drawImage(mask, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(mask, 2.5, 2.5); r.globalCompositeOperation = 'source-in'; r.fillStyle = 'rgba(84,42,14,.85)'; r.fillRect(0, 0, AW, AH);
  c.globalCompositeOperation = 'source-atop'; c.drawImage(rim, 0, 0);
}

function block(g, t) {
  // 版子的厚度和投影
  g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 40; g.shadowOffsetX = 26; g.shadowOffsetY = 30; g.fillStyle = '#7d5128'; g.fillRect(BX - 26, BY - 26, AW + 52, AH + 52); g.restore();
  g.fillStyle = '#b9844a'; g.fillRect(BX - 26, BY - 26, AW + 52, 26); g.fillStyle = '#9a6a38'; g.fillRect(BX - 26, BY, 26, AH + 26);
  g.fillStyle = '#6b431f'; g.fillRect(BX + AW, BY, 26, AH + 26); g.fillRect(BX, BY + AH, AW, 26);
  const q = g.createLinearGradient(BX, BY, BX + AW, BY + AH); q.addColorStop(0, '#2a2420'); q.addColorStop(0.45, '#15110f'); q.addColorStop(1, '#0d0a09'); g.fillStyle = q; g.fillRect(BX, BY, AW, AH);
  // 墨面上留下的滚筒痕
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,225,190,${0.008 + 0.022 * hash(i, 61)})`; g.fillRect(BX, BY + i * 33 + 8 * hash(i, 62), AW, 5 + 20 * hash(i, 63)); }
  carveLayer(t); g.drawImage(carved, BX, BY);
}

function toolPose(t) {
  let i = -1; while (i + 1 < ROUTE.length && ROUTE[i + 1].t0 <= t) i++;
  const at = (l, tt) => { const [x, y] = headAt(l, ease.glide(clamp((tt - l.t0) / l.dur))); return [BX + x, BY + y]; };
  const enter = [2050, 1180];
  if (i < 0) { const u = seg(t, 0, ROUTE[0].t0, ease.move), p = at(ROUTE[0], ROUTE[0].t0); return { x: lerp(enter[0], p[0], u), y: lerp(enter[1], p[1], u), lift: (1 - u) * 60 }; }
  const l = ROUTE[i], p = at(l, t), prev = i ? at(ROUTE[i - 1], l.t0) : p, u = seg(t, l.t0, l.t0 + 0.085, ease.move);
  const out = seg(t, 4.98, 5.42, ease.move);
  return { x: lerp(lerp(prev[0], p[0], u), 2150, out), y: lerp(lerp(prev[1], p[1], u), 1250, out), lift: (i ? Math.sin(Math.PI * u) * 22 : 0) + out * 80 };
}

// 翻面的纸：按列画，近的一边高
function flipPaper(g, cx, cy, ang, liftS, t) {
  const img = ang < Math.PI / 2 ? back : print, pw = back.width, ph = back.height, ca = Math.cos(ang), sa = Math.sin(ang), F = 2600, N = 260;
  const col = (u) => { const x = (u - 0.5) * pw, z = x * sa * (ang < Math.PI / 2 ? 1 : 1), k = F / (F - z); return [cx + x * ca * k * liftS, k * liftS]; };
  g.save(); g.globalAlpha = 0.5; g.filter = 'blur(24px)'; g.fillStyle = '#000'; const off = 30 + 190 * sa; g.fillRect(cx - (Math.abs(ca) * pw) / 2 + off * 0.7, cy - ph / 2 + off, Math.abs(ca) * pw, ph); g.restore();
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, [x0, k0] = col(u0), [x1, k1] = col(u1), k = (k0 + k1) / 2;
    const sx = ang < Math.PI / 2 ? u0 * pw : (1 - u1) * pw, dx = Math.min(x0, x1), dw = Math.abs(x1 - x0) + 0.8;
    g.drawImage(img, sx, 0, pw / N, ph, dx, cy - (ph * k) / 2, dw, ph * k);
    const shade = ang < Math.PI / 2 ? sa * 0.34 : sa * 0.22 * (1 - u0 * 0.5);
    g.fillStyle = `rgba(40,24,10,${shade})`; g.fillRect(dx, cy - (ph * k) / 2, dw - 0.8, ph * k);
  }
}

function draw(ctx, t) {
  const push = keys(t, [[0, 1.06], [1.4, 1.0, ease.glide], [4.7, 1.0], [5.3, 1.015, ease.glide], [DUR, 1.0, ease.glide]]);
  const jolt = t > 5.2 && t < 5.45 ? 0 : 0;
  ctx.save(); ctx.translate(960, 540); ctx.scale(push, push); ctx.translate(-960, -540 + jolt);
  ctx.drawImage(bench, 0, 0);
  block(ctx, t);
  for (const c of CHIPS) chip(ctx, c, t);
  // 覆纸：从上方落下盖住版子
  const cx = BX + AW / 2, cy = BY + AH / 2;
  if (t >= PRESS_T && t < FLIP_T) {
    const u = seg(t, PRESS_T, PRESS_T + 0.34, ease.leave), h = 1 - u, s = 1 + h * 0.18;
    ctx.save(); ctx.globalAlpha = 0.45; ctx.filter = 'blur(20px)'; ctx.fillStyle = '#000'; ctx.fillRect(cx - back.width / 2 + 20 + h * 200, cy - back.height / 2 + 22 + h * 240, back.width, back.height); ctx.restore();
    const oy = -h * h * 1300;
    ctx.drawImage(back, cx - (back.width * s) / 2, cy - (back.height * s) / 2 + oy, back.width * s, back.height * s);
    // 马楝打圈按压：按过的地方墨透到纸背
    const p = seg(t, PRESS_T + 0.36, FLIP_T - 0.04);
    if (p > 0) {
      const at = (q) => [cx - 640 + q * 1280 + Math.cos(q * 38) * 150, cy + Math.sin(q * 38) * 240];
      ctx.save(); ctx.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = at((i / 90) * p); ctx.moveTo(x + 150, y); ctx.arc(x, y, 150, 0, 7); } ctx.clip();
      ctx.globalAlpha = 0.2; ctx.translate(cx, cy); ctx.scale(-1, 1); ctx.drawImage(print, -print.width / 2, -print.height / 2); ctx.restore();
      const [x, y] = at(p);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetX = 18; ctx.shadowOffsetY = 22; const r = ctx.createRadialGradient(x - 40, y - 44, 10, x, y, 128); r.addColorStop(0, '#d9a25c'); r.addColorStop(0.7, '#a86b2e'); r.addColorStop(1, '#6e4018'); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(x, y, 124, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = 'rgba(70,38,12,.55)'; ctx.lineWidth = 3; for (let k = 1; k <= 8; k++) { ctx.beginPath(); ctx.arc(x, y, k * 13, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 70, y - 6); ctx.quadraticCurveTo(x, y - 44, x + 70, y - 6); ctx.stroke(); ctx.lineCap = 'butt';
    }
  }
  if (t >= FLIP_T) {
    const u = seg(t, FLIP_T, FLIP_T + 0.82, ease.move), ang = u * Math.PI, land = t > FLIP_T + 0.82 ? 1 - 0.014 * Math.exp(-(t - FLIP_T - 0.82) * 9) * Math.sin((t - FLIP_T - 0.82) * 24) : 1;
    flipPaper(ctx, cx, cy, ang, (1 + 0.07 * Math.sin(u * Math.PI)) * land, t);
  }
  if (t < PRESS_T + 0.15) { const p = toolPose(t); tool(ctx, p.x, p.y, p.lift, noise(t * 7, 3) * 0.05); }
  ctx.restore();
  // 台灯：左上暖光，右下沉下去
  const after = seg(t, FLIP_T + 0.3, FLIP_T + 1.1);
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  const r = ctx.createRadialGradient(520, 180, 100, 760, 420, 1650); r.addColorStop(0, '#fff6e6'); r.addColorStop(0.42, '#f6dfbd'); r.addColorStop(1, after > 0 ? `rgb(${lerp(92, 150, after)},${lerp(70, 120, after)},${lerp(58, 100, after)})` : '#5c463a'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen'; const q = ctx.createRadialGradient(360, 80, 0, 360, 80, 900); q.addColorStop(0, 'rgba(255,190,110,.22)'); q.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: PRESS_T, what: '黑版上一区一区刻出浪里的灯塔', view: '主角', hero: '版面', cam: '固定', why: '看刻线怎么排出体积' },
    { id: 'B', from: PRESS_T, to: DUR, what: '覆纸、按压、翻起来看版画', view: '主角', hero: '版画', cam: '固定', why: '刻完要印出来', carry: '版面' },
  ],
  events: [{ t: 0.3, what: '轮廓' }, { t: 1.5, what: '塔身' }, { t: 2.6, what: '大浪' }, { t: 4.6, what: '灯光一齐刻出' }, { t: PRESS_T, what: '覆纸' }, { t: FLIP_T, what: '揭纸翻面' }],
  async load() { build(); textures(); },
  draw,
};
