// 124 字符马赛克：车站大厅的翻牌时刻牌。车次一格格翻起来，越翻越多，拉远一看拼成了一只黑猫，然后它睁开了眼。
import { seg, ease, keys, hash, rng, clamp, spring } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.6;
const COLS = 44, ROWS = 23, CW = 39, CH = 40, GX = (W - COLS * CW) / 2, GY = 94, TS = 3;   // 贴图按 3 倍画，推近也清楚
const INK = '#17171a', CREAM = '#f1ece0', YELLOW = '#f6b714', PINK = '#e0666a';
const FONT = '"Noto Sans SC","Microsoft YaHei",sans-serif', MONO = 'Consolas,"Noto Sans SC",monospace';

// ── 时刻牌上原本的字 ──
const BOARD = [[2, '车次   开往          时间    检票口   状态'], [5, 'K204   云栖港        08:15   A3       检票中'], [8, 'T118   松果岭        08:32   B1       候车'], [11, 'D57    月牙湾        08:46   A7       候车'], [14, 'G903   雪原          09:05   C2       晚点'], [17, 'K86    向日葵镇      09:20   B4       候车'], [20, 'D12    萤火渡        09:41   A1       候车']];
function textCells() {
  const g = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ({ ch: ' ', bg: CREAM, fg: INK })));
  for (const [r, s] of BOARD) { let c = 2; for (const ch of s) { if (c < COLS) g[r][c] = { ch, bg: CREAM, fg: INK }; c++; } }
  return g;
}

// ── 猫：先在小画布上画明暗，每格取平均，再按明暗挑字 ──
const RAMP = [[CREAM, ' '], [CREAM, '·'], [CREAM, '+'], [CREAM, '#'], [CREAM, '@'], [CREAM, '▓'], [INK, '@'], [INK, '·']];
function catCells(state) {
  const S = 12, c = document.createElement('canvas'); c.width = COLS * S; c.height = ROWS * S;
  const x = c.getContext('2d', { willReadFrequently: true }); x.scale(S, S);
  x.fillStyle = '#fff'; x.fillRect(0, 0, COLS, ROWS);
  const ell = (cx, cy, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  const tri = (p, col) => { x.fillStyle = col; x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); x.fill(); };
  const tw = state.ear || 0;
  tri([[9.6, 11], [10.6 - tw, 0.3 + tw * 0.6], [18.8, 6.6]], '#0b0b0b'); tri([[34.4, 11], [33.4, 0.3], [25.2, 6.6]], '#0b0b0b');
  tri([[11.6, 8.2], [12 - tw * 0.7, 2.9 + tw * 0.5], [16.4, 6.4]], '#8a8a8a'); tri([[32.4, 8.2], [32, 2.9], [27.6, 6.4]], '#8a8a8a');
  ell(22, 13.6, 13.2, 8.9, '#0b0b0b'); tri([[9.4, 13], [6.6, 19.2], [14, 20.4]], '#0b0b0b'); tri([[34.6, 13], [37.4, 19.2], [30, 20.4]], '#0b0b0b');
  ell(22, 24.5, 9.5, 4.2, '#0b0b0b');
  ell(22, 18.1, 5.4, 2.9, '#dedede'); ell(19.8, 18, 2.7, 2.4, '#efefef'); ell(24.2, 18, 2.7, 2.4, '#efefef');
  const d = x.getImageData(0, 0, c.width, c.height).data, r = rng(7);
  const g = Array.from({ length: ROWS }, (_, row) => Array.from({ length: COLS }, (_, col) => {
    let s = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) s += d[((row * S + j) * c.width + col * S + i) * 4];
    const dark = 1 - s / (S * S * 255); let k = Math.round(clamp(dark) * 7); if (k === 7 && r() < 0.2) k = 6;
    const [bg, ch] = RAMP[k]; return { ch, bg, fg: bg === INK ? CREAM : INK };
  }));
  const set = (col, row, ch, bg, fg) => { if (g[row]?.[col]) g[row][col] = { ch, bg, fg }; };
  // 眼睛：黄底牌，竖瞳；闭眼是一道弯
  for (const [cx, open] of [[16, state.l], [27, state.r]]) {
    if (open) {
      for (let row = 10; row <= 14; row++) for (let col = cx - 3; col <= cx + 4; col++) {
        const dx = col + 0.5 - (cx + 0.5), dy = row + 0.5 - 12.5; if ((dx / 3.7) ** 2 + (dy / 2.55) ** 2 > 1) continue;
        set(col, row, (col + row) % 3 === 0 ? '○' : ' ', YELLOW, '#c98a00');
      }
      for (let row = 10; row <= 14; row++) for (const col of [cx, cx + 1]) set(col, row, ' ', INK, INK);
      set(cx + 1, 11, '●', INK, '#ffffff');
    } else {
      [[-3, 12], [-2, 13], [-1, 13], [0, 13], [1, 13], [2, 13], [3, 12]].forEach(([dx, row]) => set(cx + dx, row, ' ', '#cfc8b8', INK));
    }
  }
  set(21, 16, '▀', PINK, '#b8454c'); set(22, 16, '▼', PINK, '#8f2a32'); set(23, 16, '▀', PINK, '#b8454c');
  set(22, 17, '│', CREAM, INK);
  if (state.mouth) {
    for (const [row, a, b] of [[17, 21, 23], [18, 20, 24], [19, 20, 24], [20, 21, 23]]) for (let col = a; col <= b; col++) set(col, row, ' ', row >= 19 && col > 20 && col < 24 ? PINK : INK, CREAM);
    set(21, 17, '▾', INK, '#ffffff'); set(23, 17, '▾', INK, '#ffffff');
  }
  else { set(20, 18, '╰', CREAM, INK); set(21, 18, '╯', CREAM, INK); set(22, 18, '┴', CREAM, INK); set(23, 18, '╰', CREAM, INK); set(24, 18, '╯', CREAM, INK); }
  for (const [y, dy] of [[16, -1], [18, 0], [20, 1]]) for (let i = 0; i < 9; i++) { const up = Math.round((i / 8) * dy * 1.4); set(17 - i, y + up, '─', CREAM, INK); set(27 + i, y + up, '─', CREAM, INK); }
  return g;
}

