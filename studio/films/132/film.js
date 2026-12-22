// 132 调色过渡与 LUT 混合：同一张“灰蒙蒙”的原片，一条线从左刷到右，变成正午的度假照。
// 右下角的颜色方块说明 LUT 在干什么：挤成一团的颜色被推到新位置。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, hash, noise, layer, text, smooth, poly } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const TAU = Math.PI * 2;

// ---- 调色：原片（log）与成片两条曲线，画面和颜色方块共用 ----
const lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const toLog = (c) => { const l = lum(c); return c.map((v, i) => (l + (v - l) * 0.38) * 0.5 + 0.27 + [-0.012, 0, 0.012][i]); };
const toFinal = (c) => {
  let d = c.map((v) => v + (v * v * (3 - 2 * v) - v) * 0.42);
  const l = lum(d), sh = 1 - sm(0.05, 0.55, l), hi = sm(0.5, 0.95, l);
  d = d.map((v, i) => v * (1 + [-0.12, 0.02, 0.16][i] * sh) * (1 + [0.05, 0.0, -0.09][i] * hi));
  const m = lum(d);
  return d.map((v) => Math.min(1, Math.max(0, m + (v - m) * 1.14)));
};

const FRAG = `
uniform sampler2D S; uniform vec2 R; uniform float wx; out vec4 o;
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec3 toLog(vec3 c){ float l=lum(c); return (vec3(l)+(c-l)*.38)*.5+.27+vec3(-.012,0,.012); }
vec3 toFinal(vec3 c){ vec3 d=c+(c*c*(3.-2.*c)-c)*.42; float l=lum(d), sh=1.-smoothstep(.05,.55,l), hi=smoothstep(.5,.95,l);
  d*=(1.+vec3(-.12,.02,.16)*sh)*(1.+vec3(.05,0,-.09)*hi); float m=lum(d); return clamp(vec3(m)+(d-m)*1.14,0.,1.); }
void main(){ vec2 uv=vec2(gl_FragCoord.x/R.x, 1.-gl_FragCoord.y/R.y); vec3 c=textureLod(S,uv,0.).rgb;
  o=vec4(gl_FragCoord.x<wx?toFinal(c):toLog(c),1.); }`;

let G, P, tex, src, sx;

// ---- 画场景 ----
const blob = (x, cx, cy, rx, ry, col, a = 1) => { x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); x.globalAlpha = 1; };
function plaster(x, w, h) {
  x.fillStyle = '#efe6d6'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const px = hash(i, 1) * w, py = hash(i, 2) * h, r = 6 + 60 * hash(i, 3) ** 2;
    const light = hash(i, 4) > 0.5;
    blob(x, px, py, r, r * (0.4 + 0.5 * hash(i, 5)), light ? '#fffaf0' : '#cdbfa6', 0.05 + 0.06 * hash(i, 6));
  }
  for (let i = 0; i < 700; i++) {      // 抹子划过的弧
    const px = hash(i, 11) * w, py = hash(i, 12) * h, r = 30 + 70 * hash(i, 13), a = hash(i, 14) * TAU;
    x.strokeStyle = hash(i, 15) > 0.5 ? 'rgba(255,252,244,0.35)' : 'rgba(150,135,110,0.14)'; x.lineWidth = 1 + 3 * hash(i, 16);
    x.beginPath(); x.arc(px, py, r, a, a + 0.6 + hash(i, 17)); x.stroke();
  }
  for (let i = 0; i < 9000; i++) { x.fillStyle = hash(i, 21) > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(110,95,70,0.22)'; x.fillRect(hash(i, 22) * w, hash(i, 23) * h, 1.5 + hash(i, 24) * 2, 1.5 + hash(i, 25) * 1.5); }
}
const DOOR = { cx: 1010, w: 440, top: 232, spring: 452, bot: 904 };
const archPath = (x, cx, hw, spring, bot, top) => { x.beginPath(); x.moveTo(cx - hw, bot); x.lineTo(cx - hw, spring); x.ellipse(cx, spring, hw, spring - top, 0, Math.PI, TAU); x.lineTo(cx + hw, bot); x.closePath(); };

