// 074 甩镜衔接：小孩扔出雪球，镜头跟着向右猛甩，甩进冰湖边打中雪人；雪人回敬一个大的，镜头向左甩回来，糊了小孩一脸。
import { seg, ease, keys, clamp, lerp, hash, noise } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5, TAU = Math.PI * 2, HOR = 640;
const C1 = 30 / FPS, C2 = 85 / FPS, ACC = 0.1875, DEC = 0.25;   // 两个切点、甩出和刹车时长
const XA = 1600, XB = XA * DEC / ACC;                            // 切点两侧同速：3·XA/ACC = 3·XB/DEC
const HIT1 = 1.71, THROW2 = 3.29, HIT2 = 3.94;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fill(); };
function line(g, pts, w, color) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
function soft(g, x, y, rx, ry, color, a) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const r = g.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, `rgba(${color},${a})`); r.addColorStop(1, `rgba(${color},0)`); g.fillStyle = r; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}
// 雪做的球：阴天的软光，从上面来
function snowball(g, x, y, r, seed, spin = 0) {
  const gr = g.createRadialGradient(x - r * 0.28, y - r * 0.42, r * 0.1, x, y, r * 1.08);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f1f5fb'); gr.addColorStop(0.85, '#d3deee'); gr.addColorStop(1, '#b4c4de');
  g.fillStyle = gr; g.beginPath(); for (let i = 0; i <= 56; i++) { const a = (i / 56) * TAU, rr = r * (1 + noise(i * 0.7, seed, 5) * 0.035); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.fill();
  for (let i = 0; i < Math.min(90, r * 0.9); i++) { const a = hash(seed, i, 1) * TAU + spin, d = Math.sqrt(hash(seed, i, 2)) * r * 0.86; g.fillStyle = i % 2 ? 'rgba(150,172,208,0.28)' : 'rgba(255,255,255,0.85)'; ell(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + hash(seed, i, 3) * r * 0.05, 1.5 + hash(seed, i, 4) * r * 0.035); }
}
function knit(g, x, y, w, h, color, step = 13) {            // 在当前裁剪区里画一排排 V 字针脚
  g.fillStyle = color; g.fillRect(x, y, w, h);
  for (let j = 0; j * step < h + step; j++) for (let i = 0; i * step < w + step; i++) {
    const px = x + i * step, py = y + j * step;
    line(g, [[px + step * 0.12, py + step * 0.1], [px + step * 0.45, py + step * 0.72]], step * 0.2, 'rgba(90,0,0,0.22)');
    line(g, [[px + step * 0.88, py + step * 0.1], [px + step * 0.55, py + step * 0.72]], step * 0.2, 'rgba(255,255,255,0.2)');
  }
}
function fuzz(g, x, y, r, color, n, len, seed) { for (let i = 0; i < n; i++) { const a = hash(seed, i, 1) * TAU, d = r * (0.72 + hash(seed, i, 2) * 0.22); line(g, [[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a + 0.15) * (d + len), y + Math.sin(a + 0.15) * (d + len)]], 4, color); } }

