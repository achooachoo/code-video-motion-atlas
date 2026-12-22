// 十二个最常用的动作，每个 2.4 秒。要用哪个，把那一段拷走，换成自己的材料和主角。
import { seg, ease, keys, spring, view, morph, circle, box, poly, smooth, hash, lerp, clamp, layer, text } from '/kit/lib.js';
import { cut, paper, rough, contact, shade } from '/kit/materials.js';
const W = 1920, H = 1080, EACH = 2.4, C = { bg: '#23474a', far: '#2f5d5f', ink: '#14282b', paper: '#f1ead9', red: '#e4572e', gold: '#e9b44c', sky: '#8fb8b0' };

// ---- 几样道具，都是剪纸 ----
const ground = (ctx, c = C.bg) => ctx.drawImage(paper('底' + c, W, H, { base: c, fiber: 240 }), 0, 0);
const slab = (ctx, x, y, w, h, fill, o = {}) => cut(ctx, box(x, y, w, h), { fill, lift: 8, ...o });
const house = (ctx, x, y, s, fill, k = 1) => { slab(ctx, x - 90 * s, y - 170 * s, 180 * s, 170 * s, fill, { seed: k }); cut(ctx, [[x, y - 270 * s], [x + 125 * s, y - 160 * s], [x - 125 * s, y - 160 * s], [x, y - 270 * s]], { fill: shade(fill, -0.35), lift: 8, seed: k }); slab(ctx, x - 26 * s, y - 80 * s, 52 * s, 80 * s, C.ink, { lift: 2, seed: k }); };
const bottle = (ctx, x, y, s = 1, fill = C.red) => { contact(ctx, x, y + 4 * s, 260 * s); slab(ctx, x - 34 * s, y - 330 * s, 68 * s, 70 * s, C.gold); cut(ctx, [[x, y - 268 * s], [x + 52 * s, y - 262 * s], [x + 92 * s, y - 200 * s], [x + 96 * s, y], [x - 96 * s, y], [x - 92 * s, y - 200 * s], [x - 52 * s, y - 262 * s], [x, y - 268 * s]], { fill, lift: 12 }); slab(ctx, x - 66 * s, y - 158 * s, 132 * s, 92 * s, C.paper, { lift: 3 }); };
const coin = (ctx, x, y, w = 1) => { slab(ctx, x - 110 * w, y - 34, 220 * w, 34, C.gold, { lift: 5 }); slab(ctx, x - 96 * w, y - 24, 192 * w, 9, shade(C.gold, -0.28), { lift: 0 }); };

