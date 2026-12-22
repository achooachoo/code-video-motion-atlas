// 191 成核与结冰前沿推进。清晨枝头挂着一颗过冷露珠，珠里倒着一间亮灯的小屋；雪花一碰，冰从碰点长开，把小屋封进冰里。
import { gl, lens, NOISE } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp, hash, rng, layer } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6, FPS = 24;
const HIT = 1.25;                       // 雪花碰到水珠
const SHUT = 4.34;                      // 最后一小块水合上
const TIP = 4.46;                       // 冰尖顶出来
const D2R = Math.PI / 180;
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const N0 = norm([-0.7, 0.2, 0.68]);     // 成核点（水珠上的方向）
const NA = norm([1 - N0[0] * N0[0], -N0[0] * N0[1], -N0[0] * N0[2]]), NB = cross(N0, NA); // 成核点处的两根切线：右、上
const EYE_Q = norm([0.26, 0.06, 0.96]); // 最后合上的那一小块水（正好映着小屋的窗）

// ── 水珠外面的世界：一张全景。水珠里看到的是它倒过来的样子 ─────────────
const PW = 6144, PH = 2048;             // 横向 360 度，纵向 +60 到 -60 度
const PX = (az) => (az + 180) / 360 * PW, PY = (el) => (60 - el) / 120 * PH, DEG = PW / 360;
const HZ = -5;                          // 地平线
function paintWorld() {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'), R = rng(11);
  const lg = (y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); for (const [o, col] of stops) q.addColorStop(o, col); return q; };
  const glow = (x, y, r, col, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col.slice(0, 7) + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  g.fillStyle = lg(0, PY(HZ), [[0, '#030819'], [0.45, '#0a1942'], [0.70, '#19306b'], [0.82, '#434d8e'], [0.91, '#b8668f'], [0.96, '#ff8d58'], [1, '#ffc47a']]); g.fillRect(0, 0, PW, PY(HZ) + 4);
  glow(PX(17), PY(2), 22 * DEG, '#ff9c55', 0.85); glow(PX(17), PY(2), 7 * DEG, '#ffe4b0');
  g.filter = 'blur(7px)'; for (let i = 0; i < 46; i++) { const x = R() * PW, el = 4 + R() * 17, w = (5 + R() * 20) * DEG; g.fillStyle = el < 10 ? 'rgba(255,170,130,0.45)' : 'rgba(150,120,170,0.30)'; g.beginPath(); g.ellipse(x, PY(el), w, (0.25 + R() * 0.55) * DEG, 0, 0, 7); g.fill(); } g.filter = 'none';
  g.fillStyle = '#fff2cf'; g.beginPath(); g.arc(PX(17), PY(2.2), 1.7 * DEG, 0, 7); g.fill();
  for (let i = 0; i < 500; i++) { const el = 16 + R() * 44; g.fillStyle = `rgba(235,240,255,${0.3 + R() * 0.6})`; g.fillRect(R() * PW, PY(el), 2 + R() * 3, 2 + R() * 3); }
  // 远山两层
  const ridge = (base, amp, fill, seed) => { g.fillStyle = fill; g.beginPath(); g.moveTo(0, PH); for (let x = 0; x <= PW; x += 24) { const az = x / DEG; g.lineTo(x, PY(base + amp * (Math.abs(Math.sin(az * 0.071 + seed)) * 0.7 + 0.3 * Math.sin(az * 0.23 + seed * 3)))); } g.lineTo(PW, PH); g.fill(); };
  ridge(-3.2, 6, '#6a5a92', 1.3); ridge(-4.6, 3.6, '#463f74', 4.1);
  // 雪地
  g.fillStyle = lg(PY(HZ), PY(-45), [[0, '#d9b2c4'], [0.14, '#98a2d2'], [0.45, '#5a6aa8'], [1, '#2a3462']]); g.fillRect(0, PY(HZ), PW, PH - PY(HZ));
  g.filter = 'blur(9px)'; for (let i = 0; i < 160; i++) { const x = R() * PW, el = HZ - 1.5 - R() * R() * 34, w = (3 + R() * 14) * DEG; g.fillStyle = R() < 0.5 ? 'rgba(215,215,250,0.20)' : 'rgba(30,40,90,0.22)'; g.beginPath(); g.ellipse(x, PY(el), w, w * 0.07, (R() - 0.5) * 0.1, 0, 7); g.fill(); } g.filter = 'none';
  g.fillStyle = 'rgba(255,190,140,0.35)'; g.beginPath(); g.ellipse(PX(17), PY(HZ - 6), 7 * DEG, 5 * DEG, 0, 0, 7); g.fill();
  const pine = (az, el, h, col, snow) => {
    const x = PX(az), y = PY(el), hh = h * DEG;
    g.fillStyle = '#1a1830'; g.fillRect(x - hh * 0.025, y - hh * 0.12, hh * 0.05, hh * 0.14);
    for (let k = 0; k < 6; k++) {
      const u = k / 6, w = hh * 0.27 * (1 - u * 0.78), by = y - hh * (0.08 + u * 0.82), ty = by - hh * 0.27 * (1 - u * 0.3);
      g.fillStyle = col; g.beginPath(); g.moveTo(x, ty); g.lineTo(x + w, by); for (let j = 3; j >= -3; j--) g.lineTo(x + w * j / 3.5, by - (j % 2 ? hh * 0.018 : 0)); g.lineTo(x - w, by); g.fill();
      g.fillStyle = snow; g.beginPath(); g.moveTo(x, ty); g.quadraticCurveTo(x - w * 0.15, ty + (by - ty) * 0.55, x - w * 0.62, by - hh * 0.035); g.quadraticCurveTo(x - w * 0.3, by - hh * 0.07, x - w * 0.12, by - hh * 0.075); g.quadraticCurveTo(x + w * 0.05, ty + (by - ty) * 0.5, x, ty); g.fill();
    }
  };
  for (let i = 0; i < 150; i++) { const az = -180 + R() * 360; if (az > -27 && az < 2) continue; if (az > 9 && az < 25) continue; pine(az, HZ - 0.3 - R() * 1.2, 4 + R() * 6, '#2c2c58', 'rgba(170,165,215,0.45)'); }
  for (const [az, el, h] of [[-31, -10, 27], [-41, -12, 20], [5, -8.5, 18], [9.5, -9.5, 12], [31, -11, 25], [46, -13, 30], [-58, -15, 33], [66, -14, 22], [-24, -7, 13]]) pine(az, el, h, '#141d3c', 'rgba(180,192,238,0.85)');
  // 小屋：倒映在水珠里的主角
  const d = DEG, cx = PX(-10.5), gy = PY(-8.2), P = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](cx + x * d, gy - y * d)); g.closePath(); g.fill(); };
  glow(cx, gy - 1 * d, 15 * d, '#ff9a3c', 0.55);
  P([[4.6, 9], [6.2, 9], [6.2, 14.4], [4.6, 14.4]], '#4a2230');
  P([[4.3, 14.2], [6.5, 14.2], [6.4, 15.1], [4.4, 15.1]], '#eef0ff');
  P([[-7.6, 0], [7.6, 0], [7.6, 8], [0, 14], [-7.6, 8]], '#6d3326');
  for (let k = 1; k < 8; k++) P([[-7.6, k * 1.02], [7.6, k * 1.02], [7.6, k * 1.02 + 0.16], [-7.6, k * 1.02 + 0.16]], '#4a1f1b');
  P([[-9.6, 6.9], [0, 14.6], [9.6, 6.9], [9.6, 8.6], [0, 16.5], [-9.6, 8.6]], '#f4f4ff');
  P([[-9.6, 6.9], [0, 14.6], [9.6, 6.9], [9.2, 6.3], [0, 13.6], [-9.2, 6.3]], '#2b1420');
  const win = (x, y, w, h) => { P([[x - 0.35, y - 0.35], [x + w + 0.35, y - 0.35], [x + w + 0.35, y + h + 0.35], [x - 0.35, y + h + 0.35]], '#2b1420'); P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#ffd36a'); glow(cx + (x + w / 2) * d, gy - (y + h / 2) * d, w * d * 0.8, '#fff3c0'); P([[x + w / 2 - 0.16, y], [x + w / 2 + 0.16, y], [x + w / 2 + 0.16, y + h], [x + w / 2 - 0.16, y + h]], '#3a1a18'); P([[x, y + h / 2 - 0.16], [x + w, y + h / 2 - 0.16], [x + w, y + h / 2 + 0.16], [x, y + h / 2 + 0.16]], '#3a1a18'); };
  win(0.6, 2.4, 5, 4.6);
  P([[-5.6, 0], [-2.4, 0], [-2.4, 5.4], [-5.6, 5.4]], '#2b1420'); P([[-5.2, 0], [-2.8, 0], [-2.8, 5], [-5.2, 5]], '#8c3b2a');
  win(-1.3, 9.2, 2.6, 2.2);
  g.fillStyle = '#e6e2fb'; g.beginPath(); g.ellipse(cx, gy + 0.2 * d, 10.5 * d, 1.1 * d, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,184,90,0.55)'; g.beginPath(); g.ellipse(cx + 3 * d, gy + 1.3 * d, 4.2 * d, 0.9 * d, 0, 0, 7); g.fill();
  for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(215,205,235,${0.5 - k * 0.045})`; g.beginPath(); g.arc(cx + (5.4 + k * 0.55 + Math.sin(k) * 0.6) * d, gy - (16.2 + k * 1.15) * d, (0.6 + k * 0.2) * d, 0, 7); g.fill(); }
  return c;
}
// 虚掉的版本：直接看到的背景。高光处另外画几颗圆形光斑
function blurred(src, px, bokeh) {
  const w = PW / 2, h = PH / 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0, w, h); g.filter = 'none';
  if (bokeh) {
    const R = rng(29), K = 0.5; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {
      const az = -45 + R() * 90, el = -9 + R() * R() * 14, r = (0.25 + R() * 0.6) * DEG * K;
      g.fillStyle = R() < 0.7 ? `rgba(255,${150 + (R() * 80 | 0)},${80 + (R() * 80 | 0)},${0.05 + R() * 0.17})` : `rgba(160,190,255,${0.05 + R() * 0.12})`;
      g.filter = 'blur(2px)'; g.beginPath(); g.arc(PX(az) * K, PY(el) * K, r, 0, 7); g.fill();
    }
  }
  return c;
}

// ── 冰晶枝杈：以成核点为圆心的方位等距图，半径 = 沿球面走过的角度 ───────────
const DW = 2048;
function paintFerns() {
  const c = document.createElement('canvas'); c.width = c.height = DW; const g = c.getContext('2d'), R = rng(7);
  g.fillStyle = '#000'; g.fillRect(0, 0, DW, DW); g.globalCompositeOperation = 'lighten'; g.lineCap = 'round';
  const seg2 = (a, b, w, v) => { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  // 一根羽状枝：自己带弯，两侧密生小羽，小羽再带更细的刺
  const plume = (x, y, ang, len, w, level, bend) => {
    const step = [13, 9, 7][level]; let s = 0, a = ang, k = 0;
    while (s < len) {
      const u = s / len; a += bend * step + (R() - 0.5) * 0.07;
      const nx = x + Math.cos(a) * step, ny = y + Math.sin(a) * step;
      seg2([x, y], [nx, ny], Math.max(1.1, w * (1 - u * 0.8)), Math.round([255, 185, 125][level] * (1 - u * 0.25)));
      if (level < 2 && k % (level ? 2 : 2) === 1) for (const d of [1, -1]) {
        if (R() < 0.12) continue;
        const l = Math.min((len - s) * 0.62, level ? 34 : 55 + 120 * Math.min(1, s / 420)) * (0.35 + R() * R() * 1.2);
        if (l > 8) plume(nx, ny, a + d * (0.86 + R() * 0.2), l, w * 0.5, level + 1, -d * (0.0016 + R() * 0.0045) * (level ? 1.6 : 1));
      }
      x = nx; y = ny; s += step; k++;
    }
  };
  const C = DW / 2;
  // 六根主枝（冰是六方的），其余的枝从半路另起，中间只留一小片六角冰板
  for (const [deg, len, bend] of [[9, 920, 0.0009], [66, 780, -0.0012], [-49, 880, 0.0010], [127, 640, 0.0013], [-114, 700, -0.0011], [188, 540, 0.0008]]) plume(C, C, -deg * D2R, len, len > 600 ? 6.5 : 5, 0, bend);
  for (const [deg, r0, turn, len, bend] of [[37, 190, 14, 520, 0.0022], [-20, 250, -12, 560, -0.0024], [96, 150, 16, 420, -0.0026], [-82, 230, -15, 440, 0.0025], [155, 170, 12, 320, -0.0022], [-150, 210, -18, 340, 0.0022], [22, 520, -30, 330, 0.003], [-36, 560, 26, 300, -0.003]]) plume(C + Math.cos(-deg * D2R) * r0, C + Math.sin(-deg * D2R) * r0, -(deg + turn) * D2R, len, 4.2, 0, bend);
  g.fillStyle = 'rgb(175,175,175)'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(C + Math.cos(k * Math.PI / 3 + 0.16) * 26, C + Math.sin(k * Math.PI / 3 + 0.16) * 26); g.fill();
  return c;
}

// ── 主着色器 ───────────────────────────────────────────────────────
const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float sweep, foc, T, front, moving, age, flash, tip, sway, glowk, sunk, dip;
uniform vec3 n0,na,nb,eq; uniform sampler2D PS, PB, FN; uniform sampler3D NZ; out vec4 o;
const vec3 CEN = vec3(0.,-.05,0.), PIV = vec3(0.,1.36,0.);
const vec3 LS = vec3(.74,.26,-.62), LK = vec3(-.50,.62,.60);
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec2 puv(vec3 d){ float az = atan(d.x,-d.z), el = asin(clamp(d.y,-1.,1.)); return vec2(az/6.2831853+.5, clamp(.5 - el/2.0944, .001, .999)); }
vec3 world(vec3 d, float lod){ vec3 c = lin(textureLod(PS, puv(d), lod).rgb); float s = max(dot(d, vec3(.292,.038,-.955)),0.); return c*(1.+ sunk*pow(s,900.)*5.) + vec3(1.,.55,.22)*pow(s,60.)*.5*sunk; }
vec3 soft(vec3 d){ vec3 c = lin(textureLod(PB, puv(d), 0.).rgb); float s = max(dot(d, vec3(.292,.038,-.955)),0.); return c + vec3(1.,.6,.3)*pow(s,400.)*2.2*sunk; }
float nz(vec3 p){ return texture(NZ,p).r; }
float smin(float a, float b, float k){ float h = clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h) - k*h*(1.-h); }
float smin3(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b) - h*h*h*k/6.; }
float rcone(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 ba=b-a, pa=p-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h) - mix(ra,rb,h); }
float cone(vec3 p, float r1, float r2, float h){ vec2 q = vec2(length(p.xz), p.y); float b=(r1-r2)/h, a=sqrt(1.-b*b), k=dot(q,vec2(-b,a)); if(k<0.) return length(q)-r1; if(k>a*h) return length(q-vec2(0,h))-r2; return dot(q,vec2(a,b))-r1; }
// 前沿到达的“路程"：从成核点沿球面走多远。噪声让它不齐，窗子那一块最后到
float arrive(vec3 p){
  vec3 d = normalize(p - CEN);
  float r = acos(clamp(dot(d,n0),-1.,1.));
  float w = (nz(p*.42+.17)-.5)*.55 + (nz(p*1.35+.6)-.5)*.16;
  float q = acos(clamp(dot(d,eq),-1.,1.));
  return r + w*smoothstep(0.,.4,r) + 2.05*exp(-q*q/.17);
}
float body(vec3 p){
  float d = length((p-CEN)*vec3(1.,.985,1.)) - 1.0;
  d = smin3(d, cone(p-vec3(0,.34,0), .78, .08, 1.05), .50);
  if(tip>0.) d = smin(d, cone(vec3(p.x-.015,-(p.y+.84),p.z-.015), .24, .004, .21+.24*tip), .12);
  return d;
}
float drop(vec3 p){
  float d = body(p);
  if(age>0. && age<1.6){ vec3 u = normalize(p-CEN); float a = acos(clamp(dot(u,n0),-1.,1.));
    float liquid = smoothstep(front-.05, front+.35, arrive(p));
    d += .019*sin(10.*a - 26.*age)*exp(-age*2.8)*smoothstep(0.,.08,age)*smoothstep(a*.0, a+.001, age*5.)*liquid; }
  return d;
}
vec3 dnorm(vec3 p){ vec2 e=vec2(.0025,-.0025); return normalize(e.xyy*drop(p+e.xyy)+e.yyx*drop(p+e.yyx)+e.yxy*drop(p+e.yxy)+e.xxx*drop(p+e.xxx)); }
// 枝条
vec2 twig(vec3 p){
  p.y += dip;
  float d = rcone(p, vec3(-3.6,1.98,-.25), vec3(-1.35,1.60,-.05), .19, .125);
  d = smin(d, rcone(p, vec3(-1.35,1.60,-.05), vec3(.02,1.45,0), .125, .095), .08);
  d = smin(d, rcone(p, vec3(.02,1.45,0), vec3(1.30,1.57,-.14), .095, .068), .07);
  d = smin(d, rcone(p, vec3(1.30,1.57,-.14), vec3(3.5,1.55,-.5), .068, .035), .06);
  d = smin(d, rcone(p, vec3(-1.35,1.62,-.05), vec3(-1.85,2.3,-.1), .065, .022), .05);
  d = smin(d, rcone(p, vec3(1.3,1.58,-.14), vec3(1.78,2.05,-.02), .045, .016), .04);
  d = min(d, rcone(p, vec3(.55,1.52,-.05), vec3(.80,1.28,.05), .030, .014));
  float snow = rcone(p, vec3(-3.4,2.17,-.25), vec3(-1.55,1.74,-.05), .17, .075);
  snow = smin(snow, rcone(p, vec3(-1.05,1.685,-.02), vec3(-.3,1.555,0), .055, .075), .08);
  snow = smin(snow, rcone(p, vec3(.40,1.585,-.03), vec3(1.15,1.62,-.12), .072, .03), .08);
  float n = texture(NZ, p*1.9).b;
  snow += (texture(NZ,p*.8).g-.5)*.11 + (texture(NZ,p*2.4).g-.5)*.05 + (n-.5)*.025;
  float frost = d - .022*smoothstep(.45,.9,n)*smoothstep(-.05,.05,p.y-1.44) + (texture(NZ,p*3.1).g-.5)*.012;
  return snow < frost ? vec2(snow,1.) : vec2(frost,0.);
}
float ferns(vec3 p){
  vec3 d = normalize(p-CEN); float r = acos(clamp(dot(d,n0),-1.,1.)); vec2 t = vec2(dot(d,na), dot(d,nb)); float l = length(t);
  t = l>1e-4 ? t/l : vec2(1,0);
  return textureLod(FN, .5 + .5*(r/3.14159265)*vec2(t.x,-t.y), .6).r;
}
vec3 h33(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
vec4 facet(vec3 p){ vec3 i = floor(p), f = fract(p); float d1=9., d2=9.; vec3 id=vec3(0); for(int a=-1;a<2;a++) for(int b=-1;b<2;b++) for(int c=-1;c<2;c++){ vec3 g=vec3(a,b,c), r=g+h33(i+g)-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=h33(i+g+17.); } else if(d<d2) d2=d; } return vec4(id, sqrt(d2)-sqrt(d1)); }
vec3 bgAt(vec3 rd){ return soft(rd); }
void main(){
  vec2 u = (gl_FragCoord.xy*2.-R)/R.y;
  vec3 rd = normalize(cX*u.x + cY*u.y + cZ*foc), ro = cP;
  vec3 col = bgAt(rd);
  // 水珠在自己的坐标里走：绕挂点轻轻摆
  float cs = cos(sway), sn = sin(sway); mat2 M = mat2(cs,-sn,sn,cs), Mi = mat2(cs,sn,-sn,cs);
  vec3 o2 = ro - PIV; o2.y += dip; o2.xy = M*o2.xy; o2 += PIV; vec3 d2 = rd; d2.xy = M*d2.xy;
  // 外廓光：水珠后面的背景被它的边缘压暗一圈
  float tD = 1e9, nearD = 1e9; {
    vec3 oc = o2 - CEN; float b = dot(oc,d2), c = dot(oc,oc) - 2.6, h = b*b-c;
    if(h>0.){ float t = -b-sqrt(h), te = -b+sqrt(h); for(int i=0;i<140;i++){ vec3 p = o2+d2*t; float d = drop(p); nearD=min(nearD,d); if(d<.0006){ tD=t; break; } t += d*.75; if(t>te) break; } }
  }
  float tW = 1e9, wid = 0.; {
    float t = 5.6; for(int i=0;i<150;i++){ vec3 p = ro+rd*t; if(p.y<.8){ if(rd.y<=0.) break; t += max((.8-p.y)/rd.y, .02); continue; } vec2 d = twig(p); if(d.x<.0007){ tW=t; wid=d.y; break; } t += d.x*.7; if(t>9.6) break; }
  }
  if(tW < tD){
    vec3 p = ro+rd*tW; vec2 e = vec2(.004,-.004);
    vec3 n = normalize(e.xyy*twig(p+e.xyy).x+e.yyx*twig(p+e.yyx).x+e.yxy*twig(p+e.yxy).x+e.xxx*twig(p+e.xxx).x);
    float g1 = texture(NZ, p*vec3(1.2,5.,5.)*.55).g, g2 = texture(NZ,p*4.).b;
    float rimS = pow(max(dot(n,normalize(vec3(.8,.35,-.45))),0.),2.);
    float sky = .5+.5*n.y, key = max(dot(n,normalize(LK)),0.);
    vec3 c;
    if(wid>.5){ c = vec3(.62,.70,.92)*(.18+.30*sky+.55*key) + vec3(1.9,1.0,.5)*rimS*.9; c += step(.80,texture(NZ,p*9.).b)*pow(g2,3.)*1.5; }
    else {
      c = mix(vec3(.020,.011,.010), vec3(.11,.058,.040), smoothstep(.3,.75,g1))*(.35+.7*sky+1.3*key) + vec3(1.6,.72,.30)*rimS*(.35+g1*.7);
      float rime = smoothstep(.50,.78,g2 + .35*n.y - .12) ; c = mix(c, vec3(.55,.66,.92)*(.35+.4*sky+.5*key) + vec3(1.6,.9,.55)*rimS, rime*.9);
    }
    col = c;
  } else if(tD < 1e8){
    vec3 p = o2+d2*tD; vec3 n = dnorm(p); float ct = clamp(dot(n,-d2),0.,1.);
    // 穿进去、从背面出来
    vec3 r1 = refract(d2, n, 1./1.333); float t2 = .02; for(int i=0;i<70;i++){ float d = -drop(p+r1*t2); if(d<.001) break; t2 += max(d*.8,.006); if(t2>3.) break; }
    vec3 q = p + r1*t2; vec3 n2 = dnorm(q); vec3 r2 = refract(r1, -n2, 1.333); if(dot(r2,r2)<.1) r2 = reflect(r1,-n2);
    vec3 w2 = r2; w2.xy = Mi*w2.xy;
    float lod = .3 + 4.2*smoothstep(.45,.04,ct);
    vec3 liq = vec3(world(normalize(w2 + vec3(.004,0,0)),lod).r, world(w2,lod).g, world(normalize(w2 - vec3(.004,0,0)),lod).b) * vec3(.98,1.02,1.08) * 1.12;
    vec3 rf = reflect(d2,n); vec3 wr = rf; wr.xy = Mi*wr.xy;
    float F = .02 + .98*pow(1.-ct,5.);
    liq = mix(liq, world(wr, 2.5), F);
    liq *= mix(.30, 1., smoothstep(.0,.42,ct));
    // 左上一块天光、一颗小点，右缘被太阳勾亮，左下有一弯聚光
    vec2 h1 = vec2(rf.x+.46, rf.y-.56);
    float box = smoothstep(.20,.13,abs(h1.x + h1.y*.55))*smoothstep(.15,.09,abs(h1.y - h1.x*.35))*step(0.,rf.z);
    liq += vec3(.75,.88,1.2)*box*1.5 + vec3(3.)*pow(max(dot(rf,normalize(vec3(-.18,.40,.9))),0.),900.);
    liq += vec3(2.6,1.35,.6)*pow(1.-ct,2.4)*smoothstep(-.1,.9,n.x)*.75 + vec3(.22,.34,.75)*pow(1.-ct,3.)*smoothstep(.0,.9,-n.x+n.y*.5)*.8;
    vec2 cq = (n.xy - vec2(-.50,-.60))*mat2(.77,.64,-.64,.77);
    liq += vec3(1.5,.85,.42)*exp(-cq.x*cq.x/.012 - cq.y*cq.y/.11)*.55;
    // 冰
    float ar = arrive(p), fz = front - ar;
    float ice = smoothstep(-.006,.010,fz)*step(.001,front);
    float fern = ferns(p);
    float rr = acos(clamp(dot(normalize(p-CEN),n0),-1.,1.));
    float lead = step(.02,front)*smoothstep(-.34,-.02,fz)*fern*(1.-ice);        // 枝杈抢在冰锋前面
    vec3 c = liq;
    if(ice>0.){
      float e = .014; vec3 gx = normalize(cross(vec3(0,1,0), n)), gy = cross(n,gx);
      float fx = ferns(p+gx*e)-fern, fy = ferns(p+gy*e)-fern;
      vec3 dn = normalize(p-CEN); vec2 tg = vec2(dot(dn,na),dot(dn,nb)); tg /= max(length(tg),1e-4);
      vec4 fc = facet(vec3(tg*7.5 + (nz(p*2.3)-.5)*.7, rr*2.1));
      vec3 m = normalize(n + (fc.rgb-.5)*.27 - (gx*fx+gy*fy)*.85);
      vec3 mid = p + r1*t2*.4;
      float cloud = texture(NZ, mid*.55).g, vein = texture(NZ, mid*1.6).b;
      vec3 bd = normalize(mix(d2,r2,.45) + (fc.rgb-.5)*.03); bd.xy = Mi*bd.xy;
      vec3 thru = soft(bd);
      float key = max(dot(m,normalize(LK)),0.), sun = max(dot(m,normalize(LS)),0.), sky = .5+.5*m.y;
      vec3 body_ = vec3(.045,.12,.34)*(.35+.85*sky) + vec3(.32,.48,.78)*pow(key,1.5)*.55 + vec3(1.3,.62,.30)*pow(sun,2.)*.8;
      body_ *= .80 + .45*smoothstep(.2,.8,cloud);
      vec3 ic = mix(thru*.9, body_, .66);
      ic *= .95 + .10*fc.r;
      ic += vec3(.35,.55,.95)*smoothstep(.07,.0,fc.a)*.22*smoothstep(.05,.3,rr)*smoothstep(.35,.75,cloud);
      ic += vec3(.55,.74,1.05)*smoothstep(.62,.88,vein)*.14;
      ic += vec3(.66,.83,1.12)*fern*(.34 + .62*key + .22*sky) + vec3(1.5,.92,.55)*fern*sun*.65;
      vec3 rm = reflect(d2,m);
      ic += vec3(.8,.9,1.2)*pow(max(dot(rm,normalize(LK)),0.),24.)*.75 + vec3(1.2)*pow(max(dot(rm,normalize(vec3(-.2,.4,.9))),0.),140.)*.9;
      float sp = smoothstep(.83,.93,texture(NZ,p*7.3).b);
      ic += sp*pow(max(dot(rm, normalize(vec3(sin(T*2.3+p.y*31.+p.x*17.)*.4-.2, .35, 1.))),0.),30.)*8.;
      ic += vec3(2.9,1.35,.50)*pow(1.-ct,2.0)*smoothstep(-.15,.9,n.x-n.y*.3) + vec3(.22,.55,1.15)*pow(1.-ct,2.2)*smoothstep(-.3,.9,-n.x)*1.1;
      float band = exp(-pow((n.x*.86 + n.y*.40 - sweep)/.11, 2.));
      ic += vec3(1.9,1.30,.80)*band*(.30 + fern*3.2 + smoothstep(.07,.0,fc.a)*.7);
      // 窗灯最后被封进去，在冰里化成一团暖光
      vec3 dd = normalize(p-CEN); float wq = acos(clamp(dot(dd,eq),-1.,1.));
      float ember = smoothstep(2.7,3.2,front);
      ic += (vec3(3.2,1.25,.16)*exp(-wq*wq/.016)*.75 + vec3(2.0,.62,.08)*exp(-wq*wq/.13)*.42)*glowk*ember*(.8+.4*cloud)*(1.+fern*1.5);
      c = mix(c, ic, ice);
    }
    c += vec3(.75,.90,1.15)*lead*(.55+.9*max(dot(n,normalize(LK)),0.));
    float edge = exp(-fz*fz/(.022*.022))*moving*step(.03,front);
    c += vec3(1.1,1.55,2.0)*edge*.85*(.6+.6*texture(NZ,p*4.).b);
    c += vec3(.25,.42,.70)*exp(-pow((fz+.07)/.06,2.))*moving*step(.05,front)*.22;
    // 成核那一下
    float a0 = acos(clamp(dot(normalize(p-CEN),n0),-1.,1.));
    c += vec3(3.,4.,5.)*flash*(exp(-a0*a0/.0022) + .12*exp(-a0*a0/.05));
    col = c;
  } else {
    col *= 1. - .28*exp(-max(nearD,0.)*38.);
  }
  o = vec4(col,1.);
}`;

let G, P, hdr, TX, N3, FG;
// 倒推映射：出片的调色（ACES）会把颜色压一压，背景贴图先提亮补回来
const camAt = (t) => {
  const z = keys(t, [[0, 0], [1.15, 0.12], [2.5, 1, ease.glide], [3.7, 1], [5.1, 0, ease.glide], [DUR, 0]]);
  return lens([lerp(0, -0.13, z), lerp(0.20, 0.17, z), lerp(8.5, 7.92, z)], [lerp(0, -0.09, z), lerp(0.20, 0.16, z), 0], 22);
};
const project = (c, p) => { const v = p.map((x, i) => x - c.cP[i]), z = dot(v, c.cZ); return [W / 2 + dot(v, c.cX) * c.foc / z * H / 2, H / 2 - dot(v, c.cY) * c.foc / z * H / 2]; };
const frontAt = (t) => keys(t, [[HIT, 0], [HIT + 0.12, 0.07, ease.linear], [HIT + 0.62, 0.40, ease.glide], [3.55, 2.30, ease.move], [3.95, 2.82, ease.linear], [SHUT, 3.18, ease.glide], [SHUT + 0.5, 4.3, ease.linear]]);
const swayAt = (t) => 0.012 * Math.sin(t * 2.3) * (t < HIT ? 1 : Math.exp(-(t - HIT) * 1.2)) + (t > HIT ? 0.035 * Math.sin((t - HIT) * 9) * Math.exp(-(t - HIT) * 2.4) : 0);
const dipAt = (t) => (t > TIP ? 0.035 * Math.sin((t - TIP) * 16) * Math.exp(-(t - TIP) * 5) : 0) + (t > HIT ? 0.016 * Math.sin((t - HIT) * 14) * Math.exp(-(t - HIT) * 4) : 0);

// ── 雪花 ──────────────────────────────────────────────
function flake(g, x, y, r, rot, tilt, a) {
  if (a <= 0) return;
  g.save(); g.translate(x, y); g.globalAlpha = a; g.rotate(-0.5); g.scale(tilt, 1); g.rotate(rot + 0.5); g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(120,170,255,0.9)'; g.shadowBlur = 16;
  for (const [col, wk] of [['#b9ccf6', 1], ['#ffffff', 0.45]]) {
    g.strokeStyle = col;
    for (let k = 0; k < 6; k++) {
      g.save(); g.rotate(k * Math.PI / 3);
      const L = (x1, y1, x2, y2, w) => { g.lineWidth = w * r * wk; g.beginPath(); g.moveTo(x1 * r, y1 * r); g.lineTo(x2 * r, y2 * r); g.stroke(); };
      L(0, 0, 1, 0, 0.085);
      for (const [u, l] of [[0.34, 0.26], [0.56, 0.34], [0.77, 0.22]]) for (const s of [-1, 1]) L(u, 0, u + l * 0.5, s * l * 0.866, 0.052);
      L(0.88, 0, 0.97, 0.08, 0.04); L(0.88, 0, 0.97, -0.08, 0.04);
      g.restore();
    }
  }
  g.fillStyle = '#eef4ff'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(Math.cos(k * Math.PI / 3) * r * 0.2, Math.sin(k * Math.PI / 3) * r * 0.2); g.fill();
  g.restore();
}
function heroFlake(ctx, t, c) {
  const at = (s) => { const c2 = swayAt(s), p = [N0[0] * 1.02, N0[1] * 1.02 - 0.05, N0[2] * 1.02]; const dx = p[0], dy = p[1] - 1.36; return project(c, [dx * Math.cos(c2) - dy * Math.sin(c2), dx * Math.sin(c2) + dy * Math.cos(c2) + 1.36 - dipAt(s), p[2]]); };
  const end = at(t < HIT ? HIT : t), u = clamp(t / HIT), e = 1 - (1 - u) ** 1.35;
  const x = end[0] - (1 - e) * 500 + Math.sin(u * 7.5) * 46 * (1 - u), y = end[1] - (1 - e) * 330 - Math.sin(u * 5.2) * 30 * (1 - u);
  const age = t - HIT, a = age < 0 ? 1 : 1 - seg(age, 0.1, 0.75), k = age < 0 ? 0 : seg(age, 0, 0.6, ease.arrive);
  flake(ctx, t < HIT ? x : end[0], t < HIT ? y : end[1], 66 * (1 - 0.35 * k), (t < HIT ? t : HIT) * 2.1, t < HIT ? 0.55 + 0.45 * Math.abs(Math.cos((HIT - t) * 3.1 + 0.35)) : 0.55 + 0.45 * Math.cos(0.35), a);
}
function snowfall(ctx, t, near) {
  const n = near ? 9 : 70;
  for (let i = 0; i < n; i++) {
    const s = near ? 40 : 0, z = hash(i, s + 1), r = near ? 9 + z * 16 : 1.6 + z * z * 6, sp = near ? 90 + z * 80 : 26 + z * 50;
    const x = ((hash(i, s + 2) * (W + 200) + t * (18 + z * 26) + Math.sin(t * 1.3 + i) * 22) % (W + 200)) - 100, y = ((hash(i, s + 3) * (H + 100) + t * sp) % (H + 100)) - 50;
    if (near && Math.abs(x - W / 2) < 520) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(235,242,255,${near ? 0.42 : 0.62})`); g.addColorStop(0.7, `rgba(220,232,255,${near ? 0.3 : 0.3})`); g.addColorStop(1, 'rgba(220,232,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}
// 左下角压一枝虚掉的雪松
function foreground() {
  return layer('fg', W, H, (g) => {
    const R = rng(5);
    g.filter = 'blur(8px)';
    const bough = (x0, y0, x1, y1, n, len) => {
      g.lineCap = 'round';
      g.strokeStyle = '#0d1226'; g.lineWidth = 26; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 40, x1, y1); g.stroke();
      for (let i = 0; i < n; i++) {
        const u = R(), x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 20, a = (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.9) + Math.atan2(y1 - y0, x1 - x0), l = len * (0.5 + R() * 0.6) * (1 - u * 0.5);
        g.strokeStyle = ['#0b1a2e', '#12263c', '#0a1222'][i % 3]; g.lineWidth = 5 + R() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      for (let i = 0; i < 170; i++) { const u = R() * 0.95, x = lerp(x0, x1, u) + (R() - 0.5) * 70, y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 20 - 6 - R() * R() * 34; g.fillStyle = i % 6 ? (i % 2 ? 'rgba(112,134,196,0.8)' : 'rgba(170,188,236,0.75)') : 'rgba(255,205,170,0.8)'; g.beginPath(); g.ellipse(x, y, 7 + R() * 17, 5 + R() * 8, R(), 0, 7); g.fill(); }
    };
    bough(-90, 960, 430, 1070, 260, 150);
    bough(2000, 900, 1590, 1085, 170, 120);
  });
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一滴', from: 0, to: DUR, what: '雪花碰上枝头的露珠，冰从碰点长满整滴，把珠里的小屋封住', view: '主角', hero: '露珠，占画面高七成六', cam: '慢推', why: '一个机位看清冰锋从哪来、走到哪' }],
  events: [{ t: 0.2, what: '雪花飘来' }, { t: HIT, what: '碰上，成核' }, { t: 2.4, what: '冰锋推进' }, { t: SHUT, what: '窗子被封住' }, { t: TIP, what: '冰尖顶出' }],
  async load() {
    G = gl(W, H); const g = G.g;
    P = G.program(SCENE); N3 = G.noise3(NOISE, 128); hdr = G.target(W * 2, H * 2);
    const mip = (src, wrapS) => { const x = G.image(src); g.bindTexture(g.TEXTURE_2D, x.tex); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wrapS); return x; };
    const world = paintWorld();
    TX = { PS: mip(world, g.REPEAT), PB: mip(blurred(world, 7, true), g.REPEAT), FN: mip(paintFerns(), g.CLAMP_TO_EDGE) };
    FG = foreground();
  },
  shutter: () => 1,
  draw(ctx, t) {
    const c = camAt(t), front = frontAt(t), age = t - HIT;
    G.pass(P, hdr, {
      cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, T: t, front, age,
      moving: seg(t, HIT, HIT + 0.2) * (1 - seg(t, SHUT - 0.02, SHUT + 0.12)),
      flash: age < 0 ? 0 : Math.exp(-age * 7) + (age < 0.09 ? 0.8 : 0),
      tip: t < TIP ? 0 : clamp(1 - Math.exp(-(t - TIP) * 15) * Math.cos((t - TIP) * 20), 0, 1.15),
      sway: swayAt(t), dip: dipAt(t),
      glowk: keys(t, [[3.4, 0.35], [SHUT, 0.75], [SHUT + 0.12, 1.25, ease.arrive], [5.0, 0.8], [DUR, 1.1, ease.glide]]),
      sunk: keys(t, [[0, 0.8], [SHUT, 0.9], [DUR, 1.8, ease.glide]]),
      n0: N0, na: NA, nb: NB, eq: EYE_Q, ...TX, NZ: N3, sweep: keys(t, [[4.75, -1.4], [5.55, 1.4, ease.glide]]),
    });
    G.finish(hdr, { t, exposure: 1.24, bloom: 0.32, cut: 1.15, vignette: 0.55, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
    snowfall(ctx, t, false);
    heroFlake(ctx, t, c);
    // 成核的十字星芒、合拢时和冰尖上的小亮点
    const star = (x, y, r, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.globalAlpha = Math.min(1, a); for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); const g = ctx.createLinearGradient(0, 0, r, 0); g.addColorStop(0, 'rgba(230,245,255,1)'); g.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -3.2); ctx.lineTo(r, 0); ctx.lineTo(0, 3.2); ctx.fill(); } ctx.restore(); };
    const hitP = project(c, [N0[0], N0[1] - 0.05, N0[2]]);
    if (age >= 0) { star(hitP[0], hitP[1], 190 * (0.5 + seg(age, 0, 0.12)), Math.exp(-age * 5) * 1.15); const a = age < 0.17 ? 0.92 * (1 - age / 0.17) : 0; if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(hitP[0], hitP[1], 0, hitP[0], hitP[1], 110); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.18, `rgba(225,242,255,${a * 0.9})`); q.addColorStop(1, 'rgba(150,200,255,0)'); ctx.fillStyle = q; ctx.fillRect(hitP[0] - 110, hitP[1] - 110, 220, 220); ctx.restore(); } }
    if (t > TIP + 0.08) { const q = project(c, [0.02, -1.29 - dipAt(t), 0.02]); star(q[0], q[1], 62, Math.exp(-(t - TIP - 0.08) * 4)); }
    ctx.drawImage(FG, 0, 0);
    snowfall(ctx, t, true);
  },
};
