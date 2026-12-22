// 071 前景遮挡藏切：一个女孩一直往右骑车，镜头跟着她。三棵贴着镜头的老树依次扫过，
// 每扫过一棵：换一个季节，她长大一截。最后后座坐着她的孩子，举着第一镜里那只风车。
import { seg, ease, clamp, lerp, hash, noise, fbm, layer } from '/kit/lib.js';
import { gl } from '/kit/gl.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7.5, ROAD = 952, CX = 900;
const CUTS = [44 / FPS, 89 / FPS, 134 / FPS];   // 树干盖得最满的那一帧，背景在这一帧换掉
const PASS = 0.75;                               // 一棵树扫过画面用时
const TW = 2120;                                 // 树干在屏幕上的宽度，比画面宽，才盖得满
const TAU = Math.PI * 2;

// ── 路程：匀速，最后 1.5 秒慢下来 ──
const dist = (t) => { const u = clamp((t - 6) / 1.5); return 520 * t - 330 * 1.5 * (u * u * u - (u * u * u * u) / 2); };

// ── 四个季节 ──
const SEA = [
  { name: 'spring', sky: ['#5f9fe0', '#a9d0ef', '#ffe2d0'], sun: '#fff1cf', sunY: 330, rim: '#fff0c4', m1: '#a7b4da', m2: '#8798bd', hill: '#93bd66', hill2: '#e6cf4e', ground: '#7fae4a', gd: '#5f8f38', road: '#d8b98e', roadD: '#b39068', haze: '#f4e3e6', leaf: ['#b9587f', '#ee8fac', '#ffd9e4'], tree: 'sakura', cloud: ['#ffffff', '#d9d4ee'] },
  { name: 'summer', sky: ['#1560c4', '#4fa3e6', '#c6ecf8'], sun: '#ffffff', sunY: 170, rim: '#f4ffff', m1: '#6d9ec6', m2: '#417f8c', hill: '#428f43', hill2: '#86c43f', ground: '#62a83a', gd: '#3f7f2c', road: '#d9c59c', roadD: '#b59d73', haze: '#cfeaf5', leaf: ['#17492f', '#2f7d38', '#98cf4c'], tree: 'green', cloud: ['#ffffff', '#b9d3ee'] },
  { name: 'autumn', sky: ['#4f4a86', '#d9787a', '#ffd488'], sun: '#ffe6a3', sunY: 520, rim: '#ffc266', m1: '#a8708a', m2: '#7a4d61', hill: '#b9772f', hill2: '#eab548', ground: '#c38a34', gd: '#8d5a22', road: '#c99866', roadD: '#9d6d45', haze: '#ffc98a', leaf: ['#7c3512', '#d2701c', '#ffc23c'], tree: 'maple', cloud: ['#ffc99a', '#8c5f8e'] },
  { name: 'winter', sky: ['#0d1738', '#2b4478', '#9aadd4'], sun: '#eaf2ff', sunY: 210, rim: '#cfe2ff', m1: '#7388b8', m2: '#4c6397', hill: '#a9bbdf', hill2: '#c9d8f0', ground: '#c4d3ee', gd: '#8ea2cc', road: '#aebcdb', roadD: '#8494bb', haze: '#8fa3cc', leaf: ['#8ea6d0', '#c5d6f4', '#ffffff'], tree: 'snow', cloud: ['#8799c4', '#34497a'] },
];

// ── 小工具 ──
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, p) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(p))).toString(16).padStart(2, '0')).join(''); };
const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const disc = (g, x, y, r) => ell(g, x, y, r, r);
function line(g, pts, w, color, cap = 'round') { g.strokeStyle = color; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
// 两头粗细不同的肢体
function limb(g, a, ra, b, rb, color) {
  const d = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = Math.acos(clamp((ra - rb) / L, -1, 1));
  g.fillStyle = color; g.beginPath();
  g.arc(a[0], a[1], ra, d + s, d - s + TAU); g.arc(b[0], b[1], rb, d - s, d + s); g.closePath(); g.fill();
}
// 两节骨头够到目标点；bend 决定膝盖/肘往哪边弯
function ik(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  const D = clamp(d, Math.abs(l1 - l2) + 1, l1 + l2 - 0.5), base = Math.atan2(dy, dx);
  const q = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  return [a[0] + l1 * Math.cos(base + bend * q), a[1] + l1 * Math.sin(base + bend * q)];
}

// ── 树（画一次，反复贴）──
function makeTree(kind, seed, leaf) {
  const c = cv(800, 680), g = c.getContext('2d'), R = (i) => hash(seed, i);
  const bark = kind === 'snow' ? '#2c3252' : '#4f372c';
  if (kind === 'snow') {
    limb(g, [400, 676], 24, [400, 560], 16, bark);
    for (let i = 0; i < 6; i++) {
      const y = 590 - i * 86 + (R(i) - 0.5) * 18, w = 205 - i * 27 + R(i + 10) * 24, h = 150 - i * 9;
      const tier = (col, dy, sw, sh) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(400, y - h - dy);
        g.quadraticCurveTo(400 + w * sw * 0.35, y - h * sh * 0.45 - dy, 400 + w * sw, y - dy);
        for (let k = 1; k <= 8; k++) { const x = 400 + w * sw - (k / 8) * w * sw * 2; g.quadraticCurveTo(x + w * sw * 0.125, y - dy - 6 - hash(seed, i, k) * 30, x, y - dy + (k < 8 ? hash(seed, i, k, 2) * 14 : 0)); }
        g.quadraticCurveTo(400 - w * sw * 0.35, y - h * sh * 0.45 - dy, 400, y - h - dy); g.fill();
      };
      tier('#22345a', 0, 1, 1); tier('#dfe8fb', 26, 0.86, 1); tier('#31477a', 8, 0.62, 0.55); tier('#f6f9ff', 34, 0.5, 0.9);
    }
    return c;
  }
  const clumps = [];
  function branch(x, y, ang, len, wid, depth) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    limb(g, [x, y], wid, [x2, y2], wid * 0.62, bark);
    if (depth >= 2) clumps.push([x2, y2]);
    if (depth >= 3) return;
    const n = depth === 0 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const h = R(depth * 31 + k * 7 + Math.round(x2));
      branch(x2, y2, -Math.PI / 2 + (ang + Math.PI / 2) * 0.5 + (k - (n - 1) / 2) * 0.95 + (h - 0.5) * 0.6, len * (0.72 + h * 0.18), wid * 0.62, depth + 1);
    }
  }
  branch(400, 678, -Math.PI / 2 + (R(1) - 0.5) * 0.2, 170, 24, 0);
  {
    const blobs = clumps.map(([x, y], i) => [x, y, 50 + R(i + 50) * 36]);
    blobs.sort((a, b) => b[1] - a[1]);
    blobs.forEach(([bx, by, br], i) => {
      for (let k = 0; k < 170; k++) {
        const a = hash(seed, i, k) * TAU, r = Math.sqrt(hash(seed, i, k, 2)) * br;
        const x = bx + Math.cos(a) * r, y = by + Math.sin(a) * r * 0.78;
        const lit = clamp(0.5 + (Math.cos(a) * 0.55 - Math.sin(a) * 0.8) * (r / br) * 0.75 + (hash(seed, i, k, 3) - 0.5) * 0.45);
        g.fillStyle = lit < 0.5 ? mix(leaf[0], leaf[1], lit * 2) : mix(leaf[1], leaf[2], lit * 2 - 1);
        ell(g, x, y, 7 + hash(seed, i, k, 4) * 6, 4 + hash(seed, i, k, 5) * 3, hash(seed, i, k, 6) * 3);
      }
    });
  }
  return c;
}

