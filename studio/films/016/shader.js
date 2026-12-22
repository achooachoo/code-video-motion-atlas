// 016：气球字。字宽、笔重、斜度是三个量，笔画中心线按它们逐帧摆放。
export const FS = `
uniform vec2 R; uniform float T, Wd, Rad, Sl, Adv, Pump, Puff, Jig;
uniform vec3 Eye, Fw, Rt, Up; uniform float Foc; uniform int Z0;
out vec4 o;
const vec3 L=normalize(vec3(-.55,.70,.55));
const float H=2.65, BZ=-1.6, CX=.55;
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float sg3(vec3 p, vec3 a, vec3 b){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
// 一段笔画：端点是字母局部坐标（x 以字心为零，y 从基线 0 到 1），按字宽和斜度摆
vec3 pt(int i, vec2 a){
  float x=CX+(float(i)-1.5)*Adv + a.x*Wd, y=Rad+a.y*H;
  float wob=Jig*sin(T*31.+float(i)*1.7);
  return vec3(x+(Sl+wob)*a.y*H, y, 0.);
}
float seg(vec3 p, int i, vec2 a, vec2 b){
  vec3 A=pt(i,a), B=pt(i,b); vec3 pa=p-A, ba=B-A; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  // 气球：中段略鼓，两头略收
  return length(pa-ba*h) - Rad*(.93+.09*sin(h*3.14159));
}
float arcs(vec3 p, int i, vec2 c, vec2 r, float a0, float a1){
  float d=1e9; vec2 prev=c+r*vec2(cos(a0),sin(a0));
  for(int k=Z0+1;k<=18;k++){ float a=mix(a0,a1,float(k)/18.); vec2 q=c+r*vec2(cos(a),sin(a));
    vec3 A=pt(i,prev), B=pt(i,q); d=min(d, sg3(p,A,B)-Rad*.93); prev=q; }
  return d;
}
float letter(vec3 p, int i){
  float d; float k=Rad*.32;
  if(i==0){ // P
    d=seg(p,0,vec2(-.40,0.),vec2(-.40,1.));
    d=smin(d,seg(p,0,vec2(-.40,1.),vec2(.04,1.)),k);
    d=min(d,arcs(p,0,vec2(.04,.745),vec2(.46,.255),1.5708,-1.5708));
    d=min(d,seg(p,0,vec2(.04,.49),vec2(-.40,.49)));
  } else if(i==1){ // U
    d=seg(p,1,vec2(-.46,.30),vec2(-.46,1.));
    d=min(d,arcs(p,1,vec2(0.,.30),vec2(.46,.30),3.14159,6.28318));
    d=min(d,seg(p,1,vec2(.46,.30),vec2(.46,1.)));
  } else {
    d=seg(p,i,vec2(-.36,0.),vec2(-.36,1.));
    d=smin(d,seg(p,i,vec2(-.36,1.),vec2(.42,1.)),k);
    d=smin(d,seg(p,i,vec2(-.36,.53),vec2(.30,.53)),k);
  }
  // 打结的气嘴
  vec3 tip=pt(i, i==1?vec2(-.46,1.):vec2(i==0?-.40:-.36,1.));
  d=smin(d, length(p-tip-vec3(0.,Rad*1.18,0.))-Rad*.20, Rad*.45);
  return d;
}
float balloons(vec3 p){
  float d=1e9;
  for(int i=Z0;i<4;i++){
    float x=CX+(float(i)-1.5)*Adv + Sl*(p.y-Rad);
    float bound=max(abs(p.x-x)-(.62*Wd+Rad*1.6), max(abs(p.z)-Rad*1.6, p.y-(H+Rad*3.2)));
    if(bound>1.3){ d=min(d,bound); continue; }
    d=min(d,letter(p,i));
  }
  return d;
}
float cylY(vec3 p, float r, float h){ vec2 d=vec2(length(p.xz)-r, abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float rbox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
const float PX=-3.90;
vec2 pump(vec3 p){
  vec2 r=vec2(1e9,0.); float d;
  vec3 q=p-vec3(PX,0.,.35);
  d=cylY(q-vec3(0,.95,0),.27,.86)-.025; if(d<r.x) r=vec2(d,1.);
  d=cylY(q-vec3(0,1.86,0),.31,.07)-.015; if(d<r.x) r=vec2(d,2.);
  d=cylY(q-vec3(0,.16,0),.34,.06)-.015; if(d<r.x) r=vec2(d,2.);
  d=rbox(q-vec3(0,.06,0), vec3(.75,.065,.22), .05); if(d<r.x) r=vec2(d,2.);
  float hy=2.20+Pump*.85;
  d=cylY(q-vec3(0,(1.9+hy)*.5,0),.055,max(0.,(hy-1.9)*.5)); if(d<r.x) r=vec2(d,3.);
  d=sg3(q, vec3(-.50,hy,0), vec3(.50,hy,0))-.115; if(d<r.x) r=vec2(d,4.);
  // 软管
  vec3 end=pt(0,vec2(-.40,0.)); end.z=0.;
  vec3 a=vec3(PX+.25,.32,.35), m=vec3(mix(PX,end.x,.45),.075,.75), m2=vec3(end.x-.55,.075,.45);
  d=min(sg3(p,a,m), min(sg3(p,m,m2), sg3(p,m2,end+vec3(-Rad*.6,0.,0.))))-.065; if(d<r.x) r=vec2(d,5.);
  return r;
}
vec2 map(vec3 p){
  vec2 r=pump(p);
  float d=balloons(p); if(d<r.x) r=vec2(d,10.);
  return r;
}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.93,.42,.55), vec3(1.0,.82,.85), smoothstep(-.1,.8,d.y));
  c=mix(c, vec3(.80,.36,.48), smoothstep(-.05,-.4,d.y));
  float box=smoothstep(.09,.0,max(abs(d.x+.55)-.22, abs(d.y-.48)-.24))*step(0.,d.z);
  c=mix(c, vec3(4.2), box*(1.-.7*smoothstep(.02,.006,min(abs(d.x+.55),abs(d.y-.48)))));
  c=mix(c, vec3(2.0,1.9,1.9), smoothstep(.07,.0,abs(d.x-.80)-.05)*smoothstep(.7,.3,abs(d.y-.1)));
  return c;
}
float shadow(vec3 p){
  float res=1., t=.05+.05*hash(gl_FragCoord.xy);
  for(int i=Z0;i<80;i++){ float h=map(p+L*t).x; res=min(res, 5.0*h/t); t+=clamp(h,.03,.20); if(res<.002||t>8.) break; }
  return clamp(res,0.,1.);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-R*.5)/(R.x*.5);
  vec3 rd=normalize(Fw*Foc + Rt*uv.x + Up*uv.y), ro=Eye;
  // 背景是一整张弯过来的纸：地面和后墙用圆弧接上
  float tFar=(BZ-.0-ro.z)/rd.z; if(rd.y<0.) tFar=min(tFar, -ro.y/rd.y);
  float t=(ro.z-1.3)/(-rd.z); float m=0.; bool hit=false;
  for(int i=Z0;i<120;i++){
    vec2 h=map(ro+rd*t);
    if(h.x<.0015){ hit=true; m=h.y; break; }
    t+=h.x*.85; if(t>tFar) break;
  }
  if(!hit) t=tFar;
  vec3 p=ro+rd*t, n=vec3(0);
  if(hit){
    for(int k=Z0;k<4;k++){ vec3 e=.5773*(2.*vec3((((k+3)>>1)&1),((k>>1)&1),(k&1))-1.); n+=e*map(p+e*.0018).x; }
    n=normalize(n);
  } else {
    float wz=smoothstep(.55,0.,p.z-BZ), wy=smoothstep(.55,0.,p.y);
    n=normalize(vec3(0., 1.-wz*(1.-wy*.5), wz));
  }
  float sh=shadow(p+n*.01);
  float ao=1.;
  for(int k=Z0+1;k<6;k++){ float h=.09*float(k); ao-=max(0.,h-map(p+n*h).x)*(.55/float(k)); }
  ao=clamp(ao,.35,1.);
  vec3 col;
  if(!hit){
    vec3 alb=vec3(.96,.53,.60)*(.975+.05*noise(p.xy*55.+p.z*40.));
    float fall=1.06-.020*length(p.xy-vec2(-1.6,2.6));
    col=alb*(vec3(.52,.47,.55)*ao + vec3(.62,.58,.52)*max(dot(n,L),.35)*mix(.30,1.,sh))*fall;
    // 红气球反到地上的一点红光
    col+=vec3(.20,.0,.0)*(1.-ao)*.6;
  } else {
    vec3 rf=reflect(rd,n); float cs=clamp(-dot(rd,n),0.,1.); float fr=.05+.95*pow(1.-cs,4.);
    float dif=max(dot(n,L),0.)*mix(.35,1.,sh), wrap=clamp(dot(n,L)*.5+.5,0.,1.);
    float spec=pow(max(dot(rf,L),0.),90.);
    if(m>9.){
      // 乳胶：瘪的时候颜色深，胀开后变薄、透亮
      float thin=smoothstep(.07,.26,Rad);
      vec3 base=mix(vec3(.34,.002,.012), vec3(.72,.008,.022), thin);
      col=base*(.20+.55*wrap*wrap+.55*dif)*ao;
      col+=vec3(.55,.03,.02)*thin*pow(cs,3.)*.30;           // 透过来的光
      col+=vec3(.50,.07,.10)*max(-n.y,0.)*.6;               // 地面粉色反上来
      col+=env(rf)*fr*.80 + vec3(1.)*spec*sh*1.6;
      col+=env(rf)*vec3(1.,.75,.75)*.07;
    } else if(m<1.5){ col=vec3(.03,.42,.50)*(.30+.45*wrap+.6*dif)*ao + env(rf)*(fr*.7+.05) + spec*sh; }
    else if(m<2.5){ col=vec3(.02,.20,.26)*(.4+.4*wrap+.6*dif)*ao + env(rf)*fr*.5 + spec*sh*.6; }
    else if(m<3.5){ col=env(rf)*vec3(.82,.85,.9)*.8*ao + spec*2.; }
    else if(m<4.5){ col=vec3(.90,.60,.04)*(.30+.45*wrap+.55*dif)*ao + env(rf)*(fr*.6+.03) + spec*sh*.8; }
    else { col=vec3(.012,.19,.25)*(.45+.4*wrap+.6*dif)*ao + env(rf)*fr*.35 + spec*sh*.4; }
  }
  col=mix(col, .85+.15*(1.-exp(-(col-.85)/.15)), step(.85,col));
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy+fract(T)*91.)-.5)*.010;
  o=vec4(col,1.);
}`;
