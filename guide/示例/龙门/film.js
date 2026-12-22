// 示例：云海、群山、龙门，一条巨鲤跃过。全部着色器手写，没有模型文件、没有图片。
import { gl, NOISE } from '/kit/gl.js';
import { seg, ease, keys } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 9;

const COMMON = `
uniform vec2 R; uniform float T; uniform sampler3D N; uniform vec3 cP,cX,cY,cZ; uniform float foc;
uniform vec3 kP,kF,kU,kR; uniform float kOn,kBend,kPh,glow; uniform vec4 pl0,pl1; uniform float jit; uniform sampler2D TX;
out vec4 o;
const vec3 S=normalize(vec3(.62,.17,.78)); const vec3 SC=vec3(1.,.60,.30)*9.;
const vec2 gC=vec2(20.,520.); const float gA=.92, KL=185.;
float h1(vec2 p){uvec2 q=uvec2(ivec2(p));q=q*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;return float(n)/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);i+=4000.;return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}

// ---------- 山：脊状噪声叠加，中间留出一条通道给门和鱼 ----------
float hill(vec2 p,int oct){
  vec2 q=p*.0026; float a=1.,s=0.,pr=1.; for(int i=0;i<oct;i++){float v=1.-abs(vn(q)*2.-1.);v*=v*(1.35-.35*v);s+=v*a*pr;pr=clamp(v*1.6,0.,1.);a*=.5;q=mat2(1.6,1.2,-1.2,1.6)*q+3.7;}
  vec2 c=p-vec2(40.,450.); c=vec2(dot(c,vec2(.795,.606))*.52,dot(c,vec2(.606,-.795))*.80); float open=smoothstep(215.,640.,length(c));
  float far=smoothstep(500.,2200.,p.y);
  return s*mix(205.,330.,far)*open-125.-85.*far-60.*smoothstep(700.,1500.,length(p-vec2(20.,520.)));
}

// ---------- 龙门：三间四柱三楼的石牌坊 ----------
float roof(vec3 p,float x0,float x1,float dep,float lift,out float rg){ // 檐角起翘，瓦垄顺坡
  float c=(x0+x1)*.5,X=(x1-x0)*.5; float x=p.x-c, u=abs(x)/X; if(x0>1.) u=max((x)/X,0.); float up=lift*pow(clamp(u,0.,1.15),4.);
  float az=abs(p.z); float y=p.y-up*(.4+.6*az/dep); float slope=y+az*.50-.0035*az*az-dep*.36; float tile=.9*abs(cos(p.x*.95));
  float r=max(max(slope-2.2-tile,-(slope+2.6)),max(abs(x)-X-.10*az,az-dep)); r=max(r,-(p.y+3.));
  rg=max(length(vec2(p.y-up*.4-dep*.36-4.5,p.z))-3.4,abs(x)-X*.96); 
  vec3 b=vec3(abs(x)-X*.95,p.y-up*.4-dep*.36-9.,p.z); if(x0>1.) b.x=x-X*.95; rg=min(rg,max(length(b.xy-vec2(0.,1.))-6.5,abs(b.z)-2.6)); rg=min(rg,max(length(b.xy-vec2(2.5,8.))-3.6,abs(b.z)-2.));
  return r*.66; }
vec2 gate(vec3 p){
  p.xz-=gC; p.xz=rot(gA)*p.xz; vec3 a=vec3(abs(p.x),p.yz); vec3 f=vec3(a.x,p.y,abs(p.z));
  float b=max(a.x-205.,max(p.y-365.,f.z-46.)); if(b>25.) return vec2(b,2.);
  float m=2.,d=1e5,g=1e5;
  for(int i=0;i<2;i++){ float x=i==0?66.:152., top=i==0?300.:214.; vec3 q=a-vec3(x,top*.5-45.,0.);
    d=min(d,box(q,vec3(9.5,top*.5+45.,9.5),2.5)); d=min(d,box(a-vec3(x,-6.,0.),vec3(15.,22.,30.),2.)); 
    vec3 c=f-vec3(x,30.,19.); d=min(d,max(length(c.yz)-14.,abs(c.x)-5.5)); g=min(g,max(abs(length(c.yz)-9.)-1.,abs(c.x)-6.2)); }
  // 枋和花板
  d=min(d,box(vec3(a.x,p.y-196.,p.z),vec3(64.,9.,7.5),1.2)); d=min(d,box(vec3(a.x,p.y-276.,p.z),vec3(64.,7.,7.5),1.2)); d=min(d,box(vec3(a.x,p.y-236.,p.z),vec3(64.,33.,3.5),.5));
  d=min(d,box(vec3(a.x-109.,p.y-138.,p.z),vec3(44.,8.,6.5),1.2)); d=min(d,box(vec3(a.x-109.,p.y-190.,p.z),vec3(44.,6.,6.5),1.2)); d=min(d,box(vec3(a.x-109.,p.y-164.,p.z),vec3(44.,20.,3.),.5));
  // 花板上的浮雕：一圈圈回纹
  { vec2 q=vec2(a.x-109.,p.y-164.); q=abs(mod(q+11.,22.)-11.); float w=max(q.x,q.y); g=min(g,max(max(abs(w-7.)-1.,f.z-4.2),max(abs(a.x-109.)-33.,abs(p.y-164.)-11.))); }
  // 斗拱
  for(int i=0;i<2;i++){ float y=i==0?290.:203., X0=i==0?0.:70., n=i==0?8.:10.; float cx=clamp(floor((a.x-X0)/9.),0.,n-1.); vec3 q=vec3(a.x-X0-(cx+.5)*9.,p.y-y,p.z);
    d=min(d,box(q,vec3(2.2,6.,11.),.5)); d=min(d,box(q-vec3(0,4.5,0),vec3(3.6,2.2,18.),.5)); }
  float r1,r2; d=min(d,roof(vec3(p.x,p.y-300.,p.z),-92.,92.,38.,19.,r1)); d=min(d,roof(vec3(a.x,p.y-212.,p.z),66.,188.,32.,18.,r2)); g=min(g,min(r1,r2));
  float br=box(vec3(a.x,p.y-196.,f.z-7.6),vec3(56.,1.2,.6),.3); br=min(br,box(vec3(a.x-109.,p.y-138.,f.z-6.6),vec3(38.,1.1,.6),.3)); g=min(g,br);
  if(g<d){d=g;m=3.;}
  float pan=box(vec3(a.x,p.y-237.,f.z-6.),vec3(43.,24.,3.),1.); float fr=max(pan-1.8,-box(vec3(a.x,p.y-237.,f.z-6.),vec3(40.,21.,20.),.5)); if(pan<d){d=pan;m=3.4;} if(fr<d){d=fr;m=3.;}
  return vec2(d,m);
}

// ---------- 鲤：几条截面曲线撑出身体，尾巴越远摆得越大 ----------
vec3 kloc(vec3 p){p-=kP;return vec3(dot(p,kR),dot(p,kU),dot(p,kF));}
vec3 kbend(vec3 q,out float u){ u=q.z/KL+.5; float a=1.-clamp(u,-.35,1.); q.x-=KL*(.012+.085*a*a)*sin(kPh-a*3.6); q.y+=kBend*q.z*q.z; return q; }
vec2 prof(float u){ float c=clamp(u,0.,1.); float h=c<.64?mix(.036,.134,smoothstep(-.05,.64,c)):.134*pow(max(1.-pow((c-.64)/.36,2.2),0.),.62);
  float w=c<.64?mix(.013,.092,smoothstep(-.02,.66,c)):.092*pow(max(1.-pow((c-.64)/.36,2.6),0.),.55); return vec2(w,h)*KL; }
vec2 koi(vec3 p){
  vec3 q0=kloc(p); float bd=length(q0*vec3(1.,1.,.62))-KL*.52; if(bd>12.) return vec2(bd,4.);
  float u; vec3 q=kbend(q0,u); vec2 e=max(prof(u),vec2(.35)); q.y-=e.y*.06;
  vec2 k=q.xy/e; float k0=length(k),k1=length(k/e); float d=k0*(k0-1.)/max(k1,1e-3); d=max(d,-min(e.x,e.y)); float ex=max(max(-u,u-1.),0.)*KL; d=ex>0.?length(vec2(max(d,0.),ex)):d;
  d*=.62; float m=4.;
  // 眼
  vec3 ey=vec3(abs(q.x)-e.x*.90,q.y-e.y*.22,q.z-(.865-.5)*KL); float de=length(ey)-.0135*KL; if(de<d){d=de;m=6.;}
  // 尾鳍
  float a=clamp((.07-u)/.40,0.,1.05); float sp=mix(.034,.235,pow(a,.82))*KL; float cut=max(a-.42,0.)*.34*KL; float edge=max(abs(q.y)-sp,max(cut-abs(q.y)+0.,max((u-.07)*KL,(-.33+.10*(1.-abs(q.y)/max(sp,1.))-u)*KL)));
  float rip=sin(abs(q.y)*.42/(.35+a)+a*2.)*.35*a; float ft=max(edge*.7,abs(q.x-rip-sin(kPh*1.-a*2.6+q.y*.03)*2.2*a)-mix(1.6,.28,a)); if(ft<d){d=ft*.75;m=5.;}
  // 背鳍
  float fu=(u-.30)/.36; if(fu>-.1&&fu<1.1){ float hh=.105*KL*smoothstep(1.02,.80,fu)*mix(.42,1.,smoothstep(0.,.75,fu)); float df=max(max(-fu,fu-1.)*.36*KL,max(q.y-e.y-hh+1.2*abs(sin(fu*22.)),-q.y)); df=max(df*.7,abs(q.x-sin(kPh-fu*2.)*.012*KL*clamp((q.y-e.y)/hh,0.,1.))-.42); if(df<d){d=df*.8;m=5.;} }
  // 胸鳍、腹鳍
  for(int i=0;i<2;i++){ float at=i==0?.735:.44, L=i==0?.20:.12; vec3 f=vec3(abs(q.x)-prof(at).x*.78,q.y+prof(at).y*.52,q.z-(at-.5)*KL); f.xy=rot(i==0?-.42-.26*sin(kPh*.9):-.85)*f.xy; f.xz=rot(-.62)*f.xz; float s=f.x/(L*KL); float ch=L*KL*.34*sqrt(max(s*(1.12-s)*2.6,0.0))*(.55+.6*s);
    float dd=max(max(-s,s-1.)*L*KL,abs(f.z)-ch); dd=max(dd*.7,abs(f.y-1.2*sin(s*3.))-.40); if(dd<d){d=dd*.8;m=5.;} }
  // 须
  for(int i=0;i<2;i++){ vec3 b=vec3(abs(q.x)-(i==0?.030:.020)*KL,q.y+(i==0?.030:.040)*KL,q.z-.462*KL); float l=i==0?.13:.075; float s=clamp(-b.z/(l*KL)+.0,0.,1.); vec3 c=vec3(.030*s,-.045*s*s+.012*sin(kPh+s*4.),-s*l)*KL; float dd=length(b-c)-mix(.8,.25,s); if(dd<d){d=dd*.8;m=4.;} }
  return vec2(d,m);
}
vec2 obj(vec3 p){ vec2 g=gate(p); if(kOn>.5){vec2 k=koi(p); if(k.x<g.x) g=k;} return g; }

// ---------- 天空 ----------
vec3 sky(vec3 d){ float y=max(d.y,0.),s=max(dot(d,S),0.); vec3 c=mix(vec3(1.0,.50,.27),vec3(.56,.36,.42),smoothstep(0.,.20,y)); c=mix(c,vec3(.13,.17,.36),smoothstep(.10,.62,y)); c*=.62;
  c+=vec3(1.,.55,.22)*(.55*pow(s,7.)+.9*pow(s,48.)); return c; }
vec3 skyFull(vec3 d){ vec3 c=sky(d); float s=max(dot(d,S),0.); c+=vec3(1.,.82,.55)*(smoothstep(.99955,.99985,s)*40.+3.*pow(s,900.));
  if(d.y>.015){ vec2 q=d.xz/(d.y+.10)*.10+vec2(T*.0016,0.); float a=textureLod(N,vec3(q*vec2(.55,1.6),.3),0.).r*.62+textureLod(N,vec3(q*vec2(1.5,4.2)+.4,.7),0.).r*.38; float k=smoothstep(.49,.70,a)*smoothstep(.015,.16,d.y)*(1.-.55*smoothstep(.4,.8,d.y)); c=mix(c,mix(vec3(.60,.34,.36),vec3(1.5,.86,.52),pow(s,2.5)),k*.62); }
  return c; }

// ---------- 云海 ----------
float plume(vec3 p,vec4 pl){ if(pl.w<=0.) return 0.; vec3 q=p-pl.xyz; float a=pl.w; if(length(q.xz)>210.) return 0.;
  vec3 n=textureLod(N,vec3(q.xz*.0065,q.y*.0040-a*.10).xzy,0.).rgb; vec3 n2=textureLod(N,q*.016-vec3(0.,a*.16,0.),0.).rgb; q.xz*=1.+(n.r-.5)*1.5; float r=length(q.xz)+(n2.g-.4)*22.;
  float R0=20.+70.*sqrt(a), ht=(118.*sqrt(a)*exp(-a*.80)+10.*exp(-a*.4))*(.35+1.25*n.g); float ring=exp(-pow((r-R0*.62)/(16.+22.*a),2.)), core=exp(-pow(r/(18.+22.*a),2.))*exp(-a*1.5);
  float top=ht*(ring+core*1.1); return clamp((top-q.y)/(20.+20.*a),0.,1.)*smoothstep(3.,14.,top)*exp(-a*.38); }
float dens(vec3 p,bool fine){
  float y=p.y; float pu=plume(p,pl0)+plume(p,pl1); if(y>46.&&pu<=0.) return 0.;
  vec3 w=vec3(T*2.4,0.,T*.7);
  float big=textureLod(N,vec3((p.xz+w.xz)*.00085,.21),0.).r; float mid=textureLod(N,(p+w)*vec3(.0040,.0052,.0040),0.).g;
  float top=(big-.5)*92.+(mid-.38)*62.+3.; float d=(top-y)/24.; d=max(d,pu*1.15-.05); if(d<=0.) return 0.;
  float e=textureLod(N,(p+w*1.4)*.0125,0.).g; d-=(1.-e)*.60*clamp(1.4-d,0.,1.);
  if(fine){ float f=textureLod(N,(p+w*2.)*.047,0.).b; d-=(1.-f)*.36*clamp(1.25-d,0.,1.); }
  return clamp(d*1.5,0.,1.);
}
float hg(float c,float g){float q=g*g;return (1.-q)/pow(1.+q-2.*g*c,1.5)*.0796;}
float objSh(vec3 p,float far){ float t=6.,r=1.; for(int i=0;i<22;i++){ float d=obj(p+S*t).x; r=min(r,d*7./t+.0); if(r<.01||t>far) break; t+=clamp(d,5.,46.); } return clamp(r,0.,1.); }
vec3 haze(vec3 c,vec3 d,float t){ float f=1.-exp(-pow(t*.00066,1.5)); float s=max(dot(d,S),0.); vec3 a=mix(vec3(.50,.34,.40),vec3(1.05,.62,.36),pow(s,2.2)); return mix(c,a,f); }
`;

