// 097 点云成面：深海里探测器发一圈声呐，海底亮起点云，停住看清轮廓，再由近到远每两帧补出一排实面，原来是一艘沉船；探照灯打亮，宝箱盖弹开
import { keys, ease, seg } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.5;
const T0 = 1.45, ROW = 0.23, ZMAX = 1.75;
const SCENE = `
const float T0=${T0}, ROW=${ROW}, ZMAX=${ZMAX}, SP=.082;
const vec3 SRC=vec3(-1.98,2.36,.9);
float hullW(float x){ return .78*pow(max(0.,1.-pow(x/2.25,2.)),.62); }
float deckY(float x){ return .78+.2*pow(x/1.9,2.)+(x<0.?.06*x*x*.3:0.); }
vec3 ship(vec3 p){ vec3 q=p-vec3(.1,.02,-.25); q.xz=rot(.2)*q.xz; q.yz=rot(-.16)*q.yz; q.xy=rot(.045)*q.xy; return q; }
float gnd(vec2 v){ return .1*(vn(vec3(v*.8,0.))-.5)+.014*sin(v.x*9.+sin(v.y*3.)*2.5)+.16*exp(-dot(v-vec2(.3,-.2),v-vec2(.3,-.2))*.45); }
// x=距离 y=材质号
vec2 wreck(vec3 p){
 vec2 r=vec2((p.y-gnd(p.xz))*.8,1.);
 vec3 q=ship(p);
 float bb=sdB(q-vec3(.15,1.45,0),vec3(2.7,1.6,1.05),0.);
 if(bb>.05) r=U(r,vec2(bb+.1,2.));
 else{
  float w=max(hullW(q.x),.04), dy=deckY(q.x);
  vec2 e=vec2(q.z/w,(q.y-dy)/.98);
  float h=max((length(e)-1.)*min(w,.98)*.8, q.y-dy); h=max(h,abs(q.x)-2.2);
  h-=.008*step(.82,fract((q.y-.14*q.x*q.x*.2)*8.5));
  float shell=max(h,-(h+.075));
  float hole=length((q-vec3(.55,.45,.72))*vec3(1.,1.35,.8))-.46-.14*(vn(q*7.)-.5)*2.; shell=max(shell,-hole);
  r=U(r,vec2(shell,2.));
  // 肋骨
  float rib=max(max(abs(h+.1)-.045, abs(fract(q.x/.27)-.5)*.27-.028), abs(q.x)-1.9); r=U(r,vec2(rib,3.));
  float deck=max(max(abs(q.y-dy+.14)-.025, h+.02), -(length((q.xz-vec2(.45,.2))*vec2(.8,1.))-.34)); r=U(r,vec2(deck,4.));
  // 舷墙上沿
  float rail=max(max(abs(length(e)-1.)*min(w,.98)*.8-.045, abs(q.y-dy-.02)-.035), abs(q.x)-2.18); r=U(r,vec2(rail,3.));
  // 船尾楼和窗
  vec3 c=q-vec3(-1.62,deckY(-1.62)+.2,0); float cab=sdB(c,vec3(.42,.3,.45),.03);
  cab=max(cab,-sdB(vec3(mod(c.z+.13,.26)-.13,c.y-.02,c.x+.42),vec3(.075,.1,.06),.02)); r=U(r,vec2(cab,3.));
  r=U(r,vec2(sdB(c-vec3(0,.33,0),vec3(.48,.035,.5),.015),4.));
  // 两根桅杆：一根完整带破帆，一根折断
  r=U(r,vec2(sdCone(q,vec3(-.35,.5,0),vec3(-.5,2.75,0),.085,.045),3.));
  vec3 ym=q; ym.x+=.43; ym.xz=rot(-1.05)*ym.xz; ym.x-=.43;
  r=U(r,vec2(sdCap(ym,vec3(-.45,2.35,-.85),vec3(-.47,2.22,.85),.038),3.));
  r=U(r,vec2(sdCap(ym,vec3(-.4,1.3,-.72),vec3(-.4,1.4,.72),.034),3.));
  vec3 s=ym-vec3(-.43,1.82,0); s.x+=.2*cos(s.z*1.7)-.1+s.y*.07;
  float sail=max(max(abs(s.x)-.012,abs(s.z)-.68+.07*s.y), abs(s.y)-.46+.02*sin(s.z*9.));
  float tear=vn(vec3(s.z*3.2,s.y*3.2,1.))+.35*vn(vec3(s.z*9.,s.y*9.,4.))-.86+max(0.,-s.y)*.55; sail=max(sail,tear*.25);
  r=U(r,vec2(sail*.8,5.));
  r=U(r,vec2(sdCone(q,vec3(.95,.6,0),vec3(1.12,1.55,.08),.075,.062),3.));
  r=U(r,vec2(sdCone(q,vec3(1.12,1.5,.08),vec3(2.0,1.2,.55),.055,.02),3.));
  r=U(r,vec2(sdCone(q,vec3(1.85,deckY(1.85)-.05,0),vec3(2.75,1.55,0),.06,.03),3.));
  r=U(r,vec2(sdCap(q,vec3(-.5,2.72,0),vec3(2.7,1.54,0),.008),6.));
  r=U(r,vec2(sdCap(q,vec3(-.5,2.72,0),vec3(-1.85,1.55,0),.008),6.));
 }
 // 铁锚、火炮（铜绿）
 vec3 a=p-vec3(-1.95,.3,1.0); a.xy=rot(.4)*a.xy; a.xz=rot(-.3)*a.xz;
 float an=sdCap(a,vec3(0,-.22,0),vec3(0,.38,0),.04); an=min(an,sdTor((a-vec3(0,.46,0)).xzy,.085,.025)); an=min(an,sdCap(a,vec3(-.17,.27,0),vec3(.17,.27,0),.032));
 an=min(an,max(sdTor((a-vec3(0,.05,0)).xzy,.3,.042),a.y+.07)); r=U(r,vec2(an,7.));
 vec3 g=p-vec3(1.85,.2,.85); g.xz=rot(.5)*g.xz; g.xy=rot(.12)*g.xy;
 r=U(r,vec2(min(sdCone(g,vec3(-.34,0,0),vec3(.34,.03,0),.13,.08),sdTor((g-vec3(.34,.03,0)).yxz,.08,.028)),7.));
 r=U(r,vec2(sdCyl((g-vec3(-.12,-.11,0)).xzy,.11,.19,.02),3.));
 // 宝箱
 vec3 b=p-vec3(.3,.2,1.3); b.xz=rot(-.25)*b.xz;
 float box=max(sdB(b,vec3(.3,.17,.2),.025),-sdB(b-vec3(0,.06,0),vec3(.26,.17,.16),.01)); r=U(r,vec2(box,8.));
 vec3 l=b-vec3(0,.17,-.2); l.yz=rot(-P[0].x)*l.yz; l-=vec3(0,0,.2);
 float lid=max(length(vec2(l.y*1.5,l.z))-.2, -l.y); lid=max(lid,abs(l.x)-.3); lid=max(lid,-(length(vec2(l.y*1.5,l.z))-.155)); r=U(r,vec2(lid*.7,8.));
 float coins=sdE(b-vec3(0,.085,0),vec3(.27,.13,.17))-.02*vn(b*30.); r=U(r,vec2(coins,9.));
 // 礁石和海草
 r=U(r,vec2((sdE(p-vec3(-2.85,.2,-.5),vec3(.62,.45,.5))-.14*vn(p*3.5))*.7,10.));
 r=U(r,vec2((sdE(p-vec3(2.9,.25,-.8),vec3(.75,.6,.6))-.18*vn(p*3.))*.7,10.));
 r=U(r,vec2((sdE(p-vec3(-1.0,.0,1.55),vec3(.3,.16,.22))-.07*vn(p*6.))*.7,10.));
 for(int i=0;i<7;i++){ float fi=float(i); vec3 o=vec3(i<4?-2.9+fi*.2:2.35+(fi-4.)*.3, 0, i<4?.15-fi*.12:-.2+(fi-4.)*.25);
  vec3 k=p-o; float hh=.7+.5*h21(vec2(fi,2.)); if(length(k.xz)<.55){ float u=clamp(k.y/hh,0.,1.); k.x-=.14*u*sin(u*5.+T*1.8+fi); k.z-=.08*u*sin(u*4.+T*1.4+fi*2.);
   float d=max(length(vec2(k.x,k.z*2.6))-.06*(1.-u*.8), max(k.y-hh,-k.y)); r=U(r,vec2(d*.5,11.)); } else r=U(r,vec2(length(k.xz)-.45,11.)); }
 return r;
}
float edgeZ(){ return T<T0?9.:ZMAX-ROW*(floor((T-T0)*12.)+1.); }
float dotsD(vec3 p){ vec3 c=(fract(p/SP+.5)-.5)*SP; return length(c)-.019; }
vec3 lampPos(){ return SRC+vec3(0,.04*sin(T*2.1),0); }
vec2 rov(vec3 p){
 vec3 q=p-lampPos()-vec3(-.22,.1,0);
 float bb=length(q)-.55; if(bb>.05) return vec2(bb+.05,20.);
 q.xy=rot(.55)*q.xy;
 vec2 r=vec2(sdB(q,vec3(.24,.14,.19),.09),20.);
 r=U(r,vec2(sdCap(vec3(q.x,q.y,abs(q.z)),vec3(-.16,.17,.12),vec3(.14,.17,.12),.055),21.));
 r=U(r,vec2(sdCyl((q-vec3(.27,-.02,0)).yxz,.1,.05,.015),21.));
 r=U(r,vec2(sdS(q-vec3(.3,-.02,0),.072),22.));
 r=U(r,vec2(sdTor((q-vec3(-.3,0,0)).yxz,.1,.022),21.));
 r=U(r,vec2(sdS(q-vec3(.18,.02,.19),.045),23.));
 return r;
}
vec2 map(vec3 p){
 vec2 w=wreck(p); float zc=edgeZ();
 vec2 r=vec2(max(w.x,zc-p.z),w.y);
 if(zc>-4.){
  float d=max(max(abs(w.x)-.009,dotsD(p)), p.z-zc);
  d=max(d,length(p-SRC)-P[0].y);
  r=U(r,vec2(d*.9,40.));
 }
 r=U(r,rov(p));
 // 声呐圈
 if(P[0].y>.1&&P[0].y<7.){ float d=max(abs(length(p-SRC)-P[0].y)-.022, abs(p.y-gnd(p.xz)-.03)-.008); r=U(r,vec2(d*.6,41.)); }
 return r;
}
float spot(vec3 p){ vec3 d=p-lampPos(); float l=length(d); vec3 ax=normalize(vec3(.35,.55,.1)-lampPos()); float c=dot(d/l,ax); return smoothstep(.80,.95,c)/(1.+l*l*.045); }
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.7); vec3 q=ship(p); float lit=P[0].z, sp=spot(p)*lit;
 float g=fbm(p*3.), grain=vn(q*vec3(4.,38.,38.));
 if(id<1.5) m=mk(mix(lin(120,108,88),lin(176,160,124),g)*(.85+.3*vn(p*20.)),.95);
 else if(id<2.5){ float pl=floor(q.y*8.5); m=mk(mix(lin(104,60,34),lin(164,104,56),grain*.6+.4*h21(vec2(pl,floor(q.x*1.6+pl*.37)))),.7); float moss=smoothstep(.52,.7,fbm(q*2.3+4.)); m.alb=mix(m.alb,lin(58,136,104),moss*.7); }
 else if(id<3.5){ m=mk(mix(lin(120,74,42),lin(178,122,70),grain),.65); m.alb=mix(m.alb,lin(60,132,104),smoothstep(.56,.74,fbm(q*3.+9.))*.6); }
 else if(id<4.5){ m=mk(mix(lin(120,90,60),lin(170,130,84),grain)*(.55+.45*step(.1,abs(fract(q.z*7.)-.5))),.7); }
 else if(id<5.5){ m=mk(lin(186,176,148)*(.7+.5*g),.9); m.emit=m.alb*sp*.25; }
 else if(id<6.5) m=mk(lin(90,80,60),.8);
 else if(id<7.5){ m=mk(mix(lin(48,150,124),lin(132,214,180),smoothstep(.35,.7,fbm(p*9.))),.45); m.spec=1.4; if(fbm(p*6.+2.)>.62) m.alb=lin(140,82,44); }
 else if(id<8.5){ vec3 b=p-vec3(.3,.2,1.3); b.xz=rot(-.25)*b.xz; m=mk(lin(130,62,34)*(.8+.4*vn(b*vec3(3.,30.,30.))),.5); if(abs(abs(b.x)-.19)<.035||(abs(b.x)<.045&&b.y>.06&&b.y<.17)){ m=mk(lin(226,176,70),.3); m.metal=.9; } }
 else if(id<9.5){ m=mk(lin(255,196,60),.22); m.metal=1.; float c=vn(p*42.); m.alb*=.7+.6*c; n=normalize(n+.5*(vec3(vn(p*30.),vn(p*30.+4.),vn(p*30.+8.))-.5)); m.emit=lin(255,180,40)*(.25+1.5*smoothstep(.55,.8,c))*P[0].w; }
 else if(id<10.5){ m=mk(mix(lin(56,58,70),lin(104,96,96),g),.85); if(fbm(p*5.)>.6) m.alb=lin(150,70,100); }
 else if(id<11.5){ m=mk(mix(lin(30,110,60),lin(110,180,60),clamp(p.y,0.,1.)),.6); }
 else if(id<20.5){ m=mk(lin(255,190,20),.3); m.emit=m.alb*.12; return m; }
 else if(id<21.5){ m=mk(lin(70,76,90),.3); m.emit=m.alb*.2; return m; }
 else if(id<22.5){ m=mk(vec3(.9),.2); m.emit=vec3(3.,4.,4.4)*(.35+.65*lit); return m; }
 else if(id<23.5){ m=mk(vec3(.2),.2); m.emit=vec3(3.,.3,.2)*step(.5,fract(T*1.6)); return m; }
 else if(id<40.5){ m=mk(vec3(0),.9); m.spec=0.; float depth=clamp((ZMAX-p.z)/3.2,0.,1.); float wave=exp(-pow((length(p-SRC)-P[0].y)*3.,2.));
   m.emit=mix(vec3(.25,2.0,2.4),vec3(.05,.45,1.5),depth)*(.85+1.6*wave); if(w_is_hull(p)) m.emit*=1.25; return m; }
 else { m=mk(vec3(0),.9); m.spec=0.; m.emit=vec3(.2,1.6,2.0)*exp(-P[0].y*.18); return m; }
 // 补出实面后，原来的点留 4 帧再暗下去
 float rt=T0+(floor((ZMAX-p.z)/ROW))/12., age=T-rt;
 float keep=1.-smoothstep(4./24.,10./24.,age);
 if(T>=T0&&keep>0.&&dotsD(p)<.004) m.emit+=vec3(.2,2.0,2.4)*keep;
 m.emit+=vec3(.4,2.4,2.8)*exp(-max(p.z-edgeZ(),0.)*45.)*step(edgeZ(),3.)*step(-1.6,edgeZ());
 m.alb*=mix(.45,1.25,max(sp,1.-lit));
 m.emit+=m.alb*vec3(1.2,1.45,1.5)*sp*(.22+.5*max(dot(n,normalize(lampPos()-p)),0.));
 m.emit+=m.alb*vec3(.04,.16,.26);
 vec3 gp=vec3(.3,.42,1.3)-p; float gd=length(gp); if(id<8.5||id>9.5) m.emit+=m.alb*vec3(3.2,1.9,.5)*P[0].w*max(dot(n,gp/gd),0.)/(1.+gd*gd*3.5);
 return m;
}
vec3 water(vec3 rd){ return mix(vec3(.0018,.0055,.014),vec3(.008,.05,.1),smoothstep(-.2,.55,rd.y)); }
vec3 background(vec3 rd){return water(rd);}
vec3 atmos(vec3 c,float t,vec3 rd){
 c=mix(c,water(rd),1.-exp(-max(t-6.,0.)*.16));
 float lit=P[0].z, tm=min(t,12.), acc=0.;
 for(float i=0.;i<14.;i++){ float s=(i+h21(gl_FragCoord.xy+i))/14.*tm; vec3 p=eye+rd*s; vec3 d=p-lampPos(); float l=length(d); vec3 ax=normalize(vec3(.35,.55,.1)-lampPos()); acc+=smoothstep(.86,.97,dot(d/l,ax))/(.6+l*l*.5)*(.6+.8*vn(p*2.+vec3(0,T*.3,0))); }
 c+=vec3(.05,.13,.17)*acc*tm/14.*lit*.9;
 vec3 g=vec3(.3,.45,1.3)-eye; float s=dot(g,rd); if(P[0].w>.01&&s<t+.4){ float d2=dot(g,g)-s*s; c+=vec3(1.,.66,.18)*P[0].w*(.16*exp(-d2/.05)+.06*exp(-d2/.4)); }
 return c;
}
`.replace('if(w_is_hull(p)) m.emit*=1.25; ', 'if(p.y>gnd(p.xz)+.05) m.emit*=1.3; else m.emit*=.22; ');

