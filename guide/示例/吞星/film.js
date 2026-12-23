// 《吞星》：黑洞把一颗蓝白恒星撕成光带，光带绕过黑洞撞进吸积盘，盘被点亮。9 秒，一镜到底。
// 全部由片元着色器自己算：没有视频模型、没有图片素材、没有第三方库。
//
// 用到的公开公式（只用公式，代码都是自己写的）：
//   · 史瓦西光线方程（Binet 形式）：d²x/dλ² = -1.5·rs·h²·x/r⁵，广义相对论教科书公式
//   · 盘的轨道速度 β=√(rs/2(r-rs))、多普勒因子 1/γ(1-β·n)、引力红移 √(1-rs/r)，教科书公式
//   · 三维整数哈希 pcg3d：Jarzynski & Olano，《Hash Functions for GPU Rendering》，JCGT 2020（论文公式）
//   · 胶片曲线 ACES 拟合：Stephen Hill 的 RRT/ODT 拟合系数，出自 BakingLab 仓库的 ACES.hlsl（MIT 许可），系数与 kit/gl.js 里的相同
//   · 流动贴图的两相位交替混合：Max & Becker 1995 / Valve 2010 的公开做法
//
// 长度单位：黑洞的史瓦西半径 rs = 1。盘在 y=0 平面。光子球 r=1.5，影子边缘的瞄准距离 2.598。
import { gl } from '/kit/gl.js';
import { ease, keys, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 9, HIT = 5.4;
const Q = new URLSearchParams(location.search), SPP = +(Q.get('spp') || 128);

// ───────────────────────── 三维噪声：r 云，g 脊，b 米粒，a 另一份云 ─────────────────────────
const NOISE3 = `
uniform float n, z; out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(ivec3 c,int m,int s){c=(c%m+m)%m;return vec3(pcg(uvec3(c)+uvec3(m*7+s*131)))/4294967295.;}
float per(vec3 p,int m,int s){p*=float(m);ivec3 i=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;
  for(int k=0;k<8;k++){ivec3 c=ivec3(k&1,(k>>1)&1,k>>2);vec3 g=h3(i+c,m,s)*2.-1.;vec3 w=mix(1.-u,u,vec3(c));r+=w.x*w.y*w.z*dot(normalize(g+1e-4),f-vec3(c));}return r;}
vec2 wor(vec3 p,int m,int s){p*=float(m);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float a=9.,b=9.;for(int k=0;k<27;k++){ivec3 q=ivec3(k%3,(k/3)%3,k/9)-1;vec3 r=vec3(q)+h3(i+q,m,s)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(vec2(a,b));}
void main(){ vec3 p=vec3(gl_FragCoord.xy/n,z);
  float a=0.,b=0.,g=0.,s=.5,pr=1.; int m=4; for(int k=0;k<5;k++){a+=s*per(p,m,1);b+=s*per(p,m,9);float v=1.-abs(per(p,m,5))*2.4;v=max(v,0.);v*=v;g+=v*s*pr;pr=clamp(v*1.5,0.,1.);s*=.56;m*=2;}
  vec2 w=wor(p,8,2),x=wor(p,20,3); float cell=smoothstep(.02,.42,w.y-w.x)*(1.-.45*w.x), c2=smoothstep(.02,.42,x.y-x.x)*(1.-.4*x.x);
  o=vec4(a*.95+.5,g*.9,cell*.62+c2*.38,b*.95+.5); }`;

// ───────────────────────── 光带中心线烤成一张距离图：r 弧长，g 横向距离，b 流动时间 ─────────────────────────
const BAKE = `
uniform sampler2D P; uniform vec4 box; uniform vec2 R; uniform int n; out vec4 o;
void main(){ vec2 p=box.xy+gl_FragCoord.xy/R*box.zw; float best=1e9; int b=0;
  for(int i=0;i<n;i++){ vec2 c=texelFetch(P,ivec2(i,0),0).xy-p; float d=dot(c,c); if(d<best){best=d;b=i;} }
  vec4 c=texelFetch(P,ivec2(b,0),0), e=texelFetch(P,ivec2(b,1),0); vec2 v=p-c.xy; float ds=dot(v,c.zw);
  o=vec4(e.x+ds, c.z*v.y-c.w*v.x, e.y+ds*e.z, 1.); }`;

const SCENE = `
uniform vec2 R,J; uniform float T,foc,sd,head,heatK,flash,tail; uniform sampler3D N; uniform sampler2D CV; uniform vec4 box;
uniform vec3 cP,cX,cY,cZ,E1,E2,E3,S0,HP,plP; uniform float RS,plR,plOn; uniform vec3 pA[5],pB[5];
out vec4 o;
#define TX(p) textureLod(N,p,0.)
const float TAU=6.2831853;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h33(ivec3 p){return vec3(pcg(uvec3(p+9000)))/4294967295.;}

// ---------- 颜色：盘是余烬红→琥珀→白金，恒星和光带是冷的蓝白 ----------
vec3 fire(float t){ vec3 c=mix(vec3(1.,.07,.008),vec3(1.,.22,.035),smoothstep(.12,.45,t)); c=mix(c,vec3(1.,.44,.125),smoothstep(.40,.80,t)); c=mix(c,vec3(1.,.68,.36),smoothstep(.72,1.18,t)); return mix(c,vec3(1.,.90,.79),smoothstep(1.12,1.75,t)); }
vec3 ice(float t){ vec3 c=mix(vec3(.05,.15,.52),vec3(.20,.43,.95),smoothstep(0.,.35,t)); c=mix(c,vec3(.55,.77,1.),smoothstep(.28,.68,t)); return mix(c,vec3(.95,.98,1.),smoothstep(.62,1.1,t)); }

// ---------- 星空 ----------
vec3 stars(vec3 d,float K,float dens,float amp,int id){
  vec3 a=abs(d); int f; vec2 uv; float m; if(a.x>a.y&&a.x>a.z){f=d.x>0.?0:1;uv=d.yz;m=a.x;}else if(a.y>a.z){f=d.y>0.?2:3;uv=d.zx;m=a.y;}else{f=d.z>0.?4:5;uv=d.xy;m=a.z;}
  uv=uv/m*K; vec2 c=floor(uv); vec3 h=h33(ivec3(c,f*7+id*50)); if(h.z>dens) return vec3(0);
  vec3 g=h33(ivec3(c,f*7+id*50+3)); vec2 q=(uv-c-(.2+.6*h.xy))/K*m; float r2=dot(q,q);
  float b=pow(g.x,14.)*26.+pow(g.x,3.)*.55+.03; float s=3.3e-4*(1.+1.1*smoothstep(3.,26.,b));
  vec3 col=mix(vec3(1.,.80,.60),vec3(.74,.86,1.),smoothstep(.15,.75,g.y)); return col*b*amp*exp(-r2/(s*s)); }
vec3 sky(vec3 d){
  const vec3 gn=normalize(vec3(.34,.86,-.38)); float lat=dot(d,gn); vec4 a=TX(d*.42+.1),b=TX(d*1.3+.4);
  float band=exp(-lat*lat*13.), cl=smoothstep(.36,.78,a.r*.7+b.r*.36), dust=smoothstep(.42,.70,b.a*.55+a.a*.5+.10*exp(-lat*lat*60.));
  vec3 c=mix(vec3(.55,.66,.9),vec3(1.,.80,.62),smoothstep(.35,.7,a.a))*band*(.12+cl)*(1.-.9*dust)*.075; c+=vec3(.42,.55,.8)*.0016;
  float m=.35+2.2*band*(1.-.8*dust);
  return c+stars(d,16.,.26,1.1,0)+stars(d,60.,.15*min(m,2.4),.12,1)+stars(d,210.,min(.24*m,.9),.10,2); }

// ---------- 吸积盘 ----------
float Om(float r){ return 1.02*pow(3./r,1.5); }
// 螺旋坐标里的细丝。lr 是 ln r，th 是跟着盘转的角度；沿圆周拉长，径向很密
vec3 fil(float lr,float th,float y,float s){
  float v=th/TAU; vec4 w=TX(vec3(lr*.8+s,v+s*.7,.31+y*.10)); float u=lr+(w.r-.5)*.26+(w.a-.5)*.10;
  vec4 a=TX(vec3(u*1.45+v+s,v+(w.a-.5)*.14,y*.38+s*1.7)), b=TX(vec3(u*4.2+v*2.-s,v*2.+(w.r-.5)*.25,y*.8+s*2.3)), c=TX(vec3(u*10.5+v*3.+s,v*4.,y*1.3));
  return vec3(a.r*.62+w.r*.38, b.g*.6+a.g*.4, (b.a-.5)*.62+(c.r-.5)*.38); }
float hitAz(){ return HP.x+Om(HP.y)*max(T-HP.z,0.)*.9; }
float bump(vec3 p){ float age=T-HP.z; if(age<0.) return 0.; float a=hitAz(); float l=length(p.xz-HP.y*vec2(cos(a),-sin(a))), fr=5.2*(1.-exp(-1.0*age)); return exp(-pow((l-fr)/(.45+.35*age),2.))*exp(-1.25*age)*smoothstep(0.,.08,age); }
void disc(vec3 p,vec3 dir,float r,out float sig,out vec3 src){
  sig=0.; src=vec3(0); float lr=log(r), ph=atan(-p.z,p.x), y=p.y;
  const float PD=7.5; vec3 n=vec3(0),ni=vec3(0); float ww=0.;
  for(int k=0;k<2;k++){ float x=T/PD+float(k)*.5+.13, cyc=floor(x), tau=(x-cyc-.5)*PD, w=1.-abs(2.*(x-cyc)-1.), s=fract(cyc*.381+float(k)*.5);
    float th=ph-Om(r)*tau-.10*T; n+=w*(fil(lr,th,y,s)-vec3(.5,.45,0)); ww+=w*w;
    float lj=lr-.055; vec4 q=TX(vec3(lj*1.45+th/TAU+s,th/TAU,y*.38+s*1.7)); ni+=w*vec3(q.r-.5,q.g-.45,0.); }
  n/=sqrt(ww); ni/=sqrt(ww);
  float cloud=n.x, ridge=n.y, fine=n.z;
  float bp=bump(p); float hh=(.030*r+.035)*(1.+1.5*cloud)*(1.+3.6*bp), ay=abs(y);
  float edgeO=smoothstep(14.5+9.*cloud,6.5+5.*cloud,r), edgeI=smoothstep(2.55,3.25+.5*cloud,r);
  float f=.50+cloud*1.45+ridge*1.05+fine*1.35;
  float vert=exp(-y*y/(hh*hh)), haze=exp(-ay/(hh*2.0))*.030*smoothstep(.13*r+.16,.06*r+.05,ay);
  float body=smoothstep(.30,1.02,f); float d=(body*vert+haze*smoothstep(.45,1.1,f))*edgeO*edgeI;
  // 盘被点亮：从撞点沿转动方向传开
  float dp=mod(ph-HP.x,TAU), tig=.075*abs(r-HP.y)+min(dp*.215,(TAU-dp)*.40), age=T-HP.z-tig+.10*cloud; float lit=smoothstep(0.,.75,age), front=step(0.,age)*exp(-max(age,0.)*3.2)*smoothstep(0.,.07,age);
  float echo=.35*exp(-pow((age-1.05)/.20,2.));
  sig=d*mix(7.,13.,smoothstep(12.,4.,r));
  if(sig<.002) return;
  // 多普勒与引力红移（略压比例）
  float be=sqrt(.5/(r-1.)); vec3 vel=vec3(p.z,0.,-p.x)/r*be; float dop=sqrt(1.-be*be)/(1.+dot(vel,dir)); float g=dop*sqrt(1.-1./r)/.80;
  float relief=clamp(.62+(cloud-ni.x)*3.2+(ridge-ni.y)*1.1,.22,1.9);
  float Tn=1.02*pow(3./r,.62)*mix(.44,1.,lit)*(1.+.40*front+.16*echo*lit);
  float k=Tn*pow(g,.95)*(.62+.55*body+.80*fine+.42*ridge);
  k=max(k,.02); float I=9.5*pow(k,3.)*mix(1.,relief,.9)*mix(.14,1.15,smoothstep(.25,1.15,f)); I=I/(1.+I*.05);
  // 上下表面更亮，里面更暗：暗缝
  I*=mix(.42,1.,smoothstep(.0,.9,ay/hh));
  src=fire(k*1.02)*I;
  // 撞击的光照在盘上，照出纹理而不是盖一层白
  vec3 hp=p-vec3(HP.y*cos(HP.x),.5,-HP.y*sin(HP.x)); float l2=dot(hp,hp); src+=mix(vec3(1.,.52,.20),vec3(1.,.90,.78),exp(-l2*.12))*flash*8./(1.+l2*.20)*(.06+1.2*body*body*relief)+fire(1.2)*bp*3.2*(.2+body*relief);
  // 光带一直往里灌，落点是个热斑
  if(T>HP.z){ vec3 h0=p-vec3(HP.y*cos(HP.x),0.,-HP.y*sin(HP.x)); src+=vec3(1.,.84,.66)*2.6*tail/(1.+dot(h0,h0)*1.6)*(.15+body*relief)*smoothstep(0.,.5,T-HP.z); }
}

// ---------- 光带与恒星 ----------
float wid(float s){ return (mix(.30,1.05,exp(-max(s-6.,0.)/13.))+1.35*exp(-pow(max(s,0.)/6.2,2.)))*smoothstep(-3.,0.,s); }
vec4 strm(vec3 p,out float h){ vec2 q=vec2(dot(p,E1),dot(p,E2)); h=dot(p,E3); vec2 uv=(q-box.xy)/box.zw; vec2 cl=clamp(uv,.004,.996); vec4 c=textureLod(CV,cl,0.); c.w=length((uv-cl)*box.zw); return c; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }

void main(){
  vec2 uv=((gl_FragCoord.xy+J)*2.-R)/R.y; vec3 v=normalize(cX*uv.x+cY*uv.y+cZ*foc), x=cP;
  ivec2 px=ivec2(gl_FragCoord.xy); float rn=fract(h33(ivec3(px,3)).x+sd*.61803399);
  vec3 L=vec3(0); float Tr=1., r=length(x); vec3 hv=cross(x,v); float h2=dot(hv,hv); vec3 ac=-1.5*h2*x/(r*r*r*r*r);
  bool gone=false; float dPrev=1e3, dtPrev=1.; int i=0;
  for(;i<460;i++){
    float sp=length(v); vec3 dir=v/sp;
    // 1) 引力弯曲要求的步长
    float ds=max(.10*(r-.55),.045); if(r<4.) ds=min(ds,.030+.09*abs(r-1.5));
    // 2) 盘
    float hb=(.13*r+.16)*(1.+2.6*bump(x)), ay=abs(x.y); bool inD=false;
    if(r<17.){ if(ay<hb&&r>2.4&&r<15.5){ inD=true; ds=min(ds,.020+.0125*r); } else ds=min(ds,max((ay-hb)*.85/max(abs(dir.y),.25),.05)); }
    // 3) 光带和恒星
    float hh; vec4 c=strm(x,hh); float s=c.x, w=wid(s), lat=length(vec2(c.y,hh)); vec3 P=x-S0; float dS=length(P)-RS;
    float dT=(s>-3.5&&s<head+4.)?lat-w:1e3; float dB=smin(dS,dT,2.8); float far=max(c.w,0.);
    bool inS=false; if(far>.5) dB=max(far,min(dS,1e3));
    float reach=mix(2.1,w*1.7+.05,smoothstep(1.2*RS,2.6*RS,max(s,dS+RS)));
    if(dB<reach){ inS=true; float fine=mix(.022+.12*max(dB-.12,0.),.16*w+.012,smoothstep(1.2*RS,2.6*RS,max(s,dS+RS))); ds=min(ds,max(fine,.018)); } else ds=min(ds,max((dB-reach)*.7,.05));
    // 4) 小行星
    if(plOn>.5){ float dp=length(x-plP)-plR; ds=min(ds,max(dp-plR*.12,plR*.012)); if(dp<plR*.12){
        vec3 n=normalize(x-plP), ld=normalize(vec3(-5.,.6,0.)-plP); float al=max(dp,0.)/plR, nl=dot(n,ld), day=smoothstep(-.42,.30,nl);
        L+=Tr*exp(-al/.016)*step(0.,dp)*ds/plR*mix(vec3(1.,.74,.44),vec3(.78,.88,1.),smoothstep(.004,.04,al))*day*day*(1.+5.*pow(max(dot(dir,ld),0.),24.))*heatK*6.;
        if(dp<0.){ float n1=TX(n*.8+.2).r; L+=Tr*vec3(1.,.70,.40)*pow(max(nl,0.),1.5)*(.05+.5*n1*n1)*heatK*.9; Tr=0.; break; } } }
    if(HP.z<T&&T<HP.z+2.4&&r<15.&&x.y>-.5&&x.y<4.5) ds=min(ds,.16);
    if(i==0) ds*=rn+.001; else ds*=.90+.2*rn;
    // ---- 取样与合成（取这一步的中点附近） ----
    if(inD){ vec3 q=x; float sg; vec3 sc; disc(q,dir,r,sg,sc); if(sg>.002){ float a=1.-exp(-sg*ds); L+=Tr*a*sc; Tr*=1.-a; } }
    // 光子球附近落进去的热气：很淡，只在绕圈的光线上积得起来，就是那圈细亮的光子环
    if(r<2.7){ float tg=max(1.-abs(dot(dir,x))/r,0.); float gg=exp(-pow((r-1.515)/.045,2.))*pow(tg,28.); float dpl=.55+.45*dot(normalize(vec3(x.z,0.,-x.x)+1e-4),-dir); L+=Tr*vec3(1.,.80,.56)*gg*ds*heatK*5.5*dpl; }
    #include_star
    if(Tr<.004) break;
    // ---- 走一步（速度 Verlet） ----
    float dt=ds/sp; v+=ac*dt*.5; x+=v*dt; r=length(x); if(r<1.02){ gone=true; break; } ac=-1.5*h2*x/(r*r*r*r*r); v+=ac*dt*.5;
    if(r>75.&&dot(x,v)>0.) break;
  }
  if(!gone&&Tr>.004) L+=Tr*sky(normalize(v));
  L=min(L,vec3(60.)); if(any(isnan(L))||any(isinf(L))) L=vec3(0);
  o=vec4(L,1.);
}`;

const STAR = `
    if(inS){
      float z=smoothstep(1.0*RS,3.5*RS,s); vec3 em=vec3(0),src=vec3(0); float sg=0.;
      float tc=c.z-T; 
      if(z<1.){ // 恒星：米粒、临边昏暗、被扯长的一侧
        float sa=.35*RS, m=s<sa?s:sa+2.2*log(1.+(s-sa)/2.2), W1=mix(RS,w*1.5,smoothstep(.55*RS,2.3*RS,s)), pull=smoothstep(.45*RS,1.7*RS,s);
        vec3 q=vec3(m-.85*T*smoothstep(.2*RS,1.7*RS,s),c.y/W1*RS,hh/W1*RS)/RS; vec4 wp=TX(q*.42+T*.006), w2=TX(q*1.3-T*.008); q+=(wp.rga-.5)*vec3(.24,.17,.17)+(w2.rga-.5)*vec3(.07,.05,.05);
        vec4 g1=TX(q*5.2+vec3(.03,.07,-.04)*T), g2=TX(q*.80-vec3(.0,.02,.03)*T), g3=TX(q*12.7+vec3(0.,-.10,.07)*T), fb1=TX(vec3(q.x*.55,q.yz*2.6)), fb2=TX(vec3(q.x*1.2,q.yz*6.));
        vec4 h1=TX(q*2.6+(wp.gar-.5)*.75+(w2.rag-.5)*.22+T*vec3(.012,.0,-.01)), h2=TX(q*8.6+(wp.arg-.5)*1.3+(w2.gra-.5)*.45); float thr=h1.g*.62+h2.g*.50; float gr=(g1.b*.56+g3.b*.44)*.58+thr*.46, big=g2.g*.55+wp.r*.55, fbr=fb1.g*.55+fb2.g*.45+(fb1.r-.5)*.8; gr=mix(gr,fbr+.1,pull*.85);
        float dN=dB-RS*(.012*gr+.06*(big-.45)+pull*.07*(fbr-.4))+z*(1.9-2.6*fbr); float mu=clamp((dPrev-dB)/max(dtPrev,1e-3),0.,1.);
        float snake=smoothstep(.62,.80,TX(q*1.05+.6).g+.25*(w2.r-.5)); // 暗条
        float plage=smoothstep(.50,.80,big+.25*(w2.g-.4));
        float limb=pow(mu,.85); float act=smoothstep(.25,.80,big*.6+.55*wp.a-.05+.35*(w2.a-.5)); float k=clamp(.10+.74*gr+.20*act*(.4+gr)+.22*plage*gr-.22*snake*(1.-pull)+.35*pull*(fbr-.2),.04,1.6);
        src=ice(k*(.30+.92*limb))*(.10+6.0*k*k*k+.30*k)*(.05+1.38*limb)*mix(1.,1.1,pull)*mix(1.,.45,smoothstep(0.,.28,z));
        sg=smoothstep(.012,-.012-.5*z,dN)*160.*exp(-7.*z);
        // 贴着表面的针状体和日冕：长短不齐
        float hz=max(dN,0.)/RS; vec3 nn=P/max(length(P),.1); float sp1=TX(nn*1.7+vec3(0,T*.012,0)).g, sp2=TX(nn*8.+hz*.4-T*.03).r;
        em+=ice(.44)*exp(-hz/(.006+.050*sp1*sp1*sp1))*(.10+2.4*sp2*sp2)*1.25+ice(.42)*exp(-hz/.20)*(.10+1.2*sp1*sp1)*.05;
        // 从颈部两侧被扯开的散股
        float loose=exp(-max(dB,0.)/.42)*smoothstep(1.05*RS,2.0*RS,s); em+=ice(.18+.5*fbr)*smoothstep(.45,.90,fbr)*loose*.9;
        for(int k2=0;k2<5;k2++){ vec3 n=pA[k2]; float sz=length(pB[k2]); vec3 tt=pB[k2]/sz; float b=dot(P,n)-RS*.985, a=dot(P,tt)-b*.35, cc=dot(P,cross(n,tt))+b*.25; if(b<-.05||b>sz*2.2||abs(cc)>sz) continue; float hgt=clamp(b/sz,0.,1.5), rr=length(vec2(a,b*.80)); float an=atan(b,a);
          vec4 n0=TX(vec3(an*.16+float(k2)*.37,rr/sz*.35,cc/sz*.35-T*.02)); float e1=rr-sz*(1.+.35*(n0.a-.5)), e2=cc+(n0.r-.5)*sz*.5, wd=sz*(.05+.13*hgt); vec4 n1=TX(vec3(an*.20-T*.05+float(k2)*.3,e1/sz*1.9,e2/sz*1.9)), n2=TX(vec3(an*.5-T*.09,e1/sz*5.,e2/sz*5.));
          float th=smoothstep(.42,.95,n1.g*.7+n2.g*.45); em+=ice(.40+.6*th)*exp(-(e1*e1+e2*e2)/(wd*wd))*(.05+2.6*th)*(1.5-.75*min(hgt,1.))*3.6/sz; }
      }
      em*=smoothstep(2.1,1.0,dB);
      if(z>0.){ // 光带：一股股拉长的等离子体，越靠近黑洞越细越亮，有结、有缝、边上散开
        float tw=c.x*.10+.8*sin(tc*.9), cs=cos(tw), sn=sin(tw); vec2 u=mat2(cs,sn,-sn,cs)*vec2(c.y,hh)/w; float rho=length(u);
        vec4 w0=TX(vec3(u*.09+.37,tc*.11)); u+=(w0.ra-.5)*2.2; vec4 a=TX(vec3(u*.26,tc*.13)), b=TX(vec3(u*.80+.3+(a.ra-.5)*.10,tc*.21)), d3=TX(vec3(u*2.3+.7+(b.ra-.5)*.16,tc*.34)), k0=TX(vec3(.13,.71,tc*.42));
        float knot=smoothstep(.30,.72,k0.r), near=smoothstep(24.,7.,r); float fb=a.g*.44+b.g*.36+d3.g*.34+(a.r-.5)*.55+(b.a-.5)*.45+(d3.r-.5)*.40; float env=exp(-rho*rho*.85)+.20*exp(-rho*rho*.24);
        float hf=smoothstep(head+.5,head-9.,s+(a.r-.5)*20.+rho*1.5)*tail; if(s>40.) hf*=smoothstep(-.15,.55+.5*b.r,x.y);
        float th=mix(1.05,.36,clamp(env,0.,1.))+.10*(1.-knot)+.06; float dn=smoothstep(th,th+.34,fb)*hf;
        float I=mix(1.25,3.6,near)*(.08+3.5*pow(max(fb,0.),2.4))*(.55+.85*knot); vec3 sc=ice(.10+.80*fb+.18*near)*I;
        sg=mix(sg,dn*5.5/w,z); src=mix(src,sc,z); em=mix(em,ice(.50)*exp(-rho*rho*.6)*smoothstep(2.6,1.2,lat/w)*hf*.018*I/w,z);
      }
      if(sg+dot(em,em)>1e-5){ float a=1.-exp(-sg*ds); L+=Tr*(a*src+em*ds); Tr*=1.-a; }
    }
    // 撞击溅起的气：跟着盘转，云团边放大边翻卷，往上往下游抛
    if(HP.z<T&&T<HP.z+2.4&&r<17.&&x.y>-1.5&&x.y<4.5){ float age=T-HP.z, an=hitAz(), rs=3.3*(1.-exp(-1.9*age))+.05; vec3 hc=vec3(HP.y*cos(an),0.,-HP.y*sin(an)), fw=vec3(-sin(an),0.,-cos(an)), d=x-hc; d-=fw*max(x.y,0.)*.75; float l=length(d*vec3(1.,.95,1.)); 
      if(l<rs*1.7&&x.y>-.4){ vec3 u=d/rs; vec4 w0=TX(u*.16+.3), w1=TX(u*.36+(w0.rga-.5)*.55+vec3(.1,.0,.7)), w2=TX(u*.95+(w1.rga-.5)*.45-age*.03); float f=w1.g*.60+w2.g*.38+(w1.r-.5)*.9, rr=l/rs;
        float dn=smoothstep(.30+.62*rr*rr,.72+.62*rr*rr,f+.22)*smoothstep(-.35,.10,x.y); float fade=exp(-age*1.15)*smoothstep(0.,.04,age)*smoothstep(2.4,1.2,age);
        float ht=1.75*exp(-age*.70)*(1.15-.55*rr)*(.30+1.15*f); float sg2=dn*3.2/(.25+rs*.55)*min(fade*2.,1.); vec3 sc=fire(ht)*(5.2*pow(ht,2.6)*(.10+1.9*f*f*f)*min(fade*1.6,1.)); float a=1.-exp(-sg2*ds); L+=Tr*a*sc; Tr*=1.-a; }
      float lc=length(x-hc); L+=Tr*vec3(1.,.95,.88)*flash*exp(-lc*lc*11.)*ds*170.*max(flash-.30,0.); }
    dtPrev=ds; dPrev=dB;
`;

// ───────────────────────── 收尾：多级辉光、横向光、胶片曲线、颗粒 ─────────────────────────
const MULT = 'uniform sampler2D A; uniform vec2 R; uniform float k; out vec4 o; void main(){o=vec4(max(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb*k,0.),1.);}';
const DOWN = `uniform sampler2D A; uniform vec2 R,S; uniform float first; out vec4 o; vec3 t(vec2 u){return textureLod(A,u,0.).rgb;}
void main(){ vec2 u=gl_FragCoord.xy/R,e=1./S; vec3 c=t(u)*.125+(t(u+e*vec2(-2,2))+t(u+e*vec2(2,2))+t(u+e*vec2(-2,-2))+t(u+e*vec2(2,-2)))*.03125+(t(u+e*vec2(0,2))+t(u+e*vec2(2,0))+t(u+e*vec2(-2,0))+t(u+e*vec2(0,-2)))*.0625+(t(u+e*vec2(-1,1))+t(u+e*vec2(1,1))+t(u+e*vec2(-1,-1))+t(u+e*vec2(1,-1)))*.125; o=vec4(c,1.); }`;
const UP = `uniform sampler2D A,B; uniform vec2 R,S; uniform float wA,wB; out vec4 o; vec3 t(vec2 u){return textureLod(A,u,0.).rgb;}
void main(){ vec2 u=gl_FragCoord.xy/R,e=1./S; vec3 c=t(u)*4.+(t(u+e*vec2(1,0))+t(u+e*vec2(-1,0))+t(u+e*vec2(0,1))+t(u+e*vec2(0,-1)))*2.+t(u+e)+t(u-e)+t(u+e*vec2(1,-1))+t(u+e*vec2(-1,1)); o=vec4(c/16.*wA+textureLod(B,u,0.).rgb*wB,1.); }`;
const STREAK = `uniform sampler2D A; uniform vec2 R; uniform float D,cut; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=vec3(0); float s=0.; for(int i=-16;i<=16;i++){ float w=exp(-abs(float(i))/7.); vec3 a=textureLod(A,u+vec2(float(i)*D/R.x,0.),0.).rgb; if(cut>0.){float l=max(a.r,max(a.g,a.b)); a*=smoothstep(cut,cut*3.,l);} c+=a*w; s+=w; } o=vec4(c/s,1.); }`;
const POST = `uniform sampler2D A,B,C,H; uniform vec2 R; uniform float T,ex,fade; out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 v=a*x;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
void main(){ vec2 u=gl_FragCoord.xy/R,q=u-.5; q.x*=R.x/R.y*.75;
  vec2 ca=(u-.5)*dot(q,q)*.0016; vec3 c=vec3(textureLod(A,u+ca,0.).r,textureLod(A,u,0.).g,textureLod(A,u-ca,0.).b);
  vec3 bl=textureLod(B,u,0.).rgb, st=textureLod(C,u,0.).rgb, ha=textureLod(H,u,0.).rgb; float hl=max(ha.r,max(ha.g,ha.b));
  c=c*.93+bl*.085+st*vec3(.94,.96,1.)*.055+vec3(1.,.30,.10)*max(hl-.5,0.)*.010;
  c*=ex*(1.-.55*dot(q,q)); c=aces(c); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.27,.67,.06)); c=mix(c,c*c*(3.-2.*c),.20);
  uvec3 h=pcg(uvec3(gl_FragCoord.xy,uint(T*2400.+.5))); vec3 n=vec3(h)/4294967295.; float gr=(n.x+n.y+n.z)/1.5-1.; c+=gr*.016*(1.-.6*l)*smoothstep(-.02,.25,l+.05)+(n.x-n.y)/255.;
  o=vec4(clamp(c,0.,1.)*fade,1.); }`;

// ───────────────────────── 几何：光带是一条圆锥曲线，所在平面和盘夹 30 度 ─────────────────────────
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, sub = (a, b) => a.map((x, i) => x - b[i]), add = (...v) => v[0].map((_, i) => v.reduce((s, a) => s + a[i], 0)), mul = (a, k) => a.map((x) => x * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const AZ = 20 * Math.PI / 180, INC = 30 * Math.PI / 180, F0 = -150 * Math.PI / 180, ECC = 0.825, SLR = 13.4, RS = 4.6;
const E1 = [Math.cos(AZ), 0, -Math.sin(AZ)], BK = [-Math.sin(AZ), 0, -Math.cos(AZ)], E2 = [BK[0] * Math.cos(INC), Math.sin(INC), BK[2] * Math.cos(INC)], E3 = cross(E1, E2);
const rad = (ph) => SLR / (1 + ECC * Math.cos(ph + F0));
const CURVE = (() => { // 按弧长等距取点
  const raw = [], M = 6000, A1 = Math.PI + 0.7; let s = 0; for (let i = 0; i <= M; i++) { const a = A1 * i / M, r = rad(a), p = [r * Math.cos(a), r * Math.sin(a)]; if (i) s += Math.hypot(p[0] - raw[i - 1].p[0], p[1] - raw[i - 1].p[1]); raw.push({ a, p, s, r }); }
  let tau = 0; raw.forEach((q, i) => { if (i) tau += (q.s - raw[i - 1].s) / (5.2 * (46 / q.r) ** 0.72); q.tau = tau; });
  const at = (S) => { let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; raw[m].s < S ? (lo = m) : (hi = m); } const k = (S - raw[lo].s) / (raw[hi].s - raw[lo].s), l = (x, y) => x + (y - x) * k; return { p: [l(raw[lo].p[0], raw[hi].p[0]), l(raw[lo].p[1], raw[hi].p[1])], tau: l(raw[lo].tau, raw[hi].tau), r: l(raw[lo].r, raw[hi].r) }; };
  const hit = raw.find((q) => q.a >= Math.PI), len = s, sAt = (tt) => { let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; raw[m].tau < tt ? (lo = m) : (hi = m); } return raw[lo].s + (raw[hi].s - raw[lo].s) * (tt - raw[lo].tau) / (raw[hi].tau - raw[lo].tau); };
  return { at, len, hit, sAt };
})();
const on = (S) => { const c = CURVE.at(S).p; return add(mul(E1, c[0]), mul(E2, c[1])); }; // 光带上弧长 S 处的空间位置
const S0 = on(0.0001);
// 恒星旁边的坐标：U 指向黑洞，V 是面朝黑洞时的右手边，Y 向上
const U = mul(E1, -1), V = [U[2] * -1, 0, U[0]], at = (u, v, y) => add(S0, mul(U, u), mul(V, v), [0, y, 0]), dirU = (u, v, y) => add(mul(U, u), mul(V, v), [0, y, 0]);
const LOOPS = [[[-0.25, 0.1, 0.96], [1, 0.5, 0], 0.78], [[0.42, -0.35, 0.8], [0.3, 1, 0.2], 0.6], [[0.7, 0.1, -0.75], [1, 0, 0.2], 0.8], [[-0.85, 0.1, 0.55], [0.4, 1, 0], 0.55], [[0.5, 0.75, 0.35], [0, 0.2, 1], 0.5]].map(([n, k, z]) => { n = norm(dirU(...n)); k = dirU(...k); k = norm(sub(k, mul(n, dot(k, n)))); return [n, mul(k, z)]; });

