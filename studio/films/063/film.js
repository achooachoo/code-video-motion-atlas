// 063 水彩铺染：阴雨天，冷白水彩纸上先铺淡天，再一瓣瓣画出红伞、黄雨衣；雨点落下在颜料里撑开水花，小孩一脚踩进水洼。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, spring, clamp, lerp, hash, noise, smooth } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 7, S = 0.5;          // 遮罩按一半尺寸算
const MW = W * S, MH = H * S;

// ── 距离场 ─────────────────────────────
const INF = 1e12;
function edt1(f, n, d, v, z) { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); if (s <= z[k]) k--; else break; } while (true); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; } }
function edt(grid, w, h) { const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = grid[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) grid[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = grid[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) grid[y * w + x] = d[x]; } return grid; }
function sdf(draw) {
  const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(S, S); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round'; draw(g);
  const a = g.getImageData(0, 0, MW, MH).data; let x0 = MW, y0 = MH, x1 = 0, y1 = 0;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (a[(y * MW + x) * 4 + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const m = 60; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(MW - 1, x1 + m); y1 = Math.min(MH - 1, y1 + m);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = new Float64Array(w * h), inn = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const on = a[((y + y0) * MW + x + x0) * 4 + 3] / 255; out[y * w + x] = on > 0.5 ? 0 : INF; inn[y * w + x] = on > 0.5 ? INF : 0; }
  edt(out, w, h); edt(inn, w, h);
  const d = new Float32Array(w * h); for (let i = 0; i < d.length; i++) d[i] = (Math.sqrt(inn[i]) - Math.sqrt(out[i])) / S;   // 画面像素，里面为正
  return { d, w, h, x0: x0 / S, y0: y0 / S, pw: w / S, ph: h / S };
}

// ── 着色器 ─────────────────────────────
const NOISE = `
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*vn(p);p=m*p+3.1;a*=.5;}return s;}
float paperH(vec2 p){return vn(p*.21)*.45+vn(p*.55+9.)*.35+vn(p*.09+4.)*.2;}
`;
const WASH = `uniform vec2 R; uniform sampler2D D; uniform vec4 box; uniform vec2 off, A0, A1; uniform float prog, bleed, dry, seed, dens, soft, rough, mode, gran, grow;
uniform sampler2D K; uniform vec4 kbox; uniform vec2 koff; uniform float hole;
uniform vec3 col; out vec4 o;
${NOISE}
void main(){
  vec2 p=vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);          // 画面像素，左上为原点
  vec2 q=p-off; vec2 uv=(q-box.xy)/box.zw;
  if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))) discard;
  float sd=texture(D,uv).r;
  vec2 ns=q*.018+seed;
  float wob=(fbm(ns)-.5)*2.*rough*9.+(fbm(q*.07+seed*3.)-.5)*rough*5.+(vn(q*.3+seed)-.5)*rough*2.2;
  sd+=wob;
  // 笔走到哪（按方向投影，前沿不整齐）；mode 1 从一点往外溅
  vec2 ax=A1-A0;
  float arr= mode<.5? dot(q-A0,ax)/dot(ax,ax) : length(q-A0)/length(ax);
  arr+=(fbm(q*.013+seed*7.)-.5)*.34+(vn(q*.09+seed)-.5)*.06;
  float painted=smoothstep(prog+.015,prog-.015,arr);
  if(prog>=1.3) painted=1.;
  // 洇：刚铺下时缩一点，随后往外走
  float reach=mix(-7.,1.5,bleed)*(1.-grow)+grow*mix(-10.,16.,bleed);
  float s=sd+reach;
  float cov=smoothstep(-soft,soft,s);
  if(hole>.5){ vec2 ku=(p-koff-kbox.xy)/kbox.zw; if(all(greaterThan(ku,vec2(0)))&&all(lessThan(ku,vec2(1)))) cov*=1.-smoothstep(-1.5,1.5,texture(K,ku).r+3.); }
  if(cov*painted<=.001) discard;
  float low=fbm(q*.0085+seed*2.);
  float mid=fbm(q*.03+seed*5.);
  float density=.62+.75*(low-.5)*1.6+.30*(mid-.5);
  // 干了以后颜料堆到边上
  float rim=exp(-max(s,0.)/(3.5+soft*.6))*(.55+.45*vn(q*.05+seed));
  density+=rim*mix(.15,.85,dry)/(1.+soft*.14);
  // 水还在的时候，笔锋前沿积水
  density+=exp(-pow((prog-arr)*9.,2.))*(1.-dry)*.35*step(arr,prog)*step(prog,1.2);
  // 颗粒沉进纸纹
  float ph=paperH(q);
  density*=1.+gran*(.5-ph)*1.3;
  // 回水印：颜料里几处被水推开
  float bk=smoothstep(.62,.7,fbm(q*.014+seed*11.));
  density*=1.-.20*bk*(1.-soft*.05);
  density=max(density,0.)*dens*cov*painted;
  vec3 ab=-log(clamp(col,.02,.99))*density;
  o=vec4(ab,cov*painted);
}`;
// 水滴在湿颜料上撑开：中间被推淡，外圈一圈皱边
const BLOOM = `uniform vec2 R; uniform vec2 c; uniform float r, k, seed, lift; out vec4 o;
${NOISE}
void main(){
  vec2 p=vec2(gl_FragCoord.x, R.y-gl_FragCoord.y), q=p-c;
  float a=atan(q.y,q.x), d=length(q);
  vec2 cs=vec2(cos(a),sin(a));
  float rr=r*(1.+.34*(fbm(cs*2.3+seed)-.5)*2.+.11*abs(vn(cs*9.+seed*3.)-.5)*2.+.05*(vn(cs*26.+seed)-.5));
  if(d>rr*1.25) discard;
  float inside=smoothstep(rr,rr*.72,d);
  float ring=exp(-pow((d-rr*.96)/(4.+r*.05),2.));
  float f=1. - .52*inside*k*lift*(.75+.5*vn(p*.06)) + .75*ring*k*lift;
  o=vec4(vec3(f),1.);
}`;
const FINAL = `uniform vec2 R; uniform sampler2D A; uniform sampler2D INK; uniform float zoom, lift, T; uniform vec2 ctr; out vec4 o;
${NOISE}
void main(){
  vec2 p=vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
  vec2 q=(p+vec2(0,lift)-ctr)/zoom+ctr;         // 镜头慢推；画外是留白的纸边
  vec2 uv=vec2(q.x/R.x, 1.-q.y/R.y);
  float edge=smoothstep(0.,10., min(min(q.x,R.x-q.x),min(q.y,R.y-q.y))+(fbm(q*.022)-.5)*26.-6.);
  vec3 ab=max(texture(A,uv).rgb,0.)*edge;
  float h=paperH(q), hx=paperH(q+vec2(1.6,0)), hy=paperH(q+vec2(0,1.6));
  float lit=1.+((h-hx)*.5+(h-hy)*.9)*.20;
  vec3 paper=vec3(.958,.962,.958)*lit*(.985+.03*fbm(q*.004));
  vec3 c=paper*exp(-ab*1.05);
  vec4 ink=texture(INK,uv)*edge;        // 铅笔稿、雨丝
  c=mix(c, c*ink.rgb/max(ink.a,.001), clamp(ink.a,0.,1.));
  // 阴天的柔光：上亮下略暗
  vec2 v=p/R-.5; c*=1.015-.14*dot(v,v)+.015*(-v.y);
  c+=(h2(p+fract(T)*61.)-.5)*.012;
  o=vec4(c,1);
}`;

// ── 画面内容 ─────────────────────────────
const APEX = [950, 128];
const RIM = [[398, 540], [560, 500], [745, 532], [945, 506], [1150, 536], [1335, 502], [1500, 548]];
const meridian = (j, inset) => {                        // 伞骨：从顶到边，往外鼓
  const [x, y] = RIM[j], o = [], bulge = (x - APEX[0]) * 0.30, up = -110 - Math.abs(x - APEX[0]) * 0.03;
  for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u, cx = (APEX[0] + x) / 2 + bulge, cy = (APEX[1] + y) / 2 + up;
    o.push([v * v * APEX[0] + 2 * u * v * cx + u * u * x + inset * Math.min(1, u * 5), v * v * APEX[1] + 2 * u * v * cy + u * u * y]); }
  return o;
};
const panel = (i) => (g) => {
  const L = meridian(i, 6), R = meridian(i + 1, -6), [ax, ay] = RIM[i], [bx, by] = RIM[i + 1];
  g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p);
  g.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 34, bx - 6, by);
  for (let k = R.length - 1; k >= 0; k--) g.lineTo(...R[k]); g.closePath(); g.fill();
};
const path = (d) => (g) => g.fill(new Path2D(d));
const line = (d, w) => (g) => { g.lineWidth = w; g.stroke(new Path2D(d)); };
const both = (...f) => (g) => f.forEach((x) => x(g));
const KID = ['M742 640 C 735 560 800 522 850 540 C 918 555 942 620 915 690 C 890 728 800 732 768 706 C 748 690 744 668 742 640 Z', 'M778 704 C 836 726 892 722 910 700 C 935 718 948 760 938 782 L 912 772 C 922 830 946 884 962 920 C 892 948 758 946 692 920 C 718 860 734 790 748 748 C 754 724 764 712 778 704 Z', 'M748 958 L798 958 L800 998 C 830 1000 838 1022 828 1028 L 748 1028 C 740 1010 744 990 748 958 Z', 'M852 956 L902 954 L910 992 C 942 992 952 1014 942 1022 L 862 1026 C 852 1006 854 984 852 956 Z', 'M764 920 L792 920 L788 968 L766 968 Z', 'M858 920 L888 920 L894 968 L868 968 Z'];
const cutOut = (list) => (draw) => (g) => { draw(g); g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 6; for (const d of list) { const p = new Path2D(d); g.fill(p); g.stroke(p); } g.restore(); };
const BOOT_R = [KID[3], KID[5]];
const carve = cutOut([KID[0], KID[1], KID[2], KID[4]]), underCoat = cutOut([KID[1]]);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

