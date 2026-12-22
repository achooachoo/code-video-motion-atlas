// 161 无限缩放循环：老鼠偷了奶酪钻进墙洞，洞里还是这间屋、还是这只猫。
// 做法：房间只写一次。后墙的洞是一扇“传送门”：光线穿过洞以后，把坐标绕固定点 F 放大 S 倍，接着在同一间屋里走。
// 镜头按指数推向 F，一圈正好放大 S 倍，所以第 5 秒和第 0 秒是同一张画面，接缝在数学上不存在。
import { gl, NOISE } from '/kit/gl.js';
import { seg, ease } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, T = 5, S = 3;
const F = [0, 0, -9.6];                 // 固定点：后墙背面 z=-6.4，F = -6.4 * S / (S - 1)
const CAM = [0, 1.75, 10.6];            // 第 0 秒镜头相对 F 的位置
const MOUSE = [-1.02, 0, 6.45];         // 老鼠相对 F 的位置

const SCENE = `
uniform vec2 R, jit; uniform float U, asp, shk; uniform vec2 shv; uniform vec3 cam, mq; uniform vec4 pose, pose2; uniform sampler3D N; uniform int NI,I0; out vec4 o;
const float S=3.0; const vec3 F=vec3(0.,0.,-9.6);
const float T_=5.0; const float HA=1.78, HS=1.68;                       // 洞：半宽、直边高
const vec2 WC=vec2(3.28,2.38); const float WR=1.16; // 猫的圆窗
const vec3 CANDLE=vec3(-3.25,2.02,-4.55);

float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float nz(vec3 p){return textureLod(N,p,0.).r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a,pa=p-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float smin(float a,float b,float k){float h=sat(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1.-h);}
float arch(vec2 q){return q.y>HS?length(q-vec2(0.,HS))-HA:abs(q.x)-HA;}
void U2(inout vec2 r,float d,float id){if(d<r.x)r=vec2(d,id);}

// ───── 猫：按“这间屋自己的时间 v”动。v=0 是老鼠这一圈开始 ─────
float kf(float v,float a,float b){return ss(a,b,v);}
vec3 pawPos(float v){
  vec3 hide=vec3(3.55,1.75,-6.85), up=vec3(1.45,2.92,-4.7), hit=vec3(.5,.30,-4.25), drag=vec3(1.05,.28,-4.55);
  vec3 p=mix(hide,up,kf(v,-.10,.13));
  p+=vec3(.18,.22,0.)*kf(v,.13,.185)*(1.-kf(v,.185,.2));       // 落下之前再往上收一下
  p=mix(p,hit,pow(sat((v-.19)/.055),2.2));
  p=mix(p,vec3(.95,1.15,-4.5),kf(v,.285,.325));
  p=mix(p,vec3(.12,.30,-5.05),pow(sat((v-.33)/.045),1.8));
  p=mix(p,drag,kf(v,.40,.50));
  p=mix(p,hide,kf(v,.48,.72));
  return p; }
float headOut(float v){return kf(v,-.24,.06)*(1.-kf(v,.66,.95));}
vec3 headPos(float v){ return mix(vec3(3.30,2.25,-6.62),vec3(3.02,2.32,-5.92),headOut(v)) + vec3(0.,.04*sin(v*31.4),0.); }
float eyeOpen(float v){ return max(.06, kf(v,-.27,-.21)); }
vec3 headLocal(vec3 p,float v){ vec3 q=p-headPos(v); q.xz=rot(-.34)*q.xz; q.yz=rot(.16*headOut(v))*q.yz; q.xy=rot(.07)*q.xy; return q; }

vec2 cat(vec3 p,float v){
  vec2 r=vec2(1e5,0.);
  vec3 q=headLocal(p,v);
  if(length(q)<2.2){
    float h=ell(q,vec3(.90,.76,.70));
    h=smin(h,ell(q-vec3(0.,-.20,.05),vec3(1.00,.50,.55)),.18);                       // 腮帮
    vec3 e=vec3(abs(q.x),q.y,q.z);
    float ear=cone(e,vec3(.48,.46,0.),vec3(.74,1.12,-.02),.33,.03);
    h=smin(h,ear,.10);
    h=smin(h,length(e-vec3(.19,-.25,.60))-.25,.05);                                  // 嘴两边
    h=smin(h,length(q-vec3(0.,-.46,.50))-.19,.06);
    U2(r,h,5.);
    U2(r,cone(e,vec3(.50,.56,.14),vec3(.71,1.00,.10),.18,.015),7.);                  // 耳朵里
    U2(r,ell(q-vec3(0.,-.11,.83),vec3(.11,.075,.08)),7.);                            // 鼻头
    float eo=eyeOpen(v);
    float eye=ell(e-vec3(.34,.13,.62),vec3(.20,.17,.14));
    eye=max(eye,abs(q.y-.13-(abs(q.x)-.34)*.22)-.17*eo);
    U2(r,eye,6.);
    for(int i=-1;i<=1+I0;i++){float f=float(i); U2(r,cap(e,vec3(.30,-.24+f*.05,.80),vec3(1.28,-.20+f*.20,.62),.011),8.);}
  }
  vec3 P=pawPos(v), Sh=vec3(3.75,1.55,-6.75);
  vec3 E=mix(Sh,P,.55)+vec3(.20,.62*(1.-kf(v,.2,.26))+.30,.05);
  vec3 bc=(Sh+P)*.5; if(length(p-bc)<length(Sh-P)*.5+1.5){
    float a=smin(cone(p,Sh,E,.48,.38),cone(p,E,P+vec3(.12,.12,-.06),.38,.34),.12);
    vec3 d=p-P;
    float ra=kf(v,-.04,.11)*(1.-kf(v,.19,.232))+.55*kf(v,.29,.325)*(1.-kf(v,.34,.372)); d.yz=rot(-1.3*ra)*d.yz;
    float paw=ell(d-vec3(0.,.04,0.),vec3(.52,.36,.50));
    for(int i=0;i<4+I0;i++){float f=float(i)-1.5; vec3 tc=vec3(-.34+.05*abs(f),-.07-.02*abs(f),f*.23); paw=smin(paw,length(d-tc)-.175,.045); U2(r,cone(d,tc+vec3(-.13,-.02,0.),tc+vec3(-.22,-.11,0.),.033,.003),8.); }
    a=smin(a,paw,.14);
    U2(r,a,5.);
    float bean=ell(d-vec3(.05,-.29,0.),vec3(.20,.09,.20));
    for(int i=0;i<4+I0;i++){float f=float(i)-1.5; bean=min(bean,length(d-vec3(-.30+.06*abs(f),-.19,f*.21))-.08);}
    U2(r,bean,7.);
  }
  return r; }

// ───── 老鼠：只有一只，在“缩放坐标”里位置不变 ─────
vec3 mouseBase(float v){ return F+mq*pow(S,-v); }
vec3 mouseLocal(vec3 p,float v){ float s=pow(S,-v); vec3 q=(p-mouseBase(v))/s; q.xz=rot(pose2.w)*q.xz; q.y-=pose.w; return q; }
vec3 headM(vec3 q){ vec3 h=q-vec3(0.,.70,-.52); h.xz=rot(pose.x)*h.xz; h.yz=rot(pose.x*.10)*h.yz; return h; }
vec3 tailAt(float k){ float ph=pose.y; return vec3(.16*sin(k*5.0-ph*.5)*k+.55*k*k*pose2.y, .42-.30*sin(k*3.1416*.9)+.62*k*k+.07*sin(ph-k*6.)*k, .52+1.25*k-.18*k*k); }
vec2 mouse(vec3 q){
  vec2 r=vec2(1e5,0.);
  float ph=pose.y;
  vec3 b=q-vec3(0.,.52,.08); b.yz=rot(.10*sin(ph))*b.yz;
  float body=ell(b,vec3(.43,.43,.64));
  body=smin(body,ell(b-vec3(0.,-.03,.24),vec3(.47,.46,.44)),.16);                   // 屁股圆
  vec3 h=headM(q);
  float head=ell(h-vec3(0.,.02,-.08),vec3(.34,.32,.36));
  head=smin(head,cone(h,vec3(0.,-.02,-.20),vec3(0.,-.11,-.66),.23,.065),.10);
  body=smin(body,head,.14);
  U2(r,body,9.);
  vec3 e=vec3(abs(h.x),h.y,h.z);
  vec3 ec=e-vec3(.31,.36,.00); ec.xz=rot(.38)*ec.xz; ec.yz=rot(-.14)*ec.yz;
  float ear=ell(ec,vec3(.27,.29,.065)); ear=smin(ear,cap(e,vec3(.17,.17,-.02),vec3(.27,.30,0.),.07),.06);
  U2(r,ear,9.);
  U2(r,ell(ec-vec3(0.,.012,-.05),vec3(.195,.215,.035)),10.);
  float wd=1.+.35*pose.z;
  U2(r,length(e-vec3(.215,.085,-.33))-.078*wd,11.);
  U2(r,length(h-vec3(0.,-.11,-.72))-.065,10.);
  for(int i=-1;i<=1+I0;i++){float f=float(i); U2(r,cap(e,vec3(.08,-.12,-.58),vec3(.55,-.12+f*.10,-.50+f*.02),.006),8.);}
  // 叼着的奶酪
  { vec3 c=h-vec3(0.,-.29,-.62); c.xy=rot(.18)*c.xy; float w=box(c,vec3(.30,.13,.17),.025); w=max(w,dot(c,normalize(vec3(.42,1.,0.)))-.03);
    w=max(w,-(length(c-vec3(.10,.0,.17))-.065)); w=max(w,-(length(c-vec3(-.13,-.05,.17))-.045)); w=max(w,-(length(c-vec3(-.19,.08,.02))-.06)); w=max(w,-(length(c-vec3(.30,-.06,.05))-.075)); U2(r,w,12.); }
  // 四只脚：跑起来前后错开
  for(int i=0;i<4+I0;i++){ float side=(i%2==0)?-1.:1., back=(i<2)?0.:1.; float a=ph+back*2.4+side*.45; float air=pose.w>.05?1.:0.;
    vec3 root=vec3(side*.25,.34,mix(-.30,.38,back)); vec3 foot=vec3(side*(.33+.04*back),.075+max(0.,sin(a))*.20+air*.06,mix(-.42,.44,back)-cos(a)*.24+air*mix(-.22,.28,back));
    U2(r,smin(cone(q,root,foot,.15,.055),ell(q-foot-vec3(0.,-.01,-.07),vec3(.085,.05,.14)),.04),(length(q-foot)<.19)?10.:9.); }
  // 尾巴：一节节跟着晚半拍
  float tl=1e5; vec3 a0=tailAt(0.);
  for(int i=1;i<=9+I0;i++){ float k=float(i)/9.; vec3 a1=tailAt(k); tl=min(tl,cone(q,a0,a1,.085-.065*(k-.111),.085-.065*k)); a0=a1; }
  U2(r,tl,10.);
  return r; }

// ───── 房间和小物件 ─────
float holeEdge(vec3 p){ return arch(p.xy)+(nz(p*.9)-.5)*.13+(nz(p*3.3)-.5)*.045; }
float threadX(float d){ return d*(-.10+.085*sin(6.28318*log(d)/log(S))); }
vec2 room(vec3 p){
  vec2 r=vec2(p.y,1.);
  U2(r,6.-abs(p.x),2.);
  float dz=abs(p.z+6.2)-.2;
  float he=abs(p.z+6.2)<1.2?holeEdge(p):arch(p.xy);
  float win=length(p.xy-WC)-WR;
  U2(r,max(max(dz,-he),-win),2.);
  U2(r,max(max(box(p-vec3(0,.28,-5.97),vec3(7.,.28,.09),.04),-he),-1e5),3.);
  U2(r,max(box(p-vec3(0,.585,-5.98),vec3(7.,.045,.12),.03),-he),3.);
  // 洞里的木门槛：正好盖住两间屋地板的交接处
  U2(r,box(p-vec3(0.,.0,-6.20),vec3(HA+.05,.045,.29),.025),25.);
  // 洞口的木框
  U2(r,max(length(vec2(he-.10,p.z+5.97))-.11,-p.y),3.);
  // 窗框
  U2(r,length(vec2(win-.04,p.z+5.98))-.10,4.);
  U2(r,max(box(p-vec3(WC.x,WC.y-WR-.10,-5.86),vec3(1.38,.07,.22),.035),-1e5),4.);
  return r; }

float J=0.;
vec2 props(vec3 p){
  vec2 r=vec2(1e5,0.);
  // 蜡烛
  { vec3 q=p-vec3(CANDLE.x,0.,CANDLE.z); float bd=length(q-vec3(0,1.,0))-1.6; if(bd<.1){
    U2(r,cyl(q-vec3(0,.07,0),.74,.07,.04),15.); U2(r,length(vec2(length(q.xz)-.72,q.y-.16))-.055,15.);
    U2(r,length(vec2(length((q-vec3(.80,.16,0)).xy)-.17,q.z))-.045,15.);
    float a=atan(q.z,q.x); float wax=cyl(q-vec3(0,.86,0),.30+.015*sin(a*5.),.74,.07);
    for(int i=0;i<5+I0;i++){float f=float(i); float an=f*1.31+.4; vec3 dp=vec3(cos(an)*.30,0.,sin(an)*.30); wax=smin(wax,cap(q,dp+vec3(0,1.56,0),dp*1.02+vec3(0,1.02-.34*fract(f*.618),0),.055),.07);}
    wax=max(wax,-(length(q-vec3(0,1.78,0))-.24)); U2(r,wax,13.);
    U2(r,cap(q,vec3(0,1.5,0),vec3(.015,1.72,0),.022),11.);
    vec3 f=q-vec3(.02,1.99,0.); f.x-=.05*sat(f.y+.2)*sin(pose2.x*2.); float fl=cone(f,vec3(0,-.14,0),vec3(.0,.30,0.),.135,.008); U2(r,fl*.8,14.);
  } else U2(r,bd,13.); }
  // 红线轴
  { vec3 q=p-vec3(-2.62,0.,-2.35); float bd=length(q-vec3(0,.55,0))-.95; if(bd<.1){
    U2(r,cyl(q-vec3(0,.08,0),.56,.08,.04),18.); U2(r,cyl(q-vec3(0,1.00,0),.56,.08,.04),18.);
    U2(r,max(cyl(q-vec3(0,.54,0),.44+.012*sin(q.y*85.),.40,.05),-1e5),17.);
    U2(r,max(cyl(q-vec3(0,1.1,0),.20,.05,.02),-(length(q.xz)-.09)),18.);
  } else U2(r,bd,18.); }
  // 地上的红线：按对数周期弯，缩放以后自己接自己
  { float d=max(p.z-F.z,.2); float tx=threadX(d); float th=length(vec2((p.x-tx)*.82,p.y-.006*d))-.0065*d; U2(r,max(th,p.z+.4),17.); }
  // 纽扣
  { vec3 q=p-vec3(2.55,.11+J*.9,-2.05); q.xz=rot(.5)*q.xz; q.xy=rot(J*.8)*q.xy; float bd=length(q)-.9; if(bd<.1){
    float bt=cyl(q,.62,.10,.07); bt=smin(bt,length(vec2(length(q.xz)-.50,q.y-.09))-.075,.04);
    for(int i=0;i<4+I0;i++){float an=float(i)*1.5708+.785; bt=max(bt,-(length(q.xz-.17*vec2(cos(an),sin(an)))-.075));}
    U2(r,bt,19.);} else U2(r,bd,19.); }
  // 火柴
  for(int i=0;i<3+I0;i++){ float f=float(i); vec3 a=vec3(1.95+f*.34,.055+J*(1.3-f*.25),-3.35-f*.22), b=a+vec3(.95-f*.62,0.,.62+f*.14); if(length(p-(a+b)*.5)<1.2){ U2(r,cap(p,a,b,.052),20.); U2(r,ell(p-b,vec3(.105,.085,.105)),21.); } }
  // 顶针
  { vec3 q=p-vec3(4.05,J*.7,-4.55); float bd=length(q-vec3(0,.6,0))-1.; if(bd<.1){
    float rr=mix(.55,.38,sat(q.y/1.1)); float th=max(length(q.xz)-rr,abs(q.y-.55)-.55)*.9; th=smin(th,length(q-vec3(0,.98,0))-.40,.08);
    th+=.014*sin(atan(q.z,q.x)*22.)*sin(q.y*24.)*step(.3,q.y); U2(r,min(th,length(vec2(length(q.xz)-.56,q.y-.08))-.06),16.);} else U2(r,bd,16.); }
  // 靠墙的叉子
  { vec3 a=vec3(-2.85,.07,-4.75), b=vec3(-2.50,2.50,-5.82); if(cap(p,a,b+vec3(.15,.9,-.1),.6)<.1){
    vec3 ax=normalize(b-a), sx=normalize(cross(ax,vec3(0,0,1))), nx=cross(sx,ax); vec3 q=p-a; q=vec3(dot(q,sx),dot(q,ax),dot(q,nx)); float L=length(b-a);
    float hd=cone(vec3(q.x,q.y,q.z*1.9),vec3(0,.12,0),vec3(0,L*.66,0),.15,.065)/1.9;
    float neck=ell(q-vec3(0,L*.82,0),vec3(.32,.24,.055)); hd=smin(hd,neck,.20);
    for(int i=0;i<4+I0;i++){float x=(float(i)-1.5)*.165; hd=min(hd,cone(q,vec3(x,L*.84,0),vec3(x*1.04,L*1.20,.06),.052,.012));}
    U2(r,hd,16.);} else U2(r,cap(p,a,b+vec3(.15,.9,-.1),.6),16.); }
  // 方糖
  { vec3 q=p-vec3(-3.95,.23,-3.55); q.xz=rot(.5)*q.xz; U2(r,box(q,vec3(.23),.07),22.); vec3 q2=p-vec3(-4.35,.18,-4.05); q2.xz=rot(-.3)*q2.xz; U2(r,box(q2,vec3(.21),.04),22.); }
  // 挂着的蒜
  { vec3 q=p-vec3(-4.25,3.85,-5.78); if(length(q)<1.6){ for(int i=0;i<4+I0;i++){float f=float(i); vec3 c=q-vec3(.17*((i%2==0)?1.:-1.),.55-f*.38,.0); U2(r,smin(ell(c,vec3(.25,.24,.22)),cone(c,vec3(0,.12,0),vec3(0,.36,0),.09,.02),.1),23.);} U2(r,cap(q,vec3(0,.6,0),vec3(0,1.6,0),.03),20.);} else U2(r,length(q)-1.45,23.); }
  // 墙上的小画：一角奶酪
  { vec3 q=p-vec3(-3.95,2.45,-5.93); if(length(q)<1.3){ float fr=box(q,vec3(.62,.50,.07),.03); fr=max(fr,-box(q-vec3(0,0,.08),vec3(.49,.37,.07),.01)); U2(r,fr,15.); U2(r,box(q,vec3(.50,.38,.035),.005),24.); } }
  // 奶酪屑
  for(int i=0;i<7+I0;i++){ float f=float(i); vec3 c=vec3(-1.7+fract(f*.377)*3.4,.035,-1.0-fract(f*.713)*4.4); U2(r,box(p-c,vec3(.045+.03*fract(f*.29)),.015),12.); }
  return r; }

vec3 crumbPos(int i,float v){ float f=float(i); float a=max(0.,v-.245)*5.; float an=f*2.4, sp=.55+fract(f*.618)*.9;
  return vec3(.5,.1,-4.25)+vec3(cos(an)*sp*(1.-exp(-a*2.))*1.3, max(0.,(1.9+fract(f*.37)*1.6)*a-2.9*a*a)*.55, sin(an)*sp*(1.-exp(-a*2.))*.9); }

vec2 map(vec3 p,float v){
  { float a=(v-.245)*T_; J=a>0.?.34*abs(sin(a*11.))*exp(-a*5.5):0.; }
  vec2 r=room(p);
  vec2 q=props(p); if(q.x<r.x)r=q;
  q=cat(p,v); if(q.x<r.x)r=q;
  { float s=pow(S,-v); vec3 c=mouseBase(v)+vec3(0,(.65+pose.w)*s,.4*s); float bd=length(p-c)-2.1*s;
    if(bd<r.x){ if(bd<.05*s){ vec2 m=mouse(mouseLocal(p,v)); m.x*=s; if(m.x<r.x)r=m; } else r=vec2(bd,9.); } }
  if(v>.245&&v<.75){ for(int i=0;i<14+I0;i++){ vec3 c=crumbPos(i,v); U2(r,box(p-c,vec3(.075,.028,.040)*(1.-ss(.55,.75,v)),.01),(i%4==0)?12.:3.); } }
  return r; }

// 一盏点光沿光线的总亮度（光晕）
float halo(vec3 ro,vec3 rd,float tm,vec3 c,float w){ vec3 q=ro-c; float b=dot(q,rd), cc=dot(q,q)-b*b+w*w; float s=sqrt(cc); return (atan((tm+b)/s)-atan(b/s))/s; }

vec3 wallpaper(vec3 p){
  vec2 q=vec2(abs(p.x)>5.95?p.z:p.x,p.y);
  vec3 base=vec3(.050,.085,.215);
  base*=1.+.16*step(.5,fract(q.x*1.35));
  vec2 g=q*vec2(1.35,1.2); g.x+=.25; float row=floor(g.y); g.x+=mod(row,2.)*.5; vec2 c=fract(g)-.5;
  float an=atan(c.y,c.x), rr=length(c);
  float fl=ss(.015,-.005,rr-(.13+.055*cos(an*5.)))*(1.-ss(.035,.05,rr)*0.)-ss(.052,.04,rr);
  base=mix(base,vec3(.42,.24,.075),sat(fl));
  base=mix(base,vec3(.42,.24,.075),ss(.052,.038,rr)*.0);
  base*=.82+.36*nz(p*.7)+.14*(nz(p*5.)-.5);
  return base*1.34; }

// 一间屋里的着色
vec3 al; float spec, gl, fuzz, emis; vec3 em;
void material(vec3 p,float id,float v,inout vec3 n){
  al=vec3(.5); spec=0.; gl=24.; fuzz=0.; emis=0.; em=vec3(0.);
  if(id==1.){
    float pw=.86; float ix=floor(p.x/pw+.5); float fx=abs(fract(p.x/pw)-.5)*pw;
    float off=fract(ix*.618)*3.; float fz=abs(fract((p.z+off)/3.1)-.5)*3.1;
    float tone=fract(sin(ix*37.1+floor((p.z+off)/3.1+.5)*11.7)*43758.5);
    al=mix(vec3(.30,.135,.045),vec3(.50,.27,.10),tone);
    float gr=nz(vec3(p.x*2.6+ix*.37,p.z*.16,ix*.21)); al*=.72+.62*ss(.35,.65,fract(gr*7.))*.55+.2*nz(p*4.);
    al*=1.-.78*ss(.022,.008,fx); al*=1.-.6*ss(.018,.006,fz);
    for(int k=-1;k<=1;k+=2){ al*=1.-.6*ss(.035,.022,length(vec2(fx-.10,fz-.12*float(k)-.12))); }
    spec=.16; gl=30.; }
  else if(id==2.){ al=wallpaper(p); if(p.z<-6.02&&abs(p.x)<5.9){ al=vec3(.17,.095,.05)*(.7+.6*nz(p*3.)); } }
  else if(id==3.){ al=vec3(.30,.135,.050)*(.7+.6*ss(.3,.7,fract(nz(vec3(p.x*.3,p.y*3.2,p.z*3.))*6.)))*(.8+.4*nz(p*6.)); spec=.22; gl=36.;
    if(arch(p.xy)<.02&&p.z<-6.0) al=vec3(.55,.34,.16)*(.7+.6*nz(p*7.)); }
  else if(id==25.){ al=mix(vec3(.16,.070,.025),vec3(.34,.17,.065),ss(.3,.7,fract(nz(vec3(p.x*.22,p.z*3.2,.4))*6.)))*(.8+.4*nz(p*5.)); spec=.10; gl=30.; }
  else if(id==4.){ al=vec3(.52,.40,.26)*(.8+.4*nz(p*5.)); spec=.15; }
  else if(id==5.){
    vec3 q=headLocal(p,v); bool inHead=length(q)<1.35;
    vec3 sp=inHead?q:p-pawPos(v);
    al=vec3(.78,.33,.055);
    float st=inHead?sin(q.x*15.+3.*nz(q*1.3))*ss(.12,.45,q.y)+sin(q.y*19.+nz(q*2.)*4.)*ss(.45,.8,abs(q.x))*ss(.35,0.,q.y):sin(length(p-vec3(3.75,1.55,-6.75))*13.+nz(p*1.6)*5.);
    al=mix(al,vec3(.34,.095,.012),ss(.25,.8,st));
    if(inHead){ float mz=min(length(vec3(abs(q.x),q.y,q.z)-vec3(.19,-.27,.62))-.30,length(q-vec3(0.,-.50,.45))-.30); al=mix(al,vec3(.93,.80,.62),ss(.06,-.04,mz));
      float rim=ell(vec3(abs(q.x),q.y,q.z)-vec3(.34,.13,.66),vec3(.25,.21,.18)); al=mix(al,vec3(.05,.02,.01),ss(.03,-.01,rim)*ss(-.3,-.2,v));
      vec2 cl=vec2(abs(q.x)-.34,q.y-.12); float lid=abs(cl.y-cl.x*cl.x*1.6+.03)-.022; al=mix(al,vec3(.07,.025,.008),ss(.012,-.006,lid)*step(abs(cl.x),.17)*step(.3,q.z)*(1.-ss(-.3,-.22,v))); }
    else al=mix(al,vec3(.93,.80,.62),ss(.62,.40,length(p-pawPos(v))));
    al*=.72+.56*nz(sp*vec3(5.5,2.2,5.5))+.3*(nz(sp*11.)-.5);
    al*=1.22; emis=.035; n=normalize(n+(vec3(nz(sp*7.),nz(sp*7.+.31),nz(sp*7.+.67))-.5)*.75); fuzz=1.; }
  else if(id==6.){
    vec3 q=headLocal(p,v); vec2 c=vec2(abs(q.x)-.34,q.y-.13);
    float wide=kf(v,.1,.2)*(1.-kf(v,.45,.6)); float pup=length(c/vec2(.026+.045*wide,.15));
    vec3 iris=mix(vec3(1.,.82,.05),vec3(.45,.85,.06),ss(.02,.15,length(c)));
    em=mix(vec3(.012,.006,0.),iris*1.9,ss(.85,1.15,pup)); em+=vec3(5.)*ss(.038,.018,length(c-vec2(-.05,.055)));
    float night=eyeOpen(v); em=em*night+vec3(.25,.08,.02)*(1.-night); al=vec3(0.); }
  else if(id==7.){ al=vec3(.93,.43,.38)*(.85+.3*nz(p*7.)); spec=.2; gl=20.; }
  else if(id==8.){ al=vec3(.92,.88,.80); spec=.3; emis=.05; }
  else if(id==9.){
    vec3 q=mouseLocal(p,v); vec3 qn=q;
    al=vec3(.40,.33,.30);
    float belly=ss(.50,.24,q.y); al=mix(al,vec3(.78,.70,.62),belly);
    al=mix(al,vec3(.27,.21,.19),ss(.74,.98,q.y)*ss(-.3,.1,q.z));
    al*=.80+.40*nz(q*vec3(4.,4.,1.7))+.34*(nz(q*13.)-.5);
    n=normalize(n+(vec3(nz(q*9.),nz(q*9.+.31),nz(q*9.+.67))-.5)*.8); fuzz=1.4; }
  else if(id==10.){ al=vec3(.85,.38,.37); spec=.15; gl=18.; fuzz=.35; }
  else if(id==11.){ al=vec3(.008,.006,.006); spec=2.2; gl=90.; }
  else if(id==12.){ al=vec3(1.,.57,.045)*(.85+.3*nz(p*6.)); spec=.3; gl=16.; emis=.08; }
  else if(id==13.){ al=vec3(.82,.66,.46)*(.9+.2*nz(p*4.)); spec=.25; float g=sat((p.y-.5)/1.1); em=vec3(.85,.34,.08)*g*g*g*.9; }
  else if(id==15.){ al=vec3(.55,.33,.07)*(.75+.5*nz(p*3.)); spec=1.3; gl=30.; }
  else if(id==16.){ al=vec3(.34,.37,.43)*(.85+.3*nz(p*vec3(9.,1.,9.))); spec=1.5; gl=44.; }
  else if(id==17.){ al=vec3(.62,.018,.015)*(.8+.4*nz(p*vec3(3.,30.,3.))); spec=.25; fuzz=.4; }
  else if(id==18.){ al=vec3(.62,.38,.17)*(.75+.5*nz(vec3(p.x*6.,p.y*1.,p.z*6.))); spec=.2; }
  else if(id==19.){ al=vec3(.015,.33,.36); spec=.8; gl=55.; }
  else if(id==20.){ al=vec3(.78,.55,.30)*(.8+.4*nz(p*8.)); }
  else if(id==21.){ al=vec3(.55,.035,.02)*(.7+.6*nz(p*20.)); spec=.2; }
  else if(id==22.){ al=vec3(.86,.82,.76)*(.82+.36*nz(p*14.)); spec=.4; gl=60.; }
  else if(id==23.){ al=vec3(.76,.66,.54)*(.75+.5*nz(vec3(p.x*14.,p.y*1.5,p.z*14.))); spec=.2; }
  else if(id==24.){ vec2 c=p.xy-vec2(-3.95,2.45); al=vec3(.20,.035,.04)*(.8+.4*nz(p*8.));
    float wd=max(max(-c.y-.17,c.y-(.02+c.x*.55)),abs(c.x)-.30); float ho=min(length(c-vec2(.12,-.04))-.05,length(c-vec2(-.05,-.11))-.04);
    al=mix(al,vec3(.95,.62,.06),ss(.008,-.008,max(wd,-ho))); }
}

// ── 光：三盏投影的灯 + 洞里透出的暖光 ──
void lightInfo(int i,vec3 p,out vec3 L,out float d){
  if(i==0){ L=CANDLE-p; d=length(L); L/=d; d-=.35; }
  else if(i==1){ L=normalize(vec3(.22,.60,-.77)); d=11.; }
  else { L=vec3(-2.2,4.6,-.9)-p; d=length(L); L/=d; } }
vec3 lit(vec3 p,vec3 rd,vec3 n,float id,float oc,vec3 sh){
  float wrap=step(.5,fuzz)*.45; vec3 col=vec3(0.), L; float d;
  lightInfo(0,p,L,d); d+=.35;
  { float nl=sat((dot(n,L)+wrap)/(1.+wrap)); vec3 lc=vec3(1.,.50,.17)*17./(1.6+d*d*.62)*pose2.z; col+=al*lc*nl*sh.x*.62; col+=lc*spec*pow(sat(dot(n,normalize(L-rd))),gl)*sh.x*.5*(id==16.||id==15.?al*2.:vec3(1.)); }
  lightInfo(1,p,L,d);
  { float nl=sat((dot(n,L)+wrap*.5)/(1.+wrap*.5)); vec3 lc=vec3(.22,.45,1.)*2.6; col+=al*lc*nl*sh.y; col+=lc*spec*pow(sat(dot(n,normalize(L-rd))),gl)*sh.y*.6; }
  { vec3 H0=vec3(0.,1.25,-6.10); L=H0-p; d=length(L); L/=d; float nl=sat((dot(n,L)+.15+wrap*.4)/(1.15+wrap*.4)); float front=(id==2.||id==3.)?ss(-6.05,-5.5,p.z)+step(p.z,-5.98)*step(arch(p.xy),.25):1.;
    vec3 lc=vec3(1.,.55,.20)*4.6/(1.9+d*d*.55); col+=al*lc*nl*sat(front); col+=lc*spec*pow(sat(dot(n,normalize(L-rd))),gl)*.4;
    col+=lc*fuzz*.22*pow(1.-sat(dot(n,-rd)),2.6)*sat(.3+dot(rd,L)); }
  { L=vec3(0.,3.75,.9)-p; d=length(L); L/=d; d/=S; float nl=sat((dot(n,L)+.15+wrap*.4)/(1.15+wrap*.4)); col+=al*vec3(1.,.55,.20)*4.6/(1.9+d*d*.55)*nl*ss(-4.2,.3,p.z); }
  lightInfo(2,p,L,d);
  { float nl=sat((dot(n,L)+wrap)/(1.+wrap)); vec3 lc=vec3(1.,.80,.62)*19./(3.+d*d*.55); col+=al*lc*nl*sh.z*.55; col+=lc*spec*pow(sat(dot(n,normalize(L-rd))),gl)*sh.z*.25; }
  col+=al*mix(vec3(.085,.050,.040),vec3(.050,.080,.175),n.y*.5+.5)*1.35*(oc*.85+.15);
  col*=mix(1.,oc,.55);
  if(fuzz>0.){ float fr=pow(1.-sat(dot(n,-rd)),3.); col+=fr*oc*fuzz*(al*.5+.06)*vec3(.55,.72,1.25)*sat(n.y*.6+.5+n.x*.35); }
  if(id==16.||id==19.||id==11.||id==15.){ vec3 rf=reflect(rd,n); float w=ss(.93,.99,dot(rf,normalize(CANDLE-p))), mw=ss(.90,.99,dot(rf,normalize(vec3(WC,-6.)-p))); col+=vec3(1.,.55,.2)*w*2.5+vec3(.2,.4,1.)*mw*1.2+al*vec3(.10,.09,.12)*sat(rf.y+.4); }
  return col+em+al*emis; }

// 尘土：几团软球
vec4 dust(vec3 ro,vec3 rd,float tm,float v){
  vec4 acc=vec4(0.,0.,0.,1.); if(v<.245||v>.6) return acc; float a=(v-.245)*5.;
  for(int i=0;i<11+I0;i++){ float f=float(i); float an=f*.5711+.2; float grow=1.-exp(-a*3.2);
    vec3 c=vec3(.5,.14,-4.25)+vec3(cos(an*3.3)*(.35+.85*grow), .05+.32*grow*fract(f*.618)+.12*a, sin(an*3.3)*(.2+.55*grow));
    float rr=(.09+.19*grow)*(1.+.4*fract(f*.37)); vec3 q=ro-c; float b=dot(q,rd), h=b*b-dot(q,q)+rr*rr; if(h<=0.)continue; h=sqrt(h); float t0=max(-b-h,0.), t1=min(-b+h,tm); if(t1<=t0)continue;
    float den=1.55*exp(-a*3.0)*ss(0.,.12,a)*(1.-ss(.42,.6,v)); float al=1.-exp(-(t1-t0)/rr*den*.55*(.4+1.2*nz((ro+rd*(t0+t1)*.5)*1.4+f*.13)));
    vec3 lc=vec3(.50,.33,.20)*(.75+.5*sat((ro+rd*t0-c).y/rr+.3));
    acc.rgb+=acc.a*al*lc; acc.a*=1.-al; }
  return acc; }

vec3 night(vec3 ro,vec3 rd){ vec3 c=mix(vec3(.020,.045,.135),vec3(.006,.012,.050),sat(rd.y*3.)); vec2 q=rd.xy/-rd.z; float st=fract(sin(dot(floor(q*190.),vec2(12.9,78.2)))*43758.5); c+=vec3(1.3,1.4,1.8)*step(.988,st)*.6; return c; }

const vec3 KV[4]=vec3[4](vec3(1,-1,-1),vec3(-1,-1,1),vec3(-1,1,-1),vec3(1,1,1));
void main(){
  vec2 uv=((gl_FragCoord.xy+jit)*2.-R)/R.y;
  vec3 rd=normalize(vec3(uv.x*.466+shv.x,uv.y*.466-.052+shv.y,-1.));
  vec3 ro=cam; int lv=0; float acc=0.;
  if(ro.z>0.){ ro=F+(ro-F)/S; lv=-1; }
  vec3 col=vec3(0.), tr=vec3(1.); float t=.02;
  float pix=.466*2./R.y*.45;
  // 一个循环里依次做：往前走 → 量法线 → 量遮蔽 → 三盏灯的影子 → 上色。map 只写在这一处，编译才快
  int mode=0,k=0,li=0; bool done=false;
  vec3 hp, nA=vec3(0.), n=vec3(0.,1.,0.), ldir, sorg, sh=vec3(0.);
  float hid=0., eps=.001, occ=0., osc=1., oc=1., st_=0., sr=1., smax=0., v=U;
  for(int i=0;i<NI;i++){
    vec3 q;
    if(mode==0){
      v=U-float(lv); q=ro+rd*t;
      if(q.z<-6.4){
        float tp=(-6.4-ro.z)/rd.z; vec3 e=ro+rd*tp;
        vec4 du=dust(ro,rd,tp,v); col+=tr*du.rgb; tr*=du.a;
        col+=tr*halo(ro,rd,tp,CANDLE,.10)*vec3(1.,.48,.13)*.075*pose2.z;
        if(arch(e.xy)<.25){
          if(lv>=4){ col+=tr*vec3(.30,.13,.045); done=true; break; }
          acc=(acc+tp)*S; ro=F+(e-F)*S; t=.001; lv++; continue;
        }
        col+=tr*night(ro,rd); done=true; break;
      }
    }
    else if(mode==1) q=hp+KV[k]*max(eps,.002);
    else if(mode==2) q=hp+n*(.02+.09*float(k+1));
    else q=sorg+ldir*st_;
    vec2 m=map(q,v);
    bool shadeNow=false;
    if(mode==0){
      eps=pix*(acc+t);
      if(m.x<eps){ hp=q; hid=m.y;
        if(hid==14.){ float h=sat((q.y-1.78)/.55); em=mix(vec3(9.,5.2,1.4),vec3(6.,1.7,.2),h)*pose2.z; al=vec3(0.); spec=0.; fuzz=0.; emis=0.; shadeNow=true; }
        else { mode=1; k=0; } }
      else { float stp=m.x*.82; if(rd.z<0.) stp=min(stp,(q.z+6.4)/-rd.z+.002); t+=max(stp,eps*.6); if(t>40.) break; }
    } else if(mode==1){
      nA+=KV[k]*m.x; k++;
      if(k>=4){ n=normalize(nA); mode=2; k=0; }
    } else if(mode==2){
      occ+=(.02+.09*float(k+1)-m.x)*osc; osc*=.72; k++;
      if(k>=5){ oc=sat(1.-1.15*occ); material(hp,hid,v,n); mode=3; li=-1; }
    } else {
      bool end=false;
      if(q.z<-6.45||st_>smax) end=true;
      else if(m.y==14.||m.y==8.) st_+=.08;
      else { float kk=li==0?9.:(li==1?16.:5.); sr=min(sr,kk*m.x/st_); st_+=clamp(m.x,.012,.24); if(sr<.004) end=true; k++; if(k>84) end=true; }
      if(!end) continue;
      float s_=sat(sr); sh[li]=s_*s_*(3.-2.*s_);
    }
    if(mode==3){
      // 换下一盏灯；背光的面不用算影子
      bool found=false;
      for(int j=0;j<3;j++){ li++; if(li>2) break; vec3 L; float d; lightInfo(li,hp,L,d);
        if(hid==13.&&li==0){ sh[li]=1.; continue; }
        if(dot(n,L)+step(.5,fuzz)*.45<=0.){ sh[li]=0.; continue; }
        ldir=L; smax=d; sorg=hp+n*max(.028,eps*3.); st_=.02+.07*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))+jit.x*5.3+jit.y*3.1); sr=1.; k=0; found=true; break; }
      if(!found) shadeNow=true;
    }
    if(shadeNow){
      vec3 c=(hid==14.)?em:lit(hp,rd,n,hid,oc,sh);
      vec4 du=dust(ro,rd,t,v); col+=tr*du.rgb; tr*=du.a;
      col+=tr*c;
      col+=tr*halo(ro,rd,t,CANDLE,.10)*vec3(1.,.48,.13)*.075*pose2.z;
      { vec3 ec=headPos(v)+vec3(-.2,.12,.7); col+=tr*halo(ro,rd,t,ec,.22)*vec3(.7,.8,.05)*.012*kf(v,-.27,-.21); }
      done=true; break;
    }
  }
  if(!done) col+=tr*vec3(.02,.015,.02);
  float depth=clamp(float(lv)-U,0.,2.);
  col*=vec3(1.)+depth*vec3(.26,.18,.08);
  o=vec4(col,1.);
}`;