const SCENE = COMMON + `
vec3 nObj(vec3 p,float e){vec2 h=vec2(1,-1)*e;return normalize(h.xyy*obj(p+h.xyy).x+h.yyx*obj(p+h.yyx).x+h.yxy*obj(p+h.yxy).x+h.xxx*obj(p+h.xxx).x);}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<6;i++){float h=float(i)*3.;s+=(h-obj(p+n*h).x)*k;k*=.6;}return clamp(1.-.055*s,0.,1.);}
void main(){
  vec2 uv=((gl_FragCoord.xy+vec2(fract(jit*7.13),fract(jit*13.71))-.5)*2.-R)/R.y; vec3 rd=normalize(cX*uv.x+cY*uv.y+cZ*foc), ro=cP; float J=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+jit);
  // 物体
  float tO=1e5,m=0.,t=4.; for(int i=0;i<190;i++){ vec2 h=obj(ro+rd*t); if(h.x<.0009*t){tO=t;m=h.y;break;} t+=h.x*.9; if(t>1300.) break; }
  // 山
  float tM=1e5; t=60.; float pt=t; for(int i=0;i<300;i++){ vec3 p=ro+rd*t; float h=p.y-hill(p.xz,6); if(h<.0012*t){ float a=pt,b=t; for(int j=0;j<6;j++){float c=(a+b)*.5; vec3 q=ro+rd*c; if(q.y<hill(q.xz,6)) b=c; else a=c;} tM=b; break; } pt=t; t+=max(h*.26,.0028*t); if(t>5200.||(p.y>420.&&rd.y>0.)) break; }
  float tH=min(tO,tM); vec3 col;
  vec3 up=vec3(.30,.33,.52)*1.05, bounce=vec3(1.,.58,.40)*.62;
  if(tH>9e4) col=mix(skyFull(rd),haze(vec3(0),rd,6000.),smoothstep(.035,-.02,rd.y));
  else if(tM<tO){ vec3 p=ro+rd*tM; float e=.0016*tM+.5; vec3 n=normalize(vec3(hill(p.xz-vec2(e,0),8)-hill(p.xz+vec2(e,0),8),2.*e,hill(p.xz-vec2(0,e),8)-hill(p.xz+vec2(0,e),8)));
    float df=max(dot(n,S),0.); float sh=1.; float q=14.; for(int i=0;i<18;i++){ vec3 s=p+S*q; float h=s.y-hill(s.xz,4); sh=min(sh,h*9./q); q+=clamp(h,12.,70.); if(sh<0.) break; } sh=clamp(sh,0.,1.);
    float st=textureLod(N,p*vec3(.006,.014,.006),0.).g*.6+textureLod(N,p*.05,0.).g*.4; vec3 al=mix(vec3(.13,.105,.115),vec3(.20,.155,.15),st); al=mix(al,vec3(.62,.62,.70),smoothstep(.60,.82,n.y+.16*vn(p.xz*.07)-.08)*smoothstep(40.,150.,p.y));
    float rim=pow(1.-max(dot(n,-rd),0.),4.)*max(dot(rd,S),0.); col=al*(SC*df*sh*.42+up*(.5+.5*n.y)+bounce*(.5-.5*n.y)*.6)+SC*.05*rim*sh; }
  else { vec3 p=ro+rd*tO,n=nObj(p,.0006*tO+.05); vec3 al; float sp=0.,gl=30.,tr=0.; vec3 em=vec3(0);
    if(m<2.5){ vec3 g=p; g.xz-=gC; g.xz=rot(gA)*g.xz; float a=textureLod(N,g*.021,0.).r,b=textureLod(N,g*.11,0.).g; al=mix(vec3(.20,.165,.15),vec3(.42,.35,.30),a)*(.55+.7*b); al*=mix(.55,1.,smoothstep(-10.,80.,p.y)); sp=.12; vec3 bn=vec3(textureLod(N,g*.09+.3,0.).g,textureLod(N,g*.09+.6,0.).g,textureLod(N,g*.09,0.).g)-.5; n=normalize(n+bn*.30);
      em=vec3(1.,.55,.16)*glow*pow(b,3.)*.9*smoothstep(.62,.75,textureLod(N,g*vec3(.06,.012,.06),0.).g); }
    else if(m>3.3&&m<3.5){ vec3 g=p; g.xz-=gC; g.xz=rot(gA)*g.xz; vec2 tu=vec2(g.x*(g.z>0.?-1.:1.)/80.+.5,.5-(g.y-237.)/42.); float tx=(abs(tu.x-.5)<.5&&abs(tu.y-.5)<.5)?textureLod(TX,tu,0.).r:0.; al=mix(vec3(.020,.030,.060),vec3(.95,.62,.22),tx); sp=mix(.35,1.5,tx); gl=30.; em=vec3(1.,.55,.16)*glow*tx*1.7+vec3(1.,.42,.1)*glow*.02; }
    else if(m<3.5){ al=vec3(.95,.60,.20); sp=1.6; gl=26.; em=vec3(1.,.42,.09)*glow*.75; }
    else { vec3 q=kloc(p); float u; q=kbend(q,u); vec2 e2=prof(u);
      if(m<4.5){ float v=atan(q.x/max(e2.x,.4),q.y/max(e2.y,.4)); // 0 是背，±π 是肚子
        float pat=textureLod(N,vec3(u*.62+.13,abs(v)*.055+.2,.62),0.).r+.10*textureLod(N,vec3(u*2.1,v*.16,.3),0.).g; float red=smoothstep(.535,.575,pat+.10*cos(v))*smoothstep(-.35,.25,cos(v)); red=max(red,smoothstep(.90,.96,u)*.6*smoothstep(0.,.5,cos(v)));
        al=mix(vec3(.92,.84,.76),vec3(.86,.115,.030),red);
        float hd=smoothstep(.775,.745,u+.03*cos(v*1.2)); vec2 g=vec2(-u*40.,v*6.4); float ed=0.,sh0=0.; vec2 bn=vec2(0); float best=1e3; for(int k=0;k<3;k++){ float row=floor(g.x)-float(k)+1.; vec2 c=vec2(g.x-row,fract(g.y+mod(row,2.)*.5)-.5); float r=length(c*vec2(.80,1.18)); if(r<.78&&c.x>-.2){ best=r; bn=c; break; } } ed=smoothstep(.50,.76,best)*step(best,.8); float fs=hd*smoothstep(-.95,-.1,cos(v)); al*=1.-.50*ed*fs; al*=1.+.16*(1.-ed)*fs; n=normalize(n+fs*(-kF*(bn.x-.2)*.55+normalize(cross(kF,n))*bn.y*.50));
        float gill=smoothstep(.0075,.0,abs(u-.775+.035*cos(v*1.2)))*smoothstep(2.7,2.0,abs(v))*smoothstep(.5,.9,abs(v)); al*=1.-.72*gill; float mo=smoothstep(.006,.0,abs(q.y+.018*KL+(1.-u)*.12*KL)/KL-.001)*smoothstep(.945,.962,u); al*=1.-.7*mo; al=mix(al,vec3(.80,.50,.40),smoothstep(.95,1.,u)*.5); al=mix(al,al*.8+vec3(.10,.05,.0),smoothstep(.0,-1.,cos(v))*.3); sp=.95; gl=46.; }
      else if(m<5.5){ float ry=abs(q.y),ra=u<.08?atan(q.y,(.10-u)*KL)*26.:(u*95.); float ray=.5+.5*sin(ra*2.4); al=mix(vec3(.90,.36,.17),vec3(.96,.66,.48),.35+.3*ray); al*=.86+.16*ray; tr=1.; sp=.5; }
      else { al=vec3(.012); sp=3.; gl=140.; vec3 lo=vec3(abs(q.x)-e2.x*.90,q.y-e2.y*.22,q.z-(.865-.5)*KL)/(.0135*KL); al=mix(vec3(.55,.32,.08),al,smoothstep(.62,.54,length(lo.yz))); }
    }
    if(dot(n,rd)>0.&&tr>.5) n=-n; float df=max(dot(n,S),0.),sh=objSh(p+n*2.5,360.),A=ao(p,n); vec3 h=normalize(S-rd); float fr=pow(1.-max(dot(n,-rd),0.),4.);
    vec3 am=up*(.55+.45*n.y)*A+bounce*(.5-.5*n.y)*mix(.5,1.,A); vec3 rf=sky(reflect(rd,n)*vec3(1.,.8,1.)+vec3(0,.05,0));
    float back=pow(max(dot(rd,S),0.),1.5);
    col=al*(SC*df*sh*.36+am*1.25)+SC*sp*pow(max(dot(n,h),0.),gl)*sh*.24*df+rf*sp*(.05+.75*fr)*mix(.35,1.,A)+em;
    col+=tr*al*SC*(.13+.17*back)*mix(.35,1.,sh); if(m>3.5) col+=SC*.085*fr*(.35+back)*vec3(1.,.86,.66); }
  if(tH<9e4) col=haze(col,rd,tH);
  // 云：每走一步再往太阳方向量一次还能透过多少光
  float top=(pl0.w>0.||pl1.w>0.)?150.:47.; float a=0.,b=min(tH,4200.); if(ro.y>top){ if(rd.y>=0.) b=-1.; else a=(top-ro.y)/rd.y; } else if(rd.y>0.) b=min(b,(top-ro.y)/rd.y);
  vec3 L=vec3(0); float Tr=1.; float dd=1e5;
  if(b>a){ float c=dot(rd,S); float ph=mix(hg(c,.72),hg(c,-.18),.42)*2.0; float x=a+J*max(1.6,.016*a);
    for(int i=0;i<330;i++){ if(x>b||Tr<.012) break; float st=max(1.6,.0105*x); vec3 p=ro+rd*x; float d=dens(p,x<900.);
      if(d>.004){ if(dd>9e4) dd=x; float od=0.,s=3.5; for(int k=0;k<5;k++){ od+=dens(p+S*s,false)*s*.62; s*=1.95; } float sh=x<1150.?objSh(p,420.):1.;
        float be=exp(-od*.075)*.80+exp(-od*.016)*.30; float pw=1.-exp(-d*3.2); vec3 li=SC*be*ph*mix(.55,1.,pw)*mix(.10,1.,sh)*1.55; float hy=clamp((p.y+45.)/85.,0.,1.); li+=mix(vec3(.17,.13,.24),vec3(.44,.38,.52),hy)*.62;
        li=haze(li,rd,x*1.05); float k=exp(-d*st*.085); L+=Tr*li*(1.-k); Tr*=k; }
      x+=d>.0?st:st*1.5; } }
  col=col*Tr+L; if(b>=4199.&&Tr>.02&&rd.y<0.) col=mix(col,haze(col,rd,4200.),1.);
  o=vec4(min(col,vec3(60.)),min(tH,dd));
}`;

