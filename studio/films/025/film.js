// 025 轮廓变形：雨后放晴，一朵兔子云变成茶壶云，歪过身子给蔫了的虞美人浇水。
import { gl, NOISE } from '/kit/gl.js';
import { clamp, lerp, ease, seg, keys, hash, noise, layer, smooth, poly, svgPts } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 6.0, PI = Math.PI, TAU = PI * 2;

// ───────── 两条轮廓：同样的 14 个地标，一段对一段重采样，绕向和起点一致 ─────────
// 段数：肚底 脚/壶底 胸/壶身 下巴/壶嘴下沿 鼻/嘴口 额/壶嘴上沿 耳根/壶肩 前耳上/盖左 耳尖下/钮左 后耳上/钮右 后耳下/盖右 背/把根 臀/把上 尾/把下 回肚底
const N = [10, 8, 16, 6, 14, 10, 14, 10, 14, 10, 14, 10, 10, 14];
const RABBIT = [
  'M20,232 C-60,236 -130,238 -170,236 C-210,252 -268,252 -268,222',
  'M-268,222 C-268,194 -228,192 -205,188 C-198,150 -212,112 -232,82',
  'M-232,82 C-280,82 -345,62 -356,8',
  'M-356,8 C-368,-18 -360,-46 -340,-56',
  'M-340,-56 C-312,-104 -266,-134 -222,-136',
  'M-222,-136 C-214,-140 -206,-144 -196,-148',
  'M-196,-148 C-222,-220 -232,-318 -180,-356',
  'M-180,-356 C-124,-368 -116,-260 -122,-168',
  'M-122,-168 C-106,-262 -44,-336 34,-330',
  'M34,-330 C80,-296 -2,-200 -74,-122',
  'M-74,-122 C-36,-96 4,-108 84,-106 C196,-104 270,-38 288,48',
  'M288,48 C300,70 344,62 356,98',
  'M356,98 C380,146 338,190 292,170',
  'M292,170 C270,218 208,238 150,234 C108,232 60,232 20,232',
];
const POT = [
  'M20,232 C-40,232 -112,238 -152,222',
  'M-152,222 C-196,198 -220,150 -226,104',
  'M-226,104 C-310,90 -306,-26 -388,-56',
  'M-388,-56 C-398,-82 -376,-100 -350,-94',
  'M-350,-94 C-284,-88 -282,-8 -204,-10',
  'M-204,-10 C-200,-72 -170,-126 -124,-144',
  'M-124,-144 C-104,-188 -68,-208 -24,-212',
  'M-24,-212 C-62,-248 -32,-292 20,-292',
  'M20,-292 C72,-292 102,-248 64,-212',
  'M64,-212 C110,-208 148,-186 166,-144',
  'M166,-144 C196,-132 214,-116 230,-94',
  'M230,-94 C306,-136 396,-78 396,20',
  'M396,20 C396,112 320,178 230,142',
  'M230,142 C200,202 130,232 20,232',
];
const HOLE_D = 'M238,-46 C292,-84 346,-48 346,20 C346,86 300,128 238,102 C264,62 266,-2 238,-46 Z';
let PA, PB, HOLE;
const sample = (segs) => segs.flatMap((d, i) => svgPts(d, N[i] + 1).slice(0, -1));
// 每一段几时开始变：耳朵先缩，壶嘴最后伸出来
const LAG = [0.1, 0.1, 0.16, 0.2, 0.2, 0.14, 0.04, 0, 0, 0.04, 0.1, 0.16, 0.16, 0.1];
let DELAY;

const M0 = 1.1, M1 = 2.3;                    // 兔子变茶壶
const TIP0 = 2.55, TIP1 = 3.1, BACK0 = 4.95, BACK1 = 5.6, RAIN0 = 2.95, RAIN1 = 4.9;