// ── 每一格的翻牌时间表：[开始时刻, 目标, 翻几下, 每下多久] ──
let plan, tiles = new Map(), wall;
function build() {
  const base = textCells(), sleep = catCells({ l: 0, r: 0 }), awake = catCells({ l: 1, r: 1 }), wink = catCells({ l: 1, r: 0 }), yawn = catCells({ l: 0, r: 0, mouth: 1 }), ear = catCells({ l: 1, r: 1, ear: 1.4 });
  plan = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => [{ at: -9, to: base[r][c], n: 0, d: 0.1 }]));
  const go = (grid, at, delay, n = 1, d = 0.085) => {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const prev = plan[r][c].at(-1).to, next = grid[r][c];
      if (prev.ch === next.ch && prev.bg === next.bg && at > 2) continue;
      plan[r][c].push({ at: at + delay(c, r), to: next, n: typeof n === 'function' ? n(c, r) : n, d });
    }
  };
  // 开场：几个状态格先跳一下
  for (const [c, r, ch, at] of [[36, 5, '停', 0.12], [37, 5, '止', 0.17], [38, 5, '检', 0.22], [39, 5, '票', 0.27]]) plan[r][c].push({ at, to: { ch, bg: CREAM, fg: INK }, n: 3, d: 0.085 });
  go(sleep, 0.85, (c, r) => c * 0.02 + r * 0.012 + hash(c, r, 1) * 0.22, (c, r) => 4 + Math.floor(hash(c, r, 2) * 7), 0.088);
  go(awake, 3.45, (c, r) => Math.abs(r - 12) * 0.035 + hash(c, r, 3) * 0.04, 2, 0.08);
  go(ear, 4.25, (c, r) => hash(c, r, 4) * 0.05, 1, 0.07); go(awake, 4.45, (c, r) => hash(c, r, 5) * 0.05, 1, 0.07);
  go(wink, 4.95, (c, r) => Math.abs(r - 12) * 0.022, 1, 0.075); go(awake, 5.4, (c, r) => Math.abs(r - 12) * 0.022, 1, 0.075);
  go(yawn, 5.95, (c, r) => Math.abs(r - 15) * 0.025 + hash(c, r, 6) * 0.03, 2, 0.08);
}

