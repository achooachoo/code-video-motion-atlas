// 190 藤蔓卷须寻支与缠绕：嫩须在空中画圈找东西，碰到铁栏杆就缠上去，再把中段拧成弹簧，将藤拉过来。
import { keys, ease, seg } from '/kit/lib.js';
import { tracer, norm, orbit, add, sub, mul, cross, mix } from './rt.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5, Q = { passes: 28, spp: 5 };
const RX = 0.55, ROD = 0.062, CR = ROD + 0.022, YC = 0.92, HIT = 1.85;
const NA = 112, NB = 64, NP = NA + NB, NV = 17, NV2 = 13, NQ = NP + NV + NV2;
const v = (a) => `vec3(${a.map((x) => x.toFixed(4)).join(',')})`;

// ── 不动的东西：主藤、铁花 ──
const bez = (p, u) => { let q = p; while (q.length > 1) q = q.slice(1).map((b, i) => mix(q[i], b, u)); return q[0]; };
const VINE = [[-1.95, -0.3, 0.05], [-1.8, 0.45, 0.2], [-0.9, 0.05, -0.05], [-0.95, 0.75, 0.04]];
const VINE2 = [[-0.95, 0.75, 0.04], [-1.0, 1.2, 0.1], [-1.45, 1.35, -0.05], [-1.3, 1.85, 0.0]];
function scroll(cx, cy, z, R, turns, dir, a0) {
  const n = Math.round(turns * 24), p = (i) => { const u = i / n, a = a0 + dir * u * turns * Math.PI * 2, r = R * (1 - 0.72 * u); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
  return Array.from({ length: n }, (_, i) => `capsule(ro,rd,${v(p(i))},${v(p(i + 1))},0.028,3,0.);`).join('\n');
}

const decl = `
uniform vec4 Q[${NQ}]; uniform vec3 uLo, uHi, uNode, uPull; uniform float uLeaf; uniform sampler2D D;
void leaf(vec3 ro, vec3 rd, vec3 base, vec3 up, vec3 side, float s){
  if(s<.01) return;
  vec3 n=normalize(cross(side,up)); float den=dot(rd,n); if(abs(den)<1e-4) return;
  float t=dot(base-ro,n)/den; if(t<.001||t>HT) return;
  vec3 p=ro+rd*t-base; float u=dot(p,side)/s+.5, w=dot(p,up)/s;
  if(u<0.||u>1.||w<0.||w>1.) return;
  if(textureLod(D,vec2(u,1.-w),0.).a<.5) return;
  // 叶子不是平的：沿中脉微微折起
  vec3 bent=normalize(n+side*(u<.5?.35:-.35)+up*(w-.5)*.4);
  hit(t,den<0.?bent:-bent,6,vec4(u,1.-w,0.,0.));
}
void ring(vec3 ro, vec3 rd, vec3 c, float Ro, float Ri, float h, int m){
  vec3 o=ro-c; float A=dot(rd.xz,rd.xz), B=dot(o.xz,rd.xz);
  for(int i=0;i<N(2);i++){ float r=i==0?Ro:Ri, C=dot(o.xz,o.xz)-r*r, k=B*B-A*C; if(k<0.) continue;
    for(int s=0;s<N(2);s++){ float t=(-B+(s==0?-1.:1.)*sqrt(k))/A; vec3 p=o+rd*t; if(t>.001&&t<HT&&p.y>0.&&p.y<h) hit(t,vec3(p.x,0.,p.z)/r*(i==0?1.:-1.),m,vec4(p,r)); } }
  float t=(h-o.y)/rd.y; vec3 p=o+rd*t; float r=length(p.xz); if(t>.001&&t<HT&&r<Ro&&r>Ri) hit(t,vec3(0,1,0),m,vec4(p,9.));
}`;

const L1 = (bx, by, bz, ax, ay, az, sx, sy, sz, s) => `leaf(ro,rd,vec3(${bx},${by},${bz})+uPull*${s[1].toFixed(2)},normalize(vec3(${ax},${ay},${az})),normalize(vec3(${sx},${sy},${sz})),${s[0]});`;
const scene = `
void scene(vec3 ro, vec3 rd){
  if(rd.z<0.){ float t=(-.55-ro.z)/rd.z; if(t<HT) hit(t,vec3(0,0,1),1,vec4(0)); }
  if(rd.y<0.){ float t=(-.95-ro.y)/rd.y; if(t<HT) hit(t,vec3(0,1,0),8,vec4(0)); }
  // 铁栏杆
  cyl(ro,rd,vec3(${RX},-1.,0),vec3(${RX},1.98,0),${ROD},3,0.);
  cyl(ro,rd,vec3(1.75,-1.,0),vec3(1.75,1.98,0),${ROD},3,0.);
  cyl(ro,rd,vec3(-2.55,-1.,0),vec3(-2.55,1.98,0),${ROD},3,0.);
  box(ro,rd,vec3(0,2.03,0),vec3(3.2,.055,.085),3,vec4(0));
  box(ro,rd,vec3(0,-.62,0),vec3(3.2,.045,.07),3,vec4(0));
  { float a0,b0; if(slab(ro,rd,vec3(.7,-.4,-.05),vec3(1.65,1.95,.05),a0,b0)){
  ${scroll(1.15, 1.45, 0, 0.42, 2.0, 1, -1.5708)}
  ${scroll(1.15, 0.2, 0, 0.42, 2.0, -1, 1.5708)}
  capsule(ro,rd,vec3(1.15,.6,0),vec3(1.15,1.05,0),.028,3,0.);
  } }
  sphere(ro,rd,vec3(${RX},2.16,0),.1,3,0.); sphere(ro,rd,vec3(1.75,2.16,0),.1,3,0.);
  // 花盆和主藤
  ring(ro,rd,vec3(-1.95,-.95,.05),.42,.35,.65,4);
  { float t=(-.36-ro.y)/rd.y; vec3 p=ro+rd*t; if(t>0.&&t<HT&&length(p.xz-vec2(-1.95,.05))<.36) hit(t,vec3(0,1,0),7,vec4(p,0.)); }
  { float a0,b0; if(slab(ro,rd,vec3(-2.1,-.4,-.25),vec3(-.7,1.95,.35),a0,b0)){
    for(int i=0;i<N(${NV - 1});i++) capsule(ro,rd,Q[${NP}+i].xyz,Q[${NP + 1}+i].xyz,Q[${NP + 1}+i].w,5,0.);
    for(int i=0;i<N(${NV2 - 1});i++) capsule(ro,rd,Q[${NP + NV}+i].xyz,Q[${NP + NV + 1}+i].xyz,Q[${NP + NV + 1}+i].w,5,0.);
  } }
  ${L1(-1.59, 0.17, 0.1, -0.85, 0.5, 0.1, 0.4, 0.75, 0.5, [0.62, 0.2])}
  ${L1(-1.28, 0.33, 0.02, 0.2, -0.55, 0.45, 0.95, 0.25, -0.1, [0.55, 0.25])}
  ${L1(-1.05, 1.22, 0.06, -0.8, 0.45, 0.25, 0.4, 0.85, -0.2, [0.56, 0.7])}
  ${L1(-1.33, 1.38, -0.04, 0.55, 0.75, 0.15, 0.8, -0.55, 0.25, [0.5, 0.55])}
  ${L1(-1.32, 1.82, 0.0, -0.25, 1.0, 0.1, 1.0, 0.25, 0.1, [0.34, 0.3])}
  leaf(ro,rd,uNode,normalize(vec3(-.15,-.8,.55)),normalize(vec3(1.,-.1,.15)),.52);
  leaf(ro,rd,uNode,normalize(vec3(-.55,.75,.35)),normalize(vec3(.78,.62,0.)),uLeaf);
  // 卷须
  { float a0,b0; if(slab(ro,rd,uLo,uHi,a0,b0)){
    for(int i=0;i<N(${NP - 1});i++){ if(Q[i+1].w<=0.) continue; capsule(ro,rd,Q[i].xyz,Q[i+1].xyz,Q[i+1].w,2,float(i)); }
    sphere(ro,rd,Q[${NA - 1}].xyz,Q[${NA - 1}].w,2,0.);
  } }
}`;

const material = `
Mat material(vec3 p){
  int m=HM; Mat r=mat0(vec3(.5));
  if(m==1){
    float g=smoothstep(.2,.8,fbm(p.xy*.9)), f=vn(p.xy*38.);
    r.alb=mix(vec3(.85,.73,.53),vec3(.89,.79,.59),g)*(.97+.05*f);
    HN=normalize(HN+vec3(fbm(p.xy*7.)-.5,fbm(p.xy*7.+9.)-.5,0.)*.55+vec3(vn(p.xy*60.)-.5,vn(p.xy*60.+3.)-.5,0.)*.16);
  } else if(m==2){ r.alb=mix(vec3(.3,.52,.035),vec3(.56,.74,.09),smoothstep(30.,110.,HU.w))*(.9+.2*vn3(p*60.)); r.trans=.35; r.spec=.04; r.rough=.14; r.emit=r.alb*.07; }
  else if(m==3){ r.alb=vec3(.012,.012,.014)*(.8+.6*vn3(p*25.)); r.spec=.07; r.rough=.07; }
  else if(m==4){ r.alb=vec3(.55,.19,.07)*(.85+.3*vn3(p*18.)); r.spec=.02; r.rough=.3; }
  else if(m==5){ r.alb=vec3(.14,.27,.025)*(.85+.3*vn3(p*30.)); r.trans=.15; r.spec=.02; r.rough=.2; }
  else if(m==6){ vec4 c=textureLod(D,HU.xy,0.); r.alb=c.rgb*c.rgb*(.92+.16*vn(HU.xy*90.)); r.trans=.55; r.spec=.035; r.rough=.16; r.emit=r.alb*.09; }
  else if(m==7){ r.alb=vec3(.06,.035,.018)*(.6+.8*vn(p.xz*30.)); }
  else if(m==8){ r.alb=vec3(.5,.26,.15)*(.85+.3*vn(p.xz*9.)); if(min(fract(p.x*1.4),fract(p.z*1.4))<.025) r.alb*=.6; }
  return r;
}`;

const env = `
vec3 env(vec3 d){
  vec3 c=mix(vec3(.66,.55,.42),vec3(.5,.66,.95),smoothstep(-.1,.6,d.y));
  if(d.x<0.) c+=vec3(.9,.66,.36)*pow(max(dot(d,normalize(vec3(-.8,.45,.1))),0.),6.);
  return c;
}`;

function leafCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  // 心形带尖的叶片，叶柄在底部
  const path = () => { g.beginPath(); g.moveTo(256, 448); g.bezierCurveTo(130, 500, 4, 390, 40, 270); g.bezierCurveTo(70, 165, 190, 130, 256, 8); g.bezierCurveTo(322, 130, 442, 165, 472, 270); g.bezierCurveTo(508, 390, 382, 500, 256, 448); g.closePath(); };
  const grd = g.createLinearGradient(0, 512, 0, 0); grd.addColorStop(0, '#6e9c2c'); grd.addColorStop(1, '#9ec53c');
  path(); g.fillStyle = grd; g.fill();
  g.save(); path(); g.clip(); g.strokeStyle = '#cfe07a'; g.lineCap = 'round';
  g.lineWidth = 13; g.beginPath(); g.moveTo(256, 512); g.quadraticCurveTo(262, 250, 256, 20); g.stroke();
  g.lineWidth = 6; for (const [y, x, yy] of [[440, 60, 330], [350, 40, 225], [265, 90, 160], [190, 170, 100]]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + s * (256 - x) * 0.5, y - 20, 256 + s * (256 - x), yy); g.stroke(); }
  g.restore();
  g.fillStyle = '#6e9c2c'; g.fillRect(248, 440, 16, 72);
  return c;
}

