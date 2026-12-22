// 186 条栅逐帧显影：黑条胶片抽过印刷卡片，一团重影变成一列跑动的蒸汽火车；抽多快跑多快，往回抽车轮倒转。
import { keys, ease } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5;
const WX = 260, WY = 150, WW = 1400, WH = 720, S = 3, N = 4, SW = 1560;
const INK = '#14110f', PAPER = '#fffaf0';

const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// 一幅姿势。p = 0..1 是一个循环里的进度，六幅首尾相接
function pose(p) {
  const c = cv(WW, WH), g = c.getContext('2d');
  const th = p * Math.PI * 2;
  const box = (x, y, w, h, col = INK, r = 0) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const disc = (x, y, r, col = INK) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const line = (x0, y0, x1, y1, w, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  box(0, 0, WW, WH, PAPER);
  // 电线杆和枕木往后退
  for (let i = -1; i < 4; i++) { const x = 150 + i * 520 + (1 - p) * 520; box(x, 250, 30, 390, '#8f877a'); box(x - 34, 272, 98, 24, '#8f877a'); }
  box(0, 662, WW, 14);
  for (let i = 0; i < 16; i++) box(i * 108 - p * 108, 682, 56, 24, INK, 4);
  // 烟：三团往车尾飘，越飘越大
  for (let j = 2; j >= 0; j--) {
    const u = (j + p) / 3, x = 1020 - u * 860, y = 138 - 40 * Math.sin(u * 1.9), r = 32 + u * 50;
    for (const [a, b, k] of [[0, 0, 1], [-0.75, 0.25, 0.7], [0.7, 0.22, 0.68], [-0.2, -0.55, 0.72], [0.35, -0.42, 0.6]]) disc(x + a * r, y + b * r, r * k);
  }
  // 烟囱、汽包、汽笛
  box(1006, 250, 76, 90); g.fillStyle = INK; g.beginPath(); g.moveTo(1006, 262); g.lineTo(978, 196); g.lineTo(1110, 196); g.lineTo(1082, 262); g.fill(); box(970, 178, 148, 26, INK, 8);
  g.beginPath(); g.arc(760, 330, 64, Math.PI, 0); g.fill(); box(690, 318, 140, 20);
  box(610, 262, 16, 66); disc(618, 258, 16);
  // 锅炉和驾驶室
  box(480, 320, 660, 176, INK, 26); disc(1122, 408, 90);
  for (const x of [640, 850, 990]) box(x, 322, 14, 172, PAPER);
  disc(1122, 408, 52, PAPER); disc(1122, 408, 34);
  box(230, 232, 270, 300, INK, 12); box(206, 214, 318, 34, INK, 14);
  box(270, 280, 80, 104, PAPER, 10); box(382, 280, 80, 104, PAPER, 10);
  box(270, 420, 192, 10, PAPER); box(270, 446, 192, 10, PAPER);
  box(214, 492, 940, 30); box(214, 500, 940, 6, PAPER);
  // 排障器
  g.fillStyle = INK; g.beginPath(); g.moveTo(1150, 505); g.lineTo(1215, 505); g.lineTo(1330, 650); g.lineTo(1150, 650); g.fill();
  for (let i = 0; i < 3; i++) line(1172 + i * 34, 540, 1196 + i * 38, 640, 9, PAPER);
  // 车轮
  const wheel = (x, y, r, rim, weight) => {
    disc(x, y, r + 5, PAPER); disc(x, y, r); disc(x, y, r - rim, PAPER);
    for (let i = 0; i < 5; i++) { const a = th + i * Math.PI * 0.4; line(x, y, x + Math.cos(a) * (r - rim + 4), y + Math.sin(a) * (r - rim + 4), r * 0.17); }
    if (weight) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r - rim + 2, th + Math.PI - 0.95, th + Math.PI + 0.95); g.closePath(); g.fill(); }
    disc(x, y, r * 0.2); disc(x, y, r * 0.07, PAPER);
  };
  const DX = [350, 580, 810], DY = 560;
  for (const x of DX) wheel(x, DY, 100, 20, true);
  wheel(1000, 604, 56, 13); wheel(1130, 604, 56, 13);
  // 连杆、主连杆、汽缸
  const ox = Math.cos(th) * 48, oy = Math.sin(th) * 48;
  const cross = DX[2] + ox + Math.sqrt(230 * 230 - oy * oy);
  line(DX[2] + ox, DY + oy, cross, DY, 34, PAPER); line(DX[2] + ox, DY + oy, cross, DY, 22);
  line(cross, DY, 1110, DY, 16);
  line(DX[0] + ox, DY + oy, DX[2] + ox, DY + oy, 40, PAPER); line(DX[0] + ox, DY + oy, DX[2] + ox, DY + oy, 26);
  for (const x of DX) { disc(x + ox, DY + oy, 22); disc(x + ox, DY + oy, 9, PAPER); }
  box(cross - 22, DY - 24, 44, 48, INK, 6);
  box(1064, DY - 46, 120, 92, PAPER, 16); box(1072, DY - 38, 104, 76, INK, 12);
  return c;
}