// ── 天空、云 ──
function makeSky(s, k) {
  const c = cv(W, H), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 760);
  gr.addColorStop(0, s.sky[0]); gr.addColorStop(0.55, s.sky[1]); gr.addColorStop(1, s.sky[2]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const sx = 1530, sy = s.sunY;
  const halo = g.createRadialGradient(sx, sy, 0, sx, sy, k === 2 ? 760 : 520);
  halo.addColorStop(0, rgba(s.sun, k === 3 ? 0.35 : 0.9)); halo.addColorStop(0.12, rgba(s.sun, k === 3 ? 0.12 : 0.45)); halo.addColorStop(1, rgba(s.sun, 0));
  g.fillStyle = halo; g.fillRect(0, 0, W, H);
  const sr = k === 2 ? 76 : k === 3 ? 62 : 52, core = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.25);
  core.addColorStop(0, s.sun); core.addColorStop(0.76, s.sun); core.addColorStop(1, rgba(s.sun, 0));
  g.fillStyle = core; disc(g, sx, sy, sr * 1.25);
  if (k === 3) {
    g.fillStyle = 'rgba(150,170,215,0.28)'; disc(g, sx - 20, sy - 12, 14); disc(g, sx + 18, sy + 16, 20); disc(g, sx + 4, sy - 30, 8);
    for (let i = 0; i < 190; i++) { g.fillStyle = rgba('#ffffff', 0.25 + 0.7 * hash(i, 9) ** 3); disc(g, hash(i, 1) * W, hash(i, 2) ** 1.4 * 520, 0.8 + hash(i, 3) ** 4 * 2.6); }
  }
  return c;
}
const CLOUD = `
uniform vec2 R; uniform sampler2D A; uniform float seed, streak; out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21)+seed*.013);p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+11.3;a*=.5;}return s;}
float d(vec2 px){
  vec2 q=px/vec2(mix(70.,240.,streak),mix(70.,26.,streak));
  vec2 w=vec2(fb(q),fb(q+7.7))-.5;
  float m=texture(A,(px+w*vec2(mix(54.,160.,streak),mix(54.,20.,streak)))/R).r;
  return m+(fb(q*3.1)-.5)*.55*smoothstep(0.,.35,m);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  float m=d(px);
  float a=smoothstep(.16,mix(.62,.9,streak),m);
  float lit=clamp(.52+(m-d(px+vec2(14.,-30.)))*1.25+(m-d(px+vec2(5.,-10.)))*.8,0.,1.);
  o=vec4(a,lit,0.,1.);
}`;
function makeClouds(s, k, G, prog) {
  const mask = cv(1920, 280), g = mask.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 280); g.filter = 'blur(7px)'; g.fillStyle = '#fff';
  const n = k === 1 ? 6 : 7, streak = k === 2 ? 1 : 0;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (1920 / n) + (hash(k, i) - 0.5) * 100, y = (k === 1 ? 205 : 110) + (hash(k, i, 2) - 0.5) * (k === 1 ? 40 : 90);
    const wide = (k === 1 ? 105 : 85) + hash(k, i, 3) * 70;
    for (let j = 0; j < 22; j++) {
      const u = hash(k, i, j, 1) * 2 - 1, v = hash(k, i, j, 2);
      const px = x + u * wide, py = y - v * (1 - u * u) * (k === 1 ? 110 : k === 2 ? 20 : 34);
      const r = 10 + (1 - Math.abs(u)) * (k === 1 ? 36 : 22) * (0.4 + hash(k, i, j, 3) * 0.6);
      for (const d of [-1920, 0, 1920]) { if (streak) ell(g, px + d, py, r * 3, r * 0.42); else disc(g, px + d, py, r); }
    }
    if (k === 1) { g.fillStyle = '#000'; g.fillRect(x - wide - 60, y + 12, wide * 2 + 120, 30); g.fillStyle = '#fff'; }
  }
  const tex = G.image(mask);
  G.pass(prog, null, { A: tex, seed: k * 17 + 3, streak });
  const small = cv(1920, 280), q = small.getContext('2d', { willReadFrequently: true });
  q.drawImage(G.canvas, 0, 0);
  const im = q.getImageData(0, 0, 1920, 280), d = im.data, hi = hex(s.cloud[0]), lo = hex(s.cloud[1]), al = k === 3 ? 0.6 : k === 0 ? 0.9 : 1;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i] * al, l = d[i + 1] / 255;
    for (let c = 0; c < 3; c++) d[i + c] = lo[c] + (hi[c] - lo[c]) * l;
    d[i + 3] = a;
  }
  q.putImageData(im, 0, 0);
  const c = cv(3840, 560), o = c.getContext('2d'); o.drawImage(small, 0, 0, 3840, 560);
  return c;
}

// 周期 3840 的起伏线
const wave = (x, seed, f) => f.reduce((a, [n, amp], i) => a + Math.sin((x / 3840) * TAU * n + hash(seed, i) * TAU) * amp, 0);
function ridge(g, base, seed, f, top, bottom, h = 1080) {
  const gr = g.createLinearGradient(0, base - 190, 0, base + 240);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= 3840; x += 8) g.lineTo(x, base + wave(x, seed, f));
  g.lineTo(3840, h); g.closePath(); g.fill();
}

function makeFar(s, k) {
  const c = cv(3840, H), g = c.getContext('2d');
  ridge(g, 600, 11, [[2, 70], [5, 46], [11, 18], [23, 6]], s.m1, mix(s.m1, s.haze, 0.85));
  if (k === 3 || k === 0) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k === 3 ? 'rgba(235,242,255,0.75)' : 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 3840; x += 8) g.lineTo(x, 535 + wave(x, 11, [[2, 40], [5, 26]]) + noise(x / 26, 0, 4) * 16); g.lineTo(3840, 0); g.fill(); g.restore(); }
  ridge(g, 668, 27, [[3, 44], [7, 26], [17, 9]], s.m2, mix(s.m2, s.haze, 0.62));
  return c;
}

function makeMid(s, k, trees) {
  const c = cv(3840, H), g = c.getContext('2d');
  ridge(g, 728, 31, [[2, 30], [5, 18], [13, 5]], s.hill, mix(s.hill, s.haze, 0.3));
  // 田垄
  g.save(); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 16; i++) {
    g.fillStyle = rgba(i % 2 ? s.hill2 : s.gd, i % 2 ? 0.8 : 0.28);
    const y = 742 + i * i * 1.25; g.beginPath(); g.moveTo(0, y + 60);
    for (let x = 0; x <= 3840; x += 16) g.lineTo(x, y + wave(x, 40 + i, [[3, 14], [7, 6]]));
    for (let x = 3840; x >= 0; x -= 16) g.lineTo(x, y + 5 + i * 1.3 + wave(x, 40 + i, [[3, 14], [7, 6]]));
    g.fill();
  }
  g.restore();
  // 远处的小树、小屋
  for (let i = 0; i < 60; i++) {
    const x = hash(i, 71) * 3840, y = 728 + wave(x, 31, [[2, 30], [5, 18], [13, 5]]) + 6 + hash(i, 72) * 14, h = 34 + hash(i, 73) * 52;
    g.globalAlpha = 0.92; for (const d of [-3840, 0, 3840]) g.drawImage(trees[i % 3], x - h * 0.59 + d, y - h, h * 1.18, h); g.globalAlpha = 1;
  }
  const house = (x, sc) => {
    const y = 738 + wave(x, 31, [[2, 30], [5, 18], [13, 5]]);
    g.save(); g.translate(x, y); g.scale(sc, sc);
    g.fillStyle = k === 3 ? '#3a3f63' : mix('#f2e3c8', s.haze, 0.25); g.fillRect(-70, -76, 140, 80);
    g.fillStyle = k === 3 ? '#e9f1ff' : k === 2 ? '#6d3d2c' : '#9a5a48'; g.beginPath(); g.moveTo(-92, -70); g.lineTo(0, -138); g.lineTo(92, -70); g.closePath(); g.fill();
    g.fillStyle = k === 3 ? '#2b2f4d' : '#6a4a3a'; g.fillRect(34, -128, 18, 34);
    for (const wx of [-46, 14]) {
      if (k === 3) { const rg = g.createRadialGradient(wx + 16, -36, 4, wx + 16, -36, 90); rg.addColorStop(0, 'rgba(255,196,96,0.75)'); rg.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = rg; g.fillRect(wx - 80, -130, 190, 190); }
      g.fillStyle = k === 3 ? '#ffd67a' : '#6d7f9c'; g.fillRect(wx, -52, 32, 32); g.fillStyle = k === 3 ? '#8a5530' : '#efe6d6'; g.fillRect(wx + 14, -52, 4, 32); g.fillRect(wx, -38, 32, 4);
    }
    g.restore();
  };
  // 一间房子，最后一镜正好停在她身后右边
  const home = (1480 + dist(DUR) * 0.3) % 3840;
  for (const d of [-3840, 0, 3840]) house(home + d, 1.55);
  house((home + 1800) % 3840, 0.7);
  return c;
}