// ── 卷须在某一时刻的形状 ──
const TAU = Math.PI * 2;
function tendril(t) {
  const grow = keys(t, [[0, 0.5], [HIT, 1, ease.move]]);
  const pull = seg(t, 3.75, 4.85, ease.move);
  const d = [0.16 * pull, 0.025 * pull, 0];
  const node = add(VINE[3], d);
  const C = [RX - CR, YC, 0.004];
  // 碰到之前：末梢在空中画圈，越画越靠近栏杆
  const k = seg(t, 0.9, HIT, ease.linear), w = (t - HIT) * 5.6;
  const amp = (1 - k * k) * 0.46;
  const tipFree = [C[0] - (1 - ease.glide(k)) * 0.42 - amp * 0.18 * (1 - Math.cos(w)), C[1] + amp * Math.sin(w), C[2] + amp * (1 - Math.cos(w)) * 0.75];
  const tip = t < HIT ? mix(node, tipFree, grow) : C;
  const c1 = add(node, [0.42, 0.34, 0.04]), c2 = add(tip, t < HIT ? [-0.42, -0.14 - 0.2 * amp * Math.sin(w), 0.02] : [-0.4, -0.12, 0.03]);
  const base = (u) => bez([node, c1, c2, tip], u);
  const pts = [];
  // 缠住以后，中段拧成弹簧
  const coil = seg(t, 3.5, 4.7, ease.move);
  for (let i = 0; i < NA; i++) {
    const u = i / (NA - 1);
    let p = base(u);
    if (coil > 0) {
      const ax = norm(sub(base(Math.min(1, u + 0.02)), base(Math.max(0, u - 0.02))));
      const e1 = norm(cross(ax, [0, 0, 1])), e2 = cross(ax, e1);
      const win = seg(u, 0.14, 0.3) * (1 - seg(u, 0.74, 0.9));
      // 两头拧向相反，中间有一个换向点——真卷须就是这样
      const ph = TAU * 8 * (u < 0.52 ? u - 0.52 : 0.52 - u) * (0.4 + 0.6 * coil);
      p = add(p, add(mul(e1, Math.cos(ph) * 0.072 * coil * win), mul(e2, Math.sin(ph) * 0.072 * coil * win)));
    }
    pts.push([...p, 0.027 - 0.008 * u]);
  }
  // 末梢：碰到前是个小钩，碰到后沿栏杆一圈圈往上
  const turns = keys(t, [[HIT, 0], [2.25, 0.45, ease.arrive], [3.6, 2.6, ease.move], [DUR, 2.75]]);
  const hookR = 0.075, dirT = norm(sub(tip, c2)), n1 = norm(cross([0, 0, 1], dirT)), n2 = cross(dirT, n1);
  const catchUp = seg(t, HIT, HIT + 0.25, ease.glide), small = 1 - 0.45 * seg(t, HIT - 0.35, HIT, ease.glide);
  for (let i = 1; i <= NB; i++) {
    const u = i / NB, a = u * TAU * 1.05, r = hookR * small * (1 - 0.55 * u);
    const hook = add(tip, mul(add(mul(dirT, Math.sin(a) * r), mul(n1, (1 - Math.cos(a)) * r)), grow));
    const th = u * turns * TAU, wrap = [RX + Math.cos(Math.PI + th) * CR, C[1] + th / TAU * 0.135, Math.sin(Math.PI + th) * CR];
    pts.push([...(t < HIT ? hook : mix(hook, wrap, catchUp)), 0.019 - 0.008 * u]);
  }
  for (let i = 0; i < NV; i++) { const u = i / (NV - 1); pts.push([...add(bez(VINE, u), mul(d, u ** 1.5)), 0.045 - 0.013 * u]); }
  for (let i = 0; i < NV2; i++) { const u = i / (NV2 - 1); pts.push([...add(bez(VINE2, u), mul(d, 1 - 0.7 * u)), 0.032 - 0.02 * u]); }
  const data = new Float32Array(NQ * 4), lo = [9, 9, 9], hi = [-9, -9, -9];
  pts.forEach((p, i) => { data.set(p, i * 4); if (i < NP) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], p[c] - 0.04); hi[c] = Math.max(hi[c], p[c] + 0.04); } });
  Object.defineProperty(data, 'length', { value: 4 });   // 让底层一次把整组 vec4 传上去
  return { data, lo, hi, node, d };
}