let base, grain;
function table() {
  const c = cv(W, H), g = c.getContext('2d');
  const bg = g.createRadialGradient(1700, -150, 100, 960, 560, 1900);
  bg.addColorStop(0, '#ff7a52'); bg.addColorStop(0.45, '#e8452c'); bg.addColorStop(1, '#b02818');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // 厚卡纸：投影、侧边、正面
  g.save(); g.shadowColor = 'rgba(70,6,0,.55)'; g.shadowBlur = 46; g.shadowOffsetX = -30; g.shadowOffsetY = 34; g.fillStyle = '#d9cdb4'; g.beginPath(); g.roundRect(192, 110, 1536, 890, 20); g.fill(); g.restore();
  const face = g.createLinearGradient(1730, 100, 200, 1000); face.addColorStop(0, '#fffdf6'); face.addColorStop(1, '#f1e8d6');
  g.fillStyle = face; g.beginPath(); g.roundRect(204, 100, 1532, 884, 20); g.fill();
  // 画芯：六幅姿势按四像素一条交错印在一起
  const frames = Array.from({ length: N }, (_, k) => pose(k / N));
  for (let x = 0; x < WW; x += S) g.drawImage(frames[(x / S) % N], x, 0, S, WH, WX + x, WY, S, WH);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(WX - 3, WY - 3, WW + 6, WH + 6);
  g.fillStyle = INK; g.font = '900 54px "Microsoft YaHei"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('拉一拉胶片，车轮就转起来', 960, 932);
  return c;
}

// 胶片左边线离画芯左边的距离（像素）。停住时总是 4 的整数倍，正好只露一幅
const pull = (t) => keys(t, [[0, -1076], [1.0, -144, ease.glide], [1.15, -144], [2.95, -72, ease.linear], [3.5, -72], [4.6, -117, ease.linear], [DUR, -117]]);
// 慢抽时每次走满一条缝的宽度，画面里始终只露一幅姿势
const slide = (t) => (t < 1.0 ? pull(t) : Math.round(pull(t) / S) * S);

function film(g, t) {
  const x0 = WX + slide(t), y0 = WY - 22, h = WH + 44;
  g.save();
  g.shadowColor = 'rgba(30,10,0,.4)'; g.shadowBlur = 18; g.shadowOffsetX = -12; g.shadowOffsetY = 14;
  g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x0, y0, SW, h);
  g.restore();
  // 条纹：每 24 像素一周期，留 4 像素的缝；快门内取几次平均
  const K = t < 1.0 ? 8 : 1, xs = Array.from({ length: K }, (_, i) => WX + slide(Math.max(0, t + ((i + 0.5) / K - 0.5) * 0.45 / FPS)));
  const P = S * N, open = (u) => { const m = ((u % P) + P) % P; return Math.max(0, Math.min(m + 1, S) - m) + Math.max(0, m + 1 - P); };
  const from = Math.max(0, Math.floor(Math.min(...xs))), to = Math.min(W, Math.ceil(Math.max(...xs) + SW));
  for (let x = from; x < to; x++) {
    let a = 0;
    for (const s of xs) if (x >= s - 0.5 && x < s + SW) a += 1 - open(x - s);
    if (a <= 0) continue;
    g.fillStyle = `rgba(14,12,14,${(0.9 * a / K).toFixed(3)})`; g.fillRect(x, y0 + 10, 1, h - 20);
  }
  // 胶片边沿和柔光箱的反光
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x0, y0, SW, 3); g.fillRect(x0 + SW - 3, y0, 3, h); g.fillRect(x0, y0, 3, h);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x0, y0 + h - 3, SW, 3);
  g.save(); g.beginPath(); g.rect(x0, y0, SW, h); g.clip();
  const sh = g.createLinearGradient(1180, 0, 1700, 420);
  sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.13)'); sh.addColorStop(0.56, 'rgba(255,255,255,.02)'); sh.addColorStop(0.7, 'rgba(255,255,255,.08)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore();
  // 右端的黄色拉手
  const tx = x0 + SW - 8, ty = WY + WH / 2 - 92;
  g.save(); g.shadowColor = 'rgba(60,10,0,.45)'; g.shadowBlur = 20; g.shadowOffsetX = -10; g.shadowOffsetY = 14; g.fillStyle = '#ffc61a'; g.beginPath(); g.roundRect(tx, ty, 132, 184, [6, 62, 62, 6]); g.fill(); g.restore();
  g.fillStyle = INK; g.font = '900 72px "Microsoft YaHei"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('拉', tx + 66, ty + 96);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '抽片', from: 0, to: DUR, what: '条纹胶片抽过卡片，重影变成一列火车，车轮随抽动正转、停住、倒转', view: '主角', hero: '印在卡片上的蒸汽火车，占画面宽七成', cam: '固定', why: '条栅要逐像素对齐' }],
  events: [{ t: 1.0, what: '胶片盖满' }, { t: 2.85, what: '停住定格' }, { t: 3.45, what: '往回抽' }],
  audio: null,
  async load() {
    await document.fonts.load('900 54px "Microsoft YaHei"');
    base = table();
    grain = cv(W, H); const g = grain.getContext('2d'), im = g.createImageData(W, H);
    let s = 7; for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; im.data.set([v, v, v, 11], i); }
    g.putImageData(im, 0, 0);
  },
  draw(ctx, t) {
    ctx.drawImage(base, 0, 0);
    film(ctx, t);
    ctx.drawImage(grain, 0, 0);
  },
};
