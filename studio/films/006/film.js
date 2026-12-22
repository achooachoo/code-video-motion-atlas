// 006 挤压与拉伸：蓝色水球落地压扁、弹起、再落，最后一下鼓出来的腰身离图钉尖只差一指。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp } from '/kit/lib.js';

const DUR = 4.0;
const R = 0.78;
const C1 = 0.45, O1 = 0.66, C2 = 1.36, O2 = 1.53, C3 = 2.06;
const X1 = -1.62, X2 = -0.45, X3 = 0.34;
const eo = (x) => 1 - (1 - x) ** 2;
const mix = (a, b, x, e = (u) => u) => lerp(a, b, e(clamp(x)));

// h 是竖向缩放，横向按体积不变取 1/√h；y 是最低点离地高度
function balloon(t) {
  let x, y = 0, h, lean = 0, ring = 0;
  if (t < C1) { const u = (t + 0.12) / (C1 + 0.12); x = lerp(X1 - 0.3, X1, t / C1); y = 2.75 * (1 - u * u); h = 1 + 0.2 * u * u; lean = -0.05; }
  else if (t < O1) { const k = C1 + 0.085; x = X1 + 0.06 * (t - C1); h = t < k ? mix(1.2, 0.54, (t - C1) / (k - C1), eo) : mix(0.54, 1.24, (t - k) / (O1 - k), (u) => u * u); }
  else if (t < C2) { const u = (t - O1) / (C2 - O1); x = lerp(X1 + 0.013, X2, u); y = 4 * 0.98 * u * (1 - u); h = u < 0.3 ? mix(1.24, 0.91, u / 0.3, ease.move) : u < 0.55 ? mix(0.91, 1.02, (u - 0.3) / 0.25, ease.move) : mix(1.02, 1.15, (u - 0.55) / 0.45, (v) => v * v); lean = -0.10 * (1 - 2 * u); }
  else if (t < O2) { const k = C2 + 0.075; x = X2 + 0.05 * (t - C2); h = t < k ? mix(1.15, 0.64, (t - C2) / (k - C2), eo) : mix(0.64, 1.15, (t - k) / (O2 - k), (u) => u * u); }
  else if (t < C3) { const u = (t - O2) / (C3 - O2); x = lerp(X2 + 0.008, X3 - 0.03, u); y = 4 * 0.40 * u * (1 - u); h = u < 0.35 ? mix(1.15, 0.95, u / 0.35, ease.move) : mix(0.95, 1.09, (u - 0.35) / 0.65, (v) => v * v); lean = -0.05 * (1 - 2 * u); }
  else {
    const k = 0.085, a = t - C3 - k;
    x = X3 - 0.03 * Math.exp(-(t - C3) * 8);
    if (a < 0) { h = mix(1.09, 0.625, (t - C3) / k, eo); }
    else { h = 0.9 - 0.275 * Math.exp(-a * 1.75) * Math.cos(a * 2 * Math.PI * 2.45); ring = Math.exp(-a * 2.2); }
    lean = 0.085 * Math.sin(Math.max(0, t - C3) * 2 * Math.PI * 1.7) * Math.exp(-(t - C3) * 1.5);
  }
  return { x, y, h, lean, ring, ground: y < 0.01 ? 1 : 0 };
}

