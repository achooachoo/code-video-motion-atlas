// 030 亮度遮罩：下雨的石板路上，雨点打到哪儿、哪儿就显出藏着的锦鲤画。显影顺序全听一张灰度图的：亮处先过阈值。
import { gl, NOISE } from '/kit/gl.js';
import { clamp, lerp, ease, seg, keys, hash, noise, layer, poly } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.4, PI = Math.PI, TAU = PI * 2;
const GW = 16, GH = 10.4, PX = 128;                              // 画所在的地面范围（单位）和每单位像素
const SPLASH = 4.3, LAND = [5.6, 2.45];                         // 雨靴落地

// 阈值随时间从高往低走：灰度图里超过阈值的地方算“淋湿了”
const TH = [[0, 1.08], [0.35, 0.99], [1.2, 0.80], [3.0, 0.45], [3.9, -0.04], [4.1, -0.08], [DUR, -0.08]];
const thAt = (t) => { for (let i = 1; i < TH.length; i++) if (t <= TH[i][0]) return lerp(TH[i - 1][1], TH[i][1], (t - TH[i - 1][0]) / (TH[i][0] - TH[i - 1][0])); return TH.at(-1)[1]; };
const tOf = (v) => { for (let i = 1; i < TH.length; i++) if (v >= TH[i][1]) return lerp(TH[i - 1][0], TH[i][0], (TH[i - 1][1] - v) / (TH[i - 1][1] - TH[i][1])); return TH.at(-1)[0]; };
// 打头阵的雨点：位置、落地时刻、湿斑半径；灰度图就是用它们和云状噪声叠出来的
const DROPS = Array.from({ length: 220 }, (_, i) => {
  const k = i / 220, x = (hash(i, 1) - 0.5) * 15.6, z = (hash(i, 2) - 0.5) * 10, born = 0.12 + 3.5 * Math.pow(k, 0.62);
  return { x, z, born, v: thAt(born), r: 0.55 + 0.95 * hash(i, 3) };
});