function cloud(t) {
  const m = clamp((t - M0) / (M1 - M0));
  const squash = Math.sin(clamp((t - 0.8) / 0.34) * PI) * (1 - seg(t, M0, M0 + 0.15));
  const pop = t > M1 - 0.2 ? Math.exp(-(t - M1 + 0.2) / 0.2) * Math.sin((t - M1 + 0.2) * 17) : 0;
  const tip = seg(t, TIP0, TIP1, ease.move) - seg(t, BACK0, BACK1, ease.move);
  const windup = Math.sin(clamp((t - TIP0 + 0.28) / 0.34) * PI);
  return {
    m,
    x: 1035 + 26 * Math.sin(t * 0.45) - 30 * tip, y: 452 - 38 * seg(t, M0, M1, ease.glide) + 10 * Math.sin(t * 1.3) - 14 * tip,
    sx: 1.06 * (1 + 0.06 * squash + 0.035 * pop), sy: 1.06 * (1 - 0.085 * squash - 0.045 * pop),
    a: 0.11 * windup - 0.46 * tip,
    ear: t < 0.95 ? 0.24 * Math.sin(clamp((t - 0.08) / 0.68) * TAU * 1.5) * Math.sin(clamp((t - 0.08) / 0.68) * PI) : 0,
  };
}
const place = (C, x, y) => { const c = Math.cos(C.a), s = Math.sin(C.a), u = x * C.sx, v = y * C.sy; return [C.x + c * u - s * v, C.y + s * u + c * v]; };
function outline(t) {
  const C = cloud(t), pts = [];
  for (let i = 0; i < PA.length; i++) {
    const q = clamp((C.m - DELAY[i]) / (1 - 0.2)), k = q * q * (3 - 2 * q);
    let [x, y] = PA[i];
    if (C.ear && y < -148 && x > -135) {                     // 后耳朵抖两下
      const w = clamp((-148 - y) / 150), a = C.ear * w, dx = x + 98, dy = y + 145;
      x = -98 + Math.cos(a) * dx - Math.sin(a) * dy; y = -145 + Math.sin(a) * dx + Math.cos(a) * dy;
    }
    pts.push(...place(C, lerp(x, PB[i][0], k), lerp(y, PB[i][1], k)));
  }
  const h = seg(C.m, 0.45, 1, ease.glide), mid = [292, 24], hole = [];
  for (const [x, y] of HOLE) hole.push(...place(C, mid[0] + (x - mid[0]) * h, mid[1] + (y - mid[1]) * h));
  return { C, pts, hole, h };
}

