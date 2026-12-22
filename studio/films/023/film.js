// 023 线稿生长：正午雪原，俯看。红衣滑雪者用一道道雪槽画出一头鲸鱼；起跳就是提笔。
import { gl } from '/kit/gl.js';
import { clamp, lerp, ease, seg, keys, hash, noise, layer, smooth, poly, svgPts } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 7.7, TAU = Math.PI * 2;

// ───────── 笔路：每一笔一条曲线；两笔之间是起跳（提笔） ─────────
const D = [
  { d: 'M380,640 C330,520 420,380 640,340 C860,300 1100,330 1270,440 C1350,492 1420,500 1466,440 C1500,396 1496,340 1440,290 C1530,292 1596,322 1610,378 C1632,320 1710,290 1792,300 C1776,380 1700,446 1600,462 C1566,560 1430,664 1230,724 C980,802 630,790 380,640', t0: 0.0, t1: 3.7, n: 520 },
  { d: 'M392,636 C520,668 700,660 830,598', t0: 4.15, t1: 4.62, n: 90 },
  { d: 'M912,676 C918,770 1000,838 1112,858 C1090,800 1066,742 1024,702', t0: 4.98, t1: 5.46, n: 100 },
  { d: 'M636,520 C668,518 682,548 664,568 C646,588 610,578 608,548 C606,520 634,500 662,506', t0: 5.8, t1: 6.08, n: 60 },
  { d: 'M548,246 C540,178 612,136 660,176 C694,206 704,262 706,306 C708,250 716,180 768,152 C826,124 884,166 872,236', t0: 6.34, t1: 6.95, n: 160 },
];
let ST;
const HOP = [1052, 214];          // 最后一跳的落点
function prep() {
  ST = D.map((s) => {
    const P = svgPts(s.d, s.n), L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { ...s, P, L };
  });
}
function atLen(s, u) {
  const d = clamp(u) * s.L.at(-1); let i = 1; while (i < s.L.length - 1 && s.L[i] < d) i++;
  const p = (d - s.L[i - 1]) / (s.L[i] - s.L[i - 1] || 1), a = s.P[i - 1], b = s.P[i];
  return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
}
const uOf = (s, t) => { const q = clamp((t - s.t0) / (s.t1 - s.t0)); return q * q * (3 - 2 * q) * 0.45 + q * 0.55; };
const heading = (s, u) => { const e = 22 / s.L.at(-1), a = atLen(s, u - e), b = atLen(s, u + e); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// 滑雪者此刻在哪、朝哪、离地多高
function skier(t) {
  for (let i = 0; i < ST.length; i++) {
    const s = ST[i];
    if (t <= s.t1 && t >= s.t0) { const u = uOf(s, t), p = atLen(s, u); return { x: p[0], y: p[1], a: heading(s, u), h: 0, s: i }; }
    const n = ST[i + 1];
    if (n && t > s.t1 && t < n.t0) {
      const q = (t - s.t1) / (n.t0 - s.t1), A = atLen(s, 1), B = atLen(n, 0), a0 = heading(s, 1), a1 = heading(n, 0);
      const e = q * q * (3 - 2 * q), k = 120;
      const bez = (j) => { const c1 = A[j] + (j ? Math.sin(a0) : Math.cos(a0)) * k, c2 = B[j] - (j ? Math.sin(a1) : Math.cos(a1)) * k, m = 1 - e; return m * m * m * A[j] + 3 * m * m * e * c1 + 3 * m * e * e * c2 + e * e * e * B[j]; };
      return { x: bez(0), y: bez(1), a: a0 + wrap(a1 - a0) * e, h: Math.sin(q * Math.PI), s: i };
    }
  }
  // 画完收笔：转一整圈跳到旁边，落地急停，把画让出来
  const s = ST.at(-1), p = atLen(s, 1), a0 = heading(s, 1), q = clamp((t - s.t1) / 0.46), e = q * q * (3 - 2 * q);
  const slide = seg(t, s.t1 + 0.46, s.t1 + 0.72, ease.arrive);
  return { x: lerp(p[0], HOP[0], e) + 34 * slide, y: lerp(p[1], HOP[1], e) - 6 * slide, a: a0 + e * (TAU + wrap(-0.2 - a0)) + 1.35 * slide, h: Math.sin(q * Math.PI) * 1.15, s: ST.length - 1, stop: slide };
}

// ───────── 雪面高度：雪槽画到一张灰度图里，着色器按它打光 ─────────
const HW = 2400, HH = 1500, OX = 240, OY = 210;   // 高度图覆盖的世界范围
let HC, HG;
function heights(t) {
  const g = HG; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, HW, HH);
  g.translate(OX, OY); g.lineCap = 'round'; g.lineJoin = 'round';
  const tracks = [];
  for (const s of ST) {
    if (t <= s.t0) continue;
    const u = uOf(s, t), end = u * s.L.at(-1);
    for (const side of [-1, 1]) {
      const Q = [];
      for (let i = 0; i < s.P.length && s.L[i] <= end; i++) {
        const a = s.P[Math.max(0, i - 2)], b = s.P[Math.min(s.P.length - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        Q.push([s.P[i][0] - dy / l * 15 * side, s.P[i][1] + dx / l * 15 * side]);
      }
      const tip = atLen(s, u), h = heading(s, u); Q.push([tip[0] - Math.sin(h) * 15 * side, tip[1] + Math.cos(h) * 15 * side]);
      if (Q.length > 1) tracks.push(poly(Q, false));
    }
  }
  // 槽两边翻起来的雪，再压出深槽
  g.strokeStyle = 'rgba(214,214,214,.85)'; g.lineWidth = 32; for (const p of tracks) g.stroke(p);
  g.strokeStyle = 'rgb(84,84,84)'; g.lineWidth = 19; for (const p of tracks) g.stroke(p);
  g.strokeStyle = 'rgb(30,30,30)'; g.lineWidth = 9; for (const p of tracks) g.stroke(p);
  // 起跳和落地的雪坑
  const pit = (p, r, a) => { const q = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); q.addColorStop(0, `rgba(40,40,40,${a})`); q.addColorStop(0.6, `rgba(80,80,80,${a * 0.7})`); q.addColorStop(0.82, `rgba(208,208,208,${a * 0.8})`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); };
  for (let i = 1; i < ST.length; i++) if (t > ST[i].t0) { pit(atLen(ST[i], 0), 40, 0.85); }
  if (t > ST.at(-1).t1 + 0.46) pit(HOP, 52, 0.9);
  for (let i = 0; i < 260; i++) {   // 落地和急停时甩出的小雪块
    const ev = i < 200 ? 1 + (i % 4) : 5, at = ev < 5 ? ST[ev].t0 : ST.at(-1).t1 + 0.46; if (t < at + 0.25) continue;
    const p = ev < 5 ? atLen(ST[ev], 0) : HOP, a = ev < 5 ? hash(i, 1) * TAU : -0.2 + (hash(i, 1) - 0.5) * 1.3, r = 28 + (ev < 5 ? 70 : 170) * hash(i, 2);
    g.fillStyle = hash(i, 3) < 0.6 ? 'rgba(220,220,220,.9)' : 'rgba(70,70,70,.8)'; g.beginPath(); g.arc(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, 2 + 6 * hash(i, 4) ** 2, 0, TAU); g.fill();
  }
}

const SNOW = `
uniform vec2 R; uniform vec3 cam; uniform sampler2D Ht; uniform vec2 org, size; out vec4 o;
float h2(vec2 p){ uvec2 q=uvec2(ivec2(p)+32768)*uvec2(1597334677u,3812015801u); uint n=(q.x^q.y)*1597334677u; return float(n)/4294967295.; }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float drift(vec2 w){ vec2 q=vec2(w.x*.9+w.y*.35, w.y-w.x*.2); return vn(q*vec2(.0026,.0058))*70. + vn(q*vec2(.009,.021))*13. + vn(w*.06)*1.6 + vn(w*.22)*.7; }
float tr(vec2 w){ vec2 u=(w+org)/size; if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))) return 0.;
  float s=0.; s+=textureLod(Ht,u,0.).r*.4; for(int k=0;k<4;k++){ vec2 d=vec2(cos(float(k)*1.5708),sin(float(k)*1.5708))*2.6/size; s+=textureLod(Ht,u+d,0.).r*.15; } return (s-.502)*26.; }
float H(vec2 w){ return drift(w)+tr(w); }
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec2 w=cam.xy+(px-R*.5)/cam.z;
  float e=2.; float h=H(w), hx=H(w+vec2(e,0))-H(w-vec2(e,0)), hy=H(w+vec2(0,e))-H(w-vec2(0,e));
  vec3 n=normalize(vec3(-hx/(2.*e), -hy/(2.*e), 1.));
  vec3 S=normalize(vec3(.62,-.55,.62));
  float d=dot(n,S);
  // 朝太阳走几步，看有没有被更高的雪挡住
  float sh=1.; for(int k=1;k<=9;k++){ float l=float(k)*3.4; float t=H(w+vec2(S.x,S.y)*l/length(S.xy)); if(t>h+l*S.z/length(S.xy)) { sh-=.2; } } sh=clamp(sh,0.,1.);
  float lit=clamp((d-.30)*1.75,0.,1.)*mix(.25,1.,sh);
  vec3 col=mix(vec3(.55,.69,.91), vec3(.985,.975,.955), lit);
  float deep=clamp(-tr(w)/10.,0.,1.); col=mix(col, vec3(.30,.50,.84), deep*.55);
  col+=vec3(.05,.04,.01)*smoothstep(.75,1.,d);
  float g=h2(floor(w*.9)); col+=vec3(step(.9965,g))*.16*lit; col-=vec3(step(g,.004))*.05;
  vec2 q=px/R-.5; col*=1.-.16*dot(q,q);
  col+=(h2(px)-.5)*.012;
  o=vec4(col,1.);
}`;
let G, PROG, TEX, TREE;

// ───────── 雪松（俯看） ─────────
function buildTree() {
  TREE = [0, 1, 2].map((k) => layer('tree' + k, 460, 460, (g) => {
    g.translate(230, 230);
    // 一层层下垂的枝：枝头是圆的，迎光一侧压着一团团雪
    for (let tier = 0; tier < 6; tier++) {
      const r = 204 - tier * 30, n = 15 - tier, rot = hash(k, tier) * TAU;
      const at = (i, rr) => [Math.cos(rot + i / n * TAU) * rr, Math.sin(rot + i / n * TAU) * rr];
      const P = new Path2D(); P.moveTo(...at(-0.5, r * 0.62));
      for (let i = 0; i < n; i++) {
        const rr = r * (0.86 + 0.26 * hash(k, tier, i));
        P.quadraticCurveTo(...at(i - 0.12, rr * 0.76), ...at(i, rr * 1.06));
        P.quadraticCurveTo(...at(i + 0.12, rr * 0.76), ...at(i + 0.5, r * 0.62));
      }
      g.save(); g.shadowColor = 'rgba(6,30,44,.55)'; g.shadowBlur = 16; g.shadowOffsetX = -9; g.shadowOffsetY = 11;
      g.fillStyle = `rgb(${16 + tier * 5},${70 + tier * 9},${72 + tier * 8})`; g.fill(P); g.restore();
      g.save(); g.clip(P);
      const q = g.createLinearGradient(r, -r, -r * 0.4, r * 0.4); q.addColorStop(0, 'rgba(246,250,255,.9)'); q.addColorStop(0.4, 'rgba(225,238,255,.45)'); q.addColorStop(0.66, 'rgba(225,238,255,0)'); g.fillStyle = q; g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
      g.restore();
      for (let i = 0; i < n; i++) {
        const a = rot + i / n * TAU, lit = Math.cos(a + 0.75);
        if (lit < -0.2 || hash(k, tier, i + 80) < 0.22) continue;
        const d = r * (0.66 + 0.16 * hash(k, tier, i + 40)), w = r * (0.05 + 0.05 * hash(k, tier, i + 60)) * (0.6 + 0.4 * Math.max(0, lit));
        g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a);
        g.fillStyle = 'rgba(140,172,218,.9)'; g.beginPath(); g.ellipse(-3, 3, w * 2.5, w * 0.95, 0, 0, TAU); g.fill();
        g.fillStyle = lit > 0.2 ? '#f7faff' : '#d3e1f7'; g.beginPath(); g.ellipse(0, 0, w * 2.4, w * 0.85, 0, 0, TAU); g.fill();
        g.restore();
      }
    }
    g.fillStyle = '#eef5ff'; g.beginPath(); g.ellipse(4, -5, 17, 14, -0.6, 0, TAU); g.fill();
  }));
}
const TREES = [[120, 160, 0.95, 0], [250, 60, 0.6, 1], [60, 330, 0.55, 2], [1900, 700, 0.8, 1], [2020, 560, 0.6, 2], [1890, 900, 1.05, 0], [150, 960, 0.7, 2], [290, 1040, 0.5, 0], [1700, 60, 0.6, 2], [1860, 130, 0.9, 1], [1120, 1100, 0.55, 0], [1330, 1140, 0.72, 2]];
function trees(ctx) {
  for (const [x, y, s, k] of TREES) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const q = ctx.createRadialGradient(-110, 120, 20, -110, 120, 230); q.addColorStop(0, 'rgba(70,108,170,.6)'); q.addColorStop(0.7, 'rgba(80,120,185,.4)'); q.addColorStop(1, 'rgba(80,120,185,0)');
    ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(-100, 110, 240, 205, -0.7, 0, TAU); ctx.fill();
    ctx.drawImage(TREE[k], -230, -230);
    ctx.restore();
  }
}

