// 三段着色器：笔迹画进高度场 → 轻微抹圆（表面张力）→ 整个场景
export const FIELD_VS = `#version 300 es
layout(location=0) in vec4 AB; layout(location=1) in vec4 RT; layout(location=2) in float kind;
uniform vec4 TEX; uniform float T;
flat out vec4 vab; flat out vec4 vrt; out vec2 p;
void main(){
  float ta=RT.z, tb=RT.w;
  if(T<ta){ gl_Position=vec4(3.,3.,0.,1.); p=vec2(0); vab=vec4(0); vrt=vec4(0); return; }
  float f=clamp((T-ta)/max(tb-ta,1e-4),0.,1.);
  vec2 a=AB.xy, b=AB.zw; float ra=RT.x, rb=RT.y, tbb=mix(ta,tb,f);
  if(kind>0.5){ float g=1.-pow(1.-f,3.); g+=sin(f*3.14159)*.12; ra=rb=RT.x*(.35+.65*g); tbb=ta; }
  else { b=mix(a,b,f); rb=mix(ra,rb,f); }
  float m=max(ra,rb)+14.;
  vec2 lo=min(a,b)-m, hi=max(a,b)+m;
  vec2 q=vec2((gl_VertexID&1)==1?hi.x:lo.x, gl_VertexID>1?hi.y:lo.y);
  p=q; vab=vec4(a,b); vrt=vec4(ra,rb,ta,tbb);
  gl_Position=vec4((q-TEX.xy)/TEX.zw*2.-1.,0.,1.);
}`;
export const FIELD_FS = `
flat in vec4 vab; flat in vec4 vrt; in vec2 p; out vec4 o;
void main(){
  vec2 a=vab.xy, ba=vab.zw-a, pa=p-a;
  float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);
  float s=mix(vrt.x,vrt.y,h)-length(pa-ba*h);
  o=vec4(s, s>-3.?mix(vrt.z,vrt.w,h):0., 0., 1.);
}`;
export const SOFT_FS = `
uniform sampler2D A; uniform vec2 R, D; uniform vec3 pool; uniform vec4 TEX; out vec4 o;
void main(){
  vec2 u=gl_FragCoord.xy/R; float c=0., w=0.;
  vec2 p=TEX.xy+u*TEX.zw;
  for(int i=-6;i<=6;i++){
    float k=exp(-float(i*i)/14.);
    vec2 off=D*float(i)*1.6/R;
    float v=texture(A,u+off).r;
    v=max(v, pool.z-length(p+off*TEX.zw-pool.xy));
    c+=max(v,-10.)*k; w+=k;
  }
  o=vec4(c/w,0.,0.,1.);
}`;

export const SCENE_FS = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc;
uniform sampler2D SH, RAW; uniform sampler3D N; uniform vec4 TEX;
uniform float T, SA, SY, LIFT, LT, LY, K0, K1; uniform int Z0; uniform vec3 SC, LS, TP, LAG; uniform vec2 STK;   // Z0 恒为 0：循环上限不是常数，显卡编译器就不会把循环摊开
out vec4 o;

const vec3 PIV=vec3(.14,.06,.05);
const vec3 LK=normalize(vec3(.50,.74,-.46));
const vec3 LF=normalize(vec3(-.72,.50,.48));
const vec3 LB=normalize(vec3(.35,.42,.84));

float h11(float n){ return fract(sin(n*127.1+11.7)*43758.5453); }
float n3(vec3 p){ return textureLod(N,p,0.).r; }