// ───────── 画：两尾锦鲤和一圈水纹 ─────────
let ART;
function koi(g, rot, mainC, patch, seed) {
  const R = 2.62, A0 = -2.02, A1 = 0.3, spine = (u) => { const a = lerp(A0, A1, u), rr = R + 0.24 * Math.sin(u * PI * 1.6) * u; return [Math.cos(a) * rr, Math.sin(a) * rr]; };
  const half = (u) => (u < 0.16 ? 0.56 + 0.34 * Math.sin((u / 0.16) * PI / 2) : u < 0.34 ? 0.9 : 0.9 * Math.pow(Math.max(0, 1 - (u - 0.34) / 0.6), 0.85) + 0.1);
  const side = (u, m) => { const a = spine(Math.max(0, u - 0.005)), b = spine(Math.min(1, u + 0.005)), d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], p = spine(u), w = half(u) * m; return [p[0] + n[0] * w, p[1] + n[1] * w]; };
  // u = 0 是尾根，u = 1 是头
  const body = new Path2D();
  const hu = (u) => half(1 - u);
  const pt = (u, m) => { const a = spine(Math.max(0, u - 0.005)), b = spine(Math.min(1, u + 0.005)), d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], p = spine(u), w = hu(u) * m; return [p[0] + n[0] * w, p[1] + n[1] * w]; };
  for (let i = 0; i <= 60; i++) { const p = pt(i / 60, 1); i ? body.lineTo(...p) : body.moveTo(...p); }
  const head = spine(1), back = spine(0.97), dir = Math.atan2(head[1] - back[1], head[0] - back[0]);
  body.arc(head[0], head[1], hu(1), dir + PI / 2, dir - PI / 2, true);
  for (let i = 60; i >= 0; i--) body.lineTo(...pt(i / 60, -1));
  body.closePath();
  g.save(); g.rotate(rot);
  // 尾鳍和胸鳍：半透明，带鳍条
  const fin = (ox, oy, ang, len, spread, a) => {
    g.save(); g.translate(ox, oy); g.rotate(ang);
    const p = new Path2D(); p.moveTo(0, -0.12); p.bezierCurveTo(len * 0.45, -spread * 0.9, len * 0.95, -spread, len, -spread * 0.62); p.quadraticCurveTo(len * 0.7, -spread * 0.08, len * 0.78, 0); p.quadraticCurveTo(len * 0.7, spread * 0.1, len * 1.04, spread * 0.68); p.bezierCurveTo(len * 0.9, spread, len * 0.45, spread * 0.85, 0, 0.12); p.closePath();
    const q = g.createLinearGradient(0, 0, len, 0); q.addColorStop(0, mainC); q.addColorStop(1, 'rgba(255,190,150,0.55)'); g.globalAlpha = a; g.fillStyle = q; g.fill(p);
    g.strokeStyle = 'rgba(255,236,215,.75)'; g.lineWidth = 0.028; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(0.05, i * 0.015); g.quadraticCurveTo(len * 0.5, i * spread * 0.08, len * (0.9 - 0.02 * Math.abs(i)), i * spread * 0.16); g.stroke(); }
    g.restore();
  };
  const tail = spine(0), t2 = spine(0.05); fin(tail[0], tail[1], Math.atan2(tail[1] - t2[1], tail[0] - t2[0]), 1.5, 0.92, 0.95);
  for (const m of [-1, 1]) { const p = pt(0.72, m * 0.85), a = spine(0.72), b = spine(0.76), heading = Math.atan2(b[1] - a[1], b[0] - a[0]); fin(p[0], p[1], heading + PI - m * 0.85, 1.15, 0.5, 0.9); }
  g.fillStyle = mainC; g.fill(body);
  g.save(); g.clip(body);
  // 花斑
  for (let i = 0; i < 4; i++) { const u = [0.9, 0.66, 0.4, 0.17][i], c = spine(u), m = hash(seed, i) - 0.5; g.fillStyle = patch; const P = Array.from({ length: 11 }, (_, k) => { const a = k / 11 * TAU, r = (0.42 + 0.36 * hash(seed, i, k)) * (i ? 1 : 0.7); return [c[0] + m * 0.7 + Math.cos(a) * r, c[1] - m * 0.5 + Math.sin(a) * r]; }); g.beginPath(); g.moveTo((P[10][0] + P[0][0]) / 2, (P[10][1] + P[0][1]) / 2); P.forEach((q, k) => { const n = P[(k + 1) % 11]; g.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); }); g.fill(); }
  // 鱼鳞
  g.strokeStyle = 'rgba(120,20,4,.34)'; g.lineWidth = 0.032;
  for (let i = 0; i < 26; i++) { const u = 0.04 + i * 0.03; if (u > 0.76) break; for (let j = -4; j <= 4; j++) { const p = pt(u, (j + (i % 2) * 0.5) / 4.6), a = spine(u), b = spine(u + 0.01), h = Math.atan2(b[1] - a[1], b[0] - a[0]); g.beginPath(); g.arc(p[0], p[1], 0.13, h + PI - 1.1, h + PI + 1.1); g.stroke(); } }
  // 背脊高光和边缘暗部
  g.lineCap = 'round'; g.strokeStyle = 'rgba(255,240,210,.42)'; g.lineWidth = 0.2; g.beginPath(); for (let i = 3; i <= 17; i++) { const p = pt(i / 22, -0.28); i === 3 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
  g.strokeStyle = 'rgba(110,14,2,.5)'; g.lineWidth = 0.22; g.stroke(body);
  g.restore();
  // 头：眼睛、鳃线、须
  const hb = spine(0.93), h2 = spine(0.96), h = Math.atan2(h2[1] - hb[1], h2[0] - hb[0]);
  g.strokeStyle = 'rgba(110,14,2,.6)'; g.lineWidth = 0.05; const gill = spine(0.93); for (const m of [-1, 1]) { g.beginPath(); g.arc(gill[0], gill[1], 0.72, h + PI + m * 0.5, h + PI + m * 1.2, m < 0); g.stroke(); }
  for (const m of [-1, 1]) { const e = pt(0.965, m * 0.66); g.fillStyle = '#fdf6e8'; g.beginPath(); g.arc(e[0], e[1], 0.17, 0, TAU); g.fill(); g.fillStyle = '#10141a'; g.beginPath(); g.arc(e[0] + Math.cos(h) * 0.03, e[1] + Math.sin(h) * 0.03, 0.11, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0] - 0.035, e[1] - 0.035, 0.035, 0, TAU); g.fill();
    const base = [head[0] + Math.cos(h + m * 0.55) * 0.55, head[1] + Math.sin(h + m * 0.55) * 0.55]; g.strokeStyle = mainC; g.lineWidth = 0.065; g.beginPath(); g.moveTo(...base); g.quadraticCurveTo(base[0] + Math.cos(h + m * 0.2) * 0.55, base[1] + Math.sin(h + m * 0.2) * 0.55, base[0] + Math.cos(h + m * 1.15) * 0.82, base[1] + Math.sin(h + m * 1.15) * 0.82); g.stroke(); }
  g.restore();
}
function buildArt() {
  ART = layer('art', GW * PX, GH * PX, (g) => {
    g.translate(GW * PX / 2, GH * PX / 2); g.scale(PX, PX); g.lineCap = 'round';
    // 水纹：一圈圈干笔弧线，青绿到深青
    for (let i = 0; i < 170; i++) {
      const r = 0.5 + 6.2 * Math.pow(hash(i, 11), 0.8), a = hash(i, 12) * TAU, len = 0.35 + 1.5 * hash(i, 13) * Math.min(1, 3 / r);
      g.strokeStyle = ['#17b8b0', '#0e8f9c', '#6fe0d0', '#0b6c86'][Math.floor(hash(i, 14) * 4)]; g.globalAlpha = 0.55 + 0.4 * hash(i, 15);
      for (let k = 0; k < 3; k++) { g.lineWidth = 0.035 + 0.13 * hash(i, 16 + k); g.beginPath(); g.arc(0, 0, r + (k - 1) * 0.13, a + 0.08 * k, a + len - 0.1 * k); g.stroke(); }
    }
    g.globalAlpha = 1;
    // 荷叶和荷花
    const leaf = (x, y, r, turn, c) => { g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, 0.28, TAU - 0.28); g.closePath(); g.fill(); g.strokeStyle = 'rgba(214,255,226,.6)'; g.lineWidth = 0.035; for (let k = 1; k < 11; k++) { const a = 0.28 + k * (TAU - 0.56) / 11; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.15) * r * 0.55, Math.sin(a + 0.15) * r * 0.55, Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke(); } g.restore(); };
    leaf(-5.9, -2.7, 1.55, 0.6, '#1e9a72'); leaf(-6.6, 0.4, 0.9, 3.9, '#127d68'); leaf(5.7, -2.9, 1.2, 2.3, '#178a6a'); leaf(6.5, 1.0, 0.7, 5.1, '#1e9a72'); leaf(-4.6, 3.6, 1.05, 5.6, '#178a6a');
    const lotus = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * TAU / 8 + ring * 0.39); const L = ring ? 0.62 : 1; const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, '#fff2e8'); q.addColorStop(1, ring ? '#ff6f9e' : '#f03c7c'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.55, -0.33 * L, L, 0); g.quadraticCurveTo(L * 0.55, 0.33 * L, 0, 0); g.fill(); g.restore(); } g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(0, 0, 0.2, 0, TAU); g.fill(); g.restore(); };
    lotus(-5.3, -2.1, 1.05); lotus(6.1, -2.5, 0.75);
    koi(g, 0.12, '#ee3a16', '#fff3e2', 3);
    koi(g, 0.12 + PI, '#fbf1e2', '#f0401a', 8);
  });
}

