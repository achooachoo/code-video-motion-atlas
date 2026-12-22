// 054 公式与几何推导：一张披萨切成 16 块，一正一反交错排开，拼成近似的长方形。
// 半圈饼边 = πr，高 = r，两个量从饼上飞进等式：面积 = πr × r = πr²。
import { seg, ease, keys, clamp, lerp, hash, spring, fbm, text, layer } from '/kit/lib.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, DUR = 6.4;
const R = 322, N = 16, TH = TAU / N, C = [960, 586];
const CUT = [0.75, 1.55], MOVE = 1.82;
const S = Math.sin(TH / 2), CO = Math.cos(TH / 2), X0 = 960 - (8 * 2 * R * S + R * S) / 2 + R * S, Y0 = 424;

// 每一块：圆上的角度、拼成长条后的尖角位置和朝向
const slices = Array.from({ length: N }, (_, i) => {
  const a = -Math.PI / 2 + (i + 0.5) * TH;                 // 从正上方顺时针
  const right = i < 8;                                      // 右半圈的饼边排到下沿，左半圈排到上沿
  const k = right ? i : 15 - i;
  const to = right ? [X0 + k * 2 * R * S, Y0] : [X0 + k * 2 * R * S + R * S, Y0 + R * CO];
  const dir = right ? Math.PI / 2 : -Math.PI / 2;
  let d = dir - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
  return { i, a, to, d, k, right, t0: MOVE + k * 0.085 + (right ? 0 : 0.045) };
});
const state = (s, t) => {
  const p = seg(t, s.t0, s.t0 + 0.72, ease.glide);
  const pop = seg(t, CUT[1], CUT[1] + 0.22, ease.arrive) * (1 - p);       // 切完先沿半径松开一点
  const x = lerp(C[0] + Math.cos(s.a) * 17 * pop, s.to[0], p), y = lerp(C[1] + Math.sin(s.a) * 17 * pop, s.to[1], p) - Math.sin(Math.PI * p) * 46;
  return { x, y, rot: s.a + s.d * p, lift: Math.sin(Math.PI * p), p };
};

