// 182 绕物环带排字：正午草地上的热气球，腰间一圈布字带。一喷火解缆升空，气球转过身，“一路顺风”从背后绕到正面。
import { seg, ease, keys } from '/kit/lib.js';
import { tracer, orbit, norm } from './rt.js';
const W = 1920, H = 1080, FPS = 24, DUR = 6, Q = { passes: 32, spp: 5 };
const FIRE = 1.15, RB = 10.9, HB = 2.0;

const decl = `
uniform sampler2D D; uniform float lift,spin,flame,slack;
const float RB=${RB.toFixed(2)},HB=${HB.toFixed(2)};
vec3 C(){ return vec3(0.,15.2+lift,0.); }
float prof(vec2 p){ // 泪滴形：上面大圆，下面收到球口
  p.x=abs(p.x); p.y=-p.y; const float r1=8.,r2=1.9,h=10.4; float b=(r1-r2)/h,a=sqrt(1.-b*b); float k=dot(p,vec2(-b,a)); if(k<0.) return length(p)-r1; if(k>a*h) return length(p-vec2(0,h))-r2; return dot(p,vec2(a,b))-r1; }
float sdEnv(vec3 q){ vec2 pr=vec2(length(q.xz),q.y); float th=atan(q.x,q.z)-spin; float g=abs(sin(th*8.)); float d=prof(pr)-.22*pow(g,.6)*smoothstep(0.,4.,pr.x); return max(d,-10.1-q.y); }
float wave(float th){ return .55*sin(th+spin+1.25)+.16*sin(th*3.+T*2.2)+.08*sin(th*7.-T*3.1); }
`;

