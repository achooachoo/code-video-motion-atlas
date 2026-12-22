// 049 折线逐点显现：在亚麻布上绣今天的气温。横轴按真实时间排，10:30 到 14:00 没读数，针从布底下走过去，只用划粉标出来。
import { seg, ease, keys, clamp, lerp, hash, noise, text, spring, layer } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.3;
const FR = { x: 130, y: 62, w: 1660, h: 956, b: 74 };
const X = (h) => 360 + (h - 6) * 80, Y = (v) => 860 - (v - 14) * 29.5;
const A = [[6, 16], [7, 18], [8.5, 22], [9, 23], [10.5, 27]];
const B = [[14, 31], [15, 30], [17, 28], [18, 25], [19.5, 23], [22, 19]];
const SPANS = [[A, 0.35, 2.05], [B, 3.0, 4.9]];
const INK = '#1f2a52', CORAL = '#e0452f', CHALK = '#3c64a6';

function thread(c, p0, p1, w, col, lift = 1) {
  c.lineCap = 'round';
  const line = (dx, dy, lw, s) => { c.strokeStyle = s; c.lineWidth = lw; c.beginPath(); c.moveTo(p0[0] + dx, p0[1] + dy); c.lineTo(p1[0] + dx, p1[1] + dy); c.stroke(); };
  line(5 * lift, 6 * lift, w * 1.02, 'rgba(70,45,20,.28)');
  line(0, 0, w, col);
  line(-w * 0.14, -w * 0.17, w * 0.34, 'rgba(255,255,255,.34)');
  const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), nx = Math.cos(a + 0.9) * w * 0.46, ny = Math.sin(a + 0.9) * w * 0.46;
  c.lineWidth = w * 0.1; c.strokeStyle = 'rgba(90,20,10,.30)';
  for (let s = w * 0.45; s < L; s += w * 0.55) { const x = p0[0] + Math.cos(a) * s, y = p0[1] + Math.sin(a) * s; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.stroke(); }
}
function knot(c, x, y, r, col) {
  c.fillStyle = 'rgba(70,45,20,.30)'; c.beginPath(); c.arc(x + 5, y + 7, r, 0, 7); c.fill();
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); g.addColorStop(0, '#fff3e0'); g.addColorStop(0.25, col); g.addColorStop(1, '#7c1d12');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = 'rgba(80,15,8,.55)'; c.lineWidth = r * 0.17;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + Math.cos(i * 2.1) * r * 0.16, y + Math.sin(i * 2.1) * r * 0.16, r * 0.62, i * 2.1, i * 2.1 + 3.6); c.stroke(); }
}