// ───────────────────────── 镜头：一镜到底，关键位置之间走平滑曲线 ─────────────────────────
const CAM = [ // 秒，位置，看向，视角，倾斜
  [0.0, at(-5.9, 6.1, 4.6), at(4.0, 0.9, 1.7), 42, 4],
  [1.3, at(-7.4, 7.8, 5.0), at(4.8, 1.6, 1.1), 42, 1],
  [2.3, at(-4.4, 6.4, 6.4), at(9, 2.6, 1.8), 43, -2],
  [3.3, [31.0, 7.3, -16.0], [8.5, 3.4, -10.5], 47, -9],
  [4.15, [27.0, 8.8, 1.6], [2.8, 3.4, -6.4], 47, -11],
  [5.05, [12.4, 7.5, 21.0], [-1.0, 1.0, -0.5], 41, -9],
  [5.75, [6.9, 6.1, 25.6], [-2.0, 0.4, 0.6], 37, -8],
  [6.6, [2.7, 4.7, 29.6], [-0.2, 0.3, 0.2], 31.5, -7.2],
  [7.8, [1.5, 4.2, 31], [0.3, 0.3, 0], 29, -7],
  [9.2, [1.35, 4.16, 31.1], [0.3, 0.3, 0], 28.8, -7]].map(([t, p, a, f, r]) => [t, [...p, ...a, f, r]]);
