// 031 径向扫描与扇形揭示：雪夜车里，雨刮扫出一扇干净玻璃，扇子里站着一头鹿。
// 全部直接算：每个像素比较自己对雨刮轴心的极角和刮片当前角度，决定是干净玻璃还是积雪。
import { gl, NOISE } from '/kit/gl.js';
import { seg, ease, keys } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.75, LEAD = 0.3;          // 下面的时刻表比成片时间早 LEAD 秒开始
const PIV = [960, 1052], R0 = 40, R1 = 990;              // 雨刮轴心（画面像素）和扫过的内外半径
const A0 = -80, A1 = 68, A2 = -77;                        // 角度：0 是正上方，顺时针为正
const S1 = [1.15, 2.40], S2 = [4.35, 5.45];               // 两次刮扫的起止秒
const DEER_Z = 7.8, DEER_X = 0.12;

// 前后各 22% 加减速，中段匀速（着色器里用同一套做反查）
const E = (x) => { const a = 0.22, v = 1 / (1 - a); x = Math.min(1, Math.max(0, x)); return x < a ? v * x * x / (2 * a) : x > 1 - a ? 1 - v * (1 - x) ** 2 / (2 * a) : v * (x - a / 2); };
const blade = (t) => t < S1[0] - 0.22 ? -77
  : t < S1[0] ? keys(t, [[S1[0] - 0.22, -77], [S1[0], A0, ease.glide]])
    : t < S2[0] - 0.2 ? A0 + (A1 - A0) * E((t - S1[0]) / (S1[1] - S1[0]))
      : t < S2[0] ? keys(t, [[S2[0] - 0.2, A1], [S2[0], A1 + 3, ease.glide]])
        : A1 + 3 + (A2 - A1 - 3) * E((t - S2[0]) / (S2[1] - S2[0]));

