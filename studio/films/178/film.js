// 178 红青立体：打击笼里发球机朝你发球。铁网、发球机、球棒分三层深度；第三个球砸裂镜头。左眼亮度进红通道，右眼进青通道。
import { renderer } from './common.js';
import { seg, ease, keys, clamp, lerp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 4.4;
const FOC = 540 / Math.tan((34 * Math.PI) / 360), D = 6.0, BASE = 0.05;   // 零视差在发球机；远处约 +15 像素
const CY = 470, EYEY = 1.55;

// ── 三个球 ──
const MOUTH = [0, 1.32, -5.55];
const SHOTS = [
  { from: 0.3, dur: 0.64, to: [-0.95, 1.42, 0.2], arc: 0.12 },   // 擦着左耳过去
  { from: 1.3, dur: 0.64, to: [0.55, 1.12, 0.3], arc: 0.1 },     // 挥棒落空
  { from: 2.45, dur: 0.76, to: [-0.03, 1.56, -0.42], arc: 0.14 }, // 正中镜头
];
const HIT = SHOTS[2].from + SHOTS[2].dur;
function ballAt(i, t) {
  const s = SHOTS[i], u = (t - s.from) / s.dur;
  if (u < 0) return null;
  if (i === 2 && u >= 1) { const k = t - HIT; return [s.to[0] - k * 0.12, s.to[1] + 0.25 * k - 4.9 * k * k, s.to[2] - 0.75 * (1 - Math.exp(-k * 5)) / 2]; }
  if (u > 1.25) return null;
  const q = i === 2 ? u * (1.12 - 0.12 * u) : u;
  const p = [0, 1, 2].map((j) => lerp(MOUTH[j], s.to[j], q));
  p[1] += Math.sin(Math.min(q, 1) * Math.PI) * s.arc;
  return p;
}
// ── 球棒：绕握把挥出去 ──
const PIVOT = [0.62, 0.98, -2.35];
const unit = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
function batDir(t) {
  const k = [[0, [0.22, 0.94, 0.26]], [1.2, [0.22, 0.94, 0.26]], [1.58, [0.62, 0.74, 0.26], ease.move], [1.8, [-0.94, 0.16, -0.3], ease.glide], [2.0, [-0.6, 0.3, 0.74], ease.arrive], [2.35, [-0.6, 0.3, 0.74]], [2.9, [0.22, 0.94, 0.26], ease.move], [HIT, [0.22, 0.94, 0.26]], [HIT + 0.4, [0.55, 0.8, 0.22], ease.arrive]];
  return unit([0, 1, 2].map((j) => keys(t, k.map(([time, v, e]) => [time, v[j], e])) + (j === 0 ? Math.sin(t * 7.2) * 0.045 * (t < 1.2) : 0)));
}

const scene = {
  pre: `
#define STEPS 230
#define STEPK .82
#define FAR 40.
#define SHFAR 9.
#define SHK 40.
#define AOS .6
#define EPS .00045
#define SHOFF .008
uniform float T, eyeX, shiftX, spin; uniform vec2 sway; uniform vec4 bp[3]; uniform vec3 bat;
const vec3 SUN=vec3(.46,.8,.38), SUNC=vec3(2.35,2.28,2.15), SKYC=vec3(.46,.55,.72), GNDC=vec3(.36,.33,.29);
`,
  body: `
float wr(float u,float s){ return abs(mod(u+s*.5,s)-s*.5); }
vec2 net(vec3 p){
  vec2 r=vec2(1e9,0);
  // 后网、两侧网、顶网
  { float z=p.z+9.2; float d=min(length(vec2(wr(p.x,.26),z)),length(vec2(wr(p.y,.26),z)))-.0095; add(r,max(d,max(abs(p.x)-3.6,p.y-3.6)),3.); }
  { float x=abs(p.x)-3.6; float d=min(length(vec2(wr(p.z,.26),x)),length(vec2(wr(p.y,.26),x)))-.0095; add(r,max(d,max(p.y-3.6,max(-9.2-p.z,p.z-1.))),3.); }
  { float y=p.y-3.6; float d=min(length(vec2(wr(p.x,.52),y)),length(vec2(wr(p.z,.52),y)))-.01; add(r,max(d,max(abs(p.x)-3.6,max(-9.2-p.z,p.z+1.5))),3.); }
  vec3 q=vec3(abs(p.x)-3.6,p.y,mod(p.z+1.,2.7)-1.35); add(r,max(cyl(q-vec3(0,1.8,0),.055,1.8),max(-9.4-p.z,p.z-1.2)),4.);
  add(r,cap(vec3(abs(p.x),p.y,p.z),vec3(3.6,3.6,-9.2),vec3(3.6,3.6,1.),.05),4.);
  add(r,cap(vec3(abs(p.x),p.y,p.z),vec3(0,3.6,-9.2),vec3(3.6,3.6,-9.2),.05),4.);
  return r;
}
vec2 machine(vec3 p){
  vec2 r=vec2(1e9,0); vec3 q=p-vec3(0,0,-6.);
  for(int i=Z;i<3;i++){ float a=float(i)*2.0944+1.5708; vec3 f=vec3(cos(a)*.62,0,sin(a)*.52); add(r,cap(q,vec3(0,.78,0),f,.045),5.); add(r,cyl(q-f-vec3(0,.02,0),.09,.02),5.); }
  add(r,cap(q,vec3(0,.7,0),vec3(0,1.05,0),.07),5.);
  add(r,sdRBox(q-vec3(0,1.08,0),vec3(.3,.1,.26),.05),6.);
  // 两个对转的轮子夹着出球口
  for(int i=Z;i<2;i++){ float s=i==0?-1.:1.; vec3 w=q-vec3(s*.38,1.32,.05); w.yz=rot(.62)*w.yz; float rr=length(w.xz);
    float tire=length(vec2(rr-.25,w.y))-.085; add(r,tire,7.); add(r,max(rr-.2,abs(w.y)-.045)-.012,8.);
    add(r,cap(q,vec3(s*.3,1.1,0.),vec3(s*.37,1.29,.03),.045),5.); }
  add(r,max(abs(length(q.xy-vec2(0,1.32))-.1)-.018,abs(q.z+.12)-.3),6.);
  // 斜着的供球管和一筒球
  { vec3 a=vec3(0,1.44,-.38), b=vec3(0,2.02,-.74); add(r,abs(cap(q,a,b,.095))-.012,6.);
    add(r,max(abs(length((q-vec3(0,2.12,-.8)).xz)-.24+(2.12-q.y)*.45)-.012,abs(q.y-2.12)-.16),6.);
    for(int i=Z;i<5;i++){ float fi=float(i); add(r,sdSphere(q-vec3(sin(fi*2.4)*.13,2.2+.03*h1(fi),-.8+cos(fi*2.4)*.13),.085),9.); } }
  return r;
}
vec2 batAndHands(vec3 p){
  vec2 r=vec2(1e9,0); vec3 P=vec3(${PIVOT}); vec3 d=normalize(bat);
  add(r,cone(p,P-d*.06,P+d*.34,.021,.022),10.);
  add(r,cone(p,P+d*.34,P+d*.92,.022,.046),10.);
  add(r,sdSphere(p-P-d*.92,.045),10.); add(r,sdSphere(p-P+d*.07,.033),10.);
  vec3 side=normalize(cross(d,vec3(0,0,1)));
  for(int i=Z;i<2;i++){ vec3 c=P+d*(.04+float(i)*.11);
    add(r,cap(p,c+side*.03,c-side*.015,.052),11.);
    vec3 elbow=P+vec3(.34+float(i)*.05,-.52,.42-float(i)*.12);
    add(r,cone(p,c+side*.035,elbow,.045,.07),12.); }
  return r;
}
vec2 ball(vec3 p){
  vec2 r=vec2(1e9,0);
  for(int i=Z;i<3;i++) if(bp[i].w>.5) add(r,sdSphere(p-bp[i].xyz,.088),13.+float(i));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  if(abs(p.x)>3.2||p.y>3.2||p.z<-8.8){ vec2 n=net(p); if(n.x<r.x) r=n; } else r.x=min(r.x,min(min(3.4-abs(p.x),3.4-p.y),p.z+9.));
  { float bd=sdBox(p-vec3(0,1.3,-6.2),vec3(.85,1.3,.95)); if(bd<.2){ vec2 m=machine(p); if(m.x<r.x) r=m; } else r.x=min(r.x,bd); }
  { float bd=sdBox(p-vec3(.6,1.2,-2.2),vec3(1.15,1.2,1.15)); if(bd<.2){ vec2 m=batAndHands(p); if(m.x<r.x) r=m; } else r.x=min(r.x,bd); }
  { vec2 b=ball(p); if(b.x<r.x) r=b; }
  // 球筐和地上的球
  { vec3 q=p-vec3(-1.55,0,-4.2); float bk=max(abs(length(q.xz)-.3-q.y*.12)-.015,abs(q.y-.28)-.28); add(r,bk,6.);
    if(length(q-vec3(0,.5,0))<.7){ for(int i=Z;i<9;i++){ float fi=float(i); add(r,sdSphere(q-vec3(sin(fi*2.4)*.21*sqrt(fi/9.),.55+.05*h1(fi+3.),cos(fi*2.4)*.21*sqrt(fi/9.)),.085),9.); } } else r.x=min(r.x,length(q-vec3(0,.5,0))-.5); }
  { vec3 q=p; for(int i=Z;i<7;i++){ float fi=float(i); vec3 c=vec3(-3.+6.*h1(fi+31.),.085,-8.6+3.*h1(fi+57.)*h1(fi)); add(r,sdSphere(q-c,.085),9.); } }
  return r;
}
vec3 sky(vec3 rd){
  vec3 c=mix(vec3(.82,.86,.9),vec3(.3,.45,.75),clamp(rd.y*3.2,0.,1.));
  if(rd.y>.01){ vec2 u=rd.xz/(rd.y+.12); float cl=smoothstep(.45,.75,fbm(u*1.3+3.)); c=mix(c,vec3(1.05),cl*smoothstep(.01,.1,rd.y)); }
  // 网外的树、楼和灯塔
  float a=atan(rd.x,-rd.z);
  float tree=.03+.08*fbm(vec2(a*9.,1.))+.02*fbm(vec2(a*55.,4.));
  if(rd.y<tree) c=vec3(.05,.085,.06)*(.7+1.1*fbm(vec2(a*70.,rd.y*70.)));
  float bx=floor(a*9.); float bh=.03+.11*h2(vec2(bx,7.))*step(.55,h2(vec2(bx,2.)));
  if(rd.y<bh&&abs(fract(a*9.)-.5)<.36&&rd.y>tree-.03) { c=vec3(.42,.4,.38); if(fract(a*90.)<.5&&fract(rd.y*110.)<.5) c*=.45; }
  for(int i=0;i<2;i++){ float ta=i==0?-.36:.43; float x=a-ta;
    if(abs(x)<.0035&&rd.y<.27&&rd.y>0.) c=vec3(.16);
    if(abs(x)<.04&&abs(rd.y-.285)<.022){ c=vec3(.14); if(length(vec2(fract(x*75.)-.5,fract((rd.y-.263)*80.)-.5))<.3) c=vec3(1.6); } }
  return c;
}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(vec3(.6)),.6);
  if(id==1){ float g=fbm(p.xz*7.); s.al=lin(vec3(.62,.56,.47))*(.82+.36*g); s.rough=.85;
    if(length((p.xz-vec2(0,-5.9))*vec2(1,1.3))<1.5) s.al*=.72;
    vec2 h=p.xz-vec2(0,-1.55); if(abs(h.x)<.32&&h.y<.3&&h.y>-.3+abs(h.x)*.9) s.al=lin(vec3(.95));
    if(abs(abs(p.x)-1.1)<.05&&p.z>-2.6&&p.z<-.4) s.al=lin(vec3(.93));
    if(abs(p.z+5.0)<.04&&abs(p.x)<1.6) s.al=lin(vec3(.93)); }
  else if(id==3){ s.al=lin(vec3(.16,.17,.18)); s.rough=.5; }
  else if(id==4){ s.al=lin(vec3(.5,.52,.55)); s.metal=.5; s.rough=.35; }
  else if(id==5){ s.al=lin(vec3(.25,.26,.28)); s.metal=.4; s.rough=.35; }
  else if(id==6){ s.al=lin(vec3(.7,.72,.74)); s.metal=.3; s.rough=.3; }
  else if(id==7){ s.al=lin(vec3(.1)); s.rough=.55; }
  else if(id==8){ float sd=sign(p.x); vec2 w=vec2(p.x-sd*.37,p.z+5.95); float a=atan(w.y,w.x)+sd*spin; float rr=length(w);
    s.al=lin(vec3(.8))*( (abs(fract(a*.955+.5)-.5)<.17&&rr>.05&&rr<.18)?.12:1.); s.rough=.25; s.metal=.3; }
  else if(id==9||id>=13){ s.al=lin(vec3(.97,.96,.92)); s.rough=.45; vec3 q=n; if(id>=13){ float a=T*26.; q.yz=rot(a)*q.yz; }
    float seam=abs(q.y-.46*sin(2.*atan(q.z,q.x))); if(seam<.075) s.al=lin(vec3(.5,.06,.06)); }
  else if(id==10){ float g=fbm(vec2(p.y*30.,(p.x+p.z)*5.)); s.al=lin(mix(vec3(.6,.4,.2),vec3(.8,.6,.36),g)); s.rough=.22; vec3 d=normalize(bat); float u=dot(p-vec3(${PIVOT}),d); if(u<.27) s.al=lin(vec3(.12)); }
  else if(id==11){ s.al=lin(vec3(.9)); s.rough=.5; if(fract(dot(p,normalize(bat))*42.)<.14) s.al=lin(vec3(.6)); }
  else if(id==12){ s.al=lin(vec3(.2,.22,.3))*(.9+.2*vn3(p*40.)); s.rough=.75; }
  return s;
}
// 两台相机平行朝前，画面整体平移，让发球机落在屏幕平面上（没有垂直视差）
void camRay(vec2 px,out vec3 ro,out vec3 rd){
  ro=vec3(eyeX+sway.x,${EYEY}+sway.y,0); rd=normalize(vec3((px.x-960.-shiftX+sway.x*${FOC}/${D.toFixed(1)})/${FOC},(${CY}.-px.y)/${FOC},-1.));
}
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){ if(t<FAR) col=mix(col,vec3(.6,.66,.74),clamp((t-7.)*.02,0.,.25)); return col; }`,
};

let R, P, L, Rc, lx, rx;
function vars(eye) {
  return (t) => {
    const bp = new Float32Array(12);
    for (let i = 0; i < 3; i++) { const p = ballAt(i, t); if (p) bp.set([...p, 1], i * 4); }
    // 发一球，轮子就顿一下
    const spin = t * 21 - SHOTS.reduce((a, s) => a + 1.6 * ease.arrive(seg(t, s.from, s.from + 0.18)), 0);
    const jolt = t < HIT ? 0 : Math.exp(-(t - HIT) * 9) * 0.05;
    const sway = [Math.sin(t * 2.3) * 0.022 + Math.sin(t * 57) * jolt, Math.sin(t * 3.7) * 0.012 + Math.cos(t * 49) * jolt];
    return { sway, T: t, eyeX: (eye * BASE) / 2, shiftX: (eye * FOC * BASE) / 2 / D, spin, bat: batDir(t), arrays: { bp } };
  };
}

// 镜头裂了：裂纹在屏幕平面上，两眼一样
function crack(ctx, t) {
  if (t < HIT) return;
  const [bx, by, bz] = SHOTS[2].to, cx = 960 + (FOC * bx) / -bz, cy = CY - (FOC * (by - EYEY)) / -bz;
  const grow = ease.arrive(seg(t, HIT, HIT + 0.13));
  const rays = Array.from({ length: 17 }, (_, i) => {
    let a = (i / 17) * Math.PI * 2 + (hash(i, 2) - 0.5) * 0.3, x = cx, y = cy, r = 0;
    const pts = [[x, y]], len = (260 + hash(i, 3) * 900) * grow;
    for (let k = 0; r < len; k++) { const step = 34 + hash(i, k + 7) * 70; a += (hash(i, k + 31) - 0.5) * 0.34; r += step; x += Math.cos(a) * step; y += Math.sin(a) * step; pts.push([x, y]); }
    return pts;
  });
  const line = (pts, w, color) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'miter';
  const rings = [];
  for (const [ring, rad] of [[0, 62], [1, 138], [2, 250]]) for (let i = 0; i < 17; i++) {
    if (hash(i, ring + 61) < 0.22) continue;
    const at = (pts) => pts.find(([x, y]) => Math.hypot(x - cx, y - cy) >= rad * (0.85 + hash(i, ring + 5) * 0.3)) || pts[pts.length - 1];
    rings.push([at(rays[i]), at(rays[(i + 1) % 17])]);
  }
  for (const pts of [...rays, ...rings]) { ctx.translate(3, 3); line(pts, 4, 'rgba(0,0,0,.55)'); ctx.translate(-3, -3); line(pts, 2.6, 'rgba(255,255,255,.92)'); }
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90);
  g.addColorStop(0, `rgba(255,255,255,${0.85 * grow})`); g.addColorStop(0.5, `rgba(255,255,255,${0.25 * grow})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 90, 0, 7); ctx.fill();
  const flash = 1 - seg(t, HIT, HIT + 0.16); if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.75})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '打击笼', from: 0, to: DUR, what: '发球机发三球，第三球砸裂镜头', hero: '发球机、球和球棒', cam: '停', why: '立体像对需要稳定的机位才合得上' }],
  events: [{ t: SHOTS[0].from, what: '第一球' }, { t: 1.8, what: '挥棒落空' }, { t: HIT, what: '砸裂镜头' }],
  async load() {
    R = renderer(W, H); P = R.compile(scene);
    L = document.createElement('canvas'); Rc = document.createElement('canvas');
    for (const c of [L, Rc]) { c.width = W; c.height = H; }
    lx = L.getContext('2d'); rx = Rc.getContext('2d');
  },
  draw(ctx, t) {
    const opt = { samples: 16, shutter: 0.3, exposure: 0.95, vignette: 0.18, sat: 0, grain: 0.012 };
    for (const [c, eye, tint] of [[lx, -1, '#ff0000'], [rx, 1, '#00ffff']]) {
      c.globalCompositeOperation = 'source-over';
      R.shoot(c, t, P, vars(eye), opt);
      crack(c, t);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, W, H);
    }
    ctx.drawImage(L, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(Rc, 0, 0); ctx.globalCompositeOperation = 'source-over';
  },
};