function backdrop(x) {
  plaster(x, W, H);
  // 天空和瓦檐
  const sky = x.createLinearGradient(0, 0, 0, 150); sky.addColorStop(0, '#2f79d8'); sky.addColorStop(1, '#8cc4f2');
  x.fillStyle = sky; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 108); x.lineTo(0, 128); x.fill();
  x.save(); x.filter = 'blur(5px)';
  for (let i = 0; i < 46; i++) { const u = hash(i, 101), cx = 190 + u * 300, r = 10 + 24 * Math.sin(Math.PI * u) * (0.5 + 0.5 * hash(i, 102)); blob(x, cx, 58 - r * 0.7 - 8 * hash(i, 103), r * 1.3, r, i % 3 ? '#ffffff' : '#dcebfa', 0.82); }
  x.restore();
  for (let i = 0; i < 36; i++) {
    const tx = i * 56 - 8, ty = 128 - (i * 56 / W) * 20;
    x.fillStyle = 'rgba(70,40,30,0.35)'; x.beginPath(); x.ellipse(tx - 6, ty + 30, 27, 17, 0, 0, Math.PI); x.fill();
    const g = x.createLinearGradient(tx - 28, 0, tx + 28, 0); g.addColorStop(0, '#9e3f22'); g.addColorStop(0.65, '#e27a45'); g.addColorStop(1, '#b65530');
    x.fillStyle = g; x.fillRect(tx - 28, ty - 26, 54, 34); x.beginPath(); x.ellipse(tx - 1, ty + 8, 27, 17, 0, 0, Math.PI); x.fill();
    x.fillStyle = '#5b2615'; x.beginPath(); x.ellipse(tx - 1, ty + 12, 13, 7, 0, 0, TAU); x.fill();
  }
  // 檐下的影子
  const sg = x.createLinearGradient(0, 140, 0, 200); sg.addColorStop(0, 'rgba(70,75,110,0.45)'); sg.addColorStop(1, 'rgba(70,75,110,0)');
  x.fillStyle = sg; x.beginPath(); x.moveTo(0, 144); x.lineTo(W, 122); x.lineTo(W, 185); x.lineTo(0, 205); x.fill();

  // 石门框
  const D = DOOR, hw = D.w / 2;
  x.save(); x.shadowColor = 'rgba(70,60,90,0.5)'; x.shadowBlur = 14; x.shadowOffsetX = -20; x.shadowOffsetY = 20;
  x.fillStyle = '#d9c29a'; archPath(x, D.cx, hw + 62, D.spring, D.bot, D.top - 62); x.fill(); x.restore();
  x.save(); archPath(x, D.cx, hw + 62, D.spring, D.bot, D.top - 62); x.clip();
  for (let i = 0; i < 900; i++) blob(x, D.cx - hw - 70 + hash(i, 31) * (D.w + 140), D.top - 70 + hash(i, 32) * 750, 4 + 14 * hash(i, 33), 3 + 9 * hash(i, 34), hash(i, 35) > 0.5 ? '#f2e2c0' : '#b59a70', 0.22);
  x.strokeStyle = 'rgba(105,85,55,0.55)'; x.lineWidth = 3.5;
  for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; x.beginPath(); x.moveTo(D.cx + Math.cos(a) * hw, D.spring + Math.sin(a) * (D.spring - D.top)); x.lineTo(D.cx + Math.cos(a) * (hw + 66), D.spring + Math.sin(a) * (D.spring - D.top + 66)); x.stroke(); }
  for (let y = D.spring + 75; y < D.bot; y += 92) { x.beginPath(); x.moveTo(D.cx - hw - 64, y); x.lineTo(D.cx - hw, y + 2); x.stroke(); x.beginPath(); x.moveTo(D.cx + hw, y + 30); x.lineTo(D.cx + hw + 64, y + 32); x.stroke(); }
  x.restore();

  // 蓝木门
  x.save(); archPath(x, D.cx, hw, D.spring, D.bot, D.top); x.clip();
  const n = 8, pw = D.w / n;
  for (let i = 0; i < n; i++) {
    const px = D.cx - hw + i * pw, g = x.createLinearGradient(px, 0, px + pw, 0);
    g.addColorStop(0, '#0f4c96'); g.addColorStop(0.12, i % 2 ? '#1a6fc4' : '#1f7acd'); g.addColorStop(0.9, i % 2 ? '#1768bd' : '#1c72c6'); g.addColorStop(1, '#2d8ad8');
    x.fillStyle = g; x.fillRect(px, D.top, pw + 1, D.bot - D.top);
    x.fillStyle = 'rgba(5,30,70,0.75)'; x.fillRect(px - 2, D.top, 4, D.bot - D.top);
    for (let k = 0; k < 90; k++) {      // 木纹
      const gx = px + 4 + hash(i, k, 1) * (pw - 8), gy = D.top + hash(i, k, 2) * (D.bot - D.top);
      x.strokeStyle = hash(i, k, 3) > 0.5 ? 'rgba(140,205,255,0.20)' : 'rgba(0,25,70,0.22)'; x.lineWidth = 1 + 1.5 * hash(i, k, 4);
      x.beginPath(); x.moveTo(gx, gy); x.quadraticCurveTo(gx + 4 * (hash(i, k, 5) - 0.5), gy + 30, gx + 2 * (hash(i, k, 6) - 0.5), gy + 30 + 60 * hash(i, k, 7)); x.stroke();
    }
    for (let k = 0; k < 4; k++) if (hash(i, k, 9) > 0.45) {   // 掉漆露木头
      const cx = px + hash(i, k, 10) * pw, cy = D.top + 80 + hash(i, k, 11) * (D.bot - D.top - 80);
      const pts = Array.from({ length: 11 }, (_, j) => { const a = (j / 11) * TAU, r = (0.5 + hash(i, k, j, 12)) * 9; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 2.3]; });
      x.fillStyle = '#b98a58'; x.fill(poly(pts, true)); x.strokeStyle = 'rgba(200,235,255,0.6)'; x.lineWidth = 1.5; x.stroke(poly(pts, true));
    }
  }
  // 横挡、铁钉、门缝
  for (const y of [500, 800]) {
    x.fillStyle = 'rgba(0,20,50,0.5)'; x.fillRect(D.cx - hw, y + 30, D.w, 9);
    x.fillStyle = '#1b66b6'; x.fillRect(D.cx - hw, y, D.w, 30); x.fillStyle = 'rgba(170,220,255,0.45)'; x.fillRect(D.cx - hw, y, D.w, 4);
    for (let i = 0; i < 9; i++) { const sx2 = D.cx - hw + 25 + i * (D.w - 50) / 8; blob(x, sx2 - 3, y + 19, 10, 10, '#06234a', 0.6); blob(x, sx2, y + 15, 9, 9, '#2a2c33'); blob(x, sx2 + 3, y + 12, 3.5, 3.5, '#c9ced8', 0.9); }
  }
  x.fillStyle = 'rgba(0,18,45,0.8)'; x.fillRect(D.cx - 3, D.top, 6, D.bot - D.top);
  // 黄铜门环
  for (const s of [-1]) {
    const kx = D.cx + s * 52, ky = 640;
    blob(x, kx - 8, ky + 12, 26, 26, '#06234a', 0.45); blob(x, kx, ky, 24, 24, '#b9842f'); blob(x, kx + 6, ky - 7, 10, 10, '#ffe9a8');
    x.lineWidth = 12; x.strokeStyle = 'rgba(5,30,70,0.5)'; x.beginPath(); x.arc(kx - 8, ky + 46, 32, 0, TAU); x.stroke();
    x.strokeStyle = '#d5a23f'; x.lineWidth = 11; x.beginPath(); x.arc(kx, ky + 36, 32, 0, TAU); x.stroke();
    x.strokeStyle = '#fff0b4'; x.lineWidth = 3.5; x.beginPath(); x.arc(kx, ky + 36, 33, -1.35, -0.25); x.stroke();
  }
  // 门洞里的影子：光从右上来，上沿和右边压暗
  x.fillStyle = 'rgba(8,18,55,0.52)'; x.beginPath(); archPath(x, D.cx, hw, D.spring, D.bot, D.top);
  x.moveTo(D.cx - hw - 44, D.bot); x.lineTo(D.cx - hw - 44, D.spring + 58); x.ellipse(D.cx - 44, D.spring + 58, hw, D.spring - D.top, 0, Math.PI, TAU); x.lineTo(D.cx + hw - 44, D.bot); x.closePath(); x.fill('evenodd');
  x.restore();

  // 左边的窗和百叶
  x.save(); x.shadowColor = 'rgba(70,60,90,0.5)'; x.shadowBlur = 10; x.shadowOffsetX = -16; x.shadowOffsetY = 18;
  x.fillStyle = '#d9c29a'; x.fillRect(268, 338, 230, 300); x.restore();
  x.fillStyle = '#1d2a3c'; x.fillRect(288, 358, 190, 262);
  const gl2 = x.createLinearGradient(288, 358, 478, 620); gl2.addColorStop(0, '#6c93b8'); gl2.addColorStop(0.45, '#22344a'); gl2.addColorStop(1, '#152236');
  x.fillStyle = gl2; x.fillRect(296, 366, 174, 246); x.fillStyle = '#e9dcc0'; x.fillRect(379, 362, 9, 254); x.fillRect(292, 450, 182, 8); x.fillRect(292, 536, 182, 8);
  for (const s of [-1, 1]) {
    const bx = s < 0 ? 150 : 500;
    x.fillStyle = 'rgba(70,75,110,0.35)'; x.fillRect(bx - 14, 372, 118, 268);
    x.fillStyle = '#1c72c6'; x.fillRect(bx, 354, 118, 268); x.strokeStyle = '#0f4c96'; x.lineWidth = 8; x.strokeRect(bx + 4, 358, 110, 260);
    for (let y = 380; y < 605; y += 22) { x.fillStyle = '#0e488c'; x.fillRect(bx + 14, y, 90, 9); x.fillStyle = '#4fa3e6'; x.fillRect(bx + 14, y + 9, 90, 6); }
  }
  // 窗台花箱
  x.fillStyle = 'rgba(70,75,110,0.4)'; x.fillRect(252, 668, 244, 56);
  x.fillStyle = '#b8552f'; x.fillRect(268, 634, 236, 56); x.fillStyle = '#d97444'; x.fillRect(268, 634, 236, 12);
  for (let i = 0; i < 90; i++) blob(x, 280 + hash(i, 41) * 212, 628 - hash(i, 42) * 46, 16 + 8 * hash(i, 43), 11, ['#2e6b2c', '#3f8736', '#5aa645'][i % 3]);
  for (let i = 0; i < 24; i++) { const fx = 290 + hash(i, 45) * 200, fy = 590 + hash(i, 46) * 36; for (let k = 0; k < 6; k++) blob(x, fx + 9 * Math.cos(k * 1.05), fy + 8 * Math.sin(k * 1.05), 9, 9, k % 2 ? '#e2231e' : '#c81414'); blob(x, fx, fy, 5, 5, '#ff8a5c'); }

  // 台阶
  const step = (x0, x1, y, hTop, hFace, c1, c2) => {
    x.fillStyle = 'rgba(70,60,95,0.4)'; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 - 60, y + hTop + hFace + 30); x.lineTo(x0 + 6, y + hTop + hFace); x.fill();
    x.fillStyle = c1; x.fillRect(x0, y, x1 - x0, hTop); x.fillStyle = c2; x.fillRect(x0, y + hTop, x1 - x0, hFace);
    x.fillStyle = 'rgba(255,255,240,0.75)'; x.fillRect(x0, y + hTop - 3, x1 - x0, 5);
    for (let i = 0; i < 500; i++) blob(x, x0 + hash(i, y, 51) * (x1 - x0), y + hash(i, y, 52) * (hTop + hFace), 2 + 8 * hash(i, y, 53), 1.5 + 4 * hash(i, y, 54), hash(i, y, 55) > 0.5 ? '#fff0cf' : '#8b7456', 0.22);
  };
  // 地面
  x.fillStyle = '#c4a57e'; x.fillRect(0, 1004, W, 76);
  for (let i = 0; i < 420; i++) { const px = hash(i, 61) * W, py = 1008 + hash(i, 62) * 72, r = 16 + 24 * hash(i, 63); blob(x, px - 4, py + 4, r, r * 0.45, '#6d5238', 0.5); blob(x, px, py, r, r * 0.42, ['#cfb28a', '#bb9a72', '#d9c09a'][i % 3]); blob(x, px + r * 0.25, py - r * 0.14, r * 0.45, r * 0.16, '#f4e2bd', 0.6); }
  step(720, 1330, 896, 34, 52, '#e6d2ac', '#b99f78');
  step(640, 1410, 982, 34, 56, '#dfc9a2', '#ab9069');
}

