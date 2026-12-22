// 051 散点重组：指星人用激光笔指住一颗橙红的星，全天的星按“温度—亮度”飞成赫罗图，
// 被指的那颗一路飞到右上角，原来是红巨星。
import { seg, ease, clamp, lerp, hash, rng, spring, text, layer } from '/kit/lib.js';
import { gl } from '/kit/gl.js';

const W = 1920, H = 1080, TAU = Math.PI * 2;
const PLOT = { x0: 500, x1: 1740, y0: 118, y1: 768 };   // 赫罗图的绘图区
const GO = 1.55;                                        // 起飞时刻

// ── 星表：同一批星，各有天上的位置和图上的位置 ───────────────────────
const stops = [[0, [150, 185, 255]], [0.22, [205, 220, 255]], [0.42, [255, 250, 235]], [0.6, [255, 222, 135]], [0.78, [255, 170, 80]], [1, [255, 98, 62]]];
const colorOf = (u) => {
  let i = 1; while (i < stops.length - 1 && stops[i][0] < u) i++;
  const [a, ca] = stops[i - 1], [b, cb] = stops[i], p = clamp((u - a) / (b - a));
  return ca.map((v, k) => Math.round(lerp(v, cb[k], p)));
};
const X = (u) => lerp(PLOT.x0 + 60, PLOT.x1 - 60, u);
const msY = (u) => 186 + 516 * u + 62 * Math.sin((u - 0.5) * TAU) * 0.9;   // 主序带：左上到右下，略呈 S 形

const stars = [];
(() => {
  const r = rng(51);
  const add = (u, hy, kind) => stars.push({ u, hx: X(u), hy, kind, col: colorOf(u) });
  add(0.955, 196, 'target');
  for (let i = 0; i < 58; i++) { const u = clamp((i + r()) / 58 * 0.96 + 0.02); add(u, msY(u) + (r() - 0.5) * 58, 'ms'); }
  for (let i = 0; i < 17; i++) { const u = 0.56 + 0.30 * r(); add(u, 212 + 128 * r() + (u - 0.56) * -90, 'giant'); }
  for (let i = 0; i < 12; i++) { const u = 0.06 + 0.33 * r(); add(u, 626 + 80 * r() + u * 40, 'dwarf'); }
  // 图上互相推开，免得两颗叠成一颗
  for (let it = 0; it < 60; it++) for (let i = 1; i < stars.length; i++) for (let j = 0; j < stars.length; j++) {
    if (i === j) continue; const a = stars[i], b = stars[j], dx = a.hx - b.hx, dy = a.hy - b.hy, d = Math.hypot(dx, dy) || 1;
    if (d < 30) { a.hx += (dx / d) * (30 - d) * 0.35; a.hy += (dy / d) * (30 - d) * 0.35; }
  }
  // 天上的位置：随手撒开，彼此留距离，避开左下角的人
  const placed = [];
  // 主角身边六颗摆成一个星座，起飞时被扯开
  const fixed = new Map([[9, [-190, -46]], [22, [-92, -168]], [38, [62, -122]], [64, [188, -64]], [51, [216, 92]], [81, [-104, 118]]]);
  fixed.forEach(([dx, dy]) => placed.push([905 + dx, 318 + dy]));
  const free = (x, y, d) => placed.every((p) => Math.hypot(p[0] - x, p[1] - y) > d) && !(x < 520 && y > 640) && !(x > 1580 && y < 130);   // 右上角留给字标
  stars.forEach((s, i) => {
    let x, y, n = 0;
    if (s.kind === 'target') { x = 905; y = 318; }
    else if (fixed.has(i)) { x = 905 + fixed.get(i)[0]; y = 318 + fixed.get(i)[1]; }
    else do { x = 90 + 1740 * r(); y = 70 + 690 * r(); n++; } while (!free(x, y, n < 400 ? 78 : 40));
    placed.push([x, y]); s.sx = x; s.sy = y;
    s.r = s.kind === 'target' ? 15 : fixed.has(i) ? 10 + 2.4 * r() : 4.2 + 8 * r() ** 2.6;
    s.ph = r() * TAU; s.i = i;
    s.t0 = GO + 0.52 * s.u + 0.18 * r(); s.d = 1.22 + 0.28 * r();   // 热的先走，冷的后走
  });
  stars[0].t0 = GO + 0.42; stars[0].d = 1.72;                        // 主角最后到
})();
const T = stars[0];
// 星座连线：让人看见起飞的是同一批星
const [A, B, C, D, E, F] = [9, 22, 38, 64, 51, 81].map((i) => stars[i]);
const links = [[T, A], [A, B], [B, C], [C, T], [T, D], [D, E], [T, F]];

