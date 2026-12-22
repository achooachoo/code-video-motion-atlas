// 072 翻页与折幕：装修撕墙纸，整面墙纸从右上角卷下来，背面带着浆糊，底下是小时候画在墙上的蜡笔画。
import { seg, ease, clamp, lerp, hash, noise, text } from '/kit/lib.js';
import { gl } from '/kit/gl.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.2, FLOOR = 938, TAU = Math.PI * 2;
const cv = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
function line(g, pts, w, color) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
const speck = (g, w, h, n, cols, r0, r1, seed) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; ell(g, hash(seed, i, 1) * w, hash(seed, i, 2) * h, r0 + hash(seed, i, 3) * (r1 - r0), r0 + hash(seed, i, 4) * (r1 - r0) * 0.6, hash(seed, i, 5) * 3); } };

// ── 墙纸正面 ──
function makePaper() {
  const c = cv(W, FLOOR), g = c.getContext('2d');
  g.fillStyle = '#dca63a'; g.fillRect(0, 0, W, FLOOR);
  for (let x = 0; x < W; x += 80) { g.fillStyle = 'rgba(255,236,170,0.16)'; g.fillRect(x, 0, 34, FLOOR); g.fillStyle = 'rgba(150,96,14,0.12)'; g.fillRect(x + 56, 0, 4, FLOOR); }
  const motif = (x, y) => {
    g.save(); g.translate(x, y);
    g.fillStyle = '#f7e6b4';
    for (let k = 0; k < 8; k++) { g.save(); g.rotate((k * TAU) / 8); ell(g, 0, -26, k % 2 ? 6 : 10, k % 2 ? 15 : 22); g.restore(); }
    g.fillStyle = '#a8601c'; ell(g, 0, 0, 10, 10); g.fillStyle = '#f7e6b4'; ell(g, 0, 0, 4, 4);
    g.strokeStyle = '#9b7a24'; g.lineWidth = 4;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, 30); g.quadraticCurveTo(s * 52, 46, s * 56, 14); g.stroke(); g.fillStyle = '#8f8426'; ell(g, s * 58, 10, 7, 14, s * 0.5); ell(g, s * 34, 46, 12, 6, s * 0.4); }
    g.restore();
  };
  for (let j = 0; j < 8; j++) for (let i = -1; i < 12; i++) motif(i * 180 + (j % 2) * 90 + 40, j * 140 + 50);
  speck(g, W, FLOOR, 9000, ['rgba(90,50,0,0.10)', 'rgba(255,245,200,0.12)'], 0.8, 2.6, 3);
  for (const x of [640, 1280]) { g.fillStyle = 'rgba(80,44,0,0.28)'; g.fillRect(x, 0, 2, FLOOR); g.fillStyle = 'rgba(255,244,200,0.35)'; g.fillRect(x + 2, 0, 2, FLOOR); }
  // 右上角受潮起翘的水渍
  for (let i = 0; i < 5; i++) { const rg = g.createRadialGradient(1850 - i * 40, 20 + i * 24, 10, 1850 - i * 40, 20 + i * 24, 210 - i * 24); rg.addColorStop(0, 'rgba(120,70,10,0.10)'); rg.addColorStop(0.8, 'rgba(120,70,10,0.16)'); rg.addColorStop(1, 'rgba(120,70,10,0)'); g.fillStyle = rg; g.fillRect(1300, 0, 620, 500); }
  return c;
}
// ── 墙纸背面：牛皮纸色，刷过浆糊 ──
function makeBack(front) {
  const c = cv(W, FLOOR), g = c.getContext('2d');
  g.fillStyle = '#c9a674'; g.fillRect(0, 0, W, FLOOR);
  g.globalAlpha = 0.1; g.drawImage(front, 0, 0); g.globalAlpha = 1;
  for (let i = 0; i < 700; i++) {
    const x = hash(7, i) * W, y = hash(8, i) * FLOOR, len = 50 + hash(9, i) * 190;
    line(g, [[x, y], [x + len * 0.2, y + len * 0.55], [x + len * 0.55, y + len]], 3 + hash(10, i) * 15, i % 2 ? 'rgba(255,250,232,0.30)' : 'rgba(160,120,66,0.13)');
  }
  speck(g, W, FLOOR, 7000, ['rgba(120,90,50,0.18)', 'rgba(255,255,240,0.35)'], 0.8, 3, 11);
  return c;
}

