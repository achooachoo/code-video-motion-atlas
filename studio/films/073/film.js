// 073 形状匹配切：白瓷砖台面上一刀切开橙子，切面转着转着，硬切成沙滩上同样大小、同样转速的橙色遮阳伞；
// 一阵风掀走伞，底下的盘子里放着那只切开的橙子。
import { seg, ease, keys, clamp, lerp, hash, noise } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.25, TAU = Math.PI * 2, CUT = 63 / FPS, SEG = 10, R = 420;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
function line(g, pts, w, color) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
const spinAt = (t) => 0.35 + Math.max(0, t - 0.8) * 0.85;       // 两镜共用一个转角

// ── 橙子切面（画一次）──
function makeSlice() {
  const c = cv(1000, 1000), g = c.getContext('2d'); g.translate(500, 500);
  const ring = (r, fill) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i <= 160; i++) { const a = (i / 160) * TAU, rr = r + noise(i * 0.55, 0, 2) * 2.2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); };
  ring(R, '#f07a0c'); ring(R - 9, '#ff9a12');
  for (let i = 0; i < 1600; i++) { const a = hash(i, 1) * TAU, r = R - 3 - hash(i, 2) * 22; g.fillStyle = i % 2 ? 'rgba(255,214,90,0.7)' : 'rgba(196,84,0,0.55)'; ell(g, Math.cos(a) * r, Math.sin(a) * r, 1.6 + hash(i, 3) * 2.6, 2); }
  ring(R - 26, '#ffefcf'); ring(R - 44, '#ffd58a');
  for (let s = 0; s < SEG; s++) {
    const a0 = (s / SEG) * TAU + 0.02, a1 = ((s + 1) / SEG) * TAU - 0.02, am = (a0 + a1) / 2;
    const wedge = () => { g.beginPath(); g.moveTo(Math.cos(am) * 40, Math.sin(am) * 40); g.lineTo(Math.cos(a0) * 100, Math.sin(a0) * 100); g.lineTo(Math.cos(a0 + 0.012) * (R - 62), Math.sin(a0 + 0.012) * (R - 62)); g.quadraticCurveTo(Math.cos(am) * (R - 22), Math.sin(am) * (R - 22), Math.cos(a1 - 0.012) * (R - 62), Math.sin(a1 - 0.012) * (R - 62)); g.lineTo(Math.cos(a1) * 100, Math.sin(a1) * 100); g.closePath(); };
    g.save(); wedge(); const rg = g.createRadialGradient(0, 0, 40, 0, 0, R); rg.addColorStop(0, '#ffc43a'); rg.addColorStop(0.45, '#ff9a06'); rg.addColorStop(1, '#f97c00'); g.fillStyle = rg; g.fill(); g.clip();
    for (let k = 0; k < 420; k++) {                          // 一粒粒汁胞，朝圆心拉长
      const u = Math.sqrt(hash(s, k, 1)), r = 60 + u * (R - 90), a = lerp(a0, a1, hash(s, k, 2)), len = 14 + hash(s, k, 3) * 30, wid = 4 + hash(s, k, 4) * 8;
      g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a);
      const gr = g.createLinearGradient(0, -wid, 0, wid); gr.addColorStop(0, 'rgba(255,214,70,0.95)'); gr.addColorStop(0.5, 'rgba(255,156,8,0.85)'); gr.addColorStop(1, 'rgba(214,92,0,0.75)');
      g.fillStyle = gr; ell(g, 0, 0, len, wid * 0.62);
      g.fillStyle = 'rgba(255,250,214,0.85)'; ell(g, -len * 0.2, -wid * 0.26, len * 0.3, wid * 0.13); g.restore();
    }
    g.restore(); wedge(); g.strokeStyle = '#ffe9bd'; g.lineWidth = 6; g.stroke();
  }
  for (let s = 0; s < SEG; s++) { const a = (s / SEG) * TAU; line(g, [[0, 0], [Math.cos(a) * (R - 46), Math.sin(a) * (R - 46)]], 11, '#fff0cc'); }
  g.fillStyle = '#fff1cf'; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, r = 52 + Math.cos(a * SEG) * 14; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
  for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(226,178,96,0.5)'; const a = hash(i, 8) * TAU, r = hash(i, 9) * 44; ell(g, Math.cos(a) * r, Math.sin(a) * r, 3, 3); }
  for (const [a, r] of [[0.95, 116], [3.5, 124]]) { g.fillStyle = '#fff5da'; ell(g, Math.cos(a) * r, Math.sin(a) * r, 24, 12, a); g.fillStyle = 'rgba(190,140,60,0.4)'; ell(g, Math.cos(a) * r + 3, Math.sin(a) * r + 3, 16, 6, a); }
  return c;
}
// ── 整颗橙子（俯视）──
function makeWhole() {
  const c = cv(760, 760), g = c.getContext('2d'); g.translate(380, 380); const r = 330;
  const rg = g.createRadialGradient(-110, -120, 20, 0, 0, r); rg.addColorStop(0, '#ffc24a'); rg.addColorStop(0.35, '#ff980f'); rg.addColorStop(0.8, '#ee7304'); rg.addColorStop(1, '#b94f00');
  g.fillStyle = rg; ell(g, 0, 0, r, r); g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  for (let i = 0; i < 4200; i++) { const a = hash(i, 11) * TAU, rr = Math.sqrt(hash(i, 12)) * r, x = Math.cos(a) * rr, y = Math.sin(a) * rr, s = 2 + hash(i, 13) * 3.2 * (1 - (rr / r) * 0.5); g.fillStyle = 'rgba(176,70,0,0.34)'; ell(g, x + 1.4, y + 1.4, s, s * 0.85); g.fillStyle = 'rgba(255,208,100,0.34)'; ell(g, x - 1.2, y - 1.2, s * 0.6, s * 0.5); }
  const hl = g.createRadialGradient(-120, -130, 0, -120, -130, 150); hl.addColorStop(0, 'rgba(255,255,240,0.75)'); hl.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = hl; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  g.fillStyle = '#7c8c2a'; for (let k = 0; k < 6; k++) ell(g, 22 + Math.cos(k) * 17, -18 + Math.sin(k) * 17, 17, 8, k); g.fillStyle = '#a5913d'; ell(g, 22, -18, 11, 11);
  return c;
}
// ── 白瓷砖台面 ──
function makeTiles() {
  const c = cv(W, H), g = c.getContext('2d');
  g.fillStyle = '#c9d0d4'; g.fillRect(0, 0, W, H);
  const S = 250;
  for (let y = -1; y < 6; y++) for (let x = -1; x < 9; x++) {
    const px = x * S + 85, py = y * S + 40, gr = g.createLinearGradient(px, py, px + S, py + S), v = hash(x + 3, y + 5) * 8;
    gr.addColorStop(0, `rgb(${255 - v},${255 - v},${253 - v})`); gr.addColorStop(1, `rgb(${228 - v},${233 - v},${236 - v})`);
    g.fillStyle = gr; g.beginPath(); g.roundRect(px + 5, py + 5, S - 10, S - 10, 14); g.fill();
    line(g, [[px + 18, py + 10], [px + S - 26, py + 10]], 4, 'rgba(255,255,255,0.95)'); line(g, [[px + 18, py + S - 8], [px + S - 18, py + S - 8]], 3, 'rgba(110,128,140,0.25)');
  }
  g.save(); g.filter = 'blur(50px)'; g.fillStyle = 'rgba(255,238,200,0.5)'; g.beginPath(); g.moveTo(-100, -100); g.lineTo(820, -100); g.lineTo(300, 1180); g.lineTo(-100, 1180); g.fill(); g.restore();
  return c;
}
// ── 沙滩（比画面大一圈）──
const SW = 3400, SH = 2000;
function makeSand() {
  const c = cv(SW, SH), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, SW, SH); gr.addColorStop(0, '#ffe7ac'); gr.addColorStop(1, '#f2c877'); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 500; i++) { const x = hash(i, 21) * SW, y = hash(i, 22) * SH, w = 40 + hash(i, 23) * 160; g.strokeStyle = 'rgba(196,142,66,0.18)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 18, x + w, y + 4); g.stroke(); line(g, [[x + 4, y + 9], [x + w - 6, y + 12]], 4, 'rgba(255,246,206,0.45)'); }
  for (let i = 0; i < 42000; i++) { g.fillStyle = ['rgba(150,100,44,0.4)', 'rgba(255,252,230,0.7)', 'rgba(214,160,86,0.5)'][i % 3]; g.fillRect(hash(i, 31) * SW, hash(i, 32) * SH, 2 + hash(i, 33) * 3, 2 + hash(i, 34) * 2); }
  for (let i = 0; i < 18; i++) {                              // 一串脚印
    const x = 760 + i * 74 + (i % 2) * 8, y = 1590 - i * 26 + (i % 2) * 54;
    g.save(); g.translate(x, y); g.rotate(-0.34); g.fillStyle = 'rgba(166,112,48,0.34)'; ell(g, 0, 0, 30, 15); ell(g, 36, 0, 10, 12); g.fillStyle = 'rgba(255,240,196,0.6)'; ell(g, 2, 7, 24, 5); g.restore();
  }
  return c;
}
function sea(g, t) {                                          // 画在沙滩坐标里：上边一片海
  const edge = (x, off) => 395 + Math.sin(x / 260 + t * 1.7) * 34 + noise(x / 130, t * 0.6, 7) * 26 + off + Math.sin(t * 2.1) * 26;
  const shape = (off, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(-10, -10); for (let x = -10; x <= SW + 20; x += 24) g.lineTo(x, edge(x, off)); g.lineTo(SW + 20, -10); g.fill(); };
  shape(58, 'rgba(176,128,60,0.34)');
  shape(16, 'rgba(232,252,246,0.96)');
  const gr = g.createLinearGradient(0, 0, 0, 440); gr.addColorStop(0, '#0a7fb0'); gr.addColorStop(0.55, '#19b7c4'); gr.addColorStop(1, '#8fe6d4'); shape(-12, gr);
  for (let k = 0; k < 3; k++) {
    const y0 = ((t * 62 + k * 135) % 400) - 30; g.globalAlpha = clamp(Math.min(y0 + 30, 340 - y0) / 110) * 0.75;
    g.strokeStyle = '#eafffb'; g.lineWidth = 9 + k * 2; g.beginPath(); for (let x = -10; x <= SW; x += 30) { const y = y0 + noise(x / 170, k * 9 + t * 0.4, 3) * 28; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.globalAlpha = 1;
  }
  for (let i = 0; i < 520; i++) { const x = hash(i, 41) * SW, o = hash(i, 42) * 60 - 8; g.fillStyle = `rgba(255,255,255,${0.35 + hash(i, 43) * 0.6})`; ell(g, x, edge(x, o), 3 + hash(i, 44) * 9, 3 + hash(i, 44) * 6); }
}
function towel(g, x, y, w, h, rot, a, b) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = 'rgba(130,80,30,0.3)'; g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 18, w, h, 18); g.fill();
  g.fillStyle = a; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 18); g.fill();
  g.fillStyle = b; for (let i = 0; i < 6; i++) g.fillRect(-w / 2 + 40 + i * (w - 80) / 6, -h / 2, (w - 80) / 13, h);
  for (let i = 0; i < 40; i++) { line(g, [[-w / 2, -h / 2 + 8 + i * (h - 16) / 39], [-w / 2 - 20, -h / 2 + 10 + i * (h - 16) / 39]], 4, a); line(g, [[w / 2, -h / 2 + 8 + i * (h - 16) / 39], [w / 2 + 20, -h / 2 + 6 + i * (h - 16) / 39]], 4, a); }
  g.restore();
}
function glass(g, x, y, r) {
  g.fillStyle = 'rgba(130,70,20,0.3)'; ell(g, x + 34, y + 40, r * 1.1, r);
  g.fillStyle = 'rgba(226,250,255,0.85)'; ell(g, x, y, r, r); g.fillStyle = '#ff9e0a'; ell(g, x + 4, y + 5, r * 0.8, r * 0.8);
  g.fillStyle = '#ffc34a'; ell(g, x - 14, y - 12, r * 0.4, r * 0.3, -0.6);
  g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, r - 4, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (const [dx, dy] of [[-30, 14], [-8, 36]]) { g.save(); g.translate(x + dx, y + dy); g.rotate(dx); g.fillRect(-13, -13, 26, 26); g.restore(); }
  line(g, [[x + 6, y + 2], [x + r * 1.45, y - r * 1.2]], 17, '#1591c9'); line(g, [[x + 6, y - 1], [x + r * 1.45, y - r * 1.23]], 5, 'rgba(255,255,255,0.7)');
}
// ── 伞：十片橙色帆布，白伞骨 ──
function umbrella(g, ang, lightAng) {
  const sag = (a) => R * (1 - 0.045 * Math.sin((((a % (TAU / SEG)) + TAU / SEG) % (TAU / SEG)) * SEG / 2));
  for (let s = 0; s < SEG; s++) {
    const a0 = ang + (s / SEG) * TAU, a1 = a0 + TAU / SEG, am = (a0 + a1) / 2, lit = Math.cos(am - lightAng);
    const path = () => { g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 14; i++) { const u = i / 14, a = a0 + u * (a1 - a0), r = R * (1 - 0.04 * Math.sin(u * Math.PI)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
    path(); const gr = g.createRadialGradient(0, 0, 30, 0, 0, R);
    const L = 1 + lit * 0.16, col = (r, gg, b) => `rgb(${Math.min(255, r * L) | 0},${Math.min(255, gg * L) | 0},${Math.min(255, b * L) | 0})`;
    gr.addColorStop(0, col(255, 190, 52)); gr.addColorStop(0.5, col(255, 148, 6)); gr.addColorStop(1, col(236, 112, 0)); g.fillStyle = gr; g.fill();
    g.save(); path(); g.clip();
    const fold = g.createLinearGradient(Math.cos(a0) * R * 0.6, Math.sin(a0) * R * 0.6, Math.cos(a1) * R * 0.6, Math.sin(a1) * R * 0.6);
    fold.addColorStop(0, 'rgba(255,240,180,0.35)'); fold.addColorStop(0.5, 'rgba(255,200,80,0)'); fold.addColorStop(1, 'rgba(150,50,0,0.34)'); g.fillStyle = fold; g.fill();
    for (let r = 70; r < R; r += 9) { g.strokeStyle = 'rgba(255,238,196,0.09)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, a0, a1); g.stroke(); }
    g.restore();
    path(); g.strokeStyle = '#ffedc6'; g.lineWidth = 3; g.stroke();
  }
  g.strokeStyle = '#fff0cc'; g.lineWidth = 24; g.beginPath(); for (let i = 0; i <= 200; i++) { const a = ang + (i / 200) * TAU, r = sag(a - ang) - 34; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
  for (let s = 0; s < SEG; s++) { const a = ang + (s / SEG) * TAU; line(g, [[0, 0], [Math.cos(a) * R, Math.sin(a) * R]], 11, '#fff3d6'); g.fillStyle = '#fff'; ell(g, Math.cos(a) * (R + 4), Math.sin(a) * (R + 4), 11, 11); }
  g.fillStyle = 'rgba(150,70,0,0.3)'; ell(g, 9, 11, 62, 62); g.fillStyle = '#fff1cf'; ell(g, 0, 0, 58, 58); g.fillStyle = '#e9b96a'; ell(g, 3, 4, 20, 20); g.fillStyle = '#fffaf0'; ell(g, -5, -6, 13, 13);
}

let A;
function knife(g, t) {
  const y = keys(t, [[0.28, -760], [0.62, -700], [0.86, 640, ease.leave], [1.02, 700, ease.arrive], [1.45, 1500, ease.leave]]);
  if (y < -740 || y > 1490) return;
  g.save(); g.translate(960, y);
  g.shadowColor = 'rgba(40,50,70,0.4)'; g.shadowBlur = 24; g.shadowOffsetX = 40; g.shadowOffsetY = 46;
  const steel = g.createLinearGradient(-70, 0, 60, 0); steel.addColorStop(0, '#f8fbfd'); steel.addColorStop(0.3, '#aeb8c2'); steel.addColorStop(0.55, '#e8eef2'); steel.addColorStop(1, '#848f9a');
  g.fillStyle = steel; g.beginPath(); g.moveTo(-30, 500); g.quadraticCurveTo(-56, 0, 8, -500); g.lineTo(42, -500); g.lineTo(42, 500); g.closePath(); g.fill();
  g.shadowColor = 'transparent';
  line(g, [[-27, 480], [-42, 100], [-22, -250], [8, -495]], 3, 'rgba(255,255,255,0.95)');
  g.shadowColor = 'rgba(40,50,70,0.35)'; g.shadowOffsetX = 40; g.shadowOffsetY = 46; g.shadowBlur = 24;
  g.fillStyle = '#31343c'; g.beginPath(); g.roundRect(-18, -880, 72, 390, 30); g.fill(); g.shadowColor = 'transparent';
  for (const yy of [-800, -700, -600]) { g.fillStyle = '#c8ced4'; ell(g, 18, yy, 13, 13); }
  g.restore();
}
function kitchen(g, t) {
  g.drawImage(A.tiles, 0, 0);
  const soft = (x, y, rx, ry, a) => { g.save(); g.filter = 'blur(22px)'; g.fillStyle = `rgba(90,70,60,${a})`; ell(g, x, y, rx, ry); g.restore(); };
  // 洒在台面上的几滴汁
  if (t > 0.86) for (let i = 0; i < 26; i++) { const a = hash(i, 51) * TAU, d = 300 + hash(i, 52) * 340, u = seg(t, 0.84, 1.1, ease.arrive), x = 960 + Math.cos(a) * d * u, y = 540 + Math.sin(a) * d * u * 0.8, r = 3 + hash(i, 53) * 11; g.fillStyle = 'rgba(255,160,20,0.75)'; ell(g, x, y, r, r * 0.85); g.fillStyle = 'rgba(255,255,230,0.8)'; ell(g, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.24); }
  if (Math.round(t * FPS) / FPS < 0.83) {
    soft(1020, 600, 330, 320, 0.3);
    const squash = 1 - seg(t, 0.74, 0.84) * 0.035, roll = seg(t, 0, 0.5, ease.arrive);
    g.save(); g.translate(960 - (1 - roll) * 90, 540); g.rotate((roll - 1) * 0.6); g.scale(1 / squash, squash); g.drawImage(A.whole, -380, -380); g.restore();
  } else {
    // 两半倒向两边，切面翻上来；左半滑回正中，右半滑出画
    const open = seg(t, 0.84, 1.24, ease.arrive), back = seg(t, 1.3, 2.05, ease.glide);
    const lx = 960 - open * 300 + back * 300, rx = 960 + open * 340 + back * 1100;
    for (const [x, dir, r] of [[rx, 1, 330], [lx, -1, lerp(330, R, back)]]) {
      const face = lerp(0.14, 1, open), k = r / R;
      soft(x + 46, 586, r * face, r * 0.98, 0.34);
      g.save(); g.translate(x, 540);
      // 半颗果皮的鼓面：翻开时逐渐被切面盖住
      g.save(); g.beginPath(); g.rect(dir < 0 ? -400 : 0, -400, 400, 800); g.clip(); g.scale(lerp(1, 0.86, open), lerp(1, 0.95, open)); g.drawImage(A.whole, -380, -380); g.restore();
      // 果皮侧壁
      for (let d = 34; open > 0.05 && d > 0; d -= 3) { g.fillStyle = d > 24 ? '#c85a02' : '#e8760a'; ell(g, d * dir * (1 - face * 0.6), d * 0.7, r * face, r); }
      g.scale(face * k, k); g.rotate(dir < 0 ? spinAt(t) : -spinAt(t) * 0.3); g.drawImage(A.slice, -500, -500); g.restore();
      if (dir < 0 && face > 0.9) { const hl = g.createRadialGradient(x - r * 0.4, 540 - r * 0.45, 0, x - r * 0.4, 540 - r * 0.45, r * 0.7); hl.addColorStop(0, 'rgba(255,255,236,0.42)'); hl.addColorStop(1, 'rgba(255,255,220,0)'); g.fillStyle = hl; ell(g, x, 540, r - 8, r - 8); }
    }
  }
  knife(g, t);
}
function beach(g, t) {
  const fly = seg(t, 4.15, 5.35, ease.move), lift = seg(t, 3.95, 4.5);
  const z = keys(t, [[CUT, 1], [3.0, 1], [4.05, 0.62, ease.glide], [4.85, 0.62], [5.95, 1.85, ease.glide]]);
  const fx = keys(t, [[4.85, 960], [5.8, 925, ease.glide]]), fy = keys(t, [[4.85, 540], [5.8, 600, ease.glide]]);
  g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-fx, -fy);
  g.save(); g.translate(960 - SW / 2, 540 - SH / 2 - 0); g.drawImage(A.sand, 0, 0); sea(g, t); g.restore();
  // 伞下的东西：浴巾、盘子里切开的橙子、一杯橙汁
  towel(g, 1010, 610, 760, 540, -0.13, '#1c7fbe', '#f4fbff');
  g.fillStyle = 'rgba(30,60,90,0.3)'; ell(g, 916, 636, 196, 190);
  g.fillStyle = '#f7fbfd'; ell(g, 890, 606, 192, 192); g.strokeStyle = '#d5e4ee'; g.lineWidth = 12; g.beginPath(); g.arc(890, 606, 158, 0, TAU); g.stroke();
  for (const [x, y, k, a] of [[858, 586, 0.3, 0.7], [956, 660, 0.22, 2.2]]) { g.save(); g.translate(x, y); g.fillStyle = 'rgba(120,70,20,0.3)'; ell(g, 12, 16, R * k, R * k); g.scale(k, k); g.rotate(a); g.drawImage(A.slice, -500, -500); g.restore(); }
  glass(g, 1160, 520, 72);
  // 拖鞋、皮球
  for (const [x, y, a] of [[380, 760, 0.3], [480, 812, 0.16]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(130,80,30,0.3)'; ell(g, 12, 14, 42, 96); g.fillStyle = '#ff5f7e'; ell(g, 0, 0, 42, 96); g.fillStyle = '#ff91a6'; ell(g, -4, -6, 30, 78); line(g, [[-28, -18], [0, -54], [28, -18]], 13, '#ffffff'); g.restore(); }
  { const bx = 1680, by = 830; g.fillStyle = 'rgba(130,80,30,0.3)'; ell(g, bx + 44, by + 50, 112, 108); ['#e8443a', '#fff', '#2f9fe0', '#fff', '#ffc928', '#fff'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(bx, by); g.arc(bx, by, 112, i * TAU / 6 + 0.4, (i + 1) * TAU / 6 + 0.4); g.fill(); }); const s = g.createRadialGradient(bx - 40, by - 44, 4, bx, by, 112); s.addColorStop(0, 'rgba(255,255,255,0.7)'); s.addColorStop(0.3, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(40,30,60,0.3)'); g.fillStyle = s; ell(g, bx, by, 112, 112); g.fillStyle = '#fff'; ell(g, bx - 8, by - 6, 20, 20); }
  // 伞：影子先走开，再整把翻着滚出画面
  const ang = spinAt(t) + fly * 7.5;
  const ux = 960 + fly * fly * 2300 + lift * 30, uy = 540 - Math.sin(fly * Math.PI) * 240 + fly * 160;
  const tilt = lift * 0.42 + Math.sin(fly * 13) * 0.3 * (fly > 0 ? 1 : 0), ta = -0.5 + fly * 3.2;
  const off = 62 + lift * 70 + Math.sin(fly * Math.PI) * 150;
  if (ux < 3300) {
    g.save(); g.filter = `blur(${10 + lift * 26}px)`; g.translate(ux + off, uy + off * 1.1); g.rotate(ta); g.scale(Math.cos(tilt), 1); g.rotate(-ta); g.fillStyle = `rgba(120,66,20,${0.36 - lift * 0.1})`; ell(g, 0, 0, R * 0.98, R * 0.98); g.restore();
    g.save(); g.translate(ux, uy); g.rotate(ta);
    if (lift > 0.1) { const d = Math.sin(tilt); line(g, [[0, 0], [d * 300, 0]], 24, '#b98a4a'); }
    g.scale(Math.cos(tilt), 1 + lift * 0.02); g.rotate(-ta); g.scale(1 + Math.sin(fly * Math.PI) * 0.14, 1 + Math.sin(fly * Math.PI) * 0.14); umbrella(g, ang, -2.36); g.restore();
  }
  // 风卷起的沙
  if (t > 3.8 && t < 5.4) for (let i = 0; i < 70; i++) { const u = clamp((t - 3.8 - hash(i, 61) * 0.7) / 0.8); if (u <= 0 || u >= 1) continue; const x = 300 + hash(i, 62) * 900 + u * 900, y = 250 + hash(i, 63) * 700 + Math.sin(u * 5 + i) * 20; line(g, [[x, y], [x + 70 + hash(i, 64) * 90, y + 6]], 3, `rgba(255,246,212,${0.75 * Math.sin(u * Math.PI)})`); }
  g.restore();
  const sun = g.createLinearGradient(0, 0, W, H); sun.addColorStop(0, 'rgba(255,250,220,0.22)'); sun.addColorStop(0.5, 'rgba(255,240,200,0)'); sun.addColorStop(1, 'rgba(180,90,20,0.1)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '两个场景',
  shots: [
    { id: 'A', from: 0, to: CUT, what: '刀切开橙子，切面翻上来转着', view: '主角', hero: '橙子切面', cam: '停', why: '记住十瓣和白芯' },
    { id: 'B', from: CUT, to: DUR, what: '同一个圆变成沙滩伞，风掀走伞露出橙子', view: '主角、全场', hero: '橙色沙滩伞', cam: '拉远', why: '匹配切', carry: '圆心、半径、十瓣、转速' },
  ],
  events: [{ t: 0.85, what: '切开' }, { t: CUT, what: '匹配切' }, { t: 4.2, what: '风掀伞' }, { t: 5.3, what: '露出橙子' }],
  audio: null,
  async load() { A = { slice: makeSlice(), whole: makeWhole(), tiles: makeTiles(), sand: makeSand() }; },
  shutter: (t) => ((t > 0.45 && t < 1.9) || (t > 4 && t < 5.5) ? 8 : 2),
  draw(ctx, t) {
    const frame = Math.round(t * FPS) / FPS;
    frame < CUT - 1e-6 ? kitchen(ctx, t) : beach(ctx, t);
  },
};
