// 147 频谱灯阵：夜里水池的 30 股喷泉 = 30 个对数频段。低频琥珀、中频青、高频白；起得快，落得慢（约 0.15 秒）
import { seg, ease, clamp, lerp, hash, noise, fbm, layer, text } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.2, SR = 48000;
const NB = 30, FMIN = 60, FMAX = 8000;
const WATER = 712;                                        // 远处池沿
const FONT = '"HarmonyOS Sans SC","Microsoft YaHei"';
const GROUPS = [
  { name: '低频', range: '60–310 Hz', col: [255, 172, 40] },
  { name: '中频', range: '310–1600 Hz', col: [30, 232, 236] },
  { name: '高频', range: '1.6–8 kHz', col: [226, 238, 255] },
];
const group = (i) => GROUPS[Math.floor(i / 10)];
const nozzle = (i) => { const u = (i - 14.5) / 14.5; return { x: 960 + u * 850 + (Math.floor(i / 10) - 1) * 26, y: 842 - 46 * u * u, s: 1 - 0.14 * u * u }; };

// ── 分析：声音 → 30 个频段 → 包络（起 0.01 秒，落 0.15 秒） ─
const STEP = 0.01;
let ENV;
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
async function analyse() {
  const b = await (await fetch('/film/assets/sound.wav')).arrayBuffer(), v = new DataView(b);
  const n = (b.byteLength - 44) / 4, x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = (v.getInt16(44 + i * 4, true) + v.getInt16(46 + i * 4, true)) / 65536;
  const M = 2048, frames = Math.ceil(DUR / STEP) + 1;
  const edges = Array.from({ length: NB + 1 }, (_, i) => FMIN * (FMAX / FMIN) ** (i / NB));
  ENV = [];
  const prev = new Float32Array(NB);
  for (let f = 0; f < frames; f++) {
    const c = Math.round(f * STEP * SR), re = new Float64Array(M), im = new Float64Array(M);
    for (let k = 0; k < M; k++) { const i = c - M * 0.6 + k | 0; re[k] = (x[i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / M)); }
    fft(re, im);
    const mag = (hz) => { const p = (hz * M) / SR, i = Math.floor(p), u = p - i; return lerp(Math.hypot(re[i], im[i]), Math.hypot(re[i + 1], im[i + 1]), u); };
    const out = new Float32Array(NB);
    for (let i = 0; i < NB; i++) {
      let m = 0; for (let k = 0; k <= 6; k++) m = Math.max(m, mag(edges[i] * (edges[i + 1] / edges[i]) ** (k / 6)));
      const db = 20 * Math.log10((m / M) * 4 + 1e-9) + 3.2 * Math.log2(edges[i] / 200);    // 高频按每倍频程补一点
      const want = clamp((db + 44) / 33) ** 1.15;
      prev[i] = want > prev[i] ? lerp(prev[i], want, 0.42) : prev[i] * Math.exp(-STEP / 0.15);
      out[i] = prev[i];
    }
    ENV.push(out);
  }
}
const env = (i, t) => { const p = clamp(t / STEP, 0, ENV.length - 2), k = Math.floor(p); return lerp(ENV[k][i], ENV[k + 1][i], p - k); };