// ───────── 滑雪者（俯看，朝 +x） ─────────
function drawSkier(ctx, P, t) {
  const h = P.h, stop = P.stop || 0, lean = clamp(wrap(skier(t + 0.06).a - skier(t - 0.06).a) * 3.5, -1, 1) * (1 - stop);
  // 影子：离地越高离得越远
  ctx.save(); ctx.translate(P.x - 24 - h * 95, P.y + 26 + h * 105); ctx.rotate(P.a);
  ctx.fillStyle = `rgba(56,92,160,${0.45 - h * 0.18})`;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(-74, s * 17 - 7, 164, 14, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(-4, 0, 30, 42, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(P.x, P.y - h * 30); ctx.rotate(P.a); const k = 1 + h * 0.32; ctx.scale(k, k);
  // 雪板
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(0, s * (16 + h * 6 + stop * 3)); ctx.rotate(s * h * 0.14);
    ctx.fillStyle = '#16324f'; ctx.beginPath(); ctx.moveTo(-78, -7); ctx.lineTo(70, -7); ctx.quadraticCurveTo(100, -6, 104, 0); ctx.quadraticCurveTo(100, 6, 70, 7); ctx.lineTo(-78, 7); ctx.quadraticCurveTo(-84, 0, -78, -7); ctx.fill();
    ctx.fillStyle = '#ffc21c'; ctx.fillRect(-70, -3.5, 140, 7);
    ctx.fillStyle = '#10141c'; ctx.beginPath(); ctx.roundRect(-18, -9, 40, 18, 7); ctx.fill();
    ctx.restore();
  }
  // 雪杖
  ctx.strokeStyle = '#2b3342'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  const sway = Math.sin(t * 9) * 5 * (1 - stop);
  for (const s of [-1, 1]) {
    const hx = 10 + h * 8, hy = s * (44 + h * 16), ex = -66 + h * 20 + s * sway, ey = s * (58 + h * 26);
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.beginPath(); ctx.arc(ex + 8, ey - s * 1.5, 6, 0, TAU); ctx.stroke();
    // 胳膊和手套
    ctx.save(); ctx.strokeStyle = '#d22d2a'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-2, s * 24); ctx.quadraticCurveTo(-6, s * 42, hx, hy); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#161a22'; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, TAU); ctx.fill();
  }
  // 围巾在身后飘
  ctx.strokeStyle = '#17a398'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-10, 6);
  for (let i = 1; i <= 8; i++) { const u = i / 8; ctx.lineTo(-10 - u * (66 - stop * 30), 6 + Math.sin(t * 17 - u * 7) * 11 * u - lean * 24 * u * u); }
  ctx.stroke();
  // 身子和头
  ctx.translate(lean * -2, lean * 6);
  const body = ctx.createRadialGradient(10, -12, 4, 0, 0, 40); body.addColorStop(0, '#ff6a55'); body.addColorStop(0.6, '#e3342f'); body.addColorStop(1, '#8f1720');
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-4, 0, 23, 33, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-20, -3, 16, 6);
  const hd = ctx.createRadialGradient(14, -7, 2, 8, 0, 21); hd.addColorStop(0, '#ffffff'); hd.addColorStop(0.7, '#dfe6f2'); hd.addColorStop(1, '#8b9ab5');
  ctx.fillStyle = hd; ctx.beginPath(); ctx.arc(8, 0, 19, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff9d1c'; ctx.beginPath(); ctx.ellipse(22, 0, 6, 13, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// 板尾扬起的雪沫
function spray(ctx, t) {
  ctx.save();
  for (let i = 0; i < 700; i++) {
    const born = -0.2 + i / 700 * (ST.at(-1).t1 + 0.95), a = t - born; if (a <= 0 || a > 0.55) continue;
    const P = skier(Math.max(0, born)); if (P.h > 0.05) continue;
    const turn = wrap(skier(born + 0.06).a - skier(born - 0.06).a), stop = born > ST.at(-1).t1 + 0.46 ? 1 : 0;
    if (!stop && Math.abs(turn) < 0.05 && i % 4) continue;
    const side = turn > 0 ? -1 : 1, ang = P.a + (stop ? -1.35 + (hash(i, 1) - 0.5) * 1.2 : Math.PI - side * (0.5 + hash(i, 1)));
    const v = (stop ? 420 : 130 + Math.abs(turn) * 300) * (0.3 + hash(i, 2)), d = v * (1 - Math.exp(-a * 6)) / 6 * 1.8;
    const x = P.x - Math.cos(P.a) * 50 + Math.cos(ang) * d, y = P.y - Math.sin(P.a) * 50 + Math.sin(ang) * d, r = (2.5 + 7 * hash(i, 3) ** 2) * (1 + a);
    const al = 0.95 * (1 - a / 0.55);
    ctx.fillStyle = `rgba(120,156,214,${al * 0.45})`; ctx.beginPath(); ctx.arc(x - 4, y + 5, r, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  // 落地那一下炸开一圈
  for (let k = 1; k < ST.length; k++) {
    const a = t - ST[k].t0; if (a <= 0 || a > 0.5) continue;
    const p = atLen(ST[k], 0);
    for (let i = 0; i < 70; i++) {
      const ang = hash(k, i, 5) * TAU, d = (30 + 120 * hash(k, i, 6)) * ease.arrive(clamp(a / 0.45)), al = 1 - a / 0.5;
      ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.strokeStyle = `rgba(110,148,208,${al * 0.6})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p[0] + Math.cos(ang) * d, p[1] + Math.sin(ang) * d, 2 + 8 * hash(k, i, 7) ** 2, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
function camera(t) {
  const zoom = keys(t, [[0, 2.05], [1.4, 1.85], [3.7, 1.34, ease.glide], [5.6, 1.18], [7.0, 1.0], [7.7, 0.985]]);
  const w = seg(t, 1.6, 7.0, ease.glide);
  // 跟人走，但跟得慢一点
  let x = 0, y = 0; for (let k = 0; k < 12; k++) { const P = skier(Math.max(0, t - k * 0.045)); x += P.x / 12; y += P.y / 12; }
  return { x: lerp(x + 60, 1070, w), y: lerp(y, 505, w), zoom };
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一头鲸', from: 0, to: DUR, what: '滑雪者用雪槽画出鲸鱼的轮廓、嘴、鳍、眼睛和水柱', view: '细节、全场', hero: '雪上的鲸鱼线稿', cam: '跟随', why: '先看笔尖，最后看整幅' }],
  events: [{ t: 0.1, what: '起笔' }, { t: 2.0, what: '画到尾巴' }, { t: 3.7, what: '身子合上，起跳' }, { t: 4.15, what: '嘴' }, { t: 4.98, what: '鳍' }, { t: 5.8, what: '眼睛' }, { t: 6.34, what: '水柱' }, { t: 6.95, what: '收笔起跳' }, { t: 7.41, what: '落地' }],
  load() {
    prep(); buildTree();
    HC = document.createElement('canvas'); HC.width = HW; HC.height = HH; HG = HC.getContext('2d', { willReadFrequently: false });
    G = gl(W, H); PROG = G.program(SNOW);
    const g = G.g; TEX = g.createTexture(); g.bindTexture(g.TEXTURE_2D, TEX);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
  },
  shutter: (t) => (t < 7.65 ? 3 : 1),
  draw(ctx, t) {
    const C = camera(t), P = skier(t);
    heights(t);
    const g = G.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, TEX); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, HC);
    G.pass(PROG, null, { cam: [C.x, C.y, C.zoom], Ht: { tex: TEX, kind: g.TEXTURE_2D }, org: [OX, OY], size: [HW, HH] });
    ctx.drawImage(G.canvas, 0, 0);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(C.zoom, C.zoom); ctx.translate(-C.x, -C.y);
    trees(ctx);
    spray(ctx, t);
    drawSkier(ctx, P, t);
    ctx.restore();
  },
};