// ── 远处的夜市：按视线方向画，镜头抬起来时它跟着转进画面 ──
vec3 disc(float d, float r, vec3 c){
  float body=smoothstep(r*1.10, r*.80, d);
  float ring=smoothstep(r*.45, r*.95, d)*body;
  return c*(body*.75+ring*.45)+c*exp(-d*d/(r*r*5.))*.10;
}
vec3 bg(vec3 d){
  float az=atan(d.x,-d.z), el=asin(clamp(d.y,-1.,1.));
  vec3 c=mix(vec3(.060,.030,.062), vec3(.006,.012,.040), smoothstep(-.02,.34,el));
  c=mix(vec3(.012,.010,.020), c, smoothstep(-.45,-.04,el));
  c+=vec3(.09,.035,.012)*exp(-pow((el+.02)/.09,2.));
  // 摊棚的屋脊剪影和棚下的暖光
  float x=az*5.2, i=floor(x), f=fract(x);
  float top=.02+.07*h11(i)+.035*(1.-abs(f-.5)*2.);
  float roof=smoothstep(.004,-.004,el-top)*smoothstep(-.20,-.12,el);
  c=mix(c, vec3(.010,.007,.014), roof*.85);
  float win=roof*smoothstep(.02,.45,f)*smoothstep(.98,.55,f)*exp(-pow((el+.05)/.038,2.))*step(.35,h11(i+31.));
  c+=vec3(.30,.13,.035)*win*(.6+.4*n3(vec3(az*9.,el*9.,.3)));
  float calm=1.-.85*exp(-pow(az/.48,4.)-pow((el-.02)/.19,4.));
  // 散景
  for(int k=Z0;k<70;k++){
    float fk=float(k);
    float a=(h11(fk)-.5)*2.5, e=mix(-1.05,.20,pow(h11(fk+101.),.75));
    float r=.008+.030*pow(h11(fk+202.),2.2);
    float pick=h11(fk+303.);
    vec3 col= pick<.40? vec3(1.0,.22,.05) : pick<.78? vec3(1.0,.52,.12) : pick<.95? vec3(1.0,.70,.34) : vec3(.10,.55,.75);
    if(pick>=.95) col=mix(col, vec3(1.0,.4,.1), LIFT);
    float I=.22+.9*pow(h11(fk+404.),2.);
    float low=LIFT*smoothstep(-.08,-.20,e);
    I*=1.-.6*low; col=mix(col, vec3(1.0,.36,.08), low);
    if(e<-.35) I*=.45;
    vec2 q=vec2((az-a)*cos(el), el-e);
    float dd=length(q);
    if(dd<r*6.) c+=disc(dd,r,col)*I*calm;
  }
  // 石板后面街上的灯，镜头低头时露在上沿
  for(int k=Z0;k<34;k++){
    float fk=float(k)+500.;
    float a=(h11(fk)-.5)*2.6, e=mix(-.86,-.56,h11(fk+101.));
    float r=.016+.030*h11(fk+202.);
    vec3 col= h11(fk+303.)<.5? vec3(1.0,.24,.05) : h11(fk+303.)<.85? vec3(1.0,.55,.14) : vec3(.12,.50,.72);
    float dd=length(vec2((az-a)*cos(el), el-e));
    if(dd<r*5.) c+=disc(dd,r,mix(col,vec3(1.0,.4,.1),LIFT))*(.20+.55*h11(fk+404.))*(1.-LIFT*.75);
  }
  // 一串红灯笼，挂成两道弧
  for(int row=Z0;row<2;row++){
    float fr=float(row);
    float step_=.23+fr*.05, x0=az+fr*.11+2.;
    float id=floor(x0/step_), cx=(id+.5)*step_-fr*.11-2.;
    float sag=.035*cos((cx+fr*.7)*5.);
    float cy=.188+fr*.085+sag;
    float wire=smoothstep(.0035,.001,abs(el-(.218+fr*.085+.035*cos((az+fr*.7)*5.))))*.5;
    c=mix(c, vec3(.02,.012,.012), wire);
    vec2 q=vec2((az-cx)*cos(el), el-cy);
    float rr=.030-fr*.007;
    float m=smoothstep(1.12,.86,length(q/vec2(rr*1.12,rr)));
    float rib=.82+.18*cos(q.x/rr*9.);
    vec3 lc=mix(vec3(1.5,.34,.06), vec3(.62,.035,.015), smoothstep(.1,1.,length(q/vec2(rr*1.12,rr))))*rib;
    c=mix(c, lc*(1.-fr*.35), m);
    float cap=smoothstep(.0025,.0005,abs(abs(q.y)-rr*.98))*smoothstep(rr*.55,rr*.45,abs(q.x));
    c=mix(c, vec3(.55,.34,.08), cap);
    c+=vec3(.55,.09,.02)*exp(-dot(q,q)/(rr*rr*6.))*.20;
  }
  return c;
}
// 反光里看到的环境
vec3 env(vec3 d){
  vec3 c=mix(vec3(.04,.03,.04), vec3(.10,.14,.26), clamp(d.y*.8+.3,0.,1.));
  c+=vec3(3.2,2.0,1.0)*smoothstep(.90,.985,dot(d,LK));
  c+=vec3(.45,.65,1.0)*smoothstep(.86,.98,dot(d,LF));
  c+=vec3(1.5,.75,.30)*smoothstep(.93,.995,dot(d,LB));
  c+=vec3(.9,.25,.06)*smoothstep(.93,.99,dot(d,normalize(vec3(-.6,.18,-.75))));
  return c;
}

