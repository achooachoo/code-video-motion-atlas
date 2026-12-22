// 153 索引色盘循环：甜品店里两台一模一样的巧克力喷泉。整张画只存色号，开了机的那台只轮换 6 个色号的颜色
import { seg, ease, keys, clamp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, S = 5, PW = 384, PH = 216, DUR = 6, ON = 0.45, LENS = 2.0, STEP = 3 / 24, TAU = Math.PI * 2;

// ── 色表：0..PAL-1 固定；L1..L6 给左台、R1..R6 给右台 ──
const PAL = [], NAME = {};
const col = (name, hex) => { NAME[name] = PAL.length; PAL.push([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))); };
const CHOC = ['#3f1b10', '#4c2214', '#62301b', '#854526', '#c8844a', '#77391f'];
for (const side of ['L', 'R']) CHOC.forEach((h, i) => col(side + i, h));
[['wall', '#ffe3d3'], ['wall2', '#ffd6c6'], ['tile', '#fffaf2'], ['grout', '#e6d3c4'], ['ink', '#4a2a2e'], ['pink', '#ff8fa8'], ['pink2', '#e2607f'], ['white', '#ffffff'], ['mint', '#8fe0c8'], ['mint2', '#54b9a2'], ['mint3', '#2f8a7a'], ['steel', '#dfe8ee'], ['steel2', '#a9bac6'], ['steel3', '#6d7f8e'], ['wood', '#c98452'], ['wood2', '#a9673c'], ['wood3', '#8a4f2c'], ['sky', '#aee1fb'], ['sky2', '#d6f1ff'], ['leaf', '#63b35a'], ['red', '#ee4154'], ['red2', '#b8243f'], ['yellow', '#ffd45c'], ['dough', '#e9a45c'], ['dough2', '#c67a38'], ['shade', '#e9bfae'], ['skin', '#f2b48a'], ['skin2', '#d58f68'], ['green', '#4fd66a'], ['gray', '#9a8f93'], ['black', '#2b1a20'], ['purple', '#b88be0']].forEach(([n, h]) => col(n, h));
const c = (n) => NAME[n];

// ── 索引画布 ──
const buf = () => new Uint8Array(PW * PH);
const put = (b, x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) b[y * PW + x] = v; };
const rect = (b, x, y, w, h, v) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(b, x + i, y + j, v); };
const oval = (b, cx, cy, rx, ry, v) => { for (let y = -ry; y <= ry; y++) { const w = Math.floor(rx * Math.sqrt(1 - (y / (ry + 0.4)) ** 2)); rect(b, Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1, typeof v === 'function' ? v : v); } };
const FONT = { 1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], 2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], 3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], 4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], 5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], 6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'] };
const digit = (b, n, x, y, v, sh) => FONT[n].forEach((row, j) => [...row].forEach((d, i) => { if (d === '1') { if (sh !== undefined) put(b, x + i + 1, y + j + 1, sh); put(b, x + i, y + j, v); } }));