const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const pos = (s, t) => {
  const p = io(clamp((t - s.t0) / s.d));
  const dx = s.hx - s.sx, dy = s.hy - s.sy, k = s.kind === 'target' ? 0.16 : 0.2;
  const cx = (s.sx + s.hx) / 2 - dy * k, cy = (s.sy + s.hy) / 2 + dx * k;          // 都往同一边弯，像一场回旋
  // 起飞前朝反方向缩一下
  const q = clamp((t - (s.t0 - 0.24)) / 0.32), back = -0.018 * Math.sin(Math.PI * q) * (p < 0.2 ? 1 : 0);
  const a = 1 - p;
  return [a * a * s.sx + 2 * a * p * cx + p * p * s.hx + dx * back, a * a * s.sy + 2 * a * p * cy + p * p * s.hy + dy * back];
};

// ── 底图：天空和银河（显卡算一次） ─────────────────────────────────
const SKY = `
uniform vec2 R; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.52;}return s;}
vec3 hex(int c){return vec3((c>>16)&255,(c>>8)&255,c&255)/255.;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); float y=px.y/R.y, x=px.x/R.x;
  vec3 c=mix(hex(0x040716),hex(0x0b1234),smoothstep(0.,.30,y));
  c=mix(c,hex(0x19244f),smoothstep(.28,.56,y)); c=mix(c,hex(0x343a70),smoothstep(.54,.72,y));
  float g=exp(-pow((x-.74)/.42,2.));
  c=mix(c,mix(hex(0x4d4a80),hex(0x8d587c),g),smoothstep(.69,.79,y));
  c=mix(c,mix(hex(0x7a6390),hex(0xe8986a),g),smoothstep(.76,.86,y));
  // 银河：一条斜带，里面有暗尘带
  vec2 a=vec2(620.,900.), b=vec2(1500.,-120.), d=normalize(b-a), q=px-a;
  float along=dot(q,d), off=q.x*d.y-q.y*d.x;
  off+=(fbm(px/260.)-.5)*180.;
  float band=exp(-pow(off/175.,2.)), core=exp(-pow(off/70.,2.));
  float cloud=fbm(px/95.+vec2(3.1,7.7)), fine=fbm(px/26.);
  float dust=smoothstep(.46,.72,fbm(vec2(off/48.,along/150.)+9.))*core;
  float m=band*(.25+1.3*cloud*cloud)*(.7+.6*fine); float fade=1.-smoothstep(.62,.83,y);
  c+=hex(0x6f7fc4)*m*.34*fade; c+=hex(0xd9b7c8)*core*cloud*fine*.42*fade; c*=1.-dust*.42*fade;
  c+=hex(0x3a1f55)*smoothstep(.45,.8,fbm(px/340.+20.))*.22*fade;
  // 细碎的远星
  for(int k=0;k<3;k++){
    float cell=k==0?7.:k==1?19.:53.; vec2 id=floor(px/cell)+float(k)*37.;
    float pr=k==0?.035+.10*band:k==1?.06+.08*band:.10;
    if(h(id)<pr){ vec2 ctr=(floor(px/cell)+.2+.6*vec2(h(id+1.3),h(id+2.7)))*cell; float dd=length(px-ctr);
      float br=(k==0?.30:k==1?.55:.9)*(.35+.65*h(id+5.1)); float sz=k==0?.8:k==1?1.1:1.5;
      vec3 tint=mix(vec3(.75,.83,1.),vec3(1.,.88,.72),h(id+8.8));
      c+=tint*br*exp(-dd*dd/(sz*sz))*(1.-smoothstep(.66,.82,y)); }
  }
  c+=(h(px)-.5)/160.;
  o=vec4(c,1.);
}`;

