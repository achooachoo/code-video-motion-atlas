// 061 地形分层与等高线：水一级一级淹上来，每停一级在山上留一条线；水一退，小帆船搁在山尖，镜头升到正上方，山就是一张等高线图。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, spring, clamp, lerp, text } from '/kit/lib.js';

const W = 1920, H = 1080, SS = 2, N = 2048, DOM = 8;
const PEAK = 2.70, LV = [1, 2, 3, 4, 5, 6, 7].map((k) => k * 0.34), W0 = 0.05, TOPW = 2.56;
const COL = ['#27d8d0', '#6fe07a', '#d8e24a', '#ffc12e', '#ff8a2a', '#ff5348', '#ff5fa8'];
// 图例色块：和俯视时的分层设色一致
const BAND = ['#5f9a72', '#63c9bb', '#86cf8e', '#c4ce6c', '#e6bb55', '#e2934f', '#e06d5c', '#dc739d'];
const lin = (c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2);

// ── 时间表 ─────────────────────────────
const T_STEP = (k) => 0.72 + k * 0.40;           // k = 0..6
const T_TOP = 3.62, T_DRAIN = 4.38, T_LAND = 4.74, T_CAM = 5.55, DUR = 8;
const level = (t) => {
  let w = W0 - 0.045 * Math.sin(Math.PI * clamp((t - 0.3) / 0.42));   // 涨之前先缩一下
  let prev = W0;
  LV.forEach((L, k) => { w += (L - prev) * spring(t - T_STEP(k), 2.5, 0.72); prev = L; });
  w += (TOPW - prev) * seg(t, T_TOP, T_TOP + 0.42, ease.move);
  return lerp(w, 0.04, seg(t, T_DRAIN, T_DRAIN + 0.72, ease.move));
};
const lineU = (t, k) => seg(t, T_STEP(k) + 0.10, T_STEP(k) + 0.38, ease.glide);

// ── 地形：在显卡上算一次，再读回来给船和标签用 ─────────
const GEN = `
uniform vec2 R; out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*(vn(p)*2.-1.);p=m*p+7.1;a*=.5;}return s;}
float smax(float a,float b,float k){float h=clamp(.5+.5*(a-b)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
float land(vec2 p){
  vec2 w=vec2(fbm(p*.55+3.),fbm(p*.55+11.));
  vec2 q=p+w*.55; float r=length(q), a=atan(q.y,q.x);
  // 左后方拖一条缓长的山脊，右前方陡
  float Rr=3.35*(1.+.30*cos(a-3.55)+.10*sin(3.*a+1.3)+.06*sin(5.*a+4.));
  float u=r/Rr;
  float main=3.0*pow(max(1.-u,0.),1.08)-1.3*max(u-.93,0.);
  // 放射状的沟和脊
  float wa=a+fbm(p*1.1)*.55+fbm(p*2.6+5.)*.16;
  float rib=abs(sin(wa*4.+1.1)), rib2=abs(sin(wa*9.+fbm(p*1.7)*2.));
  float mid=smoothstep(.02,.3,u)*(1.-smoothstep(.7,1.05,u));
  main*=1.-mid*(.27*pow(1.-rib,1.6)+.05*pow(1.-rib2,1.5));
  vec2 c2=p-vec2(2.15,.55)+w*.4; float u2=length(c2*vec2(1.,1.18))/1.75;
  float second=1.72*pow(max(1.-u2,0.),1.25)-1.3*max(u2-.88,0.);
  float h=smax(main,second,.22);
  h+=fbm(p*2.3)*.075*smoothstep(.05,.7,h)+fbm(p*6.)*.007*smoothstep(.1,.6,h);
  float base=-1.1+fbm(p*.9+20.)*.2;
  return smax(h-.12,base,.25);
}
void main(){ vec2 p=(gl_FragCoord.xy/R*2.-1.)*${DOM}.;
  o=vec4(land(p),0,0,1); }`;