// ── 布景 ──
const OX = 2600, BW = 7200;
function house(g, x, y, w, h, wall, door) {
  soft(g, x + w / 2, y + 6, w * 0.72, 40, '110,135,180', 0.35);
  g.fillStyle = wall; g.fillRect(x, y - h, w, h);
  for (let i = 0; i < h; i += 24) line(g, [[x, y - h + i], [x + w, y - h + i]], 3, 'rgba(60,20,20,0.16)');
  poly(g, [[x - 34, y - h + 8], [x + w / 2, y - h - w * 0.42], [x + w + 34, y - h + 8]], wall);
  g.strokeStyle = '#fbfdff'; g.lineWidth = 44; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 38, y - h + 2); g.lineTo(x + w / 2, y - h - w * 0.42 - 8); g.lineTo(x + w + 38, y - h + 2); g.stroke();
  line(g, [[x - 38, y - h + 24], [x + w / 2, y - h - w * 0.42 + 16], [x + w + 38, y - h + 24]], 8, '#cfdbec');
  for (let i = 0; i < 9; i++) { const px = x - 20 + i * (w + 40) / 8, py = y - h - w * 0.42 * (1 - Math.abs(i - 4) / 4.4) + 26; line(g, [[px, py], [px, py + 12 + hash(x, i) * 22]], 6, '#eaf3fc'); }
  for (const wx of [0.14, 0.62]) { g.fillStyle = '#fff6e2'; g.fillRect(x + w * wx - 8, y - h * 0.78 - 8, w * 0.24 + 16, h * 0.34 + 16); g.fillStyle = '#ffc44d'; g.fillRect(x + w * wx, y - h * 0.78, w * 0.24, h * 0.34); line(g, [[x + w * (wx + 0.12), y - h * 0.78], [x + w * (wx + 0.12), y - h * 0.44]], 7, '#fff6e2'); line(g, [[x + w * wx, y - h * 0.61], [x + w * (wx + 0.24), y - h * 0.61]], 7, '#fff6e2'); line(g, [[x + w * wx - 14, y - h * 0.42], [x + w * (wx + 0.24) + 14, y - h * 0.42]], 16, '#fbfdff'); }
  g.fillStyle = door; g.beginPath(); g.roundRect(x + w * 0.4, y - h * 0.36, w * 0.2, h * 0.36, [40, 40, 0, 0]); g.fill();
}
function pine(g, x, y, s, seed) {
  soft(g, x, y + 4, 90 * s, 24 * s, '110,135,180', 0.4);
  line(g, [[x, y], [x, y - 60 * s]], 22 * s, '#6a4a3a');
  for (let k = 0; k < 4; k++) {
    const by = y - (44 + k * 66) * s, w = (112 - k * 22) * s, th = y - (150 + k * 70) * s;
    poly(g, [[x - w, by], [x, th], [x + w, by], [x + w * 0.5, by - 8 * s], [x, by + 6 * s], [x - w * 0.5, by - 8 * s]], k % 2 ? '#2f7a62' : '#28705a');
    g.fillStyle = '#f7faff'; g.beginPath(); g.moveTo(x, th); g.quadraticCurveTo(x + w * 0.2, th + 34 * s, x + w * 0.6, by - 34 * s); for (let i = 3; i >= -3; i--) g.lineTo(x + i * w * 0.2, by - (40 + (i & 1) * 16 + hash(seed, k, i + 9) * 8) * s); g.quadraticCurveTo(x - w * 0.2, th + 34 * s, x, th); g.fill();
  }
}
function birch(g, x, y, s, seed) {
  line(g, [[x, y], [x + 8 * s, y - 420 * s]], 24 * s, '#eef0ee');
  for (let i = 0; i < 16; i++) { const yy = y - 20 * s - hash(seed, i) * 390 * s; line(g, [[x - 9 * s + (y - yy) * 0.019, yy], [x + 2 * s + (y - yy) * 0.019, yy - 2]], 6 * s, '#4a4c55'); }
  for (let i = 0; i < 7; i++) { const yy = y - (190 + i * 36) * s, d = i % 2 ? 1 : -1; line(g, [[x + 4 * s, yy], [x + d * (60 + hash(seed, i, 2) * 60) * s, yy - (60 + hash(seed, i, 3) * 50) * s]], 7 * s, '#8d8f98'); }
}
function ground(g, seed) {
  const gr = g.createLinearGradient(0, HOR, 0, H); gr.addColorStop(0, '#e4ebf5'); gr.addColorStop(0.35, '#f7f9fd'); gr.addColorStop(1, '#e9eff9');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= BW; x += 60) g.lineTo(x, HOR + noise(x / 420, seed, 4) * 26); g.lineTo(BW, H); g.fill();
  for (let i = 0; i < 90; i++) { const x = hash(seed, i, 1) * BW, y = HOR + 40 + hash(seed, i, 2) * (H - HOR); soft(g, x, y, 160 + hash(seed, i, 3) * 260, 24 + hash(seed, i, 4) * 26, '150,175,215', 0.22); soft(g, x, y - 30, 180, 26, '255,255,255', 0.9); }
  for (let i = 0; i < 5200; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,255,0.95)' : 'rgba(160,184,218,0.45)'; g.fillRect(hash(seed, i, 5) * BW, HOR + 20 + hash(seed, i, 6) * (H - HOR - 20), 3, 2.4); }
}
function makeSet(which) {
  const c = cv(BW, H), g = c.getContext('2d');
  for (let i = 0; i < 9; i++) soft(g, i * 860 + 200, HOR + 40, 900, 260 + hash(which, i) * 130, '140,162,198', 0.8);   // 远山
  if (which === 0) {
    for (let i = 0; i < 26; i++) pine(g, i * 290 + hash(i, 4) * 90, HOR + 12, 0.55 + hash(i, 5) * 0.25, i);
    const cols = [['#d63a32', '#2f6f8f'], ['#f0a11c', '#7a3b2e'], ['#2a93a8', '#c2453a'], ['#c9402f', '#f2e2c4'], ['#4f7fc4', '#d9452f']];
    [[-1500, 2], [-880, 1], [-260, 4], [110, 0], [1010, 1], [1560, 2], [2320, 3], [3000, 0], [3700, 1]].forEach(([x, k], i) => house(g, x + OX, HOR + 36 + (i % 2) * 14, 300 + (i % 3) * 30, 190 + (i % 2) * 36, ...cols[k]));
    ground(g, 1);
    for (let x = OX + 900; x < OX + 2500; x += 92) { line(g, [[x, 790], [x, 716]], 20, '#a5714a'); g.fillStyle = '#fff'; ell(g, x, 714, 15, 10); }
    line(g, [[OX + 900, 742], [OX + 2460, 742]], 12, '#b98258'); line(g, [[OX + 900, 734], [OX + 2460, 734]], 6, '#fbfdff');
    pine(g, OX + 130, 800, 1.15, 40); pine(g, OX - 640, 840, 1.3, 41); pine(g, OX + 2700, 830, 1.2, 42);
  } else {
    for (let i = 0; i < 40; i++) { const x = i * 190 + hash(i, 14) * 80; i % 3 ? pine(g, x, HOR + 6, 0.6 + hash(i, 15) * 0.3, i + 60) : birch(g, x, HOR + 10, 0.7 + hash(i, 16) * 0.2, i); }
    ground(g, 2);
    const ice = g.createLinearGradient(0, 660, 0, 790); ice.addColorStop(0, '#9fd3e8'); ice.addColorStop(1, '#d4eef8');
    g.fillStyle = '#c4d6ec'; ell(g, OX + 760, 728, 1020, 82); g.fillStyle = ice; ell(g, OX + 760, 724, 985, 66);
    for (let i = 0; i < 26; i++) { const x = OX - 120 + hash(i, 25) * 1760, y = 690 + hash(i, 26) * 68; line(g, [[x, y], [x + 50 + hash(i, 27) * 150, y - 3]], 4, 'rgba(255,255,255,0.8)'); }
    birch(g, OX + 1800, 860, 1.5, 70); birch(g, OX + 1900, 830, 1.2, 71); pine(g, OX + 130, 812, 1.0, 72); birch(g, OX - 420, 870, 1.5, 73); pine(g, OX - 1300, 840, 1.3, 74);
  }
  return c;
}
function makeSky() {
  const c = cv(W, H), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, HOR + 60); gr.addColorStop(0, '#8fa6c6'); gr.addColorStop(0.55, '#bccbde'); gr.addColorStop(1, '#eeeae6'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) soft(g, hash(i, 81) * W, hash(i, 82) * 430, 200 + hash(i, 83) * 340, 50 + hash(i, 84) * 70, i % 3 ? '232,238,248' : '122,144,180', i % 3 ? 0.55 : 0.34);
  return c;
}