// 飞溅：每一滴的位置只由“第几滴、什么时候出生”算出来，跳到任意一帧都一样
const PV = `#version 300 es
precision highp float; uniform float T; uniform vec3 cP,cX,cY,cZ; uniform float foc,asp,t0,t1; uniform vec3 A,D; uniform float hi,span; uniform sampler2D Z; out vec4 v; out float dz;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 path(float s){return A+D*mix(-span,span,s)+vec3(0.,-78.+hi*(1.-(2.*s-1.)*(2.*s-1.)),0.);}
void main(){ float i=float(gl_VertexID),a=h(i+.1),b=h(i+.2),c=h(i+.3),d=h(i+.4),e=h(i+.5); float born,life; vec3 p,ve;
  if(i<1800.){ born=t0+.10+a*.45; life=1.1+b*1.7; p=path(.055)+vec3((c-.5)*46.,10.,(d-.5)*46.); ve=vec3((c-.5)*95.,62.+130.*b*b+20.*e,(d-.5)*95.)+D*46.; }
  else if(i<3400.){ born=t1-.42+a*.4; life=1.+b*1.6; p=path(.945)+vec3((c-.5)*50.,8.,(d-.5)*50.); ve=vec3((c-.5)*120.,50.+120.*b*b,(d-.5)*120.)+D*40.; }
  else { float s=mix(.14,.80,a); born=(s<.40?t0+s/.40*1.85:s<.62?3.35+(s-.40)/.22*2.40:5.75+(s-.62)/.38*1.25)+.03; life=1.2+b*2.; p=path(s-.05)+normalize(vec3(b-.5,c-.62,d-.5))*(6.+15.*e); ve=normalize(vec3(b-.5,c-.7,d-.5))*(5.+20.*e)+D*30.; }
  float g=T-born; if(g<0.||g>life){gl_Position=vec4(9.);gl_PointSize=0.;return;}
  p+=ve*g*(1.-.12*g)+vec3(sin(g*3.+i)*2.,-31.*g*g,cos(g*2.6+i)*2.); vec3 q=p-cP; float z=dot(q,cZ); vec2 s=vec2(dot(q,cX)/asp,dot(q,cY))*foc/z; gl_Position=vec4(s,0.,1.); dz=length(q);
  float sz=(.28+1.0*e*e*e)*(i<3400.?1.:.75); gl_PointSize=max(sz*foc*540./z,1.3); float al=min(1.,pow(sz*foc*540./z/1.3,2.)); v=vec4(mix(vec3(1.,.66,.34),vec3(1.,.90,.74),d)*(2.2+5.*pow(h(i+floor(T*14.)*.0+.7),6.)),al*smoothstep(0.,.08,g)*smoothstep(life,life*.45,g)); }`;
