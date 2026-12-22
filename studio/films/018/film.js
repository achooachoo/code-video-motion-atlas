// 018 卡拉OK扫色：钴蓝布上的绣绷，针跟着歌声把“风吹过山岗”从左到右绣成金黄，最后剪线。
// 五个字的起止照原声的音高变化量的；末字是长音，绣得也最慢。
import { clamp, lerp, ease, seg, keys, hash, rng } from '/kit/lib.js';

const W = 1920, H = 1080;
const TEXT = '风吹过山岗';
const NOTE = [[0.50, 1.04], [1.04, 1.54], [1.54, 2.13], [2.13, 2.69], [2.69, 4.36]];
const CX = [360, 660, 960, 1260, 1560], CY = 505, SIZE = 292;
const HOOP = { x: 960, y: 545, rx: 905, ry: 478 };
const ANG = (72 * Math.PI) / 180;

let chars, back, fore, weave;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: false })]; };

// 一根线：投影、线身、受光的一道亮边
const thread = (g, x0, y0, x1, y1, w, col, hi, sh = 0.42) => {
  g.lineCap = 'round';
  if (sh) { g.strokeStyle = `rgba(4,14,52,${sh})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + 3.5, y0 + 4.5); g.lineTo(x1 + 3.5, y1 + 4.5); g.stroke(); }
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  const nx = dy / l, ny = -dx / l, s = nx + ny > 0 ? -1 : 1, o = w * 0.2 * s;
  g.strokeStyle = hi; g.lineWidth = w * 0.34;
  g.beginPath(); g.moveTo(x0 + dx * 0.16 + nx * o, y0 + dy * 0.16 + ny * o); g.lineTo(x0 + dx * 0.72 + nx * o, y0 + dy * 0.72 + ny * o); g.stroke();
};

// 从蒙版描出字的外轮廓（字体里笔画有重叠，直接 strokeText 会描出里面的线）
const contours = (inside, S) => {
  const segs = new Map(), key = (p) => p[0] + ',' + p[1], add = (a, b) => segs.set(key(a), [a, b]);
  for (let y = 0; y < S - 1; y++) for (let x = 0; x < S - 1; x++) {
    const c = (inside(x, y) ? 8 : 0) | (inside(x + 1, y) ? 4 : 0) | (inside(x + 1, y + 1) ? 2 : 0) | (inside(x, y + 1) ? 1 : 0);
    if (!c || c === 15) continue;
    const T = [x + 0.5, y], R = [x + 1, y + 0.5], B = [x + 0.5, y + 1], L = [x, y + 0.5];
    // 线段统一让“字”在行进方向的同一侧
    const table = { 1: [[B, L]], 2: [[R, B]], 3: [[R, L]], 4: [[T, R]], 5: [[T, L], [B, R]], 6: [[T, B]], 7: [[T, L]], 8: [[L, T]], 9: [[B, T]], 10: [[L, B], [R, T]], 11: [[R, T]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]] };
    for (const [a, b] of table[c]) add(a, b);
  }
  const out = [];
  while (segs.size) {
    let [k, [a, b]] = segs.entries().next().value; segs.delete(k);
    const line = [a, b];
    while (segs.has(key(b))) { const k2 = key(b); [, b] = segs.get(k2); segs.delete(k2); line.push(b); }
    if (line.length < 12) continue;
    const n = line.length - 1, sm = [];
    for (let i = 0; i < n; i += 3) { let sx = 0, sy = 0; for (let j = -3; j <= 3; j++) { const q = line[(i + j + n) % n]; sx += q[0]; sy += q[1]; } sm.push([sx / 7, sy / 7]); }
    out.push(sm);
  }
  return out;
};

// 量出每个字里的针脚：沿固定角度扫过字形，长的一段拆成几针，错开接缝
const stitchesOf = (ch, i) => {
  const S = 360, [c, g] = canvas(S, S);
  g.font = `900 ${SIZE}px "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000';
  g.fillText(ch, S / 2, S / 2 + 8);
  const d = g.getImageData(0, 0, S, S).data;
  const inside = (x, y) => x >= 0 && y >= 0 && x < S && y < S && d[((y | 0) * S + (x | 0)) * 4 + 3] > 120;
  const ux = Math.cos(ANG), uy = -Math.sin(ANG), nx = -uy, ny = ux, R = rng(40 + i), out = [];
  let k = 0;
  for (let o = -260; o <= 260; o += 6.2, k++) {
    let start = null;
    for (let s = -260; s <= 261; s++) {
      const x = S / 2 + nx * o + ux * s, y = S / 2 + ny * o + uy * s, on = s <= 260 && inside(x, y);
      if (on && start === null) start = s;
      if (!on && start !== null) {
        const len = s - start;
        if (len > 3) {
          const n = Math.max(1, Math.round(len / 46)), cuts = [start];
          for (let j = 1; j < n; j++) cuts.push(start + (len * (j + ((k % 3) - 1) * 0.22)) / n);
          cuts.push(s);
          for (let j = 0; j < cuts.length - 1; j++) {
            const a = cuts[j] - 1.5, b = cuts[j + 1] + 0.5;
            const P = (v) => [CX[i] - S / 2 + S / 2 + nx * o + ux * v, CY - S / 2 + S / 2 + ny * o + uy * v];
            const p = P(a), q = P(b), tone = R();
            out.push({ x0: p[0], y0: p[1], x1: q[0], y1: q[1], mx: (p[0] + q[0]) / 2, tone, v: a });
          }
        }
        start = null;
      }
    }
  }
  let l = 1e9, r = -1e9;
  for (const s of out) { l = Math.min(l, s.mx); r = Math.max(r, s.mx); }
  out.sort((a, b) => a.mx - b.mx);
  const edge = new Path2D();
  for (const line of contours(inside, S)) {
    line.forEach(([x, y], j) => edge[j ? 'lineTo' : 'moveTo'](CX[i] - S / 2 + x, CY - S / 2 + y));
    edge.closePath();
  }
  return { list: out, edge, l: l - 3, r: r + 3 };
};

const whenOf = (i, mx) => { const C = chars[i]; return lerp(NOTE[i][0], NOTE[i][1], (mx - C.l) / (C.r - C.l)); };

// 针走到哪里：扫过的前沿（横向连续），上下随针脚起落
const front = (t) => {
  if (t < NOTE[0][0]) return [lerp(chars[0].l - 150, chars[0].l, ease.move(seg(t, 0, NOTE[0][0]))), CY - 20];
  for (let i = 0; i < 5; i++) {
    const [a, b] = NOTE[i];
    if (t <= b) {
      const x = lerp(chars[i].l, chars[i].r, (t - a) / (b - a));
      const prev = i > 0 ? chars[i - 1].r : x;
      const m = i > 0 ? clamp((t - a) / 0.09, 0, 1) : 1;
      return [lerp(prev, x, m), CY + Math.sin(t * 27) * 92];
    }
  }
  return [chars[4].r, CY - 10];
};

const makeBack = () => {
  const [c, g] = canvas(W, H), R = rng(9);
  // 桦木桌面
  const wood = g.createLinearGradient(0, 0, W, H); wood.addColorStop(0, '#f6e3bd'); wood.addColorStop(1, '#dcbb88');
  g.fillStyle = wood; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const y = R() * H; g.strokeStyle = `rgba(150,100,50,${0.05 + R() * 0.12})`; g.lineWidth = 1 + R() * 3;
    g.beginPath(); g.moveTo(-20, y); for (let x = 0; x <= W + 160; x += 160) g.lineTo(x, y + Math.sin(x * 0.004 + i) * 8 + (R() - 0.5) * 4); g.stroke();
  }
  // 绣绷在桌上的影子
  g.save(); g.filter = 'blur(26px)'; g.fillStyle = 'rgba(80,45,10,.42)'; g.beginPath(); g.ellipse(HOOP.x + 38, HOOP.y + 46, HOOP.rx + 22, HOOP.ry + 22, 0, 0, 7); g.fill(); g.restore();
  // 布
  g.save(); g.beginPath(); g.ellipse(HOOP.x, HOOP.y, HOOP.rx, HOOP.ry, 0, 0, 7); g.clip();
  const cloth = g.createRadialGradient(560, 240, 100, 1000, 620, 1300); cloth.addColorStop(0, '#3a74e4'); cloth.addColorStop(0.55, '#2053c2'); cloth.addColorStop(1, '#12348a');
  g.fillStyle = cloth; g.fillRect(0, 0, W, H);
  // 经纬线
  for (let y = 0; y < H; y += 4) { g.fillStyle = `rgba(255,255,255,${0.025 + R() * 0.07})`; g.fillRect(0, y, W, 1.6); g.fillStyle = `rgba(0,10,50,${0.08 + R() * 0.1})`; g.fillRect(0, y + 2.2, W, 1.2); }
  for (let x = 0; x < W; x += 4) { g.fillStyle = `rgba(255,255,255,${0.02 + R() * 0.06})`; g.fillRect(x, 0, 1.5, H); g.fillStyle = `rgba(0,10,50,${0.05 + R() * 0.08})`; g.fillRect(x + 2.2, 0, 1.1, H); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.14})`; g.fillRect(R() * W, R() * H, 4 + R() * 14, 1.6); }
  // 早就绣好的山岗和风
  const ridge = (base, amp, ph, col, hi, len) => {
    for (let x = 40; x < W - 30; x += 9) {
      const y = base + Math.sin(x * 0.0047 + ph) * amp + Math.sin(x * 0.012 + ph * 2) * amp * 0.34;
      for (let k = 0; k < 3; k++) { const h = len * (0.8 + R() * 0.3); thread(g, x + (R() - 0.5) * 3, y + k * len * 0.92, x + 8 + (R() - 0.5) * 3, y + k * len * 0.92 + h, 7.5, col, hi, 0.34); }
    }
  };
  ridge(800, 46, 0.6, '#1fa383', '#7fe3c4', 34);
  ridge(895, 52, 3.1, '#63b62f', '#c3ee7c', 36);
  ridge(978, 34, 5.0, '#2f8a3c', '#8fd07c', 38);
  const curl = (x, y, len, r, col, hi) => {
    const pts = [];
    for (let s = 0; s < len; s += 3) pts.push([x + s, y + Math.sin(s * 0.012) * 14]);
    const [ex, ey] = pts[pts.length - 1];
    for (let a = 0; a < 5.4; a += 3 / (r * (1 - a / 8))) { const rr = r * (1 - a / 8); pts.push([ex + Math.sin(a) * rr, ey - r + Math.cos(a) * rr]); }
    for (let i = 0; i + 7 < pts.length; i += 9) thread(g, pts[i][0], pts[i][1], pts[i + 7][0], pts[i + 7][1], 8, col, hi);
  };
  curl(190, 270, 300, 44, '#f4f6ff', '#ffffff'); curl(330, 318, 210, 28, '#bcd4ff', '#eef4ff');
  curl(1150, 236, 330, 40, '#f4f6ff', '#ffffff'); curl(1270, 300, 180, 26, '#ff8a6a', '#ffc3ae');
  // 几片飞叶
  const leaf = (x, y, a, s, col, hi) => {
    for (let k = -7; k <= 7; k++) {
      const u = k / 7.6, half = Math.sin((u * 0.5 + 0.5) * Math.PI) * s * 0.42;
      const cx = x + Math.cos(a) * u * s, cy = y + Math.sin(a) * u * s;
      for (const d of [-1, 1]) thread(g, cx, cy, cx + Math.cos(a + d * 0.95) * half, cy + Math.sin(a + d * 0.95) * half, 6.5, col, hi, 0.3);
    }
  };
  leaf(690, 250, -0.4, 52, '#ff7a55', '#ffb59a'); leaf(960, 300, 0.5, 40, '#ffb01f', '#ffe08a'); leaf(1650, 330, -0.8, 46, '#ff7a55', '#ffb59a'); leaf(150, 700, 0.3, 42, '#ffb01f', '#ffe08a');
  g.restore();
  // 木绷子：两圈，带旋钮
  const ring = (rx, ry, w, c0, c1, c2) => {
    const gr = g.createLinearGradient(HOOP.x - rx, HOOP.y - ry, HOOP.x + rx, HOOP.y + ry); gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2);
    g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.ellipse(HOOP.x, HOOP.y, rx, ry, 0, 0, 7); g.stroke();
  };
  g.save(); g.shadowColor = 'rgba(0,10,40,.55)'; g.shadowBlur = 18; g.shadowOffsetX = 8; g.shadowOffsetY = 12; ring(HOOP.rx + 4, HOOP.ry + 4, 36, '#f2c583', '#c98a45', '#8e5320'); g.restore();
  ring(HOOP.rx - 8, HOOP.ry - 8, 10, '#8e5320', '#b97c3c', '#e8b774');
  ring(HOOP.rx + 1, HOOP.ry + 1, 4, '#ffe9bf', '#e6ae66', '#a96c2f');
  for (let i = 0; i < 90; i++) {
    const a = R() * 6.283, len = 0.03 + R() * 0.1, o = (R() - 0.5) * 26;
    g.strokeStyle = `rgba(110,60,15,${0.18 + R() * 0.22})`; g.lineWidth = 1 + R() * 1.4;
    g.beginPath(); g.ellipse(HOOP.x, HOOP.y, HOOP.rx + 4 + o * 0.6, HOOP.ry + 4 + o * 0.6, 0, a, a + len); g.stroke();
  }
  // 上沿的紧固螺丝
  const bx = 540, by = HOOP.y - HOOP.ry * Math.sqrt(1 - ((540 - HOOP.x) / HOOP.rx) ** 2) - 8;
  g.save(); g.translate(bx, by); g.rotate(-0.34);
  const metal = (x, y, w, h) => { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#fff6cf'); gr.addColorStop(0.45, '#d9a83c'); gr.addColorStop(1, '#805a12'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); };
  metal(-52, -24, 40, 40); metal(12, -24, 40, 40); metal(-70, -12, 140, 16); metal(68, -20, 22, 32);
  g.restore();
  return c;
};

// 画面最上层的窗光
const makeLight = () => {
  const [c, g] = canvas(W, H);
  g.filter = 'blur(34px)';
  g.fillStyle = 'rgba(255,238,190,.20)';
  for (const [x, w] of [[-60, 400], [430, 250]]) { g.beginPath(); g.moveTo(x, -60); g.lineTo(x + w, -60); g.lineTo(x + w + 620, H + 60); g.lineTo(x + 620, H + 60); g.fill(); }
  g.fillStyle = 'rgba(10,20,60,.14)'; g.beginPath(); g.moveTo(1500, -60); g.lineTo(2100, -60); g.lineTo(2100, H + 60); g.lineTo(2050, H + 60); g.fill();
  return c;
};

// 粉笔勾的底稿：没唱到的字也读得清
const drawChalk = (g) => {
  g.save(); g.font = `900 ${SIZE}px "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    g.fillStyle = 'rgba(214,230,255,.30)'; g.fillText(TEXT[i], CX[i], CY + 8);
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4.5; g.setLineDash([17, 9]); g.stroke(chars[i].edge);
  }
  g.restore();
};