// ── 小孩（侧身朝右）──
const SH = [648, 612];
function armAngle(t) {
  return keys(t, [[0, 58], [0.3, 58], [0.82, 206, ease.glide], [0.93, 290, ease.leave], [1.02, 350], [1.24, 392, ease.arrive], [3.6, 58], [4.0, 58], [4.3, -70, ease.arrive], [4.7, 40, ease.glide], [5.0, 62], [5.75, 62]]) * Math.PI / 180;
}
function handAt(t) {
  const a = armAngle(t), bend = t < 0.93 ? -seg(t, 0.3, 0.82) * 0.7 : -0.2;
  const el = [SH[0] + Math.cos(a) * 92, SH[1] + Math.sin(a) * 92];
  return { el, hand: [el[0] + Math.cos(a + bend) * 86, el[1] + Math.sin(a + bend) * 86] };
}
function mitten(g, [x, y], a, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.save(); g.beginPath(); g.ellipse(14, 0, 46, 36, 0, 0, TAU); g.ellipse(2, -34, 17, 24, 0.5, 0, TAU); g.clip(); knit(g, -44, -68, 120, 120, '#e8323c'); g.restore();
  g.fillStyle = '#fff4ee'; g.beginPath(); g.roundRect(-44, -30, 22, 60, 9); g.fill();
  g.restore();
}
function sleeve(g, t, dark) {
  const { el, hand } = handAt(t);
  line(g, [SH, el], 60, dark ? '#157a80' : '#1fa3a8'); line(g, [el, hand], 48, dark ? '#157a80' : '#1fa3a8');
  line(g, [[SH[0] - 6, SH[1] - 16], [el[0] - 6, el[1] - 16]], 10, 'rgba(255,255,255,0.28)');
  mitten(g, hand, Math.atan2(hand[1] - el[1], hand[0] - el[0]));
}
function kid(g, t) {
  const hit = t >= HIT2, τ = Math.max(0, t - HIT2);
  const fall = seg(t, HIT2, HIT2 + 0.46, ease.leave), bump = hit && τ > 0.46 ? Math.abs(Math.sin((τ - 0.46) * 16)) * Math.exp(-(τ - 0.46) * 7) * 18 : 0;
  const laugh = seg(t, 4.75, 4.95), bob = Math.sin(t * 2 * Math.PI * 3.4) * 7 * laugh;
  const windup = seg(t, 0.3, 0.82, ease.glide) * (1 - seg(t, 0.82, 0.98)), lunge = seg(t, 0.82, 1.05, ease.arrive) * (1 - seg(t, 2.4, 3.2));
  soft(g, 610 - fall * 70, 902, 190 + fall * 40, 30, '90,115,165', 0.6);
  g.save(); g.translate(-fall * 56, fall * 66 - bump);
  // 腿
  const legA = [[596 - fall * 10, 772 + fall * 24], [566 + fall * 170, 884 + fall * 2 - fall * 26]], legB = [[640, 772 + fall * 24], [682 + lunge * 46 + fall * 150, 888 - fall * 4]];
  for (const [[hx, hy], [fx, fy]] of [legA, legB]) { line(g, [[hx, hy], [fx, fy]], 50, '#2f4374'); g.fillStyle = '#7a4630'; ell(g, fx + 18, fy + 4, 46, 26, -fall * 0.9); g.fillStyle = '#f3e7d8'; ell(g, fx + 6, fy - 16, 30, 11, -fall * 0.9); }
  g.translate(620, 780); g.rotate(-windup * 0.14 + lunge * 0.17 - fall * 0.42 + bob * 0.004); g.translate(-620, -780 + bob);
  // 后手
  line(g, [[612, 610], [548 + lunge * -10, 690 - fall * 160 - windup * 40]], 46, '#12686e'); mitten(g, [544 + lunge * -10, 700 - fall * 172 - windup * 44], 2.0 - fall * 3.2, 0.8);
  // 羽绒服
  const coat = g.createLinearGradient(540, 540, 700, 800); coat.addColorStop(0, '#2fc0c0'); coat.addColorStop(1, '#127d86');
  g.fillStyle = coat; g.beginPath(); g.moveTo(580, 562); g.bezierCurveTo(540, 620, 528, 730, 548, 790); g.quadraticCurveTo(620, 822, 694, 790); g.bezierCurveTo(712, 700, 702, 590, 672, 552); g.closePath(); g.fill();
  for (const y of [640, 712]) { g.strokeStyle = 'rgba(0,60,70,0.28)'; g.lineWidth = 6; g.beginPath(); g.moveTo(548, y - 6); g.quadraticCurveTo(622, y + 18, 700, y - 8); g.stroke(); line(g, [[560, y - 20], [690, y - 20]], 9, 'rgba(255,255,255,0.14)'); }
  // 头
  g.save(); g.translate(640, 548); g.rotate(-fall * 0.2 + windup * 0.06); g.translate(-640, -548);
  g.fillStyle = '#6b3f28'; ell(g, 606, 480, 66, 74);
  const skin = g.createRadialGradient(668, 446, 8, 648, 472, 94); skin.addColorStop(0, '#ffe2c8'); skin.addColorStop(1, '#f2b392');
  g.fillStyle = skin; ell(g, 650, 472, 84, 82); ell(g, 728, 492, 17, 15);
  g.fillStyle = '#6b3f28'; for (const [x, y, rx, ry, r] of [[626, 420, 62, 30, -0.5], [592, 462, 34, 52, 0.2], [684, 410, 44, 22, 0.25]]) ell(g, x, y, rx, ry, r);
  g.fillStyle = '#f2a98a'; ell(g, 618, 488, 15, 20);
  soft(g, 694, 504, 30, 22, '255,100,100', 0.6);
  if (laugh > 0.5) { line(g, [[682, 470], [698, 456], [712, 470]], 8, '#40241c'); g.fillStyle = '#7c2630'; g.beginPath(); g.moveTo(686, 514); g.quadraticCurveTo(712, 556, 728, 510); g.closePath(); g.fill(); g.fillStyle = '#ff8a8a'; ell(g, 708, 529, 12, 7); }
  else { g.fillStyle = '#33211c'; ell(g, 700, 464, 9, 12); g.fillStyle = '#fff'; ell(g, 703, 460, 3, 3); line(g, [[690, 444 - windup * 6], [716, 448]], 6, '#6b3f28'); g.strokeStyle = '#8a3b36'; g.lineWidth = 6; g.beginPath(); g.moveTo(698, 522); g.quadraticCurveTo(712, 528, 724, 516); g.stroke(); }
  // 帽子：挨打时弹起来，再落回头上
  const hu = clamp(τ / 0.66), hy = hit ? -Math.sin(hu * Math.PI) * 170 : 0;
  g.save(); g.translate(636 - (hit ? Math.sin(hu * Math.PI) * 60 + hu * 8 : 0), 430 + hy + (hit ? hu * 10 : 0)); g.rotate(-0.2 - (hit ? Math.sin(hu * Math.PI) * 0.9 + hu * 0.16 : 0));
  g.save(); g.beginPath(); g.moveTo(-92, 8); g.bezierCurveTo(-96, -108, 80, -130, 94, -2); g.closePath(); g.clip(); knit(g, -100, -120, 200, 140, '#e8323c', 16); g.fillStyle = '#fff4ee'; g.fillRect(-100, -48, 200, 16); g.restore();
  g.save(); g.beginPath(); g.roundRect(-98, -14, 198, 40, 18); g.clip(); knit(g, -98, -14, 198, 40, '#f8efe8', 13); g.restore();
  const py = -106 + Math.sin(t * 11) * 4 * (windup + lunge); g.fillStyle = '#fff6f0'; ell(g, -14, py, 34, 34); fuzz(g, -14, py, 34, '#fff6f0', 70, 12, 91); fuzz(g, -14, py, 26, '#ecd6d0', 30, 8, 92);
  g.restore();
  // 一脸雪
  if (hit) {
    const slide = seg(t, 4.55, 5.05, ease.glide);
    g.globalAlpha = 1; snowball(g, 708 - slide * 16, 458 + slide * 150, 64 * (1 - slide * 0.55) * clamp(τ / 0.04 + 0.3), 33);
    for (const [dx, dy, r] of [[-60, -40, 24], [20, 66, 22], [44, -38, 18], [-50, 50, 14]]) snowball(g, 696 + dx, 478 + dy + slide * 40, r * (1 - slide * 0.6), 34 + r);
  }
  g.restore();
  // 围巾
  g.save(); g.beginPath(); g.roundRect(576, 534, 118, 52, 24); g.clip(); knit(g, 576, 534, 118, 52, '#e8323c', 14); g.restore();
  const flap = Math.sin(t * 9) * 12 * (lunge + fall * (1 - seg(t, 4.6, 5.2)));
  g.save(); g.beginPath(); g.moveTo(590, 546); g.quadraticCurveTo(530, 556 + flap, 486 - lunge * 40, 616 + flap - fall * 60); g.lineTo(522 - lunge * 40, 646 + flap - fall * 60); g.quadraticCurveTo(552, 586 + flap, 600, 580); g.closePath(); g.clip(); knit(g, 440, 500, 200, 180, '#e8323c', 14); g.restore();
  for (let i = 0; i < 5; i++) line(g, [[488 - lunge * 40 + i * 9, 618 + flap - fall * 60 + i * 7], [468 - lunge * 40 + i * 9, 640 + flap - fall * 60 + i * 7]], 6, '#e8323c');
  sleeve(g, t, false);
  g.restore();
}

