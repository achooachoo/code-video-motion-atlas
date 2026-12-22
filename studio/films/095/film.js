// 095 线框转实体：草地上一只热气球先是整套线框，一圈扫描光自下而上把它变成条纹布和藤篮，扫完点火升空
import { keys, ease, seg, lerp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.75;
const SCENE = `
const float PI=3.14159265, NG=16.;
// P0: x=扫描高度 y=气球离地 z=自转 w=火焰大小    P1: x=扫描带亮度 y,z=两只沙袋的高度
vec3 bl(vec3 p){ vec3 q=p; q.y-=P[0].y; q.xz=rot(P[0].z)*q.xz; return q; }
float env(vec3 q){                                   // 气囊：上面一个球，下面收成口
 float r=length(q.xz), a=atan(q.z,q.x);
 float g=1.+.045*(abs(sin(a*NG*.5))-.6);
 vec2 v=vec2(r/g,q.y);
 float s=length(v-vec2(0,2.62))-1.18;
 vec2 A=vec2(.26,1.16), Bq=vec2(.869,1.821); vec2 pa=v-A, ba=Bq-A; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
 float side=(pa.x*ba.y-pa.y*ba.x)/length(ba);
 float c=max(side, max(1.16-v.y, v.y-1.821));
 return smin(s,c,.12)*.9;
}
float envShell(vec3 q){ return max(abs(env(q)+.012)-.012, 1.19-q.y); }
float wireEnv(vec3 q){
 float d=abs(env(q)); float r=length(q.xz), a=atan(q.z,q.x);
 float mer=abs(fract(a/(2.*PI)*NG)-.5)*2.*PI/NG*r;
 float par=abs(fract(q.y/.19)-.5)*.19;
 float g=min(mer,par);
 float w=length(vec2(d,g))-.0085;
 return max(w, 1.17-q.y);
}
float basket(vec3 q){ vec3 b=q-vec3(0,.34,0); float d=sdB(b,vec3(.34,.27,.34),.07); d=max(d,-sdB(b-vec3(0,.12,0),vec3(.29,.27,.29),.05)); d-=.008*abs(sin(b.y*70.))*abs(sin((b.x+b.z)*55.)); return d; }
float wireBasket(vec3 q){ vec3 b=q-vec3(0,.34,0); vec3 a=abs(b)-vec3(.34,.27,.34);
 float surf=abs(sdB(b,vec3(.34,.27,.34),.0));
 float gx=abs(fract(b.x/.17)-.5)*.17, gy=abs(fract(b.y/.135)-.5)*.135, gz=abs(fract(b.z/.17)-.5)*.17;
 float onx=step(a.x,-.005), onz=step(a.z,-.005);
 float g=min(gy, min(onx>.5?gx:9., onz>.5?gz:9.));
 float e=length(vec2(max(a.x,a.z),min(a.x,a.z)-0.)); vec3 aa=abs(a);
 float edges=min(min(length(aa.xy),length(aa.yz)),length(aa.xz));
 return max(min(length(vec2(surf,g))-.007, edges-.012), sdB(b,vec3(.355,.285,.355),0.));
}
float ropes(vec3 q){ vec3 m=vec3(abs(q.x),q.y,abs(q.z)); float d=sdCap(m,vec3(.30,.60,.30),vec3(.19,1.19,.19),.012);
 d=min(d,sdCap(m,vec3(.30,.60,.30),vec3(.17,.93,.17),.02)); return d; }
float hill(vec3 p){ return p.y - .0 - smoothstep(9.,22.,-p.z)*(1.6+1.1*sin(p.x*.22+1.)+.7*sin(p.x*.53+p.z*.2)); }
vec2 map(vec3 p){
 float g=hill(p)-.035*(vn(p*vec3(3.,0.,3.))-.5)-.02*vn(p*vec3(16.,0.,16.));
 vec2 r=vec2(g*.55,1.);
 // 远处的树
 if(p.z<-6.){ vec2 c=floor(p.xz/2.3); float k=h21(c); if(k>.55&&(c.y+.5)*2.3<-7.2){ vec2 o=(c+.5+vec2(h21(c+3.),h21(c+5.))*.24-.12)*2.3; float base=smoothstep(9.,22.,-o.y)*(1.6+1.1*sin(o.x*.22+1.)+.7*sin(o.x*.53+o.y*.2));
    vec3 q=p-vec3(o.x,base+.42,o.y); r=U(r,vec2((length(q*vec3(1,.85,1))-.36-.05*vn(q*5.))*.5,2.)); }
   r.x=min(r.x,.3); }
 vec3 q=bl(p); float yS=P[0].x;
 float bb=sdB(p-vec3(0,P[0].y+1.9,0),vec3(1.35,1.95,1.35),0.);
 if(bb>.04) r=U(r,vec2(bb+.1,9.));
 else{
  float cutS=q.y-yS, cutW=-cutS;
  float so=envShell(q); r=U(r,vec2(max(so,cutS),10.));
  float bk=basket(q); r=U(r,vec2(max(bk,cutS),11.));
  r=U(r,vec2(max(sdTor(vec3(q.x,q.y-.61,q.z),.0,.0)+9.,cutS),12.));
  vec3 rm=q-vec3(0,.61,0); float rim=length(vec2(max(abs(rm.x),abs(rm.z))-.325,rm.y))-.04; r=U(r,vec2(max(rim,cutS),12.));
  float rp=ropes(q); r=U(r,vec2(max(rp,cutS),13.));
  r=U(r,vec2(max(sdTor(q-vec3(0,.95,0),.17,.025),cutS),14.));
  r=U(r,vec2(max(sdTor(q-vec3(0,1.18,0),.262,.022),cutS),12.));
  float wr=min(min(wireEnv(q),wireBasket(q)),min(rp,min(sdTor(q-vec3(0,.95,0),.17,.008),sdTor(q-vec3(0,1.18,0),.262,.008))));
  r=U(r,vec2(max(wr,cutW),20.));
 }
 // 扫描圈
 if(P[1].x>.001){ vec3 s=p-vec3(0,yS,0); float rr=length(s.xz); r=U(r,vec2(length(vec2(rr-1.55,s.y))-.012*P[1].x,30.)); }
 // 沙袋
 for(int i=1;i<3;i++){ float y=i==1?P[1].y:P[1].z; vec3 s=p-vec3(i==1?-.56:.57,y,i==1?.22:.12); float d=sdE(s,vec3(.12,.15,.12)); r=U(r,vec2(max(d,p.y-yS),15.)); r=U(r,vec2(max(max(abs(d)-.004,min(abs(fract(atan(s.z,s.x)*1.27)-.5)*.1,abs(fract(s.y/.07)-.5)*.07)-.006),yS-p.y),20.)); }
 // 火焰
 if(P[0].w>.01){ vec3 f=q-vec3(0,1.0,0); float h=.36*P[0].w; f.y-=h*.8; f.x+=.03*sin(f.y*19.-T*31.); float d=sdE(f,vec3(.11*P[0].w*(1.-clamp(f.y/h,-.6,.8)*.6),h,.11*P[0].w)); r=U(r,vec2(d*.7,31.)); }
 return r;
}
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6); vec3 q=bl(p); float band=smoothstep(.15,.02,P[0].x-p.y)*P[1].x;
 if(id<1.5){ float a=fbm(p*vec3(1.3,0.,1.3)), b=vn(p*vec3(22.,0.,22.));
   m=mk(mix(lin(84,160,40),lin(176,214,62),a)*(.75+.5*b),.95); m.spec=.15;
   vec2 c=floor(p.xz*4.2); vec2 o=(c+.2+.6*vec2(h21(c),h21(c+9.)))/4.2; float d=length(p.xz-o); float k=h21(c+2.);
   if(k>.78&&d<.05) m.alb=k>.93?lin(255,255,250):k>.86?lin(255,205,40):lin(240,90,140);
   if(d<.016&&k>.78) m.alb=lin(255,190,20);
   float far=smoothstep(8.,22.,-p.z); m.alb=mix(m.alb,lin(104,170,96),far*.7); }
 else if(id<2.5) m=mk(mix(lin(46,112,52),lin(100,160,60),vn(p*7.)),.8);
 else if(id<10.5){ float a=atan(q.z,q.x); float k=floor(a/(2.*PI)*NG+.0); float c=mod(k,4.);
   vec3 col=c<.5?lin(226,40,44):c<1.5?lin(255,246,230):c<2.5?lin(255,184,20):lin(255,246,230);
   float zig=q.y-2.52-.13*abs(fract(a/(2.*PI)*NG)-.5)*2.; if(abs(zig)<.14) col=c<.5||(c>1.5&&c<2.5)?lin(30,76,190):lin(226,40,44);
   if(q.y>3.6) col=lin(30,76,190);
   float seam=abs(fract(a/(2.*PI)*NG)-.5); col*=1.-.3*smoothstep(.46,.5,seam); col*=.95+.07*vn(q*45.);
   m=mk(col,.5); m.spec=.6; m.emit=col*.1;
   float inner=step(dot(n,vec3(q.x,0.,q.z)),0.); m.emit+=col*vec3(1.6,.8,.3)*P[0].w*(inner*.9+.25*smoothstep(2.1,1.2,q.y)); }
 else if(id<11.5){ float wv=step(.5,fract((q.y)*11.+step(.5,fract((q.x+q.z)*9.))*.5)); m=mk(mix(lin(160,98,44),lin(214,152,80),wv),.55); m.emit=m.alb*.03; }
 else if(id<12.5) m=mk(lin(110,58,30),.4);
 else if(id<13.5) m=mk(lin(70,54,40),.6);
 else if(id<14.5){ m=mk(lin(220,224,232),.25); m.metal=1.; }
 else if(id<15.5) m=mk(lin(204,170,116)*(.85+.3*vn(p*40.)),.8);
 else if(id<20.5){ m=mk(lin(26,34,92),.35); float near=smoothstep(.3,.0,p.y-P[0].x)*P[1].x; m.emit=lin(255,210,90)*near*1.6+lin(26,34,92)*.15; }
 else if(id<30.5){ m=mk(vec3(.2),.5); m.emit=vec3(2.4,1.7,.6); }
 else { float k=clamp((q.y-1.0)/.5,0.,1.); m=mk(vec3(0),.9); m.spec=0.; m.emit=mix(vec3(.8,1.3,2.8),vec3(2.1,.75,.05),smoothstep(.05,.45,k)); }
 if(id>9.5&&id<14.5) m.emit+=vec3(2.6,1.8,.6)*band;
 return m;
}
vec3 background(vec3 rd){
 float y=max(rd.y,0.); vec3 c=mix(lin(188,228,252),lin(30,108,214),pow(y*1.5,.55));
 vec2 v=rd.xz/(y+.14); float f=fbm(vec3(v*.75+vec2(T*.015,0.),4.))*.72+.28*vn(vec3(v*3.4,1.));
 float cl=smoothstep(.55,.72,f)*smoothstep(.015,.09,y); float sh=smoothstep(.55,.9,f);
 return mix(c,mix(vec3(1.06,1.04,1.02),vec3(.72,.79,.92),sh*.6),cl);
}
vec3 atmos(vec3 c,float t,vec3 rd){
 c=mix(c,lin(188,224,250),smoothstep(9.,40.,t)*.6);
 if(P[0].w>.01){ vec3 f=vec3(0,1.16+P[0].y,0)-eye; float s=dot(f,rd); if(s<t+.5){ float d2=dot(f,f)-s*s; c+=vec3(1.,.55,.18)*P[0].w*(.35*exp(-d2/.03)+.12*exp(-d2/.3)); } }
 return c;
}
`;

const scanY = (t) => keys(t, [[0, -0.05], [0.6, -0.05], [2.2, 3.95, ease.move]]);
const lift = (t) => { const u = Math.max(0, t - 2.75); return u < 1.2 ? 0.36 * u * u : 0.5184 + 0.864 * (u - 1.2); };
const flame = (t) => keys(t, [[0, 0], [2.28, 0], [2.42, 1.25, ease.arrive], [2.62, 0.95, ease.move], [5.75, 0.95]]) * (t > 2.3 ? 1 + 0.14 * Math.sin(t * 47) + 0.08 * Math.sin(t * 83) : 0);
const bag = (t, t0) => Math.max(0.12, 0.4 + lift(Math.min(t, t0)) - 4.9 * Math.max(0, t - t0) ** 2);

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '扫', from: 0, to: DUR, what: '线框热气球被扫描光从下往上变成实体，点火升空', cam: '摇', why: '气球离地后机位跟着抬头', view: '主角', hero: '热气球，占画面高八成' }],
  events: [{ t: 0.6, what: '开始扫描' }, { t: 2.2, what: '扫到顶' }, { t: 2.35, what: '点火' }, { t: 2.8, what: '沙袋落下，升空' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 50, steps: 230, stepK: 0.8 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const u = lift(t), az = -0.14 + 0.2 * seg(t, 0, DUR, ease.move);
      const d = keys(t, [[0, 8.1], [2.3, 7.7, ease.move], [3.0, 7.75], [5.75, 8.7, ease.move]]);
      const at = [0, 1.98 + u * 0.72, 0], eye = [Math.sin(az) * d, 1.05 + u * 0.12, Math.cos(az) * d];
      const on = seg(t, 0.55, 0.65) - seg(t, 2.18, 2.34);
      return {
        eye, at, fov: 31, aper: 0.022, focus: d - 0.5,
        sunDir: [-0.6, 0.55, 0.6], sunCol: [2.8, 2.35, 1.75], sunSize: 0.02, ambUp: [0.4, 0.55, 0.85], ambDn: [0.26, 0.3, 0.14],
        fillDir: [0.7, 0.2, 0.5], fillCol: [0.2, 0.24, 0.34], rimDir: [0.8, 0.4, -0.5], rimCol: [1.6, 1.3, 0.9],
        P: [[scanY(t), u, 0.35 + t * 0.09, flame(t)], [Math.max(0, on), bag(t, 2.72), bag(t, 2.86)]],
      };
    }, { exposure: 0.83, sat: 1.1 });
  },
};
