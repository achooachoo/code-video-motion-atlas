// 183 机械翻点阵列：雪场的翻点指示牌，一个雪球砸上来，从落点往外一圈圈只翻该变色的圆片，箭头变成“开放”。
import { seg, ease, keys, hash } from '/kit/lib.js';
import { tracer, orbit, norm } from './rt.js';
const W = 1920, H = 1080, FPS = 24, DUR = 4.625, Q = { passes: 32, spp: 5 };
const HIT = 1.15, COLS = 36, ROWS = 18, IMPACT = [-6.5, -2.0];   // 落点（以牌心为原点，一格一个单位）

const decl = `
uniform sampler2D D; uniform float slide, fly, shake;
const float HIT=${HIT.toFixed(3)};
const vec2 IM=vec2(${IMPACT[0].toFixed(2)},${IMPACT[1].toFixed(2)});
// 每枚圆片：R 原状态 G 新状态 B 起翻时刻（相对落点时刻，百分之一秒）
float discAng(ivec2 c, out float on){
  vec4 d=texelFetch(D,c,0); float a0=d.r>.5?0.:3.14159265; on=d.r;
  if(abs(d.r-d.g)<.5) return a0;
  float u=(T-HIT-d.b*2.55)/.24; if(u<=0.) return a0;
  float k=u<1.?u*u*(3.-2.*u):1.+.13*exp(-(u-1.)*3.)*sin((u-1.)*9.); return a0+3.14159265*k;
}
void cone(vec3 ro,vec3 rd,vec3 base,float r,float h,int m,float w){ // 尖朝上的圆锥
  vec3 o1=ro-base-vec3(0,h,0); float k=r/h; k*=k;
  float A=dot(rd.xz,rd.xz)-k*rd.y*rd.y, B=dot(o1.xz,rd.xz)-k*o1.y*rd.y, C=dot(o1.xz,o1.xz)-k*o1.y*o1.y, q=B*B-A*C; if(q<0.) return; q=sqrt(q);
  for(int i=0;i<N(2);i++){ float t=(-B+(i==0?-q:q))/A; if(t<.01||t>HT) continue; vec3 p=o1+rd*t; if(p.y>0.||p.y<-h) continue; hit(t,normalize(vec3(p.x,-k*p.y,p.z)),m,vec4(base+vec3(0,h,0)+p,w)); return; }
}
`;