const WORLD = `uniform vec2 R; uniform float t,camZ,yaw,hpit,ear,breath,fawnX,fawnStep,fyaw,pitch,neckDip; uniform sampler3D N; out vec4 o;
float h1(float n){uint x=uint(int(n)+1000)*2654435761u;x^=x>>15;x*=2246822519u;x^=x>>13;return float(x&16777215u)/16777215.;}
float h2(vec2 p){uvec2 q=uvec2(ivec2(p)+4000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
float nz(vec3 p){return texture(N,p).r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
// 一头鹿。局部坐标：+x 是身子朝向，y 朝上。m.x 是距离，m.y 是材质
void U(inout vec2 m,float d,float id){if(d<m.x)m=vec2(d,id);}
void S(inout vec2 m,float d,float id,float k){float s=smin(m.x,d,k);if(d<m.x)m.y=id;m.x=s;}
mat3 headBasis(float y,float p){vec3 f=normalize(vec3(cos(y)*cos(p),sin(p),sin(y)*cos(p)));vec3 s=normalize(cross(f,vec3(0,1,0)));vec3 u=cross(s,f);return mat3(f,u,s);}
vec3 headPos(float dip,float y){return mix(vec3(.80,1.66,.04*sin(y)),vec3(.98,1.30,.14),dip);}
vec2 deer(vec3 p,float yw,float pt,float eA,float dip,float fawn,float step_,out vec3 hl){
 vec2 m=vec2(9.,0.);
 // 身子
 S(m,ell(p-vec3(.30,1.03,0),vec3(.37,.37,.235)),1.,.12);
 S(m,ell(p-vec3(-.42,1.08,0),vec3(.36,.335,.245)),1.,.20);
 S(m,cone(p,vec3(.22,1.01,0),vec3(-.34,1.05,0),.285,.27),1.,.16);
 // 腿
 for(int i=0;i<4;i++){float fr=i<2?1.:0., sd=(i==0||i==2)?1.:-1.; float ph=step_*6.2832+(float(i)==0.||float(i)==3.?0.:3.1416); float sw=sin(ph)*.16*min(1.,step_*4.)*(1.-fawn*0.); float lift=max(0.,cos(ph))*.08*min(1.,step_*4.);
  if(fr>.5){vec3 a=vec3(.40,.98,sd*.135),b=vec3(.45+sw*.5,.56+lift,sd*.14),c=vec3(.43+sw,.11+lift*1.6,sd*.14);
   S(m,cone(p,a,b,.125,.048),1.,.06); U(m,cone(p,b,c,.047,.032),2.); U(m,ell(p-b,vec3(.052,.062,.05)),2.); S(m,cone(p,c,c+vec3(.045,-.085,0),.031,.038),3.,.012);}
  else{vec3 a=vec3(-.46,1.08,sd*.14),b=vec3(-.30+sw*.4,.76,sd*.165),c=vec3(-.60+sw*.6,.50+lift,sd*.15),d=vec3(-.51+sw,.10+lift*1.6,sd*.15);
   S(m,cone(p,a,b,.19,.085),1.,.09); S(m,cone(p,b,c,.088,.045),1.,.04); U(m,cone(p,c,d,.042,.031),2.); S(m,cone(p,d,d+vec3(.045,-.075,0),.030,.038),3.,.012);} }
 // 尾巴
 S(m,cone(p,vec3(-.74,1.22,0),vec3(-.86,1.07,0),.065,.035),4.,.03);
 // 脖子
 hl=headPos(dip,yw);
 vec3 nb=vec3(.46,1.14,0), nm=mix(nb,hl,.52)+vec3(.02,-.02,0);
 float mane=1.-fawn*.55; S(m,cone(p,nb,nm,.215+.02*mane,.125+.035*mane),5.,.13); S(m,cone(p,nm,hl+vec3(-.03,-.035,0),.125+.035*mane,.092+.014*mane),5.,.07);
 S(m,cone(p,vec3(.55,1.02,0),nm+vec3(.07,-.08,0),.12+.04*mane,.07+.04*mane),5.,.09);
 // 头
 mat3 B=headBasis(yw,pt); vec3 q=transpose(B)*(p-hl); float big=mix(1.14,1.24,fawn);
 q/=big; vec3 qa=vec3(q.x,q.y,abs(q.z));
 vec2 hm=vec2(9.,0.);
 S(hm,ell(q-vec3(.035,.025,0),vec3(.125,.105,.098)),6.,.02);
 S(hm,cone(q,vec3(.08,.012,0),vec3(.27-.06*fawn,-.055,0),.078,.047),7.,.055);
 S(hm,cone(q,vec3(.04,-.05,0),vec3(.24-.06*fawn,-.10,0),.055,.028),7.,.035);
 U(hm,ell(q-vec3(.298-.06*fawn,-.037,0),vec3(.033,.024,.040)),3.);
 U(hm,length(qa-vec3(.122,.048,.080))-(.025+.006*fawn),8.);
 S(hm,cone(qa,vec3(.085,.085,.068),vec3(.145,.072,.085),.020,.010),6.,.012);
 // 耳朵：一片扁叶子
 vec3 eb=vec3(-.025,.085,.075), ed=normalize(vec3(-.18+eA*.5,.60,.78)); float el=.23+.03*fawn;
 vec3 ea=qa-eb; float u=clamp(dot(ea,ed)/el,0.,1.); vec3 ep=ea-ed*u*el; vec3 en=normalize(vec3(.94,-.05,-.2)); float th=dot(ep,en);
 float wid=.062*sin(3.14159*(u*.82+.09)); float ed2=length(vec2(length(ep-en*th),th*3.2))-wid; ed2*=.55;
 S(hm,ed2,9.,.014);
 if(fawn<.5){ // 角
  vec3 a0=vec3(.030,.105,.045),a1=vec3(-.035,.27,.14),a2=vec3(-.075,.46,.28),a3=vec3(-.035,.66,.36),a4=vec3(.05,.83,.31);
  float an=min(min(cone(qa,a0,a1,.040,.030),cone(qa,a1,a2,.030,.025)),min(cone(qa,a2,a3,.025,.020),cone(qa,a3,a4,.020,.007))); an=min(an,length(qa-a0-vec3(-.004,.022,.006))-.047);
  an=min(an,cone(qa,mix(a0,a1,.35),vec3(.17,.20,.14),.018,.006)); an=min(an,cone(qa,vec3(.17,.20,.14),vec3(.22,.29,.15),.0065,.004));
  an=min(an,cone(qa,a1,vec3(.14,.40,.22),.017,.005));
  an=min(an,cone(qa,a2,vec3(.10,.60,.32),.016,.005));
  an=min(an,cone(qa,a3,vec3(-.16,.80,.43),.015,.004));
  U(hm,an,10.); }
 hm.x*=big; if(hm.x<m.x){ float s=smin(m.x,hm.x,.022); m=vec2(s,hm.y);} else m.x=smin(m.x,hm.x,.022);
 return m;
}
struct D{vec3 pos;vec3 f;vec3 s;float sc;float yw;float pt;float ea;float dip;float fawn;float step_;};
D stag(){vec3 f=normalize(vec3(-.93,0,-.37));return D(vec3(${DEER_X}+.62,0,${DEER_Z}+.22),f,vec3(-f.z,0,f.x),1.06,yaw,hpit,ear,neckDip,0.,0.);}
D fawnD(){vec3 f=normalize(vec3(.90,0,-.44));return D(vec3(fawnX,0,${DEER_Z}-.55),f,vec3(-f.z,0,f.x),.60,fyaw,.06,ear*.7,0.,1.,fawnStep);}
vec3 toL(D d,vec3 p){vec3 q=(p-d.pos)/d.sc;return vec3(dot(q,d.f),q.y,dot(q,d.s));}
vec2 sdD(D d,vec3 p){vec3 hl;vec3 lp=toL(d,p);vec2 m=deer(lp,d.yw,d.pt,d.ea,d.dip,d.fawn,d.step_,hl);if(m.x<.05&&(m.y==1.||m.y==5.||m.y==4.)){float a=nz(lp*vec3(5.,9.,9.))-.5;m.x-=a*(m.y==5.?.014:.005);}m.x*=d.sc;return m;}
bool sph(vec3 ro,vec3 rd,vec3 c,float r,out float a,out float b){vec3 oc=ro-c;float bb=dot(oc,rd),cc=dot(oc,oc)-r*r,h=bb*bb-cc;if(h<0.)return false;h=sqrt(h);a=max(-bb-h,0.);b=-bb+h;return b>0.;}
vec2 march(D d,vec3 ro,vec3 rd,float tmax){float a,b;vec3 c=d.pos+vec3(0,1.3*d.sc,0);if(!sph(ro,rd,c,1.75*d.sc,a,b))return vec2(1e5,0);float s=a;for(int i=0;i<130;i++){vec2 m=sdD(d,ro+rd*s);if(m.x<.0012*(1.+s*.15))return vec2(s,m.y);s+=m.x*.62;if(s>min(b,tmax))break;}return vec2(1e5,0);}
// 车灯：两盏，在车头前面低处
float beam(vec3 p){float I=0.;for(int i=0;i<2;i++){vec3 L=vec3(i==0?-.62:.62,.78,camZ+.5);vec3 v=p-L;float d=length(v);vec3 dir=normalize(vec3(i==0?-.03:.03,-.035,1.));float c=dot(v/d,dir);I+=smoothstep(.86,.995,c)*.8/(1.+d*d*.018)+smoothstep(.55,.95,c)*.16/(1.+d*d*.05);}return I;}
const vec3 WARM=vec3(1.0,.80,.56), MOON=vec3(.30,.48,.95), FOG=vec3(.012,.022,.048);
vec3 sky(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.030,.055,.115),vec3(.004,.008,.024),smoothstep(0.,.35,y));
 vec3 md=normalize(vec3(-.30,.22,1.));float m=max(dot(rd,md),0.);float cl=nz(vec3(rd.x*1.3+t*.006,rd.y*3.5,.3));c+=MOON*(pow(m,40.)*.16+pow(m,400.)*.5)*(.5+cl);c+=vec3(.012,.020,.040)*smoothstep(.45,.8,cl);return c;}
// 一层松树：在 z=Z 的平面上，返回覆盖度和颜色
vec4 pines(vec3 ro,vec3 rd,float Z,float sp,float gap,float hmin,float hmax,float seed){
 float s=(Z-ro.z)/rd.z;if(s<0.)return vec4(0);vec3 p=ro+rd*s;float x=p.x,y=p.y;vec4 res=vec4(0);
 float id=floor(x/sp);
 for(float k=-1.;k<=1.;k++){float i=id+k;float cx=(i+.5+(h1(i*7.+seed)-.5)*.8)*sp;if(abs(cx)<gap)continue;float th=mix(hmin,hmax,h1(i*13.+seed+3.));float yy=y/th;if(yy>1.02||y<-.2)continue;
  float dxs=x-cx-(nz(vec3(y*.3,i*.1,.5))-.5)*.3, dx=abs(dxs);
  float bh=th*(.095+.03*h1(i+seed+9.)); float yd=y+dx*.62+(nz(vec3(dxs*1.3,y*.9,i*.17))-.5)*bh*1.1; float ti=floor(yd/bh), f=fract(yd/bh);
  float side=dxs<0.?0.:1.; float w=th*.23*max(1.-yd/th,0.)*(.50+.70*pow(1.-f,.8))*(.70+.62*h1(ti*3.+i*11.+side*5.+seed))+.02;
  float jag=(nz(vec3(x*1.9,y*3.3,seed*.13))-.5)*th*.070+(nz(vec3(x*7.,y*9.,seed*.31))-.5)*th*.035;
  float edge=w+jag-dx;float aa=s*.0012;float a=smoothstep(-aa,aa,edge);if(yy<.07)a=max(a,step(dx,.14));if(yy>.985)a*=step(dx,.03);
  if(a>res.a){float snow=smoothstep(.50,.74,f+(nz(vec3(x*3.1,y*4.3,seed*.7))-.5)*.9)*smoothstep(.0,.10,edge)*(1.-smoothstep(.93,1.0,f));
   vec3 base=vec3(.004,.009,.016)+vec3(.001,.005,.008)*nz(vec3(x*6.,y*2.,seed));vec3 sn=vec3(.045,.078,.155)*(.55+.9*clamp(-dxs/max(w,.1)*.5+.5,0.,1.));
   vec3 c=mix(base,sn,snow);float bm=beam(vec3(x,y,Z));c+=WARM*bm*(snow*.55+.035)*exp(-(Z-camZ)*.03)*1.6;res=vec4(c,a);}}
 return res;}
void main(){
 vec2 fc=gl_FragCoord.xy; vec2 u=(fc*2.-R)/R.y; u.y-=pitch;
 vec3 ro=vec3(0,1.35,camZ), rd=normalize(vec3(u.x,u.y+.02,3.27));
 vec3 col=sky(rd); float depth=1e4;
 // 远中两层树
 float zs[4]=float[4](46.,31.,20.5,13.5);
 for(int i=0;i<2;i++){vec4 q=pines(ro,rd,zs[i],i==0?2.4:2.2,i==0?0.:2.2,i==0?3.5:3.5,i==0?9.:8.,float(i)*41.+5.);float fg=1.-exp(-(zs[i]-camZ)*(i==0?.030:.022));col=mix(col,mix(q.rgb,sky(vec3(rd.x,.02,rd.z)),fg),q.a);}
 // 地面：雪路和两道车辙
 float sg=rd.y<0.?-ro.y/rd.y:1e5;
 if(sg<90.){vec3 p=ro+rd*sg;
  float road=1.-smoothstep(2.4,3.4,abs(p.x-.1*sin(p.z*.11)));
  float rut=0.;for(int i=0;i<2;i++){float rx=(i==0?-.78:.78)+.1*sin(p.z*.11)+(nz(vec3(p.z*.13,.2,.7))-.5)*.22;rut=max(rut,1.-smoothstep(.14,.30,abs(p.x-rx)));}
  float bank=smoothstep(2.6,3.2,abs(p.x))*(1.-smoothstep(3.4,5.,abs(p.x)));
  float e=.06; float hh0=nz(vec3(p.x*.55,p.z*.55,.11))+.35*nz(vec3(p.x*2.1,p.z*2.1,.57)), hx=nz(vec3((p.x+e)*.55,p.z*.55,.11))+.35*nz(vec3((p.x+e)*2.1,p.z*2.1,.57)), hz=nz(vec3(p.x*.55,(p.z+e)*.55,.11))+.35*nz(vec3(p.x*2.1,(p.z+e)*2.1,.57));
  vec3 n=normalize(vec3(-(hx-hh0)*(1.6+2.*bank),1.*.55,-(hz-hh0)*(1.6+2.*bank)));
  float tread=smoothstep(-.2,.6,sin(p.z*17.+abs(p.x)*9.))*.5+nz(vec3(p.x*3.,p.z*1.3,.4));float alb=mix(.80,.30+.22*tread,rut*road)*(.85+.3*nz(vec3(p.x*7.,p.z*7.,.9)));
  alb*=1.+bank*.25;
  float bm=beam(p+vec3(0,.02,0));
  vec3 c=alb*(vec3(.024,.044,.105)+WARM*pow(bm,1.35)*(.20+.62*max(dot(n,normalize(vec3(0,.55,-1.))),0.)));
  float sp=step(.994,h2(floor(vec2(p.x,p.z)*55.)));c+=WARM*sp*bm*1.1*smoothstep(14.,4.,sg)*(1.-rut*road);
  // 蹄子下的接触阴影
  vec2 a=(p.xz-vec2(${DEER_X}+.62,${DEER_Z}+.22))*mat2(.93,.37,-.37,.93);c*=1.-.62*exp(-dot(a*vec2(1.25,3.2),a*vec2(1.25,3.2)));
  vec2 b=p.xz-vec2(fawnX,${DEER_Z}-.55);c*=1.-.55*exp(-dot(b*vec2(3.,5.),b*vec2(3.,5.)));
  col=mix(c,sky(vec3(rd.x,.02,rd.z)),1.-exp(-sg*.024)); depth=sg; }
 // 路边近两层树（站在地面上，盖住地面）
 for(int i=2;i<4;i++){float s=(zs[i]-ro.z)/rd.z;if(s>depth+.0&&rd.y<0.&&(ro+rd*depth).z<zs[i])continue;vec4 q=pines(ro,rd,zs[i],i==2?2.9:3.6,i==2?3.4:4.3,i==2?3.2:4.6,i==2?7.:8.5,float(i)*29.+2.);float fg=1.-exp(-(zs[i]-camZ)*.016);col=mix(col,mix(q.rgb,FOG*2.,fg),q.a);if(q.a>.5)depth=s;}
 // 鹿
 D ds[2]=D[2](stag(),fawnD()); float best=depth; int who=-1; float mat=0.;
 for(int i=0;i<2;i++){if(i==1&&fawnX<-4.7)continue;vec2 r=march(ds[i],ro,rd,best);if(r.x<best){best=r.x;who=i;mat=r.y;}}
 if(who>=0){D d=ds[who];vec3 p=ro+rd*best;vec2 k=vec2(1,-1)*.0022;
  vec3 n=normalize(k.xyy*sdD(d,p+k.xyy).x+k.yyx*sdD(d,p+k.yyx).x+k.yxy*sdD(d,p+k.yxy).x+k.xxx*sdD(d,p+k.xxx).x);
  vec3 lp=toL(d,p); vec3 hl=headPos(d.dip,d.yw); mat3 B=headBasis(d.yw,d.pt); vec3 hq=transpose(B)*(lp-hl)/mix(1.14,1.24,d.fawn);
  // 毛：顺着身子拉长的噪声，扰动法线和颜色
  vec3 fp=lp*vec3(4.,10.,10.)+vec3(float(who)*.3);
  float fur=nz(fp*.5), fur2=nz(fp*1.4+.3);
  vec3 bump=vec3(nz(fp*.9)-.5,nz(fp*.9+.37)-.5,nz(fp*.9+.71)-.5); if(mat!=10.&&mat!=8.&&mat!=3.) n=normalize(n+bump*.26);
  float ao=clamp(sdD(d,p+n*.09).x/.09,0.,1.)*.5+clamp(sdD(d,p+n*.25).x/.25,0.,1.)*.5; ao=.25+.75*ao;
  vec3 alb=vec3(.195,.105,.056); float sheen=.0; float strand=nz(vec3(lp.x*9.+lp.y*7.,lp.y*34.-lp.x*12.,lp.z*34.)*.5);
  float belly=smoothstep(.98,.72,lp.y)*step(-.55,lp.x);
  if(mat==1.||mat==2.||mat==5.){
    alb=mix(alb,vec3(.145,.080,.048),smoothstep(1.12,1.50,lp.y)*smoothstep(.30,.62,lp.x));alb=mix(alb,vec3(.34,.23,.13),belly);
    float rump=smoothstep(-.56,-.74,lp.x)*smoothstep(.82,.98,lp.y);alb=mix(alb,vec3(.66,.52,.33),rump);
    alb=mix(alb,vec3(.085,.048,.030),smoothstep(.80,.42,lp.y));alb=mix(alb,vec3(.15,.09,.052),smoothstep(.34,.12,lp.y));
    if(d.fawn>.5){vec2 g=vec2(lp.x*10.,(lp.y+abs(lp.z)*.5)*12.);vec2 gi=floor(g);vec2 gf=fract(g)-.5-(vec2(h2(gi),h2(gi+7.))-.5)*.4;float spot=smoothstep(.27,.14,length(gf))*step(.40,h2(gi+3.))*smoothstep(1.08,1.2,lp.y)*smoothstep(.42,.25,lp.x);alb=mix(alb,vec3(.66,.54,.38),spot);}}
  if(mat==3.){alb=vec3(.014,.010,.009);sheen=.35;}
  if(mat==4.)alb=vec3(.55,.44,.28);
  if(mat==6.){alb=vec3(.215,.118,.062);float ring=smoothstep(.052,.030,length(vec2(hq.x-.122,hq.y-.048)));alb=mix(alb,vec3(.55,.42,.27),ring*.75);alb*=1.-.35*smoothstep(.03,.10,hq.y)*smoothstep(.06,.0,abs(hq.z));}
  if(mat==7.){alb=vec3(.175,.100,.058);alb*=1.-.35*smoothstep(-.02,.03,hq.y);float tip=hq.x+.06*d.fawn;alb=mix(alb,vec3(.50,.40,.27),smoothstep(.215,.245,tip)*smoothstep(-.035,-.065,hq.y));alb=mix(alb,vec3(.46,.37,.26),smoothstep(-.085,-.125,hq.y));alb=mix(alb,vec3(.045,.028,.020),smoothstep(.248,.285,tip)*smoothstep(-.075,-.045,hq.y));}
  if(mat==9.){float inner=smoothstep(.1,.6,dot(n,normalize(B*vec3(1,0,0)*1.)));alb=mix(vec3(.17,.092,.05),vec3(.58,.41,.29),inner);}
  if(mat==10.){float ridge=nz(vec3(hq.x*26.,hq.y*9.,abs(hq.z)*26.));alb=mix(vec3(.10,.058,.030),vec3(.34,.24,.13),smoothstep(.3,.7,ridge));alb=mix(alb,vec3(.74,.64,.46),smoothstep(.66,.90,hq.y));sheen=.14;}
  if(mat==8.){alb=vec3(.012,.007,.004);}
  if(mat!=8.&&mat!=3.&&mat!=10.)alb*=(.80+.40*fur)*(.9+.2*fur2)*(.80+.40*smoothstep(.25,.75,strand));
  // 背上落的雪
  float dust=smoothstep(.55,.92,n.y)*smoothstep(.50,.72,nz(lp*7.+.21)+.3*nz(lp*23.))*((mat==1.||mat==10.)?1.:.3);
  alb=mix(alb,vec3(.78,.82,.9),dust*.85);
  vec3 V=-rd; vec3 Lh=normalize(vec3(-1.9,1.1,camZ+1.0)-p); float bm=max(beam(p),.30);
  vec3 c=alb*(vec3(.040,.062,.125)*(.6+.4*n.y)+WARM*bm*2.5*pow(max(dot(n,Lh)*.82+.18,0.),1.25))*ao;
  float fres=pow(1.-max(dot(n,V),0.),2.6);
  vec3 Lm=normalize(vec3(-.55,.55,.62)); vec3 Lm2=normalize(vec3(.75,.45,.45));
  c+=MOON*fres*1.15*(max(dot(n,Lm)+.35,0.)*.85+max(dot(n,Lm2)+.25,0.)*.55)*(.5+fur)*ao*(mat==8.?0.:1.);
  c+=WARM*sheen*pow(max(dot(reflect(rd,n),Lh),0.),30.)*bm;
  if(mat==8.){vec3 hf=d.f*B[0].x+vec3(0,1,0)*B[0].y+d.s*B[0].z;float face=smoothstep(.45,.93,dot(hf,V));
    c=vec3(.004)+vec3(1.)*pow(max(dot(n,normalize(V+vec3(-.25,.45,0))),0.),90.)*2.5+vec3(.75,1.0,.45)*face*face*1.7*smoothstep(.70,.98,dot(n,V));}
  col=mix(c,FOG*1.6,1.-exp(-best*.012)); depth=best; }
 // 呼出的白气
 if(breath>0.&&breath<1.){D d=stag();mat3 B=headBasis(d.yw,d.pt);vec3 m=headPos(d.dip,d.yw)+B*vec3(.34,-.07,0);vec3 mw=d.pos+(d.f*m.x+vec3(0,1,0)*m.y+d.s*m.z)*d.sc;vec3 hf=normalize(d.f*B[0].x+vec3(0,1,0)*B[0].y+d.s*B[0].z);
  float den=0.;for(int i=0;i<5;i++){float a=clamp(breath*1.4-float(i)*.09,0.,1.);if(a<=0.)continue;vec3 c=mw+(hf*.55+vec3(-.30,-.10,0))*a*(.35+.11*float(i))+vec3(0,.12*a*a,0)+vec3(sin(float(i)*2.3),cos(float(i)*4.1),0)*.05*a;float r=.035+.14*a;
   float s=dot(c-ro,rd);if(s>depth+.15)continue;float dd=length(ro+rd*s-c)/r;den+=exp(-dd*dd*1.8)*(1.-a)*(.5+1.1*nz((ro+rd*s)*2.4-vec3(0,t*.2,0)));}
  col+=vec3(.30,.33,.40)*den*.55; }
 // 车灯照出的雾
 {float acc=0.;for(int i=0;i<12;i++){float s=1.+float(i)*1.5;if(s>depth)break;acc+=beam(ro+rd*s);}col+=WARM*acc*.0021;}
 // 飘雪
 for(int i=0;i<26;i++){float fi=float(i);float dz=1.7+fi*fi*.026+fi*.22;if(dz>depth)continue;vec3 p=ro+rd*(dz/rd.z);float cs=.42+dz*.018;
  vec2 q=vec2(p.x-.22*t*(1.+h1(fi))+.12*sin(t*1.3+fi*4.+p.y*2.),p.y+t*(.55+.35*h1(fi+9.))+h1(fi+4.)*9.)/cs;vec2 id=floor(q),f=fract(q)-.5;
  if(h2(id+fi*31.)>.52)continue;vec2 j=(vec2(h2(id+fi),h2(id+fi+57.))-.5)*.7;float rr=(.010+.010*h2(id+fi+11.))/cs;float dl=length(vec2((f-j).x,(f-j).y*.8));
  float a=smoothstep(rr*1.5,rr*.2,dl)*(dz<3.?.35:dz<5.?.6:.85);float bm=beam(p);col+=(vec3(.05,.09,.18)*.5+WARM*bm*.85)*a*exp(-dz*.035);}
 o=vec4(col,1.);}`;

