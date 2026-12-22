// 137 残像与多重曝光：一只彩虹弹簧圈一级一级翻下楼梯。每隔一小会儿把当时的样子“曝光”一次留在画面上，
// 最后镜头拉开，走过的路变成一串彩虹拱门。
import { keys, ease, clamp, lerp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0, TAU = Math.PI * 2;
const N = 40, GAP = 6.2, R = 104, LIFT = 300;
const X = (k) => 250 + 380 * k, Y = (k) => 450 + 150 * k;
const HOPS = [[0.3, 1.05], [1.42, 1.0], [2.48, 0.98], [3.52, 0.98]];
const STAMP = 0.17;

const prog = (t) => { let k = 0; while (k < HOPS.length - 1 && t >= HOPS[k + 1][0]) k++; return [k, clamp((t - HOPS[k][0]) / HOPS[k][1])]; };
const smooth = (u) => u * u * (3 - 2 * u);
// 第 i 圈（i=0 最先出发）在这一跳里的位置
function coils(k, p, wob = 0) {
  const w = 0.62, out = [];
  for (let i = 0; i < N; i++) {
    const u = smooth(clamp((p * (1 + w) - i / (N - 1)) / w));
    const ay = Y(k) - (N - 1 - i) * GAP - 8, by = Y(k + 1) - i * (GAP * (1 - wob)) - 8;
    out.push({ x: lerp(X(k), X(k + 1), u), y: lerp(ay, by, u) - LIFT * Math.sin(Math.PI * u), u, c: k % 2 ? N - 1 - i : i, fy: u < 0.5 ? Y(k) : Y(k + 1) });
  }
  for (let i = 0; i < N; i++) {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(N - 1, i + 1)];
    let ang = Math.atan2(b.y - a.y, b.x - a.x);                // 走向
    const moving = out[i].u > 0.001 && out[i].u < 0.999;
    if (!moving) ang = i < N / 2 === out[i].u > 0.5 ? -Math.PI / 2 : ang;
    // 圆环平面垂直于走向
    let tilt = moving ? ang + Math.PI / 2 : 0;
    while (tilt > Math.PI / 2) tilt -= Math.PI; while (tilt < -Math.PI / 2) tilt += Math.PI;
    out[i].tilt = moving ? tilt : 0;
  }
  return out;
}
const HUE = (c) => (c / N) * 325;
function ring(x, q, mono) {
  const h = HUE(q.c), ry = R * 0.3;
  const half = (front, style, width, dy = 0) => { x.strokeStyle = style; x.lineWidth = width; x.beginPath(); x.ellipse(q.x, q.y + dy, R, ry, q.tilt, front ? 0 : Math.PI, front ? Math.PI : TAU); x.stroke(); };
  if (mono) { half(false, `hsl(${h} 85% 60%)`, 6); half(true, `hsl(${h} 95% 58%)`, 7); return; }
  half(false, `hsl(${h} 70% 30%)`, 9);
  half(true, `hsl(${h} 70% 24%)`, 11, 1.5);
  half(true, `hsl(${h} 92% 54%)`, 8.5);
  x.strokeStyle = `hsl(${h} 100% 84%)`; x.lineWidth = 2.8; x.beginPath(); x.ellipse(q.x, q.y - 2, R, ry, q.tilt, 1.75, 2.75); x.stroke();
}
const slinky = (x, list, mono) => { [...list].sort((a, b) => b.y - a.y).forEach((q) => ring(x, q, mono)); };
const poseAt = (t) => { const [k, p] = prog(t); const since = t - HOPS[k][0] - HOPS[k][1]; return coils(k, p, since > 0 ? 0.3 * Math.exp(-since * 7) * Math.sin(since * 26) : 0); };