// ── 画面 ─────────────────────────────
const SCENE = `
uniform vec2 R; uniform sampler2D HT; uniform vec3 cP,cX,cY,cZ; uniform float foc,uW,uWet,uT,uTop,uScale,uBase,uAgit;
uniform vec4 pA,pB; uniform vec3 bP,bX,bY,bZ,gP; uniform float gShow;
out vec4 o;
const float DOM=${DOM}.;
const vec3 SUN=normalize(vec3(-.74,.40,.54));
const vec3 SUNC=vec3(4.6,2.75,1.35);
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.13+3.7;a*=.5;}return s;}
float Ht(vec2 p){ if(max(abs(p.x),abs(p.y))>DOM*.995) return -1.4; return texture(HT,p/(2.*DOM)+.5).r*uScale+uBase; }
vec2 grad(vec2 p){float e=DOM*2./2048.*1.5;return vec2(Ht(p+vec2(e,0))-Ht(p-vec2(e,0)),Ht(p+vec2(0,e))-Ht(p-vec2(0,e)))/(2.*e);}
vec3 lv(int k){ vec3 c[7]=vec3[7](${COL.map((c) => `vec3(${lin(c).map((v) => v.toFixed(4)).join(',')})`).join(',')}); return c[k]; }
float march(vec3 ro,vec3 rd,float tmax,int N){
  float t0=0., t1=tmax;
  if(abs(rd.y)>1e-4){float a=(3.0-ro.y)/rd.y,b=(-1.5-ro.y)/rd.y; t0=max(t0,min(a,b)); t1=min(t1,max(a,b));}
  float t=t0, tp=t0;
  for(int i=0;i<N;i++){
    if(t>t1) return -1.;
    vec3 p=ro+rd*t; float d=p.y-Ht(p.xz);
    if(d<.0004*t){ float a=tp,b=t; for(int j=0;j<7;j++){float m=.5*(a+b); vec3 q=ro+rd*m; if(q.y-Ht(q.xz)<0.) b=m; else a=m;} return b; }
    tp=t; t+=max(d*.36,.004+.0011*t);
  }
  return t<t1? t : -1.;
}
float shadow(vec3 p){ float res=1.,t=.03; for(int i=0;i<56;i++){ vec3 q=p+SUN*t; if(q.y>2.9) break; float d=q.y-Ht(q.xz); res=min(res,14.*d/t); if(res<0.) return 0.; t+=clamp(d*.5,.025,.3);} return smoothstep(0.,1.,res); }
vec3 sky(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(vec3(1.35,.62,.30),vec3(.62,.40,.46),smoothstep(0.,.09,y));
  c=mix(c,vec3(.16,.25,.50),smoothstep(.06,.24,y));
  c=mix(c,vec3(.04,.09,.27),smoothstep(.2,.7,y));
  float s=max(dot(d,normalize(vec3(-.8,.12,-.6))),0.); c+=vec3(2.6,1.15,.35)*(pow(s,40.)*.8+pow(s,6.)*.25);
  float az=atan(d.x,-d.z);
  float cl=smoothstep(.42,.8,fbm(vec2(az*3.2+fbm(vec2(az*7.,y*40.))*.8,y*34.)))*smoothstep(.015,.06,y)*(1.-smoothstep(.17,.34,y));
  c=mix(c,vec3(1.7,.66,.40)*mix(1.,.55,smoothstep(.06,.25,y)),cl*.85);
  return c;
}
vec3 backdrop(vec3 d){
  vec3 c=sky(d); float az=atan(d.x,-d.z);
  float r3=.050+.075*fbm(vec2(az*3.3+4.,1.))+.018*fbm(vec2(az*17.,3.));
  if(d.y<r3) c=mix(vec3(.37,.25,.36),c,.20);
  float r2=.008+.085*fbm(vec2(az*4.6+17.,5.))*smoothstep(.0,.5,abs(az+.02)+.12)+.012*fbm(vec2(az*29.,2.));
  if(d.y<r2) c=mix(vec3(.17,.12,.23),vec3(.55,.33,.34),.30+.2*smoothstep(r2,0.,d.y));
  float r1=-.004+.075*fbm(vec2(az*3.+41.,9.))*smoothstep(.12,.6,abs(az))+.006*fbm(vec2(az*90.,7.));
  if(d.y<r1) c=vec3(.055,.045,.085)+vec3(.06,.03,.02)*smoothstep(r1,r1-.008,d.y);
  return c;
}
// 山体颜色。pix：这一点上一个像素有多大
vec3 LC; float LA;
vec3 terrain(vec3 p,vec3 rd,float pix,bool cheap){
  LC=vec3(0); LA=0.;
  vec2 g=grad(p.xz); float gl=length(g);
  float h=(p.y-uBase)/uScale;
  float e=.018; vec2 q=p.xz*9.; float n0=fbm(q), nx=fbm(q+vec2(e*9.,0)), nz=fbm(q+vec2(0,e*9.));
  float bump=.055*(1.-uTop);
  vec3 n=normalize(vec3(-g.x*(1.-.35*uTop)-(nx-n0)/e*bump, 1., -g.y*(1.-.35*uTop)-(nz-n0)/e*bump));
  float slope=gl/sqrt(1.+gl*gl);
  float m=fbm(p.xz*2.7), m2=fbm(p.xz*13.+vec2(h*9.,0.));
  vec3 grass=mix(vec3(.050,.085,.030),vec3(.20,.17,.045),smoothstep(.25,.75,m));
  vec3 tawny=mix(vec3(.30,.19,.065),vec3(.42,.25,.10),m2);
  vec3 rock=mix(vec3(.17,.125,.105),vec3(.32,.24,.18),smoothstep(.25,.75,fbm(p.xz*5.+vec2(h*3.,h*5.))));
  rock*=.90+.20*smoothstep(.35,.65,fbm(vec2(h*13.+m*3.,m*3.)));
  vec3 a=mix(grass,tawny,smoothstep(.7,1.35,h+(m-.5)*.6));
  a=mix(a,rock,smoothstep(.55,.80,slope+(m2-.5)*.35+smoothstep(1.5,2.3,h)*.25));
  a=mix(a,vec3(.36,.27,.21),smoothstep(2.3,2.6,h+(m2-.5)*.35));
  // 树
  float tr=vn(p.xz*34.), tm=smoothstep(.46,.66,fbm(p.xz*3.4+9.))*(1.-smoothstep(.8,1.25,h))*(1.-smoothstep(.55,.75,slope));
  a=mix(a,vec3(.014,.038,.022)*(1.+vn(p.xz*71.)),tm*smoothstep(.42,.62,tr));
  a*=.82+.36*vn(p.xz*41.);
  a=mix(a,vec3(.34,.25,.15),smoothstep(.09,.02,h)*smoothstep(-.12,-.02,h));
  a=mix(a,vec3(.018,.060,.055),smoothstep(-.03,-.30,h));
  // 被水泡过的地方颜色深一点
  float wet=smoothstep(uWet+.02,uWet-.03,p.y)*step(0.,h);
  a*=1.-.34*wet;
  // 船搁下以后压出的影子
  a*=1.-.6*exp(-dot(p-bP,p-bP)*22.);
  // 俯视时换成分层设色
  int band=-1; for(int k=0;k<7;k++) if(h>float(k+1)*.34) band=k;
  vec3 tint= band<0? vec3(.09,.26,.13) : mix(lv(band),vec3(.7,.62,.45),.22)*.62;
  a=mix(a,tint,uTop);
  float ndl=max(dot(n,SUN),0.);
  float sh=ndl>0.?(cheap?1.:shadow(p+vec3(0,.006,0))):0.;
  float ao=clamp(.5+(Ht(p.xz)-(Ht(p.xz+vec2(.16,0))+Ht(p.xz-vec2(.16,0))+Ht(p.xz+vec2(0,.16))+Ht(p.xz-vec2(0,.16)))*.25)*9.,.2,1.);
  vec3 sunc=mix(SUNC,vec3(3.2,2.8,2.4),uTop);
  vec3 c=a*(sunc*ndl*sh + mix(vec3(.20,.27,.52),vec3(.55,.6,.75),uTop)*(.55+.55*n.y)*ao + vec3(.16,.07,.035)*(1.-n.y));
  c=mix(c, a*(.62+.62*max(dot(n,normalize(vec3(-.6,.62,-.5))),0.)), uTop);
  vec3 rf=reflect(rd,n); c+=sky(vec3(rf.x,abs(rf.y),rf.z))*.05*wet*pow(1.-max(dot(n,-rd),0.),3.);
  // 等高线
  float az=atan(p.z+.1,p.x+.05);
  for(int k=0;k<7;k++){
    float u=k<4? pA[k] : pB[k-4]; if(u<=0.) continue;
    float L=float(k+1)*.34*uScale+uBase;
    float d=abs(p.y-L)*sqrt(1.+gl*gl)/max(gl,.08);
    float lw=pix*mix(3.2,2.2,uTop);
    float ang=abs(atan(sin(az-1.2),cos(az-1.2)));
    float on=smoothstep(u*3.3,u*3.3-.12,ang);
    if(u>=1.) on=1.;
    float head=exp(-pow((ang-u*3.14159)*5.,2.))*step(u,.999);
    float casing=(1.-smoothstep(lw*1.7,lw*2.5,d))*on;
    float core=(1.-smoothstep(lw*.75,lw*1.35,d))*on;
    c=mix(c,c*.30,casing*.75*(1.-uTop));
    float glow=exp(-d/(lw*4.))*on;
    c+=lv(k)*glow*(.10+.35*exp(-max(0.,uT-(.95+float(k)*.4))*3.))*(1.-uTop);
    vec3 lc=mix(lv(k)*1.45+head*3., vec3(.045,.022,.012), uTop);
    c=mix(c,lc,core);
    LC=mix(LC,lc,core); LA=max(LA,core);
  }
  return c;
}
// ── 小帆船 ──
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 boat(vec3 p){
  float x=clamp(p.x/.30,-1.,1.);
  float wid=.115*(1.-pow(abs(x),2.4))+.006;
  float dep=.095*(1.-.55*pow(abs(x),3.));
  float hull=max(max((length(vec2(p.z/wid,min(p.y-.03,0.)/dep))-1.)*min(wid,dep)*.8, p.y-.055-.03*x*x), abs(p.x)-.31);
  vec2 r=vec2(hull, p.y>.02?2.:1.);
  float mast=max(length(p.xz-vec2(-.01,0))-.010, max(-p.y,p.y-.60));
  if(mast<r.x) r=vec2(mast,3.);
  float bz=.035*sin(clamp((p.y-.10)/.48,0.,1.)*3.14159)*(1.-abs(p.x-.12)/.2);
  float tri=max(max(.008-p.x, .10-p.y), (p.x-.008)*.877+(p.y-.585)*.48);
  float sail=max(tri, abs(p.z-bz)-.006);
  if(sail*.8<r.x) r=vec2(sail*.8,4.);
  float tri2=max(max(p.x+.03, .12-p.y), (-p.x-.03)*.91+(p.y-.48)*.41);
  float jib=max(tri2, abs(p.z-bz*.5)-.005);
  if(jib*.8<r.x) r=vec2(jib*.8,5.);
  float flag=sdBox(p-vec3(-.075,.60,0),vec3(.062,.022*(1.-clamp((-p.x-.015)/.12,0.,1.)),.004));
  if(flag<r.x) r=vec2(flag,1.);
  return r;
}
uniform float bS;
vec3 toBoat(vec3 p){vec3 d=(p-bP)/bS; return vec3(dot(d,bX),dot(d,bY),dot(d,bZ));}
vec4 boatHit(vec3 ro,vec3 rd){
  vec3 oc=ro-(bP+bY*.30); float b=dot(oc,rd), c=dot(oc,oc)-.55*.55, h=b*b-c; if(h<0.) return vec4(0,0,0,-1);
  float t=max(-b-sqrt(h),0.), t1=-b+sqrt(h);
  for(int i=0;i<90;i++){ vec3 q=toBoat(ro+rd*t); vec2 m=boat(q); if(m.x<.0005){
      vec2 e=vec2(.0015,0); vec3 n=normalize(vec3(boat(q+e.xyy).x-boat(q-e.xyy).x, boat(q+e.yxy).x-boat(q-e.yxy).x, boat(q+e.yyx).x-boat(q-e.yyx).x));
      vec3 nw=bX*n.x+bY*n.y+bZ*n.z; if(dot(nw,rd)>0.) nw=-nw;
      vec3 a = m.y<1.5? vec3(.45,.022,.012) : m.y<2.5? vec3(.80,.74,.62) : m.y<3.5? vec3(.16,.08,.04) : vec3(.90,.83,.68);
      if(m.y>3.5 && m.y<4.5 && abs(q.y-.25)<.033) a=vec3(.55,.03,.015);
      if(m.y>1.5&&m.y<2.5&&q.y<.048) a=vec3(.45,.022,.012);
      float nd=dot(nw,SUN); float back=m.y>3.5? max(-nd,0.)*.55:0.;
      vec3 col=a*(SUNC*(max(nd,0.)*.75+back)+vec3(.30,.34,.55)*(.8+.4*nw.y));
      return vec4(col,t); }
    t+=max(m.x*bS*.72,.001); if(t>t1) break; }
  return vec4(0,0,0,-1);
}
// ── 水尺 ──
vec4 gaugeHit(vec3 ro,vec3 rd){
  if(gShow<=0.) return vec4(0,0,0,-1);
  vec3 c=gP+vec3(0,.72,0), b=vec3(.062,1.92,.04);
  vec3 m=1./rd, n=m*(ro-c), k=abs(m)*b; vec3 t1=-n-k,t2=-n+k; float tn=max(max(t1.x,t1.y),t1.z), tf=min(min(t2.x,t2.y),t2.z);
  if(tn>tf||tf<0.) return vec4(0,0,0,-1);
  vec3 p=ro+rd*tn, q=p-gP; vec3 nor=-sign(rd)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);
  float h=(p.y-uBase)/uScale;
  vec3 a=vec3(.78,.72,.60);
  float tick=step(fract(p.y/.068),.45); if(q.x>.008) a=mix(a,vec3(.03,.025,.03),tick*step(abs(p.y-1.19),1.45));
  for(int i=0;i<7;i++){ float L=float(i+1)*.34; if(abs(p.y-L)<.027) a=lv(i)*1.1; }
  if(p.y>2.55) a=vec3(.45,.03,.015);
  vec3 col=a*(SUNC*max(dot(nor,SUN),0.)*.55+vec3(.34,.38,.58));
  for(int i=0;i<7;i++){ float L=float(i+1)*.34; float u=i<4?pA[i]:pB[i-4]; if(abs(p.y-L)<.027) col+=lv(i)*u*.9; }
  return vec4(col,tn);
}
vec3 waveN(vec2 p,float amp){
  float e=.02;
  #define WV(q) (vn((q)*vec2(2.6,4.2)+vec2(uT*.55,uT*.9))*.6+vn((q)*vec2(6.5,9.)-vec2(uT*1.1,uT*.4))*.28+vn((q)*17.+vec2(uT*1.7,-uT*1.3))*.12)
  float a=WV(p), x=WV(p+vec2(e,0)), z=WV(p+vec2(0,e));
  return normalize(vec3(-(x-a)/e*amp,1.,-(z-a)/e*amp));
}
void main(){
  vec2 s=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 rd=normalize(cX*s.x+cY*s.y+cZ*foc), ro=cP;
  float pixA=2./(R.y*.5*foc)*.5*2.;           // 成片一个像素在单位距离上的大小
  pixA=2./(1080.*foc);
  float tw= rd.y<-1e-4? (uW-ro.y)/rd.y : 1e5;
  float th=march(ro,rd,60.,360);
  vec3 col; float tSolid=1e5;
  bool underwater = tw<1e4 && (th<0. || th>tw);
  if(th>0. && !underwater){ vec3 p=ro+rd*th; col=terrain(p,rd,th*pixA,false); tSolid=th;
    col=mix(col,vec3(.55,.33,.36),(1.-exp(-max(th-8.,0.)*.02))*(1.-uTop)); }
  else if(!underwater){ col=backdrop(rd); }
  else {
    vec3 p=ro+rd*tw; tSolid=tw;
    float dist=length(p.xz);
    vec3 n=waveN(p.xz,(.012+.02*uAgit)*(1.-.5*uTop)/(1.+tw*tw*.012));
    vec3 rf=reflect(rd,n); rf.y=abs(rf.y)+.002;
    float tr=march(p+vec3(0,.004,0),rf,14.,110);
    vec3 refl= tr>0.? terrain(p+rf*tr,rf,(tw+tr)*pixA*1.6,true)*.9 : backdrop(rf);
    float fr=.03+.97*pow(1.-max(dot(n,-rd),0.),5.);
    fr=clamp(fr*1.15,0.,1.)*(1.-.8*uTop);
    vec3 deep=mix(vec3(.006,.040,.062),vec3(.012,.10,.15),uTop);
    vec3 refr=deep; float vd=9., seen=0.;
    if(th>0.){ vec3 b=ro+rd*th; float d=th-tw; vd=uW-b.y;
      vec3 t=terrain(b,rd,th*pixA,false);
      t*=1.+.5*smoothstep(.55,.8,vn(b.xz*5.5+vec2(uT*.9,uT*.6))*vn(b.xz*7.-vec2(uT*.7,-uT*.5))*1.8)*exp(-vd*2.5);
      vec3 lc=LC; float la=LA;
      vec3 ab=exp(-d*vec3(.85,.34,.28));
      refr=t*ab+vec3(.006,.072,.098)*(1.-exp(-d*.9));
      // 淹在水下的线仍然透得出来
      refr=mix(refr,lc*(.80+.45*exp(-d*.35)),la*.95*(1.-uTop*.55)); seen=la*(1.-uTop*.55); }
    col=mix(refr,refl,fr*(1.-.75*seen));
    // 俯视：水面收成地图上的海色，只留两道等深线
    { float dp=max(uW-Ht(p.xz),0.); vec3 sea=mix(vec3(.10,.30,.36),vec3(.012,.085,.15),smoothstep(0.,1.1,dp));
      sea*=1.-.22*(1.-smoothstep(.006,.016,abs(dp-.38)))-.22*(1.-smoothstep(.008,.02,abs(dp-.72)));
      col=mix(col,sea,uTop); }
    float spec=pow(max(dot(rf,normalize(vec3(-.8,.12,-.6))),0.),220.); col+=vec3(6.,3.,1.1)*spec*(1.-uTop);
    // 水线：正在切山的那一刀
    float ht=Ht(p.xz), sd=uW-ht; vec2 g=grad(p.xz);
    float ds=sd/max(length(g),.12);
    if(sd>0. && sd<.12){
      float lw=tw*pixA;
      float foam=1.-smoothstep(lw*1.5,lw*4.5,ds);
      float ring=(1.-smoothstep(0.,.20,ds))*smoothstep(.55,.9,vn(p.xz*16.+uT*1.3)*.6+.4*sin(ds*90.-uT*9.)+.2);
      col=mix(col,vec3(1.5,1.45,1.3),clamp(foam*.95+ring*(.18+.5*uAgit),0.,1.)*(1.-uTop*.7));
    }
    col=mix(col,vec3(.62,.36,.34),(1.-exp(-max(tw-10.,0.)*.016))*(1.-uTop));
  }
  // 水尺
  vec4 G=gaugeHit(ro,rd);
  if(G.w>0.){
    if(G.w<tSolid) col=G.rgb;
    else if(underwater && (th<0.||G.w<th)){ float d=G.w-tw; col=mix(col, G.rgb*exp(-d*vec3(1.8,.6,.45))+vec3(.006,.06,.075)*(1.-exp(-d*2.)), .8); }
  }
  // 船
  vec4 B=boatHit(ro,rd);
  if(B.w>0.){
    float tb=B.w; bool solid = th>0. && th<tb;
    if(!solid){
      if(tw<tb && underwater){ float d=tb-tw; col=mix(col,B.rgb*exp(-d*vec3(2.5,1.,.8)),exp(-d*4.)*.6); }
      else col=B.rgb;
    }
  }
  o=vec4(col,1);
}`;

