// 094 剖切与截面：一刀平面从前往后切开沙滩上的鹦鹉螺壳，露出一间间气室；最大那间里蜷着一只寄居蟹，被光一照醒了，爬出壳口挥钳子
import { keys, ease, seg, lerp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 6;
const SCENE = `
const float B=.1749, PM=17.45, RM=1.52, DEL=.3927;      // 每转一圈半径变三倍；PM 是壳口的转角；DEL 是气室间隔
const vec3 C=vec3(-.1,1.36,0);
float rOf(float a){ return RM*exp(B*(a-PM)); }
float ell(vec2 q,vec2 r){ float k0=length(q/r),k1=length(q/(r*r)); return k0<1e-4?-min(r.x,r.y):k0*(k0-1.)/k1; }
// 返回 x=壳（壁、隔板、体管）的距离；y,z = 所在的转角和截面里的径向位置
vec3 shell(vec3 p){
 vec3 q=p-C; float rho=length(q.xy)+1e-5, phi=atan(q.y,q.x);
 float n0=ceil(((log(rho/RM)/B+PM)-phi)/6.2832);
 vec3 best=vec3(9.,0.,0.);
 for(float n=n0-1.;n<=n0+1.;n+=1.){
  float A=phi+6.2832*n; if(A<4.) continue;
  float Ac=min(A,PM), ro=rOf(Ac), ri=ro*.3333, rc=(ro+ri)*.5, h=(ro-ri)*.5, w=h*.98;
  float e=ell(vec2(rho-rc,q.z),vec2(h,w));
  float th=.03+.022*h, ring=abs(e+th)-th;
  float u=(rho-rc)/h, v=q.z/w;
  // 隔板：朝壳口凹进去的弯墙，只到住室之前
  float S=A+.34*(u*u+v*v)-.1*u;
  float wall=max(abs(fract(S/DEL)-.5)*DEL*rho-.02, e);
  wall=max(wall,(S-(PM-2.05))*rho);
  // 体管
  float tube=max(abs(length(vec2(rho-rc+h*.12,q.z))-h*.11)-.013, (A-(PM-2.1))*rho);
  float d=min(ring,min(wall,tube));
  if(A>PM){ d=length(vec2((A-PM)*rho,max(ring,0.)))-.004; }
  if(d<best.x) best=vec3(d,A,u);
 }
 return best;
}
// 寄居蟹：朝右爬（局部 x 向前）
vec3 crabLocal(vec3 p){ vec3 q=p-P[1].xyz; q.xy=rot(P[1].w)*q.xy; return q/P[2].z; }
vec2 crab(vec3 p){
 vec3 q=crabLocal(p); float s=P[2].z;
 float bb=length(q-vec3(.25,0,0))-.95; if(bb>.05) return vec2(bb*s,30.);
 vec2 r=vec2(sdE(q,vec3(.27,.17,.22)),30.);
 r=U(r,vec2(sdE(q-vec3(-.22,-.04,0),vec3(.2,.13,.17)),31.));
 float eye=P[2].x, claw=P[2].y, walk=P[2].w;
 for(float k=-1.;k<2.;k+=2.){
  vec3 b=vec3(.19,.08,.07*k), t=b+vec3(.08+.03*eye,.06+.22*eye,.05*k);
  r=U(r,vec2(sdCap(q,b,t,.028),30.)); r=U(r,vec2(sdS(q-t,.062),32.)); r=U(r,vec2(sdS(q-t-vec3(.028,.022,.04),.017),33.));
  // 钳子
  vec3 sh=vec3(.17,-.05,.19*k), el=sh+vec3(.17,.03+.1*claw,.09*k), hd=el+vec3(.13,.02+.2*claw,-.02*k);
  r=U(r,vec2(sdCap(q,sh,el,.045),30.)); r=U(r,vec2(sdCap(q,el,hd,.05),30.));
  vec3 c=q-hd-vec3(.09,.03,0); float open=.25+.3*claw;
  vec3 c1=c; c1.xy=rot(-.2)*c1.xy; r=U(r,vec2(sdE(c1-vec3(.02,.025,0),vec3(.13,.07,.07)),34.));
  r=U(r,vec2(sdCone(c,vec3(-.03,-.03,0),vec3(.12,-.07-.08*open,0),.04,.008),34.));
  for(float i=0.;i<3.;i+=1.){
   float ph=walk+i*2.1+k*1.6, lift=max(0.,sin(ph))*.07*step(.001,walk);
   vec3 a=vec3(.1-.17*i,-.05,.17*k), m=a+vec3(.05-.07*i,.07,.2*k), f=m+vec3(.04-.05*i+.06*cos(ph),-.27+lift,.06*k);
   r=U(r,vec2(min(sdCap(q,a,m,.036),sdCone(q,m,f,.032,.009)),30.));
  }
 }
 r.x*=s; return r;
}
float sandH(vec2 v){ return .016*sin(v.x*7.+sin(v.y*2.5)*2.+v.y*3.)*smoothstep(.6,1.8,length(v))+.03*(vn(vec3(v*1.6,0.))-.5)+.008*vn(vec3(v*14.,0.)); }
vec2 map(vec3 p){
 float zs=-4.2+.5*sin(p.x*.5)+.18*sin(p.x*1.7);
 float ground=p.y-sandH(p.xz)+smoothstep(zs+1.2,zs-.6,p.z)*.22;
 vec2 r=vec2(ground*.8,1.);
 float sea=p.y+.1-.035*(vn(vec3(p.x*1.1,T*.8,p.z*1.9))-.5)-.008*sin(p.x*3.+p.z*5.-T*2.6+4.*vn(vec3(p.xz*.7,0.)));
 r=U(r,vec2(sea,2.));
 float bb=length(p-C)-1.85;
 if(bb>.05) r=U(r,vec2(bb+.1,10.));
 else{ vec3 s=shell(p); r=U(r,vec2(max(s.x,p.z-P[0].x)*.7,10.)); }
 r=U(r,crab(p));
 // 切面的框
 if(P[0].y>.001){ vec3 q=p-vec3(-.1,1.42+P[0].z,P[0].x+.004); float fx=max(abs(q.x)-1.78,abs(q.y)-1.56), fr=length(vec2(fx,q.z))-.013*P[0].y; r=U(r,vec2(fr,40.)); }
 // 贝壳和小石子、海星
 r=U(r,vec2(sdE(p-vec3(-2.25,.07,.6),vec3(.24,.1,.19)),20.));
 r=U(r,vec2(sdE(p-vec3(-1.9,.04,1.15),vec3(.1,.06,.12)),21.));
 r=U(r,vec2(sdE(p-vec3(2.5,.05,-.3),vec3(.17,.09,.14)),21.));
 r=U(r,vec2(sdE(p-vec3(1.75,.02,1.35),vec3(.07,.04,.08)),20.));
 vec3 st=p-vec3(2.05,.05,.75); float sb=length(st)-.5;
 if(sb<.05){ float a=atan(st.z,st.x)+.4, rr=length(st.xz); float k=cos(a*5.)*.5+.5; float arm=.13+.3*pow(k,3.); float d=max(rr-arm,abs(st.y)-.06*(1.-rr/(arm+.05)))-.012; r=U(r,vec2(d*.5,22.)); }
 else r=U(r,vec2(sb+.1,22.));
 return r;
}
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6);
 if(id<1.5){ float zs=-4.2+.5*sin(p.x*.5)+.18*sin(p.x*1.7); float g=h31(floor(p*55.));
   m=mk(lin(228,196,146)*(.9+.2*g)*(.92+.16*vn(p*3.)),.95); m.spec=.3; float wet=smoothstep(zs+1.1,zs+.3,p.z); m.alb=mix(m.alb,lin(196,164,118),wet); m.rough=mix(.95,.2,wet); }
 else if(id<2.5){ float zs=-4.2+.5*sin(p.x*.5)+.18*sin(p.x*1.7); float deep=smoothstep(0.,14.,zs-p.z);
   m=mk(mix(lin(48,190,190),lin(8,84,160),deep),.1); m.spec=1.2; m.emit=m.alb*.03;
   float f=smoothstep(.45,.0,abs(zs-p.z-.25-.12*sin(T*2.2))-.06)*smoothstep(.3,.7,vn(p*5.+vec3(0,0,T)));
   float f2=smoothstep(.25,.0,abs(zs-p.z-2.6-.4*sin(T*1.4+p.x*.4)))*smoothstep(.45,.75,vn(p*3.));
   m.alb=mix(m.alb,vec3(.85),max(f,f2*.8)); m.rough=max(m.rough,f); }
 else if(id<10.5){
   vec3 s=shell(p); vec3 q=p-C; float rho=length(q.xy);
   if(abs(p.z-P[0].x)<.006&&n.z>.6&&s.x<-.001){            // 切面
     m=mk(lin(252,240,222),.5); float edge=smoothstep(-.013,-.006,s.x); m.alb=mix(m.alb,lin(172,84,54),edge); m.alb*=.93+.1*sin(s.x*520.); m.emit=m.alb*.08; }
   else{
     float Ac=min(s.y,PM), ro=rOf(Ac), ri=ro*.3333, h=(ro-ri)*.5; float e=ell(vec2(rho-(ro+ri)*.5,q.z),vec2(h,h*.98));
     if(e>-(.03+.022*h)){                                    // 外壳：乳白底，红褐火焰纹
       float a=s.y*13.+2.2*sin(s.z*3.+s.y*2.)+4.*(vn(vec3(s.y*3.,s.z*2.,1.))-.5);
       float st=smoothstep(.05,.45,sin(a))*smoothstep(-.55,.25,s.z+.3*(vn(q*4.)-.5));
       m=mk(mix(lin(255,244,224),lin(178,66,30),st),.24); m.alb*=.93+.1*vn(q*vec3(18,18,4)); }
     else {                                                   // 里面：珍珠层
       float v=dot(n,normalize(eye-p)); vec3 ir=.5+.5*cos(6.2832*(v*1.3+vn(q*3.)*.8+vec3(0,.33,.66)));
       m=mk(mix(lin(238,226,226),ir,.22),.14); m.spec=1.6; m.emit=m.alb*.16; }
   }
 }
 else if(id<20.5){ m=mk(lin(248,196,170),.35); m.alb*=.8+.35*step(.5,fract(atan(p.z-.6,p.x+2.25)*5.)); }
 else if(id<21.5) m=mk(lin(196,186,176),.5);
 else if(id<22.5){ m=mk(lin(255,112,56),.55); if(h31(floor(p*28.))>.82) m.alb=lin(255,196,140); }
 else if(id<30.5){ vec3 q=crabLocal(p); m=mk(mix(lin(232,62,30),lin(255,130,60),vn(q*9.)),.3); }
 else if(id<31.5) m=mk(lin(240,140,90),.4);
 else if(id<32.5) m=mk(lin(30,22,24),.05);
 else if(id<33.5){ m=mk(vec3(.9),.3); m.emit=vec3(.9); }
 else if(id<34.5){ vec3 q=crabLocal(p); m=mk(lin(214,40,28),.25); if(h31(floor(q*22.))>.86) m.alb=lin(255,190,150); }
 else { m=mk(lin(70,220,255),.3); m.emit=lin(70,220,255)*1.1; }
 return m;
}
vec3 background(vec3 rd){
 float y=max(rd.y,0.); vec3 c=mix(lin(196,232,250),lin(36,118,214),pow(y,.45));
 vec2 v=rd.xz/(y+.06); float cl=smoothstep(.52,.78,fbm(vec3(v*.32,2.)))*smoothstep(.01,.12,y)*smoothstep(.9,.3,y);
 return mix(c,vec3(1.02,1.02,1.04),cl);
}
vec3 atmos(vec3 c,float t,vec3 rd){ return mix(c,lin(196,232,250),smoothstep(14.,55.,t)*.85); }
`;

const cut = (t) => keys(t, [[0, 0.66], [0.75, 0.66], [1.0, 0.56, ease.in], [2.1, 0.17], [2.75, 0.0, ease.arrive]]);
const frameOn = (t) => seg(t, 0.55, 0.8) - seg(t, 3.25, 3.6);
const PM = 17.45, rOf = (a) => 1.52 * Math.exp(0.1749 * (a - PM));
// 蟹沿气室的中线往壳口爬，出口以后踩到沙上
function crabPose(t) {
  const go = seg(t, 3.85, 5.0, ease.move), wake = seg(t, 3.15, 3.45, ease.arrive);
  const A = lerp(PM - 1.15, PM - 0.1, seg(t, 3.85, 4.55, ease.move)), ro = rOf(A), rc = ro * 0.667;
  let x = -0.1 + rc * Math.cos(A) , y = 1.36 + rc * Math.sin(A) - 0.05, ang = -(A + Math.PI / 2 - Math.PI * 2 * 3);
  const out = seg(t, 4.4, 5.15, ease.move);
  x += out * 1.02; y = lerp(y, 0.3, out); ang = Math.atan2(Math.sin(ang), Math.cos(ang)) * (1 - out);
  const bob = 0.025 * Math.sin(t * 13) * (t > 3.85 && t < 5.1 ? 1 : 0);
  const claw = keys(t, [[0, 0], [3.4, 0], [3.65, 0.5, ease.arrive], [3.95, 0.15, ease.move], [5.0, 0.2], [5.2, 1.15, ease.arrive], [5.4, 0.7, ease.move], [5.6, 1.2, ease.arrive], [5.85, 0.9, ease.move]]);
  const walk = go > 0 && go < 1 ? (t - 3.85) * 17 : 0;
  return { pos: [x, y + bob, out * 0.12], ang, p2: [wake, claw, lerp(0.7, 1.05, seg(t, 3.9, 5.0, ease.move)), walk] };
}

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '切', from: 0, to: DUR, what: '平面从前往后切开鹦鹉螺，露出气室和里面的寄居蟹，蟹醒来爬出壳口', cam: '推', why: '从斜侧转到正对切面', view: '主角', hero: '鹦鹉螺壳，占画面高七成' }],
  events: [{ t: 0.75, what: '开始切' }, { t: 2.75, what: '切到正中停住' }, { t: 3.3, what: '蟹伸出眼柄' }, { t: 3.9, what: '爬出壳口' }, { t: 5.2, what: '挥钳' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 60, steps: 220, stepK: 0.85 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const az = keys(t, [[0, 0.56], [0.7, 0.5], [2.9, 0.08, ease.move], [6, -0.02, ease.move]]), d = keys(t, [[0, 5.8], [2.9, 5.45, ease.move], [3.6, 5.45], [6, 5.85, ease.move]]);
      const x = keys(t, [[0, -0.05], [3.6, -0.05], [5.4, 0.38, ease.move]]);
      const at = [x, 1.28, 0], eye = [x + Math.sin(az) * d, 2.2, Math.cos(az) * d], c = crabPose(t);
      return {
        eye, at, fov: 31, aper: 0.028, focus: d - 0.15,
        sunDir: [0.42, 0.78, 0.5], sunCol: [2.5, 2.3, 1.95], sunSize: 0.03, ambUp: [0.42, 0.58, 0.82], ambDn: [0.42, 0.32, 0.2],
        fillDir: [-0.6, 0.25, 0.75], fillCol: [0.22, 0.26, 0.34], rimDir: [-0.7, 0.4, -0.6], rimCol: [1.3, 1.2, 1.0],
        P: [[cut(t), frameOn(t), seg(t, 3.2, 3.7, ease.in) * 3.2, 0], [...c.pos, c.ang], c.p2],
      };
    }, { exposure: 0.74, sat: 1.1 });
  },
};
