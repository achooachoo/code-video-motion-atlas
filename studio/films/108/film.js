// 108 雨雪与飘尘：大雪天，一阵横风把大雪人的红桶帽掀起来，扣到小雪人头上。雪分十层：近的大而快而虚，远的小而慢；经过暖灯时亮一下。
import { renderer } from './common.js';
import { seg, ease, keys, clamp, lerp } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.5, LIFT = 2.3, LAND = 3.5;

// 横风（米/秒）和它累积的位移：雪、围巾、帽子都听它的
const wind = (t) => keys(t, [[0, 0.1], [1.85, 0.12], [2.4, 2.5, ease.move], [3.2, 2.1], [4.2, 0.2, ease.move], [DUR, 0.1]]);
const STEP = 1 / 240, DRIFT = [0];
for (let i = 1; i <= Math.ceil((DUR + 0.3) / STEP); i++) DRIFT.push(DRIFT[i - 1] + wind((i - 0.5) * STEP) * STEP);
const drift = (t) => { const u = clamp(t / STEP, 0, DRIFT.length - 1.001), i = Math.floor(u); return lerp(DRIFT[i], DRIFT[i + 1], u - i); };

const BIG = -0.62, SMALL = 0.92;
const ON_BIG = [BIG, 1.73, 0.0], ON_SMALL = [SMALL, 1.17, 0.04];
function hat(t) {
  if (t < LIFT) { const w = seg(t, 1.9, LIFT); return [...ON_BIG, Math.sin(t * 34) * 0.09 * w - 0.14 * w * w]; }
  const u = seg(t, LIFT, LAND);
  if (u < 1) return [lerp(ON_BIG[0], ON_SMALL[0], u), lerp(ON_BIG[1], ON_SMALL[1], u) + Math.sin(u * Math.PI) * 0.62, lerp(ON_BIG[2], ON_SMALL[2], u) + Math.sin(u * Math.PI) * 0.25, lerp(-0.14, -Math.PI * 2, ease.glide(u))];
  // 落下先弹一下，再往下一滑盖住眼睛
  const k = t - LAND, bounce = Math.abs(Math.sin(k * 16)) * 0.07 * Math.exp(-k * 7);
  const slide = ease.arrive(seg(t, LAND + 0.45, LAND + 0.62)) * 0.115;
  return [SMALL, ON_SMALL[1] + bounce - slide, ON_SMALL[2] + slide * 0.35, Math.sin(k * 14) * 0.2 * Math.exp(-k * 4) + slide * 0.9];
}

