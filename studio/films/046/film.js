// 046 胶片带与连环画：四格连环画，机器人给蔫掉的苗浇“超级肥料”。镜头按格距一下一下跳，格里的事在停住时发生，最后的向日葵撑破画格。
import { seg, ease, keys, clamp, lerp, hash, text, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.6;
const PW = 1240, PH = 800, PITCH = 1300, TOP = 140;
const INK = '#171412', RED = '#e8392c', BLUE = '#1f6fd1', YEL = '#ffd21f', GRN = '#2e9e4b', SKY = '#6cc6f5', PAPER = '#fbf9f2';
const MOVES = [[1.08, 1.30], [2.36, 2.58], [3.62, 3.86]];       // 每次跳一格

const camX = (t) => MOVES.reduce((x, [a, b]) => x + PITCH * seg(t, a, b, ease.move) + (t > b ? 16 * Math.exp(-(t - b) * 14) * Math.sin((t - b) * 30) : 0), 0);

function shape(c, fill, lw = 7) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function box(c, x, y, w, h, r, fill, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); shape(c, fill, lw); }
function disc(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); shape(c, fill, lw); }
function poly(c, pts, fill, lw) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); shape(c, fill, lw); }
function dots(c, color, gap, rmax, weight) {                  // 网点：半径随位置渐变
  c.fillStyle = color;
  for (let j = 0, y = 0; y <= PH + gap; y += gap * 0.87, j++) for (let x = (j % 2) * gap / 2; x <= PW + gap; x += gap) {
    const r = rmax * clamp(weight(x / PW, y / PH), 0, 1);
    if (r > 0.6) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  }
}
function rays(c, x, y, n, c1, spin) {
  c.fillStyle = c1;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + spin, d = Math.PI / n; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 1600, a, a + d); c.fill(); }
}
function burstWord(c, s, x, y, size, k, rot, fill = YEL) {
  if (k <= 0) return;
  const g = spring(k, 3.2, 0.5);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(g, g);
  c.font = `900 ${size}px "Noto Sans SC","Microsoft YaHei",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * 0.26; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = fill; c.fillText(s, 0, 0);
  c.restore();
}
function caption(c, s, x, y) {
  c.font = '900 58px "Noto Sans SC","Microsoft YaHei",sans-serif';
  const w = c.measureText(s).width + 64;
  box(c, x + 8, y + 10, w, 96, 6, INK, 0); box(c, x, y, w, 96, 6, '#fff2a8', 6);
  text(c, s, x + 32, y + 69, { size: 58, weight: 900, fill: INK });
}
// 机器人：原点在两脚之间
function robot(c, x, y, s, { eyes = 'dot', handL, handR, tilt = 0, droop = 0, look = 0 }) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sx of [-1, 1]) { box(c, sx * 62 - 24, -92, 48, 70, 14, '#aab4bd'); box(c, sx * 66 - 52, -36, 104, 40, 20, BLUE); }
  c.translate(0, -90); c.rotate(tilt * 0.5);
  box(c, -115, -200, 230, 206, 44, RED);
  box(c, -70, -162, 140, 92, 18, '#fff2c9');
  disc(c, -36, -116, 22, YEL); disc(c, 30, -116, 22, BLUE);
  c.beginPath(); c.moveTo(-36, -116); c.lineTo(-24, -130); shape(c, null, 6);
  for (let i = 0; i < 4; i++) disc(c, -48 + i * 32, -38, 8, INK, 0);
  const arm = (sx, hand) => {
    const sxp = sx * 112, syp = -150, [hx, hy] = hand || [sx * 170, -20];
    const mx = (sxp + hx) / 2 + sx * 62, my = (syp + hy) / 2 + 30;
    for (const [lw, col] of [[46, INK], [32, '#c3ccd4']]) { c.beginPath(); c.moveTo(sxp, syp); c.quadraticCurveTo(mx, my, hx, hy); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
    for (let i = 1; i < 5; i++) { const u = i / 5, px = (1 - u) ** 2 * sxp + 2 * u * (1 - u) * mx + u * u * hx, py = (1 - u) ** 2 * syp + 2 * u * (1 - u) * my + u * u * hy; disc(c, px, py, 4, INK, 0); }
    disc(c, hx, hy, 34, BLUE); disc(c, hx, hy, 12, '#cfe6ff', 5);
  };
  arm(-1, handL); arm(1, handR);
  c.translate(0, -212); c.rotate(tilt);
  box(c, -34, -10, 68, 30, 8, '#aab4bd');
  box(c, -150, -196, 300, 196, 62, '#dfe6ec');
  for (const sx of [-1, 1]) box(c, sx * 160 - 18, -128, 36, 74, 16, BLUE);
  box(c, -116, -168, 232, 138, 40, '#14233b');
  c.save(); c.translate(look * 14, 0);
  c.strokeStyle = '#7ef2ff'; c.fillStyle = '#7ef2ff'; c.lineWidth = 14; c.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const ex = sx * 52, ey = -102;
    if (eyes === 'dot') { c.beginPath(); c.ellipse(ex, ey, 22, 30, 0, 0, Math.PI * 2); c.fill(); }
    else if (eyes === 'sad') { c.beginPath(); c.moveTo(ex - 28, ey + (sx < 0 ? 4 : -18)); c.lineTo(ex + 28, ey + (sx < 0 ? -18 : 4)); c.stroke(); c.beginPath(); c.arc(ex, ey + 14, 12, 0, Math.PI * 2); c.fill(); }
    else if (eyes === 'happy') { c.beginPath(); c.arc(ex, ey + 14, 28, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
    else { c.beginPath(); c.arc(ex, ey, 32, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(ex, ey, 8, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
  const ax = droop * 62, ay = -262 + droop * 40;
  c.beginPath(); c.moveTo(0, -196); c.quadraticCurveTo(0, -240, ax, ay); shape(c, null, 9); disc(c, ax, ay, 22, RED);
  c.restore();
}
function leaf(c, x, y, len, ang, fill = GRN) {
  if (len <= 1) return;
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -len * 0.42, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.36, 0, 0); shape(c, fill, Math.min(7, len * 0.08));
  c.beginPath(); c.moveTo(len * 0.05, 0); c.quadraticCurveTo(len * 0.5, -len * 0.04, len * 0.86, 0); shape(c, null, Math.min(5, len * 0.05));
  c.restore();
}
function stem(c, pts, w) {
  for (const [lw, col] of [[w + 14, INK], [w, '#3cb45c']]) { c.beginPath(); c.moveTo(...pts[0]); c.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
}
function pot(c, x, y, s = 1) {                              // y 是盆底
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-92, -118], [92, -118], [66, 0], [-66, 0]], '#e06a35');
  box(c, -110, -150, 220, 42, 12, '#f08443');
  c.beginPath(); c.ellipse(0, -146, 86, 10, 0, 0, Math.PI * 2); shape(c, '#5a3320', 5);
  c.restore();
}
function table(c) { box(c, -20, 700, PW + 40, 130, 0, '#b96b3a'); c.beginPath(); c.moveTo(0, 726); c.lineTo(PW, 726); shape(c, null, 4); }

// —— 四格。u 是镜头停到这一格以后过了多久 ——
const PANELS = [
  (c, u) => {                                               // 蔫了
    c.fillStyle = '#ffd94a'; c.fillRect(0, 0, PW, PH); dots(c, '#f2a20c', 26, 11, (x, y) => (y - 0.25) * 1.25);
    box(c, 850, 90, 290, 260, 10, '#bfe8ff'); c.beginPath(); c.moveTo(995, 90); c.lineTo(995, 350); c.moveTo(850, 220); c.lineTo(1140, 220); shape(c, null, 7);
    table(c);
    const sag = seg(u, 0.1, 0.7, ease.glide);
    robot(c, 420, 712, 1.12, { eyes: u < 0.32 ? 'dot' : 'sad', tilt: 0.14 * sag, droop: sag, look: 1, handR: [190, -60 + 30 * sag] });
    pot(c, 860, 702, 1.1);
    const tip = [860 + 40 + 80 * sag, 440 + 75 * sag];
    stem(c, [[860, 540], [850, 420], [890 + 40 * sag, 380 + 30 * sag], tip], 20);
    leaf(c, 857, 490, 112, Math.PI - 0.15 - 0.55 * sag, '#b7b23c'); leaf(c, tip[0], tip[1], 100, 1.0 + 0.45 * sag, '#b7b23c');
    burstWord(c, '唉……', 770, 215, 104, u - 0.42, -0.08, '#ffffff');
    caption(c, '周一，它蔫了。', 34, 32);
  },
  (c, u) => {                                               // 浇肥料
    c.fillStyle = '#9fdcf7'; c.fillRect(0, 0, PW, PH); rays(c, 830, 560, 18, '#c9edfb', u * 0.25); dots(c, '#2f8fd0', 24, 8, (x, y) => 0.85 - y * 1.1 - x * 0.3);
    table(c);
    const pour = seg(u, 0.08, 0.36, ease.move), bx = 670 + 50 * pour, by = 280, ang = 2.05 * pour;
    robot(c, 320, 712, 1.12, { eyes: u < 0.4 ? 'dot' : 'happy', tilt: -0.05, look: 1, handR: [(bx - 320) / 1.12 - 40, (by - 712) / 1.12 + 92] });
    pot(c, 870, 702, 1.1);
    stem(c, [[870, 540], [862, 450], [930, 420], [968, 500]], 20); leaf(c, 868, 494, 108, Math.PI - 0.7, '#b7b23c'); leaf(c, 968, 500, 96, 1.4, '#b7b23c');
    c.save(); c.translate(bx, by); c.rotate(ang);
    box(c, -34, -188, 68, 62, 10, RED); box(c, -108, -140, 216, 268, 40, '#7b3fc4'); box(c, -92, -82, 184, 152, 14, '#fff7df');
    c.save(); c.translate(0, -6); c.rotate(-ang); text(c, '超级', 0, -10, { size: 58, weight: 900, fill: INK, align: 'center' }); text(c, '肥料', 0, 52, { size: 58, weight: 900, fill: INK, align: 'center' }); c.restore();
    c.restore();
    const mouth = [bx + Math.sin(ang) * 190, by - Math.cos(ang) * 190];
    for (let i = 0; i < 6; i++) {
      const tau = u - 0.34 - i * 0.11; if (tau < 0) continue;
      const x = mouth[0] + 90 * tau, y = mouth[1] + 90 * tau + 900 * tau * tau;
      if (y > 540) { const q = tau - (Math.sqrt(8100 + 3600 * (540 - mouth[1])) - 90) / 1800; if (q < 0.16) for (let k = 0; k < 5; k++) disc(c, x + (k - 2) * 38 * (1 + q * 4), 545 - 60 * Math.sin(q / 0.16 * Math.PI) - Math.abs(k - 2) * -6, 9, '#c77dff', 4); continue; }
      c.beginPath(); c.moveTo(x - 6, y - 34); c.quadraticCurveTo(x + 24, y + 4, x, y + 18); c.quadraticCurveTo(x - 24, y + 4, x - 6, y - 34); shape(c, '#c77dff', 6);
    }
    burstWord(c, '咕嘟！', 1075, 250, 104, u - 0.45, 0.12, '#ffffff');
    caption(c, '浇一点点……', 34, 32);
  },
  (c, u) => {                                               // 蹿起来
    const shakeK = u > 0.1 ? Math.exp(-(u - 0.1) * 3) : 0, jx = (hash(Math.floor(u * 30)) - 0.5) * 26 * shakeK;
    c.fillStyle = '#ff6a4a'; c.fillRect(0, 0, PW, PH); c.save(); c.translate(jx, 0);
    rays(c, 760, 620, 26, '#ffc53d', -u * 0.3); dots(c, '#d32d1f', 24, 9, (x, y) => (Math.hypot(x - 0.6, y - 0.75) - 0.35) * 1.7);
    table(c);
    robot(c, 270, 712, 0.98, { eyes: u < 0.12 ? 'happy' : 'wow', tilt: -0.22 * seg(u, 0.1, 0.35), droop: -0.6 * seg(u, 0.1, 0.3), look: 1, handL: [-190, -150 - 90 * seg(u, 0.12, 0.3, ease.arrive)], handR: [200, -150 - 90 * seg(u, 0.12, 0.3, ease.arrive)] });
    pot(c, 760, 702, 1.1);
    c.restore();
  },
  (c, u) => {                                               // 第二天
    c.fillStyle = SKY; c.fillRect(0, 0, PW, PH); dots(c, '#2a86d6', 24, 9, (x, y) => 0.8 - y * 1.25);
    for (const [x, y, s] of [[170, 300, 1], [1100, 520, 0.8], [330, 560, 0.62]]) { c.beginPath(); for (const [dx, dy, r] of [[-70, 8, 48], [0, -20, 68], [72, 6, 52]]) c.arc(x + dx * s + u * 14 * s, y + dy * s, r * s, 0, Math.PI * 2); shape(c, '#ffffff', 6); c.beginPath(); for (const [dx, dy, r] of [[-70, 8, 43], [0, -20, 63], [72, 6, 47]]) c.arc(x + dx * s + u * 14 * s, y + dy * s, r * s, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); }
    let x = -20; for (let i = 0; x < PW; i++) { const w = 120 + hash(i + 3) * 90, h = 70 + hash(i + 11) * 80; box(c, x, PH - h, w, h + 20, 4, ['#e8774a', '#f0b33c', '#7f9fd8', '#c7564b'][i % 4]); poly(c, [[x - 8, PH - h], [x + w / 2, PH - h - 46], [x + w + 8, PH - h]], '#8d3b34'); for (let k = 0; k < 3; k++) box(c, x + 16 + k * (w - 52) / 2, PH - h + 22, 22, 28, 3, '#fff2a8', 4); x += w + 6; }
  },
];

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底的连环画',
  shots: [{ id: '四格', from: 0, to: DUR, what: '机器人给蔫苗浇超级肥料，第二天长成撑破画格的向日葵', view: '主角', hero: '机器人和向日葵', cam: '逐格跳', why: '一格一件事，跳得快停得住' }],
  events: [{ t: 1.19, what: '跳到第二格' }, { t: 2.47, what: '跳到第三格' }, { t: 3.74, what: '跳到第四格' }, { t: 4.1, what: '向日葵张开' }],
  async load() { await document.fonts.load('900 58px "Noto Sans SC"'); },
  shutter: () => 8,
  draw(ctx, t) {
    const zoom = 1 - 0.085 * seg(t, 3.62, 4.3, ease.move), cx = camX(t);
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(960, 540); ctx.scale(zoom, zoom); ctx.translate(-960, -540 + 24 * seg(t, 3.62, 4.3, ease.move));
    const X = (i) => 960 - PW / 2 + i * PITCH - cx;
    const since = [t, t - MOVES[0][1] + 0.05, t - MOVES[1][1] + 0.05, t - MOVES[2][1] + 0.05];
    for (let i = 0; i < 4; i++) {
      const x = X(i); if (x > W + 300 || x + PW < -300) continue;
      box(ctx, x + 14, TOP + 18, PW, PH, 4, 'rgba(30,22,10,.20)', 0);
      ctx.save(); ctx.translate(x, TOP); ctx.beginPath(); ctx.rect(0, 0, PW, PH); ctx.clip(); PANELS[i](ctx, Math.max(0, since[i])); ctx.restore();
      ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeRect(x, TOP, PW, PH);
    }
    // 第三格的茎从格子里蹿出去
    {
      const u = since[2], x = X(2);
      if (x < W + 300 && x + PW > -700) {
        ctx.save(); ctx.translate(x, TOP);
        const g = seg(u, 0.1, 0.55, ease.arrive), from = [760, 545];
        const p1 = [700, lerp(520, 300, g)], p2 = [900, lerp(500, 120, g)], p3 = [lerp(775, 800, g), lerp(500, -90, g)];
        if (u > 0.02) {
          stem(ctx, [from, p1, p2, p3], 24 + 34 * g);
          const at = (s) => [0, 1].map((k) => (1 - s) ** 3 * from[k] + 3 * s * (1 - s) ** 2 * p1[k] + 3 * s * s * (1 - s) * p2[k] + s ** 3 * p3[k]);
          [[0.24, Math.PI + 0.3], [0.42, -0.25], [0.62, Math.PI - 0.1], [0.8, -0.5]].forEach(([s, a], i) => { const k = spring(u - 0.2 - i * 0.08, 3, 0.45); if (u > 0.2 + i * 0.08) { const [px, py] = at(s * g); leaf(ctx, px, py, 190 * k, a); } });
          const [bx, by] = at(1); disc(ctx, bx, by, 26 + 40 * g, '#7ac943'); for (let i = -2; i <= 2; i++) leaf(ctx, bx + i * 10, by - 20 - 30 * g, 70 * g, -Math.PI / 2 + i * 0.42, YEL);
          if (u < 0.7) for (let i = 0; i < 8; i++) { const sx = 560 + i * 62 + (i > 3 ? 90 : 0); ctx.beginPath(); ctx.moveTo(sx, 640 - 420 * g + hash(i) * 120); ctx.lineTo(sx, 640 - 160 * g + hash(i) * 120); ctx.lineWidth = 9; ctx.strokeStyle = '#fff6e0'; ctx.globalAlpha = 1 - seg(u, 0.45, 0.7); ctx.stroke(); ctx.globalAlpha = 1; }
        }
        burstWord(ctx, '嗖！', 1030, 330, 180, u - 0.18, -0.16);
        caption(ctx, '然后——', 34, 32);
        ctx.restore();
      }
    }
    // 第四格：巨型向日葵撑破画格
    {
      const u = since[3], x = X(3);
      if (x < W + 300) {
        ctx.save(); ctx.translate(x, TOP);
        const open = spring(u - 0.12, 1.5, 0.5), o = u > 0.12 ? open : 0, fx = 800, fy = 330;
        const sway = Math.sin(u * 2.2) * 10 * seg(u, 0.5, 1.2);
        stem(ctx, [[600, PH + 6], [560, 640], [860, 600], [fx + sway, fy]], 62);
        leaf(ctx, 610, 700, 300, Math.PI + 0.42 - sway * 0.002); leaf(ctx, 728, 588, 250, -0.12 + sway * 0.003);
        const R = 250 + 200 * o;
        ctx.save(); ctx.translate(fx + sway, fy); ctx.rotate(0.14 * u);
        for (const [n, len, col, off] of [[22, 1.0, '#f4a70a', 0], [18, 0.82, YEL, 0.17]]) for (let i = 0; i < n; i++) leaf(ctx, Math.cos(i / n * 6.283 + off) * 120, Math.sin(i / n * 6.283 + off) * 120, Math.max(0, R * len - 110), i / n * 6.283 + off, col);
        disc(ctx, 0, 0, 120 + 52 * o, '#7a3f17', 10);
        for (let i = 1; i < 120; i++) { const r = 12.5 * Math.sqrt(i) * (0.72 + 0.28 * o), a = i * 2.39996; disc(ctx, Math.cos(a) * r, Math.sin(a) * r, 6.5, i % 3 ? '#4e2509' : '#c9791f', 0); }
        ctx.restore();
        const wave = Math.sin(u * 11) * 40;
        const bounce = u > 0.2 ? -46 * Math.abs(Math.sin((u - 0.2) * 5.2)) * Math.exp(-(u - 0.2) * 1.4) : 0;
        robot(ctx, fx + sway, fy + 170 + bounce, 0.74, { eyes: 'happy', tilt: Math.sin(u * 5.5) * 0.07, droop: Math.sin(u * 9) * 0.25, handL: [-215, -280 - wave], handR: [215, -280 + wave] });
        burstWord(ctx, '啪！', 1150, 120, 170, u - 0.14, 0.18, RED);
        caption(ctx, '周二。', 34, 32);
        ctx.restore();
      }
    }
    ctx.restore();
  },
};