const scene = `
void envelope(vec3 ro,vec3 rd){
  vec3 oc=ro-C(); vec3 o1=oc-vec3(0,-2.,0); float b=dot(o1,rd), h=b*b-dot(o1,o1)+10.6*10.6; if(h<0.) return; h=sqrt(h);
  float t=max(-b-h,.01), te=min(-b+h,HT);
  for(int i=0;i<N(90);i++){ if(t>te) return; vec3 q=oc+rd*t; float d=sdEnv(q);
    if(d<.006){ const vec2 k=vec2(1,-1); const float e=.02; vec3 n=normalize(k.xyy*sdEnv(q+k.xyy*e)+k.yyx*sdEnv(q+k.yyx*e)+k.yxy*sdEnv(q+k.yxy*e)+k.xxx*sdEnv(q+k.xxx*e)); hit(t,n,2,vec4(q,0)); return; }
    t+=max(d*.85,.008); }
}
void band(vec3 ro,vec3 rd){
  vec3 oc=ro-C(); vec2 o2=oc.xz,d2=rd.xz; float A=dot(d2,d2),B=dot(o2,d2),Cc=dot(o2,o2)-RB*RB,h=B*B-A*Cc; if(h<0.) return; h=sqrt(h);
  for(int k=0;k<N(2);k++){ float t=(-B+(k==0?-h:h))/A; if(t<.01||t>HT) continue; vec3 q=oc+rd*t; float th=atan(q.x,q.z); float y=q.y+1.2-wave(th-spin);
    float u=fract((th-spin)/6.28318); float sc=abs(fract(u*48.)-.5)*2.; float low=-HB-.95*(1.-sc);        // 下沿一排小三角旗
    if(y>HB||y<low) continue; vec3 n=normalize(vec3(q.x,0,q.z)); float inside=dot(n,rd)>0.?1.:0.; hit(t,inside>0.?-n:n,3,vec4(u,y,inside,floor(u*48.))); return; }
}
void scene(vec3 ro,vec3 rd){
  if(rd.y<-1e-5){ float t=-ro.y/rd.y; if(t>.01&&t<HT) hit(t,vec3(0,1,0),1,vec4(ro+rd*t,t)); }
  vec3 c=C();
  envelope(ro,rd);
  { float a,b; if(slab(ro,rd,vec3(-90,0,-75),vec3(90,9,-42),a,b)){ for(int i=0;i<N(16);i++){ float f=float(i); float x=-78.+f*10.4+4.*h11(f); if(abs(x)<9.) x+=18.; float z=-52.-18.*h11(f+3.); float r=2.2+1.8*h11(f+7.);
        ellipsoid(ro,rd,vec3(x,r*1.25,z),vec3(r,r*1.2,r),9,0.); ellipsoid(ro,rd,vec3(x+r*.75,r*.8,z+1.),vec3(r*.7,r*.8,r*.7),9,0.); ellipsoid(ro,rd,vec3(x-r*.7,r*.7,z+1.5),vec3(r*.65,r*.7,r*.65),9,0.); } } }
  { float a,b; if(slab(ro,rd,vec3(-44,0,-22.4),vec3(44,2.3,-21.6),a,b)){ box(ro,rd,vec3(0,1.55,-22),vec3(44,.14,.1),10,vec4(0)); box(ro,rd,vec3(0,.75,-22),vec3(44,.14,.1),10,vec4(0));
        float x=(ro.x+rd.x*a); float base=floor(x/2.2); float dr=rd.x>0.?1.:-1.; for(int i=0;i<N(5);i++){ float cx=(base+float(i-1)*dr+.5)*2.2; if(abs(cx)<44.) box(ro,rd,vec3(cx,1.05,-22),vec3(.18,1.05,.16),10,vec4(0)); } } }
  band(ro,rd);
  // 字带的吊绳
  { float a,b; if(slab(ro,rd,c-vec3(10,3.5,10),c+vec3(10,9,10),a,b)) for(int i=0;i<N(10);i++){ float th=float(i)*.62831853+spin+.2; vec3 s=vec3(sin(th),0,cos(th));
      capsule(ro,rd,c+s*RB+vec3(0,HB-1.2+wave(th-spin),0),c+s*5.35+vec3(0,6.1,0),.045,5,0.); } }
  // 吊篮、吊索、燃烧器
  vec3 bk=vec3(0,1.45+lift,0);
  obox(ro,rd,bk,rotY(spin*.35+.5),vec3(1.45,1.15,1.45),4,0.);
  { mat3 M=rotY(spin*.35+.5); for(int i=0;i<N(4);i++){ vec3 a=M*vec3(i<2?1.45:-1.45,1.15,(i==0||i==2)?1.45:-1.45); vec3 b2=M*vec3(i<2?-1.45:1.45,1.15,(i==0||i==3)?1.45:-1.45);
        capsule(ro,rd,bk+a,c+normalize(vec3(a.x,0,a.z))*1.95+vec3(0,-10.05,0),.055,5,0.);
        capsule(ro,rd,bk+a,bk+(i==0?M*vec3(1.45,1.15,-1.45):i==1?M*vec3(1.45,1.15,1.45):i==2?M*vec3(-1.45,1.15,-1.45):M*vec3(-1.45,1.15,1.45)),.17,6,0.); } }
  cyl(ro,rd,bk+vec3(0,2.55,0),bk+vec3(0,3.05,0),.42,7,0.);
  if(flame>.01){ vec3 f=bk+vec3(0,3.1,0); float fl=flame*(1.+.12*sin(T*47.)+.08*sin(T*71.));
    ellipsoid(ro,rd,f+vec3(.07*sin(T*33.),1.7*fl,0),vec3(.85*fl,2.15*fl,.85*fl),8,0.); }
  // 两条系留绳：解开后软下来落到草地上
  for(int i=0;i<N(2);i++){ float sd=i==0?1.:-1.; vec3 a=bk+vec3(sd*1.45,0,.3); vec3 stake=vec3(sd*7.8,0,2.5);
    vec3 end=mix(a,stake+vec3(-sd*2.4,.12,1.2),slack); vec3 mid=mix(mix(a,stake,.5)-vec3(0,.25,0),mix(end,stake,.5)*vec3(1,0,1)+vec3(0,.15,0),slack);
    capsule(ro,rd,end,mid,.075,6,0.); capsule(ro,rd,mid,stake,.075,6,0.); cyl(ro,rd,stake-vec3(0,.2,0),stake+vec3(0,.7,0),.17,7,0.); }
}`;

