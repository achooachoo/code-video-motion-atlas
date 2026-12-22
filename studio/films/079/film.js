// 079 慢动作补帧：同一只彩虹弹簧下楼梯。左边只有每秒 4 张原帧，右边把中间姿态补齐。
import { seg, ease, clamp, lerp, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.5, TAU = Math.PI * 2, HALF = 960;
const SRC = 4; // 原片每秒 4 帧

// ── 弹簧的运动：每级台阶一步，上面的圈先走，翻个身叠到下一级 ──
const N = 30, GAP = 10, RAD = 101, TRAVEL = 0.5;
const STEP_Y = [520, 610, 700, 790], STEP_X = [122, 360, 598, 838];
const STARTS = [0.25, 2.0, 3.75], LEN = 1.7;

function coils(t) {
  let k = 0; while (k < 2 && t >= STARTS[k + 1]) k++;
  const p = clamp((t - STARTS[k]) / LEN);
  const A = [STEP_X[k], STEP_Y[k]], B = [STEP_X[k + 1], STEP_Y[k + 1]];
  const out = [];
  for (let j = 0; j < N; j++) { // j = 0 是这一步开始时最上面那一圈
    const id = k % 2 === 0 ? N - 1 - j : j;
    const u = ease.glide(clamp((p - (j / (N - 1)) * (1 - TRAVEL)) / TRAVEL));
    const p0 = [A[0], A[1] - 8 - (N - 1 - j) * GAP], p1 = [B[0], B[1] - 8 - j * GAP];
    const peak = STEP_Y[k] - 388, c0 = [p0[0], peak], c1 = [p1[0], peak], v = 1 - u; // 拱顶高度固定，别顶到上面的标签
    const at = [0, 1].map((i) => v * v * v * p0[i] + 3 * v * v * u * c0[i] + 3 * v * u * u * c1[i] + u * u * u * p1[i]);
    const d = [0, 1].map((i) => 3 * v * v * (c0[i] - p0[i]) + 6 * v * u * (c1[i] - c0[i]) + 3 * u * u * (p1[i] - c1[i]));
    out.push({ id, x: at[0], y: at[1], a: Math.atan2(d[0], -d[1]), order: j });
  }
  // 落稳以后轻轻压一下
  const after = t - (STARTS[k] + LEN * 0.98);
  if (after > 0) for (const c of out) c.y += (STEP_Y[k + 1] - c.y) * 0.06 * Math.sin(after * 16) * Math.exp(-after * 6);
  return { list: out, k, p };
}

// ── 小球：第三步第一圈砸下来时弹起，最后落到弹簧头顶 ──
const HIT = STARTS[2] + LEN * TRAVEL * 0.86, LAND = 5.85;
function ball(t) {
  const x0 = STEP_X[3], y0 = STEP_Y[3] - 30, top = STEP_Y[3] - 8 - (N - 1) * GAP - 46;
  if (t < HIT) return [x0, y0];
  if (t < LAND) { const u = (t - HIT) / (LAND - HIT); return [x0 + Math.sin(u * Math.PI) * 26, lerp(y0, top, u) - 4 * u * (1 - u) * 520]; }
  const a = t - LAND; return [x0, top - Math.abs(Math.sin(a * 11)) * 55 * Math.exp(-a * 5)];
}

// ── 画 ───────────────────────────────────
function coilHalf(g, c, front) {
  const hue = (c.id / (N - 1)) * 305;
  g.save(); g.translate(c.x, c.y); g.rotate(c.a);
  g.lineCap = 'round';
  const arc = (rx, ry, dy, style, width) => { g.beginPath(); g.ellipse(0, dy, rx, ry, 0, front ? -0.04 : Math.PI - 0.04, front ? Math.PI + 0.04 : TAU + 0.04); g.strokeStyle = style; g.lineWidth = width; g.stroke(); };
  if (front) {
    arc(RAD, 31, 0, `hsl(${hue},80%,26%)`, 14);
    arc(RAD, 31, -0.8, `hsl(${hue},92%,54%)`, 10.5);
    g.beginPath(); g.ellipse(0, -3.4, RAD - 2, 30, 0, 1.7, 2.75); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3.4; g.stroke();
  } else {
    arc(RAD, 31, 0, `hsl(${hue},72%,30%)`, 12);
    arc(RAD, 31, -0.6, `hsl(${hue},76%,42%)`, 8);
  }
  g.restore();
}
function slinky(g, t) {
  const { list } = coils(t);
  const sorted = [...list].sort((a, b) => b.order - a.order); // 后走的先画，先走的盖在上面
  // 影子：按每一圈离台阶的高度压在台面上
  g.save(); g.fillStyle = 'rgba(120,40,40,0.035)';
  for (const c of list) { const i = clamp(Math.floor((c.x + 6) / 240), 0, 3), h = Math.max(0, STEP_Y[i] - c.y); g.beginPath(); g.ellipse(c.x + h * 0.16, STEP_Y[i] + 6, RAD * (1.06 - Math.min(0.35, h / 900)), 24, 0, 0, TAU); g.fill(); }
  g.restore();
  for (const c of sorted) coilHalf(g, c, false);
  for (const c of sorted) coilHalf(g, c, true);
}
function drawBall(g, t) {
  const [x, y] = ball(t);
  const sp = t > HIT && t < LAND ? Math.min(0.22, Math.abs(t - (HIT + LAND) / 2) * 0.25) : 0;
  g.save(); g.translate(x, y); g.scale(1 - sp * 0.6, 1 + sp);
  const q = g.createRadialGradient(-12, -14, 3, 0, 0, 38); q.addColorStop(0, '#ffffff'); q.addColorStop(0.25, '#7ff0ff'); q.addColorStop(0.75, '#0aa6d6'); q.addColorStop(1, '#035d86');
  g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.fillStyle = q; g.fill();
  g.beginPath(); g.ellipse(-12, -16, 10, 6, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
  g.restore();
}

function stage(g) {
  const bg = g.createLinearGradient(0, 0, HALF, H); bg.addColorStop(0, '#ffa08c'); bg.addColorStop(0.55, '#f9766a'); bg.addColorStop(1, '#e9575a');
  g.fillStyle = bg; g.fillRect(0, 0, HALF, H);
  const soft = g.createRadialGradient(80, 40, 30, 80, 40, 860); soft.addColorStop(0, 'rgba(255,240,215,0.75)'); soft.addColorStop(1, 'rgba(255,240,215,0)');
  g.fillStyle = soft; g.fillRect(0, 0, HALF, H);
  // 楼梯投在背景纸上的影子
  g.fillStyle = 'rgba(150,35,50,0.20)'; g.beginPath(); g.moveTo(40, 490);
  STEP_Y.forEach((y, i) => { g.lineTo(240 * i + 42, y - 34); g.lineTo(240 * i + 282, y - 34); });
  g.lineTo(1000, 900); g.lineTo(40, 900); g.fill();
  STEP_Y.forEach((y, i) => {
    const x = i * 240;
    const front = g.createLinearGradient(x, y, x + 240, 900); front.addColorStop(0, '#fff1de'); front.addColorStop(1, '#e8b99f');
    g.fillStyle = front; g.fillRect(x, y + 24, 240, 900 - y);
    const tread = g.createLinearGradient(x, 0, x + 240, 0); tread.addColorStop(0, '#fffaf0'); tread.addColorStop(1, '#ffe9cf');
    g.fillStyle = tread; g.beginPath(); g.moveTo(x + 22, y - 26); g.lineTo(x + 262, y - 26); g.lineTo(x + 240, y + 24); g.lineTo(x, y + 24); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(x, y + 22, 240, 5);
    g.fillStyle = 'rgba(150,60,40,0.18)'; g.fillRect(x, y + 27, 240, 14);
    if (i) { g.fillStyle = 'rgba(150,60,40,0.22)'; g.fillRect(x, STEP_Y[i - 1] + 26, 16, y - STEP_Y[i - 1]); }
  });
}

// ── 胶片条 ──────────────────────────────────
const CELL = 100, TOP = 892, CH = 150;
function thumb(i) { // 第 i 个 1/24 秒时刻的缩略图
  return layer('t' + i, 92, 112, (g) => {
    g.fillStyle = '#ff8a7a'; g.fillRect(0, 0, 92, 112);
    const { k, list } = coils(i / FPS);
    const s = 0.165, ox = (STEP_X[k] + STEP_X[k + 1]) / 2, oy = (STEP_Y[k] + STEP_Y[k + 1]) / 2 - 150;
    g.translate(46, 56); g.scale(s * 1.0, s); g.translate(-ox, -oy);
    g.fillStyle = '#fff1de'; g.fillRect(ox - 300, STEP_Y[k], 300, 400); g.fillRect(ox, STEP_Y[k + 1], 300, 400);
    for (const c of [...list].sort((a, b) => b.order - a.order)) if (c.order % 2 === 0) { coilHalf(g, c, false); g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.beginPath(); g.ellipse(0, 0, RAD, 31, 0, 0, Math.PI); g.strokeStyle = `hsl(${(c.id / (N - 1)) * 305},92%,52%)`; g.lineWidth = 26; g.stroke(); g.restore(); }
  });
}
function strip(g, t, filled) {
  g.fillStyle = '#221419'; g.fillRect(0, TOP - 24, HALF, CH + 48);
  for (let x = -((t * 24 * CELL) % 34); x < HALF; x += 34) { g.fillStyle = '#f9b4a6'; g.fillRect(x, TOP - 17, 16, 11); g.fillRect(x, TOP + CH + 6, 16, 11); }
  // 右边匀速走；左边只能一张原帧一张原帧地跳
  const now = filled ? t * FPS : Math.floor(t * SRC + 1e-6) * (FPS / SRC), centre = HALF / 2;
  for (let i = Math.floor(now - 6); i <= now + 6; i++) {
        const x = centre + (i - now) * CELL - CELL / 2 + 4, source = i % (FPS / SRC) === 0;
    if (source || filled) {
      g.drawImage(thumb(clamp(i, 0, DUR * FPS - 1)), x, TOP + 4, 92, CH - 8);
      g.strokeStyle = source ? '#ffffff' : '#ffd23f'; g.lineWidth = source ? 5 : 4; g.setLineDash(source ? [] : [12, 6]); g.strokeRect(x, TOP + 4, 92, CH - 8); g.setLineDash([]);
    } else {
      g.fillStyle = '#3a262c'; g.fillRect(x, TOP + 4, 92, CH - 8);
      g.strokeStyle = '#6d535a'; g.lineWidth = 3; g.setLineDash([8, 8]); g.strokeRect(x + 8, TOP + 14, 76, CH - 28); g.setLineDash([]);
    }
  }
  // 放映头：左边停在最近一张原帧上
  g.strokeStyle = '#2ee6ff'; g.lineWidth = 8;
  const held = Math.floor(now);
  g.strokeRect(centre + (held - now) * CELL - CELL / 2 + 2, TOP, 96, CH);
}

function half(g, t, filled) {
  const shown = filled ? t : Math.floor(t * SRC + 1e-6) / SRC;
  g.drawImage(layer('stage', HALF, H, stage), 0, 0);
  const bq = ball(shown);
  if (bq[1] > 200 || shown < HIT) drawBall(g, shown);
  slinky(g, shown);
  if (bq[1] <= 200 || shown >= HIT + 0.25) drawBall(g, shown);
  strip(g, t, filled);
  g.font = '900 56px "Noto Sans SC", "Microsoft YaHei", sans-serif'; g.textBaseline = 'middle';
  const text = filled ? '补帧后  每秒 24 帧' : '原片  每秒 4 帧';
  const w = g.measureText(text).width;
  g.beginPath(); g.roundRect(32, 22, w + 56, 82, 41); g.fillStyle = filled ? '#ffd23f' : '#ffffff'; g.fill();
  g.fillStyle = '#4a1420'; g.fillText(text, 60, 65);
  g.font = '700 36px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const note = filled ? '黄框：补出来的中间帧' : '空格：这一刻没有画面';
  g.beginPath(); g.roundRect(32, 800, g.measureText(note).width + 40, 58, 14); g.fillStyle = 'rgba(34,20,25,0.92)'; g.fill();
  g.fillStyle = filled ? '#ffd23f' : '#ffffff'; g.fillText(note, 52, 830);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '慢动作补帧',
  shots: [{ id: 'A', from: 0, to: 6.5, what: '彩虹弹簧下三级台阶，左右两种帧率对照', view: '全场', hero: '彩虹弹簧', cam: '停', why: '差别只在中间姿态' }],
  events: [{ t: 0.25, what: '弹簧起步' }, { t: HIT, what: '撞飞小球' }, { t: LAND, what: '小球落到弹簧头顶' }],
  draw(g, t) {
    for (const [x, filled] of [[0, false], [HALF, true]]) { g.save(); g.translate(x, 0); g.beginPath(); g.rect(0, 0, HALF, H); g.clip(); half(g, t, filled); g.restore(); }
    g.fillStyle = '#ffffff'; g.fillRect(HALF - 6, 0, 12, H);
  },
};
