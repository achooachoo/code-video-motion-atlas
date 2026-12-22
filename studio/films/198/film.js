// 198 声振节点聚砂。早晨的制琴台：一块没上漆的云杉面板撒着黑砂，琴弓在腰边拉两个音，砂子聚成两幅不同的节线图。
// 节线来自琴形板的自由边界本征模态（示意，不是实测），见 振型.mjs。
import { gl, lens, NOISE } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp, hash, rng } from '/kit/lib.js';
import { OUTLINE } from './琴形.js';

const W = 1920, H = 1080, DUR = 6.0, FPS = 24;
const HP = 0.20, TH = 0.026;                 // 面板离台面的高度、厚度
const NOTE = [[0.7, 2.95, 6, '165 Hz'], [3.35, 5.55, 10, '298 Hz']];
const N = 13500;

// 面板上一点 (x, v)：x 左右，v 从琴尾(0)到琴头(1)
const world = (x, v, y = HP + TH) => [x, y, 0.5 - v];
const drive = (t, i) => { const [a, b] = NOTE[i]; return seg(t, a, a + 0.14) * (1 - seg(t, b, b + 0.12)); };

let FR = [], HOP = [];
async function simulate() {
  const m = await (await fetch(new URL('./assets/modes.json', import.meta.url))).json();
  const { NX, NY, X0, X1, Y0, Y1 } = m;
  const fill = (g) => { const f = Float32Array.from(g, (v) => (v === null ? NaN : v)); for (let it = 0; it < 6; it++) { const c = f.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (Number.isNaN(c[j * NX + i])) { let s = 0, n = 0; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a >= 0 && a < NX && b >= 0 && b < NY && !Number.isNaN(c[b * NX + a])) { s += c[b * NX + a]; n++; } if (n) f[j * NX + i] = s / n; } } return f.map((v) => (Number.isNaN(v) ? 0 : v)); };
  const F = NOTE.map((n) => fill(m.modes[n[2]]));
  const at = (f, x, v) => { const u = clamp(((x - X0) / (X1 - X0)) * NX - 0.5, 0, NX - 1.001), w = clamp(((v - Y0) / (Y1 - Y0)) * NY - 0.5, 0, NY - 1.001), i = u | 0, j = w | 0, a = u - i, b = w - j, k = j * NX + i; return Math.abs((f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + NX] * (1 - a) + f[k + NX + 1] * a) * b); };
  const inside = (x, y) => { let c = false; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const [a, b] = OUTLINE[i], [p, q] = OUTLINE[j]; if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };
  // 先把“能待的格子”记下来，跳出琴边就算没跳
  const MX = 320, MY = 520, mask = new Uint8Array(MX * MY);
  for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) { const x = -0.3 + (0.6 * (i + 0.5)) / MX, y = (j + 0.5) / MY; mask[j * MX + i] = inside(x * 1.02, (y - 0.5) * 1.02 + 0.5) ? 1 : 0; }
  const ok = (x, y) => x > -0.3 && x < 0.3 && y > 0 && y < 1 && mask[(Math.floor(y * MY)) * MX + Math.floor(((x + 0.3) / 0.6) * MX)];
  const R = rng(9), P = new Float32Array(N * 2);
  for (let i = 0; i < N;) { const x = (R() - 0.5) * 0.6, y = R(); if (ok(x, y)) { P[i * 2] = x; P[i * 2 + 1] = y; i++; } }
  const SUB = 5;
  for (let fr = 0; fr <= DUR * FPS; fr++) {
    const hop = new Float32Array(N);
    FR.push(P.slice()); HOP.push(hop);
    for (let s = 0; s < SUB; s++) {
      const t = (fr + s / SUB) / FPS;
      for (let n = 0; n < NOTE.length; n++) {
        const d = drive(t, n); if (d <= 0) continue;
        const f = F[n];
        for (let i = 0; i < N; i++) {
          const x = P[i * 2], y = P[i * 2 + 1], a = at(f, x, y);
          const gx = at(f, x + 0.006, y) - at(f, x - 0.006, y), gy = at(f, x, y + 0.006) - at(f, x, y - 0.006), gl = Math.hypot(gx, gy) || 1;
          const amp = d * clamp((a - 0.04) * 3.2);
          const jump = d * 0.0013 + 0.0102 * Math.pow(amp, 0.9), pull = 0.0032 * amp;   // 节线里还有一点抖动，砂才铺得匀
          const nx = x + (R() - 0.5) * 2 * jump - (gx / gl) * pull, ny = y + (R() - 0.5) * 2 * jump - (gy / gl) * pull;
          if (ok(nx, ny)) { P[i * 2] = nx; P[i * 2 + 1] = ny; }
          hop[i] = Math.max(hop[i], amp * (hash(i, fr) * 0.9 + 0.1));
        }
      }
    }
  }
}