const TAN = CAM.map(([t, v], i) => (i === 0 || i === CAM.length - 1 ? v.map((_, k) => ((CAM[Math.min(i + 1, CAM.length - 1)][1][k] - CAM[Math.max(i - 1, 0)][1][k]) / (i ? t - CAM[i - 1][0] : CAM[1][0])) * (i ? 0.3 : 0.6)) : v.map((_, k) => { const a = (v[k] - CAM[i - 1][1][k]) / (t - CAM[i - 1][0]), b = (CAM[i + 1][1][k] - v[k]) / (CAM[i + 1][0] - t), h0 = t - CAM[i - 1][0], h1 = CAM[i + 1][0] - t; return (a * h1 + b * h0) / (h0 + h1); })));
TAN[CAM.length - 2] = CAM[0][1].map((_, k) => (CAM.at(-1)[1][k] - CAM.at(-2)[1][k]) / 1.4 * 1.5); // 7.8 秒基本停住
function camera(t) {
  let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++; const h = CAM[i + 1][0] - CAM[i][0], x = clamp((t - CAM[i][0]) / h), x2 = x * x, x3 = x2 * x;
  const v = CAM[i][1].map((a, k) => (2 * x3 - 3 * x2 + 1) * a + (x3 - 2 * x2 + x) * h * TAN[i][k] + (3 * x2 - 2 * x3) * CAM[i + 1][1][k] + (x3 - x2) * h * TAN[i + 1][k]);
  const age = t - HIT, sh = age > 0 ? 0.055 * Math.exp(-age * 7) : 0; // 撞上那一下，镜头轻轻一震
  return { P: v.slice(0, 3), A: [v[3] + sh * Math.sin(age * 61), v[4] + sh * Math.sin(age * 73 + 1), v[5]], fov: v[6], roll: v[7] };
}
const TAIL = (t) => keys(t, [[0, 1], [3.2, 1], [4.0, 1.35], [HIT - 0.45, 1.35], [HIT - 0.06, 0.55, ease.glide], [HIT + 0.1, 1.15, ease.arrive], [6.4, 0.95], [8.8, 0.34]]);  // 撞之前先收，最后恒星耗尽、光带变稀
const HEAT = (t) => keys(t, [[0, 0.3], [HIT, 0.3], [6.9, 1, ease.glide]]);
const EXPO = (t) => keys(t, [[0, 1.0], [2.4, 0.95], [3.8, 1.42], [HIT - 0.42, 1.36], [HIT - 0.05, 0.74, ease.glide], [HIT + 0.02, 1.75, ease.linear], [HIT + 0.40, 1.12, ease.arrive], [6.2, 1.0], [9, 1.0]]);

