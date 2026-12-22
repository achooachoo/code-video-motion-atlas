// 066 像素精灵：雪后晴天，红围巾小人推雪球上坡，雪球越滚越大，翻过坡顶溜了，撞上松树，一树雪把小人埋了。
import { clamp, lerp, hash, ease } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 8, SW = 320, SH = 180, K = 8, CUT_X = 40, CUT_Y = 39;   // 画在 320×180 上，取中间 240×135 放大 8 倍
const F = (s) => Math.round(s * FPS);
const rgb = (h) => (0xff000000 | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0;
const C = Object.fromEntries(Object.entries({
  line: '#24233f', skin: '#f6c49a', skinS: '#d9967a', cheek: '#ee8a86', white: '#ffffff', snow: '#f2f6ff', snowS: '#c3d3f2', snowD: '#97abd8', snowDD: '#7389bd',
  red: '#e4343c', redS: '#a51f3a', redL: '#ff6a5c', coat: '#2e77b8', coatS: '#1f5188', coatL: '#53a0da', pants: '#3b3560', pantsS: '#29254a', boot: '#8a5232', bootS: '#5f3622',
  pine: '#1f6b5a', pineS: '#154a45', pineL: '#2f8a68', trunk: '#6d4630', trunkS: '#4a2e22', far: '#b9cdf0', farS: '#93aadb', farL: '#e8f0ff', mid: '#4d8b8b', midS: '#3a6d78', sun: '#fff3b0', sunG: '#ffe27a',
}).map(([k, v]) => [k, rgb(v)]));
const SKY = ['#4f8fe0', '#66a3ea', '#80b8f1', '#9ccbf6', '#bbdcfa', '#d9ecfd'].map(rgb);
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

// ── 像素缓冲 ─────────────────────────
function Buf(w, h) { return { w, h, d: new Uint32Array(w * h) }; }
const px = (b, x, y, c) => { if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = c; };
const rect = (b, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(b, x + i, y + j, c); };
function oval(b, cx, cy, rx, ry, c, sh, hi) {          // 光从左上来
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, r = u * u + v * v; if (r > 1) continue;
    let k = c; const lit = -(u * 0.6 + v * 0.8);
    if (sh !== undefined && lit < -0.28) k = sh; if (hi !== undefined && lit > 0.5 && r > 0.2 && r < 0.82) k = hi;
    px(b, x, y, k);
  }
}
function limb(b, x0, y0, x1, y1, w, c, sh) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); oval(b, x, y, w / 2, w / 2, c, sh); }
}
function stamp(dst, src, ox, oy, outline = C.line) {     // 带一圈描边贴上去
  for (let y = -1; y <= src.h; y++) for (let x = -1; x <= src.w; x++) {
    const inside = x >= 0 && y >= 0 && x < src.w && y < src.h, v = inside ? src.d[y * src.w + x] : 0;
    if (v) px(dst, x + ox, y + oy, v);
    else if (outline) { for (const [a, bb] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + bb; if (X >= 0 && Y >= 0 && X < src.w && Y < src.h && src.d[Y * src.w + X]) { px(dst, x + ox, y + oy, outline); break; } } }
  }
}

// ── 地形 ─────────────────────────────
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ground = (x) => Math.round(150 - 16 * sm(20, 168, x) + 32 * sm(176, 320, x));
const TREE_X = 356;

