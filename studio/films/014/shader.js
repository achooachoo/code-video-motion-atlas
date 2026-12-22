// 014：黄铜密码锁。卷帘门、车架、铁链、锁身、四个字轮。
export const FS = `
uniform vec2 R; uniform float T, Key, Lift, Swing, Shake, Fall, Leaf;
uniform vec4 Phi; uniform vec3 Eye, Fw, Rt, Up; uniform float Foc; uniform int Z0;
uniform sampler2D Atlas;
out vec4 o;
const vec3 L=normalize(vec3(.66,.55,.50));
const float BZ=-2.25, STEP=.7853982;
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float rbox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cylx(vec3 p, float r, float h){ vec2 d=vec2(length(p.yz)-r, abs(p.x)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sg3(vec3 p, vec3 a, vec3 b){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
float WX(int i){ return -1.71+float(i)*1.14; }
vec3 lockSpace(vec3 p){ // 整把锁被弹簧震一下
  float a=Shake; vec2 q=p.xy-vec2(0.,1.9); q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; return vec3(q+vec2(0.,1.9), p.z); }
float shackle(vec3 p){
  p.y-=Lift;
  // 打开后绕右腿转出来
  vec3 q=p-vec3(1.18,0.,-.05); float c=cos(Swing), s=sin(Swing); q.xz=mat2(c,-s,s,c)*q.xz; q+=vec3(1.18,0.,-.05);
  float legR=sg3(q, vec3(1.18,.4,-.05), vec3(1.18,1.42,-.05));
  float legL=sg3(q, vec3(-1.18,.98,-.05), vec3(-1.18,1.42,-.05));
  vec3 a=q-vec3(0.,1.42,-.05); float ring= a.y>0. ? length(vec2(length(a.xy*vec2(1.,1.22))-1.18, a.z)) : 1e9;
  return min(min(legR,legL), ring)-.19;
}
float link(vec3 p, float ang, float flat_){
  float c=cos(ang), s=sin(ang); p.xy=mat2(c,-s,s,c)*p.xy;
  if(flat_>.5) p.yz=p.zy;
  p.x-=clamp(p.x,-.17,.17);
  return length(vec2(length(p.xy)-.22, p.z))-.068;
}
vec2 map(vec3 p){
  vec2 r=vec2(1e9,0.); float d;
  // 车架
  d=sg3(p, vec3(-6.0,-2.6,-1.55), vec3(1.6,3.9,-1.35))-.34; if(d<r.x) r=vec2(d,5.);
  d=sg3(p, vec3(-6.5,.95,-1.75), vec3(6.5,-.55,-1.65))-.22; if(d<r.x) r=vec2(d,5.);
  // 铁链
  {
    float bd=length(p-vec3(-2.6,.2-Fall*2.,-.8))-4.2;
    if(bd<.3){
      vec3 pts[9]=vec3[9](vec3(-.45,2.30,-.02), vec3(-.99,2.36,-.26), vec3(-1.52,2.20,-.55), vec3(-1.98,1.90,-.82), vec3(-2.36,1.50,-1.02), vec3(-2.66,1.03,-1.16), vec3(-2.86,.51,-1.20), vec3(-2.97,-.04,-1.22), vec3(-3.02,-.60,-1.22));
      for(int i=Z0;i<9;i++){
        float k=float(i); float f=max(0.,Fall-k*.015);
        vec3 c=pts[i]+vec3(-f*f*.35, -min(f*f*4.6, 6.), f*.3);
        float ang= i<8? atan(pts[i+1].y-pts[i].y, pts[i+1].x-pts[i].x) : -1.57;
        d=link(p-c, ang+f*(hash(vec2(k,1.))-.5)*5., mod(k,2.)); if(d<r.x) r=vec2(d,4.);
      }
    } else r.x=min(r.x,bd);
  }
  // 左下露出一角自行车轮
  {
    vec3 w=p-vec3(-5.9,-3.0,-2.0); float rr=length(w.xy);
    d=length(vec2(rr-2.75,w.z))-.20; if(d<r.x) r=vec2(d,6.);
    d=length(vec2(rr-2.47,w.z))-.085; if(d<r.x) r=vec2(d,2.);
    float a=atan(w.y,w.x); a=mod(a,.3927)-.19635; d=max(length(vec2(rr*sin(a), w.z))-.022, rr-2.45); if(d<r.x) r=vec2(d,2.);
    d=length(vec2(rr,max(abs(w.z)-.3,0.)))-.24; if(d<r.x) r=vec2(d,4.);
  }
  vec3 q=lockSpace(p);
  d=shackle(q); if(d<r.x) r=vec2(d,2.);
  // 锁身：黄铜块，正面开一条窗
  float body=rbox(q-vec3(0.,-.18,-.12), vec3(2.62,1.22,.66), .34);
  float slot=1e9;
  for(int i=Z0;i<4;i++){ slot=min(slot, rbox(q-vec3(WX(i),-.18,.55), vec3(.50,.50,.62), .09)); }
  body=max(body,-slot+.015)-.015;
  if(body<r.x) r=vec2(body,1.);
  for(int i=Z0;i<4;i++){
    vec3 w=q-vec3(WX(i),-.18,-.42);
    d=cylx(w, .985, .455)-.012; if(d<r.x) r=vec2(d,10.+float(i));
    vec3 b=q-vec3(WX(i),-.18,.555);
    d=max(rbox(b, vec3(.575,.575,.07), .10), -rbox(b, vec3(.497,.497,.3), .08))-.008; if(d<r.x) r=vec2(d,2.);
  }
  // 右侧发条钥匙
  vec3 k=q-vec3(2.85,-.18,-.1);
  d=cylx(k-vec3(-.06,0,0), .17, .24)-.02; if(d<r.x) r=vec2(d,2.);
  float c=cos(Key), s=sin(Key); k.yz=mat2(c,-s,s,c)*k.yz;
  d=rbox(k-vec3(.32,0.,0.), vec3(.085,.16,.085), .05); if(d<r.x) r=vec2(d,1.);
  d=min(length(vec2(length((k.xy-vec2(.36,.43))*vec2(1.,.9))-.24, k.z))-.085, length(vec2(length((k.xy-vec2(.36,-.43))*vec2(1.,.9))-.24, k.z))-.085); if(d<r.x) r=vec2(d,1.);
  // 正面四颗铆钉
  vec3 v=vec3(abs(q.x)-2.28, abs(q.y+.18)-.88, q.z-.53);
  d=length(v*vec3(1.,1.,1.7))-.115; if(d<r.x) r=vec2(d,2.);
  return r;
}
// 早晨街边的反射环境：上面蓝天，下面黄墙反光和深色地面，右上一轮太阳
vec3 env(vec3 d){
  vec3 c=mix(vec3(.95,.66,.14), vec3(.72,.76,.86), smoothstep(-.05,.45,d.y));
  c=mix(c, vec3(.16,.10,.06), smoothstep(-.15,-.55,d.y));
  c=mix(c, vec3(1.4,1.3,1.1), smoothstep(.55,.95,noise(d.xy*3.+vec2(d.z,1.7)))*smoothstep(0.,.5,d.y));
  c+=vec3(6.,5.,3.6)*pow(max(dot(d,L),0.),40.);
  c=mix(c, vec3(2.6,2.4,2.1), smoothstep(.16,.04,abs(d.x+.55))*smoothstep(-.2,.2,d.y)*.6);
  c+=vec3(1.2,1.05,.8)*smoothstep(.13,.02,abs(d.x*.9+d.y-.30))*step(0.,d.z);
  c*=1.-.55*smoothstep(.10,.02,abs(d.y+.10+d.x*.25))*step(0.,d.z);
  return c;
}
float softShadow(vec3 p){
  float res=1., t=.04;
  for(int i=Z0;i<48;i++){ float h=map(p+L*t).x; res=min(res, 9.*h/t); if(res<.001||t>7.) break; t+=clamp(h,.035,.35); }
  return clamp(res,0.,1.);
}
float leaves(vec2 p){ // 树叶缝里漏下来的光
  vec2 q=p+vec2(sin(T*1.6+p.y)*.07, cos(T*1.3+p.x)*.05)*Leaf;
  float n=noise(q*1.7)*.6+noise(q*4.3+7.)*.4;
  float zone=smoothstep(-1.2,2.4,q.x*.55+q.y-.6);
  return 1.-.62*zone*smoothstep(.40,.56,n);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-R*.5)/(R.x*.5);
  vec3 rd=normalize(Fw*Foc + Rt*uv.x + Up*uv.y), ro=Eye;
  float tb=(BZ-ro.z)/rd.z;
  float t=(ro.z-1.3)/(-rd.z); float m=0.; bool hit=false;
  for(int i=Z0;i<130;i++){
    vec2 h=map(ro+rd*t);
    if(h.x<.0012*t*.12){ hit=true; m=h.y; break; }
    t+=h.x*.82; if(t>tb) break;
  }
  if(!hit) t=tb;
  vec3 p=ro+rd*t, n=vec3(0,0,1);
  if(hit){
    n=vec3(0.);
    for(int k=Z0;k<4;k++){ vec3 e=.5773*(2.*vec3((((k+3)>>1)&1),((k>>1)&1),(k&1))-1.); n+=e*map(p+e*.0016).x; }
    n=normalize(n);
  }
  float sh=softShadow(p+n*.012);
  float ao=1.;
  for(int k=Z0+1;k<6;k++){ float h=.06*float(k); ao-=max(0.,h-map(p+n*h).x)*(.9/float(k)); }
  ao=clamp(ao,.25,1.);
  vec3 col;
  if(!hit){
    // 黄色卷帘门：一条条鼓起来的横片
    float per=.56; float f=fract((p.y+.1)/per); float a=(f-.5)*3.1;
    vec3 bn=normalize(vec3(0., sin(a*.55), cos(a*.55)));
    float groove=smoothstep(.0,.07,f)*smoothstep(1.,.93,f);
    float g=noise(p.xy*30.)*.5+noise(p.xy*1.3)*.5;
    vec3 alb=vec3(.95,.56,.008)*(.95+.10*g)*(.95+.1*hash(vec2(floor((p.y+.1)/per),3.)));
    float scr=step(.93,noise(p.xy*17.+4.))*step(.6,noise(p.xy*2.1)); alb=mix(alb, vec3(.55,.45,.30), scr*.5);
    float sun=max(dot(bn,L),0.)*sh*leaves(p.xy);
    col=alb*(vec3(.30,.31,.40) + vec3(1.32,1.16,.90)*sun)*ao*(.45+.55*groove);
    col+=vec3(.5,.42,.2)*pow(max(dot(reflect(rd,bn),L),0.),20.)*sh*leaves(p.xy)*.5;
  } else {
    vec3 rf=reflect(rd,n); float cs=clamp(-dot(rd,n),0.,1.);
    float dif=max(dot(n,L),0.)*sh; float lv=leaves(p.xy*.9+1.);
    dif*=mix(1.,lv,.55);
    vec3 F0; float rough=0.; vec3 alb=vec3(0.); float metal=1.;
    vec3 q=lockSpace(p);
    if(m<1.5){ // 黄铜，横向拉丝
      float br=noise(vec2(q.x*2.,q.y*130.))-.5+ (noise(vec2(q.x*5.,q.y*60.))-.5)*.6;
      n=normalize(n+vec3(q.x*.055, br*.11+(q.y+.18)*.20, 0.)*step(.55,q.z)); rf=reflect(rd,n);
      F0=vec3(.93,.63,.23); rough=br;
      float tarn=smoothstep(.45,.85,noise(q.xy*2.3+3.)*.7+noise(q.xy*7.)*.3); F0*=1.-.2*tarn;
      // 面板上刻的一圈细线
      vec2 e=abs(q.xy-vec2(0.,-.18))-vec2(2.45,1.05); float ed=length(max(e,0.))+min(max(e.x,e.y),0.)+.0; F0*=1.-.55*smoothstep(.022,.006,abs(ed+.02))*step(.5,q.z); }
    else if(m<2.5){ F0=vec3(.80,.83,.86); }
    else if(m<4.5){ F0=vec3(.56,.58,.62)*(.85+.3*noise(p.xy*18.)); }
    else if(m<5.5){ metal=0.; alb=vec3(.008,.075,.50); F0=vec3(.05); }
    else if(m<6.5){ metal=0.; alb=vec3(.012,.012,.014); F0=vec3(.03); }
    else {
      int wi=int(m-10.); vec3 w=q-vec3(WX(wi),-.18,-.42);
      float th=atan(w.y,w.z); float c=Phi[wi]+th/STEP+.5;
      float row=mod(floor(c),8.), v=fract(c);
      float u=clamp(w.x/.91+.5,0.,1.);
      vec2 at=vec2((float(wi)+u)/4., (row+1.-v)/8.);
      float ink=textureLod(Atlas, at, 0.).r;
      metal=0.; alb=mix(vec3(.88,.82,.66), vec3(.012,.020,.085), ink); F0=vec3(.045);
      // 两侧的滚花
      float edge=smoothstep(.36,.40,abs(w.x));
      if(edge>0.){ float kn=step(.5,fract(th*13.)); alb=mix(alb, vec3(.30,.30,.34)*(.6+.8*kn), edge); }
      alb*=.985+.03*noise(vec2(w.x*40.,th*40.));
      // 窗框投在轮面上的暗边
      float inner=smoothstep(.50,.30,abs(q.y+.18))*.7+.3; alb*=inner; }
    if(metal>.5){
      vec3 refl=env(rf);
      if(rf.z>.0) refl*=mix(.75,1.,ao);
      col=F0*refl*(.62+.38*ao) *(.55+.45*sh);
      col+=F0*dif*.42 + vec3(1.,.95,.8)*pow(max(dot(rf,L),0.),90.)*sh*2.2;
      col+=vec3(.9,.95,1.)*pow(1.-cs,4.)*.5;
    } else {
      float fr=.04+.96*pow(1.-cs,5.);
      col=alb*(vec3(.34,.36,.48)*ao+vec3(.30,.20,.04)*max(-n.y,0.) + vec3(1.35,1.2,.98)*dif) + env(rf)*fr*.45 + vec3(1.,.96,.85)*pow(max(dot(rf,L),0.),70.)*sh*(m<5.5?1.6:.5);
    }
  }
  // 漏光打在锁上的几块暖斑
  col=mix(col, .84+.16*(1.-exp(-(col-.84)/.16)), step(.84,col));
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy+fract(T)*91.)-.5)*.012;
  o=vec4(col,1.);
}`;