// ───────── 显卡：先算轮廓的距离场，再把天和云画出来 ─────────
const SDF = `uniform vec2 P[160]; uniform vec2 Q[48]; uniform float hk; uniform vec2 R; out vec4 o;
float sd(vec2 p){ float d=dot(p-P[0],p-P[0]), s=1.; for(int i=0,j=159;i<160;j=i,i++){ vec2 e=P[j]-P[i], w=p-P[i], b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.); d=min(d,dot(b,b));
 bvec3 c=bvec3(p.y>=P[i].y, p.y<P[j].y, e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; } return s*sqrt(d); }
float sdh(vec2 p){ float d=dot(p-Q[0],p-Q[0]), s=1.; for(int i=0,j=47;i<48;j=i,i++){ vec2 e=Q[j]-Q[i], w=p-Q[i], b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.); d=min(d,dot(b,b));
 bvec3 c=bvec3(p.y>=Q[i].y, p.y<Q[j].y, e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; } return s*sqrt(d); }
void main(){ vec2 p=vec2(gl_FragCoord.x, R.y-gl_FragCoord.y); float d=sd(p); if(hk>0.02) d=max(d,-sdh(p)); o=vec4(d,0,0,1); }`;
const SKY = `uniform sampler2D F; uniform highp sampler3D Nz; uniform vec2 R, C; uniform vec2 eye; uniform float ang, T, eyeA, lid, grey, bow; out vec4 o;
vec2 rot(vec2 v,float a){ return vec2(cos(a)*v.x-sin(a)*v.y, sin(a)*v.x+cos(a)*v.y); }
float soft(vec2 p){ vec2 q=rot(p-C,-ang); return (texture(Nz,vec3(q/520.,.13+T*.006)).g-.55)*60.+(texture(Nz,vec3(q/230.,.41+T*.012)).g-.55)*24.+(texture(Nz,vec3(q/380.,.9)).r-.5)*10.; }
float billow(vec2 p){ vec2 q=rot(p-C,-ang); return soft(p)+(texture(Nz,vec3(q/90.,.7+T*.02)).b-.55)*7.; }
float dd(vec2 p){ return texture(F,vec2(p.x,R.y-p.y)/R).r-billow(p); }
float hgt(vec2 p){ float d=dd(p); return sqrt(clamp(-d/130.,0.,1.))*112.+soft(p)*1.15*clamp(-d/44.,0.,1.); }
float fbm2(vec2 p,float z){ return texture(Nz,vec3(p,z)).r*.65+texture(Nz,vec3(p*2.7,z+.3)).r*.35; }
void main(){ vec2 p=vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
 float v=clamp(p.y/880.,0.,1.);
 vec3 sky=mix(vec3(.055,.30,.72),vec3(.30,.62,.92),smoothstep(0.,.62,v)); sky=mix(sky,vec3(.76,.90,.97),smoothstep(.55,1.,v));
 float sun=length((p-vec2(90.,20.))/vec2(1.,1.)); sky+=vec3(1.,.88,.6)*(.55*exp(-sun/230.)+.25*exp(-sun/700.));
 // 远处薄云
 vec2 q=vec2(p.x-T*9.,p.y); float f=fbm2(q/vec2(1500.,620.),.21); float band=smoothstep(380.,640.,p.y)*smoothstep(900.,700.,p.y);
 sky=mix(sky,vec3(.96,.98,1.),smoothstep(.52,.70,f)*band*.85);
 float hi=fbm2(vec2(p.x-T*4.,p.y*2.6)/1700.,.63); sky=mix(sky,vec3(.90,.95,1.),smoothstep(.55,.75,hi)*.35*smoothstep(520.,0.,p.y));
 // 彩虹
 float r=length(p-vec2(1420.,1190.)); float k=(r-690.)/84.; if(k>0.&&k<1.){ vec3 c=clamp(vec3(1.6)-abs(vec3(k*4.)-vec3(3.2,2.,.8)),0.,1.); c.r=max(c.r,clamp(1.-k*6.,0.,1.)*.6);
   sky=mix(sky,sky*.5+c*.75,bow*.62*smoothstep(0.,.2,k)*smoothstep(1.,.8,k)*smoothstep(240.,520.,p.x)); }
 // 主角云
 float d=dd(p), raw=texture(F,vec2(p.x,R.y-p.y)/R).r;
 float a=smoothstep(2.5,-4.,d);
 float wisp=smoothstep(30.,-6.,d)*smoothstep(.42,.75,fbm2(rot(p-C,-ang)/340.,.55+T*.02))*.5;
 sky=mix(sky,vec3(.93,.96,1.),wisp*(1.-a));
 if(a>0.){
   float e=11.; vec3 n=normalize(vec3(-(hgt(p+vec2(e,0))-hgt(p-vec2(e,0)))/(2.*e), -(hgt(p+vec2(0,e))-hgt(p-vec2(0,e)))/(2.*e), .9));
   vec3 L=normalize(vec3(-.62,-.66,.42)); float lit=dot(n,L)*.5+.5;
   float occ=smoothstep(10.,-70.,dd(p+L.xy*62.));
   vec3 col=mix(vec3(.50,.62,.84),vec3(.83,.89,.98),smoothstep(.12,.55,lit)); col=mix(col,vec3(1.,.985,.95),smoothstep(.52,.86,lit));
   col*=mix(1.04,.93,occ);
   float low=smoothstep(C.y-40.,C.y+290.,p.y); col=mix(col,col*vec3(.80,.85,.97),low*.75);
   float rim=smoothstep(-30.,-2.,d)*clamp(dot(n.xy,L.xy)*1.4,0.,1.); col+=vec3(.14,.12,.07)*rim;
   col*=.975+.05*texture(Nz,vec3(rot(p-C,-ang)/260.,.27+T*.01)).g;
   // 眼睛、壶盖缝
   vec2 el=rot(p-eye,-ang); float ey=smoothstep(19.,10.,length(el*vec2(1.,.92))); col=mix(col,vec3(.17,.27,.52),ey*eyeA); col=mix(col,vec3(1.),smoothstep(6.,3.,length(el-vec2(-5.,-6.)))*eyeA*ey);
   vec2 l=rot(p-C,-ang)/1.06; float seam=abs(l.y-(-134.+(l.x-20.)*(l.x-20.)*-.00075)-6.); float onlid=smoothstep(12.,2.,seam)*smoothstep(172.,130.,abs(l.x-20.));
   col=mix(col,vec3(.47,.59,.84),onlid*lid*.85); col+=vec3(.12)*smoothstep(12.,3.,abs(seam-13.))*smoothstep(160.,120.,abs(l.x-20.))*lid;
   col=mix(col,col*vec3(.74,.80,.92),grey*low);
   sky=mix(sky,col,a);
 }
 o=vec4(sky,1); }`;

