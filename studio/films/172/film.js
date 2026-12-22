// 172 大范围移动延时：绕着钟楼大步走了半条街，表盘钉在画面同一处；钟从八点飞转到正午，钟一响鸽子炸开。
import { renderer } from './common.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 6.5;

const scene = {
  pre: `
#define STEPS 220
#define EPS .00022
#define SHOFF .05
#define STEPK .8
#define FAR 260.
#define SHFAR 40.
#define SHK 40.
#define AOS 3.
uniform float T, Tf, ang, hour, bell; uniform vec3 sunDir;
#define SUN sunDir
const vec3 SUNC=vec3(3.0,2.75,2.35), SKYC=vec3(.42,.6,.95), GNDC=vec3(.55,.46,.36);
const float RAD=30.; const vec3 CLK=vec3(0.,12.6,2.25);
`,
  body: `
float hill(vec2 q){ return max(0.,-q.y-22.)*.24*smoothstep(34.,18.,q.x); }
bool sea(vec2 q){ return q.x>27.+3.*sin(q.y*.08) && q.y<6.; }
// 白房子：按格子铺，只铺在钟楼背后和两侧
vec2 house(vec3 p){
  const float C=7.4; vec2 id=floor(p.xz/C); vec2 c=(id+.5)*C; vec2 q=p.xz-c;
  float border=C*.5-max(abs(q.x),abs(q.y))+.35;
  float a=atan(c.x,c.y), r=length(c);
  if(r<21.||r>85.||abs(a)<1.15||sea(c+vec2(4,0))) return vec2(border,0);
  float n=h2(id+3.1), n2=h2(id+9.7);
  float h=2.6+n*n*5.2, w=1.9+1.2*n2, d=1.9+1.1*h2(id+1.3);
  vec3 b=vec3(q.x,p.y-hill(c)-h*.5+1.,q.y);
  float body=sdRBox(b,vec3(w,h*.5+1.,d),.22);
  float cap_=sdRBox(b-vec3(.4,h*.5+1.,-.2),vec3(w*.55,.8,d*.6),.2);
  float m=min(body,cap_); float id_=10.+floor(n2*3.);
  if(h2(id+5.5)>.74){ float dome=max(sdSphere(b-vec3(0,h*.5+.9,0),min(w,d)*.72),-(b.y-h*.5-.9)); if(dome<m){m=dome;id_=14.;} }
  return vec2(min(m,border), m<border?id_:0.);
}
vec2 tower(vec3 p){
  vec2 r=vec2(1e9,0); vec3 q=p;
  add(r,sdRBox(q-vec3(0,.4,0),vec3(3.6,.5,3.6),.1),21.);
  add(r,sdRBox(q-vec3(0,5.4,0),vec3(2.25,5.2,2.25),.12),20.);
  add(r,sdRBox(q-vec3(0,8.95,0),vec3(2.55,.22,2.55),.08),21.);
  add(r,sdRBox(q-vec3(0,12.6,0),vec3(2.2,3.,2.2),.12),20.);
  add(r,sdRBox(q-vec3(0,15.75,0),vec3(2.6,.26,2.6),.08),21.);
  // 表盘
  vec3 c=p-CLK; add(r,max(length(c.xy)-1.78,abs(c.z)-.1),22.);
  add(r,length(vec2(length(c.xy)-1.86,c.z-.06))-.13,23.);
  // 钟楼敞口
  vec3 b=p-vec3(0,17.6,0);
  float bx=sdRBox(b,vec3(1.85,1.65,1.85),.1);
  vec3 ax=vec3(abs(b.x),b.y,abs(b.z));
  float hole=min(max(length(vec2(ax.x,max(b.y-.35,0.)))-.95,max(-b.y-1.3,abs(ax.z-1.8)-1.2)), max(length(vec2(ax.z,max(b.y-.35,0.)))-.95,max(-b.y-1.3,abs(ax.x-1.8)-1.2)));
  bx=max(bx,-min(hole,sdBox(b,vec3(1.3,1.45,1.3))));
  add(r,bx,20.);
  vec3 bl=b-vec3(0,1.0,0); bl.xy=rot(bell)*bl.xy; bl.y+=.85;
  float bellS=max(cone(bl,vec3(0,.55,0),vec3(0,-.45,0),.3,.72),-cone(bl,vec3(0,.1,0),vec3(0,-.75,0),.2,.62));
  add(r,bellS,24.);
  add(r,sdRBox(p-vec3(0,19.4,0),vec3(2.15,.2,2.15),.08),21.);
  add(r,cyl(p-vec3(0,19.9,0),1.75,.4),20.);
  add(r,max(ell(p-vec3(0,20.2,0),vec3(1.9,2.1,1.9)),20.2-p.y),25.);
  add(r,cap(p,vec3(0,22.2,0),vec3(0,23.1,0),.09),24.);
  add(r,sdSphere(p-vec3(0,22.9,0),.3),24.);
  return r;
}
// 市集的条纹伞
vec2 stalls(vec3 p){
  float r0=length(p.xz); if(r0<6.||r0>19.||p.y>3.6) return vec2(max(max(r0-19.,6.-r0),p.y-3.4)+.3,0);
  float a=atan(p.x,p.z); float N=14.; float s=6.2831853/N; float i=floor(a/s); float am=(i+.5)*s; float n=h1(i+40.);
  float rr=9.+n*7.; vec3 q=p; q.xz=rot(am)*q.xz; q.z-=rr;
  float border=abs(mod(a,s)-s*.5); border=(s*.5-border)*r0+.25;
  if(abs(am)<.33) return vec2(border,0);
  vec2 r=vec2(1e9,0);
  add(r,cyl(q-vec3(0,1.2,0),.06,1.2),31.);
  float um=max(cone(q,vec3(0,2.95,0),vec3(0,2.35,0),.08,1.75),-cone(q,vec3(0,2.75,0),vec3(0,2.2,0),.05,1.75));
  add(r,um*.8,32.+mod(i+20.,3.));
  add(r,sdRBox(q-vec3(0,.55,.2),vec3(1.2,.55,.6),.08),35.);
  vec3 f=q-vec3(0,1.18,.2); f.x-=clamp(floor(f.x/.3+.5),-3.,3.)*.3; f.z-=clamp(floor(f.z/.3+.5),-1.,1.)*.3; add(r,sdSphere(f,.15),36.+mod(i+20.,3.));
  return vec2(min(r.x,border),r.x<border?r.y:0.);
}
// 来回穿梭的人：延时里只剩一道道影子
vec2 people(vec3 p){
  float r0=length(p.xz); if(r0<4.5||r0>23.||p.y>2.2) return vec2(max(max(r0-23.,4.5-r0),p.y-2.)+.3,0);
  const float C=2.6; vec2 id=floor(p.xz/C); float n=h2(id+77.); vec2 c=(id+.5)*C;
  float border=C*.5-max(abs(p.x-c.x),abs(p.z-c.y))+.15;
  if(n<.45||abs(atan(c.x,c.y))<.2&&r0<20.) return vec2(border,0);
  float sp=3.+5.*h2(id+1.); vec2 o_=vec2(sin(T*sp+n*40.),cos(T*sp*.71+n*17.))*.95;
  vec3 q=p-vec3(c.x+o_.x,0,c.y+o_.y);
  float d=cone(q,vec3(0,.25,0),vec3(0,1.15,0),.27,.2); float hd=sdSphere(q-vec3(0,1.52,0),.2);
  float col=hd<d?45.:40.+floor(h2(id+2.)*5.); d=min(d,hd);
  return vec2(min(d,border), d<border?col:0.);
}
// 近处：路灯、矮墙花盆、棕榈，绕着走过它们时飞一样掠过
vec2 near(vec3 p){
  vec3 q=p-vec3(CLK.x,0,CLK.z); float r0=length(q.xz), a=atan(q.x,q.z);
  if(r0<19.||abs(a)>1.25) return vec2(max(19.-r0,(abs(a)-1.25)*r0)+.2,0);
  vec2 r=vec2(1e9,0);
  // 矮墙和陶盆
  add(r,sdRBox(vec3(r0-21.8,q.y-.55,0),vec3(.32,.75,1.),.1),50.);
  { float s=.085; float k=floor(a/s+.5); float aa=a-k*s; vec3 v=vec3(aa*21.8,q.y-1.3-.3*h1(k+90.),r0-21.8); if(mod(k,5.)==2.) v.y+=9.;
    add(r,cone(v,vec3(0,0,0),vec3(0,.38,0),.17,.25),51.);
    float bush=sdSphere(v-vec3(0,.62,0),.3)+.07*sin(v.x*23.)*sin(v.y*21.)*sin(v.z*19.); add(r,bush*.7,h1(k+4.)>.4?52.:53.); }
  // 路灯
  { float s=.34; float k=floor((a-.11)/s+.5); float aa=a-.11-k*s; vec3 v=vec3(aa*25.4,q.y,r0-25.4);
    add(r,cone(v,vec3(0,0,0),vec3(0,3.0,0),.12,.06),54.);
    add(r,sdRBox(v-vec3(0,3.28,0),vec3(.17,.23,.17),.05),55.);
    add(r,cone(v,vec3(0,3.55,0),vec3(0,3.8,0),.27,.02),54.);
    add(r,torus(v-vec3(0,.4,0),vec2(.17,.07)),54.); }
  // 棕榈
  { float s=.68; float k=floor((a+.23)/s+.5); float aa=a+.23-k*s; vec3 v=vec3(aa*23.6,q.y,r0-23.6);
    float lean=.012*v.y*v.y; vec3 w=v-vec3(lean,0,0);
    add(r,cap(w,vec3(0,0,0),vec3(0,6.4,0),.19+.035*step(.5,fract(w.y*3.)))*.85,56.);
    vec3 c=v-vec3(lean,6.5,0); if(length(c)<3.){ float la=atan(c.z,c.x), ls=1.0472*.85; float lk=floor(la/ls+.5); vec3 l=c; l.xz=rot(-lk*ls)*l.xz;
        float droop=l.y+.22*l.x*l.x-.35*l.x; float leaf=max(length(vec2(droop,l.z*.28*(1.+l.x*.6)))-.07,abs(l.x-1.25)-1.25); add(r,leaf*.5,57.);} else add(r,length(c)-2.7,0.); }
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2((p.y-hill(p.xz))*.9,1.);
  if(sea(p.xz)) r=vec2(p.y+.4,2.);
  vec3 b=vec3(abs(p.x),p.y-11.5,abs(p.z)); float tb=sdBox(b,vec3(4.,12.5,4.));
  if(tb<.5){ vec2 t=tower(p); if(t.x<r.x) r=t; } else r.x=min(r.x,tb);
  vec2 h=house(p); if(h.x<r.x) r=h;
  vec2 s=stalls(p); if(s.x<r.x) r=s;
  vec2 pp=people(p); if(pp.x<r.x) r=pp;
  vec2 n=near(p); if(n.x<r.x) r=n;
  return r;
}
vec3 sky(vec3 rd){
  vec3 c=mix(vec3(.55,.74,.95),vec3(.025,.16,.62),pow(clamp(rd.y*1.7,0.,1.),.7));
  c=mix(c,vec3(.78,.84,.9),exp(-max(rd.y,0.)*14.));
  // 云：延时里成片地冲过去
  if(rd.y>.015){ vec2 u=rd.xz/(rd.y+.12)*1.4+vec2(T*1.15,T*.35);
    float a=smoothstep(.52,.74,fbm(u)); float b=fbm(u+vec2(-.16,.1)*1.2);
    c=mix(c,mix(vec3(.62,.68,.82),vec3(1.12,1.08,1.02),clamp((a-b)*1.4+.75,0.,1.)),a*smoothstep(.015,.09,rd.y)*.95); }
  float sd=max(dot(rd,normalize(SUN)),0.); c+=vec3(1.,.85,.6)*pow(sd,900.)*3.;
  return c;
}
float line2(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(vec3(.93,.9,.84)),.85);
  if(id==1){ // 石板地：广场是一圈圈的放射铺砌
    float r=length(p.xz), a=atan(p.x,p.z);
    if(r<20.){ float ring=floor(r*1.1), seg_=floor(a*(ring+3.)*1.0); float k=h2(vec2(ring,seg_));
      s.al=lin(mix(vec3(.74,.66,.55),vec3(.88,.82,.71),k));
      if(fract(r*1.1)<.07||fract(a*(ring+3.))<.05*12./(ring+3.)) s.al*=.7;
      if(mod(floor(r*.34),2.)<.5&&r>5.) s.al*=lin(vec3(.9,.86,.84));
    } else { float k=h2(floor(p.xz*1.2)); s.al=lin(mix(vec3(.78,.72,.62),vec3(.86,.8,.7),k)); }
    s.al*=.9+.18*vn(p.xz*3.); }
  else if(id==2){ s.al=lin(vec3(.03,.30,.45)); s.rough=.08; vec2 u=p.xz*.55; float w=fbm(u+vec2(T*2.2,0)); s.al*=.7+w*.7; s.emi=vec3(1.)*smoothstep(.74,.8,vn(p.xz*2.+T*5.))*.5; }
  else if(id>=10&&id<=12){ // 白房子：蓝门蓝窗
    s.al=lin(id==10?vec3(.95,.93,.88):id==11?vec3(.96,.87,.72):vec3(.9,.93,.95));
    vec2 u=vec2(abs(n.x)>.5?p.z:p.x,p.y-hill(p.xz)); vec2 cell=floor(u/vec2(1.45,2.0)), f=fract(u/vec2(1.45,2.0));
    if(abs(n.y)<.5&&h2(cell+floor(p.xz/7.4))>.45&&abs(f.x-.5)<.2&&abs(f.y-.5)<.24) s.al=lin(vec3(.05,.22,.62))*(f.y>.5?1.2:.8);
    s.al*=.97+.06*vn(u*1.3); }
  else if(id==14){ s.al=lin(vec3(.05,.27,.72)); s.rough=.35; }
  else if(id==20){ s.al=lin(vec3(.96,.93,.86))*(.97+.05*vn(vec2(p.x+p.z,p.y)*1.6));
    vec2 u=vec2(abs(n.x)>.5?p.z:p.x,p.y);
    if(p.y<8.6&&fract(p.y*1.35)<.045) s.al*=.78;
    // 长条窗和大门
    float win=max(abs(u.x)-.38,abs(u.y-6.3)-.8); win=min(win,length(vec2(u.x,u.y-7.1))-.38);
    float door=max(abs(u.x)-.85,abs(u.y-1.8)-1.2); door=min(door,length(vec2(u.x,u.y-3.0))-.85);
    if(abs(n.y)<.5&&min(win,door)<0.) s.al=lin(vec3(.04,.2,.55));
    if(abs(n.y)<.5&&abs(min(win,door)-.09)<.09) s.al=lin(vec3(.78,.62,.42)); }
  else if(id==21){ s.al=lin(vec3(.82,.66,.45))*(.9+.2*vn(p.xz*6.+p.y*6.)); }
  else if(id==22){ // 表盘：刻度和指针
    vec2 c=(p-CLK).xy; float r=length(c), a=atan(c.x,c.y);
    s.al=lin(vec3(1.,.98,.92)); s.rough=.25;
    float tick=abs(fract(a/6.2831853*12.+.5)-.5)*6.2831853/12.*r;
    if(tick<(mod(floor(a/6.2831853*12.+.5),3.)==0.?.085:.04)&&r>1.3&&r<1.62) s.al=lin(vec3(.05,.08,.18));
    if(abs(r-1.68)<.025) s.al=lin(vec3(.05,.08,.18));
    float ha=hour/12.*6.2831853, ma=fract(hour)*6.2831853;
    float hh=line2(c,-.18*vec2(sin(ha),cos(ha)),.92*vec2(sin(ha),cos(ha)))-.11;
    float mm=line2(c,-.22*vec2(sin(ma),cos(ma)),1.45*vec2(sin(ma),cos(ma)))-.065;
    if(min(hh,mm)<0.||r<.16) s.al=lin(vec3(.03,.05,.12));
    if(r<.07) s.al=lin(vec3(.9,.65,.2));
    s.emi=s.al*.12; }
  else if(id==23||id==24){ s.al=lin(vec3(.98,.73,.28)); s.metal=1.; s.rough=.28; }
  else if(id==25){ float a=atan(p.x,p.z); s.al=lin(vec3(.04,.25,.75))*(.85+.3*smoothstep(.35,.5,abs(fract(a*16./6.2831853)-.5))); s.rough=.22; s.refl=.06; }
  else if(id==31){ s.al=lin(vec3(.35,.25,.18)); }
  else if(id>=32&&id<=34){ vec3 q=p; float a=atan(p.x,p.z); float N=14.; float st=6.2831853/N; float i=floor(a/st); float am=(i+.5)*st; q.xz=rot(am)*q.xz; q.z-=9.+h1(i+40.)*7.;
    float st_=step(.5,fract(atan(q.x,q.z)*6./6.2831853));
    s.al=mix(lin(vec3(.97,.95,.9)),lin(id==32?vec3(.9,.16,.12):id==33?vec3(.07,.4,.8):vec3(.98,.68,.08)),st_); s.rough=.7; }
  else if(id==35){ s.al=lin(vec3(.55,.34,.18))*(.85+.3*vn(p.xy*9.)); }
  else if(id>=36&&id<=38){ s.al=lin(id==36?vec3(.95,.45,.05):id==37?vec3(.8,.06,.08):vec3(.45,.7,.1)); s.rough=.3; }
  else if(id>=40&&id<=44){ vec3 cs[5]=vec3[5](vec3(.85,.14,.12),vec3(.08,.3,.7),vec3(.98,.72,.1),vec3(.12,.55,.38),vec3(.2,.16,.22)); s.al=lin(cs[id-40]); }
  else if(id==45){ s.al=lin(vec3(.62,.4,.28)); }
  else if(id==50){ s.al=lin(vec3(.95,.93,.87))*(.9+.16*vn(p.xy*4.+p.z*4.)); }
  else if(id==51){ s.al=lin(vec3(.74,.32,.14)); }
  else if(id==52){ s.al=lin(vec3(.88,.08,.42))*(.6+.8*vn3(p*14.)); }
  else if(id==53){ s.al=lin(vec3(.16,.45,.13))*(.6+.8*vn3(p*14.)); }
  else if(id==54){ s.al=lin(vec3(.04,.09,.2)); s.rough=.35; s.metal=.5; }
  else if(id==55){ s.al=lin(vec3(.95,.88,.65)); s.rough=.1; s.refl=.15; }
  else if(id==56){ s.al=lin(vec3(.45,.3,.17))*(.7+.5*step(.5,fract(p.y*3.))); }
  else if(id==57){ s.al=lin(vec3(.13,.46,.12)); s.rough=.5; s.emi=lin(vec3(.2,.5,.08))*.12; }
  return s;
}
vec3 camPos(){ return vec3(CLK.x+RAD*sin(ang), 3.4, CLK.z+RAD*cos(ang)); }
// 镜头永远对着表盘中心，地平线用移轴抬到固定高度：表盘在画面里纹丝不动
void camRay(vec2 px,out vec3 ro,out vec3 rd){
  ro=camPos(); vec3 f=vec3(-sin(ang),0,-cos(ang)), r=vec3(cos(ang),0,-sin(ang));
  float F=1240.; rd=normalize(f*F+r*(px.x-960.)+vec3(0,1,0)*(745.-px.y));
}
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){
  if(t<FAR) col=mix(col,vec3(.55,.68,.85),(1.-exp(-max(t-45.,0.)*.0042))*.8);
  // 敲钟时炸起来的鸽子
  float tb=Tf-5.0; if(tb>0.){
    vec3 f=vec3(-sin(ang),0,-cos(ang)), r=vec3(cos(ang),0,-sin(ang));
    for(int i=0;i<64;i++){ float fi=float(i);
      float a=h1(fi)*6.2831853, rr=3.+h1(fi+1.)*10., delay=h1(fi+2.)*.6; float k=tb-delay; if(k<0.) continue;
      vec3 start=vec3(sin(a)*rr,.3+h1(fi+7.)*.5,cos(a)*rr+5.);
      vec3 vel=vec3(sin(a)*(3.+h1(fi+3.)*12.),3.+h1(fi+4.)*19.,cos(a)*(2.+h1(fi+5.)*6.)+h1(fi+6.)*14.);
      vec3 bp=start+vel*k*.72-vec3(0,1.1,0)*k*k;
      vec3 d=bp-ro; float z=dot(d,f); if(z<2.||z>t+1.) continue;
      vec2 sp=vec2(960.+dot(d,r)/z*1240., 745.-d.y/z*1240.); float sz=(.42+.34*h1(fi+9.))*1240./z;
      vec2 q=(px-sp)/sz; if(dot(q,q)>2.8) continue; q=rot(clamp(dot(vel,r)*.06,-.6,.6))*q;
      float fl=sin(k*15.+fi*2.);
      float ax=abs(q.x);
      float wing=abs(q.y+fl*pow(ax,1.3)*.62-.3*sin(min(ax,1.5)*2.1)*(.4-fl*.4))-.36*sqrt(max(1.-ax/1.55,0.));
      if(ax>1.55) wing=9.;
      float body=(length(q/vec2(.34,.55))-1.)*.34;
      float head=length(q-vec2(0,-.6))-.21;
      float tail=max(abs(q.x)-(q.y-.3)*.55,max(.3-q.y,q.y-1.));
      float dd=min(min(wing,body),min(head,tail))*sz;
      vec3 bc=mix(vec3(.11,.14,.26),vec3(1.05),step(.75,h1(fi+8.)));
      if(ax>.5) bc=mix(bc,bc*(fl>0.?1.9:.7),.8); if(ax>1.15) bc*=.45;
      if(body*sz<0.) bc*=.8;
      bc*=1.+.35*clamp(-q.y*1.6+q.x*.3,-.8,1.);
      if(ax>.42&&ax<1.1&&abs(q.y+fl*pow(ax,1.3)*.62-.3*sin(min(ax,1.5)*2.1)*(.4-fl*.4)-.1)<.05) bc=mix(bc,vec3(.9),.7);
      if(length(q-vec2(.07,-.64))<.05) bc=vec3(.02);
      col=mix(col,bc,smoothstep(.9,-.9,dd)); if(max(q.y+.56,abs(q.x)*2.-q.y-.5)<0.&&q.y<-.45&&abs(q.x)<.06) col=vec3(.9,.45,.05); }
  }
  return col;
}`,
};