const drawStitches = (g, t) => {
  const list = [];
  for (let i = 0; i < 5; i++) {
    if (t < NOTE[i][0]) break;
    for (const st of chars[i].list) {
      const at = whenOf(i, st.mx);
      if (t < at) break;
      list.push([st, clamp((t - at) / 0.085, 0, 1)]);
    }
  }
  // 整片线的投影先画，免得后一针的影子压脏前一针
  g.lineCap = 'round'; g.lineWidth = 8.5; g.strokeStyle = '#0b2266';
  g.beginPath();
  for (const [s, p] of list) { g.moveTo(s.x0 + 4, s.y0 + 5.5); g.lineTo(lerp(s.x0, s.x1, p) + 4, lerp(s.y0, s.y1, p) + 5.5); }
  g.stroke();
  for (const [s, p] of list) {
    const col = s.tone < 0.33 ? '#ffbf0f' : s.tone < 0.66 ? '#ffca22' : '#f7ad05';
    thread(g, s.x0, s.y0, lerp(s.x0, s.x1, p), lerp(s.y0, s.y1, p), 7.6, col, s.tone < 0.5 ? '#fff2a6' : '#ffe577', 0);
  }
};

// 绣过的地方再压一圈珊瑚色的轮廓针
const drawEdge = (g, t) => {
  if (t < NOTE[0][0]) return;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.rect(0, 0, front(Math.min(t, NOTE[4][1]))[0] + (t >= NOTE[4][1] ? 20 : -8), H); g.clip();
  for (let i = 0; i < 5; i++) {
    if (t < NOTE[i][0]) break;
    const e = chars[i].edge;
    g.setLineDash([16, 8]);
    g.translate(2.5, 3.5); g.strokeStyle = 'rgba(100,16,8,.6)'; g.lineWidth = 9; g.stroke(e); g.translate(-2.5, -3.5);
    g.strokeStyle = '#ff5d43'; g.lineWidth = 7.5; g.stroke(e);
    g.translate(-1, -1.5); g.strokeStyle = '#ffab97'; g.lineWidth = 2.2; g.stroke(e); g.translate(1, 1.5);
  }
  g.restore();
};