function makeBank(s, k, trees) {   // 路那边的树和草坡
  const c = cv(3840, H), g = c.getContext('2d');
  [120, 690, 1500, 2080, 2900, 3430].forEach((x, i) => {
    const h = (k === 3 ? 230 : 270) + hash(i, 5) * 160, w = h * 1.18, y = 900;
    for (const d of [-3840, 0, 3840]) g.drawImage(trees[(i + 1) % 3], x - w / 2 + d, y - h, w, h);
  });
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(s.haze, k === 3 ? 0.18 : 0.26); g.fillRect(0, 0, 3840, H); g.restore();
  ridge(g, 884, 51, [[7, 7], [19, 4], [41, 2]], s.ground, s.gd);
  for (let i = 0; i < 1500; i++) {          // 草叶和小花
    const x = hash(i, 81) * 3840, y = 884 + wave(x, 51, [[7, 7], [19, 4], [41, 2]]) + hash(i, 82) * 30;
    if (k === 3) { g.fillStyle = rgba('#ffffff', 0.3 + hash(i, 83) * 0.5); ell(g, x, y, 6 + hash(i, 84) * 12, 2.5); continue; }
    line(g, [[x, y + 8], [x + (hash(i, 85) - 0.5) * 12, y - 6 - hash(i, 86) * 18]], 2.5, mix(s.ground, s.leaf[2], hash(i, 87) * 0.45));
    if (i % 5 === 0 && k !== 1) { g.fillStyle = k === 0 ? (i % 2 ? '#fff6c8' : '#ffd24a') : '#ffd98a'; disc(g, x, y - 8 - hash(i, 86) * 12, 3.2); }
    if (i % 9 === 0 && k === 1) { g.fillStyle = '#ffffff'; disc(g, x, y - 16, 3.6); g.fillStyle = '#ffcf3a'; disc(g, x, y - 16, 1.6); }
  }
  return c;
}

function makeRoad(s, k) {
  const c = cv(3840, H), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 902, 0, 1080); gr.addColorStop(0, s.roadD); gr.addColorStop(0.25, s.road); gr.addColorStop(1, mix(s.road, s.roadD, 0.7));
  g.fillStyle = gr; g.fillRect(0, 906, 3840, 180);
  for (let i = 0; i < 2600; i++) {
    const x = hash(i, 91) * 3840, v = hash(i, 92), y = 910 + v * 170, r = 1.5 + v * 5 * hash(i, 93);
    g.fillStyle = hash(i, 94) > 0.5 ? rgba('#ffffff', 0.22) : rgba(s.roadD, 0.55);
    for (const d of [-3840, 0, 3840]) ell(g, x + d, y, r * 1.8, r * 0.6);
  }
  if (k === 3) for (const yy of [985, 1010]) line(g, [[0, yy], [3840, yy]], 7, 'rgba(95,112,158,0.5)');
  if (k === 0 || k === 2) for (let i = 0; i < 420; i++) { g.fillStyle = k === 0 ? (i % 2 ? '#f6a9c0' : '#ffd5e0') : ['#d9741f', '#ffb638', '#a8461a'][i % 3]; ell(g, hash(i, 95) * 3840, 912 + hash(i, 96) * 165, 5 + hash(i, 97) * 6, 3, hash(i, 98) * 3); }
  return c;
}

function makeNear(s, k) {          // 最近的一排草，虚一点
  const c = cv(3840, 300), g = c.getContext('2d');
  g.filter = 'blur(3px)';
  for (let i = 0; i < 16; i++) {
    const x = i * 240 + hash(i, k, 1) * 130, tall = 60 + hash(i, k, 2) * 90;
    for (let j = 0; j < 46; j++) {
      const bx = x + (hash(i, j, 3) - 0.5) * 150, h = tall * (0.4 + hash(i, j, 4) * 0.7), lean = (hash(i, j, 5) - 0.5) * 70;
      const col = k === 3 ? mix('#4d5e8c', '#c9d8f5', hash(i, j, 6) * 0.55) : mix(s.gd, k === 2 ? '#e8a93c' : s.leaf[2], hash(i, j, 6) * 0.55);
      g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, 300); g.quadraticCurveTo(bx + lean * 0.25, 300 - h * 0.6, bx + lean, 300 - h); g.stroke();
      if (j % 11 === 0) { g.fillStyle = ['#ffb6cc', '#ffffff', '#ffb23a', '#eef4ff'][k]; disc(g, bx + lean, 300 - h, k === 3 ? 7 : 11); if (k < 2) { g.fillStyle = '#ffd23f'; disc(g, bx + lean, 300 - h, 4); } }
    }
    if (k === 3) { g.fillStyle = '#d6e2f8'; ell(g, x, 306, 150, 40); }
  }
  return c;
}

function makeBough(s, k) {         // 画面上沿垂下来的近枝
  const c = cv(900, 420), g = c.getContext('2d'), R = (i) => hash(900 + k, i);
  g.filter = 'blur(2.5px)';
  const bark = k === 3 ? '#58658f' : '#3a2a26';
  const twigs = [];
  line(g, [[0, 40], [190, 78], [360, 82], [520, 130], [640, 150]], 17, bark);
  for (let i = 0; i < 11; i++) {
    const x = 60 + i * 55 + R(i) * 30, y = 62 + i * 8, x2 = x + 40 + R(i + 20) * 70, y2 = y + (R(i + 40) - 0.25) * 170;
    line(g, [[x, y], [(x + x2) / 2, (y + y2) / 2 - 14], [x2, y2]], 6, bark); twigs.push([x2, y2]); twigs.push([(x + x2) / 2, (y + y2) / 2]);
  }
  if (k === 3) {
    g.lineCap = 'round';
    const pine = (x, y, ang, len, seed) => {
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      line(g, [[x, y], [ex, ey]], 7, '#242b48');
      for (let j = 0; j < 34; j++) {
        const u = j / 34, px = lerp(x, ex, u), py = lerp(y, ey, u);
        for (const side of [-1, 1]) {
          const a = ang + side * (0.75 + hash(seed, j, side + 2) * 0.35), l = (26 + hash(seed, j, side + 5) * 26) * (1 - u * 0.45);
          line(g, [[px, py], [px + Math.cos(a) * l, py + Math.sin(a) * l + 8]], 3.6, mix('#1f2f52', '#4a6590', hash(seed, j, side + 7)));
        }
      }
      for (let j = 0; j < 7; j++) { const u = (j + 0.4) / 7; g.fillStyle = j % 2 ? '#f4f8ff' : '#dfe9fc'; ell(g, lerp(x, ex, u), lerp(y, ey, u) - 9, 26 - u * 10 + hash(seed, j) * 10, 10 + hash(seed, j, 1) * 5, ang * 0.7); }
    };
    for (let i = 0; i < 7; i++) pine(40 + i * 82, 60 + i * 12, 0.15 + (hash(i, 61) - 0.35) * 0.9, 130 + hash(i, 62) * 80, 40 + i);
    line(g, [[0, 30], [190, 68], [360, 72], [520, 120], [636, 141]], 15, '#eef4ff');
    return c;
  }
  twigs.forEach(([x, y], i) => {
    for (let j = 0; j < 26; j++) {
      const a = hash(i, j, 7) * TAU, r = Math.sqrt(hash(i, j, 8)) * 46;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.7;
      g.fillStyle = mix(s.leaf[0], s.leaf[2], hash(i, j, 9) * 0.8 + 0.1);
      if (k === 0) { for (let q = 0; q < 5; q++) ell(g, px + Math.cos(q * 1.257) * 6, py + Math.sin(q * 1.257) * 6, 6.5, 5, q * 1.257); g.fillStyle = '#ffdf7a'; disc(g, px, py, 2.6); }
      else ell(g, px, py, 17, 8, a + 0.6);
    }
  });
  return c;
}