// ───────── 地面：远山、中坡（带小屋）、近坡青草 ─────────
let LAND;
function ridge(g, y0, amp, k, fill) {
  g.beginPath(); g.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 16) g.lineTo(x, y0 + amp * noise(x / 420, k) + amp * 0.35 * noise(x / 130, k + 3));
  g.lineTo(W + 40, H + 40); g.closePath(); g.fillStyle = fill; g.fill();
}
function buildLand() {
  LAND = layer('land', W, H, (g) => {
    let q = g.createLinearGradient(0, 780, 0, 900); q.addColorStop(0, '#8ab9d8'); q.addColorStop(1, '#79a8c4'); ridge(g, 842, 62, 2, q);
    q = g.createLinearGradient(0, 850, 0, 1000); q.addColorStop(0, '#6cc06a'); q.addColorStop(1, '#3b9a57'); ridge(g, 914, 44, 7, q);
    // 远处的红顶小屋和几棵树
    const blob = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    for (const [x, y, r] of [[1360, 892, 30], [1392, 878, 38], [1426, 896, 28], [1672, 908, 44], [1718, 918, 32], [262, 930, 30], [226, 942, 24]]) { blob(x, y, r, '#2f8350'); blob(x - r * 0.3, y - r * 0.3, r * 0.62, '#4aa862'); }
    g.fillStyle = '#fbf3e2'; g.fillRect(1500, 872, 96, 52); g.fillStyle = '#e9d9bd'; g.fillRect(1596, 872, 34, 52);
    g.fillStyle = '#d8452f'; g.fill(poly([[1488, 876], [1546, 830], [1606, 876]])); g.fillStyle = '#b2341f'; g.fill(poly([[1546, 830], [1606, 876], [1642, 870], [1584, 830]]));
    g.fillStyle = '#4b79a8'; g.fillRect(1514, 888, 22, 20); g.fillRect(1558, 888, 22, 20);
    // 近坡
    q = g.createLinearGradient(0, 940, 0, 1090); q.addColorStop(0, '#86d13c'); q.addColorStop(1, '#23803a'); ridge(g, 992, 30, 11, q);
    for (let i = 0; i < 2600; i++) {
      const x = hash(i, 1) * W, k = hash(i, 2), y = 990 + 30 * noise(x / 420, 11) + k * 100, h = 14 + 34 * k + 18 * hash(i, 3);
      g.strokeStyle = ['#a8e04a', '#5fb83a', '#2e8c3c', '#c4ea63'][Math.floor(hash(i, 4) * 4)]; g.lineWidth = 2.4 + 3 * k; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + (hash(i, 5) - 0.5) * 10, y - h * 0.5, x + (hash(i, 5) - 0.35) * 30, y - h); g.stroke();
    }
    for (let i = 0; i < 70; i++) {                                   // 小白花
      const x = hash(i, 8) * W, y = 1000 + 30 * noise(x / 420, 11) + hash(i, 9) * 76, r = 5 + 6 * hash(i, 10);
      if (Math.abs(x - 455) < 110) continue;
      for (let p = 0; p < 6; p++) { g.fillStyle = '#fdfdf6'; g.beginPath(); g.ellipse(x + Math.cos(p) * r, y + Math.sin(p) * r * 0.6, r * 0.75, r * 0.42, p, 0, TAU); g.fill(); }
      blob(x, y, r * 0.45, '#f5bf22');
    }
  });
}