const SPOOL = [1752, 972];
const needleAt = (t) => {
  if (t <= NOTE[4][1]) { const [x, y] = front(t); return [x + 6, y, -0.86 + Math.sin(t * 27 + 1.2) * 0.16]; }
  const p = ease.move(seg(t, NOTE[4][1], NOTE[4][1] + 0.34));
  return [lerp(chars[4].r + 6, 1385, p), lerp(CY - 10, 848, p) - Math.sin(p * Math.PI) * 120, lerp(-0.86, -0.05, p)];
};
const CUT = 4.72;
const drawThread = (g, t) => {
  const [x, y, a] = needleAt(t), ex = x + Math.cos(a) * 226, ey = y + Math.sin(a) * 226;
  const sway = Math.sin(t * 5.1) * 30, p = ease.move(seg(t, NOTE[4][1], NOTE[4][1] + 0.34));
  const L = t <= NOTE[4][1] ? [x - 14, y + 14] : [chars[4].r - 6, CY + 70];   // 布上最后一针
  const path = (ox, oy) => {
    g.beginPath(); g.moveTo(ex + ox, ey + oy);
    g.bezierCurveTo(ex + 150 + ox, ey - 40 + sway * (1 - p) + oy, SPOOL[0] + 60 + ox, SPOOL[1] - lerp(330, 190, p) + oy, SPOOL[0] + ox, SPOOL[1] - 40 + oy);
    g.stroke();
    if (t < CUT) {
      g.beginPath(); g.moveTo(ex + ox, ey + oy);
      g.quadraticCurveTo(lerp(ex - 120, 1690, p) + ox, lerp(ey + 80 + sway * 0.6, 712, p) + oy, L[0] + ox, L[1] + oy); g.stroke();
    } else {
      const s = ease.arrive(seg(t, CUT, CUT + 0.22));
      g.beginPath(); g.moveTo(L[0] + ox, L[1] + oy); g.quadraticCurveTo(L[0] + 4 + s * 18 + ox, L[1] + 46 + s * 20 + oy, lerp(1668, 1712, s) + ox, lerp(690, 672, s) + oy); g.stroke();
      g.beginPath(); g.moveTo(ex + ox, ey + oy); g.quadraticCurveTo(ex + 14 + ox, ey - 66 + s * 60 + oy, lerp(1668, 1640, s) + ox, lerp(696, 816, s) + oy); g.stroke();
    }
  };
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(4,14,52,.34)'; g.lineWidth = 8; path(16, 26);
  g.strokeStyle = '#f9b208'; g.lineWidth = 7.5; path(0, 0);
  g.strokeStyle = '#ffe98e'; g.lineWidth = 2.4; path(-1, -2);
};
const drawNeedle = (g, t) => {
  const [x, y, a] = needleAt(t);
  const shape = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(46, -5.5); g.lineTo(236, -7); g.quadraticCurveTo(254, 0, 236, 7); g.lineTo(46, 5.5); g.closePath(); };
  g.save(); g.translate(x + 22, y + 34); g.rotate(a); g.scale(1, 1.6); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(4,14,52,.38)'; shape(); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 1.6);
  const gr = g.createLinearGradient(0, -7, 0, 7); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#cfd8e6'); gr.addColorStop(0.62, '#6f7b90'); gr.addColorStop(1, '#c2cbdc');
  g.fillStyle = gr; shape(); g.fill();
  g.fillStyle = '#2a3552'; g.beginPath(); g.ellipse(224, 0, 13, 2.6, 0, 0, 7); g.fill();
  g.restore();
};