const PF = `uniform sampler2D Z; uniform vec2 R; in vec4 v; in float dz; out vec4 o; void main(){ vec2 c=gl_PointCoord*2.-1.; float r=dot(c,c); if(r>1.) discard; if(texelFetch(Z,ivec2(gl_FragCoord.xy),0).a<dz-6.) discard; o=vec4(v.rgb*v.a*exp(-r*2.6),0.); }`;

const BRIGHT = `uniform sampler2D A; uniform vec2 R; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R,e=1./R;vec3 c=vec3(0);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(textureLod(A,u+e*vec2(i,j)*.5,0.).rgb,vec3(14.));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.15,2.6,l),1.);}`;
const BLUR = `uniform sampler2D A; uniform vec2 R,D; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R;vec3 c=vec3(0);float s=0.;for(int i=-12;i<=12;i++){float w=exp(-float(i*i)/50.);c+=textureLod(A,u+D*float(i)/R,0.).rgb*w;s+=w;}o=vec4(c/s,1.);}`;
const RAYS = `uniform sampler2D A; uniform vec2 R,sun; uniform float jit; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R,d=(sun-u)/64.*.92;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058)))+jit);vec3 c=vec3(0);float w=1.;u+=d*j;for(int i=0;i<64;i++){c+=min(textureLod(A,u,0.).rgb,vec3(9.))*w;w*=.968;u+=d;}o=vec4(c/64.,1.);}`;
const POST = `uniform sampler2D A,B,C,G; uniform vec2 R,sun; uniform float T,ex,fade; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 v=a*x;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
void main(){ vec2 u=gl_FragCoord.xy/R,q=u-.5; vec3 c=vec3(textureLod(A,u+q*.0011,0.).r,textureLod(A,u,0.).g,textureLod(A,u-q*.0011,0.).b);
  c+=textureLod(B,u,0.).rgb*.22+textureLod(C,u,0.).rgb*.20+textureLod(G,u,0.).rgb*.34; c*=ex*(1.-.62*dot(q,q)); c=aces(c); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.6,.1));
  c=mix(c,c*c*(3.-2.*c),.22); c=mix(vec3(l),c,1.06); c+=vec3(-.012,.0,.020)*(1.-l)*(1.-l); c+=(h(gl_FragCoord.xy+fract(T)*917.)-.5)*.018; o=vec4(c*fade,1.);}`;