// 陶罐和天竺葵
function pot(x, cx, by, s, t) {
  x.save(); x.translate(cx, by); x.scale(s, s);
  x.fillStyle = 'rgba(60,40,60,0.45)'; x.beginPath(); x.moveTo(-70, 0); x.quadraticCurveTo(-240, -10, -200, 40); x.quadraticCurveTo(-80, 52, 70, 4); x.fill();
  const g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#7d2f17'); g.addColorStop(0.45, '#bd5a2c'); g.addColorStop(0.78, '#f09158'); g.addColorStop(1, '#b14f27');
  x.fillStyle = g; x.beginPath(); x.moveTo(-84, -150); x.bezierCurveTo(-96, -80, -72, -18, -50, 0); x.lineTo(50, 0); x.bezierCurveTo(72, -18, 96, -80, 84, -150); x.fill();
  x.fillRect(-98, -176, 196, 30); x.fillStyle = 'rgba(255,215,170,0.55)'; x.fillRect(-98, -176, 196, 6); x.fillStyle = 'rgba(60,20,10,0.35)'; x.fillRect(-90, -146, 180, 9);
  for (let i = 0; i < 70; i++) {
    const a = hash(i, cx, 1) * TAU, r = Math.sqrt(hash(i, cx, 2)) * 120, lx = Math.cos(a) * r, ly = -236 + Math.sin(a) * r * 0.62 + 2.5 * Math.sin(t * 2 + i), k = 24 + 14 * hash(i, cx, 3);
    blob(x, lx, ly, k, k * 0.78, ['#24571f', '#347a2c', '#4d9a3a', '#2d6a28'][i % 4]); blob(x, lx + 5, ly - 6, k * 0.55, k * 0.34, '#77bf4f', 0.55);
  }
  for (let j = 0; j < 9; j++) {
    const fx = (hash(j, cx, 4) - 0.5) * 210, fy = -270 - hash(j, cx, 5) * 70 + 3 * Math.sin(t * 2.3 + j);
    x.strokeStyle = '#3c7a2c'; x.lineWidth = 5; x.beginPath(); x.moveTo(fx * 0.4, -190); x.quadraticCurveTo(fx * 0.8, fy + 40, fx, fy); x.stroke();
    for (let k = 0; k < 16; k++) { const a = hash(j, k, 6) * TAU, r = Math.sqrt(hash(j, k, 7)) * 28; const px = fx + Math.cos(a) * r, py = fy + Math.sin(a) * r * 0.75, lit = Math.cos(a) * r - Math.sin(a) * r; blob(x, px, py, 10.5, 9.5, lit > 9 ? '#f2503c' : lit > -12 ? '#cf231f' : '#8e1320'); for (let m = 0; m < 4; m++) blob(x, px + 4.4 * Math.cos(m * 1.57 + k), py + 4 * Math.sin(m * 1.57 + k), 3.4, 3.2, lit > 0 ? '#ff7a5c' : '#b21a22'); }
  }
  x.restore();
}

