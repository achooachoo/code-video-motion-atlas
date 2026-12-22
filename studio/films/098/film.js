// 098 骨骼关节动作：清晨厨房里厨师颠锅翻煎饼。肩先动，前臂晚 2 帧，手腕再晚 1 帧；第一下翻回锅里，第二下抛高落到盘里的饼堆上，竖大拇指
import { keys, ease, seg, lerp, clamp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.5;
const SCENE = `
// P0 右肩 P1 右肘 P2 右腕 P3 锅心+锅的俯仰 P4 煎饼位置+翻转角 P5 x抬头 y笑 z身体起伏 w饼堆压扁  P6 左肩 P7 左肘 P8 左手+拇指
const vec3 F=vec3(.62,0.,.785);
vec3 head(){ return vec3(.0,2.04+P[5].z,.04); }
vec3 headLocal(vec3 p){ vec3 q=p-head(); q.xz=rot(-.18)*q.xz; q.yz=rot(-P[5].x)*q.yz; return q; }
float pancakeD(vec3 q){ float wob=.008*sin(atan(q.z,q.x)*5.)*smoothstep(.1,.27,length(q.xz)); return sdCyl(q-vec3(0,wob,0),.262,.027,.024); }
vec2 chef(vec3 p){
 float bb=sdB(p-vec3(.05,1.7,.12),vec3(1.02,1.3,.62),0.); if(bb>.06) return vec2(bb+.04,30.);
 float br=P[5].z;
 // 身体
 vec3 b=p-vec3(0,br*.6,0);
 float torso=smin(sdCone(b,vec3(0,.7,0),vec3(0,1.3,.0),.33,.27), sdCone(b,vec3(0,1.3,0),vec3(0,1.66,0),.27,.25),.12);
 torso=smin(torso, sdCap(b,vec3(-.26,1.66,0),vec3(.26,1.66,0),.13),.14);
 vec2 r=vec2(torso,30.);
 r=U(r,vec2(sdS(vec3(abs(b.x-.02)-.09,mod(b.y-1.16,.14)-.07,b.z-.27-.0),.024)+step(1.6,b.y)+step(b.y,1.16),31.));
 r=U(r,vec2(max(torso-.012, max(b.y-1.22,abs(b.x)-.27)),32.));
 r=U(r,vec2(sdCap(b,vec3(-.11,1.76,.17),vec3(.11,1.76,.17),.045),33.)); r=U(r,vec2(sdCone(b,vec3(0,1.76,.2),vec3(.05,1.58,.27),.06,.014),33.));
 // 手臂
 vec3 s=P[0].xyz, e=P[1].xyz, w=P[2].xyz;
 r=U(r,vec2(smin(sdCone(p,s,e,.115,.09),sdCone(p,e,mix(e,w,.82),.09,.072),.04),30.));
 r=U(r,vec2(sdCone(p,mix(e,w,.74),mix(e,w,.86),.084,.084),35.));
 r=U(r,vec2(smin(sdCap(p,mix(e,w,.86),w,.045),sdS(p-w,.076),.04),34.));
 vec3 s2=P[6].xyz, e2=P[7].xyz, w2=P[8].xyz;
 r=U(r,vec2(smin(sdCone(p,s2,e2,.115,.09),sdCone(p,e2,mix(e2,w2,.82),.09,.072),.04),30.));
 r=U(r,vec2(sdCone(p,mix(e2,w2,.74),mix(e2,w2,.86),.084,.084),35.));
 float hand=smin(sdCap(p,mix(e2,w2,.86),w2,.045),sdS(p-w2,.082),.04);
 hand=smin(hand, sdCap(p,w2+vec3(.0,.04,.02),w2+vec3(.012,.04+.13*P[8].w,.03),.03),.02);
 r=U(r,vec2(hand,34.));
 // 头
 vec3 q=headLocal(p);
 float hd=smin(sdE(q,vec3(.2,.215,.19)), sdS(q-vec3(0,-.012,.19),.038),.02);
 hd=min(hd,sdS(vec3(abs(q.x)-.2,q.y+.01,q.z),.045));
 r=U(r,vec2(hd,34.));
 r=U(r,vec2(sdCap(b,vec3(0,1.72,0),head()-vec3(0,.1,0),.08),34.));
 float hair=max(sdE(q-vec3(0,.02,-.02),vec3(.212,.215,.2)), -max(q.z+.02*0.-.06+abs(q.x)*.3, -(q.y-.1))); r=U(r,vec2(hair,36.));
 float sm=P[5].y;
 vec3 ey=vec3(abs(q.x)-.072,q.y-.035,q.z-.172);
 r=U(r,vec2(mix(sdS(ey,.024), sdCap(vec3(ey.x,ey.y+.9*ey.x*ey.x/.03-.008,ey.z-.012),vec3(-.027,0,0),vec3(.027,0,0),.009), sm),37.));
 r=U(r,vec2(sdCap(vec3(ey.x,ey.y-.052-.01*sm,ey.z-.006),vec3(-.03,-.004,0),vec3(.028,.008,0),.01),36.));
 vec3 mo=q-vec3(0,-.082,.176); mo.y-=mo.x*mo.x*3.2; r=U(r,vec2(max(sdE(mo,vec3(.062,.011+.016*sm,.024)),-9.),38.));
 r=U(r,vec2(sdS(vec3(abs(q.x)-.118,q.y+.045,q.z-.142),.036),39.));
 // 高帽
 vec3 h=q-vec3(0,.17,-.01); float hat=sdCyl(h-vec3(0,.07,0),.168,.075,.015);
 float puff=sdE(h-vec3(0,.21,0),vec3(.225,.115,.215)); puff=smin(puff,sdS(h-vec3(.12,.22,.05),.1),.04); puff=smin(puff,sdS(h-vec3(-.11,.235,-.02),.105),.04); puff=smin(puff,sdS(h-vec3(.0,.27,.04),.1),.04);
 r=U(r,vec2(min(hat,puff),40.));
 return r;
}
vec2 map(vec3 p){
 vec2 r=vec2(p.z+.95,1.);
 // 台面和灶
 r=U(r,vec2(sdB(p-vec3(0,.9,.55),vec3(2.6,.05,.62),.015),2.));
 r=U(r,vec2(sdB(p-vec3(0,.38,.55),vec3(2.55,.47,.56),.02),3.));
 r=U(r,vec2(sdB(p-vec3(.82,.958,.58),vec3(.42,.012,.36),.01),4.));
 r=U(r,vec2(sdTor(p-vec3(.86,.985,.62),.22,.018),5.));
 r=U(r,vec2(sdTor(p-vec3(.86,.985,.62),.11,.014),5.));
 r=U(r,vec2(chef(p)));
 // 铜锅
 vec3 q=p-P[3].xyz; q.xz=mat2(F.x,-F.z,F.z,F.x)*q.xz; q.xy=rot(-P[3].w)*q.xy;
 float pb=length(q+vec3(.2,0,0))-.72;
 if(pb<.05){
  float dish=max(sdCyl(q-vec3(0,.02,0),.33,.04,.02), -sdCyl(q-vec3(0,.075,0),.3,.06,.03));
  r=U(r,vec2(dish,6.)); r=U(r,vec2(sdTor(q-vec3(0,.058,0),.318,.014),6.));
  r=U(r,vec2(sdCap(q,vec3(-.31,.035,0),vec3(-.42,.035,0),.022),6.));
  r=U(r,vec2(sdCap(q,vec3(-.42,.035,0),vec3(-.66,.02,0),.035),7.));
 } else r=U(r,vec2(pb+.05,6.));
 // 煎饼
 vec3 c=p-P[4].xyz; c.xz=mat2(F.x,-F.z,F.z,F.x)*c.xz; c.xy=rot(-P[4].w)*c.xy; r=U(r,vec2(pancakeD(c),8.));
 // 盘子和饼堆
 vec3 pl=p-vec3(1.62,.95,.55);
 r=U(r,vec2(sdCyl(pl-vec3(0,.018,0),.37,.018,.014),9.));
 float sq=P[5].w;
 for(float i=0.;i<4.;i++){ vec3 d=pl-vec3(.022*sin(i*2.6), .062+i*.052*(1.-sq), .018*cos(i*3.1)); d.y/=1.-sq*.6; r=U(r,vec2(pancakeD(d)*.8,8.)); }
 // 黄油、枫糖瓶、蛋和面糊碗、面粉罐
 vec3 bu=p-vec3(-.55,.99,.86); bu.xz=rot(.3)*bu.xz; r=U(r,vec2(sdB(bu,vec3(.13,.045,.08),.015),11.)); r=U(r,vec2(sdCyl(p-vec3(-.55,.955,.86),.2,.01,.008),9.));
 vec3 sy=p-vec3(2.08,1.15,.25); r=U(r,vec2(smin(sdCyl(sy,.11,.2,.05),sdCyl(sy-vec3(0,.25,0),.04,.07,.012),.04),12.)); r=U(r,vec2(sdCyl(sy-vec3(0,.34,0),.05,.03,.01),13.));
 vec3 bw=p-vec3(-1.15,1.07,.55); float bowl=max(max(sdS(bw,.28),-sdS(bw-vec3(0,.02,0),.25)),bw.y-.02); r=U(r,vec2(bowl,14.)); r=U(r,vec2(max(sdS(bw,.252),bw.y+.04),15.));
 r=U(r,vec2(sdCap(bw,vec3(.02,-.08,0),vec3(.27,.26,-.06),.014),5.));
 r=U(r,vec2(sdE(p-vec3(-.72,1.02,.36),vec3(.062,.078,.062)),16.)); r=U(r,vec2(sdE(p-vec3(-.6,1.008,.45),vec3(.078,.062,.062)),16.));
 vec3 jr=p-vec3(-1.85,1.2,.15); r=U(r,vec2(sdCyl(jr,.19,.25,.05),17.)); r=U(r,vec2(sdCyl(jr-vec3(0,.28,0),.15,.035,.015),18.));
 // 墙上的杆子、铜锅和铲子
 r=U(r,vec2(sdCap(p,vec3(-2.3,2.42,-.86),vec3(-.62,2.42,-.86),.018),5.));
 for(float i=0.;i<3.;i++){ vec3 h=p-vec3(-2.0+i*.5,1.98-i*.03,-.85); float rr=.19-i*.025; r=U(r,vec2(sdCyl(h.xzy,rr,.04,.018),6.)); r=U(r,vec2(sdCap(h,vec3(0,rr,0),vec3(0,.43+i*.03,0),.022),7.)); }
 // 右边的窗
 vec3 wn=p-vec3(2.08,2.15,-.93);
 float fr=max(sdB(wn,vec3(.62,.72,.05),.01),-sdB(wn,vec3(.54,.64,.2),0.)); fr=min(fr,min(sdB(wn,vec3(.025,.68,.035),0.),sdB(wn,vec3(.58,.025,.035),0.))); r=U(r,vec2(fr,19.));
 r=U(r,vec2(sdB(wn+vec3(0,0,.03),vec3(.56,.66,.01),0.),20.));
 r=U(r,vec2(sdB(wn-vec3(0,-.76,.08),vec3(.66,.035,.11),.012),19.));
 r=U(r,vec2(sdCone(p,vec3(1.82,1.43,-.82),vec3(1.82,1.6,-.82),.07,.1),21.));
 for(float i=0.;i<6.;i++){ vec3 o=vec3(1.82+.09*sin(i*2.1),1.68+.05*cos(i*3.7),-.82+.06*cos(i*1.7)); r=U(r,vec2(sdS(p-o,.065),22.)); }
 return r;
}
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6);
 if(id<1.5){ vec2 u=vec2(p.x/.32,p.y/.16); u.x+=mod(floor(u.y),2.)*.5; vec2 f=fract(u)-.5; float g=max(smoothstep(.474,.49,abs(f.x)),smoothstep(.447,.478,abs(f.y)));
   m=mk(mix(lin(240,243,246)*(.96+.05*h21(floor(u))),lin(128,138,150),g),mix(.12,.9,g)); n=normalize(n+vec3(f.x*f.x*f.x*.9,f.y*f.y*f.y*1.2,0.)*(1.-g)); m.spec=1.4; }
 else if(id<2.5){ float g=fbm(vec3(p.x*2.,p.z*16.+sin(p.x*4.)*.6,1.)); m=mk(lin(208,142,80)*(.72+.6*g),.32); m.alb*=1.-.4*step(.492,abs(fract(p.z*3.1)-.5)); }
 else if(id<3.5){ m=mk(lin(58,112,168),.45); vec2 f=vec2(fract(p.x*1.15)-.5,p.y-.45); if(max(abs(f.x)-.38,abs(f.y)-.34)<0.) m.alb*=1.14; }
 else if(id<4.5){ m=mk(lin(40,42,48),.25); }
 else if(id<5.5){ m=mk(lin(200,204,212),.25); m.metal=1.; }
 else if(id<6.5){ m=mk(lin(240,140,92),.2); m.metal=1.; m.alb*=.9+.2*vn(p*9.); }
 else if(id<7.5) m=mk(lin(74,38,24),.35);
 else if(id<8.5){
   vec3 c=p-P[4].xyz; c.xz=mat2(F.x,-F.z,F.z,F.x)*c.xz; c.xy=rot(-P[4].w)*c.xy;
   bool flying=length(c.xz)<.3&&abs(c.y)<.06;
   vec3 nl=n; nl.xz=mat2(F.x,-F.z,F.z,F.x)*nl.xz; nl.xy=rot(-P[4].w)*nl.xy;
   float k=fbm(p*9.);
   if(!flying){ c=p-vec3(1.62,.95,.55); nl=n; }
   float top=smoothstep(.55,.75,abs(nl.y));
   vec3 brown=mix(lin(226,146,50),lin(168,88,26),smoothstep(.42,.7,fbm(c*11.+3.)));
   vec3 pale=mix(lin(255,216,128),lin(226,150,62),smoothstep(.55,.75,vn(c*26.)));
   m=mk(flying&&nl.y<0.?pale:brown,.4); m.alb=mix(lin(255,206,110),m.alb,top); m.emit=m.alb*.04; }
 else if(id<9.5){ m=mk(lin(250,250,252),.12); float rr=length(p.xz-vec2(1.62,.55)); if(rr>.3&&rr<.335&&p.x>1.) m.alb=lin(46,100,196); }
 else if(id<11.5) m=mk(lin(255,218,80),.3);
 else if(id<12.5){ m=mk(lin(150,62,14),.06); m.spec=2.; m.emit=lin(190,90,20)*.12; if(abs(p.y-1.12)<.085) { m=mk(lin(250,236,200),.5); if(abs(p.y-1.12)<.045) m.alb=lin(196,52,40); } }
 else if(id<13.5) m=mk(lin(196,52,40),.3);
 else if(id<14.5){ m=mk(lin(58,152,160),.15); if(abs(p.y-.96)<.025) m.alb=lin(250,246,236); }
 else if(id<15.5) m=mk(lin(255,226,150),.2);
 else if(id<16.5) m=mk(lin(226,178,128)*(.92+.14*vn(p*60.)),.4);
 else if(id<17.5){ m=mk(lin(244,238,224),.2); if(abs(p.y-1.2)<.09) m.alb=lin(58,112,168); }
 else if(id<18.5) m=mk(lin(170,110,60),.45);
 else if(id<19.5) m=mk(lin(252,250,244),.4);
 else if(id<20.5){ vec3 w=p-vec3(2.08,2.15,-.93); float y=w.y+.64; m=mk(vec3(0),.05); m.spec=0.; vec3 sky=mix(vec3(1.9,1.45,.95),vec3(.6,1.05,1.7),smoothstep(.1,1.1,y));
   float roof=step(w.y,-.28+.1*step(.5,fract(w.x*2.3))+.07*vn(vec3(w.x*6.,0,0))); m.emit=mix(sky,vec3(.45,.34,.34),roof*.85); }
 else if(id<21.5) m=mk(lin(206,96,56),.6);
 else if(id<22.5){ m=mk(mix(lin(60,140,60),lin(130,190,70),vn(p*30.)),.5); }
 else if(id<30.5){ m=mk(lin(250,251,253),.55); m.alb*=.97+.05*vn(p*40.); vec3 b=p; if(abs(b.x-.02-smoothstep(1.2,1.7,b.y)*.02)<.006&&b.y<1.68&&b.z>.2) m.alb*=.75; }
 else if(id<31.5){ m=mk(lin(40,60,110),.2); }
 else if(id<32.5){ m=mk(lin(214,66,52),.7); if(fract(p.x*13.)<.28) m.alb=lin(250,240,228); }
 else if(id<33.5){ m=mk(lin(214,44,40),.5); }
 else if(id<34.5){ m=mk(lin(246,184,140),.5); m.emit=m.alb*.05; }
 else if(id<35.5){ m=mk(lin(232,236,244),.6); }
 else if(id<36.5){ m=mk(lin(104,56,30),.55); }
 else if(id<37.5){ m=mk(lin(36,26,28),.08); }
 else if(id<38.5){ m=mk(lin(150,44,44),.4); vec3 q=headLocal(p); if(P[5].y>.5&&q.y>-.082+q.x*q.x*3.2+.004) m.alb=lin(255,246,238); }
 else if(id<39.5){ m=mk(lin(244,140,124),.6); m.emit=m.alb*.05; }
 else { m=mk(lin(252,252,255),.7); vec3 q=headLocal(p); if(q.y<.32) m.alb*=.92+.12*abs(sin(atan(q.z,q.x)*16.)); }
 return m;
}
vec3 background(vec3 rd){return lin(210,218,228)*.8;}
vec3 atmos(vec3 c,float t,vec3 rd){ return c; }
`;

const F = [0.62, 0, 0.785];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const inPlane = (ang) => [F[0] * Math.sin(ang), -Math.cos(ang), F[2] * Math.sin(ang)];   // 从垂下量起的角度
const B1 = 0.92, B2 = 2.55, f = 1 / 24;
// 一下颠锅：预备 4 帧下沉，4 帧加速到节拍，2 帧回弹，再收稳。amp 是这一下抬多少
function stroke(t, tb, amp, dip) {
  return keys(t, [[tb - 14 * f, 0], [tb - 4 * f, -dip, ease.move], [tb, amp, ease.in], [tb + 2 * f, amp * 0.72, ease.out], [tb + 14 * f, 0, ease.move]]);
}
function arm(t) {
  const sh = (u) => stroke(u, B1, 0.34, 0.12) + stroke(u, B2, 0.55, 0.2);
  const el = (u) => stroke(u - 2 * f, B1, 0.2, 0.1) + stroke(u - 2 * f, B2, 0.34, 0.16);
  const wr = (u) => stroke(u - 3 * f, B1, 0.42, 0.14) + stroke(u - 3 * f, B2, 0.56, 0.2);
  const S = [0.34, 1.67, 0.0];
  const th1 = 0.22 + sh(t), th2 = clamp(1.3 + el(t), 0.2, 2.4), E = add(S, inPlane(th1), 0.37), Wr = add(E, inPlane(th1 + th2), 0.34);
  const phi = th1 + th2 + wr(t) - 1.52 - (sh(t) + el(t)) * 0.75;           // 锅的俯仰：平着端，手腕那一下把锅沿翘起
  const pan = add(Wr, [F[0] * Math.cos(phi), Math.sin(phi), F[2] * Math.cos(phi)], 0.52);
  return { S, E, Wr, pan, phi };
}
const STACK_TOP = [1.62 + 0.0, 0.95 + 0.062 + 4 * 0.052, 0.55];
const L1 = B1 + 2 * f, A1 = 0.72, L2 = B2 + 2 * f, A2 = 1.08, T2 = L2 + A2;
function onPan(t) { const a = arm(t); return { p: add(a.pan, [-Math.sin(a.phi) * F[0], Math.cos(a.phi), -Math.sin(a.phi) * F[2]], 0.045), r: a.phi }; }
function pancake(t) {
  const fly = (t0, dur, from, to, h, turns) => {
    const u = clamp((t - t0) / dur);
    return { p: [lerp(from.p[0], to.p[0], u), lerp(from.p[1], to.p[1], u) + 4 * h * u * (1 - u), lerp(from.p[2], to.p[2], u)], r: lerp(from.r, to.r, u) + turns * Math.PI * 2 * u };
  };
  if (t < L1) return onPan(t);
  if (t < L1 + A1) return fly(L1, A1, onPan(L1), onPan(L1 + A1), 0.62, 1);
  if (t < L2) return onPan(t);
  if (t < T2) return fly(L2, A2, onPan(L2), { p: STACK_TOP, r: 0 }, 1.02, 2);
  const w = 0.02 * Math.exp(-(t - T2) * 9) * Math.abs(Math.sin((t - T2) * 22));
  return { p: add(STACK_TOP, [0, w - 0.05 * squash(t), 0]), r: 0 };
}
const squash = (t) => (t > T2 ? 0.34 * Math.exp(-(t - T2) * 8) * Math.cos((t - T2) * 24) : 0);
const thumb = (t) => {
  // 竖大拇指也按肩、肘、手的先后来
  const a = seg(t, 4.05, 4.4, ease.arrive), b = seg(t, 4.05 + 2 * f, 4.4 + 2 * f, ease.arrive), c = seg(t, 4.05 + 3 * f, 4.45 + 3 * f, ease.arrive);
  const S = [-0.34, 1.67, 0.0], rest = [-0.56, 1.32, 0.12], up = [-0.55, 1.46, 0.3], hr = [-0.42, 1.12, 0.42], hu = [-0.5, 1.72, 0.55];
  return { S, E: [0, 1, 2].map((i) => lerp(rest[i], up[i], a)), H: [0, 1, 2].map((i) => lerp(hr[i], hu[i], b)), k: c };
};

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '颠', from: 0, to: DUR, what: '厨师两次颠锅，第二次把煎饼抛到盘里的饼堆上，竖大拇指', cam: '推', why: '抛高时抬一点，落盘后靠近', view: '主角', hero: '厨师和锅，占画面高八成' }],
  events: [{ t: B1, what: '第一下颠锅' }, { t: L1 + A1, what: '接回锅里' }, { t: B2, what: '第二下' }, { t: T2, what: '落到饼堆' }, { t: 4.2, what: '竖拇指' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 30, steps: 180, stepK: 0.9 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const a = arm(t), l = thumb(t), k = pancake(t);
      const look = keys(t, [[0, -0.12], [L1, -0.12], [L1 + 0.3, 0.28, ease.move], [L1 + A1, -0.14, ease.move], [L2, -0.12], [L2 + 0.42, 0.42, ease.move], [T2, -0.2, ease.move], [3.9, -0.2], [4.4, 0.02, ease.move]]);
      const smile = seg(t, T2 + 0.1, T2 + 0.3);
      const bob = -0.028 * (seg(t, B2 - 0.35, B2 - 0.17) - seg(t, B2 - 0.17, B2 + 0.05)) - 0.016 * (seg(t, B1 - 0.35, B1 - 0.17) - seg(t, B1 - 0.17, B1 + 0.05)) + 0.005 * Math.sin(t * 2.4);
      const up = seg(t, L2, L2 + 0.45, ease.arrive) - seg(t, T2 - 0.4, T2 + 0.1, ease.move);
      const push = seg(t, T2, DUR, ease.move);
      const d = 4.35 - 0.3 * push, at = [0.3 + 0.12 * push + 0.08 * up, 1.62 + 0.14 * up - 0.03 * push, 0.2];
      const eye = [at[0] - 0.25, at[1] + 0.42 - 0.14 * up, d];
      return {
        eye, at, fov: 33, aper: 0.028, focus: d - 0.45,
        sunDir: [0.78, 0.42, 0.46], sunCol: [2.5, 2.05, 1.5], sunSize: 0.07, ambUp: [0.55, 0.62, 0.8], ambDn: [0.4, 0.32, 0.26],
        fillDir: [-0.7, 0.3, 0.65], fillCol: [0.22, 0.28, 0.42], rimDir: [0.85, 0.3, -0.35], rimCol: [1.4, 1.05, 0.7],
        P: [[...a.S, 0], [...a.E, 0], [...a.Wr, 0], [...a.pan, a.phi], [...k.p, k.r], [look, smile, bob, squash(t)], [...l.S, 0], [...l.E, 0], [...l.H, l.k]],
      };
    }, { exposure: 0.79, sat: 1.1, contrast: 0.16 });
  },
};