// ── 喷泉：flow(flowPos) 只写色号，颜色由色表决定 ──
const OFF = (x) => Math.round(Math.sin(x * 0.55) * 4 + Math.sin(x * 0.21 + 1) * 3 + (hash(x, 3) > 0.7 ? 2 : 0));
function fountain(b, cx, side) {
  const base = c(side + '0'), idx = (p) => base + (((Math.floor(p / 3) % 6) + 6) % 6);
  oval(b, cx + 6, 182, 54, 5, c('shade'));
  // 底座
  rect(b, cx - 40, 160, 80, 21, c('mint2')); rect(b, cx - 36, 160, 62, 21, c('mint')); rect(b, cx - 40, 180, 80, 2, c('mint3')); rect(b, cx - 30, 163, 4, 14, c('white'));
  oval(b, cx, 153, 49, 9, c('mint3')); oval(b, cx, 150, 49, 8, c('steel2')); oval(b, cx, 149, 47, 7, c('steel'));
  // 池面：一圈圈往外走
  for (let y = -6; y <= 6; y++) for (let x = -44; x <= 44; x++) { const r = Math.hypot(x, y * 6.4); if (r <= 44) put(b, cx + x, 149 + y, idx(r * 0.75 + Math.sin(x * 0.4) * 1.2)); }
  // 中柱
  rect(b, cx - 4, 56, 8, 92, c('steel2')); rect(b, cx - 2, 56, 3, 92, c('steel'));
  // 三层帘子：色号沿下落方向排
  const curtain = (y0, y1, w0, w1) => {
    for (let y = y0; y <= y1; y++) {
      const u = (y - y0) / (y1 - y0), w = Math.round(w0 + (w1 - w0) * Math.sqrt(u));
      for (let x = -w; x <= w; x++) {
        const drip = y1 - Math.round(3 + 3 * Math.sin(x * 0.8) + 2 * hash(x, y0));
        if (y > drip + 6 && (Math.abs(x) * 7) % 13 < 4) continue;
        const edge = Math.abs(x) >= w - 1;
        put(b, cx + x, y, edge ? c('black') : idx(y + OFF(x)));
      }
    }
  };
  curtain(52, 72, 3, 14); curtain(78, 104, 16, 24); curtain(109, 148, 27, 40);
  const dish = (y, w) => { oval(b, cx, y + 3, w, 4, c('steel3')); oval(b, cx, y + 1, w, 4, c('steel2')); oval(b, cx, y - 1, w, 4, c('steel')); for (let j = -3; j <= 2; j++) for (let x = -w + 3; x <= w - 3; x++) { const r = Math.hypot(x, j * (w / 3.2)); if (r <= w - 3) put(b, cx + x, y - 1 + j, idx(r * 0.8 + 2)); } };
  dish(74, 16); dish(106, 27);
  oval(b, cx, 52, 7, 5, idx(2)); oval(b, cx, 50, 5, 3, idx(8)); rect(b, cx - 3, 48, 3, 2, idx(12));
  // 开关
  oval(b, cx, 171, 7, 6, c('mint3')); oval(b, cx, 170, 6, 5, c('white')); oval(b, cx, 170, 4, 3, c('gray'));
}

