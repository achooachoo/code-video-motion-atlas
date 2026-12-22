// 片元着色器：每个像素追一条光线。一帧画很多遍叠加，软影、景深、运动模糊、抗锯齿都从这里来。
export const FRAG = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ,pivot; uniform float foc,focus,aper,k,N,since,T;
uniform vec4 uPos[21], uQ[21]; out vec4 o;
const float CR=.052, CH=.142, BR=.064, PI=3.14159265;
const int NC=19;

float h11(float p){ p=fract(p*.1031); p*=p+33.33; return fract(p*(p+p)); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.13+7.1)*.3+vn(p*4.7+3.3)*.15; }
vec3 rot(vec4 q, vec3 v){ vec3 u=q.yzw; return v+2.*cross(u,cross(u,v)+q.x*v); }
vec3 unrot(vec4 q, vec3 v){ vec3 u=-q.yzw; return v+2.*cross(u,cross(u,v)+q.x*v); }
vec2 r2(float n, vec2 base){ return fract(base+n*vec2(.7548776662,.5698402909)); }
vec3 sphereDir(vec2 u){ float z=u.x*2.-1., a=u.y*2.*PI, s=sqrt(max(0.,1.-z*z)); return vec3(cos(a)*s,sin(a)*s,z); }

struct Hit{ float t; int id; int part; vec3 n; vec3 lp; };

bool nearSphere(vec3 ro, vec3 rd, vec3 c, float r, float tmax){ vec3 oc=ro-c; float b=dot(oc,rd), cc=dot(oc,oc)-r*r; if(cc>0.&&b>0.) return false; float d=b*b-cc; return d>0. && -b-sqrt(d)<tmax; }

void canHit(int i, vec3 ro, vec3 rd, inout Hit H){
  vec3 c=uPos[i].xyz; if(!nearSphere(ro,rd,c,.09,H.t)) return;
  vec4 q=uQ[i]; vec3 o0=unrot(q,ro-c), d=unrot(q,rd);
  float a=d.x*d.x+d.z*d.z, b=o0.x*d.x+o0.z*d.z, cc=o0.x*o0.x+o0.z*o0.z-CR*CR, disc=b*b-a*cc;
  if(disc>0.&&a>1e-8){ float t=(-b-sqrt(disc))/a; vec3 p=o0+d*t; if(t>1e-4&&t<H.t&&abs(p.y)<=CH*.5){ H.t=t; H.id=i; H.part=0; H.lp=p; H.n=vec3(p.x,0.,p.z)/CR; } }
  if(abs(d.y)>1e-6){ float s=-sign(d.y)*CH*.5, t=(s-o0.y)/d.y; vec3 p=o0+d*t; if(t>1e-4&&t<H.t&&dot(p.xz,p.xz)<=CR*CR){ H.t=t; H.id=i; H.part=1; H.lp=p; H.n=vec3(0.,sign(s),0.); } }
}
void sphHit(vec3 c, float r, int id, vec3 ro, vec3 rd, inout Hit H){
  vec3 oc=ro-c; float b=dot(oc,rd), cc=dot(oc,oc)-r*r, d=b*b-cc; if(d<0.) return; float t=-b-sqrt(d); if(t>1e-4&&t<H.t){ H.t=t; H.id=id; H.part=0; H.n=(oc+rd*t)/r; H.lp=oc+rd*t; } }
void boxHit(vec3 c, vec3 h, int id, vec3 ro, vec3 rd, inout Hit H){
  vec3 m=1./rd, n=m*(ro-c), k2=abs(m)*h, t1=-n-k2, t2=-n+k2; float tN=max(max(t1.x,t1.y),t1.z), tF=min(min(t2.x,t2.y),t2.z);
  if(tN>tF||tF<0.||tN<1e-4||tN>H.t) return; H.t=tN; H.id=id; H.part=0; H.n=-sign(rd)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz); H.lp=ro+rd*tN; }
