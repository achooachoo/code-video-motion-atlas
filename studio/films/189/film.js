// 189 经纬交错织面成形：樱桃派的格子顶，先摆竖条，横条一上一下穿进去，最后刷一层蛋液。
import { keys, ease, seg } from '/kit/lib.js';
import { tracer, norm, orbit } from './rt.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5, Q = { passes: 28, spp: 5 };

const decl = `
uniform vec4 uWa, uWb, uFa, uFb; uniform float uBrush; uniform vec3 uBP;
const float P=.42, HL=.40, AMP=.047, RL=1.5;
float warpU(int i){ return i<4?uWa[i]:uWb[i-4]; }
float weftU(int j){ return j<4?uFa[j]:uFb[j-4]; }
float headX(float u){ return RL+.3-u*(2.*RL+.6); }
float rbox(vec3 q, float r){ q+=r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
// 格子：离最近的竖条、横条有多远
vec2 lattice(vec3 p){
  vec2 res=vec2(9.,0.);
  int i=int(clamp(floor(p.x/P+3.5),0.,6.));
  float u=warpU(i);
  if(u>0.){
    float x0=float(i-3)*P, f=p.z/P+3., j0=clamp(floor(f),0.,6.), j1=min(j0+1.,6.);
    float a0=clamp((x0-headX(weftU(int(j0)))+.34)/.3,0.,1.), a1=clamp((x0-headX(weftU(int(j1)))+.34)/.3,0.,1.);
    float amp=mix(a0,a1,smoothstep(0.,1.,clamp(f-j0,0.,1.)));
    float y=HL+(1.-u)*(1.-u)*.75+AMP*amp*cos(3.14159*(f+float(i)));
    float zm=sqrt(max(RL*RL-x0*x0,0.))+.1;
    float d=rbox(vec3(abs(p.x-x0)-.125, abs(p.y-y)-.03, abs(p.z)-zm),.024);
    if(d<res.x) res=vec2(d,float(i));
  }
  int k=int(clamp(floor(p.z/P+3.5),0.,6.));
  float v=weftU(k);
  if(v>0.){
    float z0=float(k-3)*P+.07*(1.-smoothstep(.82,1.,v)), head=headX(v), xm=sqrt(max(RL*RL-float(k-3)*P*float(k-3)*P,0.))+.1;
    float tip=v<.999?.13*smoothstep(.45,0.,p.x-head):0.;
    float y=HL+AMP*cos(3.14159*(p.x/P+3.+float(k)+1.))+tip;
    float lo=max(head,-xm);
    float d=rbox(vec3(max(lo-p.x,p.x-xm), abs(p.y-y)-.03, abs(p.z-z0)-.125),.024);
    if(d<res.x) res=vec2(d,10.+float(k));
  }
  return res;
}
float rim(vec3 p){
  float a=atan(p.z,p.x);
  float r=.155+.03*smoothstep(-.7,.7,sin(a*34.));
  return length(vec2(length(p.xz)-1.62,(p.y-.355)*1.15))-r;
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
  ring(ro,rd,vec3(0),1.78,1.68,.3,2);
  // 果酱面和樱桃
  { float t=(.2-ro.y)/rd.y; if(t>0.&&t<HT){ vec3 p=ro+rd*t; if(length(p.xz)<1.66) hit(t,vec3(0,1,0),4,vec4(p,0.)); } }
  { float a0,b0; if(slab(ro,rd,vec3(-1.6,.0,-1.6),vec3(1.6,.34,1.6),a0,b0)){
    for(int i=0;i<N(49);i++){
      float gx=float(i%7-3), gz=float(i/7-3);
      vec3 c=vec3(gx*.42+(h11(float(i))-.5)*.16+(mod(gz,2.)-.5)*.12, .175+.03*h11(float(i)+9.), gz*.4+(h11(float(i)+4.)-.5)*.16);
      if(length(c.xz)<1.5) sphere(ro,rd,c,.14,5,float(i));
    } } }
  // 派边和格子条
  { float a,b; if(slab(ro,rd,vec3(-1.85,.2,-1.85),vec3(1.85,1.45,1.85),a,b)){
    float t=max(a,.002);
    for(int s=0;s<N(110);s++){
      vec3 p=ro+rd*t; vec2 l=lattice(p); float r=rim(p), d=min(l.x,r);
      if(d<.0012){
        vec2 e=vec2(.002,-.002); vec3 n;
        if(r<l.x) n=normalize(e.xyy*rim(p+e.xyy)+e.yyx*rim(p+e.yyx)+e.yxy*rim(p+e.yxy)+e.xxx*rim(p+e.xxx));
        else n=normalize(e.xyy*lattice(p+e.xyy).x+e.yyx*lattice(p+e.yyx).x+e.yxy*lattice(p+e.yxy).x+e.xxx*lattice(p+e.xxx).x);
        if(t<HT) hit(t,n,3,vec4(p,r<l.x?-1.:l.y));
        break;
      }
      t+=d*.7; if(t>b||t>HT) break;
    } } }
  // 刷子
  obox(ro,rd,uBP+rotY(.6)*vec3(-.2,.04,0),rotY(.6),vec3(.14,.035,.2),8,0.);
  obox(ro,rd,uBP+vec3(0,.09,0),rotY(.6),vec3(.07,.055,.22),9,0.);
  capsule(ro,rd,uBP+vec3(.04,.14,-.02),uBP+vec3(1.05,.75,-.72),.055,10,0.);
  // 一碗樱桃、擀面杖
  ring(ro,rd,vec3(-2.75,0,-1.25),.66,.59,.34,2);
  for(int i=0;i<N(11);i++){ float a=float(i)*2.4, q=.14*sqrt(float(i)); sphere(ro,rd,vec3(-2.75+cos(a)*q,.3+.05*h11(float(i)+2.)-q*.12,-1.25+sin(a)*q),.14,5,float(i)+50.); }
  capsule(ro,rd,vec3(1.55,.19,-2.35),vec3(3.6,.19,-.75),.19,10,0.);
  capsule(ro,rd,vec3(1.2,.19,-2.62),vec3(1.55,.19,-2.35),.075,10,0.);
}`;