// 飞鸟：给巨物一个大小参照
const BV = `#version 300 es
precision highp float; uniform float T; uniform vec3 cP,cX,cY,cZ; uniform float foc,asp; out float fl,dz; float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){ float i=float(gl_VertexID),a=h(i+.3),b=h(i+.6),c=h(i+.9); vec3 p=vec3(-150.+T*17.+a*120.-i*3.,205.+b*46.+i*1.2+3.*sin(T*1.3+i),400.+c*90.); if(i>13.) p=vec3(250.-T*13.+a*90.,150.+b*40.,720.+c*120.);
 vec3 q=p-cP; float z=dot(q,cZ); if(z<5.){gl_Position=vec4(9.);return;} gl_Position=vec4(dot(q,cX)/asp*foc/z,dot(q,cY)*foc/z,0.,1.); dz=length(q); gl_PointSize=clamp(7.5*foc*540./z,3.,60.); fl=sin(T*(8.+3.*a)+i*2.); }`;
const BF = `uniform sampler2D Z; in float fl,dz; out vec4 o; void main(){ vec2 c=gl_PointCoord*2.-1.; if(texelFetch(Z,ivec2(gl_FragCoord.xy),0).a<dz) discard; float x=abs(c.x); float y=-c.y-fl*(.42*sin(x*2.2))+.10; float w=.16*(1.-x*.8); float k=smoothstep(w+.09,w,abs(y))*step(x,.98); o=vec4(vec3(.055,.045,.07),k*.92); }`;
const COPY = 'uniform sampler2D A; uniform vec2 R; out vec4 o; void main(){o=texelFetch(A,ivec2(gl_FragCoord.xy),0);}';

