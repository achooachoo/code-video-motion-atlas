// 145 画面稳定与再构图：手持横拍的滑雪原片又抖又跑 → 裁切窗跟住主角（反向抵消抖动）→ 右边竖屏输出稳稳居中
import { seg, ease, clamp, lerp, hash, noise, fbm, spring, layer, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.4;
const CW = 432, CH = 768;                                 // 原片里的裁切窗（9:16）
const PH = { x: 1345, y: 125, w: 500, h: 889 };           // 右边的手机画面
const BOX = 1.7, PHONE = 2.25;                            // 裁切窗出现、手机滑入

// ── 主角走的路线（世界坐标） ─
const path = (t) => [640 + 300 * t + 70 * Math.sin(t * 2.5), 716 + 14 * t + 62 * Math.sin(t * 2.5 + 1.7)];
const smooth = (t, r = 0.42) => { let x = 0, y = 0; const n = 24; for (let i = 0; i <= n; i++) { const p = path(t + (i / n - 0.5) * 2 * r); x += p[0]; y += p[1]; } return [x / (n + 1), y / (n + 1)]; };
// 手持：镜头跟得慢半拍，外加抖
function handheld(t) {
  const s = smooth(t - 0.18, 0.6);
  const dx = fbm(t * 2.6, 0.5, 3, 3) * 120 + noise(t * 9.5, 1.5, 5) * 22;
  const dy = fbm(t * 3.1, 2.5, 8, 3) * 74 + noise(t * 11, 3.5, 9) * 15;
  return { x: s[0] + 260 + dx, y: 560 + (s[1] - 716) * 0.25 + dy, rot: noise(t * 2.3, 7, 2) * 0.034 + noise(t * 7, 9, 4) * 0.009 };
}
// 稳定后的裁切中心：平滑过的主角位置，往上抬一点把人放在画面下三分之一偏中
const crop = (t) => { const p = smooth(t, 0.32); return [p[0], p[1] - 150]; };

// ── 画世界 ─
function sky(g) {
  const lg = g.createLinearGradient(0, -100, 0, 560);
  lg.addColorStop(0, '#1f6fd0'); lg.addColorStop(0.55, '#7db8ee'); lg.addColorStop(1, '#ffe6c8');
  g.fillStyle = lg; g.fillRect(-1600, -800, 5200, 2400);
}
function range(g, base, amp, seed, lit, dark, x0, x1) {
  const step = 150, peaks = [];
  for (let x = x0; x <= x1; x += step) { const i = Math.round(x / step); peaks.push([x + (hash(i, seed) - 0.5) * 90, base - amp * (0.35 + 0.65 * hash(i, seed, 2)) * (i % 2 ? 1 : 0.45)]); }
  g.fillStyle = dark; g.beginPath(); g.moveTo(x0, base + 200); for (const p of peaks) g.lineTo(...p); g.lineTo(x1, base + 200); g.fill();
  g.fillStyle = lit;                                       // 朝右（朝太阳）的坡面是暖白
  for (let i = 0; i < peaks.length - 1; i++) { const [px, py] = peaks[i], [qx, qy] = peaks[i + 1]; if (qy <= py) continue; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.lineTo(lerp(px, qx, 0.62), qy + 18); g.lineTo(px + 6, base + 60); g.lineTo(lerp(px, qx, 0.2), lerp(py, base + 60, 0.55)); g.fill(); }
}
function pine(g, x, y, h, far = 0) {
  g.fillStyle = `rgba(84,126,190,${0.34 - far * 0.2})`;    // 早晨低光：影子又长又蓝，朝左
  g.beginPath(); g.moveTo(x + h * 0.08, y); g.lineTo(x - h * 1.25, y + h * 0.16); g.lineTo(x - h * 0.05, y + h * 0.06); g.fill();
  g.fillStyle = far ? '#4a6c72' : '#5a3a24'; g.fillRect(x - h * 0.028, y - h * 0.14, h * 0.056, h * 0.16);
  for (let k = 0; k < 5; k++) {
    const by = y - h * (0.1 + k * 0.17), w = h * (0.31 - k * 0.049), th = h * 0.27;
    g.fillStyle = far ? '#3f6a6e' : '#1f5a48'; g.beginPath(); g.moveTo(x - w, by); g.quadraticCurveTo(x, by + th * 0.18, x + w, by); g.lineTo(x, by - th); g.fill();
    g.fillStyle = far ? '#5d8a86' : '#2f7a58'; g.beginPath(); g.moveTo(x + w, by); g.lineTo(x, by - th); g.lineTo(x + w * 0.25, by); g.fill();
    g.fillStyle = '#f6fbff'; g.beginPath(); g.moveTo(x, by - th); g.quadraticCurveTo(x + w * 0.35, by - th * 0.5, x + w * 0.92, by - th * 0.06); g.quadraticCurveTo(x + w * 0.4, by - th * 0.34, x + w * 0.16, by - th * 0.24); g.quadraticCurveTo(x - w * 0.12, by - th * 0.46, x - w * 0.5, by - th * 0.34); g.fill();
  }
}
const ridge = (x) => 452 + 26 * noise(x / 420, 0.5, 12) + 9 * noise(x / 130, 0.5, 13);
function slope(g) {
  const lg = g.createLinearGradient(0, 420, 0, 1300);
  lg.addColorStop(0, '#fff3e6'); lg.addColorStop(0.22, '#ffffff'); lg.addColorStop(0.7, '#eaf3fd'); lg.addColorStop(1, '#c6dbf4');
  g.fillStyle = lg; g.beginPath(); g.moveTo(-600, 1600); for (let x = -600; x <= 3900; x += 30) g.lineTo(x, ridge(x)); g.lineTo(3900, 1600); g.fill();
  // 雪面起伏：扁长的蓝影和暖亮面
  for (let i = 0; i < 150; i++) {
    const x = -500 + hash(i, 21) * 4300, y = 500 + hash(i, 22) ** 0.9 * 720, w = 60 + hash(i, 23) * 200;
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1); const warm = i % 3 === 0;
    rg.addColorStop(0, warm ? 'rgba(255,222,180,.42)' : 'rgba(128,172,226,.30)'); rg.addColorStop(1, 'rgba(160,195,235,0)');
    g.save(); g.translate(x, y); g.scale(w, w * 0.13); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  }
  for (let i = 0; i < 2600; i++) { const x = -500 + hash(i, 31) * 4300, y = ridge(x) + 8 + hash(i, 32) * 750; g.fillStyle = i % 4 ? 'rgba(122,164,220,.32)' : '#ffffff'; g.fillRect(x, y, 2 + hash(i, 33) * 5, 2); }
}
// 雪道两边的树：后排小、靠山脊；前排大，从镜头前掠过
const BACK = Array.from({ length: 46 }, (_, i) => ({ x: -420 + i * 96 + (hash(i, 41) - 0.5) * 90, h: 60 + hash(i, 42) * 110, d: hash(i, 43) * 48 })).filter((_, i) => hash(i, 44) > 0.22);
const MID = [[150, 600, 250], [330, 560, 170], [1230, 590, 215], [1330, 566, 150], [2080, 604, 260], [2300, 572, 180], [2950, 590, 230], [3150, 610, 270]];
const FRONT = [[-60, 1370, 500], [1010, 1430, 460], [1960, 1400, 520], [2820, 1440, 500]];

