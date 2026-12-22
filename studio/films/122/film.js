// 122 材质替换：影棚里一只车削木鸭，先在红漆桶里蘸到脖子，再整只没进金液，提起来成了镜面金鸭。
import { tracer } from './pt.js';
import { keys, ease, seg } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 7;
const SURF = -1.55, SC = 1.15;   // 漆面高度、鸭子放大倍数
const REST = 0.42;

// 鸭子中心高度
const duckY = (t) => keys(t, [[0, REST], [0.45, REST], [0.68, REST + 0.16, ease.glide], [1.12, SURF - 0.56 * SC, ease.leave], [1.3, SURF - 0.55 * SC, ease.arrive], [2.05, REST, ease.move],
  [3.25, REST], [3.48, REST + 0.18, ease.glide], [3.95, SURF - 1.9 * SC, ease.leave], [4.3, SURF - 1.9 * SC, ease.linear], [5.2, REST, ease.move], [DUR, REST]]);
const yawAt = (t) => keys(t, [[0, -0.62], [2.0, -0.38, ease.glide], [3.2, -0.3, ease.linear], [5.2, -0.42, ease.glide], [DUR, -0.98, ease.glide]]);
const pot1X = (t) => keys(t, [[0, 0], [2.45, 0], [3.15, -9.5, ease.move]]);
const pot2X = (t) => keys(t, [[0, 9.5], [2.45, 9.5], [3.15, 0, ease.move]]);
// 蘸到过的最高位置（鸭子自身坐标）
const reach = (t, a, b) => { let m = -9; for (let s = a; s <= Math.min(t, b); s += 1 / 96) m = Math.max(m, (SURF - duckY(s)) / SC); return m; };