void capHit(vec3 a, vec3 b, float r, int id, vec3 ro, vec3 rd, inout Hit H){
  vec3 ba=b-a, oa=ro-a; float baba=dot(ba,ba), bard=dot(ba,rd), baoa=dot(ba,oa), rdoa=dot(rd,oa), oaoa=dot(oa,oa);
  float A=baba-bard*bard, B=baba*rdoa-baoa*bard, C=baba*oaoa-baoa*baoa-r*r*baba, h=B*B-A*C; if(h<0.) return;
  float t=(-B-sqrt(h))/A, y=baoa+t*bard; if(y<0.||y>baba||t<1e-4||t>H.t) return; H.t=t; H.id=id; H.part=0; H.n=(oa+t*rd-ba*y/baba)/r; H.lp=ro+rd*t; }

float torus(vec3 p, float a, float b){ return length(vec2(length(p.xz)-a,p.y))-b; }
float bellSDF(vec3 p){
  float kk=clamp((p.y+.06)/.12,0.,1.), r=mix(.078,.049,smoothstep(0.,.42,kk)); r-=.004*smoothstep(.5,.72,kk);
  if(kk>.72) r*=sqrt(max(0.,1.-pow((kk-.72)/.29,2.)));
  float shell=max(abs(length(p.xz)-(r-.004))-.004, max(-.062-p.y, p.y-.063));
  shell=min(shell, torus(p-vec3(0,-.058,0),.0745,.006));
  shell=min(shell, torus(p-vec3(0,.012,0),.0495,.0022));
  shell=min(shell, torus((p-vec3(0,.072,0)).xzy,.014,.0045));
  shell=min(shell, length(p-vec3(0,-.062,0))-.015);
  return min(shell, max(length(p.xz)-.004, abs(p.y+.02)-.045)); }
void bellHit(vec3 ro, vec3 rd, inout Hit H){
  vec3 c=uPos[20].xyz; if(!nearSphere(ro,rd,c,.1,H.t)) return; vec4 q=uQ[20]; vec3 o0=unrot(q,ro-c), d=unrot(q,rd);
  float b=dot(o0,d), h=b*b-dot(o0,o0)+.01; if(h<0.) return; h=sqrt(h); float t=max(1e-4,-b-h), te=-b+h;
  for(int i=0;i<56&&t<te&&t<H.t;i++){ vec3 p=o0+d*t; float s=bellSDF(p); if(s<.00025){ vec2 e=vec2(.0006,-.0006);
      H.n=normalize(e.xyy*bellSDF(p+e.xyy)+e.yyx*bellSDF(p+e.yyx)+e.yxy*bellSDF(p+e.yxy)+e.xxx*bellSDF(p+e.xxx)); H.t=t; H.id=20; H.part=0; H.lp=p; return; } t+=s*.75; }
}

float awnEdge(float x){ float c=fract(x/.13)*2.-1.; return .875-.052*sqrt(max(0.,1.-c*c)); }
// all=false 时只算会挡光的东西
void scene(vec3 ro, vec3 rd, inout Hit H, bool all){
  for(int i=0;i<NC;i++) canHit(i,ro,rd,H);
  sphHit(uPos[19].xyz,BR,19,ro,rd,H); if(H.id==19&&H.part==0){ H.lp=unrot(uQ[19],ro+rd*H.t-uPos[19].xyz); }
  bellHit(ro,rd,H);
  boxHit(vec3(.12,-.035,0.),vec3(1.12,.035,.17),21,ro,rd,H);
  boxHit(vec3(-1.06,.12,-.22),vec3(.036,.95,.036),22,ro,rd,H); boxHit(vec3(1.4,.12,-.22),vec3(.036,.95,.036),22,ro,rd,H);
  boxHit(vec3(.17,pivot.y+.02,-.04),vec3(1.27,.024,.03),22,ro,rd,H);
  vec3 top=uPos[20].xyz+rot(uQ[20],vec3(0,.084,0));
  capHit(top,pivot,.0042,23,ro,rd,H);
  if(all){
    if(abs(rd.z)>1e-5){ float t=(.172-ro.z)/rd.z; vec3 p=ro+rd*t; if(t>0.&&t<H.t&&p.y<-.066&&p.x>-1.0&&p.x<1.24){ H.t=t; H.id=24; H.part=0; H.lp=p; H.n=normalize(vec3(cos(p.x*2.*PI/.13)*.85+.15*sin(p.x*91.),0.,1.)); }
      t=(.06-ro.z)/rd.z; p=ro+rd*t; if(t>0.&&t<H.t&&p.y>awnEdge(p.x)){ H.t=t; H.id=25; H.part=0; H.lp=p; H.n=normalize(vec3(sin(p.x*2.*PI/.13)*.5,-.25,1.)); } }
  }
}
bool blocked(vec3 ro, vec3 rd, float tmax){ Hit H; H.t=tmax; H.id=-1; scene(ro,rd,H,false); return H.id>=0; }