const L = norm([-0.68, 0.52, 0.5]);
function state(t) {
  const T = tendril(t);
  const [h, yaw, pitch, tx, ty] = keys(t, [[0, [2.65, -0.24, 0.08, -0.3, 0.72]], [1.7, [1.85, -0.1, 0.08, 0.1, 0.9]], [2.45, [1.12, 0.16, 0.13, 0.4, 1.0]], [3.45, [1.12, 0.42, 0.17, 0.42, 1.06]], [4.9, [2.35, 0.12, 0.08, -0.2, 0.84]], [DUR, [2.4, 0.08, 0.08, -0.22, 0.83]]]);
  const c = orbit([tx, ty, 0], yaw, pitch, h, 26);
  return { cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D, apert: 0.03, L, SUN: [3.3, 2.5, 1.55], sunR: 0.012, 'Q[0]': T.data, uLo: T.lo, uHi: T.hi, uNode: T.node, uPull: T.d, uLeaf: 0.12 + 0.24 * seg(t, 1.9, 4.6, ease.glide) };
}

let R, tex;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '寻支', from: 0, to: DUR, what: '卷须在空中画圈，碰到铁栏杆缠上两圈半，中段拧成弹簧把藤拉近', view: '主角', hero: '卷须和铁栏杆，占满画面高', cam: '推近再拉开', why: '接触那一下和缠绕要连着看' }],
  events: [{ t: HIT, what: '碰到栏杆' }, { t: 3.5, what: '中段拧成弹簧' }],
  audio: null,
  async load() { R = tracer(W, H, { decl, scene, material, env, far: '60.', shfar: '20.', fps: FPS }); tex = R.G.image(leafCanvas()); },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.72, vg: 0.35, con: 0.2 }, { D: tex }); },
};