const buildings = (list) => (g) => { for (const [x, y, w, roof] of list) { g.beginPath(); g.moveTo(x, 900); g.lineTo(x, y); if (roof) g.lineTo(x + w / 2, y - roof); g.lineTo(x + w, y); g.lineTo(x + w, 900); g.fill(); } };
// 每一层：{ 画法, 颜色, 起笔秒, 画多久, 笔的起点与终点, 浓, 软, 毛, 组 }
const L = [];
const add = (id, draw, color, t0, dur, a0, a1, o = {}) => L.push({ id, draw, color: hex(color), t0, dur, a0, a1, dens: 1, soft: 1.2, rough: 1, gran: 0.55, grow: 0, mode: 0, group: '', brush: false, ...o });

// 先浅：天
add('sky', (g) => { g.beginPath(); g.ellipse(520, 250, 650, 250, -0.05, 0, 7); g.ellipse(1450, 300, 560, 280, 0.1, 0, 7); g.fill(); }, '#b7c9dc', 0.0, 0.8, [-100, 100], [2000, 450], { dens: 0.62, soft: 26, rough: 3.2, gran: 0.9, grow: 0.6 });
add('far', buildings([[30, 520, 150, 60], [170, 430, 120, 0], [285, 560, 160, 55], [1500, 470, 130, 0], [1620, 560, 170, 70], [1780, 390, 150, 0]]), '#8ea3bd', 0.35, 0.8, [0, 350], [0, 900], { dens: 0.62, soft: 17, rough: 2, grow: 0.8 });
add('mist', (g) => { g.beginPath(); g.ellipse(960, 800, 640, 170, 0, 0, 7); g.fill(); buildings([[420, 690, 120, 40], [545, 610, 100, 0], [650, 730, 90, 30], [1150, 720, 110, 0], [1262, 640, 110, 46], [1376, 700, 100, 0]])(g); }, '#a9bbd0', 0.55, 0.8, [300, 0], [1600, 0], { dens: 0.4, soft: 24, rough: 3, grow: 0.8, gran: 0.9 });
add('win', (g) => { for (let i = 0; i < 26; i++) { const x = [70, 200, 330, 1530, 1660, 1815][i % 6] + (i % 2) * 42, y = 600 + ((i * 53) % 220); g.fillRect(x, y, 24, 34); } }, '#e8b96a', 1.0, 0.5, [0, 600], [0, 900], { dens: 0.7, soft: 7, rough: 1.3, grow: 0.5 });
add('ground', carve(path('M-40 905 C 300 880 620 930 980 908 C 1330 890 1650 932 1960 900 L1960 1110 L-40 1110 Z')), '#93a2b6', 0.6, 0.7, [-60, 0], [1900, 0], { dens: 0.55, soft: 9, rough: 2.6, grow: 0.4, hole: 1 });

