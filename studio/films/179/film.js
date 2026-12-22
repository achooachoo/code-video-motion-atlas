// 179 分身对戏：同一个黄铁皮机器人分饰两角。左边的乘客递车票，右边的列车员接过去打孔、推回来，乘客举起票从孔里看对方。两遍表演在桌子中线合成。
import { renderer } from './common.js';
import { seg, ease, keys, clamp, lerp } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.7, CLIP = 3.34;

const v3 = (t, list) => [0, 1, 2].map((j) => keys(t, list.map(([time, p, e]) => [time, p[j], e])));
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k);
const unit = (a) => mul(a, 1 / Math.hypot(...a));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// 两节手臂：知道肩和手，求肘
function elbow(S, T, pole, a = 0.3, b = 0.31) {
  let d = sub(T, S), L = Math.hypot(...d); const u = mul(d, 1 / L); L = Math.min(L, a + b - 0.002);
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(a * a - x * x, 0));
  const p = unit(sub(pole, mul(u, dot(pole, u))));
  return { E: add(add(S, mul(u, x)), mul(p, h)), H: add(S, mul(u, L)) };
}
const L_SH = [-0.66, 0.99, 0.17], R_SH = [0.66, 0.99, 0.17];
const REST_A = [-0.4, 0.775, 0.3], REST_B = [0.4, 0.775, 0.3];
const AT_A = [-0.33, 0.752, 0.2], MID = [0.0, 0.752, 0.2], EYE_B = [0.3, 1.1, 0.38], EYE_A = [-0.548, 1.235, 0.392];

// 车票：始终只有一张，位置和朝向 (x,y,z,立起角)
function ticket(t) {
  const p = v3(t, [[0, AT_A], [0.95, AT_A], [1.72, MID, ease.move], [2.3, MID], [2.82, EYE_B, ease.move], [3.62, EYE_B], [4.02, MID, ease.move], [4.32, MID], [4.92, EYE_A, ease.move], [DUR, EYE_A]]);
  const up = keys(t, [[0, 0], [2.32, 0], [2.82, 1.45, ease.move], [3.62, 1.45], [3.98, 0, ease.move], [4.34, 0], [4.92, 1.5, ease.move], [DUR, 1.5]]);
  return [...p, up];
}
const grip = (tk, side) => [tk[0] + side * 0.135 * Math.cos(tk[3] * 0.25), tk[1] + 0.022, tk[2] + 0.012];
function handA(t) {
  const tk = ticket(t);
  if (t < 0.55) return REST_A;
  if (t < 0.95) return v3(t, [[0.55, REST_A], [0.95, grip(tk, -1), ease.move]]);
  if (t < 1.74) return grip(tk, -1);
  if (t < 4.1) return v3(t, [[1.74, grip(ticket(1.74), -1)], [2.2, REST_A, ease.move]]);
  if (t < 4.34) return v3(t, [[4.1, REST_A], [4.34, grip(tk, -1), ease.move]]);
  return grip(tk, -1);
}
function handB(t) {
  const tk = ticket(t);
  if (t < 1.9) return REST_B;                      // 对面递出后 4 帧才起手
  if (t < 2.3) return v3(t, [[1.9, REST_B], [2.3, grip(tk, 1), ease.move]]);
  if (t < 4.04) return grip(tk, 1);
  return v3(t, [[4.04, grip(ticket(4.04), 1)], [4.45, REST_B, ease.move], [4.95, REST_B], [5.3, [0.6, 1.5, 0.28], ease.arrive], [5.5, [0.6, 1.5, 0.28]], [DUR, [0.55, 1.42, 0.3], ease.move]]);
}
// 列车员另一只手：拿着打孔钳上来，“咔”一下
const punchHand = (t) => v3(t, [[0, [0.5, 0.78, -0.12]], [2.7, [0.5, 0.78, -0.12]], [3.14, [0.56, 1.1, 0.325], ease.move], [3.6, [0.56, 1.1, 0.325]], [4.0, [0.5, 0.78, -0.12], ease.move]]);
const jaws = (t) => keys(t, [[3.0, 0.5], [3.2, 0.62, ease.move], [CLIP, 0.04, ease.glide], [3.44, 0.04], [3.56, 0.5, ease.arrive]]);
const spring = (t, at, k) => (t < at ? 0 : Math.sin((t - at) * 26) * Math.exp(-(t - at) * 5) * k);