// ---------- 时间安排 ----------
const GA = 0.92, T0 = 1.5, T1 = 7.0, SPAN = 350, HI = 480, A = [20, 0, 520], D = [Math.sin(GA), 0, Math.cos(GA)], C1 = 3.35, C2 = 5.75;
const where = (s) => [A[0] + D[0] * (-SPAN + 2 * SPAN * s), -78 + HI * (1 - (2 * s - 1) ** 2), A[2] + D[2] * (-SPAN + 2 * SPAN * s)];
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, sub = (a, b) => a.map((x, i) => x - b[i]), add = (...v) => v[0].map((_, i) => v.reduce((s, a) => s + a[i], 0)), mul = (a, k) => a.map((x) => x * k), mixv = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// 起跳快、到顶慢、落下快
const along = (t) => keys(t, [[T0, 0.0, (x) => x], [C1, 0.40, (x) => x], [C2, 0.62, (x) => x], [T1, 1.0, (x) => x * (0.75 + 0.25 * x)]]) + Math.max(0, t - T1) * 0.2;
const SIDE = [Math.cos(GA), 0, -Math.sin(GA)]; // 门面朝相机这一侧
function camera(t, s) {
  const fish = where(Math.min(1, Math.max(0, s)));
  if (t < C1) { const k = seg(t, 0, C1, (x) => x), up = seg(t, T0 + 0.1, C1, ease.glide); return { cP: [-120 + 46 * k, 52, -70 + 70 * k], aim: mixv([10, 158, 520], fish, 0.38 * up), foc: 1.58 }; }
  if (t < C2) { const k = seg(t, C1, C2, (x) => x), f = where(0.40 + 0.22 * k); return { cP: add(f, mul(D, -165 + 120 * k), mul(SIDE, 215), [0, -56 - 10 * k, 0]), aim: add(f, mul(D, 34), [0, -22, 0]), foc: 1.60 }; }
  const k = seg(t, C2, DUR, (x) => x), dn = seg(t, C2, T1, ease.glide), st = seg(t, T1, DUR, ease.glide);
  return { cP: add(A, mul(D, 560 + 26 * k), mul(SIDE, 235), [0, 44, 0]), aim: mixv(mixv([20, 235, 520], add(fish, [0, 30, 0]), 0.55 * (1 - st)), [70, 150, 560], 0.45 * dn), foc: 1.50 };
}