// ── 雪人（朝左）──
const SX = 1310;
function smArm(t) {          // 投掷臂的角度和长度
  const a = keys(t, [[0, -28], [2.36, -28], [2.52, -108, ease.arrive], [2.66, -108], [2.86, 62, ease.glide], [3.0, 62], [3.16, -34, ease.glide], [THROW2, -152, ease.leave], [3.48, -196, ease.arrive], [4.4, -196], [4.9, -28, ease.glide]]) * Math.PI / 180;
  const len = keys(t, [[0, 170], [2.66, 170], [2.86, 250, ease.glide], [3.0, 250], [3.16, 190]]);
  return [[SX + 62, 556], [SX + 62 + Math.cos(a) * len, 556 + Math.sin(a) * len], a];
}
function stick(g, p0, p1) {
  line(g, [p0, p1], 17, '#6e4630');
  const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  for (const d of [-0.7, 0, 0.7]) line(g, [p1, [p1[0] + Math.cos(a + d) * 42, p1[1] + Math.sin(a + d) * 42]], 9, '#6e4630');
}
function snowman(g, t) {
  const τ = Math.max(0, t - HIT1), hit = t >= HIT1;
  const wob = hit ? Math.exp(-τ * 3.2) * Math.sin(τ * 15) : 0, jolt = hit ? Math.exp(-τ * 6) * Math.sin(Math.min(τ * 12, Math.PI)) : 0;
  const mad = seg(t, 2.52, 2.68), smug = seg(t, 4.2, 4.5);
  soft(g, SX, 908, 240, 36, '90,115,165', 0.62);
  stick(g, [SX - 76, 560], [SX - 210, 500 + wob * 50 + Math.sin(t * 3) * 4 - smug * 66]);
  snowball(g, SX, 780, 148, 3); snowball(g, SX + wob * 8, 578, 106, 4);
  for (const y of [552, 596, 640]) { g.fillStyle = '#3c3f4a'; ell(g, SX - 62 + wob * 8, y, 12, 13); }
  // 围巾
  g.save(); g.beginPath(); g.roundRect(SX - 82 + wob * 12, 468, 164, 46, 22); g.roundRect(SX + 34 + wob * 14, 490, 46, 126 + wob * 20, 18); g.clip(); knit(g, SX - 100, 440, 220, 220, '#f4a615', 14); for (let y = 470; y < 640; y += 40) { g.fillStyle = 'rgba(120,40,160,0.55)'; g.fillRect(SX - 100, y, 220, 10); } g.restore();
  // 头
  g.save(); g.translate(SX + jolt * 46, 478); g.rotate(wob * 0.3 + jolt * 0.22); g.translate(-SX, -478);
  snowball(g, SX, 400, 86, 5);
  const squint = hit && t < 2.36 ? 1 : 0;
  for (const x of [SX - 48, SX - 2]) { if (squint) line(g, [[x - 11, 382], [x + 10, 394], [x - 11, 404]], 7, '#2c2e38'); else { g.fillStyle = '#2c2e38'; ell(g, x, 388, 11, 13 - mad * 3 * (1 - smug)); g.fillStyle = '#fff'; ell(g, x - 4, 384, 3.5, 3.5); } }
  if (mad > 0 && smug < 0.5) { line(g, [[SX - 68, 356], [SX - 30, 370 + mad * 4]], 10, '#4a3428'); line(g, [[SX - 16, 370 + mad * 4], [SX + 22, 354]], 10, '#4a3428'); }
  for (let i = 0; i < 6; i++) { g.fillStyle = '#2c2e38'; const x = SX - 58 + i * 14, y = smug > 0.5 ? 436 + Math.sin((i / 5) * Math.PI) * 14 : 446 - Math.sin((i / 5) * Math.PI) * (mad * 8); ell(g, x, y, 6, 6); }
  const nose = hit ? Math.exp(-τ * 3) * Math.sin(τ * 24) * 0.35 : 0;
  g.save(); g.translate(SX - 36, 412); g.rotate(nose); poly(g, [[2, -18], [-118, 4], [2, 18]], '#ff8a1f'); poly(g, [[2, -18], [-118, 4], [2, -2]], '#ffa63c'); for (const x of [-26, -54, -82]) line(g, [[x, -8], [x - 4, 4]], 4, '#d9650a'); g.restore();
  g.restore();
  // 礼帽：被打飞，翻两圈扣回来盖住眼睛，再被树枝手顶起来
  const u = clamp((t - HIT1) / 0.62), push = seg(t, 2.44, 2.6, ease.arrive);
  const hx = SX + 10 + (hit ? Math.sin(u * Math.PI) * 74 - u * 22 : 0) + wob * 26, hy = 322 - (hit ? Math.sin(u * Math.PI) * 104 : 0) + (hit ? u * 56 : 0) - push * 52;
  g.save(); g.translate(hx, hy); g.rotate(0.1 + (hit ? u * TAU * 2 - u * 0.36 : 0) + push * 0.22);
  g.fillStyle = '#2c2a55'; g.beginPath(); g.roundRect(-58, -100, 116, 106, 14); g.fill(); g.fillStyle = '#e8323c'; g.fillRect(-58, -30, 116, 22); g.fillStyle = '#46427c'; ell(g, 0, -98, 58, 15); g.fillStyle = '#2c2a55'; ell(g, 0, 6, 96, 20); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-44, -94, 18, 62);
  g.restore();
  // 投掷臂和越攒越大的雪球
  const [p0, p1] = smArm(t);
  stick(g, p0, p1);
  if (t > 2.86 && t < THROW2) snowball(g, p1[0], p1[1], 16 + seg(t, 2.86, 3.14, ease.arrive) * 56, 8);
}