let G, gen, scene, htex, HD, big;
const texel = (i, j) => HD[(clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)) * 4];
let SC = 1, BASE = 0;
const hAt = (x, z) => {
  const u = (x / (2 * DOM) + 0.5) * N - 0.5, v = (z / (2 * DOM) + 0.5) * N - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return lerp(lerp(texel(i, j), texel(i + 1, j), a), lerp(texel(i, j + 1), texel(i + 1, j + 1), a), b) * SC + BASE;
};
let summit = [0, 0];
// 从山顶朝某个方向走出去，找最外面那个高于 h 的半径
const rAt = (h, dx, dz) => { for (let r = 6.5; r > 0; r -= 0.004) if (hAt(summit[0] + dx * r, summit[1] + dz * r) >= h) return r; return 0; };
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ── 船的位置 ─────────────────────────
const BDIR = norm([0.50, 0, 1]);
let bTab;                                      // 水位 → 船离山顶多远
const boatR = (w) => { const x = clamp(w / TOPW) * (bTab.length - 1), i = Math.floor(x); return lerp(bTab[i], bTab[Math.min(i + 1, bTab.length - 1)], x - i); };
function boatState(t) {
  // 涨水时船贴着岸往里漂；最后一涌漂到山尖；退水时留在上面
  const w = level(Math.min(t, T_DRAIN));
  const onto = seg(t, T_TOP + 0.05, T_DRAIN, ease.move);
  const r = lerp(boatR(w - 0.02 * 0), 0.02, onto);
  const x = summit[0] + BDIR[0] * r, z = summit[1] + BDIR[2] * r;
  const water = level(t), ground = hAt(summit[0] + 0.0, summit[1]) - 0.015;
  let y = water - 0.012, roll = 0.05 * Math.sin(t * 5.3), pitch = 0.03 * Math.sin(t * 4.1 + 1), yaw = -0.55;
  LV.forEach((_, k) => { const a = t - T_STEP(k); if (a > 0) { y += 0.035 * Math.exp(-a * 7) * Math.sin(a * 22); roll += 0.16 * Math.exp(-a * 6) * Math.sin(a * 17); } });
  if (onto > 0) y = Math.max(y, lerp(y, ground, onto * onto));
  if (t > T_DRAIN) {
    y = Math.max(water - 0.012, ground);
    const a = t - T_LAND;
    if (a > 0) {
      y = ground + 0.09 * Math.exp(-a * 7) * Math.abs(Math.sin(a * 15));
      roll = 0.30 * spring(a, 2, 0.5) + 0.22 * Math.exp(-a * 2.6) * Math.sin(a * 13);
    }
  }
  // 镜头升起时船慢慢躺倒，从正上方看得见整面帆
  const flop = spring(t - 6.28, 1.9, 0.55);
  if (t > 6.28) { roll = lerp(roll, 1.36, flop); yaw = lerp(yaw, -0.25, clamp(flop)); y += 0.06 * clamp(flop); }
  return { p: [x, y, z], roll, pitch, yaw };
}
const axes = ({ roll, pitch, yaw }) => {
  let X = [Math.cos(yaw), 0, -Math.sin(yaw)], Y = [0, 1, 0], Z = [Math.sin(yaw), 0, Math.cos(yaw)];
  const rot = (a, b, q) => [a.map((v, i) => v * Math.cos(q) + b[i] * Math.sin(q)), b.map((v, i) => v * Math.cos(q) - a[i] * Math.sin(q))];
  [Y, Z] = rot(Y, Z, roll); [X, Y] = rot(X, Y, pitch);
  return { X, Y, Z };
};