const SCENE = `
uniform vec2 uDY, uYaw, uP1, uP2; uniform float uRed, uGold, uAge1, uAge2, uT;
float dY, yaw, p1, p2;
void setup(){ dY=mix(uDY.x,uDY.y,S); yaw=mix(uYaw.x,uYaw.y,S); p1=mix(uP1.x,uP1.y,S); p2=mix(uP2.x,uP2.y,S); }
vec3 toDuck(vec3 p){ vec3 q=p-vec3(0.,dY,0.); q.xz=rot(yaw)*q.xz; return q/${SC.toFixed(2)}; }
float duckBody(vec3 q){
  float body=sdEll(q,vec3(1.12,.80,.86));
  vec3 tq=q-vec3(-.98,.36,0.); tq.xy=rot(-.62)*tq.xy; body=smin(body,sdEll(tq,vec3(.55,.20,.34)),.30);
  body=smin(body,sdEll(q-vec3(.55,.52,0.),vec3(.40,.50,.40)),.24);
  float head=sdEll(q-vec3(.66,1.02,0.),vec3(.60,.57,.55)); body=smin(body,head,.10);
  vec3 bq=q-vec3(1.27,.90,0.); bq.xy=rot(.06)*bq.xy;
  float beak=smin(sdEll(bq-vec3(0,.05,0),vec3(.40,.11,.27)),sdEll(bq+vec3(.05,.08,0),vec3(.33,.085,.22)),.03);
  body=smin(body,beak,.05);
  // 浮雕翅膀，边上一道刻线
  vec3 wq=vec3(q.x+.20,q.y-.03,abs(q.z)-.74); wq.xy=rot(.16)*wq.xy;
  float wing=sdEll(wq,vec3(.66,.38,.20)); wing=smin(wing,sdEll(wq-vec3(-.45,.05,-.04),vec3(.40,.22,.16)),.12);
  body=smin(body,wing,.025);
  return body;
}
float eyes(vec3 q){ vec3 e=vec3(q.x-.97,q.y-1.17,abs(q.z)-.445); return length(e)-.085; }
float wire(vec3 q){ float d=sdCap(q,vec3(.60,1.58,0.),vec3(.60,12.,0.),.028); return min(d,sdTorus((q-vec3(.60,1.66,0.)).xzy,vec2(.09,.028))); }
float ripple(vec2 x,float age){ if(age<0.) return 0.; float r=length(x); float front=r-age*3.2; return .11*sin(front*9.)*exp(-front*front*2.2)*exp(-age*1.5) + .05*sin(r*7.-age*11.)*exp(-r*.9)*exp(-age*1.1)*step(r,age*3.2+.3); }
// 桶：x 是桶中心
vec2 pot(vec3 p,float x,float mat,float age){
  vec3 q=p-vec3(x,0.,0.); float r=length(q.xz);
  if(r>3.2 || q.y>SURFY+1.2) return vec2(max(r-2.6,q.y-SURFY-.9),0.);
  float R0=2.25;
  float shell=max(max(abs(r-R0)-.045,q.y-(SURFY+.20)),-(q.y+5.2));
  float lip=length(vec2(r-R0,q.y-SURFY-.20))-.085;
  float band=length(vec2(r-R0-.04,q.y-SURFY+.45))-.05;
  float d=min(min(shell,lip),band);
  vec2 res=vec2(d, abs(q.y-SURFY-.20)<.10||band<d+.001 ? 7. : 6.);
  float h=SURFY+ripple(q.xz,age)+.018*(noise3(vec3(q.xz*2.2,uT*.9))-.5);
  float paint=max((q.y-h)*.7, r-R0+.02);
  if(paint<res.x) res=vec2(paint,mat);
  return res;
}
vec2 map(vec3 p){
  vec3 q=toDuck(p);
  float bound=length(q-vec3(.1,.3,0.))-1.9;
  vec2 r=vec2(1e3,0.);
  if(bound<.3){
    float d=duckBody(q)*${SC.toFixed(2)}; r=vec2(d,1.);
    float e=eyes(q)*${SC.toFixed(2)}; if(e<r.x) r=vec2(e,2.);
  } else r=vec2(bound*${SC.toFixed(2)},0.);
  float w=wire(q)*${SC.toFixed(2)}; if(w<r.x) r=vec2(w,3.);
  vec2 a=pot(p,p1,4.,uAge1); if(a.x<r.x) r=a;
  vec2 b=pot(p,p2,5.,uAge2); if(b.x<r.x) r=b;
  // 离面后的滴落
  float age=uT-1.55;
  for(int k=uZero;k<5;k++){
    float fk=float(k);
    float t0 = k<3 ? 1.50+fk*.22 : 4.75+(fk-3.)*.33;
    float u=uT-t0; if(u<0.||u>1.1) continue;
    float yb=dY-.80*${SC.toFixed(2)}, xb=(k<3? -.25+fk*.28 : -.1+(fk-3.)*.5);
    float fall=max(u-.32,0.); vec3 c=vec3(xb, yb-.05-u*.18-fall*fall*5.5, .12*(fk-2.));
    float neck = u<.32 ? sdCap(p,vec3(xb,yb+.06,c.z),c,.018+.01*(1.-u/.32)) : 1e3;
    float dr=min(sdEll(p-c,vec3(.065,.09+.05*min(u,.4),.065)),neck);
    if(c.y>SURFY && dr<r.x) r=vec2(dr, k<3?4.:5.);
  }
  // 入漆时溅起的珠子
  for(int k=uZero;k<14;k++){
    float fk=float(k); float u=uT-(k<7?1.0:3.77); if(u<0.||u>.6) continue;
    float an=fk*2.4+1.; float v=1.0+.7*hash21(vec2(fk,3.)); vec3 c=vec3(cos(an)*(1.35+v*u*.7), SURFY+v*u*2.6-9.*u*u, sin(an)*(1.0+v*u*.5));
    float dr=length(p-c)-(.045+.05*hash21(vec2(fk,7.)))*(1.-u);
    if(dr<r.x) r=vec2(dr,k<7?4.:5.);
  }
  float wall=p.z+4.2; if(wall<r.x) r=vec2(wall,8.);
  float fl=p.y+5.2; if(fl<r.x) r=vec2(fl,8.);
  return r;
}
const vec3 RED=vec3(.58,.008,.018), GOLD=vec3(1.0,.70,.27);
Mat paintRed(){ return Mat(RED,.05,0.,.055,vec3(0)); }
Mat gold(float r){ return Mat(GOLD,r,1.,.9,vec3(0)); }
Mat material(int id, vec3 p, vec3 n){
  if(id==1){
    vec3 q=toDuck(p);
    float wob=(noise3(q*4.)-.5)*.09+(noise3(q*11.)-.5)*.03;
    if(q.y+wob<uGold) return gold(.045);
    if(q.y+wob<uRed) return paintRed();
    // 车削木头：年轮绕着一根斜轴
    vec3 g=q; g.yz=rot(.25)*g.yz;
    float ring=length(g.yz-vec2(-.25,-.35))*13.+noise3(g*vec3(.8,3.,3.))*2.4+noise3(g*9.)*.25;
    float f=fract(ring); float line=smoothstep(.0,.25,f)*smoothstep(.75,.35,f);
    vec3 c=mix(vec3(.50,.275,.105),vec3(.25,.105,.032),line);
    c*=.88+.3*noise3(g*vec3(4.,40.,40.));
    return Mat(c,.62,0.,.035,vec3(0));
  }
  if(id==2) return Mat(vec3(.006),.08,0.,.05,vec3(0));
  if(id==3) return Mat(vec3(.75,.76,.78),.22,1.,.9,vec3(0));
  if(id==4) return paintRed();
  if(id==5) return gold(.07);
  if(id==6) return Mat(vec3(.78,.77,.74),.16,0.,.05,vec3(0));
  if(id==7) return Mat(vec3(.015,.035,.11),.14,0.,.05,vec3(0));
  // 镜头直接看到的是天蓝背景纸；反射和二次反光里当成暖色影棚，金子才是金色
  if(gBounce>0) return Mat(mix(vec3(.62,.42,.24),vec3(.30,.52,.80),smoothstep(1.,4.,p.y)),.9,0.,.02,vec3(0));
  return Mat(vec3(.085,.40,.74)*(1.+.02*noise3(p*30.)),.9,0.,.02,vec3(0));
}
// 影棚：左上一扇分格的大柔光箱，右边一条灯带，右前方一块黑旗
float boxLight(vec3 d, vec3 L, vec2 half_, out vec2 uv){
  float k=dot(d,L); uv=vec2(9.); if(k<=0.) return 0.;
  vec3 a=normalize(cross(L,vec3(0,1,0))), b=cross(a,L);
  uv=vec2(dot(d,a),dot(d,b))/k;
  return smoothstep(.015,-.015,max(abs(uv.x)-half_.x,abs(uv.y)-half_.y));
}
vec3 sky(vec3 d){
  vec3 c=mix(vec3(.34,.22,.12),vec3(.55,.52,.52),smoothstep(-.4,.6,d.y));
  vec2 uv; float m=boxLight(d,normalize(vec3(-.62,.42,.66)),vec2(.50,.40),uv);
  if(m>0.){ vec2 g=abs(fract(uv*vec2(3.0,2.5)+vec2(.5,.0))-.5); float bar=smoothstep(.455,.475,max(g.x,g.y)); c=mix(c,mix(vec3(4.6,4.5,4.2),vec3(.10),bar),m); }
  m=boxLight(d,normalize(vec3(.92,.20,.34)),vec2(.07,.60),uv); c=mix(c,vec3(3.0,2.8,2.5),m);
  m=boxLight(d,normalize(vec3(.45,-.05,.88)),vec2(.30,.55),uv); c=mix(c,vec3(.025),m);
  return c;
}
vec3 backdrop(vec3 d){ return sky(d); }
`.replace(/SURFY/g, `(${SURF.toFixed(3)})`);