// 伞：一瓣一瓣
const REDS = ['#d9322a', '#ee5a2c', '#cf2437', '#e8462a', '#c81e33', '#ea5530'];
[0, 1, 2, 3, 4, 5].forEach((i) => {
  const [ax, ay] = RIM[i], [bx, by] = RIM[i + 1];
  add('p' + i, panel(i), REDS[i], 1.05 + i * 0.34, 0.36, [APEX[0], APEX[1] - 30], [(ax + bx) / 2, (ay + by) / 2 + 30], { dens: 1.08, soft: 0.9, rough: 0.8, brush: true, group: 'umb' });
  // 瓣里再压一道深色
  add('s' + i, (g) => { g.save(); const P = new Path2D(); panel(i)({ beginPath() {}, moveTo: (x, y) => P.moveTo(x, y), lineTo: (x, y) => P.lineTo(x, y), quadraticCurveTo: (a, b, c, d) => P.quadraticCurveTo(a, b, c, d), closePath: () => P.closePath(), fill() {} }); g.clip(P); const R = meridian(i + 1, -34); g.lineWidth = 58; g.beginPath(); R.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.restore(); },
    '#c8697c', 1.05 + i * 0.34 + 0.3, 0.3, [APEX[0], APEX[1]], [(ax + bx) / 2, (ay + by) / 2], { dens: 0.62, soft: 9, rough: 1.4, group: 'umb' });
});
add('tip', line('M950 130 L953 74', 16), '#4a2c3a', 3.05, 0.15, [950, 135], [953, 60], { dens: 1.25, group: 'umb' });
// 伞柄
add('pole', both(line('M948 510 C 950 620 946 720 942 795', 15), line('M942 795 C 940 850 885 852 884 808', 17)), '#4b3a44', 3.1, 0.3, [948, 500], [900, 850], { dens: 1.25, rough: 0.35, brush: true, group: 'umb' });
// 小孩（背影）
add('hood', path('M742 640 C 735 560 800 522 850 540 C 918 555 942 620 915 690 C 890 728 800 732 768 706 C 748 690 744 668 742 640 Z'), '#ffc61a', 3.3, 0.3, [820, 520], [830, 730], { dens: 1.1, rough: 0.7, brush: true, group: 'kid' });
add('coat', path('M778 704 C 836 726 892 722 910 700 C 935 718 948 760 938 782 L 912 772 C 922 830 946 884 962 920 C 892 948 758 946 692 920 C 718 860 734 790 748 748 C 754 724 764 712 778 704 Z'), '#fbb414', 3.55, 0.4, [810, 690], [840, 950], { dens: 1.0, rough: 0.7, brush: true, group: 'kid' });
add('coatS', path('M850 724 C 880 800 895 870 905 935 C 935 930 955 925 962 920 C 930 850 912 790 905 730 Z'), '#e88a10', 3.85, 0.25, [860, 720], [910, 940], { dens: 0.7, soft: 7, group: 'kid' });
add('hoodL', both(line('M846 542 C 838 600 842 660 850 712', 7), line('M768 704 C 810 728 880 728 915 690', 9)), '#d97a06', 3.95, 0.2, [830, 540], [860, 720], { dens: 0.85, rough: 0.5, group: 'kid' });
add('coatL', both(line('M832 735 C 838 800 830 860 826 925', 7), line('M706 912 C 790 934 880 934 950 910', 10), line('M742 850 L 800 862', 7)), '#d97a06', 4.1, 0.2, [830, 720], [840, 940], { dens: 0.85, rough: 0.5, group: 'kid' });
add('arm', line('M895 738 C 920 772 928 790 946 790', 38), '#ffbe18', 3.9, 0.2, [880, 730], [960, 800], { dens: 1.0, group: 'kid' });
add('hand', (g) => { g.beginPath(); g.arc(944, 791, 17, 0, 7); g.fill(); }, '#e9a27c', 4.05, 0.1, [925, 790], [965, 790], { group: 'kid' });
add('legL', underCoat(line('M778 940 L772 968', 30)), '#3d5f9a', 3.95, 0.12, [778, 920], [772, 975], { group: 'kid' });
add('bootL', path('M748 958 L798 958 L800 998 C 830 1000 838 1022 828 1028 L 748 1028 C 740 1010 744 990 748 958 Z'), '#f39a0c', 4.0, 0.22, [770, 950], [800, 1030], { dens: 1.15, rough: 0.6, brush: true, group: 'kid' });
add('legR', underCoat(line('M872 940 L880 966', 30)), '#3d5f9a', 4.05, 0.12, [872, 920], [880, 975], { group: 'boot' });
add('bootR', path('M852 956 L902 954 L910 992 C 942 992 952 1014 942 1022 L 862 1026 C 852 1006 854 984 852 956 Z'), '#f39a0c', 4.12, 0.22, [875, 950], [915, 1030], { dens: 1.15, rough: 0.6, brush: true, group: 'boot' });
// 水洼和倒影
add('puddle', (g) => { carve(path('M560 1030 C 640 996 800 1012 900 1006 C 1080 996 1270 1012 1300 1040 C 1250 1078 1040 1082 900 1072 C 720 1084 580 1064 560 1030 Z'))(g); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(815, 1062, 96, 20, 0, 0, 7); g.fill(); g.restore(); }, '#5e86b8', 4.2, 0.35, [540, 1040], [1310, 1040], { dens: 0.8, soft: 6, rough: 2, hole: 1 });
add('refl', (g) => { g.beginPath(); g.ellipse(1060, 1066, 190, 20, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(640, 1052, 60, 10, 0, 0, 7); g.fill(); }, '#e0453a', 4.4, 0.3, [800, 1040], [1280, 1070], { dens: 0.75, soft: 12, rough: 3 });
add('reflY', (g) => { g.beginPath(); g.ellipse(815, 1062, 90, 17, 0, 0, 7); g.fill(); }, '#f6b21a', 4.5, 0.25, [720, 1062], [910, 1062], { dens: 0.9, soft: 10, rough: 3 });
// 踩水：向外溅
const STOMP = 5.35;
add('splash', carve((g) => {
  for (let i = 0; i < 90; i++) { const a = -Math.PI * (0.04 + 0.92 * hash(i, 1)), v = 60 + 290 * hash(i, 2) ** 0.8, x = 900 + Math.cos(a) * v * 1.35, y = 1028 + Math.sin(a) * v * 0.75, r = 3 + 12 * hash(i, 3) ** 2.2;
    g.save(); g.translate(x, y); g.rotate(Math.atan2(Math.sin(a) * 0.75, Math.cos(a) * 1.35)); g.beginPath(); g.ellipse(0, 0, r * (1.4 + 1.8 * hash(i, 4)), r, 0, 0, 7); g.fill(); g.restore(); }
  g.lineWidth = 13; for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.06 + 0.88 * (i / 15)), r0 = 50 + 20 * hash(i, 8), r1 = 110 + 100 * hash(i, 9); g.beginPath(); g.moveTo(900 + Math.cos(a) * r0 * 1.4, 1030 + Math.sin(a) * r0 * 0.7); g.quadraticCurveTo(900 + Math.cos(a) * r1 * 1.2, 1030 + Math.sin(a) * r1 * 1.0, 900 + Math.cos(a) * r1 * 1.55, 1030 + Math.sin(a) * r1 * 0.72); g.stroke(); }
}), '#2f6fbd', STOMP, 0.28, [900, 1030], [1290, 1030], { mode: 1, dens: 1.15, rough: 0.6, hole: 1 });

