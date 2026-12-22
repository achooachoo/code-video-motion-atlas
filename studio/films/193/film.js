// 193 沙粒沉积与坡面滑落。上午的窗台上做沙瓶画：彩沙一层层漏进玻璃瓶，沙堆堆陡了就整片塌下来，塌三次，最后塞上软木塞。
import { seg, ease, clamp, lerp, hash, rng, layer } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.7, FPS = 24;
// 瓶内：列宽 2 像素
const X0 = 610, COLS = 350, C = 2, YB = 968, ROWS = 380;
const STOP = 4.45, CORK = 4.95;
const SLIDES = [1.55, 2.9, 4.15];
const PAL = [[240, 112, 92], [28, 160, 168], [242, 178, 38], [247, 232, 205], [34, 62, 128], [232, 80, 122]]; // 珊瑚 青 芥黄 米 靛 玫红
const pourCol = (t) => COLS * (0.40 + 0.22 * seg(t, 1.56, 1.84) - 0.15 * seg(t, 2.9, 3.18)) + 7 * Math.sin(t * 5);
const colorAt = (t) => (t < 0.55 ? 0 : t < 0.9 ? 3 : t < 1.62 ? 4 : t < 2.3 ? 1 : t < 2.97 ? 2 : t < 3.55 ? 5 : t < 3.9 ? 3 : 0);

let FR = [], surfaces = [], rolling = [];
function simulate() {
  const h = new Int32Array(COLS), col = Array.from({ length: COLS }, () => new Uint8Array(ROWS)), shade = Array.from({ length: COLS }, () => new Uint8Array(ROWS));
  const R = rng(31);
  const put = (i, c, s) => { if (h[i] < ROWS) { col[i][h[i]] = c + 1; shade[i][h[i]] = s; h[i]++; } };
  // 瓶底原有的几层
  for (const [c, th, amp, ph] of [[4, 26, 5, 0.3], [3, 9, 6, 1.1], [1, 22, 9, 2.0], [2, 16, 8, 3.3], [5, 8, 7, 4.0], [3, 20, 10, 5.2]]) {
    for (let i = 0; i < COLS; i++) { const n = Math.max(2, Math.round(th + amp * Math.sin(i / 47 + ph) + 3 * Math.sin(i / 17 + ph * 3))); for (let k = 0; k < n; k++) put(i, c, (R() * 256) | 0); }
  }
  const D = 6; let sliding = 0, moved = [];
  const move = (i, j) => { h[i]--; const c = col[i][h[i]] - 1, s = shade[i][h[i]]; col[i][h[i]] = 0; put(j, c, s); if (R() < 0.05) moved.push([j, c, i < j ? 1 : -1]); };
  const relax = (limit, budget) => { // 坡太陡的列把顶上一粒推给低处
    let n = 0, any = true;
    for (let pass = 0; pass < 60 && any && n < budget; pass++) {
      any = false;
      for (let q = 0; q < COLS && n < budget; q++) {
        const i = (q * 137 + pass * 29) % COLS, d = (hash(q, pass, n) < 0.5 ? 1 : -1);
        for (const dir of [d, -d]) {
          const far = clamp(i + dir * D, 0, COLS - 1); if (far === i || h[i] <= 1) continue;
          if (h[i] - h[far] <= Math.abs(far - i) * limit) continue;
          let k = 1; while (k < Math.abs(far - i) && h[i + dir * k] > h[i] - 2) k++;
          while (k < 18 && i + dir * (k + 1) >= 0 && i + dir * (k + 1) < COLS && h[i + dir * (k + 1)] < h[i + dir * k]) k++;
          if (h[i + dir * k] < h[i] - 1) { move(i, i + dir * k); n++; any = true; break; }
        }
      }
    }
    return n;
  };
  const SUB = 4;
  for (let f = 0; f <= DUR * FPS; f++) {
    moved = [];
    for (let s = 0; s < SUB; s++) {
      const t = (f + s / SUB) / FPS;
      if (t >= 0.15 && t < STOP) {
        const rate = 118 * seg(t, 0.15, 0.5) * (1 - seg(t, STOP - 0.3, STOP)) * (sliding > 0 ? 0.04 : 1);
        for (let k = 0; k < rate; k++) { const i = Math.round(pourCol(t) + (R() + R() + R() - 1.5) * 9); if (i >= 0 && i < COLS) put(i, colorAt(t), (R() * 256) | 0); }
      }
      if (SLIDES.some((a) => t >= a && t < a + 1 / FPS / SUB * 1.01)) sliding = 11 * SUB;
      if (sliding > 0) { sliding--; relax(0.28, 1100); }
      else relax(1.14, 5200);
    }
    // 快照：每列高度、颜色
    const snap = { h: Int16Array.from(h), c: new Uint8Array(COLS * ROWS), s: new Uint8Array(COLS * ROWS) };
    for (let i = 0; i < COLS; i++) { snap.c.set(col[i], i * ROWS); snap.s.set(shade[i], i * ROWS); }
    FR.push(snap); rolling.push(moved.slice(0, 160));
  }
}