const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc, T, amp; uniform sampler2D SDF; uniform sampler3D N; out vec4 o;
const vec3 L = normalize(vec3(-.55,.74,-.38));
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float nz(vec3 p){ return textureLod(N, p, 0.).r; }
float sdf(vec2 p){ vec2 u = vec2((p.x+.5)/1., (.5-p.y+.25)/1.5); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return .3; return textureLod(SDF, u, 0.).r; }   // p = (x, z)
vec3 walnut(vec2 p){
  float w = nz(vec3(p*.45, .3)), w2 = nz(vec3(p*vec2(.8,3.), .7));
  float g = p.y*9. + 2.2*w + .5*w2; float ring = pow(abs(sin(g*3.14159)), 6.);
  vec3 c = mix(lin(vec3(.50,.29,.15)), lin(vec3(.33,.17,.09)), ring*.8 + .4*smoothstep(.4,.75,w));
  c *= .82 + .36*nz(vec3(p*vec2(1.6,22.), .1));
  return c;
}
vec3 spruce(vec2 p){
  float w = nz(vec3(p*.7, .55));
  float g = p.x*43. + 1.6*w + .25*nz(vec3(p*vec2(9.,1.2), .2));
  float line = smoothstep(.72,.97, abs(sin(g*3.14159)));
  vec3 c = mix(lin(vec3(.95,.80,.55)), lin(vec3(.76,.53,.28)), line*.75);
  c *= .93 + .14*nz(vec3(p*vec2(40.,3.), .8));
  c *= 1. + .05*sin(p.y*90. + 6.*w)*smoothstep(.3,.7,nz(vec3(p*2., .9)));
  return c;
}
void main(){
  vec2 u = (gl_FragCoord.xy*2.-R)/R.y; vec3 rd = normalize(cX*u.x+cY*u.y+cZ*foc), ro = cP;
  vec3 sun = vec3(1.45,1.30,1.05), sky = vec3(.46,.50,.60);
  float tT = (${HP + TH}-ro.y)/rd.y; vec3 p = ro+rd*tT; float d = sdf(p.xz);
  float tB = (${HP}-ro.y)/rd.y; vec3 pb = ro+rd*tB; float db = sdf(pb.xz);
  vec3 col;
  float tF = -ro.y/rd.y; vec3 f = ro+rd*tF;
  // 台面
  { vec3 alb = walnut(f.xz*1.6);
    vec3 q = f + L*(${HP + TH * 0.5}/L.y); float ds = sdf(q.xz); float sh = smoothstep(-.015,.03, ds);
    float ao = 1. - .35*exp(-max(sdf(f.xz),0.)/.06);
    col = alb*(sun*max(L.y,0.)*mix(.18,1.,sh) + sky*.62*ao);
    float win = exp(-dot((f.xz-vec2(-.9,-.5))/vec2(1.0,.6),(f.xz-vec2(-.9,-.5))/vec2(1.0,.6)));
    col *= 1. + .55*win*sh; col += vec3(.035,.028,.02)*win;
  }
  if(db<0. && d>=0.){ col = spruce(pb.xz)*.55*(sky*.8 + sun*.25); }                       // 侧面
  if(d<0.){
    float e=.004; vec2 g = vec2(sdf(p.xz+vec2(e,0))-sdf(p.xz-vec2(e,0)), sdf(p.xz+vec2(0,e))-sdf(p.xz-vec2(0,e)))/(2.*e);
    float arch = 1. - smoothstep(.0,.13,-d);
    float lip = smoothstep(.014,.0,-d);
    vec3 n = normalize(vec3(g.x*(arch*.30 + lip*.55), 1., g.y*(arch*.30 + lip*.55)));
    vec3 alb = spruce(p.xz);
    // 镶线：离边一点的两道黑线夹一道浅线
    float pf = smoothstep(.0026,.0012, abs(-d-.019)) + smoothstep(.0026,.0012, abs(-d-.027));
    alb = mix(alb, lin(vec3(.12,.07,.05)), pf);
    col = alb*(sun*max(dot(n,L),0.)*.92 + sky*(.55+.2*n.z));
    vec3 r = reflect(rd,n); col += vec3(.20,.18,.14)*pow(max(dot(r,L),0.),22.);
    float win = exp(-dot((p.xz-vec2(-.35,-.25))/vec2(.5,.45),(p.xz-vec2(-.35,-.25))/vec2(.5,.45))); col *= 1.+.16*win;
  }
  o = vec4(col,1.);
}`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float T; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/R; vec2 e=.5/R; vec3 c=vec3(0);
  for(int i=0;i<2;i++) for(int j=0;j<2;j++){ vec3 s=textureLod(A,u+e*(vec2(i,j)-.5),0.).rgb; s = mix(s, .80+.20*(1.-exp(-(s-.80)/.3)), step(.80,s)); c+=s*.25; }
  c*=1.-.14*dot(u-.5,u-.5);
  c=pow(max(c,0.),vec3(1./2.2)); o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.008,1.); }`;