const BLUR = `uniform sampler2D A; uniform vec2 R,D; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R;vec3 c=vec3(0);float s=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)/32.);c+=textureLod(A,u+D*float(i)/R,0.).rgb*w;s+=w;}o=vec4(c/s,1.);}`;

// 挡风玻璃：积雪、刮过的扇形、推雪的棱、雨刮臂
const GLASS = `uniform sampler2D A,Bq,Bs; uniform vec2 R; uniform float t; uniform sampler3D N; out vec4 o;
const vec2 PIV=vec2(${PIV[0]},${PIV[1]}); const float R0=${R0}., R1=${R1}., D2R=.01745329;
float h2(vec2 p){uvec2 q=uvec2(ivec2(p)+4000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
float nz(vec3 p){return texture(N,p).r;}
float E(float x){float a=.22,v=1./(1.-a);x=clamp(x,0.,1.);return x<a?v*x*x/(2.*a):x>1.-a?1.-v*(1.-x)*(1.-x)/(2.*a):v*(x-a/2.);}
float Einv(float y){float lo=0.,hi=1.;for(int i=0;i<18;i++){float m=(lo+hi)*.5;if(E(m)<y)lo=m;else hi=m;}return lo;}
const float S1a=${S1[0]},S1b=${S1[1]},S2a=${S2[0]},S2b=${S2[1]},A0=${A0}.,A1=${A1}.,A2=${A2}.;
float bladeA(float t){ if(t<S1a-.22)return -77.; if(t<S1a){float k=(t-S1a+.22)/.22;k=k*k*(3.-2.*k);return mix(-77.,A0,k);} if(t<S2a-.2)return A0+(A1-A0)*E((t-S1a)/(S1b-S1a)); if(t<S2a){float k=(t-S2a+.2)/.2;k=k*k*(3.-2.*k);return A1+3.*k;} return A1+3.+(A2-A1-3.)*E((t-S2a)/(S2b-S2a)); }
// 这个角度最后一次被刮过是几秒。没刮过当作 3 秒前就落满了
float lastWipe(float th){float tw=-3.4; if(th>=A0&&th<=A1){float w=S1a+(S1b-S1a)*Einv((th-A0)/(A1-A0));if(t>=w)tw=w;} if(th>=A2&&th<=A1+3.){float w=S2a+(S2b-S2a)*Einv((A1+3.-th)/(A1+3.-A2));if(t>=w)tw=w;} return tw;}
// 一层雪片：每格一片，落下的时间各不相同
vec2 flakes(vec2 p,float cs,float rmin,float rmax,float dens,float age,float seed){vec2 id=floor(p/cs);float a=0.,lit=0.;
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c=id+vec2(i,j);if(h2(c+seed)>dens)continue;float L=h2(c+seed+13.)*3.0;if(age<L)continue;float grow=clamp((age-L)/.07,0.,1.);
  vec2 q=(c+.1+.8*vec2(h2(c+seed+3.),h2(c+seed+7.)))*cs;vec2 d=p-q;float r=mix(rmin,rmax,h2(c+seed+9.))*(1.35-.35*grow);
  float an=atan(d.y,d.x);r*=1.+.11*sin(an*3.+h2(c)*6.)+.07*sin(an*5.+h2(c+1.)*6.)+(nz(vec3(p/19.,.61))-.5)*.75;float l=length(d);float k=smoothstep(r,r*.45,l)*grow;
  if(k>a){a=k;lit=clamp(.55-(d.x*.4+d.y)/r*.45,0.,1.);}} return vec2(a,lit);}
void main(){
 vec2 uv=gl_FragCoord.xy/R; vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec2 v=P-PIV; float r=length(v), th=atan(v.x,-v.y)/D2R;
 float ang=bladeA(t), vel=(bladeA(t+.01)-bladeA(t-.01))/.02;
 // 在扇面里才可能被刮到，内外圈边缘带一点毛
 float jit=(nz(vec3(P/190.,.35))-.5)*7.+(nz(vec3(P/43.,.65))-.5)*4.;
 float ring=smoothstep(R0-3.,R0+3.,r+jit)*smoothstep(R1+3.,R1-3.,r+jit);
 float soft=max(.10,abs(vel)/70.)*.5, thj=th+jit/max(r,200.)*20.;
 float clr=0., tw=-3.4;
 {float w=lastWipe(clamp(thj,A0-2.,A1+3.)); float inA=smoothstep(A0-soft,A0+soft,thj)*smoothstep(A1+3.+soft,A1+3.-soft,thj);
  if(w>-3.){clr=ring*inA;tw=w;}}
 float since=t-tw; bool back=t>S2a&&tw>S2a; float age=mix(t+1.5, max(since-.45,0.)*(back?.30:.80), clr);
 vec3 sharp=textureLod(A,uv,0.).rgb, bs=textureLod(Bs,uv,0.).rgb, bl=textureLod(Bq,uv,0.).rgb;
 // 雪
 float haze=(1.-exp(-mix(t+3.4,max(since-(back?2.2:1.1),0.),clr)/(back?3.5:1.9)))*(.66+.5*nz(vec3(P/520.,.2)));
 haze=clamp(haze,0.,.95);
 vec2 f1=flakes(P,15.,4.,10.,.80,age,1.), f2=flakes(P+7.,38.,9.,23.,.50,age,101.), f3=flakes(P+19.,92.,18.,44.,.34,age,211.);
 float lum=dot(bl,vec3(.3,.55,.15));
 float hide=1.-smoothstep(2.3,3.1,t); vec3 bl2=mix(bl,vec3(lum)*vec3(.75,.92,1.25),hide*.85)*(1.-.22*hide); vec3 glow=bl2*1.05+vec3(.040,.058,.105)+vec3(1.,.82,.62)*lum*.18;
 float tex=nz(vec3(P/120.,.8))-.5, tex2=nz(vec3(P/27.,.45))-.5;
 vec3 frost=glow*(1.+tex*.55+tex2*.35);
 vec3 flk=mix(vec3(.085,.115,.195),vec3(.30,.36,.50),0.)+bl2*.75;
 vec3 col=sharp;
 col=mix(col,mix(bs,bl2,hide),smoothstep(0.,.5,haze));
 col=mix(col,frost,haze);
 col=mix(col,flk*(.55+.85*f1.y),f1.x*.62);
 col=mix(col,flk*(.55+.95*f2.y),f2.x*.80);
 col=mix(col,flk*(.60+1.0*f3.y),f3.x*.90);
 // 刮干净的地方：一道道同心的水痕和几颗水珠
 if(clr>0.){ float wet=clr*exp(-max(t-tw,0.)*.9); float sm=nz(vec3(r/23.,th/160.,.3)); float line=smoothstep(.62,.80,sm)+.5*smoothstep(.66,.80,nz(vec3(r/7.,th/90.,.7)));
   col+=vec3(.055,.075,.125)*line*wet*.75;
   vec2 cid=floor(P/54.);if(h2(cid+301.)>.82&&age<1.6){vec2 q=(cid+.2+.6*vec2(h2(cid+5.),h2(cid+8.)))*54.;vec2 d=P-q;float rr=3.+5.*h2(cid+2.);float l=length(d)/rr;
     if(l<1.){vec3 ref=textureLod(Bs,uv+vec2(-d.x,d.y)*4./R,0.).rgb*1.25+vec3(.006,.01,.02);col=mix(col,ref,smoothstep(1.,.75,l)*clr);col*=1.-.45*smoothstep(.65,1.,l);col+=vec3(.5,.55,.65)*smoothstep(.34,.0,length(d/rr-vec2(-.3,-.4)))*.5*clr;}}}
 // 刮片前面推着的雪棱
 {float dir=t<S2a-.06?1.:-1.; float prog=t<S2a-.06?E((t-S1a)/(S1b-S1a)):E((t-S2a)/(S2b-S2a));
  float arc=(th-ang)*D2R*r*dir; float wd=(9.+40.*prog)*(.55+.9*nz(vec3(r/85.,prog*.7,.15)))*smoothstep(R0+110.,R0+370.,r)*(.55+.45*smoothstep(R0,R1,r));
  float lump=(nz(vec3(r/22.,arc/22.+prog*2.,.5))-.5)*22.+(nz(vec3(r/8.,arc/8.,.9))-.5)*8.;
  float ra=smoothstep(R0+120.,R0+150.,r)*smoothstep(R1+10.,R1-12.,r);
  float rd_=smoothstep(wd+3.,wd-6.,arc+lump)*smoothstep(-2.,8.,arc)*ra*step(S1a-.05,t);
  float sh=clamp(1.-arc/max(wd,1.),0.,1.);
  vec3 ridge=(vec3(.19,.24,.36)+bl*.8)*(.62+.8*nz(vec3(P/19.,.27)))*(1.25-.6*sh);
  col*=1.-.45*smoothstep(wd+26.,wd,arc+lump)*smoothstep(wd-4.,wd+4.,arc+lump)*ra*step(S1a,t);
  col=mix(col,ridge,rd_);
  // 第一趟推到头的那一道雪，回程时留在原地
  if(t>S2a){float a2=(th-(A1+3.))*D2R*r;float w2=44.*(.55+.9*nz(vec3(r/85.,.7,.15)));float k=smoothstep(w2+3.,w2-6.,a2+lump)*smoothstep(-2.,8.,a2)*ra;col=mix(col,(vec3(.17,.215,.32)+bl*.8)*(.7+.7*nz(vec3(P/19.,.27))),k*.95);} }
 // 雨刮臂和刮片（快门内取 14 个时刻平均，拖出残影）
 {vec4 acc=vec4(0);for(int i=0;i<14;i++){float ti=t+((float(i)+.5)/14.-.5)/48.;float a=bladeA(ti)*D2R;float dir=ti<S2a-.06?1.:-1.;
   vec2 ax=vec2(sin(a),-cos(a)), nx=vec2(cos(a),sin(a)); float s=dot(v,ax), w=dot(v,nx);
   float al=0.;vec3 c=vec3(0);
   // 投在玻璃上的影子
   float shd=smoothstep(16.,4.,abs(w+dir*15.))*step(R0+200.,s)*step(s,R1+4.);al=shd*.35;
   // 胶条
   float bw=7.5;float k=smoothstep(bw+1.,bw-1.,abs(w))*smoothstep(R0+190.,R0+196.,s)*smoothstep(R1+8.,R1+3.,s);
   if(k>0.){vec3 bc=vec3(.0028,.0033,.0045)+vec3(.20,.27,.45)*smoothstep(2.5,.5,abs(w-dir*4.5))*.55;c=mix(c,bc,k);al=max(al,k);}
   // 刮片骨架
   float fr=smoothstep(4.6,3.2,abs(w+dir*10.))*step(R0+290.,s)*step(s,R1-110.);
   float cl=0.;for(int j=0;j<5;j++){float sj=R0+320.+float(j)*135.;cl=max(cl,smoothstep(1.2,-1.2,max(abs(s-sj)-6.,abs(w+dir*5.)-10.)));}
   fr=max(fr,cl);if(fr>0.){c=mix(c,vec3(.010,.012,.017)+vec3(.55,.45,.34)*smoothstep(1.8,0.,abs(w+dir*11.5))*.20,fr);al=max(al,fr);}
   // 主臂：从轴心斜着伸到刮片中段
   float u_=clamp(s/(R0+590.),0.,1.);float off=-dir*(30.*sin(u_*3.14159)+10.*u_);float aw=mix(17.,8.,u_);
   float am=smoothstep(aw+1.2,aw-1.2,abs(w-off))*smoothstep(-16.,-6.,s)*smoothstep(R0+598.,R0+586.,s);
   if(am>0.){vec3 mc=vec3(.012,.014,.019)+vec3(.30,.34,.46)*smoothstep(4.,0.,abs(w-off-aw*.45))*.35;c=mix(c,mc,am);al=max(al,am);}
   float hub=smoothstep(31.,29.,length(v));if(hub>0.){c=mix(c,vec3(.016,.018,.024)+vec3(.35,.38,.5)*smoothstep(8.,0.,length(v-vec2(-8,-10))) *.25,hub);al=max(al,hub);}
   acc+=vec4(c*al,al);}
  acc/=14.; col=col*(1.-acc.a)+acc.rgb; }
 o=vec4(col,1.);}`;