vec3 bulbPos(int i){ float x=-1.0+float(i)*.215; return vec3(x, pivot.y-.035-.03*abs(sin(float(i)*1.9))-.018, .015); }
float bulbPow(int i){ float on=since-(11.-float(i))*.05; return .16+(on>0.? smoothstep(0.,.07,on)*(1.+1.2*exp(-on*4.)):0.); }
vec3 bulbCol(int i){ int m=i%4; return m==0?vec3(1.,.56,.18):m==1?vec3(1.,.72,.36):m==2?vec3(1.,.4,.2):vec3(1.,.66,.28); }
vec3 bulbs(vec3 ro, vec3 rd, float tmax){
  vec3 c=vec3(0); for(int i=0;i<12;i++){ vec3 b=bulbPos(i); float tc=dot(b-ro,rd); if(tc<0.||tc>tmax) continue; float d=length(ro+rd*tc-b); float p=bulbPow(i);
    c+=bulbCol(i)*p*(smoothstep(.0235,.0185,d)*5.5 + exp(-d*d*900.)*.55 + exp(-d*d*110.)*.045); } return c; }

float disc(float d, float r){ return smoothstep(r,r*.74,d)*(.75+.35*smoothstep(r*.3,r*.9,d)); }
vec3 sky(vec3 ro, vec3 rd){
  float lift=since>0.? smoothstep(0.,.6,since):0.;
  vec3 c=mix(vec3(.050,.020,.070), vec3(.004,.008,.034), smoothstep(-.05,.45,rd.y)); c+=vec3(.09,.028,.045)*exp(-pow((rd.y+.04)*7.,2.));
  if(rd.z<-.05){
    // 远处的摩天轮
    float t=(-5.2-ro.z)/rd.z; vec2 p=(ro+rd*t).xy-vec2(1.55,.55); float r=length(p), a=atan(p.y,p.x)+.05*T;
    if(r<1.75){ for(int ring=0;ring<2;ring++){ float rr=ring==0?1.42:.86, n=ring==0?44.:26.; float s=2.*PI/n, j=floor(a/s+.5); vec2 q=vec2(cos(j*s-.05*T),sin(j*s-.05*T))*rr;
          vec3 col=mod(j,3.)<1.?vec3(1.,.35,.5):mod(j,3.)<2.?vec3(1.,.75,.35):vec3(.35,.7,1.);
          c+=col*disc(length(p-q),ring==0?.042:.032)*(1.1+lift*.9);
          c+=vec3(.16,.13,.3)*smoothstep(.014,.004,abs(r-rr))*.7; }
      float sa=2.*PI/12., j=floor(a/sa+.5); c+=vec3(.12,.1,.24)*smoothstep(.012,.003,abs(sin(a-j*sa))*r)*step(r,1.42)*.55; c+=vec3(1.,.6,.3)*disc(r,.1)*.8; }
    // 两层摊位灯火的光斑
    for(int L=0;L<2;L++){ float z=L==0?-2.3:-3.7; float tt=(z-ro.z)/rd.z; vec2 w=(ro+rd*tt).xy; float cell=L==0?.23:.19; vec2 g=floor(w/cell);
      for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 id=g+vec2(i,j); float h=h21(id+float(L)*37.); if(h>.4) continue; vec2 cc=(id+vec2(h21(id+3.1),h21(id+9.7)))*cell;
          if(cc.y>.42+.2*h21(id+1.7)||cc.y<-.75) continue; float m=h21(id+5.5); vec3 col=m<.55?vec3(1.,.55,.16):m<.75?vec3(1.,.28,.3):m<.9?vec3(.25,.65,1.):vec3(1.,.85,.6);
          c+=col*disc(length(w-cc), (L==0?.038:.026)*(.55+h21(id+2.2)))*(.18+.6*pow(h21(id+8.8),2.))*(1.+lift*.5); } }
    // 远处帐篷顶的剪影和门口的暖光
    float tt=(-4.4-ro.z)/rd.z; vec2 w=(ro+rd*tt).xy; float u=w.x/1.05, idx=floor(u), f=fract(u)-.5, hh=h11(idx+4.);
    float roof=-.3+.3*hh+.34*pow(1.-abs(f)*2.,1.35), eave=-.3+.3*hh-.035*abs(sin(u*PI*7.)); float cover=smoothstep(.012,-.012,w.y-max(roof,eave+.035));
    if(cover>0.){ vec3 tent=mix(vec3(.04,.014,.04),vec3(.085,.022,.035),smoothstep(.35,.65,abs(fract(f*3.5+.5*w.y*sign(f))-.5)*2.)); tent*=.55+.7*smoothstep(-.7,.2,w.y);
      tent+=vec3(1.,.45,.12)*.3*exp(-pow((w.y+.55)*3.,2.))*smoothstep(.4,.05,abs(f)); c=mix(c,tent,.94*cover); }
    vec2 lp=vec2((fract(u*9.)-.5)/9.*1.05, w.y-(eave+.02)); c+=vec3(1.,.66,.3)*disc(length(lp),.017)*.9;
  }
  return c;
}
vec3 env(vec3 ro, vec3 rd){
  vec3 c=sky(ro,rd);
  c+=vec3(.55,.3,.14)*pow(max(dot(rd,normalize(vec3(-.55,.6,.7))),0.),6.)*.9;       // 摊子前面的暖灯
  c+=vec3(.12,.2,.5)*pow(max(dot(rd,normalize(vec3(.8,.3,-.3))),0.),4.)*.6;
  if(rd.y<0.) c=mix(c,vec3(.05,.022,.012),smoothstep(0.,-.35,rd.y));
  return c+bulbs(ro,rd,1e3);
}