// ── 不动的店面 ──
const room = () => {
  const b = buf();
  rect(b, 0, 0, PW, PH, c('wall')); for (let x = 6; x < PW; x += 22) rect(b, x, 0, 9, 126, c('wall2'));
  for (let y = 126; y < 182; y += 14) for (let x = -((y / 14) % 2) * 12; x < PW; x += 24) { rect(b, x, y, 24, 14, c('grout')); rect(b, x + 1, y + 1, 22, 12, c('tile')); rect(b, x + 2, y + 2, 8, 1, c('white')); }
  // 窗
  rect(b, 146, 40, 92, 84, c('wood2')); rect(b, 149, 43, 86, 78, c('sky')); rect(b, 149, 90, 86, 31, c('sky2'));
  for (const [x, y, r] of [[166, 66, 9], [177, 62, 11], [188, 68, 8], [214, 92, 7], [224, 89, 9]]) oval(b, x, y, r, Math.round(r * 0.6), c('white'));
  oval(b, 165, 121, 18, 14, c('leaf')); oval(b, 190, 123, 14, 9, c('leaf')); oval(b, 222, 119, 20, 16, c('leaf')); rect(b, 191, 43, 3, 78, c('wood2')); rect(b, 149, 80, 86, 3, c('wood2')); rect(b, 142, 121, 100, 5, c('wood')); rect(b, 142, 126, 100, 2, c('wood3'));
  // 雨棚
  for (let i = 0; i * 24 < PW; i++) { const x = i * 24, v = i % 2 ? c('white') : c('pink'); rect(b, x, 0, 24, 15, v); oval(b, x + 12, 15, 11, 7, v); rect(b, x, 0, 2, 15, i % 2 ? c('grout') : c('pink2')); }
  // 架子上的糖罐
  const jar = (x, y, fill) => { rect(b, x, y, 18, 22, c('steel2')); rect(b, x + 2, y + 2, 14, 18, c('sky2')); for (let k = 0; k < 18; k++) oval(b, x + 4 + (k % 4) * 3 + ((k / 4) | 0) % 2, y + 18 - ((k / 4) | 0) * 3, 1, 1, c(fill[k % fill.length])); rect(b, x + 3, y - 3, 12, 3, c('pink2')); rect(b, x + 3, y + 3, 2, 12, c('white')); };
  for (const [sx, fills] of [[14, [['pink', 'yellow'], ['purple', 'white'], ['red', 'mint2']]], [316, [['yellow', 'red'], ['mint2', 'pink'], ['purple', 'yellow']]]]) { rect(b, sx - 4, 62, 62, 4, c('wood')); rect(b, sx - 4, 66, 62, 2, c('shade')); fills.forEach((f, i) => jar(sx + i * 20 - 2, 40, f)); }
  // 台面和台前
  rect(b, 0, 182, PW, 5, c('wood')); rect(b, 0, 182, PW, 1, c('yellow')); rect(b, 0, 187, PW, PH - 187, c('wood2')); for (let x = 30; x < PW; x += 48) rect(b, x, 187, 1, 29, c('wood3')); rect(b, 0, 187, PW, 2, c('wood3'));
  // 点心
  const donut = (x, y, ice) => { oval(b, x + 2, y + 6, 15, 3, c('shade')); oval(b, x, y, 14, 8, c('dough2')); oval(b, x, y - 1, 14, 7, c('dough')); oval(b, x, y - 2, 13, 5, c(ice)); oval(b, x, y - 2, 4, 2, c('dough2')); for (let k = 0; k < 9; k++) rect(b, x - 10 + ((k * 7) % 21), y - 6 + ((k * 3) % 7), 2, 1, c(['white', 'yellow', 'mint2'][k % 3])); };
  const berry = (x, y) => { rect(b, x, y - 30, 2, 18, c('wood3')); oval(b, x + 1, y - 9, 7, 6, c('red')); oval(b, x + 1, y - 4, 4, 4, c('red')); oval(b, x + 1, y - 14, 6, 2, c('leaf')); for (let k = 0; k < 6; k++) put(b, x - 3 + ((k * 5) % 9), y - 11 + ((k * 3) % 8), c('yellow')); rect(b, x - 4, y - 10, 2, 3, c('white')); };
  donut(18, 174, 'pink'); donut(150, 175, 'mint'); donut(236, 175, 'pink'); donut(366, 174, 'yellow'); donut(367, 163, 'pink');
  berry(166, 181); berry(178, 183); berry(215, 182);
  fountain(b, 84, 'L'); fountain(b, 300, 'R');
  return b;
};
let ROOM = null;

// ── 放大镜：右台帘子上 6×6 个像素放大，写上色号 ──
const SRC = [300 - 22, 122];
function lens(b, u) {
  if (u <= 0) return;
  const cx = Math.round(192 + (1 - u) * 6), cy = 100, R = Math.round(46 * u), cell = 12;
  const [sx, sy] = SRC;
  // 引线和取样框
  for (let k = 0; k <= 60; k++) { const q = k / 60; if (q > u) break; const x = sx - 1 + (cx + R - (sx - 1)) * q, y = sy + 3 + (cy - (sy + 3)) * q; rect(b, x, y, 2, 2, c('black')); }
  rect(b, sx - 1, sy - 1, 8, 1, c('white')); rect(b, sx - 1, sy + 6, 8, 1, c('white')); rect(b, sx - 1, sy - 1, 1, 8, c('white')); rect(b, sx + 6, sy - 1, 1, 8, c('white'));
  for (let y = -R - 4; y <= R + 4; y++) for (let x = -R - 4; x <= R + 4; x++) {
    const r = Math.hypot(x, y); if (r > R + 4.4) continue;
    let v;
    if (r > R + 2.6) v = c('black'); else if (r > R) v = x + y < 0 ? c('white') : c('steel2');
    else {
      const gx = Math.floor((x + 36) / cell), gy = Math.floor((y + 36) / cell), inGrid = gx >= 0 && gx < 6 && gy >= 0 && gy < 6, px = sx + clamp(gx, -1, 6), py = sy + clamp(gy, -1, 6);
      v = ROOM[py * PW + px];
      if (inGrid && ((x + 36) % cell === 0 || (y + 36) % cell === 0)) v = c('black');
      if (!inGrid && (x + y) % 2 === 0) v = c('black');
    }
    put(b, cx + x, cy + y, v);
  }
  if (u > 0.95) for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 6; gx++) { const i = ROOM[(sy + gy) * PW + sx + gx] - c('R0'); if (i >= 0 && i < 6 && Math.hypot(gx - 2.5, gy - 2.5) < 3.2) digit(b, i + 1, cx - 36 + gx * cell + 4, cy - 36 + gy * cell + 3, c('white'), c('black')); }
  // 手柄
  for (let k = 0; k < 26; k++) rect(b, cx - R * 0.68 - k * 0.5 - 2, cy + R * 0.72 + k * 0.62, 5, 5, k < 4 ? c('steel2') : c('wood3'));
}