const drawSpool = (g, t) => {
  const [x, y] = SPOOL;
  g.save(); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(80,45,10,.45)'; g.beginPath(); g.ellipse(x + 34, y + 62, 100, 42, 0, 0, 7); g.fill(); g.restore();
  const disc = (yy, r, c0, c1) => { const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, c0); gr.addColorStop(0.3, c1); gr.addColorStop(1, c0); g.fillStyle = gr; g.beginPath(); g.ellipse(x, yy, r, r * 0.36, 0, 0, 7); g.fill(); };
  const barrel = (y0, y1, r, c0, c1) => { const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, c0); gr.addColorStop(0.3, c1); gr.addColorStop(1, c0); g.fillStyle = gr; g.fillRect(x - r, y0, r * 2, y1 - y0); disc(y1, r, c0, c1); };
  barrel(y + 36, y + 52, 76, '#a8712f', '#f3d09a'); barrel(y - 40, y + 36, 58, '#c77f00', '#ffd23c');
  for (let k = y - 36; k < y + 36; k += 6) { g.strokeStyle = 'rgba(140,80,0,.45)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, k, 58, 58 * 0.36, 0, 0.1, 3.04); g.stroke(); }
  barrel(y - 56, y - 40, 76, '#a8712f', '#f3d09a'); disc(y - 56, 76, '#c99a5c', '#fbe3b4'); disc(y - 56, 20, '#6e4514', '#8b5a1e');
};