// 琴形的有向距离贴图：x ∈ [-.5,.5]，z ∈ [-.75,.75]
function sdfTexture() {
  const w = 400, h = 600, data = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + 0.5) / w - 0.5, v = -0.25 + ((j + 0.5) / h) * 1.5;   // v 与面板坐标一致
    let d = 9, c = false;
    for (let a = 0, b = OUTLINE.length - 1; a < OUTLINE.length; b = a++) {
      const [px, py] = OUTLINE[a], [qx, qy] = OUTLINE[b], ex = qx - px, ey = qy - py, k = clamp(((x - px) * ex + (v - py) * ey) / (ex * ex + ey * ey || 1));
      d = Math.min(d, Math.hypot(x - px - ex * k, v - py - ey * k));
      if (py > v !== qy > v && x < (ex * (v - py)) / ey + px) c = !c;
    }
    data[(j * w + i) * 4] = c ? -d : d;
  }
  return { w, h, data };
}

let G, P, PO, hdr, sdfT, noiseT, cam;
const project = (q) => {
  const v = q.map((x, i) => x - cam.cP[i]), d = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], z = d(cam.cZ);
  return [W / 2 + (d(cam.cX) / z) * cam.foc * H / 2, H / 2 - (d(cam.cY) / z) * cam.foc * H / 2, z];
};
const poly = (ctx, pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = project(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
const disc = (cx, cz, r, y, n = 40) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 6.2832), y, cz + r * Math.sin((i / n) * 6.2832)]);