const scene = `
void discs(vec3 ro,vec3 rd){
  float a,b; if(!slab(ro,rd,vec3(-18.,-9.,-.52),vec3(18.,9.,.52),a,b)) return; a=max(a,.001); b=min(b,HT);
  ivec2 last=ivec2(-99);
  int steps=int(clamp(ceil((b-a)*length(rd.xy)/.45),1.,7.))*ONE;
  for(int s=0;s<=steps;s++){
    vec3 q=ro+rd*mix(a,b,float(s)/float(max(steps,1))); ivec2 c=ivec2(floor(q.x+18.),floor(9.-q.y));
    if(c==last||c.x<0||c.y<0||c.x>=36||c.y>=18) continue; last=c;
    vec3 cen=vec3(float(c.x)-17.5,8.5-float(c.y),0.); float on; float th=discAng(c,on);
    vec3 n=vec3(0.,sin(th),cos(th));
    float t0=HT; cyl(ro,rd,cen-n*.045,cen+n*.045,.455,2,0.);
    if(HT<t0){ float side=dot(HN,n); HU=vec4(ro+rd*HT-cen, side>.9?1.:side<-.9?-1.:0.); }
  }
}
void pine(vec3 ro,vec3 rd,vec3 p,float s){
  float a,b; if(!slab(ro,rd,p-vec3(3.6*s,0,3.6*s),p+vec3(3.6*s,12.*s,3.6*s),a,b)) return;
  cone(ro,rd,p+vec3(0,1.*s,0),3.4*s,5.*s,8,0.); cone(ro,rd,p+vec3(0,3.6*s,0),2.7*s,4.6*s,8,1.); cone(ro,rd,p+vec3(0,6.2*s,0),2.*s,4.4*s,8,2.);
}
void scene(vec3 ro,vec3 rd){
  if(rd.y<-1e-5){ float t=(-17.-ro.y)/rd.y; if(t>.01&&t<HT){ vec3 p=ro+rd*t; hit(t,normalize(vec3((vn(p.xz*.11)-.5)*.35,1.,(vn(p.xz*.11+9.)-.5)*.35)),1,vec4(p,t)); } }
  vec3 sh=vec3(shake,0,0); vec3 o1=ro-sh;
  discs(o1,rd);
  box(o1,rd,vec3(0,0,-1.1),vec3(18.6,9.6,.45),3,vec4(0));
  box(o1,rd,vec3(0,9.75,-.45),vec3(19.3,.75,1.15),4,vec4(0)); box(o1,rd,vec3(0,-9.75,-.45),vec3(19.3,.75,1.15),4,vec4(0));
  box(o1,rd,vec3(18.6,0,-.45),vec3(.7,9.2,1.15),4,vec4(0)); box(o1,rd,vec3(-18.6,0,-.45),vec3(.7,9.2,1.15),4,vec4(0));
  // 牌顶的积雪和垂下来的冰溜
  { float a,b; if(slab(o1,rd,vec3(-21,8.5,-2.6),vec3(21,13.5,1.8),a,b)) for(int i=0;i<N(15);i++){ float f=float(i); ellipsoid(o1,rd,vec3(-18.+f*2.57,10.5+.25*h11(f),-.45),vec3(2.,.75+.55*h11(f+2.),1.25),5,0.); } }
  { float a,b; if(slab(o1,rd,vec3(-20,-13,0),vec3(20,-10,1),a,b)) for(int i=0;i<N(12);i++){ float f=float(i); float x=-18.+f*3.2+1.4*h11(f+5.); cone(o1,rd,vec3(x,-10.4,.45),.0,.01,6,0.); capsule(o1,rd,vec3(x,-10.4,.45),vec3(x,-11.0-1.3*h11(f+8.),.45),.09,6,0.); } }
  // 两根朱红立柱
  for(int i=0;i<N(2);i++){ float x=i==0?-13.:13.; cyl(o1,rd,vec3(x,-18,-1.3),vec3(x,-9.8,-1.3),.75,7,0.); cyl(o1,rd,vec3(x,-17.2,-1.3),vec3(x,-16.2,-1.3),1.25,4,0.); ellipsoid(o1,rd,vec3(x,-17.,-1.3),vec3(2.8,.9,2.6),5,0.); }
  // 远处的松树
  if(rd.z<0.){ for(int i=0;i<N(14);i++){ float f=float(i); float x=-91.+f*14.+6.*h11(f+1.); float z=-55.-45.*h11(f+2.); pine(ro,rd,vec3(x,-17.,z),1.05+1.0*h11(f+4.)); } }
  // 缆车：钢缆和慢慢上行的吊椅
  capsule(ro,rd,vec3(-90,1.5,-48),vec3(90,30,-48),.14,9,0.);
  for(int i=0;i<N(4);i++){ float x=mod(float(i)*34.+T*5.5+8.,136.)-68.; vec3 c=vec3(x,1.5+(x+90.)*.1583,-48.);
    capsule(ro,rd,c,c-vec3(0,5.2,0),.13,9,0.); box(ro,rd,c-vec3(0,5.6,0),vec3(1.9,.22,.8),7,vec4(0)); box(ro,rd,c-vec3(0,4.7,.75),vec3(1.9,.7,.14),7,vec4(0)); }
  // 雪球：飞来、砸扁粘住、滑落
  if(T<HIT){ float u=clamp((T-(HIT-.55))/.55,0.,1.); if(T>HIT-.55){ vec3 p=mix(vec3(-24.,-7.,34.),vec3(IM,1.2),u)+vec3(0,sin(u*3.14159)*4.,0); sphere(ro,rd,p,1.55,10,1.); } }
  else { float e=1.-exp(-(T-HIT)*26.);
    float a,b; if(slab(ro,rd,vec3(IM.x-6.,IM.y-30.,0.),vec3(IM.x+6.,IM.y+6.,6.),a,b)){
      for(int i=0;i<N(30);i++){ float f=float(i); float an=f*2.4+h11(f+21.), rr=i==0?0.:(.35+2.7*pow(h11(f+20.),.8))*e; float sz=i==0?1.05:(.18+.6*h11(f+30.))*(1.-rr*.17);
        float d=max(0.,slide-h11(f+40.)*.45); vec3 c=vec3(IM+vec2(cos(an),sin(an))*rr,.47+.12*h11(f+50.)); c.y-=d*d*75.+min(slide,.45)*1.1; c.z+=d*2.4;
        ellipsoid(ro,rd,c,vec3(sz,sz*(.7+.35*h11(f+51.)),.16+sz*.14),10,0.); } }
    if(fly<1.2){ float a2,b2; if(slab(ro,rd,vec3(IM.x-22.,IM.y-30.,0.),vec3(IM.x+22.,IM.y+16.,26.),a2,b2)) for(int i=0;i<N(34);i++){ float f=float(i); float an=f*2.399, sp=6.+16.*h11(f+60.);
        vec3 v=vec3(cos(an)*sp,sin(an)*sp*.8+5.,3.+14.*h11(f+61.)); vec3 c=vec3(IM,.8)+v*fly*(1.-.25*fly)-vec3(0,26.*fly*fly,0);
        sphere(ro,rd,c,(.12+.34*h11(f+62.)*h11(f+63.))*max(0.,1.-fly*.75),10,0.); } }
  }
}`;

