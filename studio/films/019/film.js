// 019 滚动字幕：雪后清晨的窗前，老打字机跟着旁白一字一敲；一句打完回车上卷，新句落在同一条打印线上。
// 念到“光”字，第一束阳光落到窗外的松枝上。
import { clamp, lerp, ease, seg, keys, rng } from '/kit/lib.js';

const W = 1920, H = 1080;
const FONT = '"FangSong", "STFangsong", "Noto Serif SC", serif';
const LINES = ['天刚亮。', '我们沿溪上山。', '第一束光落在松针上。'];
const HIT = [
  [0.46, 0.80, 1.12, 1.33],
  [2.06, 2.31, 2.62, 2.93, 3.17, 3.46, 3.69],
  [4.13, 4.36, 4.76, 4.99, 5.30, 5.56, 5.90, 6.15, 6.42, 6.62],
];
const FEED = [[1.62, 1.84], [3.82, 4.04]];
const PX = 600, PW = 1090, TX = 668, ADV = 96, SIZE = 94, BASE = 560, LEAD = 134;   // 纸和打印线

const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let bg, pine, gold, machine, paper, glyphs;

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };

const fir = (g, x, y, h, R, deep) => {
  g.fillStyle = '#6b4a35'; g.fillRect(x - h * 0.022, y - h * 0.12, h * 0.044, h * 0.14);
  for (let k = 0; k < 7; k++) {
    const u = k / 7, w = h * 0.27 * (1 - u * 0.78), ty = y - h * 0.08 - u * h * 0.86, th = h * 0.22 * (1 - u * 0.35);
    g.fillStyle = deep; g.beginPath(); g.moveTo(x, ty - th);
    g.quadraticCurveTo(x + w * 0.35, ty - th * 0.35, x + w, ty);
    for (let j = 0; j < 6; j++) { const a = x + w - (j + 0.5) * w / 3; g.lineTo(a + w / 9, ty - h * 0.028 * R()); g.lineTo(a - w / 12, ty + h * 0.012); }
    g.lineTo(x - w, ty); g.quadraticCurveTo(x - w * 0.35, ty - th * 0.35, x, ty - th); g.fill();
    g.fillStyle = '#f7fbff'; g.beginPath(); g.moveTo(x, ty - th);
    g.quadraticCurveTo(x + w * 0.3, ty - th * 0.4, x + w * 0.78, ty - th * 0.1);
    g.quadraticCurveTo(x + w * 0.3, ty - th * 0.34, x + w * 0.05, ty - th * 0.42);
    g.quadraticCurveTo(x - w * 0.3, ty - th * 0.2, x - w * 0.8, ty - th * 0.1);
    g.quadraticCurveTo(x - w * 0.3, ty - th * 0.45, x, ty - th); g.fill();
  }
};