// 雨点撞上，颜料里开出水花
const BLOOMS = [
  { t: 4.25, x: 700, y: 370, r: 92, c: '#d9322a' }, { t: 4.62, x: 1190, y: 330, r: 118, c: '#c81e33' },
  { t: 4.95, x: 955, y: 300, r: 80, c: '#e8462a' }, { t: 5.6, x: 520, y: 470, r: 62, c: '#d9322a' },
  { t: 5.85, x: 1360, y: 450, r: 70, c: '#ea5530' }, { t: 4.8, x: 1660, y: 250, r: 80, c: '#8ea3bd', w: 0.3 }, { t: 5.2, x: 290, y: 290, r: 90, c: '#9db2cc', w: 0.3 },
];
const groupOff = (g, t) => {
  const hop = t > 4.9 && t < STOMP ? -68 * Math.sin(clamp((t - 4.9) / (STOMP - 4.9)) * Math.PI * 0.5) : 0;
  const a = t - STOMP;
  if (g === 'boot') return [hop * -0.15, a >= -0.001 ? 0 : hop];
  if (g === 'kid') return [0, a > 0 ? 9 * Math.exp(-a * 8) * Math.sin(a * 24) : hop * 0.12];
  if (g === 'umb') return [0, a > 0 ? 12 * Math.exp(-a * 6) * Math.sin(a * 20) : hop * 0.16];
  return [0, 0];
};

