// 185 双网叠置摩尔纹：第二只面粉筛带着自转落进第一只里，两层细网叠出大花纹，越转越慢、花纹越长越大。
import { keys, ease, seg } from '/kit/lib.js';
import { tracer, norm, orbit } from './rt.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5, Q = { passes: 36, spp: 5 };
const PITCH = 0.042;

const decl = `
uniform vec3 bC, bX, bY, bZ;
#define bM mat3(bX,bY,bZ)
// 一只筛子：不锈钢圈（外、内、上下沿）加圈底的一层编织网
void sieve(vec3 ro, vec3 rd, vec3 c, mat3 M, float Ro, float Ri, float h, float ym){
  vec3 o=(ro-c)*M, d=rd*M;
  float A=dot(d.xz,d.xz), B=dot(o.xz,d.xz);
  for(int i=0;i<N(2);i++){
    float r=i==0?Ro:Ri, C=dot(o.xz,o.xz)-r*r, k=B*B-A*C; if(k<0.) continue;
    for(int s=0;s<N(2);s++){
      float t=(-B+(s==0?-1.:1.)*sqrt(k))/A; vec3 p=o+d*t;
      if(t>.001&&t<HT&&p.y>0.&&p.y<h) hit(t,M*(vec3(p.x,0.,p.z)/r*(i==0?1.:-1.)),2,vec4(p,r));
    }
  }
  if(abs(d.y)>1e-5){
    for(int i=0;i<N(2);i++){ float t=((i==0?h:0.)-o.y)/d.y; vec3 p=o+d*t; float r=length(p.xz); if(t>.001&&t<HT&&r<Ro&&r>Ri) hit(t,M*vec3(0,i==0?1:-1,0),2,vec4(p,9.)); }
    float t=(ym-o.y)/d.y; vec3 p=o+d*t;
    if(t>.001&&t<HT&&length(p.xz)<Ri){
      vec2 g=p.xz/${PITCH}, f=abs(fract(g)-.5);      // f：离最近一根丝中线的距离（格的几分之几）
      float w=.21;
      if((f.x<w||f.y<w)&&!(SH&&rnd()<.78)){
        bool alongZ=f.x<w&&(f.y>=w||mod(floor(g.x)+floor(g.y),2.)<1.);
        float s=alongZ?(fract(g.x)-.5)/w:(fract(g.y)-.5)/w;
        vec3 n=normalize(vec3(alongZ?s*.9:0.,1.,alongZ?0.:s*.9));
        hit(t,M*n,3,vec4(p,0.));
      }
    }
  }
}
void ring(vec3 ro, vec3 rd, vec3 c, float Ro, float Ri, float h, int m){
  vec3 o=ro-c; float A=dot(rd.xz,rd.xz), B=dot(o.xz,rd.xz);
  for(int i=0;i<N(2);i++){ float r=i==0?Ro:Ri, C=dot(o.xz,o.xz)-r*r, k=B*B-A*C; if(k<0.) continue;
    for(int s=0;s<N(2);s++){ float t=(-B+(s==0?-1.:1.)*sqrt(k))/A; vec3 p=o+rd*t; if(t>.001&&t<HT&&p.y>0.&&p.y<h) hit(t,vec3(p.x,0.,p.z)/r*(i==0?1.:-1.),m,vec4(p,r)); } }
  float t=(h-o.y)/rd.y; vec3 p=o+rd*t; float r=length(p.xz); if(t>.001&&t<HT&&r<Ro&&r>Ri) hit(t,vec3(0,1,0),m,vec4(p,9.));
}`;

