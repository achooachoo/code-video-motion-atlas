// 118 专色套印与错版：铁皮饼干盒盖在印机上走过黄、桃红、青三根胶辊，印出一只大公鸡。
// 桃红那根没对准，鸡身露出黄边和红边；停机，拧套准轮，下一张三版合上。
import { seg, ease, keys, clamp, lerp, hash, text, layer, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.2;
const L = 520, PITCH = 640, CY = 545;
const DR = [360, 890, 1420], R = 60;                 // 三根胶辊的位置和半径
const INK = ['#ffd608', '#ff2a7c', '#0096dc'];
const NAME = ['黄版', '桃红版', '青版'];
const OFF = [30, -20];                                // 错版时桃红偏出去的量
const F = '"HarmonyOS Sans SC","Noto Sans SC",sans-serif';
const TA = 1.2, TB = 2.45;                            // 停机和开机

// 传送带走过的距离：停机前后各匀速 400 像素每秒，起停有 0.12 秒缓冲
const V = 400;
const travel = (t) => keys(t, [[0, 0], [TA - 0.12, V * (TA - 0.12), (p) => p], [TA + 0.06, V * TA - 14, ease.arrive], [TA + 0.14, V * TA, ease.arrive],
  [TB, V * TA], [TB + 0.16, V * TA + 32, (p) => p * p], [4.9, V * TA + 32 + V * (4.9 - TB - 0.16), (p) => p], [5.3, 1580, ease.arrive]]);
const lidX = (k, s) => 800 - k * PITCH + s;          // 第 k 张盖子中心
// 套准：拧轮子时从偏到正
const fix = (t) => seg(t, 1.5, 2.2, ease.move);

// —— 三张印版 ——
function plate(k) {
  return layer('plate' + k, L, L, (g) => {
    g.translate(L / 2, L / 2); g.fillStyle = g.strokeStyle = INK[k]; g.lineCap = 'round'; g.lineJoin = 'round';
    const path = (fn) => { g.beginPath(); fn(); g.fill(); };
    const circle = (x, y, r) => path(() => g.arc(x, y, r, 0, 7));
    const feather = (x, y, c1x, c1y, ex, ey, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(c1x, c1y, ex, ey); g.stroke(); };
    const wing = () => path(() => { g.moveTo(-40, -6); g.bezierCurveTo(10, -34, 84, -14, 88, 10); g.bezierCurveTo(70, 26, 76, 30, 58, 36); g.bezierCurveTo(56, 52, 38, 50, 22, 56); g.bezierCurveTo(-14, 66, -44, 34, -40, -6); });
    const body = () => path(() => { g.moveTo(-118, 4); g.bezierCurveTo(-130, -40, -96, -62, -88, -92); g.bezierCurveTo(-80, -150, -6, -150, -4, -92); g.bezierCurveTo(0, -46, 34, -30, 92, -46); g.bezierCurveTo(104, 40, 60, 104, -22, 104); g.bezierCurveTo(-84, 102, -110, 58, -118, 4); });
    const comb = () => { circle(-80, -140, 22); circle(-50, -154, 27); circle(-18, -142, 22); path(() => g.rect(-90, -146, 84, 20)); path(() => { g.moveTo(-102, -66); g.bezierCurveTo(-132, -42, -126, -6, -104, -10); g.bezierCurveTo(-86, -14, -88, -44, -90, -68); }); };
    // 尾羽六根：颜色靠版与版叠出来
    const TAIL = [[[60, -30, 60, -190, 176, -170, 40], [0, 2]], [[72, -18, 120, -170, 224, -112, 40], [2]], [[76, -2, 160, -120, 226, -40, 40], [1, 2]], [[74, 14, 180, -60, 214, 34, 38], [0, 2]], [[66, 30, 170, -2, 180, 88, 34], [1]], [[40, -40, 30, -150, 112, -190, 30], [1, 2]]];
    for (const [f, ks] of TAIL) if (ks.includes(k)) feather(...f);
    if (k === 0) {                                                   // 黄：身子、嘴、脚、日头、草地
      g.globalAlpha = 0.55; circle(-112, -128, 76); g.globalAlpha = 1;
      body(); path(() => { g.moveTo(-112, -100); g.lineTo(-160, -82); g.lineTo(-108, -66); });
    }
    if (k === 1) {                                                   // 桃红：身子（和黄叠成朱红）、冠子
      body(); g.globalCompositeOperation = 'destination-out'; wing(); g.globalCompositeOperation = 'source-over'; comb();   // 翅膀处不印红，留给黄和青叠成绿
    }
    if (k === 2) {                                                   // 青：翅膀、草地
      wing();
    }
    // 脚：黄加桃红
    if (k < 2) { g.lineWidth = 12; for (const x of [-44, 14]) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 140); g.moveTo(x - 24, 150); g.lineTo(x, 138); g.lineTo(x + 24, 150); g.moveTo(x, 138); g.lineTo(x + 2, 154); g.stroke(); } }
    // 草地：黄加青
    if (k !== 1) path(() => { g.moveTo(-190, 162); for (let x = -190; x <= 190; x += 38) g.quadraticCurveTo(x + 19, 134 + (x % 76 ? 8 : 0), x + 38, 162); g.lineTo(190, 170); g.lineTo(-190, 170); });
    // 眼睛：先在三版上挖白，再各印一个黑点
    g.globalCompositeOperation = 'destination-out'; circle(-58, -92, 21);
    g.lineWidth = 7; g.beginPath(); g.moveTo(-18, 8); g.quadraticCurveTo(14, 46, 60, 18); g.stroke(); g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(20, 22, 66, 4); g.stroke();
    g.globalCompositeOperation = 'source-over'; circle(-62, -92, 11);
    // 盒盖上的字：桃红加青叠成深紫
    if (k > 0) { g.font = `900 58px ${F}`; g.textAlign = 'center'; g.fillText('金鸡报晓', 0, 228); }
    // 套准十字
    g.lineWidth = 4;
    for (const [x, y] of [[-205, -205], [205, -205]]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.moveTo(x - 26, y); g.lineTo(x + 26, y); g.moveTo(x, y - 26); g.lineTo(x, y + 26); g.stroke(); }
    // 印油的小气孔
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.25 + 0.6 * hash(i, 7 + k); g.fillRect((hash(i, 1 + k * 9) - 0.5) * L, (hash(i, 2 + k * 9) - 0.5) * L, 1.6 + hash(i, 3) * 1.8, 1.6 + hash(i, 4) * 1.8); }
  });
}