// ── 场景 ──────────────────────────────────────────
const sky = () => layer('sky', W, 830, (g) => { const q = g.createLinearGradient(0, 0, 0, 760); q.addColorStop(0, '#4aa6ea'); q.addColorStop(0.7, '#a9dcf7'); q.addColorStop(1, '#e9f7fb'); g.fillStyle = q; g.fillRect(0, 0, W, 830); });
const clouds = () => layer('clouds', W + 700, 760, (g) => { const R = rng(5); g.translate(420, 0);
    g.filter = 'blur(22px)'; g.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [x, y, s] of [[330, 190, 1.2], [1500, 130, 1], [1830, 420, 0.8], [120, 520, 0.7]]) for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(x + (R() - 0.5) * 330 * s, y + (R() - 0.5) * 70 * s - Math.abs(R() - 0.5) * 60, (50 + R() * 80) * s, (32 + R() * 40) * s, 0, 0, 7); g.fill(); }
});
function background() {
  return layer('bg', W, H, (g) => {
    const R = rng(5);
    g.filter = 'blur(16px)';
    for (let i = 0; i < 220; i++) { const x = R() < 0.5 ? R() * 520 : 1420 + R() * 500; g.fillStyle = ['#6cae3f', '#8fc650', '#4f9238', '#b6da68'][i % 4]; g.beginPath(); g.arc(x, 800 - R() * R() * 190, 26 + R() * 48, 0, 7); g.fill(); }
    g.filter = 'none';
    // 窗框：白漆木条，朝左的一面亮
    const bar = (x, y, w, h) => { g.fillStyle = '#f6f3ec'; g.fillRect(x, y, w, h); if (h > w) { g.fillStyle = '#ffffff'; g.fillRect(x, y, w * 0.22, h); g.fillStyle = '#d4d2cc'; g.fillRect(x + w * 0.74, y, w * 0.26, h); } else { g.fillStyle = '#d4d2cc'; g.fillRect(x, y + h * 0.7, w, h * 0.3); } };
    g.shadowColor = 'rgba(40,60,90,0.25)'; g.shadowBlur = 20; g.shadowOffsetX = 10;
    bar(385, -20, 58, 860); bar(1490, -20, 58, 860); bar(-10, 250, 450, 40); bar(1490, 250, 450, 40);
    g.shadowColor = 'transparent';
    // 窗台
    const sg = g.createLinearGradient(0, 800, 0, H); sg.addColorStop(0, '#e9e4da'); sg.addColorStop(0.25, '#faf7f0'); sg.addColorStop(1, '#efe9dd');
    g.fillStyle = sg; g.fillRect(0, 812, W, H - 812); g.fillStyle = '#ffffff'; g.fillRect(0, 812, W, 7); g.fillStyle = 'rgba(120,105,80,0.18)'; g.fillRect(0, 802, W, 10);
    g.strokeStyle = 'rgba(150,130,100,0.14)'; g.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const y = 830 + R() * 250, x = R() * W; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 90, y - 3, x + 200, y + 4, x + 260 + R() * 200, y); g.stroke(); }
    // 瓶子投在台面上的影子和透过彩沙的色光（光从左后方来，影子往右前）
    g.filter = 'blur(20px)'; g.fillStyle = 'rgba(96,88,110,0.30)'; g.beginPath(); g.moveTo(640, 985); g.lineTo(1330, 985); g.lineTo(1680, 1085); g.lineTo(880, 1100); g.fill();
    for (const [x, c] of [[1010, 'rgba(255,120,90,0.35)'], [1180, 'rgba(30,190,200,0.3)'], [1340, 'rgba(255,190,30,0.35)']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 1040, 110, 24, 0.12, 0, 7); g.fill(); }
    g.filter = 'none';
  });
}
function smallJar(g, x, y, w, h, c, blur) {
  g.save(); if (blur) g.filter = `blur(${blur}px)`;
  g.fillStyle = 'rgba(90,80,100,0.25)'; g.beginPath(); g.ellipse(x + w * 0.35, y + 6, w * 0.8, 20, 0, 0, 7); g.fill();
  const body = new Path2D(); body.roundRect(x - w / 2, y - h, w, h, 24);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(body);
  g.save(); g.clip(body); g.fillStyle = `rgb(${c})`; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.55); g.quadraticCurveTo(x - w * 0.1, y - h * 0.78, x + w / 2, y - h * 0.5); g.lineTo(x + w / 2, y); g.fill();
  const R = rng(x | 0); for (let i = 0; i < 1400; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(60,20,0,0.16)'; g.fillRect(x - w / 2 + R() * w, y - R() * h * 0.62, 3, 3); } g.restore();
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(body); g.lineWidth = 2; g.strokeStyle = 'rgba(60,90,120,0.35)'; g.stroke(body);
  g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.roundRect(x - w * 0.36, y - h * 0.9, w * 0.09, h * 0.75, 8); g.fill();
  g.fillStyle = 'rgba(235,245,252,0.85)'; g.fillRect(x - w * 0.36, y - h - 16, w * 0.72, 18); g.strokeStyle = 'rgba(70,100,130,0.4)'; g.strokeRect(x - w * 0.36, y - h - 16, w * 0.72, 18);
  g.restore();
}
function bottlePath(pad = 0) {
  const p = new Path2D(), l = 594 - pad, r = 1326 + pad, top = 236 - pad, bot = 984 + pad, nl = 868 - pad, nr = 1052 + pad;
  p.moveTo(nl, 150); p.lineTo(nl, 196); p.bezierCurveTo(nl, 236 - pad, 800, top, 720, top + 6); p.bezierCurveTo(630, top + 14, l, 290, l, 370);
  p.lineTo(l, bot - 46); p.quadraticCurveTo(l, bot, l + 52, bot); p.lineTo(r - 52, bot); p.quadraticCurveTo(r, bot, r, bot - 46);
  p.lineTo(r, 370); p.bezierCurveTo(r, 290, 1290, top + 14, 1200, top + 6); p.bezierCurveTo(1120, top, nr, 236 - pad, nr, 196); p.lineTo(nr, 150);
  return p;
}
let sandCv, sandCtx, img;
function sandImage(f) {
  const s = FR[f], d = img.data, iw = sandCv.width, ih = sandCv.height;
  d.fill(0);
  for (let px = 0; px < iw; px++) {
    const i = (px / C) | 0, n = s.h[i], base = i * ROWS;
    for (let k = 0; k < n * C; k++) {
      const py = ih - 1 - k, cell = k >> 1; if (py < 0) break;
      const id = s.c[base + cell] - 1, sh = s.s[base + cell];
      const jit = ((px * 73856093) ^ (py * 19349663)) >>> 0;
      const v = 0.86 + (sh / 255) * 0.24 + ((jit % 97) / 97 - 0.5) * 0.14 + (sh > 247 ? 0.28 : 0);
      // 光从左边来：左亮右暗，贴着玻璃两侧压暗一点
      const u = px / iw, light = 1.08 - 0.16 * u - 0.22 * Math.max(0, Math.abs(u - 0.5) * 2 - 0.86) / 0.14 + (n * C - k < 5 ? 0.14 : 0);
      const c = PAL[id], o = (py * iw + px) * 4, m = v * light;
      d[o] = c[0] * m; d[o + 1] = c[1] * m; d[o + 2] = c[2] * m; d[o + 3] = 255;
    }
  }
  sandCtx.putImageData(img, 0, 0);
  return sandCv;
}
const surfY = (f, x) => YB - FR[f].h[clamp(Math.round((x - X0) / C), 0, COLS - 1)] * C;