const scene = {
  pre: `
#define STEPS 190
#define STEPK .82
#define FAR 12.
#define SHFAR 4.
#define SHK 14.
#define AOS .45
#define EPS .0004
#define SHOFF .006
#define REFLECT
uniform float T, jaw, hole, capTip, sway;
uniform vec3 aS,aE,aH,bS,bE,bH,cE,cH,dE,dH, chip; uniform vec4 tk, headA, headB, ant;
const vec3 SUN=vec3(-.34,.56,-.755), SUNC=vec3(3.1,2.35,1.6), SKYC=vec3(.6,.7,.8), GNDC=vec3(.5,.43,.34);
`,
  body: `
float limb(vec3 p,vec3 a,vec3 b,float r){ vec3 ba=b-a; float h=clamp(dot(p-a,ba)/dot(ba,ba),0.,1.); float d=length(p-a-ba*h)-r; return d-.006*smoothstep(.55,.9,sin(h*46.)); }
vec2 claw(vec3 p,vec3 h,vec3 from){ vec2 r=vec2(1e9,0); vec3 d=normalize(h-from); add(r,sdSphere(p-h,.052),12.);
  vec3 s=normalize(cross(d,vec3(0,0,1)));
  add(r,cap(p,h+s*.04,h+d*.085+s*.028,.019),12.); add(r,cap(p,h-s*.04,h+d*.085-s*.028,.019),12.); return r; }
vec2 arm(vec3 p,vec3 S,vec3 E,vec3 H){ vec2 r=vec2(1e9,0);
  add(r,sdSphere(p-S,.07),12.); add(r,limb(p,S,E,.042),10.); add(r,sdSphere(p-E,.055),12.); add(r,limb(p,E,H,.036),10.);
  vec2 c=claw(p,H,E); if(c.x<r.x) r=c; return r; }
// 机器人本体，朝 +x 建模；side=-1 就是另一边。head.x 朝镜头转头，head.y 低头，head.zw 眼珠
vec2 robot(vec3 w,float side,vec4 head,float an){
  vec2 r=vec2(1e9,0); vec3 p=vec3((w.x+side*.72)*side,w.y,w.z);
  vec3 b=p-vec3(0,.82,0); b.xz=rot(-.45)*b.xz;
  add(r,sdRBox(b,vec3(.145,.2,.17),.05),10.);
  add(r,sdRBox(b-vec3(0,-.235,0),vec3(.12,.05,.14),.02),12.);
  add(r,cyl(p-vec3(0,1.04,0),.055,.05),12.);
  // 腿
  vec3 m=vec3(p.x,p.y,abs(p.z)-.085);
  add(r,limb(m,vec3(.0,.55,0),vec3(.27,.53,0),.05),10.); add(r,limb(m,vec3(.27,.53,0),vec3(.29,.12,0),.042),10.);
  add(r,sdRBox(m-vec3(.34,.07,0),vec3(.1,.055,.065),.03),12.);
  // 头
  vec3 h=p-vec3(0,1.21,0); h.xz=rot(-head.x)*h.xz; h.xy=rot(head.y)*h.xy;
  float bd=length(h)-.36;
  if(bd<.05){
    add(r,sdRBox(h,vec3(.155,.145,.18),.06),11.);
    vec3 e=vec3(h.x-.152,h.y-.012,abs(h.z)-.082);
    add(r,max(abs(length(e.yz)-.064)-.012,abs(e.x)-.022)-.003,12.);
    add(r,max(length(e*vec3(1.7,1,1))-.062,-e.x-.01)*.75,13.);
    add(r,sdRBox(h-vec3(.158,-.093,0),vec3(.012,.022,.075),.006),12.);
    add(r,cyl(vec3(h.x,abs(h.z)-.2,h.y).xzy,.05,.025),12.);
    if(side>0.){ vec3 a=h-vec3(0,.14,0); vec3 tip=vec3(an*.6,.16-abs(an)*.1,an); add(r,cap(a,vec3(0),tip,.011),12.); add(r,sdSphere(a-tip,.037),14.); }
    else{ vec3 c=h-vec3(0,.165,0); c.xy=rot(capTip)*c.xy; add(r,cyl(c-vec3(0,.03,0),.15,.055)-.012,15.); add(r,cyl(c-vec3(0,.09,0),.175,.018)-.012,15.);
      add(r,sdRBox(c-vec3(.17,-.018,0),vec3(.075,.014,.12),.012),16.); add(r,sdSphere(c-vec3(.162,.042,0),.028),17.); }
  } else r.x=min(r.x,bd+.02);
  if(side>0.){ // 红围巾
    add(r,torus(p-vec3(0,1.045,0),vec2(.095,.042)),18.); vec3 s=b-vec3(.16,.08,.09); s.xy=rot(-.18+sway*3.)*s.xy; add(r,sdRBox(s,vec3(.018,.12,.045),.014),18.); }
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(max(p.y,-p.z-.68),1.);
  // 车厢壁和车窗
  { float wall=sdBox(p-vec3(0,1.5,-.66),vec3(2.6,1.6,.06)); float hole_=sdRBox(p-vec3(0,1.33,-.66),vec3(.98,.5,.3),.1); add(r,max(wall,-hole_),2.);
    add(r,max(abs(hole_)-.035,abs(p.z+.6)-.035),3.);
    add(r,sdRBox(p-vec3(0,1.66,-.62),vec3(.99,.012,.02),.008),4.);
    add(r,sdRBox(p-vec3(0,.8,-.55),vec3(1.1,.028,.08),.015),3.); }
  // 长椅
  { vec3 q=vec3(abs(p.x),p.y,p.z); add(r,sdRBox(q-vec3(.86,.41,-.1),vec3(.3,.085,.45),.06),5.);
    add(r,sdRBox(q-vec3(1.19,.93,-.1),vec3(.085,.55,.45),.07)-.012*abs(sin(p.z*22.)),5.);
    add(r,sdRBox(q-vec3(.86,.2,-.1),vec3(.28,.2,.4),.02),3.);
    add(r,cap(q,vec3(1.17,1.52,-.55),vec3(1.17,1.52,.35),.028),6.); }
  // 小桌
  add(r,sdRBox(p-vec3(0,.715,0),vec3(.43,.028,.5),.022),7.);
  add(r,cyl(p-vec3(0,.36,-.2),.035,.36),6.);
  // 杯子和热气
  { vec3 c=p-vec3(-.13,.79,-.3); add(r,max(cyl(c,.058,.062)-.008,-cyl(c-vec3(0,.02,0),.046,.065)),8.); add(r,cyl(c-vec3(0,.02,0),.047,.028),19.); add(r,torus((c-vec3(-.062,0,0)).xzy,vec2(.032,.01)),8.); }
  // 两个角色
  { float bd=sdBox(p-vec3(-.7,.85,.05),vec3(.55,.9,.45)); if(bd<.05){ vec2 a=robot(p,1.,headA,ant.x); if(a.x<r.x) r=a; } else r.x=min(r.x,bd+.02); }
  { float bd=sdBox(p-vec3(.7,.85,.05),vec3(.55,.9,.45)); if(bd<.05){ vec2 a=robot(p,-1.,headB,0.); if(a.x<r.x) r=a; } else r.x=min(r.x,bd+.02); }
  { vec2 a=arm(p,aS,aE,aH); if(a.x<r.x) r=a; a=arm(p,bS,bE,bH); if(a.x<r.x) r=a; }
  { vec2 a=arm(p,vec3(-.72,.98,-.19),cE,cH); if(a.x<r.x) r=a; a=arm(p,vec3(.72,.98,-.19),dE,dH); if(a.x<r.x) r=a; }
  // 打孔钳
  { vec3 q=p-dH-vec3(-.1,.03,.055); if(length(q)<.3){ for(int i=Z;i<2;i++){ float s=i==0?1.:-1.; vec3 v=q; v.xz=rot(s*jaw*.45)*v.xz; add(r,sdRBox(v-vec3(.02,0,s*.018),vec3(.12,.02,.012),.008),20.); add(r,sdRBox(v-vec3(-.092,0,s*.016),vec3(.028,.028,.012),.006),20.); } } else r.x=min(r.x,length(q)-.25); }
  // 车票
  { vec3 q=p-tk.xyz; q.yz=rot(-tk.w)*q.yz; float d=sdRBox(q,vec3(.125,.007,.078),.005); if(hole>.5) d=max(d,.031-length(q.xz-vec2(.062,-.008))); add(r,d,21.); }
  if(chip.y>0.) add(r,cyl(p-chip,.022,.004),22.);
  return r;
}
// 窗外：天、远山、树和飞快掠过的电线杆
vec3 sky(vec3 rd){
  if(rd.z>0.) return vec3(.55,.55,.52)+vec3(.5)*smoothstep(.1,.6,rd.y);
  float x=rd.x/-rd.z, y=rd.y/-rd.z;
  vec3 c=mix(vec3(1.15,.93,.72),vec3(.4,.62,.95),smoothstep(-.02,.3,y));
  float cl=smoothstep(.5,.8,fbm(vec2(x*3.+T*.12,y*9.))); c=mix(c,vec3(1.3,1.15,1.),cl*smoothstep(.05,.2,y));
  float m=.035+.11*fbm(vec2(x*2.2+T*.16+4.,.5)); if(y<m) c=vec3(.3,.45,.62);
  float hh=-.04+.09*fbm(vec2(x*3.5+T*.55,2.)); if(y<hh) c=mix(vec3(.19,.42,.2),vec3(.5,.62,.22),smoothstep(hh-.1,hh,y));
  float tx=x*5.+T*3.; float ti=floor(tx); float th_=.02+.08*h2(vec2(ti,3.)); vec2 tq=vec2((fract(tx)-.5)/5.,y-th_+.03);
  if(h2(vec2(ti,9.))>.3&&(length(tq*vec2(1.3,1.))<.052||(abs(tq.x)<.006&&tq.y<0.&&tq.y>-.1))) c=vec3(.07,.22,.12)*(1.+fbm(vec2(x*60.+T*40.,y*60.)));
  float px_=fract(x*.9+T*2.1); if(abs(px_-.5)<.008&&y<.24) c=vec3(.16,.11,.08);
  if(abs(y-.215+.012*sin(px_*6.283))<.0022) c=vec3(.18,.14,.12);
  return c;
}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(vec3(.6)),.6);
  if(id==1){ s.al=lin(vec3(.4,.26,.17))*(.85+.3*fbm(p.xz*8.)); s.rough=.5; }
  else if(id==2){ s.al=lin(vec3(.6,.82,.74)); s.rough=.55; if(p.y<.78) s.al=lin(vec3(.93,.89,.78))*(abs(fract(p.x*7.)-.5)>.45?.78:1.); }
  else if(id==3){ s.al=lin(vec3(.95,.91,.8)); s.rough=.3; s.refl=.02; }
  else if(id==4){ s.al=vec3(.72,.74,.76); s.metal=1.; s.rough=.25; }
  else if(id==5){ float w=step(.5,fract((p.z+p.y*.0)*9.)); s.al=lin(mix(vec3(.2,.55,.5),vec3(.25,.62,.56),w))*(.9+.2*vn3(p*90.)); s.rough=.9; }
  else if(id==6){ s.al=vec3(.85,.66,.32); s.metal=1.; s.rough=.25; s.refl=.1; }
  else if(id==7){ float g=fbm(vec2(p.x*3.+fbm(p.xz*4.),p.z*26.)); s.al=lin(mix(vec3(.46,.24,.1),vec3(.7,.43,.2),g)); s.rough=.22; s.refl=.018; }
  else if(id==8){ s.al=lin(vec3(.96,.95,.9)); s.rough=.12; s.refl=.03; if(abs(p.y-.805)<.012) s.al=lin(vec3(.15,.45,.62)); }
  else if(id==10||id==11){ // 黄漆铁皮：掉漆处露出铁
    float chipn=smoothstep(.73,.78,fbm(p.xy*17.+p.z*11.)); s.al=lin(vec3(.98,.7,.04)); s.rough=.22; s.refl=.025;
    s.al=mix(s.al,vec3(.34,.3,.27),chipn); s.metal=chipn; }
  else if(id==12){ s.al=vec3(.62,.64,.68); s.metal=1.; s.rough=.28; s.refl=.1; }
  else if(id==13){ float side=p.x<0.?1.:-1.; vec4 hd=side>0.?headA:headB;
    vec3 h=vec3((p.x+side*.72)*side,p.y,p.z)-vec3(0,1.21,0); h.xz=rot(-hd.x)*h.xz; h.xy=rot(hd.y)*h.xy;
    vec2 e=vec2((abs(h.z)-.082),h.y-.012); float ze=e.x*sign(h.z); vec2 q=vec2(ze+hd.z,e.y-hd.w);
    s.al=lin(vec3(.94,.96,.97)); s.rough=.05; s.refl=.05; s.emi=vec3(.2);
    if(length(q)<.028){ s.al=vec3(.004); s.emi=vec3(0); if(length(q-vec2(-.009,.01))<.007) s.emi=vec3(2.); } }
  else if(id==14){ s.al=lin(vec3(.95,.12,.08)); s.rough=.12; s.refl=.06; }
  else if(id==15){ s.al=lin(vec3(.07,.13,.34)); s.rough=.45; }
  else if(id==16){ s.al=vec3(.015); s.rough=.08; s.refl=.05; }
  else if(id==17){ s.al=vec3(1.,.77,.34); s.metal=1.; s.rough=.18; }
  else if(id==18){ s.al=lin(vec3(.85,.09,.06))*(.85+.3*step(.5,fract(p.y*38.))); s.rough=.85; }
  else if(id==19){ s.al=lin(vec3(.32,.16,.07)); s.rough=.1; }
  else if(id==20){ s.al=vec3(.3,.32,.36); s.metal=1.; s.rough=.2; s.refl=.1; if(p.x>dH.x-.02){ s.al=lin(vec3(.12,.4,.85)); s.metal=0.; } }
  else if(id==21){ vec3 q=p-tk.xyz; q.yz=rot(-tk.w)*q.yz; s.al=lin(vec3(.99,.93,.74)); s.rough=.7; s.emi=s.al*.12;
    if(q.x<-.06) s.al=lin(vec3(.9,.3,.1)); if(abs(q.x+.052)<.004&&fract(q.z*55.)<.5) s.al*=.4;
    vec2 u=q.xz-vec2(.02,0); if(u.x>-.05&&u.x<.07&&(abs(u.y+.04)<.006||abs(u.y-.005)<.006||abs(u.y-.042)<.006&&u.x<.035)) s.al=lin(vec3(.18,.2,.3)); }
  else if(id==22){ s.al=lin(vec3(.99,.93,.74)); }
  // 车厢里的补光
  s.emi+=s.al*(1.-s.metal)*vec3(.62,.62,.66)*max(dot(n,vec3(.32,.42,.85)),0.)*.75;
  return s;
}
void camRay(vec2 px,out vec3 ro,out vec3 rd){ pinhole(px,vec3(0,1.34+sway,2.75),vec3(0,.99+sway*.5,0),29.,.012,2.6,ro,rd); }
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){ return col; }`,
};