let R, P;
const clockHour = (t) => keys(t, [[0, 8], [0.35, 8.1, ease.linear], [4.55, 11.72, ease.linear], [5.0, 12, ease.arrive]]);
const angle = (t) => keys(t, [[0, -0.66], [0.6, -0.55, (p) => p * p], [4.7, 0.46, ease.linear], [5.8, 0.6, (p) => 1 - (1 - p) ** 2]]);
const vars = (t) => {
  const h = clockHour(t), k = clamp((h - 8) / 4);
  const az = 1.35 - 0.85 * k, el = 0.5 + 0.5 * k;
  const tb = t - 5.0;
  return { T: t, Tf: R.frameT, ang: angle(t), hour: h, bell: tb > 0 ? 0.55 * Math.sin(tb * 11) * Math.exp(-tb * 0.8) : 0, sunDir: [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)] };
};

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '绕楼', from: 0, to: DUR, what: '沿弧线大步绕过钟楼，表盘不动，钟从八点飞转到正午，敲钟惊起鸽子', hero: '钟楼，占画面高 80%', cam: '跟随', why: '锚点不动才看得出四周在飞' }],
  events: [{ t: 0.3, what: '起步' }, { t: 2.5, what: '掠过棕榈' }, { t: 5.0, what: '正午敲钟，鸽子炸开' }],
  async load() { R = renderer(W, H); P = R.compile(scene); },
  draw(ctx, t) { R.frameT = t; R.shoot(ctx, t, P, vars, { samples: 16, shutter: 0.55, exposure: 0.92, vignette: 0.22, sat: 1.06 }); },
};