const scene = `
const float BR=.78;
vec2 balloonD(vec3 p){ vec4 A=U[0], B=U[1];
  float h=A.z, w=inversesqrt(h);
  vec3 q=p-vec3(A.x, A.y+BR*h*.91, 0.);
  q.x-=A.w*q.y;
  vec3 s=vec3(q.x/w, q.y/h, q.z/w);
  float pear=1.+.17*clamp(-s.y/BR,-1.,1.)-.035; s.xz/=pear;
  float l=length(s); vec3 d_=s/max(l,.001);
  float wob=B.x*( .045*(1.5*d_.y*d_.y-.5)*sin(T*31.) + .028*sin(atan(d_.z,d_.x)*3.+T*23.)*(1.-d_.y*d_.y) );
  float d=(l-BR-wob)*min(h,w)*.88;
  d=smax(d, A.y-p.y, .16);
  vec3 k=q-vec3(0.,BR*h*.97,0.);
  float knot=sdCone(k,vec3(0,-.04,0),vec3(0,.10,0),.085,.030);
  knot=min(knot,sdTor(k-vec3(0,.135,0),.048,.022));
  d=smin(d,knot,.05);
  return vec2(d,1.); }
vec2 pinD(vec3 p){
  vec3 q=(p-vec3(1.415,.45,0.))/1.55; const vec3 ax=vec3(-.933,.360,0.);
  float a=-dot(q,ax); float r=length(q+ax*a);             // a 从针尖往钉帽走
  float needle=max(max(r-(.003+.020*clamp(a/.09,0.,1.)), -a), a-.34);
  vec2 cy=vec2(r,a);
  float fl=max(r-.135, abs(a-.335)-.022)-.008;
  float waist=max(r-(.062+1.6*(a-.45)*(a-.45)), abs(a-.45)-.11);
  float cap=max(r-.115, abs(a-.575)-.035)-.014;
  vec2 m=vec2(needle,3.); m=U2(m,vec2(min(min(fl,waist),cap),4.)); m.x*=1.55; return m; }
float cove(vec3 p){ float zc=-2.6, rr=2.2; if(p.z<zc && p.y<rr) return rr-length(vec2(p.z-zc,p.y-rr)); return min(p.y,p.z-(zc-rr)); }
vec2 map(vec3 p){
  vec2 m=vec2(cove(p),20.);
  float b=length(p-vec3(U[0].x,U[0].y+BR*U[0].z,0.))-BR*1.6;
  if(b<.9){ m=U2(m,balloonD(p)); } else m.x=min(m.x,b);
  float pb=length(p-vec3(1.92,.28,0.))-.66;
  if(pb<.5){ m=U2(m,pinD(p)); } else m.x=min(m.x,pb);
  // 前景两只没灌水的气球
  vec3 a=p-vec3(-2.15,.035,1.55); a.xz=rot(.5)*a.xz;
  float lim=sdE(a,vec3(.30,.040,.17)); lim=smin(lim,sdCap(a,vec3(.26,0,0),vec3(.52,0,.05),.030),.05); lim=min(lim,sdTor(a-vec3(.55,0,.055),.038,.016));
  m=U2(m,vec2(lim,5.));
  vec3 g=p-vec3(2.55,.032,.95); g.xz=rot(-2.4)*g.xz;
  float lg=sdE(g,vec3(.27,.036,.15)); lg=smin(lg,sdCap(g,vec3(.23,0,0),vec3(.47,0,-.06),.027),.05); lg=min(lg,sdTor(g-vec3(.50,0,-.064),.034,.014));
  m=U2(m,vec2(lg,6.));
  return m; }
vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.62,.36,.015),vec3(.98,.70,.06),smoothstep(-.6,.5,rd.y));
  c=mix(c,vec3(.55,.50,.40),smoothstep(.55,.95,rd.y));
  // 左上的柔光箱：带圆角的长方形
  vec3 f=normalize(vec3(-.62,.55,.56)), r=normalize(cross(f,vec3(0,1,0))), u=cross(r,f);
  float z=dot(rd,f); if(z>0.){ vec2 q=vec2(dot(rd,r),dot(rd,u))/z; vec2 d=abs(q)-vec2(.34,.24);
    float s=length(max(d,0.))+min(max(d.x,d.y),0.)-.04; c+=vec3(5.5)*smoothstep(.02+rough*.5,-.02-rough*.5,s); }
  c+=vec3(1.6,1.5,1.4)*smoothstep(.93-rough*.2,.995,dot(rd,normalize(vec3(.85,.25,-.45))));
  return c; }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id<1.5){ float NV=clamp(dot(n,-rd),0.,1.);
    Mat m=M(vec3(.003,.070,.52),.055); m.f0=.065; m.sss=.75;
    float thin=pow(1.-NV,2.2);
    float low=smoothstep(.75,.0,(p.y-U[0].y)/(U[0].z*1.5));
    float caus=smoothstep(.45,.95,n3(vec3(p.x*2.2+T*.6*U[1].x,p.y*2.6,p.z*2.2)))*low*smoothstep(-.1,.6,n.x);
    m.emit=vec3(.01,.16,.62)*thin*.75+vec3(.02,.20,.55)*low*.22*NV+vec3(.10,.55,1.0)*caus*.35;
    return m; }
  if(id<3.5){ Mat m=M(vec3(.72,.74,.78),.16); m.metal=1.; return m; }
  if(id<4.5){ Mat m=M(vec3(.72,.015,.012),.16); m.f0=.06; return m; }
  if(id<5.5){ return M(vec3(.75,.03,.05),.35); }
  if(id<6.5){ return M(vec3(.008,.30,.36),.35); }
  Mat m=M(vec3(.95,.60,.003)*(.985+.03*vn(p.xz*90.+p.y*90.)),.62); m.f0=.025;
  // 水球底下透过来的一点蓝光
  vec2 d=vec2(p.x-U[0].x-.38,(p.z+.30)*1.3); float g=exp(-dot(d,d)*9.)*U[1].y*step(p.y,.01);
  m.emit=vec3(.01,.11,.24)*g;
  return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

const eng = engine({
  scene, samples: 26,
  light: { LD: [-0.58, 0.68, 0.46], KEY: [2.35, 2.25, 2.1], SKYC: [0.62, 0.55, 0.42], GNDC: [0.45, 0.30, 0.03], FILLD: [0.75, 0.2, 0.5], FILLC: [0.32, 0.30, 0.26], maxT: 20, stepK: 0.85, aoR: 0.24, shK: 9 },
  finish: { exposure: 0.92, bloom: 0.07, cut: 2.2, vignette: 0.22 },
  params(t) {
    const b = balloon(t);
    const follow = seg(t, 0.3, C3 + 0.2, ease.glide), push = seg(t, C3 - 0.25, DUR - 0.3, ease.glide);
    const thump = [C1, C2, C3].reduce((s, c, i) => s + (t > c ? [0.05, 0.028, 0.018][i] * Math.exp(-(t - c) * 11) * Math.sin((t - c) * 52) : 0), 0);
    const cx = lerp(lerp(-0.85, 0.30, follow), 0.82, push);
    const d = lerp(lerp(6.2, 5.8, follow), 4.25, push);
    const cy = lerp(1.12, 0.66, seg(t, C2 - 0.2, DUR - 0.5, ease.glide));
    return {
      eye: [cx - 0.25, cy + 0.17 * d - thump, d], at: [cx, cy - thump, 0], fov: 30, ap: 0.03,
      U: [[b.x, b.y, b.h, b.lean], [b.ring, b.ground, 0, 0]],
    };
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '影棚', from: 0, to: DUR, what: '水球三次落地越弹越低，最后鼓出的腰身几乎碰到图钉', hero: '钴蓝水球', cam: '跟着弹跳向右，末了推近图钉', why: '图钉让每一次压扁变宽都有了后果' }],
  events: [{ t: C1, what: '第一次落地' }, { t: C2, what: '第二次落地' }, { t: C3, what: '落到图钉边' }],
  load: eng.load, draw: eng.draw,
};