let G, P, buf, N3;
const world = (t) => {
  // 车在雪里慢慢开，2.05 秒踩刹车，0.55 秒停住
  const stop = 1.6, v = 2.0, tb = 2.05, Tb = 0.55, a = Math.max(0, t - tb);
  const camZ = t < tb ? stop - v * Tb / 2 - v * (tb - t) : a < Tb ? stop - v * Tb / 2 + v * a - v * a * a / (2 * Tb) : stop;
  const pitch = t < tb ? 0 : 0.040 * Math.exp(-(t - tb) * 3.2) * Math.sin((t - tb) * 7.5);
  return {
    camZ, pitch,
    // 头：先看着前面，刹车后猛地转过来对着镜头；最后低头去看小鹿
    yaw: keys(t, [[0, 0.02], [1.95, 0.05], [2.55, 0.80, ease.move], [5.70, 0.74], [6.55, 0.30, ease.move]]),
    hpit: keys(t, [[0, -0.12], [1.95, -0.14], [2.5, -0.10, ease.arrive], [5.70, -0.13], [6.60, -0.55, ease.move]]),
    neckDip: keys(t, [[0, 0.12], [1.9, 0.14], [2.4, 0, ease.arrive], [5.70, 0], [6.65, 0.95, ease.move]]),
    ear: keys(t, [[0, -0.25], [2.1, -0.25], [2.3, 0.18, ease.arrive], [2.5, 0, ease.glide], [3.55, 0], [3.66, -0.45], [3.82, 0.05, ease.arrive], [5.55, 0], [5.66, 0.25], [5.84, 0, ease.arrive]]),
    breath: (t - 2.95) / 1.25,
    fawnX: keys(t, [[0, -5.2], [2.9, -5.2], [4.35, -1.22, ease.arrive]]),
    fawnStep: t < 2.9 || t > 4.35 ? 0 : (1 - (1 - seg(t, 2.9, 4.35)) ** 2) * 3,
    fyaw: keys(t, [[0, 0.1], [4.6, 0.1], [5.15, -1.05, ease.move], [6.05, -1.0], [6.6, -0.05, ease.move]]),
  };
};