const makeBg = () => {
  const [c, g] = canvas(), R = rng(3);
  g.fillStyle = lin(g, 0, 0, 0, 700, [[0, '#7db7ee'], [0.55, '#bfe0fb'], [0.8, '#ffe4cf'], [1, '#fff3e6']]); g.fillRect(0, 0, W, H);
  const range = (base, amp, col, cap, seed) => {
    const r = rng(seed), pts = []; for (let x = -60; x <= W + 60; x += 120) pts.push([x + r() * 50, base - r() * amp]);
    g.fillStyle = col; g.beginPath(); g.moveTo(-60, H); pts.forEach((p) => g.lineTo(...p)); g.lineTo(W + 60, H); g.fill();
    g.fillStyle = cap;
    for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1]; if (y < ay && y < by) { g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, bx, 0.55), lerp(y, by, 0.55)); g.lineTo(x + 14, y + (by - y) * 0.34); g.lineTo(x - 16, y + (ay - y) * 0.62); g.lineTo(lerp(x, ax, 0.6), lerp(y, ay, 0.6)); g.fill(); } }
  };
  range(440, 250, '#9dbbe0', '#f4f9ff', 11);
  range(530, 150, '#c3d8f0', '#ffffff', 5);
  const snow = (y0, col, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y0); for (let x = 0; x <= W; x += 60) g.lineTo(x, y0 + Math.sin(x * 0.004 + s) * 34 + Math.sin(x * 0.011 + s) * 9); g.lineTo(W, H); g.fill(); };
  snow(520, '#e6f0fc', 1.2);
  for (let i = 0; i < 16; i++) fir(g, 60 + i * 123 + R() * 60, 556 + R() * 24, 110 + R() * 80, R, '#5d8a9c');
  snow(590, '#f8fbff', 3.6);
  fir(g, 190, 690, 330, R, '#245f55'); fir(g, 390, 660, 215, R, '#2f6f62'); fir(g, 1800, 690, 390, R, '#245f55');
  // 浅松木窗框
  const wood = (x, y, w, h, vert) => {
    g.save(); g.shadowColor = 'rgba(60,35,10,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
    g.fillStyle = vert ? lin(g, x, 0, x + w, 0, [[0, '#f6d7a4'], [0.6, '#e6b977'], [1, '#c9924f']]) : lin(g, 0, y, 0, y + h, [[0, '#fbe2b4'], [0.5, '#e8bd7c'], [1, '#c38a48']]);
    g.fillRect(x, y, w, h); g.restore();
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(150,95,40,${0.1 + R() * 0.2})`; g.lineWidth = 1 + R() * 2; g.beginPath();
      if (vert) { const a = x + R() * w, b = y + R() * h; g.moveTo(a, b); g.bezierCurveTo(a + 5, b + 40, a - 5, b + 80, a + 2, b + 60 + R() * 120); }
      else { const a = x + R() * w, b = y + R() * h; g.moveTo(a, b); g.bezierCurveTo(a + 40, b + 3, a + 80, b - 3, Math.min(x + w, a + 60 + R() * 160), b); }
      g.stroke();
    }
  };
  wood(-20, -20, W + 40, 56, false); wood(-10, 0, 46, 800, true); wood(1718, 30, 34, 700, true); wood(1884, 0, 46, 800, true);
  wood(-20, 700, W + 40, 62, false);
  // 窗台上的积雪
  g.fillStyle = '#fbfdff'; g.beginPath(); g.moveTo(36, 704); for (let x = 36; x <= 1884; x += 44) g.quadraticCurveTo(x + 22, 682 - R() * 16, x + 44, 700 - R() * 5); g.lineTo(1884, 706); g.fill();
  // 桌面
  g.fillStyle = lin(g, 0, 762, 0, H, [[0, '#b9803f'], [0.1, '#e2b374'], [1, '#c48f50']]); g.fillRect(0, 762, W, H - 762);
  for (let i = 0; i < 150; i++) { const y = 772 + R() * 300; g.strokeStyle = `rgba(130,80,30,${0.08 + R() * 0.16})`; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(R() * W - 200, y); g.bezierCurveTo(R() * W, y + 7, R() * W + 200, y - 7, R() * W + 400, y); g.stroke(); }
  return c;
};

// 伸到窗前的一枝松：暗色一层，受光一层
const makePine = (lit) => {
  const [c, g] = canvas(), R = rng(21);
  const bez = (p, u) => [0, 1].map((k) => (1 - u) ** 2 * p[0][k] + 2 * u * (1 - u) * p[1][k] + u * u * p[2][k]);
  const boughs = [
    [[-40, 70], [230, 90], [520, 268]], [[60, 88], [130, 250], [96, 420]], [[170, 122], [330, 180], [372, 368]],
    [[250, 138], [380, 80], [548, 92]], [[-30, 250], [90, 290], [262, 462]], [[330, 190], [420, 230], [440, 300]],
  ];
  const cols = lit ? ['#d9a520', '#f4c93a', '#ffe680', '#9bbf3a'] : ['#1d5348', '#2a6b58', '#3c8268', '#17453f'];
  for (const p of boughs) {
    g.strokeStyle = lit ? '#b9772e' : '#4c3326'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke();
    for (let i = 0; i <= 70; i++) {
      const u = 0.06 + (i / 70) * 0.94, [x, y] = bez(p, u), [x2, y2] = bez(p, Math.min(1, u + 0.02)), [x1, y1] = bez(p, Math.max(0, u - 0.02));
      const a = Math.atan2(y2 - y1, x2 - x1), len = (64 - u * 22) * (0.75 + R() * 0.4);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const b = a + s * (0.35 + R() * 0.75);
        g.strokeStyle = cols[(R() * 4) | 0]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * len, y + Math.sin(b) * len + 6); g.stroke();
      }
    }
  }
  // 针叶上托着的雪：一小团一小团挨着
  const S = rng(8);
  for (const p of boughs) for (let i = 0; i < 6; i++) {
    const u = 0.1 + i * 0.15 + S() * 0.06, [x, y] = bez(p, u);
    for (let k = 0; k < 7; k++) {
      const dx = (k - 3) * (6 + S() * 3), r = 5 + S() * 7 + (3 - Math.abs(k - 3)) * 1.8;
      g.fillStyle = lit ? '#ffe9b0' : '#cfe0f6'; g.beginPath(); g.arc(x + dx, y - 6 + S() * 4, r, 0, 7); g.fill();
      g.fillStyle = lit ? '#fffdf0' : '#ffffff'; g.beginPath(); g.arc(x + dx - 1, y - 9 + S() * 3, r * 0.78, 0, 7); g.fill();
    }
  }
  return c;
};

const roller = (g, x, y, w, h, stops) => { g.fillStyle = lin(g, 0, y, 0, y + h, stops); rr(g, x, y, w, h, h * 0.28); g.fill(); };
const CHROME = [[0, '#8d99a8'], [0.18, '#ffffff'], [0.4, '#c3ccd8'], [0.7, '#5c6676'], [1, '#c9d2de']];
const KEYS = [];
for (let r = 0; r < 3; r++) for (let i = 0; i < 13 - r; i++) KEYS.push([700 + r * 36 + i * 74, 930 + r * 58, r]);
const KEYCAP = 'QWERTYUIOP-=1ASDFGHJKL;\'ZXCVBNM,./2';
const BASKET = { x: 1145, y: 868 };

const makeMachine = () => {
  const [c, g] = canvas();
  g.save(); g.filter = 'blur(24px)'; g.fillStyle = 'rgba(70,35,5,.45)'; rr(g, 490, 800, 1360, 300, 80); g.fill(); g.restore();
  // 机身：黑漆铸铁
  const body = () => { g.beginPath(); g.moveTo(586, 752); g.lineTo(1704, 752); g.quadraticCurveTo(1742, 756, 1756, 800); g.lineTo(1826, 1080); g.lineTo(464, 1080); g.lineTo(534, 800); g.quadraticCurveTo(548, 756, 586, 752); g.closePath(); };
  g.fillStyle = lin(g, 464, 752, 1500, 1080, [[0, '#59616f'], [0.18, '#252a34'], [0.6, '#101319'], [1, '#2b303b']]); body(); g.fill();
  g.strokeStyle = 'rgba(214,230,255,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(474, 1070); g.lineTo(540, 800); g.quadraticCurveTo(552, 762, 588, 758); g.lineTo(1150, 756); g.stroke();
  g.strokeStyle = '#d9ac55'; g.lineWidth = 3; g.beginPath(); g.moveTo(500, 1080); g.lineTo(564, 818); g.quadraticCurveTo(574, 782, 606, 780); g.lineTo(1686, 780); g.quadraticCurveTo(1716, 782, 1726, 818); g.lineTo(1790, 1080); g.stroke();
  // 字杆篮
  g.fillStyle = '#07090d'; g.beginPath(); g.ellipse(BASKET.x, 784, 290, 118, 0, 0, Math.PI); g.fill();
  g.strokeStyle = '#8b95a6'; g.lineWidth = 2.4;
  for (let i = 0; i <= 34; i++) { const a = 0.08 + (i / 34) * (Math.PI - 0.16); g.beginPath(); g.moveTo(BASKET.x + Math.cos(a) * 272, 786 + Math.sin(a) * 104); g.lineTo(BASKET.x + Math.cos(a) * 66, 786 + Math.sin(a) * 26); g.stroke(); }
  g.strokeStyle = lin(g, 855, 0, 1435, 0, CHROME.map(([o, col]) => [o, col])); g.lineWidth = 9; g.beginPath(); g.ellipse(BASKET.x, 784, 290, 118, 0, 0, Math.PI); g.stroke();
  // 色带盘
  for (const x of [700, 1590]) {
    g.fillStyle = lin(g, x - 62, 0, x + 62, 0, [[0, '#3a404c'], [0.35, '#aeb8c8'], [0.55, '#4a515f'], [1, '#22262f']]); g.beginPath(); g.ellipse(x, 822, 68, 34, 0, 0, 7); g.fill();
    g.fillStyle = '#c23a2b'; g.beginPath(); g.ellipse(x, 816, 46, 22, 0, 0, 7); g.fill(); g.fillStyle = '#d8dee8'; g.beginPath(); g.ellipse(x, 814, 16, 8, 0, 0, 7); g.fill();
  }
  // 色带
  g.strokeStyle = '#8d2a20'; g.lineWidth = 6; g.beginPath(); g.moveTo(740, 806); g.lineTo(1040, 700); g.moveTo(1550, 806); g.lineTo(1250, 700); g.stroke();
  return c;
};

// 纸面：微微的纤维和卷边阴影
const makePaper = () => {
  const [c, g] = canvas(PW, 900), R = rng(17);
  g.fillStyle = lin(g, 0, 0, PW, 0, [[0, '#fdf8ea'], [0.08, '#fffef8'], [0.85, '#fdfaf0'], [1, '#e9e0c9']]); g.fillRect(0, 0, PW, 900);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(150,125,80,${R() * 0.12})`; g.fillRect(R() * PW, R() * 900, 1 + R() * 3, 1); }
  return c;
};