const scene = {
  pre: `
#define STEPS 170
#define STEPK .82
#define FAR 40.
#define SHFAR 6.
#define SHK 7.
#define AOS 1.1
#define EPS .0005
#define SHOFF .012
uniform float T, windX, W_; uniform vec4 hat, head; uniform vec3 tail[6];
const vec3 SUN=vec3(-.35,.82,.45), SUNC=vec3(.95,.97,1.0), SKYC=vec3(.62,.71,.86), GNDC=vec3(.5,.53,.6);
const vec3 EYE=vec3(0,1.28,5.3), AT=vec3(0,1.04,0), LAMP=vec3(-1.86,2.06,.15);
`,
  body: `
float snowball(vec3 p,float r){ return length(p)-r-.014*vn3(p*11.)-.004*vn3(p*37.); }
vec2 man(vec3 p,float s,float yaw,float tilt){
  vec2 r=vec2(1e9,0); vec3 q=p/s;
  add(r,smin(snowball(q-vec3(0,.4,0),.47),snowball(q-vec3(0,1.02,0),.33),.06)*s,2.);
  vec3 h=q-vec3(0,1.48,0); h.xz=rot(yaw)*h.xz; h.xy=rot(tilt)*h.xy;
  add(r,snowball(h,.245)*s,2.);
  for(int i=Z;i<2;i++){ float sx=i==0?-.085:.085; add(r,(length(h-vec3(sx,.045,.232))-.032)*s,10.); }
  add(r,cone(h,vec3(0,-.02,.23),vec3(.02,-.04,.52),.05,.008)*s,11.);
  for(int i=Z;i<5;i++){ float a=(float(i)-2.)*.26; add(r,(length(h-vec3(sin(a)*.14,-.12+.055*a*a*2.,.205))-.017)*s,10.); }
  for(int i=Z;i<3;i++){ float fi=float(i); add(r,(length(q-vec3(0,1.14-fi*.14,.31+.01*fi))-.032)*s,10.); }
  for(int i=Z;i<2;i++){ float sx=i==0?-1.:1.; vec3 a=vec3(sx*.28,1.08,0), b=vec3(sx*.68,1.28+.07*sin(T*5.+sx)*min(W_,1.5),.04);
    add(r,cap(q,a,b,.022)*s,12.); add(r,cap(q,mix(a,b,.72),b+vec3(sx*.02,.16,.02),.013)*s,12.); add(r,cap(q,mix(a,b,.82),b+vec3(sx*.14,-.02,.03),.012)*s,12.); }
  return r;
}
vec2 pines(vec3 p){
  const float C=1.7; vec2 id=floor(p.xz/C); vec2 c=(id+.5)*C+(vec2(h2(id),h2(id+7.))-.5)*.1;
  float border=C*.5-max(abs(p.x-(id.x+.5)*C),abs(p.z-(id.y+.5)*C))+.04;
  if(c.y>-4.6||h2(id+3.)<.25) return vec2(border,0);
  float h=1.45+1.65*h2(id+9.); vec3 q=p-vec3(c.x,0,c.y);
  float d=1e9; for(int i=Z;i<4;i++){ float fi=float(i), y0=h*(.12+.2*fi); d=min(d,cone(q,vec3(0,y0,0),vec3(0,y0+h*.34,0),h*(.25-.047*fi),.03)); }
  return vec2(min(d*.85,border),d*.85<border?20.:0.);
}
vec2 map(vec3 p){
  float mound=.1*vn(p.xz*1.3)+.3*vn(p.xz*.4)*smoothstep(-1.5,-4.,p.z);
  vec2 r=vec2((p.y-mound+.04)*.85,1.);
  if(p.z<-3.6){ vec2 f=pines(p); if(f.x<r.x) r=f; } else r.x=min(r.x,p.z+3.7);
  { float bd=length(p-vec3(${BIG},.95,0))-1.25; if(bd<.3){ vec2 m=man(p-vec3(${BIG},0,0),1.,head.x,head.y); if(m.x<r.x) r=m; } else r.x=min(r.x,bd); }
  { float bd=length(p-vec3(${SMALL},.6,0))-.85; if(bd<.3){ vec2 m=man(p-vec3(${SMALL},0,0),.66,head.z,head.w); if(m.x<r.x) r=m; } else r.x=min(r.x,bd); }
  // 红桶帽
  { vec3 q=p-hat.xyz; if(length(q)<.5){ q.xy=rot(hat.w)*q.xy; float d=cone(q,vec3(0,-.06,0),vec3(0,.2,0),.2,.145); d=max(d,-cone(q,vec3(0,-.2,0),vec3(0,.14,0),.18,.11)); d=max(d,-.075-q.y); add(r,d,13.); add(r,torus(q-vec3(0,-.075,0),vec2(.212,.016)),14.); add(r,torus(q-vec3(0,.02,0),vec2(.186,.01)),14.); } else r.x=min(r.x,length(q)-.3); }
  // 红围巾和飘尾
  add(r,torus((p-vec3(${BIG},1.29,0))*vec3(1,1.15,1),vec2(.235,.062)),15.);
  { float d=1e9; for(int i=Z;i<5;i++) d=min(d,cap(p,tail[i],tail[i+1],.058-.004*float(i))); add(r,d,15.); }
  // 路灯
  { vec3 q=p-vec3(-2.11,0,.15); add(r,cyl(q-vec3(0,1.17,0),.035,1.17),16.); add(r,cap(q,vec3(0,2.3,0),vec3(.25,2.28,0),.024),16.); add(r,max(cone(p,LAMP+vec3(0,.19,0),LAMP+vec3(0,.04,0),.03,.17),LAMP.y+.03-p.y),16.); add(r,sdSphere(p-LAMP+vec3(0,.015,0),.09),17.); add(r,sdSphere(q-vec3(0,2.36,0),.055),16.); }
  return r;
}
vec3 sky(vec3 rd){ return mix(vec3(.5,.56,.66),vec3(.26,.33,.46),clamp(rd.y*3.5,0.,1.))*(.9+.2*fbm(rd.xy*5.+vec2(T*.02,0))); }
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(vec3(.9,.93,.98)),.7);
  if(id==1){ s.al*=.94+.1*fbm(p.xz*4.); }
  else if(id==2){ s.al=lin(vec3(.93,.95,.99))*(.93+.12*vn3(p*23.)); s.rough=.6; }
  else if(id==10){ s.al=vec3(.012); s.rough=.3; }
  else if(id==11){ s.al=lin(vec3(.98,.46,.04))*(.82+.3*step(.3,fract(p.z*34.))); s.rough=.45; }
  else if(id==12){ s.al=lin(vec3(.3,.18,.09))*(.8+.4*vn3(p*40.)); s.rough=.8; }
  else if(id==13){ s.al=lin(vec3(.9,.14,.05)); s.rough=.16; }
  else if(id==14){ s.al=vec3(.55,.57,.6); s.metal=1.; s.rough=.3; }
  else if(id==15){ s.al=lin(vec3(.86,.1,.05))*(.78+.32*step(.5,fract((p.x+p.y)*30.))); s.rough=.9; }
  else if(id==16){ s.al=lin(vec3(.08,.13,.14)); s.rough=.25; s.metal=.4; if(n.y>.7) { s.al=lin(vec3(.93,.95,.99)); s.metal=0.; } }
  else if(id==17){ s.al=vec3(.5); s.emi=vec3(7.,4.6,2.); }
  else if(id==20){ s.al=lin(vec3(.06,.22,.15))*(.8+.5*vn3(p*7.)); float sn=smoothstep(.3,.6,n.y+(vn3(p*5.)-.5)*.7); s.al=mix(s.al,lin(vec3(.88,.92,.98)),sn); }
  // 暖灯照到的地方
  vec3 d=LAMP-p; float dd=dot(d,d); s.emi+=s.al*vec3(1.,.62,.26)*max(dot(n,d/sqrt(dd)),0.)*smoothstep(.35,.8,d.y/sqrt(dd))*3.4/(1.+dd);
  return s;
}
void camRay(vec2 px,out vec3 ro,out vec3 rd){ pinhole(px,EYE,AT,28.5,.022,5.3,ro,rd); }
// 十层雪：每层是一张面向镜头的平面，上面按格子撒雪片
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){
  vec3 z=normalize(AT-EYE), x=normalize(cross(z,vec3(0,1,0)));
  col=mix(col,vec3(.46,.52,.62),clamp((t-7.)*.045,0.,.55));
  // 灯泡周围的光晕
  float near_=clamp(dot(LAMP-ro,rd),0.,t+.3); float halo=length(ro+rd*near_-LAMP); col+=vec3(1.,.66,.3)*(exp(-halo*halo*40.)*.32+exp(-halo*halo*2.6)*.09);
  float D[10]=float[10](16.,12.,9.,7.2,6.1,4.8,3.9,3.0,2.2,1.4);
  for(int k=Z;k<10;k++){
    float d=D[k]; float s=d/dot(rd,z); if(s>t) continue;
    vec3 P=ro+rd*s; float fk=float(k);
    float c=.13+d*.014;
    vec2 q=vec2(dot(P-EYE,x)-windX*(.8+.35*h1(fk+2.)), P.y+T*(.42+.12*h1(fk+5.)))+vec2(h1(fk)*7.,h1(fk+1.)*7.);
    vec2 id=floor(q/c);
    if(h2(id+fk*13.)<(d<2.5?.8:.38)) continue;
    vec2 cen=(id+.3+.4*vec2(h2(id+3.),h2(id+9.+fk)))*c; cen.x+=sin(T*2.1+h2(id)*6.28)*c*.08;
    float r=.0075+.009*h2(id+21.); if(d<2.5) r*=.8;
    float bl=.004+.02*abs(d-5.3)/5.3;
    r=min(r,c*.28-bl*.5);
    float a=smoothstep(r+bl,r-bl,length(q-cen))*clamp(r*r/((r+bl*.55)*(r+bl*.55))*1.5,0.,.96);
    if(a<=0.) continue;
    vec3 L=P-LAMP; float cone_=smoothstep(.4,.85,-L.y/length(L))/(1.+dot(L,L)*.8)+exp(-dot(L,L)*5.);
    vec3 fc=mix(vec3(.9,.94,1.02),vec3(2.6,1.75,.8),clamp(cone_*2.,0.,1.));
    col=mix(col,fc,a);
  }
  return col;
}`,
};

