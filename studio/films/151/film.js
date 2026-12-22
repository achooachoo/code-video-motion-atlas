// 151 乐段编排与能量累积：广场上的音乐喷泉。独奏、低音、鼓各带出自己的一圈水和灯
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp, hash, smooth, poly } from '/kit/lib.js';
import { DUR, FPS, COIN, BASS_IN, HUSH, DRUM_IN, FINAL, SOLO, BASS, KICK, SNARE, LEAD } from './cues.js';

const W = 1920, H = 1080, TAU = Math.PI * 2;

// ── 一、cue 表变成每个喷口的“开关”和“水柱高度” ─────────────────
const last = (list, t) => { let i = -1; while (i + 1 < list.length && list[i + 1][0] <= t) i++; return i; };
const lastT = (list, t) => { let v = -99; for (const q of list) if (q <= t) v = q; return v; };
const pulse = (t, t0, tau) => (t < t0 ? 0 : Math.exp(-(t - t0) / tau));
const rise = (t, t0, a) => clamp((t - t0) / a);
const between = (t, a, b) => (t >= a && t < b ? 1 : 0);
const STOP = FINAL + 0.5;
const duck = (t) => 1 - 0.8 * ease.move(rise(t, HUSH - 0.05, 0.3)) * (t < DRUM_IN - 0.1 ? 1 : 0);
const MELODY = [...SOLO, ...LEAD];
const soloH = (t) => {                                   // 音越高水柱越高
  const i = last(MELODY, t); if (i < 0) return 3.2;
  const hi = (m) => 3.4 + ((m - 74) % 24) * 0.34, a = hi(MELODY[i][1]), b = i ? hi(MELODY[i - 1][1]) * 0.8 : a;
  return lerp(b, a, ease.arrive(rise(t, MELODY[i][0] - 0.02, 0.14))) * (1 - 0.2 * ease.move(rise(t, MELODY[i][0] + 0.12, 0.35))) * duck(t) * 0.82;
};
const N = [];                                            // 每个喷口：起点、落点、组、粒子数、飞行时间、散开程度
const add = (o) => N.push({ spread: 1, width: 0.016, ...o });
add({ g: 0, a: [0, 0], b: [0, 0], n: 16000, T: 1.05, spread: 0.55, width: 0.028, h: soloH, on: (t) => between(t, COIN, HUSH) || between(t, DRUM_IN - 0.1, STOP) });
for (let i = 0; i < 6; i++) { const q = (i / 6) * TAU + 0.3; add({ g: 0, a: [0.45 * Math.cos(q), 0.45 * Math.sin(q)], b: [1.15 * Math.cos(q), 1.15 * Math.sin(q)], n: 2200, T: 0.8, spread: 0.6, h: (t) => soloH(t) * 0.36, on: (t) => between(t, COIN + 0.05, HUSH) || between(t, DRUM_IN, STOP) }); }
for (let i = 0; i < 12; i++) {                           // 低音圈：从正面向两边铺开，约 0.3 秒走完
  const q = Math.PI / 2 + ((i + 0.5) / 12) * TAU, order = Math.min(i, 11 - i), t0 = BASS_IN + order * 0.055;
  add({ g: 1, a: [2.5 * Math.cos(q), 2.5 * Math.sin(q)], b: [5.5 * Math.cos(q), 5.5 * Math.sin(q)], n: 5200, T: 0.82, spread: 0.3, width: 0.026,
    h: (t) => { const k = last(BASS, t); return k < 0 ? 0 : (1.7 + (BASS[k][1] - 35) * 0.05 + 1.7 * pulse(t, BASS[k][0], 0.17)) * (t >= FINAL ? 1.35 : 1) * duck(t); },
    on: (t) => between(t, t0 - 0.04, HUSH) || between(t, DRUM_IN - 0.1, STOP) });
}
for (let i = 0; i < 28; i++) {                           // 鼓组外圈：从中央向两侧炸开，奇偶交替跟底鼓
  const q = ((i + 0.5) / 28) * TAU, x = 6.8 * Math.cos(q), z = 6.8 * Math.sin(q), d = (Math.abs(x) / 6.8) * 0.16;
  const crown = (1 - 0.34 * Math.max(0, Math.sin(q))) * (i % 2 ? 0.86 : 1);
  add({ g: 2, a: [x * 1.08, z * 1.08], b: [x * 1.15, z * 1.15], n: 5600, T: 0.74, spread: 0.85, width: 0.034,
    h: (t) => { if (t >= FINAL - 0.1 + d * 0.5) return 8.0 * crown; /* 提前一点起势，水头正好在拍上到顶 */ const k = lastT(KICK, t - d), odd = (i + KICK.indexOf(k)) % 2; return (2.6 + (odd ? 3.9 : 1.4) * pulse(t - d, k, 0.24)) * crown; },
    on: (t) => between(t, DRUM_IN - 0.1 + d, STOP - 0.05) });
}
for (let i = 0; i < 16; i++) {                           // 军鼓：池沿向里的长弧
  const q = ((i + 0.5) / 16) * TAU;
  add({ g: 3, a: [8.7 * Math.cos(q), 8.7 * Math.sin(q)], b: [4.9 * Math.cos(q), 4.9 * Math.sin(q)], n: 2600, T: 0.9, spread: 0.18, width: 0.015,
    h: (t) => 1.5 + 2.1 * pulse(t, lastT(SNARE, t), 0.26) + (t >= FINAL ? 2.2 : 0), on: (t) => between(t, DRUM_IN - 0.05, STOP - 0.1) });
}
for (const [x, z, k, n] of [[0, 0, 1, 20000], [-2.0, -0.6, 0.66, 9000], [2.0, -0.6, 0.66, 9000]])
  add({ g: 4, a: [x, z], b: [x * 1.25, z], n, T: 0.72, spread: 0.95, width: 0.042,
    h: (t) => k * (t >= FINAL - 0.35 ? 11.6 : 9.4 - 1.9 * rise(t, DRUM_IN + 0.2, 0.7)),
    on: (t) => between(t, DRUM_IN - 0.09, DRUM_IN + 0.75) || between(t, FINAL - 0.3, STOP) });

