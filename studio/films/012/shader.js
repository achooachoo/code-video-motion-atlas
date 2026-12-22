// 012：玻璃字 SODA。一个片元着色器画完整个台面。
export const FS = `
uniform vec2 R; uniform float T, Lever, Fizz, Dew, Straw, StrawA;
uniform vec4 Lv, Drop, Cap0, Cap1, Cap2, Cap3;
uniform vec3 Eye, Fw, Rt, Up; uniform float Foc; uniform int Z0;
out vec4 o;
const float W=.215, HD=.25, RR=.17, WALL=.055;
const vec3 L=normalize(vec3(-.58,.56,.59));
const float WZ=-.95;
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float sg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
// 一段圆弧的距离：从角度 a0 起逆时针扫过 sw
float arc(vec2 p, vec2 c, float r, float a0, float sw){ vec2 q=p-c; float a=mod(atan(q.y,q.x)-a0, 6.2831853);
  if(a<=sw) return abs(length(q)-r);
  return min(length(q-r*vec2(cos(a0),sin(a0))), length(q-r*vec2(cos(a0+sw),sin(a0+sw)))); }
float LX(int i){ return i==0?-2.66:i==1?-1.30:i==2?.08:1.58; }
// 四个字母的笔画外形（字母局部坐标，高从 -1 到 1）
float letter(int i, vec2 p){
  if(abs(p.x)>.95 || abs(p.y)>1.2) return max(abs(p.x)-.8, abs(p.y)-1.02);
  float c;
  if(i==0) c=min(arc(p,vec2(0,.395),.395,.42,4.292), arc(p,vec2(0,-.395),.395,3.562,4.292));
  else if(i==1) c=abs(sg(p,vec2(0,-.43),vec2(0,.43))-.36);
  else if(i==2){ vec2 q=p+vec2(.05,0);
    c=min(sg(q,vec2(-.36,-.79),vec2(-.36,.79)), min(sg(q,vec2(-.36,.79),vec2(.02,.79)), sg(q,vec2(-.36,-.79),vec2(.02,-.79))));
    c=min(c, min(arc(q,vec2(.02,.33),.46,0.,1.5708), arc(q,vec2(.02,-.33),.46,4.7124,1.5708)));
    c=min(c, sg(q,vec2(.48,-.33),vec2(.48,.33))); }
  else { c=min(sg(p,vec2(-.12,.79),vec2(.12,.79)), min(sg(p,vec2(-.12,.79),vec2(-.54,-.79)), sg(p,vec2(.12,.79),vec2(.54,-.79))));
    c=min(c, sg(p,vec2(-.34,-.43),vec2(.34,-.43))); }
  return c-W;
}
vec2 lp2(int i, vec3 p){ return p.xy-vec2(LX(i), 1.1+Drop[i]); }
float ext(float d2, float z, float hd, float r){ vec2 w=vec2(d2+r, abs(z)-(hd-r)); return min(max(w.x,w.y),0.)+length(max(w,0.))-r; }
float glassOne(int i, vec3 p){ return ext(letter(i,lp2(i,p)), p.z, HD, RR); }
float rbox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cyl(vec3 p, float r, float h){ vec2 d=vec2(length(p.xz)-r, abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float cap(vec3 p, vec4 c){ vec3 q=p-c.xyz; if(dot(q,q)>.09) return length(q)-.2;
  float ca=cos(c.w), sa=sin(c.w); q.xy=mat2(ca,sa,-sa,ca)*q.xy; q.yz=mat2(.96,.28,-.28,.96)*q.yz;
  float a=atan(q.z,q.x); float r=.135+.010*cos(a*18.)*step(q.y,.0);
  return cyl(q, r, .042)-.012; }
float nx(int i){ return i==2?LX(2)-.22:LX(i); }
// 不透明的东西：底座、管子、龙头、瓶盖、吸管。返回 (距离, 材料)
vec2 solid(vec3 p){
  vec2 r=vec2(1e9,0.); float d;
  for(int i=Z0;i<4;i++){
    float x=LX(i);
    d=rbox(p-vec3(x,.06,0.), vec3(i==3?.76:.50, .068, .34), .05); if(d<r.x) r=vec2(d,1.);
    d=cyl(p-vec3(nx(i), 2.11+Drop[i], 0.), .10, .055)-.008; if(d<r.x) r=vec2(d,1.);
  }
  d=sg3(p, vec3(-2.66,.075,-.5), vec3(2.95,.075,-.5))-.072; if(d<r.x) r=vec2(d,1.);
  d=cyl(p-vec3(2.68,.5,-.12), .11, .5)-.012; if(d<r.x) r=vec2(d,1.);
  d=cyl(p-vec3(2.68,.05,-.12), .24, .045)-.012; if(d<r.x) r=vec2(d,1.);
  d=sg3(p, vec3(2.68,1.06,-.12), vec3(2.68,1.06,.02))-.17; if(d<r.x) r=vec2(d,1.);
  vec3 a=vec3(2.68,1.12,.08), b=a+vec3(sin(Lever),cos(Lever),0.)*.58;
  d=sg3(p,a,b)-.05; if(d<r.x) r=vec2(d,1.);
  d=length(p-b)-.17; if(d<r.x) r=vec2(d,2.);
  d=cap(p,Cap0); if(d<r.x) r=vec2(d,3.);
  d=cap(p,Cap1); if(d<r.x) r=vec2(d,3.);
  d=cap(p,Cap2); if(d<r.x) r=vec2(d,3.);
  d=cap(p,Cap3); if(d<r.x) r=vec2(d,3.);
  if(Straw<2.){ vec3 s0=vec3(LX(1), 2.05+Straw, 0.), s1=s0+vec3(sin(StrawA), cos(StrawA), .05)*.78; d=sg3(p,s0,s1)-.052; if(d<r.x) r=vec2(d,4.); }
  return r;
}
vec2 scene(vec3 p){
  vec2 r=solid(p);
  for(int i=Z0;i<4;i++){ float d=glassOne(i,p); if(d<r.x) r=vec2(d, 10.+float(i)); }
  return r;
}
// 摄影棚的反射环境：左上一块大柔光箱，右边一条灯带
vec3 env(vec3 d){
  vec3 c=mix(vec3(.05,.36,.40), vec3(.55,.75,.78), smoothstep(-.1,.8,d.y));
  c=mix(c, vec3(.75,.74,.70), smoothstep(-.02,-.25,d.y));
  float box=smoothstep(.10,.0,max(abs(d.x+.55)-.22, abs(d.y-.42)-.26))*step(0.,d.z+.2);
  float mull=1.-.8*smoothstep(.02,.008,min(abs(d.x+.55),abs(d.y-.42)));
  c=mix(c, vec3(3.2,3.1,2.9)*mull, box);
  c=mix(c, vec3(2.0), smoothstep(.06,.0,abs(d.x-.78)-.05)*smoothstep(.75,.35,abs(d.y-.15)));
  return c;
}
float surf(int i, float x){
  float l=Lv[i]; float since=max(0.,T-(1.15+float(3-i)*.065));
  float a=.13*exp(-since*3.2)*step(-1.0,l);
  return l + a*sin(x*6.+since*17.+float(i)) + a*.5*sin(x*13.-since*23.);
}
// 台面和背景墙（含阳光影子和彩色光斑）
vec3 planes(vec3 ro, vec3 rd){
  float tw=(WZ-ro.z)/rd.z; float tc=rd.y<0.? -ro.y/rd.y : 1e9;
  bool floorHit = tc<tw;
  float t=floorHit?tc:tw; vec3 p=ro+rd*t;
  // 朝太阳走，看在字母所在的几层薄片上挡不挡
  vec3 sh=vec3(1.);
  for(int k=Z0;k<3;k++){
    float zk=float(k-1)*.17; float s=(zk-p.z)/L.z; if(s<=0.) continue;
    vec3 q=p+L*s; float pen=.012+.03*s;
    for(int i=Z0;i<4;i++){
      vec2 u=lp2(i,q); if(abs(u.x)>1.||abs(u.y)>1.25) continue;
      float d=letter(i,u); float in_=smoothstep(pen,-pen,d); if(in_<=0.) continue;
      float wet=smoothstep(.04,-.04,u.y-surf(i,u.x))*smoothstep(.02,-.05,d+WALL);
      float ripple=noise(q.xy*9.+vec2(0.,-T*2.5));
      vec3 liq=vec3(1.45,.52,.05)*(.55+.9*ripple*ripple);
      vec3 gls=vec3(.62,.80,.80) + vec3(1.1)*smoothstep(.035,.0,abs(d+.045));
      vec3 through=mix(gls, liq, wet);
      sh=min(sh, mix(vec3(1.), through, in_));
    }
    vec2 b=q.xy-vec2(2.68,.55); sh*=mix(1., .72, smoothstep(pen,-pen, max(abs(b.x)-.12, abs(b.y)-.58)));
    for(int i=Z0;i<4;i++){ vec2 bb=q.xy-vec2(LX(i),.05); sh*=mix(1.,.75, smoothstep(pen,-pen, max(abs(bb.x)-(i==3?.76:.5), abs(bb.y)-.09))); }
  }
  vec3 col;
  if(floorHit){
    float sp=noise(p.xz*38.)*.5+noise(p.xz*11.)*.5;
    vec3 alb=vec3(.80,.78,.74)*(.965+.07*sp);
    float ao=1.;
    for(int i=Z0;i<4;i++){ vec2 q=vec2(abs(p.x-LX(i))-(i==3?.76:.5), abs(p.z)-.34); float d=length(max(q,0.)); ao*=1.-.35*exp(-d*9.); }
    ao*=1.-.3*exp(-max(length(p.xz-vec2(2.68,-.12))-.24,0.)*9.);
    ao*=1.-.3*exp(-max(p.z-WZ,0.)*7.);
    col=alb*(vec3(.36,.41,.46) + vec3(.80,.74,.64)*sh*L.y/.56)*ao;
    // 台面上淡淡的倒影
    vec3 rr=reflect(rd, vec3(0,1,0)); float s=(.2-p.z)/rr.z;
    if(s>0.){ vec3 q=p+rr*s;
      for(int i=Z0;i<4;i++){ vec2 u=lp2(i,q); float d=letter(i,u); if(d<.06){
        float wet=smoothstep(.05,-.05,u.y-surf(i,u.x));
        vec3 rc=mix(vec3(.45,.72,.74), vec3(1.0,.42,.02), wet);
        col=mix(col, rc, .20*smoothstep(.06,-.03,d)*exp(-q.y*1.7)); } } }
    // 瓶盖的影子
    vec4 cs[4]=vec4[4](Cap0,Cap1,Cap2,Cap3);
    for(int i=Z0;i<4;i++){ vec3 c=cs[i].xyz; vec2 at=c.xz - L.xz*(c.y/L.y); float d=length((p.xz-at)*vec2(1.,1.2)); col*=1.-.38*smoothstep(.17+.06*c.y,.05,d)*step(c.y,3.); }
  } else {
    float g=noise(p.xy*60.);
    vec3 alb=vec3(.020,.43,.47)*(.97+.06*g);
    float lum=clamp(dot(sh,vec3(.33)),0.,1.); sh=mix(vec3(lum), clamp(sh,0.,1.25), .14); sh=mix(vec3(1.),sh,.85);
    float fall=1.-.10*length((p.xy-vec2(-1.6,1.9))*vec2(.18,.3));
    float ao=1.-.28*exp(-max(p.y,0.)*6.);
    col=alb*(vec3(.55,.62,.68) + vec3(.78,.74,.66)*sh)*fall*ao;
  }
  return col;
}
vec3 bubbles(vec2 u, float seed){
  float add=0.;
  for(int k=Z0;k<2;k++){
    float cs=k==0?.115:.062; float sp=k==0?.55:.36;
    vec2 q=u+vec2(seed+float(k)*3.1, -T*sp); vec2 id=floor(q/cs); vec2 f=q/cs-id;
    float h=hash(id+seed); if(h<.45) continue;
    vec2 c=vec2(.3+.4*hash(id*1.7)+.10*sin(T*9.+h*20.), .3+.4*hash(id*2.9));
    float r=.10+.20*fract(h*13.); float d=length(f-c);
    add+=smoothstep(.05,0.,abs(d-r))*.55 + smoothstep(r*.45,0.,length(f-c-vec2(-.35,.35)*r))*1.1;
  }
  return vec3(1.,.82,.45)*add;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-R*.5)/(R.x*.5);
  vec3 rd=normalize(Fw*Foc + Rt*uv.x + Up*uv.y), ro=Eye;
  float t=(ro.z-2.6)/(-rd.z), tMax=(WZ-ro.z)/rd.z; if(rd.y<0.) tMax=min(tMax, -ro.y/rd.y);
  float m=0.; bool hit=false;
  for(int i=Z0;i<110;i++){
    vec3 p=ro+rd*t; vec2 h=scene(p);
    if(h.x<.0012){ hit=true; m=h.y; break; }
    t+=h.x*.85; if(t>tMax) break;
  }
  vec3 col=vec3(0); vec3 bro=ro, brd=rd; vec3 mul=vec3(1.), add=vec3(0.); bool needBg=true;
  if(hit){
    vec3 p=ro+rd*t; int gi=m>9.?int(m-10.):-1;
    vec3 n=vec3(0.);
    for(int k=Z0;k<4;k++){ vec3 e=.5773*(2.*vec3((((k+3)>>1)&1),((k>>1)&1),(k&1))-1.); float d= gi<0? solid(p+e*.0018).x : glassOne(gi,p+e*.0018); n+=e*d; }
    n=normalize(n); vec3 rf=reflect(rd,n); float cs=clamp(-dot(rd,n),0.,1.); float fr=.045+.955*pow(1.-cs,4.);
    if(gi<0){
      needBg=false;
      float dif=max(dot(n,L),0.), sky=.5+.5*n.y; float spec=pow(max(dot(rf,L),0.),60.);
      if(m<1.5){ col=env(rf)*vec3(.82,.85,.88)*.78 + spec*2.; col*=.55+.45*smoothstep(-.02,.25,p.y); }
      else if(m<2.5){ col=vec3(.62,.012,.02)*(dif*1.1+.35+.2*sky) + env(rf)*fr*.6 + spec*1.6; }
      else if(m<3.5){ col=vec3(.55,.01,.015)*(dif*1.0+.35+.2*sky) + env(rf)*(fr+.10)*.6 + spec*1.2; }
      else { float s=step(.5, fract((p.y-Straw)*7.+(p.x)*5.)); col=mix(vec3(.82,.8,.76), vec3(.65,.015,.02), s)*(dif*.8+.4+.15*sky) + spec*.8; }
    } else {
      // 走进玻璃：量一量穿过多少液体、多少玻璃壁
      vec3 d2=normalize(mix(rd, refract(rd,n,.75), .55));
      float ds=.017, liq=0., wall=0.; vec3 q=p+d2*.008, first=vec3(0); bool got=false;
      for(int k=Z0;k<70;k++){
        float g=glassOne(gi,q); if(g>.004) break;
        vec2 u=lp2(gi,q); float inner=max(letter(gi,u)+WALL, abs(q.z)-(HD-WALL));
        if(inner<0. && u.y<surf(gi,u.x)){ if(!got){ got=true; first=q; } liq+=ds; }
        else if(inner>=0.) wall+=ds;
        q+=d2*ds;
      }
      vec2 u=lp2(gi,p); float d2f=letter(gi,u);
      vec3 tint=exp(-min(wall,.6)*vec3(2.3,.55,.75));
      bro=q; brd=normalize(rd+vec3(n.x,n.y,0.)*.22);
      mul=tint*(1.-fr*.8);
      // 外轮廓和内壁两道线，空杯时字形靠它们认
      float edge=smoothstep(-.035,-.004,d2f)*step(.3,n.z+.6);
      mul*=1.-.55*edge;
      float il=smoothstep(.014,.0,abs(d2f+WALL+.006))*smoothstep(.6,.95,n.z);
      add+=vec3(.75,.95,.95)*il*.55*(.6+.4*noise(u*5.));
      if(got){
        vec2 lu=lp2(gi,first); float sf=surf(gi,lu.x);
        float a=1.-exp(-liq*17.);
        float depth=smoothstep(.02,.34,liq);
        vec3 lc=mix(vec3(1.0,.50,.015), vec3(.83,.155,.0), depth);
        float side=clamp(.62 - letter(gi,lu+vec2(.11,-.09))*-1.2, .0,1.);
        lc*=.82+.45*smoothstep(-.25,.0,letter(gi,lu+vec2(-.10,.10)));
        lc*=1.+.35*smoothstep(-.3,0.,letter(gi,lu+vec2(.14,-.10)))*vec3(1.,.9,.4);
        lc+=bubbles(lu, float(gi)*7.3)*Fizz*.55;
        float foamH=.075+.05*Fizz*exp(-max(0.,T-1.7)*1.5);
        float fz=smoothstep(sf-foamH-.02, sf-foamH+.02, lu.y + .022*(noise(lu*26.+T*1.3)-.5));
        float fb=noise(lu*48.+vec2(T*.7,-T*2.))*.6+noise(lu*90.)*.4;
        lc=mix(lc, vec3(1.0,.82,.50)*(.72+.45*fb), fz); a=max(a,fz);
        add+=lc*a*(1.-fr*.55)*(tint*.35+.65); mul*=(1.-a);
      }
      add+=env(rf)*fr*1.05 + pow(max(dot(rf,L),0.),120.)*5.;
      // 冷气凝的水珠
      if(Dew>0. && n.z>.5){
        float cs2=.085; vec2 id=floor(u/cs2+float(gi)*11.); vec2 f=fract(u/cs2+float(gi)*11.);
        float h=hash(id); vec2 c=vec2(.3+.4*hash(id+3.1), .3+.4*hash(id+7.7));
        float r=(.09+.17*fract(h*7.))*smoothstep(0.,.3,Dew-fract(h*3.)*.7);
        float dd=length(f-c); if(h>.52 && dd<r){ vec2 v=(f-c)/r;
          float hl=smoothstep(.42,.0,length(v-vec2(-.42,.45))); float low=smoothstep(.2,1.,dot(v,vec2(.6,-.8)));
          add=add*(1.-.22*(1.-low)*smoothstep(.6,1.,dd/r)) + vec3(1.7)*hl + vec3(.35,.3,.2)*low*.7; }
      }
    }
  }
  if(needBg) col=planes(bro,brd)*mul+add;
  col=mix(col, .82+.18*(1.-exp(-(col-.82)/.18)), step(.82,col));
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy+fract(T)*91.)-.5)*.010;
  o=vec4(col,1.);
}`.replace('float LX(int i)', 'float sg3(vec3 p, vec3 a, vec3 b){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }\nfloat LX(int i)');