function bench(ctx, s, ox) {
  // 车间台面
  const bg = ctx.createLinearGradient(0, 0, W * 0.4, H); bg.addColorStop(0, '#e6f4e8'); bg.addColorStop(1, '#a9d3bf');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // 窗光
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fffdf0';
  for (const x of [-120, 300]) { ctx.beginPath(); ctx.moveTo(x - ox * 0.6, 0); ctx.lineTo(x + 250 - ox * 0.6, 0); ctx.lineTo(x + 760 - ox * 0.6, H); ctx.lineTo(x + 510 - ox * 0.6, H); ctx.fill(); }
  ctx.restore();
  // 传送带
  ctx.fillStyle = '#6f7f8c'; ctx.fillRect(0, 232, W, 626);
  const off = ((s - ox) % 46 + 46) % 46;
  for (let x = off - 46; x < W; x += 46) { ctx.fillStyle = '#62727f'; ctx.fillRect(x, 232, 20, 626); ctx.fillStyle = '#8393a0'; ctx.fillRect(x + 20, 232, 3, 626); }
  const sh = ctx.createLinearGradient(0, 232, 0, 290); sh.addColorStop(0, 'rgba(10,25,35,.45)'); sh.addColorStop(1, 'rgba(10,25,35,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 232, W, 58);
  // 两条钢轨和铆钉
  for (const y of [196, 858]) {
    const m = ctx.createLinearGradient(0, y, 0, y + 36); m.addColorStop(0, '#f4f7f8'); m.addColorStop(0.45, '#b9c4ca'); m.addColorStop(1, '#6d7a83');
    ctx.fillStyle = m; ctx.fillRect(0, y, W, 36);
    for (let x = ((-ox % 160) + 160) % 160 - 160; x < W + 20; x += 160) { ctx.fillStyle = '#5c6870'; ctx.beginPath(); ctx.arc(x + 40, y + 18, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#e8eef0'; ctx.beginPath(); ctx.arc(x + 38.5, y + 16.5, 3, 0, 7); ctx.fill(); }
  }
}

function lid(ctx, k, cx, ox) {
  const x = cx - L / 2, y = CY - L / 2;
  if (cx - ox > W + L || cx - ox < -L) return;
  ctx.save(); ctx.shadowColor = 'rgba(8,20,30,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetX = 14; ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#c3ccd2'; ctx.beginPath(); ctx.roundRect(x, y, L, L, 52); ctx.fill(); ctx.restore();
  // 铁皮卷边
  const rim = ctx.createLinearGradient(x, y, x + L, y + L); rim.addColorStop(0, '#ffffff'); rim.addColorStop(0.28, '#aab6bd'); rim.addColorStop(0.5, '#eef3f5'); rim.addColorStop(0.75, '#8b979f'); rim.addColorStop(1, '#cfd8dd');
  ctx.fillStyle = rim; ctx.beginPath(); ctx.roundRect(x, y, L, L, 52); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 16, y + 16, L - 32, L - 32, 38); ctx.fillStyle = '#fbf8ef'; ctx.fill(); ctx.clip();
  // 走过哪根胶辊，哪一版就印到哪里
  ctx.globalCompositeOperation = 'multiply';
  for (let c = 0; c < 3; c++) {
    const from = DR[c];
    if (x + L <= from) continue;
    const bad = c === 1 && k <= 0;
    ctx.save(); ctx.beginPath(); ctx.rect(from, y - 40, x + L - from + 60, L + 80); ctx.clip();
    ctx.drawImage(plate(c), x + (bad ? OFF[0] : 0), y + (bad ? OFF[1] : 0));
    ctx.restore();
  }
  ctx.restore();
  // 铁皮反光：随盖子走动扫过去
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 16, y + 16, L - 32, L - 32, 38); ctx.clip();
  const gx = x + ((1500 - cx) * 0.55) % (L * 2);
  const gl = ctx.createLinearGradient(gx, y, gx + 260, y + 140); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(x, y, L, L);
  ctx.strokeStyle = 'rgba(70,90,100,.28)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x + 18, y + 18, L - 36, L - 36, 36); ctx.stroke();
  ctx.restore();
}

function drum(ctx, c, s, t) {
  const X = DR[c], nudge = c === 1 ? 1 - fix(t) : 0, dx = nudge * 8, dy = -nudge * 14;
  ctx.save();
  // 胶辊压在盖子上的影子
  const sh = ctx.createLinearGradient(X + R - 6, 0, X + R + 44, 0); sh.addColorStop(0, 'rgba(8,20,30,.42)'); sh.addColorStop(1, 'rgba(8,20,30,0)');
  ctx.fillStyle = sh; ctx.fillRect(X + R - 6, 232, 50, 626);
  ctx.translate(dx, dy);
  const shade = ctx.createLinearGradient(X - R, 0, X + R, 0);
  const base = INK[c];
  shade.addColorStop(0, '#2a2e33'); shade.addColorStop(0.1, base); shade.addColorStop(0.34, base); shade.addColorStop(1, '#2a2e33');
  ctx.fillStyle = shade; ctx.beginPath(); ctx.roundRect(X - R, 168, R * 2, 750, 16); ctx.fill();
  const hl = ctx.createLinearGradient(X - R, 0, X + R, 0); hl.addColorStop(0.16, 'rgba(255,255,255,0)'); hl.addColorStop(0.3, 'rgba(255,255,255,.55)'); hl.addColorStop(0.46, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl; ctx.fillRect(X - R, 176, R * 2, 734);
  // 辊面上的缝线跟着转
  for (let i = 0; i < 3; i++) { const a = s / R + (i * Math.PI * 2) / 3, co = Math.cos(a); if (co <= 0) continue; ctx.fillStyle = `rgba(20,20,30,${0.28 * co})`; ctx.fillRect(X + Math.sin(a) * R * 0.95 - 2.5 * co, 178, 5 * co, 730); }
  // 两头的钢帽
  for (const y of [132, 906]) {
    const m = ctx.createLinearGradient(X - 76, 0, X + 76, 0); m.addColorStop(0, '#5b666e'); m.addColorStop(0.32, '#eef3f5'); m.addColorStop(1, '#56616a');
    ctx.fillStyle = m; ctx.beginPath(); ctx.roundRect(X - 76, y, 152, 48, 14); ctx.fill();
    for (const bx of [-52, 52]) { ctx.fillStyle = '#4a545c'; ctx.beginPath(); ctx.arc(X + bx, y + 24, 9, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  // 版名牌
  ctx.save(); ctx.shadowColor = 'rgba(8,20,30,.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.roundRect(X - 100, 962, 200, 74, 37); ctx.fill(); ctx.restore();
  ctx.fillStyle = INK[c]; ctx.beginPath(); ctx.arc(X - 62, 999, 17, 0, 7); ctx.fill();
  text(ctx, NAME[c], X + 24, 1013, { size: 40, weight: 800, fill: '#17222b', align: 'center', family: F });
}

// 套准轮：装在桃红辊头上
function wheel(ctx, t) {
  const X = DR[1] + 4 * (1 - fix(t)), y = 96 - 14 * (1 - fix(t)), a = fix(t) * 5.2;
  ctx.save(); ctx.translate(X, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(8,20,30,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  ctx.strokeStyle = '#d9342b'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 11; for (let i = 0; i < 4; i++) { const an = (i * Math.PI) / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 56, Math.sin(an) * 56); ctx.stroke(); }
  ctx.fillStyle = '#f4f7f8'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(60, 0, 13, 0, 7); ctx.fill();
  ctx.restore();
}

function cross(ctx, x, y, color, s = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.arc(x, y, 30 * s, 0, 7); ctx.moveTo(x - 58 * s, y); ctx.lineTo(x + 58 * s, y); ctx.moveTo(x, y - 58 * s); ctx.lineTo(x, y + 58 * s); ctx.stroke();
}
// 停机时的放大镜：桃红十字挪到黑靶上
function loupe(ctx, t) {
  const show = seg(t, TA - 0.05, TA + 0.25, ease.arrive) * (1 - seg(t, TB, TB + 0.2, ease.leave));
  if (show <= 0) return;
  const x = 1420, y = 470, r = 250 * (t < TB ? spring(t - TA + 0.05, 2.6, 0.7) : show), k = clamp(1 - fix(t), 0, 1);
  ctx.save(); ctx.shadowColor = 'rgba(8,20,30,.45)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20; ctx.fillStyle = '#fbf8ef'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.globalCompositeOperation = 'multiply';
  cross(ctx, x, y - 20, '#1c2a5a', 2.3);
  cross(ctx, x + OFF[0] * 3.6 * k, y - 20 + OFF[1] * 3.6 * k, INK[1], 2.3);
  ctx.restore();
  ctx.strokeStyle = '#35424c'; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  const mm = (3.6 * k).toFixed(1), ok = fix(t) >= 0.999, a = clamp(show * 2 - 1, 0, 1);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ok ? '#178f52' : '#17222b'; ctx.beginPath(); ctx.roundRect(x - 205, y + r - 92, 410, 76, 38); ctx.fill(); ctx.restore();
  text(ctx, ok ? '套准了（示意）' : `偏 ${mm} 毫米（示意）`, x, y + r - 40, { size: 40, weight: 800, fill: '#fff', align: 'center', family: F, alpha: a });
}

function verdict(ctx, x, good, a) {
  if (a <= 0) return;
  const k = spring(a, 2.4, 0.6), y = 936;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(8,20,30,.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
  ctx.fillStyle = good ? '#178f52' : '#d9342b'; ctx.beginPath(); ctx.roundRect(-170, -60, 340, 120, 60); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#fbf8ef'; ctx.beginPath(); ctx.arc(-102, 0, 46, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'multiply';
  if (good) cross(ctx, -102, 0, '#1c2a5a', 0.62);
  else { cross(ctx, -112, 7, INK[0], 0.62); cross(ctx, -92, -8, INK[1], 0.62); cross(ctx, -102, 0, INK[2], 0.62); }
  ctx.globalCompositeOperation = 'source-over';
  text(ctx, good ? '套准' : '错版', 46, 24, { size: 66, weight: 800, fill: '#fff', align: 'center', family: F });
  ctx.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '套印', from: 0, to: DUR, what: '盖子过三根胶辊印出公鸡，桃红偏了，停机调准，下一张合上', view: '全场', hero: '铁皮盒盖上的公鸡', cam: '摇', why: '最后摇过去把错的和对的并排' }],
  events: [{ t: TA, what: '停机' }, { t: 1.5, what: '拧套准轮' }, { t: TB, what: '开机' }, { t: 5.35, what: '错版和套准并排' }],
  async load() { await document.fonts.load(`900 58px ${F}`, '金鸡报晓'); },
  shutter: (t) => (t > 4.2 && t < 5.35 ? 16 : 5),
  draw(ctx, t) {
    const s = travel(t), ox = keys(t, [[0, 0], [4.25, 0], [5.3, 1100, ease.move]]);
    bench(ctx, s, ox);
    ctx.save(); ctx.translate(-ox, 0);
    for (let k = -2; k <= 4; k++) lid(ctx, k, lidX(k, s), ox);
    for (let c = 0; c < 3; c++) drum(ctx, c, s, t);
    wheel(ctx, t);
    ctx.restore();
    loupe(ctx, t);
    verdict(ctx, lidX(1, s) - ox, true, t - 5.35);
    verdict(ctx, lidX(0, s) - ox, false, t - 5.2);
  },
};