const COL = [[1.0, 0.44, 0.05], [1.0, 0.045, 0.17], [0.01, 0.42, 1.0], [0.34, 0.12, 1.0], [1.0, 0.72, 0.36]];
const HZ = 200, COLS = Math.ceil(DUR * HZ) + 2;
// 一圈灯照到周围有多亮：开着的喷口越多、越高，越亮；刚进来那一下再亮一点
const level = (g, t) => { const q = N.filter((o) => o.g === g); return q.reduce((s, o) => s + o.on(t) * clamp(o.h(t) / [5, 2.2, 4, 3, 10][g], 0, 1.4), 0) / q.length; };
const smoothLevel = (g, t) => (level(g, t) + level(g, t - 0.06) + level(g, t - 0.13)) / 3;
const glow = (o, t) => (o.on(t) ? 0.45 + o.h(t) / 6 : o.on(t - 0.25) ? 0.25 : 0);

// ── 二、着色器 ─────────────────────────────────────────
const CAM = `uniform vec3 cP,cX,cY,cZ; uniform float foc;`;
const BG = `
${CAM} uniform vec2 R; uniform float t; uniform sampler2D REF,LAMP; uniform vec4 lv; uniform float lv4; out vec4 o;
float h1(float n){return fract(sin(n*91.3458)*47453.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
const vec3 C0=vec3(1.,.44,.05),C1=vec3(1.,.045,.17),C2=vec3(.01,.42,1.),C3=vec3(.34,.12,1.),C4=vec3(1.,.72,.36);
vec3 gcol(float g){return g<.5?C0:g<1.5?C1:g<2.5?C2:g<3.5?C3:C4;}
vec3 spill(){return C0*lv.x+C1*lv.y+C2*lv.z*1.3+C3*lv.w*.6+C4*lv4*1.6;}
vec3 ringL(vec3 p,vec3 n,float r,float y,vec3 c){float q=max(length(p.xz),.001);vec2 k=p.xz/q*r;vec3 d=vec3(k.x-p.x,y-p.y,k.y-p.z);float d2=dot(d,d);return c*max(dot(n,d/sqrt(d2+1e-4)),.08)/(1.+d2*.16);}
vec3 lightAt(vec3 p,vec3 n){return ringL(p,n,0.,2.5,C0*lv.x*5.)+ringL(p,n,3.5,1.5,C1*lv.y*2.6)+ringL(p,n,6.8,2.,C2*lv.z*3.4)+ringL(p,n,8.6,1.2,C3*lv.w*1.2)+ringL(p,n,0.,6.,C4*lv4*16.);}
vec3 sky(vec3 d){float e=max(d.y,0.);
 vec3 c=mix(vec3(.62,.2,.11),vec3(.17,.085,.19),smoothstep(0.,.13,e));c=mix(c,vec3(.028,.05,.16),smoothstep(.09,.34,e));c=mix(c,vec3(.006,.012,.05),smoothstep(.3,.8,e));
 float az=atan(d.x,-d.z);c+=vec3(.35,.1,.02)*exp(-e*14.)*exp(-pow(az+.5,2.)*2.);
 float cl=fbm(vec2(az*3.+t*.015,e*26.));c=mix(c,vec3(.3,.09,.13),smoothstep(.55,.85,cl)*smoothstep(.02,.1,e)*smoothstep(.34,.14,e)*.75);
 vec2 sp=vec2(az,e)*190.;vec2 id=floor(sp);float s=h2(id);if(s>.985)c+=vec3(.6,.7,1.)*smoothstep(.35,0.,length(fract(sp)-.5))*smoothstep(.16,.4,e)*(s-.985)*50.;
 return c;}
// 远处的老城：两层屋顶围着广场一圈
float roof(float u,float w,float base,float var,float seed,out float id,out float fx){float k=floor(u/w);id=h1(k+seed);fx=fract(u/w);float hh=base+var*id;
 float gab=h1(k+seed+3.3);if(gab>.45)hh+=w*.34*(1.-abs(fx-.5)*2.);else if(gab<.2)hh+=.5*step(abs(fx-.3),.07)*2.;return hh;}
bool town(vec3 ro,vec3 d,float Rt,float layer,out vec3 col,out float s){
 float a=dot(d.xz,d.xz),b=dot(ro.xz,d.xz),c=dot(ro.xz,ro.xz)-Rt*Rt,q=b*b-a*c;if(q<0.||a<1e-6)return false;s=(-b+sqrt(q))/a;if(s<0.)return false;
 vec3 p=ro+d*s;float ang=atan(p.x,-p.z),u=ang*Rt+200.;float id,fx;float hh=layer<.5?roof(u,4.6,3.7,3.1,11.,id,fx):roof(u,6.3,6.5,5.,57.,id,fx);
 bool tower=false;if(layer<.5){float tu=ang*Rt-10.5;if(abs(tu)<1.5){tower=true;hh=12.;}if(abs(tu)<1.85&&p.y>12.)hh=12.+max(0.,(1.85-abs(tu))*3.1);}
 if(p.y>hh||p.y<0.)return false;
 vec3 wall=layer<.5?mix(vec3(.028,.018,.036),vec3(.055,.03,.034),h1(id*7.)):vec3(.03,.028,.07);
 wall*=.8+.4*vn(vec2(u*1.7,p.y*1.7));
 if(layer<.5){wall*=.75;wall+=wall*spill()*1.7*exp(-p.y*.09)+spill()*.003*exp(-p.y*.16);
  if(p.y>hh-.28)wall=vec3(.012,.01,.022)+vec3(.09,.04,.04)*smoothstep(hh-.08,hh,p.y);
  vec2 g=vec2(fx*4.6,p.y-1.0);vec2 cell=floor(vec2(g.x/1.15,g.y/1.55)),f=fract(vec2(g.x/1.15,g.y/1.55));
  if(!tower&&p.y>1.&&p.y<hh-1.1&&cell.x>=0.&&cell.x<4.){float lit=h2(cell+id*97.);float win=step(abs(f.x-.5),.24)*step(abs(f.y-.52),.3);
   float frame=step(abs(f.x-.5),.31)*step(abs(f.y-.52),.37);wall=mix(wall,wall*1.9,frame-win);
   if(win>0.)wall=lit>.6?mix(vec3(1.,.5,.16),vec3(1.,.72,.38),h1(lit*31.))*(.55+h1(lit*17.)*.8)*(1.-.45*step(abs(f.x-.5),.025))*(.7+.3*f.y):vec3(.012,.018,.045)+spill()*.02;}
  if(!tower&&p.y<2.3){float dx=abs(fract(fx*2.)-.5)*2.3;float arch=step(dx,.62)*step(p.y,1.5+sqrt(max(0.,.38-dx*dx)));if(arch>0.)wall=id>.35?vec3(.62,.27,.07)*(.3+.7*(1.-p.y/2.3))*(.35+.65*step(.05,dx))*(1.-.7*step(abs(p.y-1.45),.05))*(1.-.55*step(abs(dx-.34),.025))*(.75+.5*vn(vec2(u*3.,p.y*3.))):vec3(.008);}
  if(tower){float tu=ang*Rt-10.5;vec2 k=vec2(tu,p.y-9.9);float r=length(k);if(r<1.05){wall=vec3(1.3,.95,.55);if(r>.88)wall=vec3(.12,.07,.03);
     float m=-1.05,hrs=2.1;vec2 dm=vec2(sin(m),cos(m)),dh=vec2(sin(hrs),cos(hrs));
     if(length(k-dm*clamp(dot(k,dm),0.,.78))<.06||length(k-dh*clamp(dot(k,dh),0.,.52))<.08)wall=vec3(.03);}
    else if(p.y<8.&&abs(tu)<.3&&fract(p.y/2.6)<.55)wall=vec3(.9,.5,.18)*.7;}
 } else {vec2 cell=floor(vec2(u/1.5,p.y/1.9)),f=fract(vec2(u/1.5,p.y/1.9));if(h2(cell)>.86&&p.y<hh-1.)wall+=vec3(.5,.3,.14)*step(abs(f.x-.5),.18)*step(abs(f.y-.5),.22);}
 col=wall;return true;}
// 屋檐下挂着的一串串小灯泡
vec3 festoon(vec3 ro,vec3 d,float Rt,inout float best){
 float a=dot(d.xz,d.xz),b=dot(ro.xz,d.xz),c=dot(ro.xz,ro.xz)-Rt*Rt,q=b*b-a*c;if(q<0.)return vec3(0);float s=(-b+sqrt(q))/a;if(s<0.||s>best)return vec3(0);
 vec3 p=ro+d*s;float u=atan(p.x,-p.z)*Rt+200.;float f=fract(u/9.),y=4.6-1.1*4.*f*(1.-f);float k=fract(u/.9)-.5;
 float dd=length(vec2(k*.9,p.y-y));return vec3(1.,.55,.2)*(3.5*smoothstep(.13,.04,dd)+.12*exp(-dd*dd*14.))+vec3(0)*best;}
vec3 beams(vec3 ro,vec3 d,float hit){ if(t<${DRUM_IN})return vec3(0);vec3 sum=vec3(0);float on=smoothstep(${DRUM_IN},${DRUM_IN}+.12,t);
 for(int i=0;i<4;i++){float fi=float(i),side=i<2?-1.:1.;vec3 a=vec3(side*(i==1||i==2?15.:33.),3.,-58.);
  float beat=(t-${DRUM_IN})*3.14159;float sw=side*(.16+.34*(.5+.5*cos(beat+fi*1.9)))*(i==1||i==2?1.:-.45);if(t>${FINAL})sw=side*.08*(i==1||i==2?3.:1.);
  vec3 v=normalize(vec3(sw,1.,.12));vec3 w0=ro-a;float bb=dot(d,v),dd=dot(d,w0),ee=dot(v,w0),den=1.-bb*bb;float s=(bb*ee-dd)/den,k=(ee-bb*dd)/den;
  if(s<0.||s>hit||k<0.)continue;float dist=length(w0+d*s-v*k),wid=.45+k*.035;sum+=mix(i==1||i==2?vec3(1.,.75,.4):vec3(.25,.55,1.),vec3(1.),.1)*exp(-dist*dist/(wid*wid))*exp(-k*.028)*.42;}
 return sum*on*(1.+pow(fract(1.-(t-${DRUM_IN})*2.),6.)*.5);}
// 从某处沿某方向看到的远景（水面和湿地面的倒影也用它）
vec3 far(vec3 ro,vec3 d,out float s){vec3 c;float s1;
 if(town(ro,d,34.,0.,c,s)){c+=festoon(ro,d,33.6,s);return c;}
 float best=1e4;vec3 fe=festoon(ro,d,33.6,best);
 if(town(ro,d,58.,1.,c,s1)){s=s1;c=mix(c,sky(d),.28);return c+fe+beams(ro,d,s1)*.6;}
 s=1e4;return sky(d)+fe+beams(ro,d,1e4);}
float height(vec2 p,out vec2 grad){grad=vec2(0);float h=0.;
 for(int i=0;i<4;i++){float a=float(i)*1.7+.3,k=2.2+float(i)*1.6;vec2 dir=vec2(cos(a),sin(a));float ph=dot(p,dir)*k-t*(1.6+float(i)*.7);grad+=dir*k*cos(ph)*.0042/(1.+float(i)*.5);}
 float amp=.0022+(lv.x*.001+lv.y*.003+lv.z*.005+lv4*.006);
 grad+=vec2(vn(p*3.1+t*2.)-.5,vn(p*3.1-t*2.3+9.)-.5)*amp*22.;
 float age=t-${COIN};if(age>0.){vec2 q=p-vec2(0.,.9);float r=length(q),front=age*3.2;if(r<front){float env=exp(-age*1.2)*exp(-(front-r)*1.6);grad+=q/max(r,.01)*cos((r-front)*13.)*.3*env;}}
 return h;}
void trace(vec2 px,out vec3 col,out float dist){
 vec2 ndc=(px/R*2.-1.);vec3 d=normalize(cZ*foc+cX*ndc.x*R.x/R.y+cY*ndc.y);vec3 ro=cP;
 float best=1e5;int kind=0;vec3 N=vec3(0,1,0);
 if(d.y<0.){float s=(.34-ro.y)/d.y;vec2 q=ro.xz+d.xz*s;if(s>0.&&length(q)<9.&&s<best){best=s;kind=1;}
  s=(.56-ro.y)/d.y;q=ro.xz+d.xz*s;float r=length(q);if(s>0.&&r>=9.&&r<9.75&&s<best){best=s;kind=2;}
  s=(0.-ro.y)/d.y;q=ro.xz+d.xz*s;if(s>0.&&length(q)>9.65&&length(q)<34.&&s<best){best=s;kind=4;}}
 {float a=dot(d.xz,d.xz),b=dot(ro.xz,d.xz),c=dot(ro.xz,ro.xz)-9.65*9.65,q=b*b-a*c;if(q>0.){float s=(-b-sqrt(q))/a;float y=ro.y+d.y*s;if(s>0.&&y>0.&&y<.56&&s<best){best=s;kind=3;vec3 p=ro+d*s;N=normalize(vec3(p.x,0,p.z));}}
  c=dot(ro.xz,ro.xz)-9.*9.;q=b*b-a*c;if(q>0.){float s=(-b+sqrt(q))/a;float y=ro.y+d.y*s;if(s>0.&&y>.34&&y<.56&&s<best){best=s;kind=3;vec3 p=ro+d*s;N=-normalize(vec3(p.x,0,p.z));}}}
 dist=best;vec3 p=ro+d*best;
 if(kind==0){float s;col=far(ro,d,s);dist=s;return;}
 if(kind==1){vec2 g;height(p.xz,g);vec3 n=normalize(vec3(-g.x,1,-g.y));vec3 rf=reflect(d,n);rf.y=abs(rf.y);float s;vec3 refl=far(p,rf,s);
  float fr=.06+.94*pow(1.-max(dot(n,-d),0.),4.);
  col=vec3(.002,.009,.02)+refl*fr*1.1;
  vec2 ruv=px/R+vec2(g.x*.35,g.y*.7)*vec2(.5,1.)*clamp(9./best,0.3,1.2);col+=textureLod(REF,ruv,0.).rgb*(.18+fr*.75);
  vec2 pp=p.xz+g*1.4+d.xz/max(-d.y,.12)*.06;
  for(int i=0;i<${N.length};i++){vec4 l=texelFetch(LAMP,ivec2(i,0),0);if(l.z<=0.)continue;vec2 q=pp-l.xy;float r2=dot(q,q);col+=gcol(l.w)*l.z*(exp(-r2*22.)*2.4+exp(-r2*2.2)*.16+.006/(1.+r2*.35));}
  col+=lightAt(p,n)*vec3(.004,.008,.014);
  float fl=smoothstep(.985,1.,vn(p.xz*9.+vec2(t*1.3,-t*.9)));col+=spill()*fl*.05;return;}
 if(kind==2||kind==3){float ang=atan(p.z,p.x);float joint=smoothstep(.0,.02,abs(fract(ang*14.)-.5)-.0)*.0+1.;joint=1.-.7*step(.485,abs(fract(ang*9.55)-.5));
  vec3 al=vec3(.17,.13,.12)*(.7+.5*fbm(p.xz*5.+p.y*9.))*joint;vec3 amb=vec3(.05,.055,.12)*(.6+.4*N.y)+vec3(.09,.035,.03)*max(N.z,0.);
  col=al*(amb+lightAt(p,N)*1.6);vec3 rf=reflect(d,N);if(kind==2){float s;col+=far(p,vec3(rf.x,abs(rf.y),rf.z),s)*pow(1.-max(dot(N,-d),0.),3.)*.5;col+=al*.25*smoothstep(9.68,9.75,length(p.xz));}
  if(kind==3&&p.y<.09)col*=.45;return;}
 // 湿石板广场
 float rr=length(p.xz),ri=floor((rr-9.65)/1.15),seg=floor((9.65+ri*1.15)*4.4);float aa=(atan(p.z,p.x)/6.28318+.5)*seg+ri*.37;vec2 f=vec2(fract(aa),fract((rr-9.65)/1.15))-.5;float j=smoothstep(.5,.45,max(abs(f.x),abs(f.y)));float idt=h2(vec2(mod(floor(aa),seg),ri));
 float band=step(abs(mod(ri,5.)-3.),.5);
 float pud=smoothstep(.45,.7,fbm(p.xz*.33+4.));
 float calm=1./(1.+max(best-14.,0.)*.2);vec3 n=normalize(vec3((vn(p.xz*7.)-.5)*.1*calm*(1.-pud)+f.x*.03*(1.-j),1,(vn(p.xz*7.+31.)-.5)*.1*calm*(1.-pud)+f.y*.03*(1.-j)));
 vec3 al=vec3(.05,.038,.046)*(.65+.7*idt)*(.45+.55*j)*(1.-pud*.45)*(1.+band*.9);
 vec3 rf=reflect(d,n);rf.y=abs(rf.y);float s;vec3 refl=far(p,rf,s);float fr=.05+.95*pow(1.-max(dot(n,-d),0.),4.);fr*=mix(1.,.07,smoothstep(12.,24.,length(p.xz)));
 col=al*(vec3(.1,.11,.24)+lightAt(p,n)*2.2)+refl*fr*(.28+.7*pud)*(.5+.5*j)+lightAt(vec3(p.x,.0,p.z),vec3(0,1,0))*.006;
 col+=vec3(.5,.24,.07)*exp(-pow((34.-rr)/4.,2.))*(.22+.1*j)*al*9.;
 vec2 ruv=px/R+vec2(n.x,n.z)*.12;col+=textureLod(REF,ruv,0.).rgb*fr*(.2+.6*pud);
 col*=1.-.55*exp(-(length(p.xz)-9.65)*3.);
 return;}
void main(){vec3 c=vec3(0);float dm=1e5;for(int i=0;i<2;i++)for(int k=0;k<2;k++){vec3 q;float s;trace(gl_FragCoord.xy+vec2(i,k)*.5-.25,q,s);c+=q;dm=min(dm,s);}o=vec4(c*.25,dm);}`;

const PHEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 cP,cX,cY,cZ; uniform float foc,t,T,spread,width,mirror; uniform vec2 R; uniform sampler2D CUE; uniform int nz,count,mode; uniform vec4 ends;
out vec2 q; out float len,dist; out vec3 col; out float al;
float h(float n){uint x=uint(n)*2654435761u^uint(nz*7919+mode*131071);x^=x>>15;x*=2246822519u;x^=x>>13;x*=3266489917u;x^=x>>16;return float(x)/4294967295.;}
vec2 cue(float s){return texelFetch(CUE,ivec2(clamp(int(s*${HZ}.),0,${COLS - 1}),nz),0).rg;}
`;
const VERT = `${PHEAD}
uniform vec3 tint;
void main(){
 float id=float(gl_InstanceID);float r1=h(id*11.),r2=h(id*11.+1.),r3=h(id*11.+2.),r4=h(id*11.+3.),r5=h(id*11.+4.),r6=h(id*11.+5.);
 vec3 a=vec3(ends.x,.36,ends.y),b=vec3(ends.z,.36,ends.w);
 float strand=floor(r3*9.);vec3 sd=vec3(h(strand+901.)-.5,h(strand+977.)-.5,h(strand+1033.)-.5)*2.;
 vec3 rd=vec3(r4-.5,r5-.5,r6-.5)*2.;
 vec3 head,tail;float u,hh,on;
 if(mode==0){
  u=fract(t/T+(id+r1)/float(count));on=cue(t-u*T).g;if(on<.5){gl_Position=vec4(2,2,2,1);return;}
  hh=cue(t-.1*u).r*(.86+.14*sqrt(r2)+(h(strand+55.)-.5)*.12);
  for(int i=0;i<2;i++){float v=max(u-float(i)*(.028/T),0.);vec3 p=mix(a,b,v);p.y+=hh*4.*v*(1.-v);
   float amp=spread*(.03+hh*.075)*pow(v,1.7);p+=sd*amp*.75+rd*amp*.55+rd*.022*(.4+v);
   p+=vec3(sin(v*17.+strand*2.+t*9.),sin(v*13.+strand*3.+t*7.),cos(v*19.+strand+t*8.))*(.012+.05*v*v)*(.4+hh*.08);
   if(i==0)head=p;else tail=p;}
 } else if(mode==1){                       // 落水处溅起
  u=fract(t/.42+r1);vec2 c=cue(t-T-u*.42+.1);on=cue(t-u*.42-T*.9).g;hh=c.r;if(on<.5){gl_Position=vec4(2,2,2,1);return;}
  float ang=r2*6.2832,sp=.25+r3*.9+spread*.3;vec3 land=b+vec3((r5-.5),0,(r6-.5))*.3*spread;float up=(.12+r4*r4*.5)*sqrt(max(hh,.1));
  for(int i=0;i<2;i++){float v=max(u-float(i)*.05,0.);vec3 p=land+vec3(cos(ang),0,sin(ang))*sp*v;p.y+=up*4.*v*(1.-v);if(i==0)head=p;else tail=p;}
 } else {                                  // 水雾
  u=fract(t/1.3+r1);on=cue(t-u*.5).g;hh=cue(t-u*.4).r;if(on<.5){gl_Position=vec4(2,2,2,1);return;}
  head=mix(a,b,r2)+vec3(rd.x*1.1+u*.5,hh*(.15+.8*r3)*(.6+.4*u),rd.z*1.1);tail=head;
 }
 if(mirror>.5){head.y=.68-head.y;tail.y=.68-tail.y;}
 vec3 dh=head-cP,dt_=tail-cP;float zh=dot(dh,cZ),zt=dot(dt_,cZ);if(zh<.4||zt<.4){gl_Position=vec4(2,2,2,1);return;}
 vec2 ph=vec2(dot(dh,cX),dot(dh,cY))*foc/zh*R.y*.5,pt=vec2(dot(dt_,cX),dot(dt_,cY))*foc/zt*R.y*.5;
 float pxm=foc*R.y*.5/zh;float w=width*pxm*(.6+.8*r5);float alpha=1.;
 if(mode==1){w*=.8;} if(mode==2){w=(.55+r4*.5)*pxm;}
 float minw=R.y/1080.*1.15;if(w<minw){alpha*=w/minw;w=minw;}
 vec2 ax=ph-pt;float l=length(ax);ax=l>.001?ax/l:vec2(0,1);vec2 nx=vec2(-ax.y,ax.x);
 int v=gl_VertexID;float side=(v==0||v==2)?-1.:1.,end=v<2?0.:1.;
 vec2 pos=(end<.5?pt-ax*w:ph+ax*w)+nx*side*w;
 q=vec2(end<.5?-w:l+w,side*w)/w;len=l/w;dist=length(dh);
 gl_Position=vec4(pos/(R*.5),0,1);
 float y=(mirror>.5?.68-head.y:head.y)-.36;
 float lift=mode==0?u:0.;
 col=tint*(1.25/(1.+y*.2)+.35);
 col=mix(col,vec3(.75,.85,1.)*(.3+.3*max(tint.r,max(tint.g,tint.b))),smoothstep(.35,1.,lift)*.2);
 if(mode==0){al=alpha*(tint.b>.8&&tint.r<.1?.062:tint.g<.2?.125:.095)*(1.+.9*(1.-smoothstep(0.,.25,u)))*(1.-.55*smoothstep(.7,1.,u));if(r2>.988)al*=4.5;al*=mix(1.,.8,l/(l+w*4.));}
 else if(mode==1){al=alpha*.2*(1.-u);} else {al=.011*sin(u*3.14159)*smoothstep(1.,4.,zh);col=tint*.8+vec3(.1,.13,.2);}
}`;
const PFRAG = `uniform sampler2D BG; uniform float mirror; uniform int mode; in vec2 q; in float len,dist; in vec3 col; in float al; out vec4 o;
void main(){ if(mirror<.5){float bg=texelFetch(BG,ivec2(gl_FragCoord.xy),0).a;if(dist>bg+.25)discard;}
 float dx=q.x-clamp(q.x,0.,len);float r=length(vec2(dx,q.y));float a=mode==2?exp(-r*r*3.5):smoothstep(1.,.15,r);o=vec4(col*a*al,0.);}`;
const COPY = 'uniform sampler2D A; out vec4 o; void main(){o=texelFetch(A,ivec2(gl_FragCoord.xy),0);}';

// ── 三、机位：一镜到底，每个声部进来时退开一截 ──────────────────
const camAt = (t) => {
  const k = [[0, [1.3, 2.3, 18.8, -0.4, 1.9, 0, 32]], [BASS_IN, [1.0, 2.25, 18.3, -0.3, 2.05, 0, 32], ease.glide], [BASS_IN + 0.75, [0.35, 4.3, 21.6, 0, 2.0, 0, 32], ease.move],
    [HUSH, [0.25, 4.45, 22.2, 0, 2.0, 0, 32], ease.linear], [DRUM_IN - 0.02, [0.2, 4.0, 21.2, 0, 2.2, 0, 32], ease.move], [DRUM_IN + 0.55, [0, 3.4, 25.4, 0, 4.25, 0, 32.5], ease.move], [FINAL + 0.4, [0, 3.2, 26.4, 0, 4.55, 0, 33], ease.glide], [DUR, [0, 3.2, 26.5, 0, 4.55, 0, 33]]];
  const v = keys(t, k), shake = [DRUM_IN, FINAL].reduce((s, h) => s + (t > h ? Math.exp(-(t - h) * 9) * Math.sin((t - h) * 62) : 0), 0) * 0.09;
  return { eye: [v[0], v[1] + shake, v[2]], at: [v[3], v[4] + shake * 0.6, v[5]], fov: v[6] };
};

// ── 四、前景的人、路灯、硬币（画在画布上，跟着机位投影） ─────────────
let G, P, bg, hdr, refl, cueTex, lampTex, dataTex;
const proj = (L, p) => { const d = p.map((v, i) => v - L.cP[i]), dot = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], z = dot(L.cZ), k = (L.foc * H) / 2 / z; return [W / 2 + dot(L.cX) * k, H / 2 - dot(L.cY) * k, k, z]; };
const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(255 * Math.min(1, v) ** (1 / 2.2))).join(',')},${a})`;
const rimColor = (t) => { const L = [0, 1, 2, 3, 4].map((g) => smoothLevel(g, t) * [1, 0.9, 1, 0.5, 1.6][g]), s = L.reduce((a, b) => a + b, 0); const c = [0, 1, 2].map((i) => (L.reduce((a, l, g) => a + l * COL[g][i], 0) + 0.04 * [0.5, 0.6, 1][i]) / (s + 0.04)); return { c, s: clamp(0.25 + s * 0.8) }; };