// ── 糖画本身 ──
mat3 sheetM(){
  float ca=cos(SA), sa=sin(SA), cy=cos(SY), sy=sin(SY);
  mat3 rx=mat3(1,0,0, 0,ca,sa, 0,-sa,ca);
  mat3 ry=mat3(cy,0,-sy, 0,1,0, sy,0,cy);
  return ry*rx;
}
vec2 toUV(vec2 xz){ return (xz*100.+vec2(462.,226.)-TEX.xy)/TEX.zw; }
float sd(vec2 xz){
  vec2 u=toUV(xz);
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return -10.;
  return textureLod(SH,u,0.).r;
}
float hgt(vec2 xz){                              // 高度，单位是设计像素
  float s=sd(xz), q=clamp(s/8.,0.,1.);
  float h=6.6*sqrt(q*(2.-q)+.015)+.16*max(s-3.,0.);
  h+=(n3(vec3(xz*1.3,.37))-.5)*1.5*q;           // 浇出来的糖面不会绝对平
  return h;
}

// ── 实体：勺子、糖丝、竹签 ──
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){
  vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  return length(pa-ba*h)-mix(ra,rb,h);
}
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
const vec3 BC=vec3(1.20,.30,0.); const float BR=.47;
vec3 toLadle(vec3 p){
  vec3 q=p-LS; float cy=cos(LY), sy=sin(LY); q=vec3(cy*q.x+sy*q.z, q.y, -sy*q.x+cy*q.z);   // 先转朝向，再倾斜
  float c=cos(LT), s=sin(LT);
  return vec3(c*q.x - s*q.y, s*q.x + c*q.y, q.z);
}
vec2 ladleExact(vec3 p){
  vec3 q=toLadle(p);
  vec3 b=q-BC;
  float bowl=max(abs(length(b)-BR)-.028, b.y);
  float rim=length(vec2(length(b.xz)-BR, b.y))-.048;
  vec3 sa=vec3(.0,.02,0.), sb=BC+vec3(-BR+.10,-.04,0.);
  float spout=max(abs(cap(q, sa, sb, .030, .170))-.016, q.y-mix(sa.y+.012, sb.y+.02, clamp(q.x/sb.x,0.,1.)));   // 敞口的尖嘴
  spout=max(spout, -(length(b)-BR+.012));                 // 尖嘴伸进勺里的那一截切掉
  float metal=min(min(bowl,rim),spout);
  float lip=cap(vec3(q.x,q.y,abs(q.z)), vec3(.0,.035,.028), BC+vec3(-BR+.06,0.,.17), .018, .026);
  metal=min(metal,lip);
  float rod=cap(q, BC+vec3(BR,0.,0.), BC+vec3(1.55,.55,-.06), .060, .055);
  metal=min(metal,rod);
  vec2 r=vec2(metal,1.);
  float syrup=max(length(b)-(BR-.035), b.y+.13+.012*sin(q.x*9.+T*4.));
  syrup=min(syrup, cap(q, sa+vec3(.03,0.,0.), sb+vec3(0.,-.03,0.), .022, .095));
  if(syrup<r.x) r=vec2(syrup,2.);
  float grip=cap(q, BC+vec3(1.55,.55,-.06), BC+vec3(3.6,1.62,-.22), .115, .150);
  if(grip<r.x) r=vec2(grip,3.);
  return r;
}
vec2 ladle(vec3 p){
  float far_=length(p-LS-vec3(2.0*cos(LY),.8,2.0*sin(LY)))-3.6;
  return far_>.3 ? vec2(far_,1.) : ladleExact(p);
}
vec3 thrPt(float k){
  vec3 a=LS+vec3(0.,-.02,0.), p=mix(a,TP,k);
  return p + LAG*sin(k*3.14159) + vec3(sin(k*9.+T*11.)*.012*sin(k*3.14159),0.,0.);
}
float thrR(float k){ return mix(.060,.030,smoothstep(0.,.35,k)) + .060*smoothstep(.90,1.,k); }
float thread_(vec3 p){
  if(K1-K0<=.001) return 1e3;
  vec3 mid=(LS+TP)*.5; float rad=length(LS-TP)*.5+length(LAG)+.3;
  float out_=length(p-mid)-rad; if(out_>.2) return out_;
  float d=1e3; vec3 a=thrPt(K0); float ka=K0;
  for(int i=Z0+1;i<=10;i++){
    float kb=mix(K0,K1,float(i)/10.); vec3 b=thrPt(kb);
    d=min(d, cap(p,a,b,thrR(ka),thrR(kb))); a=b; ka=kb;
  }
  if(K1<.999) d=smin(d, length(p-thrPt(K1))-.085, .07);
  return d;
}
float stick(vec3 p){
  if(STK.y<.5) return 1e3;
  vec3 l=transpose(sheetM())*(p-SC)+PIV;
  float z=STK.x*4.6;
  float d=cap(l, vec3(-.46,.045,1.02+z), vec3(-.46,.045,8.+z), .080, .088);
  return d;
}
vec2 map(vec3 p){
  vec2 r=ladle(p);
  float th=thread_(p); if(th<r.x) r=vec2(th,4.);
  float st=stick(p); if(st<r.x) r=vec2(st,5.);
  return r;
}
vec3 nrm(vec3 p){
  vec3 n=vec3(0.);
  for(int i=Z0;i<4;i++){
    vec3 e=.5773*(2.*vec3((((i+3)>>1)&1), ((i>>1)&1), (i&1))-1.);
    n+=e*map(p+e*.0028).x;
  }
  return normalize(n);
}

