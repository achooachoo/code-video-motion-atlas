// 173 小行星全景展开：郁金香花田像一颗小星球，风车立在星球顶上；镜头下沉摊平，热气球落在风车旁，花瓣扑起来。
import { renderer } from './common.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 6.2;

const scene = {
  pre: `
#define STEPS 230
#define STEPK .8
#define FAR 170.
#define SHFAR 40.
#define SHK 24.
#define AOS 2.2
#define EPS .0004
#define SHOFF .03
#define NEAR .2
uniform float T, Tf, eyeH, pitch, yaw, foc, blade, bob; uniform vec3 bal;
const vec3 SUN=vec3(-.55,.66,.38), SUNC=vec3(2.9,2.7,2.3), SKYC=vec3(.45,.62,.95), GNDC=vec3(.34,.4,.2);
`,
  body: `
float rowX(float x){ return x+.35*sin(x*.11); }
vec3 flowerCol(float k){ int i=int(mod(k,6.)); return i==0?vec3(.9,.07,.07):i==1?vec3(1.,.74,.02):i==2?vec3(.98,.3,.55):i==3?vec3(.98,.96,.9):i==4?vec3(.5,.12,.7):vec3(1.,.4,.02); }
// 风车：塔身、帽子、四片会转的叶板
vec2 mill(vec3 p){
  vec2 r=vec2(1e9,0);
  add(r,cone(p,vec3(0,0,0),vec3(0,11.5,0),3.3,1.9),10.);
  add(r,cyl(p-vec3(0,4.2,0),3.15,.18),11.);
  add(r,ell(p-vec3(0,12.3,0),vec3(2.3,1.9,2.6)),12.);
  add(r,sdRBox(p-vec3(0,1.3,3.05),vec3(.75,1.3,.3),.2),13.);
  add(r,sdRBox(p-vec3(0,7.2,2.45),vec3(.5,.6,.25),.1),13.);
  vec3 h=p-vec3(0,12.1,3.0); add(r,sdSphere(h,.55),11.);
  h.xy=rot(blade)*h.xy;
  for(int i=Z;i<2;i++){ vec3 q=h; if(i==1) q.xy=vec2(-q.y,q.x);
    q.xy*=sign(q.y+1e-5);
    add(r,sdRBox(q-vec3(0,4.6,.25),vec3(.14,4.6,.12),.04),14.);
    add(r,sdRBox(q-vec3(.85,5.5,.25),vec3(.8,3.4,.05),.03),15.); }
  return r;
}
vec2 balloon(vec3 p){
  vec3 q=p-bal; vec2 r=vec2(1e9,0);
  float env=smin(sdSphere(q-vec3(0,6.6,0),3.0),cone(q,vec3(0,2.6,0),vec3(0,5.4,0),.7,2.4),1.2);
  add(r,env,20.);
  add(r,sdRBox(q-vec3(0,.6,0),vec3(.85,.6,.85),.15),21.);
  vec3 a=vec3(abs(q.x),q.y,abs(q.z)); add(r,cap(a,vec3(.7,1.2,.7),vec3(.55,2.8,.55),.05),22.);
  return r;
}
// 一圈房子和树：星球边上的“楼”
vec2 ring(vec3 p){
  float r0=length(p.xz); if(r0<19.||r0>52.) return vec2(max(19.-r0,r0-52.)+.5,0);
  float a=atan(p.x,-p.z), s=6.2831853/18.; float k=floor(a/s+.5); float aa=a-k*s; float kk=mod(k,18.);
  float border=(s*.5-abs(aa))*r0+.3;
  if(abs(kk)<1.5||abs(kk-18.)<1.5||kk==2.) return vec2(min(border,3.),0);
  float rr=25.+10.*h1(kk+3.); vec3 q=vec3(sin(aa)*r0,p.y,cos(aa)*r0-rr);
  vec2 r=vec2(1e9,0); float typ=mod(kk,3.);
  if(typ<.5){ float hh=3.+2.*h1(kk+9.);
    add(r,sdRBox(q-vec3(0,hh*.5,0),vec3(2.4,hh*.5,2.),.12),30.+mod(kk,4.));
    vec3 g=q-vec3(0,hh,0); add(r,max(max((abs(g.x)*.8+g.y*.62-2.2),-g.y),abs(g.z)-2.3),34.+mod(floor(kk/3.),2.)); }
  else if(typ<1.5){ for(int i=Z;i<3;i++){ float fi=float(i); vec3 t=q-vec3((fi-1.)*2.3,0,h1(kk+fi)*2.);
      float hh=6.+4.*h1(kk*3.+fi); add(r,ell(t-vec3(0,hh*.6,0),vec3(1.0,hh*.52,1.0))+.16*(vn3(t*3.2)-.5),36.); add(r,cyl(t-vec3(0,.6,0),.18,.8),22.); } }
  else { add(r,cyl(q-vec3(0,1.2,0),.3,1.2),22.); float c=smin(sdSphere(q-vec3(0,4.,0),2.2),sdSphere(q-vec3(1.3,3.2,.3),1.6),.6); c=smin(c,sdSphere(q-vec3(-1.4,3.4,0),1.5),.6); add(r,c+.3*(vn3(q*2.2)-.5),37.+mod(floor(kk/3.),2.)); }
  r.x=min(r.x,border); return r;
}
// 眼前的郁金香：一行一种颜色
vec2 tulips(vec3 p){
  float r0=length(p.xz); if(r0>19.||p.y>1.3) return vec2(max(r0-19.,p.y-1.1)+.2,0);
  float x=rowX(p.x); float row=floor(x/2.2); float u=x-(row+.5)*2.2;
  if(abs(x)<1.1) return vec2(max(1.1-abs(u),.12),0);
  float dz=.42, du=.4; float iz=floor(p.z/dz), iu=clamp(floor(u/du+.5),-1.,1.);
  vec2 id=vec2(row*7.+iu,iz); float n=h2(id);
  vec3 q=vec3(u-iu*du-(n-.5)*.1,p.y,p.z-(iz+.5)*dz-(h2(id+4.)-.5)*.14);
  q.x+=sin(T*2.6+p.z*.5+row)*.06*q.y*q.y*3.;
  float hh=.55+n*.2;
  float head=max(ell(q-vec3(0,hh,0),vec3(.14,.19,.14)),-(sdSphere(q-vec3(0,hh+.22,0),.12)));
  float stem=cap(q,vec3(0),vec3(0,hh-.1,0),.022);
  float leaf=ell(q-vec3(.07,.2,0),vec3(.045,.26,.09));
  vec2 r=vec2(head,40.+mod(row+600.,6.)); add(r,min(stem,leaf),22.5);
  float border=min(dz*.5-abs(p.z-(iz+.5)*dz),2.)+.11; r.x=min(r.x*.8,max(border,.05));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  { vec3 q=p-vec3(0,0,-27.); float bd=sdBox(q-vec3(0,11.,1.5),vec3(10.,11.,5.)); if(bd<.6){ vec2 m=mill(q); if(m.x<r.x) r=m; } else r.x=min(r.x,bd); }
  { float bd=sdSphere(p-bal-vec3(0,5.,0),6.); if(bd<.5){ vec2 m=balloon(p); if(m.x<r.x) r=m; } else r.x=min(r.x,bd); }
  vec2 g=ring(p); if(g.x<r.x) r=g;
  vec2 t=tulips(p); if(t.x<r.x) r=t;
  return r;
}
vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 c=mix(vec3(.62,.8,.98),vec3(.05,.27,.78),pow(y,.6));
  vec3 q=rd*vec3(3.2,6.,3.2)/(1.+y*.6)+vec3(T*.09,0,0);
  float n=vn3(q)*.55+vn3(q*2.1)*.28+vn3(q*4.3)*.12+vn3(q*9.)*.05;
  float n2=vn3(q+vec3(-.14,.22,.1))*.55+vn3(q*2.1+vec3(-.14,.22,.1)*2.1)*.28+vn3(q*4.3)*.12+vn3(q*9.)*.05;
  float a=smoothstep(.53,.66,n)*smoothstep(.015,.14,rd.y);
  c=mix(c,mix(vec3(.66,.73,.88),vec3(1.15,1.1,1.02),clamp((n-n2)*4.5+.55,0.,1.)),a);
  c+=vec3(1.,.85,.6)*pow(max(dot(rd,normalize(SUN)),0.),600.)*3.;
  return c;
}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(vec3(.5),.8);
  if(id==1){
    float r0=length(p.xz), x=rowX(p.x), row=floor(x/2.2), u=fract(x/2.2);
    vec3 fc=lin(flowerCol(row+600.));
    vec3 soil=lin(vec3(.34,.2,.11))*(.8+.4*vn(p.xz*5.));
    vec3 grass=lin(vec3(.3,.56,.12))*(.75+.5*fbm(p.xz*.7));
    float bed=smoothstep(.14,.2,u)*smoothstep(.86,.8,u);
    float far_=smoothstep(10.,19.,r0);
    vec3 bloom=mix(grass*.8,fc,smoothstep(.3,.62,vn(p.xz*vec2(5.,3.4))+far_*.22));
    s.al=mix(grass,mix(soil,bloom,far_),bed);
    if(abs(x)<1.1) s.al=lin(vec3(.86,.72,.48))*(.85+.25*vn(p.xz*9.));
    if(r0>52.){ float k=floor((p.x+p.z*.3)/9.)+floor(p.z/14.)*3.; vec3 f=lin(flowerCol(floor(h1(k)*11.))); s.al=mix(lin(vec3(.28,.52,.13))*(.8+.4*h1(k+2.)),f,step(.55,h1(k+7.))); }
    // 一道水渠
    float cx=abs(p.x+13.+1.5*sin(p.z*.12)); if(cx<2.&&r0<55.){ s.al=lin(vec3(.03,.24,.36)); s.rough=.06; s.al*=.8+.5*vn(p.xz*1.5+T); s.refl=.0; s.metal=0.; if(cx>1.6) s.al=lin(vec3(.8,.72,.58)); }
  }
  else if(id==10){ float a=atan(p.x,p.z+27.); s.al=lin(vec3(.97,.94,.87))*(.94+.1*vn(vec2(a*9.,p.y*2.5))); if(fract(p.y*1.1)<.06) s.al*=.82; if(p.y<4.2) s.al=lin(vec3(.72,.27,.14))*(.8+.35*h2(floor(vec2(a*9.+floor(p.y*3.)*.5,p.y*3.)))); }
  else if(id==11){ s.al=lin(vec3(.86,.1,.08)); s.rough=.4; }
  else if(id==12){ s.al=lin(vec3(.62,.12,.08))*(.8+.3*step(.5,fract(p.y*3.5))); s.rough=.55; }
  else if(id==13){ s.al=lin(vec3(.05,.3,.42)); s.rough=.3; }
  else if(id==14){ s.al=lin(vec3(.5,.3,.16)); }
  else if(id==15){ vec3 h=p-vec3(0,12.1,-24.); h.xy=rot(blade)*h.xy; vec2 u=abs(h.x)>abs(h.y)?h.yx:h.xy; u=abs(u);
    s.al=mix(lin(vec3(.98,.95,.86)),lin(vec3(.86,.1,.08)),step(.5,fract(u.y*.62+.2))); if(fract(u.x*2.4)<.1||fract(u.y*1.7)<.08) s.al*=.55; }
  else if(id==20){ vec3 q=p-bal; float a=atan(q.x,q.z); float g=floor((a+3.1416)/6.2832*14.); vec3 cs[3]=vec3[3](vec3(.93,.1,.08),vec3(1.,.82,.05),vec3(.05,.38,.85)); s.al=lin(cs[int(mod(g,3.))]); if(abs(q.y-6.2)<.55) s.al=lin(vec3(.98,.96,.9)); s.rough=.45; }
  else if(id==21){ s.al=lin(vec3(.62,.4,.18))*(.7+.5*step(.5,fract(p.y*7.))*step(.3,fract((p.x+p.z)*5.))); }
  else if(id==22){ s.al=lin(vec3(.3,.19,.1)); if(p.y<1.2&&length(p.xz)<19.) s.al=lin(vec3(.2,.48,.08)); }
  else if(id>=30&&id<=33){ vec3 cs[4]=vec3[4](vec3(.98,.93,.8),vec3(.93,.55,.3),vec3(.5,.72,.85),vec3(.98,.82,.4)); s.al=lin(cs[id-30]);
    vec2 u=vec2(length(p.xz)*0.+atan(p.x,p.z)*30.,p.y); if(abs(n.y)<.4&&abs(fract(u.x/1.5)-.5)<.17&&abs(fract(u.y/1.8)-.55)<.2) s.al=lin(vec3(.08,.16,.28)); }
  else if(id==34){ s.al=lin(vec3(.74,.15,.08))*(.8+.3*step(.4,fract(p.y*3.))); }
  else if(id==35){ s.al=lin(vec3(.2,.26,.36))*(.8+.3*step(.4,fract(p.y*3.))); }
  else if(id==36){ s.al=lin(vec3(.13,.38,.1))*(.7+.6*vn3(p*4.)); }
  else if(id==37){ s.al=lin(vec3(.98,.62,.72))*(.75+.45*vn3(p*5.)); }
  else if(id==38){ s.al=lin(vec3(.36,.62,.12))*(.7+.6*vn3(p*4.)); }
  else if(id>=40&&id<=45){ s.al=lin(flowerCol(float(id-40))); s.rough=.55; s.emi=s.al*.08; }
  return s;
}
void basis(out vec3 f,out vec3 u,out vec3 r){ f=vec3(0,sin(pitch),-cos(pitch)); u=vec3(0,cos(pitch),sin(pitch)); r=vec3(1,0,0); }
// 立体投影：屏幕上离中心 q 的点，看向偏离视轴 2·atan(q/2f) 的方向
void camRay(vec2 px,out vec3 ro,out vec3 rd){
  vec2 q=vec2(px.x-960.,540.-px.y)/540.; float m=length(q); float th=2.*atan(m/(2.*foc));
  vec3 f,u,r; basis(f,u,r); vec2 d=m>1e-5?q/m:vec2(0);
  rd=cos(th)*f+sin(th)*(d.x*r+d.y*u); rd.xz=rot(yaw)*rd.xz; ro=vec3(0,eyeH,0);
}
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){
  if(t<FAR) col=mix(col,vec3(.6,.76,.95),clamp((t-30.)*.0045,0.,.6));
  // 落地扑起来的花瓣
  float tb=Tf-3.62; if(tb>0.&&tb<2.6){
    vec3 f,u,r; basis(f,u,r);
    for(int i=0;i<130;i++){ float fi=float(i);
      float a=h1(fi)*6.2831853, sp=3.+h1(fi+1.)*9.;
      vec3 c=bal+vec3(sin(a)*(1.+sp*tb*.75),.3+(1.5+h1(fi+2.)*7.5)*tb-3.2*tb*tb+sin(tb*7.+fi)*.3,cos(a)*(1.+sp*tb*.75)+h1(fi+3.)*tb*5.);
      if(c.y<.1) c.y=.1;
      vec3 d=c-ro; float dist=length(d); d/=dist; d.xz=rot(-yaw)*d.xz;
      float th=acos(clamp(dot(d,f),-1.,1.)); if(th>2.6) continue;
      vec2 pl=vec2(dot(d,r),dot(d,u)); float l=length(pl); if(l<1e-4) continue;
      vec2 q=pl/l*2.*foc*tan(th*.5); vec2 sc=vec2(960.+q.x*540.,540.-q.y*540.);
      float sz=foc*540.*.22/max(dist,9.)*2.; vec2 v=(px-sc)/sz; if(dot(v,v)>4.) continue;
      v=rot(fi+tb*(4.+h1(fi)*6.))*v; v.y*=1.5+sin(tb*9.+fi*3.);
      float m=length(v)-1.; vec3 pc=flowerCol(floor(h1(fi+7.)*6.));
      col=mix(col,lin(pc)*(v.x>0.?1.5:1.),smoothstep(.25,-.25,m)); }
  }
  return col;
}`,
};