const scene = `
void scene(vec3 ro, vec3 rd){
  if(rd.y<0.){ float t=-ro.y/rd.y; if(t<HT) hit(t,vec3(0,1,0),1,vec4(0)); }
  if(rd.z<0.){ float t=(-2.25-ro.z)/rd.z; if(t>0.&&t<HT) hit(t,vec3(0,0,1),8,vec4(0)); }
  sieve(ro,rd,vec3(0),mat3(1.),1.,.93,.25,.04);
  sieve(ro,rd,bC,bM,.905,.845,.24,.035);
  // 上面那只的挂环和铆钉，看得出它在转
  capsule(ro,rd,bC+bM*vec3(-.89,.19,-.07),bC+bM*vec3(-1.04,.19,-.075),.017,2,0.);
  capsule(ro,rd,bC+bM*vec3(-1.04,.19,-.075),bC+bM*vec3(-1.04,.19,.075),.017,2,0.);
  capsule(ro,rd,bC+bM*vec3(-1.04,.19,.075),bC+bM*vec3(-.89,.19,.07),.017,2,0.);
  sphere(ro,rd,bC+bM*vec3(-.905,.19,-.07),.028,2,0.);
  sphere(ro,rd,bC+bM*vec3(-.905,.19,.07),.028,2,0.);
  // 台面上的东西
  obox(ro,rd,vec3(-1.85,.028,-.55),rotY(.32),vec3(.5,.028,.82),4,0.);
  ellipsoid(ro,rd,vec3(-1.43,.135,.72),vec3(.17,.135,.135),5,0.);
  ellipsoid(ro,rd,vec3(-1.75,.135,.5),vec3(.14,.135,.175),5,1.);
  ring(ro,rd,vec3(1.64,0,-.55),.44,.39,.28,7);
  ellipsoid(ro,rd,vec3(1.64,.09,-.55),vec3(.39,.16,.39),9,0.);
  capsule(ro,rd,vec3(1.3,.055,.95),vec3(2.02,.055,.12),.042,6,0.);
  ellipsoid(ro,rd,vec3(1.23,.06,1.03),vec3(.14,.05,.13),6,0.);
}`;

const material = `
Mat material(vec3 p){
  int m=HM; Mat r=mat0(vec3(.8));
  if(m==1||m==8){
    vec2 q=m==1?p.xz:p.xy; vec2 g=fract(q/.62+vec2(.5,.13))-.5; float e=max(abs(g.x),abs(g.y));
    r.alb=vec3(.83,.835,.83)*(.985+.03*h21(floor(q/.62+vec2(.5,.13)))); r.spec=.035; r.rough=.012;
    if(e>.487){ r.alb=vec3(.52,.5,.47)*(.9+.2*vn(q*40.)); r.spec=0.; }
    else HN=normalize(HN+vec3(g.x,0.,g.y)*smoothstep(.44,.487,e)*.5);
  } else if(m==2){
    r.alb=vec3(.74,.75,.77)*(.94+.1*vn(vec2(atan(p.z,p.x)*3.,p.y*260.))); r.metal=1.; r.rough=.11;
    if(abs(HU.y-.055)<.006||abs(HU.y-.205)<.006) r.alb*=.55;
  } else if(m==3){ r.alb=vec3(.03,.035,.042); r.spec=.015; r.rough=.15; }
  else if(m==4){
    vec2 q=(rotY(.32)*(p-vec3(-1.85,0,-.55))).xz;
    float s=fract(q.x*4.2); r.alb=s<.3?vec3(.03,.16,.5):s<.37?vec3(.75,.1,.07):vec3(.82,.8,.74);
    r.alb*=.86+.2*vn(q*120.); HN=normalize(HN+vec3(.25*sin(q.y*7.+q.x*3.),0.,.2*sin(q.x*9.))*.6);
  } else if(m==5){ r.alb=(HU.w<.5?vec3(.62,.34,.17):vec3(.72,.46,.26))*(.92+.14*vn3(p*70.)); r.spec=.03; r.rough=.09; }
  else if(m==6){ r.alb=vec3(.5,.29,.11)*(.75+.5*vn(vec2((p.x+p.z)*4.,(p.x-p.z)*55.))); r.spec=.03; r.rough=.13; }
  else if(m==7){ r.alb=vec3(.03,.2,.42); r.spec=.06; r.rough=.02; if(HU.y>.263) r.alb=vec3(.86); }
  else if(m==9){ r.alb=vec3(.9,.86,.74)*(.93+.12*vn3(p*45.)); HN=normalize(HN+(vec3(vn3(p*30.),vn3(p*30.+5.),vn3(p*30.+9.))-.5)*.5); }
  return r;
}`;

