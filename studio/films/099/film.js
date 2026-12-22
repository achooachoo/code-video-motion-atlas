// 099 走跑循环与落脚：午后画室里小鸭子从蓝颜料盘里走出来，在长纸上走出一串脚印，越走越快跑起来，停下回头看
import { keys, ease, seg, lerp, clamp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 6;
const SCENE = `
// P0 身体(x,起伏,左右晃,扭)  P1 左脚(x,y,俯仰,z)  P2 右脚  P3 头(转,俯仰,张嘴,扇翅)  P4.. 脚印(x,z,浓淡) P28.x 脚印数
float foot2(vec2 v){
 vec2 h=vec2(-.07,0.); float d=9.;
 for(float k=-1.;k<2.;k+=1.){ vec2 t=vec2(.17-.02*abs(k),.14*k); vec2 pa=v-h, ba=t-h; float u=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); d=min(d,length(pa-ba*u)-.021-.011*u*u); }
 vec2 q=vec2(v.x,abs(v.y)); vec2 a=h, b=vec2(.12,.125); vec2 e=b-a; float side=dot(q-a,vec2(-e.y,e.x))/length(e); float web=max(side, v.x-.105+.6*v.y*v.y); web=max(web,-v.x+h.x); web=max(web,.046-length(q-vec2(.172,.072)));
 return min(d,web);
}
float foot3(vec3 p, vec4 f){ vec3 q=p-vec3(f.x,f.y,f.w); q.xy=rot(-f.z)*q.xy; float d=foot2(q.xz); vec2 w=vec2(d,abs(q.y-.02)-.012); return min(max(w.x,w.y),0.)+length(max(w,0.))-.01; }
vec3 bodyL(vec3 p){ vec3 q=p-vec3(P[0].x,P[0].y,0.); q.xz=rot(P[0].w)*q.xz; q.yz-=vec2(.3,0.); q.yz=rot(P[0].z)*q.yz; q.yz+=vec2(.3,0.); return q; }
vec3 headL(vec3 q){ vec3 h=q-vec3(.2,.78,0.); h.xz=rot(P[3].x)*h.xz; h.xy=rot(-P[3].y)*h.xy; return h; }
vec2 duck(vec3 p){
 float bb=length(p-vec3(P[0].x,.62,0.))-1.15; if(bb>.02) return vec2(bb+.24,10.);
 vec3 q=bodyL(p);
 vec3 b=q-vec3(-.05,.49,0.); b.xy=rot(-.14)*b.xy;
 float body=sdE(b,vec3(.38,.27,.29));
 body=smin(body,sdS(q-vec3(.17,.53,0.),.2),.1);
 body=smin(body,sdCone(q,vec3(-.28,.54,0.),vec3(-.52,.72,0.),.13,.015),.1);
 vec3 h=headL(q);
 body=smin(body,sdCap(q,vec3(.16,.62,0.),vec3(.22,.82,0.),.11),.08);
 float head=sdS(h-vec3(.05,.15,0.),.235);
 head=smin(head,sdS(vec3(h.x-.14,h.y-.1,abs(h.z)-.09),.09),.06);
 head=smin(head,sdCap(h,vec3(.02,.36,0.),vec3(-.07,.47,.02),.016),.025); head=smin(head,sdCap(h,vec3(.04,.37,0.),vec3(.04,.49,-.02),.014),.025);
 vec2 r=vec2(smin(body,head,.045),10.);
 vec3 w=vec3(q.x,q.y,abs(q.z))-vec3(.05,.58,.25); w.yz=rot(-P[3].w)*w.yz; w-=vec3(-.16,-.08,.025); w.xy=rot(-.2)*w.xy;
 r=U(r,vec2(smin(sdE(w,vec3(.22,.135,.055)),sdCone(w,vec3(-.1,0.,0.),vec3(-.3,.04,0.),.075,.012),.05),11.));
 // 嘴
 vec3 k=h-vec3(.27,.11,0.); float up=sdE(k-vec3(.02,.012,0.),vec3(.15,.045,.115));
 vec3 lo=k-vec3(-.04,-.02,0.); lo.xy=rot(P[3].z*.6)*lo.xy; float low=sdE(lo-vec3(.085,-.008,0.),vec3(.11,.026,.085));
 r=U(r,vec2(min(up,low),12.));
 vec3 e=vec3(h.x,h.y,abs(h.z))-vec3(.225,.205,.135); r=U(r,vec2(sdS(e,.046),13.)); r=U(r,vec2(sdS(e-vec3(.028,.022,.028),.015),14.));
 r=U(r,vec2(sdE(vec3(h.x,h.y,abs(h.z))-vec3(.2,.08,.2),vec3(.04,.028,.022)),15.));
 return r;
}
vec2 legs(vec3 p){
 vec2 r=vec2(9.,16.);
 for(int i=1;i<3;i++){ vec4 f=P[i]; vec3 hip=vec3(P[0].x-.02, .32+P[0].y, i==1?-.13:.13); vec3 ank=vec3(f.x-.04,f.y+.05,f.w);
  r=U(r,vec2(sdCone(p,hip,ank,.05,.034),16.)); r=U(r,vec2(foot3(p,f),17.)); }
 return r;
}
vec2 map(vec3 p){
 vec2 r=vec2(p.y,1.);
 // 长纸
 r=U(r,vec2(sdB(p-vec3(.55,.004,0.),vec3(3.9,.006,.72),.002),2.));
 r=U(r,vec2(sdCyl((p-vec3(4.5,.07,0.)).xzy,.075,.74,.01),2.));
 r=U(r,duck(p));
 float lb=length(p-vec3(P[0].x,.3,0.))-1.3; r=U(r, lb>.02?vec2(lb+.4,16.):legs(p));
 // 颜料盘
 vec3 t=p-vec3(-2.62,.04,0.); float tray=max(sdB(t,vec3(.48,.045,.42),.035), -sdB(t-vec3(0,.03,0),vec3(.43,.04,.37),.03)); r=U(r,vec2(tray,3.));
 r=U(r,vec2(sdB(t+vec3(0,.014,0),vec3(.43,.022,.37),.005),4.));
 // 画室：墙、架子上的颜料罐、画架、笔筒
 r=U(r,vec2(max(p.z+2.6,p.y-1.72),5.));
 r=U(r,vec2(sdB(vec3(p.x,p.y-1.02,p.z+2.4),vec3(5.,.035,.2),.01),6.));
 if(p.z<-1.9&&p.y>.9&&p.y<1.7){ float c=floor((p.x+10.)/.44); vec3 j=vec3(mod(p.x+10.,.44)-.22, p.y-1.2, p.z+2.38); float hh=.09+.07*h21(vec2(c,1.));
   float jar=sdCyl(j-vec3(0,hh-.14,0),.13,hh,.03); float lid=sdCyl(j-vec3(0,2.*hh-.12,0),.1,.025,.008); r=U(r,vec2(jar,20.)); r=U(r,vec2(lid,21.)); }
 else if(p.z<-1.9) r.x=min(r.x,max(.08,abs(p.y-1.3)-.35));
 vec3 ea=p-vec3(1.55,1.0,-1.65); ea.xz=rot(-.25)*ea.xz;
 if(length(ea)<1.42){ r=U(r,vec2(sdB(ea-vec3(0,.12,.03),vec3(.55,.42,.03),.01),22.));
   r=U(r,vec2(sdB(ea-vec3(0,-.34,.09),vec3(.62,.03,.07),.01),23.));
   r=U(r,vec2(sdCap(vec3(abs(ea.x),ea.y,ea.z),vec3(.34,-1.0,.22),vec3(.06,.72,-.04),.035),23.)); r=U(r,vec2(sdCap(ea,vec3(0,-1.0,-.45),vec3(0,.6,-.08),.032),23.)); }
 else r=U(r,vec2(length(ea)-1.15,23.));
 vec3 cu=p-vec3(-1.35,.2,-1.15);
 r=U(r,vec2(max(sdCyl(cu,.17,.2,.02),-sdCyl(cu-vec3(0,.1,0),.14,.2,.01)),24.));
 for(float i=0.;i<4.;i++){ vec3 a=vec3(.06*sin(i*2.4),.05,.06*cos(i*2.4)), b=a*2.8+vec3(0,.56+.05*i,0); r=U(r,vec2(sdCap(cu,a,b,.017),23.)); r=U(r,vec2(sdE(cu-b-vec3(0,.05,0),vec3(.032,.07,.032)),25.+i)); }
 r=U(r,vec2(sdCyl(p-vec3(2.9,.19,-1.0),.19,.19,.03),31.)); r=U(r,vec2(sdCyl(p-vec3(-3.35,.16,-.9),.16,.16,.03),32.));
 return r;
}
vec3 paint(){ return lin(26,58,196); }
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6);
 if(id<1.5){ float pl=floor(p.z/.3); float g=fbm(vec3(p.x*1.3+pl*7.,p.z*18.,pl)); m=mk(lin(104,62,40)*(.62+.75*g+.2*h21(vec2(pl,2.))),.28); m.alb*=1.-.55*step(.488,abs(fract(p.z/.3)-.5)); }
 else if(id<2.5){ m=mk(lin(232,227,214)*(.95+.07*vn(p*30.)),.82); m.spec=.4;
   if(n.y>.6) for(int i=0;i<24;i++){ if(float(i)>=P[28].x) break; vec4 f=P[4+i]; vec2 v=p.xz-f.xy; if(dot(v,v)>.09) continue;
     float d=foot2(v/1.18)*1.18-.004+.01*(vn(vec3(v*38.,float(i)))-.5); if(d<0.){ float a=f.z*smoothstep(0.,-.008,d)*(.86+.28*vn(vec3(v*26.,float(i)+3.))); m.alb=mix(m.alb,paint(),clamp(a,0.,1.)); m.rough=mix(m.rough,.3,a); } } }
 else if(id<3.5){ m=mk(lin(220,224,232),.2); m.metal=.9; }
 else if(id<4.5){ m=mk(paint(),.04); m.spec=2.; m.emit=paint()*.08; vec2 v=p.xz-vec2(-2.62,0.); n=normalize(n+vec3(sin(length(v)*38.-T*9.),0.,cos(v.x*29.+T*4.))*.05*exp(-length(v)*2.5)); }
 else if(id<5.5){ m=mk(lin(232,214,192),.9); m.alb*=.95+.08*vn(p*3.); vec2 w=vec2(p.x+2.3+(p.y-1.8)*.6,p.y-1.9); float pane=step(abs(w.x),.8)*step(abs(w.y),.8)*step(.04,abs(w.x))*step(.04,abs(w.y)); m.emit=m.alb*pane*vec3(1.15,.75,.38); }
 else if(id<6.5) m=mk(lin(150,100,60),.5);
 else if(id<10.5){ vec3 q=bodyL(p); m=mk(lin(255,206,30),.55); m.alb=mix(lin(255,188,16),lin(255,226,70),clamp(q.y-.4,0.,1.)); m.alb*=.95+.09*vn(q*42.); m.emit=m.alb*.07; m.spec=.5; }
 else if(id<11.5){ m=mk(lin(246,182,16),.55); m.emit=m.alb*.06; }
 else if(id<12.5){ m=mk(lin(255,116,14),.3); m.emit=m.alb*.05; }
 else if(id<13.5){ m=mk(lin(22,18,28),.04); m.spec=2.; }
 else if(id<14.5){ m=mk(vec3(1),.3); m.emit=vec3(1.2); }
 else if(id<15.5){ m=mk(lin(255,140,90),.6); }
 else if(id<17.5){ m=mk(lin(255,122,14),.4); if(id>16.5&&p.y<.055) m=mk(paint(),.1); }
 else if(id<20.5){ float c=floor((p.x+10.)/.44); float h=h21(vec2(c,5.)); m=mk(h<.2?lin(220,50,44):h<.4?lin(246,180,30):h<.6?lin(40,90,200):h<.8?lin(46,150,100):lin(150,70,160),.15); if(abs(p.y-1.14)<.045) m.alb=lin(245,238,224); }
 else if(id<21.5) m=mk(lin(70,66,66),.3);
 else if(id<22.5){ vec3 a=p-vec3(1.55,1.0,-1.65); a.xz=rot(-.25)*a.xz; vec2 v=a.xy-vec2(0,.12); m=mk(lin(248,244,234),.7);
   if(v.y<-.12+.06*sin(v.x*9.)) m.alb=lin(60,130,200); else if(length(v-vec2(.2,.16))<.12) m.alb=lin(250,160,30); if(length((v-vec2(-.16,-.07))*vec2(1.,1.3))<.13) m.alb=lin(255,206,30); if(abs(a.x)>.5||abs(v.y)>.38) m.alb=lin(226,206,170); m.emit=m.alb*.05; }
 else if(id<23.5) m=mk(lin(188,128,74)*(.85+.3*vn(p*vec3(30.,3.,30.))),.45);
 else if(id<24.5) m=mk(lin(64,140,150),.2);
 else if(id<29.5){ m=mk(id<25.5?lin(226,50,44):id<26.5?lin(246,180,30):id<27.5?lin(30,70,200):lin(46,160,90),.3); }
 else if(id<31.5) m=mk(lin(222,58,50),.2);
 else m=mk(lin(246,184,36),.2);
 return m;
}
vec3 background(vec3 rd){return lin(220,200,180)*.6;}
vec3 atmos(vec3 c,float t,vec3 rd){return c;}
`;

// 身体前进速度：站着 → 走 → 跑 → 停
const speed = (t) => keys(t, [[0, 0], [0.55, 0], [1.0, 0.8, ease.in], [2.75, 0.8], [3.2, 1.9, ease.move], [3.95, 1.9], [4.55, 0, ease.out], [6, 0]]);
const DT = 1 / 240, X0 = -2.68, TABLE = (() => { const a = [X0]; for (let i = 1; i <= DUR / DT + 40; i++) a.push(a[i - 1] + speed(i * DT) * DT); return a; })();
const root = (t) => TABLE[clamp(Math.round(t / DT), 0, TABLE.length - 1)];
// 落脚表：[哪只脚, 抬起, 落下, 落点 x]。走：每 12 帧换脚、摆动 10 帧、踩住 14 帧；跑：每 6.5 帧换脚、摆动 8 帧、踩住 5 帧，有腾空
const STEPS = (() => {
  const out = [], f = 1 / 24;
  let t = 0.55, side = 0;
  while (t < 4.3) {
    const run = t > 2.9, gap = run ? 6.5 * f : 12 * f, swing = run ? 8 * f : 10 * f, stance = 2 * gap - swing, land = t + swing;
    out.push([side, t, land, root(land) + speed(land) * stance * 0.5]);
    t += gap; side ^= 1;
  }
  const end = root(DUR);
  for (let k = 0; k < 2; k++) { out.push([side, t, t + 9 * f, end + (k ? 0.03 : -0.01)]); t += 9 * f; side ^= 1; }
  return out;
})();
const Z = [-0.14, 0.14];
function foot(side, t) {
  let x = X0, pitch = 0, y = 0.05;
  for (const [s, up, land, to] of STEPS) {
    if (s !== side) continue;
    if (t >= land) { x = to; continue; }
    if (t > up) {
      const u = (t - up) / (land - up), run = up > 2.9;
      const y0 = x < -2.2 ? 0.035 : 0.014, y1 = to < -2.2 ? 0.035 : 0.014;
      return [lerp(x, to, ease.move(u)), lerp(y0, y1, u) + Math.sin(Math.PI * u) * (run ? 0.2 : 0.13), keys(u, [[0, -0.6], [0.55, -0.15, ease.move], [1, 0.3, ease.move]]), Z[side]];
    }
    // 抬脚前脚跟先离地
    const heel = seg(t, up - 0.12, up, ease.in);
    pitch = -0.6 * heel;
    break;
  }
  // 落地那一下脚掌从脚跟滚到脚尖
  for (const [s, , land] of STEPS) if (s === side && t >= land && t < land + 0.09) pitch += 0.3 * (1 - (t - land) / 0.09);
  y = x < -2.2 ? 0.035 : 0.014;
  return [x, y + Math.max(0, -pitch) * 0.07, pitch, Z[side]];
}
const PRINTS = STEPS.filter((s) => s[3] > -2.1).map((s, i) => ({ x: s[3], z: Z[s[0]], a: Math.max(0.6, 1 - i * 0.032), t: s[2] })).slice(0, 24);
function phaseAt(t) {
  let n = 0;
  for (const [, up, land] of STEPS) n += clamp((t - up) / (land - up));
  return n;
}
function body(t) {
  const v = speed(t), ph = phaseAt(t), moving = clamp(v / 0.5);
  const run = clamp((v - 0.9) / 0.8);
  const bob = Math.abs(Math.sin(ph * Math.PI)) * (0.035 + 0.05 * run) * moving - 0.015 * moving;
  const roll = Math.sin(ph * Math.PI) * (0.14 - 0.06 * run) * moving, twist = Math.sin(ph * Math.PI) * 0.09 * moving;
  const wig = (seg(t, 0.05, 0.15) - seg(t, 0.4, 0.5)) * Math.sin(t * 40) * 0.08;
  return [root(t), bob, roll + wig, twist];
}

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '走', from: 0, to: DUR, what: '小鸭子从颜料盘里走出，走成跑，停下回头看脚印', cam: '跟', why: '机位跟着鸭子横移，最后拉开看整串脚印', view: '主角', hero: '小鸭子，占画面高六成' }],
  events: [{ t: 0.55, what: '迈出第一步' }, { t: 3.0, what: '跑起来' }, { t: 4.5, what: '停住' }, { t: 4.9, what: '回头' }, { t: 5.4, what: '叫一声' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 30, steps: 190, stepK: 0.85 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const b = body(t);
      const lag = root(Math.max(0, t - 0.18));
      const turn = seg(t, 4.65, 5.15, ease.arrive);
      const yawHead = -2.35 * turn + keys(t, [[0, 0], [0.15, -0.5, ease.move], [0.45, 0, ease.move], [6, 0]]);
      const pitchHead = 0.1 * Math.sin(phaseAt(t) * Math.PI * 2) * clamp(speed(t)) + 0.18 * turn - 0.3 * (seg(t, 0, 0.15) - seg(t, 0.3, 0.55));
      const beak = keys(t, [[0, 0], [5.3, 0], [5.4, 1, ease.arrive], [5.55, 0.1, ease.move], [5.65, 0.85, ease.arrive], [5.85, 0, ease.move]]);
      const flap = keys(t, [[0, 0.05], [3.0, 0.05], [3.25, 0.9, ease.move], [4.0, 0.9], [4.55, 0.1, ease.move], [5.35, 0.1], [5.45, 0.7, ease.arrive], [5.8, 0.1, ease.move]]) + (t > 3.1 && t < 4.2 ? 0.35 * Math.sin(t * 28) : 0);
      const prints = PRINTS.map((p) => (t >= p.t ? [p.x, p.z, p.a, 0] : [99, 99, 0, 0]));
      const P = [b, foot(0, t), foot(1, t), [yawHead, pitchHead, beak, flap]];
      for (let i = 0; i < 24; i++) P.push(prints[i] || [99, 99, 0, 0]);
      P.push([prints.length, 0, 0, 0]);
      const out = seg(t, 4.2, 5.2, ease.move);
      const cx = lerp(lag + 0.12, root(DUR) - 0.7, out), d = lerp(3.45, 4.15, out);
      const at = [cx, 0.54, 0], eye = [cx + lerp(0.75, 0.95, out), 0.54 + d * 0.43, d];
      return {
        eye, at, fov: 30, aper: 0.028, focus: Math.hypot(eye[0] - b[0], eye[1] - 0.6, eye[2]) - 0.15,
        sunDir: [-0.64, 0.5, -0.58], sunCol: [3.4, 2.4, 1.35], sunSize: 0.035, ambUp: [0.4, 0.47, 0.68], ambDn: [0.34, 0.24, 0.18],
        fillDir: [0.55, 0.35, 0.75], fillCol: [0.42, 0.44, 0.56], rimDir: [-0.7, 0.3, -0.6], rimCol: [2.6, 1.7, 0.8],
        P,
      };
    }, { exposure: 0.8, sat: 1.1, contrast: 0.16 });
  },
};