// ── 机位 ─────────────────────────────
function camera(t) {
  const up = seg(t, T_CAM, T_CAM + 1.35, ease.move);
  const az = keys(t, [[0, -0.20], [T_DRAIN, 0.02, ease.glide], [T_CAM, 0.08, ease.glide], [T_CAM + 1.35, 0]]);
  let el = keys(t, [[0, 0.275], [T_TOP, 0.31, ease.glide], [T_CAM, 0.315]]);
  let d = keys(t, [[0, 8.3], [1.0, 7.9, ease.glide], [T_TOP, 7.5, ease.glide], [T_CAM, 7.4]]);
  let at = keys(t, [[0, [0.0, 1.02, 0]], [T_TOP, [0.05, 1.18, 0]], [T_CAM, [0.05, 1.18, 0]]]);
  el = lerp(el, 1.535, up); d = lerp(d, 11.9, up); at = at.map((v, i) => lerp(v, [-0.32, 0.6, 0.12][i], up));
  const eye = [at[0] + d * Math.cos(el) * Math.sin(az), at[1] + d * Math.sin(el), at[2] + d * Math.cos(el) * Math.cos(az)];
  return { L: lens(eye, at, lerp(43, 31, up)), up };
}
const project = (L, p) => { const d = p.map((v, i) => v - L.cP[i]), z = dot(d, L.cZ); return [W / 2 + (dot(d, L.cX) / z) * L.foc * H / 2, H / 2 - (dot(d, L.cY) / z) * L.foc * H / 2]; };
const GAUGE = [2.46, 0, 2.45];

