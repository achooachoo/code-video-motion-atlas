// 199 桑基流量带重分配。阴天的手工墙：白色洞洞板上用毛线拉出“电从哪来、去了哪”。一根线＝每天 1 度电。
// 今年买了电车：光伏那一束有八根线一根根摘下来改挂到“充电”上。根数就是数字，摘下才减、挂上才加。
import { seg, ease, clamp, lerp, hash, rng, layer } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 4.5, FPS = 24;
const SP = 11.6, TH = 11;                     // 线距、线粗
const SRC = [{ name: '光伏', y: 342, c: '#f0a310', hi: '#ffd45c', lo: '#b67403' }, { name: '电网', y: 626, c: '#3560c4', hi: '#86a8f2', lo: '#213f86' }, { name: '储能', y: 885, c: '#1f9d78', hi: '#6fd9b4', lo: '#11664d' }];
const DST = [{ name: '供暖', y: 342 }, { name: '做饭', y: 626 }, { name: '充电', y: 885 }];
const X0 = 478, X1 = 1442;
const FLOW = [[5, 6, 1], [11, 5, 2], [2, 1, 3]];      // 去年：[来源][去向] 根数
const T0 = 0.85, STEP = 0.19, MOVE = 0.55;

// 每一根线：来源、原去向、新去向、改道开始时刻
const STRANDS = [];
FLOW.forEach((row, s) => row.forEach((n, d) => { for (let i = 0; i < n; i++) STRANDS.push({ s, d0: d, d1: d, t: 1e9, k: STRANDS.length }); }));
[[0, 0, 4], [0, 1, 4]].forEach(([s, d, n], g) => { STRANDS.filter((q) => q.s === s && q.d0 === d).slice(-n).reverse().forEach((q, i) => { q.d1 = 2; q.t = T0 + (g * 4 + i) * STEP; }); });

const moved = (q, t) => ease.move(clamp((t - q.t) / MOVE));
const sinkNow = (q, t) => (t < q.t ? q.d0 : t >= q.t + MOVE ? q.d1 : -1);        // -1：拿在半空
// 某个挂点上当前的排位：按另一端的高低排，改道中的线按进度滑过去
function slots(t) {
  const src = new Map(), dst = new Map();
  for (let s = 0; s < 3; s++) {
    const list = STRANDS.filter((q) => q.s === s).map((q) => ({ q, key: lerp(q.d0, q.d1, moved(q, t)) * 100 + q.k })).sort((a, b) => a.key - b.key);
    list.forEach((e, i) => { // 排位用软次序，换位时平滑
      let r = 0; for (const o of list) if (o !== e) r += clamp(0.5 + (e.key - o.key));
      src.set(e.q, (r - (list.length - 1) / 2) * SP);
    });
  }
  const yAt = [0, 1, 2].map((d) => {
    const w = (q) => { const u = moved(q, t); return q.d0 === q.d1 ? (q.d0 === d ? 1 : 0) : (q.d0 === d ? 1 - clamp(u * 1.6) : 0) + (q.d1 === d ? clamp(u * 1.6 - 0.6) : 0); };
    const order = STRANDS.filter((q) => q.d0 === d || q.d1 === d).sort((a, b) => a.s - b.s || (a.d0 === d ? 0 : 1) - (b.d0 === d ? 0 : 1) || a.k - b.k);
    const total = order.reduce((a, q) => a + w(q), 0); let acc = 0; const m = new Map();
    for (const q of order) { const v = w(q); m.set(q, DST[d].y + (acc + v / 2 - total / 2) * SP); acc += v; }
    return m;
  });
  STRANDS.forEach((q) => { const u = moved(q, t); dst.set(q, q.d0 === q.d1 ? yAt[q.d0].get(q) : [yAt[q.d0].get(q), yAt[q.d1].get(q)]); });
  return { src, dst };
}
function path(q, t, S) {
  const y0 = SRC[q.s].y + S.src.get(q), u = moved(q, t);
  let x1 = X1, y1, lift = 0;
  if (q.d0 === q.d1) y1 = S.dst.get(q);
  else { const [a, b] = S.dst.get(q); y1 = lerp(a, b, u); lift = Math.sin(Math.PI * u); x1 = X1 - 150 * lift; }
  // 拨一下：改挂完的线抖两下
  const after = t - q.t - MOVE, pluck = q.d0 !== q.d1 && after > 0 ? 13 * Math.exp(-after * 5) * Math.sin(after * 30) : 0;
  const final = q.s === 0 && q.d1 === 2 ? t - 3.55 : -1, hum = final > 0 ? 7 * Math.exp(-final * 2.6) * Math.sin(final * 24) : 0;
  const sag = 16 + lift * 46 + pluck + hum + 2.5 * Math.sin(q.k * 7.3);
  const p = [[X0, y0], [X0 + (x1 - X0) * 0.40, y0 + sag * 0.6], [x1 - (x1 - X0) * 0.40, y1 + sag], [x1, y1]];
  const N = 90, pts = [];
  for (let i = 0; i <= N; i++) { const s = i / N, m = 1 - s; pts.push([m * m * m * p[0][0] + 3 * m * m * s * p[1][0] + 3 * m * s * s * p[2][0] + s * s * s * p[3][0], m * m * m * p[0][1] + 3 * m * m * s * p[1][1] + 3 * m * s * s * p[2][1] + s * s * s * p[3][1] + 1.1 * Math.sin(s * 40 + q.k)]); }
  return { pts, lift };
}
const trace = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
function yarn(g, pts, c, k) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = c.lo; g.lineWidth = TH; trace(g, pts); g.stroke();
  g.strokeStyle = c.c; g.lineWidth = TH - 3; g.save(); g.translate(0, -0.9); trace(g, pts); g.stroke(); g.restore();
  // 两股捻在一起的斜纹
  g.strokeStyle = c.hi; g.lineWidth = 2.1;
  let acc = (k * 3) % 9;
  g.beginPath();
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
    for (; acc < l; acc += 8.5) { const x = ax + (dx * acc) / l, y = ay + (dy * acc) / l, ux = dx / l, uy = dy / l; g.moveTo(x - ux * 2.6 + uy * 3, y - uy * 2.6 - ux * 3); g.lineTo(x + ux * 2.6 - uy * 3, y + uy * 2.6 + ux * 3); }
    acc -= l;
  }
  g.stroke();
  // 绒毛
  g.strokeStyle = c.c; g.lineWidth = 0.9; g.beginPath();
  for (let i = 2; i < pts.length; i += 2) { const [x, y] = pts[i], a = hash(k, i) * 6.3; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); }
  g.stroke();
}