function leafShape(g, x, y, sz, rot, color) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sz, sz);
  g.fillStyle = color; g.beginPath(); g.moveTo(-16, 0); g.bezierCurveTo(-8, -12, 6, -10, 17, 0); g.bezierCurveTo(6, 10, -8, 12, -16, 0); g.fill();
  g.strokeStyle = 'rgba(60,20,5,0.4)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-21, 0); g.lineTo(9, 0); g.stroke();
  g.restore();
}

// ── 贴着镜头的老树干：显卡算树皮 ──
const BARK = `
uniform vec2 R; uniform float seed, moss; out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21)+seed*.013);p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.,id=0.;for(int y=-2;y<=2;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+vec2(h2(i+g),h2(i+g+7.3))-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h2(i+g+3.1);}else if(d<d2)d2=d;}return vec2(sqrt(d2)-sqrt(d1),id);}
float height(vec2 p){
  vec2 w=p+vec2(fb(p*vec2(2.6,1.1))*.34-.17+(fb(p*vec2(11.,5.))-.5)*.05,0.);
  vec2 v=vor(w*vec2(5.6,1.05));
  float plate=pow(smoothstep(0.,.5,v.x),.55);
  float ridge=fb(w*vec2(19.,2.6));
  float knot=0.;
  for(int i=0;i<3;i++){vec2 c=vec2(.5+float(i)*.72+h2(vec2(i,1))*.2,.2+h2(vec2(i,2))*.6);vec2 q=(p-c)/vec2(.15,.27);float r=length(q)+fb(p*7.)*.35;
    knot=mix(knot,.5+.5*sin(r*14.),smoothstep(1.3,.8,r));plate=mix(plate,smoothstep(.12,.42,r),smoothstep(1.3,.8,r));}
  return plate*(.7+.3*v.y)+ridge*.46+knot*.35;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec2 p=px/1000.;
  float h=height(p), e=.004;
  float hx=height(p+vec2(e,0.))-h, hy=height(p+vec2(0.,e))-h;
  vec3 n=normalize(vec3(-hx*11.,-hy*6.5,1.));
  float u=px.x/R.x*2.-1.;
  float side=clamp(u,-.995,.995); vec3 cn=vec3(side*.93,0.,sqrt(1.-side*side*.86));
  vec3 nn=normalize(n+cn*1.35-vec3(0,0,.6));
  vec3 L=normalize(vec3(.72,-.42,.55));
  float dif=max(dot(nn,L),0.);
  vec3 base=mix(vec3(.12,.075,.06),vec3(.41,.31,.235),smoothstep(.2,1.2,h));
  base=mix(base,vec3(.36,.33,.30),smoothstep(.4,.75,fb(p*vec2(11.,4.)+13.))*.55*smoothstep(.6,1.1,h));
  base=mix(base,vec3(.52,.47,.40),smoothstep(.55,.85,fb(p*vec2(7.,3.)+4.))*.5*smoothstep(.6,1.,h));
  float m=smoothstep(.57,.69,fb(p*vec2(3.2,2.4)+9.)+(fb(p*38.)-.5)*.55)*moss*smoothstep(.25,.8,h);
  base=mix(base,mix(vec3(.13,.19,.06),vec3(.43,.50,.17),smoothstep(.3,.75,fb(p*85.))),m);
  float lich=smoothstep(.70,.76,fb(p*21.+31.))*smoothstep(.7,1.,h);
  base=mix(base,vec3(.62,.66,.52),lich*.7);
  float ao=mix(.16,1.,smoothstep(.0,.85,h));
  vec3 c=base*ao*(.55+1.35*dif)*mix(.55,1.3,smoothstep(-.9,.75,u));
  o=vec4(c,1.);
}`;
const trunkEdge = (y, seed, side) => noise(y / 190, side, seed) * 34 + noise(y / 47, side + 3, seed) * 12 + noise(y / 13, side + 6, seed) * 4;
function makeTrunk(G, prog, seed, { moss = 1 }, lead, trail) {
  G.pass(prog, null, { seed, moss });
  const c = cv(TW + 160, H), g = c.getContext('2d');
  const shape = () => {
    g.beginPath();
    for (let y = -10; y <= H + 10; y += 6) g.lineTo(80 + trunkEdge(y, seed, 1) - Math.max(0, y - 900) ** 2 / 420, y);
    for (let y = H + 10; y >= -10; y -= 6) g.lineTo(80 + TW + trunkEdge(y, seed, 2) + Math.max(0, y - 900) ** 2 / 420, y);
    g.closePath();
  };
  g.save(); shape(); g.clip(); g.drawImage(G.canvas, 80, 0, TW, H); g.drawImage(G.canvas, 0, 0, 40, H, 0, 0, 82, H); g.drawImage(G.canvas, TW - 40, 0, 40, H, 80 + TW - 2, 0, 82, H);
  // 前缘借上一个季节的天光，后缘借下一个季节的
  for (const [x0, x1, col] of [[20, 330, lead], [80 + TW + 70, 80 + TW - 250, trail]]) {
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, rgba(col, 0.85)); gr.addColorStop(0.22, rgba(col, 0.3)); gr.addColorStop(1, rgba(col, 0));
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = gr; g.fillRect(Math.min(x0, x1) - 60, 0, Math.abs(x1 - x0) + 120, H);
    g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.5; g.fillRect(Math.min(x0, x1) - 60, 0, Math.abs(x1 - x0) + 120, H); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'screen';
  for (const [side, col] of [[1, lead], [2, trail]]) {
    for (const [wide, al, soft] of [[300, 0.34, 46], [90, 0.5, 18], [26, 0.95, 4]]) {
      g.filter = `blur(${soft}px)`; g.strokeStyle = rgba(col, al); g.lineWidth = wide; g.beginPath();
      for (let y = -90; y <= H + 90; y += 6) g.lineTo(side === 1 ? 80 + trunkEdge(y, seed, 1) - Math.max(0, y - 900) ** 2 / 420 : 80 + TW + trunkEdge(y, seed, 2) + Math.max(0, y - 900) ** 2 / 420, y);
      g.stroke();
    }
  }
  g.filter = 'none';
  g.restore();
  const soft = cv(TW + 160, H), q = soft.getContext('2d'); q.filter = 'blur(1.2px)'; q.drawImage(c, 0, 0); q.filter = 'none';
  for (const y of [0, H - 4]) q.drawImage(c, 0, y, TW + 160, 4, 0, y, TW + 160, 4);
  return soft;
}