// ── 夜景底图：天、远处亮着拱窗的长廊、树影、石池沿 ─
const back = () => layer('back', W, H, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, WATER);
  sky.addColorStop(0, '#05102e'); sky.addColorStop(0.55, '#0d2560'); sky.addColorStop(1, '#2c5aa0');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // 树影
  g.fillStyle = '#07132c';
  for (let i = 0; i < 150; i++) { const x = hash(i, 1) * W, side = Math.abs(x - 960) > 520 ? 1 : 0.45; const r = (26 + hash(i, 2) * 52) * side; g.beginPath(); g.arc(x, 596 - hash(i, 3) * 70 * side, r, 0, 7); g.fill(); }
  g.fillRect(0, 590, W, WATER - 590);
  // 长廊
  g.fillStyle = '#132246'; g.fillRect(330, 508, 1260, 204);
  g.fillStyle = '#1b2d58'; g.fillRect(315, 494, 1290, 20); g.fillRect(790, 440, 340, 60);
  g.beginPath(); g.moveTo(775, 444); g.lineTo(960, 376); g.lineTo(1145, 444); g.fill();
  g.strokeStyle = 'rgba(150,185,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(775, 444); g.lineTo(960, 376); g.lineTo(1145, 444); g.stroke(); g.beginPath(); g.moveTo(315, 495); g.lineTo(1605, 495); g.stroke();
  for (let i = 0; i < 13; i++) {
    const x = 372 + i * 98;
    const lg = g.createLinearGradient(0, 540, 0, 690); lg.addColorStop(0, '#6a3f1c'); lg.addColorStop(1, '#c98a3c');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x, 692); g.lineTo(x, 566); g.arc(x + 28, 566, 28, Math.PI, 0); g.lineTo(x + 56, 692); g.fill();
    g.fillStyle = '#22366a'; g.fillRect(x - 22, 532, 12, 180);
  }
  // 远处池沿
  const st = g.createLinearGradient(0, WATER - 24, 0, WATER + 8); st.addColorStop(0, '#8a93b4'); st.addColorStop(0.3, '#4c5578'); st.addColorStop(1, '#1c2240');
  g.fillStyle = st; g.fillRect(0, WATER - 22, W, 30);
  // 水面
  const wt = g.createLinearGradient(0, WATER, 0, H); wt.addColorStop(0, '#0b1e4a'); wt.addColorStop(1, '#030a1e');
  g.fillStyle = wt; g.fillRect(0, WATER + 8, W, H - WATER - 8);
});
const rim = () => layer('rim', W, H, (g) => {                 // 近处的石池沿
  const top = 1000;
  const lg = g.createLinearGradient(0, top - 14, 0, H); lg.addColorStop(0, '#b9bfd8'); lg.addColorStop(0.12, '#7a819f'); lg.addColorStop(0.2, '#454c6c'); lg.addColorStop(1, '#22263c');
  g.fillStyle = lg; g.fillRect(0, top - 14, W, H - top + 14);
  for (let i = 0; i < 5200; i++) { g.fillStyle = hash(i, 5) > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.14)'; g.fillRect(hash(i, 6) * W, top - 8 + hash(i, 7) * 90, 3, 2); }
  g.strokeStyle = 'rgba(8,10,22,.6)'; g.lineWidth = 3; for (let x = 120; x < W; x += 330) { g.beginPath(); g.moveTo(x, top - 12); g.lineTo(x + (x - 960) * 0.05, H); g.stroke(); }
});

// ── 一股水柱 ─
function jet(g, i, t) {
  const e = env(i, t), n = nozzle(i), [r, gr, b] = group(i).col;
  const col = (a) => `rgba(${r},${gr},${b},${a})`;
  const h = (30 + e * 680) * n.s, w = (16 + e * 11) * n.s;
  g.globalCompositeOperation = 'lighter';
  // 灯光晕
  const glow = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, 70 + e * 130);
  glow.addColorStop(0, col(0.18 + e * 0.5)); glow.addColorStop(1, col(0));
  g.save(); g.translate(n.x, n.y); g.scale(1, 0.34); g.translate(-n.x, -n.y); g.fillStyle = glow; g.beginPath(); g.arc(n.x, n.y, 70 + e * 130, 0, 7); g.fill(); g.restore();
  // 柱身：三层，从喷口往上越来越散
  const top = n.y - h;
  for (const [wk, al] of [[2.3, 0.16], [1.25, 0.36], [0.45, 0.85]]) {
    const lg = g.createLinearGradient(0, n.y, 0, top);
    lg.addColorStop(0, col(al)); lg.addColorStop(0.75, col(al * 0.62)); lg.addColorStop(1, col(al * 0.2));
    g.fillStyle = lg; g.filter = wk > 2 ? "blur(9px)" : wk > 1 ? "blur(3px)" : "none"; g.beginPath();
    const M = 14, pts = [];
    for (let k = 0; k <= M; k++) { const u = k / M, y = n.y - h * u; pts.push([y, w * wk * (0.55 + 0.75 * u * u) * (1 + 0.28 * noise(u * 9 - t * 11, i * 3.1, 2)), 5 * u * noise(u * 4 - t * 6, i * 1.7, 4)]); }
    for (const [y, ww, dx] of pts) g.lineTo(n.x + dx - ww, y);
    g.quadraticCurveTo(n.x, top - w * wk * 1.6, n.x + pts[M][2] + pts[M][1], pts[M][0]);
    for (const [y, ww, dx] of [...pts].reverse()) g.lineTo(n.x + dx + ww, y);
    g.fill(); g.filter = 'none';
  }
  // 向上窜的水纹
  g.strokeStyle = col(0.75); g.lineCap = 'round';
  for (let k = 0; k < 16; k++) { const u = (hash(i, k) + t * (1.9 + hash(i, k, 2))) % 1, y = n.y - h * u, dx = (hash(i, k, 3) - 0.5) * w * 1.6 * (0.5 + u); g.lineWidth = 2.2; g.globalAlpha = (1 - u * 0.6) * (0.3 + e); g.beginPath(); g.moveTo(n.x + dx, y); g.lineTo(n.x + dx, y - 10 - 30 * e * (1 - u)); g.stroke(); }
  g.globalAlpha = 1;
  // 顶上散开、往下掉的水珠：按发射那一刻的高度抛出
  for (let k = Math.floor((t - 0.55) * 80); k < t * 80; k++) {
    const born = k / 80, a = t - born; if (born < 0 || a > 0.55) continue;
    const e0 = env(i, born); if (e0 < 0.07) continue;
    const vx = (hash(i, k, 5) - 0.5) * 150, x = n.x + vx * a, y = n.y - (30 + e0 * 680) * n.s - (30 + hash(i, k, 6) * 120) * a + 900 * a * a;
    if (y > n.y) continue;
    g.fillStyle = col(0.75 * (1 - a / 0.55)); g.beginPath(); g.ellipse(x, y, 2.4, 3.6 + a * 6, 0, 0, 7); g.fill();
  }
  // 喷口
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#20273f'; g.beginPath(); g.ellipse(n.x, n.y + 8, 24 * n.s, 9 * n.s, 0, 0, 7); g.fill();
  g.fillStyle = col(0.35 + e * 0.65); g.beginPath(); g.ellipse(n.x, n.y + 2, 17 * n.s, 5.5 * n.s, 0, 0, 7); g.fill();
}