const drawScissors = (g, t) => {
  if (t < 4.34) return;
  const come = ease.arrive(seg(t, 4.34, 4.64)), open = t < CUT - 0.07 ? 0.36 : Math.max(0.02, 0.36 * (1 - seg(t, CUT - 0.07, CUT)));
  const px = lerp(2140, 1716, come), py = lerp(800, 722, come);
  const half = (d) => {
    g.save(); g.rotate(d * open);
    const gr = g.createLinearGradient(0, -14, 0, 14); gr.addColorStop(0, '#fdfdff'); gr.addColorStop(0.5, '#b7c1d4'); gr.addColorStop(1, '#5d6880');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-170, 0); g.lineTo(-20, d > 0 ? 17 : -17); g.lineTo(34, d * 6); g.lineTo(-20, 0); g.closePath(); g.fill();
    g.strokeStyle = '#e8503a'; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(14, 0); g.lineTo(82, -d * 30); g.stroke();
    g.beginPath(); g.ellipse(120, -d * 52, 52, 36, -d * 0.45, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,190,170,.8)'; g.lineWidth = 5; g.beginPath(); g.ellipse(118, -d * 56, 52, 36, -d * 0.45, 3.6, 5.2); g.stroke();
    g.restore();
  };
  g.save(); g.translate(px + 20, py + 34); g.rotate(0.2); g.scale(0.82, 0.82); g.filter = 'blur(8px)'; g.globalAlpha = 0.3; g.fillStyle = '#081a4a'; g.fillRect(-160, -16, 330, 32); g.restore();
  g.save(); g.translate(px, py); g.rotate(0.2); g.scale(0.82, 0.82); half(1); half(-1);
  g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.fillStyle = '#7c5c17'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
  g.restore();
};