// ── 时间表（按帧）────────────────────
const T_PUSH = F(3.55), T_TIP = F(4.0), T_CRASH = F(5.3), T_FALL = F(5.55), T_BURY = F(5.95), T_POP = F(6.75);
const STEP = 4, HOLD = 3;                                 // 走路：每张姿势 3 帧，身体进 4 个像素
const X0 = 34;
const walkPose = (f) => Math.floor(Math.min(f, T_PUSH) / HOLD);
const walkX = (f) => X0 + walkPose(f) * STEP;
const CREST_X = walkX(T_PUSH) + 46;
const rAt = (f) => (f < T_PUSH ? 9 + Math.floor((walkX(f) - X0) / 8) : f < T_TIP ? 9 + Math.floor((walkX(T_PUSH) - X0) / 8) : Math.min(34, 9 + Math.floor((walkX(T_PUSH) - X0) / 8) + Math.floor((ballX(f) - CREST_X) / 11)));
const R0 = 9 + Math.floor((walkX(T_PUSH) - X0) / 8);
function ballX(f) {
  if (f < T_PUSH) return walkX(f) + 15 + 9 + Math.floor((walkX(f) - X0) / 8);
  const start = walkX(T_PUSH) + 15 + R0;
  if (f < T_TIP) { const u = (f - T_PUSH) / (T_TIP - T_PUSH); return Math.round(start + (CREST_X - start) * sm(0, 0.55, u) - 2 * Math.sin(Math.PI * clamp((u - 0.55) / 0.45))); }   // 坡顶晃一下
  const u = clamp((f - T_TIP) / (T_CRASH - T_TIP));
  const x = CREST_X + (TREE_X - 34 - CREST_X) * u * u;
  const b = f - T_CRASH;
  return Math.round(b <= 0 ? x : TREE_X - 34 - 9 * Math.sin(Math.PI * clamp(b / 14)));
}
const RUN_HOLD = 2, RUN_STEP = 9, RUN0 = T_TIP + 3;
const runX = (f) => Math.min(TREE_X - 100, walkX(T_PUSH) + Math.max(0, Math.floor((f - RUN0) / RUN_HOLD)) * RUN_STEP);
const kidX = (f) => (f < T_PUSH ? walkX(f) : f < RUN0 ? walkX(T_PUSH) + (f < T_TIP - 4 ? 3 : 0) : runX(f));