let R, P;
const vars = (t) => {
  const u = seg(t, 1.15, 3.45, ease.glide);
  const foc = Math.exp(Math.log(0.34) + (Math.log(1.22) - Math.log(0.34)) * u) * (1 + 0.04 * seg(t, 3.45, 6.2, ease.linear));
  const pitch = -Math.PI / 2 + (Math.PI / 2 + 0.17) * seg(t, 1.0, 3.35, ease.move);
  const yaw = keys(t, [[0, -0.75], [1.15, -0.34, ease.linear], [3.0, 0, ease.glide]]);
  const eyeH = keys(t, [[0, 7.2], [1.1, 6.6, ease.linear], [3.4, 2.7, ease.glide]]);
  // 气球：从右上方飘下来，3.62 秒触地后弹一下
  const b = seg(t, 0, 3.62, ease.linear);
  const bx = 24 - 17.2 * ease.glide(b), bz = -24 + 9.5 * b;
  const td = t - 3.62;
  const by = td < 0 ? 13 * (1 - b) ** 1.35 + 0.0 : 0.55 * Math.abs(Math.sin(td * 7)) * Math.exp(-td * 2.6);
  const blade = 0.7 * t + (t > 3.6 ? 3.4 * ((t - 3.6) - (1 - Math.exp(-(t - 3.6) * 2.5)) / 2.5) : 0);
  return { T: t, Tf: R.frameT, foc, pitch, yaw, eyeH, bal: [bx, by, bz], blade, bob: 0 };
};

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '展开', from: 0, to: DUR, what: '花田小星球摊平成地平视角，热气球落在风车旁，花瓣扑起', hero: '花田星球与风车', cam: '下沉', why: '风车从星球顶上一路转回画心' }],
  events: [{ t: 0.4, what: '星球自转' }, { t: 1.15, what: '开始摊平' }, { t: 3.62, what: '气球落地，花瓣扑起' }, { t: 5.0, what: '风车飞转' }],
  async load() { R = renderer(W, H); P = R.compile(scene); },
  draw(ctx, t) { R.frameT = t; R.shoot(ctx, t, P, vars, { samples: 12, shutter: 0.45, exposure: 0.93, vignette: 0.18, sat: 1.08 }); },
};
