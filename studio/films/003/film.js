// 003 预备与冲出：发条铁皮小车一边上弦一边往后缩，憋住两三帧，猛地冲出去撞散积木塔。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 4.0;
const T_WIND = 0.35, T_LOW = 1.45, T_GO = 1.68, T_HIT = 2.18, T_STOP = 2.75, T_LAND = 3.02;
const X0 = -1.15, BACK = 0.55, XB = X0 - BACK, XH = 0.62, XE = 1.35;
const BS = 0.21, TX = 1.82;                       // 积木半边长、塔的位置
const G = 8.5;

const carX = (t) => {
  if (t < T_WIND) return X0;
  if (t < T_LOW) return lerp(X0, XB, ease.glide((t - T_WIND) / (T_LOW - T_WIND)));
  if (t < T_GO) return XB;
  if (t < T_HIT) return XB + (XH - XB) * ((t - T_GO) / (T_HIT - T_GO)) ** 2.2;
  const v = (2.2 * (XH - XB)) / (T_HIT - T_GO) * 0.55, k = v / (XE - XH), a = t - T_HIT;
  return XH + (XE - XH) * (1 - Math.exp(-k * a));
};
function car(t) {
  const wind = seg(t, T_WIND, T_LOW, ease.glide), rel = seg(t, T_GO, T_GO + 0.1, ease.arrive);
  const squat = wind * (1 - rel);
  const boost = t > T_GO ? Math.exp(-(t - T_GO) * 5) : 0;
  const tremble = t > T_LOW && t < T_GO ? 0.006 * Math.sin(t * 95) : 0;
  const hit = t > T_HIT ? Math.exp(-(t - T_HIT) * 6) * Math.sin((t - T_HIT) * 17) : 0;
  const land = t > T_LAND ? Math.exp(-(t - T_LAND) * 8) * Math.sin((t - T_LAND) * 24) : 0;
  const x = carX(t) + tremble;
  return {
    x, pitch: 0.17 * squat + 0.20 * boost * rel - 0.09 * hit, sink: 0.05 * squat + 0.035 * Math.max(0, land),
    wheel: -x / 0.25,
    key: t < T_LOW ? wind * 11 : t < T_GO ? 11 + 0.12 * Math.sin(t * 80) : 11 - (1 - Math.exp(-(t - T_GO) * 1.8)) * 19 + (t > 3.5 ? 0.5 * ease.arrive(clamp((t - 3.5) / 0.2)) : 0),
  };
}
// 积木：撞上之后每块走抛物线，落地弹一下，停稳时一定是平放的
const HOME = (i) => [TX + (i % 2 ? 0.02 : -0.015), BS + i * BS * 2.0, 0];
const FLY = [
  { v: [3.5, 1.5, -1.5], spin: -2, yaw: 0.5 },
  { v: [2.7, 2.4, 0.3], spin: -3, yaw: -0.9 },
  { v: [2.0, 2.3, -1.9], spin: -2, yaw: 1.2 },
  { v: [1.3, 1.9, 0.55], spin: 1, yaw: -0.6 },
  null,                                             // 最上面那块，算好了落到车顶
];
function block(i, t) {
  const h = HOME(i), yaw0 = (hash(i, 3) - 0.5) * 0.24;
  if (i === 4) {
    if (t < T_HIT) return { p: h, a: 0, y: yaw0 };
    const T = T_LAND - T_HIT, c = car(t), roof = [c.x - 0.22, 0.905 - c.sink + BS, 0.04];
    if (t >= T_LAND) { const a = t - T_LAND; return { p: [roof[0], roof[1] + Math.max(0, 0.16 * Math.sin(Math.min(a * 9, Math.PI))), 0], a: -Math.PI * 2 + 0.12 * Math.exp(-a * 7) * Math.sin(a * 21), y: 0.35 }; }
    const a = t - T_HIT, k = a / T, land = [carX(T_LAND) - 0.22, 0.905 + BS, 0.04];
    const vy = (land[1] - h[1] + 0.5 * G * T * T) / T;
    return { p: [lerp(h[0], land[0], k), h[1] + vy * a - 0.5 * G * a * a, lerp(0, 0.04, k)], a: -Math.PI * 2 * ease.glide(k), y: lerp(yaw0, 0.35, k) };
  }
  const F = FLY[i], start = T_HIT + (i ? 0.012 * i : 0);
  if (t < start) return { p: h, a: 0, y: yaw0 };
  const a = t - start;
  const t1 = (F.v[1] + Math.sqrt(F.v[1] ** 2 + 2 * G * (h[1] - BS))) / G;
  if (a < t1) return { p: [h[0] + F.v[0] * a, h[1] + F.v[1] * a - 0.5 * G * a * a, h[2] + F.v[2] * a], a: F.spin * Math.PI / 2 * (a / t1), y: yaw0 + F.yaw * a / t1 };
  const b = a - t1, up = 0.3 * G * t1 - 0.3 * F.v[1], t2 = (2 * Math.max(0.3, up)) / G, x1 = h[0] + F.v[0] * t1, z1 = h[2] + F.v[2] * t1;
  const slide = (u) => (1 - Math.exp(-3.5 * u)) / 3.5, q = slide(b);
  const hop = b < t2 ? Math.max(0.3, up) * b - 0.5 * G * b * b : 0;
  return { p: [x1 + F.v[0] * 0.5 * q, BS + hop, z1 + F.v[2] * 0.5 * q], a: F.spin * Math.PI / 2 + (b < t2 ? 0.25 * Math.sin((b / t2) * Math.PI) * Math.sign(F.spin) : 0), y: yaw0 + F.yaw * (1 + 0.3 * slide(b) * 3.5) };
}