// ── 小人 ─────────────────────────────
const SPR = () => Buf(64, 66), OX = 30, OY = 63;          // 脚底中点
function kid({ pose, mode, f, face = 'open' }) {
  const b = SPR();
  const lean = mode === 'push' ? 4 : mode === 'run' ? 3 : 0;
  const bob = mode === 'push' || mode === 'walk' ? [0, -1, -2, -1][pose % 4] : mode === 'run' ? [1, -2, 1, -2][pose % 4] : 0;
  const hip = [OX + lean * 0.4, OY - 15 + bob];
  // 脚：支撑脚在世界里不动（每换一张姿势身体进一步，脚相对身体退一步）
  let feet;
  if (mode === 'run') { feet = [[[11, 0], [-10, -7]], [[2, 0], [3, -10]], [[-10, -7], [11, 0]], [[3, -10], [2, 0]]][pose % 4]; }
  else if (mode === 'push' || mode === 'walk') { const k = pose % 4, half = Math.floor(pose / 4) % 2; const stance = [8 - STEP * k, 0], swing = [-8 + STEP * k, k ? -[0, 3, 5, 3][k] : 0]; feet = half ? [swing, stance] : [stance, swing]; }
  else feet = [[4, 0], [-4, 0]];
  const leg = (i) => { const [fx, fy] = feet[i], X = OX + fx, Y = OY + fy; limb(b, hip[0] + (i ? -2 : 2), hip[1], X, Y - 4, 6, i ? C.pantsS : C.pants); rect(b, X - 3, Y - 4, 8, 4, i ? C.bootS : C.boot); px(b, X + 5, Y - 2, C.bootS); rect(b, X - 3, Y - 4, 7, 1, C.white); };
  leg(1); leg(0);
  const tx = OX + lean, ty = OY - 25 + bob;
  // 后手
  const hand = mode === 'push' ? [tx + 15, ty + 1] : mode === 'run' ? [tx + 12, ty - 11 + (pose % 2 ? 2 : -1)] : mode === 'pop' ? [tx + 10, ty - 12] : [tx + 6, ty + 7];
  limb(b, tx - 2, ty - 5, hand[0] - 2, hand[1] - 2, 5, C.coatS); oval(b, hand[0] - 2, hand[1] - 2, 3, 3, C.redS);
  oval(b, tx, ty + 1, 10, 12, C.coat, C.coatS, C.coatL);
  rect(b, Math.round(tx) - 9, Math.round(ty) + 9, 18, 2, C.coatS);
  for (const k of [-1, 4]) px(b, Math.round(tx) + 5, Math.round(ty) + k, C.white);
  // 头
  const hx = tx + lean * 0.5 + 1, hy = ty - 19;
  oval(b, hx, hy, 11, 10.5, C.skin, C.skinS);
  const ex = Math.round(hx) + 4, ey = Math.round(hy) - 1;
  if (face === 'blink') { rect(b, ex - 1, ey + 1, 3, 1, C.line); rect(b, ex + 5, ey + 1, 2, 1, C.line); }
  else if (face === 'happy') { px(b, ex - 1, ey + 1, C.line); px(b, ex, ey, C.line); px(b, ex + 1, ey + 1, C.line); px(b, ex + 4, ey + 1, C.line); px(b, ex + 5, ey, C.line); px(b, ex + 6, ey + 1, C.line); }
  else { rect(b, ex, ey - 1, 2, 3, C.line); rect(b, ex + 5, ey - 1, 2, 3, C.line); px(b, ex, ey - 1, C.white); px(b, ex + 5, ey - 1, C.white); }
  rect(b, ex - 3, ey + 4, 3, 2, C.cheek);
  if (face === 'oh' || face === 'blink') rect(b, ex + 3, ey + 5, 2, 3, C.line); else if (face === 'happy') { rect(b, ex + 1, ey + 5, 5, 1, C.line); rect(b, ex + 2, ey + 6, 3, 1, C.redS); } else rect(b, ex + 2, ey + 5, 3, 1, C.line);
  // 帽子
  for (let y = -13; y <= -4; y++) { const half = Math.round(Math.sqrt(Math.max(0, 1 - ((y + 4) / 10) ** 2)) * 11.5); for (let x = -half; x <= half; x++) px(b, Math.round(hx) + x - 1, Math.round(hy) + y, x > half * 0.4 ? C.redS : x < -half * 0.5 && y < -6 ? C.redL : C.red); }
  rect(b, Math.round(hx) - 13, Math.round(hy) - 5, 25, 4, C.white); for (let x = -13; x < 12; x += 3) rect(b, Math.round(hx) + x, Math.round(hy) - 4, 1, 3, C.snowS);
  const pom = mode === 'run' || mode === 'push' ? [-4, -15 + (pose % 2)] : [-1, -15]; oval(b, hx + pom[0], hy + pom[1], 4, 4, C.white, C.snowS);
  // 围巾：尾巴往后飘
  rect(b, Math.round(tx) - 8, Math.round(hy) + 9, 17, 4, C.red); rect(b, Math.round(tx) - 8, Math.round(hy) + 12, 17, 1, C.redS);
  const wind = mode === 'run' ? 1 : mode === 'push' ? 0.55 : 0.15;
  for (let i = 0; i < 17; i++) { const wx = Math.round(tx) - 8 - i * (0.35 + 0.65 * wind), wy = Math.round(hy) + 10 + i * (1 - wind) * 0.9 + Math.sin(i * 0.55 - f * 0.55) * 2.4 * wind * (i / 17); rect(b, Math.round(wx), Math.round(wy), 2, i > 13 ? 3 : 4, i % 5 === 3 ? C.white : i > 8 ? C.redS : C.red); }
  // 前手
  limb(b, tx + 1, ty - 4, hand[0], hand[1], 6, C.coatL, C.coat); oval(b, hand[0], hand[1], 3.5, 3.5, C.red, C.redS);
  return b;
}