const material = `
Mat material(vec3 p){
  int m=HM; Mat r=mat0(vec3(.8));
  if(m==1){
    vec2 q=rotY(.18)[0].xz*p.x+rotY(.18)[2].xz*p.z;
    vec2 s=step(fract(q/.6),vec2(.5));
    vec3 white=vec3(.84,.83,.79), mid=vec3(.2,.36,.66), deep=vec3(.035,.1,.38);
    r.alb=s.x+s.y<.5?white:s.x+s.y<1.5?mid:deep;
    r.alb*=.9+.12*vn(q*vec2(160.,12.))+.08*vn(q*vec2(12.,160.));
    HN=normalize(HN+.22*vec3(sin(q.x*3.1+q.y*1.3)*vn(q*1.7),0.,sin(q.y*2.7-q.x)*vn(q*1.3+4.)));
  } else if(m==2){ r.alb=vec3(.86,.86,.83); r.spec=.06; r.rough=.01; if(abs(HU.y-.24)<.022) r.alb=vec3(.04,.12,.42); }
  else if(m==3){
    float g=vn3(p*14.), f=vn3(p*55.);
    r.alb=mix(vec3(.88,.62,.29),vec3(.93,.74,.42),g)*(.93+.1*f);
    if(HU.w<0.) r.alb=mix(r.alb,vec3(.66,.36,.11),smoothstep(.36,.5,p.y)*.55);
    r.trans=.04; r.spec=.015; r.rough=.3;
    HN=normalize(HN+.16*(vec3(vn3(p*40.),vn3(p*40.+5.),vn3(p*40.+9.))-.5));
    // 刷过蛋液的地方变深、发亮
    float gl=smoothstep(.04,-.04,dot(p.xz,vec2(-.83,.56))-uBrush);
    if(gl>0.){ vec3 gc=mix(vec3(.87,.47,.07),vec3(.6,.22,.025),smoothstep(.35,.72,vn3(p*7.)))*(.95+.1*f); r.alb=mix(r.alb,gc,gl); r.spec=mix(.015,.07,gl); r.rough=mix(.3,.07,gl); }
  } else if(m==4){ r.alb=mix(vec3(.3,.003,.01),vec3(.58,.018,.028),vn(p.xz*7.)); r.spec=.08; r.rough=.02; HN=normalize(HN+.5*(vec3(vn(p.xz*9.),.5,vn(p.xz*9.+7.))-.5)); }
  else if(m==5){ r.alb=vec3(.3,.004,.014)*(.8+.5*h11(HU.w)); r.spec=.09; r.rough=.015; }
  else if(m==8){ r.alb=vec3(.82,.6,.28)*(.7+.5*vn(vec2(p.x*90.+p.z*60.,p.y*8.))); r.spec=.04; r.rough=.1; }
  else if(m==9){ r.alb=vec3(.72,.73,.75); r.metal=1.; r.rough=.12; }
  else if(m==10){ r.alb=vec3(.58,.32,.12)*(.8+.35*vn(vec2((p.x-p.z)*5.,(p.y+p.x+p.z)*30.))); r.spec=.04; r.rough=.09; }
  return r;
}`;