let SC, SG;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  audio: { voice: 'assets/sound.wav' },
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '低、中、高、合奏四段，对应区域的水柱依次升起', cam: '固定机位', why: '固定机位看清哪一段频率点亮哪一片', hero: '30 股彩色喷泉', view: '正面全景' }],
  events: [{ t: 0.38, what: '低音' }, { t: 1.5, what: '中音' }, { t: 2.63, what: '高音' }, { t: 3.94, what: '合奏' }],
  async load() { await analyse(); SC = document.createElement('canvas'); SC.width = W; SC.height = H; SG = SC.getContext('2d'); back(); rim(); },
  draw(ctx, t) {
    const lv = [0, 1, 2].map((k) => { let m = 0; for (let i = k * 10; i < k * 10 + 10; i++) m = Math.max(m, env(i, t)); return m; });
    ctx.drawImage(back(), 0, 0);
    // 水柱单独画一层，水面的倒影直接翻这一层
    SG.clearRect(0, 0, W, H);
    const order = [...Array(NB).keys()].sort((a, b) => nozzle(a).y - nozzle(b).y);
    for (const i of order) jet(SG, i, t);
    // 倒影：建筑和水柱切成细条，左右错动
    ctx.save(); ctx.beginPath(); ctx.rect(0, WATER + 8, W, H - WATER - 8); ctx.clip();
    for (let y = WATER + 8; y < H; y += 4) {
      const d = y - WATER, dx = noise(y * 0.09, t * 2.2, 3) * (3 + d * 0.05) + Math.sin(y * 0.21 - t * 5) * (1 + d * 0.012);
      ctx.globalAlpha = 0.5 * (1 - d / 520); ctx.drawImage(back(), 0, WATER - d * 1.25, W, 5, dx, y, W, 4);
      const my = 836 + (836 - y) * 1.9;                     // 以喷口所在的水面为镜
      if (y > 846 && my > 0) { ctx.globalAlpha = 0.6 * (1 - (y - 846) / 230); ctx.drawImage(SC, 0, my, W, 8, dx * 1.6, y, W, 4); }
    }
    ctx.restore(); ctx.globalAlpha = 1;
    // 各色灯光映在天上和长廊上
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [330, 960, 1590].forEach((x, k) => { const [r, g, b] = GROUPS[k].col; const rg = ctx.createRadialGradient(x, 820, 0, x, 820, 620); rg.addColorStop(0, `rgba(${r},${g},${b},${0.03 + lv[k] * 0.17})`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); });
    ctx.restore();
    ctx.drawImage(SC, 0, 0);
    ctx.drawImage(rim(), 0, 0);
    // 三段的名字，响到哪段哪段亮
    [330, 960, 1590].forEach((x, k) => {
      const [r, g, b] = GROUPS[k].col, on = clamp(lv[k] * 1.6);
      ctx.save();
      ctx.fillStyle = `rgba(6,10,28,.86)`; ctx.beginPath(); ctx.roundRect(x - 225, 978, 450, 76, 38); ctx.fill();
      ctx.lineWidth = 4 + on * 4; ctx.strokeStyle = `rgba(${r},${g},${b},${0.35 + on * 0.65})`; ctx.stroke();
      text(ctx, `${GROUPS[k].name}  ${GROUPS[k].range}`, x, 1030, { size: 40, weight: 700, family: FONT, fill: `rgb(${r},${g},${b})`, align: 'center' });
      ctx.restore();
    });
    ctx.save(); ctx.font = `700 46px ${FONT}`; const s = '30 股水柱 = 声音的 30 个频段';
    const w = ctx.measureText(s).width + 56; ctx.fillStyle = 'rgba(6,10,28,.82)'; ctx.beginPath(); ctx.roundRect(60, 46, w, 78, 39); ctx.fill();
    text(ctx, s, 88, 102, { size: 46, weight: 700, family: FONT, fill: '#fff' }); ctx.restore();
  },
};