// ── 景 ───────────────────────────────
function sky(b) {
  for (let y = 0; y < SH; y++) { const s = clamp(y / 128) * (SKY.length - 1), i = Math.floor(s), fr = s - i; for (let x = 0; x < SW; x++) b.d[y * SW + x] = SKY[Math.min(SKY.length - 1, fr * 16 > BAYER[y & 3][x & 3] ? i + 1 : i)]; }
  oval(b, 70, 58, 13, 13, C.sunG); oval(b, 70, 58, 9.5, 9.5, C.sun);
}
function cloud(b, x, y, s) { oval(b, x, y, 16 * s, 6 * s, C.white, C.farL); oval(b, x + 10 * s, y - 3 * s, 10 * s, 7 * s, C.white, C.farL); oval(b, x - 9 * s, y + s, 9 * s, 5 * s, C.white, C.farL); }
const PEAKS = [[30, 72, 70], [118, 56, 88], [214, 80, 66], [300, 52, 94], [390, 70, 80], [480, 60, 84], [570, 76, 70]];
function mountains(b, cam) {
  for (let x = 0; x < SW; x++) {
    const wx = x + cam; let top = 130, side = 0, peak = 0;
    for (const [px0, h, w] of PEAKS) { const y = h + (Math.abs(wx - px0) / w) * 70 + (hash(Math.floor(wx / 5), 3) * 3); if (y < top) { top = y; side = wx > px0 ? 1 : 0; peak = h; } }
    for (let y = Math.round(top); y < SH; y++) { const cap = y < peak + 20 + 5 * Math.sin(wx * 0.33) + ((wx >> 2) % 3) * 2; px(b, x, y, cap ? (side ? C.snowS : C.white) : side ? C.farS : C.far); }
  }
}
function pine(b, x, base, h, tiers, c, s, l, snowy = true, drop = 0) {
  rect(b, x - Math.max(1, Math.round(h / 28)), base - Math.round(h * 0.32), Math.max(2, Math.round(h / 14)), Math.round(h * 0.32), C.trunk);
  for (let t = 0; t < tiers; t++) {
    const top = base - h + (t * h * 0.62) / tiers, th = (h * 0.86) / tiers + 4, half = (h * 0.13) + (h * 0.22 * (t + 1)) / tiers;
    for (let j = 0; j < th; j++) { const w = Math.round((half * j) / th) + ((j % 4) === 3 ? 2 : 0); for (let i = -w; i <= w; i++) px(b, x + i, Math.round(top + j), i > w * 0.25 ? s : i < -w * 0.6 ? l : c); }
    if (snowy) for (let i = -Math.round(half); i <= half; i++) { const u = Math.abs(i) / half, y = Math.round(top + th - 1 - (1 - u) * th * 0.36); const thick = Math.round((3.4 * (1 - u * 0.6) + 1.2 * Math.sin(i * 0.8 + t)) * (1 - drop)); for (let k = 0; k < thick; k++) px(b, x + i, y - k + Math.round(u * th * 0.3), i > half * 0.25 ? C.snowS : C.white); }
    if (snowy && drop < 0.5) { const cap = Math.round(th * 0.22); for (let j = 0; j < cap && t === 0; j++) for (let i = -Math.round((half * j) / th) - 1; i <= (half * j) / th + 1; i++) px(b, x + i, Math.round(top + j), i > 0 ? C.snowS : C.white); }
  }
}
function midTrees(b, cam) { for (let i = -2; i < 26; i++) { const x = Math.round(i * 27 + hash(i, 4) * 18 - cam), h = Math.round(26 + 24 * hash(i, 5)), base = Math.round(132 + 10 * hash(i, 6)); if (x > -20 && x < SW + 20) pine(b, x, base, h, 3, C.mid, C.midS, C.mid, true); } for (let x = 0; x < SW; x++) { const y = Math.round(134 + 6 * Math.sin((x + cam) * 0.028) + 3 * Math.sin((x + cam) * 0.09)); for (let j = y; j < SH; j++) px(b, x, j, j === y ? C.white : C.snowS); } }