function tile(s) {
  const key = s.ch + s.bg + s.fg; let t = tiles.get(key); if (t) return t;
  t = document.createElement('canvas'); t.width = CW * TS; t.height = CH * TS;
  const x = t.getContext('2d'); x.scale(TS, TS);
  const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, 'rgba(255,255,255,.20)'); g.addColorStop(0.48, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.14)'); g.addColorStop(1, 'rgba(0,0,0,.02)');
  x.fillStyle = s.bg; x.beginPath(); x.roundRect(1.2, 1.2, CW - 2.4, CH - 2.4, 3.5); x.fill();
  if (s.ch !== ' ') {
    x.fillStyle = s.fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (s.ch === '▓') { x.fillRect(5, 6, CW - 10, CH - 12); x.fillStyle = s.bg; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) x.fillRect(8.5 + i * 6.4 + (j % 2) * 3, 9.5 + j * 6.4, 2.4, 2.4); }
    else if (s.ch === '█') x.fillRect(1.2, 1.2, CW - 2.4, CH - 2.4);
    else { const han = s.ch.charCodeAt(0) > 0x2e80; x.font = `700 ${han ? 33 : 37}px ${han ? FONT : MONO}`; x.fillText(s.ch, CW / 2, CH / 2 + (han ? 1.5 : 2)); }
  }
  x.fillStyle = g; x.beginPath(); x.roundRect(1.2, 1.2, CW - 2.4, CH - 2.4, 3.5); x.fill();
  tiles.set(key, t); return t;
}
const SCRAMBLE = ['A', '7', '#', '云', '@', '3', '+', 'K', '%', '时', '8', '*', 'M', '票'];
// 第 k 下翻出来的那张牌
function card(steps, i, k, c, r) {
  const s = steps[i], prev = steps[i - 1].to; if (k <= 0) return prev; if (k >= s.n) return s.to;
  const ch = SCRAMBLE[Math.floor(hash(c, r, i, k) * SCRAMBLE.length)];
  return s.n <= 2 ? { ch: '─', bg: s.to.bg, fg: s.to.fg } : { ch, bg: hash(c, r, k) < 0.12 ? INK : CREAM, fg: INK === (hash(c, r, k) < 0.12 ? INK : CREAM) ? CREAM : INK };
}
function cell(ctx, c, r, t) {
  const steps = plan[r][c], X = GX + c * CW, Y = GY + r * CH;
  let i = steps.length - 1; while (i > 0 && t < steps[i].at) i--;
  const s = steps[i]; let k = 0, u = 1, a = s.to, b = s.to;
  if (i > 0) { const q = (t - s.at) / s.d; if (q < s.n) { k = Math.floor(q); u = q - k; a = card(steps, i, k, c, r); b = card(steps, i, k + 1, c, r); } }
  const A = tile(a), B = tile(b), tw = CW * TS, th = CH * TS;
  if (u >= 1 || a === b) { ctx.drawImage(B, X, Y, CW, CH); }
  else {
    ctx.drawImage(B, 0, 0, tw, th / 2, X, Y, CW, CH / 2);            // 上半：新牌已经露出来
    ctx.drawImage(A, 0, th / 2, tw, th / 2, X, Y + CH / 2, CW, CH / 2);  // 下半：旧牌还在
    const p = u * u;
    if (p < 0.5) { const h = (CH / 2) * Math.cos(p * Math.PI); ctx.drawImage(A, 0, 0, tw, th / 2, X, Y + CH / 2 - h, CW, h); ctx.fillStyle = `rgba(0,0,0,${p * 0.6})`; ctx.fillRect(X + 1.2, Y + CH / 2 - h, CW - 2.4, h); }
    else { const h = (CH / 2) * -Math.cos(p * Math.PI); ctx.drawImage(B, 0, th / 2, tw, th / 2, X, Y + CH / 2, CW, h); ctx.fillStyle = `rgba(0,0,0,${(1 - p) * 0.55})`; ctx.fillRect(X + 1.2, Y + CH / 2, CW - 2.4, h); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(X + 1.2, Y + CH / 2 + h, CW - 2.4, 3); }
  }
  ctx.fillStyle = 'rgba(20,18,16,.55)'; ctx.fillRect(X + 1.2, Y + CH / 2 - 0.6, CW - 2.4, 1.3);   // 中缝
}