vec3 objShade(vec3 p, vec3 rd, float id){
  vec3 n=nrm(p), r=reflect(rd,n);
  float fr=pow(1.-max(dot(n,-rd),0.),5.);
  float dk=max(dot(n,LK),0.), df=max(dot(n,LF),0.);
  if(id<1.5){                                   // 紫铜，敲出来的锤点
    vec3 q=toLadle(p);
    n=normalize(n+(vec3(n3(q*1.7),n3(q*1.7+.33),n3(q*1.7+.67))-.5)*.55);
    r=reflect(rd,n);
    vec3 F=vec3(.98,.55,.28)+(1.-vec3(.98,.55,.28))*fr;
    vec3 c=env(r)*F*1.25 + vec3(.36,.130,.045)*(dk*1.2+.30) + vec3(.03,.05,.10)*df + vec3(.5,.2,.07)*smoothstep(.2,1.,r.y)*.35;
    c+=vec3(5.,2.8,1.3)*pow(max(dot(r,LK),0.),60.)*F;
    return c;
  }
  if(id<2.5){                                   // 勺里的糖浆
    vec3 q=toLadle(p); float w=n3(vec3(q.xz*.8+vec2(T*.10,0.),.4));
    n=normalize(n+vec3(n3(vec3(q.xz*.9+T*.12,.1))-.5,0.,n3(vec3(q.xz*.9-T*.1,.6))-.5)*.07); r=reflect(rd,n);
    float rr=length(q.xz-BC.xz)/BR;
    vec3 c=mix(vec3(.62,.22,.012), vec3(.20,.040,.002), smoothstep(.35,1.,rr))*(.85+.35*w) + env(r)*(.025+fr*.5);
    c+=vec3(2.,1.3,.7)*pow(max(dot(r,LK),0.),300.) + vec3(.5,.28,.08)*exp(-dot(q.xz-BC.xz-vec2(-.18,-.16),q.xz-BC.xz-vec2(-.18,-.16))*26.);
    return c;
  }
  if(id<3.5){                                   // 木柄
    vec3 q=toLadle(p);
    float g=n3(vec3(q.x*.35, q.y*4., q.z*4.));
    vec3 c=mix(vec3(.050,.018,.007), vec3(.20,.085,.030), smoothstep(.35,.7,g));
    c*=(.35+dk*2.2+df*.4);
    c+=vec3(1.8,1.1,.6)*pow(max(dot(r,LK),0.),24.)*.5 + env(r)*fr*.5;
    return c;
  }
  if(id<4.5){                                   // 糖丝：半透明，边上暗、中间透亮
    float face=abs(dot(n,-rd));
    vec3 c=mix(vec3(.30,.060,.002), vec3(1.25,.55,.045), smoothstep(.1,.9,face));
    c+=env(r)*(.05+fr*.8);
    c+=vec3(9.,6.,3.)*pow(max(dot(r,LK),0.),50.) + vec3(2.5,1.8,1.0)*pow(max(dot(r,LB),0.),40.);
    return c;
  }
  vec3 l=transpose(sheetM())*(p-SC)+PIV;        // 竹签
  float g=n3(vec3(l.x*7., l.y*7., l.z*.18));
  vec3 c=mix(vec3(.30,.17,.055), vec3(.56,.37,.14), g);
  c*=1.-.55*smoothstep(.035,.0,abs(fract(l.z*.42+.2)-.5)-.0);
  return c*(.30+dk*1.1+df*.5+max(dot(n,LB),0.)*.6) + env(r)*fr*.4;
}