// 三角梅：叶子和苞片
const BRACTS = [];
for (let i = 0; i < 2300; i++) {
  const u = hash(i, 71);
  // 几团花簇：门楣上方、门右侧、右墙，加几条垂下来的枝
  const C = [[1110, 214, 190, 80], [1330, 246, 190, 112], [1500, 330, 176, 130], [1400, 440, 112, 118], [1590, 470, 112, 120], [930, 208, 112, 46], [800, 232, 62, 40], [1262, 340, 66, 92], [1640, 290, 120, 90]];
  const c = C[Math.floor(u * C.length)], a = hash(i, 72) * TAU, r = Math.sqrt(hash(i, 73));
  let px = c[0] + Math.cos(a) * r * c[2], py = c[1] + Math.sin(a) * r * c[3];
  if (i % 9 === 0) { const s = Math.floor(hash(i, 74) * 5), d = hash(i, 75); px = [1262, 1430, 1575, 1650, 860][s] + 18 * Math.sin(d * 7 + s) + (hash(i, 76) - 0.5) * 36; py = 330 + d * [210, 270, 250, 170, -40][s] + (hash(i, 77) - 0.5) * 30; }
  BRACTS.push({ x: px, y: py, s: 9 + 9 * hash(i, 78), rot: hash(i, 79) * TAU, leaf: hash(i, 80) < 0.3, c: Math.floor(hash(i, 81) * 4), z: hash(i, 82) });
}
BRACTS.sort((a, b) => a.z - b.z);
const bract = (x, b, px, py, rot) => {
  x.save(); x.translate(px, py); x.rotate(rot);
  if (b.leaf) {
    x.fillStyle = ['#245a22', '#33762a', '#4b9436', '#2b682b'][b.c]; x.beginPath(); x.moveTo(-b.s * 1.3, 0); x.quadraticCurveTo(0, -b.s * 0.95, b.s * 1.4, 0); x.quadraticCurveTo(0, b.s * 0.95, -b.s * 1.3, 0); x.fill();
  } else {
    x.fillStyle = ['#c3126e', '#e31f86', '#f2419d', '#a80b62'][b.c];
    for (let k = 0; k < 3; k++) { x.rotate(TAU / 3); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(b.s * 0.2, -b.s * 0.95, b.s * 1.25, -b.s * 0.55, b.s * 1.15, 0); x.bezierCurveTo(b.s * 1.25, b.s * 0.55, b.s * 0.2, b.s * 0.95, 0, 0); x.fill(); }
    x.fillStyle = 'rgba(255,190,225,0.55)'; x.beginPath(); x.arc(b.s * 0.25, -b.s * 0.2, b.s * 0.28, 0, TAU); x.fill();
    x.fillStyle = '#ffe9a0'; x.fillRect(-1.8, -1.8, 3.6, 3.6);
  }
  x.restore();
};
function vineShadow(x) {
  x.save(); x.filter = 'blur(3px)'; x.fillStyle = 'rgba(95,85,140,0.40)';
  for (let i = 0; i < BRACTS.length; i += 2) { const b = BRACTS[i]; x.beginPath(); x.ellipse(b.x - 46, b.y + 58, b.s * 1.05, b.s * 0.8, b.rot, 0, TAU); x.fill(); }
  x.restore();
}
function vine(x, t) {
  x.strokeStyle = '#6a4a30'; x.lineCap = 'round';
  const trunk = [[1680, 1010], [1650, 820], [1700, 640], [1610, 470], [1500, 320], [1330, 240], [1120, 200], [870, 222]];
  x.lineWidth = 15; x.stroke(smooth(trunk, false));
  x.lineWidth = 7; x.stroke(smooth([[1655, 800], [1590, 650], [1600, 500], [1575, 640]], false)); x.stroke(smooth([[1340, 244], [1250, 330], [1265, 520]], false)); x.stroke(smooth([[1500, 325], [1430, 440], [1445, 590]], false));
  for (const [i, b] of BRACTS.entries()) { const sway = Math.sin(t * 1.7 + b.x * 0.011 + b.y * 0.007) * 2.4 + Math.sin(t * 3.1 + i) * 0.7; bract(x, b, b.x + sway, b.y + sway * 0.4, b.rot + sway * 0.03); }
}
function petals(x, t) {
  for (let i = 0; i < 16; i++) {
    const born = -2 + i * 0.47, a = t - born;
    if (a < 0) continue;
    const x0 = 950 + hash(i, 91) * 700, y0 = 260 + hash(i, 92) * 200, py = y0 + 118 * a, floor = 912 + hash(i, 93) * 150;
    const px = x0 - 34 * Math.min(a, (floor - y0) / 118) + 24 * Math.sin(Math.min(a, (floor - y0) / 118) * 3 + i);
    bract(x, { s: 10, c: i % 4, leaf: false }, px, Math.min(py, floor), py < floor ? a * 3 + i : i);
  }
}
// 台阶上打盹的猫：抬头、睁眼、打哈欠
function cat(x, t) {
  const up = keys(t, [[0, 0], [2.7, 0], [3.25, 1, ease.glide], [4.9, 1], [5.6, 0.15, ease.glide]]), yawn = Math.sin(Math.PI * seg(t, 3.45, 4.25)), br = Math.sin(t * 2.6) * 3;
  x.save(); x.translate(842, 916);
  x.fillStyle = 'rgba(60,45,80,0.42)'; x.beginPath(); x.ellipse(-30, 6, 158, 20, 0, 0, TAU); x.fill();
  const orange = (cx, cy, rx, ry, r = 0) => { const g = x.createRadialGradient(cx + rx * 0.35, cy - ry * 0.5, 4, cx, cy, Math.max(rx, ry) * 1.15); g.addColorStop(0, '#ffc778'); g.addColorStop(0.55, '#ec8b33'); g.addColorStop(1, '#a8511b'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rx, ry, r, 0, TAU); x.fill(); };
  orange(0, -54 - br * 0.5, 118, 58 + br * 0.5);
  orange(-64, -46, 60, 48);
  x.save(); x.beginPath(); x.ellipse(0, -54 - br * 0.5, 118, 58 + br * 0.5, 0, 0, TAU); x.clip(); x.strokeStyle = '#b4551a'; x.lineWidth = 13; x.lineCap = 'round';
  for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(-70 + k * 32, -125); x.quadraticCurveTo(-48 + k * 33, -88, -66 + k * 34, -62); x.stroke(); } x.restore();
  // 尾巴
  const flick = Math.sin(t * 3.4) * 9 * (0.3 + up);
  x.strokeStyle = '#d9752a'; x.lineWidth = 30; x.lineCap = 'round'; x.beginPath(); x.moveTo(-108, -40); x.bezierCurveTo(-150, -4, -60, 6 + 0, 4, -2); x.quadraticCurveTo(50, -6, 68, -16 - flick); x.stroke();
  x.strokeStyle = '#fff1d8'; x.lineWidth = 24; x.beginPath(); x.moveTo(52, -12 - flick * 0.7); x.lineTo(68, -16 - flick); x.stroke();
  // 头
  x.translate(92 + 6 * up, -48 - 52 * up); x.rotate(0.28 - 0.3 * up - 0.12 * yawn);
  for (const s of [-1, 1]) { x.fillStyle = '#d9752a'; x.beginPath(); x.moveTo(s * 16, -36); x.lineTo(s * 46, -74); x.lineTo(s * 52, -18); x.fill(); x.fillStyle = '#f2a7a0'; x.beginPath(); x.moveTo(s * 27, -36); x.lineTo(s * 43, -60); x.lineTo(s * 45, -27); x.fill(); }
  orange(0, 0, 56, 47);
  x.fillStyle = '#fff1d8'; x.beginPath(); x.ellipse(0, 20, 31, 22, 0, 0, TAU); x.fill();
  x.strokeStyle = '#b4551a'; x.lineWidth = 7; for (const s of [-12, 0, 12]) { x.beginPath(); x.moveTo(s, -44); x.lineTo(s * 0.8, -27); x.stroke(); }
  const open = up * (1 - yawn);
  for (const s of [-1, 1]) {
    if (open > 0.15) { x.fillStyle = '#b7d23a'; x.beginPath(); x.ellipse(s * 21, -6, 10, 10 * open, 0, 0, TAU); x.fill(); x.fillStyle = '#15130c'; x.beginPath(); x.ellipse(s * 21, -6, 3.4, 8.5 * open, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(s * 21 + 4, -10, 2.4, 0, TAU); x.fill(); }
    else { x.strokeStyle = '#5a2a10'; x.lineWidth = 3.5; x.beginPath(); x.arc(s * 21, -10, 10, 0.25, Math.PI - 0.25); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 2; for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(s * 22, 17 + k * 4); x.lineTo(s * 70, 12 + k * 11); x.stroke(); }
  }
  x.fillStyle = '#e06a72'; x.beginPath(); x.moveTo(-7, 8); x.lineTo(7, 8); x.lineTo(0, 16); x.fill();
  if (yawn > 0.05) { x.fillStyle = '#6e1d23'; x.beginPath(); x.ellipse(0, 28, 13 * yawn + 3, 19 * yawn, 0, 0, TAU); x.fill(); x.fillStyle = '#f08a8f'; x.beginPath(); x.ellipse(0, 28 + 9 * yawn, 8 * yawn, 6 * yawn, 0, 0, TAU); x.fill(); }
  else { x.strokeStyle = '#5a2a10'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-10, 22); x.quadraticCurveTo(-4, 27, 0, 18); x.quadraticCurveTo(4, 27, 10, 22); x.stroke(); }
  x.restore();
}