// ── 墙纸底下：白灰墙上的蜡笔画 ──
function crayon(g, pts, color, width = 15, seed = 1) {
  const P = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 14));
    for (let k = 0; k < n; k++) { const u = k / n, s = i * 37 + k; P.push([lerp(a[0], b[0], u) + noise(s * 0.37, seed) * 4, lerp(a[1], b[1], u) + noise(s * 0.41, seed + 9) * 4]); }
  }
  P.push(pts.at(-1));
  g.globalAlpha = 0.96; line(g, P, width * 0.9, color); g.globalAlpha = 1;
  for (let i = 1; i < P.length; i++) for (let k = 0; k < 16; k++) {
    const u = hash(seed, i, k), off = (hash(seed, i, k, 2) - 0.5) * width * 1.35;
    const x = lerp(P[i - 1][0], P[i][0], u), y = lerp(P[i - 1][1], P[i][1], u), d = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]) + Math.PI / 2;
    g.fillStyle = hash(seed, i, k, 3) < 0.22 ? 'rgba(236,230,216,0.85)' : color;
    ell(g, x + Math.cos(d) * off, y + Math.sin(d) * off, 1.3 + hash(seed, i, k, 4) * 1.8, 1.1);
  }
}
const ring = (x, y, rx, ry = rx, n = 34, from = 0) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + (i / n) * TAU * 1.04) * rx, y + Math.sin(from + (i / n) * TAU * 1.04) * ry]);
function fill(g, path, color, seed, angle = 0.8, gap = 15) {          // 孩子那种一道道涂色
  g.save(); g.beginPath(); path.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.clip();
  const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy);
  const d = [Math.cos(angle), Math.sin(angle)], n = [-d[1], d[0]];
  for (let s = -R, i = 0; s < R; s += gap, i++) crayon(g, [[cx + n[0] * s - d[0] * R, cy + n[1] * s - d[1] * R], [cx + n[0] * s + d[0] * R, cy + n[1] * s + d[1] * R]], color, gap * 0.82, seed + i);
  g.restore();
}
function person(g, x, y, h, dress, hair, seed, long) {
  const head = h * 0.19, hy = y - h + head;
  const body = [[x, hy + head], [x - h * 0.2, y - h * 0.24], [x + h * 0.2, y - h * 0.24], [x, hy + head]];
  fill(g, body, dress, seed); crayon(g, body, dress, 13, seed + 1);
  for (const s of [-1, 1]) crayon(g, [[x + s * h * 0.08, y - h * 0.24], [x + s * h * 0.1, y], [x + s * h * 0.17, y]], '#3d3a52', 11, seed + 2 + s);
  for (const s of [-1, 1]) crayon(g, [[x + s * h * 0.05, hy + head * 1.7], [x + s * h * 0.29, y - h * 0.42]], '#c7764a', 10, seed + 4 + s);
  crayon(g, ring(x, hy, head), '#c7764a', 11, seed + 7);
  for (let i = 0; i < 16; i++) { const a = Math.PI + (i / 15) * Math.PI; crayon(g, [[x + Math.cos(a) * head * 0.75, hy + Math.sin(a) * head * 0.75], [x + Math.cos(a) * head * 1.2, hy + Math.sin(a) * head * 1.2 + (long && (i < 3 || i > 12) ? head * 1.1 : 6)]], hair, 10, seed + 9 + i); }
  for (const s of [-1, 1]) { g.fillStyle = '#2c2430'; ell(g, x + s * head * 0.36, hy - head * 0.05, 7, 9); g.fillStyle = 'rgba(230,90,90,0.55)'; ell(g, x + s * head * 0.56, hy + head * 0.32, head * 0.17, head * 0.11); }
  crayon(g, [[x - head * 0.4, hy + head * 0.34], [x - head * 0.15, hy + head * 0.56], [x + head * 0.18, hy + head * 0.55], [x + head * 0.42, hy + head * 0.3]], '#d0342c', 8, seed + 30);
}
function makeUnder() {
  const c = cv(), g = c.getContext('2d');
  g.fillStyle = '#ece6d8'; g.fillRect(0, 0, W, FLOOR);
  for (let i = 0; i < 30; i++) { const x = hash(21, i) * W, y = hash(22, i) * FLOOR, r = 70 + hash(23, i) * 210; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, i % 2 ? 'rgba(255,255,255,0.28)' : 'rgba(190,168,130,0.09)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  speck(g, W, FLOOR, 8000, ['rgba(120,100,70,0.14)', 'rgba(255,255,255,0.6)'], 0.7, 2.4, 25);
  for (let i = 0; i < 70; i++) { const x = hash(26, i) * W, y = hash(27, i) * FLOOR; line(g, [[x, y], [x + 30 + hash(28, i) * 80, y + hash(29, i) * 14 - 7]], 4, 'rgba(214,168,80,0.16)'); }
  // 草地
  for (let i = 0; i < 90; i++) { const x = 60 + i * 15.5; crayon(g, [[x, 872], [x + 14, 838 + hash(i, 40) * 18]], '#4c9a3c', 9, 50 + i); }
  crayon(g, [[50, 874], [700, 868], [1460, 876]], '#3f8a33', 12, 3);
  // 太阳
  fill(g, ring(190, 160, 78), '#f6b81e', 60); crayon(g, ring(190, 160, 80), '#ee8a12', 13, 61);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; crayon(g, [[190 + Math.cos(a) * 102, 160 + Math.sin(a) * 102], [190 + Math.cos(a) * (140 + (i % 2) * 24), 160 + Math.sin(a) * (140 + (i % 2) * 24)]], '#ee8a12', 12, 70 + i); }
  for (const s of [-1, 1]) { g.fillStyle = '#5a3410'; ell(g, 190 + s * 26, 146, 8, 11); }
  crayon(g, [[158, 184], [176, 200], [202, 201], [224, 182]], '#b23a20', 9, 83);
  // 房子
  const walls = [[150, 858], [150, 610], [470, 610], [470, 858], [150, 858]];
  fill(g, walls, '#f2a53c', 100, 1.2); crayon(g, walls, '#c86a1c', 13, 101);
  const roof = [[112, 620], [308, 452], [512, 618], [112, 620]];
  fill(g, roof, '#d6382c', 110, 0.3); crayon(g, roof, '#a8251c', 14, 111);
  const door = [[268, 856], [268, 720], [352, 720], [352, 856]]; fill(g, door, '#8a5a30', 120, 1.5, 13); crayon(g, door, '#5e3a1c', 11, 121);
  for (const x of [176, 372]) { const q = [[x, 648], [x + 72, 648], [x + 72, 714], [x, 714], [x, 648]]; fill(g, q, '#58b4e8', 130 + x); crayon(g, q, '#2c6fb0', 10, 131 + x); crayon(g, [[x + 36, 648], [x + 36, 714]], '#2c6fb0', 7, 132 + x); crayon(g, [[x, 681], [x + 72, 681]], '#2c6fb0', 7, 133 + x); }
  // 一家三口
  person(g, 730, 866, 430, '#2f66c8', '#4a2a16', 200, false);
  person(g, 1180, 866, 400, '#d63a54', '#3a2012', 300, true);
  person(g, 955, 866, 270, '#f08c1a', '#3a2012', 400, true);
  crayon(g, [[855, 686], [898, 704]], '#c7764a', 10, 500); crayon(g, [[1010, 700], [1064, 698]], '#c7764a', 10, 501);
  // 气球
  fill(g, ring(915, 398, 52, 66), '#e0342c', 510); crayon(g, ring(915, 398, 53, 67), '#a81c18', 11, 511); crayon(g, [[915, 466], [900, 540], [906, 620], [875, 682]], '#3d3a52', 5, 512);
  // 彩虹、云、小鸟
  ['#d8362c', '#f08c1a', '#f2c318', '#4c9a3c', '#2f79c8', '#7a4bb0'].forEach((col, i) => crayon(g, Array.from({ length: 40 }, (_, k) => { const a = Math.PI + (k / 39) * Math.PI; return [955 + Math.cos(a) * (392 - i * 24), 372 + Math.sin(a) * (290 - i * 24)]; }), col, 20, 600 + i));
  for (const [x, y] of [[560, 368], [1350, 368]]) { for (const [dx, dy, r] of [[-46, 8, 34], [0, -12, 46], [46, 8, 34]]) { fill(g, ring(x + dx, y + dy, r), '#7cc4ee', 620 + dx + x, 0.1, 13); } crayon(g, [[x - 86, y + 36], [x + 86, y + 38]], '#3d8ac8', 10, 630); }
  // 身高刻度
  crayon(g, [[1560, 868], [1558, 300]], '#4a4650', 8, 700);
  const marks = [[700, '3 岁'], [612, '4 岁'], [540, '5 岁'], [462, '6 岁'], [398, '7 岁']];
  marks.forEach(([y], i) => crayon(g, [[1524, y + 3], [1606, y - 3]], ['#d8362c', '#2f79c8', '#4c9a3c', '#d8362c', '#7a4bb0'][i], 10, 710 + i));
  c.marks = marks;
  return c;
}
function floor(g) {
  const gr = g.createLinearGradient(0, FLOOR, 0, H); gr.addColorStop(0, '#8a5a34'); gr.addColorStop(1, '#b98050');
  g.fillStyle = gr; g.fillRect(0, FLOOR, W, H - FLOOR);
  for (let i = -8; i <= 8; i++) line(g, [[960 + i * 135, FLOOR], [960 + i * 178, H]], 3, 'rgba(60,32,12,0.5)');
  for (let i = 0; i < 260; i++) { const x = hash(31, i) * W, y = FLOOR + 6 + hash(32, i) * (H - FLOOR); line(g, [[x, y], [x + 20 + hash(33, i) * 80, y]], 1.5, 'rgba(70,36,10,0.3)'); }
  g.fillStyle = '#f6f2ea'; g.fillRect(0, FLOOR - 26, W, 30); g.fillStyle = 'rgba(80,60,40,0.35)'; g.fillRect(0, FLOOR + 4, W, 8);
}