let sky, land, sprites = new Map();
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const sprite = (col) => {
  const key = col.join();
  if (!sprites.has(key)) sprites.set(key, layer('g' + key, 128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, rgb(col, 0.85)); f.addColorStop(0.16, rgb(col, 0.42)); f.addColorStop(0.45, rgb(col, 0.1)); f.addColorStop(1, rgb(col, 0));
    g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  }));
  return sprites.get(key);
};

// ── 远山、树、村灯、近处的小丘 ─────────────────────────────────────
const ridge = (x, base, amp, f, seed) => {
  let s = 0, a = 1;
  for (let k = 0; k < 5; k++) { const u = x * f * 2 ** k, i = Math.floor(u), p = u - i, w = p * p * (3 - 2 * p); s += a * (lerp(hash(i, seed + k), hash(i + 1, seed + k), w) - 0.5); a *= 0.5; }
  return base - s * amp;
};
const hillY = (x) => keysX(x, [[-20, 946], [140, 958], [250, 962], [420, 978], [560, 1024], [720, 1100]]);
function keysX(x, k) { let i = 1; while (i < k.length - 1 && k[i][0] < x) i++; const p = clamp((x - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return lerp(k[i - 1][1], k[i][1], p); }
const fillRidge = (g, fn, top, bottom) => {
  const f = g.createLinearGradient(0, 790, 0, 1080); f.addColorStop(0, top); f.addColorStop(1, bottom);
  g.fillStyle = f; g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 4) g.lineTo(x, fn(x)); g.lineTo(W + 10, H + 10); g.fill();
};
const pine = (g, x, y, h, col, seed) => {
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h);
  const n = 7;
  for (let i = 1; i <= n; i++) { const yy = y - h + (h * i) / n, w = h * 0.24 * (i / n) * (0.85 + 0.3 * hash(seed, i)); g.lineTo(x + w, yy); g.lineTo(x + w * 0.42, yy - h * 0.04); }
  g.lineTo(x, y + 4);
  for (let i = n; i >= 1; i--) { const yy = y - h + (h * i) / n, w = h * 0.24 * (i / n) * (0.85 + 0.3 * hash(seed + 9, i)); g.lineTo(x - w * 0.42, yy - h * 0.04); g.lineTo(x - w, yy); }
  g.closePath(); g.fill();
};
const paintLand = (g) => {
  const far = (x) => ridge(x, 868, 120, 1 / 420, 3), mid = (x) => ridge(x, 935, 90, 1 / 300, 11), nearR = (x) => ridge(x, 1018, 60, 1 / 260, 23);
  fillRidge(g, far, '#3d3d6e', '#252a52');
  g.save(); g.globalCompositeOperation = 'source-atop';
  const haze = g.createRadialGradient(1420, 860, 20, 1420, 860, 620); haze.addColorStop(0, 'rgba(232,152,106,.34)'); haze.addColorStop(1, 'rgba(232,152,106,0)');
  g.fillStyle = haze; g.fillRect(0, 0, W, H); g.restore();
  fillRidge(g, mid, '#1b2046', '#10142e');
  for (let i = 0; i < 230; i++) { const x = hash(i, 1) * W, h = 16 + 34 * hash(i, 2) ** 1.5; pine(g, x, mid(x) + 6 + 20 * hash(i, 3), h, '#141938', i); }
  // 谷里的村子
  for (let i = 0; i < 46; i++) {
    const x = 1180 + 420 * hash(i, 41) + 60 * hash(i, 42), y = mid(x) + 18 + 48 * hash(i, 43), s = 2 + 2.4 * hash(i, 44);
    const f = g.createRadialGradient(x, y, 0, x, y, s * 4); f.addColorStop(0, 'rgba(255,190,110,.26)'); f.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = f; g.fillRect(x - s * 4, y - s * 4, s * 8, s * 8);
    g.fillStyle = '#ffd59a'; g.fillRect(x, y, s, s * 1.2);
  }
  fillRidge(g, nearR, '#0b0f24', '#070a18');
  for (let i = 0; i < 70; i++) { const x = 640 + hash(i, 5) * 1300, h = 40 + 80 * hash(i, 6) ** 2 + (x > 1700 ? 70 : 0); pine(g, x, nearR(x) + 18, h, '#080b1b', i + 500); }
  // 人站的小丘
  g.fillStyle = '#04060f'; g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= 740; x += 6) g.lineTo(x, hillY(x)); g.lineTo(740, H + 10); g.fill();
  g.strokeStyle = '#04060f'; g.lineCap = 'round';
  for (let i = 0; i < 520; i++) {
    const x = hash(i, 71) * 680, y = hillY(x) + 3, h = 6 + 20 * hash(i, 72) ** 2;
    g.lineWidth = 1.6 + 1.6 * hash(i, 73); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - h * 0.6, x + (hash(i, 74) - 0.35) * 14, y - h); g.stroke();
  }
};