let bootHole, G, prog, bloomP, fin, acc, inkCanvas, inkTex, texs;
const sketch = new Path2D();
function drawInk(c, t) {
  c.clearRect(0, 0, W, H);
  // 铅笔稿
  c.save(); c.strokeStyle = 'rgba(70,74,92,.55)'; c.lineWidth = 1.6; c.lineJoin = 'round';
  c.globalAlpha = 1 - 0.55 * seg(t, 3, 5);
  const u = seg(t, -0.5, 0.95, ease.glide);
  c.beginPath(); c.rect(0, 0, W * u * 1.05, H); c.clip();
  for (let j = 0; j < RIM.length; j++) { const m = meridian(j, 0); c.beginPath(); m.forEach((p, k) => (k ? c.lineTo(p[0] + noise(k * 0.4, j) * 3, p[1]) : c.moveTo(...p))); c.stroke(); }
  for (let i = 0; i < 6; i++) { const [ax, ay] = RIM[i], [bx, by] = RIM[i + 1]; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 34, bx, by); c.stroke(); }
  for (const d of ['M948 510 C 950 620 946 720 942 795 C 940 850 885 852 884 808', 'M742 640 C 735 560 800 522 850 540 C 918 555 942 620 915 690 C 890 728 800 732 768 706 C 748 690 744 668 742 640', 'M778 704 C 754 724 748 748 748 748 C 734 790 718 860 692 920 C 758 946 892 948 962 920 C 946 884 922 830 912 772', 'M748 958 L798 958 L800 998 C 830 1000 838 1022 828 1028 L 748 1028 C 740 1010 744 990 748 958', 'M852 956 L902 954 L910 992 C 942 992 952 1014 942 1022 L 862 1026 C 852 1006 854 984 852 956', 'M40 900 C 500 888 1400 912 1900 896']) c.stroke(new Path2D(d));
  c.restore();
  // 雨丝
  const rain = seg(t, 2.6, 4.0);
  if (rain > 0) for (let i = 0; i < 150; i++) {
    const sp = 1500 + 500 * hash(i, 2), y = ((hash(i, 3) * 1300 + t * sp) % 1300) - 120, x = hash(i, 4) * 2100 - 60 - y * 0.16;
    if (hash(i, 5) > rain) continue;
    if (x > 420 && x < 1480 && y > 130 + Math.abs(x - 950) * 0.35 && y < 960) continue;   // 伞下面没有雨
    c.strokeStyle = `rgba(96,126,170,${0.20 + 0.3 * hash(i, 6)})`; c.lineWidth = 1.4 + 1.6 * hash(i, 7); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 9, y + 54 + 30 * hash(i, 8)); c.stroke();
  }
  // 要撞上去的那几颗大雨点
  for (const b of BLOOMS) { const a = b.t - t; if (a > 0 && a < 0.42) { const y = b.y - a * 1500, x = b.x + a * 240; c.fillStyle = 'rgba(70,118,180,.75)'; c.beginPath(); c.moveTo(x + 8, y - 34); c.quadraticCurveTo(x + 16, y + 6, x, y + 14); c.quadraticCurveTo(x - 16, y + 8, x + 8, y - 34); c.fill(); }
    const s = t - b.t; if (s > 0 && s < 0.28) { c.strokeStyle = `rgba(60,100,160,${0.7 * (1 - s / 0.28)})`; c.lineWidth = 3; for (let k = 0; k < 7; k++) { const an = -Math.PI * (0.1 + 0.8 * k / 6), r = 16 + 190 * s; c.beginPath(); c.moveTo(b.x + Math.cos(an) * r * 0.6, b.y + Math.sin(an) * r * 0.6); c.lineTo(b.x + Math.cos(an) * r, b.y + Math.sin(an) * r); c.stroke(); } } }
  // 水洼里的涟漪
  for (const [t0, x, y] of [[4.6, 640, 1045], [4.95, 1200, 1052], [STOMP, 900, 1038], [STOMP + 0.18, 900, 1038], [6.1, 690, 1050]]) { const a = t - t0; if (a > 0 && a < 1) { c.strokeStyle = `rgba(40,80,140,${0.55 * (1 - a)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 24 + a * 270, 6 + a * 38, 0, 0, 7); c.stroke(); } }
}
// 毛笔
function brushPose(t) {
  const list = L.filter((l) => l.brush || l.id === 'sky');
  let prevEnd = [1960, -140], prevT = -0.4;
  for (const l of list) {
    if (t < l.t0) { const u = seg(t, Math.max(prevT, l.t0 - 0.35), l.t0, ease.move), q = l.a0; return { x: lerp(prevEnd[0], q[0], u), y: lerp(prevEnd[1], q[1], u) - 70 * Math.sin(u * Math.PI), col: l.color, down: 0 }; }
    if (t <= l.t0 + l.dur) { const u = seg(t, l.t0, l.t0 + l.dur, ease.glide), w = l.id === 'sky' ? 190 : 34; return { x: lerp(l.a0[0], l.a1[0], u) + w * Math.sin(u * 10) * (1 - u * 0.3), y: lerp(l.a0[1], l.a1[1], u) + (l.id === 'sky' ? 60 * Math.cos(u * 10) : 0), col: l.color, down: 1 }; }
    prevEnd = l.a1; prevT = l.t0 + l.dur;
  }
  const u = seg(t, prevT, prevT + 0.55, ease.leave);
  return { x: lerp(prevEnd[0], 2300, u), y: lerp(prevEnd[1], 300, u), col: list.at(-1).color, down: 0, gone: u >= 1 };
}
function drawBrush(c, t) {
  const b = brushPose(t); if (b.gone) return;
  const ang = -0.82 + 0.1 * Math.sin(t * 7), lift = b.down ? 8 : 46;
  const body = (shadow) => {
    c.save(); c.translate(b.x + (shadow ? lift * 1.6 : 0), b.y + (shadow ? lift * 1.3 : 0)); c.rotate(ang);
    const col = `rgb(${b.col.map((v) => Math.round(v * 255)).join()})`;
    const g = (a, bb) => { const q = c.createLinearGradient(0, -26, 0, 26); q.addColorStop(0, a); q.addColorStop(0.35, bb); q.addColorStop(1, a); return q; };
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(24, -28, 70, -30, 104, -19); c.lineTo(104, 19); c.bezierCurveTo(70, 30, 24, 28, 0, 0); c.fillStyle = shadow ? '#38405a' : g('#4a2a20', '#8a5a40'); c.fill();
    if (!shadow) { const q = c.createLinearGradient(0, 0, 70, 0); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fill(); }
    c.fillStyle = shadow ? '#38405a' : g('#8d9097', '#f4f6fa'); c.fillRect(102, -20, 84, 40); if (!shadow) { c.fillStyle = '#6a6e76'; c.fillRect(112, -20, 5, 40); c.fillRect(170, -20, 5, 40); }
    c.beginPath(); c.moveTo(186, -18); c.bezierCurveTo(330, -30, 560, -18, 660, -8); c.quadraticCurveTo(676, 0, 660, 8); c.bezierCurveTo(560, 18, 330, 30, 186, 18); c.closePath(); c.fillStyle = shadow ? '#38405a' : g('#163a5c', '#4f8fc4'); c.fill();
    c.restore();
  };
  c.save(); c.globalAlpha = 0.16; c.filter = 'blur(10px)'; body(true); c.restore();
  body(false);
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 3.3, what: '淡天和远楼先洇开，红伞一瓣瓣铺出来', view: '主角', hero: '红伞', cam: '慢推', why: '先浅后深', },
    { id: 'B', from: 3.3, to: 7, what: '小孩被画出来，雨点撑开水花，一脚踩进水洼', view: '主角', hero: '小孩与伞', cam: '慢推', why: '水彩遇水会跑', carry: '红伞' },
  ],
  events: [{ t: 0.2, what: '铺天' }, { t: 1.05, what: '第一瓣' }, { t: 3.3, what: '雨衣' }, { t: 4.25, what: '第一滴雨开花' }, { t: 5.35, what: '踩水' }, { t: 6.2, what: '干透' }],
  async load() {
    G = gl(W, H); const g = G.g;
    prog = G.program(WASH); bloomP = G.program(BLOOM); fin = G.program(FINAL); acc = G.target();
    const upload = (draw) => {
      const s = sdf(draw), tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.R32F, s.w, s.h, 0, g.RED, g.FLOAT, s.d);
      for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
      return { tex: { tex, kind: g.TEXTURE_2D }, box: [s.x0, s.y0, s.pw, s.ph] };
    };
    texs = L.map((l) => upload(l.draw));
    bootHole = upload((c) => BOOT_R.forEach((d) => c.fill(new Path2D(d))));
    inkCanvas = document.createElement('canvas'); inkCanvas.width = W; inkCanvas.height = H;
  },
  draw(ctx, t) {
    const g = G.g;
    g.bindFramebuffer(g.FRAMEBUFFER, acc.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    L.forEach((l, i) => {
      if (t < l.t0) return;
      const p = l.id === 'splash' ? seg(t, l.t0, l.t0 + l.dur, ease.arrive) : seg(t, l.t0, l.t0 + l.dur, ease.glide), done = l.t0 + l.dur;
      const off = groupOff(l.group, t);
      const prg = p >= 1 ? 1.3 : -0.2 + p * 1.4;
      G.pass(prog, acc, { D: texs[i].tex, box: texs[i].box, off, A0: l.a0, A1: l.a1, prog: prg, bleed: seg(t, l.t0, done + 0.45, ease.arrive), dry: seg(t, done, done + 1.0), seed: (i * 7.31) % 17, dens: l.dens, soft: l.soft, rough: l.rough, mode: l.mode, gran: l.gran, grow: l.grow, col: l.color, hole: l.hole ?? 0, K: bootHole.tex, kbox: bootHole.box, koff: groupOff('boot', t) });
    });
    g.blendFunc(g.ZERO, g.SRC_COLOR);
    for (const [k, b] of BLOOMS.entries()) {
      const a = t - b.t; if (a <= 0) continue;
      const off = b.y > 240 && b.x > 400 && b.x < 1500 ? groupOff('umb', t) : [0, 0];
      G.pass(bloomP, acc, { c: [b.x + off[0], b.y + off[1]], r: b.r * (0.18 + 0.82 * ease.arrive(clamp(a / 0.9))), k: clamp(a / 0.1), seed: k * 3.7 + 1, lift: b.w ?? 1 });
    }
    g.disable(g.BLEND);
    const ic = inkCanvas.getContext('2d');
    drawInk(ic, t);
    if (inkTex) g.deleteTexture(inkTex.tex);
    inkTex = G.image(inkCanvas);
    // 图片默认从上往下存，采样时按左下为原点，翻一下
    g.bindTexture(g.TEXTURE_2D, inkTex.tex); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, inkCanvas); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
    const zoom = keys(t, [[0, 0.95], [5.3, 0.98, ease.glide], [DUR, 0.987, ease.glide]]), lift = keys(t, [[0, 24], [DUR, 34, ease.glide]]);
    const sh = t > STOMP ? 9 * Math.exp(-(t - STOMP) * 9) * Math.sin((t - STOMP) * 70) : 0;
    G.pass(fin, null, { A: acc, INK: inkTex, zoom, lift: lift + sh, ctr: [960, 540], T: t });
    ctx.drawImage(G.canvas, 0, 0);
    ctx.save(); ctx.translate(960, 540 - lift); ctx.scale(zoom, zoom); ctx.translate(-960, -540);
    drawBrush(ctx, t);
    ctx.restore();
  },
};