function drawSource(t) {
  const x = sx;
  x.clearRect(0, 0, W, H);
  x.drawImage(layer('132back', W, H, (c) => backdrop(c)), 0, 0);
  x.drawImage(layer('132shadow', W, H, (c) => vineShadow(c)), 0, 0);
  pot(x, 610, 986, 1.02, t); pot(x, 1345, 900, 0.62, t + 2);
  cat(x, t);
  vine(x, t);
  petals(x, t);
  pot(x, 140, 1110, 1.6, t + 4);
}

// 线的位置（占画面宽的比例）：刷过去、退回中间比一下、再刷到底
const wipeAt = (t) => keys(t, [[0, -0.02], [0.7, -0.02], [2.35, 1.03, ease.glide], [3.55, 1.03], [4.3, 0.5, ease.glide], [4.95, 0.5], [5.55, 1.03, ease.glide]]);
const strength = (t) => Math.min(1, Math.max(0, wipeAt(t)));

function cube(ctx, t) {
  const k = strength(t), X = 1588, Y = 832, S = 215;
  ctx.save();
  ctx.fillStyle = 'rgba(18,20,26,0.80)'; ctx.beginPath(); ctx.roundRect(1412, 618, 468, 436, 22); ctx.fill();
  const a = 0.62 + t * 0.12, ca = Math.cos(a), sa = Math.sin(a), tilt = 0.42;
  const prj = (c) => { const [r, g, b] = c.map((v) => v - 0.5), rx = r * ca - b * sa, rz = r * sa + b * ca; return [1646 + rx * S, 862 - g * S * 0.95 + rz * S * Math.sin(tilt), rz]; };
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const p = [i & 1, (i >> 1) & 1, (i >> 2) & 1], q = [j & 1, (j >> 1) & 1, (j >> 2) & 1]; if (p.reduce((s, v, n) => s + Math.abs(v - q[n]), 0) !== 1) continue; const A = prj(p), B = prj(q); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
  const pts = [];
  for (let r = 0; r < 5; r++) for (let g = 0; g < 5; g++) for (let b = 0; b < 5; b++) {
    const c = [r / 4, g / 4, b / 4], from = toLog(c), to = toFinal(c), p = from.map((v, i) => v + (to[i] - v) * k);
    pts.push({ p: prj(p), col: p, tail: prj(from) });
  }
  pts.sort((u, v) => u.p[2] - v.p[2]);
  for (const q of pts) {
    const col = `rgb(${q.col.map((v) => Math.round(v * 255)).join(',')})`;
    ctx.strokeStyle = col; ctx.globalAlpha = 0.5; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.tail[0], q.tail[1]); ctx.lineTo(q.p[0], q.p[1]); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q.p[0], q.p[1], 8.5 + q.p[2] * 3.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
  text(ctx, 'LUT', 1442, 672, { size: 42, weight: 700, fill: '#ffffff', role: 'main' });
  text(ctx, `强度 ${Math.round(k * 100)}%`, 1850, 672, { size: 40, weight: 700, fill: '#ffd166', align: 'right', role: 'decor' });
}
function divider(ctx, t) {
  const u = wipeAt(t), x = u * W;
  if (x < -10 || x > W + 10) return;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, 0, 8, H);
  ctx.beginPath(); ctx.arc(x, 560, 36, 0, TAU); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#20242c';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 25, 560); ctx.lineTo(x + s * 9, 547); ctx.lineTo(x + s * 9, 573); ctx.fill(); }
}
function tag(ctx, s, x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(18,20,26,0.80)'; ctx.beginPath(); ctx.roundRect(x - 100, y - 48, 200, 68, 16); ctx.fill(); ctx.restore();
  text(ctx, s, x, y, { size: 42, weight: 700, fill: '#ffffff', align: 'center', alpha: a, role: 'decor' });
}

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '一条线刷过去，灰片变成晴天', hero: '整面蓝门白墙，铺满画面', cam: '停', why: '画面不动，只有颜色在变' }],
  events: [{ t: 0.7, what: '开始刷' }, { t: 2.35, what: '刷满' }, { t: 3.3, what: '猫抬头' }, { t: 4.3, what: '退回一半对比' }, { t: 5.5, what: '刷满' }],
  async load() {
    G = gl(W, H); P = G.program(FRAG); src = document.createElement('canvas'); src.width = W; src.height = H; sx = src.getContext('2d');
    const g = G.g; tex = { tex: g.createTexture(), kind: g.TEXTURE_2D }; g.bindTexture(g.TEXTURE_2D, tex.tex);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
  },
  draw(ctx, t) {
    drawSource(t);
    const g = G.g; g.bindTexture(g.TEXTURE_2D, tex.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    G.pass(P, null, { S: tex, wx: wipeAt(t) * W });
    ctx.drawImage(G.canvas, 0, 0);
    divider(ctx, t);
    cube(ctx, t);
    const u = wipeAt(t), x = u * W;
    tag(ctx, '原片', Math.min(W - 130, Math.max(130, x + 150)), 1004, u < 0.73 ? 1 : 0);
    tag(ctx, '调色后', Math.min(W - 130, Math.max(130, x - 150)), 1004, u > 0.12 && u < 0.73 ? 1 : 0);
  },
};