const moves = {
  // 1 走过去：一个大世界，镜头带着走。远、中、近三层移动的距离不同
  走过去(ctx, t) {
    const cam = { x: keys(t, [[0.2, 700], [1.6, 2060, ease.glide]]), y: 540, zoom: 1.12 };
    ground(ctx);
    view(ctx, cam, W, H, () => { for (let i = 0; i < 9; i++) cut(ctx, circle(i * 430 - 200, 980, 300 + 90 * hash(i, 2)), { fill: C.far, lift: 4, seed: i }); }, 0.35);
    view(ctx, cam, W, H, () => { slab(ctx, -600, 860, 4600, 400, C.sky); for (let i = 0; i < 6; i++) house(ctx, 240 + i * 450, 862, 1 + 0.5 * hash(i, 5), [C.paper, C.gold, C.paper][i % 3], i); bottle(ctx, 2060, 900, 1.25); });
    view(ctx, cam, W, H, () => { for (let i = 0; i < 5; i++) slab(ctx, i * 900 - 500, -300, 90, 1800, C.ink, { lift: 20, seed: i }); }, 1.8);
  },
  // 2 变成下一样：一圈点对一圈点。走到一半时，也要是一个完整的形
  变成下一样(ctx, t) {
    ground(ctx); const p = seg(t, 0.5, 1.15), y = -40 * Math.sin(Math.PI * p);
    cut(ctx, morph(circle(960, 540 + y, 200), box(740, 190, 440, 700), p), { fill: p < 0.5 ? C.gold : C.red, lift: 10 + 26 * Math.sin(Math.PI * p) });
    const k = spring(t - 1.15, 3, 0.55); if (k) cut(ctx, circle(1110, 560, 26 * k), { fill: C.paper, lift: 5 });
  },
  // 3 穿过去：朝一个洞推近，洞盖满画面时已经在下一场。按指数放大，看着才是匀速
  穿过去(ctx, t) {
    const big = H / 260, z = Math.exp(seg(t, 0.5, 1.6, ease.glide) * Math.log(big)), hole = box(960 - 231, 410, 462, 260);
    ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540); ground(ctx); house(ctx, 960, 900, 3.1, C.paper);
    ctx.clip(poly(hole)); ctx.translate(960, 540); ctx.scale(1 / big, 1 / big); ctx.translate(-960, -540); // 洞里的下一场，推到底时正好是原大小
    ground(ctx, C.red); slab(ctx, -50, 820, 2020, 300, shade(C.red, -0.3)); bottle(ctx, 960, 880, 1.8, C.sky); ctx.restore();
  },
  // 4 挡住再换：近处一样大东西横过，全盖住的那两帧换掉背景。主角的位置和速度不变
  挡住再换(ctx, t) {
    const x = lerp(W + 100, -2700, seg(t, 0.75, 1.45, ease.linear)), 换了 = x < -200;
    ground(ctx, 换了 ? C.gold : C.bg); slab(ctx, -50, 860, 2020, 300, 换了 ? C.bg : C.sky);
    if (换了) for (let i = 0; i < 4; i++) house(ctx, 260 + i * 470, 862, 1.3, C.paper, i);
    bottle(ctx, lerp(560, 1360, t / 2.4), 900, 1.3);
    slab(ctx, x, -60, 2500, 1200, C.ink, { lift: 40 });
  },
  // 5 蓄力，冲，撞，余波：先往反方向收，停两帧，再砸。闪、震、碎三样同一帧到
  蓄力再砸(ctx, t) {
    const HIT = 1.05, a = t - HIT, y = keys(t, [[0.15, 560], [0.75, 330, ease.glide], [0.9, 322], [HIT, 860, ease.leave]]);
    const 震 = a > 0 ? 20 * Math.exp(-a * 9) : 0, 扁 = a > 0 ? 1 - 0.22 * Math.exp(-a * 14) * Math.cos(a * 34) : 1 + 0.12 * seg(t, 0.9, HIT);
    ctx.save(); ctx.translate(震 * Math.sin(a * 70), 震 * Math.cos(a * 61)); ground(ctx); slab(ctx, -80, 860, 2080, 300, C.sky);
    for (let i = 0; a > 0 && i < 26; i++) { // 碎片的位置由编号和时间直接算出：有阻力地飞开，再落地
      const d = (hash(i, 1) - 0.5) * 2, v = 500 + 900 * hash(i, 2) ** 1.6, go = (1 - Math.exp(-3 * a)) / 3, px = 960 + d * v * go * 2, py = Math.min(856, 850 - v * 1.5 * go + 1500 * a * a);
      ctx.save(); ctx.translate(px, py); ctx.rotate(py < 856 ? a * 9 * d : d); slab(ctx, -26, -18, 60 * (0.4 + hash(i, 3)), 36, i % 3 ? C.gold : C.paper, { lift: 3, seed: i }); ctx.restore();
    }
    ctx.translate(960, y); ctx.scale(2 - 扁, 扁); cut(ctx, rough(box(-190, -300, 380, 300), 9, 4), { fill: C.red, lift: a > 0 ? 6 : 34 }); ctx.restore();
    if (a > 0) { ctx.fillStyle = `rgba(255,246,220,${0.55 * Math.exp(-a * 16)})`; ctx.fillRect(0, 0, W, H); }
  },
  // 6 错开：一串东西接连动，间隔不要全一样；上一个走到一半，下一个就起步
  错开(ctx, t) {
    ground(ctx); let at = 0.25;
    for (let i = 0; i < 7; i++) { at += 0.06 + 0.07 * hash(i, 8); const p = spring(t - at, 2.6, 0.62), x = 300 + i * 220, h = 300 + 260 * hash(i, 3); contact(ctx, x, 902, 240 * p); ctx.save(); ctx.translate(x, 900); ctx.scale(1, Math.max(0.02, p)); slab(ctx, -84, -h, 168, h, i === 4 ? C.red : C.paper, { lift: 10, seed: i }); ctx.restore(); }
  },
  // 7 慢半拍：后面每一节，走的都是头在一会儿之前的位置
  慢半拍(ctx, t) {
    const 头 = (s) => [lerp(-250, 2100, s / 2.4), 520 + 190 * Math.sin(s * 3.4)]; ground(ctx);
    const 尾 = Array.from({ length: 16 }, (_, i) => 头(t - 0.1 - i * 0.045)); ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.stroke(smooth(尾));
    尾.forEach(([x, y], i) => { if (i % 3 === 2) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 5 - i * 0.5) * 0.6); cut(ctx, [[0, 0], [44, -26], [44, 26], [0, 0], [-44, -26], [-44, 26], [0, 0]], { fill: C.gold, lift: 7 }); ctx.restore(); } });
    const [x, y] = 头(t), [x2, y2] = 头(t - 0.05); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y - y2, x - x2)); cut(ctx, [[170, 0], [0, 130], [-150, 0], [0, -130], [170, 0]], { fill: C.red, lift: 22 }); ctx.restore();
  },
  // 8 堆起来：一枚枚落下，越落越密；堆高了，镜头跟着往上让
  堆起来(ctx, t) {
    const N = 13, 落 = (i) => 0.2 + 1.5 * (1 - (1 - i / N) ** 1.7), n = Array.from({ length: N }, (_, i) => i).filter((i) => t > 落(i)).length;
    let 升 = 0; for (let i = 5; i < N; i++) 升 += 34 * seg(t, 落(i), 落(i) + 0.3); ground(ctx); ctx.save(); ctx.translate(0, 升 * 0.45);
    slab(ctx, -50, 900, 2020, 900, C.sky); contact(ctx, 960, 904, 420); for (let i = 0; i < N; i++) { const f = clamp((落(i) - t) / 0.28); if (f < 1) coin(ctx, 960 + 46 * (hash(i, 4) - 0.5), 900 - i * 34 - 900 * f * f - 900 * f * 0.4, 1.5); }
    if (n) contact(ctx, 960, 900 - n * 34 + 4, 300, 20, 0.25); ctx.restore();
  },
  // 9 聚成形：先把字画到小画布上取点当目标，再让每一片从散开的位置走过去
  聚成形(ctx, t) {
    ground(ctx);
    const 点 = (layer('字点', 480, 270, (c) => { text(c, '反', 240, 222, { size: 250, weight: 900, align: 'center', role: 'decor' }); c.pts = []; const d = c.getImageData(0, 0, 480, 270).data; for (let y = 0; y < 270; y += 7) for (let x = 0; x < 480; x += 7) if (d[(y * 480 + x) * 4 + 3] > 120) c.pts.push([x * 4, y * 4]); }).getContext('2d')).pts;
    点.forEach(([x, y], i) => { const a = 0.2 + 0.5 * hash(i, 1), p = seg(t, a, a + 0.8), x0 = x + 1500 * (hash(i, 2) - 0.5), y0 = y + 1100 * (hash(i, 3) - 0.5), r = (1 - p) * 5 * hash(i, 4); ctx.save(); ctx.translate(lerp(x0, x, p), lerp(y0, y, p) - 120 * Math.sin(Math.PI * p)); ctx.rotate(r); ctx.fillStyle = 'rgba(8,20,22,.35)'; ctx.fillRect(-8, -6, 26, 26); ctx.fillStyle = i % 9 ? C.paper : C.red; ctx.fillRect(-13, -13, 26, 26); ctx.restore(); });
  },
  // 10 撕开：同一条裂口，左右两半对得上；先掀一下，再撕，中间顿一次
  撕开(ctx, t) {
    ground(ctx, C.red); slab(ctx, -50, 820, 2020, 300, shade(C.red, -0.3)); bottle(ctx, 960, 900, 1.7, C.sky);
    const p = keys(t, [[0.35, 0], [0.6, 0.14, ease.arrive], [0.78, 0.17], [1.5, 1, ease.leave]]), 缝 = Array.from({ length: 46 }, (_, i) => [960 + 60 * (hash(i, 6) - 0.5) + 70 * Math.sin(i * 0.5), -820 + i * 43]);
    for (const s of [-1, 1]) { const 边 = 缝.map(([x, y], i) => [x + s * 9 * hash(i, 9), y]), side = s < 0 ? -80 : W + 80; ctx.save(); ctx.translate(960, 1300); ctx.rotate(s * 0.9 * p); ctx.translate(-960 + s * 700 * p, -1300); cut(ctx, [...边, [side, 1160], [side, -820], 边[0]], { fill: C.paper, lift: 6 + 40 * p, torn: 16, seed: 3 }); ctx.save(); ctx.clip(poly([...边, [side, 1160], [side, -820]])); house(ctx, 960, 900, 2.6, C.gold); ctx.restore(); ctx.restore(); }
  },
  // 11 只看这一个：镜头推到位就停；别的压暗，不是把它加亮
  只看这一个(ctx, t) {
    const p = seg(t, 0.5, 1.2, ease.glide), cam = { x: lerp(960, 1290, p), y: lerp(540, 640, p), zoom: lerp(1, 1.9, p) };
    view(ctx, cam, W, H, () => {
      ctx.save(); ctx.translate(-480, -270); ctx.scale(1.5, 1.5); ground(ctx); ctx.restore(); slab(ctx, -600, 860, 3200, 500, C.sky); for (let i = 0; i < 5; i++) if (i !== 3) bottle(ctx, 300 + i * 330, 900, 1, C.paper);
      ctx.fillStyle = `rgba(12,28,30,${0.62 * p})`; ctx.fillRect(-900, -600, 4000, 2400); bottle(ctx, 1290, 900 - 26 * spring(t - 1.2, 2.2, 0.5), 1, C.red);
    });
  },
  // 12 反过来：同样两样东西对调位置，走弧线，一上一下错开；路也跟着掉头
  反过来(ctx, t) {
    ground(ctx); slab(ctx, -50, 860, 2020, 300, C.sky); const p = seg(t, 0.7, 1.45), 弧 = Math.sin(Math.PI * p), x1 = lerp(430, 1490, p), x2 = lerp(1490, 430, p);
    ctx.save(); ctx.translate(960, 560); ctx.scale(lerp(1, -1, p) || 0.01, 1); cut(ctx, [[-60, -34], [120, -34], [120, -100], [270, 0], [120, 100], [120, 34], [-250, 34], [-250, -34], [-60, -34]], { fill: C.gold, lift: 10 }); ctx.restore();
    house(ctx, x1, 890 - 240 * 弧, 1.7, C.paper); bottle(ctx, x2, 900 + 90 * 弧, 1.35 + 0.35 * 弧);
  },
};
const names = Object.keys(moves);
export default {
  w: W, h: H, fps: 30, dur: names.length * EACH, kind: '动作示范',
  shots: names.map((n, i) => ({ id: n, from: i * EACH, to: (i + 1) * EACH, what: n, view: ['全场', '主角', '细节'][i % 3], hero: '示范', cam: ['跟随', '停', '快推'][i % 3], why: '示范', carry: '示范片，每段各自独立' })),
  events: names.map((n, i) => ({ t: i * EACH + 1, what: n })), audio: null, async load() {},
  shutter: (t) => { const i = Math.floor(t / EACH), s = t % EACH; return (i === 3 && s > 0.7 && s < 1.5) || (i === 4 && s > 0.88 && s < 1.4) || i === 6 || (i === 7 && s < 2) ? 6 : 1; },
  draw(ctx, t) { const i = Math.min(names.length - 1, Math.floor(t / EACH + 1e-6)); moves[names[i]](ctx, t - i * EACH); },
};