const env = `
vec3 env(vec3 d){
  vec3 c=mix(vec3(.46,.36,.28),vec3(.62,.68,.82),smoothstep(-.1,.6,d.y));
  if(d.x>0.){ vec2 w=vec2(d.z,d.y)/d.x; float in_=smoothstep(.85,.8,abs(w.x-.1))*smoothstep(.45,.4,abs(w.y-.65)); c=mix(c,vec3(2.3,1.8,1.25),in_); }
  return c;
}`;

const L = norm([0.8, 0.5, 0.18]);
const WARP = (i) => -0.12 + i * 0.13;
const WEFT = [[1.05, 0.55], [1.72, 0.45], [2.18, 0.36], [2.52, 0.32], [2.82, 0.3], [3.08, 0.28], [3.3, 0.28]];
function state(t) {
  const wp = Array.from({ length: 7 }, (_, i) => seg(t, WARP(i), WARP(i) + 0.3, ease.arrive));
  const wf = WEFT.map(([s, d]) => seg(t, s, s + d, ease.move));
  const brush = keys(t, [[0, -2.4], [3.6, -2.4], [4.65, 1.95, ease.move]]);
  // 刷子沿 (-.83,.56) 方向扫过派面；扫之前停在画外，扫完抬起移开
  const inn = 1 - seg(t, 3.45, 3.75, ease.glide), out = seg(t, 4.55, 4.95, ease.glide), away = Math.min(1, inn + out);
  const sway = 0.2 * Math.sin((t - 3.6) * 9) * (1 - away);
  const along = brush + 0.04;
  const bp = [-0.83 * along + 0.56 * sway + inn * 2.6 - out * 1.5, 0.485 + away * 1.1, 0.56 * along + 0.83 * sway];
  const [h, yaw, pitch, tx, tz] = keys(t, [[0, [3.5, -0.3, 0.82, 0.0, 0.0]], [1.15, [1.85, -0.26, 0.74, 0.45, -0.85]], [2.1, [1.95, -0.2, 0.76, 0.1, -0.6]], [3.55, [3.95, 0.06, 0.82, 0.0, 0.0]], [DUR, [3.6, 0.24, 0.72, 0.0, 0.05]]]);
  const c = orbit([tx, 0.36, tz], yaw, pitch, h, 26);
  return { cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D, apert: 0.022, L, SUN: [3.3, 2.55, 1.7], sunR: 0.03, uWa: wp.slice(0, 4), uWb: [...wp.slice(4), 0], uFa: wf.slice(0, 4), uFb: [...wf.slice(4), 0], uBrush: brush, uBP: bp };
}

let R;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '编派', from: 0, to: DUR, what: '樱桃派上先落竖条，横条一上一下穿进去编成格子，刷子扫过刷上蛋液', view: '主角', hero: '樱桃派，占画面高八成', cam: '推近再拉开', why: '先看清一处穿法，再看整张网' }],
  events: [{ t: 0.1, what: '落竖条' }, { t: 1.05, what: '穿第一根横条' }, { t: 3.6, what: '刷蛋液' }],
  audio: null,
  async load() { R = tracer(W, H, { decl, scene, material, env, far: '80.', shfar: '20.', fps: FPS }); },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.72, vg: 0.35, con: 0.22 }); },
};