// ── 色表条：号码不动，右边那条的颜色跟着轮换 ──
function strip(b, cx, side, k) {
  const x0 = cx - 47;
  rect(b, x0 - 3, 191, 100, 21, c('black')); rect(b, x0 - 2, 192, 98, 19, c('tile'));
  for (let i = 0; i < 6; i++) { const x = x0 + i * 16; rect(b, x, 194, 14, 15, c(side + i)); digit(b, i + 1, x + 4, 198, c('white'), c('black')); }
  if (side === 'R' && k > 0) { const j = (((k + 4) % 6) + 6) % 6; rect(b, x0 + j * 16, 188, 14, 2, c('red')); rect(b, x0 + j * 16 + 4, 190, 6, 1, c('red')); }
}

function hand(b, t) {
  const y = keys(t, [[0, 214], [ON - 0.12, 180, ease.arrive], [ON, 173, ease.glide], [ON + 0.18, 173], [ON + 0.75, 250, ease.leave]]), x = 300 + Math.round(keys(t, [[0, 26], [ON, 0, ease.arrive], [ON + 0.75, 24, ease.leave]])), yy = Math.round(y);
  if (yy > 230) return;
  rect(b, x - 4, yy - 1, 8, 22, c('black')); rect(b, x - 3, yy, 6, 22, c('skin'));
  rect(b, x - 5, yy + 17, 28, 26, c('black')); rect(b, x - 4, yy + 18, 26, 24, c('skin')); for (const k of [3, 10, 17]) rect(b, x + k, yy + 18, 1, 9, c('skin2'));
  rect(b, x - 7, yy + 38, 32, 40, c('black')); rect(b, x - 6, yy + 39, 30, 40, c('pink')); rect(b, x - 6, yy + 39, 30, 4, c('white'));
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '手指按下右台开关，右台巧克力开始往下流，放大镜里色号不动、颜色在换', view: '全场', hero: '两台喷泉占画面七成高', cam: '不动', why: '构图不动才看得出只有色表在变' }],
  events: [{ t: ON, what: '按开关' }, { t: LENS, what: '放大镜滑入' }],
  draw(ctx, t) {
    if (!ROOM) ROOM = room();
    const b = ROOM.slice();
    const on = t >= ON, k = on ? Math.floor((t - ON) / STEP + 1e-6) : 0;
    if (on) { oval(b, 300, 170, 4, 3, c('green')); rect(b, 298, 168, 2, 1, c('white')); }
    if (on && t < ON + 0.2) for (let a = 0; a < 8; a++) { const d = 9 + (t - ON) * 45; rect(b, 300 + Math.cos((a / 8) * TAU) * d, 170 + Math.sin((a / 8) * TAU) * d, 2, 2, c('red')); }
    hand(b, t);
    strip(b, 84, 'L', 0); strip(b, 300, 'R', on ? k : -1);
    lens(b, seg(t, LENS, LENS + 0.45, ease.arrive));
    // 本帧色表：只有 R0..R5 换了位置
    const pal = PAL.slice(); for (let i = 0; i < 6; i++) pal[c('R0') + i] = PAL[c('R0') + ((((i - k) % 6) + 6) % 6)];
    const small = layer('px', PW, PH, () => {}), g = small.getContext('2d'), img = g.createImageData(PW, PH);
    for (let i = 0; i < b.length; i++) { const p = pal[b[i]]; img.data[i * 4] = p[0]; img.data[i * 4 + 1] = p[1]; img.data[i * 4 + 2] = p[2]; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(small, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
  },
};