float star(vec2 p, float r){ const vec2 k1=vec2(.809016994,-.587785252), k2=vec2(-.809016994,-.587785252); p.x=abs(p.x); p-=2.*max(dot(k1,p),0.)*k1; p-=2.*max(dot(k2,p),0.)*k2; p.x=abs(p.x); p.y-=r; vec2 ba=.45*vec2(-k1.y,k1.x)-vec2(0,1); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }

// 取材质：底色、金属度、粗糙度，法线写回世界系
void material(inout Hit H, vec3 p, out vec3 al, out float metal, out float rough){
  int i=H.id; al=vec3(.5); metal=0.; rough=.5;
  if(i<NC){
    vec3 lp=H.lp, n=H.n; float hh=lp.y/(CH*.5), ang=atan(lp.z,lp.x), seed=float(i)*7.3;
    vec3 rad=normalize(vec3(lp.x,0.,lp.z)+1e-6);
    bool gold=i==NC-1;
    vec3 paint=i<3?vec3(.86,.47,.015):i<9?vec3(.012,.115,.47):vec3(.62,.018,.012); vec3 cream=vec3(.82,.72,.5);
    float wear=fbm(vec2(ang*9.+seed,lp.y*140.));
    if(H.part==0){
      float edge=abs(hh);
      if(edge>.8){ al=vec3(.62,.6,.57); metal=1.; rough=.2+.2*wear; float s=sin((edge-.8)*PI/.2*3.); n=normalize(rad+vec3(0.,sign(hh)*s*.55,0.)); if(edge>.95) n=normalize(rad+vec3(0.,sign(hh)*(edge-.95)*18.,0.)); }
      else {
        al=paint; rough=.16+.14*wear;
        if(edge>.57&&edge<.69) al=cream;
        if(edge>.73&&edge<.76) al=cream*.9;
        float su=mod(ang+PI/3.,2.*PI/3.)-PI/3.; vec2 sp=vec2(su*CR,lp.y);
        float d=length(sp)-.027; if(d<0.) al=cream; if(star(sp,.0225)<0.) al=i<3?vec3(.6,.03,.02):paint*.85;
        if(length(vec2((abs(su)-1.047)*CR,lp.y))<.008) al=cream;
        float chip=smoothstep(.83,.9,wear+.2*smoothstep(.5,.8,edge)); if(chip>0.){ al=mix(al,vec3(.5,.47,.43),chip); metal=chip; }
        n=normalize(rad+vec3(vn(vec2(ang*14.+seed,lp.y*90.))-.5,0.,vn(vec2(ang*14.,lp.y*90.+seed))-.5)*.07);
      }
      if(gold){ al=edge>.57&&edge<.69?vec3(.55,.03,.02):vec3(1.,.68,.2); metal=edge>.57&&edge<.69?0.:.86; rough=.16+.1*wear; float su=mod(ang+PI/3.,2.*PI/3.)-PI/3.; if(star(vec2(su*CR,lp.y),.026)<0.){ al=vec3(.55,.03,.02); metal=0.; } }
    } else {
      float rr=length(lp.xz)/CR; al=gold?vec3(1.,.7,.25):vec3(.64,.62,.58); metal=1.; rough=.32+.2*wear;
      float slope=rr>.88? (rr-.94)*9. : rr>.5&&rr<.82? sin((rr-.5)*PI/.16)*.4 : 0.;
      n=normalize(vec3(0.,sign(lp.y),0.)+rad*slope*.9);
      if(rr>.82&&rr<.88) al*=.55;
    }
    H.n=rot(uQ[i],n);
  } else if(i==19){
    vec3 d=normalize(H.lp);
    float ph=atan(d.z,d.x), seam=d.y-.46*cos(2.*ph), grain=fbm(vec2(ph*40.,d.y*40.));
    al=mix(vec3(.46,.035,.022),vec3(.58,.07,.03),grain); rough=.42+.15*grain;
    float sl=abs(seam)/sqrt(1.+pow(.92*sin(2.*ph),2.)*3.);
    if(sl<.02) al*=.35; if(sl>.04&&sl<.14&&fract(ph*13.+seam*2.6*sign(seam))<.34){ al=vec3(.86,.77,.55); rough=.6; }
  } else if(i==20){ al=vec3(1.,.63,.22); metal=1.; rough=.14+.2*fbm(H.lp.xy*180.); if(abs(H.lp.y+.03)<.006||abs(H.lp.y-.03)<.003) { al*=.6; } H.n=rot(uQ[20],H.n); }
  else if(i==21){
    vec2 w=vec2(p.x, abs(H.n.y)>.5?p.z:p.y); float warp=fbm(w*vec2(3.,18.))*2.2, g=fbm(vec2(w.x*2.2,w.y*70.+warp*5.)), line=smoothstep(.35,.5,abs(fract(w.y*38.+warp)-.5));
    al=mix(vec3(.23,.095,.033),vec3(.46,.23,.085),g); al*=1.-.3*line; float seamz=abs(mod(w.y+.085,.085)-.0425); if(seamz>.0412) al*=.35;
    al*=.8+.4*vn(w*vec2(1.3,6.)); rough=.24+.3*fbm(w*30.);
  } else if(i==22){ al=vec3(.085,.035,.02)*(.7+.8*fbm(p.xy*vec2(40.,6.))); rough=.5; }
  else if(i==23){ al=vec3(.4,.28,.13)*(.6+.8*step(.5,fract(p.y*140.+p.x*160.))); rough=.7; }
  else if(i==24||i==25){
    float s=mod(floor(p.x/.13),2.); al=s<.5?vec3(.52,.018,.02):vec3(.76,.62,.4); rough=.85; al*=.85+.3*vn(p.xy*vec2(600.,600.));
    float e=i==24?abs(p.y+.092):abs(p.y-awnEdge(p.x)-.012); if(e<.0075){ al=vec3(.9,.55,.09); rough=.3; metal=.7; }
  }
}