// 台面上的东西：刨花、小刨子、凿子、一碟备用的黑砂
function props(ctx) {
  ctx.save();
  const shadow = (cx, cz, rx, rz) => { const [x, y] = project([cx, 0, cz]), [x2] = project([cx + rx, 0, cz]), [, y3] = project([cx, 0, cz + rz]); ctx.filter = 'blur(9px)'; ctx.fillStyle = 'rgba(30,12,4,0.45)'; ctx.beginPath(); ctx.ellipse(x + 14, y + 10, Math.abs(x2 - x), Math.abs(y3 - y), 0, 0, 7); ctx.fill(); ctx.filter = 'none'; };
  // 刨花：卷成几圈的薄木片
  const curl = (cx, cz, r, rot, turns, tail) => {
    shadow(cx, cz, r * 1.25, r * 0.95);
    const M = Math.round(turns * 30), a1 = turns * 6.2832;
    const pt = (i, inner) => { const u = i / M, a = u * a1 + rot, rr = r * (0.30 + 0.70 * u) - (inner ? r * 0.17 : 0), y = 0.006 + 0.075 * (1 - u) * (inner ? 0.8 : 1); return [cx + rr * Math.cos(a), y, cz + rr * Math.sin(a) * 0.9]; };
    for (let i = 0; i < M; i++) { const a = (i / M) * a1 + rot, k = 0.5 + 0.5 * Math.cos(a - 3.9); poly(ctx, [pt(i, true), pt(i, false), pt(i + 1.2, false), pt(i + 1.2, true)], `rgb(${176 + 76 * k},${126 + 86 * k},${70 + 78 * k})`); }
    const e = pt(M, false), a = a1 + rot, dx = -Math.sin(a) * tail, dz = Math.cos(a) * tail * 0.9;
    poly(ctx, [pt(M, true), e, [e[0] + dx, 0.004, e[2] + dz], [e[0] + dx - r * 0.2 * Math.cos(a), 0.004, e[2] + dz - r * 0.2 * Math.sin(a)]], '#f3d6a6');
  };
  curl(-0.66, 0.30, 0.072, 0.5, 2.3, 0.10); curl(-0.84, 0.12, 0.048, 2.4, 2.0, 0.06); curl(-0.50, 0.36, 0.040, 4.2, 1.7, 0.08); curl(0.68, 0.42, 0.058, 1.3, 2.2, 0.08); curl(-0.99, 0.02, 0.034, 3.3, 2.4, 0.04);
  // 小刨子
  const box = (x0, x1, z0, z1, y0, y1, top, front, side) => { poly(ctx, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], front); poly(ctx, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], side); poly(ctx, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top); };
  shadow(-0.74, -0.24, 0.2, 0.09);
  box(-0.90, -0.56, -0.31, -0.19, 0, 0.022, '#d9b45c', '#a8812f', '#8a6823');
  box(-0.89, -0.57, -0.30, -0.20, 0.022, 0.085, '#b06a34', '#7f4520', '#66361a');
  box(-0.74, -0.70, -0.285, -0.215, 0.085, 0.175, '#c9ced4', '#8d949c', '#6d737b');
  box(-0.88, -0.83, -0.28, -0.22, 0.085, 0.135, '#c57c42', '#8d5128', '#70401f');
  poly(ctx, [[-0.70, 0.086, -0.285], [-0.672, 0.086, -0.285], [-0.672, 0.086, -0.215], [-0.70, 0.086, -0.215]], '#2a140a'); poly(ctx, [[-0.57, 0.052, -0.198], [-0.89, 0.052, -0.198], [-0.89, 0.058, -0.198], [-0.57, 0.058, -0.198]], 'rgba(255,215,170,0.5)');
  // 圆凿
  shadow(0.80, 0.02, 0.05, 0.26);
  const tool = (a, b, w, col) => { const [x1, y1] = project(a), [x2, y2] = project(b); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  tool([0.74, 0.02, 0.30], [0.81, 0.02, 0.06], 40, '#8d4a22'); tool([0.737, 0.035, 0.29], [0.807, 0.035, 0.07], 13, '#c27a41'); tool([0.81, 0.02, 0.06], [0.82, 0.02, 0.02], 34, '#d9b45c'); tool([0.82, 0.02, 0.02], [0.875, 0.01, -0.20], 15, '#9aa2ab'); tool([0.818, 0.025, 0.02], [0.872, 0.015, -0.20], 5, '#eef2f6');
  // 黑砂碟
  shadow(0.78, -0.34, 0.17, 0.13);
  poly(ctx, disc(0.76, -0.36, 0.14, 0.0), '#cfc8bb'); poly(ctx, disc(0.76, -0.36, 0.145, 0.04), '#f4efe4'); poly(ctx, disc(0.76, -0.36, 0.122, 0.042), '#d8d1c2'); poly(ctx, disc(0.765, -0.355, 0.085, 0.05), '#1b1716');
  const R = rng(3); ctx.fillStyle = '#4a4340'; for (let i = 0; i < 240; i++) { const a = R() * 7, r = Math.sqrt(R()) * 0.082; const [x, y] = project([0.765 + r * Math.cos(a), 0.052, -0.355 + r * Math.sin(a)]); ctx.fillRect(x, y, 3, 2); }
  ctx.restore();
}
function sand(ctx, f) {
  const p = FR[f], hop = HOP[f], y = HP + TH;
  const sx = new Float32Array(N), sy = new Float32Array(N);
  ctx.fillStyle = 'rgba(70,40,15,0.30)';
  for (let i = 0; i < N; i++) { const h = hop[i] * 0.022 * (0.3 + hash(i, f + 7)); const s = project(world(p[i * 2], p[i * 2 + 1], y + h)); sx[i] = s[0]; sy[i] = s[1]; const q = h > 0.001 ? project(world(p[i * 2] + h * 0.7, p[i * 2 + 1] - h * 0.5, y)) : s; ctx.fillRect(q[0] + 0.8, q[1] + 0.6, 3.6, 2.8); }
  ctx.fillStyle = '#171312';
  for (let i = 0; i < N; i++) { const r = 1.5 + hash(i, 1) * 1.1; ctx.fillRect(sx[i] - r, sy[i] - r * 0.85, r * 2, r * 1.7); }
  ctx.fillStyle = 'rgba(205,190,175,0.75)';
  for (let i = 0; i < N; i += 7) ctx.fillRect(sx[i] - 1.2, sy[i] - 1.4, 1.5, 1.2);
}
// 琴弓：贴着右侧腰边，几乎竖着拉；一直伸出画外
function bow(ctx, t) {
  const C = [0.150, HP + TH * 0.5, 0.5 - 0.545];
  const dir = ((v) => { const l = Math.hypot(...v); return v.map((x) => x / l); })([0.50, 0.72, -0.48]);
  // 沿弓身走了多远：第一弓往下送，第二弓往上提
  const s = keys(t, [[0, 0.30], [0.45, 0.14, ease.glide], [0.7, 0.14], [2.95, -0.24, ease.move], [3.3, -0.24], [5.55, 0.16, ease.move], [6.0, 0.24, ease.glide]]);
  const away = 0.09 * (1 - seg(t, 0.3, 0.7, ease.move)) + 0.05 * (seg(t, 2.95, 3.1) - seg(t, 3.15, 3.35)) + 0.11 * seg(t, 5.55, 5.95, ease.move);
  const shake = (drive(t, 0) + drive(t, 1)) * 0.0022 * Math.sin(t * 190);
  const at = (u, off = 0) => [C[0] + dir[0] * (u + s) + away + off + shake, C[1] + dir[1] * (u + s), C[2] + dir[2] * (u + s)];
  const line = (a, b, w, col) => { const [x1, y1] = project(a), [x2, y2] = project(b); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round';
  const plate = new Path2D(); OUTLINE.forEach(([x, v], i) => { const [px, py] = project(world(x, v)); i ? plate.lineTo(px, py) : plate.moveTo(px, py); }); plate.closePath();
  const outside = new Path2D(); outside.rect(0, 0, W, H); outside.addPath(plate);
  const stick = (u) => at(u, 0.075 - 0.030 * Math.sin(Math.PI * clamp((u + 0.36) / 1.55)));
  const body = (u0, u1) => { // u0..u1 这一段的弓毛和弓杆
    line(at(u0), at(u1), 9, '#e9dfc8'); line(at(u0, -0.001), at(u1, -0.001), 3, '#fffaf0');
    for (const [w, col, dx] of [[17, '#4a1c10', 0], [10, '#8a3a1c', -0.002], [3, '#d98a55', -0.005]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = stick(u0 + (i / 40) * (u1 - u0)); q[0] += dx; const [x, y] = project(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  };
  // 弓在台面上的影子（落在琴板外的部分）
  const sh = (u) => { const q = at(u), k = q[1] / 0.74; return [q[0] + 0.55 * k, 0, q[2] + 0.38 * k]; };
  ctx.save(); ctx.clip(outside, 'evenodd'); ctx.filter = 'blur(7px)'; line(sh(-0.34), sh(0.9), 9, 'rgba(30,12,4,0.35)'); ctx.restore();
  // 琴板以下（沿弓身 u+s<0）的那段：只画在琴板轮廓外面
  const split = clamp(-s, -0.36, 1.3);
  ctx.save(); ctx.clip(outside, 'evenodd'); body(-0.36, split); line(at(-0.36), stick(-0.36), 17, '#efe6d4'); line(at(-0.37, 0.004), stick(-0.37), 8, '#2a1a14'); ctx.restore();
  body(split, 1.3);
  line(at(0.86), stick(0.86), 30, '#241411'); line(at(0.88, 0.02), at(0.98, 0.02), 24, '#241411'); const [px, py] = project(at(0.91, 0.03)); ctx.fillStyle = '#e8f2f4'; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill();
  ctx.restore();
}
function card(ctx, t) {
  const second = t >= 3.3, on = second ? drive(t, 1) : drive(t, 0);
  ctx.save(); ctx.translate(228, 950); ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(20,8,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = 9; ctx.shadowOffsetY = 9;
  ctx.fillStyle = '#fbf4e4'; ctx.beginPath(); ctx.roundRect(-140, -58, 280, 116, 12); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#c9a457'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-128, -46, 256, 92, 8); ctx.stroke();
  ctx.fillStyle = '#3a2416'; ctx.font = '600 58px "Segoe UI", "Microsoft YaHei"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(NOTE[second ? 1 : 0][3], 18, 3);
  // 左边三道声波，拉弓时才亮
  ctx.strokeStyle = `rgba(190,100,30,${0.25 + 0.75 * on})`; ctx.lineWidth = 4.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-112, 2, 9 + i * 10, -0.8, 0.8); ctx.stroke(); }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '琴台', from: 0, to: DUR, what: '弓在面板腰边拉两个音，黑砂聚成两幅节线图', view: '俯看主角', hero: '小提琴面板和黑砂节线，占画面高九成', cam: '慢推', why: '一个机位比较两幅图' }],
  events: [{ t: 0.7, what: '第一弓' }, { t: 3.35, what: '第二弓' }],
  audio: { cues: [{ t: 0, file: 'assets/bow.wav', gain: 1 }] },
  async load() {
    G = gl(W, H); const g = G.g; P = G.program(SCENE); PO = G.program(POST); hdr = G.target(W * 2, H * 2); noiseT = G.noise3(NOISE, 96);
    const s = sdfTexture(), tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, s.w, s.h, 0, g.RGBA, g.FLOAT, s.data);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    sdfT = { tex, kind: g.TEXTURE_2D };
    await simulate();
  },
  draw(ctx, t) {
    const push = seg(t, 0, 5.8, ease.glide);
    cam = lens([0.02, 2.14 - 0.10 * push, 1.20 - 0.06 * push], [0.02, 0.16, 0.035], 30);
    G.pass(P, hdr, { cP: cam.cP, cX: cam.cX, cY: cam.cY, cZ: cam.cZ, foc: cam.foc, T: t, amp: drive(t, 0) + drive(t, 1), SDF: sdfT, N: noiseT });
    G.pass(PO, null, { A: hdr, T: t });
    ctx.drawImage(G.canvas, 0, 0);
    props(ctx);
    sand(ctx, Math.min(FR.length - 1, Math.round(t * FPS)));
    bow(ctx, t);
    card(ctx, t);
  },
};