// ── 雪球飞行（画面坐标：甩镜时它一直清楚）──
function flight(g, t, frame) {
  const rel = 0.93;
  if (t < rel) { const { hand } = handAt(t); soft(g, hand[0] + 26, hand[1] - 10, 70, 70, '60,90,140', 0.35); snowball(g, hand[0] + 26, hand[1] - 16, 42, 11); return; }
  if (frame < HIT1) {
    const h = handAt(rel).hand, x = keys(t, [[rel, h[0] + 26], [C1, 1130], [HIT1, SX - 70, ease.linear]]), y = keys(t, [[rel, h[1] - 16], [C1, 330, ease.arrive], [HIT1, 396, ease.leave]]);
    trail(g, x, y, 52, -1); soft(g, x, y + 8, 92, 92, '60,90,140', 0.4); snowball(g, x, y, 54, 11, t * 14);
  } else if (frame >= THROW2 && frame < HIT2) {
    const s = smArm(THROW2)[1], x = keys(t, [[THROW2, s[0]], [C2, 830, ease.linear], [HIT2, 668, ease.linear]]), y = keys(t, [[THROW2, s[1]], [C2, 330, ease.arrive], [HIT2, 540, ease.leave]]);
    const r = keys(t, [[THROW2, 72], [HIT2, 96]]); trail(g, x, y, r, 1); soft(g, x, y + 10, r * 1.7, r * 1.7, '60,90,140', 0.4); snowball(g, x, y, r, 8, -t * 12);
  }
}
function trail(g, x, y, r, d) { for (let i = 0; i < 16; i++) { const k = hash(i, 71), back = r + k * r * 4.4; g.fillStyle = `rgba(255,255,255,${0.95 - k * 0.7})`; ell(g, x + d * back, y + (hash(i, 72) - 0.5) * r * 1.5 + k * k * 26, (1 - k) * r * 0.24 + 3, (1 - k) * r * 0.17 + 2); } }
function burst(g, x, y, t0, t, power, dir) {
  const τ = t - t0; if (τ < 0 || τ > 1.3) return;
  soft(g, x + dir * τ * 90, y - τ * 30, (90 + τ * 330) * power, (80 + τ * 240) * power, '255,255,255', 0.95 * Math.exp(-τ * 4));
  for (let i = 0; i < 70; i++) {
    const a = hash(i, 31, t0 > 2 ? 2 : 1) * TAU, v = (180 + hash(i, 32) * 760) * power, px = x + (Math.cos(a) * v + dir * 190) * τ * (1 - τ * 0.25), py = y + (Math.sin(a) * v - 180) * τ + 1150 * τ * τ;
    const r = (5 + hash(i, 33) ** 2 * 26) * power * (1 - clamp((τ - 0.7) / 0.6));
    if (r > 0.5 && py < 920 + hash(i, 34) * 60) { g.fillStyle = '#c3d2ea'; ell(g, px + 3, py + 4, r, r * 0.9); g.fillStyle = '#ffffff'; ell(g, px, py, r * 0.92, r * 0.84); }
  }
}
function flakes(g, t, cam) {
  for (let i = 0; i < 110; i++) { const d = 0.5 + hash(i, 62) * 0.9; let x = (hash(i, 61) * 2200 - cam * d + Math.sin(t * 1.3 + i) * 24) % 2200; if (x < 0) x += 2200; const y = (hash(i, 63) * 1150 + t * 90 * d) % 1150 - 30; g.fillStyle = 'rgba(255,255,255,0.95)'; ell(g, x - 140, y, 3 + d * 3.4, 3 + d * 3.4); }
}
let A;
function camAt(t, frame) {
  if (frame < C1 - 1e-6) return XA * Math.max(0, (t - (C1 - ACC)) / ACC) ** 3;
  if (frame < C2 - 1e-6) return t < C1 + DEC + 0.5 ? -XB * Math.max(0, 1 - (t - C1) / DEC) ** 3 : -XA * Math.max(0, (t - (C2 - ACC)) / ACC) ** 3;
  return XB * Math.max(0, 1 - (t - C2) / DEC) ** 3;
}
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '两个场景',
  shots: [
    { id: 'A1', from: 0, to: C1, what: '小孩抡圆胳膊扔雪球，镜头跟着向右甩', view: '主角', hero: '雪球', cam: '甩', why: '起因', carry: '雪球和甩的方向' },
    { id: 'B', from: C1, to: C2, what: '刹在雪人面前，打飞礼帽；雪人攒个大雪球扔回去', view: '主角、全场', hero: '雪人', cam: '甩', why: '结果和反击', carry: '雪球和甩的方向' },
    { id: 'A2', from: C2, to: DUR, what: '向左甩回来，大雪球糊了小孩一脸，坐倒大笑', view: '主角', hero: '小孩', cam: '甩', why: '包袱' },
  ],
  events: [{ t: 0.93, what: '出手' }, { t: C1, what: '向右甩切' }, { t: HIT1, what: '打中雪人' }, { t: THROW2, what: '雪人回敬' }, { t: C2, what: '向左甩切' }, { t: HIT2, what: '糊脸' }],
  audio: null,
  async load() { A = { sky: makeSky(), a: makeSet(0), b: makeSet(1) }; },
  shutter: (t) => ((t > C1 - ACC - 0.02 && t < C1 + DEC) || (t > C2 - ACC - 0.02 && t < C2 + DEC) ? 48 : (t > HIT1 && t < HIT1 + 0.7) || (t > HIT2 && t < HIT2 + 0.7) ? 18 : 6),
  draw(ctx, t) {
    const frame = Math.round(t * FPS) / FPS, cam = camAt(t, frame), inB = frame >= C1 - 1e-6 && frame < C2 - 1e-6;
    ctx.save(); ctx.translate(960, 720); ctx.scale(1.3, 1.3); ctx.translate(-960, -720);
    ctx.drawImage(A.sky, 0, 0);
    ctx.save(); ctx.translate(-cam, 0);
    ctx.drawImage(inB ? A.b : A.a, -OX, 0);
    inB ? snowman(ctx, t) : kid(ctx, t);
    ctx.restore();
    flight(ctx, t, frame);
    if (inB) burst(ctx, SX - 66 - cam, 396, HIT1, t, 0.85, 1);
    else if (frame >= HIT2 - 1e-6) burst(ctx, 668 - cam, 530, HIT2, t, 1.25, -1);
    flakes(ctx, t, cam);
    ctx.restore();
  },
};
