// 181 分瓣翻牌字钟：窗边一只翻牌钟走到整点，分个位那片牌一落，牌上的瓢虫被掀得起飞。
// 全部用片元着色器做光线追踪：直射日光（带窗框和叶影）、一次反弹的环境光、反射、景深、运动模糊。单位：厘米。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys } from '/kit/lib.js';
import { DUR, FLAP, TAKEOFF, LAND, SHUT } from './timing.js';
const W = 1920, H = 1080, FPS = 24, PASSES = 48, SPP = 8;
const HY = 5.1, PI = Math.PI;
const COL = [-6.9, -2.7, 2.7, 6.9];

const FRAG = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,focD,apert,sway;
uniform vec4 ANG; uniform sampler2D D;
uniform vec3 bP,bX,bY,bZ; uniform float bOpen,bWing,bWalk,bAnt,bFly,BS;
uniform int s0,ONE;
out vec4 o;
const float HH=3.4,CW=3.9,TK=.17,GP=.035,HY=5.1;
const vec3 L=normalize(vec3(-.50,.66,.56));
const vec3 SUN=vec3(3.35,2.72,1.95);
const vec4 OLD=vec4(0.,3.,2.,3.), NEW=vec4(1.,0.,0.,0.);
uint rs;
float rnd(){ rs=rs*747796405u+2891336453u; uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u; return float((w>>22u)^w)/4294967295.; }
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float a=0.,s=.5; for(int k=0;k<4;k++){ a+=s*vn(p); p=p*2.03+17.1; s*=.5; } return a; }

float HT; vec3 HN; int HM; vec4 HU;
void hit(float t,vec3 n,int m,vec4 u){ HT=t; HN=n; HM=m; HU=u; }