let R, P;
const vars = (t) => {
  const A = elbow(L_SH, handA(t), [-0.2, -0.75, 0.62]), B = elbow(R_SH, handB(t), [0.2, -0.75, 0.62]);
  const C = elbow([-0.72, 0.98, -0.19], [-0.4, 0.775, -0.14], [-0.3, -0.5, -0.8]), Dk = elbow([0.72, 0.98, -0.19], punchHand(t), [0.3, -0.6, -0.7]);
  const tk = ticket(t);
  // 转头：x 是转向镜头的角度，y 低头
  const hA = [keys(t, [[0, 0.62], [0.95, 0.5, ease.move], [2.9, 0.5], [3.4, 0.66, ease.move], [4.4, 0.55], [4.95, 0.95, ease.move], [5.2, 0.95]]),
    keys(t, [[0, 0], [0.5, -0.24, ease.move], [1.5, -0.2], [2.0, 0.02, ease.move], [4.1, -0.22, ease.move], [4.9, 0.02, ease.move]]) + spring(t, CLIP, 0.09),
    keys(t, [[0, 0], [0.7, 0.006], [2.2, 0.012, ease.move], [4.9, 0.0, ease.move]]), keys(t, [[0, 0], [0.6, -0.012], [2.2, 0.002, ease.move]])];
  const hB = [keys(t, [[0, 0.62], [2.4, 0.5, ease.move], [2.9, 0.78, ease.move], [4.3, 0.55, ease.move]]),
    keys(t, [[0, 0], [1.8, 0], [2.2, -0.2, ease.move], [2.9, -0.06, ease.move], [3.7, -0.2, ease.move], [4.4, 0, ease.move], [5.2, 0], [5.45, -0.16, ease.arrive], [DUR, -0.04, ease.move]]),
    keys(t, [[0, 0.004], [1.6, 0.014, ease.move], [4.6, 0.006]]), keys(t, [[0, 0], [1.6, -0.012, ease.move], [2.9, 0.0], [3.7, -0.01], [4.5, 0.002, ease.move]])];
  const k = t - CLIP;
  const chip = k < 0 ? [0, -1, 0] : [0.36 - 0.06 * Math.min(k, 0.5), Math.max(1.1 + 0.7 * k - 3.2 * k * k, 0.748), 0.42 + 0.14 * Math.min(k, 0.5)];
  return {
    T: t, jaw: jaws(t), hole: t > CLIP ? 1 : 0, sway: Math.sin(t * 11.3) * 0.0022 + Math.sin(t * 2.1) * 0.003,
    capTip: -keys(t, [[5.22, 0], [5.4, 0.32, ease.arrive], [DUR, 0.05, ease.move]]),
    aS: L_SH, aE: A.E, aH: A.H, bS: R_SH, bE: B.E, bH: B.H, cE: C.E, cH: C.H, dE: Dk.E, dH: Dk.H, chip, tk,
    headA: hA, headB: hB, ant: [0.02 + spring(t, 1.74, 0.03) + spring(t, CLIP, 0.11) + spring(t, 4.95, 0.07), 0, 0, 0],
  };
};

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '车厢', from: 0, to: DUR, what: '乘客递票，列车员打孔，乘客从孔里看回去', hero: '两个一样的铁皮机器人和车票', cam: '停', why: '分身合成要求机位锁死' }],
  events: [{ t: 0.95, what: '递票' }, { t: 2.3, what: '接住' }, { t: CLIP, what: '打孔' }, { t: 4.9, what: '从孔里看' }],
  async load() { R = renderer(W, H); P = R.compile(scene); },
  draw(ctx, t) { R.shoot(ctx, t, P, vars, { samples: 20, shutter: 0.45, exposure: 0.9, vignette: 0.24, sat: 1.1, bloom: 0.35, cut: 1.05 }); },
};