function trail(g, t) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const off of [-13, 15]) {
    for (const [dy, col, lw] of [[0, 'rgba(116,160,214,.62)', 11], [6, 'rgba(255,255,255,.9)', 4]]) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let u = -1.2; u <= t; u += 1 / 48) { const p = path(u); g.lineTo(p[0] - 20, p[1] + off + dy); }
      g.stroke();
    }
  }
}
function spray(g, t, front) {
  for (let i = Math.floor((t - 0.75) * 420); i < t * 420; i++) {
    const born = i / 420, a = t - born; if (a < 0 || a > 0.75) continue;
    if ((hash(i, 57) > 0.5) !== front) continue;
    const p = path(born), q = path(born + 0.02), turn = Math.abs(Math.cos(born * 2.5 + 1.7));
    const power = 0.25 + turn;
    const vx = -((q[0] - p[0]) / 0.02) * 0.28 - 60 - hash(i, 51) * 160, vy = -(60 + hash(i, 52) * 300) * power;
    const x = p[0] - 70 + vx * a + (hash(i, 53) - 0.5) * 30, y = p[1] + 6 + vy * a + 420 * a * a;
    const r = (2 + hash(i, 54) * 9 * power) * (1 + a * 1.4);
    g.fillStyle = `rgba(${hash(i, 55) > 0.45 ? '255,255,255' : '176,206,240'},${0.85 * (1 - a / 0.75)})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
}
const limb = (g, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
function skier(g, t) {
  const p = path(t), q = path(t + 0.03), dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const lean = Math.sin(t * 2.5 + 1.7) * 0.26, crouch = 0.5 + 0.5 * Math.cos(t * 5 + 3.4);
  g.save(); g.translate(p[0], p[1]);
  g.fillStyle = 'rgba(70,112,180,.34)'; g.beginPath(); g.ellipse(-110, 22, 150, 17, 0.02, 0, 7); g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round';
  // 雪板跟着走向偏
  g.save(); g.rotate(dir * 0.8);
  for (const [dy, col] of [[-13, '#c99400'], [13, '#ffc414']]) { limb(g, [[-135, dy + 6], [115, dy + 6], [148, dy - 12]], 14, col); limb(g, [[-120, dy + 3], [105, dy + 3]], 3, 'rgba(255,255,255,.7)'); }
  g.restore();
  g.rotate(lean);
  const hip = [-22, -128 + crouch * 26], sh = [22, -228 + crouch * 36];
  limb(g, [[-52, -6], [6 + crouch * 22, -72 + crouch * 10], hip], 36, '#1c2440');     // 远侧腿
  limb(g, [[-38, -8], [-8, -12]], 30, '#151a2c');
  const hand2 = [sh[0] + 74, sh[1] + 66];
  limb(g, [sh, [sh[0] + 34, sh[1] + 62], hand2], 27, '#a81a14');
  limb(g, [hand2, [hand2[0] - 150, hand2[1] + 118]], 6, '#3a4252');
  limb(g, [[22, 4], [48 + crouch * 24, -70 + crouch * 10], [hip[0] + 12, hip[1] + 4]], 40, '#2b375c'); // 近侧腿
  limb(g, [[14, 2], [50, 0]], 34, '#20263c');
  // 上身
  limb(g, [hip, sh], 78, '#e5301f');
  limb(g, [[hip[0] + 16, hip[1] - 4], [sh[0] + 20, sh[1] + 2]], 30, '#ff5236');   // 朝阳的一侧
  limb(g, [[hip[0] - 12, hip[1] - 34], [hip[0] + 40, hip[1] - 56]], 9, '#ffd21e');
  const hand = [sh[0] + 92, sh[1] + 48 + crouch * 10];
  limb(g, [[sh[0] - 4, sh[1] + 8], [sh[0] + 30, sh[1] + 76], hand], 30, '#d2271a');
  limb(g, [hand, [hand[0] - 140, hand[1] + 138]], 7, '#2c3444');
  g.fillStyle = '#20263c'; g.beginPath(); g.arc(...hand, 17, 0, 7); g.fill();
  g.beginPath(); g.arc(...hand2, 14, 0, 7); g.fill();
  // 头
  const hd = [sh[0] + 24, sh[1] - 52];
  g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(hd[0] + 6, hd[1] + 8, 30, 0, 7); g.fill();
  g.fillStyle = '#fdfdfd'; g.beginPath(); g.arc(hd[0], hd[1] - 4, 39, Math.PI * 0.86, Math.PI * 2.08); g.closePath(); g.fill();
  limb(g, [[hd[0] - 22, hd[1] - 2], [hd[0] + 36, hd[1] - 1]], 9, '#20263c');
  g.fillStyle = '#ff8a14'; g.beginPath(); g.roundRect(hd[0] + 6, hd[1] - 14, 36, 24, 9); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.roundRect(hd[0] + 12, hd[1] - 10, 13, 6, 3); g.fill();
  limb(g, [[sh[0] - 20, sh[1] - 16], [sh[0] + 34, sh[1] - 12]], 22, '#20263c');   // 围脖
  g.restore();
}

// cam：{x,y,rot,scale}，画进宽高为 vw×vh 的视口
function world(g, t, cam, vw, vh) {
  const layerAt = (p, fn) => { g.save(); g.translate(vw / 2, vh / 2); g.rotate(cam.rot); g.scale(cam.scale, cam.scale); g.translate(-cam.x * p, -560 - (cam.y - 560) * p); fn(); g.restore(); };
  g.save(); g.translate(vw / 2, vh / 2); g.rotate(cam.rot); g.scale(cam.scale, cam.scale); g.translate(-960, -560); sky(g); g.restore();
  layerAt(0.12, () => range(g, 455, 250, 61, '#fdeee2', '#8fb0de', -1400, 2400));
  layerAt(0.24, () => range(g, 500, 170, 77, '#ffffff', '#6f95cc', -1400, 2900));
  layerAt(0.55, () => { for (let i = 0; i < 90; i++) pine(g, -900 + i * 40 + hash(i, 71) * 30, 508 + hash(i, 72) * 22, 56 + hash(i, 73) * 70, 1); });
  layerAt(1, () => {
    slope(g);
    for (const b of BACK) pine(g, b.x, ridge(b.x) + 14 + b.d, b.h);
    for (const [x, y, h] of MID) pine(g, x, y, h);
    trail(g, t);
    spray(g, t, false);
    skier(g, t);
    spray(g, t, true);
  });
  layerAt(1.18, () => { for (const [x, y, h] of FRONT) pine(g, x * 1.18 - 60, y, h); });
}

const rawCam = (t) => ({ ...handheld(t), scale: 1 });
const toRaw = (t, p) => { const c = handheld(t), co = Math.cos(c.rot), si = Math.sin(c.rot), x = p[0] - c.x, y = p[1] - c.y; return [W / 2 + x * co - y * si, H / 2 + x * si + y * co]; };

const FONT = '"HarmonyOS Sans SC","Microsoft YaHei"';
function tag(ctx, s, x, y, a, size = 46) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `700 ${size}px ${FONT}`;
  const w = ctx.measureText(s).width + 56, h = size + 32;
  ctx.fillStyle = 'rgba(12,20,34,.84)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  text(ctx, s, x + 28, y + size + 10, { size, weight: 700, family: FONT, fill: '#fff' });
  ctx.restore();
}
// 主角左右位置：原片里乱跳，稳定后是一条线
function graph(ctx, t, a) {
  if (a <= 0) return;
  const x = 50, y = 822, w = 660, h = 214;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(12,20,34,.86)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.fill();
  text(ctx, '主角左右位置', x + 28, y + 52, { size: 36, weight: 700, family: FONT, fill: '#fff' });
  text(ctx, '原片', x + 360, y + 52, { size: 36, weight: 700, family: FONT, fill: '#ffb31a' });
  text(ctx, '稳定后', x + 480, y + 52, { size: 36, weight: 700, family: FONT, fill: '#2fe0ff' });
  const line = (f, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    let last;
    for (let u = 0; u <= t; u += 1 / 48) { last = [x + 30 + (u / DUR) * (w - 60), y + 136 + clamp(f(u) * 0.55, -66, 66)]; ctx.lineTo(...last); }
    ctx.stroke(); if (last) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(...last, 9, 0, 7); ctx.fill(); }
  };
  line((u) => toRaw(u, path(u))[0] - toRaw(0, path(0))[0], '#ffb31a');
  line((u) => (path(u)[0] - crop(u)[0]) * (PH.w / CW), '#2fe0ff');
  ctx.restore();
}

let PC, PG;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '手持原片 → 裁切窗跟住主角 → 右侧竖屏输出稳定居中', cam: '原片是手持跟拍', why: '抖的原片和稳的输出同屏对照', hero: '红衣滑雪者', view: '全景和竖屏近景' }],
  events: [{ t: BOX, what: '裁切窗锁定' }, { t: PHONE, what: '竖屏输出滑入' }],
  load() { PC = document.createElement('canvas'); PC.width = PH.w; PC.height = PH.h; PG = PC.getContext('2d'); },
  draw(ctx, t) {
    world(ctx, t, rawCam(t), W, H);
    const c = crop(t), box = spring(t - BOX, 2.3, 0.7);
    if (t > BOX) {
      const k = lerp(1.7, 1, box), hw = (CW / 2) * k, hh = (CH / 2) * k;
      const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([dx, dy]) => toRaw(t, [c[0] + dx, c[1] + dy]));
      ctx.save();
      ctx.fillStyle = `rgba(8,20,44,${0.22 * seg(t, BOX, BOX + 0.3)})`;            // 窗外压暗
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(...pts[0]); for (const i of [3, 2, 1]) ctx.lineTo(...pts[i]); ctx.closePath(); ctx.fill('evenodd');
      const outline = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts.slice(1)) ctx.lineTo(...q); ctx.closePath(); };
      ctx.lineJoin = 'round'; outline(); ctx.strokeStyle = 'rgba(0,30,60,.6)'; ctx.lineWidth = 13; ctx.stroke(); outline(); ctx.strokeStyle = '#2fe0ff'; ctx.lineWidth = 7; ctx.stroke();
      ctx.restore();
    }
    const s = spring(t - PHONE, 2, 0.8);
    if (t > PHONE) {
      PG.clearRect(0, 0, PH.w, PH.h);
      world(PG, t, { x: c[0], y: c[1], rot: 0, scale: PH.w / CW }, PH.w, PH.h);
      const x = lerp(W + 40, PH.x, s);
      ctx.save();
      ctx.shadowColor = 'rgba(0,20,50,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#10151f'; ctx.beginPath(); ctx.roundRect(x - 18, PH.y - 18, PH.w + 36, PH.h + 36, 58); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, PH.y, PH.w, PH.h, 42); ctx.clip(); ctx.drawImage(PC, x, PH.y); ctx.restore();
      ctx.fillStyle = '#10151f'; ctx.beginPath(); ctx.roundRect(x + PH.w / 2 - 66, PH.y + 14, 132, 34, 17); ctx.fill();
      tag(ctx, '竖屏输出 · 稳定', x + 80, PH.y + PH.h - 104, clamp(s), 42);
    }
    tag(ctx, '手持原片：画面抖，人在滑', 60, 56, 1 - seg(t, BOX - 0.1, BOX + 0.1));
    tag(ctx, '裁切窗反向抵消抖动', 60, 56, seg(t, BOX + 0.1, BOX + 0.3) * (1 - seg(t, 3.9, 4.1)));
    tag(ctx, '横拍变竖屏，主角一直居中', 60, 56, seg(t, 4.1, 4.3));
    graph(ctx, t, seg(t, PHONE + 0.3, PHONE + 0.6));
  },
};