// —— 基本形 ——
float rr(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float sdShell(vec3 p){ float d2=max(rr(p.xy-vec2(0.,5.2),vec2(10.35,4.72),1.9),-rr(p.xy-vec2(0.,5.1),vec2(9.08,3.62),.5));
  float bv=.34; vec2 w=vec2(d2+bv,abs(p.z+1.55)-2.45+bv); return min(max(w.x,w.y),0.)+length(max(w,0.))-bv; }
float sdTrim(vec3 p){ float d2=abs(rr(p.xy-vec2(0.,5.1),vec2(9.5,4.04),.9))-.11; vec2 w=vec2(d2,abs(p.z-.9)-.09)+.04; return min(max(w.x,w.y),0.)+length(max(w,0.))-.04; }
float sdCase(vec3 p){ return min(sdShell(p),sdTrim(p)); }
bool slab(vec3 ro,vec3 rd,vec3 lo,vec3 hi,out float a,out float b){ vec3 i=1./rd,t0=(lo-ro)*i,t1=(hi-ro)*i,n=min(t0,t1),f=max(t0,t1); a=max(max(n.x,n.y),n.z); b=min(min(f.x,f.y),f.z); return b>max(a,0.); }
void casing(vec3 ro,vec3 rd){
  float a,b; if(!slab(ro,rd,vec3(-10.45,.42,-4.05),vec3(10.45,9.97,1.05),a,b)) return;
  float t=max(a,.002); b=min(b,HT);
  { vec2 e0=ro.xy+rd.xy*t-vec2(0.,5.1), e1=ro.xy+rd.xy*b-vec2(0.,5.1), lim=vec2(8.75,3.3); if(all(lessThan(abs(e0),lim))&&all(lessThan(abs(e1),lim))) return; }
  for(int i=0;i<90*ONE;i++){ if(t>b) return; vec3 p=ro+rd*t; float d=sdCase(p);
    if(d<.0022){ const vec2 k=vec2(1.,-1.); const float e=.004; vec3 n=normalize(k.xyy*sdCase(p+k.xyy*e)+k.yyx*sdCase(p+k.yyx*e)+k.yxy*sdCase(p+k.yxy*e)+k.xxx*sdCase(p+k.xxx*e));
      hit(t,n,sdTrim(p)<sdShell(p)?3:2,vec4(p,0.)); return; }
    t+=max(d,.004); }
}
// 一片牌：绕 x 方向的轴转 th。th=0 立在轴上方，th=π 垂在轴下方，中途伸向观众
void plate(vec3 ro,vec3 rd,float cx,float th,float z0,float dF,float dB,float lift){
  float c=cos(th),s=sin(th); vec3 r=vec3(0.,c,s),n=vec3(0.,-s,c), q=ro-vec3(cx,HY,z0);
  vec3 p0=vec3(q.x,dot(q,r)-lift,dot(q,n)), d=vec3(rd.x,dot(rd,r),dot(rd,n));
  float a,b; if(!slab(p0,d,vec3(-CW*.5,GP,-TK*.5),vec3(CW*.5,HH,TK*.5),a,b)) return; if(a<.002||a>HT) return;
  vec3 p=p0+d*a; const float K=.34; vec2 cq=vec2(abs(p.x)-(CW*.5-K),p.y-(HH-K)); if(cq.x>0.&&cq.y>0.&&length(cq)>K) return;
  if(p.y<.40 && abs(p.x)>CW*.5-.24) return;
  vec3 ln; float face=0.;
  if(abs(abs(p.z)-TK*.5)<.0006){ face=sign(p.z); ln=vec3(0.,0.,face); }
  else if(abs(abs(p.x)-CW*.5)<.0006) ln=vec3(sign(p.x),0.,0.);
  else ln=vec3(0.,p.y>1.?1.:-1.,0.);
  hit(a,vec3(ln.x,0.,0.)+r*ln.y+n*ln.z,4,vec4(p.x,p.y,face,face<0.?dB:dF));
}
void ellipsoid(vec3 ro,vec3 rd,vec3 c,vec3 r,int m,vec4 u){
  vec3 o1=(ro-c)/r,d=rd/r; float A=dot(d,d),B=dot(o1,d),C=dot(o1,o1)-1.,h=B*B-A*C; if(h<0.) return;
  float t=(-B-sqrt(h))/A; if(t<.002||t>HT) return; vec3 p=o1+d*t; hit(t,normalize(p/r),m,vec4(ro+rd*t,u.w));
}
void capsule(vec3 ro,vec3 rd,vec3 pa,vec3 pb,float r,int m,float w){
  vec3 ba=pb-pa,oa=ro-pa; float baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),oaoa=dot(oa,oa),dd=dot(rd,rd);
  float A=baba*dd-bard*bard,B=baba*rdoa-baoa*bard,C=baba*oaoa-baoa*baoa-r*r*baba,h=B*B-A*C; if(h<0.) return;
  float t=(-B-sqrt(h))/A,y=baoa+t*bard;
  if(!(y>0.&&y<baba)){ vec3 oc=y<=0.?oa:ro-pb; float b2=dot(rd,oc),c2=dot(oc,oc)-r*r,h2=b2*b2-dd*c2; if(h2<0.) return; t=(-b2-sqrt(h2))/dd; y=y<=0.?0.:baba; }
  if(t<.002||t>HT) return; hit(t,normalize((oa+t*rd-ba*clamp(y/baba,0.,1.))),m,vec4(ro+rd*t,w));
}
// 竖着的圆柱：花盆、杯子
void vcyl(vec3 ro,vec3 rd,vec3 c,float r,float ht,int m){
  vec2 o1=ro.xz-c.xz,d=rd.xz; float A=dot(d,d),B=dot(o1,d),C=dot(o1,o1)-r*r,h=B*B-A*C;
  if(h>0.){ float t=(-B-sqrt(h))/A,y=ro.y+rd.y*t-c.y; if(t>.002&&t<HT&&y>0.&&y<ht) hit(t,normalize(vec3(o1.x+d.x*t,0.,o1.y+d.y*t)),m,vec4(ro+rd*t,0.)); }
  if(rd.y<0.){ float t=(c.y+ht-ro.y)/rd.y; vec2 q=o1+d*t; if(t>.002&&t<HT&&dot(q,q)<r*r) hit(t,vec3(0.,1.,0.),m,vec4(ro+rd*t,1.-length(q)/r)); }
}
// 侧面的拨轮
void knob(vec3 ro,vec3 rd){
  vec2 o1=ro.yz-vec2(5.1,-1.5),d=rd.yz; float A=dot(d,d),B=dot(o1,d),C=dot(o1,o1)-.81,h=B*B-A*C;
  if(h>0.){ float t=(-B-sqrt(h))/A,x=ro.x+rd.x*t; if(t>.002&&t<HT&&x>10.3&&x<10.9){ vec2 q=(o1+d*t)/.9; float an=atan(q.y,q.x); vec3 n=vec3(0.,q.x,q.y)+vec3(0.,-q.y,q.x)*.5*sin(an*18.)*.6; hit(t,normalize(n),3,vec4(ro+rd*t,0.)); } }
  float t=(10.9-ro.x)/rd.x; vec2 q=o1+d*t; if(t>.002&&t<HT&&dot(q,q)<.81) hit(t,vec3(1.,0.,0.),3,vec4(ro+rd*t,0.));
}
// 叶子：两头尖的薄片
void leaf(vec3 ro,vec3 rd,vec3 c,vec3 u,vec3 n,float len,float wid,float k){
  vec3 v=normalize(cross(n,u)); n=cross(u,v); float dn=dot(rd,n); float t=dot(c-ro,n)/dn; if(!(t>.002&&t<HT)) return;
  vec3 q=ro+rd*t-c; float a=dot(q,u)/len,b=dot(q,v)/wid; if(a<0.||a>1.) return; if(abs(b)>sin(a*3.14159)*(1.1-.35*a)) return;
  vec3 nn=normalize(n+v*(b*1.3-sign(b)*.35)+u*(a-.45)*.9); hit(t,dn<0.?nn:-nn,12,vec4(a,b,k,0.));
}
void plant(vec3 ro,vec3 rd){
  float a,b; if(!slab(ro,rd,vec3(-18.,0.,-9.),vec3(-6.,15.,-1.),a,b)) return;
  vcyl(ro,rd,vec3(-12.4,0.,-5.),2.05,4.6,11);
  vcyl(ro,rd,vec3(-12.4,4.1,-5.),2.3,.62,11);
  for(int i=0;i<34*ONE;i++){ float f=float(i); float h1=h21(vec2(f,1.3)),h2=h21(vec2(f,7.7)),h3=h21(vec2(f,3.1));
    float an=f*2.39996+h1*.6, el=.15+1.2*h2; vec3 dir=normalize(vec3(cos(an)*cos(el),sin(el),sin(an)*cos(el)));
    vec3 base=vec3(-12.4,4.6,-5.)+dir*(.5+2.4*h3); base.x+=sway*.12*sin(f*1.7); base.y+=sway*.07*cos(f*2.3);
    leaf(ro,rd,base,dir,normalize(vec3(h3-.5,1.,.45+h1-.5)),2.2+1.8*h1,.82+.4*h2,h3); }
}
void daisy(vec3 ro,vec3 rd){
  const vec3 C=vec3(-6.9,.95,7.0); float a,b; if(!slab(ro,rd,C-1.9,C+1.9,a,b)) return;
  vec3 nn=normalize(vec3(.12,.82,.56)), e1=normalize(cross(nn,vec3(0.,0.,1.))), e2=cross(nn,e1);
  for(int i=0;i<15*ONE;i++){ float f=float(i), an=f*.419+.2*h21(vec2(f,4.)); vec3 u=normalize(e1*cos(an)+e2*sin(an)+nn*.14*h21(vec2(f,8.))); leaf(ro,rd,C+u*.3,u,nn,1.25+.25*h21(vec2(f,6.)),.25,-1.); }
  ellipsoid(ro,rd,C,vec3(.46,.36,.46),17,vec4(0.));
  capsule(ro,rd,C-vec3(0.,.2,0.),vec3(-9.6,.14,6.3),.13,18,0.);
}
// —— 瓢虫。自己的坐标：x 右、y 上、z 头朝向 ——
vec3 bLocal(vec3 v){ return vec3(dot(v,bX),dot(v,bY),dot(v,bZ)); }
vec3 bWorld(vec3 v){ return bX*v.x+bY*v.y+bZ*v.z; }
mat3 rotZ(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0, -s,c,0, 0,0,1); }
mat3 rotX(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
void elytron(vec3 o0,vec3 d0,float side){
  mat3 M=rotZ(side*bOpen*1.05)*rotX(-bOpen*.75); vec3 pv=vec3(side*.04,.40,.30);
  vec3 o1=transpose(M)*(o0-pv)+pv, d=transpose(M)*d0;
  vec3 c=vec3(0.,-.02,-.13), r=vec3(.63,.54,.76), q=(o1-c)/r, e=d/r; float A=dot(e,e),B=dot(q,e),C=dot(q,q)-1.,h=B*B-A*C; if(h<0.) return; h=sqrt(h);
  for(int k=0;k<2;k++){ float t=(-B+(k==0?-h:h))/A; if(t<.002||t>HT) continue; vec3 p=o1+d*t; if(p.y<-.03||side*p.x<.006||p.z>.43) continue;
    vec3 n=normalize((p-c)/(r*r)); bool inner=dot(n,d)>0.; if(inner) n=-n; hit(t,bWorld(M*n),inner?6:5,vec4(p,side)); return; }
}
void wing(vec3 o0,vec3 d0,float side){
  float beat = bFly>.5 ? mix(-.35,1.15,rnd()) : .06;
  vec3 pv=vec3(side*.14,.30,.12);
  vec3 ufly=normalize(vec3(side*cos(beat),sin(beat),-.30)), ufold=normalize(vec3(side*.10,.02,-1.));
  vec3 u=normalize(mix(ufold,ufly,smoothstep(.35,1.,bWing)));
  vec3 v=normalize(vec3(0.,0.,-1.)-u*(-u.z)), n=normalize(cross(u,v));
  float t=dot(pv-o0,n)/dot(d0,n); if(!(t>.002&&t<HT)) return; vec3 q=o0+d0*t-pv;
  float len=mix(.78,1.05,bWing); vec2 e=vec2((dot(q,u)-len*.5)/(len*.5),(dot(q,v)-.04)/mix(.14,.34,bWing)); float rr2=dot(e,e); if(rr2>1.) return;
  float vein=step(abs(e.y+.35-.25*e.x),.06)+step(abs(e.y-.1-.1*e.x),.04)+step(.86,rr2);
  if(rnd()>(bFly>.5?.46:.55)+.35*min(vein,1.)) return;
  hit(t,bWorld(dot(n,d0)<0.?n:-n),9,vec4(min(vein,1.),0.,0.,0.));
}
void bug(vec3 ro,vec3 rd){
  vec3 oc=ro-bP; float B=dot(oc,rd),C=dot(oc,oc)-3.2*BS*BS; if(C>0.&&(B>0.||B*B-C<0.)) return;
  vec3 o0=bLocal(oc)/BS, d=bLocal(rd)/BS;
  float t0=HT; int m0=HM; vec3 n0=HN; vec4 u0=HU;
  for(int k=0;k<3*ONE;k++){ vec3 c = k==0?vec3(0.,0.,-.14):k==1?vec3(0.,.10,.52):vec3(0.,.05,.77), r = k==0?vec3(.55,.36,.66):k==1?vec3(.41,.30,.26):vec3(.24,.19,.18);
    vec3 q=(o0-c)/r, e=d/r; float A=dot(e,e),Bq=dot(q,e),h=Bq*Bq-A*(dot(q,q)-1.); if(h>0.){ float t=(-Bq-sqrt(h))/A; if(t>.002&&t<HT){ vec3 p=q+e*t; hit(t,bWorld(normalize(p/r)),k==0?7:8,vec4(p,float(k))); } } }
  for(int k=0;k<2*ONE;k++) elytron(o0,d,k==0?1.:-1.);
  for(int s=0;s<2*ONE;s++){ float sd=float(s*2-1);
    for(int i=0;i<3*ONE;i++){ float fi=float(i); float ph=bWalk+3.14159*mod(fi+float(s),2.);
      float z=.36-.34*fi, dz=.17-.17*fi, step=.13*sin(ph), up=.09*max(0.,cos(ph))*(1.-bFly);
      vec3 hip=vec3(sd*.28,-.02,z), knee=vec3(sd*.70,.08+up,z+dz+step*.5), foot=vec3(sd*.88,-.30+up+.10*bFly,z+2.*dz+step-.18*bFly);
      for(int j=0;j<2*ONE;j++) capsule(o0,d,j==0?hip:knee,j==0?knee:foot,j==0?.062:.047,10,0.); }
    vec3 a0=vec3(sd*.12,.14,.89), a1=vec3(sd*(.36+.04*bAnt),.36+.10*sd*bAnt,1.14);
    for(int j=0;j<2*ONE;j++) capsule(o0,d,j==0?a0:a1,j==0?a1:a1+vec3(sd*.02,.01,.02),j==0?.026:.062,10,0.);
    if(bWing>.02) wing(o0,d,sd);
  }
  if(HT<t0){ if(HM==10) HN=bWorld(HN); HN=normalize(HN); }
}

void scene(vec3 ro,vec3 rd,float far){
  HT=far; HM=0;
  if(rd.y<-1e-4){ float t=-ro.y/rd.y; vec3 p=ro+rd*t; if(t>.002&&t<HT&&p.z>-9.) hit(t,vec3(0.,1.,0.),1,vec4(p,0.)); }
  if(rd.z<-1e-4){ float t=(-9.-ro.z)/rd.z; if(t>.002&&t<HT) hit(t,vec3(0.,0.,1.),13,vec4(ro+rd*t,0.)); }
  casing(ro,rd);
  { float t=(-1.2-ro.z)/rd.z; vec3 p=ro+rd*t; if(t>.002&&t<HT&&abs(p.x)<9.2&&p.y>1.35&&p.y<8.85) hit(t,vec3(0.,0.,rd.z<0.?1.:-1.),14,vec4(p,0.)); }
  { float a,b; if(slab(ro,rd,vec3(-8.95,1.3,-.55),vec3(8.95,8.95,3.7),a,b)){
      for(int i=0;i<4*ONE;i++){ float cx = i==0?-6.9:i==1?-2.7:i==2?2.7:6.9; if(!slab(ro,rd,vec3(cx-2.,1.3,-.55),vec3(cx+2.,8.95,3.7),a,b)) continue;
        float th=ANG[i], dO=OLD[i], dN=NEW[i];
        for(int k=0;k<7*ONE;k++){          // 0 翻动片，1 上半静片，2 下半静片，3～6 后面叠着的备片
          float an = k==0?th:((k==1||k==3||k==5)?0.:3.14159265), z0 = k==0?0.:k<3?-.17:k<5?-.34:-.51;
          float dF = k==0?dO:k==1?dN:k==2?dO:-1., dB = k==0?dN:k==1?dN:k==2?dO:-1.;
          plate(ro,rd,cx,an,z0,dF,dB,k<3?0.:k<5?.11:.22); }
      } } }
  // 轴
  { vec2 o1=ro.yz-vec2(HY,-.36),d=rd.yz; float A=dot(d,d),B=dot(o1,d),C=dot(o1,o1)-.0256,h=B*B-A*C; if(h>0.){ float t=(-B-sqrt(h))/A; if(t>.002&&t<HT&&abs(ro.x+rd.x*t)<9.1){ vec2 q=(o1+d*t)/.16; hit(t,vec3(0.,q),3,vec4(ro+rd*t,0.)); } } }
  // 冒号
  { float a,b; if(slab(ro,rd,vec3(-.55,1.4,-1.2),vec3(.55,8.8,-.42),a,b)&&a>.002&&a<HT){ vec3 p=ro+rd*a; vec3 n=abs(p.z+.42)<.001?vec3(0.,0.,1.):vec3(sign(p.x),0.,0.); hit(a,n,14,vec4(p,0.)); }
    ellipsoid(ro,rd,vec3(0.,6.45,-.42),vec3(.40,.40,.24),15,vec4(0.)); ellipsoid(ro,rd,vec3(0.,3.75,-.42),vec3(.40,.40,.24),15,vec4(0.)); }
  knob(ro,rd);
  ellipsoid(ro,rd,vec3(-7.6,.2,-.9),vec3(1.35,.46,1.5),3,vec4(0.));
  ellipsoid(ro,rd,vec3(7.6,.2,-.9),vec3(1.35,.46,1.5),3,vec4(0.));
  plant(ro,rd);
  vcyl(ro,rd,vec3(11.4,0.,6.0),1.75,3.0,16);
  daisy(ro,rd);
  bug(ro,rd);
}

// —— 光 ——
float gobo(vec3 p){
  vec3 U=normalize(cross(vec3(0.,1.,0.),L)),V=cross(L,U); float a=dot(p,U),b=dot(p,V);
  float e=.55; float w=smoothstep(-e,e,a+12.6)*smoothstep(-e,e,12.5-a)*smoothstep(-e,e,13.2-b);
  w*=1.-smoothstep(-e,e,a+10.9)*smoothstep(-e,e,-9.7-a);
  w*=1.-smoothstep(-e,e,b-11.4)*smoothstep(-e,e,12.2-b)*smoothstep(-e,e,a-1.);
  // 窗外的叶子影，轻轻晃
  float sh=0.; for(int i=0;i<12;i++){ float f=float(i); vec2 c=vec2(-9.5+5.2*h21(vec2(f,2.))+.35*sway*sin(f), 10.2+4.5*h21(vec2(f,5.))+.2*sway*cos(f*1.3)); vec2 q=vec2(a,b)-c; float an=h21(vec2(f,9.))*3.14; q=mat2(cos(an),sin(an),-sin(an),cos(an))*q; sh=max(sh,1.-smoothstep(.75,1.15,length(q*vec2(.62,1.5)))); }
  return .07+.93*w*(1.-.8*sh);
}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.20,.12,.075),vec3(.16,.24,.50),smoothstep(-.25,.35,d.y));
  c+=vec3(2.4,2.05,1.6)*smoothstep(.80,.93,dot(d,normalize(vec3(-.55,.48,.68))));
  c+=vec3(.55,.75,1.15)*smoothstep(.72,.95,dot(d,normalize(vec3(.85,.28,.45))));
  return c;
}
struct Mat{ vec3 alb; float spec, rough, metal; };
vec3 spots(vec3 p,float side){
  float x=abs(p.x); vec3 red=vec3(.62,.014,.004); red*=.9+.2*vn(p.xz*9.);
  float m=0.; vec3 S[4]=vec3[4](vec3(.02,.24,.125),vec3(.37,.02,.135),vec3(.23,-.50,.12),vec3(.53,-.32,.08));
  for(int i=0;i<4;i++){ float d=length(vec2(x,p.z)-S[i].xy); m=max(m,1.-smoothstep(S[i].z-.012,S[i].z+.012,d)); }
  float seam=1.-smoothstep(.010,.028,x);
  return mix(red,vec3(.006,.004,.004),max(m,seam*.9));
}
Mat material(vec3 p){
  Mat m=Mat(vec3(.5),.04,.3,0.);
  if(HM==1){ float g=fbm(vec2(p.x*.16,p.z*.9)); float ring=fbm(vec2(p.x*.07+g*1.5,p.z*2.6+g*5.)); m.alb=mix(vec3(.060,.022,.008),vec3(.30,.13,.045),smoothstep(.28,.72,ring)); m.alb*=.85+.3*vn(vec2(p.x*3.,p.z*22.)); m.spec=.05; m.rough=.12; }
  else if(HM==2){ m.alb=vec3(.74,.63,.43)*(.97+.05*fbm(p.xy*1.3)); m.spec=.05; m.rough=.03; }
  else if(HM==3){ m.alb=vec3(.86,.58,.22); m.spec=1.; m.rough=.16+.08*fbm(p.xy*4.); m.metal=1.; }
  else if(HM==4){
    float face=HU.z; vec2 q=HU.xy;
    if(face==0.){ m.alb=vec3(.48,.43,.35); m.spec=.05; m.rough=.3; }
    else if(HU.w<-.5){ m.alb=vec3(.022,.022,.024); }
    else { float yc=face>0.?q.y:-q.y; vec2 uv=vec2((HU.w+q.x/CW+.5)/4.,(HH-yc)/(2.*HH)); float g=textureLod(D,uv,0.).r;
      vec3 card=vec3(.017,.017,.020)*(.8+.4*fbm(vec2(q.x,yc)*3.)); vec3 ink=vec3(.83,.77,.61)*(.93+.09*fbm(vec2(q.x,yc)*7.));
      m.alb=mix(card,ink,g); m.spec=.035; m.rough=.24; } }
  else if(HM==5){ m.alb=spots(HU.xyz,HU.w); m.spec=.06; m.rough=.03; }
  else if(HM==6){ m.alb=vec3(.09,.006,.003); }
  else if(HM==7){ m.alb=vec3(.012,.008,.006)*(1.+2.*step(.5,fract(HU.z*4.))); m.spec=.05; m.rough=.2; }
  else if(HM==8){ vec3 q=HU.xyz; float w=0.; if(HU.w<1.5) w=smoothstep(.55,.62,abs(q.x))*smoothstep(.15,.3,q.z); else w=1.-smoothstep(.20,.27,length(vec2(abs(q.x)-.58,q.y-.35)));
    m.alb=mix(vec3(.007,.006,.006),vec3(.80,.76,.64),w); m.spec=.06; m.rough=.05; }
  else if(HM==9){ m.alb=mix(vec3(.45,.40,.34),vec3(.10,.06,.04),HU.x); m.spec=.12; m.rough=.1; }
  else if(HM==10){ m.alb=vec3(.010,.008,.007); m.spec=.05; m.rough=.12; }
  else if(HM==11){ m.alb=vec3(.42,.12,.045)*(.8+.4*fbm(p.xy*2.+p.z)); if(HU.w>.18) m.alb=vec3(.035,.02,.012); }
  else if(HM==12&&HU.z<0.){ m.alb=vec3(.80,.79,.74)*(.9+.1*step(.02,abs(abs(HU.y)-.3))); m.spec=.03; m.rough=.2; }
  else if(HM==12){ float a=HU.x,b=HU.y; m.alb=mix(vec3(.025,.11,.018),vec3(.11,.27,.035),HU.z); m.alb*=1.+1.1*(1.-smoothstep(.02,.10,abs(b))); m.spec=.05; m.rough=.1; }
  else if(HM==13){ m.alb=vec3(.010,.070,.36)*(.86+.28*fbm(p.xy*.55))*(.95+.1*vn(p.xy*14.)); m.spec=.0; }
  else if(HM==14){ m.alb=vec3(.010,.010,.012); }
  else if(HM==15){ m.alb=vec3(.83,.77,.61); m.spec=.04; m.rough=.1; }
  else if(HM==17){ m.alb=vec3(.82,.42,.015)*(.7+.6*vn(p.xz*22.)); }
  else if(HM==18){ m.alb=vec3(.06,.16,.02); }
  else if(HM==16){ m.alb=vec3(.72,.72,.70); if(HU.w>.14) m.alb=vec3(.045,.016,.006); m.spec=.05; m.rough=.03; }
  return m;
}
vec3 cosHemi(vec3 n){ float a=6.28318*rnd(),z=rnd()*2.-1.; return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)); }
vec3 jit(){ return vec3(rnd(),rnd(),rnd())*2.-1.; }
// 六步都走同一个 scene 调用：0 主光线 1 它的日影 2 一次反弹 3 反弹点的日影 4 反射 5 反射点的日影
vec3 trace(vec3 ro,vec3 rd){
  vec3 p=vec3(0.),n=vec3(0.,1.,0.),q=vec3(0.),p2=vec3(0.),n2=vec3(0.,1.,0.),p4=vec3(0.),n4=vec3(0.,1.,0.),bd=vec3(0.,1.,0.),r=vec3(0.,1.,0.);
  Mat m=Mat(vec3(0.),0.,0.,0.),m2=m,m4=m; int mm=0; float vis=0.,v2=0.,v4=0.; bool h2=false,h4=false,needR=false;
  for(int st=0;st<6*ONE;st++){
    vec3 O=ro,Dr=rd; float far=200.;
    if(st==1){ if(!(dot(n,L)>0.||mm==12||mm==9)) continue; O=(mm==12||mm==9)?p+L*.02:q; }
    else if(st==2){ bd=cosHemi(n); O=q; Dr=bd; far=40.; }
    else if(st==3){ if(!h2||dot(n2,L)<=0.) continue; O=p2+n2*.006; }
    else if(st==4){ if(!needR) continue; O=q; Dr=r; far=80.; }
    else if(st==5){ if(!h4||dot(n4,L)<=0.) continue; O=p4+n4*.006; }
    bool sh=st==1||st==3||st==5; if(sh){ Dr=normalize(L+.022*jit()); far=60.; }
    scene(O,Dr,far);
    if(sh){ float v=HM==0?1.:0.; if(st==1) vis=v; else if(st==3) v2=v; else v4=v; continue; }
    if(HM==0){ if(st==0) return env(rd); continue; }
    vec3 hp=O+Dr*HT, hn=HN; if(dot(hn,Dr)>0.&&!(st==0&&HM==5)) hn=-hn; int hmat=HM; Mat mt=material(hp);
    if(st==0){ p=hp; n=hn; mm=hmat; m=mt; q=p+n*.006; needR=m.spec>0.; r=normalize(reflect(rd,n)+m.rough*jit()); }
    else if(st==2){ h2=true; p2=hp; n2=hn; m2=mt; }
    else { h4=true; p4=hp; n4=hn; m4=mt; }
  }
  float g=gobo(p), nl=dot(n,L); vis*=g;
  vec3 direct=SUN*max(nl,0.)*vis;
  if(mm==12) direct+=SUN*max(-nl,0.)*.55*vis;
  if(mm==9) direct=SUN*(.35+.5*abs(nl))*vis;
  vec3 ind = h2 ? m2.alb*(SUN*max(dot(n2,L),0.)*v2*gobo(p2)+env(n2)*.22) : env(bd)*.85;
  vec3 rc=vec3(0.);
  if(needR){ if(h4){ rc=m4.alb*(SUN*max(dot(n4,L),0.)*v4*gobo(p4)+env(n4)*.55); if(m4.metal>.5) rc=m4.alb*(env(reflect(r,n4))*.6+.05); } else rc=env(r); }
  if(m.metal>.5) return rc*m.alb + m.alb*SUN*pow(max(dot(r,L),0.),40.)*vis*1.2 + m.alb*ind*.12;
  vec3 c=m.alb*(direct+ind);
  if(m.spec>0.){ float f=m.spec+(1.-m.spec)*pow(1.-clamp(dot(-rd,n),0.,1.),5.)*.45; float k=clamp(m.rough*3.,0.,1.);
    c=c*(1.-f*.5)+rc*f + SUN*pow(max(dot(reflect(rd,n),L),0.),mix(900.,30.,k))*vis*f*mix(9.,1.2,k); }
  return c;
}
void main(){
  uvec2 px=uvec2(gl_FragCoord.xy); vec3 sum=vec3(0.);
  for(int s=0;s<${SPP}*ONE;s++){
    int id=s0+s; rs=px.x*1973u+px.y*9277u+uint(id)*26699u+1u; rnd(); rnd();
    vec2 j=vec2(rnd(),rnd())-.5; vec2 u=((gl_FragCoord.xy+j)*2.-R)/R.y;
    vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc); vec3 fp=cP+rd*(focD/dot(rd,cZ));
    float an=6.28318*rnd(), ra=sqrt(rnd())*apert; vec3 ro=cP+(cX*cos(an)+cY*sin(an))*ra; rd=normalize(fp-ro);
    vec3 c=trace(ro,rd); sum+=min(c,vec3(9.));
  }
  o=vec4(sum,1.);
}`;

const POST = `uniform sampler2D A; uniform vec2 R; uniform float N,ex,T; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 tm(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=gl_FragCoord.xy/R,q=u-.5; vec3 c=texture(A,u).rgb/N*ex;
  vec3 halo=vec3(0); for(int i=0;i<24;i++){ float a=float(i)*2.39996,r=sqrt(float(i)+.5)*4.2; halo+=max(texture(A,u+vec2(cos(a),sin(a))*r/R).rgb/N*ex-1.7,0.); } c+=halo/24.*.25;
  c*=1.-.42*dot(q,q)*1.6;
  float m=max(c.r,max(c.g,c.b)); vec3 keep=c*(tm(vec3(m)).r/max(m,1e-4)); c=mix(tm(c),keep,.45);
  c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.16);
  o=vec4(c+(h(gl_FragCoord.xy+fract(T)*913.)-.5)*.018,1.); }`;

// —— 牌面上的数字：0 1 5 9 ——
function atlas() {
  const cw = 512, ch = 892, cv = document.createElement('canvas'); cv.width = cw * 4; cv.height = ch;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, ch); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = '700 700px Bahnschrift'; g.fontStretch = 'condensed';
  const ref = g.measureText('0'), rh = ref.actualBoundingBoxAscent + ref.actualBoundingBoxDescent, k = (ch * 0.72) / rh, rw = ref.actualBoundingBoxLeft + ref.actualBoundingBoxRight, kx = Math.min(k, (cw * 0.68) / rw);
  ['0', '1', '5', '9'].forEach((s, i) => {
    const m = g.measureText(s), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    g.save(); g.translate(cw * i + cw / 2, ch / 2); g.scale(kx, k); g.fillText(s, m.actualBoundingBoxLeft - w / 2 - (s === '1' ? 8 : 0), (ref.actualBoundingBoxAscent - ref.actualBoundingBoxDescent) / 2); g.restore();
  });
  return cv;
}

// —— 牌怎么落 ——
function angle(i, t) {
  const { start, dur } = FLAP[i], land = start + dur;
  let a = 0;
  const pre = seg(t, start - 0.13, start - 0.03) * (1 - seg(t, start, start + 0.08)); a += 0.05 * pre;   // 松扣前先点一下
  if (t > start) a = Math.max(a, PI * Math.pow(Math.min(1, (t - start) / dur), 1.75));
  if (t > land) { const x = t - land; a = PI - (i === 0 ? 0.24 : 0.19) * Math.exp(-x * 11) * Math.abs(Math.sin((x * PI) / 0.11)); }  // 撞停弹两下
  if (i === 3 && t > LAND) { const x = t - LAND; a = PI - 0.035 * Math.exp(-x * 9) * Math.abs(Math.sin((x * PI) / 0.16)); }          // 瓢虫落上来，牌让一让
  return a;
}

// —— 瓢虫怎么走、怎么飞 ——
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  mix: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
  norm: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
};
function spline(K, t) { // 过每个关键点的光滑曲线
  if (t <= K[0][0]) return K[0][1];
  if (t >= K.at(-1)[0]) return K.at(-1)[1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const [t0, p0] = K[i], [t1, p1] = K[i + 1], h = t1 - t0, u = (t - t0) / h;
  const m = (j) => (j <= 0 || j >= K.length - 1 ? [0, 0, 0] : V.mul(V.sub(K[j + 1][1], K[j - 1][1]), 1 / (K[j + 1][0] - K[j - 1][0])));
  const m0 = i === 0 ? V.mul(V.sub(p1, p0), 2.4 / h) : m(i), m1 = m(i + 1), u2 = u * u, u3 = u2 * u;
  return [0, 1, 2].map((k) => (2 * u3 - 3 * u2 + 1) * p0[k] + (u3 - 2 * u2 + u) * h * m0[k] + (-2 * u3 + 3 * u2) * p1[k] + (u3 - u2) * h * m1[k]);
}
const CRAWL = 0.41;                                                    // 停在牌面上时身体中心离轴面的高度
const WALK = [[0, [8.42, 6.25, CRAWL]], [0.5, [8.38, 7.1, CRAWL]], [0.92, [8.14, 7.82, CRAWL]], [1.22, [7.6, 8.14, CRAWL]], [TAKEOFF, [7.6, 8.14, CRAWL]]];
const rotHinge = (p, a) => { const y = p[1] - HY, z = p[2], c = Math.cos(a), s = Math.sin(a); return [p[0], HY + y * c - z * s, y * s + z * c]; };
const onFlap = (t) => {
  const a = t > FLAP[3].start - 0.13 && t <= TAKEOFF ? angle(3, t) : 0, p = spline(WALK, Math.min(t, 1.3)), d = V.sub(spline(WALK, Math.min(t + 0.04, 1.22)), spline(WALK, Math.min(t - 0.02, 1.18)));
  let fwd = Math.hypot(...d) > 1e-4 ? V.norm(d) : [-1, 0.25, 0];
  fwd = V.norm(V.mix(fwd, [-0.95, 0.3, 0], seg(t, 1.0, 1.3, ease.glide)));
  const up = [0, 0, 1], r = (v) => { const q = rotHinge([v[0], v[1] + HY, v[2]], a); return [q[0], q[1] - HY, q[2]]; };
  return { p: rotHinge(p, a), fwd: r(fwd), up: r(up) };
};
function bugAt(t) {
  const off = onFlap(TAKEOFF);
  const REST = [8.2, 8.18, CRAWL];
  if (t <= TAKEOFF) return { ...onFlap(t), fly: 0 };
  if (t >= LAND) {
    const lift = rotHinge(REST, angle(3, t) - PI < 0 ? angle(3, t) - PI : 0);
    const crawl = seg(t, 5.12, 5.55, ease.glide);
    return { p: V.add(lift, [-0.45 * crawl, 0.12 * crawl, 0]), fwd: V.norm([-0.95, 0.3, 0]), up: [0, 0, 1], fly: 0 };
  }
  const K = [[TAKEOFF, off.p], [1.98, [7.0, 10.4, 3.2]], [2.42, [4.9, 11.35, 3.6]], [2.95, [2.6, 11.25, 3.4]], [3.42, [4.4, 10.0, 5.0]], [3.92, [8.5, 9.2, 2.6]], [LAND, REST]];
  const p = spline(K, t), bob = Math.sin(t * 17) * 0.14 * seg(t, TAKEOFF, 2.0) * (1 - seg(t, 3.9, LAND));
  const key = (list, i) => spline(list.map(([k, f, u]) => [k, i ? u : f]), t);
  const O = [[TAKEOFF, off.fwd, off.up], [1.98, [0.55, 0.75, 0.25], [-0.3, 0.45, 0.85]], [2.42, [-0.93, 0.28, 0.2], [0.05, 0.62, 0.78]], [2.95, [-0.62, 0.1, 0.55], [0, 0.72, 0.68]], [3.42, [0.82, -0.12, 0.45], [-0.1, 0.72, 0.66]], [3.92, [0.25, -0.8, -0.2], [0, 0.3, 0.95]], [LAND, [-0.95, 0.3, 0], [0, 0, 1]]];
  return { p: V.add(p, [0, bob, 0]), fwd: V.norm(key(O, 0)), up: V.norm(key(O, 1)), fly: 1 };
}

function camera(t) {
  // 开头略偏右，让人先读完 09:59 再看见瓢虫；落牌从右往左走时拉开，收成居中的 10:00
  const [x, y, h, yaw, pitch] = keys(t, [[0, [0.25, 5.2, 13.4, 0.30, 0.145]], [1.45, [0.85, 5.35, 12.7, 0.27, 0.135], ease.glide], [2.2, [0.45, 5.85, 14.0, 0.24, 0.145], ease.glide], [3.2, [0.0, 5.75, 14.2, 0.21, 0.145], ease.glide], [DUR, [0.0, 5.2, 13.5, 0.165, 0.14], ease.glide]]);
  const fov = 22, D = h / (2 * Math.tan((fov * PI) / 360)), at = [x, y, 0];
  const eye = [x + D * Math.sin(yaw) * Math.cos(pitch), y + D * Math.sin(pitch), D * Math.cos(yaw) * Math.cos(pitch)];
  return { ...lens(eye, at, fov), D };
}

function state(t) {
  const c = camera(t), b = bugAt(t);
  const fwd = V.norm(b.fwd), right0 = V.norm(V.cross(b.up, fwd)), up = V.cross(fwd, right0);
  const open = seg(t, TAKEOFF - 0.15, TAKEOFF + 0.02, ease.arrive) * (1 - seg(t, SHUT - 0.3, SHUT, ease.move));
  const wingOut = seg(t, TAKEOFF - 0.08, TAKEOFF + 0.05) * (1 - 0.62 * seg(t, LAND + 0.02, LAND + 0.22)) * (1 - seg(t, SHUT - 0.06, SHUT + 0.2));
  const walked = t < 1.22 ? Math.min(t, 1.22) * 15 : 1.22 * 15 + 10 * seg(t, 5.12, 5.55);
  const ant = Math.sin(t * 9) * 0.5 + Math.sin(seg(t, 1.24, 1.44) * PI * 3) * 1.2 + Math.sin(seg(t, 5.55, 5.9) * PI * 4);
  // 焦点在牌面；瓢虫飞到前面时焦点跟过去一半
  const focPt = V.mix([c.cP[0] * 0.02 + 1.2, HY, 0.25], b.p, b.fly ? 0.45 : 0.35);
  const focD = V.dot(V.sub(focPt, c.cP), c.cZ);
  return { cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD, apert: 0.46, sway: Math.sin(t * 1.3) + 0.4 * Math.sin(t * 3.1),
    ANG: [0, 1, 2, 3].map((i) => angle(i, t)), bP: b.p, bX: right0, bY: up, bZ: fwd, bOpen: open, bWing: wingOut, bWalk: walked, bAnt: ant, bFly: b.fly, BS: 0.92 + 0.32 * seg(t, TAKEOFF, 2.2, ease.move) * (1 - seg(t, 3.6, LAND, ease.move)) };
}

let G, P, buf, tex;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '整点', from: 0, to: DUR, what: '09:59，瓢虫爬到末位牌顶；牌落把它掀起；四位从右向左依次翻成 10:00；瓢虫飞一圈落回新的 0 里收翅', view: '主角、细节', hero: '翻牌钟，占画面高八成', cam: '慢推、拉远、停', why: '一个整点从头到尾看完' }],
  events: [{ t: 0.3, what: '瓢虫沿牌面往上爬' }, { t: 1.63, what: '末位落牌，瓢虫起飞' }, { t: 2.8, what: '时十位落下，走成 10:00' }, { t: LAND, what: '瓢虫落回' }, { t: SHUT, what: '合上鞘翅' }],
  audio: { voice: 'assets/sound.wav' },  // 响度在 sound.mjs 里定好了，不跑 mix：它的动态拉平会把落牌的轻重抹掉
  async load() { await document.fonts.load('700 700px Bahnschrift'); G = gl(W, H); buf = G.target(W, H); tex = G.image(atlas()); },
  draw(ctx, t) {
    const g = G.g;
    P ||= { rt: G.program(FRAG), post: G.program(POST) };        // 着色器大，编译要十几秒，放到第一帧才编，免得打开页面超时
    g.bindFramebuffer(g.FRAMEBUFFER, buf.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (let k = 0; k < PASSES; k++) {
      const ts = Math.max(0, t + (((k + 0.5) / PASSES) - 0.5) * (0.3 / FPS));                       // 快门开半帧，做运动模糊
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      G.pass(P.rt, buf, { ...state(ts), D: tex, ONE: 1, s0: k * SPP });
      if (k % 4 === 3) g.flush();
    }
    g.disable(g.BLEND);
    G.pass(P.post, null, { A: buf, N: PASSES * SPP, ex: 0.86, T: t });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