// ── 洞洞板和上面的小东西 ─────────────────────────
function board() {
  return layer('peg199', W, H, (g) => {
    let q = g.createLinearGradient(0, 0, W * 0.4, H); q.addColorStop(0, '#fbfaf6'); q.addColorStop(1, '#e4e2dc'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (let y = 36; y < H; y += 54) for (let x = 33; x < W; x += 54) {
      g.fillStyle = '#b9b5ac'; g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.fill(); g.fillStyle = '#8f8a81'; g.beginPath(); g.arc(x, y - 1.6, 5.8, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y + 0.6, 8.6, 0.35, Math.PI - 0.35); g.stroke();
    }
    const sh = (fn, b = 12) => { g.save(); g.filter = `blur(${b}px)`; g.globalAlpha = 0.28; g.translate(8, 18); fn(true); g.restore(); fn(false); };
    // 左上：一团备用线和针
    sh((dark) => { g.translate(40, 4); g.fillStyle = dark ? '#333' : '#e8546e'; g.beginPath(); g.arc(118, 126, 70, 0, 7); g.fill(); if (!dark) { g.strokeStyle = 'rgba(255,190,200,0.8)'; g.lineWidth = 6; const R = rng(5); for (let i = 0; i < 26; i++) { g.save(); g.translate(118, 126); g.rotate(R() * 6.3); g.beginPath(); g.ellipse((R() - 0.5) * 24, 0, 62 - R() * 14, 16 + R() * 34, 0, -1.3, 1.3); g.stroke(); g.restore(); } g.strokeStyle = '#8a5a34'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, 190); g.lineTo(196, 58); g.stroke(); } });
    // 右下：剪刀
    sh((dark) => { g.lineCap = 'round'; g.strokeStyle = dark ? '#333' : '#b9c0c8'; g.lineWidth = 15; g.beginPath(); g.translate(1745, 918); g.scale(0.62, 0.62); g.translate(-1811, -850); g.moveTo(1776, 880); g.lineTo(1846, 730); g.moveTo(1846, 880); g.lineTo(1776, 730); g.stroke(); g.strokeStyle = dark ? '#333' : '#d9544d'; g.lineWidth = 16; for (const x of [1752, 1868]) { g.beginPath(); g.ellipse(x, 918, 30, 42, x < 1800 ? 0.4 : -0.4, 0, 7); g.stroke(); } if (!dark) { g.fillStyle = '#7d8690'; g.beginPath(); g.arc(1811, 806, 8, 0, 7); g.fill(); } });
  });
}
// 挂线的木销：圆头木棒
function dowel(g, x, y, h) {
  g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(60,50,40,0.30)'; g.beginPath(); g.roundRect(x - 6, y - h / 2 + 16, 34, h, 17); g.fill(); g.filter = 'none';
  const q = g.createLinearGradient(x - 17, 0, x + 17, 0); q.addColorStop(0, '#e9c58f'); q.addColorStop(0.4, '#d8a86a'); q.addColorStop(1, '#9d6d38'); g.fillStyle = q; g.beginPath(); g.roundRect(x - 17, y - h / 2, 34, h, 17); g.fill();
  g.strokeStyle = 'rgba(120,80,40,0.35)'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - 9 + i * 8, y - h / 2 + 14); g.lineTo(x - 7 + i * 8, y + h / 2 - 14); g.stroke(); }
  g.restore();
}
// 牛皮纸吊牌：名字和根数
function tag(g, x, y, name, num, color, pop, swing) {
  g.save(); g.translate(x, y - 74); g.rotate(swing); g.translate(0, 74);
  g.strokeStyle = '#a8804f'; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, -58); g.lineTo(0, -92); g.lineTo(34, -58); g.stroke(); g.fillStyle = '#6b6b70'; g.beginPath(); g.arc(0, -92, 7, 0, 7); g.fill();
  g.shadowColor = 'rgba(60,45,30,0.35)'; g.shadowBlur = 14; g.shadowOffsetX = 7; g.shadowOffsetY = 11;
  g.fillStyle = '#e8cd9f'; g.beginPath(); g.roundRect(-104, -64, 208, 148, 16); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = color || '#8c7a63'; g.fillRect(-104, -40, 16, 100);
  g.fillStyle = '#3a2a18'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px "Microsoft YaHei"'; g.fillText(name, 6, -26);
  g.save(); g.translate(6, 40); g.scale(1 + 0.25 * pop, 1 + 0.25 * pop); g.font = '800 72px "Segoe UI", "Microsoft YaHei"'; g.fillText(String(num), 0, 0); g.restore();
  g.restore();
}
function heading(g, t) {
  g.save();
  g.shadowColor = 'rgba(60,45,30,0.28)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 10;
  g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(560, 40, 800, 150, 14); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(224,70,90,0.85)'; for (const x of [590, 1330]) { g.beginPath(); g.arc(x, 62, 13, 0, 7); g.fill(); }
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#2c2620'; g.font = '800 54px "Microsoft YaHei"'; g.fillText('家里的电去哪了', 610, 97);
  g.fillStyle = '#75695a'; g.font = '500 36px "Microsoft YaHei"'; g.fillText('一根线 = 每天 1 度电（示意）', 612, 155);
  // 翻牌：去年 → 今年
  const u = seg(t, T0 - 0.32, T0), flip = Math.abs(Math.cos(Math.PI * u)), now = u > 0.5;
  g.translate(1205, 114); g.scale(1, Math.max(0.03, flip));
  g.fillStyle = now ? '#e2465c' : '#8c8275'; g.beginPath(); g.roundRect(-92, -48, 184, 96, 12); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 54px "Microsoft YaHei"'; g.fillText(now ? '今年' : '去年', 0, 3);
  g.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '手工墙', from: 0, to: DUR, what: '八根黄线一根根从供暖、做饭改挂到充电', view: '信息图主角', hero: '毛线桑基图占画面八成', cam: '慢推', why: '一个机位能追着同一根线看' }],
  events: [{ t: T0 - 0.16, what: '翻到今年' }, { t: T0, what: '开始改挂' }, { t: 3.55, what: '光伏到充电那一束成形' }],
  async load() {},
  draw(ctx, t) {
    const z = 1 + 0.055 * (t / DUR);
    ctx.save(); ctx.translate(W / 2, H * 0.62); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.62);
    ctx.drawImage(board(), 0, 0);
    heading(ctx, t);
    const S = slots(t), paths = STRANDS.map((q) => ({ q, ...path(q, t, S) }));
    // 影子：离板越高，影子越远越虚
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = 'rgba(70,60,50,0.22)'; ctx.lineWidth = TH;
    for (const p of paths) if (p.lift < 0.02) { ctx.save(); ctx.translate(5, 13); trace(ctx, p.pts); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    const count = (i, side) => STRANDS.filter((q) => (side === 's' ? q.s === i : sinkNow(q, t) === i)).length;
    for (let i = 0; i < 3; i++) { dowel(ctx, X0 - 14, SRC[i].y, Math.max(70, count(i, 's') * SP + 36)); dowel(ctx, X1 + 14, DST[i].y, Math.max(90, count(i, 'd') * SP + 36)); }
    // 先画没动的（下面的束先画），正在改道的最后画，浮在上面
    const order = [...paths].sort((a, b) => a.lift - b.lift || (a.q.s === 0 && a.q.d1 === 2 ? 1 : 0) - (b.q.s === 0 && b.q.d1 === 2 ? 1 : 0) || b.q.s - a.q.s || a.q.k - b.q.k);
    for (const p of order) {
      if (p.lift >= 0.02) { ctx.save(); ctx.filter = `blur(${5 + p.lift * 7}px)`; ctx.strokeStyle = 'rgba(70,60,50,0.24)'; ctx.lineWidth = TH + 2; ctx.translate(8 + p.lift * 24, 16 + p.lift * 44); trace(ctx, p.pts); ctx.stroke(); ctx.restore(); }
      yarn(ctx, p.pts, SRC[p.q.s], p.q.k);
      // 挂环
      const [ex, ey] = p.pts[p.pts.length - 1];
      if (p.lift >= 0.02) { ctx.strokeStyle = SRC[p.q.s].lo; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ex + 9, ey, 9, 0, 7); ctx.stroke(); ctx.strokeStyle = '#b9c0c8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex + 14, ey - 2); ctx.lineTo(ex + 78, ey - 50); ctx.stroke(); ctx.strokeStyle = '#e2465c'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(ex + 52, ey - 30); ctx.lineTo(ex + 84, ey - 55); ctx.stroke(); }
    }
    // 木销盖住线头
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.beginPath(); ctx.rect(X0 - 40, 0, 40, H); ctx.clip(); dowel(ctx, X0 - 14, SRC[i].y, Math.max(70, count(i, 's') * SP + 36)); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(X1, 0, 40, H); ctx.clip(); dowel(ctx, X1 + 14, DST[i].y, Math.max(90, count(i, 'd') * SP + 36)); ctx.restore(); }
    const lastPop = (i) => STRANDS.reduce((a, q) => { const u1 = t - q.t - MOVE, u0 = t - q.t; return Math.max(a, q.d1 === i && q.d0 !== i && u1 >= 0 ? Math.exp(-u1 * 11) : 0, q.d0 === i && q.d1 !== i && u0 >= 0 ? Math.exp(-u0 * 11) : 0); }, 0);
    for (let i = 0; i < 3; i++) {
      tag(ctx, 298, SRC[i].y, SRC[i].name, count(i, 's'), SRC[i].c, 0, 0.012 * Math.sin(t * 1.4 + i));
      const p = lastPop(i); tag(ctx, 1622, DST[i].y, DST[i].name, count(i, 'd'), null, p, 0.012 * Math.sin(t * 1.3 + i + 2) + p * 0.05);
    }
    // 追踪牌：光伏 → 充电 有几根
    const n = STRANDS.filter((q) => q.s === 0 && sinkNow(q, t) === 2).length, big = seg(t, 3.45, 3.75, ease.arrive);
    const mine = paths.filter((p) => p.q.s === 0 && p.q.d0 === 2); const [mx, my] = mine[0].pts[45];
    ctx.save(); ctx.translate(lerp(1010, 1000, big), lerp(my, 668, seg(t, T0, T0 + 1.6, ease.move))); ctx.scale(1 + 0.16 * big, 1 + 0.16 * big);
    ctx.shadowColor = 'rgba(60,45,30,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(-176, -46, 352, 92, 46); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = SRC[0].c; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-176, -46, 352, 92, 46); ctx.stroke();
    ctx.fillStyle = '#2c2620'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 40px "Microsoft YaHei"'; ctx.fillText('光伏 → 充电', -34, 2); ctx.font = '800 58px "Segoe UI"'; ctx.fillStyle = '#c07800'; ctx.fillText(String(n), 132, 0);
    ctx.restore();
    ctx.restore();
  },
};