// ── 整张饼，画一次 ───────────────────────────────────────
const PS = 2 * R + 60;
const blob = (g, x, y, r, seed, wob = 0.22) => { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * TAU, k = 1 + wob * (hash(seed, i % 26) - 0.5) * 2; const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
const ball = (g, x, y, r, c0, c1) => { const f = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); f.addColorStop(0, c0); f.addColorStop(1, c1); g.fillStyle = f; };
const paintPizza = (g) => {
  const c = PS / 2;
  blob(g, c, c, R, 3, 0.012); ball(g, c, c, R, '#f4c376', '#c8762c'); g.fill();
  for (let i = 0; i < 240; i++) { const a = hash(i, 1) * TAU, q = R - 6 - hash(i, 2) * 30, r = 3 + 12 * hash(i, 3) ** 3; const x = c + Math.cos(a) * q, y = c + Math.sin(a) * q; const f = g.createRadialGradient(x, y, 0, x, y, r * 1.6); f.addColorStop(0, hash(i, 4) > 0.75 ? 'rgba(70,30,8,.75)' : 'rgba(150,75,18,.55)'); f.addColorStop(1, 'rgba(150,75,18,0)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r * 1.6, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(255,225,170,.7)'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, R - 14, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
  blob(g, c, c, R - 36, 9, 0.03); g.fillStyle = '#b92f17'; g.fill();
  blob(g, c, c, R - 46, 11, 0.06); ball(g, c, c, R, '#ffe08a', '#f4b444'); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 150; i++) { const a = hash(i, 11) * TAU, q = Math.sqrt(hash(i, 12)) * (R - 40), r = 8 + 36 * hash(i, 13) ** 2; const x = c + Math.cos(a) * q, y = c + Math.sin(a) * q; const kind = hash(i, 14); const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, kind > 0.72 ? 'rgba(190,96,22,.6)' : kind > 0.4 ? 'rgba(255,244,190,.85)' : 'rgba(222,70,30,.34)'); f.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.restore();
  // 香肠片
  const pep = [[0, 0.3], [0.9, 0.64], [1.65, 0.34], [2.3, 0.68], [3.1, 0.44], [3.8, 0.72], [4.35, 0.36], [5.1, 0.66], [5.75, 0.42], [0.35, 0.72], [2.75, 0.2], [4.8, 0.14], [1.4, 0.76], [5.45, 0.78], [3.45, 0.74]];
  pep.forEach(([a, q], i) => { const x = c + Math.cos(a) * q * (R - 30), y = c + Math.sin(a) * q * (R - 30), r = 38 + 7 * hash(i, 21);
    g.save(); g.shadowColor = 'rgba(100,30,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 4; blob(g, x, y, r, 40 + i, 0.05); ball(g, x, y, r, '#e4522f', '#94180c'); g.fill(); g.restore();
    for (let k = 0; k < 9; k++) { g.fillStyle = k % 3 ? 'rgba(90,8,0,.45)' : 'rgba(255,190,140,.55)'; g.beginPath(); g.arc(x + (hash(i, k, 1) - 0.5) * r * 1.3, y + (hash(i, k, 2) - 0.5) * r * 1.3, 2 + 4 * hash(i, k, 3), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,160,120,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 6, 3.4, 4.9); g.stroke(); });
  // 罗勒叶和橄榄
  [[0.55, 0.45, 0.4], [2.0, 0.5, 2.2], [3.55, 0.3, 4.1], [4.9, 0.55, 1.2], [6.0, 0.7, 3.0], [1.15, 0.2, 5], [2.55, 0.82, 0.7]].forEach(([a, q, rot], i) => { g.save(); g.translate(c + Math.cos(a) * q * (R - 30), c + Math.sin(a) * q * (R - 30)); g.rotate(rot); g.shadowColor = 'rgba(60,40,0,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 4; ball(g, 0, 0, 36, '#6cbf4a', '#1f6b25'); g.beginPath(); g.moveTo(-36, 0); g.bezierCurveTo(-16, -30, 20, -24, 36, 0); g.bezierCurveTo(20, 24, -16, 30, -36, 0); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(200,240,160,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-30, 0); g.lineTo(28, 0); for (const x of [-14, 2, 16]) { g.moveTo(x, 0); g.lineTo(x + 10, -11); g.moveTo(x, 0); g.lineTo(x + 10, 11); } g.stroke(); g.restore(); });
  for (let i = 0; i < 11; i++) { const a = hash(i, 51) * TAU, q = 0.2 + 0.65 * hash(i, 52), x = c + Math.cos(a) * q * (R - 40), y = c + Math.sin(a) * q * (R - 40); g.save(); g.shadowColor = 'rgba(60,20,0,.4)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.strokeStyle = '#3b2a3e'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.stroke(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 14, 3.4, 4.6); g.stroke(); }
};

// ── 桌布和木板 ───────────────────────────────────────────
const table = (g) => {
  const f = g.createLinearGradient(W, 0, 0, H); f.addColorStop(0, '#3579d8'); f.addColorStop(0.6, '#1f5cb8'); f.addColorStop(1, '#164689'); g.fillStyle = f; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 7) { g.fillStyle = `rgba(255,255,255,${0.015 + 0.05 * hash(x, 1)})`; g.fillRect(x, 0, 3, H); }
  for (let y = 0; y < H; y += 7) { g.fillStyle = `rgba(0,20,60,${0.02 + 0.07 * hash(y, 2)})`; g.fillRect(0, y, W, 3); }
  for (let i = 0; i < 6; i++) { const x = hash(i, 3) * W, f2 = g.createLinearGradient(x, 0, x + 260, 120); f2.addColorStop(0, 'rgba(0,10,40,0)'); f2.addColorStop(0.5, `rgba(0,10,40,.14)`); f2.addColorStop(0.62, 'rgba(180,215,255,.14)'); f2.addColorStop(1, 'rgba(0,10,40,0)'); g.fillStyle = f2; g.fillRect(x, 0, 260, H); }
  // 长木板
  const board = () => { g.beginPath(); g.roundRect(262, 218, 1396, 736, 90); };
  g.save(); g.shadowColor = 'rgba(4,18,50,.55)'; g.shadowBlur = 44; g.shadowOffsetX = -26; g.shadowOffsetY = 30; board(); g.fillStyle = '#b9793f'; g.fill(); g.restore();
  g.save(); board(); g.clip();
  const w = g.createLinearGradient(1658, 218, 262, 954); w.addColorStop(0, '#f0c286'); w.addColorStop(1, '#c4874a'); g.fillStyle = w; g.fillRect(262, 218, 1396, 736);
  for (let i = 0; i < 90; i++) { const y = 218 + i * 8.4 + hash(i, 5) * 8; g.strokeStyle = `rgba(120,66,26,${0.08 + 0.2 * hash(i, 6)})`; g.lineWidth = 1 + 3 * hash(i, 7); g.beginPath(); for (let x = 262; x <= 1658; x += 40) g.lineTo(x, y + 9 * Math.sin(x * 0.006 + i * 0.7) + 20 * fbm(x * 0.002, i * 0.09, 4)); g.stroke(); }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,250,235,${0.3 + 0.5 * hash(i, 8)})`; const x = 262 + hash(i, 9) * 1396, y = 218 + hash(i, 10) * 736; g.fillRect(x, y, 2 + 3 * hash(i, 11) ** 3, 2); }
  g.restore();
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,230,190,.8)'; g.beginPath(); g.moveTo(360, 222); g.lineTo(1570, 222); g.arcTo(1654, 226, 1654, 320, 86); g.lineTo(1654, 860); g.stroke();
};

const sector = (g, r) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -TH / 2, TH / 2); g.closePath(); };
const drawSlice = (g, s, st, pizza) => {
  g.save(); g.translate(st.x, st.y); g.rotate(st.rot);
  const sh = 9 + st.lift * 34, c = Math.cos(st.rot), sn = Math.sin(st.rot);
  g.save(); g.translate(-sh * c + sh * sn, sh * sn + sh * c); g.filter = `blur(${4 + st.lift * 9}px)`; g.fillStyle = `rgba(70,30,0,${0.42 - st.lift * 0.14})`; sector(g, R); g.fill(); g.restore();
  const k = 1 + st.lift * 0.05; g.scale(k, k);
  g.save(); sector(g, R + 4); g.clip(); g.rotate(-s.a); g.drawImage(pizza, -PS / 2, -PS / 2); g.restore();
  g.strokeStyle = 'rgba(120,50,10,.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(Math.cos(-TH / 2) * R, Math.sin(-TH / 2) * R); g.lineTo(0, 0); g.lineTo(Math.cos(TH / 2) * R, Math.sin(TH / 2) * R);
  if (st.lift > 0.01 || st.p > 0 || s.cutDone) g.stroke();
  g.restore();
};

const cutter = (g, x, y, ang, spin) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.save(); g.shadowColor = 'rgba(40,20,0,.4)'; g.shadowBlur = 16; g.shadowOffsetX = -14; g.shadowOffsetY = 18;
  g.strokeStyle = '#d8dee4'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, -4); g.lineTo(-92, -70); g.stroke();
  g.strokeStyle = '#c7402c'; g.lineWidth = 46; g.beginPath(); g.moveTo(-100, -76); g.lineTo(-236, -180); g.stroke();
  const f = g.createRadialGradient(-20, -20, 5, 0, 0, 76); f.addColorStop(0, '#ffffff'); f.addColorStop(0.55, '#c3ccd4'); f.addColorStop(1, '#7f8a93'); g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 74, 58, 0, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = 'rgba(90,100,110,.7)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, 48, 36, 0, spin + i * 2.1, spin + i * 2.1 + 1); g.stroke(); }
  g.fillStyle = '#5a636b'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.restore();
};

// 拼好后的尺寸线：上下沿各是半圈饼边，左边是半径
const BOT = Y0 + R * CO + 38, TOP = Y0 - 36;
const LEFT = X0 - R * S, RIGHT = X0 + 7 * 2 * R * S + R * S;

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 1.8, what: '量出半径，滚刀把饼切成十六块', view: '主角', hero: '整张披萨', cam: '停', why: '先认住半径和饼边' },
    { id: 'B', from: 1.8, to: 3.6, what: '十六块一正一反排开拼成长条', view: '主角', hero: '拼成的长条', cam: '停', why: '面积没有变', carry: '同一批饼块' },
    { id: 'C', from: 3.6, to: DUR, what: 'πr 和 r 从饼上飞进等式', view: '全场', hero: '饼和等式', cam: '停', why: '公式是量出来的', carry: '两个长度' },
  ],
  events: [{ t: 0.3, what: '半径线' }, { t: CUT[0], what: '下刀' }, { t: MOVE, what: '排开' }, { t: 3.5, what: '尺寸线' }, { t: 4.3, what: '进等式' }, { t: 5.3, what: '合成平方' }],
  async load() { layer('table', W, H, table); layer('pizza', PS, PS, paintPizza); },
  shutter: (t) => (t > MOVE && t < 3.4 ? 4 : 1),
  draw(ctx, t) {
    ctx.drawImage(layer('table', W, H, table), 0, 0);
    const pizza = layer('pizza', PS, PS, paintPizza);
    if (t < CUT[1]) {
      ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,30,0,.42)'; ctx.beginPath(); ctx.arc(C[0] - 12, C[1] + 14, R, 0, TAU); ctx.fill(); ctx.restore();
      ctx.drawImage(pizza, C[0] - PS / 2, C[1] - PS / 2);
      // 刀痕随滚刀出现
      const n = clamp((t - CUT[0]) / (CUT[1] - CUT[0])) * 8;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const u = clamp(n - i); if (u <= 0) continue;
        const a = -Math.PI / 2 + i * TH + (i % 2 ? Math.PI : 0), p0 = [C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R], p1 = [C[0] - Math.cos(a) * R, C[1] - Math.sin(a) * R];
        const q = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u)];
        ctx.strokeStyle = 'rgba(122,52,8,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...q); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,236,180,.7)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p0[0] + 4, p0[1] - 3); ctx.lineTo(q[0] + 4, q[1] - 3); ctx.stroke();
        if (u < 1) cutter(ctx, q[0], q[1] - 6, 0, t * 40);
      }
    } else {
      for (const s of slices) { s.cutDone = true; }
      const order = [...slices].sort((a, b) => state(a, t).lift - state(b, t).lift);
      for (const s of order) drawSlice(ctx, s, state(s, t), pizza);
      // 刚分开时拉出的芝士丝
      const u = (t - CUT[1]) / 0.75;
      if (u < 1) {
        ctx.lineCap = 'round';
        for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) {
          const a = slices[i], b = slices[(i + 1) % N], q = (0.24 + 0.55 * hash(i, k, 7)) * R, sa = state(a, t), sb = state(b, t);
          const p = [sa.x + Math.cos(sa.rot + TH / 2) * q, sa.y + Math.sin(sa.rot + TH / 2) * q], e = [sb.x + Math.cos(sb.rot - TH / 2) * q, sb.y + Math.sin(sb.rot - TH / 2) * q];
          const d = Math.hypot(e[0] - p[0], e[1] - p[1]), snap = 60 + 110 * hash(i, k, 8);
          if (d > snap || d < 3) continue;
          ctx.strokeStyle = `rgba(255,226,130,${0.95 * (1 - d / snap)})`; ctx.lineWidth = 2 + 6 * (1 - d / snap);
          ctx.beginPath(); ctx.moveTo(...p); ctx.quadraticCurveTo((p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + d * 0.34, ...e); ctx.stroke();
        }
      }
    }
    const chip = (s, x, y, size, al = 1, color = '#ffffff', ink = '#183f86') => {
      if (al <= 0) return;
      ctx.save(); ctx.globalAlpha = al; ctx.font = `900 ${size}px "Noto Sans SC","Microsoft YaHei",sans-serif`; const w = ctx.measureText(s).width + size * 0.7;
      ctx.shadowColor = 'rgba(10,20,50,.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.66, w, size * 1.32, size * 0.66); ctx.fill(); ctx.restore();
      text(ctx, s, x, y + size * 0.34, { size, weight: 900, fill: ink, align: 'center', alpha: al });
    };
    const line = (a, b, u, w = 8) => { if (u <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(30,10,0,.45)'; ctx.shadowBlur = 6; ctx.strokeStyle = '#fff'; ctx.lineWidth = w; const q = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...q); ctx.stroke(); ctx.restore(); };
    // 半径和周长（切之前）
    const out = 1 - seg(t, CUT[0] - 0.05, CUT[0] + 0.2);
    if (out > 0) {
      ctx.save(); ctx.globalAlpha = out;
      line(C, [C[0] + R * Math.cos(-0.35), C[1] + R * Math.sin(-0.35)], seg(t, 0.12, 0.45, ease.arrive));
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(...C, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(...C, R + 16, -Math.PI / 2, -Math.PI / 2 + TAU * seg(t, 0.2, 0.7, ease.glide)); ctx.stroke(); ctx.restore();
      chip('r', C[0] + 150, C[1] - 108, 78, out * seg(t, 0.3, 0.5));
      chip('周长 2πr', 960, 150, 84, out * seg(t, 0.45, 0.68));
    }
    // 拼好以后：两条饼边各 πr，高是 r
    const m = seg(t, 3.3, 3.75, ease.glide);
    if (m > 0) {
      line([LEFT, BOT], [RIGHT, BOT], m); line([LEFT, TOP], [RIGHT, TOP], seg(t, 3.42, 3.87, ease.glide));
      for (const [x, y] of [[LEFT, BOT], [RIGHT, BOT], [LEFT, TOP], [RIGHT, TOP]]) line([x, y - 20], [x, y + 20], seg(t, 3.55, 3.75));
      const hx = LEFT - 70, hu = seg(t, 3.55, 3.95, ease.glide);
      line([hx, Y0], [hx, Y0 + R * CO], hu); line([hx - 20, Y0], [hx + 20, Y0], hu); line([hx - 20, Y0 + R * CO], [hx + 20, Y0 + R * CO], hu);
      chip('πr', 960, BOT + 80, 72, seg(t, 3.7, 3.95));
      chip('r', hx - 66, Y0 + R * CO / 2, 72, seg(t, 3.85, 4.1));
    }
    // 等式：面积 = πr × r = πr²
    const EY = 124, ey = EY + 36, big = { size: 104, weight: 900, fill: '#ffffff', align: 'center' };
    const a1 = seg(t, 4.0, 4.25);
    if (a1 > 0) text(ctx, '面积 =', 580, ey, { ...big, alpha: a1 });
    const fly = (s, from, to, a, b) => { const p = seg(t, a, b, ease.glide); if (t < a) return; if (p < 1) chip(s, lerp(from[0], to[0], p), lerp(from[1], to[1], p) - Math.sin(Math.PI * p) * 90, lerp(72, 96, p), 1); else text(ctx, s, to[0], ey, { ...big }); };
    fly('πr', [960, BOT + 80], [822, EY], 4.15, 4.65);
    const x1 = seg(t, 4.6, 4.8); if (x1 > 0) text(ctx, '×', 936, ey, { ...big, alpha: x1 });
    fly('r', [LEFT - 136, Y0 + R * CO / 2], [1042, EY], 4.55, 5.05);
    const eq = seg(t, 5.2, 5.4);
    if (eq > 0) {
      text(ctx, '=', 1146, ey, { ...big, alpha: eq });
      const k = spring(t - 5.3, 2.6, 0.55);
      if (k > 0) { ctx.save(); ctx.translate(1352, EY); ctx.scale(k, k); chip('πr²', 0, 0, 108, 1, '#ffd23f', '#14336e'); ctx.restore(); }
    }
  },
};