let P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '红漆', from: 0, to: 2.45, what: '木鸭蘸进红漆到脖子，提起来半身红漆半身木头', hero: '木鸭，占画面高六成', cam: '停', why: '两种材质在一只鸭身上直接对照' },
    { id: '换桶', from: 2.45, to: 3.25, what: '红漆桶滑走，金液桶滑到鸭子下面', hero: '木鸭', cam: '停', carry: '半红半木的鸭子', why: '鸭子不动，只有材料在换' },
    { id: '镀金', from: 3.25, to: 7, what: '整只没进金液再提起，成了镜面金鸭，窗格映在身上', hero: '金鸭', cam: '停', carry: '同一只鸭子', why: '结果' },
  ],
  events: [{ t: 1.0, what: '入红漆' }, { t: 2.05, what: '半红半木' }, { t: 3.78, what: '入金液' }, { t: 5.2, what: '金鸭亮相' }],
  async load() { P = tracer(W, H, SCENE, { bounces: 3, steps: 130, shadowSteps: 60, eps: 0.0016, stepK: 0.9, far: 30 }); },
  draw(ctx, t) {
    const dt = 0.5 / 24, a = t - dt / 2, b = t + dt / 2;
    const push = seg(t, 5.0, DUR, ease.glide);
    P.draw(ctx, {
      t, spp: 72,
      eye: [0.15, 0.95 - 0.1 * push, 9.3 - 0.9 * push], at: [0.12, 0.3 + 0.1 * push, 0], fov: 26.8, aper: 0.06, focus: 8.6 - 0.9 * push,
      sunDir: [-0.55, 0.75, 0.55], sunCol: [2.0, 1.85, 1.62], sunSize: 0.11,
      vars: { uDY: [duckY(a), duckY(b)], uYaw: [yawAt(a), yawAt(b)], uP1: [pot1X(a), pot1X(b)], uP2: [pot2X(a), pot2X(b)], uRed: t < 0.8 ? -9 : reach(t, 0.8, 1.6), uGold: t < 3.55 ? -9 : reach(t, 3.55, 4.4), uAge1: t - 1.0, uAge2: t - 3.78, uT: t },
      exposure: 1.0, bloom: 0.12, cut: 1.6, vignette: 0.35, sat: 1.04,
    });
  },
};