// ── 骑车的人 ──
// 坐标原点：两轮之间的地面。四个年纪各一套尺寸
const AGES = [
  { r: 92, back: -128, front: 134, bb: [-4, -86], seat: [-62, -206], grip: [92, -262], crank: 42, hip: [-58, -222], sh: [-4, -326], head: [20, -398], hr: 66, th: 94, sh2: 96, ua: 66, fa: 64, gear: 1.0, frame: '#1f9c9a', top: '#f2b51f', topD: '#c98a12', pant: '#34467a', skin: '#f6c29c', hair: '#3b231c', shoe: '#7a3b2a', scarf: 170, bike: 9, tr: 34, scale: 1.2 },
  { r: 138, back: -188, front: 200, bb: [-10, -128], seat: [-90, -318], grip: [146, -398], crank: 54, hip: [-30, -368], sh: [66, -500], head: [108, -576], hr: 60, th: 146, sh2: 152, ua: 98, fa: 96, gear: 1.1, frame: '#2f62d6', top: '#fbfbf6', topD: '#c3d0e4', pant: '#2b4f86', skin: '#eeb088', hair: '#2e1a16', shoe: '#f3efe6', scarf: 230, bike: 11, tr: 38, scale: 1.08 },
  { r: 164, back: -224, front: 236, bb: [-12, -154], seat: [-100, -396], grip: [152, -480], crank: 62, hip: [-92, -414], sh: [-4, -572], head: [30, -656], hr: 60, th: 166, sh2: 176, ua: 116, fa: 112, gear: 1.0, frame: '#245a46', top: '#8a4630', topD: '#63301f', pant: '#2e2b3a', skin: '#eeb592', hair: '#2b1915', shoe: '#3a241c', scarf: 290, bike: 13, tr: 48, scale: 1.04 },
  { r: 164, back: -224, front: 236, bb: [-12, -154], seat: [-100, -396], grip: [152, -480], crank: 62, hip: [-92, -414], sh: [-4, -572], head: [30, -656], hr: 60, th: 166, sh2: 176, ua: 116, fa: 112, gear: 0.9, frame: '#245a46', top: '#35528f', topD: '#233a6b', pant: '#232238', skin: '#e9ad8e', hair: '#2b1915', shoe: '#2a1c1c', scarf: 290, bike: 13, tr: 52, scale: 1.04 },
];
const STUDIO = cv(1200, 1000), ORIGIN = [600, 950];
const bufA = cv(1200, 1000), bufB = cv(1200, 1000);
// 一组部件画完后，沿轮廓加一道受光边和一道背光面
function group(out, draw, rim, rimA = 0.95, shadeA = 0.3) {
  const a = bufA.getContext('2d'), b = bufB.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, 1200, 1000); a.translate(...ORIGIN); draw(a); a.setTransform(1, 0, 0, 1, 0, 0);
  for (const [dx, dy, color, alpha] of [[16, -9, '#101a46', shadeA], [-4.5, 4.5, rim, rimA]]) {
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, 1200, 1000); b.drawImage(bufA, 0, 0);
    b.globalCompositeOperation = 'destination-out'; b.drawImage(bufA, dx, dy);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = color; b.fillRect(0, 0, 1200, 1000);
    a.globalCompositeOperation = 'source-atop'; a.globalAlpha = alpha; a.drawImage(bufB, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
  }
  out.drawImage(bufA, 0, 0);
}

function wheel(g, x, y, r, ang, tyre) {
  g.strokeStyle = 'rgba(215,220,232,0.85)'; g.lineWidth = 2.6;
  for (let i = 0; i < 14; i++) { const a = ang + (i * TAU) / 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.stroke(); }
  g.strokeStyle = '#1d1a22'; g.lineWidth = tyre; g.beginPath(); g.arc(x, y, r - tyre / 2, 0, TAU); g.stroke();
  g.strokeStyle = '#cfd3de'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r - tyre - 2, 0, TAU); g.stroke();
  g.fillStyle = '#b9becb'; disc(g, x, y, 10); g.fillStyle = '#4a4552'; disc(g, x, y, 5);
  g.fillStyle = '#ff9d2e'; disc(g, x + Math.cos(ang + 0.2) * r * 0.55, y + Math.sin(ang + 0.2) * r * 0.55, 6);
}

function pinwheel(g, x, y, r, ang) {
  const cols = ['#e8443a', '#ffc928', '#2f9fe0', '#4cbc62', '#e8443a', '#ffc928'];
  for (let i = 0; i < 6; i++) {
    const a = ang + (i * TAU) / 6;
    g.fillStyle = cols[i]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    g.quadraticCurveTo(x + Math.cos(a + 0.75) * r * 1.15, y + Math.sin(a + 0.75) * r * 1.15, x + Math.cos(a + 1.0) * r * 0.46, y + Math.sin(a + 1.0) * r * 0.46); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + 0.3) * r * 0.7, y + Math.sin(a + 0.3) * r * 0.7); g.fill();
  }
  g.fillStyle = '#fff3c4'; disc(g, x, y, r * 0.13);
}

function scarf(g, x, y, len, t, w) {
  const top = [], bot = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, px = x - u * len, py = y + Math.sin(u * 7.5 - t * 13) * 20 * u + Math.sin(u * 13 - t * 21) * 6 * u + u * u * 22 - u * 26;
    const hw = w * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.1))) * (1 + 0.28 * Math.sin(u * 9 - t * 17));
    top.push([px, py - hw]); bot.push([px, py + hw]);
  }
  g.fillStyle = '#e03328'; g.beginPath(); top.forEach((p) => g.lineTo(...p)); bot.reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fill();
  line(g, top.map(([a, b]) => [a, b + w * 0.55]).slice(1, 16), 4, 'rgba(120,14,20,0.55)');
  for (let i = 0; i < 4; i++) { const p = top[18], q = bot[0]; const fx = lerp(p[0], q[0], i / 3), fy = lerp(p[1], q[1], i / 3); line(g, [[fx, fy], [fx - 24, fy + Math.sin(t * 15 + i) * 7]], 4.5, '#e03328'); }
}