// 明亮的厨房：左边一大扇窗
const env = `
vec3 env(vec3 d){
  vec3 c=mix(vec3(.55,.52,.48),vec3(.84,.86,.9),smoothstep(-.2,.6,d.y));
  if(d.x<0.){ vec2 w=vec2(d.z,d.y)/(-d.x); float in_=step(abs(w.x+.1),.9)*step(abs(w.y-.85),.6); float bar=step(.03,abs(w.x+.1))*step(.03,abs(w.y-.85)); c=mix(c,vec3(2.3,2.4,2.55),in_*bar); }
  if(d.x>.3) c*=1.-.5*smoothstep(.3,.9,d.x)*(1.-smoothstep(.5,.9,d.y));
  return c;
}`;

const L = norm([-0.36, 0.88, 0.26]);
function state(t) {
  const [bx, by, bz] = [
    keys(t, [[0, 1.72], [0.75, 0.6, ease.linear], [1.5, 0.028, ease.arrive]]),
    keys(t, [[0, 0.82], [0.75, 0.86, ease.glide], [1.5, 0.043, ease.leave], [1.68, 0.11, ease.arrive], [1.86, 0.043, ease.leave]]),
    keys(t, [[0, 0.16], [1.5, 0.018, ease.glide]]),
  ];
  const tilt = keys(t, [[0, 0.3], [0.75, 0.2, ease.glide], [1.5, 0.06, ease.glide], [1.72, -0.035, ease.glide], [1.95, 0.012, ease.glide], [2.15, 0, ease.glide]]);
  // 自转：落下时快，之后越转越慢
  const spin = keys(t, [[0, 0.95], [1.5, 0.4, ease.linear], [2.6, 0.2, ease.arrive], [4.4, 0.095, ease.glide], [DUR, 0.072, ease.linear]]);
  const c = Math.cos(tilt), s = Math.sin(tilt), cy = Math.cos(spin), sy = Math.sin(spin);
  // bM = 绕 z 倾斜 × 绕 y 自转（按列排）
  const bM = [c * cy, s * cy, -sy, -s, c, 0, c * sy, s * sy, cy];
  const h = keys(t, [[0, 2.78], [1.6, 2.42, ease.glide], [DUR, 2.34, ease.glide]]);
  const cam = orbit([0.0, 0.12, 0.02], 0.0, 1.12, h, 22);
  return { cP: cam.cP, cX: cam.cX, cY: cam.cY, cZ: cam.cZ, foc: cam.foc, focD: cam.D, apert: 0.006, L, SUN: [2.35, 2.25, 2.1], sunR: 0.045, bC: [bx, by, bz], bX: bM.slice(0, 3), bY: bM.slice(3, 6), bZ: bM.slice(6, 9) };
}

let R;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '叠筛', from: 0, to: DUR, what: '第二只筛子带着自转落进第一只，两层网叠出摩尔纹，自转变慢时花纹长大', view: '主角', hero: '两只筛子，占画面高八成五', cam: '慢推', why: '花纹的长大要连着看' }],
  events: [{ t: 1.5, what: '落进去' }, { t: 2.6, what: '花纹变大' }],
  audio: null,
  async load() { R = tracer(W, H, { decl, scene, material, env, far: '60.', shfar: '20.', fps: FPS, shutter: 0.25 }); },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.6, vg: 0.28, gr: 0.008, con: 0.2 }); },
};