// 一块形状：底色填满，朝喷泉的一侧（上、右）露一道亮边
function lit(ctx, path, fill, rim, dx, dy) {
  ctx.save(); ctx.fillStyle = rim; ctx.fill(path); ctx.clip(path); ctx.translate(dx, dy); ctx.fillStyle = fill; ctx.fill(path); ctx.restore();
}
const capsule = (ctx, a, b, w, color) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + (b[1] > a[1] ? 0.03 : 0), (a[1] + b[1]) / 2, ...b); ctx.stroke(); };

const CHILD = [-1.75, 0, 11.0], KID = 1.22;
function hands(t) {                                      // 两只手的位置（米，相对脚下，y 向上为负）
  const R = keys(t, [[0, [0.3, -0.52]], [0.04, [0.33, -0.5]], [0.2, [0.45, -1.13], ease.move], [0.55, [0.46, -1.08]], [1.0, [0.3, -0.52], ease.glide], [DRUM_IN - 0.05, [0.3, -0.52]], [DRUM_IN + 0.3, [0.43, -1.36], ease.arrive], [FINAL - 0.15, [0.4, -1.28]], [FINAL + 0.2, [0.47, -1.42], ease.arrive]]);
  const L = keys(t, [[0, [-0.3, -0.52]], [DRUM_IN, [-0.3, -0.52]], [DRUM_IN + 0.38, [-0.43, -1.36], ease.arrive], [FINAL - 0.15, [-0.4, -1.28]], [FINAL + 0.24, [-0.47, -1.42], ease.arrive]]);
  return [L, R];
}
const hop = (t) => { const u = (t - FINAL) / 0.42; return u > 0 && u < 1 ? 0.16 * 4 * u * (1 - u) : 0; };
function child(ctx, L, t, rim, mirror) {
  const [x, y, k] = proj(L, CHILD), jy = -hop(t), [hl, hr] = hands(t), up = clamp((t - DRUM_IN) / 0.4);
  ctx.save(); ctx.translate(x, y); ctx.scale(k * KID, (mirror ? -0.8 : 1) * k * KID);
  if (mirror) ctx.globalAlpha = 0.22; else { ctx.fillStyle = 'rgba(0,0,6,0.6)'; ctx.beginPath(); ctx.ellipse(0, 0.01, 0.34 * (1 - hop(t)), 0.055, 0, 0, TAU); ctx.fill(); }
  ctx.translate(0, jy);
  const rc = css(rim.c.map((v) => v * (0.55 + 0.6 * rim.s))), dark = '#07070f';
  for (const s of [-1, 1]) {
    capsule(ctx, [s * 0.085, -0.45], [s * 0.1, -0.13], 0.115, '#10101c');
    const boot = new Path2D(); boot.roundRect(s * 0.1 - 0.078, -0.19, 0.156, 0.19, [0.045, 0.045, 0.03, 0.03]); lit(ctx, boot, '#3b0f10', rc, -s * 0.012, 0.012);
  }
  for (const [s, hnd] of [[-1, hl], [1, hr]]) {
    const sh = [s * 0.17, -0.82]; capsule(ctx, sh, hnd, 0.13, rc); capsule(ctx, [sh[0] - s * 0.008, sh[1] + 0.012], [hnd[0] - s * 0.012, hnd[1] + 0.012], 0.112, '#4a3206');
    ctx.fillStyle = '#4b2418'; ctx.beginPath(); ctx.arc(hnd[0] + s * 0.012, hnd[1] - 0.012, 0.047, 0, TAU); ctx.fill();
  }
  const coat = new Path2D(); coat.moveTo(-0.19, -0.86); coat.bezierCurveTo(-0.22, -0.66, -0.25, -0.52, -0.31 - up * 0.02, -0.33); coat.quadraticCurveTo(-0.16, -0.27, -0.02, -0.33); coat.quadraticCurveTo(0.14, -0.28, 0.31 + up * 0.02, -0.34); coat.bezierCurveTo(0.25, -0.54, 0.22, -0.68, 0.19, -0.86); coat.quadraticCurveTo(0, -0.95, -0.19, -0.86); coat.closePath();
  const g = ctx.createLinearGradient(0, -0.95, 0, -0.28); g.addColorStop(0, '#6a4a08'); g.addColorStop(1, '#2b1d08');
  lit(ctx, coat, g, rc, -0.026, 0.022);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(0.02, -0.82); ctx.quadraticCurveTo(-0.01, -0.6, -0.02, -0.34); ctx.moveTo(-0.12, -0.56); ctx.quadraticCurveTo(-0.16, -0.45, -0.19, -0.34); ctx.moveTo(0.12, -0.6); ctx.quadraticCurveTo(0.15, -0.46, 0.2, -0.35); ctx.stroke();
  const hood = new Path2D(); hood.moveTo(-0.15, -0.87); hood.bezierCurveTo(-0.24, -1.02, -0.19, -1.21, -0.03, -1.25); hood.quadraticCurveTo(0.02, -1.31, 0.075, -1.31); hood.quadraticCurveTo(0.075, -1.26, 0.09, -1.23); hood.bezierCurveTo(0.21, -1.18, 0.23, -1.0, 0.15, -0.87); hood.quadraticCurveTo(0, -0.81, -0.15, -0.87); hood.closePath();
  lit(ctx, hood, '#6e4d09', rc, -0.024, 0.026);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(0.05, -1.27); ctx.quadraticCurveTo(-0.02, -1.08, 0, -0.86); ctx.stroke();
  ctx.restore();
}
function grown(ctx, L, x, z, rim, h, umbrella, t, seed) {   // 远一点的大人：剪影
  const [sx, sy, k, depth] = proj(L, [x, 0, z]); if (depth < 1) return;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(k * h / 1.75, k * h / 1.75);
  ctx.fillStyle = 'rgba(0,0,6,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 0.36, 0.06, 0, 0, TAU); ctx.fill();
  const rc = css(rim.c.map((v) => v * (0.2 + 0.4 * rim.s))), dark = '#090812', s = x > 0 ? -1 : 1;
  capsule(ctx, [-0.1, -0.8], [-0.13, -0.06], 0.14, dark); capsule(ctx, [0.1, -0.8], [0.12, -0.06], 0.14, dark);
  const body = smooth([[-0.17, -1.47], [-0.27, -1.2], [-0.24, -0.95], [-0.3, -0.62], [0, -0.58], [0.3, -0.62], [0.23, -0.95], [0.27, -1.2], [0.17, -1.47], [0, -1.52]], true);
  lit(ctx, body, dark, rc, -0.028 * s, 0.03);
  const head = new Path2D(); head.ellipse(0.015 * s, -1.66, 0.12, 0.145, 0, 0, TAU); lit(ctx, head, dark, rc, -0.025 * s, 0.028);
  if (umbrella) { capsule(ctx, [0.2 * s, -1.2], [0.14 * s, -1.42], 0.09, dark); ctx.strokeStyle = dark; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(0.14 * s, -1.4); ctx.lineTo(0.05 * s, -2.02); ctx.stroke(); const u = new Path2D(); u.moveTo(-0.62, -1.9); u.bezierCurveTo(-0.55, -2.34, 0.6, -2.36, 0.68, -1.92); u.quadraticCurveTo(0.45, -2.02, 0.25, -1.92); u.quadraticCurveTo(0.02, -2.03, -0.2, -1.91); u.quadraticCurveTo(-0.42, -2.0, -0.62, -1.9); lit(ctx, u, '#150a12', rc, -0.025 * s, 0.03); }
  ctx.restore();
}
function lamp(ctx, L, x, z) {                             // 铸铁路灯
  const [sx, sy, k, depth] = proj(L, [x, 0, z]); if (depth < 1.5) return;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k);
  ctx.fillStyle = '#0a0913'; ctx.fill(poly([[-0.17, 0], [-0.09, -0.45], [-0.045, -0.55], [-0.032, -3.3], [0.032, -3.3], [0.045, -0.55], [0.09, -0.45], [0.17, 0]]));
  ctx.fillRect(-0.09, -3.36, 0.18, 0.06); ctx.fill(poly([[-0.2, -3.78], [0.2, -3.78], [0.13, -3.34], [-0.13, -3.34]]));
  const g = ctx.createLinearGradient(0, -3.74, 0, -3.38); g.addColorStop(0, '#ffe9bd'); g.addColorStop(1, '#ffad49'); ctx.fillStyle = g; ctx.fill(poly([[-0.155, -3.74], [0.155, -3.74], [0.098, -3.38], [-0.098, -3.38]]));
  ctx.fillStyle = '#0a0913'; ctx.fillRect(-0.012, -3.76, 0.024, 0.4); ctx.fill(poly([[-0.25, -3.77], [0, -4.0], [0.25, -3.77]]));
  ctx.globalCompositeOperation = 'lighter'; const h = ctx.createRadialGradient(0, -3.55, 0.08, 0, -3.55, 1.5); h.addColorStop(0, 'rgba(255,170,80,0.32)'); h.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = h; ctx.fillRect(-1.5, -5.05, 3, 3);
  ctx.translate(0, 0.02); ctx.scale(1, 0.22); const f = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.6); f.addColorStop(0, 'rgba(255,160,70,0.2)'); f.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = f; ctx.fillRect(-1.6, -1.6, 3.2, 3.2);
  ctx.restore();
}
const coinPos = (u) => [lerp(CHILD[0] + 0.55, 0, u), lerp(1.45, 0.36, u) + 4 * 1.5 * u * (1 - u), lerp(CHILD[2], 0.9, u)];
function coin(ctx, L, t) {
  const u = (t - 0.14) / (COIN - 0.14);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (u >= 0 && u < 1) {
    for (let i = 14; i >= 0; i--) { const v = u - i * 0.018; if (v < 0) continue; const [x, y, k] = proj(L, coinPos(v)); ctx.fillStyle = `rgba(255,200,90,${(1 - i / 15) * 0.55})`; ctx.beginPath(); ctx.arc(x, y, (0.04 * k + 2) * (1 - i / 20), 0, TAU); ctx.fill(); }
    const [x, y, k] = proj(L, coinPos(u)), s = 0.045 * k + 5, flip = Math.abs(Math.cos(t * 34)) * 0.75 + 0.25;
    ctx.fillStyle = '#ffe7a0'; ctx.beginPath(); ctx.ellipse(x, y, s * flip, s, 0.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,235,180,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s * 3, y); ctx.lineTo(x + s * 3, y); ctx.moveTo(x, y - s * 3); ctx.lineTo(x, y + s * 3); ctx.stroke();
  }
  const age = t - COIN;                                   // 入水那一下
  if (age >= 0 && age < 0.45) {
    const [x, y, k] = proj(L, coinPos(1));
    for (let i = 0; i < 18; i++) { const a = hash(i, 4) * TAU, sp = 0.5 + hash(i, 5), up = 1.5 + 2.2 * hash(i, 6), p = [coinPos(1)[0] + Math.cos(a) * sp * age, 0.36 + up * age - 6 * age * age, coinPos(1)[2] + Math.sin(a) * sp * age]; if (p[1] < 0.36) continue; const q = proj(L, p); ctx.fillStyle = `rgba(255,220,150,${1 - age / 0.45})`; ctx.beginPath(); ctx.arc(q[0], q[1], 0.018 * q[2], 0, TAU); ctx.fill(); }
    const g = ctx.createRadialGradient(x, y, 0, x, y, k * 0.8); g.addColorStop(0, `rgba(255,190,90,${0.8 * (1 - age / 0.45)})`); g.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = g; ctx.fillRect(x - k, y - k, k * 2, k * 2);
  }
  ctx.restore();
}