// ── 指星的人、狗、望远镜 ─────────────────────────────────────────
const SHOULDER = [270, 786];
const limb = (g, pts, w0, w1) => {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = pts.length - 1, ra = lerp(w0, w1, (i - 1) / n) / 2, rb = lerp(w0, w1, i / n) / 2;
    const an = Math.atan2(by - ay, bx - ax) + Math.PI / 2, c = Math.cos(an), s = Math.sin(an);
    g.beginPath(); g.moveTo(ax + c * ra, ay + s * ra); g.lineTo(bx + c * rb, by + s * rb); g.lineTo(bx - c * rb, by - s * rb); g.lineTo(ax - c * ra, ay - s * ra); g.fill();
    g.beginPath(); g.arc(ax, ay, ra, 0, TAU); g.arc(bx, by, rb, 0, TAU); g.fill();
  }
};
const armPose = (ang) => {
  const elbow = [SHOULDER[0] + Math.cos(ang + 0.42) * 56, SHOULDER[1] + Math.sin(ang + 0.42) * 56];
  const hand = [elbow[0] + Math.cos(ang - 0.12) * 58, elbow[1] + Math.sin(ang - 0.12) * 58];
  return { elbow, hand, tip: [hand[0] + Math.cos(ang) * 30, hand[1] + Math.sin(ang) * 30] };
};
const figure = (g, t, ang) => {
  const wind = Math.sin(t * 4.2), wind2 = Math.sin(t * 4.2 - 1.3);
  // 腿和靴子
  limb(g, [[222, 856], [213, 912], [209, 958]], 38, 22); limb(g, [[252, 856], [262, 910], [268, 958]], 38, 22);
  g.beginPath(); g.ellipse(204, 963, 24, 11, 0, 0, TAU); g.ellipse(275, 963, 24, 11, 0, 0, TAU); g.fill();
  // 棉外套
  g.beginPath(); g.moveTo(202, 776); g.bezierCurveTo(212, 752, 262, 750, 280, 774);
  g.bezierCurveTo(294, 800, 286, 836, 292, 866); g.bezierCurveTo(262, 880, 210, 878, 182, 866);
  g.bezierCurveTo(190, 832, 184, 800, 202, 776); g.fill();
  limb(g, [[204, 788], [186, 828], [190, 868]], 32, 20);
  const a = armPose(ang);
  limb(g, [SHOULDER, a.elbow, a.hand], 34, 18);
  g.beginPath(); g.arc(a.hand[0], a.hand[1], 12, 0, TAU); g.fill();
  limb(g, [a.hand, a.tip], 8, 7);
  // 围巾迎风
  g.beginPath(); g.moveTo(214, 756); g.bezierCurveTo(180, 752 + wind * 6, 160, 782 + wind2 * 10, 122, 770 + wind * 15);
  g.lineTo(126, 788 + wind * 15); g.bezierCurveTo(162, 800 + wind2 * 10, 190, 778 + wind * 5, 222, 772); g.fill();
  // 头和毛线帽
  g.beginPath(); g.ellipse(242, 726, 31, 33, 0.12, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(209, 722); g.bezierCurveTo(204, 668, 274, 664, 276, 712); g.bezierCurveTo(254, 704, 230, 708, 209, 722); g.fill();
  g.beginPath(); g.arc(231 + wind * 1.5, 678, 13, 0, TAU); g.fill();
};
const dog = (g, t) => {
  const wag = Math.sin(t * (t > 3.7 ? 15 : 7)) * (t > 3.7 ? 0.42 : 0.2);
  g.save(); g.translate(108, 962);
  g.save(); g.translate(-30, -8); g.rotate(-0.5 + wag); limb(g, [[0, 0], [-30, -8], [-50, -30]], 18, 6); g.restore();
  g.beginPath(); g.moveTo(-36, 2); g.bezierCurveTo(-42, -40, -6, -56, 8, -88); g.lineTo(36, -84); g.bezierCurveTo(48, -52, 36, -36, 38, 2); g.closePath(); g.fill();
  limb(g, [[26, -44], [30, 2]], 17, 12); g.beginPath(); g.ellipse(-20, -6, 24, 15, 0, 0, TAU); g.fill();
  const up = seg(t, 1.5, 2.2) * 0.12;
  g.save(); g.translate(22, -92); g.rotate(-0.28 - up);
  g.beginPath(); g.ellipse(0, 0, 23, 21, 0, 0, TAU); g.fill();
  limb(g, [[8, 2], [40, 4]], 22, 12);
  g.beginPath(); g.moveTo(-16, -9); g.quadraticCurveTo(-20, -44, -6, -40); g.quadraticCurveTo(4, -30, 4, -18); g.fill();
  g.restore(); g.restore();
};
const scope = (g) => {
  limb(g, [[428, 902], [396, 986]], 9, 6); limb(g, [[428, 902], [432, 998]], 9, 6); limb(g, [[428, 902], [470, 992]], 9, 6);
  g.save(); g.translate(428, 896); g.rotate(-0.62);
  g.fillRect(-48, -13, 104, 26); g.fillRect(52, -18, 24, 36); g.fillRect(-64, -6, 18, 12); g.fillRect(-12, -26, 40, 8);
  g.beginPath(); g.arc(0, 4, 11, 0, TAU); g.fill(); g.restore();
};
const people = (ctx, t, ang) => {
  const draw = (color, dx, dy) => { ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = color; dog(ctx, t); figure(ctx, t, ang); scope(ctx); ctx.restore(); };
  draw('#c98d86', 0, 0);       // 天边余光打出的亮边
  draw('#05070f', -2.6, 1.6);
};

// ── 画面 ──────────────────────────────────────────────
const shots = [
  { id: 'A', from: 0, to: 1.55, what: '指星人的激光扫上夜空，点住一颗橙红的星，环标扣上', view: '全场', hero: '整片星空', cam: '停', why: '先认住这一颗' },
  { id: 'B', from: 1.55, to: 3.75, what: '全天的星拖着光尾飞成赫罗图', view: '全场', hero: '一百颗左右的星，铺满画面', cam: '停', why: '同一批星换了排法', carry: '环标和激光跟着那颗星走' },
  { id: 'C', from: 3.75, to: 6, what: '被指的星独自落在右上角：红巨星', view: '全场', hero: '赫罗图', cam: '停', why: '结果揭晓', carry: '环标' },
];
const events = [{ t: 0.35, what: '激光亮起' }, { t: 0.85, what: '环标扣上' }, { t: GO, what: '起飞' }, { t: 2.6, what: '坐标轴画出' }, { t: 3.75, what: '主角到位' }, { t: 4.2, what: '主序带亮起' }];

export default {
  w: W, h: H, fps: 24, dur: 6, kind: '一个世界走到底', shots, events, audio: null,
  async load() {
    const G = gl(W, H), p = G.program(SKY);
    G.pass(p, null, {});
    sky = layer('sky', W, H, (g) => g.drawImage(G.canvas, 0, 0));
    land = layer('land', W, H, paintLand);
  },
  shutter: (t) => (t > GO - 0.2 && t < 3.8 ? 8 : 1),
  draw(ctx, t) {
    ctx.drawImage(sky, 0, 0);
    const focus = seg(t, GO - 0.35, GO + 0.5);
    if (focus > 0) {                                   // 远星和银河退后，数据星留在前面
      const f = ctx.createLinearGradient(0, 0, 0, 900); f.addColorStop(0, `rgba(4,7,22,${0.48 * focus})`); f.addColorStop(0.75, `rgba(8,12,36,${0.42 * focus})`); f.addColorStop(1, 'rgba(8,12,36,0)');
      ctx.fillStyle = f; ctx.fillRect(0, 0, W, 900);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {                     // 会眨眼的远星
      const x = hash(i, 90) * W, y = hash(i, 91) * 760, a = (0.18 + 0.22 * Math.sin(t * (2 + 3 * hash(i, 92)) + i)) * (1 - 0.65 * focus);
      if (a > 0) { ctx.globalAlpha = a; ctx.drawImage(sprite([200, 214, 255]), x - 9, y - 9, 18, 18); }
    }
    ctx.restore();

    this.axes(ctx, t);

    // 星座连线：扣上环标后长出来，起飞时被扯长、扯没
    ctx.save(); ctx.lineCap = 'round';
    links.forEach(([a, b], i) => {
      const u = seg(t, 0.92 + i * 0.055, 1.14 + i * 0.055), al = 0.62 * (1 - seg(t, GO + 0.7, GO + 1.35));
      if (u <= 0 || al <= 0) return;
      const pa = pos(a, t), pb = pos(b, t), dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy) || 1, g0 = 24 / L;
      ctx.strokeStyle = `rgba(196,214,255,${al})`; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(pa[0] + dx * g0, pa[1] + dy * g0); ctx.lineTo(pa[0] + dx * (g0 + (1 - 2 * g0) * u), pa[1] + dy * (g0 + (1 - 2 * g0) * u)); ctx.stroke();
    });
    ctx.restore();

    // 星和它们的光尾
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const lift = seg(t, GO - 0.4, GO);
    const cross = seg(t, GO + 0.2, GO + 0.6) * (1 - seg(t, 3.0, 3.5));   // 交叉最密的时候压低别的星
    for (let n = 1; n <= stars.length; n++) {
      const s = stars[n % stars.length];                                  // 主角最后画，压在最上面
      const [x, y] = pos(s, t), hero = s.kind === 'target', dim = hero ? 1 : 1 - 0.34 * cross;
      // 长曝光一样的尾巴：头粗尾尖的一整条，不分段，免得叠出一串珠子
      const tail = [];
      for (let k = 0; k <= 22; k++) tail.push(pos(s, t - k * 0.018));
      const [ex, ey] = tail[22], len = Math.hypot(x - ex, y - ey);
      if (len > 3) {
        const w = s.r * (hero ? 1.5 : 1.15), side = [[], []];
        tail.forEach(([qx, qy], k) => {
          const [ax, ay] = tail[Math.max(0, k - 1)], [bx, by] = tail[Math.min(22, k + 1)], d = Math.hypot(ax - bx, ay - by) || 1;
          const nx = -(ay - by) / d, ny = (ax - bx) / d, h = (w / 2) * (1 - k / 22);
          side[0].push([qx + nx * h, qy + ny * h]); side[1].push([qx - nx * h, qy - ny * h]);
        });
        const gr = ctx.createLinearGradient(x, y, ex, ey), al = (hero ? 0.95 : 0.55 * dim) * clamp(len / 40);
        gr.addColorStop(0, rgb(s.col, al)); gr.addColorStop(0.5, rgb(s.col, al * 0.45)); gr.addColorStop(1, rgb(s.col, 0));
        ctx.fillStyle = gr; ctx.beginPath();
        [...side[0], ...side[1].reverse()].forEach(([qx, qy], k) => (k ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy)));
        ctx.fill();
      }
      const tw = 0.9 + 0.1 * Math.sin(t * 5 + s.ph);
      const arr = clamp((t - s.t0 - s.d) / 0.4), pop = arr > 0 && arr < 1 ? Math.sin(Math.PI * arr) : 0;   // 落位时一亮
      const R = s.r * (1 + 0.1 * lift + 0.22 * pop + (hero ? 0.25 * cross : 0));
      ctx.globalAlpha = tw * dim; ctx.drawImage(sprite(s.col), x - R * 4.6, y - R * 4.6, R * 9.2, R * 9.2);
      ctx.globalAlpha = dim; ctx.fillStyle = rgb(s.col); ctx.beginPath(); ctx.arc(x, y, R * 0.78, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.arc(x, y, R * 0.36, 0, TAU); ctx.fill();
      if (s.r > 8.5) {                                 // 亮星的十字芒
        const L = R * (3.1 + 0.3 * Math.sin(t * 3 + s.ph));
        for (const [ux, uy] of [[1, 0], [0, 1]]) {
          const gr = ctx.createLinearGradient(x - ux * L, y - uy * L, x + ux * L, y + uy * L);
          gr.addColorStop(0, rgb(s.col, 0)); gr.addColorStop(0.5, rgb(s.col, 0.75)); gr.addColorStop(1, rgb(s.col, 0));
          ctx.strokeStyle = gr; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - ux * L, y - uy * L); ctx.lineTo(x + ux * L, y + uy * L); ctx.stroke();
        }
      }
    }
    ctx.restore();

    const grow = spring(t - (T.t0 + T.d - 0.02), 1.5, 0.62);
    if (grow > 0) this.giant(ctx, t, ...pos(T, t), lerp(14, 50, grow), clamp(grow * 2));

    ctx.drawImage(land, 0, 0);
    this.axisText(ctx, t);

    // 手臂和激光：扫上去，之后一直咬住那颗星
    const [tx, ty] = pos(T, t);
    const aim = Math.atan2(ty - SHOULDER[1], tx - SHOULDER[0]);
    const sweep = seg(t, 0.12, 0.82, ease.glide);
    const ang = lerp(-0.12, aim, sweep);             // 手一直指着它
    people(ctx, t, ang);
    const on = seg(t, 0.14, 0.3) * (1 - 0.5 * seg(t, GO, GO + 0.5)) * (1 - seg(t, 2.25, 2.75));
    const ringIn = t < 0.8 ? 0 : spring(t - 0.8, 2.6, 0.62);
    if (on > 0) {
      const tip = armPose(ang).tip, dist = Math.hypot(tx - tip[0], ty - tip[1]);
      const len = lerp(dist * 0.55, dist - 44, sweep), ex = tip[0] + Math.cos(Math.atan2(ty - tip[1], tx - tip[0]) * sweep + ang * (1 - sweep)) * len,
        ey = tip[1] + Math.sin(Math.atan2(ty - tip[1], tx - tip[0]) * sweep + ang * (1 - sweep)) * len;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [w, a] of [[22, 0.07], [9, 0.18], [3, 0.85]]) {
        const gr = ctx.createLinearGradient(tip[0], tip[1], ex, ey); gr.addColorStop(0, `rgba(110,255,140,${a * on})`); gr.addColorStop(1, `rgba(110,255,140,${a * on * 0.6})`);
        ctx.strokeStyle = gr; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...tip); ctx.lineTo(ex, ey); ctx.stroke();
      }
      ctx.globalAlpha = on; ctx.drawImage(sprite([140, 255, 160]), tip[0] - 26, tip[1] - 26, 52, 52);
      ctx.restore();
    }
    if (ringIn > 0) {                                  // 环标
      const R = lerp(100, 38, ringIn) + 40 * clamp(spring(t - (T.t0 + T.d + 0.04), 1.5, 0.62), 0, 1.2), al = clamp((t - 0.8) / 0.12);
      ctx.save(); ctx.translate(tx, ty); ctx.strokeStyle = `rgba(255,236,190,${al})`; ctx.lineCap = 'round';
      ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
      ctx.rotate(t * 0.5); ctx.lineWidth = 3.4;
      for (let k = 0; k < 4; k++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.moveTo(R + 8, 0); ctx.lineTo(R + 20, 0); ctx.stroke(); }
      ctx.restore();
      for (const a0 of [0.82, T.t0 + T.d]) {           // 扣上、落位时各荡开一圈
        const u = (t - a0) / 0.6;
        if (u > 0 && u < 1) { ctx.strokeStyle = `rgba(255,214,160,${0.6 * (1 - u)})`; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.arc(tx, ty, 38 + 92 * ease.arrive(u), 0, TAU); ctx.stroke(); }
      }
    }

    const lab = seg(t, 4.0, 4.3, ease.arrive);
    if (lab > 0) text(ctx, '红巨星', T.hx, T.hy + 156 + (1 - lab) * 14, { size: 68, weight: 700, fill: '#ffd2a8', align: 'center', alpha: lab });
    const ms = seg(t, 4.35, 4.7);
    if (ms > 0) text(ctx, '主序星', 1650, 596, { size: 56, weight: 700, fill: '#dbe4ff', align: 'center', alpha: ms });
  },

  axes(ctx, t) {
    const u = seg(t, 2.35, 3.35, ease.glide);
    if (u <= 0) return;
    const { x0, x1, y0, y1 } = PLOT;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(170,188,255,${0.14 * u})`; ctx.lineWidth = 1.6; ctx.setLineDash([3, 12]);
    for (let k = 1; k <= 3; k++) { const y = lerp(y1, y0, k / 4); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, u), y); ctx.stroke(); }
    for (let k = 1; k <= 4; k++) { const x = lerp(x0, x1, k / 5); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, lerp(y1, y0, u)); ctx.stroke(); }
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(206,218,255,.82)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0, lerp(y1, y0, u)); ctx.lineTo(x0, y1); ctx.lineTo(lerp(x0, x1, u), y1); ctx.stroke();
    const head = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(2, 0); ctx.lineTo(-14, 9); ctx.stroke(); ctx.restore(); };
    if (u > 0.3) { ctx.globalAlpha = clamp((u - 0.3) / 0.3); head(x0, lerp(y1, y0, u), -Math.PI / 2); head(lerp(x0, x1, u), y1, 0); ctx.globalAlpha = 1; }
    // 主序带
    const m = seg(t, 3.75, 4.55, ease.glide);
    if (m > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (const [w, a] of [[104, 0.045], [70, 0.055], [38, 0.06]]) {
        ctx.strokeStyle = `rgba(150,170,255,${a})`; ctx.lineWidth = w; ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const v = 0.02 + 0.96 * (i / 60) * m; i ? ctx.lineTo(X(v), msY(v)) : ctx.moveTo(X(v), msY(v)); }
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  axisText(ctx, t) {
    const { x0, x1, y0, y1 } = PLOT, al = seg(t, 2.95, 3.4), f = { size: 56, weight: 700, fill: '#e4eaff', alpha: al };
    if (al > 0) {
      text(ctx, '实际亮度', x0 - 22, y0 + 40, { ...f, align: 'right' });
      text(ctx, '示意', x0 - 22, y0 + 98, { ...f, size: 40, align: 'right' });
      text(ctx, '热', x0 + 6, y1 + 66, f);
      text(ctx, '表面温度', (x0 + x1) / 2, y1 + 66, { ...f, align: 'center' });
      text(ctx, '冷', x1 - 6, y1 + 66, { ...f, align: 'right' });
    }
  },

  // 红巨星：橙红的大圆面，边缘发暗，表面有米粒
  giant(ctx, t, x, y, R, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(sprite([255, 112, 60]), x - R * 3.4, y - R * 3.4, R * 6.8, R * 6.8);
    ctx.globalCompositeOperation = 'source-over';
    const f = ctx.createRadialGradient(x - R * 0.22, y - R * 0.24, R * 0.05, x, y, R);
    f.addColorStop(0, '#fff0c4'); f.addColorStop(0.34, '#ffb45e'); f.addColorStop(0.74, '#f2673a'); f.addColorStop(1, '#a92a28');
    ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    ctx.clip();
    for (let i = 0; i < 90; i++) {
      const q = Math.sqrt(hash(i, 61)) * R, an = hash(i, 62) * TAU + t * 0.12 * (0.4 + hash(i, 63)), rr = R * (0.05 + 0.1 * hash(i, 64));
      ctx.fillStyle = hash(i, 65) > 0.5 ? 'rgba(255,214,140,.22)' : 'rgba(150,30,30,.2)';
      ctx.beginPath(); ctx.arc(x + Math.cos(an) * q, y + Math.sin(an) * q, rr, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },
};