let R, P;
const vars = (t) => {
  const w = wind(t), tail = new Float32Array(18);
  // 围巾尾巴：风小时垂着，风大时扬起来甩
  const lift = clamp(w / 2.4, 0, 1);
  let x = BIG + 0.2, y = 1.29, z = 0.14;
  for (let i = 0; i < 6; i++) {
    tail.set([x, y, z], i * 3);
    const a = lerp(-1.45, -0.05, lift) + Math.sin(t * (6 + 9 * lift) - i * 1.1) * (0.06 + 0.3 * lift) * (i / 5 + 0.2);
    x += Math.cos(a) * 0.11 + 0.012; y += Math.sin(a) * 0.11; z += 0.028 - i * 0.004;
  }
  const look = keys(t, [[0, -0.08], [LIFT, -0.08], [2.9, -0.55, ease.move], [LAND, -0.7, ease.move], [4.45, -0.7], [4.85, -0.05, ease.move]]);
  const headBig = [look, keys(t, [[0, 0], [LIFT, 0], [2.55, 0.14, ease.arrive], [LAND, 0.02, ease.move], [4.85, -0.11, ease.move]])];
  const k = t - LAND;
  const headSmall = [keys(t, [[0, 0.1], [2.6, 0.42, ease.move], [LAND, 0.35], [4.3, 0.1], [4.6, -0.28, ease.move], [5.0, 0.3, ease.move], [DUR, 0.02, ease.move]]), k > 0 ? Math.sin(k * 15) * 0.12 * Math.exp(-k * 5) : 0];
  return { T: t, windX: drift(t), W_: w, hat: hat(t), head: [...headBig, ...headSmall], arrays3: { tail } };
};

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '雪地', from: 0, to: DUR, what: '横风把大雪人的帽子刮到小雪人头上', hero: '两个雪人和分层的雪', cam: '停', why: '机位不动才看得出各层雪速不同' }],
  events: [{ t: 2.0, what: '起风' }, { t: LIFT, what: '帽子飞起' }, { t: LAND, what: '扣到小雪人头上' }],
  async load() { R = renderer(W, H); P = R.compile(scene); this.loc = R.G.g.getUniformLocation(P.p, 'tail[0]'); },
  draw(ctx, t) {
    const g = R.G.g, loc = this.loc;
    R.shoot(ctx, t, P, (ts) => { const v = vars(ts); g.useProgram(P.p); g.uniform3fv(loc, v.arrays3.tail); delete v.arrays3; return v; }, { samples: 24, shutter: 0.55, exposure: 0.95, vignette: 0.25, sat: 1.1, bloom: 0.3, cut: 1.1 });
  },
};