// ── 石板 ──
float ladleShadow(vec3 p){
  vec3 oc=LS+vec3(1.9*cos(LY),.5,1.9*sin(LY))-p; float along=dot(oc,LK);
  if(length(oc-LK*along)>3.4) return 1.;                    // 光线根本不经过勺子
  float s=1., t=.20+.09*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  for(int i=Z0;i<44;i++){
    vec3 q=p+LK*t;
    float d=min(ladleExact(q).x, thread_(q)+.02);
    s=min(s, 3.5*d/t); t+=clamp(d,.05,.30);
    if(s<0.||t>6.) break;
  }
  return mix(.22,1.,clamp(s,0.,1.));
}
vec3 stone(vec3 p, float sh){
  float a=n3(vec3(p.xz*.085,.11)), b=n3(vec3(p.xz*.23+a*1.6,.52)), fine=n3(vec3(p.xz*1.9,.8));
  vec3 base=mix(vec3(.105,.130,.170), vec3(.245,.255,.270), smoothstep(.22,.82,a*.55+b*.45));
  float vein=smoothstep(.030,.000,abs(b-.5+(fine-.5)*.06));
  base=mix(base, vec3(.060,.072,.098), vein*.28);
  float vein2=smoothstep(.016,.000,abs(n3(vec3(p.xz*.13+b,.9))-.47));
  base=mix(base, vec3(.42,.40,.38), vein2*.22);
  base*=.88+.24*fine;
  base*=1.-.18*smoothstep(.72,.82,n3(vec3(p.xz*4.1,.2)));
  float key=exp(-dot(p.xz-vec2(1.6,-1.2),p.xz-vec2(1.6,-1.2))/34.);
  vec3 lit=vec3(1.75,1.20,.74)*key*(.30+.70*sh) + vec3(.16,.22,.38)*(.55+.45*smoothstep(5.,-4.,p.x));
  return base*lit;
}
vec3 slab(vec3 p, vec3 rd){
  float sh=ladleShadow(p);
  vec3 c=stone(p,sh);
  float a=n3(vec3(p.xz*.085,.11)), b=n3(vec3(p.xz*.23+a*1.6,.52)), fine=n3(vec3(p.xz*1.9,.8));
  float key=exp(-dot(p.xz-vec2(1.6,-1.2),p.xz-vec2(1.6,-1.2))/34.);
  vec3 r=reflect(rd,vec3(0,1,0));
  float fr=.035+.6*pow(1.-max(-rd.y,0.),5.);
  c+=env(normalize(r+(vec3(fine,b,a)-.5)*.14))*fr*(.45+.55*sh);
  // 糖画落在石板上的影子、透过糖聚出来的金边
  mat3 M=sheetM(), Mi=transpose(M);
  vec3 lo=Mi*(p-SC)+PIV, ld=Mi*LK;
  if(abs(ld.y)>.05){
    float tt=(PIV.y-lo.y)/ld.y;
    if(tt>0.){
      vec3 q=lo+ld*(tt+.05);
      float s=sd(q.xz), soft=1.+tt*3.5;
      float m=smoothstep(-soft,soft,s);
      float keep=1.-smoothstep(0.,.3,LIFT);
      c*=mix(vec3(1.), vec3(.66,.36,.10), m*.92*keep);
      float ca=exp(-pow((s-2.2)/(1.6+tt*1.5),2.));
      c+=vec3(1.5,.72,.10)*ca*key*.36*exp(-tt*.35)*keep;
    }
  }
  float s0=sd(p.xz)*(1.-LIFT)-10.*LIFT;
  c*=1.-.30*smoothstep(-7.,0.,s0)*(1.-smoothstep(-.5,.5,s0));
  // 板的后沿
  float edge=smoothstep(.07,0.,abs(p.z+2.72));
  c+=vec3(.9,.55,.3)*edge*.35*(1.-smoothstep(.0,.5,LIFT));
  return c;
}