// ───────── 灰度图（遮罩本身）：雨点湿斑 + 云状噪声，只算一次 ─────────
const MATTE = `uniform vec4 d[220]; uniform highp sampler3D Nz; uniform vec2 R; out vec4 o;
void main(){ vec2 p=(gl_FragCoord.xy/R-.5)*vec2(24.,16.);
  vec2 q=p+(vec2(texture(Nz,vec3(p/5.,.3)).r,texture(Nz,vec3(p/5.,.7)).r)-.5)*.9+(vec2(texture(Nz,vec3(p/1.3,.2)).r,texture(Nz,vec3(p/1.3,.6)).r)-.5)*.28;
  float n=texture(Nz,vec3(p/9.,.45)).r*.6+texture(Nz,vec3(p/3.,.85)).r*.4;
  float v=clamp((n-.5)*.9+.22,0.,.42);                               // 底子：没被雨点直接打到的地方，靠云状噪声慢慢湿开
  for(int i=0;i<220;i++){ float r=length(q-d[i].xy)/d[i].w; v=max(v, d[i].z - .10*r - .9*max(0.,r-.82)); }
  v+=(texture(Nz,vec3(p/.55,.15)).b-.5)*.06;                          // 石面颗粒：细碎的先后
  o=vec4(clamp(v,0.,1.),0,0,1); }`;