const ping = (t) => keys(t, [[0, 0], [0.12, 0.05], [1.15, 7.2, ease.move]]);
const lit = (t) => keys(t, [[0, 0], [2.75, 0], [2.88, 0.45], [2.98, 0.2], [3.25, 1, ease.arrive]]);
const lid = (t) => keys(t, [[0, 0], [3.55, 0], [3.7, -0.1, ease.move], [4.1, 2.05, ease.arrive], [4.35, 1.85, ease.move], [4.6, 1.95, ease.move]]);
const gold = (t) => seg(t, 3.75, 4.3, ease.arrive);

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '扫', from: 0, to: DUR, what: '声呐扫出点云，由近到远补成沉船，探照灯亮，宝箱打开', cam: '推', why: '最后靠近宝箱', view: '主角', hero: '沉船，占画面宽七成' }],
  events: [{ t: 0.15, what: '发出声呐' }, { t: 1.45, what: '开始补面' }, { t: 2.8, what: '探照灯亮' }, { t: 3.7, what: '宝箱打开' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 30, steps: 240, stepK: 0.9 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const az = keys(t, [[0, 0.02], [3.2, 0.2, ease.move], [5.5, 0.14, ease.move]]), d = keys(t, [[0, 7.0], [3.3, 6.7, ease.move], [5.5, 6.15, ease.move]]);
      const x = keys(t, [[0, -0.15], [3.4, -0.1], [5.5, 0.02, ease.move]]), y = keys(t, [[0, 1.2], [3.4, 1.18], [5.5, 1.1, ease.move]]);
      const at = [x, y, 0], eye = [x + Math.sin(az) * d, y + d * 0.23, Math.cos(az) * d];
      const k = lit(t), on = seg(t, 1.45, 2.6);
      return {
        eye, at, fov: 31, aper: 0.02, focus: d - 0.7,
        sunDir: [-0.55, 0.72, 0.42], sunCol: [0.18 * on + 1.5 * k, 0.3 * on + 1.75 * k, 0.45 * on + 1.85 * k], sunSize: 0.05,
        ambUp: [0.1 * on + 0.06 * k, 0.24 * on + 0.1 * k, 0.4 * on + 0.14 * k], ambDn: [0.02, 0.05, 0.09],
        fillDir: [0.8, 0.2, 0.55], fillCol: [0.03 * on, 0.1 * on, 0.18 * on], rimDir: [0.5, 0.5, -0.7], rimCol: [0.15 * on, 0.9 * on, 1.2 * on],
        P: [[lid(t), ping(t), k, gold(t)]],
      };
    }, { exposure: 1.0, sat: 1.1, contrast: 0.14, vignette: 0.35 });
  },
};