// 打出来的字：每个字一点不齐、墨色不匀
const makeGlyphs = () => LINES.map((line, li) => [...line].map((ch, i) => {
  const [c, g] = canvas(130, 140), R = rng(100 * li + i + 1);
  g.font = `700 ${SIZE}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = g.strokeStyle = '#17161a'; g.lineWidth = 2.6; g.lineJoin = 'round';
  const dx = (R() - 0.5) * 3, dy = (R() - 0.5) * 5;
  g.fillText(ch, 65 + dx, 108 + dy); g.strokeText(ch, 65 + dx, 108 + dy);
  g.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 130; k++) { g.fillStyle = `rgba(0,0,0,${0.2 + R() * 0.5})`; g.fillRect(R() * 130, R() * 140, 1 + R() * 2, 1 + R() * 2); }
  return c;
}));

// 已经上卷了几行（含过渡）
const rolled = (t) => FEED.reduce((s, [a, b]) => s + ease.move(seg(t, a, b)), 0);
const lastHit = (t) => {
  let r = null;
  HIT.forEach((l, li) => l.forEach((h, i) => { if (t >= h - 0.09) r = { li, i, h }; }));
  return r;
};

const drawPaper = (g, t) => {
  const s = rolled(t), top = 300 - s * LEAD;
  g.save(); g.shadowColor = 'rgba(40,50,90,.38)'; g.shadowBlur = 34; g.shadowOffsetX = 16; g.shadowOffsetY = 10;
  g.fillStyle = '#fdfaf0'; g.fillRect(PX, top, PW, 706 - top); g.restore();
  g.drawImage(paper, 0, 0, PW, 706 - top, PX, top, PW, 706 - top);
  // 纸头那道卷边
  g.fillStyle = lin(g, 0, top, 0, top + 30, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(222,212,186,.55)'], [1, 'rgba(222,212,186,0)']]); g.fillRect(PX, top, PW, 30);
  g.fillStyle = 'rgba(214,80,60,.5)'; g.fillRect(PX + 40, top, 2.5, 706 - top);
  LINES.forEach((line, li) => {
    const y = BASE - (s - li) * LEAD;
    const faded = 1 - 0.62 * clamp(s - li, 0, 1) - 0.14 * clamp(s - li - 1, 0, 1);
    HIT[li].forEach((h, i) => {
      if (t < h) return;
      const k = seg(t, h, h + 0.09), sc = 1 + (1 - k) * 0.12;
      g.save(); g.globalAlpha = faded; g.translate(TX + i * ADV + ADV / 2, y - 34); g.scale(sc, sc);
      g.drawImage(glyphs[li][i], -65, -74); g.restore();
    });
  });
  // 打印线下方压进滚筒
  g.fillStyle = lin(g, 0, 620, 0, 706, [[0, 'rgba(60,50,40,0)'], [1, 'rgba(60,50,40,.3)']]); g.fillRect(PX, 620, PW, 86);
};

const drawCarriage = (g, t) => {
  const s = rolled(t), spin = s * 2.4;
  // 滚筒
  roller(g, 520, 660, 1250, 96, [[0, '#2a2d34'], [0.18, '#767d8b'], [0.34, '#31353f'], [0.75, '#0b0c10'], [1, '#2d313a']]);
  for (const [x, d] of [[500, -1], [1790, 1]]) {
    g.save(); g.translate(x, 708);
    g.fillStyle = lin(g, 0, -62, 0, 62, CHROME); rr(g, -26, -62, 52, 124, 16); g.fill();
    g.strokeStyle = 'rgba(30,35,45,.55)'; g.lineWidth = 3;
    for (let k = 0; k < 9; k++) { const a = (((k * 0.7 + spin * d) % 6.28) + 6.28) % 6.28; if (a < Math.PI) { const yy = -Math.cos(a) * 56; g.beginPath(); g.moveTo(-22, yy); g.lineTo(22, yy); g.stroke(); } }
    g.restore();
  }
  // 压纸杆和小滚轮
  roller(g, 548, 646, 1196, 15, CHROME);
  for (const x of [640, 1650]) { roller(g, x, 634, 46, 40, [[0, '#4a505c'], [0.3, '#8b93a2'], [1, '#15171c']]); }
  // 回车拨杆
  const pull = FEED.reduce((v, [a, b]) => v + Math.sin(Math.PI * seg(t, a - 0.08, b + 0.04)), 0);
  g.save(); g.translate(540, 694); g.rotate(-0.55 + pull * 0.55);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(30,30,50,.3)'; g.lineWidth = 17; g.beginPath(); g.moveTo(6, 10); g.lineTo(-128, -74); g.stroke();
  g.strokeStyle = '#c6cfdc'; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 0); g.lineTo(-134, -84); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-126, -83); g.stroke();
  g.fillStyle = '#15171c'; g.beginPath(); g.ellipse(-146, -92, 30, 21, 0.55, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-153, -99, 10, 5, 0.55, 0, 7); g.fill();
  g.restore();
};

// 字锤从字杆篮甩上打印点，敲一下退回
const drawStrike = (g, t) => {
  const lh = lastHit(t);
  // 打印点的色带架
  let cx = TX + ADV / 2;
  HIT.forEach((l, li) => l.forEach((h, i) => { if (t >= h - 0.09) cx = TX + (i + 0.5) * ADV; }));
  FEED.forEach(([a, b]) => { cx = lerp(cx, TX + ADV / 2, ease.move(seg(t, a, b)) * (t < b + 0.3 ? 1 : 0)); });
  g.strokeStyle = '#d3dbe7'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - 54, 646); g.lineTo(cx - 54, 596); g.moveTo(cx + 54, 646); g.lineTo(cx + 54, 596); g.stroke();
  g.strokeStyle = '#b23427'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 54, 612); g.lineTo(cx + 54, 612); g.stroke();
  if (!lh) return;
  const up = t < lh.h ? seg(t, lh.h - 0.09, lh.h, ease.leave) : 1 - ease.move(seg(t, lh.h + 0.02, lh.h + 0.17));
  if (up <= 0) return;
  const k = (lh.li * 7 + lh.i * 5) % 9, x0 = BASKET.x + (k - 4) * 52, y0 = BASKET.y - 8;
  const x1 = lerp(x0 + (k - 4) * 6, TX + (lh.i + 0.5) * ADV, up), y1 = lerp(y0 + 8, BASE + 30, up);
  g.strokeStyle = 'rgba(10,12,18,.35)'; g.lineWidth = 12; g.beginPath(); g.moveTo(x0 + 9, y0 + 8); g.quadraticCurveTo((x0 + x1) / 2 + 9, y0 - 50 * up + 8, x1 + 9, y1 + 8); g.stroke();
  g.strokeStyle = '#8d97a8'; g.lineWidth = 11; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 - 50 * up, x1, y1); g.stroke();
  g.strokeStyle = '#f2f6fc'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x0 - 3, y0); g.quadraticCurveTo((x0 + x1) / 2 - 3, y0 - 50 * up, x1 - 3, y1); g.stroke();
  g.fillStyle = '#6d7688'; rr(g, x1 - 22, y1 - 8, 44, 30, 6); g.fill(); g.fillStyle = '#e9eef6'; g.fillRect(x1 - 17, y1 - 5, 34, 6);
};

const drawKeys = (g, t) => {
  const down = new Map();
  HIT.forEach((l, li) => l.forEach((h, i) => {
    const d = seg(t, h - 0.1, h - 0.03) * (1 - seg(t, h + 0.04, h + 0.14));
    if (d > 0) down.set((li * 11 + i * 17 + 5) % KEYS.length, d);
  }));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 22px "Noto Sans SC", sans-serif';
  KEYS.forEach(([x, y], n) => {
    const d = (down.get(n) || 0) * 15;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(x + 8, y + 15, 32, 21, 0, 0, 7); g.fill();
    g.strokeStyle = '#8b94a5'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y + d); g.lineTo(x, y + 22); g.stroke();
    g.fillStyle = lin(g, x - 32, y - 20, x + 32, y + 20, CHROME); g.beginPath(); g.ellipse(x, y + d, 32, 22, 0, 0, 7); g.fill();
    g.fillStyle = d > 3 ? '#ffd98a' : '#fbf4e2'; g.beginPath(); g.ellipse(x, y + d - 1, 26, 17, 0, 0, 7); g.fill();
    g.fillStyle = '#22252d'; g.fillText(KEYCAP[n % KEYCAP.length], x, y + d);
  });
};

export default {
  w: W, h: H, fps: 24, dur: 7.0, kind: 'sound',
  shots: [0],
  events: [...HIT.flatMap((l, li) => l.map((t, i) => ({ t, type: 'key', text: LINES[li][i] }))), ...FEED.map(([t]) => ({ t, type: 'feed' })), { t: 4.99, type: 'sun' }],
  audio: { voice: 'sound.wav', voiceGain: 0 },     // assets/mix.py 合好的：旁白加敲键、铃和走纸
  async load() {
    await document.fonts.load(`700 ${SIZE}px ${FONT}`, LINES.join(''));
    await document.fonts.ready;
    bg = makeBg(); pine = makePine(false); gold = makePine(true); machine = makeMachine(); paper = makePaper(); glyphs = makeGlyphs();
  },
  draw(ctx, t) {
    const z = keys(t, [[0, 1.0], [4.0, 1.012, ease.glide], [6.6, 1.032, ease.glide], [7.0, 1.033]]);
    const sun = ease.glide(seg(t, 4.85, 6.3));
    ctx.save(); ctx.translate(960, 560); ctx.scale(z, z); ctx.translate(-960, -560);
    ctx.drawImage(bg, 0, 0);
    // 第一束光：从左上斜下来
    if (sun > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(30px)';
      const reach = 150 + sun * 800;
      ctx.fillStyle = lin(ctx, 0, 0, reach, reach * 0.72, [[0, `rgba(255,214,110,${0.75 * sun})`], [1, 'rgba(255,214,110,0)']]);
      ctx.beginPath(); ctx.moveTo(-100, -80); ctx.lineTo(260, -80); ctx.lineTo(reach + 260, reach * 0.72); ctx.lineTo(reach - 200, reach * 0.72 + 120); ctx.fill(); ctx.restore();
    }
    const sway = Math.sin(t * 1.3) * 0.004;
    ctx.save(); ctx.translate(0, 70); ctx.rotate(sway); ctx.translate(0, -70);
    ctx.drawImage(pine, 0, 0);
    if (sun > 0) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(sun * 1100, -40); ctx.lineTo(-40, sun * 900); ctx.clip();
      ctx.globalAlpha = 0.45 + 0.55 * sun; ctx.drawImage(gold, 0, 0); ctx.restore();
      const R = rng(61);
      for (let i = 0; i < 26; i++) {
        const x = 40 + R() * 470, y = 70 + R() * 360, ph = R() * 6;
        const a = sun * Math.max(0, Math.sin(t * 7 + ph)) * clamp((sun * 900 - x - y * 0.6) / 200, 0, 1);
        if (a <= 0.02) continue;
        const r = 5 + 11 * a; ctx.strokeStyle = `rgba(255,252,225,${a})`; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
      }
    }
    ctx.restore();
    drawPaper(ctx, t);
    ctx.drawImage(machine, 0, 0);
    drawCarriage(ctx, t);
    drawStrike(ctx, t);
    drawKeys(ctx, t);
    ctx.restore();
    // 雪后空气里慢慢飘的细雪
    const R = rng(77);
    for (let i = 0; i < 60; i++) {
      const x0 = R() * W, v = 18 + R() * 40, y = ((R() * 700 + t * v) % 700), x = x0 + Math.sin(t * 0.9 + i) * 12;
      if (x > PX - 10 && x < PX + PW + 10) continue;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.5})`; ctx.beginPath(); ctx.arc(x, y, 1.6 + R() * 3, 0, 7); ctx.fill();
    }
  },
};