const SHADER = `uniform sampler2D M, A; uniform highp sampler3D Nz; uniform vec2 R; uniform vec4 rg[48]; uniform float th, T, spl, rain; out vec4 o;
const vec3 EYE=vec3(0.,13.2,8.4), AT=vec3(0.,0.,.25);
float fbm(vec3 p){ return texture(Nz,p).r*.6+texture(Nz,p*2.9+.3).r*.28+texture(Nz,p*8.3).r*.12; }
vec3 sky(vec3 d){ float n=fbm(vec3(d.xz/(d.y+.35)*.22+T*.006,.5)); return mix(vec3(.42,.48,.56),vec3(1.15,1.18,1.22),smoothstep(.36,.66,n)); }
vec2 toUV(vec2 p){ return vec2(p.x/16.+.5, .5+p.y/10.4); }
// 石板：错缝的长方形，缝里发暗
void slab(vec2 p, out float grout, out float id){ float row=floor((p.y+20.)/2.75); float off=fract(sin(row*91.7)*437.)*5.; float w=3.4+1.6*fract(sin(row*17.3)*913.); float x=(p.x+off+40.)/w;
  vec2 f=vec2(fract(x)*w, fract((p.y+20.)/2.75)*2.75); float e=min(min(f.x,w-f.x), min(f.y,2.75-f.y)); e+= (fbm(vec3(p/3.,.9))-.5)*.09;
  grout=1.-smoothstep(.02,.07,e); id=fract(sin(floor(x)*12.9+row*78.2)*4375.); }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 f=normalize(AT-EYE), rt=normalize(cross(f,vec3(0,1,0))), u=cross(rt,f);
  vec3 rd=normalize(f*3.2+rt*uv.x+u*uv.y);
  float t=-EYE.y/rd.y; vec3 hp=EYE+rd*t; vec2 p=hp.xz;
  // 雨点砸出的小圈，和靴子踩出的大圈：改法线，也让画面晃一下
  vec2 nr=vec2(0.); float bright=0.;
  for(int i=0;i<48;i++){ if(rg[i].w<=0.) continue; vec2 d=p-rg[i].xy; float r=length(d); float a=rg[i].z; float rad=.06+a*1.5; float x=r-rad; if(abs(x)<.16){ float k=(1.-a/.55); float s=sin(x*38.)*exp(-x*x*180.)*k*k*rg[i].w; nr+=d/max(r,.01)*s*.55; bright+=max(0.,s)*.22; } if(a<.09){ bright+=smoothstep(.12,.02,r)*(1.-a/.09)*.6; } }
  float wave=0.;
  if(spl>0.){ vec2 d=p-vec2(${LAND[0]},${LAND[1]}); float r=length(d); for(int k=0;k<3;k++){ float rad=spl*(7.5-1.6*float(k))-.7*float(k); if(rad<.05) continue; float x=r-rad; float s=sin(x*9.)*exp(-x*x*5.)*exp(-spl*1.9)*(1.-.25*float(k)); wave+=s; nr+=d/max(r,.01)*s*.9; } }
  vec2 pd=p+nr*.22;                                                  // 水面折射：画跟着晃
  float grout,id; slab(p,grout,id);
  float m=texture(M,p/vec2(24.,16.)+.5).r;                                       // 灰度图
  float cov=smoothstep(th-.045,th+.045,m);                            // 过了阈值就显出来（过渡带约 9%）
  float damp=smoothstep(th-.11,th-.02,m);                             // 石头先洇深一点
  float grain=fbm(vec3(p/2.2,.2)), fine=texture(Nz,vec3(p/.5,.4)).b;
  vec3 stone=mix(vec3(.175,.195,.225),vec3(.27,.285,.31),id)*(.72+.56*grain)*(.9+.22*fine);
  stone=mix(stone,vec3(.06,.065,.075),grout);
  vec3 alb=stone*mix(1.,.34,damp);
  vec4 art=texture(A,vec2(pd.x/16.+.5,.5+pd.y/10.4));
  vec3 ac=pow(art.rgb/max(art.a,.001),vec3(2.2));                      // 贴图按预乘上传
  vec2 au=toUV(pd); float inside=smoothstep(.0,.045,min(min(au.x,1.-au.x),min(au.y,1.-au.y)));
  float a=art.a*inside*cov*(1.-grout*.55)*(.9+.1*smoothstep(.3,.55,grain));
  alb=mix(alb,ac*(.86+.28*fine)*(.9+.2*grain),a);
  // 阴天：从上面漫射下来的光
  vec3 col=alb*(vec3(1.02,1.07,1.14)*1.08 + vec3(.25)*smoothstep(8.,-8.,p.x+p.y));
  // 湿了才反光；低洼处积成水坑，整片映天
  float pud=smoothstep(.56,.63,fbm(vec3(p/8.5,.62)))*cov;
  vec3 n=normalize(vec3(nr.x+(fbm(vec3(p/1.1,.1))-.5)*.16*(1.-pud), 1., nr.y+(fbm(vec3(p/1.1,.35))-.5)*.16*(1.-pud)));
  vec3 rr=reflect(rd,n); float fr=.035+.965*pow(1.-max(dot(-rd,n),0.),4.);
  float wet=max(damp*.45,cov*.75);
  vec3 refl=sky(rr);
  col+=refl*fr*wet*.75*(1.-.6*a);
  col=mix(col, col*.82+refl*.16, pud*(1.-.5*a));
  col+=vec3(.9,.95,1.)*bright*(.35+.65*damp);
  col+=vec3(.25,.3,.34)*max(0.,wave)*.5;
  col=mix(col,vec3(.60,.66,.72),smoothstep(-3.,-7.5,p.y)*.22*rain);        // 远处一层雨雾
  o=vec4(col,1.); }`;