vec3 shade(vec2 px){
  vec2 q=(px*2.-R)/R.y;
  vec3 rd=normalize(cZ*foc + cX*q.x - cY*q.y), ro=cP;      // px 的 y 向下
  // 背景或石板
  float tS=1e5;
  if(rd.y<-1e-3){ float t=-ro.y/rd.y; vec3 p=ro+rd*t; if(p.z>-2.75 && p.z<7.5 && abs(p.x)<12.) tS=t; }
  // 实体
  float t=0., id=0.; bool hit=false;
  for(int i=Z0;i<90;i++){
    vec3 p=ro+rd*t; vec2 h=map(p);
    if(h.x<.0012*(1.+t*.08)){ hit=true; id=h.y; break; }
    t+=h.x*.85; if(t>min(tS,30.)) break;
  }
  // 糖画所在的平面
  mat3 M=sheetM(), Mi=transpose(M);
  vec3 lo=Mi*(ro-SC)+PIV, ld=Mi*rd;
  float tG=1e5; vec3 gp=vec3(0);
  if(abs(ld.y)>1e-4){ float tt=(PIV.y-lo.y)/ld.y; if(tt>0.){ tG=tt; gp=lo+ld*tt; } }

  float gone=smoothstep(.45,.92,LIFT);                     // 镜头抬平以后石板让位给灯市
  bool onSheet=tG<1e4 && tG<tS+.2;
  float sG=onSheet? sd(gp.xz) : -10.;
  float aa=onSheet? clamp(tG*100./(foc*R.y*.5)/max(abs(ld.y),.25), .6, 3.) : 1.;
  float m=smoothstep(-aa,aa,sG);
  vec3 n=vec3(0,1,0);
  if(m>0.){
    float d=1.1;
    vec2 gr=vec2(hgt(gp.xz+vec2(d*.01,0.))-hgt(gp.xz-vec2(d*.01,0.)), hgt(gp.xz+vec2(0.,d*.01))-hgt(gp.xz-vec2(0.,d*.01)))/(2.*d);
    n=M*normalize(vec3(-gr.x*1.15, 1., -gr.y*1.15)); if(dot(n,rd)>0.) n=normalize(n-dot(n,rd)*rd);
  }
  // 背景最多算两个方向：直着看的，和透过糖折射的
  vec3 sky[2];
  for(int i=Z0;i<2;i++){
    bool need = i==0 ? (tS>1e4 || gone>0.) : (m>0. && (tS>1e4 || LIFT>0.));
    sky[i] = need ? bg(i==0 ? rd : normalize(rd+vec3(n.x,n.y-M[1].y,0.)*.35)) : vec3(0);
  }
  vec3 solid = hit ? objShade(ro+rd*t, rd, id) : vec3(0);
  vec3 col = sky[0];
  if(tS<1e4){ col=slab(ro+rd*tS, rd); if(gone>0.) col=mix(col, sky[0], gone); }
  if(hit && t>=tG) col=solid;

  if(onSheet){
    float s=sG;
    if(m>0.){
      float h=hgt(gp.xz), e=clamp(s/8.,0.,1.);
      vec3 absorb=vec3(.020,.135,.60);
      vec3 tr=exp(-h*absorb);
      vec3 r=reflect(rd,n);
      // 透过去看到的东西：平放时是石板，提起来后是灯市和背后的那盏大灯
      vec3 behind=sky[1];
      if(tS<1e4 && gone<1.){ vec3 bp=ro+rd*tS+vec3(n.x,0.,n.z)*.16; behind=mix(stone(bp,1.)*1.25, LIFT>0.?sky[1]:vec3(0), gone); }
      float back=smoothstep(.15,.95,LIFT);
      float lamp=exp(-dot(gp.xz-vec2(.9,-.3),gp.xz-vec2(.9,-.3))/11.);
      float ripple=n3(vec3(gp.xz*.75,.63));
      vec3 glow=vec3(1.55,.80,.10)*(.45+.95*lamp)*(.65+.7*ripple)*back;
      vec3 c=behind*tr*1.1 + glow*tr + vec3(.34,.13,.006)*(1.-back*.5);
      // 刚浇出来的糖还亮着
      float born=textureLod(RAW,toUV(gp.xz),0.).g;
      float age=max(T-born,0.);
      c+=vec3(1.5,.70,.10)*exp(-age*2.6)*.62*e;
      // 边缘全反射发暗，里侧一道聚光的亮线
      c*=mix(vec3(.34,.16,.07), vec3(1.), smoothstep(0.,.55,e));
      c+=vec3(1.6,.85,.16)*exp(-pow((e-.62)/.17,2.))*smoothstep(.0,.7,dot(n.xz,-LK.xz)+.25)*.55*(1.-back*.4);
      float fr=.04+.96*pow(1.-clamp(dot(n,-rd),0.,1.),5.);
      c+=env(r)*fr*.9;
      c+=vec3(8.,5.6,3.0)*pow(max(dot(r,LK),0.),90.);
      c+=vec3(1.2,1.5,2.2)*pow(max(dot(r,LF),0.),70.);
      c+=vec3(5.5,3.8,2.0)*pow(max(dot(r,LB),0.),110.)*(.35+back);
      // 一道扫过的高光
      float sw=gp.x*.9+gp.z*.5-mix(-5.,6.,clamp((T-5.9)/.85,0.,1.));
      c+=vec3(2.4,1.7,.8)*exp(-sw*sw*7.)*smoothstep(5.85,6.0,T)*pow(1.-e*.6,2.);
      // 提起来以后糖边透出的光晕
      col=mix(col,c,m);
    }
    else if(LIFT>.3){ col+=vec3(.50,.20,.02)*exp(s/3.5)*.20*LIFT*step(-9.9,s); }
  }
  if(hit && t<tG) col=solid;
  // 前景两团虚掉的灯
  vec2 a=q-vec2(-1.78,.86), b=q-vec2(1.80,.60);
  float up=smoothstep(.2,1.,LIFT);
  col+=vec3(1.0,.26,.05)*smoothstep(.34,.20,length(a))*.34*(.4+.6*up);
  col+=vec3(1.0,.55,.14)*smoothstep(.20,.11,length(b))*.26*up;
  return col;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x, gl_FragCoord.y);
  vec3 c=vec3(0);
  // 两次超采样抗锯齿
  for(int i=Z0;i<2;i++){
    vec2 j=i==0? vec2(-.25,-.12) : vec2(.25,.12);
    c+=min(shade(vec2(p.x+j.x, R.y-p.y+j.y)), vec3(14.));
  }
  o=vec4(c*.5,1.);
}`;