function head(g, x, y, r, A, t, k, look = 0) {
  // 脑后的头发先画
  if (k < 3) {
    const n = k === 0 ? 1.1 : k === 1 ? 2.3 : 2.0;
    const sw = Math.sin(t * 11) * 0.12;
    g.fillStyle = A.hair; g.beginPath(); g.moveTo(x - r * 0.55, y - r * 0.55);
    g.bezierCurveTo(x - r * (1.2 + n * 0.4), y - r * (0.85 + sw), x - r * (1.2 + n * 0.75), y - r * (0.1 - sw), x - r * (1.15 + n), y + r * (0.25 + sw * 2));
    g.bezierCurveTo(x - r * (0.9 + n * 0.55), y + r * (0.15 - sw), x - r * 1.2, y + r * 0.35, x - r * 0.6, y + r * 0.3); g.closePath(); g.fill();
    line(g, [[x - r * 1.12, y - r * 0.56], [x - r * 1.02, y + r * 0.08]], r * 0.17, '#e03328');
  }
  // 脸
  g.fillStyle = A.skin; disc(g, x, y, r);
  g.beginPath(); g.moveTo(x + r * 0.86, y - r * 0.18); g.quadraticCurveTo(x + r * 1.24, y + r * 0.18, x + r * 0.9, y + r * 0.3); g.fill();
  // 头发盖住上半和后脑
  g.fillStyle = A.hair; g.beginPath(); g.arc(x, y, r * 1.07, Math.PI * 0.72, Math.PI * 1.82); g.quadraticCurveTo(x + r * 0.55, y - r * 0.38, x + r * 0.08, y - r * 0.4); g.quadraticCurveTo(x - r * 0.05, y + r * 0.1, x - r * 0.3, y + r * 0.12); g.quadraticCurveTo(x - r * 0.5, y + r * 0.72, x - r * 0.72, y + r * 0.74); g.closePath(); g.fill();
  line(g, [[x - r * 0.75, y - r * 0.5], [x - r * 0.1, y - r * 0.92], [x + r * 0.45, y - r * 0.82]], r * 0.09, 'rgba(255,190,140,0.35)');
  // 耳朵、眼睛、腮红、笑
  g.fillStyle = A.skin; ell(g, x - r * 0.2, y + r * 0.14, r * 0.15, r * 0.19);
  g.strokeStyle = '#2a1512'; g.lineWidth = r * 0.085; g.lineCap = 'round'; g.beginPath(); g.arc(x + r * 0.53, y + r * (0.08 - look), r * 0.13, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
  g.fillStyle = 'rgba(232,104,90,0.45)'; ell(g, x + r * 0.45, y + r * 0.34, r * 0.19, r * 0.12);
  g.beginPath(); g.lineWidth = r * 0.07; g.arc(x + r * 0.66, y + r * 0.45, r * 0.18, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  if (k === 0) {            // 小黄帽
    g.fillStyle = '#ffd33a'; g.beginPath(); g.arc(x - r * 0.04, y - r * 0.42, r * 0.92, Math.PI, TAU); g.fill();
    ell(g, x + r * 0.55, y - r * 0.4, r * 0.75, r * 0.14, 0.06); g.fillStyle = '#e03328'; g.fillRect(x - r * 0.94, y - r * 0.6, r * 1.8, r * 0.15);
  }
  if (k === 3) {            // 毛线帽
    g.fillStyle = '#e9e2d2'; g.beginPath(); g.arc(x - r * 0.08, y - r * 0.3, r * 1.08, Math.PI * 0.98, Math.PI * 1.98); g.fill();
    line(g, [[x - r * 1.1, y - r * 0.24], [x + r * 0.95, y - r * 0.4]], r * 0.3, '#cfc5ad'); g.fillStyle = '#f4efe2'; disc(g, x - r * 0.45, y - r * 1.36, r * 0.34);
    g.fillStyle = A.hair; g.beginPath(); g.moveTo(x - r * 0.9, y - r * 0.1); g.bezierCurveTo(x - r * 1.5, y + r * 0.5, x - r * 1.6, y + r * 1.0, x - r * 1.9, y + r * 1.2); g.bezierCurveTo(x - r * 1.1, y + r * 1.25, x - r * 0.7, y + r * 0.7, x - r * 0.45, y + r * 0.4); g.fill();
  }
}

function rider(ctx, k, t, x) {
  const A = AGES[k], s = dist(t), wa = s / (A.r * A.scale), ca = wa * A.gear, rim = SEA[k].rim;
  const bob = Math.sin(ca * 2) * (k === 1 ? 9 : 4) + (k === 0 ? Math.sin(t * 9) * 3 : 0);
  const rock = k === 0 ? Math.sin(t * 6.2) * 0.028 : k === 1 ? Math.sin(ca) * 0.018 : 0;
  const pedal = (ph) => [A.bb[0] + Math.cos(ca + ph) * A.crank, A.bb[1] + Math.sin(ca + ph) * A.crank];
  const up = (p) => [p[0], p[1] + bob];
  const hip = up(A.hip), sh = up(A.sh), hd = [A.head[0], A.head[1] + bob * 1.15];
  const tr = A.tr, legR = tr * 0.72;
  const leg = (g, ph, dark) => {
    const f = pedal(ph), ankle = [f[0] - 8, f[1] - tr * 0.55];
    const h = [hip[0] + (dark ? 8 : -4), hip[1]];
    const knee = ik(h, ankle, A.th, A.sh2, -1);
    const pc = dark ? mix(A.pant, '#0d0b18', 0.4) : A.pant, sk = dark ? mix(A.skin, '#3a1c18', 0.4) : A.skin;
    limb(g, h, legR, knee, legR * 0.7, pc);
    if (k < 2) { limb(g, knee, legR * 0.6, ankle, legR * 0.36, sk); limb(g, [lerp(knee[0], ankle[0], 0.68), lerp(knee[1], ankle[1], 0.68)], legR * 0.45, ankle, legR * 0.4, dark ? '#b9b7c4' : '#f4f1ea'); }
    else { limb(g, knee, legR * 0.7, ankle, legR * 0.46, pc); }
    limb(g, [ankle[0] - 6, ankle[1] + tr * 0.2], tr * 0.34, [ankle[0] + tr * 0.8, ankle[1] + tr * 0.36], tr * 0.25, dark ? mix(A.shoe, '#0d0b18', 0.4) : A.shoe);
    line(g, [A.bb, f], A.bike * 0.8, '#8b8f9e'); line(g, [[f[0] - 20, f[1] + 3], [f[0] + 20, f[1] + 3]], 11, '#22202a');
  };
  const arm = (g, dark) => {
    const s0 = [sh[0] + (dark ? 14 : -6), sh[1] + tr * 0.35], hand = [A.grip[0] + (dark ? 10 : 0), A.grip[1]];
    const el = ik(s0, hand, A.ua, A.fa, 1);
    const tc = dark ? mix(A.top, '#0d0b18', 0.38) : A.top, sk = dark ? mix(A.skin, '#3a1c18', 0.35) : A.skin;
    limb(g, s0, tr * 0.55, el, tr * 0.4, tc);
    if (k < 2) limb(g, el, tr * 0.32, hand, tr * 0.24, sk); else limb(g, el, tr * 0.42, hand, tr * 0.28, tc);
    g.fillStyle = k === 3 ? (dark ? '#8f241f' : '#c5332b') : sk; disc(g, hand[0], hand[1], tr * 0.34);
  };

  const g = STUDIO.getContext('2d'); g.clearRect(0, 0, 1200, 1000);
  // 远侧的腿和手
  group(g, (q) => { leg(q, Math.PI, true); arm(q, true); }, rim, 0.45);
  // 车
  group(g, (q) => {
    wheel(q, A.back, -A.r, A.r, wa, A.r * 0.13); wheel(q, A.front, -A.r, A.r, wa + 0.7, A.r * 0.13);
    const B = [A.back, -A.r], F = [A.front, -A.r], seatTop = [A.seat[0] + 6, A.seat[1] + 22], headTube = [A.grip[0] - 6, A.grip[1] + A.r * 0.42];
    for (const [w, r0, a0, a1] of [[B, A.r + 9, 1.0, 1.82], [F, A.r + 9, 1.22, 1.86]]) { q.strokeStyle = A.frame; q.lineWidth = 12; q.lineCap = 'round'; q.beginPath(); q.arc(w[0], w[1], r0, Math.PI * a0, Math.PI * a1); q.stroke(); }
    line(q, [B, A.bb, seatTop, B], A.bike, A.frame); line(q, [seatTop, headTube, A.bb], A.bike * 1.15, A.frame); line(q, [headTube, F], A.bike, A.frame);
    line(q, [headTube, [A.grip[0] - 14, A.grip[1] - 12], [A.grip[0] + 16, A.grip[1] - 4]], A.bike * 0.85, '#c9ccd8');
    line(q, [[A.grip[0] - 2, A.grip[1] - 6], [A.grip[0] + 20, A.grip[1] - 2]], A.bike * 1.6, '#4b2c22');
    line(q, [seatTop, A.seat], A.bike * 0.8, '#c9ccd8'); limb(q, [A.seat[0] - 30, A.seat[1] - 2], 13, [A.seat[0] + 30, A.seat[1] + 2], 8, '#4b2c22');
    q.fillStyle = '#6c6f80'; disc(q, A.bb[0], A.bb[1], A.crank * 0.52); q.fillStyle = '#c9ccd8'; disc(q, A.bb[0], A.bb[1], A.crank * 0.2);
    line(q, [[A.bb[0], A.bb[1] - A.crank * 0.5], [B[0], B[1] - 9]], 3.5, '#565868'); line(q, [[A.bb[0], A.bb[1] + A.crank * 0.5], [B[0], B[1] + 9]], 3.5, '#565868');
    if (k === 0) {          // 辅助轮
      line(q, [B, [A.back - 56, -30]], 8, '#c9ccd8'); wheel(q, A.back - 56, -29, 29, wa * 3, 9);
    }
    if (k === 0 || k === 2) {   // 车筐
      const bx = A.front - 26, by = A.grip[1] + (k === 0 ? 26 : 40), bw = k === 0 ? 76 : 122, bh = k === 0 ? 52 : 78;
      if (k === 2) { for (let i = 0; i < 11; i++) { q.fillStyle = ['#d9741f', '#ffc043', '#a8461a'][i % 3]; ell(q, bx + 20 + hash(i, 3) * (bw - 30), by - hash(i, 4) * 40, 20, 9, hash(i, 5) * 3); } q.fillStyle = '#c7402c'; disc(q, bx + 34, by - 6, 19); disc(q, bx + 74, by - 4, 18); q.fillStyle = '#e8a23a'; disc(q, bx + 98, by - 8, 17); }
      q.fillStyle = '#c08a48'; q.beginPath(); q.moveTo(bx, by); q.lineTo(bx + bw, by); q.lineTo(bx + bw - 12, by + bh); q.lineTo(bx + 12, by + bh); q.closePath(); q.fill();
      for (let i = 1; i < 6; i++) line(q, [[bx + (i * bw) / 6, by + 4], [bx + (i * bw) / 6 - (i - 3) * 3, by + bh - 4]], 4, '#96632e');
      line(q, [[bx, by + 3], [bx + bw, by + 3]], 9, '#d9a55e'); line(q, [[bx + 8, by + bh * 0.55], [bx + bw - 8, by + bh * 0.55]], 4, '#e0b272');
    }
    if (k === 3) {          // 车灯和后座
      q.fillStyle = '#c9ccd8'; disc(q, A.grip[0] + 6, A.grip[1] + 28, 17); q.fillStyle = '#fff2b0'; disc(q, A.grip[0] + 13, A.grip[1] + 28, 11);
      line(q, [[B[0], B[1]], [A.back - 14, -372], [A.seat[0] - 20, -372]], 10, '#8b8f9e'); line(q, [[A.back - 48, -374], [A.seat[0] - 62, -374]], 17, '#4b2c22');
      line(q, [[A.back - 44, -378], [A.back - 54, -470]], 10, '#8b8f9e');
    }
  }, rim, 0.85, 0.22);
  // 车把上的风车（小时候）
  if (k === 0) group(g, (q) => { line(q, [[A.grip[0] - 4, A.grip[1] - 6], [A.grip[0] + 30, A.grip[1] - 122]], 7, '#c99a5b'); pinwheel(q, A.grip[0] + 30, A.grip[1] - 122, 48, s / 62); }, rim, 0.7, 0.1);
  const wrap = () => group(g, (q) => scarf(q, sh[0] - 6, sh[1] - 2 + bob * 0.2, A.scarf, t, tr * 0.34), rim, 0.9, 0.22);
  if (k === 3) wrap();
  // 后座的孩子
  if (k === 3) group(g, (q) => {
    const cx = -208, cy = -386 + bob * 0.6, reach = seg(t, 6.15, 6.75, ease.move);
    limb(q, [cx - 4, cy - 2], 27, [cx + 58, cy + 30], 20, '#2f3358'); limb(q, [cx + 58, cy + 30], 19, [cx + 50, cy + 92], 14, '#2f3358');
    limb(q, [cx + 46, cy + 94], 15, [cx + 80, cy + 98], 12, '#d8423a');
    limb(q, [cx - 6, cy - 18], 42, [cx + 4, cy - 98], 32, '#f2b51f');
    const hx = cx + 14, hy = cy - 164;
    head(q, hx, hy, 52, { skin: '#f6c29c', hair: '#3b231c' }, t, 0, 0.04 * reach);
    // 一只手抱住妈妈，一只手举着风车
    limb(q, [cx + 8, cy - 92], 18, [cx + 66, cy - 66], 13, '#f2b51f'); q.fillStyle = '#d8423a'; disc(q, cx + 72, cy - 64, 14);
    const hand = [lerp(cx - 52, cx - 74, reach), lerp(cy - 116, cy - 168, reach)];
    limb(q, [cx - 8, cy - 90], 18, [cx - 52, cy - 70], 14, '#e3a514'); limb(q, [cx - 52, cy - 70], 14, hand, 11, '#e3a514');
    q.fillStyle = '#d8423a'; disc(q, hand[0], hand[1], 14);
    const tip = [hand[0] - 30, hand[1] - 112];
    line(q, [[hand[0] + 4, hand[1] + 16], tip], 7, '#c99a5b'); pinwheel(q, tip[0], tip[1], 58, s / 70);
  }, rim, 0.9, 0.24);
  // 身子、近侧的腿、头、手
  group(g, (q) => {
    // 身子
    const waist = [hip[0], hip[1] - 4];
    limb(q, waist, tr * 1.02, [sh[0], sh[1] + tr * 0.3], tr * 0.92, A.top);
    if (k === 0) line(q, [[lerp(waist[0], sh[0], 0.15) + tr * 0.45, lerp(waist[1], sh[1], 0.15)], [sh[0] + tr * 0.6, sh[1] + tr * 0.35]], 6, A.topD);
    if (k >= 2) {           // 长大衣下摆往后飘
      const fl = Math.sin(t * 10) * 9;
      q.fillStyle = A.top; q.beginPath(); q.moveTo(waist[0] + tr * 0.9, waist[1] - 8); q.quadraticCurveTo(waist[0] - 20, waist[1] + 62, waist[0] - 116, waist[1] + 44 + fl); q.quadraticCurveTo(waist[0] - 70, waist[1] - 10, waist[0] - tr * 0.9, waist[1] - 34); q.closePath(); q.fill();
    }
    line(q, [[waist[0] - tr * 0.7, waist[1] + 2], [waist[0] + tr * 0.8, waist[1] - 6]], 9, A.topD);
    leg(q, 0, false);
    limb(q, [sh[0] + 2, sh[1] + 4], tr * 0.4, [hd[0] - 6, hd[1] + A.hr * 0.6], tr * 0.36, A.skin);
  }, rim);
  if (k < 3) wrap();
  group(g, (q) => { head(q, hd[0], hd[1], A.hr, A, t, k); limb(q, [sh[0] - 22, sh[1] + 4], tr * 0.34, [sh[0] + 34, sh[1] - 2], tr * 0.3, '#e03328'); }, rim, 0.9, 0.22);
  group(g, (q) => arm(q, false), rim);

  // 影子、贴上画面
  const sc = A.scale;
  ctx.save(); ctx.translate(x, ROAD + 26);
  ctx.fillStyle = k === 3 ? 'rgba(34,44,96,0.34)' : 'rgba(80,40,30,0.24)';
  for (const [wx, rx] of [[A.back, A.r * 0.95], [A.front, A.r * 0.95]]) ell(ctx, wx * sc - rx * 0.42, 3, rx * 1.05 * sc, 13);
  ell(ctx, -70, 5, A.front * 1.6 * sc, 17);
  ctx.rotate(rock * 0.5); ctx.scale(sc, sc);
  ctx.drawImage(STUDIO, -ORIGIN[0], -ORIGIN[1]);
  ctx.restore();
  if (k === 3) {            // 车灯照亮前面的雪
    const lx = x + (A.grip[0] + 14) * sc, ly = ROAD + 26 + (A.grip[1] + 28) * sc;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const gr = ctx.createLinearGradient(lx, ly, lx + 560, ROAD + 40); gr.addColorStop(0, 'rgba(255,214,130,0.34)'); gr.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(lx, ly - 8); ctx.lineTo(lx + 640, ROAD - 50); ctx.lineTo(lx + 600, ROAD + 76); ctx.closePath(); ctx.fill();
    const rg = ctx.createRadialGradient(lx + 360, ROAD + 34, 5, lx + 360, ROAD + 34, 300); rg.addColorStop(0, 'rgba(255,206,120,0.5)'); rg.addColorStop(1, 'rgba(255,206,120,0)');
    ctx.translate(lx + 360, ROAD + 34); ctx.scale(1, 0.24); ctx.translate(-lx - 360, -ROAD - 34); ctx.fillStyle = rg; disc(ctx, lx + 360, ROAD + 34, 300);
    ctx.restore();
  }
}

// ── 花瓣、叶子、雪、蒲公英 ──
function fall(ctx, k, t, near) {
  const n = k === 1 ? (near ? 0 : 16) : near ? 8 : k === 3 ? 240 : k === 2 ? 56 : 90, s = dist(t);
  for (let i = 0; i < n; i++) {
    const depth = near ? 1.8 + hash(i, 3) : 0.35 + hash(i, 3) * 0.9, id = near ? i + 700 : i;
    const vy = (k === 3 ? 90 : k === 1 ? -22 : 130) * depth, vx = k === 1 ? 30 : -60;
    let x = hash(id, 1) * 2200 + vx * t - s * depth * (near ? 0.55 : 0.75) + Math.sin(t * 2.2 + id) * 26 * depth;
    x = (((x % 2200) + 2200) % 2200) - 140;
    let y = hash(id, 2) * 1200 + vy * t + Math.sin(t * 3 + id * 2) * 12;
    y = (((y % 1200) + 1200) % 1200) - 60;
    const sz = (near ? 1.6 : 1) * depth, spin = t * (2 + hash(id, 4) * 4) + id, flat = 0.3 + 0.7 * Math.abs(Math.cos(spin));
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin * 0.6); ctx.globalAlpha = near ? 0.62 : 0.92;
    if (k === 0) { ctx.fillStyle = i % 3 ? '#ffc4d4' : '#fff0f4'; ell(ctx, 0, 0, 10 * sz, 6.5 * sz * flat); }
    else if (k === 2) { ctx.scale(1, flat); leafShape(ctx, 0, 0, sz * 0.95, 0, ['#e0761c', '#ffbe3a', '#b5481a'][i % 3]); }
    else if (k === 3) { ctx.fillStyle = '#ffffff'; disc(ctx, 0, 0, (1.6 + hash(id, 6) * 3.2) * sz); }
    else { ctx.fillStyle = 'rgba(255,255,240,0.3)'; disc(ctx, 0, 0, 5.5 * sz); ctx.fillStyle = '#fffff2'; disc(ctx, 0, 0, 2 * sz); }
    ctx.restore();
  }
}

let ASSET;
const scroll = (ctx, img, off, y = 0) => { const x = -(((off % 3840) + 3840) % 3840); ctx.drawImage(img, x, y); ctx.drawImage(img, x + 3840, y); };

function world(ctx, k, t) {
  const A = ASSET[k], s = dist(t);
  ctx.drawImage(A.sky, 0, 0);
  scroll(ctx, A.clouds, s * 0.035 + t * 8 + 300);
  scroll(ctx, A.far, s * 0.07 + 700);
  scroll(ctx, A.mid, s * 0.3);
  scroll(ctx, A.bank, s * 0.62 + [180, 900, 320, 1250][k]);
  scroll(ctx, A.road, s);
  if (k === 1) {            // 夏天的蜻蜓
    for (let i = 0; i < 3; i++) {
      const x = 1250 + i * 210 + Math.sin(t * 2.1 + i * 2) * 60 - (t - 2.7) * 130, y = 450 + i * 70 + Math.sin(t * 5 + i) * 24;
      line(ctx, [[x - 26, y], [x + 14, y - 2]], 5, '#c8402c'); ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (const d of [-1, 1]) { ell(ctx, x, y + d * 13 * Math.abs(Math.sin(t * 60 + i)), 20, 5, d * 0.5); ell(ctx, x + 10, y + d * 10, 16, 4, d * 0.9); }
      ctx.fillStyle = '#8f2a1c'; disc(ctx, x + 17, y - 2, 6);
    }
  }
  fall(ctx, k, t, false);
  rider(ctx, k, t, CX);
  scroll(ctx, A.near, s * 1.7, 815);
  const bx = 130 - (((s * 1.25 - [-100, 900, 2000, 3200][k]) % 3000 + 3000) % 3000) * 0.45;
  ctx.drawImage(A.bough, bx + Math.sin(t * 1.7) * 5, -34 + Math.sin(t * 2.3) * 4);
  ctx.drawImage(A.bough, bx + 1900, -130);
  fall(ctx, k, t, true);
  // 一层和天色一致的光
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  const gr = ctx.createLinearGradient(1700, 0, 200, 1080); gr.addColorStop(0, rgba(SEA[k].rim, 0.5)); gr.addColorStop(1, rgba('#1a1c48', 0.35));
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: CUTS[0], what: '小女孩带着辅助轮骑车，车把上插着风车', view: '主角', hero: '骑车的小女孩', cam: '跟随', why: '认住人、车、红围巾' },
    { id: 'B', from: CUTS[0], to: CUTS[1], what: '树干扫过，她长成少女，夏天', view: '主角', hero: '站起来蹬车的少女', cam: '跟随', why: '第一次藏切', carry: '红围巾、同一个行进位置' },
    { id: 'C', from: CUTS[1], to: CUTS[2], what: '树干扫过，她长成大人，秋天', view: '主角', hero: '大人', cam: '跟随', why: '第二次藏切', carry: '红围巾' },
    { id: 'D', from: CUTS[2], to: DUR, what: '树干扫过，冬夜，后座的孩子举着那只风车', view: '主角', hero: '母女', cam: '跟随', why: '结果', carry: '风车' },
  ],
  events: [{ t: 0.3, what: '骑车' }, { t: CUTS[0], what: '长大' }, { t: CUTS[1], what: '成年' }, { t: CUTS[2], what: '带着孩子' }, { t: 6.4, what: '举起风车' }],
  audio: null,
  async load() {
    const G = gl(TW, H), prog = G.program(BARK);
    const trunks = [
      makeTrunk(G, prog, 3, { moss: 1 }, SEA[0].rim, '#bfefff'),
      makeTrunk(G, prog, 11, { moss: 0.8 }, '#d8fbff', '#ffb14a'),
      makeTrunk(G, prog, 23, { moss: 0.3 }, '#ffb14a', '#a9ccff'),
    ];
    const CG = gl(1920, 280), cloudProg = CG.program(CLOUD);
    ASSET = SEA.map((s, k) => {
      const trees = [0, 1, 2].map((i) => makeTree(s.tree, 100 + i * 7 + k, s.leaf));
      return { sky: makeSky(s, k), clouds: makeClouds(s, k, CG, cloudProg), far: makeFar(s, k), mid: makeMid(s, k, trees), bank: makeBank(s, k, trees), road: makeRoad(s, k), near: makeNear(s, k), bough: makeBough(s, k) };
    });
    ASSET.trunks = trunks;
  },
  shutter: (t) => (CUTS.some((c) => Math.abs(t - c) < PASS / 2 + 0.05) ? 18 : 4),
  draw(ctx, t) {
    const frame = Math.round(t * FPS) / FPS;               // 换季按整帧算，不能在半帧里混出两个世界
    const k = CUTS.filter((c) => frame >= c - 1e-6).length;
    world(ctx, k, t);
    CUTS.forEach((c, i) => {
      if (Math.abs(t - c) > PASS / 2 + 0.03) return;
      const tt = frame + (t - frame) * 0.2;               // 树干的拖影收短一半，树皮还看得清
      const p = (tt - (c - PASS / 2)) / PASS;
      const x = lerp(1960, -TW - 80, p) - 80;
      ctx.drawImage(ASSET.trunks[i], x, 0);
    });
  },
};