// 车里：仪表台、方向盘、立柱、后视镜和挂坠
function car(x, t) {
  const bounce = t < 2.05 ? 0 : 9 * Math.exp(-(t - 2.05) * 4) * Math.sin((t - 2.05) * 9);
  x.save(); x.translate(0, bounce * 0.5);
  const grad = (a, b, c, d, stops) => { const g = x.createLinearGradient(a, b, c, d); stops.forEach(([p, k]) => g.addColorStop(p, k)); return g; };
  // 仪表台
  x.beginPath(); x.moveTo(-20, 955); x.bezierCurveTo(260, 935, 520, 990, 720, 1036); x.bezierCurveTo(850, 1056, 1070, 1056, 1220, 1040); x.bezierCurveTo(1450, 1012, 1700, 985, 1940, 968); x.lineTo(1940, 1110); x.lineTo(-20, 1110); x.closePath();
  x.fillStyle = grad(0, 950, 0, 1090, [[0, '#0d1119'], [0.25, '#080a0f'], [1, '#030305']]); x.fill();
  x.strokeStyle = 'rgba(120,150,215,.30)'; x.lineWidth = 2.5; x.stroke();
  // 中控一点暖光
  x.save(); x.shadowColor = '#ff9a3c'; x.shadowBlur = 16; x.fillStyle = '#ffac52';
  for (let i = 0; i < 4; i++) { x.globalAlpha = 0.75; x.fillRect(1340 + i * 46, 1062, 22, 4); } x.restore();
  // 仪表
  const cx = 395, cy = 1085;
  x.save(); x.beginPath(); x.ellipse(cx, cy, 178, 106, 0, Math.PI, 2 * Math.PI); x.fillStyle = '#05060a'; x.fill();
  const gg = x.createRadialGradient(cx, cy, 10, cx, cy, 170); gg.addColorStop(0, 'rgba(255,150,60,.20)'); gg.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = gg; x.fill();
  x.strokeStyle = '#ffb05a'; x.shadowColor = '#ff8a2a'; x.shadowBlur = 8;
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + i * 0.07); x.lineWidth = i % 3 ? 2 : 4; x.beginPath(); x.moveTo(cx + Math.cos(a) * 128, cy + Math.sin(a) * 80); x.lineTo(cx + Math.cos(a) * (i % 3 ? 142 : 150), cy + Math.sin(a) * (i % 3 ? 89 : 94)); x.stroke(); }
  const sp = keys(t, [[0, 0.42], [2.05, 0.42], [2.62, 0.02, ease.move]]), na = Math.PI * (1.08 + sp * 0.84);
  x.strokeStyle = '#ff5a2a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy - 6); x.lineTo(cx + Math.cos(na) * 126, cy + Math.sin(na) * 79); x.stroke(); x.restore();
  // 方向盘
  x.lineCap = 'round';
  const rim = () => { x.beginPath(); x.ellipse(395, 1310, 395, 335, -0.02, Math.PI * 1.13, Math.PI * 1.87); };
  rim(); x.strokeStyle = '#06070b'; x.lineWidth = 46; x.stroke();
  x.save(); x.translate(0, -13); rim(); x.strokeStyle = 'rgba(105,135,200,.22)'; x.lineWidth = 7; x.stroke(); x.restore();
  x.save(); x.translate(0, 17); rim(); x.strokeStyle = 'rgba(255,150,60,.28)'; x.lineWidth = 3; x.stroke(); x.restore();
  // A 柱和车顶
  for (const [pts, ex] of [[[[-20, -20], [150, -20], [18, 960], [-20, 1000]], 1], [[[1940, -20], [1812, -20], [1912, 970], [1940, 1000]], -1]]) {
    x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.fillStyle = '#04050a'; x.fill();
    x.beginPath(); x.moveTo(...pts[1]); x.lineTo(...pts[2]); x.strokeStyle = 'rgba(110,145,220,.25)'; x.lineWidth = 3; x.stroke();
  }
  x.beginPath(); x.moveTo(-20, -20); x.lineTo(1940, -20); x.lineTo(1940, 16); x.bezierCurveTo(1300, 40, 620, 40, -20, 24); x.closePath(); x.fillStyle = '#04050a'; x.fill();
  // 后视镜
  x.fillStyle = '#05060b'; x.fillRect(1308, 0, 22, 52);
  x.beginPath(); x.roundRect(1190, 42, 262, 92, 30); x.fillStyle = '#07090e'; x.fill(); x.strokeStyle = 'rgba(125,160,230,.28)'; x.lineWidth = 2; x.stroke();
  x.beginPath(); x.roundRect(1204, 54, 234, 68, 22); x.fillStyle = grad(1204, 54, 1438, 122, [[0, '#121a2c'], [0.55, '#070a13'], [1, '#1a1210']]); x.fill();
  // 挂坠：刹车时往前荡
  const a = t - 2.12, sw = 0.035 * Math.sin(t * 2.6) + (a > 0 ? 0.42 * Math.exp(-a * 1.25) * Math.sin(a * 6.2) : 0);
  x.save(); x.translate(1262, 132); x.rotate(sw); x.strokeStyle = '#2a1f1a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 92); x.stroke();
  const bead = (y, r) => { const g = x.createRadialGradient(-r * 0.4, y - r * 0.4, 1, 0, y, r); g.addColorStop(0, '#c4713a'); g.addColorStop(0.5, '#5a2a18'); g.addColorStop(1, '#180a08'); x.fillStyle = g; x.beginPath(); x.arc(0, y, r, 0, 7); x.fill(); };
  bead(66, 9); bead(106, 22);
  x.translate(0, 126); x.rotate(sw * 0.7); x.strokeStyle = '#7a2a20'; x.lineWidth = 3; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(i * 1.5, 0); x.quadraticCurveTo(i * 3, 24, i * 4.2 + sw * -30, 50 - Math.abs(i) * 2); x.stroke(); }
  x.restore(); x.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '雨刮', from: 0, to: DUR, what: '雪糊住玻璃，雨刮扫开一扇，鹿站在路中间；回程扫出小鹿', hero: '鹿和扇形干净玻璃', cam: '车里定机位，刹车时点头', why: '扇形是雨刮自己扫出来的' }],
  events: [{ t: 0.85, what: '雨刮起扫' }, { t: 1.5, what: '露出鹿头' }, { t: 1.75, what: '刹车' }, { t: 2.25, what: '鹿回头看' }, { t: 4.05, what: '回扫' }, { t: 5.0, what: '露出小鹿' }, { t: 5.9, what: '公鹿低头看小鹿' }],
  async load() {
    G = gl(W, H); N3 = G.noise3(NOISE, 128);
    P = { world: G.program(WORLD), blur: G.program(BLUR), glass: G.program(GLASS) };
    buf = { world: G.target(W * 1.5, H * 1.5), q: G.target(W / 4, H / 4), q2: G.target(W / 4, H / 4), s: G.target(W / 2, H / 2), s2: G.target(W / 2, H / 2), out: G.target() };
  },
  draw(ctx, time) {
    const t = time + LEAD, w = world(t);
    G.pass(P.world, buf.world, { N: N3, t, ...w });
    G.pass(P.blur, buf.s2, { A: buf.world, D: [1.4, 0] }); G.pass(P.blur, buf.s, { A: buf.s2, D: [0, 1.4] });
    G.pass(P.blur, buf.q2, { A: buf.s, D: [2.2, 0] }); G.pass(P.blur, buf.q, { A: buf.q2, D: [0, 2.2] });
    G.pass(P.glass, buf.out, { A: buf.world, Bs: buf.s, Bq: buf.q, N: N3, t });
    G.finish(buf.out, { t, exposure: 1.25, bloom: 0.22, cut: 0.9, vignette: 0.55, grain: 0.018 });
    ctx.drawImage(G.canvas, 0, 0);
    car(ctx, t);
  },
};