let G, prog, tex, buf, sign;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '跟着动作切', audio: { music: 'assets/声音.wav', musicGain: 0 },
  shots: [{ id: '破云', from: 0, to: C1, what: '云海静着，巨鲤破云而起', hero: '龙门，占画面高六成；鲤占宽三成', cam: '低机位慢推，跟着抬头', why: '先让人知道门有多大' },
    { id: '越顶', from: C1, to: C2, what: '贴着鱼越过门顶，太阳在它身后', hero: '巨鲤，占画面宽六成', cam: '侧面跟随', why: '最高处放慢', carry: '同一条鱼、同一个动作' },
    { id: '入云', from: C2, to: DUR, what: '鱼朝镜头落回云里，门上的字和金线亮着', hero: '巨鲤，然后是门', cam: '停', why: '看清结果', carry: '同一条鱼往下落' }],
  events: [{ t: 0.4, what: '鸟飞过门' }, { t: T0 + 0.2, what: '鲤破云' }, { t: C1, what: '切近' }, { t: 4.4, what: '到顶' }, { t: C2, what: '切反面' }, { t: T1 - 0.4, what: '入云' }],
  async load() {
    const s = performance.now(); G = gl(W, H);
    prog = { scene: G.program(SCENE), copy: G.program(COPY), part: G.program(PF, PV), bird: G.program(BF, BV), bright: G.program(BRIGHT), blur: G.program(BLUR), rays: G.program(RAYS), post: G.program(POST) };
    tex = G.noise3(NOISE, 128); buf = { hdr: G.target(), mix: G.target(), b1: G.target(W / 4, H / 4), b2: G.target(W / 4, H / 4), c1: G.target(W / 16, H / 16), c2: G.target(W / 16, H / 16), g: G.target(W / 2, H / 2) };
    const c = document.createElement('canvas'); c.width = 800; c.height = 420; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 800, 420); x.fillStyle = '#fff'; x.font = '330px STXingkai, STKaiti, KaiTi'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('龙门', 400, 222); sign = G.image(c);
    console.log('着色器编译', Math.round(performance.now() - s), '毫秒');
  },
  shutter: () => 4,
  draw(ctx, t) {
    const s = along(t), on = t > T0 - 0.05 && t < T1 + 0.25, p = where(s), e = 0.004, f = norm(sub(where(s + e), where(s - e))), side = norm(cross([0, 1, 0], f)), roll = 0.34 * Math.sin(s * 3.1), u0 = cross(f, side);
    const kR = norm(add(mul(side, Math.cos(roll)), mul(u0, Math.sin(roll)))), kU = cross(f, kR), slope = (4 * HI * (1 - 2 * s)) / (2 * SPAN), bend = (8 * HI) / (2 * SPAN) ** 2 / 2 / (1 + slope * slope) ** 1.5;
    const { cP, aim, foc } = camera(t, s), cZ = norm(sub(aim, cP)), cX = norm(cross([0, 1, 0], cZ)), cY = cross(cZ, cX), S = norm([0.62, 0.17, 0.78]), z = dot(S, cZ);
    const sun = z > 0.05 ? [0.5 + (dot(S, cX) * foc) / z / (W / H) / 2, 0.5 + (dot(S, cY) * foc) / z / 2] : [0.5, 1.4], a0 = where(0.09), a1 = where(0.915), cam = { cP, cX, cY, cZ, foc }, T = t + 20, jit = (Math.round(t * 240) * 0.6180339) % 1;
    const glow = 1.5 * seg(t, 4.0, 5.2, ease.arrive) + 0.03;
    G.pass(prog.scene, buf.hdr, { ...cam, T, jit, N: tex, TX: sign, kP: p, kF: f, kU, kR, kOn: on ? 1 : 0, kBend: bend, kPh: t * 4.6, glow, pl0: [a0[0], 0, a0[2], Math.max(0, t - T0 - 0.1)], pl1: [a1[0], 0, a1[2], Math.max(0, t - T1 + 0.55)] });
    G.pass(prog.copy, buf.mix, { A: buf.hdr });
    G.pass(prog.bird, buf.mix, { ...cam, T: t, asp: W / H, Z: buf.hdr }, (g) => { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.POINTS, 0, 22); });
    G.pass(prog.part, buf.mix, { ...cam, T: t, asp: W / H, t0: T0, t1: T1, A, D, hi: HI, span: SPAN, Z: buf.hdr }, (g) => { g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.POINTS, 0, 5600); g.disable(g.BLEND); });
    G.pass(prog.bright, buf.b1, { A: buf.mix }); G.pass(prog.rays, buf.g, { A: buf.b1, sun, jit });
    G.pass(prog.blur, buf.b2, { A: buf.b1, D: [1, 0] }); G.pass(prog.blur, buf.b1, { A: buf.b2, D: [0, 1] }); G.pass(prog.blur, buf.c2, { A: buf.b1, D: [1, 0] }); G.pass(prog.blur, buf.c1, { A: buf.c2, D: [0, 1] });
    G.pass(prog.post, null, { A: buf.mix, B: buf.b1, C: buf.c1, G: buf.g, sun, T: t, ex: 0.80, fade: seg(t, 0, 0.35) });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