const AVG = `uniform sampler2D A; uniform vec2 R; uniform float k; out vec4 o; void main(){o=vec4(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb*k,1.);}`;

// ───── 时间表：u 是一圈里的进度 0→1 ─────
const sm = (u, a, b) => seg(u, a, b, ease.glide);
function state(t) {
  const u = t / T, k = S ** -u;
  const cam = F.map((f, i) => f + CAM[i] * k);
  // 爪子拍下（u=.245）时：老鼠往前一蹿，回头看
  const bump = sm(u, .232, .33) * (1 - sm(u, .44, .86));
  const hop = .62 * Math.sin(Math.PI * seg(u, .232, .385, ease.linear)) + .07 * Math.abs(Math.sin(Math.PI * 16 * u)) * (1 - sm(u, .22, .24) * (1 - sm(u, .38, .4)));
  const look = sm(u, .175, .235) * (1 - sm(u, .41, .49));
  const mq = [MOUSE[0] - .30 * bump + .09 * Math.sin(2 * Math.PI * 2 * u), MOUSE[1], MOUSE[2] - 1.05 * bump];
  const age = (u - .245) * T, a = age > 0 ? Math.exp(-age * 7) : 0;
  return {
    cam, mq,
    pose: [.22 + 1.45 * look, 2 * Math.PI * 16 * u, look, hop],
    pose2: [2 * Math.PI * 9 * u, .30 + .25 * look + .12 * Math.sin(2 * Math.PI * 3 * u), 1 + .07 * Math.sin(2 * Math.PI * 7 * u) + .045 * Math.sin(2 * Math.PI * 13 * u + 1), .74 + .10 * look],
    shv: [a * .008 * Math.sin(age * 47), a * .020 * Math.sin(age * 55 + 1.6)],
  };
}

