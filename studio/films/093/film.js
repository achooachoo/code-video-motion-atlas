// 093 爆炸拆解：汉堡沿竖直装配轴一层层弹开，停住看清每层，再从下往上拍回去，最后一支小旗签插上
import { keys, ease, seg, clamp, lerp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.5;
const SCENE = `
vec3 lay(vec3 p,int i,float y){ vec4 a=P[i]; vec3 q=p-vec3(0,y+a.x,0); q.xz=rot(a.z)*q.xz; q.xy=rot(a.w)*q.xy; float s=1.-a.y; q.y/=s; q.xz*=sqrt(s); return q; }
float dome(vec2 v){ return .58*sqrt(max(0.,1.-dot(v,v)/(1.06*1.06))); }
vec2 seedId;
float sesame(vec3 q){
 vec2 c=floor(q.xz/.17), j=vec2(h21(c),h21(c+7.1))-.5; vec2 v=(c+.5+j*.35)*.17;
 if(length(v)>.86||h21(c+3.3)<.12) return .12;
 vec3 d=q-vec3(v.x,dome(v)+.004,v.y); vec3 nn=normalize(vec3(v.x*.3,max(dome(v),.1),v.y*.3));
 d-=nn*dot(d,nn)*.0; d.xz=rot(h21(c+1.7)*6.283)*d.xz;
 return min(sdE(d,vec3(.055,.028,.03)),.12);
}
vec2 map(vec3 p){
 float zz=p.z+4.2, R0=2.2; float wall=(p.y<R0&&zz<R0)?R0-length(vec2(R0-p.y,R0-zz)):min(p.y,zz);
 vec2 r=vec2(wall,1.);
 r=U(r,vec2(sdCyl(p-vec3(0,.07,0),1.42,.07,.03),2.));
 float bb=sdB(p-vec3(0,2.3,0),vec3(1.5,2.3,1.5),0.);
 if(bb>.03) r=U(r,vec2(bb+.2,1.));
 else{
 // 底下的面包
 { vec3 q=lay(p,0,.285); float d=sdCyl(q,1.03,.145,.11); r=U(r,vec2(d,3.)); }
 // 肉饼
 { vec3 q=lay(p,1,.545); float d=sdCyl(q,1.02,.115,.09)-.035*(fbm(q*6.)-.5)-.014*vn(q*19.); r=U(r,vec2(d*.8,4.)); }
 // 芝士：方片，四角耷拉下来
 { vec3 q=lay(p,2,.69); q.xz=rot(.62)*q.xz; float rr=length(q.xz); q.y+=(.30+P[2].y*.3)*smoothstep(.86,1.22,rr)*smoothstep(.86,1.22,rr);
   r=U(r,vec2(sdB(q,vec3(.90,.024,.90),.02)*.6,5.)); }
 // 番茄两片
 { vec3 q=lay(p,3,.765); vec3 a=q-vec3(-.43,0,.08), b=q-vec3(.45,.035,-.05); b.xy=rot(.05)*b.xy;
   r=U(r,vec2(sdCyl(a,.55,.05,.022),6.)); r=U(r,vec2(sdCyl(b,.55,.05,.022),7.)); }
 // 洋葱圈和酸黄瓜
 { vec3 q=lay(p,4,.845);
   r=U(r,vec2(sdTor(q-vec3(-.35,0,.32),.42,.036),8.)); r=U(r,vec2(sdTor(q-vec3(.42,.02,.22),.34,.033),8.)); r=U(r,vec2(sdTor(q-vec3(.05,.01,-.42),.48,.036),8.));
   r=U(r,vec2(sdCyl(q-vec3(.62,.02,.56),.26,.036,.02),9.)); r=U(r,vec2(sdCyl(q-vec3(-.68,.0,-.18),.25,.036,.02),9.)); r=U(r,vec2(sdCyl(q-vec3(.05,.015,.68),.24,.036,.02),9.)); }
 // 生菜：边缘起皱
 { vec3 q=lay(p,5,.93); float a=atan(q.z,q.x), rr=length(q.xz);
   float wave=(.085*sin(a*9.+rr*4.)+.035*sin(a*19.-rr*9.))*smoothstep(.45,1.15,rr);
   float edge=1.13+.07*sin(a*7.+1.)+.045*sin(a*17.)+.02*sin(a*41.);
   float d=max(abs(q.y-wave)-.024,rr-edge); r=U(r,vec2(d*.55,10.)); }
 // 上面的面包和芝麻
 { vec3 q=lay(p,6,1.0); float d=smax(sdE(q,vec3(1.06,.58,1.06)),-q.y,.1); r=U(r,vec2(d*.9,11.));
   float s=sesame(q); r=U(r,vec2(max(s,-q.y+.2)*.8,12.)); }
 }
 // 掉落的芝麻
 for(int i=0;i<5;i++){ vec4 s=P[8+i]; if(s.y>-1.){ vec3 d=p-s.xyz; d.xz=rot(s.w)*d.xz; r=U(r,vec2(sdE(d,vec3(.06,.03,.033)),12.)); } }
 // 小旗签
 { vec4 f=P[7]; vec3 q=p-vec3(.05,1.45+f.x,0); q.xy=rot(f.y)*q.xy; q.yz=rot(f.z)*q.yz;
   r=U(r,vec2(sdCap(q,vec3(0,-.25,0),vec3(0,.82,0),.02),13.));
   r=U(r,vec2(sdS(q-vec3(0,.27,0),.13),14.)); r=U(r,vec2(sdS(q-vec3(0,.27,.115),.045),15.));
   vec3 fl=q-vec3(.21,.66,0); fl.z-=.045*sin(fl.x*13.-T*9.)*(fl.x+.2)*2.; r=U(r,vec2(sdB(fl,vec3(.2,.125,.008),.004)*.7,16.)); }
 return r;
}
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6);
 if(id<1.5){ m=mk(lin(30,82,208),.85); m.spec=.25; m.emit=lin(30,82,208)*.10; }
 else if(id<2.5){ float g=fbm(vec3(p.x*2.,p.z*15.+sin(p.x*3.),p.y*3.)); m=mk(lin(188,122,66)*(.7+.65*g),.4); if(n.y<.5) m.alb*=.75; }
 else if(id<3.5){ vec3 q=lay(p,0,.285); if(q.y>.11&&n.y>.7){ m=mk(lin(240,196,120)*(.82+.36*vn(q*22.)),.8); float rr=length(q.xz); m.alb=mix(m.alb,lin(214,140,60),smoothstep(.75,1.0,rr)*.8); }
   else m=mk(mix(lin(222,148,56),lin(188,104,34),fbm(q*3.)),.42); }
 else if(id<4.5){ vec3 q=lay(p,1,.545); float g=fbm(q*7.); m=mk(mix(lin(112,58,32),lin(62,30,18),smoothstep(.4,.65,g)),.3); m.alb*=.7+.7*vn(q*24.); m.spec=1.4;
   if(n.y>.6&&abs(fract((q.x+q.z*.6)*2.4)-.5)<.11) m.alb*=.35; }
 else if(id<5.5){ m=mk(lin(255,188,26),.24); m.emit=lin(255,170,20)*.05; }
 else if(id<7.5){ vec3 q=lay(p,3,.765); vec3 a=q-(id<6.5?vec3(-.43,0,.08):vec3(.45,.035,-.05)); float rr=length(a.xz), an=atan(a.z,a.x);
   m=mk(lin(214,34,30),.16); if(abs(n.y)>.7&&rr<.47){ float w=abs(sin(an*3.+.4)); if(rr>.16&&rr<.40&&w>.35) { m=mk(lin(232,88,60),.12); vec2 s=vec2(rr*26.,an*14.); if(length(fract(s)-.5)<.34&&h21(floor(s))>.4) m=mk(lin(250,208,110),.2); } else m=mk(lin(240,110,86),.22); }
   m.emit=m.alb*.04; }
 else if(id<8.5){ m=mk(lin(214,150,205),.22); if(fract(length(p.xz)*16.)<.3) m.alb=lin(250,236,246); m.emit=m.alb*.04; }
 else if(id<9.5){ vec3 q=lay(p,4,.845); m=mk(lin(120,150,40),.2); if(n.y>.7){ m.alb=lin(186,200,92); vec2 s=q.xz*17.; if(length(fract(s)-.5)<.22&&h21(floor(s))>.55) m.alb=lin(232,232,170); } else m.alb*=.7+.5*step(.5,vn(q*14.)); }
 else if(id<10.5){ vec3 q=lay(p,5,.93); float a=atan(q.z,q.x), rr=length(q.xz); float v=smoothstep(.82,1.,abs(sin(a*11.+sin(rr*5.)*1.6)));
   m=mk(mix(lin(72,164,32),lin(170,222,80),smoothstep(.55,1.2,rr)),.42); m.alb=mix(m.alb,lin(200,234,130),v*.55); m.emit=m.alb*.07; }
 else if(id<11.5){ vec3 q=lay(p,6,1.0); if(n.y<-.5){ m=mk(lin(240,196,120)*(.82+.36*vn(q*22.)),.8); }
   else { float h=clamp(q.y/.58,0.,1.); m=mk(mix(lin(232,164,72),lin(178,88,26),smoothstep(.25,1.,h+(fbm(q*2.6)-.5)*.5)),.26); m.alb*=.93+.14*vn(q*30.); m.spec=1.3; } }
 else if(id<12.5){ m=mk(lin(255,232,180),.3); }
 else if(id<13.5) m=mk(lin(224,184,120),.5);
 else if(id<14.5){ m=mk(lin(100,128,30),.12); m.spec=1.5; }
 else if(id<15.5) m=mk(lin(220,50,30),.2);
 else { m=mk(lin(236,36,40),.6); vec3 q=p-vec3(.05,1.45+P[7].x,0); q.xy=rot(P[7].y)*q.xy; if(mod(floor((q.x+.02)*12.5)+floor((q.y-.66)*12.5+8.),2.)<.5) m.alb=lin(255,248,235); m.emit=m.alb*.06; }
 return m;
}
vec3 background(vec3 rd){return lin(34,86,205)*.85;}
vec3 atmos(vec3 c,float t,vec3 rd){return c;}
`;

const LIFT = [0, 0.27, 0.55, 0.86, 1.13, 1.45, 1.95];
const outT = (i) => 0.62 + (6 - i) * 0.11, backT = (i) => 2.85 + (i - 1) * 0.11, FALL = 0.34;
const land = (i) => backT(i) + FALL;
// 第 i 层此刻离装配位置多高、压扁多少
function layer(i, t) {
  let y = 0, sq = 0;
  const e = seg(t, outT(i), outT(i) + 0.5, ease.arrive);
  y = LIFT[i] * e * (1 - seg(t, backT(i), backT(i) + FALL, ease.in));
  sq += 0.07 * seg(t, 0.3, 0.55) * (1 - seg(t, outT(i), outT(i) + 0.12));             // 起飞前先压一下
  const after = (tl, a) => (t > tl ? a * Math.exp(-(t - tl) * 11) * Math.cos((t - tl) * 26) : 0);
  if (i) sq += after(land(i), 0.16);
  for (let j = i + 1; j < 7; j++) sq += after(land(j), 0.045);                          // 上面砸下来，下面跟着颤
  y -= sq * [0, 0.07, 0.14, 0.2, 0.25, 0.3, 0.36][i];
  const spin = (i % 2 ? 1 : -1) * 0.32 * e * (1 - seg(t, backT(i), backT(i) + FALL)) + (i && t > outT(i) && t < backT(i) ? (i % 2 ? 1 : -1) * 0.05 * (t - outT(i)) : 0);
  const tilt = (i % 2 ? 0.045 : -0.045) * e * (1 - seg(t, backT(i), backT(i) + FALL)) * (i ? 1 : 0);
  return [y, sq, spin, tilt];
}
const FLAG = 4.5;
function flag(t) {
  const y = t < FLAG ? lerp(5, 0.05, seg(t, FLAG - 0.3, FLAG, ease.in)) : 0.05 - 0.04 * seg(t, FLAG, FLAG + 0.08);
  const w = t > FLAG ? Math.exp(-(t - FLAG) * 4.2) * Math.sin((t - FLAG) * 23) : 0;
  return [y, w * 0.26 - 0.06, w * 0.08, 0];
}
function seeds(t) {
  const t0 = land(6);
  return [0, 1, 2, 3, 4].map((i) => {
    if (t < t0) return [0, -5, 0, 0];
    const a = [2.6, 0.5, 1.9, 1.1, -0.2][i], v = 0.55 + 0.07 * i, x0 = Math.cos(a) * 0.92, z0 = Math.abs(Math.sin(a)) * 0.92;
    const u = t - t0, fl = 0.5 + 0.045 * i, k = Math.min(u, fl) / fl;
    const x = x0 + Math.cos(a) * v * fl * k * 0.8, z = z0 + Math.abs(Math.sin(a)) * 0.45 * k;
    const y = lerp(1.35, 0.17, k * k) + 4 * 0.45 * k * (1 - k);
    return [x, y, z, a + k * 7];
  });
}

const camD = (t) => keys(t, [[0, 5.5], [0.55, 5.5], [1.75, 8.8, ease.move], [2.75, 8.65], [3.9, 6.0, ease.move], [4.2, 6.0], [5.5, 5.75, ease.move]]);
const camY = (t) => keys(t, [[0, 0.76], [0.55, 0.76], [1.75, 1.76, ease.move], [2.75, 1.76], [3.9, 0.9, ease.move], [4.1, 0.95], [4.6, 1.06, ease.move]]);

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '拆', from: 0, to: DUR, what: '汉堡压一下弹开成七层，停住，再从下往上拍回去，插上小旗', cam: '推', why: '弹开时后退装下整根装配轴，合上时跟回去', view: '主角', hero: '汉堡，占画面高六成以上' }],
  events: [{ t: 0.62, what: '弹开' }, { t: 1.8, what: '停住' }, { t: 2.85, what: '往回落' }, { t: 3.74, what: '面包盖拍上' }, { t: 4.5, what: '插旗' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 32, farT: 30, steps: 190, stepK: 0.85 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const d = camD(t), y = camY(t), az = 0.26 - 0.4 * seg(t, 0, DUR, ease.move), el = 0.27;
      const at = [0, y, 0], eye = [Math.sin(az) * d * Math.cos(el), y + d * Math.sin(el), Math.cos(az) * d * Math.cos(el)];
      return {
        eye, at, fov: 28, aper: 0.035, focus: d - 0.6,
        sunDir: [0.55, 0.72, 0.42], sunCol: [2.7, 2.4, 2.0], sunSize: 0.16, ambUp: [0.42, 0.5, 0.75], ambDn: [0.2, 0.2, 0.34],
        fillDir: [-0.8, 0.2, 0.55], fillCol: [0.3, 0.34, 0.5], rimDir: [-0.6, 0.45, -0.65], rimCol: [1.8, 1.4, 0.9],
        P: [...[0, 1, 2, 3, 4, 5, 6].map((i) => layer(i, t)), flag(t), ...seeds(t)],
      };
    }, { exposure: 0.9, sat: 1.1 });
  },
};