const material = `
Mat material(vec3 p){
  Mat m=mat0(vec3(.5));
  if(HM==1){ float fog=smoothstep(60.,520.,HU.w); vec3 a=vec3(.80,.83,.88)*(.94+.1*vn(p.xz*1.3)); float tr=abs(p.x+.32*p.z-9.+1.5*sin(p.z*.09)); a*=1.-.16*(1.-smoothstep(.35,.55,abs(tr-1.6))); m.alb=a*(1.-fog); m.emit=vec3(.62,.70,.82)*fog; m.spec=.02; m.rough=.4; }
  else if(HM==2){ float side=HU.w; float rr=length(HU.xy);
    if(side>.5){ m.alb=vec3(.93,.70,.008); m.alb*=1.-.22*smoothstep(.36,.455,rr); m.spec=.035; m.rough=.12; }
    else if(side<-.5){ m.alb=vec3(.020,.021,.024); m.spec=.035; m.rough=.14; }
    else { m.alb=vec3(.42,.40,.33); m.spec=.05; m.rough=.2; }
    if(abs(HU.y)<.022&&abs(side)>.5) m.alb*=.45; }
  else if(HM==3){ vec2 f=fract(p.xy-vec2(0,0))-.5; m.alb=vec3(.010,.011,.013)*(1.+.8*smoothstep(.40,.5,max(abs(f.x),abs(f.y)))); }
  else if(HM==4){ m.alb=vec3(.035,.045,.060); m.spec=.05; m.rough=.12; }
  else if(HM==5){ m.alb=vec3(.86,.89,.94)*(.95+.07*vn3(p*3.)); m.trans=.12; m.spec=.02; m.rough=.3; }
  else if(HM==6){ m.alb=vec3(.55,.68,.80); m.spec=.12; m.rough=.02; m.trans=.5; }
  else if(HM==7){ m.alb=vec3(.55,.035,.015); m.spec=.05; m.rough=.08; }
  else if(HM==8){ float snow=smoothstep(.40,.62,HN.y+.5*(vn3(p*.9)-.5)+.06*HU.w); vec3 g=vec3(.012,.05,.032)*(.7+.8*vn3(p*2.2)); float fog=smoothstep(70.,520.,length(p.xz)); m.alb=mix(g,vec3(.74,.78,.84),snow*.85)*(1.-fog); m.emit=vec3(.62,.70,.82)*fog; }
  else if(HM==9){ m.alb=vec3(.09,.10,.11); }
  else if(HM==10){ m.alb=vec3(.74,.80,.92)*(.82+.3*vn3(p*3.)); m.trans=.1; m.spec=.02; m.rough=.3; HN=normalize(HN+1.5*(vec3(vn3(p*3.2),vn3(p*3.2+7.),vn3(p*3.2+13.))-.5)+.7*(vec3(vn3(p*9.),vn3(p*9.+3.),vn3(p*9.+5.))-.5)); }
  return m;
}`;

const env = `
vec3 env(vec3 d){
  float y=max(d.y,0.);
  vec3 sky=mix(vec3(.66,.74,.86),vec3(.34,.48,.74),pow(min(y*1.5,1.),.7));
  float c=fbm(d.xz/(y+.3)*1.6+5.); sky=mix(sky,vec3(.90,.92,.95),smoothstep(.42,.75,c)*.75);
  float az=atan(d.x,-d.z);
  float h1=.17+.07*sin(az*2.3+2.)+.035*sin(az*5.7)+.012*sin(az*17.)+.006*fbm(vec2(az*60.,d.y*60.));
  float h2=.085+.04*sin(az*3.7+.4)+.016*sin(az*11.)+.006*sin(az*37.);
  if(d.y<h1){ float s=smoothstep(.0,.12,h1-d.y); float rib=fbm(vec2(az*26.+d.y*30.,d.y*14.)); vec3 rock=vec3(.19,.26,.40); vec3 sn=vec3(.80,.84,.92); sky=mix(sn,rock,smoothstep(.44,.60,rib+.25*s-.12)); sky=mix(sky,vec3(.66,.74,.86),.22+.3*s); }
  if(d.y<h2){ float rib=fbm(vec2(az*42.-d.y*40.,d.y*20.)); sky=mix(vec3(.72,.78,.88),vec3(.11,.19,.27),smoothstep(.46,.56,rib)); sky=mix(sky,vec3(.66,.74,.86),.18); }
  if(d.y<0.) sky=vec3(.62,.66,.74);
  return sky;
}`;