// ── 卷页 ──
const CURL = `
uniform sampler2D F, B, U; uniform vec2 R, C, N; uniform float r, floorY; out vec4 o;
bool inSheet(vec2 q){return q.x>=0.&&q.x<=R.x&&q.y>=0.&&q.y<=floorY;}
// 这一点上有没有卷起来的那部分盖着
float cover(vec2 p){float d=dot(p-C,N); if(d>r)return 0.; float s=d>0.?r*(3.14159-asin(d/r)):3.14159*r-d; vec2 q=p+N*(s-d); return inSheet(q)?1.:0.;}
vec3 back(vec2 q){return texture(B,q/vec2(R.x,floorY)).rgb;}
vec3 front(vec2 q){return texture(F,q/vec2(R.x,floorY)).rgb;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  vec3 under=texture(U,p/R).rgb;
  float d=dot(p-C,N);
  // 卷起部分投下的软影（光从右上来，影子往左下）
  float sh=0.; for(int i=1;i<=10;i++){float k=float(i)/10.; sh+=cover(p+vec2(1.,-.7)*(k*r*1.3+6.))*(1.-k*.6);} sh/=7.;
  sh=clamp(sh,0.,1.);
  vec3 col;
  if(d>r){ col=under*(1.-sh*.45); }
  else if(d>0.){
    float th=asin(d/r);
    vec2 q2=p+N*(r*(3.14159-th)-d), q1=p+N*(r*th-d);
    float cy=sqrt(max(0.,1.-d*d/(r*r)));
    if(inSheet(q2)){ float lit=.66+.34*cy+.22*pow(max(0.,1.-abs(d/r-.35)*2.2),2.); col=back(q2)*lit; }
    else if(inSheet(q1)){ col=front(q1)*(.55+.45*cy); }
    else col=under*(1.-sh*.45);
  } else {
    vec2 q=p+N*(3.14159*r-d-d);
    q=p+N*(3.14159*r-2.*d);
    if(inSheet(q)){ float near=smoothstep(0.,r*1.4,-d); col=back(q)*(.98+.04*near); col*=.94+.06*smoothstep(0.,14.,min(min(q.x,R.x-q.x),min(q.y,floorY-q.y))); }
    else if(inSheet(p)) col=front(p)*(1.-sh*.4);
    else col=under*(1.-sh*.3);
  }
  o=vec4(col,1.);
}`;