function field(b, cam, camY, f) {
  const ball = ballX(f);
  for (let x = 0; x < SW; x++) {
    const wx = x + cam, g = ground(wx) - camY;
    for (let y = g; y < SH; y++) { const d = y - g; let c = d < 2 ? C.white : d < 16 ? C.snow : (BAYER[y & 3][x & 3] < clamp((d - 16) / 18) * 16 ? C.snowS : C.snow); px(b, x, y, c); }
    // 雪球碾过的地方：带走一层雪，留下压痕和露头的草
    if (wx > X0 + 20 && wx < ball - 4) { px(b, x, g, C.snowS); px(b, x, g + 1, C.snowS); px(b, x, g + 2, C.snowD); if (hash(wx, 9) < 0.09) { px(b, x, g - 1, C.pineL); px(b, x, g - 2, C.pineL); px(b, x + 1, g - 1, C.pine); } }
  }
  // 脚印：正好落在支撑脚的位置
  const put = (wx, lane) => { const x = Math.round(wx - cam), y = ground(wx) - camY + 3 + lane * 3; rect(b, x - 2, y, 6, 2, C.snowD); rect(b, x - 1, y + 2, 4, 1, C.white); };
  for (let p = 0; p <= walkPose(Math.min(f, T_PUSH)); p += 4) put(X0 + p * STEP + 9, Math.floor(p / 4) % 2);
  if (f > RUN0) { const n = Math.floor((Math.min(f, T_BURY) - RUN0) / RUN_HOLD); for (let p = 0; p <= n; p += 2) { const x = walkX(T_PUSH) + p * RUN_STEP + 11; if (x < TREE_X - 80) put(x, (p / 2) % 2); } }
}

function snowball(b, cam, camY, f) {
  const r = rAt(f), x = ballX(f), y = ground(x) - r + 3, s = Buf(r * 2 + 4, r * 2 + 4), c = r + 2;
  const squash = f >= T_CRASH && f < T_CRASH + 4 ? 1 - [0.2, 0.14, 0.05, 0][f - T_CRASH] : 1;
  oval(s, c, c, r * squash, r / Math.sqrt(squash), C.snow, C.snowS, C.white);
  oval(s, c + r * 0.18, c + r * 0.34, r * 0.72 * squash, r * 0.5, C.snowS); oval(s, c - r * 0.06, c + r * 0.08, r * 0.78 * squash, r * 0.66, C.snow, undefined, C.white);
  const roll = (x - X0) / Math.max(10, r);             // 表面的雪疙瘩跟着滚
  for (let i = 0; i < 16; i++) { const a = roll + i * 2.4, d = (0.25 + 0.65 * hash(i, 2)) * r, qx = Math.round(c + Math.cos(a) * d), qy = Math.round(c + Math.sin(a) * d); if (i % 5 === 0) { rect(s, qx, qy, 2, 2, C.trunk); px(s, qx + 2, qy, C.pine); } else { rect(s, qx, qy, 3, 1, C.snowD); rect(s, qx, qy - 1, 2, 1, C.white); } }
  oval(b, x - cam, ground(x) - camY + 2, r * 1.0, 3.5, C.snowD);
  stamp(b, s, Math.round(x - cam - c), Math.round(y - camY - c), C.snowDD);
}