function tag(ctx, x, y, s, color, a, u) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const k = 0.7 + 0.3 * u; ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(18,16,30,0.82)'; ctx.beginPath(); ctx.roundRect(-96, -33, 192, 66, 12); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-96, -33, 14, 66, [12, 0, 0, 12]); ctx.fill();
  text(ctx, s, 8, 17, { size: 48, weight: 800, fill: '#fff6e8', align: 'center', role: 'decor' });
  ctx.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: 'A', from: 0, to: 3.6, what: '水一级一级涨，每级在山上留一条线', view: '全场', hero: '山和水', cam: '慢推', why: '看清水面就是切面' },
    { id: 'B', from: 3.6, to: 5.5, what: '淹到山尖后一下退掉，船搁在山顶', view: '全场', hero: '山上七条线', cam: '停', why: '线一下全露出来', carry: '同一座山' },
    { id: 'C', from: 5.5, to: 8, what: '镜头升到正上方，山变成等高线图', view: '全场', hero: '等高线图', cam: '升', why: '把立体和平面对上', carry: '同一座山和线' },
  ],
  events: [{ t: 0.72, what: '开始涨水' }, { t: 2.3, what: '第四级' }, { t: 3.62, what: '淹到山尖' }, { t: 4.74, what: '船搁在山顶' }, { t: 6.2, what: '俯视' }],
  audio: null,
  async load() {
    G = gl(W, H); const g = G.g;
    gen = G.program(GEN); scene = G.program(SCENE);
    const tex = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, N, N);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
    G.pass(gen, { fb, w: N, h: N });
    HD = new Float32Array(N * N * 4); g.readPixels(0, 0, N, N, g.RGBA, g.FLOAT, HD);
    htex = { tex, kind: g.TEXTURE_2D };
    big = G.target(W * SS, H * SS);
    // 山顶定在 PEAK 米，这样七级正好分布在山上
    let max = -9, at = 0; for (let i = 0; i < N * N; i++) if (HD[i * 4] > max) { max = HD[i * 4]; at = i; }
    summit = [((at % N + 0.5) / N * 2 - 1) * DOM, ((Math.floor(at / N) + 0.5) / N * 2 - 1) * DOM];
    SC = PEAK / max; BASE = 0;
    bTab = Array.from({ length: 80 }, (_, i) => { const w = (i / 79) * TOPW; return rAt(w - 0.05, BDIR[0], BDIR[2]) + 0.36 * (1 - 0.45 * (w / TOPW)); });
    for (let i = bTab.length - 2; i >= 0; i--) bTab[i] = Math.max(bTab[i], bTab[i + 1]);
    for (let k = 0; k < 4; k++) bTab = bTab.map((v, i, a) => (a[Math.max(0, i - 1)] + v * 2 + a[Math.min(a.length - 1, i + 1)]) / 4);
  },
  draw(ctx, t) {
    const { L, up } = camera(t), w = level(t), B = boatState(t), A = axes(B);
    const agit = clamp(LV.reduce((s, _, k) => s + (t > T_STEP(k) ? Math.exp(-(t - T_STEP(k)) * 5) : 0), 0) + seg(t, T_DRAIN, T_DRAIN + 0.3) * (1 - seg(t, T_DRAIN + 0.6, T_DRAIN + 1.4)) * 1.4);
    const P = LV.map((_, k) => lineU(t, k));
    const wet = t < T_DRAIN ? w : lerp(TOPW, 0.2, seg(t, 6.0, 7.6));
    const gShow = 1 - seg(t, T_CAM, T_CAM + 0.5);
    G.pass(scene, big, {
      HT: htex, cP: L.cP, cX: L.cX, cY: L.cY, cZ: L.cZ, foc: L.foc, uW: w, uWet: wet, uT: t, uTop: seg(up, 0.25, 1), uScale: SC, uBase: BASE, uAgit: agit,
      pA: P.slice(0, 4), pB: [...P.slice(4), 0], bP: B.p, bS: lerp(1.25, 0.95, up), bX: A.X, bY: A.Y, bZ: A.Z, gP: GAUGE, gShow,
    });
    G.finish(big, { t, exposure: 1.0, bloom: 0.16, cut: 1.25, vignette: 0.5, grain: 0.018 });
    ctx.drawImage(G.canvas, 0, 0);

    // 水尺上的读数
    if (gShow > 0) LV.forEach((l, k) => {
      const [x, y] = project(L, [GAUGE[0], l, GAUGE[2]]), u = spring(t - T_STEP(k) - 0.12, 3, 0.65);
      const under = clamp((w - l - 0.03) * 5);
      tag(ctx, x + 128, y, `${(k + 1) * 100} m`, COL[k], gShow * clamp(u * 2) * (1 - 0.35 * under), clamp(u, 0, 1.2));
      if (u > 0.05) { ctx.save(); ctx.globalAlpha = gShow * clamp(u); ctx.strokeStyle = COL[k]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 9, y); ctx.lineTo(x + 44, y); ctx.stroke(); ctx.restore(); }
    });
    // 俯视时：左边一条分层设色的图例，由低到高往上读
    const leg = seg(t, T_CAM + 1.0, T_CAM + 1.25);
    if (leg > 0) {
      const x = 122, y0 = 862, hh = 86;
      ctx.save(); ctx.globalAlpha = leg; ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#f3ead6'; ctx.beginPath(); ctx.roundRect(x - 34, y0 - hh * 8 - 30, 312, hh * 8 + 62, 14); ctx.fill(); ctx.restore();
      for (let k = 0; k < 8; k++) {
        const u = spring(t - (T_CAM + 1.1 + k * 0.07), 3, 0.7); if (u <= 0) continue;
        const y = y0 - (k + 1) * hh;
        ctx.save(); ctx.globalAlpha = clamp(u * 1.5); ctx.fillStyle = BAND[k]; ctx.fillRect(x, y, 70 * clamp(u, 0, 1.15), hh);
        if (k > 0) { ctx.fillStyle = '#3a2618'; ctx.fillRect(x - 6, y + hh - 2, 90, 4); text(ctx, `${k * 100} m`, x + 100, y + hh + 17, { size: 50, weight: 800, fill: '#33251b', role: 'decor' }); }
        ctx.restore();
      }
    }
  },
};