let A;
const N = [0.8, -0.6], FAR = 2100;                       // 卷线的法向指向右上角；卷完要走 2100 像素
const peel = (t) => {
  const lift = seg(t, 0.62, 1.05, ease.move) * 0.075;
  const u = clamp((t - 1.1) / 2.75);
  const fall = (u * 0.3 + u * u * (2.2 - 1.5 * u)) * 1.02;          // 先慢后快，自己的分量把它拽下来，落地前收住
  return lift + fall;
};
function scraper(g, t) {
  const inn = seg(t, 0.12, 0.6, ease.arrive), out = seg(t, 1.02, 1.45, ease.leave);
  if (inn <= 0 || out >= 1) return;
  const jig = t > 0.55 && t < 0.95 ? Math.sin(t * 46) * 7 : 0;
  g.save(); g.translate(lerp(1350, 1832, inn) + out * 620 + jig, lerp(620, 84, inn) - out * 380); g.rotate(Math.PI - 0.62 - seg(t, 0.62, 1.0) * 0.2); g.scale(1.35, 1.35);
  g.shadowColor = 'rgba(60,30,0,0.35)'; g.shadowBlur = 16; g.shadowOffsetX = -22; g.shadowOffsetY = 26;
  const steel = g.createLinearGradient(0, -70, 0, 70); steel.addColorStop(0, '#f4f7fa'); steel.addColorStop(0.45, '#9aa4ae'); steel.addColorStop(0.55, '#d6dde3'); steel.addColorStop(1, '#77808a');
  g.fillStyle = steel; g.beginPath(); g.moveTo(-78, -74); g.lineTo(34, -46); g.lineTo(34, 46); g.lineTo(-78, 74); g.closePath(); g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = '#3b3f46'; g.fillRect(30, -26, 44, 52);
  const wood = g.createLinearGradient(0, -34, 0, 34); wood.addColorStop(0, '#f08a3c'); wood.addColorStop(0.5, '#d9621c'); wood.addColorStop(1, '#99400e');
  g.fillStyle = wood; g.beginPath(); g.roundRect(72, -34, 250, 68, 30); g.fill();
  g.fillStyle = '#cfd6dd'; for (const x of [120, 210]) ell(g, x, 0, 9, 9);
  g.restore();
}
// 前景：一架梯子和一桶蓝漆（在墙前面，不挡画）
function props(g) {
  g.save(); g.fillStyle = 'rgba(70,40,10,0.3)'; ell(g, 1788, 1050, 150, 22); ell(g, 70, 1052, 130, 20);
  g.translate(52, 0); const rail = (a, b, w) => { line(g, [a, b], w + 6, '#8a5a28'); line(g, [a, b], w, '#d9a35a'); line(g, [[a[0] - w * 0.25, a[1]], [b[0] - w * 0.25, b[1]]], w * 0.18, '#f2c98a'); };
  rail([1748, 520], [1668, 1056], 26); rail([1800, 520], [1892, 1056], 26);
  for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.22; rail([lerp(1748, 1668, u), lerp(520, 1056, u)], [lerp(1800, 1892, u), lerp(520, 1056, u)], 17); }
  g.fillStyle = '#c98f48'; g.beginPath(); g.roundRect(1726, 500, 96, 28, 8); g.fill(); g.translate(-52, 0);
  const bg = g.createLinearGradient(10, 0, 160, 0); bg.addColorStop(0, '#8d98a4'); bg.addColorStop(0.6, '#eef2f5'); bg.addColorStop(1, '#aab3bd');
  g.fillStyle = bg; g.beginPath(); g.moveTo(14, 908); g.lineTo(152, 908); g.lineTo(140, 1052); g.quadraticCurveTo(83, 1066, 26, 1052); g.closePath(); g.fill();
  g.fillStyle = '#2f79c8'; ell(g, 83, 908, 69, 17); g.fillStyle = '#4c97e0'; ell(g, 76, 905, 46, 9);
  g.fillStyle = '#2f79c8'; g.beginPath(); g.moveTo(112, 918); g.quadraticCurveTo(132, 926, 128, 972); g.quadraticCurveTo(122, 990, 116, 968); g.quadraticCurveTo(116, 938, 100, 922); g.fill();
  g.restore();
}
// 右边大窗照进来的光，带窗棂的影子
function sunlight(g, t) {
  const L = A.light, x = Math.sin(t * 0.5) * 6;
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.85; g.drawImage(L, x, 0); g.globalAlpha = 0.14; g.globalCompositeOperation = 'screen'; g.drawImage(L, x, 0); g.restore();
}
function makeLight() {
  const c = cv(), g = c.getContext('2d');
  g.fillStyle = 'rgba(40,40,80,0.34)'; g.fillRect(0, 0, W, H);
  g.filter = 'blur(20px)';
  const quad = (u0, u1, v0, v1) => { const P = (u, v) => [380 + u * 1180 + v * 400, -90 + v * 1020 - u * 40]; g.beginPath(); [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(([u, v], i) => (i ? g.lineTo(...P(u, v)) : g.moveTo(...P(u, v)))); g.closePath(); g.fill(); };
  g.fillStyle = '#ffe9b8';
  for (const [u0, u1] of [[0, 0.3], [0.335, 0.66], [0.695, 1]]) for (const [v0, v1] of [[0, 0.47], [0.52, 1.12]]) quad(u0, u1, v0, v1);
  return c;
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个场景',
  shots: [{ id: 'A', from: 0, to: DUR, what: '刮刀挑起墙纸一角，整张墙纸卷下来，露出蜡笔画', view: '全场、主角', hero: '墙纸与蜡笔画', cam: '慢推', why: '看清卷边、背面、影子' }],
  events: [{ t: 0.6, what: '刮刀挑角' }, { t: 1.2, what: '卷下' }, { t: 3.3, what: '落地' }, { t: 4.2, what: '看身高线' }],
  audio: null,
  async load() {
    const front = makePaper(), back = makeBack(front), under = makeUnder();
    floor(under.getContext('2d'));
    const G = gl(W, H), prog = G.program(CURL);
    A = { G, prog, F: G.image(front), B: G.image(back), U: G.image(under), marks: under.marks, light: makeLight(), frame: cv() };
  },
  shutter: (t) => (t > 0.1 && t < 3.6 ? 8 : 2),
  draw(ctx, t) {
    const { G, prog } = A, f = A.frame.getContext('2d');
    const k = peel(t), r = lerp(26, 110, seg(t, 0.7, 2.0)) - seg(t, 3.4, 3.9) * 40;
    const corner = [W, 0], dist = k * FAR;
    const C = [corner[0] - N[0] * dist + N[0] * r * 0.2, corner[1] - N[1] * dist + N[1] * r * 0.2];
    G.pass(prog, null, { F: A.F, B: A.B, U: A.U, C: k > 0 ? C : [W + 400, -300], N, r: Math.max(8, r), floorY: FLOOR });
    f.drawImage(G.canvas, 0, 0);
    // 身高线旁边的字，露出来以后才写得见
    const seen = (x, y) => (x - C[0]) * N[0] + (y - C[1]) * N[1] > r + 4 && k > 0;
    for (const [y, s] of A.marks) if (seen(1620, y) && seen(1730, y - 30)) text(f, s, 1624, y + 14, { size: 54, weight: 700, family: '"KaiTi","STKaiti",serif', fill: '#3d3a52', role: 'decor' });
    if (seen(230, 420) && seen(430, 370)) text(f, '我们家', 310, 420, { size: 92, weight: 700, family: '"KaiTi","STKaiti",serif', fill: '#d8362c', align: 'center', role: 'decor' });
    scraper(f, t);
    props(f);
    sunlight(f, t);
    // 最后慢慢推近到画上
    const z = 1 + seg(t, 3.4, 4.9, ease.glide) * 0.13;
    ctx.save(); ctx.translate(lerp(960, 1010, (z - 1) / 0.13), 610); ctx.scale(z, z); ctx.translate(-lerp(960, 1010, (z - 1) / 0.13), -610); ctx.drawImage(A.frame, 0, 0); ctx.restore();
  },
};