const scene = `
const float BS=.21;
vec3 carL(vec3 p){ vec4 A=U[0]; vec3 q=p-vec3(A.x,0.,0.); q.xz=rot(.20)*q.xz; q.y+=A.z; vec3 piv=vec3(-.45,.25,0.); vec3 r=q-piv; r.xy=rot(-A.y)*r.xy; return r+piv; }
float wheelD(vec3 p){ vec4 A=U[0]; vec3 q=p-vec3(A.x,0.,0.); q.xz=rot(.20)*q.xz; vec3 w=vec3(abs(q.x)-.52,q.y-.25,abs(q.z)-.42);
  float tire=length(vec2(length(w.xy)-.180,w.z))-.072; return min(tire, max(length(w.xy)-.15,abs(w.z-.01)-.055)-.012); }
float keyD(vec3 q){ vec3 k=q-vec3(-.90,.50,0.); float shaft=sdCap(k,vec3(.06,0,0),vec3(-.14,0,0),.028); vec3 r=k-vec3(-.19,0,0); r.yz=rot(U[0].w)*r.yz;
  float loop_=length(vec2(length(vec2(abs(r.y)-.13,r.z*1.15))-.085,r.x))-.028; return min(shaft,loop_); }
vec2 carD(vec3 p){ vec3 q=carL(p);
  float body=sdB(q-vec3(0.,.40,0.),vec3(.86,.165,.355),.14);
  body=smin(body,sdE(q-vec3(.50,.47,0.),vec3(.42,.17,.34)),.10);
  float cab=sdB(q-vec3(-.22,.66,0.),vec3(.40,.24,.31),.19);
  body=smin(body,cab,.06);
  vec3 w=vec3(abs(q.x)-.52,q.y-.25,abs(q.z)-.37);
  float arch=max(length(w.xy)-.285,abs(w.z)-.12); body=max(body,-(length(w.xy)-.265));
  float fender=max(max(abs(length(w.xy)-.285)-.028, abs(w.z-.035)-.10),-(q.y-.27));
  vec2 m=vec2(body,1.);
  m=U2(m,vec2(fender,2.));
  m=U2(m,vec2(sdCap(vec3(q.x,q.y,q.z),vec3(.90,.31,-.26),vec3(.90,.31,.26),.040),3.));
  m=U2(m,vec2(sdCap(vec3(q.x,q.y,q.z),vec3(-.90,.31,-.26),vec3(-.90,.31,.26),.040),3.));
  m=U2(m,vec2(length(vec3(q.x-.86,q.y-.46,abs(q.z)-.19))-.072,4.));
  m=U2(m,vec2(keyD(q),5.));
  return m; }
vec3 blkL(vec3 p,int i){ vec4 A=U[1+i*2], B=U[2+i*2]; vec3 q=p-A.xyz; q.xz=rot(B.x)*q.xz; q.xy=rot(-A.w)*q.xy; return q; }
vec2 map(vec3 p){
  vec2 m=vec2(p.y,20.);
  m=U2(m,vec2(max(p.z+2.6, -(max(abs(p.x-2.55)-1.15,abs(p.y-1.62)-1.02))),21.));
  m=U2(m,vec2(sdB(p-vec3(0.,.09,-2.56),vec3(9.,.09,.04),.02),22.));
  // 窗框
  vec3 w=p-vec3(2.55,1.62,-2.66); float fr=max(sdB(w,vec3(1.22,1.09,.09),.03), -sdB(w,vec3(1.10,.97,.3),0.));
  fr=min(fr,sdB(w,vec3(.04,.97,.05),.015)); fr=min(fr,sdB(w,vec3(1.1,.04,.05),.015)); fr=min(fr,sdB(w-vec3(0,-1.1,.12),vec3(1.35,.05,.2),.02)); m=U2(m,vec2(fr,22.));
  m=U2(m,vec2(p.z+5.5,23.));
  // 远处：一盆叶子、一只皮球
  vec3 pl=p-vec3(-3.0,0.,-1.9); m=U2(m,vec2(sdCyl(pl-vec3(0,.3,0),.34,.3,.06),24.));
  float leaf=length(pl-vec3(0,1.1,0))-.75; if(leaf<.3){ leaf=1e3; for(int i=0;i<14;i++){ float f=float(i); float a=f*2.4; vec3 c=vec3(cos(a)*.30,.72+f*.062,sin(a)*.26); vec3 r=pl-c; r.xz=rot(a)*r.xz; r.xy=rot(.5)*r.xy; leaf=min(leaf,sdE(r,vec3(.30,.035,.14))); } leaf=min(leaf,sdCap(pl,vec3(0,.5,0),vec3(0,1.45,0),.025)); }
  m=U2(m,vec2(leaf,25.));
  m=U2(m,vec2(length(p-vec3(-1.6,.34,-1.95))-.34,26.));
  float bc=length(p-vec3(U[0].x,.55,0.))-1.5;
  if(bc<.3){ m=U2(m,carD(p)); m=U2(m,vec2(wheelD(p),6.)); } else m.x=min(m.x,bc);
  for(int i=0;i<5;i++){ float b=length(p-U[1+i*2].xyz)-BS*1.75; if(b<.3){ float d=sdB(blkL(p,i),vec3(BS),.035); if(d<m.x) m=vec2(d,10.+float(i)); } else m.x=min(m.x,b); }
  return m; }

vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.36,.22,.12),vec3(.55,.66,.76),smoothstep(-.3,.25,rd.y));
  c=mix(c,vec3(.95,.95,.98),smoothstep(.35,.9,rd.y));
  float win=smoothstep(.84-rough*.25,.95,dot(rd,normalize(vec3(.55,.25,-.8))));
  float wl=smoothstep(.90-rough*.2,.97,dot(rd,normalize(vec3(-.5,.6,.6))));
  c+=vec3(3.4,3.1,2.6)*win+vec3(1.5,1.55,1.7)*wl;
  return c; }
float sunPatch(vec3 p){                       // 阳光从右后窗户照进来：沿光线反推回窗户那个平面
  vec3 L=normalize(vec3(.42,.55,-.72)); float t=(-2.66-p.z)/L.z; if(t<0.) return 0.; vec3 h=p+L*t;
  vec2 q=vec2(h.x-2.55,h.y-1.62); float s=.02+.012*t;
  float a=smoothstep(s,-s,abs(q.x)-1.08)*smoothstep(s,-s,abs(q.y)-.95);
  return a*smoothstep(.04-s,.04+s,abs(q.x))*smoothstep(.04-s,.04+s,abs(q.y)); }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id<1.5){ vec3 q=carL(p); float stripe=smoothstep(.085,.075,abs(q.z))*step(.45,q.y);
    float win=0.; if(q.y>.64&&q.y<.84&&q.x>-.55&&q.x<.14){ win=1.; if(abs(q.x+.20)<.025) win=0.; }
    Mat m=M(vec3(.72,.035,.018),.16); m.f0=.055;
    if(win>.5&&(abs(n.z)>.55||n.x>.5)){ m=M(vec3(.035,.07,.10),.03); m.f0=.12; return m; }
    m.alb=mix(m.alb,vec3(.93,.87,.72),stripe);
    float roundel=length(vec2(q.x-.14,q.y-.42))-.145; if(abs(n.z)>.6) m.alb=mix(m.alb,vec3(.93,.87,.72),smoothstep(.008,-.008,roundel));
    if(abs(n.z)>.6){ vec2 s=vec2(q.x-.14,q.y-.42); float bar=max(abs(s.x+.000*s.y)-.022,abs(s.y)-.085); bar=min(bar,max(abs(s.y-.07-.35*s.x)-.018,abs(s.x+.035)-.05)); m.alb=mix(m.alb,vec3(.05),smoothstep(.006,-.006,bar)); }
    return m; }
  if(id<2.5){ Mat m=M(vec3(.62,.028,.015),.18); m.f0=.055; return m; }
  if(id<3.5){ Mat m=M(vec3(.80,.80,.82),.14); m.metal=1.; return m; }
  if(id<4.5){ Mat m=M(vec3(1.,.90,.55),.05); m.f0=.2; m.emit=vec3(.35,.28,.12); return m; }
  if(id<5.5){ Mat m=M(vec3(.92,.66,.22),.22); m.metal=1.; return m; }
  if(id<6.5){ vec4 A=U[0]; vec3 q=p-vec3(A.x,0.,0.); q.xz=rot(.20)*q.xz; vec2 w=vec2(q.x-sign(q.x)*.52,q.y-.25); float r=length(w);
    if(r>.155) return M(vec3(.018,.018,.020),.62);
    float a=atan(w.y,w.x)+A.x/.25; float spoke=step(.35,cos(a*5.))*step(.05,r)*step(r,.12);
    Mat m=M(mix(vec3(.92,.88,.76),vec3(.55,.03,.02),spoke),.25); if(r<.04){ m=M(vec3(.8),.15); m.metal=1.; } return m; }
  if(id<19.){ int i=int(id-10.+.5); vec3 q=blkL(p,i); vec3 a=abs(q);
    vec3 cols[5]=vec3[5](vec3(.02,.19,.55),vec3(.93,.55,.015),vec3(.05,.36,.16),vec3(.70,.06,.04),vec3(.96,.72,.03));
    vec3 wood=mix(vec3(.62,.38,.17),vec3(.80,.57,.30),n3(vec3(q.x*.9,q.y*6.,q.z*.9)+float(i)));
    vec2 f= a.x>a.y&&a.x>a.z ? q.zy : a.y>a.z ? q.xz : q.xy;
    float paint=step(max(abs(f.x),abs(f.y)),.165);
    float shp= i%3==0 ? length(f)-.085 : i%3==1 ? max(abs(f.x),abs(f.y))-.072 : max(-f.y-.06,abs(f.x)*.866+f.y*.5-.045);
    vec3 c=mix(wood,cols[i],paint); c=mix(c,vec3(.95,.90,.78),paint*smoothstep(.006,-.006,shp));
    Mat m=M(c,.34); return m; }
  float sp=sunPatch(p);
  if(id<20.5){ float row=floor(p.z/.42); float seam=abs(fract(p.z/.42)-.5); float len_=fract(p.x/2.3+h12(vec2(row,2.)));
    float g=vn(vec2(p.x*1.6+row*3.1,p.z*34.))*.6+vn(vec2(p.x*7.+row,p.z*11.))*.4;
    vec3 a=mix(vec3(.36,.17,.055),vec3(.62,.34,.13),g*.75+h12(vec2(row,floor(p.x/2.3+h12(vec2(row,2.)))))*.45);
    float gap=max(smoothstep(.482,.497,seam),smoothstep(.004,.0,len_));
    Mat m=M(mix(a,vec3(.10,.045,.015),gap),.24); m.f0=.04; m.emit=m.alb*vec3(2.6,1.9,1.1)*sp; return m; }
  if(id<21.5){ Mat m=M(vec3(.40,.60,.74)*(.98+.04*vn(p.xy*3.)),.8); m.emit=m.alb*vec3(1.4,1.2,.9)*sp; return m; }
  if(id<22.5){ Mat m=M(vec3(.86,.85,.80),.35); m.emit=m.alb*vec3(1.,.9,.7)*sp; return m; }
  if(id<23.5){ Mat m=M(vec3(0),1.); float hill=smoothstep(.02,-.02,p.y-1.05-.3*sin(p.x*1.3)-.15*sin(p.x*3.1+1.));
    vec3 sky=mix(vec3(.85,.94,1.0),vec3(.30,.55,.92),smoothstep(1.,3.2,p.y));
    float cloud=smoothstep(.52,.72,n3(vec3(p.x*.12,p.y*.3,.5)));
    m.emit=mix(mix(sky,vec3(1.05),cloud)*1.25,vec3(.20,.42,.09)*(1.+n3(vec3(p.x*.7,p.y*.9,.2))),hill); return m; }
  if(id<24.5){ return M(vec3(.62,.20,.07),.6); }
  if(id<25.5){ Mat m=M(vec3(.05,.25,.06),.4); m.sss=.5; return m; }
  Mat m=M(mix(vec3(.96,.75,.04),vec3(.05,.20,.55),step(0.,sin(atan(p.x+1.6,p.z+1.95)*3.))),.2); return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

const eng = engine({
  scene, samples: 24,
  light: { LD: [0.45, 0.66, 0.42], KEY: [2.2, 1.95, 1.6], SKYC: [0.46, 0.55, 0.72], GNDC: [0.42, 0.24, 0.12], FILLD: [-0.6, 0.25, 0.75], FILLC: [0.30, 0.30, 0.34], maxT: 16, stepK: 0.9, aoR: 0.22, shK: 12 },
  finish: { exposure: 0.95, bloom: 0.12, cut: 1.8, vignette: 0.28 },
  params(t) {
    const c = car(t), U = [[c.x, c.pitch, c.sink, c.key]];
    for (let i = 0; i < 5; i++) { const b = block(i, t); U.push([b.p[0], b.p[1], b.p[2], b.a], [b.y, 0, 0, 0]); }
    // 镜头：先看车和塔，蓄力时略贴近车，冲出时跟过去
    const push = seg(t, T_WIND, T_LOW, ease.glide) * (1 - seg(t, T_GO, T_HIT, ease.move));
    const go = seg(t, T_GO + 0.12, T_HIT + 0.35, ease.move);
    const sh = t > T_HIT ? 0.03 * Math.exp(-(t - T_HIT) * 9) * Math.sin((t - T_HIT) * 55) : 0;
    const cx = lerp(lerp(-0.08, -0.55, push), 0.95, go);
    const eye = [cx - 0.5, 1.8 + sh, 5.5 - 0.1 * push];
    return { eye, at: [cx, 0.90 - 0.06 * push + sh, 0], fov: 30, ap: 0.028, U };
  },
  particles(t) {
    const out = [];
    const puff = (t0, x0, n, vx, spread, k) => {
      for (let i = 0; i < n; i++) {
        const born = t0 + 0.16 * hash(i, k, 1), a = t - born; if (a < 0 || a > 0.75) continue;
        const h = (j) => hash(i, k, j);
        const at = (u) => { const d = (1 - Math.exp(-4 * u)) / 4; return [x0 + (h(2) - 0.5) * 0.3 + vx * (0.4 + h(3)) * d, 0.05 + (0.3 + 1.3 * h(4) * spread) * d, (h(5) - 0.5) * 1.1 * (0.5 + d * 4)]; };
        out.push({ p: at(a), q: at(Math.max(0, a - 0.015)), size: 0.012 + 0.045 * h(6) * a, a: 0.30 * (1 - a / 0.75), c: [1.3, 1.05, 0.75] });
      }
    };
    puff(T_GO, XB - 0.55, 90, -4.5, 1, 1);
    puff(T_HIT, TX, 70, 3.0, 2, 2);
    return out;
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '地板', from: 0, to: DUR, what: '小车上弦后缩、憋住、猛冲撞散积木塔，最上面一块落到车顶', hero: '红色发条小车', cam: '低机位跟随', why: '后缩和冲出都在同一条地板线上，方向一眼可读' }],
  events: [{ t: T_WIND, what: '上弦后缩' }, { t: T_GO, what: '冲出' }, { t: T_HIT, what: '撞塔' }, { t: T_LAND, what: '积木落到车顶' }],
  load: eng.load, draw: eng.draw,
};