// 墙：浅石灰墙，上方天窗的漫射光
function drawWall(x, w, h) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#eef0ee'); g.addColorStop(0.55, '#d9d8d2'); g.addColorStop(1, '#b9b4aa'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(12);
  for (let row = 0; row < 9; row++) for (let col = -1; col < 8; col++) { const bw = 420, bh = 190, X = col * bw + (row % 2) * 210, Y = row * bh - 60; x.fillStyle = `rgba(${r() < 0.5 ? '255,253,246' : '120,112,98'},${0.04 + r() * 0.07})`; x.fillRect(X, Y, bw - 4, bh - 4); x.fillStyle = 'rgba(90,82,70,.16)'; x.fillRect(X, Y + bh - 4, bw, 4); x.fillRect(X + bw - 4, Y, 4, bh); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(80,74,62,${r() * 0.09})`; x.fillRect(r() * w, r() * h, 2 + r() * 3, 2); }
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '车次', from: 0, to: 0.85, what: '近看翻牌上的车次，几格在跳', hero: '翻牌字格', cam: '近、慢移', why: '先认出一格一格是字' },
    { id: '乱翻拉远', from: 0.85, to: 3.3, what: '整牌从左到右翻起，拉远后拼成一只闭眼黑猫', hero: '整块牌', cam: '拉远', carry: '同一批牌格', why: '近看是字，远看是猫' },
    { id: '睁眼', from: 3.3, to: DUR, what: '黄牌翻出两只眼，抖耳、眨一只眼、打哈欠', hero: '猫脸，占画面高八成', cam: '停后慢推', carry: '同一只猫', why: '结果' },
  ],
  events: [{ t: 0.85, what: '开始翻' }, { t: 3.45, what: '睁眼' }, { t: 4.95, what: '眨一只眼' }, { t: 5.95, what: '哈欠' }],
  async load() { await document.fonts.ready; build(); wall = document.createElement('canvas'); wall.width = 2400; wall.height = 1500; drawWall(wall.getContext('2d'), 2400, 1500); },
  shutter: (t) => (t > 0.9 && t < 2.7 ? 3 : 1),
  draw(ctx, t) {
    const z = keys(t, [[0, 3.3], [0.85, 3.05, ease.linear], [3.05, 1.0, ease.move], [3.45, 1.0], [4.95, 1.035, ease.linear], [DUR, 1.15, ease.glide]]);
    const cx = keys(t, [[0, 360], [0.85, 470, ease.linear], [3.05, W / 2, ease.move], [4.95, W / 2], [DUR, W / 2]]);
    const cy = keys(t, [[0, 320], [0.85, 322, ease.linear], [3.05, H / 2, ease.move], [4.95, H / 2], [DUR, 547, ease.glide]]);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(wall, -240, -210);
    // 吊杆和牌框
    const bx = GX - 26, by = GY - 26, bw = COLS * CW + 52, bh = ROWS * CH + 52;
    for (const rx of [bx + 190, bx + bw - 190]) { const g = ctx.createLinearGradient(rx - 9, 0, rx + 9, 0); g.addColorStop(0, '#6e5a2c'); g.addColorStop(0.4, '#f0d79a'); g.addColorStop(1, '#5d4a20'); ctx.fillStyle = g; ctx.fillRect(rx - 9, -250, 18, by + 252); }
    ctx.save(); ctx.shadowColor = 'rgba(40,32,20,.45)'; ctx.shadowBlur = 48; ctx.shadowOffsetY = 34; ctx.shadowOffsetX = 14; ctx.fillStyle = '#6b5426'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 20); ctx.fill(); ctx.restore();
    const g = ctx.createLinearGradient(bx, by, bx + bw * 0.25, by + bh); g.addColorStop(0, '#f6e0a6'); g.addColorStop(0.22, '#b8913f'); g.addColorStop(0.6, '#8b6b2c'); g.addColorStop(1, '#c9a557');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 20); ctx.fill();
    ctx.fillStyle = '#2a2722'; ctx.beginPath(); ctx.roundRect(GX - 7, GY - 7, COLS * CW + 14, ROWS * CH + 14, 8); ctx.fill();
    for (const [sx, sy] of [[bx + 13, by + 13], [bx + bw - 13, by + 13], [bx + 13, by + bh - 13], [bx + bw - 13, by + bh - 13]]) { ctx.fillStyle = '#4a3816'; ctx.beginPath(); ctx.arc(sx, sy, 6.5, 0, 7); ctx.fill(); ctx.fillStyle = '#f3dea2'; ctx.beginPath(); ctx.arc(sx - 1.5, sy - 1.5, 2.6, 0, 7); ctx.fill(); }
    // 只画看得见的格子
    const x0 = Math.max(0, Math.floor((cx - W / 2 / z - GX) / CW)), x1 = Math.min(COLS, Math.ceil((cx + W / 2 / z - GX) / CW)), y0 = Math.max(0, Math.floor((cy - H / 2 / z - GY) / CH)), y1 = Math.min(ROWS, Math.ceil((cy + H / 2 / z - GY) / CH));
    ctx.imageSmoothingQuality = 'high';
    for (let r = y0; r < y1; r++) for (let c = x0; c < x1; c++) cell(ctx, c, r, t);
    // 天光从左上扫在玻璃罩上
    const l = ctx.createLinearGradient(bx, by, bx + bw * 0.5, by + bh);
    l.addColorStop(0, 'rgba(255,255,255,.14)'); l.addColorStop(0.3, 'rgba(255,255,255,.02)'); l.addColorStop(0.42, 'rgba(255,255,255,.09)'); l.addColorStop(0.55, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(20,24,40,.14)');
    ctx.fillStyle = l; ctx.fillRect(GX - 7, GY - 7, COLS * CW + 14, ROWS * CH + 14);
    ctx.restore();
  },
};
