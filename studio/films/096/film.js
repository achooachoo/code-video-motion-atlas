// 096 实例阵列搭建：阴天雪地上一圈一圈垒雪屋，每块从半个单位高处落下 5 帧到位，上一圈等下一圈落稳；封顶后屋里点起灯
import { keys, ease, seg } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.25;
const SCENE = `
const float PI=3.14159265, Ro=1.62, TH=.26, DE=.2269, FALL=.20833;
const float N[6]=float[6](16.,16.,14.,12.,9.,6.);
const float S0[6]=float[6](.25,.792,1.333,1.833,2.292,2.708);
float drop(float st,float h){ float u=clamp((T-st)/FALL,0.,1.); float b=T>st+FALL?.035*exp(-(T-st-FALL)*16.)*abs(sin((T-st-FALL)*30.)):0.; return h*(1.-u*u)+b; }
float box3(vec3 q,float rr){ return length(max(q+rr,0.))+min(max(q.x,max(q.y,q.z))+rr,0.)-rr; }
// 穹顶上的一块：返回距离，id 用来给每块一点深浅
vec2 dome(vec3 p){
 float best=9., id=0.;
 float rp=length(p);
 if(rp>Ro+.75||rp<Ro-TH-.4) return vec2(max(rp-Ro-.6,Ro-TH-.3-rp),0.);
 for(int k=0;k<6;k++){
  float fk=float(k), e0=fk*DE, e1=(fk+1.)*DE, D=2.*PI/N[k], off=mod(fk,2.)*D*.5;
  if(T<S0[k]) continue;
  float az=atan(p.x,p.z)+off; az=mod(az+PI,2.*PI)-PI;
  float j0=floor(az/D);
  for(float dj=-1.;dj<2.;dj++){
   float j=j0+dj; float c=(j+.5)*D; float cw=mod(c+PI,2.*PI)-PI;
   float order=floor((PI-abs(cw))/D+.01);
   float st=S0[k]+order/24.; if(T<st) continue;
   vec3 q=p; q.y-=drop(st,.5);
   float r=length(q), el=asin(clamp(q.y/r,-1.,1.));
   float a=atan(q.x,q.z)+off; float da=mod(a-c+PI,2.*PI)-PI;
   vec3 b=vec3(abs(r-(Ro-TH*.5))-TH*.5, max(e0-el,el-e1)*r+.007, (abs(da)-D*.5)*r*cos(el)+.007);
   float d=box3(b,.03);
   if(d<best){ best=d; id=fk*31.+mod(j,N[k]); }
  }
  best=min(best, max(D*Ro*cos(min(e1,1.3))*.8, abs(rp-Ro+TH*.5)-TH*.5+.05));
 }
 // 顶上封口那一块
 if(T>3.2){ vec3 q=p; q.y-=drop(3.3,.8); float r=length(q), el=asin(clamp(q.y/r,-1.,1.));
   float d=box3(vec3(abs(r-(Ro-TH*.5)+.01)-TH*.5, (6.*DE-el)*r+.007, -1.),.04); if(d<best){ best=d; id=200.; } }
 return vec2(best,id);
}
vec2 tunnel(vec3 p){
 float best=9., id=0.;
 if(length(vec3(p.x,p.y-.4,p.z-1.8))>1.5) return vec2(length(vec3(p.x,p.y-.4,p.z-1.8))-1.4,0.);
 const float RK[5]=float[5](0.,2.,4.,3.,1.);
 for(int s=0;s<2;s++) for(int i=0;i<5;i++){
  float st=1.45+(float(s)*5.+RK[i])/24.; if(T<st) continue;
  vec3 q=p; q.y-=drop(st,.5);
  float rr=length(q.xy), th=atan(q.y,q.x), c=(float(i)+.5)*PI/5.;
  float zc=1.62+float(s)*.4;
  vec3 b=vec3(abs(rr-.64)-.12, (abs(th-c)-PI/10.)*rr+.007, abs(q.z-zc)-.193);
  if(i==0||i==4) b.y=max(b.y,-q.y);
  float d=box3(b,.028);
  if(d<best){ best=d; id=300.+float(s)*5.+float(i); }
 }
 return vec2(best,id);
}
float blockId;
float gnd(vec2 v){ return .09*(vn(vec3(v*.55,0.))-.5)+.02*(vn(vec3(v*2.6,1.))-.5)+.005*vn(vec3(v*15.,2.)) + smoothstep(7.,20.,-v.y)*(.5+.8*vn(vec3(v*.13,3.))); }
vec2 pines(vec3 p){
 if(p.z>-5.5) return vec2(max(p.z+5.9,.25),2.);
 vec2 c=floor(p.xz/2.2); float best=.35; if(h21(c)>.5&&(c.y+.5)*2.2<-6.6){
  vec2 o=(c+.5+(vec2(h21(c+2.),h21(c+4.))-.5)*.3)*2.2; float s=.7+.7*h21(c+8.); vec3 q=p-vec3(o.x,gnd(o)-.05,o.y);
  float d=sdCyl(q-vec3(0,.18*s,0),.07*s,.18*s,.01);
  for(float k=0.;k<3.;k++){ float y=(.3+.3*k)*s; d=min(d,sdCone(q,vec3(0,y,0),vec3(0,y+.66*s,0),(.45-.1*k)*s,.005)); }
  best=min(best,(d-.025*vn(q*9.))*.7); }
 return vec2(best,3.);
}
vec2 map(vec3 p){
 vec2 r=vec2((p.y-gnd(p.xz))*.8,1.);
 r=U(r,pines(p));
 vec2 d=dome(p); d.x=max(d.x,-max(length(p.xy)-.52,-p.z));
 if(d.x<r.x){ r=vec2(d.x*.85,10.); blockId=d.y; }
 vec2 tn=tunnel(p); if(tn.x<r.x){ r=vec2(tn.x*.85,10.); blockId=tn.y; }
 // 备用的雪砖、雪锯、小木橇
 vec3 a=p-vec3(-2.55,.16,.9); a.xz=rot(.5)*a.xz; r=U(r,vec2(box3(abs(a)-vec3(.3,.16,.2),.04),11.));
 vec3 b=p-vec3(-2.42,.46,.86); b.xz=rot(.15)*b.xz; r=U(r,vec2(box3(abs(b)-vec3(.28,.13,.18),.04),11.));
 vec3 s=p-vec3(2.35,.2,.95); s.xz=rot(-.55)*s.xz;
 float sb=length(s)-.9;
 if(sb<.1){
  r=U(r,vec2(sdB(s,vec3(.52,.035,.27),.015),20.));
  vec3 m=vec3(s.x,s.y,abs(s.z)-.24);
  r=U(r,vec2(sdCap(m,vec3(-.5,-.15,0),vec3(.48,-.15,0),.025),21.));
  r=U(r,vec2(sdCap(m,vec3(.48,-.15,0),vec3(.66,.04,0),.025),21.));
  r=U(r,vec2(sdCap(vec3(abs(s.x)-.32,s.y,abs(s.z)-.24),vec3(0,-.15,0),vec3(0,0,0),.022),21.));
  r=U(r,vec2(sdB(s-vec3(-.12,.14,0),vec3(.2,.1,.2),.08),22.));
  r=U(r,vec2(sdTor((s-vec3(-.12,.14,0)).yxz,.21,.018),23.));
 } else r=U(r,vec2(sb+.05,21.));
 // 屋里的灯
 if(P[0].x>.01) r=U(r,vec2(sdS(p-vec3(0,.3,.15),.13),30.));
 // 封顶时扬起的雪块
 if(T>3.5&&T<4.3){ float u=T-3.5; for(float i=0.;i<9.;i++){ float a2=i*.698+.3; vec3 c=vec3(cos(a2)*(.35+u*.9),1.68+u*(1.3+.4*sin(i*7.))-3.6*u*u,sin(a2)*(.35+u*.9)); r=U(r,vec2(sdS(p-c,.035*(1.-u)),11.)); } }
 return r;
}
vec3 lampC(){ return vec3(3.6,1.75,.5)*P[0].x; }
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6);
 vec3 L=vec3(0,.3,.15)-p; float dl=length(L); float facing=max(dot(n,L/dl),0.);
 if(id<1.5){
  m=mk(lin(226,234,246)*(.93+.1*vn(p*vec3(5.,0.,5.))),.85); m.spec=.35;
  vec2 dir=(p.xz-vec2(0,.15))/max(length(p.xz-vec2(0,.15)),1e-3);
  float inside=step(length(p.xz),Ro-TH); float door=smoothstep(.34,.12,abs(dir.x/max(dir.y,.05)))*step(0.,dir.y);
  float ring=smoothstep(Ro+1.5,Ro,length(p.xz))*step(Ro,length(p.xz));
  m.emit=m.alb*lampC()*(inside*.55+door*1.5/(1.+dl*dl*.32)+ring*.07);
 }
 else if(id<2.5){ m=mk(lin(214,224,240),.9); }
 else if(id<3.5){ vec3 c=lin(36,72,68); m=mk(mix(c,lin(226,234,246),smoothstep(.35,.75,n.y+.45*(vn(p*11.)-.5))),.8); }
 else if(id<11.5){
  float k=h21(vec2(blockId,4.)); float g=vn(p*24.); m=mk(lin(232,240,252)*(.9+.13*k)*(.95+.08*g),.72); m.spec=.5;
  n=normalize(n+.22*(vec3(vn(p*13.),vn(p*13.+5.),vn(p*13.+9.))-.5));
  float inner=step(length(p),Ro-TH*.55)+step(length(p.xy),.56)*step(1.3,p.z);
  m.emit=m.alb*lampC()*min(inner,1.)*(.25+facing)*1.1/(1.+dl*dl*.45)+m.alb*lin(120,160,220)*.05;
 }
 else if(id<20.5){ m=mk(lin(196,112,56)*(.8+.4*vn(p*vec3(3.,30.,30.))),.45); }
 else if(id<21.5) m=mk(lin(206,48,40),.3);
 else if(id<22.5){ m=mk(lin(32,110,186),.85); if(fract(p.x*9.+p.z*3.)<.18) m.alb=lin(255,190,40); }
 else if(id<23.5) m=mk(lin(238,210,150),.6);
 else { m=mk(vec3(0),.9); m.emit=vec3(6.,3.4,1.2)*P[0].x; }
 return m;
}
vec3 background(vec3 rd){
 float y=max(rd.y,0.); vec3 c=mix(lin(206,218,234),lin(120,148,188),pow(y*1.8,.7));
 float cl=fbm(vec3(rd.xz/(y+.16)*.8,7.)); c=mix(c,lin(236,240,248),smoothstep(.42,.75,cl)*.75*smoothstep(0.,.08,y)); c*=1.-.14*smoothstep(.55,.3,cl)*smoothstep(.02,.2,y);
 float x=rd.x/max(-rd.z,.2);
 float m1=.105+.06*sin(x*3.1+1.)+.028*sin(x*8.3)+.012*sin(x*23.);
 if(rd.z<0.&&rd.y<m1){ float snow=smoothstep(m1-.035-.02*vn(vec3(x*30.,rd.y*60.,0.)),m1-.008,rd.y); c=mix(mix(lin(104,128,166),lin(176,194,222),smoothstep(.05,0.,rd.y)),lin(232,238,250),snow*.85); }
 return c;
}
vec3 atmos(vec3 c,float t,vec3 rd){
 c=mix(c,lin(200,212,232),smoothstep(8.,32.,t)*.75);
 if(P[0].x>.01){ vec3 f=vec3(0,.35,1.9)-eye; float s=dot(f,rd); if(s<t+.6){ float d2=dot(f,f)-s*s; c+=vec3(1.,.55,.2)*P[0].x*.11*exp(-d2/.35); } }
 return c;
}
`;

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '垒', from: 0, to: DUR, what: '雪砖一圈圈落下垒成雪屋，封顶后屋里点灯', cam: '推', why: '搭的时候慢慢绕到门口，亮灯时靠近', view: '主角', hero: '雪屋，占画面高六成以上' }],
  events: [{ t: 0.25, what: '第一圈落下' }, { t: 1.45, what: '门廊拱' }, { t: 3.5, what: '封顶' }, { t: 3.9, what: '点灯' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 40, steps: 200, stepK: 0.9, aoK: 1.3 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const az = keys(t, [[0, 0.78], [3.4, 0.46, ease.move], [5.25, 0.3, ease.move]]), d = keys(t, [[0, 7.1], [3.4, 6.7, ease.move], [5.25, 5.85, ease.move]]);
      const at = [0, 0.7, 0.4], eye = [Math.sin(az) * d, keys(t, [[0, 2.55], [3.4, 2.2, ease.move], [5.25, 1.75, ease.move]]), Math.cos(az) * d];
      const lamp = seg(t, 3.85, 4.15, ease.arrive) * (1 + 0.04 * Math.sin(t * 31) + 0.03 * Math.sin(t * 17));
      const dim = seg(t, 3.7, 4.3, ease.move);
      const k = 1 - 0.46 * dim;
      return {
        eye, at, fov: 30, aper: 0.025, focus: d - 0.9,
        sunDir: [0.28, 0.86, 0.42], sunCol: [1.45 * k, 1.5 * k, 1.62 * k], sunSize: 0.32, ambUp: [0.6 * k, 0.68 * k, 0.86 * k], ambDn: [0.3 * k, 0.36 * k, 0.52 * k],
        fillDir: [-0.75, 0.3, 0.6], fillCol: [0.1 * k, 0.14 * k, 0.24 * k], rimDir: [-0.5, 0.55, -0.65], rimCol: [0.7, 0.8, 1.0],
        P: [[lamp]],
      };
    }, { exposure: 0.77, sat: 1.08, contrast: 0.18 });
  },
};