// ───────── 虞美人：淋到雨以后挺起来、开开 ─────────
const BASE_F = [452, 1052];
const perk = (t) => { const q = t - 3.45; return q <= 0 ? 0 : 1 - Math.exp(-q * 3.2) * Math.cos(q * 6.5); };
const bloom = (t) => seg(t, 3.7, 4.55, ease.glide) + 0.09 * Math.sin(clamp((t - 4.3) / 0.6) * PI);
function headAt(t) {
  const k = perk(t), shake = t > 3.55 && t < 5.05 ? 5 * Math.sin(t * 31) * (1 - seg(t, 4.45, 5.05)) : 0, sway = 7 * Math.sin(t * 2.1);
  return { x: lerp(372, 470, k) + sway, y: lerp(884, 778, k) + shake, tilt: lerp(-1.25, -0.12, k) + sway * 0.004 };
}
function petal(ctx, ang, b, len, wid, c0, c1) {
  // 花是斜着看的：左右宽、前后扁；b=0 时花瓣都竖起来包成花苞
  const openx = Math.cos(ang) * len * 0.86, openy = Math.sin(ang) * len * 0.55 - 20;
  const budx = Math.cos(ang) * 13, budy = -len * 0.82 + Math.sin(ang) * 8;
  const tx = lerp(budx, openx, b), ty = lerp(budy, openy, b), L = Math.hypot(tx, ty) || 1, nx = -ty / L, ny = tx / L, w = wid * lerp(0.46, 1, b);
  const p = new Path2D(); p.moveTo(0, 4);
  p.bezierCurveTo(tx * 0.25 + nx * w, ty * 0.25 + ny * w, tx + nx * w * 0.95, ty + ny * w * 0.95, tx, ty);
  p.bezierCurveTo(tx - nx * w * 0.95, ty - ny * w * 0.95, tx * 0.25 - nx * w, ty * 0.25 - ny * w, 0, 4);
  const g = ctx.createRadialGradient(0, -6, 6, 0, -6, len); g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; ctx.fill(p); ctx.strokeStyle = 'rgba(150,20,10,.35)'; ctx.lineWidth = 2; ctx.stroke(p);
}
function flower(ctx, t) {
  const h = headAt(t), k = clamp(perk(t)), b = clamp(bloom(t), 0, 1.1);
  ctx.save(); ctx.lineCap = 'round';
  const stem = (w, c, off) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(BASE_F[0] + off, BASE_F[1]); ctx.bezierCurveTo(470 + off, 960, lerp(486, 448, k) + off, lerp(830, 880, k), h.x + off, h.y + 6); ctx.stroke(); };
  stem(17, '#2c7a34', 0); stem(6, '#7cc648', -4);
  for (const [x, y, s, a] of [[458, 1012, -1, lerp(0.55, -0.35, k)], [466, 970, 1, lerp(0.7, -0.45, k)]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, 1); ctx.rotate(a);
    const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(30, -34, 92, -34, 132, -6); p.bezierCurveTo(92, 14, 34, 20, 0, 0); ctx.fillStyle = '#3c9a3e'; ctx.fill(p);
    ctx.strokeStyle = '#8fd456'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(62, -12, 122, -7); ctx.stroke(); ctx.restore();
  }
  ctx.translate(h.x, h.y); ctx.rotate(h.tilt); ctx.scale(1.55, 1.55);
  for (const a of [-2.55, -1.57, -0.6]) petal(ctx, a, b, 112, 78, '#b31410', '#f0402a');
  for (const a of [2.66, 0.48, 1.57]) petal(ctx, a, b, a === 1.57 ? 82 : 104, a === 1.57 ? 80 : 60, '#cc1d12', '#ff5a36');
  ctx.fillStyle = '#2b1c30'; ctx.globalAlpha = clamp(b * 1.3 - 0.2); ctx.beginPath(); ctx.ellipse(0, -17, 29, 18, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.fillStyle = i % 2 ? '#ffd23c' : '#3a2440'; ctx.beginPath(); ctx.arc(Math.cos(a) * 29, -19 + Math.sin(a) * 18, 4.8, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#8fb040'; ctx.beginPath(); ctx.ellipse(0, -22, 13, 9, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#3c8f38'; ctx.globalAlpha = 1 - clamp(b * 2); ctx.beginPath(); ctx.ellipse(0, -8, 17, 26, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ───────── 雨：从壶嘴浇出来 ─────────
const GRAV = 1500;
let TIPS;
function tipAt(t) { const C = cloud(t); return place(C, -372, -76); }
function rain(ctx, t) {
  const n = 470;
  for (let i = 0; i < n; i++) {
    const born = RAIN0 + (i / n) * (RAIN1 - RAIN0); if (t < born || t > born + 0.95) continue;
    const from = TIPS[Math.round((born - RAIN0) * 120)], tau = 0.6 + 0.12 * hash(i, 2);
    const head = headAt(born + tau), spread = i % 7 ? 1 : 2.4;
    const gx = head.x + (hash(i, 3) - 0.5) * 120 * spread, gy = head.y - 30 + (hash(i, 4) - 0.5) * 70;
    const x0 = from[0] + (hash(i, 5) - 0.5) * 20, y0 = from[1] + (hash(i, 6) - 0.5) * 22;
    const vx = (gx - x0) / tau, vy = (gy - y0 - 0.5 * GRAV * tau * tau) / tau, a = t - born;
    if (a < tau) {
      const x = x0 + vx * a, y = y0 + vy * a + 0.5 * GRAV * a * a, dx = vx, dy = vy + GRAV * a, v = Math.hypot(dx, dy) || 1, len = 18 + v * 0.028, r = 5 + 3.6 * hash(i, 7);
      const g = ctx.createLinearGradient(x - dx / v * len, y - dy / v * len, x, y); g.addColorStop(0, 'rgba(150,212,255,0)'); g.addColorStop(1, 'rgba(226,246,255,1)');
      ctx.strokeStyle = 'rgba(12,78,158,.55)'; ctx.lineWidth = r + 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - dx / v * len * 0.35, y - dy / v * len * 0.35); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = g; ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(x - dx / v * len, y - dy / v * len); ctx.lineTo(x, y); ctx.stroke();
    } else if (a < tau + 0.2) {                                  // 溅开
      const q = a - tau;
      for (const s of [-1, 1]) { ctx.fillStyle = `rgba(235,250,255,${0.9 - q * 4})`; ctx.beginPath(); ctx.arc(gx + s * (60 + 90 * hash(i, 8)) * q, gy - (170 + 90 * hash(i, 9)) * q + 0.5 * GRAV * q * q, 3.2 - q * 8, 0, TAU); ctx.fill(); }
    }
  }
}

let G, P1, P2, F1, NZ;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '兔子云', from: 0, to: DUR, what: '兔子形的云变成茶壶，给虞美人浇水，花开了', view: '全场、主角', hero: '云', cam: '固定', why: '两个剪影都要看得完整' }],
  events: [{ t: 0.1, what: '抖耳朵' }, { t: M0, what: '开始变' }, { t: M1, what: '成了茶壶' }, { t: TIP1, what: '倒水' }, { t: 3.75, what: '花开' }, { t: BACK1, what: '壶扶正' }],
  async load() {
    PA = sample(RABBIT); PB = sample(POT); HOLE = svgPts(HOLE_D, 49).slice(0, -1);
    const raw = N.flatMap((n, i) => Array(n).fill(LAG[i]));
    DELAY = raw.map((_, i) => { let s = 0; for (let k = -6; k <= 6; k++) s += raw[(i + k + raw.length) % raw.length]; return s / 13; });
    TIPS = Array.from({ length: Math.ceil((RAIN1 - RAIN0) * 120) + 2 }, (_, i) => tipAt(RAIN0 + i / 120));
    buildLand();
    G = gl(W, H); NZ = G.noise3(NOISE, 96); P1 = G.program(SDF); P2 = G.program(SKY); F1 = G.target();
  },
  shutter: (t) => ((t > 0.85 && t < 2.45) || (t > 2.55 && t < 3.15) ? 4 : t > 3.15 && t < 5.15 ? 3 : 1),
  draw(ctx, t) {
    const O = outline(t), C = O.C, g = G.g;
    g.useProgram(P1.p); g.uniform2fv(g.getUniformLocation(P1.p, 'P[0]'), O.pts); g.uniform2fv(g.getUniformLocation(P1.p, 'Q[0]'), O.hole);
    G.pass(P1, F1, { hk: O.h });
    const eye = place(C, -290, -42);
    G.pass(P2, null, { F: F1, Nz: NZ, C: [C.x, C.y], eye, ang: C.a, T: t, eyeA: 1 - seg(t, M0, M0 + 0.45), lid: seg(t, M1 - 0.45, M1 + 0.1), grey: 0.55 * (seg(t, TIP1 - 0.3, TIP1) - seg(t, BACK0, BACK1)), bow: seg(t, 3.85, 5.3, ease.glide) });
    const z = 1 + 0.05 * seg(t, 0, DUR, ease.glide);            // 很慢地往前推
    ctx.save(); ctx.translate(820, 760); ctx.scale(z, z); ctx.translate(-820, -760);
    ctx.drawImage(G.canvas, 0, 0);
    ctx.drawImage(LAND, 0, 0);
    flower(ctx, t);
    rain(ctx, t);
    ctx.restore();
    const warm = ctx.createRadialGradient(80, 0, 100, 80, 0, 1500); warm.addColorStop(0, 'rgba(255,230,160,.22)'); warm.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = warm; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
};