function stream(ctx, t, f) {
  const Y0 = 122, G = 2600, V = 240;
  for (let k = 0; k < 2600; k++) {
    const born = 0.15 + k * (STOP - 0.15) / 2600, age = t - born;
    if (age < 0 || age > 0.75) continue;
    if (hash(k, 9) > seg(born, 0.15, 0.5) * (1 - seg(born, STOP - 0.35, STOP)) + 0.03) continue;
    const y = Y0 + V * age + 0.5 * G * age * age, x = 960 + (X0 + pourCol(born) * C - 960) * clamp((y - 150) / 320) + (hash(k, 1) - 0.5) * (7 + age * 34);
    const fy = surfY(f, x);
    const c = PAL[colorAt(born)];
    if (y < fy) { const v = 0.85 + hash(k, 2) * 0.35; ctx.fillStyle = `rgb(${c[0] * v},${c[1] * v},${c[2] * v})`; ctx.fillRect(x, y, 4, 4 + Math.min(14, age * 40)); }
    else if (age < 0.75) { // 落到坡上弹两下
      const tl = (y - fy) / (V + G * age); if (tl < 0.16 && hash(k, 3) < 0.35) { const dir = hash(k, 4) - 0.5; ctx.fillStyle = `rgb(${c})`; ctx.fillRect(x + dir * 520 * tl, fy - 4 - 190 * tl * (0.16 - tl) * 22, 4, 4); }
    }
  }
}
function funnel(ctx) {
  const p = new Path2D(); p.moveTo(830, -20); p.lineTo(1090, -20); p.lineTo(978, 126); p.lineTo(942, 126); p.closePath();
  const g = ctx.createLinearGradient(830, 0, 1090, 0); g.addColorStop(0, '#e8c08a'); g.addColorStop(0.32, '#f6dcb0'); g.addColorStop(0.55, '#d9aa70'); g.addColorStop(1, '#a9774a');
  ctx.fillStyle = g; ctx.fill(p);
  ctx.strokeStyle = 'rgba(120,80,40,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(905, -20); ctx.lineTo(958, 126); ctx.stroke();
  ctx.fillStyle = '#8b6138'; ctx.fillRect(942, 124, 36, 6);
}
function glass(ctx) {
  const p = bottlePath();
  ctx.save();
  ctx.clip(p);
  let g = ctx.createLinearGradient(594, 0, 1326, 0); g.addColorStop(0, 'rgba(210,240,250,0.55)'); g.addColorStop(0.035, 'rgba(255,255,255,0.05)'); g.addColorStop(0.93, 'rgba(255,255,255,0.02)'); g.addColorStop(1, 'rgba(90,140,170,0.45)');
  ctx.fillStyle = g; ctx.fillRect(590, 140, 740, 860);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.beginPath(); ctx.roundRect(622, 330, 30, 580, 15); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.roundRect(663, 340, 8, 540, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.roundRect(1272, 360, 16, 520, 8); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(232,247,255,0.92)'; ctx.stroke(p);
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(40,95,125,0.55)'; ctx.stroke(bottlePath(5));
  ctx.fillStyle = 'rgba(200,232,244,0.55)'; ctx.beginPath(); ctx.roundRect(612, 969, 696, 13, 7); ctx.fill();
  // 瓶口厚边
  g = ctx.createLinearGradient(850, 0, 1070, 0); g.addColorStop(0, '#f4fdff'); g.addColorStop(0.3, '#b9dfec'); g.addColorStop(0.75, '#d8f0f8'); g.addColorStop(1, '#6fa5bd');
  ctx.fillStyle = g; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.roundRect(852, 142, 216, 24, 12); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(40,95,125,0.6)'; ctx.lineWidth = 2; ctx.stroke();
}
function cork(ctx, t) {
  if (t < CORK - 0.35) return;
  const u = clamp((t - (CORK - 0.35)) / 0.35), y = t < CORK ? lerp(-120, 128, u * u) : 128 - 22 * Math.abs(Math.sin((t - CORK) * 16)) * Math.exp(-(t - CORK) * 9) + 14 * seg(t, CORK + 0.3, CORK + 0.55);
  ctx.save(); ctx.translate(960, y); ctx.rotate(t < CORK ? (1 - u) * 0.5 : 0);
  const p = new Path2D(); p.moveTo(-108, -62); p.lineTo(108, -62); p.lineTo(88, 50); p.lineTo(-88, 50); p.closePath();
  const g = ctx.createLinearGradient(-108, 0, 108, 0); g.addColorStop(0, '#e3b877'); g.addColorStop(0.35, '#eccb8f'); g.addColorStop(1, '#9c6c3c');
  ctx.fillStyle = g; ctx.fill(p); ctx.save(); ctx.clip(p);
  const R = rng(77); for (let i = 0; i < 260; i++) { ctx.fillStyle = R() < 0.6 ? 'rgba(110,70,30,0.4)' : 'rgba(255,230,180,0.45)'; ctx.beginPath(); ctx.ellipse(-108 + R() * 216, -62 + R() * 112, 1.5 + R() * 5, 1 + R() * 3, R() * 3, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.fillRect(-106, -62, 212, 9);
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一瓶', from: 0, to: DUR, what: '彩沙漏进瓶里堆成坡，塌三次，塞上瓶塞', view: '主角', hero: '沙瓶，占画面高八成', cam: '慢推', why: '一个机位看清层次怎么塌' }],
  events: [{ t: 0.2, what: '开始漏沙' }, ...SLIDES.map((t) => ({ t, what: '坡面滑落' })), { t: CORK, what: '塞瓶塞' }],
  async load() { simulate(); sandCv = document.createElement('canvas'); sandCv.width = COLS * C; sandCv.height = ROWS * C; sandCtx = sandCv.getContext('2d'); img = sandCtx.createImageData(sandCv.width, sandCv.height); },
  draw(ctx, t) {
    const f = Math.min(FR.length - 1, Math.max(0, Math.round(t * FPS)));
    const z = 1 + 0.075 * seg(t, 0.2, 4.4, ease.glide) - 0.075 * seg(t, 4.4, 5.4);
    ctx.drawImage(sky(), 0, 0); const dx = t * 26; ctx.drawImage(clouds(), dx - 420, 0); ctx.drawImage(background(), 0, 0);
    ctx.save(); ctx.translate(960, 985); ctx.scale(z, z); ctx.translate(-960, -985);
    smallJar(ctx, 236, 1000, 200, 250, '28,160,168'); smallJar(ctx, 428, 940, 150, 196, '242,178,38'); smallJar(ctx, 1668, 990, 210, 262, '240,112,92');
    ctx.save(); ctx.translate(0, -180 * seg(t, STOP, CORK - 0.35, ease.leave)); funnel(ctx); ctx.restore(); // 停沙后漏斗提走，瓶塞才落得下来
    ctx.save(); ctx.clip(bottlePath(-8));
    ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fillRect(590, 140, 740, 860);
    ctx.drawImage(sandImage(f), X0, YB - ROWS * C);
    // 塌下来时贴着坡滚的砂粒
    for (let back = 0; back < 4; back++) {
      const list = f - back >= 0 ? rolling[f - back] : [];
      if (t < SLIDES[0]) break;
      list.forEach(([i, c, dir], k) => { if (list.length < 30) return; const x = X0 + i * C + dir * back * (12 + hash(k, f - back) * 24), y = surfY(f, x) - 3 - hash(k, back) * 22 * (1 - back / 4); ctx.fillStyle = `rgb(${PAL[c]})`; ctx.fillRect(x, y, 6, 6); });
    }
    stream(ctx, t, f);
    ctx.restore();
    glass(ctx);
    cork(ctx, t);
    ctx.restore();
    smallJar(ctx, 1860, 1130, 230, 250, '34,62,128', 7);
  },
};