// ── 一帧 ─────────────────────────────
function frame(b, f) {
  const camF = (ff) => { const k = ff < T_TIP ? kidX(ff) - 86 : null; if (k !== null) return k; const u = sm(T_TIP, T_CRASH - 2, ff); return lerp(kidX(T_TIP - 1) - 86, TREE_X - 222, u); };
  const shake = f >= T_CRASH && f < T_CRASH + 9 ? ((f % 2) * 2 - 1) * Math.ceil((T_CRASH + 9 - f) / 3) : 0;
  const cam = Math.round(camF(f)) + shake, camY = Math.round(lerp(0, 16, sm(T_TIP, T_CRASH, f)));
  sky(b);
  for (let i = 0; i < 4; i++) cloud(b, Math.round(((i * 112 + 70 - cam * 0.08 + f * 0.12) % 420) - 40), 50 + (i % 3) * 13, i % 2 ? 0.7 : 0.9);
  mountains(b, Math.round(cam * 0.22));
  midTrees(b, Math.round(cam * 0.5));
  field(b, cam, camY, f);
  // 大松树
  const hit = f - T_CRASH, sway = hit >= 0 && hit < 20 ? Math.round(Math.sin(hit * 1.5) * 4 * (1 - hit / 20)) : 0, fallen = clamp((f - T_FALL) / 6);
  const tree = Buf(120, 140); pine(tree, 60 + sway, 134, 106, 4, C.pine, C.pineS, C.pineL, true, fallen);
  oval(b, TREE_X - cam + 4, ground(TREE_X) - camY + 3, 40, 5, C.snowD);
  stamp(b, tree, Math.round(TREE_X - cam - 60), ground(TREE_X) - camY - 132);
  snowball(b, cam, camY, f);
  // 小人
  const kx = kidX(f), gy = ground(kx) - camY, bury = f >= T_BURY;
  let st;
  if (f < T_PUSH) st = { pose: walkPose(f), mode: 'push', face: 'open' };
  else if (f < RUN0) st = { pose: 0, mode: f < T_TIP - 4 ? 'push' : 'stand', face: f < T_TIP - 4 ? 'open' : 'oh' };
  else if (runX(f) < TREE_X - 100) st = { pose: Math.floor((f - RUN0) / RUN_HOLD), mode: 'run', face: 'oh' };
  else st = { pose: 0, mode: 'stand', face: f < T_FALL ? 'happy' : 'oh' };
  if (!bury) { oval(b, kx - cam, gy + 2, 12, 2.5, C.snowD); stamp(b, kid({ ...st, f }), kx - cam - OX, gy - OY + 2); }
  // 树上的雪整坨掉下来
  const tx = TREE_X - 100;
  if (f >= T_FALL && f < T_BURY) {                        // 从枝头滑下来的一大坨：碎、长，后面拖着雪沫
    const u = (f - T_FALL) / (T_BURY - T_FALL), y = lerp(ground(TREE_X) - 70, gy + camY - 40, u * u) - camY, x = lerp(TREE_X - 30, tx, ease.glide(Math.min(1, u * 1.25))), grow = 0.55 + 0.45 * Math.min(1, u * 2);
    for (let i = 0; i < 70; i++) { const v = hash(i, 61), qx = Math.round(x - cam + (hash(i, 62) - 0.5) * 34 * (1 - v * 0.6) + (TREE_X - 30 - x) * v * v * 0.8), qy = Math.round(y - 14 - v * 46 * u - 10 * hash(i, 63)), r = v < 0.35 ? 3 : 2; rect(b, qx, qy, r, r, i % 3 ? C.white : C.snowS); px(b, qx + r - 1, qy + r, C.snowD); }
    const s = Buf(72, 72); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = (i < 4 ? 4 : 13) * grow; oval(s, 36 + Math.cos(a) * d, 36 + Math.sin(a) * d * (1.1 + 0.3 * u), (6 + 6 * hash(i, 64)) * grow, (5 + 6 * hash(i, 65)) * grow, i % 4 === 0 ? C.snowS : C.snow, C.snowS, C.white); }
    stamp(b, s, Math.round(x - cam - 36), Math.round(y - 34), C.snowDD);
  }
  if (bury) {
    const a = f - T_BURY, up = f - T_POP, sq = a < 6 ? [1.45, 1.3, 1.15, 0.92, 1.04, 1][a] : 1;
    const gx = tx - cam, gg = ground(tx) - camY;
    if (up >= 0) {                                        // 脑袋钻出来
      const rise = [34, 14, -10, -3, -6, -6][Math.min(5, Math.floor(up / 2))];
      const face = up < 8 ? 'blink' : up < 14 ? 'open' : up < 18 ? 'blink' : 'happy';
      const jig = up >= 8 && up < 16 ? (Math.floor(up / 2) % 2) * 4 - 2 : 0;
      stamp(b, kid({ pose: 0, mode: 'pop', f, face }), gx - OX + jig, gg - OY + 1 + rise);
    }
    const m = Buf(120, 70), gap = up >= 0;
    oval(m, 60, 56, 37 * sq, 27 / sq, C.snow, C.snowS, C.white); oval(m, 34, 60, 20 * sq, 13 / sq, C.snow, C.snowS); oval(m, 88, 60, 21 * sq, 14 / sq, C.snow, C.snowS, C.white);
    for (let y = 62; y < 70; y++) for (let x = 0; x < 120; x++) m.d[y * 120 + x] = 0;
    if (!gap) { rect(m, 57, Math.round(56 - 27 / sq) - 1, 8, 5, C.red); oval(m, 61, Math.round(56 - 27 / sq) - 4, 5, 5, C.white, C.snowS); }
    stamp(b, m, gx - 60, gg - 60, C.snowDD);
    for (let x = -42; x <= 42; x++) { rect(b, gx + x, gg + 2, 1, 2, C.snow); if (BAYER[x & 3][(gg + 4) & 3] < 8) px(b, gx + x, gg + 4, C.snowS); }   // 雪堆和地面接在一起
    if (!gap) { const w = a < 8 ? 0 : (Math.floor(a / 5) % 2) * 2; oval(b, gx - 25 - w, gg - 14 - w, 4, 4, C.red, C.redS); rect(b, gx - 23 - w, gg - 13 - w, 3, 4, C.white); }   // 露在外面的手套在动
    // 落地溅开的雪块
    const puff = (t0, x0, y0, n, v) => { const q = (f - t0) / FPS; if (q < 0 || q > 0.6) return; for (let i = 0; i < n; i++) { const an = -Math.PI * (0.06 + 0.88 * hash(i, t0)), sp = v * (0.5 + hash(i, 7)), X = Math.round(x0 + Math.cos(an) * sp * q * 1.3), Y = Math.round(y0 + Math.sin(an) * sp * q + 190 * q * q), r = hash(i, 8) < 0.3 ? 3 : 2; rect(b, X, Y, r, r, i % 3 ? C.white : C.snowS); px(b, X + r, Y + r - 1, C.snowD); } };
    puff(T_BURY, gx, gg - 18, 46, 110); if (up >= 0) puff(T_POP, gx, gg - 30, 30, 90); if (up >= 8) puff(T_POP + 8, gx, gg - 34, 14, 70);
  }
  // 撞树的雪花炸开
  const q = (f - T_CRASH) / FPS; if (q >= 0 && q < 0.7) for (let i = 0; i < 60; i++) { const an = -Math.PI * (0.15 + 0.85 * hash(i, 41)), sp = 40 + 100 * hash(i, 42), X = Math.round(ballX(f) + 30 - cam + Math.cos(an) * sp * q), Y = Math.round(ground(TREE_X) - camY - 24 + Math.sin(an) * sp * q + 150 * q * q), r = i % 4 ? 2 : 3; rect(b, X, Y, r, r, i % 3 ? C.white : C.snowS); px(b, X + r - 1, Y + r, C.snowD); }
  // 零星的雪粒
  for (let i = 0; i < 26; i++) { const x = Math.floor((hash(i, 51) * 360 - cam * 0.7 + Math.sin(f / 14 + i) * 4) % 320 + 320) % 320, y = Math.floor((hash(i, 52) * 200 + f * (0.35 + 0.4 * hash(i, 53))) % 184); px(b, x, y, C.white); if (i % 5 === 0) { px(b, x + 1, y, C.white); px(b, x, y + 1, C.white); px(b, x + 1, y + 1, C.farL); } }
}

let small, ctx2, img;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 4.0, what: '小人推雪球上坡，雪球越滚越大', view: '主角', hero: '雪球和小人', cam: '横向跟', why: '看走路循环踩得住' },
    { id: 'B', from: 4.0, to: DUR, what: '雪球溜下坡撞树，一树雪埋了小人', view: '主角', hero: '小人', cam: '跟下坡后停住', why: '结果', carry: '小人' },
  ],
  events: [{ t: 3.55, what: '到坡顶' }, { t: 4.0, what: '雪球翻过去' }, { t: 5.3, what: '撞树' }, { t: 5.95, what: '被雪埋住' }, { t: 6.75, what: '钻出来' }],
  async load() { small = document.createElement('canvas'); small.width = SW; small.height = SH; ctx2 = small.getContext('2d'); img = ctx2.createImageData(SW, SH); },
  draw(ctx, t) {
    const f = Math.round(t * FPS), b = { w: SW, h: SH, d: new Uint32Array(img.data.buffer) };
    frame(b, f);
    ctx2.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(small, CUT_X, CUT_Y, W / K, H / K, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
  },
};