// —— 只画一次的底图：漆木桌、木绷、亚麻布、绣好的坐标 ——
function table(c) {
  c.fillStyle = '#3f7fa6'; c.fillRect(0, 0, W, H);
  for (let k = 0, y = -40; y < H; k++, y += 196) {
    c.fillStyle = ['#417fa8', '#4a8ab0', '#39769c', '#4585ac'][k % 4]; c.fillRect(0, y, W, 192);
    for (let i = 0; i < 240; i++) { const x = hash(i, k) * W, yy = y + hash(i, k + 9) * 188, L = 60 + hash(i + 3, k) * 420; c.strokeStyle = hash(i, k + 4) < 0.5 ? 'rgba(20,60,90,.16)' : 'rgba(210,235,245,.12)'; c.lineWidth = 1 + hash(i, k + 2) * 3; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + L * 0.3, yy - 5, x + L * 0.7, yy + 5, x + L, yy); c.stroke(); }
    c.fillStyle = 'rgba(12,35,55,.55)'; c.fillRect(0, y + 190, W, 5);
  }
}
function frame(c) {
  const { x, y, w, h, b } = FR;
  c.save(); c.shadowColor = 'rgba(8,24,40,.55)'; c.shadowBlur = 50; c.shadowOffsetX = 26; c.shadowOffsetY = 30; c.fillStyle = '#c4894f'; c.beginPath(); c.roundRect(x, y, w, h, 20); c.fill(); c.restore();
  const bars = [[x, y, w, b, 0], [x, y + h - b, w, b, 0], [x, y + b, b, h - 2 * b, 1], [x + w - b, y + b, b, h - 2 * b, 1]];
  bars.forEach(([bx, by, bw, bh, v], k) => {
    const g = v ? c.createLinearGradient(bx, 0, bx + bw, 0) : c.createLinearGradient(0, by, 0, by + bh);
    g.addColorStop(0, '#e2ad70'); g.addColorStop(0.35, '#cf9457'); g.addColorStop(1, '#9d6433');
    c.save(); c.beginPath(); c.roundRect(bx, by, bw, bh, 12); c.fillStyle = g; c.fill(); c.clip();
    for (let i = 0; i < 70; i++) { c.strokeStyle = 'rgba(100,55,20,.22)'; c.lineWidth = 1 + hash(i, k) * 2; c.beginPath(); if (v) { const px = bx + hash(i, k + 1) * bw, py = by + hash(i, k + 2) * bh; c.moveTo(px, py); c.quadraticCurveTo(px + 6, py + 60, px, py + 150); } else { const px = bx + hash(i, k + 1) * bw, py = by + hash(i, k + 2) * bh; c.moveTo(px, py); c.quadraticCurveTo(px + 100, py + 6, px + 240, py); } c.stroke(); }
    c.restore();
  });
}
function linen(c) {
  const x = FR.x + 48, y = FR.y + 48, w = FR.w - 96, h = FR.h - 96;
  c.save(); c.shadowColor = 'rgba(60,30,8,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 4; c.fillStyle = '#e4d6b6'; c.fillRect(x, y, w, h); c.restore();
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0, yy = y; yy < y + h; i++, yy += 4.4) { c.fillStyle = hash(i, 1) < 0.5 ? `rgba(120,92,52,${0.05 + hash(i, 2) * 0.13})` : `rgba(255,250,232,${0.1 + hash(i, 3) * 0.2})`; c.fillRect(x, yy, w, 2.2); }
  for (let i = 0, xx = x; xx < x + w; i++, xx += 4.4) { c.fillStyle = hash(i, 4) < 0.5 ? `rgba(120,92,52,${0.04 + hash(i, 5) * 0.11})` : `rgba(255,250,232,${0.08 + hash(i, 6) * 0.18})`; c.fillRect(xx, y, 2.2, h); }
  for (let i = 0; i < 520; i++) { const px = x + hash(i, 7) * w, py = y + hash(i, 8) * h, L = 8 + hash(i, 9) * 40; c.fillStyle = hash(i, 10) < 0.5 ? 'rgba(110,80,40,.22)' : 'rgba(255,251,236,.5)'; if (i % 2) c.fillRect(px, py, L, 2.6); else c.fillRect(px, py, 2.6, L); }
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,252,240,.28)'); g.addColorStop(0.55, 'rgba(255,252,240,0)'); g.addColorStop(1, 'rgba(90,60,30,.20)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  // 坐标：藏青色平针
  for (let s = X(6) - 40; s < X(22) + 34; s += 30) thread(c, [s, 884], [s + 19, 884], 7, INK, 0.6);
  for (let s = 884; s > Y(33); s -= 30) thread(c, [X(6) - 40, s], [X(6) - 40, s - 19], 7, INK, 0.6);
  for (const v of [15, 20, 25, 30]) { thread(c, [X(6) - 52, Y(v)], [X(6) - 28, Y(v)], 7, INK, 0.6); for (let s = X(6); s < X(22) + 20; s += 30) { c.fillStyle = 'rgba(31,42,82,.20)'; c.fillRect(s, Y(v) - 1.5, 12, 3); } }
  for (const hh of [6, 9, 12, 15, 18, 21]) thread(c, [X(hh), 872], [X(hh), 898], 7, INK, 0.6);
  c.restore();
  // 图钉
  for (let i = 0; i < 11; i++) for (const yy of [FR.y + 40, FR.y + FR.h - 40]) knot(c, FR.x + 70 + i * (FR.w - 140) / 10, yy, 9, '#c9a14a');
}
function spool(c) {                                              // 左下角一个线轴和线头，右下角剪刀
  c.save(); c.translate(118, 975); c.rotate(-0.28);
  c.shadowColor = 'rgba(8,24,40,.5)'; c.shadowBlur = 24; c.shadowOffsetX = 14; c.shadowOffsetY = 16;
  c.fillStyle = '#d9a869'; c.beginPath(); c.roundRect(-84, -62, 168, 124, 14); c.fill(); c.shadowColor = 'transparent';
  for (let i = -52; i <= 52; i += 9) thread(c, [i, -52], [i + 6, 52], 10, CORAL, 0.3);
  for (const sx of [-70, 70]) { c.fillStyle = '#b9824a'; c.beginPath(); c.ellipse(sx, 0, 24, 70, 0, 0, 7); c.fill(); c.fillStyle = '#e3b577'; c.beginPath(); c.ellipse(sx - 4, 0, 17, 58, 0, 0, 7); c.fill(); }
  c.restore();
  c.lineCap = 'round'; c.strokeStyle = CORAL; c.lineWidth = 7; c.beginPath(); c.moveTo(180, 960); c.bezierCurveTo(300, 900, 190, 1070, 420, 1052); c.stroke();
}
const chalkWords = () => layer('chalk', 300, 200, (c) => {       // 蓝划粉写的字，抠掉一些颗粒露出布纹
  c.fillStyle = CHALK; c.textAlign = 'center';
  c.font = '900 62px "Noto Sans SC","Microsoft YaHei",sans-serif'; c.fillText('没有读数', 150, 82);
  c.font = '700 40px "Noto Sans SC","Microsoft YaHei",sans-serif'; c.fillText('10:30–14:00', 150, 146);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600; i++) { c.globalAlpha = 0.3 + 0.6 * hash(i, 3); c.fillRect(hash(i, 1) * 300, hash(i, 2) * 200, 2.5, 2.5); }
});
const base = () => layer('emb', W, H, (c) => { table(c); frame(c); linen(c); spool(c); });