let G, P, A, sum, out, N3;
const SAMPLES = 16;
export default {
  w: W, h: H, fps: FPS, dur: T, kind: '一个世界走到底',
  shots: [{ id: '鼠洞', from: 0, to: T, what: '猫爪从窗里拍下来，老鼠叼着奶酪蹿进墙洞，洞里是同一间屋，下一只猫又睁眼', hero: '老鼠和猫爪，场景铺满画面', cam: '指数推近，一圈放大三倍', why: '逃不出去的循环' }],
  events: [{ t: 0.2, what: '猫探出窗，抬爪' }, { t: 1.22, what: '爪子拍在地板上' }, { t: 2.4, what: '老鼠钻过墙洞' }, { t: 3.85, what: '下一只猫睁眼' }],
  async load() {
    G = gl(W, H); P = { scene: G.program(SCENE), avg: G.program(AVG) }; N3 = G.noise3(NOISE, 128); A = G.target(); out = G.target();
  },
  draw(ctx, t) {
    const g = G.g;
    g.bindFramebuffer(g.FRAMEBUFFER, A.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (let i = 0; i < SAMPLES; i++) {
      // 快门半开：同一帧里取几个时刻和几个像素偏移，平均起来就是抗锯齿加运动模糊
      const tt = (((t + ((i + .5) / SAMPLES - .5) * .36 / FPS) % T) + T) % T, s = state(tt);
      const jit = [((i * 0.7548776662) % 1) - .5, ((i * 0.5698402909) % 1) - .5];
      G.pass(P.scene, A, { ...s, U: tt / T, jit, N: N3, NI: 840, I0: 0 }, (g) => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); });
    }
    G.pass(P.avg, out, { A, k: 1 / SAMPLES });
    G.finish(out, { t: (Math.round(t * FPS) % (T * FPS)) / FPS, exposure: 1.24, bloom: 0.16, cut: 1.15, vignette: 0.7, grain: 0.018 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