// 小行星：离镜头 9 个单位，5.9 秒从右边滑进来，越滑越慢，最后停在盘前面
const planet = (t) => { const c = camera(t), z = norm(sub(c.A, c.P)), x = norm(cross(z, [0, 1, 0])), y = cross(x, z), e = Math.exp(-(t - 5.9) * 1.35); return add(c.P, mul(z, 9), mul(x, 1.42 + 5.2 * e - 0.13 * (t - 7.5)), mul(y, -0.70 - 0.35 * e)); };
let G, prog, tex, cv, buf;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: { music: 'assets/声音.wav', musicGain: 0 },
  shots: [
    { id: '贴近', from: 0, to: 2.4, view: '主角', what: '蓝白恒星被拉成泪滴，等离子体成股被扯走，远处是黑洞和余烬色的残盘', hero: '恒星，占画面大半', cam: '贴着恒星慢退', why: '先看清是什么在被撕' },
    { id: '随行', from: 2.4, to: 5.4, view: '细节、全场', what: '镜头越过星颈，顺着光带走，再绕到黑洞正面', hero: '光带的头', cam: '跟随并拉远', why: '看清光带绕了多大一圈', carry: '同一条光带，不切' },
    { id: '点亮', from: 5.4, to: 9, view: '全场', what: '光带撞上盘，亮光沿盘传开，余烬烧成白金色，小行星从盘前掠过', hero: '黑洞和盘，占画面高六成以上', cam: '推到定场后停住', why: '结果和尺度', carry: '同一条光带撞下来' }],
  events: [{ t: 0.3, what: '等离子体成股离开恒星' }, { t: 2.6, what: '越过星颈' }, { t: 4.2, what: '光带绕到黑洞背后' }, { t: HIT - 0.4, what: '收暗' }, { t: HIT, what: '撞击，全片最亮' }, { t: 6.5, what: '小行星进画' }, { t: 7.0, what: '整个盘烧成白金色' }, { t: 7.8, what: '镜头停住' }],
  async load() {
    const t0 = performance.now(); G = gl(W, H); const g = G.g; g.getExtension('EXT_float_blend');
    prog = { scene: G.program(SCENE.replace('#include_star', STAR)), bake: G.program(BAKE), mult: G.program(MULT), down: G.program(DOWN), up: G.program(UP), streak: G.program(STREAK), post: G.program(POST) };
    g.useProgram(prog.scene.p); g.uniform3fv(prog.scene.u['pA[0]'].at, LOOPS.flatMap((l) => l[0])); g.uniform3fv(prog.scene.u['pB[0]'].at, LOOPS.flatMap((l) => l[1]));
    // 半精度噪声：放大看不出台阶
    { const n = 128, p = G.program(NOISE3), t = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_3D, t); g.texStorage3D(g.TEXTURE_3D, 1, g.RGBA16F, n, n, n);
      for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT], [g.TEXTURE_WRAP_R, g.REPEAT]]) g.texParameteri(g.TEXTURE_3D, k, v);
      const tg = { fb, w: n, h: n }; g.bindFramebuffer(g.FRAMEBUFFER, fb); for (let z = 0; z < n; z++) { g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, t, 0, z); G.pass(p, tg, { n, z: (z + 0.5) / n }); g.bindFramebuffer(g.FRAMEBUFFER, fb); if (z % 16 === 0) g.finish(); } tex = { tex: t, kind: g.TEXTURE_3D }; }
    const f32 = (w, h, data, lin) => { const t = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, w, h); if (data) g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, w, h, g.RGBA, g.FLOAT, data); const m = lin ? g.LINEAR : g.NEAREST; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, m], [g.TEXTURE_MAG_FILTER, m], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { tex: t, fb, w, h, kind: g.TEXTURE_2D }; };
    const n = 1024, d = new Float32Array(n * 8); for (let i = 0; i < n; i++) { const S = CURVE.len * i / (n - 1), a = CURVE.at(Math.max(1e-4, S - 0.01)), b = CURVE.at(Math.min(CURVE.len - 1e-4, S + 0.01)), c = CURVE.at(Math.min(CURVE.len - 1e-4, Math.max(1e-4, S))), tx = b.p[0] - a.p[0], ty = b.p[1] - a.p[1], l = Math.hypot(tx, ty); d.set([c.p[0], c.p[1], tx / l, ty / l], i * 4); d.set([S, c.tau, 1 / (5.2 * (46 / c.r) ** 0.72), 0], (n + i) * 4); }
    const pts = f32(n, 2, d); cv = f32(1440, 800, null, true); cv.box = [-18, -14, 90, 50]; G.pass(prog.bake, cv, { P: pts, box: cv.box, n });
    buf = { acc: f32(W, H), hdr: G.target(), lv: [], up: [] }; let w = W, h = H; for (let i = 0; i < 7; i++) { w = Math.ceil(w / 2); h = Math.ceil(h / 2); buf.lv.push(G.target(w, h)); buf.up.push(G.target(w, h)); } buf.s1 = G.target(W / 4, H / 4); buf.s2 = G.target(W / 4, H / 4);
    g.finish(); console.log('准备好了', Math.round(performance.now() - t0), '毫秒');
  },
  draw(ctx, t) {
    const g = G.g, t0 = performance.now(), px = new Float32Array(4);
    g.bindFramebuffer(g.FRAMEBUFFER, buf.acc.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const vdc = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
    for (let i = 0; i < SPP; i++) {
      const T = t + (((i + 0.5) * 0.6180339887) % 1 - 0.5) * 0.5 / 24, c = camera(T), a = vdc(i + 1, 2), b = vdc(i + 1, 3), m = 0.62 * Math.sqrt(-2 * Math.log(1 - a * 0.97)), J = [m * Math.cos(b * 6.2832), m * Math.sin(b * 6.2832)].map((x) => x * 0.8);
      const cZ = norm(sub(c.A, c.P)), x0 = norm(cross(cZ, [0, 1, 0])), y0 = cross(x0, cZ), ro = c.roll * Math.PI / 180, cX = add(mul(x0, Math.cos(ro)), mul(y0, Math.sin(ro))), cY = add(mul(y0, Math.cos(ro)), mul(x0, -Math.sin(ro)));
      const head = CURVE.sAt(clamp(T - HIT + CURVE.hit.tau, 0.01, CURVE.hit.tau + 0.2));
      G.pass(prog.scene, buf.acc, { J, T, sd: i, N: tex, CV: cv, box: cv.box, cP: c.P, cX, cY, cZ, foc: 1 / Math.tan(c.fov * Math.PI / 360), E1, E2, E3, S0, RS, head, HP: [AZ + Math.PI, CURVE.hit.r, HIT], tail: TAIL(T), heatK: HEAT(T), flash: T > HIT ? 0.75 * Math.exp(-(T - HIT) * 11) + 0.85 * Math.exp(-(T - HIT) * 2.3) : 0, plOn: T > 5.6 ? 1 : 0, plP: planet(T), plR: 0.2 }, (g) => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); });
      if (i % 2 === 1 || i === SPP - 1) g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, px);
    }
    G.pass(prog.mult, buf.hdr, { A: buf.acc, k: 1 / SPP });
    let src = buf.hdr; for (const l of buf.lv) { G.pass(prog.down, l, { A: src, S: [src.w, src.h] }); src = l; }
    const wt = [0.10, 0.12, 0.15, 0.18, 0.20, 0.25]; let acc = buf.lv[6], wA = 0.25; for (let i = 5; i >= 0; i--) { G.pass(prog.up, buf.up[i], { A: acc, B: buf.lv[i], S: [acc.w, acc.h], wA, wB: wt[5 - i] * (i < 2 ? 0.6 : 1) }); acc = buf.up[i]; wA = 1; }
    G.pass(prog.streak, buf.s1, { A: buf.lv[1], D: 1, cut: 2.5 }); G.pass(prog.streak, buf.s2, { A: buf.s1, D: 4, cut: 0 }); G.pass(prog.streak, buf.s1, { A: buf.s2, D: 12, cut: 0 });
    G.pass(prog.post, null, { A: buf.hdr, B: buf.up[0], C: buf.s1, H: buf.lv[3], T: t, ex: EXPO(t), fade: 1 });
    ctx.drawImage(G.canvas, 0, 0, W, H); if (Q.get('log')) console.log(t.toFixed(2), Math.round(performance.now() - t0), '毫秒');
  },
};