vec3 lights(vec3 p, vec3 n, vec3 v, vec3 al, float metal, float rough, vec3 L, float vis){
  float shin=2./max(rough*rough*rough,.002); vec3 F0=mix(vec3(.045),al,metal), dif=al*(1.-metal), c=vec3(0);
  vec3 key=vec3(1.,.8,.56)*2.5*(1.+(since>0.?.18*smoothstep(0.,.3,since):0.));
  float nl=max(dot(n,L),0.); if(nl>0.&&vis>0.){ vec3 h=normalize(L+v); c+=vis*key*nl*(dif+F0*pow(max(dot(n,h),0.),shin)*min(shin+2.,400.)/8.); }
  vec3 Lr=normalize(vec3(.75,.35,-.55)); float nr=max(dot(n,Lr),0.); { vec3 h=normalize(Lr+v); c+=vec3(.2,.38,1.)*1.7*nr*(dif+F0*pow(max(dot(n,h),0.),shin*.5)*min(shin,200.)/8.); }
  for(int j=0;j<3;j++){ int bi=2+j*4; float pw=bulbPow(bi); vec3 bp=vec3(-.6+float(j)*.75,pivot.y-.09,.2), d=bp-p; float d2=dot(d,d); d/=sqrt(d2); float nd=max(dot(n,d),0.);
    vec3 h=normalize(d+v); c+=vec3(1.,.55,.22)*pw*.17/(.12+d2)*nd*(dif+F0*pow(max(dot(n,h),0.),shin)*min(shin,300.)/8.); }
  return c;
}