const material = `
vec3 hill(vec3 d){ return vec3(.30,.47,.62); }
Mat material(vec3 p){
  Mat m=mat0(vec3(.5));
  if(HM==1){ float a=fbm(p.xz*.16), b=fbm(p.xz*1.7); vec3 g=mix(vec3(.055,.17,.018),vec3(.19,.36,.035),a); g*=.7+.6*b;
    vec2 cell=floor(p.xz*1.15); vec2 f=fract(p.xz*1.15)-.5-.34*(vec2(h21(cell),h21(cell+7.))-.5); float k=h21(cell+3.);
    if(k>.86&&length(f)<.13) g=k>.95?vec3(.85,.62,.02):vec3(.82,.82,.76);
    float fog=smoothstep(130.,900.,HU.w); g=mix(g,vec3(dot(g,vec3(.3,.6,.1))),.18); m.alb=g*(1.-fog); m.emit=vec3(.14,.29,.19)*fog; }
  else if(HM==2){ vec3 q=HU.xyz; float th=atan(q.x,q.z)-spin; float gore=mod(floor(th*16./6.28318+.001),2.);
    vec3 red=vec3(.62,.028,.012), cream=vec3(.86,.80,.64); m.alb=gore<.5?red:cream;
    if(q.y>5.9) m.alb=vec3(.83,.45,.015); if(q.y<-7.2) m.alb=vec3(.83,.45,.015); if(q.y<-9.2) m.alb=vec3(.025,.045,.16);
    float seam=smoothstep(.0,.05,abs(sin(th*8.))); m.alb*=.72+.28*seam; m.alb*=1.-.18*step(.94,fract(q.y*.62));
    m.spec=.035; m.rough=.18; m.trans=.12; m.emit=vec3(2.6,.9,.2)*flame*smoothstep(-2.,-10.,q.y)*1.1*m.alb; }
  else if(HM==3){ float u=HU.x, y=HU.y; bool in1=HU.z>.5; vec3 cream=vec3(.90,.83,.60);
    if(y<-HB){ int k=int(mod(HU.w,3.)); m.alb=k==0?vec3(.62,.028,.012):k==1?vec3(.02,.20,.40):vec3(.83,.45,.015); }
    else { vec4 tx=textureLod(D,vec2(u,(HB-y)/(2.*HB)),0.); vec3 ink=vec3(.012,.028,.12);
      m.alb=mix(cream,ink,tx.r*(in1?.28:1.)); float edge=step(HB-.34,abs(y)); m.alb=mix(m.alb,vec3(.60,.025,.012),edge); m.alb*=.95+.08*vn(vec2(u*900.,y*14.)); }
    if(in1) m.alb*=.8; m.trans=.3; m.spec=.025; m.rough=.3; }
  else if(HM==4){ vec3 q=HU.xyz; float u=(abs(q.x)>.98*1.45?q.z:q.x)*5.5, v=q.y*7.; float wk=sin((u+floor(v)*.5)*6.28318*.5)*.5+.5; float row=abs(fract(v)-.5)*2.;
    m.alb=mix(vec3(.12,.05,.012),vec3(.46,.24,.07),wk*(1.-row*row*.7)); if(q.y>.75) m.alb=vec3(.16,.05,.02); m.spec=.03; }
  else if(HM==5){ m.alb=vec3(.035,.03,.028); }
  else if(HM==6){ m.alb=vec3(.42,.27,.11)*(.8+.4*vn(p.xz*9.+p.y*9.)); }
  else if(HM==7){ m.alb=vec3(.7,.72,.74); m.metal=1.; m.rough=.18; }
  else if(HM==9){ m.alb=mix(vec3(.025,.10,.015),vec3(.12,.26,.03),vn(p.xy*1.7+p.z))*(.7+.6*vn(p.xz*3.+p.y*2.)); m.trans=.15; float fog=smoothstep(90.,600.,length(p.xz)); m.alb*=1.-fog; m.emit=vec3(.14,.29,.19)*fog; }
  else if(HM==10){ m.alb=vec3(.72,.70,.64); }
  else if(HM==8){ float k=clamp((p.y-(lift+4.55))/2.4,0.,1.); m.alb=vec3(0.); m.emit=mix(vec3(9.,6.5,2.6),vec3(3.2,.75,.05),sqrt(k))*(.8+.4*vn(vec2(p.x*7.,p.y*5.-T*19.))); }
  return m;
}`;

const env = `
vec3 env(vec3 d){
  float y=max(d.y,0.);
  vec3 sky=mix(vec3(.50,.72,.92),vec3(.045,.19,.62),pow(min(y*1.7,1.),.62));
  vec2 p=d.xz/(y+.22); float c=fbm(p*1.35+vec2(3.1,T*.012)); float c2=fbm(p*3.4+11.);
  float cov=smoothstep(.50,.74,c+.22*(c2-.5)); vec3 cl=mix(vec3(.62,.70,.83),vec3(1.12,1.10,1.06),smoothstep(.55,.85,c2+c-.5));
  sky=mix(sky,cl,cov*smoothstep(.015,.12,y));
  float az=atan(d.x,d.z); float h1=.045+.03*sin(az*3.1+1.)+.014*sin(az*9.3)+.004*sin(az*41.);
  float h2=.022+.016*sin(az*5.3+4.)+.007*sin(az*17.)+.0035*abs(sin(az*140.));
  if(d.y<h1) sky=vec3(.24,.40,.60);
  if(d.y<h2) sky=vec3(.10,.24,.20)+vec3(.02,.05,.0)*vn(d.xy*300.);
  if(d.y<0.) sky=vec3(.09,.17,.05);
  return sky;
}`;