function path(pts) { const px = pts.map(([h, v]) => [X(h), Y(v)]); const acc = [0]; for (let i = 1; i < px.length; i++) acc.push(acc[i - 1] + Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1])); return { px, acc, L: acc[acc.length - 1] }; }
function at(P, s) { let i = 1; while (i < P.acc.length - 1 && P.acc[i] < s) i++; const u = clamp((s - P.acc[i - 1]) / (P.acc[i] - P.acc[i - 1])), a = P.px[i - 1], b = P.px[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
const PA = path(A), PB = path(B);
const prog = (P, t, t0, t1) => P.L * seg(t, t0, t1, (u) => lerp(u, ease.glide(u), 0.45));
function stitches(c, P, done) {
  for (let s = 0; s < done - 2; s += 24) {
    const [x0, y0, a] = at(P, s), [x1, y1] = at(P, Math.min(done, s + 34)), nx = -Math.sin(a) * 4, ny = Math.cos(a) * 4;
    thread(c, [x0 + nx, y0 + ny], [x1 - nx, y1 - ny], 17, CORAL);
  }
}
function needle(c, x, y, lift, ang) {                              // (x,y) 是针尖下面的布面
  const L = 310, tip = [x, y - lift], eye = [tip[0] + Math.cos(ang) * L, tip[1] + Math.sin(ang) * L];
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(70,45,20,.26)'; c.lineWidth = 20; c.beginPath(); c.moveTo(x + 6 + lift * 0.7, y + 6 + lift * 0.25); c.lineTo(x + 6 + lift * 0.7 + Math.cos(ang) * L, y + 6 + lift * 0.25 + Math.sin(ang) * L * 0.55); c.stroke();
  const n = [-Math.sin(ang), Math.cos(ang)], g = c.createLinearGradient(tip[0] + n[0] * 14, tip[1] + n[1] * 14, tip[0] - n[0] * 14, tip[1] - n[1] * 14);
  g.addColorStop(0, '#5d6670'); g.addColorStop(0.45, '#f7fafc'); g.addColorStop(1, '#8b949e');
  c.fillStyle = g; c.beginPath(); c.moveTo(...tip);
  c.lineTo(tip[0] + Math.cos(ang) * 50 + n[0] * 13, tip[1] + Math.sin(ang) * 50 + n[1] * 13);
  c.lineTo(eye[0] + n[0] * 16, eye[1] + n[1] * 16); c.quadraticCurveTo(eye[0] + Math.cos(ang) * 28, eye[1] + Math.sin(ang) * 28, eye[0] - n[0] * 16, eye[1] - n[1] * 16);
  c.lineTo(tip[0] + Math.cos(ang) * 50 - n[0] * 13, tip[1] + Math.sin(ang) * 50 - n[1] * 13); c.closePath(); c.fill();
  c.strokeStyle = '#4a3c28'; c.lineWidth = 10; c.beginPath(); c.moveTo(eye[0] - Math.cos(ang) * 40, eye[1] - Math.sin(ang) * 40); c.lineTo(eye[0] - Math.cos(ang) * 6, eye[1] - Math.sin(ang) * 6); c.stroke();
  return [eye[0] - Math.cos(ang) * 22, eye[1] - Math.sin(ang) * 22];
}
function loose(c, from, to, sag) {                                 // 针眼到布面之间松着的线
  const c1 = [lerp(from[0], to[0], 0.2) - 30, from[1] + sag], c2 = [lerp(from[0], to[0], 0.75) + 40, to[1] + sag * 0.6];
  c.lineCap = 'round';
  for (const [dx, dy, lw, s] of [[6, 9, 8, 'rgba(70,45,20,.20)'], [0, 0, 8, CORAL], [-1.5, -2, 2.5, 'rgba(255,255,255,.4)']]) { c.strokeStyle = s; c.lineWidth = lw; c.beginPath(); c.moveTo(from[0] + dx, from[1] + dy); c.bezierCurveTo(c1[0] + dx, c1[1] + dy, c2[0] + dx, c2[1] + dy, to[0] + dx, to[1] + dy); c.stroke(); }
}
function chalkLine(c, x0, y0, x1, y1, u, w, seed) {
  if (u <= 0) return;
  const ex = lerp(x0, x1, u), ey = lerp(y0, y1, u), L = Math.hypot(ex - x0, ey - y0), n = Math.ceil(L / 3);
  c.fillStyle = CHALK;
  for (let i = 0; i <= n; i++) for (let k = 0; k < 3; k++) { const s = i / Math.max(1, n); c.globalAlpha = 0.35 + 0.5 * hash(i * 3 + k, seed); c.fillRect(lerp(x0, ex, s) + (hash(i, k + seed) - 0.5) * w, lerp(y0, ey, s) + (hash(i + 7, k + seed) - 0.5) * w, 3, 3); }
  c.globalAlpha = 1;
}
function tag(c, x, y, lines, k, rot, color) {                      // 用线系着的纸标签
  if (k <= 0) return;
  const g = spring(k, 2.6, 0.45);
  c.save(); c.translate(x, y); c.rotate(rot + 0.3 * Math.exp(-k * 3) * Math.sin(k * 14)); c.scale(g, g);
  const w = 230, h = 136;
  c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8, 22, -30, 44); c.stroke();
  c.translate(-36, 40);
  c.shadowColor = 'rgba(60,35,10,.4)'; c.shadowBlur = 14; c.shadowOffsetX = 8; c.shadowOffsetY = 10;
  c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-w / 2, 0, w, h, 14); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = '#8a7656'; c.beginPath(); c.arc(6, 12, 7, 0, 7); c.fill();
  text(c, lines[0], 0, 52, { size: 38, weight: 700, fill: '#6d5a3c', align: 'center' });
  text(c, lines[1], 0, 116, { size: 64, weight: 900, fill: color, align: 'center' });
  c.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '绣图', from: 0, to: DUR, what: '针线按读数时间绣出气温折线，缺测那段只用划粉标', view: '主角', hero: '钢针、绣线和亚麻布', cam: '跟', why: '针走到哪，数据读到哪' }],
  events: [{ t: 0.35, what: '起针' }, { t: 2.1, what: '针钻到布下' }, { t: 3.0, what: '针钻出来' }, { t: 4.95, what: '收针挂标签' }],
  async load() { await document.fonts.load('900 62px "Noto Sans SC"'); await document.fonts.load('700 36px "Noto Sans SC"'); base(); },
  shutter: () => 6,
  draw(ctx, t) {
    const sa = prog(PA, t, SPANS[0][1], SPANS[0][2]), sb = prog(PB, t, SPANS[1][1], SPANS[1][2]);
    const gapU = seg(t, 2.16, 2.92, ease.move);
    // 针现在在哪
    let tip, lift = 0, ang = -1.02, under = false;
    if (t < 0.35) { const u = ease.arrive(t / 0.35); tip = [X(6), Y(16)]; lift = 150 * (1 - u); }
    else if (t < 2.05) { tip = at(PA, sa); lift = 34 * Math.abs(Math.sin((sa / 24) * Math.PI * 0.5)); }
    else if (t < 3.0) { const d = seg(t, 2.05, 2.18); under = t > 2.16 && t < 2.92; tip = t < 2.6 ? [X(10.5), Y(27)] : [X(14), Y(31)]; lift = t < 2.6 ? -30 * d : 70 * Math.sin(Math.PI * seg(t, 2.88, 3.0, ease.linear)); }
    else if (t < 4.9) { tip = at(PB, sb); lift = 34 * Math.abs(Math.sin((sb / 24) * Math.PI * 0.5)); }
    else { const u = seg(t, 4.9, 5.35, ease.move); tip = [X(22) + 26 * u, Y(19) + 0]; lift = 10 + 150 * u; ang = -1.02 + 0.5 * u; }
    // 镜头：开头凑近针脚，往后拉开看全图
    const z = keys(t, [[0, 1.36], [1.9, 1.29, ease.glide], [3.3, 1.12, ease.move], [5.3, 1, ease.move]]);
    const fx = keys(t, [[0, 560], [1.9, 700, ease.glide], [3.3, 1050, ease.move], [5.3, 960, ease.move]]), fy = keys(t, [[0, 640], [1.9, 660, ease.glide], [3.3, 520, ease.move], [5.3, 540, ease.move]]);
    const cx = clamp(fx, 960 / z, W - 960 / z), cy = clamp(fy, 540 / z, H - 540 / z);
    ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(base(), 0, 0);
    // 字
    text(ctx, '今天的气温', 250, 214, { size: 76, weight: 900, fill: INK });
    text(ctx, '示意', 650, 214, { size: 44, weight: 700, fill: INK });
    text(ctx, '℃', X(6) - 62, Y(33) - 16, { size: 40, weight: 700, fill: INK, align: 'center' });
    for (const v of [15, 20, 25, 30]) text(ctx, String(v), X(6) - 74, Y(v) + 14, { size: 40, weight: 700, fill: INK, align: 'right' });
    for (const hh of [6, 9, 12, 15, 18, 21]) text(ctx, hh + ' 点', X(hh), 944, { size: 40, weight: 700, fill: INK, align: 'center' });
    // 缺测段：划粉
    const cu = seg(t, 2.2, 2.9, ease.linear);
    if (cu > 0) {
      const x0 = X(10.5) + 14, x1 = X(14) - 14;
      chalkLine(ctx, x0, 880, x0, 300, clamp(cu * 3), 6, 11); chalkLine(ctx, x1, 880, x1, 300, clamp(cu * 3 - 0.4), 6, 12);
      for (let i = 0; i < 9; i++) { const y = 420 + i * 56; if (y + 90 < 600 || y - 20 > 790) chalkLine(ctx, x0 + 4, Math.min(878, y + 90), x1 - 4, Math.min(878, y + 90) - 110, clamp((cu - 0.15 - i * 0.06) * 4), 5, 20 + i); }
      const a = seg(t, 2.45, 2.85, ease.linear);
      if (a > 0) { ctx.save(); ctx.beginPath(); ctx.rect(X(10.5), 590, (X(14) - X(10.5)) * a, 200); ctx.clip(); ctx.drawImage(chalkWords(), X(12.25) - 150, 590); ctx.restore(); }
    }
    // 布底下鼓起来的一道，从缺口这头走到那头
    if (under) {
      const bx = lerp(X(10.5), X(14), gapU), by = lerp(Y(27), Y(31), gapU) - 14 * Math.sin(Math.PI * gapU);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.2);
      for (const [dx, dy, col] of [[12, 14, 'rgba(90,60,25,.42)'], [-9, -10, 'rgba(255,252,238,.95)'], [0, 0, 'rgba(232,216,184,.9)']]) { const g = ctx.createRadialGradient(dx, dy, 2, dx, dy, 62); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); ctx.save(); ctx.scale(1.5, 0.75); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, 62, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
    // 绣线和打结的读数点
    stitches(ctx, PA, sa); stitches(ctx, PB, sb);
    for (const [P, s, pts] of [[PA, sa, A], [PB, sb, B]]) pts.forEach((q, i) => { if (s > 0 && s >= P.acc[i] - 1) knot(ctx, P.px[i][0], P.px[i][1], 17, CORAL); });
    // 收尾：末值和最热
    tag(ctx, X(22), Y(19), ['22 点', '19℃'], t - 4.95, -0.04, '#b4321f');
    if (t > 5.3) {
      const k = spring(t - 5.3, 3, 0.4), [mx, my] = PB.px[0];
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; thread(ctx, [mx + Math.cos(a) * 24 * k, my + Math.sin(a) * 24 * k], [mx + Math.cos(a) * 58 * k, my + Math.sin(a) * 58 * k], 11, '#e8a71c'); }
      knot(ctx, mx, my, 26 * k, '#f2b824');
      text(ctx, '最热 31℃', mx + 30, my - 92, { size: 64, weight: 900, fill: '#b4321f', align: 'center', alpha: seg(t, 5.36, 5.55) });
    }
    // 针
    if (!under) {
      const eye = needle(ctx, tip[0], tip[1], lift, ang);
      const s = t < 2.6 ? sa : sb, P = t < 2.6 ? PA : PB, back = s > 0 ? at(P, Math.max(0, s - 6)) : tip;
      loose(ctx, eye, [back[0], back[1]], t < 4.9 ? 70 : 70 * (1 - seg(t, 4.9, 5.3)));
    }
    ctx.restore();
  },
};