void main(){
  vec2 px=gl_FragCoord.xy, base=vec2(h21(px),h21(px+19.19));
  vec2 j=r2(k,base), l=r2(k,base.yx+.37), s=r2(k,fract(base*7.13)), g=r2(k,fract(base*3.71+.5));
  vec2 u=((px+j-.5)*2.-R)/R.y; vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc);
  vec3 fp=cP+rd*(focus/dot(rd,cZ)); float la=l.y*2.*PI; vec3 ro=cP+(cX*cos(la)+cY*sin(la))*sqrt(l.x)*aper; rd=normalize(fp-ro);
  Hit H; H.t=60.; H.id=-1; scene(ro,rd,H,true);
  vec3 col;
  if(H.id<0) col=sky(ro,rd)+bulbs(ro,rd,1e3);
  else{
    vec3 p=ro+rd*H.t, al; float metal, rough; material(H,p,al,metal,rough); vec3 n=H.n, v=-rd; if(dot(n,v)<0.) n=normalize(n-2.*dot(n,v)*v*.9);
    vec3 L=normalize(vec3(-.5,.72,.6)+sphereDir(s)*.11);
    float vis=blocked(p+n*.0012,L,3.)?0.:1.;
    col=lights(p,n,v,al,metal,rough,L,vis);
    vec3 ad=normalize(n+sphereDir(g)*.999); float ao=blocked(p+n*.0012,ad,.16)?0.:1.;
    col+=al*(1.-metal)*(mix(vec3(.045,.05,.12),vec3(.16,.12,.14),n.y*.5+.5)*(.25+.75*ao)+vec3(.11,.05,.016)*max(-n.y,0.)*ao);
    if(i24(H.id)) col+=al*vec3(1.,.55,.25)*.16*(1.+(since>0.?smoothstep(0.,.4,since):0.))*(H.id==25?1.3:1.)*(.4+.6*n.z);
    if(H.id!=24&&H.id!=25){
      vec3 F0=mix(vec3(.045),al,metal); float fr=pow(1.-max(dot(n,v),0.),5.); vec3 F=F0+(1.-F0)*fr*(1.-rough);
      vec3 rr=normalize(reflect(rd,n)+sphereDir(r2(k,fract(base*5.31+.21)))*rough*rough*.9); if(dot(rr,n)<0.) rr=reflect(rr,n);
      Hit G; G.t=8.; G.id=-1; scene(p+n*.0012,rr,G,false); vec3 rc;
      if(G.id<0) rc=env(p,rr); else { vec3 q=p+rr*G.t, a2; float m2,r2_; material(G,q,a2,m2,r2_); rc=lights(q,G.n,-rr,a2,m2,max(r2_,.4),L,.8)+a2*.07+bulbs(p,rr,G.t); }
      col+=F*rc*(metal>.5?1.:(1.-rough))*(.45+.55*ao);
    }
    col+=bulbs(ro,rd,H.t);
  }
  o=vec4(col/N,1./N);
}`.replace('if(i24(H.id))', 'if(H.id==24||H.id==25)');