// ── 五、合成 ───────────────────────────────────────────
const shots = [{ id: '一镜', from: 0, to: DUR, what: '硬币入水，独奏、低音、鼓依次唤醒三圈喷泉', view: '细节、主角、全场', hero: '喷泉', cam: '拉远', why: '每进一个声部场面大一号' }];
const events = [{ t: COIN, what: '独奏进入' }, { t: BASS_IN, what: '低音进入' }, { t: DRUM_IN, what: '鼓组进入' }, { t: FINAL, what: '最后一击' }];

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底', shots, events,
  audio: { voice: 'assets/music.wav' },                  // 不要跑 mix：它的响度归一会把三段的强弱压平，直接用合成好的这一轨
  shutter: (t) => (t > DRUM_IN - 0.05 && t < DRUM_IN + 0.55 ? 8 : 1),
  async load() {
    G = gl(W, H);
    const g = G.g;
    P = { bg: G.program(BG), drop: G.program(PFRAG, VERT), copy: G.program(COPY) };
    bg = G.target(); hdr = G.target(); refl = G.target(W / 2, H / 2);
    dataTex = (w, h, fmt, ext, data) => { const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 1, fmt, w, h); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, w, h, ext, g.FLOAT, data); for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, g.NEAREST); return { tex, kind: g.TEXTURE_2D }; };
    const cue = new Float32Array(COLS * N.length * 2);
    N.forEach((o, j) => { for (let i = 0; i < COLS; i++) { const t = i / HZ; cue[(j * COLS + i) * 2] = o.h(t); cue[(j * COLS + i) * 2 + 1] = o.on(t); } });
    cueTex = dataTex(COLS, N.length, g.RG32F, g.RG, cue);
    const l = new Float32Array(N.length * 4);
    lampTex = dataTex(N.length, 1, g.RGBA32F, g.RGBA, l);
    lampTex.set = (t) => { N.forEach((o, i) => l.set([o.a[0], o.a[1], glow(o, t), o.g], i * 4)); g.bindTexture(g.TEXTURE_2D, lampTex.tex); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, N.length, 1, g.RGBA, g.FLOAT, l); };
  },
  draw(ctx, t) {
    const g = G.g, C = camAt(t), L = lens(C.eye, C.at, C.fov), cam = { cP: L.cP, cX: L.cX, cY: L.cY, cZ: L.cZ, foc: L.foc };
    lampTex.set(t);
    const drops = (to, mirror) => {
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(G.empty);
      N.forEach((o, i) => {
        const tint = COL[o.g], dim = mirror ? 1 : 1;
        const run = (mode, count) => G.pass(P.drop, to, { ...cam, t, T: o.T, spread: o.spread, width: o.width, mirror, CUE: cueTex, BG: bg, nz: i, count, mode, ends: [...o.a, ...o.b], tint: tint.map((v) => v * dim) }, () => g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, count));
        run(0, o.n); if (!mirror) { run(1, Math.round(o.n / 9)); if (o.g !== 3) run(2, o.g === 4 ? 160 : o.g === 0 ? 60 : 30); }
      });
      g.disable(g.BLEND);
    };
    g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE); g.disable(g.BLEND); g.bindVertexArray(G.empty);
    g.bindFramebuffer(g.FRAMEBUFFER, refl.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    drops(refl, 1);
    G.pass(P.bg, bg, { ...cam, t, REF: refl, LAMP: lampTex, lv: [0, 1, 2, 3].map((k) => smoothLevel(k, t)), lv4: smoothLevel(4, t) });
    G.pass(P.copy, hdr, { A: bg });
    drops(hdr, 0);
    const hit = pulse(t, DRUM_IN, 0.16) * 0.28 + pulse(t, FINAL, 0.2) * 0.3, hush = between(t, HUSH, DRUM_IN) * rise(t, HUSH, 0.25);
    G.finish(hdr, { t, exposure: (1.12 + hit) * (1 - 0.18 * hush), bloom: 0.2, cut: 1.05, vignette: 0.55, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
    const rim = rimColor(t);
    for (const x of [-13.2, 13.2]) lamp(ctx, L, x, -4);
        grown(ctx, L, 5.6, 10.6, rim, 1.95, true, t, 1); grown(ctx, L, 6.5, 10.9, rim, 1.8, false, t, 2); grown(ctx, L, -6.2, 10.4, rim, 1.9, false, t, 3);
    lamp(ctx, L, 9.6, 8.2);
    child(ctx, L, t, rim, true);
    child(ctx, L, t, rim, false);
    coin(ctx, L, t);
  },
};