export default {
  w: W, h: H, fps: 24, dur: 5.0, kind: 'sound',
  shots: [0], events: [...NOTE.map(([t], i) => ({ t, type: 'word', text: TEXT[i] })), { t: CUT, type: 'snip' }],
  audio: { voice: 'sound.wav', voiceGain: 0 },     // assets/mix.py 合好的：原声加剪线声
  async load() {
    await document.fonts.load(`900 ${SIZE}px "Noto Sans SC"`, TEXT);
    await document.fonts.ready;
    chars = [...TEXT].map(stitchesOf);
    back = makeBack(); fore = makeLight();
  },
  draw(ctx, t) {
    const z = keys(t, [[0, 1.0], [2.7, 1.018, ease.glide], [4.36, 1.035, ease.glide], [5.0, 1.036]]);
    ctx.fillStyle = '#e6cc9c'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(960, 560); ctx.scale(z, z); ctx.translate(-960, -560);
    ctx.drawImage(back, 0, 0);
    drawChalk(ctx);
    drawStitches(ctx, t);
    drawEdge(ctx, t);
    drawSpool(ctx, t);
    drawThread(ctx, t);
    drawNeedle(ctx, t);
    drawScissors(ctx, t);
    ctx.restore();
    ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(fore, 0, 0); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.28; ctx.drawImage(fore, 0, 0); ctx.globalAlpha = 1;
  },
};
