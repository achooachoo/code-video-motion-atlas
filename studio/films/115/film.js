// 液体飞溅：黄色橡胶球落进一浅盘钴蓝颜料，炸出水冠和脱离的液滴，裹着半身蓝漆弹起，再落下两次。
// 水冠、波环、液滴和球的轨迹都按公式算，画面用显卡逐像素追光。
import { rtFilm, path } from './rt.js';

const frag = `
const float BR=.175, T0=.55, T1=2.02, T2=2.72, G=3.1;
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float ballY(float t){
  if(t<T0) return BR+5.2*(T0-t)*(T0-t);
  if(t<.74) return BR-.085*sin(PI*(t-T0)/.19);
  if(t<T1){ float s=(t-.74)/(T1-.74); return BR+2.5*s*(1.-s)+.0; }
  if(t<T1+.13) return BR-.06*sin(PI*(t-T1)/.13);
  if(t<T2){ float s=(t-T1-.13)/(T2-T1-.13); return BR+.62*s*(1.-s); }
  float a=t-T2; return BR-.038*(1.-exp(-6.*a))-.03*exp(-3.2*a)*sin(13.*a); }
vec3 ballP(float t){ return vec3(.03*smoothstep(.74,T1,t)+.13*smoothstep(T1,3.9,t), ballY(t), .1*smoothstep(T1,3.9,t)); }
float spin(float t){ return 2.35*smoothstep(.74,T1-.05,t)+.55*smoothstep(T1,3.,t)+.3*smoothstep(2.9,5.,t); }
// 波环和落点凹陷
float ring(float r, float a, float A){ if(a<=0.) return 0.; float x=r-.22-.6*a;
  return A*exp(-1.25*a)*smoothstep(0.,.12,a)*(exp(-x*x/.018)*sin(x*34.)+.45*exp(-(x+.24)*(x+.24)/.02)*sin((x+.24)*30.))/(1.+1.2*r); }
float surf(vec2 q){
  float r=length(q), h=0.;
  h+=ring(r,T-T0,.065)+ring(r,T-.95,.022)+ring(length(q-ballP(T1).xz),T-T1,.04)+ring(length(q-ballP(T2).xz),T-T2,.022)+ring(length(q-vec2(-.4,.3)),T-3.35,.024)+ring(length(q-vec2(.52,.26)),T-3.85,.022)+ring(length(q-vec2(-.16,.5)),T-4.4,.02);
  float a=T-T0; if(a>0.) h-=.075*exp(-r*r/.035)*smoothstep(0.,.05,a)*(1.-smoothstep(.1,.45,a));
  float b=length(q-ballP(T).xz); h+=.014*exp(-pow((b-BR*1.02)/.035,2.))*step(T0,T)*step(ballP(T).y,BR+.03);
  return h*(1.-smoothstep(.86,.97,r)); }
float crown(vec3 p, vec2 c, float a, float s){
  if(a<=0.||a>.34+.86*s) return 1e3;
  vec2 q=p.xz-c; float r=length(q), th=atan(q.y,q.x);
  float Hc=.4*s*smoothstep(0.,.17,a)*(1.-smoothstep(.34,.34+.86*s,a)), Rc=(.19+.34*(1.-exp(-2.6*a)))*(.55+.45*s);
  if(r>Rc+.45||p.y>Hc*1.4+.1) return max(r-Rc-.4, p.y-Hc*1.35-.06)+.02;
  float sp=pow(.5+.5*cos(th*13.+sin(th*3.)*1.6),2.4), h=Hc*(.52+.48*sp+.12*sin(th*5.+2.));
  float y=clamp(p.y,0.,h), u=y/max(h,.001);
  float rc=Rc+y*.42+.16*y*y/max(s*.4,.1);
  float th_=(mix(.034,.0095,sqrt(u))*(.6+.4*s) + .014*sp*smoothstep(.82,1.,u)*s)*smoothstep(0.,.07,Hc);
  float dy=p.y<0.?p.y:max(p.y-h,0.)*.3;
  float d=length(vec2(r-rc, dy))-th_;
  return d*.3; }
// 从冠尖甩出去的液滴
vec4 drop(int i, float a, vec2 c, float s){
  float fi=float(i), h1=h11(fi*7.3+1.+s), h2=h11(fi*3.1+5.+s), h3=h11(fi*11.9+2.+s);
  float ang=fi*2.39996+h1*.6, dl=.1+.1*h3, u=a-dl;
  float r0=(.19+.34*(1.-exp(-2.6*dl)))*(.55+.45*s)+.14*s, y0=.34*s;
  float vr=(.18+.95*h1*h1)*s, vy=(.45+1.05*h2)*s;
  float land=(vy+sqrt(vy*vy+2.*G*y0))/G;
  float uu=clamp(u,0.,land);
  vec3 P=vec3(c.x+cos(ang)*(r0+vr*uu), y0+vy*uu-.5*G*uu*uu, c.y+sin(ang)*(r0+vr*uu));
  float rad=(.013+.026*h3*h3)*(.6+.4*s);
  return vec4(P, u<0.||u>land ? (u>land?-rad:0.) : rad); }
float drops(vec3 p, vec2 c, float a, float s, int n){
  float d=1e3; if(a<=.08||a>2.) return d;
  for(int i=0;i<n;i++){ vec4 q=drop(i,a,c,s); if(q.w<=0.) continue; vec3 e=p-q.xyz; float l=length(e); if(l>.2){ d=min(d,l-.1); continue; }
    float fi=float(i), h1=h11(fi*7.3+1.+s); float u=a-.1-.1*h11(fi*11.9+2.+s); float ang=fi*2.39996+h1*.6;
    vec3 vel=vec3(cos(ang)*(.18+.95*h1*h1)*s, (.45+1.05*h11(fi*3.1+5.+s))*s-G*u, sin(ang)*(.18+.95*h1*h1)*s);
    d=min(d, sdCap(p, q.xyz, q.xyz-vel*.024, q.w)); }
  return d; }
// 球在空中往下滴漆
float drips(vec3 p){ float d=1e3; for(int i=0;i<7;i++){ float t0=.82+.15*float(i); float u=T-t0; if(u<0.) continue; vec3 b=ballP(t0); vec3 q=vec3(b.x+.04*(h11(float(i))-.5)*4., b.y-BR-.01-.5*G*u*u+.2*u, b.z+.03); if(q.y<0.) continue;
    d=min(d, sdCap(p,q,q+vec3(0,.02+.05*min(u,.5),0), .017*(1.-.3*h11(float(i)+4.)))); }
  return d; }
float late(vec3 p, vec2 c, float ti){ float u=ti-T; if(u<0.||u>.75) return 1e3; float y=2.6*u*u+1.1*u; return sdCap(p, vec3(c.x,y,c.y), vec3(c.x,y+.02+.09*u,c.y), .032); }
float ballPaint(vec3 p){ // 球底挂着的一坨漆
  if(T<.74||T>T1) return 1e3; vec3 b=ballP(T); float k=smoothstep(.74,.9,T)*(1.-smoothstep(1.3,1.9,T)); return sdCap(p, b-vec3(0,BR-.01,0), b-vec3(.0,BR+.1*k,0), .012+.025*k*(1.-smoothstep(.9,1.4,T))); }
float liquid(vec3 p){
  float r=length(p.xz);
  float d=max(max((p.y-surf(p.xz))*.55, r-.985), -p.y-.09);
  float c=min(crown(p,vec2(0),T-T0,1.), crown(p,ballP(T1).xz,T-T1,.55));
  c=min(c, crown(p,ballP(T2).xz,T-T2,.28));
  c=min(c, min(crown(p,vec2(-.4,.3),T-3.35,.24), min(crown(p,vec2(.52,.26),T-3.85,.22), crown(p,vec2(-.16,.5),T-4.4,.2))));
  if(c<1e2) d=smin(d,c,.05);
  if(T>2.6) d=min(d, min(late(p,vec2(-.4,.3),3.35), min(late(p,vec2(.52,.26),3.85), late(p,vec2(-.16,.5),4.4))));
  if(r<1.9&&p.y<1.25){ d=min(d,drops(p,vec2(0),T-T0,1.,34)); d=min(d,drops(p,ballP(T1).xz,T-T1,.55,14)); d=min(d,drips(p)); float bp=ballPaint(p); if(bp<1e2) d=smin(d,bp,.03); }
  return d; }
float dish(vec3 p){ float r=length(p.xz);
  float base=max(max(r-1.04, p.y+.09), -p.y-.13);
  float wall=length(vec2(max(abs(r-1.02)-.0,0.), p.y-clamp(p.y,-.11,.085)))-.026;
  return min(base,wall); }
vec2 map(vec3 p){
  vec2 d=vec2(p.y+.135,3.);
  d=U(d,vec2(dish(p),2.));
  d=U(d,vec2(liquid(p),1.));
  d=U(d,vec2(length(p-ballP(T))-BR,4.));
  return d; }
vec3 env(vec3 rd){
  vec3 c=mix(vec3(.95,.42,.34), vec3(1.05,.62,.55), smoothstep(-.1,.8,rd.y));
  if(rd.y>.12){ vec2 q=rd.xz/rd.y; float b=smoothstep(.06,0.,abs(q.x-.1)-.75)*smoothstep(.06,0.,abs(q.y+.35)-.5); c=mix(c,vec3(3.6),b); }
  float s=smoothstep(.04,0.,abs(rd.x+.85)-.1)*smoothstep(.1,.0,abs(rd.y-.35)-.3); c=mix(c,vec3(2.6,2.5,2.4),s);
  return c; }
const vec3 BG=vec3(1.,.29,.225);
const vec3 BLUE=vec3(.006,.045,.42);
vec3 shade(vec3 ro, vec3 rd){
  vec3 L=normalize(vec3(-.35,.85,.4));
  float id; float t=march(ro,rd,9.,id);
  vec3 sweep=BG*vec3(1.75,1.85,1.85);
  if(t<0.) return mix(sweep, sweep*vec3(1.06,1.12,1.14), smoothstep(0.,.5,rd.y));
  vec3 p=ro+rd*t, n=nrm(p), v=-rd, al=BG; float rough=.8, refl=0., sss=0.; int m=int(id);
  if(m==1){ al=BLUE; rough=.08; refl=1.; }
  else if(m==2){ float r=length(p.xz); al=vec3(.86,.85,.82); if(p.y>.07) al=vec3(.015,.07,.32); rough=.14; refl=.85; }
  else if(m==4){ vec3 b=ballP(T); vec3 q=p-b; q.xy=rot2(-spin(T))*q.xy; q/=BR;
      float n1=vn(vec2(atan(q.z,q.x)*4.,3.)), n2=vn(q.xz*7.+q.y*3.);
      float line=-.18+.34*n1+.2*(n2-.5) + .12*smoothstep(T1,T1+.1,T);
      float coat=step(T0,T)*smoothstep(line+.015,line-.015,q.y);
      coat=max(coat, step(T1,T)*smoothstep(.72,.76,vn(q.xy*5.+11.)*.6+vn(q.yz*9.)*.4));
      al=mix(vec3(1.,.74,.015),BLUE,coat); rough=mix(.36,.08,coat); refl=mix(.45,1.,coat); sss=mix(.18,0.,coat); }
  if(m==2||m==3){ // 甩到盘沿和台面上的漆点
    float spot=0.; if(T>T0+.3){ for(int i=0;i<34;i++){ vec4 q=drop(i,T-T0,vec2(0),1.); if(q.w<0.&&length(q.xz)>1.0){ vec2 e=p.xz-q.xz; float w=-q.w*(1.7+.6*vn(e*60.+float(i))); spot=max(spot,smoothstep(w,w*.82,length(e))); } } }
    spot*=max(step(p.y,-.12),step(.095,p.y)); if(spot>0.){ al=mix(al,BLUE,spot); rough=mix(rough,.1,spot); refl=mix(refl,.9,spot); } }
  float nl=dot(n,L), lit=sun(p,n*sign(nl+.0001),L,.3), ao=occ(p,n,.3);
  float wrap=max((nl+sss)/(1.+sss),0.);
  vec3 c=al*vec3(1.,.97,.93)*1.35*wrap*mix(lit,1.,sss*.5);
  c+=al*mix(vec3(.95,.55,.48),vec3(.95,.93,.95),n.y*.5+.5)*(.45+.6*ao)*.75;
  vec3 r=reflect(rd,n); float F=.04+.96*pow(1.-max(dot(n,v),0.),5.); c+=env(r)*F*refl*(.45+.55*ao);
  c+=vec3(1.)*spec(n,v,L,rough)*lit*step(0.,nl)*.1*refl;
  if(m==3){ c=mix(c,sweep,smoothstep(1.7,4.2,length(p.xz-vec2(0.,.3)))); }
  return c; }
`;
export default rtFilm({
  dur: 5, frag, samples: 32, finish: { exposure: 1.08, vignette: 0.1 }, kind: '一个世界走到底',
  camera: (() => { const c = path([[0, [0.1, 1.5, 3.0], [0, 0.42, 0], 29], [0.55, [0.08, 1.2, 2.75], [0, 0.26, 0], 29], [1.0, [0.0, 1.05, 2.55], [0, 0.24, 0], 29], [1.4, [-0.08, 1.2, 2.85], [0, 0.38, 0], 29], [2.3, [-0.2, 1.15, 2.6], [0.05, 0.2, 0], 28], [5, [0.27, 1.14, 2.48], [0.09, 0.08, 0.08], 28]]); return (t) => ({ ...c(t), aper: 0.012 }); })(),
  shots: [{ id: '落球', from: 0, to: 5, what: '黄球落进蓝颜料，水冠、液滴、波环，裹着蓝漆弹起再落两次', view: '近景', hero: '飞溅的水冠和球', cam: '推近', why: '撞击时贴近，弹起时让开' }],
  events: [{ t: 0.55, what: '触水' }, { t: 0.72, what: '水冠最高' }, { t: 1.38, what: '球弹到最高' }, { t: 2.02, what: '第二次落水' }, { t: 2.72, what: '第三次落水' }],
});