// —— 字带：按实际字宽排一整圈 ——
let UC = 0;
function textCanvas() {
  const cv = document.createElement('canvas'); cv.width = 4096; cv.height = Math.round(4096 * (2 * HB) / (2 * Math.PI * RB));
  const g = cv.getContext('2d'), H2 = cv.height; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, H2); g.fillStyle = '#fff'; g.textBaseline = 'middle';
  const font = `900 ${Math.round(H2 * 0.74)}px "Microsoft YaHei"`, parts = ['一路顺风', '★', '平安归来', '★'], gap = H2 * 0.55;
  g.font = font; const w = parts.map((s) => [...s].reduce((a, c) => a + g.measureText(c).width * 1.04, 0));
  const k = cv.width / (w.reduce((a, b) => a + b, 0) + gap * parts.length);
  let x = gap / 2;
  parts.forEach((s, i) => {
    if (i === 0) UC = ((x + w[0] / 2) * k) / cv.width;
    for (const c of s) { const cw = g.measureText(c).width * 1.04; g.save(); g.translate(x * k, H2 / 2 + 6); g.scale(k, 1); g.fillText(c, 0, 0); g.restore(); x += cw; }
    x += gap;
  });
  return cv;
}

const L = norm([0.42, 0.74, 0.52]);
function state(t) {
  const lift = keys(t, [[0, 0], [FIRE + 0.1, 0], [2.5, 1.4, ease.glide], [DUR, 8.2, ease.linear]]);
  const bob = 0.06 * Math.sin(t * 2.4) * seg(t, FIRE, FIRE + 1);
  const target = -UC * Math.PI * 2;
  // 喷火以后整只气球转过身来，“一路顺风”从背后绕到正面，放慢停在眼前
  const spin = target + keys(t, [[0, 3.75], [FIRE, 3.5, ease.linear], [3.85, 0.16, ease.glide], [DUR, -0.3, ease.linear]]);
  const flame = seg(t, FIRE - 0.15, FIRE + 0.1, ease.arrive) * (1 - 0.75 * seg(t, 2.5, 2.9)) + 0.55 * seg(t, 3.9, 4.0) * (1 - seg(t, 4.7, 4.9));
  // 机位跟着气球往上抬一多半，地面慢慢落下去，吊篮始终在画面里
  const [h, yaw, pitch] = keys(t, [[0, [27, 0.16, -0.085]], [FIRE, [26.6, 0.15, -0.085], ease.linear], [3.8, [25.6, 0.04, -0.11], ease.glide], [DUR, [25.4, -0.05, -0.15], ease.glide]]);
  const c = orbit([0, 11.9 + lift * 0.93, 0], yaw, pitch, h, 30);
  const eye = [c.cP[0], Math.max(1.6, c.cP[1]), c.cP[2]];
  return { cP: eye, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D - 8, apert: 0.12, L, SUN: [3.0, 2.75, 2.4], sunR: 0.012, lift: lift + bob, spin, flame, slack: seg(t, FIRE, FIRE + 0.45, ease.leave) };
}

let R, tex;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '升空', from: 0, to: DUR, what: '燃烧器喷火，系留绳脱开，气球升起并转身，字带从背后绕到正面读出“一路顺风”', view: '主角', hero: '热气球，占画面高八成', cam: '跟随', why: '升起和转身一口气看完' }],
  events: [{ t: FIRE, what: '喷火解缆' }, { t: 2.4, what: '离地转身' }, { t: 3.85, what: '一路顺风停在正面' }],
  audio: null,
  async load() {
    await document.fonts.load('900 200px "Microsoft YaHei"');
    R = tracer(W, H, { decl, scene, material, env, far: '900.', shfar: '60.', fps: FPS });
    tex = R.G.image(textCanvas());
  },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.95, vg: 0.35 }, { D: tex }); },
};