// 地面上一点落在画面哪里（和着色器同一个机位）
const EYE = [0, 13.2, 8.4], AT = [0, 0, 0.25];
function project(x, y, z) {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = norm(sub(AT, EYE)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub([x, y, z], EYE), k = 3.2 / dot(d, f);
  return [W / 2 + dot(d, r) * k * H / 2, H / 2 - dot(d, u) * k * H / 2];
}
// 从上往下看的一只黄雨靴：原点在脚心，-y 是脚尖
function boot(g, lift) {
  const sole = new Path2D(); sole.moveTo(0, -150); sole.bezierCurveTo(66, -150, 82, -92, 74, -30); sole.bezierCurveTo(66, 20, 70, 56, 70, 92); sole.bezierCurveTo(70, 150, -70, 150, -70, 92); sole.bezierCurveTo(-70, 56, -66, 20, -74, -30); sole.bezierCurveTo(-82, -92, -66, -150, 0, -150);
  g.fillStyle = '#7a4e04'; g.fill(sole);
  g.save(); g.scale(0.9, 0.93); g.translate(0, -3);
  let q = g.createRadialGradient(-24, -86, 6, 0, -20, 150); q.addColorStop(0, '#fff0a0'); q.addColorStop(0.3, '#ffd21e'); q.addColorStop(0.75, '#eda90a'); q.addColorStop(1, '#a86e02'); g.fillStyle = q; g.fill(sole);
  g.restore();
  g.strokeStyle = 'rgba(120,76,0,.55)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-42, -34); g.quadraticCurveTo(0, -20, 42, -34); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 11; g.beginPath(); g.moveTo(-44, -66); g.quadraticCurveTo(-40, -118, -8, -128); g.stroke();
  // 靴筒和靴口
  q = g.createLinearGradient(-66, 0, 66, 0); q.addColorStop(0, '#ffdc3c'); q.addColorStop(0.5, '#f4b60c'); q.addColorStop(1, '#a96f02'); g.fillStyle = q;
  g.save(); g.shadowColor = 'rgba(60,36,0,.45)'; g.shadowBlur = 16; g.shadowOffsetY = -10; g.beginPath(); g.ellipse(0, 52, 66, 72, 0, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = '#ffe36a'; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 52, 58, 62, 0, 0, TAU); g.stroke();
  g.fillStyle = '#5a3c02'; g.beginPath(); g.ellipse(0, 54, 50, 52, 0, 0, TAU); g.fill();
  // 裤腿从靴口里出来，往身后伸出画面
  q = g.createLinearGradient(-44, 0, 44, 0); q.addColorStop(0, '#4565a8'); q.addColorStop(0.55, '#2b4178'); q.addColorStop(1, '#16244a'); g.fillStyle = q;
  g.beginPath(); g.moveTo(-40, 50); g.quadraticCurveTo(-42, 14, 0, 14); g.quadraticCurveTo(42, 14, 40, 50); g.lineTo(96, 560); g.lineTo(-84, 560); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(160,190,255,.3)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-18, 120); g.quadraticCurveTo(6, 140, -8, 200); g.stroke();
}
function boots(ctx, t) {
  const q = clamp((t - SPLASH + 0.36) / 0.36); if (q <= 0) return;
  const after = t - SPLASH, fall = 1 - q * q, dip = after > 0 ? -0.07 * Math.sin(clamp(after / 0.3) * PI) : 0;
  const [sx, sy] = project(LAND[0], 0, LAND[1]);
  // 落脚处的影子：越近越实
  for (const [dx, dy, r] of [[-92, 14, -0.62], [78, -26, -0.5]]) { ctx.save(); ctx.translate(sx + dx + 140 * fall, sy + dy + 90 * fall); ctx.rotate(r); ctx.filter = `blur(${8 + 26 * fall}px)`; ctx.fillStyle = `rgba(3,8,22,${0.55 * q})`; ctx.beginPath(); ctx.ellipse(0, 0, 90, 164, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  for (const [dx, dy, r] of [[-104, -6, -0.62], [66, -46, -0.5]]) { ctx.save(); ctx.translate(sx + dx + 420 * fall, sy + dy + 250 * fall); ctx.rotate(r); const k = 1 + 0.34 * fall + dip; ctx.scale(k, k); boot(ctx); ctx.restore(); }
  if (after > 0 && after < 0.75) for (let i = 0; i < 170; i++) {
    const ang = hash(i, 71) * TAU, v = 1.6 + 3.8 * hash(i, 72), up = 3.5 + 6.5 * hash(i, 73), tau = after * (0.9 + 0.2 * hash(i, 74));
    if (up * tau - 11 * tau * tau < 0) continue;
    const at = (u) => project(LAND[0] + Math.cos(ang) * (1.05 + v * u), Math.max(0, up * u - 11 * u * u), LAND[1] + Math.sin(ang) * (0.95 + v * u * 0.7));
    const [px, py] = at(tau), [ox, oy] = at(Math.max(0, tau - 0.035));
    ctx.strokeStyle = `rgba(232,246,255,${0.95 - after})`; ctx.lineWidth = 2.5 + 7 * hash(i, 75) ** 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke();
  }
}
// 近处的雨丝
function streaks(ctx, t, amount) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    if (hash(i, 81) > amount) continue;
    const near = hash(i, 82), speed = 1500 + 1500 * near, len = 34 + 80 * near, span = H + 300;
    const y = ((hash(i, 83) * span + t * speed) % span) - 160, x = hash(i, 84) * (W + 300) - 150 - y * 0.12;
    ctx.strokeStyle = `rgba(225,238,255,${0.12 + 0.26 * near})`; ctx.lineWidth = 1.2 + 2.2 * near; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * 0.12, y + len); ctx.stroke();
  }
}
// 此刻水面上的圈：打头阵的雨点 + 之后一直在下的零星雨
function rings(t) {
  const out = new Float32Array(48 * 4); let n = 0;
  const add = (x, z, born, s) => { const a = t - born; if (a < 0 || a > 0.55 || n >= 48) return; out.set([x, z, a, s], n++ * 4); };
  for (const d of DROPS) add(d.x, d.z, d.born, 1);
  for (let i = Math.max(0, Math.floor((t - 0.6) * 40)); i <= Math.floor(t * 40); i++) if (i > 24) add((hash(i, 91) - 0.5) * 16, (hash(i, 92) - 0.5) * 10.5, i / 40 + 0.012 * hash(i, 93), 0.75);
  return out;
}

