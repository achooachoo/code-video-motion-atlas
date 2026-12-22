// 077 定格与解冻：白瓷砖厨房里颠勺，火苗蹿起，菜飞到最高处整个停住（镜头还能绕着看半步），打出“颠勺”二字，收字后原样接着落回锅里。
import { seg, ease, keys, clamp, lerp, hash, noise, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, TAU = Math.PI * 2;
const LAUNCH = 0.92, TF = 34 / FPS, HOLD = 1.3, DUR = 4.1;
const src = (t) => (t < TF ? t : t < TF + HOLD ? TF : t - HOLD);          // 画面里的时间：定格时停住，解冻从同一帧接着走
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fill(); };
function line(g, pts, w, color) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };

// ── 机位 ──
const CX = 870, CY = 765, U = 455, DIST = 6.5, PITCH = 0.4;
let YAW = 0, ZOOM = 1;
function P([x, y, z]) {
  const x1 = x * Math.cos(YAW) + z * Math.sin(YAW), z1 = -x * Math.sin(YAW) + z * Math.cos(YAW);
  const up = y * Math.cos(PITCH) - z1 * Math.sin(PITCH), depth = y * Math.sin(PITCH) + z1 * Math.cos(PITCH), k = (DIST / (DIST - depth)) * ZOOM;
  return [CX + x1 * U * k, CY - up * U * k, U * k, depth];
}
// 锅的运动：往前一送，向后上一兜
function wok(s) {
  const z = keys(s, [[0, 0], [0.62, 0], [0.82, 0.22, ease.glide], [1.0, -0.2, ease.arrive], [1.35, 0], [1.9, 0], [2.1, 0.03], [2.5, 0]]);
  const y = keys(s, [[0, 0], [0.62, 0], [0.82, -0.08, ease.glide], [0.98, 0.16, ease.arrive], [1.3, 0, ease.glide], [1.72, 0], [1.86, -0.1, ease.arrive], [2.15, 0, ease.glide]]);
  const tilt = keys(s, [[0, 0], [0.62, 0], [0.82, 0.12, ease.glide], [1.0, -0.2, ease.arrive], [1.4, 0, ease.glide]]);
  const stir = s < 0.62 ? Math.sin(s * 15) * 0.025 : 0;
  return { x: stir, y, z, tilt };
}
const inWok = (w, p) => { const [x, y, z] = p; return [x + w.x, y + w.y + z * Math.sin(w.tilt), z * Math.cos(w.tilt) + w.z]; };
const bowlY = (r) => -0.46 * (1 - r * r) + 0.02;