// —— 两幅点阵 ——
const KAI = ['................', '.##############.', '.##############.', '....##....##....', '....##....##....', '....##....##....', '....##....##....', '################', '################', '....##....##....', '....##....##....', '...##.....##....', '...##.....##....', '..##......##....', '.##.......##....', '##........##....'];
const FANG = ['..##.....##.....', '...##....##.....', '#######..##.....', '#######..#######', '.##......#######', '.##.....##...##.', '.######.##...##.', '.######.#.#..##.', '.##..##...##.##.', '.##..##...##.##.', '.##..##....###..', '##...##....###..', '##...##...##.##.', '##..##...##...##', '#.####..##.....#', '#..##...#.......'];
function states() {
  const a = [], b = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const shaft = c >= 4 && c <= 22 && r >= 7 && r <= 10, head = c >= 20 && c <= 31 && Math.abs(r - 8.5) <= (31.5 - c) * 0.66 && r >= 1 && r <= 16;
    a.push(shaft || head ? 1 : 0);
    const kr = r - 1, k = kr >= 0 && kr < 16 && ((c >= 1 && c < 17 && KAI[kr][c - 1] === '#') || (c >= 19 && c < 35 && FANG[kr][c - 19] === '#'));
    b.push(k ? 1 : 0);
  }
  return { a, b };
}
function dataCanvas() {
  const { a, b } = states(), cv = document.createElement('canvas'); cv.width = COLS; cv.height = ROWS;
  const g = cv.getContext('2d'), im = g.createImageData(COLS, ROWS);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, dx = c - 17.5 - IMPACT[0], dy = 8.5 - r - IMPACT[1], delay = 0.05 + Math.hypot(dx, dy) * 0.036 + hash(i, 7) * 0.03;
    im.data.set([a[i] * 255, b[i] * 255, Math.round(delay * 100), 255], i * 4);
  }
  g.putImageData(im, 0, 0); return cv;
}

const L = norm([-0.38, 0.72, 0.58]);
function state(t) {
  const after = t - HIT, shake = after > 0 ? 0.22 * Math.exp(-after * 7) * Math.sin(after * 48) : 0;
  const [x, y, h, yaw, pitch] = keys(t, [[0, [0, -1.9, 31.5, 0.26, -0.05]], [HIT, [-1.0, -1.2, 28.6, 0.22, -0.045], ease.glide], [2.9, [0, -0.45, 29.2, 0.11, -0.04], ease.glide], [DUR, [0, 0.0, 27.9, 0.045, -0.03], ease.glide]]);
  const c = orbit([x, y, 0], yaw, pitch, h, 26);
  const jolt = after > 0 ? 0.18 * Math.exp(-after * 9) * Math.sin(after * 60) : 0;
  return { cP: [c.cP[0], c.cP[1] + jolt, c.cP[2]], cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D, apert: 0.22, L, SUN: [1.85, 1.75, 1.62], sunR: 0.1,
    shake, slide: seg(t, 2.35, 3.75), fly: Math.max(0, after) };
}

let R, data;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '砸牌', from: 0, to: DUR, what: '雪球砸在翻点牌上，圆片从落点往外翻，箭头变成“开放”，粘着的雪滑落', view: '主角', hero: '翻点牌，占画面宽八成五', cam: '慢推', why: '一次翻完看清' }],
  events: [{ t: HIT, what: '雪球砸中' }, { t: 2.4, what: '雪开始滑落' }, { t: 3.6, what: '开放完整' }],
  audio: null,
  async load() { R = tracer(W, H, { decl, scene, material, env, far: '900.', shfar: '80.', fps: FPS }); data = R.G.image(dataCanvas()); },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.92, vg: 0.3, con: 0.2 }, { D: data }); },
};
