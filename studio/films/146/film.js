// 146 波形与示波：屏上每一根线都是从正在播放的声音里取的。XY 模式下左声道管横、右声道管纵，画出一条金鱼。
import { seg, ease, clamp, lerp, hash, noise, spring, layer, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.4, SR = 48000;
const C = [640, 556], R = 390;                            // 圆屏
const WAVE = [{ y: 342, k: 0 }, { y: 632, k: 1 }];        // 两个小屏
const WX = 1200, WW = 600, WH = 196;
const FONT = '"HarmonyOS Sans SC","Microsoft YaHei"';

let L, Rr;                                                // 声音样本
async function loadWav() {
  const b = await (await fetch('/film/assets/sound.wav')).arrayBuffer(), v = new DataView(b);
  const n = (b.byteLength - 44) / 4; L = new Float32Array(n); Rr = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = v.getInt16(44 + i * 4, true) / 32768; Rr[i] = v.getInt16(46 + i * 4, true) / 32768; }
}

// ── 木头机箱和桌面（只画一次） ─
function grain(g, x, y, w, h, base, seed) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < h * 0.9; i++) {
    const yy = y + hash(i, seed) * h, a = 0.05 + hash(i, seed, 2) * 0.2;
    g.strokeStyle = hash(i, seed, 3) > 0.45 ? `rgba(24,8,2,${a})` : `rgba(196,120,60,${a * 0.6})`;
    g.lineWidth = 0.6 + hash(i, seed, 4) * 3.4; g.beginPath();
    for (let xx = x - 20; xx <= x + w + 20; xx += 24) g.lineTo(xx, yy + noise(xx / 260, yy / 90, seed) * 22 + noise(xx / 60, yy / 30, seed + 1) * 3);
    g.stroke();
  }
}
const brass = (g, x0, y0, x1, y1) => { const lg = g.createLinearGradient(x0, y0, x1, y1); for (const [s, c] of [[0, '#fff0c0'], [0.18, '#d6a84e'], [0.42, '#6e4a18'], [0.62, '#e8c372'], [0.82, '#8a6226'], [1, '#3e280c']]) lg.addColorStop(s, c); return lg; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const room = () => layer('room', W, H, (g) => {
  const wall = g.createRadialGradient(140, 200, 50, 500, 400, 1900);
  wall.addColorStop(0, '#5a3b26'); wall.addColorStop(0.35, '#241a1a'); wall.addColorStop(1, '#0b0a10');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // 桌面
  grain(g, 0, 970, W, 110, '#3a1f10', 71);
  const dk = g.createLinearGradient(0, 970, W, 970); dk.addColorStop(0, 'rgba(255,170,80,.18)'); dk.addColorStop(0.4, 'rgba(0,0,0,.1)'); dk.addColorStop(1, 'rgba(0,0,0,.65)');
  g.fillStyle = dk; g.fillRect(0, 970, W, 110);
  // 机箱
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 60; g.shadowOffsetX = 34; g.shadowOffsetY = 24; rr(g, 150, 136, 1720, 862, 46); g.fillStyle = '#4a2412'; g.fill(); g.restore();
  g.save(); rr(g, 150, 136, 1720, 862, 46); g.clip(); grain(g, 150, 136, 1720, 862, '#5a2d16', 5);
  const sh = g.createLinearGradient(150, 136, 1870, 998); sh.addColorStop(0, 'rgba(255,190,110,.26)'); sh.addColorStop(0.35, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = sh; g.fillRect(150, 136, 1720, 862); g.restore();
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,205,140,.5)'; rr(g, 153, 139, 1714, 856, 44); g.stroke();
  // 面板
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; rr(g, 190, 148, 1640, 816, 28); g.fillStyle = '#1a1715'; g.fill(); g.restore();
  const pn = g.createLinearGradient(190, 148, 1830, 964); pn.addColorStop(0, '#34302a'); pn.addColorStop(0.5, '#1d1b19'); pn.addColorStop(1, '#141312');
  rr(g, 194, 152, 1632, 808, 25); g.fillStyle = pn; g.fill();
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(255,235,200,${hash(i, 9) * 0.05})`; g.fillRect(194 + hash(i, 10) * 1632, 152 + hash(i, 11) * 808, 2, 2); }
  // 圆屏的铜圈
  g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 34; g.shadowOffsetX = 14; g.shadowOffsetY = 14; g.beginPath(); g.arc(C[0], C[1], R + 36, 0, 7); g.fillStyle = '#6e4a18'; g.fill(); g.restore();
  g.beginPath(); g.arc(C[0], C[1], R + 36, 0, 7); g.fillStyle = brass(g, C[0] - R, C[1] - R, C[0] + R, C[1] + R); g.fill();
  g.beginPath(); g.arc(C[0], C[1], R + 10, 0, 7); g.fillStyle = brass(g, C[0] + R, C[1] + R, C[0] - R, C[1] - R); g.fill();
  g.beginPath(); g.arc(C[0], C[1], R, 0, 7); const scr = g.createRadialGradient(C[0] - 90, C[1] - 110, 20, C[0], C[1], R); scr.addColorStop(0, '#123a2a'); scr.addColorStop(0.7, '#08231a'); scr.addColorStop(1, '#03100c'); g.fillStyle = scr; g.fill();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; const x = C[0] + Math.cos(a) * (R + 23), y = C[1] + Math.sin(a) * (R + 23); g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = brass(g, x - 8, y - 8, x + 8, y + 8); g.fill(); g.strokeStyle = '#3a2608'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.stroke(); }
  // 小屏
  for (const w of WAVE) {
    rr(g, WX - 14, w.y - WH / 2 - 14, WW + 28, WH + 28, 24); g.fillStyle = brass(g, WX, w.y - WH / 2, WX + WW, w.y + WH / 2); g.fill();
    rr(g, WX, w.y - WH / 2, WW, WH, 14); g.fillStyle = '#140d04'; g.fill();
    g.strokeStyle = 'rgba(255,180,70,.16)'; g.lineWidth = 2;
    for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(WX + (i * WW) / 10, w.y - WH / 2 + 6); g.lineTo(WX + (i * WW) / 10, w.y + WH / 2 - 6); g.stroke(); }
    g.beginPath(); g.moveTo(WX + 8, w.y); g.lineTo(WX + WW - 8, w.y); g.stroke();
  }
  text(g, '左声道 → 管左右', WX, WAVE[0].y - WH / 2 - 34, { size: 42, weight: 700, family: FONT, fill: '#f2dcae' });
  text(g, '右声道 → 管上下', WX, WAVE[1].y - WH / 2 - 34, { size: 42, weight: 700, family: FONT, fill: '#f2dcae' });
  // 铜旋钮
  for (const [x, y, r, a] of [[1270, 862, 56, -0.6], [1450, 862, 56, 0.9], [1630, 862, 56, 0.2]]) {
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; g.shadowOffsetX = 9; g.shadowOffsetY = 9; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#6e4a18'; g.fill(); g.restore();
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = brass(g, x - r, y - r, x + r, y + r); g.fill();
    g.strokeStyle = 'rgba(40,24,4,.55)'; g.lineWidth = 3; for (let i = 0; i < 36; i++) { const q = (i / 36) * 6.283; g.beginPath(); g.moveTo(x + Math.cos(q) * r * 0.82, y + Math.sin(q) * r * 0.82); g.lineTo(x + Math.cos(q) * r * 0.99, y + Math.sin(q) * r * 0.99); g.stroke(); }
    g.beginPath(); g.arc(x, y, r * 0.72, 0, 7); g.fillStyle = brass(g, x + r, y + r, x - r, y - r); g.fill();
    g.strokeStyle = '#1a1004'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.sin(a) * r * 0.2, y - Math.cos(a) * r * 0.2); g.lineTo(x + Math.sin(a) * r * 0.62, y - Math.cos(a) * r * 0.62); g.stroke();
  }
  // 台灯的暖光从左上打过来
  g.globalCompositeOperation = 'lighter';
  const lamp = g.createRadialGradient(20, 60, 0, 20, 60, 900); lamp.addColorStop(0, 'rgba(255,170,80,.34)'); lamp.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = lamp; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
});

// 电子管：玻璃、灯丝、底座，跟着音量亮
function tube(ctx, x, y, lvl) {
  const glow = 0.45 + lvl * 1.1;
  ctx.save();
  ctx.fillStyle = brass(ctx, x - 40, y, x + 40, y); rr(ctx, x - 38, y - 6, 76, 44, 8); ctx.fill();
  const hg = ctx.createRadialGradient(x, y - 70, 4, x, y - 70, 120); hg.addColorStop(0, `rgba(255,140,40,${0.45 * glow})`); hg.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hg; ctx.fillRect(x - 120, y - 190, 240, 240); ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(190,200,210,.7)'; ctx.lineWidth = 3; for (const d of [-14, 14]) { ctx.beginPath(); ctx.moveTo(x + d, y - 6); ctx.lineTo(x + d, y - 100); ctx.stroke(); }
  ctx.strokeStyle = `rgba(255,${170 + 60 * lvl},90,${clamp(glow)})`; ctx.lineWidth = 4; ctx.shadowColor = '#ff8a20'; ctx.shadowBlur = 24; ctx.beginPath(); for (let i = 0; i <= 12; i++) ctx.lineTo(x - 14 + (i * 28) / 12, y - 100 + (i % 2 ? 26 : 8)); ctx.stroke(); ctx.shadowBlur = 0;
  const gl = ctx.createLinearGradient(x - 36, 0, x + 36, 0); gl.addColorStop(0, 'rgba(210,230,255,.34)'); gl.addColorStop(0.25, 'rgba(210,230,255,.05)'); gl.addColorStop(0.8, 'rgba(210,230,255,.03)'); gl.addColorStop(1, 'rgba(210,230,255,.22)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(x - 34, y - 6); ctx.lineTo(x - 34, y - 112); ctx.bezierCurveTo(x - 34, y - 160, x + 34, y - 160, x + 34, y - 112); ctx.lineTo(x + 34, y - 6); ctx.fill();
  ctx.strokeStyle = 'rgba(230,240,255,.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, x - 25, y - 118, 6, 80, 3); ctx.fill();
  ctx.restore();
}

// ── 电子束：按样本连线，走得快的地方淡，走得慢的地方亮；余辉逐渐暗下去 ─
let BEAM, BG;
function beam(t) {
  const g = BG; g.clearRect(0, 0, R * 2, R * 2);
  g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  const now = Math.floor(t * SR), span = Math.floor(SR * 0.085), S = R * 1.76;
  const P = (i) => [R + L[i] * S, R - Rr[i] * S];
  let prev = P(Math.max(0, now - span));
  for (let i = Math.max(1, now - span + 1); i <= now && i < L.length; i++) {
    const p = P(i), age = (now - i) / span, d = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const a = Math.pow(1 - age, 2.2) * clamp(5.5 / (d + 4), 0.07, 0.9);
    g.strokeStyle = `rgba(110,255,160,${a.toFixed(3)})`; g.lineWidth = 3.6;
    g.beginPath(); g.moveTo(...prev); g.lineTo(...p); g.stroke();
    prev = p;
  }
  if (now < L.length && L[now] === 0 && Rr[now] === 0) {   // 没声音：光点停在正中
    const rg = g.createRadialGradient(R, R, 0, R, R, 24); rg.addColorStop(0, 'rgba(230,255,235,1)'); rg.addColorStop(0.3, 'rgba(110,255,160,.8)'); rg.addColorStop(1, 'rgba(110,255,160,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(R, R, 24, 0, 7); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

// 小屏：20 毫秒窗口，从上升过零点起画（触发），画面才停得住
const WIN = Math.round(SR * 0.02);
function trigger(data, now) {
  for (let i = now - WIN; i > now - WIN - 2400 && i > 0; i--) if (data[i - 1] < 0 && data[i] >= 0) return i;
  return Math.max(0, now - WIN);
}
function wave(ctx, data, y, now) {
  const s = trigger(data, now);
  ctx.save(); rr(ctx, WX, y - WH / 2, WW, WH, 14); ctx.clip();
  const path = () => { ctx.beginPath(); for (let i = 0; i <= WIN; i += 2) ctx.lineTo(WX + (i / WIN) * WW, y - (data[s + i] || 0) * WH * 0.86); };
  ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter';
  for (const [w, a] of [[18, 0.1], [9, 0.22], [4, 1]]) { path(); ctx.strokeStyle = `rgba(255,184,70,${a})`; ctx.lineWidth = w; ctx.stroke(); }
  ctx.restore();
}

const level = (now) => { let s = 0, n = 0; for (let i = Math.max(0, now - 960); i < now && i < L.length; i += 4) { s += L[i] * L[i] + Rr[i] * Rr[i]; n++; } return n ? clamp(Math.sqrt(s / n) * 2.2) : 0; };

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  audio: { voice: 'assets/sound.wav' },
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '四个音依次响起，金鱼被声音画出来、掉头、上蹿、游回', cam: '固定机位', why: '看清屏上形状和小屏波形随音高变化', hero: '铜圈圆屏里的绿色金鱼', view: '正面' }],
  events: [{ t: 0.36, what: '第一个音' }, { t: 1.8, what: '掉头' }, { t: 3.2, what: '上蹿' }, { t: 4.46, what: '游回' }],
  async load() { await loadWav(); BEAM = document.createElement('canvas'); BEAM.width = BEAM.height = R * 2; BG = BEAM.getContext('2d'); },
  draw(ctx, t) {
    ctx.drawImage(room(), 0, 0);
    const now = Math.floor(t * SR), lvl = level(now);
    // 圆屏
    beam(t);
    ctx.save(); ctx.beginPath(); ctx.arc(C[0], C[1], R, 0, 7); ctx.clip();
    ctx.strokeStyle = 'rgba(130,255,190,.16)'; ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i++) { const d = (i * R) / 4.5; ctx.beginPath(); ctx.moveTo(C[0] + d, C[1] - R); ctx.lineTo(C[0] + d, C[1] + R); ctx.moveTo(C[0] - R, C[1] + d); ctx.lineTo(C[0] + R, C[1] + d); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter';
    ctx.filter = 'blur(16px)'; ctx.drawImage(BEAM, C[0] - R, C[1] - R); ctx.filter = 'blur(5px)'; ctx.drawImage(BEAM, C[0] - R, C[1] - R); ctx.filter = 'none'; ctx.drawImage(BEAM, C[0] - R, C[1] - R);
    const gl = ctx.createRadialGradient(C[0], C[1], R * 0.1, C[0], C[1], R); gl.addColorStop(0, `rgba(70,255,150,${0.04 + lvl * 0.1})`); gl.addColorStop(1, 'rgba(70,255,150,0)'); ctx.fillStyle = gl; ctx.fillRect(C[0] - R, C[1] - R, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
    // 玻璃反光
    const rf = ctx.createLinearGradient(C[0] - R, C[1] - R, C[0], C[1]); rf.addColorStop(0, 'rgba(255,214,160,.17)'); rf.addColorStop(1, 'rgba(255,214,160,0)');
    ctx.fillStyle = rf; ctx.beginPath(); ctx.ellipse(C[0] - R * 0.34, C[1] - R * 0.52, R * 0.56, R * 0.27, -0.6, 0, 7); ctx.fill();
    ctx.restore();
    for (const w of WAVE) wave(ctx, w.k ? Rr : L, w.y, now);
    // 屏光洒在面板上
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sp = ctx.createRadialGradient(C[0], C[1], R + 30, C[0], C[1], R + 240); sp.addColorStop(0, `rgba(60,230,130,${0.05 + lvl * 0.16})`); sp.addColorStop(1, 'rgba(60,230,130,0)');
    ctx.fillStyle = sp; ctx.beginPath(); ctx.arc(C[0], C[1], R + 240, 0, 7); ctx.arc(C[0], C[1], R + 36, Math.PI * 2, 0, true); ctx.fill(); ctx.restore();
    tube(ctx, 1765, 858, lvl);
    // 字幕
    ctx.save(); ctx.font = `700 46px ${FONT}`; const s = 'XY 模式：屏上的金鱼就是正在响的声音';
    const w = ctx.measureText(s).width + 56; ctx.fillStyle = 'rgba(8,8,10,.8)'; rr(ctx, 60, 34, w, 78, 39); ctx.fill();
    text(ctx, s, 88, 90, { size: 46, weight: 700, family: FONT, fill: '#fff' }); ctx.restore();
  },
};