let G, PM, PS, MT, F, NZ, ATEX;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '石板路', from: 0, to: DUR, what: '雨打湿石板，藏着的锦鲤画按灰度图先后显出来，雨靴踩进水里', view: '全场', hero: '锦鲤画', cam: '固定', why: '机位不动，才看得出哪里先湿' }],
  events: [{ t: 0.12, what: '第一滴' }, { t: 1.6, what: '鱼身连起来' }, { t: 3.9, what: '全部显出' }, { t: SPLASH, what: '靴子踩下' }],
  async load() {
    buildArt();
    G = gl(W, H); NZ = G.noise3(NOISE, 96); PM = G.program(MATTE); PS = G.program(SHADER); F = G.target(); MT = G.target(1800, 1200);
    const g = G.g;
    g.useProgram(PM.p); g.uniform4fv(g.getUniformLocation(PM.p, 'd[0]'), new Float32Array(DROPS.flatMap((d) => [d.x, d.z, d.v, d.r])));
    G.pass(PM, MT, { Nz: NZ });
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); ATEX = G.image(ART); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  },
  shutter: (t) => (t > SPLASH - 0.35 && t < SPLASH + 0.6 ? 4 : 1),
  draw(ctx, t) {
    const g = G.g, rain = seg(t, 0, 1.6);
    g.disable(g.BLEND);
    g.useProgram(PS.p); g.uniform4fv(g.getUniformLocation(PS.p, 'rg[0]'), rings(t));
    G.pass(PS, F, { M: MT, A: ATEX, Nz: NZ, th: thAt(t), T: t, spl: Math.max(0, t - SPLASH), rain });
    G.finish(F, { t, exposure: 0.98, bloom: 0.08, cut: 1.3, vignette: 0.36, grain: 0.014 });
    const z = 1 + 0.035 * seg(t, 0, DUR, ease.glide);
    ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    ctx.drawImage(G.canvas, 0, 0);
    boots(ctx, t);
    ctx.restore();
    streaks(ctx, t, 0.15 + 0.85 * rain);
  },
};
