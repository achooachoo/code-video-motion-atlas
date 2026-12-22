// 158 分叉闪电与电弧：暴雨前的麦田，低斜阳还照着红谷仓；先导一步步探下来，主闪打在屋顶避雷针上，复闪沿同一道裂形再亮一次
import { seg, ease, keys, clamp, lerp, hash, noise, layer, smooth, poly } from '/kit/lib.js';
import { DUR, LEADER, STRIKE, RESTRIKE, RAIN } from './cues.js';

const W = 1920, H = 1080, TAU = Math.PI * 2;
const BARN = 1270, GROUND = 872, K = 1.24, FOOT = 920, ROD = 470, TIP = [BARN, FOOT - (GROUND - ROD) * K], ROOT = [800, -20];
const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(u)))).join(',')})`; };

// ── 电弧的形状：固定种子，全片只生成一次 ──
function jag(a, b, levels, rough, seed) {
  let pts = [a, b];
  for (let l = 0; l < levels; l++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], k = (hash(seed, l, i) - 0.5) * 2 * rough; next.push([(p[0] + q[0]) / 2 - dy * k, (p[1] + q[1]) / 2 + dx * k], q); }
    pts = next; rough *= 0.88;
  }
  return pts;
}
const TRUNK = jag(ROOT, TIP, 7, 0.23, 41);
const BRANCH = [];                       // { pts, w, from }  from 是它在主干上的节点序号
[[14, -1, 330], [27, 1, 260], [44, -1, 400], [60, 1, 340], [73, -1, 250], [89, 1, 190], [101, -1, 170]].forEach(([i, side, len], k) => {
  const p = TRUNK[i], a = Math.PI / 2 - side * (0.62 + 0.35 * hash(k, 3)), q = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len * 0.92];
  const pts = jag(p, q, 5, 0.24, 100 + k); BRANCH.push({ pts, w: 1 / 3, from: i / (TRUNK.length - 1) });
  for (let m = 0; m < 3; m++) { const j = 6 + m * 9, s = pts[j], a2 = a + (m % 2 ? 0.75 : -0.75), l2 = len * (0.34 - m * 0.06); BRANCH.push({ pts: jag(s, [s[0] + Math.cos(a2) * l2, s[1] + Math.sin(a2) * l2], 4, 0.26, 300 + k * 7 + m), w: 1 / 7, from: i / (TRUNK.length - 1) }); }
});

function bolt(ctx, pts, width, a, frac = 1) {
  if (a <= 0.01 || frac <= 0) return;
  const n = Math.max(2, Math.ceil(pts.length * frac));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, col, al] of [[9, '110,130,255', 0.09], [4.2, '150,165,255', 0.22], [1.9, '200,215,255', 0.6], [1, '255,255,255', 1]]) {
    ctx.strokeStyle = `rgba(${col},${al * a})`;
    for (let s = 0; s < 3; s++) { const i0 = Math.floor((s * (n - 1)) / 3), i1 = Math.floor(((s + 1) * (n - 1)) / 3); ctx.lineWidth = width * w * (1 - s * 0.14); ctx.beginPath(); ctx.moveTo(...pts[i0]); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(...pts[i]); ctx.stroke(); }
  }
  ctx.restore();
}

// ── 这一刻有多亮 ──
const fr = (t, at) => Math.floor((t - at) * 24 + 1e-4);
const curve = (i, c) => (i >= 0 && i < c.length ? c[i] : 0);
const trunkA = (t) => Math.max(curve(fr(t, STRIKE), [1, 1, 0.66, 0.46, 0.3, 0.2, 0.12]), curve(fr(t, RESTRIKE), [1, 0.55, 0.3, 0.16, 0.08]));
const branchA = (t) => Math.max(curve(fr(t, STRIKE), [1, 0.95, 0.55, 0.32, 0.18, 0.08]), curve(fr(t, RESTRIKE), [0.34, 0.16, 0.06]));
const lightA = (t) => Math.max(curve(fr(t, STRIKE), [1, 0.92, 0.55, 0.34, 0.2, 0.12, 0.05]), curve(fr(t, RESTRIKE), [0.8, 0.4, 0.18, 0.07]), curve(fr(t, 0.3), [0.12, 0.2, 0.06, 0, 0.14, 0.07]) * 0.8, curve(fr(t, 3.55), [0.1, 0.22, 0.08, 0.03]));

// ── 天和云 ──
// 云按二维噪声逐点算：厚处压暗，云底朝下的边被斜阳擦亮
const vn2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fbm2 = (x, y) => vn2(x, y) * 0.5 + vn2(x * 2.1 + 5, y * 2.1) * 0.27 + vn2(x * 4.3, y * 4.3 + 9) * 0.15 + vn2(x * 9, y * 9) * 0.08;
const CW = 580, CH = 190, S = 4;
const dens = (x, y) => { const wx = fbm2(x * 0.02, y * 0.03) * 2.2; const d = fbm2(x * 0.021 + wx, y * 0.047 + wx * 0.6); const floor = 116 + 30 * (fbm2(x * 0.014, 3.3) - 0.5) * 2; return clamp((d - 0.3) * 1.9 + 0.55) * clamp((floor + (d - 0.5) * 70 - y) / 16) + clamp((floor - 34 - y) / 40) * 0.8; };
const cloudLayer = (name, lit) => layer(name, CW, CH, (c) => {
  const img = c.createImageData(CW, CH);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const d = clamp(dens(x, y)), i = (y * CW + x) * 4;
    if (d <= 0) continue;
    const rim = clamp((d - dens(x, y + 7)) * 2.4) * clamp((y - 50) / 50), puff = clamp((d - dens(x + 4, y - 6)) * 3 + 0.35), deep = clamp(y / 120);
    const belly = (fbm2(x * 0.017 + fbm2(x * 0.03, y * 0.05) * 1.5, y * 0.052 + 7) - 0.5) * 92 * (1 - rim);
    const col = lit ? [150 + 105 * puff + belly, 165 + 90 * puff + belly, 255] : [36 + 40 * puff + 14 * deep + 205 * rim + belly, 44 + 40 * puff + 10 * deep + 110 * rim + belly, 66 + 46 * puff + 30 * rim + belly * 1.2];
    img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255 * clamp(d * 1.5) * (lit ? 0.35 + 0.65 * puff : 1);
  }
  c.putImageData(img, 0, 0);
});
function sky(ctx, t, L) {
  const g = ctx.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#222a40'); g.addColorStop(0.55, '#4b5270'); g.addColorStop(0.72, '#d98f58'); g.addColorStop(0.86, '#ffd27a'); g.addColorStop(1, '#ffe7ab'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 800);
  const sun = ctx.createRadialGradient(2050, 690, 40, 2050, 690, 900); sun.addColorStop(0, 'rgba(255,244,200,0.95)'); sun.addColorStop(0.4, 'rgba(255,190,90,0.45)'); sun.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = sun; ctx.fillRect(0, 300, W, 560);
  const drift = -200 + t * 16;
  ctx.drawImage(cloudLayer('dark', false), drift, 0, CW * S, CH * S);
  if (L > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const inner = fr(t, 0.3) >= 0 && fr(t, 0.3) < 8 ? [420, 260] : fr(t, 3.55) >= 0 && fr(t, 3.55) < 6 ? [300, 330] : null; if (inner) { ctx.beginPath(); ctx.arc(inner[0], inner[1], 340, 0, TAU); ctx.clip(); ctx.globalAlpha = L * 2.4; } else ctx.globalAlpha = L * 0.55; ctx.drawImage(cloudLayer('lit', true), drift, 0, CW * S, CH * S); ctx.restore(); }
}

// ── 远山、谷仓、筒仓、麦田 ──
function land(ctx, t, L) {
  const ridge = (y, amp, f, seed, col) => { ctx.beginPath(); ctx.moveTo(-20, H); for (let x = -20; x <= W + 20; x += 12) ctx.lineTo(x, y - amp * (noise(x * f, seed) * 0.7 + noise(x * f * 3, seed + 2) * 0.3 + 0.5)); ctx.lineTo(W + 20, H); ctx.fillStyle = col; ctx.fill(); };
  ridge(790, 80, 0.0028, 3, mix('#6d6478', '#aab4dd', L)); ridge(806, 44, 0.006, 11, mix('#57604a', '#8f9fb4', L));
  const g = ctx.createLinearGradient(0, 790, 0, H); g.addColorStop(0, mix('#c48d34', '#d8d2c2', L * 0.8)); g.addColorStop(1, mix('#8a5a1c', '#9a948a', L * 0.7)); ctx.fillStyle = g; ctx.fillRect(0, 800, W, H - 800);
  // 远处树丛
  for (let i = 0; i < 130; i++) { const x = hash(i, 21) * W, r = 9 + 16 * hash(i, 22), y = 806 - r * 0.4; if (Math.abs(x - BARN) < 260) continue; ctx.fillStyle = mix('#2f3a2c', '#64788a', L * 0.8); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,190,90,${0.55 * (1 - L)})`; ctx.beginPath(); ctx.arc(x + r * 0.35, y - r * 0.25, r * 0.5, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(BARN, FOOT); ctx.scale(K, K); ctx.translate(-BARN, -GROUND); barn(ctx, t, L); ctx.restore();
}
function barn(ctx, t, L) {
  const x = BARN, y = GROUND;
  ctx.fillStyle = 'rgba(40,22,30,0.42)'; ctx.fill(poly([[x - 190, y], [x - 560, y + 34], [x - 330, y + 46], [x + 190, y + 6]]));
  // 筒仓
  const sg = ctx.createLinearGradient(x + 225, 0, x + 345, 0); sg.addColorStop(0, mix('#5a5660', '#c5cce8', L)); sg.addColorStop(0.65, mix('#b9a48c', '#eef0ff', L)); sg.addColorStop(1, mix('#ffd49a', '#eef0ff', L)); ctx.fillStyle = sg; ctx.fillRect(x + 225, 600, 120, y - 600);
  ctx.beginPath(); ctx.ellipse(x + 285, 600, 62, 48, 0, Math.PI, TAU); ctx.fillStyle = mix('#7a3a30', '#b9a6b8', L); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,40,0.35)'; ctx.lineWidth = 3; for (let k = 630; k < y; k += 42) { ctx.beginPath(); ctx.moveTo(x + 225, k); ctx.lineTo(x + 345, k); ctx.stroke(); }
  // 侧面（背光）与正面
  const wall = poly([[x - 190, y], [x - 190, 690], [x - 140, 610], [x, 560], [x + 140, 610], [x + 190, 690], [x + 190, y]]);
  ctx.fillStyle = mix('#a32c22', '#e0a7b8', L * 0.85); ctx.fill(wall);
  ctx.save(); ctx.clip(wall); ctx.strokeStyle = 'rgba(60,8,8,0.35)'; ctx.lineWidth = 3; for (let k = x - 190; k < x + 190; k += 21) { ctx.beginPath(); ctx.moveTo(k, 540); ctx.lineTo(k, y); ctx.stroke(); } const warm = ctx.createLinearGradient(x - 190, 0, x + 190, 0); warm.addColorStop(0, 'rgba(30,10,40,0.45)'); warm.addColorStop(0.55, 'rgba(30,10,40,0)'); warm.addColorStop(1, `rgba(255,170,60,${0.42 * (1 - L)})`); ctx.fillStyle = warm; ctx.fillRect(x - 190, 540, 380, y - 540); ctx.restore();
  const roof = (s) => poly([[x, 532], [x + s * 152, 590], [x + s * 214, 696], [x + s * 190, 704], [x + s * 138, 616], [x, 562]]);
  ctx.fillStyle = mix('#4a3f4c', '#aab2d8', L); ctx.fill(roof(-1)); ctx.fillStyle = mix('#8a6a5e', '#dfe4fa', L); ctx.fill(roof(1));
  ctx.strokeStyle = mix('#efe2cd', '#ffffff', L); ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 190, 700); ctx.lineTo(x - 138, 616); ctx.lineTo(x, 562); ctx.lineTo(x + 138, 616); ctx.lineTo(x + 190, 700); ctx.stroke();
  const frame = (fx, fy, fw, fh, fill) => { ctx.fillStyle = fill; ctx.fillRect(fx, fy, fw, fh); ctx.strokeRect(fx, fy, fw, fh); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + fw, fy + fh); ctx.moveTo(fx + fw, fy); ctx.lineTo(fx, fy + fh); ctx.stroke(); };
  frame(x - 84, 744, 84, y - 744, mix('#7a1c16', '#b98a9a', L)); frame(x, 744, 84, y - 744, mix('#84201a', '#c796a6', L)); frame(x - 34, 632, 68, 62, mix('#2b1618', '#5a5470', L));
  // 屋脊避雷针和风向标
  ctx.strokeStyle = mix('#2a2430', '#ffffff', L * 0.7); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 534); ctx.lineTo(x, ROD); ctx.stroke();
  const a = t < STRIKE ? Math.sin(t * 2.1) * 0.22 : 0.22 * Math.sin(STRIKE * 2.1) + 22 * (1 - Math.exp(-(t - STRIKE) * 1.1)) + 0.0;
  ctx.save(); ctx.translate(x, 508); ctx.scale(Math.cos(a) || 0.02, 1); ctx.fillStyle = mix('#231c24', '#eef2ff', L * 0.6);
  ctx.fillRect(-46, -3, 92, 6); ctx.fill(poly([[44, -12], [70, 0], [44, 12]])); ctx.fill(poly([[-46, 0], [-64, -14], [-58, 0], [-64, 14]]));
  ctx.fill(smooth([[-20, -6], [-30, -30], [-10, -20], [6, -18], [14, -34], [24, -32], [28, -24], [20, -20], [18, -4], [-8, -4]], true)); ctx.restore();
  // 打中后针尖发红冷却，冒一缕烟
  const u = t - STRIKE; if (u > 0) { const hot = Math.exp(-u * 1.3); const gr = ctx.createRadialGradient(x, ROD, 1, x, ROD, 34); gr.addColorStop(0, `rgba(255,${Math.round(120 + 135 * hot)},60,${hot})`); gr.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 34, ROD - 34, 68, 68);
    for (let i = 0; i < 26; i++) { const v = u - 0.1 - i * 0.07; if (v < 0 || v > 1.8) continue; ctx.fillStyle = `rgba(215,215,225,${0.4 * (1 - v / 1.8)})`; ctx.beginPath(); ctx.arc(x - v * 46 - 12 * noise(i, 3), ROD - v * 62, 6 + v * 16, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 44; i++) { const v = u - hash(i, 7) * 0.06; if (v < 0 || v > 0.6) continue; const an = -Math.PI * hash(i, 8), sp = 120 + 340 * hash(i, 9), px = x + Math.cos(an) * sp * v, py = ROD + Math.sin(an) * sp * v + 420 * v * v; ctx.strokeStyle = `rgba(255,${Math.round(230 - v * 200)},120,${1 - v / 0.6})`; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(an) * sp * 0.035, py - (Math.sin(an) * sp + 840 * v) * 0.035); ctx.stroke(); } }
}
function wheat(ctx, t, L) {
  const gust = (x, d) => Math.sin(x * 0.006 - t * 3.1 + d) * 0.5 + Math.sin(x * 0.013 - t * 4.7 + d * 2) * 0.25 + 0.35 + (t > STRIKE ? Math.exp(-(t - STRIKE) * 2) * 0.5 * Math.sign(x - BARN) : 0) + seg(t, RAIN - 0.4, RAIN + 0.8) * 0.55;
  ctx.lineCap = 'round';
  for (let row = 0; row < 15; row++) {
    const u = (row / 14) ** 1.5, y = 884 + u * 226, sp = 7 + u * 26, hgt = 22 + u * 150;
    const cols = [mix('#7a4d18', '#77787e', L * 0.8), mix('#e0a83a', '#ece6d0', L * 0.85), mix('#ffd469', '#ffffff', L * 0.85)];
    for (let c = 0; c < 3; c++) {
      ctx.strokeStyle = cols[c]; ctx.fillStyle = cols[c];
      ctx.lineWidth = (1.2 + u * 3.4) * (c === 0 ? 1.3 : 1); ctx.beginPath();
      const ears = [];
      for (let i = c, x = -40 + c * sp; x < W + 40; i += 3, x += sp * 3) {
        const h = hgt * (0.75 + 0.45 * hash(row, i)), bx = x + hash(row, i, 2) * sp * 2, bend = gust(bx, row * 0.7) * h * 0.34, tx = bx + bend, ty = y - h + Math.abs(bend) * 0.28;
        ctx.moveTo(bx, y + 10); ctx.quadraticCurveTo(bx + bend * 0.15, y - h * 0.7, tx, ty); ears.push([tx, ty, bend, h]);
      }
      ctx.stroke();
      if (c) { ctx.beginPath(); for (const [ex, ey, bend, h] of ears) { const an = Math.atan2(-h * 0.45, bend * 1.6), len = 6 + u * 24; ctx.moveTo(ex, ey); ctx.ellipse(ex + Math.cos(an) * len * 0.5, ey + Math.sin(an) * len * 0.5, len * 0.6, 1.6 + u * 4.6, an, 0, TAU); } ctx.fill(); }
    }
  }
}
function rain(ctx, t) {
  const k = seg(t, RAIN, RAIN + 1.6); if (k <= 0) return;
  // 雨幕从左边扫过来
  const edge = lerp(150, 2500, seg(t, RAIN, DUR - 0.2));
  const veil = ctx.createLinearGradient(edge - 900, 0, edge, 0); veil.addColorStop(0, 'rgba(105,120,160,0.3)'); veil.addColorStop(1, 'rgba(105,120,160,0)'); ctx.fillStyle = veil; ctx.fillRect(0, 0, W, H);
  ctx.lineCap = 'round';
  for (let i = 0; i < 700; i++) { const x0 = (hash(i, 31) * (W + 500) + t * 420) % (W + 500) - 300, y = (hash(i, 32) * 1200 + t * (1500 + 500 * hash(i, 33))) % 1200 - 80; if (x0 > edge) continue; ctx.strokeStyle = `rgba(225,232,255,${(0.2 + 0.35 * hash(i, 34)) * k})`; ctx.lineWidth = 1.5 + 2 * hash(i, 35); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 14, y + 52); ctx.stroke(); }
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '先导探下，主闪接通避雷针，变暗，复闪沿原路再亮，雨幕扫来', view: '全场', hero: '闪电贯穿画面上半到屋顶', cam: '固定，打中时震', why: '两次亮的路径要在同一机位对得上' }],
  events: [{ t: LEADER, what: '先导' }, { t: STRIKE, what: '主闪' }, { t: RESTRIKE, what: '复闪' }, { t: RAIN, what: '雨来' }],
  audio: { voice: 'assets/music.wav' },
  draw(ctx, t) {
    const L = lightA(t), A = trunkA(t), B = branchA(t);
    const sh = t > STRIKE ? Math.exp(-(t - STRIKE) * 9) * Math.sin((t - STRIKE) * 70) * 11 : 0;
    const zoom = keys(t, [[0, 1.02], [STRIKE, 1.05, ease.glide], [DUR, 1.02, ease.glide]]);
    ctx.save(); ctx.translate(960, 620 + sh); ctx.scale(zoom, zoom); ctx.translate(-960, -620);
    sky(ctx, t, L);
    // 先导：一格一格往下探，避雷针向上迎一小段
    if (t >= LEADER && t < STRIKE) {
      const u = seg(t, LEADER, STRIKE - 0.04), front = clamp((Math.floor(u * 11) + 1) / 11) * 0.93, flick = 0.3 + 0.16 * hash(Math.floor(t * 24), 3) + u * 0.12;
      bolt(ctx, TRUNK, 2.6, flick, front);
      for (const b of BRANCH) if (b.w > 0.2 && b.from < front) bolt(ctx, b.pts, 1.2, flick * 0.55, clamp((front - b.from) * 2.6));
      if (u > 0.75) bolt(ctx, [...TRUNK].reverse(), 2.2, 0.7, 0.07 * seg(u, 0.75, 1));
    }
    land(ctx, t, L);
    // 主闪与复闪：同一条主干、同一套分枝
    bolt(ctx, TRUNK, 6.5, A);
    for (const b of BRANCH) bolt(ctx, b.pts, 6.5 * b.w, B);
    const ghost = t > STRIKE + 0.28 && t < RESTRIKE ? 0.13 : t > RESTRIKE + 0.2 ? 0.16 * Math.exp(-(t - RESTRIKE - 0.2) * 5) : 0;
    bolt(ctx, TRUNK, 2.2, ghost);
    if (A > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(TIP[0], TIP[1], 4, TIP[0], TIP[1], 330); g.addColorStop(0, `rgba(230,238,255,${0.85 * A})`); g.addColorStop(0.3, `rgba(150,170,255,${0.3 * A})`); g.addColorStop(1, 'rgba(150,170,255,0)'); ctx.fillStyle = g; ctx.fillRect(TIP[0] - 330, TIP[1] - 330, 660, 660); ctx.restore(); }
    wheat(ctx, t, L);
    rain(ctx, t);
    ctx.restore();
    if (L > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(110,130,210,${0.17 * L})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
};