// ---- 布景 ----
const view = (t) => {
  const [k, p] = prog(t), s = k + smooth(p);
  const follow = { s: 1.42, x: lerp(X(0) + 250, X(4) - 320, clamp(s / 4)), y: lerp(Y(0) - 205, Y(4) - 225, clamp(s / 4)) };
  const u = keys(t, [[4.45, 0], [5.45, 1, ease.glide]]);
  const wide = { s: 0.93 - 0.012 * (t - 4.45), x: 1015, y: 560 };
  return { s: lerp(follow.s, wide.s, u), x: lerp(follow.x, wide.x, u), y: lerp(follow.y, wide.y, u) };
};
const apply = (x, v) => { x.translate(W / 2, H / 2); x.scale(v.s, v.s); x.translate(-v.x, -v.y); };
function wallpaper(x, v) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#d8f4fb'); g.addColorStop(1, '#8fd0e6');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(-v.x * 0.25, -v.y * 0.2); x.filter = 'blur(10px)';
  x.fillStyle = 'rgba(255,253,235,0.75)';
  for (const [px, w] of [[260, 250], [590, 120]]) { x.beginPath(); x.moveTo(px, -200); x.lineTo(px + w, -200); x.lineTo(px + w + 760, 1400); x.lineTo(px + 760, 1400); x.fill(); }
  x.restore();
}
const DX = 70, DY = -74;
function stairs(x) {
  for (let k = 5; k >= -2; k--) {
    const l = X(k) - 190, r = X(k) + 190, y = Y(k);
    // 竖面
    const f = x.createLinearGradient(l, y, r, y + 700); f.addColorStop(0, '#35b7ad'); f.addColorStop(1, '#1d7f86');
    x.fillStyle = f; x.fillRect(l, y, r - l, 1500 - y);
    x.fillStyle = 'rgba(0,45,60,0.22)'; x.fillRect(l, y, 16, 1500 - y);
    // 顶面
    const g = x.createLinearGradient(l, y + DY, r, y); g.addColorStop(0, '#f4fffb'); g.addColorStop(1, '#a9e8dc');
    x.fillStyle = g; x.beginPath(); x.moveTo(l, y); x.lineTo(l + DX, y + DY); x.lineTo(r + DX, y + DY); x.lineTo(r, y); x.fill();
    x.fillStyle = '#ffffff'; x.fillRect(l, y - 3, r - l, 7);
    x.fillStyle = 'rgba(0,70,80,0.20)'; x.fillRect(l, y + 4, r - l, 14);
    for (let i = 0; i < 260; i++) { x.fillStyle = hash(k + 9, i) > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,60,70,0.14)'; x.fillRect(l + hash(k + 9, i, 1) * (r - l), y + 22 + hash(k + 9, i, 2) * 560, 3, 3); }
  }
}
function blocks(x) {
  x.save(); x.filter = 'blur(7px)';
  const cube = (px, py, s, a, c1, c2, c3) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = c1; x.fillRect(-s / 2, -s / 2, s, s); x.fillStyle = c2; x.beginPath(); x.moveTo(-s / 2, -s / 2); x.lineTo(-s / 2 + s * 0.28, -s / 2 - s * 0.24); x.lineTo(s / 2 + s * 0.28, -s / 2 - s * 0.24); x.lineTo(s / 2, -s / 2); x.fill(); x.fillStyle = c3; x.beginPath(); x.moveTo(s / 2, -s / 2); x.lineTo(s / 2 + s * 0.28, -s / 2 - s * 0.24); x.lineTo(s / 2 + s * 0.28, s / 2 - s * 0.24); x.lineTo(s / 2, s / 2); x.fill(); x.restore(); };
  cube(90, 1050, 190, -0.12, '#ff6b4a', '#ff9a7d', '#c4432a'); cube(262, 1112, 130, 0.25, '#ffc41f', '#ffe07a', '#c98f00'); cube(1850, 130, 120, 0.3, '#ff5e97', '#ff9bbf', '#c23a6c');
  x.restore();
}
let ghostC, shadowC;
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '弹簧圈翻下四级台阶，曝光留在身后，最后拉开看全程', hero: '彩虹弹簧圈', cam: '跟随后拉开', why: '每一跳的过程要同时看得见' }],
  events: HOPS.map(([a], i) => ({ t: a, what: '第' + (i + 1) + '跳' })),
  async load() { ghostC = mk(); shadowC = mk(); },
  draw(ctx, t) {
    const v = view(t), pose = poseAt(t);
    wallpaper(ctx, v);
    // 墙上的影子：左上来光，影子落在右下的墙面
    const sx = shadowC.getContext('2d'); sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H); apply(sx, v); sx.translate(150, 10);
    sx.strokeStyle = '#0a4a6a'; sx.lineWidth = 16; for (const q of pose) { sx.beginPath(); sx.ellipse(q.x, q.y, R, R * 0.3, q.tilt, 0, TAU); sx.stroke(); }
    ctx.save(); ctx.globalAlpha = 0.2; ctx.filter = 'blur(9px)'; ctx.drawImage(shadowC, 0, 0); ctx.restore();
    ctx.save(); apply(ctx, v); stairs(ctx); ctx.restore();
    // 台阶面上的影子
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H); apply(sx, v); sx.fillStyle = '#04454f';
    for (const q of pose) { const h = q.fy - q.y; sx.beginPath(); sx.ellipse(q.x + 34 + h * 0.3, q.fy - 8, R * 0.98, 22, 0, 0, TAU); sx.fill(); }
    ctx.save(); ctx.globalAlpha = 0.24; ctx.filter = 'blur(6px)'; ctx.drawImage(shadowC, 0, 0); ctx.restore();
    // 之前的曝光：每一张单独画好再整张淡淡叠上
    const g = ghostC.getContext('2d');
    for (let n = 0; ; n++) {
      const ts = 0.3 + 0.2 + n * STAMP;
      if (ts > t - 0.07 || ts > 4.5) break;
      const [k, p] = prog(ts); if (p < 0.1 || p > 0.9) continue;
      const age = t - ts;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); apply(g, v); slinky(g, coils(k, p), true);
      const flash = Math.max(0, 1 - age / 0.22);
      ctx.save(); ctx.globalAlpha = lerp(0.6, 0.4, clamp(age / 2.2)) + 0.2 * flash; ctx.drawImage(ghostC, 0, 0); ctx.restore();
    }
    ctx.save(); apply(ctx, v); slinky(ctx, pose, false); ctx.restore();
    ctx.drawImage(layer('137blocks', W, H, blocks), 0, 0);
  },
};