// ── 菜 ──
const KINDS = [['shrimp', 13], ['red', 17], ['green', 17], ['carrot', 14], ['corn', 34], ['pea', 34], ['egg', 16], ['onion', 16], ['shroom', 9]];
const PIECES = [];
KINDS.forEach(([kind, n], k) => { for (let i = 0; i < n; i++) PIECES.push({ kind, id: PIECES.length, h: (j) => hash(k + 1, i + 1, j) }); });
const G_ = 17;
function piece(p, s) {
  const h = p.h, a = h(1) * TAU, r = Math.sqrt(h(2)) * 0.78;
  const home = [Math.cos(a) * r, bowlY(r) + 0.05 + h(3) * 0.06, Math.sin(a) * r];
  const t0 = LAUNCH + h(4) * 0.1, up = TF + (h(5) - 0.42) * 0.12 - t0, apex = 0.34 + Math.pow(h(6), 0.8) * 1.02;
  const vy = (2 * (apex - home[1])) / up, g = vy / up, dur = up * 2 * (1 + h(7) * 0.04);
  const rot = [h(8) * TAU, h(9) * TAU, h(10) * TAU], spin = [(h(11) - 0.5) * 13, (h(12) - 0.5) * 13, (h(13) - 0.5) * 9];
  if (s < t0) { const j = s < 0.62 ? Math.abs(Math.sin(s * 19 + h(14) * TAU)) * 0.025 : 0; return { pos: inWok(wok(s), [home[0], home[1] + j, home[2]]), rot, air: false }; }
  const τ = Math.min(s - t0, dur), u = τ / dur;
  // 飞起来时往锅的远端偏、散开，落回时收拢
  const spread = [(h(15) - 0.5) * 1.15 - 0.12, (h(16) - 0.55) * 0.9];
  const land = [(h(17) - 0.5) * 1.3, bowlY(0.5) + 0.05 + h(3) * 0.06, (h(18) - 0.5) * 1.1];
  const bulge = Math.sin(u * Math.PI);
  const pos = [lerp(home[0], land[0], u) + spread[0] * bulge, home[1] + vy * τ - 0.5 * g * τ * τ + (land[1] - home[1]) * u * u, lerp(home[2], land[2], u) + spread[1] * bulge];
  const done = s - t0 >= dur;
  const bounce = done ? Math.abs(Math.sin((s - t0 - dur) * 17)) * Math.exp(-(s - t0 - dur) * 9) * 0.07 : 0;
  return { pos: done ? inWok(wok(s), [pos[0], land[1] + bounce, pos[2]]) : pos, rot: rot.map((v, i) => v + spin[i] * τ), air: !done };
}
const L = (() => { const v = [-0.75, 0.55, 0.45], n = Math.hypot(...v); return v.map((c) => c / n); })();
function rot3([x, y, z], [a, b, c]) {
  let t = y * Math.cos(a) - z * Math.sin(a); z = y * Math.sin(a) + z * Math.cos(a); y = t;
  t = x * Math.cos(b) + z * Math.sin(b); z = -x * Math.sin(b) + z * Math.cos(b); x = t;
  t = x * Math.cos(c) - y * Math.sin(c); y = x * Math.sin(c) + y * Math.cos(c); x = t;
  return [x, y, z];
}
const tone = (rgb, k) => `rgb(${rgb.map((v) => clamp(v * (0.62 + 0.55 * k) + Math.max(0, k - 0.8) * 190, 0, 255) | 0).join(',')})`;
function box(g, c, rot, [sx, sy, sz], rgb) {
  const V = [];
  for (let i = 0; i < 8; i++) { const v = rot3([(i & 1 ? 1 : -1) * sx, (i & 2 ? 1 : -1) * sy, (i & 4 ? 1 : -1) * sz], rot); V.push(P([c[0] + v[0], c[1] + v[1], c[2] + v[2]])); }
  const F = [[[0, 2, 6, 4], [-1, 0, 0]], [[1, 5, 7, 3], [1, 0, 0]], [[0, 4, 5, 1], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[0, 1, 3, 2], [0, 0, -1]], [[4, 6, 7, 5], [0, 0, 1]]];
  for (const f of F.map(([ix, n]) => ({ ix, n: rot3(n, rot), z: ix.reduce((s, i) => s + V[i][3], 0) })).sort((a, b) => a.z - b.z).slice(3)) {
    const lam = clamp(f.n[0] * L[0] + f.n[1] * L[1] + f.n[2] * L[2] + 0.35, 0, 1.15), col = tone(rgb, lam);
    g.beginPath(); f.ix.forEach((i, k) => (k ? g.lineTo(V[i][0], V[i][1]) : g.moveTo(V[i][0], V[i][1]))); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = col; g.lineJoin = 'round'; g.lineWidth = V[0][2] * Math.min(sx, sy, sz) * 0.7; g.stroke();
  }
}
function ball(g, x, y, r, c0, c1, c2) { const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.05); gr.addColorStop(0, c0); gr.addColorStop(0.35, c1); gr.addColorStop(1, c2); g.fillStyle = gr; ell(g, x, y, r, r); }
function food(g, p, st) {
  const [x, y, k] = P(st.pos), rot = st.rot, face = Math.cos(rot[0]), flip = Math.sign(face || 1) * Math.max(0.35, Math.abs(face));
  if (p.kind === 'red') box(g, st.pos, rot, [0.07, 0.018, 0.058], [232, 44, 36]);
  else if (p.kind === 'green') box(g, st.pos, rot, [0.072, 0.018, 0.055], [56, 156, 44]);
  else if (p.kind === 'carrot') box(g, st.pos, rot, [0.04, 0.04, 0.04], [255, 128, 20]);
  else if (p.kind === 'corn') box(g, st.pos, rot, [0.022, 0.028, 0.02], [255, 204, 30]);
  else if (p.kind === 'pea') ball(g, x, y, k * 0.031, '#eaffb0', '#7cc62e', '#2f6e14');
  else if (p.kind === 'onion') {
    g.save(); g.translate(x, y); g.rotate(rot[2]); g.scale(1, flip);
    g.lineWidth = k * 0.022; g.strokeStyle = p.h(20) > 0.5 ? '#3f9a2c' : '#8cc63c'; g.beginPath(); g.ellipse(0, 0, k * 0.042, k * 0.042, 0, 0, TAU); g.stroke();
    g.lineWidth = k * 0.008; g.strokeStyle = '#e6ffc0'; g.beginPath(); g.ellipse(0, -k * 0.004, k * 0.04, k * 0.04, 0, 3.4, 5.6); g.stroke(); g.restore();
  } else if (p.kind === 'egg') {
    g.save(); g.translate(x, y); g.rotate(rot[2]); g.scale(1, 0.55 + Math.abs(face) * 0.45);
    for (let i = 0; i < 6; i++) ball(g, (p.h(30 + i) - 0.5) * k * 0.13, (p.h(40 + i) - 0.5) * k * 0.08, k * (0.032 + p.h(50 + i) * 0.022), '#fffbe0', '#ffd93c', '#e29d10');
    g.restore();
  } else if (p.kind === 'shroom') {
    g.save(); g.translate(x, y); g.rotate(rot[2]); g.scale(1, flip);
    g.fillStyle = '#6b4630'; g.beginPath(); g.arc(0, 0, k * 0.085, Math.PI, TAU); g.quadraticCurveTo(0, k * 0.03, -k * 0.085, 0); g.fill(); g.fillStyle = '#e8d3b0'; g.beginPath(); g.arc(0, -k * 0.004, k * 0.064, Math.PI, TAU); g.quadraticCurveTo(0, k * 0.02, -k * 0.064, 0); g.fill(); g.fillRect(-k * 0.022, -k * 0.008, k * 0.044, k * 0.062); g.restore();
  } else {                                                   // 虾仁：一节节弯过来，带尾巴
    g.save(); g.translate(x, y); g.rotate(rot[2]); g.scale(1, flip); const R = k * 0.092;
    for (let i = 0; i <= 13; i++) { const a = -0.5 + (i / 13) * 4.3, rr = k * lerp(0.062, 0.022, i / 13); ball(g, Math.cos(a) * R, Math.sin(a) * R, rr, '#fff0e2', '#ff8a52', '#d93f16'); }
    for (let i = 2; i <= 12; i += 2) { const a = -0.5 + (i / 13) * 4.3, rr = k * lerp(0.062, 0.022, i / 13) * 0.82; line(g, [[Math.cos(a) * (R - rr), Math.sin(a) * (R - rr)], [Math.cos(a + 0.08) * (R + rr), Math.sin(a + 0.08) * (R + rr)]], k * 0.009, 'rgba(255,236,218,0.85)'); }
    const a = 3.8, tx = Math.cos(a) * R, ty = Math.sin(a) * R; for (const d of [-0.55, 0, 0.55]) poly(g, [[tx, ty], [tx + Math.cos(a + 1.7 + d) * k * 0.085, ty + Math.sin(a + 1.7 + d) * k * 0.085], [tx + Math.cos(a + 1.7 + d + 0.35) * k * 0.055, ty + Math.sin(a + 1.7 + d + 0.35) * k * 0.055]], '#ff5a24');
    g.restore();
  }
}
// ── 火 ──
function tongue(g, x, y, w, h, lean, color, seed, s) {
  const N = 14, L_ = [], R_ = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, wob = noise(u * 3.2 - s * 9 + seed, seed, 4) * w * 1.5 * u, half = w * Math.pow(1 - u, 0.8) * (1 + 0.45 * Math.sin(u * Math.PI)) * (1 + noise(u * 6 - s * 14, seed, 9) * 0.5 * u);
    const cx = x + lean * u * u + wob, cy = y - h * u;
    L_.push([cx - half, cy]); R_.push([cx + half, cy]);
  }
  g.fillStyle = color; g.beginPath(); [...L_, ...R_.reverse()].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.quadraticCurveTo(x, y + w * 0.7, L_[0][0], L_[0][1]); g.fill();
}
function fire(g, s, back) {
  const flare = seg(s, 0.9, 1.3, ease.arrive) * (1 - seg(s, 1.6, 2.2));
  const f = A.fire.getContext('2d'), core = [];
  f.clearRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU, z = Math.sin(a) * 0.62; if (back ? z > 0 : z <= 0) continue;
    const [x, y, k] = P([Math.cos(a) * 0.68, -0.74, z]);
    const n = noise(s * 7 + i * 3.1, i, 2), n2 = noise(s * 11, i * 1.7, 5);
    const hh = k * (0.25 + n * 0.11 + (back ? flare * (0.55 + Math.abs(Math.cos(a)) * 0.85 + n2 * 0.45) : flare * 0.1)), ww = k * (0.06 + (back ? flare * 0.045 : 0));
    const lean = (Math.cos(a) * 0.14 + n2 * 0.12) * k * (back ? 1 + flare * 1.3 : 1);
    tongue(f, x, y, ww, hh, lean, 'rgba(255,82,12,0.86)', i, s); tongue(f, x, y, ww * 0.6, hh * 0.66, lean * 0.6, 'rgba(255,170,24,0.95)', i + 50, s);
    core.push([x, y, ww, hh, lean, i]);
    if (back && flare > 0.3 && i % 3 === 0) { f.fillStyle = `rgba(255,140,30,${flare * 0.9})`; tongue(f, x + lean * 1.3 + n * 46, y - hh - 30 - n2 * 70, ww * 0.3, k * 0.13, lean * 0.2, f.fillStyle, i + 99, s); }
  }
  g.save(); g.filter = 'blur(16px)'; g.globalAlpha = 0.55; g.drawImage(A.fire, 0, 0); g.filter = 'blur(3px)'; g.globalAlpha = 1; g.drawImage(A.fire, 0, 0); g.restore();
  for (const [x, y, ww, hh, lean, i] of core) { tongue(g, x, y, ww * 0.34, hh * 0.36, lean * 0.3, 'rgba(255,236,150,0.85)', i + 20, s); tongue(g, x, y, ww * 0.3, hh * 0.2, lean * 0.2, 'rgba(80,165,255,0.95)', i + 70, s); }
}
function wokDraw(g, s, part) {
  const w = wok(s), rim = [], bot = [];
  for (let i = 0; i <= 72; i++) { const a = (i / 72) * TAU; rim.push(P(inWok(w, [Math.cos(a), 0, Math.sin(a)]))); }
  const path = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const [mx, my, mk] = P(inWok(w, [0, 0, 0]));
  if (part === 'in') {
    path(rim); const gr = g.createRadialGradient(mx + mk * 0.15, my + mk * 0.08, mk * 0.05, mx, my, mk * 1.05); gr.addColorStop(0, '#4a3a30'); gr.addColorStop(0.55, '#26211f'); gr.addColorStop(0.9, '#3b3c42'); gr.addColorStop(1, '#14141a'); g.fillStyle = gr; g.fill();
    g.save(); path(rim); g.clip(); g.strokeStyle = 'rgba(190,214,240,0.55)'; g.lineWidth = mk * 0.035; g.beginPath(); g.ellipse(mx - mk * 0.02, my, mk * 0.86, mk * 0.3, 0, 2.5, 4.3); g.stroke(); g.strokeStyle = 'rgba(255,170,80,0.3)'; g.beginPath(); g.ellipse(mx, my + mk * 0.02, mk * 0.83, mk * 0.29, 0, -0.5, 0.9); g.stroke(); g.restore();
  } else {
    // 朝前的锅身
    for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI; rim; bot.push(P(inWok(w, [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0]))); }
    const low = []; for (let i = 36; i >= 0; i--) { const u = i / 36, x = Math.cos(u * Math.PI); low.push(P(inWok(w, [x * 0.995, bowlY(Math.abs(x)) * 1.22 - 0.02, Math.sin(u * Math.PI) * 0.55]))); }
    g.beginPath(); [...bot, ...low].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
    const gr = g.createLinearGradient(mx - mk, my, mx + mk, my + mk * 0.5); gr.addColorStop(0, '#6d7482'); gr.addColorStop(0.2, '#2e3038'); gr.addColorStop(0.7, '#17171d'); gr.addColorStop(1, '#4a2a18'); g.fillStyle = gr; g.fill();
    line(g, low.slice(5, 32).map((p) => [p[0], p[1] - mk * 0.02]), mk * 0.018, 'rgba(255,146,50,0.6)');
    line(g, bot.map((p) => [p[0], p[1]]), mk * 0.045, '#20222a'); line(g, bot.map((p) => [p[0], p[1] - mk * 0.012]), mk * 0.012, '#aab4c4');
  }
}
// 长柄和掌勺的手
function handle(g, s) {
  const w = wok(s), a = P(inWok(w, [0.96, -0.02, 0.18])), b = P(inWok(w, [1.62, 0.1, 0.34])), c = P(inWok(w, [2.02, 0.17, 0.46]));
  line(g, [[a[0], a[1]], [b[0], b[1]]], 34, '#24262e'); line(g, [[a[0], a[1] - 9], [b[0], b[1] - 9]], 7, '#8f99aa');
  line(g, [[b[0], b[1]], [c[0], c[1]]], 66, '#9a5a2c'); line(g, [[b[0], b[1] - 17], [c[0], c[1] - 17]], 13, '#cf8c4e');
  const hx = lerp(b[0], c[0], 0.55), hy = lerp(b[1], c[1], 0.55);
  line(g, [[hx + 70, hy + 46], [2100, hy + 250 - w.y * 120]], 130, '#e9a97d'); line(g, [[hx + 72, hy + 18], [2100, hy + 205 - w.y * 120]], 30, '#f6c49c');
  line(g, [[hx + 215, hy + 105 - w.y * 40], [2150, hy + 270 - w.y * 120]], 178, '#f4f6f8'); line(g, [[hx + 205, hy + 90 - w.y * 40], [hx + 250, hy + 170 - w.y * 40]], 34, '#dfe4ea');
  g.fillStyle = '#eeb086'; ell(g, hx + 36, hy + 18, 76, 62, 0.2);
  for (let i = 0; i < 4; i++) { const x = hx - 36 + i * 36, y = hy - 16 + i * 7; line(g, [[x, y - 14], [x - 10, y + 44]], 33, '#f6c49c'); line(g, [[x - 9, y + 40], [x + 2, y + 62]], 29, '#e9a97d'); line(g, [[x + 15, y - 6], [x + 6, y + 44]], 3, 'rgba(150,80,50,0.35)'); }
  line(g, [[hx + 78, hy + 4], [hx + 14, hy - 40]], 38, '#f6c49c'); g.fillStyle = '#fbe0d0'; ell(g, hx + 8, hy - 45, 13, 10, -0.6);
}
// ── 厨房背景 ──
function makeBack() {
  const c = cv(2200, 1240), g = c.getContext('2d'); g.translate(140, 80);
  g.fillStyle = '#d5dde2'; g.fillRect(-140, -80, 2200, 1240);
  for (let y = -80; y < 850; y += 118) for (let x = -140; x < 2060; x += 196) {
    const off = ((y + 80) / 118) % 2 ? 98 : 0, px = x + off, v = hash(x, y) * 9, gr = g.createLinearGradient(px, y, px + 190, y + 112);
    gr.addColorStop(0, `rgb(${255 - v},${255 - v},${252 - v})`); gr.addColorStop(1, `rgb(${229 - v},${235 - v},${238 - v})`); g.fillStyle = gr; g.beginPath(); g.roundRect(px + 3, y + 3, 190, 112, 9); g.fill();
    line(g, [[px + 14, y + 10], [px + 176, y + 10]], 3, 'rgba(255,255,255,0.95)');
  }
  // 左边的窗和照进来的光
  g.fillStyle = '#b98a58'; g.fillRect(-60, 30, 330, 520); const sky = g.createLinearGradient(0, 50, 0, 520); sky.addColorStop(0, '#bfe6ff'); sky.addColorStop(1, '#f2fbe8'); g.fillStyle = sky; g.fillRect(-40, 52, 290, 476);
  for (let i = 0; i < 130; i++) { g.fillStyle = ['#8cc45a', '#6aa848', '#b4d870'][i % 3]; ell(g, -40 + hash(i, 1) * 290, 370 + hash(i, 2) * 150, 22, 13, hash(i, 3) * 3); }
  g.fillStyle = '#c9986a'; g.fillRect(96, 52, 14, 476); g.fillRect(-40, 270, 290, 14); g.fillStyle = '#a57446'; g.fillRect(-70, 540, 356, 24);
  // 搁板、瓶罐、挂钩上的勺铲
  g.fillStyle = '#c58c55'; g.fillRect(1360, 250, 640, 26); g.fillStyle = 'rgba(90,100,120,0.25)'; g.fillRect(1366, 276, 640, 22);
  [[1400, 150, '#d9452f'], [1515, 190, '#e8a526'], [1630, 130, '#5a8f3e'], [1745, 170, '#7a4a9c'], [1860, 140, '#2f7fb0']].forEach(([x, h, col]) => { g.fillStyle = 'rgba(214,236,244,0.9)'; g.beginPath(); g.roundRect(x, 250 - h, 88, h, 16); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(x + 8, 250 - h * 0.72, 72, h * 0.72 - 8, 10); g.fill(); g.fillStyle = '#8a6a4c'; g.fillRect(x + 12, 250 - h - 16, 64, 20); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x + 12, 250 - h + 12, 9, h - 30); });
  line(g, [[1390, 370], [1900, 370]], 10, '#8f9aa8');
  for (const [x, len, kind] of [[1450, 210, 0], [1570, 250, 1], [1690, 190, 2], [1810, 230, 0]]) { line(g, [[x, 372], [x, 372 + len]], 13, '#9aa5b4'); line(g, [[x - 4, 380], [x - 4, 372 + len - 10]], 3, '#eef2f7'); g.fillStyle = '#9aa5b4'; if (kind === 0) ell(g, x, 390 + len, 38, 30); else if (kind === 1) { g.beginPath(); g.roundRect(x - 34, 368 + len, 68, 72, 12); g.fill(); } else { g.strokeStyle = '#9aa5b4'; g.lineWidth = 6; for (const r of [14, 26]) { g.beginPath(); g.ellipse(x, 400 + len, r, 36, 0, 0, TAU); g.stroke(); } } }
  // 台面和灶台
  g.fillStyle = '#b9824e'; g.fillRect(-140, 850, 2200, 40); g.fillStyle = '#e0ad76'; g.fillRect(-140, 850, 2200, 8);
  const st = g.createLinearGradient(0, 890, 0, 1160); st.addColorStop(0, '#f2eee6'); st.addColorStop(1, '#c9c3b8'); g.fillStyle = st; g.fillRect(-140, 890, 2200, 270);
  const out = cv(2200, 1240), o = out.getContext('2d'); o.filter = 'blur(2.5px)'; o.drawImage(c, 0, 0);
  const sun = o.createLinearGradient(100, 0, 1500, 900); sun.addColorStop(0, 'rgba(255,238,190,0.55)'); sun.addColorStop(0.5, 'rgba(255,238,190,0.08)'); sun.addColorStop(1, 'rgba(60,80,120,0.16)'); o.filter = 'none'; o.fillStyle = sun; o.fillRect(0, 0, 2200, 1240);
  return out;
}
function stove(g) {
  const [x, y, k] = P([0, -0.8, 0]);
  g.fillStyle = 'rgba(40,30,30,0.28)'; ell(g, x + 40, y + 60, k * 1.25, k * 0.42);
  g.fillStyle = '#c3cad3'; ell(g, x, y + 26, k * 1.12, k * 0.38); g.fillStyle = '#eef1f5'; ell(g, x, y + 12, k * 1.08, k * 0.35); g.fillStyle = '#2b2d34'; ell(g, x, y + 8, k * 0.86, k * 0.27); g.fillStyle = '#50545e'; ell(g, x, y, k * 0.5, k * 0.16); g.fillStyle = '#1b1c22'; ell(g, x, y - 6, k * 0.34, k * 0.1);
}
function grate(g) { for (const a of [0.5, 1.57, 2.65]) { const p0 = P([Math.cos(a) * 0.93, -0.76, Math.sin(a) * 0.62]), p1 = P([Math.cos(a) * 0.45, -0.56, Math.sin(a) * 0.32]); line(g, [[p0[0], p0[1] + 20], [p0[0], p0[1] - 30], [p1[0], p1[1]]], 22, '#202127'); line(g, [[p0[0] - 5, p0[1] - 30], [p1[0] - 5, p1[1] - 8]], 5, '#7a7f8c'); } }
function drops(g, s) {                                        // 油星和酱汁，跟菜一起停住
  for (let i = 0; i < 90; i++) {
    const t0 = LAUNCH + hash(i, 81) * 0.14, τ = s - t0; if (τ < 0) continue;
    const vx = (hash(i, 82) - 0.55) * 2.4, vz = (hash(i, 83) - 0.6) * 1.4, vy = 3.0 + hash(i, 84) * 4.4, y = -0.15 + vy * τ - 0.5 * G_ * τ * τ; if (y < -0.3) continue;
    const [x, sy, k] = P([(hash(i, 85) - 0.5) * 1.2 + vx * τ, y, -0.2 + vz * τ]), r = k * (0.006 + hash(i, 86) ** 3 * 0.02);
    g.fillStyle = i % 3 ? 'rgba(228,140,20,0.92)' : 'rgba(150,62,14,0.9)'; ell(g, x, sy, r, r * 1.15); g.fillStyle = 'rgba(255,255,240,0.9)'; ell(g, x - r * 0.3, sy - r * 0.35, r * 0.34, r * 0.28);
  }
}
function steam(g, s) {
  for (let i = 0; i < 9; i++) { const u = (s * 0.55 + hash(i, 91)) % 1, [x, y, k] = P([(hash(i, 92) - 0.5) * 1.5 + Math.sin(s * 2 + i) * 0.08, 0.05 + u * 1.2, -0.3]); const r = k * (0.1 + u * 0.22), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${0.2 * Math.sin(u * Math.PI)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
}
function label(g, t) {
  const u = seg(t, TF + 0.1, TF + 0.34, ease.arrive) * (1 - seg(t, TF + HOLD - 0.24, TF + HOLD - 0.02, ease.leave)); if (u <= 0) return;
  const x = 1525, y = 560;
  g.save(); line(g, [[x - 165, y + 30], [x - 165 - 150 * u, y + 30 + 70 * u]], 7, '#c62a1e'); g.fillStyle = '#c62a1e'; ell(g, x - 165 - 150 * u, y + 30 + 70 * u, 13 * u, 13 * u);
  g.beginPath(); g.rect(x - 175, y - 140, 410 * u, 210); g.clip();
  g.shadowColor = 'rgba(40,20,10,0.3)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillStyle = '#c62a1e'; g.beginPath(); g.roundRect(x - 170, y - 108, 370, 168, 16); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = '#ffd9a0'; g.lineWidth = 4; g.strokeRect(x - 156, y - 94, 342, 140);
  text(g, '颠勺', x + 15, y + 18, { size: 118, weight: 900, fill: '#fff8ec', align: 'center', role: 'title' });
  g.restore();
}
let A;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个场景',
  shots: [{ id: 'A', from: 0, to: DUR, what: '翻炒、一兜、菜飞到顶定住、出名、落回锅里', view: '主角', hero: '飞起来的菜', cam: '定格时绕半步', why: '让人看清颠勺最高处', carry: '定格前后同一帧画面' }],
  events: [{ t: LAUNCH, what: '兜起' }, { t: TF, what: '定格' }, { t: TF + 0.1, what: '出字' }, { t: TF + HOLD, what: '解冻' }, { t: 3.05, what: '落锅' }],
  audio: null,
  async load() { A = { back: makeBack(), fire: cv(W, H) }; },
  shutter: (t) => ((t > 0.7 && t < TF - 0.05) || (t > TF + HOLD && t < 3.3) ? 10 : 2),
  draw(ctx, t) {
    const s = src(t);
    const orbit = t > TF && t < TF + HOLD ? seg(t, TF, TF + HOLD) : 0;
    YAW = Math.sin(orbit * Math.PI) * 0.2; ZOOM = 1 + Math.sin(orbit * Math.PI) * 0.04;
    // 定格时背景退一步：变淡变灰，菜跳出来
    const dim = seg(t, TF, TF + 0.2, ease.arrive) * (1 - seg(t, TF + HOLD - 0.2, TF + HOLD));
    ctx.save(); ctx.translate(960, 540); ctx.scale(ZOOM, ZOOM); ctx.translate(-960 + YAW * 190, -540); ctx.drawImage(A.back, -140, -80); ctx.restore();
    if (dim > 0) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = dim * 0.85; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = `rgba(40,56,86,${dim * 0.2})`; ctx.fillRect(0, 0, W, H); }
    stove(ctx);
    fire(ctx, s, true);
    wokDraw(ctx, s, 'in');
    const all = PIECES.map((p) => ({ p, st: piece(p, s) }));
    all.forEach((o) => (o.z = P(o.st.pos)[3]));
    all.sort((a, b) => a.z - b.z);
    const w = wok(s), rimPath = () => { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = Math.PI + (i / 60) * Math.PI, q = P(inWok(w, [Math.cos(a), 0, Math.sin(a)])); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } const r = P(inWok(w, [1, 0, 0])), l = P(inWok(w, [-1, 0, 0])); ctx.lineTo(r[0], r[1]); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI, q = P(inWok(w, [Math.cos(a), 0, Math.sin(a)])); ctx.lineTo(q[0], q[1]); } ctx.lineTo(l[0], l[1]); ctx.closePath(); };
    const low = (o) => o.st.pos[1] - w.y < 0.12;
    ctx.save(); rimPath(); ctx.clip(); for (const o of all) if (low(o)) food(ctx, o.p, o.st); ctx.restore();
    wokDraw(ctx, s, 'front');
    grate(ctx);
    fire(ctx, s, false);
    handle(ctx, s);
    steam(ctx, s);
    drops(ctx, s);
    for (const o of all) if (!low(o)) food(ctx, o.p, o.st);
    label(ctx, t);
    // 按下快门那一下
    const flash = t >= TF && t < TF + 0.16 ? 1 - (t - TF) / 0.16 : 0; if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.4})`; ctx.fillRect(0, 0, W, H); }
  },
};
